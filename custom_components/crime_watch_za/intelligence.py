"""Opt-in alert policy, bounded anonymous diagnostics and local summaries."""

import re
from collections import Counter
from datetime import datetime, timedelta

from .model import CATEGORIES, DAY, LEVELS, SAST, check, distance, matches, quiet

TOPICS = dict(
    breakins="Break-in",
    robberies="Robbery",
    murder="Murder",
    homeRobbery="Home robbery",
    kidnapping="Kidnapping",
    shooting="Shooting",
    hijacking="Hijacking",
    armedRobbery="Armed robbery",
)
KEYS = {v: k for k, v in TOPICS.items()}
DEFAULT_POLICY = dict(
    fixed=[],
    phone=[],
    independent=False,
    critical=list(TOPICS)[2:],
    during_quiet=[],
    history=False,
    profiles=False,
    travel=10,
    stale=False,
    arrival=False,
    phones=[],
    daily_minute=0,
    weekly_hour=-1,
    weekly_minute=0,
    coverage_warning=False,
    adaptive=False,
    window=6,
    gdelt=False,
    mail_entry="",
    mail_sender="",
    mail_folder="",
    mail_alerts=False,
    entry_alerts=False,
    reminder=False,
    proximity=0,
    destination="",
    destination_radius=5,
)
NEW_METRICS = dict(
    gps_accuracy="GPS accuracy",
    last_alert="Last alert",
    local_coverage="Local coverage",
    shooting_mentions="Nearby shooting mentions 30d",
    hijacking_mentions="Nearby hijacking mentions 30d",
    active_feeds="Active feeds",
    stale_feeds="Stale feeds",
)


def validate(policy, settings, targets, trackers):
    check(type(policy) is dict and set(policy) <= set(DEFAULT_POLICY))
    p = {**DEFAULT_POLICY, **policy}
    for k in ("history", "profiles", "arrival", "stale", "coverage_warning", "independent"):
        check(type(p[k]) is bool)
    for k in ("adaptive", "gdelt", "entry_alerts", "reminder", "mail_alerts"):
        check(type(p[k]) is bool)
    check(type(p["window"]) is int and p["window"] in (6, 12, 24, 48))
    for k in ("mail_entry", "mail_folder", "mail_sender", "destination"):
        check(type(p[k]) is str and len(p[k]) <= 160 and p[k].isprintable())
        p[k] = p[k].strip()
    if p["mail_entry"]:
        check(
            p["mail_folder"] and re.fullmatch(r"[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,63}", p["mail_sender"])
        )
        p["mail_sender"] = p["mail_sender"].casefold()
    else:
        p.update(mail_folder="", mail_sender="", mail_alerts=False)
    for k, lo, hi in (
        ("destination_radius", 1, 100),
        ("proximity", 0, 5),
        ("travel", 1, 100),
        ("weekly_hour", -1, 23),
        ("daily_minute", 0, 59),
        ("weekly_minute", 0, 59),
    ):
        check(type(p[k]) is int and lo <= p[k] <= hi)

    def topics(keys):
        check(
            type(keys) is list
            and len(keys) <= 8
            and all(isinstance(k, str) and k in TOPICS for k in keys)
            and len(keys) == len(set(keys))
        )

    for k in ("fixed", "phone", "during_quiet", "critical"):
        topics(p[k])
    check(not set(p["fixed"]) & {"breakins", "robberies"})
    check(isinstance(p["phones"], list) and len(p["phones"]) <= 3)
    if p["profiles"]:
        check(p["travel"] >= settings["gps_radius"])
    seen = {settings["gps_tracker"]}
    used = {settings["companion"]}
    for row in p["phones"]:
        check(
            type(row) is dict
            and set(row)
            == {"tracker", "target", "radius", "travel", "topics", "reports", "arrival", "stale"}
        )
        tid = row["tracker"]
        check(
            isinstance(tid, str)
            and tid in trackers
            and re.fullmatch(r"device_tracker\.[a-z0-9_]+", tid)
            and tid not in seen
        )
        seen.add(tid)
        target = row["target"]
        check(
            isinstance(target, str)
            and target.startswith("mobile_app_")
            and target in targets
            and target not in used
        )
        used.add(target)
        for k in ("radius", "travel"):
            check(type(row[k]) is int and 1 <= row[k] <= 100)
        if p["profiles"]:
            check(row["travel"] >= row["radius"])
        for k in ("reports", "arrival", "stale"):
            check(type(row[k]) is bool)
        topics(row["topics"])
    return p


