import {
  button,
  day,
  distance,
  esc,
  geography,
  matches,
  now,
  select,
  stamp,
} from "./ui.js";

const forge = "FORGE Map";
export const age = (t) => {
  if (!t) return "No update yet";
  const seconds = Math.max(0, now() - t);
  return seconds < 3600
    ? Math.floor(seconds / 60) + " min"
    : seconds < day
      ? Math.floor(seconds / 3600) + " h"
      : Math.floor(seconds / day) + " d";
};
export function confidence(card, rows) {
  const data = card.data;
  const feeds = Object.entries(data.online || {})
    .filter(([name]) => card.source === "all" || name === card.source)
    .map(([, v]) => v);
  if (
    (card.source === "all" || card.source === "Watch feed") &&
    data.feed?.status
  )
    feeds.push(data.feed);
  if (
    (card.source === "all" || card.source === "HA feed") &&
    data.sensor?.status
  )
    feeds.push(data.sensor);
  const unavailable = feeds.filter((f) => f.status === "Unavailable").length;
  const newest = rows[0]?.time;
  const recent = newest && now() - newest <= day;
  const outdated =
    newest ||
    (feeds.length &&
      feeds.every((f) => f.status === "Delayed" || f.status === "Waiting") &&
      feeds.some((f) => f.status === "Delayed"));
  const [text, tone] =
    unavailable && unavailable === feeds.length
      ? ["Data source unavailable", "red"]
      : unavailable
        ? ["Limited reporting coverage", "amber"]
        : recent
          ? ["Recent reports available", "mint"]
          : outdated
            ? ["Outdated data", "amber"]
            : feeds.some((f) => f.status === "Available")
              ? ["Limited reporting coverage", "amber"]
              : ["Insufficient information", ""];
  return `<div class="scope-status"><strong class="${tone}">${text}</strong><span>${newest ? "Latest matching report · " + age(newest) : "No matches for these filters"}${unavailable ? " · Unavailable sources · " + unavailable : ""}</span><small>Timed reports only · Coverage cannot establish safety</small></div>`;
}

const coastal = [
  "Parklands",
  "Parklands North",
  "Table View",
  "Bloubergstrand",
  "Sunningdale",
  "West Beach",
];
export function parklands(data) {
  const b = data.briefing;
  if (!b) return "<small>Enable national news to check local mentions.</small>";
  const outlets = Object.entries(b.feeds).filter(
    ([name]) => name !== "alerts.live",
  );
  const working = outlets.filter(([, v]) => v.status === "Available");
  const local = b.groups.filter(
    (g) =>
      g.area === "Western Cape" &&
      coastal.includes(g.place) &&
      !g.sources.includes("alerts.live"),
  );
  const related = local.filter(
    (g) =>
      g.topic === "Housebreaking" &&
      ["Parklands", "Parklands North"].includes(g.place),
  );
  const sum = (groups) => groups.reduce((s, g) => s + g.count, 0);
  return `<div class="benchmark"><strong>Parklands break-in check</strong>
 <small>Parklands and Parklands North · Current RSS snapshots · Published within 30 days</small>
 <div class="source-info"><b>${working.length || related.length ? sum(related) : "—"} · Break-in mentions</b><span>${working.length || related.length ? sum(related.filter((g) => g.residential)) : "—"} · Possible residential</span><span>${working.length}/${outlets.length} · RSS feeds available</span></div>
 ${working.length < outlets.length ? "<small>Unavailable sources may show cached results.</small>" : ""}
 <small>${related.length ? "Latest mention · " + stamp(related[0].latest) + " SAST" : "Local break-ins may be missing from public news."} Individual cases cannot be inferred from these counts.</small>
 ${local.length ? `<details><summary>Wider Table View area · All topics</summary><div class="scroll">${local.map((g) => `<p>${esc(g.place)} · ${esc(g.topic)} × ${Number(g.count)}<small>${esc(g.sources.join(" + "))} · ${stamp(g.latest)} SAST</small></p>`).join("")}</div></details>` : ""}</div>`;
}

