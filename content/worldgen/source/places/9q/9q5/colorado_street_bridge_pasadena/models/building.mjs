/**
 * Colorado Street Bridge, Pasadena (Waddell and Harrington with John Drake Mercereau, 1913): 1,467 feet of open-spandrel concrete arches that
 * swing in a curve over the Arroyo Seco. Nine arches of two ribs each stand between tall piers (46, 68, 46 and six times 34 m), three broad
 * arcades climb each hillside, and at every pier the balustrade steps out into a bay with two lamps of five globes.
 *
 * Frame (footprint.json): origin beside the middle of the road, +X east, +Z south. Y = 0 is 221.2 m above the sea. LINE is the middle of the
 * deck in the public lidar survey of 2016: station along the mapped way, x, z, height of the road. Everything is set out by station (`s`), distance
 * across (`b`, positive to the south) and height. The western end takes in the plain span over Linda Vista Avenue, the eastern one the wedge
 * where the street divides, because the World's road is met there. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const RAD = Math.PI / 180;
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A color taken down. */
const dim = (c, f) => c.map((v, i) => (i < 3 ? v * f : v));

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.5 },
};
const WALL = rgb('d8ccb6'),
  RIB = rgb('dfd4bf'),
  PIER = rgb('dbd0bb'),
  INNER = rgb('c6b9a2'),
  SOFFIT = rgb('b5a78f'),
  LEDGE = rgb('d2c5ad'),
  CAP = rgb('e2d6bf'),
  SHADOW = rgb('9d8f79'),
  BASE = rgb('c9bfae'),
  WALK = rgb('cfc6b4'),
  ROAD = rgb('cbc4b5'),
  ASPHALT = rgb('8f8e8b'),
  IRON = rgb('8b9ba3'),
  LAMP = rgb('b9c2c4'),
  GLOBE = rgb('f7f5ec'),
  YELLOW = rgb('d8a43a');

/** Station, x, z, height of the road. */
const LINE = [
  [-10, -244.69, 9.33, 39.59], [0, -235.99, 3.67, 39.5], [10, -227.01, -0.9, 39.45], [20, -217.76, -4.42, 39.41], [30, -208.27, -6.94, 39.44], [40, -198.6, -8.54, 39.55],
  [50, -188.77, -9.34, 39.79], [60, -178.85, -9.5, 40.06], [70, -168.88, -9.2, 40.33], [80, -158.88, -8.61, 40.6], [90, -148.87, -7.89, 40.87], [100, -138.87, -7.15, 41.14],
  [110, -128.88, -6.44, 41.41], [120, -118.89, -5.79, 41.68], [130, -108.91, -5.2, 41.95], [140, -98.93, -4.64, 42.22], [150, -88.96, -4.09, 42.48], [160, -78.99, -3.53, 42.75],
  [170, -69.01, -2.94, 43.02], [180, -59.03, -2.32, 43.29], [190, -49.05, -1.67, 43.56], [200, -39.07, -1.02, 43.83], [210, -29.07, -0.4, 44.1], [220, -19.07, 0.12, 44.37],
  [230, -9.05, 0.48, 44.64], [240, 0.97, 0.6, 44.91], [250, 11, 0.41, 45.18], [260, 21.02, -0.11, 45.45], [270, 31.02, -1, 45.72], [280, 40.98, -2.28, 45.99],
  [290, 50.89, -3.93, 46.26], [300, 60.74, -5.94, 46.53], [310, 70.51, -8.32, 46.79], [320, 80.19, -11.05, 47.06], [330, 89.76, -14.12, 47.33], [340, 99.22, -17.53, 47.6],
  [350, 108.56, -21.28, 47.87], [360, 117.75, -25.35, 48.14], [370, 126.8, -29.75, 48.41], [380, 135.69, -34.46, 48.68], [390, 144.4, -39.49, 48.95], [400, 152.91, -44.83, 49.22],
  [410, 161.21, -50.49, 49.49], [420, 169.28, -56.46, 49.76], [430, 177.1, -62.75, 50.03], [440, 184.66, -69.34, 50.3], [450, 191.97, -76.21, 50.57], [460, 199.04, -83.32, 50.84],
  [470, 205.9, -90.63, 51.11], [480, 212.58, -98.11, 51.36], [490, 219.09, -105.74, 51.6], [500, 227.2, -113, 51.86],
];
export const S0 = -10,
  S1 = 500;
