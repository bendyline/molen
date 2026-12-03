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
  roof: surface('roof', 'brick_longformat', 0.966),
  base: surface('foundation', 'stone_limestone_raw', 0.97),
  grille: surface('window', 'plaster_lime', 0.95),
  shadow: { slot: 'door', localRef: 'color:#625b4d', name: 'Aperture shadow', roughness: 1 },
  finial: {
    slot: 'trim',
    localRef: 'color:#655e48',
    name: 'Patinated dome finial',
    roughness: 0.96,
  },
};
const color = palette({
  wall: 'c2bba7',
  tile: 'd4cbb4',
  warm: 'c4b69e',
  gray: 'aaa291',
  shade: '948b79',
  trim: 'c7bda4',
  dome: 'bdb39d',
  grille: 'e2dfcc',
  shadow: '807869',
  metal: '817966',
  tread: 'c0b9a8',
});
const {
  axis: [U, V],
  lowerStep,
  upperStep,
} = JSON.parse(readFileSync(new URL('../seyit-plan.json', import.meta.url), 'utf8'));
const F = [0, 0, 1],
  B = [0, 0, -1];
const bottom = -0.52;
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
const floor = 5.22;
const flank = 6.18;
const fore = 9.82;
const rear = -9.87;
const upY = [0, 1, 0];
const archDepth = (count) => arch(upperStep + 0.021, 3.96, 6.96, 1.73, count);

