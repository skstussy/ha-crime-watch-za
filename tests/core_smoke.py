"""Exercise real Core storage, event trigger, coordinator and sensors in isolation."""

import asyncio
import tempfile
import time
from types import MappingProxyType
from unittest.mock import Mock

from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import frame

from custom_components.crime_watch_za import CrimeCoordinator
from custom_components.crime_watch_za.config_flow import form
from custom_components.crime_watch_za.device_trigger import async_attach_trigger
from custom_components.crime_watch_za.model import DOMAIN
from custom_components.crime_watch_za.sensor import CrimeSensor


async def run(path):
    hass = HomeAssistant(path)
    frame.async_setup(hass)
    hass.config.latitude = -33.93
    hass.config.longitude = 18.42
    options = form(hass, {})({"alerts": False})
    entry = ConfigEntry(
        domain=DOMAIN,
        title="Crime Watch ZA",
        unique_id=DOMAIN,
        data={},
        source="user",
        options=options,
        version=1,
        minor_version=1,
        discovery_keys=MappingProxyType({}),
        subentries_data=None,
        state=ConfigEntryState.SETUP_IN_PROGRESS,
    )
    hass.config_entries = Mock()
    c = CrimeCoordinator(hass, entry)
    await c.async_config_entry_first_refresh()
    assert c.data["metrics"]["within"] == 0
    hits = []

    async def action(variables, context):
        hits.append(variables["trigger"]["event"].data)

    remove = await async_attach_trigger(
        hass,
        {"type": "urgent"},
        action,
        {"variables": {}, "trigger_data": {"id": "test", "idx": "1", "alias": None}},
    )
    report = {
        "category": "other",
        "time": int(time.time()) - 1,
        "severity": "High",
        "lat": -33.93,
        "lon": 18.42,
    }
    await c.change("report", report)
    await hass.async_block_till_done()
    assert len(hits) == 1, hits
    assert CrimeSensor(c, "within").native_value == 1
    assert CrimeSensor(c, "time").native_value.tzinfo
    c2 = CrimeCoordinator(hass, entry)
    await c2.async_config_entry_first_refresh()
    assert c2.data["reports"] == c.data["reports"]
    assert len(hits) == 1
    remove()
    await c.async_shutdown()
    await c2.async_shutdown()
    print("Core smoke passed")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as path:
        asyncio.run(run(path))
