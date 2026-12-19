"""Opt-in incident snapshots. Never send a watch, phone position or HA credentials."""

import asyncio
import hashlib
import json
import re
import socket
from ipaddress import ip_address
from uuid import UUID

import aiohttp
from yarl import URL

from .connections import parse_feed
from .model import DAY, check, incident, merge, number

FORGE = "FORGE Map"
WATCH = "Watch HTTPS"
EXPORT = "https://forgemap.co.za/records.json"
MAX_BYTES = 4 * 1024 * 1024
PROVINCES = {
    "Eastern Cape",
    "Free State",
    "Gauteng",
    "KwaZulu-Natal",
    "Limpopo",
    "Mpumalanga",
    "Northern Cape",
    "North West",
    "Western Cape",
}
INVALID = (ValueError, KeyError, TypeError, AttributeError, OverflowError, RecursionError)


FEED_PATTERN = r"^(?:https://(?![^/]*\.(?:local|internal|localhost|home|lan)/)(?:[a-zA-Z0-9-]{1,63}\.)+[a-zA-Z]{2,63}/[a-zA-Z0-9._~/-]+)?\Z"


def endpoint(value):
    """Accept only a public DNS name and a plain path. Do not accept embedded secrets."""
    check(isinstance(value, str) and 0 < len(value) <= 512)
    check(re.fullmatch(FEED_PATTERN, value, re.I))
    url = URL(value)
    check(not url.host.endswith((".local", ".internal", ".localhost", ".home", ".lan")))
    return url


def public_socket(info):
    # Check the actual connection address, including on DNS changes and retries.
    family, kind, proto, _, address = info
    ip = ip_address(address[0])
    if not ip.is_global or ip.is_multicast or ip.is_reserved or getattr(ip, "ipv4_mapped", None):
        raise OSError("Public destinations only")
    return socket.socket(family, kind, proto)


async def download(url, etag):
    headers = {
        "Accept": "application/json, application/geo+json",
        "Accept-Encoding": "identity",
        "User-Agent": "CrimeWatchZA/1.2 (+https://github.com/skstussy/ha-crime-watch-za)",
    }
    if etag:
        headers["If-None-Match"] = etag
    # Isolate cookies, proxies and connections from HA and other feeds.
    async with (
        aiohttp.ClientSession(
            connector=aiohttp.TCPConnector(socket_factory=public_socket),
            timeout=aiohttp.ClientTimeout(total=12),
            cookie_jar=aiohttp.DummyCookieJar(),
            auto_decompress=False,
            trust_env=False,
        ) as session,
        session.get(endpoint(url), headers=headers, allow_redirects=False) as response,
    ):
        if response.status == 304 and etag:
            return None, etag
        check(
            response.status == 200
            and response.content_type in {"application/json", "application/geo+json"}
        )
        check(response.headers.get("Content-Encoding", "identity") == "identity")
        check((response.content_length or 0) <= MAX_BYTES)
        body = bytearray()
        async for chunk in response.content.iter_chunked(65536):
            check(len(body) + len(chunk) <= MAX_BYTES)
            body.extend(chunk)
        tag = response.headers.get("ETag", "")
        return body, tag if re.fullmatch(r'(?:W/)?"[!-~]{0,160}"', tag) else ""


def forge_record(row, now):
    """Use only occurred events with real reported places and time precision."""
    check(row["stream"] == "Crime & Security" and row["province"] in PROVINCES)
    check(row["incident_event"] == "occurred" and row["incident_date_basis"] == "incident")
    check(row["incident_precision"] in ("time", "approx_time"))
    check(row["location_basis"] == "reported" and row["map_precision"] != "precinct")
    check(type(row["fact_conflict_count"]) is int and row["fact_conflict_count"] == 0)
    check(row["approval_id"] and row["source_count"] >= 1)
    uncertainty = number(row["uncertainty_m"], 1, 5000)
    check(isinstance(row["incident_start"], str) and "T" in row["incident_start"])
    uid = str(UUID(row["signal_id"]))
    # The publisher supplies a broad stream, not an offence code or alert level.
    # Never derive a charge or severity from a headline.
    result = incident(
        dict(
            id=uid,
            category="other",
            severity="Unrated",
            time=row["incident_start"],
            lat=row["latitude"],
            lon=row["longitude"],
        ),
        now,
        FORGE,
    )
    result.update(
        province=row["province"],
        uncertainty_m=uncertainty,
        approx_time=row["incident_precision"] == "approx_time",
    )
    return result


