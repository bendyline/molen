import {
  cross,
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { abox, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

/**
 * Drawn from open photographs. Heights and widths were measured by fitting three of them at once to
 * the 71.85 m on the information board: four trussed legs on the diagonals carry the shaft at 14.6 m,
 * a box arch joins the feet on every side, and an ornamental pylon stands behind each foot.
 * The avenue runs along Z.
 */
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  structure: { slot: 'wall', graph: 'metal_painted', roughness: 0.73, doubleSided: true },
  brace: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, doubleSided: true },
};
const steel = rgb('a3aca9');
const lace = rgb('949e9b');
const pale = rgb('b6bdb6');
const bronze = rgb('8c7a4e');
const stone = rgb('a4a99c');

const TOP = 71.85;
const FOOT = 12.5;
/** Outer and inner edge of a diagonal leg: distance from the axis along X and along Z, then height. */
const LEG = {
  outer: [
    [13.3, 0.3],
    [12.6, 3.5],
    [11.1, 6.5],
    [9.2, 10],
    [6.3, 13],
    [4.4, 15.4],
  ],
  inner: [
    [11.7, 0.3],
    [10.9, 2.9],
    [9.2, 6],
    [7.3, 8.1],
    [5.2, 10.8],
    [3.1, 13.6],
  ],
};
/** Upper and lower edge of the arch between two feet: distance from its middle, then height. */
const ARCH = {
  upper: [
    [13.3, 0.3],
    [13, 3.4],
    [12.3, 5.7],
    [10.7, 7.5],
    [8, 10.2],
    [4.5, 11.9],
    [0, 12.6],
  ],
  lower: [
    [11.7, 0.3],
    [10.9, 2.3],
    [10, 3.9],
    [7.8, 6.1],
    [5.6, 8.4],
    [3.2, 9.9],
    [0, 10.7],
  ],
};
const corners = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/**
 * A square bar without end caps: it always ends inside another one. With a normal it is one flat strip
 * in that plane, which is all a distant level can afford.
 */
function bar(out, a, b, width, color = steel, normal) {
  if (normal) {
    flat(out, a, b, normal, width, color);
    return;
  }
  const axis = normalize(b.map((v, i) => v - a[i]));
  const u = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const v = cross(axis, u);
  const at = (p, s, t) => p.map((n, i) => n + (u[i] * s + v[i] * t) * (width / 2));
  const ring = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  ring.forEach(([s, t], i) => {
    const [s1, t1] = ring[(i + 1) % 4];
    quad4(out, 'structure', at(a, s, t), at(a, s1, t1), at(b, s1, t1), at(b, s, t), color);
  });
}
/** A flat bar lying in the plane with the given normal. */
function flat(out, a, b, normal, width, color = lace) {
  const side = normalize(cross(normal, b.map((v, i) => v - a[i]))).map((v) => (v * width) / 2);
  const at = (p, s) => p.map((v, i) => v + side[i] * s);
  quad4(out, 'brace', at(a, -1), at(b, -1), at(b, 1), at(a, 1), color);
}
/** The points moved along a direction, to keep flat strips of one level off each other. */
const shift = (normal, d, ...points) => points.map((p) => p.map((v, i) => v + normal[i] * d));
/** A flat ring in the plane of two unit vectors. */
function hoop(out, center, u, v, radius, width, sides, color = lace) {
  const at = (r, i) => {
    const angle = (2 * Math.PI * i) / sides;
    return center.map((n, k) => n + r * (u[k] * Math.cos(angle) + v[k] * Math.sin(angle)));
  };
  for (let i = 0; i < sides; i++) {
    const [r, s] = [radius - width / 2, radius + width / 2];
    quad4(out, 'brace', at(r, i), at(s, i), at(s, i + 1), at(r, i + 1), color);
  }
}
/** A lattice box: bars along the edges of successive four-point frames, flat lacing on its faces. */
function truss(out, frames, { chord, lacing, crossed = false, posts = false, thin = false }) {
  for (let i = 1; i < frames.length; i++) {
    const [a, b] = [frames[i - 1], frames[i]];
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      const normal = normalFor(a[k], a[n], b[k]);
      bar(out, a[k], b[k], chord, steel, thin && normal);
      if (thin && k % 2 === 0) continue;
      const back = thin ? -0.08 : 0;
      if (crossed || (i + k) % 2) flat(out, ...shift(normal, back, a[k], b[n]), normal, lacing);
      if (crossed || !((i + k) % 2)) flat(out, ...shift(normal, back, a[n], b[k]), normal, lacing);
      if (posts) flat(out, b[k], b[n], normal, lacing);
    }
  }
}
/** Points at even steps along a polyline. */
function resample(points, count) {
  const length = [0];
  for (let i = 1; i < points.length; i++)
    length.push(length[i - 1] + Math.hypot(...points[i].map((v, k) => v - points[i - 1][k])));
  return Array.from({ length: count + 1 }, (_, i) => {
    const s = (length.at(-1) * i) / count;
    const k = Math.max(1, length.findIndex((v) => v >= s - 1e-9));
    return mix(points[k - 1], points[k], (s - length[k - 1]) / (length[k] - length[k - 1]));
  });
}

