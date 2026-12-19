"""Optional in-memory context. Never create incidents from headlines, cities or scores."""

import asyncio
import hashlib
import html
import json
import re
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime
from xml.etree import ElementTree as ET

import aiohttp

from .locality import locate, residential
from .model import DAY, check, number
from .online import INVALID, PROVINCES, ProviderAccessError, download

RSS = {
    "IOL Crime & Courts": "https://iol.co.za/rss/iol/news/crime-and-courts/",
    "The Citizen": "https://www.citizen.co.za/news/south-africa/crime/feed/",
    "Gov.za": "https://www.gov.za/speeches-feed",
    "Table Talk": "https://tabletalk.co.za/rss/",
    "TygerBurger": "https://novanews.co.za/tygerburger/feed/",
    "Cape Town ETC": "https://www.capetownetc.com/feed/",
    "TimesLIVE": "https://www.timeslive.co.za/arc/outboundfeeds/rss/category/news/",
    "SAnews": "https://www.sanews.gov.za/rss.xml",
    "IOL": "https://iol.co.za/rss/iol/news/south-africa/",
}
ALERTS = "alerts.live"
SIA = "Community Wolf"
TOPICS = {
    "Housebreaking": "housebreakings?|house breaking|breakins?|break ins? at|break ins|break in reported|break in in|(?:residential|home|house) break in|broke into (?:a |the )?(?:house|home)|burglar(?:y|ies|s)?|huisbrake|huisbraak|inbrake|inbraak|ingebreek",
    "Hijacking": "hijack(?:ed|ing|ings|ers?)?|kapings?|gekaap",
    "Vehicle theft": "stolen (?:car|vehicle)s?|vehicle theft|motordiefstal|voertuigdiefstal",
    "Armed robbery": "armed robber(?:y|ies)|gewapende roof|gewapende rooftog",
    "Robbery": "robbery|robberies|robbed|rooftog(?:te)?|gewapende roof|beroof",
    "Assault": "assault(?:ed|s)?|aanranding|aangerand",
    "Fraud and scams": "fraud|scams?|bedrog|swendelary",
    "Shooting": "shootings?|shot dead|skietery|doodgeskiet",
    "Murder": "murders?|murdered|moord|moorde|vermoor",
    "Kidnapping": "kidnapp(?:ed|ings?)|ontvoering|ontvoer",
    "Vandalism": "vandalism|vandalisme",
}
ALERT_TYPES = {
    "assault": "Assault",
    "shooting": "Shooting",
    "robbery": "Robbery",
    "burglary": "Housebreaking",
    "clashes": "Clashes",
    "kidnapping": "Kidnapping",
}
FAILURES = (*INVALID, aiohttp.ClientError, OSError, TimeoutError, ET.ParseError, IndexError)


def clean(value):
    check(isinstance(value, str) and len(value) <= 600)
    return re.sub(r"[\W_]+", " ", value.casefold()).strip()


def region(title):
    return locate(title)[0]


def feed_summary(item):
    # RSS description only. Never fetch linked pages or process embedded media.
    snippet = html.unescape((item.findtext("description") or "")[:2000])
    return headline(re.sub(r"<[^>]*>", " ", snippet)[:500])


def headline(raw):
    check(isinstance(raw, str) and len(raw) <= 600)
    return clean(re.sub(r"\bbreak[-‑–]in(s?)\b", r"breakin\1", raw, flags=re.I))


def latest_publication(items, now):
    latest = None
    for item in items:
        try:
            dt = parsedate_to_datetime(item.findtext("pubDate"))
            if dt.tzinfo and 0 < dt.timestamp() <= now + 120:
                latest = max(latest or 0, int(dt.timestamp()))
        except (*INVALID, IndexError):
            continue
    return latest


def news(body, now, source="", meta=None):
    """Keep topic, coarse region, publication time and transient hashed matching tokens."""
    check(len(body) <= 1024 * 1024)
    text = body.decode("utf-8-sig")
    check(not re.search(r"<!DOCTYPE|<!ENTITY|\x00", text, re.I))
    root = ET.fromstring(text)
    check(root.tag == "rss" and root.find("channel") is not None)
    items = root.findall("channel/item")
    check(len(items) <= 250)
    if meta is not None:
        meta.update(items=len(items), published=latest_publication(items, now))
    rows = []
    for item in items:
        try:
            dt = parsedate_to_datetime(item.findtext("pubDate"))
            check(dt.tzinfo is not None and now - 30 * DAY <= dt.timestamp() <= now + 120)
            title = headline(item.findtext("title"))
            check(title)
            summary = feed_summary(item)
            topic = next(
                (name for name, words in TOPICS.items() if re.search(rf"\b(?:{words})\b", title)),
                None,
            )
            if not topic:
                topic = next(
                    (
                        name
                        for name, words in TOPICS.items()
                        if re.search(rf"\b(?:{words})\b", summary)
                    ),
                    None,
                )
            if topic:
                # Use the lead to resolve the place, never as coordinates or an occurrence time.
                area, place = locate(title + " " + summary, source)
                home = topic == "Housebreaking" and residential(title + " " + summary)
                tokens = frozenset(
                    hashlib.sha256(t.encode()).digest() for t in title.split() if len(t) > 2
                )
                rows.append((area, topic, int(dt.timestamp()), tokens, place, home))
        except (*INVALID, IndexError):
            continue
    return rows


