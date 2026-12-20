// Decorative skyline. These are fixed drawing coordinates, independent of the watch.
export function skyline() {
  const towers = [
    [50, 22, 28],
    [77, 28, 19],
    [130, 20, 36],
    [156, 31, 24],
    [191, 18, 52],
    [212, 25, 63],
    [238, 27, 40],
    [282, 24, 33],
    [310, 18, 47],
    [333, 33, 59],
    [369, 22, 42],
    [397, 33, 28],
    [444, 33, 47],
    [480, 22, 25],
    [508, 19, 38],
    [535, 30, 18],
  ];
  const buildings = towers
    .map(([x, w, h], i) => {
      let lights = "";
      for (let k = 0; k < Math.floor((w - 4) / 6); k++)
        for (let j = 0; j < Math.floor((h - 3) / 7); j++) {
          if ((j * 7 + i + k * 3) % 5 < 2) continue;
          lights += `M${x + 4 + 6 * k} ${92 - h + 7 * j}h3`;
        }
      return `<path fill="var(--panel)" stroke="currentColor" stroke-opacity=".42" d="M${x} 88v-${h}h${w}v${h}"/><path stroke="currentColor" stroke-width="2.3" opacity=".52" d="${lights}"/>`;
    })
    .join("");
  return `<div class="skyline" aria-hidden="true"><svg viewBox="0 0 620 96" fill="none" preserveAspectRatio="none">
 <path d="M0 71 42 50 66 25 75 22 81 15 154 15 175 37 182 33 210 54 270 60 320 30 418 63 523 32 568 50 620 21V89H0Z" fill="currentColor" opacity=".09"/>
 <path d="M0 71 42 50 66 25 75 22 81 15 154 15 175 37 182 33 210 54M403 61 469 44 510 49 552 28 620 74" stroke="currentColor" opacity=".35"/>
 <g stroke="currentColor"><path d="M268 88l3-64h5l4 64M273 25V2m-6 14h13m-14 5h15m-7-15h4M427 88l4-52h7l3 52m-7-52V13m-8 18h17" stroke-width="2"/>
 <path d="M262 25h23l-4 9h-15ZM424 34h21v5h-21Z" fill="currentColor"/></g>
 ${buildings}
 <path d="M0 88H620M60 94H560" stroke="currentColor" opacity=".25"/>
 <path class="link-arc" pathLength="100" d="M30 75Q108 2 200 36T371 41T586 64" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 5" opacity=".7"/>
 <g fill="var(--amber)"><circle cx="273" cy="3" r="2.5"/><circle cx="434" cy="12" r="2"/><circle cx="99" cy="41" r="3"/><circle cx="507" cy="34" r="3"/></g>
 </svg></div>`;
}

// A short sweep illustrates watch areas. It does not imply a live feed.
export function radar() {
  return `<svg class="radar" viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true">
  <circle cx="24" cy="24" r="21" opacity=".7"/><circle cx="24" cy="24" r="13" opacity=".6"/>
  <path d="M24 0v6m0 36v6M0 24h6m36 0h6" stroke-width="2"/>
  <g><path d="M24 24V3a21 21 0 0 1 18.2 10.5Z" fill="currentColor" opacity=".28"/><path d="m24 24 18.2-10.5" stroke-width="2"/></g>
  <circle cx="24" cy="24" r="3" fill="currentColor"/></svg>`;
}

// Single-colour illustrations inherit the card's theme and remain legible without motion.
const drawings = {
  bulletinMap:
    '<path d="M3 19 20 5l17 14M7 16v19h26V16M15 35V21h9v14"/><path class="wash" d="M8 17 20 7l12 10v17H8Z"/><path d="m27 6-5 9 4 1-5 7"/>',
  robberyMap:
    '<path class="wash" d="M5 10 20 4l15 6v10q-1 10-15 17Q6 30 5 20Z"/><path d="M5 10 20 4l15 6v10q-1 10-15 17Q6 30 5 20Z"/><path d="M20 13v8m0 5v1" stroke-width="3.5"/>',
  murder:
    '<path class="wash" d="M14 21h12v15H14ZM20 3q-13 16 0 15T20 3"/><path d="M6 36h28M14 36V21h12v15M20 21v-5m0-13q-13 15 0 14T20 3M7 19l-3-2m29 2 3-2M10 11 8 8m22 3 2-3"/>',
  homeRobbery:
    '<path d="M3 19 20 5l17 14M7 16v19h12M32 15v4M14 35V21h5"/><rect class="wash" x="22" y="25" width="15" height="11" rx="3"/><path d="M25 25v-3a4 4 0 0 1 8 0v3m-4 5v2"/>',
  kidnapping:
    '<circle class="wash" cx="17" cy="17" r="13"/><path d="M26 26l10 10M9 26q1-6 8-6t8 6"/><circle cx="17" cy="13" r="4"/>',
  shooting:
    '<circle class="wash" cx="20" cy="20" r="13"/><path d="M20 2v10m0 16v10M2 20h10m16 0h10"/><circle cx="20" cy="20" r="3" fill="currentColor"/>',
  hijacking:
    '<path class="wash" d="M4 22 9 11q1-2 3-2h16q2 0 3 2l5 11v9H4Z"/><path d="M2 17h4m28 0h4M7 19h26M9 24h5m12 0h5M7 31v4h5v-4m16 0v4h5v-4"/>',
  armedRobbery:
    '<path class="wash" d="M9 30V20a11 11 0 0 1 22 0v10Z"/><path d="M4 31h32v5H4Zm11-7v-4q0-4 4-5M20 2v3M5 6l3 4m27-4-3 4M2 17l3 1m33-1-3 1"/>',
};
export function illustration(id) {
  return `<svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${drawings[id]}</svg>`;
}
