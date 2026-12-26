/**
 * Stanley Bridge: a straight, haunched concrete deck on platforms over the bay, with two pairs of
 * belvedere towers whose arches span the sidewalks. +X runs along the bridge toward Montaza, +Z is
 * the beach side, Y = 0 is sea level.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9, metallic: 0 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84, metallic: 0 },
  asphalt: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.12 },
};

const ashlar = rgb('d6c8a6');
const cream = rgb('e2d8bd');
const brick = rgb('bd8058');
const tile = rgb('c65c36');
const eaves = rgb('a68c68');
const concrete = rgb('b4ab94');
const underside = rgb('8f8876');
const cap = rgb('aba58f');
const pile = rgb('7e7260');
const road = rgb('5b5f60');
const paving = rgb('b3a487');
const paint = rgb('e6e6de');
const iron = rgb('56605f');
const lantern = rgb('e9e0bd');
const dark = rgb('3c3a35');

/** Half length between the mapped bridge ends, half width, and the deck height over the sea. */
export const HALF_LENGTH = 146;
const EDGE = 14.5;
const CURB = 9.5;
export const DECK = 10;
const WALK = DECK + 0.18;
const SPAN = 46;
const TOWERS = [-92, 92];
const MONUMENTS = [-46, 0, 46];
const SEABED = -5;

const levels = {
  skyline: { haunch: 2, detail: 0, arch: 0, piles: false },
  district: { haunch: 4, detail: 1, arch: 3, piles: true },
  street: { haunch: 8, detail: 2, arch: 6, piles: true },
  closeup: { haunch: 12, detail: 3, arch: 9, piles: true },
};

const depthAt = (x) => {
  const t = (((x + 3 * SPAN) % SPAN) + SPAN) % SPAN;
  if (Math.abs(x) > 3 * SPAN) return 3;
  return 1.25 + 1.75 * (2 * (t / SPAN) - 1) ** 2;
};

function deck(out, level) {
  const stations = [-HALF_LENGTH];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < level.haunch; j++) stations.push(-3 * SPAN + (i + j / level.haunch) * SPAN);
  stations.push(3 * SPAN, HALF_LENGTH);
  const strip = (slot, z0, z1, y, color) =>
    quad4(
      out,
      slot,
      [-HALF_LENGTH, y, z1],
      [HALF_LENGTH, y, z1],
      [HALF_LENGTH, y, z0],
      [-HALF_LENGTH, y, z0],
      color,
    );
  strip('asphalt', -CURB, CURB, DECK, road);
  for (const side of [-1, 1]) {
    strip(
      'trim',
      Math.min(side * CURB, side * EDGE),
      Math.max(side * CURB, side * EDGE),
      WALK,
      paving,
    );
    const F = facade([side * -HALF_LENGTH, side * EDGE], [side, 0]);
    const length = 2 * HALF_LENGTH;
    quad4(
      out,
      'trim',
      F.P(0, DECK - 0.75),
      F.P(length, DECK - 0.75),
      F.P(length, WALK),
      F.P(0, WALK),
      cream,
    );
    quad4(
      out,
      'trim',
      F.P(length, DECK, CURB - EDGE),
      F.P(0, DECK, CURB - EDGE),
      F.P(0, WALK, CURB - EDGE),
      F.P(length, WALK, CURB - EDGE),
      cream,
    );
    // Cantilever from the edge back to the box girder.
    quad4(
      out,
      'concrete',
      F.P(length, DECK - 0.75),
      F.P(0, DECK - 0.75),
      F.P(0, DECK - 1.2, -2.7),
      F.P(length, DECK - 1.2, -2.7),
      underside,
    );
  }
  const web = EDGE - 2.7;
  for (let i = 0; i + 1 < stations.length; i++) {
    const [a, b] = [stations[i], stations[i + 1]];
    const at = (x) => DECK - depthAt(Math.abs(x) >= 3 * SPAN ? 3 * SPAN : x);
    const [ya, yb] = [at(a), at(b)];
    quad4(
      out,
      'concrete',
      [a, ya, web],
      [b, yb, web],
      [b, DECK - 1.1, web],
      [a, DECK - 1.1, web],
      concrete,
    );
    quad4(
      out,
      'concrete',
      [b, yb, -web],
      [a, ya, -web],
      [a, DECK - 1.1, -web],
      [b, DECK - 1.1, -web],
      concrete,
    );
    quad4(out, 'concrete', [a, ya, -web], [b, yb, -web], [b, yb, web], [a, ya, web], underside);
  }
  if (level.detail > 1) {
    // One solid line between the directions and broken lane lines.
    const line = (x0, x1, z) =>
      quad4(
        out,
        'asphalt',
        [x0, DECK + 0.035, z + 0.09],
        [x1, DECK + 0.035, z + 0.09],
        [x1, DECK + 0.035, z - 0.09],
        [x0, DECK + 0.035, z - 0.09],
        paint,
      );
    line(-HALF_LENGTH, HALF_LENGTH, 0);
    for (let x = -HALF_LENGTH + 4; x < HALF_LENGTH - 6; x += 9)
      for (const z of [-6.2, -3.1, 3.1, 6.2]) line(x, x + 3, z);
  }
}

