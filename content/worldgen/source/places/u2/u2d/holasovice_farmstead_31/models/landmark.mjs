import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import fit from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.97),
  stone: surface('foundation', 'stone_limestone_raw', 0.98),
  wood: surface('door', 'wood_plain', 0.94),
  roof: surface('roof', 'tile_ceramic', 0.9),
};
const t = palette({
  yellow: 'cbb167',
  ochre: 'bea663',
  limeBack: 'd3cbb2',
  white: 'e3e2d8',
  dimWhite: 'c6c7bf',
  gray: '8a8d8a',
  dark: '3b3b33',
  wood: '674b3d',
  sash: '928673',
  clay: 'b27259',
  mutedClay: '9f6955',
  ridge: '805944',
  flower: 'a93f41',
  petal: 'b95952',
  leaf: '576749',
});
const {
  plan,
  grade,
  base,
  axes: { right, back },
} = fit;
const [joinN, joinS, streetS, streetN] = plan[0];
const [endN, endS, startS, notch, startN] = plan[1];
const eave = 2.44,
  peak = 4.62,
  tailEave = 2.21,
  tailPeak = 4.26;
const up = [0, 1, 0];
const W = ([x, y, z]) => [x * right[0] + z * back[0], y, x * right[1] + z * back[1]];
const rotate = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (slot, ref, ps, n, uv, c) => out[k](slot, ref, ps.map(W), W(n), uv, c),
    ]),
  );
