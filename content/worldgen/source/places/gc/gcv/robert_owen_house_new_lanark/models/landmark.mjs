import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.92 },
  ashlar: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.86 },
  foundation: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.87 },
  sash: { slot: 'window', graph: 'wood_plain', roughness: 0.74 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Shaded sash glass',
    roughness: 0.34,
    metallic: 0.06,
  },
};

const facade = rgb('a99a81');
const warmStone = rgb('ad9b83');
const ashlar = rgb('c4b69a');
const lighter = rgb('c9bfa8');
const weathered = rgb('958b7a');
const basement = rgb('938775');
const rail = rgb('66625c');
const iron = rgb('53544f');
const soot = rgb('6e665a');
const terracotta = rgb('b59276');
const roof = rgb('52575a');
const pearl = rgb('d4d3c7');
const paint = rgb('c8c8bb');
const darkGlass = rgb('51585b');
const lightGlass = rgb('626a6a');
const slateEdge = rgb('62645f');
const { u, v } = site.frame;
const plan = (x, z) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const xyz = (x, y, z) => {
  const p = plan(x, z);
  return [p[0], y, p[1]];
};
const face = (a, b) => wallFace(plan(...a), plan(...b));
const rect = (a, b, c, d) =>
  outwardRing(
    [
      [a, c],
      [b, c],
      [b, d],
      [a, d],
    ].map(([x, z]) => plan(x, z)),
  );
const [x0, x1] = site.bounds[0];
const [rear, front] = site.bounds[1];
const eave = 7.54,
  ridge = 10.61;

function box(out, material, ax, bx, ay, by, az, bz, tint, options) {
  const f = face([ax, bz], [bx, bz]);
  fbox(out, material, f, 0, bx - ax, ay, by, az - bz, 0, tint, options);
}

function panel(out, mat, f, a, b, lo, hi, depth, tint) {
  quad4(out, mat, f.P(a, lo, depth), f.P(b, lo, depth), f.P(b, hi, depth), f.P(a, hi, depth), tint);
}

function windowBay(center, diameter, y, height, kind = 'sash') {
  return {
    left: center - diameter * 0.5,
    right: center + diameter * 0.5,
    bottom: y,
    top: y + height,
    kind,
  };
}

/** Partition the photographed elevations around their real window and door reveals. */
function masonry(out, f, bays, top, tint) {
  const heights = [
    ...new Set([0.51, top, ...bays.flatMap(({ bottom, top }) => [bottom, top])]),
  ].toSorted((a, b) => a - b);
  for (let i = 1; i < heights.length; i++) {
    const low = heights[i - 1],
      high = heights[i],
      sample = (low + high) * 0.5;
    const openings = bays
      .filter((b) => b.bottom < sample && b.top > sample)
      .toSorted((a, b) => a.left - b.left);
    let last = 0;
    for (const b of openings) {
      if (b.left > last) panel(out, 'rubble', f, last, b.left, low, high, 0, tint);
      last = b.right;
    }
    if (last < f.length) panel(out, 'rubble', f, last, f.length, low, high, 0, tint);
  }
}

function reveal(out, f, { left: a, right: b, bottom, top }, depth) {
  const p = f.P;
  quad4(
    out,
    'ashlar',
    p(a, bottom, 0),
    p(a, bottom, -depth),
    p(a, top, -depth),
    p(a, top, 0),
    weathered,
  );
  quad4(
    out,
    'ashlar',
    p(b, bottom, -depth),
    p(b, bottom, 0),
    p(b, top, 0),
    p(b, top, -depth),
    weathered,
  );
  quad4(out, 'ashlar', p(a, top, -depth), p(b, top, -depth), p(b, top, 0), p(a, top, 0), soot);
  quad4(
    out,
    'ashlar',
    p(a, bottom, 0),
    p(b, bottom, 0),
    p(b, bottom, -depth),
    p(a, bottom, -depth),
    lighter,
  );
}

