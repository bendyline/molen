/**
 * The Great Buddha of Kamakura as a carved solid. The figure is written down as signed distances
 * (a bell of robe over torso and arms, the lap, the forearms and hands, the bowed head) with its
 * drapery as shallow ridges along the lines the folds take in the photographs. A surface-nets
 * pass turns it into quads that sit on the surface, at a cell size chosen per detail level; the
 * hair is a cap carrying its rows of snail curls one by one.
 *
 * Statue frame: the origin is the middle of the pedestal's top, +Y up, +Z the way he looks. Published sizes it is
 * held to: 11.31 m high, 9.10 m from knee to knee, face 2.35 m, eye 1.00 m, mouth 0.82 m, ear
 * 1.90 m, curls 0.18 m high and 0.24 m across, the dot on the forehead 0.18 m.
 *
 * Everything is mirrored about x = 0. Only plain arithmetic and square roots are used in the
 * distances, so the mesh is the same on every machine. Used by building.mjs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const REF = 'palette:#ffffff';
const UV = [
  [0, 0],
  [1, 0],
  [1, 1],
];
const { abs, max, min, sqrt, floor } = Math;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const ease = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const len = (x, y, z = 0) => sqrt(x * x + y * y + z * z);
/** Smooth union and smooth subtraction of distances. */
const join = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
const carve = (a, b, k) => -join(-a, b, k);

function ellipsoid(x, y, z, a, b, c) {
  const k = len(x / a, y / b, z / c);
  if (k < 1e-6) return -min(a, b, c);
  return (k * (k - 1)) / len(x / (a * a), y / (b * b), z / (c * c));
}
/** A rod from p to q whose radius runs from r to s. */
function rod(x, y, z, p, q, r, s = r) {
  const dx = q[0] - p[0],
    dy = q[1] - p[1],
    dz = q[2] - p[2];
  const t = clamp(((x - p[0]) * dx + (y - p[1]) * dy + (z - p[2]) * dz) / (dx * dx + dy * dy + dz * dz));
  return len(x - p[0] - dx * t, y - p[1] - dy * t, z - p[2] - dz * t) - mix(r, s, t);
}
/** Distance along a table of rows [y, …values], linear between rows. */
function row(table, y) {
  let i = 0;
  while (i < table.length - 2 && y > table[i + 1][0]) i++;
  const a = table[i],
    b = table[i + 1],
    t = clamp((y - a[0]) / (b[0] - a[0]));
  return a.slice(1).map((v, k) => mix(v, b[k + 1], t * t * (3 - 2 * t) * 0.35 + t * 0.65));
}
/** A rounded plan (exponent 2.5) of half-width a and depth from `back` to `front`. */
function plan(x, z, a, back, front) {
  const c = (back + front) / 2,
    b = (front - back) / 2;
  const u = abs(x) / a,
    v = abs(z - c) / b;
  const q25 = u * u * sqrt(u) + v * v * sqrt(v);
  if (q25 < 1e-6) return -min(a, b);
  // The 2.5th root, by Newton from the square root.
  let q = sqrt(q25);
  for (let i = 0; i < 4; i++) q -= (q * q * sqrt(q) - q25) / (2.5 * q * sqrt(q));
  const s = 1 / (q * sqrt(q));
  return (q - 1) / len(((u * sqrt(u)) / a) * s, ((v * sqrt(v)) / b) * s);
}
// ------------------------------------------------------------------------------------- the body

// y, half-width, back, front of the torso under its robe.
const TORSO = [
  [-0.4, 3.9, -3.85, 1.5],
  [0.8, 3.7, -3.76, 1.2],
  [2, 3.2, -3.74, 0.98],
  [3.2, 2.85, -3.76, 0.86],
  [4.4, 2.8, -3.78, 0.74],
  [5.5, 2.85, -3.72, 0.5],
  [6.3, 2.85, -3.56, 0.2],
  [6.9, 2.62, -3.36, -0.1],
  [7.4, 2.25, -3.18, -0.42],
  [7.85, 1.9, -3.02, -0.8],
  [8.25, 1.5, -2.86, -1.15],
  [8.6, 1.05, -2.68, -1.5],
  [8.85, 0.4, -2.45, -1.8],
];
/** How far (x, y) lies outside the open front of the robe; negative on the bare chest. */
function neckline(x, y) {
  if (y > 4.3) return abs(x) - 1.12 - 0.1 * ease(4.3, 6, y);
  return (len(x / 1.12, (y - 4.3) / 1.28) - 1) * 1.12;
}

