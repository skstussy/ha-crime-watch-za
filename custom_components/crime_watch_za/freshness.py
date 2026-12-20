"""Local-only retention and aggregate monitoring. No article text, links or GPS history."""

from collections import Counter, defaultdict
from hashlib import sha256

from .bulletins import centres, display, update_window
from .model import DAY, distance


def cadence(name, source, now, regional, adaptive):
    """Keep checks conditional and respect a publisher's advertised minimum."""
    meta = source.get("meta", {})
    age = now - (meta.get("published") or 0)
    base = 3600
    if adaptive:
        if age > 7 * DAY:
            base = 21600
        elif age > DAY:
            base = 7200
        elif source.get("etag") or meta.get("ttl"):
            if any(source.get(k) for k in ("hits", "robberies", "serious")) and (
                name in regional or meta.get("area_items")
            ):
                base = 900
            elif name in regional or meta.get("area_items"):
                base = 1800
        # Deterministic staggering across minute ticks after the first scan.
        base += (int(sha256(name.encode()).hexdigest()[:4], 16) % (3 if base == 900 else 6)) * 60
    return max(base, meta.get("ttl", 0))


def is_local(row, area):
    if not area:
        return False
    loc = centres().get((row["place"], row["area"]))
    return bool(loc and distance(area, dict(lat=loc[0], lon=loc[1])) <= area["radius"])


def retain(previous, live, older, names, now):
    fresh = [{**r, "found": now, "archive": True} for r in older]
    fresh.extend({**r, "found": now} for r in live)
    buckets = defaultdict(list)
    known = {}
    for r in [*previous, *fresh]:
        if r["source"] not in names or not now - 30 * DAY <= r["published"] <= now + 120:
            continue
        key = (r["source"], r["key"], r.get("topic"), r["place"], r["published"])
        old = known.get(key)
        if old:
            if r.get("archive"):
                continue
            r = {**r, "found": old.get("found", r.get("found"))}
        known[key] = r
    for r in known.values():
        buckets[r.get("topic", "Housebreaking")].append(r)
    return [row for values in buckets.values() for row in update_window([], values, now)]


def merge_serious(digest, items):
    """Keep current unplaced groups, supplement named groups with previous pages."""
    groups = digest["groups"]
    index = {
        (r["topic"], r["place"], r["area"]): r for r in groups if "alerts.live" not in r["sources"]
    }
    counts = Counter()
    for row in items:
        key = (row["topic"], row["place"], row["area"])
        group = index.get(key)
        if not group:
            group = {k: row[k] for k in ("topic", "place", "area")}
            group["centre"] = row.get("centre")
            group.update(count=0, latest=0, sources=[], residential=False)
            groups.append(group)
            index[key] = group
        group["sources"] = list(dict.fromkeys(group["sources"] + row["sources"]))
        counts[key] += 1
        group["count"] = max(group["count"], counts[key])
        group["latest"] = max(group["latest"], row["published"])
        if row.get("follow_up"):
            group["follow_up"] = True
    groups.sort(key=lambda g: -g["latest"])


def quality(old, cache, names, area, now):
    """Count new classifications, not every repeat of the same feed poll."""
    today = (now + 7200) // DAY
    previous = old.get("quality", {})
    stats = {}
    sources = []
    for name in names:
        source = cache[name]
        saved = previous.get(name, {})
        days = {k: v for k, v in saved.get("days", {}).items() if int(k) > today - 90}
        seen = saved.get("seen", {})
        if source.get("checked") == now and not source.get("failures"):
            daily = Counter(days.get(str(today), {}))
            seen = {k: v for k, v in seen.items() if now - v < 30 * DAY}
            for key in ("hits", "robberies", "serious"):
                for row in source.get(key, []):
                    uid = sha256(
                        f"{row['key']}/{row['published']}/{row['place']}/{row.get('topic')}".encode()
                    ).hexdigest()[:24]
                    if uid in seen:
                        continue
                    seen[uid] = row["published"]
                    daily["named"] += 1
                    daily["local"] += int(is_local(row, area))
                    daily["follow"] += int(bool(row.get("follow_up")))
                    daily["delay"] += max(0, now - row["published"])
                    daily["latest"] = max(daily["latest"], row["published"])
            if daily:
                days[str(today)] = dict(daily)
        stats[name] = dict(days=days, seen=dict(sorted(seen.items(), key=lambda r: -r[1])[:500]))
        recent = sum(v.get("local", 0) for k, v in days.items() if int(k) > today - 30)
        total = Counter()
        for values in days.values():
            total.update(values)
        meta = source.get("meta", {})
        sources.append(
            dict(
                name=name,
                local30=recent,
                local90=total["local"],
                classified=total["named"],
                follow=total["follow"],
                delay=round(total["delay"] / total["named"] / 60) if total["named"] else None,
                latest=max((v.get("latest", 0) for v in days.values()), default=None),
                failures=source.get("failures", 0),
                next=source["next"],
                checked=source.get("checked"),
                published=meta.get("published"),
                items=meta.get("items", 0),
                recent=meta.get("recent", 0),
                located=sum(bool(r[4]) for r in source.get("rows", [])),
                matches=len(source.get("rows", [])),
                duplicates=meta.get("duplicates", 0),
                excluded=meta.get("excluded", 0),
                invalid=meta.get("invalid", 0),
                negated=meta.get("negated", 0),
                reason=source.get("reason"),
            )
        )
    return stats, sorted(sources, key=lambda r: (-r["local30"], -r["classified"], r["name"]))


def assemble(digest, previous, cache, names, area, now, older):
    """Rebuild the eight topic windows on a worker. Archive pages cannot notify."""
    keys = ("hits", "robberies", "serious")
    retained = {}
    for bucket, key, archive in zip(("rows", "robberies", "serious"), keys, older, strict=True):
        current = [
            r
            for name in names
            if cache[name].get("checked") == now
            for r in cache[name].get(key, [])
        ]
        retained[bucket] = retain(previous.get(bucket, []), current, archive, names, now)
    digest["breakins"] = display(retained["rows"])
    digest["robberies"] = display(retained["robberies"], robbery=True)
    history = display(retained["serious"], robbery=True)
    merge_serious(digest, history)
    digest["serious"] = history
    # Changing the reporting scope resets local aggregates. Avoid duplicating Home in storage.
    area_id = (
        sha256(repr((area.get("lat"), area.get("lon"), area.get("radius"))).encode()).hexdigest()
        if area
        else None
    )
    if previous.get("quality_area") != area_id:
        previous = {}
    retained["quality_area"] = area_id
    retained["quality"], digest["quality"] = quality(previous, cache, names, area, now)
    return retained
