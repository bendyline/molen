/**
 * Lichtenstein Castle on the edge of the Swabian Alb (Carl Alexander Heideloff for Count Wilhelm of
 * Württemberg, 1840–42): the tufa castle with its stepped gables, ridge turret and corner oriel, the tall
 * white round keep, the walled forecourt with its drawbridge gate, all on a limestone crag over the Echaz
 * valley, and across the ditch the outer court: gatehouse, the long houses with their red roofs and round
 * tower, and the stepped-gabled Fürstenbau.
 *
 * Frame (footprint.json): +X runs southeast along the main house, +Z southwest to the ditch and the outer
 * court, so the valley lies toward -Z. Y = 0 is 816.5 m: the gate's threshold lies 1 m above it, the
 * plateau at the outer end of the bridge 1.1 m below it. Ground levels follow the 1 m terrain model of
 * Baden-Württemberg (LGL, dl-de/by-2-0). Terrain grids cannot hold the cliff, so the crag itself is part
 * of the model and runs deep.
 * Plan from the mapped buildings. Heights, the width of the house and the girth of the keep come from two
 * photographs solved together with the mapped plan and the surveyed ground (reference-rights/open-review.md):
 * the house is narrower (8.7 m) and the keep slimmer (6.2 m) than the map draws them. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  if (near) quad4(out, slot, F.P(u1, y - e, mid + lo), F.P(u0, y - e, mid + lo), F.P(u0, y - 0.1, mid + half - 0.1), F.P(u1, y - 0.1, mid + half - 0.1), color);
  if (near) quad4(out, slot, F.P(u0, y - e, mid - lo), F.P(u1, y - e, mid - lo), F.P(u1, y - 0.1, mid - half + 0.1), F.P(u0, y - 0.1, mid - half + 0.1), color);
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

const FLOOR = 1; // threshold of the gate and foot of the walls
const DEEP = -46; // the crag's root, below the foot of the cliff (about -33 on the valley side)
const CRAG = [
  // x, z and height of the rim; how far the foot runs out
  [-11, 0.8, -1.2, 5],
  [-11.9, -4.4, -0.6, 8],
  [-11.4, -9.8, 0.6, 11],
  [-5, -10.6, 0.9, 11],
  [1.5, -10.4, 0.6, 10],
  [7.6, -10.6, 0.2, 10],
  [12.4, -10, -0.4, 10],
  // Before the forecourt the rock falls away in steps: turret, low wall and bastion stand on it.
  [15.6, -7.6, -1.4, 10],
  [19.2, -5.9, -4.6, 9],
  [21.4, -2.6, -6.4, 6],
  [20.4, 1.6, -7.2, 3.4],
  // Behind the forecourt wall and the keep: their masonry stands free down to the grass on this side.
  [17, 3.4, -7, 0.8],
  [12, 3.6, -0.6, 0.6],
  [6, 3.2, -0.6, 0.6],
  [1.8, 2.2, -0.6, 0.6],
  [-2.4, 1.6, -1.6, 1.6],
  [-5.6, 1.6, -1.6, 3.4],
];

function crag(out, detail) {
  const c = [3.5, -2.4];
  const rings = pick(detail, 2, 3, 6, 10),
    split = pick(detail, 1, 1, 2, 4);
  const top = [];
  for (let i = 0; i < CRAG.length; i++) {
    const a = CRAG[i],
      b = CRAG[(i + 1) % CRAG.length];
    if (detail === 0 && i % 2) continue;
    for (let j = 0; j < split; j++) top.push(a.map((v, k) => v + ((b[k] - v) * j) / split));
  }
  const at = (i, r) => {
    const [x, z, rim, run] = top[(i + top.length) % top.length];
    const t = r / rings;
    const k = (i + top.length) % top.length;
    const L = Math.hypot(x - c[0], z - c[1]);
    const rough = r && detail ? (noise(k * 3.3 + r * 17.7) - 0.5) * pick(detail, 0, 1.4, 1.8, 1.9) : 0;
    // Steep faces with ledges: most of the run is in the lower half.
    const out_ = run * (0.18 * t + 1.02 * t * t) + rough;
    const y = rim + 0.05 + t * (DEEP - rim) + (r && r < rings ? (noise(k * 5.1 + r) - 0.5) * 2.2 : 0);
    return [x + ((x - c[0]) / L) * out_, y, z + ((z - c[1]) / L) * out_];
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

const X0 = -10.1,
  X1 = 2.9,
  X2 = 11.6,
  Z0 = -8.9,
  Z1 = -0.2,
  MID = (Z0 + Z1) / 2,
  HALF = (Z1 - Z0) / 2;

function mainHouse(out, detail) {
  const eaveW = 12.3,
    ridgeW = 16.7,
    eaveE = 10.1,
    ridgeE = 14.5,
    eaveN = 8.6; // the eastern half's roof runs lower on the valley side
  abox(out, 'stone', [X0, -4, Z0], [X1, eaveW - 0.05, Z1], TUFA, { bottom: false });
  abox(out, 'stone', [X1, -4, Z0], [X2, eaveN - 0.05, Z1], TUFA, { bottom: false });
  const A = facade([0, MID], [1, 0]);
  saddle(out, A, X0 + 0.5, X1 - 0.4, 0, HALF, eaveW, ridgeW, BROWN, detail ? 0.35 : 0.05, 'roof', detail === 0);
  const NW = facade([X0, MID], [0, 1]),
    SE = facade([X2, MID], [0, -1]),
    MIDE = facade([X1, MID], [0, -1]),
    NE = facade([0, Z0], [-1, 0]),
    SW = facade([0, Z1], [1, 0]);
  // Eastern half: the front wall stands up as a gable, the roof behind it falls to two eaves.
  fbox(out, 'stone', SE, -HALF, HALF, eaveN - 0.2, eaveE, -0.7, 0, TUFA);
  fbox(out, 'stone', SW, X1, X2 - 0.7, eaveN - 0.2, eaveE - 0.05, -0.5, 0, TUFA);
  const lip = 0.35;
  quad4(out, 'roof', [X1 - 0.1, eaveE - lip * 0.95, Z1 + lip], [X2 - 0.5, eaveE - lip * 0.95, Z1 + lip], [X2 - 0.5, ridgeE, MID], [X1 - 0.1, ridgeE, MID], BROWN);
  quad4(out, 'roof', [X2 - 0.5, eaveN - lip * 1.3, Z0 - lip], [X1 - 0.1, eaveN - lip * 1.3, Z0 - lip], [X1 - 0.1, ridgeE, MID], [X2 - 0.5, ridgeE, MID], BROWN);
  if (detail) {
    quad4(out, 'roof', [X2 - 0.5, eaveE - lip * 0.95, Z1 + lip], [X1 - 0.1, eaveE - lip * 0.95, Z1 + lip], [X1 - 0.1, eaveE - 0.1, Z1 - 0.1], [X2 - 0.5, eaveE - 0.1, Z1 - 0.1], BROWN);
    quad4(out, 'roof', [X1 - 0.1, eaveN - lip * 1.3, Z0 - lip], [X2 - 0.5, eaveN - lip * 1.3, Z0 - lip], [X2 - 0.5, eaveN - 0.1, Z0 + 0.1], [X1 - 0.1, eaveN - 0.1, Z0 + 0.1], BROWN);
  }
  stepGable(out, NW, 0, HALF + 0.15, eaveW, ridgeW + 0.7, 6, detail);
  stepGable(out, SE, 0, HALF + 0.15, eaveE, ridgeE + 0.8, 5, detail);
  stepGable(out, MIDE, 0, HALF + 0.1, eaveW - 0.4, ridgeW + 0.5, 6, detail, { t: 0.6, d: 0.05 });
  if (detail > 0)
    for (const [F, y] of [[NW, ridgeW + 0.5], [SE, ridgeE + 0.6]]) {
      // The little gabled pier on the top step.
      fbox(out, 'stone', F, -0.42, 0.42, y, y + 1.1, -0.7, 0.12, TUFA);
      if (detail > 1) {
        const at = [F.P(0, 0, -0.3)[0], MID];
        lathe(out, 'stone', at, [[y + 1.05, 0.8, 0.8], [y + 1.75, 0.1, 0.1]], 4, PALE, { capBottom: true, rotation: Math.PI / 4 });
        lathe(out, 'trim', at, [[y + 1.6, 0.07, 0.07], [y + 2.2, 0.15, 0.15], [y + 2.9, 0, 0]], 6, rgb('a88d4c'));
      }
    }
  // Southeast front: arched light, three pairs of lancets, a triple light, the round window under red brick.
  lancet(out, SE, 1.2, 3.2, 1.8, 1.3, detail, { round: true });
  for (const u of [-2.55, -0.2, 2.35]) lancet(out, SE, u, 6.1, 0.55, 1.9, detail, { n: 2 });
  lancet(out, SE, -0.2, 9.3, 0.66, 2.1, detail, { n: 3, d: pick(detail, 0.24, 0.24, 0.2, 0.18) });
  if (detail > 0) {
    disc(out, SE, -0.2, 13.3, 0.42, detail);
    redArch(out, SE, -0.2, 13.3, 0.75, detail);
  }
  // Northwest front: oriel over the abyss with its open gallery, windows either side.
  for (const u of [-3, 3]) lancet(out, NW, u, 6.2, 0.6, 1.9, detail);
  for (const u of [-3, 3]) lancet(out, NW, u, 9.7, 0.6, 1.8, detail);
  lancet(out, NW, 0, 9.7, 0.66, 2.3, detail, { n: 3, d: pick(detail, 0.24, 0.24, 0.2, 0.18) });
  if (detail > 0) {
    disc(out, NW, 0, 13.7, 0.5, detail);
    const o = [NW.P(-1.7, 0, 0), NW.P(-1.1, 0, 1.5), NW.P(1.1, 0, 1.5), NW.P(1.7, 0, 0)].map((p) => [p[0], p[2]]);
    for (let i = 0; i < 3; i++) {
      const F = wallFace(o[i], o[i + 1]);
      flat(out, 'stone', F, 0, F.length, 4.2, 9.4, 0, PALE);
      quad4(out, 'trim', F.P(F.length, 4.2, 0), F.P(0, 4.2, 0), [X0, 1.9, MID], [X0 + 0.01, 1.9, MID + 0.02], TUFA_DARK);
      lancet(out, F, F.length / 2, 5.9, 0.55, 2.4, detail, { n: i === 1 ? 2 : 1 });
      fbox(out, 'trim', F, -0.1, F.length + 0.1, 9.3, 9.6, -0.4, 0.2, PALE, { bottom: true });
      crenels(out, F, 0, F.length, 9.6, detail, { color: PALE, slot: 'trim', h: 0.7, t: 0.3, w: 0.5, d: 0.1 });
    }
    fan(out, 'trim', [o[3], o[2], o[1], o[0]].reverse().map(([x, z]) => [x, 9.5, z]).reverse(), PALE);
  }
  // Valley side. Western half: three broad arches at the foot, lancets, lights under red brick, two stepped dormers.
  for (const [x, y, w, h, n, round] of [
    [0.3, 1.5, 1.8, 2.7, 1, true],
    [-3.4, 1.5, 1.8, 2.7, 1, true],
    [-7.2, 2, 1.8, 2.3, 1, true],
    [0.2, 5.8, 0.55, 1.6, 2, false],
    [-3.6, 5.8, 0.6, 2.3, 3, false],
    [-7.6, 5.8, 0.6, 2.3, 3, false],
    [1.8, 8.9, 0.6, 2, 1, false],
    [-0.4, 8.9, 0.7, 2.1, 2, false],
    [-3.8, 9.3, 0.6, 1.6, 2, false],
    [-7.8, 9.3, 0.6, 1.6, 2, false],
    // Eastern half: a row of lights under the low eave and two small arches.
    [10, 6, 0.8, 1.5, 2, false],
    [7.6, 6, 0.8, 1.5, 2, false],
    [5.4, 6, 0.8, 1.5, 1, false],
    [3.9, 6, 0.8, 1.5, 1, false],
    [9, 2.6, 0.8, 1.4, 1, true],
    [5.4, 2.6, 0.8, 1.4, 1, true],
  ])
    lancet(out, NE, -x, y, w, h, detail, { n, round });
  if (detail > 0) {
    if (detail > 1) for (const x of [1.8, -0.4, -3.8, -7.8]) redArch(out, NE, -x, x > -1 ? 10.6 : 10.7, 0.8, detail, 0.12);
    for (const x of [0.9, -5.8]) {
      const D = facade([x, Z0 - 0.02], [-1, 0]);
      abox(out, 'stone', [x - 0.85, eaveW - 0.5, Z0 - 0.02], [x + 0.85, 13.3, Z0 + 1.6], TUFA, { bottom: true });
      stepGable(out, D, 0, 0.95, 13.3, 14.5, 2, Math.min(detail, 2), { t: 0.5, d: 0.06 });
      lancet(out, D, 0, 12.1, 0.55, 1.3, detail);
      saddle(out, facade([x, 0], [0, 1]), Z0 + 0.4, Z0 + 2, 0, 0.8, 13.2, 14.1, BROWN, 0.1);
    }
    // Small oriel where the two halves meet, under a dark lean-to.
    const O = facade([2.3, Z0], [-1, 0]);
    fbox(out, 'stone', O, -0.8, 0.8, 5.2, 8, -0.2, 0.9, PALE);
    fan(out, 'trim', [[-0.8, 0.9], [0.8, 0.9], [0.8, 0], [-0.8, 0]].map(([u, d]) => O.P(u, 5.2, d)).reverse(), PALE);
    quad4(out, 'roof', O.P(-0.95, 7.95, 1.05), O.P(0.95, 7.95, 1.05), O.P(0.95, 8.8, 0), O.P(-0.95, 8.8, 0), DARK);
    for (const s of [-1, 1]) {
      const q = [O.P(s * 0.95, 7.95, 1.05), O.P(s * 0.95, 7.95, 0), O.P(s * 0.95, 8.8, 0)];
      tri(out, 'roof', ...(s > 0 ? q : q.reverse()), DARK);
    }
    lancet(out, O, 0, 5.9, 0.5, 1.6, detail, { n: 2, d: 0.98 });
  }
  if (detail > 1)
    for (const x of [5.2, 8.2]) {
      // Little dark dormers on the low roof.
      const D = facade([x, Z0 + 0.7], [-1, 0]);
      fbox(out, 'roof', D, -0.45, 0.45, 9, 10.2, -1.2, 0, DARK);
      flat(out, 'glass', D, -0.28, 0.28, 9.45, 10, 0.05, GLASS);
    }
  // Ditch side: only what the keep leaves free.
  for (const [x, y, h, n] of [[-7.6, 9.2, 1.6, 3], [-3.6, 9.2, 1.6, 3], [-7.4, 5.3, 2.4, 3], [-3.4, 5.3, 2.4, 3], [7.4, 6.8, 1.5, 2], [10, 6.8, 1.5, 2], [8.6, 3, 1.5, 2]]) lancet(out, SW, x, y, 0.58, h, detail, { n });
  // Corner oriel at the east corner.
  turret(out, [X2 - 0.05, Z0 + 0.05], 1, 9.7, 11.7, 14.3, detail, { foot: 1.7, cap: DARK, color: PALE });
  // Ridge turret before the higher gable: open timber lantern under a needle.
  const c = [X1 + 0.75, MID];
  if (detail > 0) {
    lathe(out, 'wood', c, [[13.6, 0.6, 0.6], [17, 0.5, 0.5]], pick(detail, 4, 4, 6, 8), DARK, { capTop: true });
    if (detail > 1)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        beam(out, 'wood', [c[0] + 0.42 * Math.cos(a), 16.9, c[1] + 0.42 * Math.sin(a)], [c[0] + 0.42 * Math.cos(a), 19, c[1] + 0.42 * Math.sin(a)], 0.13, 0.13, DARK);
      }
    else lathe(out, 'wood', c, [[16.9, 0.42, 0.42], [19, 0.42, 0.42]], 4, GLASS);
    lathe(out, 'wood', c, [[18.9, 0.82, 0.82], [19.7, 0.38, 0.38], [22.9, 0, 0]], pick(detail, 4, 4, 6, 8), DARK, { capBottom: true });
  } else lathe(out, 'wood', c, [[14, 0.6, 0.6], [22.9, 0, 0]], 4, DARK);
  if (detail > 1) abox(out, 'white', [1.3, 14.4, MID + 1], [2, 18, MID + 1.8], PALE, { bottom: false });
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
/** A brick arch on the wall, its edges carried `d + deep` metres back into it. */
function redArch(out, F, u, y, r, detail, d = 0.2, deep = 0) {
  if (detail < 2) return;
  const p = roundArch(r, detail === 3 ? 10 : 5),
    q = roundArch(r + 0.28, detail === 3 ? 10 : 5);
  for (let i = 0; i + 1 < p.length; i++)
    quad4(out, 'trim', F.P(u + q[i][0], y + q[i][1], d), F.P(u + p[i][0], y + p[i][1], d), F.P(u + p[i + 1][0], y + p[i + 1][1], d), F.P(u + q[i + 1][0], y + q[i + 1][1], d), BRICK);
  if (detail < 3) return;
  const n = p.length - 1;
  const edge = (a, b) => quad4(out, 'trim', F.P(u + a[0], y + a[1], -deep), F.P(u + a[0], y + a[1], d), F.P(u + b[0], y + b[1], d), F.P(u + b[0], y + b[1], -deep), BRICK);
  for (let i = 0; i < n; i++) {
    edge(q[i], q[i + 1]);
    edge(p[i + 1], p[i]);
  }
  edge(p[0], q[0]);
  edge(q[n], p[n]);
}