function stoneCourses(out, u0, u1, wall, n, lod) {
  const topBand = 4.99;
  for (const [a, b, d] of [
    [0.15, 0.256, 0.062],
    [0.41, 0.49, 0.027],
    [4.78, 4.89, 0.05],
    [topBand, floor + 0.035, 0.098],
  ]) {
    const line = rect(u0, u1, a, b);
    fill(out, 'trim', line, [], wall(d), n, tone(color.trim, color.gray, d * 3));
  }
  if (lod > 0) {
    const c = Math.round((u1 - u0) * [0, 1.9, 3.8, 4.8][lod]);
    for (let i = 0; i < c; i++) {
      const x = mix(u0, u1, i / c),
        end = mix(u0, u1, (i + 0.73) / c);
      const t = hash(i, 114);
      fill(
        out,
        'trim',
        rect(x, end, 4.831, 5.064),
        [],
        wall(0.111),
        n,
        tone(color.warm, color.tile, t * 0.58),
      );
    }
    for (const [j, y] of [1.11, 1.61, 1.82, 2.01, 2.22].entries()) {
      const c = lod === 1 ? 1 : 3 + (j % 2);
      for (let i = 0; i < c; i++) {
        const t = hash(j, 12 + i),
          a = mix(u0, u1, (i + 0.04) / c),
          b = mix(u0, u1, (i + 0.91) / c);
        fill(
          out,
          'wall',
          rect(a, b, y, y + 0.026),
          [],
          wall(0.023),
          n,
          tone(color.wall, color.gray, 0.22 + t * 0.62),
        );
      }
    }
  }
}
function body(out, lod) {
  const back =
    (d) =>
    ([x, y]) => [x, y, rear - d];
  fill(out, 'wall', rect(-flank, flank, bottom, floor), [], back(0), B, color.wall);
  stoneCourses(out, -flank, flank, back, B, lod);
  for (const s of [-1, 1]) {
    const n = [s, 0, 0];
    const side =
      (d) =>
      ([z, y]) => [s * (flank + d), y, z];
    fill(out, 'wall', rect(rear, fore, bottom, floor), [], side(0), n, color.wall);
    stoneCourses(out, rear, fore, side, n, lod);
  }
  const front =
    (d) =>
    ([x, y]) => [x, y, fore + d];
  for (const [a, b] of [
    [-flank, -3.9],
    [3.9, flank],
  ]) {
    fill(out, 'wall', rect(a, b, bottom, floor), [], front(0), F, color.wall);
    stoneCourses(out, a, b, front, F, lod);
  }
  for (const [a, b, c, d] of [
    [-flank, flank, rear, 6.109],
    [-flank, -3.9, 6.109, fore],
    [3.9, flank, 6.109, fore],
  ]) {
    face(
      out,
      'wall',
      [
        [a, floor, c],
        [b, floor, c],
        [b, floor, d],
        [a, floor, d],
      ],
      up,
      color.warm,
    );
  }
}
function windowLattice(out, place, n, lower, upper, width, lod) {
  const opening = arch(lower, upper - 0.3, upper, width, [2, 3, 5, 7][lod]);
  const border = arch(
    lower - 0.045,
    upper - 0.302,
    upper + 0.064,
    width + 0.066,
    [2, 3, 5, 7][lod],
  );
  fill(out, 'shadow', opening, [], place(-0.022), n, color.shadow);
  ring(out, 'trim', border, opening, place(0.083), n, color.tile);
  if (lod === 0) {
    fill(out, 'grille', opening, [], place(0.03), n, color.grille);
    return;
  }
  const holes = [],
    count = lod === 1 ? 3 : lod === 2 ? 5 : 7;
  const rows = lod === 1 ? 2 : lod === 2 ? 5 : 6;
  for (let j = 0; j < rows; j++) {
    const y = lower + 0.105 + (j * (upper - lower - 0.25)) / rows;
    const tier = j === rows - 1 ? count - 2 : count;
    for (let i = 0; i < tier; i++) {
      const x = ((i - (tier - 1) * 0.5) * width * 1.56) / count,
        dx = (width * 0.25) / count;
      const dy = (upper - lower) / (rows * 4);
      holes.push([
        [x - dx, y],
        [x, y + dy],
        [x + dx, y],
        [x, y - dy],
      ]);
    }
  }
  fill(out, 'grille', opening, holes, place(0.036), n, color.grille);
}
function dome(out, centerZ, base, radius, drum, rise, lod, main) {
  const n = [11, 19, 36, 51][lod],
    rings = [4, 7, 13, 18][lod],
    tau = Math.PI * 2;
  const profile = (t) => radius * Math.pow(1 - Math.min(0.9998, t) * Math.min(0.9998, t), 0.64);
  const y0 = base + drum;
  const point = (a, r, y) => [Math.cos(a) * r, y, centerZ + Math.sin(a) * r];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n,
      m = (a + b) / 2,
      no = [Math.cos(m), 0, Math.sin(m)];
    face(
      out,
      'wall',
      [point(a, radius, base), point(b, radius, base), point(b, radius, y0), point(a, radius, y0)],
      no,
      color.dome,
    );
    face(
      out,
      'trim',
      [
        point(a, radius + 0.055, y0 - 0.063),
        point(b, radius + 0.055, y0 - 0.063),
        point(b, radius + 0.055, y0 + 0.075),
        point(a, radius + 0.055, y0 + 0.075),
      ],
      no,
      color.trim,
    );
    for (let j = 0; j < rings; j++) {
      const t = j / rings,
        q = (j + 1) / rings,
        r0 = profile(t),
        r1 = profile(q),
        lo = y0 + t * rise,
        hi = y0 + q * rise;
      const slope = ((r0 - r1) * rings) / rise,
        norm = Math.hypot(1, slope);
      out.addQuad(
        'roof',
        'metric:uv',
        [point(a, r0, lo), point(a, r1, hi), point(b, r1, hi), point(b, r0, lo)],
        [no[0] / norm, slope / norm, no[2] / norm],
        [
          [a * r0, lo],
          [a * r1, hi],
          [b * r1, hi],
          [b * r0, lo],
        ],
        tone(color.dome, color.tile, hash(i, j) * 0.18),
      );
    }
  }
  face(
    out,
    'roof',
    Array.from({ length: n }, (_, i) => point((i * tau) / n, profile(1), y0 + rise)),
    upY,
    color.tile,
  );
  const axes = main ? [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5] : [0, Math.PI];
  for (const a of axes) {
    const no = [Math.cos(a), 0, Math.sin(a)],
      u = [-no[2], 0, no[0]];
    const plane =
      (d) =>
      ([x, y]) => [
        no[0] * (radius + 0.043 + d) + x * u[0],
        y,
        centerZ + no[2] * (radius + 0.043 + d) + x * u[2],
      ];
    windowLattice(out, plane, no, base + 0.075, base + drum * 0.81, main ? 0.535 : 0.372, lod);
  }
  if (main) {
    const top = y0 + rise;
    block(out, 'finial', -0.081, top - 0.019, centerZ - 0.081, 0.162, 0.182, 0.162, color.metal);
    block(out, 'finial', -0.036, top + 0.161, centerZ - 0.036, 0.072, 0.128, 0.072, color.metal);
  }
}
function portal(out, lod) {
  const half = 3.91,
    Z = 9.87,
    BZ = 6.12,
    H = 8.7,
    count = [3, 5, 9, 14][lod];
  const front =
      (d) =>
      ([x, y]) => [x, y, Z + d],
    depth =
      (d) =>
      ([x, y]) => [x, y, BZ + d];
  const mouth = arch(upperStep, 4.16, 7.15, 1.92, count),
    neck = archDepth(count);
  const cornice = [];
  const span = 1.03;
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * span;
    cornice.push(rect(x - 0.26, x + 0.26, H - 1.03, H - 0.58));
  }
  fill(out, 'wall', rect(-half, half, bottom, H), [mouth, ...cornice], front(0), F, color.wall);
  reveal(
    out,
    'wall',
    mouth,
    front(0),
    depth(0),
    (a, b, i) => (i === 0 ? up : [-Math.sign(a[0] + b[0]), -0.287, 0]),
    color.gray,
  );
  ring(out, 'trim', mouth, neck, depth(0), F, color.trim);
  const door = rect(-0.97, 0.97, upperStep + 0.036, 2.82);
  fill(out, 'wall', neck, [door], depth(0), F, color.gray);
  fill(out, 'shadow', door, [], depth(-0.18), F, color.shadow);
  reveal(
    out,
    'trim',
    door,
    depth(0),
    depth(-0.18),
    (_a, _b, i) => [up, [-1, 0, 0], [0, -1, 0], [1, 0, 0]][i],
    color.gray,
  );
  const rim = arch(upperStep - 0.033, 4.19, 7.3, 2.02, count);
  ring(out, 'trim', rim, mouth, front(0.039), F, color.trim, 1);
  for (const p of cornice) {
    fill(out, 'wall', p, [], front(-0.11), F, color.gray);
    reveal(
      out,
      'trim',
      p,
      front(0),
      front(-0.11),
      (_a, _b, i) => [up, [-1, 0, 0], [0, -1, 0], [1, 0, 0]][i],
      color.gray,
    );
  }
  for (const side of [-1, 1]) {
    const x = side * half;
    face(
      out,
      'wall',
      [
        [x, bottom, 6.62],
        [x, bottom, Z],
        [x, H, Z],
        [x, H, 6.62],
      ],
      [side, 0, 0],
      color.wall,
    );
  }
  face(
    out,
    'wall',
    [
      [-half, H, 6.62],
      [half, H, 6.62],
      [half, H, Z],
      [-half, H, Z],
    ],
    up,
    color.trim,
  );
  const returnPlane = ([x, y]) => [x, y, 6.62];
  for (const [a, b, low] of [
    [-half, -2.08, floor],
    [2.08, half, floor],
    [-2.08, 2.08, 7.25],
  ]) {
    fill(out, 'wall', rect(a, b, low, H), [], returnPlane, B, color.wall);
  }
  // Keep the back of the tall portal closed while the recess beneath it remains open.
  const backCap = BZ - 0.011;
  fill(out, 'wall', rect(-2.08, 2.08, floor, 7.25), [], ([x, y]) => [x, y, backCap], B, color.wall);
  face(
    out,
    'wall',
    [
      [-2.08, 7.25, backCap],
      [2.08, 7.25, backCap],
      [2.08, 7.25, 6.62],
      [-2.08, 7.25, 6.62],
    ],
    up,
    color.wall,
  );
  for (const s of [-1, 1]) {
    const x = s * 2.08;
    face(
      out,
      'wall',
      [
        [x, floor, backCap],
        [x, floor, 6.62],
        [x, 7.25, 6.62],
        [x, 7.25, backCap],
      ],
      [s, 0, 0],
      color.wall,
    );
  }
  for (const [a, b, y, h] of [
    [-3.69, 3.69, H - 0.46, H - 0.36],
    [-3.81, 3.81, H - 0.146, H + 0.025],
  ]) {
    fill(out, 'trim', rect(a, b, y, h), [], front(0.072), F, color.trim);
  }
  if (lod > 0) {
    const cols = [0, 19, 32, 39][lod];
    for (let i = 0; i < cols; i++) {
      const a = -3.78 + (i * 7.56) / cols,
        b = a + 7.56 / cols - 0.023;
      fill(
        out,
        'trim',
        rect(a, b, H - 0.39, H - 0.174),
        [],
        front(0.093),
        F,
        tone(color.trim, color.tile, hash(i, 9) * 0.47),
      );
    }
  }
  block(out, 'base', -2.38, bottom, 9.84, 4.76, lowerStep - bottom, 1.12, color.tread);
  block(out, 'base', -2.19, lowerStep, 6.11, 4.38, upperStep - lowerStep, 4.18, color.tread);
}
function build(builder, lod) {
  const out = rotate(builder);
  body(out, lod);
  block(out, 'wall', -5.01, floor, -9.27, 10.02, 0.52, 10.12, color.wall);
  block(out, 'wall', -3.39, floor, 0.24, 6.78, 0.36, 5.84, color.wall);
  dome(out, -4.21, floor + 0.52, 4.71, 1.44, 3.37, lod, true);
  dome(out, 3.151, floor + 0.36, 2.91, 0.84, 2.4, lod, false);
  portal(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
