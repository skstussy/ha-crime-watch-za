"""Exercise opt-in publication notices with synthetic data, never a live phone."""

import asyncio
import json
from unittest.mock import AsyncMock

import pytest

from custom_components.crime_watch_za import briefing as b
from custom_components.crime_watch_za.config_flow import public_place
from custom_components.crime_watch_za.local_news import (
    district_context,
    inside,
    local_match,
    local_news,
    validate_options,
)
from custom_components.crime_watch_za.model import DEFAULTS, initial
from tests.test_briefing import rss
from tests.test_monitor import NOW, tracker


def area():
    return {
        **public_place("Bellville, Western Cape"),
        "province": "Western Cape",
        "name": "Bellville",
        "radius": 5,
    }


def fixture():
    state = initial()
    state["news_options"] = {"breakins": True}
    state["monitoring"] = area()
    data = dict(
        areas=state["areas"], settings=DEFAULTS.copy(), briefing=dict(breakins=[], robberies=[])
    )
    snap = dict(checked=NOW, hits=[])
    cache = {b.CRIME: snap}
    assert not local_news(data, state, cache, None, NOW)
    snap["hits"] = [dict(published=NOW, key="digest", place="Bellville", area="Western Cape")]
    return data, state, cache


def test_first_check_mutes_and_same_title_never_repeats():
    data, state, cache = fixture()
    state.pop("news_delivery")
    assert not local_news(data, state, cache, None, NOW)
    assert not local_news(data, state, cache, None, NOW)
    cache[b.CRIME]["hits"][0]["key"] = "different"
    events = local_news(data, state, cache, None, NOW)
    assert len(events) == 1 and events[0][0] == "news" and "Unverified news" in str(events)
    assert "Bellville" not in str(events) + json.dumps(state["news_delivery"])
    assert not state["sent"] and not state["reports"]
    assert not local_news(data, json.loads(json.dumps(state)), cache, None, NOW)
    cache[b.CRIME]["hits"][0]["key"] = "similar"
    assert not local_news(data, state, cache, None, NOW)
    data.pop("briefing")
    assert not local_news(data, state, cache, None, NOW) and "news_delivery" not in state


@pytest.mark.parametrize(
    "block",
    [
        "old",
        "future",
        "old_day",
        "failed",
        "quiet",
        "alerts",
        "home",
        "off",
        "archive",
        "radius",
        "moved",
        "disabled",
    ],
)
def test_suppression(block):
    data, state, cache = fixture()
    snap = cache[b.CRIME]
    row = snap["hits"][0]
    if block == "old":
        row["published"] -= 21601
    if block == "future":
        row["published"] += 1
    if block == "old_day":
        row["reported_day"] = "2022-01-01"
    if block == "failed":
        snap["failures"] = 1
    if block == "quiet":
        data["areas"][0].update(start="00:00", end="23:59")
    if block == "alerts":
        data["settings"]["alerts"] = False
    if block == "home":
        data["areas"][0]["alerts"] = False
    if block == "off":
        state["news_options"]["breakins"] = False
    if block == "archive":
        data["briefing"]["breakins"] = snap.pop("hits")
    if block == "radius":
        row.update(place="Pretoria", area="Gauteng")
    if block == "moved":
        state.pop("monitoring")
    if block == "disabled":
        cache.clear()
    assert not local_news(data, state, cache, None, NOW)
    if block == "moved":
        state["monitoring"] = area()
        assert not local_news(data, state, cache, None, NOW)


@pytest.mark.parametrize(
    ("age", "accuracy", "enabled", "ok"),
    [(0, 5, True, True), (1801, 5, True, False), (0, 5001, True, False), (0, 5, False, False)],
)
def test_gps(age, accuracy, enabled, ok):
    data, state, cache = fixture()
    state.pop("monitoring")
    data["settings"].update(gps_alerts=enabled, gps_tracker="device_tracker.test")
    state["news_options"].update(gps=True)
    fix = tracker(age, gps_accuracy=accuracy, latitude=area()["lat"], longitude=area()["lon"])
    events = local_news(data, state, cache, fix, NOW)
    assert bool(events) == ok
    assert "device_tracker" not in str(events) + str(state["news_delivery"])


def test_robbery_separate_switch():
    for enabled in (True, False):
        data, state, cache = fixture()
        state["news_options"]["robberies"] = enabled
        snap = cache[b.CRIME]
        snap["robberies"] = snap.pop("hits")
        result = local_news(data, state, cache, None, NOW)
        assert bool(result) == enabled
        if enabled:
            assert "Robbery" in result[0][1] and "Break-in" not in result[0][1]


def test_regions():
    assert inside(1, 1, [[0, 0], [0, 2], [2, 2], [2, 0], [0, 0]])
    a = area()
    assert district_context(a, "radius") == {}
    one = district_context(a, "precinct")
    many = district_context(a, "neighbours")
    assert len(one) == 1 and one.items() < many.items()
    from custom_components.crime_watch_za.bulletins import centres
    from custom_components.crime_watch_za.local_news import district

    for (name, province), (lat, lon) in centres().items():
        if province != a["province"] or abs(a["lat"] - lat) > 0.35:
            continue
        h = dict(place=name, area=province, centre=dict(lat=lat, lon=lon))
        if district(lon, lat) in many.keys() - one.keys() and not local_match(a, h, one):
            assert local_match(a, h, many) in many.values()
            return
    pytest.fail("Expected a neighbouring public centre")


@pytest.mark.parametrize(
    "bad",
    [
        None,
        {"pace": "unlimited"},
        {"scope": "global"},
        {"disabled": ["unknown"]},
        {"disabled": "bad"},
        {"gps": 1},
        {"url": "unknown"},
    ],
)
def test_invalid(bad):
    with pytest.raises(ValueError):
        validate_options(bad)


def test_gentle_disabled_and_paused(monkeypatch):
    async def run():
        async def get(url, *args, **kwargs):
            if url in b.RSS.values():
                return rss("Housebreaking in Bellville", NOW), None
            raise OSError

        http = AsyncMock(side_effect=get)
        monkeypatch.setattr(b, "download", http)
        provider = b.Briefing()
        state = {}
        await provider.refresh(True, None, NOW, state)
        start = http.await_count
        await provider.refresh(True, None, NOW + 119, state)
        assert http.await_count == start
        await provider.refresh(True, None, NOW + 120, state)
        assert http.await_count == start + 1
        state["news_options"] = dict(disabled=[b.CRIME], pace="paused")
        result = (await provider.refresh(True, None, NOW + 360, state))["briefing"]
        assert b.CRIME not in result["feeds"] and b.CRIME not in result["scans"]
        assert b.CRIME not in result["breakins"][0]["sources"]
        assert http.await_count == start + 1
        state["news_options"]["disabled"] = list(b.RSS)
        result = (await provider.refresh(True, None, NOW + 370, state))["briefing"]
        assert not result["breakins"] and not result["scans"]

    asyncio.run(run())
