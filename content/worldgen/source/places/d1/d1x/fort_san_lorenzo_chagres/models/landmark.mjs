/**
 * Fort San Lorenzo on its OpenStreetMap plan: the grey stone platform with its small roofed gatehouse
 * and sentry box, the long curtain with a grass top, the propped barrack ruin in the court, the dry
 * ditch with its arched bridge, and the grassy lunette with a row of old guns.
 *
 * Metres, +X east, +Z south. Y = 0 is about the level of the parade court.
 */
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  curtain: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  dressed: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  deck: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  fill: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const wallStone = rgb('7d796c'),
  mossStone = rgb('6a6a59'),
  coping = rgb('8d887a'),
  paving = rgb('77746d'),
  palePaving = rgb('c2beb2'),
  weeds = rgb('97906f'),
  roofStone = rgb('5b5953'),
  limewash = rgb('dcd9ce'),
  opening = rgb('24231f'),
  brick = rgb('80594a'),
  timber = rgb('5e4a3a'),
  iron = rgb('453c36'),
  path = rgb('b0a27e'),
  earth = rgb('697955');
// OpenStreetMap plans in the site frame; see site-controls.json osmSources.
const plans = controls.osmPlans;
const COURT = -0.4,
  LOW = -2.6,
  DECK = 3.67,
  FIELD = 3.35;

/** Rough stone parapet in lengths of unequal height. */
function parapet(out, a, b, y, lod, { high = 0.85, thick = 0.8, gaps = [] } = {}) {
  const F = wallFace(a, b);
  const step = lod === 0 ? F.length : lod === 1 ? 9 : 4.2;
  const n = Math.max(1, Math.round(F.length / step));
  for (let i = 0; i < n; i++) {
    const [u, v] = [(i * F.length) / n, ((i + 1) * F.length) / n];
    if (gaps.some(([g, h]) => u < h && v > g)) continue;
    const h = high * (lod === 0 ? 0.9 : [1, 0.72, 0.92, 0.6, 0.84][(i * 3 + Math.round(F.length)) % 5]);
    fbox(out, 'curtain', F, u, v, y - 0.04, y + h, -thick, 0.02, i % 2 ? wallStone : mossStone);
  }
}

/** Paved ramp from the platform down to the court, along the south cliff edge. */
function ramp(out, [low0, low1, high0, high1]) {
  const at = ([x, z], y) => [x, y, z];
  const [c, d, b, a] = [low0, low1, high0, high1];
  const end = COURT + 0.08;
  quad4(out, 'deck', at(a, DECK), at(d, end), at(c, end), at(b, DECK), paving);
  quad4(out, 'curtain', at(a, LOW), at(d, LOW), at(d, end), at(a, DECK), wallStone);
  quad4(out, 'curtain', at(c, LOW), at(b, LOW), at(b, DECK), at(c, end), wallStone);
  quad4(out, 'curtain', at(d, LOW), at(c, LOW), at(c, end), at(d, end), wallStone);
}

