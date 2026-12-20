import { age } from "./coverage.js";
import { cellToBoundary, isValidCell, cellToLatLng } from "h3-js";
import { esc, pairs, select, stamp, toggle, now, day } from "./ui.js";

const links = {
  "NovaNews Crime": "https://novanews.co.za/tag/crime/",
  "PE Express Crime": "https://novanews.co.za/peexpress/tag/crime/",
  "Cape Towner": "https://capetowner.co.za/",
  "Smile FM": "https://smilefm.co.za/",
  DFA: "https://dfa.co.za/",
  "Rising Sun": "https://risingsunnewspapers.co.za/",
  "Southern Courier": "https://www.citizen.co.za/southern-courier/",
  "Ridge Times": "https://www.citizen.co.za/ridge-times/",
  "Middelburg Observer": "https://www.citizen.co.za/middelburg-observer/",
  "Potchefstroom Herald": "https://www.citizen.co.za/potchefstroom-herald/",
  "Sedibeng Ster": "https://www.citizen.co.za/sedibeng-ster/",
  "Highway Mail": "https://www.citizen.co.za/highway-mail/",
  "Daily News": "https://dailynews.co.za/",
  "The Mercury": "https://themercury.co.za/",
  "The Post": "https://thepost.co.za/",
  "Pretoria News": "https://pretorianews.co.za/",
  "Southern Mail": "https://southernmail.co.za/",
  "False Bay Echo": "https://falsebayecho.co.za/",
  "Weskus Nuus": "https://novanews.co.za/weskusnuus/",
  "St Francis Today": "https://stfrancistoday.com/",
  "Marshall Security": "https://marshallsecurity.co.za/",
  "Northglen News": "https://www.citizen.co.za/north-glen-news/",
  "Bloemfontein Courant": "https://www.bloemfonteincourant.co.za/",
  "Limpopo Chronicle": "https://www.limpopochronicle.co.za/",
  "Taung Daily News": "https://taungdailynews.com/",
  "The Witness": "https://witness.co.za/",
  "People's Post": "https://novanews.co.za/peoplespost/",
  "PE Express": "https://novanews.co.za/peexpress/",
  NoordkaapBulletin: "https://novanews.co.za/noordkaapbulletin/",
  "Northern News": "https://northernnews.co.za/",
  "Atlantic Sun": "https://atlanticsun.co.za/",
  "Athlone News": "https://athlonenews.co.za/",
  Plainsman: "https://plainsman.co.za/",
  "Constantiaberg Bulletin": "https://constantiabergbulletin.co.za/",
  "The Star": "https://thestar.co.za/",
  "Cape Argus": "https://capeargus.co.za/",
  "Cape Times": "https://capetimes.co.za/",
  "Weekend Argus": "https://weekendargus.co.za/",
  "Daily Voice": "https://dailyvoice.co.za/",
  eNCA: "https://www.enca.com/",
  Rekord: "https://www.citizen.co.za/rekord/",
  Lowvelder: "https://www.citizen.co.za/lowvelder/",
  "Zululand Observer": "https://www.citizen.co.za/zululand-observer/",
  "Knight Security Solutions": "https://knightsecurity.co.za/crime-reports",
  "Blue Security": "https://bluesecurity.co.za/",
  "Accidents.co.za Robbery":
    "https://www.accidents.co.za/category/crime/robbery/",
  "Accidents.co.za Murder":
    "https://www.accidents.co.za/category/crime/murder/",
  "Accidents.co.za Assault":
    "https://www.accidents.co.za/category/crime/assault/",
  "Fidelity Services Group": "https://fidelity-services.com/",
  "Cape Town ETC News": "https://www.capetownetc.com/news/",
  "Accidents.co.za Crime": "https://www.accidents.co.za/category/crime/",
  "Cape Town News": "https://ctnews.co.za/category/crime-safety/",
  ...Object.fromEntries(
    [
      "Western Cape",
      "Eastern Cape",
      "Northern Cape",
      "Limpopo",
      "Free State",
      "Gauteng",
      "Mpumalanga",
      "KwaZulu-Natal",
      "North West",
    ].map((p) => [
      "IOL " + p,
      "https://iol.co.za/news/south-africa/" +
        p.toLowerCase().replaceAll(" ", "-") +
        "/",
    ]),
  ),
  "IOL Crime & Courts": "https://iol.co.za/news/crime-and-courts/",
  "The Citizen": "https://www.citizen.co.za/news/south-africa/crime/",
  "Gov.za": "https://www.gov.za/rss-feeds",
  "Cape Town ETC": "https://www.capetownetc.com/",
  "Table Talk": "https://tabletalk.co.za/",
  TygerBurger: "https://novanews.co.za/tygerburger/",
  TimesLIVE: "https://www.timeslive.co.za/news/",
  SAnews: "https://www.sanews.gov.za/",
  IOL: "https://iol.co.za/news/south-africa/",
  "alerts.live": "https://alerts.live/",
};
const credit =
  '<a href="https://safetyintelligence.communitywolf.com/" target="_blank" rel="noopener noreferrer">Powered by SIA ↗</a>';
