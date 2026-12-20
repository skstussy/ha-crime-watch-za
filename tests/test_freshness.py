"""Reproducible controlled-source scenarios for 1.17. No user data or network."""

import asyncio
import json
from datetime import UTC, datetime
from unittest.mock import AsyncMock

import pytest

from custom_components.crime_watch_za import briefing as b
from custom_components.crime_watch_za import discovery
from custom_components.crime_watch_za.freshness import assemble, cadence
from custom_components.crime_watch_za.intelligence import validate
from custom_components.crime_watch_za.local_news import local_news
from custom_components.crime_watch_za.model import DAY, DEFAULTS, initial, snapshot
from custom_components.crime_watch_za.monitor import proximity_alerts
from tests.test_briefing import rss
from tests.test_local_news import area, fixture
from tests.test_monitor import NOW


@pytest.mark.parametrize(
    ("title", "topic"),
    [
        ("Intruders gained entry through a window in Bellville", "Break-in"),
        ("Suspects forced open a security gate and entered a residence in Bellville", "Break-in"),
        ("Inbrekers het toegang tot die woning verkry in Bellville", "Break-in"),
        ("Residents held at gunpoint inside their home in Bellville", "Home robbery"),
        ("Motorist ordered out of vehicle at gunpoint in Bellville", "Hijacking"),
        ("Drie gewapende mans het die gesin oorval in Bellville", "Armed robbery"),
    ],
)
def test_local_expressions(title, topic):
    rows = discovery.classify_lines([(title, NOW)], NOW, {})
    assert [r["topic"] for r in rows] == [topic]
    assert all(r["place"] == "Bellville" for r in rows)


def test_bulletin():
    hits, robberies, serious = [], [], []
    body = rss("Security incident report", NOW).replace(
        b"</item>",
        b"<description>1. Burglary in Bellville\n2. Shooting in Durban\n3. Armed robbery in Sandton\n4. Murder in Bellville and Durban</description></item>",
    )
    b.news(body, NOW, b.CUSTOM, matches=hits, robberies=robberies, serious=serious)
    assert [r["place"] for r in hits + robberies + serious] == ["Bellville", "Sandton", "Durban"]


def test_faster_when_supported():
    name = "TygerBurger"
    src = dict(etag="tag", meta=dict(published=NOW), serious=[{}])
    assert 900 <= cadence(name, src, NOW, [name], True) < 1080
    assert 1800 <= cadence(name, {**src, "serious": []}, NOW, [name], True) < 2160
    assert cadence(name, src, NOW, [], False) == 3600
    assert cadence(name, src, NOW + 10 * DAY, [], True) >= 21600
    assert cadence(name, {**src, "etag": None}, NOW, [name], True) >= 3600
    meta = {}
    b.news(
        rss("Murder in Durban", NOW).replace(b"<channel>", b"<channel><ttl>120</ttl>"),
        NOW,
        meta=meta,
    )
    assert cadence(name, {**src, "meta": meta}, NOW, [name], True) == 7200
    assert (
        b.unavailable({}, name, NOW, 3600)["next"]
        < b.unavailable({"failures": 2}, name, NOW, 3600)["next"]
    )


@pytest.mark.parametrize(
    ("hours", "age", "expected"),
    [(6, 7, False), (12, 7, True), (24, 23, True), (48, 47, True), (48, 49, False), (6, 4, True)],
)
def test_delay(hours, age, expected):
    data, state, cache = fixture()
    state["policy"] = {"window": hours}
    cache[b.CRIME]["hits"][0]["published"] -= age * 3600
    events = local_news(data, state, cache, None, NOW)
    assert bool(events) == expected
    if events:
        assert ("Delayed" in events[0][1]) == (age > 6)
        check = NOW + 25 * 3600
        cache[b.CRIME]["checked"] = check
        assert not local_news(data, state, cache, None, check)


def test_improved_location():
    data, state, cache = fixture()
    row = cache[b.CRIME]["hits"][0]
    cache[b.CRIME]["hits"] = [{**row, "place": "Pretoria", "area": "Gauteng"}, row, row]
    assert len(local_news(data, state, cache, None, NOW)) == 1
    assert not local_news(data, state, cache, None, NOW)


def test_catchup_and_quality():
    hits = []
    b.news(rss("Shooting in Bellville", NOW - 10), NOW, b.CRIME, serious=hits)
    src = dict(serious=hits, checked=NOW, next=NOW + 3600, rows=[])

    def scan(prior, t, older=(), enabled=True):
        out = {"groups": []}
        saved = assemble(
            out, prior, {b.CRIME: src}, [b.CRIME] if enabled else [], area(), t, ([], [], older)
        )
        return json.loads(json.dumps(saved)), out

    old, d = scan({}, NOW)
    assert d["quality"][0]["local30"] == 1
    src["checked"] = NOW + 3600
    old, d = scan(old, NOW + 3600)
    assert d["quality"][0]["local30"] == 1 and d["serious"][0]["found"] == NOW
    src["serious"] = []
    old, d = scan(old, NOW + DAY)
    assert d["groups"][0]["count"] == 1
    assert not scan(old, NOW + DAY, enabled=False)[1]["groups"]
    old, d = scan(old, NOW + 31 * DAY)
    assert not d["groups"] and d["quality"][0]["local30"] == 0 and d["quality"][0]["local90"] == 1
    assert scan(old, NOW + 91 * DAY)[1]["quality"][0]["local90"] == 0
    _, d = scan({}, NOW, older=hits)
    assert d["serious"][0]["archive"] and d["quality"][0]["local30"] == 0