function pier(out, x, level) {
  const long = 17.4;
  // Pile platform just over the water, with a raised rim under each end.
  abox(out, 'concrete', [x - 4.2, 1.2, -long], [x + 4.2, 3.7, long], cap);
  for (const side of [-1, 1]) {
    const z0 = side > 0 ? long - 6.6 : -long - 0.25;
    abox(out, 'concrete', [x - 4.45, 2.7, z0], [x + 4.45, 4.35, z0 + 6.85], cap);
  }
  abox(out, 'concrete', [x - 1.7, 3.6, -10.6], [x + 1.7, DECK - 2.9, 10.6], concrete, {
    bottom: false,
  });
  if (!level.piles) {
    abox(out, 'concrete', [x - 3.4, SEABED, -16], [x + 3.4, 1.3, 16], pile);
    return;
  }
  for (const dx of [-2.7, 2.7])
    for (let k = 0; k < 6; k++) {
      const z = -15.2 + k * 6.08;
      abox(out, 'concrete', [x + dx - 0.7, SEABED, z - 0.7], [x + dx + 0.7, 1.25, z + 0.7], pile, {
        bottom: false,
      });
    }
}

function abutment(out, side) {
  const [a, b] = side < 0 ? [-HALF_LENGTH, -3 * SPAN + 1.5] : [3 * SPAN - 1.5, HALF_LENGTH];
  abox(out, 'concrete', [a, SEABED, -EDGE + 1.2], [b, DECK - 1.15, EDGE - 1.2], concrete, {
    bottom: false,
  });
}

/** A wall with arched openings: front, back, jambs and arch soffits. Openings: [u, half, y0, spring, points]. */
function archedWall(out, slot, F, length, y0, y1, thick, openings, color, trimColor) {
  const both = (points, c = color) => {
    quad4(out, slot, ...points.map(([u, y]) => F.P(u, y, 0)), c);
    quad4(out, slot, ...points.map(([u, y]) => F.P(u, y, -thick)).reverse(), c);
  };
  let from = 0;
  for (const [u, half, sill, spring, head] of openings) {
    both([
      [from, y0],
      [u - half, y0],
      [u - half, y1],
      [from, y1],
    ]);
    if (sill > y0)
      both([
        [u - half, y0],
        [u + half, y0],
        [u + half, sill],
        [u - half, sill],
      ]);
    for (let i = 0; i + 1 < head.length; i++) {
      const [a, b] = [head[i], head[i + 1]];
      both([
        [u + a[0], spring + a[1]],
        [u + b[0], spring + b[1]],
        [u + b[0], y1],
        [u + a[0], y1],
      ]);
      quad4(
        out,
        slot,
        F.P(u + a[0], spring + a[1], -thick),
        F.P(u + b[0], spring + b[1], -thick),
        F.P(u + b[0], spring + b[1], 0),
        F.P(u + a[0], spring + a[1], 0),
        trimColor ?? color,
      );
    }
    for (const s of [-1, 1]) {
      const q = [
        F.P(u + s * half, sill, 0),
        F.P(u + s * half, sill, -thick),
        F.P(u + s * half, spring, -thick),
        F.P(u + s * half, spring, 0),
      ];
      quad4(out, slot, ...(s < 0 ? q : q.reverse()), color);
    }
    from = u + half;
  }
  both([
    [from, y0],
    [length, y0],
    [length, y1],
    [from, y1],
  ]);
}

