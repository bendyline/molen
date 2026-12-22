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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: surface('wall', 'stone_ashlar', 0.89),
  rubble: surface('wall', 'stone_sandstone_raw', 0.93),
  granite: surface('trim', 'stone_granite', 0.88),
  carved: surface('trim', 'stone_sandstone', 0.89),
  plaster: surface('wall', 'plaster_lime', 0.9),
  tiles: surface('roof', 'tile_ceramic', 0.86),
  wood: surface('trim', 'wood_vertical', 0.9),
  iron: surface('trim', 'metal_painted', 0.72, 0.24),
};
const C = palette({
  stone: 'c4aa8a',
  pale: 'd7c4a0',
  shadow: '837668',
  gray: 'ad9d86',
  trim: 'c4ae88',
  tile: '9a674e',
  ridge: '865742',
  recess: '554536',
  black: '2c241c',
  slate: '93938b',
  wood: '946e4a',
  plank: '795239',
  iron: '4b453b',
  blue: '474740',
  lime: 'e1d7c0',
  dirt: 'a78d71',
  rubble: 'b29c81',
  plaster: 'd9d0bd',
  moss: '838b75',
});
const {
  outline: P,
  axis: [U, V],
  ground,
  courts: [patio],
  courtGrades: [patioGround],
  featureGrades,
} = JSON.parse(readFileSync(new URL('../mayoralgo-plan.json', import.meta.url), 'utf8'));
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
function wall(out, w, b, t, openings, lod, slot = 'ashlar', c = C.stone, seed = 1) {
  const upper = [t[0], t[1]];
  const boundary = [
    [0, b[0]],
    [w.length, b[1]],
    [w.length, upper[1]],
    [0, upper[0]],
  ];
  planarFill(
    out,
    slot,
    boundary,
    openings.map((q) => path(q, LOD_STEPS[lod])),
    ([x, y]) => w.p(x, y),
    w.normal,
    c,
  );
  if (lod < 2) return;
  const step = lod === 2 ? 1.02 : 0.62,
    wide = lod === 2 ? 1.62 : 1.13;
  const rows = Math.ceil((Math.max(...t) - Math.max(...b)) / step);
  const cols = Math.ceil(w.length / wide);
  for (let j = 0; j < rows; j++) {
    const y = Math.max(...b) + j * step + 0.033;
    for (let i = 0; i < cols; i++) {
      const a = (i + 0.12 + (j % 2) * 0.48) * wide,
        c0 = a + wide * (0.77 + 0.14 * noise(i, j, seed)),
        mid = (a + c0) / 2;
      const y1 = y + step * (0.84 + 0.07 * noise(i, j, 4));
      if (
        c0 > w.length - 0.025 ||
        y1 > mix(t[0], t[1], mid / w.length) - 0.047 ||
        noise(i, j, seed + 3) < 0.32
      )
        continue;
      if (
        openings.some(
          (q) =>
            c0 > q.c - q.r - 0.15 && a < q.c + q.r + 0.15 && y1 > q.b - 0.1 && y < q.k + q.h + 0.17,
        )
      )
        continue;
      const g = noise(i, j, seed + 7);
      const shade = tint(
        c,
        g > 0.57 ? C.pale : g > 0.28 ? C.gray : C.shadow,
        (g > 0.8 ? 0.2 : 0.09) + g * 0.15,
      );
      wallPanel(out, slot, w, a, c0, y, y1, 0.008 + g * 0.007, shade);
    }
  }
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
      'ashlar',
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
        'ashlar',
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
function fascia(out, w, a, b, lod) {
  face(
    out,
    'granite',
    [
      w.p(0, a - 0.166),
      w.p(w.length, b - 0.166),
      w.p(w.length, b - 0.08, 0.19),
      w.p(0, a - 0.08, 0.19),
    ],
    [0, -1, 0],
    C.shadow,
  );
  face(
    out,
    'carved',
    [
      w.p(0, a - 0.08, 0.19),
      w.p(w.length, b - 0.08, 0.19),
      w.p(w.length, b + 0.09, 0.195),
      w.p(0, a + 0.09, 0.195),
    ],
    w.normal,
    C.trim,
  );
  if (lod < 2) return;
  const step = lod === 2 ? 0.51 : 0.31;
  for (let u = 0.07; u < w.length - 0.13; u += step) {
    const y = mix(a, b, u / w.length);
    trimBlock(
      out,
      'tiles',
      w,
      u,
      u + 0.097,
      y + 0.059,
      y + 0.137,
      0.04,
      0.28,
      tint(C.tile, C.ridge, noise(u, 11) * 0.34),
    );
  }
}
function distanceToSegment([x, z], [a, b], [c, d]) {
  const dx = c - a,
    dz = d - b,
    t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - a - dx * t, z - b - dz * t);
}
function roofHeight(x, z) {
  const p = [x, z],
    near = Math.min(...[...outerEdges, ...courtEdges].map(([a, b]) => distanceToSegment(p, a, b)));
  return getEave(p) + 0.262 * Math.min(5.7, near);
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

const sign = areaSign(P);
const outerEdges = pairs(closed(P));
const courtEdges = pairs(closed(patio));
const eave = 10.38;
const getEave = ([, z]) => eave - 0.045 * Math.max(0, 17 - z);
const frontFloor = featureGrades.front;
const courtFloor = featureGrades.court;

function frontX(w, x) {
  return ((x - w.p(0, 0)[0]) * w.length) / (w.p(w.length, 0)[0] - w.p(0, 0)[0]);
}

function rail(out, slot, w, a, b, d, radius, color, segments = 4) {
  tube(out, slot, w.p(...a, d), w.p(...b, d), radius, color, segments);
}

function panel(out, slot, w, c, y, r, h, from, to, color) {
  trimBlock(out, slot, w, c - r, c + r, y, y + h, from, to, color);
}

function timberDoor(out, w, door, lod, fan) {
  reveal(out, w, door, lod);
  panel(
    out,
    'granite',
    w,
    door.c,
    door.b - 0.13,
    door.r + 0.012,
    0.143,
    -door.depth,
    0.045,
    C.trim,
  );
  if (lod === 0) return;
  const steps = LOD_STEPS[lod];
  const depth = -door.depth + 0.027;
  const color = tint(C.wood, C.shadow, 0.22);
  const radius = door.r;
  const center = door.c;
  for (let i = 1; i < 9; i++) {
    const y = mix(door.b + 0.12, door.k + door.h * 0.97, i / 9);
    const span = y > door.k ? radius * Math.cos(Math.asin((y - door.k) / door.h)) : radius;
    rail(
      out,
      'wood',
      w,
      [center - span + 0.015, y],
      [center + span - 0.015, y],
      depth,
      0.013,
      color,
    );
  }
  rail(
    out,
    'wood',
    w,
    [center, door.b + 0.015],
    [center, door.k + 0.95 * door.h],
    depth + 0.003,
    0.017,
    C.plank,
  );
  if (!fan || lod < 2) return;
  function radial(angle, k, d) {
    return w.p(center + (radius + k) * Math.cos(angle), door.k + (door.h + k) * Math.sin(angle), d);
  }
  for (let i = 0; i < steps; i++) {
    const a = (Math.PI * (i + 0.04)) / steps;
    const b = (Math.PI * (i + 0.96)) / steps;
    const spread = 0.61 + Math.sin((a + b) / 2) * 1.3;
    face(
      out,
      'carved',
      [
        radial(a, 0.081, 0.033),
        radial(b, 0.081, 0.033),
        radial(b, spread, 0.013),
        radial(a, spread, 0.013),
      ],
      w.normal,
      tint(C.trim, C.stone, 0.23 + 0.34 * noise(i, 11)),
    );
  }
  for (let j = 0; j < 2; j++) {
    const dir = j ? 1 : -1;
    const s = center + dir * radius;
    panel(
      out,
      'carved',
      w,
      s + dir * 0.22,
      door.b + 0.05,
      0.205,
      door.k - door.b - 0.04,
      -0.014,
      0.034,
      C.trim,
    );
  }
  if (lod === 3)
    for (const dir of [-1, 1])
      panel(
        out,
        'iron',
        w,
        center + dir * 0.16,
        door.b + 1.08,
        0.044,
        0.098,
        depth + 0.01,
        depth + 0.084,
        C.iron,
      );
}

function diamondScreen(out, w, q, lod) {
  const left = q.c - q.r + 0.049;
  const right = q.c + q.r - 0.049;
  const yLow = q.b + 0.051;
  const yHigh = q.k - 0.085;
  const d = -0.13;
  wallPanel(out, 'wood', w, left, right, yLow, yHigh, d - 0.055, tint(C.plank, C.black, 0.18));
  if (lod < 2) return;
  const desired = lod === 2 ? 0.22 : 0.109;
  const diagonalSteps = Math.floor((right - left + yHigh - yLow) / desired);
  for (const sign of [-1, 1]) {
    for (let i = 1; i < diagonalSteps; i++) {
      const origin = left - (yHigh - yLow) + i * desired;
      const a = Math.max(left, origin);
      const b = Math.min(right, origin + (yHigh - yLow));
      if (b - a < 0.051) continue;
      const y = (x) => (sign === 1 ? yLow + x - origin : yHigh - x + origin);
      rail(
        out,
        'wood',
        w,
        [a, y(a)],
        [b, y(b)],
        d + sign * 0.014,
        lod === 2 ? 0.016 : 0.013,
        tint(C.wood, C.pale, 0.23),
      );
    }
  }
}

function twinsFor(w, x) {
  const c = frontX(w, x);
  return [-0.64, 0.64].map((dx) => ({
    c: c + dx,
    r: 0.57,
    b: 5.21,
    k: 7.16,
    h: 0.61,
    depth: 0.31,
    color: C.black,
    layers: [0.091, 0.162],
  }));
}

function gothicPair(out, w, twins, lod) {
  for (const q of twins) {
    reveal(out, w, q, lod);
    if (lod === 0) continue;
    diamondScreen(out, w, q, lod);
    if (lod === 3) {
      const q0 = [q.c - q.r * 0.87, q.k + 0.06];
      const q1 = [q.c, q.k + 0.23];
      const q2 = [q.c + q.r * 0.87, q.k + 0.06];
      tubePath(
        out,
        'carved',
        [q0, q1, q2].map((p) => w.p(...p, -0.071)),
        0.062,
        C.pale,
        5,
      );
    }
  }
  const center = (twins[0].c + twins[1].c) / 2;
  panel(out, 'carved', w, center, 5.04, 1.42, 0.165, -0.07, 0.23, C.trim);
  if (lod === 0) return;
  const p = w.p(center, 0, 0.052);
  const profile = [
    [5.21, 0.112],
    [5.32, 0.102],
    [5.49, 0.079],
    [7.07, 0.071],
    [7.17, 0.12],
    [7.22, 0.125],
  ];
  ring(out, 'carved', [p[0], p[2]], profile, lod === 1 ? 5 : 9, tint(C.trim, C.pale, 0.71));
  for (const x of [center - 0.99, center + 0.98]) {
    panel(out, 'carved', w, x, 4.78, 0.112, 0.22, -0.02, 0.145, C.trim);
  }
}

function crest(out, w, c, y, scale, lod) {
  const pos = ([x, dy], d) => w.p(c + x * scale, y + dy * scale, d);
  const shape = (points, d, color) =>
    planarFill(out, 'carved', points, [], (p) => pos(p, d), w.normal, color);
  function relief(points, d, color, radius = 0.044) {
    tubePath(
      out,
      'carved',
      points.map((p) => pos(p, d)),
      radius * scale,
      color,
      lod === 3 ? 6 : 4,
    );
  }
  panel(
    out,
    'carved',
    w,
    c,
    y,
    scale * 1.31,
    scale * 1.67,
    -0.01,
    0.142,
    tint(C.stone, C.trim, 0.53),
  );
  const shield = [
    [-0.58, 1.57],
    [0.57, 1.57],
    [0.55, 0.91],
    [0.43, 0.55],
    [0.23, 0.39],
    [0, 0.32],
    [-0.24, 0.42],
    [-0.47, 0.66],
    [-0.58, 0.99],
  ];
  planarFill(out, 'carved', shield, [], (p) => pos(p, 0.192), w.normal, C.trim);
  if (lod === 0) return;
  relief([...shield, shield[0]], 0.218, C.pale, 0.059);
  relief(
    [
      [0, 0.37],
      [0, 1.55],
    ],
    0.231,
    C.shadow,
    0.031,
  );
  relief(
    [
      [-0.39, 0.7],
      [-0.23, 0.95],
      [-0.31, 1.21],
      [-0.15, 1.3],
      [-0.13, 1.42],
    ],
    0.232,
    C.pale,
    0.061,
  );
  shape(
    [
      [0.075, 0.62],
      [0.43, 0.62],
      [0.42, 1.06],
      [0.36, 1.06],
      [0.36, 1.28],
      [0.25, 1.28],
      [0.25, 1.37],
      [0.15, 1.37],
      [0.15, 1.22],
      [0.075, 1.22],
    ],
    0.237,
    tint(C.trim, C.shadow, 0.24),
  );
  for (const f of [-1, 1]) {
    for (let j = 0; j < (lod === 1 ? 2 : 4); j++) {
      const base = 0.34 + j * 0.3;
      relief(
        [
          [0.61 * f, base],
          [0.88 * f, base - 0.13],
          [1.13 * f, base + 0.006],
          [1.04 * f, base + 0.14],
          [0.91 * f, base + 0.093],
        ],
        0.178,
        tint(C.trim, C.pale, 0.43),
        0.051,
      );
    }
  }
  shape(
    [
      [-0.52, 1.62],
      [-0.42, 1.77],
      [-0.3, 1.79],
      [-0.19, 2.1],
      [0.15, 2.14],
      [0.31, 1.9],
      [0.49, 1.78],
      [0.59, 1.65],
    ],
    0.188,
    C.trim,
  );
  relief(
    [
      [-0.53, 1.66],
      [-0.28, 1.74],
      [0, 1.88],
      [0.26, 1.74],
      [0.56, 1.66],
    ],
    0.234,
    C.pale,
    0.054,
  );
  if (lod < 3) return;
  for (let i = 0; i < 5; i++)
    relief(
      [
        [-0.21, 1.82 + i * 0.047],
        [-0.05, 1.86 + i * 0.047],
        [0.19, 1.82 + i * 0.047],
      ],
      0.24,
      tint(C.trim, C.shadow, 0.28),
      0.019,
    );
  for (const x of [-0.44, -0.36, -0.3, -0.24])
    relief(
      [
        [x, 0.74],
        [x + 0.035, 0.93],
        [x + 0.074, 1.04],
      ],
      0.235,
      tint(C.trim, C.pale, 0.238),
      0.025,
    );
  for (const h of [0.71, 0.85, 1.01])
    relief(
      [
        [0.1, h],
        [0.38, h],
      ],
      0.246,
      tint(C.trim, C.pale, 0.3),
      0.017,
    );
}

function smallGrille(out, w, q, lod) {
  reveal(out, w, q, lod);
  if (lod < 2) return;
  for (let i = 1; i < 6; i++) {
    const x = q.c + (i / 3 - 1) * q.r * 0.94;
    rail(out, 'iron', w, [x, q.b + 0.03], [x, q.k - 0.031], 0.048, 0.02, C.iron);
  }
  for (const y of [mix(q.b, q.k, 0.3), mix(q.b, q.k, 0.69)])
    rail(out, 'iron', w, [q.c - q.r + 0.027, y], [q.c + q.r - 0.027, y], 0.064, 0.02, C.iron);
}

function facade(out, w, lod) {
  const bottom = Math.min(...ground.slice(3, 6)) - 0.89;
  const top = [eave, eave];
  const wins = [win(frontX(w, -4.57), 5.22, 0.59, 2.54), win(frontX(w, 11.55), 5.21, 0.64, 2.54)];
  if (lod > 0) wins.push(win(frontX(w, -4.49), 2.52, 0.43, 1.02));
  if (lod > 1)
    wins.push(win(frontX(w, -4.47), 1.01, 0.34, 0.57), win(frontX(w, -1.15), 3.22, 0.26, 0.92));
  const pairs = [twinsFor(w, 0.81), twinsFor(w, 7.17)];
  const door = {
    c: frontX(w, 4.11),
    r: 1.01,
    b: frontFloor + 0.074,
    k: frontFloor + 2.23,
    h: 1.08,
    depth: 0.71,
    color: C.wood,
    layers: [],
  };
  const openings = [...wins, ...pairs.flat(), door];
  wall(out, w, [bottom, bottom], top, openings, lod, 'ashlar', C.stone, 2);
  for (const q of wins) smallGrille(out, w, q, lod);
  for (const twin of pairs) gothicPair(out, w, twin, lod);
  timberDoor(out, w, door, lod, true);
  crest(out, w, door.c + 0.01, 6.2, 0.86, lod);
  if (lod > 0)
    for (const x of [-1.29, 2.58, 5.66, 9.57])
      panel(
        out,
        'carved',
        w,
        frontX(w, x),
        3.78,
        0.067,
        6.62,
        -0.008,
        0.103,
        tint(C.trim, C.shadow, 0.21),
      );
  fascia(out, w, eave, eave, lod);
}

function palaceWalls(out, lod) {
  for (const [i, [a, b]] of outerEdges.entries()) {
    const w = edge(a, b, sign);
    if (i === 3) facade(out, edge(a, P[5], sign), lod);
    if (i === 3 || i === 4) continue;
    const top = [getEave(a), getEave(b)];
    const bottom = [ground[i] - 0.84, ground[(i + 1) % P.length] - 0.84];
    const openings = [];
    let sideGate;
    if (i === 1) {
      const c = w.length * 0.42;
      const grade = mix(ground[i], ground[i + 1], 0.42);
      sideGate = {
        c,
        r: 1.02,
        b: grade + 0.08,
        k: grade + 2.45,
        h: 1.18,
        depth: 0.65,
        pointed: true,
        color: C.plank,
        layers: [0.135, 0.265],
      };
      openings.push(sideGate);
    }
    if (lod > 0 && w.length >= 6) {
      const count = Math.max(1, Math.floor(w.length / 5.3));
      for (let j = 0; j < count; j++) {
        const fraction = (j + 0.5) / count;
        const c = w.length * fraction;
        if (sideGate && Math.abs(c - sideGate.c) < 2.28) continue;
        openings.push(win(c, mix(...top, fraction) - 3.1, 0.36, 1.33));
        if (lod === 3 && w.length >= 8)
          openings.push(win(c - 0.2, mix(...bottom, fraction) + 2.72, 0.31, 1.03));
      }
    }
    wall(
      out,
      w,
      bottom,
      top,
      openings,
      i === 1 ? lod : 0,
      i === 1 ? 'ashlar' : 'rubble',
      C.rubble,
      i + 5,
    );
    if (sideGate) {
      timberDoor(out, w, sideGate, lod, false);
      if (lod > 1) crest(out, w, sideGate.c, sideGate.k + sideGate.h + 0.37, 0.295, lod);
    }
    for (const q of openings) if (q !== sideGate) smallGrille(out, w, q, Math.max(0, lod - 1));
    if (lod > 0) fascia(out, w, ...top, Math.max(0, lod - 2));
  }
}

function patioColumn(out, w, x, b, h, lod) {
  const p = w.p(x, 0, 0.038);
  const profile = [
    [b, 0.24],
    [b + 0.12, 0.228],
    [b + 0.23, 0.186],
    [h - 0.23, 0.17],
    [h - 0.098, 0.224],
    [h, 0.244],
  ];
  ring(out, 'carved', [p[0], p[2]], profile, lod === 1 ? 4 : 8, C.trim);
}

function patioInterior(out, lod) {
  const inner = areaSign(patio);
  const floor = patio.map((p, i) => at(p, patioGround[i] + 0.074));
  face(out, 'granite', [floor[0], floor[1], floor[2]], up, C.slate);
  face(out, 'granite', [floor[0], floor[2], floor[3]], up, C.slate);
  for (const [i, [a, b]] of courtEdges.entries()) {
    const w = edge(a, b, -inner);
    const top = [getEave(a), getEave(b)];
    const bottom = [patioGround[i] - 0.55, patioGround[(i + 1) % patio.length] - 0.55];
    const qty = i === 1 ? 3 : i === 2 ? 2 : 0;
    const arcades = Array.from({ length: qty }, (_, j) => {
      const t = (j + 0.5) / qty;
      return {
        c: w.length * t,
        r: w.length / (qty * 2) - 0.2,
        b: mix(...bottom, t) + 0.62,
        k: courtFloor + 2.55,
        h: 0.96,
        pointed: true,
        depth: 0.34,
        open: true,
        layers: lod > 1 ? [0.103, 0.167] : [0.123],
      };
    });
    const upper =
      lod > 0
        ? [
            {
              c: w.length * 0.48,
              r: 0.61,
              b: courtFloor + 5.09,
              k: courtFloor + 5.7,
              h: 0.61,
              circle: true,
              depth: 0.25,
              slot: 'iron',
              color: C.blue,
              layers: [0.13, 0.21],
            },
          ]
        : [];
    if (!qty && lod > 0) upper.push(win(w.length * 0.49, courtFloor + 0.16, 0.54, 2.44));
    wall(out, w, bottom, top, [...arcades, ...upper], 0, 'plaster', C.plaster);
    for (const q of arcades) reveal(out, w, q, lod);
    for (const q of upper) reveal(out, w, q, lod);
    if (qty) {
      const back = 1.79;
      wallPanel(
        out,
        'plaster',
        w,
        0,
        w.length,
        Math.min(...bottom) - 0.05,
        courtFloor + 3.89,
        -back,
        tint(C.plaster, C.shadow, 0.21),
      );
      face(
        out,
        'granite',
        [
          w.p(0, bottom[0] + 0.62),
          w.p(w.length, bottom[1] + 0.62),
          w.p(w.length, bottom[1] + 0.62, -back),
          w.p(0, bottom[0] + 0.62, -back),
        ],
        up,
        C.gray,
      );
      face(
        out,
        'plaster',
        [
          w.p(0, courtFloor + 3.62),
          w.p(0, courtFloor + 3.62, -back),
          w.p(w.length, courtFloor + 3.62, -back),
          w.p(w.length, courtFloor + 3.62),
        ],
        [0, -1, 0],
        C.plaster,
      );
      for (const x of [0, w.length]) {
        const base = bottom[x === 0 ? 0 : 1] + 0.6;
        const inward = x === 0 ? 1 : -1;
        face(
          out,
          'plaster',
          [
            w.p(x, base),
            w.p(x, base, -back),
            w.p(x, courtFloor + 3.64, -back),
            w.p(x, courtFloor + 3.64),
          ],
          [(b[0] - a[0]) * inward, 0, (b[1] - a[1]) * inward],
          tint(C.plaster, C.shadow, 0.23),
        );
      }
      if (lod > 0)
        for (let j = 1; j < qty; j++)
          patioColumn(
            out,
            w,
            (w.length * j) / qty,
            mix(...bottom, j / qty) + 0.62,
            courtFloor + 2.62,
            lod,
          );
    }
    if (lod === 3 && !qty) crest(out, w, w.length * 0.49, courtFloor + 2.82, 0.245, lod);
  }
}

function build(raw, lod) {
  const out = frame(raw);
  palaceWalls(out, lod);
  tileRoof(out, lod);
  patioInterior(out, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
