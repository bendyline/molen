/**
 * The O2, built as the Millennium Dome on the Greenwich Peninsula, London (Richard Rogers Partnership with
 * Buro Happold, 1999): a shallow white fabric dome 350 m across, hung by cables from twelve leaning yellow
 * lattice masts, with its scalloped edge, the opening over the ventilation shaft of the Blackwall Tunnel,
 * the walkway over the roof and the twelve plant towers that stand round it on blue legs.
 *
 * Frame (footprint.json): origin at the crown, +X east, +Z south, Y above the paving, 5.5 m above sea level.
 * Everything repeats every 30 degrees: `MAST` is the direction of the first mast, and each pair of ground
 * anchors stands half-way between two masts. `lift(r)` is the height of the fabric, straight between the
 * rings of cable nodes. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  fabric: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.62 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  concrete: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const FABRIC = rgb('e6e8e8'),
  FABRIC_LOW = rgb('dfe2e2'),
  SEAM = rgb('c8cdcf'),
  LIP = rgb('d3d6d6'),
  SOFFIT = rgb('a9adad'),
  CROWN = rgb('eceded');
const YELLOW = rgb('d29a22'),
  YELLOW_DARK = rgb('ad7b1a'),
  VENT = rgb('d8a930'),
  CABLE = rgb('9a9fa3'),
  NODE = rgb('565c61'),
  COLLAR = rgb('80858a');
const BLUE = rgb('2d4279'),
  DECK = rgb('33508f'),
  TROUGH = rgb('c6c1b2'),
  SLAT = rgb('b7bdc1'),
  SLAT_DARK = rgb('a0a7ac'),
  BAND = rgb('50565d'),
  PLANT = rgb('6e757b');
const FACADE = rgb('4b545c'),
  FACADE_BAR = rgb('7b858c'),
  PANEL = rgb('b3b2ab'),
  POST = rgb('59636b'),
  SHAFT = rgb('cdc9bc'),
  SHAFT_TOP = rgb('4c4d4b'),
  COURT = rgb('9a9a95'),
  BLOCK = rgb('bdbcb5'),
  RING = rgb('dfe3e4');

const RAD = Math.PI / 180;
const CX = 0.7,
  CZ = 1;
const MAST = 23.75;
const TOWERS = [
  [-149.8, -84.6], [53, -164.3], [117.5, 129.3], [-51.6, 166.7], [150, -87], [-168.3, 38.4],
  [151.2, 86.6], [169.8, -36.5], [-148.5, 89], [2, 174.6], [-0.6, -172.5], [-116, -127.2],
];

const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.sqrt(dot(a, a));
const unit = (a) => {
  const l = len(a) || 1;
  return a.map((v) => v / l);
};
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];

/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const p = points.filter((q, i) => len(sub(q, points[(i + 1) % points.length])) > 1e-3);
  if (p.length < 3) return;
  const at = (i) => cross(sub(p[(i + 1) % p.length], p[i]), sub(p[(i + 2) % p.length], p[(i + 1) % p.length]));
  const sum = p.reduce((s, q, i) => add(s, cross(q, p[(i + 1) % p.length])), [0, 0, 0]);
  if (len(sum) < 1e-3) return;
  if (dot(sum, dir) < 0) return void face(out, key, [...p].reverse(), dir, color);
  // Start at the corner with the clearest turn: the face takes its normal from its first three points.
  let best = 0;
  p.forEach((_, i) => {
    if (len(at(i)) > len(at(best))) best = i;
  });
  fan(out, key, [...p.slice(best), ...p.slice(0, best)], color);
}
/** A rod of `sides` flats from a to b; its radius may change. Ends are closed only when asked. */
function rod(out, key, a, b, r0, r1, sides, color, ends = false) {
  const along = unit(sub(b, a)),
    u = unit(cross(along, Math.abs(along[1]) > 0.9 ? [1, 0, 0] : UP)),
    v = cross(along, u);
  const ring = (p, r) => Array.from({ length: sides }, (_, i) => add(add(p, u, r * Math.cos((2 * Math.PI * i) / sides)), v, r * Math.sin((2 * Math.PI * i) / sides)));
  const p = ring(a, r0),
    q = ring(b, r1),
    m = lerp(a, b, 0.5);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides,
      f = [p[i], p[j], q[j], q[i]];
    face(out, key, f, sub(lerp(p[i], q[j], 0.5), m), color);
  }
  if (ends) {
    face(out, key, p, add([0, 0, 0], along, -1), color);
    face(out, key, q, along, color);
  }
}
/** A closed upright prism with an outline of [x, z]. */
function prism(out, key, outline, low, high, color, { top = color, bottom = false } = {}) {
  const c = outline.reduce((s, p) => [s[0] + p[0] / outline.length, s[1] + p[1] / outline.length], [0, 0]);
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    face(out, key, [[p[0], low, p[1]], [q[0], low, q[1]], [q[0], high, q[1]], [p[0], high, p[1]]], [(p[0] + q[0]) / 2 - c[0], 0, (p[1] + q[1]) / 2 - c[1]], color);
  });
  if (top) face(out, key, outline.map(([x, z]) => [x, high, z]), UP, top);
  if (bottom) face(out, key, outline.map(([x, z]) => [x, low, z]), DOWN, color);
}
const circle = (x, z, r, sides, turn = 0) => Array.from({ length: sides }, (_, i) => [x + r * Math.cos(turn + (2 * Math.PI * i) / sides), z + r * Math.sin(turn + (2 * Math.PI * i) / sides)]);
/** The flat ring between two circles of the same number of sides. */
function annulus(out, key, x, z, r0, r1, y, sides, dir, color) {
  const a = circle(x, z, r0, sides),
    b = circle(x, z, r1, sides);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    face(out, key, [[a[i][0], y, a[i][1]], [b[i][0], y, b[i][1]], [b[j][0], y, b[j][1]], [a[j][0], y, a[j][1]]], dir, color);
  }
}

