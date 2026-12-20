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

function scanNote(b) {
  if (!b.scans && !b.scan?.page)
    return "<small>Crime feed history unavailable</small>";
  if (b.scans)
    return `<div class="scroll">${Object.entries(b.scans)
      .map(
        ([name, s]) =>
          `<small>${esc(name)} history · ${esc(s.status || "Unavailable")} · ${Number(s.page || 0)} pages checked${s.failures ? " · Retry pending" : ""}${s.oldest ? " · Oldest publication checked " + stamp(s.oldest).slice(0, 10) : ""}</small>`,
      )
      .join("")}</div>`;
  const s = b.scan;
  return `<small>Accidents.co.za history · ${esc(s.status)} · ${Number(s.page)} pages checked${s.failures ? " · Retry pending" : ""}${s.oldest ? " · Oldest publication checked " + stamp(s.oldest).slice(0, 10) : ""}</small>`;
}
function review(b, area) {
  const r = b.review;
  if (!r) return "";
  return `<small>Latest feed and archive checks · ${Number(r.entries)} qualifying entries before deduplication · ${Number(r.area_items || 0)} containing “${esc(area.name)}” across all topics. ${r.institution ? `${Number(r.institution)} include a college, school, hospital or estate name. ` : ""}Name counts build as feeds refresh and may include unrelated places.</small>
 <small>Archives at 30-day cutoff · ${Number(r.completed)}/${Number(r.archives)}. Public feeds can miss local incidents.</small>`;
}
function recentDay(h, days = 30) {
  return (
    h.reported_day &&
    h.reported_day >= stamp(now() - (days - 1) * day).slice(0, 10) &&
    h.reported_day <= stamp(now()).slice(0, 10)
  );
}
function evidence(rows) {
  if (!rows.length) return "";
  return `<div class="source-info"><strong>${rows.filter((h) => recentDay(h)).length} with a reported date in the last 30 days</strong>${button("bulletinMap", "Map break-in mentions", "Map", "link")}</div>`;
}
function mentions(rows) {
  return `<div class="scroll">${rows.map((h) => `<div class="digest"><b>${esc(h.place)} · ${esc(h.area)}</b><span>${h.residential ? "Possible residential" : "Property type unclear or non-residential"}</span><small>${esc(h.sources.join(" + "))} · Published ${stamp(h.published)} SAST · ${h.reported_day ? "Reported date " + esc(h.reported_day) : "Occurrence date unknown"}</small></div>`).join("")}</div>`;
}
function robberyList(rows, available, label, context) {
  return `<details class="local-robberies"><summary>${label} · ${rows.length || (available ? "0" : "—")}</summary>
  <small>Robbery, armed robbery and home robbery · Published within 30 days · Unverified · Occurrence date unknown. Excluded from break-in counts.</small>
  ${rows.length ? button("robberyMap", "Map robbery mentions", "Map", "link") : "<small>Public feeds may miss local robberies.</small>"}
  <div class="scroll">${rows.map((h) => `<div class="digest"><b>${esc(h.place)} · ${esc(h.topic)}</b><small>${esc(context(h))} · ${esc(h.sources.join(" + "))} · Published ${stamp(h.published)} SAST</small></div>`).join("")}</div></details>`;
}
export function inNewsArea(card, item) {
  const area = card.active;
  return (
    !area ||
    (!area.paused &&
      ((item.centre && distance(area, item.centre)[0] <= area.radius) ||
        (card.area === "monitoring" &&
          item.area === area.province &&
          item.place === area.name)))
  );
}
export function breakins(card) {
  const b = card.data.briefing;
  if (!b?.breakins || card.area === "monitoring") return "";
  const area = card.active;
  if (area?.paused) return "";
  const hits = b.breakins.filter(
    (h) => !area || (h.centre && distance(area, h.centre)[0] <= area.radius),
  );
  const robberies = (b.robberies || []).filter(
    (h) => !area || (h.centre && distance(area, h.centre)[0] <= area.radius),
  );
  const title = area
    ? "Break-in mentions · Place centres within " +
      Number(area.radius) +
      " km of " +
      (card.nearby ? "phone" : "watch")
    : "National break-in mentions";
  const missing = b.breakins.filter((h) => !h.centre).length;
  const available = Object.entries(b.feeds).some(
    ([n, v]) => n !== "alerts.live" && v.status === "Available",
  );
  return `<section class="bulletins"><details ${hits.length ? "open" : ""}><summary>${title} · ${hits.length || (available ? "0" : "—")}</summary>
  <small>Published in the past 30 days · Unverified · Independent of incident filters. News alerts are optional. ${area ? "Distance uses public place centres only. " + (missing ? missing + " without centres nationwide. Choose All reports to review them." : "") : "A mention may refer to an older event."}</small>
  <details class="archive-info"><summary>Archive details</summary>${scanNote(b)}</details>
  ${evidence(hits)}
  ${hits.length ? mentions(hits) : "<small>Local reports may be missing. No conclusion about safety is possible.</small>"}
  </details>
  ${b.robberies ? robberyList(robberies, available, area ? "Robbery mentions · Place centres within " + Number(area.radius) + " km of " + (card.nearby ? "phone" : "watch") : "National robbery mentions", (h) => (area ? distance(area, h.centre)[0].toFixed(1) + " km to public centre" : h.area)) : ""}</section>`;
}
function localDates(hits, nearby, available) {
  const local = [...hits, ...nearby];
  if (!available && !local.length)
    return "<small>Local date check unavailable</small>";
  const dated = local
    .filter((h) => recentDay(h))
    .sort((a, b) => b.reported_day.localeCompare(a.reported_day));
  const week = dated.filter((h) => recentDay(h, 7)).length;
  const unknown = local.filter((h) => !h.reported_day).length;
  return `<details class="local-dates"><summary>Local bulletin dates · ${week} in 7 days · ${dated.length} in 30 days</summary>
  <small>Selected place and nearby centres combined · SAST calendar days · ${unknown} without a date · ${local.length - unknown - dated.length} outside 30 days. A bulletin date may refer to a response or investigation. These unverified mentions do not establish when a break-in occurred.</small>
  ${dated.length ? mentions(dated) : "<small>No matching dated bulletins. Check the publication lists below for undated mentions.</small>"}</details>`;
}
function coverageNote(b, rows, available) {
  const names = new Set(rows.flatMap((h) => h.sources));
  const contributions = [...names]
    .map((name) => {
      const matching = rows.filter((h) => h.sources.includes(name));
      return {
        name,
        latest: Math.max(...matching.map((h) => h.published)),
        breakins: matching.filter((h) => !h.topic).length,
        robberies: matching.filter((h) => h.topic).length,
      };
    })
    .sort((a, b) => b.latest - a.latest);
  const recent = rows.filter((h) => h.published >= now() - 7 * day).length;
  const status = !available
    ? "Sources unavailable"
    : !rows.length
      ? "No local news matches"
      : !recent
        ? "Older local coverage"
        : names.size < 2
          ? "Single-source coverage"
          : "Multiple sources reporting";
  const districtRows = [...(b.breakins || []), ...(b.robberies || [])]
    .filter((h) => h.district)
    .sort((a, b) => b.published - a.published);
  return `<div class="local-watch"><b>${status}</b>
 <small>Break-in and robbery mentions in this place or radius · ${recent} published in 7 days · ${names.size} feeds in 30 days. Overlap and missing reports are possible. This does not measure safety.</small>
 ${contributions.length ? `<details class="contributors"><summary>Feeds with local mentions · ${names.size}</summary><small>One story can appear in multiple feeds. These figures count publications.</small><div class="scroll">${contributions.map((c) => `<div class="digest"><b>${esc(c.name)}</b><span>Break-ins · ${c.breakins} · Robberies · ${c.robberies}</span><small>Last published ${stamp(c.latest)} SAST</small></div>`).join("")}</div></details>` : ""}
 <small>Archive pace · ${{ fast: "Catch up", paused: "Paused", gentle: "Gentle" }[b.pace] || "Gentle"}</small>
 ${
   b.scope && b.scope !== "radius"
     ? `<details class="precinct"><summary>Additional precinct mentions · ${districtRows.length}</summary>
 <small>Outside this radius · ${b.districts?.length ? "Selected precinct first · " + esc(b.districts.join(" · ")) : "No matching boundary. Radius only."}</small>
 <small>Public place centres within approximate police boundaries. This list contains unverified news, separate from SAPS statistics.</small>
 <div class="scroll">${districtRows.map((h) => `<div class="digest"><b>${esc(h.place)} · ${esc(h.topic || "Break-in mention")}</b><span>${esc(h.district)}</span><small>${esc(h.sources.join(" + "))} · Published ${stamp(h.published)} SAST</small></div>`).join("")}</div></details>`
     : ""
 }
 </div>`;
}
export function areaCoverage(data) {
  const b = data.briefing,
    area = data.monitoring;
  if (!b) return "<small>Enable national news to check local mentions.</small>";
  const outlets = Object.entries(b.feeds).filter(
    ([name]) => name !== "alerts.live",
  );
  const available = outlets.filter(([, v]) => v.status === "Available").length;
  const exact = (h) => h.area === area.province && h.place === area.name;
  const inside = (h) => h.centre && distance(area, h.centre)[0] <= area.radius;
  const local = b.groups.filter(
    (g) => !g.sources.includes("alerts.live") && (exact(g) || inside(g)),
  );
  const items =
    b.breakins ||
    local
      .filter((g) => g.topic === "Housebreaking")
      .map((g) => ({ ...g, published: g.latest }));
  const robberies = (b.robberies || []).filter((h) => exact(h) || inside(h));
  const hits = items.filter(exact);
  const nearby = items.filter((h) => !exact(h) && inside(h));
  const count = (rows) =>
    available || rows.length
      ? rows.reduce((n, h) => n + (h.count || 1), 0)
      : "—";
  return `<div class="benchmark"><strong>Local break-in check</strong>
  <small>${esc(area.place)} · Exact name and province · Published within 30 days</small>
  <div class="source-info"><b>${count(hits)} · Break-in mentions</b><span>${count(hits.filter((h) => h.residential))} · Possible residential</span><span>${available}/${outlets.length} · RSS feeds available</span></div>
  ${available < outlets.length ? "<small>Unavailable sources may show cached results.</small>" : ""}
  <small>${hits.length ? "Latest mention · " + stamp(hits[0].published) + " SAST" : "Local break-ins may be missing from public news."} Individual cases cannot be inferred from these counts.</small>
  ${coverageNote(b, [...hits, ...nearby, ...robberies], available)}
  ${localDates(hits, nearby, available)}
  ${review(b, area)}
  <details class="archive-info"><summary>Archive details</summary>${scanNote(b)}</details>
  ${evidence(hits)}
  ${hits.length ? mentions(hits) : ""}
  <details><summary>Other places within ${Number(area.radius)} km · ${count(nearby)} ${count(nearby) === 1 ? "mention" : "mentions"}</summary><small>Separate from exact matches · Distance to public place centres</small>${mentions(nearby)}</details>
  ${
    b.robberies
      ? robberyList(robberies, available, "Separate robbery mentions", (h) =>
          exact(h) ? "Selected place" : "Nearby centre",
        )
      : ""
  }
  ${local.length ? `<details><summary>Area news · All topics</summary><div class="scroll">${local.map((g) => `<p>${esc(g.place)} · ${esc(g.topic)} × ${Number(g.count)}<small>${esc(g.sources.join(" + "))} · ${stamp(g.latest)} SAST</small></p>`).join("")}</div></details>` : ""}</div>`;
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
 <details class="dated"><summary>Matching reports · ${rows.length} / ${source?.dated?.length || 0}</summary><div class="scroll">${rows.map((r) => `<p>${esc(r.date)} · ${esc(r.province)} · ±${r.uncertainty_m} m · ${distance(card.origin, r)[0].toFixed(1)} km ${card.nearby ? "from phone" : card.area === "monitoring" ? "from centre" : "from home"}</p>`).join("")}</div></details>`;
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
// The backend retains robbery articles individually. Other topics are
// deduplicated groups, each of which can represent multiple publications.
export const seriousTopics = {
  murder: ["Murder", "Murder", "TriangleAlert"],
  homeRobbery: ["Home robbery", "Home invasion / robbery", "House"],
  kidnapping: ["Kidnapping", "Kidnapping", "Search"],
  shooting: ["Shooting", "Shooting", "Crosshair"],
  hijacking: ["Hijacking", "Hijacking", "Car"],
  armedRobbery: ["Armed robbery", "Armed robbery", "Siren"],
};

const seriousFilters = Object.fromEntries(
  Object.entries(seriousTopics).map(([id, [, label]]) => [id, label]),
);

function robberyRows(rows) {
  return rows.map((h) => ({ ...h, latest: h.published, count: 1 }));
}

// Keep the count and map on the same place, topic and source rules. Never
// infer a neighbourhood from a province-only mention or regional alert.
export function seriousRows(card, id) {
  const [topic] = seriousTopics[id];
  const b = card.data.briefing;
  const indexed = id === "homeRobbery" || id === "armedRobbery";
  const rows = indexed && b.robberies ? robberyRows(b.robberies) : b.groups;
  return rows.filter(
    (g) =>
      g.topic === topic &&
      g.place &&
      !g.sources.includes("alerts.live") &&
      g.latest >= now() - 30 * day &&
      inNewsArea(card, g),
  );
}

export function newsControls(card) {
  return `<strong>News by place</strong>
 <small>RSS mentions · Published within 30 days · Public place centres only. Shading represents mentions, never incident locations. Uses the selected radius. Choose All reports for national coverage. Incident filters do not apply.</small>
 ${select("newsScope", "News map filter", { all: "All news topics", breakins: "Break-in mentions", robberies: "Robbery mentions", ...seriousFilters, dated: "Break-ins with a reported date", residential: "Possible residential break-ins" }, card.newsScope || "all")}
 ${card.newsScope === "dated" ? "<small>Reported date in the past 30 SAST calendar days. Publication time is separate.</small>" : ""}
 ${Object.hasOwn(seriousTopics, card.newsScope) ? "<small>Only named places are included. Public feeds can miss reports. Home invasions are grouped with home robberies.</small>" : ""}
 <small id="mappedNews">Matching places…</small>`;
}
function newsGroups(card) {
  const b = card.data.briefing,
    scope = card.newsScope || "all";
  if (!b) return [];
  if (Object.hasOwn(seriousTopics, scope)) return seriousRows(card, scope);
  const all = scope === "all";
  // The rolling indexes replace the matching topics in current feed snapshots.
  const groups = all
    ? b.groups.filter(
        (g) =>
          g.place &&
          !g.sources.includes("alerts.live") &&
          !(
            b.robberies &&
            ["Robbery", "Armed robbery", "Home robbery"].includes(g.topic)
          ),
      )
    : [];
  if (b.robberies && (all || scope === "robberies"))
    groups.push(...robberyRows(b.robberies));
  if (
    b.breakins &&
    (all || ["breakins", "residential", "dated"].includes(scope))
  ) {
    const retained = card.data.briefing.breakins.filter((h) =>
      card.newsScope === "dated"
        ? recentDay(h)
        : card.newsScope === "residential"
          ? h.residential
          : true,
    );
    const keys = new Set(retained.map((h) => h.place + "|" + h.area));
    for (let i = groups.length - 1; i >= 0; i--) {
      const g = groups[i];
      if (g.topic === "Housebreaking" && keys.has(g.place + "|" + g.area))
        groups.splice(i, 1);
    }
    for (const h of retained)
      groups.push({
        ...h,
        topic: "Break-in mention",
        latest: h.published,
        count: 1,
      });
  }
  return groups.filter((g) => inNewsArea(card, g));
}
export async function drawNews(card, map) {
  const [places] = await geography();
  if (card.map !== map) return;
  const groups = newsGroups(card);
  const buckets = new Map();
  for (const g of groups) {
    const k = g.place + "|" + g.area;
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(g);
  }
  const indexed = new Map();
  for (const [name, province, lat, lon, region] of places) {
    const key = name + "|" + province;
    if (!region && buckets.has(key)) {
      const previous = indexed.get(key);
      if (!indexed.has(key)) indexed.set(key, [lat, lon]);
      else if (previous && (previous[0] !== lat || previous[1] !== lon))
        indexed.set(key, null);
    }
  }
  for (const [key, point] of indexed) {
    if (!point) {
      indexed.delete(key);
      continue;
    }
    const rows = buckets.get(key);
    const count = rows.reduce((n, g) => n + g.count, 0);
    const body = rows
      .map(
        (g) =>
          `${esc(g.topic)} × ${g.count} · Published ${stamp(g.latest)} SAST${g.reported_day ? "<br>Reported date " + esc(g.reported_day) : ""}<br>${esc(g.sources.join(" + "))}`,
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
    out.textContent = `Places mapped ${card.active ? "in selected area" : "nationwide"} · ${indexed.size} / ${buckets.size} · Choose All reports for the national view. Unresolved places remain in Overview.`;
}

export function feedHealth(card) {
  const b = card.data.briefing;
  if (!b) return "";
  const feeds = Object.entries(b.feeds).filter(([k]) => k !== "alerts.live");
  const working = feeds.filter(([, v]) => v.status === "Available");
  const delayed = working.filter(
    ([, v]) => !v.published || now() - v.published > 7 * day,
  );
  const eligible = b.eligible && b.eligible <= now();
  return `<div class="scope-status rss-health"><strong>RSS · ${working.length}/${feeds.length} connected</strong><span class="${delayed.length ? "amber" : "mint"}">${delayed.length} older than 7 days or undated</span><small>Local coverage varies · ${esc(b.feeds["alerts.live"]?.status || "Unavailable")} · alerts.live</small>
 ${card.data.admin ? (eligible ? button("refresh", "Refresh news", "RefreshCw", "link") : `<small>${b.eligible ? "Refresh available " + stamp(b.eligible) + " SAST" : "Automatic retries pending"}</small>`) : ""}</div>`;
}
export function combined(card, rows) {
  const b = card.data.briefing;
  if (!b) return "";
  const area = card.active;
  const news = [
    ...(b.breakins || []).map((h) => ({
      ...h,
      topic: "Break-in mention",
      latest: h.published,
    })),
    ...(b.robberies || []).map((h) => ({ ...h, latest: h.published })),
    ...b.groups.filter(
      (g) =>
        !(
          b.robberies &&
          ["Home robbery", "Robbery", "Armed robbery"].includes(g.topic)
        ) &&
        g.topic !== "Housebreaking" &&
        !g.sources.includes("alerts.live") &&
        g.place,
    ),
  ];
  const entries = news
    .filter(
      (h) =>
        h.latest > now() - Math.min(30, card.days) * day &&
        (!area ||
          (h.centre && distance(area, h.centre)[0] <= area.radius) ||
          (card.area === "monitoring" &&
            (h.district ||
              (h.place === area.name && h.area === area.province)))),
    )
    .map((h) => ({
      time: h.latest,
      html: `<div class="digest"><strong>${esc(h.topic)} · ${esc(h.place)}</strong><small>${h.district && card.area === "monitoring" ? "Precinct · " + esc(h.district) + " · " : ""}RSS · Latest publication ${stamp(h.latest)}${h.reported_day ? " · Reported date " + esc(h.reported_day) : ""} · ${esc(h.sources.join(" + "))}</small></div>`,
    }));
  if (card.data.admin && !area) {
    for (const s of card.data.signals || []) {
      if (s.time > now() - card.days * day)
        entries.push({
          time: s.time,
          html: `<div class="digest"><strong>Private signal · ${esc(s.kind.replaceAll("_", " "))}</strong><small>${esc(s.source)} · ${stamp(s.time)} SAST · No location</small></div>`,
        });
    }
  }
  for (const r of rows.slice(0, 60))
    entries.push({ time: r.time, html: card.row(r) });
  return `<section><details><summary>Reports and news timeline</summary><small>SAST · Report occurrence or publication. Private signals appear only in All reports for admins. RSS uses public centres and the selected period up to 30 days. Other filters apply to incidents only. Unverified.</small><div class="scroll">${
    entries
      .sort((a, b) => b.time - a.time)
      .slice(0, 60)
      .map((r) => r.html)
      .join("") || "No matches for these filters"
  }</div></details></section>`;
}