/** Raised band round an arch head and down its jambs. */
function archivolt(out, F, u, half, sill, spring, head, width, proud, color) {
  const path = [[-half, sill - spring], ...head, [half, sill - spring]];
  for (let i = 0; i + 1 < path.length; i++) {
    const grow = ([a, b], up) => {
      const l = Math.hypot(a, Math.max(0, b)) || 1;
      return b < 0 || !up
        ? [a + Math.sign(a) * width, b]
        : [a + (a / l) * width, b + (b / l) * width];
    };
    const [a, b] = [path[i], path[i + 1]];
    const [c, d] = [grow(b, true), grow(a, true)];
    const p = ([x, y], out0) => F.P(u + x, spring + y, out0);
    quad4(out, 'trim', p(a, proud), p(b, proud), p(c, proud), p(d, proud), color);
    quad4(out, 'trim', p(d, proud), p(c, proud), p(c, 0), p(d, 0), color);
    quad4(out, 'trim', p(b, proud), p(a, proud), p(a, 0), p(b, 0), color);
  }
}

function tower(out, x, side, level) {
  const half = 2.5;
  const z = side * (EDGE - half + 0.2);
  const rise = (y) => DECK + y;
  const frames = [
    [facade([x - half, z + half], [1, 0]), side > 0 ? 'outer' : 'inner'],
    [facade([x + half, z + half], [0, -1]), 'walk'],
    [facade([x + half, z - half], [-1, 0]), side > 0 ? 'inner' : 'outer'],
    [facade([x - half, z - half], [0, 1]), 'walk'],
  ];
  const w = 2 * half;
  // The tower stands on the platform and reaches up through the edge of the deck.
  abox(out, 'stone', [x - half, 3.6, z - half], [x + half, WALK + 0.05, z + half], ashlar, {
    bottom: false,
  });
  const shaftTop = rise(11.1);
  if (level.arch) {
    const wide = roundArch(1.42, level.arch);
    const narrow = pointedArch(0.62, 1.1, level.arch);
    for (const [F, kind] of frames) {
      const open =
        kind === 'outer'
          ? [[half, 0.62, rise(1.2), rise(2.9), narrow]]
          : [[half, 1.42, WALK, rise(2.7), wide]];
      archedWall(out, 'stone', F, w, WALK, rise(5.1), 0.55, open, ashlar, cream);
      if (level.detail > 1 && kind !== 'outer')
        archivolt(out, F, half, 1.42, rise(2.2), rise(2.7), wide, 0.42, 0.09, cream);
    }
    abox(out, 'stone', [x - half, rise(5.05), z - half], [x + half, shaftTop, z + half], ashlar);
  } else {
    abox(out, 'stone', [x - half, WALK, z - half], [x + half, shaftTop, z + half], ashlar);
    for (const [F, kind] of frames)
      if (kind !== 'outer')
        quad4(
          out,
          'stone',
          F.P(half - 1.3, WALK, 0.06),
          F.P(half + 1.3, WALK, 0.06),
          F.P(half + 1.3, rise(3.9), 0.06),
          F.P(half - 1.3, rise(3.9), 0.06),
          dark,
        );
  }
  for (const [F, kind] of frames) {
    const panel = (u0, u1, y0, y1, d) =>
      quad4(out, 'brick', F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), brick);
    panel(1.05, 3.95, rise(5.9), rise(10.8), 0.04);
    if (level.detail > 1) {
      // Toothed quoins leave the brick field with a stepped edge.
      for (let k = 0; k < 5; k++)
        for (const [a, b] of [
          [0.62, 1.05],
          [3.95, 4.38],
        ])
          if (k % 2 === 0) panel(a, b, rise(5.9 + k * 0.42), rise(6.32 + k * 0.42), 0.04);
      const head = pointedArch(0.98, 1.45, level.arch);
      const glass = [[-0.98, 0], ...head, [0.98, 0]].map(([a, b]) =>
        F.P(half + a, rise(8.35) + b, 0.075),
      );
      const low = [F.P(half - 0.98, rise(7.1), 0.075), F.P(half + 0.98, rise(7.1), 0.075)];
      for (let i = 1; i + 1 < glass.length; i++)
        tri(out, 'stone', glass[0], glass[i + 1], glass[i], ashlar);
      quad4(
        out,
        'stone',
        low[0],
        low[1],
        F.P(half + 0.98, rise(8.35), 0.075),
        F.P(half - 0.98, rise(8.35), 0.075),
        ashlar,
      );
      for (const du of [-0.42, 0.42]) {
        const lancet = roundArch(0.29, Math.max(3, level.arch - 3));
        const p = (a, b) => F.P(half + du + a, b, 0.11);
        quad4(
          out,
          'stone',
          p(-0.29, rise(7.2)),
          p(0.29, rise(7.2)),
          p(0.29, rise(8.5)),
          p(-0.29, rise(8.5)),
          dark,
        );
        for (let i = 0; i + 1 < lancet.length; i++)
          tri(
            out,
            'stone',
            p(0, rise(8.5)),
            p(lancet[i + 1][0], rise(8.5) + lancet[i + 1][1]),
            p(lancet[i][0], rise(8.5) + lancet[i][1]),
            dark,
          );
      }
      archivolt(out, F, half, 0.98, rise(7.6), rise(8.35), head, 0.3, 0.2, cream);
    } else
      quad4(
        out,
        'stone',
        F.P(half - 0.75, rise(7.1), 0.08),
        F.P(half + 0.75, rise(7.1), 0.08),
        F.P(half + 0.75, rise(9.3), 0.08),
        F.P(half - 0.75, rise(9.3), 0.08),
        dark,
      );
    if (kind === 'outer') {
      // Brick strip with a slot window down the water side.
      quad4(
        out,
        'brick',
        F.P(1.35, 4.4, 0.04),
        F.P(3.65, 4.4, 0.04),
        F.P(3.65, rise(0.9), 0.04),
        F.P(1.35, rise(0.9), 0.04),
        brick,
      );
      if (level.detail > 1)
        quad4(
          out,
          'stone',
          F.P(2.15, 4.9, 0.08),
          F.P(2.85, 4.9, 0.08),
          F.P(2.85, 6.3, 0.08),
          F.P(2.15, 6.3, 0.08),
          dark,
        );
    }
  }
  // Balcony and open loggia.
  const box = (h, y0, y1, slot, color) =>
    abox(out, slot, [x - h, y0, z - h], [x + h, y1, z + h], color);
  if (level.detail > 1) box(2.8, rise(10.85), rise(11.15), 'trim', cream);
  box(3.25, rise(11.05), rise(11.4), 'trim', cream);
  const loggia = 2.85;
  if (level.detail) {
    for (const [ux, uz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const [cx, cz] = [x + ux * 3.12, z + uz * 3.12];
      const [hx, hz] = ux ? [0.13, 3.25] : [3.25, 0.13];
      abox(out, 'trim', [cx - hx, rise(12.05), cz - hz], [cx + hx, rise(12.3), cz + hz], cream);
      if (level.detail > 1)
        for (const t of [-1, -0.34, 0.34, 1]) {
          const [px, pz] = [cx + (ux ? 0 : t * 2.95), cz + (uz ? 0 : t * 2.95)];
          abox(
            out,
            'trim',
            [px - 0.24, rise(11.38), pz - 0.24],
            [px + 0.24, rise(12.32), pz + 0.24],
            cream,
            {
              bottom: false,
            },
          );
        }
    }
    const head = roundArch(0.78, Math.max(3, level.arch - 2));
    const span = 2 * loggia;
    const bays = [0.95, 2.85, 4.75];
    for (const F of [
      facade([x - loggia, z + loggia], [1, 0]),
      facade([x + loggia, z + loggia], [0, -1]),
      facade([x + loggia, z - loggia], [-1, 0]),
      facade([x - loggia, z - loggia], [0, 1]),
    ])
      archedWall(
        out,
        'trim',
        F,
        span,
        rise(14.45),
        rise(15.95),
        0.3,
        bays.map((u) => [u, 0.78, rise(14.45), rise(14.45), head]),
        cream,
      );
    const posts = new Set();
    for (const a of [-1, -1 / 3, 1 / 3, 1])
      for (const b of [-1, 1]) {
        posts.add(`${a},${b}`);
        posts.add(`${b},${a}`);
      }
    for (const key of posts) {
      const [a, b] = key.split(',').map(Number);
      const [px, pz] = [x + a * (loggia - 0.17), z + b * (loggia - 0.17)];
      const r = Math.abs(a) === 1 && Math.abs(b) === 1 ? 0.2 : 0.15;
      abox(out, 'trim', [px - r, rise(11.38), pz - r], [px + r, rise(14.47), pz + r], cream, {
        bottom: false,
      });
      if (level.detail > 2)
        abox(
          out,
          'trim',
          [px - r - 0.08, rise(14.2), pz - r - 0.08],
          [px + r + 0.08, rise(14.46), pz + r + 0.08],
          cream,
        );
    }
  } else {
    box(3.2, rise(11.35), rise(12.25), 'trim', cream);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const [px, pz] = [x + a * 2.45, z + b * 2.45];
        abox(
          out,
          'trim',
          [px - 0.4, rise(12.2), pz - 0.4],
          [px + 0.4, rise(15.2), pz + 0.4],
          cream,
          { bottom: false },
        );
      }
    box(loggia, rise(15.1), rise(15.95), 'trim', cream);
  }
  // Broad hipped roof with its soffit, and the finial.
  const r = 4.6;
  const eave = rise(16.05);
  const corner = [
    [x - r, z + r],
    [x + r, z + r],
    [x + r, z - r],
    [x - r, z - r],
  ];
  quad4(out, 'trim', ...corner.map(([a, b]) => [a, eave - 0.12, b]).reverse(), eaves);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [corner[i], corner[(i + 1) % 4]];
    quad4(
      out,
      'trim',
      [a[0], eave - 0.12, a[1]],
      [b[0], eave - 0.12, b[1]],
      [b[0], eave + 0.14, b[1]],
      [a[0], eave + 0.14, a[1]],
      cream,
    );
    tri(out, 'clay', [a[0], eave + 0.14, a[1]], [b[0], eave + 0.14, b[1]], [x, rise(18), z], tile);
  }
  if (level.detail > 1)
    abox(out, 'trim', [x - 0.3, rise(17.7), z - 0.3], [x + 0.3, rise(18.35), z + 0.3], cream);
  const tip = 0.17;
  for (const [a, b] of [
    [
      [-tip, tip],
      [tip, tip],
    ],
    [
      [tip, tip],
      [tip, -tip],
    ],
    [
      [tip, -tip],
      [-tip, -tip],
    ],
    [
      [-tip, -tip],
      [-tip, tip],
    ],
  ])
    tri(
      out,
      'trim',
      [x + a[0], rise(18), z + a[1]],
      [x + b[0], rise(18), z + b[1]],
      [x, rise(21.2), z],
      cream,
    );
}

