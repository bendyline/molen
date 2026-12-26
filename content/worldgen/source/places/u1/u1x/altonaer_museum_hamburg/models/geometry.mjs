/**
 * Altonaer Museum in metres: the 1901 head building at Museumstraße 21, the glazed entrance hall
 * of 2009, the post-war wing with its concrete ribs, and the older wings behind them round a
 * small court. Outlines are mapped; roof heights and slopes come from Hamburg's open building
 * model and the street front was measured in two open photographs (reference-rights/open-review.md).
 */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  fbox,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from './exterior-fit.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.89 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86 },
  tiles: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  flat: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.12, roughness: 0.42 },
};
const red = rgb('be836d');
const dusk = rgb('9d8478');
const rear = rgb('b0958a');
const ornament = rgb('c9bda6');
const rib = rgb('a99c86');
const frameGrey = rgb('a9b3b8');
const white = rgb('e2e1da');
const steel = rgb('4c5456');
const tile = rgb('514941');
const gravel = rgb('8b8a85');
const paneDark = rgb('39464a');
const paneBlind = rgb('8d9a9c');
const paneSea = rgb('6fa3a3');
const hall = rgb('3b4f52');

const BASE = plan.shell.bottom;
const [outer, court] = plan.shell.rings;
const FRONT = 33.83;
/** Left end of the entrance hall, brick strip to its frame, and its right end. */
const HALL = [-23.37, -20.0, -4.25];
const EAVES = 17.3;
const at = ([x, z], y) => [x, y, z];

function cap(out, slot, ring, y, tone) {
  const t = earcut(ring.flat());
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = t.slice(i, i + 3).map((k) => at(ring[k], y));
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    if (up) tri(out, slot, a, b, c, tone);
    else tri(out, slot, a, c, b, tone);
  }
}
/** Roof plane through a ring of points, turned to look up. */
function slope(out, points, tone = tile, slot = 'tiles') {
  const t = earcut(points.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = t.slice(i, i + 3).map((k) => points[k]);
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    if (up) tri(out, slot, a, b, c, tone);
    else tri(out, slot, a, c, b, tone);
  }
}
/** Upright shape on a facade from [u, y] corners in counterclockwise order. */
function panel(out, slot, F, shape, d, tone) {
  const t = earcut(shape.flat());
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = t.slice(i, i + 3).map((k) => shape[k]);
    const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0;
    const ring = (ccw ? [a, b, c] : [a, c, b]).map(([u, y]) => F.P(u, y, d));
    tri(out, slot, ...ring, tone);
  }
}
const plate = (out, slot, F, u0, u1, y0, y1, d, tone) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), tone);

/** Brick wall from a to b with its stone foot. */
function wall(out, a, b, top, tone, low = BASE) {
  const F = wallFace(a, b);
  if (low === BASE) {
    plate(out, 'stone', F, 0, F.length, BASE, 0.45, 0, rib);
    plate(out, 'brick', F, 0, F.length, 0.45, top, 0, tone);
  } else plate(out, 'brick', F, 0, F.length, low, top, 0, tone);
  return F;
}
/** Flat roof with a thin dark edge over the walls. */
function deck(out, tier, ring, y, tone = gravel) {
  cap(out, 'flat', ring, y, tone);
  if (!tier) return;
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    if (F.length > 1) fbox(out, 'metal', F, 0, F.length, y - 0.22, y + 0.06, -0.3, 0.32, steel);
  }
}
/** Rows of plain windows with stone sills, evenly spaced along a wall. */
function rows(out, tier, F, from, to, storeys, { pitch = 3.4, width = 1.5 } = {}) {
  const n = Math.max(1, Math.round((to - from) / (tier ? pitch : pitch * 2)));
  for (const [y0, y1] of storeys)
    for (let k = 0; k < n; k++) {
      const u = from + ((k + 0.5) * (to - from)) / n;
      const w = (tier ? width : width * 1.7) / 2;
      if (tier < 2) {
        plate(out, 'glass', F, u - w, u + w, y0, y1, 0.05, paneDark);
        continue;
      }
      fbox(out, 'stone', F, u - w - 0.15, u + w + 0.15, y0 - 0.2, y0, 0, 0.12, ornament);
      plate(out, 'metal', F, u - w, u + w, y0, y1, 0.04, white);
      const wide = (2 * w - 0.24) / 2;
      for (const s of [-1, 1]) {
        const c = u + s * (wide / 2 + 0.04);
        plate(out, 'glass', F, c - wide / 2, c + wide / 2, y0 + 0.08, y1 - 0.75, 0.08, paneDark);
        plate(out, 'glass', F, c - wide / 2, c + wide / 2, y1 - 0.67, y1 - 0.08, 0.08, paneDark);
      }
    }
}

