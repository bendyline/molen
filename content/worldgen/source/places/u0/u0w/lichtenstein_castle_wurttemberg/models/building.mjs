/**
 * Lichtenstein Castle on the edge of the Swabian Alb (Carl Alexander Heideloff for Count Wilhelm of
 * Württemberg, 1840–42): the tufa castle with its stepped gables, ridge turret and corner oriel, the tall
 * white round keep, the walled forecourt with its drawbridge gate, all on a limestone crag over the Echaz
 * valley, and across the ditch the outer court: gatehouse, the long houses with their red roofs and round
 * tower, and the stepped-gabled Fürstenbau.
 *
 * Frame (footprint.json): +X runs southeast along the main house, +Z southwest to the ditch and the outer
 * court, so the valley lies toward -Z. Y = 0 is the court's level where the bridge begins (806 m); the
 * elevation data is smoothed across the crag, so the crag itself is part of the model and runs deep.
 * Plan from the mapped buildings; heights read from the photographs in reference-observations.json against
 * the mapped widths. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  rock: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 1 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const TUFA = rgb('c5bdad'),
  TUFA_DARK = rgb('aba393'),
  PALE = rgb('d6cfc0'),
  KEEP = rgb('eae6dc'),
  KEEP_BASE = rgb('e2dccf'),
  CREAM = rgb('d8c9a6'),
  BROWN = rgb('73625a'),
  RED = rgb('a85a43'),
  LEAD = rgb('7f9492'),
  DARK = rgb('3d4144'),
  GLASS = rgb('333b42'),
  DOOR = rgb('3f3129'),
  BRICK = rgb('a3543f'),
  WOOD = rgb('4d4036'),
  ROCK = [rgb('aaa7a2'), rgb('bab7b1'), rgb('918e89'), rgb('a19e98')],
  GREEN = rgb('5f6349');

const pick = (detail, ...v) => v[detail];
const noise = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A lancet: dark light, pale splay round it; `twin`/`triple` groups share one relieving sill. */
function lancet(out, F, u, y, w, h, detail, { n = 1, round = false, d } = {}) {
  const D = d ?? pick(detail, 0.12, 0.12, 0.09, 0.07);
  const step = w * 1.32;
  if (detail < 2 && n > 1) {
    const W = step * (n - 1) + w;
    flat(out, 'glass', F, u - W / 2, u + W / 2, y, y + h * 0.92, D, GLASS);
    return;
  }
  for (let i = 0; i < n; i++) {
    const c = u + (i - (n - 1) / 2) * step;
    const rise = round ? w / 2 : w * 0.85;
    const head = round ? roundArch(w / 2, pick(detail, 2, 2, 4, 8)) : pointedArch(w / 2, rise, pick(detail, 1, 1, 2, 4));
    const o = [[c - w / 2, y], ...head.map(([a, b]) => [c + a, y + h - rise + b]), [c + w / 2, y]];
    if (detail < 1) flat(out, 'glass', F, c - w / 2, c + w / 2, y, y + h * 0.9, D, GLASS);
    else fan(out, 'glass', o.slice().reverse().map(([a, b]) => F.P(a, b, D)), GLASS);
    if (detail < 2) continue;
    const e = 0.16;
    for (let j = 0; j + 1 < o.length; j++) {
      const push = ([a, b]) => [c + (a - c) * (1 + (2 * e) / w), y + (b - y) * (1 + e / h)];
      quad4(out, 'trim', F.P(...push(o[j]), D + 0.05), F.P(...o[j], D + 0.05), F.P(...o[j + 1], D + 0.05), F.P(...push(o[j + 1]), D + 0.05), PALE);
    }
  }
  if (detail > 1) {
    const W = step * (n - 1) + w + 0.5;
    if (detail === 3) fbox(out, 'trim', F, u - W / 2, u + W / 2, y - 0.22, y, 0, D + 0.16, PALE, { bottom: true });
    else flat(out, 'trim', F, u - W / 2, u + W / 2, y - 0.22, y, D + 0.05, PALE);
  }
}

/** A stepped gable wall standing on the plane of F, `n` steps a side, `t` thick. */
function stepGable(out, F, u, half, y, Y, n, detail, { slot = 'stone', color = TUFA, t = 0.7, d = 0.12, caps = true } = {}) {
  const rows = detail === 0 ? 2 : n;
  for (let i = 0; i < rows; i++) {
    const h = half * (1 - i / rows) + (i === rows - 1 ? 0 : 0);
    const a = y + ((Y - y) * i) / rows,
      b = y + ((Y - y) * (i + 1)) / rows;
    fbox(out, slot, F, u - h, u + h, i ? a : a - 0.4, b, -t, d, color, { bottom: true });
    if (caps && detail > 1) {
      const next = half * (1 - (i + 1) / rows);
      for (const s of [-1, 1]) {
        const p = i === rows - 1 ? [-h - 0.1, h + 0.1] : s < 0 ? [-h - 0.1, -next + 0.02] : [next - 0.02, h + 0.1];
        if (i === rows - 1 && s > 0) continue;
        fbox(out, 'trim', F, u + p[0], u + p[1], b, b + 0.2, -t - 0.1, d + 0.1, PALE, { bottom: true });
      }
    }
  }
}

