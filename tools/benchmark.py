"""One opt-in, read-only check. Print only aggregate counts and public source metadata."""

import argparse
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
from custom_components.crime_watch_za.config_flow import public_place
from custom_components.crime_watch_za.model import DAY, SAST, distance
from custom_components.crime_watch_za.online import FORGE, add_online, update_online


def local_mentions(hits, centre, radius, start, today):
    """Separate exact matches and other public place centres like the dashboard."""
    if not centre:
        return dict.fromkeys(
            (
                "area_break_in_mentions",
                "other_nearby_mentions",
                "local_reported_days",
                "local_residential",
            )
        )
    exact = [h for h in hits if f"{h['place']}, {h['area']}" == centre["place"]]
    nearby = [
        h
        for h in hits
        if h not in exact and h.get("centre") and distance(centre, h["centre"]) <= radius
    ]
    local = exact + nearby
    return dict(
        area_break_in_mentions=len(exact),
        other_nearby_mentions=len(nearby),
        local_reported_days=sum(start <= (h.get("reported_day") or "") <= today for h in local),
        local_residential=sum(bool(h["residential"]) for h in local),
    )


async def benchmark(now, centre=None, radius=5):
    state = {}
    monitored = centre["place"].rsplit(", ", 1)[0] if centre else ""
    if centre:
        state["monitoring"] = {"name": monitored}
    provider = Briefing()
    _, context = await asyncio.gather(
        update_online(state, dict(forge=True, watch_url=""), now),
        provider.refresh(True, None, now, state),
    )
    # Advance only the page schedule while keeping the publication cutoff fixed.
    hosts = {}
    for name, current in context["briefing"]["scans"].items():
        if not current:
            current["status"] = "Unavailable"
            continue
        hosts.setdefault(urlsplit(RSS[name]).hostname, []).append(name)

    async def archive(sources):
        rows = []
        robberies = []
        for source in sources:
            scan = context["briefing"]["scans"][source]
            for _ in range(PAGE_LIMITS.get(source, MAX_PAGES) - 1):
                if scan.get("status") != "Scanning" or scan.get("failures"):
                    break
                await asyncio.sleep(1)
                scan, incoming = await read_history_page(
                    scan, now, source, monitored=monitored, robberies=robberies
                )
                rows.extend(incoming)
            context["briefing"]["scans"][source] = scan
        return rows, robberies

    window = state["news_window"]
    for incoming, robberies in await asyncio.gather(*(archive(group) for group in hosts.values())):
        window["robberies"] = update_window(window["robberies"], robberies, now)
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

    hits = digest["breakins"]
    robbery_rows = display(window["robberies"], robbery=True)
    nearby = [
        r
        for r in data["reports"] + dated
        if centre and distance(centre, r) <= radius and r["uncertainty_m"] <= radius * 1000
    ]
    return dict(
        area_forge_last_30_days=sum(
            r["time"] > now - 30 * DAY if "time" in r else r["date"] >= start for r in nearby
        )
        if centre and forge["checked"]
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
        **local_mentions(hits, centre, radius, start, today.isoformat()),
        named_break_in_mentions=len(hits),
        named_robbery_mentions=len(robbery_rows),
        area_robbery_mentions=sum(
            f"{h['place']}, {h['area']}" == centre["place"] for h in robbery_rows
        )
        if centre
        else None,
        other_nearby_robbery_mentions=sum(
            f"{h['place']}, {h['area']}" != centre["place"]
            and h.get("centre") is not None
            and distance(centre, h["centre"]) <= radius
            for h in robbery_rows
        )
        if centre
        else None,
        archive=digest["scans"],
        explicit_days=sum(bool(h["reported_day"]) for h in hits),
        forge_status=forge["status"],
        timed=forge["count"],
        dated=len(dated),
        timed_last_30_days=sum(r["time"] > now - 30 * DAY for r in data["reports"]),
        dated_last_30_calendar_days=sum(r["date"] >= start for r in dated),
        provinces=len({r["province"] for r in data["reports"] + dated}),
        note="RSS snapshots plus bounded crime feed history. Missing matches do not measure the true number of burglaries.",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--place", help="Unique offline town or suburb, optionally followed by comma and province"
    )
    parser.add_argument("--radius", type=int, default=5)
    args = parser.parse_args()
    point = public_place(args.place) if args.place else None
    if (args.place and not point) or not 1 <= args.radius <= 100:
        parser.error("Choose a unique indexed place and a radius of 1–100 km.")
    print(json.dumps(asyncio.run(benchmark(int(time.time()), point, args.radius)), indent=2))
