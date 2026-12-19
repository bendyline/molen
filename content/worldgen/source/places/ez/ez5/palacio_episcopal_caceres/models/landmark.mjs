import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  block,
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
  tiles: surface('roof', 'tile_ceramic', 0.86),
  wood: surface('trim', 'wood_vertical', 0.9),
  iron: surface('trim', 'metal_painted', 0.72, 0.24),
};
const C = palette({
  stone: 'b8a288',
  pale: 'cbb99c',
  shadow: '837668',
  gray: 'a9a69a',
  trim: 'b3a58d',
  tile: '9a674e',
  ridge: '865742',
  recess: '554536',
  black: '2c241c',
  slate: '93938b',
  wood: '6d5947',
  plank: '574737',
  iron: '4b453b',
  blue: '474740',
  lime: 'e1d7c0',
  dirt: 'a78d71',
  rubble: 'c0a487',
  plaster: 'd9d3c2',
  moss: '838b75',
});
const {
  outline: P,
  axis: [U, V],
  ground,
  courts: [patio],
  courtGrades: [patioGround],
  featureGrades,
} = JSON.parse(readFileSync(new URL('../episcopal-plan.json', import.meta.url), 'utf8'));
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
const sign = areaSign(P);
const facade = edge(P[1], P[3], sign),
  west = edge(P[12], P[0], sign);
const c0 = facade.length * 0.5,
  c1 = west.length * 0.63;
const frontGround = featureGrades.front,
  rearGround = featureGrades.rear;
const g = featureGrades.court;
const eastGate = {
  c: c0,
  r: 1.52,
  b: frontGround + 0.42,
  k: frontGround + 2.89,
  h: 1.43,
  depth: 0.78,
  layers: [0.15, 0.31],
  portico: true,
  color: C.wood,
};
const westGate = {
  c: c1,
  r: 1.34,
  b: rearGround + 0.18,
  k: rearGround + 2.77,
  h: 1.36,
  depth: 0.69,
  layers: [0.17, 0.36],
  portico: true,
  color: C.wood,
};
const outerEdges = pairs(closed(P)),
  courtEdges = pairs(closed(patio));