export function datedRows(card) {
  const start = stamp(now() - (Number(card.dateDays || 30) - 1) * day).slice(
    0,
    10,
  );
  return (card.data.online?.[forge]?.dated || []).filter(
    (r) => r.date >= start && matches(card.active, { ...r, category: "other" }),
  );
}
export function dateControls(card) {
  const source = card.data.online?.[forge];
  const rows = datedRows(card);
  return `<div class="split"><div><strong>FORGE Map · Date only</strong><br><small>${source ? esc(source.status) + " · Last successful check · " + stamp(source.checked) : "Disabled"} · Unverified · SAST</small></div>
 ${select("dateDays", "Calendar days including today", { 7: "7 days", 30: "30 days", 90: "90 days", 365: "365 days" }, card.dateDays || 30)}</div>
 <small>Approximate location · Unknown time · Watch radius, uncertainty, watch categories and calendar days apply. Excluded from timed reports and alerts.</small>
 <details class="dated"><summary>Matching reports · ${rows.length} / ${source?.dated?.length || 0}</summary><div class="scroll">${rows.map((r) => `<p>${esc(r.date)} · ${esc(r.province)} · ±${r.uncertainty_m} m · ${distance(card.origin, r)[0].toFixed(1)} km ${card.nearby ? "from phone" : card.area === "parklands" ? "from centre" : "from home"}</p>`).join("")}</div></details>`;
}
export function drawDates(card, map) {
  for (const r of datedRows(card)) {
    L.circle([r.lat, r.lon], {
      radius: Math.max(800, r.uncertainty_m),
      color: "#ffbf6a",
      weight: 2,
      dashArray: "5 4",
      fillOpacity: 0.28,
      bubblingMouseEvents: false,
    })
      .bindPopup(
        `FORGE Map · ${esc(r.date)} · ${esc(r.province)}<br>Unknown time · Unverified<br>Source uncertainty · ${r.uncertainty_m} m<br>Rounded location · Minimum circle 800 m`,
      )
      .addTo(map);
  }
}
export const contextButtons = (card) => {
  const dates = card.data.online?.[forge]?.dated;
  if (!dates?.length && !card.data.briefing) return "";
  return `<div class="source-info">${dates?.length ? button("datedMap", "Date-only reports · " + dates.length, "Map", "link") : ""}${card.data.briefing ? button("newsMap", "News by place", "Map", "link") : ""}</div>`;
};
export function newsControls(card) {
  return `<strong>News by place</strong>
 <small>RSS mentions · Published within 30 days · Public place centres only. Shading represents mentions, never incident locations. All regions, independent of report filters.</small>
 <small id="mappedNews">Matching places…</small>`;
}
export async function drawNews(card, map) {
  const [places] = await geography();
  if (card.map !== map) return;
  const groups =
    card.data.briefing?.groups.filter(
      (g) => g.place && !g.sources.includes("alerts.live"),
    ) || [];
  const buckets = new Map();
  for (const g of groups) {
    const k = g.place + "|" + g.area;
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(g);
  }
  const indexed = new Map();
  for (const [name, province, lat, lon, region] of places) {
    const key = name + "|" + province;
    if (!region && buckets.has(key) && !indexed.has(key))
      indexed.set(key, [lat, lon]);
  }
  for (const [key, point] of indexed) {
    const rows = buckets.get(key);
    const count = rows.reduce((n, g) => n + g.count, 0);
    const body = rows
      .map(
        (g) =>
          `${esc(g.topic)} × ${g.count} · ${stamp(g.latest)} SAST<br>${esc(g.sources.join(" + "))}`,
      )
      .join("<br>");
    L.circle(point, {
      radius: 2500,
      color: "#b492ff",
      dashArray: "4 5",
      weight: 2,
      fillOpacity: Math.min(0.65, 0.17 + count * 0.05),
      bubblingMouseEvents: false,
    })
      .bindTooltip(esc(rows[0].place) + " · " + count, {
        permanent: true,
        direction: "top",
      })
      .bindPopup(
        `<b>${esc(rows[0].place)} · News mentions</b><br>${body}<br>Illustrative 2.5 km circle at place centre`,
      )
      .addTo(map);
  }
  const out = card.root.querySelector("#mappedNews");
  if (out)
    out.textContent = `Places mapped nationwide · ${indexed.size} / ${buckets.size} · Choose All reports for the national view. Unresolved places remain in Overview.`;
}
