/** The 1908 Neue Fabrik of Hamburg's Museum der Arbeit with its attic of 1996 and the old factory chimney. */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { chimney, corners } from './site-outline.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  trimBrick: { slot: 'trim', graph: 'brick', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  block: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', metallic: 0.08, roughness: 0.8 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.12, roughness: 0.72 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.11, roughness: 0.4 },
};
const brick = rgb('ab5d44'),
  darkBrick = rgb('8f4a36'),
  archBrick = rgb('b56a4e'),
  stringStone = rgb('c9b9a0');
const plinth = rgb('8d8a82'),
  cream = rgb('e2dcc6'),
  steel = rgb('4b5154'),
  metal = rgb('a9afb1'),
  soffit = rgb('8a8f90');
const panes = ['5d6e76', '667880', '566770', '6d7e84'].map(rgb),
  attic = rgb('3d484e'),
  muntin = rgb('3a4043'),
  door = rgb('50575a');

const FOOT = -0.85,
  WALL = 13.9,
  TOWER = 18.5,
  PANEL = 16.15;
// Rows of the long fronts: sill and height of the ground, first and second floor windows.
const ROWS = [
  [0.65, 2.77],
  [5.2, 2.65],
  [9.65, 2.4],
];
const { A, B, C, D, E, F, G, H, I, J, K, L } = corners;
const at = ([x, z], y) => [x, y, z];

function lid(out, slot, ring, y, tone, faceUp = true) {
  const t = earcut(ring.flat());
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]].map((k) => at(ring[k], y));
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    if (up === faceUp) tri(out, slot, a, b, c, tone);
    else tri(out, slot, a, c, b, tone);
  }
}
/** Flat shape [[u, y], ...] on a front, counterclockwise seen from outside. */
function shape(out, slot, face, points, d, tone) {
  const t = earcut(points.flat());
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]].map((k) => points[k]);
    const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
    const [p, q, r] = (ccw ? [a, b, c] : [a, c, b]).map(([u, y]) => face.P(u, y, d));
    tri(out, slot, p, q, r, tone);
  }
}
function plate(out, slot, face, u0, u1, y0, y1, d, tone) {
  quad4(
    out,
    slot,
    face.P(u0, y0, d),
    face.P(u1, y0, d),
    face.P(u1, y1, d),
    face.P(u0, y1, d),
    tone,
  );
}

/** Steel window under a flat brick arch. */
function sash(out, face, u, y, width, height, tier, options = {}) {
  const { blind = false, tone = panes[Math.abs(Math.round(u * 3 + y * 5)) % panes.length] } =
    options;
  const half = width / 2;
  if (tier === 0) {
    plate(out, 'glass', face, u - half, u + half, y, y + height, 0.05, tone);
    return;
  }
  const rise = width * 0.17,
    spring = y + height - rise;
  const curve = [-1, -0.5, 0, 0.5, 1].map((t) => [t * half, spring + rise * (1 - t * t)]);
  const points = [
    [u - half, y],
    [u + half, y],
    ...curve
      .slice()
      .reverse()
      .map(([du, py]) => [u + du, py]),
  ];
  fan(
    out,
    blind ? 'trimBrick' : 'glass',
    points.map(([pu, py]) => face.P(pu, py, 0.035)),
    blind ? darkBrick : tone,
  );
  if (tier < 2) return;
  for (let i = 0; i < 4; i++) {
    const [a, ya] = curve[i],
      [b, yb] = curve[i + 1];
    quad4(
      out,
      'trimBrick',
      face.P(u + a * 1.06, ya + 0.04, 0.04),
      face.P(u + b * 1.06, yb + 0.04, 0.04),
      face.P(u + b * 1.22, yb + 0.3, 0.04),
      face.P(u + a * 1.22, ya + 0.3, 0.04),
      archBrick,
    );
  }
  if (tier > 2)
    fbox(
      out,
      'trimBrick',
      face,
      u - half - 0.12,
      u + half + 0.12,
      y - 0.2,
      y - 0.03,
      0,
      0.13,
      darkBrick,
    );
  if (blind) return;
  const columns = Math.max(2, Math.round(width / (tier > 2 ? 0.42 : 0.62)));
  for (let i = 1; i < columns; i++) {
    const mu = u - half + (width * i) / columns;
    const top = spring + rise * (1 - ((mu - u) / half) ** 2) - 0.02;
    plate(out, 'steel', face, mu - 0.025, mu + 0.025, y, top, 0.07, muntin);
  }
  const rows = Math.max(2, Math.round((spring - y) / (tier > 2 ? 0.5 : 0.8)));
  for (let i = 1; i <= rows; i++) {
    const my = y + ((spring - y) * i) / rows;
    plate(out, 'steel', face, u - half, u + half, my - 0.025, my + 0.025, 0.074, muntin);
  }
}

