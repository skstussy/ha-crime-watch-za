"""Run with a GeoNames ZA.zip argument to regenerate the offline search index."""

import json
import sys
import zipfile
from pathlib import Path

with zipfile.ZipFile(sys.argv[1]) as z:
    rows = [line.decode().split("\t") for line in z.open("ZA.txt")]
provinces = {r[10]: r[1] for r in rows if r[7] == "ADM1"}
places = [
    [
        r[1],
        provinces[r[10]],
        round(float(r[4]), 4),
        round(float(r[5]), 4),
        r[7] == "ADM1",
    ]
    for r in sorted(
        rows,
        key=lambda r: (r[7] == "ADM1", int(r[14] or 0), r[7] != "PPLX"),
        reverse=True,
    )
    if (r[6] == "P" or r[7] == "ADM1") and r[10] in provinces and float(r[4]) >= -35
]
# Public suburb centre from https://en.wikipedia.org/wiki/Parklands,_Western_Cape
if not any(p[:2] == ["Parklands", "Western Cape"] for p in places):
    places.append(["Parklands", "Western Cape", -33.8144, 18.5025, False])
# © OpenStreetMap contributors, ODbL. Nodes 262710078 and 9172273622.
for point in [
    ["Meyersdal", "Gauteng", -26.2942, 28.0975, False],
    ["Sunningdale", "Western Cape", -33.8095, 18.4888, False],
]:
    if not any(p[:2] == point[:2] for p in places):
        places.append(point)
assert len(provinces) == 9
Path("custom_components/crime_watch_za/www/places.json").write_text(
    json.dumps(places, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
)
print(len(places))
