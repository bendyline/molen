/**
 * Museo de Arte Moderno de Medellín: the hall of the old Talleres Robledo steel works and the
 * extension of 2015 behind it. Plan in metres along the mapped walls: x runs along the hall toward
 * the east, z across it toward the south, y 0 is the street in front of the hall. The outline is
 * OpenStreetMap way 191782365, turned by 5.1 degrees; the volumes above it are measured in an open
 * photograph from a tower with the mapped corners as scale.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9 },
  plaster: { graph: 'stucco', slot: 'wall', roughness: 0.92 },
  brick: { graph: 'brick', slot: 'wall', roughness: 0.92 },
  rust: { graph: 'metal_perforated_round', slot: 'wall', roughness: 0.75, metallic: 0.2 },
  screen: { graph: 'metal_perforated_square', slot: 'wall', roughness: 0.85 },
  sheet: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.7, metallic: 0.15 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.94 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.2 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.94 },
  glass: { localRef: 'palette:#ffffff', name: 'Dark glazing', slot: 'window', roughness: 0.3 },
};
const C = {
  concrete: rgb('a6a7a3'),
  concrete2: rgb('b4b2ab'),
  joint: rgb('7f807d'),
  tile: rgb('dcdfe0'),
  tileJoint: rgb('b4b9bb'),
  rust: rgb('6a4b40'),
  rustDark: rgb('46312b'),
  screen: rgb('8b8f90'),
  plaster: rgb('d3c7ae'),
  plasterDark: rgb('b9ab8e'),
  ochre: rgb('b99a4b'),
  brick: rgb('b0623f'),
  brickDark: rgb('7d4330'),
  sheet: rgb('c3ccbf'),
  dark: rgb('565a5b'),
  deck: rgb('b9b7ae'),
  plant: rgb('66763f'),
  glass: rgb('2b353a'),
  pane: rgb('5d6d74'),
  frame: rgb('3f4547'),
  steps: rgb('a9a59b'),
};
const FOOT = -8;
/** The lower square in the east, and the landing in front of the stage wall. */
const SQUARE = -3.2;
const STAGE = 3.5;

const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
/** The four walls of a box in the plan; u runs to the right for somebody who looks at the wall. */
const sides = ([x0, x1, z0, z1]) => ({
  w: { F: facade([x0, z0], [0, 1]), L: z1 - z0 },
  e: { F: facade([x1, z1], [0, -1]), L: z1 - z0 },
  s: { F: facade([x0, z1], [1, 0]), L: x1 - x0 },
  n: { F: facade([x1, z0], [-1, 0]), L: x1 - x0 },
});
const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Upright and level joints of the shuttering, or of the white tiles. */
function joints(out, slot, W, y0, y1, step, levels, color, width = 0.07) {
  const n = Math.max(1, Math.round(W.L / step));
  for (let i = 1; i < n; i++) {
    const u = (W.L * i) / n;
    flat(out, slot, W.F, u - width / 2, u + width / 2, y0 + 0.05, y1 - 0.05, 0.04, color);
  }
  for (const y of levels)
    flat(out, slot, W.F, 0.05, W.L - 0.05, y - width / 2, y + width / 2, 0.05, color);
}
/** Handrail with posts along a line of the plan. */
function rail(out, a, b, y, level) {
  if (level < 2) return;
  const W = wallFace(a, b);
  fbox(out, 'metal', W, 0, W.length, y + 1, y + 1.07, -0.04, 0.04, C.frame, { bottom: true });
  const n = Math.max(1, Math.round(W.length / 2.4));
  for (let i = 0; i <= n; i++) {
    const u = Math.min(W.length - 0.03, Math.max(0.03, (W.length * i) / n));
    fbox(out, 'metal', W, u - 0.03, u + 0.03, y - 0.05, y + 1, -0.03, 0.03, C.frame);
  }
}

