import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'brick_longformat', roughness: 0.93 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_copper', roughness: 0.77, metallic: 0.18 },
  shadow: { slot: 'door', localRef: 'palette:#ffffff', name: 'Dark oxide', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Recessed glazing', roughness: 0.25 },
};

const colors = {
  brick: rgb('766760'),
  shadowBrick: rgb('675a50'),
  trim: rgb('504943'),
  roof: rgb('a0877d'),
  inner: rgb('b7b3a6'),
  paving: rgb('9a998d'),
  frame: rgb('554d45'),
  glazed: rgb('465153'),
  glassHighlight: rgb('5e6665'),
  shadow: rgb('292a27'),
};
const { origin, axisU, axisV, width, depth, atrium, skylights, vents, ground } = site;
const P = (u, v, y) => [
  origin[0] + u * axisU[0] + v * axisV[0],
  y,
  origin[1] + u * axisU[1] + v * axisV[1],
];
const xz = (u, v) => [P(u, v, 0)[0], P(u, v, 0)[2]];
const mix = (a, b, t) => a + (b - a) * t;
const tone = (base, t) => base.map((channel) => channel * t);
const variation = (u, v) =>
  0.52 + 0.23 * Math.sin(2.71 * u + 2.31 * v) + 0.19 * Math.sin(3.61 * u - 4.53 * v);
const lowU = 1.92,
  highU = 47.45,
  notchU = 23.07,
  narrowV = 3.52,
  wideV = 0.85,
  backV = 43.78;
const xSlope = [
  [0, 0.6],
  [31, 0.16],
  [42, -0.33],
  [width, -0.81],
];
const zSlope = [
  [0, 4.63],
  [11.8, 7.17],
  [27.68, 5.56],
  [depth, 3.74],
];
const porch = { from: 28.9, to: 41.77, inner: 37.22 };

function along(knots, x) {
  const i = Math.min(
    knots.length - 2,
    Math.max(
      0,
      knots.findLastIndex(([n]) => n <= x),
    ),
  );
  const [a, h] = knots[i],
    [b, j] = knots[i + 1];
  return mix(h, j, (x - a) / (b - a));
}
const roofHeight = (u, v) => along(xSlope, u) + along(zSlope, v);
const slabFloor = 0.17;
const base = -0.92;
const roofEdge = [
  [lowU, backV],
  [highU, backV],
  [highU, wideV],
  [notchU, wideV],
  [notchU, narrowV],
  [lowU, narrowV],
];

function groundAt(u, v) {
  const x = Math.max(0, Math.min(3.9999, (u / width) * 4)),
    z = Math.max(0, Math.min(3.9999, (v / depth) * 4));
  const i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(ground[j][i], ground[j][i + 1], x - i),
    mix(ground[j + 1][i], ground[j + 1][i + 1], x - i),
    z - j,
  );
}

const inRect = (u, v, [l, n, r, s]) => u > l && u < r && v > n && v < s;
const sorted = (xs) => [...new Set(xs)].sort((a, b) => a - b);
function panel(out, role, u, v, w, d, y, color, down = false) {
  const ps = [P(u, v, y(u, v)), P(u, d, y(u, d)), P(w, d, y(w, d)), P(w, v, y(w, v))];
  if (down) ps.reverse();
  quad4(out, role, ...ps, color);
}

