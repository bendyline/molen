import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  rock: surface('wall', 'stone_sandstone_raw', 0.98),
  fresh: surface('trim', 'stone_sandstone_raw', 0.94),
  repair: surface('wall', 'stone_ashlar', 0.95),
  path: surface('foundation', 'stone_limestone_raw', 0.98),
  mortar: surface('foundation', 'stone_ashlar', 0.95),
  doorway: {
    slot: 'door',
    localRef: 'color:#42494d',
    name: 'Painted blue-gray entrance',
    roughness: 0.84,
  },
  shade: { slot: 'window', localRef: 'color:#463c31', name: 'Shadowed tuff recess', roughness: 1 },
};
const C = palette({
  gray: 'c3b8a5',
  cream: 'cfc0aa',
  dark: '9c907d',
  creamStone: 'c2b39d',
  mortar: 'a6957c',
  old: 'ac9f8c',
  shade: '665c4e',
  blue: '5b6970',
  hardware: '565249',
});
const {
  axis: [U, V],
} = JSON.parse(readFileSync(new URL('../elnazar-plan.json', import.meta.url), 'utf8'));
const transform = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const tint = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const PI = Math.PI,
  TURN = 2 * PI;
const noise = (i, j) => ((((i * 947 + j * 277 + i * j * 97 + 419) % 1429) + 1429) % 1429) / 1429;
const profile = [
  [-2, 5.36, 4.85, -0.34, -0.43],
  [-0.72, 5.29, 4.72, -0.32, -0.4],
  [0.52, 4.91, 4.4, -0.37, -0.34],
  [1.72, 4.55, 4.31, -0.32, -0.37],
  [2.7, 4.39, 4.11, -0.24, -0.36],
  [3.84, 4.93, 4.64, -0.31, -0.42],
  [4.93, 4.7, 4.37, -0.25, -0.42],
  [6.32, 4.16, 3.9, -0.14, -0.37],
  [8.1, 3.51, 3.13, -0.19, -0.27],
  [9.95, 2.78, 2.57, -0.24, -0.22],
  [11.45, 2.32, 1.9, -0.34, -0.4],
  [12.86, 1.6, 1.29, -0.4, -0.44],
  [13.82, 0.96, 0.81, -0.47, -0.5],
  [14.2, 0.55, 0.49, -0.63, -0.53],
];
const rockBands = [
  -0.45, 0.87, 1.6, 2.9, 3.4, 3.74, 5.45, 6.8, 7.6, 8.4, 9.1, 10.5, 10.9, 11.8, 12.25, 13.45,
];
const openings = [
  { angle: 1.42, halfWidth: 0.171, bottom: 7.25, spring: 8.2, top: 8.8, depth: 1.0, pane: 'shade' },
  {
    angle: 1.435,
    halfWidth: 0.139,
    bottom: 1.94,
    spring: 3.34,
    top: 3.92,
    depth: 0.76,
    pane: 'doorway',
  },
];
const perimeter = (angle) => {
  return (
    1 +
    0.058 * Math.sin(3 * angle + 0.32) +
    0.038 * Math.cos(5 * angle + 1.2) +
    0.022 * Math.cos(8 * angle - 0.58)
  );
};
function point(a, y, depth = 0) {
  const hi = Math.min(
    profile.length - 1,
    Math.max(
      1,
      profile.findIndex((row) => row[0] >= y),
    ),
  );
  const bottom = profile[hi - 1],
    top = profile[hi];
  const f = Math.max(0, Math.min(1, (y - bottom[0]) / (top[0] - bottom[0])));
  const [rx, rz, x, z] = bottom.slice(1).map((v, k) => mix(v, top[k + 1], f));
  const wave =
    perimeter(a) + 0.033 * Math.sin(a * 11 + y * 0.68) + 0.015 * Math.cos(a * 16 - y * 0.49);
  const seam = Math.max(0, 1 - Math.abs(y - 3.73) / 0.43) * (0.18 + 0.11 * Math.cos(a * 3 - 0.45));
  const erosion =
    (0.07 * Math.cos(a * 13 + y * 0.65) + 0.065 * Math.sin(2 * a - y * 1.03)) *
    Math.min(1, (14.21 - y) * 0.61);
  const knob = y > 12.85 ? Math.max(0, (y - 12.85) / 1.35) * 0.34 * Math.cos(a * 2 - 0.16) : 0;
  return [
    x + Math.cos(a) * (rx * wave + seam - depth + erosion),
    y + knob,
    z + Math.sin(a) * (rz * wave + seam - depth + erosion),
  ];
}
const normal = (a) => [Math.cos(a), 0.1, Math.sin(a)];
function rotated(out) {
  return {
    addTriangle(slot, ref, p, n, u, c) {
      out.addTriangle(slot, ref, p.map(transform), transform(n), u, c);
    },
    addQuad(slot, ref, p, n, u, c) {
      out.addQuad(slot, ref, p.map(transform), transform(n), u, c);
    },
    addConvexPolygon(slot, ref, p, n, u, c) {
      out.addConvexPolygon(slot, ref, p.map(transform), transform(n), u, c);
    },
  };
}
const bb = (angle, y) => [angle * 3.3, y];
function panel(out, key, low, high, color) {
  const points = [point(...low[0]), point(...high[0]), point(...high[1]), point(...low[1])];
  const flat = Array.from(new Set(points.map((p) => p.join('/'))), (s) => s.split('/').map(Number));
  const n = normal((low[0][0] + low[1][0] + high[0][0] + high[1][0]) / 4);
  if (flat.length === 3) {
    face(out, key, flat, n, color);
    return;
  }
  out.addQuad(
    key,
    'metric:uv',
    points,
    n,
    [bb(...low[0]), bb(...high[0]), bb(...high[1]), bb(...low[1])],
    color,
  );
}
const levels = ([low, high], divs) =>
  Array.from({ length: divs + 1 }, (_, i) => mix(low, high, i / divs));
