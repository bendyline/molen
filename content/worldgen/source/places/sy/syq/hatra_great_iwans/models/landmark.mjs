import {
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../iwan-plan.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  limestone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.98 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  paving: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.98 },
};

const [X, Z] = plan.axis;
const F = facade([0, 0], X);
const P = F.P;
const ground = 0.92;
const base = -5.55;
const south = plan.wallRing[5][0];
const north = plan.wallRing[0][0];
const limestone = rgb('c7ab83');
const warm = rgb('b79770');
const shadowStone = rgb('a48a6c');
const capStone = rgb('c5ac87');
const lightStone = rgb('dbc3a0');
const rubbleStone = rgb('b39a78');
const tone = (c, m) => c.map((v) => v * m);
const noise = (i, j) => ((((i * 619 + j * 6197 + 1377) % 9973) + 9973) % 9973) / 9972;
const box = (out, slot, x0, x1, y0, y1, z0, z1, c) => fbox(out, slot, F, x0, x1, y0, y1, z0, z1, c);
const top = (out, slot, x0, x1, y, z0, z1, c) =>
  quad4(out, slot, P(x0, y, z1), P(x1, y, z1), P(x1, y, z0), P(x0, y, z0), c);

const openings = [
  {
    left: -35.9,
    right: -24.0,
    u: -29.95,
    low: [0.92, 4.62, 3.3, 2.62],
    high: [9.25, 14.72, 3.65, 3.1],
    height: 19.13,
    depth: 2.46,
  },
  {
    left: -24.0,
    right: -9.25,
    u: -16.7,
    low: [0.92, 8.5, 5.25, 6.43],
    height: 19.45,
    depth: 9.4,
    major: true,
  },
  {
    left: -9.25,
    right: 0.9,
    u: -4.27,
    low: [0.92, 4.36, 2.77, 2.65],
    high: [8.63, 13.96, 3.29, 3.0],
    height: 18.94,
    depth: 2.35,
  },
  {
    left: 0.9,
    right: 9.78,
    u: 5.34,
    low: [0.92, 4.14, 2.49, 2.5],
    high: [8.35, 13.63, 3.0, 3.13],
    height: 18.9,
    depth: 2.48,
  },
  {
    left: 9.78,
    right: 22.1,
    u: 15.86,
    low: [0.92, 8.8, 4.82, 6.16],
    height: 18.61,
    depth: 10.2,
    major: true,
  },
  { left: 22.1, right: 30.1, u: 25.8, low: [0.92, 4.76, 2.53, 2.87], height: 11.0, depth: 4.5 },
  { left: 30.1, right: 40.0, u: 35.02, low: [0.92, 6.04, 3.65, 3.68], height: 12.58, depth: 6.1 },
  { left: 40.0, right: north, u: 44.48, low: [0.92, 5.57, 3.37, 3.48], height: 11.68, depth: 5.1 },
];

const profile = (half, rise, count) => roundArch(1, count).map(([x, y]) => [x * half, y * rise]);

function band(out, u, low, spring, half, rise, height, front, back, count, c, coarse) {
  const path = profile(half, rise, count);
  for (let j = 0; j < count; j++) {
    const [x0, y0] = path[j],
      [x1, y1] = path[j + 1];
    const a = u + x0,
      b = u + x1,
      aY = spring + y0,
      bY = spring + y1;
    quad4(
      out,
      'ashlar',
      P(a, aY, front),
      P(b, bY, front),
      P(b, height, front),
      P(a, height, front),
      c,
    );
    if (!coarse)
      quad4(
        out,
        'ashlar',
        P(b, bY, back),
        P(a, aY, back),
        P(a, height, back),
        P(b, height, back),
        tone(c, 0.92),
      );
    quad4(
      out,
      'limestone',
      P(b, bY, front),
      P(a, aY, front),
      P(a, aY, back),
      P(b, bY, back),
      tone(c, 0.91),
    );
  }
  quad4(
    out,
    'ashlar',
    P(u - half, height, front),
    P(u + half, height, front),
    P(u + half, height, back),
    P(u - half, height, back),
    capStone,
  );
  quad4(
    out,
    'limestone',
    P(u - half, low, front),
    P(u - half, spring, front),
    P(u - half, spring, back),
    P(u - half, low, back),
    tone(c, 0.93),
  );
  quad4(
    out,
    'limestone',
    P(u + half, spring, front),
    P(u + half, low, front),
    P(u + half, low, back),
    P(u + half, spring, back),
    tone(c, 0.93),
  );
}