/** x, z, height and the direction across (to the south) at a station. */
export function where(s) {
  const i = Math.min(Math.max(Math.floor((s - S0) / 10), 0), LINE.length - 2),
    t = (s - LINE[i][0]) / 10;
  const P = [i - 1, i, i + 1, i + 2].map((k) => LINE[Math.min(Math.max(k, 0), LINE.length - 1)]);
  const at = (c) => 0.5 * (2 * P[1][c] + (P[2][c] - P[0][c]) * t + (2 * P[0][c] - 5 * P[1][c] + 4 * P[2][c] - P[3][c]) * t * t + (3 * P[1][c] - P[0][c] - 3 * P[2][c] + P[3][c]) * t * t * t);
  const slope = (c) => 0.5 * (P[2][c] - P[0][c] + 2 * (2 * P[0][c] - 5 * P[1][c] + 4 * P[2][c] - P[3][c]) * t + 3 * (3 * P[1][c] - P[0][c] - 3 * P[2][c] + P[3][c]) * t * t);
  const [dx, dz] = [slope(1), slope(2)],
    l = Math.hypot(dx, dz);
  return { x: at(1), z: at(2), y: LINE[i][3] + (LINE[i + 1][3] - LINE[i][3]) * t, d: [dx / l, dz / l], n: [-dz / l, dx / l] };
}
const Y = (s) => where(s).y;
const at = (s, b, y) => {
  const p = where(s);
  return [p.x + p.n[0] * b, y, p.z + p.n[1] * b];
};
const side = (s, dir) => {
  const p = where(s);
  return [p.n[0] * dir, 0, p.n[1] * dir];
};
const along = (s, dir) => {
  const p = where(s);
  return [p.d[0] * dir, 0, p.d[1] * dir];
};
const num = (f) => (typeof f === 'function' ? f : () => f);
/** Stations from a to b, at most `step` apart. */
const steps = (a, b, step) => {
  const n = Math.max(1, Math.ceil((b - a) / step - 0.01));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
/** An upright strip along the stations at `b`, between two heights, looking to the side `dir`. */
function strip(out, slot, ss, low, high, b, dir, color) {
  const [lo, hi, bb] = [num(low), num(high), num(b)];
  for (let i = 1; i < ss.length; i++) {
    const [p, q] = [ss[i - 1], ss[i]];
    const pts = [at(p, bb(p), lo(p)), at(q, bb(q), lo(q)), at(q, bb(q), hi(q)), at(p, bb(p), hi(p))];
    if (hi(p) - lo(p) < 0.01) pts.splice(3, 1);
    else if (hi(q) - lo(q) < 0.01) pts.splice(2, 1);
    if (pts.length > 2) face(out, slot, pts, side((p + q) / 2, dir), color);
  }
}
/** A strip lying along the stations between b0 and b1, looking up or down. */
function lying(out, slot, ss, y, b0, b1, up, color) {
  const [h, a, c] = [num(y), num(b0), num(b1)];
  for (let i = 1; i < ss.length; i++) {
    const [p, q] = [ss[i - 1], ss[i]],
      [A, B, C, D] = [at(p, a(p), h(p)), at(q, a(q), h(q)), at(q, c(q), h(q)), at(p, c(p), h(p))];
    face(out, slot, [A, B, C], [0, up, 0], color);
    face(out, slot, [A, C, D], [0, up, 0], color);
  }
}
/** An upright face across the bridge at a station. */
const wallAcross = (out, slot, s, b0, b1, y0, y1, dir, color) => face(out, slot, [at(s, b0, y0), at(s, b1, y0), at(s, b1, y1), at(s, b0, y1)], along(s, dir), color);
/** A block between two stations; `low` and `high` give height and the reach along and across. */
function block(out, slot, s, b, low, high, color, { top = true, bottom = false, skip = [] } = {}) {
  const ring = ([y, a, c, off = 0]) => [[-a, off - c], [a, off - c], [a, off + c], [-a, off + c]].map(([u, v]) => at(s + u, b + v, y));
  const [A, B] = [ring(low), ring(high)];
  const dirs = [side(s, -1), along(s, 1), side(s, 1), along(s, -1)];
  dirs.forEach((dir, i) => {
    if (!skip.includes(i)) face(out, slot, [A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]], dir, color);
  });
  if (top) face(out, slot, B, UP, color);
  if (bottom) face(out, slot, A, [0, -1, 0], color);
}

/** Lamp bays stand over the piers and at both ends. Pier: station, top of the plinth, foot under the World's ground. */
const PIERS = [
  [63.5, 23.2, 18.5], [109.5, 14.5, 4.5], [178, 13, -3.5], [224.5, 22.5, 9.5], [258.5, 23.6, 11.5], [293, 24.4, 13.5], [327, 25, 16.5], [361, 25.8, 18.5], [395.5, 28.8, 22.5], [430, 36.5, 27.5],
];
const BAYS = [34.5, ...PIERS.map((p) => p[0]), 460];
/** Arch between two piers: panels of the spandrel, height of the springing, depth of the rib at the crown. */
const SPANS = [
  [10, 19, 1.05], [11, 13, 1.25], [10, 19, 1.05], [10, 24.6, 1], [10, 25.4, 1], [10, 26, 1], [10, 26.8, 1], [10, 28.6, 1], [10, 33, 1],
];
const TOP = 0.45,
  OUT = 4.95,
  IN = 3.95,
  EDGE = 6.65,
  HALF = 1.9,
  ENDS = [35.8, 457.8];
