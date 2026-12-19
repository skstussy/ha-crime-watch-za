"""Configure Crime Watch ZA through Home Assistant."""

from homeassistant import config_entries
from homeassistant.core import callback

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


def form(hass, options):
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
            (vol.Optional if key in ("watch_url", "network_url") else vol.Required)(
                key, default=value
            ): (
                vol.All(str, vol.Match(NETWORK_PATTERN), vol.Length(max=512))
                if key == "network_url"
                else vol.All(str, vol.Match(FEED_PATTERN), vol.Length(max=512))
                if key == "watch_url"
                else vol.In(feeds)
                if key == "feed_entity"
                else vol.All(
                    str, vol.Match(r"^/[a-zA-Z0-9_-]+(?:/[a-zA-Z0-9_-]+)*$"), vol.Length(max=160)
                )
                if key == "dashboard_path"
                else vol.In(choices)
                if key == "companion"
                else vol.All(vol.Coerce(int), vol.Range(min=1, max=100))
                if key == "radius"
                else vol.All(vol.Coerce(int), vol.Range(min=0, max=23))
                if key == "summary_hour"
                else bool
            )
            for key, value in values.items()
            if key in DEFAULTS
        }
    )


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
