import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.87 },
  stoneShade: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.77, metallic: 0.23 },
  glaze: { slot: 'window', graph: 'window_grid', roughness: 0.41, metallic: 0.14 },
  grille: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
};
const color = Object.fromEntries(
  Object.entries({
    ashlar: 'bba78a',
    warm: 'cbb795',
    trim: 'd2c2a6',
    weathered: 'a69b87',
    reveal: 'aa967c',
    glaze: '596269',
    roof: '777b78',
    grille: '53534c',
    oak: '563f30',
    shades: 'a79680',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const bearing = (82.445 * Math.PI) / 180;
const sine = Math.sin(bearing),
  cosine = Math.cos(bearing);
const rotate = ([u, y, v]) => [u * sine + v * cosine, y, v * sine - u * cosine];

function orient(out) {
  return {
    addQuad(slot, ref, points, n, uv, paint) {
      out.addQuad(slot, ref, points.map(rotate), rotate(n), uv, paint);
    },
    addTriangle(slot, ref, points, n, uv, paint) {
      out.addTriangle(slot, ref, points.map(rotate), rotate(n), uv, paint);
    },
    addConvexPolygon(slot, ref, points, n, uv, paint) {
      out.addConvexPolygon(slot, ref, points.map(rotate), rotate(n), uv, paint);
    },
  };
}
function block(out, slot, [x, y, z], [width, height, depth], paint) {
  box(
    out,
    slot,
    [x - width / 2, y, z - depth / 2],
    [x + width / 2, y + height, z + depth / 2],
    paint,
  );
}
const axis = (coordinate, side, northSouth) => ({
  at: (t, y, d = 0) => (northSouth ? [t, y, coordinate + side * d] : [coordinate + side * d, y, t]),
  n: northSouth ? [0, 0, side] : [side, 0, 0],
});
const L = (a, b, t) => a + (b - a) * t;
function face(out, slot, points, paint, facing) {
  const n = normalFor(...points);
  if (Math.hypot(...n) < 0.7) return;
  if (facing && n.reduce((sum, v, i) => sum + v * facing[i], 0) < 0) points.reverse();
  out.addTriangle(slot, '', points, normalFor(...points), null, paint);
}
function q(out, slot, points, paint, n) {
  face(out, slot, [points[0], points[1], points[2]], paint, n);
  face(out, slot, [points[0], points[2], points[3]], paint, n);
}
function panel(out, f, left, bottom, right, top, slot = 'ashlar', paint = color.ashlar, d = 0) {
  if (right - left < 0.015 || top - bottom < 0.015) return;
  const { at, n } = f;
  q(
    out,
    slot,
    [at(left, bottom, d), at(right, bottom, d), at(right, top, d), at(left, top, d)],
    paint,
    n,
  );
}

function opening(out, f, from, to, base, roof, c, width, sill, spring, tip, tier, mode = 'glass') {
  const a = c - width / 2,
    b = c + width / 2;
  panel(out, f, from, base, a, roof);
  panel(out, f, b, base, to, roof);
  panel(out, f, a, base, b, sill);
  const slot = mode === 'door' ? 'oak' : mode === 'vent' ? 'grille' : 'glaze';
  const paint = mode === 'door' ? color.oak : mode === 'vent' ? color.grille : color.glaze;
  const depth = -0.19;
  panel(out, f, a, sill, b, spring, slot, paint, depth);
  const cuts = [4, 4, 6, 16][tier];
  const arch = (t) => {
    const inside = 1 - Math.abs((t - c) / (width / 2));
    return inside < 1e-7 ? spring : spring + (tip - spring) * Math.pow(inside, 0.57);
  };
  const { at, n } = f;
  q(
    out,
    'stoneShade',
    [at(a, sill), at(a, sill, depth), at(b, sill, depth), at(b, sill)],
    color.reveal,
    [0, 1, 0],
  );
  for (const end of [a, b]) {
    q(
      out,
      'stoneShade',
      [at(end, sill), at(end, spring), at(end, spring, depth), at(end, sill, depth)],
      color.reveal,
    );
    if (tier === 3)
      beam(out, 'trim', at(end, sill, 0.03), at(end, spring, 0.03), 0.16, 0.17, color.trim);
    else if (tier === 2)
      panel(out, f, end - 0.065, sill, end + 0.065, spring, 'trim', color.trim, 0.027);
  }
  for (let i = 0; i < cuts; i++) {
    const u = L(a, b, i / cuts),
      v = L(a, b, (i + 1) / cuts),
      h = arch(u),
      j = arch(v);
    q(out, 'ashlar', [at(u, h), at(v, j), at(v, roof), at(u, roof)], color.ashlar, n);
    q(
      out,
      slot,
      [at(u, spring, depth), at(v, spring, depth), at(v, j, depth), at(u, h, depth)],
      paint,
      n,
    );
    if (tier >= 2) {
      q(out, 'stoneShade', [at(u, h), at(u, h, depth), at(v, j, depth), at(v, j)], color.reveal);
      if (tier === 3) beam(out, 'trim', at(u, h, 0.03), at(v, j, 0.03), 0.19, 0.17, color.trim);
      else
        q(
          out,
          'trim',
          [at(u, h, 0.036), at(v, j, 0.036), at(v, j + 0.14, 0.036), at(u, h + 0.14, 0.036)],
          color.trim,
          n,
        );
    }
  }
  if (tier < 2) return;
  const count = mode === 'glass' ? (tier === 3 ? Math.max(3, Math.floor(width / 0.9)) : 3) : 1;
  for (let i = 1; i <= count; i++) {
    const t = L(a, b, i / (count + 1));
    const jamb = mode === 'door' ? 'oak' : 'trim',
      tint = mode === 'door' ? color.oak : color.trim;
    if (tier === 3)
      beam(
        out,
        jamb,
        at(t, sill, depth + 0.08),
        at(t, arch(t) - 0.03, depth + 0.08),
        0.099,
        0.1,
        tint,
      );
    else panel(out, f, t - 0.05, sill, t + 0.05, arch(t) - 0.03, jamb, tint, depth + 0.08);
  }
  if (mode === 'glass' && tier > 1) {
    for (const y of [L(sill, spring, 0.45), L(sill, spring, 0.81), spring + 0.04]) {
      if (tier === 3)
        beam(
          out,
          'trim',
          at(a + 0.08, y, depth + 0.09),
          at(b - 0.08, y, depth + 0.09),
          0.085,
          0.083,
          color.trim,
        );
      else panel(out, f, a + 0.08, y - 0.045, b - 0.08, y + 0.045, 'trim', color.trim, depth + 0.1);
    }
    if (tier === 2) return;
    for (let i = 1; i < count; i++) {
      const left = L(a, b, (i + 0.12) / (count + 1)),
        right = L(a, b, (i + 0.9) / (count + 1));
      const middle = (left + right) / 2,
        upper = Math.min(arch(left), arch(right)) - 0.15;
      beam(
        out,
        'trim',
        at(left, spring - 0.04, depth + 0.1),
        at(middle, upper, depth + 0.1),
        0.09,
        0.09,
        color.trim,
      );
      beam(
        out,
        'trim',
        at(middle, upper, depth + 0.1),
        at(right, spring - 0.04, depth + 0.1),
        0.09,
        0.09,
        color.trim,
      );
    }
  }
  if (mode === 'vent' && tier === 3) {
    for (let j = 1; j < 8; j++) {
      const y = L(sill, spring, j / 8);
      beam(
        out,
        'grille',
        at(a + 0.05, y, -0.042),
        at(b - 0.05, y, -0.042),
        0.13,
        0.15,
        color.grille,
      );
    }
  }
}

function series(out, f, a, b, y0, y1, count, sill, spring, tip, fill, detail) {
  for (let i = 0; i < count; i++) {
    const l = L(a, b, i / count),
      r = L(a, b, (i + 1) / count);
    opening(out, f, l, r, y0, y1, (l + r) / 2, (r - l) * fill, sill, spring, tip, detail);
  }
}

function gable(out, x0, x1, z0, z1, y, rise) {
  const middle = (z0 + z1) / 2;
  q(
    out,
    'roof',
    [
      [x0, y, z0],
      [x0, y + rise, middle],
      [x1, y + rise, middle],
      [x1, y, z0],
    ],
    color.roof,
    [0, 1, 0],
  );
  q(
    out,
    'roof',
    [
      [x0, y + rise, middle],
      [x0, y, z1],
      [x1, y, z1],
      [x1, y + rise, middle],
    ],
    color.roof,
    [0, 1, 0],
  );
  face(
    out,
    'ashlar',
    [
      [x0, y, z0],
      [x0, y + rise, middle],
      [x0, y, z1],
    ],
    color.ashlar,
    [-1, 0, 0],
  );
  face(
    out,
    'ashlar',
    [
      [x1, y, z0],
      [x1, y, z1],
      [x1, y + rise, middle],
    ],
    color.ashlar,
    [1, 0, 0],
  );
}
function coping(out, a, b, wide, detail) {
  beam(out, 'trim', a, b, wide, 0.26, color.warm);
  if (detail < 2) return;
  const span = Math.hypot(...b.map((v, i) => v - a[i]));
  const bays = Math.max(2, Math.floor(span / (detail > 2 ? 1.05 : 2.1)));
  for (let i = 0; i <= bays; i++) {
    const point = a.map((v, j) => L(v, b[j], i / bays));
    const height = i % 4 === 0 ? 1.05 : 0.65;
    block(out, 'trim', point, [0.22, height, 0.22], color.trim);
    if (detail > 2 && i < bays) {
      const next = a.map((v, j) => L(v, b[j], (i + 1) / bays));
      beam(
        out,
        'trim',
        [point[0], point[1] + 0.65, point[2]],
        [next[0], next[1] + 0.65, next[2]],
        0.19,
        0.18,
        color.trim,
      );
    }
  }
}
function towerPinnacle(out, x, z, y, width, rise, tier) {
  const sides = [4, 4, 6, 8][tier];
  const ring = (h, r) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (-(i + 0.5) * 2 * Math.PI) / sides;
      return [x + r * Math.cos(a), y + h, z + r * Math.sin(a)];
    });
  loft(
    out,
    'trim',
    [
      ring(0, width),
      ring(rise * 0.42, width * 0.95),
      ring(rise * 0.49, width * 1.04),
      ring(rise * 0.98, width * 0.07),
    ],
    color.trim,
  );
  if (tier === 3) {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const xx = x + Math.sin(a) * width * 0.69,
        zz = z + Math.cos(a) * width * 0.69;
      beam(
        out,
        'trim',
        [xx, y + rise * 0.46, zz],
        [x, y + rise * 1.01, z],
        0.155,
        0.165,
        color.warm,
      );
    }
  }
}

