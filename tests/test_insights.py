"""Isolated scenarios for monitoring, routing, summaries and publication rules."""

import json
from datetime import datetime

import pytest

from custom_components.crime_watch_za import briefing
from custom_components.crime_watch_za.connections import notification_data
from custom_components.crime_watch_za.intelligence import (
    DEFAULT_POLICY,
    coverage,
    metrics,
    phone_state,
    record,
    summary,
    validate,
)
from custom_components.crime_watch_za.local_news import local_news
from custom_components.crime_watch_za.model import DAY, DEFAULTS, SAST, evaluate, initial, snapshot
from custom_components.crime_watch_za.monitor import fix
from tests.test_briefing import rss
from tests.test_local_news import area, fixture
from tests.test_monitor import NOW, tracker


@pytest.mark.parametrize(
    ("headline", "key"),
    [
        ("Housebreaking in Bellville", "breakins"),
        ("Robbery in Bellville", "robberies"),
        ("Murder in Bellville", "murder"),
        ("Home invasion in Bellville", "homeRobbery"),
        ("Kidnapping in Bellville", "kidnapping"),
        ("Shooting in Bellville", "shooting"),
        ("Carjacking in Bellville", "hijacking"),
        ("Armed robbery in Bellville", "armedRobbery"),
        ("Ontvoering in Bellville", "kidnapping"),
        ("Motorkaping in Bellville", "hijacking"),
        ("Skietvoorval in Bellville", "shooting"),
        ("Moord in Bellville", "murder"),
        ("Moord in Bellville gister", "murder"),
        ("Shooting in Bellville yesterday", "shooting"),
        ("Gewapende roof in Bellville", "armedRobbery"),
        ("Huisroof in Bellville", "homeRobbery"),
    ],
)
def test_eight_topics(headline, key):
    data, state, cache = fixture()
    state["policy"] = {"fixed": [key], "history": True}
    source = cache[briefing.CRIME]
    source.update(hits=[], robberies=[], serious=[])
    briefing.news(
        rss(headline, NOW),
        NOW,
        briefing.CRIME,
        matches=source["hits"],
        robberies=source["robberies"],
        serious=source["serious"],
    )
    assert source["hits"] or source["robberies"] or source["serious"]
    events = local_news(data, state, cache, None, NOW)
    assert len(events) == 1 and events[0][2]["topic"] == key
    assert events[0][2]["priority"] == ("High" if key in ("breakins", "robberies") else "Critical")
    payload = notification_data(events, "/test", None)
    assert payload["actions"][0]["uri"] == "/test#cwza-news-" + key
    assert payload["actions"][1]["uri"] == "/test#cwza-brief-" + key
    assert "Bellville" not in str(payload) + str(events)
    assert not local_news(data, state, cache, None, NOW)
    assert "Duplicate story" in str(state["decisions"])
    assert "Bellville" not in str(state["decisions"])
    assert not state["reports"]


@pytest.mark.parametrize(
    "title",
    [
        "Murder trial in Bellville",
        "Bail denied for murder in Bellville",
        "Murder in Bellville last month",
        "Murder in Bellville two days ago",
        "Moord in Bellville 3 dae gelede",
        "Skietery in Bellville op 1 Januarie 2022",
        "Shooting in Bellville the day before yesterday",
        "No shooting in Bellville",
        "Moord in Bellville verlede jaar",
        "Shooting in Bellville on 1 January 2022",
        "Shooting in Bellville and Durban",
        "Kidnapping in Bellville Road",
    ],
)
def test_followups_and_ambiguous(title):
    data, state, cache = fixture()
    state["policy"] = {"fixed": ["murder", "shooting", "kidnapping"]}
    snap = cache[briefing.CRIME]
    snap.update(hits=[], serious=[])
    briefing.news(rss(title, NOW), NOW, briefing.CRIME, serious=snap["serious"])
    assert not local_news(data, state, cache, None, NOW)


def test_opt_in_and_quiet():
    for opts, expected in [
        ({}, False),
        ({"fixed": ["shooting"]}, False),
        ({"fixed": ["shooting"], "during_quiet": ["shooting"]}, True),
    ]:
        data, state, cache = fixture()
        state["policy"] = opts
        data["areas"][0].update(start="00:00", end="23:59")
        snap = cache[briefing.CRIME]
        snap.update(hits=[], serious=[])
        briefing.news(
            rss("Shooting in Bellville", NOW), NOW, briefing.CRIME, serious=snap["serious"]
        )
        assert bool(local_news(data, state, cache, None, NOW)) == expected


