import {
  button,
  icon,
  esc,
  input,
  select,
  pairs,
  toggle,
  stamp,
  now,
  day,
} from "./ui.js";
import { inNewsArea } from "./coverage.js";

const labels = {
  breakins: "Break-in",
  robberies: "Robbery",
  murder: "Murder",
  homeRobbery: "Home invasion / robbery",
  kidnapping: "Kidnapping",
  shooting: "Shooting",
  hijacking: "Hijacking",
  armedRobbery: "Armed robbery",
};
const topics = Object.keys(labels);
export const widgetNames = {
  status: "Monitoring status",
  numbers: "Report counters",
  topics: "News shortcuts",
  local: "Map and recent incidents",
  brief: "Home briefing",
};
export function ordering(c) {
  const keys = Object.keys(widgetNames);
  return [
    ...new Set([
      ...(Array.isArray(c.widgets)
        ? c.widgets.filter((k) => keys.includes(k))
        : []),
      ...keys,
    ]),
  ];
}
const fact = (label, value, glyph, tone = "") =>
  `<div class="fact ${tone}">${icon(glyph, 17)}<span><small>${esc(label)}</small><strong>${esc(value)}</strong></span></div>`;
export function health(c, kind = "status") {
  const d = c.data,
    h = d.overview_health,
    a = d.insights || {},
    b = d.briefing;
  if (!h) return "";
  const feed = h.total ? `${h.active} / ${h.total}` : "Off";
  const alert = d.admin
    ? d.settings.alerts
      ? "Enabled"
      : "Off"
    : "Admin only";
  const gps =
    a.gps == null
      ? "Off"
      : a.gps
        ? a.accuracy
          ? `Active · ±${a.accuracy} m`
          : "Available"
        : "Paused";
  const gpsFact = fact(
    "Background GPS",
    gps,
    "LocateFixed",
    a.gps ? "mint" : "amber",
  );
  const alertFact = fact(
    "Notifications",
    alert,
    "Bell",
    d.settings?.alerts ? "mint" : "amber",
  );
  if (kind === "gps")
    return `<section class="slim">${d.admin ? gpsFact + profile(a) : "Administrator access required"}</section>`;
  if (kind === "alerts")
    return `<section class="slim">${alertFact}${d.admin ? `<small>Last alert · ${stamp(a.last)} SAST</small>${ledger(a)}` : ""}</section>`;
  const rows = b
    ? [
        ...(b.groups || []).filter(
          (g) =>
            !g.sources.includes("alerts.live") &&
            ![
              "Housebreaking",
              "Robbery",
              "Home robbery",
              "Armed robbery",
            ].includes(g.topic),
        ),
        ...(b.breakins || []),
        ...(b.robberies || []),
      ].filter(
        (g) =>
          g.place &&
          inNewsArea(c, g) &&
          now() - (g.latest || g.published) <= 30 * day,
      )
    : [];
  const names = new Map();
  let latest = 0,
    week = 0;
  for (const r of rows) {
    const when = r.latest || r.published;
    latest = Math.max(latest, when);
    if (now() - when <= 7 * day) week++;
    for (const n of r.sources) names.set(n, (names.get(n) || 0) + 1);
  }
  const label = !h.total
    ? "Off"
    : !h.active
      ? "Unavailable"
      : !rows.length
        ? "No matches"
        : !week
          ? "Older only"
          : names.size < 2
            ? "Limited"
            : "Multiple sources";
  const title = c.nearby
    ? "Near me"
    : c.area === "all"
      ? "National"
      : c.area === "monitoring"
        ? "Monitoring area"
        : "Selected watch";
  const feedFact = fact(
    "RSS connected",
    feed,
    "RadioTower",
    h.active === h.total && h.total ? "mint" : "amber",
  );
  const areaFact = fact(
    "Local news",
    label,
    "MapPin",
    label === "Multiple sources" ? "" : "amber",
  );
  const latestReport = c.filtered?.reduce((v, r) => Math.max(v, r.time), 0);
  const chips = [...names]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([n, total]) => {
      const f = b.feeds[n];
      const late = !f?.published || now() - f.published > 7 * day;
      return `<li><strong>${esc(n)}</strong> · ${total} · ${f?.status === "Available" ? (late ? "Stale" : "Connected") : "Unavailable"}<small>Latest RSS item · ${stamp(f?.published)} SAST</small></li>`;
    })
    .join("");
  return `<details class="signal-panel" ${kind === "coverage" ? "open" : ""}><summary aria-label="Monitoring status">${feedFact}${areaFact}${d.admin && kind !== "coverage" ? gpsFact + alertFact : ""}${icon("ChevronDown")}</summary>
 <div class="pulse-info"><h3>Monitoring status</h3><p>${title} · ${week} groups in 7 days · ${rows.length} in 30 days · ${names.size} publishers</p>
 <small>Latest named publication · ${stamp(latest)} SAST</small><small>Latest matching timed report · ${stamp(latestReport)} SAST</small>
 <p>${h.stale} stale or undated · ${h.total - h.active} unavailable. ${!h.total ? "Enable national news in Settings." : !rows.length ? "No matching named places. An event may be unpublished, outside the radius or missing a usable location." : "Publishers can repeat the same story. Groups use the latest publication date."} Coverage cannot establish safety.</p>
 ${chips ? `<strong>Publishers mentioning this area</strong><ul>${chips}</ul>` : ""}
 ${d.admin ? profile(a) + `<small>Last alert · ${stamp(a.last)} SAST</small>` : ""}</div></details>`;
}
function profile(a) {
  return (a.profiles || [])
    .map(
      (p, i) =>
        `<small>Phone ${i + 1} · ${esc(p.profile)} · ${p.radius} km</small>`,
    )
    .join("");
}
export function brief(d) {
  if (!d.summary) return "";
  return `<section class="home-brief"><h3>${icon("Activity")} Home briefing</h3><div class="split">${d.summary
    .map(
      (
        s,
      ) => `<div><small>Last ${s.days === 1 ? "24 hours" : "7 days"} · Home</small><strong>${s.total} reports · ${s.priority} high or critical</strong>
 <small>Previous period · ${s.previous}${s.change != null ? ` · ${s.change > 0 ? "+" : ""}${s.change}%` : ""}</small>
 ${s.leading ? `<small>Most reported · ${esc(s.leading)}</small>` : ""}</div>`,
    )
    .join("")}</div>
 <small>Overnight · ${d.summary[0].overnight} reports · 18:00–06:00 SAST</small>
 <small>${d.monitoring ? "Monitoring area" : "Home"} · ${d.overview_health.recent} news groups in 24h · ${esc(d.overview_health.status)} · ${d.overview_health.stale} stale feeds</small>
 <small>Unverified. Home totals use saved reports. News uses publication times. Comparisons require at least ten reports in both periods.</small></section>`;
}
function ledger(a) {
  return `<details class="decisions"><summary>Alert history · ${a.decisions?.length || 0}</summary>
 <p>Only decisions recorded after enabling history are shown. Service acceptance does not confirm phone receipt.</p>
 ${(a.decisions || []).map((x) => `<div><small>${stamp(x.time)} SAST · ${esc(Object.hasOwn(labels, x.kind) ? labels[x.kind] : x.kind)}</small>${esc(x.reason)}${x.count > 1 ? " × " + x.count : ""}</div>`).join("")}</details>`;
}
const multi = (key, values, keys = topics) =>
  keys
    .map((k) => toggle("cw_" + key, labels[k], values?.includes(k), k))
    .join("");
