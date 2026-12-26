/**
 * Musée d'Orsay: Victor Laloux's Gare d'Orsay of 1900. The river front in seven great arches between
 * two clock pavilions, with its attic of cartouches, ball-topped pedestals and three seated cities;
 * the long glazed barrel of the train hall behind it; the former hotel wrapped round the west and
 * south sides under a mansard with two lanterned domes; and the glass marquise of the museum entrance.
 *
 * Frame (footprint.json): origin near the middle of the hall, +X runs downstream (west-northwest) to the
 * entrance and +Z to the Seine. The plan is the mapped outline; heights are read from the photographs in
 * reference-observations.json, scaled by the mapped bay spacing. Levels: 0 skyline, 1 district, 2 street,
 * 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.82 },
  lead: { slot: 'trim', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
};

const STONE = rgb('d8caa8'),
  PALE = rgb('e3d7ba'),
  WARM = rgb('cbbb95'),
  SHADE = rgb('a3977a');
const SLATE = rgb('474c55'),
  LEAD = rgb('8f999e'),
  LEAD_DARK = rgb('6b7379'),
  ZINC = rgb('b3bbbe');
const GLASS = rgb('3a454e'),
  PANE = rgb('5d6f76'),
  ROOFGLASS = rgb('3b4551'),
  RED = rgb('5c2f22');
const DIAL = rgb('dfe3de'),
  DIAL_GLASS = rgb('3f4a55'),
  INK = rgb('23262a'),
  GILT = rgb('b18f45');
const IRON = rgb('9a9a78'),
  IRON_GLASS = rgb('a9b3a2'),
  RAIL = rgb('2f3331');

const FRONT = 33.9;
const N = facade([0, FRONT], [1, 0]); // the river front: u is x
const S = facade([0, -41.6], [-1, 0]); // rue de Lille: u is -x
const WEST = facade([79.9, 0], [0, -1]); // the entrance front: u is -z
const E = facade([-93.3, 0], [0, 1]);
const BAYS = Array.from({ length: 7 }, (_, i) => 22.9 - 14.46 * i);
const CLOCKS = [40.35, -81.6];
const EAVE = 21;
const HALL = { x0: -86, x1: 54, z: -5, half: 21, low: 22.4, high: 29.3 };

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const block = (out, slot, x0, z0, x1, z1, y, Y, color) =>
  abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });
/** A box growing out of a wall: front, ends, top and underside, but no back against the wall. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
  quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A moulding along a wall. */
const band = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => stud(out, slot, F, a, b, y, Y, -0.05, d, color);

function arch(u, half, low, spring, steps) {
  const head = roundArch(half, steps).map(([a, y]) => [u + a, spring + y]);
  return low === spring ? head : [[u - half, low], ...head, [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  flat(out, slot, F, u0, left, y0, y1, d, color);
  flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The strip between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A window: a pane, from nearby its surround, up close a cross and a sill. */
function win(out, F, u, y, w, h, detail, { d = 0, color = GLASS, frame = PALE, wide = 0.25, round = false, cross = true } = {}) {
  const half = w / 2;
  if (round && h < half + 0.2) {
    // A lunette: half a disc on its sill.
    const half0 = roundArch(half, pick(detail, 3, 5, 8, 14)).map(([a, v]) => [u + a, y + (v * h) / half]);
    pane(out, 'glass', F, half0, d + 0.06, color);
    if (detail < 2) return;
    const big = roundArch(half + wide, detail === 3 ? 14 : 8).map(([a, v]) => [u + a, y + (v * (h + wide)) / (half + wide)]);
    reveal(out, 'trim', F, big, half0, d + 0.2, d + 0.2, frame);
    if (detail === 3) reveal(out, 'trim', F, big, big, d + 0.2, d, frame);
    return;
  }
  if (round) {
    const o = arch(u, half, y, y + h - half, pick(detail, 2, 4, 6, 10));
    pane(out, 'glass', F, o, d + 0.06, color);
    if (detail < 2) return;
    const O = arch(u, half + wide, y, y + h - half, detail === 3 ? 10 : 6);
    reveal(out, 'trim', F, O, o, d + 0.2, d + 0.2, frame);
    if (detail === 3) reveal(out, 'trim', F, O, O, d + 0.2, d, frame);
  } else {
    flat(out, 'glass', F, u - half, u + half, y, y + h, d + 0.06, color);
    if (detail < 2) return;
    if (detail === 2) {
      flat(out, 'trim', F, u - half - wide, u - half, y, y + h + wide, d + 0.14, frame);
      flat(out, 'trim', F, u + half, u + half + wide, y, y + h + wide, d + 0.14, frame);
      flat(out, 'trim', F, u - half, u + half, y + h, y + h + wide, d + 0.14, frame);
    } else {
      for (const e of [-1, 1]) {
        const a = u + e * half,
          b = u + e * (half + wide);
        flat(out, 'trim', F, Math.min(a, b), Math.max(a, b), y, y + h, d + 0.18, frame);
        quad4(out, 'trim', ...(e < 0 ? [F.P(a, y, d + 0.18), F.P(a, y, d), F.P(a, y + h, d), F.P(a, y + h, d + 0.18)] : [F.P(a, y, d), F.P(a, y, d + 0.18), F.P(a, y + h, d + 0.18), F.P(a, y + h, d)]), frame);
        quad4(out, 'trim', ...(e > 0 ? [F.P(b, y, d + 0.18), F.P(b, y, d), F.P(b, y + h, d), F.P(b, y + h, d + 0.18)] : [F.P(b, y, d), F.P(b, y, d + 0.18), F.P(b, y + h, d + 0.18), F.P(b, y + h, d)]), frame);
      }
      stud(out, 'trim', F, u - half - wide, u + half + wide, y + h, y + h + wide, d, d + 0.2, frame);
    }
  }
  if (detail < 3) return;
  stud(out, 'trim', F, u - half - wide, u + half + wide, y - 0.18, y, d, d + 0.28, frame);
  if (!cross) return;
  flat(out, 'iron', F, u - 0.05, u + 0.05, y, y + h - (round ? half * 0.1 : 0), d + 0.11, RAIL);
  flat(out, 'iron', F, u - half, u + half, y + h * 0.62, y + h * 0.62 + 0.1, d + 0.11, RAIL);
}

/** An iron balcony on its stone slab. */
function balcony(out, F, a, b, y, detail, { color = RAIL, d = 0 } = {}) {
  if (detail < 2) {
    if (detail === 1) flat(out, 'iron', F, a, b, y, y + 0.9, d + 0.12, color);
    return;
  }
  stud(out, 'trim', F, a, b, y - 0.35, y, d, d + 0.95, PALE);
  const n = detail === 3 ? Math.round((b - a) / 0.55) : 0;
  if (!n) {
    fbox(out, 'iron', F, a, b, y, y + 0.95, d + 0.78, d + 0.88, color);
    return;
  }
  fbox(out, 'iron', F, a, b, y + 0.88, y + 0.98, d + 0.78, d + 0.88, color, { bottom: true });
  fbox(out, 'iron', F, a, b, y + 0.1, y + 0.18, d + 0.78, d + 0.88, color, { bottom: true });
  for (let i = 0; i <= n; i++) {
    const u = a + 0.05 + ((b - a - 0.1) * i) / n;
    flat(out, 'iron', F, u - 0.09, u + 0.09, y, y + 0.9, d + 0.84, color);
    quad4(out, 'iron', F.P(u + 0.09, y, d + 0.82), F.P(u - 0.09, y, d + 0.82), F.P(u - 0.09, y + 0.9, d + 0.82), F.P(u + 0.09, y + 0.9, d + 0.82), color);
  }
  for (const u of [a + 0.35, b - 0.35])
    stud(out, 'trim', F, u - 0.2, u + 0.2, y - 1.3, y - 0.3, d, d + 0.6, WARM);
}

/** A stone balustrade: solid from afar, rail and balusters from nearby. */
function balustrade(out, F, a, b, y, Y, d, detail, color = PALE) {
  if (detail < 2) return fbox(out, 'trim', F, a, b, y, Y, d - 0.35, d, color);
  fbox(out, 'trim', F, a, b, y, y + 0.22, d - 0.4, d, color);
  fbox(out, 'trim', F, a, b, Y - 0.2, Y, d - 0.4, d + 0.04, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / (detail === 3 ? 0.62 : 5)));
  const w = detail === 3 ? 0.13 : 0.9;
  for (let i = 0; i <= n; i++) {
    const u = a + w + ((b - a - 2 * w) * i) / n;
    if (detail === 3) fbox(out, 'trim', F, u - w, u + w, y + 0.2, Y - 0.18, d - 0.28, d - 0.06, color);
    else flat(out, 'trim', F, u - w, u + w, y + 0.2, Y - 0.18, d - 0.1, color);
  }
}

/** Offsets a rectilinear or oblique ring inward by `by` metres (ring listed counterclockwise from above). */
function inset(ring, by) {
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n],
      b = ring[(i + 1) % n];
    const dir = (q, r) => {
      const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
      return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
    };
    const [ux, uz] = dir(a, p),
      [vx, vz] = dir(p, b);
    // Outward normals are (-uz, ux) in x/z for facade order, so inward is their opposite.
    const n1 = [uz, -ux],
      n2 = [vz, -vx];
    const k = by / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}

/** The long wing's east end stands against its neighbour, so its roof is cut off straight there. */
const flush = (ring) => ring.map(([x, z]) => [x < -88 ? -92.7 : x, z]);
/** The party wall at that end, a hand higher than the roof it follows. */
function partyWall(out) {
  const [x0, x1] = [-93.3, -92.6];
  const ring = [[-41.3, -1.2], [-26.9, -1.2], [-26.9, 23.45], [-39.6, 23.45], [-41.3, 20.5]];
  const at = (x) => ring.map(([z, y]) => [x, y, z]);
  const a = at(x0),
    b = at(x1);
  fan(out, 'stone', a, STONE);
  fan(out, 'stone', b.slice().reverse(), STONE);
  for (let i = 1; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    quad4(out, 'stone', b[i], b[j], a[j], a[i], STONE);
  }
}

/** A sloping skirt between two rings of equal length. */
function skirt(out, slot, low, y, high, Y, color) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    quad4(out, slot, [low[i][0], y, low[i][1]], [low[j][0], y, low[j][1]], [high[j][0], Y, high[j][1]], [high[i][0], Y, high[i][1]], color);
  }
}
const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
const lid = (out, slot, ring, y, color) => fan(out, slot, ring.map(([x, z]) => [x, y, z]), color);

