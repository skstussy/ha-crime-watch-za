"""Exercise context providers with synthetic, non-identifying data."""

import asyncio
import json
from datetime import UTC, datetime
from email.utils import formatdate
from unittest.mock import AsyncMock

import pytest

from custom_components.crime_watch_za import briefing as b
from custom_components.crime_watch_za.config_flow import public_place

T = 1800000000
ISO = datetime.fromtimestamp(T - 1, UTC).isoformat()
CELL = "88ad361ac7fffff"


def rss(title, t=T):
    return f"<rss><channel><item><title>{title}</title><pubDate>{formatdate(t, usegmt=True)}</pubDate></item></channel></rss>".encode()


@pytest.mark.parametrize(
    ("headline", "province", "topic"),
    [
        ("Huisbraak in Bellville", "Western Cape", "Housebreaking"),
        ("Skietery in Durban", "KwaZulu-Natal", "Shooting"),
        ("Robbery in Joburg", "Gauteng", "Robbery"),
        ("Voertuigdiefstal in Polokwane", "Limpopo", "Vehicle theft"),
        ("Inbraak in Bloemfontein", "Free State", "Housebreaking"),
        ("Assault in Upington", "Northern Cape", "Assault"),
        ("Mbombela hijacking", "Mpumalanga", "Hijacking"),
        ("Bedrog in Rustenburg", "North West", "Fraud and scams"),
        ("Break-in in Gqeberha", "Eastern Cape", "Housebreaking"),
        ("Cape Town and Durban fraud", "Unspecified", "Fraud and scams"),
    ],
)
def test_classification(headline, province, topic):
    assert b.news(rss(headline), T)[0][:2] == (province, topic)


@pytest.mark.parametrize(
    "body", [b"<!DOCTYPE rss><rss/>", b"<rss/>", b"<!ENTITY e>", b"<rss>\0", b"a" * 1048577]
)
def test_xml_limits(body):
    with pytest.raises(ValueError):
        b.news(body, T)


def test_dates():
    assert not b.news(rss("Burglary in Cape Town").replace(b" GMT", b""), T)
    for t in (T + 600, T - 31 * b.DAY):
        assert not b.news(rss("Burglary in Cape Town", t), T)
    assert not b.news(rss("Traffic report"), T)


def test_alerts():
    p = {
        "id": 3,
        "type": "shooting",
        "country": "ZA",
        "city": "Cape Town",
        "last_seen": ISO,
        "possibly_fake": False,
        "title": "private",
    }
    body = json.dumps(
        {
            "type": "FeatureCollection",
            "features": [
                {"properties": {**p, **extra}}
                for extra in [
                    {},
                    {},
                    {"id": 4, "possibly_fake": True},
                    {"id": 5, "type": "gathering"},
                    {"id": 6, "country": "GB"},
                    {"id": 7, "last_seen": "2026-01-01"},
                    {"id": 8, "last_seen": None},
                ]
            ],
        }
    )
    assert b.alerts(body, T) == [("Western Cape", "Shooting", T - 1, None)]


def test_cache(monkeypatch):
    async def run():
        c = b.Briefing()
        title = "Housebreaking suspects after reported break-in in Bellville private"

        async def download(url, etag, **kwargs):
            if url in b.RSS.values():
                return (None if etag else rss(title + (" today" if "iol" in url else "")), '"a"')
            assert kwargs["params"]["country"] == "ZA"
            raise OSError

        fetch = AsyncMock(side_effect=download)
        monkeypatch.setattr(b, "download", fetch)
        assert await c.refresh(False, None, T) == {} and not fetch.called
        v = await c.refresh(True, None, T)
        group = v["briefing"]["groups"][0]
        assert group["count"] == 1 and len(group["sources"]) == len(b.RSS)
        assert len(v["briefing"]["regions"]) == 9
        assert "private" not in str(c.cache) and "private" not in str(v)
        assert v["briefing"]["feeds"][b.ALERTS]["status"] == "Unavailable"
        assert v == await c.refresh(True, None, T + 10) and fetch.await_count == len(b.RSS) + 1
        assert (await c.refresh(True, None, T + 3600))["briefing"]["groups"] == [group]
        fetch.side_effect = TimeoutError
        assert (await c.refresh(True, None, T + 7200))["briefing"]["groups"] == [group]
        assert not (await c.refresh(True, None, T + 2 * b.DAY))["briefing"]["groups"]
        assert not await c.refresh(False, None, T + 2 * b.DAY + 1) and not c.cache

    asyncio.run(run())


def test_wolf(monkeypatch):
    p = public_place("Bellville, Western Cape")
    assert p == public_place("bellville") and not public_place("unlisted")
    row = dict(
        h3=CELL, safetyScore=0.42, computedAt=ISO, hasData=True, country="ZA", private="discard"
    )

    def envelope(**values):
        return json.dumps({"success": True, "count": 1, "results": [{**row, **values}]})

    assert not b.scores(envelope(hasData=False), T)
    assert not b.scores(envelope(country="US"), T)
    for values in [
        {"h3": "broken"},
        {"safetyScore": True},
        {"safetyScore": 1.1},
        {"computedAt": "invalid"},
    ]:
        with pytest.raises(ValueError):
            b.scores(envelope(**values), T)

    async def run():
        c = b.Briefing()
        fetch = AsyncMock(return_value=(envelope(), ""))
        monkeypatch.setattr(b, "download", fetch)
        config = {**p, "api_key": "placeholder"}
        result = await c.refresh(False, config, T)
        assert result["wolf"]["cells"][CELL]["value"] == 0.42
        assert "placeholder" not in str(result) and "discard" not in str(c.cache)
        await c.refresh(False, config, T + b.DAY - 1)
        fetch.assert_awaited_once_with(
            "https://sia.communitywolf.com/v3/hex/lookup",
            None,
            sia=("placeholder", {"lat": p["lat"], "lng": p["lon"], "ring": 1}),
        )
        fetch.side_effect = TimeoutError
        assert not (await c.refresh(False, config, T + b.DAY))["wolf"]["cells"]

    asyncio.run(run())
