"""Private, optional discovery channels. No inbox credentials, links or article text."""

import asyncio
import json
import re
from datetime import UTC, datetime
from email.utils import formatdate
from xml.etree import ElementTree as ET

from .briefing import FAILURES, news
from .bulletins import centres
from .freshness import is_local
from .intelligence import DEFAULT_POLICY, KEYS, TOPICS
from .locality import aliases
from .model import DAY, SAST, check, quiet
from .online import download
from .syndication import OMIT, plain

GDELT = "https://api.gdeltproject.org/api/v2/doc/doc"
QUERY = '(housebreaking OR burglary OR "home invasion" OR robbery OR shooting OR murder OR kidnapping OR hijacking OR huisbraak OR huisroof) sourcecountry:southafrica'


def classify_lines(lines, now, substitutions):
    """Feed native RSS parser one independent, length-bounded title per line."""
    root = ET.Element("rss")
    ch = ET.SubElement(root, "channel")
    for line, published in lines[:100]:
        if not 8 <= len(line) <= 560 or OMIT.search(line):
            continue
        item = ET.SubElement(ch, "item")
        ET.SubElement(item, "title").text = re.sub(r"[\x00-\x1f]", " ", line)
        ET.SubElement(item, "pubDate").text = formatdate(published, usegmt=True)
    hits, robberies, serious = [], [], []
    news(
        ET.tostring(root), now, "Bulletin", None, hits, substitutions, "", robberies, serious, False
    )
    return [{**v, "topic": "Break-in"} for v in hits] + robberies + serious


def accept_mail(policy, event):
    return bool(
        policy.get("mail_entry")
        and event.get("initial") is True
        and event.get("entry_id") == policy["mail_entry"]
        and event.get("folder") == policy["mail_folder"]
        and str(event.get("sender", "")).strip().casefold() == policy["mail_sender"]
    )


def read_message(event, now, substitutions):
    try:
        stamp = event.get("date")
        if isinstance(stamp, str):
            stamp = datetime.fromisoformat(stamp)
        if not isinstance(stamp, datetime) or stamp.tzinfo is None:
            return []
        sent = int(stamp.timestamp())
        if not 0 <= now - sent <= DAY:
            return []
        body = plain(str(event.get("text") or "")[:16000])
        parts = [str(event.get("subject", ""))[:550], *re.split(r"[\n.!?]+", body)[:70]]
        return classify_lines(
            [(" ".join(line.split()), sent) for line in parts], now, substitutions
        )
    except FAILURES:
        return []


def parse_global(body, now, substitutions):
    raw = json.loads(body)
    articles = raw["articles"]
    check(type(articles) is list and len(articles) <= 100)
    lines = []
    for row in articles:
        try:
            t = int(
                datetime.strptime(row["seendate"], "%Y%m%dT%H%M%SZ").replace(tzinfo=UTC).timestamp()
            )
            if isinstance(row["title"], str) and 0 <= now - t <= 2 * DAY:
                lines.append((row["title"], t))
        except FAILURES:
            continue
    return classify_lines(lines, now, substitutions)


async def refresh_discovery(state, settings, now, event=None):
    """Discovery results never enter public maps, report counts or the shared dashboard."""
    policy = {**DEFAULT_POLICY, **state.get("policy", {})}
    old = state.get("discovery", {})
    subs = aliases(settings.get("aliases", ""))
    output = {}
    notices = []
    for key, enabled in (("search", policy["gdelt"]), ("mail", policy["mail_entry"])):
        if not enabled:
            continue
        src = dict(old.get(key, {}))
        matches = []
        if key == "search" and now >= src.get("next", 0):
            try:
                body, _ = await download(
                    GDELT,
                    None,
                    params={
                        "query": QUERY,
                        "mode": "artlist",
                        "format": "json",
                        "timespan": "24h",
                        "maxrecords": 100,
                        "sort": "datedesc",
                    },
                )
                matches = await asyncio.to_thread(parse_global, body, now, subs)
                src.update(checked=now, next=now + 3600, status="Available", failures=0)
            except FAILURES as error:
                failure = min(6, src.get("failures", 0) + 1)
                src.update(
                    status="Unavailable",
                    failures=failure,
                    next=now + max(getattr(error, "delay", 0), min(DAY, 3600 * 2**failure)),
                )
        if key == "mail" and event and accept_mail(policy, event):
            matches = await asyncio.to_thread(read_message, event, now, subs)
            src.update(checked=now, status="Message checked")
        rows = [r for r in src.get("rows", []) if now - r["published"] < 30 * DAY]
        known = {(r["topic"], r["place"], r["area"], r["published"] // 3600) for r in rows}
        for row in matches:
            identity = (row["topic"], row["place"], row["area"], row["published"] // 3600)
            if identity in known or row.get("follow_up"):
                continue
            known.add(identity)
            rows.append(
                dict(
                    topic=row["topic"],
                    place=row["place"],
                    area=row["area"],
                    published=row["published"],
                    found=now,
                )
            )
            if key == "mail" and policy["mail_alerts"] and now - row["published"] <= 21600:
                topics = set(policy["fixed"]) | {
                    k for k in ("breakins", "robberies") if state.get("news_options", {}).get(k)
                }
                topic = KEYS.get(row["topic"])
                local = datetime.fromtimestamp(now, SAST)
                if (
                    (
                        topic in topics
                        or (topic in ("armedRobbery", "homeRobbery") and "robberies" in topics)
                    )
                    and settings["alerts"]
                    and state["areas"][0]["alerts"]
                    and not quiet(state["areas"][0], local)
                    and await asyncio.to_thread(is_local, row, state.get("monitoring"))
                ):
                    if now - src.get("last", 0) >= 3600:
                        notices.append(
                            (
                                "bulletin",
                                f"Unverified email bulletin · {TOPICS[topic]} mention. Occurrence time unknown.",
                                {},
                            )
                        )
                        src["last"] = now
        src["rows"] = sorted(rows, key=lambda r: -r["published"])[:120]
        if rows:
            await asyncio.to_thread(centres)
        output[key] = src
    if output:
        state["discovery"] = output
    else:
        state.pop("discovery", None)
    return notices


def private_view(state):
    out = {}
    for name, src in state.get("discovery", {}).items():
        rows = []
        for row in src.get("rows", []):
            pt = centres().get((row["place"], row["area"]))
            rows.append({**row, "centre": dict(lat=pt[0], lon=pt[1]) if pt else None})
        out[name] = {**src, "rows": rows}
    return out