const near = (s, c) => Math.min(1, Math.max(0, (2.6 - Math.abs(s - c)) / 0.6));
const bay = (s) => BAYS.reduce((m, c) => Math.max(m, near(s, c)), 0);
/** Reach of the deck's outer edge on the old bridge. */
const reach = (s) => EDGE + 0.95 * bay(s);
/** Half the width of the road past the old bridge, where the street divides. */
const wedge = (s) => 5.3 + (Math.max(0, s - 487) / 13) * 1.1;

function spandrel(out, d, s0, s1, count, spring, depth) {
  const a = s0 + HALF,
    c = s1 - HALF,
    p = (c - a) / count,
    m = (s0 + s1) / 2,
    half = c - m,
    crown = Y(m) - 2.4,
    fall = (crown - depth - spring) / (half * half);
  const over = (s) => crown - 0.76 * fall * (s - m) ** 2,
    under = (s) => crown - depth - fall * (s - m) ** 2;
  const col = p > 5 ? 0.85 : 0.62,
    ribs = steps(a, c, (c - a) / pick(d, 4, 4, 8, 18)),
    top = (s) => Y(s) - TOP;
  const foot = (s) => Math.max(over(s), spring - 1);
  for (const g of [-1, 1]) {
    const [o, i] = [OUT * g, (d > 1 ? IN : OUT) * g];
    const both = (ss, low) => {
      strip(out, 'concrete', ss, low, top, o, g, WALL);
      strip(out, 'concrete', ss, low, top, i, -g, INNER);
    };
    // The open panels beside the piers, with round heads.
    for (const k of range(count)) {
      const open = k < 3 || k >= count - 3;
      if (!open) continue;
      const l = a + k * p + (k === 0 ? 0.25 : col / 2),
        r = a + (k + 1) * p - (k === count - 1 ? 0.25 : col / 2),
        mid = (l + r) / 2,
        w = (r - l) / 2;
      if (d === 0) continue;
      const head = (s) => Y(mid) - 1.65 - w + Math.sqrt(Math.max(0, w * w - (s - mid) ** 2)),
        n = pick(d, 0, 2, 4, 6),
        ss = range(n + 1).map((j) => mid - w * Math.cos((Math.PI * j) / n));
      both(ss, head);
      const lift = Y(mid) - 1.65 - w;
      if (d > 1)
        for (let j = 1; j < ss.length; j++) {
          const [q, u] = [ss[j - 1], ss[j]],
            down = [0, -1, 0];
          face(out, 'concrete', [at(q, o, head(q)), at(u, o, head(u)), at(u, i, head(u)), at(q, i, head(q))], [down[0] + along(mid, 1)[0] * (mid - (q + u) / 2), -1, along(mid, 1)[2] * (mid - (q + u) / 2)], SOFFIT);
        }
      // The sides of the opening below the head.
      if (d > 1) {
        if (k > 0) wallAcross(out, 'concrete', l, i, o, foot(l), lift, 1, INNER);
        if (k < count - 1) wallAcross(out, 'concrete', r, i, o, foot(r), lift, -1, INNER);
      }
      if (d === 3)
        for (const e of [k > 0 ? a + k * p : undefined, k < count - 1 ? a + (k + 1) * p : undefined]) {
          const last = k < 3 ? e === a + (k + 1) * p : e === a + k * p;
          if (e === undefined || !last) continue;
          block(out, 'concrete', e, (o + i) / 2, [lift - 0.42, col / 2 + 0.02, 0.52], [lift - 0.18, col / 2 + 0.11, 0.61], CAP, { top: false, bottom: true });
          block(out, 'concrete', e, (o + i) / 2, [lift - 0.18, col / 2 + 0.11, 0.61], [lift - 0.02, col / 2 + 0.11, 0.61], CAP, { top: true });
        }
    }
    // Columns between them, narrow piers against the big ones, and the closed wall over the crown.
    for (const k of d === 0 ? [1.5, count - 1.5] : [0, 1, 2, count - 2, count - 1, count]) {
      const e = a + k * p,
        ss = k === 0 ? [a, a + 0.25] : k === count ? [c - 0.25, c] : [e - col / 2, e + col / 2];
      if (d === 0) {
        if (k > 0 && k < count) both([e - 0.5, e + 0.5], foot);
        continue;
      }
      both(ss, foot);
    }
    const [l, r] = [a + 3 * p - col / 2, a + (count - 3) * p + col / 2];
    both(steps(l, r, (r - l) / pick(d, 1, 2, 4, 9)), over);
    // The rib.
    const [ro, ri] = [5.05 * g, (d > 0 ? 3.6 : 5.05) * g];
    strip(out, 'concrete', ribs, under, over, ro, g, RIB);
    strip(out, 'concrete', ribs, under, over, ri, -g, INNER);
    for (let j = 1; j < ribs.length; j++) {
      const [q, u] = [ribs[j - 1], ribs[j]],
        lean = m - (q + u) / 2,
        e = along(m, 1);
      if (d > 0) face(out, 'concrete', [at(q, ri, under(q)), at(u, ri, under(u)), at(u, ro, under(u)), at(q, ro, under(q))], [e[0] * lean * fall, -1, e[2] * lean * fall], SOFFIT);
      if (d > 0) face(out, 'concrete', [at(q, ri, over(q)), at(u, ri, over(u)), at(u, ro, over(u)), at(q, ro, over(q))], [-e[0] * lean * fall, 1, -e[2] * lean * fall], RIB);
    }
  }
  if (d < 2) return;
  // Struts from rib to rib, square to the arch.
  for (const k of [1, 2, 3, count - 3, count - 2, count - 1]) {
    const s = a + k * p,
      h = (over(s) + under(s)) / 2,
      slope = -1.76 * fall * (s - m),
      l = Math.hypot(1, slope),
      T = [1 / l, slope / l],
      N = [-slope / l, 1 / l],
      size = p > 5 ? [0.75, 0.42] : [0.6, 0.36];
    if (h < spring + 1) continue;
    const corner = (u, v, b) => at(s + T[0] * u * size[0] + N[0] * v * size[1], b, h + T[1] * u * size[0] + N[1] * v * size[1]);
    for (const [u0, v0, u1, v1] of [[-1, 1, 1, 1], [1, -1, -1, -1], [1, 1, 1, -1], [-1, -1, -1, 1]]) {
      const [nu, nv] = [(u0 + u1) / 2, (v0 + v1) / 2],
        e = along(s, 1),
        w = nu * T[0] + nv * N[0];
      face(out, 'concrete', [corner(u0, v0, -3.6), corner(u1, v1, -3.6), corner(u1, v1, 3.6), corner(u0, v0, 3.6)], [e[0] * w, nu * T[1] + nv * N[1], e[2] * w], nv > 0 ? RIB : INNER);
    }
  }
  floor(out, d, range(count - 1).map((k) => a + (k + 1) * p));
}