def record(state, now, kind, reason, count=1):
    """Never log coordinates, identifiers, article content or notification bodies."""
    if not state.get("policy", {}).get("history"):
        return
    log = state.setdefault("decisions", [])
    for r in log[:24]:
        if (r["time"], r["kind"], r["reason"]) == (now, kind, reason):
            r["count"] += count
            return
    log.insert(0, dict(time=now, kind=kind, reason=reason, count=count))
    del log[100:]


def articles(digest):
    for row in digest.get("groups", []):
        if (
            row.get("topic") not in ("Housebreaking", "Robbery", "Home robbery", "Armed robbery")
            and "alerts.live" not in row["sources"]
        ):
            yield row
    for k in ("breakins", "robberies"):
        for r in digest.get(k, []):
            yield {**r, "latest": r["published"], "count": 1}


def coverage(data, area, now):
    digest = data.get("briefing") or {}
    feeds = {k: v for k, v in digest.get("feeds", {}).items() if k != "alerts.live"}
    active = {k: v for k, v in feeds.items() if v["status"] == "Available"}
    stale = sum(not f.get("published") or now - f["published"] > 7 * DAY for f in active.values())
    local = [
        r
        for r in articles(digest)
        if r.get("centre")
        and distance(area, r["centre"]) <= area["radius"]
        and 0 <= now - r["latest"] <= 30 * DAY
    ]
    names = Counter(n for r in local for n in r["sources"])
    newest = max((r["latest"] for r in local), default=None)
    label = (
        "Off"
        if not feeds
        else "Unavailable"
        if not active
        else "No matches"
        if not local
        else "Older only"
        if now - newest > 7 * DAY
        else "Limited"
        if len(names) < 2
        else "Multiple sources"
    )
    return dict(
        status=label,
        total=len(feeds),
        active=len(active),
        stale=stale,
        latest=newest,
        sources=[
            dict(name=n, groups=c, checked=feeds.get(n, {}).get("checked"))
            for n, c in names.most_common(12)
        ],
        week=sum(now - r["latest"] <= 7 * DAY for r in local),
        month=len(local),
        recent=sum(now - r["latest"] < DAY for r in local),
    )


def summary(data, area, now, days=1):
    """Use two complete adjacent windows. Never infer a risk level from counts."""
    window = days * DAY
    local = datetime.fromtimestamp(now, SAST)
    night = local.replace(hour=18, minute=0, second=0, microsecond=0)
    if local.hour < 18:
        night -= timedelta(days=1)
    rows = [r for r in data["reports"] if 0 <= now - r["time"] < 2 * window and matches(area, r)]
    current = [r for r in rows if now - r["time"] < window]
    previous = len(rows) - len(current)
    topics = Counter(r["category"] for r in current)
    return dict(
        days=days,
        total=len(current),
        previous=previous,
        change=round(100 * (len(current) - previous) / previous)
        if previous >= 10 and len(current) >= 10
        else None,
        priority=sum(r["severity"] in LEVELS[2:] for r in current),
        overnight=sum(
            night.timestamp() <= r["time"] < (night + timedelta(hours=12)).timestamp() for r in rows
        ),
        leading=CATEGORIES.get(topics.most_common(1)[0][0]) if topics else None,
    )


def summary_text(data, area, now, days):
    s = summary(data, area, now, days)
    c = coverage(data, area, now)
    comparison = f" · {s['change']:+}% vs previous period" if s["change"] is not None else ""
    lead = f" · Most reported: {s['leading']}" if s["leading"] else ""
    return (
        f"Home · {days * 24}h · {s['total']} reports · {s['priority']} high or critical · "
        f"{s['overnight']} overnight{lead}{comparison}. News groups {c['recent']} in 24h · coverage {c['status']} · {c['stale']} stale feeds. Unverified."
    )


