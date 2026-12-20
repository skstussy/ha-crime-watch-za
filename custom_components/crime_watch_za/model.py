"""Pure domain logic. All stored times are epoch seconds, calendars use SAST."""

import hashlib
import re
from datetime import datetime, timedelta, timezone
from math import asin, cos, isfinite, radians, sin, sqrt
from uuid import uuid4

DOMAIN = "crime_watch_za"
SAST = timezone(timedelta(hours=2))
DAY = 86400
CATEGORIES = {
    "housebreaking": "Housebreaking",
    "armed_robbery": "Armed robbery",
    "vehicle_theft": "Vehicle theft",
    "hijacking": "Hijacking",
    "theft_from_vehicle": "Theft from vehicles",
    "assault": "Assault",
    "vandalism": "Vandalism",
    "suspicious": "Suspicious activity",
    "fraud": "Fraud and scams",
    "disturbance": "Public disturbances",
    "other": "Other reported incidents",
}
LEVELS = ["Low", "Moderate", "High", "Critical"]
DEFAULTS = dict(
    radius=5,
    import_feed=False,
    alerts=True,
    daily=False,
    weekly=False,
    summary_hour=8,
    companion="persistent",
    shared=False,
    feed_entity="none",
    dashboard_path="/crime-watch-za/0",
    auto_history=False,
    forge=False,
    news=False,
    security=False,
    watch_url="",
    network_url="",
    gps_tracker="none",
    gps_radius=5,
    gps_alerts=False,
    rss_url="",
    aliases="",
)
SENSORS = dict(
    recent="Recent reported incidents",
    within="Incidents within radius",
    nearest="Nearest reported incident",
    category="Latest incident category",
    time="Latest incident time",
    priority="High-priority incident count",
    areas="Monitored areas",
    availability="Data source availability",
    updated="Last successful update",
)
TRIGGERS = {
    **SENSORS,
    "incident": "New incident in a watch area",
    "urgent": "High-priority incident nearby",
    "increase": "Unusual increase in activity",
    "daily": "Daily summary",
    "weekly": "Weekly summary",
}


def check(ok):
    if not ok:
        raise ValueError("Invalid field")


def number(x, lo, hi):
    check(type(x) in (int, float) and isfinite(x) and lo <= x <= hi)
    return x


def coords(obj):
    return {
        "lat": round(number(obj["lat"], -35, -22), 2),
        "lon": round(number(obj["lon"], 16, 33.1), 2),
    }


def incident(raw, now, source):
    cat = raw["category"]
    level = raw["severity"]
    check(cat in CATEGORIES and (level in LEVELS or (source == "FORGE Map" and level == "Unrated")))
    stamp = raw["time"]
    if isinstance(stamp, str):
        parsed = datetime.fromisoformat(stamp)
        check(parsed.tzinfo is not None)
        stamp = parsed.timestamp()
    stamp = int(number(stamp, now - 365 * DAY, now))
    point = coords(raw)
    identity = raw.get("id", f"{cat}/{point}/{stamp}")
    check(isinstance(identity, str) and 0 < len(identity) <= 128)
    uid = hashlib.sha256(f"{source}/{identity}".encode()).hexdigest()[:24]
    return dict(
        id=uid,
        category=cat,
        severity=level,
        time=stamp,
        source=source,
        received=now,
        **point,
    )