/** Brick wall from the footing to its top, with the plinth, string courses and cornice. */
function wall(out, a, b, top, tier, strings = true, stoneTop = FOOT) {
  const face = wallFace(b, a),
    n = face.length;
  if (stoneTop > FOOT) plate(out, 'stone', face, 0, n, FOOT, stoneTop, 0, plinth);
  plate(out, 'brick', face, 0, n, stoneTop, top, 0, brick);
  if (tier > 0 && strings) {
    plate(out, 'stone', face, 0, n, 8.72, 8.9, 0.04, stringStone);
    fbox(out, 'trimBrick', face, 0, n, 13.3, 13.55, 0, 0.1, darkBrick);
  }
  return face;
}
function bays(out, face, start, count, pitch, tier, options = {}) {
  const { door: doors = [], first = true, last = true } = options;
  for (let i = 0; i < count; i++) {
    const u = start + (i + 0.5) * pitch;
    ROWS.forEach(([y, h], row) => {
      if (row === 0 && doors.includes(i) && tier > 0) {
        sash(out, face, u, 0.1, 1.5, 3.32, tier, { tone: attic });
        return;
      }
      sash(out, face, u, y, 1.9, h, tier);
    });
  }
  if (tier === 0) return;
  for (let i = first ? 0 : 1; i <= count - (last ? 0 : 1); i++) {
    const u = start + i * pitch;
    if (tier > 1) fbox(out, 'brick', face, u - 0.28, u + 0.28, -0.45, WALL, 0, 0.13, brick);
    else plate(out, 'trimBrick', face, u - 0.22, u + 0.22, -0.45, WALL, 0.06, darkBrick);
    if (tier > 2) fbox(out, 'trimBrick', face, u - 0.36, u + 0.36, 8.62, 8.95, 0, 0.2, darkBrick);
  }
}

const arch = (z) => 19.25 + 0.75 * (1 - ((z - 0.1) / 4.4) ** 2);
const skewX = (z) => A[0] + ((A[1] - z) * (B[0] - A[0])) / (A[1] - B[1]);
const slope = (z) => 18.25 - (Math.abs(z) - 3.85) * 0.183;

/** Closed roof sheet across z between two ends in x. */
function sheet(out, zs, height, west, east, thick) {
  const last = zs.length - 1;
  for (let i = 0; i < last; i++) {
    const [z0, z1] = [zs[i], zs[i + 1]];
    const top = [
        [west(z0), height(z0), z0],
        [east(z0), height(z0), z0],
        [east(z1), height(z1), z1],
        [west(z1), height(z1), z1],
      ],
      low = top.map(([x, y, z]) => [x, y - thick, z]);
    quad4(out, 'roof', top[0], top[3], top[2], top[1], metal);
    quad4(out, 'roof', low[0], low[1], low[2], low[3], soffit);
    quad4(out, 'steel', low[3], top[3], top[0], low[0], steel);
    quad4(out, 'steel', low[1], top[1], top[2], low[2], steel);
  }
  const [zn, zs1] = [zs[0], zs[last]];
  const edge = (z, flip) => {
    const p = [
      [west(z), height(z) - thick, z],
      [west(z), height(z), z],
      [east(z), height(z), z],
      [east(z), height(z) - thick, z],
    ];
    quad4(out, 'steel', ...(flip ? p : p.slice().reverse()), steel);
  };
  edge(zn, true);
  edge(zs1, false);
}

function roofs(out, tier) {
  const n = [2, 4, 6, 8][tier];
  const eastEdge = (z) => skewX(z) - 1;
  sheet(
    out,
    Array.from({ length: n + 1 }, (_, i) => 4.5 - (8.8 * i) / n),
    arch,
    () => 29.6,
    eastEdge,
    0.24,
  );
  sheet(out, [9.6, 3.8], slope, () => 27, eastEdge, 0.18);
  sheet(out, [-3.8, -9.6], slope, () => 21.08, eastEdge, 0.18);
}

