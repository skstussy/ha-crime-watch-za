import { input, select, toggle, pairs } from "./ui.js";
export const themes = {
  auto: "Home Assistant · Native",
  dark: "Deep navy",
  light: "Light",
  contrast: "High contrast",
  oled: "Midnight black · OLED",
  custom: "Custom colours",
};
const colours = {
  bg: ["Background", "#081524"],
  panel: ["Panels", "#102136"],
  txt: ["Text", "#f2f7ff"],
  accent: ["Accent", "#53e5be"],
};
export function palette(c, edit = false) {
  if (c.theme !== "custom") return "";
  return Object.entries(colours)
    .map(([k, [label, fallback]]) => {
      const key = "colour_" + k;
      const value =
        typeof c[key] === "string" && /^#[a-f0-9]{6}$/i.test(c[key])
          ? c[key]
          : fallback;
      if (edit) return input(key, label, "color", value);
      const [r, g, b] = value
        .slice(1)
        .match(/../g)
        .map((n) => parseInt(n, 16));
      return (
        "--" +
        k +
        ":" +
        value +
        ";" +
        (k === "accent"
          ? "--on-accent:" +
            (r * 299 + g * 587 + b * 114 > 145000 ? "#000" : "#fff") +
            ";"
          : "")
      );
    })
    .join("");
}
const storageKey = (c) =>
  c.h?.user?.id && !c.config.compact
    ? "cwza:" + c.h.user.id + ":" + location.pathname
    : null;
export function persist(c) {
  const key = storageKey(c);
  if (!key) return;
  try {
    const item = {};
    if (c.rememberPhone)
      item.phone = c.nearby
        ? { id: c.tracker || "", km: c.nearRadius, auto: !!c.autoNear }
        : JSON.parse(localStorage.getItem(key) || "{}").phone;
    if (c.keepFilters)
      item.filters = {
        days: c.days,
        cat: c.cat,
        level: c.level,
        source: c.source,
        fold: !!c.fold,
      };
    if (item.phone || item.filters)
      localStorage.setItem(key, JSON.stringify(item));
    else localStorage.removeItem(key);
    c.storageError = false;
  } catch {
    c.storageError = true;
  }
}
export function restore(c, phoneOnly = false) {
  const key = storageKey(c);
  if (!key) return;
  try {
    const { phone: p, filters: f } = JSON.parse(
      localStorage.getItem(key) || "{}",
    );
    if (
      p &&
      typeof p.id === "string" &&
      /^(?:device_tracker\.[a-z0-9_]+)?$/.test(p.id)
    ) {
      c.rememberPhone = true;
      c.autoNear = p.auto === true;
      if (phoneOnly || (c.autoNear && c.tab < 4)) {
        c.area = "nearby";
        c.view = null;
        c.tracker = p.id;
        c.nearRadius =
          Number.isInteger(p.km) && p.km >= 1 && p.km <= 100 ? p.km : 5;
      }
    }
    if (!phoneOnly && f) {
      c.keepFilters = true;
      c.fold = f.fold === true;
      if ([1, 7, 30, 90, 365].includes(f.days)) c.days = f.days;
      if (Object.keys(c.data.categories).includes(f.cat)) c.cat = f.cat;
      if ([...c.data.levels, "Unrated"].includes(f.level)) c.level = f.level;
      if (c.sources.includes(f.source)) c.source = f.source;
    }
  } catch {
    c.storageError = true;
  }
}
export function monitoring(c) {
  const s = c.data.settings;
  const ids = Object.keys(c.h?.states || {}).filter(
    (id) =>
      id.startsWith("device_tracker.") &&
      c.h.states[id].attributes?.source_type === "gps",
  );
  if (s.gps_tracker && s.gps_tracker !== "none") ids.push(s.gps_tracker);
  return `<section><h3>Background GPS monitoring</h3>
 <p>Separate from Near me. Choose a consenting phone. HA can record proximity counts and distances. GPS stays in HA.</p>
 <div class="split">${select("gps_tracker", "GPS tracker", { none: "Disabled", ...pairs(ids) }, s.gps_tracker || "none")}${input("gps_radius", "Radius · km", "number", s.gps_radius || 5, 'min="1" max="100"')}</div>
 ${toggle("gps_alerts", "Send proximity alerts", s.gps_alerts)}
 <small>New local, file or sensor reports up to 15 minutes old. Uses Home categories, severity, watch alerts and quiet hours. Requires notifications on and a GPS update under 30 minutes with known accuracy inside the radius. For news mentions, use Local news alerts.</small></section>`;
}
