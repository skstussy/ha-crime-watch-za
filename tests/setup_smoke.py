"""Start a private, disposable Core configuration and exercise the integration lifecycle."""

import asyncio
import json
import shutil
import tempfile
from pathlib import Path

from homeassistant import bootstrap, loader
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry


async def run(path):
    hass = HomeAssistant(path)
    loader.async_setup(hass)
    hass.config.skip_pip = True
    config = {
        "homeassistant": {
            "name": "Test",
            "country": "ZA",
            "latitude": -33.93,
            "longitude": 18.42,
            "time_zone": "Africa/Johannesburg",
            "elevation": 10,
            "unit_system": "metric",
        },
        "http": {"server_host": "127.0.0.1", "server_port": 18392},
        "frontend": {},
    }
    assert await bootstrap.async_from_config_dict(config, hass)
    domain = "crime_watch_za"
    flow = await hass.config_entries.flow.async_init(domain, context={"source": "user"})
    assert flow["type"] == "form", flow
    result = await hass.config_entries.flow.async_configure(flow["flow_id"], {})
    entry = result["result"]
    await hass.async_block_till_done()
    assert entry.state == ConfigEntryState.LOADED, entry.state
    assert len(hass.states.async_entity_ids("sensor")) >= 9
    device = device_registry.async_get(hass).async_get_device_by_identifier(
        (domain, domain), entry.entry_id
    )
    assert device
    from custom_components.crime_watch_za.device_trigger import async_get_triggers

    assert len(await async_get_triggers(hass, device.id)) == 14
    import time
    from unittest.mock import AsyncMock, Mock, patch

    from custom_components.crime_watch_za import dashboard

    received = asyncio.Event()
    pushes = []

    async def notify(call):
        assert "Unverified" in call.data["message"] or call.data["message"].startswith("TEST ONLY")
        pushes.append(call.data["data"])
        received.set()

    hass.services.async_register("notify", "mobile_app_test", notify)
    await entry.runtime_data.change("settings", {"radius": 9, "companion": "mobile_app_test"})
    connection = Mock()
    connection.user.is_admin = False
    msg = dashboard._ws_schema(
        {
            "id": 1,
            "type": domain + "/dashboard",
            "op": "report",
            "payload": {
                "category": "other",
                "severity": "High",
                "time": int(time.time()) - 1,
                "lat": -33.93,
                "lon": 18.42,
            },
        }
    )
    await dashboard.__wrapped__(hass, connection, msg)
    assert connection.send_error.call_args.args[1] == "unauthorized"
    connection.user.is_admin = True
    await dashboard.__wrapped__(hass, connection, msg)
    assert connection.send_result.call_args.args[1]["metrics"]["within"] == 1
    await asyncio.wait_for(received.wait(), 5)
    await hass.async_block_till_done()
    report = entry.runtime_data.data["reports"][0]
    actions = pushes[0]["actions"]
    assert actions[0]["uri"] == "/crime-watch-za/0#cwza-" + report["id"]
    assert actions[1]["action"].startswith("CWZA_ACK_")
    assert actions[1]["action"] != "CWZA_ACK_" + report["id"]
    hass.bus.async_fire("mobile_app_notification_action", {"action": "CWZA_ACK_" + report["id"]})
    await hass.async_block_till_done()
    assert "ack" not in entry.runtime_data.data["reports"][0]
    hass.bus.async_fire("mobile_app_notification_action", {"action": actions[1]["action"]})
    await hass.async_block_till_done()
    assert entry.runtime_data.data["reports"][0]["ack"]
    assert len(pushes) == 1
    hass.states.async_set("zone.office", "0", {"latitude": -33.91, "longitude": 18.42})
    watch = await entry.runtime_data.change(
        "watch",
        {
            "name": "Office",
            "kind": "Work",
            "zone": "zone.office",
            "radius": 2,
            "categories": ["other"],
            "severity": "Low",
            "start": "00:00",
            "end": "00:00",
            "alerts": True,
        },
    )
    assert watch["areas"][1]["lat"] == -33.91
    hass.states.async_set("zone.office", "0", {"latitude": -33.90, "longitude": 18.42})
    await entry.runtime_data.async_refresh()
    assert entry.runtime_data.data["areas"][1]["lat"] == -33.90
    hass.states.async_remove("zone.office")
    await entry.runtime_data.async_refresh()
    assert entry.runtime_data.data["areas"][1]["paused"]
    hass.states.async_set(
        "sensor.watch_export",
        "1",
        {"reports": [{**msg["payload"], "time": int(time.time()) - 7200}]},
    )
    imported = await entry.runtime_data.change("settings", {"feed_entity": "sensor.watch_export"})
    assert imported["reports"][1]["source"] == "HA feed"
    assert len(pushes) == 1
    assert entry.options["radius"] == 9
    options_flow = await hass.config_entries.options.async_init(entry.entry_id)
    assert options_flow["type"] == "form"
    await asyncio.to_thread(Path(path, "crime_watch_za.json").write_text, "[]")
    await hass.config_entries.options.async_configure(
        options_flow["flow_id"], {**entry.options, "import_feed": True}
    )
    await hass.async_block_till_done()
    await entry.runtime_data.async_refresh()
    assert entry.runtime_data.data["metrics"]["availability"] == "Available"
    url = "https://example.org/incidents.json"
    remote = {**msg["payload"], "category": "housebreaking", "time": int(time.time()) - 2}
    fetch = AsyncMock(return_value=(json.dumps([remote]).encode(), '"v"'))
    with patch("custom_components.crime_watch_za.online.download", new=fetch):
        online = await entry.runtime_data.change("settings", {"watch_url": url, "shared": True})
        await hass.async_block_till_done()
        assert online["online"]["Watch HTTPS"]["status"] == "Available"
        assert len(online["reports"]) == 3 and online["metrics"]["within"] == 2
        connection.user.is_admin = False
        await dashboard.__wrapped__(hass, connection, {"id": 2, "op": "get", "payload": {}})
        shared = connection.send_result.call_args.args[1]
        assert shared["settings"] == {} and url not in str(shared)
        await entry.runtime_data.async_refresh()
        fetch.assert_awaited_once_with(url, None)
        assert len(pushes) == 1
        disabled = await entry.runtime_data.change("settings", {"watch_url": ""})
        assert not disabled["online"] and len(disabled["reports"]) == 2
    url = "https://example.org/v1/reports.json"
    now = int(time.time())
    record = {
        **remote,
        "time": now // 900 * 900,
        "origin": "Resident",
        "province": "Western Cape",
        "uncertainty_m": 2000,
        "id": "f" * 32,
    }
    snapshot = {"schema": "cwza.community.v1", "generated": now, "reports": [record]}
    fetch = AsyncMock(return_value=(json.dumps(snapshot).encode(), ""))
    with patch("custom_components.crime_watch_za.online.download", new=fetch):
        online = await entry.runtime_data.change("settings", {"network_url": url})
        await hass.async_block_till_done()
        assert len(online["reports"]) == 3 and online["metrics"]["within"] == 2
        assert len(pushes) == 1
        await dashboard.__wrapped__(hass, connection, {"id": 3, "op": "get", "payload": {}})
        shared = connection.send_result.call_args.args[1]
        assert (
            url not in str(shared) and len(shared["online"]["Community network"]["provinces"]) == 9
        )
        fetch.assert_awaited_once_with(url, None)
        disabled = await entry.runtime_data.change("settings", {"network_url": ""})
        assert not disabled["online"] and len(disabled["reports"]) == 2
    await asyncio.to_thread(
        Path(path, "crime_watch_za_community.json").write_text, json.dumps(snapshot)
    )
    with patch("custom_components.crime_watch_za.online.download", new=AsyncMock()) as blocked:
        local = await entry.runtime_data.change("settings", {"network_url": "local"})
        assert local["online"]["Community network"]["count"] == 1
        blocked.assert_not_awaited()
        assert len(pushes) == 1
    # Validate exact, public place labels and independent admin-only updates.
    area_msg = dashboard._ws_schema(
        dict(
            id=2,
            type=domain + "/dashboard",
            op="monitoring",
            payload={"place": "Pretoria, Gauteng", "radius": 100},
        )
    )
    connection.user.is_admin = False
    await dashboard.__wrapped__(hass, connection, area_msg)
    assert connection.send_error.call_args.args[1] == "unauthorized"
    connection.user.is_admin = True
    assert entry.runtime_data.data["monitoring"] is None
    for invalid in (
        {"place": "Pretoria", "radius": 5},
        {"place": "unlisted", "radius": 5},
        {"place": "Pretoria, Gauteng", "radius": 5, "lat": 0},
        *({"place": "Pretoria, Gauteng", "radius": v} for v in (0, 101, True, 2.5)),
    ):
        await dashboard.__wrapped__(hass, connection, {**area_msg, "payload": invalid})
        assert connection.send_error.call_args.args[1] == "invalid"
        assert entry.runtime_data.data["monitoring"] is None
    await dashboard.__wrapped__(hass, connection, area_msg)
    monitor = connection.send_result.call_args.args[1]["monitoring"]
    assert monitor["name"] == "Pretoria" and monitor["radius"] == 100
    assert monitor["province"] == "Gauteng" and monitor["lat"] < 0
    assert (await entry.runtime_data.store.async_load())["monitoring"] == monitor
    configured = await entry.runtime_data.change(
        "monitoring", {"place": "Bellville, Western Cape", "radius": 1}
    )
    assert configured["monitoring"]["radius"] == 1 and configured["areas"] == local["areas"]
    # A successful local-news match must never create a case, trigger or notification.
    from email.utils import formatdate

    article = f"<rss><channel><item><title>Bellville residential break-in</title><description>confidential test only</description><pubDate>{formatdate(now, usegmt=True)}</pubDate></item></channel></rss>"

    async def publications(url, *args, **kwargs):
        if "alerts.live" in url:
            return b'{"type":"FeatureCollection","features":[]}', ""
        return article.encode(), ""

    with patch(
        "custom_components.crime_watch_za.briefing.download", side_effect=publications
    ) as http:
        context = await entry.runtime_data.change("settings", {"news": True})
        assert len(context["briefing"]["feeds"]) == 71
        assert context["briefing"]["review"]["area_items"] == 70
        (hit,) = context["briefing"]["breakins"]
        assert hit["place"] == "Bellville" and hit["residential"] and len(hit["sources"]) == 70
        assert "confidential" not in str(entry.runtime_data.state["news_window"])
        (group,) = context["briefing"]["groups"]
        assert group["place"] == "Bellville" and group["count"] == 1 and group["residential"]
        assert "confidential" not in str(context) and "briefing" not in entry.runtime_data.state
        assert context["reports"] == local["reports"] and context["metrics"] == local["metrics"]
        await entry.runtime_data.async_refresh()
        assert http.await_count == 71 and len(pushes) == 1
        changed = await entry.runtime_data.change(
            "monitoring", {"place": "Kimberley, Northern Cape", "radius": 10}
        )
        assert changed["briefing"]["review"]["area_items"] == 0 and http.await_count == 71
        assert changed["briefing"]["breakins"] == context["briefing"]["breakins"]
        cleared = await entry.runtime_data.change("monitoring", {"clear": True})
        assert cleared["monitoring"] is None and "monitoring" not in entry.runtime_data.state
        assert cleared["areas"] == local["areas"] and len(pushes) == 1
        assert "briefing" not in await entry.runtime_data.change("settings", {"news": False})
        assert "news_window" not in entry.runtime_data.state
    connection.user.is_admin = False
    # Exercise admin-only events with real Core service routing and duplicate suppression.
    await entry.runtime_data.change("settings", {"security": True})
    for _ in range(2):
        await hass.services.async_call(
            domain, "record_signal", {"source": "frigate", "kind": "vehicle"}, blocking=True
        )
    assert len(entry.runtime_data.data["signals"]) == 1
    assert len(pushes) == 1
    await dashboard.__wrapped__(hass, connection, {"id": 4, "op": "get", "payload": {}})
    assert not connection.send_result.call_args.args[1]["signals"]
    await entry.runtime_data.change("settings", {"security": False})
    assert "signals" not in entry.runtime_data.state
    flow = await hass.config_entries.flow.async_init(
        domain, context={"source": "reconfigure", "entry_id": entry.entry_id}
    )
    assert flow["type"] == "form"
    invalid = await hass.config_entries.flow.async_configure(
        flow["flow_id"], {"enable_sia": True, "place": "unknown"}
    )
    assert "place" in invalid["errors"] and "api_key" in invalid["errors"]
    with patch(
        "custom_components.crime_watch_za.briefing.download",
        new=AsyncMock(return_value=(b'{"success":true,"count":0,"results":[]}', "")),
    ) as lookup:
        result = await hass.config_entries.flow.async_configure(
            flow["flow_id"], {"enable_sia": True, "place": "Bellville", "api_key": "dummy-key-test"}
        )
        assert result["type"] == "abort" and result["reason"] == "reconfigure_successful"
        await hass.async_block_till_done()
        lookup.assert_awaited_once()
        for admin in (False, True):
            connection.user.is_admin = admin
            await dashboard.__wrapped__(hass, connection, {"id": 5, "op": "get", "payload": {}})
            body = connection.send_result.call_args.args[1]
            assert bool(body["wolf"]) == admin and "dummy-key-test" not in str(body)
        flow = await hass.config_entries.flow.async_init(
            domain, context={"source": "reconfigure", "entry_id": entry.entry_id}
        )
        await hass.config_entries.flow.async_configure(flow["flow_id"], {"enable_sia": False})
        await hass.async_block_till_done()
        assert "wolf" not in entry.data and "wolf" not in entry.runtime_data.data
    # Simulated tracker, completely outside Home. No card or real phone needed.
    phone = "device_tracker.synthetic"
    hass.states.async_set(
        phone,
        "not_home",
        {"source_type": "gps", "latitude": -29.123456, "longitude": 27.123456, "gps_accuracy": 15},
    )
    gps = await entry.runtime_data.change("settings", {"gps_tracker": phone, "gps_alerts": True})
    assert gps["automation"]["gps"] and gps["automation"]["near_count"] == 0
    assert any(
        s.state == "on" and "gps_available" in s.entity_id
        for s in hass.states.async_all("binary_sensor")
    )
    await entry.runtime_data.change(
        "report", dict(msg["payload"], time=int(time.time()) - 1, lat=-29.12, lon=27.12)
    )
    await hass.async_block_till_done()
    assert len(pushes) == 2
    assert "123456" not in str(entry.runtime_data.state)
    hass.states.async_set(phone, "unavailable")
    await entry.runtime_data.async_refresh()
    assert entry.runtime_data.data["automation"]["near_count"] is None
    assert len(pushes) == 2
    test = {"id": 10, "op": "test_notification", "payload": {}}
    connection.user.is_admin = False
    await dashboard.__wrapped__(hass, connection, test)
    assert connection.send_error.call_args.args[1] == "unauthorized"
    connection.user.is_admin = True
    await dashboard.__wrapped__(hass, connection, test)
    assert connection.send_result.call_args.args[1] == {"delivery": "companion"}
    await dashboard.__wrapped__(hass, connection, test)
    assert connection.send_error.call_args.args[1] == "invalid"
    assert len(pushes) == 3 and len(pushes[-1]["actions"]) == 1
    setup = {
        "id": 11,
        "op": "setup",
        "payload": {
            "area": {"place": "Bellville, Western Cape", "radius": 5},
            "options": {
                "news": True,
                "alerts": True,
                "companion": "mobile_app_test",
                "news_options": {
                    "pace": "paused",
                    "scope": "neighbours",
                    "breakins": True,
                    "disabled": ["The Post"],
                },
            },
        },
    }
    with patch("custom_components.crime_watch_za.briefing.download", side_effect=publications):
        await dashboard.__wrapped__(hass, connection, setup)
        result = connection.send_result.call_args.args[1]
        assert result["monitoring"]["radius"] == 5 and result["news_options"]["pace"] == "paused"
        assert (
            len(result["briefing"]["districts"]) > 1
            and "The Post" not in result["briefing"]["feeds"]
        )
        assert len(pushes) == 3
        for snapshot in entry.runtime_data.briefing.cache.values():
            snapshot["next"] = 0
        article = article.replace("residential break-in", "housebreaking reported")
        await entry.runtime_data.async_refresh()
        await hass.async_block_till_done()
        assert len(pushes) == 4 and [a["title"] for a in pushes[-1]["actions"]] == [
            "View map",
            "View details",
        ]
        assert entry.runtime_data.data["reports"] == result["reports"]
    coordinator = entry.runtime_data
    await coordinator.change("settings", {"news": False})
    assert actions[2]["uri"].endswith("#cwza-map-" + report["id"])
    simulate = {"id": 20, "op": "simulate", "payload": {}}
    saved = json.dumps(coordinator.state, sort_keys=True)
    connection.user.is_admin = False
    await dashboard.__wrapped__(hass, connection, simulate)
    assert connection.send_error.call_args.args[1] == "unauthorized"
    connection.user.is_admin = True
    await dashboard.__wrapped__(hass, connection, simulate)
    assert connection.send_result.call_args.args[1] == {
        "matched": True,
        "outside": True,
        "duplicate": True,
    }
    assert json.dumps(coordinator.state, sort_keys=True) == saved
    second = []

    async def other(call):
        second.append(call.data)

    hass.services.async_register("notify", "mobile_app_second", other)
    alt = "device_tracker.second"
    hass.states.async_set(
        alt,
        "not_home",
        {"latitude": -28.123456, "longitude": 26.123456, "gps_accuracy": 12, "source_type": "gps"},
    )
    row = dict(
        tracker=alt,
        target="mobile_app_second",
        radius=5,
        travel=10,
        stale=False,
        arrival=False,
        reports=True,
        topics=[],
    )
    await coordinator.change(
        "settings", {"gps_alerts": True, "policy": {"phones": [row], "history": True}}
    )
    await coordinator.change(
        "report", dict(msg["payload"], time=int(time.time()) - 1, lat=-28.12, lon=26.12)
    )
    await hass.async_block_till_done()
    assert len(second) == 1 and len(pushes) == 4
    assert "123456" not in str(coordinator.state) and alt not in str(second)
    assert "Companion service accepted" in str(coordinator.insights()["decisions"])
    assert not coordinator.data["automation"]["gps"]
    await coordinator.change("settings", {"shared": True})
    connection.user.is_admin = False
    await dashboard.__wrapped__(hass, connection, {"id": 21, "op": "get", "payload": {}})
    shared = connection.send_result.call_args.args[1]
    assert (
        shared["insights"] == {}
        and alt not in str(shared)
        and "mobile_app_second" not in str(shared)
    )
    assert "123456" not in str(shared)
    # A fresh primary fix inside an opted-in destination uses its own radius.
    hass.states.async_set(
        phone,
        "home",
        dict(
            latitude=hass.config.latitude,
            longitude=hass.config.longitude,
            gps_accuracy=4,
            source_type="gps",
        ),
    )
    await coordinator.change(
        "settings", {"policy": {"destination": "home", "destination_radius": 2}}
    )
    assert coordinator.insights()["profiles"] == [dict(profile="Destination", radius=2)]
    from datetime import UTC, datetime
    from types import SimpleNamespace

    original_entries = hass.config_entries.async_entries

    def entries(domain=None, *args, **kwargs):
        if domain == "imap":
            return [SimpleNamespace(entry_id="fake_inbox")]
        return original_entries(domain, *args, **kwargs)

    with patch.object(type(hass.config_entries), "async_entries", side_effect=entries):
        await coordinator.change(
            "settings",
            {
                "policy": {
                    "mail_entry": "fake_inbox",
                    "mail_folder": "Bulletins",
                    "mail_sender": "demo@example.org",
                }
            },
        )
        hass.bus.async_fire(
            "imap_content",
            dict(
                entry_id="fake_inbox",
                initial=True,
                folder="Bulletins",
                sender="demo@example.org",
                date=datetime.now(UTC),
                subject="Shooting in Bellville",
                text="PRIVATE_BODY",
            ),
        )
        await hass.async_block_till_done()
        assert coordinator.insights()["discovery"]["mail"]["rows"][0]["topic"] == "Shooting"
        assert "PRIVATE_BODY" not in str(coordinator.state)
        await dashboard.__wrapped__(hass, connection, {"id": 22, "op": "get", "payload": {}})
        assert "demo@example.org" not in str(connection.send_result.call_args.args[1])
        assert len(pushes) == 4
    await coordinator.change("settings", {"policy": {}})
    assert "discovery" not in coordinator.state
    assert not coordinator.insights()["decisions"] and alt not in str(coordinator.state)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_stop(force=True)
    print("Setup, sensors, device triggers, settings and unload passed")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as path:
        shutil.copytree(
            "custom_components",
            Path(path) / "custom_components",
            ignore=shutil.ignore_patterns("__pycache__"),
        )
        asyncio.run(run(path))
