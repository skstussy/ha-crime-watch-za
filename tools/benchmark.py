"""One opt-in, read-only check. Print only aggregate counts and public source metadata."""

import asyncio
import json
import time
from datetime import datetime, timedelta
from urllib.parse import urlsplit

from custom_components.crime_watch_za.briefing import (
    ALERTS,
    PAGE_LIMITS,
    RSS,
    Briefing,
    coverage,
    read_history_page,
)
from custom_components.crime_watch_za.bulletins import MAX_PAGES, display, update_window
from custom_components.crime_watch_za.model import DAY, SAST, distance
from custom_components.crime_watch_za.online import FORGE, add_online, update_online


async def benchmark(now):
    state = {}
    provider = Briefing()
    _, context = await asyncio.gather(
        update_online(state, dict(forge=True, watch_url=""), now),
        provider.refresh(True, None, now),
    )
    # Advance only the page schedule while keeping the publication cutoff fixed.
    hosts = {}
    for name in context["briefing"]["scans"]:
        hosts.setdefault(urlsplit(RSS[name]).hostname, []).append(name)

    async def archive(sources):
        rows = []
        for source in sources:
            scan = context["briefing"]["scans"][source]
            for _ in range(PAGE_LIMITS.get(source, MAX_PAGES) - 1):
                if scan.get("status") != "Scanning" or scan.get("failures"):
                    break
                await asyncio.sleep(1)
                scan, incoming = await read_history_page(scan, now, source)
                rows.extend(incoming)
            context["briefing"]["scans"][source] = scan
        return rows

    window = provider.memory["news_window"]
    for incoming in await asyncio.gather(*(archive(group) for group in hosts.values())):
        window["rows"] = update_window(window["rows"], incoming, now)
    context["briefing"]["breakins"] = display(window["rows"])
    data = dict(reports=[], feed={}, sensor={}, metrics={})
    add_online(data, state, now)
    forge = data["online"][FORGE]
    today = datetime.fromtimestamp(now, SAST).date()
    start = (today - timedelta(days=29)).isoformat()
    dated = forge.get("dated", [])
    digest = context["briefing"]
    sources = digest["feeds"]
    groups = [g for g in digest["groups"] if ALERTS not in g["sources"]]
    local = [g for g in groups if g["place"] in ("Parklands", "Parklands North")]
    hits = digest["breakins"]
    nearby_news = [
        h
        for h in hits
        if h["area"] == "Western Cape" and h["place"] in ("Parklands", "Parklands North")
    ]
    parklands = {"lat": -33.8144, "lon": 18.5025}
    nearby = [
        r
        for r in data["reports"] + dated
        if distance(parklands, r) <= 5 and r["uncertainty_m"] <= 5000
    ]
    return dict(
        parklands_forge_5km_last_30_days=sum(
            r["time"] > now - 30 * DAY if "time" in r else r["date"] >= start for r in nearby
        )
        if forge["checked"]
        else None,
        day_sast=today.isoformat(),
        sources={
            k: dict(status=v["status"], items=v.get("items"), matches=v["matches"])
            for k, v in sources.items()
        },
        front_page_items=sum(v.get("items", 0) for v in sources.values()),
        available_rss=sum(
            name != ALERTS and v["status"] == "Available" for name, v in sources.items()
        ),
        topics_after_dedup=sum(g["count"] for g in groups),
        place_mentions=sum(g["count"] for g in groups if g["place"]),
        review=coverage(sources, digest["scans"]),
        public_places=[(h["place"], h["area"], h["reported_day"], h["sources"]) for h in hits],
        parklands_title_description_or_body_items=sum(
            s.get("parklands_items", 0) for s in sources.values()
        )
        + sum(scan.get("parklands_items", 0) for scan in digest["scans"].values()),
        parklands_mentions=sum(g["count"] for g in local),
        parklands_break_in_mentions=len(nearby_news),
        named_break_in_mentions=len(hits),
        archive=digest["scans"],
        explicit_days=sum(bool(h["reported_day"]) for h in hits),
        monte_vista_mentions=sum(h["place"] == "Monte Vista" for h in hits),
        meyersdal_mentions=sum(h["place"] == "Meyersdal" for h in hits),
        table_view_mentions=sum(g["count"] for g in groups if g["place"] == "Table View"),
        parklands_possible_residential=sum(h["residential"] for h in nearby_news),
        forge_status=forge["status"],
        timed=forge["count"],
        dated=len(dated),
        timed_last_30_days=sum(r["time"] > now - 30 * DAY for r in data["reports"]),
        dated_last_30_calendar_days=sum(r["date"] >= start for r in dated),
        provinces=len({r["province"] for r in data["reports"] + dated}),
        note="RSS snapshots plus bounded crime feed history. Missing matches do not measure the true number of burglaries.",
    )


if __name__ == "__main__":
    print(json.dumps(asyncio.run(benchmark(int(time.time()))), indent=2))
