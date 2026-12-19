"""Build numeric district series, never event points, from afrith/crime-stats."""

import csv
import json
import sys
from collections import defaultdict
from pathlib import Path

CODES = {
    "21": "Burglary at residential premises",
    "24": "Theft of motor vehicle and motorcycle",
    "25": "Theft out of or from motor vehicle",
    "34": "Carjacking",
    "38": "Robbery at residential premises",
    "19": "Common assault",
    "28": "Malicious damage to property",
    "29": "Commercial crime",
    "1": "Murder",
}
OUT = Path("custom_components/crime_watch_za/www")


def boundaries(path):
    import sqlite3

    import shapely

    with sqlite3.connect(f"file:{path}?mode=ro", uri=True) as db:
        rows = db.execute(
            "SELECT code,name,prov_code,geom FROM police_stations ORDER BY code"
        ).fetchall()
    shapes = [shapely.from_wkb(row[3][40:]) for row in rows]
    if not shapely.coverage_is_valid(shapes):
        raise ValueError("Invalid coverage")
    shapes = shapely.coverage_simplify(shapes, 0.001)
    records = []
    for (code, name, province, _), g in zip(rows, shapes, strict=True):
        geom = shapely.geometry.mapping(shapely.set_precision(g, 0.0001))
        records.append(
            {
                "type": "Feature",
                "properties": {"code": code, "name": name, "province": province},
                "geometry": geom,
            }
        )
    (OUT / "districts.json").write_text(
        json.dumps({"type": "FeatureCollection", "features": records}, separators=(",", ":")),
        encoding="utf8",
    )


def series(path, revision):
    features = json.loads((OUT / "districts.json").read_text(encoding="utf8"))["features"]
    districts = {f["properties"]["code"]: f["properties"]["province"] for f in features}
    groups = defaultdict(dict)
    with path.open(encoding="utf-8-sig", newline="") as file:
        reader = csv.reader(file)
        if next(reader) != [
            "province",
            "station_code",
            "station_name",
            "crime_code",
            "crime_name",
            "year",
            "month",
            "crime_count",
        ]:
            raise ValueError("Schema changed")
        for province, code, _, category, label, y, m, n in reader:
            if category not in CODES:
                continue
            if (
                districts.get(code) != province
                or label != CODES[category]
                or not 1 <= int(m) <= 12
                or not 2020 <= int(y) <= 2100
                or not 0 <= int(n) <= 100000
            ):
                raise ValueError(f"Unexpected source row {code} {category}")
            q = f"{y} Q{(int(m) - 1) // 3 + 1}"
            vals = groups[q, category, code]
            if m in vals:
                raise ValueError("Duplicate observation")
            vals[m] = int(n)
    periods = sorted({q for q, _, _ in groups})
    data = {}
    for q in periods:
        data[q] = {}
        for cat in CODES:
            values = [groups[q, cat, c] for c in districts]
            data[q][cat] = [sum(v.values()) if len(v) == 3 else None for v in values]
            if sum(n is not None for n in data[q][cat]) < len(values) * 0.95:
                raise ValueError("Incomplete quarter")
    if len(periods) < 23:
        raise ValueError("Truncated series")
    result = {"revision": revision, "codes": list(districts), "categories": CODES, "periods": data}
    target = OUT / "history.json"
    if target.exists() and not set(json.loads(target.read_text())["periods"]) <= set(periods):
        raise ValueError("Historical periods removed")
    target.write_text(json.dumps(result, separators=(",", ":")), encoding="utf8")
    print(len(periods), periods[-1], len(districts), sum(n or 0 for n in data[periods[-1]]["1"]))


if __name__ == "__main__":
    if len(sys.argv) > 3:
        boundaries(Path(sys.argv[3]))
    series(Path(sys.argv[1]), sys.argv[2])