function platform(out, lod) {
  // The last two points of the mapped outline are the foot of the ramp.
  const ring = plans.rampart.slice(0, -2);
  ramp(out, [...plans.rampart.slice(-2), ring.at(-1), ring[0]]);
  extrude(out, 'curtain', outwardRing(ring), LOW, DECK - 0.22, wallStone);
  extrude(out, 'deck', outwardRing(ring), DECK - 0.22, DECK, paving);
  // Stone parapets are left only on the sea and ditch sides.
  for (const i of [5, 6, 7, 11, 12, 20]) parapet(out, ring[(i + 1) % ring.length], ring[i], DECK, lod);
  // Raised kerb toward the court.
  const kerb = wallFace(ring[1], ring[0]);
  fbox(out, 'dressed', kerb, 0, kerb.length, DECK - 0.03, DECK + 0.3, 0, 0.55, roofStone);
  // The curtain carries grass.
  extrude(
    out,
    'turf',
    outwardRing([
      [11.8, -16.4],
      [-48.2, -4.1],
      [-53.9, -15.4],
      [-45.8, -19.7],
      [-41, -11.5],
      [2.2, -22.1],
    ]),
    DECK - 0.1,
    DECK + 0.08,
    earth,
  );
  if (!lod) return;
  // Two doorways into the vaults of the curtain.
  const court = wallFace(ring[2], ring[1]);
  for (const u of [31, 37.5]) {
    fbox(out, 'fill', court, u - 0.65, u + 0.65, COURT - 0.3, 1.5, -0.1, 0.06, opening);
    if (lod > 1) fbox(out, 'fill', court, u - 0.42, u + 0.42, 1.45, 1.85, -0.1, 0.06, opening);
  }
  // Limewashed paving panels along the north side.
  const north = wallFace(ring[8], ring[7]);
  const panels = [1, 1, 0, 1, 1, 1, 0, 1, 1];
  panels.forEach((on, i) => {
    if (on) {
      const u = 1.6 + i * 3.1;
      fbox(out, 'dressed', north, u, u + 2.8, DECK - 0.05, DECK + 0.045, i % 3 ? -5 : -3.2, -1.3, palePaving);
    }
  });
  if (lod < 2) return;
  // Weed-grown joints between the long paving courses.
  const [ax, az] = [0.979, -0.205];
  for (let k = 0; k < 10; k++) {
    const o = [20, -26 + k * 4.4];
    const cuts = [];
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      const det = ax * (q[1] - p[1]) - az * (q[0] - p[0]);
      if (Math.abs(det) < 1e-6) return;
      const t = ((p[0] - o[0]) * (q[1] - p[1]) - (p[1] - o[1]) * (q[0] - p[0])) / det;
      const s = ((p[0] - o[0]) * az - (p[1] - o[1]) * ax) / det;
      if (s >= 0 && s < 1) cuts.push(t);
    });
    cuts.sort((a, b) => a - b);
    let best = [0, 0];
    for (let i = 0; i + 1 < cuts.length; i += 2)
      if (cuts[i + 1] - cuts[i] > best[1] - best[0]) best = [cuts[i], cuts[i + 1]];
    if (best[1] - best[0] < 12) continue;
    const at = (t) => [o[0] + ax * t, o[1] + az * t];
    const F = wallFace(at(best[0] + 1.6), at(best[1] - (k > 1 && k < 5 ? 9 : 1.6)));
    fbox(out, 'turf', F, 0, F.length, DECK - 0.05, DECK + 0.035, -0.09, 0.09, weeds);
  }
}

/** Small square gatehouse with a hipped stone roof, over the inner end of the bridge. */
function gatehouse(out, lod) {
  // u runs along the ditch face, d runs into the fort.
  const F = facade([47.57, -12.67], [0.353, 0.936]);
  const wall = 6.85;
  fbox(out, 'curtain', F, -3.5, 3.5, DECK - 0.5, wall, 0.15, 6.2, wallStone);
  const eave = (g, y) => [
    F.P(-3.5 - g, y, 0.15 - g),
    F.P(3.5 + g, y, 0.15 - g),
    F.P(3.5 + g, y, 6.2 + g),
    F.P(-3.5 - g, y, 6.2 + g),
  ];
  const flip = (ring) => [...ring].reverse();
  loft(out, 'dressed', [flip(eave(0.3, wall - 0.05)), flip(eave(0.42, wall + 0.25))], coping);
  const tip = [F.P(-0.45, 9.3, 2.8), F.P(0.45, 9.3, 2.8), F.P(0.45, 9.3, 3.6), F.P(-0.45, 9.3, 3.6)];
  const mid = [F.P(-2.1, 8.05, 1.45), F.P(2.1, 8.05, 1.45), F.P(2.1, 8.05, 4.9), F.P(-2.1, 8.05, 4.9)];
  loft(
    out,
    'fill',
    lod ? [flip(eave(0.36, wall + 0.22)), flip(mid), flip(tip)] : [flip(eave(0.36, wall + 0.22)), flip(tip)],
    roofStone,
  );
  const door = (u0, u1, y1, d0, d1) => {
    fbox(out, 'fill', F, u0, u1, DECK + 0.05, y1, d0, d1, opening);
    if (lod > 1 && u1 - u0 > 1.2) fbox(out, 'fill', F, u0 + 0.35, u1 - 0.35, y1 - 0.02, y1 + 0.38, d0, d1, opening);
  };
  door(-1.15, 1.15, 5.6, 0.07, 0.3);
  door(-1.15, 1.15, 5.6, 6, 6.28);
  if (lod) {
    fbox(out, 'fill', F, 3.4, 3.58, DECK + 0.05, 5.7, 2.4, 3.7, opening);
    fbox(out, 'fill', F, -3.58, -3.4, 4.7, 5.6, 2.7, 3.5, opening);
  }
}

