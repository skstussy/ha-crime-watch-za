"""Configure Crime Watch ZA through Home Assistant."""

import json
import re
from pathlib import Path

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.helpers import selector

from .locality import aliases
from .model import DEFAULTS, DOMAIN
from .online import FEED_PATTERN, NETWORK_PATTERN

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol


def destinations(hass):
    return {
        "persistent": "Home Assistant",
        **{
            name: name.removeprefix("mobile_app_").replace("_", " ")
            for name in hass.services.async_services_for_domain("notify")
            if name.startswith("mobile_app_")
        },
    }


def validate_aliases(value):
    try:
        aliases(value)
    except ValueError as exc:
        raise vol.Invalid("Use alias=place") from exc
    return value


def form(hass, options):
    gps = {
        "none": "Disabled",
        **{
            s.entity_id: s.entity_id
            for s in hass.states.async_all("device_tracker")
            if s.attributes.get("source_type") == "gps"
        },
    }
    current = options.get("gps_tracker", "none")
    gps.setdefault(current, current)
    values = {**DEFAULTS, **options}
    choices = destinations(hass)
    choices.setdefault(values["companion"], "Unavailable device")
    feeds = {
        "none": "Disabled",
        **{
            s.entity_id: s.entity_id
            for s in hass.states.async_all("sensor")
            if "reports" in s.attributes
        },
    }
    feeds.setdefault(values["feed_entity"], values["feed_entity"])
    return vol.Schema(
        {
            (
                vol.Optional
                if key in ("watch_url", "network_url", "rss_url", "aliases")
                else vol.Required
            )(key, default=value): (
                vol.All(str, vol.Match(NETWORK_PATTERN), vol.Length(max=512))
                if key == "network_url"
                else vol.All(str, vol.Match(FEED_PATTERN), vol.Length(max=512))
                if key in ("watch_url", "rss_url")
                else validate_aliases
                if key == "aliases"
                else vol.In(gps)
                if key == "gps_tracker"
                else vol.In(feeds)
                if key == "feed_entity"
                else vol.All(
                    str, vol.Match(r"^/[a-zA-Z0-9_-]+(?:/[a-zA-Z0-9_-]+)*$"), vol.Length(max=160)
                )
                if key == "dashboard_path"
                else vol.In(choices)
                if key == "companion"
                else vol.All(vol.Coerce(int), vol.Range(min=1, max=100))
                if key in ("radius", "gps_radius")
                else vol.All(vol.Coerce(int), vol.Range(min=0, max=23))
                if key == "summary_hour"
                else bool
            )
            for key, value in values.items()
            if key in DEFAULTS
        }
    )


def public_place(label):
    """Only submit static, published place centres from the offline gazetteer."""
    places = json.loads((Path(__file__).parent / "www/places.json").read_text("utf8"))
    match = {
        (f"{n}, {p}", lat, lon)
        for n, p, lat, lon, province in places
        if not province and label.strip().casefold() in (n.casefold(), f"{n}, {p}".casefold())
    }
    if len(match) != 1:
        return None
    place, lat, lon = match.pop()
    return {"place": place, "lat": lat, "lon": lon}


class CrimeFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            await self.async_set_unique_id(DOMAIN)
            self._abort_if_unique_id_configured()
            return self.async_create_entry(title="Crime Watch ZA", data={}, options=user_input)
        return self.async_show_form(step_id="user", data_schema=form(self.hass, {}))

    async def async_step_reconfigure(self, user_input=None):
        entry = self._get_reconfigure_entry()
        old = entry.data.get("wolf", {})
        errors = {}
        if user_input is not None:
            data = dict(entry.data)
            if not user_input["enable_sia"]:
                data.pop("wolf", None)
            else:
                point = await self.hass.async_add_executor_job(
                    public_place, user_input.get("place", "")
                )
                key = user_input.get("api_key") or old.get("api_key", "")
                if not point:
                    errors["place"] = "unknown_place"
                if not re.fullmatch(r"[!-~]{8,256}", key):
                    errors["api_key"] = "invalid_key"
                if not errors:
                    data["wolf"] = {**point, "api_key": key}
            if not errors:
                return self.async_update_reload_and_abort(
                    entry, data=data, reason="reconfigure_successful"
                )
        return self.async_show_form(
            step_id="reconfigure",
            errors=errors,
            data_schema=vol.Schema(
                {
                    vol.Required("enable_sia", default=bool(old)): bool,
                    vol.Optional("place", default=(user_input or old).get("place", "")): str,
                    vol.Optional("api_key"): selector.TextSelector(
                        selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD)
                    ),
                }
            ),
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return Options()


class Options(config_entries.OptionsFlow):
    async def async_step_init(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)
        return self.async_show_form(
            step_id="init", data_schema=form(self.hass, self.config_entry.options)
        )
