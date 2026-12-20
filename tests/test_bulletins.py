"""Synthetic RSS, restart, privacy, archive and incident separation regressions."""

import asyncio
import json
from datetime import datetime
from unittest.mock import AsyncMock

import pytest

from custom_components.crime_watch_za import briefing as b
from custom_components.crime_watch_za import bulletins as m
from custom_components.crime_watch_za.model import DAY, SAST
from tests.test_briefing import rss

NOW = int(datetime(2026, 12, 20, 10, tzinfo=SAST).timestamp())


def parse(title, summary="", publisher=m.CRIME):
    hits = []
    b.news(
        rss(title, NOW).replace(
            b"</item>", f"<description><![CDATA[{summary}]]></description></item>".encode()
        ),
        NOW,
        publisher,
        matches=hits,
    )
    return hits


@pytest.mark.parametrize(
    ("title", "summary", "name", "home"),
    [
        ("Bellville home burgled", "Table View police investigate", "Bellville", True),
        ("Bellville South house broken into", "", "Bellville South", True),
        ("Break in at Bellville flat", "", "Bellville", True),
        ("Inbrekers slaan toe", "By 'n huis in Bellville-Suid ingebreek", "Bellville South", True),
        ("Housebreaker caught in Bellville", "", "Bellville", False),
        (
            "Suspect arrested for assault",
            "<b>Residential break&#45;in</b> in Bellville, Cape Town",
            "Bellville",
            True,
        ),
        ("Attempted burglary at shop in Bellville", "", "Bellville", False),
        ("Two break-ins in Meyersdal", "", "Meyersdal", False),
        ("Burglary in Table View", "", "Table View", False),
    ],
)
def test_break_in_mentions(title, summary, name, home):
    (row,) = parse(title, summary)
    assert row["place"] == name and row["residential"] is home
    assert row["reported_day"] is None


@pytest.mark.parametrize(
    "title",
    [
        "Bellville vehicle break-in",
        "Break-in at a car in Bellville",
        "Bellville burglar bars",
        "Bellville crime statistics show fewer burglaries",
        "Armed robbery in Bellville",
        "How to prevent home burglaries in Bellville",
        "No break-ins in Bellville",
        "Housebreaking in Bellville and Table View",
        "Break-in at Bellville Hospital",
        "A break in the talks in Bellville",
        "Burglary in Bellville Nairobi",
        "Residents in Bellville and Pretoria report break-ins",
        "Bellville Estate burglary",
        "Car break in at Bellville",
        "Burglary on Bellville Road",
        "Break-in report in Bellville, Kitwe",
    ],
)
def test_exclusions(title):
    assert not parse(title)


def test_explicit_dates_only():
    title = "Housebreaking in Monte Vista"
    text = "Incident report: Break-in response. Location: private name 777, Monte Vista. Date: 14 December 2026"
    (hit,) = parse(title, text)
    assert hit["reported_day"] == "2026-12-14" and "private" not in str(hit)
    for variant in [
        "31 November 2026",
        "31 December 2026",
        "14 Dec 2026",
        "14 December 2025",
        "14 December 2026 Date: 18 December 2026",
    ]:
        assert parse(title, text.replace("14 December 2026", variant))[0]["reported_day"] is None
    assert parse(title, text, "IOL")[0]["reported_day"] is None
    assert parse(title, text.replace("Location:", "Area:"))[0]["reported_day"] is None


def test_window_expiry_and_limits():
    (hit,) = parse("Home burgled in Bellville")
    assert not m.update_window([hit], [], NOW + 30 * DAY + 1)
    assert not m.update_window([], [dict(hit, published=NOW + 121)], NOW)
    rows = m.update_window([], [dict(hit, published=NOW - i) for i in range(700)], NOW)
    assert len(rows) == m.LIMIT and rows[-1]["published"] == NOW - m.LIMIT + 1
    assert len(m.display(rows)) == 1
    rows = m.update_window(rows, [dict(hit, published=NOW - DAY)], NOW + 30 * DAY + 1)
    assert not rows


def test_restart_and_archive(monkeypatch):
    async def run():
        state = {}

        async def download(url, etag, **kwargs):
            if url == b.RSS[m.CRIME]:
                if "params" not in kwargs:
                    return rss("News update", NOW), ""
                assert kwargs["params"] == {"paged": 2}
                return rss("Home in Bellville burgled confidential", NOW - 6 * DAY), ""
            if url in b.RSS.values():
                return rss("News update", NOW), ""
            raise OSError

        http = AsyncMock(side_effect=download)
        monkeypatch.setattr(b, "download", http)
        c = b.Briefing()
        first = (await c.refresh(True, None, NOW, state))["briefing"]
        assert not first["breakins"] and first["scan"]["page"] == 1
        assert len(b.PROVINCIAL) == 9 and len(b.RSS) == 60
        await c.refresh(True, None, NOW + 59, state)
        assert http.await_count == 61
        second = (await c.refresh(True, None, NOW + 120, state))["briefing"]
        assert http.await_count == 62 and second["scan"]["page"] == 2
        (result,) = second["breakins"]
        assert (
            result["centre"]["lat"] < 0 and result["place"] == "Bellville" and "key" not in result
        )
        saved = json.dumps(state)
        assert "confidential" not in saved and "centre" not in saved
        http.side_effect = OSError
        restored = json.loads(saved)
        replay = await b.Briefing().refresh(True, None, NOW + DAY, restored)
        assert replay["briefing"]["breakins"] == [result]
        await c.refresh(False, None, NOW + DAY + 1, restored)
        assert not restored and not c.cache

    asyncio.run(run())


def test_history_limits(monkeypatch):
    async def run():
        scan = dict(status="Scanning", page=2, next=NOW, started=NOW - 60)
        http = AsyncMock(return_value=(rss("Bellville break-in", NOW - 31 * DAY), ""))
        monkeypatch.setattr(b, "download", http)
        result, hits = await b.read_history_page(scan, NOW)
        assert not hits and result["status"] == "Window reached"
        http.return_value = (rss("Housebreaking in Bellville South", NOW - 5 * DAY), "")
        result, hits = await b.read_history_page(dict(scan, page=m.MAX_PAGES - 1), NOW)
        assert result["status"] == "Page limit" and len(hits) == 1
        repeated, _ = await b.read_history_page(dict(scan, oldest=NOW - 5 * DAY), NOW)
        assert repeated["status"] == "Partial"
        http.side_effect = TimeoutError
        for _ in range(3):
            scan, hits = await b.read_history_page(scan, NOW)
        assert scan["status"] == "Partial" and scan["restart"] == NOW + DAY and not hits
        assert await b.backfill(scan, NOW + 300, {"checked": NOW}) == (scan, [])
        assert http.await_count == 6

    asyncio.run(run())
