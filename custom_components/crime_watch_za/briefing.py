"""Optional in-memory context. Never create incidents from headlines, cities or scores."""

import asyncio
import hashlib
import json
import re
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime
from xml.etree import ElementTree as ET

import aiohttp

from .model import DAY, check, number
from .online import INVALID, PROVINCES, download

RSS = {
    "TimesLIVE": "https://www.timeslive.co.za/arc/outboundfeeds/rss/category/news/",
    "SAnews": "https://www.sanews.gov.za/rss.xml",
    "IOL": "https://iol.co.za/rss/iol/news/south-africa/",
}
ALERTS = "alerts.live"
SIA = "Community Wolf"
REGIONS = {
    "Eastern Cape": "oos kaap|gqeberha|east london|port elizabeth|mthatha",
    "Free State": "vrystaat|bloemfontein|welkom",
    "Gauteng": "johannesburg|joburg|pretoria|tshwane|soweto|ekurhuleni",
    "KwaZulu-Natal": "kwazulu natal|kzn|durban|ethekwini|pietermaritzburg",
    "Limpopo": "polokwane|tzaneen",
    "Mpumalanga": "mbombela|nelspruit|witbank|emalahleni",
    "Northern Cape": "noord kaap|kimberley|upington",
    "North West": "noordwes|rustenburg|mahikeng|potchefstroom",
    "Western Cape": "wes kaap|cape town|kaapstad|stellenbosch|paarl|table view|parklands|mitchells plain",
}
TOPICS = {
    "Housebreaking": "housebreakings?|house breaking|break ins? at|break ins|break in reported|break in in|residential break in|home break in|burglary|burglaries|huisbrake|huisbraak|inbrake|inbraak",
    "Hijacking": "hijack(?:ed|ing|ings|ers?)?|kapings?|gekaap",
    "Vehicle theft": "stolen (?:car|vehicle)s?|vehicle theft|motordiefstal|voertuigdiefstal",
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
    found = [
        name
        for name, aliases in REGIONS.items()
        if re.search(rf"\b(?:{clean(name)}|{aliases})\b", title)
    ]
    return found[0] if len(found) == 1 else "Unspecified"


def news(body, now):
    """Keep topic, coarse region, publication time and transient hashed matching tokens."""
    check(len(body) <= 1024 * 1024)
    text = body.decode("utf-8-sig")
    check(not re.search(r"<!DOCTYPE|<!ENTITY|\x00", text, re.I))
    root = ET.fromstring(text)
    check(root.tag == "rss" and root.find("channel") is not None)
    items = root.findall("channel/item")
    check(len(items) <= 250)
    rows = []
    for item in items:
        try:
            dt = parsedate_to_datetime(item.findtext("pubDate"))
            check(dt.tzinfo is not None and now - 7 * DAY <= dt.timestamp() <= now + 120)
            title = clean(item.findtext("title"))
            topic = next(
                (name for name, words in TOPICS.items() if re.search(rf"\b(?:{words})\b", title)),
                None,
            )
            if topic:
                tokens = frozenset(
                    hashlib.sha256(t.encode()).digest() for t in title.split() if len(t) > 2
                )
                rows.append((region(title), topic, int(dt.timestamp()), tokens))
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
            rows = cache["rows"] if body is None else await asyncio.to_thread(news, body, now)
        return dict(rows=rows, etag=tag, checked=now, next=now + interval)
    except FAILURES:
        failures = min(5, cache.get("failures", 0) + 1)
        stale = cache if name != SIA and now - cache.get("checked", 0) < DAY else {}
        return {
            **stale,
            "failures": failures,
            "next": now + min(DAY, interval * 2 ** (failures - 1)),
        }


def summarise(cache, now):
    """Group related headlines and keep the independent alert counts separate."""
    feeds, groups, matched = {}, {}, []
    for name, source in cache.items():
        if name == SIA:
            continue
        feeds[name] = {
            "checked": source.get("checked"),
            "next": source["next"],
            "status": "Unavailable" if source.get("failures") else "Available",
        }
        if source.get("failures") and now - source.get("checked", 0) >= DAY:
            continue
        for area, topic, stamp, words in source.get("rows", []):
            if now - stamp > (30 if name == ALERTS else 7) * DAY:
                continue
            group = groups.setdefault(
                (area, topic, name == ALERTS),
                dict(area=area, topic=topic, sources=[], latest=0, count=0),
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
            output["briefing"] = summarise(self.cache, now)
        if wolf:
            v = self.cache[SIA]
            output["wolf"] = dict(
                place=wolf["place"],
                checked=v.get("checked"),
                next=v["next"],
                cells=v.get("rows", {}),
                status="Unavailable" if v.get("failures") else "Available",
            )
        return output
