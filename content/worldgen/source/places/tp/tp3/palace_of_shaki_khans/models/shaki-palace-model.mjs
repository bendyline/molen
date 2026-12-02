import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  glazed: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  ceramic: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.79 },
};
const C = {
  plaster: rgb('cbb58e'),
  brick: rgb('a98164'),
  base: rgb('b1a38b'),
  wood: rgb('a47041'),
  gold: rgb('c2a06b'),
  dark: rgb('544032'),
  roof: rgb('6e6152'),
  glass: rgb('51554f'),
  blue: rgb('447772'),
  yellow: rgb('b2834e'),
  glaze: ['616446', '694e3f', '50756d', '666785', '88623e', '4e5656', '795e53', '717455'].map(rgb),
};
const F = wallFace(...site.front),
  L = F.length,
  Y = (y) => site.grade + y;
const P = (u, y, d) => F.P(u, Y(y), d);
const board = (out, slot, x, z, a, b, d, tint) =>
  quad4(out, slot, P(x, a, d), P(z, a, d), P(z, b, d), P(x, b, d), tint);
const prism = (out, slot, x, z, a, b, d, e, tint) =>
  fbox(out, slot, F, x, z, Y(a), Y(b), d, e, tint);
const bay = [
  [0.073, 0.191],
  [0.33, 0.67],
  [0.809, 0.927],
];
const niches = [0.258, 0.742];

function upright(out, x, lo, top, depth, level) {
  const w = 0.16;
  prism(out, 'timber', x - w, x + w, lo, top, depth - 0.02, depth + 0.11, C.wood);
  if (level >= 1) {
    prism(
      out,
      'timber',
      x - w - 0.08,
      x + w + 0.08,
      lo,
      lo + 0.27,
      depth - 0.06,
      depth + 0.14,
      C.gold,
    );
    prism(
      out,
      'timber',
      x - w - 0.1,
      x + w + 0.1,
      top - 0.28,
      top,
      depth - 0.045,
      depth + 0.15,
      C.gold,
    );
  }
}

function lattice(out, x, z, a, b, d, columns, rows, level, seed) {
  board(out, 'glazed', x, z, a, b, d, C.glass);
  const dx = (z - x) / columns,
    dy = (b - a) / rows;
  for (let i = 1; i < columns; i++) {
    const u = x + i * dx;
    board(out, 'timber', u - 0.029, u + 0.029, a, b, d + 0.012, C.wood);
  }
  for (let i = 1; i < rows; i++) {
    const y = a + i * dy;
    board(out, 'timber', x, z, y - 0.027, y + 0.027, d + 0.012, C.wood);
  }
  if (level < 2) return;
  const at = (u, y, dz = 0.004) => P(u, y, d + dz);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const x0 = x + (i + 0.5) * dx,
        y0 = a + (j + 0.5) * dy,
        w = dx * 0.286,
        h = dy * 0.303,
        k = (seed + i * 3 + j * 5) % C.glaze.length;
      quad4(
        out,
        'glazed',
        at(x0 - w, y0),
        at(x0, y0 - h),
        at(x0 + w, y0),
        at(x0, y0 + h),
        C.glaze[k],
      );
      if (level === 3) {
        const l = dx * 0.125,
          s = dy * 0.119;
        quad4(
          out,
          'glazed',
          at(x0 - l, y0, 0.009),
          at(x0, y0 - s, 0.009),
          at(x0 + l, y0, 0.009),
          at(x0, y0 + s, 0.009),
          C.glaze[(k + 2) % 8],
        );
      }
    }
}

function panel(out, lo, hi, y, z, level, seed) {
  const d = 0.072;
  for (const h of [y, z - 0.12])
    prism(out, 'timber', lo - 0.045, hi + 0.045, h, h + 0.123, d - 0.03, d + 0.15, C.wood);
  const w = hi - lo,
    n = Math.round(w / 1.29);
  for (let j = 0; j < n; j++) {
    const a = lo + (j * w) / n,
      b = lo + ((j + 1) * w) / n;
    for (const q of [a, b - 0.08]) board(out, 'timber', q, q + 0.077, y, z, d + 0.17, C.gold);
    lattice(
      out,
      a + 0.082,
      b - 0.076,
      y + 0.12,
      z - 0.13,
      d + 0.03,
      level === 0 ? 1 : level === 1 ? 2 : level === 2 ? 4 : 6,
      level === 0 ? 2 : level === 1 ? 3 : level === 2 ? 5 : 8,
      level,
      seed + j,
    );
  }
}
function diamondBand(out, u, a, b, width, level) {
  const d = 0.155;
  board(out, 'plaster', u - width * 0.5, u + width * 0.5, a, b, d, C.plaster);
  const n = Math.round((b - a) / 0.88),
    step = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const y = a + (i + 0.5) * step;
    for (const [j, f] of (level === 0 ? [1, 0.62] : [1, 0.78, 0.53, 0.28]).entries()) {
      const x = width * f * 0.48,
        h = step * f * 0.47,
        dz = d + (j + 1) * 0.009;
      quad4(
        out,
        'ceramic',
        P(u - x, y, dz),
        P(u, y - h, dz),
        P(u + x, y, dz),
        P(u, y + h, dz),
        [C.blue, C.gold, C.dark, C.yellow][j],
      );
    }
  }
}

