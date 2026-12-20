"""Optional news and regional context. Never create incidents from headlines, cities or scores."""

import asyncio
import hashlib
import html
import json
import re
from datetime import UTC, date, datetime
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

import aiohttp

from .bulletins import (
    BLUE,
    CRIME,
    KNIGHT,
    MAX_PAGES,
    centres,
    extract,
    is_break,
)
from .freshness import assemble, cadence
from .intelligence import KEYS
from .locality import aliases, expand, locate, residential
from .model import DAY, SAST, check, number
from .online import INVALID, PROVINCES, ProviderAccessError, download
from .syndication import ENCODED, OMIT, ROBBERY, digest_entries, passage, plain, robbery_mention

XML = ("application/rss+xml", "application/xml", "text/xml")
PROVINCIAL = {
    "IOL " + p: "https://iol.co.za/rss/iol/news/south-africa/" + p.lower().replace(" ", "-") + "/"
    for p in sorted(PROVINCES)
}
RSS = {
    CRIME: "https://www.accidents.co.za/category/crime/feed/",
    "Cape Town News": "https://ctnews.co.za/category/crime-safety/feed/",
    **PROVINCIAL,
    "NovaNews Crime": "https://novanews.co.za/tag/crime/feed/",
    "PE Express Crime": "https://novanews.co.za/peexpress/tag/crime/feed/",
    "Cape Towner": "https://capetowner.co.za/rss/",
    "Smile FM": "https://smilefm.co.za/feed/",
    "DFA": "https://dfa.co.za/rss/",
    "Rising Sun": "https://risingsunnewspapers.co.za/feed/",
    "Southern Courier": "https://www.citizen.co.za/southern-courier/feed/",
    "Ridge Times": "https://www.citizen.co.za/ridge-times/feed/",
    "Middelburg Observer": "https://www.citizen.co.za/middelburg-observer/feed/",
    "Potchefstroom Herald": "https://www.citizen.co.za/potchefstroom-herald/feed/",
    "Sedibeng Ster": "https://www.citizen.co.za/sedibeng-ster/feed/",
    "Highway Mail": "https://www.citizen.co.za/highway-mail/feed/",
    "Daily News": "https://dailynews.co.za/rss/",
    "The Mercury": "https://themercury.co.za/rss/",
    "The Post": "https://thepost.co.za/rss/",
    "Pretoria News": "https://pretorianews.co.za/rss/",
    "Southern Mail": "https://southernmail.co.za/rss/",
    "False Bay Echo": "https://falsebayecho.co.za/rss/",
    "Weskus Nuus": "https://novanews.co.za/weskusnuus/feed/",
    "St Francis Today": "https://stfrancistoday.com/feed/",
    "Marshall Security": "https://marshallsecurity.co.za/feed/",
    "Northglen News": "https://www.citizen.co.za/north-glen-news/feed/",
    "Bloemfontein Courant": "https://www.bloemfonteincourant.co.za/feed/",
    "Limpopo Chronicle": "https://www.limpopochronicle.co.za/feed/",
    "Taung Daily News": "https://taungdailynews.com/feed/",
    "The Witness": "https://witness.co.za/feed/",
    "People's Post": "https://novanews.co.za/peoplespost/feed/",
    "PE Express": "https://novanews.co.za/peexpress/feed/",
    "NoordkaapBulletin": "https://novanews.co.za/noordkaapbulletin/feed/",
    "Northern News": "https://northernnews.co.za/rss/",
    "Atlantic Sun": "https://atlanticsun.co.za/rss/",
    "Athlone News": "https://athlonenews.co.za/rss/",
    "Plainsman": "https://plainsman.co.za/rss/",
    "Constantiaberg Bulletin": "https://constantiabergbulletin.co.za/rss/",
    "The Star": "https://thestar.co.za/rss/",
    "Cape Argus": "https://capeargus.co.za/rss/",
    "Cape Times": "https://capetimes.co.za/rss/",
    "Weekend Argus": "https://weekendargus.co.za/rss/",
    "Daily Voice": "https://dailyvoice.co.za/rss/",
    "eNCA": "https://www.enca.com/rss.xml",
    "Rekord": "https://www.citizen.co.za/rekord/feed/",
    "Lowvelder": "https://www.citizen.co.za/lowvelder/feed/",
    "Zululand Observer": "https://www.citizen.co.za/zululand-observer/feed/",
    BLUE: "https://bluesecurity.co.za/feed/",
    KNIGHT: "https://knightsecurity.co.za/crime-reports",
    "Accidents.co.za Robbery": "https://www.accidents.co.za/category/crime/robbery/feed/",
    "Accidents.co.za Assault": "https://www.accidents.co.za/category/crime/assault/feed/",
    "Accidents.co.za Murder": "https://www.accidents.co.za/category/crime/murder/feed/",
    "Fidelity Services Group": "https://fidelity-services.com/feed/",
    "Cape Town ETC News": "https://www.capetownetc.com/news/feed/",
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
CUSTOM = "Authorised RSS"
ARCHIVES = (
    CRIME,
    "The Citizen",
    "Cape Town ETC News",
    "Cape Town News",
    BLUE,
    "Rekord",
    "Zululand Observer",
    "Marshall Security",
    "Northglen News",
    "Bloemfontein Courant",
    "Limpopo Chronicle",
    "Taung Daily News",
    "TygerBurger",
    "The Witness",
    "Sedibeng Ster",
    "St Francis Today",
    "NovaNews Crime",
    "Smile FM",
    "PE Express Crime",
)
# Used only to order history requests. No province is appended to a publisher URL.
PROVINCE_ARCHIVES = {
    "Eastern Cape": ("St Francis Today", "PE Express Crime"),
    "Free State": ("Bloemfontein Courant",),
    "Gauteng": ("Rekord", "Sedibeng Ster"),
    "KwaZulu-Natal": (
        BLUE,
        "Marshall Security",
        "Northglen News",
        "Zululand Observer",
        "The Witness",
    ),
    "Limpopo": ("Limpopo Chronicle",),
    "North West": ("Taung Daily News",),
    "Western Cape": (
        "TygerBurger",
        "Cape Town News",
        "Cape Town ETC News",
        "Smile FM",
    ),
}
PARSER_VERSION = 7
HISTORY_BATCH = 4
PAGE_LIMITS = {
    "NovaNews Crime": 24,
    "Cape Town ETC News": 45,
    "Rekord": 20,
    "TygerBurger": 65,
    "The Witness": 55,
}
QUERY = {KNIGHT: {"format": "feed", "type": "rss"}}
ALERTS = "alerts.live"
SIA = "Community Wolf"
TOPICS = {
    "Hijacking": "hijack(?:ed|ing|ings|ers?)?|(?:motor|voertuig)?kapings?|gekaap|carjack(?:ed|ing|ings)|(?:motorist|driver) (?:was )?ordered out of (?:a |the |his |her )?(?:car|vehicle) at gunpoint",
    "Vehicle theft": "stolen (?:car|vehicle)s?|vehicle theft|motordiefstal|voertuigdiefstal",
    **ROBBERY,
    "Theft from vehicles": "theft from (?:a |motor )?vehicles?|car breakins?|diefstal uit (?:n )?(?:motor|voertuig)",
    "Assault": "assault(?:ed|s)?|aanranding|aangerand",
    "Fraud and scams": "fraud|scams?|bedrog|swendelary",
    "Shooting": "shootings?|shot dead|skietery|doodgeskiet|gewond in skietaanval|shot and wounded|opened fire|gunfire|skietvoorval|skietaanval|losgebrand",
    "Murder": "murders?|murdered|moord|moorde|vermoor|doodgesteek|stabbed to death",
    "Kidnapping": "kidnapp(?:ed|ings?)|ontvoerings?|ontvoer|abduct(?:ed|ion|ions)",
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
    return headline(OMIT.split(re.sub(r"<[^>]{0,1500}>", " ", snippet)[:500], maxsplit=1)[0])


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


FOLLOW_UP = re.compile(
    r"\b(?:sentenc(?:e|ed|ing)|convicted|bail|court appearance|trial|appears? in court|years? ago|last (?:month|year)|verlede (?:jaar|maand)|hofverskyning|gevonnis|borgtog|skuldig bevind|anniversary|arrested for|arrested in connection with|in hegtenis geneem|cold case|acquitted|last week|verlede week|the day before yesterday|eergister|(?:[2-9]|\d{2,}|two|three|four|five|six|seven|several|a few) days ago|(?:[2-9]|\d{2,}|twee|drie|vier|vyf|ses|sewe) dae gelede|(?:weeks?|months?) ago|(?:weke|maande) gelede)\b"
)
NEGATED = re.compile(
    r"\b(?:no|false|fake|geen|vals|hoax|denies|ontken|simulated|mock|drill|attempted|poging tot)\b.{0,24}\b(?:murder|moord|kidnapping|ontvoering|shooting|skietery|hijacking|kaping|robbery)\b"
)


def classify(title, summary, stamp):
    # Do not store the headline, outlet URL or names in the local archive.
    text = title + " " + summary
    old = bool(FOLLOW_UP.search(text))
    dated = re.search(r"\b(?:on|op) (\d{1,2}) ([a-z]+) (20\d{2})\b", text)
    if dated:
        from .bulletins import MONTHS

        try:
            af = "januarie februarie maart april mei junie julie augustus september oktober november desember".split()
            months = af if dated[2] in af else MONTHS
            day = datetime(int(dated[3]), months.index(dated[2]) + 1, int(dated[1]), tzinfo=SAST)
            old |= (datetime.fromtimestamp(stamp, SAST).date() - day.date()).days > 1
        except ValueError:
            pass
    words = sorted(
        set(title.split())
        - {
            "breaking",
            "update",
            "watch",
            "video",
            "latest",
            "photos",
            "the",
            "a",
            "an",
            "in",
            "on",
            "of",
            "and",
            "die",
            "en",
        }
    )
    key = hashlib.sha256(" ".join(words).encode()).hexdigest()
    return {"follow_up": old, "story": key}


def segments(item, source, title):
    """Split only clearly structured bulletins. Each line must stand alone."""
    if source == KNIGHT or not re.search(
        r"\b(?:bulletin|crime report|incident summary|crime roundup|incident report|voorvalle|crime digest|incidents)\b",
        title,
    ):
        return []
    for tag in (ENCODED, "description"):
        parts = plain(item.findtext(tag)).splitlines()[:80]
        lines = [
            v.strip()
            for v in parts
            if 10 <= len(v.strip()) <= 560
            and re.match(r"^\s*(?:[-•*]|\d{1,2}[.)] |\d{1,2}:\d{2}\b|\d{4}-\d\d-\d\d\b)", v)
        ]
        if len(lines) >= 2:
            return lines[:40]
    return []


def news(
    body,
    now,
    source="",
    meta=None,
    matches=None,
    substitutions=None,
    monitored="",
    robberies=None,
    serious=None,
    split=True,
):
    """Keep topic, coarse region, publication time and transient hashed matching tokens."""
    check(len(body) <= 1024 * 1024)
    text = body.decode("utf-8-sig")
    check(not re.search(r"<!DOCTYPE|<!ENTITY|\x00", text, re.I))
    root = ET.fromstring(text)
    check(root.tag == "rss" and root.find("channel") is not None)
    area_pattern = (
        re.compile(
            r"(?<!\w)" + re.escape(monitored) + r"(?!\w)(?:\s+(college|school|hospital|estate)\b)?",
            re.I,
        )
        if monitored
        else None
    )
    items = root.findall("channel/item")
    check(len(items) <= 250)
    if meta is not None:
        meta.update(items=len(items), published=latest_publication(items, now))
        ttl = (root.findtext("channel/ttl") or "").strip()
        if re.fullmatch(r"[0-9]{1,6}", ttl) and int(ttl):
            meta["ttl"] = int(ttl) * 60
    rows = []
    rejected_dates = 0
    excluded_terms = 0
    for item in items:
        try:
            dt = parsedate_to_datetime(item.findtext("pubDate"))
            check(dt.tzinfo is not None and 0 < dt.timestamp() <= now + 120)
            if meta is not None and source in ARCHIVES:
                meta["oldest"] = min(meta.get("oldest", dt.timestamp()), int(dt.timestamp()))
            check(now - 30 * DAY <= dt.timestamp())
            raw = html.unescape(item.findtext("title") or "")
            title = expand(headline(raw), substitutions)
            check(title)
            summary = expand(feed_summary(item), substitutions)
            if meta is not None:
                meta["recent"] = meta.get("recent", 0) + 1
                if area_pattern:
                    fields = " ".join(
                        (
                            title,
                            summary,
                            plain(item.findtext("description")),
                            plain(item.findtext(ENCODED)),
                        )
                    )
                    match = area_pattern.search(fields)
                    if match:
                        meta["area_items"] = meta.get("area_items", 0) + 1
                        if any(m[1] for m in area_pattern.finditer(fields)):
                            meta["institution"] = meta.get("institution", 0) + 1
            if split and (lines := segments(item, source, title)):
                channel = ET.Element("channel")
                for line in lines:
                    part = ET.SubElement(channel, "item")
                    ET.SubElement(part, "pubDate").text = item.findtext("pubDate")
                    ET.SubElement(part, "title").text = line
                rows.extend(
                    news(
                        b"<rss>" + ET.tostring(channel) + b"</rss>",
                        now,
                        source,
                        None,
                        matches,
                        substitutions,
                        monitored,
                        robberies,
                        serious,
                        False,
                    )
                )
                continue
            if source == KNIGHT and title.startswith("kss incidents"):
                for hit in digest_entries(item, int(dt.timestamp()), now):
                    if matches is not None:
                        matches.append(hit)
                    rows.append(
                        (
                            hit["area"],
                            "Housebreaking",
                            hit["published"],
                            frozenset({hit["key"]}),
                            hit["place"],
                            hit["residential"],
                        )
                    )
                continue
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
            info = classify(title, summary, int(dt.timestamp()))
            # An ISO date heading in a structured bulletin is evidence of a day only.
            if not split and (prefix := re.match(r"^(\d{4}-\d\d-\d\d)\b", raw.strip())):
                day = date.fromisoformat(prefix[1])
                check(0 <= (dt.astimezone(SAST).date() - day).days < 30)
                info["reported_day"] = day.isoformat()
                info["follow_up"] |= (dt.astimezone(SAST).date() - day).days > 1
            if topic in KEYS and NEGATED.search(title + " " + summary):
                excluded_terms += 1
                continue
            hit = None
            if is_break(title + " " + summary):
                topic = "Housebreaking"
                hit = extract(source, title, summary, int(dt.timestamp()))
            if not hit:
                hit = passage(
                    item, title, summary, int(dt.timestamp()), source, substitutions, headline
                )
            if hit:
                topic = "Housebreaking"
                if matches is not None:
                    hit.update(info)
                    matches.append(hit)
            robbery = None
            if not hit and topic != "Housebreaking":
                robbery = robbery_mention(item, title, summary, source, substitutions, headline)
                if robbery:
                    kind, region_name, town = robbery
                    if robberies is not None:
                        robberies.append(
                            dict(
                                key=hashlib.sha256(title.encode()).hexdigest(),
                                area=region_name,
                                place=town,
                                topic=kind,
                                **info,
                                source=source,
                                published=int(dt.timestamp()),
                            )
                        )
                    if not topic or topic in ROBBERY:
                        topic = kind
            if topic:
                area, place = locate(title + " " + summary, source)
                if hit:
                    area, place = hit["area"], hit["place"]
                elif topic in ROBBERY:
                    if robbery:
                        area, place = robbery[1:]
                    else:
                        place = None
                home = topic == "Housebreaking" and residential(title + " " + summary)
                if hit:
                    home = hit["residential"]
                if serious is not None and topic in KEYS and topic not in ROBBERY and place:
                    # Require the named place and topic together, not unrelated paragraphs.
                    if any(
                        locate(field, source) == (area, place)
                        and re.search(rf"\b(?:{TOPICS[topic]})\b", field)
                        for field in (title, summary)
                    ):
                        serious.append(
                            dict(
                                topic=topic,
                                place=place,
                                area=area,
                                published=int(dt.timestamp()),
                                source=source,
                                key=hashlib.sha256(title.encode()).hexdigest(),
                                **info,
                            )
                        )
                tokens = frozenset(
                    hashlib.sha256(t.encode()).digest()
                    for t in title.split()
                    if len(t) > 2
                    and t not in {"breaking", "watch", "latest", "update", "video", "photos"}
                )
                rows.append((area, topic, int(dt.timestamp()), tokens, place, home))
        except (*INVALID, IndexError):
            rejected_dates += 1
            continue
    if meta is not None:
        if rejected_dates:
            meta["invalid"] = rejected_dates
        if excluded_terms:
            meta["negated"] = excluded_terms
        if len(rows) > len(set(rows)):
            meta["duplicates"] = len(rows) - len(set(rows))
        if len(items) > len(rows):
            meta["excluded"] = len(items) - len(rows)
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


async def fetch(name, now, cache, wolf, url="", substitutions=None, monitored=""):
    if now < cache.get("next", 0):
        return cache
    interval = DAY if name == SIA else 3600
    try:
        hits = []
        serious = []
        robberies = []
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
                url or RSS[name],
                etag,
                types=XML,
                **({"params": QUERY[name]} if name in QUERY else {}),
            )
            if body is None:
                rows, hits = cache["rows"], cache.get("hits", [])
                robberies = cache.get("robberies", [])
                serious = cache.get("serious", [])
            else:
                meta = {}
                rows = await asyncio.to_thread(
                    news, body, now, name, meta, hits, substitutions, monitored, robberies, serious
                )
        return dict(
            rows=rows,
            hits=hits,
            serious=serious,
            robberies=robberies,
            etag=tag,
            checked=now,
            next=now + interval,
            meta=meta,
        )
    except ProviderAccessError as exc:
        return dict(
            next=now + max(DAY, getattr(exc, "delay", 0)),
            failures=cache.get("failures", 0) + 1,
            reason=str(exc),
            checked=cache.get("checked"),
        )
    except FAILURES:
        return unavailable(cache, name, now, interval)


def unavailable(cache, name, now, interval):
    failures = cache.get("failures", 0) + 1
    stale = cache if name != SIA and now - (cache.get("checked") or 0) < DAY else {}
    return {
        **stale,
        "checked": cache.get("checked"),
        "failures": failures,
        "next": now
        + max(cache.get("meta", {}).get("ttl", 0), min(DAY, interval * 2 ** min(5, failures - 1))),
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
        followups = {
            (h["topic"], h["area"], h["place"], h["published"])
            for h in source.get("serious", [])
            if h.get("follow_up")
        }
        for row in visible:
            area, topic, stamp, words = row[:4]
            place, home = row[4:] if words is not None else (None, False)
            point = centres().get((place, area)) if place else None
            group = groups.setdefault(
                (area, topic, name == ALERTS, place, home),
                dict(
                    area=area,
                    topic=topic,
                    place=place,
                    centre=dict(zip(("lat", "lon"), point, strict=True)) if point else None,
                    residential=home,
                    sources=[],
                    latest=0,
                    count=0,
                ),
            )
            if name not in group["sources"]:
                group["sources"].append(name)
            if (topic, area, place, stamp) in followups:
                group["follow_up"] = True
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


async def backfill(
    scan, now, first, source=CRIME, substitutions=None, monitored="", robberies=None
):
    """One extra public RSS page per minute at most. Never block the latest page on history."""
    if not first.get("checked") or first.get("failures"):
        return scan, []
    if not scan or now >= scan.get("restart", float("inf")):
        return dict(page=1, status="Scanning", next=now + 60, started=now), []
    if scan["status"] != "Scanning" or now < scan["next"] or first["checked"] == now:
        return scan, []
    return await read_history_page(scan, now, source, substitutions, monitored, robberies)


async def read_history_page(
    scan, now, source=CRIME, substitutions=None, monitored="", robberies=None, serious=None
):
    """Only numbered pages on the allowlisted feeds are eligible."""
    check(source in ARCHIVES and 1 <= scan["page"] < PAGE_LIMITS.get(source, MAX_PAGES))
    page = scan["page"] + 1
    try:
        body, _ = await download(RSS[source], None, types=XML, params={"paged": page})
        meta, matches = {}, []
        await asyncio.to_thread(
            news, body, now, source, meta, matches, substitutions, monitored, robberies, serious
        )
        oldest = meta.get("oldest")
        if not meta["items"]:
            status = "End of feed"
        elif oldest and oldest < now - 30 * DAY:
            status = "Window reached"
        elif not oldest or oldest >= scan.get("oldest", now + 121):
            status = "Partial"
        elif page >= PAGE_LIMITS.get(source, MAX_PAGES):
            status = "Page limit"
        else:
            status = "Scanning"
        result = dict(
            page=page,
            status=status,
            next=now + 60,
            oldest=oldest,
            institution=scan.get("institution", 0) + meta.get("institution", 0),
            recent=scan.get("recent", 0) + meta.get("recent", 0),
            area_items=scan.get("area_items", 0) + meta.get("area_items", 0),
            started=scan["started"],
        )
        if status != "Scanning":
            result["restart"] = now + 7 * DAY
        return result, matches
    except ProviderAccessError as error:
        return {
            **scan,
            "status": "Partial",
            "restart": now + max(DAY, getattr(error, "delay", 0)),
        }, []
    except FAILURES:
        failures = scan.get("failures", 0) + 1
        if failures >= 3:
            return {**scan, "failures": 0, "status": "Partial", "restart": now + DAY}, []
        return {**scan, "failures": failures, "next": now + 3600 * failures}, []


def coverage(feeds, scans):
    """Counts of qualifying feed entries read. Not unique articles or crimes."""
    inputs = [v for k, v in feeds.items() if k != ALERTS and v["status"] == "Available"] + list(
        scans.values()
    )
    return dict(
        institution=sum(v.get("institution", 0) for v in inputs),
        entries=sum(v.get("recent", 0) for v in inputs),
        area_items=sum(v.get("area_items", 0) for v in inputs),
        completed=sum(s.get("status") == "Window reached" for s in scans.values()),
        archives=len(scans),
    )


class Briefing:
    def __init__(self):
        self.cache = {}
        self.memory = {}
        self.config = None
        self.area_name = ""

    async def refresh(self, enabled, wolf, now, state=None, settings=None, manual=False, home=None):
        if state is None:
            state = self.memory
        disabled = set(state.get("news_options", {}).get("disabled", []))
        names = [n for n in (*RSS, ALERTS) if n not in disabled] if enabled else []
        settings = settings or {}
        url = settings.get("rss_url", "")
        substitutions = aliases(settings.get("aliases", ""))
        monitored = state.get("monitoring", {}).get("name", "")
        config = (url, substitutions)
        # Never carry over counts from a different area, or bypass the hourly schedule.
        if self.area_name != monitored:
            for key, item in self.cache.items():
                if key in RSS or key == CUSTOM:
                    meta = {
                        k: v
                        for k, v in item.get("meta", {}).items()
                        if k not in {"area_items", "institution"}
                    }
                    self.cache[key] = {**item, "meta": meta, "etag": None}
            self.area_name = monitored
        if self.config != config:
            self.cache = {k: v for k, v in self.cache.items() if k not in RSS and k != CUSTOM}
            self.config = config
        if enabled and url and url not in RSS.values():
            if CUSTOM not in disabled:
                names.append(CUSTOM)
        if wolf:
            names.append(SIA)
        regional = (
            *PROVINCE_ARCHIVES.get(state.get("monitoring", {}).get("province"), ()),
            "IOL " + state.get("monitoring", {}).get("province", ""),
        )
        adaptive = state.get("policy", {}).get("adaptive", False)
        if manual:
            for name, item in list(self.cache.items()):
                if (
                    name in names
                    and name != SIA
                    and not item.get("failures")
                    and now - (item.get("checked") or 0)
                    >= max(900, item.get("meta", {}).get("ttl", 0))
                ):
                    self.cache[name] = {**item, "next": now}
        # Keep each publisher's concurrency bounded even when HA starts cold.
        limits = {}

        async def read(name):
            address = url if name == CUSTOM else RSS.get(name, "")
            host = urlsplit(address).hostname or name
            limit = limits.setdefault(host, asyncio.Semaphore(2))
            try:
                async with asyncio.timeout(24), limit:
                    return await fetch(
                        name,
                        now,
                        self.cache.get(name, {}),
                        wolf,
                        url if name == CUSTOM else "",
                        substitutions,
                        monitored,
                    )
            except TimeoutError:
                return unavailable(self.cache.get(name, {}), name, now, 3600)

        values = await asyncio.gather(*(read(n) for n in names))
        self.cache = dict(zip(names, values, strict=True))
        publishers = [n for n in names if n not in (ALERTS, SIA)]
        for name in publishers:
            item = self.cache[name]
            if not item.get("failures") and item.get("checked") == now:
                item["next"] = now + cadence(name, item, now, regional, adaptive)
        output = {}
        if enabled:
            digest = output["briefing"] = await asyncio.to_thread(summarise, self.cache, now)
            previous = state.get("news_window", {})
            fingerprint = (
                hashlib.sha256(repr(config).encode()).hexdigest() if url or substitutions else ""
            )
            if previous.get("config", "") != fingerprint:
                previous = {}
            # Reclassifying already published stories must not generate alerts.
            if previous.get("parser") != PARSER_VERSION:
                state.pop("household", None)
                state.pop("news_delivery", None)
            # Drop disabled feeds immediately, including retained mentions.
            scans = (
                {k: v for k, v in previous.get("scans", {}).items() if k in ARCHIVES and k in names}
                if previous.get("parser") == PARSER_VERSION
                and previous.get("area_name") == monitored
                else {}
            )
            incoming = []
            robberies = []
            serious = []
            # One archive page per host, at most four hosts each minute.
            pace = state.get("news_options", {}).get("pace", "gentle")
            interval, limit = {"gentle": (120, 1), "fast": (60, HISTORY_BATCH), "paused": (120, 0)}[
                pace
            ]
            paged = previous.get("paged", now)
            due = []
            hosts = set()
            # Alternate a regional turn and a nationwide turn. Oldest due first in
            # each pool, so no provider starves and there is no extra polling.
            regional = PROVINCE_ARCHIVES.get(state.get("monitoring", {}).get("province"), ())
            prefer = previous.get("regional_turn", True)
            queue = sorted(
                ARCHIVES,
                key=lambda n: (prefer and n not in regional, scans.get(n, {}).get("next", 0)),
            )
            for name in queue:
                if name not in names:
                    continue
                old = scans.get(name, {})
                first = self.cache[name]
                if not old or now >= old.get("restart", float("inf")):
                    scans[name], _ = await backfill(old, now, first, name, substitutions, monitored)
                    continue
                host = urlsplit(RSS[name]).hostname
                if (
                    now - paged < interval
                    or len(due) >= limit
                    or host in hosts
                    or old.get("status") != "Scanning"
                    or now < old["next"]
                    or first.get("failures")
                    or not first.get("checked")
                    or first["checked"] == now
                ):
                    continue
                hosts.add(host)
                due.append(name)

            async def older(name):
                extra = []
                additional = []
                scan, hits = await read_history_page(
                    scans[name], now, name, substitutions, monitored, extra, additional
                )
                return name, scan, hits, extra, additional

            if due:
                paged = now
                prefer = not prefer
                for name, scan, hits, extra, additional in await asyncio.gather(
                    *(older(name) for name in due)
                ):
                    scans[name] = scan
                    incoming.extend(hits)
                    robberies.extend(extra)
                    serious.extend(additional)
            scan = scans.get(CRIME, {})
            windows = await asyncio.to_thread(
                assemble,
                digest,
                previous,
                self.cache,
                publishers,
                state.get("monitoring") or home,
                now,
                (incoming, robberies, serious),
            )
            state["news_window"] = {
                **windows,
                "scan": scan,
                "scans": scans,
                "parser": PARSER_VERSION,
                "regional_turn": prefer,
                "area_name": monitored,
                "config": fingerprint,
                "paged": paged,
            }
            digest["scan"] = scan
            digest["scans"] = scans
            digest["review"] = coverage(digest["feeds"], scans)
            digest["eligible"] = min(
                (
                    s["checked"] + max(900, s.get("meta", {}).get("ttl", 0))
                    for k, s in self.cache.items()
                    if k != SIA and s.get("checked") and not s.get("failures")
                ),
                default=None,
            )
        else:
            state.pop("news_window", None)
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
