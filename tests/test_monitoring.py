"""Public source contracts, precision boundaries and Bellville specificity."""

import asyncio
import json
from datetime import datetime, timedelta
from unittest.mock import AsyncMock

import pytest

from custom_components.crime_watch_za import briefing as news
from custom_components.crime_watch_za import online
from custom_components.crime_watch_za.locality import locate
from custom_components.crime_watch_za.model import DAY, SAST
from tests.test_briefing import rss
from tests.test_online import ROW, T, export, view


@pytest.mark.parametrize(
    ("text", "place", "home"),
    [
        ("Residential break-in in Bellville, Cape Town", "Bellville", True),
        ("Huisbraak in Bellville-Suid", "Bellville South", True),
        ("Shop break-in in Bellville South", "Bellville South", False),
        ("Burglary in West Beach, Western Cape", "West Beach", False),
        ("Housebreaking in Sunningdale, Cape Town", "Sunningdale", True),
        ("Home burglary in Tableview", "Table View", True),
        ("Inbraak by Bloubergstrand", "Bloubergstrand", False),
        ("Break-in in Bellville and Table View", None, False),
        ("Break-in near Bellville, Nairobi", None, False),
        ("Burglary near Bellville and Durban", None, False),
        ("Housebreaking in Sunningdale, Durban", None, True),
        ("Residential break-in in Hermanus", None, True),
        ("Residential break-in in Hermanus, Western Cape", "Hermanus", True),
        ("Huisbraak in Durbanville", "Durbanville", True),
    ],
)
def test_locality(text, place, home):
    (row,) = news.news(rss(text), T, "IOL")
    assert row[1] == "Housebreaking" and row[4:] == (place, home)
    if place:
        assert row[0] == "Western Cape"


def test_summary_privacy_and_time_window():
    assert not news.news(rss("A break in the talks in Bellville"), T)
    assert locate("sunningdale") == ("Unspecified", None)
    assert news.news(rss("Armed robbery in Bellville"), T)[0][1] == "Armed robbery"
    data = rss("Police investigate", T - 28 * DAY).replace(
        b"</item>",
        b"<description><![CDATA[<p>Residential break-in in Bellville. confidential name</p>]]></description></item>",
    )
    meta = {}
    rows = news.news(data, T, "Table Talk", meta, monitored="Bellville")
    assert meta == dict(items=1, recent=1, published=T - 28 * DAY, area_items=1)
    cache = {"Table Talk": {"rows": rows, "next": T + 3600, "checked": T, "meta": meta}}
    out = news.summarise(cache, T)
    assert out["groups"][0]["residential"] and out["groups"][0]["place"] == "Bellville"
    assert "confidential" not in str(cache) + json.dumps(out)
    assert not news.summarise(cache, T + 3 * DAY)["groups"]


def test_dates_do_not_invent_occurrences(monkeypatch):
    today = datetime.fromtimestamp(T, SAST).date()

    def row(n, delta=0, **changes):
        return {
            **ROW,
            "signal_id": f"00000000-0000-4000-8000-{n:012}",
            "incident_start": (today + timedelta(days=delta)).isoformat(),
            "incident_precision": "day",
            **changes,
        }

    rows = [
        ROW,
        row(1),
        row(2, -1),
        row(2, -1),
        row(3, -2, incident_precision="part_of_day"),
        row(4, 1),
        row(5, -365),
        row(6, incident_event="found"),
        row(7, incident_start="2026-02-30"),
        row(8, location_basis="estimated"),
        row(9, uncertainty_m=5001),
        row(10, incident_start="20260101"),
    ]
    download = AsyncMock(side_effect=[(export(rows), '"tag"'), (None, '"tag"')])
    monkeypatch.setattr(online, "download", download)
    state = {}

    def cycle(t, enabled=True):
        asyncio.run(online.update_online(state, {"forge": enabled, "watch_url": ""}, t))
        return view(state, t)

    result = cycle(T)
    assert len(result["reports"]) == 1
    feed = result["online"][online.FORGE]
    assert feed["skipped"] == len(rows) - 3
    assert len(feed["dated"]) == 2 and feed["count"] == 1
    first = feed["dated"][0]
    assert first["date"] == (today - timedelta(days=1)).isoformat()
    assert set(first) == {"id", "date", "lat", "lon", "province", "uncertainty_m"}
    assert first["lon"] == 18.42 and "private" not in str(state)
    assert cycle(T + DAY)["online"][online.FORGE]["dated"] == feed["dated"]
    assert not cycle(T + DAY + 1, False)["online"]


def test_provider_outage(monkeypatch):
    async def run():
        async def get(url, *args, **kwargs):
            if url == news.RSS["Table Talk"]:
                return rss("Bellville break-in"), ""
            return b"invalid", ""

        monkeypatch.setattr(news, "download", get)
        app = news.Briefing()
        result = await app.refresh(True, None, T)
        assert set(result) == {"briefing"}
        sources = result["briefing"]["feeds"]
        assert (
            len(sources) == len(news.RSS) + 1
            and sum(f["status"] == "Available" for f in sources.values()) == 1
        )
        assert result["briefing"]["groups"][0]["place"] == "Bellville"

    asyncio.run(run())


@pytest.mark.parametrize("reason", ["Check key and plan access", "Quota or rate limit reached"])
def test_sia_access(monkeypatch, reason):
    fetch = AsyncMock(side_effect=online.ProviderAccessError(reason))
    monkeypatch.setattr(news, "download", fetch)
    app = news.Briefing()
    wolf = {"place": "Bellville", "lat": -33.9002, "lon": 18.6285, "api_key": "test-only"}
    data = asyncio.run(app.refresh(False, wolf, T))
    assert data["wolf"]["status"] == reason
    assert not data["wolf"]["cells"] and "test-only" not in str(data)
    asyncio.run(app.refresh(False, wolf, T + 3600))
    fetch.assert_awaited_once()
