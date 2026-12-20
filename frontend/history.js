import {
  assets,
  esc,
  select,
  pairs,
  button,
  geography,
  distance,
  day,
  now,
  matches,
} from "./ui.js";
import { localise } from "./language.js";
const remote =
  "https://raw.githubusercontent.com/skstussy/ha-crime-watch-za/codex/history-v1/history.json";
const json = async (url) => {
  const response = await fetch(url, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error("Unavailable");
  return response.json();
};
let base,
  latest,
  checked = 0;
export function valid(d, b) {
  if (
    !d ||
    !/^[0-9a-f]{40}$/.test(d.revision) ||
    JSON.stringify(d.codes) !== JSON.stringify(b.codes) ||
    JSON.stringify(d.categories) !== JSON.stringify(b.categories)
  )
    return false;
  if (!Object.keys(b.periods).every((q) => Object.hasOwn(d.periods, q)))
    return false;
  return Object.entries(d.periods).every(
    ([q, row]) =>
      /^20\d\d Q[1-4]$/.test(q) &&
      Object.keys(b.categories).every(
        (c) =>
          Array.isArray(row[c]) &&
          row[c].length === b.codes.length &&
          row[c].every(
            (n) => n === null || (Number.isInteger(n) && n >= 0 && n <= 300000),
          ),
      ),
  );
}
export async function loadHistory(card) {
  if (card.loadingHistory) return;
  card.loadingHistory = true;
  try {
    base ??= Promise.all([
      json(assets + "districts.json"),
      json(assets + "history.json"),
    ]);
    const [geo, b] = await base;
    if (!geo.features.every((f, i) => f.properties.code === b.codes[i]))
      throw Error();
    card.geo = geo;
    card.history = b;
    card.quarter = Object.hasOwn(b.periods, card.quarter)
      ? card.quarter
      : Object.keys(b.periods).sort().at(-1);
    card.historyNote = "Bundled archive";
    if (card.data?.auto_history) {
      const initial = card.quarter === Object.keys(b.periods).sort().at(-1);
      if (!latest || now() - checked > day) {
        try {
          const data = await json(remote);
          if (!valid(data, latest || b)) throw Error();
          latest = data;
          checked = now();
        } catch {
          card.historyNote = "Update unavailable · stored archive";
        }
      }
      if (latest) {
        card.history = latest;
        if (initial) card.quarter = Object.keys(latest.periods).sort().at(-1);
        if (now() - checked <= day) card.historyNote = "Archive checked";
      }
    }
    card.quarter = Object.hasOwn(card.history.periods, card.quarter)
      ? card.quarter
      : Object.keys(card.history.periods).sort().at(-1);
  } catch {
    base = null;
    card.historyNote = "Archive unavailable";
  } finally {
    card.loadingHistory = false;
    if (card.isConnected && card.mode === "district") card.render();
  }
}
const palette = ["#2b617b", "#168576", "#b89b36", "#db6332", "#c42e55"];
const band = (n) =>
  n === null
    ? "#656d7a"
    : palette[n === 0 ? 0 : n < 10 ? 1 : n < 50 ? 2 : n < 100 ? 3 : 4];
export function historyControls(card) {
  if (!card.history)
    return `<p>${card.historyNote || "Loading district boundaries…"}</p>`;
  const latestQuarter = Object.keys(card.history.periods).sort().at(-1);
  const end =
    Date.UTC(+latestQuarter.slice(0, 4), +latestQuarter.at(-1) * 3, 1) / 1000 -
    7200;
  const elapsed = Math.max(0, Math.floor((now() - end) / day));
  return `<div class="split">${select("quarter", "Calendar quarter", pairs(Object.keys(card.history.periods).sort().reverse()), card.quarter)}${select("series", "SAPS category", card.history.categories, card.series)}</div>
 <div class="split">${select("historyShade", "Historical shading", { counts: "Recorded counts", burglary: "Residential burglary heatmap", hotspots: "Hotspots by province" }, card.historyShade || "counts")}<small>Latest district quarter · ${latestQuarter} · ${elapsed} d since quarter end</small></div>
 ${card.historyShade === "burglary" ? "<small>Residential burglary counts · District polygons · Blue 0 · Yellow 1–9 · Gold 10–49 · Orange 50–99 · Red 100+ · Grey unavailable</small>" : card.historyShade === "hotspots" ? "<small>Pink · Highest 10% of reporting districts in each province by count, including positive ties. Grey · Missing data. Counts depend on population and reporting.</small>" : `<div class="legend">${["0", "1–9", "10–49", "50–99", "100+"].map((v, i) => `<span><i style="color:${palette[i]}"></i>${v}</span>`).join("")}<span><i style="color:#656d7a"></i>No data</span></div>`}
 <div id="district" aria-live="polite">Select a district</div>
 <small>Historical SAPS counts for entire police districts. Suburb search uses a place centre. Boundaries are approximate. Counts are not risk ratings.</small>
 <small>${card.historyNote} · <a href="https://github.com/afrith/crime-stats" target="_blank" rel="noopener">SAPS / Stats SA · Adrian Frith ↗</a></small>`;
}
function inside([x, y], ring) {
  let found = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a)
      found = !found;
  }
  return found;
}
function seasonal(card, i) {
  const { history, quarter, series } = card;
  const periods = Object.keys(history.periods)
    .filter((q) => q < quarter)
    .sort();
  const current = history.periods[quarter][series][i];
  const means = [1, 2, 3, 4].map((n) => {
    const values = periods
      .filter((q) => q.endsWith("Q" + n))
      .slice(-5)
      .map((q) => history.periods[q][series][i])
      .filter((n) => n != null);
    return {
      n,
      observations: values.length,
      mean:
        values.length < 2
          ? null
          : values.reduce((a, b) => a + b, 0) / values.length,
    };
  });
  const base = means[Number(quarter.at(-1)) - 1];
  const relative =
    current == null || !base.mean
      ? "—"
      : ((current / base.mean - 1) * 100).toFixed(1) + "%";
  return `<details class="history-breakdown"><summary>Seasonal comparison · ${quarter.slice(-2)} · Prior mean ${base.mean?.toFixed(1) ?? "—"} · Change ${relative}</summary>
 <div class="seasons">${means.map((m) => `<div><strong>Q${m.n}</strong> ${m.mean?.toFixed(1) ?? "—"} <small>n = ${m.observations}</small></div>`).join("")}</div>
 <small>Mean recorded count for up to five previous instances of each calendar quarter. At least two observations required.</small></details>`;
}

