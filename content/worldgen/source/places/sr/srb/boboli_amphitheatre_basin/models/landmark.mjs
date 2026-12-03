import { readFileSync } from 'node:fs';
import {
  at,
  block,
  cap,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const [cx, cz] = site.center;
const granite = 'granite';
const base = 'base';
const colors = palette({
  granite: 'a1a69c',
  lip: 'b3b6aa',
  trough: '93998f',
  floor: '9aa096',
  relief: 'a6ab9e',
  stone: 'a3a092',
  molding: 'b2aea1',
});

export const surfaces = {
  granite: surface('trim', 'stone_granite', 0.92),
  base: surface('wall', 'stone_limestone_raw', 0.91),
};

// The profile rises up the outside wall, turns over the lip, and descends into the vessel.
const fullProfile = [
  [0.39, 0.817, 0.749],
  [0.45, 0.838, 0.773],
  [0.64, 0.863, 0.807],
  [1.34, 0.969, 0.952],
  [1.63, 0.986, 0.979],
  [1.68, 0.993, 0.989],
  [1.7, 1, 1],
  [1.735, 1, 1],
  [1.76, 0.994, 0.988],
  [1.76, 0.953, 0.912],
  [1.733, 0.947, 0.899],
  [1.63, 0.944, 0.89],
  [1.19, 0.885, 0.792],
  [0.83, 0.814, 0.707],
  [0.69, 0.761, 0.651],
  [0.636, 0.712, 0.594],
];
const profiles = [
  [0, 2, 4, 7, 9, 12, 15],
  [0, 1, 3, 4, 6, 8, 9, 11, 13, 15],
  [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 14, 15],
  fullProfile.map((_, i) => i),
];

function outline(level) {
  const src = site.rawOutline;
  const points = level === 0 ? src.filter((_, i) => ![3, 6, 9, 11, 13].includes(i)) : src;
  if (level < 2) return points;
  const cuts = level === 2 ? 2 : 3;
  return points.flatMap((point, i) => {
    const end = points[(i + 1) % points.length];
    if (Math.abs(end[0] - point[0]) > 2.5) return [point];
    const prev = points.at(i - 1),
      after = points[(i + 2) % points.length];
    const section = Math.hypot(end[0] - point[0], end[1] - point[1]);
    const tangent = (a, b) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return a.map((v, j) => ((b[j] - v) * section) / d);
    };
    const m0 = tangent(prev, end),
      m1 = tangent(point, after);
    return Array.from({ length: cuts }, (_, j) => {
      const t = j / cuts,
        t2 = t * t,
        t3 = t2 * t;
      return point.map(
        (v, axis) =>
          (2 * t3 - 3 * t2 + 1) * v +
          (t3 - 2 * t2 + t) * m0[axis] +
          (-2 * t3 + 3 * t2) * end[axis] +
          (t3 - t2) * m1[axis],
      );
    });
  });
}

function section(points, [y, sx, sz]) {
  return points.map(([x, z]) => [cx + (x - cx) * sx, y, cz + (z - cz) * sz]);
}

function skin(out, rings, slot, colorAt) {
  for (let i = 1; i < rings.length; i++) {
    const outer = rings[i - 1],
      inner = rings[i];
    for (let j = 0; j < outer.length; j++) {
      const k = (j + 1) % outer.length;
      const a = outer[j],
        b = outer[k],
        c = inner[k],
        d = inner[j];
      const normal = [b[2] - a[2], 0, a[0] - b[0]];
      // The ring winds clockwise in x/z. Switch sides locally when the skin folds into the bowl.
      const outward = normal.map((v) => -v);
      const u = (a[1] + b[1]) * 0.5,
        v = (c[1] + d[1]) * 0.5;
      const target = Math.abs(v - u) < 0.01 ? up : v > u ? outward : normal;
      const col = colorAt(i - 1);
      face(out, slot, [a, b, c], target, col);
      face(out, slot, [a, c, d], target, col);
    }
  }
}

function vessel(out, level) {
  const boundary = outline(level),
    indices = profiles[level];
  const rings = indices.map((index) => section(boundary, fullProfile[index]));
  skin(out, rings, granite, (index) => {
    const row = indices[index];
    return row < 4 ? colors.granite : row < 9 ? colors.lip : colors.trough;
  });
  cap(
    out,
    granite,
    rings.at(-1).map(([x, y, z]) => [x, z]),
    fullProfile.at(-1)[0],
    colors.floor,
  );
  const bottom = rings[0].map(([x, y, z]) => [x, z]);
  const sides = bottom.map((p) => at(p, fullProfile[0][0]));
  // Close the underside without sealing the opening above.
  for (let j = 0; j < sides.length; j++)
    face(
      out,
      granite,
      [[cx, fullProfile[0][0], cz], sides[j], sides[(j + 1) % sides.length]],
      [0, -1, 0],
      colors.granite,
    );
}

function plinth(out, level) {
  block(out, base, cx - 2.91, -0.13, cz - 1.3, 5.82, 0.3, 2.6, colors.stone);
  const ends = level === 0 ? [-2.58] : [-2.6, 1.43];
  for (const x of ends) {
    const width = level === 0 ? 5.16 : 1.17;
    block(out, base, cx + x, 0.16, cz - 1.18, width, 0.17, 2.36, colors.stone);
    block(out, base, cx + x - 0.04, 0.32, cz - 1.24, width + 0.08, 0.085, 2.48, colors.molding);
  }
}