/** Glass attic with pale block panels standing in front of it. */
function atticStorey(out, tier) {
  const x0 = 21.08;
  const south = facade([x0, -8.3], [-1, 0]),
    southEnd = x0 - skewX(-8.3);
  const north = facade([skewX(8.2), 8.2], [1, 0]),
    northEnd = 25.55 - skewX(8.2);
  plate(out, 'glass', south, 0, southEnd, WALL - 0.05, slope(8.3) - 0.08, 0, attic);
  plate(out, 'glass', north, 0, northEnd, WALL - 0.05, slope(8.2) - 0.08, 0, attic);
  // Upper glazing under the arched roof.
  const under = (z) => arch(z) - 0.1;
  plate(
    out,
    'glass',
    facade([x0, -3.9], [-1, 0]),
    0,
    x0 - skewX(-3.9),
    18,
    under(-3.9),
    0,
    panes[2],
  );
  plate(
    out,
    'glass',
    facade([skewX(3.9), 3.9], [1, 0]),
    0,
    25.55 - skewX(3.9),
    18,
    under(3.9),
    0,
    panes[2],
  );
  plate(
    out,
    'glass',
    facade([28.12, -2.55], [-1, 0]),
    0,
    28.12 - x0,
    TOWER - 0.05,
    under(-2.55),
    0,
    panes[2],
  );
  plate(out, 'glass', facade([x0, -2.55], [0, -1]), 0, 1.35, 18, under(-3.2), 0, panes[2]);
  plate(out, 'glass', facade([25.55, 2.4], [1, 0]), 0, 2.57, WALL - 0.05, under(2.4), 0, attic);
  // The two ends follow the roof line.
  const crown = [-3.9, -2, 0, 2, 3.9].map((z) => [z, under(z)]);
  const east = wallFace([skewX(-8.3), -8.3], [skewX(8.2), 8.2]);
  const alongEast = (z) => ((z + 8.3) / 16.5) * east.length;
  shape(
    out,
    'glass',
    east,
    [
      [-8.3, WALL - 0.05],
      [8.2, WALL - 0.05],
      [8.2, slope(8.2) - 0.08],
      [3.9, slope(3.9) - 0.08],
      ...crown.slice().reverse(),
      [-3.9, slope(3.9) - 0.08],
      [-8.3, slope(8.3) - 0.08],
    ].map(([z, y]) => [alongEast(z), y]),
    0,
    attic,
  );
  const westNorth = facade([25.55, 8.2], [0, -1]);
  shape(
    out,
    'glass',
    westNorth,
    [
      [0, WALL - 0.05],
      [5.8, WALL - 0.05],
      [5.8, under(2.4)],
      [4.3, under(3.9)],
      [4.3, slope(3.9) - 0.08],
      [0, slope(8.2) - 0.08],
    ],
    0,
    attic,
  );
  const west = facade([28.12, 2.4], [0, -1]);
  shape(
    out,
    'glass',
    west,
    [
      [0, WALL - 0.05],
      [4.95, WALL - 0.05],
      [4.95, under(-2.55)],
      [2.4, under(0)],
      [0, under(2.4)],
    ],
    0,
    panes[2],
  );
  // Pale block panels.
  const panel = (face, u0, u1, y1 = PANEL) =>
    tier === 0
      ? plate(out, 'block', face, u0, u1, WALL, y1, 0.08, cream)
      : fbox(out, 'block', face, u0, u1, WALL, y1, 0, 0.1, cream);
  if (tier === 0) {
    panel(south, 0, 42.6);
    panel(north, 0, northEnd);
  } else {
    for (let i = 0; i < 12; i++) panel(south, 0.62 + i * 3.55, 3.4 + i * 3.55);
    for (let i = 0; i < 8; i++) panel(north, 0.55 + i * 3.55, 3.35 + i * 3.55);
    for (let i = 0; i < 6; i++)
      panel(north, northEnd - 0.1 - i * 3.42 - 2.85, northEnd - 0.1 - i * 3.42);
  }
  panel(westNorth, 0, 2.35);
  panel(westNorth, 2.92, 5.8);
  panel(west, 0, 0.42, 16.5);
  panel(west, 2.86, 4.6, 16.5);
  for (let i = 0; i < 4; i++)
    panel(east, 0.4 + (i * east.length) / 4, ((i + 1) * east.length) / 4 - 0.3);
  if (tier === 0) return;
  // Balcony door, glazing bars and the leaning posts that carry the eaves.
  plate(out, 'steel', west, 0.42, 2.86, 16.12, 16.5, 0.04, steel);
  plate(out, 'steel', west, 0.5, 2.3, WALL + 0.02, 14.95, 0.14, door);
  const post = (p, q, w = 0.16, t = 0.34) => beam(out, 'steel', p, q, w, t, steel);
  for (let i = 0; i <= 12; i++) {
    const x = Math.min(x0 - 0.2, x0 + 0.3 - i * 3.55);
    post([x, WALL, -8.52], [x, slope(9.3) - 0.16, -9.3]);
  }
  for (let i = 0; i <= 8; i++) {
    const x = skewX(8.2) + 0.3 + i * 3.55;
    if (x < -0.4) post([x, WALL, 8.36], [x, slope(9.3) - 0.16, 9.3]);
  }
  for (let i = 0; i <= 5; i++) {
    const x = 25.3 - i * 3.42;
    post([x, WALL, 8.42], [x, slope(9.3) - 0.16, 9.3]);
  }
  post([28.15, 14.25, 2.88], [28.95, arch(3.5) - 0.2, 3.5], 0.3, 0.3);
  if (tier < 2) return;
  for (const u of [0.95, 1.7, 2.45, 3.3, 4.1])
    plate(out, 'steel', west, u - 0.05, u + 0.05, 16.5, 18.6, 0.05, steel);
  plate(out, 'steel', west, 0.1, 4.7, 18.5, 18.62, 0.09, steel);
  for (const u of [0.42, 1.36, 2.3, 2.8])
    plate(out, 'steel', west, u, u + 0.06, WALL, 16.12, 0.05, steel);
  for (const u of [0.7, 1.75, 2.85, 3.9, 4.9])
    plate(out, 'steel', westNorth, u, u + 0.06, PANEL, slope(8.2 - u) - 0.2, 0.05, steel);
  for (let i = 1; i < 13; i++)
    plate(
      out,
      'steel',
      south,
      i * 3.42 - 0.04,
      i * 3.42 + 0.04,
      PANEL,
      slope(8.3) - 0.1,
      0.05,
      steel,
    );
  for (let i = 1; i < 16; i++)
    plate(
      out,
      'steel',
      north,
      i * 3.38 - 0.04,
      i * 3.38 + 0.04,
      PANEL,
      slope(8.2) - 0.1,
      0.05,
      steel,
    );
}

