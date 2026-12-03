import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  panel,
  ring,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.94),
  masonry: surface('trim', 'brick_stack', 0.92),
  lime: surface('wall', 'plaster_lime', 0.93),
  mosaic: surface('trim', 'tile_mosaic', 0.53),
  tile: surface('trim', 'tile_glazed', 0.47),
  paving: surface('foundation', 'stone_limestone_weathered', 0.95),
  wood: surface('door', 'wood_vertical', 0.86),
  pipe: surface('trim', 'metal_painted', 0.71, 0.13),
};
const C = palette({
  buff: 'bc9c77',
  weathered: 'a38465',
  red: 'ac7d68',
  orange: 'b76b4e',
  rim: 'bf7956',
  brown: '9b7b5a',
  dome: 'b59c78',
  mortar: 'a5957f',
  gold: 'd6bd86',
  lime: 'e0d8c7',
  white: 'dad9cf',
  dark: '3d3a33',
  backing: '81978c',
  green: '6ca79c',
  blue: '478692',
  deep: '416e77',
  pale: 'd3d0ac',
  ochre: 'ceae72',
  stone: 'a3998a',
  sill: 'b3a596',
  oak: '77604c',
  oakLight: '8e6b4d',
});
const {
  axis: [U, V],
  shell,
  threshold: G,
  frontZ: Z,
  wallBottom,
  valueAtStairs,
} = JSON.parse(readFileSync(new URL('../asaf-plan.json', import.meta.url), 'utf8'));
const HALF = 4.083;
const REAR = (shell[0][1] + shell[3][1]) / 2;
const TOP = G + 7.92;
const BACK_OF_PORTAL = Z - 2.18;
const BODY_ROOF = G + 4.57;
const FRONT = [0, 0, 1];
const BACK = [0, 0, -1];
const UP = [0, 1, 0];
const WINDOW = { anchors: [-2.39, -0.8, 0.8, 2.39], half: 0.43, base: G + 5.59, top: G + 6.88 };
const FRAME = 2.19;
const OPENING = 1.87;
const WIDTH = 1.96;
const DOOR = 0.67;
const SPRING = G + 2.53;
const RISE = 1.6;
const HEAD = G + 4.86;
const REVEAL = 1.12;
const doorY = G + 1.97;
const cartoucheY = G + 2.31;
const shape = (x) => Math.sqrt(1 - x * x) * (1 - 0.23 * Math.abs(x));
const rgbMix = (x, y, t) => x.map((value, i) => mix(value, y[i], t));
const axis = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const wall = (z, normal = FRONT) => ({ p: (x, y, d = 0) => [x, y, z + d], normal });

function rotate(out) {
  const add = (method) => (slot, color, points, normal, uv, vertices) =>
    out[method](slot, color, points.map(axis), axis(normal), uv, vertices);
  return {
    addTriangle: add('addTriangle'),
    addQuad: add('addQuad'),
    addConvexPolygon: add('addConvexPolygon'),
  };
}

function planar(out, slot, points, z, normal, color) {
  const triangles = earcut(points.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((index) => [...points[index], z]),
      normal,
      color,
    );
  }
}

function band(out, z, a, b, y, height, slot, color, normal = FRONT) {
  panel(out, slot, wall(z, normal), a, b, y, y + height, 0, color);
}

