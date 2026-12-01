import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  ring,
  surface,
  trimBlock,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  rubble: surface('wall', 'stone_sandstone_raw', 0.93),
  carved: surface('trim', 'stone_sandstone', 0.86),
  granite: surface('trim', 'stone_granite', 0.94),
  plaster: surface('wall', 'plaster_lime', 0.88),
  tiles: surface('roof', 'tile_ceramic', 0.87),
  glazed: surface('trim', 'tile_glazed', 0.47),
  wood: surface('trim', 'wood_vertical', 0.87),
  iron: surface('trim', 'metal_painted', 0.74, 0.25),
};
const C = palette({
  wall: 'b6a591',
  pale: 'e4d4b7',
  trim: 'cbb99e',
  shadow: '756450',
  rubble: 'ac9780',
  stone: 'ad9a80',
  gray: '9b998a',
  slate: '898b83',
  dirt: '9b7958',
  moss: '848b70',
  black: '252a25',
  recess: '454034',
  plaster: 'e4e0cd',
  wood: '74604a',
  plank: '67533d',
  iron: '363337',
  tile: '9e6651',
  ridge: '815641',
  green: '56a48b',
  blue: '509bba',
  white: 'f7f3db',
});
const {
  outline: P,
  axis: [U, V],
  ground,
  courts: [patio],
  featureGrades,
} = JSON.parse(readFileSync(new URL('../veletas-plan.json', import.meta.url), 'utf8'));
const turn = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function frame(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(turn), turn(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(turn), turn(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(turn), turn(n), u, c);
    },
  };
}
function tint(a, b, t) {
  return a.map((v, i) => mix(v, b[i], t));
}
function noise(a, b, c = 0) {
  return ((((a * 173 + b * 907 + c * 337 + a * b * 71 + 293) % 1021) + 1021) % 1021) / 1021;
}
const LOD_STEPS = [4, 7, 12, 18];
function planarFill(out, slot, outer, holes, p, normal, color) {
  const all = outer.concat(...holes);
  let index = outer.length;
  const starts = holes.map((r) => {
    const i = index;
    index += r.length;
    return i;
  });
  const tri = earcut(all.flat(), starts);
  for (let k = 0; k < tri.length; k += 3) {
    const shape = tri.slice(k, k + 3).map((j) => all[j]);
    const [[x, y], [a, b], [u, v]] = shape;
    if (Math.abs((a - x) * (v - y) - (b - y) * (u - x)) > 1e-6)
      face(out, slot, shape.map(p), normal, color);
  }
}
function path(q, n, pad = 0) {
  if (q.circle)
    return Array.from({ length: n * 2 }, (_, i) => {
      const a = (2 * Math.PI * i) / (n * 2);
      return [q.c + (q.r + pad) * Math.cos(a), q.k + (q.r + pad) * Math.sin(a)];
    });
  const l = q.r + pad,
    h = q.h + pad;
  if (q.rect)
    return [
      [q.c - l, q.b - pad],
      [q.c + l, q.b - pad],
      [q.c + l, q.k + pad],
      [q.c - l, q.k + pad],
    ];
  return [
    [q.c - l, q.b - pad],
    [q.c + l, q.b - pad],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const theta = (i * Math.PI) / n;
      const y = q.pointed
        ? Math.pow(Math.max(0, 1 - Math.abs(Math.cos(theta))), 0.66)
        : Math.sin(theta);
      return [q.c + l * Math.cos(theta), q.k + h * y];
    }),
  ];
}
function wallPanel(out, slot, w, x0, x1, y0, y1, d, color) {
  face(
    out,
    slot,
    [w.p(x0, y0, d), w.p(x1, y0, d), w.p(x1, y1, d), w.p(x0, y1, d)],
    w.normal,
    color,
  );
}
function wall(out, w, b, t, openings, lod, slot, color) {
  const boundary = [
    [0, b[0]],
    [w.length, b[1]],
    [w.length, t[1]],
    [0, t[0]],
  ];
  planarFill(
    out,
    slot,
    boundary,
    openings.map((q) => path(q, LOD_STEPS[lod])),
    ([x, y]) => w.p(x, y),
    w.normal,
    color,
  );
}
function reveal(out, w, q, lod) {
  const n = LOD_STEPS[lod],
    inner = path(q, n),
    d = q.depth ?? 0.36;
  const depth = q.depthFactor ?? 1;
  for (const [[a, b], i] of pairs(closed(inner)).map((p, i) => [p, i])) {
    const rise = b[1] - a[1];
    const tangent = w.p(1, 0).map((v, j) => v - w.p(0, 0)[j]);
    const normal = [-tangent[0] * rise, b[0] - a[0], -tangent[2] * rise];
    const facing = i === 0 ? up : normal;
    face(
      out,
      'carved',
      [w.p(...a), w.p(...b), w.p(...b, -d), w.p(...a, -d)],
      facing,
      tint(C.trim, C.shadow, 0.34),
    );
  }
  if (!q.open)
    planarFill(
      out,
      q.slot ?? 'wood',
      inner,
      [],
      ([x, y]) => w.p(x, y, -d),
      w.normal,
      q.color ?? C.recess,
    );
  if (lod === 0 && !q.portico) return;
  const layers = q.layers ?? [0.21];
  let previous = inner,
    previousD = 0;
  for (const [j, pad] of layers.entries()) {
    const outer = path(q, n, pad),
      nextD = 0.043 * (j + 1) * depth;
    for (let i = 1; i < inner.length; i++) {
      const k = (i + 1) % inner.length;
      face(
        out,
        'carved',
        [
          w.p(...previous[i], previousD),
          w.p(...previous[k], previousD),
          w.p(...outer[k], nextD),
          w.p(...outer[i], nextD),
        ],
        w.normal,
        tint(C.trim, (j + i) % 3 === 0 ? C.pale : C.shadow, noise(i, j, 8) * 0.37),
      );
    }
    previous = outer;
    previousD = nextD;
  }
}
const win = (c, y, r = 0.53, h = 2.06) => ({
  c,
  r,
  b: y,
  k: y + h,
  h: 0,
  rect: true,
  depth: 0.24,
  layers: [0.123],
  color: C.wood,
});
function distanceToSegment([x, z], [a, b], [c, d]) {
  const dx = c - a,
    dz = d - b,
    t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - a - dx * t, z - b - dz * t);
}
function roofHeight(x, z) {
  const p = [x, z],
    near = Math.min(...[...outerEdges, ...courtEdges].map(([a, b]) => distanceToSegment(p, a, b)));
  return getEave(p) + 0.177 * Math.min(5.7, near);
}
function clipRoofPolygon(poly, axis, boundary, sign) {
  const result = [];
  for (const [a, b] of pairs(closed(poly))) {
    const da = (a[axis] - boundary) * sign;
    const db = (b[axis] - boundary) * sign;
    if (da >= 0) result.push(a);
    if (da * db < 0) {
      const t = da / (da - db);
      const p = a.map((v, i) => mix(v, b[i], t));
      p[axis] = boundary;
      result.push(p);
    }
  }
  return result;
}

