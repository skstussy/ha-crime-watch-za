import {
  guide,
  newsOptions,
  options,
  reviewSetup,
  sendTest,
} from "./news-options.js";
import {
  confidence,
  areaCoverage,
  breakins,
  dateControls,
  newsControls,
  seriousTopics,
  contextButtons,
} from "./coverage.js";
import { briefing, contextSettings, wolfControls } from "./briefing.js";
import { localise } from "./language.js";
import { loadHistory, historyControls, timeline, activity } from "./history.js";
import { locationArea, locationControls } from "./nearby.js";
import { onlineSettings, coverage, recordNote } from "./online.js";
import { draw } from "./map.js";
import {
  navigation,
  filters,
  metrics,
  newsSummary,
  latestNews,
} from "./overview.js";
import {
  preferences,
  policy,
  simulate,
  health,
  brief,
  ordering,
  newsDetail,
  editorOptions,
  dragEditor,
} from "./insights.js";
import extras from "./insights.css";
import { intelligence, discoverySettings } from "./live.js";
import css from "./style.css";
import layout from "./layout.css";
import motion from "./motion.css";
import { skyline } from "./illustrations.js";
import logo from "./shield.svg";
import { statistics } from "./stats.js";
import {
  tabs,
  icon,
  esc,
  button as btn,
  pairs,
  input,
  select,
  toggle,
  now,
  stamp,
  distance,
  matches,
  dot,
  geography,
  day,
} from "./ui.js";
import {
  themes,
  palette,
  restore,
  persist,
  monitoring,
} from "./preferences.js";
import { feedHealth, combined } from "./coverage.js";
const range = {
  1: "24 hours",
  7: "7 days",
  30: "30 days",
  90: "90 days",
  365: "365 days",
};
const title = (name, action = "") =>
  `<div class="line"><h3>${name}</h3>${action}</div>`;
const field = (s, min, max, v) =>
  input(
    s,
    s === "lat" ? "Latitude" : "Longitude",
    "number",
    v.toFixed(2),
    `min="${min}" max="${max}" step="0.01"`,
  );
const coords = (p) =>
  `<div class="split">${field("lat", -35, -22, p.lat)}${field("lon", 16, 33.1, p.lon)}</div><p>Approximate coordinates only. Tap the Crime Map to choose another point.</p>`;
class CrimeCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("crime-watch-za-editor");
  }
  static getStubConfig() {
    return { theme: "auto", start: "Overview", home: false, days: 7 };
  }
  getCardSize() {
    return 12;
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    this.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && this.full) {
        this.full = false;
        this.render();
      }
    });
    Object.assign(this, {
      area: "home",
      tracker: "",
      nearRadius: 5,
      mode: "reports",
      series: "21",
      frame: 24,
      followLink: () => {
        if (this.smallKind) return;
        const link = location.hash.match(
          /^#cwza-(map|brief|news)-([a-zA-Z0-9]+)$/,
        );
        if (link && this.data && !this.config?.compact) {
          if (this.opened === link[0]) return;
          this.opened = link[0];
          const [, kind, topic] = link;
          if (kind === "map") {
            if (this.data.reports.some((r) => r.id === topic))
              this.action("show:" + topic);
          } else if (
            this.data.briefing &&
            ["breakins", "robberies", ...Object.keys(seriousTopics)].includes(
              topic,
            )
          ) {
            if (kind === "brief") newsDetail(this, topic);
            else {
              this.switchArea("all");
              this.action(
                topic === "breakins"
                  ? "bulletinMap"
                  : topic === "robberies"
                    ? "robberyMap"
                    : "seriousMap:" + topic,
              );
            }
          }
          return;
        }
        const id = location.hash.match(/^#cwza-([a-f0-9]{24})$/)?.[1];
        if (!id) {
          this.opened = null;
          return;
        }
        if (this.config?.compact || !this.data || this.opened === id) return;
        const r = this.data.reports.find((r) => r.id === id);
        if (r) {
          this.opened = id;
          this.detail(r);
        } else if (this.opening !== id) {
          this.opening = id;
          this.refresh();
        }
      },
      source: "all",
      cat: "all",
      level: "all",
      period: "day",
      limit: 40,
      layers: {
        radius: true,
        markers: true,
        heat: false,
        streets: false,
        labels: true,
        urban: true,
        roads: true,
      },
    });
    this.root.addEventListener("click", (e) => {
      const a = e.target.closest?.("[data-a]")?.dataset.a;
      if (a) this.action(a);
    });
    this.root.addEventListener("submit", (e) => {
      e.preventDefault();
      this.save(e.target);
    });
    this.root.addEventListener("change", (e) => {
      const { name, value, checked } = e.target;
      if (name === "zone") {
        const linked = value !== "";
        for (const field of this.root.querySelectorAll(
          "#watch [name=lat],#watch [name=lon]",
        ))
          field.disabled = linked;
        return;
      }
      if (e.target.closest("form,dialog") || name === "frame") return;
      this.stopPlayback();
      this.frame = 24;
      if (["rememberPhone", "autoNear", "keepFilters"].includes(name)) {
        this[name] = checked;
        if (!this.rememberPhone) this.autoNear = false;
        persist(this);
        this.render();
        return;
      }
      if (["follow", "accuracyRing", "scanRing", "heatSize"].includes(name)) {
        this[name] = name === "heatSize" ? +value : checked;
        if (name === "follow" && checked) this.view = null;
        this.render();
        return;
      }
      if (name === "tracker" || name === "nearRadius") {
        if (!this.nearby) return;
        this.seriousOpen = undefined;
        if (name === "tracker") this.tracker = value;
        else if (Number.isInteger(+value) && +value >= 1 && +value <= 100)
          this.nearRadius = +value;
        if (this.rememberPhone) persist(this);
        this.view = null;
        this.limit = 40;
        this.render();
        return;
      }
      if (name === "compareDistrict") {
        this.compareDistrict = value;
        this.showDistrict?.(this.districtIndex);
        return;
      }
      if (name === "historyShade" && value === "burglary") this.series = "21";
      if (
        name === "series" &&
        value !== "21" &&
        this.historyShade === "burglary"
      )
        this.historyShade = "counts";
      if (name === "mode" || name === "quarter" || name === "series") {
        if (name === "mode" && (value === "wolf" || this.mode === "wolf"))
          this.view = null;
        if (value === "wolf" && this.nearby) this.switchArea("home");
        this[name] = value;
        if (name === "mode" && value === "district") loadHistory(this);
        this.render();
        return;
      }
      if (Object.hasOwn(this.layers, name)) this.layers[name] = checked;
      else if (
        [
          "compare",
          "newsArea",
          "dateDays",
          "newsTopic",
          "newsScope",
          "liveScope",
          "historyShade",
          "compareDistrict",
          "area",
          "level",
          "cat",
          "period",
          "days",
          "source",
        ].includes(name)
      ) {
        if (name === "area") this.switchArea(value);
        else this[name] = name === "days" ? Number(value) : value;
        this.limit = 40;
      } else return;
      if (this.keepFilters && ["days", "cat", "level", "source"].includes(name))
        persist(this);
      this.render();
    });
    this.root.addEventListener("input", (e) => {
      if (e.target.name === "frame") {
        this.frame = +e.target.value;
        this.updateTime();
      }
      if (e.target.name === "search") this.search(e.target.value);
    });
  }
  get af() {
    return (
      this.config?.language === "af" ||
      ((!this.config?.language || this.config.language === "auto") &&
        this.h?.language === "af")
    );
  }
  stopPlayback() {
    clearInterval(this.playTimer);
    this.playing = false;
  }
  updateTime() {
    const time = this.root.querySelector("#time");
    if (!time) return;
    const cut = this.end - ((24 - this.frame) * this.days * day) / 24;
    const frameRows = this.rows.filter((r) => r.time <= cut);
    time.textContent = stamp(cut) + " SAST · " + frameRows.length;
    this.root.querySelector("[name=frame]").value = this.frame;
    this.replay?.(frameRows);
  }
  setConfig(c) {
    if (this.nearby) this.switchArea("home");
    this.config = { ...CrimeCard.getStubConfig(), ...c };
    this.follow = c.follow !== false;
    this.accuracyRing = true;
    this.scanRing = c.scan !== false;
    this.expanded = false;
    this.tab = Math.max(0, tabs.indexOf(this.config.start));
    this.layers.home = !!this.config.home;
    this.days = Object.hasOwn(range, c.days) ? Number(c.days) : 7;
    if (this.data) this.render();
  }
  set hass(h) {
    const changed =
      this.h?.connection !== h.connection || this.h?.user?.id !== h.user?.id;
    const theme = this.h?.themes?.darkMode !== h.themes?.darkMode;
    const moved =
      this.nearby &&
      this.tracker &&
      this.h?.states?.[this.tracker] !== h.states?.[this.tracker];
    if (changed) {
      if (this.nearby) this.switchArea("home");
      this.restored = false;
      this.fromWatch = null;
      this.area = "home";
      this.keepFilters = this.rememberPhone = this.autoNear = false;
      this.fold = true;
      this.previousWatch = "home";
      this.cat = this.source = this.level = "all";
      this.days = Object.hasOwn(range, this.config.days)
        ? Number(this.config.days)
        : 7;
      this.data = null;
      this.dirty = false;
      this.render();
    }
    this.h = h;
    if (changed || !this.loaded) this.refresh();
    else if (moved && this.data && this.isConnected) {
      if (this.follow) this.view = null;
      this.render();
    } else if (theme && this.config.theme === "auto") {
      this.root
        .querySelector("ha-card")
        ?.classList.toggle("light", h.themes?.darkMode === false);
      if (!this.dirty && !this.root.querySelector("dialog[open]"))
        this.render();
    }
  }
  connectedCallback() {
    window.addEventListener("hashchange", this.followLink);
    this.timer = setInterval(() => this.refresh(), 30000);
    if (this.h) this.refresh();
    if (this.data) this.render();
  }
  disconnectedCallback() {
    window.removeEventListener("hashchange", this.followLink);
    this.stopPlayback();
    clearInterval(this.timer);
    clearTimeout(this.locationExpiry);
    if (this.nearby) {
      this.restored = false;
      this.loaded = false;
      this.data = null;
      this.switchArea("home");
      this.root.replaceChildren();
    }
    this.pendingMap?.disconnect();
    this.pendingMap = null;
    const old = this.map;
    this.map = null;
    old?.off("moveend");
    old?.remove();
  }
  async refresh() {
    if (!this.h || !this.isConnected || this.loading || this.busy) return;
    this.loading = true;
    this.loaded = true;
    try {
      const conn = this.h.connection;
      const result = await this.call(
        "get",
        this.tab === 5 || !this.data?.revision
          ? {}
          : { revision: this.data.revision },
      );
      if (conn !== this.h.connection) return;
      const data = result.unchanged ? this.data : result;
      if (this.busy) return;
      if (
        (!result.unchanged &&
          JSON.stringify(data) !== JSON.stringify(this.data)) ||
        this.error ||
        this.expiry <= now()
      ) {
        if (
          this.root.querySelector("dialog[open]") ||
          this.root.activeElement?.closest("form") ||
          this.root.activeElement?.name === "search" ||
          this.dirty
        )
          return;
        if (this.data && this.data !== data) {
          const known = new Set(this.data.reports.map((r) => r.id));
          this.newReports = new Set(
            data.reports
              .filter(
                (r) =>
                  !known.has(r.id) &&
                  now() - r.time < 900 &&
                  now() - r.time >= 0,
              )
              .map((r) => r.id),
          );
        }
        this.data = data;
        if (!this.restored) {
          restore(this);
          this.restored = true;
        }
        this.error = "";
        this.render();
      }
    } catch (e) {
      this.dirty = false;
      this.full = false;
      this.error = e.message || "Connection lost";
      this.data = null;
      this.render();
    } finally {
      this.loading = false;
    }
  }
  call(op, payload = {}) {
    return this.h.callWS({ type: "crime_watch_za/dashboard", op, payload });
  }
  async commit(op, payload) {
    if (this.busy) return;
    this.busy = true;
    try {
      this.data = await this.call(op, payload);
      if (op === "monitoring" || op === "setup") {
        this.switchArea(this.data.monitoring ? "monitoring" : "home");
        this.tab = this.data.monitoring ? 0 : 4;
        this.mode = "reports";
        this.fold = true;
        this.limit = 40;
      }
      this.dirty = false;
      this.error = "";
      this.render();
      if (op === "settings") {
        const result = this.root.querySelector(".save-bar output");
        if (result)
          result.textContent = this.af
            ? "Instellings gestoor"
            : "Settings saved";
      }
      if (op === "report")
        this.root.querySelector("output").textContent = this.af
          ? "Plaaslike verslag gestoor"
          : "Local report saved";
    } catch (e) {
      const out =
        this.root.querySelector("dialog[open] output") ||
        this.root.querySelector("#settings .save-bar output") ||
        this.root.querySelector("output");
      if (out)
        out.textContent = e.message || "Unable to save. Check connection.";
    } finally {
      this.busy = false;
    }
  }
  get nearby() {
    return this.area === "nearby";
  }
  switchArea(id) {
    this.fromWatch =
      this.data &&
      this.active &&
      !this.nearby &&
      id !== this.area &&
      id !== "nearby" &&
      !this.layers.streets &&
      this.map?._loaded
        ? this.map.getCenter()
        : null;
    if (id === "nearby" && !this.nearby) this.previousWatch = this.area;
    this.area = id;
    this.seriousOpen = undefined;
    this.view = null;
    this.tracker = "";
    this.nearRadius = 5;
    if (id === "nearby") restore(this, true);
    this.location = null;
    clearTimeout(this.locationExpiry);
  }
  get origin() {
    if (this.area === "monitoring") return this.active;
    return this.nearby && !this.location?.paused
      ? this.location
      : this.data.areas[0];
  }
  get active() {
    if (this.nearby) return this.location;
    if (this.area === "monitoring")
      return this.data.monitoring
        ? {
            ...this.data.monitoring,
            id: "monitoring",
            categories: Object.keys(this.data.categories),
          }
        : null;
    return this.data.areas.find((a) => a.id === this.area);
  }
  get sources() {
    return [
      ...new Set([
        ...Object.keys(this.data.online || {}),
        ...this.data.reports.map((r) => r.source),
      ]),
    ];
  }
  get filtered() {
    return this.data.reports.filter(
      (r) =>
        matches(this.active, r) &&
        (this.source === "all" || this.source === r.source) &&
        (this.cat === "all" || this.cat === r.category) &&
        (this.level === "all" || this.level === r.severity),
    );
  }
  row(r) {
    const [km, dir] = distance(this.origin, r);
    return `<button class="report" data-a="detail:${esc(r.id)}">${dot(r, this.data.levels)}<span><strong>${esc(this.data.categories[r.category])}</strong><small>${r.approx_time ? "≈ " : ""}${stamp(r.time)} · ${esc(r.source)}</small></span><span class="right"><strong class="severity l${this.data.levels.indexOf(r.severity)}">${r.severity}</strong><small>${km.toFixed(1)} km ${dir}</small></span></button>`;
  }
  list(rows, n) {
    return rows.length
      ? rows
          .slice(0, n)
          .map((r) => this.row(r))
          .join("")
      : `<div class="empty"><div class="empty-icon">${icon("Radar", 38)}</div><strong>No matching reports</strong><span>Reports may be missing. This does not establish safety.</span>${this.active && !this.active.paused ? btn("historyHere", "Historical district statistics", "Map", "link") : ""}</div>`;
  }
  mapPanel(full) {
    const l = this.layers;
    const district = full && this.mode === "district";
    return `<section class="mapbox">${title("Crime map", full ? btn("locate", "Reset view", "LocateFixed") : btn("tab:1", "Explore", "ArrowUpRight", "link"))}
  ${
    full
      ? `${select("mode", "Map layer", { reports: "Incident reports", district: "Historical SAPS districts", suburb: "Suburb report density", ...(this.data.online?.["FORGE Map"] ? { dates: "FORGE Map · Date only" } : {}), ...(this.data.briefing ? { news: "News by place" } : {}), ...(this.data.admin ? { wolf: "Community Wolf · Area scores" } : {}) }, this.mode)}${this.mode === "wolf" ? "" : `<div class="search">${icon("Search")}<input name="search" aria-label="Search places" placeholder="Find suburb, town or province" autocomplete="off"><div id="results"></div></div>`}
  ${
    district
      ? historyControls(this)
      : this.mode === "dates"
        ? dateControls(this)
        : this.mode === "news"
          ? newsControls(this)
          : this.mode === "wolf"
            ? wolfControls(this.data.wolf)
            : this.mode === "suburb"
              ? '<small>Unverified reports grouped by nearest indexed place within 2 km · <b id="suburbCount"></b></small><div id="suburbCompare"></div>'
              : `${timeline(this, this.rows)}<div class="tools layer-controls">${icon("Layers")}${Object.entries(
                  {
                    markers: "Reports",
                    heat: "Heatmap",
                    labels: "Place labels",
                    urban: "Urban areas",
                    roads: "Roads",
                    radius: "Radius",
                    ...(this.nearby || this.area === "monitoring"
                      ? {}
                      : { home: "Home pin", streets: "Online streets" }),
                  },
                )
                  .map(([k, v]) =>
                    toggle(
                      k,
                      v,
                      l[k],
                      "1",
                      {
                        markers: "MapPin",
                        heat: "Activity",
                        labels: "Eye",
                        urban: "LayoutDashboard",
                        roads: "Navigation",
                        radius: "Target",
                        home: "House",
                        streets: "Map",
                      }[k],
                    ),
                  )
                  .join("")}</div>
  ${this.nearby || this.area === "monitoring" ? "" : `<small>Online streets share the viewed region with OpenStreetMap. ${this.data.admin ? "Tap the map to report or add a watch." : ""}</small>`}`
  }`
      : ""
  }
  ${full && this.mode === "reports" ? `<div class="tools map-tune">${l.heat ? select("heatSize", "Heat radius · px", { 18: "18", 30: "30", 48: "48", 72: "72" }, this.heatSize || 30) : ""}${this.active ? toggle("scanRing", "Radar sweep", this.scanRing) : ""}</div>` : ""}
  <div class="canvas"><div id="map" role="region" aria-label="Crime map"></div>${btn("full", this.full ? "Exit fullscreen" : "Fullscreen", this.full ? "Shrink" : "Expand", "only float")}<div class="mapnote"></div>
  ${full && this.mode !== "reports" ? "" : `<details class="map-key"><summary>${icon("Layers", 16)} Legend</summary><div class="legend">${this.data.levels.map((level, i) => `<span><i class="l${i}"></i>${level}</span>`).join("")}${this.data.online?.["FORGE Map"] ? '<span><i class="l-1"></i>Unrated</span>' : ""}<span>Approximate</span></div></details>`}</div></section>`;
  }
  overview(rows) {
    const widgets = {
      numbers: metrics(this, rows),
      topics: newsSummary(this),
      status: health(this),
      brief: brief(this.data),
      local: `
  <div class="main ${this.config.layout === "stack" ? "stack" : this.config.layout === "list" ? "list-first" : ""} ${this.config.hide_map ? "no-map" : ""}">${this.config.hide_map ? "" : this.mapPanel(false)}<section class="recent">${title("Recent incidents", btn("tab:2", "View all", "ChevronRight", "link"))}<small>Unverified · ${this.area === "monitoring" ? "distance from centre" : this.nearby ? "distance from phone" : "distance from home"}</small>${this.list(rows, this.config.dense ? 3 : 5)}${!rows.length ? latestNews(this) : ""}</section></div>`,
    };
    return ordering(this.config)
      .map((k) => (this.config["hide_" + k] ? "" : widgets[k]))
      .join("");
  }
  watches() {
    const { admin, areas } = this.data;
    const m = this.data.monitoring;
    return `${title("My Watch Areas", admin ? btn("add", "New area", "Plus", "primary") : "")}
    ${
      admin || m
        ? `<section class="area-check"><h3>Monitoring area</h3>
    <p>${m ? esc(m.place) + " · " + Number(m.radius) + " km" : "Choose a public town or suburb to check local coverage."}</p>
    <small>News alerts are optional. Home and Near me use their own centres.</small>
    ${m ? btn("openCentre", "View coverage", "Map") : ""}
    ${admin ? btn("startGuide", "Guided setup", "Settings", "link") : ""}
    ${admin ? btn("configureCentre", m ? "Edit monitoring area" : "Set monitoring area", "Settings") : ""}</section>`
        : ""
    }
    <div class="split">${areas
      .map(
        (
          a,
        ) => `<section>${title(esc(a.name), btn("focus:" + a.id, "Show on map", "MapPin", "only"))}
  ${a.zone ? `<p>${esc(a.zone)} · ${a.paused ? "Zone unavailable · watch paused" : "Zone linked"}</p>` : ""}<p>${a.kind} · ${a.radius} km · ${a.categories.length} categories</p>
  <p>${a.alerts ? "Alerts from " + a.severity : "Alerts disabled"} · ${a.start === a.end ? "No quiet hours" : "Quiet " + a.start + " – " + a.end}</p>
  ${admin ? btn("edit:" + a.id, "Edit watch", "Settings") : ""}</section>`,
      )
      .join("")}</div>`;
  }
  settings() {
    const { admin, settings: s, targets, feed } = this.data;
    if (!admin)
      return "<section>Only administrators can configure Crime Watch ZA.</section>";
    return `<div class="settings-tools">
  <label>${icon("Settings")}<select id="jump" aria-label="Jump to setting"><option value="">Jump to setting</option></select></label>
  <output role="status" id="changes"></output>
  </div><form id="settings">${newsOptions(this.data)}${onlineSettings(this.data)}${monitoring(this)}${preferences(this)}${contextSettings(this.data)}${discoverySettings(this.data)}<div class="split"><section><h3>Notifications</h3>
  ${toggle("alerts", "Send notifications", s.alerts)}
  ${select("companion", "Delivery target", Object.hasOwn(targets, s.companion) ? targets : { ...targets, [s.companion]: "Unavailable device" }, s.companion)}
  ${btn("testDelivery", "Send test notification", "ShieldCheck", "link")}<output id="testResult" role="status"></output><small>Uses the saved destination. No coordinates or incident will be sent. One test per minute.</small>
  ${toggle("daily", "Daily summary", s.daily)}${toggle("weekly", "Weekly summary on Mondays", s.weekly)}
  ${input("dashboard_path", "Mobile dashboard path", "text", s.dashboard_path || "/crime-watch-za/0")}
  ${input("summary_hour", "Summary hour · SAST", "number", s.summary_hour, 'min="0" max="23"')}
  <p>Watch thresholds and quiet hours are set under My Watch Areas. Automation triggers remain enabled when delivery is off.</p></section>
  <section><h3>Sources & privacy</h3>${toggle("import_feed", "Read authorised watch file", s.import_feed)}
  ${select("feed_entity", "Authorised HA sensor", { none: "Disabled", ...pairs([...(this.data.feeds || []), ...(s.feed_entity && s.feed_entity !== "none" ? [s.feed_entity] : [])]) }, s.feed_entity || "none")}
  <small>${esc(this.data.sensor?.status || "")} ${this.data.sensor?.modified ? stamp(this.data.sensor.modified) : ""}</small>
  ${toggle("auto_history", "Check GitHub for district updates", s.auto_history)}
  <small>Checks the public archive on map open. No coordinates or reports are sent.</small>
  <p>Local reports are always available. Only enable imports with permission. Reads /config/crime_watch_za.json every 5 minutes.</p>
  ${feed.attempt ? `<p>Last attempt · ${stamp(feed.attempt)}<br>File modified · ${stamp(feed.modified)}</p>` : ""}
  ${toggle("shared", "Share dashboard with all HA users", s.shared)}
  <p>Includes watch names, coordinates and home location. Sensor access follows Home Assistant permissions.</p>
  <p>Never enter personal details. Reports are retained for up to 365 days or 5,000 records.</p></section></div>
  <div class="save-bar"><output role="alert"></output><button class="primary">${icon("Check")}Save settings</button></div></form>`;
  }
  render() {
    this.stopPlayback();
    const focused = this.root.activeElement;
    const focusKey = focused?.name
      ? ["name", focused.name]
      : focused?.dataset.a
        ? ["data-a", focused.dataset.a]
        : null;
    const openDetails = new Set(
      [...this.root.querySelectorAll("details[open] > summary")].map(
        (n) => n.textContent,
      ),
    );
    this.showDistrict = null;
    this.replay = null;
    this.pendingMap?.disconnect();
    this.pendingMap = null;
    const old = this.map;
    this.map = null;
    old?.off("moveend");
    old?.remove();
    const d = this.data;
    clearTimeout(this.locationExpiry);
    this.location = this.nearby && d ? locationArea(this) : null;
    if (this.location?.paused) {
      this.view = null;
      this.full = false;
      if (document.fullscreenElement === this) document.exitFullscreen?.();
    } else if (this.location) {
      this.locationExpiry = setTimeout(
        () => this.render(),
        Math.max(1, (this.location.updated + 1800) * 1000 - Date.now()),
      );
    }
    const light =
      this.config.theme === "light" ||
      (this.config.theme === "auto" && this.h?.themes?.darkMode === false);
    let content = "",
      rows = [];
    if (d) {
      if (!this.active && this.area !== "all") this.switchArea("home");
      const centreKey =
        this.area === "monitoring" ? JSON.stringify(d.monitoring) : "";
      if (centreKey !== this.centreKey) this.view = null;
      this.centreKey = centreKey;
      if (
        !Object.keys(d.online || {}).length ||
        !this.sources.includes(this.source)
      )
        this.source = "all";
      if (!d.online?.["FORGE Map"] && this.level === "Unrated")
        this.level = "all";
      const all = this.filtered;
      rows = all.filter((r) => r.time > now() - this.days * day);
      this.end = now();
      this.rows = rows;
      const quick =
        d.admin &&
        !this.nearby &&
        this.area !== "monitoring" &&
        this.config.one_tap &&
        !this.active?.paused
          ? btn(
              "quickSave:suspicious",
              this.af
                ? "Meld verdagte aktiwiteit nou"
                : "Report suspicious activity now",
              "Siren",
              "urgent",
            )
          : "";
      if (
        (this.mode === "wolf" && (!d.admin || this.nearby)) ||
        (this.mode === "dates" && !d.online?.["FORGE Map"]) ||
        (this.mode === "news" && !d.briefing)
      )
        this.mode = "reports";
      const district =
        this.tab === 1 &&
        ["district", "wolf", "dates", "news"].includes(this.mode);
      const status = d.metrics.availability;
      const watch = select(
        "area",
        "Watch",
        Object.fromEntries([
          ...d.areas.map((a) => [a.id, a.name + " · " + a.radius + " km"]),
          ["nearby", "Near me"],
          ...(d.monitoring
            ? [
                [
                  "monitoring",
                  d.monitoring.radius +
                    " km · " +
                    d.monitoring.place +
                    " · Monitoring area",
                ],
              ]
            : []),
          ["all", "All reports"],
        ]),
        this.area,
      );
      const timed = this.tab < 4 && !district;
      const reporting = d.admin && !this.nearby && this.area !== "monitoring";
      content = `<header>${skyline()}<div class="brand">${logo}<div><h2>Crime Watch <span>ZA</span></h2><small>Neighbourhood monitoring</small></div></div>
       <div class="status ${["Available", "Local only"].includes(status) ? "mint" : "amber"}"><i></i>${d.briefing || d.wolf ? "Reports · " : ""}${esc(status)}</div>
       ${reporting ? `<div class="actions">${btn("quick", "Quick report", "Siren")}${btn("report", "Add report", "Plus", "primary")}</div>` : ""}</header>
       ${quick}<output role="status"></output>${navigation(this.tab)}
       ${
         timed
           ? filters(
               this,
               watch,
               select("days", "Period", range, this.days),
               select(
                 "cat",
                 "Category",
                 { all: "All categories", ...d.categories },
                 this.cat,
               ),
               select(
                 "level",
                 "Severity",
                 {
                   all: "All levels",
                   ...pairs(d.levels),
                   ...(d.online?.["FORGE Map"] ? { Unrated: "Unrated" } : {}),
                 },
                 this.level,
               ),
             )
           : ""
       }
       ${timed ? `<div class="notice">${icon("CircleAlert", 16)}<span>${Object.keys(d.online || {}).length ? "" : status === "Local only" ? "Local reports only. " : status === "Available" ? "Local and watch reports. " : "Watch feed " + status.toLowerCase() + ". Showing saved reports. "}Unverified · no live police feed.</span><span>${d.metrics.updated ? "Updated " : ""}${stamp(d.metrics.updated)} · SAST</span></div>` : ""}
   ${this.nearby ? (district || this.tab === 6 ? watch : "") + locationControls(this) : district && this.mode !== "wolf" ? watch : ""}
   ${this.location?.paused ? "" : [() => this.overview(rows), () => this.mapPanel(true), () => `${combined(this, rows)}<section>${title("Incidents · " + rows.length)}<small>Unverified · ${this.area === "monitoring" ? "distance from centre" : this.nearby ? "distance from phone" : "distance from home"}</small>${this.list(rows, this.limit)}${rows.length > this.limit ? btn("more", "Show more") : ""}</section>`, () => statistics(this, rows, all), () => this.watches(), () => this.settings(), () => intelligence(this, watch)][this.tab]()}
   ${timed && !this.location?.paused ? `<div class="secondary-actions">${this.active && rows.length ? btn("historyHere", "Historical district statistics", "Map", "link") : ""}${contextButtons(this)}</div>` : ""}
   ${this.tab === 0 && !this.location?.paused && !this.config.hide_activity ? activity(this) : ""}
   ${this.tab === 0 && d.admin && !d.monitoring ? `<section class="source-info"><strong>Choose your area and optional news alerts</strong>${btn("startGuide", "Guided setup", "Settings", "link")}</section>` : ""}
   ${this.tab === 0 && !this.config.hide_health ? feedHealth(this) : ""}
   ${this.tab < 4 && !district && !this.location?.paused ? confidence(this, rows) + coverage(this, all, rows) : ""}
   ${
     this.area === "monitoring" && timed
       ? `<section class="area-check"><strong>${esc(d.monitoring.place)} · ${Number(d.monitoring.radius)} km</strong><small>Public place centre · Separate news alert settings</small>
    ${d.admin ? btn("configureCentre", "Edit monitoring area", "Settings", "link") : ""}
    ${areaCoverage(d)}
    </section>`
       : ""
   }
   ${this.tab === 0 && !this.location?.paused ? breakins(this) + (this.config.hide_news ? "" : briefing(this)) : ""}
   <dialog></dialog>`;
      if (this.smallKind)
        content =
          health(this, this.smallKind) ||
          "<small>Update Crime Watch ZA</small>";
      else if (this.config.compact && !this.expanded)
        content = `<header>${skyline()}<div class="brand">${logo}<h3>Crime Watch ZA</h3></div>${btn("expand", "Open", "Expand", "only")}</header>${quick}<output role="status"></output>${activity(this)}<small>${esc(status)} · Unverified · ${this.days} d</small>${this.list(rows, 2)}<dialog></dialog>`;
      else if (this.config.compact)
        content = btn("expand", "Collapse", "Shrink") + content;
    } else
      content = `<section>${esc(this.error || "Loading Crime Watch ZA…")} ${btn("retry", "Retry", "RefreshCw")}</section>`;
    // Only introduce a new scene on navigation. Polling must not replay entrances.
    const scene = d
      ? [
          this.tab,
          this.mode,
          this.area,
          this.tracker,
          this.nearRadius,
          this.full,
          this.expanded,
        ].join("|")
      : "";
    const entering = scene && scene !== this.visualScene;
    this.visualScene = scene;
    this.root.innerHTML = `<style>${LEAF_CSS}${css}${layout}${motion}${extras}</style><ha-card class="${this.config.glass ? "glass" : ""} ${this.config.wall ? "wall" : ""} ${this.config.large ? "large" : ""} ${this.config.animation === "off" ? "still" : this.config.animation === "subtle" ? "subtle-motion" : ""} ${entering ? "enter" : ""} ${this.config.dense ? "dense" : ""} ${this.config.compact && !this.expanded ? "compact" : ""} ${light ? "light" : ""} ${Object.hasOwn(themes, this.config.theme) ? this.config.theme : "auto"} ${this.full ? "full" : ""}" style="${palette(this.config)}"><main>${content}</main></ha-card>`;
    localise(this.root, this.af);
    for (const summary of this.root.querySelectorAll("details > summary")) {
      if (openDetails.has(summary.textContent))
        summary.parentElement.open = true;
    }
    if (focusKey) {
      const [key, value] = focusKey;
      // HA may attach the ha-card content slot after the render.
      const target =
        this.root.querySelector(`[${key}="${CSS.escape(value)}"]`) ||
        (value === "resetFilters" &&
          this.root.querySelector('[data-a="filters"]'));
      if (target && !target.closest("dialog"))
        queueMicrotask(() => {
          if (target.isConnected && !this.root.activeElement)
            target.focus({ preventScroll: true });
        });
    }
    this.expiry =
      this.tab === 3
        ? now() + 60
        : Math.min(...rows.map((r) => r.time + this.days * day), Infinity);
    this.expiry = Math.min(this.expiry, now() + 60);
    const el = this.root.querySelector("#map");
    if (el && this.isConnected) {
      // ha-card can project its slot after this render. Leaflet needs real
      // dimensions for its initial position, bounds and zoom calculations.
      const start = () => {
        if (!el.isConnected || !el.clientWidth || !el.clientHeight) return;
        this.pendingMap?.disconnect();
        this.pendingMap = null;
        draw(this, el, rows, this.active, this.tab === 0);
        this.newReports = null;
        if (this.frame !== 24 && this.root.querySelector("#time"))
          this.updateTime();
      };
      if (el.clientWidth && el.clientHeight) start();
      else {
        this.pendingMap = new ResizeObserver(start);
        this.pendingMap.observe(el);
      }
    }
    if (
      this.tab === 1 &&
      this.mode === "reports" &&
      this.root.querySelector("#time")
    ) {
      const time = this.root.querySelector("#time");
      if (this.frame === 24)
        time.textContent = stamp(this.end) + " SAST · " + rows.length;
    }
    if (!el) this.newReports = null;
    this.followLink();
    const settings = this.root.querySelector("#settings");
    if (settings) {
      const jump = this.root.querySelector("#jump");
      const headings = [...settings.querySelectorAll("section > h3")];
      headings.push(settings.querySelector(".save-bar button"));
      headings.forEach((heading, i) => {
        jump.add(new Option(heading.textContent.trim(), String(i)));
      });
      jump.addEventListener("change", () => {
        if (jump.value === "") return;
        const heading = headings[Number(jump.value)];
        jump.value = "";
        if (heading.tagName === "H3") heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ block: "start" });
      });
      settings.addEventListener("input", () => {
        if (this.dirty) return;
        this.dirty = true;
        this.root.querySelector("#changes").textContent = this.af
          ? "Ongestoorde veranderinge"
          : "Unsaved changes";
        this.root.querySelector(".save-bar output").textContent = "";
      });
    }
  }
  modal(name, body) {
    const dlg = this.root.querySelector("dialog");
    dlg.innerHTML =
      title(esc(name), btn("close", "Close", "X", "only")) +
      body +
      '<output role="alert"></output>';
    localise(dlg, this.af);
    dlg.setAttribute("aria-label", dlg.querySelector("h3").textContent);
    dlg.classList.remove("drawer");
    if (!dlg.open) dlg.showModal();
  }
  detail(r) {
    const [km, dir] = distance(this.origin, r);
    this.modal(
      this.data.categories[r.category],
      `${r.ack ? `<p>Acknowledged · ${stamp(r.ack)} SAST</p>` : ""}<p>${r.severity} · ${r.source} · Unverified</p>${recordNote(r)}<p>Occurred ${r.approx_time ? "≈ " : ""}${stamp(r.time)} SAST<br>Received ${stamp(r.received)} SAST ${r.received - r.time > 3600 ? "· delayed" : ""}</p><p>Approx. ${km.toFixed(1)} km ${dir} ${this.area === "monitoring" ? "from centre" : this.nearby && !this.location?.paused ? "from phone" : "from home"}<br>${r.lat.toFixed(2)}, ${r.lon.toFixed(2)}</p>${btn("show:" + r.id, "Show on map", "MapPin")} ${this.data.admin && r.source === "Local" ? btn("remove_report:" + r.id, "Remove", "Trash2") : ""}`,
    );
    this.root.querySelector("dialog").classList.add("drawer");
  }
  pin(p) {
    this.point = { lat: p.lat, lon: p.lng };
    this.modal(
      "Selected map point",
      `<p>${p.lat.toFixed(2)}, ${p.lng.toFixed(2)}</p>${btn("here", "Add report", "Plus")} ${btn("watchhere", "Add watch", "ShieldCheck")}`,
    );
  }
  report(p) {
    this.modal(
      "Add local report",
      `<form id="report">${select("category", "Category", this.data.categories, "other")}${select("severity", "Severity", pairs(this.data.levels), "Moderate")}${input("time", "Occurred · SAST", "datetime-local", stamp(now()).replace(" ", "T"))}${coords(p)}<p>Unverified. Saving can trigger notifications.</p><button class="primary">Save report</button></form>`,
    );
  }
  edit(a, p) {
    const home = a?.id === "home";
    this.modal(
      a ? "Edit watch" : "New watch",
      `<form id="watch" data-id="${a?.id || ""}">
  ${home ? "Home · HA location" : input("name", "Label · avoid private names or addresses", "text", a?.name || "", 'maxlength="32"') + select("kind", "Type", pairs(["Work", "School", "Custom"]), a?.kind || "Custom") + select("zone", "Follow HA zone", { "": "Manual coordinates", ...this.data.zones, ...(a?.zone ? { [a.zone]: this.data.zones?.[a.zone] || a.zone } : {}) }, a?.zone || "") + coords(a || p)}
  ${input("radius", "Radius · km", "number", a?.radius || 5, 'min="1" max="100"')}
  <fieldset><legend>Categories</legend>${Object.entries(this.data.categories)
    .map(([k, v]) => toggle("categories", v, !a || a.categories.includes(k), k))
    .join("")}</fieldset>
  ${toggle("alerts", "Enable watch alerts", a?.alerts ?? true)}
  ${select("severity", "Minimum severity", pairs(this.data.levels), a?.severity || "Low")}
  <div class="split">${input("start", "Quiet from", "time", a?.start || "00:00")}${input("end", "Until · SAST", "time", a?.end || "00:00")}</div>
  <p>Equal times disable quiet hours.</p><button class="primary">Save watch</button> ${a && !home ? btn("delete:" + a.id, "Remove", "Trash2") : ""}</form>`,
    );
    if (a?.zone)
      for (const el of this.root.querySelectorAll(
        "#watch [name=lat],#watch [name=lon]",
      ))
        el.disabled = true;
  }
  async configureCentre(wizard = false) {
    const current = this.data.monitoring;
    this.modal(
      wizard ? "1 of 3 · Monitoring area" : "Monitoring area",
      `<form id="monitoring" data-guide="${wizard ? 1 : 0}">
      <p>Search offline for a town or suburb. Your choice is shared with authorised dashboard users.</p>
      <label>Find a town or suburb<input type="search" autocomplete="off" maxlength="100" id="findCentre" value="${esc(current?.name || "")}"></label>
      <label>Place and province<select name="place" required><option value="">Loading…</option></select></label>
      <small role="status"></small>
      ${input("radius", "Radius · km", "number", current?.radius || 5, 'min="1" max="100" step="1"')}
      <button class="primary" disabled>${wizard ? "Continue" : "Save monitoring area"}</button>
      ${current && !wizard ? btn("clearCentre", "Clear monitoring area", "Trash2") : ""}
    </form>`,
    );
    const form = this.root.querySelector("#monitoring");
    try {
      const [places] = await geography();
      if (!form.isConnected) return;
      const index = new Map(),
        query = form.querySelector("#findCentre"),
        select = form.elements.place;
      for (const [name, province, lat, lon, region] of places) {
        if (region) continue;
        const label = name + ", " + province;
        const key = label.toLowerCase();
        const point = lat + "," + lon;
        if (!index.has(key)) index.set(key, { name, label, point });
        else if (index.get(key)?.point !== point) index.set(key, null);
      }
      const options = [...index.values()].filter(Boolean);
      const update = (initial = false) => {
        const q = query.value.trim().toLowerCase();
        const found =
          q.length < 2
            ? []
            : options
                .filter((p) => p.label.toLowerCase().includes(q))
                .sort(
                  (a, b) =>
                    Number(b.label === current?.place && initial) -
                      Number(a.label === current?.place && initial) ||
                    Number(b.name.toLowerCase() === q) -
                      Number(a.name.toLowerCase() === q) ||
                    a.label.localeCompare(b.label),
                );
        select.replaceChildren(
          new Option(this.af ? "Kies ’n plek" : "Choose a place", ""),
          ...found.slice(0, 60).map((p) => new Option(p.label, p.label)),
        );
        if (initial && current) select.value = current.place;
        form.querySelector("[role=status]").textContent =
          q.length < 2
            ? this.af
              ? "Tik minstens twee letters"
              : "Type at least two letters"
            : found.length > 60
              ? this.af
                ? "Eerste 60 resultate · verfyn jou soektog"
                : "First 60 matches · refine your search"
              : found.length + (this.af ? " plekke" : " matching places");
        form.querySelector(".primary").disabled = !select.value;
      };
      query.addEventListener("input", () => update());
      select.addEventListener(
        "change",
        () => (form.querySelector(".primary").disabled = !select.value),
      );
      update(true);
      query.focus();
      query.select();
    } catch {
      form.querySelector("[role=status]").textContent = this.af
        ? "Soektog nie beskikbaar nie"
        : "Offline place search unavailable";
    }
  }
  save(form) {
    const f = new FormData(form),
      p = Object.fromEntries(f);
    for (const k of ["radius", "gps_radius", "lat", "lon", "summary_hour"])
      if (f.has(k)) p[k] = Number(p[k]);
    for (const el of form.querySelectorAll("input[type=checkbox]"))
      p[el.name] = el.checked;
    if (form.id === "monitoring" && form.dataset.guide === "1")
      return guide(this, p);
    if (form.id === "guide") return reviewSetup(this, form);
    if (form.id === "settings") {
      p.policy = policy(form, p);
      p.news_options = options(form, this.data);
      for (const n of [
        "newsBreakins",
        "newsRobberies",
        "newsGps",
        "newsPace",
        "newsScopeMode",
        "publisher",
      ])
        delete p[n];
    }
    if (form.id === "report") p.time += ":00+02:00";
    if (form.id === "watch") {
      p.categories = f.getAll("categories");
      p.id = form.dataset.id;
    }
    this.commit(form.id, p);
  }
  async search(query) {
    const out = this.root.querySelector("#results");
    const q = query.toLowerCase().trim();
    out.innerHTML = "";
    if (q.length < 2) return;
    try {
      const [places] = await geography();
      if (this.root.querySelector("[name=search]")?.value !== query) return;
      this.results = places
        .filter(([n]) => n.toLowerCase().includes(q))
        .sort(
          ([a], [b]) =>
            Number(b.toLowerCase().startsWith(q)) -
            Number(a.toLowerCase().startsWith(q)),
        )
        .slice(0, 10);
      out.innerHTML =
        this.results
          .map(([n, p, , , province], i) =>
            btn("place:" + i, n + " · " + (province ? "Province" : p)),
          )
          .join("") || "No indexed place";
    } catch {
      out.textContent = "Search unavailable";
    }
  }
  action(action) {
    const [a, id] = action.split(":");
    if (
      (this.nearby || this.area === "monitoring") &&
      ["quick", "quickSave", "report", "here", "watchhere"].includes(a)
    )
      return;
    const home = this.data?.areas[0],
      r = this.data?.reports.find((i) => i.id === id);
    switch (a) {
      case "startGuide":
        if (this.data.admin) return this.configureCentre(true);
        return;
      case "setupApply":
        if (this.data.admin && this.setupDraft)
          return this.commit("setup", this.setupDraft);
        return;
      case "simulate":
        if (this.data.admin) return simulate(this);
        return;
      case "testDelivery":
        if (this.data.admin) return sendTest(this);
        return;
      case "configureCentre":
        if (this.data.admin) return this.configureCentre();
        return;
      case "clearCentre":
        if (
          this.data.admin &&
          confirm(
            this.af
              ? "Verwyder die moniteringsgebied?"
              : "Clear the monitoring area? Your watches will stay unchanged.",
          )
        )
          return this.commit("monitoring", { clear: true });
        return;
      case "openCentre":
        this.switchArea("monitoring");
        this.tab = 0;
        this.mode = "reports";
        this.limit = 40;
        break;
      case "comparePlaces":
        this.comparing = !this.comparing;
        this.showDistrict?.(this.districtIndex);
        return;
      case "nearShortcut":
        this.switchArea(this.nearby ? this.previousWatch || "home" : "nearby");
        this.limit = 40;
        this.frame = 24;
        break;
      case "resetFilters":
        this.cat = this.level = this.source = "all";
        this.days = Object.hasOwn(range, this.config.days)
          ? Number(this.config.days)
          : 7;
        this.limit = 40;
        this.frame = 24;
        if (this.keepFilters) persist(this);
        break;
      case "filters":
        this.fold = !this.fold;
        if (this.keepFilters) persist(this);
        break;
      case "refresh":
        if (this.data.admin) {
          this.root.querySelector("output").textContent =
            "Checking eligible feeds…";
          return this.commit("refresh", {});
        }
        return;
      case "radius":
        if (!this.nearby || ![1, 5, 10, 25, 50].includes(+id)) return;
        this.seriousOpen = undefined;
        this.nearRadius = +id;
        this.view = null;
        if (this.rememberPhone) persist(this);
        break;
      case "older":
        if (![7, 30, 90, 365].includes(Number(id))) return;
        this.days = Number(id);
        this.frame = 24;
        this.limit = 40;
        break;
      case "toggleSerious": {
        const toggle = this.root.querySelector('[data-a="toggleSerious"]');
        const panel = this.root.querySelector("#seriousTopics");
        this.seriousOpen = toggle.getAttribute("aria-expanded") !== "true";
        toggle.setAttribute("aria-expanded", String(this.seriousOpen));
        panel.classList.toggle("folded", !this.seriousOpen);
        return;
      }
      case "seriousMap":
      case "robberyMap":
      case "bulletinMap":
        if (a === "seriousMap" && !Object.hasOwn(seriousTopics, id)) return;
        this.newsScope =
          a === "seriousMap"
            ? id
            : a === "robberyMap"
              ? "robberies"
              : "breakins";
        this.mode = "news";
        this.tab = 1;
        this.view = null;
        this.frame = 24;
        break;
      case "newsMap":
      case "datedMap":
        this.tab = 1;
        this.newsScope = "all";
        this.mode = a === "newsMap" ? "news" : "dates";
        this.view = null;
        this.frame = 24;
        break;
      case "historyHere":
        this.expanded = true;
        this.view = null;
        this.tab = 1;
        this.mode = "district";
        this.series = "21";
        loadHistory(this);
        break;
      case "expand":
        this.expanded = !this.expanded;
        if (!this.expanded && this.nearby) this.switchArea("home");
        break;
      case "quick": {
        const area = this.active || home;
        if (area.paused)
          return this.modal("Zone unavailable · watch paused", "");
        return this.modal(
          "Quick report",
          `<p>${esc(area.name)} · Moderate · SAST</p><p>Tap a category to immediately save an unverified report at the rounded watch centre. Alerts may be sent.</p><div class="split">${Object.entries(
            this.data.categories,
          )
            .map(([k, v]) => btn("quickSave:" + k, v))
            .join("")}</div>`,
        );
      }
      case "quickSave": {
        const a = this.active || home;
        return this.commit("report", {
          lat: +a.lat.toFixed(2),
          lon: +a.lon.toFixed(2),
          time: now() - 1,
          severity: "Moderate",
          category: id,
        });
      }
      case "play": {
        const button = this.root.querySelector("[data-a=play]");
        const label = () => {
          button.textContent = this.playing ? "Pause" : "Play";
          button.title = button.ariaLabel = button.textContent;
          localise(button, this.af);
        };
        if (this.playing) {
          this.stopPlayback();
          label();
          return;
        }
        if (this.frame === 24) this.frame = 0;
        this.playing = true;
        label();
        this.updateTime();
        this.playTimer = setInterval(() => {
          this.frame++;
          this.updateTime();
          if (this.frame === 24) {
            this.stopPlayback();
            label();
          }
        }, 850);
        return;
      }
      case "retry":
        return this.refresh();
      case "tab":
        this.tab = Number(id);
        if ([4, 5].includes(this.tab) && this.nearby) this.switchArea("home");
        this.frame = 24;
        if (this.tab === 1 && this.mode === "district") loadHistory(this);
        this.dirty = false;
        this.full = false;
        break;
      case "more":
        this.limit += 40;
        break;
      case "full":
        this.full = !this.full;
        if (this.full) this.requestFullscreen?.().catch(() => {});
        else if (document.fullscreenElement === this)
          document.exitFullscreen?.();
        break;
      case "close":
        return this.root.querySelector("dialog").close();
      case "report":
        return this.report(this.active || home);
      case "here":
        return this.report(this.point);
      case "add":
        return this.edit(null, home);
      case "watchhere":
        return this.edit(null, this.point);
      case "edit":
        return this.edit(this.data.areas.find((x) => x.id === id));
      case "detail":
        return this.detail(r);
      case "delete":
      case "remove_report":
        return this.modal(
          "Confirm removal",
          btn("confirm:" + id + ":" + a, "Remove permanently", "Trash2"),
        );
      case "confirm":
        return this.commit(action.split(":")[2], { id });
      case "focus":
        this.switchArea(id);
        this.mode = "reports";
        this.view = null;
        this.tab = 1;
        break;
      case "locate":
        this.view = null;
        break;
      case "liveMore":
        this.limit += 40;
        break;
      case "show":
        this.mode = "reports";
        this.expanded = true;
        this.frame = 24;
        if (!this.nearby || !this.rows.includes(r)) {
          this.switchArea("all");
          this.cat = this.level = this.source = "all";
          this.days = 365;
        }
        this.view = { center: [r.lat, r.lon], zoom: 14 };
        this.tab = 1;
        this.layers.markers = true;
        break;
      case "place": {
        const [, , lat, lon, prov] = this.results[id];
        this.switchArea("all");
        this.view = { center: [lat, lon], zoom: prov ? 7 : 13 };
        break;
      }
    }
    this.render();
  }
}
class Editor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    dragEditor(this);
    this.shadowRoot.addEventListener("change", (e) => {
      const { name, value, checked } = e.target;
      this.config = {
        ...this.config,
        [name]:
          e.target.type === "checkbox"
            ? checked
            : name === "days"
              ? Number(value)
              : value,
      };
      if (name === "theme") this.setConfig(this.config);
      this.dispatchEvent(
        new CustomEvent("config-changed", {
          detail: { config: this.config },
          bubbles: true,
          composed: true,
        }),
      );
    });
  }
  setConfig(c) {
    this.config = { ...CrimeCard.getStubConfig(), ...c };
    this.shadowRoot.innerHTML = `<style>${css}${layout}${extras}</style><ha-card class="auto"><main>${select("theme", "Colour theme", themes, this.config.theme)}${palette(this.config, true)}${select("start", "Opening tab", pairs(tabs), this.config.start)}${select("days", "Report period", range, this.config.days)}${toggle("home", "Show home marker", this.config.home)}${toggle("one_tap", "One tap to report suspicious activity at the watch centre (sends alerts)", this.config.one_tap)}${toggle("compact", "Compact overview", this.config.compact)}
 ${editorOptions(this.config)}${select("layout", "Layout", { map: "Map first", list: "Recent incidents first", stack: "Single column" }, this.config.layout || "map")}
 ${toggle("dense", "Compact mobile spacing", this.config.dense)}
 ${toggle("hide_health", "Hide feed health", this.config.hide_health)}
 ${toggle("hide_activity", "Hide activity chart", this.config.hide_activity)}
 ${toggle("hide_map", "Hide overview map", this.config.hide_map)}
 ${toggle("hide_news", "Hide regional news", this.config.hide_news)}${select("language", "Language", { auto: "Home Assistant", en: "English", af: "Afrikaans" }, this.config.language || "auto")}</main></ha-card>`;
    localise(this.shadowRoot, this.config.language === "af");
  }
}
class Compact extends CrimeCard {
  static getStubConfig() {
    return { ...CrimeCard.getStubConfig(), compact: true };
  }
  setConfig(c) {
    super.setConfig({ compact: true, ...c });
  }
  getCardSize() {
    return 4;
  }
}
if (!customElements.get("crime-watch-za")) {
  customElements.define("crime-watch-za-compact", Compact);
  (window.customCards ??= []).push({
    type: "crime-watch-za-compact",
    name: "Crime Watch ZA · Compact",
    description: "Neighbourhood activity and latest reports",
    preview: true,
  });
  customElements.define("crime-watch-za-editor", Editor);
  customElements.define("crime-watch-za", CrimeCard);
  for (const [kind, title] of Object.entries({
    gps: "GPS status",
    coverage: "Local coverage",
    alerts: "Alert history",
  })) {
    const type = "crime-watch-za-" + kind;
    customElements.define(
      type,
      class extends CrimeCard {
        get smallKind() {
          return kind;
        }
        getCardSize() {
          return 2;
        }
        setConfig(c) {
          super.setConfig({ ...c, compact: true, start: "Overview" });
        }
      },
    );
    window.customCards.push({
      type,
      name: "Crime Watch ZA · " + title,
      description: title + " for the saved monitor",
      preview: true,
    });
  }
  (window.customCards ??= []).push({
    type: "crime-watch-za",
    name: "Crime Watch ZA",
    description: "South African neighbourhood reports and watch areas",
    preview: true,
  });
}
