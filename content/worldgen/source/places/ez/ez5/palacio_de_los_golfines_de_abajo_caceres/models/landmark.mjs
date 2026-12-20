import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  block,
  cap,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  planarMid,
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
  tiles: surface('roof', 'tile_ceramic', 0.87),
  wood: surface('trim', 'wood_vertical', 0.9),
  iron: surface('trim', 'metal_painted', 0.74, 0.24),
};
const C = palette({
  stone: 'b3a184',
  pale: 'c5b296',
  shadow: '817966',
  gray: 'a7a295',
  trim: 'b0a18b',
  tile: '9a694e',
  ridge: '80533f',
  annex: 'a99983',
  recess: '514537',
  black: '28231f',
  bronze: '726856',
  wood: '594b3d',
  plank: '483b30',
  iron: '45413a',
  blue: '363937',
  lime: 'd2c8ae',
  dirt: 'a59175',
  rubble: 'a9977f',
  plaster: 'c7bda4',
});
const {
  outline: P,
  axis: [U, V],
  ground,
  courts,
  courtGrades,
} = JSON.parse(readFileSync(new URL('../golfines-plan.json', import.meta.url), 'utf8'));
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
const LOD_STEPS = [4, 8, 12, 20],
  down = [0, -1, 0];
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
function wall(out, w, b, t, openings, lod, slot = 'ashlar', c = C.stone, seed = 1, crown = []) {
  const upper = [t[0], t[1]];
  const boundary = [
    [0, b[0]],
    [w.length, b[1]],
    [w.length, upper[1]],
    ...crown.toReversed(),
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
function ironFence(out, w, left, right, y, depth, lod) {
  const rails = [y + 0.11, y + 0.9];
  if (lod < 2) {
    for (const Y of rails)
      wallPanel(out, 'iron', w, left, right, Y - 0.028, Y + 0.028, depth, C.iron);
    for (let i = 0; i <= 4; i++) {
      const a = mix(left, right, i / 4);
      wallPanel(out, 'iron', w, a - 0.019, a + 0.019, rails[0], rails[1], depth, C.iron);
    }
    return;
  }
  for (const Y of rails) {
    tube(out, 'iron', w.p(left, Y, depth), w.p(right, Y, depth), 0.034, C.iron, 4);
    if (lod > 1) {
      tube(
        out,
        'iron',
        w.p(left, Y + 0.044, depth - 0.026),
        w.p(right, Y + 0.044, depth - 0.026),
        0.013,
        C.iron,
        4,
      );
    }
  }
  const num = lod === 0 ? 4 : lod === 1 ? 6 : Math.ceil((right - left) / 0.17);
  for (let i = 0; i <= num; i++) {
    const a = mix(left, right, i / num),
      r = i === 0 || i === num ? 0.036 : 0.018;
    tube(out, 'iron', w.p(a, y + 0.082, depth), w.p(a, y + 0.916, depth), r, C.iron, 4);
    if (lod >= 2)
      tube(out, 'iron', w.p(a, y + 0.396, depth), w.p(a, y + 0.558, depth), 0.03, C.iron, 5);
  }
}
function balcony(out, w, q, lod, span = q.r + 0.26) {
  const l = Math.max(0, q.c - span),
    r = Math.min(w.length, q.c + span),
    base = q.b - 0.09;
  const depth = lod === 0 ? 0.44 : 0.57;
  trimBlock(out, 'iron', w, l, r, base - 0.118, base, 0.009, depth + 0.04, C.iron);
  ironFence(out, w, l, r, base, depth, lod);
  for (const x of [l, r]) {
    if (lod > 1)
      tube(out, 'iron', w.p(x, base + 0.88, depth), w.p(x, base + 0.88, 0.025), 0.026, C.iron, 4);
    if (lod === 3 || (lod === 2 && q.pointed)) {
      const p = Array.from({ length: 16 }, (_, i) => {
        const u = i / 15,
          a = u * 1.32 * Math.PI;
        return w.p(x, base - 0.31 + 0.17 * Math.cos(a) * u, 0.29 + 0.2 * Math.sin(a) * u);
      });
      tubePath(out, 'iron', p, 0.022, C.iron, 5);
    }
  }
}
function shutter(out, w, q, lod) {
  reveal(out, w, q, lod);
  if (lod < 2) return;
  const [lo, hi] = [q.b + 0.04, q.k - 0.04],
    d = -q.depth + 0.04;
  for (const x of [q.c - q.r * 0.45, q.c, q.c + q.r * 0.45])
    tube(out, 'wood', w.p(x, lo, d), w.p(x, hi, d), 0.021, C.shadow, 4);
  for (const y of [mix(lo, hi, 0.28), mix(lo, hi, 0.68)])
    tube(
      out,
      'wood',
      w.p(q.c - q.r * 0.975, y, d),
      w.p(q.c + q.r * 0.975, y, d),
      0.023,
      C.shadow,
      4,
    );
}
function grate(out, w, q, lod) {
  if (lod < 2) return;
  const count = [0, 4, 6, 8][lod];
  for (let i = 0; i < count; i++) {
    const x = q.c + q.r * 0.86 * (((i + 0.5) * 2) / count - 1);
    tube(out, 'iron', w.p(x, q.b + 0.03, 0.071), w.p(x, q.k - 0.03, 0.071), 0.019, C.iron, 4);
  }
  for (const y of [mix(q.b, q.k, 0.24), mix(q.b, q.k, 0.67)])
    tube(
      out,
      'iron',
      w.p(q.c - q.r * 0.96, y, 0.075),
      w.p(q.c + q.r * 0.96, y, 0.075),
      0.023,
      C.iron,
      4,
    );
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
const sign = areaSign(P),
  outerEdges = pairs(closed(P)),
  courtEdges = courts.flatMap((q) => pairs(closed(q)));
const mixPt = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const finalTowerPoint = mixPt(P[11], P[10], 0.204);
const front = edge(P[12], P[13], sign),
  crestBlock = edge(P[14], P[15], sign);
const naveEave = 11.58;
const getEave = ([, z]) => naveEave - 0.058 * Math.max(0, -z - 4.6);
/** Into how many parts the roof cuts each side of its triangles, by detail level. */
const ROOF_PARTS = [1, 2, 3, 7];
/** Where the roof's edge leaves the straight line from a to b: the eaves start to fall halfway. */
function eaveBends(a, b, lod, end = 1) {
  const n = ROOF_PARTS[lod],
    run = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return Array.from({ length: n - 1 }, (_, k) => (k + 1) / n)
    .filter((t) => t < end - 0.001)
    .map((t) => [run * t, getEave(mixPt(a, b, t))])
    .filter(([, y], i) => {
      const t = (i + 1) / n / end;
      return Math.abs(y - mix(getEave(a), getEave(mixPt(a, b, end)), t)) > 0.001;
    });
}
const exposedPortal = {
  c: 4.36,
  r: 1.25,
  b: 0.47,
  k: 2.57,
  h: 1.34,
  depth: 0.67,
  layers: [0.16, 0.32, 0.47],
  portico: true,
  color: C.wood,
};
const upperWindow = (c) => ({
  c,
  r: 0.29,
  b: 8.18,
  k: 9.35,
  h: 0.33,
  depth: 0.35,
  layers: [0.089],
  color: C.blue,
});
const centerWindow = win(exposedPortal.c, 4.74, 0.82, 2.09);
const towerRoofY = 19.78;
function plate(out, w, slot, r, c, d, y0, y1, shade) {
  wallPanel(out, slot, w, r, c, y0, y1, d, shade);
}
function ridgeBand(out, w, a, b, height, depth, lod) {
  trimBlock(out, 'granite', w, a, b, height - 0.178, height - 0.058, -0.019, depth + 0.13, C.trim);
  plate(out, w, 'carved', a, b, depth + 0.152, height - 0.065, height + 0.04, C.pale);
  if (lod < 2) return;
  const step = lod === 2 ? 0.5 : 0.31;
  for (let u = a + 0.14; u < b - 0.15; u += step)
    trimBlock(
      out,
      'carved',
      w,
      u - 0.047,
      u + 0.073,
      height - 0.238,
      height - 0.153,
      0.024,
      depth + 0.077,
      C.trim,
    );
}
function frontLace(out, w, b, t, lod) {
  const a = 0.055,
    c = w.length - 0.055;
  if (c - a < 0.48) return;
  trimBlock(out, 'carved', w, a, c, b - 0.09, b - 0.007, -0.09, 0.15, C.trim);
  plate(out, w, 'carved', a, c, 0.111, t - 0.079, t, C.trim);
  const n = Math.max(1, Math.round((c - a) / 0.79));
  const dx = (c - a) / n;
  for (let i = 0; i <= n; i++) {
    const x = a + dx * i;
    plate(out, w, 'carved', x - 0.033, x + 0.044, 0.125, b, t + 0.062, C.pale);
    if (lod >= 2 && i % 4 === 0) {
      const p = w.p(x, 0, 0.089);
      ring(
        out,
        'carved',
        [p[0], p[2]],
        [
          [t + 0.02, 0.068],
          [t + 0.1, 0.093],
          [t + 0.2, 0.066],
          [t + 0.29, 0.023],
        ],
        6,
        C.pale,
      );
    }
    if (i === n || lod === 0) continue;
    const xx = x + dx * 0.5,
      z = 0.129;
    if (lod === 1) {
      const A = w.p(x + 0.041, b + 0.095, z),
        B = w.p(xx, t - 0.131, z),
        D = w.p(x + dx - 0.038, b + 0.096, z);
      face(
        out,
        'carved',
        [A, B, w.p(xx - 0.062, t - 0.131, z), w.p(x + 0.041, b + 0.171, z)],
        w.normal,
        C.trim,
      );
      face(
        out,
        'carved',
        [D, B, w.p(xx + 0.062, t - 0.131, z), w.p(x + dx - 0.038, b + 0.161, z)],
        w.normal,
        C.trim,
      );
      continue;
    }
    const steps = lod === 2 ? 7 : 11;
    const branch = [
      [-0.36, 0.102],
      [-0.11, 0.232],
      [0.045, 0.356],
      [0.119, 0.461],
      [0.055, 0.551],
      [-0.096, 0.488],
      [-0.168, 0.331],
      [-0.121, 0.208],
      [0.017, 0.178],
      [0.138, 0.233],
      [0.285, 0.459],
      [0.36, 0.55],
    ];
    for (const d of [-1, 1]) {
      const curve = branch
        .map(([u, y], j) => w.p(xx + d * u * dx, b + y, z + grit(i, j) * 0.017))
        .slice(0, steps);
      tubePath(out, 'carved', curve, 0.026, C.pale, lod === 2 ? 4 : 5);
    }
  }
}
const grit = noise;
function bigDoor(out, w, q, lod) {
  reveal(out, w, q, lod);
  const count = [4, 7, 12, 17][lod],
    r = q.r * 0.974;
  for (let i = 0; i < count; i++) {
    const x = q.c + r * (((i + 0.5) * 2) / count - 1),
      s = (x - q.c) / q.r;
    const y = q.k + q.h * Math.sqrt(1 - s * s) - 0.073;
    const d = -q.depth + 0.04;
    wallPanel(
      out,
      'wood',
      w,
      x - (r * 0.9) / count,
      x + (r * 0.9) / count,
      q.b + 0.04,
      y,
      d,
      tint(C.wood, C.plank, noise(i, 7) * 0.7),
    );
  }
  for (const h of [q.b + 0.79, q.b + 1.88])
    wallPanel(out, 'iron', w, q.c - r, q.c + r, h, h + 0.061, -q.depth + 0.078, C.iron);
  if (lod === 0) return;
  const n = [0, 8, 13, 18][lod];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n + 0.007,
      b = ((i + 1) * Math.PI) / n - 0.007;
    const p = (angular, rise, d) => {
      const R = q.r + rise;
      return w.p(q.c + R * Math.cos(angular), q.k + (q.h + rise * 0.91) * Math.sin(angular), d);
    };
    face(
      out,
      'ashlar',
      [p(a, 0.06, 0.072), p(a, 0.57, 0.151), p(b, 0.57, 0.146), p(b, 0.06, 0.072)],
      w.normal,
      tint(C.pale, C.gray, 0.15 + noise(i, n) * 0.48),
    );
  }
}
function shallowArch(out, w, q, d, rad, lod) {
  const n = [7, 10, 14, 21][lod];
  const a = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i * Math.PI) / n;
    return w.p(q.c + q.r * Math.cos(t), q.k + q.h * Math.sin(t), d);
  });
  const pierL = w.p(q.c - q.r, q.b, d),
    pierR = w.p(q.c + q.r, q.b, d);
  tubePath(out, 'carved', [pierR, ...a, pierL], rad, C.trim, lod === 0 ? 4 : lod === 1 ? 5 : 7);
}
function curledMotif(out, w, c, base, d, r, lod, side) {
  const steps = lod === 1 ? 10 : lod === 2 ? 13 : 18;
  const line = Array.from({ length: steps }, (_, i) => {
    const u = i / (steps - 1),
      a = u * 1.42 * 2 * Math.PI;
    const R = r * (1 - u * 0.84);
    return w.p(c + side * R * Math.cos(a), base + R * Math.sin(a), d);
  });
  tubePath(out, 'carved', line, 0.041, C.pale, lod === 1 ? 4 : 6);
}
function shieldShape(out, w, c, y, d, scale, lod, eagle = false) {
  const P = [
    [-0.49, 0.55],
    [-0.26, 0.45],
    [0, 0.55],
    [0.26, 0.45],
    [0.49, 0.55],
    [0.48, -0.22],
    [0.31, -0.44],
    [0, -0.62],
    [-0.31, -0.44],
    [-0.48, -0.22],
  ].map(([a, b]) => [c + a * scale, y + b * scale]);
  planarFill(out, 'carved', P, [], ([x, Y]) => w.p(x, Y, d), w.normal, C.pale);
  if (lod === 0) return;
  tubePath(
    out,
    'carved',
    closed(P).map(([x, Y]) => w.p(x, Y, d + 0.021)),
    0.036 * scale,
    C.trim,
    lod === 1 ? 4 : 6,
  );
  const steps = lod === 1 ? 3 : 5;
  for (let i = 0; i < steps; i++) {
    const u = i / (steps - 1),
      x = c + (u - 0.5) * 0.61 * scale;
    const lo = y + (Math.abs(u - 0.5) * 0.544 - 0.45) * scale,
      hi = y + (0.33 - 0.067 * (i % 2)) * scale;
    tube(out, 'carved', w.p(x, lo, d + 0.029), w.p(x, hi, d + 0.047), 0.016 * scale, C.shadow, 4);
  }
  if (lod > 1) {
    tube(
      out,
      'carved',
      w.p(c - 0.445 * scale, y + 0.045 * scale, d + 0.048),
      w.p(c + 0.445 * scale, y + 0.045 * scale, d + 0.048),
      0.026 * scale,
      C.trim,
      5,
    );
    if (eagle) {
      for (const side of [-1, 1])
        for (let j = 0; j < 7; j++) {
          const e = j / 6;
          const tip = [
            c + side * (0.55 + 0.39 * Math.sin(Math.PI * e)) * scale,
            y + (e * 0.75 - 0.22) * scale,
          ];
          const wing = [
            [c + side * 0.14 * scale, y + (0.23 + e * 0.12) * scale],
            [c + side * 0.39 * scale, y + (0.31 + e * 0.1) * scale],
            [tip[0], tip[1]],
          ];
          tubePath(
            out,
            'carved',
            wing.map(([u, h]) => w.p(u, h, d + 0.047)),
            0.043 * scale,
            C.trim,
            5,
          );
        }
    }
  }
}
function frontDisplay(out, w, lod) {
  const center = exposedPortal.c;
  const bracket = (l, r, y, d) =>
    trimBlock(out, 'carved', w, l, r, y - 0.13, y + 0.055, 0, d, C.trim);
  for (const d of [-1, 1]) {
    const x = center + d * 1.7;
    bracket(x - 0.18, x + 0.18, 3.68, 0.18);
    trimBlock(out, 'ashlar', w, x - 0.055, x + 0.058, 3.58, 8.08, -0.006, 0.115, C.pale);
    bracket(x - 0.143, x + 0.144, 7.97, 0.18);
  }
  bracket(center - 1.6, center + 1.6, 8.08, 0.171);
  bracket(center - 1.63, center + 1.64, 3.72, 0.158);
  const arch = { c: center, r: 0.97, b: 8.15, k: 9.51, h: 0.75 };
  shallowArch(out, w, arch, 0.161, 0.066, lod);
  if (lod > 0) shallowArch(out, w, { ...arch, r: 1.12, h: 0.89, b: 8.11 }, 0.137, 0.041, lod);
  const ptr = w.p(center, 0, 0.083);
  ring(
    out,
    'carved',
    [ptr[0], ptr[2]],
    [
      [8.16, 0.087],
      [8.21, 0.097],
      [8.28, 0.057],
      [9.51, 0.061],
      [9.56, 0.1],
      [9.63, 0.114],
    ],
    lod === 0 ? 4 : lod === 1 ? 6 : 9,
    C.pale,
  );
  bracket(center - 0.89, center + 0.9, 8.16, 0.18);
  bracket(center - 0.96, center + 0.96, 7.6, 0.16);
  if (lod > 0) {
    shieldShape(out, w, center, 10.37, 0.16, 0.44, lod);
    for (const dir of [-1, 1]) curledMotif(out, w, center + dir * 0.75, 9.94, 0.14, 0.14, lod, dir);
    for (let i = 0; i < 5; i++) {
      const x = center + (i - 2) * 0.253;
      trimBlock(out, 'carved', w, x - 0.025, x + 0.027, 7.73, 8.03, 0.022, 0.065, C.trim);
    }
  }
}
function capCrest(out, lod) {
  const small = [P[13], P[14], P[15], P[16], [-12.62, 12.59], [-8.96, 12.76]];
  const mark = 13.74;
  for (const [i, [a, b]] of pairs(closed(small)).entries()) {
    const w = edge(a, b, sign);
    const btm =
      i === 0
        ? [ground[13] - 0.95, ground[14] - 0.95]
        : i === 1
          ? [ground[14] - 0.95, ground[15] - 0.95]
          : i === 2
            ? [ground[15] - 0.95, ground[16] - 0.95]
            : [naveEave - 0.4, naveEave - 0.4];
    const near = i === 1,
      side = i < 3,
      eave = side ? mark : naveEave + 2.16;
    const spans = near ? 11.18 : 11.2;
    if (side) wall(out, w, btm, [spans, spans], [], lod, 'rubble', C.rubble, 15 + i);
    wall(out, w, [spans, spans], [eave, eave], [], side ? lod : 0, 'ashlar', C.stone, 25 + i);
    if (lod > 0) ridgeBand(out, w, 0, w.length, spans + 0.15, 0.032, lod);
    if (i === 1 || i === 0 || i === 2) frontLace(out, w, mark - 0.005, mark + 0.65, lod);
  }
  cap(out, 'ashlar', small, mark, C.pale);
  const w = crestBlock,
    c = w.length * 0.54;
  shieldShape(out, w, c, 12.52, 0.107, 1.19, lod, true);
  if (lod > 0) {
    for (const d of [-1, 1]) curledMotif(out, w, c + d * 1.12, 13.38, 0.125, 0.226, lod, d);
    shieldShape(out, w, c, 11.77, 0.112, 0.46, lod);
  }
}
function exteriorWalls(out, lod) {
  for (const [i, [A, B]] of outerEdges.entries()) {
    if ([11, 13, 14, 15].includes(i)) continue;
    const a = A,
      b = i === 10 ? finalTowerPoint : B,
      w = edge(a, b, sign);
    const y = [
      ground[i] - 0.98,
      i === 10 ? mix(ground[11], ground[10], 0.204) - 0.98 : ground[(i + 1) % P.length] - 0.98,
    ];
    const t = [getEave(a), getEave(b)],
      bays = [];
    if (i === 12) {
      bays.push(
        exposedPortal,
        centerWindow,
        upperWindow(exposedPortal.c - 0.35),
        upperWindow(exposedPortal.c + 0.35),
      );
      if (lod > 0) bays.push(win(1.26, 1.45, 0.53, 1.58), win(1.37, 4.77, 0.56, 1.73));
    } else if (lod > 0 && i === 17) {
      bays.push(win(w.length * 0.33, 1.46, 0.46, 1.66), win(w.length * 0.31, 4.86, 0.55, 1.7));
    } else if (lod > 0 && w.length > 4.6) {
      const count =
        lod <= 2
          ? Math.min(2, Math.floor(w.length / 4.7))
          : Math.min(5, Math.floor(w.length / 3.9));
      for (let j = 0; j < count; j++) {
        const c = (w.length * (j + 0.5)) / count;
        bays.push(win(c, 5.3 - (i % 3) * 0.47, 0.42 + (j % 2) * 0.08, 1.28));
        if (lod === 3)
          bays.push(win(c, Math.max(1.9, Math.max(...y) + 1.21) - (i % 3) * 0.33, 0.39, 1.37));
      }
    }
    wall(
      out,
      w,
      y,
      t,
      bays,
      lod === 2 && i < 12 ? 1 : lod,
      i === 12 ? 'ashlar' : 'rubble',
      i === 12 ? C.stone : C.rubble,
      9 + i,
      eaveBends(A, B, lod, i === 10 ? 1 - 0.204 : 1),
    );
    for (const q of bays) {
      if (q === exposedPortal) bigDoor(out, w, q, lod);
      else if (lod === 3 || (lod === 2 && i >= 12)) {
        shutter(out, w, q, lod);
        if (q.rect) grate(out, w, q, lod);
      } else reveal(out, w, q, lod);
    }
    if (w.length > 1.19) {
      const h = (t[0] + t[1]) * 0.5;
      if (i === 12 || i >= 16) {
        ridgeBand(out, w, 0, w.length, h, 0.035, lod);
        frontLace(out, w, h, h + 0.64, lod);
      } else if (lod > 0)
        ridgeBand(out, w, 0.02, w.length - 0.02, Math.min(...t), 0.015, Math.max(0, lod - 1));
    }
  }
  frontDisplay(out, front, lod);
}
function exposedRubble(out, w, base, eave, openings, faceId, lod) {
  const dy = lod === 2 ? 0.51 : 0.31,
    dx = lod === 2 ? 0.67 : 0.45;
  const hues = [C.annex, C.stone, C.dirt, C.gray, C.pale, C.shadow];
  for (let row = 0; row < Math.ceil((eave - base) / dy); row++) {
    for (let col = 0; col < Math.ceil(w.length / dx); col++) {
      const rnd = noise(row, col, faceId);
      if (rnd < (lod === 2 ? 0.42 : 0.13)) continue;
      const x = (col + 0.04 + (row % 2) * 0.39 + (noise(row, col, 8) - 0.5) * 0.2) * dx;
      const y = base + (row + 0.037 + noise(row, col, 9) * 0.092) * dy;
      const X = x + dx * (0.78 + 0.19 * noise(col, row, 5)),
        Y = y + dy * (0.77 + 0.19 * rnd);
      if (x < 0.027 || X > w.length - 0.029 || Y > eave - 0.03) continue;
      if (
        openings.some(
          (q) =>
            X > q.c - q.r - 0.16 && x < q.c + q.r + 0.16 && Y > q.b - 0.1 && y < q.k + q.h + 0.19,
        )
      )
        continue;
      const d = 0.009 + 0.025 * rnd,
        width = X - x,
        ht = Y - y;
      const points = [
        [x, y + ht * 0.29],
        [x + width * 0.16, y],
        [X - width * 0.08, y + ht * 0.08],
        [X, y + ht * 0.64],
        [X - width * 0.24, Y],
        [x + width * 0.28, Y - ht * 0.08],
      ];
      face(
        out,
        'granite',
        points.map(([x, y]) => w.p(x, y, d)),
        w.normal,
        tint(C.rubble, hues[Math.floor(noise(row, col, 27) * hues.length)], 0.7 + rnd * 0.18),
      );
    }
  }
}
function roughTower(out, lod) {
  const A = finalTowerPoint,
    B = P[11],
    C0 = P[12];
  const D = C0.map((q, i) => q + A[i] - B[i]);
  const R = [A, B, C0, D],
    top = towerRoofY - 0.25;
  for (const [i, [a, b]] of pairs(closed(R)).entries()) {
    const w = edge(a, b, sign),
      width = w.length,
      center = width * 0.5;
    const seen = i === 0 || i === 1;
    const base =
      i === 0
        ? [mix(ground[11], ground[10], 0.204) - 0.92, ground[11] - 0.92]
        : i === 1
          ? [ground[11] - 0.92, ground[12] - 0.92]
          : [9.65, 9.65];
    const bays = seen
      ? [0.28, 0.72].map((f) => ({
          c: width * f,
          r: 0.84,
          b: 16.91,
          k: 18.01,
          h: 0.32,
          depth: 0.58,
          open: true,
          layers: [0.13],
        }))
      : [];
    if (seen && lod > 0) {
      bays.push({
        c: center + 0.12,
        r: 0.29,
        b: 12.53,
        k: 13.42,
        h: 0.35,
        depth: 0.3,
        layers: [0.12],
        color: C.blue,
      });
      bays.push({
        c: center + 0.16,
        r: 0.27,
        b: 8.75,
        k: 9.43,
        h: 0.31,
        depth: 0.29,
        layers: [0.1],
        color: C.blue,
      });
      bays.push(win(center + 0.06, 5.3, 0.59, 1.94));
      if (lod > 1) bays.push(win(center - 0.39, 2.1, 0.53, 1.61));
    }
    wall(out, w, base, [top, top], bays, Math.min(1, lod), 'rubble', C.rubble, 61 + i);
    if (lod > 1) exposedRubble(out, w, Math.max(...base), top, bays, 61 + i, lod);
    for (const q of bays) {
      reveal(out, w, q, lod);
      if (q.open && lod > 0)
        for (const y of [17.14, 17.72, 18.24])
          trimBlock(
            out,
            'wood',
            w,
            q.c - q.r + 0.075,
            q.c + q.r - 0.075,
            y - 0.096,
            y + 0.091,
            -2.52,
            -2.25,
            C.wood,
          );
      if (q.rect && lod > 0 && q.b > 4) balcony(out, w, q, lod, 1.12);
      else if (q.rect && lod > 1) grate(out, w, q, lod);
    }
    if (seen) {
      const l = center - 1.29,
        r = center + 1.29,
        y = 13.04;
      trimBlock(out, 'granite', w, l, r, y - 0.38, y + 0.17, -0.049, 0.81, C.trim);
      trimBlock(out, 'ashlar', w, l - 0.028, r + 0.028, y + 0.11, y + 0.28, 0.09, 0.86, C.pale);
      if (lod > 0) {
        for (let j = 0; j < 3; j++) {
          const a = width * 0.5 - 1 + 0.91 * j;
          face(
            out,
            'granite',
            [
              w.p(a - 0.108, y - 1.11, 0.073),
              w.p(a + 0.104, y - 1.11, 0.073),
              w.p(a + 0.158, y - 0.31, 0.79),
              w.p(a - 0.16, y - 0.31, 0.79),
            ],
            w.normal,
            C.trim,
          );
          face(
            out,
            'granite',
            [
              w.p(a - 0.12, y - 1.11, 0.073),
              w.p(a - 0.16, y - 0.31, 0.79),
              w.p(a - 0.16, y - 0.31, 0.042),
            ],
            [-w.normal[2], 0, w.normal[0]],
            C.shadow,
          );
          if (lod > 1)
            face(
              out,
              'granite',
              [
                w.p(a + 0.11, y - 1.11, 0.073),
                w.p(a + 0.16, y - 0.31, 0.79),
                w.p(a + 0.16, y - 0.31, 0.042),
              ],
              [w.normal[2], 0, -w.normal[0]],
              C.shadow,
            );
        }
      }
    }
    ridgeBand(out, w, 0, width, top + 0.02, 0.126, lod);
  }
  cap(out, 'rubble', R, 16.49, C.shadow);
  const center = planarMid(R);
  const over = R.map((p) => p.map((v, i) => center[i] + (v - center[i]) * 1.044));
  const hi = at(center, towerRoofY + 0.68);
  for (const [a, b] of pairs(closed(over)))
    face(out, 'tiles', [at(a, towerRoofY - 0.18), at(b, towerRoofY - 0.18), hi], up, C.tile);
}
function distanceToSegment([x, z], [a, b], [c, d]) {
  const t = Math.max(
    0,
    Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) * (c - a) + (d - b) * (d - b))),
  );
  return Math.hypot(x - mix(a, c, t), z - mix(b, d, t));
}
function roofHeight(x, z) {
  const p = [x, z],
    nearest = Math.min(
      ...[...outerEdges, ...courtEdges].map(([a, b]) => distanceToSegment(p, a, b)),
    );
  return getEave(p) + 0.26 * Math.min(6.1, nearest);
}
function roofWings(out, lod) {
  const points = P.concat(...courts);
  const holes = courts.map((_, i) => P.length + 4 * i);
  const triangles = earcut(points.flat(), holes),
    regions = ROOF_PARTS[lod];
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3).map((j) => points[j]);
    const at = (u, v) => {
      const coords = a.map(
        (value, j) => value + ((b[j] - value) * u) / regions + ((c[j] - value) * v) / regions,
      );
      return [coords[0], roofHeight(...coords), coords[1]];
    };
    for (let u = 0; u < regions; u++)
      for (let v = 0; v < regions - u; v++) {
        const [A, B, C0] = [at(u, v), at(u + 1, v), at(u, v + 1)];
        const shade = tint(C.tile, C.ridge, noise(i, u, v) * 0.19);
        face(out, 'tiles', [A, B, C0], up, shade);
        if (u + v < regions - 1) face(out, 'tiles', [B, at(u + 1, v + 1), C0], up, shade);
      }
  }
}
function interiorCourts(out, lod) {
  for (const [i, ring] of courts.entries()) {
    const sign = -areaSign(ring);
    for (const [j, [a, b]] of pairs(closed(ring)).entries()) {
      const w = edge(a, b, sign);
      const floor = 0.1 + Math.max(...courtGrades[i]);
      const t = [getEave(a), getEave(b)];
      const holes = lod > 0 ? [win(w.length * 0.54, floor + 4.01, 0.39, 1.21)] : [];
      if (lod > 1 && w.length > 3.7)
        holes.push({
          c: w.length * 0.53,
          r: 0.64,
          b: floor - 0.033,
          k: floor + 2.28,
          h: 0.51,
          depth: 0.27,
          layers: [0.11],
          color: C.wood,
        });
      wall(
        out,
        w,
        [courtGrades[i][j] - 0.74, courtGrades[i][(j + 1) % ring.length] - 0.74],
        t,
        holes,
        0,
        'plaster',
        C.plaster,
        21 + j,
        eaveBends(a, b, lod),
      );
      for (const q of holes) reveal(out, w, q, lod);
      if (lod > 0)
        ridgeBand(out, w, 0.021, w.length - 0.022, Math.min(...t), 0.07, Math.max(0, lod - 1));
    }
  }
}
function build(raw, lod) {
  const out = frame(raw);
  exteriorWalls(out, lod);
  capCrest(out, lod);
  roughTower(out, lod);
  roofWings(out, lod);
  interiorCourts(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -6, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -6, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -6, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -6 });
export const buildMaster = buildCloseup;
