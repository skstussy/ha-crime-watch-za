import { esc, select, sast, now, matches, day } from "./ui.js";
// SAPS Q2 FY 2026/27, p. 98. Same calendar quarter, recorded offences.
const burglaries = {
  "Eastern Cape": [4124, 4050],
  "Free State": [2455, 2391],
  Gauteng: [6137, 5825],
  "KwaZulu-Natal": [5283, 4856],
  Limpopo: [2346, 2233],
  Mpumalanga: [2081, 1881],
  "North West": [2452, 2447],
  "Northern Cape": [1222, 1177],
  "Western Cape": [5124, 4722],
};
const older = {
  "Eastern Cape": [15.4, 14.3],
  "Western Cape": [14.2, 12.8],
  "KwaZulu-Natal": [10, 8.8],
  Gauteng: [8.5, 7.1],
  "Free State": [7.2, 6.4],
  "North West": [5.3, 6.2],
  "Northern Cape": [8.3, 5.6],
  Mpumalanga: [5.5, 5],
  Limpopo: [3, 2.9],
};
const recent = {
  "Eastern Cape": [15.6, 16.2],
  "Western Cape": [15.3, 14.4],
  "KwaZulu-Natal": [10, 9],
  Gauteng: [8.4, 8.1],
  "Free State": [6.3, 6.6],
  "Northern Cape": [5.3, 6],
  Mpumalanga: [5.3, 4.8],
  "North West": [5.7, 5.1],
  Limpopo: [3.2, 2.6],
};
function bars(obj) {
  const max = Math.max(...Object.values(obj), 1);
  return Object.entries(obj)
    .map(
      ([k, v]) =>
        `<div class="bar"><span>${esc(k)}</span><meter min="0" max="${max}" value="${v}"></meter><b>${v}</b></div>`,
    )
    .join("");
}
const section = (title, body) => `<section><h3>${title}</h3>${body}</section>`;
function trend(rows, period, days) {
  const bins = {},
    d = sast(now());
  d.setUTCHours(0, 0, 0, 0);
  if (period === "month") d.setUTCDate(1);
  if (period === "week")
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const start = now() - days * day;
  let end = now() + 1;
  while (end > start) {
    const t = d.getTime() / 1000 - 7200;
    const label = d.toISOString().slice(0, period === "month" ? 7 : 10);
    bins[label] = rows.filter((r) => r.time >= t && r.time < end).length;
    end = t;
    if (period === "month") d.setUTCMonth(d.getUTCMonth() - 1);
    else d.setUTCDate(d.getUTCDate() - (period === "week" ? 7 : 1));
  }
  return `<div class="scroll">${bars(bins)}</div>`;
}
export function statistics(card, rows, all) {
  const ratios = card.compare === "jan" ? older : recent;
  const { categories, areas } = card.data;
  const days = card.days,
    end = now() - days * day;
  const previous = all.filter(
    (r) => r.time <= end && r.time > end - days * day,
  );
  const counts = (fn) =>
    rows.reduce((o, r) => {
      const k = fn(r);
      o[k] = (o[k] || 0) + 1;
      return o;
    }, {});
  const places = Object.fromEntries(
    Object.entries(counts((r) => r.lat.toFixed(2) + ", " + r.lon.toFixed(2)))
      .filter(([, n]) => n >= 3)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6),
  );
  const comparisons = areas
    .map((a) => [
      a.name,
      card.data.reports.filter(
        (r) =>
          r.time > end &&
          matches(a, r) &&
          (card.source === "all" || card.source === r.source) &&
          (card.cat === "all" || card.cat === r.category) &&
          (card.level === "all" || r.severity === card.level),
      ).length,
    ])
    .filter(([, n]) => n >= 20);
  const times = {},
    week = {};
  for (const label of ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
    week[label] = 0;
  for (let h = 0; h < 24; h += 4) times[String(h).padStart(2, "0") + ":00"] = 0;
  for (const r of rows) {
    const dt = sast(r.time);
    week[Object.keys(week)[(dt.getUTCDay() + 6) % 7]]++;
    times[Object.keys(times)[Math.floor(dt.getUTCHours() / 4)]]++;
  }
  return `<p>Unverified reports · SAST · ${rows.length} selected. Empty periods can reflect missing coverage. Counts are not risk estimates.</p>
 <div class="split">${section("Report trend", select("period", "Group by", { day: "Day", week: "Week starting Monday", month: "Month" }, card.period) + trend(rows, card.period, days))}
 ${section("Comparison · rolling periods", (days * 2 <= 365 ? bars({ Selected: rows.length, Previous: previous.length }) : "Previous year outside retention") + "<h3>Categories</h3>" + bars(counts((r) => categories[r.category])))}
 ${section("Day of week", bars(week))}${section("Time of day · 4 h blocks", bars(times))}
 ${section("Hotspots · approximate grid", Object.keys(places).length ? bars(places) : "Requires 3 reports in the same rounded cell.")}
 ${section("Watch areas · all matching watches", comparisons.length > 1 ? bars(Object.fromEntries(comparisons)) + "<p>Overlapping watches can share reports. Radius and category coverage vary.</p>" : "Requires 20 reports in each of at least two watches.")}
 </div>
 <section><h3>South African crime statistics</h3>
 <a href="https://crimehub.org/topics/crime-statistics" target="_blank" rel="noopener noreferrer">ISS Crime Hub ↗</a> · <a href="https://www.crimestatssa.com/" target="_blank" rel="noopener noreferrer">Crime Stats SA ↗</a> · <a href="https://safesuburb.co.za/" target="_blank" rel="noopener noreferrer">SafeSuburb ↗</a>
 <small>Historical comparisons only · No incident pins</small></section>
 <section class="burglary"><small>Historical police statistics · Fixed reference · All provinces</small><h3>Residential burglaries · SAPS</h3>
 <p>July–September 2025 → 2026 · South Africa · 31,224 → 29,582 (−5.3%). Recorded counts across whole provinces. Dashboard filters do not apply.</p>
 ${Object.entries(burglaries)
   .map(
     ([p, [a, b]]) =>
       `<div class="bar"><span>${p}</span><div><meter class="prev" max="6200" value="${a}"></meter><meter max="6200" value="${b}"></meter></div><b>${a} → ${b}</b></div>`,
   )
   .join("")}
 <a href="https://www.saps.gov.za/services/downloads/2026/2026-2027_-_2nd_Quarter_WEB.pdf#page=98" target="_blank" rel="noopener noreferrer">SAPS Q2 2026/27 · p. 98 ↗</a></section>
 <section class="saps"><small>Historical police statistics · fixed reference</small><h3>SAPS recorded murder rate per 100,000</h3>
 ${select("compare", "Period", { jul: "Jul–Sep", jan: "Jan–Mar" }, card.compare || "jul")}
 <p>${card.compare === "jan" ? "January–March 2025 (grey) and January–March 2026 (mint). Dashboard filters do not apply." : "July–September 2025 (grey) and July–September 2026 (mint). Dashboard filters do not apply."}</p>
 ${Object.entries(ratios)
   .map(
     ([p, [a, b]]) =>
       `<div class="bar"><span>${p}</span><div><meter class="prev" max="18" value="${a}"></meter><meter max="18" value="${b}"></meter></div><b>${a.toFixed(1)} → ${b.toFixed(1)}</b></div>`,
   )
   .join("")}
 ${card.compare !== "jan" ? `<a href="https://www.saps.gov.za/services/downloads/2026/2026-2027_-_2nd_Quarter_WEB.pdf#page=20" target="_blank" rel="noopener">SAPS Q2 2026/27 · p. 20 ↗</a>` : `<a href="https://www.saps.gov.za/services/downloads/2025/2025-2026_-_4th_Quarter_WEB.pdf#page=19" target="_blank" rel="noopener">SAPS Q4 2025/26 · page 19 ↗</a>`}</section>`;
}