/** Stepped pylon with a brick panel, at the plain piers and the abutments. */
function monument(out, x, side, level, foot = 3.6) {
  const z = side * (EDGE + 0.55);
  const step = (hx, hz, y0, y1, slot = 'trim', color = cream) =>
    abox(out, slot, [x - hx, y0, z - hz], [x + hx, y1, z + hz], color, { bottom: false });
  step(1.8, 1.05, foot, DECK + 2.2);
  if (level.detail) step(2.15, 1.35, DECK + 1.95, DECK + 2.4);
  step(1.45, 0.85, DECK + 2.35, DECK + 3.05);
  if (level.detail) step(0.95, 0.65, DECK + 3, DECK + 3.7);
  if (level.detail) step(0.45, 0.4, DECK + 3.65, DECK + 4.35);
  const outer = facade([x - side * 1.2, z + side * 1.05], [side, 0]);
  const inner = facade([x + side * 1.2, z - side * 1.05], [-side, 0]);
  const panel = (F, y0, y1) =>
    quad4(
      out,
      'brick',
      F.P(0, y0, 0.05),
      F.P(2.4, y0, 0.05),
      F.P(2.4, y1, 0.05),
      F.P(0, y1, 0.05),
      brick,
    );
  panel(outer, foot + 1.2, DECK + 1.7);
  if (level.detail) panel(inner, DECK + 0.6, DECK + 1.7);
}