// ---------------------------------------------------------------------------------------------- the fabric

const RINGS = [[15, 47.3], [30, 45.9], [55, 42], [80, 36.3], [108, 28.7], [138, 19.8], [174.2, 1.2]];
function lift(r) {
  if (r <= RINGS[0][0]) return RINGS[0][1];
  for (let i = 1; i < RINGS.length; i++) {
    const [a, b] = [RINGS[i - 1], RINGS[i]];
    if (r <= b[0] || i === RINGS.length - 1) return a[1] + ((b[1] - a[1]) * (r - a[0])) / (b[0] - a[0]);
  }
  return 0;
}
const at = (r, deg) => [CX + r * Math.cos(deg * RAD), CZ + r * Math.sin(deg * RAD)];
/** The angle from the middle of the nearest panel; panels are `step` degrees wide, a mast stands on a middle. */
const panel = (deg, step) => {
  const t = (deg - MAST) / step;
  return (t - Math.round(t)) * step;
};
/** Height of the faceted fabric above [x, z]. */
function height(x, z, step) {
  const deg = Math.atan2(z - CZ, x - CX) / RAD,
    r = Math.sqrt((x - CX) ** 2 + (z - CZ) ** 2);
  return lift((r * Math.cos(panel(deg, step) * RAD)) / Math.cos((step / 2) * RAD));
}
/** Where the fabric ends, by the angle from the middle of a pair of anchors (0 to 15 degrees). */
const EDGE = [[0, 164.4], [1.2, 165.3], [1.9, 168.6], [2.5, 174.2], [4.5, 174.2], [6, 169.5], [7.5, 165.9], [10, 162], [12.5, 160.2], [15, 160]];
function edge(deg) {
  const t = Math.abs((((deg - MAST) % 30) + 30) % 30 - 15);
  for (let i = 1; i < EDGE.length; i++) if (t <= EDGE[i][0] + 1e-9) return EDGE[i - 1][1] + ((EDGE[i][1] - EDGE[i - 1][1]) * (t - EDGE[i - 1][0])) / (EDGE[i][0] - EDGE[i - 1][0]);
  return 160;
}
/** Width of the fabric's panels in degrees, by level. */
const STEP = [10, 10, 5, 5];
/** Offsets inside one panel at which its lower edge has a corner. */
function corners(mid, level) {
  const wide = STEP[level] / 2,
    list = [-wide, wide];
  const marks = level === 3 ? EDGE.map((e) => e[0]) : level === 2 ? [0, 1.9, 2.5, 4.5, 7.5, 12.5] : [0, 2.5, 4.5, 7.5];
  for (const m of marks) for (const s of [-1, 1]) {
    for (const base of [-15, 15]) {
      const d = MAST + base + s * m - mid;
      const w = d - 360 * Math.round(d / 360);
      const k = w - 30 * Math.round(w / 30);
      if (k > -wide + 0.2 && k < wide - 0.2) list.push(k);
    }
  }
  return [...new Set(list.map((v) => Math.round(v * 1000) / 1000))].sort((a, b) => a - b);
}

// The opening over the tunnel's ventilation shaft: an ellipse in plan.
const HOLE = { x: -76.2, z: 92.7, a: 25.2, b: 21.6 };
const rim = (sides, grow = 0) => Array.from({ length: sides }, (_, i) => [HOLE.x + (HOLE.a + grow) * Math.cos((2 * Math.PI * i) / sides), HOLE.z + (HOLE.b + grow) * Math.sin((2 * Math.PI * i) / sides)]);
const inHole = (x, z, grow = 0) => ((x - HOLE.x) / (HOLE.a + grow)) ** 2 + ((z - HOLE.z) / (HOLE.b + grow)) ** 2 < 1;
/** Keeps the side of a polygon of [x, z] where s * cross(edge, point) >= 0. */
function half(points, a, b, s) {
  const side = (p) => s * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
  const q = [];
  points.forEach((p, i) => {
    const n = points[(i + 1) % points.length],
      u = side(p),
      v = side(n);
    if (u >= -1e-7) q.push(p);
    if ((u > 1e-7 && v < -1e-7) || (u < -1e-7 && v > 1e-7)) q.push([p[0] + ((n[0] - p[0]) * u) / (u - v), p[1] + ((n[1] - p[1]) * u) / (u - v)]);
  });
  return q;
}
/** What is left of a convex polygon outside the opening, in convex pieces. */
function outside(points, hole) {
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length,
    cz = points.reduce((s, p) => s + p[1], 0) / points.length;
  if (Math.sqrt((cx - HOLE.x) ** 2 + (cz - HOLE.z) ** 2) > 60) return [points];
  let rest = points;
  const pieces = [];
  hole.forEach((a, i) => {
    if (rest.length < 3) return;
    const b = hole[(i + 1) % hole.length];
    const off = half(rest, a, b, -1);
    if (off.length > 2) pieces.push(off);
    rest = half(rest, a, b, 1);
  });
  return rest.length < 3 ? [points] : pieces;
}

