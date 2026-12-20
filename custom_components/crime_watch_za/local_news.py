"""Local-only district context and private publication alerts. Run on a worker."""

import hashlib
import json
from datetime import datetime
from functools import cache, lru_cache
from pathlib import Path

from .briefing import CUSTOM, RSS
from .bulletins import centres
from .intelligence import DEFAULT_POLICY, KEYS, TOPICS, record
from .model import DAY, SAST, check, distance, quiet
from .monitor import fix

OPTIONS = dict(
    disabled=[], pace="gentle", scope="radius", breakins=False, robberies=False, gps=False
)


def validate_options(value):
    check(isinstance(value, dict) and set(value) <= set(OPTIONS))
    opts = {**OPTIONS, **value}
    check(opts["pace"] in ("gentle", "fast", "paused"))
    check(opts["scope"] in ("radius", "precinct", "neighbours"))
    for key in ("breakins", "robberies", "gps"):
        check(type(opts[key]) is bool)
    disabled = opts["disabled"]
    check(isinstance(disabled, list) and len(disabled) <= len(RSS) + 1)
    check(all(isinstance(n, str) and (n in RSS or n == CUSTOM) for n in disabled))
    opts["disabled"] = sorted(set(disabled))
    return opts


def inside(x, y, ring):
    previous = ring[-1]
    found = False
    for point in ring:
        a, b = previous
        c, d = point
        if (b > y) != (d > y) and x < (c - a) * (y - b) / (d - b) + a:
            found = not found
        previous = point
    return found


@cache
def boundaries():
    features = json.loads(
        (Path(__file__).parent / "www/districts.json").read_text(encoding="utf8")
    )["features"]
    polygons = []
    for index, f in enumerate(features):
        geom = f["geometry"]
        coords = geom["coordinates"]
        for poly in [coords] if geom["type"] == "Polygon" else coords:
            xs, ys = zip(*poly[0], strict=True)
            polygons.append((min(xs), max(xs), min(ys), max(ys), index, poly))
    return [f["properties"]["name"] for f in features], polygons


@lru_cache(maxsize=2048)
def district(lon, lat):
    for west, east, south, north, index, poly in boundaries()[1]:
        if (
            west <= lon <= east
            and south <= lat <= north
            and inside(lon, lat, poly[0])
            and not any(inside(lon, lat, r) for r in poly[1:])
        ):
            return index
    return None


def edges(poly):
    for ring in poly:
        for i in range(1, len(ring)):
            a, b = tuple(ring[i - 1]), tuple(ring[i])
            if a != b:
                yield (min(a, b), max(a, b))


@lru_cache(maxsize=24)
def adjacent(index):
    polys = boundaries()[1]
    own = {edge for *_, i, p in polys if i == index for edge in edges(p)}
    return frozenset(
        i for *_, i, p in polys if i != index and any(edge in own for edge in edges(p))
    )


def district_context(area, scope):
    if not area or scope == "radius":
        return {}
    origin = district(area["lon"], area["lat"])
    if origin is None:
        return {}
    names = boundaries()[0]
    neighbours = adjacent(origin) if scope == "neighbours" else ()
    return {i: names[i] for i in (origin, *sorted(neighbours))}


def local_match(area, h, regions):
    if not area:
        return None
    if (h["place"], h["area"]) == (area["name"], area["province"]):
        return "Selected place"
    point = h.get("centre")
    if not point:
        return None
    if distance(area, point) <= area["radius"]:
        return "Nearby centre"
    if regions:
        return regions.get(district(point["lon"], point["lat"]))
    return None