/** The hall: half profile of its roof from the ridge outward, [distance, height]. */
const RIDGE = 2.2;
const WEST = -96.9;
const HALL_EAST = -48.6;
const NORTH = -28;
const SOUTH = 22.2;
const UPPER = [
  [0, 14.9],
  [7.65, 11.1],
];
const LOWER = [
  [7.5, 10.6],
  [15.8, 6.2],
];
function hall(out, level) {
  const [x0, x1] = [WEST + 0.6, HALL_EAST];
  const at = (side, [d, y], x) => [x, y, RIDGE + side * d];
  const slope = (a, b, side) =>
    quad4(
      out,
      'sheet',
      at(side, a, x0),
      at(side, a, x1),
      at(side, b, x1),
      at(side, b, x0),
      C.sheet,
    );
  for (const side of [-1, 1]) {
    if (!level) {
      slope(UPPER[0], LOWER[1], side);
      continue;
    }
    slope(UPPER[0], UPPER[1], side);
    slope(LOWER[0], LOWER[1], side);
    // The dark step between the two pitches.
    quad4(
      out,
      'metal',
      at(side, UPPER[1], x0),
      at(side, UPPER[1], x1),
      at(side, LOWER[0], x1),
      at(side, LOWER[0], x0),
      C.dark,
    );
  }
  // East end under the roof.
  fan(
    out,
    'concrete',
    [
      [x1, FOOT, RIDGE - 15.8],
      [x1, FOOT, RIDGE + 15.8],
      [x1, 6.2, RIDGE + 15.8],
      [x1, 11.1, RIDGE + 7.65],
      [x1, 14.9, RIDGE],
      [x1, 11.1, RIDGE - 7.65],
      [x1, 6.2, RIDGE - 15.8],
    ],
    C.concrete2,
  );
  leanTo(out, level);
  front(out, level);
}
function leanTo(out, level) {
  // South: a strip of windows under the eaves, between white posts, over blind concrete panels.
  const [a, b] = [WEST + 0.6, -34.5];
  const south = (z0, y0, z1, y1, x0, x1) =>
    quad4(out, 'deck', [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], C.dark);
  south(RIDGE + 15.6, 5.9, SOUTH + 0.3, 4.9, a, b);
  const S = facade([a, SOUTH], [1, 0]);
  const L = b - a;
  flat(out, 'concrete', S, 0, L, FOOT, 4.9, 0, C.concrete2);
  quad4(
    out,
    'concrete',
    [b, FOOT, SOUTH],
    [b, FOOT, 17],
    [b, 5.9, 17],
    [b, 4.9, SOUTH],
    C.concrete2,
  );
  quad4(
    out,
    'concrete',
    [HALL_EAST, FOOT, 17.8],
    [b, FOOT, 17.8],
    [b, 5.9, 17.8],
    [HALL_EAST, 5.9, 17.8],
    C.concrete2,
  );
  if (level) {
    const n = level > 1 ? 14 : 7;
    for (let i = 0; i < n; i++) {
      const [u0, u1] = [(L * i) / n + 0.25, (L * (i + 1)) / n - 0.25];
      flat(out, 'glass', S, u0, u1, 3.4, 4.5, 0.04, C.glass);
      if (level > 1) {
        fbox(out, 'concrete', S, u1, u1 + 0.5, 0, 4.7, 0, 0.12, C.concrete2);
        for (const k of [1, 2])
          flat(
            out,
            'metal',
            S,
            u0 + ((u1 - u0) * k) / 3 - 0.04,
            u0 + ((u1 - u0) * k) / 3 + 0.04,
            3.4,
            4.5,
            0.08,
            C.tile,
          );
      }
    }
    fbox(out, 'concrete', S, 0, L, 4.6, 4.92, 0, 0.32, C.concrete2, { bottom: true });
  }
  // North: one long dark roof with little fall, brick below.
  const [c, d] = [WEST + 0.6, -45.8];
  quad4(
    out,
    'deck',
    [c, 6.6, RIDGE - 15.6],
    [d, 6.6, RIDGE - 15.6],
    [d, 5.8, NORTH - 0.3],
    [c, 5.8, NORTH - 0.3],
    C.dark,
  );
  const N = facade([d, NORTH], [-1, 0]);
  flat(out, 'brick', N, 0, d - c, FOOT, 5.85, 0, C.brick);
  quad4(out, 'brick', [d, FOOT, NORTH], [d, FOOT, -13], [d, 6.6, -13], [d, 5.85, NORTH], C.brick);
  if (level) {
    const n = level > 1 ? 11 : 5;
    for (let i = 0; i < n; i++) {
      const u = ((d - c) * (i + 0.5)) / n;
      flat(out, 'glass', N, u - 1.5, u + 1.5, 3.2, 4.8, 0.05, C.glass);
      if (level > 1) fbox(out, 'concrete', N, u - 1.7, u + 1.7, 2.95, 3.2, 0, 0.14, C.concrete2);
    }
    fbox(out, 'concrete', N, 0, d - c, 5.45, 5.82, 0, 0.3, C.concrete2, { bottom: true });
  }
}
/** The west front on the street: plastered gable between brick wings under the falling eaves. */
function front(out, level) {
  const F = facade([WEST, NORTH], [0, 1]);
  const u = (z) => z - NORTH;
  const m = u(RIDGE);
  const wall = (slot, points, d, color) => {
    fan(
      out,
      slot,
      points.map(([a, y]) => F.P(a, y, d)),
      color,
    );
  };
  const [p0, p1] = [m - 9.9, m + 9.9];
  // Brick wings; the wall stands 0.6 m in front of the roof and a little above it.
  const roofY = (z) => {
    const d = Math.abs(z - RIDGE);
    if (d <= 7.65) return 14.9 - (d / 7.65) * 3.8;
    if (d <= 15.8) return 10.8 - ((d - 7.65) / 8.15) * 4.5;
    return z > 0 ? 6 - (d - 15.8) * 0.24 : 6.6 - (d - 15.8) * 0.055;
  };
  const top = (z) => roofY(z) + 0.35;
  const wings = [
    [NORTH, RIDGE - 15.8, RIDGE - 9.9],
    [RIDGE + 9.9, RIDGE + 15.8, SOUTH],
  ];
  const slab = (za, zb, slot, color, depth, lift = 0) => {
    const [a, b] = [u(za), u(zb)];
    const [ya, yb] = [top(za) + lift, top(zb) + lift];
    const P = (q, y, d) => F.P(q, y, d);
    quad4(out, slot, P(a, FOOT, depth), P(b, FOOT, depth), P(b, yb, depth), P(a, ya, depth), color);
    quad4(
      out,
      'concrete',
      P(a, ya, depth),
      P(b, yb, depth),
      P(b, yb, -0.7),
      P(a, ya, -0.7),
      C.concrete2,
    );
    quad4(out, slot, P(a, FOOT, -0.7), P(b, FOOT, -0.7), P(b, yb, -0.7), P(a, ya, -0.7), color);
    if (level) {
      // The concrete coping that follows the eaves.
      quad4(
        out,
        'concrete',
        P(a, ya - 0.5, depth + 0.12),
        P(b, yb - 0.5, depth + 0.12),
        P(b, yb + 0.02, depth + 0.12),
        P(a, ya + 0.02, depth + 0.12),
        C.concrete2,
      );
      quad4(
        out,
        'concrete',
        P(a, ya + 0.02, depth + 0.12),
        P(b, yb + 0.02, depth + 0.12),
        P(b, yb + 0.02, depth - 0.1),
        P(a, ya + 0.02, depth - 0.1),
        C.concrete2,
      );
    }
  };
  for (const [a, b, c] of wings) {
    slab(a, b, 'brick', C.brick, 0);
    slab(b, c, 'brick', C.brick, 0);
  }
  for (const [q, y] of [
    [0, top(NORTH)],
    [u(SOUTH), top(SOUTH)],
  ])
    quad4(
      out,
      'brick',
      F.P(q, FOOT, 0),
      F.P(q, FOOT, -0.7),
      F.P(q, y, -0.7),
      F.P(q, y, 0),
      C.brick,
    );
  // Plastered middle with its gable, corner piers and cap.
  const gable = [
    [p0, FOOT],
    [p1, FOOT],
    [p1, 11],
    [m + 1.1, 15.1],
    [m - 1.1, 15.1],
    [p0, 11],
  ];
  wall('plaster', gable, 0.5, C.plaster);
  wall('plaster', [...gable].reverse(), -0.7, C.plaster);
  for (let i = 1; i < gable.length; i++) {
    const [a, b] = [gable[i], gable[(i + 1) % gable.length]];
    quad4(
      out,
      'concrete',
      F.P(a[0], a[1], 0.5),
      F.P(b[0], b[1], 0.5),
      F.P(b[0], b[1], -0.7),
      F.P(a[0], a[1], -0.7),
      C.concrete2,
    );
  }
  if (!level) return;
  fbox(out, 'plaster', F, p0 - 0.2, p0 + 1.4, FOOT, 11.3, 0, 0.8, C.plaster);
  fbox(out, 'plaster', F, p1 - 1.4, p1 + 0.2, FOOT, 11.3, 0, 0.8, C.plaster);
  fbox(out, 'concrete', F, m - 1.1, m + 1.1, 14.9, 15.5, -0.6, 0.62, C.concrete2);
  fbox(out, 'concrete', F, m - 1.4, m + 1.4, 15.5, 15.75, -0.75, 0.8, C.dark, { bottom: true });
  // The painted band where the name of the works stood.
  flat(out, 'plaster', F, p0 + 1.6, p1 - 1.6, 10.7, 11.8, 0.55, C.ochre);
  if (level > 1)
    fbox(out, 'concrete', F, p0 + 1.4, p1 - 1.4, 10.4, 10.62, 0.45, 0.72, C.plasterDark, {
      bottom: true,
    });
  const n = level > 1 ? 14 : 8;
  wall(
    'glass',
    Array.from({ length: n }, (_, i) => [
      m + 0.75 * Math.cos((i / n) * Math.PI * 2),
      12.95 + 0.75 * Math.sin((i / n) * Math.PI * 2),
    ]),
    0.56,
    C.glass,
  );
  const window = (z, y0, w, h, bars, rows) => {
    const [a, b] = [u(z) - w / 2, u(z) + w / 2];
    if (level > 1) {
      fbox(out, 'brick', F, a - 0.35, a, y0 - 0.3, y0 + h + 0.35, 0.45, 0.62, C.brickDark);
      fbox(out, 'brick', F, b, b + 0.35, y0 - 0.3, y0 + h + 0.35, 0.45, 0.62, C.brickDark);
      fbox(out, 'brick', F, a, b, y0 + h, y0 + h + 0.35, 0.45, 0.62, C.brickDark, { bottom: true });
      fbox(out, 'brick', F, a, b, y0 - 0.3, y0, 0.45, 0.66, C.brickDark);
    } else flat(out, 'brick', F, a - 0.35, b + 0.35, y0 - 0.3, y0 + h + 0.35, 0.54, C.brickDark);
    flat(out, 'glass', F, a, b, y0, y0 + h, 0.58, C.pane);
    if (level < 2) return;
    for (let i = 1; i < bars; i++)
      flat(
        out,
        'metal',
        F,
        a + (w * i) / bars - 0.04,
        a + (w * i) / bars + 0.04,
        y0,
        y0 + h,
        0.62,
        C.tile,
      );
    for (let i = 1; i < rows; i++)
      flat(
        out,
        'metal',
        F,
        a,
        b,
        y0 + (h * i) / rows - 0.03,
        y0 + (h * i) / rows + 0.03,
        0.63,
        C.tile,
      );
  };
  window(RIDGE - 4.8, 2.4, 2.2, 5.3, 3, 7);
  window(RIDGE + 4.8, 2.4, 2.2, 5.3, 3, 7);
  window(RIDGE, 7.6, 3.4, 2.2, 5, 1);
  // The tall gate.
  flat(out, 'brick', F, m - 1.95, m + 1.95, 0, 5.4, 0.54, C.brickDark);
  flat(out, 'metal', F, m - 1.6, m + 1.6, 0, 5, 0.59, C.tile);
  if (level < 2) return;
  // Museum entrance in grey steel left of the gate, shop windows in the south wing.
  fbox(out, 'metal', F, u(-13.6), p0 - 0.25, 0, 4.9, 0, 0.35, C.screen);
  flat(out, 'glass', F, u(-13.2), u(-10.2), 0.1, 4.4, 0.4, C.glass);
  const shop = [
    [13.4, 15.2, 1.1, 2.5],
    [16.3, 19, 0.1, 3],
    [16.5, 18.6, 3.5, 5],
    [20, 21.6, 0.9, 2.4],
  ];
  for (const [a, b, y0, y1] of shop) {
    if (y1 > top(b) - 0.8) continue;
    flat(
      out,
      'concrete',
      F,
      u(a) - 0.25,
      u(b) + 0.25,
      Math.max(0, y0 - 0.25),
      y1 + 0.25,
      0.05,
      C.plaster,
    );
    flat(out, 'glass', F, u(a), u(b), y0, y1, 0.09, C.glass);
  }
  for (const [i, color] of [C.pane, C.ochre, C.brick].entries())
    fbox(
      out,
      'metal',
      F,
      u(12.6) + i * 0.95,
      u(12.6) + i * 0.95 + 0.85,
      3.2,
      7.2 - i * 0.15,
      0.3,
      0.4,
      color,
    );
}

