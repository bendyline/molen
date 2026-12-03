import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.95),
  trim: surface('trim', 'brick_stack', 0.94),
  dome: surface('roof', 'brick_longformat', 0.96),
  tile: surface('trim', 'brick_glazed', 0.81, 0.025),
  limestone: surface('foundation', 'stone_limestone_raw', 0.96),
  grille: surface('window', 'stone_limestone_raw', 0.96),
  opening: {
    slot: 'door',
    localRef: 'color:#514638',
    name: 'Dark recessed entrance',
    roughness: 0.96,
  },
  slit: { slot: 'window', localRef: 'color:#5a5041', name: 'Deep wall aperture', roughness: 1 },
};
const C = palette({
  cream: 'c4ad91',
  pale: 'd5c1a4',
  terra: 'bc9d7e',
  red: 'ad8a6b',
  light: 'dfd3b8',
  dark: '8b725d',
  shadow: '75614d',
  over: 'b79d80',
  tile: '4e9eaf',
  blue: '4b8396',
  highlight: '8cb5bb',
  plinth: 'c3b59d',
});
const {
  axis: [U, V],
  upperStep: threshold,
  lowerStep,
} = JSON.parse(readFileSync(new URL('../kubra-plan.json', import.meta.url), 'utf8'));
const TAU = 2 * Math.PI;
const shade = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const noise = (i, j) => ((((i * 401 + j * 719 + i * j * 67 + 737) % 1481) + 1481) % 1481) / 1481;
const pos = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const forward = [0, 0, 1];
const bottom = -1.08;
const body = [
  [-6.23, 6.21, -13.65, 0.25, 8.08],
  [-11.48, 11.49, 0.15, 9.96, 6.67],
];
const rooms = [
  [0, -7.04, 8.08, 6.02, 7.07],
  [-7.02, 4.64, 6.67, 4.04, 4.43],
  [6.99, 4.71, 6.67, 4.07, 4.51],
  [0, 4.15, 6.67, 2.82, 3.02],
];
function rotate(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(pos), pos(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(pos), pos(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(pos), pos(n), u, c);
    },
  };
}
const rect = (xmin, xmax, ymin, ymax) => [
  [xmin, ymin],
  [xmax, ymin],
  [xmax, ymax],
  [xmin, ymax],
];
function fill(out, key, around, holes, project, n, c) {
  const all = around.concat(...holes);
  let at = around.length;
  const gaps = holes.map((h) => {
    const i = at;
    at += h.length;
    return i;
  });
  const faces = earcut(all.flat(), gaps);
  for (let i = 0; i < faces.length; i += 3)
    face(
      out,
      key,
      faces.slice(i, i + 3).map((k) => project(all[k])),
      n,
      c,
    );
}
function reveal(out, key, ring, front, back, n, color) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    face(out, key, [front(a), front(b), back(b), back(a)], n(a, b, i), color);
  }
}
function lattice(out, wall, n, opening, lod) {
  const [a, b] = opening,
    [u, v] = opening.at(-1),
    gap = 0.105;
  const left = a[0],
    right = b[0],
    low = a[1],
    top = v;
  const rim = rect(left - gap, right + gap, low - gap, top + gap);
  fill(out, 'grille', rim, [opening], wall(0.046), n, C.light);
  fill(out, 'slit', opening, [], wall(-0.161), n, C.shadow);
  if (lod === 0) return;
  const rows = [0, 3, 6, 8][lod],
    cols = [0, 3, 5, 7][lod];
  const delta = (right - left) / cols;
  const y = (top - low) / rows;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const x = left + j * delta,
        y0 = low + i * y;
      const panel = rect(x, x + delta, y0, y0 + y);
      const mid = x + delta / 2,
        c = y0 + y / 2,
        w = delta * 0.27,
        h = y * 0.31;
      fill(
        out,
        'grille',
        panel,
        [
          [
            [mid - w, c],
            [mid, c + h],
            [mid + w, c],
            [mid, c - h],
          ],
        ],
        wall(-0.042),
        n,
        C.light,
      );
    }
  }
}
function exterior(out, i, plan, lod) {
  const [x0, x1, z0, z1, top] = plan;
  const bottom2 = bottom;
  for (const side of [-1, 1]) {
    const x = side < 0 ? x0 : x1,
      n = [side, 0, 0];
    const q =
      (offset) =>
      ([z, y]) => [x + side * offset, y, z];
    const mid = i === 0 ? -8.2 : 5.0;
    const opening = rect(
      mid - (i === 0 ? 0.89 : 0.56),
      mid + (i === 0 ? 0.89 : 0.56),
      top - 2.65,
      top - 1.3,
    );
    fill(
      out,
      'wall',
      rect(z0, z1, bottom2, top),
      [opening],
      q(0),
      n,
      shade(C.cream, C.pale, i * 0.18),
    );
    lattice(out, q, n, opening, lod);
    block(out, 'trim', x - 0.064, top - 0.11, z0, 0.132, 0.19, z1 - z0, C.over);
  }
  const back = [0, 0, -1];
  face(
    out,
    'wall',
    [
      [x0, bottom2, z0],
      [x1, bottom2, z0],
      [x1, top, z0],
      [x0, top, z0],
    ],
    back,
    C.cream,
  );
  const roofAreas =
    i === 0
      ? [[x0, x1, z0, z1]]
      : [
          [x0, x1, z0, 7.3],
          [x0, -4.3, 7.3, z1],
          [4.3, x1, 7.3, z1],
        ];
  for (const [left, right, rear, front] of roofAreas)
    face(
      out,
      'wall',
      [
        [left, top, rear],
        [right, top, rear],
        [right, top, front],
        [left, top, front],
      ],
      up,
      C.cream,
    );
  if (i === 0) {
    face(
      out,
      'wall',
      [
        [x0, bottom2, z1],
        [x1, bottom2, z1],
        [x1, top, z1],
        [x0, top, z1],
      ],
      forward,
      C.cream,
    );
  } else {
    const door = rect(-8.86, -7.02, 0.78, 3.73);
    const left = rect(-8.63, -7.29, 4.41, 5.7);
    const right = rect(6.98, 8.48, 4.4, 5.77);
    const front =
      (z) =>
      ([x, y]) => [x, y, z1 + z];
    fill(out, 'wall', rect(x0, -4.3, bottom2, top), [door, left], front(0), forward, C.cream);
    fill(out, 'wall', rect(4.3, x1, bottom2, top), [right], front(0), forward, C.cream);
    fill(out, 'opening', door, [], front(-0.34), forward, C.shadow);
    reveal(
      out,
      'trim',
      door,
      front(0),
      front(-0.34),
      (_a, _b, i) => [up, [-1, 0, 0], [0, -1, 0], [1, 0, 0]][i],
      C.over,
    );
    lattice(out, front, forward, left, lod);
    lattice(out, front, forward, right, lod);
    block(out, 'trim', -8.96, 3.74, z1 + 0.04, 2.07, 0.16, 0.17, C.over);
    block(out, 'trim', x0, top - 0.12, z1 - 0.026, x1 - x0, 0.18, 0.133, C.over);
  }
}
function dome(out, room, lod) {
  const [x, z, base, radius, height] = room;
  const n = [14, 25, 40, 56][lod],
    rings = [5, 8, 13, 19][lod];
  const r = (t) => radius * Math.pow(1 - Math.min(0.9998, t) * Math.min(0.9998, t), 0.64);
  const point = (a, t, depth = 0) => [
    x + (r(t) + depth) * Math.cos(a),
    base + t * height,
    z + (r(t) + depth) * Math.sin(a),
  ];
  for (let row = 0; row < rings; row++) {
    const low = row / rings,
      high = (row + 1) / rings,
      r0 = r(low),
      r1 = r(high),
      y0 = base + low * height,
      y1 = base + high * height;
    const slope = (r0 - r1) / (y1 - y0),
      scale = Math.hypot(1, slope);
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        b = ((i + 1) * TAU) / n,
        m = (a + b) / 2;
      out.addQuad(
        'dome',
        'metric:uv',
        [point(a, low), point(a, high), point(b, high), point(b, low)],
        [Math.cos(m) / scale, slope / scale, Math.sin(m) / scale],
        [
          [a * r0, y0],
          [a * r1, y1],
          [b * r1, y1],
          [b * r0, y0],
        ],
        shade(C.cream, C.over, 0.15 + noise(i, row) * 0.22),
      );
    }
  }
  const cap = Array.from({ length: n }, (_, i) => point((i * TAU) / n, 1));
  face(out, 'dome', cap, up, C.pale);
  if (lod > 0) {
    const ledges = height > 6 ? 6 : 4;
    for (let row = 0; row < ledges; row++) {
      const t = 0.2 + row * 0.105;
      const steps = Math.round(r(t) * [1, 4.0, 5.6, 6.0][lod]);
      for (let i = 0; i < steps; i++) {
        const a = ((i + (row % 2) * 0.41) * TAU) / steps,
          w = 0.108 / r(t);
        const c = shade(C.red, C.dark, noise(i, row) * 0.66);
        const bottomA = point(a - w, t - 0.012, -0.039),
          bottomB = point(a + w, t - 0.012, -0.039);
        const tipA = point(a - w, t - 0.004, 0.121),
          tipB = point(a + w, t - 0.004, 0.121);
        const highA = point(a - w, t + 0.014, 0.092),
          highB = point(a + w, t + 0.014, 0.092);
        face(out, 'trim', [bottomA, bottomB, tipB, tipA], [0, -1, 0], c);
        face(out, 'trim', [tipA, tipB, highB, highA], [Math.cos(a), 0.4, Math.sin(a)], c);
        if (lod > 1)
          face(
            out,
            'trim',
            [highA, highB, point(a + w, t + 0.024, -0.048), point(a - w, t + 0.024, -0.048)],
            up,
            C.pale,
          );
      }
    }
  }
}
const arch = (center, bl, spring, peak, width, n) => {
  const right = Array.from({ length: n + 1 }, (_, i) => {
    const a = i / n;
    return [center + width * (1 - a), mix(spring, peak, Math.sin(a * Math.PI * 0.5))];
  });
  return [
    [center - width, bl],
    [center + width, bl],
    ...right,
    ...right
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [2 * center - x, y]),
  ];
};
const lean = (y) => 0.038 * Math.max(0, y);
function portal(out, lod) {
  const Z = 10.13,
    back = 7.29,
    H = 14.63,
    half = 4.37,
    base = threshold;
  const section = rect(-half, half, bottom, H);
  const mouth = arch(0, base, 7.11, 11.29, 2.38, [3, 6, 9, 13][lod]);
  const front =
    (d = 0) =>
    ([x, y]) => [x, y, Z + lean(y) + d];
  const deep = ([x, y]) => [x, y, back + 0.07 + lean(y) * 0.15];
  fill(out, 'wall', section, [mouth], front(), forward, C.terra);
  reveal(
    out,
    'trim',
    mouth,
    front(),
    deep,
    ([x, y], q, i) => (i === 0 ? up : [-Math.sign(x), y > 7 ? -0.35 : 0, 0.15]),
    C.over,
  );
  const inner = rect(-1.66, 1.66, base, 4.3);
  const leaf = ([x, y]) => [x, y, back - 0.077];
  fill(out, 'trim', mouth, [inner], deep, forward, C.dark);
  fill(out, 'opening', inner, [], leaf, forward, C.shadow);
  reveal(
    out,
    'trim',
    inner,
    deep,
    leaf,
    (_a, _b, i) => [up, [-1, 0, 0], [0, -1, 0], [1, 0, 0]][i],
    C.over,
  );
  if (lod > 0) {
    const count = [3, 6, 9, 13][lod];
    const inset = arch(0, base, 7.05, 11.03, 2.18, count);
    const edge = arch(0, base, 7.07, 11.14, 2.28, count);
    const inlay = ([x, y]) => {
      const [a, b, z] = deep([x, y]);
      return [a, b, z + 0.034];
    };
    for (let i = 2; i < edge.length - 1; i++)
      face(out, 'tile', [edge[i], edge[i + 1], inset[i + 1], inset[i]].map(inlay), forward, C.blue);
  }
  for (const s of [-1, 1]) {
    face(
      out,
      'wall',
      [
        [s * half, bottom, back],
        [s * half, bottom, Z],
        [s * half, H, Z + lean(H)],
        [s * half, H, back],
      ],
      [s, 0, 0],
      C.pale,
    );
    const x = s * (half + 0.01);
    const side = ([z, y]) => [x, y, z + 0.025 * y];
    const o1 = rect(8.12, 8.58, 5.97, 7.58),
      o2 = rect(8.05, 8.56, 9.2, 12.36);
    fill(out, 'tile', o1, [], side, [s, 0, 0], C.tile);
    fill(out, 'tile', o2, [], side, [s, 0, 0], C.blue);
  }
  face(
    out,
    'wall',
    [
      [-half, H, back],
      [half, H, back],
      ...[
        [half, H],
        [-half, H],
      ].map(front()),
    ],
    up,
    C.terra,
  );
  face(
    out,
    'wall',
    [
      [-half, 6.6, back],
      [-half, H, back],
      [half, H, back],
      [half, 6.6, back],
    ],
    [0, 0, -1],
    C.over,
  );
  const cornice = lod === 0 ? 8 : lod === 1 ? 18 : 31;
  for (let i = 0; i < cornice; i++) {
    const x = -half + ((i + 0.25) * 2 * half) / cornice,
      y = H + noise(i, 9) * 0.2;
    face(
      out,
      'trim',
      [
        [x, y - 0.2],
        [x + 0.2, y - 0.21],
        [x + 0.23, y + 0.39],
        [x - 0.03, y + 0.41],
      ].map(front(0.13)),
      forward,
      shade(C.over, C.red, noise(i, 8) * 0.5),
    );
    if (lod > 1) {
      const a = [x, y - 0.2],
        b = [x + 0.2, y - 0.21],
        c = [x + 0.23, y + 0.39],
        d = [x - 0.03, y + 0.41];
      face(
        out,
        'trim',
        [front(0.13)(a), front(0.13)(b), front(-0.031)(b), front(-0.031)(a)],
        [0, -1, 0],
        C.over,
      );
      face(
        out,
        'trim',
        [front(0.13)(c), front(0.13)(d), front(-0.031)(d), front(-0.031)(c)],
        up,
        C.pale,
      );
    }
  }
  const upper = [12.14, 13.26, 14.02];
  for (const y of upper) {
    const band = rect(-3.73, 3.72, y, y + 0.19);
    fill(out, 'tile', band, [], front(0.041 + y * 0.0009), forward, C.tile);
    if (lod > 1) {
      for (let j = 0; j < 34; j++) {
        const x = -3.7 + j * 0.212,
          c = noise(j, Math.round(y * 11));
        if (c < 0.14) continue;
        const diamond = [
          [x, y + 0.076],
          [x + 0.074, y + 0.136],
          [x + 0.148, y + 0.079],
          [x + 0.073, y + 0.016],
        ];
        face(
          out,
          'tile',
          diamond.map(front(0.069 + y * 0.0009)),
          forward,
          shade(C.blue, C.highlight, c * 0.62),
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    const [x0, x1] = s < 0 ? [-3.76, -3.58] : [3.57, 3.75];
    fill(out, 'tile', rect(x0, x1, 7.12, 12.27), [], front(0.041), forward, C.blue);
  }
  const trim = arch(0, base, 7.2, 11.65, 2.68, [3, 6, 9, 13][lod]);
  for (let i = 2; i < mouth.length - 1; i++) {
    face(
      out,
      'trim',
      [trim[i], trim[i + 1], mouth[i + 1], mouth[i]].map(front(0.07)),
      forward,
      shade(C.pale, C.dark, noise(i, 4) * 0.38),
    );
  }
  block(out, 'limestone', -2.74, 0.25, 10.1, 5.52, threshold - 0.25, 0.58, C.plinth);
  if (lod > 0) block(out, 'limestone', -2.9, 0.26, 10.62, 5.82, lowerStep - 0.26, 0.34, C.plinth);
}
function build(builder, lod) {
  const out = rotate(builder);
  body.forEach((b, i) => {
    exterior(out, i, b, lod);
  });
  for (const r of rooms) dome(out, r, lod);
  portal(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
