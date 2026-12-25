/** Ithra: a slab-like tower and four rounded volumes, clad in fine horizontal steel tubes. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  tube: { graph: 'metal_corrugated', slot: 'wall', roughness: 0.52, metallic: 0.18 },
  plinth: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.88, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.25,
    metallic: 0.12,
    name: 'Dark glazing bands',
  },
};

const steel = rgb('bcb8b1');
const stone = rgb('cdbfa5');
const pane = rgb('30353a');
const paneLit = rgb('4a5157');
const FOOT = -8.8;

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const n = Math.hypot(...a) || 1;
  return a.map((v) => v / n);
};
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v) => Math.min(1, Math.max(0, v));

/** Smooth curve through equally spaced samples, u from 0 to 1. */
function curve(list, u) {
  const x = clamp(u) * (list.length - 1);
  const i = Math.min(list.length - 2, Math.floor(x));
  const f = x - i;
  const p = (k) => list[Math.min(list.length - 1, Math.max(0, k))];
  const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  return (
    0.5 *
    (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
  );
}

/** Closed smooth outline through mapped corner points, resampled at equal steps. */
function outline(points, count) {
  const dense = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    for (let k = 0; k < 8; k++) {
      const f = k / 8;
      dense.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * f +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3),
        ),
      );
    }
  }
  const run = [0];
  for (let i = 1; i <= dense.length; i++) {
    const [a, b] = [dense[i - 1], dense[i % dense.length]];
    run.push(run[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = run.at(-1);
  const out = [];
  let k = 0;
  for (let i = 0; i < count; i++) {
    const s = (total * i) / count;
    while (run[k + 1] < s) k++;
    const f = (s - run[k]) / (run[k + 1] - run[k] || 1);
    const [a, b] = [dense[k], dense[(k + 1) % dense.length]];
    out.push([mix(a[0], b[0], f), mix(a[1], b[1], f)]);
  }
  return out;
}

/** Skin over a grid of points rows[j][i]; the tubes run along each row. */
function skin(out, rows, tint, closed = false) {
  const n = rows[0].length;
  const run = Array.from({ length: n }, () => [0]);
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < n; i++)
      run[i].push(run[i][j - 1] + Math.hypot(...sub(rows[j][i], rows[j - 1][i])));
  const mean = rows.map((_, j) => run.reduce((s, r) => s + r[j], 0) / n);
  // Which way the ring runs decides which side is outside.
  const spin = Math.sign(
    rows[0].reduce((s, a, i) => {
      const b = rows[0][(i + 1) % n];
      return s + a[2] * b[0] - a[0] * b[2];
    }, 0),
  );
  for (let j = 1; j < rows.length; j++) {
    let along = 0;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const p = [rows[j - 1][i], rows[j - 1][k], rows[j][k], rows[j][i]];
      const step = Math.hypot(...sub(p[1], p[0]));
      const d1 = sub(p[2], p[0]);
      const d2 = sub(p[3], p[1]);
      const normal = unit(cross(d1, d2)).map((v) => v * spin);
      const uv = [
        [mean[j - 1], along],
        [mean[j - 1], along + step],
        [mean[j], along + step],
        [mean[j], along],
      ];
      along += step;
      out.addQuad('tube', 'metric:uv', p, normal, uv, tint);
    }
  }
  if (closed) return;
  const top = rows.at(-1);
  const c = [0, 1, 2].map((k) => top.reduce((s, p) => s + p[k], 0) / n);
  for (let i = 0; i < n; i++) tri(out, 'tube', c, top[i], top[(i + 1) % n], [0, 1, 0], tint);
}

function tri(out, slot, a, b, c, toward, tint) {
  if (Math.hypot(...cross(sub(b, a), sub(c, a))) < 1e-6) return;
  let p = [a, b, c];
  let n = normalFor(a, b, c);
  if (dot(n, toward) < 0) {
    p = [a, c, b];
    n = normalFor(a, c, b);
  }
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    n,
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    tint,
  );
}
function four(out, slot, a, b, c, d, toward, tint) {
  tri(out, slot, a, b, c, toward, tint);
  tri(out, slot, a, c, d, toward, tint);
}

/** Straight foundation below a ring of points. */
function plinth(out, ring) {
  const n = ring.length;
  const middle = [0, 1, 2].map((k) => ring.reduce((s, p) => s + p[k], 0) / n);
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % n]];
    const away = [(a[0] + b[0]) / 2 - middle[0], 0, (a[2] + b[2]) / 2 - middle[2]];
    four(out, 'plinth', a, b, [b[0], FOOT, b[2]], [a[0], FOOT, a[2]], away, stone);
  }
}