function entrance(out, u, level) {
  for (const bottom of [0.32, 4.27]) {
    const top = bottom + 3.28,
      w = 1.42,
      rise = 0.84,
      archSpring = top - rise;
    const arch = [
      [-w, 0],
      [-w * 0.71, 0.67 * rise],
      [0, rise],
      [w * 0.71, 0.67 * rise],
      [w, 0],
    ];
    const x = u;
    fan(
      out,
      'timber',
      [
        P(x - w, bottom, 0.095),
        P(x + w, bottom, 0.095),
        ...arch.toReversed().map(([a, y]) => P(x + a, archSpring + y, 0.095)),
      ],
      C.dark,
    );
    for (const [i, [a, h]] of arch.slice(0, -1).entries()) {
      const [b, y] = arch[i + 1],
        d = 0.24;
      quad4(
        out,
        'ceramic',
        P(x + a, archSpring + h, d),
        P(x + b, archSpring + y, d),
        P(x + b * 1.12, archSpring + y * 1.16 + 0.102, d),
        P(x + a * 1.12, archSpring + h * 1.16 + 0.102, d),
        i % 2 ? C.blue : C.gold,
      );
    }
    for (const v of [-w, w]) upright(out, x + v, bottom, archSpring, 0.18, level);
    if (level >= 1) {
      const h = bottom === 0.32 ? 1.9 : 2.18;
      lattice(
        out,
        x - w * 0.86,
        x + w * 0.86,
        bottom + 0.17,
        bottom + h,
        0.14,
        level === 1 ? 3 : 7,
        level === 1 ? 3 : 6,
        level,
        6,
      );
      prism(
        out,
        'timber',
        x - w * 0.91,
        x + w * 0.91,
        bottom + h,
        bottom + h + 0.12,
        0.11,
        0.21,
        C.wood,
      );
    }
    if (level >= 2) {
      for (let j = 0; j < 8; j++) {
        const p = x + (j - 3.5) * 0.305;
        const height = rise * (1 - (0.7 * Math.abs(j - 3.5)) / 3.5);
        board(
          out,
          'ceramic',
          p - 0.055,
          p + 0.055,
          archSpring + 0.07,
          archSpring + height,
          0.13,
          C.glaze[j],
        );
      }
    }
  }
  for (let k = 0; k < 3; k++)
    prism(out, 'base', u - 1.55, u + 1.55, -0.57, 0.16 - k * 0.17, -0.11, 0.32 + k * 0.31, C.base);
}

function roof(out, level) {
  const a = -1.13,
    b = L + 1.13,
    c = 0.88,
    d = -10.17,
    low = 8.01,
    high = 9.86;
  const A = P(a, low, c),
    B = P(b, low, c),
    C0 = P(b, low, d),
    D = P(a, low, d);
  const a0 = P(2.12, high, -4.65),
    b0 = P(L - 2.1, high, -4.65);
  quad4(out, 'roof', A, B, b0, a0, C.roof);
  quad4(out, 'roof', C0, D, a0, b0, C.roof);
  tri(out, 'roof', D, A, a0, C.roof);
  tri(out, 'roof', B, C0, b0, C.roof);
  prism(out, 'timber', a, b, 7.74, 8.025, 0.59, c + 0.03, C.dark);
  prism(out, 'timber', a, b, 7.74, 8.025, d - 0.03, d + 0.24, C.dark);
  if (level >= 1) {
    for (const [u, v] of [
      [a, a + 0.22],
      [b - 0.22, b],
    ])
      prism(out, 'timber', u, v, 7.75, 8.015, d, c, C.dark);
    const n = level === 1 ? 18 : 32;
    for (let i = 0; i < n; i++) {
      const u = (L * (i + 0.35)) / n;
      prism(out, 'timber', u - 0.078, u + 0.078, 7.65, 7.85, 0.1, 0.75, i % 4 ? C.wood : C.dark);
    }
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'base', site.outline, site.foundation, Y(0.42), C.base);
  extrude(mesh, 'brick', site.outline, Y(0.36), Y(7.96), C.brick);
  prism(out, 'plaster', 0.04, L - 0.04, 0.29, 7.94, -0.19, 0.061, C.plaster);
  for (const [left, right] of bay) {
    const lo = L * left,
      hi = L * right;
    for (const [a, b] of [
      [0.42, 3.67],
      [4.26, 7.59],
    ])
      panel(out, lo, hi, a, b, level, Math.floor(lo * 3));
    for (const u of [lo - 0.12, hi + 0.11]) upright(out, u, 0.33, 7.84, 0.16, level);
  }
  for (const r of niches) {
    entrance(out, L * r, level);
    for (const sign of [-1, 1]) diamondBand(out, L * r + sign * 2.2, 0.44, 7.81, 0.93, level);
  }
  for (const y of [0.29, 3.85, 4.03, 7.67])
    prism(out, 'timber', -0.05, L + 0.05, y, y + 0.125, 0.055, 0.3, y === 4.03 ? C.gold : C.wood);
  if (level >= 1) {
    const r = outwardRing(site.outline);
    for (const [i, p] of r.entries()) {
      const S = wallFace(p, r[(i + 1) % r.length]);
      if (S.normal[0] * F.normal[0] + S.normal[1] * F.normal[1] > 0.9 || S.length < 4.3) continue;
      const n = Math.max(1, Math.round(S.length / 4.5));
      for (let j = 0; j < n; j++)
        for (const y of [1.92, 4.95])
          opening(out, S, (S.length * (j + 0.5)) / n, Y(y), 1.05, 1.96, {
            d: 0.04,
            glassSlot: 'glazed',
            glass: C.glass,
            frameSlot: 'timber',
            frame: C.wood,
            frameWidth: level === 1 ? 0.055 : 0.13,
            frameDepth: 0.09,
            mullions: level >= 2 ? 1 : 0,
          });
    }
  }
  roof(out, level);
}

export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