function finish(out, f, bay, level, depth = 0.2, outerStone = true) {
  const { left: a, right: b, bottom, top, kind } = bay,
    p = f.P;
  const width = b - a,
    y = top - bottom,
    focus = (a + b) * 0.5;
  const door = kind === 'door',
    dormer = kind === 'dormer';
  const wallIn = -depth + 0.018;
  if (depth > 0) reveal(out, f, bay, depth);
  panel(
    out,
    door ? 'sash' : 'glass',
    f,
    a,
    b,
    bottom,
    top,
    -depth,
    door ? paint : kind === 'basement' ? darkGlass : lightGlass,
  );
  if (level === 0) return;
  if (outerStone) {
    for (const [lo, hi] of [
      [a - 0.15, a + 0.035],
      [b - 0.035, b + 0.15],
    ])
      fbox(out, 'ashlar', f, lo, hi, bottom - 0.078, top + 0.081, -0.015, 0.05, ashlar);
    fbox(out, 'ashlar', f, a - 0.15, b + 0.15, top, top + 0.155, -0.008, 0.056, lighter);
    fbox(
      out,
      'ashlar',
      f,
      a - 0.16,
      b + 0.16,
      bottom - 0.117,
      bottom + 0.023,
      -0.022,
      0.118,
      ashlar,
    );
  }
  const margin = dormer ? 0.085 : 0.071;
  for (const [lo, hi] of [
    [a, a + margin],
    [b - margin, b],
  ])
    fbox(out, 'sash', f, lo, hi, bottom, top, wallIn, wallIn + 0.05, pearl);
  for (const start of [bottom, top - margin])
    fbox(out, 'sash', f, a, b, start, start + margin, wallIn, wallIn + 0.05, pearl);
  if (door) {
    const transom = top - 0.39;
    panel(
      out,
      'glass',
      f,
      a + 0.055,
      b - 0.055,
      transom + 0.052,
      top - 0.062,
      wallIn + 0.015,
      darkGlass,
    );
    fbox(out, 'sash', f, a, b, transom - 0.02, transom + 0.039, wallIn, wallIn + 0.077, pearl);
    fbox(
      out,
      'sash',
      f,
      focus - 0.023,
      focus + 0.023,
      bottom,
      transom,
      wallIn,
      wallIn + 0.077,
      lighter,
    );
    if (level >= 2) {
      for (const sign of [-1, 1]) {
        const c = focus + sign * width * 0.229;
        for (const y of [bottom + 0.24, bottom + 0.887]) {
          fbox(
            out,
            'sash',
            f,
            c - width * 0.143,
            c + width * 0.143,
            y,
            y + 0.48,
            wallIn + 0.024,
            wallIn + 0.039,
            pearl,
          );
        }
      }
      for (const n of [1, 2]) {
        const x = a + (n * width) / 3;
        fbox(
          out,
          'sash',
          f,
          x - 0.017,
          x + 0.017,
          transom + 0.01,
          top,
          wallIn + 0.023,
          wallIn + 0.075,
          pearl,
        );
      }
      fbox(
        out,
        'iron',
        f,
        focus - 0.076,
        focus - 0.028,
        bottom + 0.91,
        bottom + 0.95,
        wallIn + 0.035,
        wallIn + 0.106,
        iron,
      );
    }
    return;
  }
  const check = bottom + y * 0.5;
  fbox(out, 'sash', f, a, b, check - 0.033, check + 0.038, wallIn + 0.01, wallIn + 0.06, pearl);
  if (level < 2) return;
  for (const q of [1 / 3, 2 / 3]) {
    const x = a + width * q;
    fbox(out, 'sash', f, x - 0.018, x + 0.017, bottom, top, wallIn + 0.016, wallIn + 0.04, paint);
  }
  if (kind !== 'basement')
    for (const q of [0.25, 0.75]) {
      const y1 = bottom + y * q;
      fbox(out, 'sash', f, a, b, y1 - 0.018, y1 + 0.018, wallIn + 0.016, wallIn + 0.04, paint);
    }
}

function tabs(out, f, level) {
  const interval = [1.0, 1.0, 0.72, 0.51][level];
  for (let y = 0.53, i = 0; y < eave - 0.17; y += interval, i++) {
    const width = i % 2 === 0 ? 0.58 : 0.33,
      top = Math.min(eave - 0.1, y + interval - 0.035);
    for (const edge of [
      [0, width],
      [f.length - width, f.length],
    ]) {
      fbox(out, 'ashlar', f, ...edge, y, top, -0.027, 0.043, i % 3 === 0 ? lighter : ashlar);
    }
  }
}