def alerts(body, now):
    doc = json.loads(body)
    check(
        doc["type"] == "FeatureCollection"
        and isinstance(doc["features"], list)
        and len(doc["features"]) <= 50
    )
    rows = []
    seen = set()
    for feature in doc["features"]:
        try:
            p = feature["properties"]
            check(p["country"] == "ZA" and p["possibly_fake"] is False and p["id"] not in seen)
            dt = datetime.fromisoformat(p["last_seen"])
            check(dt.tzinfo is not None and now - 30 * DAY <= dt.timestamp() <= now + 120)
            rows.append(
                (region(clean(p["city"])), ALERT_TYPES[p["type"]], int(dt.timestamp()), None)
            )
            seen.add(p["id"])
        except INVALID:
            continue
    return rows


def scores(body, now):
    doc = json.loads(body)
    rows = doc["results"]
    check(doc["success"] is True and isinstance(rows, list) and doc["count"] == len(rows) <= 7)
    cells = {}
    for row in rows:
        if row["hasData"] is not True or str(row["country"]).upper() not in ("ZA", "ZAF"):
            continue
        cell = row["h3"]
        computed = datetime.fromisoformat(row["computedAt"])
        check(computed.tzinfo is not None and 0 < computed.timestamp() <= now + 120)
        check(re.fullmatch(r"8[0-9a-f]{14}", cell) and cell not in cells)
        cells[cell] = dict(
            value=number(row["safetyScore"], 0, 1), computed=int(computed.timestamp())
        )
    return cells


async def fetch(name, now, cache, wolf):
    if now < cache.get("next", 0):
        return cache
    interval = DAY if name == SIA else 3600
    try:
        etag = cache.get("etag")
        meta = dict(cache.get("meta", {}))
        if name == SIA:
            centre = {"lat": wolf["lat"], "lng": wolf["lon"], "ring": 1}
            body, tag = await download(
                "https://sia.communitywolf.com/v3/hex/lookup", None, sia=(wolf["api_key"], centre)
            )
            rows = await asyncio.to_thread(scores, body, now)
        elif name == ALERTS:
            since = datetime.fromtimestamp(now - 30 * DAY, UTC).strftime("%Y-%m-%dT00:00:00Z")
            body, tag = await download(
                "https://alerts.live/api/v1/events",
                None,
                params={"country": "ZA", "format": "geojson", "limit": 50, "since": since},
            )
            rows = await asyncio.to_thread(alerts, body, now)
        else:
            body, tag = await download(
                RSS[name], etag, types=("application/rss+xml", "application/xml", "text/xml")
            )
            rows = (
                cache["rows"]
                if body is None
                else await asyncio.to_thread(news, body, now, name, meta)
            )
        return dict(rows=rows, etag=tag, checked=now, next=now + interval, meta=meta)
    except ProviderAccessError as exc:
        return dict(next=now + DAY, failures=1, reason=str(exc), checked=cache.get("checked"))
    except FAILURES:
        failures = min(5, cache.get("failures", 0) + 1)
        stale = cache if name != SIA and now - (cache.get("checked") or 0) < DAY else {}
        return {
            **stale,
            "checked": cache.get("checked"),
            "failures": failures,
            "next": now + min(DAY, interval * 2 ** (failures - 1)),
        }


def summarise(cache, now):
    """Group related headlines and keep the independent alert counts separate."""
    feeds, groups, matched = {}, {}, []
    for name, source in cache.items():
        if name == SIA:
            continue
        expired = source.get("failures") and now - (source.get("checked") or 0) >= DAY
        visible = (
            [] if expired else [row for row in source.get("rows", []) if now - row[2] <= 30 * DAY]
        )
        feeds[name] = {
            **source.get("meta", {}),
            "checked": source.get("checked"),
            "next": source["next"],
            "status": "Unavailable" if source.get("failures") else "Available",
            "latest": max((row[2] for row in visible), default=None),
            "matches": len(visible),
        }
        for row in visible:
            area, topic, stamp, words = row[:4]
            place, home = row[4:] if words is not None else (None, False)
            group = groups.setdefault(
                (area, topic, name == ALERTS, place, home),
                dict(
                    area=area,
                    topic=topic,
                    place=place,
                    residential=home,
                    sources=[],
                    latest=0,
                    count=0,
                ),
            )
            if name not in group["sources"]:
                group["sources"].append(name)
            group["latest"] = max(group["latest"], stamp)
            if words:
                if any(
                    group is g
                    and abs(stamp - t) < DAY
                    and (
                        words == other
                        or (
                            len(words & other) >= 5
                            and len(words & other) / len(words | other) >= 0.8
                        )
                    )
                    for g, t, other in matched
                ):
                    continue
                matched.append((group, stamp, words))
            group["count"] += 1
    return {
        "feeds": feeds,
        "groups": sorted(groups.values(), key=lambda g: -g["latest"]),
        "regions": sorted(PROVINCES),
    }


class Briefing:
    def __init__(self):
        self.cache = {}

    async def refresh(self, enabled, wolf, now):
        names = [*RSS, ALERTS] if enabled else []
        if wolf:
            names.append(SIA)
        values = await asyncio.gather(*(fetch(n, now, self.cache.get(n, {}), wolf) for n in names))
        self.cache = dict(zip(names, values, strict=True))
        output = {}
        if enabled:
            output["briefing"] = await asyncio.to_thread(summarise, self.cache, now)
        if wolf:
            v = self.cache[SIA]
            output["wolf"] = dict(
                place=wolf["place"],
                checked=v.get("checked"),
                next=v["next"],
                cells=v.get("rows", {}),
                status=v.get("reason")
                or (
                    "Unavailable"
                    if v.get("failures")
                    else "Available"
                    if v.get("rows")
                    else "No score data"
                ),
            )
        return output
