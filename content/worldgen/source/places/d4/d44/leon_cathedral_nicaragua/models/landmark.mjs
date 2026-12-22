import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.56 },
  wood: { slot: 'door', graph: 'wood_vertical', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.69, metallic: 0.32 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
};

const { east, south } = site.axes;
const white = rgb('e4dfd3');
const roof = rgb('d7d7ca');
const limestone = rgb('d6cbb7');
const plinth = rgb('a99e86');
const deep = rgb('514943');
const glass = rgb('5b6060');
const cedar = rgb('95513b');
const bronze = rgb('978052');
const terracotta = rgb('956348');
const shade = (color, t) => color.map((c) => Math.min(0.98, c * t));
const xyz = (x, y, z) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const horizontal = ([x, z]) => {
  const [e, , s] = xyz(x, 0, z);
  return [e, s];
};
const mix = (a, b, t) => a + (b - a) * t;
const ring = (x0, x1, z0, z1) => [
  [x0, z0],
  [x0, z1],
  [x1, z1],
  [x1, z0],
];
const frame = (a, b) => wallFace(horizontal(a), horizontal(b));
const facades = (polygon) =>
  outwardRing(polygon).map((p, i, all) => frame(p, all[(i + 1) % all.length]));
const face = (out, slot, f, a, b, y0, y1, d, col) =>
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), col);

function rectangle(out, slot, box, y0, y1, col, top = true) {
  const points = ring(...box);
  for (const f of facades(points)) face(out, slot, f, 0, f.length, y0, y1, 0, col);
  if (top)
    fan(
      out,
      slot,
      points.map(([x, z]) => xyz(x, y1, z)),
      col,
    );
}
const span = (u, y, w, h, kind = 'glass', head = 'flat', depth = 0.53) => ({
  u,
  y,
  w,
  h,
  kind,
  head,
  depth,
});
const palette = { glass, wood: cedar, stone: limestone };
function aperturePath(o, level) {
  const a = o.w / 2;
  if (o.head === 'flat')
    return [
      [-a, 0],
      [a, 0],
    ];
  return roundArch(a, level === 3 ? 12 : level === 2 ? 7 : 4).map(([x, y]) => [
    x,
    y * (o.head === 'segment' ? 0.39 : 1),
  ]);
}

function archSurface(out, f, o, level) {
  const path = aperturePath(o, level);
  const spring = o.y + o.h - Math.max(...path.map((p) => p[1]));
  const l = o.u - o.w / 2,
    r = o.u + o.w / 2;
  const d = level < 2 && o.kind !== 'through' ? 0.045 : -o.depth;
  const p = ([x, y], d) => f.P(o.u + x, spring + y, d);
  if (o.kind !== 'through') {
    fan(
      out,
      o.kind,
      [f.P(l, o.y, d), f.P(r, o.y, d), ...path.toReversed().map((v) => p(v, d))],
      palette[o.kind],
    );
  }
  if (level < 2 && o.kind !== 'through') return;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    if (o.head !== 'flat') {
      quad4(
        out,
        'wall',
        p(a, 0),
        p(b, 0),
        f.P(o.u + b[0], o.y + o.h + 0.01),
        f.P(o.u + a[0], o.y + o.h + 0.01),
        white,
      );
    }
    quad4(out, 'stone', p(a, -o.depth), p(b, -o.depth), p(b, 0), p(a, 0), shade(limestone, 0.84));
  }
  quad4(
    out,
    'stone',
    f.P(l, o.y),
    f.P(l, o.y, -o.depth),
    f.P(l, spring, -o.depth),
    f.P(l, spring),
    limestone,
  );
  quad4(
    out,
    'stone',
    f.P(r, o.y, -o.depth),
    f.P(r, o.y),
    f.P(r, spring),
    f.P(r, spring, -o.depth),
    limestone,
  );
  quad4(
    out,
    'stone',
    f.P(l, o.y),
    f.P(r, o.y),
    f.P(r, o.y, -o.depth),
    f.P(l, o.y, -o.depth),
    limestone,
  );
  if (level >= 2 && o.kind !== 'through') {
    for (const sign of [-1, 1]) {
      const u = o.u + sign * (o.w / 2 + 0.065);
      fbox(
        out,
        'stone',
        f,
        u - 0.061,
        u + 0.061,
        o.y - 0.04,
        spring + 0.007,
        -0.035,
        0.112,
        limestone,
      );
    }
    if (o.kind === 'glass' && level === 3) {
      for (let j = 1; j < 4; j++) {
        const u = l + (j * o.w) / 4;
        face(out, 'metal', f, u - 0.014, u + 0.014, o.y + 0.04, spring, -o.depth + 0.016, deep);
      }
    }
    if (o.kind === 'wood' && level === 3) {
      for (const h of [0.19, 0.51, 0.82]) {
        const y = o.y + (spring - o.y) * h;
        face(
          out,
          'metal',
          f,
          l + 0.025,
          r - 0.025,
          y,
          y + 0.043,
          -o.depth + 0.022,
          shade(deep, 1.12),
        );
      }
      face(
        out,
        'wood',
        f,
        o.u - 0.033,
        o.u + 0.033,
        o.y + 0.027,
        spring + 0.02,
        -o.depth + 0.015,
        shade(cedar, 0.72),
      );
    }
  }
}

