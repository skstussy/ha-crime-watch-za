"""Extra evidence from publisher-supplied RSS only. Never follow a link."""

import hashlib
import html
import re
from datetime import datetime

from .bulletins import EXCLUDE, KNIGHT, checked_date, extract, is_break
from .locality import NAMES, expand, locate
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
    r"\b(?:forced|forcible|broke in|breaking in|broken in|in gebreek|break[-‑– ]?ins?|house[- ]?break\w*|burgl\w+|huisbra\w+|inbra\w+|ingebreek|broken into|broke into)\b",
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


ROBBERY = {
    "Home robbery": r"(?:residents?|family|couple|homeowners?) (?:were |was )?held at gunpoint (?:in|inside) (?:their |the |a |his |her )?(?:home|house)|(?:house|home) robber(?:y|ies)|home invasions?|huisroof|huisrooftog(?:te)?|woningroof|huisrowers|huisrooftogte|woningrooftog(?:te)?",
    "Armed robbery": r"gewapende (?:mans|rowers) het (?:die |n )?(?:gesin|familie) oorval|armed (?:business )?robber(?:y|ies)|robbed (?:at|with) (?:gunpoint|knifepoint)|gewapende (?:roof|rooftog(?:te)?)",
    "Robbery": r"robbery|robberies|robbed|rooftog(?:te)?|beroof|(?:robbers|rowers) (?:target|strike|slaan toe)",
}
ROB_PATTERNS = {k: re.compile(rf"\b(?:{v})\b") for k, v in ROBBERY.items()}
ROB_HINT = re.compile(
    r"\b(?:robb\w+|huisroof\w*|woningroof|gewapende|rooftog\w*|beroof|rowers|home invasion\w*|gunpoint|oorval)\b",
    re.I,
)
ROB_SKIP = re.compile(
    r"\b(?:no (?:signs? of |evidence of |reports? of )?(?:a |an )?(?:reported )?(?:house |home |armed |business )?(?:robber(?:y|ies)|home invasions?)|"
    r"not robbed|no (?:one|residents?|people) (?:was |were )?robbed|robberies (?:fell|down|declined|decreased)|geen (?:gewapende )?(?:rooftog(?:te)?|huisroof|roof)|"
    r"(?:prevent(?:ing)?|avoid) (?:a |an )?(?:armed |house |home )?robber(?:y|ies)|"
    r"robbery (?:statistics|rates?|prevention)|crime stats|safety tips|robbed of (?:a |the )?(?:win|victory|title|medal|goal|chance))\b"
)


def robbery_mention(item, title, summary, source, substitutions, normalise):
    """A single consistent public place and robbery in the same headline or sentence."""
    lead = title + " " + summary
    if source == KNIGHT or ROB_SKIP.search(lead) or EXCLUDE.search(lead):
        return None
    found = {}

    # Avoid assigning a reporting station's suburb to an incident elsewhere.
    def location(text):
        return locate(
            NAMES.sub(
                lambda m: "" if re.match(r" (?:saps|police|precinct)\b", text[m.end() :]) else m[0],
                text,
            ),
            source,
        )

    def consider(sentence):
        if ROB_SKIP.search(sentence) or EXCLUDE.search(sentence):
            return
        kind = next((k for k, rx in ROB_PATTERNS.items() if rx.search(sentence)), None)
        if not kind:
            return
        area, place = location(sentence)
        if place and location(lead + " " + sentence) == (area, place):
            previous = found.get((area, place))
            if previous is None or list(ROBBERY).index(kind) < list(ROBBERY).index(previous):
                found[area, place] = kind

    consider(title)
    for tag in ("description", ENCODED):
        text = OMIT.split(plain(item.findtext(tag)), maxsplit=1)[0]
        if not ROB_HINT.search(text):
            continue
        for part in re.split(r"[\n.!?]+", text)[:120]:
            part = " ".join(part.split())
            if 8 <= len(part) <= 560 and ROB_HINT.search(part):
                consider(expand(normalise(part), substitutions))
    if len(found) == 1:
        (area, place), kind = next(iter(found.items()))
        return kind, area, place
    return None
