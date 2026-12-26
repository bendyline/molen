/**
 * Stade de Japoma, Douala: a two-tier bowl with running track under a ring of 44 bulging membrane
 * bays. Metres; y 0 is the public esplanade at the middle level, 10.5 m above the pitch; +x east,
 * +z south. The plan follows the mapped roof (outer edge 111 x 141 m, opening 65 x 96 m from the
 * middle). Bay count, heights, lamp groups and the screen were measured in open photographs of the
 * inside; every bay ends in two arched canopies.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  walls: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.8 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  seats: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Seats, track and turf', roughness: 0.88 },
};

const membrane = [rgb('d8cfbd'), rgb('d0c6b2'), rgb('d4cab7')];
const under = [rgb('e8d6ab'), rgb('e0cda1')];
const white = rgb('e6e4dd');
const tubeGrey = rgb('8f867a');
const concrete = rgb('b3aea2');
const pale = rgb('cdc9bf');
const dark = rgb('3d3c39');
const yellow = rgb('d2ab2c');
const red = rgb('c03038');
const green = rgb('4f7a68');
const gold = rgb('d9b23c');
const beige = rgb('d9cba6');
const turf = rgb('4f7a4a');
const grass = rgb('5f9040');
const track = rgb('7d3a33');
const line = rgb('e8e6df');

const BAYS = 44;
const HALF = 23.5; // from the middle curve to the opening
const PITCH = -10.5;
const RIM = 37.7;
const LAST = 46.6;

// the middle curve of the ring, a slightly squared ellipse, measured by length
const curve = (() => {
  const steps = 2200,
    points = [];
  for (let i = 0; i <= steps; i++) {
    const a = (2 * Math.PI * i) / steps,
      c = Math.cos(a),
      s = Math.sin(a);
    const r = Math.pow(Math.pow(Math.abs(c) / 88.2, 2.22) + Math.pow(Math.abs(s) / 118.9, 2.22), -1 / 2.22);
    points.push([r * c, r * s]);
  }
  const length = [0];
  for (let i = 1; i <= steps; i++)
    length.push(length[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { points, length, total: length[steps] };
})();

/** Plan point at bay position t (0 to 44, a rib at every whole number) and d metres outside the opening. */
const planCache = new Map();
function plan(t) {
  const key = Math.round(t * 5000);
  const known = planCache.get(key);
  if (known) return known;
  const want = ((((t + 0.5) / BAYS) % 1) + 1) % 1;
  const goal = want * curve.total;
  let lo = 0,
    hi = curve.length.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (curve.length[mid] <= goal) lo = mid;
    else hi = mid;
  }
  const f = (goal - curve.length[lo]) / (curve.length[hi] - curve.length[lo]);
  const p = curve.points[lo],
    q = curve.points[hi];
  const x = p[0] + (q[0] - p[0]) * f,
    z = p[1] + (q[1] - p[1]) * f;
  // outward direction from the equation of the curve
  const nx = Math.sign(x) * Math.pow(Math.abs(x) / 88.2, 1.22) / 88.2,
    nz = Math.sign(z) * Math.pow(Math.abs(z) / 118.9, 1.22) / 118.9,
    l = Math.hypot(nx, nz);
  const value = [x, z, nx / l, nz / l];
  planCache.set(key, value);
  return value;
}
const at = (t, d, y) => {
  const [x, z, nx, nz] = plan(t);
  return [x + nx * (d - HALF), y, z + nz * (d - HALF)];
};

