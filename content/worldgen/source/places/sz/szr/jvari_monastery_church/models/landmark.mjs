import {
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.94 },
  plinth: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  coping: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  wood: { slot: 'door', graph: 'wood_vertical', roughness: 0.88 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28 },
};

const stone = rgb('c1a783');
const pale = rgb('cab497');
const worn = rgb('9d8f72');
const rubble = rgb('aaa496');
const clay = rgb('ae734c');
const edgeClay = rgb('b97c52');
const darkClay = rgb('9b5837');
const windowDark = rgb('424650');
const timber = rgb('786b54');
const iron = rgb('655c4e');
const tint = (c, m) => c.map((v) => Math.min(0.97, v * m));
const mix = (a, b, t) => a + (b - a) * t;
const shade = (i, j = 0) => 0.87 + ((i * 29 + j * 17 + 71) % 28) / 100;
const { east, south } = site.axes;
const v = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const world = ([x, z], y) => v(x, y, z);
const xz = ([x, z]) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const fromWalls = (a, b) => wallFace(xz(b), xz(a));

// The long walls follow the recorded 23 m outline. The chancel and entrance
// have the smaller arrises visible in the east and south reference views.
const shell = [
  [-10.55, -8.23, 9.75],
  [-4.49, -8.44, 10.34],
  [-3.18, -9.36, 12.2],
  [2.93, -9.25, 12.2],
  [4.28, -9.16, 10.78],
  [9.03, -9.14, 9.95],
  [9.05, -5.12, 11.02],
  [11.88, -3.98, 12.22],
  [11.91, 0.44, 12.3],
  [10.23, 1.62, 11.82],
  [10.26, 8.68, 9.86],
  [4.15, 8.76, 10.18],
  [2.52, 9.1, 12.56],
  [-2.71, 9.15, 12.56],
  [-4.3, 8.73, 10.26],
  [-6.67, 8.7, 10.15],
  [-6.69, 7.67, 9.93],
  [-11.1, 7.62, 9.81],
  [-10.93, 2.5, 11.05],
  [-10.76, -2.85, 11.05],
];
const center = [0, -0.24];
const shape = shell.map(([x, z]) => [x, z]);
const baseRoofCenter = 14.2;

function window(at, base, height, width = 0.62, kind = 'window') {
  return { at, base, height, width, kind };
}

const panels = new Map([
  [0, [window(0.55, 4.7, 2.38)]],
  [2, [window(0.46, 0.2, 3.43, 1.42, 'entry'), window(0.46, 5.41, 2.31)]],
  [4, [window(0.49, 4.6, 2.25)]],
  [5, [window(0.5, 3.44, 2.5)]],
  [6, [window(0.43, 0.7, 8.9, 1.36, 'blind'), window(0.76, 3.65, 2.77, 0.56, 'donor')]],
  [7, [window(0.49, 3.62, 3.01, 0.62, 'donor')]],
  [8, [window(0.47, 3.6, 2.81, 0.55, 'donor')]],
  [9, [window(0.24, 0.72, 8.28, 1.32, 'blind'), window(0.72, 3.4, 2.55)]],
  [10, [window(0.19, 0.42, 8.54, 1.65, 'blind'), window(0.68, 3.54, 2.58)]],
  [12, [window(0.49, 0.17, 3.9, 1.55, 'portal'), window(0.49, 5.37, 2.8, 0.63, 'portalWindow')]],
  [14, [window(0.53, 0.42, 8.45, 1.62, 'blind')]],
  [16, [window(0.48, 0.2, 2.8, 0.91, 'entry'), window(0.48, 4.6, 2.4, 0.51)]],
  [17, [window(0.46, 3.82, 2.65)]],
  [18, [window(0.53, 3.9, 2.71, 0.7)]],
  [19, [window(0.51, 3.82, 2.6)]],
]);

const wallQuad = (out, slot, F, x0, x1, y0, y1, d, col) =>
  quad4(out, slot, F.P(x0, y0, d), F.P(x1, y0, d), F.P(x1, y1, d), F.P(x0, y1, d), col);

