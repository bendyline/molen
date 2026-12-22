import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['cream', 'pink', 'timber'];

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  cream: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.93 },
  pink: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.82 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.96 },
  inset: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
};

const { axis, front, body, annex, stair, door } = site;
const { west, east, north, south } = body;
const u = (west + east) * 0.5;
const v = (north + south) * 0.5;
const stone = rgb('d3c8b1');
const sand = rgb('c7a38a');
const pink = rgb('bb896f');
const lime = rgb('e2d6be');
const ash = rgb('a6a096');
const shade = rgb('534943');
const windowColor = rgb('36434a');
const metal = rgb('55544d');
const patina = rgb('8aab97');
const clay = rgb('8b6957');
const wood = rgb('634534');
const floor = stair.floor;
const cornice = 15.25;
const galleryTop = 19.33;
const tau = Math.PI * 2;

const W = (x, y, z) => [x * axis[0] + z * front[0], y, x * axis[1] + z * front[1]];
const XZ = ([x, z]) => {
  const [a, , b] = W(x, 0, z);
  return [a, b];
};
const tint = (color, factor) => color.map((channel) => channel * factor);
const regular = (x, z, r, n, phase) =>
  Array.from({ length: n }, (_, i) => {
    const a = phase + (tau * i) / n;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const octagon = (x, z, ap, corner = ap * 0.414213562373095) => [
  [x - ap, z - corner],
  [x - ap, z + corner],
  [x - corner, z + ap],
  [x + corner, z + ap],
  [x + ap, z + corner],
  [x + ap, z - corner],
  [x + corner, z - ap],
  [x - corner, z - ap],
];
const prism = (out, slot, plan, y0, y1, color) => extrude(out, slot, plan.map(XZ), y0, y1, color);
const box = (out, slot, x0, x1, z0, z1, y0, y1, color) =>
  prism(out, slot, rect(x0, x1, z0, z1), y0, y1, color);
const ring = (plan) => outwardRing(plan.map(XZ));
const planes = (plan) => {
  const points = ring(plan);
  return points.map((point, i) => wallFace(point, points[(i + 1) % points.length]));
};
const relief = (out, slot, f, x, y, w, h, d, color) =>
  fbox(out, slot, f, x - w * 0.5, x + w * 0.5, y, y + h, 0, d, color);
const profile = (out, slot, loops, color, variation = 0) => {
  const rows = loops.map(([y, points]) => ring(points).map(([x, z]) => [x, y, z]));
  for (let j = 1; j < rows.length; j++) {
    const lower = rows[j - 1],
      upper = rows[j];
    for (let i = 0; i < lower.length; i++) {
      const k = (i + 1) % lower.length;
      quad4(
        out,
        slot,
        lower[i],
        lower[k],
        upper[k],
        upper[i],
        tint(color, 1 + variation * Math.cos(i * 1.86 + j * 0.43)),
      );
    }
  }
  fan(out, slot, rows.at(-1), color);
  fan(out, slot, rows[0].toReversed(), tint(color, 0.82));
};
const flared = (out, slot, x, z, rows, n, color) =>
  profile(
    out,
    slot,
    rows.map(([y, r]) => [y, regular(x, z, r, n, Math.PI / 8)]),
    color,
    0.04,
  );

function roundel(out, f, center, y, r, ringWidth, level, rose = false) {
  const n = [6, 12, 24, 36][level];
  const P = (a, radius, d) => f.P(center + radius * Math.cos(a), y + radius * Math.sin(a), d);
  const disk = Array.from({ length: n }, (_, i) => P((i * tau) / n, r, 0.032));
  fan(out, 'inset', disk, windowColor);
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    const c = tint(stone, 0.92 + 0.075 * Math.cos(a - 0.5));
    quad4(
      out,
      'cream',
      P(a, r + ringWidth, 0.185),
      P(b, r + ringWidth, 0.185),
      P(b, r, 0.185),
      P(a, r, 0.185),
      c,
    );
    if (level > 1) {
      quad4(out, 'cream', P(a, r, 0.185), P(b, r, 0.185), P(b, r, 0.026), P(a, r, 0.026), ash);
      quad4(
        out,
        'pink',
        P(b, r + ringWidth, 0.18),
        P(a, r + ringWidth, 0.18),
        P(a, r + ringWidth + 0.055, 0.006),
        P(b, r + ringWidth + 0.055, 0.006),
        sand,
      );
    }
  }
  if (!rose || level < 2) return;
  const m = level === 2 ? 8 : 12;
  for (let i = 0; i < m; i++) {
    const a = (i * tau) / m;
    quad4(
      out,
      'cream',
      P(a - 0.06, r * 0.19, 0.075),
      P(a - 0.025, r * 0.94, 0.075),
      P(a + 0.025, r * 0.94, 0.075),
      P(a + 0.06, r * 0.19, 0.075),
      ash,
    );
  }
  fan(
    out,
    'cream',
    Array.from({ length: m }, (_, i) => P((i * tau) / m, r * 0.2, 0.085)),
    ash,
  );
}

function carvedPortal(out, f, level) {
  const m = f.length * 0.5 + door[1] - v;
  const width = 2.45;
  if (level === 0) {
    relief(out, 'pink', f, m, floor, 3.45, 5.04, 0.24, sand);
    fbox(out, 'timber', f, m - 1.23, m + 1.23, floor + 0.08, floor + 3.47, 0.24, 0.27, wood);
    return;
  }
  relief(out, 'pink', f, m, floor - 0.02, 3.32, 5.1, 0.12, sand);
  const slabDepth = 0.28;
  for (const d of [-1, 1]) {
    const x = m + d * 1.45;
    relief(out, 'pink', f, x, floor, 0.58, 4.57, slabDepth, pink);
    relief(out, 'cream', f, x, floor, 0.69, 0.28, 0.39, stone);
    relief(out, 'pink', f, x, floor + 4.15, 0.73, 0.33, 0.38, sand);
    if (level > 1) {
      for (let k = -1; k <= 1; k++) {
        relief(
          out,
          'pink',
          f,
          x + k * 0.106,
          floor + 0.44,
          0.042,
          3.56,
          0.312,
          tint(pink, 0.87 + k * 0.035),
        );
      }
    }
  }
  relief(out, 'timber', f, m, floor + 0.07, width, 3.39, 0.148, wood);
  relief(out, 'pink', f, m, floor + 3.4, 3.31, 0.22, 0.43, sand);
  relief(out, 'pink', f, m, floor + 5.02, 3.59, 0.2, 0.4, sand);
  opening(out, f, m, floor + 3.58, 2.52, 1.15, {
    head: 'tudor',
    rise: 1.09,
    sill: false,
    frameWidth: 0.16,
    frameDepth: 0.385,
    d: 0.155,
    glassSlot: 'inset',
    glass: shade,
    frameSlot: 'pink',
    frame: pink,
  });
  if (level < 2) return;
  for (const side of [-1, 1]) {
    for (const h of [0.72, 1.72, 2.75]) {
      relief(
        out,
        'timber',
        f,
        m + 0.57 * side,
        floor + h - 0.29,
        0.83,
        0.59,
        0.169,
        tint(wood, 1.15),
      );
      relief(out, 'timber', f, m + 0.57 * side, floor + h - 0.24, 0.71, 0.48, 0.208, wood);
    }
  }
  relief(out, 'inset', f, m, floor + 0.09, 0.036, 3.34, 0.214, shade);
  const crest = Array.from({ length: 10 }, (_, i) => {
    const a = (i * tau) / 10;
    return f.P(m + 0.26 * Math.cos(a), floor + 4.07 + 0.34 * Math.sin(a), 0.29);
  });
  fan(out, 'cream', crest, stone);
  for (const side of [-1, 1]) {
    const d = m + side * 0.5;
    tri(
      out,
      'pink',
      f.P(d - 0.25, floor + 3.71, 0.26),
      f.P(d + 0.29, floor + 3.82, 0.26),
      f.P(d, floor + 4.39, 0.25),
      sand,
    );
  }
}

function walls(out, level) {
  const bodyPlan = rect(west, east, north, south);
  box(
    out,
    'cream',
    west - 0.08,
    east + 0.08,
    north - 0.08,
    south + 0.08,
    -2.04,
    1.37,
    tint(ash, 0.87),
  );
  box(out, 'cream', west - 0.14, east + 0.14, north - 0.14, south + 0.14, 1.33, 1.93, ash);
  box(out, 'lime', west, east, north, south, 1.91, cornice - 0.62, lime);
  box(
    out,
    'pink',
    west - 0.16,
    east + 0.16,
    north - 0.16,
    south + 0.16,
    cornice - 0.59,
    cornice - 0.43,
    tint(pink, 0.83),
  );
  box(
    out,
    'cream',
    west - 0.35,
    east + 0.35,
    north - 0.35,
    south + 0.35,
    cornice - 0.44,
    cornice + 0.04,
    stone,
  );
  box(
    out,
    'pink',
    west - 0.23,
    east + 0.23,
    north - 0.23,
    south + 0.23,
    cornice + 0.04,
    cornice + 0.22,
    pink,
  );
  for (const [i, f] of planes(bodyPlan).entries()) {
    const isWest = f.normal[0] < -0.8,
      isEast = f.normal[0] > 0.8;
    const center = f.length * 0.5;
    if (isEast) {
      roundel(out, f, center, 9.38, 1.17, 0.21, level, true);
    } else {
      roundel(out, f, center + (isWest ? door[1] - v : 0), 9.37, 1.22, 0.23, level, true);
      for (const s of level === 0 && !isWest ? [] : [-1, 1]) {
        roundel(out, f, center + s * f.length * 0.3, 6.15, isWest ? 0.58 : 0.51, 0.115, level);
      }
    }
    if (isWest) carvedPortal(out, f, level);
    if (level === 0) continue;
    for (const x of [0.43, center - 2.59, center + 2.59, f.length - 0.43]) {
      relief(out, 'pink', f, x, 1.94, 0.115, cornice - 2.52, 0.054, pink);
      relief(out, 'cream', f, x, 1.94, 0.17, cornice - 2.52, 0.033, stone);
    }
    for (const x of [0.43, f.length - 0.43]) {
      relief(out, 'lime', f, x, 2.04, 0.63, cornice - 2.63, 0.105, tint(lime, 0.958));
    }
    if (level > 1) {
      for (const [a, b] of [
        [0.51, center - 2.57],
        [center - 2.57, center + 2.57],
        [center + 2.57, f.length - 0.51],
      ]) {
        fbox(out, 'pink', f, a, b, 2.1, 2.21, 0.015, 0.061, pink);
        fbox(out, 'pink', f, a, b, cornice - 0.84, cornice - 0.74, 0.015, 0.061, pink);
      }
      for (let j = 0; j < Math.ceil(f.length / 0.56); j++) {
        const x = 0.36 + j * 0.56;
        if (x < f.length - 0.2) relief(out, 'cream', f, x, cornice - 0.6, 0.155, 0.2, 0.206, stone);
      }
    }
  }
}

function annexRoof(out, level) {
  box(
    out,
    'cream',
    east - 0.14,
    annex.end + 0.07,
    annex.north - 0.06,
    annex.south + 0.06,
    -0.4,
    2.01,
    ash,
  );
  box(out, 'lime', east - 0.14, annex.end, annex.north, annex.south, 1.99, 6.17, tint(lime, 0.96));
  box(
    out,
    'cream',
    east - 0.1,
    annex.end + 0.15,
    annex.north - 0.13,
    annex.south + 0.13,
    6.11,
    6.35,
    stone,
  );
  const x0 = east - 0.26,
    x1 = annex.end + 0.16,
    z0 = annex.north - 0.2,
    z1 = annex.south + 0.2,
    zc = (z0 + z1) * 0.5;
  const edge = 6.35,
    crest = 7.28;
  quad4(out, 'tile', W(x0, edge, z0), W(x0, crest, zc), W(x1, crest, zc), W(x1, edge, z0), clay);
  quad4(
    out,
    'tile',
    W(x1, edge, z1),
    W(x1, crest, zc),
    W(x0, crest, zc),
    W(x0, edge, z1),
    tint(clay, 0.92),
  );
  tri(out, 'lime', W(x1, edge, z0), W(x1, crest, zc), W(x1, edge, z1), tint(lime, 0.95));
  flared(
    out,
    'cream',
    east + 2.78,
    zc,
    [
      [7.04, 0.89],
      [7.56, 0.92],
      [7.69, 1.04],
    ],
    level < 1 ? 8 : 16,
    stone,
  );
  flared(
    out,
    'inset',
    east + 2.78,
    zc,
    [
      [7.67, 0.74],
      [7.714, 0.74],
    ],
    level < 1 ? 8 : 16,
    windowColor,
  );
  if (level === 0) return;
  for (const f of planes(rect(east, annex.end, annex.north, annex.south))) {
    if (f.normal[0] < -0.8) continue;
    const count = f.normal[0] > 0.8 ? 3 : 1;
    for (let i = 0; i < count; i++) {
      opening(out, f, ((i + 0.5) * f.length) / count, 3.0, 0.83, 1.61, {
        head: 'round',
        d: 0.025,
        glassSlot: 'inset',
        glass: windowColor,
        frameSlot: 'cream',
        frame: stone,
        frameWidth: level > 1 ? 0.125 : 0.08,
        frameDepth: 0.145,
        sill: level > 1,
      });
    }
  }
}

function westSteps(out, level) {
  const n = level === 0 ? 4 : level === 1 ? 8 : 14;
  const half = stair.width * 0.5;
  const b = stair.center - half,
    t = stair.center + half;
  const rise = (stair.floor - stair.base) / n;
  const tread = (stair.end - stair.foot) / n;
  for (let i = 0; i < n; i++) {
    const x = stair.foot + i * tread;
    const y = stair.base + (i + 1) * rise;
    box(
      out,
      'cream',
      x,
      stair.end + 0.03,
      b,
      t,
      stair.base - 0.31,
      y,
      tint(ash, 0.956 + 0.058 * Math.cos(i * 0.39)),
    );
    if (level > 1) box(out, 'cream', x - 0.034, x + 0.05, b, t, y - 0.06, y + 0.013, ash);
  }
  for (const d of [-1, 1]) {
    const z = stair.center + d * half;
    const path = [
      W(stair.foot + 0.04, stair.base + 0.06, z),
      W(stair.end - 0.01, stair.floor + 0.15, z),
    ];
    if (d > 0) path.reverse();
    const [a, b] = path;
    quad4(
      out,
      'cream',
      a,
      b,
      b.map((x, i) => (i === 1 ? x + 0.24 : x)),
      a.map((x, i) => (i === 1 ? x + 0.24 : x)),
      ash,
    );
    if (level < 2) continue;
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      const x = stair.foot + 0.14 + (stair.end - stair.foot - 0.3) * t;
      const y = stair.base + 0.23 + (stair.floor - stair.base) * t;
      box(out, 'inset', x - 0.029, x + 0.029, z - 0.024, z + 0.024, y, y + 0.83, metal);
    }
    const a0 = W(stair.foot + 0.11, stair.base + 1.02, z),
      b0 = W(stair.end - 0.14, stair.floor + 1.05, z);
    const a1 = W(stair.foot + 0.11, stair.base + 1.08, z),
      b1 = W(stair.end - 0.14, stair.floor + 1.11, z);
    quad4(out, 'inset', ...(d > 0 ? [b0, a0, a1, b1] : [a0, b0, b1, a1]), metal);
  }
}

