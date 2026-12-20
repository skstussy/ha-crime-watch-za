import { button, toggle, esc, now, select, stamp } from "./ui.js";

const radii = Object.fromEntries(
  Array.from({ length: 100 }, (_, i) => [i + 1, i + 1 + " km"]),
);
const isGPS = (id, state) =>
  /^device_tracker\.[a-z0-9_]+$/.test(id) &&
  state?.attributes?.source_type === "gps";

const offline = (state) => ["unavailable", "unknown"].includes(state.state);
const updatedAt = (state) => Math.floor(Date.parse(state.last_updated) / 1000);
const isRecent = (updated) =>
  Number.isFinite(updated) && updated <= now() + 60 && now() - updated < 1800;
const precision = (accuracy) =>
  Number.isFinite(accuracy) && accuracy > 0
    ? "±" + Math.ceil(accuracy) + " m"
    : "Accuracy unknown";

// Put the unique part first so a narrow native picker cannot hide it behind
// identical friendly names. Only the selected tracker supplies coordinates.
function trackerLabel(id, state) {
  const key = id.slice("device_tracker.".length);
  const name = state?.attributes?.friendly_name;
  const parts = [key];
  if (name && name !== key && name !== id) parts.push(name);
  if (!state || offline(state)) parts.push("Unavailable");
  else {
    const updated = updatedAt(state);
    if (!isRecent(updated)) parts.push("Stale update");
    else
      parts.push(
        precision(state.attributes.gps_accuracy),
        stamp(updated).slice(-5) + " SAST",
      );
  }
  return parts.join(" · ");
}

// Use only the states already visible to this HA user. A missing fix must
// never turn a radius filter into an unrestricted view of every report.
export function locationArea(card) {
  const radius = card.nearRadius;
  const id = card.tracker;
  const state = card.h?.states?.[id];
  const paused = (reason) => ({ paused: true, reason, radius });
  if (!id) return paused("Select your phone to see nearby reports.");
  if (!isGPS(id, state) || offline(state))
    return paused("GPS unavailable. Check Companion App location sharing.");
  const {
    latitude: lat,
    longitude: lon,
    gps_accuracy: accuracy,
  } = state.attributes;
  if (!Number.isFinite(lat) || !Number.isFinite(lon))
    return paused("GPS unavailable. Check Companion App location sharing.");
  if (lat < -35 || lat > -22 || lon < 16 || lon > 33.1)
    return paused("Outside the South African map region.");
  const updated = updatedAt(state);
  if (!isRecent(updated))
    return paused(
      "Tracker update missing or older than 30 minutes. Refresh your phone location.",
    );
  if (
    accuracy != null &&
    (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > radius * 1000)
  )
    return paused("GPS accuracy is insufficient for this radius.");
  return {
    lat,
    lon,
    updated,
    accuracy,
    radius,
    categories: Object.keys(card.data.categories),
  };
}

export function locationControls(card) {
  const choices = { "": "Select GPS tracker" };
  for (const [id, state] of Object.entries(card.h?.states || {})) {
    if (isGPS(id, state)) choices[id] = trackerLabel(id, state);
  }
  const available = Object.keys(choices).length > 1;
  if (card.tracker && !choices[card.tracker])
    choices[card.tracker] = trackerLabel(card.tracker);
  const area = card.active;
  const status = area.paused
    ? !available
      ? "No GPS tracker available. Check Companion App location sharing."
      : area.reason
    : "Tracker updated · " +
      stamp(area.updated) +
      " SAST · " +
      precision(area.accuracy) +
      " · " +
      Math.max(0, Math.floor((now() - area.updated) / 60)) +
      " min ago";
  return `<section class="nearby">
    <div class="split">${select("tracker", "Your phone", choices, card.tracker)}${select("nearRadius", "Nearby radius", radii, card.nearRadius)}</div>
    ${card.tracker ? `<small class="tracker-id">${esc(card.tracker)}</small>` : ""}
    <div role="status" class="${area.paused ? "amber" : "mint"}">${status}</div>
    <div class="tools">${[1, 5, 10, 25, 50].map((n) => button("radius:" + n, n + " km", "", n === card.nearRadius ? "chosen" : "", n === card.nearRadius)).join("")}</div>
    <div class="tools">${toggle("follow", "Follow phone", card.follow)}${toggle("accuracyRing", "Accuracy circle", card.accuracyRing)}</div>
    ${card.config.compact ? "" : toggle("rememberPhone", "Remember phone and radius on this browser", card.rememberPhone) + (card.rememberPhone ? toggle("autoNear", "Open in Near me", card.autoNear) : "")}
    <small>${card.rememberPhone ? "No coordinates saved" : "Session only"} · Offline map · Background alerts are configured separately</small>
    </section>`;
}