/** A round-headed dormer standing in a mansard: front at d, running back into the slope. */
function dormer(out, F, u, y, w, h, d, back, detail, row = false) {
  if (detail < 2) {
    const P = F.P,
      a = u - w / 2 - 0.25,
      b = u + w / 2 + 0.25,
      Y = y + h + 0.1;
    if (row) return flat(out, 'glass', F, a, b, y + 0.2, y + h, d + 0.05, rgb('6a747b'));
    quad4(out, 'lead', P(a, y, d), P(b, y, d), P(b, Y, d), P(a, Y, d), LEAD);
    quad4(out, 'lead', P(a, Y, d), P(b, Y, d), P(b, Y, back), P(a, Y, back), LEAD);
    tri(out, 'lead', P(a, y, d), P(a, Y, d), P(a, Y, back), LEAD);
    tri(out, 'lead', P(b, y, d), P(b, Y, back), P(b, Y, d), LEAD);
    flat(out, 'glass', F, u - w / 2 + 0.1, u + w / 2 - 0.1, y + 0.3, y + h - 0.2, d + 0.12, GLASS);
    return;
  }
  const steps = detail === 3 ? 8 : 2;
  const O = arch(u, w / 2 + 0.35, y, y + h - w / 2, steps),
    o = arch(u, w / 2, y + 0.15, y + h - w / 2, steps);
  // Seen from outside, so the strip runs from the slope to the front.
  reveal(out, 'lead', F, O, O, back, d, LEAD);
  reveal(out, 'lead', F, O, o, d, d, LEAD);
  pane(out, 'glass', F, O, d - 0.06, GLASS);
  if (detail === 3) {
    fbox(out, 'lead', F, u - w / 2 - 0.7, u + w / 2 + 0.7, y - 0.02, y + 0.25, d - 0.4, d + 0.12, LEAD);
    lathe(out, 'lead', F.P(u, 0, d - 0.2).filter((_, i) => i !== 1), [[y + h + 0.3, 0.12, 0.12], [y + h + 0.5, 0.2, 0.2], [y + h + 0.75, 0.05, 0.05]], 5, LEAD);
  }
}

/** A ball on a pedestal. */
function ball(out, [x, , z], y, r, detail, color = PALE) {
  const n = pick(detail, 4, 4, 5, 8);
  const rings = detail === 1 ? [[0, 0.9], [1.95, 0]] : detail === 3 ? [[0, 0.45], [0.25, 0.5], [0.6, 0.95], [1.1, 1], [1.6, 0.72], [1.95, 0]] : [[0, 0.5], [0.9, 1], [1.95, 0]];
  lathe(out, 'trim', [x, z], rings.map(([a, b]) => [y + a * r, b * r, b * r]), n, color);
}

/** A seated figure on the parapet: throne, knees, torso, head and an arm with its attribute. */
function seated(out, u, y, detail) {
  const at = (a, h, d) => N.P(u + a, y + h, d);
  if (detail < 2) {
    const [x, , z] = at(0, 0, -0.6);
    lathe(out, 'trim', [x, z], [[y, 1.2, 1], [y + 1.9, 1.25, 1], [y + 2.1, 0.8, 0.6], [y + 3.5, 0.75, 0.5], [y + 4.4, 0.2, 0.2]], detail === 1 ? 5 : 4, PALE);
    return;
  }
  const n = detail === 3 ? 9 : 6;
  const c = at(0, 0, -0.7);
  fbox(out, 'trim', N, u - 1.05, u + 1.05, y, y + 1.7, -1.7, -0.1, WARM);
  lathe(out, 'trim', [c[0], c[2] + 0.75], [[y, 1.05, 0.55], [y + 1, 0.9, 0.6], [y + 1.75, 0.95, 0.75], [y + 2, 0.7, 0.5]], n, PALE);
  lathe(out, 'trim', [c[0], c[2]], [[y + 1.7, 0.8, 0.6], [y + 2.3, 0.62, 0.45], [y + 3.1, 0.85, 0.5], [y + 3.4, 0.6, 0.36], [y + 3.55, 0.22, 0.22]], n, PALE);
  lathe(out, 'trim', [c[0], c[2] + 0.05], [[y + 3.5, 0.24, 0.24], [y + 3.8, 0.36, 0.38], [y + 4.15, 0.36, 0.38], [y + 4.45, 0.16, 0.16]], n, PALE);
  beam(out, 'trim', at(0.75, 3.1, -0.7), at(1.25, 2.1, -0.2), 0.32, 0.32, PALE);
  beam(out, 'trim', at(1.25, 2.1, -0.2), at(0.8, 1.9, 0.25), 0.28, 0.28, PALE);
  beam(out, 'trim', at(-0.75, 3.1, -0.7), at(-1.2, 2.2, -0.5), 0.32, 0.32, PALE);
  if (detail === 3) beam(out, 'trim', at(-1.25, 0.6, -0.4), at(-1.05, 3.9, -0.5), 0.16, 0.16, WARM);
}

/** A cartouche with its two garlands on the attic. */
function cartouche(out, F, u, y, s, detail, d) {
  if (detail < 2) {
    fbox(out, 'trim', F, u - 1.2 * s, u + 1.2 * s, y, y + 3.8 * s, d - 0.5, d + 0.35, WARM, { bottom: true });
    return;
  }
  const oval = (r, R, n) =>
    Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * 2 * Math.PI), y + 2 * s + R * Math.sin((i / n) * 2 * Math.PI)]);
  const n = detail === 3 ? 14 : 8;
  const a = oval(1.35 * s, 1.75 * s, n),
    b = oval(1.05 * s, 1.4 * s, n);
  fan(out, 'trim', b.map(([p, q]) => F.P(p, q, d + 0.45)), PALE);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, 'trim', F.P(...a[i], d), F.P(...a[j], d), F.P(...b[j], d + 0.6), F.P(...b[i], d + 0.6), WARM);
    quad4(out, 'trim', F.P(...b[i], d + 0.6), F.P(...b[j], d + 0.6), F.P(...b[j], d + 0.45), F.P(...b[i], d + 0.45), WARM);
    // Its back, for where it stands above the parapet.
    quad4(out, 'trim', F.P(...a[j], d), F.P(...a[i], d), F.P(...b[i], d - 0.3), F.P(...b[j], d - 0.3), WARM);
  }
  fan(out, 'trim', b.slice().reverse().map(([p, q]) => F.P(p, q, d - 0.3)), WARM);
  const [x, , z] = F.P(u, 0, d + 0.1);
  lathe(out, 'trim', [x, z], [[y + 3.5 * s, 0.55 * s, 0.4 * s], [y + 3.9 * s, 0.75 * s, 0.5 * s], [y + 4.4 * s, 0.6 * s, 0.4 * s], [y + 4.8 * s, 0.2 * s, 0.2 * s]], detail === 3 ? 8 : 5, PALE);
  for (const e of [-1, 1]) {
    const g = detail === 3 ? 5 : 2;
    for (let i = 0; i < g; i++) {
      const q = (k) => [u + e * (1.3 + 2.7 * (k / g)) * s, y + (1.55 - 0.75 * Math.sin((k / g) * Math.PI)) * s];
      if (detail === 3) beam(out, 'trim', F.P(...q(i), d + 0.16), F.P(...q(i + 1), d + 0.16), 0.42 * s, 0.32, WARM);
      else {
        const [a1, b1] = e < 0 ? [q(i + 1), q(i)] : [q(i), q(i + 1)];
        const w = 0.24 * s;
        quad4(out, 'trim', F.P(a1[0], a1[1] - w, d + 0.2), F.P(b1[0], b1[1] - w, d + 0.2), F.P(b1[0], b1[1] + w, d + 0.2), F.P(a1[0], a1[1] + w, d + 0.2), WARM);
      }
    }
  }
}

