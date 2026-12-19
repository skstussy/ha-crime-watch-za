import { now, select, stamp } from "./ui.js";

const radii = Object.fromEntries(
  Array.from({ length: 100 }, (_, i) => [i + 1, i + 1 + " km"]),
);
const isGPS = (id, state) =>
  /^device_tracker\.[a-z0-9_]+$/.test(id) &&
  state?.attributes?.source_type === "gps";

// Use only the states already visible to this HA user. A missing fix must
// never turn a radius filter into an unrestricted view of every report.
export function locationArea(card) {
  const radius = card.nearRadius;
  const id = card.tracker;
  const state = card.h?.states?.[id];
  const paused = (reason) => ({ paused: true, reason, radius });
  if (!id) return paused("Select your phone to see nearby reports.");
  if (!isGPS(id, state) || ["unavailable", "unknown"].includes(state.state))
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
  const updated = Math.floor(Date.parse(state.last_updated) / 1000);
  if (
    !Number.isFinite(updated) ||
    updated > now() + 60 ||
    now() - updated >= 1800
  )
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
    if (isGPS(id, state)) choices[id] = state.attributes.friendly_name || id;
  }
  const available = Object.keys(choices).length > 1;
  if (card.tracker && !choices[card.tracker])
    choices[card.tracker] = "Unavailable";
  const area = card.active;
  const status = area.paused
    ? !available
      ? "No GPS tracker available. Check Companion App location sharing."
      : area.reason
    : "Tracker updated · " +
      stamp(area.updated) +
      " SAST · " +
      (area.accuracy > 0
        ? "±" + Math.ceil(area.accuracy) + " m"
        : "Accuracy unknown");
  return `<section class="nearby">
    <div class="split">${select("tracker", "Your phone", choices, card.tracker)}${select("nearRadius", "Nearby radius", radii, card.nearRadius)}</div>
    <div role="status" class="${area.paused ? "amber" : "mint"}">${status}</div>
    <small>Session only · No GPS alerts or online street tiles · Switch watches to stop</small>
    </section>`;
}
