/** The present four-portico villa and attached stair flights at La Rotonda. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.98),
  limestone: surface('trim', 'stone_limestone_raw', 0.93),
  steps: surface('foundation', 'stone_limestone_raw', 0.97),
  tile: surface('roof', 'tile_ceramic', 0.9),
  glazing: surface('trim', 'metal_painted', 0.74, 0.05),
  timber: surface('door', 'wood_plain', 0.93),
};
const color = palette({
  plaster: 'e2d7bf',
  pier: 'ded3bd',
  stone: 'e9e3d4',
  gray: 'cfc7b6',
  steps: 'cbc6b9',
  tile: 'a66551',
  ridge: '92533e',
  eave: '4b4039',
  glass: '40505a',
  frame: '302928',
  bronze: '4b4b43',
  door: '453931',
  dark: '302d2c',
  statuary: 'dfd7c3',
});
const up = [0, 1, 0];
const { east, south } = site.axes;
const { deck, bodyEave, body, roofBelt } = site;
const turn = ([x, y, z], index) =>
  [
    [x, y, z],
    [z, y, -x],
    [-x, y, -z],
    [-z, y, x],
  ][index];
const bearing = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];

function rotated(out, rotate) {
  return Object.fromEntries(
    ['addQuad', 'addTriangle', 'addConvexPolygon'].map((method) => [
      method,
      (slot, ref, points, normal, uv, tint) =>
        out[method](slot, ref, points.map(rotate), rotate(normal), uv, tint),
    ]),
  );
}
function prism(out, slot, shape, z0, z1, tint, edges = true) {
  const near = shape.map(([x, y]) => [x, y, z1]);
  const far = shape.map(([x, y]) => [x, y, z0]);
  const indices = earcut(shape.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const idx = indices.slice(i, i + 3);
    const [a, b, c] = idx.map((k) => shape[k]);
    if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) < 1e-7) continue;
    face(
      out,
      slot,
      idx.map((j) => near[j]),
      [0, 0, 1],
      tint,
    );
    face(
      out,
      slot,
      idx.map((j) => far[j]),
      [0, 0, -1],
      tint,
    );
  }
  if (!edges) return;
  const winding =
    shape.reduce((sum, a, i) => {
      const b = shape[(i + 1) % shape.length];
      return sum + a[0] * b[1] - b[0] * a[1];
    }, 0) > 0
      ? 1
      : -1;
  for (let i = 0; i < shape.length; i++) {
    const j = (i + 1) % shape.length;
    const [x0, y0] = shape[i];
    const [x1, y1] = shape[j];
    face(
      out,
      slot,
      [far[i], far[j], near[j], near[i]],
      [(y1 - y0) * winding, (x0 - x1) * winding, 0],
      tint,
    );
  }
}
function radial(out, slot, cx, cz, profile, n, tint, scaleX = 1, scaleZ = 1) {
  for (let row = 1; row < profile.length; row++) {
    const [ya, ra, xa = 0, za = 0] = profile[row - 1];
    const [yb, rb, xb = 0, zb = 0] = profile[row];
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n;
      const b = ((i + 1) * 2 * Math.PI) / n;
      const p = (theta, y, r, x, z) => [
        cx + x + Math.cos(theta) * r * scaleX,
        y,
        cz + z + Math.sin(theta) * r * scaleZ,
      ];
      face(
        out,
        slot,
        [p(a, ya, ra, xa, za), p(b, ya, ra, xa, za), p(b, yb, rb, xb, zb), p(a, yb, rb, xb, zb)],
        [Math.cos((a + b) * 0.5), 0.1, Math.sin((a + b) * 0.5)],
        tint,
      );
    }
  }
}
function plate(out, slot, faceX, faceY, depth, halfWidth, halfHeight, lod, tint) {
  const n = [6, 8, 14, 20][lod];
  const shape = Array.from({ length: n }, (_, i) => {
    const a = (i * Math.PI * 2) / n;
    return [faceX + Math.cos(a) * halfWidth, faceY + Math.sin(a) * halfHeight, depth];
  });
  face(out, slot, shape, [0, 0, 1], tint);
}
function facadeRect(out, slot, x, y, z, w, h, tint) {
  face(
    out,
    slot,
    [
      [x, y, z],
      [x + w, y, z],
      [x + w, y + h, z],
      [x, y + h, z],
    ],
    [0, 0, 1],
    tint,
  );
}
function detailWindow(out, x, y, z, width, height, pediment, lod) {
  const left = x - width / 2;
  if (lod < 2) {
    if (lod === 1 && pediment)
      facadeRect(
        out,
        'limestone',
        left - 0.1,
        y - 0.1,
        z + 0.012,
        width + 0.2,
        height + 0.2,
        color.stone,
      );
    facadeRect(out, 'glazing', left, y, z + 0.028, width, height, color.glass);
    return;
  }
  block(out, 'glazing', left, y, z, width, height, 0.034, color.glass);
  const a = pediment ? 0.12 : 0.071;
  for (const u of [left - a, left + width]) {
    block(out, 'limestone', u, y - 0.07, z - 0.024, a, height + 0.155, 0.08, color.gray);
  }
  block(
    out,
    'limestone',
    left - a * 1.25,
    y - 0.125,
    z - 0.07,
    width + 2.5 * a,
    0.11,
    0.19,
    color.stone,
  );
  block(out, 'limestone', left - a, y + height, z - 0.047, width + 2 * a, a, 0.14, color.stone);
  block(out, 'glazing', x - 0.032, y + 0.03, z + 0.033, 0.064, height - 0.058, 0.026, color.frame);
  block(
    out,
    'glazing',
    left + 0.045,
    y + height * 0.74,
    z + 0.033,
    width - 0.09,
    0.062,
    0.026,
    color.frame,
  );
  if (pediment) {
    const u = width * 0.59 + 0.17;
    const top = y + height + 0.125;
    const ridge = [x, top + 0.35, z + 0.115];
    prism(
      out,
      'limestone',
      [
        [x - u, top],
        [x + u, top],
        [x, top + 0.35],
      ],
      z - 0.096,
      z + 0.079,
      color.pier,
    );
    beam(out, 'limestone', [x - u, top, z + 0.105], ridge, 0.081, 0.092, color.stone);
    beam(out, 'limestone', ridge, [x + u, top, z + 0.105], 0.081, 0.092, color.stone);
  }
}

function facades(out, i, lod) {
  const width = body[(i + 1) % 4] + body[(i + 3) % 4];
  const left = -body[(i + 3) % 4];
  const z = body[i];
  if (lod < 2) {
    facadeRect(out, 'plaster', left, site.base, z, width, bodyEave - site.base, color.plaster);
    facadeRect(out, 'limestone', left, site.base, z + 0.016, width, 1.64, color.gray);
    for (const y of [3.0, 9.07, 11.52])
      facadeRect(out, 'limestone', left, y, z + 0.026, width, 0.19, color.stone);
  } else {
    block(
      out,
      'plaster',
      left,
      site.base,
      z - 0.25,
      width,
      bodyEave - site.base,
      0.25,
      color.plaster,
    );
    block(
      out,
      'limestone',
      left - 0.045,
      site.base,
      z - 0.03,
      width + 0.09,
      1.5,
      0.105,
      color.gray,
    );
    for (const y of [2.63, 3.0, 8.94, 9.13, 9.31, 11.52]) {
      block(out, 'limestone', left - 0.05, y, z + 0.004, width + 0.1, 0.13, 0.12, color.stone);
    }
  }
  for (const x of [-9.42, 9.69]) {
    detailWindow(out, x, 3.64, z + 0.004, 1.28, 2.6, true, lod);
    detailWindow(out, x + 0.06, 0.83, z + 0.004, 1.14, 0.79, false, lod);
    detailWindow(out, x, 9.81, z + 0.004, 1.25, 1.23, false, lod);
  }
  for (const x of [-3.38, 3.38]) {
    detailWindow(out, x, 3.57, z + 0.005, 0.83, 2.18, false, Math.max(lod - 1, 0));
    if (lod > 0) detailWindow(out, x, 7.06, z + 0.005, 0.85, 0.64, false, Math.max(lod - 1, 0));
  }
  if (lod < 2) facadeRect(out, 'timber', -0.9, deck + 0.11, z + 0.027, 1.8, 3.45, color.door);
  else block(out, 'timber', -0.9, deck + 0.11, z + 0.017, 1.8, 3.45, 0.044, color.door);
  if (lod > 1) {
    const y = deck + 3.63;
    prism(
      out,
      'limestone',
      [
        [-1.39, y],
        [1.39, y],
        [0, y + 0.43],
      ],
      z,
      z + 0.19,
      color.gray,
    );
    for (const x of [-0.95, 0.95])
      block(out, 'limestone', x - 0.1, deck + 0.08, z, 0.2, 3.58, 0.18, color.stone);
  }
}
function stair(out, stair, lod) {
  const [a, b] = stair.outer;
  const bottom = Math.min(site.base, ...stair.edgeGrade.map((y) => y - 0.51));
  const front = stair.toe;
  const back = stair.portico - 0.07;
  const n = [4, 10, stair.count, stair.count][lod];
  const left = a + 0.478;
  const right = b - 0.478;
  let prior = [bottom, bottom];
  for (let i = 0; i < n; i++) {
    const z = mix(front, back, i / n);
    const end = mix(front, back, (i + 1) / n);
    const [yl, yr] = stair.footRoad.map((y) => mix(y + 0.032, deck, i / (n - 1)));
    face(
      out,
      'steps',
      [
        [left, prior[0], z],
        [right, prior[1], z],
        [right, yr, z],
        [left, yl, z],
      ],
      [0, 0, 1],
      color.steps,
    );
    face(
      out,
      'steps',
      [
        [left, yl, z],
        [right, yr, z],
        [right, yr, end],
        [left, yl, end],
      ],
      up,
      color.steps,
    );
    prior = [yl, yr];
  }
  const wingEnd = stair.toe - 0.03;
  const span = wingEnd - (stair.portico - 0.33);
  for (const x of [a, b - 0.48]) {
    block(
      out,
      'plaster',
      x,
      bottom,
      stair.portico - 0.33,
      0.48,
      deck - bottom,
      span,
      color.plaster,
    );
    if (lod > 0)
      block(
        out,
        'limestone',
        x - 0.05,
        deck,
        stair.portico - 0.4,
        0.58,
        0.17,
        span + 0.08,
        color.stone,
      );
  }
}

function column(out, x, z, top, lod) {
  const n = [6, 6, 12, 16][lod];
  const r = 0.412;
  if (lod === 1) {
    radial(
      out,
      'limestone',
      x,
      z,
      [
        [deck, 0.46],
        [deck + 0.19, 0.42],
        [top - 0.17, 0.335],
        [top, 0.44],
      ],
      n,
      color.stone,
    );
    return;
  }
  if (lod > 1) {
    block(out, 'limestone', x - 0.5, deck, z - 0.5, 1.0, 0.125, 1.0, color.gray);
    radial(
      out,
      'limestone',
      x,
      z,
      [
        [deck + 0.125, 0.48],
        [deck + 0.22, 0.48],
        [deck + 0.34, r],
      ],
      n,
      color.stone,
    );
  }
  const base = deck + (lod > 0 ? 0.34 : 0.01);
  const neck = top - (lod > 0 ? 0.29 : 0.006);
  radial(
    out,
    'limestone',
    x,
    z,
    lod > 1
      ? [
          [base, r],
          [mix(base, neck, 0.32), r * 1.015],
          [neck, 0.335],
        ]
      : [
          [base, r],
          [neck, 0.335],
        ],
    n,
    color.stone,
  );
  if (lod > 0) block(out, 'limestone', x - 0.46, neck, z - 0.32, 0.92, 0.29, 0.64, color.stone);
  if (lod > 1) {
    for (const u of [-0.353, 0.353]) {
      plate(out, 'limestone', x + u, top - 0.18, z + 0.355, 0.17, 0.17, lod, color.gray);
      plate(out, 'limestone', x + u, top - 0.18, z + 0.365, 0.093, 0.091, lod, color.stone);
    }
  }
}

function archWall(out, x, from, to, bottom, top, lod) {
  const width = to - from;
  const c = (from + to) / 2;
  const radius = Math.min(width * 0.244, 1.18);
  const apex = top - 0.56;
  const spring = apex - radius;
  const n = [3, 5, 10, 14][lod];
  const shape = [
    [from, bottom],
    [c - radius, bottom],
    [c - radius, spring],
  ];
  for (let i = 1; i <= n; i++) {
    const angle = Math.PI * (1 - i / n);
    shape.push([c + radius * Math.cos(angle), spring + radius * Math.sin(angle)]);
  }
  shape.push([c + radius, bottom], [to, bottom], [to, top], [from, top]);
  prism(
    rotated(out, (v) => turn(v, 3)),
    'plaster',
    shape,
    -x - 0.25,
    -x + 0.25,
    color.pier,
    lod > 0,
  );
}
function lowProfile(out, slot, left, right, depth, y, rise, rear, tint) {
  prism(
    out,
    slot,
    [
      [left, y],
      [right, y],
      [(left + right) * 0.5, y + rise],
    ],
    rear,
    depth,
    tint,
  );
}
function pediment(out, stair, z0, top, lod) {
  const [left, right] = stair.outer;
  const middle = stair.center;
  const y = top + 0.53;
  const ridge = y + 2.04;
  const front = stair.portico + 0.15;
  const rear = z0 - 0.13;
  if (lod === 0) {
    facadeRect(
      out,
      'limestone',
      left - 0.12,
      top - 0.01,
      front,
      right - left + 0.24,
      0.55,
      color.stone,
    );
    face(
      out,
      'plaster',
      [
        [left, y, front],
        [right, y, front],
        [middle, ridge, front],
      ],
      [0, 0, 1],
      color.pier,
    );
  } else {
    block(
      out,
      'limestone',
      left - 0.12,
      top - 0.01,
      rear,
      right - left + 0.24,
      0.55,
      front - rear,
      color.stone,
    );
    lowProfile(out, 'plaster', left, right, front - 0.03, y, 2.04, rear, color.pier);
    beam(
      out,
      'limestone',
      [left - 0.19, y + 0.07, front + 0.033],
      [middle, ridge + 0.12, front + 0.033],
      0.21,
      0.22,
      color.stone,
    );
    beam(
      out,
      'limestone',
      [middle, ridge + 0.12, front + 0.033],
      [right + 0.19, y + 0.07, front + 0.033],
      0.21,
      0.22,
      color.stone,
    );
  }
  for (const [a, b, m] of [
    [left, middle, 1],
    [middle, right, -1],
  ]) {
    const ya = m > 0 ? y + 0.092 : ridge + 0.12;
    const yb = m > 0 ? ridge + 0.12 : y + 0.092;
    face(
      out,
      'tile',
      [
        [a, ya, front + 0.13],
        [b, yb, front + 0.13],
        [b, yb, rear - 0.03],
        [a, ya, rear - 0.03],
      ],
      up,
      color.tile,
    );
  }
  for (const x of lod > 0 ? [middle - 2.26, middle + 2.26] : []) {
    if (lod > 0)
      plate(out, 'limestone', x, y + 0.66, front + 0.013, 0.253, 0.205, lod, color.stone);
    plate(out, 'glazing', x, y + 0.66, front + 0.029, 0.195, 0.148, lod, color.dark);
  }
  if (lod > 0) {
    plate(out, 'limestone', middle, y + 0.82, front + 0.035, 0.39, 0.51, lod, color.stone);
    block(
      out,
      'limestone',
      middle - 0.71,
      top + 0.138,
      front - 0.02,
      1.42,
      0.225,
      0.078,
      color.gray,
    );
    if (lod > 1) {
      const count = lod === 3 ? 33 : 23;
      for (let j = 1; j < count; j++) {
        const u = mix(left, right, j / count);
        block(
          out,
          'limestone',
          u - 0.044,
          y - 0.142,
          front + 0.02,
          0.088,
          0.085,
          0.13,
          color.stone,
        );
        const b = ridge - (Math.abs(u - middle) * (ridge - y)) / ((right - left) * 0.5);
        block(
          out,
          'limestone',
          u - 0.045,
          b - 0.114,
          front + 0.014,
          0.09,
          0.091,
          0.124,
          color.stone,
        );
      }
    }
  }
}
function statuette(out, x, y, z, height, lod, pose) {
  const n = lod > 2 ? 8 : 5;
  const h = height;
  const lean = pose ? 0.1 * h : -0.07 * h;
  if (lod === 1) {
    radial(
      out,
      'limestone',
      x,
      z,
      [
        [y, 0.22],
        [y + 0.44 * h, 0.1],
        [y + 0.74 * h, 0.12, lean],
        [y + h, 0.045, lean],
      ],
      4,
      color.statuary,
      0.76,
      0.62,
    );
    return;
  }
  block(out, 'limestone', x - 0.3, y - 0.024, z - 0.22, 0.6, 0.15, 0.45, color.stone);
  const b = y + 0.125;
  radial(
    out,
    'limestone',
    x,
    z,
    [
      [b, 0.137 * h],
      [b + 0.26 * h, 0.108 * h],
      [b + 0.53 * h, 0.121 * h, lean * 0.5],
      [b + 0.7 * h, 0.154 * h, lean],
      [b + 0.79 * h, 0.093 * h, lean],
    ],
    n,
    color.statuary,
    0.76,
    0.62,
  );
  radial(
    out,
    'limestone',
    x + lean,
    z,
    [
      [b + 0.78 * h, 0.061 * h],
      [b + 0.87 * h, 0.079 * h],
      [b + 0.96 * h, 0.068 * h],
      [b + h, 0.033 * h],
    ],
    n,
    color.statuary,
    0.85,
    0.8,
  );
  if (lod < 2) return;
  beam(
    out,
    'limestone',
    [x + lean * 0.8 - 0.095 * h, b + 0.7 * h, z],
    [x - 0.18 * h, b + 0.52 * h, z - 0.04],
    0.047 * h,
    0.046 * h,
    color.gray,
  );
  beam(
    out,
    'limestone',
    [x + lean * 0.8 + 0.093 * h, b + 0.72 * h, z],
    [x + 0.205 * h, b + (pose ? 0.74 : 0.55) * h, z + 0.076],
    0.049 * h,
    0.048 * h,
    color.statuary,
  );
}
function porch(out, stair, z0, lod) {
  const [left, right] = stair.outer;
  const front = stair.portico;
  const columnZ = front - 0.53;
  const top = 8.98;
  const sideLength = front - z0;
  const span = right - left;
  block(
    out,
    'plaster',
    left,
    site.base,
    z0 - 0.034,
    span,
    deck - site.base,
    sideLength + 0.08,
    color.plaster,
  );
  for (const x of lod > 0 ? [left, right - 0.065] : []) {
    block(out, 'limestone', x, deck - 0.18, z0 - 0.03, 0.075, 0.18, sideLength + 0.09, color.gray);
  }
  for (let i = 0; i < 6; i++) {
    const x = mix(left + 0.61, right - 0.61, i / 5);
    column(out, x, columnZ, top, lod);
  }
  for (const x of [left + 0.235, right - 0.235])
    archWall(out, x, z0 - 0.03, front - 0.67, deck, top, lod);
  pediment(out, stair, z0, top, lod);
  if (lod > 0) {
    const middle = stair.center;
    for (const [x, y, t] of [
      [middle, top + 2.69, 1],
      [left + 0.04, top + 0.68, 0],
      [right - 0.04, top + 0.68, 1],
    ]) {
      statuette(out, x, y, front + 0.03, 1.49, lod, t);
    }
    for (const [x, t] of lod > 1
      ? [
          [left + 0.23, 0],
          [right - 0.23, 1],
        ]
      : []) {
      statuette(out, x, deck + 0.13, stair.toe - 0.24, 1.53, lod, t);
    }
  }
  if (lod > 1) {
    for (const x of [left, right]) {
      const side = x > 0 ? 1 : 3;
      const end = x > 0 ? x + 0.008 : -x + 0.008;
      const sign = x > 0 ? -1 : 1;
      const scope = rotated(out, (v) => turn(v, side));
      const c = sign * (z0 + sideLength * 0.46);
      const shape = [
        [c - 0.83, 0.05],
        [c + 0.83, 0.05],
        [c + 0.83, 1.76],
        [c + 0.65, 1.96],
        [c + 0.38, 2.085],
        [c, 2.112],
        [c - 0.38, 2.085],
        [c - 0.65, 1.96],
        [c - 0.83, 1.76],
      ];
      prism(scope, 'glazing', shape, end - 0.013, end + 0.026, color.dark);
    }
  }
}

function crown(out, lod) {
  const x0 = -body[3] - 0.28,
    x1 = body[1] + 0.28,
    z0 = -body[2] - 0.27,
    z1 = body[0] + 0.27;
  const ys = bodyEave;
  const eave = [
    [x0, ys, z0],
    [x0, ys, z1],
    [x1, ys, z1],
    [x1, ys, z0],
  ];
  const inside = [
    [-4.05, roofBelt, -4.05],
    [-4.05, roofBelt, 4.05],
    [4.05, roofBelt, 4.05],
    [4.05, roofBelt, -4.05],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'tile', [eave[i], eave[j], inside[j], inside[i]], up, color.tile);
  }
  face(out, 'tile', inside, up, color.ridge);
  block(out, 'glazing', x0, ys - 0.112, z0, x1 - x0, 0.11, z1 - z0, color.eave);
  const segments = [10, 16, 36, 54][lod];
  radial(
    out,
    'plaster',
    0,
    0,
    [
      [12.5, 5.81],
      [13.36, 5.77],
      [13.55, 5.83],
    ],
    segments,
    color.plaster,
  );
  radial(
    out,
    'tile',
    0,
    0,
    lod < 2
      ? [
          [13.54, 5.85],
          [14.59, 5.15],
          [15.82, 3.11],
          [16.35, 0.97],
        ]
      : [
          [13.54, 5.85],
          [13.88, 5.66],
          [14.3, 5.37],
          [14.73, 4.94],
          [15.16, 4.41],
          [15.57, 3.72],
          [15.98, 2.77],
          [16.36, 0.97],
        ],
    segments,
    color.tile,
  );
  radial(
    out,
    'glazing',
    0,
    0,
    [
      [16.33, 1.11],
      [16.53, 0.88],
      [16.83, 0.79],
      [16.99, 0.52],
      [17.06, 0.096],
    ],
    [4, 10, 16, 20][lod],
    color.bronze,
  );
  if (lod > 0) {
    // Generic rule: one chimney on each roof diagonal at two thirds of the mean mapped half-width.
    const c = (2 / 3) * (body.reduce((a, b) => a + b) / body.length);
    for (const [x, z] of [
      [-c, -c],
      [c, -c],
      [c, c],
      [-c, c],
    ]) {
      block(out, 'plaster', x - 0.29, 12.12, z - 0.29, 0.58, 0.94, 0.58, color.plaster);
      block(out, 'tile', x - 0.39, 13.06, z - 0.39, 0.78, 0.17, 0.78, color.ridge);
    }
  }
}

function build(target, lod) {
  const out = rotated(target, bearing);
  for (const stairCase of site.stairs) {
    const i = stairCase.side;
    const side = rotated(out, (p) => turn(p, i));
    facades(side, i, lod);
    stair(side, stairCase, lod);
    porch(side, stairCase, body[i], lod);
  }
  crown(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
