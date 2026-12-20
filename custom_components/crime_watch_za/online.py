"""Opt-in incident snapshots. Never send a watch, phone position or HA credentials."""

import asyncio
import hashlib
import json
import re
import socket
from datetime import date, datetime, timedelta
from ipaddress import ip_address
from pathlib import Path
from uuid import UUID

import aiohttp
from yarl import URL

from .connections import parse_feed
from .model import DAY, SAST, check, coords, incident, merge, number

FORGE = "FORGE Map"
WATCH = "Watch HTTPS"
NETWORK = "Community network"
NETWORK_TTL = 30 * DAY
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


NETWORK_PATTERN = FEED_PATTERN.replace("^(?:", "^(?:local|").replace(
    r"/[a-zA-Z0-9._~/-]+", r"/v1/reports\.json"
)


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


JSON_TYPES = ("application/json", "application/geo+json")


class ProviderAccessError(ValueError):
    """An allowlisted access failure, without a URL, request headers or response body."""


async def download(url, etag, *, types=JSON_TYPES, params=None, sia=None):
    headers = {
        "Accept": ", ".join(types),
        "Accept-Encoding": "identity",
        "User-Agent": "CrimeWatchZA/1.17 (+https://github.com/skstussy/ha-crime-watch-za)",
    }
    if etag:
        headers["If-None-Match"] = etag
    kwargs = {"params": params}
    if sia is not None:
        check(url == "https://sia.communitywolf.com/v3/hex/lookup")
        headers["X-API-Key"], kwargs["json"] = sia
    # Isolate cookies, proxies and connections from HA and other feeds.
    async with (
        aiohttp.ClientSession(
            connector=aiohttp.TCPConnector(socket_factory=public_socket),
            # Slow numbered RSS archives get additional time, never extra retries.
            timeout=aiohttp.ClientTimeout(total=24 if params and "paged" in params else 12),
            cookie_jar=aiohttp.DummyCookieJar(),
            auto_decompress=False,
            trust_env=False,
        ) as session,
        session.request(
            "POST" if sia is not None else "GET",
            endpoint(url),
            headers=headers,
            allow_redirects=False,
            **kwargs,
        ) as response,
    ):
        if sia is not None and response.status in (401, 403, 429):
            raise ProviderAccessError(
                "Quota or rate limit reached"
                if response.status == 429
                else "Check key and plan access"
            )
        if response.status in (429, 503) and (wait := response.headers.get("Retry-After", "")):
            import email.utils
            import time

            exc = ProviderAccessError("Publisher requested a pause")
            try:
                exc.delay = (
                    int(wait)
                    if wait.isdigit()
                    else max(
                        0, int(email.utils.parsedate_to_datetime(wait).timestamp() - time.time())
                    )
                )
            except ValueError, OverflowError, TypeError:
                exc.delay = DAY
            raise exc
        if response.status == 429:
            raise ProviderAccessError("Rate limited")
        if response.status == 304 and etag:
            return None, etag
        check(response.status == 200 and response.content_type in types)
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
    check(row["location_basis"] == "reported" and row["map_precision"] != "precinct")
    check(type(row["fact_conflict_count"]) is int and row["fact_conflict_count"] == 0)
    check(row["approval_id"] and row["source_count"] >= 1)
    uncertainty = number(row["uncertainty_m"], 1, 5000)
    uid = str(UUID(row["signal_id"]))
    if row["incident_precision"] in ("day", "part_of_day"):
        # Preserve the source day. No inferred clock time, even internally.
        value = row["incident_start"]
        occurrence = date.fromisoformat(value)
        today = datetime.fromtimestamp(now, SAST).date()
        check(
            value == occurrence.isoformat() and today - timedelta(days=364) <= occurrence <= today
        )
        return dict(
            id=hashlib.sha256(f"{FORGE}/{uid}".encode()).hexdigest()[:24],
            date=value,
            province=row["province"],
            uncertainty_m=uncertainty,
            **coords({"lat": row["latitude"], "lon": row["longitude"]}),
        )
    check(row["incident_precision"] in ("time", "approx_time"))
    check(isinstance(row["incident_start"], str) and "T" in row["incident_start"])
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


def community(doc, now):
    """Only accept the public moderated snapshot schema. Never render provider text."""
    check(doc["schema"] == "cwza.community.v1")
    number(doc["generated"], now - 900, now + 120)
    rows = doc["reports"]
    check(isinstance(rows, list) and len(rows) <= 5000)
    result = []
    for raw in rows:
        check(raw["province"] in PROVINCES and raw["origin"] in ("Resident", "Partner"))
        check(raw["uncertainty_m"] in (1000, 2000))
        check(isinstance(raw["id"], str) and re.fullmatch("[0-9a-f]{32}", raw["id"]))
        stamp = number(raw["time"], doc["generated"] - NETWORK_TTL, now)
        if stamp < now - NETWORK_TTL:
            continue
        check(stamp % 900 == 0)
        row = incident(raw, now, NETWORK)
        row.update(
            approx_time=True,
            province=raw["province"],
            origin=raw["origin"],
            uncertainty_m=raw["uncertainty_m"],
        )
        result.append(row)
    return result, 0