/** The figure below the head with its robe drawn smooth; the folds are laid on by `drapery`. */
function body(x0, y, z) {
  const x = abs(x0);
  const [a, back, front] = row(TORSO, y);
  let d = max(plan(x, z, a, back, front), y - 8.8);
  const n = neckline(x0, y);
  if (z > (back + front) / 2) {
    d += 0.15 * (1 - ease(-0.16, 0.06, n));
    if (n < 0.2 && y > 2.6 && y < 6.6) {
      // A broad soft chest over the belly, one roll of flesh above the robe.
      const chest = ellipsoid(x - 0.55, y - 4.85, z - front + 0.52, 0.92, 0.95, 0.47);
      const belly = ellipsoid(x, y - 3.55, z - front + 0.72, 1.3, 0.95, 0.66);
      d = join(d, max(min(chest, belly), n - 0.02), 0.07);
      d = join(d, max(ellipsoid(x, y - 2.98, z - front + 0.52, 0.9, 0.2, 0.44), n), 0.04);
    }
  }
  // Upper arm in its sleeve, a deep flattened trunk; one mantle over shoulders and back, a crease in front.
  const px = x - 2.72,
    pz = (z + 2.12) / 1.32;
  const arm = rod(px, y, pz, [-0.2, 6.1, -0.04], [0.12, 1.7, 0.02], 1.14, 1.15);
  const mantle = max(ease(4.8, 6.8, y), ease(1.9, 2.9, -z));
  d = join(d, arm * 0.9, mix(0.14, 1.5, mantle));
  // The robe spreads behind and beside him to the stone.
  const foot = plan(x, z, mix(4.15, 3.7, ease(-0.2, 1.8, y)), mix(-4, -3.72, ease(-0.2, 1.4, y)), 0.6);
  d = join(d, foot + 0.35 * ease(1.2, 3.4, y) + max(0, y - 3.4), 0.3);
  // Lap: a broad cushion of crossed legs, the knees fuller than the middle.
  const lapX = x / 4.52,
    lapZ = abs(z - 0.6) / 3.5,
    lapY = abs(y - 0.35) / (1.46 + 0.16 * ease(1.2, 2.8, x) * (1 - ease(3.4, 4.4, x)));
  const lp = lapX * lapX * sqrt(lapX) + lapZ * lapZ * sqrt(lapZ);
  let q = sqrt(lp + 1e-9);
  for (let i = 0; i < 3; i++) q -= (q * q * sqrt(q) - lp) / (2.5 * q * sqrt(q));
  let lap = (sqrt(sqrt(q * q * q * q * 0.86 + 0.14 * q * q + lapY * lapY * lapY * lapY)) - 1) * 1.55;
  // The cloth sinks a little between the shins.
  if (z > 1) lap += 0.16 * (1 - ease(1.3, 2.1, x)) * ease(1.8, 2.8, z) * ease(0, 0.5, y);
  d = join(d, lap, 0.2);
  // Forearms in their sleeves, and the sleeve mouths over the wrists.
  d = join(d, rod(x, y, z, [2.86, 2.3, -0.7], [1.7, 1.98, 1.7], 0.8, 0.47), 0.5);
  d = join(d, rod(x, y, z, [2.0, 1.74, 1.45], [1.34, 1.74, 2.02], 0.42, 0.42), 0.14);
  // The neck, hidden behind by the mantle.
  if (y > 6 && y < 9) d = join(d, rod(x, y, z, [0, 6.2, -1.5], [0, 8.6, -1.32], 1.02, 0.93), 0.12);
  return d;
}

// ------------------------------------------------------------------------------------- the drapery