function body(out, lod) {
  const w = HALF - 0.055;
  block(
    out,
    'paving',
    -HALF,
    wallBottom,
    REAR,
    HALF * 2,
    G - 0.015 - wallBottom,
    Z - REAR,
    C.stone,
  );
  block(
    out,
    'wall',
    -w,
    G - 0.016,
    REAR + 0.045,
    w * 2,
    BODY_ROOF - G + 0.016,
    BACK_OF_PORTAL - REAR,
    C.buff,
  );
  for (const [floor, height, widen] of [
    [BODY_ROOF - 0.08, 0.12, 0.05],
    [BODY_ROOF + 0.04, 0.19, 0.035],
    [BODY_ROOF + 0.23, 0.09, 0.08],
  ]) {
    block(
      out,
      'masonry',
      -w - widen,
      floor,
      REAR - widen + 0.05,
      2 * (w + widen),
      height,
      BACK_OF_PORTAL - REAR + widen,
      colorOfEntablature(height),
    );
  }
  for (const sign of [-1, 1]) {
    const x = sign * HALF;
    face(
      out,
      'wall',
      [
        [x, G, BACK_OF_PORTAL],
        [x, G, Z],
        [x, TOP, Z],
        [x, TOP, BACK_OF_PORTAL],
      ],
      [sign, 0, 0],
      C.buff,
    );
    if (lod > 0)
      for (const y of [BODY_ROOF + 0.32, G + 5.19]) {
        face(
          out,
          'masonry',
          [
            [x + sign * 0.013, y, BACK_OF_PORTAL],
            [x + sign * 0.013, y, Z],
            [x + sign * 0.013, y + 0.08, Z],
            [x + sign * 0.013, y + 0.08, BACK_OF_PORTAL],
          ],
          [sign, 0, 0],
          C.mortar,
        );
      }
  }
  face(
    out,
    'masonry',
    [
      [-HALF, TOP, BACK_OF_PORTAL],
      [HALF, TOP, BACK_OF_PORTAL],
      [HALF, TOP, Z],
      [-HALF, TOP, Z],
    ],
    UP,
    C.red,
  );
  band(
    out,
    BACK_OF_PORTAL,
    -HALF,
    HALF,
    G + 3.83,
    WINDOW.base - (G + 3.83),
    'wall',
    C.weathered,
    BACK,
  );
  const base = Math.min(...valueAtStairs[1].grade) - 0.23;
  const step = Math.max(...valueAtStairs[1].grade) + 0.065;
  block(out, 'paving', -2.19, base, Z - 0.015, 4.38, G + 0.021 - base, 0.31, C.sill);
  block(out, 'paving', -2.23, base, Z + 0.295, 4.46, step - base, 0.22, C.stone);
}

function colorOfEntablature(height) {
  return height > 0.15 ? C.weathered : C.brown;
}

function dome(out, lod) {
  const center = [0, -2.55];
  const y = BODY_ROOF + 0.31;
  const rt = 2.34;
  const count = [16, 28, 44, 56][lod];
  const n = [9, 15, 25, 39][lod];
  ring(
    out,
    'masonry',
    center,
    [
      [y - 0.01, rt + 0.25],
      [y + 0.1, rt + 0.21],
      [y + 0.23, rt + 0.09],
    ],
    lod === 0 ? 8 : 16,
    C.weathered,
  );
  const p = (angle, j) => {
    const e = (Math.PI * j) / (2 * n);
    const u = mix(1, 0.92, j / n);
    const r = Math.max(0.016, rt * Math.cos(e) * u);
    return [r * Math.cos(angle), y + 0.23 + 2.56 * Math.sin(e), center[1] + r * Math.sin(angle)];
  };
  const ventFace = Math.floor(count / 2);
  const ventRows = [0, 4, 5, 7][lod];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count;
      const b = ((i + 1) * 2 * Math.PI) / count;
      const nrm = [Math.cos((a + b) / 2), 0.41, Math.sin((a + b) / 2)];
      const vent = j < ventRows && Math.abs(i + 0.5 - ventFace) < 1;
      const points = [p(a, j), p(b, j), p(b, j + 1), p(a, j + 1)];
      if (vent) {
        const recess = points.map(([x, y, z]) => [x + 0.19, y, z]);
        face(out, 'wall', recess, nrm, C.dark);
        if (j === ventRows - 1)
          face(out, 'masonry', [points[2], points[3], recess[3], recess[2]], [0, -1, 0], C.brown);
        continue;
      }
      const color = rgbMix(C.dome, C.weathered, ((i * 3 + j * 7) % 17) / 102);
      face(out, 'wall', points, nrm, color);
    }
}