function wall(out, f, lo, hi, holes, level, col = white) {
  const cut = level >= 2 ? holes : holes.filter((q) => q.kind === 'through');
  const edges = [
    ...new Set([0, f.length, ...cut.flatMap((o) => [o.u - o.w / 2, o.u + o.w / 2])]),
  ].sort((a, b) => a - b);
  const solid = (a, b, y0, y1) => {
    if (b - a > 0.0004 && y1 - y0 > 0.0004) face(out, 'wall', f, a, b, y0, y1, 0, col);
  };
  for (let j = 1; j < edges.length; j++) {
    const [a, b] = [edges[j - 1], edges[j]];
    const stack = cut
      .filter((o) => o.u - o.w / 2 < b - 0.0001 && o.u + o.w / 2 > a + 0.0001)
      .sort((p, q) => p.y - q.y);
    let y0 = lo;
    for (const o of stack) {
      solid(a, b, y0, o.y);
      y0 = o.y + o.h + (o.head === 'flat' ? 0 : 0.01);
    }
    solid(a, b, y0, hi);
  }
  for (const q of holes) archSurface(out, f, q, level);
}

function belt(
  out,
  f,
  y,
  h,
  d,
  level,
  { slot = 'stone', color = limestone, left = 0, right = f.length } = {},
) {
  if (level < 2) {
    face(out, slot, f, left, right, y, y + h, Math.min(d, 0.06), color);
  } else {
    fbox(out, slot, f, left, right, y, y + h, -0.018, d, color);
  }
}

function trim(out, f, y, level, left = 0, right = f.length) {
  belt(out, f, y, 0.26, 0.19, level, { left, right });
  belt(out, f, y + 0.27, 0.14, 0.27, level, { left, right });
  if (level >= 2)
    belt(out, f, y + 0.42, 0.1, 0.34, level, { left, right, color: shade(limestone, 1.04) });
}

function pilaster(out, f, u, y0, y1, w, d, level) {
  const a = u - w / 2,
    b = u + w / 2;
  if (level === 1) {
    face(out, 'stone', f, a, b, y0, y1, Math.min(d, 0.09), limestone);
    return;
  }
  fbox(out, 'stone', f, a, b, y0, y1, -0.04, d, limestone);
  if (level < 2) return;
  belt(out, f, y0, 0.27, d + 0.09, level, { left: a - 0.065, right: b + 0.065 });
  belt(out, f, y1 - 0.33, 0.17, d + 0.1, level, { left: a - 0.069, right: b + 0.069 });
  belt(out, f, y1 - 0.14, 0.14, d + 0.17, level, { left: a - 0.126, right: b + 0.126 });
  if (level === 3 && w > 0.55) {
    for (const t of [0.18, 0.38, 0.62, 0.82]) {
      const x = mix(a, b, t);
      face(
        out,
        'stone',
        f,
        x - 0.017,
        x + 0.017,
        y0 + 0.38,
        y1 - 0.36,
        d + 0.008,
        shade(limestone, 0.83),
      );
    }
  }
}