const numeric = (k, label, v, min = 1, max = 100) =>
  input("cw_" + k, label, "number", v, `min="${min}" max="${max}"`);
export function preferences(c) {
  const d = c.data,
    a = d.insights || {},
    p = a.policy || {};
  const phones = Object.keys(c.h?.states || {}).filter(
    (id) =>
      id.startsWith("device_tracker.") &&
      c.h.states[id].attributes?.source_type === "gps",
  );
  const targets = Object.fromEntries(
    Object.entries(d.targets).filter(([k]) => k.startsWith("mobile_app_")),
  );
  return `<section class="policy"><h3>Topic notifications</h3>
 <small>Unverified publications only. Turn on national news, notifications and Home alerts. Robbery mentions include home and armed robbery. Selecting a subtype gives it its own priority. One notice per story.</small>
 <details><summary>Additional fixed area topics</summary><div class="checks">${multi("fixed", p.fixed, topics.slice(2))}</div><small>The two original switches are in Local news alerts.</small></details>
 <details><summary>Primary phone topics</summary>${toggle("cw_independent", "Use a separate phone selection", p.independent)}
 <small>Requires “Also match the background phone radius”. Otherwise the phone inherits the fixed area topics.</small>
 <div class="checks">${multi("phone", p.phone)}</div></details>
 <details><summary>Critical priority</summary><small>Other selected topics use High. These labels do not override phone Focus settings.</small><div class="checks">${multi("critical", p.critical ?? topics.slice(2))}</div></details>
 <details><summary>Allow through Home quiet hours</summary><small>Applies to selected news topics on all configured phones. Leave empty to respect quiet hours.</small><div class="checks">${multi("during_quiet", p.during_quiet)}</div></details></section>
 <section class="policy"><h3>Travel and household</h3>
 ${toggle("cw_profiles", "Automatic travel radius", p.profiles)}
 <small>Home and Away use the background radius. Significant movement between recent fixes activates Travelling for five minutes. Use a travel radius at least as large as the stationary radius.</small>
 ${numeric("travel", "Travel radius · km", p.travel ?? 10)}
 ${toggle("cw_stale", "Notify when GPS becomes unusable", p.stale)}
 ${toggle("cw_arrival", "Arrival briefings at enabled watches", p.arrival)}
 <small>Choose only consenting trackers and their own distinct Companion App destinations. Requires proximity alerts. Each phone uses its own radius, news topics and report switch. Home watch restrictions apply. Additional phone alerts stay separate from the primary phone.</small>
 ${[0, 1, 2]
   .map((i) => {
     const r = p.phones?.[i] || {},
       k = "cw_" + i;
     return `<details><summary>Additional phone ${i + 1} · ${r.tracker ? "Configured" : "Off"}</summary>
 <div class="split">${select(k + "tracker", "Tracker", { "": "Off", ...pairs(phones), ...(r.tracker ? { [r.tracker]: r.tracker } : {}) }, r.tracker || "")}
 ${select(k + "target", "Companion destination", { "": "Choose destination", ...targets, ...(r.target && !targets[r.target] ? { [r.target]: "Unavailable device" } : {}) }, r.target || "")}
 ${numeric(i + "radius", "Stationary radius · km", r.radius ?? 5)}${numeric(i + "travel", "Travel radius · km", r.travel ?? 10)}</div>
 ${toggle(k + "reports", "Proximity reports", r.reports)}${toggle(k + "arrival", "Arrival briefings", r.arrival)}${toggle(k + "stale", "GPS warnings", r.stale)}
 <div class="checks">${multi(i + "topics", r.topics)}</div></details>`;
   })
   .join("")}</section>
 <section class="policy"><h3>Briefings and diagnostics</h3>
 <small>Enable daily or Monday summaries in Notifications. Times use SAST.</small>
 <div class="split">${numeric("daily_minute", "Daily minute", p.daily_minute ?? 0, 0, 59)}
 ${select("cw_weekly_hour", "Monday hour", { "-1": "Use summary hour", ...pairs(Array.from({ length: 24 }, (_, i) => String(i))) }, p.weekly_hour ?? -1)}
 ${numeric("weekly_minute", "Monday minute", p.weekly_minute ?? 0, 0, 59)}</div>
 ${toggle("cw_coverage_warning", "Notify when RSS coverage declines", p.coverage_warning)}
 ${toggle("cw_history", "Keep anonymous alert history for 7 days", p.history)}
 <small>Up to 100 decisions. Switching off clears this history.</small>
 ${ledger(a)}${button("simulate", "Test GPS alert", "Radar", "link")}
 <output id="simResult" role="status"></output><small>Checks synthetic near, far and repeat reports in isolation. No phone message, location or live report.</small></section>`;
}
export function policy(form, p) {
  const f = new FormData(form),
    val = (k) => f.get("cw_" + k),
    has = (k) => f.has("cw_" + k),
    all = (k) => f.getAll("cw_" + k);
  const result = { phones: [] };
  for (const k of [
    "independent",
    "profiles",
    "arrival",
    "stale",
    "history",
    "coverage_warning",
    "gdelt",
    "adaptive",
    "entry_alerts",
    "reminder",
    "mail_alerts",
  ])
    result[k] = has(k);
  for (const k of ["mail_entry", "mail_folder", "mail_sender", "destination"])
    result[k] = val(k) || "";
  for (const k of [
    "window",
    "destination_radius",
    "proximity",
    "daily_minute",
    "weekly_minute",
    "weekly_hour",
    "travel",
  ])
    result[k] = +val(k);
  for (const k of ["fixed", "critical", "during_quiet", "phone"])
    result[k] = all(k);
  for (let i = 0; i < 3; i++)
    if (val(i + "tracker"))
      result.phones.push({
        tracker: val(i + "tracker"),
        target: val(i + "target"),
        reports: has(i + "reports"),
        arrival: has(i + "arrival"),
        stale: has(i + "stale"),
        radius: +val(i + "radius"),
        travel: +val(i + "travel"),
        topics: all(i + "topics"),
      });
  for (const k of Object.keys(p)) if (k.startsWith("cw_")) delete p[k];
  return result;
}
export async function simulate(c) {
  const out = c.root.querySelector("#simResult");
  out.textContent = "Testing…";
  try {
    const r = await c.call("simulate");
    out.textContent =
      r.matched && r.duplicate && r.outside
        ? "Simulation passed · nearby matched · duplicate and distant reports suppressed"
        : "Simulation failed";
  } catch {
    out.textContent = "Simulation unavailable";
  }
}

