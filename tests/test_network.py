"""Public/private separation, consent, federation and ingestion with synthetic events."""

import asyncio
import json
import time
from unittest.mock import AsyncMock

import pytest
from aiohttp.test_utils import TestClient, TestServer

from custom_components.crime_watch_za import online as net
from network import __main__ as hub
from network.store import Store

NOW = 1800000000
URL = "https://example.org/v1/reports.json"
PARTNER = dict(
    url="https://example.org/events.json",
    permission=True,
    pre_moderated=False,
    province="Western Cape",
)
EVENT = dict(
    id="fixture",
    time=NOW - 30,
    lat=-33.8144,
    lon=18.5025,
    severity="High",
    category="housebreaking",
)


def test_moderation_to_dashboard(tmp_path):
    hub.init(tmp_path)
    config = json.loads((tmp_path / "config.json").read_text())
    editor = {"Authorization": "Bearer " + config["moderator"]}
    contributor = {"Authorization": "Bearer " + config["contributors"][0]}
    with pytest.raises(FileExistsError):
        hub.init(tmp_path)

    async def run():
        async with TestClient(TestServer(hub.create(tmp_path))) as client:
            now = int(time.time())
            options = await (await client.get("/v1/options")).json()
            places = options["places"]
            assert {p[1] for p in places.values()} == net.PROVINCES
            parklands = next(k for k, p in places.items() if p[:2] == ["Parklands", "Western Cape"])
            payload = dict(
                place=parklands,
                category="housebreaking",
                severity="Moderate",
                time=now - 1000,
                consent=True,
            )

            async def submit(item, auth=contributor):
                return (await client.post("/v1/submit", headers=auth, json=item)).status

            async def published():
                r = await client.get("/v1/reports.json")
                assert r.status == 200 and r.headers["Cache-Control"] == "no-store"
                return (await r.json())["reports"]

            async def queue():
                return await (await client.get("/v1/review", headers=editor)).json()

            async def decide(uid, action, auth=editor):
                return (
                    await client.post(
                        "/v1/decision", headers=auth, json=dict(id=uid, decision=action)
                    )
                ).status

            assert (await client.get("/v1/review")).status == 401
            assert (await client.get("/v1/review", headers=contributor)).status == 403
            assert (await client.get("/config.json")).status == 404
            assert (await client.get("/v1/reports.json?secret=x")).status == 400
            for item in (
                {"time": now + 600},
                {"place": "unknown"},
                {"consent": False},
                {"time": now - 32 * net.DAY},
                {"lat": 1},
                {"notes": "private"},
            ):
                assert await submit({**payload, **item}) == 400
            assert await submit(payload, editor) == 403
            assert await submit(payload) == 202 and await submit(payload) == 202
            assert await published() == []
            (row,) = await queue()
            assert row["status"] == "pending"
            uid = row["id"]
            assert await decide(uid, "approve", contributor) == 403
            assert await decide(uid, "approve") == 200
            assert await decide(uid, "approve") == 409
            (public,) = await published()
            assert public["lat"] == -33.81 and public["lon"] == 18.50 and public["time"] % 900 == 0
            assert set(public) == {
                "id",
                "category",
                "severity",
                "time",
                "lat",
                "lon",
                "origin",
                "province",
                "uncertainty_m",
            }
            raw = await (await client.get("/v1/reports.json")).read()
            rows, n = net.decode(raw, net.NETWORK, now + 2)
            assert n == 0 and rows[0]["source"] == net.NETWORK and rows[0]["id"] != uid
            assert await decide(uid, "withdraw") == 200
            assert not await published()
            assert await submit({**payload, "category": "assault"}) == 202
            (other,) = await queue()
            assert await decide(other["id"], "reject") == 200 and not await queue()
            for i in range(8):
                assert await submit({**payload, "time": now - 3000 - i * 1800}) == 202
            assert await submit(payload) == 429
        async with TestClient(TestServer(hub.create(tmp_path))) as client:
            assert len(await queue()) == 8 and not await published()

    asyncio.run(run())


