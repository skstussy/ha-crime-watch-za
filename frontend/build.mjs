import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const out = "custom_components/crime_watch_za/www/";
const read = (p) =>
  readFileSync("node_modules/" + p, "utf8").replace(
    /^\/\/# sourceMappingURL=.*$/gm,
    "",
  );
const vendor = [
  read("leaflet/dist/leaflet-src.js").replace("window.L = exports;", ""),
  read("leaflet.markercluster/dist/leaflet.markercluster.js"),
  read("leaflet.heat/dist/leaflet-heat.js").replace(
    "window.simpleheat=t",
    "simpleheat=t",
  ),
];
const css = [
  "leaflet/dist/leaflet.css",
  "leaflet.markercluster/dist/MarkerCluster.css",
]
  .map(read)
  .join("\n")
  .replace(/url\(images[^)]*\)/g, "none");
await build({
  entryPoints: ["frontend/card.js"],
  bundle: true,
  format: "iife",
  target: "es2022",
  minify: true,
  define: { LEAF_CSS: JSON.stringify(css) },
  loader: { ".css": "text", ".svg": "text" },
  banner: {
    js:
      "(()=>{ const L={},exports=L,module={exports:L}; let simpleheat;\n" +
      vendor.join("\n;\n") +
      "\n;",
  },
  footer: { js: "})();" },
  outfile: out + "crime-watch-za.js",
});
writeFileSync(
  out + "NOTICE.txt",
  [
    "leaflet/LICENSE",
    "leaflet.markercluster/MIT-LICENCE.txt",
    "leaflet.heat/LICENSE",
    "lucide/LICENSE",
    "h3-js/LICENSE",
    "h3-js/NOTICE",
  ]
    .map((p) => p + "\n" + read(p))
    .join("\n\n") +
    "\nGeoNames ZA (selected, rounded) https://www.geonames.org/ CC BY 4.0 https://creativecommons.org/licenses/by/4.0/\nMade with Natural Earth. Public domain.\nHistorical statistics: SAPS. Police districts: Statistics South Africa, Census 2022. Cleaning by Adrian Frith (PDDL 1.0), https://github.com/afrith/crime-stats. Quarterly aggregation and simplified boundaries by Crime Watch ZA. See docs/sources.md.",
);
