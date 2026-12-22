import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { outline, east, south, approachGrade, datum, stairFeet } = JSON.parse(
  readFileSync(new URL('../palace-layout.json', import.meta.url)),
);
const { geometry, paletteSrgb } = JSON.parse(
  readFileSync(new URL('../architecture-controls.json', import.meta.url)),
);
const palette = Object.fromEntries(
  Object.entries(paletteSrgb).map(([key, hex]) => [key, rgb(hex.slice(1))]),
);
const {
  primaryYellowPlaster: yellow,
  ochrePilasters: ochre,
  paleStoneCornice: stone,
  agedRedBrownRoof: roofTint,
  darkGlazing: glass,
} = palette;
const plinth = rgb('b9ae95'),
  bronze = rgb('594c30'),
  sash = rgb('e6d5a9'),
  slate = rgb('675d5b');
const ref = 'palette:#ffffff';
const { upperEave: eave, mainRidge, centreAxisX: axis } = geometry;
export const surfaces = {
  body: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  base: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.91 },
  glazing: { slot: 'window', graph: 'window_punched', roughness: 0.46 },
  metal: { slot: 'door', graph: 'metal_painted', roughness: 0.67, metallic: 0.18 },
};

const lerp = (a, b, t) => a + (b - a) * t;
const rotate = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
function frame(out) {
  const wrap = (m) => (slot, material, points, normal, uv, color) =>
    out[m](slot, material, points.map(rotate), rotate(normal), uv, color);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const body = [...outline.slice(0, 10), ...outline.slice(59, -1)];
const triangles = earcut(body.flat());
const terrain = (x, z) => {
  const a = x < 0 ? approachGrade[3] : approachGrade[4],
    b = z < 0 ? approachGrade[0] : approachGrade[2];
  return (
    (a.height - datum) * Math.abs(x / a.point[0]) + (b.height - datum) * Math.abs(z / b.point[1])
  );
};

function face(out, slot, points, tint) {
  const fn = points.length === 3 ? 'addTriangle' : 'addQuad';
  out[fn](slot, ref, points, normalFor(...points), [], tint);
}
function up(out, slot, points, color) {
  if (normalFor(...points)[1] < 0) points.reverse();
  face(out, slot, points, color);
}
function archPanel(out, slot, point, left, right, base, shoulder, segments, reversed, tint) {
  const radius = (right - left) / 2,
    center = (left + right) / 2;
  const top = Array.from({ length: segments + 1 }, (_, i) => {
    const a = (Math.PI * i) / segments;
    return point(center + radius * Math.cos(a), shoulder + radius * Math.sin(a));
  });
  const shape = [point(left, base), point(right, base), ...top];
  if (reversed) shape.reverse();
  out.addConvexPolygon(slot, ref, shape, normalFor(...shape), () => [0, 0], tint);
}
function floorPlate(out) {
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles
      .slice(i, i + 3)
      .map((index) => [body[index][0], eave - 0.03, body[index][1]]);
    up(out, 'roof', points, roofTint);
  }
}
function hip(out, x0, x1, z0, z1, y, ridge, inset, tint = roofTint) {
  const base = [
    [x0, y, z0],
    [x1, y, z0],
    [x1, y, z1],
    [x0, y, z1],
  ];
  const dx = Math.min(inset, (x1 - x0) * 0.38),
    dz = Math.min(inset, (z1 - z0) * 0.475);
  const crown = [
    [x0 + dx, ridge, z0 + dz],
    [x1 - dx, ridge, z0 + dz],
    [x1 - dx, ridge, z1 - dz],
    [x0 + dx, ridge, z1 - dz],
  ];
  for (let i = 0; i < 4; i++)
    up(out, 'roof', [base[i], base[(i + 1) % 4], crown[(i + 1) % 4], crown[i]], tint);
  up(out, 'roof', crown, tint);
}