/** Gable roof between two walls; F.along is the ridge, `half` across, no overhang at the ends. */
function saddle(out, F, u0, u1, mid, half, y, Y, color, over = 0.35, slot = 'roof', far = false) {
  const e = (over * (Y - y)) / half;
  const lo = half + over;
  const near = u1 - u0 > 0 && !far;
  quad4(out, slot, F.P(u0, y - e, mid + lo), F.P(u1, y - e, mid + lo), F.P(u1, Y, mid), F.P(u0, Y, mid), color);
  quad4(out, slot, F.P(u1, y - e, mid - lo), F.P(u0, y - e, mid - lo), F.P(u0, Y, mid), F.P(u1, Y, mid), color);
  if (near) quad4(out, slot, F.P(u1, y - e - 0.08, mid + lo), F.P(u0, y - e - 0.08, mid + lo), F.P(u0, y - 0.1, mid + half - 0.1), F.P(u1, y - 0.1, mid + half - 0.1), color);
  if (near) quad4(out, slot, F.P(u0, y - e - 0.08, mid - lo), F.P(u1, y - e - 0.08, mid - lo), F.P(u1, y - 0.1, mid - half + 0.1), F.P(u0, y - 0.1, mid - half + 0.1), color);
  for (const [u, s] of near ? [[u0, -1], [u1, 1]] : []) {
    const q = [F.P(u, y - e, mid + lo), F.P(u, Y, mid), F.P(u, y - e, mid - lo)];
    tri(out, slot, ...(s < 0 ? q : q.reverse()), color);
  }
}

/** Merlons along a wall top from a to b at height y. */
function crenels(out, F, u0, u1, y, detail, { color = TUFA, slot = 'stone', h = 0.75, t = 0.5, w = 0.9, d = 0 } = {}) {
  if (detail < 1) return;
  const n = Math.max(2, Math.round((u1 - u0) / (w * (detail === 1 ? 3.4 : 1.9))));
  const s = (u1 - u0) / n;
  for (let i = 0; i <= n; i++) {
    const c = u0 + s * i;
    fbox(out, slot, F, Math.max(u0, c - w / 2), Math.min(u1, c + w / 2), y, y + h, d - t, d, color);
  }
}

/** A round turret on a corbelled foot with a conical cap. */
function turret(out, [x, z], r, y0, y1, top, detail, { color = TUFA, cap = BROWN, slot = 'stone', foot = 1.8, windows = true, capSlot = 'roof' } = {}) {
  const n = pick(detail, 4, 6, 8, 14);
  if (detail === 0) return lathe(out, capSlot, [x, z], [[y0 - foot, 0, 0], [y1, r * 1.1, r * 1.1], [top, 0, 0]], n, cap);
  lathe(out, slot, [x, z], [[y0 - foot, 0.12, 0.12], [y0, r, r], [y1, r, r]], n, color);
  lathe(out, capSlot, [x, z], [[y1 - 0.05, r * 1.22, r * 1.22], [y1 + (top - y1) * 0.45, r * 0.55, r * 0.55], [top, 0, 0]], n, cap, { capBottom: true });
  if (detail > 1 && windows)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const F = facade([x + r * Math.cos(a) * 0.98, z + r * Math.sin(a) * 0.98], [-Math.sin(a), Math.cos(a)].map((v) => -v));
      const G = F.normal[0] * Math.cos(a) + F.normal[1] * Math.sin(a) > 0 ? F : facade(F.origin, [Math.sin(a), -Math.cos(a)].map((v) => -v));
      flat(out, 'glass', G, -0.22, 0.22, y0 + 0.5, y1 - 0.35, 0.08, GLASS);
    }
}

// ------------------------------------------------------------------------------------- the crag

const FLOOR = 1.6; // threshold of the gate and foot of the walls
const CRAG = [
  // x, z at the top; how far the foot runs out
  [-10.4, 0.8, 5],
  [-11.4, -4.6, 9],
  [-11, -11, 12],
  [-5, -12.2, 12],
  [1.5, -12, 11],
  [7.6, -12.3, 11],
  [12.6, -11.6, 11],
  [16.4, -8.4, 10],
  [21, -5.8, 9],
  [21.4, -1.6, 6],
  [19.4, 2.6, 3.4],
  // Behind the forecourt wall and the keep: their masonry stands free down to the grass on this side.
  [17, 3.4, 0.8],
  [12, 3.6, 0.6],
  [6, 3.2, 0.6],
  [1.8, 2.2, 0.6],
  [-2.4, 1.6, 1.6],
  [-5.6, 1.6, 3.4],
];

function crag(out, detail) {
  const c = [3.5, -2.4];
  const rings = pick(detail, 2, 3, 5, 8),
    split = pick(detail, 1, 1, 2, 4);
  const top = [];
  for (let i = 0; i < CRAG.length; i++) {
    const a = CRAG[i],
      b = CRAG[(i + 1) % CRAG.length];
    if (detail === 0 && i % 2) continue;
    for (let j = 0; j < split; j++) top.push(a.map((v, k) => v + ((b[k] - v) * j) / split));
  }
  const at = (i, r) => {
    const [x, z, run] = top[(i + top.length) % top.length];
    const t = r / rings;
    const k = (i + top.length) % top.length;
    const L = Math.hypot(x - c[0], z - c[1]);
    const rough = r && detail ? (noise(k * 3.3 + r * 17.7) - 0.5) * pick(detail, 0, 1.4, 1.8, 1.9) : 0;
    // Steep faces with ledges: most of the run is in the lower half.
    const out_ = run * (0.18 * t + 0.82 * t * t) + rough;
    const y = FLOOR + 0.05 - t * 34 + (r && r < rings ? (noise(k * 5.1 + r) - 0.5) * 2.2 : 0);
    return [x + ((x - c[0]) / L) * out_, r ? y : FLOOR + 0.05, z + ((z - c[1]) / L) * out_];
  };
  for (let r = 0; r < rings; r++)
    for (let i = 0; i < top.length; i++) {
      const a = at(i, r),
        b = at(i + 1, r),
        p = at(i, r + 1),
        q = at(i + 1, r + 1);
      const color = noise(i * 7 + r * 13) > 0.93 && detail > 1 ? GREEN : ROCK[Math.floor(noise(i * 1.9 + r * 5.3) * 4)];
      if ((i + r) % 2) {
        tri(out, 'rock', p, a, q, color);
        tri(out, 'rock', a, b, q, color);
      } else {
        tri(out, 'rock', p, a, b, color);
        tri(out, 'rock', p, b, q, color);
      }
    }
  for (let i = 0; i < top.length; i++) tri(out, 'rock', at(i + 1, 0), at(i, 0), [c[0], FLOOR + 0.05, c[1]], GREEN);
}

