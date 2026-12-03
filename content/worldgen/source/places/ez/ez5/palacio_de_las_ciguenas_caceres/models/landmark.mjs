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
  glazing: {
    slot: 'window',
    localRef: 'color:#42515e',
    name: 'dark exterior window glass',
    roughness: 0.39,
    metallic: 0.11,
    baseColorFactor: [0.71, 0.79, 0.85, 1],
  },
  wood: surface('trim', 'wood_vertical', 0.87),
  iron: surface('trim', 'metal_painted', 0.74, 0.25),
};
const C = palette({
  wall: 'b4a089',
  pale: 'e4d4b7',
  trim: 'cbb99e',
  shadow: '756450',
  rubble: 'b49d84',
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
  glass: '515d60',
});
const {
  outline: P,
  axis: [U, V],
  ground,
  courts: [patio],
  featureGrades,
} = JSON.parse(readFileSync(new URL('../ciguenas-plan.json', import.meta.url), 'utf8'));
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
      const alfizWidth = Y > 9.47 ? 2.8 : Y > 8.13 ? 2.5 : 2.16;
      if (entrance && x < entrance.c + alfizWidth && X > entrance.c - alfizWidth) continue;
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
const frontGrade = featureGrades.front;
const courtY = 0.941;
const eave = 10.89;
const getEave = ([, z]) => eave - 0.06 * Math.max(0, 10.6 - z);

function stone(out, slot, w, x, y, r, h, near, far, color) {
  trimBlock(out, slot, w, x - r, x + r, y, y + h, near, far, color);
}

function hips(out, w, t, lod) {
  const l = w.length;
  const y0 = t[0] - 0.092,
    y1 = t[1] - 0.092;
  face(
    out,
    'carved',
    [w.p(0, y0), w.p(l, y1), w.p(l, y1 + 0.15, 0.18), w.p(0, y0 + 0.15, 0.18)],
    w.normal,
    C.trim,
  );
  if (lod < 2) return;
  for (let x = 0.14; x < l - 0.16; x += lod === 3 ? 0.3 : 0.57) {
    const y = mix(...t, x / l);
    stone(
      out,
      'tiles',
      w,
      x,
      y + 0.015,
      0.052,
      0.084,
      -0.012,
      0.247,
      tint(C.tile, C.ridge, noise(x, 7) * 0.21),
    );
  }
}

function carvedFraming(out, w, q, lod, width) {
  const left = q.c - width,
    right = q.c + width,
    low = q.b - 0.14,
    hi = q.k + q.h + 0.125;
  stone(out, 'granite', w, q.c, low, width + 0.093, 0.155, -0.011, 0.19, C.pale);
  if (lod === 0) return;
  for (const x of [left, right])
    stone(out, 'granite', w, x, low, 0.074, hi - low + 0.12, -0.013, 0.086, C.trim);
  stone(out, 'granite', w, q.c, hi, width + 0.08, 0.095, -0.013, 0.1, C.pale);
}

function ornamentalGlass(out, w, q, lod) {
  reveal(out, w, q, lod);
  if (lod === 0) return;
  const d = -q.depth + 0.034;
  const top = q.k + (q.rect ? 0 : q.h * 0.91);
  tube(out, 'wood', w.p(q.c, q.b + 0.025, d), w.p(q.c, top, d), 0.02, C.wood, 5);
  if (lod > 1) {
    for (const f of [0.25, 0.5, 0.75]) {
      const y = mix(q.b, q.k, f);
      tube(
        out,
        'wood',
        w.p(q.c - q.r + 0.017, y, d),
        w.p(q.c + q.r - 0.017, y, d),
        0.018,
        C.wood,
        4,
      );
    }
  }
}

function balcony(out, w, q, lod) {
  ornamentalGlass(out, w, q, lod);
  const r = q.r + 0.22;
  const y = q.b - 0.12;
  stone(out, 'granite', w, q.c, y, r, 0.1, 0, 0.366, C.trim);
  if (lod === 0) return;
  stone(out, 'iron', w, q.c, y + 0.715, r, 0.039, 0.33, 0.38, C.iron);
  const steps = lod === 1 ? 5 : 10;
  for (let j = 0; j <= steps; j++) {
    const x = q.c - r + (2 * r * j) / steps;
    tube(out, 'iron', w.p(x, y + 0.112, 0.35), w.p(x, y + 0.74, 0.35), 0.017, C.iron, 4);
  }
  for (const x of [q.c - r, q.c + r]) {
    tube(out, 'iron', w.p(x, y + 0.733, 0.035), w.p(x, y + 0.733, 0.36), 0.02, C.iron, 4);
    if (lod > 1)
      tube(out, 'iron', w.p(x, y + 0.11, 0.18), w.p(x, y + 0.74, 0.18), 0.017, C.iron, 4);
  }
}