function openings(out, lod) {
  const { anchors, half, base, top } = WINDOW;
  for (const [z, normal] of [
    [Z, FRONT],
    [BACK_OF_PORTAL, BACK],
  ]) {
    let left = -HALF;
    band(out, z, -HALF, HALF, top, TOP - top, 'wall', C.red, normal);
    for (const x of anchors) {
      band(out, z, left, x - half, base, top - base, 'wall', C.red, normal);
      left = x + half;
    }
    band(out, z, left, HALF, base, top - base, 'wall', C.red, normal);
  }
  const inner = Z - 0.159;
  for (const x of anchors) {
    const x0 = x - half;
    const x1 = x + half;
    for (const [a, n] of [
      [x0, [1, 0, 0]],
      [x1, [-1, 0, 0]],
    ]) {
      face(
        out,
        'masonry',
        [
          [a, base, Z],
          [a, base, BACK_OF_PORTAL],
          [a, top, BACK_OF_PORTAL],
          [a, top, Z],
        ],
        n,
        C.brown,
      );
    }
    for (const [height, n] of [
      [base, UP],
      [top, [0, -1, 0]],
    ]) {
      face(
        out,
        'masonry',
        [
          [x0, height, Z],
          [x1, height, Z],
          [x1, height, BACK_OF_PORTAL],
          [x0, height, BACK_OF_PORTAL],
        ],
        n,
        C.mortar,
      );
    }
    block(out, 'masonry', x0 - 0.045, G + 6.88, Z - 0.06, half * 2 + 0.09, 0.11, 0.13, C.mortar);
    if (lod === 0) {
      band(out, inner, x0, x1, base, top - base, 'lime', C.mortar);
      continue;
    }
    const columns = lod === 1 ? 3 : 4;
    const rows = lod === 1 ? 5 : 7;
    const dx = (2 * half) / columns;
    const dy = (top - base) / rows;
    for (let iy = 0; iy < rows; iy++)
      for (let ix = 0; ix < columns; ix++) {
        const cx = x0 + dx * (ix + 0.5),
          cy = base + dy * (iy + 0.5);
        for (let k = 0; k < 8; k++) {
          const a = (Math.PI / 4) * k,
            b = (Math.PI / 4) * (k + 1);
          const p = (theta, scale, z) => [
            cx + dx * Math.cos(theta) * scale,
            cy + dy * Math.sin(theta) * scale,
            z,
          ];
          const square = (theta, z) => {
            const v = [Math.cos(theta), Math.sin(theta)];
            const f = 0.5 / Math.max(...v.map(Math.abs));
            return [cx + dx * v[0] * f, cy + dy * v[1] * f, z];
          };
          const inset = 0.355 + 0.01 * ((iy + ix + k) % 3);
          face(
            out,
            'lime',
            [square(a, inner), square(b, inner), p(b, inset, inner), p(a, inset, inner)],
            FRONT,
            C.lime,
          );
          if (lod > 1)
            face(
              out,
              'lime',
              [
                p(a, inset, inner),
                p(b, inset, inner),
                p(b, inset, inner - 0.055),
                p(a, inset, inner - 0.055),
              ],
              [-Math.cos((a + b) / 2), -Math.sin((a + b) / 2), 0],
              C.mortar,
            );
          if (lod === 3)
            face(
              out,
              'lime',
              [
                square(a, inner - 0.053),
                square(b, inner - 0.053),
                p(b, inset, inner - 0.053),
                p(a, inset, inner - 0.053),
              ],
              BACK,
              C.mortar,
            );
        }
      }
  }
}

