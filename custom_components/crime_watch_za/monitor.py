"""Transient GPS evaluation. Never write a position or tracker ID into a report."""

from datetime import datetime

from .model import CATEGORIES, DAY, LEVELS, SAST, distance, matches, number, quiet

EXTRA = {
    "near_count": "Nearby reports 24h",
    "near_distance": "Nearby nearest distance",
    "near_age": "Nearby latest age",
    "residential": "Nearby residential break-in mentions 30d",
    "robbery_mentions": "Nearby robbery mentions 30d",
    "available_feeds": "Available news feeds",
    "delayed_feeds": "Delayed RSS feeds",
    "coverage": "Local break-in news coverage",
}


def fix(state, radius, now):
    if (
        not state
        or state.state in ("unknown", "unavailable")
        or state.attributes.get("source_type") != "gps"
    ):
        return None
    try:
        number(now - state.last_updated.timestamp(), -60, 1799.999999)
        attrs = state.attributes
        number(attrs["gps_accuracy"], 0.01, radius * 1000)
        return dict(
            lat=number(attrs["latitude"], -35, -22), lon=number(attrs["longitude"], 16, 33.1)
        )
    except ValueError, TypeError, KeyError, AttributeError, OverflowError:
        return None


def monitor(data, state, added, tracker, now):
    settings = data["settings"]
    home = data["areas"][0]
    enabled = settings["gps_tracker"] != "none"
    radius = settings["gps_radius"]
    point = fix(tracker, radius, now) if enabled else None
    area = {**home, **point, "radius": radius} if point else None if enabled else home
    feeds = data.get("briefing", {}).get("feeds", {})
    healthy = [f for f in feeds.values() if f["status"] == "Available"]
    delayed = sum(
        1
        for f in healthy
        if "items" in f and (not f.get("published") or now - f["published"] > 7 * DAY)
    )
    metrics = data["automation"] = dict.fromkeys(EXTRA)
    metrics.update(
        gps=bool(point) if enabled else None,
        available_feeds=len(healthy) if feeds else None,
        delayed_feeds=delayed if feeds else None,
    )
    if area is None:
        return []

    def qualifies(r):
        return matches(area, r) and LEVELS.index(r["severity"]) >= LEVELS.index(home["severity"])

    rows = [r for r in state["reports"] if 0 <= now - r["time"] < DAY and qualifies(r)]
    metrics.update(
        near_count=len(rows),
        near_distance=min((round(distance(area, r), 1) for r in rows), default=None),
        near_age=min(((now - r["time"]) // 60 for r in rows), default=None),
    )
    if feeds:
        mentions = [
            r
            for r in data["briefing"]["breakins"]
            if r.get("centre") and distance(area, r["centre"]) <= area["radius"]
        ]
        metrics.update(
            robbery_mentions=sum(
                1
                for r in data["briefing"].get("robberies", [])
                if r.get("centre") and distance(area, r["centre"]) <= area["radius"]
            )
            if any("items" in f for f in healthy) or data["briefing"].get("robberies")
            else None,
            residential=sum(bool(r["residential"]) for r in mentions),
            coverage="Named mentions"
            if mentions
            else "No local matches"
            if any("items" in f for f in healthy)
            else "Sources unavailable",
        )
    if not (point and settings["alerts"] and settings["gps_alerts"] and home["alerts"]) or quiet(
        home, datetime.fromtimestamp(now, SAST)
    ):
        return []
    events = []
    for r in added:
        if not 0 <= now - r["time"] <= 900 or r["id"] in state["sent"] or not qualifies(r):
            continue
        state["sent"][r["id"]] = now
        kind = "urgent" if LEVELS.index(r["severity"]) >= 2 else "incident"
        events.append(
            (
                kind,
                f"{r['severity']} · {CATEGORIES[r['category']]} near your phone. Unverified report.",
                dict(
                    report_id=r["id"],
                    category=r["category"],
                    severity=r["severity"],
                    area_ids=["nearby"],
                ),
            )
        )
    return events


def proximity_alerts(data, state, memory, point, now, events):
    """Track only report IDs across consecutive usable fixes. No past phone coordinates."""
    settings = data["settings"]
    policy = state.get("policy", {})
    home = data["areas"][0]
    if not (
        point
        and settings["gps_alerts"]
        and settings["alerts"]
        and home["alerts"]
        and not quiet(home, datetime.fromtimestamp(now, SAST))
        and any(policy.get(k) for k in ("entry_alerts", "reminder", "proximity"))
    ):
        memory.pop("nearby", None)
        return []
    previous = memory.get("nearby")
    current = {}
    notices = []
    area = {**home, **point, "radius": settings["gps_radius"]}
    for row in state["reports"]:
        if (
            not 0 <= now - row["time"] <= 900
            or not matches(area, row)
            or LEVELS.index(row["severity"]) < LEVELS.index(home["severity"])
        ):
            continue
        uid = row["id"]
        near = distance(area, row) <= policy.get("proximity", 0) and bool(policy.get("proximity"))
        for _, _, fields in events:
            if near and fields.get("report_id") == uid:
                fields["priority"] = "High"
        current[uid] = (previous or {}).get(uid, now)
        if previous is None:
            continue
        sent = state["sent"].get(uid)
        if not sent and policy.get("entry_alerts") and uid not in previous:
            kind = "entry"
            state["sent"][uid] = now
        elif (
            sent
            and policy.get("reminder")
            and now - max(sent, current[uid]) >= 300
            and "remind/" + uid not in state["sent"]
        ):
            kind = "reminder"
            state["sent"]["remind/" + uid] = now
        else:
            continue
        notices.append(
            (
                kind,
                f"{'Reminder' if kind == 'reminder' else 'Entered radius'} · {CATEGORIES[row['category']]} · unverified report within 15 minutes.",
                dict(
                    report_id=uid,
                    severity=row["severity"],
                    priority="High" if near or LEVELS.index(row["severity"]) >= 2 else "Normal",
                ),
            )
        )
    memory["nearby"] = current
    return notices