function archRing(out, u, opening, width, front, step, wedges) {
  const [low, spring, half, rise] = opening;
  const inner = profile(half, rise, step),
    outer = profile(half + width, rise + width, step);
  for (let j = 0; j < step; j++) {
    const [a, b] = inner[j],
      [c, d] = inner[j + 1],
      [g, h] = outer[j],
      [i, k] = outer[j + 1];
    const shade = tone(lightStone, wedges ? 0.9 + 0.17 * noise(j, Math.round(u)) : 0.98);
    quad4(
      out,
      'limestone',
      P(u + a, spring + b, front),
      P(u + c, spring + d, front),
      P(u + i, spring + k, front),
      P(u + g, spring + h, front),
      shade,
    );
    quad4(
      out,
      'limestone',
      P(u + c, spring + d, front),
      P(u + a, spring + b, front),
      P(u + a, spring + b, front - 0.13),
      P(u + c, spring + d, front - 0.13),
      tone(shade, 0.86),
    );
  }
  for (const side of [-1, 1]) {
    const x = u + side * half;
    box(
      out,
      'limestone',
      Math.min(x, x + side * width * 0.62),
      Math.max(x, x + side * width * 0.62),
      low + 0.03,
      spring + 0.01,
      front - 0.18,
      front,
      tone(limestone, 0.99),
    );
  }
}

function vault(out, u, opening, start, back, count) {
  const [, spring, half, rise] = opening;
  const inner = profile(half, rise, count),
    outer = profile(half + 0.75, rise + 0.67, count);
  for (let j = 0; j < count; j++) {
    const [x0, y0] = inner[j],
      [x1, y1] = inner[j + 1];
    const [a, b] = outer[j],
      [c, d] = outer[j + 1];
    quad4(
      out,
      'limestone',
      P(u + x1, spring + y1, start),
      P(u + x0, spring + y0, start),
      P(u + x0, spring + y0, back),
      P(u + x1, spring + y1, back),
      tone(shadowStone, 0.95 + 0.12 * noise(j, Math.round(u))),
    );
    quad4(
      out,
      'rubble',
      P(u + a, spring + b, start),
      P(u + c, spring + d, start),
      P(u + c, spring + d, back),
      P(u + a, spring + b, back),
      rubbleStone,
    );
    quad4(
      out,
      'rubble',
      P(u + x1, spring + y1, back),
      P(u + x0, spring + y0, back),
      P(u + a, spring + b, back),
      P(u + c, spring + d, back),
      rubbleStone,
    );
  }
}

