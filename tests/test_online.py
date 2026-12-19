"""Synthetic snapshots only. No published records or network calls."""

import asyncio
import json
import socket
from datetime import UTC, datetime
from unittest.mock import AsyncMock

import pytest

from custom_components.crime_watch_za import online as net

T = 1800000000
URL = "https://example.org/feed.json"
LOCAL = dict(
    id="test", category="housebreaking", severity="High", lat=-33.925, lon=18.423, time=T - 1
)
ROW = dict(
    signal_id="00000000-0000-4000-8000-000000000001",
    province="Western Cape",
    stream="Crime & Security",
    incident_start=datetime.fromtimestamp(T - 2 * net.DAY, UTC).isoformat(),
    incident_event="occurred",
    incident_date_basis="incident",
    incident_precision="approx_time",
    location_basis="reported",
    map_precision="area",
    fact_conflict_count=0,
    approval_id="fixture",
    source_count=1,
    uncertainty_m=500,
    latitude=-33.925,
    longitude=18.423,
    title="private",
    address="private",
)


def export(rows):
    return json.dumps(
        {"schema": "za-divergent.records", "version": 2, "count": len(rows), "records": rows}
    ).encode()


def view(state, t=T):
    data = dict(feed={}, sensor={}, metrics={}, reports=[])
    net.add_online(data, state, t)
    return data


def test_provinces_and_minimisation():
    assert len(net.PROVINCES) == 9
    for province in net.PROVINCES:
        rows, skipped = net.decode(export([{**ROW, "province": province}]), net.FORGE, T)
        (r,) = rows
        assert not skipped and r["category"] == "other" and r["severity"] == "Unrated"
        assert r["lon"] == 18.42 and r["approx_time"] and r["uncertainty_m"] == 500
        assert "private" not in str(r) and r["id"] != ROW["signal_id"]
    bad = [
        dict(stream="Other"),
        dict(incident_event="found"),
        dict(incident_precision="day"),
        dict(incident_start="2026-01-01T00:00:00"),
        dict(fact_conflict_count=1),
        dict(location_basis="estimated"),
        dict(map_precision="precinct"),
        dict(approval_id=None),
        dict(uncertainty_m=5001),
        dict(uncertainty_m=float("nan")),
        dict(latitude=0),
        dict(source_count=0),
    ]
    rows, skipped = net.decode(export([ROW, *[{**ROW, **item} for item in bad]]), net.FORGE, T)
    assert len(rows) == 1 and skipped == len(bad)
    with pytest.raises(ValueError):
        net.decode(export([{}]), net.FORGE, T)


def test_url_and_socket():
    assert str(net.endpoint(URL)) == URL
    for url in (
        "http://example.org/a",
        "https://localhost/json",
        "https://ha.local/a",
        "https://127.0.0.1/file",
        "https://u:p@example.org/r",
        "https://example.org:8080/r",
        URL + "?key=secret",
        URL + "#token",
        URL + "\n",
    ):
        with pytest.raises(ValueError):
            net.endpoint(url)
    for ip in (
        "::1",
        "127.0.0.1",
        "169.254.169.254",
        "10.0.0.2",
        "192.168.1.1",
        "ff02::1",
        "::ffff:127.0.0.1",
    ):
        with pytest.raises(OSError):
            net.public_socket((socket.AF_INET, socket.SOCK_STREAM, 0, "", (ip, 443)))


def test_conditional_cache_and_recovery(monkeypatch):
    fetch = AsyncMock(
        side_effect=[
            (export([ROW]), '"x"'),
            (None, '"x"'),
            TimeoutError(),
            (b"{}", ""),
            (export([]), ""),
        ]
    )
    monkeypatch.setattr(net, "download", fetch)
    state = {}

    def cycle(hours):
        t = T + 3600 * hours
        asyncio.run(net.update_online(state, dict(forge=True, watch_url=""), t))
        return view(state, t)

    assert cycle(0)["metrics"]["availability"] == "Delayed"
    provinces = view(state)["online"][net.FORGE]["provinces"]
    assert len(provinces) == 9 and provinces["Western Cape"]["count"] == 1
    assert provinces["Gauteng"] == {"count": 0, "latest": None}
    cycle(5)
    assert fetch.await_count == 1
    data = cycle(6)
    fetch.assert_awaited_with(net.EXPORT, '"x"')
    assert data["reports"][0]["received"] == T
    data = cycle(12)
    assert data["metrics"]["availability"] == "Unavailable" and data["reports"]
    assert data["online"][net.FORGE]["checked"] == T + 21600
    assert cycle(18)["online"][net.FORGE]["next"] == T + 30 * 3600
    assert cycle(30)["metrics"]["availability"] == "Waiting"
    assert not view(state)["reports"]


def test_watch_snapshot_and_switch(monkeypatch):
    payload = json.dumps([{**LOCAL, "notes": "private"}, LOCAL]).encode()
    fetch = AsyncMock(side_effect=[(payload, ""), (payload, ""), (b"bad", "")])
    monkeypatch.setattr(net, "download", fetch)
    state = {}

    def cycle(seconds, url=URL):
        asyncio.run(net.update_online(state, dict(forge=False, watch_url=url), T + seconds))
        return view(state, T + seconds)

    data = cycle(0)
    assert data["metrics"]["availability"] == "Available" and len(data["reports"]) == 1
    assert "private" not in str(state) and URL not in str(state)
    assert cycle(900)["reports"][0]["received"] == T
    assert not cycle(901, URL + "x")["reports"]
    assert not cycle(902, "")["online"] and not state["online"]
    feature = dict(
        type="Feature", properties=LOCAL, geometry=dict(type="Point", coordinates=[18.423, -33.925])
    )
    assert (
        net.decode(json.dumps(dict(type="FeatureCollection", features=[feature])), net.WATCH, T)[0]
        == data["reports"]
    )
    with pytest.raises(ValueError):
        net.decode(json.dumps([{**LOCAL, "severity": "Unrated"}]), net.WATCH, T)


def test_default_off_and_expiry(monkeypatch):
    fetch = AsyncMock(side_effect=[(json.dumps([LOCAL]).encode(), ""), TimeoutError()])
    monkeypatch.setattr(net, "download", fetch)
    state = {}
    asyncio.run(net.update_online(state, dict(forge=False, watch_url=""), T))
    fetch.assert_not_called()
    for t in (T, T + 365 * net.DAY):
        asyncio.run(net.update_online(state, dict(forge=False, watch_url=URL), t))
    assert not state["online"][net.WATCH]["rows"]
