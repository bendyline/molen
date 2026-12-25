/**
 * Brisbane Powerhouse: brick switch house and turbine hall on the river, the tall scarred wall that is left of
 * the boiler house on the land side, the glass entrance in it and the later white wing.
 * Local +Z faces the river, +X runs downstream; y = 0 is 3.0 m above sea level.
 */
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.92, metallic: 0 },
  render: { graph: 'plaster_lime', slot: 'trim', roughness: 0.9, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'roof', roughness: 0.6, metallic: 0.1 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.35, metallic: 0.05 },
};
const red = rgb('a8573d'),
  deep = rgb('8d4532'),
  cream = rgb('efe5c8'),
  buff = rgb('e6d8b6'),
  blank = rgb('b98370'),
  gray = rgb('a7a397'),
  weathered = rgb('8a8474'),
  white = rgb('dedbd2'),
  sheet = rgb('c9c8c0'),
  steel = rgb('a9b0b0'),
  frame = rgb('b7bcb8'),
  pane = rgb('2c373c'),
  paneLight = rgb('7f9c98'),
  teal = rgb('2c6d72'),
  tealDark = rgb('1f4f56'),
  black = rgb('25282a');

/** Repeatable number in 0..1 for the patches of old paint. */
const noise = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** A wall plane: `at(u, y, d)` with u to the right seen from outside and d outward. */
const river = (z) => (u, y, d) => [u, y, z + d];
const land = (z) => (u, y, d) => [-u, y, z - d];
const down = (x) => (u, y, d) => [x + d, y, -u];
const up = (x) => (u, y, d) => [x - d, y, u];

const panel = (out, slot, at, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d), color);
/** Raised block on a wall plane, open at its back. */
function raised(out, slot, at, u0, u1, y0, y1, d, color, top = color, back = 0) {
  panel(out, slot, at, u0, u1, y0, y1, d, color);
  quad4(out, slot, at(u0, y0, back), at(u0, y0, d), at(u0, y1, d), at(u0, y1, back), color);
  quad4(out, slot, at(u1, y0, d), at(u1, y0, back), at(u1, y1, back), at(u1, y1, d), color);
  quad4(out, slot, at(u0, y1, d), at(u1, y1, d), at(u1, y1, back), at(u0, y1, back), top);
  quad4(out, slot, at(u0, y0, back), at(u1, y0, back), at(u1, y0, d), at(u0, y0, d), color);
}
/** Upright block; `sides` picks the walls that are drawn, out of 'r' river, 'l' land, 'd' down, 'u' up. */
function block(
  out,
  slot,
  [x0, x1, y0, y1, z0, z1],
  color,
  { sides = 'rldu', top = color, cap = slot, under = false } = {},
) {
  if (sides.includes('r')) panel(out, slot, river(z1), x0, x1, y0, y1, 0, color);
  if (sides.includes('l')) panel(out, slot, land(z0), -x1, -x0, y0, y1, 0, color);
  if (sides.includes('d')) panel(out, slot, down(x1), -z1, -z0, y0, y1, 0, color);
  if (sides.includes('u')) panel(out, slot, up(x0), z0, z1, y0, y1, 0, color);
  quad4(out, cap, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top);
  if (under) quad4(out, slot, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color);
}
function pipe(out, x, z, y0, y1, r, sides, color) {
  const p = (i, y) => {
    const t = (2 * Math.PI * i) / sides;
    return [x + r * Math.cos(t), y, z - r * Math.sin(t)];
  };
  for (let i = 0; i < sides; i++) {
    quad4(out, 'metal', p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1), color);
    if (i % 2 === 0 && i + 2 <= sides)
      quad4(out, 'metal', [x, y1, z], p(i, y1), p(i + 1, y1), p(i + 2, y1), color);
  }
}

