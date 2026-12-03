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
  trim: surface('trim', 'brick_stack', 0.95),
  roof: surface('roof', 'brick_longformat', 0.97),
  base: surface('foundation', 'stone_limestone_raw', 0.97),
  door: { slot: 'door', localRef: 'color:#5c4936', name: 'Dark timber door', roughness: 0.97 },
  hardware: {
    slot: 'trim',
    localRef: 'color:#67534c',
    name: 'Dark door hardware',
    roughness: 0.96,
  },
};
const color = palette({
  wall: 'b8987b',
  corner: 'a58265',
  dark: '8e6e54',
  trim: 'ae8a71',
  pale: 'c6a890',
  cap: 'c2a486',
  shadow: '7e6450',
  tread: 'b4aa93',
});
const {
  axis: [U, V],
  lowerStep,
  upperStep,
} = JSON.parse(readFileSync(new URL('../piry-plan.json', import.meta.url), 'utf8'));
const F = [0, 0, 1],
  B = [0, 0, -1];
const bottom = -0.95;
const tone = (a, b, m) => a.map((v, i) => mix(v, b[i], m));
const hash = (i, j) => ((((i * 401 + j * 719 + i * j * 67 + 737) % 1481) + 1481) % 1481) / 1481;
const mapped = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function rotate(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(mapped), mapped(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(mapped), mapped(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(mapped), mapped(n), u, c);
    },
  };
}
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
function fill(out, slot, outer, holes, project, n, tint) {
  const p = outer.concat(...holes);
  let start = outer.length;
  const gaps = holes.map((h) => {
    const here = start;
    start += h.length;
    return here;
  });
  const indices = earcut(p.flat(), gaps);
  for (let i = 0; i < indices.length; i += 3) {
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((j) => project(p[j])),
      n,
      tint,
    );
  }
}
function reveal(out, slot, ring, a, b, normal, tint, first = 0) {
  for (let i = first; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    face(out, slot, [a(p), a(q), b(q), b(p)], normal(p, q, i), tint);
  }
}
function arch(bl, spring, peak, width, count) {
  const right = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    return [width * (1 - t), mix(spring, peak, Math.sin(t * Math.PI * 0.5))];
  });
  return [
    [-width, bl],
    [width, bl],
    ...right,
    ...right
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
}
function ring(out, slot, a, b, placement, n, tint, first = 0) {
  for (let i = first; i < a.length; i++) {
    const j = (i + 1) % a.length;
    face(out, slot, [a[i], a[j], b[j], b[i]].map(placement), n, tint);
  }
}
const entranceHalf = 3.75;
const frontShoulder = 2.35;
function chamber(out, lod) {
  const half = entranceHalf,
    rear = -3.46,
    front = frontShoulder,
    H = 4.61;
  for (const s of [-1, 1]) {
    const n = [s, 0, 0],
      side = (z, y, bias = 0) => [s * (half + bias), y, z];
    face(
      out,
      'wall',
      [side(rear, bottom), side(front, bottom), side(front, H), side(rear, H)],
      n,
      color.wall,
    );
    for (const [a, b, depth] of [
      [0.104, 0.299, 0.069],
      [H - 0.206, H - 0.12, 0.12],
      [H - 0.12, H + 0.031, 0.084],
    ]) {
      face(
        out,
        'trim',
        [side(rear, a, depth), side(front, a, depth), side(front, b, depth), side(rear, b, depth)],
        n,
        color.trim,
      );
      face(
        out,
        'trim',
        [side(rear, b, depth), side(front, b, depth), side(front, b), side(rear, b)],
        up,
        color.pale,
      );
    }
    if (lod > 1) {
      for (let j = 0; j < 23; j++) {
        const z = rear + 0.069 + j * 0.25,
          w = 0.179;
        const tint = tone(color.trim, color.pale, hash(j, s * 38) * 0.46);
        face(
          out,
          'trim',
          [
            side(z, H - 0.13, 0.126),
            side(z + w, H - 0.13, 0.126),
            side(z + w, H + 0.065, 0.126),
            side(z, H + 0.065, 0.126),
          ],
          n,
          tint,
        );
      }
    }
  }
  const plane =
    (d) =>
    ([x, y]) => [x, y, rear - d];
  fill(out, 'wall', rect(-half, half, bottom, H), [], plane(0), B, color.wall);
  fill(out, 'trim', rect(-half, half, H - 0.23, H + 0.034), [], plane(0.096), B, color.trim);
  fill(out, 'trim', rect(-half, half, 0.13, 0.304), [], plane(0.073), B, color.trim);
  face(
    out,
    'wall',
    [
      [-half, H, rear],
      [half, H, rear],
      [half, H, front],
      [-half, H, front],
    ],
    up,
    color.cap,
  );
}
function cupola(out, lod) {
  const base = 4.61,
    radius = 2.28,
    height = 1.43,
    z = -0.86;
  const count = [12, 22, 36, 48][lod],
    bands = [4, 7, 12, 19][lod],
    tau = 2 * Math.PI;
  const r = (t) => radius * Math.pow(1 - Math.min(0.9995, t) * Math.min(0.9995, t), 0.68);
  const point = (a, t) => [r(t) * Math.cos(a), base + t * height, z + r(t) * Math.sin(a)];
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count,
      b = ((i + 1) * tau) / count,
      m = (a + b) / 2;
    for (let k = 0; k < bands; k++) {
      const t = k / bands,
        f = (k + 1) / bands,
        r0 = r(t),
        r1 = r(f),
        slope = ((r0 - r1) * bands) / height,
        norm = Math.hypot(1, slope);
      const y0 = base + t * height,
        y1 = base + f * height;
      out.addQuad(
        'roof',
        'metric:uv',
        [point(a, t), point(a, f), point(b, f), point(b, t)],
        [Math.cos(m) / norm, slope / norm, Math.sin(m) / norm],
        [
          [a * r0, y0],
          [a * r1, y1],
          [b * r1, y1],
          [b * r0, y0],
        ],
        tone(color.cap, color.corner, hash(i, k) * 0.19),
      );
    }
  }
  face(
    out,
    'roof',
    Array.from({ length: count }, (_, i) => point((i * tau) / count, 1)),
    up,
    color.cap,
  );
}
function portal(out, lod) {
  const count = [3, 5, 9, 14][lod],
    H = 6.5,
    frontZ = 3.68,
    backZ = 1.16,
    half = entranceHalf;
  const front =
      (d = 0) =>
      ([x, y]) => [x, y, frontZ + d],
    rear =
      (d = 0) =>
      ([x, y]) => [x, y, backZ + d];
  const mouth = arch(upperStep, 2.87, 4.83, 1.42, count),
    neck = arch(upperStep + 0.015, 2.71, 4.41, 1.16, count);
  const border = arch(upperStep - 0.055, 2.91, 4.99, 1.53, count);
  fill(out, 'wall', rect(-half, half, bottom, H), [mouth], front(), F, color.wall);
  reveal(
    out,
    'trim',
    mouth,
    front(),
    rear(),
    (a, b, i) => (i === 0 ? up : [-Math.sign(a[0] + b[0]), -0.38, 0]),
    color.dark,
  );
  ring(out, 'trim', mouth, neck, rear(), F, color.trim);
  ring(out, 'trim', border, mouth, front(0.028), F, color.pale, 1);
  const door = rect(-0.82, 0.82, upperStep + 0.024, 2.42);
  fill(out, 'wall', neck, [door], rear(), F, color.corner);
  reveal(
    out,
    'trim',
    door,
    rear(),
    rear(-0.143),
    (_a, _b, i) => [up, [-1, 0, 0], [0, -1, 0], [1, 0, 0]][i],
    color.shadow,
  );
  fill(out, 'door', door, [], rear(-0.143), F, color.dark);
  if (lod > 1) {
    for (let i = 0; i < 9; i++) {
      const x = -0.767 + 0.17 * i;
      fill(
        out,
        'door',
        rect(x, x + 0.146, upperStep + 0.052, 2.38),
        [],
        rear(-0.123),
        F,
        tone(color.dark, color.shadow, hash(i, 8) * 0.73),
      );
    }
    fill(out, 'hardware', rect(0.21, 0.385, 1.12, 1.18), [], rear(-0.099), F, color.shadow);
  }
  for (const s of [-1, 1]) {
    const side =
      (d) =>
      ([z, y]) => [s * (half + d), y, z];
    const panel = rect(2.19, 2.47, 4.62, 6.14);
    fill(out, 'wall', rect(frontShoulder, frontZ, bottom, H), [], side(0), [s, 0, 0], color.wall);
    fill(out, 'wall', rect(1.43, frontShoulder, 4.61, H), [], side(0), [s, 0, 0], color.wall);
    if (lod) {
      fill(out, 'trim', panel, [], side(0.018), [s, 0, 0], color.dark);
      ring(out, 'trim', rect(2.12, 2.53, 4.58, 6.19), panel, side(0.037), [s, 0, 0], color.pale);
    }
  }
  fill(out, 'wall', rect(-half, half, 4.58, H), [], rear(0.28), B, color.wall);
  face(
    out,
    'wall',
    [
      [-half, H, backZ + 0.27],
      [half, H, backZ + 0.27],
      [half, H, frontZ],
      [-half, H, frontZ],
    ],
    up,
    color.cap,
  );
  const frames =
    lod === 0
      ? [[-2.93, 2.93, 0.57, 6.1]]
      : [
          [-2.93, 2.93, 0.52, 6.12],
          [-2.49, 2.49, 0.56, 5.72],
          [-1.83, 1.83, 0.61, 5.22],
        ];
  for (const [i, [a, b, c, d]] of frames.entries()) {
    const outer = rect(a, b, c, d),
      inner = rect(a + 0.12, b - 0.12, c + 0.068, d - 0.094);
    const n = i + 1;
    const raised = front(0.032 + n * 0.048),
      lower = front(0.013 + n * 0.019);
    ring(out, 'trim', outer, inner, raised, F, color.trim, 1);
    const faces = [up, [-1, 0, 0], [0, -1, 0], [1, 0, 0]];
    reveal(
      out,
      'trim',
      outer,
      raised,
      lower,
      (_a, _b, j) => faces[j].map((x) => -x),
      color.pale,
      1,
    );
    reveal(out, 'trim', inner, raised, lower, (_a, _b, j) => faces[j], color.shadow, 1);
  }
  if (lod > 0) {
    const pegs = [0, 21, 30, 36][lod];
    for (let i = 0; i < pegs; i++) {
      const x = -3.73 + (i * 7.46) / pegs;
      const width = 7.46 / pegs - 0.018;
      fill(
        out,
        'trim',
        rect(x, x + width, 6.29, 6.49),
        [],
        front(0.069),
        F,
        tone(color.pale, color.dark, hash(i, 55) * 0.52),
      );
    }
    for (let j = 2; j < mouth.length - 1; j++) {
      const [x, y] = mouth[j],
        [q, r] = mouth[j + 1];
      const X = [x, y],
        Q = [q, r],
        a = [x * 1.078, y + 0.1],
        b = [q * 1.078, r + 0.1];
      face(
        out,
        'trim',
        [X, Q, b, a].map(front(0.053)),
        F,
        tone(color.corner, color.pale, hash(j, 17) * 0.8),
      );
    }
  }
  block(out, 'base', -1.67, bottom, 3.66, 3.34, lowerStep - bottom, 0.74, color.tread);
  block(out, 'base', -1.53, lowerStep, 1.02, 3.06, upperStep - lowerStep, 2.99, color.tread);
}
function build(builder, lod) {
  const out = rotate(builder);
  chamber(out, lod);
  cupola(out, lod);
  portal(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