const archWidth = (w, y) => {
  if (y <= w.spring) return w.halfWidth;
  const t = (y - w.spring) / (w.top - w.spring);
  return w.halfWidth * Math.sqrt(Math.max(0, 1 - t * t));
};
const archPoints = (w, lod) => [
  w.bottom,
  w.spring,
  ...Array.from({ length: [3, 5, 9, 12][lod] }, (_, i) => {
    const angle = ((i + 1) * PI) / 2 / [3, 5, 9, 12][lod];
    return mix(w.spring, w.top, Math.sin(angle));
  }),
];
function rockField(out, light, start, end, bottom, top, columns, rows) {
  for (let j = 0; j < rows; j++) {
    const lowY = mix(bottom, top, j / rows),
      highY = mix(bottom, top, (j + 1) / rows);
    const lo = [start(lowY), end(lowY)],
      hi = [start(highY), end(highY)];
    const [L, H] = [levels(lo, columns), levels(hi, columns)];
    for (let i = 0; i < columns; i++) {
      const wear = noise(i + light, j + Math.round(bottom * 17));
      const shade = Math.sin((L[i] + L[i + 1]) * 2.8 + lowY * 0.48);
      const warm = tint(C.gray, C.cream, 0.32 + shade * 0.27);
      const color = tint(warm, C.dark, 0.057 + wear * 0.077);
      panel(
        out,
        'rock',
        [
          [L[i], lowY],
          [L[i + 1], lowY],
        ],
        [
          [H[i], highY],
          [H[i + 1], highY],
        ],
        color,
      );
    }
  }
}
function cavity(out, w, lod) {
  const ys = archPoints(w, lod);
  for (let i = 1; i < ys.length; i++) {
    const low = ys[i - 1],
      high = ys[i],
      a = archWidth(w, low),
      b = archWidth(w, high);
    panel(
      out,
      w.pane,
      [
        [w.angle - a, low, w.depth],
        [w.angle + a, low, w.depth],
      ],
      [
        [w.angle - b, high, w.depth],
        [w.angle + b, high, w.depth],
      ],
      w.pane === 'doorway' ? C.blue : C.shade,
    );
    for (const sign of [-1, 1]) {
      const lowA = w.angle + sign * a,
        highA = w.angle + sign * b;
      const n = [Math.sin(w.angle) * sign, 0, -Math.cos(w.angle) * sign];
      face(
        out,
        'fresh',
        [
          point(lowA, low),
          point(highA, high),
          point(highA, high, w.depth),
          point(lowA, low, w.depth),
        ],
        n,
        C.dark,
      );
    }
    if (i === 1) {
      face(
        out,
        'fresh',
        [
          point(w.angle - a, low),
          point(w.angle + a, low),
          point(w.angle + a, low, w.depth),
          point(w.angle - a, low, w.depth),
        ],
        up,
        C.creamStone,
      );
    }
  }
}
function rock(out, lod) {
  const sections = Array.from(
    new Set([
      ...profile.map((row) => row[0]),
      ...(lod > 0 ? rockBands : []),
      ...openings.flatMap((w) => archPoints(w, lod)),
    ]),
  ).sort((a, b) => a - b);
  for (let j = 1; j < sections.length; j++) {
    const low = sections[j - 1],
      high = sections[j],
      middle = (low + high) / 2;
    const open = openings.find((w) => middle > w.bottom && middle < w.top);
    const rows = lod > 1 && high - low > 0.85 ? Math.ceil((high - low) / 0.66) : 1;
    const full = [17, 24, 52, 76][lod];
    if (open) {
      const lo = (y) => open.angle - archWidth(open, y),
        hi = (y) => open.angle + archWidth(open, y);
      rockField(out, 13, hi, () => PI, low, high, Math.ceil(full * 0.24), rows);
      rockField(out, 31, () => -PI, lo, low, high, Math.floor(full * 0.76), rows);
    } else {
      rockField(
        out,
        17,
        () => -PI,
        () => PI,
        low,
        high,
        full,
        rows,
      );
    }
  }
  for (const w of openings) cavity(out, w, lod);
  const peak = profile.at(-1);
  const cap = [peak[3], peak[0] - 0.045, peak[4]];
  const cols = [17, 24, 52, 76][lod];
  for (let i = 0; i < cols; i++) {
    const a = (i * TURN) / cols - PI,
      b = ((i + 1) * TURN) / cols - PI;
    face(out, 'rock', [cap, point(a, peak[0]), point(b, peak[0])], up, C.creamStone);
  }
}