/** Front to the square: loading doors, stair windows and the tall south-west corner. */
function westFront(out, tier) {
  const face = wall(out, E, F, WALL, tier, false);
  const u = (z) => F[1] - z;
  const top = [
    [u(-1.95), WALL],
    [u(E[1]), WALL],
    [u(E[1]), TOWER],
    [u(-2.55), TOWER],
  ];
  shape(out, 'brick', face, top, 0, brick);
  // Cheek of the slanted brick edge beside the glass.
  quad4(
    out,
    'brick',
    face.P(u(-1.95), WALL, -0.35),
    face.P(u(-1.95), WALL, 0),
    face.P(u(-2.55), TOWER, 0),
    face.P(u(-2.55), TOWER, -0.35),
    brick,
  );
  const small = [
    [0.85, 1.35],
    [3.05, 1.3],
    [5.3, 1.35],
    [8.25, 1.35],
    [11.9, 1.35],
    [14.3, 1.35],
    [16.75, 0.9],
  ];
  for (const [y, h] of small) sash(out, face, u(-8.3), y, 1, h, tier);
  for (const [y, h, w] of [
    [3.35, 2.9, 1.85],
    [7.85, 2.6, 1.85],
    [12.2, 2.05, 1.85],
    [16.75, 0.9, 1],
  ])
    sash(out, face, u(-4.05), y, w, h, tier);
  for (const [y, h] of [
    [0.05, 3.45],
    [4.35, 3.6],
    [8.75, 3.35],
  ])
    sash(out, face, u(0.97), y, 1.85, h, tier, { tone: attic });
  for (const [y, h] of ROWS) sash(out, face, u(-1.22), y, 1.32, h, tier);
  if (tier === 0) return;
  // Gate below the stair, balcony grilles of the loading doors.
  plate(out, 'steel', face, u(-3.2), u(-5.1), 0, 2.2, 0.05, door);
  for (const y of [4.35, 8.75])
    plate(out, 'steel', face, u(1.85), u(0.08), y + 0.05, y + 1.2, 0.11, steel);
  plate(out, 'steel', face, u(1.85), u(0.08), 0.05, 1.05, 0.11, door);
  fbox(out, 'trimBrick', face, 0, u(2.58), WALL - 0.05, 14.25, -0.55, 0.08, brick, {
    bottom: false,
  });
  fbox(out, 'trimBrick', face, u(-2.55), face.length, 18.2, TOWER, 0, 0.12, darkBrick);
  if (tier < 2) return;
  for (const y of [7.05, 10.45])
    fbox(out, 'trimBrick', face, u(-6.4), face.length, y, y + 0.14, 0, 0.09, darkBrick);
  fbox(out, 'steel', face, u(-5.65), u(-5.77), 1.2, 17.6, 0.02, 0.16, steel);
  fbox(out, 'trimBrick', face, face.length - 0.6, face.length, -0.45, 13.1, 0, 0.12, brick);
}
function southWestCorner(out, tier) {
  const front = wall(out, D, E, TOWER, tier, false);
  const s = (x) => ((E[0] - x) / (E[0] - D[0])) * front.length;
  for (const x of [26.45, 22.75])
    for (const [y, h] of [
      [1.1, 1.2],
      [3.2, 1.35],
      [5.5, 1.35],
      [8.3, 1.3],
      [11.9, 1.4],
      [14.35, 1.35],
      [16.75, 0.95],
    ])
      sash(out, front, s(x), y, 1, h, tier);
  if (tier > 1)
    for (const y of [2.2, 4.4, 6.7, 9.5, 13.1, 15.5, 17.4])
      sash(out, front, s(24.6), y - 1.1, 1, 0.95, tier, { blind: true });
  if (tier > 0) fbox(out, 'trimBrick', front, 0, front.length, 18.2, TOWER, 0, 0.12, darkBrick);
  if (tier > 1)
    for (const y of [7.05, 10.45])
      fbox(out, 'trimBrick', front, 0, front.length, y, y + 0.14, 0, 0.09, darkBrick);
  const side = wall(out, C, D, WALL, tier, false);
  plate(out, 'brick', side, 0, side.length, WALL, TOWER, 0, brick);
  // Side to the attic and the back behind the glass.
  const x = C[0] - 0.02;
  quad4(out, 'brick', [x, WALL, -2.5], [x, TOWER, -2.5], [x, TOWER, -8.6], [x, WALL, -8.6], brick);
  quad4(
    out,
    'brick',
    [28.3, WALL, -2.5],
    [28.3, TOWER, -2.5],
    [x, TOWER, -2.5],
    [x, WALL, -2.5],
    brick,
  );
  lid(
    out,
    'roof',
    [[x, -2.5], [x, -8.52], D, E, [F[0] - (F[0] - E[0]) * 0.4, -2.5]],
    TOWER,
    metal,
  );
  // Lift and stair head.
  const head = [
    [21.35, -5.5],
    [21.35, -10.35],
    [24.45, -10.35],
    [24.45, -5.5],
  ];
  head.forEach((a, i) => {
    const f = wallFace(head[(i + 1) % 4], a);
    plate(out, 'brick', f, 0, f.length, TOWER - 0.05, 21.55, 0, brick);
    if (tier > 1) fbox(out, 'trimBrick', f, 0, f.length, 21.05, 21.3, 0, 0.1, darkBrick);
  });
  const cap = [
    [21.2, -5.35],
    [21.2, -10.5],
    [24.6, -10.5],
    [24.6, -5.35],
  ];
  cap.forEach((a, i) => {
    const f = wallFace(cap[(i + 1) % 4], a);
    plate(out, 'steel', f, 0, f.length, 21.5, 21.85, 0, metal);
  });
  lid(out, 'roof', cap, 21.85, metal);
  lid(out, 'roof', cap, 21.5, soffit, false);
}
function northBay(out, tier) {
  wall(out, F, G, WALL, tier, false);
  const face = wall(out, G, H, WALL, tier);
  for (const z of [6.5, 4.6])
    for (const [y, h] of ROWS) sash(out, face, H[1] - z, y, 1.28, h, tier);
}
/** Brick stair tower in the middle of the front to Wiesendamm. */
function northStair(out, tier) {
  const top = 16.9;
  const west = wall(out, I, J, top, tier, false),
    north = wall(out, J, K, top, tier, false);
  wall(out, K, L, top, tier, false);
  plate(out, 'brick', facade([I[0], 8.75], [0, -1]), 0, 0.65, WALL, top, 0, brick);
  plate(out, 'brick', facade([L[0], 8.1], [0, 1]), 0, 0.32, WALL, top, 0, brick);
  lid(out, 'roof', [[I[0], 8.1], J, K, [L[0], 8.1]], top, metal);
  for (const [u, blind] of [
    [1.45, false],
    [3.45, true],
  ])
    for (const y of [1, 4.55, 8, 10.6]) sash(out, north, u, y, 0.85, 1.25, tier, { blind });
  for (const u of [1.6, 3.4]) sash(out, north, u, 14.4, 0.8, 0.95, tier);
  if (tier < 2) return;
  for (const f of [west, north])
    for (const y of [3.7, 7.2, 13.3])
      fbox(out, 'trimBrick', f, 0, f.length, y, y + 0.14, 0, 0.08, darkBrick);
}