function rails(out, level) {
  const blocked = (x, side) =>
    TOWERS.some((t) => Math.abs(x - t) < 2.6) ||
    [...MONUMENTS, -3 * SPAN, 3 * SPAN].some((m) => Math.abs(x - m) < 1.9 && side);
  const bay = 4.6;
  const count = Math.round((2 * HALF_LENGTH) / bay);
  for (const side of [-1, 1]) {
    const z = side * (EDGE - 0.22);
    if (level.detail < 2) {
      const F = facade([side * -HALF_LENGTH, z], [side, 0]);
      fbox(out, 'trim', F, 0, 2 * HALF_LENGTH, DECK + 0.1, DECK + 1.05, -0.12, 0.12, cream);
      continue;
    }
    for (let i = 0; i <= count; i++) {
      const x = -HALF_LENGTH + 0.3 + (i * (2 * HALF_LENGTH - 0.6)) / count;
      if (!blocked(x, true))
        abox(
          out,
          'trim',
          [x - 0.27, WALK - 0.05, z - 0.27],
          [x + 0.27, DECK + 1.45, z + 0.27],
          cream,
          {
            bottom: false,
          },
        );
      if (i === count) continue;
      const x1 = x + (2 * HALF_LENGTH - 0.6) / count;
      const mid = (x + x1) / 2;
      if (TOWERS.some((t) => Math.abs(mid - t) < 3.2)) continue;
      const near = level.detail > 2;
      const flat = (x0, y0, x2, y1, reach) => {
        quad4(
          out,
          'metal',
          [x0, y0, z + reach],
          [x2, y0, z + reach],
          [x2, y1, z + reach],
          [x0, y1, z + reach],
          iron,
        );
        quad4(
          out,
          'metal',
          [x2, y0, z - reach],
          [x0, y0, z - reach],
          [x0, y1, z - reach],
          [x2, y1, z - reach],
          iron,
        );
      };
      abox(out, 'metal', [x + 0.2, DECK + 1.12, z - 0.05], [x1 - 0.2, DECK + 1.24, z + 0.05], iron);
      if (near)
        abox(
          out,
          'metal',
          [x + 0.2, DECK + 0.32, z - 0.05],
          [x1 - 0.2, DECK + 0.42, z + 0.05],
          iron,
        );
      else flat(x + 0.2, DECK + 0.32, x1 - 0.2, DECK + 0.42, 0.05);
      const bars = near ? 9 : 4;
      for (let k = 1; k < bars; k++) {
        const u = x + ((x1 - x) * k) / bars;
        if (near)
          abox(
            out,
            'metal',
            [u - 0.045, DECK + 0.4, z - 0.035],
            [u + 0.045, DECK + 1.14, z + 0.035],
            iron,
            { bottom: false },
          );
        else flat(u - 0.06, DECK + 0.4, u + 0.06, DECK + 1.14, 0.035);
      }
    }
  }
}

