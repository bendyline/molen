/**
 * Auckland Art Gallery Toi o Tamaki at the foot of Albert Park: the French Renaissance gallery and library of 1887
 * (Grainger and D'Ebro), two rendered wings with steep slate pavilion roofs meeting in a clock tower at the corner of
 * Kitchener and Wellesley Streets, and the extension of 2011 (fjmt and Archimedia), whose glass atrium and forecourt stand
 * under tree-like canopies of kauri.
 *
 * Frame (footprint.json): origin in the middle of the gallery, +Z towards Kitchener Street (west-north-west), +X along the
 * street towards the clock tower; Y = 0 is the ground tile's height at the origin, the street falls from about +1 at the
 * far left to -3.4 at the tower. The plan follows the mapped building and its mapped parts. Heights were fitted to four
 * photographs with the plan for scale and agree with the mapped heights to about half a metre.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { lineWidth, write } from './letters.mjs';
import { DOWN, SIDES, TAU, UP, arch, bars, block, crest, dash, face, faces, flat, headAt, lid, looking, mix, mould, offset, pane, pick, range, rect, rod, shift, strip, stud, stud2, surround, turn, wall } from './parts.mjs';

export const surfaces = {
  render: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.8 },
  deck: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  kauri: { slot: 'trim', graph: 'wood_plain', roughness: 0.55 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18 },
};
const RENDER = rgb('cdc6be'),
  PALE = rgb('d9d3cb'),
  SHADE = rgb('b9b2aa'),
  JOINT = rgb('a59e97'),
  DOME = rgb('cfcac1'),
  SLATE = rgb('8a848c'),
  HIP = rgb('a9b7a0'),
  LEAD = rgb('97a594'),
  RUST = rgb('5e463d'),
  DARK = rgb('33383c'),
  SASH = rgb('5b6468'),
  DOOR = rgb('27413f'),
  IRON = rgb('2a2d2e'),
  WHITE = rgb('eeece6'),
  DIAL = rgb('f1efe8'),
  LIME = rgb('d3c9bb'),
  LINE = rgb('e6dfd4'),
  GREY = rgb('b7babd'),
  METAL = rgb('9fa4a8'),
  GLASS = rgb('7c8f90'),
  GLASS2 = rgb('6f8486'),
  INNER = rgb('2c2f30'),
  STEEL = rgb('b9c0c0'),
  KAURI = rgb('b06a2c'),
  KAURI2 = rgb('a5622a'),
  KAURI3 = rgb('bb7534'),
  BLACK = rgb('303133'),
  FLOOR = rgb('c9c6bf');

const FOOT = -6,
  E = 10.7, // gutter of the pavilions
  FR = 9.65, // foot of the frieze
  MC = 6.3, // top of the middle cornice
  CAP = 5, // top of the lower pilasters
  SILL = 1.3, // string under the lower windows
  RIDGE = 17.9;

/** Two wings: Kitchener Street in the model's own axes, Wellesley Street turned 62 degrees from it. */
const K = (x, z) => [x, z];
const W = (u, q) => [33.6 + 0.4720 * u + 0.8816 * q, 1.9 - 0.8816 * u + 0.4720 * q];
const wingFace = (u, q) => facade(W(u, q), [0.4720, -0.8816]);

const KRING = [[-26, 8.4], [-26, 20.7], [-17.5, 20.7], [-17.5, 17.7], [-8, 17.7], [-8, 19.7], [-1, 19.7], [-1, 17.7], [9.1, 17.7], [9.1, 21], [18.5, 21], [18.5, 8.4]];
const WRING = [[-8.64, -9], [-8.64, 1.4], [0, 1.4], [0, 0], [16.1, 0], [16.1, 1.7], [24.6, 1.7], [24.6, -12.9], [0, -12.9], [0, -9]].map(([u, q]) => W(u, q));

// ---------------------------------------------------------------------------------------------- the old gallery's walls

/** A window: pane set back in the wall, reveal, sash bars. */
function sash(out, F, h, d, { back = 0.22, glass = DARK, mid = 0.55, mullion = 0 } = {}) {
  if (d < 2) return flat(out, 'glass', F, h.u - h.half, h.u + h.half, h.low, h.spring + (h.kind === 'round' ? h.half * 0.8 : 0), 0.03, glass);
  const line = arch(h, pick(d, 1, 1, 2, 5));
  strip(out, 'trim', F, line, line, 0, -back, SHADE);
  flat(out, 'trim', F, h.u - h.half, h.u + h.half, h.low, h.low + 0.001, 0, SHADE);
  quad4(out, 'trim', F.P(h.u - h.half, h.low, 0), F.P(h.u + h.half, h.low, 0), F.P(h.u + h.half, h.low, -back), F.P(h.u - h.half, h.low, -back), SHADE);
  pane(out, 'glass', F, line, -back, glass, h.kind);
  if (mullion) stud(out, 'trim', F, h.u - mullion / 2, h.u + mullion / 2, h.low, h.spring, -back, -0.02, PALE, { top: false });
  if (d > 2) bars(out, 'paint', F, line, [], [mix(h.low, h.spring, mid)], 0.09, -back, -back + 0.06, SASH);
}
const flatHole = (u, half, low, top) => ({ u, half, low, spring: top, kind: 'flat', rise: 0 });
const roundHole = (u, half, low, spring) => ({ u, half, low, spring, kind: 'round', rise: half });

/** A Corinthian pilaster reduced to base, shaft and flaring capital. */
function pilaster(out, F, u, y, Y, w, d) {
  const h = w / 2;
  if (d < 2) return d ? flat(out, 'trim', F, u - h, u + h, y, Y, 0.06, PALE) : null;
  stud(out, 'render', F, u - h, u + h, y, Y, 0, 0.12, PALE, { top: false });
  if (d < 3) return stud(out, 'trim', F, u - h - 0.06, u + h + 0.06, Y - 0.4, Y, 0, 0.18, PALE, { bottom: true, top: false });
  stud(out, 'trim', F, u - h - 0.07, u + h + 0.07, y, y + 0.16, 0, 0.19, PALE);
  stud(out, 'trim', F, u - h - 0.03, u + h + 0.03, Y - 0.46, Y - 0.4, 0, 0.15, PALE, { bottom: true });
  stud(out, 'trim', F, u - h - 0.02, u + h + 0.02, Y - 0.4, Y - 0.2, 0, 0.17, SHADE, { top: false });
  stud(out, 'trim', F, u - h - 0.06, u + h + 0.06, Y - 0.22, Y - 0.08, 0, 0.21, PALE, { bottom: true, top: false });
  stud(out, 'trim', F, u - h - 0.1, u + h + 0.1, Y - 0.08, Y, 0, 0.24, PALE, { bottom: true, top: false });
}
/** The low curved hood with two scrolls over a basement window. */
function hood(out, F, u, half, y, d) {
  if (d < 2) return;
  const line = arch({ u, half, low: y, spring: y, kind: 'segment', rise: 0.42 }, 2);
  pane(out, 'trim', F, line, 0.1, SHADE, 'segment');
  strip(out, 'trim', F, line, line, 0, 0.22, PALE);
  strip(out, 'trim', F, line, line.map(([a, b]) => [u + (a - u) * 0.86, y + (b - y) * 0.7]), 0.22, 0.22, PALE);
  if (d > 2) for (const s of SIDES) disc(out, 'trim', shift(F, 0.24), u + s * 0.24, y + 0.16, 0.15, 8, PALE);
}
function disc(out, slot, F, u, y, r, n, color, r2 = r) {
  const p = range(n).map((i) => [u + r * Math.cos((i / n) * TAU), y + r2 * Math.sin((i / n) * TAU)]);
  for (const i of range(n - 2)) tri(out, slot, F.P(...p[0], 0), F.P(...p[i + 1], 0), F.P(...p[i + 2], 0), color);
}
/** Joints of the banded stonework at the foot of the walls. */
function joints(out, F, a, b, y, Y, holes, d) {
  if (d < 3) return;
  for (let v = y; v < Y; v += 0.5) {
    let u = a;
    for (const h of [...holes].sort((p, q) => p.u - q.u)) {
      const top = headAt(arch(h, 3), h.u);
      if (v < h.low - 0.02 || v > top + 0.05) continue;
      flat(out, 'trim', F, u, h.u - h.half - 0.12, v, v + 0.045, 0.012, JOINT);
      u = h.u + h.half + 0.12;
    }
    if (b - u > 0.05) flat(out, 'trim', F, u, b, v, v + 0.045, 0.012, JOINT);
  }
}