function oldChimney(out, tier) {
  const { center, foot, neck, top, base } = chimney;
  const square = (half) => [
    [center[0] - half, center[1] + half],
    [center[0] - half, center[1] - half],
    [center[0] + half, center[1] - half],
    [center[0] + half, center[1] + half],
  ];
  const shaft = (r0, y0, r1, y1, slot, tone) => {
    const a = square(r0),
      b = square(r1);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad4(out, slot, at(a[j], y0), at(a[i], y0), at(b[i], y1), at(b[j], y1), tone);
    }
  };
  shaft(foot, base, neck, top - 0.8, 'brick', brick);
  shaft(neck + 0.1, top - 0.8, neck + 0.14, top, 'trimBrick', darkBrick);
  lid(out, 'trimBrick', square(neck + 0.1), top - 0.8, darkBrick, false);
  lid(out, 'roof', square(neck + 0.14), top, steel);
  if (tier < 1) return;
  const radius = (y) => foot + ((neck - foot) * (y - base)) / (top - 0.8 - base);
  if (tier > 1)
    for (const [sx, sz] of [
      [-1, 1],
      [-1, -1],
      [1, -1],
      [1, 1],
    ]) {
      const p = (y) => [
        center[0] + sx * (radius(y) + 0.03),
        y,
        center[1] + sz * (radius(y) + 0.03),
      ];
      beam(out, 'steel', p(0.1), p(top - 0.9), 0.12, 0.12, steel);
    }
  for (let y = 2.4; y < top - 1.5; y += tier > 1 ? 2.3 : 4.6)
    shaft(radius(y) + 0.05, y, radius(y + 0.12) + 0.05, y + 0.12, 'steel', steel);
}