function roof(out, quality) {
  const holes = quality === 0 ? [atrium] : [atrium, ...skylights];
  const u = sorted([
    lowU,
    highU,
    notchU,
    ...xSlope.slice(1, -1).map(([x]) => x),
    ...holes.flatMap(([l, , r]) => [l, r]),
  ]);
  const v = sorted([
    wideV,
    narrowV,
    backV,
    ...zSlope.slice(1, -1).map(([z]) => z),
    ...holes.flatMap(([, t, , b]) => [t, b]),
  ]);
  for (const [i, left] of u.slice(0, -1).entries())
    for (const [j, top] of v.slice(0, -1).entries()) {
      const right = u[i + 1],
        bottom = v[j + 1],
        cu = (left + right) / 2,
        cv = (top + bottom) / 2;
      if ((cu < notchU && cv < narrowV) || holes.some((hole) => inRect(cu, cv, hole))) continue;
      panel(
        out,
        'roof',
        left,
        top,
        right,
        bottom,
        roofHeight,
        tone(colors.roof, 0.93 + 0.09 * variation(cu, cv)),
      );
    }
  // The eaves are nearly flush with the outer skin. Their dark underside is clearest at the porch.
  const sections = sorted([
    porch.from,
    porch.to,
    ...xSlope
      .slice(1, -1)
      .map(([x]) => x)
      .filter((x) => x > porch.from && x < porch.to),
  ]);
  for (const [i, a] of sections.slice(0, -1).entries()) {
    const b = sections[i + 1];
    panel(
      out,
      'shadow',
      a,
      porch.inner,
      b,
      backV,
      (x, z) => roofHeight(x, z) - 0.17,
      colors.shadow,
      true,
    );
  }
  if (quality === 0) return;
  for (const [index, [l, n, r, s]] of skylights.entries()) {
    const raised = (u, v) => roofHeight(u, v) + 0.055;
    panel(out, 'glass', l, n, r, s, raised, tone(colors.glassHighlight, 0.89 + index * 0.045));
    if (quality < 2) continue;
    const path = [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
        [l, n],
      ],
      bracket = [0.12, 0.077];
    const metal = (u, v) => roofHeight(u, v) + 0.12;
    for (const [i, [u, v]] of path.slice(0, -1).entries()) {
      const [a, b] = path[i + 1];
      beam(
        out,
        'metal',
        P(u, v, metal(u, v)),
        P(a, b, metal(a, b)),
        bracket[0],
        bracket[1],
        colors.frame,
      );
    }
    for (let j = 1; j < (quality === 3 ? 7 : 4); j++) {
      const u = mix(l, r, j / (quality === 3 ? 7 : 4));
      beam(out, 'metal', P(u, n, metal(u, n)), P(u, s, metal(u, s)), 0.062, 0.05, colors.frame);
    }
  }
  if (quality < 2) return;
  for (const [l, n, r, s] of vents) {
    panel(out, 'shadow', l, n, r, s, (u, v) => roofHeight(u, v) + 0.024, colors.shadow);
    const cell = quality === 3 ? 0.31 : 0.65;
    for (let j = n + 0.13; j < s - 0.05; j += cell)
      beam(
        out,
        'metal',
        P(l, j, roofHeight(l, j) + 0.14),
        P(r, j, roofHeight(r, j) + 0.14),
        0.14,
        0.075,
        colors.trim,
      );
  }
}

function cornerBox(out, role, u, v, du, dv, lower, upper, color) {
  fbox(out, role, facade(xz(u, v), axisU), 0, du, lower, upper, 0, dv, color, { bottom: true });
}

function breakpoints(a, b) {
  const [u, v] = a,
    [s, t] = b;
  const root = (x, a, b) =>
    a === b
      ? []
      : x
          .slice(1, -1)
          .map(([n]) => (n - a) / (b - a))
          .filter((f) => f > 1e-6 && f < 1 - 1e-6);
  return [...root(xSlope, u, s), ...root(zSlope, v, t)];
}