/** The mask on a keystone. */
function mask(out, F, u, y, h, d, detail) {
  if (detail < 2) return flat(out, 'trim', F, u - h * 0.28, u + h * 0.28, y, y + h, d + 0.12, WARM);
  const [x, , z] = F.P(u, 0, d);
  if (detail === 2) return lathe(out, 'trim', [x, z], [[y, 0.1, 0.1], [y + h * 0.75, h * 0.3, 0.6], [y + h, h * 0.2, 0.3]], 4, WARM);
  const n = 9;
  lathe(out, 'trim', [x, z], [[y, 0.1, 0.1], [y + h * 0.3, h * 0.17, 0.42], [y + h * 0.5, h * 0.25, 0.55], [y + h * 0.75, h * 0.27, 0.6], [y + h * 0.9, h * 0.36, 0.5], [y + h, h * 0.16, 0.25]], n, WARM);
}

// ------------------------------------------------------------------------------------ river front

function riverFront(out, detail) {
  const x0 = -71.75,
    x1 = 30.5,
    top = 13.1;
  // The gallery behind the arches and, set back over a terrace, its upper wall.
  block(out, 'stone', x0, 14, x1, FRONT - 1.5, -1.2, top, STONE);
  block(out, 'stone', x0, 14, x1, 28.4, top, EAVE, STONE);
  const steps = pick(detail, 4, 5, 8, 18);
  BAYS.forEach((u, i) => {
    const l = u - 7.23,
      r = u + 7.23;
    const hole = arch(u, 5.05, 0.1, 4.7, steps),
      back = arch(u, 4.75, 0.1, 4.7, steps);
    pierced(out, 'stone', N, [Math.max(l, x0), Math.min(r, x1)], [-1.2, top], hole, 0, STONE);
    reveal(out, 'trim', N, hole, back, 0, -1.42, WARM);
    pane(out, 'glass', N, back, -1.42, PANE);
    // Voussoirs standing a little proud, their joints drawn up close.
    if (detail > 0) {
      const a = arch(u, 6.35, 4.7, 4.7, steps),
        b = arch(u, 5.05, 4.7, 4.7, steps);
      reveal(out, 'trim', N, a, b, 0.22, 0.22, PALE);
      if (detail > 1) {
        reveal(out, 'trim', N, a, a, 0.22, 0, PALE);
        if (detail === 3) reveal(out, 'trim', N, b, b, 0.22, 0, PALE);
      }
      if (detail === 3)
        for (let k = 1; k < 22; k++) {
          const t = (k / 22) * Math.PI,
            c = [Math.cos(t), Math.sin(t)];
          const at = (q, e) => N.P(u + q * c[0] - e * c[1], 4.7 + q * c[1] + e * c[0], 0.27);
          quad4(out, 'trim', at(5.2, -0.035), at(6.3, -0.035), at(6.3, 0.035), at(5.2, 0.035), SHADE);
        }
      // The pierced iron fringe inside the arch.
      if (detail > 1) reveal(out, 'iron', N, back, arch(u, 4.1, 0.1, 4.7, steps), -1.3, -1.3, rgb('d9d6c6'));
    }
    if (detail > 1) {
      // Two iron posts, the glazing bars and the glass awning over the doors.
      for (const e of [-1, 1]) fbox(out, 'iron', N, u + e * 2.3 - 0.13, u + e * 2.3 + 0.13, 0.1, 8.1, -1.42, -1.12, rgb('d9d6c6'));
      const bars = detail === 3 ? 13 : 5;
      for (let k = 1; k < bars; k++) {
        const du = -4.1 + (8.2 * k) / bars;
        flat(out, 'iron', N, u + du - 0.05, u + du + 0.05, 2.4, 4.7 + Math.sqrt(Math.max(0, 4.1 ** 2 - du * du)) - 0.05, -1.34, RAIL);
      }
      for (const y of detail === 3 ? [3.6, 4.7, 5.8, 6.9, 7.9] : [4.7, 6.6]) {
        const h = y <= 4.7 ? 4.1 : Math.sqrt(4.1 ** 2 - (y - 4.7) ** 2);
        flat(out, 'iron', N, u - h, u + h, y - 0.05, y + 0.05, -1.32, RAIL);
      }
      // The awning: a shallow glass roof on brackets.
      const y = 2.25;
      fbox(out, 'iron', N, u - 5.1, u + 5.1, y, y + 0.35, 1.7, 1.86, IRON, { bottom: true });
      quad4(out, 'iron', N.P(u - 5.1, y + 0.3, 1.8), N.P(u + 5.1, y + 0.3, 1.8), N.P(u + 5.1, y + 0.75, -1.4), N.P(u - 5.1, y + 0.75, -1.4), IRON_GLASS);
      quad4(out, 'iron', N.P(u + 5.1, y + 0.2, 1.8), N.P(u - 5.1, y + 0.2, 1.8), N.P(u - 5.1, y + 0.65, -1.4), N.P(u + 5.1, y + 0.65, -1.4), IRON);
      if (detail === 3) {
        for (let k = 0; k <= 10; k++) {
          const v = u - 5 + k;
          beam(out, 'iron', N.P(v, y + 0.34, 1.8), N.P(v, y + 0.79, -1.4), 0.1, 0.08, IRON);
        }
        for (const e of [-1, 1]) beam(out, 'iron', N.P(u + e * 2.3, y + 0.6, 1.6), N.P(u + e * 2.3, 3.9, -1.2), 0.08, 0.08, rgb('d9d6c6'));
        flat(out, 'glass', N, u - 4.7, u + 4.7, 0.1, 2.2, -1.36, GLASS);
        for (let k = 1; k < 7; k++) flat(out, 'iron', N, u - 4.7 + (9.4 * k) / 7 - 0.07, u - 4.7 + (9.4 * k) / 7 + 0.07, 0.1, 2.2, -1.3, RAIL);
      }
    }
    mask(out, N, u, 10.3, 2.4, 0.25, detail);
    // Between two pedestals the attic carries a cartouche, or a city on her throne.
    if (i % 2) {
      fbox(out, 'trim', N, u - 1.25, u + 1.25, 14, 18.2, -1.6, 0.5, PALE);
      if (detail > 1) cartouche(out, N, u, 13.7, 0.8, detail, 0.45);
      seated(out, u, 18.2, detail);
    } else cartouche(out, N, u, 13.9, 1.05, detail, 0.05);
  });
  // Pilaster pairs on their plinths, one pair to each pier and a single one at the pavilions.
  for (let i = -1; i < 7; i++) {
    const u = i < 0 ? 29.2 : i === 6 ? -70.6 : BAYS[i] - 7.23;
    const half = i < 0 || i === 6 ? 1.0 : 2.05;
    stud(out, 'stone', N, u - half - 0.1, u + half + 0.1, -1.2, 2.6, 0, 0.62, STONE, { bottom: false });
    if (detail === 1) stud(out, 'trim', N, u - half + 0.2, u + half - 0.2, 2.6, 11.8, 0, 0.42, PALE, { bottom: false });
    if (detail > 1)
      for (const e of half > 1.5 ? [-1, 1] : [0])
        stud(out, 'trim', N, u + e * 1.02 - 0.78, u + e * 1.02 + 0.78, 2.6, 11.8, 0, 0.42, PALE, { bottom: false });
    stud(out, 'trim', N, u - half - 0.1, u + half + 0.1, 11.7, 13.1, 0, 0.55, PALE);
    if (detail === 3) {
      band(out, N, u - half - 0.2, u + half + 0.2, 2.5, 2.8, 0.72);
      for (const e of half > 1.5 ? [-1, 1] : [0])
        for (const k of [-0.36, 0, 0.36])
          stud(out, 'trim', N, u + e * 1.02 + k - 0.09, u + e * 1.02 + k + 0.09, 3.3, 4.9, 0.42, 0.52, WARM);
    }
    // The pedestal with its monogram panel and ball.
    fbox(out, 'trim', N, u - half * 0.75, u + half * 0.75, 13.7, 17.2, -1.1, 0.42, PALE);
    if (detail > 1) flat(out, 'trim', N, u - half * 0.5, u + half * 0.5, 14.4, 16.2, 0.5, WARM);
    if (detail > 0) ball(out, N.P(u, 0, -0.35), 17.2, 0.62, detail);
  }
  // Entablature, attic wall and the upper cornice.
  band(out, N, x0, x1, 13.05, 13.65, 0.75);
  if (detail > 1) band(out, N, x0, x1, 11.45, 11.7, 0.16);
  fbox(out, 'stone', N, x0, x1, 13.6, 16.3, -0.9, -0.05, STONE);
  band(out, N, x0, x1, 16.1, 16.45, 0.12);
  const U = facade([0, 28.4], [1, 0]);
  if (detail > 1) {
    band(out, U, x0, x1, 18.7, 18.95, 0.2);
    const n = detail === 3 ? 130 : 0;
    for (let i = 0; i < n; i++) {
      const u = x0 + ((i + 0.5) * (x1 - x0)) / n;
      stud(out, 'trim', U, u - 0.18, u + 0.18, 19.95, 20.4, 0, 0.42, WARM);
    }
    for (const u of BAYS) for (const e of [-3, 3]) win(out, U, u + e, 16.7, 2.4, 1.2, detail === 2 ? 1 : detail, { cross: false });
  }
  band(out, U, x0, x1, 20.35, EAVE, 0.75);
  // Slate skirt, lead ledge, then the flat lead between it and the hall.
  quad4(out, 'slate', [x0, EAVE, 28.6], [x1, EAVE, 28.6], [x1, 23.2, 26.6], [x0, 23.2, 26.6], SLATE);
  fbox(out, 'lead', facade([0, 26.4], [1, 0]), x0, x1, 23.15, 23.75, -2, 0.55, LEAD, { bottom: true });
  quad4(out, 'lead', [x0, 23.7, 24.6], [x1, 23.7, 24.6], [x1, 23.2, 15], [x0, 23.2, 15], LEAD);
  if (detail > 1)
    for (const u of BAYS)
      for (const e of [-4.2, 1.6]) {
        const [x, , z] = N.P(u + e, 0, -6.35);
        lathe(out, 'lead', [x, z], [[21.7, 0.36, 0.36], [22.35, 0.36, 0.36], [22.6, 0.05, 0.05]], detail === 3 ? 7 : 4, LEAD);
      }
}