// ---- Post-war wing: brick bands and long windows between upright concrete ribs. ----
function ribbed(out, tier, F, bays, { shop = 0, top = EAVES, storeys } = {}) {
  const step = F.length / bays;
  const lines = storeys ?? [
    [2.72, 4.2],
    [6.65, 8.3],
    [10.75, 12.25],
    [14.6, 16.07],
  ];
  for (const [row, [y0, y1]] of lines.entries()) {
    const start = row === 0 ? shop : 0;
    if (tier === 0) {
      plate(out, 'glass', F, start * step + 0.3, F.length - 0.3, y0, y1, 0.05, paneDark);
      continue;
    }
    for (let k = start; k < bays; k++) {
      const [a, b] = [k * step + 0.3, (k + 1) * step - 0.3];
      if (tier === 1) {
        plate(out, 'glass', F, a, b, y0, y1, 0.05, row === 1 ? paneBlind : paneDark);
        continue;
      }
      plate(out, 'metal', F, a, b, y0, y1, 0.04, white);
      const cuts = [a + 0.05, a + (b - a) * 0.28, a + (b - a) * 0.72, b - 0.05];
      for (let i = 0; i < 3; i++)
        plate(
          out,
          'glass',
          F,
          cuts[i] + 0.05,
          cuts[i + 1] - 0.05,
          y0 + 0.1,
          y1 - 0.1,
          0.09,
          row === 1 ? paneBlind : paneDark,
        );
      fbox(out, 'concrete', F, a, b, y1, y1 + 0.13, 0, 0.3, rib);
    }
  }
  if (shop) {
    plate(out, 'glass', F, 0.3, shop * step - 0.3, 0.1, 3.75, 0.05, hall);
    if (tier) fbox(out, 'concrete', F, 0.3, shop * step - 0.3, 3.75, 4.1, 0, 0.5, rib);
    if (tier >= 2)
      for (let u = 1.5; u < shop * step - 1; u += 1.45)
        plate(out, 'metal', F, u - 0.05, u + 0.05, 0.1, 3.75, 0.1, steel);
  }
  if (tier)
    for (let k = 0; k <= bays; k++) {
      const u = Math.min(F.length - 0.3, Math.max(0.3, k * step));
      fbox(out, 'concrete', F, u - 0.29, u + 0.29, BASE, top - 0.2, 0, 0.42, rib);
    }
}