/** One flat piece whose front is on the side of `look`. */
function face(out, slot, points, look, color) {
  for (let i = 1; i + 1 < points.length; i++) {
    let p = [points[0], points[i], points[i + 1]];
    const u = p[1].map((v, k) => v - p[0][k]),
      w = p[2].map((v, k) => v - p[0][k]);
    const area = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]);
    if (area < 1e-3) continue;
    let n = normalFor(...p);
    if (n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0) {
      p = [p[0], p[2], p[1]];
      n = normalFor(...p);
    }
    const uv = Math.abs(n[1]) > 0.7 ? (q) => [q[0] / 4, q[2] / 4] : Math.abs(n[0]) > Math.abs(n[2]) ? (q) => [q[2] / 4, q[1] / 4] : (q) => [q[0] / 4, q[1] / 4];
    out.addTriangle(slot, 'palette:#ffffff', p, n, p.map(uv), color);
  }
}
const outwardAt = (t, up = 0) => {
  const [, , nx, nz] = plan(t);
  return [nx, up, nz];
};
const inwardAt = (t, up = 0) => {
  const [, , nx, nz] = plan(t);
  return [-nx, up, -nz];
};
/** A square bar without end faces. */
function rod(out, slot, a, b, size, color) {
  const axis = b.map((v, k) => v - a[k]),
    l = Math.hypot(...axis),
    n = axis.map((v) => v / l);
  const help = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let u = [n[1] * help[2] - n[2] * help[1], n[2] * help[0] - n[0] * help[2], n[0] * help[1] - n[1] * help[0]];
  const lu = Math.hypot(...u);
  u = u.map((v) => v / lu);
  const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const h = size / 2;
  for (const [p, q] of [[u, w], [w, u], [u.map((v) => -v), w], [w.map((v) => -v), u]]) {
    const corner = (end, side) => end.map((v, k) => v + p[k] * h + q[k] * h * side);
    face(out, slot, [corner(a, -1), corner(a, 1), corner(b, 1), corner(b, -1)], p, color);
  }
}
/** A ring strip from (d0,y0) to (d1,y1) seen from `side`. */
function strip(out, slot, n, a, b, side, color) {
  for (let i = 0; i < n; i++) {
    const t = (i * BAYS) / n,
      u = ((i + 1) * BAYS) / n;
    face(out, slot, [at(t, ...a), at(u, ...a), at(u, ...b), at(t, ...b)], side((t + u) / 2), color);
  }
}
/** A block between two bay positions, two distances and two heights (top may slope outwards). */
function block(out, slot, [t0, t1], [d0, d1], [y0, y1, y2 = y1], color, bottom = false) {
  const a = [at(t0, d0, y0), at(t1, d0, y0), at(t1, d1, y0), at(t0, d1, y0)],
    b = [at(t0, d0, y1), at(t1, d0, y1), at(t1, d1, y2), at(t0, d1, y2)];
  const mid = (t0 + t1) / 2,
    [nx, , nz] = outwardAt(mid);
  face(out, slot, [a[0], a[1], b[1], b[0]], [-nx, 0, -nz], color);
  face(out, slot, [a[2], a[3], b[3], b[2]], [nx, 0, nz], color);
  face(out, slot, [a[0], a[3], b[3], b[0]], [nz, 0, -nx], color);
  face(out, slot, [a[1], a[2], b[2], b[1]], [-nz, 0, nx], color);
  face(out, slot, b, [0, 1, 0], color);
  if (bottom) face(out, slot, a, [0, -1, 0], color);
}

// outer line of the membrane from the canopies up to the opening: distance, height, bulge of a bay
const skin = [
  [44.9, 5.4, 0.7],
  [45, 11.5, 0.8],
  [44.3, 17.5, 1],
  [42.2, 23.2, 1.1],
  [38.2, 28.2, 1.2],
  [32, 31.9, 1.3],
  [24, 34.6, 1.3],
  [15, 36.4, 1.2],
  [7, 37.3, 1],
  [0.4, RIM, 0.7],
];
const skinRows = [[0, 3, 6, 9], [0, 2, 4, 6, 9], [0, 2, 4, 6, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]];
/** Half width of the slim openings between the bays, as a part of the bay. */
const slit = (d) => (d >= 35 || d <= 1 ? 0.012 : d > 23 ? 0.012 + (0.165 * (35 - d)) / 12 : 0.012 + (0.165 * (d - 1)) / 22);
const archTop = (u) => {
  const v = (u * 2) % 1,
    k = 2 * v - 1;
  return 5.3 + 2.9 * (1 - k * k);
};

