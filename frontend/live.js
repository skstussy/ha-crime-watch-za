import {
  icon,
  button,
  select,
  esc,
  toggle,
  input,
  stamp,
  now,
  day,
  matches,
} from "./ui.js";
import { inNewsArea } from "./coverage.js";

export function discoverySettings(d) {
  const a = d.insights || {},
    p = a.policy || {};
  const entries = { "": "Off", ...a.inboxes };
  const watches = Object.fromEntries(d.areas.map((w) => [w.id, w.name]));
  return `<section class="policy"><h3>Discovery and freshness</h3>
 ${select("cw_window", "Publication window", { 6: "6 hours", 12: "12 hours", 24: "24 hours", 48: "48 hours" }, p.window ?? 6)}
 <small>Older publications beyond six hours carry a Delayed label. Archive pages and first checks stay silent. Changing this window starts a fresh baseline.</small>
 ${toggle("cw_adaptive", "Adaptive RSS checks", p.adaptive)}
 <small>Prioritise active regional sources with conditional requests or a published interval. Checks range from about 15 minutes to six hours. Publisher limits take precedence.</small>
 ${toggle("cw_gdelt", "Experimental national search · GDELT", p.gdelt)}
 <small>Searches South African publications hourly with general crime terms. No saved place or location is sent. Results use discovery time, appear only in Live Intelligence for administrators and never alert. Rate limits can leave gaps.</small>
 </section><section class="policy"><h3>Private bulletins</h3>
 <small>Use a dedicated authorised HA IMAP folder, including for optional Google Alerts. Match the last five characters of the integration entry ID. The sender filter alone cannot authenticate an email. HA event data and logs may contain personal information.</small>
 ${select("cw_mail_entry", "IMAP entry", entries, p.mail_entry || "")}
 <label>Exact folder<input name="cw_mail_folder" maxlength="160" value="${esc(p.mail_folder || "")}" autocomplete="off" placeholder="Bulletins"></label>
 <label>Approved sender<input name="cw_mail_sender" type="email" maxlength="160" autocomplete="off" value="${esc(p.mail_sender || "")}" placeholder="bulletins@example.org"></label>
 ${toggle("cw_mail_alerts", "Notify for selected local email topics", p.mail_alerts)}
 <small>At most once an hour for matching monitoring-area mail sent within six hours. Uses Home quiet hours. Only coarse classifications appear in the administrator timeline. Disabling or changing the mailbox clears the retained bulletin list.</small>
 </section><section class="policy"><h3>Proximity and destinations</h3>
 <small>Primary tracker only. Requires Home alerts, notifications and background proximity alerts. Applies only to timed local, file or HA sensor reports up to 15 minutes old.</small>
 ${toggle("cw_entry_alerts", "Alert on entering a recent report radius", p.entry_alerts)}
 ${toggle("cw_reminder", "One reminder after five minutes nearby", p.reminder)}
 ${select("cw_proximity", "Raise nearby priority", { 0: "Off", 1: "Within 1 km", 2: "Within 2 km", 5: "Within 5 km" }, p.proximity ?? 0)}
 ${select("cw_destination", "Destination watch", { "": "Off", ...watches }, p.destination || "")}
 ${input("cw_destination_radius", "Radius while inside destination · km", "number", p.destination_radius ?? 5, 'min="1" max="100"')}
 <small>The destination radius replaces the travel or normal radius while inside this watch. It does not move the watch.</small></section>`;
}
const age = (t) => {
  if (!t) return "No data";
  const m = Math.max(0, Math.floor((now() - t) / 60));
  return m < 60
    ? m + " min ago"
    : m < 1440
      ? Math.floor(m / 60) + " h ago"
      : Math.floor(m / 1440) + " d ago";
};
const clock = (t) => (t ? stamp(t) + " SAST" : "Unknown");
function sourceRow(r) {
  const rate = r.matches ? Math.round((100 * r.located) / r.matches) : null;
  return `<details class="source-row"><summary><span>${esc(r.name)}<small>${r.failures ? "Unavailable" : age(r.published)} · ${r.classified} named</small></span><span class="meter"><i style="width:${rate ?? 0}%"></i></span><strong>${rate === null ? "—" : rate + "%"}</strong><b>${r.local30} / ${r.local90}</b></summary>
 <div><small>Checked · ${clock(r.checked)}<br>Next check · ${clock(r.next)} · ${r.failures} consecutive failures ${esc(r.reason || "")}</small>
 <small>Latest named match · ${clock(r.latest)}<br>Mean time from publication to first check · ${r.delay == null ? "Unknown" : r.delay + " min"} · ${r.follow} possible follow-ups</small>
 <small>Latest feed · ${r.items} entries · ${r.matches} classifications · ${r.located} located · ${r.duplicates} repeated matches · ${r.excluded} unmatched or excluded<br>${r.invalid || 0} invalid or outside window · ${r.negated || 0} negative or disputed wording · ${Math.max(0, r.matches - r.located)} without a unique place</small></div></details>`;
}
export function intelligence(c, watch) {
  const d = c.data,
    b = d.briefing || {},
    h = d.overview_health || {},
    q = b.quality || [],
    discovery = d.admin ? d.insights?.discovery || {} : {};
  const scope = c.liveScope || "all",
    cutoff = now() - 30 * day;
  const list = [],
    add = (r, type, name, topic) => {
      if (r.published >= cutoff && inNewsArea(c, r))
        list.push({
          type,
          t: r.published,
          topic,
          source: name,
          place: r.place,
          found: r.found,
          day: r.reported_day,
          follow: r.follow_up,
          archive: r.archive,
        });
    };
  for (const r of d.reports)
    if (r.time >= cutoff && (!c.active || matches(c.active, r)))
      list.push({
        type: "report",
        t: r.time,
        topic: d.categories[r.category] || "Report",
        source: r.source,
        found: r.received,
        id: r.id,
      });
  for (const r of [
    ...(b.breakins || []),
    ...(b.robberies || []),
    ...(b.serious || []),
  ])
    add(r, "news", r.sources.join(" · "), r.topic || "Break-in");
  for (const [k, src] of Object.entries(discovery))
    for (const r of src.rows || [])
      add(r, k, k === "mail" ? "Private bulletin" : "GDELT", r.topic);
  list.sort((a, b) => b.t - a.t);
  const filtered = list.filter((r) => scope === "all" || r.type === scope);
  const groups = ["Today", "Yesterday", "Previous 7 days", "Previous 30 days"];
  const daily = groups.map(() => []);
  for (const row of filtered.slice(0, c.limit || 40)) {
    const delta =
      Math.floor((now() + 7200) / day) - Math.floor((row.t + 7200) / day);
    daily[delta <= 0 ? 0 : delta === 1 ? 1 : delta < 7 ? 2 : 3].push(row);
  }
  const labels = {
    news: "Published",
    mail: "Email sent",
    search: "Indexed",
    report: "Reported occurrence",
  };
  const item = (
    r,
  ) => `<article class="intel-entry ${r.type}">${icon(r.type === "report" ? "MapPin" : r.type === "mail" ? "ShieldCheck" : "Radio", 18)}
 <div><strong>${esc(r.topic)}${r.place ? " · " + esc(r.place) : ""}</strong>
 <small>${esc(r.source)}${r.archive ? " · Archive" : ""}${r.follow ? " · Possible follow-up" : ""}</small>
 <small>${labels[r.type]} · ${clock(r.t)}${r.day ? " · Reported date " + esc(r.day) : ""}<br>First seen · ${clock(r.found)}</small></div>
 ${r.id ? button("detail:" + esc(r.id), "Details", "ChevronRight", "link") : `<small>${age(r.t)}</small>`}</article>`;
  const stat = (glyph, name, value) =>
    `<div>${icon(glyph, 19)}<small>${name}</small><strong>${value}</strong></div>`;
  const latest = list.find((r) => r.type === "news");
  return `<div class="intelligence"><section class="live-banner"><div class="line"><h3>${icon("RadioTower")} Live Intelligence</h3>${c.nearby ? "" : watch}</div>
 <div class="intel-stats">${stat("Radio", "RSS connected", h.total ? h.active + " / " + h.total : "Off")}${stat("Clock", "Stale or undated", h.total ? h.stale : "—")}${stat("MapPin", "Mentions · 7 days", h.active ? list.filter((r) => r.type === "news" && r.t >= now() - 7 * day).length : "—")}${stat("Activity", "Latest publication", age(latest?.t))}</div>
 <p>Last successful RSS check · ${clock(Math.max(0, ...q.map((s) => s.checked || 0)))}</p>
 <small>Unverified · Public place centres are approximate. Publication and discovery times do not establish when a crime happened. Missing coverage cannot establish safety.</small>
 ${Object.entries(discovery)
   .map(
     ([k, v]) =>
       `<p>${k === "mail" ? "Private bulletins" : "GDELT · experimental"} · ${esc(v.status || "Waiting")} · ${age(v.checked)}${v.next ? " · Next check " + clock(v.next) : ""}</p>`,
   )
   .join("")}
 ${d.online?.["FORGE Map"] ? `<p>FORGE Map · ${esc(d.online["FORGE Map"].status)} · Latest timed report ${age(d.online["FORGE Map"].latest)} · Checked ${age(d.online["FORGE Map"].checked)}</p>` : ""}</section>
 <div class="intel-grid"><section><div class="line"><h3>Timeline</h3>${select("liveScope", "Show", { all: "All updates", report: "Timed reports", news: "RSS mentions", ...("search" in discovery ? { search: "National search" } : {}), ...("mail" in discovery ? { mail: "Private bulletins" } : {}) }, scope)}</div>
 ${daily.map((rows, i) => (rows.length ? `<h4>${groups[i]}</h4>${rows.map(item).join("")}` : "")).join("") || "<p>No matching updates in 30 days.</p>"}
 ${filtered.length > (c.limit || 40) ? button("liveMore", "Show more", "Plus") : ""}
 </section><section><h3>Source performance</h3><p>${d.monitoring ? "Monitoring area" : "Home"} · Front pages since tracking began. Counts reflect classified mentions, including follow-ups.</p>
 <small>Located share of the latest classifications · Local matches over 30 / 90 days. Expand for exclusions and publication delays.</small>
 ${q.map(sourceRow).join("") || "<p>No RSS diagnostics available yet.</p>"}</section></div></div>`;
}