const slope = (f, p, e) => {
  const g = gradient(f, ...p, e),
    l = len(...g) || 1;
  return g.map((v) => v / l);
};
/** Bring a point near the robe onto it. */
function settle(p) {
  let q = p;
  for (let i = 0; i < 9; i++) {
    const d = body(...q);
    if (abs(d) < 0.002) break;
    const g = slope(body, q, 0.03);
    q = q.map((v, x) => v - g[x] * d * 0.9);
  }
  return q;
}
const steps = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/** Every fold: { path(t) near the robe, width, height, both: drawn on each side, taper }. */
const FOLDS = [];
{
  const add = (path, width, height, rank, both = true, n = 18) => FOLDS.push({ path, width, height, rank, both, n });
  // Round the open front, from one shoulder under the chest to the other.
  for (let k = 0; k < 7; k++) {
    const s = 0.03 + k * 0.205,
      top = [7.5, 7.35, 7.2, 7, 6.7, 6.4, 6][k];
    add(
      (t) => {
        const e = abs(2 * t - 1),
          side = t < 0.5 ? -1 : 1;
        const straight = 0.42;
        if (e > straight) {
          const y = mix(4.3, top, (e - straight) / (1 - straight));
          return [side * (1.12 + 0.1 * ease(4.3, 6, y) + s * mix(1, 0.8, ease(5, 7, y))), y, row(TORSO, y)[2] + 0.1];
        }
        const a = (e / straight) * (Math.PI / 2);
        return [side * (1.12 + s) * Math.sin(a), 4.3 - (1.28 + s * 0.98) * Math.cos(a), 1.2];
      },
      k ? 0.12 : 0.1,
      k ? 0.07 : 0.1,
      k % 2,
      false,
      30,
    );
  }
  // Down the sleeve, then forward into the crook of the arm.
  [28, 52, 76, 100, 124].forEach((deg, k) => {
    const turn = (deg * Math.PI) / 180;
    add(
      (t) => {
        const a = t < 0.45 ? turn : turn * (1 - ((t - 0.45) / 0.55) * ((t - 0.45) / 0.55) * 0.9);
        const y = t < 0.45 ? mix(6.1 - 0.12 * k, 4.6 - 0.1 * k, t / 0.45) : 4.6 - 0.1 * k - (0.75 + 0.3 * k) * Math.sin(((t - 0.45) / 0.55) * 1.7);
        return [2.75 + 1.2 * Math.sin(a), y, -2.1 + 1.55 * Math.cos(a)];
      },
      0.2,
      0.1,
      k % 2,
    );
  });
  // Slack sleeve and robe hanging in bows beside him.
  for (let k = 0; k < 6; k++)
    add(
      (t) => [4.2, mix(3.3 - 0.45 * k, 2.35 - 0.36 * k, t) - (0.55 - 0.03 * k) * 4 * t * (1 - t) * 0.8, mix(-3.1 - 0.02 * k, 0.15 + 0.12 * k, t)],
      0.19,
      0.12 - 0.006 * k,
      k % 2,
    );
  // Along the forearm.
  for (let k = 0; k < 3; k++)
    add((t) => [mix(2.6 + 0.3 * k, 1.5 + 0.1 * k, t), mix(3.25 - 0.16 * k, 2.5 - 0.1 * k, t) - 0.25 * t * (1 - t), mix(0.1 + 0.25 * k, 1.75 + 0.12 * k, t)], 0.13, 0.06, 1, true, 10);
  // Bows between the shins.
  for (let k = 0; k < 6; k++)
    add((t) => { const x = 1.62 * (2 * t - 1); return [x, 0.08 + 0.235 * k + 0.17 * x * x, 3.8]; }, 0.13, 0.09, k % 2, false, 16);
  // Over the shins, from the outside of the knee down to the middle.
  for (let k = 0; k < 5; k++)
    add((t) => { const X = 4.25 - 0.36 * k; return [mix(1.95, X, t), 0.06 + 0.12 * k + (1.02 - 0.04 * k) * t * t, mix(4.1, 3.1 + 0.16 * k, t * t)]; }, 0.15, 0.08, k % 2);
  // The hems falling over the shins, and the bands across the thighs.
  add((t) => [mix(2.2, 1.55, t) - 0.18 * 4 * t * (1 - t), mix(1.75, 0, t), mix(2.7, 3.9, Math.sqrt(t))], 0.11, 0.1, 0);
  add((t) => [mix(1.75, 1.2, t) - 0.1 * 4 * t * (1 - t), mix(1.55, 0, t), mix(3, 3.9, Math.sqrt(t))], 0.09, 0.08, 1);
  for (const [z, w] of [[1.75, 0.12], [1.05, 0.12]])
    add((t) => [mix(2.4, 4.75, t), 0.02 + 2.1 * (1 - t * t), z - 0.1 - 0.9 * t * t + 0.5 * t], w, 0.075, 0);
  // Behind: two long lines from the shoulders, the mantle's edge.
  add((t) => [mix(2.35, 2.75, t), mix(6.6, 0, t), -3.9], 0.1, 0.06, 0);
  add((t) => [mix(1.95, 2.3, t), mix(6.9, 0, t), -3.9], 0.08, 0.05, 1);
}

/** The folds as tapering ridges sunk into the robe. */
function drapery(detail, push) {
  const across = detail === 3 ? [-1, -0.5, 0, 0.5, 1] : [-1, 0, 1];
  for (const { path, width, height, rank, both, n } of FOLDS) {
    if (detail < 2 && rank) continue;
    const m = Math.max(4, Math.round(n * [0, 0.35, 0.55, 1][detail]));
    const w = width * [0, 1.9, 1.5, 1][detail] * 1.15;
    for (const side of both ? [1, -1] : [1]) {
      const line = steps(m, (t) => settle(path(t))).map(([x, y, z]) => [x * side, y, z]);
      const rows = line.map((p, i) => {
        const up = slope(body, p, 0.04);
        const a = line[max(0, i - 1)],
          b = line[min(m, i + 1)];
        const t = b.map((v, x) => v - a[x]);
        let c = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]];
        const l = len(...c) || 1;
        c = c.map((v) => v / l);
        const end = clamp(min(i, m - i) / (m * 0.18), 0.12, 1);
        return across.map((k) => {
          const h = height * (k * k > 0.9 ? -0.45 : k ? 0.62 : 1) * (k * k > 0.9 ? 1 : end) - (end < 0.2 ? 0.02 : 0);
          return p.map((v, x) => Math.fround(v + c[x] * k * w * mix(0.55, 1, end) + up[x] * h));
        });
      });
      for (let i = 0; i < m; i++)
        for (let k = 0; k + 1 < across.length; k++) {
          const [a, b, c, d] = [rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k]];
          const lit = detail === 3 ? (k === 1 || k === 2 ? 1 : 0) : 0.6;
          push(a, b, d, lit);
          push(b, c, d, lit);
        }
    }
  }
}