// ------------------------------------------------------------------------------------- the keep

function keep(out, detail) {
  const c = [2.4, 1.9],
    n = pick(detail, 8, 14, 24, 40),
    top = 28.2;
  // Eight-sided foot, a round drum over the first ledge, the shaft over the second.
  lathe(out, 'white', c, [[-14, 4.1, 4.1], [-1.7, 3.72, 3.72], [-1.3, 3.5, 3.5]], pick(detail, 6, 8, 8, 8), KEEP_BASE, { rotation: Math.PI / 8 });
  lathe(out, 'white', c, [[-1.6, 3.46, 3.46], [5.6, 3.36, 3.36], [6, 3.12, 3.12]], n, KEEP);
  lathe(out, 'white', c, [[5.8, 3.12, 3.12], [top - 2.6, 3, 3]], n, KEEP);
  // Corbel table on little arches, then the battlements round an open platform.
  lathe(out, 'white', c, [[top - 2.65, 3, 3], [top - 1.95, 3.36, 3.36], [top - 0.4, 3.36, 3.36]], n, KEEP, { capTop: false });
  lathe(out, 'white', c, [[top - 2.4, 0, 0], [top - 1.38, 2.98, 2.98]], n, KEEP_BASE, { capTop: true });
  const F = (a, r) => {
    const p = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    const G = facade(p, [-Math.sin(a), Math.cos(a)]);
    return G.normal[0] * Math.cos(a) + G.normal[1] * Math.sin(a) > 0 ? G : facade(p, [Math.sin(a), -Math.cos(a)]);
  };
  const arcs = pick(detail, 0, 8, 14, 16);
  for (let i = 0; i < arcs; i++) {
    const a = ((i + 0.5) / arcs) * Math.PI * 2,
      G = F(a, detail === 1 ? 3.3 : 3.34);
    const w = (Math.PI * 3.34) / arcs;
    if (detail > 1) {
      const head = pointedArch(w * 0.62, w * 0.9, detail === 3 ? 3 : 1);
      fan(out, 'trim', [[w * 0.62, top - 2.35], ...head.slice().reverse().map(([u, y]) => [u, top - 1.95 + y]), [-w * 0.62, top - 2.35]].reverse().map(([u, y]) => G.P(u, y, 0.07)).reverse(), rgb('b9b3a4'));
    }
  }
  const m = pick(detail, 0, 9, 14, 14);
  for (let i = 0; i < m; i++) {
    const G = F((i / m) * Math.PI * 2, 3.36),
      w = (Math.PI * 3.34 * 0.62) / m;
    fbox(out, 'white', G, -w, w, top - 0.5, top + 0.5, -0.4, 0.02, KEEP);
  }
  if (detail === 0) lathe(out, 'white', c, [[top - 0.5, 3.34, 3.34], [top + 0.4, 3.34, 3.34]], n, KEEP);
  else {
    // Inside of the parapet.
    for (let i = 0; i < n; i++) {
      const p = (k, r, y) => [c[0] + r * Math.cos((k / n) * Math.PI * 2), y, c[1] + r * Math.sin((k / n) * Math.PI * 2)];
      quad4(out, 'white', p(i, 2.95, top - 1.4), p(i + 1, 2.95, top - 1.4), p(i + 1, 2.95, top - 0.4), p(i, 2.95, top - 0.4), KEEP_BASE);
      quad4(out, 'white', p(i, 2.95, top - 0.4), p(i + 1, 2.95, top - 0.4), p(i + 1, 3.36, top - 0.4), p(i, 3.36, top - 0.4), KEEP);
    }
    lathe(out, 'white', c, [[top - 1.4, 1.1, 1.1], [top + 0.5, 1.1, 1.1], [top + 1.1, 0, 0]], pick(detail, 4, 6, 8, 12), rgb('8f8a80'));
  }
  // Lights in two upright rows of six toward the outer court, fewer toward the plateau and the valley; one twin light in each row.
  const rad = Math.PI / 180;
  const rowsUp = [[6.7, 1.7], [9.8, 1.6], [12.8, 1.6], [16, 1.6], [19.9, 1.7], [23.1, 1.2]];
  for (const [deg, from] of [[86, 0], [168, 0], [6, 2], [-90, 4], [-44, 5], [127, 5], [-150, 4]])
    for (const [i, [y, h]] of rowsUp.entries()) {
      if (i < from || (detail === 0 && deg !== 86)) continue;
      const G = F(deg * rad, 3.12 - ((y - 5.8) / 19.8) * 0.12);
      const twin = i === 4;
      lancet(out, G, 0, y, twin ? 0.52 : 0.55, h, detail, { n: twin ? 2 : 1, d: pick(detail, 0.14, 0.14, 0.11, 0.09) });
      if (twin && deg === 6) redArch(out, G, 0, y + 1.1, 0.95, detail, 0.13, 0.35);
    }
  if (detail > 1) lancet(out, F(127 * rad, 3.44), 0, -0.6, 0.35, 1, detail, { d: 0.1 });
  beam(out, 'wood', [c[0], top + 0.9, c[1]], [c[0], top + 7.3, c[1]], 0.12, 0.12, rgb('8d8f90'));
}

