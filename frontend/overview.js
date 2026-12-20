import {
  button,
  icon,
  esc,
  distance,
  day,
  tabs,
  tabIcons,
  toggle,
  select,
  pairs,
  stamp,
  now,
} from "./ui.js";
import { illustration, radar } from "./illustrations.js";
import { inNewsArea, seriousRows, seriousTopics } from "./coverage.js";

export function navigation(active) {
  const short = ["Home", "Map", "List", "Stats", "Areas", "Setup", "Live"];
  return `<nav aria-label="Dashboard views">${tabs.map((name, i) => `<button type="button" data-a="tab:${i}" class="${active === i ? "chosen" : ""}" ${active === i ? 'aria-current="page"' : ""} title="${name}" aria-label="${name}">${icon(tabIcons[i], 19)}<span class="wide">${name}</span><span class="short" aria-hidden="true">${short[i]}</span></button>`).join("")}</nav>`;
}

export function filters(card, watch, period, category, severity) {
  const active = [card.cat, card.level, card.source].filter(
    (v) => v !== "all",
  ).length;
  const labels = [
    card.cat === "all" ? null : card.data.categories[card.cat],
    card.level !== "all" ? card.level : null,
    card.source !== "all" ? card.source : null,
  ].filter(Boolean);
  return `<div class="toolbar" role="group" aria-label="Report filters">
 <div class="watch-select">${icon(card.nearby ? "Navigation" : "MapPin")}${watch}</div>
 ${button("nearShortcut", card.nearby ? "Back to watch" : "Near me", card.nearby ? "RotateCcw" : "Crosshair", "shortcut" + (card.nearby ? " chosen" : ""))}
 <div class="period-select">${icon("CalendarDays")}${period}</div>
 <button type="button" data-a="filters" class="more-filters" aria-expanded="${!card.fold}" aria-controls="extraFilters">${icon("SlidersHorizontal")}<span>Filters</span>${active ? `<b>${active}</b>` : ""}${icon("ChevronDown", 15)}</button>
 <div id="extraFilters" class="filters ${card.fold ? "folded" : ""}">
 ${category}${severity}
 ${Object.keys(card.data.online || {}).length ? select("source", "Report source", { all: "All sources", ...pairs(card.sources) }, card.source) : ""}
 ${card.config.compact ? "" : toggle("keepFilters", "Remember filters on this browser", card.keepFilters)}
 ${card.fold ? "" : button("resetFilters", "Reset filters", "RotateCcw", "link")}
 ${card.storageError ? "<small>Browser storage unavailable</small>" : ""}
 </div>
 ${card.fold && active ? `<div class="active-filters"><small>${labels.map(esc).join(" · ")}</small>${button("resetFilters", "Reset filters", "RotateCcw", "link")}</div>` : ""}</div>`;
}

// These are equal time buckets across the selected window, including empty ones.
function histogram(card, rows) {
  const bins = Array(12).fill(0);
  for (const row of rows) {
    const idx =
      11 - Math.floor(((card.end - row.time) * 12) / (card.days * day));
    if (idx >= 0 && idx < 12) bins[idx]++;
  }
  const max = Math.max(...bins, 1);
  return `<span class="mini-bars" aria-hidden="true">${bins.map((n, i) => `<i style="--i:${i};height:${n ? Math.max(10, (100 * n) / max) : 0}%"></i>`).join("")}</span>`;
}
function dial(percent) {
  return `<svg aria-hidden="true" class="dial" viewBox="0 0 44 44"><circle cx="22" cy="22" r="17" fill="none" stroke="currentColor" stroke-width="4" opacity=".17"/><circle cx="22" cy="22" r="17" pathLength="100" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="${percent ? "round" : "butt"}" stroke-dasharray="${percent} 100" transform="rotate(-90 22 22)" /></svg>`;
}
export function metrics(card, rows) {
  const urgent = rows.filter(
    (r) => card.data.levels.indexOf(r.severity) > 1,
  ).length;
  let nearest = Infinity,
    direction = "";
  for (const row of rows) {
    const [km, dir] = distance(card.origin, row);
    if (km < nearest) {
      nearest = km;
      direction = dir;
    }
  }
  const bearing =
    ["N", "NE", "E", "SE", "S", "SW", "W", "NW"].indexOf(direction) * 45;
  const near = rows.length
    ? `${nearest.toFixed(1)} <span>km ${direction}</span>`
    : "—";
  const label =
    card.area === "monitoring"
      ? "Nearest to centre"
      : card.nearby
        ? "Nearest to phone"
        : "Nearest to home";
  const values = [
    ["Radio", "Reports", rows.length, "mint", histogram(card, rows)],
    [
      "ShieldAlert",
      "High priority",
      urgent,
      "red",
      dial(rows.length ? (urgent / rows.length) * 100 : 0),
    ],
    [
      "Navigation",
      label,
      near,
      "amber",
      direction
        ? `<span class="bearing" aria-hidden="true" style="transform:rotate(${bearing - 45}deg)">${icon("Navigation", 23)}</span>`
        : "",
    ],
    ["Target", "Watch areas", card.data.areas.length, "blue", radar()],
  ];
  return `<div class="metrics">${values.map(([glyph, title, n, color, art], i) => `<section class="${color}" style="--i:${i}"><div><small>${icon(glyph, 16)}${title}</small><b>${n}</b></div><div class="metric-art">${art}</div></section>`).join("")}</div>`;
}