function fabric(out, level) {
  const step = STEP[level];
  const rings = level === 0 ? [15, 80, 138] : level === 1 ? [15, 80, 108, 138] : [15, 30, 55, 80, 108, 138];
  const hole = rim(level === 3 ? 32 : level === 2 ? 24 : 16);
  const put = (points, dir, drop, color, cut = true) => {
    for (const p of cut && level > 0 ? outside(points, hole) : [points]) face(out, 'fabric', p.map(([x, z]) => [x, height(x, z, step) - drop, z]), dir, color);
  };
  for (let k = 0; k < 360 / step; k++) {
    const mid = MAST + k * step,
      [a, b] = [mid - step / 2, mid + step / 2];
    for (let i = 1; i < rings.length; i++) put([at(rings[i - 1], a), at(rings[i - 1], b), at(rings[i], b), at(rings[i], a)], UP, 0, FABRIC);
    // The lowest bay runs to the scalloped edge, with a lip and an underside back to the glazed wall.
    const offs = level === 0 ? [-5, 5] : corners(mid, level);
    const top = [at(138, a), at(138, b)];
    const on = (t) => [top[0][0] + (top[1][0] - top[0][0]) * t, top[0][1] + (top[1][1] - top[0][1]) * t];
    for (let i = 1; i < offs.length; i++) {
      const [s, t] = [offs[i - 1], offs[i]];
      const low = [s, t].map((o) => at(level === 0 ? 167 : edge(mid + o), mid + o));
      put([on(s / step + 0.5), on(t / step + 0.5), low[1], low[0]], UP, 0, FABRIC_LOW);
      const [p, q] = low.map(([x, z]) => [x, height(x, z, step), z]);
      const thick = level === 3 ? 0.4 : 0.6;
      const outward = [(p[0] + q[0]) / 2 - CX, 0, (p[2] + q[2]) / 2 - CZ];
      if (level === 0) {
        face(out, 'dark', [p, q, [q[0], -1.5, q[2]], [p[0], -1.5, p[2]]], outward, FACADE);
        continue;
      }
      face(out, 'fabric', [p, q, add(q, DOWN, thick), add(p, DOWN, thick)], outward, LIP);
      const back = [s, t].map((o) => at(153, mid + o));
      put([back[0], back[1], low[1], low[0]], DOWN, thick, SOFFIT, false);
    }
  }
  // The crown: a cap of its own over the innermost ring.
  const sides = level < 2 ? 12 : 24;
  const wide = circle(CX, CZ, 16.5, sides),
    high = circle(CX, CZ, 13, sides);
  wide.forEach((p, i) => {
    const j = (i + 1) % sides,
      q = wide[j];
    const dir = [p[0] + q[0] - 2 * CX, 0, p[1] + q[1] - 2 * CZ];
    face(out, 'fabric', [[p[0], 46.6, p[1]], [q[0], 46.6, q[1]], [q[0], 47.8, q[1]], [p[0], 47.8, p[1]]], dir, LIP);
    face(out, 'fabric', [[p[0], 47.8, p[1]], [q[0], 47.8, q[1]], [high[j][0], 48.4, high[j][1]], [high[i][0], 48.4, high[i][1]]], UP, CROWN);
    face(out, 'fabric', [[high[i][0], 48.4, high[i][1]], [high[j][0], 48.4, high[j][1]], [CX, 48.7, CZ]], UP, CROWN);
  });
  if (level === 0) return;

  // The glazed wall under the edge.
  const wall = 154.5;
  for (let k = 0; k < 360 / step; k++) {
    const [a, b] = [MAST + (k - 0.5) * step, MAST + (k + 0.5) * step];
    const [p, q] = [at(wall, a), at(wall, b)];
    const y = height(...p, step) - 0.2;
    const dir = [p[0] + q[0] - 2 * CX, 0, p[1] + q[1] - 2 * CZ];
    face(out, 'dark', [[p[0], -1.5, p[1]], [q[0], -1.5, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]], dir, FACADE);
    if (level < 2) continue;
    // Rails and posts of the glazing, where the edge arches high enough to show them.
    const n = unit(dir);
    const [s, t] = [at(wall + 0.12, a), at(wall + 0.12, b)];
    const strip = (u, v, lo, hi) => {
      const f = (w) => [s[0] + (t[0] - s[0]) * w, 0, s[1] + (t[1] - s[1]) * w];
      const [e, g] = [f(u), f(v)];
      face(out, 'steel', [[e[0], lo, e[2]], [g[0], lo, g[2]], [g[0], hi, g[2]], [e[0], hi, e[2]]], n, FACADE_BAR);
    };
    for (const h of level === 3 ? [3.2, 6.4, 9.4] : [6]) strip(0, 1, h, h + (level === 3 ? 0.35 : 0.5));
    if (level === 3) strip(0.48, 0.52, -0.2, y - 0.6);
    strip(0, level === 3 ? 0.03 : 0.05, -0.2, y - 0.6);
  }
}