function surfacePoint(x, y, offset, side) {
  const rings = fullProfile.slice(0, 8);
  const i = Math.max(0, rings.findIndex((row) => row[0] >= y) - 1);
  const a = rings[i],
    b = rings[i + 1],
    t = (y - a[0]) / (b[0] - a[0]);
  const scale = mix(a[2], b[2], t);
  // The long faces vary a few cm between their measured end slopes.
  const line = side > 0 ? site.rawOutline.slice(0, 2) : site.rawOutline.slice(7, 9);
  const z = mix(line[0][1], line[1][1], (x - line[0][0]) / (line[1][0] - line[0][0]));
  return [x, y, cz + (z - cz) * scale + side * offset];
}

function tube(out, path, side, radius, segments, col) {
  const rings = path.map(([x, y, z], i) => {
    const p = path[Math.max(0, i - 1)],
      n = path[Math.min(path.length - 1, i + 1)];
    const tangent = [n[0] - p[0], n[1] - p[1]];
    const length = Math.hypot(...tangent);
    return Array.from({ length: segments }, (_, j) => {
      const theta = (Math.PI * 2 * j) / segments,
        off = Math.cos(theta) * radius;
      return [
        x - (tangent[1] * off) / length,
        y + (tangent[0] * off) / length,
        z + side * radius * Math.sin(theta),
      ];
    });
  });
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < segments; j++) {
      const k = (j + 1) % segments;
      const [a, b, c, d] = [rings[i - 1][j], rings[i - 1][k], rings[i][k], rings[i][j]];
      const center = path[i - 1];
      const normal = a.map((v, index) => v - center[index]);
      face(out, granite, [a, b, c], normal, col);
      face(out, granite, [a, c, d], normal, col);
    }
}

function handles(out, level) {
  const steps = [0, 8, 13, 18][level],
    sides = [0, 3, 5, 6][level];
  for (const side of [-1, 1])
    for (const x of [cx - 1.86, cx + 1.86]) {
      const points = [
        [-0.19, 1.67],
        [0.19, 1.67],
        [0.115, 1.47],
        [-0.115, 1.47],
      ].map(([a, y]) => surfacePoint(x + a, y, 0.038, side));
      face(out, granite, points, [0, 0, side], colors.relief);
      for (let i = 0; i < points.length; i++) {
        const j = (i + 1) % points.length;
        const p = points[i],
          q = points[j];
        face(
          out,
          granite,
          [p, q, [q[0], q[1], q[2] - side * 0.043], [p[0], p[1], p[2] - side * 0.043]],
          [q[1] - p[1], p[0] - q[0], 0],
          colors.granite,
        );
      }
      const path = Array.from({ length: steps + 1 }, (_, j) => {
        const theta = (Math.PI * j) / steps;
        return surfacePoint(
          x + Math.cos(theta) * 0.16,
          1.498 - Math.sin(theta) * 0.25,
          0.039,
          side,
        );
      });
      tube(out, path, side, 0.035, sides, colors.relief);
    }
}

function mask(out, level) {
  const x0 = cx,
    y0 = 0.76,
    side = 1;
  const n = level === 1 ? 9 : level === 2 ? 15 : 22;
  const m = level === 1 ? 3 : level === 2 ? 5 : 9;
  const swell = (x, y, a, b, sx, sy) =>
    Math.max(0, 1 - Math.pow((x - a) / sx, 2) - Math.pow((y - b) / sy, 2));
  function sculpt(x, y) {
    let h = 0.005 + 0.054 * swell(x, y, 0, 0.001, 0.238, 0.335);
    h += 0.085 * swell(x, y, 0, -0.021, 0.063, 0.115);
    h += 0.032 * swell(x, y, 0, -0.129, 0.118, 0.06);
    for (const s of [-1, 1]) {
      h += 0.037 * swell(x, y, 0.104 * s, 0.079, 0.101, 0.048);
      h += 0.018 * swell(x, y, 0.127 * s, -0.022, 0.088, 0.071);
      h -= 0.031 * swell(x, y, 0.101 * s, 0.035, 0.085, 0.036);
    }
    h -= 0.02 * swell(x, y, 0, -0.139, 0.107, 0.024);
    return surfacePoint(x0 + x, y0 + y, h, side);
  }
  const rings = Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const t = (Math.PI * 2 * j) / n,
        r = (i + 1) / m;
      return sculpt(Math.sin(t) * 0.235 * r, Math.cos(t) * 0.31 * r);
    }),
  );
  const center = sculpt(0, 0);
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n;
    face(out, granite, [center, rings[0][j], rings[0][k]], [0, 0, 1], colors.relief);
    for (let i = 1; i < m; i++) {
      const a = rings[i - 1],
        b = rings[i];
      face(out, granite, [a[j], b[j], b[k]], [0, 0, 1], colors.relief);
      face(out, granite, [a[j], b[k], a[k]], [0, 0, 1], colors.relief);
    }
  }
  if (level < 2) return;
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const y = y0 - 0.215 + i * 0.072;
      const length = level === 2 ? 5 : 8;
      const hair = Array.from({ length }, (_, j) => {
        const t = j / (length - 1);
        return surfacePoint(
          x0 + s * (0.217 + Math.sin(Math.PI * t) * 0.079),
          y + (t - 0.5) * 0.073,
          0.035 + 0.016 * Math.sin(Math.PI * t),
          side,
        );
      });
      tube(out, hair, side, 0.021, level === 2 ? 4 : 6, colors.relief);
    }
}

function build(out, level) {
  vessel(out, level);
  plinth(out, level);
  if (level > 0) {
    handles(out, level);
    mask(out, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