/** Beams under the road between the walls, and the brackets that carry the walks. */
function floor(out, d, stations) {
  for (const s of stations) {
    if (d > 2)
      for (const [e, dir] of [[-0.2, -1], [0.2, 1]]) wallAcross(out, 'concrete', s + e, -IN, IN, Y(s) - 1.35, Y(s) - TOP, dir, INNER);
    if (d > 2) lying(out, 'concrete', [s - 0.2, s + 0.2], Y(s) - 1.35, -IN, IN, -1, SOFFIT);
    for (const g of [-1, 1]) bracket(out, d, s, g, 0.19, 6.3, 1.7);
  }
}
/** A bracket with a hollow under-edge: it leaves the wall `drop` under the slab and reaches out to `b`. */
function bracket(out, d, s, g, w, b, drop) {
  const h = Y(s) - TOP,
    n = d > 2 ? 3 : 1,
    foot = 0.22,
    pts = range(n + 1).map((j) => {
      const t = ((Math.PI / 2) * j) / n;
      return [OUT + (b - OUT) * (1 - Math.cos(t)), h - foot - (drop - foot) * (1 - Math.sin(t))];
    });
  for (let j = 1; j < pts.length; j++) {
    const [[b0, y0], [b1, y1]] = [pts[j - 1], pts[j]];
    for (const e of [-1, 1]) face(out, 'concrete', [at(s + e * w, b0 * g, y0), at(s + e * w, b1 * g, y1), at(s + e * w, b1 * g, h), at(s + e * w, b0 * g, h)], along(s, e), WALL);
    const q = side(s, g);
    face(out, 'concrete', [at(s - w, b0 * g, y0), at(s + w, b0 * g, y0), at(s + w, b1 * g, y1), at(s - w, b1 * g, y1)], [q[0] * (y1 - y0), -(b1 - b0), q[2] * (y1 - y0)], INNER);
  }
  if (d > 2) face(out, 'concrete', [at(s - w, b * g, h - foot), at(s + w, b * g, h - foot), at(s + w, b * g, h), at(s - w, b * g, h)], side(s, g), WALL);
}