function archBay(out, f, center, bay, y0, y1, level) {
  const radius = bay * 0.404;
  const spring = y1 - radius - 0.18;
  const opening = roundArch(radius, [3, 5, 8, 12][level]);
  const P = (x, y, d) => f.P(center + x, spring + y, d);
  const arch = opening.map(([x, y]) => [x, y]);
  for (let i = 0; i < arch.length - 1; i++) {
    const [x0, y0] = arch[i],
      [x1, y1] = arch[i + 1];
    const top = y1 >= y0 ? spring + radius + 0.19 : spring + radius + 0.18;
    quad4(
      out,
      'cream',
      P(x0, y0, 0.045),
      P(x1, y1, 0.045),
      f.P(center + x1, top, 0.045),
      f.P(center + x0, top, 0.045),
      stone,
    );
    if (level > 1) {
      quad4(
        out,
        'cream',
        P(x1, y1, -0.3),
        P(x0, y0, -0.3),
        P(x0, y0, 0.045),
        P(x1, y1, 0.045),
        tint(stone, 0.82),
      );
    }
  }
  if (level > 1) {
    const r = radius + 0.12;
    for (let i = 0; i < arch.length - 1; i++) {
      const [x0, y0] = arch[i],
        [x1, y1] = arch[i + 1];
      const a = P(x0, y0, 0.084),
        b = P(x1, y1, 0.084);
      const c = P((x1 * r) / radius, (y1 * r) / radius, 0.084),
        d = P((x0 * r) / radius, (y0 * r) / radius, 0.084);
      quad4(out, 'cream', a, b, c, d, tint(stone, 0.93 + 0.085 * Math.cos(i * 1.23)));
    }
    fbox(
      out,
      'cream',
      f,
      center + radius,
      center + radius + 0.095,
      spring - 0.14,
      spring + 0.06,
      -0.11,
      0.19,
      stone,
    );
    fbox(
      out,
      'cream',
      f,
      center - radius - 0.095,
      center - radius,
      spring - 0.14,
      spring + 0.06,
      -0.11,
      0.19,
      stone,
    );
  }
  const width = bay * 0.5 - radius;
  for (const side of [-1, 1]) {
    const c = center + side * (radius + width * 0.5);
    if (level < 2) {
      quad4(
        out,
        'cream',
        f.P(c - width * 0.5, y0, 0.045),
        f.P(c + width * 0.5, y0, 0.045),
        f.P(c + width * 0.5, spring + radius + 0.19, 0.045),
        f.P(c - width * 0.5, spring + radius + 0.19, 0.045),
        stone,
      );
    } else {
      fbox(
        out,
        'cream',
        f,
        c - width * 0.49,
        c + width * 0.49,
        y0,
        spring + radius + 0.19,
        -0.28,
        0.049,
        stone,
      );
    }
  }
  if (level === 0) return;
  fbox(out, 'pink', f, center - radius, center + radius, y0 + 0.53, y0 + 0.63, -0.07, 0.13, sand);
  if (level < 2) return;
  for (let i = 1; i <= 4; i++) {
    const x = center - radius + (2 * radius * i) / 5;
    fbox(out, 'cream', f, x - 0.045, x + 0.045, y0 + 0.04, y0 + 0.55, -0.036, 0.045, stone);
  }
}