/** The hands in the lap: palms up, thumbs meeting the raised index fingers in two loops. */
function hands(x0, y, z) {
  const x = abs(x0);
  let d = ellipsoid(x - 0.72, y - 1.66, z - 2.14, 0.84, 0.3, 0.62);
  d = join(d, rod(x, y, z, [1.45, 1.76, 1.75], [0.95, 1.74, 2.1], 0.33, 0.26), 0.12);
  // Fingers laid across each other: rolls along x.
  for (const [h, f, r] of [
    [1.5, 2.6, 0.13],
    [1.72, 2.68, 0.13],
  ])
    d = join(d, rod(x, y, z, [0.95, h, f - 0.12], [0, h - 0.02, f], r), 0.05);
  // Index fingers up, thumbs over them.
  d = join(d, rod(x, y, z, [0.13, 1.7, 2.7], [0.12, 2.1, 2.58], 0.105), 0.03);
  d = join(d, rod(x, y, z, [0.12, 2.12, 2.56], [0.62, 2.12, 2.42], 0.11), 0.03);
  return join(d, rod(x, y, z, [0.62, 2.12, 2.42], [1.12, 1.92, 2.05], 0.12, 0.17), 0.05);
}

// ------------------------------------------------------------------------------------- the head

const HEAD = [9.24, -0.35]; // y, z of the head's own origin, between the eyes and inside
const COS = 0.9511,
  SIN = 0.309; // bowed 18 degrees
/** Statue to head coordinates: v up the face, w out of it. */
const toHead = (y, z) => {
  const a = y - HEAD[0],
    b = z - HEAD[1];
  return [a * COS + b * SIN, b * COS - a * SIN];
};
const fromHead = ([u, v, w]) => [u, HEAD[0] + v * COS - w * SIN, HEAD[1] + v * SIN + w * COS];

const RIM = [
  [0.28, -0.42],
  [0.42, -0.62],
  [0.4, -0.88],
  [0.12, -1],
  [-0.4, -0.84],
  [-0.95, -0.56],
  [-1.3, -0.34],
  [-1.42, -0.17],
  [-1.28, -0.03],
  [-1.02, -0.1],
  [-0.78, -0.22],
];
const browLine = (u) => 0.36 - 0.62 * (u - 0.62) * (u - 0.62) - 0.35 * max(0, u - 0.9);

function face(u0, v, w, fine) {
  const u = abs(u0);
  let d = ellipsoid(u, v - 0.35, w + 0.2, 1.36, 1.5, 1.52);
  d = join(d, ellipsoid(u, v + 0.6, w - 0.1, 1.24, 1, 1.18), 0.5);
  d = join(d, ellipsoid(u - 0.56, v + 0.6, w - 0.6, 0.68, 0.7, 0.56), 0.3); // cheeks
  d = join(d, ellipsoid(u, v + 1.24, w - 0.82, 0.42, 0.3, 0.34), 0.2); // chin
  // Eye sockets under a sharp brow, filled again by the lowered lids.
  if (w > 0) {
    const under = browLine(u) - v; // positive below the brow
    if (u > 0.1 && u < 1.25) d += 0.085 * ease(-0.03, 0.05, under) * (1 - ease(0.15, 0.55, under)) * ease(0.1, 0.24, u) * (1 - ease(0.95, 1.2, u));
    d = join(d, ellipsoid(u - 0.62, v - 0.07, w - 0.93, 0.56, 0.22, 0.29), 0.09);
    // Nose.
    d = join(d, rod(u, v, w, [0, 0.3, 1.24], [0, -0.44, 1.5], 0.09, 0.17), 0.12);
    d = join(d, rod(u, v, w, [0.12, -0.5, 1.42], [0.2, -0.52, 1.34], 0.15, 0.13), 0.06);
    // Lips with a dip beneath, and the groove above.
    d = carve(d, ellipsoid(u, v + 1.17, w - 1.33, 0.3, 0.07, 0.1), 0.08);
    d = join(d, rod(u, v, w, [0.1, -0.83, 1.27], [0.36, -0.93, 1.13], 0.09, 0.045), 0.03);
    d = join(d, rod(u, v, w, [0, -1.02, 1.2], [0.24, -0.98, 1.15], 0.09, 0.05), 0.03);
  }
  // Ears: a thin shell, its rim and the long pierced lobe.
  if (u > 1) {
    let ear = ellipsoid(u - 1.33, v - 0.02, w + 0.68, 0.09, 0.42, 0.3);
    ear = min(ear, ellipsoid(u - 1.32, v + 0.55, w + 0.52, 0.08, 0.5, 0.2));
    for (let i = 0; i + 1 < RIM.length; i++)
      ear = min(
        ear,
        rod(u, v, w, [1.4, RIM[i][0], RIM[i][1]], [1.4, RIM[i + 1][0], RIM[i + 1][1]], fine ? 0.085 : 0.12),
      );
    d = join(d, ear, 0.05);
  }
  return d;
}

