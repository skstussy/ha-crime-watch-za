"""Home metrics use a rolling 24-hour window."""

from datetime import UTC, datetime

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .intelligence import NEW_METRICS
from .model import DOMAIN, SENSORS
from .monitor import EXTRA

DEVICE = DeviceInfo(
    identifiers={(DOMAIN, DOMAIN)},
    name="Crime Watch ZA",
    manufacturer="Crime Watch ZA",
    model="Neighbourhood monitor",
)

ALL = {**SENSORS, **EXTRA, **NEW_METRICS}


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities(CrimeSensor(entry.runtime_data, key) for key in ALL)


class CrimeSensor(CoordinatorEntity, SensorEntity):
    _attr_has_entity_name = True
    _attr_device_info = DEVICE
    _attr_icon = "mdi:shield-map-marker"

    def __init__(self, coordinator, key):
        super().__init__(coordinator)
        self.key = key
        self._attr_name = ALL[key]
        self._attr_unique_id = f"{DOMAIN}_{key}"
        if key in ("gps_accuracy", "shooting_mentions", "hijacking_mentions", "last_alert"):
            self._attr_entity_registry_enabled_default = False
        if key == "gps_accuracy":
            self._attr_native_unit_of_measurement = "m"
            self._attr_device_class = SensorDeviceClass.DISTANCE
        if key in ("time", "updated", "last_alert"):
            self._attr_device_class = SensorDeviceClass.TIMESTAMP
        if key == "near_age":
            self._attr_native_unit_of_measurement = "min"
        if key in ("nearest", "near_distance"):
            self._attr_native_unit_of_measurement = "km"
            self._attr_device_class = SensorDeviceClass.DISTANCE

    @property
    def native_value(self):
        if self.key in NEW_METRICS:
            v = self.coordinator.data["automation"].get(self.key)
            return datetime.fromtimestamp(v, UTC) if self.key == "last_alert" and v else v
        if self.key in EXTRA:
            return self.coordinator.data["automation"][self.key]
        value = self.coordinator.data["metrics"][self.key]
        if self.key in ("time", "updated") and value is not None:
            return datetime.fromtimestamp(value, UTC)
        return value