function pier(out, d, [s, plinth, bottom]) {
  const h = Y(s) - TOP;
  if (d === 0) {
    block(out, 'concrete', s, 0, [bottom, 2.2, 5.3], [h, 1.9, 5.1], PIER, { top: true, bottom: true });
    return;
  }
  for (const g of [-1, 1]) {
    block(out, 'concrete', s, 4.1 * g, [plinth, 2.15, 1.25], [h, HALF, 1.05], PIER, { top: false });
    block(out, 'concrete', s, 4.1 * g, [bottom, 2.75, 1.75], [plinth, 2.6, 1.65], BASE, {});
    if (d > 1) {
      // The shaft's raised middle, ending in the pair of brackets under the bay.
      block(out, 'concrete', s, g * 5.2, [plinth, 1.25, 0.3], [h - 2.6, 1.05, 0.12], RIB, { top: true, skip: [g > 0 ? 0 : 2] });
      for (const e of [-0.8, 0.8]) bracket(out, d, s + e, g, 0.24, 7.1, 2.9);
    }
  }
  if (d < 2) return;
  // Beams and the wall under the road between the two shafts.
  const tall = h - plinth,
    n = tall > 20 ? 3 : tall > 14 ? 2 : 1;
  for (const k of range(n)) {
    const y = plinth + (tall * (k + 0.75)) / (n + 0.75);
    block(out, 'concrete', s, 0, [y - 0.55, 0.7, 3.1], [y + 0.55, 0.7, 3.1], INNER, { bottom: true, skip: [0, 2] });
  }
  for (const e of [-1, 1]) wallAcross(out, 'concrete', s + e * 0.9, -3.1, 3.1, h - 1.6, h, e, INNER);
  lying(out, 'concrete', [s - 0.9, s + 0.9], h - 1.6, -3.1, 3.1, -1, SOFFIT);
}

/** Three broad arcades on a hillside, from station a to b; `feet` are the feet of the two columns and of the wall at each end. */
function arcade(out, d, a, b, feet) {
  const p = (b - a) / 3,
    top = (s) => Y(s) - TOP;
  for (const g of [-1, 1]) {
    const [o, i] = [OUT * g, (d > 1 ? IN : OUT) * g];
    const both = (ss, low) => {
      strip(out, 'concrete', ss, low, top, o, g, WALL);
      strip(out, 'concrete', ss, low, top, i, -g, INNER);
    };
    if (d === 0) both([a, b], (s) => Y(s) - 2.4);
    for (const k of d === 0 ? [] : range(3)) {
      const l = a + k * p + (k === 0 ? 0.3 : 0.55),
        r = a + (k + 1) * p - (k === 2 ? 0.3 : 0.55),
        mid = (l + r) / 2,
        w = (r - l) / 2,
        head = (s) => Y(mid) - 2.1 - w + Math.sqrt(Math.max(0, w * w - (s - mid) ** 2)),
        n = pick(d, 2, 4, 6, 10),
        ss = range(n + 1).map((j) => mid - w * Math.cos((Math.PI * j) / n));
      both(ss, head);
      if (d > 0)
        for (let j = 1; j < ss.length; j++) {
          const [q, u] = [ss[j - 1], ss[j]],
            e = along(mid, 1),
            lean = mid - (q + u) / 2;
          face(out, 'concrete', [at(q, o, head(q)), at(u, o, head(u)), at(u, i, head(u)), at(q, i, head(q))], [e[0] * lean, -1, e[2] * lean], SOFFIT);
        }
    }
    if (d > 0) both([a, a + 0.3], feet[2]);
    if (d > 0) both([b - 0.3, b], feet[3]);
    [1, 2].forEach((k) => {
      const e = a + k * p,
        lift = Y(e) - 2.1 - (d > 0 ? p / 2 - 0.55 : 0);
      if (d > 0) both([e - 0.55, e + 0.55], lift);
      block(out, 'concrete', e, (o + i) / 2, [feet[k - 1], 0.55, 0.5], [lift, 0.55, 0.5], WALL, { top: d === 0, bottom: d === 0 });
      if (d === 3) block(out, 'concrete', e, (o + i) / 2, [lift - 0.35, 0.66, 0.61], [lift - 0.02, 0.7, 0.65], CAP, { bottom: true });
    });
  }
  if (d > 1) floor(out, d, range(5).map((k) => a + ((k + 1) * p) / 2));
}