def watch(obj, home=False):
    name = "Home" if home else obj["name"].strip()
    check(re.fullmatch(r"[\w .'-]{1,32}", name) and (home or name.casefold() != "home"))
    kind = "Home" if home else obj["kind"]
    check(home or kind in ("Work", "School", "Custom"))
    cats = obj["categories"]
    check(
        isinstance(cats, list)
        and 0 < len(cats) <= len(CATEGORIES)
        and all(c in CATEGORIES for c in cats)
    )
    check(obj["severity"] in LEVELS and type(obj["alerts"]) is bool)
    for key in ("start", "end"):
        check(re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", obj[key]))
    return dict(
        id=obj.get("id") or uuid4().hex,
        name=name,
        kind=kind,
        radius=number(obj["radius"], 1, 100),
        categories=list(dict.fromkeys(cats)),
        severity=obj["severity"],
        alerts=obj["alerts"],
        start=obj["start"],
        end=obj["end"],
        **({} if home else coords(obj)),
    )


def initial():
    return dict(
        areas=[
            dict(
                id="home",
                name="Home",
                kind="Home",
                categories=list(CATEGORIES),
                severity="Low",
                alerts=True,
                start="00:00",
                end="00:00",
            )
        ],
        reports=[],
        sent={},
        feed={},
        updated=None,
    )


def distance(a, b):
    lat, other = radians(a["lat"]), radians(b["lat"])
    delta = radians(b["lon"] - a["lon"])
    h = sin((other - lat) / 2) ** 2 + cos(lat) * cos(other) * sin(delta / 2) ** 2
    return 12742 * asin(sqrt(min(1, h)))


def matches(area, item):
    return (
        not area.get("paused")
        and item["category"] in area["categories"]
        and distance(area, item) <= area["radius"]
    )


def quiet(area, local):
    start, end = area["start"], area["end"]
    hh = local.strftime("%H:%M")
    return start <= hh < end if start <= end else hh >= start or hh < end


def merge(state, incoming, now):
    # Stable provider IDs, then a narrow spatial + temporal match across feeds.
    reports = [i for i in state["reports"] if i["time"] >= now - 365 * DAY]
    if not incoming:
        state["reports"] = reports
        return []
    ids = {i["id"] for i in reports}
    index = {}
    for i in reports:
        index.setdefault((i["category"], i["lat"], i["lon"]), []).append(i["time"])
    added = []
    for i in incoming:
        bucket = index.setdefault((i["category"], i["lat"], i["lon"]), [])
        if i["id"] in ids or any(abs(i["time"] - t) <= 300 for t in bucket):
            continue
        ids.add(i["id"])
        bucket.append(i["time"])
        reports.append(i)
        added.append(i)
    state["reports"] = sorted(reports, key=lambda i: -i["time"])[:5000]
    return added


def snapshot(state, home, settings, now):
    areas = [
        {**state["areas"][0], **home, "radius": settings["radius"]},
        *state["areas"][1:],
    ]
    recent = [r for r in state["reports"] if now - r["time"] < DAY]
    nearby = [r for r in recent if matches(areas[0], r)]
    latest = nearby[0] if nearby else {}
    availability = (
        state["feed"].get("status", "Waiting") if settings["import_feed"] else "Local only"
    )
    metrics = dict(
        recent=len(recent),
        within=len(nearby),
        nearest=min((round(distance(areas[0], r), 1) for r in nearby), default=None),
        category=CATEGORIES.get(latest.get("category")),
        time=latest.get("time"),
        priority=sum(LEVELS.index(r["severity"]) >= 2 for r in nearby),
        areas=len(areas),
        availability=availability,
        updated=state["updated"],
    )
    return dict(
        metrics=metrics,
        areas=areas,
        reports=state["reports"],
        feed=state["feed"] if settings["import_feed"] else {},
        categories=CATEGORIES,
        levels=LEVELS,
        settings=settings,
    )


def evaluate(state, data, added, now):
    """Return (type, message, safe event data) once per delivery key."""
    local = datetime.fromtimestamp(now, SAST)
    settings = data["settings"]
    events = []
    sent = state["sent"] = {k: v for k, v in state["sent"].items() if now - v < 366 * DAY}

    def emit(kind, key, message, **fields):
        if key not in sent:
            sent[key] = now
            events.append((kind, message, fields))

    active = [a for a in data["areas"] if a["alerts"] and not quiet(a, local)]
    for item in added:
        if now - item["time"] > 3600:
            continue
        rank = LEVELS.index(item["severity"])
        hits = [a for a in active if matches(a, item) and rank >= LEVELS.index(a["severity"])]
        if not hits:
            continue
        kind = "urgent" if rank >= 2 else "incident"
        emit(
            kind,
            item["id"],
            f"{item['severity']} · {CATEGORIES[item['category']]} in {len(hits)} watch area(s). Unverified report, {datetime.fromtimestamp(item['time'], SAST):%H:%M} SAST.",
            report_id=item["id"],
            category=item["category"],
            severity=item["severity"],
            area_ids=[a["id"] for a in hits],
        )
    fresh = {r["id"] for r in added if now - r["time"] <= 3600}
    for area in active if fresh else []:
        rows = [i for i in data["reports"] if now - i["time"] < 29 * DAY and matches(area, i)]
        today = sum(now - i["time"] < DAY for i in rows)
        baseline = len(rows) - today
        if (
            baseline >= 28
            and len({(now - i["time"]) // DAY for i in rows}) >= 15
            and today >= max(5, baseline / 28 * 3)
            and any(i["id"] in fresh for i in rows[:today])
        ):
            emit(
                "increase",
                f"rise/{area['id']}/{local.date()}",
                f"Unusual activity · {today} reports in 24 h vs {baseline / 28:.1f} daily over the preceding 28 days. Unverified.",
                area_id=area["id"],
            )
    policy = state.get("policy", {})
    if active:
        for kind, days in [("daily", 1), ("weekly", 7)]:
            hour = policy.get("weekly_hour", -1) if days == 7 else -1
            hour = settings["summary_hour"] if hour < 0 else hour
            if (
                local.hour * 60 + local.minute >= hour * 60 + policy.get(kind + "_minute", 0)
                and settings[kind]
                and (days == 1 or local.weekday() == 0)
                and f"{kind}/{local.date()}" not in sent
            ):
                rows = [
                    r
                    for r in data["reports"]
                    if now - r["time"] < days * DAY and any(matches(a, r) for a in active)
                ]
                count = sum(LEVELS.index(i["severity"]) >= 2 for i in rows)
                emit(
                    kind,
                    f"{kind}/{local.date()}",
                    f"Last {days * 24} h · {len(rows)} reports across active watches, {count} high or critical. Unverified · {data['metrics']['availability']}.",
                    count=len(rows),
                )
    return events
