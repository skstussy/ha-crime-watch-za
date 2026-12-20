"""Invented RSS and locations for the 1.12 reader, never contact any publisher."""

import asyncio
from unittest.mock import AsyncMock

import pytest

from custom_components.crime_watch_za import briefing as b
from custom_components.crime_watch_za.bulletins import display, update_window
from custom_components.crime_watch_za.local_news import local_news
from tests.test_briefing import rss
from tests.test_local_news import NOW, area, fixture, tracker


def mentions(text, title="Community update", lead=""):
    article = rss(title, NOW).replace(
        b"</item>",
        f"""<description><![CDATA[{lead}]]></description>
    <content:encoded xmlns:content="http://purl.org/rss/1.0/modules/content/"><![CDATA[{text}]]></content:encoded></item>""".encode(),
    )
    hits, robberies = [], []
    rows = b.news(article, NOW, "NovaNews Crime", matches=hits, robberies=robberies)
    assert "confidential" not in str((rows, hits, robberies))
    return hits, robberies


@pytest.mark.parametrize(
    ("body", "place", "topic"),
    [
        ("Police responded to a home invasion in Gqeberha.", "Gqeberha", "Home robbery"),
        ("Daar was ’n gewapende rooftog in Welkom.", "Welkom", "Armed robbery"),
        ("Centurion house robbery reported.", "Centurion", "Home robbery"),
        ("The shop was robbed at gunpoint in Durban.", "Durban", "Armed robbery"),
        ("Reports of a robbery in Tzaneen.", "Tzaneen", "Robbery"),
        ("Police investigated a home robbery in Nelspruit.", "Mbombela", "Home robbery"),
        ("Daar is mense in Kimberley beroof.", "Kimberley", "Robbery"),
        ("A robbery in Mahikeng was reported.", "Mahikeng", "Robbery"),
        ("Officers reported a huisroof in Bellville.", "Bellville", "Home robbery"),
    ],
)
def test_robbery_recovery(body, place, topic):
    hits, rows = mentions("<p>confidential</p>" * 50 + "<p>" + body + "</p>")
    assert not hits and len(rows) == 1
    assert (rows[0]["place"], rows[0]["topic"]) == (place, topic)
    seen = display(update_window(rows, rows, NOW), robbery=True)
    assert len(seen) == 1 and "key" not in seen[0] and "reported_day" not in seen[0]


@pytest.mark.parametrize(
    "text",
    [
        "Police reported no armed robberies in Bellville.",
        "No one was robbed in Bellville.",
        "Geen gewapende rooftog in Bellville.",
        "Bellville police investigate an armed robbery.",
        "A robbery was reported. The meeting was in Bellville.",
        "Armed robbery in Durban. Robbery in Kimberley.",
        "Also read: Robbery in Bellville.",
        "The football club in Bellville was robbed of victory.",
        "Robbery prevention in Bellville.",
        "Police in Centurion Police Station are investigating a robbery.",
        "Robbery at Bellville Drive.",
        "Armed robbery at Bellville College.",
        "A robbery in Bellville, Canada.",
        "Robbery on Centurion Avenue.",
        "Avoid armed robbery in Bellville.",
    ],
)
def test_reject_unrelated_locations_and_advice(text):
    assert mentions(text) == ([], [])


def test_robbery_conflicts_and_duplicates():
    text = "Home robbery in Bellville."
    assert mentions(text, "Report from Durban") == ([], [])
    assert mentions("", lead="Meeting in Bellville. A robbery happened elsewhere.") == ([], [])
    hits, rows = mentions(text, "Bellville robbery", text)
    assert not hits and len(rows) == 1 and rows[0]["topic"] == "Home robbery"


@pytest.mark.parametrize(
    "text",
    [
        "Centurion housebreaking reported.",
        "Intruders broke in at a flat in Bellville.",
        "A townhouse had been broken into in Durban.",
        "Thieves forced open the door of a home in Welkom.",
    ],
)
def test_more_break_in_language(text):
    hits, robberies = mentions(text)
    assert len(hits) == 1 and not robberies