function facade(out, a, b, tier) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 0.014) return;
  const dx = (b[0] - a[0]) / length,
    dz = (b[1] - a[1]) / length;
  const n = [dz, 0, -dx];
  const at = (u, y, d = 0) => [a[0] + u * dx + d * dz, y, a[1] + u * dz - d * dx];
  const start = terrain(a[0], a[1]),
    end = terrain(b[0], b[1]);
  const fixed = (u0, u1, lo, hi, d, slot, color) => {
    out.addQuad(
      slot,
      ref,
      [at(u0, lo, d), at(u0, hi, d), at(u1, hi, d), at(u1, lo, d)],
      n,
      [],
      color,
    );
  };
  const bar = (u0, u1, lo, hi, depth, slot, color) => {
    fixed(u0, u1, lo, hi, depth, slot, color);
    if (tier === 3) {
      up(out, slot, [at(u0, hi, 0), at(u0, hi, depth), at(u1, hi, depth), at(u1, hi, 0)], color);
      face(out, slot, [at(u0, lo, 0), at(u0, lo, depth), at(u0, hi, depth), at(u0, hi, 0)], color);
      face(out, slot, [at(u1, lo, depth), at(u1, lo, 0), at(u1, hi, 0), at(u1, hi, depth)], color);
    }
  };
  out.addQuad(
    'base',
    ref,
    [at(0, start - 1.39), at(0, 1.12), at(length, 1.12), at(length, end - 1.39)],
    n,
    [],
    plinth,
  );
  fixed(0, length, 1.107, eave, 0, 'body', yellow);
  bar(0, length, eave - 0.47, eave + 0.095, 0.23, 'stone', stone);
  if (length > 6 && tier !== 1) {
    bar(0, length, eave + 0.94, eave + 1.1, 0.27, 'stone', stone);
    if (tier >= 2) {
      const posts = Math.max(1, Math.round(length / (tier === 3 ? 0.62 : 2.15)));
      for (let i = 0; i < posts; i++) {
        const u = (length * (i + 0.55)) / posts,
          w = i % 4 === 0 ? 0.12 : 0.056;
        fixed(u - w, u + w, eave + 0.09, eave + 1.11, 0.19, 'stone', stone);
      }
    }
  }
  for (const [y, w, d] of [
    [1.08, 0.23, 0.18],
    [5.3, 0.24, 0.14],
    [11.18, 0.18, 0.12],
    [18.07, 0.22, 0.15],
  ])
    if (tier || y === 5.3) bar(0, length, y, y + w, d, 'stone', stone);
  if (length < 2.1) return;
  const bays = Math.max(
    1,
    Math.round(length / (tier === 0 ? 8.4 : tier === 1 ? 4.5 : geometry.typicalBaySpacing)),
  );
  const width = length / bays;
  for (let i = 0; i < bays; i++) {
    const c = width * (i + 0.5),
      w = Math.min(1.15, width * 0.34);
    if (tier >= 2 || (tier === 1 && i % 3 === 0)) {
      const pier = i * width + 0.095;
      bar(pier, pier + Math.min(0.53, width * 0.21), 5.58, 18.03, 0.09, 'body', ochre);
      if (tier >= 2) {
        bar(pier - 0.11, pier + 0.55, 17.82, 18.04, 0.21, 'stone', stone);
        bar(pier - 0.065, pier + 0.5, 5.64, 5.88, 0.185, 'stone', stone);
      }
    }
    const heights =
      tier === 0
        ? [[6.39, 9.88]]
        : tier === 1
          ? [
              [2.0, 4.38],
              [6.32, 9.68],
              [12.2, 14.83],
            ]
          : [
              [2.0, 4.38],
              [6.32, 9.68],
              [12.2, 14.83],
              [16.08, 17.46],
            ];
    for (const [y0, y1] of heights) {
      const half = y0 > 15 ? w * 0.61 : w * 0.83;
      if (tier) {
        if (tier >= 2 || y0 === 6.32)
          bar(c - half - 0.16, c + half + 0.16, y0 - 0.17, y1 + 0.17, 0.043, 'stone', stone);
        if (tier >= 2) {
          bar(c - half - 0.28, c + half + 0.28, y0 - 0.24, y0 - 0.06, 0.17, 'stone', stone);
          bar(c - half - 0.075, c + half + 0.075, y1 + 0.16, y1 + 0.34, 0.11, 'stone', sash);
        }
      }
      const courtArch =
        tier >= 2 && n[2] < -0.88 && y0 === 6.32 && Math.abs(a[0]) < 54 && Math.abs(b[0]) < 54;
      if (courtArch)
        archPanel(
          out,
          'glazing',
          (u, y) => at(u, y, 0.084),
          c - half,
          c + half,
          y0,
          y1 - half,
          6,
          true,
          glass,
        );
      else fixed(c - half, c + half, y0, y1, 0.068, 'glazing', glass);
      if (tier >= 2) {
        fixed(c - 0.034, c + 0.034, y0, y1, 0.091, 'stone', sash);
        fixed(
          c - half,
          c + half,
          y0 + (y1 - y0) * 0.53,
          y0 + (y1 - y0) * 0.53 + 0.06,
          0.091,
          'stone',
          sash,
        );
      }
    }
  }
}