function nave(out, a, b, count, tier) {
  const sides = [
    { outer: a > 10 ? -15.22 : -14.62, upper: -7.8, side: -1 },
    { outer: a > 10 ? 12.46 : 13.86, upper: 7.78, side: 1 },
  ];
  for (const { outer, upper, side } of sides) {
    const lowerStart = side > 0 && a < 0 ? -27.93 : a;
    if (lowerStart !== a) {
      const short = 11.1;
      series(
        out,
        axis(short, side, true),
        a,
        lowerStart,
        -0.61,
        14.17,
        1,
        4.1,
        9.19,
        12.29,
        0.72,
        tier,
      );
      panel(out, axis(lowerStart, -1, false), short, -0.61, outer, 14.18);
      q(
        out,
        'roof',
        [
          [a, 14.19, short],
          [lowerStart, 14.19, short],
          [lowerStart, 15.77, upper],
          [a, 15.77, upper],
        ],
        color.roof,
        [0, 1, 0],
      );
    }
    series(
      out,
      axis(outer, side, true),
      lowerStart,
      b,
      -0.6,
      14.15,
      tier === 1 ? 3 : count - (lowerStart !== a ? 1 : 0),
      5,
      9.45,
      12.48,
      0.73,
      tier,
    );
    const f = axis(upper, side, true);
    series(out, f, a, b, 14, 27.3, tier === 1 ? 3 : count, 14.75, 21.65, 25.7, 0.76, tier);
    q(
      out,
      'roof',
      [
        [lowerStart, 14.19, outer],
        [b, 14.19, outer],
        [b, 15.77, upper],
        [lowerStart, 15.77, upper],
      ],
      color.roof,
      [0, 1, 0],
    );
    coping(out, [lowerStart, 14.3, outer], [b, 14.3, outer], 0.36, tier);
    coping(out, [a, 27.47, upper], [b, 27.47, upper], 0.39, tier);
    const starts = tier === 1 ? 3 : count;
    for (let i = 0; i <= starts; i++) {
      const x = L(lowerStart + 0.35, b - 0.38, i / starts);
      block(out, 'trim', [x, -0.61, outer - 0.43 * side], [0.85, 14.79, 1.19], color.trim);
      if (tier > 1) {
        const z0 = outer - 0.48 * side,
          z1 = upper + 0.07 * side;
        const curve = [
          [x, 14.2, z0],
          [x, 16.83, L(z0, z1, 0.14)],
          [x, 19.45, L(z0, z1, 0.44)],
          [x, 21.22, L(z0, z1, 0.72)],
          [x, 22.27, z1],
        ];
        beamPath(out, 'trim', curve, 0.62, 0.68, color.trim);
        towerPinnacle(out, x, outer - 0.43 * side, 14.07, 0.45, 3.06, tier);
        towerPinnacle(out, x, upper - 0.06 * side, 27.46, 0.27, 2.32, tier);
      } else
        beam(out, 'trim', [x, 14.2, outer - 0.46 * side], [x, 22.2, upper], 0.62, 0.6, color.trim);
    }
  }
  gable(out, a, b, -7.8, 7.78, 27.26, 2.15);
}

