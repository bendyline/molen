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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  carved: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.97 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  inset: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.86 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
};
const { axis, front, dim, porch } = site;
const { west, east, north, south } = dim;
const center = (north + south) * 0.5;
const red = rgb('ae4639');
const trim = rgb('a13e31');
const bright = rgb('bc5042');
const terra = rgb('795548');
const white = rgb('efe6cd');
const stone = rgb('ad9989');
const dark = rgb('40322c');
const darkGreen = rgb('454a40');
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(XZ(a), XZ(b));
const tint = (color, t) => color.map((c) => c * t);
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
const box = (out, slot, u0, u1, v0, v1, y0, y1, c) =>
  extrude(out, slot, rect(u0, u1, v0, v1).map(XZ), y0, y1, c);
const relief = (out, slot, f, u, y, width, height, d, c) =>
  fbox(out, slot, f, u - width * 0.5, u + width * 0.5, y, y + height, 0.007, d, c);
const westWall = F([west, north], [west, south]);

function archRange(out, f, m, r, base, spring, rise, top, level, thickness = 0.38) {
  const arc = roundArch(r, [3, 5, 9, 15][level]).map(([u, y]) => [u, (y * rise) / r]);
  const point = ([x, y], d) => f.P(m + x, spring + y, d);
  for (let i = 1; i < arc.length; i++) {
    const a = arc[i - 1],
      b = arc[i],
      l = point(a, 0),
      r = point(b, 0),
      ll = point(a, -thickness),
      rr = point(b, -thickness);
    quad4(out, 'lime', l, r, f.P(m + b[0], top), f.P(m + a[0], top), red);
    quad4(
      out,
      'lime',
      rr,
      ll,
      f.P(m + a[0], top, -thickness),
      f.P(m + b[0], top, -thickness),
      tint(red, 0.89),
    );
    quad4(out, 'lime', r, l, ll, rr, tint(red, 0.84));
    if (level < 1) continue;
    const ro = 1 + 0.155 / Math.max(0.5, Math.hypot(a[0], a[1]));
    const so = 1 + 0.155 / Math.max(0.5, Math.hypot(b[0], b[1]));
    quad4(
      out,
      'lime',
      point(a, 0.037),
      point(b, 0.037),
      point([b[0] * so, b[1] * so], 0.037),
      point([a[0] * ro, a[1] * ro], 0.037),
      tint(bright, 0.963 + 0.062 * Math.cos(i * 0.65)),
    );
  }
  if (level > 1)
    for (const s of [-1, 1])
      relief(out, 'lime', f, m + s * (r + 0.077), base, 0.119, spring - base, 0.044, bright);
}

function arcadedWall(out, f, centers, base, top, level) {
  const spring = 2.53,
    rise = 1.32;
  const candidates = [[0, centers[0].u - centers[0].r]];
  for (let i = 0; i < centers.length; i++) {
    const { u, r } = centers[i];
    archRange(out, f, u, r, base, spring, rise, top, level);
    const next = centers[i + 1];
    candidates.push([u + r, next ? next.u - next.r : f.length]);
  }
  for (const [a, b] of candidates) {
    fbox(out, 'lime', f, a, b, base, top, -0.38, 0, red, { bottom: true });
    if (level > 0) {
      const w = Math.min(0.5, b - a + 0.06),
        u = (a + b) * 0.5;
      relief(out, 'lime', f, u, base, w, 0.28, 0.093, trim);
      relief(out, 'lime', f, u, top - 0.35, w, 0.18, 0.074, bright);
    }
  }
}