function staircase(out, left, tier) {
  const center = [
    [-11.76, -9.4],
    [-12.21, -7.7],
    [-13.64, -6.15],
    [-15.24, -4.65],
    [-16.13, -3.1],
    [-16.07, -1.77],
    [-14.15, -0.73],
    [-10.1, 0.04],
  ];
  const path = left ? center : center.map(([x, z]) => [axis * 2 - x, z]);
  const lengths = [0];
  for (let i = 1; i < path.length; i++)
    lengths.push(
      lengths[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
    );
  const normals = path.slice(1).map(([x, z], i) => {
    const length = lengths[i + 1] - lengths[i];
    return [(path[i][1] - z) / length, (x - path[i][0]) / length];
  });
  const offsets = path.map((_, i) => {
    const a = normals[Math.max(0, i - 1)],
      b = normals[Math.min(normals.length - 1, i)];
    const scale = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / scale, (a[1] + b[1]) / scale];
  });
  const span = lengths.at(-1),
    steps = [6, 11, 26, 26][tier];
  const top = 4.27;
  function station(t, s) {
    const d = t * span,
      j = Math.max(0, Math.min(path.length - 2, lengths.findIndex((value) => value >= d) - 1));
    const a = path[j],
      b = path[j + 1],
      len = lengths[j + 1] - lengths[j],
      fraction = (d - lengths[j]) / len;
    const x = lerp(a[0], b[0], fraction) + s * lerp(offsets[j][0], offsets[j + 1][0], fraction);
    const z = lerp(a[1], b[1], fraction) + s * lerp(offsets[j][1], offsets[j + 1][1], fraction);
    return [x, lerp(stairFeet[left ? 0 : 1].height - datum, top, t), z];
  }
  const riser = (p, q, lower, upper) =>
    face(
      out,
      'base',
      [
        [p[0], lower, p[2]],
        [q[0], lower, q[2]],
        [q[0], upper, q[2]],
        [p[0], upper, p[2]],
      ],
      plinth,
    );
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps,
      t1 = (i + 1) / steps;
    const a = station(t0, -1.33),
      b = station(t0, 1.33),
      c = station(t1, 1.33),
      d = station(t1, -1.33);
    const down = a[1],
      y = c[1];
    a[1] = y;
    b[1] = y;
    d[1] = y;
    up(out, 'base', [a, b, c], stone);
    up(out, 'base', [a, c, d], stone);
    riser(a, b, down, y);
    riser(d, a, Math.min(down - 0.3, terrain(a[0], a[2]) - 0.41, terrain(d[0], d[2]) - 0.41), y);
    riser(b, c, Math.min(down - 0.3, terrain(c[0], c[2]) - 0.41, terrain(b[0], b[2]) - 0.41), y);
  }
  if (!tier) return;
  for (const side of [-1, 1]) {
    const n = tier < 2 ? 6 : 15;
    const rail = Array.from({ length: n + 1 }, (_, i) => station(i / n, side * 1.3));
    for (let i = 0; i < n; i++) {
      const a = rail[i],
        b = rail[i + 1];
      beam(out, 'stone', [a[0], a[1] + 0.94, a[2]], [b[0], b[1] + 0.94, b[2]], 0.22, 0.19, stone);
      const size = i % 5 === 0 ? 0.16 : 0.084;
      box(
        out,
        'stone',
        [a[0] - size, a[1], a[2] - size],
        [a[0] + size, a[1] + 0.94, a[2] + size],
        stone,
      );
      if (tier === 3 && i % 5 !== 0)
        box(
          out,
          'stone',
          [a[0] - 0.112, a[1] + 0.25, a[2] - 0.112],
          [a[0] + 0.112, a[1] + 0.6, a[2] + 0.112],
          stone,
        );
    }
  }
}