function roofFan(out, poly, color) {
  if (poly.length < 3) return;
  const center = [0, 1].map((axis) => poly.reduce((sum, p) => sum + p[axis], 0) / poly.length);
  for (const [a, b] of pairs(closed(poly))) {
    const area = (a[0] - center[0]) * (b[1] - center[1]) - (a[1] - center[1]) * (b[0] - center[0]);
    if (Math.abs(area) < 1e-6) continue;
    const triangle = [center, a, b].map(([x, z]) => [x, roofHeight(x, z), z]);
    // Keep the ceramic courses continuous across triangulated low-pitch transitions.
    const d = 0.4;
    const [x, z] = center;
    const dx = d * U[0];
    const dz = d * V[0];
    const rise = roofHeight(x + dx, z + dz) - roofHeight(x - dx, z - dz);
    const slope = Math.max(-0.16, Math.min(0.16, rise / (2 * d)));
    const length = Math.hypot(slope, 1);
    out.addTriangle(
      'tiles',
      'palette:#ffffff',
      triangle,
      [(-slope * U[0]) / length, 1 / length, (-slope * V[0]) / length],
      [
        [0, 0],
        [0, 0],
        [0, 0],
      ],
      color,
    );
  }
}

function tileRoof(out, lod) {
  const points = P.concat(patio);
  const tris = earcut(points.flat(), [P.length]);
  const grid = [0, 5.2, 2.9, 1.62][lod];
  for (let i = 0; i < tris.length; i += 3) {
    const triangle = tris.slice(i, i + 3).map((j) => points[j]);
    if (!grid) {
      roofFan(out, triangle, C.tile);
      continue;
    }
    const bounds = [0, 1].map((axis) => {
      const coords = triangle.map((p) => Math.floor(p[axis] / grid));
      return [Math.min(...coords), Math.max(...coords)];
    });
    for (let x = bounds[0][0]; x <= bounds[0][1]; x++) {
      const column = clipRoofPolygon(
        clipRoofPolygon(triangle, 0, x * grid, 1),
        0,
        (x + 1) * grid,
        -1,
      );
      if (column.length < 3) continue;
      for (let z = bounds[1][0]; z <= bounds[1][1]; z++) {
        const piece = clipRoofPolygon(
          clipRoofPolygon(column, 1, z * grid, 1),
          1,
          (z + 1) * grid,
          -1,
        );
        roofFan(out, piece, tint(C.tile, C.ridge, 0.085 * noise(x, z, 18)));
      }
    }
  }
}

