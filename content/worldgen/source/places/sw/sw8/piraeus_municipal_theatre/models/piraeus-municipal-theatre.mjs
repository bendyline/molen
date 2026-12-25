/**
 * Municipal Theatre of Piraeus. Plan from the mapped outline, elevations scaled from an open frontal photograph:
 * coursed podium, giant Corinthian pilasters over two storeys, a blue-grey frieze, a balustraded cornice, a four-column
 * marble portico with stairs, and a narrower attic block with its own row of windows and a tall pediment. +Z is the front.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.62 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const cream = rgb('ddd3bf');
const pale = rgb('e8dfce');
const blind = rgb('a89682');
const podium = rgb('ab9a87');
const blueGrey = rgb('78838c');
const tympanum = rgb('b9ad99');
const marble = rgb('dcd7cd');
const vein = rgb('c5c1ba');
const tiles = rgb('ab7759');
const flat = rgb('b9afa0');
const pane = rgb('3f4a4e');
const wood = rgb('7d6a55');
const dark = rgb('8c7f6e');
const leaf = rgb('cdc1aa');

// Heights above the plaza, from the frontal photograph: 34 px to the metre on the façade plane.
const FOOT = -0.6;
const Y = { floor: 2.1, capital: 11.65, architrave: 12.6, frieze: 13.35, cornice: 14.05, deck: 14.8, rail: 16.1 };
const HALF = 16.85;
const FRONT = 22.85;
const BACK = -23.25;

const face = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** One bay: a blind or glazed opening on each storey, framed by thin jambs, with a balustrade panel above the lower one. */
function bay(out, F, u, w, L, look) {
  const [low, high] = [[Y.floor + 0.75, Y.floor + 4.25], [Y.floor + 5.45, Y.floor + 9.0]];
  for (const [y0, y1] of [low, high]) {
    if (L === 0) {
      face(out, 'glass', F, u - w / 2, u + w / 2, y0, y1, 0.06, look);
      continue;
    }
    face(out, 'glass', F, u - w / 2, u + w / 2, y0, y1, 0.04, look);
    if (L < 2) continue;
    for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (w / 2 + 0.2) - 0.2, u + s * (w / 2 + 0.2) + 0.2, y0 - 0.2, y1 + 0.1, 0, 0.14, pale);
    fbox(out, 'trim', F, u - w / 2 - 0.5, u + w / 2 + 0.5, y1 + 0.1, y1 + 0.42, 0, 0.2, pale);
  }
  if (L === 0) return;
  fbox(out, 'trim', F, u - w / 2 - 0.4, u + w / 2 + 0.4, Y.floor + 4.75, Y.floor + 5.2, 0, 0.16, pale);
  if (L > 1) face(out, 'glass', F, u - w / 2, u + w / 2, high[0] - 0.02, high[0] + 0.5, 0.075, dark);
}

/** Giant pilaster with a base and a spreading leaf capital. */
function pilaster(out, F, u, w, L) {
  if (L === 0) return;
  const d = 0.26;
  if (L === 1) {
    fbox(out, 'trim', F, u - w / 2, u + w / 2, Y.floor, Y.architrave, 0, d, pale);
    return;
  }
  fbox(out, 'trim', F, u - w / 2 - 0.08, u + w / 2 + 0.08, Y.floor, Y.floor + 0.4, 0, d + 0.08, pale);
  fbox(out, 'trim', F, u - w / 2, u + w / 2, Y.floor + 0.4, Y.capital, 0, d, pale);
  // Capital: a flared bell under a thin abacus.
  const [a, b] = [w / 2 - 0.02, w / 2 + 0.2];
  const [y0, y1] = [Y.capital, Y.architrave - 0.14];
  quad4(out, 'trim', F.P(u - a, y0, d), F.P(u + a, y0, d), F.P(u + b, y1, d + 0.2), F.P(u - b, y1, d + 0.2), leaf);
  quad4(out, 'trim', F.P(u - a, y0, 0), F.P(u - a, y0, d), F.P(u - b, y1, d + 0.2), F.P(u - b, y1, 0), leaf);
  quad4(out, 'trim', F.P(u + a, y0, d), F.P(u + a, y0, 0), F.P(u + b, y1, 0), F.P(u + b, y1, d + 0.2), leaf);
  fbox(out, 'trim', F, u - b - 0.03, u + b + 0.03, y1, Y.architrave, 0, d + 0.24, pale, { bottom: true });
}

