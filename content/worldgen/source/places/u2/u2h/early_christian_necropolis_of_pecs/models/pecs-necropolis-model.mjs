import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  top: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.98 },
  stair: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    roughness: 0.36,
    alphaMode: 'BLEND',
    baseColorFactor: [0.73, 0.88, 0.9, 0.32],
    doubleSided: true,
  },
};
const shades = ['a69781', 'a39685', '9a8d79', 'b1a58e', '9d8b76'].map(rgb);
const slab = rgb('a8a49a'),
  pale = rgb('b6ad99'),
  concrete = rgb('a09d92'),
  dark = rgb('666e6b');
const brown = rgb('8b7465'),
  strip = rgb('b3a27f'),
  glass = rgb('9ab0ab');
const rect = (x, z, w, d) => [
  [x - w, z - d],
  [x - w, z + d],
  [x + w, z + d],
  [x + w, z - d],
];
const xz = ([x, , z]) => [x, z];

function masonry(out, ring, bottom, height, width, level, openings = []) {
  for (const [i, a] of ring.entries()) {
    if (openings.includes(i)) continue;
    const b = ring[(i + 1) % ring.length],
      f = wallFace(a, b),
      l = f.length;
    if (l < 0.05) continue;
    const h = height * (0.91 + 0.09 * Math.cos(i * 1.71));
    fbox(
      out,
      'rubble',
      f,
      -0.06,
      l + 0.06,
      bottom,
      bottom + h,
      -width / 2,
      width / 2,
      shades[i % shades.length],
    );
    if (level >= 1)
      fbox(
        out,
        'top',
        f,
        -0.054,
        l + 0.054,
        bottom + h - 0.095,
        bottom + h,
        -width * 0.525,
        width * 0.525,
        pale,
      );
    if (level >= 2 && l > 1.1) {
      const count = Math.ceil(l / 0.87);
      for (let j = 0; j < count; j++) {
        const a = (j * l) / count + 0.07,
          b = ((j + 1) * l) / count - 0.08,
          y = bottom + h * (0.44 + ((j + i) % 3) * 0.09);
        fbox(
          out,
          'rubble',
          f,
          a,
          b,
          y - 0.095,
          y + 0.083,
          width * 0.49,
          width * 0.59,
          shades[(j + i + 1) % shades.length],
        );
      }
    }
  }
}

function apse(center, radius, start, steps) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = start + (i * Math.PI) / steps;
    return [center[0] + radius * Math.cos(a), center[1] + radius * Math.sin(a)];
  });
}

function septichora(out, mesh, level) {
  const {
    center: [x, z],
    width,
    depth,
    floor,
    roof,
    loggia,
  } = site.hall;
  const [a, b] = [width / 2, depth / 2],
    wx = x - a,
    ex = x + a,
    nz = z - b,
    sz = z + b;
  extrude(mesh, 'stair', site.hall.outline, floor - 0.8, floor, slab);
  for (const [i, p] of site.hall.outline.entries()) {
    const q = site.hall.outline[(i + 1) % 4],
      f = wallFace(q, p);
    if (i === 1) {
      for (const [lo, hi] of [
        [0, 4.3],
        [9.4, f.length],
      ])
        fbox(out, 'panel', f, lo, hi, floor, roof, -0.4, 0.09, concrete);
    } else
      fbox(out, 'panel', f, -0.025, f.length + 0.025, floor, roof + 0.06, -0.38, 0.12, concrete);
  }
  const arc = [3, 4, 6, 8][level],
    r = 1.6;
  const north = apse([x, z - 6.78], 2.2, Math.PI, arc);
  const east = [-4.82, -0.63, 3.66].flatMap((offset) =>
    apse([x + 2.28, z + offset], r, -Math.PI / 2, arc),
  );
  const west = [3.66, -0.63, -4.82].flatMap((offset) =>
    apse([x - 2.28, z + offset], r, Math.PI / 2, arc),
  );
  const ring = [...north, ...east, [x + 1.36, z + 6.12], [x - 1.36, z + 6.12], ...west];
  masonry(out, ring, floor + 0.045, 1.31, 0.58, level, [north.length + east.length]);
  const col = [1, 3, 5, 7][level],
    rows = [1, 5, 7, 9][level];
  quad4(out, 'glass', [wx, roof, sz], [ex, roof, sz], [ex, roof, nz], [wx, roof, nz], glass);
  for (let j = 0; j <= col; j++) {
    const u = wx + (j * width) / col;
    beam(
      out,
      'frame',
      [u, roof - 0.04, nz],
      [u, roof - 0.04, sz],
      j % col === 0 ? 0.17 : 0.095,
      0.14,
      dark,
    );
  }
  for (let j = 0; j <= rows; j++) {
    const v = nz + (j * depth) / rows;
    beam(out, 'frame', [wx, roof - 0.045, v], [ex, roof - 0.045, v], 0.095, 0.16, dark);
  }
  if (level >= 1) {
    for (const s of [-1, 1]) {
      const u = x + s * (a - 0.83);
      abox(out, 'stair', [u - 0.62, floor - 0.04, nz + 0.59], [u + 0.62, loggia, sz - 0.6], slab);
      beam(
        out,
        'frame',
        [u, loggia + 1.02, nz + 0.78],
        [u, loggia + 1.02, sz - 0.65],
        0.05,
        0.058,
        dark,
      );
      for (let i = 0; i < 6; i++) {
        const at = nz + 1.1 + (i * (depth - 2.2)) / 5;
        beam(out, 'frame', [u, loggia, at], [u, loggia + 1.03, at], 0.038, 0.038, dark);
      }
    }
  }
}