function attic(out, tier) {
  const x0 = -8.28,
    x1 = 9.81,
    z0 = 4.42,
    z1 = 22.34;
  box(out, 'body', [x0, 22.18, z0], [x1, 27.3, z1], yellow);
  if (tier)
    for (const z of [z0, z1]) {
      const sign = z === z0 ? -1 : 1;
      for (let i = 0; i < 7; i++) {
        const x = lerp(x0, x1, (i + 0.5) / 7);
        box(
          out,
          'stone',
          [x - 0.72, 23.27, Math.min(z, z + sign * 0.1)],
          [x + 0.72, 26.24, Math.max(z, z + sign * 0.1)],
          stone,
        );
        box(
          out,
          'glazing',
          [x - 0.52, 23.47, Math.min(z + sign * 0.11, z + sign * 0.13)],
          [x + 0.52, 26.08, Math.max(z + sign * 0.11, z + sign * 0.13)],
          glass,
        );
      }
    }
  box(out, 'stone', [x0 - 0.18, 27.18, z0 - 0.16], [x1 + 0.18, 27.75, z1 + 0.16], stone);
  hip(out, x0 + 0.12, x1 - 0.12, z0 + 0.12, z1 - 0.12, 27.73, 28.61, 2, roofTint);
  if (tier) {
    for (const z of [z0 - 0.13, z1 + 0.13])
      for (let i = 0; i < 9; i++) {
        const x = lerp(x0, x1, i / 8);
        box(out, 'stone', [x - 0.13, 27.72, z - 0.14], [x + 0.13, 28.41, z + 0.14], stone);
      }
    for (const sign of [-1, 1]) {
      const z = sign < 0 ? z0 - 0.18 : z1 + 0.18;
      const step = 16,
        center = [axis, 26.38, z];
      const p = Array.from({ length: step }, (_, i) => {
        const a = ((Math.PI * 2 * i) / step) * sign;
        return [center[0] + 0.58 * Math.cos(a), center[1] + 0.61 * Math.sin(a), z];
      });
      out.addConvexPolygon('metal', ref, p, normalFor(...p), () => [0, 0], bronze);
    }
  }
}

function ceremonialFront(out, tier, north) {
  const z = north ? 1.645 : 24.65,
    n = north ? -1 : 1;
  const [a, b] = north ? [-10.14, 11.65] : [-13.26, 14.97];
  const x = (q) => lerp(a, b, q);
  const panel = (u0, u1, y0, y1, offset, slot, color) => {
    const p = [
      [u0, y0, z + n * offset],
      [u1, y0, z + n * offset],
      [u1, y1, z + n * offset],
      [u0, y1, z + n * offset],
    ];
    face(out, slot, n > 0 ? p : p.reverse(), color);
  };
  panel(a, b, eave - 0.05, 23.12, 0.035, 'body', yellow);
  panel(a - 0.12, b + 0.12, 22.43, 23.12, 0.2, 'stone', stone);
  const count = north ? 7 : 9;
  const bay = (b - a) / count;
  for (let i = 0; i < count; i++) {
    const mid = x((i + 0.5) / count),
      edge = x(i / count);
    panel(mid - bay * 0.23, mid + bay * 0.23, 19.45, 21.98, 0.095, 'glazing', glass);
    if (!tier) continue;
    panel(edge - 0.16, edge + 0.16, 19.1, 22.49, 0.15, 'stone', stone);
    panel(mid - bay * 0.31, mid + bay * 0.31, 19.2, 19.46, 0.19, 'stone', stone);
    if (i % 2 === 0 || tier >= 2) {
      const base = north ? 5.65 : 4.32,
        shoulder = base + 2.86,
        r = bay * 0.28;
      const points = [
        [mid - r, base, z + n * 0.225],
        [mid + r, base, z + n * 0.225],
        ...Array.from({ length: 7 }, (_, j) => [
          mid + r * Math.cos((Math.PI * j) / 6),
          shoulder + r * Math.sin((Math.PI * j) / 6),
          z + n * 0.225,
        ]),
      ];
      if (n < 0) points.reverse();
      out.addConvexPolygon(
        'glazing',
        ref,
        points,
        normalFor(...points),
        (p) => [p[0], p[1]],
        glass,
      );
      panel(mid - r - 0.15, mid - r - 0.014, base, shoulder, 0.29, 'stone', stone);
      panel(mid + r + 0.014, mid + r + 0.15, base, shoulder, 0.29, 'stone', stone);
    }
  }
}