/** Where the hair grows, as a height over its lower edge. */
function hairEdge(u0, v, w) {
  const u = abs(u0);
  if (w > 0.75) return v - 0.84 + 0.1 * u;
  if (w > -0.15) return v - mix(0.24, 0.76, ease(0, 0.8, w));
  return v + mix(1, -0.5, ease(-1.12, -0.98, w));
}
const HAIR = [0.33, -0.28, 1.48, 1.53, 1.72]; // centre v, w; radii u, v, w
function hair(u, v, w) {
  const d = ellipsoid(u, v - HAIR[0], w - HAIR[1], HAIR[2], HAIR[3], HAIR[4]);
  return -join(-d, hairEdge(u, v, w) + 0.02, 0.1);
}

// ------------------------------------------------------------------------------------- the net

const gradient = (f, x, y, z, e) => {
  const g = [
    f(x + e, y, z) - f(x - e, y, z),
    f(x, y + e, z) - f(x, y - e, z),
    f(x, y, z + e) - f(x, y, z - e),
  ];
  return g.map((v) => v / (2 * e));
};

/** Naive surface nets over a box; calls emit(a, b, c) for every triangle, wound outward. */
function net(f, lo, hi, h, emit) {
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / h) + 1);
  const at = (i, j, k) => (k * n[1] + j) * n[0] + i;
  const field = new Float64Array(n[0] * n[1] * n[2]).fill(9);
  // A coarse pass finds the blocks the surface can cross.
  const B = 4;
  for (let k = 0; k < n[2]; k += B)
    for (let j = 0; j < n[1]; j += B)
      for (let i = 0; i < n[0]; i += B) {
        const half = (B * h) / 2;
        const m = f(lo[0] + i * h + half, lo[1] + j * h + half, lo[2] + k * h + half);
        if (abs(m) > B * h * 1.6 + 0.12) {
          for (let c = k; c < min(k + B, n[2]); c++)
            for (let b = j; b < min(j + B, n[1]); b++)
              for (let a = i; a < min(i + B, n[0]); a++) field[at(a, b, c)] = m;
          continue;
        }
        for (let c = k; c < min(k + B, n[2]); c++)
          for (let b = j; b < min(j + B, n[1]); b++)
            for (let a = i; a < min(i + B, n[0]); a++)
              field[at(a, b, c)] = f(lo[0] + a * h, lo[1] + b * h, lo[2] + c * h);
      }
  const node = new Map();
  const point = (i, j, k) => {
    const id = at(i, j, k);
    if (node.has(id)) return node.get(id);
    let s = [0, 0, 0],
      m = 0;
    for (let e = 0; e < 12; e++) {
      const axis = e >> 2,
        p = [i, j, k],
        o = [(axis + 1) % 3, (axis + 2) % 3];
      p[o[0]] += e & 1;
      p[o[1]] += (e >> 1) & 1;
      const g = p.slice();
      g[axis]++;
      const a = field[at(...p)],
        b = field[at(...g)];
      if (a < 0 === b < 0) continue;
      const t = a / (a - b);
      s = s.map((v, x) => v + p[x] + (x === axis ? t : 0));
      m++;
    }
    let q = s.map((v, x) => lo[x] + (v / m) * h);
    for (let t = 0; t < 2; t++) {
      const g = gradient(f, ...q, h * 0.2),
        d = f(...q),
        gg = g[0] * g[0] + g[1] * g[1] + g[2] * g[2];
      if (gg < 0.05) break;
      const step = clamp(d / gg, -h * 0.6, h * 0.6);
      q = q.map((v, x) => v - g[x] * step);
    }
    q = q.map(Math.fround);
    node.set(id, q);
    return q;
  };
  const gap = (a, b) => len(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let k = 1; k + 1 < n[2]; k++)
    for (let j = 1; j + 1 < n[1]; j++)
      for (let i = 1; i + 1 < n[0]; i++)
        for (let axis = 0; axis < 3; axis++) {
          const p = [i, j, k],
            g = [i, j, k];
          g[axis]++;
          const a = field[at(...p)],
            b = field[at(...g)];
          if (a < 0 === b < 0) continue;
          const u = (axis + 1) % 3,
            v = (axis + 2) % 3;
          const cell = (du, dv) => {
            const c = p.slice();
            c[u] -= du;
            c[v] -= dv;
            return point(...c);
          };
          let ring = [cell(1, 1), cell(0, 1), cell(0, 0), cell(1, 0)];
          if (a >= 0) ring = ring.reverse();
          if (gap(ring[0], ring[2]) <= gap(ring[1], ring[3])) {
            emit(ring[0], ring[1], ring[2]);
            emit(ring[0], ring[2], ring[3]);
          } else {
            emit(ring[1], ring[2], ring[3]);
            emit(ring[1], ring[3], ring[0]);
          }
        }
}