const status = (v) =>
  `<span class="${v.status === "Available" ? "mint" : "amber"}">${esc(v.status)}</span> <small>Last successful check · ${stamp(v.checked)} · Next check · ${stamp(v.next)} SAST</small>`;
function sources(data) {
  return Object.entries(data?.feeds || {})
    .map(
      ([k, v]) =>
        `<div class="source-info">${Object.hasOwn(links, k) ? `<a href="${links[k]}" target="_blank" rel="noopener noreferrer">${k === "alerts.live" ? "Data: " : ""}${esc(k)} ↗</a>` : esc(k)} ${status(v)}${v.matches != null ? `<small>Topic matches · ${v.matches}${v.recent != null ? " · Entries within 30 days · " + Number(v.recent) : ""} · Latest match · ${v.latest ? age(v.latest) : "—"}${v.published ? " · Newest RSS item · " + age(v.published) : ""}</small>` : ""}</div>`,
    )
    .join("");
}
export function contextSettings(data) {
  return `<section class="online">
 <h3>Regional monitoring</h3>
 ${toggle("news", "National news and regional alerts", data.settings.news)}
 <small>70 RSS feeds · All nine provinces · National and local news, police coverage and security bulletins · <a href="https://alerts.live/" target="_blank" rel="noopener noreferrer">Data: alerts.live</a> · Scheduled checks · Personal non-commercial use only</small>
 <small>Up to 30 days of named mentions across all eight topics are retained locally. Turn off to clear. Public place centres only. News notifications require separate opt-in.</small>
 <label>Authorised public RSS URL<input name="rss_url" type="url" maxlength="512" placeholder="https://example.org/feed/" value="${esc(data.settings.rss_url || "")}"></label>
 <small>Only use approved HTTPS feeds without credentials or queries. Changing the URL or aliases rebuilds the mention index.</small>
 <label>Alternate place names<input name="aliases" maxlength="320" placeholder="Joziburg=Johannesburg" value="${esc(data.settings.aliases || "")}"></label>
 <small>Map public landmarks, estates or alternate names to a supported suburb. Separate pairs with a semicolon. See the manual for supported places.</small>
 <details><summary>Source health</summary>${sources(data.briefing)}</details>
 <h3>Community Wolf · ${credit}</h3>
 ${wolfNote(data.wolf)}
 ${toggle("security", "Private security events", data.settings.security)}
 <small>Admin action · crime_watch_za.record_signal · Up to 100 events for seven days. Disable to clear.</small>
 </section>`;
}

