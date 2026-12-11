import {
  arch,
  at,
  closed,
  edge,
  face,
  pairs,
  palette,
  panel,
  rect,
  shell,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {
  gableRoof,
  pointedArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: surface('wall', 'plaster_lime'),
  stone: surface('wall', 'stone_limestone'),
  trim: surface('trim', 'stone_limestone_raw'),
  tile: surface('roof', 'tile_ceramic'),
  dark: surface('trim', 'metal_painted'),
};
const paint = palette({
  lime: 'efede5',
  stone: '9b9788',
  trim: 'a6a296',
  foot: 'c2bdb0',
  mark: 'b95845',
  tile: '926458',
  cap: '785752',
  black: '424644',
  window: '5b6a70',
  glaze: '727f80',
  forest: '4d514d',
  clock: 'b4964c',
});
const footing = new Map(site.outline.map((p, i) => [p, site.footingHeights[i]]));
const rectBounds = (a, b, c, d) => rect(a, c, b, d);
const structure = (out, x0, x1, z0, z1, top) =>
  shell(out, rectBounds(x0, x1, z0, z1), () => 0.7, top, { wall: 'lime', color: paint.lime });
const roof = (out, a, b, z, w, y, peak, color) =>
  gableRoof(out, 'tile', [a, z], [b, z], w, y, peak, color, {
    overhang: 0.2,
    endSlot: 'lime',
    endColor: paint.lime,
  });
const onSide = (x0, x1, z, side) =>
  side > 0 ? edge([x1, z], [x0, z]) : edge([x0, z], [x1, z]);

function opening(out, w, u, bottom, top, width, tier, { stone = false, slats = false } = {}) {
  const r = width * 0.5,
    rise = stone ? r : width * 0.24;
  arch(
    out,
    w,
    u,
    bottom,
    top - rise,
    r,
    rise,
    0.022,
    tier,
    {
      inner: stone ? paint.black : paint.window,
      trim: stone ? paint.trim : paint.mark,
      width: stone ? 0.115 : 0.093,
    },
    { inner: 'dark', trim: 'trim' },
  );
  if (tier > 1 && slats) {
    for (let i = 1; i <= 6; i++) {
      const y = bottom + ((top - rise - bottom) * i) / 7;
      panel(out, 'dark', w, u - r + 0.025, u + r - 0.025, y, y + 0.039, 0.063, paint.forest);
    }
  } else if (tier > 1) {
    panel(out, 'dark', w, u - 0.024, u + 0.024, bottom, top - 0.11, 0.055, paint.glaze);
    panel(
      out,
      'dark',
      w,
      u - r + 0.02,
      u + r - 0.02,
      bottom + (top - bottom) * 0.53,
      bottom + (top - bottom) * 0.53 + 0.042,
      0.055,
      paint.glaze,
    );
  }
}

function stripe(out, w, y0, y1, depth = 0.034) {
  panel(out, 'trim', w, 0.01, w.length - 0.01, y0, y1, depth, paint.mark);
}

function decorativeEnds(out, rect, top, tier) {
  for (const [a, b] of pairs(closed(rect))) {
    const w = edge(a, b);
    if (tier)
      for (const u of [0.13, w.length - 0.13])
        panel(out, 'trim', w, u - 0.09, u + 0.09, 0.81, top, 0.043, paint.mark);
    if (tier) stripe(out, w, top - 0.16, top - 0.015);
  }
}

function aisleRoof(out, x0, x1, far, near, y0, y1) {
  const z = far + Math.sign(far - near) * 0.22;
  face(
    out,
    'tile',
    [
      [x0 - 0.22, y0 - 0.13, z],
      [x1 + 0.22, y0 - 0.13, z],
      [x1 + 0.18, y1, near],
      [x0 - 0.18, y1, near],
    ],
    [0, 1, 0],
    paint.tile,
  );
  face(
    out,
    'tile',
    [
      [x0 - 0.22, y0 - 0.15, z],
      [x1 + 0.22, y0 - 0.15, z],
      [x1 + 0.18, y0 - 0.13, far],
      [x0 - 0.18, y0 - 0.13, far],
    ],
    [0, -1, 0],
    paint.tile,
  );
  for (const [x, n] of [
    [x0, -1],
    [x1, 1],
  ])
    face(
      out,
      'lime',
      [
        [x, y0, far],
        [x, y0, near],
        [x, y1, near],
      ],
      [n, 0, 0],
      paint.lime,
    );
}

function nave(out, tier) {
  const x0 = -10.18,
    x1 = 18.12,
    z0 = -3.23,
    z1 = 5.8;
  structure(out, x0, x1, z0, z1, 10.06);
  roof(out, x0, x1, (z0 + z1) / 2, z1 - z0, 10.06, 14.31, paint.tile);
  decorativeEnds(out, rectBounds(x0, x1, z0, z1), 10.06, tier);
  for (const [side, z] of [
    [-1, z0],
    [1, z1],
  ]) {
    const w = onSide(x0, x1, z, side);
    for (const x of [-8.65, -5.3, -1.95, 1.4, 4.75, 8.1, 11.45, 14.78]) {
      opening(out, w, side > 0 ? x1 - x : x - x0, 7.52, 9.43, 0.96, tier);
    }
    if (tier) stripe(out, w, 7.34, 7.47, 0.068);
  }
  const west = edge([x0, z1], [x0, z0]);
  for (const u of [3.1, 6.0]) opening(out, west, u, 7.7, 9.55, 1.11, tier);
  for (const [xStart, xEnd, far, inner, side] of [
    [-9.98, 16.4, -7.96, z0, -1],
    [-10.37, 21.7, 11.46, z1, 1],
  ]) {
    const lo = Math.min(far, inner),
      hi = Math.max(far, inner);
    structure(out, xStart, xEnd, lo, hi, 5.91);
    aisleRoof(out, xStart, xEnd, far, inner, 5.91, 7.58);
    decorativeEnds(out, rectBounds(xStart, xEnd, lo, hi), 5.91, tier);
    const w = onSide(xStart, xEnd, far, side);
    for (const u of [1.38, 4.45, 7.5, 10.65, 13.8, 17, 20.2, 23.4])
      if (u < w.length - 1.2)
        opening(out, w, u, u < 7.6 ? 2.68 : 1.85, 5.18, u < 7.6 ? 0.63 : 1.02, tier);
  }
}

function lowerRanges(out, tier) {
  const porch = rectBounds(-17.7, -10.15, -5.16, 6.63);
  structure(out, -17.7, -10.15, -5.16, 6.63, 6.14);
  roof(out, -17.7, -10.15, 0.735, 11.79, 6.14, 9.37, paint.tile);
  decorativeEnds(out, porch, 6.14, tier);
  opening(out, edge(porch[3], porch[0]), 5.51, 0.74, 3.23, 1.62, tier);
  const choir = rectBounds(18.08, 21.62, 0.45, 4.68);
  shell(out, choir, () => 0.7, 9.87, { wall: 'stone', color: paint.stone });
  face(
    out,
    'tile',
    [
      [21.8, 9.76, 0.29],
      [21.8, 9.76, 4.79],
      [17.94, 12.1, 4.79],
      [17.94, 12.1, 0.29],
    ],
    [0, 1, 0],
    paint.tile,
  );
  const east = edge(choir[1], choir[2]);
  const u = east.length / 2;
  const head = pointedArch(0.83, 1.18, tier > 0 ? 7 : 4);
  panel(out, 'dark', east, u - 0.83, u + 0.83, 3.09, 6.61, 0.026, paint.black);
  face(
    out,
    'dark',
    head.map(([x, y]) => east.p(u + x, 6.61 + y, 0.027)),
    east.normal,
    paint.black,
  );
  if (tier > 0) {
    const outline = [
      [u - 0.83, 3.09],
      ...head.map(([x, y]) => [u + x, 6.61 + y]),
      [u + 0.83, 3.09],
    ];
    for (const [[a, b], [c, d]] of pairs(outline))
      beam(out, 'trim', east.p(a, b, 0.06), east.p(c, d, 0.06), 0.132, 0.09, paint.trim);
    panel(out, 'trim', east, u - 0.031, u + 0.031, 3.12, 7.12, 0.096, paint.trim);
  }
}

function tower(out, square, eave, peak, tier) {
  const [cx, cz] = [0, 1].map((axis) =>
    square.reduce((sum, p) => sum + p[axis], 0) / square.length,
  );
  shell(out, square, () => 0.7, eave, { wall: 'stone', color: paint.stone });
  for (const [a, b] of pairs(closed(square))) {
    const w = edge(a, b),
      mid = w.length / 2;
    for (const sign of [-1, 1])
      opening(
        out,
        w,
        mid + sign * w.length * 0.22,
        eave - 3.73,
        eave - 1.15,
        w.length * 0.27,
        tier,
        { stone: true, slats: true },
      );
    panel(out, 'trim', w, 0.016, w.length - 0.016, eave - 4.02, eave - 3.78, 0.055, paint.trim);
    if (cz < 0 && w.normal[0] > 0.99) {
      const n = tier > 1 ? 18 : 10;
      const dial = Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * Math.PI) / n;
        return w.p(mid + 0.65 * Math.cos(a), 11.95 + 0.65 * Math.sin(a), 0.08);
      });
      face(out, 'dark', dial, w.normal, paint.clock);
      beam(
        out,
        'dark',
        w.p(mid, 11.95, 0.12),
        w.p(mid - 0.16, 12.28, 0.12),
        0.042,
        0.029,
        paint.black,
      );
      beam(
        out,
        'dark',
        w.p(mid, 11.95, 0.12),
        w.p(mid + 0.33, 12.12, 0.12),
        0.049,
        0.029,
        paint.black,
      );
    }
    if (tier) {
      for (const y of [1.84, 5.35, 8.7, eave - 5.55])
        opening(out, w, mid, y, y + 0.78, 0.34, tier, { stone: true });
      for (const u of [0.16, w.length - 0.16])
        for (let y = 1.1; y < eave - 0.7; y += 0.82)
          panel(out, 'trim', w, u - 0.135, u + 0.135, y, y + 0.34, 0.05, paint.trim);
    }
  }
  const base = square.map(([x, z]) => [cx + (x - cx) * 1.07, cz + (z - cz) * 1.07]);
  const apex = [cx, peak, cz];
  for (const [a, b] of pairs(closed(base)))
    face(out, 'tile', [at(a, eave), at(b, eave), apex], [0, 1, 0], paint.cap);
  beam(out, 'dark', apex, [cx, peak + 0.78, cz], 0.033, 0.033, paint.black);
  beam(
    out,
    'dark',
    [cx - 0.26, peak + 0.58, cz],
    [cx + 0.26, peak + 0.58, cz],
    0.029,
    0.029,
    paint.black,
  );
}

function build(out, tier) {
  shell(out, site.outline, (p) => footing.get(p) - 0.55, 0.93, {
    wall: 'trim',
    color: paint.foot,
  });
  nave(out, tier);
  lowerRanges(out, tier);
  tower(out, rectBounds(16.44, 21.62, -4.92, 0.45), 17.46, 24.64, tier);
  tower(out, site.southTower.outline, 17.37, 24.46, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