// ------------------------------------------------------------------------------------- the bronze

const PALE = rgb('acbdb2'),
  GREEN = rgb('86988c'),
  DARK = rgb('58645e'),
  BROWN = rgb('66584a'),
  CURL = rgb('7c8d83'),
  SLIT = rgb('232a28'),
  MIDDLE = rgb('808f86');
const hash = (i, j, k) => {
  let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function noise(x, y, z) {
  const i = floor(x),
    j = floor(y),
    k = floor(z);
  const s = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t));
  let v = 0;
  for (let c = 0; c < 8; c++) {
    const a = c & 1,
      b = (c >> 1) & 1,
      d = c >> 2;
    v += hash(i + a, j + b, k + d) * (a ? s[0] : 1 - s[0]) * (b ? s[1] : 1 - s[1]) * (d ? s[2] : 1 - s[2]);
  }
  return v;
}
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], clamp(t)));
/** Verdigris where rain lies, dark where it runs: streaks down the robe, pale tops, lap and chest. */
function patina([x, y, z], up) {
  const slant = 0.35 * Math.sin(y * 1.9 + x * 0.7),
    streak = noise((x * 0.8 + z * 0.6) * 2.9 + slant, y * 0.45 + 0.5 * Math.sin(x * 2.3), (z * 0.8 - x * 0.6) * 2.9 + slant),
    patch = noise(x * 0.8 + 7, y * 0.5, z * 0.8 + 3);
  const lap = y < 2 && z > 0.6 ? 1 : 0,
    chest = abs(x) < 1.3 && z > 0 && y > 3 && y < 7 ? 1 : 0;
  // The sleeves and the back stay darkest.
  const shade = (streak - 0.5) * 1.5 + (patch - 0.5) * 1.2 + 0.62 - lap * 0.45 - chest * 0.35 - max(0, up) * 1.1;
  let c = tint(GREEN, DARK, shade);
  c = tint(c, BROWN, (noise(x * 2.3 + 31, y * 0.3, z * 2.3) - 0.6) * 2.4 * (1 - clamp(up)));
  return tint(c, PALE, max(0, up) * 0.75 + (0.4 - streak) * 1.1 + lap * 0.15 + chest * 0.15);
}

const levels = [
  { body: 1.22, face: 0.7, hair: 0.72, hands: 0, curls: 0 },
  { body: 0.82, face: 0.37, hair: 0.5, hands: 0, curls: 0 },
  { body: 0.42, face: 0.18, hair: 0.36, hands: 0.19, curls: 4 },
  { body: 0.215, face: 0.074, hair: 0.24, hands: 0.074, curls: 6 },
];
const cache = new Map();