// Outlines [east, south] of the mapped volumes around the middle of the tower foot.
const LONG = [
  [-16.3, 66.5],
  [13.8, 90.9],
  [18.9, 91.5],
  [25, 86.4],
  [41.8, 64.6],
  [56.8, 39.5],
  [62.5, 24.3],
  [62.6, 13.3],
  [58.7, 6],
  [52.2, -0.2],
  [45, -3.8],
  [37.5, -4.2],
  [29.7, 2.8],
  [15.6, 11.4],
  [9.7, 15],
  [-2.1, 28.2],
  [-15.3, 47.8],
  [-18.7, 55.9],
  [-19.1, 61.6],
];
const WEST = [
  [-28.2, 16.7],
  [-35.8, 15.4],
  [-42.6, 12],
  [-46.7, 9.4],
  [-50.9, 5.8],
  [-54.7, 2],
  [-56.2, -2.3],
  [-55.2, -8.5],
  [-51.1, -17.5],
  [-43.7, -28.8],
  [-32, -45],
  [-27.6, -47.1],
  [-23.6, -47.7],
  [-16.6, -44.7],
  [-7.4, -39],
  [0.6, -33.5],
  [4.9, -29.4],
  [6.8, -24.7],
  [6.3, -19.6],
  [0.2, -12.4],
  [-17.7, 9.3],
  [-20.4, 12.6],
  [-24.4, 16],
];
const NORTH = [
  [40.9, -28.9],
  [50.9, -75.4],
  [53.9, -79.8],
  [61.7, -80.7],
  [71.1, -78.5],
  [82.7, -73.4],
  [90.1, -69.6],
  [92.3, -66.4],
  [91.4, -60.7],
  [76.1, -28.6],
  [66.6, -13.7],
  [63.6, -14.6],
  [55.8, -17.5],
  [50.9, -20.2],
  [46.2, -22.5],
  [43.1, -24.6],
];
// The mapped Keystone, carried a little into the tower and the long volume it leans on.
const KEY = [
  [13, 13],
  [5, 5],
  [9, -5],
  [16, -11],
  [25.9, -15.9],
  [30.9, -14.9],
  [36.2, -12.3],
  [39.4, -9.4],
  [39.4, -6.2],
  [36.5, -2.4],
  [30, 4.2],
  [21, 10.5],
];

const VOLUMES = [
  {
    outline: LONG,
    axis: [
      [4, 68],
      [36, 20],
    ],
    top: ([x, z]) => {
      const t = clamp(((x + 1) * 0.555 + (90 - z) * 0.832) / 98);
      return curve([7.6, 10.2, 14.2, 17.8, 19.8, 20.2, 18.8], t);
    },
    size: 1,
  },
  {
    outline: WEST,
    axis: [
      [-34, -8],
      [-18, -28],
    ],
    top: ([x]) => 25.6 + 0.05 * Math.min(0, x),
    body: 'block',
    size: 0.9,
  },
  {
    outline: NORTH,
    axis: [
      [64, -34],
      [70, -60],
    ],
    top: ([x, z]) => 8.38 - 0.094 * (x - 66.9) - 0.1034 * (z + 47.1),
    body: 'block',
    size: 0.9,
  },
  {
    outline: KEY,
    axis: [
      [17, 1],
      [31, -8],
    ],
    top: ([x]) => 26.2 - 0.05 * Math.abs(x - 22),
    size: 0.8,
    body: 'stone',
    window: true,
  },
];
// Share of the mapped outline and of the local top height, from the base to the crown.
const BODIES = {
  long: {
    scale: [0.9, 0.955, 0.99, 1, 0.99, 0.955, 0.88, 0.74, 0.5, 0.2],
    rise: [0, 0.13, 0.27, 0.41, 0.56, 0.7, 0.83, 0.93, 0.985, 1],
  },
  block: {
    scale: [0.94, 0.975, 0.995, 1, 0.995, 0.975, 0.92, 0.8, 0.54, 0.2],
    rise: [0, 0.15, 0.3, 0.45, 0.6, 0.74, 0.87, 0.955, 0.99, 1],
  },
  stone: {
    scale: [0.46, 0.6, 0.75, 0.88, 0.97, 1, 0.97, 0.86, 0.62, 0.22],
    rise: [0, 0.1, 0.22, 0.35, 0.48, 0.62, 0.76, 0.885, 0.97, 1],
  },
};

function nearest([x, z], [[ax, az], [bx, bz]]) {
  const [dx, dz] = [bx - ax, bz - az];
  const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
  return [ax + dx * t, az + dz * t];
}