// The openings remove the front brick skin and use a separate interior face and actual jamb returns.
function wall(out, a, b, quality, openings = [], finish = 'brick') {
  const [u, v] = a,
    [w, d] = b,
    span = Math.hypot(w - u, d - v);
  const F = facade(xz(u, v), [
    (w - u) * axisU[0] + (d - v) * axisV[0],
    (w - u) * axisU[1] + (d - v) * axisV[1],
  ]);
  const cuts = sorted([
    0,
    1,
    ...breakpoints(a, b),
    ...openings.flatMap(({ start, end }) => [start, end]),
  ]);
  const upper = (t) => roofHeight(mix(u, w, t), mix(v, d, t)) - 0.013;
  const skin = (p, q, lo, top0, top1, color, role = finish) => {
    if (Math.min(top0, top1) <= lo + 0.003) return;
    quad4(
      out,
      role,
      F.P(p * span, lo),
      F.P(q * span, lo),
      F.P(q * span, top1),
      F.P(p * span, top0),
      color,
    );
  };
  for (const [i, left] of cuts.slice(0, -1).entries()) {
    const right = cuts[i + 1],
      middle = (left + right) / 2;
    const active = openings.find(({ start, end }) => middle > start && middle < end);
    const color = tone(colors[finish], 0.94 + 0.08 * variation(u + span * middle, v));
    if (!active) {
      skin(left, right, base, upper(left), upper(right), color);
      continue;
    }
    const { lower, high, open = false, glass = true, recess = 0.29 } = active;
    const y = high === 'roof' ? Math.min(upper(left), upper(right)) - 0.18 : high;
    skin(left, right, base, lower, lower, color);
    skin(left, right, y, upper(left), upper(right), color);
    if (open) continue;
    quad4(
      out,
      glass ? 'glass' : 'shadow',
      F.P(left * span, lower, -recess),
      F.P(right * span, lower, -recess),
      F.P(right * span, y, -recess),
      F.P(left * span, y, -recess),
      glass ? colors.glazed : colors.shadow,
    );
    if (quality < 1) continue;
    const a0 = F.P(left * span, lower),
      a1 = F.P(left * span, y),
      b0 = F.P(right * span, lower),
      b1 = F.P(right * span, y);
    const c0 = F.P(left * span, lower, -recess),
      c1 = F.P(left * span, y, -recess);
    const d0 = F.P(right * span, lower, -recess),
      d1 = F.P(right * span, y, -recess);
    quad4(out, finish, a0, c0, c1, a1, color);
    quad4(out, finish, d0, b0, b1, d1, color);
    quad4(out, finish, a1, c1, d1, b1, color);
    quad4(out, finish, c0, a0, b0, d0, color);
    if (glass && quality > 1) {
      const f = 0.047,
        m = middle * span;
      fbox(out, 'metal', F, m - f, m + f, lower, y, -recess - 0.016, -recess + 0.037, colors.frame);
      fbox(
        out,
        'metal',
        F,
        left * span,
        right * span,
        y - 0.09,
        y,
        -recess - 0.017,
        -recess + 0.026,
        colors.frame,
      );
      fbox(
        out,
        'metal',
        F,
        left * span,
        right * span,
        lower,
        lower + 0.047,
        -recess - 0.012,
        -recess + 0.042,
        colors.frame,
      );
    }
  }
}

const gap = (start, end, lower, high, options = {}) => ({ start, end, lower, high, ...options });
function exterior(out, quality) {
  const length = highU - lowU;
  const front = [
    gap(0.11, 0.15, 1.15, 2.24),
    gap(0.238, 0.289, slabFloor, 2.52),
    gap(0.408, 0.491, slabFloor, 2.54, { recess: 0.43 }),
    gap((porch.from - lowU) / length, (porch.to - lowU) / length, base, 'roof', { open: true }),
  ];
  wall(out, roofEdge[0], roofEdge[1], quality, front);
  wall(out, roofEdge[1], roofEdge[2], quality, [
    gap(0.13, 0.183, base, 2.69, { open: true }),
    gap(0.694, 0.713, 1.08, 3.14),
    gap(0.748, 0.769, 1.08, 3.14),
  ]);
  wall(out, roofEdge[2], roofEdge[3], quality, [
    gap(0.14, 0.29, slabFloor, 3.06, { glass: false, recess: 0.28 }),
    gap(0.324, 0.465, slabFloor, 2.98, { glass: false }),
    gap(0.63, 0.745, 0.98, 2.32),
  ]);
  wall(out, roofEdge[3], roofEdge[4], quality);
  wall(out, roofEdge[4], roofEdge[5], quality, [
    gap(0.19, 0.28, slabFloor, 2.5),
    gap(0.345, 0.429, 1.19, 2.5),
  ]);
  wall(out, roofEdge[5], roofEdge[0], quality, [
    gap(0.32, 0.363, 0.85, 2.63),
    gap(0.72, 0.733, 0.83, 3.18),
  ]);
  const U = porch.from,
    V = porch.inner,
    S = porch.to;
  wall(out, [U, backV], [U, V], quality);
  wall(out, [U, V], [S, V], quality, [
    gap(0.15, 0.48, slabFloor, 2.76, { recess: 0.21 }),
    gap(0.52, 0.69, slabFloor, 2.62, { glass: false }),
  ]);
  wall(out, [S, V], [S, backV], quality);
  panel(
    out,
    'paving',
    U,
    V,
    S,
    backV,
    (u, v) => Math.max(slabFloor, groundAt(u, v) + 0.08),
    colors.paving,
  );
  const post = P(35.41, 41.98, 0);
  const sides = quality < 2 ? 8 : quality === 2 ? 14 : 22;
  const floor = Math.max(slabFloor, groundAt(35.41, 41.98) + 0.08);
  const top = roofHeight(35.41, 41.98) - 0.14;
  for (let i = 0; i < sides; i++) {
    const a = (i * 2 * Math.PI) / sides,
      b = ((i + 1) * 2 * Math.PI) / sides,
      r = 0.224;
    const p = (q, y) => [post[0] + r * Math.cos(q), y, post[2] + r * Math.sin(q)];
    quad4(
      out,
      'concrete',
      p(b, floor),
      p(a, floor),
      p(a, top),
      p(b, top),
      tone(colors.inner, 0.95 + 0.05 * variation(i, 1)),
    );
  }
}