function crest(out, lod) {
  block(out, 'masonry', -HALF, TOP - 0.18, Z - 0.42, 2 * HALF, 0.19, 0.49, C.red);
  block(out, 'masonry', -HALF, TOP, Z - 0.46, 2 * HALF, 0.077, 0.57, C.mortar);
  const n = 11;
  for (let i = 0; i < n; i++) {
    const cx = -3.72 + (7.44 * i) / (n - 1);
    const sy = TOP + 0.067;
    const raw =
      lod === 0
        ? [
            [-0.28, 0],
            [0, 0.57],
            [0.28, 0],
          ]
        : [
            [-0.3, 0],
            [-0.19, 0.16],
            [-0.125, 0.26],
            [-0.12, 0.37],
            [-0.21, 0.34],
            [-0.26, 0.23],
            [-0.29, 0.36],
            [-0.24, 0.48],
            [-0.12, 0.52],
            [0, 0.64],
            [0.12, 0.52],
            [0.24, 0.48],
            [0.29, 0.36],
            [0.26, 0.23],
            [0.21, 0.34],
            [0.12, 0.37],
            [0.125, 0.26],
            [0.19, 0.16],
            [0.3, 0],
          ];
    const p = raw.map(([x, y]) => [x + cx, y + sy]);
    const front = Z + 0.033,
      back = Z - 0.21;
    planar(out, 'masonry', p, front, FRONT, C.orange);
    planar(out, 'masonry', p, back, BACK, C.red);
    for (let k = 0; k < p.length; k++) {
      const a = p[k],
        b = p[(k + 1) % p.length];
      face(
        out,
        'masonry',
        [
          [...a, front],
          [...b, front],
          [...b, back],
          [...a, back],
        ],
        [a[1] - b[1], b[0] - a[0], 0],
        C.rim,
      );
    }
  }
  for (const s of [-1, 1]) {
    const pos = [s * (HALF - 0.026), Z + 0.11];
    ring(
      out,
      'pipe',
      pos,
      [
        [G + 0.29, 0.089],
        [TOP + 0.95, 0.089],
      ],
      lod ? 10 : 5,
      C.white,
    );
    ring(
      out,
      'masonry',
      pos,
      [
        [TOP + 0.91, 0.118],
        [TOP + 1.18, 0.118],
        [TOP + 1.29, 0.08],
        [TOP + 1.34, 0.01],
      ],
      lod ? 10 : 5,
      C.orange,
    );
    if (lod > 0)
      for (const y of [G + 0.44, G + 2.86, G + 5.03, G + 7.04]) {
        ring(
          out,
          'pipe',
          pos,
          [
            [y, 0.106],
            [y + 0.055, 0.106],
          ],
          8,
          C.mortar,
        );
      }
  }
}

function mosaic(out, lod, wallZ, openingWidth, archTop) {
  const bg = lod === 0 ? C.deep : C.backing;
  const N = [8, 12, 20, 28][lod];
  for (let i = 0; i < N; i++) {
    const x = mix(-1, 1, i / N),
      next = mix(-1, 1, (i + 1) / N);
    const low =
      Math.abs(x) < DOOR / openingWidth + 0.001 && Math.abs(next) < DOOR / openingWidth + 0.001
        ? doorY
        : G;
    if (low === G) {
      for (const s of [
        [x, Math.min(next, -DOOR / openingWidth)],
        [Math.max(x, DOOR / openingWidth), next],
      ]) {
        if (s[1] - s[0] > 0.001)
          band(out, wallZ, openingWidth * s[0], openingWidth * s[1], G, doorY - G, 'mosaic', bg);
      }
    }
    face(
      out,
      'mosaic',
      [
        [openingWidth * x, doorY, wallZ],
        [openingWidth * next, doorY, wallZ],
        [openingWidth * next, archTop(next), wallZ],
        [openingWidth * x, archTop(x), wallZ],
      ],
      FRONT,
      bg,
    );
  }
  if (lod === 0) return;
  const grid = lod === 1 ? 0.47 : lod === 2 ? 0.3 : 0.226;
  const weights = lod > 1 ? ['pale', 'deep', 'blue', 'ochre', 'green'] : ['deep', 'pale', 'blue'];
  for (let iy = 0; iy < Math.ceil((archTop(0) - G) / grid); iy++) {
    const y = G + 0.67 + iy * grid;
    for (let ix = -12; ix <= 12; ix++) {
      const x = grid * (ix + (iy % 2 ? 0.5 : 0));
      const k = 0.493 * grid;
      if (
        Math.abs(x) + k > openingWidth ||
        y + k > Math.min(archTop((x - k) / openingWidth), archTop((x + k) / openingWidth))
      )
        continue;
      if (Math.abs(x) < DOOR + k && y < doorY + k) continue;
      if (Math.abs(x) < 0.96 + k && Math.abs(y - cartoucheY) < 0.29 + k) continue;
      const z = wallZ + 0.012;
      const order = [
        [x, y + k],
        [x + k, y],
        [x, y - k],
        [x - k, y],
      ];
      face(
        out,
        'tile',
        order.map((p) => [...p, z]),
        FRONT,
        C[weights[(Math.abs(ix * 7) + iy * 3) % weights.length]],
      );
      if (lod > 1) {
        const lo = order.map(([a, b]) => [mix(x, a, 0.45), mix(y, b, 0.45), z + 0.004]);
        face(out, 'tile', lo, FRONT, (ix + iy) % 3 === 0 ? C.deep : C.pale);
        if (lod === 3) {
          for (const s of [-1, 1]) {
            const k0 = 0.094 * grid;
            const points = [
              [x - k0, y + s * k * 0.49],
              [x, y + s * k * 0.85],
              [x + k0, y + s * k * 0.49],
              [x, y + s * k * 0.38],
            ];
            face(
              out,
              'tile',
              points.map((p) => [...p, z + 0.007]),
              FRONT,
              C.deep,
            );
          }
        }
      }
    }
  }
  for (const s of [-1, 1])
    band(
      out,
      wallZ + 0.008,
      Math.min(s * DOOR, s * openingWidth),
      Math.max(s * DOOR, s * openingWidth),
      G,
      0.63,
      'tile',
      C.green,
    );
}