const at = (p, y) => [p[0], y, p[1]];
const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const center = (pair) => between(pair[0], pair[1], 0.5);
function edge(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const n = [dz / length, 0, -dx / length];
  const p = (u, y, d = 0) => {
    const [x, z] = between(a, b, u);
    return [x + n[0] * d, y, z + n[2] * d];
  };
  return {
    p,
    n,
    draw(out, slot, trace, d, c) {
      const tris = earcut(trace.flat(), null, 2);
      for (let i = 0; i < tris.length; i += 3)
        face(
          out,
          slot,
          tris.slice(i, i + 3).map((j) => p(...trace[j], d)),
          n,
          c,
        );
    },
    panel(out, slot, a, b, y, h, d, c) {
      face(out, slot, [p(a, y, d), p(b, y, d), p(b, h, d), p(a, h, d)], n, c);
    },
  };
}
function mainWalls(out) {
  for (const [part, ring] of plan.entries()) {
    const h = part === 0 ? eave : tailEave;
    for (const [i, a] of ring.entries()) {
      const j = (i + 1) % ring.length,
        f = edge(a, ring[j]);
      // The shared west end of the wing is closed by the house and its own roof gable.
      if (part === 1 && (i === 2 || i === 3)) continue;
      f.panel(out, 'plaster', 0, 1, base, h, 0, part === 0 && i === 2 ? t.yellow : t.limeBack);
      face(
        out,
        'stone',
        [
          f.p(0, base, 0.015),
          f.p(1, base, 0.015),
          f.p(1, grade[part][j] + 0.31, 0.015),
          f.p(0, grade[part][i] + 0.31, 0.015),
        ],
        f.n,
        t.gray,
      );
    }
  }
}
function roof(out, a, b, y, h, lod, clay, { street = false } = {}) {
  const m = at(center(a), h),
    n = at(center(b), h);
  for (const [p, q, d] of [
    [a, m, [0, 0, -1]],
    [b, n, [0, 0, 1]],
  ]) {
    if (street && p === a) continue;
    face(out, 'plaster', [at(p[0], y - 0.024), at(p[1], y - 0.024), q], d, t.limeBack);
  }
  for (const i of [0, 1]) {
    const v = at(a[i], y),
      w = at(b[i], y);
    face(out, 'roof', [v, w, n, m], up, clay);
    beam(out, 'plaster', at(a[i], y - 0.049), at(b[i], y - 0.049), 0.105, 0.101, t.dimWhite);
    if (lod > 1) {
      const count = Math.ceil(Math.hypot(v[0] - w[0], v[2] - w[2]) / (lod === 3 ? 0.33 : 0.64));
      for (let k = 0; k < count; k++) {
        const u = (k + 0.53) / count;
        const pt = (a, b) => a.map((q, j) => mix(q, b[j], u) + (j === 1 ? 0.022 : 0));
        beam(out, 'roof', pt(v, w), pt(m, n), 0.046, 0.038, k % 13 === 3 ? t.ridge : clay);
      }
    }
  }
  if (lod > 0)
    beam(
      out,
      'roof',
      [m[0], m[1] + 0.041, m[2]],
      [n[0], n[1] + 0.041, n[2]],
      0.128,
      0.101,
      t.ridge,
    );
}
function roofs(out, lod) {
  roof(
    out,
    [
      [streetS[0], streetS[1] + 0.09],
      [streetN[0], streetN[1] + 0.09],
    ],
    [joinS, joinN],
    eave + 0.012,
    peak,
    lod,
    t.clay,
    { street: true },
  );
  roof(out, [startS, startN], [endS, endN], tailEave + 0.014, tailPeak, lod, t.mutedClay);
  // The archive keeps a short inbound kink where the main rear wall meets the service range.
  face(
    out,
    'roof',
    [at(startS, tailEave + 0.013), at(notch, tailEave + 0.013), at(startN, tailEave + 0.013)],
    up,
    t.mutedClay,
  );
  if (lod > 0) {
    const [x, z] = between(center([streetS, streetN]), center([joinS, joinN]), 0.7);
    block(out, 'plaster', x - 0.28, 4.2, z - 0.214, 0.56, 0.99, 0.436, t.white);
    block(out, 'stone', x - 0.33, 5.18, z - 0.27, 0.66, 0.112, 0.55, t.gray);
    block(out, 'roof', x - 0.22, 5.29, z - 0.175, 0.438, 0.094, 0.358, t.ridge);
  }
}
const front = edge(streetS, streetN);
function bell(out, lod) {
  const half = [
    [0, 2.432],
    [0, 2.72],
    [0.032, 2.72],
    [0.062, 2.94],
    [0.109, 3.12],
    [0.162, 3.24],
    [0.199, 3.3],
    [0.202, 3.43],
    [0.25, 3.53],
    [0.292, 3.72],
    [0.324, 3.93],
    [0.343, 4.13],
    [0.346, 4.216],
    [0.372, 4.216],
    [0.375, 4.267],
  ];
  const n = [8, 10, 16, 21][lod];
  const dome = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [0.5 + 0.13 * Math.cos(a), 4.27 + 0.865 * Math.sin(a)];
  });
  const trace = [
    ...half,
    ...dome,
    ...half
      .slice()
      .reverse()
      .map(([u, y]) => [1 - u, y]),
  ];
  front.draw(out, 'plaster', trace, 0.031, t.yellow);
  const inner = edge(streetN, streetS);
  inner.draw(
    out,
    'plaster',
    trace.map(([x, y]) => [1 - x, y]),
    0.122,
    t.limeBack,
  );
  for (let i = 1; i < trace.length; i++) {
    const p = trace[i - 1],
      q = trace[i],
      a = front.p(...p, 0.049),
      b = front.p(...q, 0.049);
    beam(out, 'plaster', a, b, 0.082, 0.12, t.white);
    face(
      out,
      'plaster',
      [a, b, front.p(...q, -0.123), front.p(...p, -0.123)],
      [front.n[0], 0.49, front.n[2]],
      t.dimWhite,
    );
  }
  front.panel(out, 'plaster', 0, 1, 2.395, 2.552, 0.06, t.white);
  for (const [a, b] of [
    [0.002, 0.03],
    [0.971, 0.999],
  ])
    front.panel(out, 'plaster', a, b, 0.3, 2.48, 0.048, t.white);
  front.panel(out, 'plaster', 0.341, 0.659, 4.165, 4.26, 0.06, t.white);
  if (lod > 0) {
    for (const [u, y] of [
      [0.023, 2.73],
      [0.362, 4.247],
      [0.5, 5.14],
      [0.641, 4.247],
      [0.978, 2.73],
    ]) {
      const p = front.p(u, y, 0.03);
      block(out, 'roof', p[0] - 0.049, p[1], p[2] - 0.048, 0.098, 0.082, 0.096, t.ridge);
    }
    const units = lod === 3 ? 44 : 26;
    for (let j = 1; j < units; j++) {
      const u = j / units;
      front.panel(out, 'plaster', u - 0.0031, u + 0.0031, 2.372, 2.404, 0.07, t.dimWhite);
    }
    for (let j = 0; j < 16; j++) {
      const u = mix(0.355, 0.645, (j + 0.5) / 16);
      front.panel(out, 'plaster', u - 0.003, u + 0.003, 4.134, 4.173, 0.066, t.dimWhite);
    }
  }
}
function window(out, f, u, y, w, h, lod, white = true) {
  const a = u - w / 2,
    b = u + w / 2;
  f.panel(
    out,
    'plaster',
    a - 0.024,
    b + 0.024,
    y - 0.056,
    y + h + 0.073,
    0.06,
    white ? t.white : t.limeBack,
  );
  f.panel(
    out,
    'plaster',
    a - 0.006,
    b + 0.006,
    y - 0.025,
    y + h + 0.026,
    0.069,
    white ? t.ochre : t.dimWhite,
  );
  f.panel(out, 'wood', a, b, y, y + h, 0.078, t.wood);
  f.panel(out, 'wood', a + 0.01, b - 0.01, y + 0.06, y + h - 0.062, 0.086, t.dark);
  if (lod > 0) {
    f.panel(out, 'wood', u - 0.0041, u + 0.0041, y + 0.063, y + h - 0.061, 0.101, t.sash);
    f.panel(out, 'wood', a + 0.011, b - 0.011, y + h * 0.51, y + h * 0.55, 0.104, t.sash);
  }
}
function ellipse(out, u, y, xr, yr, d, c, n = 16) {
  const trace = Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n;
    return [u + xr * Math.cos(a), y + yr * Math.sin(a)];
  });
  front.draw(out, 'plaster', trace, d, c);
}
function ornaments(out, lod) {
  const arc = (s, y) =>
    Array.from({ length: lod > 1 ? 14 : 9 }, (_, i) => {
      const n = lod > 1 ? 13 : 8,
        a = Math.PI * (1 - i / n);
      return [0.5 + 0.031 * s * Math.cos(a), y + 0.204 * s * Math.sin(a)];
    });
  front.draw(out, 'plaster', arc(1, 4.408), 0.062, t.white);
  front.draw(out, 'wood', arc(0.74, 4.442), 0.077, t.dark);
  ellipse(out, 0.5, 3.591, 0.039, 0.176, 0.055, t.white);
  ellipse(out, 0.5, 3.591, 0.031, 0.144, 0.063, t.ochre);
  front.panel(out, 'plaster', 0.47, 0.53, 3.54, 3.56, 0.076, t.white);
  front.panel(out, 'plaster', 0.47, 0.53, 3.633, 3.658, 0.075, t.white);
  if (lod > 1) {
    const guides = [
      [0, 1, 1, 1],
      [1, 1, 1, 0.5],
      [1, 0.5, 1, 0],
      [0, 0, 1, 0],
      [0, 0.5, 0, 0],
      [0, 1, 0, 0.5],
      [0, 0.5, 1, 0.5],
    ];
    const date = [
      [1, 2],
      [0, 1, 2, 3, 4, 5, 6],
      [0, 1, 2, 3, 6],
      [1, 2],
    ];
    for (const [i, digit] of date.entries()) {
      const x = 0.478 + i * 0.0115;
      for (const id of digit) {
        const [a, b, c, d] = guides[id];
        beam(
          out,
          'plaster',
          front.p(x + 0.007 * a, 3.572 + b * 0.049, 0.087),
          front.p(x + 0.007 * c, 3.572 + d * 0.049, 0.087),
          0.009,
          0.012,
          t.white,
        );
      }
    }
    for (const [u, y] of [
      [0.408, 4.45],
      [0.593, 4.45],
      [0.5, 4.762],
    ]) {
      const n = lod === 3 ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const a = (2 * Math.PI * i) / n;
        beam(
          out,
          'plaster',
          front.p(u, y, 0.071),
          front.p(u + 0.013 * Math.cos(a), y + 0.063 * Math.sin(a), 0.077),
          0.02,
          0.022,
          t.white,
        );
      }
      ellipse(out, u, y, 0.006, 0.029, 0.079, t.dimWhite, 10);
    }
  }
}
function openings(out, lod) {
  for (const u of [0.335, 0.685]) window(out, front, u, 0.585, 0.154, 1.105, lod);
  for (const u of [0.368, 0.648]) window(out, front, u, 3.026, 0.087, 0.404, lod);
  const side = edge(joinS, streetS),
    yard = edge(endS, startS);
  if (lod > 0) {
    window(out, side, 0.55, 0.63, 0.114, 0.98, lod, false);
    for (const u of [0.244, 0.53, 0.755]) {
      const g = mix(-1.03, -0.39, u);
      yard.panel(out, 'wood', u - 0.044, u + 0.043, g + 0.085, g + 1.82, 0.045, t.wood);
      if (lod > 1)
        yard.panel(out, 'wood', u - 0.003, u + 0.003, g + 0.088, g + 1.78, 0.058, t.dark);
    }
  }
  if (lod === 3) {
    for (const u of [0.335, 0.685]) {
      beam(
        out,
        'wood',
        front.p(u - 0.073, 0.674, 0.146),
        front.p(u + 0.073, 0.674, 0.146),
        0.134,
        0.174,
        t.wood,
      );
      for (let i = 0; i < 8; i++) {
        const p = front.p(u + (i - 3.5) * 0.016, 0.758 + (i % 3) * 0.052, 0.154);
        block(
          out,
          'plaster',
          p[0] - 0.048,
          p[1],
          p[2] - 0.046,
          0.096,
          0.078,
          0.092,
          i % 4 === 0 ? t.leaf : i % 2 ? t.flower : t.petal,
        );
      }
    }
  }
}
function build(out, lod) {
  const o = rotate(out);
  mainWalls(o);
  roofs(o, lod);
  bell(o, lod);
  openings(o, lod);
  ornaments(o, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