/** Balustrade between piers. */
function railing(out, F, u0, u1, L) {
  const w = u1 - u0;
  if (L < 2) {
    fbox(out, 'trim', F, u0, u1, Y.deck, Y.rail, -0.35, 0, pale);
    return;
  }
  const n = Math.max(1, Math.round(w / 3.7));
  for (let i = 0; i < n; i++) {
    const [a, b] = [u0 + (w * i) / n, u0 + (w * (i + 1)) / n];
    fbox(out, 'trim', F, a, a + 0.55, Y.deck, Y.rail, -0.45, 0.04, pale);
    fbox(out, 'trim', F, b - 0.55, b, Y.deck, Y.rail, -0.45, 0.04, pale);
    fbox(out, 'trim', F, a + 0.55, b - 0.55, Y.deck, Y.deck + 0.22, -0.4, 0, pale);
    fbox(out, 'trim', F, a + 0.55, b - 0.55, Y.rail - 0.22, Y.rail - 0.02, -0.42, 0.02, pale, { bottom: true });
    const m = Math.round((b - a - 1.1) / 0.38);
    for (let k = 0; k < m; k++) {
      const u = a + 0.55 + ((b - a - 1.1) * (k + 0.5)) / m;
      fbox(out, 'trim', F, u - 0.08, u + 0.08, Y.deck + 0.2, Y.rail - 0.2, -0.28, -0.12, pale);
    }
  }
}

function body(out, L) {
  const corners = [[-HALF, FRONT], [HALF, FRONT], [HALF, BACK], [-HALF, BACK]];
  corners.forEach((a, i) => {
    const F = wallFace(a, corners[(i + 1) % 4]);
    const n = F.length;
    fbox(out, 'base', F, -0.3, n + 0.3, FOOT, Y.floor - 0.18, -0.3, 0.3, podium);
    fbox(out, 'trim', F, -0.38, n + 0.38, Y.floor - 0.18, Y.floor, -0.3, 0.38, pale);
    face(out, 'wall', F, 0, n, Y.floor, Y.architrave, 0, cream);
    // Architrave, coloured frieze and projecting cornice.
    fbox(out, 'trim', F, -0.28, n + 0.28, Y.architrave, Y.frieze, 0, 0.28, pale, { bottom: L > 0 });
    face(out, 'wall', F, -0.2, n + 0.2, Y.frieze, Y.cornice, 0.2, blueGrey);
    if (L > 0) fbox(out, 'trim', F, -0.55, n + 0.55, Y.cornice, Y.cornice + 0.3, 0, 0.55, pale, { bottom: true });
    fbox(out, 'trim', F, -0.95, n + 0.95, Y.cornice + (L > 0 ? 0.3 : 0), Y.deck, 0, 0.95, pale, { bottom: true });
    if (i === 0) {
      // The front rail stops at the portico, which rises in front of it.
      railing(out, F, 0, 10.6, L);
      railing(out, F, n - 10.6, n, L);
    } else railing(out, F, 0, n, L);
  });
  abox(out, 'wall', [-HALF, Y.deck - 0.05, BACK], [HALF, Y.deck + 0.05, FRONT], flat, { bottom: false });
  // Front wings: a double pilaster at the corner and between the bays, a single one beside the portico.
  const front = wallFace(corners[0], corners[1]);
  for (const side of [-1, 1]) {
    for (const x of [16.2, 14.85, 11.7, 10.35, 6.75]) pilaster(out, front, HALF + side * x, 1.05, L);
    for (const x of [13.28, 8.55]) bay(out, front, HALF + side * x, 1.5, L, blind);
  }
  // Long sides: double corner pilasters, then ten even bays. The rear repeats the rhythm with seven.
  for (const [i, bays] of [[1, 10], [3, 10], [2, 7]]) {
    const F = wallFace(corners[i], corners[(i + 1) % 4]);
    const n = F.length;
    const inner = [2.7, n - 2.7];
    for (const u of [0.6, 1.95, n - 1.95, n - 0.6]) pilaster(out, F, u, 1.05, L);
    const step = (inner[1] - inner[0]) / bays;
    for (let k = 0; k < bays; k++) {
      bay(out, F, inner[0] + step * (k + 0.5), 1.45, L, k % 3 === 1 && i !== 2 ? pane : blind);
      if (k > 0) pilaster(out, F, inner[0] + step * k, 0.85, L);
    }
  }
}