function rubble(out, w, b, t, openings, lod, entrance) {
  const dx = lod === 1 ? 1.28 : lod === 2 ? 0.57 : 0.39,
    dy = lod === 1 ? 1.05 : lod === 2 ? 0.43 : 0.28;
  const count = Math.ceil(w.length / dx),
    rows = Math.ceil((t - b) / dy);
  const hues = [C.stone, C.pale, C.slate, C.rubble, C.dirt, C.shadow, C.gray, C.moss];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const r = noise(i, j, count);
      if (r < (lod === 1 ? 0.68 : lod === 2 ? 0.4 : 0.13)) continue;
      const x = (i + 0.09 + (j % 2) * 0.31 + (r - 0.5) * 0.14) * dx,
        y = b + (j + 0.015 + noise(j, i, 4) * 0.14) * dy;
      const X = x + dx * (0.79 + 0.16 * noise(i, j, 17)),
        Y = y + dy * (0.78 + 0.18 * noise(j, i, 13));
      if (x < 0.006 || X > w.length - 0.013 || Y > t - 0.026) continue;
      if (
        openings.some(
          (q) =>
            X > q.c - q.r - (q.portico ? 0.65 : 0.16) &&
            x < q.c + q.r + (q.portico ? 0.65 : 0.16) &&
            Y > q.b - 0.1 &&
            y < q.k + q.h + 0.65,
        )
      )
        continue;
      if (entrance && x > entrance.c - 1.77 && X < entrance.c + 1.77 && y < entrance.k + 0.41)
        continue;
      const d = 0.008 + 0.025 * r,
        W = X - x,
        H = Y - y;
      const polygon = [
        [x, y + H * 0.22],
        [x + W * 0.23, y],
        [X - W * 0.09, y + H * 0.1],
        [X, y + H * 0.59],
        [X - W * 0.13, Y],
        [x + W * 0.26, Y - H * 0.11],
      ];
      face(
        out,
        'granite',
        polygon.map(([x, y]) => w.p(x, y, d)),
        w.normal,
        tint(C.rubble, hues[Math.floor(noise(i, j, 23) * hues.length)], 0.45 + r * 0.2),
      );
    }
}

