"""Bounded local indexes of public break-in and robbery mentions, independent of HA incident data."""

import hashlib
import json
import re
from datetime import date, datetime
from functools import cache
from pathlib import Path

from .locality import NAMES, locate, residential
from .model import DAY, SAST

CRIME = "Accidents.co.za Crime"
KNIGHT = "Knight Security Solutions"
BLUE = "Blue Security"
MAX_PAGES = 18
LIMIT = 500
BURGLARY = (
    r"(?:intruders?|thieves|burglars?|suspects?) (?:gained (?:access|entry)|entered (?:a |the )?(?:house|home)) through (?:a |the )?(?:window|door)|"
    r"(?:suspects?|intruders?) forced open (?:a |the )?security gate and entered (?:a |the )?(?:house|home|residence)|"
    r"inbrekers het toegang tot (?:die |n )?(?:woning|huis) verkry|"
    r"(?:forced (?:their |his |her )?(?:way|entry) into|gained (?:forced |forcible )entry (?:to|into)) "
    r"(?:(?:a|an|the|his|her|their) )?(?:residential |private |family )?(?:house|home|flat|apartment|residence)|"
    r"by (?:n |die )?(?:huis|woning|woonhuis) in gebreek|"
    r"(?:broke|breaking|broken|breaks?) (?:in to|into) (?:a |an |the |their |his |her )?(?:family |residential |private )?(?:house|home|flat|apartment|residence|dwelling|townhouse)|"
    r"(?:intruders?|thieves|burglars?) (?:broke in|forced (?:open |entry through )(?:a |the )?(?:window|door) (?:of |at |to )(?:a |the )?(?:house|home|flat|residence))|"
    r"(?:house|home|flat|apartment|residence|dwelling|townhouse) (?:had been|were|was being) broken into|"
    r"(?:by|in) (?:n |die )?(?:huis|woning|woonhuis) ingebreek|"
    r"housebreak(?:ings?|ers?)|house breaking|breakins?|break ins|"
    r"break in (?:at|near|overnight|outside|in|reported|suspect|attempt|spree|wave|incident|response)|"
    r"break in (?:[a-z]+ ){1,3}(?:home|house|apartment)|"
    r"(?:residential|home|house) break in|"
    r"(?:house|home|flat|apartment|residence) (?:was |has been )?broken into|"
    r"burglar(?:y|ies|s)?(?! bars?\b)|burgled|burglarised|burglarized|"
    r"huisbrake|huisbraak|inbrake|inbraak|ingebreek|inbrekers?|woninginbrake|woninginbraak|"
    r"huisinbrake|huisinbraak|huisbrekers?|burglaries at homes|breaking and entering"
)
BREAK = re.compile(rf"\b(?:{BURGLARY})\b")
VEHICLE = re.compile(
    r"\b(?:(?:vehicles?|cars?|motors?|motorvoertuig|voertuig|auto) (?:window|door|break ins?|breakins?|burglar(?:y|ies)|inbraak|inbrake)|"
    r"(?:breakins?|break ins?|breaking into|broke into|inbraak) (?:from |at |in |by |into )?(?:a |the |[ns] )?(?:vehicles?|cars?|motors?|voertuig))\b"
)
EXCLUDE = re.compile(
    r"\b(?:no (?:reported )?(?:breakins?|burglaries|housebreakings?|burglary|housebreaking)|"
    r"(?:prevent|avoid|tips (?:for|to)|prevention of) (?:home |house |residential )?(?:breakins?|burglaries|housebreakings?|burglary|housebreaking)|"
    r"no (?:residential|house|home) breakins?|no burglaries|no housebreakings?|"
    r"how to (?:protect|secure)|holiday (?:safety|security)|home security tips|"
    r"preventing (?:home |house |residential )?(?:breakins?|housebreakings?|burglaries|burglary)|"
    r"no (?:forced entry|reported (?:house|home|residential) breakins?)|"
    r"no (?:signs?|evidence) of (?:a )?break in|"
    r"no intruders|no one broke in|no one broke into|no (?:house|home) was broken into|crime stats|crime trends report|home protection tips|safety tips|prevention tips|burglary rates?|"
    r"no (?:evidence|signs?) of (?:a )?(?:breakin|burglary|forced entry)|"
    r"crime statistics|burglary statistics|breakin prevention|geen (?:huisbrake|inbrake|huisbraak|inbraak)|wenke teen inbrake|inbraakvoorkoming|burglar alarms?|how to stop breakins|burglary prevention)\b"
)
MONTHS = (
    "january february march april may june july august september october november december".split()
)