/** Everything that runs along the old bridge: deck, cornice, balustrade, fence, kerb rail. */
function deck(out, d) {
  const cuts = (a, b, step) => {
    const marks = d > 1 ? BAYS.flatMap((c) => [c - 2.6, c - 2, c + 2, c + 2.6]).filter((s) => s > a && s < b) : [];
    const plain = steps(a, b, step).filter((s, i, all) => i === 0 || i === all.length - 1 || marks.every((m) => Math.abs(m - s) > (d > 2 ? 1.2 : 3.5)));
    return [...plain, ...marks].sort((p, q) => p - q);
  };
  const step = pick(d, 52, 22, 12, 6);
  const old = cuts(ENDS[0] - 4.3, 477, step),
    h = (e) => (s) => Y(s) + e;
  // The road, wider where the street divides at the eastern end, plain and dark west of the old bridge.
  const half = d > 1 ? 4.5 : 6.3;
  const west = steps(S0, old[0], step),
    east = steps(old.at(-1), S1, step);
  lying(out, 'road', west, h(0), -5.3, 5.3, 1, ASPHALT);
  lying(out, 'road', old, h(0), -half, half, 1, ROAD);
  lying(out, 'road', east, h(0), (s) => -wedge(s), wedge, 1, ASPHALT);
  const rim = d > 1 ? reach : () => EDGE;
  if (d < 2) {
    for (const g of [-1, 1]) {
      strip(out, 'concrete', old, h(-TOP), h(1.36), (s) => g * rim(s), g, LEDGE);
      strip(out, 'concrete', old, h(0), h(1.36), g * 6.3, -g, CAP);
      lying(out, 'concrete', old, h(1.36), g * 6.3, (s) => g * rim(s), 1, CAP);
      if (d > 0) lying(out, 'concrete', old, h(-TOP), g * OUT, (s) => g * rim(s), -1, SOFFIT);
    }
    lying(out, 'concrete', old, h(-TOP), d > 0 ? -OUT : -EDGE, d > 0 ? OUT : EDGE, -1, SOFFIT);
    return;
  }
  for (const g of [-1, 1]) {
    const B = (e) => (s) => g * (rim(s) - e);
    // Kerb, walk, plinth, ledge and the moulded edge of the slab.
    strip(out, 'concrete', old, h(0), h(0.12), g * 4.5, -g, LEDGE);
    lying(out, 'concrete', old, h(0.12), g * 4.5, B(0.6), 1, WALK);
    lying(out, 'concrete', old, h(0.6), B(0.3), B(0), 1, CAP);
    if (d === 3) {
      strip(out, 'concrete', old, h(0.12), h(0.6), B(0.6), -g, LEDGE);
      strip(out, 'concrete', old, h(0.2), h(0.6), B(0), g, CAP);
      lying(out, 'concrete', old, h(0.2), B(0.14), B(0), -1, SOFFIT);
      strip(out, 'concrete', old, h(-TOP), h(0.2), B(0.14), g, LEDGE);
      lying(out, 'concrete', old, h(-TOP), g * OUT, B(0.14), -1, SOFFIT);
    } else {
      strip(out, 'concrete', old, h(-TOP), h(0.6), B(0), g, LEDGE);
      lying(out, 'concrete', old, h(-TOP), g * OUT, B(0), -1, SOFFIT);
    }
    // Balustrade: posts and balusters under a cap (one shaded panel at street level).
    if (d === 2) {
      strip(out, 'concrete', old, h(0.6), h(1.14), B(0.3), g, SHADOW);
      strip(out, 'concrete', old, h(1.14), h(1.36), B(0.3), g, CAP);
      strip(out, 'concrete', old, h(0.12), h(1.36), B(0.6), -g, LEDGE);
    } else {
      strip(out, 'concrete', old, h(1.14), h(1.36), B(0.28), g, CAP);
      strip(out, 'concrete', old, h(1.14), h(1.36), B(0.62), -g, CAP);
    }
    lying(out, 'concrete', old, h(1.36), B(0.62), B(0.28), 1, CAP);
    if (d === 3) lying(out, 'concrete', old, h(1.14), B(0.62), B(0.28), -1, SOFFIT);
    for (let j = 1; j < old.length; j++) {
      const [p, q] = [old[j - 1], old[j]],
        r = (s) => g * (rim(s) - 0.45);
      if (d === 3) {
        block(out, 'concrete', p, r(p), [Y(p) + 0.6, 0.2, 0.16], [Y(p) + 1.14, 0.2, 0.16], LEDGE, { top: false });
        const n = q - p < 1 ? 0 : Math.round((q - p - 0.4) / 0.78);
        for (const k of range(n)) {
          const s = p + 0.2 + ((q - p - 0.4) * (k + 0.5)) / n;
          block(out, 'concrete', s, r(s), [Y(s) + 0.6, 0.1, 0.1], [Y(s) + 1.14, 0.1, 0.1], WALL, { top: false });
        }
      }
      // The iron fence of the 1990s on the cap.
      const m = d === 3 ? Math.max(1, Math.round((q - p) / 2)) : 0;
      for (const k of range(m)) {
        const s = p + ((q - p) * k) / m;
        block(out, 'metal', s, r(s), [Y(s) + 1.36, 0.045, 0.045], [Y(s) + 2.42, 0.045, 0.045], IRON, { top: false });
      }
    }
    for (const [y0, y1] of d === 3 ? [[1.5, 1.56], [2.18, 2.25]] : [[1.4, 2.2]].slice(1)) {
      strip(out, 'metal', old, h(y0), h(y1), B(0.42), g, IRON);
      strip(out, 'metal', old, h(y0), h(y1), B(0.48), -g, IRON);
      if (d === 3 && y1 > 2) lying(out, 'metal', old, h(y1), B(0.48), B(0.42), 1, IRON);
    }
    // The steel rail along the kerb.
    if (d === 3) {
      strip(out, 'metal', old, h(0.5), h(0.8), g * 4.62, -g, IRON);
      strip(out, 'metal', old, h(0.5), h(0.8), g * 4.76, g, IRON);
      lying(out, 'metal', old, h(0.8), g * 4.62, g * 4.76, 1, IRON);
      for (const s of steps(ENDS[0], 474, 6)) block(out, 'metal', s, g * 4.8, [Y(s) + 0.12, 0.07, 0.07], [Y(s) + 0.72, 0.07, 0.07], IRON, { top: false, skip: [g > 0 ? 0 : 2] });
    }
  }
  lying(out, 'concrete', [ENDS[0], ...old.filter((s) => s > ENDS[0] + 0.1 && s < ENDS[1] - 0.1), ENDS[1]], h(-TOP - 0.02), -IN, IN, -1, SOFFIT);
  // Ends of the balustrade.
  for (const [s, e] of [[old[0], -1], [477, 1]]) for (const g of [-1, 1]) {
    wallAcross(out, 'concrete', s, g * (rim(s) - 0.62), g * (rim(s) - 0.28), Y(s) + 0.12, Y(s) + 1.36, e, CAP);
    wallAcross(out, 'concrete', s, g * 4.5, g * rim(s), Y(s) - TOP, Y(s) + 0.12, e, LEDGE);
  }
  for (const ss of [west, old, east.slice(0, 2)]) for (const g of [-0.13, 0.13]) lying(out, 'paint', ss, h(0.05), g - 0.06, g + 0.06, 1, YELLOW);
}

