/**
 * Ulm Minster: the single west tower with its open octagon and stone lattice spire, 161.5 m to the
 * tip, over the triple-arched porch on Münsterplatz; the brick nave of five aisles under a steep red
 * roof between flying buttresses; the two choir towers with spires of their own; and the choir with
 * its dwarf gallery.
 *
 * Frame (footprint.json): +X runs east along the ridge to the choir, +Z south; the main tower stands
 * at x = -50 and the west front faces -X. Plan from the map and the state's orthophoto; the heights
 * are the published ones (70, 102, 143 and 161.5 m on the tower, 86 m on the choir towers, vaults of
 * 41.6 and 20.6 m) and between them scaled from photographs taken a kilometre off. One recipe draws
 * four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const STONE = rgb('9b9482'),
  PALE = rgb('aea796'),
  SHADE = rgb('827b6c'),
  WARM = rgb('968972'),
  DEEP = rgb('4b453b');
const BRICK = rgb('8b7365'),
  FOOT = rgb('a39880');
const TILE = rgb('775149'),
  TILE_CHOIR = rgb('6a5449'),
  COPPER = rgb('8b9b88'),
  COPPER_DARK = rgb('56645f');
const GLASS = rgb('3c454b'),
  LOUVRE = rgb('37332d'),
  DOOR = rgb('4d3726');

const TAU = Math.PI * 2;
const SIDES = [-1, 1];
const pick = (detail, ...values) => values[detail];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const T = [-50, 0]; // the main tower's axis
const CORE = 8.2,
  ARM = [6.7, 10.3]; // its walls, and the buttresses that double its corners
const STAGES = [15, 28, 47.6, 70];
const AISLE = { z: 25.6, x0: -60, eaves: 21.4, top: 30 };
const NAVE = { z: 8.9, x0: -42, x1: 37.2, wall: 41.2, eaves: 41.6, ridge: 53 };
const CHOIR = { wall: 31, ridge: 46, x: 58.7 };
const BUTTRESS = [-58.2, -50.2, -41.9, -32.3, -22.9, -15, -8.2, -0.9, 6, 13.4, 20.6, 28.5, 36];
const APSE = [[37, 8.9], [58.7, 8.7], [63.7, 6.7], [66.4, 2.4]];
const APSE_RING = [...APSE, ...APSE.slice().reverse().map(([x, z]) => [x, -z])];

/** The four fronts of a square about c, west, south, east and north; d runs out from the axis. */
const fronts = (c) => [[0, 1], [1, 0], [0, -1], [-1, 0]].map((along) => facade(c, along));
/** Face i of an octagon about c, 0 east and on towards south; d runs out from the axis. */
const octo = (c, i) => facade(c, [Math.sin((i * TAU) / 8), -Math.cos((i * TAU) / 8)]);
/** A wall looking out to side s (-1 north, 1 south) at |z|, u running east. */
const side = (s, z, x = 0) => {
  const F = facade([x, s * z], [s, 0]);
  return { ...F, P: (u, y, d = 0) => F.P(s * u, y, d), s };
};

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  F.s === -1
    ? quad4(out, slot, F.P(b, y, d), F.P(a, y, d), F.P(a, Y, d), F.P(b, Y, d), color)
    : quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A box standing on a wall; side() mirrors u on the north, so its ends are ordered here. */
function box(out, slot, F, a, b, y, Y, d, D, color, options) {
  if (F.s === -1) fbox(out, slot, { P: (u, h, e) => F.P(-u, h, e) }, -b, -a, y, Y, d, D, color, options);
  else fbox(out, slot, F, a, b, y, Y, d, D, color, options);
}

/** A profile [[r, y], …] turned round a vertical axis: up the outside, outward below, inward on top. */
function turn(out, slot, [x, z], profile, n, color, { from = 0, to = from + TAU } = {}) {
  const at = (a, r, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  const point = (i) => from + ((to - from) * i) / n;
  for (let j = 0; j + 1 < profile.length; j++) {
    const [r, y] = profile[j],
      [R, Y] = profile[j + 1];
    for (let i = 0; i < n; i++) {
      const a = point(i),
        b = point(i + 1);
      if (r < 1e-6) tri(out, slot, at(a, r, y), at(a, R, Y), at(b, R, Y), color);
      else if (R < 1e-6) tri(out, slot, at(a, r, y), at(a, R, Y), at(b, r, y), color);
      else quad4(out, slot, at(a, r, y), at(a, R, Y), at(b, R, Y), at(b, r, y), color);
    }
  }
}

/** A flat shape standing out of a wall: `points` counterclockwise seen from the front. */
function prism(out, slot, F, points, d0, d1, color) {
  const p = F.s === -1 ? points.slice().reverse() : points;
  fan(out, slot, p.map(([u, y]) => F.P(u, y, d1)), color);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    quad4(out, slot, F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1), color);
  });
}

/** A thin stone bar from a to b, n-sided and open at its ends. */
function rod(out, a, b, r, color, n = 3, slot = 'trim') {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  if (l < 1e-3) return;
  const t = b.map((v, i) => (v - a[i]) / l);
  const up = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  let v = cross(t, up);
  const m = Math.hypot(...v);
  v = v.map((c) => c / m);
  const w = cross(t, v);
  // The ends run on a little, so that bars meeting at an angle close on each other.
  const at = (p, i) => {
    const k = ((i + 0.5) / n) * TAU,
      e = p === a ? -0.6 * r : 0.6 * r;
    return p.map((c, j) => c + t[j] * e + r * (v[j] * Math.cos(k) + w[j] * Math.sin(k)));
  };
  for (let i = 0; i < n; i++) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}

