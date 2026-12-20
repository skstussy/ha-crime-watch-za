"""Serialise imports, admin changes and alert scheduling."""

import asyncio
import logging
import time
from copy import deepcopy
from datetime import timedelta
from uuid import uuid4

from homeassistant.components import persistent_notification
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

from .briefing import Briefing
from .config_flow import form, public_place
from .connections import notification_data, sensor_feed, sync_zones, zone_point
from .local_news import local_news, validate_options
from .model import DEFAULTS, DOMAIN, check, evaluate, initial, merge, snapshot, watch
from .monitor import monitor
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
            if "news_options" in payload:
                prefs = validate_options(payload.pop("news_options"))
                if prefs != state.get("news_options"):
                    state["news_options"] = prefs
                    state.pop("news_delivery", None)
            check(set(payload) <= set(DEFAULTS))
            settings = form(self.hass, settings)({**settings, **payload})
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
        _, context = await asyncio.gather(
            update_online(state, settings, now, self.hass.config.path(LOCAL_NAME)),
            self.briefing.refresh(
                settings["news"], self.entry.data.get("wolf"), now, state, settings, op == "refresh"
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
        add_online(data, state, now)
        data.update(context)
        data["monitoring"] = state.get("monitoring")
        tracker = (
            self.hass.states.get(settings["gps_tracker"])
            if settings["gps_tracker"] != "none"
            else None
        )
        events.extend(monitor(data, state, added, tracker, now))
        events.extend(
            await self.hass.async_add_executor_job(
                local_news, data, state, self.briefing.cache, tracker, now
            )
        )
        data["signals"] = state.get("signals", [])
        token = None
        if settings["alerts"] and settings["companion"].startswith("mobile_app_"):
            first = next((e["report_id"] for _, _, e in events if "report_id" in e), None)
            if first:
                token = uuid4().hex
                pending[token] = {"id": first, "until": now + 7 * 86400}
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
        if settings["alerts"] and events:
            self.entry.async_create_background_task(
                self.hass,
                self.deliver(events, settings["companion"], settings["dashboard_path"], token),
                "Crime Watch alerts",
            )
        return data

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

    async def deliver(self, events, target, path, token):
        # One message per import, including bursts with multiple incident matches.
        title = "Crime Watch ZA"
        if any(e[0] == "urgent" for e in events):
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
                _LOGGER.warning("Companion delivery failed, using a persistent notification")
        persistent_notification.async_create(self.hass, message, title)
        return "persistent"