export function briefing(card) {
  const { briefing: b, signals, admin } = card.data;
  const area = card.newsArea || "all";
  const topics = [...new Set((b?.groups || []).map((g) => g.topic))].sort();
  const topic = topics.includes(card.newsTopic) ? card.newsTopic : "all";
  const rows =
    b?.groups.filter(
      (g) =>
        (area === "all" || g.area === area) &&
        (topic === "all" || topic === g.topic),
    ) || [];
  const privateEvents =
    admin && signals?.length
      ? `<section><h3>Private security events</h3>
 <small>Admin only · SAST · Unverified · Separate from incident counts</small>
 <div class="scroll">${signals.map((s) => `<div class="digest"><b>${esc(s.kind.replace("_", " "))}</b><span>${esc(s.source)}</span><small>${stamp(s.time)}</small></div>`).join("")}</div></section>`
      : "";
  if (!b) return privateEvents;
  const section = (alerts) => {
    const items = rows.filter(
      (g) => g.sources.includes("alerts.live") === alerts,
    );
    return `<div><h3>${alerts ? "Regional alerts · Last seen" : "News topics · Published"}</h3>
 <small>Up to 30 days · SAST</small>
 <div class="scroll">${items.map((g) => `<div class="digest"><b>${esc(g.topic)} × ${Number(g.count)}${g.residential ? " · Possible residential" : ""}</b><span>${g.place ? esc(g.place) + " · " : ""}${esc(g.area)}</span><small>${esc(g.sources.join(" + "))}${g.sources.length > 1 ? (g.count > 1 ? " · Distinct headlines across outlets" : " · Shared coverage") : ""}${g.follow_up ? " · Possible follow-up" : ""} · ${stamp(g.latest)}${now() - g.latest > day ? " · delayed" : ""}</small></div>`).join("") || "<p>No matching items in this snapshot</p>"}</div></div>`;
  };
  return `<section class="online briefing"><div><h3>Regional monitoring</h3><small>Unverified topic matches · Independent of watch and incident filters</small></div>
 <div class="split">${select("newsTopic", "News topic", { all: "All topics", ...pairs(topics) }, topic)}${select("newsArea", "Province mentioned", { all: "All regions", ...pairs([...b.regions, "Unspecified"]) }, area)}</div>
 <div class="split">${section(false)}${section(true)}</div>
 <small>Counts can overlap. Publication and last seen times may differ from occurrence. Follow local authorities for safety advice.</small>
 <details class="health"><summary>Source health · ${Object.values(b.feeds).filter((v) => v.status === "Available").length}/${Object.keys(b.feeds).length} · <a href="https://alerts.live/" target="_blank" rel="noopener noreferrer">Data: alerts.live</a></summary>${sources(b)}</details></section>${privateEvents}`;
}

const wolfNote = (
  w,
) => `<div class="source-info">${w ? esc(w.place) + " · " + status(w) : "Disabled"}</div><small>Devices &amp; services → Crime Watch ZA → Reconfigure</small>
 <small>Partner key required. Only the chosen public place centre is sent daily and at startup. Provider charges may apply.</small>`;

function cells(w) {
  return Object.entries(w?.cells || {})
    .map(([id, s]) => [id, s.value, s.computed])
    .filter(([id, v]) => {
      if (!isValidCell(id) || !Number.isFinite(v) || v < 0 || v > 1)
        return false;
      const [lat, lon] = cellToLatLng(id);
      return lat >= -35 && lat <= -22 && lon >= 16 && lon <= 33.1;
    });
}
export function wolfControls(w) {
  const points = cells(w);
  return `<strong>Community Wolf · ${credit}</strong>${wolfNote(w)}
 ${points.length ? `<div class="scorekey">0 <i></i> 1 · SIA safetyScore · ${points.length} ${points.length === 1 ? "cell" : "cells"} · Oldest score · ${age(Math.min(...points.map((p) => p[2])))}</div><small>Area model scores only. Blank cells have no usable score. Select a cell for its value and model date.</small>` : "<small>No usable area scores</small>"}`;
}
export function drawWolf(map, w) {
  const layers = cells(w).map(([id, v, computed]) =>
    L.polygon(cellToBoundary(id), {
      weight: 2,
      color: "#edf3ff",
      fillColor: `hsl(${213 + 69 * v},75%,${36 + 34 * v}%)`,
      fillOpacity: 0.82,
      bubblingMouseEvents: false,
    })
      .bindPopup(
        `Community Wolf · SIA safetyScore · ${v}<br>Computed · ${stamp(computed)} SAST · ${age(computed)}`,
      )
      .addTo(map),
  );
  if (layers.length)
    map.fitBounds(L.featureGroup(layers).getBounds(), {
      padding: [20, 20],
      maxZoom: 16,
      animate: false,
    });
}