// ---- Entrance hall of 2009. ----
const strokes = {
  A: [0, 0, 0.5, 1, 0.5, 1, 1, 0, 0.22, 0.38, 0.78, 0.38],
  L: [0.08, 1, 0.08, 0, 0, 0.08, 0.9, 0.08],
  T: [0.5, 0, 0.5, 1, 0, 0.92, 1, 0.92],
  O: [0.08, 0, 0.08, 1, 0.92, 0, 0.92, 1, 0, 0.08, 1, 0.08, 0, 0.92, 1, 0.92],
  N: [0.08, 0, 0.08, 1, 0.08, 1, 0.92, 0, 0.92, 0, 0.92, 1],
  E: [0.08, 0, 0.08, 1, 0, 0.08, 0.9, 0.08, 0, 0.5, 0.75, 0.5, 0, 0.92, 0.9, 0.92],
  R: [0.08, 0, 0.08, 1, 0, 0.92, 0.85, 0.92, 0.85, 1, 0.85, 0.48, 0, 0.5, 0.85, 0.5, 0.4, 0.5, 0.95, 0],
  M: [0.06, 0, 0.06, 1, 0.06, 1, 0.5, 0.35, 0.5, 0.35, 0.94, 1, 0.94, 0, 0.94, 1],
  U: [0.08, 0.05, 0.08, 1, 0.92, 0.05, 0.92, 1, 0.05, 0.08, 0.95, 0.08],
  S: [0, 0.92, 0.95, 0.92, 0.08, 1, 0.08, 0.5, 0, 0.5, 1, 0.5, 0.92, 0.5, 0.92, 0, 0.05, 0.08, 1, 0.08],
};
function lettering(out, F, u, top, pitch, size) {
  for (const [i, letter] of [...'ALTONAER MUSEUM'].entries()) {
    const s = strokes[letter];
    if (!s) continue;
    const y = top - i * pitch;
    for (let k = 0; k < s.length; k += 4) {
      const [a, b] = [
        [u + s[k] * size, y + s[k + 1] * size],
        [u + s[k + 2] * size, y + s[k + 3] * size],
      ];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [nx, ny] = [(-(b[1] - a[1]) / l) * 0.045, ((b[0] - a[0]) / l) * 0.045];
      const ring = [
        [a[0] - nx, a[1] - ny],
        [b[0] - nx, b[1] - ny],
        [b[0] + nx, b[1] + ny],
        [a[0] + nx, a[1] + ny],
      ];
      panel(out, 'metal', F, ring, 0.12 + 0.012 * ((k / 4) % 2), white);
    }
  }
}
function entrance(out, tier) {
  const [left, frame, right] = HALL;
  const F = wall(out, [left, FRONT], [right, FRONT], EAVES, dusk);
  const f = frame - left;
  const G = wallFace([frame, FRONT], [right, FRONT]);
  const W = G.length;
  fbox(out, 'concrete', G, 0, W, BASE, EAVES - 0.1, 0, 0.1, frameGrey);
  const columns = [
    [0.67, 3.88, 2],
    [4.57, 11.05, 4],
    [11.75, 14.96, 2],
  ];
  const levels = [
    [0.12, 8.37],
    [9, 12.3],
    [13, 16.3],
  ];
  for (const [i, [y0, y1]] of levels.entries())
    for (const [u0, u1, n] of columns) {
      const tone = i ? paneSea : hall;
      if (tier < 2) {
        plate(out, 'glass', G, u0, u1, y0, y1, 0.14, tone);
        continue;
      }
      plate(out, 'metal', G, u0, u1, y0, y1, 0.13, steel);
      const cuts = i ? [y0, (y0 + y1) / 2, y1] : [y0, 2.95, 4.4, y1];
      const cells = i ? n : n / 2;
      for (let j = 1; j < cuts.length; j++)
        for (let k = 0; k < cells; k++) {
          const [a, b] = [k, k + 1].map((q) => u0 + ((u1 - u0) * q) / cells);
          const lit = i ? [paneSea, rgb('7badab'), rgb('659a9c')][(j + k) % 3] : hall;
          plate(out, 'glass', G, a + 0.05, b - 0.05, cuts[j - 1] + 0.05, cuts[j] - 0.05, 0.17, lit);
        }
      if (i) continue;
      // Double doors with their handles.
      const c = (u0 + u1) / 2;
      for (const u of [c - 1.05, c, c + 1.05])
        fbox(out, 'metal', G, u - 0.06, u + 0.06, y0, 2.95, 0.13, 0.24, steel);
      for (const u of [c - 0.2, c + 0.2])
        fbox(out, 'metal', G, u - 0.03, u + 0.03, 1, 1.5, 0.17, 0.3, white);
    }
  if (tier >= 2) {
    lettering(out, F, 0.6, 15.9, 0.62, 0.5);
    fbox(out, 'metal', F, 0.7, 2.5, 1.2, 2.4, 0, 0.1, steel);
    plate(out, 'metal', F, 0.8, 2.4, 1.3, 2.3, 0.13, white);
    fbox(out, 'metal', G, W - 0.02, W + 0.1, 0.2, EAVES - 0.2, 0, 0.12, steel);
  }
  if (tier) fbox(out, 'metal', F, -0.4, F.length + 0.3, EAVES - 0.12, EAVES + 0.12, 0, 0.5, steel);
  // Left end wall, up to the low ridge that carries on from the old building.
  const S = wallFace([left, 14], [left, FRONT]);
  const z = (v) => v - 14;
  panel(
    out,
    'brick',
    S,
    [
      [0, BASE],
      [z(FRONT), BASE],
      [z(FRONT), EAVES],
      [z(28.9), 20.8],
      [z(24.5), 20.8],
      [0, 15],
    ],
    0,
    dusk,
  );
  // One tiled slope over the front; its middle climbs on to the ridge of the wing behind.
  const e = 34.2;
  const y = EAVES;
  slope(out, [
    [left - 0.35, y, e],
    [right + 0.3, y, e],
    [-8.8, 25.3, 22.5],
    [-15.4, 25.3, 22.5],
    [-19.1, 20.9, 28.9],
    [left - 0.35, 20.9, 28.9],
  ]);
  slope(out, [
    [right + 0.3, y, e],
    [right + 0.3, y, 17.5],
    [-8.8, 25.3, 17.5],
    [-8.8, 25.3, 22.5],
  ]);
  slope(out, [
    [-15.4, 25.3, 22.5],
    [-15.4, 25.3, 17.5],
    [-19.1, 20.9, 17.5],
    [-19.1, 20.9, 28.9],
  ]);
  slope(out, [
    [-15.4, 25.3, 22.5],
    [-8.8, 25.3, 22.5],
    [-8.8, 25.3, 17.5],
    [-15.4, 25.3, 17.5],
  ]);
  slope(out, [
    [left - 0.35, 20.9, 28.9],
    [-19.1, 20.9, 28.9],
    [-19.1, 20.9, 24.5],
    [left - 0.35, 20.9, 24.5],
  ]);
  slope(out, [
    [left - 0.35, 20.9, 24.5],
    [-19.1, 20.9, 24.5],
    [-19.1, 14.2, 17.5],
    [left - 0.35, 14.2, 17.5],
  ]);
  const B = wallFace([right + 0.3, 17.5], [left - 0.35, 17.5]);
  const b = (x) => right + 0.3 - x;
  panel(
    out,
    'brick',
    B,
    [
      [0, 13],
      [b(left - 0.35), 13],
      [b(left - 0.35), 14.2],
      [b(-19.1), 20.9],
      [b(-15.4), 25.3],
      [b(-8.8), 25.3],
      [0, y],
    ],
    0,
    rear,
  );
  if (tier >= 2) fbox(out, 'metal', G, 11, 11.08, 25.2, 26.3, -11.6, -11.52, steel);
}