function membraneBays(out, detail) {
  const across = [1, 2, 4, 8][detail];
  const rows = skinRows[detail];
  const bays = detail === 0 ? BAYS / 2 : BAYS;
  const wide = BAYS / bays;
  for (let i = 0; i < bays; i++) {
    const point = (r, k, drop) => {
      const [d, y, bulge] = skin[rows[r]];
      const g = detail === 0 || (detail === 1 && d >= 35) ? 0 : slit(d);
      const u = g + (1 - 2 * g) * (k / across);
      const swell = detail === 0 ? bulge * 0.6 : bulge * 4 * u * (1 - u);
      const [d0, y0] = skin[Math.max(0, rows[r] - 1)],
        [d1, y1] = skin[Math.min(skin.length - 1, rows[r] + 1)];
      const l = Math.hypot(d1 - d0, y1 - y0),
        nd = (y1 - y0) / l,
        ny = (d0 - d1) / l;
      const lift = swell - drop;
      const height = r === 0 && detail >= 2 ? archTop(k / across) + 0.05 : y + ny * lift;
      return at((i + u) * wide, d + nd * lift, height);
    };
    for (let r = 0; r + 1 < rows.length; r++)
      for (let k = 0; k < across; k++) {
        const t = (i + (k + 0.5) / across) * wide;
        const steep = rows[r + 1] <= 4;
        const over = [point(r, k, 0), point(r, k + 1, 0), point(r + 1, k + 1, 0), point(r + 1, k, 0)];
        face(out, 'roof', over, outwardAt(t, steep ? 0.4 : 3), membrane[(i * 2 + r) % 3]);
        const below = [point(r, k, 0.35), point(r, k + 1, 0.35), point(r + 1, k + 1, 0.35), point(r + 1, k, 0.35)];
        face(out, 'roof', below, inwardAt(t, steep ? -0.4 : -3), under[(i + r) % 2]);
        // the curved purlins under the roof
        if (detail === 3 && r >= 4) {
          const part = (j, f) => {
            const a = point(r, j, 0.42),
              b = point(r + 1, j, 0.42);
            return a.map((v, m) => v + (b[m] - v) * f);
          };
          face(out, 'frame', [part(k, 0.5), part(k + 1, 0.5), part(k + 1, 0.55), part(k, 0.55)], inwardAt(t, -3), tubeGrey);
        }
      }
  }
}