// ------------------------------------------------------------------------------ Gothic openings

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
const arch = (u, half, low, spring, rise, steps) => [
  [u - half, low],
  ...pointedArch(half, rise, steps).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const q = (a, b, c, e) =>
    F.s === -1
      ? quad4(out, slot, F.P(...b, d), F.P(...a, d), F.P(...e, d), F.P(...c, d), color)
      : quad4(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), F.P(...e, d), color);
  const inner = hole.slice(1, -1),
    [left, low] = hole[0],
    right = hole.at(-1)[0];
  q([u0, y0], [left, y0], [left, y1], [u0, y1]);
  q([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) q([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    q([a, y], [b, Y], [b, y1], [a, y1]);
  }
}

/** The reveal between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++) {
    const p = [F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA)];
    quad4(out, slot, ...(F.s === -1 ? p.reverse() : p), color);
  }
  if (Math.abs(dA - dB) < 0.3 || a[0][1] < 1) return;
  const p = [F.P(...a.at(-1), dA), F.P(...b.at(-1), dB), F.P(...b[0], dB), F.P(...a[0], dA)];
  quad4(out, slot, ...(F.s === -1 ? p.reverse() : p), color);
}

const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, (F.s === -1 ? outline : outline.slice().reverse()).map(([u, y]) => F.P(u, y, d)), color);

/** A traceried window on a wall: glass, and nearer by its frame, mullions, light heads and a ring. */
function lancet(out, F, u, low, spring, half, detail, { rise = half * 1.7, lights = 2, color = PALE, dark = GLASS } = {}) {
  const steps = pick(detail, 1, 1, 2, 3);
  const o = arch(u, half, low, spring, rise, steps);
  pane(out, 'glass', F, o, detail < 2 ? 0.12 : 0.06, dark);
  if (detail < 2) return;
  const f = 0.36,
    wide = arch(u, half + f, low - 0.15, spring, rise + f * 1.3, steps);
  reveal(out, 'trim', F, wide, o, 0.22, 0.22, color);
  if (detail === 3) reveal(out, 'trim', { ...F, s: -(F.s ?? 1) }, wide, wide, 0.22, 0, color);
  if (detail === 3) box(out, 'trim', F, u - half - 0.5, u + half + 0.5, low - 0.5, low - 0.1, 0, 0.42, color, { bottom: true });
  const w = (2 * half) / lights,
    head = w * 0.62;
  for (let i = 1; i < lights; i++) {
    const m = u - half + w * i;
    if (detail === 3) box(out, 'trim', F, m - 0.09, m + 0.09, low, spring + head * 0.8, 0.02, 0.2, color);
    else flat(out, 'trim', F, m - 0.1, m + 0.1, low, spring + rise * 0.5, 0.18, color);
  }
  if (detail < 3) return;
  for (let i = 0; i < lights; i++) {
    const c = u - half + w * (i + 0.5);
    for (const s of SIDES) rod(out, F.P(c + (s * w) / 2, spring, 0.12), F.P(c, spring + head, 0.12), 0.1, color);
  }
  const r = half * 0.36,
    y = spring + rise * 0.56;
  for (let i = 0; i < 6; i++) {
    const at = (k) => F.P(u + r * Math.cos((k / 6) * TAU), y + r * Math.sin((k / 6) * TAU), 0.12);
    rod(out, at(i), at(i + 1), 0.08, color);
  }
}

/** A pinnacle: shaft, a collar of gablets and a tapering spirelet with its finial. */
function pinnacle(out, at, r, y0, y1, top, detail, color = PALE) {
  if (detail < 2) return turn(out, 'trim', at, [[r, y0], [r, y1], [0, top]], 4, color, { from: TAU / 8 });
  if (detail < 3) return turn(out, 'trim', at, [[r, y0], [r * 1.12, y1], [r * 0.7, y1 + r * 0.6], [0, top]], 4, color, { from: TAU / 8 });
  turn(out, 'trim', at, [[r, y0], [r, y1], [r * 1.25, y1 + r * 0.5], [r * 0.72, y1 + r], [0, top - r * 0.3]], 6, color, { from: TAU / 8 });
  const y = top - r * 0.8,
    k = Math.max(0.24, r * 0.55);
  turn(out, 'trim', at, [[0.05, y - 0.2], [k, y], [0.09, y + 0.25], [0, top]], 4, color);
}

/** An openwork parapet along a wall: solid from afar, rails and uprights from nearby. */
function parapet(out, F, a, b, y, Y, d, detail, step = 1.3) {
  if (detail < 2) return box(out, 'trim', F, a, b, y, Y, d - 0.3, d, PALE);
  box(out, 'trim', F, a, b, y, y + 0.2, d - 0.3, d + 0.03, PALE);
  box(out, 'trim', F, a, b, Y - 0.22, Y, d - 0.3, d + 0.03, PALE, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / (detail === 3 ? step : step * 4)));
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * i) / n,
      U = a + ((b - a) * (i + 1)) / n,
      m = (u + U) / 2;
    if (detail === 3)
      for (const [p, q] of [[u, m], [U, m]]) rod(out, F.P(p, y + 0.15, d - 0.13), F.P(q, Y - 0.15, d - 0.13), 0.09, PALE);
    else flat(out, 'trim', F, u, u + 0.24, y + 0.2, Y - 0.2, d, PALE);
  }
}

// ------------------------------------------------------------------------------------- the spires

/** A stone lattice spire: eight ribs, rings [[y, r], …] and tracery between them, all open to the sky. */
function lattice(out, c, rings, detail, bar, plain = false) {
  const at = ([y, r], i, k = 1) => {
    const a = ((i + 0.5) / 8) * TAU;
    return [c[0] + r * k * Math.cos(a), y, c[1] + r * k * Math.sin(a)];
  };
  if (detail < 2) {
    turn(out, 'trim', c, rings.map(([y, r]) => [r * 0.96, y]), 8, SHADE, { from: TAU / 16 });
    if (detail && !plain) for (const [y, r] of rings.slice(1, -1)) turn(out, 'trim', c, [[r * 0.9, y - bar], [r * 1.12, y], [r * 0.9, y + bar]], 8, PALE, { from: TAU / 16 });
    return;
  }
  if (plain) turn(out, 'trim', c, rings.map(([y, r]) => [r * 0.88, y]), 8, SHADE, { from: TAU / 16 });
  rings.forEach((ring, j) => {
    const next = rings[j + 1];
    for (let i = 0; i < 8; i++) {
      const A = at(ring, i),
        B = at(ring, i + 1);
      rod(out, A, B, bar * 1.05, PALE, detail === 3 ? 4 : 3);
      // A leaf of stone curls out of every joint.
      const curl = (p, size) => {
        const a = ((i + 0.5) / 8) * TAU,
          n = [Math.cos(a), 0, Math.sin(a)],
          t = [-n[2], 0, n[0]];
        const base = [[0, 1], [1, -0.7], [-1, -0.7]].map(([u, v]) => [p[0] + t[0] * u * size * 0.45, p[1] + v * size * 0.5, p[2] + t[2] * u * size * 0.45]);
        const tip = [p[0] + n[0] * size * 1.5, p[1] + size * 0.7, p[2] + n[2] * size * 1.5];
        for (let k = 0; k < 3; k++) tri(out, 'trim', base[k], base[(k + 1) % 3], tip, PALE);
      };
      if (!plain) curl(A, bar * 3);
      if (!next) continue;
      const C = at(next, i),
        D = at(next, i + 1);
      rod(out, A, C, bar * 1.35, STONE, detail === 3 ? 4 : 3);
      if (detail === 3) curl(mix(A, C, 0.5), bar * 2.3);
      const P = (s, t) => mix(mix(A, B, s), mix(C, D, s), t);
      const lines =
        detail === 3
          ? [[[0, 0.2], [0.14, 0.6]], [[0.14, 0.6], [0.5, 0.97]], [[1, 0.2], [0.86, 0.6]], [[0.86, 0.6], [0.5, 0.97]], [[0.5, 0.2], [0.74, 0.44]], [[0.74, 0.44], [0.5, 0.68]], [[0.5, 0.68], [0.26, 0.44]], [[0.26, 0.44], [0.5, 0.2]], [[0.5, 0], [0.5, 0.2]]]
          : plain
            ? []
            : [[[0, 0.1], [0.5, 0.95]], [[1, 0.1], [0.5, 0.95]]];
      for (const [p, q] of lines) rod(out, P(...p), P(...q), bar * 0.68, STONE);
    }
  });
}

/** Two crossed leaves and a knob on top of a spire. */
function finial(out, [x, z], y0, tip, r, detail) {
  const h = tip - y0;
  if (detail < 2) return turn(out, 'trim', [x, z], [[r, y0], [r * 0.6, y0 + h * 0.4], [r * 1.8, y0 + h * 0.7], [0, tip]], 4, STONE);
  turn(out, 'trim', [x, z], [[r, y0], [r * 0.55, tip - h * 0.12], [0, tip]], detail === 3 ? 6 : 4, STONE);
  for (const [t, k] of [[0.3, 2.6], [0.7, 2.1]])
    for (const d of [[1, 0], [0, 1]]) {
      const F = facade([x, z], d),
        w = r * k,
        y = y0 + h * t;
      fbox(out, 'trim', F, -w, w, y, y + h * 0.07, -r * 0.45, r * 0.45, PALE, { bottom: true });
    }
}