const sign = areaSign(P);
const outerEdges = pairs(closed(P));
const courtEdges = pairs(closed(patio));
const eave = 10.23;
const courtY = -0.255;
const getEave = ([, z]) => eave - 0.011 * Math.max(0, 5.7 - z);

function trim(out, slot, w, center, b, radius, height, near, far, color) {
  trimBlock(out, slot, w, center - radius, center + radius, b, b + height, near, far, color);
}

function horizontal(out, slot, w, from, to, y, near, far, color) {
  face(
    out,
    slot,
    [w.p(from, y, near), w.p(to, y, near), w.p(to, y, far), w.p(from, y, far)],
    up,
    color,
  );
}

function railing(out, w, from, to, y, depth, count, lod) {
  const span = to - from;
  if (lod === 0) {
    wallPanel(out, 'iron', w, from, to, y, y + 0.75, depth, C.iron);
    return;
  }
  trim(
    out,
    'iron',
    w,
    (from + to) / 2,
    y + 0.73,
    span * 0.5,
    0.053,
    depth - 0.035,
    depth + 0.032,
    C.iron,
  );
  trim(
    out,
    'iron',
    w,
    (from + to) / 2,
    y + 0.075,
    span * 0.5,
    0.038,
    depth - 0.019,
    depth + 0.02,
    C.iron,
  );
  for (let i = 0; i <= count; i++) {
    const x = from + (span * i) / count;
    tube(
      out,
      'iron',
      w.p(x, y + 0.09, depth),
      w.p(x, y + 0.75, depth),
      i % 4 === 0 ? 0.025 : 0.018,
      C.iron,
      4,
    );
  }
}

function timberShutters(out, w, q, lod) {
  reveal(out, w, q, lod);
  if (lod < 2) return;
  const near = -q.depth + 0.026;
  const h = q.k - q.b;
  for (const frac of [-0.48, 0.0, 0.48]) {
    const x = q.c + q.r * frac;
    tube(out, 'wood', w.p(x, q.b + 0.09, near), w.p(x, q.k - 0.075, near), 0.016, C.plank, 4);
  }
  for (const f of [0.25, 0.51, 0.77]) {
    const y = q.b + h * f;
    tube(
      out,
      'wood',
      w.p(q.c - q.r + 0.043, y, near),
      w.p(q.c + q.r - 0.043, y, near),
      0.017,
      C.plank,
      4,
    );
  }
}

function balcony(out, w, q, lod) {
  timberShutters(out, w, q, lod);
  const c = q.c,
    y = q.b - 0.19;
  const r = q.r + 0.43;
  trim(out, 'granite', w, c, y, r, 0.153, -0.015, 0.81, C.trim);
  trim(out, 'carved', w, c, y - 0.18, r - 0.07, 0.193, 0, 0.72, C.pale);
  if (lod > 0) {
    trim(out, 'carved', w, c, y - 0.33, r - 0.12, 0.17, 0.045, 0.49, C.trim);
    for (const side of [-1, 1]) {
      trim(out, 'carved', w, c + side * (r - 0.19), y - 0.53, 0.15, 0.22, -0.015, 0.35, C.shadow);
      const x = c + side * (r - 0.031);
      tube(out, 'iron', w.p(x, y + 0.891, 0.081), w.p(x, y + 0.891, 0.76), 0.027, C.iron, 5);
      if (lod > 1) {
        for (const d of [0.23, 0.47])
          tube(out, 'iron', w.p(x, y + 0.19, d), w.p(x, y + 0.87, d), 0.019, C.iron, 4);
      }
    }
  }
  railing(out, w, c - r + 0.035, c + r - 0.036, y + 0.119, 0.759, [0, 7, 10, 15][lod], lod);
}