function relief(out, u, y, radius, low, rank) {
  const L = (dx, dy, z) => P(u + dx * radius, y + dy * radius, z);
  const ring = [
    [-0.63, -0.2],
    [-0.76, 0.41],
    [-0.56, 0.84],
    [0, 1],
    [0.58, 0.82],
    [0.76, 0.31],
    [0.58, -0.38],
    [0.24, -0.8],
    [-0.28, -0.74],
  ];
  const peak = L(0, 0.1, low + radius * 0.45);
  for (let j = 0; j < ring.length; j++) {
    const [x0, y0] = ring[j],
      [x1, y1] = ring[(j + 1) % ring.length];
    tri(
      out,
      'limestone',
      L(x1, y1, low + 0.02),
      L(x0, y0, low + 0.015),
      peak,
      tone(limestone, 0.82 + 0.17 * noise(j, rank)),
    );
  }
  const brow = L(0, 0.33, low + radius * 0.56),
    chin = L(0, -0.59, low + 0.25 * radius);
  for (const side of [-1, 1]) {
    tri(
      out,
      'limestone',
      L(side * 0.42, 0.26, low + 0.29 * radius),
      brow,
      L(side * 0.19, 0.41, low + radius * 0.4),
      lightStone,
    );
    tri(
      out,
      'limestone',
      peak,
      brow,
      L(side * 0.2, -0.08, low + 0.29 * radius),
      tone(lightStone, 0.96),
    );
    tri(
      out,
      'limestone',
      peak,
      L(side * 0.29, -0.29, low + 0.29 * radius),
      chin,
      tone(limestone, 0.85),
    );
  }
}

function pilaster(out, u, h, seg, rank, i) {
  const d = 0.17;
  const s = 0.65;
  const m = tone(limestone, 0.95 + 0.09 * noise(i, 74));

  if (rank === 0) {
    box(out, 'limestone', u - s, u + s, ground, h - 0.17, -0.2, 0.62, m);

    return;
  }
  box(out, 'limestone', u - 0.96, u + 0.96, ground, ground + 0.42, -0.15, 0.8, m);
  const [x, , z] = P(u, 0, d);
  const profile = [
    [ground + 0.42, 0.69],
    [ground + 0.55, 0.72],
    [ground + 0.68, 0.6],
    [ground + 0.88, 0.65],
    [h - 1.16, 0.58],
    [h - 1.08, 0.69],
    [h - 0.93, 0.73],
    [h - 0.67, 0.71],
    [h - 0.54, 0.82],
    [h - 0.38, 0.84],
  ];
  lathe(
    out,
    'limestone',
    [x, z],
    profile.map(([y, r]) => [y, r, r]),
    seg,
    m,
    { capTop: false },
  );
  box(out, 'limestone', u - 0.9, u + 0.9, h - 0.42, h - 0.13, -0.24, 0.93, tone(capStone, 0.98));
  if (rank > 1) {
    for (const y of [ground + 3.58, h - 6.3, h - 2.33])
      lathe(
        out,
        'limestone',
        [x, z],
        [
          [y, 0.62, 0.62],
          [y + 0.055, 0.62, 0.62],
        ],
        seg,
        tone(shadowStone, 0.96),
        { capTop: false },
      );
  }
}