function masonry(out, F, x0, x1, y0, y1, d, level, seed, color = stone) {
  if (x1 - x0 < 0.018 || y1 - y0 < 0.018) return;
  const rows = level < 2 ? 1 : Math.ceil((y1 - y0) / (level === 2 ? 1.15 : 0.78));
  const columns = level < 2 ? 1 : Math.ceil((x1 - x0) / (level === 2 ? 1.86 : 1.2));
  for (let j = 0; j < rows; j++) {
    const base = mix(y0, y1, j / rows);
    const top = mix(y0, y1, (j + 1) / rows);
    for (let i = 0; i < columns; i++) {
      const shift = j % 2 === 0 ? 0.16 : -0.16;
      const left = i === 0 ? x0 : mix(x0, x1, (i + shift) / columns);
      const right = i + 1 === columns ? x1 : mix(x0, x1, (i + 1 + shift) / columns);
      const seam = level === 3 ? 0.013 : 0;
      if (seam > 0 && columns + rows > 2) {
        wallQuad(out, 'sandstone', F, left, right, base, top, d, tint(color, 0.88));
        wallQuad(
          out,
          'sandstone',
          F,
          left + seam,
          right - seam,
          base + seam,
          top - seam,
          d + 0.012,
          tint(color, shade(i + seed, j)),
        );
      } else {
        wallQuad(out, 'sandstone', F, left, right, base, top, d, tint(color, shade(i + seed, j)));
      }
    }
  }
}

function recess(out, F, open, top, level, seed) {
  const { center: c, base, width, height, kind } = open;
  const half = width / 2;
  const spring = base + height - half;
  const blind = kind === 'blind';
  const isDoor = kind === 'portal' || kind === 'entry';
  const depth = blind ? 0.51 : isDoor ? 0.67 : 0.46;
  const head = roundArch(half, level === 3 ? 12 : level === 2 ? 8 : 5);
  const at = ([x, y], d = 0) => F.P(c + x, spring + y, d);
  const back = [
    F.P(c - half, base, -depth),
    F.P(c + half, base, -depth),
    ...head.toReversed().map((p) => at(p, -depth)),
  ];
  fan(
    out,
    blind ? 'sandstone' : isDoor ? 'wood' : 'glazing',
    back,
    blind ? tint(stone, 0.83) : isDoor ? timber : windowDark,
  );
  for (let i = 1; i < head.length; i++) {
    const a = head[i - 1],
      b = head[i];
    const [xa, xb] = [c + a[0], c + b[0]];
    quad4(out, 'sandstone', at(a), at(b), F.P(xb, top), F.P(xa, top), tint(stone, shade(seed, i)));
    quad4(out, 'coping', at(a, -depth), at(b, -depth), at(b), at(a), worn);
    if (blind || level < 2) continue;
    const border = isDoor ? 0.22 : 0.125;
    const grow = ([x, y]) => [x * (1 + border / half), y * (1 + border / half)];
    quad4(
      out,
      'coping',
      at(a, 0.046),
      at(b, 0.046),
      at(grow(b), 0.082),
      at(grow(a), 0.082),
      tint(pale, shade(seed + 4, i)),
    );
  }
  const l = c - half,
    r = c + half;
  quad4(
    out,
    'coping',
    F.P(l, base),
    F.P(l, base, -depth),
    F.P(l, spring, -depth),
    F.P(l, spring),
    worn,
  );
  quad4(
    out,
    'coping',
    F.P(r, base, -depth),
    F.P(r, base),
    F.P(r, spring),
    F.P(r, spring, -depth),
    worn,
  );
  quad4(
    out,
    'coping',
    F.P(l, base),
    F.P(r, base),
    F.P(r, base, -depth),
    F.P(l, base, -depth),
    pale,
  );

  if (level < 2 || blind) return;
  const architrave = isDoor ? 0.19 : 0.1;
  for (const u of [l - architrave, r]) {
    fbox(
      out,
      'coping',
      F,
      u,
      u + architrave,
      base - 0.06,
      spring + 0.09,
      -0.01,
      isDoor ? 0.14 : 0.073,
      pale,
    );
  }
  if (isDoor) {
    fbox(out, 'coping', F, l - 0.14, r + 0.14, base - 0.16, base, -0.1, 0.46, pale);
    fbox(
      out,
      'iron',
      F,
      c - 0.021,
      c + 0.021,
      base + 0.02,
      spring - 0.05,
      -depth - 0.01,
      -depth + 0.04,
      iron,
    );
    return;
  }
  if (level === 3) {
    for (let y = base + 0.27; y < spring; y += 0.34) {
      fbox(out, 'iron', F, l + 0.025, r - 0.025, y, y + 0.022, -depth, -depth + 0.035, iron);
    }
  }
}