function barredWindow(out, w, q, lod) {
  timberShutters(out, w, q, lod);
  if (lod === 0) return;
  for (let i = 1; i < 7; i++) {
    const x = q.c + q.r * (i / 3.5 - 1);
    tube(out, 'iron', w.p(x, q.b + 0.016, 0.068), w.p(x, q.k - 0.018, 0.068), 0.021, C.iron, 4);
  }
  if (lod > 1)
    for (const y of [mix(q.b, q.k, 0.28), mix(q.b, q.k, 0.66)])
      tube(
        out,
        'iron',
        w.p(q.c - q.r + 0.017, y, 0.093),
        w.p(q.c + q.r - 0.017, y, 0.093),
        0.024,
        C.iron,
        4,
      );
}

function lintelledDoor(out, w, q, lod, major) {
  timberShutters(out, w, q, lod);
  trim(out, 'granite', w, q.c, q.b - 0.105, q.r + 0.041, 0.114, -q.depth, 0.058, C.trim);
  if (!major) return;
  trim(out, 'granite', w, q.c, q.k + 0.025, q.r + 0.35, 0.34, -0.022, 0.182, C.trim);
  for (const f of [-1, 1])
    trim(
      out,
      'granite',
      w,
      q.c + f * (q.r + 0.114),
      q.b + 0.012,
      0.115,
      q.k - q.b + 0.049,
      -0.029,
      0.151,
      C.pale,
    );
  if (lod < 2) return;
  const qty = lod === 2 ? 6 : 9;
  for (let i = 1; i < qty; i++)
    for (let j = 1; j < qty; j++) {
      const x = q.c + ((2 * i) / qty - 1) * (q.r - 0.085);
      const y = q.b + ((q.k - q.b) * j) / qty;
      trim(out, 'iron', w, x, y, 0.026, 0.053, -q.depth + 0.024, -q.depth + 0.084, C.iron);
    }
}

function coatOfArms(out, w, c, y, lod) {
  const bow = [
    [-0.52, 1.2],
    [0.51, 1.2],
    [0.5, 0.73],
    [0.35, 0.37],
    [0.04, 0.17],
    [-0.28, 0.25],
    [-0.49, 0.52],
  ];
  const p = ([x, u], d) => w.p(c + x, y + u, d);
  const shade = tint(C.trim, C.shadow, 0.14);
  trim(out, 'carved', w, c, y, 0.595, 1.48, -0.011, 0.082, shade);
  planarFill(out, 'carved', bow, [], (v) => p(v, 0.128), w.normal, C.pale);
  if (lod === 0) return;
  tubePath(
    out,
    'carved',
    [...bow, bow[0]].map((a) => p(a, 0.154)),
    0.052,
    C.trim,
    lod === 1 ? 4 : 6,
  );
  const crown = [
    [-0.51, 1.2],
    [-0.54, 1.44],
    [-0.34, 1.39],
    [-0.22, 1.58],
    [0, 1.43],
    [0.22, 1.58],
    [0.34, 1.39],
    [0.54, 1.44],
    [0.5, 1.2],
  ];
  planarFill(out, 'carved', crown, [], (v) => p(v, 0.146), w.normal, tint(C.pale, C.trim, 0.13));
  if (lod < 2) return;
  tubePath(
    out,
    'carved',
    crown.map((v) => p(v, 0.18)),
    0.029,
    C.trim,
    5,
  );
  for (const f of [-1, 1]) {
    tubePath(
      out,
      'carved',
      [
        [f * 0.34, 1.13],
        [f * 0.3, 0.87],
        [f * 0.14, 0.81],
        [f * 0.29, 0.67],
        [f * 0.12, 0.45],
      ].map((v) => p(v, 0.158)),
      0.026,
      C.trim,
      5,
    );
    tubePath(
      out,
      'carved',
      [
        [f * 0.39, 0.18],
        [f * 0.58, 0.38],
        [f * 0.59, 0.74],
        [f * 0.65, 0.91],
        [f * 0.58, 1.1],
      ].map((v) => p(v, 0.129)),
      0.039,
      shade,
      5,
    );
  }
  for (const h of [0.53, 0.82, 1.05])
    tube(out, 'carved', p([-0.365, h], 0.156), p([0.365, h], 0.156), 0.018, C.trim, 4);
}