function museumSign(out, face, center, base) {
  const letters = {
    A: [
      [
        [0, 0],
        [0.5, 1],
        [1, 0],
      ],
      [
        [0.22, 0.43],
        [0.79, 0.43],
      ],
    ],
    C: [
      [
        [1, 0.9],
        [0.73, 1],
        [0.19, 0.93],
        [0, 0.66],
        [0, 0.33],
        [0.19, 0.08],
        [0.73, 0],
        [1, 0.11],
      ],
    ],
    E: [
      [
        [1, 1],
        [0, 1],
        [0, 0],
        [1, 0],
      ],
      [
        [0, 0.52],
        [0.83, 0.52],
      ],
    ],
    H: [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [1, 0],
        [1, 1],
      ],
      [
        [0, 0.51],
        [1, 0.51],
      ],
    ],
    I: [
      [
        [0.48, 0],
        [0.48, 1],
      ],
    ],
    L: [
      [
        [0, 1],
        [0, 0],
        [1, 0],
      ],
    ],
    O: [
      [
        [0.22, 0],
        [0.78, 0],
        [1, 0.27],
        [1, 0.73],
        [0.78, 1],
        [0.22, 1],
        [0, 0.73],
        [0, 0.27],
        [0.22, 0],
      ],
    ],
    P: [
      [
        [0, 0],
        [0, 1],
        [0.77, 1],
        [1, 0.85],
        [1, 0.65],
        [0.77, 0.53],
        [0, 0.53],
      ],
    ],
    R: [
      [
        [0, 0],
        [0, 1],
        [0.77, 1],
        [1, 0.85],
        [1, 0.65],
        [0.77, 0.53],
        [0, 0.53],
      ],
      [
        [0.47, 0.53],
        [1, 0],
      ],
    ],
    S: [
      [
        [1, 0.92],
        [0.69, 1],
        [0.21, 1],
        [0, 0.81],
        [0.17, 0.61],
        [0.83, 0.42],
        [1, 0.21],
        [0.77, 0],
        [0.21, 0],
        [0, 0.08],
      ],
    ],
    T: [
      [
        [0, 1],
        [1, 1],
      ],
      [
        [0.5, 1],
        [0.5, 0],
      ],
    ],
  };
  const name = 'CELLA SEPTICHORA';
  for (const [i, letter] of [...name].entries()) {
    const u = center + (i - (name.length - 1) / 2) * 0.367 - 0.14;
    const p = ([a, b]) => face.P(u + a * 0.28, base + b * 0.36, 0.128);
    for (const stroke of letters[letter] ?? [])
      for (let j = 0; j < stroke.length - 1; j++)
        beam(out, 'frame', p(stroke[j]), p(stroke[j + 1]), 0.019, 0.013, dark);
  }
}

function entry(out, mesh, level) {
  const p = site.approach,
    f = wallFace(...p.front),
    y = p.floor,
    w = f.length;
  const low = 1.91,
    high = w - 0.32;
  fbox(out, 'panel', f, low, high, y + 2.45, y + 3.17, -0.51, 0.12, pale);
  if (level >= 2) museumSign(out, f, (low + high) / 2, y + 2.63);
  fbox(out, 'panel', f, low, low + 0.38, y - 0.07, y + 3.16, -0.46, 0.12, pale);
  fbox(out, 'panel', f, high - 0.36, high, y - 0.07, y + 3.16, -0.46, 0.12, pale);
  fbox(out, 'glass', f, 0.09, low + 0.01, y + 0.01, y + 2.75, -0.17, -0.11, glass);
  fbox(out, 'frame', f, 0, 0.13, y, y + 2.83, -0.24, -0.08, dark);
  fbox(out, 'frame', f, 0, low, y + 2.73, y + 2.84, -0.22, -0.08, dark);
  const [frontLeft, frontRight] = p.front,
    [backLeft, backRight] = [p.outline[4], p.outline[3]];
  const deck = rect(p.center[0], p.center[1], 4.07, p.depth / 2 - 0.44);
  extrude(mesh, 'stair', deck, y - 1.28, y - 0.02, slab);
  for (const side of [
    [backLeft, frontLeft],
    [frontRight, backRight],
  ]) {
    const s = wallFace(...side);
    fbox(out, 'panel', s, 0, s.length, y - 1.15, y + 2.73, -0.3, 0.13, concrete);
  }
  const canopy = p.outline.slice();
  extrude(mesh, 'panel', canopy, y + 2.72, y + 2.94, concrete);
  if (level >= 1) {
    for (let j = 0; j < 9; j++) {
      const z = p.front[1][1] - (j + 0.5) * 1.58;
      abox(
        out,
        'frame',
        [p.center[0] - 0.47, y + 2.635, z - 0.055],
        [p.center[0] + 0.47, y + 2.73, z + 0.055],
        strip,
      );
    }
    const count = level === 1 ? 5 : 12;
    for (let j = 0; j < count; j++) {
      const v = 5.35 - ((j + 1) * 13.39) / count,
        h = y + ((j + 1) * 1.98) / count;
      abox(out, 'stair', [-7.43, y - 0.41, v], [-4.29, h, v + 13.39 / count + 0.016], slab);
    }
  }
}

