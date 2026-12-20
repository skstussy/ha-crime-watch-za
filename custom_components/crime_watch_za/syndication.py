"""Extra evidence from publisher-supplied RSS only. Never follow a link."""

import hashlib
import html
import re
from datetime import datetime

from .bulletins import EXCLUDE, KNIGHT, checked_date, extract, is_break
from .locality import expand, locate
from .model import SAST

ENCODED = "{http://purl.org/rss/1.0/modules/content/}encoded"
ENTRY = re.compile(
    r"\b(\d{1,2}) ([a-z]+) (20\d{2})\s+[–—-]\s+(\d{1,2}:\d{2}|time not confirmed)\s+[–—-]\s+", re.I
)
# Explicit service area names in the parenthesised locality field only.
AREA = re.compile(
    r"^[^()]{1,135}\((Howick|Hilton|Merrivale|Cedara)(?:\s+[–—-]\s+([^()]{1,50}))?\)", re.I
)
STORY = re.compile(
    r"\b(?:forced|forcible|in gebreek|break[-‑– ]?ins?|house[- ]?break\w*|burgl\w+|huisbra\w+|inbra\w+|ingebreek|broken into|broke into)\b",
    re.I,
)
OMIT = re.compile(
    r"\b(?:read more|also read|related (?:posts|stories|articles)|lees ook|you may also like)\b",
    re.I,
)


def plain(value):
    """Bound work and discard markup, including media links."""
    text = html.unescape((value or "")[:32000])
    text = re.sub(r"<(?:br|/p|/li|/div)\b[^>]{0,500}>", "\n", text, flags=re.I)
    return re.sub(r"<[^>]{0,1500}>", " ", text)


def digest_entries(item, stamp, now):
    """Separate Knight's multi-event bulletins. Ignore surrounding totals and ambiguous locations."""
    text = " ".join(plain(item.findtext("description")).split())
    starts = list(ENTRY.finditer(text))
    for pos, m in enumerate(starts[:80]):
        day, month, year, clock = m.groups()
        date = checked_date(day, month.lower(), year, stamp)
        if not date or date < datetime.fromtimestamp(now - 29 * 86400, SAST).date().isoformat():
            continue
        event = text[m.end() : starts[pos + 1].start() if pos + 1 < len(starts) else None]
        location = AREA.match(event)
        if not location:
            continue
        place = location[1].title()
        context = (location[2] or "").lower()
        body = event[location.end() :][:900].casefold()
        body = re.sub(r"\bbreak[-‑–]in", "breakin", body)
        body = re.sub(r"[\W_]+", " ", body)
        if not is_break(body) or not re.search(
            r"\b(?:report(?:ing|ed)?|confirm(?:s|ed)?|responded|attended)\b", body
        ):
            continue
        # Identity excludes names, addresses and raw text. Same slot merges conservatively.
        key = hashlib.sha256(f"{KNIGHT}/{date}/{clock}/{place}".encode()).hexdigest()
        yield dict(
            key=key,
            place=place,
            area="KwaZulu-Natal",
            published=stamp,
            source=KNIGHT,
            residential=context.startswith("residential"),
            reported_day=date,
        )


def passage(item, title, summary, stamp, source, substitutions, normalise):
    """Require a named suburb and break-in together in the same short passage."""
    if not source or source == KNIGHT or EXCLUDE.search(title + " " + summary):
        return None
    results = {}
    for tag in ("description", ENCODED):
        raw = OMIT.split(plain(item.findtext(tag)), maxsplit=1)[0]
        if not STORY.search(raw):
            continue
        for sentence in re.split(r"[\n.!?]+", raw)[:120]:
            sentence = " ".join(sentence.split())
            if not 8 <= len(sentence) <= 560 or OMIT.search(sentence) or not STORY.search(sentence):
                continue
            fragment = expand(normalise(sentence), substitutions)
            hit = extract(source, title, fragment, stamp)
            if not hit or locate(fragment, source)[1] != hit["place"]:
                continue
            # Never borrow a different story's place, date or residential status.
            region, named = locate(title + " " + summary + " " + fragment, source)
            if (region, named) != (hit["area"], hit["place"]):
                continue
            results[named] = hit
    return next(iter(results.values())) if len(results) == 1 else None