function finial(out, w, x, y, lod) {
  const p = w.p(x, 0, -0.115);
  const hs = [
    [y, 0.279],
    [y + 0.1, 0.285],
    [y + 0.18, 0.238],
    [y + 0.4, 0.205],
    [y + 0.5, 0.282],
    [y + 0.58, 0.23],
    [y + 0.67, 0.17],
    [y + 0.98, 0.095],
    [y + 1.07, 0.125],
    [y + 1.18, 0.035],
  ];
  if (lod === 0) {
    ring(out, 'carved', [p[0], p[2]], [hs[0], hs[4], hs[9]], 4, C.trim);
    return;
  }
  ring(
    out,
    'carved',
    [p[0], p[2]],
    lod === 1 ? hs.filter((_, i) => [0, 2, 4, 6, 9].includes(i)) : hs,
    lod === 3 ? 8 : 6,
    C.trim,
  );
}

function ceramicSpindle(out, w, x, y, lod, i) {
  const p = w.p(x, 0, -0.085);
  const lower = [
    [y, 0.124],
    [y + 0.1, 0.112],
    [y + 0.2, 0.098],
    [y + 0.265, 0.075],
    [y + 0.306, 0.073],
  ];
  const upper = [
    [y + 0.306, 0.073],
    [y + 0.375, 0.082],
    [y + 0.45, 0.114],
    [y + 0.54, 0.096],
    [y + 0.58, 0.12],
  ];
  const segments = lod === 3 ? 7 : lod === 2 ? 5 : 4;
  const first = i % 2 === 0 ? C.green : C.white;
  const second = i % 2 === 0 ? C.white : C.green;
  ring(
    out,
    'glazed',
    [p[0], p[2]],
    lod === 1 ? lower.filter((_, j) => j % 2 === 0) : lower,
    segments,
    first,
  );
  ring(
    out,
    'glazed',
    [p[0], p[2]],
    lod === 1 ? upper.filter((_, j) => j % 2 === 0) : upper,
    segments,
    second,
  );
}

function ornamentedParapet(out, w, y, lod, extent) {
  const length = w.length;
  trim(out, 'carved', w, length * 0.5, y - 0.088, length * 0.5, 0.146, -0.34, 0.12, C.pale);
  trim(out, 'carved', w, length * 0.5, y + 0.587, length * 0.5, 0.14, -0.34, 0.1, C.trim);
  if (lod === 0) {
    trim(out, 'glazed', w, length * 0.5, y + 0.08, length * 0.5, 0.49, -0.18, -0.013, C.green);
  }
  const bays = Math.max(1, Math.round(length / 3.02));
  const bay = length / bays;
  for (let i = 0; i <= bays; i++) {
    if (!extent && (i === 0 || i === bays)) continue;
    const x = Math.min(length - 0.14, Math.max(0.14, i * bay));
    trim(out, 'carved', w, x, y + 0.058, 0.159, 0.546, -0.275, 0.091, C.trim);
    if (lod >= 1 || (extent && i % 2 === 0)) finial(out, w, x, y + 0.692, lod);
  }
  if (lod === 0) return;
  const sample = lod === 1 ? (extent ? 2 : 1) : lod === 2 ? 3 : 5;
  for (let j = 0; j < bays; j++)
    for (let i = 1; i <= sample; i++) {
      const x = j * bay + (i * bay) / (sample + 1);
      const colorIndex = i + j;
      ceramicSpindle(out, w, x, y + 0.062, lod, colorIndex);
    }
  if (lod === 3 && extent) {
    for (const x of [length * 0.33, length * 0.67]) {
      trim(out, 'glazed', w, x, y - 0.108, 0.1, 0.12, -0.03, 0.33, C.blue);
      const p = w.p(x, 0, 0.252);
      ring(
        out,
        'glazed',
        [p[0], p[2]],
        [
          [y - 0.19, 0.1],
          [y - 0.095, 0.137],
          [y, 0.116],
          [y + 0.067, 0.06],
        ],
        8,
        C.blue,
      );
    }
  }
}