// ------------------------------------------------------------------------------------ clock pavilions

function clock(out, F, u, y, r, detail) {
  const n = pick(detail, 8, 10, 16, 36);
  const at = (a, q, d) => F.P(u + q * Math.sin(a), y + q * Math.cos(a), d);
  const ring = (q, Q, d, slot, color, k = n) => {
    for (let i = 0; i < k; i++) {
      const a = (i / k) * 2 * Math.PI,
        b = ((i + 1) / k) * 2 * Math.PI;
      quad4(out, slot, at(b, q, d), at(b, Q, d), at(a, Q, d), at(a, q, d), color);
    }
  };
  // The carved ring in the stone, stepping in to the dial.
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at((-i / n) * 2 * Math.PI, r, 0.1)), DIAL_GLASS);
  ring(r * 0.56, r * 0.97, 0.17, 'glass', DIAL);
  if (detail > 0) {
    ring(r, r * 1.16, 0.42, 'trim', PALE);
    if (detail > 1) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * Math.PI,
          b = ((i + 1) / n) * 2 * Math.PI;
        quad4(out, 'trim', at(b, r * 1.16, 0.42), at(b, r * 1.16, 0), at(a, r * 1.16, 0), at(a, r * 1.16, 0.42), PALE);
        quad4(out, 'trim', at(a, r, 0.42), at(a, r, 0.1), at(b, r, 0.1), at(b, r, 0.42), WARM);
      }
      ring(r * 1.3, r * 1.52, 0.2, 'trim', WARM);
      ring(r * 0.9, r * 0.97, 0.22, 'iron', GILT);
      ring(r * 0.55, r * 0.6, 0.22, 'iron', INK);
    }
    // Roman hours as strokes.
    const count = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0].map((_, i) => (detail === 3 ? [4, 1, 2, 3, 3, 2, 3, 4, 5, 3, 2, 3][i] : 1));
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * 2 * Math.PI,
        k = count[h];
      for (let s = 0; s < k; s++) {
        const o = (s - (k - 1) / 2) * r * 0.062,
          w = detail === 3 ? r * 0.018 : r * 0.055;
        const p = (q, e) => {
          const t = o + e;
          return F.P(u + q * Math.sin(a) + t * Math.cos(a), y + q * Math.cos(a) - t * Math.sin(a), 0.24);
        };
        quad4(out, 'iron', p(r * 0.64, w), p(r * 0.86, w), p(r * 0.86, -w), p(r * 0.64, -w), INK);
      }
      if (detail === 3) {
        const p = (q, e) => F.P(u + q * Math.sin(a) + e * Math.cos(a), y + q * Math.cos(a) - e * Math.sin(a), 0.16);
        quad4(out, 'iron', p(r * 0.12, 0.05), p(r * 0.55, 0.05), p(r * 0.55, -0.05), p(r * 0.12, -0.05), GILT);
      }
    }
  }
  // Ten past eight, as the postcards have it.
  const hand = (turn, q, w) => {
    const a = turn * 2 * Math.PI;
    const p = (s, e) => F.P(u + s * Math.sin(a) + e * Math.cos(a), y + s * Math.cos(a) - e * Math.sin(a), 0.32);
    quad4(out, 'iron', p(-q * 0.18, w), p(q, w * 0.35), p(q, -w * 0.35), p(-q * 0.18, -w), detail > 1 ? INK : GILT);
  };
  if (detail > 0) {
    hand(8.17 / 12, r * 0.56, r * 0.05);
    hand(10 / 60, r * 0.86, r * 0.035);
  }
}