function westFront(out, tier) {
  const f = axis(-34.46, -1, false),
    { at } = f;
  opening(out, f, -7.4, 7.46, 4.55, 29.05, 0.06, 12.2, 6.47, 18.85, 25.28, tier);
  opening(out, f, -7.44, 7.47, -0.41, 4.62, 0.07, 4.05, 0.17, 2.65, 4.5, tier, 'door');
  for (const [a, b] of [
    [-14.81, -7.37],
    [7.35, 11.16],
  ]) {
    if (b - a > 3)
      opening(out, f, a, b, -0.54, 14.15, (a + b) / 2, (b - a) * 0.68, 2.9, 9.45, 12.4, tier);
    else panel(out, f, a, -0.6, b, 14.14);
    coping(out, at(a, 14.24), at(b, 14.24), 0.32, tier);
  }
  for (const side of [-1, 1]) {
    const z = side * 7.34;
    block(out, 'trim', [-33.75, -0.61, z], [1.42, 28.16, 1.5], color.warm);
    towerPinnacle(out, -33.36, z, 27.55, 1.08, 6.28, tier);
    if (tier > 1) {
      const a = side * 7.48,
        b = side * 5.88;
      for (const delta of [-0.28, 0.29])
        beam(
          out,
          'trim',
          at(a + delta, 7.2, 0.13),
          at(b + delta, 25.88, 0.18),
          0.15,
          0.2,
          color.warm,
        );
      for (let step = 0; step < 16; step++) {
        const r = (step + 0.26) / 16,
          z = L(a, b, r),
          y = L(7.2, 25.88, r);
        beam(out, 'trim', at(z - 0.28, y, 0.17), at(z + 0.29, y, 0.17), 0.13, 0.12, color.trim);
        if (tier === 3 && step % 2 === 1)
          block(out, 'trim', [-34.58, y + 0.08, z], [0.24, 0.57, 0.3], color.trim);
      }
    }
  }
  coping(out, at(-7.39, 29.16), at(7.35, 29.16), 0.59, tier);
  if (tier > 1) {
    beam(out, 'trim', at(-7.17, 26.58, 0.12), at(7.17, 26.58, 0.12), 0.22, 0.21, color.warm);
    for (let i = 0; i < 9; i++) {
      const c = L(-6.61, 6.61, i / 8),
        l = c - 0.31,
        r = c + 0.31;
      panel(out, f, l, 26.71, r, 27.82, 'stoneShade', color.weathered, 0.057);
      for (const s of [l, r])
        beam(out, 'trim', at(s, 26.72, 0.12), at(s, 27.78, 0.12), 0.104, 0.13, color.trim);
      beam(out, 'trim', at(l, 27.75, 0.11), at(c, 28.32, 0.11), 0.104, 0.13, color.trim);
      beam(out, 'trim', at(c, 28.32, 0.11), at(r, 27.75, 0.11), 0.104, 0.13, color.trim);
      if (tier === 3) block(out, 'trim', [-34.55, 26.78, c], [0.21, 0.51, 0.183], color.trim);
    }
    beam(out, 'trim', at(-7.02, 5.39, 0.16), at(7.02, 5.39, 0.16), 0.46, 0.31, color.trim);
    for (const z of [-3.12, 3.12]) {
      panel(out, f, z - 0.44, 0.58, z + 0.44, 4.32, 'stoneShade', color.weathered, 0.041);
      block(out, 'trim', [-34.61, 0.57, z], [0.33, 0.23, 0.93], color.warm);
      towerPinnacle(out, -34.53, z, 4.12, 0.53, 0.87, tier);
    }
  }
  gable(out, -34.46, -32.64, -7.4, 7.42, 29.08, 2.24);
}