/** A flat-topped ridge along each seam, where the radial cables run over the fabric. */
function seams(out, level) {
  const width = level === 3 ? 0.55 : 0.8,
    tall = 0.16;
  for (let k = 0; k < 72; k++) {
    const deg = MAST + k * 5 + 2.5;
    const across = [-Math.sin(deg * RAD), 0, Math.cos(deg * RAD)];
    const stops = [30, 55, 80, 108, 138, edge(deg) - 0.15];
    // The opening interrupts a seam: find where it enters and leaves.
    const runs = [];
    for (let i = 1; i < stops.length; i++) {
      let from = null;
      const n = 24;
      for (let j = 0; j <= n; j++) {
        const r = stops[i - 1] + ((stops[i] - stops[i - 1]) * j) / n;
        const free = !inHole(...at(r, deg), 0.5);
        if (free && from === null) from = r;
        if (from !== null && (!free || j === n)) {
          const to = free ? r : r - (stops[i] - stops[i - 1]) / n;
          if (to - from > 0.8) runs.push([from, to]);
          from = null;
        }
      }
    }
    for (const [r0, r1] of runs) {
      const [p, q] = [r0, r1].map((r) => {
        const [x, z] = at(r, deg);
        return [x, lift(r), z];
      });
      const dip = (c, s) => add(add(c, across, (s * width) / 2), DOWN, 0.04);
      if (level === 2) {
        const e = (c, s) => add(add(c, across, (s * width) / 2), UP, 0.1);
        face(out, 'fabric', [e(p, -1), e(q, -1), e(q, 1), e(p, 1)], UP, SEAM);
        continue;
      }
      for (const s of [-1, 1]) face(out, 'fabric', [dip(p, s), dip(q, s), add(q, UP, tall), add(p, UP, tall)], add(UP, across, s * 0.3), SEAM);
    }
  }
}

/** The short struts on the rings of nodes and the yellow vents low on the panels. */
function nodes(out, level) {
  const r = level === 3 ? 0.17 : 0.26;
  for (const ring of level === 3 ? [30, 55, 80, 108, 138] : [80, 138]) {
    for (let k = 0; k < 72; k += ring === 30 ? 2 : 1) {
      const deg = MAST + k * 5 + 2.5;
      const [x, z] = at(ring, deg);
      if (inHole(x, z, 0.5)) continue;
      const y = lift(ring);
      const lean = [Math.cos(deg * RAD) * 0.5, 0, Math.sin(deg * RAD) * 0.5];
      rod(out, 'steel', [x, y - 0.1, z], add([x, y + 2.3, z], lean), r * 1.5, r * 0.8, 3, NODE);
    }
  }
  for (let k = 0; k < 72; k++) {
    const deg = MAST + k * 5;
    const ridge = (rr, s, h) => {
      const [x, z] = at(rr, deg);
      return [x - Math.sin(deg * RAD) * s, height(x, z, 5) + h, z + Math.cos(deg * RAD) * s];
    };
    const [a, b, c, d, e] = [ridge(149.2, 0, -0.03), ridge(151.2, 0.75, -0.03), ridge(153.2, 0, -0.03), ridge(151.2, -0.75, -0.03), ridge(151.6, 0, 0.75)];
    for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) face(out, 'steel', [p, q, e], UP, VENT);
  }
}