function entry(out, lod) {
  const start = G + 0.03,
    n = [8, 12, 22, 32][lod];
  const w = wall(Z);
  for (const [a, b] of [
    [-HALF, -FRAME],
    [FRAME, HALF],
  ]) {
    const courses = [
      [wallBottom, G + 3.91, 0],
      [G + 3.91, G + 4.2, 0.19],
      [G + 4.2, G + 4.67, 0.38],
      [G + 4.67, G + 5.14, 0.65],
      [G + 5.14, WINDOW.base, 0.86],
    ];
    for (const [y, top, blend] of courses)
      panel(out, 'wall', w, a, b, y, top, 0, rgbMix(C.buff, C.red, blend));
  }
  band(out, Z, -FRAME, FRAME, HEAD + 0.704, WINDOW.base - (HEAD + 0.704), 'wall', C.red);
  band(out, Z, -FRAME, FRAME, HEAD + 0.052, 0.17, 'masonry', C.mortar);
  band(out, Z - 0.063, -FRAME + 0.045, FRAME - 0.045, HEAD + 0.224, 0.48, 'lime', C.gold);
  band(out, Z, -FRAME, -FRAME + 0.045, HEAD + 0.224, 0.48, 'wall', C.red);
  band(out, Z, FRAME - 0.045, FRAME, HEAD + 0.224, 0.48, 'wall', C.red);
  const arch = (s) => SPRING + RISE * shape(s);
  const outer = (s) => arch(s) + shape(s) * 0.17 + 0.01;
  const qz = Z - REVEAL;
  for (const s of [-1, 1]) {
    const [l, r] = [s * WIDTH, s * FRAME].sort((a, b) => a - b);
    band(out, Z - 0.029, l, r, start, SPRING - start + 0.01, 'lime', C.gold);
    const [a, b] = [s * OPENING, s * WIDTH].sort((a, b) => a - b);
    band(out, Z - 0.01, a, b, start, SPRING - start, 'masonry', C.rim);
    const x = s * OPENING;
    face(
      out,
      'mosaic',
      [
        [x, start, Z],
        [x, SPRING, Z],
        [x, SPRING, qz],
        [x, start, qz],
      ],
      [-s, 0, 0],
      C.deep,
    );
    band(
      out,
      Z + 0.047,
      s * (FRAME - 0.032) - 0.032,
      s * (FRAME - 0.032) + 0.032,
      start,
      HEAD - start + 0.04,
      'lime',
      C.lime,
    );
  }
  const top = HEAD + 0.052;
  for (const side of [-1, 1]) {
    const [l, r] = [side * WIDTH, side * FRAME].sort((a, b) => a - b);
    band(out, Z - 0.029, l, r, SPRING + 0.01, top - SPRING - 0.01, 'lime', C.gold);
  }
  for (let i = 0; i < n; i++) {
    const a = mix(-1, 1, i / n),
      b = mix(-1, 1, (i + 1) / n);
    const u = a * OPENING,
      v = b * OPENING;
    const j = a * WIDTH,
      k = b * WIDTH;
    face(
      out,
      'lime',
      [
        [j, outer(a), Z - 0.029],
        [k, outer(b), Z - 0.029],
        [k, top, Z - 0.029],
        [j, top, Z - 0.029],
      ],
      FRONT,
      C.gold,
    );
    face(
      out,
      'masonry',
      [
        [u, arch(a), Z - 0.008],
        [v, arch(b), Z - 0.008],
        [k, outer(b), Z - 0.008],
        [j, outer(a), Z - 0.008],
      ],
      FRONT,
      rgbMix(C.orange, C.mortar, 0.26 + (i % 4) * 0.12),
    );
    face(
      out,
      'mosaic',
      [
        [u, arch(a), Z],
        [v, arch(b), Z],
        [v, arch(b), qz],
        [u, arch(a), qz],
      ],
      [0, -1, 0],
      rgbMix(C.deep, C.blue, 0.21 + 0.1 * (i % 4)),
    );
    if (lod > 0) {
      for (const d of [-0.16, -0.32, -0.62, -0.97]) {
        face(
          out,
          'tile',
          [
            [u, arch(a) - 0.008, Z + d],
            [v, arch(b) - 0.008, Z + d],
            [v, arch(b) - 0.008, Z + d - 0.043],
            [u, arch(a) - 0.008, Z + d - 0.043],
          ],
          [0, -1, 0],
          C.pale,
        );
      }
    }
  }
  mosaic(out, lod, qz, OPENING, arch);
  band(out, Z + 0.039, -FRAME, FRAME, HEAD, 0.057, 'lime', C.lime);
  band(out, qz + 0.024, -DOOR - 0.12, -DOOR + 0.015, start, doorY - start + 0.13, 'lime', C.lime);
  band(out, qz + 0.024, DOOR - 0.015, DOOR + 0.12, start, doorY - start + 0.13, 'lime', C.lime);
  band(out, qz + 0.024, -DOOR - 0.12, DOOR + 0.12, doorY, 0.13, 'lime', C.lime);
  const portalDoor = qz - 0.225;
  band(out, portalDoor, -DOOR, DOOR, start, doorY - start, 'wood', C.oak);
  for (const x of [-DOOR, DOOR])
    face(
      out,
      'wood',
      [
        [x, start, qz],
        [x, start, portalDoor],
        [x, doorY, portalDoor],
        [x, doorY, qz],
      ],
      [-Math.sign(x), 0, 0],
      C.oakLight,
    );
  face(
    out,
    'masonry',
    [
      [-OPENING, start, Z],
      [OPENING, start, Z],
      [OPENING, start, portalDoor],
      [-OPENING, start, portalDoor],
    ],
    UP,
    C.stone,
  );
  if (lod > 0)
    for (const s of [-1, 1]) {
      const y = start + 0.13;
      const x = s * 0.35;
      const z = portalDoor + 0.008;
      const height = doorY - y - 0.12;
      for (const h of [0.07, height * 0.54, height - 0.033])
        band(out, z, x - 0.225, x + 0.225, y + h, 0.035, 'wood', C.oakLight);
      for (const d of [-0.225, 0.216])
        band(out, z, x + d, x + d + 0.025, y, height, 'wood', C.oakLight);
    }
  if (lod > 1) {
    const plate = [
      [-0.91, -0.19],
      [-0.71, -0.34],
      [0.71, -0.34],
      [0.91, -0.19],
      [0.91, 0.19],
      [0.71, 0.34],
      [-0.71, 0.34],
      [-0.91, 0.19],
    ];
    for (const [factor, z, col] of [
      [1, qz + 0.019, C.lime],
      [0.9, qz + 0.024, C.deep],
      [0.73, qz + 0.032, C.green],
    ]) {
      face(
        out,
        'tile',
        plate.map(([x, y]) => [x * factor, cartoucheY + y * factor, z]),
        FRONT,
        col,
      );
    }
    band(out, qz + 0.038, -0.25, 0.25, cartoucheY - 0.224, 0.052, 'tile', C.ochre);
    band(out, qz + 0.038, -0.25, 0.25, cartoucheY + 0.177, 0.052, 'tile', C.ochre);
  }
  if (lod > 1) {
    for (const i of [0, 1, 2, 3])
      for (const s of [-1, 1]) {
        const x = s * (2.95 + Math.floor(i / 2) * 0.62);
        const y = G + 3.04 + (i % 2) * 1.18;
        beam(
          out,
          'masonry',
          [x - 0.075, y, Z + 0.006],
          [x + 0.075, y, Z + 0.006],
          0.045,
          0.015,
          C.weathered,
        );
      }
  }
}

function build(out, lod) {
  const model = rotate(out);
  body(model, lod);
  dome(model, lod);
  entry(model, lod);
  openings(model, lod);
  crest(model, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