/** An open eight-sided storey: piers, tall windows clear through it and pinnacles on its corners. */
function octagon(out, c, a, y0, y1, hole, detail, { mullions = 1, band, top, through = true }) {
  const s = a * Math.tan(TAU / 16),
    corner = a / Math.cos(TAU / 16);
  const thick = a * 0.2,
    steps = pick(detail, 1, 1, 2, 3);
  for (let i = 0; i < 8; i++) {
    const F = octo(c, i),
      o = arch(0, hole.half, hole.low, hole.spring, hole.rise, steps);
    if (detail < 2) {
      flat(out, 'stone', F, -s, s, y0, y1, a, STONE);
      pane(out, 'glass', F, o, a + 0.12, LOUVRE);
      continue;
    }
    const b = a - thick,
      t = b * Math.tan(TAU / 16),
      G = facade(c, [-Math.sin((i * TAU) / 8), Math.cos((i * TAU) / 8)]);
    if (through) {
      pierced(out, 'stone', F, [-s, s], [y0, y1], o, a, STONE);
      reveal(out, 'trim', F, o, o, a, b, PALE);
      // Its inner face looks back across the storey.
      pierced(out, 'stone', G, [-t, t], [y0, y1], o, -b, SHADE);
    } else {
      flat(out, 'stone', F, -s, s, y0, y1, a, STONE);
      pane(out, 'glass', F, o, a + 0.06, LOUVRE);
    }
    for (let m = 1; m <= mullions; m++) {
      const u = -hole.half + (2 * hole.half * m) / (mullions + 1);
      fbox(out, 'trim', F, u - 0.12, u + 0.12, hole.low, hole.spring + hole.rise * 0.6, a - 0.55, a - 0.25, PALE);
    }
    if (detail === 3) {
      const w = (2 * hole.half) / (mullions + 1);
      for (const y of band ? [band, hole.spring] : [hole.spring])
        for (let m = 0; m <= mullions; m++)
          for (const k of SIDES) {
            const u = -hole.half + w * (m + 0.5);
            rod(out, F.P(u + (k * w) / 2, y - 0.6, a - 0.4), F.P(u, y + 0.5, a - 0.4), 0.13, PALE);
          }
      if (band) fbox(out, 'trim', F, -hole.half, hole.half, band + 0.45, band + 0.8, a - 0.55, a - 0.2, PALE, { bottom: true });
    }
    // A gablet over each window.
    const g = hole.half * 1.45,
      y = hole.spring + hole.rise * 0.25;
    for (const k of SIDES) rod(out, F.P(k * g, y, a + 0.25), F.P(0, y1 + a * 0.24, a + 0.25), a * 0.028 + 0.05, PALE, detail === 3 ? 4 : 3);
  }
  for (let i = 0; i < 8 && detail > (a < 6 ? 1 : 0); i++) {
    const q = ((i + 0.5) / 8) * TAU;
    pinnacle(out, [c[0] + Math.cos(q) * corner, c[1] + Math.sin(q) * corner], a * 0.1, y0, y1 - a * 0.1, top, detail === 1 ? 1 : 2, PALE);
  }
  turn(out, 'stone', c, [[corner - thick, y0 + 0.4], [0, y0 + 0.4]], 8, SHADE, { from: TAU / 16 });
  turn(out, 'trim', c, [[corner * 0.97, y1 - 0.5], [corner * 1.06, y1], [corner * 1.06, y1 + 0.35], [0, y1 + 0.35]], 8, PALE, { from: TAU / 16 });
  if (detail > 1 && through) turn(out, 'stone', c, [[0, y1 - 0.4], [corner - thick, y1 - 0.4]], 8, DEEP, { from: TAU / 16 });
}

/** An open stair turret: slender posts, winding landings and a newel, seen right through. */
function cage(out, c, r, y0, y1, top, detail) {
  if (detail < 2) return pinnacle(out, c, r, y0, y1, top, 1, SHADE);
  const step = detail === 3 ? 2.5 : 9;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU,
      p = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    rod(out, [p[0], y0 - 0.2, p[1]], [p[0], y1 + 0.3, p[1]], r * 0.17, PALE, detail === 3 ? 4 : 3);
  }
  for (let y = y0; y <= y1 - 1; y += step)
    turn(out, 'trim', c, detail === 3 ? [[0.2, y], [r, y], [r, y + 0.4], [0.2, y + 0.4]] : [[r, y], [r, y + 0.6]], 6, y === y0 ? STONE : SHADE);
  if (detail === 3) turn(out, 'trim', c, [[r * 0.24, y0], [r * 0.24, y1]], 5, SHADE);
  turn(out, 'trim', c, [[r * 0.3, y1 - 0.2], [r * 1.15, y1], [r * 1.15, y1 + 0.5], [r * 0.6, y1 + 0.7], [r * 0.55, y1 + 1.4], [0, top]], 6, PALE);
}

// -------------------------------------------------------------------------------- the west tower

/** Two buttresses doubling one corner of the tower, out to dx west or east and dz north or south. */
const cornerRing = (sx, sz, dx, dz) =>
  [[ARM[0], ARM[0]], [ARM[0], dz], [ARM[1], dz], [ARM[1], ARM[1]], [dx, ARM[1]], [dx, ARM[0]]].map(([x, z]) => [T[0] + sx * x, sz * z]);

/** Blind tracery on a buttress front: upright ribs under a gablet. */
function panels(out, F, u0, u1, y0, y1, d, detail, gable = true) {
  const w = u1 - u0;
  if (detail === 3)
    for (const t of [0.04, 0.5, 0.96]) {
      const u = u0 + w * t;
      fbox(out, 'trim', F, u - 0.13, u + 0.13, y0, y1 - w * 0.75, d, d + 0.2, PALE);
    }
  if (!gable) return;
  prism(out, 'trim', F, [[u0, y1 - w * 0.8], [u1, y1 - w * 0.8], [(u0 + u1) / 2, y1 + w * 0.12]], d, d + 0.3, PALE);
}