function gallery(out, level) {
  const outside = octagon(u, v, 8.21);
  profile(
    out,
    'cream',
    [
      [cornice + 0.15, octagon(u, v, 8.37)],
      [cornice + 0.49, outside],
    ],
    stone,
  );
  prism(out, 'lime', octagon(u, v, 4.22), cornice + 0.32, galleryTop - 0.03, tint(lime, 0.67));
  const count = level === 0 ? 2 : 4;
  for (const f of planes(outside)) {
    const bay = f.length / count;
    for (let i = 0; i < count; i++) {
      archBay(out, f, (i + 0.5) * bay, bay, cornice + 0.5, galleryTop - 0.18, level);
    }
  }
  profile(
    out,
    'cream',
    [
      [galleryTop - 0.11, octagon(u, v, 8.29)],
      [galleryTop + 0.035, octagon(u, v, 8.49)],
      [galleryTop + 0.2, octagon(u, v, 8.49)],
    ],
    stone,
  );
  if (level > 0) {
    for (const [x, z] of outside) {
      if (level === 1) {
        flared(
          out,
          'cream',
          x,
          z,
          [
            [galleryTop + 0.12, 0.32],
            [galleryTop + 0.4, 0.33],
            [galleryTop + 1.84, 0.032],
          ],
          5,
          stone,
        );
        continue;
      }
      flared(
        out,
        'cream',
        x,
        z,
        [
          [galleryTop + 0.12, 0.32],
          [galleryTop + 0.25, 0.36],
          [galleryTop + 0.51, 0.23],
          [galleryTop + 1.12, 0.16],
          [galleryTop + 1.22, 0.22],
          [galleryTop + 1.29, 0.13],
          [galleryTop + 1.84, 0.032],
        ],
        8,
        stone,
      );
    }
  }
}