// ---- The head building of 1901. ----
/** Shouldered gable, given as half widths over height, closed by a small stone temple. */
function gable(out, tier, F, mid, half, foot, peak) {
  const s = (peak - foot) / 7;
  const edge = [
    [half, foot],
    [half, foot + 0.9 * s],
    [half * 0.82, foot + 1.5 * s],
    [half * 0.74, foot + 2.9 * s],
    [half * 0.5, foot + 4 * s],
    [half * 0.42, foot + 5.6 * s],
    [half * 0.2, foot + 6.3 * s],
    [half * 0.2, peak],
  ];
  const right = edge.map(([w, y]) => [mid + w, y]);
  const ring = [...right, ...edge.map(([w, y]) => [mid - w, y]).reverse()];
  panel(out, 'brick', F, ring, 0, red);
  const turned = wallFace(F.P(10, 0).filter((_, i) => i !== 1), F.P(0, 0).filter((_, i) => i !== 1));
  panel(out, 'brick', turned, ring.map(([u, y]) => [10 - u, y]).reverse(), 0.45, rear);
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i - 1], ring[i]];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05) continue;
    quad4(out, 'stone', F.P(...a, 0.12), F.P(...a, -0.45), F.P(...b, -0.45), F.P(...b, 0.12), ornament);
    if (tier < 2) continue;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [(-(b[1] - a[1]) / l) * 0.28, ((b[0] - a[0]) / l) * 0.28];
    panel(out, 'stone', F, [a, b, [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]], 0.12, ornament);
  }
  const w = half * 0.2;
  fbox(out, 'stone', F, mid - w, mid + w, peak - 0.1, peak + 2, -0.95, 0.12, ornament);
  const tip = F.P(mid, peak + 4.2, -0.42);
  const c = [
    F.P(mid - w - 0.15, peak + 2, 0.27),
    F.P(mid + w + 0.15, peak + 2, 0.27),
    F.P(mid + w + 0.15, peak + 2, -1.1),
    F.P(mid - w - 0.15, peak + 2, -1.1),
  ];
  for (let i = 0; i < 4; i++) tri(out, 'stone', c[i], c[(i + 1) % 4], tip, ornament);
  if (tier < 2) return;
  opening(out, F, mid, peak + 0.4, w * 1.1, 1.3, { head: 'round', glass: steel, frameWidth: 0, d: 0.15 });
  for (const u of [-0.17, 0.17])
    fbox(out, 'stone', F, mid + u * half - 0.5, mid + u * half + 0.5, foot + 3.3 * s, foot + 5 * s, 0, 0.1, ornament);
  for (const u of [-0.17, 0.17])
    plate(out, 'glass', F, mid + u * half - 0.34, mid + u * half + 0.34, foot + 3.45 * s, foot + 4.85 * s, 0.14, paneDark);
}
/** Three tall lights in a stone surround. */
function triplet(out, tier, F, mid, y0, y1, width = 3.7, tone = paneBlind) {
  const w = width / 2;
  if (tier < 2) {
    if (tier) plate(out, 'stone', F, mid - w, mid + w, y0 - 0.1, y1 + 0.45, 0.05, ornament);
    plate(out, 'glass', F, mid - w + 0.25, mid + w - 0.25, y0, y1, 0.09, tone);
    return;
  }
  fbox(out, 'stone', F, mid - w, mid + w, y0 - 0.1, y1 + 0.45, 0, 0.12, ornament);
  fbox(out, 'stone', F, mid - w - 0.1, mid + w + 0.1, y1 + 0.1, y1 + 0.5, 0, 0.2, ornament);
  const step = (width - 0.3) / 3;
  for (let k = 0; k < 3; k++) {
    const u = mid - w + 0.15 + step * (k + 0.5);
    plate(out, 'metal', F, u - step / 2 + 0.16, u + step / 2 - 0.16, y0, y1, 0.14, white);
    const cut = y0 + (y1 - y0) * 0.68;
    for (const [a, b] of [
      [y0 + 0.06, cut - 0.04],
      [cut + 0.04, y1 - 0.06],
    ])
      plate(out, 'glass', F, u - step / 2 + 0.24, u + step / 2 - 0.24, a, b, 0.18, tone);
  }
}
function arched(out, tier, F, mid, y0, width, height) {
  opening(out, F, mid, y0, width, height, {
    head: 'round',
    glass: paneBlind,
    frame: tier > 1 ? white : ornament,
    frameWidth: tier > 1 ? 0.14 : 0,
    frameSlot: 'metal',
    mullions: tier > 1 ? 2 : 0,
    transoms: tier > 1 ? 1 : 0,
    sill: false,
    d: 0.07,
  });
}
function headBuilding(out, tier) {
  const [w, e, front, back] = [-50, HALL[0], 29.7, 14.5];
  const top = 13.9;
  const F = wall(out, [w, front], [e, front], top, red);
  const S = wall(out, [w, back], [w, front], top, red);
  const R = wall(out, [-35.3, back], [w, back], 15.4, rear);
  wall(out, [-35.3, back], [-35.3, back + 0.01], 15.4, rear);
  const L = F.length;
  const bands = [
    [3.2, 3.72, 0.1],
    [4.85, 5.2, 0.12],
    [8.95, 9.85, 0.08],
    [13.45, 13.9, 0.2],
  ];
  if (tier)
    for (const G of [F, S])
      for (const [y0, y1, d] of bands)
        if (tier > 1) fbox(out, 'stone', G, 0, G.length, y0, y1, 0, d, ornament);
        else plate(out, 'stone', G, 0, G.length, y0, y1, 0.04, ornament);
  // Four bays between the corner pavilion and the entrance hall.
  const from = 9.9;
  for (let k = 0; k < 3; k++) triplet(out, tier, F, from + 2 + k * 6.1, 5.25, 7.9);
  for (let k = 0; k < 3; k++) if (tier) triplet(out, tier, F, from + 2 + k * 6.1, 1.35, 2.95, 3.4, paneDark);
  for (let k = 0; k < 4; k++) arched(out, tier, F, from + 2 + k * 4.05, 9.95, 2.9, 3.2);
  // Pavilion: canted stone bay under a shouldered gable, and a gable on the side street too.
  const bay = [
    [-47.9, front],
    [-46.7, 31.6],
    [-43.1, 31.6],
    [-41.9, front],
  ];
  const lip = 13.3;
  for (let i = 0; i < 3; i++) {
    const G = wallFace(bay[i], bay[i + 1]);
    plate(out, 'stone', G, 0, G.length, BASE, lip, 0, ornament);
    const n = i === 1 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const u = (G.length * (k + 0.5)) / n;
      for (const [y0, y1] of [
        [1.3, 3],
        [5.3, 7.9],
        [10, 12.5],
      ]) {
        plate(out, 'glass', G, u - 0.55, u + 0.55, y0, y1, 0.05, paneDark);
        if (tier > 1) {
          fbox(out, 'metal', G, u - 0.03, u + 0.03, y0, y1, 0.05, 0.1, white);
          fbox(out, 'metal', G, u - 0.55, u + 0.55, y0 + (y1 - y0) * 0.66, y0 + (y1 - y0) * 0.66 + 0.07, 0.05, 0.1, white);
        }
      }
    }
    if (tier > 1)
      for (const [y0, y1] of [
        [3.2, 3.6],
        [4.9, 5.15],
        [8.4, 8.7],
        [9.6, 9.85],
        [12.9, 13.3],
      ])
        fbox(out, 'stone', G, -0.08, G.length + 0.08, y0, y1, 0, 0.14, ornament);
  }
  const ridge = [
    [-45.9, 15.6, front],
    [-43.9, 15.6, front],
  ];
  const rim = bay.map(([x, z]) => [x, lip, z]);
  slope(out, [rim[0], rim[1], ridge[0]]);
  slope(out, [rim[1], rim[2], ridge[1], ridge[0]]);
  slope(out, [rim[2], rim[3], ridge[1]]);
  gable(out, tier, F, 5.1, 4.6, top, 21);
  gable(out, tier, S, 8.2, 4.4, top, 19.6);
  // Side street: windows, and a stone oriel carried on a bracket.
  triplet(out, tier, S, 11.6, 5.25, 7.9, 3.3);
  triplet(out, tier, S, 11.6, 1.35, 2.95, 3.2, paneDark);
  arched(out, tier, S, 11.6, 9.95, 2.7, 3.1);
  if (tier) {
    const [a, b, d] = [3.4, 6.4, 1.1];
    const shape = (y, k) => [S.P(a + 1.5 - 1.5 * k, y, 0), S.P(a + 1.5 - 0.8 * k, y, d * k), S.P(b - 1.5 + 0.8 * k, y, d * k), S.P(b - 1.5 + 1.5 * k, y, 0)];
    const steps = [shape(5.4, 0.15), shape(7.2, 1), shape(12.6, 1), shape(14.6, 0.05)];
    for (let j = 1; j < 4; j++)
      for (let i = 0; i < 3; i++) {
        const [p, q, r, s] = [steps[j - 1][i], steps[j - 1][i + 1], steps[j][i + 1], steps[j][i]];
        tri(out, j === 3 ? 'tiles' : 'stone', p, q, r, j === 3 ? tile : ornament);
        tri(out, j === 3 ? 'tiles' : 'stone', p, r, s, j === 3 ? tile : ornament);
      }
    const G = wallFace([steps[1][1][0], steps[1][1][2]], [steps[1][2][0], steps[1][2][2]]);
    plate(out, 'glass', G, 0.2, G.length - 0.2, 9.9, 12.1, 0.05, paneDark);
  }
  rows(out, tier, R, 0.8, R.length - 0.8, [[1.6, 3.4], [6, 8.4], [10.4, 12.6]]);
  // Roofs: long ridge toward the entrance hall, crossed by the two gables.
  const [rz, ry] = [24.5, 20.9];
  const eave = front + 0.45;
  slope(out, [[-45, top, eave], [e, top, eave], [e, ry, rz], [-45, ry, rz]]);
  slope(out, [[-45, ry, rz], [e, ry, rz], [e, 15.3, back], [-45, 15.3, back]]);
  const [px, py] = [-45, 20.5];
  slope(out, [[-49.75, top, front - 0.4], [px, py, front - 0.4], [px, py, back], [-49.75, top, back]]);
  slope(out, [[-40.3, top, front - 0.4], [px, py, front - 0.4], [px, py, back], [-40.3, top, back]]);
  const [m, h] = [back + 8.2, 4.4];
  slope(out, [[w + 0.4, 19.2, m], [px, 19.2, m], [px, top, m + h], [w + 0.4, top, m + h]]);
  slope(out, [[w + 0.4, 19.2, m], [px, 19.2, m], [px, top, m - h], [w + 0.4, top, m - h]]);
  slope(out, [[w, top, back], [w + 0.4, top, back], [w + 0.4, top, front], [w, top, front]], ornament, 'stone');
  const B = wallFace([-40.3, back], [w, back]);
  panel(out, 'brick', B, [[0, top], [9.7, top], [4.7, py]], 0, rear);
  if (tier) fbox(out, 'metal', F, from, L, top - 0.12, top + 0.14, 0, 0.5, rgb('7c2f2a'));
  if (tier > 1)
    for (const x of [-36.4, -32.2, -25.6]) {
      const t = 0.42;
      const p = (dx, q) => [x + dx, top + (ry - top) * q + 0.08, eave + (rz - eave) * q + 0.06];
      quad4(out, 'glass', p(-t, 0.32), p(t, 0.32), p(t, 0.5), p(-t, 0.5), paneBlind);
    }
}