function lamps(out, level) {
  if (level.detail < 2) return;
  for (const side of [-1, 1])
    for (let i = 0; i < 18; i++) {
      const x = -136 + i * 16;
      if (TOWERS.some((t) => Math.abs(x - t) < 3.4)) continue;
      const z = side * (CURB + 0.55);
      abox(out, 'metal', [x - 0.24, WALK - 0.02, z - 0.24], [x + 0.24, DECK + 1, z + 0.24], iron, {
        bottom: false,
      });
      beam(out, 'metal', [x, DECK + 0.95, z], [x, DECK + 5.3, z], 0.16, 0.16, iron);
      beam(out, 'metal', [x - 0.75, DECK + 4.75, z], [x + 0.75, DECK + 4.75, z], 0.1, 0.1, iron);
      for (const dx of [-0.75, 0.75]) {
        abox(
          out,
          'trim',
          [x + dx - 0.19, DECK + 4.85, z - 0.19],
          [x + dx + 0.19, DECK + 5.4, z + 0.19],
          lantern,
        );
        if (level.detail > 2)
          abox(
            out,
            'metal',
            [x + dx - 0.25, DECK + 5.38, z - 0.25],
            [x + dx + 0.25, DECK + 5.52, z + 0.25],
            iron,
          );
      }
    }
}

function build(out, level) {
  deck(out, level);
  for (const side of [-1, 1]) abutment(out, side);
  for (let i = -2; i <= 2; i++) pier(out, i * SPAN, level);
  for (const x of TOWERS) for (const side of [-1, 1]) tower(out, x, side, level);
  for (const x of MONUMENTS) for (const side of [-1, 1]) monument(out, x, side, level);
  if (level.detail)
    for (const x of [-3 * SPAN, 3 * SPAN])
      for (const side of [-1, 1]) monument(out, x, side, level, DECK - 2);
  rails(out, level);
  lamps(out, level);
}

export const buildSkyline = outward((out) => build(out, levels.skyline), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, levels.district), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, levels.street), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, levels.closeup), { maxTriangles: 64000 });
