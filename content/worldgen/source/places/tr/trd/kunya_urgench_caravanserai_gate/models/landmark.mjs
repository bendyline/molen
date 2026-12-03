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
  tile: surface('trim', 'brick_glazed', 0.86, 0.015),
  paving: surface('foundation', 'stone_limestone_raw', 0.97),
};
const color = palette({
  wall: 'baa087',
  dark: '826b59',
  old: 'a9886d',
  warmer: 'b69073',
  wear: 'a78768',
  gray: 'a79884',
  trim: 'ceba9d',
  tan: 'c4ae91',
  bright: 'dcc9ad',
  brown: '856b54',
  tile: '56767d',
  black: '5b5954',
  stone: 'b2a694',
  shadow: '887965',
});
const {
  axis: [U, V],
  lowerStep,
  upperStep,
} = JSON.parse(readFileSync(new URL('../gate-plan.json', import.meta.url), 'utf8'));
const F = [0, 0, 1],
  B = [0, 0, -1];
const bottom = -0.87;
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
    return [width * (1 - t), mix(spring, peak, Math.pow(t, 0.57))];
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
const coreHalf = 5.99;
const coreHigh = 10.27;
const frontZ = 2.965;
const backZ = -2.965;
const pillarSigns = [-1, 1];
const north =
  (z) =>
  ([x, y]) => [x, y, z];