/** White sentry box on the northeast corner. */
function sentryBox(out, lod) {
  const n = lod > 1 ? 10 : 6;
  const [x, z] = [42.35, -42.45];
  const ring = (r, y) =>
    Array.from({ length: n }, (_, i) => {
      const a = (-2 * Math.PI * i) / n;
      return [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
    });
  loft(out, 'dressed', [ring(0.72, DECK - 0.1), ring(0.72, 5.75)], coping);
  loft(out, 'dressed', [ring(0.92, 5.72), ring(0.92, 5.9)], limewash);
  loft(
    out,
    'dressed',
    lod
      ? [ring(0.8, 5.88), ring(0.7, 6.3), ring(0.42, 6.62), ring(0.1, 6.75)]
      : [ring(0.8, 5.88), ring(0.25, 6.7)],
    limewash,
  );
  if (lod > 1) {
    const F = facade([x, z], [1, 0]);
    fbox(out, 'fill', F, -0.18, 0.18, 4.7, 5.4, 0.6, 0.76, opening);
    fbox(out, 'fill', F, -0.18, 0.18, 4.7, 5.4, -0.76, -0.6, opening);
  }
}

/** Roofless walls: each side is a list of lengths [from, to, height]. */
function ruin(out, plan, sides, cross, lod, color) {
  const ring = outwardRing(plan);
  sides.forEach((parts, i) => {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    for (const [u, v, h] of parts) {
      if (lod === 0 && h < 1) continue;
      fbox(out, 'curtain', F, u * F.length, v * F.length, COURT - 1.6, COURT + h, -0.8, 0, color);
      // Broken upper edge.
      if (lod > 1 && h > 1.5) {
        const w = (v - u) * F.length;
        fbox(out, 'curtain', F, u * F.length + w * 0.12, u * F.length + w * 0.5, COURT + h - 0.05, COURT + h + 0.5, -0.76, -0.04, mossStone);
      }
    }
  });
  if (!lod) return;
  const long = wallFace(ring[0], ring[1]);
  const depth = Math.hypot(ring[2][0] - ring[1][0], ring[2][1] - ring[1][1]);
  for (const [at, h, from, to, tone] of cross) {
    const a = long.P(long.length * at, 0, -depth * from),
      b = long.P(long.length * at, 0, -depth * to);
    const F = wallFace([a[0], a[2]], [b[0], b[2]]);
    fbox(out, 'fill', F, 0, F.length, COURT - 0.5, COURT + h, -0.6, 0, tone);
  }
}

/** Timber frames that hold up the barrack walls. */
function props(out, a, b, u0, u1, height, lod) {
  const F = wallFace(a, b);
  const n = lod > 2 ? 7 : 4;
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    beam(out, 'wood', F.P(u, COURT - 0.2, 2.5), F.P(u, COURT + height, 0.1), 0.16, 0.16, timber);
    beam(out, 'wood', F.P(u, COURT - 0.2, 1.2), F.P(u, COURT + height * 0.55, 0.1), 0.14, 0.14, timber);
  }
  for (const t of [0.35, 0.7])
    beam(
      out,
      'wood',
      F.P(u0 - 0.3, COURT + height * t, 2.5 - 2.4 * t),
      F.P(u1 + 0.3, COURT + height * t, 2.5 - 2.4 * t),
      0.13,
      0.13,
      timber,
    );
}

