/**
 * Spice Bazaar (Misir Carsisi), Istanbul, finished in the 1660s as part of the endowment of the New Mosque: two vaulted
 * market streets that meet at a right angle, with a storeyed gate pavilion of stone and brick courses at each far end.
 *
 * The long streets are open from gate to gate, under a vault with striped arches and the coloured fronts of the shops.
 * Outside, a raised roof with small windows runs over each street; the rooms behind it carry lead domes on the side of
 * the mosque's garden and a plain lead slope on the other, with a later row of arched shops towards the square.
 *
 * Frame (footprint.json): origin at the crossing of the two streets, 28.970524 E, 41.016418 N, +Z along the shorter
 * street to the main gate on the Eminonu square (north-east), -X along the longer one to the Haseki Gate (south-east).
 * Y = 0 is the floor of the crossing and the longer street; the shorter one falls 3.8 m to its gate (`lean`).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, lathe, pointedArch, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.93 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const BRICK = rgb('bd7a62'),
  MIXED = rgb('c79c85'),
  TEETH = rgb('99604d'),
  COURSE = rgb('ddd2bd');
const STONE = rgb('d3cbba'),
  STONE_DARK = rgb('b3aa98'),
  RING = rgb('ddd6c7'),
  FLAT = rgb('aaa69d'),
  MARBLE = rgb('e9e6dd');
const LEAD = rgb('b4b3ae'),
  DOME = rgb('a3a7a9'),
  LEAD_DARK = rgb('85898b');
const GLASS = rgb('4a545a'),
  GRILLE = rgb('35695c'),
  WOOD = rgb('6a4129'),
  DARK = rgb('35302c');
const PLASTER = rgb('ece1c9'),
  VAULT = rgb('f0e2bf'),
  DAY = rgb('e4edef'),
  RED = rgb('b3262c');
const AWNINGS = ['7d2f33', '8a3a38', '6b2c30', '5b5450'].map(rgb),
  SIGNS = ['4a2f22', '5a3826', '3d2b24'].map(rgb),
  GOODS = ['c98b35', 'b5532c', 'd9b154', '8e4a2a', 'c4a067', 'a63d2a', '7f8a4c', 'd8c08a'].map(rgb);

const FOOT = -1.6;
const NAVE = 4.3; // outer face of the street walls from the axis
const IN = 3.45; // inner face
const EAVE = 9.1,
  RIDGE = 10.7;
const SPRING = 4.4,
  CROWN = 8.2;
const SOUTH = -15.2, // end of the shorter street on the town side
  WEST = 17, // end of the longer street at the Hasircilar Gate
  EAST = -122.4, // rear of the Haseki pavilion
  NORTH = 86, // rear of the main pavilion
  YARD_X = -11.2, // walls to the garden of the mosque
  YARD_Z = 12.1;
const BAY = 5.28;

/** The shorter street falls from the crossing to its gate: heights below are over the floor, and this puts them on it. */
const FALL = 3.8 / (NORTH - YARD_Z);
function lean(out) {
  const move = (points, n) => {
    const z = points.reduce((s, p) => s + p[2] / points.length, 0),
      k = z > YARD_Z && z < NORTH ? FALL : 0;
    const y = (v) => -Math.min(1, Math.max(0, (v - YARD_Z) / (NORTH - YARD_Z))) * 3.8;
    return [points.map((p) => [p[0], p[1] + y(p[2]), p[2]]), normalize([n[0], n[1], n[2] + k * n[1]])];
  };
  return Object.fromEntries(['addTriangle', 'addQuad', 'addConvexPolygon'].map((name) => [name, (slot, ref, points, normal, uv, color) => {
    const [p, n] = move(points, normal);
    return out[name](slot, ref, p, n, uv, color);
  }]));
}

