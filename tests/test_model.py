"""Synthetic unit cases with no dependency on any network or live observations."""

import json
from datetime import datetime

import pytest

from custom_components.crime_watch_za.model import (
    CATEGORIES,
    DAY,
    DEFAULTS,
    SAST,
    distance,
    evaluate,
    incident,
    initial,
    merge,
    quiet,
    snapshot,
    watch,
)
from custom_components.crime_watch_za.providers import Household, WatchFile

T = int(datetime(2026, 10, 5, 9, 0, tzinfo=SAST).timestamp())
HERE = dict(lat=-33.93, lon=18.42)
REPORT = dict(**HERE, time=T, category="other", severity="High")
AREA = dict(
    **HERE,
    kind="School",
    name="School",
    radius=1,
    categories=list(CATEGORIES),
    severity="Low",
    alerts=True,
    start="23:00",
    end="06:00",
)


@pytest.mark.parametrize(
    "patch",
    [
        {"time": T + 1},
        {"time": T - DAY * 366},
        {"lat": 0},
        {"lon": float("nan")},
        {"time": "2026-10-05T09:00"},
        {"severity": "Unknown"},
        {"category": "personal details"},
    ],
)
def test_invalid(patch):
    with pytest.raises(ValueError):
        incident({**REPORT, **patch}, T, "Local")


def test_minimise_dedup():
    a = incident(
        {**REPORT, "id": "private", "lat": -33.9303, "address": "private"}, T, "Watch feed"
    )
    assert "private" not in str(a) and a["lat"] == HERE["lat"]
    b = incident({**REPORT, "time": T - 290}, T, "Local")
    c = incident({**REPORT, "time": T - 301}, T, "Local")
    assert merge(initial(), [a, a, b, c], T) == [a, c]
    with pytest.raises(ValueError):
        Household({**REPORT, "address": "private"}).read(T, {})


def test_watch_boundaries():
    a = watch(AREA)
    for hour in [23, 0, 5]:
        assert quiet(a, datetime(2026, 10, 5, hour))
    assert not quiet(a, datetime(2026, 10, 5, 6))
    assert 1.1 < distance(a, {**a, "lat": a["lat"] + 0.01}) < 1.12
    for patch in [
        {"start": "25:00"},
        {"name": "<script>"},
        {"radius": 101},
        {"radius": 0},
        {"categories": []},
    ]:
        with pytest.raises(ValueError):
            watch({**AREA, **patch})


def test_alerts():
    s = initial()
    s["areas"].append(watch(AREA))
    added = merge(s, [incident(REPORT, T, "Local")], T)
    d = snapshot(s, HERE, {**DEFAULTS, "daily": True, "weekly": True}, T)
    events = evaluate(s, d, added, T)
    assert [e[0] for e in events] == ["urgent", "daily", "weekly"]
    assert len(events[0][2]["area_ids"]) == 2
    assert not evaluate(s, d, added, T)
    assert d["metrics"]["nearest"] == 0
    assert snapshot(s, HERE, DEFAULTS, T + DAY)["metrics"]["within"] == 0


@pytest.mark.parametrize(
    "patch",
    [
        {"categories": ["assault"]},
        {"severity": "Critical"},
        {"alerts": False},
        {"start": "08:00", "end": "10:00"},
    ],
)
def test_suppression(patch):
    s = initial()
    s["areas"][0].update(patch)
    added = merge(s, [incident(REPORT, T, "Local")], T)
    assert not evaluate(s, snapshot(s, HERE, DEFAULTS, T), added, T)


def test_increase():
    s = initial()
    rows = [incident({**REPORT, "time": T - n * DAY}, T, "Local") for n in range(1, 29)]
    merge(s, rows, T)
    added = merge(s, [incident({**REPORT, "time": T - 3600 * n}, T, "Local") for n in range(5)], T)
    assert [e[0] for e in evaluate(s, snapshot(s, HERE, DEFAULTS, T), added, T)] == [
        "urgent",
        "urgent",
        "increase",
    ]
    assert not evaluate(s, snapshot(s, HERE, DEFAULTS, T), added, T)


def test_feed(tmp_path):
    import time

    now = int(time.time())
    path = tmp_path / "watch.json"
    feed = WatchFile(path)
    with pytest.raises(ValueError):
        feed.read(now, {})
    path.write_text(json.dumps([{**REPORT, "time": now}]))
    items, cache = feed.read(now, {})
    assert len(items) == 1
    assert not feed.read(now + 300, cache)[0]
    assert feed.read(now + 2 * DAY, cache)[1]["status"] == "Delayed"
    path.write_text("[{}]")
    with pytest.raises(KeyError):
        feed.read(now + 300, cache)
    path.write_bytes(b" " * 1048577)
    with pytest.raises(ValueError):
        feed.read(now, {})
