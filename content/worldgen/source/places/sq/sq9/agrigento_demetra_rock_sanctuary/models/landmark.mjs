/** Visible frontage at the rock sanctuary below San Biagio. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: surface('trim', 'stone_limestone_raw', 0.93),
  rock: surface('wall', 'stone_limestone_weathered', 0.96),
  iron: surface('door', 'metal_painted', 0.73, 0.24),
};
const c = palette({
  cream: 'c1ae92',
  honey: 'bea583',
  buff: 'baa686',
  gray: 'bdb2a0',
  ocher: 'b9a88e',
  pale: 'c2b7a3',
  earth: 'b7ad98',
  shadow: '4e473b',
  reveal: '95846c',
  iron: '716354',
});
const colors = [c.cream, c.honey, c.buff, c.gray, c.ocher, c.honey, c.buff];
const cliff = [c.gray, c.earth, c.pale, c.gray, c.ocher, c.pale];
const world = (u, d) => site.front.map((x, i) => x + site.tangent[i] * u + site.forward[i] * d);
const p = (u, y, d) => {
  const [x, z] = world(u, d);
  return [x, y, z];
};
const normal = [site.forward[0], 0, site.forward[1]];
const grade = (u, d) => {
  const i = Math.floor(u),
    j = Math.floor(d),
    a = site.grade[i + 12],
    b = site.grade[i + 13];
  return mix(mix(a[j + 8], a[j + 9], d - j), mix(b[j + 8], b[j + 9], d - j), u - i);
};
const box = (out, slot, u0, u1, d0, d1, y0, y1, tint, seed = 0, wear = 0) => {
  const rectangle = [
    [u0, d0],
    [u1, d0],
    [u1, d1],
    [u0, d1],
  ];
  const ring = (y, top) =>
    rectangle.map(([u, d], i) => {
      const n = top ? (((seed * 7 + i * 9) % 17) * wear) / 17 : 0;
      return p(
        u + (i === 0 || i === 3 ? n : -n),
        typeof y === 'function' ? y(u, d) - n * 0.52 : y - n * 0.52,
        d + (i < 2 ? n : -n),
      );
    });
  loft(out, slot, [ring(y0, false), ring(y1, true)], tint);
};

function course(out, tier, u0, u1, d0, d1, y0, y1, seed, slot = 'ashlar') {
  const period = [4.8, 2.05, 1.35, 0.99][tier];
  const count = Math.max(1, Math.round((u1 - u0) / period));
  const edge = (k) =>
    mix(u0, u1, k / count) +
    (k > 0 && k < count && tier > 0 ? (((seed + k * 13) % 9) - 4) * 0.024 : 0);
  for (let i = 0; i < count; i++) {
    const a = edge(i),
      b = edge(i + 1);
    const n = seed + i * 11,
      tint = (slot === 'ashlar' ? colors : cliff)[n % colors.length] ?? c.gray;
    const gap = tier >= 2 ? 0.019 : 0.006;
    const wear = tier >= 2 ? 0.03 + (n % 5) * 0.008 : 0.012;
    const upper = typeof y1 === 'function' ? y1 : y1 - (n % 7) * 0.006;
    box(out, slot, a + gap, b - gap, d0, d1, y0, upper, tint, n, wear);
  }
}

const portals = [
  [-3.6, -2.35, 0.94, 2.52],
  [1.86, 3.01, 0.98, 2.6],
];
function frontage(out, tier) {
  const rows = [
    [-0.2, 0.34],
    [0.32, 0.95],
    [0.94, 1.44],
    [1.42, 1.98],
    [1.96, 2.52],
    [2.5, 3.03],
    [3.01, 3.48],
    [3.46, 3.85],
  ];
  const edge = [-6.12, 6.12];
  for (const [i, [y0, y1]] of rows.entries()) {
    const openings = portals.filter(([, , bottom, top]) => y0 < top - 0.05 && y1 > bottom + 0.05);
    const cuts = [edge[0], ...openings.flatMap(([a, b]) => [a, b]), edge[1] - (i === 7 ? 0.55 : 0)];
    for (let j = 0; j < cuts.length; j += 2) {
      const [a, b] = cuts.slice(j, j + 2);
      const inset = i * 0.023;
      course(
        out,
        tier,
        a,
        b,
        -0.75,
        -inset,
        y0,
        y1,
        i * 7 + j * 13 + 1,
        i === 0 ? 'rock' : 'ashlar',
      );
    }
  }
  for (const [i, [a, b, lo, hi]] of portals.entries()) {
    const tint = i === 0 ? c.buff : c.cream;
    // Short, closed recesses depict only the depths visible from the forecourt.
    box(out, 'rock', a - 0.12, b + 0.12, -1.33, -1.25, lo - 0.16, hi + 0.19, c.shadow);
    box(out, 'rock', a - 0.12, a + 0.022, -1.26, -0.055, lo - 0.12, hi + 0.16, c.reveal);
    box(out, 'rock', b - 0.022, b + 0.12, -1.26, -0.062, lo - 0.12, hi + 0.16, c.reveal);
    box(out, 'ashlar', a - 0.15, b + 0.15, -0.93, 0.067, lo - 0.13, lo + 0.027, tint, 2, 0.033);
    box(out, 'ashlar', a - 0.28, b + 0.25, -1.15, 0.046, hi, hi + 0.37, tint, 7, 0.059);
    if (i !== 0) continue;
    const bars = [3, 5, 8, 12][tier];
    for (let k = 0; k < bars; k++) {
      const u = mix(a + 0.067, b - 0.067, k / (bars - 1));
      box(out, 'iron', u - 0.018, u + 0.018, -0.31, -0.253, lo + 0.04, hi - 0.04, c.iron);
    }
    for (const h of [lo + 0.065, (lo + hi) * 0.5, hi - 0.062])
      box(out, 'iron', a + 0.04, b - 0.04, -0.331, -0.242, h - 0.029, h + 0.029, c.iron);
  }
  for (const u of [-6.1, 6.1]) {
    const base = (s, d) => grade(s, d) - 0.24;
    box(out, 'rock', u - 0.47, u + 0.45, -2.41, 0.18, base, 1.15, c.earth, 11, 0.078);
    const count = tier === 0 ? 1 : 5;
    for (let j = 0; j < count; j++)
      box(
        out,
        'ashlar',
        u - 0.51 + j * 0.025,
        u + 0.51 - j * 0.02,
        -2.62,
        -0.02,
        0.96 + (j * 2.7) / count,
        0.97 + ((j + 1) * 2.7) / count,
        colors[j + 1],
        j + 2,
        0.08,
      );
  }
}

function rockPatch(out, tier) {
  const xs = [-9, -7.6, -6.24, -5.16, -3.25, -1.72, 0.42, 2.11, 3.65, 5.57, 7.02, 8.6];
  const top = [3.47, 5.46, 6.45, 6.07, 6.63, 6.92, 7.24, 6.52, 6.98, 6.16, 5.37, 3.36];
  const band = [-1.4, 0.9, 2.72, 3.96, 5.12];
  const levels = tier === 0 ? [0, 1, 2, 4] : [0, 1, 2, 3, 4];
  const lip = (i, row) => {
    const u = xs[i],
      s = i === 0 || i === xs.length - 1;
    const d = [-1.88, -1.98, -1.89, -1.45, -2.01][row] + (((i * 19 + row * 13) % 13) - 6) * 0.106;
    return [
      u,
      s
        ? mix(grade(u, -2) - 0.35, top[i], (row + 0.04) / 4)
        : Math.min(top[i] - 0.05, band[row] + (((i * 23 + row * 13) % 17) - 8) * 0.054),
      d,
    ];
  };
  // The north rock mouth is an open faceted reveal through one segment of the visible cliff.
  const hole = [lip(1, 1), lip(1, 2), lip(2, 2), lip(2, 1)];
  const tri = (pts, i) =>
    face(
      out,
      'rock',
      pts.map((a) => p(...a)),
      normal,
      cliff[i % cliff.length],
    );
  const panel = (a, b, c, d, i) => {
    tri([a, b, c], i);
    tri([a, c, d], i + 2);
  };
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 1; j < levels.length; j++) {
      const l = levels[j - 1],
        h = levels[j],
        a = lip(i, l),
        b = lip(i + 1, l),
        c1 = lip(i + 1, h),
        d = lip(i, h);
      if (i === 1 && l === 1) continue;
      if (tier >= 2 && l >= 2) {
        const ridge = (a, b, k) =>
          a.map((v, m) => mix(v, b[m], 0.45) + (m === 2 ? ((k % 3) - 1) * 0.21 : 0));
        const ma = ridge(a, d, i),
          mb = ridge(b, c1, i + 1);
        panel(a, b, mb, ma, i + j * 2);
        panel(ma, mb, c1, d, i + j * 2 + 2);
      } else panel(a, b, c1, d, i + j * 2);
    }
    const crown = (j) => [xs[j], top[j], -2.8 + (j % 3) * 0.16];
    const middle = (j) => [xs[j], mix(top[j], grade(xs[j], -6.5), 0.43), -4.6];
    const back = (j) => [xs[j], grade(xs[j], -6.5) - 0.16, -6.5];
    const up = [0, 1, 0];
    for (const [j, [a, b]] of [
      [lip(i, 4), lip(i + 1, 4)],
      [crown(i), crown(i + 1)],
      [middle(i), middle(i + 1)],
    ].entries()) {
      const next = [crown, middle, back][j];
      for (const pts of [
        [a, b, next(i + 1)],
        [a, next(i + 1), next(i)],
      ])
        face(
          out,
          'rock',
          pts.map((q) => p(...q)),
          up,
          cliff[(i + j) % cliff.length],
        );
    }
  }
  const lining = hole.map(([u, y, d], i) => [
    u + ([0, 1].includes(i) ? 0.14 : -0.12),
    y + (i % 3 === 0 ? 0.1 : -0.12),
    d - 1.34,
  ]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    panel(hole[i], hole[j], lining[j], lining[i], i + 3);
  }
  face(
    out,
    'rock',
    lining.map((q) => p(...q)),
    normal,
    c.shadow,
  );
  for (const i of [0, xs.length - 1]) {
    const u = xs[i],
      endNormal = site.tangent.map((x) => (i === 0 ? -x : x)),
      outward = [endNormal[0], 0, endNormal[1]];
    const end = [
      ...levels.map((row) => lip(i, row)),
      [u, top[i], -2.8 + (i % 3) * 0.16],
      [u, mix(top[i], grade(u, -6.5), 0.43), -4.6],
      [u, grade(u, -6.5) - 0.16, -6.5],
    ];
    const foot = [u, grade(u, -4) - 0.41, -4];
    for (let j = 1; j < end.length; j++)
      face(
        out,
        'rock',
        [foot, end[j - 1], end[j]].map((q) => p(...q)),
        outward,
        c.gray,
      );
  }
  const ledges = [
    [-7.6, -6.95, 4.62],
    [-4.65, -2.51, 4.77],
    [-2.31, -0.68, 4.96],
    [-0.75, 1.89, 5.06],
    [2.4, 4.82, 4.73],
    [5.12, 6.51, 4.45],
  ];
  for (const [i, [a, b, y]] of ledges.entries())
    if (tier > 0 || (i >= 3 && i % 2 === 1))
      box(out, 'rock', a, b, -2.6, -1.39, y - 0.28, y, cliff[i], i + 12, 0.22);
}

function forecourt(out, tier) {
  // Individual courses sit on the pre-existing slope. Open enclosure floor and treads are visible.
  const floor = (u, d) => grade(u, d) + 0.16;
  const ground = (u, d) => grade(u, d) - 0.29;
  for (const [i, [u0, u1, d0, d1, h]] of [
    [-5.9, 5.96, 0.28, 1.03, 0.25],
    [-5.15, 4.75, 1.05, 1.84, 0.17],
    [-6.53, -0.48, 2.21, 3.2, 0.2],
    [0.28, 4.78, 2.03, 3.23, 0.2],
  ].entries())
    course(out, tier, u0, u1, d0, d1, ground, (u, d) => floor(u, d) + h, 18 + i, 'rock');
  for (const [i, [u0, u1, d0, d1, h]] of [
    [-5.9, -3.77, 1.95, 2.91, 0.48],
    [-2.7, -1.31, 1.95, 2.92, 0.54],
    [0.64, 2.11, 2.23, 3.42, 0.49],
    [2.66, 4.47, 2.04, 3.24, 0.44],
  ].entries()) {
    if (tier === 0) continue;
    for (const [u, v] of [
      [u0, u0 + 0.21],
      [u1 - 0.22, u1],
    ])
      box(out, 'ashlar', u, v, d0, d1, ground, (a, d) => floor(a, d) + h, c.buff, i + 3, 0.05);
    for (const [a, b] of [
      [d0, d0 + 0.2],
      [d1 - 0.19, d1],
    ])
      box(
        out,
        'ashlar',
        u0 + 0.2,
        u1 - 0.2,
        a,
        b,
        ground,
        (u, d) => floor(u, d) + h,
        c.gray,
        i + 6,
        0.065,
      );
  }
  for (const [i, [u, d, dx, dz, height]] of [
    [-6.2, 7.82, 1.01, 0.99, 1.22],
    [-3.52, 8.94, 0.67, 0.84, 1.52],
    [-1.64, 9.66, 0.62, 0.81, 1.41],
    [0.2, 10.33, 0.67, 0.8, 1.57],
    [2.54, 10.82, 0.94, 1.02, 1.36],
    [4.18, 10.96, 1.44, 1.16, 0.78],
  ].entries()) {
    const stem = (u, d) => grade(u, d) + height;
    box(
      out,
      'ashlar',
      u - dx * 0.5,
      u + dx * 0.5,
      d - dz * 0.5,
      d + dz * 0.5,
      ground,
      stem,
      colors[(i + 1) % colors.length],
      i + 5,
      0.127,
    );
  }
  for (const [i, [u, d, span, h]] of [
    [-5.13, 8.42, 2.65, 0.7],
    [-2.8, 9.69, 1.88, 0.65],
    [-0.55, 10.22, 1.67, 0.61],
    [1.9, 10.91, 2.29, 0.62],
    [4.42, 11.6, 2.75, 0.38],
  ].entries()) {
    const hi = (u, d) => grade(u, d) + h;
    course(
      out,
      tier,
      u - span * 0.5,
      u + span * 0.5,
      d - 0.62,
      d + 0.5,
      ground,
      hi,
      i + 21,
      i % 3 === 0 ? 'rock' : 'ashlar',
    );
  }
  const basalRuns = [
    [-6.5, -2.4, 8.89],
    [-2.36, 0.72, 10.18],
    [0.75, 3.94, 11.0],
    [3.98, 5.65, 11.68],
  ];
  for (const [i, [u0, u1, d]] of basalRuns.entries()) {
    const crest = (u, d) => grade(u, d) + 0.31;
    course(out, tier, u0, u1, d - 0.56, d + 0.59, ground, crest, 23 + i, 'ashlar');
  }
  for (const [i, [u, d, h]] of [
    [6.72, 1.21, 0.86],
    [6.91, 1.96, 0.65],
    [7.04, 2.76, 0.46],
    [7.18, 3.5, 0.26],
  ].entries())
    box(
      out,
      'rock',
      u - 0.6,
      u + 0.62,
      d - 0.4,
      d + 0.39,
      ground,
      (u, d) => grade(u, d) + h,
      c.pale,
      i * 7 + 2,
      0.105,
    );
}

function build(out, tier) {
  rockPatch(out, tier);
  frontage(out, tier);
  forecourt(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
export const buildMaster = buildCloseup;