function bay(out, b, rank, steps, i) {
  const { left, right, u, low, high, height, depth, major } = b;
  const c = tone(limestone, 0.97 + 0.063 * noise(i, 2));
  const widest = Math.max(low[2], high?.[2] ?? 0);
  const back = -2.06;
  for (const [l, r] of [
    [left, u - widest],
    [u + widest, right],
  ])
    box(out, 'ashlar', l, r, ground, height, back, 0, c);
  for (const [j, opening] of (high ? [low, high] : [low]).entries()) {
    const [lo, spring, half, rise] = opening;
    const ymax = j || !high ? height : high[0];
    for (const [l, r] of [
      [u - widest, u - half],
      [u + half, u + widest],
    ]) {
      if (r - l > 0.01) box(out, 'ashlar', l, r, lo, ymax, back, 0, c);
    }
    band(out, u, lo, spring, half, rise, ymax, 0, back, steps, c, rank === 0);
    if (j === 1) {
      box(
        out,
        'ashlar',
        u - half - 0.12,
        u + half + 0.12,
        lo - 0.06,
        spring + rise + 0.19,
        back - 0.16,
        back + 0.012,
        tone(warm, 0.95),
      );
      box(
        out,
        'limestone',
        u - half - 0.14,
        u + half + 0.14,
        lo - 0.25,
        lo + 0.03,
        -0.24,
        0.12,
        capStone,
      );
      const slitWidth = 0.27 + 0.11 * noise(i, 5);
      box(
        out,
        'ashlar',
        u + 0.36 - slitWidth,
        u + 0.36 + slitWidth,
        lo + 0.18,
        lo + 1.77,
        back + 0.012,
        back + 0.024,
        tone(shadowStone, 0.59),
      );
    } else if (rank > 0 && high) {
      const far = back - 2.4;
      box(
        out,
        'ashlar',
        u - half - 1.15,
        u - 0.92,
        lo - 0.04,
        ymax + 0.16,
        far - 0.53,
        far,
        tone(warm, 0.88),
      );
      box(
        out,
        'ashlar',
        u + 0.92,
        u + half + 1.15,
        lo - 0.04,
        ymax + 0.16,
        far - 0.53,
        far,
        tone(warm, 0.89),
      );
      box(
        out,
        'ashlar',
        u - 0.92,
        u + 0.92,
        lo + 3.0,
        ymax + 0.16,
        far - 0.53,
        far,
        tone(warm, 0.9),
      );
    }
    if (rank > 0) archRing(out, u, opening, major ? 0.54 : 0.25, 0.17, steps, rank > 1);
    if (rank > 1 && major) {
      archRing(out, u, [lo, spring, half + 0.69, rise + 0.69], 0.32, 0.25, steps, true);
      for (let k = 0; k < 9; k++) {
        const spin = ((k + 0.5) / 9) * Math.PI;
        const contact = u - (half + 0.88) * Math.cos(spin);
        const z = spring + (rise + 0.88) * Math.sin(spin);
        relief(out, contact, z, 0.23 + 0.05 * noise(k, i), 0.34, k);
      }
    }
  }
  if (major || (rank > 0 && !high && depth > 4)) vault(out, u, low, -2.03, -depth, steps);
}

function brokenCourses(out, frame, left, right, y, width, key, rank) {
  const run = right - left;
  const pieces = Math.ceil(run / (rank === 3 ? 1.06 : 1.47));
  const block = run / pieces;
  fbox(
    out,
    'rubble',
    frame,
    left + 0.01,
    right - 0.01,
    y - 0.04,
    y + 0.06,
    -width * 0.4,
    width * 0.44,
    rubbleStone,
  );
  for (let i = 0; i < pieces; i++) {
    const sample = (i + 11) * (i + 19) + key;
    if (noise(sample, key + 701) < 0.24) continue;
    const l = left + (i + 0.02 + 0.36 * noise(sample, key)) * block;
    const r = left + (i + 0.99 - 0.17 * noise(sample, key + 29)) * block;
    const a = y + 0.1 + 0.38 * noise(i, key + 73);
    const b = y + 0.12 + 0.55 * noise(i, key + 173);
    const near = width * (0.16 + 0.35 * noise(sample, key + 866));
    const far = -width * (0.14 + 0.33 * noise(sample, key + 71));
    const front = [
      frame.P(l, y - 0.06, near),
      frame.P(r, y - 0.06, near),
      frame.P(r - 0.12 * block, b, near - 0.08),
      frame.P(l + 0.09 * block, a, near - 0.1),
    ];
    const back = [
      frame.P(l, y - 0.06, far),
      frame.P(r, y - 0.06, far),
      frame.P(r - 0.064 * block, b - 0.06, far + 0.11),
      frame.P(l + 0.08 * block, a + 0.09, far + 0.1),
    ];
    const c = tone(rubbleStone, 0.91 + 0.15 * noise(i, key + 119));
    quad4(out, 'rubble', ...front, c);
    quad4(out, 'rubble', ...back.slice().reverse(), tone(c, 0.91));
    quad4(out, 'rubble', front[3], front[2], back[2], back[3], tone(c, 1.03));
    quad4(out, 'rubble', back[0], front[0], front[3], back[3], c);
    quad4(out, 'rubble', front[1], back[1], back[2], front[2], c);
  }
}