function relief(out, F, c, y, kind, level) {
  const donor = kind === 'donor';
  const w = donor ? 0.76 : 1.58;
  const h = donor ? 1.42 : 0.93;
  fbox(out, 'coping', F, c - w / 2, c + w / 2, y, y + h, -0.05, 0.09, pale);
  if (level < 3) return;
  const p = (x, height, depth = 0.128) => F.P(c + x, y + height, depth);
  for (const side of [-1, 1]) {
    const a = p(side * 0.36 * w, h * 0.22);
    const b = p(side * 0.06 * w, h * 0.28);
    const top = p(side * 0.17 * w, h * 0.76, 0.19);
    const head = side * 0.18 * w + c;
    if (side > 0) tri(out, 'coping', b, a, top, tint(stone, 0.89));
    else tri(out, 'coping', a, b, top, tint(stone, 0.89));
    fbox(
      out,
      'coping',
      F,
      head - 0.052 * w,
      head + 0.052 * w,
      y + h * 0.76,
      y + h * 0.89,
      0.081,
      0.17,
      stone,
    );
  }
  if (donor) return;
  fbox(out, 'coping', F, c - 0.042, c + 0.042, y + h * 0.14, y + h * 0.865, 0.08, 0.19, stone);
  fbox(out, 'coping', F, c - 0.23, c + 0.23, y + h * 0.54, y + h * 0.62, 0.08, 0.19, stone);
}