function frieze(out, f, left, right, y, level) {
  if (level < 2) return;
  const count = Math.max(1, Math.round((right - left) / 2.65));
  for (let j = 0; j < count; j++) {
    const l = mix(left, right, j / count) + 0.16,
      r = mix(left, right, (j + 1) / count) - 0.16;
    const pieces = level === 3 ? 8 : 4;
    for (let k = 0; k < pieces; k++) {
      const position = (t) => f.P(mix(l, r, t), y - 0.24 * Math.sin(t * Math.PI), 0.087);
      const a = position(k / pieces),
        b = position((k + 1) / pieces);
      const A = [a[0], a[1] - 0.065, a[2]],
        B = [b[0], b[1] - 0.065, b[2]];
      quad4(out, 'stone', A, B, b, a, shade(limestone, level === 3 ? 1.012 : 1.04));
      if (level === 3 && k % 2 === 0) {
        tri(
          out,
          'stone',
          A,
          position((k + 0.75) / pieces),
          [a[0], a[1] - 0.133, a[2]],
          shade(limestone, 0.94),
        );
      }
    }
  }
}

function pediment(out, f, u, y, w, h, curved, level, d = 0.24) {
  const path = curved
    ? roundArch(w / 2, level > 1 ? 12 : 6).map(([x, v]) => [x, (v * h) / (w / 2)])
    : [
        [-w / 2, 0],
        [0, h],
        [w / 2, 0],
      ];
  const points = path.map(([x, v]) => f.P(u + x, y + v, d));
  fan(out, 'stone', points.toReversed(), shade(limestone, 1.05));
  if (level < 1) return;
  for (let i = 1; i < path.length; i++) {
    const [[a, p], [b, q]] = path.slice(i - 1, i + 1);
    quad4(
      out,
      'stone',
      f.P(u + a, y + p - 0.14, d + 0.091),
      f.P(u + b, y + q - 0.14, d + 0.091),
      f.P(u + b, y + q + 0.01, d + 0.091),
      f.P(u + a, y + p + 0.01, d + 0.091),
      white,
    );
  }
  trim(out, f, y - 0.4, level, u - w * 0.53, u + w * 0.53);
}

function urn(out, f, u, y, d, r, h, level) {
  const [x, , z] = f.P(u, y, d),
    sides = level === 3 ? 10 : level === 2 ? 5 : 6;
  const layers =
    level === 3
      ? [
          [0, 0.45],
          [0.1, 0.77],
          [0.22, 0.64],
          [0.32, 0.47],
          [0.57, 1],
          [0.75, 0.64],
          [0.84, 0.43],
          [1, 0],
        ]
      : [
          [0, 0.49],
          [0.2, 0.65],
          [0.56, 0.94],
          [0.81, 0.53],
          [1, 0],
        ];
  lathe(
    out,
    'stone',
    [x, z],
    layers.map(([a, b]) => [y + a * h, r * b, r * b]),
    sides,
    limestone,
  );
}

function statue(out, point, scale, level, halo = false) {
  const [x, y, z] = point;
  const s = scale;
  lathe(
    out,
    'stone',
    [x, z],
    [
      [y, 0.32 * s, 0.32 * s],
      [y + 0.14 * s, 0.37 * s, 0.35 * s],
      [y + 0.63 * s, 0.28 * s, 0.33 * s],
      [y + 1.16 * s, 0.3 * s, 0.32 * s],
      [y + 1.49 * s, 0.23 * s, 0.28 * s],
    ],
    level === 3 ? 8 : 5,
    limestone,
  );
  sphere(
    out,
    'stone',
    [x, y + 1.68 * s, z],
    [0.19 * s, 0.24 * s, 0.18 * s],
    limestone,
    level === 3 ? 9 : 6,
    level === 3 ? 6 : 4,
  );
  if (level >= 2) {
    beam(
      out,
      'stone',
      [x - 0.12 * s, y + 1.21 * s, z - 0.22 * s],
      [x - 0.3 * s, y + 1.08 * s, z + 0.13 * s],
      0.17 * s,
      0.17 * s,
      white,
    );
    if (halo) {
      const axis = [south[0], 0, south[1]],
        count = level === 3 ? 18 : 12;
      const p = (i) => {
        const a = (i * Math.PI * 2) / count;
        return [
          x + axis[0] * 0.48 * s * Math.cos(a),
          y + (1.93 + 0.48 * Math.sin(a)) * s,
          z + axis[2] * 0.48 * s * Math.cos(a),
        ];
      };
      for (let j = 0; j < count; j++)
        beam(out, 'metal', p(j), p(j + 1), s * 0.025, s * 0.025, bronze);
    } else {
      for (const sign of [-1, 1]) {
        const hand = [x - 0.06 * s, y + 2.08 * s, z + sign * 0.2 * s];
        beam(
          out,
          'stone',
          [x - 0.02 * s, y + 1.26 * s, z + sign * 0.25 * s],
          hand,
          0.16 * s,
          0.16 * s,
          limestone,
        );
      }
    }
  }
}

