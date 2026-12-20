"""Opt-in connections to authorised HA sensors and existing Home Assistant zones."""

from .model import DAY, check, coords, incident


def parse_feed(raw, now, source):
    if isinstance(raw, dict):
        check(raw.get("type") == "FeatureCollection")
        features = raw["features"]
        check(isinstance(features, list) and len(features) <= 1000)
        raw = []
        for f in features:
            geometry = f["geometry"]
            check(f["type"] == "Feature" and geometry["type"] == "Point")
            lon, lat = geometry["coordinates"]
            row = {**f["properties"], "lat": lat, "lon": lon}
            if "id" in f:
                row["id"] = str(f["id"])
            raw.append(row)
    check(isinstance(raw, list) and len(raw) <= 1000)
    return [incident(row, now, source) for row in raw]


def sensor_feed(entity, now, cache):
    if not entity or entity.state in ("unknown", "unavailable"):
        return [], {"status": "Unavailable"}
    stamp = int(entity.last_updated.timestamp())
    token = f"{entity.entity_id}/{entity.last_updated.isoformat()}"
    meta = {
        "token": token,
        "status": "Delayed" if now - stamp > DAY else "Available",
        "modified": stamp,
    }
    if cache.get("token") == token:
        return [], meta
    try:
        rows = parse_feed(entity.attributes["reports"], now, "HA feed")
    except ValueError, KeyError, TypeError, OverflowError, AttributeError:
        return [], {"status": "Unavailable"}
    return rows, meta


def zone_point(zone):
    check(zone is not None and zone.state not in ("unavailable", "unknown"))
    return coords({"lat": zone.attributes["latitude"], "lon": zone.attributes["longitude"]})


def sync_zones(hass, areas):
    for a in areas:
        if zone := a.get("zone"):
            try:
                a.update(zone_point(hass.states.get(zone)))
                a.pop("paused", None)
            except ValueError, TypeError, KeyError:
                a["paused"] = True


def notification_data(events, path, token):
    ids = [fields["report_id"] for _, _, fields in events if "report_id" in fields]
    link = path + (f"#cwza-{ids[0]}" if ids else "")
    actions = [
        {"action": "URI", "title": "View incident" if ids else "Open Crime Watch", "uri": link}
    ]
    if ids and token:
        actions.append(
            {
                "action": "CWZA_ACK_" + token,
                "title": "Acknowledge first" if len(ids) > 1 else "Acknowledge",
            }
        )
    if ids:
        actions[0]["title"] = "View details"
        actions.append({"action": "URI", "title": "View map", "uri": path + "#cwza-map-" + ids[0]})
    elif topic := next((f.get("topic") for kind, _, f in events if kind == "news"), None):
        link = path + "#cwza-news-" + topic
        actions = [
            {"action": "URI", "title": "View map", "uri": link},
            {"action": "URI", "title": "View details", "uri": path + "#cwza-brief-" + topic},
        ]
    return {"url": link, "clickAction": link, "actions": actions}