function timberArch(out, w, q, lod) {
  reveal(out, w, q, lod);
  stone(out, 'granite', w, q.c, q.b - 0.115, q.r + 0.034, 0.13, -q.depth, 0.105, C.trim);
  if (lod > 0) {
    const steps = LOD_STEPS[lod];
    const arc = (a, d, m) => w.p(q.c + (q.r + d) * Math.cos(a), q.k + (q.h + d) * Math.sin(a), m);
    for (let j = 0; j < steps; j++) {
      const a = (Math.PI * (j + 0.032)) / steps,
        b = (Math.PI * (j + 0.968)) / steps;
      const s = 0.55 + 0.91 * Math.sin((a + b) / 2);
      const tone = tint(C.pale, C.trim, noise(j, 7) * 0.79);
      face(
        out,
        'granite',
        [arc(a, 0.063, 0.071), arc(b, 0.063, 0.071), arc(b, s, 0.039), arc(a, s, 0.039)],
        w.normal,
        tone,
      );
    }
    for (const f of [-1, 1])
      stone(
        out,
        'granite',
        w,
        q.c + (q.r + 0.226) * f,
        q.b + 0.041,
        0.217,
        q.k - q.b - 0.032,
        0,
        0.069,
        C.pale,
      );
  }
  if (lod < 2) return;
  const d = -q.depth + 0.034;
  for (const factor of [0.12, 0.25, 0.38, 0.51, 0.64, 0.77, 0.9]) {
    const y = mix(q.b, q.k + q.h * 0.93, factor);
    const r = y > q.k ? q.r * Math.cos(Math.asin((y - q.k) / q.h)) : q.r;
    tube(out, 'wood', w.p(q.c - r + 0.016, y, d), w.p(q.c + r - 0.016, y, d), 0.018, C.plank, 4);
  }
  tube(out, 'wood', w.p(q.c, q.b + 0.031, d), w.p(q.c, q.k + q.h * 0.97, d), 0.019, C.plank, 5);
  for (const f of [-1, 1])
    stone(out, 'iron', w, q.c + f * 0.165, q.b + 1.21, 0.038, 0.076, d, d + 0.051, C.iron);
}

function twinLitesPair(w, c, lod) {
  const r = 0.352;
  return [-0.43, 0.43].map((d) => ({
    c: c + d,
    r,
    b: 6.19,
    k: 7.48,
    h: 0.42,
    depth: 0.29,
    slot: 'glazing',
    color: C.glass,
    layers: lod > 1 ? [0.076, 0.129] : [0.082],
  }));
}

function twinPortal(out, w, q, lod) {
  for (const p of q) ornamentalGlass(out, w, p, lod);
  const c = (q[0].c + q[1].c) / 2;
  carvedFraming(out, w, { ...q[0], c }, lod, 0.98);
  if (lod === 0) return;
  const p = w.p(c, 0, 0.067);
  const levels = [
    [6.21, 0.082],
    [6.33, 0.078],
    [6.45, 0.054],
    [7.36, 0.053],
    [7.47, 0.077],
    [7.59, 0.096],
  ];
  ring(out, 'granite', [p[0], p[2]], levels, lod === 3 ? 9 : 6, C.pale);
  if (lod > 1) stone(out, 'granite', w, c, 7.24, 0.92, 0.085, -0.029, 0.116, C.trim);
}