function platform(out, level) {
  const [west, east, n, s] = site.parts.exterior;
  rectangle(out, 'stone', [west - 0.29, east + 0.17, n - 0.31, s + 0.29], -1.73, 0.04, plinth);
  const count = level === 0 ? 2 : 4;
  for (let i = 0; i < count; i++) {
    rectangle(
      out,
      'stone',
      [west - 4.025 + i * 0.93, west + 0.09, n + 1.07, s - 1.02],
      -0.94,
      mix(-0.62, -0.025, (i + 1) / count),
      shade(limestone, 0.88 + i * 0.025),
      true,
    );
  }
}

function mainFacade(out, level) {
  const [west, , n, s] = site.parts.exterior;
  const f = frame([west, n], [west, s]);
  const mid = f.length / 2,
    base = 11.47;
  const apertures =
    level === 0
      ? []
      : [
          span(mid, 0.088, 3.8, 6.38, 'wood', 'segment', 0.81),
          ...[-1, 1].flatMap((k) => [
            span(mid + k * 9.38, 0.089, 3.06, 5.0, 'wood', 'flat', 0.76),
            span(mid + k * 17.3, 3.12, 1.76, 2.66),
            span(mid + k * 17.3, 8.02, 1.53, 1.71),
          ]),
        ];
  wall(out, f, 0, base, apertures, level);
  trim(out, f, 10.14, level);
  trim(out, f, 11.14, level);
  if (level > 0) {
    for (const x of [-21.95, -12.04, -10.94, -5.55, -4.44, 4.44, 5.55, 10.94, 12.04, 21.95])
      pilaster(
        out,
        f,
        mid + x,
        0.2,
        10.19,
        Math.abs(x) < 6 ? 0.57 : 0.48,
        Math.abs(x) < 6 ? 0.53 : 0.29,
        level,
      );
    for (const i of [-1, 0, 1]) {
      const w = i === 0 ? 4.65 : 3.87,
        y = i === 0 ? 6.54 : 5.19;
      pediment(out, f, mid + 9.38 * i, y + 0.43, w, i === 0 ? 1.17 : 1.03, i === 0, level, 0.37);
    }
    frieze(out, f, 0.7, f.length - 0.7, 10.99, level);
  }
  // The central panel is taller than the two open connector bays.
  const center = frame([west - 0.02, -5.83], [west - 0.02, 5.83]),
    u = center.length / 2;
  wall(out, center, base, 17.85, level === 0 ? [] : [span(u, 12.47, 1.96, 3.31)], level, white);
  pediment(out, center, u, 17.84, 11.64, 3.45, true, level, 0.35);
  const back = frame([west + 1.25, 5.83], [west + 1.25, -5.83]);
  pediment(out, back, back.length / 2, 17.84, 11.64, 3.45, true, 0, 0);
  const path = roundArch(5.82, level >= 2 ? 12 : 6).map(([x, y]) => [x, (y * 3.45) / 5.82]);
  for (let i = 1; i < path.length; i++) {
    const [[a, A], [b, B]] = path.slice(i - 1, i + 1);
    quad4(
      out,
      'roof',
      center.P(u + b, 17.84 + B, 0.35),
      center.P(u + a, 17.84 + A, 0.35),
      center.P(u + a, 17.84 + A, -1.27),
      center.P(u + b, 17.84 + B, -1.27),
      roof,
    );
  }
  if (level > 0) {
    trim(out, center, 17.43, level);
    pediment(out, center, u, 15.85, 2.49, 0.52, false, level);
    for (const k of [-1, 1]) {
      const x = u + k * 4.53;
      pilaster(out, center, x, 11.52, 17.4, 0.45, 0.28, level);
      urn(out, center, u + k * 5.29, 17.85, 0.25, 0.26, 1.42, level);
    }
    statue(out, center.P(u, 21.28, 0.17), 0.94, level, true);
    frieze(out, center, 0.7, center.length - 0.7, 17.04, level);
  }
  for (const sign of [-1, 1]) {
    const a = mid + sign * 8.88 - 2.78,
      b = a + 5.56;
    belt(out, f, 16.75, 0.68, 0.3, level, { left: a, right: b });
    belt(out, f, 17.43, 0.22, 0.43, level, { left: a - 0.1, right: b + 0.1 });
    for (const x of [a + 0.36, b - 0.36]) {
      if (level >= 2) statue(out, f.P(x, 11.76, 0.08), 2.51, level);
      else pilaster(out, f, x, 11.46, 16.81, 0.49, 0.11, level);
    }
    if (sign === -1 && level >= 2) bell(out, f.P((a + b) / 2, 14.62, -0.36), 0.54, level);
  }
}