// ------------------------------------------------------------------------------------- forecourt and bridge

/** The facade plane touching a circle at angle a. */
function around([x, z], r, a) {
  const p = [x + r * Math.cos(a), z + r * Math.sin(a)];
  const F = facade(p, [Math.sin(a), -Math.cos(a)]);
  return F.normal[0] * Math.cos(a) + F.normal[1] * Math.sin(a) > 0 ? F : facade(p, [-Math.sin(a), Math.cos(a)]);
}
/** Merlons round the rim of a tower from angle a to b. */
function roundCrenels(out, c, r, a, b, n, y, h, color) {
  const w = ((b - a) * r) / n / 2.7;
  for (let i = 0; i < n; i++) fbox(out, 'stone', around(c, r, a + ((b - a) * (i + 0.5)) / n), -w, w, y, y + h, -0.45, 0, color);
}

/**
 * Walled forecourt after the mapped outline: a high wall over the ditch from the keep to the gate at the
 * south corner, the gate facing southeast along the bridge, a round bastion at the east corner, a lower
 * wall and a slim round tower back to the house.
 */
function forecourt(out, detail) {
  const gate = [
    [16.3, 6.3],
    [17.9, 2],
  ];
  const bastion = [18, -2.6],
    slim = [15.1, -5];
  for (const [a, b, top, base, n] of [
    [[3.9, 5.1], [16.1, 6.15], 4.5, -14, 2],
    [[17.7, 2.2], [19.1, -1.6], 4.2, -14, 0],
    [[18.2, -4.7], [15.6, -5.3], 3, -12, 0],
    [[14.4, -6], [11.5, -8.7], FLOOR + 0.4, -10, 0],
  ]) {
    const F = wallFace(a, b);
    fbox(out, 'stone', F, -0.1, F.length + 0.1, base, top, -1.2, 0, TUFA_DARK);
    if (top > 2) crenels(out, F, 0.2, F.length - 0.2, top, detail, { color: TUFA_DARK, t: 0.6, h: 0.65 });
    if (detail > 1) for (let i = 0; i < n; i++) flat(out, 'glass', F, F.length * (0.3 + 0.4 * i) - 0.12, F.length * (0.3 + 0.4 * i) + 0.12, 2, 3.2, 0.08, GLASS);
  }
  // Paved yard.
  fan(out, 'trim', [[4.2, 4.6], [16.2, 5.8], [17.5, 2], [18.6, -2.6], [17.6, -4.4], [15.1, -4.8], [11.6, -8.6], [10.8, -8.6]].map(([x, z]) => [x, FLOOR + 0.35, z]), rgb('a59c88'));
  // Round bastion on its battered foot, open to the yard.
  const s = pick(detail, 6, 8, 16, 26);
  lathe(out, 'stone', bastion, [[-16, 2.7, 2.7], [0.4, 2.16, 2.16], [4.2, 2.05, 2.05]], s, TUFA_DARK);
  if (detail > 0) roundCrenels(out, bastion, 2.05, -1.9, 1.3, pick(detail, 0, 3, 6, 6), 4.2, 0.7, TUFA_DARK);
  if (detail > 1) flat(out, 'glass', around(bastion, 2.1, 0.1), -0.12, 0.12, 1.7, 2.8, 0.06, GLASS);
  // Slim round tower with a corbelled, battlemented top where the low wall turns to the house.
  lathe(out, 'stone', slim, [[-9, 1.55, 1.55], [1.3, 1.45, 1.45], [1.6, 1.2, 1.2], [4.7, 1.2, 1.2], [5.1, 1.4, 1.4], [5.6, 1.4, 1.4]], pick(detail, 5, 7, 12, 18), TUFA);
  if (detail > 1) roundCrenels(out, slim, 1.4, 0, Math.PI * 2, 8, 5.6, 0.5, TUFA);
  // Gate block between two capped turrets, the pointed gate and the drawbridge beams.
  const G = wallFace(...gate);
  const w = G.length;
  fbox(out, 'stone', G, 0, w, -14, 5.5, -3, 0.3, TUFA);
  crenels(out, G, 0.4, w - 0.4, 5.5, detail, { color: TUFA, d: 0.35, t: 0.6, h: 0.6, w: 0.7 });
  const m = w / 2;
  if (detail > 0) {
    const H = 0.9; // half the opening
    const o = [[m - H, FLOOR], ...pointedArch(H, 1.2, pick(detail, 1, 2, 4, 6)).map(([a, y]) => [m + a, FLOOR + 1.5 + y]), [m + H, FLOOR]];
    fan(out, 'wood', o.slice().reverse().map(([a, y]) => G.P(a, y, 0.38)), DOOR);
    if (detail > 1)
      for (let i = 0; i + 1 < o.length; i++) {
        const p = ([a, y]) => [m + (a - m) * 1.24, FLOOR + (y - FLOOR) * 1.08];
        quad4(out, 'trim', G.P(...p(o[i]), 0.42), G.P(...o[i], 0.42), G.P(...o[i + 1], 0.42), G.P(...p(o[i + 1]), 0.42), PALE);
      }
    for (const s of [0.2, w - 0.2]) {
      const [x, , z] = G.P(s, 0, 0.35);
      turret(out, [x, z], 0.55, 3.9, 5.9, 8.3, detail, { foot: 1.4, cap: TUFA_DARK, windows: false, capSlot: 'stone' });
    }
    if (detail > 1) {
      flat(out, 'trim', G, m - 0.45, m + 0.45, 4, 4.9, 0.4, PALE);
      for (const s of [m - 0.95, m + 0.95]) beam(out, 'wood', G.P(s, 5, 0), G.P(s, 5, 3.4), 0.24, 0.28, WOOD);
      for (const s of [m - 0.95, m + 0.95]) beam(out, 'wood', G.P(s, 4.9, 3.3), G.P(s, FLOOR + 1, 3.3), 0.07, 0.07, DARK);
    }
  }
  bridge(out, detail, G, m);
}