/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  fan(out, key, n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...points].reverse() : points, color);
}
const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
const level = (detail, ...values) => values[detail];
const noise = (n) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const at = (v, u) => (typeof v === 'function' ? v(u) : v);
const flat = (out, slot, F, a, b, y, Y, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** Frames of walls that look along the axes; `u` runs along x or z with the sign named here. */
const north = (z) => facade([0, z], [1, 0]); // looks to +Z, u = x
const south = (z) => facade([0, z], [-1, 0]); // to -Z, u = -x
const west = (x) => facade([x, 0], [0, -1]); // to +X, u = -z
const east = (x) => facade([x, 0], [0, 1]); // to -X, u = z

/** Slightly pointed arch from the left foot over the head to the right foot. */
const arch = ({ u, half, low, spring, rise }, steps) => {
  const k = rise / (half * 1.12);
  return [[u - half, low], ...pointedArch(half, half * 1.12, steps).map(([a, y]) => [u + a, spring + y * k]), [u + half, low]];
};

/**
 * A wall from `y0` to `top` (a height or a curve) with one row of arched openings: near by real recesses (`open` ones go
 * through the wall), from afar dark panels on the plain wall.
 */
function skin(out, F, [u0, u1], y0, top, holes, detail, { slot = 'stone', color = STONE } = {}) {
  const curved = typeof top === 'function';
  const piece = (a, b, low) => {
    if (b - a < 0.002) return;
    const cuts = curved && a < 0 && b > 0 ? [a, 0, b] : [a, b];
    for (let i = 1; i < cuts.length; i++) quad4(out, slot, F.P(cuts[i - 1], low), F.P(cuts[i], low), F.P(cuts[i], at(top, cuts[i])), F.P(cuts[i - 1], at(top, cuts[i - 1])), color);
  };
  const list = detail === 0 ? [] : [...holes].sort((a, b) => a.u - b.u),
    steps = level(detail, 1, 2, 3, 6);
  if (detail < 2) {
    piece(u0, u1, y0);
    for (const h of list) fan(out, 'paint', arch(h, steps).map(([u, y]) => F.P(u, y, 0.09)).reverse(), h.open ? DARK : GLASS);
    return;
  }
  let from = u0;
  for (const h of list) {
    piece(from, h.u - h.half, y0);
    from = h.u + h.half;
    if (h.low > y0 + 0.01) flat(out, slot, F, h.u - h.half, h.u + h.half, y0, h.low, 0, color);
    const o = arch(h, steps),
      inner = o.slice(1, -1),
      d = -(h.depth ?? 0.4);
    for (let k = 0; k + 1 < inner.length; k++) {
      const [p, y] = inner[k],
        [q, Y] = inner[k + 1];
      quad4(out, slot, F.P(p, y), F.P(q, Y), F.P(q, at(top, q)), F.P(p, at(top, p)), color);
    }
    for (let k = 0; k + 1 < o.length; k++) quad4(out, slot, F.P(...o[k]), F.P(...o[k], d), F.P(...o[k + 1], d), F.P(...o[k + 1]), STONE_DARK);
    if (!h.open) {
      quad4(out, slot, F.P(...o[0]), F.P(...o.at(-1)), F.P(...o.at(-1), d), F.P(...o[0], d), STONE_DARK);
      fan(out, 'paint', o.map(([u, y]) => F.P(u, y, d)).reverse(), h.tone ?? GLASS);
      if (detail === 3) {
        // Wooden glazing bars.
        const n = Math.max(1, Math.round(h.half / 0.62));
        for (let i = 1; i < n * 2; i++) {
          const u = h.u - h.half + (h.half * i) / n,
            y = o.reduce((best, [a, b], k) => { if (!k) return best; const [p, q] = o[k - 1]; return a !== p && u >= p && u <= a ? q + ((b - q) * (u - p)) / (a - p) : best; }, h.spring);
          flat(out, 'paint', F, u - 0.05, u + 0.05, h.low, y - 0.04, d + 0.07, WOOD);
        }
        const bar = h.low + (h.spring + h.rise - h.low) * 0.45;
        const w = h.half * (bar > h.spring ? 0.86 : 1);
        flat(out, 'paint', F, h.u - w, h.u + w, bar - 0.05, bar + 0.05, d + 0.1, WOOD);
      }
    }
    // The ring of long stones round the arch stands a little proud.
    const ring = h.ring ?? 0.5;
    if (!ring) continue;
    const w = arch({ ...h, half: h.half + ring, rise: h.rise + ring }, steps).slice(1, -1);
    for (let k = 0; k + 1 < inner.length; k++) quad4(out, 'stone', F.P(...inner[k], 0.07), F.P(...inner[k + 1], 0.07), F.P(...w[k + 1], 0.07), F.P(...w[k], 0.07), h.striped && k % 2 ? TEETH : RING);
  }
  piece(from, u1, y0);
}

/** Courses of pale stone in the brick walls, left out round the windows in `clear` ([u0, u1, y0, y1]). */
function courses(out, F, [u0, u1], [y0, y1], detail, seed, clear = []) {
  if (detail < 2) return;
  const pitch = detail === 3 ? 0.66 : 1.3,
    n = Math.max(1, Math.round((y1 - y0) / pitch)),
    h = (y1 - y0) / n;
  for (let r = 0; r < n; r++) {
    const [a, b] = [y0 + h * (r + 0.2), y0 + h * (r + 0.84)];
    const cuts = [u0 + 0.03, ...clear.filter((c) => c[2] < b + 0.05 && c[3] > a - 0.05).sort((p, q) => p[0] - q[0]).flatMap((c) => [c[0], c[1]]), u1 - 0.03];
    for (let i = 0; i < cuts.length; i += 2) {
      const [p, q] = [cuts[i], cuts[i + 1]];
      if (q - p < 0.25) continue;
      const m = detail === 3 ? Math.max(1, Math.round((q - p) / 2.6)) : 1,
        w = (q - p) / m,
        shift = m > 2 && r % 2 ? w * 0.35 : 0;
      for (let k = 0; k < m; k++) {
        const s = p + w * k + (k ? shift + 0.09 : 0),
          e = p + w * (k + 1) + (k < m - 1 ? shift - 0.09 : 0);
        const t = noise(seed + r * 7.7 + k * 3.1 + i * 1.3);
        flat(out, 'stone', F, s, e, a, b, 0.05, detail === 3 && t > 0.72 ? STONE_DARK : detail === 3 && t < 0.3 ? STONE : COURSE);
      }
    }
  }
}

/** Moulded stone or toothed brick eaves with a lead edge. */
function eaves(out, F, [u0, u1], y, detail, { proud = 0.35, ends = 0, slot = 'masonry', color = TEETH } = {}) {
  if (detail < 2) return;
  if (detail === 3) fbox(out, slot, F, u0 - ends * 0.5, u1 + ends * 0.5, y - 0.5, y - 0.22, -0.02, proud * 0.5, color, { bottom: true });
  fbox(out, slot, F, u0 - ends, u1 + ends, y - 0.24, y - 0.06, -0.02, proud, color, { bottom: true });
}

/** A grilled window in a pointed marble frame. */
function window(out, F, u, y, detail, { half = 0.36, height = 1.15, tone = GRILLE, plain = false } = {}) {
  const w = half + 0.24;
  if (detail === 1) return flat(out, 'paint', F, u - w, u + w, y - 0.1, y + height + 0.2, 0.1, tone);
  if (plain) flat(out, 'stone', F, u - w, u + w, y - 0.2, y + height + 0.2, 0.09, MARBLE);
  else fan(out, 'stone', [[u - w, y - 0.2], [u + w, y - 0.2], [u + w, y + height + 0.15], [u + w * 0.62, y + height + 0.55], [u, y + height + 0.8], [u - w * 0.62, y + height + 0.55], [u - w, y + height + 0.15]].map(([a, b]) => F.P(a, b, 0.09)), MARBLE);
  flat(out, 'paint', F, u - half, u + half, y, y + height, 0.14, plain ? GLASS : DARK);
  if (detail < 3 || plain) return;
  for (let i = 1; i < 4; i++) flat(out, 'paint', F, u - half + (half * i) / 2 - 0.03, u - half + (half * i) / 2 + 0.03, y, y + height, 0.17, tone);
  for (let i = 1; i < 5; i++) flat(out, 'paint', F, u - half, u + half, y + (height * i) / 5 - 0.03, y + (height * i) / 5 + 0.03, 0.19, tone);
}
const hole = (u, y, half = 0.36, height = 1.15, plain = false) => [u - half - 0.32, u + half + 0.32, y - 0.28, y + height + (plain ? 0.28 : 0.86)];

/** A lead dome on a low ring, with its finial. */
function dome(out, x, y, z, r, rise, detail) {
  const [sides, rings] = [[4, 1], [6, 2], [8, 3], [16, 5]][detail];
  const layers = [[y - 0.15, r, r]];
  if (detail > 1) layers.push([y + 0.3, r, r]);
  for (let i = 1; i < rings; i++) { const a = ((i / rings) * Math.PI) / 2; layers.push([y + 0.3 + rise * Math.sin(a), r * 0.97 * Math.cos(a), r * 0.97 * Math.cos(a)]); }
  layers.push([y + 0.3 + rise, 0, 0]);
  lathe(out, 'lead', [x, z], layers, sides, DOME, { rotation: Math.PI / sides });
  if (detail < 2) return;
  const t = y + 0.25 + rise;
  if (detail === 2) return lathe(out, 'lead', [x, z], [[t, 0.14, 0.14], [t + 1.1, 0, 0]], 4, DOME);
  lathe(out, 'lead', [x, z], [[t, 0.2, 0.2], [t + 0.3, 0.07, 0.07], [t + 0.5, 0.16, 0.16], [t + 0.7, 0.05, 0.05], [t + 1.2, 0, 0]], 6, LEAD);
}

// ------------------------------------------------------------------------------------------------ the two streets
/**
 * Raised walls with their windows and the long roof; `along` is 0 for the longer street (x) and 1 for the shorter (z).
 * `roofs` are the runs of the roof, `walls` those of the walls: neither crosses the line where the floor starts to fall.
 */
function nave(out, detail, along, roofs, walls, windows) {
  const p = (s, t, y) => (along ? [t, y, s] : [s, y, t]);
  const o = NAVE + (detail ? 0.45 : 0);
  for (const s of [-1, 1]) {
    for (const [a, b] of roofs) {
      face(out, 'lead', [p(a, s * o, EAVE - 0.05), p(b, s * o, EAVE - 0.05), p(b, 0, RIDGE), p(a, 0, RIDGE)], along ? [s, 3, 0] : [0, 3, s], LEAD);
      if (detail > 1) face(out, 'lead', [p(a, s * o, EAVE - 0.05), p(b, s * o, EAVE - 0.05), p(b, s * NAVE, EAVE - 0.12), p(a, s * NAVE, EAVE - 0.12)], [0, -1, 0], LEAD_DARK);
    }
    const F = along ? (s > 0 ? west(NAVE) : east(-NAVE)) : s > 0 ? north(NAVE) : south(-NAVE);
    const sign = along ? -s : s;
    for (const [q, r] of walls) {
      const span = sign > 0 ? [q, r] : [-r, -q];
      flat(out, 'masonry', F, ...span, 4.8, EAVE - 0.1, 0, detail < 2 ? MIXED : BRICK);
      if (!detail) continue;
      const mine = windows.filter((w) => w > q + 1 && w < r - 1).map((w) => sign * w);
      const y = 7.45;
      courses(out, F, span, [6.4, EAVE - 0.35], detail, 7 + along * 31 + s + q, mine.map((u) => hole(u, y, 0.36, 1, true)));
      eaves(out, F, span, EAVE, detail, { proud: 0.24 });
      for (const u of mine) window(out, F, u, y, detail, { height: 1, plain: true });
    }
  }
}

/** Gable wall at the end of a street with its tall arched niche and the gate in it. */
function gate(out, F, detail) {
  const gable = (u) => RIDGE + 0.35 - (Math.abs(u) / (NAVE + 0.5)) * (RIDGE - EAVE + 0.1);
  const W = NAVE + 0.5;
  const niche = { u: 0, half: 3.3, low: -0.4, spring: 3.6, rise: 3.7, depth: 1.7, open: true, striped: true, ring: 0.7 };
  if (detail < 2) {
    skin(out, F, [-W, W], FOOT, gable, [niche], detail);
    return;
  }
  skin(out, F, [-W, W], FOOT, gable, [niche], detail);
  // Back of the niche: white half dome with a little window over the gate.
  const B = { ...F, P: (u, y, d = 0) => F.P(u, y, d - 1.7) };
  skin(out, B, [-3.35, 3.35], -0.4, 7.4, [{ u: 0, half: 1.75, low: -0.4, spring: 2, rise: 1.7, depth: 0.5, open: true, ring: 0.35 }], detail, { color: MARBLE });
  const I = facade([F.origin[0] - F.normal[0] * 2.25, F.origin[1] - F.normal[1] * 2.25], [-F.along[0], -F.along[1]]);
  skin(out, I, [-IN, IN], -0.4, CROWN, [{ u: 0, half: 1.75, low: -0.4, spring: 2, rise: 1.7, depth: 0.05, open: true, ring: 0.35 }], detail, { color: PLASTER });
  flat(out, 'paint', B, -0.45, 0.45, 4.7, 5.6, 0.06, DARK);
  if (detail === 3) flat(out, 'paint', B, -0.75, 0.75, 4.05, 4.45, 0.06, STONE_DARK);
  for (const s of [-1, 1]) {
    // Thickness and top of the gable wall.
    face(out, 'stone', [F.P(s * W, FOOT, 0), F.P(s * W, FOOT, -1), F.P(s * W, gable(W), -1), F.P(s * W, gable(W), 0)], [F.along[0] * s, 0, F.along[1] * s], STONE);
    face(out, 'masonry', [F.P(s * W, gable(W), 0.2), F.P(0, gable(0), 0.2), F.P(0, gable(0), -1), F.P(s * W, gable(W), -1)], [0, 1, 0], TEETH);
    face(out, 'masonry', [F.P(s * W, gable(W) - 0.45, 0.2), F.P(0, gable(0) - 0.45, 0.2), F.P(0, gable(0), 0.2), F.P(s * W, gable(W), 0.2)], [F.normal[0], 0, F.normal[1]], TEETH);
    face(out, 'masonry', [F.P(s * W, gable(W) - 0.45, 0.2), F.P(0, gable(0) - 0.45, 0.2), F.P(0, gable(0) - 0.45, 0), F.P(s * W, gable(W) - 0.45, 0)], [0, -1, 0], TEETH);
    face(out, 'masonry', [F.P(s * W, gable(W), -1), F.P(0, gable(0), -1), F.P(0, EAVE, -1), F.P(s * W, EAVE - 0.5, -1)], [-F.normal[0], 0, -F.normal[1]], TEETH);
  }
}

/** The inside of a street from a to b: shops under arched windows, the vault with striped arches, skylights and flags. */
function inside(out, detail, along, [a, b], breaks = []) {
  if (detail < 2) return;
  const p = (s, t, y) => (along ? [t, y, s] : [s, y, t]);
  const n = Math.max(1, Math.round((b - a) / BAY)),
    w = (b - a) / n;
  const steps = detail === 3 ? 6 : 3;
  const curve = Array.from({ length: steps + 1 }, (_, i) => { const q = ((i / steps) * Math.PI) / 2; return [IN * Math.cos(q), SPRING + (CROWN - SPRING) * Math.sin(q)]; });
  for (let i = 0; i < n; i++) {
    const [s0, s1] = [a + w * i, a + w * (i + 1)],
      m = (s0 + s1) / 2;
    for (const s of [-1, 1]) {
      const back = along ? [-s, 0, 0] : [0, 0, -s];
      const wall = (x0, x1, y0, y1, d, slot, color) => face(out, slot, [p(x0, s * (IN - d), y0), p(x1, s * (IN - d), y0), p(x1, s * (IN - d), y1), p(x0, s * (IN - d), y1)], back, color);
      const gap = breaks.some(([lo, hi]) => m > lo && m < hi);
      if (!gap) wall(s0, s1, -0.4, SPRING, 0, 'stone', STONE);
      for (let k = 1; k <= steps; k++) {
        const [q, r] = [curve[k - 1], curve[k]];
        face(out, 'paint', [p(s0, s * q[0], q[1]), p(s1, s * q[0], q[1]), p(s1, s * r[0], r[1]), p(s0, s * r[0], r[1])], along ? [-s, -0.6, 0] : [0, -0.6, -s], VAULT);
        if (detail < 3) continue;
        // Striped arch between the bays.
        const e = 0.06,
          l = Math.hypot(q[0] - r[0], q[1] - r[1]);
        const parts = 2;
        for (let j = 0; j < parts; j++) {
          const f = (t) => [q[0] + (r[0] - q[0]) * t - (e * (r[1] - q[1])) / l, q[1] + (r[1] - q[1]) * t - (e * (q[0] - r[0])) / l];
          const [g, h] = [f(j / parts), f((j + 1) / parts)];
          face(out, 'paint', [p(s0 - 0.42, s * g[0], g[1]), p(s0 + 0.42, s * g[0], g[1]), p(s0 + 0.42, s * h[0], h[1]), p(s0 - 0.42, s * h[0], h[1])], along ? [-s, -0.6, 0] : [0, -0.6, -s], (k * 2 + j) % 2 ? DARK : MARBLE);
        }
      }
      if (gap) continue;
      const id = i * 2 + (s > 0 ? 1 : 0) + along * 40;
      // Shop: goods, counter, sign, and the glazed arch over it.
      const e = 0.42;
      wall(s0 + e, s1 - e, 0.05, 1.05, 0.55, 'paint', pick(GOODS, id * 3 + 1));
      face(out, 'paint', [p(s0 + e, s * (IN - 0.55), 1.05), p(s1 - e, s * (IN - 0.55), 1.05), p(s1 - e, s * (IN - 0.04), 1.6), p(s0 + e, s * (IN - 0.04), 1.6)], along ? [-s, 1, 0] : [0, 1, -s], pick(GOODS, id * 5));
      wall(s0 + e, s1 - e, 1.55, 2.75, 0.05, 'paint', pick(GOODS, id * 7 + 3));
      wall(s0 + 0.2, s1 - 0.2, 2.75, 3.35, 0.16, 'paint', pick(SIGNS, id));
      const half = w / 2 - 0.75;
      const o = arch({ u: 0, half, low: 3.4, spring: 3.9, rise: 1.7 }, detail === 3 ? 4 : 2),
        big = arch({ u: 0, half: half + 0.34, low: 3.4, spring: 3.9, rise: 2.04 }, detail === 3 ? 4 : 2);
      face(out, 'paint', o.map(([u, y]) => p(m + u, s * (IN - 0.2), y)), back, GLASS);
      if (detail < 3) continue;
      for (let k = 0; k + 1 < o.length; k++) face(out, 'paint', [o[k], o[k + 1], big[k + 1], big[k]].map(([u, y]) => p(m + u, s * (IN - 0.24), y)), back, k % 2 ? DARK : MARBLE);
      for (let k = -1; k <= 1; k++) wall(m + k * half * 0.5 - 0.05, m + k * half * 0.5 + 0.05, 3.4, k ? 5.05 : 5.5, 0.25, 'paint', WOOD);
      wall(m - half, m + half, 4.25, 4.35, 0.27, 'paint', WOOD);
      // The counters' upper rows and the goods hung over them.
      for (let k = 0; k < 4; k++) {
        const q = s0 + e + ((w - 2 * e) * k) / 4;
        face(out, 'paint', [p(q + 0.06, s * (IN - 0.62), 0.94), p(q + (w - 2 * e) / 4 - 0.06, s * (IN - 0.62), 0.94), p(q + (w - 2 * e) / 4 - 0.06, s * (IN - 0.22), 1.45), p(q + 0.06, s * (IN - 0.22), 1.45)], along ? [-s, 1, 0] : [0, 1, -s], pick(GOODS, id * 5 + k * 3 + 1));
        wall(q + 0.12, q + (w - 2 * e) / 4 - 0.12, 1.85, 2.6, 0.12, 'paint', pick(GOODS, id + k * 5));
      }
      // Skylight in the vault.
      if (i % 2) {
        const c = (t) => { const v = (t * Math.PI) / 2; return [IN * Math.cos(v) - 0.09, SPRING + (CROWN - SPRING) * Math.sin(v) - 0.09]; };
        const [g, h] = [c(0.5), c(0.68)];
        face(out, 'paint', [p(m - 0.42, s * g[0], g[1]), p(m + 0.42, s * g[0], g[1]), p(m + 0.42, s * h[0], h[1]), p(m - 0.42, s * h[0], h[1])], along ? [-s, -1, 0] : [0, -1, -s], DAY);
      } else {
        const g = [p(s0 + 0.25, s * (IN - 0.65), 2.7), p(s0 + 0.25, s * (IN - 0.17), 2.7), p(s0 + 0.25, s * (IN - 0.17), 3.35), p(s0 + 0.25, s * (IN - 0.65), 3.35)];
        fan(out, 'paint', g, RED);
        fan(out, 'paint', [...g].reverse(), RED);
      }
    }
  }
}

/** Groined vault over the crossing. */
function crossing(out, detail) {
  if (detail < 2) return;
  const steps = detail === 3 ? 6 : 3;
  const c = Array.from({ length: steps + 1 }, (_, i) => { const q = ((i / steps) * Math.PI) / 2; return [IN * Math.cos(q), SPRING + (CROWN - SPRING) * Math.sin(q)]; });
  for (const s of [-1, 1])
    for (const r of [-1, 1])
      for (let k = 1; k <= steps; k++) {
        const [q, h] = [c[k - 1], c[k]];
        for (const swap of [false, true]) {
          // Each web runs from its end of the crossing to the groin.
          const pt = (along, across, y) => (swap ? [across, y, along] : [along, y, across]);
          face(out, 'paint', [pt(r * IN, s * q[0], q[1]), pt(r * IN, s * h[0], h[1]), pt(r * h[0], s * h[0], h[1]), pt(r * q[0], s * q[0], q[1])].filter((v, i, all) => all.findIndex((o) => o.every((w, m) => Math.abs(w - v[m]) < 1e-6)) === i), swap ? [-s, -0.6, 0] : [0, -0.6, -s], VAULT);
        }
      }
}

// ------------------------------------------------------------------------------------------------ rooms and shops
/** Rooms on the garden side: walls in stone and brick courses, a flat lead roof with one dome to a bay. */
function gardenSide(out, detail) {
  const top = 6.3;
  const run = (F, sign, [a, b], reach) => {
    const n = Math.round((b - a) / BAY),
      w = (b - a) / n;
    const spots = Array.from({ length: n }, (_, i) => sign * (a + w * (i + 0.5)));
    const span = sign > 0 ? [a, b] : [-b, -a];
    const doors = sign * PASS > span[0] && sign * PASS < span[1] ? [{ u: PASS, ...MOUTH }] : [];
    skin(out, F, span, FOOT, top + (detail > 1 ? reach : 0), doors, detail, { slot: 'masonry', color: detail < 2 ? MIXED : BRICK });
    if (!detail) return;
    courses(out, F, span, [0.1, top - 0.4], detail, 53 + a, [...spots.map((u) => hole(u, 4.2, 0.36, 1, true)), ...doors.map((h) => [h.u - 2.2, h.u + 2.2, 0, 4.3])]);
    eaves(out, F, span, top + 0.05, detail);
    for (const u of spots) window(out, F, u, 4.2, detail, { height: 1, plain: true });
  };
  run(east(YARD_X), 1, [YARD_Z, NORTH], 0.071);
  run(north(YARD_Z), 1, [EAST, YARD_X], 0.035);
  const e = detail > 1 ? 0.4 : 0;
  const roof = (points) => face(out, 'lead', points, [0, 1, 0], LEAD);
  // The slopes of both streets meet in a valley over the corner room.
  const edge = top + (e * (7 - top)) / (YARD_Z + e - NAVE);
  roof([[YARD_X - e, edge, YARD_Z], [YARD_X - e, edge, NORTH], [-NAVE, 7, NORTH], [-NAVE, 7, YARD_Z]]);
  roof([[EAST, top, YARD_Z + e], [YARD_X - e, top, YARD_Z + e], [YARD_X - e, 7, NAVE], [EAST, 7, NAVE]]);
  roof([[YARD_X - e, edge, YARD_Z], [YARD_X - e, 7, NAVE], [-NAVE, 7, NAVE]]);
  roof([[YARD_X - e, edge, YARD_Z], [-NAVE, 7, YARD_Z], [-NAVE, 7, NAVE]]);
  const every = detail === 0 ? 2 : 1;
  const put = (x, z) => dome(out, x, 6.45, z, 2.25, 1.7, detail);
  const n1 = Math.round((NORTH - YARD_Z) / BAY),
    n0 = Math.round((YARD_X - EAST) / BAY);
  for (let i = 0; i < n1; i += every) put(-7.7, YARD_Z + ((NORTH - YARD_Z) * (i + 0.5)) / n1);
  for (let i = 0; i < n0; i += every) put(EAST + ((YARD_X - EAST) * (i + 0.5)) / n0, 8.1);
  put(-7.7, 8.1);
}

/** A row of arched shops: glazed lunettes in a stone wall, awnings and lit goods below. */
function arcade(out, F, [u0, u1], top, detail, seed, { shops = true, skip = [] } = {}) {
  const n = Math.max(1, Math.round((u1 - u0) / BAY)),
    w = (u1 - u0) / n;
  const spots = Array.from({ length: n }, (_, i) => u0 + w * (i + 0.5));
  const free = spots.filter((u) => !skip.some((v) => Math.abs(v.u - u) < v.half + w * 0.4));
  skin(out, F, [u0, u1], FOOT, top, [...free.map((u) => ({ u, half: Math.min(1.75, w / 2 - 0.55), low: 2.95, spring: 3.1, rise: 1.25, depth: 0.35, ring: 0.42 })), ...skip], detail);
  if (detail < 2) {
    if (detail === 1 && shops) flat(out, 'paint', F, u0 + 0.4, u1 - 0.4, 0.2, 2.8, 0.09, pick(AWNINGS, seed));
    return;
  }
  fbox(out, 'stone', F, u0, u1, top - 0.18, top + 0.05, -0.02, 0.25, STONE_DARK, { bottom: true });
  if (!shops) return;
  free.forEach((u, i) => {
    const h = w / 2 - 0.3;
    flat(out, 'paint', F, u - h, u + h, 0.1, 2.75, 0.07, pick(SIGNS, seed + i));
    if (detail === 3)
      for (let k = 0; k < 3; k++) {
        const a = u - h + (2 * h * k) / 3;
        flat(out, 'paint', F, a + 0.15, a + (2 * h) / 3 - 0.15, 1.5, 2.45, 0.11, pick(GOODS, seed + i * 5 + k * 3 + 1));
      }
    fbox(out, 'paint', F, u - h + 0.1, u + h - 0.1, 0.05, 0.95, 0, 0.8, pick(GOODS, seed + i * 7 + 2));
    const o = [F.P(u - w / 2 + 0.06, 2.92, 0.04), F.P(u + w / 2 - 0.06, 2.92, 0.04), F.P(u + w / 2 - 0.06, 2.45, 2), F.P(u - w / 2 + 0.06, 2.45, 2)];
    const color = pick(AWNINGS, seed + i);
    fan(out, 'paint', [...o].reverse(), color);
    fan(out, 'paint', o, color);
  });
}

/** Rooms on the town side under plain lead slopes, and the later shops towards the square. */
function townSide(out, detail) {
  const [hi, low] = [7.2, 5.5],
    lo = low + (detail < 2 ? 0.05 : 0);
  const up = [0, 1, 0];
  // Behind the longer street, with the passage to the Ketenciler Gate.
  const S = south(-13.1);
  arcade(out, S, [NAVE + 0.5, -EAST], lo, detail, 3, { shops: false, skip: [{ u: -PASS, ...MOUTH }] });
  face(out, 'lead', [[EAST, hi, -NAVE], [-NAVE, hi, -NAVE], [-NAVE, low + 0.05, -13.1], [EAST, low + 0.05, -13.1]], up, LEAD);
  flat(out, 'stone', east(-NAVE), SOUTH, -13.1, FOOT, 4.9, 0, STONE);
  // Between the two short ends.
  arcade(out, south(SOUTH), [-WEST, -NAVE - 0.5], lo, detail, 5, { shops: false });
  arcade(out, west(WEST), [NAVE + 0.5, -SOUTH], lo, detail, 7);
  face(out, 'lead', [[NAVE, hi, -NAVE], [WEST, hi, -NAVE], [WEST, low + 0.05, SOUTH], [NAVE, low + 0.05, SOUTH]], up, LEAD);
  // The slope beside the shorter street and the flat roofs of the row before it.
  const eave = 5.75,
    row = 4.9;
  const roof = (z0, z1) => {
    face(out, 'lead', [[NAVE, hi, z0], [NAVE, hi, z1], [11.4, eave, z1], [11.4, eave, z0]], up, LEAD);
    const F = west(11.2);
    flat(out, 'masonry', F, -z1, -z0, row - 0.35, eave - 0.05, 0, detail < 2 ? MIXED : BRICK);
    courses(out, F, [-z1, -z0], [row - 0.3, eave - 0.3], detail, 61 + z0);
    if (detail > 1) fbox(out, 'masonry', F, -z1, -z0, eave - 0.3, eave - 0.1, -0.02, 0.2, TEETH, { bottom: true });
  };
  roof(NAVE, YARD_Z);
  roof(YARD_Z, NORTH);
  const [x1, x2, zm] = [WEST, 21.5, 44.5];
  arcade(out, west(x1), [-YARD_Z, -NAVE - 0.5], row, detail, 9);
  arcade(out, west(x1), [-zm, -YARD_Z], row, detail, 11);
  arcade(out, west(x2), [-NORTH, -zm], row, detail, 13);
  arcade(out, south(zm), [-x2, -x1], row, detail, 17, { shops: false });
  flat(out, 'stone', north(NORTH), 11.2, x2, FOOT, row, 0, STONE);
  for (const [z0, z1, x] of [[NAVE, YARD_Z, x1], [YARD_Z, zm, x1], [zm, NORTH, x2]]) face(out, 'lead', [[11.2, row - 0.3, z0], [11.2, row - 0.3, z1], [x - 0.35, row - 0.3, z1], [x - 0.35, row - 0.3, z0]], up, FLAT);
  if (detail > 0)
    for (const [z0, z1, x] of [[NAVE, YARD_Z, x1], [YARD_Z, zm, x1], [zm, NORTH, x2]]) {
      face(out, 'stone', [[x - 0.35, row - 0.35, z0], [x - 0.35, row - 0.35, z1], [x - 0.35, row, z1], [x - 0.35, row, z0]], [-1, 0, 0], STONE_DARK);
      face(out, 'stone', [[x - 0.35, row, z0], [x - 0.35, row, z1], [x, row, z1], [x, row, z0]], up, STONE_DARK);
    }
  // Low stalls beside the main pavilion.
  const [a, b] = [NORTH, 101.4];
  arcadeStalls(out, detail, a, b, x2);
}

function arcadeStalls(out, detail, a, b, x) {
  const top = 3.1;
  const N = north(b),
    W = west(x);
  flat(out, 'paint', N, 11.2, x, FOOT, top, 0, SIGNS[0]);
  flat(out, 'paint', W, -b, -a, FOOT, top, 0, SIGNS[1]);
  face(out, 'paint', [[11.2, top + 0.7, a], [11.2, top + 0.7, b], [x + 0.6, top, b], [x + 0.6, top, a]], [0, 1, 0], AWNINGS[1]);
  face(out, 'paint', [[11.2, top + 0.7, b], [x, top + 0.04, b], [x, top - 0.1, b], [11.2, top - 0.1, b]], [0, 0, 1], AWNINGS[1]);
  if (detail < 2) return;
  face(out, 'paint', [[x, top - 0.02, a], [x, top - 0.02, b], [x + 0.6, top - 0.02, b], [x + 0.6, top - 0.02, a]], [0, -1, 0], AWNINGS[2]);
  for (let i = 0; i < 3; i++) flat(out, 'paint', W, -b + 0.4 + i * 5.1, -b + 5 + i * 5.1, 0.3, 2.7, 0.07, pick(GOODS, i * 3));
  for (let i = 0; i < 2; i++) flat(out, 'paint', N, 11.7 + i * 4.9, 16.1 + i * 4.9, 0.3, 2.7, 0.07, pick(GOODS, i * 3 + 1));
}

/** Cross passage of the longer street. */
const PASS = -48.9;
const MOUTH = { half: 1.7, low: -0.4, spring: 2, rise: 1.8, depth: 0.7, open: true, ring: 0.45 };
function passage(out, detail) {
  if (detail < 2) return;
  const [a, b] = [PASS - 1.9, PASS + 1.9],
    top = SPRING;
  for (const s of [-1, 1]) {
    const mouth = s < 0 ? -12.4 : YARD_Z - 0.7;
    const [z0, z1] = s < 0 ? [mouth, -IN] : [IN, mouth];
    skin(out, s < 0 ? north(mouth) : south(mouth), s < 0 ? [a, b] : [-b, -a], -0.4, top, [{ ...MOUTH, u: s < 0 ? PASS : -PASS, half: 1.69, ring: 0, depth: 0.02 }], detail);
    face(out, 'stone', [[a, -0.4, z0], [a, -0.4, z1], [a, top, z1], [a, top, z0]], [1, 0, 0], STONE);
    face(out, 'stone', [[b, -0.4, z0], [b, -0.4, z1], [b, top, z1], [b, top, z0]], [-1, 0, 0], STONE);
    face(out, 'paint', [[a, top, z0], [b, top, z0], [b, top, z1], [a, top, z1]], [0, -1, 0], VAULT);
  }
}

// ------------------------------------------------------------------------------------------------ the pavilions
const HIGH = 10.3;
const PAIRS = [-5.6, -3.75, -0.78, 0.78, 3.75, 5.6];

/** Three arches below, three pairs of windows above. */
function mainPavilion(out, detail) {
  const [half, front, wide, rear] = [7.9, 106.5, 11.2, 101.9];
  const F = north(front);
  const sill = 6.45;
  const arches = [-5.25, 5.25].map((u) => ({ u, half: 1.85, low: 3, spring: 3.15, rise: 1.75, depth: 0.6, ring: 0.55 }));
  const middle3 = { u: 0, half: 2.05, low: -0.4, spring: 2.6, rise: 2.2, depth: 0.9, open: true, ring: 0.55 };
  skin(out, F, [-half, half], FOOT, 5.8, [...arches, middle3], detail);
  const upper = (G, span, list, seed) => {
    flat(out, 'masonry', G, ...span, 5.8, HIGH, 0, detail < 2 ? MIXED : BRICK);
    if (!detail) return;
    courses(out, G, span, [6, HIGH - 0.45], detail, seed, list.map((u) => hole(u, sill)));
    for (const u of list) window(out, G, u, sill, detail);
  };
  upper(F, [-half, half], PAIRS, 101);
  if (detail > 1) {
    fbox(out, 'stone', F, -half - 0.1, half + 0.1, 5.7, 5.95, -0.02, 0.2, STONE_DARK, { bottom: true });
    for (const h of arches) {
      flat(out, 'paint', F, h.u - 2.1, h.u + 2.1, 0.15, 2.4, 0.1, SIGNS[1]);
      fbox(out, 'paint', F, h.u - 2.2, h.u + 2.2, 2.35, 3, 0, 0.35, SIGNS[2], { bottom: true });
      if (detail === 3) for (let k = 0; k < 4; k++) flat(out, 'paint', F, h.u - 1.95 + k, h.u - 1.1 + k, 0.8, 2.1, 0.14, pick(GOODS, k * 3 + (h.u > 0 ? 1 : 6)));
    }
    fbox(out, 'paint', F, -2, 2, 2.55, 2.95, -0.5, -0.3, RED, { bottom: true });
  }
  for (const s of [-1, 1]) {
    // Sides of the front bay, then the wider part behind it.
    const G = s > 0 ? west(half) : east(-half),
      f = s > 0 ? -1 : 1;
    const span = (a, b) => (f > 0 ? [a, b] : [-b, -a]);
    const wall = (H, sp, list, seed) => {
      flat(out, 'masonry', H, ...sp, FOOT, HIGH, 0, detail < 2 ? MIXED : BRICK);
      if (!detail) return;
      courses(out, H, sp, [0.1, HIGH - 0.45], detail, seed, list.map(([u, y]) => hole(u, y, 0.36, 1, true)));
      for (const [u, y] of list) window(out, H, u, y, detail, { height: 1, plain: true });
    };
    wall(G, span(rear, front), [], 111 + s);
    wall(north(rear), s > 0 ? [half, wide] : [-wide, -half], [], 121 + s);
    wall(s > 0 ? west(wide) : east(-wide), span(NORTH, rear), s > 0 ? [[-98.5, 7.2], [-94.5, 5], [-90, 7.2]] : [[90, 7.2], [94, 7.2], [97.5, 4]], 131 + s);
    wall(south(NORTH), s > 0 ? [-wide, -NAVE] : [NAVE, wide], [], 141 + s);
    const E = { proud: 0.4, slot: 'stone', color: STONE_DARK };
    eaves(out, G, span(rear, front), HIGH, detail, E);
    eaves(out, north(rear), s > 0 ? [half, wide] : [-wide, -half], HIGH, detail, E);
    eaves(out, s > 0 ? west(wide) : east(-wide), span(NORTH, rear), HIGH, detail, { ...E, ends: 0.4 });
    eaves(out, south(NORTH), s > 0 ? [-wide, -NAVE] : [NAVE, wide], HIGH, detail, E);
  }
  eaves(out, F, [-half, half], HIGH, detail, { proud: 0.4, ends: 0.4, slot: 'stone', color: STONE_DARK });
  // Lead roofs: a hip over the wide part, a low slope with three domes over the front bay.
  const o = detail > 1 ? 0.4 : 0.1,
    y = HIGH - 0.06,
    top = 12.3;
  const [zr0, zr1] = [91.5, 96.5];
  const c = [[-wide - o, y, rear + o], [wide + o, y, rear + o], [wide + o, y, NORTH - o], [-wide - o, y, NORTH - o]];
  const [r1, r0] = [[0, top, zr1], [0, top, zr0]];
  const lead = (points, dir) => face(out, 'lead', points, dir, LEAD);
  lead([c[0], c[1], r1], [0, 1, 1]);
  lead([c[1], c[2], r0, r1], [1, 1, 0]);
  lead([c[2], c[3], r0], [0, 1, -1]);
  lead([c[3], c[0], r1, r0], [-1, 1, 0]);
  const back = 10.95;
  const zb = rear + o - ((back - y) / (top - y)) * (rear + o - zr1);
  lead([[-half - o, y, front + o], [half + o, y, front + o], [half + o, back, zb], [-half - o, back, zb]], [0, 1, 0.2]);
  for (const s of [-1, 1]) face(out, 'lead', [[s * (half + o), y, front + o], [s * (half + o), back, zb], [s * (half + o), y, zb]], [s, 0, 0], LEAD);
  for (const x of [-5.2, 0, 5.2]) dome(out, x, 10.45, 104.1, 2.15, 1.5, detail);
  if (detail > 1) fbox(out, 'stone', north(95), 6, 7.6, 10.6, 12.2, 0, 1.2, STONE_DARK);
  // Porch behind the middle arch and the door of the street.
  if (detail < 2) return;
  const [z0, z1] = [rear - 1.2, front - 0.9];
  for (const s of [-1, 1]) face(out, 'stone', [[s * 2.05, -0.4, z0], [s * 2.05, -0.4, z1], [s * 2.05, 5.2, z1], [s * 2.05, 5.2, z0]], [-s, 0, 0], STONE);
  face(out, 'paint', [[-2.05, 5.2, z0], [2.05, 5.2, z0], [2.05, 5.2, z1], [-2.05, 5.2, z1]], [0, -1, 0], VAULT);
  skin(out, south(z1), [-2.05, 2.05], -0.4, 5.2, [{ ...middle3, half: 2.04, ring: 0, depth: 0.02 }], detail);
  const D = north(z0);
  skin(out, D, [-2.05, 2.05], -0.4, 5.2, [{ u: 0, half: 1.45, low: -0.4, spring: 2, rise: 1.5, depth: 0.7, open: true, ring: 0.3 }], detail);
  skin(out, south(z0 - 0.7), [-IN, IN], -0.4, CROWN, [{ u: 0, half: 1.45, low: -0.4, spring: 2, rise: 1.5, depth: 0.05, open: true, ring: 0.3 }], detail, { color: PLASTER });
}

/** Haseki Gate: the projecting room on corbels over the arch, shops and pairs of windows on both sides. */
function hasekiPavilion(out, detail) {
  const [x, za, zb, mid] = [-132.7, -13.1, 17, 2];
  const F = east(x);
  const sides = [-1, 1].flatMap((s) => [[6.5, 1.75, 1.8], [10.5, 1.45, 1.6], [13.55, 1, 1.25]].map(([u, half, rise]) => ({ u: mid + s * u, half, low: 2.95, spring: 3.1, rise, depth: 0.5, ring: 0.5 })));
  const door = { u: mid, half: 2.35, low: -0.4, spring: 2.3, rise: 2.5, depth: 0.9, open: true, ring: 0.5 };
  skin(out, F, [za, zb], FOOT, 5.8, [...sides, door], detail);
  const list = [-1, 1].flatMap((s) => [5.6, 7.3, 11, 12.7].map((u) => mid + s * u));
  const tone = detail < 2 ? MIXED : BRICK,
    out0 = 0.9;
  const bay = [mid - 4, mid + 4];
  for (const span of [[za, bay[0]], [bay[1], zb]]) {
    flat(out, 'masonry', F, ...span, 5.8, HIGH, 0, tone);
    if (!detail) continue;
    const mine = list.filter((u) => u > span[0] && u < span[1]);
    courses(out, F, span, [6, HIGH - 0.45], detail, 201 + span[0], mine.map((u) => hole(u, 6.45)));
    for (const u of mine) window(out, F, u, 6.45, detail);
    eaves(out, F, span, HIGH, detail, { proud: 0.4, slot: 'stone', color: STONE_DARK });
  }
  const G = east(x - out0);
  flat(out, 'masonry', G, ...bay, 5.95, HIGH + 0.25, 0, tone);
  for (const [z, s] of [[bay[0], -1], [bay[1], 1]]) {
    const H = s > 0 ? north(z) : south(z);
    flat(out, 'masonry', H, ...(s > 0 ? [x - out0, x] : [-x, -x + out0]), 5.95, HIGH + 0.25, 0, tone);
    courses(out, H, s > 0 ? [x - out0, x] : [-x, -x + out0], [6.1, HIGH - 0.2], detail, 211 + s);
    if (detail > 1) eaves(out, H, s > 0 ? [x - out0, x] : [-x, -x + out0], HIGH + 0.25, detail, { proud: 0.4, slot: 'stone', color: STONE_DARK });
  }
  if (detail) {
    const three = [-1.9, 0, 1.9].map((u) => mid + u);
    courses(out, G, bay, [6.1, HIGH - 0.2], detail, 221, three.map((u) => hole(u, 6.45)));
    for (const u of three) window(out, G, u, 6.45, detail);
    eaves(out, G, bay, HIGH + 0.25, detail, { proud: 0.4, ends: 0.4, slot: 'stone', color: STONE_DARK });
  }
  // Slab on corbels.
  face(out, 'stone', [[x, 5.7, bay[0] - 0.1], [x, 5.7, bay[1] + 0.1], [x - out0 - 0.12, 5.7, bay[1] + 0.1], [x - out0 - 0.12, 5.7, bay[0] - 0.1]], [0, -1, 0], STONE_DARK);
  flat(out, 'stone', east(x - out0 - 0.12), bay[0] - 0.1, bay[1] + 0.1, 5.7, 5.98, 0, STONE);
  if (detail > 1) {
    face(out, 'stone', [[x, 5.98, bay[0] - 0.1], [x, 5.98, bay[1] + 0.1], [x - out0 - 0.12, 5.98, bay[1] + 0.1], [x - out0 - 0.12, 5.98, bay[0] - 0.1]], [0, 1, 0], STONE);
    for (const [z, s] of [[bay[0] - 0.1, -1], [bay[1] + 0.1, 1]]) flat(out, 'stone', s > 0 ? north(z) : south(z), ...(s > 0 ? [x - out0 - 0.12, x] : [-x, -x + out0 + 0.12]), 5.7, 5.98, 0, STONE);
    for (let i = 0; i < 9; i++) {
      const u = bay[0] + 0.35 + (i * 7.3) / 8,
        w = 0.24;
      const side = [[0, 4.3], [0.35, 4.45], [0.45, 4.95], [0.8, 5.15], [0.85, 5.72], [0, 5.72]];
      for (const s of [-1, 1]) face(out, 'stone', side.map(([d, y]) => F.P(u + s * w, y, d)), [0, 0, s], STONE);
      for (let k = 0; k < 4; k++) quad4(out, 'stone', F.P(u - w, side[k][1], side[k][0]), F.P(u + w, side[k][1], side[k][0]), F.P(u + w, side[k + 1][1], side[k + 1][0]), F.P(u - w, side[k + 1][1], side[k + 1][0]), STONE_DARK);
    }
    fbox(out, 'stone', F, za, bay[0] - 0.1, 5.7, 5.95, -0.02, 0.2, STONE_DARK, { bottom: true });
    fbox(out, 'stone', F, bay[1] + 0.1, zb, 5.7, 5.95, -0.02, 0.2, STONE_DARK, { bottom: true });
    for (const [i, h] of sides.entries()) {
      const w = h.half + 0.25;
      flat(out, 'paint', F, h.u - w, h.u + w, 0.1, 2.6, 0.08, pick(SIGNS, i));
      if (detail === 3) for (let k = 0; k < 3; k++) flat(out, 'paint', F, h.u - w + (2 * w * k) / 3 + 0.1, h.u - w + (2 * w * (k + 1)) / 3 - 0.1, 0.9, 2.3, 0.12, pick(GOODS, i * 5 + k * 3 + 1));
      const o = [F.P(h.u - w - 0.15, 2.9, 0.04), F.P(h.u + w + 0.15, 2.9, 0.04), F.P(h.u + w + 0.15, 2.5, 1.8), F.P(h.u - w - 0.15, 2.5, 1.8)];
      fan(out, 'paint', o, AWNINGS[3]);
      fan(out, 'paint', [...o].reverse(), AWNINGS[3]);
    }
    fbox(out, 'paint', F, mid - 2.3, mid + 2.3, 2.5, 2.95, -0.5, -0.3, RED, { bottom: true });
  }
  // Ends and rear.
  const E = { proud: 0.4, slot: 'stone', color: STONE_DARK };
  for (const [z, s] of [[za, -1], [zb, 1]]) {
    const H = s > 0 ? north(z) : south(z),
      span = s > 0 ? [x, EAST] : [-EAST, -x];
    const windows = [s * -130, s * -125.2];
    flat(out, 'masonry', H, ...span, FOOT, HIGH, 0, tone);
    if (!detail) continue;
    courses(out, H, span, [0.1, HIGH - 0.45], detail, 231 + s, windows.map((u) => hole(u, 6.45)));
    for (const u of windows) window(out, H, u, 6.45, detail);
    eaves(out, H, span, HIGH, detail, { ...E, ends: 0.4 });
  }
  const R = west(EAST);
  for (const span of [[-zb, -NAVE], [NAVE, -za]]) {
    flat(out, 'masonry', R, ...span, FOOT, HIGH, 0, tone);
    courses(out, R, span, [6.4, HIGH - 0.45], detail, 241 + span[0]);
    eaves(out, R, span, HIGH, detail, E);
  }
  // Hipped lead roof with one dome over the middle room.
  const o = detail > 1 ? 0.4 : 0.1,
    y = HIGH - 0.06,
    top = 12;
  const xm = (x + EAST) / 2;
  const c = [[x - o, y, za - o], [EAST + o, y, za - o], [EAST + o, y, zb + o], [x - o, y, zb + o]];
  const [r0, r1] = [[xm, top, za + 5], [xm, top, zb - 5]];
  const lead = (points, dir) => face(out, 'lead', points, dir, LEAD);
  lead([c[0], c[1], r0], [0, 1, -1]);
  lead([c[1], c[2], r1, r0], [1, 1, 0]);
  lead([c[2], c[3], r1], [0, 1, 1]);
  lead([c[3], c[0], r0, r1], [-1, 1, 0]);
  if (detail) {
    const [a, b] = [bay[0] - o, bay[1] + o],
      e = x - out0 - o,
      yy = HIGH + 0.2,
      xi = x + 1.96,
      yi = 10.99;
    lead([[e, yy, a], [e, yy, b], [xi, yi, b], [xi, yi, a]], [-1, 2, 0]);
    for (const [z, s] of [[a, -1], [b, 1]]) face(out, 'lead', [[e, yy, z], [xi, yi, z], [x - o, y, z]], [0, 0, s], LEAD_DARK);
  }
  dome(out, xm, 11.7, mid, 2.5, 1.7, detail);
  if (detail > 1) {
    fbox(out, 'masonry', west(EAST - 3), 6, 7.2, 10.6, 13.2, 0, 1, TEETH);
    fbox(out, 'stone', west(EAST - 2.9), 5.9, 7.3, 13.2, 13.45, -0.1, 1.2, MARBLE, { bottom: true });
  }
  if (detail < 2) return;
  // The hall behind the gate.
  const [z0, z1, h] = [mid - 2.35, IN, 5.4];
  face(out, 'stone', [[x + 0.9, -0.4, z0], [EAST, -0.4, z0], [EAST, h, z0], [x + 0.9, h, z0]], [0, 0, 1], STONE);
  face(out, 'stone', [[x + 0.9, -0.4, mid + 2.35], [EAST + 0.02, -0.4, mid + 2.35], [EAST + 0.02, h, mid + 2.35], [x + 0.9, h, mid + 2.35]], [0, 0, -1], STONE);
  face(out, 'paint', [[x + 0.9, h, z0], [EAST, h, z0], [EAST, h, mid + 2.35], [x + 0.9, h, mid + 2.35]], [0, -1, 0], VAULT);
  skin(out, west(x + 0.9), [-mid - 2.35, -z0], -0.4, h, [{ ...door, u: -mid, half: 2.34, ring: 0, depth: 0.02 }], detail);
  // Wall between the hall and the street.
  const I = east(EAST);
  flat(out, 'stone', I, z1, mid + 2.35, -0.4, h, 0, STONE);
  const J = west(EAST + 0.02);
  flat(out, 'stone', J, -IN, IN, h, CROWN, 0, PLASTER);
  flat(out, 'stone', J, -z0, IN, -0.4, h, 0, STONE);
}

function build(target, detail) {
  const out = lean(target);
  const step = (a, b, offset, n) => Array.from({ length: n }, (_, i) => a + offset + ((b - a - offset * 2) * i) / (n - 1));
  nave(out, detail, 0, [[EAST - 3, WEST]], [[EAST, -NAVE], [NAVE, WEST]], [...step(EAST, -NAVE, 5.3, 11), 10.6]);
  nave(out, detail, 1, [[SOUTH, YARD_Z], [YARD_Z, NORTH], [NORTH, NORTH + 5]], [[SOUTH, -NAVE], [NAVE, YARD_Z], [YARD_Z, NORTH]], [-9.8, ...step(YARD_Z, NORTH, 5.3, 7)]);
  gate(out, south(SOUTH), detail);
  gate(out, west(WEST), detail);
  gardenSide(out, detail);
  townSide(out, detail);
  passage(out, detail);
  mainPavilion(out, detail);
  hasekiPavilion(out, detail);
  const D = 2.25 - 0.02;
  inside(out, detail, 0, [EAST, PASS - 1.9]);
  inside(out, detail, 0, [PASS - 1.9, PASS + 1.9], [[PASS - 2, PASS + 2]]);
  inside(out, detail, 0, [PASS + 1.9, -IN]);
  inside(out, detail, 0, [IN, WEST - D]);
  inside(out, detail, 1, [SOUTH + D, -IN]);
  inside(out, detail, 1, [IN, YARD_Z]);
  inside(out, detail, 1, [YARD_Z, NORTH]);
  inside(out, detail, 1, [NORTH, 101.9 - 1.9]);
  crossing(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: Object.keys(surfaces) });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