def test_operator_validation_and_poll(tmp_path, monkeypatch):
    config = dict(moderator="a" * 32, contributors=["b" * 32])
    for item in (
        {"permission": False},
        {"url": "http://example.org/r"},
        {"province": "Unknown"},
        {"pre_moderated": "false"},
    ):
        with pytest.raises(ValueError):
            hub.validate({**config, "partners": [{**PARTNER, **item}]})
    with pytest.raises(ValueError):
        hub.validate({**config, "partners": [PARTNER, PARTNER]})
    hub.validate({**config, "partners": [PARTNER]})
    fetch = AsyncMock(
        return_value=(json.dumps([{**EVENT, "time": int(time.time()) - 60}]).encode(), "")
    )
    monkeypatch.setattr(hub, "download", fetch)

    class Done(Exception):
        pass

    sleep = AsyncMock(side_effect=Done)
    db = Store(tmp_path / "db")
    with monkeypatch.context() as m:
        m.setattr(hub.asyncio, "sleep", sleep)
        with pytest.raises(Done):
            health = {}
            asyncio.run(hub.poll(db, PARTNER, health))
    assert health[hub.source(PARTNER)]
    sleep.assert_awaited_once_with(900)
    fetch.assert_awaited_once_with(PARTNER["url"], None)
    assert not db.reports(int(time.time()))
    assert db.reports(int(time.time()), True)[0]["status"] == "pending"


def test_automated_feeds(tmp_path):
    db = Store(tmp_path / "db")

    def refresh(provider="a", items=None, t=NOW):
        db.replace(provider, [EVENT] if items is None else items, t, "Western Cape", True)

    refresh()
    (row,) = db.reports(NOW)
    refresh("b")
    assert len(db.reports(NOW)) == 1
    db.configure({"a"})
    assert db.reports(NOW) == [row]
    assert not db.reports(NOW + net.DAY + 1)
    assert db.decide(row["id"], "withdraw", NOW)
    refresh()
    assert not db.reports(NOW)
    refresh(items=[{**EVENT, "severity": "Low"}])
    (updated,) = db.reports(NOW, True)
    assert updated["status"] == "pending" and updated["id"] != row["id"]
    assert db.decide(updated["id"], "approve", NOW)
    with pytest.raises(ValueError):
        refresh(items=[EVENT, EVENT])
    assert db.reports(NOW)[0]["severity"] == "Low"
    refresh(items=[])
    assert not db.reports(NOW)
    refresh()
    assert not db.reports(NOW + 31 * net.DAY, True)


def test_client_cache_privacy_and_expiry(monkeypatch):
    settings = dict(forge=False, watch_url="", network_url=URL)
    row = {
        **EVENT,
        "id": "e" * 32,
        "time": NOW - 900,
        "uncertainty_m": 2000,
        "province": "Western Cape",
        "origin": "Resident",
        "title": "private",
    }

    def body(r):
        return json.dumps(dict(schema="cwza.community.v1", generated=NOW, reports=[r])).encode()

    for change in (
        dict(time=NOW - 1),
        dict(origin="Police"),
        dict(province="Other"),
        dict(uncertainty_m=0),
    ):
        with pytest.raises(ValueError):
            net.decode(body({**row, **change}), net.NETWORK, NOW)
    fetch = AsyncMock(side_effect=[(body(row), ""), TimeoutError(), TimeoutError()])
    monkeypatch.setattr(net, "download", fetch)
    state = {}

    def cycle(seconds):
        t = NOW + seconds
        asyncio.run(net.update_online(state, settings, t))
        data = dict(feed={}, sensor={}, reports=[], metrics={})
        net.add_online(data, state, t)
        return data

    assert cycle(0)["online"][net.NETWORK]["provinces"]["Western Cape"]["count"] == 1
    assert "private" not in str(state)
    assert cycle(299)["reports"] and fetch.await_count == 1
    assert cycle(300)["metrics"]["availability"] == "Unavailable"
    assert not cycle(net.DAY + 1)["reports"]
    settings["network_url"] = ""
    assert not cycle(net.DAY + 2)["online"]
    assert not state["online"]