def decode(body, source, now, dated=None):
    doc = json.loads(body)
    if source == NETWORK:
        return community(doc, now)
    if source == WATCH:
        return parse_feed(doc, now, WATCH), 0
    check(doc["schema"] == "za-divergent.records" and doc["version"] == 2)
    records = doc["records"]
    check(isinstance(records, list) and len(records) == doc["count"] and len(records) <= 3000)
    rows = []
    for raw in records:
        try:
            row = forge_record(raw, now)
            if "time" in row:
                rows.append(row)
            elif dated is not None:
                dated[row["id"]] = row
        except INVALID:
            continue
    check(
        not records
        or any(
            isinstance(r, dict) and "incident_event" in r and "location_basis" in r for r in records
        )
    )
    return rows, len(records) - len(rows)


def snapshot_data(body, source, now):
    if source == FORGE:
        dated = {}
        rows, skipped = decode(body, source, now, dated)
        for r in rows:
            dated.pop(r["id"], None)
        return (
            rows,
            skipped - len(dated),
            {"dated": sorted(dated.values(), key=lambda r: r["date"], reverse=True)},
        )
    if source != NETWORK:
        return (*decode(body, source, now), {})
    doc = json.loads(body)
    providers = doc.get("providers", 0)
    unavailable = doc.get("unavailable", 0)
    check(
        type(providers) is int and type(unavailable) is int and 0 <= unavailable <= providers <= 18
    )
    return (*community(doc, now), dict(providers=providers, unavailable=unavailable))


LOCAL_NAME = "crime_watch_za_community.json"


def local_snapshot(path):
    check(path is not None)
    file = Path(path)
    check(file.name == LOCAL_NAME and not file.is_symlink() and file.is_file())
    with file.open("rb") as stream:
        body = stream.read(MAX_BYTES + 1)
    check(len(body) <= MAX_BYTES)
    return body, ""


async def refresh(source, url, cache, now, local_path=None, adaptive=False):
    # A previously cached 304 response cannot supply the newly accepted dated rows.
    token = hashlib.sha256((url + "#dates-v1" if source == FORGE else url).encode()).hexdigest()
    if cache.get("token") != token:
        cache = {}
    if now < cache.get("next", 0):
        return cache
    interval = 6 * 3600 if source == FORGE else 300 if source == NETWORK else 900
    try:
        if source == NETWORK and url == "local":
            body, etag = await asyncio.to_thread(local_snapshot, local_path)
        else:
            body, etag = await download(url, cache.get("etag"))
        if body is None:
            rows, skipped, meta = cache["rows"], cache["skipped"], cache.get("meta", {})
        else:
            rows, skipped, meta = await asyncio.to_thread(snapshot_data, body, source, now)
            snapshot = {"reports": []}
            merge(snapshot, rows, now)
            skipped += len(rows) - len(snapshot["reports"])
            rows = snapshot["reports"]
            previous = {r["id"]: r for r in cache.get("rows", [])}
            for r in rows:
                old = previous.get(r["id"])
                if old and old == {**r, "received": old["received"]}:
                    r["received"] = old["received"]
        if source == FORGE and adaptive and etag and any(0 <= now - r["time"] < DAY for r in rows):
            interval = 3600
        return dict(
            meta=meta,
            token=token,
            etag=etag,
            rows=rows,
            skipped=skipped,
            checked=now,
            attempt=now,
            next=now + interval,
        )
    except (*INVALID, aiohttp.ClientError, OSError, TimeoutError) as error:
        failures = min(cache.get("failures", 0) + 1, 5)
        return {
            **cache,
            "token": token,
            "attempt": now,
            "failures": failures,
            "next": now + max(getattr(error, "delay", 0), min(interval * 2 ** (failures - 1), DAY)),
        }


async def update_online(state, settings, now, local_path=None):
    enabled = {}
    if settings["forge"]:
        enabled[FORGE] = EXPORT
    if settings["watch_url"]:
        enabled[WATCH] = settings["watch_url"]
    if settings.get("network_url"):
        check(re.fullmatch(NETWORK_PATTERN, settings["network_url"]))
        enabled[NETWORK] = settings["network_url"]
    old = state.get("online", {})
    caches = await asyncio.gather(
        *(
            refresh(
                k,
                url,
                old.get(k, {}),
                now,
                local_path,
                state.get("policy", {}).get("adaptive", False),
            )
            for k, url in enabled.items()
        )
    )
    state["online"] = {}
    for name, cache in zip(enabled, caches, strict=True):
        cutoff = now - (NETWORK_TTL if name == NETWORK else 365 * DAY)
        if name == NETWORK and now - cache.get("checked", 0) > DAY:
            cache = {k: v for k, v in cache.items() if k not in ("rows", "etag")}
        if "rows" in cache:
            cache = {**cache, "rows": [r for r in cache["rows"] if r["time"] >= cutoff]}
        if name == FORGE and cache.get("meta", {}).get("dated"):
            start = (datetime.fromtimestamp(now, SAST).date() - timedelta(days=364)).isoformat()
            cache = {
                **cache,
                "meta": {"dated": [r for r in cache["meta"]["dated"] if r["date"] >= start]},
            }
        state["online"][name] = cache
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
            if cache.get("failures") or cache.get("meta", {}).get("unavailable")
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
            **cache.get("meta", {}),
        )
        if name in (FORGE, NETWORK) and cache.get("checked"):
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