function bell(out, point, s, level) {
  const [x, y, z] = point;
  lathe(
    out,
    'metal',
    [x, z],
    [
      [y, 0.56 * s, 0.56 * s],
      [y + 0.12 * s, 0.54 * s, 0.54 * s],
      [y + 0.21 * s, 0.48 * s, 0.48 * s],
      [y + 0.78 * s, 0.37 * s, 0.37 * s],
      [y + 0.96 * s, 0.24 * s, 0.24 * s],
      [y + 1.1 * s, 0.13 * s, 0.13 * s],
    ],
    level === 3 ? 14 : 8,
    bronze,
    { capBottom: true },
  );
  if (level >= 2) {
    beam(out, 'metal', [x, y - 0.17 * s, z], [x, y + 0.24 * s, z], 0.09 * s, 0.09 * s, bronze);
    beam(
      out,
      'wood',
      [x - 0.57 * s, y + 1.13 * s, z],
      [x + 0.57 * s, y + 1.13 * s, z],
      0.13 * s,
      0.22 * s,
      deep,
    );
  }
}

function towerCap(out, cx, cz, rx, rz, level) {
  const rings =
    level <= 1
      ? [
          [0, 1],
          [1.2, 0.89],
          [3.58, 0.35],
          [5.32, 0.08],
        ]
      : [
          [0, 1],
          [0.61, 0.98],
          [1.23, 0.88],
          [1.78, 0.69],
          [2.56, 0.49],
          [3.4, 0.32],
          [4.35, 0.21],
          [5.32, 0.105],
        ];
  const n = level === 0 ? 8 : level === 1 ? 10 : level === 2 ? 20 : 32;
  const p = ([h, r], i) => {
    const t = (2 * Math.PI * i) / n + Math.PI / 4;
    const x = Math.cos(t),
      z = Math.sin(t);
    const curve = 0.56;
    const uu = Math.sign(x) * Math.pow(Math.abs(x), curve),
      vv = Math.sign(z) * Math.pow(Math.abs(z), curve);
    return xyz(cx + uu * rx * r, 21.75 + h, cz + vv * rz * r);
  };
  for (let k = 1; k < rings.length; k++) {
    for (let i = 0; i < n; i++) {
      const a = p(rings[k - 1], i),
        b = p(rings[k - 1], i + 1),
        c = p(rings[k], i + 1),
        d = p(rings[k], i);
      quad4(out, 'roof', a, d, c, b, shade(roof, 0.94 + (i % 3) * 0.021));
    }
  }
  const top = Array.from({ length: n }, (_, i) => p(rings.at(-1), i));
  fan(out, 'roof', top.reverse(), roof);
  const u = frame([cx - 1, cz], [cx + 1, cz]);
  urn(out, u, 1, 27.07, 0, 0.48, 1.88, Math.max(1, level));
}