// ------------------------------------------------------------------------------------- main house

const X0 = -9.5,
  X1 = 2.8,
  X2 = 11.4,
  Z0 = -10.2,
  Z1 = -0.3,
  MID = (Z0 + Z1) / 2,
  HALF = (Z1 - Z0) / 2;

function mainHouse(out, detail) {
  const eaveW = 15.4,
    ridgeW = 21.6,
    eaveE = 13.6,
    ridgeE = 20.4;
  const box = (x0, x1, Y) => abox(out, 'stone', [x0, -3, Z0], [x1, Y, Z1], TUFA, { bottom: false });
  box(X0, X1, eaveW);
  box(X1, X2, eaveE);
  const A = facade([0, MID], [1, 0]);
  saddle(out, A, X0 + 0.5, X1 - 0.4, 0, HALF, eaveW, ridgeW, BROWN, detail ? 0.35 : 0.05, 'roof', detail === 0);
  saddle(out, A, X1 - 0.1, X2 - 0.5, 0, HALF, eaveE, ridgeE - 0.8, BROWN, detail ? 0.35 : 0.05, 'roof', detail === 0);
  const NW = facade([X0, MID], [0, 1]),
    SE = facade([X2, MID], [0, -1]),
    MIDE = facade([X1, MID], [0, -1]),
    NE = facade([0, Z0], [-1, 0]),
    SW = facade([0, Z1], [1, 0]);
  stepGable(out, NW, 0, HALF + 0.15, eaveW, ridgeW + 1, 6, detail);
  stepGable(out, SE, 0, HALF + 0.15, eaveE, ridgeE + 0.6, 6, detail);
  stepGable(out, MIDE, 0, HALF + 0.1, eaveW - 0.4, ridgeW + 0.8, 6, detail, { t: 0.6, d: 0.05 });
  // Southeast front: arched light, three groups of lancets, a triple light, the round window under red brick.
  lancet(out, SE, 0.4, 4.4, 1.9, 1.5, detail, { round: true });
  for (const u of [-3, 0, 3]) lancet(out, SE, u, 8.4, 0.62, 2.1, detail, { n: u ? 2 : 3 });
  lancet(out, SE, 0.1, 12.2, 0.72, 2.5, detail, { n: 3, d: pick(detail, 0.24, 0.24, 0.2, 0.18) });
  if (detail > 0) {
    disc(out, SE, 0, 17, 0.55, detail);
    redArch(out, SE, 0, 17, 0.95, detail);
  }
  // Northwest front: oriel over the abyss with its open gallery, windows either side.
  lancet(out, NW, 0, 9.4, 0.62, 2.2, detail, { n: 2 });
  for (const u of [-3.3, 3.3]) {
    lancet(out, NW, u, 9.4, 0.7, 2.1, detail);
    lancet(out, NW, u, 5, 0.7, 1.9, detail);
  }
  lancet(out, NW, 0, 14.6, 0.7, 2.4, detail, { n: 3, d: pick(detail, 0.24, 0.24, 0.2, 0.18) });
  if (detail > 0) {
    disc(out, NW, 0, 18.6, 0.6, detail);
    const o = [NW.P(-1.7, 0, 0), NW.P(-1.1, 0, 1.5), NW.P(1.1, 0, 1.5), NW.P(1.7, 0, 0)].map((p) => [p[0], p[2]]);
    for (let i = 0; i < 3; i++) {
      const F = wallFace(o[i], o[i + 1]);
      flat(out, 'stone', F, 0, F.length, 4.6, 12.6, 0, PALE);
      quad4(out, 'trim', F.P(F.length, 4.6, 0), F.P(0, 4.6, 0), [X0, 2.4, MID], [X0 + 0.01, 2.4, MID + 0.02], TUFA_DARK);
      lancet(out, F, F.length / 2, 8.6, 0.55, 2.4, detail, { n: i === 1 ? 2 : 1 });
      lancet(out, F, F.length / 2, 5.2, 0.5, 1.8, detail, { n: i === 1 ? 2 : 1 });
      fbox(out, 'trim', F, -0.1, F.length + 0.1, 12.5, 12.8, -0.4, 0.2, PALE, { bottom: true });
      crenels(out, F, 0, F.length, 12.8, detail, { color: PALE, slot: 'trim', h: 0.7, t: 0.3, w: 0.5, d: 0.1 });
    }
    fan(out, 'trim', [o[3], o[2], o[1], o[0]].reverse().map(([x, z]) => [x, 12.7, z]).reverse(), PALE);
  }
  // Valley side, bay by bay.
  for (const [x, ys] of [
    [-7.6, [3.6, 8.2, 12]],
    [-4.6, [3.6, 8.2, 12]],
    [-1.4, [3.6, 8.2, 12]],
    [1.4, [8.2, 12]],
    [4.6, [4.4, 8.4]],
    [7.8, [4.4, 8.4]],
  ])
    for (const y of ys) lancet(out, NE, -x, y, 0.66, 2, detail, { n: 2 });
  if (detail > 0) {
    // Stepped dormer over the valley.
    const D = facade([0, Z0 - 0.02], [-1, 0]);
    abox(out, 'stone', [-6.4, eaveW - 0.5, Z0 - 0.02], [-3, 17.3, Z0 + 4], TUFA, { bottom: true });
    stepGable(out, D, 4.7, 1.8, 17.3, 19.6, 3, Math.min(detail, 2), { t: 0.5, d: 0.06 });
    lancet(out, D, 4.7, 15.4, 0.55, 1.6, detail, { n: 2 });
    saddle(out, facade([-4.7, 0], [0, 1]), Z0 + 0.4, Z0 + 4.6, 0, 1.7, 17.2, 18.9, BROWN, 0.1);
  }
  // Ditch side: only what the keep leaves free.
  for (const [x, y] of [[-7.2, 8.4], [-4.2, 8.4], [-7.2, 12], [-4.2, 12], [-5.6, 4.6]]) lancet(out, SW, x, y, 0.62, 2, detail, { n: 2 });
  for (const [x, y] of [[8.4, 8.4], [8.4, 4.6]]) lancet(out, SW, x, y, 0.62, 2, detail, { n: 2 });
  // Corner oriel at the east corner.
  turret(out, [X2 - 0.1, Z0 + 0.1], 1.15, 10.2, 13.8, 17.8, detail, { foot: 2.4, cap: DARK });
  // Ridge turret: open timber lantern under a needle.
  if (detail > 0) {
    const c = [6.2, MID];
    lathe(out, 'wood', c, [[ridgeE - 2.4, 0.75, 0.75], [ridgeE - 0.4, 0.6, 0.6]], pick(detail, 4, 4, 6, 8), DARK);
    if (detail > 1)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        beam(out, 'wood', [c[0] + 0.52 * Math.cos(a), ridgeE - 0.5, c[1] + 0.52 * Math.sin(a)], [c[0] + 0.52 * Math.cos(a), ridgeE + 1.5, c[1] + 0.52 * Math.sin(a)], 0.14, 0.14, DARK);
      }
    else lathe(out, 'wood', c, [[ridgeE - 0.5, 0.5, 0.5], [ridgeE + 1.5, 0.5, 0.5]], 4, GLASS);
    lathe(out, 'wood', c, [[ridgeE + 1.4, 0.85, 0.85], [ridgeE + 2.3, 0.42, 0.42], [ridgeE + 6.2, 0, 0]], pick(detail, 4, 4, 6, 8), DARK, { capBottom: true });
  } else lathe(out, 'wood', [6.2, MID], [[ridgeE - 1, 0.7, 0.7], [ridgeE + 6.2, 0, 0]], 4, DARK);
  if (detail > 1) {
    // Finial knights on the gables, chimneys.
    for (const x of [X2 - 0.25, X0 + 0.25]) lathe(out, 'trim', [x, MID], [[x > 0 ? 21 : 22.6, 0.22, 0.22], [x > 0 ? 22.4 : 24, 0.16, 0.16], [x > 0 ? 22.9 : 24.5, 0, 0]], 6, rgb('a88d4c'));
    abox(out, 'white', [-3.4, 18, MID + 1.6], [-2.6, 22.4, MID + 2.5], PALE, { bottom: false });
    abox(out, 'white', [-0.2, 18, MID + 1.6], [0.6, 22.6, MID + 2.5], PALE, { bottom: false });
  }
}