@pytest.mark.parametrize(
    "text",
    [
        "Intruders broke into a vehicle in Durban.",
        "Thieves forced open a car door in Welkom.",
        "No one broke into a home in Durban.",
    ],
)
def test_reject_vehicle_and_negative(text):
    assert mentions(text) == ([], [])


@pytest.mark.parametrize("age", [0, 1800])
@pytest.mark.parametrize(
    "body", ["A house robbery in Bellville.", "A flat had been broken into in Bellville."]
)
def test_phone_only_news(body, age):
    data, state, cache = fixture()
    state.pop("monitoring")
    state["news_options"].update(gps=True, robberies=True)
    data["settings"].update(gps_tracker="device_tracker.test", gps_radius=5, gps_alerts=True)
    hits, rows = mentions(body)
    cache[b.CRIME].update(hits=hits, robberies=rows)
    gps = tracker(age, gps_accuracy=5, latitude=area()["lat"], longitude=area()["lon"])
    result = local_news(data, state, cache, gps, NOW)
    assert len(result) == int(age == 0)
    assert "Bellville" not in str(result)
    assert not local_news(data, state, cache, gps, NOW) and not state["reports"]


def test_regional_rotation_and_persistence(monkeypatch):
    async def run():
        state = {"monitoring": {"name": "Centurion", "province": "Gauteng"}}
        download = AsyncMock(return_value=(rss("Update", NOW - 3600), ""))
        monkeypatch.setattr(b, "download", download)
        provider = b.Briefing()
        await provider.refresh(True, None, NOW, state)
        download.reset_mock()
        for step, name in enumerate(["Rekord", b.CRIME, "Sedibeng Ster", "The Citizen"], 1):
            await provider.refresh(True, None, NOW + 120 * step, state)
            download.assert_awaited_once_with(b.RSS[name], None, types=b.XML, params={"paged": 2})
            download.reset_mock()
        assert set().union(*b.PROVINCE_ARCHIVES.values()) <= set(b.ARCHIVES)
        assert all("Centurion" not in url for url in b.RSS.values())

    asyncio.run(run())


@pytest.mark.parametrize(
    ("headline", "name"),
    [
        ("Business burglary in Meqheleng Township", "Meqheleng"),
        ("Attempted housebreaking in Grangetown KZN", "Grangetown"),
    ],
)
def test_no_invented_positions(headline, name):
    hits, robberies = mentions("", headline)
    assert not robberies and hits[0]["place"] == name
    assert "centre" not in display(hits)[0]


def test_more_precise_suburb():
    hits, _ = mentions("A housebreaking was reported in the Greenwood Park area of Durban.")
    assert hits[0]["place"] == "Greenwood Park"
    _, robberies = mentions("Armed business robbery in La Lucia in the Durban area.")
    assert robberies[0]["place"] == "La Lucia" and robberies[0]["topic"] == "Armed robbery"
    assert mentions("Police say a robbery is in progress.") == ([], [])
    assert mentions("Housebreaking in Redhill.") == ([], [])
    assert mentions("Business burglary reported in Grangetown.") == ([], [])


def test_upgrade_reindexes_silently(monkeypatch):
    async def run():
        state = {"news_window": {"parser": 4}, "news_delivery": {"ready": [b.CRIME]}}
        download = AsyncMock(return_value=(rss("Housebreaking in Bellville", NOW), ""))
        monkeypatch.setattr(b, "download", download)
        provider = b.Briefing()
        await provider.refresh(True, None, NOW, state)
        assert state["news_window"]["parser"] == b.PARSER_VERSION
        assert "news_delivery" not in state
        assert len(state["news_window"]["rows"]) == len(b.RSS)

    asyncio.run(run())
