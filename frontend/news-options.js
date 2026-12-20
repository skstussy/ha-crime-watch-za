import { button, esc, select, toggle } from "./ui.js";

const scope = {
  radius: "Place and radius",
  precinct: "Also include the police precinct",
  neighbours: "Also include bordering precincts",
};
const pace = {
  gentle: "Gentle · 1 page every 2 minutes",
  fast: "Catch up · up to 4 hosts per minute",
  paused: "Pause archive checks",
};

export function newsOptions(data, compact = false) {
  const p = data.news_options || {},
    sources = data.publishers || [];
  return `<section class="reader"><h3>Local news alerts</h3>
 <small>Opt in to unverified publications within your publication window. Reports may describe older events. First checks and archive pages stay silent. These notices never create incidents.</small>
 ${toggle("newsBreakins", "Break-in mentions", p.breakins)}
 ${toggle("newsRobberies", "Robbery mentions", p.robberies)}
 ${toggle("newsGps", "Also match the background phone radius", p.gps)}
 <small>Requires national news, notifications and Home alerts. Home quiet hours apply. Phone matching also needs background proximity alerts and a fresh GPS fix. Incident severity and category filters do not apply to news.</small>
 ${!data.monitoring && !compact ? "<small>Choose a monitoring area in My Watch Areas or enable phone matching.</small>" : ""}
 ${select("newsScopeMode", "Monitoring area news coverage", scope, p.scope || "radius")}
 <small>Uses approximate public place centres and offline district boundaries. Extending coverage can include places beyond your radius. GPS matching always uses its own radius.</small>
 ${select("newsPace", "Archive pace", pace, p.pace || "gentle")}
 <small>Latest feeds use an hourly schedule by default. Catch up checks at most one older page per host per minute. Pause keeps saved mentions until expiry.</small>
 ${
   compact || !sources.length
     ? ""
     : `<details><summary>Choose RSS feeds · ${sources.length - (p.disabled || []).length} enabled slots</summary>
 <small>Untick to stop requests and remove retained mentions from that feed when you save. Authorised RSS needs a URL.</small>
 <div class="scroll">${sources
   .slice()
   .sort()
   .map((n) => toggle("publisher", n, !p.disabled?.includes(n), n))
   .join("")}</div></details>`
 }
 </section>`;
}

export function options(form, data) {
  const f = new FormData(form);
  return {
    pace: f.get("newsPace"),
    scope: f.get("newsScopeMode"),
    breakins: f.has("newsBreakins"),
    robberies: f.has("newsRobberies"),
    gps: f.has("newsGps"),
    disabled: form.querySelector("[name=publisher]")
      ? (data.publishers || []).filter(
          (n) => !f.getAll("publisher").includes(n),
        )
      : data.news_options?.disabled || [],
  };
}

export function guide(card, area) {
  const d = card.data,
    s = d.settings;
  card.setupArea = area;
  card.modal(
    "2 of 3 · Choose sources and alerts",
    `<form id="guide">
 ${toggle("news", "National news and regional alerts", s.news)}
 <small>Optional hourly publisher requests for personal use. Your location stays in Home Assistant.</small>
 ${newsOptions(d, true)}
 ${toggle("alerts", "Send notifications", s.alerts)}
 ${select("companion", "Delivery for all notifications", { ...d.targets, [s.companion]: d.targets[s.companion] || "Unavailable device" }, s.companion)}
 <button class="primary">Review setup</button></form>`,
  );
}

export function reviewSetup(card, form) {
  const f = new FormData(form),
    area = card.setupArea,
    d = card.data;
  const o = options(form, d),
    s = {
      news: f.has("news"),
      alerts: f.has("alerts"),
      companion: f.get("companion"),
      news_options: o,
    };
  card.setupDraft = { area, options: s };
  const warnings = [];
  if (
    (o.breakins || o.robberies) &&
    (!s.alerts || !s.news || !d.areas[0].alerts)
  )
    warnings.push(
      "News alerts are paused until national news, notifications and Home alerts are on.",
    );
  if (
    o.gps &&
    (!d.settings.gps_alerts ||
      !d.settings.gps_tracker ||
      d.settings.gps_tracker === "none")
  )
    warnings.push(
      "Phone matching needs a GPS tracker and proximity alerts in Settings.",
    );
  card.modal(
    "3 of 3 · Review setup",
    `<p>${esc(area.place)} · ${Number(area.radius)} km</p><p>News · ${s.news ? "On" : "Off"}<br>${scope[o.scope]}<br>${pace[o.pace]}</p>
 <p>News topics · ${[o.breakins ? "Break-ins" : "", o.robberies ? "Robberies" : ""].filter(Boolean).join(", ") || "Off"}<br>Include phone · ${o.gps ? "Yes" : "No"}</p>
 <p>All notification delivery · ${s.alerts ? esc(d.targets[s.companion] || "Unavailable device") : "Off"}</p>
 ${warnings.map((w) => `<small class="amber">${w}</small>`).join("")}
 <small>Applies to this Home Assistant installation. Home and GPS positions stay unchanged.</small>
 ${button("setupApply", "Apply setup", "ShieldCheck", "primary")}`,
  );
}

export async function sendTest(card) {
  const out = card.root.querySelector("#testResult");
  if (card.dirty) {
    out.textContent = "Save your settings before testing delivery.";
    return;
  }
  if (card.testing) return;
  card.testing = true;
  out.textContent = "Sending a test to the saved destination…";
  try {
    const r = await card.call("test_notification");
    out.textContent =
      r.delivery === "companion"
        ? "Companion App service accepted the test. Check your phone."
        : r.delivery === "persistent"
          ? "Test posted to Home Assistant notifications."
          : "Delivery could not be confirmed.";
  } catch {
    out.textContent = "Unable to send. Allow one minute between tests.";
  } finally {
    card.testing = false;
  }
}