/** One concrete, tiled or steel volume of the extension with its joints. */
const HOUSE = {
  theatre: [-43.5, -13.94, -16.9, -1.95],
  beam: [-42.2, -13.94, -7.6, 10.3],
  office: [-34.5, -17.3, 10.3, 18.9],
  tileWest: [-41.5, -38, 5, 19.4],
  tileEast: [-24, -6.5, 10.8, 18.8],
  shop: [-24, -10.5, 7.8, 18],
  shopFront: [-17.4, -5, 10.8, 18.8],
};
function extension(out, level) {
  const box = (slot, [x0, x1, z0, z1], y0, y1, color, bottom, topColor = C.deck) =>
    extrude(out, slot, rect(x0, x1, z0, z1), y0, y1, color, { topSlot: 'deck', topColor, bottom });
  const { theatre, beam, office, tileWest, tileEast, shop, shopFront } = HOUSE;
  box('concrete', theatre, FOOT, 15.4, C.concrete, false);
  box('concrete', beam, 14.3, 21, C.concrete, true);
  // Its east part reaches farther south, over the white volume.
  box('concrete', [-20, beam[1], beam[3] - 0.1, 19.6], 14.3, 21, C.concrete, true);
  box('concrete', office, 10.3, 17.7, C.concrete2, true);
  box('concrete', tileWest, 5.9, 13.2, C.tile, true, C.plant);
  box('concrete', tileEast, 5.9, 13.2, C.tile, true);
  box('screen', shop, 2.9, 7.8, C.screen, true);
  // The glazed core between the volumes, and the ground floor.
  box('glass', [-38.3, -17.3, -2.2, 10.4], FOOT, 14.35, C.glass, false);
  box('glass', [-38.3, -17.3, 10.2, 18.4], FOOT, 10.35, C.glass, false);
  box('concrete', shopFront, FOOT, 2.9, C.concrete2, false);
  box('concrete', [-34.5, -5.46, 18.4, 22.75], FOOT, 3.2, C.concrete2, false, C.plant);
  if (!level) return;
  const T = sides(theatre);
  const B = sides(beam);
  const D = sides([-20, beam[1], beam[2], 19.6]);
  const O = sides(office);
  const E = sides(tileEast);
  const W = sides(tileWest);
  const step = level > 1 ? 1.9 : 5;
  joints(out, 'concrete', T.n, 0, 15.4, step, [STAGE, 11.6], C.joint);
  joints(out, 'concrete', T.w, 5, 15.4, step, [], C.joint);
  for (const side of [B.w, D.e, D.s, B.n])
    joints(out, 'concrete', side, 14.3, 21, step, [], C.joint);
  for (const side of [O.w, O.s]) joints(out, 'concrete', side, 10.3, 17.7, step, [], C.joint);
  const tiles = level > 1 ? [7.7, 9.5, 11.4] : [9.5];
  for (const side of [W.w, W.s, E.e, E.n, E.s, W.n])
    joints(out, 'concrete', side, 5.9, 13.2, level > 1 ? 1.7 : 4, tiles, C.tileJoint, 0.05);
  // The stage wall that opens to the steps: a frame line on the east front of the theatre.
  joints(out, 'concrete', T.e, 11.6, 15.4, step, [], C.joint);
  flat(out, 'concrete', T.e.F, 1.4, T.e.L - 1.5, STAGE, 11.4, 0.05, C.concrete2);
  if (level > 1) {
    fbox(out, 'metal', T.e.F, 1.2, T.e.L - 1.3, 11.4, 11.55, 0, 0.14, C.frame, { bottom: true });
    fbox(out, 'metal', T.e.F, 1.2, 1.35, STAGE, 11.4, 0, 0.14, C.frame);
    fbox(out, 'metal', T.e.F, T.e.L - 1.45, T.e.L - 1.3, STAGE, 11.4, 0, 0.14, C.frame);
    for (let i = 1; i < 6; i++) {
      const q = 1.4 + ((T.e.L - 2.9) * i) / 6;
      flat(out, 'concrete', T.e.F, q - 0.03, q + 0.03, STAGE + 0.1, 11.3, 0.08, C.joint);
    }
  }
  // Window bars of the core.
  const core = sides([-38.3, -17.3, -2.2, 10.4]);
  const core2 = sides([-38.3, -17.3, 10.2, 18.4]);
  for (const [side, y1] of [
    [core.w, 14.3],
    [core.e, 14.3],
    [core2.w, 10.3],
    [core2.s, 10.3],
    [core2.e, 5.9],
  ]) {
    const n = Math.round(side.L / (level > 1 ? 1.6 : 4));
    for (let i = 0; i <= n; i++) {
      const q = Math.min(side.L - 0.06, Math.max(0.06, (side.L * i) / n));
      flat(out, 'metal', side.F, q - 0.05, q + 0.05, 0, y1, 0.05, C.frame);
    }
    for (const y of [4.6, 9.8])
      if (y < y1)
        fbox(out, 'concrete', side.F, 0, side.L, y - 0.25, y + 0.25, 0, 0.2, C.concrete, {
          bottom: true,
        });
  }
  // Shop front under the screen.
  const P = sides(shopFront);
  flat(out, 'glass', P.e.F, 1, 5, SQUARE + 0.2, 1.5, 0.05, C.pane);
  flat(out, 'glass', P.n.F, 1.2, 6.5, SQUARE + 0.2, 1.5, 0.05, C.pane);
  if (level > 1)
    for (const q of [2.3, 3.7])
      flat(out, 'metal', P.e.F, q - 0.05, q + 0.05, SQUARE + 0.2, 1.5, 0.09, C.frame);
  flat(out, 'glass', E.n.F, 6.4, 8.8, 8, 10.6, 0.06, C.glass);
  // Planted terraces and handrails.
  const y = 15.4;
  extrude(out, 'deck', rect(-42.6, -39.5, -15.9, -9), y - 0.1, y + 0.5, C.plant);
  extrude(out, 'deck', rect(-41.6, -31, -6.8, -4), 20.9, 21.5, C.plant);
  extrude(out, 'deck', rect(-41.6, -40.2, -4, 7), 20.9, 21.5, C.plant);
  rail(out, [-43.3, -2.1], [-43.3, -16.7], y, level);
  rail(out, [-43.3, -16.7], [-14.1, -16.7], y, level);
  rail(out, [-14.1, -16.7], [-14.1, -7.8], y, level);
  rail(out, [-42, 10.1], [-42, -7.4], 21, level);
  rail(out, [-42, -7.4], [-14.1, -7.4], 21, level);
  rail(out, [-38.2, 19.2], [-38.2, 5.2], 13.2, level);
  rail(out, [-41.3, 19.2], [-38.2, 19.2], 13.2, level);
  rail(out, [-17, 8], [-10.7, 8], 7.8, level);
  rail(out, [-10.7, 8], [-10.7, 10.7], 7.8, level);
}