def test_phone_topic_and_duplicates():
    data, state, cache = fixture()
    state["policy"] = {"independent": True, "phone": ["murder"], "critical": [], "history": True}
    state.pop("monitoring")
    state["news_options"]["gps"] = True
    data["settings"].update(gps_alerts=True, gps_tracker="device_tracker.demo")
    device = tracker(latitude=area()["lat"], longitude=area()["lon"], gps_accuracy=15)
    snap = cache[briefing.CRIME]
    snap.update(serious=[])
    for text in ["Murder in Bellville", "Breaking murder in Bellville"]:
        briefing.news(rss(text, NOW), NOW, briefing.CRIME, serious=snap["serious"])
    events = local_news(data, state, cache, device, NOW)
    assert len(events) == 1 and events[0][2] == {"topic": "murder", "priority": "High"}
    assert "Duplicate story" in str(state["decisions"])


def test_coverage_and_limits():
    state = initial()
    data = snapshot(state, area(), DEFAULTS, NOW)
    row = dict(topic="Shooting", centre=area(), count=2, sources=["a", "b"], latest=NOW)
    data["briefing"] = dict(
        groups=[row],
        feeds={
            "a": {"status": "Available", "published": NOW},
            "b": {"status": "Available", "published": NOW - 10 * DAY},
            "alerts.live": {"status": "Available"},
        },
    )
    c = coverage(data, area(), NOW)
    assert (
        c["status"] == "Multiple sources"
        and c["active"] == 2
        and c["stale"] == 1
        and c["week"] == 1
    )
    assert coverage(data, area(), NOW + 8 * DAY)["status"] == "Older only"
    data["automation"] = {}
    metrics(data, state, area(), tracker(), 5, NOW, [("news", "", {"priority": "Critical"})])
    assert data["automation"]["critical"] and data["automation"]["shooting_mentions"] == 2
    metrics(data, state, None, None, 5, NOW + 900, [])
    assert not data["automation"]["critical"] and data["automation"]["gps_accuracy"] is None
    record(state, NOW, "news", "Quiet")
    assert "decisions" not in state
    state["policy"] = {"history": True}
    for n in range(200):
        record(state, NOW + n, "news", "Quiet")
    assert len(state["decisions"]) == 100


def test_transition_and_stale():
    memory = {}
    opts = {**DEFAULT_POLICY, "profiles": True, "stale": True, "arrival": True}
    settings = {**DEFAULTS, "gps_alerts": True}
    data = snapshot(initial(), dict(lat=-33.9, lon=18.63), settings, NOW)

    def run(device, t):
        return phone_state(memory, device, opts, settings, data, t, fix(device, 5, t))

    first = tracker(latitude=-34.0)
    assert run(first, NOW) == ("Away", 5, [])
    second = tracker(-60)
    profile, km, events = run(second, NOW + 60)
    assert (profile, km) == ("Travelling", 10) and events[0][0] == "arrival"
    assert run(second, NOW + 365) == ("Away", 5, [])
    second.state = "home"
    assert run(second, NOW + 400) == ("Home", 5, [])
    assert run(None, NOW + 2000)[2][0][0] == "stale"
    assert run(None, NOW + 2050) == ("Paused", 5, [])
    assert "last" not in memory
    opts.update(profiles=False, arrival=False)
    assert run(first, NOW)[0] == "Away"
    assert "last" not in memory and "inside" not in memory


def test_schedule_and_comparison():
    state = initial()
    state["policy"] = {"daily_minute": 45}
    t = int(datetime(2026, 12, 10, 8, 10, tzinfo=SAST).timestamp())
    data = snapshot(state, area(), {**DEFAULTS, "daily": True, "summary_hour": 8}, t)
    assert not evaluate(state, data, [], t)
    assert evaluate(state, data, [], t + 35 * 60)[0][0] == "daily"
    assert not evaluate(state, data, [], t + 36 * 60)
    r = dict(category="other", severity="Moderate", lat=area()["lat"], lon=area()["lon"])
    data["reports"] = [dict(r, time=t - 600) for _ in range(12)]
    assert summary(data, data["areas"][0], t)["change"] is None
    data["reports"] += [dict(r, time=t - DAY - 60) for _ in range(10)]
    assert summary(data, data["areas"][0], t)["change"] == 20


def test_policy_validation():
    phone = dict(
        tracker="device_tracker.synthetic",
        target="mobile_app_second",
        radius=3,
        travel=10,
        topics=["hijacking"],
        reports=True,
        arrival=False,
        stale=False,
    )

    def apply(p):
        return validate(p, DEFAULTS, {"mobile_app_second"}, {phone["tracker"]})

    assert apply(json.loads(json.dumps({"phones": [phone]})))["phones"] == [phone]
    for case in [
        {"phones": [phone, phone]},
        {"phones": [{**phone, "target": "unknown"}]},
        {"fixed": ["unsupported"]},
        {"fixed": ["breakins"]},
        {"history": "yes"},
        {"daily_minute": 60},
        {"travel": True},
        {"phones": [{**phone, "tracker": "device_tracker.secret"}]},
    ]:
        with pytest.raises(ValueError):
            apply(case)