function towerFront(out, F, k, detail) {
  const west = k === 0,
    steps = pick(detail, 1, 1, 2, 4),
    d = CORE;
  // The bell storey: two tall openings behind a screen of thin shafts.
  for (const s of SIDES) {
    const o = arch(s * 3.15, 1.75, 45.6, 62.5, 3.2, steps),
      b = arch(s * 3.15, 1.45, 45.8, 62.5, 2.8, steps);
    const span = s < 0 ? [-ARM[0], 0] : [0, ARM[0]];
    if (detail < 2) {
      flat(out, 'stone', F, ...span, 44, 70, d, STONE);
      pane(out, 'glass', F, o, d + 0.12, LOUVRE);
    } else {
      pierced(out, 'stone', F, span, [44, 70], o, d, WARM);
      reveal(out, 'trim', F, o, b, d, d - 1.5, STONE);
      pane(out, 'glass', F, b, d - 1.5, LOUVRE);
    }
  }
  if (detail > 0) fbox(out, 'trim', F, -0.8, 0.8, 43.6, 70, d, d + 1.3, STONE);
  if (detail > 1) {
    const e = d + 1.1;
    for (const s of SIDES) {
      const u = [0.8, 2.4, 4, 5.5].map((v) => v * s);
      for (const v of u.slice(1, 3)) fbox(out, 'trim', F, v - 0.17, v + 0.17, 44, 69, e, e + 0.4, PALE);
      for (const y of [55.5, 66.6]) {
        fbox(out, 'trim', F, Math.min(u[0], u[3]), Math.max(u[0], u[3]), y + 1.7, y + 2, e, e + 0.4, PALE, { bottom: true });
        if (detail === 3)
          for (let i = 0; i < 3; i++)
            for (const v of [u[i], u[i + 1]]) rod(out, F.P(v, y, e + 0.2), F.P((u[i] + u[i + 1]) / 2, y + 1.6, e + 0.2), 0.14, PALE);
      }
      // The stair turrets that climb beside the buttresses.
      const [a, b] = s < 0 ? [-ARM[0], -5.5] : [5.5, ARM[0]];
      fbox(out, 'trim', F, a, b, west ? 22 : 29, 70, d, e + 0.5, STONE);
      const n = detail === 3 ? 20 : 8;
      for (let i = 0; i < n; i++) {
        const y = 23.5 + (45 * i) / n;
        if (!west && y < 31) continue;
        flat(out, 'glass', F, (a + b) / 2 - 0.3, (a + b) / 2 + 0.3, y, y + (detail === 3 ? 1.4 : 3), e + 0.56, DEEP);
      }
    }
    fbox(out, 'trim', F, -ARM[0], ARM[0], 69.4, 70.2, d, d + 1.7, PALE, { bottom: true });
    parapet(out, F, -ARM[0], ARM[0], 70.2, 71.6, d + 1.6, detail);
  }
  if (!west) {
    flat(out, 'stone', F, -ARM[0], ARM[0], 20, 44, d, STONE);
    if (k !== 2 && detail > 0) for (const u of [-3.1, 3.1]) lancet(out, { ...F, P: (a, y, e) => F.P(a, y, d + e) }, u, 32, 39, 1.5, detail, { lights: 2 });
  } else {
    // The Martinsfenster: one great window set deep behind three open arches.
    const o = arch(0, 5.4, 23.6, 33.5, 6.6, steps + 1),
      b = arch(0, 4.6, 24, 33.2, 5.4, steps + 1);
    if (detail < 2) {
      flat(out, 'stone', F, -ARM[0], ARM[0], 16, 44, d, STONE);
      pane(out, 'glass', F, b, d + 0.12, DEEP);
    } else {
      pierced(out, 'stone', F, [-5.5, 5.5], [20.4, 44], o, d, STONE);
      reveal(out, 'trim', F, o, b, d, d - 3, WARM);
      const R = { ...F, P: (u, y, e) => F.P(u, y, d - 3 + e) };
      pane(out, 'stone', R, b, 0, WARM);
      for (const u of [-2.9, 0, 2.9]) lancet(out, R, u, 24.6, 32.4 + (u ? 0 : 1.6), 1.2, detail, { lights: 2, color: WARM });
    }
    for (const u of [-2.05, 2.05]) fbox(out, 'trim', F, u - 0.42, u + 0.42, 21, 36.5, d + 1, d + 1.9, PALE);
    if (detail > 0)
      for (const u of [-4.05, 0, 4.05]) {
        const hole = arch(u, 1.6, 34.4, 35.6, 2.7, steps);
        if (detail > 1) {
          pierced(out, 'trim', F, [u - 2.03, u + 2.03], [34.4, 43.8], hole, d + 1.7, STONE);
          reveal(out, 'trim', F, hole, hole, d + 1.7, d + 1.1, PALE);
        } else flat(out, 'trim', F, u - 2.03, u + 2.03, 37, 43.8, d + 1.5, STONE);
        for (const k of SIDES) rod(out, F.P(u + k * 1.8, 37.2, d + 1.75), F.P(u, 43.5, d + 1.75), 0.24, PALE, detail === 3 ? 4 : 3);
      }
    if (detail > 1) {
      for (const u of [-5.8, -2.05, 2.05, 5.8]) pinnacle(out, F.P(u, 0, d + 1.9).filter((_, i) => i !== 1), 0.42, 36, 41, 45.6, detail);
      parapet(out, F, -5.5, 5.5, 22.2, 23.8, d + 1.6, detail);
    }
  }
}

function porch(out, detail) {
  const F = facade([-68.1, 0], [0, 1]),
    steps = pick(detail, 1, 2, 3, 5),
    in0 = 6.5;
  const bays = [[-in0, -2.75, -4.55, 1.72, 9.6], [-2.75, 2.75, 0, 2.3, 9.3], [2.75, in0, 4.55, 1.72, 9.6]];
  for (const [a, b, u, half, spring] of bays) {
    const o = arch(u, half, 0.4, spring, half * 1.75, steps);
    if (detail < 2) {
      flat(out, 'trim', F, a, b, 0, 16.2, 0, WARM);
      pane(out, 'glass', F, o, 0.12, DEEP);
      continue;
    }
    pierced(out, 'trim', F, [a, b], [0, 16.2], o, 0, WARM);
    reveal(out, 'trim', F, o, o, 0, -1, PALE);
    const G = facade([-67.1, 0], [0, -1]);
    pierced(out, 'trim', G, [-b, -a], [0, 16.2], o.map(([x, y]) => [-x, y]).reverse(), 0, SHADE);
    // Archivolt, and the prophets and apostles along the frieze.
    for (let i = 1; i + 2 < o.length; i++) rod(out, F.P(...o[i], 0.1), F.P(...o[i + 1], 0.1), 0.2, PALE, detail === 3 ? 4 : 3);
  }
  // Roof, floor, vault and the portal at the back.
  const eave = 16.2,
    top = 21.2;
  quad4(out, 'copper', [-68.5, eave, in0], [-59, top, in0], [-59, top, -in0], [-68.5, eave, -in0], COPPER_DARK);
  fbox(out, 'trim', F, -in0, in0, eave - 0.55, eave, -0.4, 0.4, PALE, { bottom: true });
  if (detail < 2) return;
  const n = 17;
  for (let i = 0; i < n && detail === 3; i++) {
    const u = -5.9 + (11.8 * i) / (n - 1);
    const y = 13.9 + 0.35 * Math.sin(i * 2.4);
    if (Math.abs(u) > 0.9) turn(out, 'trim', [-68.35, u], [[0.24, y], [0.3, y + 1], [0, y + 1.6]], 4, PALE);
  }
  for (const u of [-2.75, 2.75]) turn(out, 'trim', [-67.6, u], [[0.62, 0.2], [0.44, 1.6], [0.44, 9], [0.7, 9.5]], detail === 3 ? 8 : 5, STONE);
  quad4(out, 'trim', [-68.1, 0.35, in0], [-58, 0.35, in0], [-58, 0.35, -in0], [-68.1, 0.35, -in0], STONE);
  quad4(out, 'trim', [-67.2, 14.9, -in0], [-58, 14.9, -in0], [-58, 14.9, in0], [-67.2, 14.9, in0], SHADE);
  const B = facade([-58.1, 0], [0, 1]);
  flat(out, 'stone', B, -in0, in0, 0, 15, 0, WARM);
  pane(out, 'trim', B, arch(0, 4.6, 0.4, 7, 6.6, steps), 0.12, STONE);
  for (const u of [-2.1, 2.1]) {
    flat(out, 'glass', B, u - 1.55, u + 1.55, 0.4, 4.6, 0.24, DOOR);
    lancet(out, { ...B, P: (a, y, d) => B.P(a, y, d + 0.2) }, u, 5.3, 6.6, 1.5, detail, { rise: 2, lights: 2 });
  }
  fbox(out, 'trim', B, -0.4, 0.4, 0.4, 9, 0.1, 0.9, PALE);
}

