"""Native device triggers for changes and watch alerts."""

from homeassistant.components.device_automation import DEVICE_TRIGGER_BASE_SCHEMA
from homeassistant.components.homeassistant.triggers import event
from homeassistant.helpers import device_registry

from .config_flow import vol
from .model import DOMAIN, TRIGGERS

TRIGGER_SCHEMA = DEVICE_TRIGGER_BASE_SCHEMA.extend({vol.Required("type"): vol.In(TRIGGERS)})


async def async_get_triggers(hass, device_id):
    device = device_registry.async_get(hass).async_get(device_id)
    if not device or (DOMAIN, DOMAIN) not in device.identifiers:
        return []
    return [
        dict(platform="device", domain=DOMAIN, device_id=device_id, type=kind) for kind in TRIGGERS
    ]


async def async_attach_trigger(hass, config, action, trigger_info):
    cfg = event.TRIGGER_SCHEMA(
        {
            "platform": "event",
            "event_type": DOMAIN + "_event",
            "event_data": {"type": config["type"]},
        }
    )
    return await event.async_attach_trigger(hass, cfg, action, trigger_info, platform_type="device")