def is_break(text):
    # A reference to tools alone need not describe a break-in.
    text = re.sub(r"\b(?:housebreaking|breakin|burglary) (?:tools?|implements?)\b", "", text)
    return bool(BREAK.search(text)) and not VEHICLE.search(text) and not EXCLUDE.search(text)


def stated_day(source, summary, stamp, place):
    """Only use supported publishers with an explicit matching area and date."""
    if source == BLUE and place:
        location = re.search(r"\barea (.+?) date \d", summary)
    elif source == CRIME and place and summary.startswith("incident report "):
        location = re.search(r"\blocation (.+?) date \d", summary)
    else:
        return None
    dates = re.findall(r"\bdate (\d{1,2}) ([a-z]+) (\d{4})\b", summary)
    if len(dates) != 1 or not location or locate(location[1], source)[1] != place:
        return None
    return checked_date(*dates[0], stamp)


def checked_date(day, month, year, stamp):
    try:
        value = date(int(year), MONTHS.index(month) + 1, int(day))
    except ValueError:
        return None
    published = datetime.fromtimestamp(stamp, SAST).date()
    return value.isoformat() if 0 <= (published - value).days < 30 else None


def extract(source, title, summary, stamp):
    """Resolve the combined headline and short RSS lead conservatively."""
    text = title + " " + summary
    if not is_break(text):
        return None
    # Strip only a named station role, leaving actual conflicting localities unresolved.
    text = NAMES.sub(
        lambda m: "" if re.match(r" (?:saps|police|precinct)\b", text[m.end() :]) else m[0], text
    )
    area, place = locate(text, source)
    if not place:
        return None
    if source == BLUE and (location := re.search(r"\barea (.+?) date \d", summary)):
        if locate(location[1], source) != (area, place):
            return None
    key = hashlib.sha256(title.encode()).hexdigest()
    return dict(
        key=key,
        place=place,
        area=area,
        published=stamp,
        source=source,
        residential=residential(text),
        reported_day=stated_day(source, summary, stamp, place),
    )


@cache
def centres():
    """Keep ambiguous public place centres out of radius results."""
    points = {}
    for name, province, lat, lon, region in json.loads(
        (Path(__file__).parent / "www/places.json").read_text(encoding="utf8")
    ):
        if not region:
            points.setdefault((name, province), set()).add((lat, lon))
    return {k: next(iter(v)) for k, v in points.items() if len(v) == 1}


def update_window(previous, incoming, now):
    """Store only classifications and an exact-title digest. No search terms or URLs."""
    rows = {}
    for item in [*previous, *incoming]:
        if not now - 30 * DAY <= item["published"] <= now + 120:
            continue
        rows[item["key"], item["published"], item["source"], item["place"], item.get("topic")] = (
            item
        )
    return sorted(rows.values(), key=lambda i: -i["published"])[:LIMIT]


def display(rows, *, robbery=False):
    """Merge syndication copies without sending hashes or reader locations to the card."""
    grouped = {}
    results = []
    for item in sorted(rows, key=lambda r: -r["published"]):
        k = (item.get("story", item["key"]), item["place"], item["area"], item.get("topic"))
        if k in grouped and grouped[k]["published"] - item["published"] < DAY:
            row = grouped[k]
            if item["source"] not in row["sources"]:
                row["sources"].append(item["source"])
            continue
        row = {key: item[key] for key in ("published", "area", "place")}
        for key in ("found", "archive", "reported_day"):
            if item.get(key):
                row[key] = item[key]
        if item.get("follow_up"):
            row["follow_up"] = True
        if robbery:
            row["topic"] = item["topic"]
        else:
            row.update(residential=item["residential"], reported_day=item["reported_day"])
        point = centres().get((item["place"], item["area"]))
        if point:
            row["centre"] = dict(zip(("lat", "lon"), point, strict=True))
        row["sources"] = [item["source"]]
        grouped[k] = row
        results.append(row)
    return results