function westTower(out, detail) {
  for (const sx of SIDES)
    for (const sz of SIDES) {
      const west = sx < 0;
      const d = west ? [14.4, 13.4, 11.8] : [11.8, 11.8, 11.8];
      if (west) {
        // The low outer piers of the porch, sharp-nosed towards the square.
        const x = (v) => T[0] - v;
        extrude(out, 'stone', [[x(CORE - 1), sz * 6.5], [x(18.1), sz * 6.5], [x(20), sz * 8.4], [x(18.1), sz * 10.45], [x(CORE - 1), sz * 10.45]], -1.4, 17.6, STONE);
        if (detail > 0) {
          for (const [px, r, y, t] of [[17.6, 0.95, 24, 30.5], [15.6, 0.8, 27, 34.5]]) pinnacle(out, [x(px), sz * 8.4], r, 17.5, y, t, detail);
          if (detail === 3) for (const z of [7, 9.9]) pinnacle(out, [x(17.4), sz * z], 0.4, 17.5, 20, 23.5, detail);
        }
        if (detail > 1) panels(out, facade([x(18.1), 0], [0, 1]), Math.min(sz * 6.5, sz * 10.45), Math.max(sz * 6.5, sz * 10.45), 1.2, 16, detail === 3 ? 0.9 : 1.2, 2);
      }
      for (let j = 0; j < 3; j++) {
        const y0 = STAGES[j],
          y1 = STAGES[j + 1];
        const dz = [14.2, 13.3, 11.8][j];
        const ring = cornerRing(sx, sz, d[j], dz);
        extrude(out, 'stone', ring, j ? y0 - 0.1 : west ? 14 : 18, y1, STONE);
        if (detail === 0) continue;
        const F = fronts(T);
        const lo = (s) => (s < 0 ? -ARM[1] : ARM[0]),
          hi = (s) => (s < 0 ? -ARM[0] : ARM[1]);
        // u runs south on the west front and north on the east, east on the south front and west on the north.
        const [X, ux] = west ? [F[0], sz] : [F[2], -sz],
          [Z, uz] = sz > 0 ? [F[1], sx] : [F[3], -sx];
        for (const [G, u, D] of [[X, ux, d[j]], [Z, uz, dz]]) {
          if (G === F[2] && j < 2) continue;
          if (detail > 1) panels(out, G, lo(u), hi(u), y0 + 0.6, y1 - 0.9, D, detail);
          fbox(out, 'trim', G, lo(u) - 0.3, hi(u) + 0.3, y1 - 0.6, y1 + 0.15, D - 3.2, D + 0.3, PALE, { bottom: true });
          if (detail > 1 && j === 2) parapet(out, G, lo(u), hi(u), y1 + 0.15, y1 + 1.4, D + 0.2, detail, 1);
          if (detail > 1 && j < 2) pinnacle(out, G.P((lo(u) + hi(u)) / 2, 0, [d, [14.2, 13.3, 11.8]][G === X ? 0 : 1][j + 1] + 0.75).filter((_, i) => i !== 1), 0.5, y1, y1 + 4.5, y1 + 9, detail);
        }
      }
    }
  fronts(T).forEach((F, k) => towerFront(out, F, k, detail));
  extrude(out, 'stone', [[-58.2, -CORE], [-41.8, -CORE], [-41.8, CORE], [-58.2, CORE]], 69.6, 70.1, SHADE);
  // The octagon, its four stair turrets and the gallery at 102 m.
  octagon(out, T, 7.7, 70, 102, { half: 1.95, low: 75.5, spring: 97, rise: 3.4 }, detail, { mullions: 2, band: 86, top: 107.5 });
  for (const sx of SIDES) for (const sz of SIDES) cage(out, [T[0] + sx * 7.5, sz * 7.5], 1.45, 70, 105.5, 110.4, detail);
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const F = octo(T, i);
      for (const u of [-1.6, 1.6]) prism(out, 'trim', F, [[u - 1.5, 71], [u + 1.5, 71], [u, 75.6]], 7.7, 8.15, PALE);
      parapet(out, F, -3.3, 3.3, 102.35, 103.6, 8, detail);
    }
  lattice(out, T, [[102.3, 7.1], [108, 6.35], [115.5, 5.2], [123.6, 4.2], [131, 3.25], [138.6, 2.35], [142.4, 1.95]], detail, 0.35);
  // The crown at 143 m, the last steep stretch and the finial.
  turn(out, 'trim', T, [[1.8, 141.4], [2.75, 142.6], [2.75, 144], [2.45, 144], [2.45, 143], [0, 143]], 8, PALE, { from: TAU / 16 });
  if (detail > 1) for (let i = 0; i < 8; i++) pinnacle(out, [T[0] + 2.7 * Math.cos(((i + 0.5) / 8) * TAU), 2.7 * Math.sin(((i + 0.5) / 8) * TAU)], 0.2, 143, 144.6, 146.6, 2);
  turn(out, 'trim', T, detail > 1 ? [[1.55, 143], [1.15, 148.6], [1.6, 149], [1.08, 149.4], [0.86, 152.1], [1.3, 152.5], [0.8, 152.9], [0.62, 154.6]] : [[1.5, 143], [0.62, 154.6]], 8, STONE);
  finial(out, T, 154.4, 161.53, 0.55, detail);
}

// --------------------------------------------------------------------------------------- the nave

const aisleRoof = (z) => AISLE.eaves + ((AISLE.top - AISLE.eaves) * (AISLE.z - z)) / (AISLE.z - NAVE.z);