/** The turned box of brown perforated steel on top, with strips of planting on its roof. */
const TURN = 0.888;
const LOFT = { at: [-43, 12.2], long: 31, wide: 14.2, y0: 17.3, y1: 27.5 };
function loft(out, level) {
  const { at, long, wide, y0, y1 } = LOFT;
  const c = Math.cos(TURN);
  const s = Math.sin(TURN);
  // a runs along the long side toward the north-northeast, b across it toward the southeast.
  const p = (a, b) => [at[0] + a * c + b * s, at[1] - a * s + b * c];
  const ring = [p(0, 0), p(long, 0), p(long, wide), p(0, wide)];
  extrude(out, 'rust', ring, y0, y1, C.rust, { topSlot: 'deck', topColor: C.deck, bottom: true });
  if (!level) return;
  const walls = [
    wallFace(p(long, 0), p(0, 0)),
    wallFace(p(0, 0), p(0, wide)),
    wallFace(p(0, wide), p(long, wide)),
    wallFace(p(long, wide), p(long, 0)),
  ];
  for (const F of walls) {
    fbox(out, 'metal', F, 0, F.length, y1 - 0.1, y1 + 0.5, -0.25, 0.06, C.rustDark, {
      bottom: true,
    });
    if (level < 2) {
      flat(out, 'rust', F, 0.3, F.length - 0.3, y0 + 4.6, y0 + 5.4, 0.05, C.rustDark);
      continue;
    }
    // Rows of round holes, denser in two bands.
    for (const [y, r, step] of [
      [y0 + 1.7, 0.14, 1.25],
      [y0 + 2.6, 0.2, 1.6],
      [y0 + 4.5, 0.17, 0.95],
      [y0 + 5.2, 0.13, 1.1],
      [y0 + 7.6, 0.24, 1.9],
      [y0 + 8.4, 0.15, 1.4],
    ]) {
      const n = Math.floor((F.length - 1.2) / step);
      for (let i = 0; i <= n; i++) {
        const u = 0.6 + i * step + ((i * 7) % 3) * 0.12;
        if (u > F.length - 0.5) continue;
        fan(
          out,
          'glass',
          Array.from({ length: 5 }, (_, k) =>
            F.P(
              u + r * Math.cos((k / 5) * Math.PI * 2),
              y + r * Math.sin((k / 5) * Math.PI * 2),
              0.04,
            ),
          ),
          C.glass,
        );
      }
    }
  }
  const bed = (a0, a1, b0, b1) =>
    extrude(
      out,
      'deck',
      [p(a0, b0), p(a1, b0), p(a1, b1), p(a0, b1)],
      y1 - 0.05,
      y1 + 0.35,
      C.plant,
    );
  const n = level > 1 ? 4 : 2;
  for (let i = 0; i < n; i++) bed(14, 30, 1 + (12.6 * i) / n, 1 + (12.6 * (i + 0.55)) / n);
  bed(1, 13, 0.7, 2);
  extrude(out, 'deck', [p(4, 5), p(10, 5), p(10, 9), p(4, 9)], y1 - 0.05, y1 + 1.1, C.tile);
}