function clockPavilion(out, c, detail) {
  const half = 9.95,
    y0 = EAVE,
    z0 = 14,
    z1 = 34;
  block(out, 'stone', c - half, z0, c + half, z1 - 0.1, -1.2, y0, STONE);
  const F = facade([c, z1 - 0.1], [1, 0]);
  // Corner piers with their pilasters.
  for (const e of [-1, 1]) {
    const u = e * 6.2;
    stud(out, 'stone', F, u - 3.1, u + 3.1, -1.2, 2.6, 0, 0.6, STONE, { bottom: false });
    if (detail > 1) for (const s of [-1, 1]) stud(out, 'trim', F, u + s * 1.15 - 0.85, u + s * 1.15 + 0.85, 2.6, 11.8, 0, 0.4, PALE, { bottom: false });
    else stud(out, 'trim', F, u - 1.9, u + 1.9, 2.6, 11.8, 0, 0.4, PALE, { bottom: false });
    stud(out, 'trim', F, u - 2.2, u + 2.2, 11.7, 13.1, 0, 0.5, PALE);
    stud(out, 'trim', F, u - 1.4, u + 1.4, 13.7, 17.4, 0, 0.6, PALE, { bottom: false });
    if (detail > 1) flat(out, 'trim', F, u - 0.9, u + 0.9, 14.4, 16.4, 0.7, WARM);
    if (detail > 0) ball(out, F.P(u, 0, 0.1), 17.4, 0.68, detail);
    if (detail === 3) {
      band(out, F, u - 3.2, u + 3.2, 2.5, 2.8, 0.7);
      for (const s of [-1, 1])
        for (const k of [-0.4, 0, 0.4]) stud(out, 'trim', F, u + s * 1.15 + k - 0.09, u + s * 1.15 + k + 0.09, 3.3, 4.9, 0.4, 0.5, WARM);
    }
  }
  // The bay between: a doorway below, an arched window above.
  win(out, F, 0, 0.1, 3.6, 3.7, detail, { color: RED, wide: 0.4 });
  win(out, F, 0, 6, 4.1, 3.6, detail, { round: true, wide: 0.45 });
  if (detail > 1) {
    const a = arch(0, 3.35, 6, 7.6, detail === 3 ? 14 : 8),
      b = arch(0, 2.6, 6, 7.6, detail === 3 ? 14 : 8);
    reveal(out, 'trim', F, a, b, 0.3, 0.3, PALE);
    reveal(out, 'trim', F, a, a, 0.3, 0, PALE);
    fbox(out, 'trim', F, -2.6, 2.6, 5.2, 5.9, 0, 0.35, PALE, { bottom: true });
    if (detail === 3) {
      balustrade(out, F, -2.1, 2.1, 5.9, 6.7, 0.38, 3);
      for (const u of [-1.3, 0, 1.3]) flat(out, 'iron', F, u - 0.07, u + 0.07, 0.1, 3.8, 0.12, rgb('7a4030'));
      flat(out, 'iron', F, -1.8, 1.8, 2.5, 2.65, 0.13, rgb('7a4030'));
    }
  }
  mask(out, F, 0, 10.5, 2.6, 0.2, detail);
  band(out, F, -half, half, 13.05, 13.65, 0.85);
  // Eaves cornice on the three free sides, broken by the arch over the clock.
  const L = facade([c - half, 0], [0, 1]),
    R = facade([c + half, 0], [0, -1]);
  for (const [a, b] of [[-half - 0.7, -6.6], [6.6, half + 0.7]]) band(out, F, a, b, 20.2, EAVE, 0.8);
  band(out, L, detail > 1 ? z0 : 27, z1 + 0.6, 20.2, EAVE, 0.7);
  band(out, R, -z1 - 0.6, detail > 1 ? -z0 : -27, 20.2, EAVE, 0.7);
  if (detail > 1) {
    band(out, L, 28, z1, 13.05, 13.65, 0.6);
    band(out, R, -z1, -34, 13.05, 13.65, 0.6);
  }
  // The arched gable: its wall, the deep archivolt and the dial.
  const y = 20.3,
    steps = pick(detail, 6, 7, 12, 26);
  const G = facade([c, z1 + 0.35], [1, 0]);
  const outer = arch(0, 6.6, 13.65, y, steps),
    inner = arch(0, 5.75, 13.65, y, steps),
    deep = arch(0, 5.6, 13.65, y, steps);
  pane(out, 'stone', G, deep, 0, STONE);
  reveal(out, 'trim', G, inner, deep, 0.7, 0, WARM);
  reveal(out, 'trim', G, outer, inner, 0.7, 0.7, PALE);
  reveal(out, 'trim', G, outer, outer, 0.7, -7.5, PALE);
  if (detail === 3)
    for (let k = 1; k < 30; k++) {
      const t = (k / 30) * Math.PI;
      const q = [Math.cos(t), Math.sin(t)];
      beam(out, 'trim', G.P(5.5 * q[0], y + 5.5 * q[1], 0.12), G.P(5.5 * q[0], y + 5.5 * q[1], 0.52), 0.3, 0.3, WARM);
    }
  clock(out, G, 0, 20.1, 3.05, detail);
  if (detail > 1) {
    fbox(out, 'trim', G, -3.4, 3.4, 14.7, 15.7, 0, 0.2, PALE);
    flat(out, 'iron', G, -2.7, 2.7, 15, 15.4, 0.26, SHADE);
    mask(out, G, 0, 24, 1.3, 0.1, detail);
    for (const e of [-1, 1])
      beam(out, 'trim', G.P(e * 4.7, 15.4, 0.1), G.P(e * 4.7, 19.4, 0.1), 0.5, 0.34, WARM);
  }
  // The roof: slate between broad lead hips, up to a lead platform and the great finial.
  const low = rect(c - half - 0.3, z0, c + half + 0.3, z1 + 0.3),
    mid = rect(c - 7.6, z0 + 2.2, c + 7.6, z1 - 2.2),
    top = rect(c - 5.5, z0 + 4.4, c + 5.5, z1 - 4.4);
  skirt(out, 'slate', low, EAVE, mid, 25.2, SLATE);
  skirt(out, 'slate', mid, 25.2, top, 30.3, SLATE);
  if (detail > 0) {
    const w = 1.5;
    for (let i = 0; i < 4; i++)
      for (const [A, y1, B, y2] of [[low, EAVE, mid, 25.2], [mid, 25.2, top, 30.3]]) {
        const p = A[i],
          q = B[i];
        // The two flaps of a hip lie a hand above the slates either side of the corner.
        for (const j of [(i + 1) % 4, (i + 3) % 4]) {
          const dir = [Math.sign(Math.round(A[j][0] - p[0])), Math.sign(Math.round(A[j][1] - p[1]))];
          const other = A[(j + (j === (i + 1) % 4 ? 3 : 1) + ((j === (i + 1) % 4) ? 2 : 2)) % 4];
          const out1 = [Math.sign(p[0] - c) * (dir[0] ? 0 : 1), Math.sign(p[1] - 24) * (dir[1] ? 0 : 1)];
          void other;
          const lift = (v, h) => [v[0] + out1[0] * 0.14, h + 0.1, v[1] + out1[1] * 0.14];
          const P0 = lift(p, y1),
            P1 = lift(q, y2),
            Q0 = lift([p[0] + dir[0] * w, p[1] + dir[1] * w], y1),
            Q1 = lift([q[0] + dir[0] * w * 0.8, q[1] + dir[1] * w * 0.8], y2);
          if (j === (i + 1) % 4) quad4(out, 'lead', P0, Q0, Q1, P1, LEAD);
          else quad4(out, 'lead', Q0, P0, P1, Q1, LEAD);
        }
      }
  }
  const crown = rect(c - 5.9, z0 + 4, c + 5.9, z1 - 4);
  extrude(out, 'lead', crown, 30.2, 31.2, LEAD, { bottom: true });
  const step = rect(c - 5.2, z0 + 4.7, c + 5.2, z1 - 4.7),
    neck = rect(c - 1.9, 22.6, c + 1.9, 26.4);
  skirt(out, 'lead', step, 31.2, neck, 32.4, LEAD);
  extrude(out, 'lead', neck, 32.3, 33.1, LEAD);
  if (detail > 1) {
    for (const [F2, a, b] of [[facade([c, z1 - 4], [1, 0]), -5.9, 5.9], [facade([c - 5.9, 24], [0, 1]), -6, 6], [facade([c + 5.9, 24], [0, -1]), -6, 6]])
      for (const t of [0.22, 0.78]) cartouche(out, F2, a + (b - a) * t, 30, 0.34, detail === 3 ? 2 : 1, 0.05);
    // Bull's-eyes in the long slopes.
    for (const e of [-1, 1]) {
      const A = facade([c + e * 9, 24], [0, -e]);
      for (const [y1, us, d] of [[22.8, [-6, -2, 2, 6], 0.1], [26.4, [-3.4, 0, 3.4], -1.9]])
        for (const u of us) {
          const k = detail === 3 ? 10 : 6;
          const o = Array.from({ length: k }, (_, i) => [u + 0.62 * Math.cos((i / k) * 2 * Math.PI), y1 + 0.62 * Math.sin((i / k) * 2 * Math.PI)]);
          fan(out, 'glass', o.map((p) => A.P(...p, d + 0.5)), GLASS);
          const O = o.map(([a, b]) => [u + (a - u) * 1.35, y1 + (b - y1) * 1.35]);
          for (let i = 0; i < k; i++) {
            const j = (i + 1) % k;
            quad4(out, 'lead', A.P(...O[i], d + 0.55), A.P(...O[j], d + 0.55), A.P(...o[j], d + 0.55), A.P(...o[i], d + 0.55), LEAD);
            if (detail === 3) quad4(out, 'lead', A.P(...O[i], d - 1), A.P(...O[j], d - 1), A.P(...O[j], d + 0.55), A.P(...O[i], d + 0.55), LEAD);
          }
        }
    }
  }
  const s = pick(detail, 4, 4, 6, 10);
  const spin = { rotation: Math.PI / s };
  if (detail === 1) return lathe(out, 'lead', [c, 24.5], [[33.05, 1.4, 1.4], [34.8, 1.7, 1.7], [35.1, 1.2, 1.2], [38.6, 0.6, 0.6], [39.75, 0, 0]], 4, LEAD_DARK, spin);
  lathe(out, 'lead', [c, 24.5], [[33.05, 1.5, 1.5], [33.3, 1.1, 1.1], [33.9, 1.65, 1.65], [34.6, 1.75, 1.75], [35.1, 1.15, 1.15]], s, LEAD_DARK, spin);
  lathe(out, 'lead', [c, 24.5], [[35.05, 1.2, 1.2], [38.3, 0.62, 0.62], [38.5, 0.7, 0.7], [38.7, 0.3, 0.3], [39.05, 0.52, 0.52], [39.5, 0.4, 0.4], [39.75, 0, 0]], s === 10 ? 4 : 4, LEAD_DARK, { rotation: Math.PI / 4 });
}

// ------------------------------------------------------------------------------------ train hall