function aisles(out, detail) {
  const { z, x0, eaves } = AISLE,
    x1 = 37.4;
  for (const s of SIDES) {
    const F = side(s, z);
    flat(out, 'brick', F, x0, x1, 2.2, eaves, 0, BRICK);
    box(out, 'trim', F, x0 - 0.2, x1 + 0.1, -1.4, 2.2, -0.6, 0.35, FOOT);
    if (detail > 1) box(out, 'trim', F, x0, x1, eaves - 0.55, eaves + 0.05, -0.5, 0.35, PALE, { bottom: true });
    // Lean-to roof of copper from the outer wall up to the nave.
    const e = z + 0.55,
      a = aisleRoof(e);
    const roof = [[x0 + 0.5, a, s * e], [x1, a, s * e], [x1, AISLE.top, s * NAVE.z], [x0 + 0.5, AISLE.top, s * NAVE.z]];
    quad4(out, 'copper', ...(s > 0 ? roof : roof.reverse()), COPPER);
    // End walls, west with its window and door.
    for (const [x, along] of [[x0, 1], [x1, -1]]) {
      const E = facade([x, 0], [0, along]);
      const zs = [NAVE.z, z].map((v) => v * s * along);
      const p = [[zs[0], -1.4], [zs[1], -1.4], [zs[1], eaves], [zs[0], AISLE.top - 0.05]];
      fan(out, 'brick', (zs[0] < zs[1] ? p : p.slice().reverse()).map(([u, y]) => E.P(u, y, 0)), BRICK);
      if (along < 0) continue;
      const c = s * 17.9,
        cope = [[zs[0], AISLE.top - 0.4], [zs[1], eaves - 0.4], [zs[1], eaves + 0.6], [zs[0], AISLE.top + 0.6]];
      if (detail > 1) prism(out, 'trim', E, zs[0] < zs[1] ? cope : cope.slice().reverse(), -0.6, 0.35, PALE);
      lancet(out, E, c, 6.8, 15.2, 1.7, detail, { rise: 3.4, lights: 3 });
      if (detail < 2) continue;
      fbox(out, 'trim', E, Math.min(s * 10.5, s * 24), Math.max(s * 10.5, s * 24), 5.7, 6.1, 0, 0.35, PALE, { bottom: true });
      flat(out, 'trim', E, Math.min(s * 10.5, s * 25.6), Math.max(s * 10.5, s * 25.6), 0, 5.7, 0.08, FOOT);
      const o = arch(s * 17.2, 1.9, 0.3, 2.9, 2.3, detail + 1),
        i = arch(s * 17.2, 1.2, 0.3, 2.7, 1.5, detail + 1);
      reveal(out, 'trim', E, o, i, 0.5, 0.2, STONE);
      reveal(out, 'trim', { ...E, s: -1 }, o, o, 0.5, 0, PALE);
      pane(out, 'glass', E, i, 0.2, DOOR);
      for (const t of [13.6, 21.4]) flat(out, 'glass', E, s * t - 0.2, s * t + 0.2, 19.4, 20.8, 0.14, DEEP);
    }
    // Windows, buttresses, pinnacles and flyers.
    const portals = s > 0 ? [3, 10] : [4, 10];
    BUTTRESS.forEach((x, i) => {
      const w = 0.95,
        end = s * (z + 3.5);
      const next = BUTTRESS[i + 1];
      if (next !== undefined) {
        const c = (x + next) / 2,
          half = Math.min(2, (next - x) * 0.27);
        if (portals.includes(i)) {
          box(out, 'stone', F, x + w, next - w, 0, 9.6, 0, 3.1, STONE);
          prism(out, 'copper', F, [[x + w, 9.6], [next - w, 9.6], [next - w, 10], [c, 11.6], [x + w, 10]], 0, 3.3, COPPER_DARK);
          const o = arch(c, 2.2, 0.3, 4.4, 3.4, detail > 1 ? 3 : 1);
          pane(out, 'glass', F, o, 3.22, DOOR);
          if (detail > 1) {
            reveal(out, 'trim', F, arch(c, 2.75, 0.3, 4.4, 4.1, 3), o, 3.5, 3.24, PALE);
            reveal(out, 'trim', { ...F, s: -s }, arch(c, 2.75, 0.3, 4.4, 4.1, 3), arch(c, 2.75, 0.3, 4.4, 4.1, 3), 3.5, 3.1, PALE);
          }
          lancet(out, F, c, 12.6, 15.2, half, detail, { lights: 3 });
        } else lancet(out, F, c, 5.6, 15.4, half, detail, { lights: detail === 3 ? 3 : 2 });
      }
      if (detail === 1) {
        box(out, 'brick', F, x - w, x + w, -1.4, eaves, 0, 3.4, BRICK);
        pinnacle(out, [x, s * (z + 0.9)], 0.95, eaves - 1, 30, 38.4, 1);
      } else {
        if (detail === 3) box(out, 'trim', F, x - w - 0.2, x + w + 0.2, -1.4, 2.4, 0, 3.75, FOOT);
        box(out, 'brick', F, x - w, x + w, detail === 3 ? 2.3 : -1.4, 13.5, 0, 3.4, BRICK);
        if (detail === 3) box(out, 'trim', F, x - w - 0.1, x + w + 0.1, 13.3, 13.8, 0, 3.6, PALE, { bottom: true });
        box(out, 'stone', F, x - w, x + w, 13.7, eaves + 0.6, 0, 2.6, STONE);
        if (detail === 3) prism(out, 'trim', F, [[x - w, eaves - 1.3], [x + w, eaves - 1.3], [x, eaves + 1.4]], 2.5, 2.85, PALE);
        pinnacle(out, [x, s * (z + 0.9)], 1.15, eaves, 28.5, 33, detail === 3 ? 3 : 1, STONE);
        pinnacle(out, [x, s * (z + 0.9)], 0.66, 28, 33, 38.4, detail);
      }
      // Flyers land on the nave wall, the first one on the tower.
      if (i < 1 || i > 11) return;
      const w2 = 0.45,
        high = i === 1 ? 8.8 : NAVE.z,
        y = [26.2, 35.8];
      const G = facade([x, 0], [0, -s]); // looking east on the south side, west on the north
      const path = detail < 2 ? [[z, 24.4], [high, 34]] : [[z, 23.4], [z - 5, 27.2], [z - 11, 30.6], [high, 32.6]];
      const top = [[high, y[1]], [z, y[0]]];
      for (const H of [G, facade([x, 0], [0, s])]) {
        // The soffit is hollow, so the side is drawn in strips under the straight top.
        for (let j = 0; j + 1 < path.length; j++) {
          const line = (v) => y[0] + ((y[1] - y[0]) * (z - v)) / (z - high);
          const [v, h] = path[j],
            [V, H2] = path[j + 1];
          const sgn = H === G ? -1 : 1;
          const q = [[sgn * v, h], [sgn * V, H2], [sgn * V, line(V)], [sgn * v, line(v)]].map(([a, b]) => H.P(a, b, w2));
          quad4(out, 'trim', ...(H === G ? q : q.reverse()), STONE);
        }
      }
      const at = (dx, v, h) => [x + dx, h, s * v];
      const face = (a, b, flip) => {
        const q = [at(-w2, ...a), at(w2, ...a), at(w2, ...b), at(-w2, ...b)];
        quad4(out, 'trim', ...((s > 0) === flip ? q.reverse() : q), PALE);
      };
      face(top[1], top[0], false);
      for (let j = 0; j + 1 < path.length; j++) face(path[j], path[j + 1], true);
    });
  }
}

function nave(out, detail) {
  const { z, x0, x1, wall, eaves, ridge } = NAVE;
  for (const s of SIDES) {
    const F = side(s, z);
    flat(out, 'brick', F, x0, x1, AISLE.top - 1, wall, 0, detail < 2 ? BRICK : BRICK);
    if (detail > 0) box(out, 'trim', F, x0, x1, wall - 1, wall, -0.4, 0.55, PALE, { bottom: true });
    const roof = [[x0, eaves - 0.3, s * (z + 0.2)], [x1, eaves - 0.3, s * (z + 0.2)], [x1, ridge, 0], [x0, ridge, 0]];
    quad4(out, 'tile', ...(s > 0 ? roof : roof.reverse()), TILE);
    if (detail > 1) parapet(out, F, x0 + 4.5, x1 - 0.5, wall, wall + 1.35, 0.5, detail, 1.45);
    for (let i = 2; i + 1 < BUTTRESS.length; i++) {
      const a = BUTTRESS[i],
        b = BUTTRESS[i + 1];
      if (detail > 0) lancet(out, F, (a + b) / 2, 31.4, 36.2, Math.min(2.2, (b - a) * 0.3), detail, { rise: 3.1, lights: detail === 3 ? 3 : 2 });
      if (detail > 0 && i > 2) pinnacle(out, [a, s * (z + 0.65)], 0.5, detail === 1 ? 35 : 33, 43, 47.2, detail === 1 ? 1 : detail);
    }
  }
  // The east gable over the choir arch.
  const E = facade([x1, 0], [0, -1]);
  fan(out, 'brick', [[-z, CHOIR.wall - 1], [z, CHOIR.wall - 1], [z, eaves], [0, ridge + 0.3], [-z, eaves]].map(([u, y]) => E.P(u, y, 0)), BRICK);
  const W = facade([x1, 0], [0, 1]);
  if (detail > 0)
    for (const s of SIDES) {
      const p = [[s * (z + 0.3), eaves - 0.3], [0, ridge - 0.4], [0, ridge + 1], [s * (z + 0.3), eaves + 1.1]];
      prism(out, 'trim', E, s < 0 ? p : p.slice().reverse(), -0.3, 0.4, PALE);
      const q = p.map(([u, y]) => [-u, y]);
      fan(out, 'trim', (s > 0 ? q : q.slice().reverse()).map(([u, y]) => W.P(u, y, 0.3)), PALE);
    }
  if (detail > 1) finial(out, [x1, 0], ridge + 0.6, ridge + 3.4, 0.22, detail);
  // The Ulm sparrow with its straw, on the ridge.
  if (detail === 3) {
    turn(out, 'trim', [-15, 0], [[0.12, ridge - 0.2], [0.12, ridge + 0.35], [0.42, ridge + 0.75], [0.3, ridge + 1.15], [0, ridge + 1.3]], 5, rgb('a08a45'));
    rod(out, [-15.7, ridge + 1.05, 0], [-14.3, ridge + 1, 0], 0.12, rgb('a08a45'));
  }
}

