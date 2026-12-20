import { drawDates, drawNews } from "./coverage.js";
import { drawWolf } from "./briefing.js";
import { geography, dot, icon, esc } from "./ui.js";
import { districts, suburbs } from "./history.js";
const point = (a) => [a.lat, a.lon];
export function draw(card, el, rows, area, overview) {
  const fresh = card.newReports;
  const mode = overview ? "reports" : card.mode;
  const home = card.data.areas[0],
    cfg = card.layers,
    center = area || home;
  const map = L.map(el, {
    minZoom: 5,
    maxZoom: 18,
    zoomControl: false,
    zoomSnap: 0.25,
    zoomAnimation:
      card.config.animation !== "off" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    scrollWheelZoom: false,
    preferCanvas: true,
    attributionControl: false,
  });
  card.map = map;
  L.control.zoom({ position: "topleft" }).addTo(map);
  L.control.scale({ imperial: false }).addTo(map);
  L.control
    .attribution({ prefix: false })
    .addAttribution(
      '<a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> · Natural Earth · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>',
    )
    .addTo(map);
  const ring = L.circle(point(center), {
    radius: center.radius * 1000,
    color: el.closest("ha-card").classList.contains("light")
      ? "#006758"
      : "#52ecbf",
    renderer: L.svg({ padding: 0.25 }),
    className: "watch-ring",
    dashArray: "7 6",
    weight: 2,
    fillOpacity: 0.06,
    interactive: false,
  });
  if (area && cfg.radius && mode !== "district" && mode !== "wolf")
    ring.addTo(map);
  if (
    card.nearby &&
    card.accuracyRing &&
    center.accuracy > 0 &&
    mode !== "district"
  )
    L.circle(point(center), {
      renderer: ring.options.renderer,
      className: "gps-precision",
      radius: center.accuracy,
      color: "#389eff",
      fillOpacity: 0.24,
      weight: 2,
      interactive: false,
    }).addTo(map);
  if (card.view) map.setView(card.view.center, card.view.zoom);
  else if (!area) map.setView([-28.7, 24.5], 5);
  else
    map.fitBounds(L.latLng(point(center)).toBounds(center.radius * 2000), {
      padding: [10, 10],
      maxZoom: 14,
    });
  if (
    map.hasLayer(ring) &&
    card.scanRing &&
    card.root.querySelector(".enter") &&
    card.config.animation !== "off" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const beam = L.divIcon({
      className: "radar-spot",
      html: "<i></i>",
      iconSize: [0, 0],
    });
    const marker = L.marker(point(center), {
      icon: beam,
      pane: "overlayPane",
      interactive: false,
      keyboard: false,
    }).addTo(map);
    const resizeBeam = () => {
      const bounds = ring.getBounds();
      const radius =
        map.latLngToLayerPoint(bounds.getNorthEast()).x -
        map.latLngToLayerPoint(point(center)).x;
      marker
        .getElement()
        ?.style.setProperty("--beam", Math.min(1800, Math.abs(radius)) + "px");
    };
    resizeBeam();
    map.on("zoomend", resizeBeam);
  }
  const from = card.fromWatch;
  card.fromWatch = null;
  if (
    from &&
    area &&
    !card.nearby &&
    !card.view &&
    mode === "reports" &&
    !cfg.streets &&
    map.options.zoomAnimation
  ) {
    const target = map.getCenter();
    const delta = map
      .latLngToLayerPoint(from)
      .subtract(map.latLngToLayerPoint(target));
    const length = Math.hypot(delta.x, delta.y);
    if (length > 2) {
      map.panBy(delta.multiplyBy(Math.min(1, 60 / length)), { animate: false });
      map.panTo(target, { animate: true, duration: 0.38 });
    }
  }
  map.on("moveend", () => {
    if (card.map !== map || !map._mapPane) return;
    if (mode === "wolf") return;
    card.view = { center: map.getCenter(), zoom: map.getZoom() };
  });
  // Keep the geographic centre when Home Assistant finishes laying out the card.
  const resize = new ResizeObserver(() => map.invalidateSize());
  resize.observe(el);
  map.on("unload", () => resize.disconnect());
  const notice = (msg) => {
    const n = card.root.querySelector(".mapnote");
    if (n) n.textContent = msg;
  };
  const base = L.layerGroup();
  const labels = L.layerGroup();
  let streets =
    cfg.streets &&
    card.area !== "monitoring" &&
    !card.nearby &&
    mode !== "wolf";
  function fallback() {
    streets = false;
    base.addTo(map);
    labels.addTo(map);
  }
  if (streets) {
    const layer = L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 18,
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      },
    );
    layer.once("tileerror", () => {
      if (card.map !== map) return;
      layer.remove();
      fallback();
      notice("Street tiles unavailable · regional map");
    });
    layer.addTo(map);
  } else fallback();
  geography()
    .then(([places, geo]) => {
      if (card.map !== map) return;
      const light = el.closest("ha-card").classList.contains("light");
      const render = L.canvas({ pane: "tilePane", padding: 0.25 });
      for (const [key, style] of Object.entries({
        admin: {
          fillColor: light ? "#e8edf3" : "#112c42",
          fillOpacity: 1,
          color: "#4b657a",
          weight: 1,
        },
        urban: {
          fillColor: light ? "#cedbe5" : "#213e55",
          fillOpacity: 0.95,
          stroke: false,
        },
        roads: { color: "#66839a", weight: 1.45, opacity: 0.54, fill: false },
      }))
        if (cfg[key] !== false)
          L.geoJSON(geo[key], {
            renderer: render,
            interactive: false,
            style,
          }).addTo(base);
      function label() {
        if (card.map !== map || !map._mapPane) return;
        labels.clearLayers();
        if (streets || !cfg.labels) return;
        const used = [],
          bounds = map.getBounds(),
          size = map.getSize();
        // Reserve space for the pins and clusters Leaflet actually drew.
        const frame = el.getBoundingClientRect();
        const pins = Array.from(
          el.querySelectorAll(".leaflet-marker-pane .leaflet-marker-icon"),
          (pin) => {
            const rect = pin.getBoundingClientRect();
            return L.bounds(
              [rect.left - frame.left, rect.top - frame.top],
              [rect.right - frame.left, rect.bottom - frame.top],
            );
          },
        );
        for (const [name, , lat, lon, province] of places) {
          if (province || !bounds.contains([lat, lon])) continue;
          const p = map.latLngToContainerPoint([lat, lon]);
          const margin = Math.min(82, name.length * 3.8 + 6);
          if (
            p.x < margin ||
            p.x > size.x - margin ||
            p.y < 16 ||
            p.y > size.y - 32 ||
            (p.y < 92 && p.x < margin + 46) ||
            (p.y < 58 && p.x > size.x - margin - 46)
          )
            continue;
          const box = L.bounds(p.subtract([margin, 13]), p.add([margin, 13]));
          if (pins.some((pin) => pin.intersects(box))) continue;
          if (
            used.some(
              (q) => Math.abs(p.x - q.x) < 105 && Math.abs(p.y - q.y) < 36,
            )
          )
            continue;
          used.push(p);
          L.marker([lat, lon], {
            pane: "shadowPane",
            interactive: false,
            keyboard: false,
            icon: L.divIcon({
              className: "place",
              iconSize: [110, 18],
              html: esc(name),
            }),
          }).addTo(labels);
          if (used.length > 65) break;
        }
      }
      map.on("moveend", label);
      map.on("reportschanged", label);
      label();
    })
    .catch(() => notice("Local geography unavailable"));
  if ((card.nearby || card.area === "monitoring") && mode !== "district") {
    L.marker(point(center), {
      title: card.nearby ? (card.af ? "Jou foon" : "Your phone") : center.name,
      zIndexOffset: -1000,
      interactive: false,
      keyboard: false,
      icon: L.divIcon({
        className: card.nearby ? "home phone" : "home centre",
        html: icon(card.nearby ? "Navigation" : "MapPin", 18),
        iconSize: [30, 30],
      }),
    }).addTo(map);
  }
  if (mode === "dates") {
    drawDates(card, map);
    return;
  }
  if (mode === "news") {
    drawNews(card, map).catch(() => notice("Place index unavailable"));
    return;
  }
  if (mode === "wolf") {
    drawWolf(map, card.data.wolf);
    return;
  }
  if (mode === "district") {
    districts(card, map);
    return;
  }
  if (mode === "suburb") {
    suburbs(card, map, rows).catch(() => notice("Search unavailable"));
    return;
  }
  const events = L.layerGroup().addTo(map);
  card.replay = (rows) => {
    events.clearLayers();
    if (cfg.heat && rows.length)
      L.heatLayer(
        rows.map((r) => [r.lat, r.lon, 0.7]),
        {
          radius: card.heatSize || 30,
          blur: 22,
          maxZoom: 12,
          minOpacity: 0.35,
        },
      ).addTo(events);
    if (cfg.markers) {
      const group = L.markerClusterGroup({
        showCoverageOnHover: false,
        maxClusterRadius: 44,
        iconCreateFunction: (g) =>
          L.divIcon({
            className:
              fresh?.size &&
              g
                .getAllChildMarkers()
                .some((m) =>
                  m.options.icon.options.className.includes("just-in"),
                )
                ? "cluster just-in"
                : "cluster",
            html: String(g.getChildCount()),
            iconSize: [38, 38],
          }),
      });
      const markers = rows.map((r) =>
        L.marker(point(r), {
          title: card.data.categories[r.category] + " · " + r.severity,
          icon: L.divIcon({
            className: fresh?.has(r.id) ? "marker just-in" : "marker",
            html: dot(r, card.data.levels),
            iconSize: [34, 34],
          }),
        }).on("click", () => card.detail(r)),
      );
      group.addLayers(markers);
      group.addTo(events);
      // A cluster can stand in for several reports. Highlight its visible parent.
      if (overview) {
        let activePin;
        for (const [index, row] of card.root
          .querySelectorAll(".recent .report")
          .entries()) {
          const pin = markers[index];
          if (!pin) continue;
          const reset = () => {
            if (activePin?.row !== row) return;
            activePin.element.classList.remove("linked-pin");
            activePin = null;
          };
          const locate = () => {
            activePin?.element.classList.remove("linked-pin");
            const element = group.getVisibleParent(pin)?.getElement();
            activePin = element ? { row, element } : null;
            element?.classList.add("linked-pin");
          };
          row.addEventListener("pointerenter", locate);
          row.addEventListener("focus", locate);
          row.addEventListener("pointerleave", reset);
          row.addEventListener("blur", reset);
        }
      }
    }
    map.fire("reportschanged");
  };
  card.replay(rows);
  if (cfg.home && card.area !== "monitoring" && !card.nearby)
    L.marker(point(home), {
      title: "Home",
      zIndexOffset: 900,
      icon: L.divIcon({
        className: "home",
        html: icon("House", 19),
        iconSize: [32, 32],
      }),
    }).addTo(map);
  if (
    !overview &&
    card.data.admin &&
    card.area !== "monitoring" &&
    !card.nearby
  )
    map.on("click", (e) => card.pin(e.latlng));
}
