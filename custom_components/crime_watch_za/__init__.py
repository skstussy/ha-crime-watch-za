"""Crime Watch ZA entry lifecycle and authenticated dashboard API."""

from pathlib import Path

from homeassistant.components import websocket_api
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.service import async_register_admin_service
from homeassistant.helpers.storage import Store

from .briefing import CUSTOM, RSS
from .config_flow import destinations, vol
from .coordinator import CrimeCoordinator
from .discovery import accept_mail
from .local_news import OPTIONS
from .model import DOMAIN

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
PATH = "/crime-watch-za-assets"


async def async_setup(hass, config):
    await hass.http.async_register_static_paths(
        [StaticPathConfig(PATH, str(Path(__file__).parent / "www"), False)]
    )
    add_extra_js_url(hass, PATH + "/crime-watch-za.js?v=1.17.0")
    websocket_api.async_register_command(hass, dashboard)

    async def record(call):
        coordinator = hass.data.get(DOMAIN)
        if not coordinator or not coordinator.entry.options.get("security"):
            raise ServiceValidationError("Enable private security events in Crime Watch ZA first")
        await coordinator.change("signal", dict(call.data))

    async_register_admin_service(
        hass,
        DOMAIN,
        "record_signal",
        record,
        schema=vol.Schema(
            {
                vol.Required("source"): vol.In(["imap", "shortcut", "frigate", "alarm"]),
                vol.Required("kind"): vol.In(["person", "vehicle", "alarm", "break_in", "warning"]),
            }
        ),
    )
    return True


async def async_setup_entry(hass, entry):
    coordinator = CrimeCoordinator(hass, entry)
    entry.runtime_data = coordinator
    await coordinator.async_config_entry_first_refresh()
    # Keep the scheduler alive even if every entity has been disabled.
    entry.async_on_unload(coordinator.async_add_listener(lambda: None))
    entry.async_on_unload(entry.add_update_listener(options_changed))
    await hass.config_entries.async_forward_entry_setups(entry, ["sensor", "binary_sensor"])

    async def on_action(event):
        action = event.data.get("action")
        if isinstance(action, str) and action.startswith("CWZA_ACK_"):
            try:
                await coordinator.change("ack", {"token": action.removeprefix("CWZA_ACK_")})
            except ValueError:
                return

    async def on_mail(event):
        if accept_mail(coordinator.state.get("policy", {}), event.data):
            await coordinator.change("mail", event.data)

    entry.async_on_unload(hass.bus.async_listen("imap_content", on_mail))
    entry.async_on_unload(hass.bus.async_listen("mobile_app_notification_action", on_action))
    hass.data[DOMAIN] = coordinator
    return True


async def options_changed(hass, entry):
    await entry.runtime_data.async_request_refresh()


async def async_unload_entry(hass, entry):
    if await hass.config_entries.async_unload_platforms(entry, ["sensor", "binary_sensor"]):
        hass.data.pop(DOMAIN, None)
        return True
    return False


async def async_remove_entry(hass, entry):
    await Store(hass, 1, DOMAIN).async_remove()


@websocket_api.websocket_command(
    {
        vol.Required("type"): DOMAIN + "/dashboard",
        vol.Required("op"): vol.In(
            [
                "get",
                "report",
                "watch",
                "monitoring",
                "delete",
                "settings",
                "remove_report",
                "refresh",
                "test_notification",
                "simulate",
                "setup",
            ]
        ),
        vol.Optional("payload", default={}): dict,
    }
)
@websocket_api.async_response
async def dashboard(hass, connection, msg):
    coordinator = hass.data.get(DOMAIN)
    if not coordinator or not coordinator.last_update_success:
        connection.send_error(
            msg["id"],
            "unavailable",
            "Crime Watch ZA is unavailable. Check the integration.",
        )
        return
    admin = connection.user.is_admin
    if not admin and (msg["op"] != "get" or not coordinator.entry.options.get("shared")):
        connection.send_error(msg["id"], "unauthorized", "Administrator access required.")
        return
    if msg["op"] == "get" and msg["payload"].get("revision") == coordinator.revision:
        connection.send_result(msg["id"], {"unchanged": True})
        return
    try:
        if msg["op"] == "simulate":
            if msg["payload"]:
                raise ValueError
            connection.send_result(msg["id"], coordinator.simulate())
            return
        if msg["op"] == "test_notification":
            if msg["payload"]:
                raise ValueError
            result = await coordinator.test_notification()
            connection.send_result(msg["id"], {"delivery": result})
            return
        data = (
            coordinator.data
            if msg["op"] == "get"
            else await coordinator.change(msg["op"], msg["payload"])
        )
    except (
        KeyError,
        TypeError,
        ValueError,
        OverflowError,
        AttributeError,
        vol.Invalid,
    ):
        connection.send_error(
            msg["id"],
            "invalid",
            "Check fields, duplicate reports, area names and times (SAST).",
        )
        return
    connection.send_result(
        msg["id"],
        {
            **{k: v for k, v in data.items() if k != "automation"},
            "admin": admin,
            "insights": coordinator.insights() if admin else {},
            "news_options": {**OPTIONS, **coordinator.state.get("news_options", {})}
            if admin
            else {},
            "publishers": [*RSS, CUSTOM] if admin else [],
            "signals": data.get("signals", []) if admin else [],
            "wolf": data.get("wolf") if admin else None,
            "zones": {
                s.entity_id: s.name
                for s in hass.states.async_all("zone")
                if s.entity_id != "zone.home"
            }
            if admin
            else {},
            "feeds": [
                s.entity_id for s in hass.states.async_all("sensor") if "reports" in s.attributes
            ]
            if admin
            else [],
            "revision": coordinator.revision,
            "settings": data["settings"] if admin else {},
            "targets": destinations(hass) if admin else {},
        },
    )
