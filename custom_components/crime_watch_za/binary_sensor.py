"""Availability of the explicitly selected background GPS tracker."""

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .model import DOMAIN
from .sensor import DEVICE


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([LocationReady(entry.runtime_data)])


class LocationReady(CoordinatorEntity, BinarySensorEntity):
    _attr_name = "GPS available"
    _attr_has_entity_name = True
    _attr_unique_id = DOMAIN + "_gps_available"
    _attr_icon = "mdi:crosshairs-gps"
    _attr_device_info = DEVICE

    @property
    def is_on(self):
        return self.coordinator.data["automation"]["gps"]