const getEave = ([, z]) => 10.3 + 0.081 * Math.max(-2.4, z);
function profile(out, w, slot, rect, depth, d, color) {
  const [l, b, r, h] = rect,
    bevel = Math.min((r - l) * 0.18, (h - b) * 0.24, 0.1);
  const outer = [
    [l, b],
    [r, b],
    [r, h],
    [l, h],
  ];
  const cushion = [
    [l + bevel, b + bevel],
    [r - bevel, b + bevel],
    [r - bevel, h - bevel],
    [l + bevel, h - bevel],
  ];
  planarFill(out, slot, cushion, [], ([x, y]) => w.p(x, y, d + depth), w.normal, color);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(
      out,
      slot,
      [
        w.p(...outer[i], d),
        w.p(...outer[j], d),
        w.p(...cushion[j], d + depth),
        w.p(...cushion[i], d + depth),
      ],
      w.normal,
      tint(color, i === 2 ? C.pale : C.shadow, i === 2 ? 0.28 : 0.3),
    );
  }
}
function portalOrder(out, w, q, lod, westSide) {
  reveal(out, w, q, lod);
  const bl = q.b,
    y = q.k + q.h,
    d = -q.depth + 0.024;
  const count = [5, 8, 12, 18][lod],
    r = q.r * 0.979;
  for (let i = 0; i < count; i++) {
    const x = q.c + r * (((i + 0.5) * 2) / count - 1),
      s = (x - q.c) / q.r;
    const y0 = q.k + q.h * Math.sqrt(Math.max(0, 1 - s * s)) - 0.056;
    wallPanel(
      out,
      'wood',
      w,
      x - (r * 0.891) / count,
      x + (r * 0.891) / count,
      bl + 0.037,
      y0,
      d,
      tint(C.wood, C.plank, noise(i, 11) * 0.7),
    );
  }
  for (const h of [bl + 0.8, bl + 1.87]) {
    wallPanel(out, 'iron', w, q.c - r, q.c + r, h, h + 0.064, d + 0.027, C.iron);
    if (lod > 1)
      for (let i = 0; i < 17; i++) {
        const u = q.c + r * (((i + 0.5) * 2) / 17 - 1);
        tube(
          out,
          'iron',
          w.p(u, h + 0.032, d + 0.041),
          w.p(u, h + 0.032, d + 0.074),
          0.023,
          C.iron,
          5,
        );
      }
  }
  const n = [7, 10, 15, 20][lod],
    bands = lod === 0 ? 1 : 2,
    step = 0.255;
  const f = (angle, start, depth) =>
    w.p(q.c + (q.r + start) * Math.cos(angle), q.k + (q.h + start * 0.93) * Math.sin(angle), depth);
  for (let b = 0; b < bands; b++) {
    const R = b * step + 0.055,
      W = R + (lod === 0 ? 0.6 : step * 0.94);
    const relief = 0.169 + b * 0.049 + (westSide ? 0.027 : 0);
    for (let j = 0; j < n; j++) {
      const a = (j * Math.PI) / n + 0.009,
        c = ((j + 1) * Math.PI) / n - 0.009,
        t = (c - a) * 0.18;
      const edges = [f(a, R, 0.057), f(a, W, 0.064), f(c, W, 0.066), f(c, R, 0.058)];
      const crown = [
        f(a + t, R + 0.056, relief),
        f(a + t, W - 0.056, relief),
        f(c - t, W - 0.056, relief),
        f(c - t, R + 0.056, relief),
      ];
      const shade = tint(
        C.pale,
        noise(j, b, 2) < 0.42 ? C.gray : C.stone,
        0.18 + noise(b, j) * 0.36,
      );
      face(out, 'granite', crown, w.normal, shade);
      if (lod > 0)
        for (let i = 0; i < 4; i++) {
          const k = (i + 1) % 4;
          face(
            out,
            'granite',
            [edges[i], edges[k], crown[k], crown[i]],
            w.normal,
            tint(shade, i === 2 ? C.pale : C.shadow, i === 2 ? 0.23 : 0.31),
          );
        }
    }
    for (const dir of [-1, 1]) {
      const a = q.c + dir * (q.r + R),
        c = q.c + dir * (q.r + W);
      const base = bl - 0.017,
        rows = lod === 0 ? 4 : Math.ceil((q.k - bl) / 0.34);
      for (let j = 0; j < rows; j++) {
        const x0 = Math.min(a, c),
          x1 = Math.max(a, c),
          y0 = mix(base, q.k, j / rows),
          y1 = mix(base, q.k, (j + 1) / rows) - 0.016;
        if (lod < 2) {
          wallPanel(out, 'ashlar', w, x0, x1, y0, y1, 0.051, C.trim);
          continue;
        }
        profile(
          out,
          w,
          'granite',
          [x0, y0, x1, y1],
          0.109 + (westSide ? 0.045 : 0),
          0.067,
          tint(C.pale, C.gray, noise(j, b, dir) * 0.42),
        );
      }
    }
  }
  const plinthY = bl - 0.13,
    top = y + 0.91,
    column = q.r + 0.68;
  for (const side of [-1, 1]) {
    const xx = q.c + side * column,
      s = w.p(xx, 0, 0.211);
    trimBlock(
      out,
      'granite',
      w,
      xx - 0.214,
      xx + 0.214,
      plinthY,
      plinthY + 0.66,
      0.035,
      0.32,
      C.pale,
    );
    const B = plinthY + 0.61,
      K = top - 0.355;
    ring(
      out,
      'carved',
      [s[0], s[2]],
      [
        [B, 0.134],
        [B + 0.045, 0.178],
        [B + 0.139, 0.149],
        [B + 0.24, 0.121],
        [K - 0.16, 0.113],
        [K - 0.04, 0.139],
        [K + 0.044, 0.158],
        [K + 0.112, 0.148],
        [K + 0.211, 0.2],
      ],
      lod === 0 ? 4 : lod === 1 ? 6 : lod === 2 ? 9 : 14,
      C.trim,
    );
    if (lod > 1)
      for (let j = 0; j < 8; j++) {
        const angle = (2 * Math.PI * j) / 8;
        const a = [s[0] + 0.122 * Math.cos(angle), B + 0.25, s[2] + 0.122 * Math.sin(angle)];
        const b = [s[0] + 0.115 * Math.cos(angle), K - 0.182, s[2] + 0.115 * Math.sin(angle)];
        tube(out, 'granite', a, b, 0.012, C.pale, 4);
      }
    if (lod > 1 && !westSide) medallion(out, w, xx - side * 0.35, top - 0.45, 0.165, 0.129, lod);
  }
  trimBlock(
    out,
    'carved',
    w,
    q.c - column - 0.234,
    q.c + column + 0.236,
    top - 0.175,
    top + 0.013,
    0,
    0.302,
    C.trim,
  );
  trimBlock(
    out,
    'granite',
    w,
    q.c - column - 0.298,
    q.c + column + 0.298,
    top + 0.012,
    top + 0.137,
    -0.047,
    0.379,
    C.pale,
  );
  if (lod > 0) {
    trimBlock(
      out,
      'granite',
      w,
      q.c - column - 0.256,
      q.c + column + 0.256,
      top + 0.137,
      top + 0.205,
      -0.037,
      0.33,
      C.trim,
    );
    for (const side of [-1, 1]) {
      const x = q.c + side * (column + 0.05);
      trimBlock(out, 'carved', w, x - 0.099, x + 0.099, top + 0.2, top + 0.32, 0.045, 0.28, C.trim);
    }
  }
  if (westSide) return;
  const steps = 3,
    width = q.r + 0.45,
    l = q.c - width,
    r0 = q.c + width;
  for (let i = 0; i < steps; i++) {
    const Y = mix(frontGround - 0.055, q.b, i / steps),
      high = mix(frontGround - 0.055, q.b, (i + 1) / steps);
    const d0 = mix(1.11, 0.12, i / steps),
      d1 = mix(1.11, 0.12, (i + 1) / steps);
    trimBlock(out, 'ashlar', w, l, r0, Y, high, d1, d0, C.trim);
  }
}
function medallion(out, w, c, y, d, r, lod) {
  const n = [8, 12, 16, 24][lod];
  const outline = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [c + r * Math.cos(a), y + r * 1.1 * Math.sin(a)];
  });
  planarFill(out, 'carved', outline, [], ([x, h]) => w.p(x, h, d), w.normal, C.pale);
  if (lod > 0)
    tubePath(
      out,
      'granite',
      closed(outline).map(([x, h]) => w.p(x, h, d + 0.038)),
      0.064 * r,
      C.trim,
      lod === 1 ? 4 : 6,
    );
  if (lod > 1)
    for (let i = 0; i < 5; i++) {
      const x = c + (i - 2) * r * 0.245,
        h = y + r * (0.31 - 0.082 * (i % 2));
      tube(
        out,
        'carved',
        w.p(x, y - r * 0.42, d + 0.073),
        w.p(x, h, d + 0.077),
        0.047 * r,
        C.shadow,
        5,
      );
    }
}
function arcadeShield(out, w, c, y, lod) {
  trimBlock(out, 'granite', w, c - 0.62, c + 0.61, y - 0.69, y + 0.7, 0.008, 0.113, C.trim);
  const shield = [
    [-0.34, 0.35],
    [0.34, 0.35],
    [0.33, -0.2],
    [0.22, -0.39],
    [0, -0.49],
    [-0.23, -0.4],
    [-0.33, -0.22],
  ];
  planarFill(out, 'carved', shield, [], ([x, h]) => w.p(c + x, y + h, 0.144), w.normal, C.pale);
  if (lod === 0) return;
  tubePath(
    out,
    'carved',
    closed(shield).map(([x, h]) => w.p(c + x, y + h, 0.17)),
    0.033,
    C.trim,
    lod === 1 ? 4 : 6,
  );
  for (const side of [-1, 1]) {
    const line = Array.from({ length: lod === 3 ? 12 : 7 }, (_, i) => {
      const t = i / (lod === 3 ? 11 : 6);
      return w.p(c + side * 0.38 * t, y + 0.55 + 0.11 * Math.sin(t * 2 * Math.PI), 0.185);
    });
    tubePath(out, 'carved', line, 0.022, C.trim, lod === 1 ? 4 : 6);
  }
}
function frontWindows(out, lod) {
  const footing = Math.min(ground[1], ground[3]) - 0.96;
  const frontHigh = frontGround + 8.67;
  const openings = [
    eastGate,
    win(c0, frontGround + 7.49, 0.7, 2.13),
    win(c0 - 6.89, frontGround + 7.12, 0.68, 2.14),
    win(c0 + 6.8, frontGround + 7.08, 0.68, 2.19),
  ];
  if (lod > 0)
    openings.push(
      win(c0 - 7.13, frontGround + 1.33, 0.59, 1.91),
      win(c0 + 7.16, frontGround + 1.35, 0.59, 1.93),
    );
  wall(
    out,
    facade,
    [footing, footing],
    [getEave(P[1]), getEave(P[3])],
    openings,
    0,
    'rubble',
    C.rubble,
    40,
  );
  if (lod > 0) rubble(out, facade, footing + 0.03, getEave(P[1]), openings, lod, true);
  for (const q of openings) {
    if (q === eastGate) portalOrder(out, facade, q, lod, false);
    else {
      shutter(out, facade, q, lod);
      if (q.b < frontGround + 5) {
        grate(out, facade, q, lod);
        if (lod > 1) {
          const y = q.k + 0.2;
          const shape = [
            [q.c - q.r - 0.073, y],
            [q.c - 0.03, y + 0.37],
            [q.c + q.r + 0.073, y],
          ];
          tubePath(
            out,
            'carved',
            shape.map(([x, y]) => facade.p(x, y, 0.143)),
            0.045,
            C.trim,
            5,
          );
        }
      } else {
        trimBlock(
          out,
          'granite',
          facade,
          q.c - q.r - 0.143,
          q.c + q.r + 0.146,
          q.b - 0.14,
          q.b - 0.022,
          -0.007,
          0.179,
          C.trim,
        );
      }
    }
  }
  medallion(out, facade, c0, frontHigh + 1.9, 0.12, 0.45, lod);
  fascia(out, facade, getEave(P[1]), getEave(P[3]), lod);
}
function rubble(out, w, b, t, openings, lod, central) {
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
      if (central && x > c0 - 2.41 && X < c0 + 2.41 && y < eastGate.k + eastGate.h + 1.22) continue;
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
function aroundPalace(out, lod) {
  for (const [i, [a, b]] of outerEdges.entries()) {
    if (i === 1 || i === 2) continue;
    const w = edge(a, b, sign),
      bottom = [ground[i] - 0.96, ground[(i + 1) % P.length] - 0.96],
      E = [getEave(a), getEave(b)];
    let openings = [];
    if (i === 12) {
      openings = [westGate];
      if (lod > 0) openings.push(win(c1 + 0.16, rearGround + 6.14, 0.6, 1.82));
    }
    if (lod > 0 && w.length > 5) {
      const qty = Math.min(lod === 1 ? 2 : 5, Math.max(1, Math.floor(w.length / 4.28)));
      for (let j = 0; j < qty; j++) {
        const x = (w.length * (j + 0.5)) / qty;
        if (i === 12 && Math.abs(x - c1) < 3.69) continue;
        const u = x / w.length,
          terrain = mix(bottom[0], bottom[1], u) + 0.96;
        openings.push(
          win(x, Math.max(terrain + 4.62, mix(...E, u) - 4.6), 0.48 + (j % 2) * 0.11, 1.64),
        );
        if (lod === 3 && w.length > 9) openings.push(win(x, terrain + 1.51, 0.45, 1.36));
      }
    }
    wall(out, w, bottom, E, openings, 0, 'rubble', C.rubble, 50 + i);
    if (lod > 1 && i === 12)
      rubble(out, w, Math.max(...bottom), Math.min(...E), openings, lod === 2 ? 1 : lod, false);
    if (lod === 3 && i !== 12 && i < 4)
      rubble(out, w, Math.max(...bottom), Math.min(...E), openings, 2, false);
    for (const q of openings) {
      if (q === westGate) portalOrder(out, w, q, lod, true);
      else if (lod === 3 || (lod === 2 && i === 12)) {
        shutter(out, w, q, lod);
        if (q.b < featureGrades.rear + 4) grate(out, w, q, lod);
      } else reveal(out, w, q, lod);
    }
    if (lod > 0 || i === 12) fascia(out, w, E[0], E[1], i === 12 ? lod : Math.max(0, lod - 1));
  }
  frontWindows(out, lod);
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
function tileRoof(out, lod) {
  const points = P.concat(patio),
    tris = earcut(points.flat(), [P.length]),
    n = [1, 2, 4, 6][lod];
  for (let i = 0; i < tris.length; i += 3) {
    const [a, b, c] = tris.slice(i, i + 3).map((j) => points[j]);
    const p = (u, v) => {
      const [x, z] = a.map((value, j) => value + ((b[j] - value) * u + (c[j] - value) * v) / n);
      return [x, roofHeight(x, z), z];
    };
    for (let u = 0; u < n; u++)
      for (let v = 0; v < n - u; v++) {
        const [a, b, c] = [p(u, v), p(u + 1, v), p(u, v + 1)];
        const color = tint(C.tile, C.ridge, 0.16 * noise(i, u, v));
        face(out, 'tiles', [a, b, c], up, color);
        if (u + v < n - 1) face(out, 'tiles', [b, p(u + 1, v + 1), c], up, color);
      }
  }
}
function porticoColumn(out, p, base, capY, lod) {
  const profile = [
    [base, 0.318],
    [base + 0.08, 0.31],
    [base + 0.15, 0.255],
    [base + 0.225, 0.2],
    [base + 0.28, 0.171],
    [capY - 0.31, 0.151],
    [capY - 0.196, 0.19],
    [capY - 0.093, 0.239],
    [capY, 0.274],
  ];
  ring(
    out,
    'granite',
    p,
    lod < 2 ? profile.filter((_, i) => [0, 3, 5, 8].includes(i)) : profile,
    [4, 5, 10, 14][lod],
    C.pale,
  );
}
function arcadeCourtyard(out, lod) {
  const middle = planarMid(patio),
    W = areaSign(patio),
    g0 = g + 0.063;
  const ground = patio.map((p, i) => at(p, patioGround[i] + 0.057));
  for (const [a, b, c] of [
    [0, 1, 2],
    [0, 2, 3],
  ])
    face(out, 'granite', [ground[a], ground[b], ground[c]], up, C.gray);
  if (lod > 1) {
    const [x, z] = middle;
    block(out, 'granite', x - 0.2, g0 - 0.075, z - 0.2, 0.4, 0.074, 0.4, C.slate);
  }
  for (const [i, [a, b]] of courtEdges.entries()) {
    const w = edge(a, b, -W),
      l = w.length,
      E = [getEave(a), getEave(b)];
    const B = [patioGround[i] - 0.45, patioGround[(i + 1) % patio.length] - 0.45];
    const arched = i !== 3;
    const qty = arched ? 3 : 0;
    const lower = Array.from({ length: qty }, (_, j) => {
      const fraction = (j + 0.5) / qty;
      return {
        c: l * fraction,
        r: l / (2 * qty) - 0.22,
        b: mix(patioGround[i], patioGround[(i + 1) % patio.length], fraction) + 0.085,
        k: g0 + 3.09,
        h: 0.81,
        depth: 0.39,
        open: true,
        layers: lod <= 1 ? [0.14] : [0.12, 0.2],
      };
    });
    const upper = lod > 0 ? [0.177, 0.827].map((f) => win(l * f, g0 + 6.02, 0.46, 1.46)) : [];
    if (!arched && lod > 0) upper.push(win(l * 0.78, g0 + 0.21, 0.51, 2.23));
    wall(out, w, B, E, [...lower, ...upper], 0, 'plaster', C.plaster, 64 + i);
    for (const q of lower) reveal(out, w, q, lod);
    for (const q of upper) {
      reveal(out, w, q, lod);
      if (lod === 3 && q.b > g0 + 5) grate(out, w, q, lod);
    }
    if (arched) {
      const deeper = 1.48;
      const f = (x, y, d) => w.p(x, y, d).filter((_, i) => i !== 1);
      const far = edge(f(-deeper, 0, -deeper), f(l + deeper, 0, -deeper), -W);
      const farther = deeper + 0.72;
      // Kept short of the notch between the two wings, where its end stood out through the outer wall.
      const overlap = 0.7;
      const backing = edge(f(-overlap, 0, -farther), f(l + overlap, 0, -farther), -W);
      if (lod > 1) {
        wall(
          out,
          backing,
          [Math.min(...B) - 0.3, Math.min(...B) - 0.3],
          [g0 + 5.1, g0 + 5.1],
          [],
          0,
          'plaster',
          C.plaster,
        );
      }
      const hidden = lod >= 2 ? lower.map((q) => win(q.c + deeper, g0 + 0.1, 0.51, 2.39)) : [];
      wall(out, far, B, [g0 + 4.46, g0 + 4.46], hidden, 0, 'plaster', C.lime, 13 + i);
      for (const q of hidden) reveal(out, far, q, lod);
      face(
        out,
        'plaster',
        [
          w.p(0, g0 + 4.4, 0),
          w.p(0, g0 + 4.4, -deeper),
          w.p(l, g0 + 4.4, -deeper),
          w.p(l, g0 + 4.4, 0),
        ],
        [0, -1, 0],
        C.plaster,
      );
      face(
        out,
        'granite',
        [
          w.p(0, B[0] + 0.52, 0),
          w.p(l, B[1] + 0.52, 0),
          w.p(l, B[1] + 0.54, -deeper),
          w.p(0, B[0] + 0.54, -deeper),
        ],
        up,
        C.gray,
      );
      for (let j = 0; j < (lod === 0 ? 0 : 3); j++) {
        const t = j / 3;
        const point = w.p(l * t, 0, 0.021);
        porticoColumn(out, [point[0], point[2]], mix(...B, t) + 0.507, g0 + 3.21, lod);
      }
      if (lod > 1)
        trimBlock(out, 'carved', w, 0.008, l - 0.008, g0 + 4.41, g0 + 4.53, 0, 0.115, C.trim);
    }
    if (lod > 0) {
      arcadeShield(out, w, l * 0.49, g0 + 6.65, lod);
      fascia(out, w, E[0], E[1], Math.max(0, lod - 1));
    }
    if (i === 3 && lod > 1) {
      const p = w.p(l * 0.49, 0, 0.255),
        d = 0.42;
      block(out, 'granite', p[0] - 0.5 * d, g0 + 0.023, p[2] - 0.5 * d, d, 0.77, d, C.pale);
      ring(
        out,
        'carved',
        [p[0], p[2]],
        [
          [g0 + 0.76, 0.22],
          [g0 + 0.83, 0.25],
          [g0 + 1.09, 0.22],
          [g0 + 1.14, 0.23],
        ],
        lod === 2 ? 7 : 12,
        C.trim,
      );
      arcadeShield(out, w, l * 0.49, g0 + 2.4, lod);
    }
  }
}
function build(raw, lod) {
  const out = frame(raw);
  aroundPalace(out, lod);
  tileRoof(out, lod);
  arcadeCourtyard(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
