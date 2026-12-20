"""Serialise imports, admin changes and alert scheduling."""

import asyncio
import logging
import time
from copy import deepcopy
from datetime import datetime, timedelta
from uuid import uuid4

from homeassistant.components import persistent_notification
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

from .briefing import Briefing
from .config_flow import destinations, form, public_place
from .connections import notification_data, sensor_feed, sync_zones, zone_point
from .discovery import private_view, refresh_discovery
from .intelligence import DEFAULT_POLICY, metrics, phone_state, record, summary_text, validate
from .local_news import local_news, validate_options
from .model import (
    DAY,
    DEFAULTS,
    DOMAIN,
    SAST,
    check,
    distance,
    evaluate,
    initial,
    matches,
    merge,
    quiet,
    snapshot,
    watch,
)
from .monitor import fix, monitor, proximity_alerts
from .online import LOCAL_NAME, add_online, update_online
from .providers import Household, WatchFile

_LOGGER = logging.getLogger(__name__)


class CrimeCoordinator(DataUpdateCoordinator):
    def __init__(self, hass, entry):
        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            config_entry=entry,
            update_interval=timedelta(minutes=1),
        )
        self.entry = entry
        self.store = Store(hass, 1, DOMAIN, private=True)
        self.lock = asyncio.Lock()
        self.provider = WatchFile(hass.config.path("crime_watch_za.json"))
        self.state = None
        self.briefing = Briefing()
        self.revision = uuid4().hex
        self.last_test = 0
        self.motion = {}
        self.profiles = []
        self.previous_health = None

    async def _async_setup(self):
        self.state = await self.store.async_load() or initial()

    async def _async_update_data(self):
        async with self.lock:
            return await self._cycle()

    async def change(self, op, payload):
        async with self.lock:
            data = await self._cycle(op, payload)
            self.async_set_updated_data(data)
            return data

    async def _cycle(self, op=None, payload=None):
        now = int(time.time())
        state = {**self.state, "areas": deepcopy(self.state["areas"])}
        settings = {**DEFAULTS, **self.entry.options}
        if "decisions" in state:
            state["decisions"] = [dict(x) for x in state["decisions"] if now - x["time"] < 7 * DAY]
        incoming = []
        pending = state["pending"] = {
            k: v for k, v in state.get("pending", {}).items() if v["until"] >= now
        }
        if op == "ack":
            token = payload["token"]
            check(token in pending)
            uid = pending.pop(token)["id"]
            check(uid in state["sent"])
            check(any(r["id"] == uid for r in state["reports"]))
            state["reports"] = [
                {**r, "ack": r.get("ack", now)} if r["id"] == uid else r for r in state["reports"]
            ]
        elif op == "report":
            incoming, _ = Household(payload).read(now, {})
            state["updated"] = now
        elif op == "remove_report":
            state["reports"] = [
                r
                for r in state["reports"]
                if not (r["id"] == payload["id"] and r["source"] == "Local")
            ]
        elif op in ("watch", "delete"):
            areas = state["areas"]
            uid = payload.get("id")
            index = next((n for n, a in enumerate(areas) if a["id"] == uid), None)
            check((not uid and len(areas) < 25) or index is not None)
            if op == "delete":
                check(index is not None and index > 0)
                areas.pop(index)
            else:
                zone = payload.get("zone", "")
                if zone:
                    check(index != 0 and zone.startswith("zone.") and zone != "zone.home")
                    payload = {**payload, **zone_point(self.hass.states.get(zone))}
                area = watch(payload, index == 0)
                if zone:
                    area["zone"] = zone
                check(
                    all(
                        a["id"] == uid or a["name"].casefold() != area["name"].casefold()
                        for a in areas
                    )
                )
                if index is None:
                    areas.append(area)
                else:
                    areas[index] = area
                if index == 0:
                    settings["radius"] = int(area.pop("radius"))
        elif op in ("monitoring", "setup"):
            if op == "setup":
                check(set(payload) == {"area", "options"} and isinstance(payload["options"], dict))
                options = payload["options"]
                check(set(options) == {"news", "alerts", "companion", "news_options"})
                prefs = validate_options(options["news_options"])
                settings = form(self.hass, settings)(
                    {**settings, **{k: options[k] for k in ("news", "alerts", "companion")}}
                )
                state["news_options"] = prefs
                state.pop("news_delivery", None)
                payload = payload["area"]
                check(isinstance(payload, dict) and "place" in payload)
            # A public centre does not move Home or the phone.
            if payload == {"clear": True} and payload["clear"] is True:
                state.pop("monitoring", None)
            else:
                check(set(payload) == {"place", "radius"})
                label, radius = payload["place"], payload["radius"]
                check(isinstance(label, str) and 0 < len(label) <= 200)
                check(type(radius) is int and 1 <= radius <= 100)
                point = await self.hass.async_add_executor_job(public_place, label)
                check(point and point["place"] == label)
                name, province = label.rsplit(", ", 1)
                state["monitoring"] = dict(**point, name=name, province=province, radius=radius)
        elif op == "settings":
            payload = dict(payload)
            policy = payload.pop("policy", None)
            if "news_options" in payload:
                prefs = validate_options(payload.pop("news_options"))
                if prefs != state.get("news_options"):
                    state["news_options"] = prefs
                    state.pop("news_delivery", None)
            check(set(payload) <= set(DEFAULTS))
            settings = form(self.hass, settings)({**settings, **payload})
            if policy is not None:
                old = state.get("policy", {})
                trackers = {
                    s.entity_id
                    for s in self.hass.states.async_all("device_tracker")
                    if s.attributes.get("source_type") == "gps"
                }
                trackers.update(row["tracker"] for row in old.get("phones", []))
                prefs = validate(policy, settings, destinations(self.hass), trackers)
                check(
                    not prefs["destination"]
                    or any(a["id"] == prefs["destination"] for a in state["areas"])
                )
                check(
                    not prefs["mail_entry"]
                    or any(
                        e.entry_id == prefs["mail_entry"]
                        for e in self.hass.config_entries.async_entries("imap")
                    )
                )
                if prefs != {**DEFAULT_POLICY, **old}:
                    if any(
                        prefs[k] != old.get(k, "")
                        for k in ("mail_entry", "mail_folder", "mail_sender")
                    ):
                        state["discovery"] = {
                            k: v for k, v in state.get("discovery", {}).items() if k != "mail"
                        }
                    state["policy"] = prefs
                    if any(
                        prefs[k] != old.get(k, DEFAULT_POLICY[k])
                        for k in (
                            "fixed",
                            "phone",
                            "independent",
                            "phones",
                            "during_quiet",
                            "window",
                        )
                    ):
                        state.pop("news_delivery", None)
                        state.pop("household", None)
                    if not prefs["history"]:
                        state.pop("decisions", None)
        if settings != dict(self.entry.options):
            self.hass.config_entries.async_update_entry(self.entry, options=settings)
        if settings["security"]:
            signals = [s for s in state.get("signals", []) if now - s["time"] < 7 * 86400]
            if op == "signal" and not any(
                now - s["time"] < 300
                and s["source"] == payload["source"]
                and s["kind"] == payload["kind"]
                for s in signals
            ):
                signals.insert(0, {**payload, "time": now})
            state["signals"] = signals[:100]
        else:
            state.pop("signals", None)
        discovery_messages, _, context = await asyncio.gather(
            refresh_discovery(state, settings, now, payload if op == "mail" else None),
            update_online(state, settings, now, self.hass.config.path(LOCAL_NAME)),
            self.briefing.refresh(
                settings["news"],
                self.entry.data.get("wolf"),
                now,
                state,
                settings,
                op == "refresh",
                home=dict(
                    lat=self.hass.config.latitude,
                    lon=self.hass.config.longitude,
                    radius=settings["radius"],
                ),
            ),
        )
        cache = state["feed"]
        if settings["import_feed"] and now - cache.get("attempt", 0) >= 300:
            try:
                items, metadata = await self.hass.async_add_executor_job(
                    self.provider.read, now, cache
                )
                state["feed"] = {**metadata, "attempt": now}
                state["updated"] = now
                incoming.extend(items)
            except (
                ValueError,
                OSError,
                TypeError,
                KeyError,
                OverflowError,
                RecursionError,
                AttributeError,
            ):
                state["feed"] = {**cache, "attempt": now, "status": "Unavailable"}
        sync_zones(self.hass, state["areas"])
        if settings["feed_entity"] != "none":
            rows, meta = sensor_feed(
                self.hass.states.get(settings["feed_entity"]), now, state.get("sensor", {})
            )
            if meta.get("token") and meta.get("token") != state.get("sensor", {}).get("token"):
                state["updated"] = now
            state["sensor"] = meta
            incoming.extend(rows)
        else:
            state.pop("sensor", None)
        added = merge(state, incoming, now)
        if op == "report" and incoming[0] not in added:
            raise ValueError("Duplicate")
        home = {"lat": self.hass.config.latitude, "lon": self.hass.config.longitude}
        data = snapshot(state, home, settings, now)
        data["sensor"] = state.get("sensor", {})
        data["auto_history"] = settings["auto_history"]
        if data["sensor"]:
            statuses = [d["status"] for d in (data["feed"], data["sensor"]) if "status" in d]
            data["metrics"]["availability"] = next(
                s for s in ("Unavailable", "Delayed", "Available") if s in statuses
            )
        events = evaluate(state, data, added, now)
        events.extend(discovery_messages)
        add_online(data, state, now)
        data.update(context)
        data["monitoring"] = state.get("monitoring")
        tracker = (
            self.hass.states.get(settings["gps_tracker"])
            if settings["gps_tracker"] != "none"
            else None
        )
        policy = {**DEFAULT_POLICY, **state.get("policy", {})}
        primary = settings["gps_tracker"]
        config = {**policy, "tracker": primary, "radius": settings["gps_radius"]}
        profiles = []
        batches = []
        active_ids = set()
        household = deepcopy(state.get("household", {}))
        for index, row in enumerate([config, *policy["phones"]]):
            tid = row["tracker"]
            device = tracker if index == 0 else self.hass.states.get(tid)
            if index and (
                tid == primary
                or row["target"] == settings["companion"]
                or not settings["gps_alerts"]
            ):
                continue
            active_ids.add(tid)
            memory = self.motion.setdefault(tid, {})
            profile, radius, notices = phone_state(
                memory,
                device,
                {**row, "profiles": policy["profiles"]},
                settings,
                data,
                now,
                fix(device, row["radius"], now) if device else None,
            )
            if not index and (dest := policy["destination"]):
                watch_area = next(
                    (a for a in data["areas"] if a["id"] == dest and not a.get("paused")), None
                )
                current = fix(device, row["radius"], now) if device else None
                if watch_area and current and distance(watch_area, current) <= watch_area["radius"]:
                    radius = policy["destination_radius"]
                    profile = "Destination"
            point = fix(device, radius, now) if device else None
            if tid != "none":
                profiles.append(dict(profile=profile if point else "Paused", radius=radius))
            working = {**data, "settings": {**settings, "gps_tracker": tid, "gps_radius": radius}}
            if not index:
                events.extend(notices)
                events.extend(monitor(working, state, added, device, now))
                events.extend(proximity_alerts(working, state, memory, point, now, events))
                data["automation"] = working["automation"]
                events.extend(
                    await self.hass.async_add_executor_job(
                        local_news, working, state, self.briefing.cache, device, now
                    )
                )
                main_point, main_radius = point, radius
            else:
                # Each household recipient has an independent silent baseline and deduplication ledger.
                ledger = household.setdefault(tid, {})
                shadow = {
                    "reports": state["reports"],
                    "sent": {},
                    "news_options": {"gps": True},
                    "policy": {
                        "independent": True,
                        "phone": row["topics"],
                        "during_quiet": policy["during_quiet"],
                        "critical": policy["critical"],
                        "window": policy["window"],
                    },
                    **ledger,
                }
                if row["reports"]:
                    notices.extend(monitor(working, shadow, added, device, now))
                working["briefing"] = deepcopy(data.get("briefing"))
                notices.extend(
                    await self.hass.async_add_executor_job(
                        local_news, working, shadow, self.briefing.cache, device, now
                    )
                )
                household[tid] = {k: shadow[k] for k in ("news_delivery",) if k in shadow}
                if notices:
                    batches.append((notices, row["target"], None, False))
        self.motion = {k: v for k, v in self.motion.items() if k in active_ids}
        if household:
            state["household"] = {
                k: v for k, v in household.items() if k in active_ids and k != primary
            }
        if (
            self.profiles != profiles
            or state.get("discovery") != self.state.get("discovery")
            or state.get("policy") != self.state.get("policy")
            or state.get("decisions") != self.state.get("decisions")
        ):
            self.revision = uuid4().hex
        self.profiles = profiles
        for i, (kind, message, fields) in enumerate(events):
            if (
                kind in ("daily", "weekly")
                and data["areas"][0]["alerts"]
                and not quiet(data["areas"][0], datetime.fromtimestamp(now, SAST))
            ):
                events[i] = (
                    kind,
                    message
                    + " "
                    + summary_text(data, data["areas"][0], now, 1 if kind == "daily" else 7),
                    fields,
                )
        c = metrics(data, state, main_point, tracker, main_radius, now, events)
        health = c["total"] - c["active"] + c["stale"]
        if (
            policy["coverage_warning"]
            and self.previous_health is not None
            and health > self.previous_health
            and settings["alerts"]
            and data["areas"][0]["alerts"]
            and not quiet(data["areas"][0], datetime.fromtimestamp(now, SAST))
            and now - state.get("warned", 0) >= DAY
        ):
            events.append(
                (
                    "coverage",
                    f"Coverage change · {health} stale or unavailable news feeds. Check source health.",
                    {},
                )
            )
            state["warned"] = now
        self.previous_health = health
        for r in added:
            if r["id"] in state["sent"]:
                continue
            eligible = [a for a in data["areas"] if matches(a, r)]
            gps = settings["gps_alerts"] and primary != "none"
            if gps and main_point and not eligible:
                mobile = {**data["areas"][0], **main_point, "radius": main_radius}
                if matches(mobile, r):
                    eligible.append(mobile)
                    if now - r["time"] > 900:
                        record(state, now, "Report", "Outside GPS freshness window")
                        continue
            reason = (
                "Notifications off"
                if not settings["alerts"]
                else "Older report"
                if now - r["time"] > 3600
                else "GPS paused and no fixed match"
                if not eligible and gps and not main_point
                else "Outside area or category"
                if not eligible
                else "Quiet hours or disabled"
                if all(
                    not a["alerts"] or quiet(a, datetime.fromtimestamp(now, SAST)) for a in eligible
                )
                else "Below severity threshold"
            )
            record(state, now, "Report", reason)
        if not settings["alerts"]:
            for kind, _, fields in events:
                record(state, now, fields.get("topic", kind), "Notifications off")
        if len(incoming) > len(added):
            record(state, now, "Report", "Duplicate or expired", len(incoming) - len(added))
        data["signals"] = state.get("signals", [])
        token = None
        if settings["alerts"] and settings["companion"].startswith("mobile_app_"):
            first = next((e["report_id"] for _, _, e in events if "report_id" in e), None)
            if first:
                token = uuid4().hex
                pending[token] = {"id": first, "until": now + 7 * 86400}
        if settings["alerts"] and events:
            batches.insert(0, (events, settings["companion"], token, True))
        for batch, _, _, _ in batches:
            for kind, _, fields in batch:
                record(state, now, fields.get("topic", kind), "Queued")
        if state != self.state:
            await self.store.async_save(state)
            self.state = state
        if data != self.data:
            self.revision = uuid4().hex
        if self.data:
            for key, value in data["metrics"].items():
                if self.data["metrics"][key] != value:
                    self.fire(key, {"value": value})
        for kind, _message, fields in events:
            self.fire(kind, fields)
            if kind == "urgent":
                self.fire("incident", fields)
        for batch, target, ack, fallback in batches:
            self.entry.async_create_background_task(
                self.hass,
                self.tracked_delivery(batch, target, settings["dashboard_path"], ack, fallback),
                "Crime Watch alerts",
            )
        return data

    def insights(self):
        return dict(
            policy={**DEFAULT_POLICY, **self.state.get("policy", {})},
            decisions=self.state.get("decisions", []),
            profiles=self.profiles,
            discovery=private_view(self.state),
            inboxes={
                e.entry_id: "IMAP · " + str(i + 1) + " · " + e.entry_id[-5:]
                for i, e in enumerate(self.hass.config_entries.async_entries("imap"))
            },
            last=self.state.get("last_alert"),
            gps=self.data["automation"].get("gps"),
            accuracy=self.data["automation"].get("gps_accuracy"),
        )

    def simulate(self):
        # Fully isolated. Never call change(), refresh(), fire() or any notification service.
        from types import SimpleNamespace

        now = int(time.time())
        conf = {
            **self.data["settings"],
            "gps_tracker": "device_tracker.test",
            "gps_alerts": True,
            "alerts": True,
            "gps_radius": 5,
        }
        state = initial()
        data = snapshot(state, dict(lat=-28, lon=25), conf, now)
        device = SimpleNamespace(
            state="not_home",
            last_updated=datetime.fromtimestamp(now, SAST),
            attributes=dict(latitude=-29, longitude=26, gps_accuracy=10, source_type="gps"),
        )
        row = dict(
            id="simulation", lat=-29.01, lon=26, category="housebreaking", severity="High", time=now
        )
        first = monitor(data, state, [row], device, now)
        again = monitor(data, state, [row], device, now)
        outside = monitor(data, state, [{**row, "id": "far", "lat": -30}], device, now)
        return dict(matched=bool(first), duplicate=not again, outside=not outside)

    async def tracked_delivery(self, events, target, path, token, fallback):
        result = await self.deliver(events, target, path, token, fallback=fallback)
        async with self.lock:
            now = int(time.time())
            if result != "unavailable":
                self.state["last_alert"] = now
            status = (
                "Companion service accepted"
                if result == "companion"
                else "Persistent fallback"
                if target.startswith("mobile_app_")
                else "HA notification created"
            )
            record(
                self.state,
                now,
                "Delivery",
                status if result != "unavailable" else "Additional phone unavailable",
                len(events),
            )
            await self.store.async_save(self.state)
            self.revision = uuid4().hex

    def fire(self, kind, fields):
        self.hass.bus.async_fire(DOMAIN + "_event", {"type": kind, **fields})

    async def test_notification(self):
        async with self.lock:
            now = time.monotonic()
            check(not self.last_test or now - self.last_test >= 60)
            self.last_test = now
            settings = {**DEFAULTS, **self.entry.options}
            return await self.deliver(
                [
                    (
                        "test",
                        "TEST ONLY — Crime Watch ZA. Notification delivery check. No incident.",
                        {},
                    )
                ],
                settings["companion"],
                settings["dashboard_path"],
                None,
            )

    async def deliver(self, events, target, path, token, *, fallback=True):
        # One message per import, including bursts with multiple incident matches.
        title = "Crime Watch ZA"
        if any(
            e[2].get("priority") == "Critical" or e[2].get("severity") == "Critical" for e in events
        ):
            title += " · Critical"
        elif any(e[0] == "urgent" or e[2].get("priority") == "High" for e in events):
            title += " · High priority"
        message = "\n".join(e[1] for e in events[:6])
        if len(events) > 6:
            message += f"\n+ {len(events) - 6} more. Open Crime Watch ZA."
        if target.startswith("mobile_app_") and self.hass.services.has_service("notify", target):
            try:
                async with asyncio.timeout(20):
                    await self.hass.services.async_call(
                        "notify",
                        target,
                        {
                            "title": title,
                            "message": message,
                            "data": notification_data(events, path, token),
                        },
                        blocking=True,
                    )
                return "companion"
            except Exception:  # noqa: BLE001 - isolate third-party notification failures
                _LOGGER.warning("Companion delivery failed")
        if not fallback:
            return "unavailable"
        persistent_notification.async_create(self.hass, message, title)
        return "persistent"
