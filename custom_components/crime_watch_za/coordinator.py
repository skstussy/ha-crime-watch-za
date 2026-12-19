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

from .config_flow import form
from .model import DEFAULTS, DOMAIN, check, evaluate, initial, merge, snapshot, watch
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
        self.revision = uuid4().hex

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
        if op == "report":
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
                area = watch(payload, index == 0)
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
        elif op == "settings":
            check(set(payload) <= set(DEFAULTS))
            settings = form(self.hass, settings)({**settings, **payload})
        if settings != dict(self.entry.options):
            self.hass.config_entries.async_update_entry(self.entry, options=settings)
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
        added = merge(state, incoming, now)
        if op == "report" and not added:
            raise ValueError("Duplicate")
        home = {"lat": self.hass.config.latitude, "lon": self.hass.config.longitude}
        data = snapshot(state, home, settings, now)
        events = evaluate(state, data, added, now)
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
                self.deliver(events, settings["companion"]),
                "Crime Watch alerts",
            )
        return data

    def fire(self, kind, fields):
        self.hass.bus.async_fire(DOMAIN + "_event", {"type": kind, **fields})

    async def deliver(self, events, target):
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
                        {"title": title, "message": message},
                        blocking=True,
                    )
                return
            except Exception:  # noqa: BLE001 - isolate third-party notification failures
                _LOGGER.warning("Companion delivery failed, using a persistent notification")
        persistent_notification.async_create(self.hass, message, title)