function court(out, lod) {
  const ring = outwardRing(plans.cuarteles);
  // Start the ring at the long south wall so the sides below read south, east, north, west or reverse.
  const south = ring.reduce((best, p, i) => {
    const q = ring[(i + 1) % ring.length];
    const F = wallFace(p, q);
    return F.normal[1] > best.n ? { n: F.normal[1], i } : best;
  }, { n: -2, i: 0 }).i;
  const plan = ring.map((_, i) => ring[(i + south) % ring.length]);
  ruin(
    out,
    plan,
    [
      [[0, 0.32, 3.7], [0.32, 0.52, 2.9], [0.52, 0.7, 2.1], [0.82, 0.96, 3.2]],
      [[0, 0.3, 0.8], [0.45, 0.8, 2.5]],
      [[0.1, 0.35, 0.7], [0.45, 0.6, 3.4], [0.75, 0.96, 4.3]],
      [[0, 0.35, 4.2], [0.35, 0.68, 2.3], [0.68, 1, 3.8]],
    ],
    [[0.36, 3.3, 0.35, 1, brick], [0.6, 1.5, 0.1, 0.9, mossStone], [0.18, 1, 0.1, 0.6, mossStone]],
    lod,
    wallStone,
  );
  if (lod > 1) {
    const F = wallFace(plan[0], plan[1]);
    props(out, plan[0], plan[1], 0.6, F.length * 0.5, 2.9, lod);
    const W = wallFace(plan[3], plan[0]);
    props(out, plan[3], plan[0], 0.8, W.length - 0.8, 2.9, lod);
  }
  // Knee-high foundations of the commander's quarters.
  if (lod)
    ruin(
      out,
      plans.alojamientoDelCastellano,
      [
        [[0, 0.4, 0.5], [0.6, 1, 0.35]],
        [[0, 0.3, 0.5], [0.4, 0.95, 0.9]],
        [[0, 0.5, 0.45], [0.7, 1, 0.6]],
        [[0, 0.6, 0.4]],
      ],
      [[0.5, 0.35, 0.05, 0.9, mossStone]],
      lod,
      mossStone,
    );
  // Pale cistern slab with its dark opening beside the platform.
  const S = facade([24.5, 7.9], [0.474, 0.88]);
  fbox(out, 'dressed', S, -3, 3, COURT - 1.4, COURT + 0.35, -2.5, 2.5, palePaving);
  if (lod) fbox(out, 'fill', S, -0.9, 0.9, COURT + 0.3, COURT + 0.4, -0.6, 0.6, opening);
}

/** The low round gun platform at the sea end. */
function seaPoint(out, lod) {
  const [x, z] = plans.westTower[0];
  const n = lod > 1 ? 16 : 8;
  const circle = (r) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return [x + Math.cos(a) * r, z + Math.sin(a) * r];
    });
  extrude(out, 'curtain', circle(2.4), LOW, COURT + 0.35, wallStone);
  extrude(out, 'dressed', circle(1.7), COURT + 0.3, COURT + 0.42, palePaving);
}

/** Bridge over the dry ditch on two round arches. */
function bridge(out, lod) {
  const [from, to] = [plans.approach.at(-2), plans.approach.at(-1)];
  const F = wallFace(from, to),
    half = 1.2,
    top = 3.52;
  fbox(out, 'deck', F, -1.6, F.length + 0.4, top, DECK - 0.02, -half - 0.12, half + 0.12, path);
  const spans = [
    [0.9, 4.3],
    [5.3, 8.7],
  ];
  const steps = [4, 6, 10, 12][lod];
  const spring = 1.3;
  let last = -1.4;
  for (const [a, b] of spans) {
    fbox(out, 'curtain', F, last, a, LOW, top, -half, half, wallStone);
    const c = (a + b) / 2,
      r = (b - a) / 2;
    const arc = Array.from({ length: steps + 1 }, (_, i) => {
      const t = Math.PI * (1 - i / steps);
      return [c + Math.cos(t) * r, spring + Math.sin(t) * r];
    });
    for (let i = 0; i < steps; i++) {
      const [u, y] = arc[i],
        [v, w] = arc[i + 1];
      quad4(out, 'curtain', F.P(u, y, half), F.P(v, w, half), F.P(v, top, half), F.P(u, top, half), wallStone);
      quad4(out, 'curtain', F.P(v, w, -half), F.P(u, y, -half), F.P(u, top, -half), F.P(v, top, -half), wallStone);
      quad4(out, 'curtain', F.P(u, y, -half), F.P(v, w, -half), F.P(v, w, half), F.P(u, y, half), mossStone);
    }
    last = b;
  }
  fbox(out, 'curtain', F, last, F.length + 0.3, LOW, top, -half, half, wallStone);
  if (!lod) return;
  for (const side of [-1, 1]) {
    for (const h of lod > 1 ? [0.55, 1] : [1])
      beam(out, 'wood', F.P(-1.6, DECK + h, side * half), F.P(F.length, DECK + h, side * half), 0.07, 0.07, coping);
    const posts = lod > 1 ? 7 : 3;
    for (let i = 0; i <= posts; i++) {
      const u = -1.6 + ((F.length + 1.6) * i) / posts;
      beam(out, 'wood', F.P(u, top, side * half), F.P(u, DECK + 1.04, side * half), 0.08, 0.08, coping);
    }
  }
}