function disc(out, F, u, y, r, detail) {
  const n = pick(detail, 6, 6, 10, 16);
  const at = (i, k, d) => {
    const a = (i / n) * Math.PI * 2;
    return F.P(u + r * k * Math.cos(a), y + r * k * Math.sin(a), d);
  };
  const d = pick(detail, 0.24, 0.26, 0.2, 0.18);
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at(i, 1, d)), GLASS);
  if (detail > 1) for (let i = 0; i < n; i++) quad4(out, 'trim', at(i, 1, d + 0.05), at(i, 1.3, d + 0.05), at(i + 1, 1.3, d + 0.05), at(i + 1, 1, d + 0.05), PALE);
}

/** The red-brick relieving arch over an opening. */
function redArch(out, F, u, y, r, detail, d = 0.2) {
  if (detail < 2) return;
  const p = roundArch(r, detail === 3 ? 10 : 5),
    q = roundArch(r + 0.28, detail === 3 ? 10 : 5);
  for (let i = 0; i + 1 < p.length; i++)
    quad4(out, 'trim', F.P(u + q[i][0], y + q[i][1], d), F.P(u + p[i][0], y + p[i][1], d), F.P(u + p[i + 1][0], y + p[i + 1][1], d), F.P(u + q[i + 1][0], y + q[i + 1][1], d), BRICK);
}

// ------------------------------------------------------------------------------------- the keep

