"""Match only named public places. Never return free text, addresses or GPS coordinates."""

import json
import re
from functools import cache
from pathlib import Path

# Each entry is a canonical gazetteer name followed by alternate spellings.
PLACES = json.loads(Path(__file__).with_name("place_names.json").read_text(encoding="utf8"))
REGIONS = {
    "Eastern Cape": "oos kaap|ooskaap",
    "Free State": "vrystaat",
    "Gauteng": "tshwane|ekurhuleni",
    "KwaZulu-Natal": "kwazulu natal|kzn|ethekwini",
    "Limpopo": "limpopo",
    "Mpumalanga": "mpumalanga",
    "Northern Cape": "noord kaap|noordkaap",
    "North West": "noordwes",
    "Western Cape": "wes kaap|weskaap|blaauwberg",
}
ALIASES = {
    alias.casefold(): (province, entry.split("|")[0])
    for province, names in PLACES.items()
    for entry in names
    for alias in entry.split("|")
}
NAMES = re.compile(r"\b(?:" + "|".join(sorted(ALIASES, key=len, reverse=True)) + r")\b")
REGION_PATTERNS = {
    name: re.compile(rf"\b(?:{name.lower().replace('-', ' ')}|{aliases})\b")
    for name, aliases in REGIONS.items()
}


@cache
def gazetteer():
    """Build the offline lookup on the parser worker, excluding ambiguous names."""
    rows = json.loads((Path(__file__).parent / "www/places.json").read_text(encoding="utf-8"))
    index = {}
    for name, province, _, _, is_province in rows:
        key = re.sub(r"[\W_]+", " ", name.casefold()).strip()
        if (
            is_province
            or key in ALIASES
            or not 6 <= len(key) <= 48
            or key
            in {
                "george",
                "springs",
                "newcastle",
                "london",
                "washington",
                "national",
                "location",
                "content",
                "south africa",
                "virginia",
                "central",
                "justice",
                "the police",
                "the court",
                "richmond",
                "victoria",
                "harmony",
                "western cape",
                "eastern cape",
                "northern cape",
                "free state",
                "north west",
            }
        ):
            continue
        index.setdefault(key, []).append((province, name))
    return index


def aliases(value):
    """Only literal, distinct alternate names for curated places."""
    if not isinstance(value, str) or len(value) > 320:
        raise ValueError
    result = {}
    for pair in value.split(";") if value else ():
        key, target = (part.strip().casefold() for part in pair.split("="))
        if (
            not re.fullmatch(r"[^\W\d_]{3,24}(?: [^\W\d_]{2,24}){0,2}", key)
            or key in ALIASES
            or target not in ALIASES
            or key in result
            or any(pattern.fullmatch(key) for pattern in REGION_PATTERNS.values())
        ):
            raise ValueError
        result[key] = target
    return result


def expand(text, substitutions):
    if not substitutions:
        return text
    pattern = "|".join(sorted(substitutions, key=len, reverse=True))
    return re.sub(r"\b(?:" + pattern + r")\b", lambda m: substitutions[m[0]], text)


NON_PLACE = re.compile(r" (?:hospital|college|school|estate|road|avenue|drive|main road|street)\b")


def indexed(text, regions):
    tokens = text.split()
    index = gazetteer()
    for i, t in enumerate(tokens):
        if t in {"in", "near", "outside", "at", "around", "by", "naby", "buite", "omgewing"}:
            for size in range(min(4, len(tokens) - i - 1), 0, -1):
                found = index.get(" ".join(tokens[i + 1 : i + 1 + size]))
                if found:
                    matches = found if not regions else [p for p in found if p[0] in regions]
                    following = " " + " ".join(tokens[i + 1 + size : i + 3 + size])
                    if len(matches) == 1 and not NON_PLACE.match(following):
                        yield matches[0]
                    break


def locate(text, source=""):
    """Keep unresolved or contradictory place mentions out of the area layer."""
    regions = {p for p, pattern in REGION_PATTERNS.items() if pattern.search(text)}
    names = {ALIASES[m.group()] for m in NAMES.finditer(text)}
    # The offline index lists only the Free State town. Local Durban publishers
    # also cover a suburb of the same name. Never plot it at the other town.
    if re.search(r"\bvirginia\b", text):
        if re.search(r"\bvirginia (?:road|circle|street|airport|school|avenue|drive)\b", text):
            return "Unspecified", None
        if source in {"Marshall Security", "Northglen News"} or regions == {"KwaZulu-Natal"}:
            names.add(("KwaZulu-Natal", "Virginia"))
        elif regions == {"Free State"}:
            names.add(("Free State", "Virginia"))
        else:
            return "Unspecified", None
    if source and (not names or names == {("Western Cape", "Cape Town")}):
        names.update(indexed(text, regions))
    regions.update(p for p, _ in names)
    if len(regions) != 1:
        return "Unspecified", None
    area = regions.pop()
    places = {n for _, n in names}
    if any(NON_PLACE.match(text, m.end()) for m in NAMES.finditer(text)):
        return "Unspecified", None
    if re.search(
        r"\b(?:nairobi|kenya|australia|adelaide|zimbabwe|zambia|kitwe|canada|united states)\b", text
    ):
        return "Unspecified", None
    if area == "Western Cape" and places - {"Cape Town"}:
        if places & {"Sunningdale", "West Beach"} and not (
            source
            in {
                "Table Talk",
                "Northern News",
                "Atlantic Sun",
                "Athlone News",
                "Plainsman",
                "Constantiaberg Bulletin",
                "People's Post",
                "Cape Argus",
                "Weekend Argus",
                "Cape Times",
                "Daily Voice",
                "Cape Town ETC",
                "Cape Town ETC News",
                "TygerBurger",
                "Cape Town News",
                "IOL Western Cape",
            }
            or places - {"Sunningdale", "West Beach"}
            or REGION_PATTERNS[area].search(text)
        ):
            return "Unspecified", None
        places.discard("Cape Town")
    if (
        area == "KwaZulu-Natal"
        and "Kloof" in places
        and not (
            source == "Blue Security" or "Durban" in places or REGION_PATTERNS[area].search(text)
        )
    ):
        return "Unspecified", None
    if area == "KwaZulu-Natal" and places & {
        "Kloof",
        "Durban North",
        "Virginia",
        "Montclair",
        "Umhlanga",
    }:
        places.discard("Durban")
    if area == "Gauteng" and "Doornpoort" in places:
        places.discard("Pretoria")
    if area == "Western Cape" and "Monte Vista" in places:
        places.discard("Cape Town")
    return area, next(iter(places)) if len(places) == 1 else None


def residential(text):
    """A possible residential reference requires explicit wording."""
    return bool(
        re.search(
            r"\b(?:housebreakings?|house breaking|huisbraak|huisbrake|huisinbrake|huisinbraak|huisbrekers?|woninginbrake|woninginbraak|residential|woning|huis|wonings|houses?|homes?|residence|woonhuis|flat|apartment)\b",
            text,
        )
    ) and not re.search(
        r"\b(?:business|commercial|winkel|besigheid|shop|office|warehouse|factory|school|vehicle|car|non residential|garage|burglar bars)\b",
        text,
    )