/** Steel window with its bars; `bars` upright, `rows` heights of the level ones. */
function window(out, at, u, w, y0, y1, bars, rows, tier, color = pane) {
  panel(out, 'glass', at, u - w / 2, u + w / 2, y0, y1, 0.04, color);
  if (tier < 2) return;
  for (let i = 0; i <= bars; i++) {
    const c = u - w / 2 + (w * i) / bars,
      h = i % 2 ? 0.03 : 0.055;
    panel(
      out,
      'metal',
      at,
      Math.max(c - h, u - w / 2),
      Math.min(c + h, u + w / 2),
      y0,
      y1,
      0.08,
      frame,
    );
  }
  for (let i = 0; i <= rows; i++) {
    const c = y0 + ((y1 - y0) * i) / rows;
    panel(
      out,
      'metal',
      at,
      u - w / 2,
      u + w / 2,
      Math.max(y0, c - 0.035),
      Math.min(y1, c + 0.035),
      0.12,
      frame,
    );
  }
}
/** Rain pipe with its hopper on a pier. */
function drain(out, at, u, y0, y1, d, tier) {
  if (tier < 2) return;
  raised(out, 'metal', at, u - 0.09, u + 0.09, y0, y1 - 0.6, d + 0.16, steel, steel, d);
  raised(out, 'metal', at, u - 0.34, u + 0.34, y1 - 0.6, y1, d + 0.42, steel, steel, d);
}
/** Brick cornice: two projecting courses under the edge. */
function cornice(out, at, u0, u1, y, tier) {
  if (tier === 0) return;
  raised(out, 'brick', at, u0 - 0.45, u1 + 0.45, y - 0.45, y, 0.45, deep);
  if (tier > 1) raised(out, 'brick', at, u0 - 0.25, u1 + 0.25, y - 0.95, y - 0.45, 0.25, red);
}

const PLINTH = 3.8,
  LOW = 11.2,
  MAIN = 17.6,
  CENTER = 18.1;
/** Low front wing: bays with one wide window each. */
function lowFace(out, at, u0, u1, bays, tier, blind = () => false) {
  const w = (u1 - u0) / bays;
  panel(out, 'brick', at, u0, u1, PLINTH, LOW, 0, red);
  cornice(out, at, u0, u1, LOW, tier);
  if (tier > 0) panel(out, 'render', at, u0 + 1, u1 - 1, 10, 10.65, 0.06, cream);
  for (let i = 0; i < bays; i++) {
    const c = u0 + w * (i + 0.5),
      s = Math.min(4.9, w * 0.62);
    if (blind(i)) {
      panel(out, 'render', at, c - s / 2, c + s / 2, 4.6, 8.5, 0.04, blank);
      continue;
    }
    window(out, at, c, s, 5.25, 8.5, 6, 3, tier, i % 3 === 2 ? paneLight : pane);
    if (tier > 0) {
      raised(out, 'render', at, c - s / 2 - 0.35, c + s / 2 + 0.35, 8.55, 9.1, 0.14, cream);
      raised(out, 'render', at, c - s / 2 - 0.35, c + s / 2 + 0.35, 4.8, 5.2, 0.24, cream);
    }
    if (tier > 1) raised(out, 'brick', at, c - s / 2 - 0.6, c + s / 2 + 0.6, 9.2, 9.75, 0.2, deep);
  }
  if (tier < 1) return;
  for (let i = 0; i <= bays; i++) {
    const c = u0 + w * i,
      [a, b] = [Math.max(u0, c - 0.75), Math.min(u1, c + 0.75)];
    raised(out, 'brick', at, a, b, PLINTH, 9.8, 0.36, red);
    drain(out, at, (a + b) / 2, PLINTH, 9.2, 0.36, tier);
  }
}
/** Upper wall of the turbine hall above the low wings. */
function upperFace(out, at, u0, u1, bays, tier, open) {
  const w = (u1 - u0) / bays;
  panel(out, 'brick', at, u0, u1, LOW, MAIN, 0, red);
  cornice(out, at, u0, u1, MAIN, tier);
  if (tier === 0) return;
  panel(out, 'render', at, u0 + 1.2, u1 - 1.2, 14.65, 15.7, 0.06, cream);
  raised(out, 'brick', at, u0, u1, 14.05, 14.4, 0.22, deep);
  for (let i = 0; i < bays; i++) {
    const c = u0 + w * (i + 0.5);
    raised(out, 'render', at, c - w * 0.38, c + w * 0.38, 12.55, 13.05, 0.14, cream);
    if (open) window(out, at, c, w * 0.6, 11.4, 12.5, 6, 1, tier);
    else {
      panel(out, 'render', at, c - w * 0.36, c + w * 0.36, 11.3, 12.5, 0.04, blank);
      panel(out, 'glass', at, c - 0.5, c + 0.5, 11.4, 12.4, 0.09, paneLight);
    }
  }
  for (let i = 1; i < bays; i++) drain(out, at, u0 + w * i, LOW, 13.6, 0, tier);
}

