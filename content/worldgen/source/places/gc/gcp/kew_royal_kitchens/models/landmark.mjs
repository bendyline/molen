import { readFileSync } from 'node:fs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const graph = (slot, key, roughness = 0.91) => ({ slot, graph: key, roughness, tint: 'multiply' });
export const surfaces = {
  brick: graph('wall', 'brick'),
  flemish: graph('wall', 'brick_flemish'),
  stone: graph('foundation', 'stone_limestone_weathered'),
  slate: graph('roof', 'slate'),
  paint: graph('trim', 'wood_plain'),
  clay: graph('trim', 'clay_fired'),
  pane: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45, metallic: 0.045 },
};
const c = {
  east: rgb('816857'),
  west: rgb('7e6557'),
  north: rgb('856d5a'),
  south: rgb('8b735e'),
  quoin: rgb('866d57'),
  flank: rgb('886c54'),
  sunk: rgb('7c6659'),
  chimney: rgb('b19a71'),
  brickCap: rgb('8c7967'),
  pot: rgb('a05d48'),
  mortar: rgb('a99b83'),
  wash: rgb('e5ded0'),
  shading: rgb('c7c1b4'),
  stone: rgb('b3a48f'),
  sill: rgb('d8cfbb'),
  door: rgb('54574c'),
  back: rgb('685949'),
  gutter: rgb('979588'),
  slates: ['686e6c', '767b73', '70766e', '666e70', '737977', '67716b'].map(rgb),
  panes: ['58676b', '66746e', '607075', '6d7778', '5e6d65', '67716c'].map(rgb),
};
const { east, south } = site.axes;
const {
  width,
  depth,
  eaves,
  ridge,
  lanternRidge,
  chimneyTop,
  foundationBottom,
  southToe,
  northToe,
} = site.fit;
const hx = width * 0.5,
  hz = depth * 0.5;