/** The face of a pavilion on the street: single window, pair, single, between pilasters. */
function pavilionFront(out, F, L, d, ground, { basement = true, sign = '' } = {}) {
  const m = L / 2,
    p = L * 0.277,
    ends = [0.38, 1.02];
  const upper = [flatHole(m - p, 0.45, 7.15, 9.4), flatHole(m, 0.97, 7.15, 9.4), flatHole(m + p, 0.45, 7.15, 9.4)],
    lower = [flatHole(m - p, 0.45, 1.5, 4.5), flatHole(m, 0.97, 1.5, 4.5), flatHole(m + p, 0.45, 1.5, 4.5)],
    base = basement ? [m - p, m, m + p].map((u) => flatHole(u, 0.46, Math.max(ground + 0.45, -2.9), -0.45)) : [];
  wall(out, 'render', F, 0, L, FOOT, E - 0.3, d > 1 ? [...upper, ...lower, ...base] : [], RENDER, { steps: 1 });
  for (const h of [...upper, ...lower]) sash(out, F, h, d, { mullion: h.half > 0.6 ? 0.2 : 0, mid: h.low < 5 ? 0.68 : 0.5 });
  for (const h of base) { sash(out, F, h, d); hood(out, F, h.u, 0.9, 0.2, d); }
  for (const u of [...ends, m - L * 0.165, m + L * 0.165, L - ends[1], L - ends[0]]) {
    pilaster(out, F, u, SILL + 0.1, CAP, 0.44, d);
    pilaster(out, F, u, 7, FR, 0.38, d);
  }
  joints(out, F, 0, L, -2.9, -0.2, base, d);
  if (sign && d > 2) write(out, 'paint', F, sign, m, 5.24, 0.3, 0.03, IRON);
}
/** The wall between two pavilions: arched windows below, pairs above. */
function range3(out, F, L, n, d, ground, { porch = -1 } = {}) {
  const at = (i) => (L * (i + 0.5)) / n;
  const upper = range(n).map((i) => flatHole(at(i), 0.84, 7.15, 9.2)),
    lower = range(n).map((i) => roundHole(at(i), 0.72, 1.5, 3.5)),
    base = range(n).map((i) => flatHole(at(i), 0.46, Math.max(ground(at(i)) + 0.45, -2.9), -0.45)).filter((h) => h.spring - h.low > 0.5);
  wall(out, 'render', F, 0, L, FOOT, E - 0.3, d > 1 ? [...upper, ...lower, ...base] : [], RENDER, { steps: pick(d, 1, 1, 2, 4) });
  for (const h of upper) sash(out, F, h, d, { mullion: 0.18, mid: 0.5 });
  range(n).forEach((i) => {
    const h = lower[i];
    sash(out, F, h, d, { mid: 0.95 });
    if (d > 1) surround(out, 'trim', F, { ...h, low: 3.4 }, 0.24, 0.08, PALE, pick(d, 1, 1, 2, 4));
    if (i !== porch) hood(out, F, h.u, 0.8, 0.2, d);
  });
  for (const h of base) sash(out, F, h, d);
  for (const i of range(n + 1)) {
    const u = Math.min(L - 0.3, Math.max(0.3, (L * i) / n));
    pilaster(out, F, u, SILL + 0.1, CAP, 0.4, d);
    pilaster(out, F, u, 7, FR, 0.34, d);
  }
  joints(out, F, 0, L, -2.9, -0.2, base, d);
}
/** The entrance pavilion: two tall arched doorways under round lights. */
function entrance(out, F, L, d) {
  const m = L / 2,
    doors = SIDES.map((s) => roundHole(m + s * 1.05, 0.62, -2.35, 0.55)),
    ovals = SIDES.map((s) => ({ u: m + s * 1.05, half: 0.36, low: 2.2, spring: 2.2, kind: 'round', rise: 0.36 }));
  const upper = [flatHole(m, 0.9, 7.15, 9.4)];
  wall(out, 'render', F, 0, L, FOOT, 5.2, d > 1 ? doors : [], RENDER, { steps: pick(d, 1, 1, 2, 4) });
  wall(out, 'render', F, 0, L, 5.2, E - 0.3, d > 1 ? upper : [], RENDER, { steps: 1 });
  for (const h of doors) {
    sash(out, F, h, d, { back: 0.5, glass: IRON });
    if (d > 1) surround(out, 'trim', F, h, 0.2, 0.1, PALE, pick(d, 1, 1, 2, 4));
  }
  for (const h of upper) sash(out, F, h, d, { mullion: 0.2 });
  if (d > 1) for (const h of ovals) { disc(out, 'trim', shift(F, 0.06), h.u, 2.45, 0.6, pick(d, 4, 4, 8, 16), PALE, 0.74); disc(out, 'glass', shift(F, 0.075), h.u, 2.45, 0.36, pick(d, 4, 4, 8, 16), DARK, 0.5); }
  for (const u of [m - 2, m, m + 2]) pilaster(out, F, u, -2.4, 3.5, 0.3, d);
  if (d > 1) {
    for (const s of SIDES) hood(out, F, m + s * 1.05, 0.98, 3.7, d);
    stud(out, 'trim', F, m - 2.4, m + 2.4, 3.5, 3.72, 0, 0.3, PALE, { bottom: true });
    stud(out, 'trim', F, m - 2.4, m + 2.4, 4.6, 5.1, 0, 0.5, PALE, { bottom: true });
  }
  for (const u of [0.4, L - 0.4, m - 1.3, m + 1.3]) pilaster(out, F, u, 7, FR, 0.38, d);
}
/** The blind side of the north pavilion: a window at each end. */
function flank(out, F, L, d, ground) {
  const near = L - 2.3,
    far = 2.3,
    holes = [near, far].flatMap((u) => [flatHole(u, 0.45, 7.15, 9.4), flatHole(u, 0.45, 1.5, 4.5)]);
  wall(out, 'render', F, 0, L, FOOT, E - 0.3, d > 1 ? holes : [], RENDER, { steps: 1 });
  for (const h of holes) sash(out, F, h, d, { mid: h.low < 5 ? 0.68 : 0.5 });
  for (const u of [0.38, 1.02, 3.6, L - 3.6, L - 1.02, L - 0.38]) { pilaster(out, F, u, SILL + 0.1, CAP, 0.44, d); pilaster(out, F, u, 7, FR, 0.38, d); }
  joints(out, F, 0, L, ground, 0, [], d);
}