function ribs(out, detail) {
  if (detail === 0) return;
  const rows = detail === 1 ? [4, 6, 9] : detail === 2 ? [0, 4, 6, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = 0; i < BAYS; i++) {
    const edge = (r, side) => {
      const [d, y] = skin[r];
      return at(i + side * slit(d), d - 0.1, y - 0.15);
    };
    if (detail >= 2)
      for (let k = 0; k + 1 < rows.length; k++) {
        const joined = rows[k + 1] <= 4;
        for (const side of joined ? [0] : [-1, 1]) {
          const size = joined ? 0.42 : 0.3;
          rod(out, 'frame', edge(rows[k], side), edge(rows[k + 1], side), size, rows[k + 1] <= 5 ? white : tubeGrey);
        }
      }
    // the lattice that fills the slim opening
    if (detail >= 2) {
      const steps = detail === 2 ? 4 : 11;
      const y = (d) => {
        for (let r = 5; r + 1 < skin.length; r++)
          if (d <= skin[r][0] && d >= skin[r + 1][0]) return skin[r][1] + ((skin[r + 1][1] - skin[r][1]) * (skin[r][0] - d)) / (skin[r][0] - skin[r + 1][0]);
        return skin[5][1];
      };
      for (let k = 0; k < steps; k++) {
        const d = 7 + (24 * (k + 0.5)) / steps,
          e = d + (k % 2 ? 1.1 : -1.1);
        const half = detail === 2 ? 1.7 : 0.75;
        const strap = [at(i - slit(d), d - half, y(d) - 0.2), at(i - slit(d), d + half, y(d) - 0.2), at(i + slit(e), e + half, y(e) - 0.2), at(i + slit(e), e - half, y(e) - 0.2)];
        face(out, 'frame', strap, [0, 1, 0], white);
        face(out, 'frame', strap, [0, -1, 0], pale);
      }
    }
    // girder under the opening: lower chord from the top of the stand to the rim, and its legs
    const foot = at(i, 32.6, 20.7),
      tip = at(i, 1.2, RIM - 1.7);
    const thick = detail === 1 ? 0.7 : 0.5;
    rod(out, 'frame', foot, tip, thick, tubeGrey);
    if (detail >= 2) {
      rod(out, 'frame', foot, at(i, 40.8, 24.6), 0.45, tubeGrey);
      rod(out, 'frame', at(i, 40.8, 24.6), at(i, 34, 0.1), 0.45, white);
    }
    if (detail === 3)
      for (const [d, e] of [[26, 29.5], [26, 22], [18, 21], [18, 14], [10, 13], [10, 6]])
        for (const side of [-1, 1]) {
          const chord = (v) => 20.7 + ((RIM - 1.7 - 20.7) * (32.6 - v)) / 31.4;
          let r = 5;
          while (r + 2 < skin.length && skin[r + 1][0] > e) r++;
          const top = skin[r][1] + ((skin[r + 1][1] - skin[r][1]) * (skin[r][0] - e)) / (skin[r][0] - skin[r + 1][0]);
          const a = at(i, d, chord(d)),
            b = at(i + side * slit(e), e, top - 0.3);
          const [nx, , nz] = outwardAt(i);
          // thin bars as flat straps, seen from both sides
          const s = [nx * 0.12, 0, nz * 0.12];
          const strap = [a.map((v, k) => v - s[k]), a.map((v, k) => v + s[k]), b.map((v, k) => v + s[k]), b.map((v, k) => v - s[k])];
          const n = normalFor(strap[0], strap[1], strap[2]);
          face(out, 'frame', strap, n, tubeGrey);
          face(out, 'frame', strap, n.map((v) => -v), tubeGrey);
        }
  }
}

function rim(out, detail) {
  const n = [22, 44, 44, 88][detail];
  const top = RIM + 0.25,
    low = RIM - (detail === 0 ? 2 : 0.9);
  strip(out, 'frame', n, [-1, low], [-1, top], inwardAt, pale);
  strip(out, 'frame', n, [-1, top], [0.8, top], () => [0, 1, 0], pale);
  strip(out, 'frame', n, [-1, low], [0.8, low], () => [0, -1, 0], pale);
  if (detail < 2) return;
  strip(out, 'frame', n, [-0.9, top + 1.15], [-0.9, top + 1.3], inwardAt, white);
  strip(out, 'frame', n, [-0.86, top + 1.15], [-0.86, top + 1.3], outwardAt, white);
  for (let i = 0; i < BAYS; i++) {
    // posts of the walkway, and lamps in the groups seen in the photographs
    if (detail === 3) block(out, 'frame', [i - 0.006, i + 0.006], [-0.95, -0.8], [top, top + 1.2], white);
    const m = (i + 0.5 + 0.5) % 22, // from the long axis of the east side
      away = Math.min(Math.abs(m - 11), Math.abs(m - 33), Math.abs(m + 11));
    if (!((away >= 3 && away <= 6.5) || away >= 8)) continue;
    if (detail < 3) continue;
    const lamps = 5;
    for (let k = 0; k < lamps; k++) {
      const u = i + (k + 0.5) / lamps,
        w = 0.036;
      block(out, 'frame', [u - w, u + w], [-1.05, -0.65], [top + 1.45, top + 2.3], k % 2 ? tubeGrey : pale, true);
    }
  }
}