function bridge(out, detail, G, m) {
  // Along the mapped footway to the edge of the plateau.
  const a = G.P(m, FLOOR, 0.35),
    b = [27, -1.1, 9.5];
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
  fbox(out, 'stone', B, L * 0.41, L * 0.55, -14, y(L * 0.48) - 0.35, -1, 1, TUFA);
  fbox(out, 'stone', B, L * 0.41 - 0.18, L * 0.55 + 0.18, -14, -6.2, -1.18, 1.18, TUFA);
  fbox(out, 'stone', B, L - 0.3, L + 5.6, -12, b[1] + 0.02, -2.4, 2.4, TUFA_DARK);
}

// ------------------------------------------------------------------------------------- outer court

// Court levels under the outer houses, after the 1 m terrain model: 812.5, 812.2, 813.1 and 812.1 m. The outer
// court lies 3 to 4 m below the outer end of the bridge; the north range stands over the cliff, on deep walls.
const NORTH = -4,
  SOUTH = -4.3,
  FURST = -3.4,
  GATE = -4.4,
  ROOT = -19;
/** A house in a local frame: u along the ridge from u0 to u1, d0..d1 across. */
function house(out, F, u0, u1, d0, d1, eave, ridge, detail, { roof = BROWN, color = CREAM, slot = 'white', ends = [null, null], over = 0.4, base = ROOT } = {}) {
  // Walls end 5 cm under the roof plane, so that their tops do not show through the tiles.
  const wall = eave - 0.05;
  fbox(out, slot, F, u0, u1, base, wall, d0, d1, color);
  const mid = (d0 + d1) / 2,
    half = (d1 - d0) / 2;
  const h0 = u0 + (ends[0] === 'hip' ? 2.8 : ends[0] ? 0.4 : -0.3);
  saddle(out, F, h0, u1 - (ends[1] ? 0.4 : -0.3), mid, half, eave, ridge, roof, detail ? over : 0.05, 'roof', detail === 0);
  for (const [i, u] of [u0, u1].entries()) {
    if (ends[i] === 'hip') {
      // Sloping end (only ever at u0): one face to the front, one to each side.
      const o = detail ? over : 0.05,
        e = eave - (o * (ridge - eave)) / half;
      const [a, b, c, d, r] = [F.P(u - o, e, mid - half - o), F.P(u - o, e, mid + half + o), F.P(h0, e, mid + half + o), F.P(h0, e, mid - half - o), F.P(h0, ridge, mid)];
      tri(out, 'roof', a, b, r, roof);
      tri(out, 'roof', b, c, r, roof);
      tri(out, 'roof', d, a, r, roof);
      if (detail) {
        const [g, k, l, m] = [F.P(u + 0.1, eave - 0.1, mid - half + 0.1), F.P(u + 0.1, eave - 0.1, mid + half - 0.1), F.P(h0, eave - 0.1, mid + half - 0.1), F.P(h0, eave - 0.1, mid - half + 0.1)];
        quad4(out, 'roof', b, a, g, k, roof);
        quad4(out, 'roof', c, b, k, l, roof);
        quad4(out, 'roof', a, d, m, g, roof);
      }
      continue;
    }
    const E = i ? facade(pt(F, u, mid), [-F.normal[0], -F.normal[1]]) : facade(pt(F, u, mid), F.normal);
    if (ends[i] === 'step') stepGable(out, E, 0, half + 0.1, eave, ridge + 0.8, 6, detail, { slot, color });
    else tri(out, slot, E.P(-half, wall, 0), E.P(half, wall, 0), E.P(0, ridge - 0.05, 0), color);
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
  house(out, N, 0, 22.2, a0, a1, NORTH + 6.7, NORTH + 10.9, detail);
  // Behind it, on the edge of the ditch, a taller house with a stepped gable to the bridge and a corner tower under a red hood.
  const [e0, e1] = D(7, 14.2);
  house(out, N, 9.7, 21.5, e0, e1, NORTH + 8.4, NORTH + 12.2, detail, { roof: RED, slot: 'stone', color: PALE, ends: ['step', null] });
  if (detail > 0) {
    const e = facade(pt(N, 9.7, (e0 + e1) / 2), [N.normal[0] * -sgn, N.normal[1] * -sgn]);
    const end = e.normal[0] * -N.along[0] + e.normal[1] * -N.along[1] > 0 ? e : facade(e.origin, [-e.along[0], -e.along[1]]);
    lancet(out, end, 0, NORTH + 10.2, 0.6, 1.5, detail, { d: 0.2 });
    rows(out, end, -3, 3, 3, [NORTH + 1.2, NORTH + 4.2, NORTH + 7], 0.7, 1.5, detail, true);
  }
  const hood = pt(N, 8.2, sgn * 6.4),
    H4 = Math.PI / 4;
  const turn = Math.atan2(N.along[1], N.along[0]) + H4;
  lathe(out, 'stone', hood, [[ROOT, 3.2, 3.2], [NORTH + 9, 3.2, 3.2]], 4, PALE, { rotation: turn });
  lathe(out, 'roof', hood, [[NORTH + 8.9, 3.8, 3.8], [NORTH + 9.9, 2.4, 2.4], [NORTH + 12.4, 0, 0]], 4, RED, { capBottom: true, rotation: turn });
  if (detail > 0)
    for (const [ox, oz] of [[-N.along[0], -N.along[1]], [sgn * N.normal[0], sgn * N.normal[1]]]) {
      const F = facade([hood[0] + ox * 2.262, hood[1] + oz * 2.262], [oz, -ox]);
      const G = F.normal[0] * ox + F.normal[1] * oz > 0 ? F : facade(F.origin, [-oz, ox]);
      rows(out, G, -1.7, 1.7, 2, [NORTH + 1.2, NORTH + 4.2, NORTH + 7.2], 0.7, 1.4, detail);
    }
  // Cross house with its gable to the valley and one to the gate.
  const C = facade(pt(N, 26, (c0 + c1) / 2), [N.normal[0], N.normal[1]]);
  house(out, C, -5.75, 5.75, -5, 5, NORTH + 7.4, NORTH + 12, detail, { roof: RED, slot: 'stone', color: PALE });
  const court = facade(pt(N, 0, sgn > 0 ? a0 : a1), sgn > 0 ? [0.842, -0.54] : [-0.842, 0.54]);
  const ditch = facade(pt(N, 0, sgn > 0 ? a1 : a0), sgn > 0 ? [-0.842, 0.54] : [0.842, -0.54]);
  const k = sgn > 0 ? 1 : -1;
  const span = (F, p, q, ...r) => rows(out, F, Math.min(p, q), Math.max(p, q), ...r);
  span(court, -k * 1, -k * 21.5, 9, [NORTH + 1.2, NORTH + 4], 0.9, 1.5, detail);
  span(ditch, k * 0.8, k * 6.4, 3, [NORTH + 1.2, NORTH + 4], 0.9, 1.5, detail);
  const back = facade(pt(N, 0, sgn > 0 ? b1 : b0), ditch.along);
  span(back, k * 10.2, k * 20.4, 5, [NORTH + 1.2, NORTH + 4.4], 0.9, 1.6, detail);
  const cw = facade(pt(C, 0, C.normal[0] * N.along[0] + C.normal[1] * N.along[1] > 0 ? 5 : -5), C.normal[0] * N.along[0] + C.normal[1] * N.along[1] > 0 ? C.along : [-C.along[0], -C.along[1]]);
  rows(out, cw, -5.4, 5.4, 5, [NORTH + 4.4], 0.8, 1.7, detail, true);
  const E = facade([4.05, 37.2], [0.54, 0.842].map((v) => (sgn ? v : v)));
  const E1 = E.normal[0] * 0.842 - E.normal[1] * 0.54 > 0 ? E : facade([4.05, 37.2], [-0.54, -0.842]);
  rows(out, E1, -2.8, 2.8, 2, [NORTH + 1.2, NORTH + 4], 0.9, 1.5, detail);
  // Round tower under its red cone.
  const T = pt(N, 32.6, sgn > 0 ? 12.2 : -12.2),
    n = pick(detail, 6, 10, 16, 28);
  lathe(out, 'stone', T, [[ROOT, 5.2, 5.2], [NORTH + 1, 4.8, 4.8]], n, PALE);
  lathe(out, 'roof', T, [[NORTH + 0.9, 5.7, 5.7], [NORTH + 2.4, 3.6, 3.6]], n, RED, { capBottom: true });
  lathe(out, 'stone', T, [[NORTH + 2.3, 3.6, 3.6], [NORTH + 8.6, 3.6, 3.6]], n, PALE);
  lathe(out, 'roof', T, [[NORTH + 8.5, 4.1, 4.1], [NORTH + 11, 1.2, 1.2], [NORTH + 12, 0, 0]], n, RED, { capBottom: true });
  if (detail > 0)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const F = facade([T[0] + 3.6 * Math.cos(a), T[1] + 3.6 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      flat(out, 'glass', F, -0.45, 0.45, NORTH + 6, NORTH + 7.3, 0.12, GLASS);
    }

  // South range: u runs southeast from (-4.8, 59), d positive away from the court.
  const R = facade([-4.8, 59], [0.77, -0.638]);
  const s = R.normal[0] * 0.638 + R.normal[1] * 0.77 > 0 ? 1 : -1;
  const Q = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
  const [r0, r1] = Q(0, 11);
  house(out, R, 0, 9, r0, r1, SOUTH + 6.3, SOUTH + 10.8, detail, { roof: RED, ends: ['hip', null] });
  house(out, R, 9, 24, r0, r1, SOUTH + 6.6, SOUTH + 13.6, detail);
  const front = facade([-4.8, 59], s > 0 ? [-0.77, 0.638] : [0.77, -0.638]);
  const f = s > 0 ? -1 : 1;
  rows(out, front, Math.min(f * 0.8, f * 19), Math.max(f * 0.8, f * 19), 7, [SOUTH + 0.8, SOUTH + 3.8], 0.95, 1.5, detail);
  // Fürstenbau: its ridge crosses, stepped gables at both ends.
  const X = facade(pt(R, 24, s * 9.4), [0.638, 0.77]);
  house(out, X, -10.1, 11, -5.2, 5.2, FURST + 7.8, FURST + 14.2, detail, { slot: 'stone', color: TUFA, ends: ['step', 'step'] });
  for (const [u, F] of [
    [0, facade(pt(X, 11, 0), [-X.normal[0], -X.normal[1]])],
    [1, facade(pt(X, -10.1, 0), X.normal)],
  ]) {
    rows(out, F, -4.6, 4.6, 3, [FURST + 0.6, FURST + 3.4, FURST + 5.8], 0.9, 1.5, detail, true);
    if (detail > 0) lancet(out, F, 0, FURST + 9.6, 0.6, 1.8, detail, { n: u ? 2 : 3, d: 0.2 });
  }
  rows(out, facade(pt(X, 0, 5.2), X.along), -8.8, 10.2, 5, [FURST + 0.6, FURST + 3.4, FURST + 5.8], 0.9, 1.4, detail, true);
  rows(out, facade(pt(X, 0, -5.2), [-X.along[0], -X.along[1]]), -10.2, -2.4, 3, [FURST + 0.6, FURST + 3.4, FURST + 5.8], 0.9, 1.4, detail, true);
  // Stair tower with its lead cap, in the corner of the garden court.
  const st = pt(R, 17.4, s * 12.6);
  lathe(out, 'stone', st, [[SOUTH - 6, 1.9, 1.9], [SOUTH + 9.8, 1.9, 1.9]], pick(detail, 6, 8, 12, 18), PALE, { capBottom: true, rotation: 0.2 });
  lathe(out, 'roof', st, [[SOUTH + 9.7, 2.35, 2.35], [SOUTH + 11, 2, 2], [SOUTH + 12.8, 1.1, 1.1], [SOUTH + 14.8, 0, 0]], pick(detail, 6, 8, 12, 18), LEAD, { capBottom: true });
  // Two pepper pots at the corners toward the gate, a low red-roofed wing beyond them.
  const w = facade(pt(R, 4.2, s * 11), [0.638, 0.77]);
  house(out, w, -0.5, 7.6, -4.1, 4.1, SOUTH + 3, SOUTH + 6, detail, { roof: RED });
  rows(out, facade(pt(R, 0, s * 5.5), s > 0 ? [0.638, 0.77] : [-0.638, -0.77].map((v) => -v)), -3.9, 3.9, 5, [SOUTH + 3.4], 0.7, 1.2, detail);
  for (const d of [0.7, 10.3]) turret(out, pt(R, 0.2, s * d), 1.05, SOUTH + 3.4, SOUTH + 6.6, SOUTH + 9.5, detail, { cap: BROWN, color: CREAM, slot: 'white' });
  // Small bastion house at the corner.
  lathe(out, 'stone', [5.4, 75.4], [[SOUTH - 7, 4, 4], [SOUTH + 3.4, 3.8, 3.8]], 6, TUFA_DARK);
  lathe(out, 'roof', [5.4, 75.4], [[SOUTH + 3.3, 4.2, 4.2], [SOUTH + 6.2, 0.2, 0.2]], 6, LEAD, { capBottom: true });
  gatehouse(out, detail);
  // Wall with a red coping from the keep's foot across the ditch to the north range.
  const ditchWall = [[-1.4, 4.6], [-3, 15.5], [-8.5, 25], [-15.5, 34.5]];
  for (let i = 0; i + 1 < ditchWall.length; i++) {
    const F = wallFace(ditchWall[i], ditchWall[i + 1]);
    fbox(out, 'stone', F, 0, F.length, ROOT, -6.8, -0.5, 0, TUFA_DARK);
    if (detail > 0) fbox(out, 'roof', F, 0, F.length, -6.8, -6.5, -0.7, 0.2, RED, { bottom: true });
  }
}

/** Gatehouse across the way in: the mapped road runs through it, nearer to its north end. */
function gatehouse(out, detail) {
  const g = facade([-14.4, 55.3], [0.67, 0.742]);
  const gh = g.normal[0] < 0 ? g : facade([-8.4, 61.9], [-0.67, -0.742]);
  const mid = gh === g ? 2.9 : 6,
    half = 1.45,
    top = GATE + 4.6,
    depth = 5.7;
  const arch = pointedArch(half, 1.6, pick(detail, 1, 2, 3, 6)).map(([a, y]) => [mid + a, GATE + 1.9 + y]);
  const back = facade(pt(gh, 8.9, -depth), [-gh.along[0], -gh.along[1]]);
  if (detail < 2) fbox(out, 'stone', gh, 0, 8.9, GATE - 6, top, -depth, 0, TUFA);
  else {
    fbox(out, 'stone', gh, 0, mid - half, GATE - 6, top, -depth, 0, TUFA);
    fbox(out, 'stone', gh, mid + half, 8.9, GATE - 6, top, -depth, 0, TUFA);
    quad4(out, 'stone', gh.P(mid - half, top, 0), gh.P(mid + half, top, 0), gh.P(mid + half, top, -depth), gh.P(mid - half, top, -depth), TUFA);
    for (let i = 0; i + 1 < arch.length; i++) {
      const [[a, y], [b, z]] = [arch[i], arch[i + 1]];
      quad4(out, 'stone', gh.P(a, y, 0), gh.P(b, z, 0), gh.P(b, top, 0), gh.P(a, top, 0), TUFA);
      quad4(out, 'stone', gh.P(b, z, -depth), gh.P(a, y, -depth), gh.P(a, top, -depth), gh.P(b, top, -depth), TUFA);
      quad4(out, 'stone', gh.P(a, y, -depth), gh.P(b, z, -depth), gh.P(b, z, 0), gh.P(a, y, 0), TUFA_DARK);
    }
  }
  fbox(out, 'roof', gh, 0.6, 8.3, top, top + 1, -5, -1.2, RED);
  crenels(out, gh, 0, 8.9, top, detail, { color: TUFA });
  if (detail > 0)
    for (const [G, m] of [[gh, mid], [back, 8.9 - mid]]) {
      const o = [[m - half, GATE - 1.5], ...arch.map(([a, y]) => [a - mid + m, y]), [m + half, GATE - 1.5]];
      if (detail === 1) fan(out, 'glass', o.reverse().map(([a, y]) => G.P(a, y, 0.12)), rgb('24211f'));
      else
        for (let i = 0; i + 1 < o.length; i++) {
          const p = ([a, y]) => [m + (a - m) * 1.18, y > GATE + 1.9 ? y + 0.24 : y];
          quad4(out, 'trim', G.P(...p(o[i]), 0.06), G.P(...o[i], 0.06), G.P(...o[i + 1], 0.06), G.P(...p(o[i + 1]), 0.06), PALE);
        }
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