/** Strings and cornices carried round a wing. */
function bands(out, ring, d) {
  const row = (rows) => mould(out, 'trim', ring, rows, PALE);
  if (d === 0) { row([[0, E - 0.4], [0.5, E]]); return; }
  if (d === 1) { row([[0, MC - 0.8], [0.4, MC - 0.2], [0.4, MC], [0, MC]]); row([[0, FR], [0.5, E - 0.3], [0.5, E]]); return; }
  row([[0, -0.2], [0.09, -0.18], [0.09, 0.02], [0, 0.05]]);
  row([[0, SILL - 0.3], [0.12, SILL - 0.22], [0.18, SILL], [0, SILL + 0.02]]);
  row([[0, CAP], [0.12, CAP + 0.02], [0.12, CAP + 0.2], [0.02, CAP + 0.22], [0.02, MC - 0.72], [0.16, MC - 0.55], [0.22, MC - 0.4], [0.5, MC - 0.3], [0.52, MC - 0.08], [0.1, MC + 0.02], [0.1, 6.85], [0.17, 6.88], [0.17, 7], [0, 7.02]]);
  row([[0, FR], [0.1, FR + 0.02], [0.1, FR + 0.16], [0.03, FR + 0.18], [0.03, E - 0.36], [0.5, E - 0.3], [0.5, E - 0.16], [0.6, E - 0.12], [0.6, E]]);
  // Brackets under the eaves.
  for (const F of faces(ring)) {
    if (F.length < 1.5) continue;
    const n = Math.round(F.length / pick(d, 1, 1, 2.2, 0.78));
    for (const i of range(n)) {
      const u = ((i + 0.5) * F.length) / n;
      stud(out, 'trim', F, u - 0.08, u + 0.08, E - 0.62, E - 0.34, 0.03, 0.42, PALE, { bottom: true, top: false });
      if (d > 2) stud(out, 'trim', F, u - 0.08, u + 0.08, E - 0.85, E - 0.62, 0.03, 0.2, PALE, { bottom: true, top: false });
    }
  }
}