function arcade(out, level) {
  const { west: u, north: a, south: b, floor: h } = porch;
  const frontage = F([u, a], [u, b]);
  const n = 3;
  const bays = Array.from({ length: n }, (_, i) => ({
    u: (frontage.length * (i + 0.5)) / n,
    r: i === 1 ? 1.56 : 1.43,
  }));
  arcadedWall(out, frontage, bays, h, 4.12, level);
  for (const f of [F([west, a], [u, a]), F([u, b], [west, b])]) {
    const m = f.length * 0.5;
    const r = 0.81;
    archRange(out, f, m, r, h, 2.38, 0.95, 4.13, level, 0.31);
    fbox(out, 'lime', f, 0, m - r, h, 4.13, -0.31, 0, trim);
    fbox(out, 'lime', f, m + r, f.length, h, 4.13, -0.31, 0, trim);
  }
  box(out, 'carved', u - 0.09, west + 0.06, a - 0.04, b + 0.04, -0.95, h, stone);
  box(out, 'carved', u - 0.61, u + 0.04, a - 0.04, b + 0.04, -0.84, 0.24, tint(stone, 0.95));
  box(out, 'carved', u - 0.34, u + 0.04, a - 0.06, b + 0.06, 0.22, 0.47, stone);
  box(out, 'lime', u - 0.13, west + 0.06, a - 0.1, b + 0.1, 4.06, 4.23, tint(trim, 0.83));
  box(out, 'lime', u - 0.22, west + 0.04, a - 0.2, b + 0.2, 4.22, 4.48, red);
  box(out, 'lime', u - 0.19, west + 0.09, a - 0.17, b + 0.17, 4.48, 4.56, bright);
  box(out, 'tile', u - 0.13, west + 0.03, a - 0.14, b + 0.14, 4.55, 4.62, tint(terra, 0.87));
  opening(out, westWall, westWall.length * 0.5, h + 0.028, 2.63, 3.18, {
    head: 'round',
    glassSlot: 'wood',
    glass: dark,
    frameSlot: 'lime',
    frame: trim,
    frameWidth: level < 1 ? 0 : 0.19,
    frameDepth: 0.216,
    d: 0.176,
    sill: false,
  });
  if (level > 1) {
    const m = westWall.length * 0.5;
    for (const offset of [-0.59, 0.59]) {
      for (const y of [h + 0.26, h + 1.2]) {
        fbox(
          out,
          'wood',
          westWall,
          m + offset - 0.38,
          m + offset + 0.38,
          y,
          y + 0.66,
          0.173,
          0.184,
          rgb('5e4031'),
        );
        fbox(
          out,
          'wood',
          westWall,
          m + offset - 0.32,
          m + offset + 0.32,
          y + 0.061,
          y + 0.604,
          0.183,
          0.192,
          dark,
        );
      }
    }
    fbox(
      out,
      'wood',
      westWall,
      m - 0.017,
      m + 0.017,
      h + 0.057,
      h + 2.44,
      0.177,
      0.199,
      rgb('634436'),
    );
  }
}