function build(out, tier) {
  const south = wall(out, B, C, WALL, tier, true, 0.35);
  bays(out, south, 0.02, 12, 3.55, tier, { door: [0, 4], first: false });
  plate(out, 'brick', south, 42.7, south.length, WALL, 16.9, 0.01, brick);
  const east = wall(out, A, B, WALL, tier);
  bays(out, east, 0, 4, east.length / 4, tier);
  // Brick pier that closes the south front at the east end.
  const pier = [
    [-21.65, -8.68],
    [-21.65, -8.05],
    [-25.9, -8.05],
    [-25.83, -8.68],
  ];
  pier.forEach((a, i) => {
    const f = wallFace(pier[(i + 1) % 4], a);
    if (i !== 3) plate(out, 'brick', f, 0, f.length, WALL - 0.05, 16.9, 0, brick);
  });
  lid(out, 'brick', pier, 16.9, brick);
  const northEast = wall(out, L, A, WALL, tier),
    northWest = wall(out, H, I, WALL, tier);
  bays(out, northEast, 0.05, 8, northEast.length / 8 - 0.02, tier, { last: true });
  bays(out, northWest, 0.35, 6, 3.4, tier, { last: false });
  westFront(out, tier);
  southWestCorner(out, tier);
  northBay(out, tier);
  northStair(out, tier);
  lid(out, 'brick', [A, B, C, [C[0], -2.5], [F[0] - 0.1, -2.5], F, G, H, I, L], WALL, darkBrick);
  atticStorey(out, tier);
  roofs(out, tier);
  oldChimney(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