function detailWall(out, F, lower, top, list, level, seed) {
  if (level === 0 || list.length === 0) {
    masonry(out, F, 0, F.length, lower, top, 0, level, seed);
    return;
  }
  // Partition around staggered window strips. Each strip is a real recessed opening.
  const openings = list.map((o) => ({ ...o, center: F.length * o.at }));
  const boundaries = [
    ...new Set([
      0,
      F.length,
      ...openings.flatMap(({ center, width }) => [center - width / 2, center + width / 2]),
    ]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < boundaries.length; i++) {
    const [a, b] = [boundaries[i - 1], boundaries[i]];
    const hits = openings
      .filter((o) => o.center - o.width / 2 < b - 0.001 && o.center + o.width / 2 > a + 0.001)
      .sort((l, r) => l.base - r.base);
    let low = lower;
    for (const o of hits) {
      masonry(out, F, a, b, low, o.base, 0, level, seed + i);
      low = o.base + o.height + 0.015;
    }
    masonry(out, F, a, b, low, top, 0, level, seed + i);
  }
  for (const o of openings) {
    recess(out, F, o, o.base + o.height + 0.015, level, seed);
    if (level >= 2 && o.kind === 'donor')
      relief(out, F, o.center, o.base + o.height + 0.27, 'donor', level);
    if (level >= 2 && o.kind === 'portal')
      relief(out, F, o.center, o.base + o.height + 0.18, 'portal', level);
  }
}

function tiledSlope(out, b, a, peak, level, seed) {
  tri(out, 'roof', b, a, peak, tint(clay, shade(seed, 6)));
  if (level < 2) return;
  const width = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const count = Math.max(3, Math.round(width / (level === 2 ? 0.71 : 0.4)));
  const p = (s, t) => b.map((v, i) => mix(mix(v, a[i], s), peak[i], t) + (i === 1 ? 0.046 : 0));
  for (let i = 0; i < count; i++) {
    const s = (i + 0.5) / count;
    const w = 0.17 / count;
    quad4(
      out,
      'roof',
      p(s - w, 0.015),
      p(s + w, 0.015),
      p(s + w, 0.93),
      p(s - w, 0.93),
      tint(i % 5 === 0 ? darkClay : edgeClay, shade(seed, i)),
    );
  }
}

function lowerWalls(out, level) {
  for (let i = 0; i < shell.length; i++) {
    const a = shell[i],
      b = shell[(i + 1) % shell.length];
    const F = fromWalls(a, b);
    const top = Math.min(a[2], b[2]);
    detailWall(out, F, 0, top, panels.get(i) ?? [], level, i + 1);
    if (Math.abs(a[2] - b[2]) > 0.01) {
      if (a[2] > b[2])
        tri(out, 'sandstone', F.P(0, top), F.P(F.length, top), F.P(F.length, a[2]), stone);
      else tri(out, 'sandstone', F.P(0, top), F.P(F.length, top), F.P(0, b[2]), stone);
    }
    const A = around(shape[i], 1.023),
      B = around(shape[(i + 1) % shape.length], 1.023);
    tiledSlope(out, world(B, b[2]), world(A, a[2]), world(center, baseRoofCenter), level, i);
    quad4(
      out,
      'coping',
      F.P(0, b[2] - 0.16),
      F.P(F.length, a[2] - 0.16),
      world(A, a[2]),
      world(B, b[2]),
      pale,
    );
    quad4(
      out,
      'roof',
      world(B, b[2] - 0.025),
      world(A, a[2] - 0.025),
      world(around(shape[i], 1.027), a[2] + 0.1),
      world(around(shape[(i + 1) % shape.length], 1.027), b[2] + 0.1),
      edgeClay,
    );
  }
}

const around = (p, s) => p.map((x, i) => center[i] + (x - center[i]) * s);
const foundationY = (x) => -3.0 - 7.25 * Math.min(1, Math.max(0, (-x + 3.3) / 14.3));

function foundation(out, level) {
  const bands = [
    [-0.4, 0.16, 1.024, 1.009],
    [-0.92, -0.43, 1.048, 1.026],
  ];
  for (let i = 0; i < shape.length; i++) {
    const a = shape[i],
      b = shape[(i + 1) % shape.length];
    const A = around(a, 1.035),
      B = around(b, 1.035);
    quad4(
      out,
      'plinth',
      world(B, foundationY(b[0])),
      world(A, foundationY(a[0])),
      world(A, -0.81),
      world(B, -0.81),
      tint(rubble, shade(i, 2)),
    );
    for (const [y0, y1, lo, hi] of bands) {
      const a0 = world(around(a, lo), y0),
        b0 = world(around(b, lo), y0),
        a1 = world(around(a, hi), y1),
        b1 = world(around(b, hi), y1);
      quad4(out, 'coping', b0, a0, a1, b1, rubble);
      quad4(out, 'coping', b1, a1, world(a, y1), world(b, y1), pale);
    }
  }
  const entry = wallFace(xz([-3.1, 9.13]), xz([3.18, 9.04]));
  for (const [y, depth, extent] of [
    [-0.29, 0.77, 2.6],
    [-0.68, 1.3, 2.7],
    [-1.02, 1.95, 2.82],
    [-1.34, 2.68, 2.98],
    [-1.66, 3.32, 3.15],
  ]) {
    fbox(out, 'plinth', entry, 3.14 - extent, 3.14 + extent, y - 0.42, y, -0.19, depth, rubble);
  }
  if (level < 3) return;
  for (let i = 0; i < 7; i++) {
    const offset = (i + 0.5) * 0.75;
    for (let j = 0; j < 3; j++) {
      const y = -0.263 - j * 0.34;
      const depth = 0.31 + (j + 1) * 0.64;
      fbox(
        out,
        'coping',
        entry,
        0.37 + offset,
        0.98 + offset,
        y - 0.015,
        y,
        depth - 0.35,
        depth,
        tint(pale, shade(i, j + 3)),
      );
    }
  }
}

const transition = [
  [-5.92, -6.06],
  [5.92, -6.06],
  [5.92, 5.72],
  [-5.92, 5.72],
];
const sector = Math.PI / 4;
const ring = (r) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = sector * (i + 0.5);
    return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
  });