function legs(out, detail) {
  const steps = [3, 5, 9][detail];
  const [outer, inner] = [resample(LEG.outer, steps), resample(LEG.inner, steps)];
  for (const [sx, sz] of corners) {
    const at = ([r, y], w) => [sx * (r + w), y, sz * (r - w)];
    const frames = outer.map((p, i) => {
      const half = 0.72 - (0.12 * Math.abs(i - steps * 0.6)) / steps;
      return [at(p, half), at(p, -half), at(inner[i], -half), at(inner[i], half)];
    });
    truss(out, frames, {
      chord: [0.5, 0.3, 0.26][detail],
      lacing: [0.3, 0.17, 0.12][detail],
      crossed: detail > 0,
      posts: detail === 2,
      thin: detail === 0,
    });
  }
}
/** The four sides, each as a placing function (along, height, distance out). */
const sides = [
  (u, y, d) => [u, y, d],
  (u, y, d) => [d, y, -u],
  (u, y, d) => [-u, y, -d],
  (u, y, d) => [-d, y, u],
];
function arches(out, detail) {
  const half = [2, 3, 7][detail];
  const whole = (line) => {
    const right = resample(line, half);
    return [...right, ...right.slice(0, -1).reverse().map(([u, y]) => [-u, y])];
  };
  const [upper, lower] = [whole(ARCH.upper), whole(ARCH.lower)];
  for (const P of sides) {
    const frames = upper.map(([u, y], i) => {
      const [v, w] = lower[i];
      return [P(u, y, 13.22), P(u, y, 11.86), P(v, w, 11.86), P(v, w, 13.22)];
    });
    truss(out, frames, {
      chord: [0.45, 0.24, 0.2][detail],
      lacing: [0.26, 0.14, 0.1][detail],
      posts: detail === 2,
      thin: detail === 0,
    });
  }
}
/** The square frame between the shoulders of the legs and the struts from it up to the shaft. */
function shoulders(out, detail) {
  const [r, low, high] = [7.1, 10.1, 11.2];
  for (const P of sides) {
    const thin = detail === 0 && P(0, 0, 1);
    bar(out, P(-r, high, r), P(r, high, r), [0.36, 0.28, 0.24][detail], steel, thin);
    for (const s of [-1, 1])
      bar(out, P(s * 0.5, high, r), P(s * 2.7, 15.1, 3.15), [0.36, 0.3, 0.26][detail], pale, thin);
    if (detail === 0) continue;
    bar(out, P(-r, low, r), P(r, low, r), 0.22);
    const bays = detail === 1 ? 6 : 10;
    for (let i = 0; i < bays; i++) {
      const u = (n) => -r + (2 * r * n) / bays;
      const [y0, y1] = i % 2 ? [low, high] : [high, low];
      flat(out, P(u(i), y0, r), P(u(i + 1), y1, r), P(0, 0, 1), 0.12);
    }
  }
}
/** The square cage in which the legs meet under the shaft. */
function cage(out, detail) {
  const [r, low, high] = [3.15, 14.6, 17.3];
  for (const P of sides) {
    const thin = detail === 0 && P(0, 0, 1);
    bar(out, P(r, low, r), P(r, high + 0.5, r), [0.5, 0.36, 0.32][detail], steel, thin);
    for (const y of [low, high])
      bar(out, P(-r, y, r), P(r, y, r), [0.4, 0.34, 0.3][detail], steel, thin);
    const bays = [2, 4, 6][detail];
    for (let i = 0; i < bays; i++) {
      const u = (n) => -r + (2 * r * n) / bays;
      const [d, e] = detail ? [r, r] : [r - 0.08, r - 0.16];
      flat(out, P(u(i), low, d), P(u(i + 1), high, d), P(0, 0, 1), detail ? 0.16 : 0.3);
      flat(out, P(u(i + 1), low, e), P(u(i), high, e), P(0, 0, 1), detail ? 0.16 : 0.3);
    }
  }
}
/** A slender square tower standing on a corner, with rings between its posts and a pointed top. */
function turret(out, [x, z], half, levels, tip, detail, thick) {
  const around = [
    [half, 0],
    [0, half],
    [-half, 0],
    [0, -half],
  ];
  const frame = (y) => around.map(([a, b]) => [x + a, y, z + b]);
  const [first, last] = [levels[0], levels.at(-1)];
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4;
    const [a, b] = [frame(first)[k], frame(first)[n]];
    const normal = normalFor(a, b, frame(last)[k]);
    bar(out, a, frame(last)[k], thick, steel, detail === 0 && normal);
    bar(out, frame(last)[k], [x, tip, z], thick * 0.9, steel, detail < 2 && normal);
    const back = detail === 0 ? -0.08 : 0;
    flat(out, ...shift(normal, back, frame(last)[k], frame(last)[n]), normal, thick * 1.2);
    if (detail === 0) {
      if (k % 2) flat(out, ...shift(normal, back * 2, a, frame(last)[n]), normal, thick);
      continue;
    }
    const along = normalize(b.map((v, i) => v - a[i]));
    for (let i = 1; i < levels.length; i++) {
      const [p, q] = [frame(levels[i - 1]), frame(levels[i])];
      if (i < levels.length - 1) flat(out, q[k], q[n], normal, thick * 0.7);
      if (detail === 1) {
        flat(out, i % 2 ? p[k] : p[n], i % 2 ? q[n] : q[k], normal, thick * 0.7);
        continue;
      }
      const radius = Math.min(half * 0.7071, (levels[i] - levels[i - 1]) / 2) - thick * 0.3;
      const center = mix(mix(p[k], p[n], 0.5), mix(q[k], q[n], 0.5), 0.5);
      hoop(out, center, along, [0, 1, 0], radius, thick * 0.6, 10);
    }
  }
  if (detail === 2) bar(out, [x, last, z], [x, tip, z], thick * 0.8);
}
/** Half the width of the round shaft at a height. */
const GIRTH = [
  [14.6, 2.95],
  [18, 2.93],
  [28.3, 2.76],
  [35.5, 2.52],
  [46.5, 2.13],
  [55.5, 1.87],
  [67.5, 1.5],
];
const girth = (y) => {
  const i = Math.max(1, GIRTH.findIndex(([h]) => h >= y));
  const [[a, r], [b, s]] = [GIRTH[i - 1], GIRTH[i]];
  return r + ((s - r) * (y - a)) / (b - a);
};
/** Lower and upper edge of the ring bands, from photographs. */
const BANDS = [
  [33.2, 35.6],
  [37.3, 40],
  [41.8, 44.5],
  [46.5, 49.1],
  [51, 53.4],
  [55.5, 58.1],
  [60.3, 62.8],
  [65, 67.2],
];
const LOWER_RINGS = [17.6, 19.6, 21.6, 23.6, 25.6, 27.6, 29.6, 31.9];
function shaft(out, detail) {
  const on = (angle, y, r = girth(y)) => [r * Math.cos(angle), y, r * Math.sin(angle)];
  const eighth = Math.PI / 4;
  const ring = (y, width, count) => {
    for (let i = 0; i < count; i++) {
      const [a, b] = [i, i + 1].map((n) => (2 * Math.PI * n) / count + eighth / 2);
      const mid = on((a + b) / 2, 0, 1);
      flat(out, on(a, y), on(b, y), [mid[0], 0, mid[2]], width, steel);
    }
  };
  for (let i = 0; i < 8; i++) {
    const angle = eighth * (i + 0.5);
    const stops = detail === 0 ? [14.6, 35.5, 67.8] : [14.6, 28.3, 46.5, 67.8];
    for (let k = 1; k < stops.length; k++) {
      const r = (y) => (y > 67.5 ? 1.49 : girth(y));
      const [a, b] = [stops[k - 1], stops[k]];
      bar(
        out,
        on(angle, a, r(a)),
        on(angle, b, r(b)),
        [0.6, 0.24, 0.2][detail],
        steel,
        detail === 0 && on(angle, 0, 1).map((v, n) => (n === 1 ? 0 : v)),
      );
    }
    if (detail > 0)
      bar(out, on(angle + eighth / 2, 14.6), on(angle + eighth / 2, 35.6), detail === 1 ? 0.18 : 0.15);
  }
  if (detail === 0) {
    for (const [a, b] of BANDS) ring((a + b) / 2, 0.55, 8);
    for (const y of [20.6, 26.2, 31.9]) ring(y, 0.4, 8);
    return;
  }
  for (const y of LOWER_RINGS) ring(y, 0.2, detail === 1 ? 8 : 16);
  for (const [a, b] of BANDS) {
    for (const y of detail === 1 ? [a, b] : [a, (a + b) / 2, b]) ring(y, 0.2, detail === 1 ? 8 : 16);
    if (detail === 1) continue;
    for (let i = 0; i < 8; i++)
      for (const y of [a * 0.75 + b * 0.25, a * 0.25 + b * 0.75]) {
        const angle = eighth * (i + 1);
        const flatRadius = girth(y) * Math.cos(eighth / 2);
        const radius = Math.min(flatRadius * Math.tan(eighth / 2), (b - a) / 4) - 0.06;
        const across = [-Math.sin(angle), 0, Math.cos(angle)];
        hoop(out, on(angle, y, flatRadius), across, [0, 1, 0], radius, 0.12, 8);
      }
  }
  // The lattice of the lower shaft, between the sixteen posts.
  if (detail === 2)
    for (let k = 1; k < LOWER_RINGS.length; k++)
      for (let i = 0; i < 16; i++) {
        const [a, b] = [i, i + 1].map((n) => (eighth / 2) * n);
        const [y0, y1] = (i + k) % 2 ? [LOWER_RINGS[k - 1], LOWER_RINGS[k]] : [LOWER_RINGS[k], LOWER_RINGS[k - 1]];
        const mid = on((a + b) / 2, 0, 1);
        flat(out, on(a, y0), on(b, y1), [mid[0], 0, mid[2]], 0.09);
      }
}
/** The lantern on top: an open ring of posts around the bell, and the light. */
function lantern(out, detail) {
  const [r, low, high] = [0.95, 67.3, 70.2];
  const at = (i, y, s = r) => [s * Math.cos((Math.PI * i) / 4), y, s * Math.sin((Math.PI * i) / 4)];
  const step = detail === 0 ? 2 : 1;
  for (let i = 0; i < 8; i += step) {
    const thin = detail < 2 && at(i, 0, 1);
    bar(out, at(i, low), at(i, high), [0.36, 0.2, 0.13][detail], steel, thin);
    bar(out, at(i, high), at(i, 70.95, 0.3), [0.3, 0.16, 0.11][detail], steel, thin);
    for (const y of detail === 0 ? [high] : [67.6, 69.4, high]) {
      const mid = at(i + step / 2, 0, 1);
      flat(out, at(i, y), at(i + step, y), [mid[0], 0, mid[2]], detail === 0 ? 0.3 : 0.16, steel);
    }
  }
  const turn = (profile, count, color, slot) => {
    for (let k = 1; k < profile.length; k++)
      for (let i = 0; i < count; i++) {
        const p = ([s, y], n) => [
          s * Math.cos((2 * Math.PI * n) / count),
          y,
          s * Math.sin((2 * Math.PI * n) / count),
        ];
        quad4(out, slot, p(profile[k - 1], i + 1), p(profile[k - 1], i), p(profile[k], i), p(profile[k], i + 1), color);
      }
  };
  const count = [4, 6, 12][detail];
  turn(
    [
      [0.02, 70.85],
      [0.47, 71.1],
      [0.47, 71.5],
      [0.02, TOP],
    ],
    count,
    pale,
    'structure',
  );
  if (detail > 0)
    turn(
      [
        [0.02, 68.05],
        [0.62, 68.1],
        [0.42, 68.6],
        [0.3, 69.2],
        [0.02, 69.35],
      ],
      count,
      bronze,
      'structure',
    );
}