function hall(out, detail) {
  const { x0, x1, z, half, low, high } = HALL;
  // Everything between the hotel wings and the river gallery, roofed flat in zinc.
  block(out, 'lead', -93.2, -27.2, 66.2, 18.2, 15, low, ZINC);
  // Behind the hotel's long wing only: its slate slope and dormers run on to the party wall.
  block(out, 'stone', -93.3, -27.2, -71, 14.6, -1.2, low, STONE);
  partyWall(out);
  block(out, 'stone', -93.3, 14.4, -91, 33, -1.2, 20.6, STONE);
  const n = pick(detail, 6, 8, 14, 24);
  const at = (t, grow = 0) => {
    // A superellipse: steep at its foot, nearly flat along the ridge.
    const a = Math.PI * (1 - t),
      cs = Math.cos(a),
      sn = Math.sin(a);
    const p = 2 / 2.4;
    return [z + Math.sign(cs) * Math.pow(Math.abs(cs), p) * (half + grow), low + Math.pow(sn, p) * (high - low + grow)];
  };
  const q = (x, [zz, y]) => [x, y, zz];
  const leadTo = 1;
  for (let i = 0; i < n; i++) {
    const a = at(i / n),
      b = at((i + 1) / n);
    const edge = i < leadTo || i >= n - leadTo;
    quad4(out, edge ? 'lead' : 'glass', q(x0, a), q(x0, b), q(x1, b), q(x1, a), edge ? LEAD : ROOFGLASS);
  }
  // Glazing: purlins along the hall and, from nearby, the arched ribs.
  if (detail > 0) {
    const purlins = pick(detail, [], [0.26, 0.5, 0.74], [0.17, 0.3, 0.42, 0.5, 0.58, 0.7, 0.83], [0.13, 0.2, 0.28, 0.35, 0.42, 0.5, 0.58, 0.65, 0.72, 0.8, 0.87]);
    for (const t of purlins) {
      const [zz, y] = at(t);
      const main = t === 0.5;
      abox(out, 'lead', [x0, y - 0.3, zz - (main ? 0.9 : 0.16)], [x1, y + (main ? 0.4 : 0.14), zz + (main ? 0.9 : 0.16)], main ? LEAD : LEAD_DARK, { bottom: false });
    }
  }
  const ribs = pick(detail, 0, 0, 9, 27);
  for (let k = 1; k < ribs; k++) {
    const x = x0 + ((x1 - x0) * k) / ribs;
    const m = n;
    for (let i = 0; i < m; i++) {
      const a = at(i / m, 0.1),
        b = at((i + 1) / m, 0.1);
      quad4(out, 'lead', q(x - 0.12, a), q(x - 0.12, b), q(x + 0.12, b), q(x + 0.12, a), LEAD_DARK);
    }
  }
  // End arches: a broad lead rib over a glazed lunette.
  for (const [x, e] of [[x0, -1], [x1, 1]]) {
    const xi = x - e * 2.6,
      xo = x + e * 0.4;
    const pts = Array.from({ length: n + 1 }, (_, i) => at(i / n)),
      big = Array.from({ length: n + 1 }, (_, i) => at(i / n, 0.95)),
      sml = Array.from({ length: n + 1 }, (_, i) => at(i / n, -1.3));
    for (let i = 0; i < n; i++) {
      quad4(out, 'lead', q(Math.min(xi, xo), big[i]), q(Math.min(xi, xo), big[i + 1]), q(Math.max(xi, xo), big[i + 1]), q(Math.max(xi, xo), big[i]), ZINC);
      const face = [q(xo, big[i]), q(xo, big[i + 1]), q(xo, sml[i + 1]), q(xo, sml[i])];
      quad4(out, 'trim', ...(e < 0 ? face.slice().reverse() : face), PALE);
      const back = [q(xi, pts[i]), q(xi, pts[i + 1]), q(xi, big[i + 1]), q(xi, big[i])];
      quad4(out, 'lead', ...(e < 0 ? back.slice().reverse() : back), ZINC);
    }
    const lun = sml.map((p) => q(x + e * 0.15, p));
    fan(out, 'glass', e < 0 ? lun : lun.slice().reverse(), PANE);
    const F = facade([xo, z], [0, -e]);
    if (detail > 1) {
      for (let k = -4; k <= 4; k++) {
        const u = (k * half * 0.92) / 4.6;
        const top = low + (high - low - 1.3) * Math.pow(1 - Math.pow(Math.min(1, Math.abs(u) / (half - 1.3)), 2.4), 1 / 2.4);
        if (top - low > 0.6) fbox(out, 'iron', F, u - 0.12, u + 0.12, low, top + 0.1, -0.35, -0.12, rgb('b8a67c'));
      }
      fbox(out, 'iron', F, -half + 3, half - 3, low + 2.6, low + 2.8, -0.35, -0.14, rgb('b8a67c'));
    }
    if (detail > 0) {
      const [px, pz] = [x - e * 1.1, z];
      lathe(out, 'lead', [px, pz], [[high + 0.8, 0.9, 1.3], [high + 1.6, 1, 1.5], [high + 2.3, 0.5, 0.7], [high + 2.7, 0.1, 0.1]], detail === 3 ? 8 : 5, ZINC);
    }
  }
}

// ------------------------------------------------------------------------------------ the hotel

const HOTEL = [
  [50.3, 33.95],
  [79.9, 33.95],
  [79.9, -41.6],
  [-92.7, -41.6],
  [-92.7, -27],
  [66, -27],
  [66, 18],
  [50.3, 18],
];

/** One window bay of the hotel, all its storeys. */
function hotelBay(out, F, u, detail, { low = true, grand = true, frieze = true } = {}) {
  if (detail === 1 && !low) frieze = false;
  if (low) {
    win(out, F, u, 0.5, 1.3, 1.3, detail, { cross: false });
    win(out, F, u, 2.8, 1.25, 1.6, detail, { cross: false });
  }
  if (grand) {
    win(out, F, u, 5.4, 1.5, 3.4, detail);
    if (detail === 2) flat(out, 'trim', F, u - 1.2, u + 1.2, 9.2, 9.9, 0.2, WARM);
    if (detail === 3) {
      stud(out, 'trim', F, u - 1.25, u + 1.25, 9.7, 9.95, 0, 0.5, PALE);
      flat(out, 'trim', F, u - 0.9, u + 0.9, 9.1, 9.7, 0.15, WARM);
    }
    win(out, F, u, 10.7, 1.1, 1.7, detail, { cross: false });
  }
  if (frieze) win(out, F, u, 13.9, 1.15, 1.6, detail, { cross: false });
}

/** The console frieze, main cornice and balustrade of the hotel along one wall with its `windows`. */
function hotelCornice(out, F, a, b, windows, detail, ends = [0.9, 0.9]) {
  band(out, F, a, b, 13.05, 13.35, 0.3);
  band(out, F, a - ends[0], b + ends[1], 16.05, 16.55, 0.95);
  balustrade(out, F, a - ends[0] + 0.1, b + ends[1] - 0.1, 16.55, 17.45, 0.85, detail);
  if (detail === 3) {
    // Consoles stand in pairs on both sides of each window, with a garland in the middle of the gap.
    for (const w of windows)
      for (const e of [-1.5, -0.97, 0.97, 1.5]) if (w + e > a + 0.2 && w + e < b - 0.2) stud(out, 'trim', F, w + e - 0.17, w + e + 0.17, 14.5, 16.1, 0, Math.abs(e) > 1 ? 0.72 : 0.62, WARM);
    for (let i = 0; i + 1 < windows.length; i++) {
      const u = (windows[i] + windows[i + 1]) / 2;
      stud(out, 'trim', F, u - 0.3, u + 0.3, 14.7, 15.6, 0, 0.22, PALE);
    }
  }
}

function dome(out, x0, z0, x1, z1, detail) {
  // A square dome swelling from the cornice, its hips roped in lead, under an open lantern.
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  const h = (x1 - x0) / 2,
    k = (z1 - z0) / 2;
  const levels = pick(detail, [[20.9, 1], [24.4, 0.84], [26, 0.45]], [[20.9, 1], [23.6, 0.93], [26, 0.42]], [[20.9, 1], [22.6, 0.99], [24, 0.91], [25.1, 0.75], [25.9, 0.42]], [[20.9, 1], [21.9, 1], [22.9, 0.975], [23.8, 0.92], [24.6, 0.83], [25.3, 0.7], [25.9, 0.42]]);
  const ring = (f) => rect(cx - h * f, cz - k * f, cx + h * f, cz + k * f);
  for (let i = 0; i + 1 < levels.length; i++) skirt(out, 'slate', ring(levels[i][1]), levels[i][0], ring(levels[i + 1][1]), levels[i + 1][0], SLATE);
  if (detail > 1)
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, 1], [1, -1]])
      for (let i = 0; i + 1 < levels.length; i++) {
        const a = levels[i],
          b = levels[i + 1];
        beam(out, 'lead', [cx + sx * h * a[1], a[0], cz + sz * k * a[1]], [cx + sx * h * b[1], b[0], cz + sz * k * b[1]], 0.6, 0.6, LEAD);
      }
  const r = h * 0.44;
  extrude(out, 'lead', rect(cx - r, cz - r, cx + r, cz + r), 25.8, 26.6, LEAD, { bottom: true });
  const n = detail === 3 ? 8 : 4;
  if (detail === 0) lathe(out, 'lead', [cx, cz], [[26.6, 1.5, 1.5], [29.5, 1.5, 1.5]], 4, LEAD_DARK, { rotation: Math.PI / 4, capTop: false });
  else
    for (let i = detail === 1 ? 1 : 0; i < 8; i += detail === 1 ? 2 : 1) {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      lathe(out, 'lead', [cx + 1.45 * Math.cos(a), cz + 1.45 * Math.sin(a)], [[26.6, 0.24, 0.24], [29.4, 0.2, 0.2]], detail === 1 ? 3 : n > 4 ? 6 : 3, LEAD, { capTop: false });
    }
  const s = pick(detail, 4, 4, 8, 16);
  lathe(out, 'lead', [cx, cz], [[29.3, 1.7, 1.7], [29.9, 1.95, 1.95], [30.1, 1.7, 1.7], [31, 1.55, 1.55], [31.7, 1, 1], [32, 0.35, 0.35], [32.25, 0.42, 0.42], [32.7, 0.05, 0.05]].filter((_, i) => detail > 1 || ![1, 2, 5, 6].includes(i)), s, ZINC, { capBottom: true });
  if (detail > 1) {
    // Railing round the lantern.
    for (const [F, w] of [[facade([cx, cz + r], [1, 0]), r], [facade([cx, cz - r], [-1, 0]), r], [facade([cx + r, cz], [0, -1]), r], [facade([cx - r, cz], [0, 1]), r]]) {
      fbox(out, 'iron', F, -w, w, 27.35, 27.45, -0.12, 0, RAIL, { bottom: true });
      if (detail === 3) for (let i = 0; i <= 6; i++) fbox(out, 'iron', F, -w + (2 * w * i) / 6 - 0.04, -w + (2 * w * i) / 6 + 0.04, 26.6, 27.35, -0.1, -0.02, RAIL);
    }
  }
}

