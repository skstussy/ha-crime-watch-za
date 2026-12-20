"""GPS safety, opt-in RSS and local-only classification tests."""

import asyncio
from datetime import datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from custom_components.crime_watch_za import briefing as b
from custom_components.crime_watch_za.locality import aliases
from custom_components.crime_watch_za.model import DEFAULTS, SAST, initial, snapshot
from custom_components.crime_watch_za.monitor import fix, monitor
from tests.test_briefing import rss

NOW = 1797752600


def tracker(age=0, **options):
    return SimpleNamespace(
        state="not_home",
        last_updated=datetime.fromtimestamp(NOW - age, SAST),
        attributes={
            "latitude": -33.900212,
            "longitude": 18.628534,
            "source_type": "gps",
            "gps_accuracy": 15,
            **options,
        },
    )


@pytest.mark.parametrize(
    "state",
    [
        None,
        tracker(1800),
        tracker(-61),
        tracker(gps_accuracy=0),
        tracker(gps_accuracy=None),
        tracker(gps_accuracy=5001),
        tracker(latitude=float("nan")),
        tracker(longitude=50),
        tracker(source_type="router"),
    ],
)
def test_bad_fix(state):
    assert fix(state, 5, NOW) is None


def test_proximity():
    state = initial()
    settings = {**DEFAULTS, "gps_tracker": "device_tracker.phone", "gps_alerts": True}
    r = dict(id="r", time=NOW - 5, category="housebreaking", severity="High", lat=-33.90, lon=18.63)
    state["reports"] = [r]
    data = snapshot(state, dict(lat=-34, lon=18), settings, NOW)
    data["briefing"] = dict(
        feeds={"A": dict(status="Available", items=1, published=NOW - 700000)},
        breakins=[dict(centre=r, residential=True)],
        robberies=[dict(centre=r), dict(centre=None), dict(centre=dict(lat=-27, lon=25))],
    )
    assert not monitor(data, state, [r], tracker(1800), NOW)
    assert data["automation"]["near_count"] is None
    assert data["automation"]["robbery_mentions"] is None
    assert not monitor(data, state, [dict(r, time=NOW - 901)], tracker(), NOW)
    data["areas"][0].update(start="00:00", end="23:59")
    assert not monitor(data, state, [r], tracker(), NOW)
    data["areas"][0].update(end="00:00", severity="Critical")
    assert not monitor(data, state, [r], tracker(), NOW)
    data["areas"][0].update(severity="Moderate")
    (event,) = monitor(data, state, [r], tracker(), NOW)
    assert event[0] == "urgent" and event[2]["area_ids"] == ["nearby"]
    assert "latitude" not in str(event) and "900212" not in str(state)
    assert not monitor(data, state, [r], tracker(), NOW)
    metrics = data["automation"]
    assert metrics["near_count"] == metrics["delayed_feeds"] == metrics["residential"] == 1
    assert metrics["robbery_mentions"] == 1
    assert metrics["near_age"] == 0 and 0 < metrics["near_distance"] < 1


@pytest.mark.parametrize(
    "value",
    [
        "Bellville=Table View",
        "Test=.*",
        "West Cape",
        "xyz=Unlisted",
        "a+b=Bellville",
        "Weskaap=Bellville",
    ],
)
def test_bad_alias(value):
    with pytest.raises(ValueError):
        aliases(value)


def test_local_terms():
    for title, topic in [
        ("Woninginbrake in Bellvillesuid", "Housebreaking"),
        ("Huisroof in Bellvillesuid", "Home robbery"),
        ("House robbery in Bellvillesuid", "Home robbery"),
    ]:
        hits = []
        (row,) = b.news(
            rss(title, NOW),
            NOW,
            b.CUSTOM,
            matches=hits,
            substitutions=aliases("Bellvillesuid=Bellville South"),
        )
        assert row[1] == topic and row[4] == "Bellville South"
        assert bool(hits) == (topic == "Housebreaking")


def test_manual_limits(monkeypatch):
    async def run():
        c = b.Briefing()
        url = "https://example.org/approved/"
        opts = {"rss_url": url}

        async def download(endpoint, *args, **kwargs):
            if "alerts.live" in endpoint:
                raise OSError
            return rss(
                "Residential burglary in Meyersdal" if url == endpoint else "Update", NOW
            ), None

        http = AsyncMock(side_effect=download)
        monkeypatch.setattr(b, "download", http)
        digest = (await c.refresh(True, None, NOW, settings=opts))["briefing"]
        assert digest["breakins"][0]["centre"]["lat"] < 0
        assert digest["eligible"] == NOW + 900 and url not in str(digest)
        n = http.await_count
        await c.refresh(True, None, NOW + 20, settings=opts, manual=True)
        assert http.await_count == n
        await c.refresh(True, None, NOW + 901, settings=opts, manual=True)
        assert http.await_count == n * 2 - 1
        assert (await c.refresh(True, None, NOW + 902))["briefing"]["breakins"] == []
        assert b.CUSTOM not in c.cache

    asyncio.run(run())
