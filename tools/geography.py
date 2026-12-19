"""Reduce Natural Earth 10m shapefiles to a small offline reference map."""

import json
import sys
from pathlib import Path

import shapefile
from shapely import set_precision
from shapely.geometry import box, mapping, shape

bounds = (15, -36, 34, -21)
result = {}
for layer in ["admin_1_states_provinces", "roads", "urban_areas"]:
    geoms = []
    with shapefile.Reader(str(Path(sys.argv[1]) / (layer + ".zip"))) as sf:
        for r in sf.iterShapeRecords(bbox=bounds):
            if layer.startswith("admin") and r.record.iso_a2 != "ZA":
                continue
            g = shape(r.shape.__geo_interface__).intersection(box(*bounds)).simplify(0.001)
            if g.is_empty:
                continue
            geoms.append(mapping(set_precision(g, 0.0001)))
    result[layer.split("_")[0]] = {"type": "GeometryCollection", "geometries": geoms}
    print(layer, len(geoms))
Path("custom_components/crime_watch_za/www/base.json").write_text(
    json.dumps(result, separators=(",", ":"))
)