function escutcheon(out, w, c, b, lod, variant) {
  const boundary = [
    [-0.39, 0.99],
    [0.39, 0.99],
    [0.35, 0.56],
    [0.24, 0.33],
    [0, 0.221],
    [-0.26, 0.357],
    [-0.37, 0.57],
  ];
  const p = ([x, y], d) => w.p(c + x, b + y, d);
  planarFill(out, 'carved', boundary, [], (v) => p(v, 0.101), w.normal, C.trim);
  if (lod === 0) return;
  tubePath(
    out,
    'carved',
    [...boundary, boundary[0]].map((a) => p(a, 0.127)),
    0.039,
    C.pale,
    lod === 1 ? 4 : 6,
  );
  if (lod < 2) return;
  for (const y of [0.48, 0.71, 0.885]) {
    if (variant)
      tubePath(
        out,
        'carved',
        [
          [-0.24, y],
          [0.01, y - 0.079],
          [0.23, y],
        ].map((a) => p(a, 0.132)),
        0.025,
        C.pale,
        4,
      );
    else tube(out, 'carved', p([-0.26, y], 0.13), p([0.26, y], 0.13), 0.024, C.pale, 4);
  }
  if (!variant)
    tube(out, 'carved', p([0.005, 0.28], 0.14), p([0.005, 0.96], 0.14), 0.02, C.pale, 4);
}

function frontAlfiz(out, w, c, b, q, window, lod) {
  const L = c - 2.14,
    R = c + 2.14;
  const e = 10.76;
  const panel = [
    [L, b],
    [R, b],
    [R, 8.13],
    [R + 0.34, 8.13],
    [R + 0.34, 9.47],
    [R + 0.64, 9.47],
    [R + 0.64, e],
    [L - 0.64, e],
    [L - 0.64, 9.47],
    [L - 0.34, 9.47],
    [L - 0.34, 8.13],
    [L, 8.13],
  ];
  planarFill(
    out,
    'granite',
    panel,
    [path(q, LOD_STEPS[lod]), path(window, LOD_STEPS[lod])],
    ([x, y]) => w.p(x, y, 0.013),
    w.normal,
    C.pale,
  );
  if (lod === 0) return;
  for (const f of [-1, 1]) {
    const s = c + f * 2.14;
    const profile = [
      [s, 4.95],
      [s, 8.12],
      [s + f * 0.34, 8.12],
      [s + f * 0.34, 9.47],
      [s + f * 0.64, 9.47],
      [s + f * 0.64, e],
    ];
    tubePath(
      out,
      'granite',
      profile.map((a) => w.p(...a, 0.084)),
      lod === 3 ? 0.075 : 0.063,
      C.trim,
      5,
    );
  }
}

function sanPabloFront(out, w, lod) {
  const at = (f) => w.length * (1 - f),
    c = at(0.51);
  const courtyardFoot = Math.min(ground[7], ground[8]) - 0.84;
  const door = {
    c,
    r: 1.29,
    b: frontGrade + 0.09,
    k: frontGrade + 2.44,
    h: 1.24,
    depth: 0.632,
    color: C.wood,
    layers: [0.067],
  };
  const upper = {
    c,
    r: 0.51,
    b: 6.52,
    k: 7.59,
    h: 0.24,
    depth: 0.32,
    pointed: true,
    slot: 'glazing',
    color: C.glass,
    layers: [0.087, 0.14],
  };
  const twins = [twinLitesPair(w, at(0.173), lod), twinLitesPair(w, at(0.836), lod)];
  const lower = [
    { ...win(at(0.143), 2.0, 0.491, 1.22), slot: 'glazing', color: C.glass },
    { ...win(at(0.856), 1.57, 0.488, 1.27), slot: 'glazing', color: C.glass },
  ];
  const openings = [door, upper, ...twins.flat(), ...lower];
  wall(out, w, [courtyardFoot, courtyardFoot], [eave, eave], openings, lod, 'rubble', C.wall);
  if (lod > 1) rubble(out, w, courtyardFoot, eave, openings, lod, door);
  frontAlfiz(out, w, c, courtyardFoot, door, upper, lod);
  timberArch(out, w, door, lod);
  ornamentalGlass(out, w, upper, lod);
  carvedFraming(out, w, upper, lod, 0.65);
  for (const group of twins) twinPortal(out, w, group, lod);
  for (const q of lower) {
    ornamentalGlass(out, w, q, lod);
    if (lod > 1) {
      for (const f of [-0.77, -0.39, 0, 0.39, 0.77]) {
        const x = q.c + q.r * f;
        tube(out, 'iron', w.p(x, q.b + 0.032, 0.074), w.p(x, q.k - 0.023, 0.074), 0.023, C.iron, 4);
      }
    }
  }
  escutcheon(out, w, at(0.354), 6.96, lod, true);
  escutcheon(out, w, at(0.666), 6.96, lod, false);
  hips(out, w, [eave, eave], lod);
}

