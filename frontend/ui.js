import {
  LayoutDashboard,
  Map,
  ClipboardList,
  ChartNoAxesCombined,
  ShieldCheck,
  Settings,
  House,
  Car,
  CarFront,
  KeyRound,
  Siren,
  BicepsFlexed,
  Hammer,
  Eye,
  CreditCard,
  Megaphone,
  CircleAlert,
  LocateFixed,
  MapPin,
  Clock,
  Plus,
  Expand,
  Shrink,
  ChevronRight,
  Search,
  Activity,
  Radio,
  ArrowUpRight,
  Trash2,
  X,
  ShieldAlert,
  Layers,
  CalendarDays,
  Bell,
  TriangleAlert,
  Check,
  Navigation,
  Target,
  RefreshCw,
  SlidersHorizontal,
  Crosshair,
  RotateCcw,
  ChevronDown,
  RadioTower,
  Radar,
} from "lucide";
const icons = {
  LayoutDashboard,
  Map,
  ClipboardList,
  ChartNoAxesCombined,
  ShieldCheck,
  Settings,
  House,
  Car,
  CarFront,
  KeyRound,
  Siren,
  BicepsFlexed,
  Hammer,
  Eye,
  CreditCard,
  Megaphone,
  CircleAlert,
  LocateFixed,
  MapPin,
  Clock,
  Plus,
  Expand,
  Shrink,
  ChevronRight,
  Search,
  Activity,
  Radio,
  ArrowUpRight,
  Trash2,
  X,
  ShieldAlert,
  Layers,
  CalendarDays,
  Bell,
  TriangleAlert,
  Check,
  Navigation,
  Target,
  RefreshCw,
  SlidersHorizontal,
  Crosshair,
  RotateCcw,
  ChevronDown,
  RadioTower,
  Radar,
};
export const tabs = [
  "Overview",
  "Crime Map",
  "Incidents",
  "Statistics",
  "My Watch Areas",
  "Settings",
  "Live Intelligence",
];
export const icon = (name, size = 18) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" fill="none">${(icons[
    name
  ] || icons.CircleAlert)[2]
    .map(
      ([tag, attrs]) =>
        `<${tag} ${Object.entries(attrs)
          .map(([a, b]) => `${a}="${b}"`)
          .join(" ")}/>`,
    )
    .join("")}</svg>`;
export const tabIcons = [...Object.keys(icons).slice(0, 6), "RadioTower"];
export const cats = {
  housebreaking: "House",
  armed_robbery: "Siren",
  vehicle_theft: "Car",
  hijacking: "KeyRound",
  theft_from_vehicle: "CarFront",
  assault: "BicepsFlexed",
  vandalism: "Hammer",
  suspicious: "Eye",
  fraud: "CreditCard",
  disturbance: "Megaphone",
  other: "CircleAlert",
};
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const button = (a, label, i = "", cls = "", pressed) =>
  `<button type="button" data-a="${a}" class="${cls}"${pressed === undefined ? "" : ` aria-pressed="${pressed}"`} aria-label="${esc(label)}" title="${esc(label)}">${i ? icon(i) : ""}${cls.includes("only") ? "" : esc(label)}</button>`;
export const opts = (obj, value) =>
  Object.entries(obj)
    .map(
      ([k, v]) =>
        `<option value="${esc(k)}" ${String(value) === k ? "selected" : ""}>${esc(v)}</option>`,
    )
    .join("");
export const pairs = (list) => Object.fromEntries(list.map((v) => [v, v]));
export const select = (name, label, obj, value) =>
  `<label><span>${label}</span><select name="${name}">${opts(obj, value)}</select></label>`;
export const input = (name, label, type, value, extra = "") =>
  `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" required ${extra}></label>`;
export const toggle = (name, label, checked, value = "1", glyph) =>
  `<label class="switch"><input type="checkbox" name="${name}" value="${esc(value)}" ${checked ? "checked" : ""}>${glyph ? icon(glyph, 15) : ""}${esc(label)}</label>`;
export const day = 86400,
  now = () => Math.floor(Date.now() / 1000),
  sast = (t) => new Date((t + 7200) * 1000);
export const stamp = (t) =>
  t ? sast(t).toISOString().slice(0, 16).replace("T", " ") : "No update yet";
export function distance(a, b) {
  const rad = Math.PI / 180,
    x = a.lat * rad,
    y = b.lat * rad,
    d = (b.lon - a.lon) * rad;
  const bearing =
    Math.atan2(
      Math.sin(d) * Math.cos(y),
      Math.cos(x) * Math.sin(y) - Math.sin(x) * Math.cos(y) * Math.cos(d),
    ) / rad;
  const km =
    12742 *
    Math.asin(
      Math.sqrt(
        Math.sin((y - x) / 2) ** 2 +
          Math.cos(x) * Math.cos(y) * Math.sin(d / 2) ** 2,
      ),
    );
  return [
    km,
    km < 0.05
      ? ""
      : ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][
          (Math.round(bearing / 45) + 8) % 8
        ],
  ];
}
export const matches = (a, r) =>
  !a ||
  (!a.paused &&
    a.categories.includes(r.category) &&
    (r.uncertainty_m || 0) <= a.radius * 1000 &&
    distance(a, r)[0] <= a.radius);
export const dot = (r, levels) =>
  `<span class="badge l${levels.indexOf(r.severity)}">${icon(cats[r.category], 19)}</span>`;
export const assets = "/crime-watch-za-assets/";
let resources;
export const geography = () =>
  (resources ??= Promise.all(
    ["places", "base"].map((file) =>
      fetch(assets + file + ".json").then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      }),
    ),
  ).catch((e) => {
    resources = null;
    throw e;
  }));