function elevations(out, level) {
  const sw = face([x0, front], [x1, front]),
    ne = face([x1, rear], [x0, rear]);
  const east = face([x1, front], [x1, rear]),
    west = face([x0, rear], [x0, front]);
  const w = sw.length,
    where = [w * 0.206, w * 0.503, w * 0.797];
  const frontBays = [
    windowBay(where[0], 1.12, 1.97, 1.89),
    windowBay(where[2], 1.12, 1.97, 1.89),
    windowBay(where[1], 1.24, 1.73, 2.34, 'door'),
    ...where.map((x) => windowBay(x, 1.1, 4.69, 2.02)),
    ...[w * 0.145, w * 0.632, w * 0.857].map((x) => windowBay(x, 0.94, 0.56, 0.72, 'basement')),
  ];
  const rearBays = [
    ...[0.23, 0.77].map((x) => windowBay(w * x, 0.98, 3.3, 1.24)),
    ...[0.23, 0.77].map((x) => windowBay(w * x, 1.1, 5.09, 1.71)),
    windowBay(w * 0.5, 1.09, 3.97, 2.08),
  ];
  for (const [i, f] of [sw, ne, east, west].entries()) {
    const bays = i === 0 ? frontBays : i === 1 ? rearBays : [];
    masonry(out, f, bays, eave, i === 0 ? facade : warmStone);
    for (const b of bays) finish(out, f, b, level);
    if (level >= 1) tabs(out, f, level);
    else {
      panel(out, 'ashlar', f, 0, 0.39, 0.55, eave - 0.11, 0.026, ashlar);
      panel(out, 'ashlar', f, f.length - 0.39, f.length, 0.55, eave - 0.11, 0.026, ashlar);
    }
  }
}

function chimney(out, x, level) {
  box(out, 'ashlar', x - 0.46, x + 0.46, 9.37, 11.37, -0.45, 0.45, ashlar);
  box(out, 'ashlar', x - 0.55, x + 0.55, 11.3, 11.52, -0.55, 0.55, lighter);
  if (level >= 1) {
    for (const z of [-0.18, 0.18]) {
      box(out, 'ashlar', x - 0.135, x + 0.135, 11.51, 11.94, z - 0.135, z + 0.135, terracotta);
      box(out, 'ashlar', x - 0.159, x + 0.159, 11.9, 12.02, z - 0.156, z + 0.156, terracotta);
    }
  }
}

function dormer(out, x, level) {
  const inset = 2.78,
    center = 4.06,
    apex = 9.51;
  const ring = [
    [x - 0.89, center],
    [x + 0.89, center],
    [x + 1.15, 3.57],
    [x + 1.13, inset],
    [x - 1.11, inset],
    [x - 1.15, 3.57],
  ];
  const terrace = (z) => eave + (ridge - eave) * (1 - Math.abs(z) / 4.58) - 0.075;
  const capHeight = (z) => apex + 0.103 * (center - z);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      f = face(a, b);
    const topA = capHeight(a[1]),
      topB = capHeight(b[1]);
    quad4(
      out,
      'sash',
      f.P(0, terrace(a[1]), 0),
      f.P(f.length, terrace(b[1]), 0),
      f.P(f.length, topB, 0),
      f.P(0, topA, 0),
      paint,
    );
    quad4(
      out,
      'slate',
      f.P(0, topA, 0),
      f.P(f.length, topB, 0),
      f.P(f.length, topB + 0.1, 0),
      f.P(0, topA + 0.1, 0),
      slateEdge,
    );
    if (![0, 1, 5].includes(i)) continue;
    const bottom = i === 0 ? 8.07 : 8.21,
      height = i === 0 ? 1.21 : 1.075;
    const w = f.length - (i === 0 ? 0.195 : 0.109);
    finish(out, f, windowBay(f.length * 0.5, w, bottom, height, 'dormer'), level, -0.016, false);
  }
  // Broad canted bay light, with its low slate cap swept into the main roof.
  const pts = ring.map(([x, z]) => xyz(x, capHeight(z) + 0.1, z));
  for (let i = 1; i + 1 < pts.length; i++) tri(out, 'slate', pts[0], pts[i], pts[i + 1], roof);
}

