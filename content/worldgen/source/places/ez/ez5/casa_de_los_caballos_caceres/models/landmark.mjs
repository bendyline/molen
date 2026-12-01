import { readFileSync } from 'node:fs';
import {
  areaSign,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
  trimBlock,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  rubble: surface('wall', 'stone_sandstone_raw', 0.93),
  carved: surface('trim', 'stone_sandstone', 0.86),
  granite: surface('trim', 'stone_granite', 0.94),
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
  wall: 'bfa488',
  pale: 'e4d4b7',
  trim: 'cbb99e',
  shadow: '756450',
  rubble: 'b99b81',
  stone: 'ad9a80',
  gray: '9b998a',
  slate: '898b83',
  dirt: '9b7958',
  moss: '848b70',
  black: '252a25',
  recess: '454034',
  plaster: 'e4e0cd',
  wood: '936247',
  plank: '744b36',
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
  featureGrades,
  frontDoorFraction,
} = JSON.parse(readFileSync(new URL('../caballos-plan.json', import.meta.url), 'utf8'));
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
    near = Math.min(...roofEdges.map(([a, b]) => distanceToSegment(p, a, b)));
  return getEave(p) + 0.22 * Math.min(5.7, near);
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
  const points = roofOutline;
  const tris = earcut(points.flat());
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

function rubble(out, w, footing, t, openings, lod, entrance) {
  const b = Math.min(...footing);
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
      const backing = Math.max(
        mix(footing[0], footing[1], x / w.length),
        mix(footing[0], footing[1], X / w.length),
      );
      if (y < backing + 0.001) continue;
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
      if (
        entrance &&
        x < entrance.c + 1.65 &&
        X > entrance.c - 1.65 &&
        y < entrance.k + entrance.h + 0.62
      )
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

const sign = areaSign(P);
const outerEdges = pairs(closed(P));
const buttressRoots = [10, 14, 18];
const roofOutline = P.filter(
  (_, i) => !buttressRoots.some((root) => i === root + 1 || i === root + 2),
);
const roofEdges = pairs(closed(roofOutline));
const eave = 9.24;
const getEave = ([x, z]) => eave - 0.017 * Math.max(0, 4.0 - z) - 0.038 * Math.max(0, -10.0 - x);

function sash(c, b, r, h, options = {}) {
  return { ...win(c, b, r, h), slot: 'glazing', color: C.glass, ...options };
}

function woodDoor(out, w, q, lod) {
  reveal(out, w, q, lod);
  const r = q.r,
    b = q.b,
    k = q.k,
    h = q.h,
    c = q.c;
  stone(out, 'granite', w, c, b - 0.093, r + 0.04, 0.112, -q.depth, 0.077, C.pale);
  const n = LOD_STEPS[lod];
  const arc = (a, p, d) => w.p(c + (r + p) * Math.cos(a), k + (h + p) * Math.sin(a), d);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * (i + 0.035)) / n,
      z = (Math.PI * (i + 0.965)) / n;
    const crown = 0.4 + Math.sin((a + z) / 2) * 0.29;
    face(
      out,
      'granite',
      [arc(a, 0.045, 0.075), arc(z, 0.045, 0.075), arc(z, crown, 0.033), arc(a, crown, 0.033)],
      w.normal,
      tint(C.pale, C.trim, 0.17 + 0.49 * noise(i, 4)),
    );
  }
  for (const f of [-1, 1]) {
    const x = c + f * (r + 0.239);
    stone(out, 'granite', w, x, b + 0.016, 0.222, k - b + 0.031, -0.011, 0.124, C.trim);
    if (lod > 0) stone(out, 'granite', w, x, k - 0.1, 0.241, 0.135, -0.021, 0.151, C.pale);
  }
  if (lod === 0) return;
  const d = -q.depth + 0.037;
  for (const f of [0.22, 0.46, 0.68, 0.885]) {
    const y = mix(b, k + h * 0.97, f),
      xp = y > k ? r * Math.cos(Math.asin((y - k) / h)) : r;
    tube(out, 'iron', w.p(c - xp + 0.023, y, d), w.p(c + xp - 0.023, y, d), 0.019, C.iron, 4);
  }
  const ys = [b + 0.023, k + h * 0.95];
  tube(out, 'iron', w.p(c, ys[0], d), w.p(c, ys[1], d), 0.022, C.iron, 5);
  if (lod > 1) {
    for (const f of [-1, 1]) {
      const x = c + f * 0.109;
      tube(out, 'iron', w.p(x, b + 0.95, d + 0.037), w.p(x, b + 1.63, d + 0.037), 0.024, C.iron, 6);
      for (const y of [b + 0.99, b + 1.6])
        tube(out, 'iron', w.p(x, y, d), w.p(x, y, d + 0.058), 0.019, C.iron, 5);
    }
  }
}