function belfries(out, level) {
  for (const [index, box] of site.parts.belfries.entries()) {
    const [x0, x1, z0, z1] = box,
      m = (z0 + z1) / 2;
    const fs = facades(ring(...box));
    for (const [i, f] of fs.entries()) {
      const u = f.length / 2;
      const openings =
        level > 0
          ? [-1, 1].map((s) => span(u + s * 2.23, 13.4, 1.81, 4.71, 'through', 'round', 0.8))
          : [];
      wall(out, f, 11.44, 21.46, openings, level);
      trim(out, f, 20.25, level);
      trim(out, f, 21.2, level);
      if (level >= 1) {
        for (const x of [0.65, u - 0.39, u + 0.39, f.length - 0.65])
          pilaster(out, f, x, 12.31, 19.76, 0.41, 0.19, level);
        trim(out, f, 12.22, level);
        frieze(out, f, 0.33, f.length - 0.33, 13.21, level);
      }
      if (level >= 2) {
        if (i === 0) {
          for (const d of [-2.23, 2.23]) {
            if (index === 0 || d > 0) bell(out, f.P(u + d, 14.1, -1.3), d < 0 ? 0.88 : 0.72, level);
          }
        }
        for (const q of [0.47, u, f.length - 0.47]) urn(out, f, q, 21.69, 0.04, 0.25, 0.99, level);
      }
    }
    rectangle(out, 'roof', [x0 - 0.16, x1 + 0.16, z0 - 0.16, z1 + 0.16], 21.44, 21.72, roof);
    towerCap(out, (x0 + x1) / 2, m, (x1 - x0) / 2 - 0.06, (z1 - z0) / 2 - 0.07, level);
  }
}

function rail(out, f, y, length, level) {
  belt(out, f, y, 0.18, 0.15, level, { right: length });
  if (level === 0) return;
  belt(out, f, y + 1.01, 0.14, 0.15, level, { right: length });
  const count = Math.max(1, Math.floor(length / (level === 1 ? 1.65 : level === 2 ? 0.85 : 0.64)));
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5) * length) / count;
    if (level === 3) {
      const [x, , z] = f.P(u, y, 0);
      lathe(
        out,
        'stone',
        [x, z],
        [
          [y + 0.16, 0.12, 0.12],
          [y + 0.34, 0.12, 0.12],
          [y + 0.61, 0.072, 0.072],
          [y + 0.82, 0.108, 0.108],
          [y + 1.02, 0.13, 0.13],
        ],
        5,
        limestone,
      );
    } else {
      face(out, 'stone', f, u - 0.09, u + 0.09, y + 0.18, y + 1.02, 0.1, limestone);
    }
  }
}

function basilicaSides(out, level) {
  const box = site.parts.mainHall;
  const points = ring(...box);
  for (const [i, f] of facades(points).entries()) {
    if (i === 0) continue;
    const y = 11.48;
    const l = f.length;
    const bays = i === 2 ? [] : [0.13, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.94].map((p) => p * l);
    const openings =
      level === 0
        ? []
        : bays.map((u, j) =>
            j === 2 ? span(u, 0.079, 2.77, 5.22, 'wood', 'round', 0.72) : span(u, 5.5, 1.56, 3.52),
          );
    wall(out, f, 0, y, openings, level);
    trim(out, f, y - 0.37, level);
    if (level > 0) {
      for (const [j, u] of bays.entries()) {
        const q = Math.min(l - 0.43, u + l * 0.06);
        pilaster(out, f, q, 0.04, y, 0.72, 0.38, level);
        if (level >= 2) {
          belt(out, f, 0.12, 1.23, 0.57, level, { left: q - 0.55, right: q + 0.55 });
          urn(out, f, q, y + 0.9, 0.08, 0.23, 0.88, level);
        }
        if (j === 2) pediment(out, f, u, 5.7, 3.6, 0.82, i === 1, level, 0.24);
      }
    }
    if (i !== 2) rail(out, f, y + 0.05, l, level);
  }
  fan(
    out,
    'roof',
    points.map(([x, z]) => xyz(x, 11.48, z)),
    roof,
  );
}