function hotel(out, detail) {
  // Two storeys of shell: up to the great cornice, then the attic set back behind its balustrade.
  extrude(out, 'stone', HOTEL, -1.2, 16.3, STONE, { topSlot: 'lead', topColor: ZINC });
  const attic = flush(inset(HOTEL, 0.55));
  extrude(out, 'stone', attic, 16.2, 20.3, STONE, { top: false });
  const eave = flush(inset(HOTEL, 0.1)),
    foot = flush(inset(HOTEL, 0.5)),
    head = flush(inset(HOTEL, 2.1));
  extrude(out, 'trim', eave, 19.75, 20.35, PALE, { bottom: true });
  skirt(out, 'slate', foot, 20.35, head, 23, SLATE);
  extrude(out, 'lead', flush(inset(HOTEL, 1.95)), 22.85, 23.15, ZINC, { bottom: detail > 1 });

  // River side of the hotel: five bays.
  const river = facade([0, 33.95], [1, 0]);
  const us = [0, 1, 2, 3, 4].map((i) => 53.2 + 5.12 * i);
  for (const u of us) hotelBay(out, river, u, detail);
  hotelCornice(out, river, 50.4, 79.9, us, detail, [0, 0.95]);
  const A = facade([0, 33.4], [1, 0]);
  for (const u of us) {
    win(out, A, u, 17.5, 1.25, 1.1, detail, { cross: false });
    if (detail > 0) dormer(out, facade([0, 33.2], [1, 0]), u, 20.6, 1.15, 1.75, 0, -1.6, detail);
  }
  if (detail > 0) {
    balcony(out, river, us[0] - 1.5, us[0] + 1.5, 5.3, detail);
    balcony(out, river, us[1] - 1.5, us[3] + 1.5, 5.3, detail);
    balcony(out, river, us[4] - 1.5, us[4] + 1.5, 5.3, detail);
    if (detail > 1) {
      flat(out, 'glass', river, us[2] - 1.5, us[2] + 1.5, 0.1, 3.4, 0.24, RED);
      quad4(out, 'iron', river.P(us[2] - 3.4, 2.5, 2.4), river.P(us[2] + 3.4, 2.5, 2.4), river.P(us[2] + 2.4, 3.3, 0.1), river.P(us[2] - 2.4, 3.3, 0.1), IRON_GLASS);
      quad4(out, 'iron', river.P(us[2] + 3.4, 2.4, 2.4), river.P(us[2] - 3.4, 2.4, 2.4), river.P(us[2] - 2.4, 3.2, 0.1), river.P(us[2] + 2.4, 3.2, 0.1), IRON);
      fbox(out, 'iron', river, us[2] - 3.4, us[2] + 3.4, 2.35, 2.6, 2.35, 2.45, IRON, { bottom: true });
    }
  }

  // The entrance front: two bays, a domed pavilion, nine arches, the second pavilion.
  const arches = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => -6.9 + 36.9 * ((i + 0.5) / 9));
  hotelCornice(out, WEST, -33.95, -18.7, [-29.4, -23.2], detail, [0.95, 0]);
  hotelCornice(out, WEST, -6.9, 30, arches, detail, [0, 0]);
  const attW = facade([79.35, 0], [0, -1]),
    dormW = facade([79.15, 0], [0, -1]);
  for (const u of [-29.4, -23.2]) {
    hotelBay(out, WEST, u, detail);
    balcony(out, WEST, u - 1.7, u + 1.7, 5.3, detail, { color: rgb('7f9a8c') });
    win(out, attW, u, 17.5, 1.25, 1.1, detail, { cross: false });
    if (detail > 0) dormer(out, dormW, u, 20.6, 1.15, 1.75, 0, -1.6, detail);
  }
  for (const u of arches) {
    win(out, WEST, u, 5.6, 2.15, 5.7, detail, { round: true, wide: 0.42 });
    win(out, WEST, u, 13.9, 1.15, 1.6, detail, { cross: false });
    win(out, attW, u, 17.5, 1.25, 1.1, detail, { cross: false });
    if (detail > 0) dormer(out, dormW, u, 20.6, 1.15, 1.75, 0, -1.6, detail);
    if (detail > 1) mask(out, WEST, u, 11.2, 1.1, 0.1, detail);
  }
  if (detail > 1) band(out, WEST, -6.9, 30, 9.95, 10.2, 0.16);
  for (const [z0, z1] of [[6.9, 18.7], [-41.95, -30]]) {
    const x1 = 80.3,
      x0 = 68.4;
    block(out, 'stone', x0, z0, x1, z1, -1.2, 20.3, STONE);
    const F = facade([x1, (z0 + z1) / 2], [0, -1]);
    const w = (z1 - z0) / 2;
    pavilionFace(out, F, w, detail);
    const sides = z0 < -40 ? [facade([(x0 + x1) / 2, z0], [-1, 0])] : [];
    for (const Q of sides) pavilionFace(out, Q, (x1 - x0) / 2, detail);
    extrude(out, 'trim', rect(x0 - 0.35, z0 - 0.35, x1 + 0.45, z1 + 0.35), 20.2, 20.95, PALE, { bottom: true });
    dome(out, x0, z0, x1, z1, detail);
    if (detail > 1) for (const e of [-2, 2]) for (const Q of [F, ...sides]) dormer(out, Q, e, 21.2, 1.1, 1.7, 0.35, -1.8, detail);
  }

  // Rue de Lille: thirty-five even bays.
  const attS = facade([0, -41.05], [-1, 0]),
    dormS = facade([0, -40.85], [-1, 0]);
  const count = 35;
  const lille = Array.from({ length: count }, (_, i) => -68.4 + (161.1 * (i + 0.5)) / count);
  hotelCornice(out, S, -68.4, 92.7, lille, detail, [0, 0]);
  if (detail > 1) band(out, S, -68.4, 92.7, 4.75, 5.1, 0.35);
  for (let i = 0; i < count; i++) {
    const u = lille[i];
    if (detail > 0) {
      win(out, S, u, 0.3, 2.2, 3.6, detail, { cross: detail === 3, wide: 0.3, color: i % 7 === 3 ? RED : GLASS });
      hotelBay(out, S, u, detail, { low: false });
      win(out, attS, u, 17.5, 1.25, 1.1, detail, { cross: false });
      dormer(out, dormS, u, 20.6, 1.15, 1.75, 0, -1.6, detail, true);
      if (detail === 3) balcony(out, S, u - 1.35, u + 1.35, 5.4, 3, { color: rgb('8fa197') });
      else if (detail === 2) flat(out, 'iron', S, u - 1.35, u + 1.35, 5.2, 6.3, 0.5, rgb('8fa197'));
    }
  }
  // The east end shows only above its neighbour.
  if (detail > 1) band(out, facade([-92.7, 0], [0, 1]), -41.6, -27, 16.05, 16.55, 0.25);
}

function pavilionFace(out, F, w, detail) {
  const s = Math.min(1.75, w * 0.3);
  for (const e of [-s, s]) {
    win(out, F, e, 5.5, 1.55, 3.3, detail);
    win(out, F, e, 13.9, 1.15, 1.6, detail, { cross: false });
    win(out, F, e, 17.3, 1.35, 1.9, detail, { cross: false });
  }
  win(out, F, 0, 10.2, 3.9, 1.95, detail, { round: true, wide: 0.6, cross: false });
  if (detail > 0) {
    band(out, F, -w, w, 13.05, 13.35, 0.3);
    band(out, F, -w - 0.5, w + 0.5, 16.05, 16.6, 1);
    // A broken segmental pediment about a cartouche.
    for (const e of [-1, 1])
      beam(out, 'trim', F.P(e * (w - 0.1), 16.9, 0.45), F.P(e * 2.9, 18.9, 0.45), 0.9, 0.5, PALE);
    cartouche(out, F, 0, 16.6, 0.85, detail, 0.12);
  }
  if (detail > 1) {
    fbox(out, 'trim', F, -0.2, 0.2, 10.2, 12, 0, 0.3, PALE);
    fbox(out, 'trim', F, -2.7, 2.7, 9.6, 9.95, 0, 0.45, PALE, { bottom: true });
    balcony(out, F, -2.9, 2.9, 5.3, detail, { color: rgb('7f9a8c') });
    for (const e of [-1, 1]) mask(out, F, e * (w - 1.2), 10.2, 2.1, 0.02, detail);
    if (detail === 3) {
      // Consoles on both sides of each window with a garland between them, as along the wings.
      for (const u of [-w + 0.4, -s - 1, -s + 1, s - 1, s + 1, w - 0.4])
        fbox(out, 'trim', F, u - 0.17, u + 0.17, 14.5, 16.05, 0, 0.7, WARM, { bottom: true });
      for (const u of [-(w + s + 0.6) / 2, 0, (w + s + 0.6) / 2]) stud(out, 'trim', F, u - 0.3, u + 0.3, 14.7, 15.6, 0, 0.22, PALE);
    }
  }
}