def local_news(data, state, cache_rows, tracker, now):
    """Only a fresh front-page publication can notify. Never use archive pages or re-evaluate on movement."""
    opts = {**OPTIONS, **state.get("news_options", {})}
    area = state.get("monitoring")
    digest = data.get("briefing")
    if not digest:
        state.pop("news_delivery", None)
        return []
    regions = district_context(area, opts["scope"])
    digest["scope"] = opts["scope"]
    digest["districts"] = list(regions.values())
    digest["pace"] = opts["pace"]
    for key in ("breakins", "robberies"):
        for row in digest[key]:
            label = local_match(area, row, regions)
            if label and label not in ("Selected place", "Nearby centre"):
                row["district"] = label
    settings = data["settings"]
    home = data["areas"][0]
    policy = {**DEFAULT_POLICY, **state.get("policy", {})}
    fixed = set(policy["fixed"]) | {k for k in ("breakins", "robberies") if opts[k]}
    mobile = set(policy["phone"]) if policy["independent"] else fixed
    enabled = settings["alerts"] and (fixed or (opts["gps"] and mobile))
    if not enabled:
        state.pop("news_delivery", None)
        return []
    # Persist only digests and clocks. No coordinates, labels or article text in the ledger.
    history = state.get("news_delivery", {})
    ready = set(history.get("ready", [])).intersection(cache_rows)
    window = policy["window"] * 3600
    seen = {k: v for k, v in history.get("seen", {}).items() if now - v < max(DAY, window)}
    processed = {
        k: v for k, v in history.get("processed", {}).items() if now - v < max(DAY, window)
    }
    cooldown = {k: v for k, v in history.get("cooldown", {}).items() if now - v < 3600}
    radius = settings["gps_radius"]
    point = (
        fix(tracker, radius, now)
        if opts["gps"] and settings["gps_alerts"] and settings["gps_tracker"] != "none"
        else None
    )
    muted = quiet(home, datetime.fromtimestamp(now, SAST))
    events = []
    for source, snapshot in cache_rows.items():
        if source not in RSS and source != CUSTOM:
            continue
        if not snapshot.get("checked") or snapshot.get("failures"):
            continue
        if snapshot["checked"] != now and source in ready:
            continue
        for key, kind in (("hits", "breakins"), ("robberies", "robberies"), ("serious", None)):
            for h in snapshot.get(key, []):
                specific = KEYS.get(h.get("topic"), kind)
                if not specific:
                    continue

                def skip(reason, topic=specific):
                    record(state, now, topic, reason)

                if not 0 <= now - h["published"] <= window:
                    if source in ready and window < now - h["published"] <= window + 3600:
                        skip("Outside publication window")
                    continue
                fingerprint = h.get("story", h["key"])
                # Reject the same evidence after GPS changes. A more precise publication
                # can still qualify if the first one was outside the area.
                item_key = hashlib.sha256(
                    f"{fingerprint}/{specific}/{h['place']}/{h['area']}/{bool(h.get('follow_up'))}".encode()
                ).hexdigest()
                if fingerprint in seen or item_key in processed:
                    skip("Duplicate story")
                    continue
                processed[item_key] = now
                if source not in ready:
                    skip("Silent first check")
                    continue
                if h.get("follow_up") or (
                    h.get("reported_day")
                    and h["reported_day"]
                    < datetime.fromtimestamp(now - DAY, SAST).date().isoformat()
                ):
                    skip("Older event or follow-up")
                    continue
                loc = centres().get((h["place"], h["area"]))
                centre = dict(lat=loc[0], lon=loc[1]) if loc else None
                eligible = set()
                if local_match(area, {**h, "centre": centre}, regions):
                    eligible |= fixed
                if point and centre and distance(point, centre) <= radius:
                    eligible |= mobile
                if not eligible:
                    skip(
                        "GPS paused and no fixed match"
                        if opts["gps"] and settings["gps_alerts"] and not point
                        else "Outside scope"
                    )
                    continue
                chosen = specific if specific in eligible else kind
                if chosen not in eligible:
                    skip("Topic disabled")
                    continue
                if not home["alerts"] or (muted and chosen not in policy["during_quiet"]):
                    skip("Quiet hours or Home alerts off")
                    continue
                bucket = hashlib.sha256(f"{chosen}/{h['place']}/{h['area']}".encode()).hexdigest()
                if bucket in cooldown:
                    skip("Same topic and place within an hour")
                    continue
                cooldown[bucket] = now
                seen[fingerprint] = now
                stamp = datetime.fromtimestamp(h["published"], SAST).strftime("%d %b %H:%M")
                delayed = now - h["published"] > 21600
                priority = (
                    "Delayed" if delayed else "Critical" if chosen in policy["critical"] else "High"
                )
                prefix = "Delayed · " if delayed else ""
                events.append(
                    (
                        "news",
                        f"{prefix}Unverified news · {TOPICS[chosen]} mention · Published {stamp} SAST. Occurrence may be older.",
                        {"topic": chosen, "priority": priority},
                    )
                )
        ready.add(source)
    state["news_delivery"] = dict(
        ready=sorted(ready),
        seen=dict(sorted(seen.items(), key=lambda x: -x[1])[:2000]),
        processed=dict(sorted(processed.items(), key=lambda x: -x[1])[:4000]),
        cooldown=cooldown,
    )
    return events