/** The opening: its rim, the panelled wall inside and the two flared vents of the tunnel. */
function opening(out, level) {
  if (level === 0) {
    const p = rim(12).map(([x, z]) => [x, height(x, z, 10) + 0.9, z]);
    const c = [HOLE.x, height(HOLE.x, HOLE.z, 10) + 0.9, HOLE.z];
    p.forEach((q, i) => face(out, 'dark', [q, p[(i + 1) % p.length], c], UP, PLANT));
    return;
  }
  const sides = level === 3 ? 32 : level === 2 ? 24 : 16;
  const [edgeLine, inner, outer] = [rim(sides), rim(sides, -0.35), rim(sides, 0.55)];
  const y = edgeLine.map(([x, z]) => height(x, z, STEP[level]));
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const P = (list, k, up) => [list[k][0], y[k] + up, list[k][1]];
    const O = (k, up) => [outer[k][0], height(outer[k][0], outer[k][1], STEP[level]) + up, outer[k][1]];
    const inward = [HOLE.x - (edgeLine[i][0] + edgeLine[j][0]) / 2, 0, HOLE.z - (edgeLine[i][1] + edgeLine[j][1]) / 2];
    const away = inward.map((v) => -v);
    // The rim is a flat band that laps over the fabric's cut edge.
    face(out, 'fabric', [P(inner, i, 0.3), P(inner, j, 0.3), O(j, 0.2)], UP, LIP);
    face(out, 'fabric', [P(inner, i, 0.3), O(j, 0.2), O(i, 0.2)], UP, LIP);
    face(out, 'fabric', [O(i, 0.2), O(j, 0.2), O(j, -0.3)], away, LIP);
    face(out, 'fabric', [O(i, 0.2), O(j, -0.3), O(i, -0.3)], away, LIP);
    face(out, 'steel', [P(inner, i, 0.3), P(inner, j, 0.3), P(inner, j, -2.2), P(inner, i, -2.2)], inward, level === 1 ? PANEL : COLLAR);
    face(out, 'concrete', [P(inner, i, -2.2), P(inner, j, -2.2), [inner[j][0], -1.2, inner[j][1]], [inner[i][0], -1.2, inner[i][1]]], inward, PANEL);
    if (level === 3 && i % 2 === 0) {
      const p = [inner[i][0], 0, inner[i][1]],
        n = unit([HOLE.x - p[0], 0, HOLE.z - p[2]]);
      rod(out, 'steel', add([p[0], -1, p[2]], n, 0.1), add([p[0], y[i] - 1.6, p[2]], n, 0.1), 0.42, 0.42, 4, POST);
    }
    if (level === 3) for (const h of [7.5, 15]) if (h < Math.min(y[i], y[j]) - 2.5) rod(out, 'steel', [inner[i][0], h, inner[i][1]], [inner[j][0], h, inner[j][1]], 0.26, 0.26, 4, POST);
  }
  face(out, 'concrete', rim(sides).map(([x, z]) => [x, 0.35, z]), UP, COURT);
  if (level === 1) {
    for (const x of [-73.5, -83.8]) prism(out, 'concrete', circle(x, 93, 5, 6), -0.5, 24, SHAFT, { top: SHAFT_TOP });
    return;
  }
  // The low building of the tunnel's ventilation station, and its two shafts that flare towards the top.
  const base = [[-75.6, 81.4], [-70.8, 81.4], [-66.9, 83.6], [-64.1, 89], [-63.7, 93.6], [-65.4, 99], [-68.9, 102.2], [-74.3, 104], [-80.1, 101.8], [-87.1, 100.5], [-89.9, 97.2], [-90.7, 91.8], [-88.8, 87.3], [-85.3, 84.3]];
  prism(out, 'concrete', base, -0.8, 7.5, SHAFT, { top: COURT });
  for (const [cx, cz, rx, rz] of [[-73.5, 92.9, 3.5, 6.6], [-83.8, 92.9, 3.3, 5.5]]) {
    const n = level === 3 ? 16 : 10;
    const line = [[7.4, 1.02], [13, 0.96], [18, 0.98], [22, 1.1], [24.6, 1.26]].filter((_, i) => level === 3 || i % 2 === 0);
    const ring = (k) => Array.from({ length: n }, (_, i) => [cx + rx * k * Math.cos((2 * Math.PI * i) / n), cz + rz * k * Math.sin((2 * Math.PI * i) / n)]);
    for (let s = 1; s < line.length; s++) {
      const [a, b] = [ring(line[s - 1][1]), ring(line[s][1])];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        face(out, 'concrete', [[a[i][0], line[s - 1][0], a[i][1]], [a[j][0], line[s - 1][0], a[j][1]], [b[j][0], line[s][0], b[j][1]], [b[i][0], line[s][0], b[i][1]]], [a[i][0] + a[j][0] - 2 * cx, 0, a[i][1] + a[j][1] - 2 * cz], SHAFT);
      }
    }
    const [o, m] = [ring(1.26), ring(1.12)];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      face(out, 'concrete', [[o[i][0], 24.6, o[i][1]], [o[j][0], 24.6, o[j][1]], [m[j][0], 24.6, m[j][1]], [m[i][0], 24.6, m[i][1]]], UP, SHAFT);
      face(out, 'concrete', [[m[i][0], 24.6, m[i][1]], [m[j][0], 24.6, m[j][1]], [m[j][0], 23.4, m[j][1]], [m[i][0], 23.4, m[i][1]]], [2 * cx - m[i][0] - m[j][0], 0, 2 * cz - m[i][1] - m[j][1]], SHAFT_TOP);
    }
    face(out, 'concrete', m.map(([x, z]) => [x, 23.4, z]), UP, SHAFT_TOP);
  }
}

// ----------------------------------------------------------------------------------- masts, cables, walkway

const FOOT = [108, 28.3],
  TIP = [126, 94.5];