function courtPlatform(out, tier) {
  const z = -1.62,
    top = 4.27,
    x0 = -10.08,
    x1 = 11.6;
  box(out, 'base', [x0, top - 0.33, z], [x1, top, 1.65], stone);
  const bays = 5,
    width = (x1 - x0) / bays;
  for (let i = 0; i < bays; i++) {
    const left = x0 + i * width,
      right = left + width,
      centre = (left + right) / 2;
    const reach = (width - 0.82) / 2,
      spring = 2.41,
      innerRadius = 0.77,
      bottom = terrain(centre, z) - 0.24;
    const piers = [left + 0.1, right - 0.1];
    for (const x of piers) {
      box(out, 'stone', [x - 0.28, bottom, z - 0.07], [x + 0.28, top - 0.26, z + 0.57], stone);
      if (tier >= 2)
        box(out, 'base', [x - 0.35, bottom, z - 0.11], [x + 0.35, bottom + 0.4, z + 0.62], plinth);
    }
    const pieces = tier >= 2 ? 9 : 5;
    for (let j = 0; j < pieces; j++) {
      const a = (Math.PI * j) / pieces,
        b = (Math.PI * (j + 1)) / pieces;
      const angle = (t) => [centre + reach * Math.cos(t), spring + innerRadius * Math.sin(t)];
      const [ax, ay] = angle(a),
        [bx, by] = angle(b);
      const topY = top - 0.28;
      face(
        out,
        'stone',
        [
          [bx, by, z],
          [bx, topY, z],
          [ax, topY, z],
          [ax, ay, z],
        ],
        stone,
      );
      face(
        out,
        'base',
        [
          [ax, ay, z],
          [bx, by, z],
          [bx, by, z + 0.48],
          [ax, ay, z + 0.48],
        ],
        plinth,
      );
    }
    if (tier >= 2)
      archPanel(
        out,
        'glazing',
        (x, y) => [x, y, 1.59],
        centre - reach,
        centre + reach,
        0,
        spring,
        7,
        true,
        glass,
      );
  }
  const count = tier < 2 ? 7 : 32;
  box(out, 'stone', [x0, top + 0.91, z - 0.075], [x1, top + 1.09, z + 0.18], stone);
  for (let j = 0; j <= count; j++) {
    const x = lerp(x0, x1, j / count),
      w = j % 8 === 0 ? 0.125 : 0.07;
    box(out, 'stone', [x - w, top, z - 0.02], [x + w, top + 0.96, z + 0.115], stone);
  }
}

function build(target, tier) {
  const out = frame(target);
  floorPlate(out);
  for (let i = 0; i < body.length; i++) facade(out, body[i], body[(i + 1) % body.length], tier);
  hip(out, -88.85, -51.0, -33.8, 18.75, eave, mainRidge, 6.6);
  hip(out, 51.92, 90.12, -33.74, 18.82, eave, mainRidge, 6.7);
  hip(out, -50.52, -34.08, -11.84, 19.05, eave, 23.8, 5.2);
  hip(out, 36.06, 51.71, -11.22, 19.63, eave, 23.8, 5.2);
  hip(out, -33.68, 35.51, 1.84, 20.39, eave, 24.21, 5.9);
  hip(out, -85.79, -48.31, 9.79, 25.13, eave, 23.91, 5.18);
  hip(out, 48.87, 85.37, 7.0, 23.37, eave, 23.91, 5.3);
  hip(out, -17.45, 19.07, 12.98, 23.9, eave, 24.19, 4.5);
  attic(out, tier);
  ceremonialFront(out, tier, true);
  ceremonialFront(out, tier, false);
  if (tier) courtPlatform(out, tier);
  else box(out, 'base', [-10.07, 3.95, -1.62], [11.62, 4.27, 1.65], stone);
  staircase(out, true, tier);
  staircase(out, false, tier);
  for (let i = 0; i < [4, 7, 16, 17][tier]; i++) {
    const f = i / ([4, 7, 16, 17][tier] - 1);
    box(
      out,
      'base',
      [lerp(-23, -13.3, f), terrain(0, 30) - 0.32, lerp(29.68, 24.62, f)],
      [lerp(24.36, 14.98, f), lerp(0.67, 3.97, f), 24.97 + 5.35 * (1 - f)],
      i % 3 === 0 ? stone : plinth,
    );
  }
  for (const [x0, x1] of [
    [-23.07, -18.83],
    [20.63, 24.53],
  ]) {
    const z = 32.46,
      y = terrain((x0 + x1) / 2, z);
    box(out, 'base', [x0, y - 0.33, 28.55], [x1, y + 1.05, z], plinth);
    box(out, 'stone', [x0 - 0.06, y + 0.95, 28.49], [x1 + 0.06, y + 1.17, z + 0.06], stone);
  }
  if (tier) {
    const stacks =
      tier === 1
        ? [-76, -60, -12, 45, 70]
        : [-76, -68, -60, -45, -32, -23, -12, 13, 24, 33, 45, 61, 70, 78];
    for (const x of stacks) {
      const z = x < -53 || x > 53 ? -8 : 10;
      const y = x < -53 || x > 53 ? mainRidge : 24.12;
      box(out, 'body', [x - 0.37, y - 0.41, z - 0.3], [x + 0.37, y + 0.88, z + 0.3], ochre);
      box(out, 'stone', [x - 0.47, y + 0.82, z - 0.41], [x + 0.47, y + 1.06, z + 0.41], slate);
    }
  }
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