def decode(body, source, now):
    doc = json.loads(body)
    if source == WATCH:
        return parse_feed(doc, now, WATCH), 0
    check(doc["schema"] == "za-divergent.records" and doc["version"] == 2)
    records = doc["records"]
    check(isinstance(records, list) and len(records) == doc["count"] and len(records) <= 3000)
    rows = []
    for raw in records:
        try:
            rows.append(forge_record(raw, now))
        except INVALID:
            continue
    check(
        not records
        or any(
            isinstance(r, dict) and "incident_event" in r and "location_basis" in r for r in records
        )
    )
    return rows, len(records) - len(rows)


async def refresh(source, url, cache, now):
    token = hashlib.sha256(url.encode()).hexdigest()
    if cache.get("token") != token:
        cache = {}
    if now < cache.get("next", 0):
        return cache
    interval = 6 * 3600 if source == FORGE else 900
    try:
        body, etag = await download(url, cache.get("etag"))
        if body is None:
            rows, skipped = cache["rows"], cache["skipped"]
        else:
            rows, skipped = await asyncio.to_thread(decode, body, source, now)
            snapshot = {"reports": []}
            merge(snapshot, rows, now)
            skipped += len(rows) - len(snapshot["reports"])
            rows = snapshot["reports"]
            previous = {r["id"]: r for r in cache.get("rows", [])}
            for r in rows:
                old = previous.get(r["id"])
                if old and old == {**r, "received": old["received"]}:
                    r["received"] = old["received"]
        return dict(
            token=token,
            etag=etag,
            rows=rows,
            skipped=skipped,
            checked=now,
            attempt=now,
            next=now + interval,
        )
    except (*INVALID, aiohttp.ClientError, OSError, TimeoutError):
        failures = min(cache.get("failures", 0) + 1, 5)
        return {
            **cache,
            "token": token,
            "attempt": now,
            "failures": failures,
            "next": now + min(interval * 2 ** (failures - 1), DAY),
        }


async def update_online(state, settings, now):
    enabled = {}
    if settings["forge"]:
        enabled[FORGE] = EXPORT
    if settings["watch_url"]:
        enabled[WATCH] = settings["watch_url"]
    old = state.get("online", {})
    caches = await asyncio.gather(
        *(refresh(k, url, old.get(k, {}), now) for k, url in enabled.items())
    )
    caches = [
        {**cache, "rows": [r for r in cache["rows"] if r["time"] >= now - 365 * DAY]}
        if "rows" in cache
        else cache
        for cache in caches
    ]
    state["online"] = dict(zip(enabled, caches, strict=True))
    for cache in caches:
        if cache.get("checked") == now:
            state["updated"] = now


def add_online(data, state, now):
    """Merge current snapshots for display only, after local alert evaluation."""
    data["online"] = {}
    if not state.get("online"):
        return
    combined = {"reports": data["reports"]}
    statuses = [v["status"] for v in (data["feed"], data["sensor"]) if v.get("status")]
    for name, cache in state["online"].items():
        rows = [r for r in cache.get("rows", []) if now - 365 * DAY <= r["time"] <= now]
        merge(combined, rows, now)
        newest = max((r["time"] for r in rows), default=None)
        status = (
            "Unavailable"
            if cache.get("failures")
            else "Waiting"
            if not newest
            else "Delayed"
            if now - newest > DAY
            else "Available"
        )
        statuses.append(status)
        data["online"][name] = dict(
            status=status,
            checked=cache.get("checked"),
            latest=newest,
            count=len(rows),
            skipped=cache.get("skipped", 0),
            next=cache["next"],
        )
        if name == FORGE and cache.get("checked"):
            provinces = {p: dict(count=0, latest=None) for p in sorted(PROVINCES)}
            for r in rows:
                item = provinces[r["province"]]
                item["count"] += 1
                item["latest"] = max(item["latest"] or 0, r["time"])
            data["online"][name]["provinces"] = provinces
    data["reports"] = combined["reports"]
    data["metrics"]["availability"] = next(
        s for s in ("Unavailable", "Delayed", "Waiting", "Available") if s in statuses
    )