function steppedWing(out, sign, lod) {
  const profile = [
    [coreHalf, bottom],
    [10.62, bottom],
    [10.62, 2.94],
    [9.47, 2.94],
    [9.47, 5.38],
    [7.88, 5.38],
    [7.88, 8.89],
    [coreHalf, 8.89],
  ];
  const intact = profile.map(([x, y]) => [sign * x, y]);
  fill(out, 'wall', intact, [], north(frontZ - 0.48), F, color.old);
  fill(out, 'wall', intact, [], north(backZ - 0.08), B, color.old);
  reveal(
    out,
    'wall',
    intact,
    north(frontZ - 0.48),
    north(backZ - 0.08),
    (a, b, i) => (i % 2 === 0 ? up : [sign, 0, 0]),
    color.wall,
  );
  if (lod === 0) return;
  for (let j = 1; j < profile.length - 1; j++) {
    const [x, y] = profile[j],
      [a, b] = profile[j + 1];
    if (y !== b || y <= 0) continue;
    const left = Math.min(x, a) * sign,
      right = Math.max(x, a) * sign;
    const p = rect(Math.min(left, right), Math.max(left, right), y - 0.166, y - 0.046);
    fill(out, 'trim', p, [], north(frontZ - 0.443), F, color.warmer);
    fill(out, 'trim', p, [], north(backZ - 0.114), B, color.old);
  }
  if (lod > 1) {
    for (const [x, high, lo] of [
      [10.62, 2.94, 0.34],
      [9.47, 5.38, 3.05],
      [7.88, 8.89, 5.49],
    ]) {
      const count = Math.ceil((high - lo) / 0.16);
      for (let j = 0; j < count; j++) {
        const y = lo + j * 0.16;
        const w = 0.058 + hash(j, sign * 25) * 0.11;
        const t = 2.07 + hash(j, 11) * 0.245;
        block(
          out,
          'trim',
          sign * x - (sign === 1 ? 0 : w),
          y,
          frontZ - 0.66,
          w,
          0.087,
          t / 8,
          tone(color.wall, color.dark, hash(j, 9) * 0.57),
        );
      }
    }
  }
}
function facePiers(out, sign, lod) {
  const height = coreHigh;
  const positions = [
    [2.58, 3.11, 0.226, 0],
    [3.36, 3.75, 0.204, 0.71],
    [4.21, 4.63, 0.173, 0.71],
    [5.16, 5.57, 0.151, 0.85],
  ];
  for (const [i, [a, b, d, drop]] of positions.entries()) {
    const x0 = sign > 0 ? a : -b,
      x1 = sign > 0 ? b : -a;
    const y = height - drop;
    block(
      out,
      'trim',
      x0,
      0.17,
      frontZ - 0.059,
      x1 - x0,
      y - 0.17,
      d + 0.059,
      tone(color.trim, color.gray, i * 0.12),
    );
    block(out, 'trim', x0 - 0.064, 0.45, frontZ - 0.029, x1 - x0 + 0.128, 1.13, 0.253, color.tan);
    if (lod === 0) continue;
    const cells = [0, 18, 35, 52][lod];
    for (let j = 0; j < cells; j++) {
      const t = hash(j, 13 + i * 36),
        h = 0.61 + (j * (y - 0.76)) / cells;
      const colorValue = j < (lod === 1 ? 5 : 8) ? color.gray : t > 0.62 ? color.warmer : color.old;
      const start = x0 + 0.053,
        stop = x1 - 0.053;
      fill(
        out,
        'wall',
        rect(start, stop, h, h + 0.076),
        [],
        north(frontZ + d + 0.018),
        F,
        colorValue,
      );
      if (lod > 1) {
        const u = mix(start, stop, j % 2 === 0 ? 0.32 : 0.69),
          w = 0.035 + 0.015 * t;
        const shape = [
          [u - w, h + 0.038],
          [u, h + 0.086],
          [u + w, h + 0.038],
          [u, h - 0.01],
        ];
        face(
          out,
          t > 0.82 ? 'tile' : 'wall',
          shape.map(north(frontZ + d + 0.024)),
          F,
          t > 0.82 ? color.tile : color.dark,
        );
      }
    }
  }
}
function historicVault(out, joints, lod) {
  const n = [3, 5, 9, 14][lod];
  const at = (k) =>
    arch(upperStep, 4.78 - k * 0.65, upperStep + 8.1 - k * 1.63, 2.25 - k * 0.27, n);
  const a = at(0),
    b = at(1);
  const planes = joints.map(([level, z]) => ({ coords: at(level), z }));
  for (let j = 0; j < planes.length - 1; j++) {
    const from = planes[j],
      to = planes[j + 1];
    for (let i = 1; i < a.length; i++) {
      const k = (i + 1) % a.length;
      const p = from.coords[i],
        q = from.coords[k],
        s = to.coords[k],
        t = to.coords[i];
      const help = [-Math.sign(p[0] + q[0]), -0.28, 0];
      face(
        out,
        'wall',
        [
          ...[
            [p, from.z],
            [q, from.z],
            [s, to.z],
            [t, to.z],
          ].map(([[u, v], z]) => [u, v, z]),
        ],
        help,
        tone(color.old, color.gray, 0.13 + hash(i, j) * 0.38),
      );
      if (lod > 0 && i > 1 && i < a.length - 1) {
        const [x0, y0] = p,
          [x1, y1] = q,
          normal = [-Math.sign(x0 + x1), -0.71, 0];
        const lift = ([x, y], z) => [x * 0.996, y - 0.031, z];
        face(
          out,
          'trim',
          [
            lift(p, from.z - 0.018),
            lift(q, from.z - 0.018),
            lift(q, from.z - 0.106),
            lift(p, from.z - 0.106),
          ],
          normal,
          color.trim,
        );
        if (lod > 1) {
          const nt = j % 2 === 0 ? 4 : 3;
          for (let t = 0; t < nt; t++) {
            const f = (t + 0.5) / nt,
              x = mix(x0, x1, f) * 0.992,
              y = mix(y0, y1, f) - 0.042;
            const z = mix(from.z, to.z, t % 2 === 0 ? 0.31 : 0.57),
              v = 0.042;
            face(
              out,
              t % 3 === 0 ? 'tile' : 'trim',
              [
                [x - 0.052, y, z],
                [x, y - 0.026, z + v],
                [x + 0.052, y, z],
                [x, y - 0.028, z - v],
              ],
              normal,
              t % 3 === 0 ? color.tile : color.bright,
            );
          }
        }
      }
    }
  }
  return { a, b };
}
function gate(out, lod) {
  const n = [3, 5, 9, 14][lod];
  const mainGate = [
    [0, frontZ],
    [0.22, 1.77],
    [0.52, 0.08],
    [0.79, -1.63],
    [1, backZ - 0.075],
  ];
  const { a, b } = historicVault(out, mainGate, lod);
  const lip = arch(upperStep - 0.056, 4.822, upperStep + 8.28, 2.37, n);
  const frame = rect(-coreHalf, coreHalf, bottom, coreHigh);
  fill(out, 'wall', frame, [a], north(frontZ), F, color.wall);
  ring(out, 'trim', lip, a, north(frontZ + 0.046), F, color.trim, 1);
  const smaller = rect(-1.44, 1.44, upperStep + 0.017, 3.08);
  const back = rect(-coreHalf, coreHalf, bottom, 9.42);
  fill(out, 'wall', b, [smaller], north(backZ - 0.075), F, color.dark);
  fill(out, 'wall', back, [smaller], north(backZ - 0.25), B, color.wall);
  reveal(
    out,
    'trim',
    smaller,
    north(backZ - 0.075),
    north(backZ - 0.25),
    (_a, _b, i) => [up, [-1, 0, 0], [0, -1, 0], [1, 0, 0]][i],
    color.old,
  );
  for (const s of pillarSigns) {
    const x = s * coreHalf,
      y = 9.42;
    face(
      out,
      'wall',
      [
        [x, bottom, frontZ],
        [x, bottom, backZ - 0.25],
        [x, y, backZ - 0.25],
        [x, coreHigh, frontZ],
      ],
      [s, 0, 0],
      color.wall,
    );
    facePiers(out, s, lod);
    steppedWing(out, s, lod);
  }
  face(
    out,
    'wall',
    [
      [-coreHalf, coreHigh, frontZ],
      [coreHalf, coreHigh, frontZ],
      [coreHalf, 9.42, backZ - 0.25],
      [-coreHalf, 9.42, backZ - 0.25],
    ],
    up,
    color.wall,
  );
  for (const [height, z, width] of [
    [9.41, backZ - 0.29, coreHalf],
    [8.52, backZ - 0.37, coreHalf * 0.91],
    [7.71, backZ - 0.399, coreHalf * 0.76],
  ]) {
    fill(
      out,
      'trim',
      rect(-width, width, height - 0.115, height - 0.023),
      [],
      north(z),
      B,
      color.trim,
    );
  }
  block(out, 'paving', -10.69, bottom, -4.16, 21.38, lowerStep - bottom, 9.54, color.stone);
  block(out, 'paving', -1.48, lowerStep, -3.18, 2.96, upperStep - lowerStep, 6.45, color.stone);
  for (const s of pillarSigns) {
    const a = s === 1 ? 3.11 : -6.22;
    block(out, 'paving', a, lowerStep, frontZ - 1.0, 3.11, 0.19, 2.61, color.stone);
    if (lod > 1) {
      for (let i = 0; i < 17; i++) {
        const x = a + ((i + 0.1) * 3.11) / 17;
        fill(
          out,
          'trim',
          rect(x, x + 0.115, lowerStep + 0.026, lowerStep + 0.174),
          [],
          north(frontZ + 1.625),
          F,
          tone(color.trim, color.gray, hash(i, 78) * 0.55),
        );
      }
    }
  }
  if (lod > 1) {
    for (let j = 0; j < 38; j++) {
      const x = -2.21 + j * 0.116,
        y = 0.26 + hash(j, 8) * 0.72;
      const z = frontZ + 0.014;
      if (Math.abs(x) < 1.9) continue;
      fill(
        out,
        'trim',
        rect(x - 0.06, x + 0.07, y, y + 0.09),
        [],
        north(z),
        F,
        tone(color.warmer, color.gray, hash(j, 14) * 0.51),
      );
    }
  }
}
function build(builder, lod) {
  gate(rotate(builder), lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