function rooftops(out, level) {
  const a = x0 - 0.11,
    b = x1 + 0.11,
    z = 4.58;
  quad4(out, 'slate', xyz(a, eave, -z), xyz(a, ridge, 0), xyz(b, ridge, 0), xyz(b, eave, -z), roof);
  quad4(out, 'slate', xyz(a, ridge, 0), xyz(a, eave, z), xyz(b, eave, z), xyz(b, ridge, 0), roof);
  quad4(out, 'slate', xyz(b, eave, -z), xyz(b, ridge, 0), xyz(a, ridge, 0), xyz(a, eave, -z), roof);
  quad4(out, 'slate', xyz(b, ridge, 0), xyz(b, eave, z), xyz(a, eave, z), xyz(a, ridge, 0), roof);
  tri(out, 'rubble', xyz(x0, eave, -z), xyz(x0, eave, z), xyz(x0, ridge, 0), facade);
  tri(out, 'rubble', xyz(x1, eave, z), xyz(x1, eave, -z), xyz(x1, ridge, 0), warmStone);
  for (const sign of [-1, 1]) {
    const edge = sign * z;
    const wall = sign < 0 ? rear : front;
    box(
      out,
      'ashlar',
      a,
      b,
      eave - 0.1,
      eave + 0.069,
      Math.min(edge, wall) - 0.09,
      Math.max(edge, wall) + 0.09,
      ashlar,
      { bottom: true },
    );
    for (const x of [a, b])
      beam(out, 'ashlar', xyz(x, eave + 0.07, edge), xyz(x, ridge + 0.053, 0), 0.14, 0.16, ashlar);
    if (level >= 1)
      beam(
        out,
        'iron',
        xyz(a, eave + 0.024, edge + sign * 0.1),
        xyz(b, eave + 0.024, edge + sign * 0.1),
        0.092,
        0.09,
        iron,
      );
  }
  chimney(out, x0 + 0.47, level);
  chimney(out, x1 - 0.47, level);
  for (const x of [-3.29, 3.33]) dormer(out, x, level);
  if (level >= 2)
    beam(
      out,
      'iron',
      xyz(x0 + 0.075, 0.55, front + 0.105),
      xyz(x0 + 0.075, eave + 0.11, front + 0.105),
      0.088,
      0.082,
      iron,
    );
}

function railing(out, a, b, low, high, level) {
  const stations =
    level < 2 ? 2 : Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / (level === 2 ? 0.36 : 0.22));
  const p = (i, h) =>
    xyz(a[0] + (b[0] - a[0]) * i, h[0] + (h[1] - h[0]) * i, a[1] + (b[1] - a[1]) * i);
  beam(out, 'iron', p(0, high), p(1, high), 0.043, 0.049, rail);
  for (let i = 0; i <= stations; i++) {
    const t = i / stations,
      end = i === 0 || i === stations;
    beam(out, 'iron', p(t, low), p(t, high), end ? 0.045 : 0.025, end ? 0.049 : 0.026, rail);
  }
}

function approach(out, level) {
  box(out, 'foundation', -6.27, 6.27, -0.65, 0.49, front, front + 0.84, basement);
  box(out, 'ashlar', -6.29, 6.29, 0.45, 0.54, front + 0.72, front + 0.89, weathered);
  const x = 0.095,
    half = 0.985;
  const foot = front + 3.01,
    landing = front + 0.74;
  box(out, 'foundation', x - half, x + half, -0.07, 1.725, front - 0.05, landing, basement);
  const levels = level === 0 ? 4 : 9;
  for (let i = 0; i < levels; i++) {
    const near = foot - ((foot - landing) * (i + 1)) / levels;
    const far = foot - ((foot - landing) * i) / levels;
    const height = 0.15 + (1.575 * (i + 1)) / levels;
    box(out, 'foundation', x - half, x + half, -0.19, height, near, far, weathered);
    if (level >= 2)
      box(
        out,
        'ashlar',
        x - half - 0.023,
        x + half + 0.023,
        height - 0.055,
        height,
        near + 0.13,
        far + 0.019,
        ashlar,
      );
  }
  if (level === 0) return;
  for (const side of [-1, 1]) {
    const px = x + side * (half - 0.06);
    railing(out, [px, foot - 0.015], [px, landing], [0.25, 1.73], [1.055, 2.57], level);
    railing(out, [px, landing], [px, front + 0.035], [1.73, 1.73], [2.57, 2.57], level);
    railing(
      out,
      [x + side * 1.11, front + 0.84],
      [side * 6.2, front + 0.84],
      [0.52, 0.52],
      [1.28, 1.28],
      level,
    );
    railing(
      out,
      [side * 6.2, front + 0.84],
      [side * 6.2, front + 0.11],
      [0.52, 0.52],
      [1.28, 1.28],
      level,
    );
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  extrude(out, 'foundation', rect(x0, x1, rear, front), -1.64, 0.512, basement, {
    bottom: false,
    top: false,
  });
  elevations(out, level);
  rooftops(out, level);
  approach(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