function cupola(out, level) {
  const pts = (r, n) =>
    Array.from({ length: 8 * n }, (_, i) => {
      const corners = octagon(u, v, r);
      const j = Math.floor(i / n),
        t = (i % n) / n;
      const a = corners[j],
        b = corners[(j + 1) % 8];
      const swell = 1 + (n > 1 ? 0.017 * Math.sin(Math.PI * t) : 0);
      return [
        u + (a[0] + (b[0] - a[0]) * t - u) * swell,
        v + (a[1] + (b[1] - a[1]) * t - v) * swell,
      ];
    });
  const rows = [
    [19.52, 8.37],
    [20.25, 7.45],
    [21.29, 6.06],
    [22.43, 4.17],
    [23.2, 2.41],
    [23.38, 1.51],
  ];
  const segments = [1, 2, 4, 8][level];
  const use = level === 0 ? rows.filter((_, i) => i !== 1 && i !== 4) : rows;
  profile(
    out,
    'copper',
    use.map(([y, r]) => [y, pts(r, segments)]),
    patina,
    0.119,
  );
  if (level > 1) {
    const bottom = pts(8.37, segments);
    for (let i = 0; i < bottom.length; i++) {
      if (i % 2 && level === 3) continue;
      for (let j = 1; j < rows.length; j++) {
        const [y0, r0] = rows[j - 1],
          [y1, r1] = rows[j];
        const [x0, z0] = pts(r0, segments)[i],
          [x1, z1] = pts(r1, segments)[i];
        const dx = z0 - v,
          dz = u - x0,
          mag = Math.hypot(dx, dz);
        const a = (0.022 * dx) / mag,
          b = (0.022 * dz) / mag;
        const strip = [
          W(x0 - a, y0 + 0.033, z0 - b),
          W(x0 + a, y0 + 0.033, z0 + b),
          W(x1 + a, y1 + 0.033, z1 + b),
          W(x1 - a, y1 + 0.033, z1 - b),
        ];
        quad4(out, 'copper', ...strip, tint(patina, 0.75));
      }
    }
  }
}