function hotspots(geo, values) {
  const provinces = new Map();
  values.forEach((v, i) => {
    if (v == null) return;
    const p = geo.features[i].properties.province;
    if (!provinces.has(p)) provinces.set(p, []);
    provinces.get(p).push(v);
  });
  const cuts = new Map();
  for (const [p, ns] of provinces) {
    if (ns.length < 10) continue;
    ns.sort((a, b) => b - a);
    cuts.set(p, ns[Math.ceil(ns.length / 10) - 1]);
  }
  return values.map((v, i) =>
    v == null
      ? "#656d7a"
      : v > 0 && v >= cuts.get(geo.features[i].properties.province)
        ? "#db3262"
        : "#2b617b",
  );
}

function rolling(card, i, offset = 0) {
  const { history, quarter, series } = card;
  const k = +quarter.slice(0, 4) * 4 + Number(quarter.at(-1)) - 1 - offset;
  let sum = 0;
  for (let j = k - 3; j <= k; j++) {
    const n =
      history.periods[Math.floor(j / 4) + " Q" + ((j % 4) + 1)]?.[series]?.[i];
    if (n == null) return null;
    sum += n;
  }
  return sum;
}
function comparePlaces(card, i) {
  const features = card.geo.features;
  const other = card.compareDistrict;
  const choices = (card.districtChoices ??= Object.fromEntries(
    features
      .map(({ properties: p }, j) => ["d" + j, p.name + " · " + p.province])
      .sort((a, b) => a[1].localeCompare(b[1])),
  ));
  const j = Number(other?.slice(1));
  const table = [i, ...(j !== i && features[j] ? [j] : [])]
    .map(
      (k) =>
        `<p>${esc(features[k].properties.name)} · ${rolling(card, k, 4) ?? "—"} → ${rolling(card, k) ?? "—"}</p>`,
    )
    .join("");
  if (!card.comparing)
    return button("comparePlaces", "Compare police districts", "", "link");
  return `${select("compareDistrict", "Compare police districts", { "": "Choose another district", ...choices }, other || "")}${button("comparePlaces", "Close comparison", "", "link")}<small>Previous → selected 12 months · Four complete quarters required · Counts only</small>${table}`;
}
function trend(card, i, province) {
  const { history, series, quarter, geo } = card;
  const index = Number(quarter.slice(0, 4)) * 4 + Number(quarter.at(-1)) - 1;
  const points = Array.from({ length: 8 }, (_, x) => {
    const k = index - 7 + x;
    const q = `${Math.floor(k / 4)} Q${(k % 4) + 1}`;
    return { q, n: history.periods[q]?.[series]?.[i] ?? null };
  });
  const top = Math.max(1, ...points.map((p) => p.n ?? 0));
  const sum = (values) =>
    values.every((p) => p.n !== null)
      ? values.reduce((a, b) => a + b.n, 0)
      : null;
  const delta = (n, prev) => {
    if (n == null || prev == null) return "—";
    const d = n - prev;
    const sign = d > 0 ? "+" : "";
    return (
      sign + d + (prev ? ` (${sign}${((d / prev) * 100).toFixed(1)}%)` : "")
    );
  };
  const recent = sum(points.slice(4)),
    previous = sum(points.slice(0, 4));
  function aggregate(local) {
    const ns = history.periods[quarter][series].filter(
      (_, j) => !local || geo.features[j].properties.province === province,
    );
    const available = ns.filter((n) => n != null);
    return `${available.length ? available.reduce((a, b) => a + b, 0).toLocaleString("en-ZA") : "—"} · ${available.length}/${ns.length}${available.length < ns.length ? " · Partial" : ""}`;
  }
  return `<div class="trend">${points.map(({ q, n }) => `<div title="${q} · ${n ?? "—"}"><span>${n ?? "—"}</span><i style="height:${n ? Math.max(2, Math.round((44 * n) / top)) : 0}px"></i><small>${q.slice(2)}</small></div>`).join("")}</div>
 <div class="source-info"><span>Quarter change · ${delta(points[7].n, points[6].n)}</span><span>Annual change · ${delta(points[7].n, points[3].n)}</span><span>Four quarters · ${recent ?? "—"} · ${delta(recent, previous)}</span></div>
 <small>Selected quarter · Districts reporting · ${esc(province)} · ${aggregate(true)} · ZA · ${aggregate(false)}</small><details><summary>Rolling 12 months</summary>${points
   .slice(-5)
   .map(({ q }, j) => `<small>${q} · ${rolling(card, i, 4 - j) ?? "—"}</small>`)
   .join("")}</details>${seasonal(card, i)}${comparePlaces(card, i)}`;
}