const summit = 19.98;
const drum = ring(6.12);

function crossing(out, level) {
  for (let i = 0; i < transition.length; i++) {
    const a = transition[i],
      b = transition[(i + 1) % transition.length];
    const F = fromWalls(a, b);
    masonry(out, F, 0, F.length, 11.62, 15.18, 0, level, i + 12, pale);
    fbox(out, 'coping', F, -0.14, F.length + 0.14, 15.03, 15.21, -0.02, 0.2, pale);
    tiledSlope(out, world(b, 15.19), world(a, 15.19), world(center, 16.3), level, i + 5);
  }
  for (let i = 0; i < drum.length; i++) {
    const a = drum[i],
      b = drum[(i + 1) % drum.length],
      F = fromWalls(a, b);
    const apertures = i % 2 ? [window(0.5, 16.36, 1.76, 0.57)] : [];
    detailWall(out, F, 15.45, summit, apertures, level, 20 + i);
    if (level >= 2 && i === 7) {
      fbox(out, 'coping', F, 0.74, 1.0, 17.78, 18.75, -0.08, 0.1, worn);
      fbox(out, 'coping', F, 1.12, 1.39, 17.97, 18.75, -0.08, 0.1, worn);
    }
    fbox(out, 'coping', F, -0.08, F.length + 0.08, summit - 0.19, summit, -0.04, 0.19, pale);
  }
}

function cap(out, level) {
  const silhouette =
    level < 2
      ? [
          [6.45, summit],
          [4.31, 21.47],
          [1.74, 22.56],
          [0.13, 22.84],
        ]
      : [
          [6.45, summit],
          [5.7, 20.53],
          [4.61, 21.25],
          [3.41, 21.99],
          [2.08, 22.57],
          [0.82, 22.8],
          [0.13, 22.84],
        ];
  const profile = silhouette.map(([r, y]) => ({ ring: ring(r), y }));
  const at = (layer, i, t, offset = 0) => {
    const { ring, y } = profile[layer],
      a = ring[i],
      b = ring[(i + 1) % 8];
    return v(mix(a[0], b[0], t), y + offset, mix(a[1], b[1], t));
  };
  for (let k = 1; k < profile.length; k++)
    for (let i = 0; i < 8; i++) {
      quad4(
        out,
        'roof',
        at(k - 1, i, 1),
        at(k - 1, i, 0),
        at(k, i, 0),
        at(k, i, 1),
        tint(clay, shade(i, 3)),
      );
      if (level < 2) continue;
      const ribs = level === 2 ? 7 : 14;
      for (let j = 0; j < ribs; j++) {
        const t = (j + 0.51) / ribs,
          width = 0.22 / ribs;
        quad4(
          out,
          'roof',
          at(k - 1, i, t + width, 0.062),
          at(k - 1, i, t - width, 0.062),
          at(k, i, t - width, 0.062),
          at(k, i, t + width, 0.062),
          tint(j % 4 === 0 ? darkClay : edgeClay, shade(i * 3 + j, 5)),
        );
      }
    }
  fan(
    out,
    'roof',
    profile
      .at(-1)
      .ring.toReversed()
      .map((p) => world(p, 22.84)),
    edgeClay,
  );
  const F = wallFace(xz([-1.05, -0.22]), xz([1.05, -0.22]));
  fbox(out, 'iron', F, 1.005, 1.095, 22.81, 24.16, -0.071, 0.073, iron);
  fbox(out, 'iron', F, 0.54, 1.56, 23.65, 23.74, -0.062, 0.065, iron);
}

function build(out, level) {
  foundation(out, level);
  lowerWalls(out, level);
  crossing(out, level);
  cap(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