/** The figure's triangles at one level: [a, b, c, colour]. */
function triangles(detail) {
  if (cache.has(detail)) return cache.get(detail);
  const L = levels[detail],
    list = [];
  const add = (paint, keep) => (a, b, c) => {
    if (keep && !keep(a, b, c)) return;
    const p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      q = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
      s = len(...n);
    if (s < 2e-6) return;
    const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
    // From afar one facet covers many streaks: it takes their middle tone.
    const colour = paint(m, n[1] / s);
    list.push([a, b, c, detail < 2 && colour !== SLIT ? tint(colour, tint(MIDDLE, PALE, max(0, n[1] / s) * 0.45), detail ? 0.55 : 0.8) : colour, n.map((v) => v / s)]);
  };
  // The bronze runs a little into the stone; what lies wholly inside it is not drawn.
  const over = (a, b, c) => max(a[1], b[1], c[1]) > -0.02;
  net(
    (x, y, z) => max(body(x, y, z), -0.3 - y),
    [-5.2, -0.3 - 1.5 * L.body, -4.9 - (detail ? 0 : 0.75)],
    [5.2, 8.8, 4.6],
    L.body,
    add(patina, (a, b, c) => over(a, b, c) && !inHead(a, b, c)),
  );
  if (L.hands) net(hands, [-1.9, 1.1, 1.2], [1.9, 2.5, 3], L.hands, add(patina));
  const f = (x, y, z) => {
    const [v, w] = toHead(y, z);
    return max(face(x, v, w, detail === 3), -0.75 - w - 0.5 * ease(1.05, 1.2, abs(x)));
  };
  net(
    f,
    [-1.8, 7.2, -2.2],
    [1.8, 11, 1.9],
    L.face,
    add((m, up) => patina(m, up * 0.7 + 0.25), (a, b, c) => !detail || !inHair(a, b, c)),
  );
  // The downcast eyes and the parted lips: dark lines laid on the bronze.
  const skin = (u, v, w) => face(u, v, w, false);
  const mark = (path, n, width) => {
    const rows = steps(n, (t) => {
      let p = path(t);
      for (let i = 0; i < 6; i++) p = [p[0], p[1], p[2] - skin(...p) * 0.9];
      const half = width * mix(0.25, 1, sqrt(4 * t * (1 - t)));
      return [-half, half].map((h) => {
        let q = [p[0], p[1] + h, p[2]];
        for (let i = 0; i < 5; i++) q = [q[0], q[1], q[2] - skin(...q) * 0.9];
        return fromHead([q[0], q[1], q[2] + [0, 0.05, 0.03, 0.018][detail]]).map(Math.fround);
      });
    });
    const put = add(() => SLIT);
    for (let i = 0; i < n; i++) {
      put(rows[i][0], rows[i + 1][0], rows[i + 1][1]);
      put(rows[i][0], rows[i + 1][1], rows[i][1]);
    }
  };
  if (detail) {
    const n = [0, 4, 8, 16][detail],
      wide = [0, 0.05, 0.042, 0.034][detail];
    for (const side of [-1, 1])
      mark((t) => {
        const u = side < 0 ? mix(-1.08, -0.18, t) : mix(0.18, 1.08, t),
          e = abs(u) - 0.6;
        return [u, -0.075 - 0.1 * e * e + 0.07 * e, 1.25];
      }, n, wide);
    mark((t) => {
      const u = mix(-0.4, 0.4, t);
      return [u, -0.935 + 0.05 * Math.cos(u * 14) * (1 - abs(u) * 2), 1.4];
    }, n, wide * 0.7);
  }
  net(
    (x, y, z) => {
      const [v, w] = toHead(y, z);
      return hair(x, v, w) - [0.12, 0.05, 0, 0][detail];
    },
    [-2.1, 7.6, -3.3],
    [2.1, 11.9, 2],
    L.hair,
    add((m, up) => tint(patina(m, up * 0.6), DARK, L.curls ? 0.7 : 0.25), (a, b, c) => over(a, b, c)),
  );
  if (detail) {
    windows(detail, list, add);
    drapery(detail, (a, b, c, lit) => add((m, up) => tint(patina(m, up), lit ? PALE : DARK, lit ? 0.28 * lit : 0.4))(a, b, c));
    // The dot on the forehead, turned like a shell, and the jewel in the hair.
    const bead = (u, v, w, r, h, n, colour) => {
      const ring = (k, up) => Array.from({ length: n }, (_, i) => fromHead([u + r * k * Math.cos((i / n) * 2 * Math.PI), v + r * k * Math.sin((i / n) * 2 * Math.PI), w + up]).map(Math.fround));
      const [a, b, tip] = [ring(1, -0.12), ring(0.92, h * 0.62), fromHead([u, v, w + h]).map(Math.fround)];
      const put = add(() => colour);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        put(a[i], a[j], b[j]);
        put(a[i], b[j], b[i]);
        put(b[i], b[j], tip);
      }
    };
    bead(0, 0.5, 1.3, 0.1, 0.12, detail === 3 ? 10 : 5, tint(BROWN, PALE, 0.25));
    bead(0, 1.22, 1.24, 0.25, 0.24, detail === 3 ? 14 : 6, PALE);
  }
  if (L.curls) curls(L.curls, list);
  cache.set(detail, list);
  return list;
}
const deep = (f, m) => (...p) => p.every((q) => f(...q) < -m);
/** Wholly inside the head or the hair cap: never seen. */
const inHead = deep((x, y, z) => {
  const [v, w] = toHead(y, z);
  return min(max(face(x, v, w, false), -0.7 - w), hair(x, v, w));
}, 0.04);
const inHair = deep((x, y, z) => {
  const [v, w] = toHead(y, z);
  return hair(x, v, w);
}, 0.03);