function ironWork(out, w, q, lod, box) {
  ornamentalGlass(out, w, q, Math.max(0, lod - 1));
  carvedFraming(out, w, q, lod > 1 ? 1 : 0, q.r + 0.037);
  if (lod === 0) return;
  const n = lod === 1 ? 5 : 7,
    d = box ? 0.233 : 0.072;
  const low = q.b + 0.035,
    high = q.k - 0.05;
  for (let j = 0; j <= n; j++) {
    const span = q.r - 0.026,
      x = q.c + span * ((2 * j) / n - 1);
    tube(out, 'iron', w.p(x, low, d), w.p(x, high, d), 0.019, C.iron, 4);
  }
  const rows = box ? [0.03, 0.25, 0.5, 0.75, 0.94] : [0.034, 0.48, 0.94];
  for (const f of rows) {
    const y = mix(low, high, f),
      r = q.r + 0.009;
    tube(out, 'iron', w.p(q.c - r, y, d), w.p(q.c + r, y, d), 0.022, C.iron, 4);
    if (box && lod > 1) {
      for (const x of [q.c - r, q.c + r])
        tube(out, 'iron', w.p(x, y, 0.013), w.p(x, y, d), 0.022, C.iron, 4);
    }
  }
}

function streetBalcony(out, w, q, lod) {
  ornamentalGlass(out, w, q, lod);
  carvedFraming(out, w, q, 1, q.r + 0.045);
  const r = q.r + 0.49,
    b = q.b - 0.187,
    c = q.c,
    z = 0.641;
  stone(out, 'granite', w, c, b, r, 0.17, -0.023, z + 0.06, C.trim);
  stone(out, 'carved', w, c, b - 0.18, r - 0.074, 0.183, -0.02, z - 0.036, C.shadow);
  if (lod === 0) return;
  stone(out, 'iron', w, c, b + 0.997, r, 0.044, z - 0.026, z + 0.044, C.iron);
  const n = [0, 10, 15, 22][lod];
  for (let j = 0; j <= n; j++) {
    const x = c + r * ((2 * j) / n - 1);
    tube(out, 'iron', w.p(x, b + 0.153, z), w.p(x, b + 1.013, z), 0.016, C.iron, 4);
  }
  for (const f of [-1, 1]) {
    const x = c + f * r;
    tube(out, 'iron', w.p(x, b + 1.013, 0.011), w.p(x, b + 1.013, z), 0.023, C.iron, 4);
    if (lod > 1)
      for (const d of [0.19, 0.33, 0.51])
        tube(out, 'iron', w.p(x, b + 0.151, d), w.p(x, b + 1.0, d), 0.016, C.iron, 4);
    if (lod === 3)
      stone(out, 'carved', w, x - f * 0.19, b - 0.3, 0.109, 0.16, -0.017, 0.43, C.shadow);
  }
}

function cornerStones(out, w, b, t, lod, corners) {
  if (lod < 2) return;
  const l = w.length;
  const h = lod === 3 ? 0.635 : 0.98;
  for (const s of corners) {
    const d = s === 0 ? 1 : -1,
      x = s === 0 ? 0.004 : l - 0.004;
    const y0 = b[s] + 0.054,
      qty = Math.floor((t[s] - y0 - 0.13) / h);
    for (let j = 0; j < qty; j++) {
      const w0 = 0.355 + (j % 2 === 0 ? 0.16 : 0.05) + 0.06 * noise(j, 2 + s);
      const x0 = x + (d * w0) / 2,
        y = y0 + j * h;
      stone(
        out,
        'granite',
        w,
        x0,
        y,
        w0 * 0.5,
        h - 0.029,
        -0.022,
        0.033,
        tint(C.trim, C.pale, 0.37 + noise(j, 51) * 0.39),
      );
    }
  }
}

function streetFacade(out, w, b, t, lod) {
  const l = w.length,
    x = (f) => l * f,
    y0 = featureGrades.front;
  const c = x(frontDoorFraction);
  const main = {
    c,
    r: 1.073,
    b: y0 + 0.053,
    k: y0 + 1.93,
    h: 1.07,
    depth: 0.501,
    color: C.plank,
    layers: [0.045],
  };
  const balcony = sash(c, 5.85, 0.842, 2.23);
  const lower = [
    sash(x(0.2), y0 + 0.52, 0.519, 1.4),
    sash(x(0.55), y0 + 0.5, 0.584, 1.49),
    sash(x(0.755), y0 + 0.59, 0.593, 1.46),
    sash(x(0.906), y0 + 0.54, 0.342, 1.21),
  ];
  const upper = [
    sash(x(0.556), 6.11, 0.429, 1.16, { rect: false, h: 0.3 }),
    sash(x(0.724), 6.14, 0.464, 1.42),
    sash(x(0.882), 6.1, 0.427, 1.31),
  ];
  const openings = [main, balcony, ...lower, ...upper];
  const base = Math.min(...b);
  wall(out, w, [base, base], t, openings, lod, 'rubble', C.wall);
  if (lod > 1) rubble(out, w, [base, base], Math.min(...t), openings, lod, main);
  woodDoor(out, w, main, lod);
  streetBalcony(out, w, balcony, lod);
  for (const q of lower) ironWork(out, w, q, lod, false);
  for (const q of upper) ironWork(out, w, q, Math.max(0, lod - 1), false);
  if (lod > 1) stone(out, 'carved', w, c + 0.823, y0 + 0.36, 0.151, 0.302, -0.015, 0.042, C.gray);
  cornerStones(out, w, b, t, lod, [0]);
  hips(out, w, t, lod);
}