const p = ([u, y, v]) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const d = (a, b) => a.map((x, i) => x - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
function face(out, slot, q, want, tone) {
  const n = cross(d(q[1], q[0]), d(q[2], q[0]));
  const a = (n.reduce((s, x, i) => s + x * want[i], 0) < 0 ? q.toReversed() : q).map(p);
  if (a.length === 3) tri(out, slot, ...a, tone);
  else quad4(out, slot, ...a, tone);
}
function box(out, slot, x, u, y, h, z, v, tone) {
  face(
    out,
    slot,
    [
      [x, h, z],
      [u, h, z],
      [u, h, v],
      [x, h, v],
    ],
    [0, 1, 0],
    tone,
  );
  face(
    out,
    slot,
    [
      [x, y, z],
      [u, y, z],
      [u, h, z],
      [x, h, z],
    ],
    [0, 0, -1],
    tone,
  );
  face(
    out,
    slot,
    [
      [x, y, v],
      [u, y, v],
      [u, h, v],
      [x, h, v],
    ],
    [0, 0, 1],
    tone,
  );
  face(
    out,
    slot,
    [
      [x, y, z],
      [x, y, v],
      [x, h, v],
      [x, h, z],
    ],
    [-1, 0, 0],
    tone,
  );
  face(
    out,
    slot,
    [
      [u, y, z],
      [u, y, v],
      [u, h, v],
      [u, h, z],
    ],
    [1, 0, 0],
    tone,
  );
}
function facade(axis, sign, at) {
  return {
    n: axis === 'x' ? [sign, 0, 0] : [0, 0, sign],
    p: (u, y, d = 0) => (axis === 'x' ? [at + sign * d, y, u] : [u, y, at + sign * d]),
    box(out, slot, left, right, y, top, d0, d1, tone) {
      const a = at + sign * d0,
        b = at + sign * d1;
      if (axis === 'x') box(out, slot, Math.min(a, b), Math.max(a, b), y, top, left, right, tone);
      else box(out, slot, left, right, y, top, Math.min(a, b), Math.max(a, b), tone);
    },
  };
}
function panel(out, slot, f, x, u, y, h, d, tone) {
  face(out, slot, [f.p(x, y, d), f.p(u, y, d), f.p(u, h, d), f.p(x, h, d)], f.n, tone);
}
function sash(out, f, u, y, w, h, tier, idx) {
  const x = u - w * 0.5,
    b = u + w * 0.5,
    bar = 0.071;
  panel(out, 'brick', f, x - 0.117, b + 0.117, y - 0.086, y + h + 0.142, 0.012, c.sunk);
  panel(out, 'paint', f, x, b, y, y + h, 0.029, c.wash);
  panel(
    out,
    'pane',
    f,
    x + bar,
    b - bar,
    y + bar,
    y + h - bar,
    0.045,
    c.panes[idx % c.panes.length],
  );
  if (tier === 0) return;
  const half = y + h * 0.51;
  for (const s of [0, 0.25, 0.75]) {
    if (tier >= 2 || s === 0) {
      const a = s === 0 ? half : y + h * s;
      panel(out, 'paint', f, x + bar, b - bar, a - 0.017, a + 0.018, 0.054, c.wash);
    }
  }
  const n = h < 1.37 ? 2 : 3;
  for (let i = 1; i < n; i++) {
    const x1 = x + (w * i) / n;
    panel(out, 'paint', f, x1 - 0.015, x1 + 0.015, y + 0.047, y + h - 0.049, 0.057, c.shading);
  }
  f.box(out, 'stone', x - 0.062, b + 0.062, y - 0.102, y - 0.023, -0.009, 0.114, c.sill);
  if (tier >= 2) {
    const count = 9;
    for (let i = 0; i < count; i++) {
      const a = x - 0.105 + ((w + 0.15) * i) / (count - 1);
      panel(
        out,
        'brick',
        f,
        a,
        a + 0.061,
        y + h + 0.014,
        y + h + 0.123,
        0.022,
        i % 3 === 0 ? c.flank : c.quoin,
      );
    }
  }
}
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
function roofBands(out, slot, low, high, tier, palette) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length,
      n = [1, 3, 7, 11][tier],
      m = [1, 2, 6, 10][tier];
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < m; b++) {
        const point = (t, s) => mix(mix(low[i], low[j], t), mix(high[i], high[j], t), s);
        face(
          out,
          slot,
          [
            point(a / n, b / m),
            point((a + 1) / n, b / m),
            point((a + 1) / n, (b + 1) / m),
            point(a / n, (b + 1) / m),
          ],
          [0, 1, 0],
          palette[(a * 3 + b * 5 + i) % palette.length],
        );
      }
    }
  }
}
const ring = (u, y, v) => [
  [-u, y, -v],
  [u, y, -v],
  [u, y, v],
  [-u, y, v],
];
function roof(out, tier) {
  const e = ring(hx + 0.31, eaves + 0.04, hz + 0.31),
    top = ring(1.77, ridge, 1.96);
  roofBands(out, 'slate', e, top, tier, c.slates);
  box(out, 'paint', -1.83, 1.83, ridge - 0.05, ridge + 0.22, -2.01, 2.01, c.gutter);
  const foot = ring(1.71, ridge + 0.21, 1.92),
    cornice = ring(1.63, ridge + 0.45, 1.84);
  const cap = ring(0.086, lanternRidge, 0.111);
  roofBands(out, 'pane', cornice, cap, tier === 0 ? 0 : 1, c.panes);
  box(
    out,
    'paint',
    -0.083,
    0.083,
    lanternRidge - 0.02,
    lanternRidge + 0.075,
    -0.12,
    0.12,
    c.gutter,
  );
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const a = foot[i],
      b = foot[j],
      u = cornice[i],
      v = cornice[j];
    const n = [b[2] - a[2], 0, a[0] - b[0]];
    face(out, 'pane', [a, b, v, u], n, c.panes[(i + 3) % c.panes.length]);
    if (tier > 0) {
      for (const t of [0.06, 0.27, 0.48, 0.69, 0.88]) {
        face(
          out,
          'paint',
          [mix(a, b, t), mix(a, b, t + 0.023), mix(u, v, t + 0.023), mix(u, v, t)],
          n,
          c.wash,
        );
        const lower = mix(cornice[i], cornice[j], t),
          higher = mix(cornice[i], cornice[j], t + 0.024);
        const p0 = mix(cap[i], cap[j], t),
          p1 = mix(cap[i], cap[j], t + 0.024);
        face(
          out,
          'paint',
          [
            [lower[0], lower[1] + 0.024, lower[2]],
            [higher[0], higher[1] + 0.024, higher[2]],
            [p1[0], p1[1] + 0.026, p1[2]],
            [p0[0], p0[1] + 0.026, p0[2]],
          ],
          [0, 1, 0],
          c.shading,
        );
      }
    }
  }
}
function pediment(out, sign, tier) {
  const f = facade('x', sign, sign * hx),
    base = eaves - 0.02,
    w = 5.32,
    h = 0.0 + 1.65;
  const a = f.p(-w, base, 0.067),
    b = f.p(w, base, 0.067),
    top = f.p(0, base + h, 0.067);
  face(out, sign > 0 ? 'flemish' : 'brick', [a, b, top], f.n, sign > 0 ? c.east : c.west);
  face(
    out,
    'brick',
    [f.p(-w, base, -0.6), f.p(w, base, -0.6), f.p(0, base + h, -0.6)],
    [-sign, 0, 0],
    c.sunk,
  );
  for (const [edge, tip] of [
    [-w, 0],
    [w, 0],
  ]) {
    const inner = sign * (hx - 0.94),
      outer = sign * (hx + 0.23);
    face(
      out,
      'slate',
      [
        [outer, base + 0.06, edge],
        [inner, base + 0.1, edge],
        [inner, base + h + 0.09, tip],
        [outer, base + h + 0.05, tip],
      ],
      [0, 1, 0],
      c.slates[2],
    );
    face(
      out,
      'paint',
      [
        f.p(edge, base - 0.132, 0.15),
        f.p(0, base + h - 0.15, 0.15),
        f.p(0, base + h + 0.01, 0.188),
        f.p(edge, base + 0.024, 0.188),
      ],
      f.n,
      c.shading,
    );
    if (tier >= 1) {
      face(
        out,
        'paint',
        [
          f.p(edge, base + 0.04, 0.2),
          f.p(0, base + h + 0.06, 0.2),
          f.p(0, base + h + 0.118, 0.2),
          f.p(edge, base + 0.101, 0.2),
        ],
        f.n,
        c.wash,
      );
    }
  }
  f.box(out, 'paint', -w - 0.13, w + 0.13, base - 0.085, base + 0.026, 0.007, 0.18, c.shading);
}
function walls(out, tier) {
  box(out, 'brick', -hx, hx, foundationBottom, eaves, -hz, hz, c.west);
  const floors = [
    [0.63, 0.85],
    [2.36, 2.62],
    [5.5, 1.1],
  ];
  for (const [sign, tone] of [
    [-1, c.west],
    [1, c.east],
  ]) {
    const slot = sign > 0 ? 'flemish' : 'brick';
    const f = facade('x', sign, sign * hx);
    panel(out, slot, f, -hz, hz, foundationBottom, eaves, 0.009, tone);
    f.box(out, slot, -5.25, 5.25, 0.45, eaves, 0.012, 0.276, sign > 0 ? c.east : c.west);
    for (const [i, u] of [-7.03, -3.69, 0, 3.65, 7.05].entries()) {
      const wall = facade('x', sign, sign * (hx + (i === 0 || i === 4 ? 0.0 : 0.277)));
      for (const [j, [y, h]] of floors.entries()) {
        if (j === 0 && i % 2 === 1) continue;
        sash(out, wall, u, y, j === 0 ? 0.81 : 1.06, h, tier, i + 2 * j + sign + 1);
      }
    }
    f.box(
      out,
      'paint',
      -hz - 0.12,
      hz + 0.12,
      eaves - 0.275,
      eaves - 0.095,
      -0.03,
      0.193,
      c.shading,
    );
    f.box(out, 'paint', -hz - 0.23, hz + 0.23, eaves - 0.112, eaves + 0.013, -0.02, 0.28, c.wash);
    pediment(out, sign, tier);
  }
  for (const [sign, tone] of [
    [-1, c.north],
    [1, c.south],
  ]) {
    const f = facade('z', sign, sign * hz);
    panel(out, 'brick', f, -hx, hx, foundationBottom, eaves, 0.009, tone);
    f.box(
      out,
      'paint',
      -hx - 0.16,
      hx + 0.16,
      eaves - 0.253,
      eaves - 0.093,
      -0.025,
      0.196,
      c.shading,
    );
    f.box(out, 'paint', -hx - 0.23, hx + 0.23, eaves - 0.103, eaves + 0.012, -0.025, 0.26, c.wash);
    if (sign > 0) {
      sash(out, f, 0, 3.19, 1.1, 2.02, tier, 1);
    } else {
      for (const [i, u] of [-5.95, -3.02, 0, 3.03, 5.94].entries()) {
        if (i < 4) sash(out, f, u, 1.95, 1.05, 2.79, tier, i);
        sash(out, f, u, 5.49, 1.05, 1.12, tier, i + 2);
      }
      panel(out, 'brick', f, -5.91, -4.59, 0.14, 2.22, 0.018, c.sunk);
    }
    if (tier >= 1) {
      const count = tier === 1 ? 9 : 25;
      for (let i = 0; i < count; i++) {
        const a = -hx + 0.47 + ((2 * hx - 0.94) * i) / (count - 1);
        f.box(
          out,
          'paint',
          a - 0.042,
          a + 0.042,
          eaves - 0.315,
          eaves - 0.19,
          -0.04,
          0.24,
          c.shading,
        );
      }
    }
  }
  if (tier >= 1) {
    for (const u of [-hx + 0.065, hx - 0.065]) {
      box(
        out,
        'paint',
        u - 0.04,
        u + 0.04,
        0.29,
        eaves - 0.222,
        -hz - 0.086,
        -hz - 0.014,
        c.gutter,
      );
      box(out, 'paint', u - 0.04, u + 0.04, 0.29, eaves - 0.222, hz + 0.014, hz + 0.086, c.gutter);
    }
  }
}
function chimneys(out, tier) {
  for (const [i, v] of [1.72, 1.55].entries()) {
    const u = i === 0 ? -3.67 : 3.55,
      top = chimneyTop - i * 0.09;
    box(out, 'brick', u - 1.2, u + 1.2, 8.12, top - 0.155, v - 0.69, v + 0.69, c.chimney);
    box(out, 'stone', u - 1.26, u + 1.26, top - 0.16, top, v - 0.74, v + 0.74, c.sill);
    const pots = tier === 0 ? 4 : 7;
    for (let j = 0; j < pots; j++) {
      const x = u - 1.001 + (2.002 * j) / (pots - 1),
        a = tier > 0 ? 0.137 : 0.15;
      const levels = tier < 2 ? 4 : 9;
      for (let k = 0; k < levels; k++) {
        const a0 = (k * 2 * Math.PI) / levels,
          a1 = ((k + 1) * 2 * Math.PI) / levels;
        const p0 = (r, h, t) => [x + r * Math.cos(t), top + h, v + r * Math.sin(t)];
        face(
          out,
          'clay',
          [p0(a, 0, a0), p0(a, 0, a1), p0(a * 0.83, 0.244, a1), p0(a * 0.83, 0.244, a0)],
          [Math.cos((a0 + a1) * 0.5), 0, Math.sin((a0 + a1) * 0.5)],
          c.pot,
        );
        face(
          out,
          'clay',
          [[x, top + 0.244, v], p0(a * 0.83, 0.244, a0), p0(a * 0.83, 0.244, a1)],
          [0, 1, 0],
          c.pot,
        );
      }
    }
  }
}
function entry(out, sign, tier) {
  const x = sign > 0 ? 0 : 5.09,
    grade = sign > 0 ? southToe : northToe;
  const f = facade('z', sign, sign * hz);
  const width = sign > 0 ? 1.22 : 1.11;
  const y = grade + 0.29,
    head = y + 2.33;
  panel(
    out,
    'stone',
    f,
    x - width * 0.5 - 0.08,
    x + width * 0.5 + 0.08,
    y,
    head + 0.065,
    0.019,
    c.stone,
  );
  panel(out, 'paint', f, x - width * 0.5, x + width * 0.5, y + 0.002, head, 0.038, c.door);
  panel(
    out,
    'pane',
    f,
    x - width * 0.44,
    x + width * 0.44,
    y + 0.082,
    head - 0.06,
    0.056,
    c.panes[0],
  );
  if (sign > 0) {
    f.box(
      out,
      'slate',
      x - 0.985,
      x + 0.985,
      head + 0.028,
      head + 0.183,
      -0.045,
      0.625,
      c.slates[1],
    );
    f.box(out, 'paint', x - 0.941, x + 0.941, head - 0.013, head + 0.064, 0.09, 0.635, c.shading);
    for (const u of [x - 0.71, x + 0.72]) {
      face(
        out,
        'paint',
        [
          f.p(u - 0.053, head - 0.29, 0.07),
          f.p(u + 0.055, head - 0.29, 0.07),
          f.p(u + 0.055, head, 0.49),
          f.p(u - 0.053, head, 0.49),
        ],
        f.n,
        c.shading,
      );
    }
  }
  if (tier >= 1) {
    for (const v of [0.18, 0.78, 1.44]) {
      panel(out, 'paint', f, x - width * 0.4, x + width * 0.4, y + v, y + v + 0.038, 0.078, c.door);
    }
  }
  const extent = sign > 0 ? 1.12 : 0.82;
  for (let i = 0; i < 3; i++) {
    const b = extent * (1 - i / 3),
      a = extent * (1 - (i + 1) / 3);
    f.box(
      out,
      'stone',
      x - 0.86,
      x + 0.86,
      Math.min(foundationBottom, grade - 0.24),
      grade + (0.29 * (i + 1)) / 3,
      a,
      b,
      c.stone,
    );
  }
}
function build(out, tier) {
  walls(out, tier);
  roof(out, tier);
  chimneys(out, tier);
  entry(out, 1, tier);
  entry(out, -1, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