/** The glass marquise over the museum entrance and the lean-to beside it. */
function marquise(out, detail) {
  const x0 = 80,
    x1 = 94.6,
    z0 = -29.6,
    z1 = 6.8;
  const n = pick(detail, 2, 3, 5, 8);
  // Section across: from 7.3 m at the wall, bowing over to a deep lattice eave at 5.2 m.
  const sec = (t) => [x0 + (x1 - x0) * t, 7.3 - 0.35 * t - 1.7 * Math.pow(t, 3)];
  for (let i = 0; i < n; i++) {
    const [a, y] = sec(i / n),
      [b, Y] = sec((i + 1) / n);
    quad4(out, 'iron', [a, y, z1], [b, Y, z1], [b, Y, z0], [a, y, z0], IRON_GLASS);
    quad4(out, 'iron', [b, Y - 0.12, z1], [a, y - 0.12, z1], [a, y - 0.12, z0], [b, Y - 0.12, z0], IRON);
    if (detail > 0) {
      quad4(out, 'iron', [a, 4.5, z1], [b, 4.5, z1], [b, Y, z1], [a, y, z1], IRON);
      quad4(out, 'iron', [b, 4.5, z0], [a, 4.5, z0], [a, y, z0], [b, Y, z0], IRON);
    }
  }
  const F = facade([x1, 0], [0, -1]);
  fbox(out, 'iron', F, -z1, -z0, 4.5, 5.35, -0.3, 0.05, IRON, { bottom: true });
  // The glazed lobby under it.
  const lobby = detail > 0 ? 91.5 : x1 - 0.3;
  block(out, 'glass', x0, z0 + 1.2, lobby, z1 - 1.2, 0, 4.7, GLASS);
  if (detail === 0) return;
  const L = facade([lobby, 0], [0, -1]);
  const bars = pick(detail, 0, 5, 12, 24);
  for (let i = 0; i <= bars; i++) {
    const u = -z1 + 1.3 + ((z1 - z0 - 2.6) * i) / bars;
    fbox(out, 'iron', L, u - 0.09, u + 0.09, 0, 4.6, 0, 0.12, RAIL);
  }
  if (detail > 1) flat(out, 'iron', L, -z1 + 1.3, -z0 - 1.3, 2.6, 2.75, 0.16, RAIL);
  const posts = 5;
  for (let i = 0; i < posts; i++) {
    const z = z1 - 0.5 - ((z1 - z0 - 1) * i) / (posts - 1);
    lathe(out, 'iron', [x1 - 0.7, z], [[-0.6, 0.28, 0.28], [0.6, 0.28, 0.28], [0.8, 0.16, 0.16], [4.3, 0.14, 0.14], [4.7, 0.32, 0.32]], detail === 3 ? 8 : 4, IRON);
  }
  if (detail > 1) {
    const ribs = detail === 3 ? 18 : 9;
    for (let k = 0; k <= ribs; k++) {
      const z = z0 + ((z1 - z0) * k) / ribs;
      for (let i = 0; i < n; i++) {
        const [a, y] = sec(i / n),
          [b, Y] = sec((i + 1) / n);
        beam(out, 'iron', [a, y + 0.03, z], [b, Y + 0.03, z], 0.14, 0.12, IRON);
      }
      if (detail === 3 && k < ribs) {
        const w = (z1 - z0) / ribs;
        const u = -z - w;
        beam(out, 'iron', F.P(u, 4.6, 0.1), F.P(u + w / 2, 5.25, 0.1), 0.09, 0.06, rgb('b5b392'));
        beam(out, 'iron', F.P(u + w / 2, 5.25, 0.1), F.P(u + w, 4.6, 0.1), 0.09, 0.06, rgb('b5b392'));
      }
    }
  }
  // The lean-to canopy along the north bays.
  const a = 7,
    b = 33;
  quad4(out, 'iron', [83.4, 3.9, b], [83.4, 3.9, a], [80, 4.6, a], [80, 4.6, b], IRON_GLASS);
  quad4(out, 'iron', [83.4, 3.8, a], [83.4, 3.8, b], [80, 4.5, b], [80, 4.5, a], IRON);
  if (detail > 1) fbox(out, 'iron', facade([83.4, 0], [0, -1]), -b, -a, 3.65, 4, -0.1, 0.05, IRON, { bottom: true });
}

/** The skyline level: the arches, clocks, roofs and lanterns, and rows of windows as dark bands. */
function skyline(out) {
  const top = 13.4;
  block(out, 'stone', -71.75, 14, 30.5, FRONT, -1.2, 16.4, STONE);
  block(out, 'stone', -71.75, 14, 30.5, 28.4, 16.4, EAVE, STONE);
  quad4(out, 'slate', [-71.6, EAVE, 28.6], [30.3, EAVE, 28.6], [30.3, 23.4, 26.6], [-71.6, 23.4, 26.6], SLATE);
  quad4(out, 'lead', [-71.6, 23.4, 26.6], [30.3, 23.4, 26.6], [30.3, 22.6, 15], [-71.6, 22.6, 15], LEAD);
  flat(out, 'trim', N, -71.6, 30.3, top - 0.3, top + 0.3, 0.12, SHADE);
  BAYS.forEach((u, i) => {
    pane(out, 'glass', N, arch(u, 4.75, 0.1, 4.7, 6), 0.12, GLASS);
    fbox(out, 'trim', N, u - 1.1, u + 1.1, 16, i % 2 ? 21.8 : 18.6, -1.6, 0.2, PALE);
    const v = u - 7.23;
    stud(out, 'trim', N, v - 1.6, v + 1.6, -1.2, 18, 0, 0.4, PALE, { bottom: false });
  });
  for (const c of CLOCKS) {
    block(out, 'stone', c - 9.95, 14, c + 9.95, 34, -1.2, EAVE, STONE);
    const F = facade([c, 34], [1, 0]);
    pane(out, 'glass', F, arch(0, 1.9, 0.1, 7.6, 2), 0.12, GLASS);
    const G = facade([c, 34.6], [1, 0]);
    const o = arch(0, 6.6, 13.6, 20.3, 8);
    pane(out, 'trim', G, o, 0, PALE);
    reveal(out, 'trim', G, o, o, 0, -8, PALE);
    clock(out, G, 0, 20.1, 3.3, 0);
    skirt(out, 'slate', rect(c - 10.3, 14, c + 10.3, 34.3), EAVE, rect(c - 5.6, 18.4, c + 5.6, 29.7), 30.6, SLATE);
    skirt(out, 'lead', rect(c - 5.6, 18.4, c + 5.6, 29.7), 30.6, rect(c - 1.6, 23, c + 1.6, 26), 33.2, LEAD);
    lathe(out, 'lead', [c, 24.5], [[33.1, 1.7, 1.7], [34.8, 1.7, 1.7], [35.1, 1.1, 1.1], [39.7, 0, 0]], 4, LEAD_DARK, { rotation: Math.PI / 4 });
  }
  hall(out, 0);
  extrude(out, 'stone', HOTEL, -1.2, 20.4, STONE, { top: false });
  skirt(out, 'slate', flush(inset(HOTEL, 0.3)), 20.4, flush(inset(HOTEL, 2.1)), 23.1, SLATE);
  extrude(out, 'lead', flush(inset(HOTEL, 2.1)), 23, 23.1, ZINC);
  for (const [F, a, b] of [[facade([0, 33.95], [1, 0]), 52, 78], [WEST, -32, 40], [S, -78, 91]])
    for (const [y, Y] of [[5.4, 8.8], [10.7, 12.3], [13.9, 15.5], [17.5, 18.6]]) {
      const n = y === 5.4 ? (b - a > 100 ? 12 : 5) : 0;
      if (n) for (let i = 0; i < n; i++) flat(out, 'glass', F, a + ((b - a) * (i + 0.25)) / n, a + ((b - a) * (i + 0.75)) / n, y, Y, 0.12, rgb('6c6a5f'));
      else flat(out, 'glass', F, a, b, y, Y, 0.12, rgb('9c927a'));
    }
  for (const [F, a, b] of [[facade([0, 33.95], [1, 0]), 50.4, 80.6], [WEST, -34.6, 42], [S, -80.5, 92.7]]) fbox(out, 'trim', F, a, b, 16.1, 17.4, -0.3, 0.8, PALE, { bottom: true });
  for (const [z0, z1] of [[6.9, 18.7], [-41.95, -30]]) {
    block(out, 'stone', 68.4, z0, 80.4, z1, -1.2, 20.9, STONE);
    dome(out, 68.4, z0, 80.4, z1, 0);
  }
  marquise(out, 0);
}

function build(out, detail) {
  riverFront(out, detail);
  for (const c of CLOCKS) clockPavilion(out, c, detail);
  hall(out, detail);
  hotel(out, detail);
  marquise(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'slate', 'lead', 'trim', 'glass', 'iron'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
export const parts = { riverFront, clockPavilion: (o, d) => CLOCKS.forEach((c) => clockPavilion(o, c, d)), hall, hotel, marquise };