/** Two lamps of five globes on pedestals at the ends of every bay. */
function lamps(out, d) {
  const globe = (s, b, y, r) => {
    const n = d > 2 ? (r > 0.3 ? 7 : 5) : 3,
      rows = d < 3 ? [0] : r > 0.3 ? [-0.85, 0, 0.85] : [-0.6, 0.6],
      ring = (v) => range(n).map((k) => at(s + r * Math.sqrt(1 - v * v) * Math.cos((2 * Math.PI * k) / n), b + r * Math.sqrt(1 - v * v) * Math.sin((2 * Math.PI * k) / n), y + v * r));
    const e = at(s, b, y),
      rings = rows.map(ring);
    const dir = (pts) => [0, 1, 2].map((c) => pts.reduce((t, p) => t + p[c], 0) / pts.length - e[c]);
    for (let j = 1; j < rings.length; j++)
      for (const k of range(n)) {
        const pts = [rings[j - 1][k], rings[j - 1][(k + 1) % n], rings[j][(k + 1) % n], rings[j][k]];
        face(out, 'paint', pts, dir(pts), GLOBE);
      }
    if (d > 2) {
      face(out, 'paint', rings[0], [0, -1, 0], GLOBE);
      face(out, 'paint', rings.at(-1), UP, GLOBE);
    } else
      for (const v of [-1, 1])
        for (const k of range(n)) {
          const pts = [rings[0][k], rings[0][(k + 1) % n], at(s, b, y + v * r)];
          face(out, 'paint', pts, dir(pts), GLOBE);
        }
  };
  for (const c of BAYS)
    for (const g of [-1, 1])
      for (const e of [-1.8, 1.8]) {
        const s = c + e,
          b = g * 6.3,
          y = Y(s);
        block(out, 'concrete', s, b, [y + 0.12, 0.42, 0.42], [y + 1.72, 0.38, 0.38], LEDGE, { top: d < 3 });
        if (d > 2) block(out, 'concrete', s, b, [y + 1.72, 0.48, 0.48], [y + 1.9, 0.44, 0.44], CAP, { bottom: true });
        block(out, 'metal', s, b, [y + (d > 2 ? 1.9 : 1.72), 0.15, 0.15], [y + 4.16, 0.09, 0.09], LAMP, { top: false });
        globe(s, b, y + 4.45, 0.34);
        if (d > 2) {
          for (const [u, v] of [[0.62, 0], [-0.62, 0], [0, 0.62], [0, -0.62]]) globe(s + u, b + v, y + 3.86, 0.24);
          block(out, 'metal', s, b, [y + 3.5, 0.68, 0.04], [y + 3.58, 0.68, 0.04], LAMP, { bottom: true });
          block(out, 'metal', s, b, [y + 3.5, 0.04, 0.68], [y + 3.58, 0.04, 0.68], LAMP, { bottom: true });
        } else {
          globe(s, b, y + 3.7, 0.62);
        }
      }
}