function masonryWall(out, a, b, heights, width, color, rank, key) {
  const pa = P(a[0], 0, a[1]),
    pb = P(b[0], 0, b[1]);
  const Fw = wallFace([pa[0], pa[2]], [pb[0], pb[2]]);
  const count = rank === 0 ? 1 : heights.length;
  for (let j = 0; j < count; j++) {
    const f = j / count,
      t = (j + 1) / count;
    const h = rank === 0 ? heights[0] : heights[j];
    fbox(
      out,
      'ashlar',
      Fw,
      f * Fw.length,
      t * Fw.length,
      base,
      h,
      -width / 2,
      width / 2,
      tone(color, 0.93 + 0.12 * noise(j, key)),
    );
    if (rank > 1)
      brokenCourses(out, Fw, f * Fw.length, t * Fw.length, h, width, key * 11 + j, rank);
  }
}

function rear(out, rank) {
  const r = plan.wallRing;
  for (const [i, levels, w] of [
    [5, [15.0, 14.9, 14.4, 13.5, 12.7], 2.24],
    [6, [12.7, 12.4, 11.7, 12.0], 2.12],
    [7, [12.0, 11.8, 11.64], 2.22],
    [8, [8.5, 9.15, 8.97], 1.86],
    [9, [8.5, 9.33, 8.9], 1.91],
    [10, [8.8, 8.45, 9.27], 1.81],
    [11, [11.4, 10.1, 9.85, 10.68, 11.1], 1.93],
  ])
    masonryWall(out, r[i], r[(i + 1) % r.length], levels, w, shadowStone, rank, i);
  masonryWall(out, [-22.0, -9.2], [-23.55, -33.1], [13.4, 12.1, 11.3], 2.5, warm, rank, 61);
  masonryWall(out, [-2.65, -7.5], [-3.03, -33.2], [14.25, 13, 10.55, 10.4], 2.6, warm, rank, 62);
  masonryWall(out, [17.12, -10.2], [17.07, -33.2], [11.1, 10.7, 9.2], 2.25, warm, rank, 63);
  masonryWall(out, [33.4, -5.2], [33.4, -29.75], [8.6, 8.35, 8.25], 2.15, warm, rank, 64);
  masonryWall(out, [-49.4, -32.9], [-20.54, -33.2], [13.65, 12.8, 13.1], 3.0, warm, rank, 65);
  // These floors stay open to the sky behind the surviving short barrel sections.
  for (const [x0, x1, z0] of [
    [south, -20.54, -60.68],
    [-20.54, north, -32.9],
  ])
    box(out, 'paving', x0, x1, base, ground - 0.05, z0, -0.18, tone(capStone, 0.91));
  if (rank > 0) {
    for (const [u, v, w, depth] of [
      [-37.5, -44.3, 7.75, 4.7],
      [-35.4, -8, 4.25, 2.5],
      [-12.6, -23.8, 4.65, 2.1],
      [12.3, -15.6, 4.41, 2.38],
      [38.7, -25.5, 4.85, 2.8],
    ]) {
      box(
        out,
        'rubble',
        u - w / 2,
        u + w / 2,
        ground - 0.06,
        ground + 0.36,
        v - depth * 0.5,
        v + depth * 0.5,
        rubbleStone,
      );
    }
  }
}

function terrace(out, rank) {
  const levels =
    rank === 0
      ? [
          [1.51, 0.92],
          [5.25, 0.2],
          [8.45, -0.49],
        ]
      : [
          [1.51, 0.92],
          [2.57, 0.67],
          [3.73, 0.42],
          [4.91, 0.17],
          [6.13, -0.08],
          [7.33, -0.32],
          [8.45, -0.56],
        ];
  for (const [j, [d, h]] of levels.entries()) {
    const stock = 0.17 + j * 0.078;
    box(
      out,
      'paving',
      south - stock,
      north + stock,
      base,
      h,
      j ? levels[j - 1][0] : -0.18,
      d,
      tone(capStone, 1 - j * 0.022),
    );
  }
  if (rank > 1) {
    for (let j = 0; j < 21; j++) {
      const u = -48 + j * 4.55;
      const r = 1.3 + 0.98 * noise(j, 487);
      box(
        out,
        'limestone',
        u,
        u + r,
        ground,
        ground + 0.028,
        0.15 + noise(j, 7) * 0.61,
        1.29,
        tone(lightStone, 0.9 + 0.15 * noise(j, 34)),
      );
    }
  }
}