export function districts(card, map) {
  if (!card.history) return;
  const { geo, history, quarter, series } = card;
  const values = history.periods[quarter][series];
  const colours =
    card.historyShade === "hotspots"
      ? hotspots(geo, values)
      : card.historyShade === "burglary"
        ? values.map((n) =>
            n == null
              ? "#656d7a"
              : n === 0
                ? "#334b7b"
                : n < 10
                  ? "#fff599"
                  : n < 50
                    ? "#f7af42"
                    : n < 100
                      ? "#ec6426"
                      : "#c01630",
          )
        : values.map(band);
  const layers = [];
  let selected;
  const display = (card.showDistrict = (i) => {
    card.districtIndex = i;
    if (selected) selected.setStyle({ weight: 1, color: "#e5edf0" });
    const f = geo.features[i];
    const out = card.root.querySelector("#district");
    if (!out) return;
    if (!f) {
      out.textContent = "Select a district";
      localise(out, card.af);
      return;
    }
    selected = layers[i];
    selected.setStyle({ weight: 3, color: "#fdf4a8" }).bringToFront();
    const prior =
      history.periods[Number(quarter.slice(0, 4)) - 1 + quarter.slice(4)]?.[
        series
      ]?.[i];
    out.innerHTML = `<strong>${esc(f.properties.name)} · ${esc(f.properties.province)}</strong> &nbsp; ${quarter} · ${values[i] ?? "—"} <span>${prior == null ? "" : " · Prior year " + prior}</span>${trend(card, i, f.properties.province)}`;
    localise(out, card.af);
  });
  geo.features.forEach((f, i) => {
    const polygons =
      f.geometry.type === "Polygon"
        ? [f.geometry.coordinates]
        : f.geometry.coordinates;
    const layer = L.polygon(
      polygons.map((poly) => poly.map((r) => r.map(([x, y]) => [y, x]))),
      {
        weight: 1,
        color: "#e5edf0",
        opacity: 0.72,
        fillColor: colours[i],
        fillOpacity: 0.57,
        bubblingMouseEvents: false,
      },
    )
      .on("click", () => display(i))
      .addTo(map);
    layers.push(layer);
  });
  const find = () => {
    const p = map.getCenter();
    display(
      layers.findIndex((l, i) => {
        if (!l.getBounds().contains(p)) return false;
        const g = geo.features[i].geometry;
        return (g.type === "Polygon" ? [g.coordinates] : g.coordinates).some(
          (poly) =>
            inside([p.lng, p.lat], poly[0]) &&
            !poly.slice(1).some((r) => inside([p.lng, p.lat], r)),
        );
      }),
    );
  };
  map.on("moveend", find);
  find();
}
export async function suburbs(card, map, rows) {
  const [places] = await geography();
  if (card.map !== map) return;
  const buckets = new Map(),
    index = new Map();
  for (const place of places) {
    const [, , lat, lon, province] = place;
    if (province) continue;
    const k = Math.floor(lat * 10) * 1000 + Math.floor(lon * 10);
    if (!index.has(k)) index.set(k, []);
    index.get(k).push(place);
  }
  for (const r of rows) {
    let nearest,
      d = 2;
    const cell = Math.floor(r.lat * 10) * 1000 + Math.floor(r.lon * 10);
    for (const dx of [-1000, 0, 1000])
      for (const dy of [-1, 0, 1])
        for (const place of index.get(cell + dx + dy) || []) {
          const [, , lat, lon, prov] = place;
          if (
            prov ||
            Math.abs(lat - r.lat) > 0.02 ||
            Math.abs(lon - r.lon) > 0.024
          )
            continue;
          const km = distance(r, { lat, lon })[0];
          if (km < d) {
            nearest = place;
            d = km;
          }
        }
    if (nearest) buckets.set(nearest, (buckets.get(nearest) || 0) + 1);
  }
  let mapped = 0;
  if (buckets.size)
    L.heatLayer(
      Array.from(buckets, ([[, , lat, lon], n]) => [
        lat,
        lon,
        Math.min(1, n / 5),
      ]),
      { radius: 34, maxZoom: 12, minOpacity: 0.4 },
    ).addTo(map);
  for (const [[label, , lat, lon], count] of buckets) {
    mapped += count;
    L.circleMarker([lat, lon], {
      radius: Math.min(38, 10 + Math.sqrt(count) * 3),
      fillColor: band(count),
      fillOpacity: 0.85,
      weight: 1,
      color: "#fff",
      bubblingMouseEvents: false,
    })
      .bindTooltip(esc(label) + " · " + count, {
        permanent: true,
        direction: "top",
      })
      .addTo(map);
  }
  const note = card.root.querySelector("#suburbCount");
  const comparison = card.root.querySelector("#suburbCompare");
  if (comparison && buckets.size > 1)
    comparison.innerHTML = `<details><summary>Compare suburbs</summary><small>Up to ten places by report count · Different coverage and populations</small>${[
      ...buckets,
    ]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(
        ([[name, province], n]) =>
          `<p>${esc(name)} · ${esc(province)} · ${n}</p>`,
      )
      .join("")}</details>`;
  if (note) note.textContent = mapped + " / " + rows.length;
}
export function timeline(card, rows) {
  if (!rows.length) return "";
  return `<div class="play">${button("play", card.playing ? "Pause" : "Play")}<input aria-label="Timeline" name="frame" type="range" min="0" max="24" value="${card.frame}"><small id="time"></small></div>`;
}
export function activity(card) {
  const rows = card.data.reports.filter(
    (r) =>
      matches(card.active, r) &&
      (card.source === "all" || card.source === r.source) &&
      r.time > now() - 29 * day,
  );
  const current = rows.filter((r) => r.time > now() - day).length;
  const past = rows.length - current;
  const enough =
    past >= 28 &&
    new Set(rows.slice(current).map((r) => Math.floor((now() - r.time) / day)))
      .size >= 14;
  const fresh =
    card.data.metrics.availability === "Available" &&
    !Object.keys(card.data.online || {}).length;
  const status = !enough
    ? "Insufficient history"
    : !fresh
      ? "Limited coverage"
      : current >= Math.max(5, (past / 28) * 3)
        ? "Increased reporting"
        : current === 0
          ? "No recent reports"
          : "Within reporting range";
  return `<div class="activity"><strong>${status}</strong><span>${current} / 24 h · ${(past / 28).toFixed(1)} / day (28 d)</span><span>${enough && fresh ? "Moderate confidence" : "Low confidence"} · Report volume only</span></div>`;
}