function nave(out, level) {
  box(out, 'lime', west, east, north, south, -1.29, 9.55, red);
  box(
    out,
    'lime',
    west - 0.08,
    east + 0.08,
    north - 0.11,
    south + 0.11,
    -1.22,
    1.13,
    tint(trim, 0.91),
  );
  box(out, 'lime', west - 0.15, east + 0.15, north - 0.15, south + 0.15, 1.1, 1.46, bright);
  box(out, 'lime', west - 0.15, east + 0.15, north - 0.15, south + 0.15, 9.13, 9.39, trim);
  box(out, 'lime', west - 0.19, east + 0.19, north - 0.19, south + 0.19, 9.39, 9.64, bright);
  const n = 4;
  for (const f of [F([west, south], [east, south]), F([east, north], [west, north])]) {
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * f.length) / n;
      opening(out, f, u, 3.01, 1.78, 3.88, {
        head: 'round',
        glassSlot: 'inset',
        glass: rgb('493934'),
        frameSlot: 'lime',
        frame: trim,
        frameWidth: level < 1 ? 0 : 0.225,
        frameDepth: 0.137,
        sill: level > 0,
        d: 0.043,
      });
      if (level > 1) {
        relief(out, 'wood', f, u, 3.06, 0.055, 3.67, 0.077, dark);
        relief(out, 'wood', f, u, 4.88, 1.68, 0.071, 0.081, dark);
      }
      if (level < 1) continue;
      const x = ((i + 1) * f.length) / n - 0.19;
      relief(out, 'lime', f, x, 1.54, 0.54, 7.45, 0.194, tint(bright, 0.94));
      relief(out, 'lime', f, x, 1.37, 0.7, 0.35, 0.247, trim);
      relief(out, 'lime', f, x, 8.94, 0.76, 0.27, 0.222, bright);
    }
  }
  const rear = F([east, south], [east, north]);
  for (const d of [-1, 1]) {
    const m = rear.length * (0.5 + d * 0.215);
    opening(out, rear, m, 3.55, 1.54, 3.17, {
      head: 'round',
      glassSlot: 'inset',
      glass: dark,
      frameSlot: 'lime',
      frame: trim,
      frameWidth: level < 2 ? 0 : 0.145,
      frameDepth: 0.11,
      d: 0.04,
      sill: false,
    });
  }
  const a = W(west - 0.024, 9.61, north - 0.22),
    b = W(east + 0.39, 9.61, north - 0.22);
  const c = W(east + 0.39, 9.61, south + 0.22),
    d = W(west - 0.024, 9.61, south + 0.22);
  const h = 13.55,
    p0 = W(west - 0.019, h, center),
    p1 = W(east + 0.37, h, center);
  quad4(out, 'tile', a, p0, p1, b, terra);
  quad4(out, 'tile', d, c, p1, p0, tint(terra, 0.95));
  tri(out, 'lime', b, p1, c, tint(red, 0.97));
  if (level > 1) {
    const n = level === 2 ? 12 : 27;
    for (let i = 0; i < n; i++) {
      const x = west + 0.1 + ((east - west - 0.15) * i) / n;
      quad4(
        out,
        'tile',
        W(x, 13.587, center - 0.13),
        W(x, 13.587, center + 0.13),
        W(x + 0.47, 13.587, center + 0.13),
        W(x + 0.47, 13.587, center - 0.13),
        tint(terra, 1.09 + 0.08 * Math.cos(i * 1.97)),
      );
    }
  }
}

const glyphs = {
  A: ['010', '101', '111', '101', '101'],
  C: ['111', '100', '100', '100', '111'],
  E: ['111', '100', '110', '100', '111'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  K: ['101', '110', '100', '110', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  R: ['110', '101', '110', '101', '101'],
  S: ['111', '100', '111', '001', '111'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  1: ['010', '110', '010', '010', '111'],
  7: ['111', '001', '010', '010', '010'],
  5: ['111', '100', '111', '001', '111'],
  3: ['111', '001', '111', '001', '111'],
};

function inscription(out, f, m, base, text, step) {
  const u0 = m - (text.length * 4 - 1) * step * 0.5;
  for (let j = 0; j < text.length; j++) {
    const pattern = glyphs[text[j]];
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 3; x++) {
        if (pattern[y][x] !== '1') continue;
        const u = u0 + (j * 4 + x) * step,
          v = base + (4 - y) * step;
        const d = 0.335;
        quad4(
          out,
          'carved',
          f.P(u, v, d),
          f.P(u + step, v, d),
          f.P(u + step, v + step, d),
          f.P(u, v + step, d),
          white,
        );
      }
    }
  }
}

function roundel(out, f, u, y, r, level) {
  const n = level === 1 ? 8 : 18;
  const P = (angle, size, depth) =>
    f.P(u + size * Math.cos(angle), y + size * Math.sin(angle), depth);
  fan(
    out,
    'inset',
    Array.from({ length: n }, (_, i) => P((i * Math.PI * 2) / n, r, 0.033)),
    dark,
  );
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n;
    quad4(
      out,
      'lime',
      P(a, r + 0.083, 0.093),
      P(b, r + 0.083, 0.093),
      P(b, r, 0.093),
      P(a, r, 0.093),
      bright,
    );
  }
}