/** The two lights cut in his back in later centuries, each with its lintel and a pair of open shutters. */
function windows(detail, list, add) {
  const box = (lo, hi, colour) => {
    const v = (i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]].map(Math.fround);
    const put = add(() => colour);
    for (const [a, b, c, d] of [[0, 2, 3, 1], [4, 5, 7, 6], [0, 4, 6, 2], [1, 3, 7, 5], [2, 6, 7, 3], [0, 1, 5, 4]]) {
      put(v(a), v(b), v(c));
      put(v(a), v(c), v(d));
    }
  };
  for (const s of [-1, 1]) {
    const x = s * 1.22,
      z = -3.84;
    box([x - 0.46, 5.15, z - 0.02], [x + 0.46, 6.25, z + 0.7], SLIT);
    box([x - 0.6, 6.25, z - 0.22], [x + 0.6, 6.4, z + 0.8], tint(GREEN, DARK, 0.6));
    if (detail < 2) continue;
    for (const e of [-1, 1]) box([x + e * 0.52 - 0.04, 5.1, z - 0.62], [x + e * 0.52 + 0.04, 6.25, z + 0.5], tint(GREEN, DARK, 0.4));
    if (detail < 3) continue;
    for (let i = 1; i < 4; i++) box([x - 0.46 + 0.23 * i - 0.02, 5.15, z - 0.07], [x - 0.46 + 0.23 * i + 0.02, 6.25, z], tint(GREEN, BROWN, 0.6));
    for (let i = 1; i < 4; i++) box([x - 0.46, 5.15 + 0.275 * i - 0.02, z - 0.09], [x + 0.46, 5.15 + 0.275 * i + 0.02, z - 0.03], tint(GREEN, BROWN, 0.6));
  }
}

/** Rows of snail curls round the cap, each a small twisted cone. */
function curls(sides, list) {
  const [cv, cw, ru, rv, rw] = HAIR;
  const rowGap = 0.205,
    gap = 0.232;
  let phi = 1.5; // latitude from the pole down, by arc length
  const rows = [];
  for (let s = 0.12; s < 3.6; s += rowGap) rows.push(s / 1.62);
  rows.forEach((angle, r) => {
    phi = angle;
    const c = Math.cos(phi),
      s = Math.sin(phi);
    const around = Math.PI * (ru + rw) * s;
    const n = max(1, Math.round(around / gap));
    for (let i = 0; i < n; i++) {
      const a = ((i + (r % 2) / 2) / n) * 2 * Math.PI;
      const p = [ru * s * Math.sin(a), cv + rv * c, cw + rw * s * Math.cos(a)];
      if (hairEdge(...p) < 0.06 || (Math.hypot(p[0], p[1] - 1.22) < 0.27 && p[2] > 0.8)) continue;
      let m = [p[0] / (ru * ru), (p[1] - cv) / (rv * rv), (p[2] - cw) / (rw * rw)];
      const l = len(...m);
      m = m.map((v) => v / l);
      // A frame round the outward direction.
      const t = Math.abs(m[1]) < 0.9 ? [m[2], 0, -m[0]] : [1, 0, 0];
      const k = m[0] * t[0] + m[1] * t[1] + m[2] * t[2];
      let e = t.map((v, x) => v - m[x] * k);
      const el = len(...e);
      e = e.map((v) => v / el);
      const g = [m[1] * e[2] - m[2] * e[1], m[2] * e[0] - m[0] * e[2], m[0] * e[1] - m[1] * e[0]];
      const ring = (rad, h, off) =>
        Array.from({ length: sides }, (_, x) => {
          const b = ((x + off) / sides) * 2 * Math.PI,
            cb = Math.cos(b) * rad,
            sb = Math.sin(b) * rad;
          return fromHead(p.map((v, y) => v + e[y] * cb + g[y] * sb + m[y] * h)).map(Math.fround);
        });
      const base = ring(0.118, -0.04, 0),
        tip = fromHead(p.map((v, y) => v + m[y] * 0.14)).map(Math.fround);
      const shade = 0.85 + 0.3 * hash(r, i, 5);
      const push = (A, B, C, k2) => {
        const x = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
          y = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
        const q = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]],
          w = len(...q);
        list.push([A, B, C, tint(CURL, PALE, 0.2 + (q[1] / w) * 0.5).map((v) => clamp(v * shade * k2, 0, 1)), q.map((v) => v / w)]);
      };
      if (sides < 5) {
        for (let x = 0; x < sides; x++) push(base[x], base[(x + 1) % sides], tip, 1);
        continue;
      }
      const crown = ring(0.112, 0.07, 0.5);
      for (let x = 0; x < sides; x++) {
        const y = (x + 1) % sides;
        push(base[x], base[y], crown[x], 0.8);
        push(crown[x], base[y], crown[y], 0.8);
        push(crown[x], crown[y], tip, x % 2 ? 1.12 : 1);
      }
    }
  });
}

/** Draw the figure with its middle at [x, y, z] of the model. */
export function statue(out, slot, [x, y, z], detail) {
  const at = (p) => [Math.fround(p[0] + x), Math.fround(p[1] + y), Math.fround(p[2] + z)];
  for (const [a, b, c, colour, n] of triangles(detail)) out.addTriangle(slot, REF, [at(a), at(b), at(c)], n, UV, colour);
}
/** A point of the head frame (u right, v up the face, w out of it) in the statue's frame. */
export { fromHead };
