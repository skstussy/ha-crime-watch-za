import { button, esc, now, pairs, select, stamp, toggle, day } from "./ui.js";

const reference =
  '<a href="https://forgemap.co.za/records" target="_blank" rel="noopener noreferrer">FORGE Map ↗</a>';

function summary(online, rows) {
  return Object.entries(online || {})
    .map(
      ([name, v]) => `<div class="source-info">
    <strong>${name === "FORGE Map" ? reference : esc(name)}</strong>
    <span class="${v.status === "Available" ? "mint" : "amber"}">${esc(v.status)}</span>
    <span>Feed total · ${Number(v.count)}</span>
    ${rows ? `<span>Matching filters · ${rows.filter((r) => r.source === name).length}</span>` : ""}
    <span>Latest in feed · ${stamp(v.latest)}${v.latest ? " SAST" : ""}</span>
    ${
      !rows
        ? `<span>Last successful check · ${stamp(v.checked)}${v.checked ? " SAST" : ""}</span>
    <span>Next check · ${stamp(v.next)} SAST</span>
    <span>${Number(v.skipped)} · Excluded</span>`
        : ""
    }
  </div>`,
    )
    .join("");
}

function provinces(source) {
  if (!source?.provinces) return "";
  return `<details class="provinces"><summary>FORGE Map by province</summary>
    <small>Full snapshot before filters · Accepted reports and latest occurrence · SAST</small>
    ${Object.entries(source.provinces)
      .map(
        ([name, v]) =>
          `<div><strong>${esc(name)}</strong><span>${Number(v.count)}</span><span>${v.latest ? stamp(v.latest) : "No reports in feed"}</span></div>`,
      )
      .join("")}
  </details>`;
}

export function onlineSettings(data) {
  const s = data.settings;
  return `<section class="online">
    <h3>Automatic incident feeds</h3>
    ${toggle("forge", "FORGE Map news reports", s.forge)}
    <small>${reference} · Checks every six hours. Selected reports only. No specific break-in coverage.</small>
    <label>Authorised HTTPS watch feed<input type="url" name="watch_url" maxlength="512" autocomplete="off" placeholder="https://example.org/reports.json" value="${esc(s.watch_url || "")}"></label>
    <small>Optional public JSON or GeoJSON file. Permission required. No keys or private links. Checks every 15 minutes.</small>
    <small>Display only · No alerts · No phone or watch coordinates sent · Clear a source to remove its snapshot</small>
    ${summary(data.online)}
  </section>`;
}

export function coverage(card, all, rows) {
  const feeds = card.data.online || {};
  if (!Object.keys(feeds).length) return "";
  const older = !rows.length && all.find((r) => r.time > now() - 365 * day);
  const days =
    older &&
    [7, 30, 90, 365].find((n) => n > card.days && older.time > now() - n * day);
  return `<section class="coverage">
    ${select("source", "Report source", { all: "All sources", ...pairs(card.sources) }, card.source)}
    <div>${summary(feeds, rows)}
    <small>Partial coverage · Missing reports do not mean an area is safe.</small>
    ${feeds["FORGE Map"] ? "<small>News reports are unclassified. Local break-ins may be missing.</small>" : ""}
    ${provinces(feeds["FORGE Map"])}
    ${days ? button("older:" + days, "Show older matches", "Clock", "link") : ""}</div>
  </section>`;
}

export function recordNote(r) {
  if (r.source !== "FORGE Map")
    return r.source === "Watch HTTPS"
      ? "<p>Authorised watch snapshot · Display only</p>"
      : "";
  return `<p>${reference} · Crime &amp; Security · News report · Display only</p>
  <p>${r.approx_time ? "Approximate time · " : ""}Source location uncertainty · ${Number(r.uncertainty_m)} m</p>
  <small>Rounded point. The incident may fall outside your radius. Offence and severity are unclassified.</small>`;
}