const LETTERS = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  N: ['10001', '11001', '10101', '10101', '10101', '10011', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01110', '10001', '10000', '01110', '00001', '10001', '01110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
};
function lettering(out, at, text, center, y, size, d) {
  let u = center - (text.length * 6 - 1) * size * 0.5;
  for (const letter of text) {
    LETTERS[letter]?.forEach((row, k) => {
      for (const run of row.matchAll(/1+/g))
        panel(
          out,
          'render',
          at,
          u + run.index * size,
          u + (run.index + run[0].length) * size,
          y - (k + 1) * size,
          y - k * size,
          d,
          black,
        );
    });
    u += 6 * size;
  }
}
const [WEST, C0, C1, EAST] = [-37.3, -14.2, 8.95, 32.1],
  FRONT = 18.6,
  STEP = 8.1,
  BACK = -16.5;

/** The tall middle of the river front with the inscription and three bands of windows. */
function center(out, tier) {
  const at = river(FRONT),
    w = (C1 - C0) / 3;
  block(out, 'brick', [C0, C1, PLINTH, CENTER, STEP, FRONT], red, {
    top: sheet,
    cap: 'metal',
    sides: 'rdu',
  });
  cornice(out, at, C0, C1, CENTER, tier);
  panel(out, 'brick', land(STEP), -C1, -C0, MAIN, CENTER, 0, red);
  for (const [face, a, b] of [
    [down(C1), -FRONT, -STEP],
    [up(C0), STEP, FRONT],
  ]) {
    // The course stops at the hall wall.
    cornice(out, face, a < 0 ? a : a + 0.45, a < 0 ? b - 0.45 : b, CENTER, tier);
    if (tier > 0) panel(out, 'render', face, a + 1.2, b - 1.2, 15.55, 16.7, 0.06, cream);
  }
  ['BRISBANE', 'CITY COUNCIL', 'POWER HOUSE'].forEach((text, i) => {
    const c = C0 + w * (i + 0.5);
    if (tier > 0) panel(out, 'render', at, c - 2.85, c + 2.85, 15.55, 16.7, 0.06, cream);
    if (tier > 2) lettering(out, at, text, c, 16.45, 0.082, 0.1);
    for (const [y0, y1] of [
      [11.55, 13.2],
      [8.95, 10.7],
      [i === 1 ? 3.95 : 6.2, 7.9],
    ])
      window(out, at, c, 4.7, y0, y1, 8, y1 - y0 > 3 ? 4 : 2, tier);
    if (tier > 0) {
      panel(out, 'render', at, c - 2.6, c + 2.6, 10.75, 11.45, 0.07, cream);
      panel(out, 'render', at, c - 2.6, c + 2.6, 8, 8.85, 0.07, cream);
      raised(out, 'render', at, c - 2.75, c + 2.75, 13.3, 13.85, 0.14, cream);
      if (i !== 1) raised(out, 'render', at, c - 2.75, c + 2.75, 5.6, 6.1, 0.24, cream);
    }
    if (tier > 1) raised(out, 'brick', at, c - 2.9, c + 2.9, 14.15, 14.75, 0.2, deep);
    if (tier > 1 && i === 1) panel(out, 'glass', at, c - 1, c + 1, 3.95, 6.1, 0.16, black);
  });
  if (tier > 0)
    for (let i = 0; i <= 3; i++) {
      const c = C0 + w * i,
        [a, b] = [Math.max(C0, c - 0.75), Math.min(C1, c + 0.75)];
      raised(out, 'brick', at, a, b, PLINTH, 14.9, 0.36, red);
      drain(out, at, (a + b) / 2, PLINTH, 14.6, 0.36, tier);
    }
}
/** Terrace roof, balcony and outer stair at the foot of the river front. */
function terrace(out, tier) {
  const at = river(FRONT);
  if (tier > 0) {
    for (const [a, b] of [
      [-30, -16],
      [-12, -7],
      [-3.4, 4],
      [12.5, 18],
      [20, 30.5],
    ])
      panel(out, 'glass', at, a, b, 0.4, 2.7, 0.29, pane);
  }
  block(out, 'metal', [-31.8, -4.4, 2.75, 3, FRONT + 0.25, 23.4], sheet, {
    under: true,
    sides: 'rdu',
  });
  if (tier > 1)
    for (let x = -31.5; x < -4.4; x += 4.45)
      block(out, 'metal', [x, x + 0.16, -2.8, 2.75, 23.1, 23.26], steel);
  if (tier === 0) return;
  // Balcony at plinth height, with a stair down to the walk.
  block(out, 'metal', [8.95, 16.7, 3.5, 3.75, FRONT + 0.25, 21.4], steel, {
    under: true,
    sides: 'rdu',
  });
  if (tier < 2) return;
  const [x0, x1, z0, z1] = [-2.2, 8.95, 19.4, 21.3],
    mid = [3, 4.4, 1.85];
  const run = (a, ya, b, yb) => {
    for (const [d, flip] of [
      [0, false],
      [-0.22, true],
    ]) {
      const c = [
        [a, ya + d, z1],
        [b, yb + d, z1],
        [b, yb + d, z0],
        [a, ya + d, z0],
      ];
      quad4(out, 'metal', ...(flip ? c.reverse() : c), steel);
    }
    quad4(out, 'metal', [a, ya - 0.22, z1], [b, yb - 0.22, z1], [b, yb, z1], [a, ya, z1], steel);
    quad4(out, 'metal', [b, yb - 0.22, z0], [a, ya - 0.22, z0], [a, ya, z0], [b, yb, z0], steel);
    for (const z of [z0, z1]) rail(a, ya, b, yb, z);
  };
  const rail = (a, ya, b, yb, z) => {
    for (const y of [0.95, 0.5]) {
      const [h, d] = [0.06, 0.05];
      const p = (q, top, back) =>
        q ? [b, yb + y + top * h, z - back * d] : [a, ya + y + top * h, z - back * d];
      quad4(out, 'metal', p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0), frame);
      quad4(out, 'metal', p(1, 0, 1), p(0, 0, 1), p(0, 1, 1), p(1, 1, 1), frame);
      quad4(out, 'metal', p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1), frame);
      quad4(out, 'metal', p(0, 0, 1), p(1, 0, 1), p(1, 0, 0), p(0, 0, 0), frame);
    }
  };
  run(x0, -0.1, mid[0], mid[2]);
  run(mid[0], mid[2], mid[1], mid[2]);
  run(mid[1], mid[2], x1, 3.75);
  rail(8.95, 3.75, 16.7, 3.75, 21.35);
  for (const [x, z] of [
    [9.4, 21],
    [16.3, 21],
    [3.7, 21],
  ])
    block(out, 'metal', [x - 0.1, x + 0.1, -2.8, x < 5 ? 1.6 : 3.5, z - 0.1, z + 0.1], steel);
}