export function newsDetail(c, key) {
  const b = c.data.briefing;
  const rows = (
    key === "breakins"
      ? b.breakins
      : key === "robberies" || key === "homeRobbery" || key === "armedRobbery"
        ? b.robberies
        : b.groups
  )
    .filter(
      (r) =>
        r.place &&
        !r.sources.includes("alerts.live") &&
        (["breakins", "robberies"].includes(key) || r.topic === labels[key]),
    )
    .sort((a, b) => (b.latest || b.published) - (a.latest || a.published));
  c.modal(
    labels[key],
    `<p>Nationwide · Unverified publication times · SAST</p>${
      rows
        .slice(0, 20)
        .map(
          (r) =>
            `<p><strong>${esc(r.place)}</strong> · ${stamp(r.latest || r.published)}<br>${esc(r.sources.join(" + "))}${r.follow_up ? " · Possible follow-up" : ""}</p>`,
        )
        .join("") || "No matching news"
    }`,
  );
}
export function editorOptions(c) {
  return `<h3>Display</h3>${select("animation", "Motion", { normal: "Full", subtle: "Subtle", off: "Off" }, c.animation || "normal")}
 ${toggle("glass", "Translucent panels", c.glass)}${toggle("large", "Large text", c.large)}${toggle("wall", "Wall tablet mode", c.wall)}
 ${toggle("scan", "Radar sweep", c.scan !== false)}
 ${toggle("follow", "Follow phone by default", c.follow !== false)}
 <h3>Overview widgets</h3><small>Drag to reorder or use the arrow buttons.</small>
 ${ordering(c)
   .map(
     (
       k,
       i,
     ) => `<div draggable="true" data-widget="${k}">${icon("Layers")}${toggle("hide_" + k, "Hide " + widgetNames[k], c["hide_" + k])}
 <button type="button" data-step="-1" aria-label="Move ${widgetNames[k]} up" ${i === 0 ? "disabled" : ""}>↑</button>
 <button type="button" data-step="1" aria-label="Move ${widgetNames[k]} down" ${i === 4 ? "disabled" : ""}>↓</button></div>`,
   )
   .join("")}`;
}
export function dragEditor(editor) {
  const root = editor.shadowRoot;
  let dragged;
  const move = (key, dest) => {
    const keys = ordering(editor.config),
      index = keys.indexOf(key);
    if (index < 0 || dest < 0 || dest >= keys.length) return;
    keys.splice(index, 1);
    keys.splice(dest, 0, key);
    editor.setConfig({ ...editor.config, widgets: keys });
    editor.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: editor.config },
        bubbles: true,
        composed: true,
      }),
    );
  };
  root.addEventListener("dragstart", (e) => {
    dragged = e.target.closest("[data-widget]")?.dataset.widget;
    if (dragged) e.dataTransfer.setData("text/plain", dragged);
  });
  root.addEventListener("dragend", () => {
    dragged = null;
  });
  root.addEventListener("dragover", (e) => {
    if (dragged) e.preventDefault();
  });
  root.addEventListener("drop", (e) => {
    if (!dragged) return;
    e.preventDefault();
    move(
      dragged,
      ordering(editor.config).indexOf(
        e.target.closest("[data-widget]")?.dataset.widget,
      ),
    );
    dragged = null;
  });
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (!b) return;
    const k = b.closest("[data-widget]").dataset.widget;
    move(k, ordering(editor.config).indexOf(k) + Number(b.dataset.step));
  });
}