def test_archives(monkeypatch):
    async def run():
        dl = AsyncMock(return_value=(rss("Shooting in Bellville", NOW - DAY), ""))
        monkeypatch.setattr(b, "download", dl)
        more = []
        await b.read_history_page(dict(page=1, started=NOW - 200), NOW, b.CRIME, serious=more)
        assert more[0]["topic"] == "Shooting"

    asyncio.run(run())


def test_discovery_and_limit(monkeypatch):
    async def run():
        article = dict(
            title="Shooting in Bellville",
            seendate=datetime.fromtimestamp(NOW, UTC).strftime("%Y%m%dT%H%M%SZ"),
            url="https://example.org/private",
        )
        dl = AsyncMock(return_value=(json.dumps({"articles": [article, article, {}]}).encode(), ""))
        monkeypatch.setattr(discovery, "download", dl)
        st = initial()
        st.update(monitoring=area())
        await discovery.refresh_discovery(st, DEFAULTS, NOW)
        assert not dl.called
        st["policy"] = {"gdelt": True}
        assert not await discovery.refresh_discovery(st, DEFAULTS, NOW)
        assert len(st["discovery"]["search"]["rows"]) == 1
        assert "Bellville" not in str(dl.call_args) and "private" not in str(st)
        dl.side_effect = OSError()
        await discovery.refresh_discovery(st, DEFAULTS, NOW + 3600)
        assert st["discovery"]["search"]["status"] == "Unavailable"
        await discovery.refresh_discovery(st, DEFAULTS, NOW + 3710)
        assert dl.call_count == 2 and not st["reports"]
        st["policy"] = {}
        await discovery.refresh_discovery(st, DEFAULTS, NOW + 3720)
        assert "discovery" not in st

    asyncio.run(run())


def test_mail():
    async def run():
        st = initial()
        prefs = dict(
            mail_entry="test",
            mail_folder="News",
            mail_sender="approved@example.org",
            mail_alerts=True,
            fixed=["shooting"],
        )
        st.update(policy=validate(prefs, DEFAULTS, [], []), monitoring=area())
        msg = dict(
            initial=True,
            entry_id="test",
            folder="News",
            sender="approved@example.org",
            date=datetime.fromtimestamp(NOW, UTC),
            subject="Weekly digest",
            text="Shooting in Bellville. Other personal text.",
        )

        async def call(**changes):
            return await discovery.refresh_discovery(st, DEFAULTS, NOW, {**msg, **changes})

        assert not await call(initial=False)
        assert not await call(folder="Inbox")
        assert not await call(sender="different@example.org")
        assert not await call(entry_id="other")
        assert not await call(date=None)
        assert not await call(date=datetime.fromtimestamp(NOW - 2 * DAY, UTC))
        events = await call()
        assert events[0][0] == "bulletin" and "Bellville" not in str(events)
        assert not await call()
        assert not st["reports"] and "personal" not in str(st)
        assert len(discovery.private_view(st)["mail"]["rows"]) == 1
        st["policy"] = {}
        assert not await call() and "discovery" not in st

    asyncio.run(run())


@pytest.mark.parametrize(
    "bad",
    [
        dict(window=9),
        dict(window=True),
        dict(adaptive="yes"),
        dict(mail_entry="x"),
        dict(proximity=-1),
        dict(destination_radius=0),
        dict(gdelt=1),
    ],
)
def test_validation(bad):
    with pytest.raises(ValueError):
        validate(bad, DEFAULTS, [], [])


def test_entry_reminder():
    state = initial()
    data = snapshot(state, area(), {**DEFAULTS, "gps_alerts": True}, NOW)
    state.update(
        policy={"entry_alerts": True, "reminder": True, "proximity": 1},
        reports=[
            dict(
                id="synthetic",
                category="housebreaking",
                severity="High",
                time=NOW,
                lat=area()["lat"],
                lon=area()["lon"],
            )
        ],
    )
    mem = {}

    def step(point, t=0):
        return proximity_alerts(data, state, mem, point, NOW + t, [])

    assert not step(area())
    assert not step(None)
    assert not step(area())
    assert not step(dict(lat=-28, lon=26))
    assert step(area(), 1)[0][0] == "entry"
    assert not step(area(), 125)
    assert step(area(), 305)[0][0] == "reminder"
    assert not step(area(), 610)
    assert not step(area(), 901)
    assert "lat" not in str(mem)


@pytest.mark.parametrize(
    ("title", "expected"),
    [
        ("Shooting at Tyger Valley Shopping Centre", "Bellville"),
        ("Housebreaking at a home near Sandton City", "Sandton"),
        ("Robbery at Tyger Valley Mall and Durban", None),
        ("Shooting in the demo garden security estate", "Bellville"),
    ],
)
def test_landmarks(title, expected):
    from custom_components.crime_watch_za.locality import aliases

    rows = discovery.classify_lines(
        [(title, NOW)], NOW, aliases("Demo Garden Security Estate=Bellville")
    )
    assert (rows[0]["place"] if rows else None) == expected


def test_old_bulletin_day():
    text = datetime.fromtimestamp(NOW - 5 * DAY, UTC).date().isoformat()
    rows = discovery.classify_lines([(text + " Shooting in Durban", NOW)], NOW, {})
    assert rows[0]["follow_up"] and rows[0]["reported_day"] == text


def test_privacy_and_priority():
    data, state, cache = fixture()
    row = cache[b.CRIME]["hits"][0]
    row["published"] -= 7 * 3600
    state["policy"] = {"window": 24, "critical": ["breakins"]}
    notice = local_news(data, state, cache, None, NOW)[0]
    assert notice[2]["priority"] == "Delayed" and "Bellville" not in str(notice)