function mausoleum(out, mesh, level) {
  const m = site.mausoleum,
    [x, z] = m.center;
  extrude(mesh, 'stair', m.outline, m.floor - 0.81, m.floor, slab);
  const arc = apse([x + 4.77, z], 3.11, -Math.PI / 2, [4, 6, 9, 12][level]);
  const ring = [[x - 6.47, z - 3.11], ...arc, [x - 6.47, z + 3.11]];
  masonry(out, ring, m.floor, 1.23, 0.97, level, [ring.length - 1]);
  for (const s of [-1, 1])
    for (const u of [-4.25, -0.48, 3.72])
      abox(
        out,
        'rubble',
        [x + u - 0.46, m.floor, z + s * 3.73 - 0.49],
        [x + u + 0.46, m.floor + 0.99, z + s * 3.73 + 0.49],
        shades[2],
      );
  const covered = rect(x - 9.05, z, 3.3, 4.17);
  extrude(mesh, 'panel', covered, m.floor + 1.93, m.floor + 2.19, concrete);
  for (const s of [-1, 1]) {
    const a = z + s * 4.09;
    abox(
      out,
      'panel',
      [x - 12.29, m.floor, a - 0.23],
      [x - 5.82, m.floor + 2.17, a + 0.23],
      concrete,
    );
  }
  if (level === 0) return;
  for (const [i, a] of m.outline.entries()) {
    const f = wallFace(a, m.outline[(i + 1) % m.outline.length]);
    fbox(
      out,
      'rubble',
      f,
      0,
      f.length,
      m.floor - 0.2,
      m.rim,
      -0.19,
      0.29,
      shades[i % shades.length],
    );
    beam(out, 'frame', f.P(0, m.rim + 0.77), f.P(f.length, m.rim + 0.77), 0.052, 0.052, brown);
    if (level >= 2) beam(out, 'frame', f.P(0, m.rim), f.P(0, m.rim + 0.8), 0.049, 0.047, brown);
  }
}

function trichora(out, mesh, level) {
  const { outline, floor } = site.trichora;
  extrude(mesh, 'stair', outline, floor - 0.86, floor, slab);
  masonry(out, outline, floor, 0.45, 0.47, level, [18]);
}

function chamberEntry(out, mesh, level) {
  const c = site.crypt,
    [x, z] = c.center,
    y = c.floor;
  extrude(mesh, 'stair', c.outline, y - 1.2, y, slab);
  const f = wallFace(c.entry[1], c.entry[0]);
  const door = wallFace([x - 2.33, z + 1.28], [x + 2.37, z + 1.28]);
  if (level === 0) {
    fbox(out, 'panel', door, 0, door.length, y - 0.16, y + 2.64, -0.63, 0.2, pale);
    return;
  }
  fbox(out, 'panel', door, 0, door.length, y + 1.98, y + 2.64, -0.63, 0.2, pale);
  fbox(out, 'rubble', door, 0, 1.01, y - 0.16, y + 2.03, -0.66, 0.19, shades[1]);
  fbox(out, 'rubble', door, 3.52, door.length, y - 0.16, y + 2.03, -0.66, 0.19, shades[2]);
  fbox(out, 'frame', door, 0.98, 3.53, y, y + 1.98, -0.65, -0.54, dark);
  for (let i = 0; i < c.retaining.length - 1; i++) {
    const f = wallFace(c.retaining[i], c.retaining[i + 1]);
    fbox(out, 'rubble', f, 0, f.length, y - 0.16, y + 1.92, -0.2, 0.33, shades[i]);
  }
  const steps = [2, 5, 9, 12][level];
  for (let i = 0; i < steps; i++) {
    const u = (i * f.length * 0.73) / steps;
    fbox(
      out,
      'stair',
      f,
      u,
      u + (f.length * 0.73) / steps + 0.045,
      y - 0.61,
      y + (1 - i / steps) * 1.85,
      -1.12,
      1.12,
      slab,
    );
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  septichora(out, mesh, level);
  entry(out, mesh, level);
  mausoleum(out, mesh, level);
  trichora(out, mesh, level);
  chamberEntry(out, mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