function frontGable(out, level) {
  const f = westWall,
    m = f.length * 0.5;
  fbox(out, 'lime', f, 0, f.length, 8.94, 11.07, -0.56, 0.32, red);
  fbox(out, 'lime', f, -0.07, f.length + 0.07, 8.97, 9.19, -0.73, 0.43, trim);
  fbox(out, 'lime', f, -0.09, f.length + 0.09, 9.24, 9.47, -0.72, 0.49, bright);
  fbox(out, 'lime', f, -0.09, f.length + 0.09, 10.92, 11.15, -0.68, 0.46, trim);
  fbox(out, 'lime', f, -0.14, f.length + 0.14, 11.13, 11.29, -0.69, 0.5, bright);
  const radius = f.length * 0.468,
    rise = 4.57,
    s = 11.25;
  const angle = roundArch(radius, [10, 18, 27, 48][level]);
  const gable = angle.map(([x, y]) => [m + x, s + (rise * y) / radius]);
  fan(
    out,
    'lime',
    gable.toReversed().map(([x, y]) => f.P(x, y, 0.28)),
    red,
  );
  fan(
    out,
    'lime',
    gable.map(([x, y]) => f.P(x, y, -0.56)),
    tint(red, 0.92),
  );
  for (let i = 1; i < gable.length; i++) {
    const [[a, b], [c, d]] = [gable[i - 1], gable[i]];
    quad4(out, 'lime', f.P(c, d, 0.28), f.P(a, b, 0.28), f.P(a, b, -0.56), f.P(c, d, -0.56), trim);
    if (level < 1) continue;
    const ax = (a - m) * 0.963 + m,
      cy = (c - m) * 0.963 + m,
      by = s + (b - s) * 0.952,
      dy = s + (d - s) * 0.952;
    quad4(
      out,
      'lime',
      f.P(a, b, 0.349),
      f.P(ax, by, 0.349),
      f.P(cy, dy, 0.349),
      f.P(c, d, 0.349),
      bright,
    );
  }
  if (level > 0) {
    for (const x of [m - 5.36, m, m + 5.39]) roundel(out, f, x, 6.69, 0.165, level);
  }
  relief(out, 'carved', f, m, 11.84, 0.44, 2.96, 0.432, white);
  relief(out, 'carved', f, m, 13.79, 2.13, 0.41, 0.448, white);
  for (const side of [-1, 1]) {
    const x = m + side * 1.59;
    relief(out, 'lime', f, x, 11.3, 0.38, 4.2, 0.385, trim);
    if (level > 1) relief(out, 'lime', f, x, 15.31, 0.67, 0.21, 0.47, bright);
  }
  for (const x of [
    m - f.length * 0.465,
    m - f.length * 0.16,
    m + f.length * 0.16,
    m + f.length * 0.465,
  ]) {
    relief(out, 'lime', f, x, 4.62, 0.44, 4.46, 0.18, tint(bright, 0.96));
    if (level > 0) relief(out, 'lime', f, x, 8.99, 0.61, 2.23, 0.39, trim);
  }
  if (level > 1) {
    inscription(out, f, m - 4.42, 9.95, 'CHRIST', 0.128);
    inscription(out, f, m, 9.95, 'CHURCH', 0.128);
    inscription(out, f, m + 4.43, 9.95, 'MELAKA', 0.128);
    inscription(out, f, m, 9.61, '1753', 0.055);
  }
}

function roundStack(out, slot, u, v, rows, n, color) {
  const loops = rows.map(([y, r]) =>
    outwardRing(
      Array.from({ length: n }, (_, i) => {
        const a = (i * Math.PI * 2) / n;
        return XZ([u + r * Math.cos(a), v + r * Math.sin(a)]);
      }),
    ).map(([x, z]) => [x, y, z]),
  );
  for (let i = 1; i < loops.length; i++) {
    const a = loops[i - 1],
      b = loops[i];
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      quad4(out, slot, a[j], a[k], b[k], b[j], tint(color, 1 + 0.062 * Math.cos(j * 1.54)));
    }
  }
  fan(out, slot, loops.at(-1), color);
  fan(out, slot, loops[0].toReversed(), color);
}