/** Old boiler house wall: strips of bare brick and of worn white paint, uneven like the original. */
function scarred(out, x0, x1, y1, tier) {
  const at = land(-18.3),
    n = [1, 6, 26, 56][tier],
    share = (x1 - x0) / 60;
  const count = Math.max(1, Math.round(n * share));
  const pale = rgb('d2c5b5'),
    bare = rgb('b06a4a'),
    worn = rgb('b98d74');
  for (let i = 0; i < count; i++) {
    const [a, b] = [-x1 + ((x1 - x0) * i) / count, -x1 + ((x1 - x0) * (i + 1)) / count],
      s = (a + b) / 2;
    if (tier < 2) {
      panel(out, 'brick', at, a, b, -3.2, 11.5, 0, blend(worn, pale, 0.55));
      panel(out, 'brick', at, a, b, 11.5, y1, 0, blend(bare, worn, 0.4));
      continue;
    }
    // Broad waves put the white paint in the middle of the wall, small ones fray its edges.
    const top =
        11.2 + 1.5 * Math.sin(s * 0.31) + 0.8 * Math.sin(s * 1.3) + 0.9 * (noise(i, 1) - 0.5),
      low = 1.7 + 0.6 * Math.sin(s * 0.8) + 0.8 * noise(i, 2) + (s > 9 && s < 14.5 ? 5.5 : 0);
    const levels = [-3.2, low, (low + top) / 2, top, y1];
    const tint = [
      blend(bare, worn, 0.2 + 0.3 * noise(i, 3)),
      blend(worn, pale, 0.55 + 0.2 * Math.sin(s * 0.9) + 0.25 * noise(i, 4)),
      blend(worn, pale, 0.5 + 0.25 * Math.sin(s * 0.6 + 1) + 0.25 * noise(i, 5)),
      blend(bare, worn, 0.15 + 0.35 * noise(i, 6)),
    ];
    for (let k = 0; k < 4; k++) panel(out, 'brick', at, a, b, levels[k], levels[k + 1], 0, tint[k]);
  }
}
function landWall(out, tier) {
  const at = land(-18.3),
    [STEPX, LOWTOP, HIGHTOP, ROOF] = [-1.7, 19.3, 22.8, 18.2];
  // Lower half to the east, higher half to the west; both stand clear above the hall roof.
  scarred(out, STEPX, 23.4, LOWTOP - 1, tier);
  scarred(out, -34.7, STEPX, ROOF, tier);
  const thick = (x0, x1, y0, y1, color, slot = 'brick') => {
    panel(out, slot, land(-18.3), -x1, -x0, y0, y1, 0, color);
    panel(out, slot, river(-17.3), x0, x1, y0, y1, 0, color);
  };
  const bare = rgb('ad6749');
  // Hall wall behind the stage box, up to the hall roof.
  panel(out, 'brick', land(-17.3), -32.1, -23.4, 8, MAIN, 0, bare);
  panel(out, 'brick', river(-17.3), STEPX, 23.4, MAIN - 0.3, LOWTOP - 1, 0, bare);
  panel(out, 'brick', river(-17.3), -34.7, STEPX, MAIN - 0.3, ROOF, 0, bare);
  // Openings with the sky behind them near the west end.
  const gaps =
    tier > 1
      ? [
          [-33.9, -32.7],
          [-30.3, -29.2],
          [-28.7, -27.6],
          [-25.4, -24.4],
          [-23.9, -22.9],
          [-22.4, -21.4],
          [-19.3, -18.4],
        ]
      : [];
  const HEAD = 21.4;
  let x = -34.7;
  for (const [a, b] of [...gaps, [STEPX, STEPX]]) {
    thick(x, a, ROOF, HEAD, bare);
    if (a > x) {
      if (x > -34.7) panel(out, 'brick', up(x), -18.3, -17.3, ROOF, HEAD, 0, deep);
      if (b > a) panel(out, 'brick', down(a), 17.3, 18.3, ROOF, HEAD, 0, deep);
    }
    if (b > a) {
      quad4(
        out,
        'brick',
        [a, ROOF, -17.3],
        [b, ROOF, -17.3],
        [b, ROOF, -18.3],
        [a, ROOF, -18.3],
        deep,
      );
      quad4(
        out,
        'brick',
        [a, HEAD, -18.3],
        [b, HEAD, -18.3],
        [b, HEAD, -17.3],
        [a, HEAD, -17.3],
        deep,
      );
    }
    x = b;
  }
  thick(-34.7, STEPX, HEAD, HIGHTOP - 0.9, bare);
  // Rough concrete beam along the top.
  block(out, 'concrete', [-34.7, STEPX, HIGHTOP - 0.9, HIGHTOP, -18.5, -17.1], weathered, {
    under: true,
    sides: 'rl',
  });
  panel(out, 'brick', down(STEPX), 17.3, 18.3, LOWTOP - 1, HIGHTOP - 0.9, 0, bare);
  panel(out, 'concrete', down(STEPX), 17.1, 18.5, HIGHTOP - 0.9, HIGHTOP, 0, weathered);
  block(out, 'concrete', [STEPX, 23.4, LOWTOP - 1, LOWTOP, -18.5, -17.1], weathered, {
    under: true,
    sides: 'rl',
  });
  if (tier > 1)
    block(out, 'concrete', [STEPX, 4.2, LOWTOP, LOWTOP + 0.9, -18.4, -17.4], gray, {
      sides: 'rld',
    });
  // Cut-off cross walls, brick with a concrete edge.
  for (const [x0, x1, z, top] of [
    [-36.9, -34.7, -24.6, 23.4],
    [-17.3, -15.4, -23.3, 22.6],
    [21.4, 23.4, -21.9, 19.9],
  ]) {
    const end = x0 < -36 ? -16.3 : -17.1;
    block(out, 'brick', [x0, x1, -3.2, top, z + 0.7, end], x0 < -36 ? deep : rgb('9c6a55'), {
      top: weathered,
      cap: 'concrete',
      sides: 'rdu',
    });
    block(out, 'concrete', [x0 - 0.04, x1 + 0.04, -3.2, top + 0.06, z, z + 0.7], gray, {
      sides: 'rldu',
    });
  }
  if (tier < 2) return;
  // Stubs of old piers, a concrete infill and small windows.
  for (const u of [-20.6, -16.2, -11.4, -6.8, 3.6, 7.4, 11.6])
    raised(out, 'brick', at, u - 0.45, u + 0.45, 13.4, 17.6, 0.34, rgb('a36549'));
  panel(out, 'concrete', at, -16.4, -12.2, 10.4, 14, 0.04, rgb('a39c8b'));
  panel(out, 'concrete', at, 6.4, 8.8, 9.6, 13.2, 0.04, rgb('b3aa98'));
  for (const [u, y, s] of [
    [-19.2, 2, 0.5],
    [-8.6, 14.6, 0.5],
    [-7.6, 14.4, 0.4],
    [-13.6, 14.9, 0.35],
    [15, 4.5, 0.5],
    [19.6, 9, 0.45],
    [24, 5.5, 0.45],
  ]) {
    panel(out, 'metal', at, u - s - 0.12, u + s + 0.12, y - s - 0.12, y + s + 0.12, 0.05, sheet);
    panel(out, 'glass', at, u - s, u + s, y - s, y + s, 0.09, teal);
  }
}
/** Glass entrance tower with its canopy. */
function entrance(out, tier) {
  const [x0, x1, z0, z1, top] = [-6.3, -0.2, -21.2, -18.3, 15.4];
  block(out, 'glass', [x0, x1, -3.2, top, z0, z1], teal, {
    sides: 'ldu',
    top: sheet,
    cap: 'metal',
  });
  if (tier === 0) return;
  block(out, 'metal', [x0 - 0.6, x1 + 0.5, 4.2, 4.5, -24.6, z0], steel, {
    under: true,
    sides: 'ldu',
  });
  if (tier < 2) return;
  const front = land(z0);
  for (const u of [-x1, 1.7, 3.25, 4.8, -x0])
    raised(out, 'metal', front, u - 0.07, u + 0.07, 0.3, top, 0.14, frame);
  for (const y of [4.6, 8.2, 11.8, top - 0.3])
    raised(out, 'metal', front, -x1, -x0, y, y + 0.14, 0.12, frame);
  for (const [face, a, b] of [
    [down(x1), -z1, -z0],
    [up(x0), z0, z1],
  ])
    for (const y of [4.6, 8.2, 11.8, top - 0.3])
      raised(out, 'metal', face, a, b, y, y + 0.14, 0.1, frame);
  panel(out, 'glass', front, 0.8, 5.6, 0.3, 3, 0.05, tealDark);
  for (const x of [x0 - 0.2, x1 + 0.1]) pipe(out, x, -24.2, -0.8, 4.2, 0.09, 6, steel);
}
/** Later wing at the downstream end: white concrete, louvers, glass, and the stage box with posters. */
function lateWing(out, tier) {
  const [x0, x1, z0, z1, top] = [32.1, 39.6, -18.5, 4.2, 16.9];
  block(out, 'render', [x0, x1, -3.2, top, z0, z1], white, {
    top: sheet,
    cap: 'metal',
    sides: 'rldu',
  });
  const face = river(z1),
    side = down(x1);
  if (tier > 0) {
    panel(out, 'glass', face, x0 + 0.05, x0 + 1, 0, top - 0.6, 0.04, pane);
    for (const y of [12, 8.3])
      panel(out, 'glass', face, 36.7, 39, y - 0.85, y + 0.85, 0.05, tealDark);
    panel(out, 'glass', side, -z1 + 0.5, 15.5, 3.3, 13.6, 0.04, pane);
  }
  if (tier > 1) {
    for (let u = -3.7; u < 15.4; u += 1.6)
      raised(out, 'metal', side, u, u + 0.12, 3.3, 13.6, 0.35, sheet);
    for (const y of [12.6, 8]) raised(out, 'metal', side, -4.2, 15.6, y, y + 0.16, 1.3, sheet);
    for (let y = 13.8; y < 16.8; y += 0.5)
      raised(out, 'metal', side, -4.2, 15.6, y, y + 0.2, 0.3, steel);
  }
  // Stage box toward the forecourt.
  block(out, 'concrete', [23.4, 39.3, -3.2, 8, -22, z0], gray, { sides: 'ldu' });
  block(out, 'concrete', [23.4, x0, 8, 13.6, z0, BACK], white, { sides: 'l' });
  if (tier > 1) {
    const front = land(-22);
    ['2f86b8', 'c2417a', '33363d', '4a2329', 'b4552a'].forEach((c, i) =>
      panel(out, 'render', front, -38.6 + i * 3, -35.9 + i * 3, 3.6, 7.6, 0.06, rgb(c)),
    );
  }
}