// -------------------------------------------------------------------------------------- the choir

function choir(out, detail) {
  const { wall, ridge, x } = CHOIR;
  const ring = outwardRing(APSE_RING);
  extrude(out, 'brick', ring, 2, wall, BRICK, { top: false });
  extrude(out, 'trim', ring.map(([a, b]) => [a + (a > 60 ? 0.3 : 0), b * 1.03]), -1.4, 2.2, FOOT);
  const eave = wall - 0.1,
    k = 1.07;
  const p = APSE.map(([a, b]) => [a > 60 ? a + 0.5 : a, b * k]);
  for (const s of SIDES) {
    const at = ([a, b], y) => [a, y, s * b];
    const q = [at(p[0], eave), at(p[1], eave), [x, ridge, 0], [p[0][0], ridge, 0]];
    quad4(out, 'tile', ...(s > 0 ? q : q.reverse()), TILE_CHOIR);
    for (let i = 1; i < 3; i++) {
      const t = [at(p[i], eave), at(p[i + 1], eave), [x, ridge, 0]];
      tri(out, 'tile', ...(s > 0 ? t : t.reverse()), TILE_CHOIR);
    }
  }
  tri(out, 'tile', [p[3][0], eave, p[3][1]], [p[3][0], eave, -p[3][1]], [x, ridge, 0], TILE_CHOIR);
  if (detail < 1) return;
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]),
      L = F.length;
    if (ring[i][0] < 38 && ring[(i + 1) % ring.length][0] < 38) continue;
    const long = L > 10;
    const spots = long ? [ring[i][0] < 40 ? L - 6.6 : 6.6] : [L / 2];
    for (const u of spots) lancet(out, F, u, long ? 12.5 : 9, 21.6, 1.55, detail, { lights: detail === 3 ? 3 : 2, rise: 3 });
    // The dwarf gallery under the eaves.
    const a = long && ring[i][0] < 40 ? 11 : 0.1,
      b = long && ring[i][0] > 40 ? L - 11 : L - 0.1;
    if (detail < 2) {
      flat(out, 'glass', F, a, b, 28, 30.4, 0.12, DEEP);
      continue;
    }
    flat(out, 'glass', F, a, b, 27.4, 30.4, 0.06, DEEP);
    fbox(out, 'trim', F, a, b, 26.8, 27.4, 0, 0.7, PALE, { bottom: true });
    fbox(out, 'trim', F, a, b, 30.3, wall, 0, 0.7, PALE, { bottom: true });
    const n = Math.max(3, Math.round((b - a) / (detail === 3 ? 1.1 : 2)));
    for (let j = 0; j <= n; j++) {
      const u = a + 0.12 + ((b - a - 0.24) * j) / n;
      if (detail === 3) {
        rod(out, F.P(u, 27.4, 0.5), F.P(u, 30.3, 0.5), 0.13, PALE);
        if (j < n) {
          const v = a + 0.12 + ((b - a - 0.24) * (j + 1)) / n;
          for (const w of [u, v]) rod(out, F.P(w, 29.5, 0.5), F.P((u + v) / 2, 30.2, 0.5), 0.12, PALE);
        }
      } else flat(out, 'trim', F, u - 0.12, u + 0.12, 27.4, 30.3, 0.55, PALE);
    }
    if (detail === 3) fbox(out, 'trim', F, a, b, 28.2, 28.4, 0.4, 0.6, PALE, { bottom: true });
  }
  for (const s of SIDES)
    for (const [a, b] of [[[57.9, 8], [57.9, 12.4]], [[63.2, 5.9], [65.2, 9.4]], [[65.8, 2.1], [69, 3.7]]]) {
      const F = facade([a[0], s * a[1]], [-(s * b[1] - s * a[1]), b[0] - a[0]].map((v) => -v));
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      fbox(out, 'brick', F, -0.85, 0.85, -1.4, 22, 0, L, BRICK);
      fbox(out, 'stone', F, -0.8, 0.8, 21.9, 27, 0, L - 1.2, STONE);
      if (detail > 1) fbox(out, 'trim', F, -1, 1, 21.6, 22.2, 0, L + 0.2, PALE, { bottom: true });
      if (detail > 1) fbox(out, 'trim', F, -1.05, 1.05, -1.4, 2.4, 0, L + 0.25, FOOT);
      const [px, , pz] = F.P(0, 0, L - 2.1);
      pinnacle(out, [px, pz], 0.75, 26.9, 31.5, 37.2, detail);
    }
}

function choirTower(out, s, detail) {
  const c = [42.5, s * 14],
    h = 4.95;
  const F = fronts(c);
  const ring = [[c[0] - h, c[1] - h], [c[0] + h, c[1] - h], [c[0] + h, c[1] + h], [c[0] - h, c[1] + h]];
  extrude(out, 'brick', ring, -1.4, 28, BRICK, { top: false });
  extrude(out, 'stone', ring, 28, 42, STONE);
  if (detail === 1)
    for (const G of F) lancet(out, { P: (u, y, d) => G.P(u, y, h + d) }, 0, 30, 36, 1.5, 1);
  if (detail > 1) {
    for (const [k, G] of F.entries()) {
      const outerSide = k === (s > 0 ? 1 : 3),
        inner = k === (s > 0 ? 3 : 1);
      const H = { P: (u, y, d = 0) => G.P(u, y, h + d) };
      fbox(out, 'trim', G, -h - 0.2, h + 0.2, 27.6, 28.2, h - 0.2, h + 0.35, PALE, { bottom: true });
      fbox(out, 'trim', G, -h - 0.2, h + 0.2, 41.4, 42.2, h - 0.2, h + 0.5, PALE, { bottom: true });
      parapet(out, H, -h, h, 42.2, 43.5, 0.45, detail);
      if (!inner) lancet(out, H, 0, 30, 36, 1.5, detail, { lights: 2 });
      if (detail === 3) for (const u of [-3.6, -2.5, 2.5, 3.6]) fbox(out, 'trim', H, u - 0.12, u + 0.12, 28.4, 40.6, 0, 0.18, PALE);
      if (outerSide || k === 2) flat(out, 'glass', H, -0.35, 0.35, 23.4, 25.2, 0.12, DEEP);
    }
    for (const sx of SIDES)
      for (const sz of SIDES) {
        const p = [c[0] + sx * h, c[1] + sz * h];
        fbox(out, 'stone', facade(p, [1, 0]), -0.75, 0.75, 14, 42.4, -0.75, 0.75, STONE);
        pinnacle(out, [c[0] + sx * 4.2, c[1] + sz * 4.2], 0.62, 42.2, 48.5, 54, detail);
      }
  }
  octagon(out, c, 4.3, 42, 60, { half: 0.95, low: 45.6, spring: 55.2, rise: 1.9 }, detail, { mullions: detail === 3 ? 1 : 0, band: 50, top: 64.6, through: detail === 3 });
  if (detail > 0) cage(out, [c[0] - 3.7, c[1] + s * 3.7], 1.05, 42, 58, 63.5, detail);
  lattice(out, c, [[60.2, 3.95], [64.6, 3.25], [69, 2.6], [73.4, 1.9], [77.8, 1.22], [81.4, 0.72]], detail, 0.23, detail < 3);
  turn(out, 'trim', c, [[0.62, 81.2], [1.15, 81.6], [0.5, 82]], 8, PALE);
  finial(out, c, 81.8, 86, 0.32, detail);
}