function mast(out, k, level) {
  const deg = MAST + 30 * k;
  const p3 = ([r, y]) => {
    const [x, z] = at(r, deg);
    return [x, y, z];
  };
  const foot = p3(FOOT),
    tip = p3(TIP),
    axis = unit(sub(tip, foot)),
    side = unit(cross(axis, UP)),
    front = cross(side, axis);
  const on = (t) => lerp(foot, tip, t);
  const radius = (t) => (t < 0.35 ? 2.05 - t * 0.15 : 2 - 1.05 * Math.pow((t - 0.35) / 0.57, 1.5));
  const point = (t, i, n, r = radius(t)) => {
    const w = (2 * Math.PI * (i + 0.5)) / n;
    return add(add(on(t), side, r * Math.cos(w)), front, r * Math.sin(w));
  };
  const HEAD = 0.92;
  if (level < 2) {
    const r = level === 0 ? 1.5 : 1.35;
    rod(out, 'steel', on(-0.01), on(0.45), r, r, 4, YELLOW);
    rod(out, 'steel', on(0.45), tip, r, 0.5, 4, YELLOW);
    return tip;
  }
  const chords = level === 3 ? 8 : 4;
  const cuts = level === 3 ? [-0.012, 0.35, 0.65, HEAD] : [-0.012, 0.5, HEAD];
  const thick = level === 3 ? 0.17 : 0.3;
  for (let i = 0; i < chords; i++) for (let s = 1; s < cuts.length; s++) rod(out, 'steel', point(cuts[s - 1], i, chords), point(cuts[s], i, chords), thick, thick, level === 3 ? 4 : 3, YELLOW);
  const rungs = level === 3 ? 19 : 8;
  for (let j = 1; j < rungs; j++) {
    const t = (j / rungs) * HEAD;
    const broad = level === 3 && j % 6 === 0;
    for (let i = 0; i < chords; i++) rod(out, 'steel', point(t, i, chords), point(t, (i + 1) % chords, chords), broad ? 0.24 : thick * 0.8, broad ? 0.24 : thick * 0.8, 3, broad ? YELLOW_DARK : YELLOW);
  }
  // The head to which the cables are tied, with its light on a small cage; the grey drum and collar at the foot.
  const n = level === 3 ? 10 : 6;
  if (level === 3) rod(out, 'steel', on(HEAD - 0.045), on(HEAD - 0.005), 1.1, 1.25, n, YELLOW_DARK, true);
  rod(out, 'steel', on(HEAD - (level === 3 ? 0.005 : 0.03)), on(HEAD + 0.03), 1.5, 1.15, n, YELLOW, true);
  rod(out, 'steel', on(HEAD + 0.03), on(0.985), 0.55, 0.45, 4, YELLOW, level === 2);
  if (level === 3) rod(out, 'steel', on(0.985), tip, 0.45, 0.15, 4, COLLAR, true);
  rod(out, 'steel', on(-0.02), on(0.115), 1.15, 1.15, level === 3 ? 8 : 5, COLLAR, true);
  const slope = unit([Math.cos(deg * RAD), -0.28, Math.sin(deg * RAD)]);
  const normal = unit(cross(cross(slope, UP), slope));
  const c = p3([108, 28.7]);
  rod(out, 'steel', add(c, normal, -0.9), add(c, normal, 0.45), 3.7, 3.7, level === 3 ? 14 : 8, COLLAR, true);
  return on(HEAD - 0.01);
}
function cables(out, k, from, level) {
  const deg = MAST + 30 * k;
  const r = level === 3 ? 0.09 : level === 2 ? 0.13 : 0.2;
  const nodesOf = [
    [[138, [-7.5, 7.5]]],
    [[30, [-2.5, 2.5]], [80, [-7.5, 7.5]], [138, [-7.5, 7.5]]],
    [[30, [-7.5, 7.5]], [55, [-7.5, -2.5, 2.5, 7.5]], [80, [-12.5, -7.5, 7.5, 12.5]], [108, [-12.5, -7.5, 7.5, 12.5]], [138, [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5]]],
  ][level - 1];
  for (const [ring, offs] of nodesOf) {
    for (const o of offs) {
      const [x, z] = at(ring, deg + o);
      rod(out, 'steel', from, [x, lift(ring) + (level === 3 ? 2.1 : 1), z], r, r, 3, CABLE, true);
    }
  }
  // Heavier stays run down to the ground anchors.
  for (const o of [-11.5, 11.5]) {
    const [x, z] = at(174, deg + o);
    rod(out, 'steel', from, [x, 0.7, z], r * 1.5, r * 1.5, 3, CABLE, true);
  }
}

