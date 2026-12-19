"""Validate packaged reference data against the source and reject inconsistent inputs."""

import json
from datetime import UTC, datetime
from pathlib import Path
from types import SimpleNamespace

import pytest

from custom_components.crime_watch_za.connections import parse_feed, sensor_feed
from custom_components.crime_watch_za.providers import WatchFile
from tools.history import CODES, series

WWW = Path("custom_components/crime_watch_za/www")
NOW = 1790000000
FEATURE = {
    "type": "Feature",
    "geometry": {"type": "Point", "coordinates": [18.4245, -33.9312]},
    "properties": {"category": "assault", "severity": "High", "time": NOW, "address": "redacted"},
}
COLLECTION = {"type": "FeatureCollection", "features": [FEATURE]}


def test_reference():
    geo = json.loads((WWW / "districts.json").read_text(encoding="utf8"))
    data = json.loads((WWW / "history.json").read_text())
    assert data["categories"] == CODES
    assert data["codes"] == [f["properties"]["code"] for f in geo["features"]]
    assert len(set(data["codes"])) == 1167
    assert len({f["properties"]["province"] for f in geo["features"]}) == 9
    for row in data["periods"].values():
        assert set(row) == set(CODES)
        for values in row.values():
            assert len(values) == 1167
            assert all(x is None or type(x) is int and x >= 0 for x in values)
    # SAPS 2026-27 Q2 presentation, national comparison table on page 8.
    assert sum(n or 0 for n in data["periods"]["2025 Q3"]["1"]) == 5794


def test_bad_csv(tmp_path):
    p = tmp_path / "bad.csv"
    p.write_text("name,value")
    with pytest.raises(ValueError, match="Schema changed"):
        series(p, "test")


def test_geojson(tmp_path):
    p = tmp_path / "watch.json"
    p.write_text(json.dumps(COLLECTION))
    import os

    os.utime(p, (NOW, NOW))
    rows, _ = WatchFile(p).read(NOW, {})
    assert rows[0]["lat"] == -33.93 and rows[0]["lon"] == 18.42
    assert "redacted" not in str(rows)
    with pytest.raises(ValueError):
        parse_feed(
            {**COLLECTION, "features": [{**FEATURE, "geometry": {"type": "Polygon"}}]}, NOW, "Test"
        )


def test_sensor():
    source = SimpleNamespace(
        state="ok",
        entity_id="sensor.authorised",
        last_updated=datetime.fromtimestamp(NOW, UTC),
        attributes={"reports": COLLECTION},
    )
    rows, cache = sensor_feed(source, NOW, {})
    assert len(rows) == 1 and rows[0]["source"] == "HA feed"
    assert sensor_feed(source, NOW, cache)[0] == []
    assert sensor_feed(source, NOW + 90000, cache)[1]["status"] == "Delayed"
    source.state = "unavailable"
    assert sensor_feed(source, NOW, cache)[1]["status"] == "Unavailable"
    assert sensor_feed(None, NOW, {})[0] == []
