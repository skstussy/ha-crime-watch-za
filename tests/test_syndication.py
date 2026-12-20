"""Deterministic, invented publisher formats only. All free text stays in the parser."""

import asyncio
import json
from unittest.mock import AsyncMock

import pytest

from custom_components.crime_watch_za import briefing as b
from custom_components.crime_watch_za.bulletins import BLUE, KNIGHT, display, update_window
from tests.test_briefing import rss
from tests.test_bulletins import NOW


def parse(title, lead="", body="", source="Cape Times", stamp=NOW):
    xml = rss(title, stamp).replace(
        b"</item>",
        f"""<description><![CDATA[{lead}]]></description>
    <content:encoded xmlns:content="http://purl.org/rss/1.0/modules/content/"><![CDATA[{body}]]></content:encoded></item>""".encode(),
    )
    hits = []
    meta = {}
    rows = b.news(xml, NOW, source, meta, hits, monitored="Bellville")
    assert "confidential" not in str(rows) + str(hits) + str(meta)
    return hits, meta


def test_content_recovery():
    text = (
        "<p>Headline repeated.</p>" * 30
        + "<p>Residential break-in in Bellville, Cape Town. confidential</p>"
    )
    hits, meta = parse("Police appeal", "Public report", text)
    assert meta["area_items"] == 1
    assert hits[0]["place"] == "Bellville" and hits[0]["residential"]
    assert hits[0]["reported_day"] is None
    assert parse("Police appeal", text)[0] == hits
    assert (
        parse("Investigation", "", "Inbraak by ’n huis in Bellville-Suid.")[0][0]["place"]
        == "Bellville South"
    )


@pytest.mark.parametrize(
    "body",
    [
        "No break-ins in Bellville.",
        "Local news from Bellville. A house was burgled elsewhere.",
        "How to prevent housebreakings in Bellville.",
        "Burglary in Bellville, Nairobi.",
        "Bellville Road break-in.",
        "Police investigated a car break-in in Bellville.",
        "Burglary in Bellville and Table View.",
        "Read more: home burglaries in Bellville.",
        "Crime stats show a decrease in home burglaries in Bellville.",
        "Home burglary in Bellville. Home burglary in Durban.",
    ],
)
def test_ambiguous_paragraphs(body):
    assert not parse("News", "", body)[0]


def test_station_and_suburb():
    (hit,) = parse("Table View police investigate", "Burglary at a house in Bellville, Cape Town.")[
        0
    ]
    assert hit["place"] == "Bellville"
    assert not parse("Table View break-in", "Arrest made in Bellville")[0]


def test_blue():
    text = "Area: Kloof Date: 13 December 2026 Role Players: confidential"
    (hit,) = parse("Housebreaking in Kloof", text, source=BLUE)[0]
    assert hit["reported_day"] == "2026-12-13"
    assert not parse(
        "Housebreaking in Kloof", text.replace("Kloof", "Durban and Howick"), source=BLUE
    )[0]
    assert not parse("Housebreaking in Kloof", text.replace("13", "31"), source=BLUE)[0][0][
        "reported_day"
    ]


def test_knight_report():
    report = """<p>Incident totals: 100</p>
    14 December 2026 – 18:01 – confidential (Howick – Commercial) A reported break-in.
    14 December 2026 – 20:05 – confidential (Hilton – Residential) Report of a break-in.
    15 December 2026 – 03:37 – confidential (Howick – Residential) Report of a vehicle break-in.
    15 December 2026 – 04:37 – confidential (Unknown) Report of a break-in.
    30 November 2026 – Time Not Confirmed – confidential (Cedara) Report of a break-in.
    31 November 2026 – 08:00 – confidential (Hilton) Report of a break-in.
    22 December 2026 – 09:00 – confidential (Hilton) Report of a break-in.
    11 November 2026 – 12:00 – confidential (Howick) Report of a break-in."""
    hits, _ = parse("KSS Incidents 1-15 December", report, source=KNIGHT)
    assert [(h["place"], h["residential"]) for h in hits] == [
        ("Howick", False),
        ("Hilton", True),
        ("Cedara", False),
    ]
    shown = display(update_window(hits, hits, NOW))
    assert len(shown) == 3 and all(h.get("centre") for h in shown)
    assert "18:01" not in json.dumps(shown) and "key" not in json.dumps(shown)


def test_publisher_limits(monkeypatch):
    async def run():
        fake = AsyncMock(return_value=(rss("Update", NOW - 10000), None))
        monkeypatch.setattr(b, "download", fake)
        await b.fetch(KNIGHT, NOW, {}, None)
        fake.assert_awaited_once_with(
            b.RSS[KNIGHT], None, types=b.XML, params={"format": "feed", "type": "rss"}
        )
        scan = dict(page=18, started=NOW - 60)
        nxt, _ = await b.read_history_page(scan, NOW, "Cape Town ETC News")
        assert nxt["page"] == 19
        for bad in [b.CUSTOM, KNIGHT, "Cape Times", "https://example.org/"]:
            with pytest.raises(ValueError):
                await b.read_history_page(scan, NOW, bad)
        assert fake.await_count == 2

    asyncio.run(run())


def test_bellville_name_only_not_a_match():
    hits, meta = parse("School event", "", "A former learner at Bellville College in Cape Town.")
    assert not hits
    assert meta["institution"] == meta["area_items"] == 1
    data = b.coverage(
        {"Cape Times": dict(meta, status="Available")},
        {"Example": dict(status="Window reached", recent=7)},
    )
    assert data == dict(entries=8, area_items=1, institution=1, completed=1, archives=1)
    assert not parse("Safety tips", "", "A house was burgled in Bellville.")[0]
    assert not parse("News", "Also read: Burglary in Bellville")[0]
    assert not parse("News", "", "<p>Also read</p><p>Burglary in Bellville</p>")[0]


def test_legacy_scan_restarts_without_dropping_mentions(monkeypatch):
    async def run():
        (hit,) = parse("Housebreaking in Bellville")[0]
        state = {
            "news_options": {"pace": "fast"},
            "news_window": {
                "rows": [hit],
                "scans": {b.CRIME: {"page": 18, "status": "Page limit"}},
            },
        }

        async def read(url, *args, **kwargs):
            if url in b.RSS.values():
                return rss("Unrelated story", NOW), None
            raise OSError

        http = AsyncMock(side_effect=read)
        monkeypatch.setattr(b, "download", http)
        provider = b.Briefing()
        result = (await provider.refresh(True, None, NOW, state))["briefing"]
        assert result["breakins"][0]["place"] == "Bellville"
        assert result["scans"][b.CRIME]["page"] == 1
        assert len(result["scans"]) == len(b.ARCHIVES) == 16
        count = http.await_count
        from urllib.parse import urlsplit

        for minute in range(1, len(b.ARCHIVES) + 1):
            await provider.refresh(True, None, NOW + minute * 60, state)
            calls = http.await_args_list[count:]
            assert 1 <= len(calls) <= 4
            assert len({urlsplit(c.args[0]).hostname for c in calls}) == len(calls)
            count = http.await_count
            if all(s["page"] >= 2 for s in state["news_window"]["scans"].values()):
                break
        assert minute < len(b.ARCHIVES)

    asyncio.run(run())