function dome(out, x, z, y, rx, rz, h, level, { lamp = false, main = false } = {}) {
  const faces = main ? [7, 10, 20, 28][level] : [4, 6, 8, 14][level];
  const cuts = main ? [2, 3, 6, 9][level] : [1, 2, 3, 5][level];
  const layers = Array.from({ length: cuts + 1 }, (_, i) => {
    const t = (i * Math.PI) / 2 / cuts,
      r = Math.cos(t);
    return [y + Math.sin(t) * h, rx * r, rz * r];
  });
  lathe(out, 'roof', horizontal([x, z]), layers, faces, shade(roof, main ? 1.02 : 1));
  if (!lamp) return;
  const r = main ? 1.05 : 0.54,
    yy = y + h - 0.11,
    H = main ? 2.55 : 1.17,
    n = level === 3 || main ? 8 : 6;
  const pts = Array.from({ length: n }, (_, j) => {
    const a = (j * 2 * Math.PI) / n;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });
  for (const f of facades(pts)) {
    face(out, 'wall', f, 0, f.length, yy, yy + H, 0, white);
    if (level >= 1)
      face(
        out,
        'glass',
        f,
        0.22 * f.length,
        0.78 * f.length,
        yy + 0.27 * H,
        yy + 0.76 * H,
        0.025,
        glass,
      );
    if (main || level === 3) belt(out, f, yy + H - 0.14, 0.14, 0.093, level);
  }
  const R = r * 1.08;
  lathe(
    out,
    'roof',
    horizontal([x, z]),
    [
      [yy + H, R, R],
      [yy + H + 0.28 * H, 0.63 * R, 0.63 * R],
      [yy + H + 0.58 * H, 0.22 * R, 0.22 * R],
      [yy + H + 0.72 * H, 0, 0],
    ],
    n,
    roof,
  );
  if (main && level >= 1) {
    const s = frame([x, z - 0.5], [x, z + 0.5]);
    fbox(out, 'metal', s, 0.471, 0.529, yy + 1.71 * H, yy + 1.71 * H + 0.78, -0.029, 0.029, bronze);
    fbox(
      out,
      'metal',
      s,
      0.265,
      0.735,
      yy + 1.71 * H + 0.4,
      yy + 1.71 * H + 0.47,
      -0.019,
      0.019,
      bronze,
    );
  }
}

function naveVaults(out, level) {
  const x0 = -34.58,
    x1 = 27.15,
    z0 = -5.85,
    z1 = 5.89;
  rectangle(out, 'wall', [x0, x1, z0, z1], 11.45, 14.59, white);
  const cross = [4.58, 15.86, -14.17, 14.22];
  const winding = ring(...cross);
  for (const [i, f] of facades(winding).entries()) {
    const u = f.length / 2;
    const openings = level > 0 && i % 2 === 1 ? [span(u, 14.12, 1.34, 2.41)] : [];
    wall(out, f, 11.46, 17.98, openings, level);
    if (level > 0) trim(out, f, 17.5, level);
    if (level >= 2) {
      for (const p of [0.62, f.length - 0.62]) pilaster(out, f, p, 12.4, 17.52, 0.56, 0.29, level);
    }
  }
  fan(
    out,
    'roof',
    winding.map(([x, z]) => xyz(x, 17.98, z)),
    roof,
  );
  const altar = [19.95, 27.17, -5.61, 5.64];
  rectangle(out, 'wall', altar, 14.17, 16.37, white);
  for (const b of [[x0 + 2.02, 4.58, z0, z1], cross, altar]) {
    for (const f of facades(ring(...b)))
      rail(out, f, b === cross ? 17.98 : b === altar ? 16.35 : 14.58, f.length, level);
  }
  dome(out, 10.15, 0.04, 18.1, 5.63, 5.73, 7.93, level, { lamp: true, main: true });
  dome(out, 24.31, 0.06, 16.38, 3.41, 5.03, 4.24, level, { lamp: level > 0, main: level > 1 });
  for (const z of [-10.65, 10.65])
    dome(out, 10.15, z, 18.01, 4.39, 3.38, 2.93, level, { lamp: level > 0 });
  for (const [i, x] of site.parts.naveBayCenters.entries()) {
    if (i === 6 || i === 8) continue;
    if (level === 0 && i % 2 > 0) continue;
    dome(out, x, 0, i === 5 ? 18.03 : 14.58, 3.46, 5.65, i === 5 ? 2.41 : 1.49, level, {
      lamp: level > 1 && i === 3,
    });
  }
  if (level === 0) return;
  for (const [j, z] of site.parts.aisleRows.entries()) {
    for (const [i, x] of site.parts.aisleBayCenters.entries()) {
      const showLamp = (j + i) % 2 === 0 && (level >= 2 || j === 0 || j === 3);
      dome(out, x, z, 11.48, 3.54, Math.abs(z) > 10 ? 4.42 : 3.15, 1.55 + 0.25 * (i % 2), level, {
        lamp: showLamp,
      });
    }
  }
}