function make(out, detail) {
  for (const [sx, sz] of corners) {
    const [x, z] = [sx * FOOT, sz * FOOT];
    abox(out, 'base', [x - 1.5, -1.8, z - 1.5], [x + 1.5, 0.45, z + 1.5], stone);
    turret(
      out,
      [sx * 3.6, sz * 3.6],
      0.93,
      detail === 2 ? [14.3, 16, 17.8, 19.6, 21.3, 23] : [14.3, 17.2, 20.1, 23],
      25.1,
      detail,
      [0.3, 0.2, 0.17][detail],
    );
    // The pylon behind the foot and the open screen that ties it to the leg.
    const [px, pz] = [sx * 14.3, sz * 16.3];
    turret(out, [px, pz], 1.2, [0.3, 1.95, 3.6, 5.25], 8.3, detail, [0.3, 0.2, 0.17][detail]);
    if (detail === 0) continue;
    abox(out, 'base', [px - 1.3, -1.8, pz - 1.3], [px + 1.3, 0.35, pz + 1.3], stone);
    const [from, to] = [
      [px - sx * 0.3, pz - sz * 1],
      [sx * 11.95, sz * 12.35],
    ];
    const normal = normalize([to[1] - from[1], 0, from[0] - to[0]]);
    for (const y of [3.4, 5.15]) bar(out, [from[0], y, from[1]], [to[0], y, to[1]], 0.18);
    for (const t of detail === 1 ? [0.45] : [0.2, 0.4, 0.6, 0.8]) {
      const [u, v] = mix(from, to, t);
      flat(out, [u, 0.1, v], [u, 5.15, v], normal, 0.13, steel);
    }
  }
  legs(out, detail);
  arches(out, detail);
  shoulders(out, detail);
  cage(out, detail);
  shaft(out, detail);
  lantern(out, detail);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
