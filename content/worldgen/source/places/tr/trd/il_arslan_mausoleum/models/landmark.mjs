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
  brick: surface('wall', 'brick_longformat', 0.95),
  relief: surface('trim', 'brick_stack', 0.95),
  roof: surface('roof', 'brick_longformat', 0.88),
  glaze: surface('roof', 'brick_glazed', 0.81, 0.025),
  footing: surface('foundation', 'stone_limestone_raw', 0.97),
  shade: { slot: 'window', localRef: 'color:#4e463c', name: 'Deep shadowed grille', roughness: 1 },
  door: { slot: 'door', localRef: 'color:#4e4031', name: 'Shadowed door leaf', roughness: 0.95 },
};
const C = palette({
  brick: 'cfbca2',
  warm: 'bca184',
  dark: '8f745d',
  carved: 'aa8e74',
  shadow: '5e4f41',
  edge: 'cab298',
  masonry: 'c2b39f',
  plaster: 'b5a99a',
  glaze: '498b8f',
  oldGlaze: '5f9998',
  blue: '639e9e',
  gray: '817b71',
});
const {
  axis: [U, V],
  halfX: W,
  halfZ: D,
  threshold: F,
  approximateHeight: H,
} = JSON.parse(readFileSync(new URL('../arslan-plan.json', import.meta.url), 'utf8'));
const profile = {
  base: -0.62,
  wall: 9.84,
  drumLow: 9.86,
  drumHigh: 13.42,
  drumRadius: 4.45,
  apexRadius: 0.22,
};
const TAU = Math.PI * 2;
const forward = [0, 0, 1];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const random = (i, j) => ((((i * 793 + j * 419 + i * j * 61 + 257) % 1543) + 1543) % 1543) / 1543;
const clamp = (x) => Math.max(0, Math.min(1, x));
const pos = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function turned(out) {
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
function fill(out, key, outline, holes, project, normal, color) {
  const points = outline.concat(...holes);
  let offset = outline.length;
  const gaps = holes.map((points) => {
    const index = offset;
    offset += points.length;
    return index;
  });
  const list = earcut(points.flat(), gaps);
  for (let i = 0; i < list.length; i += 3)
    face(
      out,
      key,
      list.slice(i, i + 3).map((i) => project(points[i])),
      normal,
      color,
    );
}
const rectangle = (a, b, low, high) => [
  [a, low],
  [b, low],
  [b, high],
  [a, high],
];
const arch = (x, low, spring, apex, w, n) => {
  const right = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [x + w * (1 - t), spring + (apex - spring) * Math.sin(t * Math.PI * 0.5)];
  });
  return [
    [x - w, low],
    [x + w, low],
    ...right,
    ...right
      .slice(0, -1)
      .reverse()
      .map(([r, y]) => [2 * x - r, y]),
  ];
};
function sculptProscenium(out, shape, front, back, N, key) {
  for (let i = 0; i < shape.length; i++) {
    const a = shape[i],
      b = shape[(i + 1) % shape.length];
    face(out, key, [front(a), front(b), back(b), back(a)], N(i), C.edge);
  }
}
function walls(out, lod) {
  const top = profile.wall,
    bot = profile.base;
  const easy = rectangle(-W, W, bot, top);
  const door = rectangle(-0.86, 0.86, F, F + 2.48);
  const east = ([x, y]) => [x, y, D];
  const inside = ([x, y]) => [x, y, D - 0.84];
  fill(out, 'brick', easy, [door], east, forward, C.brick);
  fill(out, 'door', door, [], inside, forward, C.shadow);
  sculptProscenium(
    out,
    door,
    east,
    inside,
    (i) => [up, [-1, 0, 0], [0, -1, 0], [1, 0, 0]][i],
    'relief',
  );
  face(
    out,
    'brick',
    [
      [-W, bot, -D],
      [-W, top, -D],
      [W, top, -D],
      [W, bot, -D],
    ],
    [0, 0, -1],
    C.brick,
  );
  face(
    out,
    'brick',
    [
      [-W, top, -D],
      [W, top, -D],
      [W, top, D],
      [-W, top, D],
    ],
    up,
    C.brick,
  );
  const upper = arch(-0.15, 5.71, 6.87, 7.49, 0.43, [2, 3, 6, 8][lod]);
  const side = rectangle(-D, D, bot, top);
  for (const sign of [-1, 1]) {
    const n = [sign, 0, 0];
    const surface = ([z, y]) => [sign * W, y, z];
    const behind = ([z, y]) => [sign * (W - 0.28), y, z];
    fill(out, 'brick', side, [upper], surface, n, tint(C.brick, C.warm, sign === 1 ? 0.2 : 0.12));
    fill(out, 'shade', upper, [], behind, n, C.shadow);
    sculptProscenium(
      out,
      upper,
      surface,
      behind,
      (i) => (i === 0 ? up : [0, -0.2, i < 3 ? -1 : 1]),
      'relief',
    );
    if (lod > 1)
      for (let k = 0; k < 5; k++)
        block(
          out,
          'relief',
          sign * (W - 0.19) - 0.019,
          5.78,
          -0.48 + k * 0.166,
          0.038,
          1.14,
          0.061,
          C.carved,
        );
  }
}
const doorZ = D + 0.08;
function trimBlock(out, x0, x1, y0, y1, z, depth, color) {
  block(out, 'relief', x0, y0, z, x1 - x0, y1 - y0, depth, color);
}
function frame(out, x0, x1, y0, y1, width, z, color) {
  trimBlock(out, x0, x1, y0, y0 + width, z, 0.12, color);
  trimBlock(out, x0, x1, y1 - width, y1, z, 0.12, color);
  trimBlock(out, x0, x0 + width, y0 + width, y1 - width, z, 0.12, color);
  trimBlock(out, x1 - width, x1, y0 + width, y1 - width, z, 0.12, color);
}
function foliage(out, x, y, scale, z, style, color) {
  const petals = style ? 6 : 4;
  const turn = style ? 0.35 : 0.02;
  for (let k = 0; k < petals; k++) {
    const a = (k * TAU) / petals + turn;
    const dx = Math.cos(a),
      dy = Math.sin(a);
    const p = (t, w) => [x + scale * (dx * t - dy * w), y + scale * (dy * t + dx * w), z];
    face(
      out,
      'relief',
      [p(0.11, 0), p(0.51, -0.17), p(0.89, -0.09), p(1.0, 0.1), p(0.49, 0.19)],
      forward,
      color,
    );
  }
  face(
    out,
    'relief',
    [
      [x - 0.08 * scale, y, z],
      [x, y - 0.08 * scale, z],
      [x + 0.08 * scale, y, z],
      [x, y + 0.08 * scale, z],
    ],
    forward,
    C.edge,
  );
}
function panelRelief(out, lod) {
  const z = D + 0.018;
  const area = rectangle(-5.13, 5.13, 2.87, 9.49);
  fill(out, 'relief', area, [], ([x, y]) => [x, y, z], forward, C.dark);
  if (lod === 0) return;
  frame(out, -5.35, 5.35, 2.84, 9.64, 0.155, doorZ, C.edge);
  frame(out, -4.83, 4.83, 2.96, 8.98, 0.131, doorZ, C.brick);
  const gap = [-3.13, 0, 3.13];
  for (const [i, x] of gap.entries()) {
    frame(out, x - 1.38, x + 1.38, 3.05, 8.69, 0.115, doorZ + 0.014, C.brick);
    trimBlock(out, x - 1.28, x + 1.28, 5.04, 5.19, doorZ + 0.09, 0.06, C.edge);
    const shape = arch(x, 4.92, 5.99, 6.81, i === 1 ? 0.95 : 0.79, [2, 3, 7, 10][lod]);
    const upper = arch(x, 4.92, 6.04, 7.19, i === 1 ? 1.13 : 0.94, [2, 3, 7, 10][lod]);
    const ledge = ([x, y]) => [x, y, doorZ + 0.14];
    for (let j = 1; j < shape.length - 1; j++) {
      face(
        out,
        'relief',
        [upper[j], upper[j + 1], shape[j + 1], shape[j]].map(ledge),
        forward,
        tint(C.edge, C.carved, random(i, j) * 0.6),
      );
    }
    fill(
      out,
      'relief',
      shape,
      [],
      ([x, y]) => [x, y, z + 0.015],
      forward,
      i === 1 ? C.plaster : C.dark,
    );
    const lower = rectangle(x - 0.79, x + 0.79, 3.29, 4.97);
    fill(out, 'relief', lower, [], ([x, y]) => [x, y, z + 0.016], forward, C.plaster);
    if (lod > 1) {
      for (let j = 0; j < 6; j++)
        for (let k = 0; k < 3; k++) {
          const p = x - 0.77 + k * 0.5 + random(j, k) * 0.08,
            q = 3.32 + j * 0.245;
          trimBlock(
            out,
            p,
            p + 0.4 + random(k, j) * 0.073,
            q,
            q + 0.183,
            z + 0.041,
            0.037,
            tint(C.gray, C.masonry, random(j, k) * 0.76),
          );
        }
      for (let row = 0; row < 4; row++)
        for (let col = 0; col < 4; col++) {
          const a = x - 1.01 + col * 0.66 + random(row, col) * 0.11,
            b = 7.31 + row * 0.362;
          foliage(
            out,
            a,
            b,
            lod === 3 ? 0.24 : 0.21,
            z + 0.057,
            (row + col) % 2,
            tint(C.carved, C.edge, random(row, col) * 0.67),
          );
        }
      if (i !== 1)
        for (let row = 0; row < 3; row++)
          for (let col = 0; col < 3; col++)
            foliage(
              out,
              x - 0.41 + col * 0.41,
              5.3 + row * 0.35,
              lod === 3 ? 0.177 : 0.145,
              z + 0.051,
              (row + col) % 2,
              C.carved,
            );
    }
  }
  if (lod > 1) {
    for (let i = 0; i < 47; i++) {
      const x = -4.84 + i * 0.206;
      const y = 9.08;
      const high = 0.105 + random(i, 5) * 0.24;
      trimBlock(out, x, x + 0.041, y, y + high, z + 0.057, 0.014, C.edge);
      if (i % 3 === 0)
        trimBlock(out, x + 0.03, x + 0.159, y + 0.01, y + 0.061, z + 0.061, 0.019, C.carved);
    }
    for (const sign of [-1, 1])
      for (let i = 0; i < 19; i++)
        foliage(out, sign * 5.03, 3.27 + i * 0.3, 0.119, z + 0.047, i % 2, C.carved);
  }
}
function footing(out, lod) {
  const paving = 0.135;
  block(
    out,
    'footing',
    -W - 0.22,
    -0.55,
    -D - 0.18,
    2 * W + 0.44,
    0.55 + paving,
    2 * D + 0.39,
    C.masonry,
  );
  const stepCount = lod === 0 ? 1 : 3;
  for (let i = 0; i < stepCount; i++) {
    const y = F - (i * 0.171 * 3) / stepCount;
    const h = 0.32 + i * 0.17;
    block(
      out,
      'footing',
      -1.15 - h * 0.28,
      -0.48,
      D + (i * 0.38 * 3) / stepCount,
      2.3 + h * 0.56,
      y + 0.48,
      (0.42 * 3) / stepCount,
      tint(C.masonry, C.edge, i * 0.15),
    );
  }
}
function polyPoint(i, y, r) {
  const a = ((i + 0.5) * TAU) / 12;
  return [r * Math.cos(a), y, r * Math.sin(a)];
}
function rim(out, key, y1, y2, r1, r2, color) {
  for (let i = 0; i < 12; i++) {
    const a = ((i + 1) * TAU) / 12;
    face(
      out,
      key,
      [
        polyPoint(i, y1, r1),
        polyPoint(i, y2, r2),
        polyPoint(i + 1, y2, r2),
        polyPoint(i + 1, y1, r1),
      ],
      [Math.cos(a), 0, Math.sin(a)],
      color,
    );
  }
}
function drum(out, lod) {
  const { drumLow: low, drumHigh: high, drumRadius: radius } = profile;
  const sidePoint = (i, f, y, r) =>
    polyPoint(i, y, r).map((x, j) => mix(x, polyPoint(i + 1, y, r)[j], f));
  for (let i = 0; i < 12; i++) {
    const a = ((i + 1) * TAU) / 12,
      n = [Math.cos(a), 0, Math.sin(a)];
    const surface = ([f, y]) => sidePoint(i, f, y, radius);
    const rect = rectangle(0, 1, low, high);
    if (i % 3 === 0) {
      const hole = rectangle(0.373, 0.603, low + 0.55, low + 1.93);
      fill(out, 'brick', rect, [hole], surface, n, C.warm);
      const rear = ([f, y]) => sidePoint(i, f, y, radius - 0.18);
      fill(out, 'shade', hole, [], rear, n, C.shadow);
      sculptProscenium(out, hole, surface, rear, () => n, 'relief');
      if (lod > 1)
        for (let k = 0; k < 6; k++) {
          const f = 0.383 + k * 0.034;
          face(
            out,
            'relief',
            [
              sidePoint(i, f, low + 0.59, radius - 0.017),
              sidePoint(i, f + 0.012, low + 0.59, radius - 0.017),
              sidePoint(i, f + 0.012, low + 1.88, radius - 0.017),
              sidePoint(i, f, low + 1.88, radius - 0.017),
            ],
            n,
            C.edge,
          );
        }
    } else {
      face(out, 'brick', rect.map(surface), n, tint(C.warm, C.brick, random(i, 2) * 0.34));
    }
  }
  rim(out, 'relief', low, low + 0.23, radius + 0.09, radius + 0.07, C.carved);
  rim(out, 'relief', high - 0.4, high - 0.148, radius + 0.1, radius + 0.145, C.carved);
  rim(out, 'relief', high - 0.148, high, radius + 0.145, radius + 0.11, C.edge);
}
function roof(out, lod) {
  const low = profile.drumHigh,
    radius = profile.drumRadius + 0.08;
  const r = (y) =>
    mix(radius - 0.12, profile.apexRadius, clamp((y - low - 0.29) / (H - low - 0.29)));
  const level = [
    [low, radius],
    [low + 0.29, radius - 0.12],
    [H, profile.apexRadius],
  ];
  const bands = lod === 0 ? 1 : lod === 1 ? 4 : lod === 2 ? 7 : 9;
  for (let i = 0; i < 12; i++) {
    const angle = ((i + 1) * TAU) / 12,
      n = [Math.cos(angle), 0.49, Math.sin(angle)];
    for (let j = 1; j < level.length; j++) {
      const [bottom, r0] = level[j - 1],
        [top, r1] = level[j];
      face(
        out,
        'roof',
        [
          polyPoint(i, bottom, r0),
          polyPoint(i, top, r1),
          polyPoint(i + 1, top, r1),
          polyPoint(i + 1, bottom, r0),
        ],
        n,
        tint(C.warm, C.dark, random(i, j) * 0.53),
      );
    }
    const g = (f, y, offset) =>
      polyPoint(i, y, r(y)).map((x, j) => mix(x, polyPoint(i + 1, y, r(y))[j], f) + n[j] * offset);
    for (let row = 0; row < bands; row++) {
      const level = (row + 0.5) / bands,
        y = low + 0.42 + level * (H - low - 0.88);
      const cols = [2, 3, 4, 5][lod] - (level > 0.6 ? 1 : 0);
      for (let col = 0; col < cols; col++) {
        const f = (col + 0.5) / cols,
          d = 0.41 / cols,
          hy = ((H - low - 0.88) / bands) * 0.405;
        const boundary = [
          [f - d, y],
          [f, y + hy],
          [f + d, y],
          [f, y - hy],
        ];
        const infill = boundary.map(([x, b]) => [mix(x, f, 0.33), mix(b, y, 0.33)]);
        const color = tint(C.glaze, C.oldGlaze, random(row, col + i) * 0.68);
        for (let j = 0; j < 4; j++) {
          const k = (j + 1) % 4;
          face(
            out,
            'glaze',
            [boundary[j], boundary[k], infill[k], infill[j]].map(([x, b]) => g(x, b, 0.025)),
            n,
            color,
          );
        }
        if (lod > 1 && random(row, col + i) > 0.16)
          face(
            out,
            'glaze',
            infill.map(([x, b]) => g(mix(x, f, 0.57), mix(b, y, 0.58), 0.027)),
            n,
            tint(C.blue, C.glaze, random(col + 2, row) * 0.73),
          );
      }
    }
  }
  const cap = Array.from({ length: 12 }, (_, i) => polyPoint(i, H, profile.apexRadius));
  face(out, 'roof', cap, up, C.dark);
}
function build(builder, lod) {
  const out = turned(builder);
  walls(out, lod);
  footing(out, lod);
  panelRelief(out, lod);
  drum(out, lod);
  roof(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