function keep(out, detail) {
  const c = [1.85, 2.2],
    n = pick(detail, 8, 14, 24, 40),
    top = 36;
  // Eight-sided foot, a round drum over the first ledge, the shaft over the second.
  lathe(out, 'white', c, [[-14, 5.7, 5.7], [0, 5.1, 5.1], [0.5, 4.75, 4.75]], pick(detail, 6, 8, 8, 8), KEEP_BASE, { rotation: Math.PI / 8 });
  lathe(out, 'white', c, [[0.1, 4.66, 4.66], [7, 4.5, 4.5], [7.45, 4.02, 4.02]], n, KEEP);
  lathe(out, 'white', c, [[7.2, 4.0, 4.0], [top - 3.4, 3.72, 3.72]], n, KEEP);
  // Corbel table on little arches, then the battlements round an open platform.
  lathe(out, 'white', c, [[top - 3.45, 3.72, 3.72], [top - 2.6, 4.12, 4.12], [top - 0.4, 4.12, 4.12]], n, KEEP, { capTop: false });
  lathe(out, 'white', c, [[top - 1.4, 0, 0], [top - 1.38, 3.7, 3.7]], n, KEEP_BASE, { capTop: true });
  const F = (a, r) => {
    const p = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    const G = facade(p, [-Math.sin(a), Math.cos(a)]);
    return G.normal[0] * Math.cos(a) + G.normal[1] * Math.sin(a) > 0 ? G : facade(p, [Math.sin(a), -Math.cos(a)]);
  };
  const arcs = pick(detail, 0, 8, 16, 20);
  for (let i = 0; i < arcs; i++) {
    const a = ((i + 0.5) / arcs) * Math.PI * 2,
      G = F(a, detail === 1 ? 4.05 : 4.1);
    const w = (Math.PI * 4.1) / arcs;
    if (detail > 1) {
      const head = pointedArch(w * 0.62, w * 0.9, detail === 3 ? 3 : 1);
      fan(out, 'trim', [[w * 0.62, top - 3], ...head.slice().reverse().map(([u, y]) => [u, top - 2.5 + y]), [-w * 0.62, top - 3]].reverse().map(([u, y]) => G.P(u, y, 0.07)).reverse(), rgb('b9b3a4'));
    }
  }
  const m = pick(detail, 0, 9, 14, 14);
  for (let i = 0; i < m; i++) {
    const G = F((i / m) * Math.PI * 2, 4.12),
      w = (Math.PI * 4.1 * 0.62) / m;
    fbox(out, 'white', G, -w, w, top - 0.5, top + 0.75, -0.45, 0.02, KEEP);
  }
  if (detail === 0) lathe(out, 'white', c, [[top - 0.5, 4.1, 4.1], [top + 0.6, 4.1, 4.1]], n, KEEP);
  else {
    // Inside of the parapet.
    for (let i = 0; i < n; i++) {
      const p = (k, r, y) => [c[0] + r * Math.cos((k / n) * Math.PI * 2), y, c[1] + r * Math.sin((k / n) * Math.PI * 2)];
      quad4(out, 'white', p(i, 3.66, top - 1.4), p(i + 1, 3.66, top - 1.4), p(i + 1, 3.66, top - 0.4), p(i, 3.66, top - 0.4), KEEP_BASE);
      quad4(out, 'white', p(i, 3.66, top - 0.4), p(i + 1, 3.66, top - 0.4), p(i + 1, 4.12, top - 0.4), p(i, 4.12, top - 0.4), KEEP);
    }
    lathe(out, 'white', c, [[top - 1.4, 1.1, 1.1], [top + 0.5, 1.1, 1.1], [top + 1.1, 0, 0]], pick(detail, 4, 6, 8, 12), rgb('8f8a80'));
  }
  // Lights winding up the shaft, a twin light under red brick toward the court.
  const S = Math.PI / 2;
  for (const [a, y, w, h, k] of [
    [S - 0.35, 8.3, 0.7, 1.9, 1],
    [S - 0.35, 11.8, 0.7, 1.9, 1],
    [S - 0.35, 15.4, 0.7, 1.9, 1],
    [S - 0.35, 21, 0.66, 2.3, 2],
    [S - 0.9, 26.6, 0.6, 1.7, 1],
    [S + 0.25, 26.6, 0.6, 1.7, 1],
    ...(detail ? [
    [S + 1.2, 23.4, 0.6, 1.8, 1],
    [S + 1.2, 13, 0.6, 1.8, 1],
    [-S + 0.7, 26.6, 0.6, 1.7, 1],
    [-S - 0.7, 24.4, 0.6, 1.7, 1],
    [S - 0.35, 30.2, 0.55, 1.5, 1],
    [S + 0.8, 30.2, 0.55, 1.5, 1],
    [-S, 30.2, 0.55, 1.5, 1],
    [S - 1.5, 30.2, 0.55, 1.5, 1],
    ] : []),
  ]) {
    const G = F(a, 4.05 - ((y - 2) / 30.6) * 0.33 + (k > 1 ? 0.02 : 0.02));
    lancet(out, G, 0, y, w, h, detail, { n: k, d: pick(detail, 0.14, 0.14, 0.11, 0.09) });
    if (k > 1) redArch(out, G, 0, y + 1.5, 1.1, detail, 0.13);
  }
  beam(out, 'wood', [c[0], top + 0.9, c[1]], [c[0], top + 9, c[1]], 0.14, 0.14, rgb('8d8f90'));
}

// ------------------------------------------------------------------------------------- forecourt and bridge