function volume(out, item, detail) {
  const count = Math.max(8, Math.round([14, 28, 62, 92][detail] * item.size));
  const steps = [3, 7, 16, 24][detail];
  const ring = outline(item.outline, count);
  const heart = ring.map((p) => nearest(p, item.axis));
  const { scale, rise } = BODIES[item.body ?? 'long'];
  const rows = [];
  for (let j = 0; j <= steps; j++) {
    const u = detail ? j / steps : [0, 0.36, 0.7, 0.93][j];
    const s = curve(scale, u);
    const h = Math.min(1, curve(rise, u));
    rows.push(
      ring.map((p, i) => {
        const q = [0, 1].map((k) => heart[i][k] + (p[k] - heart[i][k]) * s);
        return [q[0], item.top(q) * h, q[1]];
      }),
    );
  }
  // The crown closes along the axis of the volume.
  rows.push(
    ring.map((p, i) => {
      const q = [0, 1].map((k) => heart[i][k] + (p[k] - heart[i][k]) * 0.00004);
      return [q[0], item.top(q), q[1]];
    }),
  );
  skin(out, rows, steel, true);
  plinth(out, rows[0]);
  if (item.window && detail) eye(out, item, detail);
}

/** Point of a volume in the direction of a sight line, for the window of the Keystone. */
function eye(out, item, detail) {
  const at = (bearing, h) => {
    const u = clamp(h);
    const s = curve(BODIES.stone.scale, u);
    const y = curve(BODIES.stone.rise, u);
    const heart = item.axis[1];
    const d = [Math.cos(bearing), Math.sin(bearing)];
    // Distance to the outline along this direction.
    let best = 0;
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
      const e = [b[0] - a[0], b[1] - a[1]];
      const w = [a[0] - heart[0], a[1] - heart[1]];
      const det = d[0] * -e[1] + d[1] * e[0];
      if (Math.abs(det) < 1e-9) continue;
      const r = (w[0] * -e[1] + w[1] * e[0]) / det;
      const f = (d[0] * w[1] - d[1] * w[0]) / det;
      if (f >= 0 && f <= 1 && r > best) best = r;
    }
    const r = best * s + 0.24;
    const p = [heart[0] + d[0] * r, heart[1] + d[1] * r];
    return [p[0], item.top(p) * Math.min(1, y), p[1]];
  };
  const ring = outline(item.outline, 74);
  const [parts, lo, hi] = [detail > 1 ? 14 : 6, 0.12, 0.36];
  const middle = -0.22;
  for (let i = 0; i < parts; i++) {
    const p = (k, s) => {
      const f = k / parts;
      const w = 0.5 * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2));
      const lean = 0.34 * (0.5 - f);
      return at(middle + lean + s * w, lo + (hi - lo) * f);
    };
    const n = [Math.cos(middle), -0.35, Math.sin(middle)];
    for (let a = -1; a < 1; a += 0.5) {
      const tint = i % 3 ? pane : paneLit;
      four(out, 'glass', p(i, a), p(i, a + 0.5), p(i + 1, a + 0.5), p(i + 1, a), n, tint);
    }
  }
}

// Tower: axis along the mapped foot, northeast; the south face looks to the southeast.
const AX = [0.7, -0.714];
const AZ = [0.714, 0.7];
const TOWER = {
  length: [0.9, 0.925, 0.95, 0.97, 0.985, 1, 1.005, 1, 0.99, 0.965, 0.9, 0.78, 0.6],
  depth: [5.9, 6.9, 8.2, 9.3, 10.2, 10.6, 10.5, 10, 8.5, 5.2, 2.6, 1.2, 0.4],
  shift: [0, 0.8, 1.9, 2.9, 3.6, 4.1, 4.5, 4.7, 4.6, 3.7, 2.9, 2.7, 2.7],
  rise: [0, 0.08, 0.17, 0.26, 0.36, 0.46, 0.56, 0.66, 0.755, 0.845, 0.92, 0.975, 1],
};
const [HALF_LENGTH, POWER] = [21, 4.2];
const crest = (u) => 85.03 - 0.3945 * u;

/** Tower surface: turn in degrees from the northeast end over the southeast face, share of height. */
function towerPoint(turn, v, off = 0) {
  const a = (turn * Math.PI) / 180;
  const p = (c) => Math.sign(c) * Math.abs(c) ** (2 / POWER);
  const u = HALF_LENGTH * curve(TOWER.length, v) * p(Math.cos(a));
  const half = curve(TOWER.depth, v);
  const side = half * p(Math.sin(a));
  const w = curve(TOWER.shift, v) + side;
  const y = crest(u) * Math.min(1, curve(TOWER.rise, v));
  const g = [
    Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** ((2 * (POWER - 1)) / POWER),
    (Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** ((2 * (POWER - 1)) / POWER) * HALF_LENGTH) /
      half,
  ];
  const l = Math.hypot(...g) || 1;
  const [x, z] = [u + (g[0] / l) * off, w + (g[1] / l) * off];
  return [AX[0] * x + AZ[0] * z, y + off * 0.4 * v * v, AX[1] * x + AZ[1] * z];
}