function mass(out, lod) {
  for (const [i, [a, b]] of outerEdges.entries()) {
    const w = edge(a, b, sign);
    if (i === 7) {
      sanPabloFront(out, w, lod);
      continue;
    }
    const t = [getEave(a), getEave(b)];
    const foot = [ground[i] - 0.89, ground[(i + 1) % P.length] - 0.89];
    const seam = i === 8 || i === 9;
    const window = [];
    if (!seam && lod > 0 && w.length >= 3.7) {
      const n = Math.max(1, Math.floor(w.length / 4.1));
      for (let f = 0; f < n; f++) {
        const frac = (f + 0.5) / n;
        const c = w.length * frac;
        window.push({
          ...win(c, mix(...t, frac) - 4.88, 0.49, 1.66),
          slot: 'glazing',
          color: C.glass,
        });
        if (lod > 1)
          window.push({
            ...win(c, mix(...foot, frac) + 2.82, 0.418, 1.08),
            slot: 'glazing',
            color: C.glass,
          });
      }
    }
    wall(out, w, foot, t, window, lod, 'rubble', C.wall);
    if (lod === 3 && !seam && (i === 5 || i === 6))
      rubble(out, w, Math.max(...foot), Math.min(...t), window, lod, false);
    for (const q of window) {
      if ((i === 5 || i === 6) && q.b > 4.69) balcony(out, w, q, Math.max(0, lod - 1));
      else ornamentalGlass(out, w, q, Math.max(0, lod - 1));
    }
    if (!seam) hips(out, w, t, Math.max(0, lod - 1));
  }
}

function court(out, lod) {
  const inner = areaSign(patio);
  const floor = patio.map((p) => at(p, courtY));
  face(out, 'granite', floor, up, C.gray);
  for (const [i, [a, b]] of courtEdges.entries()) {
    const w = edge(a, b, -inner),
      l = w.length;
    const foot = courtY - 0.42,
      t = [getEave(a), getEave(b)];
    const qty = Math.max(2, Math.round(l / 2.06));
    const q =
      lod === 0
        ? []
        : Array.from({ length: qty }, (_, j) => ({
            c: (l * (j + 0.5)) / qty,
            r: l / (2 * qty) - 0.147,
            b: courtY + 0.03,
            k: courtY + 2.41,
            h: 0.478,
            depth: 0.333,
            open: true,
            layers: [0.095],
          }));
    const upper =
      lod > 1
        ? [{ ...win(l * 0.51, courtY + 5.29, 0.422, 1.14), slot: 'glazing', color: C.glass }]
        : [];
    const detail = Math.max(0, lod - 1);
    wall(out, w, [foot, foot], t, [...q, ...upper], detail, 'plaster', C.plaster);
    for (const bay of q) reveal(out, w, bay, detail);
    for (const opening of upper) ornamentalGlass(out, w, opening, detail);
    if (lod === 0) continue;
    const d = 1.08,
      ceiling = courtY + 3.21;
    wallPanel(out, 'plaster', w, 0, l, foot, ceiling, -d, tint(C.plaster, C.shadow, 0.24));
    face(
      out,
      'granite',
      [w.p(0, courtY), w.p(0, courtY, -d), w.p(l, courtY, -d), w.p(l, courtY)],
      up,
      C.gray,
    );
    face(
      out,
      'plaster',
      [w.p(0, ceiling), w.p(0, ceiling, -d), w.p(l, ceiling, -d), w.p(l, ceiling)],
      [0, -1, 0],
      C.plaster,
    );
    for (const x of [0, l]) {
      const f = x === 0 ? 1 : -1;
      face(
        out,
        'plaster',
        [w.p(x, foot), w.p(x, foot, -d), w.p(x, ceiling, -d), w.p(x, ceiling)],
        [(b[0] - a[0]) * f, 0, (b[1] - a[1]) * f],
        tint(C.plaster, C.shadow, 0.18),
      );
    }
    if (lod === 3 && i % 2 === 0) escutcheon(out, w, l * 0.43, courtY + 4.39, 2, i % 2 !== 0);
  }
}

function build(raw, lod) {
  const out = frame(raw);
  mass(out, lod);
  tileRoof(out, lod);
  court(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