function forecourt(out, detail) {
  const wall = [
    [4.4, 5.6],
    [15.7, 6.1],
    [16.9, 4.9],
    [19.7, -3.3],
    [18.2, -4.9],
    [15.1, -5],
    [11.4, -9.1],
  ];
  const tops = [5.2, 5.6, 5.6, 5.6, 5, 4.6];
  for (let i = 0; i + 1 < wall.length; i++) {
    const F = wallFace(wall[i], wall[i + 1]);
    fbox(out, 'stone', F, -0.1, F.length + 0.1, i < 3 ? -13 : -8, tops[i], -1.2, 0, TUFA_DARK);
    crenels(out, F, 0.2, F.length - 0.2, tops[i], detail, { color: TUFA_DARK, t: 0.6 });
    if (detail > 1 && F.length > 4)
      for (const t of [0.2, 0.55]) flat(out, 'glass', F, F.length * t - 0.12, F.length * t + 0.12, 2.6, 4, 0.08, GLASS);
  }
  // Paved yard.
  fan(out, 'trim', [...wall, [10.8, -9]].map(([x, z]) => [x, FLOOR + 0.35, z]).reverse().reverse(), rgb('a59c88'));
  // Round corner bastion at the south, and the little turret beside the house.
  lathe(out, 'stone', [17.2, 3.2], [[-14, 3.2, 3.2], [5.6, 2.6, 2.6]], pick(detail, 6, 8, 14, 22), TUFA_DARK);
  if (detail > 1)
    for (let i = 0; i < 11; i++) {
      const a = -0.9 + (i * 2.9) / 10;
      abox(out, 'stone', [17.2 + 2.3 * Math.cos(a) - 0.28, 5.6, 3.2 + 2.3 * Math.sin(a) - 0.28], [17.2 + 2.3 * Math.cos(a) + 0.28, 6.3, 3.2 + 2.3 * Math.sin(a) + 0.28], TUFA_DARK, { bottom: false });
    }
  lathe(out, 'stone', [12.4, -7.2], [[-6, 1.5, 1.5], [6.6, 1.5, 1.5], [6.7, 1.75, 1.75], [7.6, 1.75, 1.75]], pick(detail, 6, 8, 12, 16), TUFA);
  // Gate block between two capped turrets, the pointed gate and the drawbridge beams.
  const G = wallFace([9.8, 6.15], [14.9, 6.35]);
  const w = G.length;
  fbox(out, 'stone', G, 0, w, -13, 7.6, -2, 0.3, TUFA);
  crenels(out, G, 0.2, w - 0.2, 7.6, detail, { color: TUFA, d: 0.35, t: 0.6 });
  const m = w / 2;
  if (detail > 0) {
    const o = [[m - 1.5, FLOOR], ...pointedArch(1.5, 1.8, pick(detail, 1, 2, 4, 6)).map(([a, y]) => [m + a, FLOOR + 1.9 + y]), [m + 1.5, FLOOR]];
    fan(out, 'wood', o.slice().reverse().map(([a, y]) => G.P(a, y, 0.38)), DOOR);
    if (detail > 1)
      for (let i = 0; i + 1 < o.length; i++) {
        const p = ([a, y]) => [m + (a - m) * 1.2, FLOOR + (y - FLOOR) * 1.1];
        quad4(out, 'trim', G.P(...p(o[i]), 0.42), G.P(...o[i], 0.42), G.P(...o[i + 1], 0.42), G.P(...p(o[i + 1]), 0.42), PALE);
      }
    for (const s of [0.1, w - 0.1]) {
      const [x, , z] = G.P(s, 0, 0.35);
      turret(out, [x, z], 0.62, 5.4, 8, 10.6, detail, { foot: 1.6, cap: TUFA_DARK, windows: false, capSlot: 'stone' });
    }
    if (detail > 1) {
      flat(out, 'trim', G, m - 0.6, m + 0.6, 5.9, 7.2, 0.4, PALE);
      for (const s of [m - 1.2, m + 1.2]) beam(out, 'wood', G.P(s, 7.1, 0), G.P(s, 7.1, 3.4), 0.26, 0.3, WOOD);
      for (const s of [m - 1.2, m + 1.2]) beam(out, 'wood', G.P(s, 7, 3.3), G.P(s, FLOOR + 1, 3.3), 0.07, 0.07, DARK);
    }
  }
  bridge(out, detail, G, m);
}

function bridge(out, detail, G, m) {
  const a = G.P(m, FLOOR, 0.35),
    b = [a[0] + 9.6, -0.55, a[2] + 8.6];
  const B = facade([a[0], a[2]], [b[0] - a[0], b[2] - a[2]]),
    L = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const y = (u) => FLOOR + ((b[1] - FLOOR) * u) / L;
  const h = 1.15;
  const P = (u, dy, d) => B.P(u, y(u) + dy, d);
  // Deck: top, underside and both edges.
  const u0 = -0.8;
  quad4(out, 'wood', P(u0, 0, h), P(L, 0, h), P(L, 0, -h), P(u0, 0, -h), rgb('8d8272'));
  quad4(out, 'wood', P(u0, -0.55, -h), P(L, -0.55, -h), P(L, -0.55, h), P(u0, -0.55, h), WOOD);
  quad4(out, 'wood', P(u0, -0.55, h), P(L, -0.55, h), P(L, 0, h), P(u0, 0, h), WOOD);
  quad4(out, 'wood', P(L, -0.55, -h), P(u0, -0.55, -h), P(u0, 0, -h), P(L, 0, -h), WOOD);
  for (const s of [-1, 1]) {
    if (detail === 0) continue;
    for (const r of detail > 1 ? [0.55, 1.1] : [1.1]) beam(out, 'wood', P(0.4, r, s * h * 0.94), P(L, r, s * h * 0.94), 0.12, 0.14, WOOD);
    const n = pick(detail, 0, 4, 7, 9);
    for (let i = 0; i <= n; i++) {
      const u = 0.4 + ((L - 0.4) * i) / n;
      beam(out, 'wood', P(u, -0.2, s * h * 0.94), P(u, 1.15, s * h * 0.94), 0.13, 0.13, WOOD);
      if (detail === 3 && i < 3) {
        const v = 0.4 + ((L - 0.4) * (i + 1)) / n;
        beam(out, 'wood', P(u, 0.05, s * h * 0.94), P(v, 1.05, s * h * 0.94), 0.09, 0.09, WOOD);
        beam(out, 'wood', P(u, 1.05, s * h * 0.94), P(v, 0.05, s * h * 0.94), 0.09, 0.09, WOOD);
      }
    }
    if (detail > 1) {
      beam(out, 'wood', P(L * 0.42, -2.6, s * 0.7), P(L * 0.2, -0.5, s * 0.7), 0.24, 0.24, WOOD);
      beam(out, 'wood', P(L * 0.5, -2.6, s * 0.7), P(L * 0.74, -0.5, s * 0.7), 0.24, 0.24, WOOD);
    }
  }
  fbox(out, 'stone', B, L * 0.41, L * 0.52, -14, y(L * 0.46) - 0.35, -1, 1, TUFA);
  fbox(out, 'stone', B, L - 0.3, L + 1.6, -7, b[1] + 0.02, -1.7, 1.7, TUFA_DARK);
}

// ------------------------------------------------------------------------------------- outer court