/** Turns of the meridians: equal steps of the superellipse give long flats and round corners. */
function meridians(count) {
  return Array.from({ length: count }, (_, i) => {
    const q = (4 * i) / count;
    const f = q - Math.floor(q);
    const bent = 0.5 + (Math.abs(2 * f - 1) ** 1.35 * Math.sign(2 * f - 1)) / 2;
    return 90 * (Math.floor(q) + bent);
  });
}

/** Share of height at which a meridian passes a level above the ground. */
function levelOn(turn, y) {
  let [lo, hi] = [0, 1];
  for (let k = 0; k < 22; k++) {
    const m = (lo + hi) / 2;
    if (towerPoint(turn, m)[1] < y) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

/** Middle height of the band that climbs to the northeast and falls again on the far side. */
function climb(turn) {
  const a = (turn * Math.PI) / 180;
  const p = (c) => Math.sign(c) * Math.abs(c) ** (2 / POWER);
  const [u, w] = [p(Math.cos(a)), p(Math.sin(a))];
  return mix(46 + 9 * u, 51.5 + 12.5 * u, (w + 1) / 2);
}

function tower(out, detail) {
  const turns = meridians([12, 32, 72, 104][detail]);
  const steps = [6, 14, 28, 44][detail];
  const rows = [];
  for (let j = 0; j <= steps; j++) {
    const v = detail ? j / steps : [0, 0.22, 0.46, 0.68, 0.84, 0.93, 1][j];
    rows.push(turns.map((t) => towerPoint(t, v)));
  }
  skin(out, rows, steel);
  plinth(out, rows[0]);
  bands(out, turns, detail);
}

function bands(out, turns, detail) {
  const off = [0.9, 0.4, 0.16, 0.13][detail];
  const towards = (p) => [p[0], 0.12 * p[1], p[2]];
  const belt = (from, to, middle, half) => {
    const n = turns.length;
    for (let i = from; i < to; i++) {
      const [t0, t1] = [turns[i % n], turns[(i + 1) % n]];
      const edge = (t, s) => towerPoint(t, levelOn(t, middle(t) + s * half(t)), off);
      const [a, b, c, d] = [edge(t0, -1), edge(t1, -1), edge(t1, 1), edge(t0, 1)];
      const parts = detail < 3 ? 1 : 4;
      const on = (p, q, f) => p.map((x, k) => mix(x, q[k], f));
      for (let k = 0; k < parts; k++)
        four(
          out,
          'glass',
          on(a, b, k / parts),
          on(a, b, (k + 1) / parts),
          on(d, c, (k + 1) / parts),
          on(d, c, k / parts),
          towards(a),
          detail === 3 && (i * parts + k) % 3 === 0 ? paneLit : pane,
        );
    }
  };
  const all = turns.length;
  belt(
    0,
    all,
    () => 68.6,
    () => 1.75,
  );
  belt(0, all, climb, () => 1.9);
  // The lower belt runs round the northeast end, from the narrow band to the far side.
  const near = (deg) => turns.findIndex((t) => t >= deg);
  belt(
    near(292),
    all + near(58),
    () => 26,
    () => 1.6,
  );
  // Bands over the top: down the southeast face and down the northwest face.
  const strip = (side, path, half, lit) => {
    const rows = [5, 9, 18, 34][detail];
    const p = (k, s) => {
      const f = k / rows;
      const v = mix(path.from, path.to, f);
      const u = (curve(path.along, f) + s * half) / (HALF_LENGTH * curve(TOWER.length, v));
      const c = Math.sign(u) * Math.min(1, Math.abs(u)) ** (POWER / 2);
      return towerPoint((side * Math.acos(c) * 180) / Math.PI, v, off * 1.35);
    };
    for (let j = 0; j < rows; j++) {
      const [a, b, c, d] = [p(j, -1), p(j, 1), p(j + 1, 1), p(j + 1, -1)];
      const tint = lit && detail === 3 && j % 3 === 0 ? paneLit : pane;
      four(out, 'glass', a, b, c, d, [AZ[0] * side, 0.1, AZ[1] * side], tint);
    }
  };
  strip(1, { from: 0.1, to: 0.99, along: [9.5, 8.4, 6.2, 4.4, 2.4] }, 1.35, true);
  if (detail) strip(1, { from: 0.28, to: 0.99, along: [14.6, 13, 10.6, 8.6, 6.4] }, 0.45);
  strip(-1, { from: 0.1, to: 0.99, along: [18, 13.5, 8.8, 5, 2.4] }, 1.35, true);
}

function build(out, detail) {
  tower(out, detail);
  for (const item of VOLUMES) volume(out, item, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
