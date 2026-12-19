"""One opt-in, read-only check. Print only aggregate counts and public source metadata."""

import asyncio
import json
import time
from datetime import datetime, timedelta

from custom_components.crime_watch_za.briefing import ALERTS, Briefing
from custom_components.crime_watch_za.model import DAY, SAST, distance
from custom_components.crime_watch_za.online import FORGE, add_online, update_online


async def benchmark(now):
    state = {}
    _, context = await asyncio.gather(
        update_online(state, dict(forge=True, watch_url=""), now),
        Briefing().refresh(True, None, now),
    )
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
        available_rss=sum(
            name != ALERTS and v["status"] == "Available" for name, v in sources.items()
        ),
        topics_after_dedup=sum(g["count"] for g in groups),
        place_mentions=sum(g["count"] for g in groups if g["place"]),
        parklands_mentions=sum(g["count"] for g in local),
        parklands_break_in_mentions=sum(g["count"] for g in local if g["topic"] == "Housebreaking"),
        parklands_possible_residential=sum(g["count"] for g in local if g["residential"]),
        forge_status=forge["status"],
        timed=forge["count"],
        dated=len(dated),
        timed_last_30_days=sum(r["time"] > now - 30 * DAY for r in data["reports"]),
        dated_last_30_calendar_days=sum(r["date"] >= start for r in dated),
        provinces=len({r["province"] for r in data["reports"] + dated}),
        note="Current snapshots only. Missing matches do not measure the true number of burglaries.",
    )


if __name__ == "__main__":
    print(json.dumps(asyncio.run(benchmark(int(time.time()))), indent=2))