function plazaFront(out, w, lod) {
  const at = (f) => w.length * (1 - f);
  const door = {
    ...win(at(0.51), featureGrades.front + 0.025, 1.19, 2.94),
    depth: 0.57,
    layers: [0.11],
    color: C.plank,
  };
  const second = { ...win(at(0.91), featureGrades.front + 0.025, 0.69, 2.16), depth: 0.35 };
  const lower = [
    win(at(0.165), featureGrades.front + 0.62, 0.62, 1.31),
    win(at(0.725), featureGrades.front + 0.59, 0.525, 1.14),
  ];
  const upper = [
    win(at(0.154), 6.25, 0.736, 1.71),
    win(at(0.505), 6.26, 0.825, 1.97),
    win(at(0.855), 6.23, 0.678, 1.62),
  ];
  const openings = [door, second, ...lower, ...upper];
  const foot = Math.min(ground[8], ground[0]) - 0.72;
  wall(out, w, [foot, foot], [eave, eave], openings, lod, 'rubble', C.wall);
  if (lod > 1) rubble(out, w, foot, eave, openings, lod, door);
  lintelledDoor(out, w, door, lod, true);
  lintelledDoor(out, w, second, Math.max(0, lod - 1), false);
  for (const q of lower) barredWindow(out, w, q, lod);
  for (const q of upper) balcony(out, w, q, lod);
  coatOfArms(out, w, at(0.354), 7.15, lod);
  coatOfArms(out, w, at(0.669), 7.14, lod);
  if (lod > 1) trim(out, 'carved', w, at(0.345), 4.4, 0.26, 0.19, -0.012, 0.051, C.pale);
  ornamentedParapet(out, w, eave, lod, true);
}

function exterior(out, lod) {
  for (const [i, [a, b]] of outerEdges.entries()) {
    const w = edge(a, b, sign);
    if (i === 8) {
      plazaFront(out, w, lod);
      continue;
    }
    const top = [getEave(a), getEave(b)];
    const bottom = [ground[i] - 0.85, ground[(i + 1) % P.length] - 0.85];
    const openings = [];
    if (lod > 0 && w.length > 4) {
      const quantity = Math.min(i === 1 ? 5 : 4, Math.max(1, Math.floor(w.length / 4.8)));
      for (let j = 0; j < quantity; j++) {
        const u = (j + 0.5) / quantity;
        openings.push(win(w.length * u, top[0] - 3.4, 0.42, i === 1 ? 1.62 : 1.22));
        if (lod > 1 && w.length > 15 && (i === 0 || i === 1 || i === 5))
          openings.push(win(w.length * (u + 0.034), Math.max(...bottom) + 2.31, 0.36, 0.93));
      }
    }
    wall(out, w, bottom, top, openings, lod, 'rubble', C.wall);
    if (lod === 3 && (i === 0 || i === 1 || i === 6))
      rubble(out, w, Math.max(...bottom), Math.min(...top), openings, lod, false);
    for (const q of openings) barredWindow(out, w, q, Math.max(0, lod - 1));
    if (i === 0 || i === 1 || i === 5 || i === 6) {
      const y = Math.max(...top);
      wall(out, w, top, [y + 0.016, y + 0.016], [], 0, 'carved', C.trim);
      ornamentedParapet(out, w, y, lod === 3 ? 2 : 0, false);
    }
  }
}