/** The walkway "Up at The O2": a blue deck over a pale fabric trough, across the crown from north to south. */
function walkway(out, level) {
  const runs = [
    [[-1.4, -4.7], [-64.7, -166.3]],
    [[3, 6.6], [70.3, 178.4]],
  ];
  const Y = (r) => (r < 15 ? 50.4 : r < 160 ? lift(r) + 3.1 : lift(160) + 3.1 - (r - 160) * 0.3);
  for (const [a, b] of runs) {
    const l = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2),
      d = [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l],
      s = [-d[2], 0, d[0]];
    const stops = [];
    const radii = level === 1 ? [6, 55, 108, 138, 160, 190] : [6, 15, 30, 55, 80, 108, 138, 160, 190];
    for (const r of radii) {
      const m = Math.sqrt((a[0] - CX) ** 2 + (a[1] - CZ) ** 2);
      const w = Math.min(l, Math.max(0, r - m));
      stops.push([a[0] + d[0] * w, Y(Math.min(r, m + l)), a[1] + d[2] * w]);
    }
    const W = 1.9,
      D = 1.25;
    for (let i = 1; i < stops.length; i++) {
      const [p, q] = [stops[i - 1], stops[i]];
      const c = (o, u, v) => add(add(o, s, u), UP, v);
      const mid = lerp(p, q, 0.5);
      const quad = (u0, v0, u1, v1, dir, key, color) => face(out, key, [c(p, u0, v0), c(p, u1, v1), c(q, u1, v1), c(q, u0, v0)], dir, color);
      quad(-W, 0, W, 0, UP, 'fabric', TROUGH);
      quad(-W * 0.55, -D, W * 0.55, -D, DOWN, 'fabric', TROUGH);
      for (const e of [-1, 1]) quad(e * W, 0, e * W * 0.55, -D, s.map((v) => v * e), 'fabric', TROUGH);
      quad(-0.85, 0.09, 0.85, 0.09, UP, 'steel', DECK);
      if (level < 2) continue;
      if (level === 3) for (const e of [-1, 1]) rod(out, 'steel', c(p, e * 0.95, 1.1), c(q, e * 0.95, 1.1), 0.06, 0.06, 3, NODE);
      const n = level === 3 ? Math.max(1, Math.round(len(sub(p, q)) / 9)) : 1;
      for (let j = 0; j < n; j++) {
        const m = lerp(p, q, j / n);
        const r = Math.sqrt((m[0] - CX) ** 2 + (m[2] - CZ) ** 2);
        if (r < 12) continue;
        const low = r < 173 ? height(m[0], m[2], 5) - 0.1 : -1;
        for (const e of [-1, 1]) {
          rod(out, 'steel', c([m[0], low, m[2]], e * 0.3, 0), c(m, e * W * 0.5, -D + 0.1), 0.14, 0.14, 3, NODE);
          if (level === 3) rod(out, 'steel', c(m, e * 0.95, 0.02), c(m, e * 0.95, 1.12), 0.06, 0.06, 3, NODE);
        }
      }
    }
    // The end of the walkway: a stair tower's worth of posts down to the ground, and closed ends.
    for (const [o, dir] of [[stops[0], d.map((v) => -v)], [stops[stops.length - 1], d]]) face(out, 'fabric', [add(o, s, -W), add(o, s, W), add(add(o, s, W * 0.55), DOWN, D), add(add(o, s, -W * 0.55), DOWN, D)], dir, TROUGH);
    if (level > 1) {
      const o = stops[stops.length - 1];
      for (const e of [-1.2, 1.2]) rod(out, 'steel', [o[0] + s[0] * e, -1.2, o[2] + s[2] * e], [o[0] + s[0] * e, o[1] - 0.3, o[2] + s[2] * e], 0.25, 0.25, 4, BLUE);
    }
  }
  // The viewing platform on the crown.
  const sides = level === 3 ? 20 : level === 2 ? 14 : 8;
  prism(out, 'steel', circle(CX, CZ, 6.4, sides), 50, 50.55, BLUE, { top: DECK, bottom: true });
  prism(out, 'steel', circle(CX, CZ, 1.2, 6), 48, 50.2, NODE, { top: null });
  if (level < 2) return;
  for (let i = 0; i < 8; i++) {
    const w = (Math.PI * (i + 0.5)) / 4;
    rod(out, 'steel', [CX + 9.5 * Math.cos(w), 47.8, CZ + 9.5 * Math.sin(w)], [CX + 5.6 * Math.cos(w), 50.1, CZ + 5.6 * Math.sin(w)], 0.14, 0.14, 3, NODE);
  }
  if (level < 3) return;
  const rail = circle(CX, CZ, 6.2, sides);
  rail.forEach((p, i) => {
    const q = rail[(i + 1) % sides];
    rod(out, 'steel', [p[0], 51.65, p[1]], [q[0], 51.65, q[1]], 0.06, 0.06, 3, NODE);
    rod(out, 'steel', [p[0], 50.5, p[1]], [p[0], 51.68, p[1]], 0.06, 0.06, 3, NODE);
  });
}

// ------------------------------------------------------------------------------------- round the dome's edge