function innerCourt(out, quality) {
  const [l, n, r, s] = atrium;
  const ring = [
    [l, n],
    [r, n],
    [r, s],
    [l, s],
  ];
  const high = 3.15,
    inside = 0.04;
  panel(out, 'paving', l, n, r, s, () => inside, tone(colors.paving, 1.09));
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % 4];
    const openings = quality === 0 ? [] : [gap(0.083, 0.918, 0.22, high, { recess: 0.09 })];
    wall(out, a, b, quality, openings);
  }
  if (quality < 2) return;
  for (const [u, v, radius, height] of [
    [l + 0.86, n + 1.11, 0.74, 0.42],
    [r - 1.27, n + 1.22, 0.94, 0.59],
    [l + 1.64, s - 0.62, 0.63, 0.31],
  ]) {
    const top = P(u, v, inside + height);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        b = ((i + 1) * Math.PI) / 6;
      const point = (q) => P(u + Math.cos(q) * radius, v + Math.sin(q) * radius * 0.71, inside);
      const p = point(a),
        q = point(b);
      tri(out, 'paving', top, q, p, tone(colors.paving, 0.83 + 0.19 * variation(i, u)));
    }
  }
}

function approach(out, quality) {
  const columns = [7, 14, 24, 40][quality];
  const rows = quality < 2 ? 2 : 5;
  const left = 4.6,
    right = 45.12,
    top = 43.79,
    bottom = 45.37,
    step = (right - left) / columns,
    strip = (bottom - top) / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const cut = (variation(i + j, 4) - 0.5) * 0.2 * step;
      const l = left + i * step + 0.023 + cut,
        w = Math.min(right - 0.022, l + step - 0.037);
      const v = top + j * strip + 0.012,
        s = v + strip - 0.017;
      panel(
        out,
        'paving',
        l,
        v,
        w,
        s,
        (u, v) => groundAt(u, v) + 0.087,
        tone(colors.paving, 0.92 + 0.185 * variation(i, j)),
      );
    }
  if (quality < 2) return;
  // Keep the contemporary plant grille distinct from the photographed, windowed public facade.
  const v = 28.4,
    stride = quality === 3 ? 0.192 : 0.38;
  for (let y = 0.31, row = 0; y < 2.62; y += stride, row++) {
    for (let p = v + (row % 2) * stride; p < 34.12; p += stride * 2)
      cornerBox(
        out,
        'shadow',
        highU - 0.019,
        p,
        0.026,
        stride * 0.57,
        y,
        y + stride * 0.45,
        colors.shadow,
      );
  }
}

function build(out, quality) {
  roof(out, quality);
  exterior(out, quality);
  innerCourt(out, quality);
  approach(out, quality);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