function eastCourt(out, level) {
  const { cloister, cloisterOpening, sideChapel, eastNorthAnnex } = site.parts;
  const [x0, x1, z0, z1] = cloister;
  const [a, b, c, d] = cloisterOpening;
  // Four galleried sides leave the center open to daylight.
  const galleries = [
    [x0, a, z0, z1],
    [b, x1, z0, z1],
    [a, b, z0, c],
    [a, b, d, z1],
  ];
  rectangle(out, 'stone', cloister, -0.48, 0.24, plinth);
  for (const [i, g] of galleries.entries()) {
    const [lo, hi, near, far] = g;
    rectangle(out, 'wall', g, 4.08, 4.37, white);
    const exterior =
      i === 0
        ? frame([lo, near], [lo, far])
        : i === 1
          ? frame([hi, far], [hi, near])
          : i === 2
            ? frame([hi, near], [lo, near])
            : frame([lo, far], [hi, far]);
    const n = exterior.length / 2;
    wall(
      out,
      exterior,
      0.24,
      5.56,
      i === 1 && level > 0 ? [span(n, 0.25, 2.34, 3.16, 'wood', 'segment')] : [],
      level,
    );
    const inside =
      i === 0
        ? frame([hi, far], [hi, near])
        : i === 1
          ? frame([lo, near], [lo, far])
          : i === 2
            ? frame([lo, far], [hi, far])
            : frame([hi, near], [lo, near]);
    const count = level === 0 ? 1 : Math.round(inside.length / (level === 1 ? 2.96 : 2.17));
    for (let j = 0; j <= count; j++) {
      const u = (j * inside.length) / count,
        left = Math.max(0, u - 0.12),
        right = Math.min(inside.length, u + 0.12);
      fbox(out, 'wood', inside, left, right, 0.24, 4.21, -0.22, 0.04, cedar);
    }
    if (i < 2) {
      const x = i === 0 ? lo : hi,
        inlet = i === 0 ? hi : lo;
      const P = [
        [x, 5.56, near],
        [inlet, 4.39, near],
        [inlet, 4.39, far],
        [x, 5.56, far],
      ];
      const points = P.map((q) => xyz(...q));
      fan(out, 'tile', i === 0 ? points.toReversed() : points, terracotta);
    } else {
      const z = i === 2 ? near : far,
        inlet = i === 2 ? far : near;
      const points = [
        [lo, 5.47, z],
        [hi, 5.47, z],
        [hi, 4.37, inlet],
        [lo, 4.37, inlet],
      ].map((q) => xyz(...q));
      fan(out, 'tile', i === 2 ? points.toReversed() : points, terracotta);
    }
  }
  for (const [i, box] of [sideChapel, eastNorthAnnex].entries()) {
    const [x0, x1, z0, z1] = box,
      h = i === 0 ? 10.43 : 7.18;
    const r = ring(...box);
    for (const [j, f] of facades(r).entries()) {
      const u = f.length * 0.55;
      const gate = i === 0 && j === 1;
      const windows =
        level === 0
          ? []
          : [gate ? span(u, 0.07, 2.58, 4.32, 'wood', 'round') : span(u, 3.43, 1.27, 2.87)];
      wall(out, f, 0, h, windows, level);
      trim(out, f, h - 0.28, level);
      if (gate) {
        const ornate = level > 0;
        pediment(out, f, u, h + 0.09, f.length * 0.86, 1.91, true, level, 0.21);
        if (ornate) {
          for (const sign of [-1, 1])
            pilaster(out, f, u + sign * 2.22, 0.08, h - 0.26, 0.42, 0.35, level);
          pediment(out, f, u, 5.02, 3.52, 0.84, false, level, 0.25);
        }
      }
      if (level > 0) rail(out, f, h + 0.04, f.length, level);
    }
    fan(
      out,
      'roof',
      r.map(([x, z]) => xyz(x, h, z)),
      roof,
    );
    if (i === 0)
      dome(out, (x0 + x1) / 2, (z0 + z1) / 2, h, 4.71, 4.62, 4.33, level, { lamp: level > 0 });
    else dome(out, (x0 + x1) / 2, (z0 + z1) / 2, h, 4.97, 5.22, 1.81, level);
  }
}

function build(out, level) {
  platform(out, level);
  mainFacade(out, level);
  belfries(out, level);
  basilicaSides(out, level);
  naveVaults(out, level);
  eastCourt(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