function stones(out, x0, x1, z, low, high, lod) {
  block(out, 'repair', x0, low, z, x1 - x0, high - low, 0.36, C.creamStone);
  if (lod === 0) return;
  const rows = Math.floor((high - low) / 0.28);
  for (let i = 0; i < rows; i++) {
    const y = low + i * 0.28 + 0.035;
    let x = x0 + 0.02;
    for (let j = 0; x < x1 - 0.1; j++) {
      const size = Math.min(x1 - x - 0.018, 0.35 + noise(i, j) * 0.36);
      block(
        out,
        'mortar',
        x,
        y,
        z + 0.353,
        size,
        0.22,
        0.026,
        tint(C.creamStone, C.dark, noise(i, j) * 0.44),
      );
      x += size + 0.035;
    }
  }
}
function stairs(out, lod) {
  const run = 6.1;
  const count = [5, 10, 20, 20][lod];
  const width = 1.57,
    front = 5.1,
    x0 = 0.65;
  const top = 1.94,
    bottom = -1.12;
  for (let i = 0; i < count; i++) {
    const x = x0 + (i * run) / count;
    const y = mix(top, bottom, i / count);
    block(
      out,
      'path',
      x,
      -1.63,
      front,
      run / count + 0.004,
      y + 1.63,
      width,
      tint(C.creamStone, C.old, noise(i, 3) * 0.34),
    );
    if (lod > 1) {
      block(
        out,
        'fresh',
        x + run / count - 0.026,
        y - 0.1,
        front - 0.014,
        0.029,
        0.107,
        width + 0.023,
        tint(C.creamStone, C.old, noise(i, 19) * 0.27),
      );
    }
  }
  block(out, 'path', -0.38, -1.52, 3.63, 1.03, 3.46, 3.05, C.creamStone);
  if (lod > 1) {
    const height = 0.22;
    for (let i = 0; i < 14; i++) {
      const y = -1.12 + i * height;
      const t = (top - y - height) / (top - bottom);
      const end = x0 + ((Math.min(count - 1, Math.floor(t * count)) + 1) * run) / count - 0.017;
      if (end <= x0) continue;
      let x = -0.36;
      for (let j = 0; x < end - 0.05; j++) {
        const stone = Math.min(end - x, 0.22 + noise(i, j) * 0.45);
        const z = front + width + 0.011 + noise(j, i) * 0.019;
        const color = tint(C.creamStone, C.dark, noise(i, j + 43) * 0.46);
        face(
          out,
          'mortar',
          [
            [x, y, z],
            [x + stone, y, z],
            [x + stone, y + height - 0.025, z],
            [x, y + height - 0.025, z],
          ],
          [0, 0, 1],
          color,
        );
        x += stone + 0.024;
      }
    }
  }
  stones(out, -5.5, -0.39, 4.42, -1.1, 1.56, lod);
  stones(out, -4.86, -0.38, 4.7, -1.14, 0.44, lod);
  block(out, 'mortar', -5.61, 1.56, 4.38, 5.33, 0.14, 0.47, C.creamStone);
  block(out, 'mortar', 0.63, -1.26, 6.56, 6.39, 0.35, 0.31, C.old);
}
function build(builder, lod) {
  const out = rotated(builder);
  rock(out, lod);
  stairs(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