function southReturn(out, w, b, t, lod) {
  const l = w.length;
  const upper = [0.115, 0.304, 0.495, 0.686, 0.879].map((f) =>
    sash(l * f, 5.18 + f * 0.114, 0.461, 1.63),
  );
  const lower = [0.226, 0.51, 0.799].map((f) =>
    sash(l * f, featureGrades.south + 1.51 + f * 0.21, 0.485, 1.49),
  );
  const openings = [...upper, ...lower];
  wall(out, w, b, t, openings, lod, 'rubble', C.wall);
  if (lod > 1) rubble(out, w, b, Math.min(...t), openings, lod, false);
  for (const q of openings) ironWork(out, w, q, lod, true);
  cornerStones(out, w, b, t, lod, [0, 1]);
  hips(out, w, t, lod);
}

function rearButtress(out, i, lod) {
  const outline = P.slice(i, i + 4);
  const [a, , , b] = outline;
  const wallEdge = edge(a, b, sign);
  const t = [getEave(a), getEave(b)];
  const base = [ground[i] - 0.8, ground[i + 3] - 0.8];
  wall(out, wallEdge, base, t, [], lod, 'rubble', C.wall);
  if (lod > 1) rubble(out, wallEdge, base, Math.min(...t), [], lod, false);
  const groundY = ground.slice(i, i + 4).map((g) => g - 0.8);
  const start = outline.map(([x, z], j) => [x, groundY[j], z]);
  const topY = 4.17 - (i === 10 ? 0.21 : 0);
  const taper = ([x, z], j, f, y) => {
    const target = outline[j < 2 ? 0 : 3];
    return [mix(target[0], x, f), y, mix(target[1], z, f)];
  };
  const rows = [
    start,
    outline.map((p, j) => taper(p, j, 0.87, 1.36)),
    outline.map((p, j) => taper(p, j, 0.12, topY)),
  ];
  for (const [k, r] of rows.slice(0, -1).entries()) {
    const h = rows[k + 1];
    for (let j = 0; j < outline.length - 1; j++) {
      const faceEdge = edge(outline[j], outline[j + 1], sign);
      face(
        out,
        'rubble',
        [r[j], r[j + 1], h[j + 1], h[j]],
        faceEdge.normal,
        tint(C.wall, C.shadow, k === 0 ? 0.13 : 0.075),
      );
    }
  }
  face(out, 'granite', rows.at(-1), up, C.trim);
}

function exterior(out, lod) {
  for (const [i, [a, p]] of outerEdges.entries()) {
    if (buttressRoots.includes(i)) rearButtress(out, i, lod);
    if (buttressRoots.some((root) => i >= root && i < root + 3)) continue;
    const w = edge(a, p, sign);
    const t = [getEave(a), getEave(p)];
    const b = [ground[i] - 0.8, ground[(i + 1) % P.length] - 0.8];
    if (i === 1) {
      streetFacade(out, w, b, t, lod);
      continue;
    }
    if (i === 0) {
      southReturn(out, w, b, t, lod);
      continue;
    }
    const windows = [];
    if (w.length > 4.2 && lod > 0) {
      const n = Math.max(1, Math.floor(w.length / 4.8));
      for (let j = 0; j < n; j++) {
        const f = (j + 0.5) / n,
          x = f * w.length,
          high = mix(...t, f),
          floor = mix(...b, f);
        windows.push(sash(x, high - 3.11, 0.343, 1.14));
        if (lod > 1 && w.length > 6.8) windows.push(sash(x + 0.16, floor + 2.31, 0.386, 1.19));
      }
    }
    wall(out, w, b, t, windows, lod, 'rubble', C.wall);
    if (lod === 3 && w.length > 5) rubble(out, w, b, Math.min(...t), windows, lod, false);
    for (const q of windows) ironWork(out, w, q, Math.max(0, lod - 1), false);
    if (w.length > 2.0) hips(out, w, t, Math.max(0, lod - 1));
  }
}

function build(raw, lod) {
  const out = frame(raw);
  exterior(out, lod);
  tileRoof(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