function oldWalls(out, d) {
  const front = (x0, z) => facade([x0, z], [1, 0]);
  pavilionFront(out, front(-26, 20.7), 8.5, d, -1.2, { basement: false });
  pavilionFront(out, front(9.1, 21), 9.4, d, -3.3, { sign: 'ART GALLERY' });
  range3(out, front(-17.5, 17.7), 9.5, 3, d, (u) => -1.6 - u * 0.06);
  range3(out, front(-1, 17.7), 10.1, 3, d, () => -2.7);
  entrance(out, front(-8, 19.7), 7, d);
  flank(out, facade([-26, 8.4], [0, 1]), 12.3, d, -1);
  const plain = (F, L) => flat(out, 'render', F, 0, L, FOOT, E - 0.3, 0, RENDER);
  for (const [x, z0, z1, s] of [[-17.5, 20.7, 17.7, 1], [-8, 17.7, 19.7, -1], [-1, 19.7, 17.7, 1], [9.1, 17.7, 21, -1], [18.5, 21, 8.4, 1]]) plain(facade([x, z0], [0, -s]), Math.abs(z1 - z0));
  plain(facade([18.5, 8.4], [-1, 0]), 44.5);
  // Wellesley Street.
  pavilionFront(out, wingFace(-8.64, 1.4), 8.64, d, -2.7);
  pavilionFront(out, wingFace(16.1, 1.7), 8.5, d, -1.0);
  range3(out, wingFace(0, 0), 16.1, 5, d, (u) => -2.4 + u * 0.075, { porch: 2 });
  for (const [a, b] of [[[-8.64, -9], [-8.64, 1.4]], [[0, 1.4], [0, 0]], [[16.1, 0], [16.1, 1.7]], [[24.6, 1.7], [24.6, -12.9]], [[24.6, -12.9], [0, -12.9]], [[0, -12.9], [0, -9]], [[0, -9], [-8.64, -9]]]) {
    const p = W(...a),
      q = W(...b);
    plain(facade(p, [q[0] - p[0], q[1] - p[1]]), Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  bands(out, KRING, d);
  bands(out, WRING, d);
  // The porch bay in the middle of the Wellesley Street range, with a balcony.
  const F = wingFace(8.05, 0);
  if (d > 0) {
    const G = shift(F, 1.5);
    stud(out, 'render', F, -1.75, 1.75, FOOT, MC + 0.1, 0, 1.5, RENDER);
    if (d > 1) {
      const h = roundHole(0, 0.72, 1.5, 3.5);
      pane(out, 'glass', G, arch(h, pick(d, 1, 1, 2, 5)), 0.02, DARK, 'round');
      surround(out, 'trim', G, h, 0.24, 0.1, PALE, pick(d, 1, 1, 2, 4));
      for (const s of SIDES) pilaster(out, G, s * 1.4, SILL + 0.1, CAP, 0.42, d);
      const path = [[-1.75, 0], [-1.75, 1.5], [1.75, 1.5], [1.75, 0]].map(([u, q]) => { const p = F.P(u, 0, q); return [p[0], p[2]]; });
      for (const rows of [[[0, SILL - 0.3], [0.18, SILL], [0, SILL + 0.02]], [[0, CAP], [0.12, CAP + 0.1], [0.02, CAP + 0.22], [0.02, MC - 0.72], [0.5, MC - 0.3], [0.52, MC - 0.08], [0.1, MC + 0.02], [0.1, 7], [0.2, 7.02], [0.2, 7.15], [-0.12, 7.15], [-0.12, MC]]]) mould(out, 'trim', path, rows, PALE, { closed: false });
      flat(out, 'paint', G, -0.5, 0.5, -1.6, 0.2, 0.02, DOOR);
    }
  }
}

// ----------------------------------------------------------------------------------------------- roofs of the old wings

/** A steep pavilion roof with a kick at the eaves, a flat top and copper hips. `at` maps (u, q) to the plan. */
function mansard(out, at, u0, q0, u1, q1, inset, top, d) {
  const ring = [[u0, q1], [u1, q1], [u1, q0], [u0, q0]].map(([u, q]) => at(u, q)),
    rows = d < 1 ? [[0.5, E], [-inset, top]] : d < 2 ? [[0.55, E], [-0.35, E + 0.95], [-inset, top]] : d < 3 ? [[0.62, E], [-0.1, E + 0.6], [-0.75, E + 1.6], [-inset, top]] : [[0.62, E], [0.12, E + 0.35], [-0.35, E + 0.95], [-0.95, E + 2], [-inset, top]];
  mould(out, 'slate', ring, rows, SLATE, { top: true, topSlot: 'deck', topColor: METAL });
  if (d < 1) return;
  const lines = rows.map(([o, y]) => offset(ring, o).map(([x, z]) => [x, y, z]));
  if (d > 1) for (const i of range(4)) for (const j of range(rows.length - 1)) rod(out, 'deck', lines[j][i], lines[j + 1][i], 0.13, 0.13, HIP);
  const crown = lines.at(-1);
  if (d > 2) for (const i of range(4)) rod(out, 'paint', crown[i], crown[(i + 1) % 4], 0.09, 0.09, IRON);
  for (const [x, y, z] of crown) turn(out, 'paint', [x, z], d > 2 ? [[y, 0.12], [y + 0.5, 0.12], [y + 0.52, 0.17], [y + 0.62, 0.09], [y + 1.25, 0.07], [y + 1.35, 0.12], [y + 1.5, 0.02]] : [[y, 0.12], [y + 1.4, 0.05]], pick(d, 3, 3, 4, 8), WHITE);
}
/** A low ridge roof between two pavilions with an iron cresting. */
function ridgeRoof(out, at, u0, u1, q0, q1, top, d) {
  const m = (q0 + q1) / 2,
    P = (u, q, y) => { const [x, z] = at(u, q); return [x, y, z]; };
  face(out, 'slate', [P(u0, q1 + 0.6, E), P(u1, q1 + 0.6, E), P(u1, m, top), P(u0, m, top)], UP, SLATE);
  face(out, 'slate', [P(u0, q0 - 0.6, E), P(u1, q0 - 0.6, E), P(u1, m, top), P(u0, m, top)], UP, SLATE);
  const [a, b] = [at(u0, m), at(u1, m)];
  for (const [u, s] of [[u0, -1], [u1, 1]]) face(out, 'render', [P(u, q0 - 0.6, E), P(u, q1 + 0.6, E), P(u, m, top)], [s * (b[0] - a[0]), 0, s * (b[1] - a[1])], RENDER);
  if (d > 2) crest(out, 'paint', facade(at(u0, m), [at(u1, m)[0] - at(u0, m)[0], at(u1, m)[1] - at(u0, m)[1]]), 0, Math.abs(u1 - u0), top - 0.05, { step: 0.5, high: 0.45, thick: 0.05, shape: [[0.5, 0], [0.5, 0.3], [0.12, 0.42], [0.12, 0.8], [0, 1]], color: IRON }, d);
}
/** A pediment standing on a wall: triangular, or a low arc. */
function pediment(out, slot, F, u, y, half, rise, d0, d1, color, kind = 'gable', steps = 3) {
  const line = kind === 'gable' ? [[u - half, y], [u, y + rise], [u + half, y]] : arch({ u, half, low: y, spring: y, kind: 'segment', rise }, steps),
    inner = line.map(([a, b]) => [u + (a - u) * 0.8, y + 0.04 + (b - y) * 0.68]);
  strip(out, slot, F, line, line, d0, d1, color);
  strip(out, slot, F, line, inner, d1, d1, color);
  pane(out, slot, F, inner, d1 - 0.12, SHADE);
  strip(out, slot, F, inner, inner, d1, d1 - 0.12, SHADE);
  quad4(out, slot, F.P(u - half, y, d1), F.P(u + half, y, d1), F.P(u + half * 0.8, y + 0.04, d1), F.P(u - half * 0.8, y + 0.04, d1), color);
  quad4(out, slot, F.P(u - half, y, d0), F.P(u + half, y, d0), F.P(u + half, y, d1), F.P(u - half, y, d1), color);
}
/** The aedicule dormer over the eaves of a pavilion, with scrolled wings and a pediment. */
function dormer(out, F, u, d, { urn = false } = {}) {
  const G = shift(F, -0.1),
    a = E - 0.05;
  if (d === 0) { stud(out, 'render', G, u - 1.1, u + 1.1, a, a + 4.6, -2.2, 0, RENDER); return; }
  stud(out, 'render', G, u - 1.85, u + 1.85, a, a + 0.75, -1.3, 0, RENDER);
  const h = flatHole(u, 0.48, a + 0.85, a + 3.2);
  wall(out, 'render', G, u - 1.08, u + 1.08, a + 0.75, a + 3.55, d > 1 ? [h] : [], RENDER, { steps: 1 });
  sash(out, G, h, d, { back: 0.3 });
  for (const s of SIDES) {
    flat(out, 'render', G.normal && s > 0 ? facade([G.P(u + 1.08, 0, 0)[0], G.P(u + 1.08, 0, 0)[2]], [-G.normal[0], -G.normal[1]]) : facade([G.P(u - 1.08, 0, -0.8)[0], G.P(u - 1.08, 0, -0.8)[2]], G.normal), 0, 0.8, a + 0.75, a + 3.55, 0, RENDER);
    if (d > 1) pilaster(out, G, u + s * 0.82, a + 0.78, a + 3.55, 0.36, d);
    // Wing with a small niche and a scroll over it.
    const [l, r] = s > 0 ? [u + 1.08, u + 1.75] : [u - 1.75, u - 1.08];
    stud(out, 'render', G, l, r, a + 0.75, a + 2.35, -0.6, -0.05, RENDER);
    stud(out, 'trim', G, l - (s < 0 ? 0.08 : 0), r + (s > 0 ? 0.08 : 0), a + 2.2, a + 2.38, -0.62, 0.06, PALE, { bottom: true });
    if (d > 1) flat(out, 'glass', G, u + s * 1.4 - 0.14, u + s * 1.4 + 0.14, a + 1, a + 1.95, -0.03, DARK);
    if (d > 1) {
      const c = [[u + s * 1.08, a + 2.38], [u + s * 1.7, a + 2.38], [u + s * 1.4, a + 2.6], [u + s * 1.22, a + 3], [u + s * 1.08, a + 3.45]];
      face(out, 'trim', c.map(([p, y]) => G.P(p, y, -0.08)), [G.normal[0], 0, G.normal[1]], PALE);
      const edge = s > 0 ? c.slice(1).reverse() : c.slice(1);
      strip(out, 'trim', G, edge, edge, -0.5, -0.08, PALE);
      face(out, 'trim', c.map(([p, y]) => G.P(p, y, -0.5)), [-G.normal[0], 0, -G.normal[1]], PALE);
    }
  }
  stud(out, 'trim', G, u - 1.2, u + 1.2, a + 3.55, a + 3.8, -0.8, 0.14, PALE, { bottom: true });
  stud(out, 'trim', G, u - 1.36, u + 1.36, a + 3.8, a + 4.02, -0.85, 0.28, PALE, { bottom: true });
  if (d > 1) pediment(out, 'trim', G, u, a + 4.02, 1.36, 0.72, -0.85, 0.28, PALE);
  else face(out, 'trim', [G.P(u - 1.36, a + 4.02, 0.28), G.P(u + 1.36, a + 4.02, 0.28), G.P(u, a + 4.74, 0.28)], [G.normal[0], 0, G.normal[1]], PALE);
  // Roof of the pediment and the lower roof that runs back to the slates.
  for (const s of SIDES) face(out, 'deck', [G.P(u + s * 1.42, a + 4.03, 0.3), G.P(u + s * 1.42, a + 4.03, -0.85), G.P(u, a + 4.78, -0.85), G.P(u, a + 4.78, 0.3)], UP, HIP);
  face(out, 'trim', [G.P(u - 1.36, a + 3.6, -0.85), G.P(u + 1.36, a + 3.6, -0.85), G.P(u + 1.36, a + 4.02, -0.85), G.P(u, a + 4.74, -0.85), G.P(u - 1.36, a + 4.02, -0.85)], [-G.normal[0], 0, -G.normal[1]], PALE);
  stud(out, 'paint', G, u - 0.95, u + 0.95, a + 0.7, a + 3.6, -2.7, -0.7, RUST, { top: false });
  stud(out, 'deck', G, u - 1.05, u + 1.05, a + 3.5, a + 3.72, -2.75, -0.7, HIP, { bottom: true });
  if (urn && d > 1) { const [x, , z] = G.P(u, 0, -0.2); turn(out, 'trim', [x, z], [[a + 4.6, 0.12], [a + 4.95, 0.12], [a + 5.05, 0.3], [a + 5.3, 0.32], [a + 5.35, 0.12], [a + 5.5, 0.08]], pick(d, 4, 4, 5, 10), PALE); }
}
function oldRoofs(out, d) {
  mansard(out, K, -26, 8.4, -17.5, 20.7, 3.65, RIDGE, d);
  mansard(out, K, 9.1, 8.6, 18.5, 21, 3.7, RIDGE, d);
  mansard(out, K, -8, 9.9, -1, 19.7, 3.1, 17.3, d);
  mansard(out, W, -8.64, -8.9, 0, 1.4, 3.7, RIDGE, d);
  mansard(out, W, 16.1, -12.9, 24.6, 1.7, 3.65, RIDGE, d);
  const at = (u, q) => K(u, q);
  for (const [a, b] of [[-18, -7], [-2, 10]]) ridgeRoof(out, at, a, b, 8.4, 17.7, 14.1, d);
  ridgeRoof(out, W, -1, 17, -12.9, 0, 14.1, d);
  // The rear slope runs on behind the middle pavilion.
  const up = E + ((10.9 - 7.8) * (14.1 - E)) / 5.25;
  face(out, 'slate', [[-7, E, 7.8], [-2, E, 7.8], [-2, up, 10.9], [-7, up, 10.9]], UP, SLATE);
  dormer(out, facade([-21.75, 20.7], [1, 0]), 0, d);
  dormer(out, facade([13.8, 21], [1, 0]), 0, d);
  dormer(out, facade([-4.5, 19.7], [1, 0]), 0, d, { urn: true });
  dormer(out, wingFace(-4.32, 1.4), 0, d);
  dormer(out, wingFace(20.35, 1.7), 0, d);
}

// ------------------------------------------------------------------------------------------------- clock tower and turret

const TX = 20.45,
  TZ = 14.4;
/** Eight-sided plan: four broad faces towards the axes, four narrow ones at the corners. */
const oct = (r, h) => [[h, r], [r, h], [r, -h], [h, -r], [-h, -r], [-r, -h], [-r, h], [-h, r]].map(([x, z]) => [TX + x, TZ + z]);
const card = (r) => [facade([TX, TZ + r], [1, 0]), facade([TX + r, TZ], [0, -1]), facade([TX, TZ - r], [-1, 0]), facade([TX - r, TZ], [0, 1])];
const corner = (r, h) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => { const m = (r + h) / 2; return facade([TX + a * m, TZ + b * m], [b, -a]); });

function shaft(out, r, h, y, Y, holes, d) {
  const R = oct(r, h);
  for (const F of faces(R)) {
    const broad = Math.abs(F.length - 2 * h) < 0.02 && (Math.abs(F.along[0]) < 0.01 || Math.abs(F.along[1]) < 0.01);
    wall(out, 'render', F, 0, F.length, y, Y, broad && d > 1 ? holes.map((o) => ({ ...o, u: o.u + F.length / 2 })) : [], RENDER, { steps: pick(d, 1, 1, 2, 4) });
  }
}
function tower(out, d) {
  const steps = pick(d, 1, 1, 3, 6);
  const R1 = 3.65,
    H1 = 1.95;
  const doorway = roundHole(0, 1.25, -3.6, 0.15);
  for (const F of faces(oct(R1, H1))) {
    const front = F.normal[1] > 0.99 || F.normal[0] > 0.99,
      m = F.length / 2,
      holes = front ? [{ ...doorway, u: m }, flatHole(m, 0.48, 6.6, 8.7)] : [];
    wall(out, 'render', F, 0, F.length, FOOT, 10.3, d > 1 ? holes : [], RENDER, { steps });
    if (Math.abs(F.normal[0]) > 0.1 && Math.abs(F.normal[1]) > 0.1) joints(out, F, 0.08, F.length - 0.08, -2.9, 10, [], d);
    if (!front) continue;
    const G = { ...F, P: (u, y, q = 0) => F.P(u + m, y, q) };
    if (d < 2) { flat(out, 'paint', G, -1.2, 1.2, -4, 1.1, 0.03, DOOR); if (d) flat(out, 'glass', G, -0.48, 0.48, 6.6, 8.7, 0.03, DARK); }
    else {
      const line = arch(doorway, steps);
      strip(out, 'trim', G, line, line, 0, -0.45, SHADE);
      pane(out, 'paint', G, line, -0.45, DOOR, 'round');
      surround(out, 'trim', G, { ...doorway, low: -3.6 }, 0.42, 0.14, PALE, steps);
      if (d > 2) {
        for (const u of [-0.62, 0.62]) for (const [a, b] of [[-3.1, -1.7], [-1.5, 0]]) stud(out, 'paint', G, u - 0.42, u + 0.42, a, b, -0.45, -0.4, DOOR, { bottom: true });
        stud(out, 'paint', G, -1.25, 1.25, 0.12, 0.26, -0.45, -0.36, DOOR, { bottom: true });
        stud(out, 'trim', G, -0.2, 0.2, 1.35, 2.2, 0, 0.24, PALE, { bottom: true });
      }
      sash(out, G, flatHole(0, 0.48, 6.6, 8.7), d);
      for (const s of SIDES) pilaster(out, G, s * 0.78, 6.5, 9.05, 0.34, d);
      stud(out, 'trim', G, -1.15, 1.15, 9.05, 9.35, 0, 0.24, PALE, { bottom: true });
      pediment(out, 'trim', G, 0, 9.35, 1.3, 0.75, 0, 0.36, PALE);
      if (d > 2) for (const s of SIDES) disc(out, 'trim', shift(G, 0.38), s * 0.27, 9.72, 0.24, 12, PALE);
    }
    // Oriel on a tapering corbel.
    if (d > 0) {
      const plan = [[-1.5, 0], [-0.9, 1], [0.9, 1], [1.5, 0]],
        rows = d < 2 ? [[2.4, 0.15], [3.3, 1], [6.45, 1]] : [[2.35, 0.1], [2.55, 0.3], [2.7, 0.42], [3.1, 0.86], [3.2, 1.05], [3.4, 1.05], [3.45, 0.98], [6.2, 0.98], [6.25, 1.05], [6.45, 1.05]];
      const at = ([u, q], [y, s]) => G.P(u * s, y, q * s);
      for (const j of range(rows.length - 1)) for (const i of range(3)) quad4(out, 'render', at(plan[i], rows[j]), at(plan[i + 1], rows[j]), at(plan[i + 1], rows[j + 1]), at(plan[i], rows[j + 1]), rows[j + 1][1] > 1 ? PALE : RENDER);
      const top = rows.at(-1);
      face(out, 'trim', plan.map((p) => at(p, top)), UP, PALE);
      if (d > 2) flat(out, 'trim', shift(G, 1.0), -0.5, 0.5, 3.8, 4.9, 0.01, PALE);
    }
  }
  const o1 = oct(R1, H1);
  if (d < 1) { shaft(out, 3.4, 1.85, 10.3, 24.2, [], 0); mould(out, 'trim', oct(3.1, 1.75), [[0.2, 24], [0.45, 24.4], [0.45, 24.8]], PALE, { top: true }); mould(out, 'trim', oct(3.4, 1.85), [[0, 18.9], [0.45, 19.3], [0.45, 19.65], [0, 19.7]], PALE); }
  else {
    if (d > 1) for (const y of [0.05, 5.7]) mould(out, 'trim', o1, [[0, y - 0.12], [0.14, y - 0.06], [0.2, y + 0.18], [0, y + 0.22]], PALE);
    mould(out, 'trim', o1, [[0, 10], [0.12, 10.05], [0.32, 10.28], [0.32, 10.45], [-0.2, 10.47]], PALE);
    lid(out, 'trim', oct(R1, H1), 10.46, PALE);
    const s3 = [3.45, 1.88],
      s4 = [3.35, 1.85],
      s5 = [3.08, 1.72];
    shaft(out, ...s3, 10.4, 14.85, [roundHole(0, 0.42, 12, 13.2)], d);
    mould(out, 'trim', oct(...s3), [[0, 14.6], [0.14, 14.72], [0.4, 14.95], [0.4, 15.18], [-0.1, 15.24]], PALE);
    shaft(out, ...s4, 15.2, 19.1, [flatHole(0, 0.48, 16.5, 18.7)], d);
    mould(out, 'trim', oct(...s4), [[0, 19], [0.14, 19.1], [0.42, 19.3], [0.42, 19.55], [-0.27, 19.66]], PALE);
    shaft(out, ...s5, 19.6, 24.2, [], d);
    if (d > 1) mould(out, 'trim', oct(...s5), [[0, 20.95], [0.13, 21], [0.13, 21.15], [0, 21.2]], PALE);
    mould(out, 'trim', oct(...s5), [[0, 23.95], [0.14, 24.05], [0.42, 24.35], [0.42, 24.6], [0.1, 24.75]], PALE, { top: true });
    // Openings, pediments and dials of the upper stages.
    for (const F of card(s3[0])) { sash(out, F, roundHole(0, 0.42, 12, 13.2), d); if (d > 1) { surround(out, 'trim', F, roundHole(0, 0.42, 12, 13.2), 0.12, 0.05, PALE, steps); for (const s of SIDES) pilaster(out, F, s * 0.9, 10.5, 14.6, 0.34, d); } }
    for (const F of card(s4[0])) {
      sash(out, F, flatHole(0, 0.48, 16.5, 18.7), d);
      if (d > 1) {
        for (const s of SIDES) { pilaster(out, F, s * 0.8, 15.7, 19, 0.36, d); if (d > 2) { stud(out, 'trim', F, s * 1.35 - 0.3, s * 1.35 + 0.3, 17.55, 17.75, 0, 0.16, PALE, { bottom: true }); pane(out, 'trim', F, arch(roundHole(s * 1.35, 0.17, 16.5, 17.2), 3), 0.02, SHADE, 'round'); } }
        stud(out, 'trim', F, -1.45, 1.45, 15.45, 15.7, 0, 0.16, PALE, { bottom: true });
        stud(out, 'trim', F, -1.3, 1.3, 19.05, 19.6, 0, 0.62, PALE, { bottom: true });
        pediment(out, 'trim', F, 0, 19.6, 1.4, 0.72, -0.3, 0.64, PALE, 'arc', d > 2 ? 4 : 2);
      }
    }
    if (d > 1) for (const F of corner(...s4)) pediment(out, 'trim', F, 0, 19.6, 1.1, 0.5, -0.4, 0.44, PALE);
    for (const F of card(s5[0])) {
      const n = pick(d, 6, 8, 14, 32);
      if (d > 1) disc(out, 'trim', shift(F, 0.05), 0, 22.55, 1.14, n, PALE);
      disc(out, 'paint', shift(F, 0.07), 0, 22.55, 0.96, n, DIAL);
      if (d > 2) {
        for (const i of range(12)) { const a = (i / 12) * TAU; dash(out, 'paint', F, [0.68 * Math.sin(a), 22.55 + 0.68 * Math.cos(a)], [0.88 * Math.sin(a), 22.55 + 0.88 * Math.cos(a)], 0.045, 0.085, IRON); }
        dash(out, 'paint', F, [0, 22.55], [0.36, 22.86], 0.05, 0.1, IRON);
        dash(out, 'paint', F, [0.05, 22.53], [-0.66, 22.8], 0.035, 0.095, IRON);
      } else if (d > 1) { dash(out, 'paint', F, [0, 22.55], [0.36, 22.86], 0.06, 0.1, IRON); dash(out, 'paint', F, [0, 22.55], [-0.66, 22.8], 0.05, 0.095, IRON); }
      if (d > 1) pediment(out, 'trim', F, 0, 24.62, 1.62, 0.95, -0.3, 0.46, PALE);
      else face(out, 'trim', [F.P(-1.6, 24.6, 0.4), F.P(1.6, 24.6, 0.4), F.P(0, 25.5, 0.4)], [F.normal[0], 0, F.normal[1]], PALE);
    }
    if (d > 1) for (const F of corner(...s5)) { const h = roundHole(0, 0.38, 21.35, 22.75); pane(out, 'trim', F, arch(h, steps), 0.015, SHADE, 'round'); surround(out, 'trim', F, { ...h, low: 22.6 }, 0.17, 0.1, PALE, steps); }
    // Four fluted caps over the corner piers.
    for (const F of corner(R1 - 0.55, H1 - 0.3)) { const [x, , z] = F.P(0, 0, 0); turn(out, 'trim', [x, z], d < 3 ? [[10.45, 0.72], [11.4, 0.74], [12.2, 0.2], [13.05, 0.05]] : [[10.45, 0.66], [10.6, 0.76], [11.3, 0.78], [11.8, 0.62], [12.15, 0.34], [12.35, 0.13], [12.7, 0.1], [12.8, 0.17], [12.95, 0.14], [13.1, 0.03]], pick(d, 4, 5, 8, 16), DOME); }
  }
  // Dome, lucarnes, flagstaff.
  const at = [TX, TZ];
  turn(out, 'trim', at, d < 2 ? [[24.6, 2.75], [26.2, 2.5], [27.6, 1.15], [28.2, 0.45], [29.1, 0.3]] : [[24.7, 2.72], [25.5, 2.7], [26.1, 2.52], [26.7, 2.15], [27.2, 1.65], [27.6, 1.1], [27.95, 0.68], [28.4, 0.42], [29, 0.3], [29.05, 0.44], [29.2, 0.44]], pick(d, 8, 8, 12, 28), DOME);
  if (d > 0) for (const F of card(2.75)) {
    const h = roundHole(0, 0.72, 24.7, 26.45),
      line = arch(h, pick(d, 1, 2, 3, 6)),
      hole = arch(roundHole(0, 0.36, 25.5, 26.4), pick(d, 1, 1, 2, 5));
    pane(out, 'trim', F, line, 0, DOME, 'round');
    strip(out, 'trim', F, line, line, -1.9, 0, DOME);
    pane(out, 'glass', F, hole, 0.015, DARK, 'round');
  }
  turn(out, 'paint', at, d < 2 ? [[29.1, 0.25], [29.9, 0.2]] : [[29.2, 0.2], [29.4, 0.2], [29.5, 0.42], [29.75, 0.42], [29.85, 0.16], [30, 0.1]], pick(d, 4, 4, 6, 12), IRON);
  turn(out, 'paint', at, [[29.9, 0.07], [35, 0.035]], pick(d, 3, 3, 4, 6), WHITE);
}
function turret(out, d) {
  const at = [26.4, 10],
    n = pick(d, 6, 10, 16, 32),
    r = 2.3;
  turn(out, 'render', at, d < 2 ? [[FOOT, r], [10.2, r]] : [[FOOT, r + 0.08], [-2.4, r + 0.08], [-2.35, r], [-0.15, r], [-0.1, r + 0.12], [0.1, r + 0.12], [0.15, r], [5.7, r], [5.85, r + 0.18], [6.1, r + 0.2], [6.15, r], [9.6, r], [9.75, r + 0.1], [10.05, r + 0.24], [10.25, r + 0.24], [10.3, r - 0.15]], n, RENDER, { capTop: false });
  turn(out, 'trim', at, d < 2 ? [[10.1, r + 0.1], [11.4, 1.9], [12.2, 0.9], [13, 0.25], [14.4, 0.04]] : [[10.25, r - 0.05], [10.9, r - 0.02], [11.4, r - 0.3], [11.8, r - 0.75], [12.1, 1], [12.4, 0.62], [12.8, 0.34], [13.3, 0.18], [13.5, 0.15], [13.55, 0.25], [13.7, 0.25], [13.75, 0.13], [13.95, 0.2], [14.15, 0.17], [14.4, 0.02]], n, DOME);
  // The flat bay with a door, two windows and small pediments.
  const F0 = facade([at[0] + 0.7 * r, at[1] + 0.714 * r], [0.714, -0.7]),
    F = shift(F0, 0.12);
  if (d < 1) return;
  const holes = [flatHole(0, 0.55, -2.75, -0.55), flatHole(0, 0.42, 2, 4), flatHole(0, 0.42, 7.1, 9)];
  stud(out, 'render', F, -1.1, 1.1, FOOT, 10.1, -1.2, 0, RENDER);
  if (d < 2) { for (const h of holes) flat(out, h.low < 0 ? 'paint' : 'glass', F, h.u - h.half, h.u + h.half, h.low, h.spring, 0.02, h.low < 0 ? DOOR : DARK); return; }
  for (const h of holes) {
    flat(out, h.low < 0 ? 'paint' : 'glass', F, h.u - h.half, h.u + h.half, h.low, h.spring, 0.02, h.low < 0 ? DOOR : DARK);
    surround(out, 'trim', F, h, 0.14, 0.12, PALE, 1);
    if (h.low > 0) stud(out, 'trim', F, -0.75, 0.75, h.low - 0.24, h.low, 0, 0.2, PALE, { bottom: true });
  }
  pediment(out, 'trim', F, 0, 0.05, 1.25, 0.6, 0, 0.32, PALE, 'arc', d > 2 ? 4 : 2);
  pediment(out, 'trim', F, 0, 5.75, 1.25, 0.6, 0, 0.36, PALE);
  stud(out, 'trim', F, -1.2, 1.2, 5.5, 5.75, 0, 0.3, PALE, { bottom: true });
  stud(out, 'trim', F, -1.2, 1.2, 9.95, 10.28, -0.6, 0.2, PALE, { bottom: true });
}

// ------------------------------------------------------------------------------------------------------ the 2011 extension

const FL = 0.1, // forecourt
  POD = 5.45, // one canopy tree
  RIM = 11,
  HIGH = 18.4;
/** One canopy: a tree of kauri boards opening from the head of its trunk to a stepped square rim, a metal deck on top. */
function pod(out, x0, z0, x1, z1, cx, cz, rim, neck, d) {
  const gap = 0.16,
    R = rect(x0 + gap, z0 + 0.05, x1 - gap, z1 - 0.05);
  const lip = d < 2 ? [[-0.3, rim - 0.45], [0, rim]] : [[-0.6, rim - 0.55], [-0.6, rim - 0.44], [-0.4, rim - 0.43], [-0.4, rim - 0.3], [-0.2, rim - 0.29], [-0.2, rim - 0.16], [0, rim - 0.15], [0, rim]];
  mould(out, 'kauri', R, lip, KAURI, { top: true, topSlot: 'deck', topColor: GREY });
  const edge = offset(R, lip[0][0]),
    low = lip[0][1],
    n = pick(d, 1, 1, 2, 6),
    m = pick(d, 1, 1, 1, 4);
  // From the trunk the boards rise steeply, then flatten towards the rim.
  const at = (i, k, j) => {
    const a = edge[i],
      b = edge[(i + 1) % 4],
      t = j / m,
      s = k / n,
      sag = 0.35 * Math.sin(Math.PI * t) * Math.sin(Math.PI * s);
    return [mix(cx, mix(a[0], b[0], s), t), mix(neck, low, m > 1 ? Math.pow(t, 0.82) : t) + sag, mix(cz, mix(a[1], b[1], s), t)];
  };
  const tint = [KAURI, KAURI2, KAURI3];
  for (const i of range(4)) for (const k of range(n)) for (const j of range(m)) {
    const c = d > 2 ? tint[(i * 5 + k * 2 + j) % 3] : KAURI;
    if (j === 0) face(out, 'kauri', [at(i, k, 0), at(i, k, 1), at(i, k + 1, 1)], DOWN, c);
    else { face(out, 'kauri', [at(i, k, j), at(i, k, j + 1), at(i, k + 1, j + 1)], DOWN, c); face(out, 'kauri', [at(i, k, j), at(i, k + 1, j + 1), at(i, k + 1, j)], DOWN, c); }
  }
}
function trunk(out, x, z, y, Y, d) {
  turn(out, 'kauri', [x, z], d < 2 ? [[y, 0.2], [Y, 0.22]] : [[y, 0.15], [mix(y, Y, 0.45), 0.25], [Y - 0.15, 0.2]], pick(d, 3, 4, 6, 14), KAURI3, { capTop: false });
  if (d > 1) turn(out, 'paint', [x, z], [[Y - 0.2, 0.23], [Y + 0.12, 0.23]], pick(d, 4, 4, 6, 14), STEEL);
}
/** A glass wall with floor-to-floor lights. */
function glazing(out, F, a, b, y, Y, d, { step = 2.7, rise = 1.5, color = GLASS } = {}) {
  flat(out, 'glass', F, a, b, y, Y, 0, color);
  if (d < 2) return;
  const n = Math.max(1, Math.round((b - a) / step)),
    m = Math.max(1, Math.round((Y - y) / rise));
  for (const i of range(n + 1)) { const u = Math.min(b - 0.05, Math.max(a + 0.05, mix(a, b, i / n))); stud(out, 'paint', F, u - 0.04, u + 0.04, y, Y, 0, d > 2 ? 0.14 : 0.08, STEEL, { top: false }); }
  if (d > 2) for (const j of range(m + 1)) { const v = Math.min(Y - 0.05, mix(y, Y, j / m)); stud(out, 'paint', F, a, b, v - 0.035, v + 0.035, 0, 0.1, STEEL, { bottom: true }); }
}
function extension(out, d) {
  const front = looking.front(8.4),
    north = facade([-50.6, 0], [0, 1]);
  // Atrium: glass over a white floor edge, a dark recess with the doors under it.
  glazing(out, front, -48.4, -32.6, 3.3, 17.6, d);
  flat(out, 'paint', front, -48.4, -26, FOOT, 3, 0, INNER);
  stud(out, 'stone', front, -48.4, -32, 2.95, 3.3, 0, 0.9, LINE, { bottom: true });
  if (d > 1) {
    glazing(out, shift(front, 0.05), -45.6, -37, FL, 2.95, d, { step: 1.4, rise: 3, color: GLASS2 });
  }
  stud(out, 'stone', front, -32.6, -31.7, FOOT, 17.6, -0.3, 0.12, LINE);
  glazing(out, shift(front, -0.05), -31.7, -26, 3, 17.6, d, { step: 2, color: GLASS2 });
  flat(out, 'stone', front, -50.6, -48.4, FOOT, 17.6, 0, LIME);
  glazing(out, front, -26, -23, 10, 17.6, d);
  // Side towards the park, and the galleries behind.
  flat(out, 'stone', north, -11.9, 8.4, FOOT, 7, 0, LIME);
  glazing(out, north, -11.9, 8.4, 7, 17.6, d);
  flat(out, 'paint', looking.right(-22.8), -8.4, 11.9, 13, 17.6, 0, METAL);
  flat(out, 'paint', looking.back(-11.9), 22.8, 50.6, FOOT, 17.6, 0, METAL);
  lid(out, 'deck', rect(-50.6, -11.9, -22.8, 8.4), 17.6, GREY);
  block(out, 'paint', -17.4, -11.9, 15, 8.4, 9, 17.3, METAL, { topSlot: 'deck', topColor: GREY });
  block(out, 'paint', -22.8, -11.9, -17.4, 8.4, 9, 18.2, METAL, { topSlot: 'deck', topColor: GREY });
  glazing(out, looking.front(8.45), -22.7, -17.4, 10.5, 18.2, d, { step: 1.8 });
  block(out, 'stone', -47.9, -24.1, -14.3, -11.8, FOOT, 15.5, LIME, { topSlot: 'deck', topColor: GREY });
  // The Mackelvie gallery with its lantern, the covered lane behind it.
  block(out, 'render', -36.9, -28, 20.9, -11.9, FOOT, 13.5, RENDER, { topSlot: 'deck', topColor: GREY });
  if (d > 1) mould(out, 'trim', rect(-14.3, -28, 20.9, -11.9), [[0, 12.4], [0.1, 12.5], [0.4, 12.8], [0.45, 13.05], [0, 13.2]], PALE);
  if (d > 0) flat(out, 'paint', looking.right(20.93), 22.8, 27, FOOT, 5, 0, INNER);
  lantern(out, d);
  // Filling between the two old wings, and the domed bay at the far end.
  lidded(out, 'render', [[14, -12], [14, 9], [22, 12], [28.4, 8.6], [25.6, -2.2], [22.3, -4.2], [28.5, -15.9], [20.9, -20]], FOOT, 10.3, RENDER, d);
  turn(out, 'render', [40.2, -22.7], [[FOOT, 4.9], [9.2, 4.9]], pick(d, 6, 10, 16, 32), RENDER, { capTop: false });
  turn(out, 'deck', [40.2, -22.7], d < 2 ? [[9.1, 5.2], [11.2, 3.6], [12.4, 0.1]] : [[8.8, 4.9], [9, 5.2], [9.25, 5.25], [10.2, 4.7], [11.1, 3.7], [11.8, 2.4], [12.25, 1.1], [12.4, 0]], pick(d, 6, 10, 16, 32), LEAD);

  // Stone block with the terrace, its side slot with the shop.
  const [a, b, c, e] = [-64.4, 3.8, -48.4, 15.5];
  mould(out, 'stone', rect(a, b, c, e), [[0, FOOT], [0, 7], [-0.45, 7], [-0.45, 6]], LIME);
  lid(out, 'stone', rect(a + 0.45, b + 0.45, c - 0.45, e - 0.45), 6, FLOOR);
  const F = looking.front(e),
    S = looking.right(c);
  if (d > 0) flat(out, 'glass', S, -13.6, -11.4, FL, 7, 0.03, INNER);
  if (d > 1) {
    for (const y of [1.9, 3.6, 5.3]) { flat(out, 'trim', F, a, c, y, y + 0.09, 0.015, LINE); flat(out, 'trim', S, -e, -13.6, y, y + 0.09, 0.015, LINE); flat(out, 'trim', S, -11.4, -8.5, y, y + 0.09, 0.015, LINE); }
    for (const [G, p, q] of [[shift(F, -0.6), a + 0.6, c - 0.6], [shift(S, -0.6), -e + 0.6, -8.5]]) { stud2(out, 'glass', G, p, q, 7, 7.85, 0.03, GLASS); if (d > 2) stud2(out, 'paint', G, p, q, 7.85, 7.9, 0.06, STEEL, true); }
    const text = 'AUCKLAND ART GALLERY TOI O TAMAKI',
      k = 6.7 / lineWidth(text),
      left = -56.4,
      a1 = left + (lineWidth('AUCKLAND ART GALLERY TOI O TX') - lineWidth('X')) * k;
    write(out, 'paint', F, text, left + 3.35, 5.05, 0.34, 0.05, IRON, { w: 0.055, wide: 6.7 });
    stud(out, 'paint', F, a1 + k * 0.2, a1 + k * 0.58, 5.44, 5.49, 0, 0.05, IRON, { bottom: true });
  }
  // Low wall, fins and the steps up to the park.
  if (d > 0) {
    block(out, 'stone', -64.4, 18.2, -57.2, 18.75, FOOT, 3.7, LIME);
    for (const x of [-56.8, -56.05, -55.3, -54.55]) block(out, 'stone', x - 0.16, 17.4, x + 0.16, 18.75, FOOT, 3.6, LIME);
  }
  if (d > 1) {
    const T = facade([0, 15.5], [1, 0]);
    const n = pick(d, 1, 1, 10, 20);
    for (const i of range(n)) { const u = mix(-54.6, -62.4, i / n), v = mix(-54.6, -62.4, (i + 1) / n), y = mix(FL, 3.3, (i + 1) / n); quad4(out, 'stone', T.P(v, y, 0), T.P(v, y, 2.7), T.P(u, y, 2.7), T.P(u, y, 0), FLOOR); quad4(out, 'stone', T.P(u, FOOT, 0), T.P(u, y, 0), T.P(u, y, 2.7), T.P(u, FOOT, 2.7), LIME); }
    flat(out, 'stone', shift(T, 2.7), -62.4, -57, FOOT, 1.2, 0, LIME);
    rod(out, 'paint', [-54.8, 1.1, 15.75], [-62.2, 4.2, 15.75], 0.04, 0.04, STEEL);
  }
  // Pylon and the long black plinth beside the old pavilion.
  if (d > 0) { block(out, 'paint', -31.4, 17, -29.4, 17.5, -2, 4.1, BLACK); block(out, 'paint', -29.2, 12.5, -26.3, 19.6, -2.5, 0.75, BLACK); }
  if (d > 1) flat(out, 'paint', facade([-31.4, 17], [0, 1]), 0.05, 0.45, 1.6, 3.7, 0.01, DIAL);
  if (d > 2) { flat(out, 'paint', looking.front(17.5), -31.1, -29.7, 1.4, 3.7, 0.01, DIAL); for (const [x, y] of [[-30.9, 3.2]]) write(out, 'paint', looking.front(17.5), 'FREE', x + 0.5, y, 0.22, 0.02, IRON); write(out, 'paint', looking.front(17.5), 'ENTRY', -30.4, 2.75, 0.22, 0.02, IRON); }

  // The canopies: six trees over the forecourt, five by two over the atrium.
  for (const i of range(6)) {
    const x1 = -31.7 - i * POD,
      x = x1 - POD / 2;
    pod(out, x1 - POD, 8.2, x1, 18.8, x, 12.2, RIM, 9.1, d);
    if (d > 0 || i < 3) trunk(out, x, 12.2, i > 2 ? 6 : -0.4, 9.1, d);
  }
  if (d > 0) block(out, 'paint', -64.2, 12.1, -31.9, 12.3, RIM - 0.3, RIM - 0.1, METAL, { bottom: true });
  for (const j of range(2)) for (const i of range(5)) {
    const x1 = -22.9 - i * 5.6,
      z1 = 10.4 - j * 11.3;
    pod(out, x1 - 5.6, z1 - 11.3, x1, z1, x1 - 2.8, z1 - 5.6, HIGH, 16.4, d);
  }
}
function lidded(out, slot, ring, y, Y, color, d) {
  mould(out, slot, ring, [[0, y], [0, Y]], color);
  lid(out, 'deck', ring, Y, d > 1 ? GREY : GREY);
}
/** The long roof light of the Mackelvie gallery: a glazed clerestory under a low vault. */
function lantern(out, d) {
  const [x0, z0, x1, z1] = [-13.4, -19.2, 16.1, -13.2],
    y = 13.4,
    Y = 15.1,
    m = (z0 + z1) / 2,
    n = pick(d, 2, 4, 6, 10);
  if (d < 1) return block(out, 'render', x0, z0, x1, z1, y, Y + 0.6, PALE, { topSlot: 'deck', topColor: GREY });
  block(out, 'render', x0, z0, x1, z1, y, Y, PALE, { top: false });
  const curve = range(n + 1).map((i) => { const a = Math.PI * (i / n); return [m + 3.25 * Math.cos(a), Y + 0.95 * Math.sin(a)]; });
  for (const i of range(n)) { const [a, b] = [curve[i], curve[i + 1]]; face(out, 'deck', [[x0 - 0.2, a[1], a[0]], [x1 + 0.2, a[1], a[0]], [x1 + 0.2, b[1], b[0]], [x0 - 0.2, b[1], b[0]]], UP, GREY); }
  for (const [x, s] of [[x0 - 0.2, -1], [x1 + 0.2, 1]]) face(out, 'trim', curve.map(([z, v]) => [x, v, z]), [s, 0, 0], PALE);
  face(out, 'trim', [[x0 - 0.2, Y, z0 - 0.25], [x1 + 0.2, Y, z0 - 0.25], [x1 + 0.2, Y, z1 + 0.25], [x0 - 0.2, Y, z1 + 0.25]], DOWN, PALE);
  if (d > 0) for (const F of [facade([x0, z1], [1, 0]), facade([x1, z0], [-1, 0])]) {
    if (d < 2) { flat(out, 'glass', F, 0.8, x1 - x0 - 0.8, y + 0.4, Y - 0.2, 0.02, GLASS2); continue; }
    for (const i of range(13)) flat(out, 'glass', F, 0.75 + i * 2.18, 0.75 + i * 2.18 + 1.75, y + 0.35, Y - 0.2, 0.02, GLASS2);
  }
}

function draw(out, d) {
  oldWalls(out, d);
  oldRoofs(out, d);
  tower(out, d);
  turret(out, d);
  extension(out, d);
}

const level = (d, maxTriangles) => layered(outward((out) => draw(out, d), { maxTriangles }), { over: ['deck', 'slate', 'stone', 'render', 'trim', 'kauri', 'glass', 'paint'] });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
