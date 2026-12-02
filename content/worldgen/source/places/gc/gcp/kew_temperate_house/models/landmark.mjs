import { readFileSync } from 'node:fs';
import {
  extrude,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const surface = (slot, graph) => ({ slot, graph, tint: 'multiply' });
export const surfaces = {
  foundation: surface('foundation', 'stone_limestone_weathered'),
  stucco: surface('wall', 'plaster_lime'),
  iron: surface('trim', 'metal_painted'),
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.38, metallic: 0.052 },
};
const color = {
  stone: rgb('c4b8a4'),
  sill: rgb('d8cbb4'),
  stucco: rgb('e4ddcd'),
  iron: rgb('e5e8e0'),
  deep: rgb('9babae'),
  bronze: rgb('ae8b56'),
  dark: rgb('52605b'),
  wall: ['596f66', '64756f', '607576', '677a74', '606f68', '697c80', '66796a'].map(rgb),
  roof: ['8698ab', '92a2b1', '7d91a3', '91a0ae', '9aabb8', '879aac', '8fa3b7'].map(rgb),
};
const { longitudinal, front } = site.axes;
const {
  foundationBottom,
  sillElevation,
  mainRange,
  mainCornice,
  mainRidge,
  northWing,
  southWing,
  octagons,
  thresholds,
  eastStairToePavementAllowance,
} = site.fit;
const p = ([u, y, v]) => [
  u * longitudinal[0] + v * front[0],
  y,
  u * longitudinal[1] + v * front[1],
];
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normal = (q, expect) => {
  const n = cross(sub(q[1], q[0]), sub(q[2], q[0]));
  const sign = n.reduce((sum, x, i) => sum + x * expect[i], 0) >= 0 ? 1 : -1;
  const l = Math.hypot(...n);
  return n.map((x) => (x * sign) / l);
};
function face(out, slot, q, expect, tone) {
  const n = normal(q, expect);
  const facing = cross(sub(q[1], q[0]), sub(q[2], q[0])).reduce((sum, x, i) => sum + x * n[i], 0);
  const points = (facing > 0 ? q.toReversed() : q).map(p);
  if (q.length === 3) tri(out, slot, ...points, tone);
  else quad4(out, slot, ...points, tone);
}
const rect = ([u0, u1, v0, v1], y) => [
  [u0, y, v0],
  [u1, y, v0],
  [u1, y, v1],
  [u0, y, v1],
];
const inset = ([u0, u1, v0, v1], u, v) => [u0 + u, u1 - u, v0 + v, v1 - v];
const toXZ = (point) => {
  const [x, , z] = p(point);
  return [x, z];
};
function slab(out, slot, ring, bottom, top, tone) {
  extrude(out, slot, ring.map(toXZ), bottom, top, tone, { top: false });
  const cap = ring.map(([u, , v]) => [u, top, v]);
  for (let i = 1; i < cap.length - 1; i++) {
    face(out, slot, [cap[0], cap[i], cap[i + 1]], [0, 1, 0], tone);
  }
}
function sill(out, r, y = 0.66, tier = 1) {
  slab(out, 'foundation', rect(r, y), foundationBottom, y - 0.08, color.stone);
  if (tier > 0) slab(out, 'foundation', rect(inset(r, -0.065, -0.065), y), y - 0.08, y, color.sill);
}
function bilinear(q, u, v) {
  return mix(mix(q[0], q[1], u), mix(q[3], q[2], u), v);
}
function patch(out, slot, q, n, u0, u1, v0, v1, off, tone) {
  const verts = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ].map(([u, v]) => bilinear(q, u, v).map((x, i) => x + n[i] * off));
  face(out, slot, verts, n, tone);
}
const ext = (a, b, c, d) => [a, b, c, d];
function belt(out, lower, upper, tone, slot = 'iron') {
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    const q = ext(lower[i], lower[j], upper[j], upper[i]);
    const n = normal(q, [lower[j][2] - lower[i][2], 0, lower[i][0] - lower[j][0]]);
    face(out, slot, q, n, tone);
  }
}
function segmented(out, lower, upper, columns, rows, tier, type) {
  const isRoof = type === 'roof',
    palette = isRoof ? color.roof : color.wall;
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    const q = ext(lower[i], lower[j], upper[j], upper[i]);
    const n = normal(
      q,
      isRoof ? [0, 1, 0] : [lower[j][2] - lower[i][2], 0, lower[i][0] - lower[j][0]],
    );
    const count = columns[i];
    const width = Math.hypot(...sub(q[0], q[1])) * 0.5 + Math.hypot(...sub(q[3], q[2])) * 0.5;
    const height = Math.hypot(...sub(q[0], q[3]));
    const frame = Math.min(0.19, ([0.164, 0.123, 0.081, 0.055][tier] * count) / width);
    if (tier === 0) {
      face(out, 'glazing', q, n, palette[i % palette.length]);
      if (!isRoof && q[0][1] > 5) {
        patch(out, 'iron', q, n, 0, 1, 0.91, 1, 0.05, color.iron);
        for (let k = 2; k < count; k += 2)
          patch(out, 'iron', q, n, k / count, k / count + 0.01, 0, 1, 0.034, color.iron);
      }
      continue;
    }
    for (let col = 0; col < count; col++) {
      const from = col / count,
        to = (col + 1) / count;
      for (let row = 0; row < rows; row++) {
        const a = row / rows,
          b = (row + 1) / rows;
        patch(
          out,
          'glazing',
          q,
          n,
          from,
          to,
          a,
          b,
          0,
          palette[(col * 3 + i + row * 5) % palette.length],
        );
      }
      const band = from + frame / count;
      patch(out, 'iron', q, n, from, band, 0, 1, 0.036, color.iron);
      if (tier >= 2 && !isRoof) {
        patch(
          out,
          'iron',
          q,
          n,
          (from + to) * 0.5,
          (from + to) * 0.5 + 0.022 / width,
          0,
          1,
          0.047,
          color.iron,
        );
      }
    }
    const bandHeight = Math.min(0.1, [0.14, 0.12, 0.075, 0.045][tier] / height);
    for (let row = 0; row < rows; row++) {
      patch(out, 'iron', q, n, 0, 1, row / rows, row / rows + bandHeight, 0.052, color.iron);
    }
    patch(out, 'iron', q, n, 0, 1, 1 - bandHeight, 1, 0.057, color.iron);
  }
}
function arcadeFace(out, q, n, count, tier, paneColor) {
  const width = Math.hypot(...sub(q[0], q[1]));
  face(out, 'glazing', q, n, paneColor);
  if (tier === 0) {
    patch(out, 'stucco', q, n, 0, 1, 0.86, 1, 0.08, color.stucco);
    for (let k = 0; k < count; k++)
      patch(
        out,
        'stucco',
        q,
        n,
        k / count,
        k / count + Math.min(0.12, 0.37 / width),
        0,
        1,
        0.095,
        color.stucco,
      );
    return;
  }
  for (let k = 0; k < count; k++) {
    const a = k / count,
      b = (k + 1) / count;
    const pier = Math.min(0.22, (0.34 * count) / width) / count;
    patch(out, 'stucco', q, n, a, a + pier, 0, 1, 0.09, color.stucco);
    patch(out, 'stucco', q, n, b - pier, b, 0, 1, 0.09, color.stucco);
    const arch = tier === 1 ? [0.81, 0.92, 0.81] : [0.8, 0.888, 0.918, 0.888, 0.8];
    const arcU = arch.map(
      (_, index) => a + pier + ((b - a - 2 * pier) * index) / (arch.length - 1),
    );
    for (let s = 1; s < arch.length; s++) {
      const u0 = arcU[s - 1],
        u1 = arcU[s];
      const shape = [
        bilinear(q, u0, arch[s - 1]),
        bilinear(q, u1, arch[s]),
        bilinear(q, u1, 1),
        bilinear(q, u0, 1),
      ].map((v) => v.map((x, k) => x + n[k] * 0.064));
      face(out, 'stucco', shape, n, color.stucco);
    }
    const bars = [1, 1, 4, 6][tier];
    for (let bIndex = 1; bIndex <= bars; bIndex++) {
      const x = a + pier + ((b - a - 2 * pier) * bIndex) / (bars + 1),
        thickness = [0.16, 0.1, 0.058, 0.04][tier] / width;
      patch(out, 'iron', q, n, x, x + thickness, 0, 0.85, 0.045, color.iron);
    }
    if (tier >= 2) patch(out, 'iron', q, n, a + pier, b - pier, 0.65, 0.665, 0.046, color.iron);
  }
}
function arcade(out, base, top, counts, tier) {
  for (let i = 0; i < base.length; i++) {
    const j = (i + 1) % base.length;
    const q = ext(base[i], base[j], top[j], top[i]);
    const n = normal(q, [base[j][2] - base[i][2], 0, base[i][0] - base[j][0]]);
    arcadeFace(out, q, n, counts[i], tier, color.wall[(i + 2) % color.wall.length]);
  }
}
function hipped(out, r, y0, y1, hip, tier, counts) {
  const ring = rect(r, y0);
  const [u0, u1, v0, v1] = r;
  const v = (v0 + v1) * 0.5;
  const crown = [
    [u0 + hip, y1, v - 0.28],
    [u1 - hip, y1, v - 0.28],
    [u1 - hip, y1, v + 0.28],
    [u0 + hip, y1, v + 0.28],
  ];
  segmented(out, ring, crown, counts, [2, 1, 5, 7][tier], tier, 'roof');
  slab(out, 'iron', crown, y1 - 0.033, y1 + 0.1, color.deep);
  if (tier >= 2) {
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const n = normal([ring[i], ring[j], crown[j]], [0, 1, 0]);
      const delta = i % 2 ? 0.063 : 0.047;
      const a = ring[i].map((x, k) => x + n[k] * 0.09),
        b = crown[i].map((x, k) => x + n[k] * 0.09);
      face(
        out,
        'iron',
        [
          a,
          b,
          [b[0] + delta, b[1] + 0.055, b[2] + delta],
          [a[0] + delta, a[1] + 0.055, a[2] + delta],
        ],
        n,
        color.iron,
      );
    }
  }
  if (tier >= 2) {
    const rail = [u0 + hip, u1 - hip, v - 0.02, v + 0.02];
    slab(out, 'iron', rect(rail, y1 + 0.39), y1 + 0.34, y1 + 0.39, color.dark);
    const span = rail[1] - rail[0],
      count = Math.max(4, Math.round(span / 0.59));
    for (let i = 0; i <= count; i++) {
      const u = rail[0] + (span * i) / count;
      face(
        out,
        'iron',
        [
          [u, y1 + 0.075, v],
          [u + 0.035, y1 + 0.075, v],
          [u + 0.035, y1 + 0.43, v],
          [u, y1 + 0.43, v],
        ],
        [0, 0, 1],
        color.dark,
      );
      face(
        out,
        'iron',
        [
          [u, y1 + 0.075, v],
          [u, y1 + 0.43, v],
          [u + 0.035, y1 + 0.43, v],
          [u + 0.035, y1 + 0.075, v],
        ],
        [0, 0, -1],
        color.dark,
      );
    }
  }
}
function range(out, r, tier, main) {
  const paneCounts = main
    ? [
        [6, 4, 6, 4],
        [8, 4, 8, 4],
        [27, 13, 27, 13],
        [42, 21, 42, 21],
      ][tier]
    : [
        [3, 2, 3, 2],
        [4, 2, 4, 2],
        [12, 6, 12, 6],
        [20, 10, 20, 10],
      ][tier];
  const bays =
    tier < 2 ? (main ? [4, 2, 4, 2] : [2, 1, 2, 1]) : main ? [13, 8, 13, 8] : [9, 5, 9, 5];
  const eave = main ? mainCornice : 4.6;
  const leanUpper = main ? 9.94 : 7.0;
  const clerestoryTop = main ? 13.08 : 8.67;
  const roofTop = main ? mainRidge : 11.45;
  const clerestory = inset(r, main ? 5.5 : 3.05, main ? 8.95 : 4.0);
  sill(out, r, sillElevation, tier);
  arcade(out, rect(r, sillElevation), rect(r, eave), bays, tier);
  slab(out, 'stucco', rect(inset(r, -0.17, -0.17), eave), eave - 0.16, eave + 0.09, color.stucco);
  segmented(
    out,
    rect(inset(r, -0.12, -0.12), eave + 0.08),
    rect(clerestory, leanUpper),
    paneCounts,
    [1, 1, 4, 5][tier],
    tier,
    'roof',
  );
  segmented(
    out,
    rect(clerestory, leanUpper),
    rect(clerestory, clerestoryTop),
    paneCounts,
    [1, 1, 2, 3][tier],
    tier,
    'wall',
  );
  hipped(
    out,
    inset(clerestory, -0.08, -0.08),
    clerestoryTop,
    roofTop,
    main ? 10.1 : 6.25,
    tier,
    paneCounts,
  );
}
function octagon(u, v, r, y) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 4;
    return [u + Math.cos(a) * r, y, v + Math.sin(a) * r];
  });
}
function pavilion(out, [u, v, r], tier) {
  const ring = (ratio, y) => octagon(u, v, r * ratio, y);
  slab(out, 'foundation', ring(1, sillElevation), foundationBottom, sillElevation, color.stone);
  arcade(out, ring(1, sillElevation), ring(1, 4.7), Array(8).fill(1), tier);
  slab(out, 'stucco', ring(1.021, 4.8), 4.55, 4.79, color.stucco);
  const counts = Array(8).fill([1, 2, 6, 10][tier]);
  segmented(out, ring(1.02, 4.78), ring(0.62, 7.51), counts, [1, 1, 4, 6][tier], tier, 'roof');
  segmented(out, ring(0.62, 7.51), ring(0.62, 9.36), counts, [1, 1, 2, 3][tier], tier, 'wall');
  segmented(out, ring(0.645, 9.36), ring(0.06, 11.88), counts, [1, 1, 4, 6][tier], tier, 'roof');
  slab(out, 'iron', ring(0.064, 11.88), 11.84, 12.0, color.deep);
  if (tier >= 1) slab(out, 'iron', ring(0.014, 12.53), 11.99, 12.53, color.iron);
}
function links(out, tier) {
  for (const [a, b, v] of [
    [-53.2, -48.3, -0.72],
    [-36, -31.5, -0.3],
    [31.8, 37.5, 0.2],
    [47.2, 54.8, 0.35],
  ]) {
    const r = [a, b, v - 1.78, v + 1.78];
    if (tier < 2) {
      slab(out, 'stucco', rect(r, 4.53), foundationBottom, 4.53, color.stucco);
      continue;
    }
    sill(out, r, sillElevation, tier);
    const eave = 3.96;
    segmented(out, rect(r, sillElevation), rect(r, eave), [4, 2, 4, 2], 1, tier, 'wall');
    hipped(out, r, eave, 4.89, 1.1, tier, [2, 1, 2, 1]);
  }
}
function urn(out, u, y, v, tier, statue = false) {
  const n = tier >= 2 ? 6 : 4;
  const ring = (r, h) =>
    Array.from({ length: n }, (_, i) => [
      u + r * Math.cos((i * 2 * Math.PI) / n),
      y + h,
      v + r * Math.sin((i * 2 * Math.PI) / n),
    ]);
  const k = statue ? 1.28 : 0.78;
  const sections = statue
    ? [
        [0.37, 0],
        [0.34, 0.25],
        [0.19, 0.43],
        [0.19, 0.83],
        [0.27, 1.1],
        [0.12, 1.3],
        [0.12, 1.51],
      ]
    : [
        [0.31, 0],
        [0.34, 0.17],
        [0.17, 0.32],
        [0.3, 0.51],
        [0.34, 0.68],
        [0.15, 0.83],
      ];
  for (let i = 1; i < sections.length; i++) {
    const [r0, h0] = sections[i - 1],
      [r1, h1] = sections[i];
    belt(out, ring(r0 * k, h0 * k), ring(r1 * k, h1 * k), color.bronze, 'foundation');
  }
  const [r, h] = sections.at(-1);
  slab(out, 'foundation', ring(r * k, h * k), y + h * k - 0.025, y + h * k, color.bronze);
}
function portal(out, tier, side) {
  const east = side > 0;
  const x0 = east ? -5.6 : -5.1,
    x1 = east ? 6.1 : 6.1;
  const junction = east ? 20.92 : -20.5,
    faceV = east ? 26.0 : -23.87;
  const apron = east ? thresholds.eastStepToe : thresholds.westStepToe;
  const footprint = [x0, x1, Math.min(junction, faceV), Math.max(junction, faceV)];
  const top = east ? 7.03 : 6.6;
  const [u0, u1, v0, v1] = footprint;
  sill(out, footprint, sillElevation, tier);
  if (tier === 0) {
    const base = rect(footprint, sillElevation),
      upper = rect(footprint, top);
    arcade(out, base, upper, [3, 1, 3, 1], tier);
    slab(out, 'iron', upper, top, top + 0.19, color.deep);
    const x = (x0 + x1) * 0.5,
      n = [0, 0, side],
      v = faceV + 0.08 * side;
    face(
      out,
      'stucco',
      [
        [x - 2.2, top + 0.2, v],
        [x + 2.2, top + 0.2, v],
        [x, top + 1.65, v],
      ],
      n,
      color.stucco,
    );
    return;
  }
  const sideRects = [
    [u0, u0 + 0.52, v0, v1],
    [u1 - 0.52, u1, v0, v1],
  ];
  for (const r of sideRects)
    slab(out, 'stucco', rect(r, sillElevation), sillElevation, top, color.stucco);
  const fp = [x0, x1, faceV - 0.16, faceV + 0.16];
  slab(out, 'stucco', rect(fp, top), top - 0.83, top, color.stucco);
  slab(out, 'iron', rect(inset(footprint, -0.16, -0.16), top), top, top + 0.19, color.deep);
  const windows = [x0 + 0.55, -1.55, 1.67, x1 - 0.55];
  const frontPanel = [
    [x0, sillElevation, faceV],
    [x1, sillElevation, faceV],
    [x1, top - 0.75, faceV],
    [x0, top - 0.75, faceV],
  ];
  const n = [0, 0, side];
  for (let i = 1; i < windows.length; i++) {
    const a = windows[i - 1],
      b = windows[i],
      center = (a + b) * 0.5;
    const bottom = i === 2 ? sillElevation : sillElevation + 0.39;
    const panel = [
      [a, bottom, faceV],
      [b, bottom, faceV],
      [b, top, faceV],
      [a, top, faceV],
    ];
    arcadeFace(out, panel, n, 1, tier, color.wall[i]);
    if (i === 2) {
      const door = [
        [center - 0.86, bottom, faceV + 0.08 * side],
        [center + 0.86, bottom, faceV + 0.08 * side],
        [center + 0.86, 4.28, faceV + 0.08 * side],
        [center - 0.86, 4.28, faceV + 0.08 * side],
      ];
      face(out, 'glazing', door, n, color.dark);
      patch(out, 'iron', door, n, 0.48, 0.52, 0, 1, 0.025, color.iron);
    }
  }
  patch(out, 'stucco', frontPanel, n, 0, 1, 0, 0.046, 0.085, color.sill);
  for (const u of [x0 + 0.56, -1.58, 1.67, x1 - 0.52]) {
    const f = [u - 0.29, u + 0.29, faceV - 0.17, faceV + 0.18];
    slab(out, 'stucco', rect(f, top + 0.03), sillElevation, top + 0.03, color.stucco);
    if (tier >= 2) urn(out, u, top + 0.19, faceV - 0.06 * side, tier, Math.abs(u) < 2 && east);
  }
  const ped0 = [-2.2, top + 0.14, faceV + 0.012 * side],
    ped1 = [2.2, top + 0.14, faceV + 0.012 * side],
    peak = [0.07, top + 1.66, faceV + 0.012 * side];
  const back = [ped0, ped1, peak].map(([u, y, v]) => [u, y, v - 0.47 * side]);
  face(out, 'stucco', [ped0, ped1, peak], n, color.stucco);
  face(out, 'stucco', back, [0, 0, -side], color.stucco);
  face(out, 'iron', [ped0, peak, back[2], back[0]], [0, 1, 0], color.deep);
  face(out, 'iron', [peak, ped1, back[1], back[2]], [0, 1, 0], color.deep);
  if (tier >= 2) {
    const fan = [
      [-1.4, top + 0.29, faceV + 0.039 * side],
      [1.4, top + 0.29, faceV + 0.039 * side],
      [0, top + 1.36, faceV + 0.039 * side],
    ];
    face(out, 'glazing', fan, n, color.wall[3]);
    for (let k = -3; k <= 3; k++) {
      const u = k * 0.25;
      face(
        out,
        'iron',
        [
          [u - 0.045, top + 0.3, faceV + 0.061 * side],
          [u + 0.045, top + 0.3, faceV + 0.061 * side],
          [u * 0.5 + 0.05, top + 1.03 - Math.abs(k) * 0.072, faceV + 0.061 * side],
          [u * 0.5 - 0.05, top + 1.03 - Math.abs(k) * 0.072, faceV + 0.061 * side],
        ],
        n,
        color.iron,
      );
    }
  }
  const steps = tier === 0 ? 3 : 6;
  for (let i = 0; i < steps; i++) {
    const v = apron[1] + ((faceV - apron[1]) * i) / steps;
    const w = apron[1] + ((faceV - apron[1]) * (i + 1)) / steps;
    const stepFraction = (i + 1) / steps;
    const toe = apron[2] + (east ? eastStairToePavementAllowance : 0);
    const y = toe + (sillElevation - toe) * stepFraction;
    slab(
      out,
      'foundation',
      rect([x0 + 0.2, x1 - 0.16, Math.min(v, w), Math.max(v, w)], y),
      Math.min(foundationBottom, apron[2] - 0.12),
      y,
      color.sill,
    );
  }
}
function endLobbies(out, tier) {
  for (const [sen, b, e, v] of [
    [-1, -91.0, -87, -0.87],
    [1, 88.3, 91.0, 0.59],
  ]) {
    const r = [b, e, v - 2.22, v + 2.22];
    if (tier < 2) {
      slab(out, 'stucco', rect(r, 3.8), foundationBottom, 3.8, color.stucco);
      continue;
    }
    sill(out, r, sillElevation, tier);
    segmented(out, rect(r, sillElevation), rect(r, 3.78), [2, 3, 2, 3], 1, tier, 'wall');
    hipped(out, inset(r, -0.06, -0.06), 3.78, 4.57, 0.63, tier, [2, 1, 2, 1]);
    const u = sen > 0 ? e : b;
    const step = [u + sen * 0.75, u].sort((a, b) => a - b);
    for (let i = 0; i < 2; i++) {
      const a = step[0] + ((step[1] - step[0]) * i) / 2,
        b = step[0] + ((step[1] - step[0]) * (i + 1)) / 2;
      slab(
        out,
        'foundation',
        rect([a, b, v - 1.47, v + 1.47], 0),
        foundationBottom,
        i === (sen > 0 ? 0 : 1) ? 0.43 : 0.22,
        color.sill,
      );
    }
  }
}
function build(out, tier) {
  range(out, mainRange, tier, true);
  range(out, northWing, tier, false);
  range(out, southWing, tier, false);
  for (const octagon of octagons) pavilion(out, octagon, tier);
  links(out, tier);
  portal(out, tier, 1);
  portal(out, tier, -1);
  endLobbies(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