function lunette(out, lod) {
  const ring = plans.lunette;
  extrude(out, 'curtain', outwardRing(ring), LOW, FIELD - 0.25, mossStone);
  extrude(out, 'turf', outwardRing(ring), FIELD - 0.25, FIELD, earth);
  // Low broken wall along the outer edge, open where the path comes in.
  for (let i = 0; i < 5; i++) {
    const a = ring[i],
      b = ring[i + 1];
    const F = wallFace(b, a);
    const gaps = [];
    if (i === 1) {
      const u = (81.4 - b[0]) * F.along[0] + (-20.9 - b[1]) * F.along[1];
      gaps.push([u - 1.6, u + 1.6]);
    }
    parapet(out, b, a, FIELD, lod, { high: 0.6, thick: 0.7, gaps });
  }
  // Trodden path from the bridge.
  const line = [
    [55.6, -15.6],
    [79.4, -20.3],
    [82, -21.3],
  ];
  if (lod)
    for (let i = 0; i + 1 < line.length; i++) {
      const F = wallFace(line[i], line[i + 1]);
      fbox(out, 'turf', F, i ? 0 : 0, F.length + (i ? 0 : 0.1), FIELD - 0.05, FIELD + (i ? 0.07 : 0.035), -0.95, 0.95, path);
    }
  if (!lod) return;
  // Old iron guns behind the wall, pointing outward.
  const guns = [
    [0, 0.35],
    [0, 0.75],
    [1, 0.2],
    [1, 0.42],
    [2, 0.12],
    [2, 0.4],
    [2, 0.68],
    [3, 0.05],
    [3, 0.5],
  ];
  for (const [i, t] of guns) {
    const a = ring[i],
      b = ring[i + 1];
    const F = wallFace(b, a);
    const out1 = F.normal;
    const dot = out1[0] * (F.origin[0] - 70) + out1[1] * (F.origin[1] + 14) > 0 ? 1 : -1;
    const u = F.length * (1 - t);
    const tail = F.P(u, FIELD + 0.42, -2.9 * dot),
      nose = F.P(u, FIELD + 0.86, -0.25 * dot);
    if (lod > 1) {
      const mid = tail.map((v, k) => v + (nose[k] - v) * 0.45);
      beam(out, 'fill', tail, mid, 0.46, 0.46, iron);
      beam(out, 'fill', mid, nose, 0.32, 0.32, iron);
      const G = facade([tail[0], tail[2]], F.along);
      fbox(out, 'fill', G, -0.32, 0.32, FIELD - 0.05, FIELD + 0.4, 0.5 * dot > 0 ? 0.4 : -1.2, 0.5 * dot > 0 ? 1.2 : -0.4, mossStone);
    } else beam(out, 'fill', tail, nose, 0.4, 0.4, iron);
  }
}

function build(out, lod) {
  const mesh = withFootprintCaps(out);
  platform(mesh, lod);
  gatehouse(mesh, lod);
  sentryBox(mesh, lod);
  court(mesh, lod);
  seaPoint(mesh, lod);
  bridge(mesh, lod);
  lunette(mesh, lod);
}

const options = { ground: ['turf'], grade: LOW };
export const buildSkyline = outward((out) => build(out, 0), { ...options, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ...options, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), options);
export const buildCloseup = outward((out) => build(out, 3), options);
export const buildMaster = buildCloseup;