const COURT = 4;
/** A house in a local frame: u along the ridge from u0 to u1, d0..d1 across. */
function house(out, F, u0, u1, d0, d1, eave, ridge, detail, { roof = BROWN, color = CREAM, slot = 'white', ends = [null, null], over = 0.4, base = -3 } = {}) {
  fbox(out, slot, F, u0, u1, base, eave, d0, d1, color);
  const mid = (d0 + d1) / 2,
    half = (d1 - d0) / 2;
  saddle(out, F, u0 + (ends[0] ? 0.4 : -0.3), u1 - (ends[1] ? 0.4 : -0.3), mid, half, eave, ridge, roof, detail ? over : 0.05, 'roof', detail === 0);
  for (const [i, u] of [u0, u1].entries()) {
    const E = i ? facade(pt(F, u, mid), [-F.normal[0], -F.normal[1]]) : facade(pt(F, u, mid), F.normal);
    if (ends[i] === 'step') stepGable(out, E, 0, half + 0.1, eave, ridge + 0.8, 6, detail, { slot, color });
    else tri(out, slot, E.P(-half, eave, 0), E.P(half, eave, 0), E.P(0, ridge - 0.05, 0), color);
  }
}
const pt = (F, u, d) => {
  const p = F.P(u, 0, d);
  return [p[0], p[2]];
};
/** Rows of plain windows on one side of a house. */
function rows(out, F, u0, u1, n, ys, w, h, detail, lancets = false) {
  if (detail === 0) return;
  for (const y of ys)
    for (let i = 0; i < n; i++) {
      const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
      if (lancets) lancet(out, F, u, y, w, h, detail);
      else {
        flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, pick(detail, 0.12, 0.12, 0.11, 0.09), GLASS);
        if (detail > 1) flat(out, 'trim', F, u - w / 2 - 0.16, u + w / 2 + 0.16, y - 0.16, y + h + 0.16, 0.05, PALE);
        if (detail === 3) flat(out, 'trim', F, u - 0.05, u + 0.05, y, y + h, 0.14, PALE);
      }
    }
}