def movement(memory, tracker, point, now, area, config, settings, automatic):
    """Transient state only. Require motion beyond combined GPS uncertainty."""
    allowed = (
        settings["alerts"]
        and settings["gps_alerts"]
        and area["alerts"]
        and not quiet(area, datetime.fromtimestamp(now, SAST))
    )
    notices = []

    def notify(kind, text):
        if allowed and config[kind] and now - memory.get(kind, 0) >= 3600:
            notices.append((kind, text, {}))
            memory[kind] = now

    if not point:
        if memory.get("valid") is True:
            notify("stale", "GPS monitoring paused. Check the phone location update and accuracy.")
        memory.update(valid=False)
        memory.pop("last", None)
        memory.pop("travel_until", None)
        return "Paused", notices
    memory["valid"] = True
    if not automatic:
        memory.pop("last", None)
        memory.pop("travel_until", None)
        return "Home" if tracker.state == "home" else "Away", notices
    stamp = tracker.last_updated.timestamp()
    precision = tracker.attributes["gps_accuracy"] / 1000
    last = memory.get("last")
    if last:
        before, then, error = last
        delta = stamp - then
        if 0 < delta <= 900 and distance(before, point) > precision + error + max(
            0.15, delta * 10 / 3600
        ):
            memory["travel_until"] = int(stamp) + 300
    memory["last"] = (point, stamp, precision)
    home = tracker.state == "home"
    travelling = not home and memory.get("travel_until", 0) > now
    profile = "Home" if home else "Travelling" if travelling and automatic else "Away"
    return profile, notices


def phone_state(memory, tracker, config, settings, data, now, point):
    area = data["areas"][0]
    policy = config
    profile, notes = movement(
        memory, tracker, point, now, area, config, settings, config.get("profiles")
    )
    radius = (
        config["travel"]
        if profile == "Travelling"
        else config.get("radius", settings["gps_radius"])
    )
    if point and policy["arrival"]:
        # Entry is a transition, never a first fix, app restart or GPS recovery.
        inside = {
            a["id"]
            for a in data["areas"]
            if not a.get("paused") and a["alerts"] and distance(a, point) <= a["radius"]
        }
        entered = inside - memory.get("inside", inside)
        memory["inside"] = inside
        local = datetime.fromtimestamp(now, SAST)
        if (
            entered
            and settings["alerts"]
            and settings["gps_alerts"]
            and area["alerts"]
            and not quiet(area, local)
            and now - memory.get("arrived", 0) >= 3600
            and any(a["id"] in entered and not quiet(a, local) for a in data["areas"])
        ):
            memory["arrived"] = now
            window = {**area, **point, "radius": radius}
            count = sum(0 <= now - r["time"] < DAY and matches(window, r) for r in data["reports"])
            notes.append(
                (
                    "arrival",
                    f"Arrival briefing · {count} nearby reports over 24h. Unverified. Coverage may be incomplete.",
                    {},
                )
            )
    else:
        memory.pop("inside", None)
    return profile, radius, notes


def metrics(data, state, point, tracker, radius, now, events):
    auto = data["automation"]
    home = data["areas"][0]
    area = state.get("monitoring") or home
    c = coverage(data, area, now)
    data["overview_health"] = c
    data["summary"] = [summary(data, home, now, d) for d in (1, 7)]
    auto.update(
        active_feeds=c["active"] if c["total"] else None,
        stale_feeds=c["stale"] if c["total"] else None,
        local_coverage=c["status"],
        gps_accuracy=round(tracker.attributes["gps_accuracy"], 1) if point else None,
        last_alert=state.get("last_alert"),
    )
    for topic, key in (("Shooting", "shooting_mentions"), ("Hijacking", "hijacking_mentions")):
        auto[key] = (
            sum(
                r["count"]
                for r in data.get("briefing", {}).get("groups", [])
                if r["topic"] == topic
                and r.get("centre")
                and "alerts.live" not in r["sources"]
                and distance(point, r["centre"]) <= radius
            )
            if point and c["active"]
            else None
        )
    if any(
        f.get("severity") == "Critical" or f.get("priority") == "Critical" for _, _, f in events
    ):
        state["critical_at"] = now
    auto["critical"] = now - state.get("critical_at", 0) < 900
    return c