function lantern(out, level) {
  const sides = level === 0 ? 6 : 8;
  const footprint = regular(u, v, 1.36, sides, Math.PI / 8);
  flared(
    out,
    'cream',
    u,
    v,
    [
      [23.29, 1.48],
      [23.67, 1.61],
      [23.89, 1.43],
    ],
    sides,
    stone,
  );
  prism(out, 'lime', regular(u, v, 0.77, sides, Math.PI / 8), 23.82, 26.05, tint(lime, 0.65));
  for (const f of planes(footprint)) {
    if (level === 0) {
      quad4(
        out,
        'cream',
        f.P(0.06, 23.83),
        f.P(0.28, 23.83),
        f.P(0.27, 25.83),
        f.P(0.08, 25.83),
        stone,
      );
      continue;
    }
    archBay(out, f, f.length * 0.5, f.length, 23.85, 26.14, level === 3 ? 2 : 1);
  }
  flared(
    out,
    'cream',
    u,
    v,
    [
      [26.02, 1.34],
      [26.16, 1.51],
      [26.34, 1.46],
    ],
    sides,
    stone,
  );
  flared(
    out,
    'copper',
    u,
    v,
    [
      [26.31, 1.41],
      [26.68, 1.2],
      [27.34, 0.72],
      [27.6, 0.58],
    ],
    sides,
    tint(patina, 0.84),
  );
  flared(
    out,
    'cream',
    u,
    v,
    [
      [27.6, 0.63],
      [27.81, 0.38],
      [28.47, 0.26],
      [28.6, 0.35],
      [28.71, 0.16],
    ],
    sides,
    stone,
  );
  flared(
    out,
    'inset',
    u,
    v,
    [
      [28.56, 0.11],
      [29.03, 0.11],
      [29.29, 0.045],
      [29.41, 0.04],
    ],
    level === 0 ? 4 : 8,
    metal,
  );
  if (level > 0) {
    box(out, 'inset', u - 0.29, u + 0.29, v - 0.035, v + 0.035, 29.08, 29.15, metal);
    box(out, 'inset', u - 0.035, u + 0.035, v - 0.29, v + 0.29, 29.08, 29.15, metal);
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  walls(out, level);
  annexRoof(out, level);
  westSteps(out, level);
  gallery(out, level);
  cupola(out, level);
  lantern(out, level);
}
export const buildSkyline = layered(function buildSkyline(out) {
  build(out, 0);
}, { over: LAYERS });
export const buildDistrict = layered(function buildDistrict(out) {
  build(out, 1);
}, { over: LAYERS });
export const buildStreet = layered(function buildStreet(out) {
  build(out, 2);
}, { over: LAYERS });
export const buildCloseup = layered(function buildCloseup(out) {
  build(out, 3);
}, { over: LAYERS });
export const buildMaster = buildCloseup;