function edgeDetails(out, rank) {
  if (rank === 0) return;
  for (const [i, b] of openings.entries()) {
    const high = b.height;
    const d = b.major ? 0.18 : 0.07;
    const width = b.right - b.left;
    for (let j = 0; j < (rank > 1 ? Math.ceil(width / 1.7) : 3); j++) {
      const count = rank > 1 ? Math.ceil(width / 1.7) : 3;
      const a = b.left + (width * j) / count;
      const c = b.left + (width * (j + 1)) / count;
      const h = 0.08 + 0.29 * noise(j, i + 79);
      box(
        out,
        'rubble',
        a + 0.031,
        c - 0.027,
        high - 0.03,
        high + h,
        -0.89,
        d,
        tone(capStone, 0.94 + 0.08 * noise(j, i + 9)),
      );
    }
  }
  if (rank === 1) return;
  for (let i = 0; i < 72; i++) {
    const side = i % 3,
      t = (i + 1) / 73;
    const d = -2.9 + noise(i, 91) * -26.7;
    const rightSide = side === 0;
    const u = rightSide
      ? north - 0.8 - noise(i, 21) * 1.4
      : side === 1
        ? south + 0.7 + noise(i, 4) * 2
        : -20 + 44 * t;
    const z = side === 2 ? -32 + 0.45 * noise(i, 1) : d;
    const rad = 0.15 + 0.56 * noise(i, 71);
    const h = 0.1 + 0.22 * noise(i, 39);
    const rock = Array.from({ length: 5 }, (_, j) => {
      const a = (j * Math.PI * 2) / 5;
      return P(u + Math.cos(a) * rad, 0.92 + h * noise(i, j + 488), z + Math.sin(a) * rad * 0.68);
    });
    fan(out, 'rubble', rock.slice().reverse(), tone(rubbleStone, 0.85 + 0.22 * noise(i, 9)));
    for (let j = 0; j < 5; j++) {
      const a = rock[j],
        b = rock[(j + 1) % 5];
      quad4(out, 'rubble', [a[0], 0.87, a[2]], a, b, [b[0], 0.87, b[2]], rubbleStone);
    }
  }
}

function build(out, rank) {
  const steps = [4, 8, 19, 25][rank],
    columnSides = [4, 7, 11, 13][rank];
  terrace(out, rank);
  const blankHeight = 18.9;
  const blankRight = openings[0].left;
  const door = -45.7;
  box(out, 'ashlar', south, door - 0.97, ground, blankHeight, -2.06, 0, limestone);
  box(out, 'ashlar', door + 0.97, blankRight, ground, blankHeight, -2.06, 0, limestone);
  box(out, 'ashlar', door - 0.97, door + 0.97, 3.63, blankHeight, -2.06, 0, limestone);
  if (rank > 0) box(out, 'limestone', door - 1.27, door + 1.27, 3.55, 3.96, -0.14, 0.2, lightStone);
  for (const [i, b] of openings.entries()) {
    bay(out, b, rank, steps, i);
    const last = i ? openings[i - 1].height : blankHeight;
    pilaster(out, b.left, Math.min(b.height, last) + 0.12, columnSides, rank, i);
  }
  pilaster(out, north - 0.52, openings.at(-1).height + 0.08, columnSides, rank, 9);
  rear(out, rank);
  edgeDetails(out, rank);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