// ---- Wings behind, round the court. ----
function wings(out, tier) {
  const O = outer;
  const three = [
    [1.6, 3.8],
    [6, 8.4],
    [10.3, 12.4],
  ];
  // Post-war range on the street and along the north side.
  const N = wall(out, [HALL[2], FRONT], O[4], EAVES, dusk);
  ribbed(out, tier, N, 7, { shop: 2 });
  ribbed(out, tier, wall(out, O[4], O[3], EAVES, dusk), 3);
  wall(out, O[3], O[2], EAVES, dusk);
  const link = wall(out, O[2], O[1], 13.8, dusk);
  ribbed(out, tier, link, 6, { top: 13.8, storeys: [[2.72, 4.2], [6.65, 8.3], [10.75, 12.25]] });
  deck(out, tier, [[HALL[2], FRONT], O[4], O[3], O[2], [24.85, 18.9], [-4.25, 18.3]], EAVES);
  wall(out, [24.85, 18.9], [-0.2, 18.9], EAVES, dusk, 13.6);
  deck(out, tier, [[13.6, 18.95], O[2], O[1], [14.4, -7.9]], 13.8);
  wall(out, O[1], O[0], 17.2, rear);
  const corner = [O[0], [26.9, -18.45], [17.5, -18.5], [17.5, -7.86]];
  rows(out, tier, wall(out, O[0], corner[1], 17.2, rear), 0.6, 10, [...three, [14, 15.8]]);
  wall(out, corner[1], corner[2], 17.2, rear, 11);
  wall(out, corner[2], corner[3], 17.2, rear, 13);
  wall(out, [17.5, -7.86], [25.2, -7.86], 17.2, rear, 13.6);
  deck(out, tier, corner, 17.2);
  // Small hipped annex behind the north corner.
  const [q, r] = [O[19], O[18]];
  wall(out, corner[1], q, 12, rear);
  rows(out, tier, wall(out, q, r, 12, rear), 0.6, 11.8, three.slice(0, 2));
  wall(out, r, O[17], 12, rear);
  const crest = [[20.65, 17.1, -18.45], [20.65, 17.1, -20.6]];
  slope(out, [[27.1, 12, -18.45], crest[0], crest[1], [27.1, 12, -24.5]]);
  slope(out, [[14.2, 12, -18.6], crest[0], crest[1], [14.2, 12, -24.6]]);
  slope(out, [[27.1, 12, -24.5], crest[1], [14.2, 12, -24.6]]);
  // Range behind the court, under a ridge parallel to it.
  rows(out, tier, wall(out, O[17], O[16], 14.6, rear), 0.6, 14.4, three);
  slope(out, [[-0.5, 14.6, -18.85], [17.5, 14.6, -18.85], [17.5, 17.6, -14.45], [-0.5, 17.6, -14.45]]);
  slope(out, [[-0.5, 14.5, -8.3], [17.5, 14.5, -8.3], [17.5, 17.6, -14.45], [-0.5, 17.6, -14.45]]);
  const cut = wallFace([-0.5, -18.7], [-0.5, -8.5]);
  panel(out, 'brick', cut, [[0, 14], [10.2, 14], [10.2, 14.5], [4.25, 17.6], [0, 14.6]], 0, rear);
  // Long wing of the old museum, steep roof.
  const [gx, gy, k] = [-11.7, 25.3, 0.932];
  const roofY = (x) => gy - k * Math.abs(x - gx);
  rows(out, tier, wall(out, O[10], O[9], roofY(-23), rear), 0.6, 23.2, [[1.6, 3.8], [6, 8.6], [10.6, 13]]);
  for (const x of [-23.4, 0.1])
    slope(out, [[x, roofY(x), -12.45], [x, roofY(x), 17.6], [gx, gy, 17.6], [gx, gy, -12.45]]);
  const end = wallFace([0, -12.45], [-23.1, -12.45]);
  panel(out, 'brick', end, [[0, 12.5], [23.1, 12.5], [23.1, roofY(-23.1)], [-gx, gy], [0, roofY(0)]], 0, rear);
  // West end in two lower steps.
  for (const [z0, z1, x0, x1, rx, y, s] of [
    [-25.5, -12.4, -22.9, -0.6, -10.75, 21.3, 0.6745],
    [-34.3, -25.5, -22.8, -0.55, -10.6, 18.3, 0.325],
  ]) {
    const h = (x) => y - s * Math.abs(x - rx);
    slope(out, [[x0 - 0.25, h(x0 - 0.25), z0], [x0 - 0.25, h(x0 - 0.25), z1], [rx, y, z1], [rx, y, z0]]);
    slope(out, [[x1 + 0.25, h(x1 + 0.25), z0], [x1 + 0.25, h(x1 + 0.25), z1], [rx, y, z1], [rx, y, z0]]);
    const last = z0 < -30;
    const A = wallFace(last ? O[15] : [x1, z0], last ? O[14] : [x0, z0]);
    const u = (x) => x1 - x;
    panel(out, 'brick', A, [[0, last ? BASE : 12], [A.length, last ? BASE : 12], [A.length, h(x0)], [u(rx), y], [0, h(x1)]], 0, rear);
    if (last) rows(out, tier, A, 0.8, A.length - 0.8, three);
    const S = wall(out, last ? O[14] : [x0, z0], last ? [x0, z1] : O[13], h(x0), rear);
    rows(out, tier, S, 0.6, S.length - 0.4, three);
    const T = wall(out, [x1, last ? z1 : -18.65], last ? O[15] : [x1, z0], h(x1), rear);
    rows(out, tier, T, 0.4, T.length - 0.6, three);
  }
  // Stair block on the south side.
  wall(out, O[13], O[12], 14.5, rear);
  rows(out, tier, wall(out, O[12], O[11], 14.5, rear), 1, 5, three);
  wall(out, O[11], O[10], 14.5, rear);
  deck(out, tier, [O[10], O[11], O[12], O[13]], 14.5);
  // Low piece between the old wing and the head building.
  const nook = [[-23, 11.5], [-32.7, 11.7], [-35.3, 14.5], [-23, 14.7]];
  rows(out, tier, wall(out, nook[0], nook[1], 13.8, rear), 0.6, 9.2, three);
  wall(out, nook[1], nook[2], 13.8, rear);
  deck(out, tier, nook, 13.8);
  // Court: four walls over a glazed ground floor roof.
  const [a, b, c, d] = court;
  rows(out, tier, wall(out, c, b, roofY(0), rear, 2), 0.8, 27, [[3.4, 5.4], [6.8, 9.2], [10.6, 12.8]]);
  ribbed(out, tier, wall(out, a, d, 13.8, dusk, 2), 6, { top: 13.8, storeys: [[4, 5.5], [7.2, 8.7], [10.75, 12.25]] });
  rows(out, tier, wall(out, d, c, EAVES, dusk, 2), 0.8, 13, [[3.4, 5.4], [6.8, 9.2], [10.6, 12.8], [14.3, 16]]);
  rows(out, tier, wall(out, b, a, 14.5, rear, 2), 0.8, 13, [[3.4, 5.4], [6.8, 9.2], [10.6, 12.8]]);
  cap(out, 'flat', court, 2.5, gravel);
  if (tier > 1) abox(out, 'glass', [4.5, 2.5, 0], [9.5, 3.2, 12], paneSea, { bottom: false });
}
function museum(out, tier) {
  entrance(out, tier);
  headBuilding(out, tier);
  wings(out, tier);
}
const level = (tier, options) =>
  layered(
    outward((out) => museum(out, tier), { grade: BASE, ...options }),
    { over: ['flat', 'tiles', 'brick', 'stone', 'concrete', 'metal', 'glass'], grade: BASE },
  );
export const buildSkyline = level(0, { maxTriangles: 1000, dropUnseen: true });
export const buildDistrict = level(1, { maxTriangles: 4000, dropUnseen: true });
export const buildStreet = level(2, { maxTriangles: 16000 });
export const buildCloseup = level(3, {});