function build(out, tier) {
  // Turbine hall behind, low wings and the tall middle in front.
  quad4(
    out,
    'metal',
    [WEST, MAIN, STEP],
    [EAST, MAIN, STEP],
    [EAST, MAIN, -17.3],
    [WEST, MAIN, -17.3],
    sheet,
  );
  upperFace(out, river(STEP), WEST, C0, 3, tier, true);
  upperFace(out, river(STEP), C1, EAST, 3, tier, false);
  panel(out, 'brick', down(EAST), -STEP, 17.3, LOW, MAIN, 0, red);
  panel(out, 'brick', down(EAST), -STEP, 18.3, -3.2, LOW, 0, red);
  lowFace(out, river(FRONT), WEST, C0, 3, tier);
  lowFace(out, river(FRONT), C1, EAST, 3, tier);
  lowFace(out, down(EAST), -FRONT, -STEP, 2, tier, (i) => i === 1);
  lowFace(out, up(WEST), STEP, FRONT, 2, tier);
  for (const [a, b] of [
    [WEST, C0],
    [C1, EAST],
  ])
    quad4(out, 'concrete', [a, LOW, FRONT], [b, LOW, FRONT], [b, LOW, STEP], [a, LOW, STEP], gray);
  center(out, tier);
  // Side wall of the turbine hall: tall windows between piers.
  const side = up(WEST),
    bay = 6.1;
  panel(out, 'brick', side, -18.3, STEP, PLINTH, MAIN, 0, red);
  cornice(out, side, -16.3, STEP, MAIN, tier);
  if (tier > 0) panel(out, 'render', side, -15.6, STEP - 0.8, 14.65, 15.7, 0.06, cream);
  for (let i = 0; i < 4; i++) {
    const c = -16.3 + bay * (i + 0.5);
    window(out, side, c, 3, 5.4, 13, 4, 8, tier);
    if (tier === 0) continue;
    raised(out, 'render', side, c - 1.8, c + 1.8, 13.05, 13.6, 0.14, cream);
    raised(out, 'render', side, c - 1.8, c + 1.8, 4.9, 5.35, 0.24, cream);
    if (i) {
      raised(out, 'brick', side, c - bay / 2 - 0.6, c - bay / 2 + 0.6, PLINTH, 14, 0.36, red);
      drain(out, side, c - bay / 2, PLINTH, 14, 0.36, tier);
    }
  }
  // Rendered basement.
  const foot = 0.25;
  panel(out, 'render', river(FRONT), WEST - foot, EAST + foot, -3.2, PLINTH, foot, buff);
  panel(out, 'render', up(WEST), -18.3, FRONT + foot, -3.2, PLINTH, foot, buff);
  panel(out, 'render', down(EAST), -FRONT - foot, -4.2, -3.2, PLINTH, foot, buff);
  quad4(
    out,
    'render',
    [WEST - foot, PLINTH, FRONT + foot],
    [EAST + foot, PLINTH, FRONT + foot],
    [EAST + foot, PLINTH, FRONT],
    [WEST - foot, PLINTH, FRONT],
    buff,
  );
  quad4(
    out,
    'render',
    [WEST - foot, PLINTH, FRONT],
    [WEST, PLINTH, FRONT],
    [WEST, PLINTH, -18.3],
    [WEST - foot, PLINTH, -18.3],
    buff,
  );
  terrace(out, tier);
  landWall(out, tier);
  entrance(out, tier);
  lateWing(out, tier);
  if (tier > 0) {
    block(out, 'brick', [25, 28.2, MAIN, 19.4, -9.4, -6.6], deep);
    block(out, 'brick', [24.8, 28.4, 18.9, 19.5, -9.6, -6.4], deep, { under: true });
  }
  if (tier > 1) for (const c of [2.6, 3.6]) pipe(out, WEST - 0.75, c, -1, 19.4, 0.36, 10, steel);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