function pedimentRoof(out, x, z0, z1, eave, peak, thick, front, slope, field, fieldSlot, L) {
  // Raking cornices and a recessed tympanum at each end that shows.
  const line = (z, dy = 0) => [[-x, eave + dy, z], [0, peak + dy, z], [x, eave + dy, z]];
  const [l, p, r] = line(z1);
  const [L0, P0, R0] = line(z0);
  quad4(out, slope, l, p, P0, L0, front);
  quad4(out, slope, p, r, R0, P0, front);
  for (const [z, dir] of [[z1, 1], [z0, -1]]) {
    const [a, b, c] = line(z);
    const [d, e, f] = [[-x + thick * 2.2, eave, z], [0, peak - thick * 1.25, z], [x - thick * 2.2, eave, z]];
    const inner = z - dir * 0.45;
    const put = (...q) => (dir > 0 ? quad4(out, fieldSlot, ...q, pale) : quad4(out, fieldSlot, ...q.toReversed(), pale));
    put(a, d, e, b);
    put(e, f, c, b);
    const t = [[d[0], eave, inner], [f[0], eave, inner], [0, e[1], inner]];
    if (dir > 0) tri(out, fieldSlot, ...t, field);
    else tri(out, fieldSlot, ...t.toReversed(), field);
    if (L > 0) {
      put(d, [d[0], eave, inner], [0, e[1], inner], e);
      put([0, e[1], inner], [f[0], eave, inner], f, e);
    }
  }
}

function attic(out, L) {
  const [x, z0, z1] = [10.6, -20.6, 17.2];
  const ring = [[-x, z1], [x, z1], [x, z0], [-x, z0]];
  ring.forEach((a, i) => {
    const F = wallFace(a, ring[(i + 1) % 4]);
    const n = F.length;
    face(out, 'wall', F, 0, n, Y.deck, 18.9, 0, cream);
    fbox(out, 'trim', F, -0.12, n + 0.12, 18.9, 19.35, 0, 0.12, pale);
    face(out, 'wall', F, -0.05, n + 0.05, 19.35, 19.95, 0.05, blueGrey);
    fbox(out, 'trim', F, -0.6, n + 0.6, 19.95, 20.5, 0, 0.6, pale, { bottom: true });
    if (L === 0) {
      if (i === 0) face(out, 'glass', F, 1.6, n - 1.6, 17, 18.3, 0.05, pane);
      return;
    }
    const bays = i % 2 ? 15 : 11;
    const step = (n - 1.2) / bays;
    for (let k = 0; k < bays; k++) {
      const u = 0.6 + step * (k + 0.5);
      face(out, 'glass', F, u - 0.42, u + 0.42, 16.9, 18.35, 0.05, pane);
      if (L > 1 && k > 0) for (const s of [-0.27, 0.27]) fbox(out, 'trim', F, 0.6 + step * k + s - 0.18, 0.6 + step * k + s + 0.18, 16.2, 18.9, 0, 0.14, pale);
    }
  });
  pedimentRoof(out, x + 0.75, z0 - 0.75, z1 + 0.75, 20.5, 23.7, 0.5, tiles, 'roof', tympanum, 'wall', L);
}