// Count publications separately from timed incidents, using the same radius as the news map.
export function newsSummary(card) {
  const b = card.data.briefing,
    area = card.active;
  if (!b?.breakins || !b.robberies || area?.paused || card.config.hide_news)
    return "";
  const visible = (h) => inNewsArea(card, h);
  const ok = Object.entries(b.feeds).some(
    ([name, v]) => name !== "alerts.live" && v.status === "Available",
  );
  const chip = (type, label, count, index) =>
    `<button type="button" data-a="${type}" style="--i:${index}" class="mention-action topic-${type.split(":").pop()}${count ? " matched" : ""}">${illustration(type.split(":").pop())}<span>${label}</span><b>${count || (ok ? 0 : "—")}</b></button>`;
  const topics = Object.entries(seriousTopics).map(([id, [, label]], index) => {
    const count = seriousRows(card, id).reduce(
      (sum, row) => sum + row.count,
      0,
    );
    return { count, html: chip("seriousMap:" + id, label, count, index + 2) };
  });
  const open = card.seriousOpen ?? topics.some((t) => t.count > 0);
  return `<div class="news-summary"><div class="news-heading"><strong>${icon("RadioTower")}<span>News mentions</span></strong><small>Published within 30 days · Unverified</small></div>
 ${chip("bulletinMap", "Break-in mentions", b.breakins.filter(visible).length, 0)}
 ${chip("robberyMap", "Robbery mentions", b.robberies.filter(visible).length, 1)}
 <button type="button" class="serious-toggle" data-a="toggleSerious" aria-controls="seriousTopics" aria-expanded="${open}">${icon("ShieldCheck")}<span>Serious crime</span>${icon("ChevronDown", 16)}</button>
 <div id="seriousTopics" class="serious-topics${open ? "" : " folded"}" role="group" aria-label="Serious crime">
 ${topics.map((t) => t.html).join("")}
 <small>Named places only · Home and armed robberies are included in robbery mentions.</small></div></div>`;
}

// A news mention is never rendered as an incident pin or added to report totals.
export function latestNews(card) {
  const b = card.data.briefing;
  if (
    !b?.groups ||
    !b.breakins ||
    !b.robberies ||
    card.config.hide_news ||
    card.active?.paused
  )
    return "";
  const rows = [];
  for (const [key, [, title]] of Object.entries(seriousTopics)) {
    for (const g of seriousRows(card, key))
      rows.push({
        topic: key,
        action: "seriousMap:" + key,
        title,
        g,
        time: g.latest,
      });
  }
  for (const [items, topic, title] of [
    [b.breakins, "bulletinMap", "Break-in mentions"],
    [b.robberies, "robberyMap", "Robbery mentions"],
  ]) {
    for (const g of items) {
      if (
        topic === "robberyMap" &&
        ["Home robbery", "Armed robbery"].includes(g.topic)
      )
        continue;
      if (
        g.place &&
        g.published >= now() - 30 * day &&
        !g.sources.includes("alerts.live") &&
        inNewsArea(card, g)
      )
        rows.push({ topic, action: topic, title, g, time: g.published });
    }
  }
  if (!rows.length) return "";
  return `<div class="news-recap"><strong>Latest news by place</strong><small>Unverified · Publication time · SAST</small>
 ${rows
   .sort((a, b) => b.time - a.time)
   .slice(0, 3)
   .map(
     ({
       topic,
       action,
       title,
       g,
       time,
     }) => `<button type="button" class="news-story topic-${topic}" data-a="${action}">
 ${illustration(topic)}<span><strong>${title}</strong> · ${esc(g.place)}<small>${esc(g.sources.join(" + "))}${g.sources.length > 1 ? " · Multiple outlets" : ""}${g.follow_up ? " · Possible follow-up" : ""}</small><small>${stamp(time)}${now() - time > day ? " · <em>Delayed</em>" : ""}</small></span>${icon("ChevronRight", 16)}</button>`,
   )
   .join("")}</div>`;
}