function bellcote(out, level) {
  const u = west - 0.25,
    c = center;
  box(out, 'lime', u - 0.34, u + 0.73, c - 1.65, c + 1.65, 15.5, 15.88, trim);
  box(out, 'lime', u - 0.28, u + 0.66, c - 1.44, c + 1.44, 15.84, 16.05, bright);
  const bottom = 16.01,
    top = 17.43;
  const outside = F([u - 0.31, c - 1.33], [u - 0.31, c + 1.33]);
  const inside = F([u + 0.62, c + 1.33], [u + 0.62, c - 1.33]);
  for (const f of [outside, inside])
    archRange(out, f, f.length * 0.5, 0.61, bottom, 16.66, 0.5, top, level, 0.1);
  for (const side of [-1, 1]) {
    const z = c + side * 0.98;
    box(out, 'lime', u - 0.31, u + 0.62, z - 0.37, z + 0.37, bottom, top, red);
    if (level > 0) {
      box(out, 'lime', u - 0.41, u + 0.69, z - 0.41, z + 0.41, 16.67, 16.83, trim);
      box(out, 'lime', u - 0.38, u + 0.67, z - 0.36, z + 0.36, bottom, bottom + 0.14, bright);
    }
  }
  box(out, 'lime', u - 0.39, u + 0.7, c - 1.43, c + 1.43, 17.37, 17.62, trim);
  box(out, 'lime', u - 0.34, u + 0.62, c - 1.12, c + 1.12, 17.62, 17.88, red);
  box(out, 'lime', u - 0.25, u + 0.55, c - 0.83, c + 0.83, 17.88, 18.19, trim);
  roundStack(
    out,
    'metal',
    u + 0.09,
    c,
    [
      [16.12, 0.43],
      [16.22, 0.44],
      [16.4, 0.32],
      [16.68, 0.24],
      [16.74, 0.12],
    ],
    level === 0 ? 6 : 16,
    darkGreen,
  );
  box(out, 'metal', u - 0.08, u + 0.28, c - 0.07, c + 0.07, 16.66, 17.36, darkGreen);
  roundStack(
    out,
    'metal',
    u + 0.12,
    c,
    [
      [18.17, 0.19],
      [18.3, 0.31],
      [18.54, 0.28],
      [18.73, 0.086],
      [19.19, 0.041],
    ],
    level < 2 ? 6 : 13,
    darkGreen,
  );
  if (level > 0) {
    const h = 19.05;
    box(out, 'metal', u - 0.34, u + 0.59, c - 0.03, c + 0.03, h, h + 0.054, darkGreen);
    box(out, 'metal', u + 0.09, u + 0.16, c - 0.32, c + 0.32, h + 0.15, h + 0.2, darkGreen);
    tri(
      out,
      'metal',
      W(u + 0.16, h + 0.18, c + 0.21),
      W(u + 0.16, h + 0.18, c + 0.45),
      W(u + 0.16, h + 0.29, c + 0.32),
      darkGreen,
    );
    tri(
      out,
      'metal',
      W(u + 0.09, h + 0.18, c + 0.45),
      W(u + 0.09, h + 0.18, c + 0.21),
      W(u + 0.09, h + 0.29, c + 0.32),
      darkGreen,
    );
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  nave(out, level);
  arcade(out, level);
  frontGable(out, level);
  bellcote(out, level);
}
export const buildSkyline = layered(
  outward(function buildSkyline(out) {
    build(out, 0);
  }),
);
export const buildDistrict = layered(
  outward(function buildDistrict(out) {
    build(out, 1);
  }),
);
export const buildStreet = layered(
  outward(function buildStreet(out) {
    build(out, 2);
  }),
);
export const buildCloseup = layered(
  outward(function buildCloseup(out) {
    build(out, 3);
  }),
);
export const buildMaster = buildCloseup;