/** The arched canopies, two to a bay, on white columns round the esplanade. */
function canopies(out, detail) {
  const parts = [0, 2, 2, 4][detail];
  if (!parts) {
    strip(out, 'walls', 22, [40, 0], [40, 6], outwardAt, dark);
    return;
  }
  for (let i = 0; i < BAYS * 2; i++) {
    const t0 = i / 2;
    if (detail >= 2) {
      const curveAt = (k, d, lift = 0) => {
        const v = k / parts;
        return at(t0 + v / 2, d, (d > 45 ? 1 : 0.86) * (archTop(v / 2 + (v === 1 ? -1e-9 : 0)) - 5.3) + 5.2 + lift);
      };
      for (let k = 0; k < parts; k++) {
        const t = t0 + (k + 0.5) / parts / 2;
        const sheet = [curveAt(k, LAST), curveAt(k + 1, LAST), curveAt(k + 1, 38.5), curveAt(k, 38.5)];
        face(out, 'roof', sheet, [0, 1, 0], membrane[0]);
        const low = [curveAt(k, LAST, -0.12), curveAt(k + 1, LAST, -0.12), curveAt(k + 1, 38.5, -0.12), curveAt(k, 38.5, -0.12)];
        face(out, 'roof', low, [0, -1, 0], membrane[2]);
        rod(out, 'frame', curveAt(k, LAST), curveAt(k + 1, LAST), 0.3, white);
        if (detail === 3)
          for (const d of [44, 41.4]) {
            const rib = [curveAt(k, d - 0.12, -0.17), curveAt(k + 1, d - 0.12, -0.17), curveAt(k + 1, d + 0.12, -0.17), curveAt(k, d + 0.12, -0.17)];
            face(out, 'frame', rib, [0, -1, 0], tubeGrey);
          }
        if (k === 0 && detail === 3) block(out, 'frame', [t - t, t - t].map((v) => v + t0).map((v, j) => v + (j ? 0.016 : -0.016)), [38.3, 38.8], [0, 5.1], white);
      }
    }
    rod(out, 'frame', at(t0, LAST - 0.35, 0), at(t0, LAST - 0.35, 5.35), detail === 1 ? 0.8 : 0.55, white);
  }
}

const seatMix = {
  low: [red, red, red, beige, beige, red, beige],
  mid: [red, red, red, gold, red, green, red],
  high: [green, green, red, green, gold, green, red],
};
let seed = 1;
const pick = (list) => {
  seed = (seed * 48271) % 2147483647;
  return list[Math.floor((seed / 2147483647) * list.length)];
};
const mixOf = (list) => [0, 1, 2].map((k) => list.reduce((sum, c) => sum + c[k], 0) / list.length);
const blend = (a, b, f) => a.map((v, k) => v + (b[k] - v) * f);