function choirEast(out, tier) {
  const f = axis(33.19, 1, false);
  opening(out, f, -8.32, 6.17, -0.55, 29.31, -1.15, 10.4, 4.21, 18.67, 26.92, tier);
  for (const [a, b] of [
    [-14.91, -8.3],
    [6.13, 12.58],
  ]) {
    opening(out, f, a, b, -0.53, 14.13, (a + b) / 2, (b - a) * 0.53, 3.25, 8.99, 12.02, tier);
    coping(out, f.at(a, 14.16), f.at(b, 14.16), 0.34, tier);
  }
  for (const z of [-8.13, 6.12]) {
    block(out, 'trim', [33.35, -0.55, z], [1.32, 28.66, 1.34], color.warm);
    towerPinnacle(out, 33.41, z, 28.1, 0.92, 5.52, tier);
  }
  coping(out, f.at(-8.34, 29.38), f.at(6.12, 29.38), 0.4, tier);
  gable(out, 31.29, 33.19, -8.3, 6.28, 29.3, 1.61);
}

function transepts(out, tier) {
  for (const side of [-1, 1]) {
    const a = 1.91,
      b = side < 0 ? 12.61 : 10.42,
      center = (a + b) / 2;
    const wall = side < 0 ? -22.34 : 20.7,
      f = axis(wall, side, true);
    opening(out, f, a, b, -0.56, 28.6, center, (b - a) * 0.78, 4.21, 16.94, 25.77, tier);
    for (const x of [a + 0.5, b - 0.48]) {
      block(out, 'trim', [x, -0.55, wall - side * 0.49], [1.04, 28.75, 1.2], color.trim);
      towerPinnacle(out, x, wall - side * 0.49, 28.17, 0.71, 5.13, tier);
    }
    const first = side < 0 ? wall : 7.54,
      last = side < 0 ? -7.57 : wall;
    for (const [u, t] of [
      [a, -1],
      [b, 1],
    ]) {
      const outer = axis(u, t, false);
      series(
        out,
        outer,
        first,
        last,
        -0.55,
        27.7,
        tier === 1 ? 2 : 3,
        5.28,
        18.9,
        23.4,
        0.63,
        tier,
      );
      coping(out, outer.at(first, 27.97), outer.at(last, 27.97), 0.4, tier);
    }
    q(
      out,
      'roof',
      [
        [a, 28.4, wall],
        [center, 29.66, wall],
        [center, 29.66, 0],
        [a, 28.4, 0],
      ],
      color.roof,
      [0, 1, 0],
    );
    q(
      out,
      'roof',
      [
        [center, 29.66, wall],
        [b, 28.4, wall],
        [b, 28.4, 0],
        [center, 29.66, 0],
      ],
      color.roof,
      [0, 1, 0],
    );
    face(
      out,
      'ashlar',
      [
        [a, 28.59, wall],
        [b, 28.59, wall],
        [center, 30.22, wall],
      ],
      color.ashlar,
      [0, 0, side],
    );
    coping(out, f.at(a, 28.69), f.at(b, 28.69), 0.46, tier);
  }
}