function outer(out, detail) {
  // North range: u runs northwest from (5.9, 40.1); d is negative toward the ditch.
  const N = facade([5.9, 40.1], [-0.842, 0.54]);
  const sgn = N.normal[0] * -0.54 + N.normal[1] * -0.842 > 0 ? 1 : -1;
  const D = (a, b) => (sgn > 0 ? [a, b] : [-b, -a]);
  const [a0, a1] = D(0, 6.9),
    [b0, b1] = D(6.9, 14.2),
    [c0, c1] = D(5.3, 16.8);
  house(out, N, 0, 22.2, a0, a1, COURT + 6.2, COURT + 10.6, detail);
  house(out, N, 9.7, 21.5, b0, b1, COURT + 6.6, COURT + 10.4, detail, { roof: RED });
  // Cross house with its gable to the valley and one to the gate.
  const C = facade(pt(N, 26, (c0 + c1) / 2), [N.normal[0], N.normal[1]]);
  house(out, C, -5.75, 5.75, -5, 5, COURT + 7.4, COURT + 12, detail, { roof: RED, slot: 'stone', color: PALE });
  const court = facade(pt(N, 0, sgn > 0 ? a0 : a1), sgn > 0 ? [0.842, -0.54] : [-0.842, 0.54]);
  const ditch = facade(pt(N, 0, sgn > 0 ? a1 : a0), sgn > 0 ? [-0.842, 0.54] : [0.842, -0.54]);
  const k = sgn > 0 ? 1 : -1;
  const span = (F, p, q, ...r) => rows(out, F, Math.min(p, q), Math.max(p, q), ...r);
  span(court, -k * 1, -k * 21.5, 9, [COURT + 1.2, COURT + 4], 0.9, 1.5, detail);
  span(ditch, k * 0.8, k * 6.4, 3, [COURT + 1.2, COURT + 4], 0.9, 1.5, detail);
  const back = facade(pt(N, 0, sgn > 0 ? b1 : b0), ditch.along);
  span(back, k * 10.2, k * 20.4, 5, [COURT + 1.2, COURT + 4.2], 0.9, 1.6, detail);
  const cw = facade(pt(C, 0, C.normal[0] * N.along[0] + C.normal[1] * N.along[1] > 0 ? 5 : -5), C.normal[0] * N.along[0] + C.normal[1] * N.along[1] > 0 ? C.along : [-C.along[0], -C.along[1]]);
  rows(out, cw, -5.4, 5.4, 5, [COURT + 4.4], 0.8, 1.7, detail, true);
  const E = facade([4.05, 37.2], [0.54, 0.842].map((v) => (sgn ? v : v)));
  const E1 = E.normal[0] * 0.842 - E.normal[1] * 0.54 > 0 ? E : facade([4.05, 37.2], [-0.54, -0.842]);
  rows(out, E1, -2.8, 2.8, 2, [COURT + 1.2, COURT + 4], 0.9, 1.5, detail);
  // Round tower under its red cone.
  const T = pt(N, 32.6, sgn > 0 ? 12.2 : -12.2),
    n = pick(detail, 6, 10, 16, 28);
  lathe(out, 'stone', T, [[-6, 4.9, 4.9], [COURT + 1.4, 4.5, 4.5]], n, PALE);
  lathe(out, 'roof', T, [[COURT + 1.3, 5, 5], [COURT + 2.6, 3.5, 3.5]], n, RED, { capBottom: true });
  lathe(out, 'stone', T, [[COURT + 2.5, 3.5, 3.5], [COURT + 7.4, 3.5, 3.5]], n, PALE);
  lathe(out, 'roof', T, [[COURT + 7.3, 4, 4], [COURT + 10.4, 0, 0]], n, RED, { capBottom: true });
  if (detail > 0)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const F = facade([T[0] + 3.5 * Math.cos(a), T[1] + 3.5 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      flat(out, 'glass', F, -0.45, 0.45, COURT + 5.2, COURT + 6.5, 0.12, GLASS);
    }

  // South range: u runs southeast from (-4.8, 59), d positive away from the court.
  const R = facade([-4.8, 59], [0.77, -0.638]);
  const s = R.normal[0] * 0.638 + R.normal[1] * 0.77 > 0 ? 1 : -1;
  const Q = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
  const [r0, r1] = Q(0, 11);
  house(out, R, 0, 9, r0, r1, COURT + 6, COURT + 10.4, detail, { roof: RED });
  house(out, R, 9, 24, r0, r1, COURT + 6, COURT + 11.2, detail);
  const front = facade([-4.8, 59], s > 0 ? [-0.77, 0.638] : [0.77, -0.638]);
  const f = s > 0 ? -1 : 1;
  rows(out, front, Math.min(f * 0.8, f * 19), Math.max(f * 0.8, f * 19), 7, [COURT + 0.8, COURT + 3.8], 0.95, 1.5, detail);
  // Fürstenbau: its ridge crosses, stepped gables at both ends, corner turrets toward the court.
  const X = facade(pt(R, 24, s * 9.4), [0.638, 0.77]);
  house(out, X, -9.6, 11, -5.2, 5.2, COURT + 9.6, COURT + 16, detail, { slot: 'stone', color: TUFA, ends: ['step', 'step'] });
  for (const [u, F] of [
    [0, facade(pt(X, 11, 0), [-X.normal[0], -X.normal[1]])],
    [1, facade(pt(X, -9.6, 0), X.normal)],
  ]) {
    rows(out, F, -4.6, 4.6, 3, [COURT + 1.4, COURT + 4.6, COURT + 7.6], 0.9, 1.7, detail, true);
    if (detail > 0) lancet(out, F, 0, COURT + 11.2, 0.6, 1.8, detail, { n: u ? 2 : 3, d: 0.2 });
  }
  rows(out, facade(pt(X, 0, 5.2), X.along), -8.8, 10.2, 5, [COURT + 1.4, COURT + 4.6, COURT + 7.4], 0.9, 1.6, detail, true);
  rows(out, facade(pt(X, 0, -5.2), [-X.along[0], -X.along[1]]), -10.2, -2.4, 3, [COURT + 1.4, COURT + 4.6, COURT + 7.4], 0.9, 1.6, detail, true);
  for (const d of [-5.1, 5.1]) turret(out, pt(X, -9.5, d), 1.5, COURT + 4.6, COURT + 9.6, COURT + 13.4, detail, { cap: RED, color: TUFA });
  // Stair tower with its lead cap, in the corner of the garden court.
  const st = pt(R, 17.4, s * 12.6);
  lathe(out, 'stone', st, [[-3, 1.9, 1.9], [COURT + 9.4, 1.9, 1.9]], pick(detail, 6, 8, 12, 18), PALE, { capBottom: true, rotation: 0.2 });
  lathe(out, 'roof', st, [[COURT + 9.3, 2.35, 2.35], [COURT + 10.4, 2, 2], [COURT + 11.8, 1.1, 1.1], [COURT + 13.4, 0, 0]], pick(detail, 6, 8, 12, 18), LEAD, { capBottom: true });
  // West wing with two pepper pots over the gate side.
  const w = facade(pt(R, 4.2, s * 11), [0.638, 0.77]);
  house(out, w, -1, 7.6, -4.1, 4.1, COURT + 6, COURT + 9.4, detail, { roof: rgb('8d7f72') });
  rows(out, facade(pt(R, 0, s * 9.6), s > 0 ? [0.638, 0.77] : [-0.638, -0.77].map((v) => -v)), -8, 8, 6, [COURT + 3.6], 0.8, 1.2, detail);
  for (const d of [1.2, 18.4]) turret(out, pt(R, 0.1, s * d), 1, COURT + 3.8, COURT + 7, COURT + 9.6, detail, { cap: BROWN, color: CREAM, slot: 'white' });
  // Small bastion house at the corner.
  lathe(out, 'stone', [5.4, 75.4], [[-3, 4, 4], [COURT + 3.4, 3.8, 3.8]], 6, TUFA_DARK);
  lathe(out, 'roof', [5.4, 75.4], [[COURT + 3.3, 4.2, 4.2], [COURT + 6.2, 0.2, 0.2]], 6, LEAD, { capBottom: true });
  // Gatehouse across the way in.
  const g = facade([-14.4, 55.3], [0.67, 0.742]);
  const gh = g.normal[0] < 0 ? g : facade([-8.4, 61.9], [-0.67, -0.742]);
  fbox(out, 'stone', gh, 0, 8.9, -1, COURT + 4.6, -5.7, 0, TUFA);
  fbox(out, 'roof', gh, 0.6, 8.3, COURT + 4.6, COURT + 5.6, -5, -1.2, RED);
  crenels(out, gh, 0, 8.9, COURT + 4.6, detail, { color: TUFA });
  if (detail > 0)
    for (const G of [gh, facade(pt(gh, 8.9, -5.7), [-gh.along[0], -gh.along[1]])]) {
      const o = [[3, COURT - 1], ...pointedArch(1.45, 1.6, pick(detail, 1, 2, 3, 6)).map(([a, y]) => [4.45 + a, COURT + 2 + y]), [5.9, COURT - 1]];
      fan(out, 'glass', o.reverse().map(([a, y]) => G.P(a, y, 0.12)), rgb('24211f'));
    }
}

function build(out, detail) {
  crag(out, detail);
  mainHouse(out, detail);
  keep(out, detail);
  forecourt(out, detail);
  outer(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['rock', 'stone', 'white', 'roof', 'trim', 'wood', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