/** Terraces of one tier from (d0,y0) to (d1,y1). */
function tier(out, detail, [d0, y0], [d1, y1], steps, colors) {
  const aisle = 0.035;
  const cells = [[[0, 1]], [[0, 1]], [[0, 0.5 - aisle], [0.5 - aisle, 0.5 + aisle], [0.5 + aisle, 1]], [[0, 0.155], [0.155, 0.31], [0.31, 0.5 - aisle], [0.5 - aisle, 0.5 + aisle], [0.5 + aisle, 0.69], [0.69, 0.845], [0.845, 1]]][detail];
  const bays = detail === 0 ? BAYS / 2 : BAYS;
  const wide = BAYS / bays;
  for (let i = 0; i < bays; i++)
    for (let s = 0; s < steps; s++) {
      const f0 = s / steps,
        f1 = (s + 1) / steps;
      const da = d0 + (d1 - d0) * f0,
        db = d0 + (d1 - d0) * f1,
        ya = y0 + (y1 - y0) * f0,
        yb = y0 + (y1 - y0) * f1;
      for (const [u, v] of cells) {
        const t0 = (i + u) * wide,
          t1 = (i + v) * wide,
          mid = (t0 + t1) / 2;
        const list = colors((f0 + f1) / 2);
        const color = detail < 2 ? mixOf(list) : v - u < 0.1 ? concrete : blend(mixOf(list), pick(list), 0.36);
        if (detail < 2) face(out, 'seats', [at(t0, da, ya), at(t1, da, ya), at(t1, db, yb), at(t0, db, yb)], inwardAt(mid, 1), color);
        else {
          // a seat row: its front, then the level behind it
          const lip = (yb - ya) * 0.72;
          face(out, 'seats', [at(t0, da, ya), at(t1, da, ya), at(t1, da + (db - da) * 0.35, ya + lip), at(t0, da + (db - da) * 0.35, ya + lip)], inwardAt(mid, 1), color);
          face(out, 'seats', [at(t0, da + (db - da) * 0.35, ya + lip), at(t1, da + (db - da) * 0.35, ya + lip), at(t1, db, yb), at(t0, db, yb)], inwardAt(mid, 2), blend(color, concrete, 0.25));
        }
      }
    }
}

function stands(out, detail) {
  const n = [22, 44, 44, 88][detail];
  const lower = [1, 1, 3, 6][detail],
    upper = [1, 2, 4, 9][detail];
  tier(out, detail, [-5, -8.1], [8.6, -1], lower, () => seatMix.low);
  tier(out, detail, [7, 4], [32, 20.8], upper, (f) => (f < 0.45 ? seatMix.mid : seatMix.high));
  strip(out, 'walls', n, [-5, PITCH], [-5, -8.1], inwardAt, pale);
  strip(out, 'walls', n, [8.6, -1], [8.6, 0], inwardAt, concrete);
  strip(out, 'walls', n, [8.6, 0], [LAST, 0], () => [0, 1, 0], concrete);
  strip(out, 'footing', n, [LAST, 0], [LAST, -12.5], outwardAt, concrete);
  strip(out, 'walls', n, [7, 2.6], [7, 4], inwardAt, pale);
  strip(out, 'walls', n, [7, 2.6], [32, 19.4], (t) => outwardAt(t, -1), detail > 1 ? concrete : dark);
  if (detail === 3) strip(out, 'walls', n, [32, 19.4], [33.2, 19.4], () => [0, -1, 0], concrete);
  if (detail === 1) strip(out, 'walls', n, [36, 0], [36, 6.6], outwardAt, dark);
  if (detail < 2) return;
  strip(out, 'walls', n, [33.2, 19.4], [33.2, 21.6], outwardAt, concrete);
  strip(out, 'walls', n, [32, 20.8], [32, 21.6], inwardAt, pale);
  strip(out, 'walls', n, [32, 21.6], [33.2, 21.6], () => [0, 1, 0], pale);
  // rail along the esplanade side of the lower tier
  strip(out, 'frame', n, [8.9, 0.15], [8.9, 1.05], inwardAt, dark);
  strip(out, 'frame', n, [8.95, 0.15], [8.95, 1.05], outwardAt, dark);
  const soffit = (d) => 2.6 + ((d - 7) * 16.8) / 25;
  for (let i = 0; i < BAYS; i++) {
    // yellow pillars under every girder, and the stair to the entrance of the upper tier
    block(out, 'walls', [i - 0.045, i + 0.045], [14, 16.2], [0, soffit(14), soffit(16.2)], yellow);
    block(out, 'walls', [i - 0.045, i + 0.045], [28.6, 31.4], [0, soffit(28.6), soffit(31.4)], yellow);
    if (detail < 3) continue;
    const door = i + 0.5;
    block(out, 'walls', [door - 0.075, door - 0.05], [7.5, 10.6], [4.1, 6.6, 6.9], pale);
    block(out, 'walls', [door + 0.05, door + 0.075], [7.5, 10.6], [4.1, 6.6, 6.9], pale);
    block(out, 'walls', [door - 0.075, door + 0.075], [10.2, 10.6], [6, 6.9], pale);
    face(out, 'walls', [at(door - 0.05, 10.1, 5), at(door + 0.05, 10.1, 5), at(door + 0.05, 10.1, 6.9), at(door - 0.05, 10.1, 6.9)], inwardAt(door), dark);
    // kiosks and stairwells between the pillars; every third bay stays open to the esplanade
    if (i % 3 !== 1) {
      block(out, 'walls', [i + 0.045, i + 0.955], [24.5, 28], [0, 5.6], yellow);
      face(out, 'walls', [at(i + 0.03, 24.3, 0.02), at(i + 0.97, 24.3, 0.02), at(i + 0.97, 24.3, 6), at(i + 0.03, 24.3, 6)], inwardAt(door), dark);
    }
    {
      const wide = 0.07;
      const run = [at(door - wide, 22.4, 0), at(door + wide, 22.4, 0), at(door + wide, 13, 5.2), at(door - wide, 13, 5.2)];
      face(out, 'walls', run, outwardAt(door, 1), yellow);
      face(out, 'walls', run.map(([x, y, z]) => [x, y - 0.35, z]), inwardAt(door, -1), dark);
    }
  }
}