/** The solid ends: the plain span over Linda Vista Avenue, the banks behind the arcades, the wedge at the eastern end. */
function ends(out, d) {
  const step = pick(d, 40, 14, 8, 6);
  const solid = (a, b, reachAt, low, faces) => {
    for (const g of [-1, 1]) {
      const B = (s) => g * reachAt(s);
      strip(out, 'concrete', steps(a, b, step), low, Y, B, g, BASE);
    }
    for (const [s, e] of faces) {
      const drop = s === S0 || s === S1 ? 0 : s < 30 ? 1 : TOP;
      wallAcross(out, 'concrete', s, -reachAt(s), reachAt(s), num(low)(s), Y(s) - drop, e, INNER);
    }
  };
  solid(S0, 3, () => 5.3, (s) => 34 - ((s - S0) * 2.5) / 13, [[S0, -1], [3, 1]]);
  solid(22, ENDS[0], (s) => (s > 31.5 ? OUT + 0.35 : 5.3), (s) => 28.5 - ((s - 22) * 3) / 13.8, [[22, -1], [ENDS[0], 1]]);
  solid(ENDS[1], 477, () => OUT + 0.35, (s) => 37 + ((s - ENDS[1]) * 6.5) / 19.2, [[ENDS[1], -1]]);
  solid(477, S1, wedge, (s) => 43.5 + ((s - 477) * 4.5) / 23, [[S1, 1]]);
  // The span over Linda Vista Avenue and low walls beside the road.
  const span = steps(3, 22, step);
  lying(out, 'concrete', span, (s) => Y(s) - 1, -5.3, 5.3, -1, SOFFIT);
  for (const g of [-1, 1]) {
    strip(out, 'concrete', span, (s) => Y(s) - 1, (s) => Y(s) + (d > 1 ? -0.3 : 0), g * 5.3, g, WALL);
    if (d < 2) continue;
    for (const ss of [steps(S0 + 8, ENDS[0] - 4.3, step), steps(477, 490, step)]) {
      strip(out, 'concrete', ss, (s) => Y(s) - 0.3, (s) => Y(s) + 0.85, (s) => g * (wedge(s) + 0.12), g, LEDGE);
      strip(out, 'concrete', ss, (s) => Y(s), (s) => Y(s) + 0.85, (s) => g * (wedge(s) - 0.15), -g, LEDGE);
      lying(out, 'concrete', ss, (s) => Y(s) + 0.85, (s) => g * (wedge(s) - 0.15), (s) => g * (wedge(s) + 0.12), 1, CAP);
      lying(out, 'concrete', ss, (s) => Y(s) - 0.3, (s) => g * wedge(s), (s) => g * (wedge(s) + 0.12), -1, SOFFIT);
      for (const [s, e] of [[ss[0], -1], [ss.at(-1), 1]]) wallAcross(out, 'concrete', s, g * (wedge(s) - 0.15), g * (wedge(s) + 0.12), Y(s) - 0.3, Y(s) + 0.85, e, LEDGE);
    }
  }
}

function build(out, d) {
  deck(out, d);
  ends(out, d);
  PIERS.forEach((p) => {
    pier(out, d, p);
  });
  SPANS.forEach(([count, spring, depth], i) => {
    spandrel(out, d, PIERS[i][0], PIERS[i + 1][0], count, spring, depth);
  });
  arcade(out, d, ENDS[0], PIERS[0][0] - HALF, [22.5, 20.5, 25.5, 18.5]);
  arcade(out, d, PIERS.at(-1)[0] + HALF, ENDS[1], [30.5, 33, 27.5, 37]);
  if (d > 1) lamps(out, d);
}
const OVER = ['paint', 'metal', 'road', 'concrete'];
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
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
