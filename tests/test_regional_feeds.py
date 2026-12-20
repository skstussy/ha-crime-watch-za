"""Synthetic press bulletins, aggregate-only local evaluation and provider contracts."""

import asyncio
from unittest.mock import AsyncMock
from urllib.parse import urlsplit

import pytest

from custom_components.crime_watch_za import briefing as b
from custom_components.crime_watch_za.bulletins import display
from tests.test_briefing import rss
from tests.test_bulletins import NOW
from tests.test_syndication import parse
from tools.benchmark import local_mentions


@pytest.mark.parametrize("source", ["Northglen News", "Marshall Security"])
def test_ambiguous_regional_name(source):
    (hit,) = parse("Virginia housebreaking", "Residential property in Virginia", source=source)[0]
    assert hit["area"] == "KwaZulu-Natal" and hit["reported_day"] is None
    assert "centre" not in display([hit])[0]
    assert not parse("Virginia housebreaking", "In the Free State", source=source)[0]
    assert not parse("Virginia Circle housebreaking", source=source)[0]
    assert not parse("Housebreaking in Virginia", source="IOL")[0]
    (other,) = parse("Housebreaking in Virginia, Free State", source="IOL")[0]
    assert other["area"] == "Free State" and display([other])[0].get("centre")


@pytest.mark.parametrize(
    "text",
    [
        "Intruders forced their way into a family home in Bellville.",
        "Intruders gained forcible entry to the house in Bellville.",
        "Thieves forced entry into an apartment in Bellville.",
        "Daar is by ’n huis in gebreek in Bellville.",
    ],
)
def test_entry_language(text):
    (hit,) = parse("Police investigating", body=text, source="People's Post")[0]
    assert hit["residential"] and hit["place"] == "Bellville" and not hit["reported_day"]


@pytest.mark.parametrize(
    "title",
    [
        "How to protect your home from burglaries in Bellville",
        "Preventing residential break-ins in Bellville",
        "Housebreaking implements recovered in Bellville",
        "Suspects caught with break-in tools in Bellville",
        "No reported home break-ins in Bellville",
        "Burglary in Klerksdorp Street",
        "Break-in at Klerksdorp College",
        "No evidence of a break in at a house in Bellville",
        "Police forced entry into a car in Bellville",
    ],
)
def test_exclusions(title):
    assert not parse(title)[0]


def test_suburbs():
    (hit,) = parse("Housebreaking in Durban North", "Durban", source="Northglen News")[0]
    assert hit["place"] == "Durban North"
    assert not parse("Housebreaking in Durban North", "Kloof", source="Northglen News")[0]
    assert parse("Housebreaking in Durbanville, Cape Town")[0][0]["place"] == "Durbanville"


def test_radius_review():
    centre = dict(place="Pretoria, Gauteng", lat=-25.75, lon=28.19)
    hit = dict(place="Pretoria", area="Gauteng", reported_day="2026-12-01", residential=True)
    other = dict(hit, place="Other", centre=dict(lat=-25.75, lon=28.20), reported_day=None)
    rows = [hit, other, dict(hit, area="Elsewhere"), dict(other, centre={"lat": -29, "lon": 30})]

    def check(point, radius):
        return local_mentions(rows, point, radius, "2026-12-01", "2026-12-30")

    result = check(centre, 5)
    assert result == dict(
        area_break_in_mentions=1,
        other_nearby_mentions=1,
        local_reported_days=1,
        local_residential=2,
    )
    assert check(centre, 1)["other_nearby_mentions"] == 0
    assert all(v is None for v in check(None, 5).values())


def test_fixed_feed_requests(monkeypatch):
    assert len(set(b.RSS.values())) == 70
    assert set(b.ARCHIVES) <= set(b.RSS)
    assert all(urlsplit(u).scheme == "https" and not urlsplit(u).query for u in b.RSS.values())

    async def check():
        async def read(url, tag, **kwargs):
            if url in b.RSS.values():
                return rss("Housebreaking in Bellville", NOW), None
            raise OSError

        http = AsyncMock(side_effect=read)
        monkeypatch.setattr(b, "download", http)
        state = {"monitoring": {"name": "Bellville", "lat": -33.91, "lon": 18.62, "radius": 4}}
        data = await b.Briefing().refresh(True, None, NOW, state)
        assert "Bellville" not in str(http.await_args_list) and "-33.91" not in str(
            http.await_args_list
        )
        assert len(data["briefing"]["breakins"]) == 1
        assert len(data["briefing"]["breakins"][0]["sources"]) == 70
        assert "reports" not in data

    asyncio.run(check())


@pytest.mark.parametrize(
    ("title", "expected"),
    [
        ("Home robbery in Bellville", "Home robbery"),
        ("Armed robbery in Bellville", "Armed robbery"),
        ("Robbery in Bellville", "Robbery"),
        ("No reported robberies in Bellville", None),
        ("Robbery in Bellville and Durban", None),
        ("Armed robbery at Bellville College", None),
        ("Burglary in Bellville", None),
    ],
)
def test_distinct_robbery_window(title, expected):
    rows = []
    b.news(rss(title, NOW), NOW, "TygerBurger", robberies=rows)
    assert [r["topic"] for r in rows] == ([expected] if expected else [])


def test_robbery_archive_and_clear(monkeypatch):
    async def check():
        async def read(url, tag, **kwargs):
            if url == b.RSS[b.CRIME] and kwargs.get("params") == {"paged": 2}:
                return rss("Police investigate", NOW - 21 * b.DAY).replace(
                    b"</item>",
                    b"<description>Bellville robbery reported confidential</description></item>",
                ), None
            if url in b.RSS.values():
                return rss("News", NOW), None
            raise OSError

        monkeypatch.setattr(b, "download", read)
        app = b.Briefing()
        state = {}
        await app.refresh(True, None, NOW, state)
        d = (await app.refresh(True, None, NOW + 120, state))["briefing"]
        assert not d["breakins"] and not d["groups"]
        (hit,) = d["robberies"]
        assert hit["topic"] == "Robbery" and hit["place"] == "Bellville"
        assert (
            hit["published"] == NOW - 21 * b.DAY and "key" not in hit and "reported_day" not in hit
        )
        assert "confidential" not in str(state) + str(d)
        restarted = b.Briefing()
        d = (await restarted.refresh(True, None, NOW + 121, state))["briefing"]
        assert d["robberies"] == [hit]
        monkeypatch.setattr(b, "download", AsyncMock(side_effect=OSError))
        assert not (await restarted.refresh(True, None, NOW + 10 * b.DAY, state))["briefing"][
            "robberies"
        ]
        await restarted.refresh(False, None, NOW + 11 * b.DAY, state)
        assert not state

    asyncio.run(check())