function galleryColumn(out, w, x, base, lod) {
  const p = w.p(x, 0, 0.027);
  const pylon = [
    [base, 0.29],
    [base + 0.09, 0.3],
    [base + 0.15, 0.24],
    [base + 0.22, 0.22],
    [base + 2.23, 0.169],
    [base + 2.41, 0.19],
    [base + 2.48, 0.23],
    [base + 2.56, 0.238],
  ];
  ring(
    out,
    'carved',
    [p[0], p[2]],
    lod < 2 ? pylon.filter((_, i) => [0, 3, 5, 7].includes(i)) : pylon,
    [4, 6, 9, 13][lod],
    C.pale,
  );
}

function openCourt(out, lod) {
  const inner = areaSign(patio),
    floor = patio.map((p) => at(p, courtY));
  face(out, 'granite', [floor[0], floor[1], floor[2]], up, C.gray);
  face(out, 'granite', [floor[0], floor[2], floor[3]], up, C.gray);
  for (const [i, [a, b]] of courtEdges.entries()) {
    const w = edge(a, b, -inner);
    const l = w.length;
    const top = [getEave(a), getEave(b)];
    const foot = courtY - 0.49;
    if (lod === 0) {
      wall(out, w, [foot, foot], top, [], 0, 'plaster', C.plaster);
      continue;
    }
    const qty = 3;
    const arcades = Array.from({ length: qty }, (_, j) => ({
      c: (l * (j + 0.5)) / qty,
      r: l / (2 * qty) - 0.165,
      b: courtY + 0.025,
      k: courtY + 2.42,
      h: 0.92,
      depth: 0.26,
      open: true,
      layers: lod === 3 ? [0.094, 0.162] : [0.098],
    }));
    const upper = lod > 0 ? [win(l * 0.53, courtY + 5.26, 0.42, 1.25)] : [];
    const archDetail = lod === 3 ? lod : lod - 1;
    wall(out, w, [foot, foot], top, [...arcades, ...upper], archDetail, 'plaster', C.plaster);
    for (const q of arcades) reveal(out, w, q, archDetail);
    for (const q of upper) timberShutters(out, w, q, Math.max(0, lod - 1));
    const depth = 1.34;
    const ceiling = courtY + 3.68;
    wallPanel(
      out,
      'plaster',
      w,
      0,
      l,
      foot,
      ceiling + 0.04,
      -depth,
      tint(C.plaster, C.shadow, 0.2),
    );
    horizontal(out, 'granite', w, 0, l, courtY, 0.004, -depth, C.gray);
    face(
      out,
      'plaster',
      [w.p(0, ceiling), w.p(0, ceiling, -depth), w.p(l, ceiling, -depth), w.p(l, ceiling)],
      [0, -1, 0],
      tint(C.plaster, C.shadow, 0.12),
    );
    for (const x of [0, l]) {
      const inward = x === 0 ? 1 : -1;
      face(
        out,
        'plaster',
        [w.p(x, foot), w.p(x, foot, -depth), w.p(x, ceiling, -depth), w.p(x, ceiling)],
        [(b[0] - a[0]) * inward, 0, (b[1] - a[1]) * inward],
        tint(C.plaster, C.shadow, 0.2),
      );
    }
    for (let j = 1; j < qty; j++) galleryColumn(out, w, (l * j) / qty, courtY, archDetail);
    if (lod > 1) trim(out, 'carved', w, l * 0.5, courtY + 3.72, l * 0.5, 0.13, -0.015, 0.1, C.pale);
    if (lod === 3 && i % 2 === 0) coatOfArms(out, w, l * 0.5, courtY + 6.81, 1);
  }
}

function build(raw, lod) {
  const out = frame(raw);
  exterior(out, lod);
  tileRoof(out, lod);
  openCourt(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