/** Level pieces of the field: closed outlines in plan. */
function level(out, outline, y, color) {
  const index = earcut(outline.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3) face(out, 'seats', index.slice(i, i + 3).map((k) => [outline[k][0], y, outline[k][1]]), [0, 1, 0], color);
}
function field(out, detail) {
  const n = [22, 44, 44, 88][detail];
  const oval = (r) => {
    const points = [];
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * (i + 0.5)) / n;
      points.push([r * Math.cos(a), r * Math.sin(a) + (Math.sin(a) > 0 ? 42.2 : -42.2)]);
    }
    return points;
  };
  const band = (a, b, y, color) => {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      face(out, 'seats', [[a[i][0], y, a[i][1]], [a[j][0], y, a[j][1]], [b[j][0], y, b[j][1]], [b[i][0], y, b[i][1]]], [0, 1, 0], color);
    }
  };
  const inside = oval(36.5),
    outside = oval(46.6);
  // the ground between track and stand: match the two outlines by direction from the middle
  const wall = [];
  for (let i = 0; i < n; i++) wall.push(at((i * BAYS) / n, -5, 0));
  const turn = (p) => Math.atan2(p[1], p[0]);
  const ring = outside.map((p) => {
    let best = 0;
    wall.forEach((q, k) => {
      const gap = (v) => Math.abs(Math.atan2(Math.sin(turn([v[0], v[2]]) - turn(p)), Math.cos(turn([v[0], v[2]]) - turn(p))));
      if (gap(q) < gap(wall[best])) best = k;
    });
    return best;
  });
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const steps = (ring[j] - ring[i] + n) % n;
    let last = wall[ring[i]];
    const A = [outside[i][0], PITCH, outside[i][1]],
      B = [outside[j][0], PITCH, outside[j][1]];
    for (let k = 1; k <= steps; k++) {
      const next = wall[(ring[i] + k) % n];
      face(out, 'seats', [A, [last[0], PITCH, last[2]], [next[0], PITCH, next[2]]], [0, 1, 0], turf);
      last = next;
    }
    face(out, 'seats', [A, [last[0], PITCH, last[2]], B], [0, 1, 0], turf);
  }
  band(outside, inside, PITCH, track);
  const cut = 57;
  const middle = inside.filter(([, z]) => Math.abs(z) < cut);
  const edge = Math.sqrt(36.5 * 36.5 - (cut - 42.2) * (cut - 42.2));
  const order = (list) => list.sort((a, b) => turn(a) - turn(b));
  level(out, order([...middle, [edge, cut], [-edge, cut], [edge, -cut], [-edge, -cut]]), PITCH, grass);
  for (const end of [1, -1]) {
    const cap = inside.filter(([, z]) => z * end > cut).sort((a, b) => b[0] - a[0]);
    level(out, [[edge, cut * end], ...cap, [-edge, cut * end]], PITCH, track);
  }
  if (detail < 2) return;
  const mark = (x0, z0, x1, z1) => face(out, 'seats', [[x0, PITCH + 0.05, z0], [x1, PITCH + 0.05, z0], [x1, PITCH + 0.05, z1], [x0, PITCH + 0.05, z1]], [0, 1, 0], line);
  const w = 0.08;
  for (const x of [-34, 34]) mark(x - w, -52.5, x + w, 52.5);
  for (const z of [-52.5, 0, 52.5]) mark(-34, z - w, 34, z + w);
  for (const end of [-1, 1])
    for (const [half, deep] of [[20.16, 16.5], [9.16, 5.5]]) {
      mark(-half, end * (52.5 - deep) - w, half, end * (52.5 - deep) + w);
      for (const x of [-half, half]) mark(x - w, Math.min(end * 52.5, end * (52.5 - deep)), x + w, Math.max(end * 52.5, end * (52.5 - deep)));
    }
  const round = detail === 3 ? 32 : 16;
  for (let i = 0; i < round; i++) {
    const p = (r, k) => [r * Math.cos((2 * Math.PI * k) / round), PITCH + 0.05, r * Math.sin((2 * Math.PI * k) / round)];
    face(out, 'seats', [p(9.07, i), p(9.07, i + 1), p(9.23, i + 1), p(9.23, i)], [0, 1, 0], line);
  }
  const lanes = detail === 3 ? [36.6, 37.8, 39, 40.2, 41.5, 42.7, 43.9, 45.1, 46.4] : [36.6, 40.2, 43.9];
  for (const r of lanes) band(oval(r + 0.07), oval(r - 0.07), PITCH + 0.05, line);
  // goals and the shelters of the benches in front of the west stand
  for (const end of [-1, 1]) {
    const z = end * 52.6;
    for (const x of [-3.72, 3.72]) rod(out, 'frame', [x, PITCH, z], [x, PITCH + 2.5, z], 0.14, white);
    rod(out, 'frame', [-3.72, PITCH + 2.5, z], [3.72, PITCH + 2.5, z], 0.14, white);
  }
  for (const z of [-13, 13]) {
    const arc = [[-50.4, 0], [-51.9, 0.2], [-52.3, 1.4], [-51.6, 2.3], [-50.2, 2.5]];
    for (let k = 1; k + 1 < arc.length; k++) {
      const [x0, y0] = arc[k],
        [x1, y1] = arc[k + 1];
      const sheet = [[x0, PITCH + y0, z - 6], [x0, PITCH + y0, z + 6], [x1, PITCH + y1, z + 6], [x1, PITCH + y1, z - 6]];
      face(out, 'frame', sheet, [-1, 0.6, 0], tubeGrey);
      face(out, 'frame', sheet, [1, -0.6, 0], dark);
    }
  }
}

function screens(out, detail) {
  if (detail === 0) return;
  // hung under the roof on the long axis
  for (const t of [10.5, 32.5]) {
    block(out, 'frame', [t - 0.44, t + 0.44], [5.2, 6.2], [16.4, 24.2], dark, true);
    if (detail >= 2)
      for (const u of [-0.4, 0.4]) rod(out, 'frame', at(t + u, 5.7, 24.2), at(t + u, 5.7, 37), 0.22, tubeGrey);
  }
}

function build(out, detail) {
  seed = 20210202;
  membraneBays(out, detail);
  ribs(out, detail);
  rim(out, detail);
  canopies(out, detail);
  stands(out, detail);
  field(out, detail);
  screens(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