function outbuildings(out, detail) {
  // The tall south sacristy with its corner buttress, the low chapels beside both towers.
  extrude(out, 'brick', [[37, 18.5], [47.5, 18.5], [47.5, 25.6], [37, 25.6]], -1.4, 19.4, BRICK, { top: false });
  const S = side(1, 25.6);
  prism(out, 'copper', facade([47.5, 0], [0, -1]), [[-25.9, 19.4], [-18.5, 19.4], [-18.5, 23]], -10.4, 0.15, COPPER);
  if (detail > 0) for (const y of [5, 12.5]) lancet(out, S, 42.3, y, y + 3.4, 1.4, detail, { lights: 2 });
  const quoin = (at, along, h) => {
    const F = facade(at, along);
    fbox(out, 'brick', F, -0.95, 0.95, -1.4, h, -1.2, 3.6, BRICK);
    if (detail > 1) fbox(out, 'trim', F, -1.1, 1.1, h - 0.1, h + 0.5, -1.2, 3.8, PALE, { bottom: true });
    if (detail > 0) pinnacle(out, F.P(0, 0, 2.4).filter((_, i) => i !== 1), 0.8, h + 0.4, h + 5, h + 10.5, detail);
  };
  quoin([47.3, 25.4], [1, -1], 20);
  quoin([37.6, -25.4], [-1, -1], 21.5);
  quoin([47.3, -19], [-1, -1], 24);
  for (const [r, y] of [
    [[[46.7, -8.6], [58.6, -8.6], [58.6, -15.6], [52.8, -15.6], [52.8, -17.5], [46.7, -17.5]], 9.6],
    [[[47.4, 9], [53.2, 9], [53.2, 19.2], [47.4, 19.2]], 9.6],
  ]) {
    extrude(out, 'brick', r, -1.4, y, BRICK, { topSlot: 'copper', topColor: COPPER });
    if (detail > 1) extrude(out, 'trim', outwardRing(r).map(([a, b]) => [a + (a > 50 ? 0.25 : 0), b + Math.sign(b) * (Math.abs(b) > 10 ? 0.25 : 0)]), y - 0.7, y + 0.1, PALE);
  }
  if (detail < 2) return;
  for (const u of [49.6, 55.6]) lancet(out, side(-1, u < 52.8 ? 17.5 : 15.6), u, 3, 5.6, 1.1, detail, { lights: 2 });
  lancet(out, facade([53.2, 0], [0, -1]), -14.4, 3, 5.6, 1.2, detail, { lights: 2 });
}

/** From far off: the tower's stages, the two spires and the long roof. */
function skyline(out) {
  const block = (slot, x0, x1, z0, z1, y0, y1, color, top) => extrude(out, slot, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, color, { top: true, ...top });
  const W = [T[0] - 13.6, T[0] + 11];
  extrude(out, 'stone', [[-68, -10.3], [-58, -10.3], [-58, 10.3], [-68, 10.3]], -1.4, 18, STONE, { topSlot: 'copper', topColor: COPPER_DARK });
  for (const [y0, y1, a, b] of [[14, 47.6, W, 13], [47.5, 70, [T[0] - 11.6, T[0] + 11.6], 11.6]]) block('stone', ...a, -b, b, y0, y1, STONE);
  for (const F of fronts(T)) {
    for (const u of [-3.15, 3.15]) flat(out, 'glass', F, u - 1.6, u + 1.6, 49, 65, 11.75, LOUVRE);
  }
  flat(out, 'glass', fronts(T)[0], -4.6, 4.6, 23, 38, 13.8, DEEP);
  flat(out, 'glass', facade([-68, 0], [0, 1]), -6, 6, 0.5, 12.5, 0.3, DEEP);
  octagon(out, T, 7.9, 70, 102, { half: 1.9, low: 75, spring: 97, rise: 3 }, 0, {});
  for (const sx of SIDES) for (const sz of SIDES) turn(out, 'trim', [T[0] + sx * 7.5, sz * 7.5], [[1.5, 70], [1.4, 105], [0, 110.4]], 4, SHADE, { from: TAU / 8 });
  turn(out, 'trim', T, [[7.4, 102.3], [5.2, 115.5], [3.2, 131], [1.95, 142], [2.7, 142.6], [2.7, 144], [1.5, 144], [0.6, 155], [0.9, 158.6], [0, 161.53]], 8, SHADE);
  for (const s of SIDES) {
    const F = side(s, AISLE.z);
    flat(out, 'brick', F, -60, 37.4, -1.4, AISLE.eaves, 0, BRICK);
    for (let i = 0; i < 12; i += 1) flat(out, 'glass', F, BUTTRESS[i] + 2.6, BUTTRESS[i + 1] - 2.6, 6, 17, 0.25, GLASS);
    for (let i = 1; i < 12; i += 2) turn(out, 'trim', [BUTTRESS[i], s * 26.5], [[1.2, 0], [1.2, 30], [0, 38.4]], 3, STONE);
    const roof = [[-60, AISLE.eaves, s * AISLE.z], [37.4, AISLE.eaves, s * AISLE.z], [37.4, AISLE.top, s * NAVE.z], [-60, AISLE.top, s * NAVE.z]];
    quad4(out, 'copper', ...(s > 0 ? roof : roof.reverse()), COPPER);
    for (const [x, along] of [[-60, 1], [37.4, -1]]) {
      const E = facade([x, 0], [0, along]),
        a = NAVE.z * s * along,
        b = AISLE.z * s * along;
      const p = [[a, -1.4], [b, -1.4], [b, AISLE.eaves], [a, AISLE.top]];
      fan(out, 'brick', (a < b ? p : p.slice().reverse()).map(([u, y]) => E.P(u, y, 0)), BRICK);
    }
    flat(out, 'brick', side(s, NAVE.z), -39, 37.2, AISLE.top - 0.5, NAVE.eaves, 0, BRICK);
    const top = [[-39, NAVE.eaves, s * NAVE.z], [37.2, NAVE.eaves, s * NAVE.z], [37.2, NAVE.ridge, 0], [-39, NAVE.ridge, 0]];
    quad4(out, 'tile', ...(s > 0 ? top : top.reverse()), TILE);
    const c = [42.5, s * 14];
    block('brick', 37.4, 47.4, s * 14 - 5, s * 14 + 5, -1.4, 28, BRICK, { top: false });
    block('stone', 37.4, 47.4, s * 14 - 5, s * 14 + 5, 28, 42, STONE);
    turn(out, 'stone', c, [[4.6, 42], [4.6, 60], [4.1, 60.2], [1.2, 78], [0, 86]], 8, SHADE);
  }
  const E = facade([37.2, 0], [0, -1]);
  fan(out, 'brick', [[-8.9, 30], [8.9, 30], [8.9, NAVE.eaves], [0, NAVE.ridge], [-8.9, NAVE.eaves]].map(([u, y]) => E.P(u, y, 0)), BRICK);
  choir(out, 0);
  block('brick', 37, 47.5, 18.9, 25.6, -1.4, 20.5, BRICK, { topSlot: 'copper', topColor: COPPER });
}

function build(out, detail) {
  westTower(out, detail);
  porch(out, detail);
  aisles(out, detail);
  nave(out, detail);
  choir(out, detail);
  for (const s of SIDES) choirTower(out, s, detail);
  outbuildings(out, detail);
}

export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const OVER = { over: ['wall', 'trim', 'roof', 'window'] };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), OVER);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), OVER);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), OVER);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), OVER);