/** One of the twelve towers of cooling plant: three drums of slats on splayed blue legs. */
function plant(out, [x, z], level) {
  const sides = [6, 8, 14, 28][level];
  const [low, a, b, high] = [4.2, 9.6, 14.9, 20.2];
  const R = 7.15;
  const drum = (r, y0, y1, one, two = one) => {
    const p = circle(x, z, r, sides);
    p.forEach((q, i) => {
      const n = p[(i + 1) % sides];
      face(out, 'steel', [[q[0], y0, q[1]], [n[0], y0, n[1]], [n[0], y1, n[1]], [q[0], y1, q[1]]], [q[0] + n[0] - 2 * x, 0, q[1] + n[1] - 2 * z], i % 2 ? one : two);
    });
  };
  if (level === 0) {
    drum(R, -1.2, high, PLANT);
    face(out, 'steel', circle(x, z, R, sides).map(([u, v]) => [u, high, v]), UP, PLANT);
    return;
  }
  if (level === 1) {
    drum(R, low, a, SLAT);
    drum(R, a, b, BAND);
    drum(R, b, high, SLAT);
    face(out, 'steel', circle(x, z, R, sides).map(([u, v]) => [u, high, v]), UP, PLANT);
    face(out, 'steel', circle(x, z, R, sides).map(([u, v]) => [u, low, v]), DOWN, BLUE);
    prism(out, 'steel', circle(x, z, 4.4, 6), -2.5, low + 0.1, BLUE, { top: null });
    return;
  }
  const two = level === 3 ? SLAT_DARK : SLAT;
  const proud = level === 3 ? 0.14 : 0.2;
  drum(R, low, a, SLAT, two);
  drum(R + proud, a, b, BAND);
  drum(R, b, high, SLAT, two);
  annulus(out, 'steel', x, z, R, R + proud, b, sides, UP, BLUE);
  annulus(out, 'steel', x, z, R, R + proud, a, sides, DOWN, BLUE);
  if (level === 3) {
    // Blue hoops at the head and the foot of the drums.
    for (const y of [low, high - 0.4]) {
      drum(R + 0.1, y, y + 0.4, BLUE);
      annulus(out, 'steel', x, z, R, R + 0.1, y + 0.4, sides, UP, BLUE);
      annulus(out, 'steel', x, z, R, R + 0.1, y, sides, DOWN, BLUE);
    }
  }
  // An open rim over the plant's roof.
  const inner = circle(x, z, R - 0.3, sides);
  annulus(out, 'steel', x, z, R - 0.3, R, high, sides, UP, BLUE);
  inner.forEach((q, i) => {
    const n = inner[(i + 1) % sides];
    face(out, 'steel', [[q[0], 18.4, q[1]], [n[0], 18.4, n[1]], [n[0], high, n[1]], [q[0], high, q[1]]], [2 * x - q[0] - n[0], 0, 2 * z - q[1] - n[1]], SLAT_DARK);
  });
  face(out, 'steel', inner.map(([u, v]) => [u, 18.4, v]), UP, PLANT);
  face(out, 'steel', circle(x, z, R, sides).map(([u, v]) => [u, low, v]), DOWN, BLUE);
  for (const [u, v, r, h] of [[-2.4, -1.5, 1.7, 20.6], [2.3, 1.8, 1.9, 20], [2, -3, 1.1, 20.9]].slice(0, level === 3 ? 3 : 2)) prism(out, 'steel', circle(x + u, z + v, r, level === 3 ? 10 : 6), 18.3, h, COLLAR, { top: PLANT });
  const turn = Math.atan2(z, x);
  for (let i = 0; i < 4; i++) {
    const w = turn + (Math.PI * (i + 0.5)) / 2;
    for (const s of [-1, 1]) rod(out, 'steel', [x + 3.4 * Math.cos(w), -2.5, z + 3.4 * Math.sin(w)], [x + 5.6 * Math.cos(w + s * 0.42), low + 0.1, z + 5.6 * Math.sin(w + s * 0.42)], 0.42, 0.32, level === 3 ? 4 : 3, BLUE);
  }
  prism(out, 'steel', circle(x, z, 1.6, level === 3 ? 10 : 6), -2.5, low + 0.1, COLLAR, { top: null });
}

/** The concrete blocks to which the points of the fabric are tied, and the ring over the main entrance. */
function edgeWorks(out, level) {
  for (let k = 0; k < 12; k++) {
    for (const o of [-3.5, 3.5]) {
      const deg = MAST + 15 + 30 * k + o;
      const [d, s] = [[Math.cos(deg * RAD), Math.sin(deg * RAD)], [-Math.sin(deg * RAD), Math.cos(deg * RAD)]];
      const q = (r, w) => {
        const [x, z] = at(r, deg);
        return [x + s[0] * w, z + s[1] * w];
      };
      if (d) prism(out, 'concrete', [q(172.8, -2.6), q(172.8, 2.6), q(175.6, 1.7), q(175.6, -1.7)], -1.2, level === 3 ? 0.95 : 0.85, BLOCK);
    }
  }
  const deg = MAST + 30,
    [x, z] = at(156.6, deg);
  const s = [-Math.sin(deg * RAD), 0, Math.cos(deg * RAD)];
  const n = level === 3 ? 28 : 16;
  const ring = Array.from({ length: n }, (_, i) => add(add([x, 4.3, z], s, 4.2 * Math.cos((2 * Math.PI * i) / n)), UP, 4.2 * Math.sin((2 * Math.PI * i) / n)));
  ring.forEach((p, i) => rod(out, 'steel', p, ring[(i + 1) % n], 0.3, 0.3, 4, RING));
}

function build(out, level) {
  fabric(out, level);
  opening(out, level);
  if (level > 1) {
    seams(out, level);
    nodes(out, level);
    edgeWorks(out, level);
  }
  for (let k = 0; k < 12; k++) {
    const head = mast(out, k, level);
    if (level > 0) cables(out, k, head, level);
  }
  if (level > 0) walkway(out, level);
  for (const t of TOWERS) plant(out, t, level);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['concrete', 'dark', 'fabric', 'steel'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