/** The broad steps up to the stage wall, with the landing that runs on along the north wall. */
function steps(out, level) {
  const [z0, z1] = [-25, 7.2];
  const top = STAGE;
  extrude(out, 'plinth', rect(-43.5, -12, z0, -16.8), FOOT, top, C.steps);
  extrude(out, 'plinth', rect(-17.4, -12, -2, z1), FOOT, top, C.steps);
  extrude(out, 'plinth', rect(-14, -12, -16.9, -1.9), FOOT, top, C.steps);
  const n = level > 1 ? 28 : level ? 8 : 2;
  for (let i = 0; i < n; i++) {
    const x = -12 + (9.6 * i) / n;
    extrude(
      out,
      'plinth',
      rect(x, x + 9.6 / n, z0, z1),
      FOOT,
      top - ((top - SQUARE) * (i + 0.8)) / (n + 0.2),
      C.steps,
    );
  }
  rail(out, [-12.2, z0 + 0.15], [-43.3, z0 + 0.15], top, level);
}

function build(out, level) {
  hall(out, level);
  extension(out, level);
  loft(out, level);
  steps(out, level);
}
const make = (level, grade, maxTriangles) =>
  layered(
    outward((out) => build(out, level), { grade: 0, maxTriangles }),
    { over: ['metal', 'glass'], grade },
  );
export const buildMaster = make(2, 0, 16000);
export const buildDistrict = make(1, 0, 4000);
export const buildSkyline = make(0, 0, 1000);