function crossing(out, tier) {
  const a = 1.89,
    b = 12.6,
    l = -6.06,
    r = 6.06;
  const walls = [
    [axis(a, -1, false), l, r],
    [axis(b, 1, false), l, r],
    [axis(l, -1, true), a, b],
    [axis(r, 1, true), a, b],
  ];
  for (const [f, low, high] of walls) {
    panel(out, f, low, 28.14, high, 29.11);
    const division = (low + high) / 2;
    for (const [x, z] of [
      [low, division],
      [division, high],
    ]) {
      opening(
        out,
        f,
        x,
        z,
        29.1,
        42.66,
        (x + z) / 2,
        (z - x) * 0.54,
        31.12,
        38.18,
        40.66,
        tier,
        'vent',
      );
    }
    coping(out, f.at(low, 42.75), f.at(high, 42.75), 0.56, tier);
    beam(out, 'trim', f.at(low, 34.9, 0.11), f.at(high, 34.9, 0.11), 0.22, 0.3, color.warm);
  }
  block(out, 'roof', [(a + b) / 2, 42.02, 0], [b - a, 0.59, r - l], color.roof);
  for (const x of [a + 0.23, b - 0.28])
    for (const z of [l + 0.21, r - 0.24]) {
      block(out, 'trim', [x, 29.1, z], [1.82, 13.45, 1.84], color.warm);
      towerPinnacle(out, x, z, 42.52, 1.08, 6.43, tier);
    }
}