function portico(out, L) {
  const [half, zc, front] = [6.2, 25.3, 26.2];
  // Landing and stairs: a narrow upper flight between cheek blocks and a broad lower one.
  abox(out, 'marble', [-7.0, FOOT, FRONT], [7.0, Y.floor, 26.4], marble, { bottom: false });
  const upper = L === 0 ? 2 : 7;
  for (let i = 0; i < upper; i++) {
    const y = Y.floor - ((Y.floor - 0.72) * (i + 1)) / (upper + (L === 0 ? 0 : 0.4));
    abox(out, 'marble', [-6.0, FOOT, 26.35], [6.0, y, 26.4 + (2.45 * (i + 1)) / upper], i % 2 ? vein : marble, { bottom: false });
  }
  for (const s of [-1, 1]) abox(out, 'marble', [s > 0 ? 6 : -7.3, FOOT, 26.3], [s > 0 ? 7.3 : -6, 1.35, 28.4], marble, { bottom: false });
  const lower = L === 0 ? 1 : 4;
  for (let i = 0; i < lower; i++) {
    const y = 0.72 - (0.6 * i) / Math.max(1, lower);
    const g = 0.36 * i;
    abox(out, 'marble', [-8.6 - g, FOOT, 25.5], [8.6 + g, y, 29.3 + g], i % 2 ? marble : vein, { bottom: false });
  }
  // Four Corinthian columns with their pilasters on the wall.
  const n = [6, 10, 16][L];
  for (const x of [-5.45, -1.82, 1.82, 5.45]) {
    if (L === 0) {
      abox(out, 'marble', [x - 0.5, Y.floor, zc - 0.5], [x + 0.5, Y.architrave, zc + 0.5], marble, { bottom: false });
      continue;
    }
    const rows = [[Y.floor, 0.72, 0.72], [Y.floor + 0.22, 0.72, 0.72], [Y.floor + 0.45, 0.58, 0.58], [Y.floor + 5, 0.55, 0.55], [Y.capital - 0.05, 0.47, 0.47]];
    lathe(out, 'marble', [x, zc], rows, n, marble, { capTop: false });
    lathe(out, 'marble', [x, zc], [[Y.capital - 0.05, 0.48, 0.48], [Y.capital + 0.35, 0.6, 0.6], [Y.architrave - 0.16, 0.8, 0.8]], n, vein, { capTop: false });
    abox(out, 'marble', [x - 0.78, Y.architrave - 0.18, zc - 0.78], [x + 0.78, Y.architrave, zc + 0.78], marble);
  }
  const F = wallFace([-HALF, FRONT], [HALF, FRONT]);
  if (L > 0) for (const x of [-5.45, -1.82, 1.82, 5.45]) fbox(out, 'trim', F, HALF + x - 0.45, HALF + x + 0.45, Y.floor, Y.architrave, 0, 0.18, pale);
  // Three doors, each under a tall window.
  for (const x of [-3.63, 0, 3.63]) {
    const u = HALF + x;
    face(out, 'glass', F, u - 0.95, u + 0.95, Y.floor, Y.floor + 3.9, 0.06, L === 0 ? pane : wood);
    face(out, 'glass', F, u - 0.95, u + 0.95, Y.floor + 5.6, Y.floor + 8.5, 0.06, pane);
    if (L < 2) continue;
    for (const s of [-0.45, 0.45]) face(out, 'glass', F, u + s - 0.24, u + s + 0.24, Y.floor + 1.1, Y.floor + 2.9, 0.1, pane);
    face(out, 'glass', F, u - 0.85, u + 0.85, Y.floor + 3.25, Y.floor + 3.75, 0.1, pane);
    for (const s of [-1.13, 1.13]) fbox(out, 'marble', F, u + s - 0.18, u + s + 0.18, Y.floor, Y.floor + 4.1, 0, 0.2, vein);
    fbox(out, 'marble', F, u - 1.31, u + 1.31, Y.floor + 4.1, Y.floor + 4.5, 0, 0.26, marble);
    for (const s of [-0.32, 0.32]) face(out, 'trim', F, u + s - 0.05, u + s + 0.05, Y.floor + 5.6, Y.floor + 8.5, 0.1, wood);
    face(out, 'trim', F, u - 0.95, u + 0.95, Y.floor + 7.4, Y.floor + 7.52, 0.14, wood);
  }
  // Marble entablature with a slot of ceiling behind the columns, dentil course and pediment.
  abox(out, 'marble', [-half - 0.1, Y.architrave, FRONT], [half + 0.1, Y.cornice + 0.1, front], marble);
  if (L > 0) abox(out, 'marble', [-half - 0.35, Y.cornice + 0.1, FRONT], [half + 0.35, Y.cornice + 0.4, front + 0.25], vein);
  abox(out, 'marble', [-half - 0.75, Y.cornice + (L > 0 ? 0.4 : 0.1), FRONT], [half + 0.75, Y.deck, front + 0.65], marble);
  if (L > 1) for (let i = 0; i < 35; i++) abox(out, 'marble', [-6.45 + i * 0.374, Y.cornice + 0.16, front + 0.22], [-6.45 + i * 0.374 + 0.19, Y.cornice + 0.38, front + 0.4], marble);
  pedimentRoof(out, half + 0.75, 20.9, front + 0.65, Y.deck, 16.95, 0.38, marble, 'marble', vein, 'marble', L);
}

const make = (L) => layered((out) => {
  body(out, L);
  attic(out, L);
  portico(out, L);
});
export const buildSkyline = make(0);
export const buildDistrict = make(1);
export const buildMaster = make(2);