function annex(out, tier) {
  const f = axis(17.05, 1, true);
  series(out, f, -27.82, -2.06, -0.53, 4.97, tier === 1 ? 4 : 8, 1.05, 2.94, 4.03, 0.72, tier);
  const g = axis(-27.82, -1, false);
  panel(out, g, 13.72, -0.55, 17.05, 4.97);
  panel(out, axis(-2.06, 1, false), 13.7, -0.55, 17.05, 4.97);
  q(
    out,
    'roof',
    [
      [-27.82, 5, 17.05],
      [-27.82, 5.25, 13.72],
      [-2.06, 5.25, 13.72],
      [-2.06, 5, 17.05],
    ],
    color.roof,
    [0, 1, 0],
  );
  coping(out, f.at(-27.82, 5.12), f.at(-2.06, 5.12), 0.37, tier);
  block(out, 'ashlar', [14.22, -0.58, 15.1], [7.65, 7.37, 5.69], color.ashlar);
  gable(out, 10.4, 18.045, 12.25, 17.945, 6.77, 1.35);
}

function build(out, tier) {
  const mesh = orient(out);
  nave(mesh, -34.46, 1.89, 6, tier);
  nave(mesh, 12.64, 33.2, 4, tier);
  westFront(mesh, tier);
  choirEast(mesh, tier);
  transepts(mesh, tier);
  crossing(mesh, tier);
  annex(mesh, tier);
}
export const buildSkyline = layered(function buildSkyline(out) {
  const mesh = orient(out);
  const segments = [
    [-20.9, -0.6, -1.4, 27.0, 14.7, 25.1],
    [0.1, -0.6, 0, 9.2, 14.7, 27.4],
    [22.95, -0.6, -1.22, 20.5, 14.7, 27.2],
    [7.2, -0.55, -9.3, 10.4, 29.3, 25.2],
    [6.16, -0.55, 11.2, 8.5, 29.3, 18.8],
  ];
  for (const [x, y, z, w, h, d] of segments)
    block(mesh, 'ashlar', [x, y, z], [w, h, d], color.ashlar);
  for (const [a, b, l, r, h, rise] of [
    [-34.42, 2.05, -7.9, 7.9, 26.43, 3.04],
    [12.68, 33.17, -8.0, 6.1, 26.44, 3.1],
  ]) {
    block(mesh, 'ashlar', [(a + b) / 2, 14.0, (l + r) / 2], [b - a, h - 14, r - l], color.ashlar);
    gable(mesh, a, b, l, r, h, rise);
  }
  for (const x of [2.05, 12.34])
    for (const z of [-5.65, 5.67]) towerPinnacle(mesh, x, z, 42.48, 1.04, 6.47, 0);
  for (const z of [-7.35, 7.34]) towerPinnacle(mesh, -33.3, z, 27.1, 0.98, 6.42, 0);
  block(mesh, 'ashlar', [7.24, 29.0, 0], [10.4, 13.61, 11.8], color.ashlar);
  block(mesh, 'roof', [7.24, 42.2, 0], [10.4, 0.5, 11.8], color.roof);
  for (const [f, c, width] of [
    [axis(-34.5, -1, false), 0.1, 11.3],
    [axis(33.25, 1, false), -1.2, 10.2],
    [axis(20.7, 1, true), 6.16, 6.6],
    [axis(-22.42, -1, true), 7.16, 7.0],
  ])
    opening(mesh, f, c - width / 2, c + width / 2, 5.8, 27.08, c, width, 5.9, 17.6, 25.34, 0);
});
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
