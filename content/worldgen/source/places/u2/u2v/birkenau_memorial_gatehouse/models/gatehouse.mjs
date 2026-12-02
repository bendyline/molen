import { readFileSync } from 'node:fs';
import {
  abox,
  facade,
  fbox,
  gableRoof,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const { gate, tower, crossings } = JSON.parse(
  readFileSync(new URL('../map-frame.json', import.meta.url)),
);
const west = -3.93;
const east = 3.93;
const wingEnds = [-36.735, 36.735];
const towerEnds = [-3.55, 3.17];
const brick = rgb('a17b6d');
const brickArch = rgb('966150');
const wood = rgb('6f655c');
const pane = rgb('5e6064');
const stoneSill = rgb('958b7e');
const plinth = rgb('7e7265');
const greyDoor = rgb('adaeaa');
const greyRail = rgb('6f7474');
const tile = rgb('79655d');
const tileShade = rgb('6d5b55');

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  arch: { slot: 'wall', graph: 'brick', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.87 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  door: { slot: 'door', graph: 'metal_painted', roughness: 0.91 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'muted historic glazing',
    roughness: 0.38,
  },
};

const front = facade([0, west], [-1, 0]);
const rear = facade([0, east], [1, 0]);
const ground = -0.32;
const eave = 4.72;
const lowerRoof = gate.taggedHeightMetres;
const deck = tower.taggedHeightMetres;
const clerestoryTop = 12.9;
const ridge = 16.47;
const railX = crossings.find(({ kind }) => kind === 'rail').localXMetres;
const walkX = crossings.find(({ kind }) => kind === 'minor_road').localXMetres;

function portal(out, center, width, spring, sagitta, height, cuts) {
  const limit = width / 2;
  const radius = (limit * limit + sagitta * sagitta) / (2 * sagitta);
  const y = (x) => spring + Math.sqrt(radius * radius - x * x) - (radius - sagitta);
  for (let i = 0; i < cuts; i++) {
    const a = -limit + (i * width) / cuts;
    const b = -limit + ((i + 1) * width) / cuts;
    const ax = center + a;
    const bx = center + b;
    const ay = y(a);
    const by = y(b);
    quad4(
      out,
      'brick',
      [bx, by, west],
      [ax, ay, west],
      [ax, height, west],
      [bx, height, west],
      brick,
    );
    quad4(
      out,
      'brick',
      [ax, ay, east],
      [bx, by, east],
      [bx, height, east],
      [ax, height, east],
      brick,
    );
    quad4(out, 'arch', [ax, ay, west], [bx, by, west], [bx, by, east], [ax, ay, east], brickArch);
    if (cuts < 6) continue;
    const band = width > 5 ? 0.27 : 0.31;
    const stitch = 0.014;
    for (const [z, side] of [
      [west - stitch, -1],
      [east + stitch, 1],
    ]) {
      const p = [
        [ax + stitch, ay, z],
        [bx - stitch, by, z],
        [bx - stitch, by + band, z],
        [ax + stitch, ay + band, z],
      ];
      quad4(out, 'arch', ...(side === 1 ? p : p.reverse()), brickArch);
    }
  }
}

function wallBlock(out, left, right, height) {
  abox(out, 'brick', [left, ground, west], [right, height, east], brick, { bottom: false });
  abox(out, 'brick', [left, ground - 0.01, west - 0.045], [right, 0.29, east + 0.045], plinth, {
    bottom: false,
  });
}

function wing(out, start, end, openings, tier, withWalk) {
  if (withWalk) {
    const width = 5.4;
    wallBlock(out, start, walkX - width / 2, eave);
    wallBlock(out, walkX + width / 2, end, eave);
    portal(out, walkX, width, 3.21, 0.9, eave, [3, 6, 12, 18][tier]);
  } else {
    wallBlock(out, start, end, eave);
  }
  gableRoof(out, 'roof', [start, 0], [end, 0], east - west, eave, lowerRoof, tile, {
    overhang: 0.18,
    endSlot: 'brick',
    endColor: brick,
    ends: withWalk ? [true, false] : [false, true],
  });
  if (!tier) return;
  for (const [x, width, height] of openings) {
    for (const [F, dir] of [
      [front, -1],
      [rear, 1],
    ]) {
      opening(out, F, dir * x, 1.32, width, height, {
        glassSlot: 'glazing',
        frameSlot: 'trim',
        glass: pane,
        frame: stoneSill,
        frameWidth: 0.072,
        frameDepth: 0.026,
        d: 0.018,
        sill: tier > 1,
        mullions: tier > 1 ? 1 : 0,
        transoms: tier > 2 ? 1 : 0,
      });
    }
  }
  if (!withWalk) {
    for (const x of [7.3, 13.5, 18.05]) {
      const u = -x;
      fbox(out, 'brick', front, u - 1.58, u + 1.58, 0, 2.65, 0.024, 0.104, brickArch);
      fbox(out, 'door', front, u - 1.41, u + 1.41, 0.046, 2.36, 0.111, 0.13, greyDoor);
      if (tier < 2) continue;
      fbox(out, 'door', front, u - 0.034, u + 0.034, 0.05, 2.36, 0.13, 0.144, greyRail);
      for (const side of [-1, 1]) {
        const handle = u + side * 0.18;
        fbox(out, 'door', front, handle - 0.033, handle + 0.033, 0.93, 1.08, 0.13, 0.149, greyRail);
      }
    }
  }
  const chimneys = withWalk ? [-31.6, -23.25, -9.15] : [8.7, 14.2, 22.15, 29.45];
  for (const x of chimneys) {
    abox(out, 'brick', [x - 0.29, 7.9, -0.63], [x + 0.29, 9.18, -0.12], brickArch, {
      bottom: false,
    });
    if (tier > 1)
      abox(out, 'brick', [x - 0.36, 9.12, -0.68], [x + 0.36, 9.25, -0.07], brick, {
        bottom: false,
      });
  }
  if (tier >= 2) {
    for (const [F, dir] of [
      [front, -1],
      [rear, 1],
    ]) {
      const [low, high] = dir === 1 ? [start, end] : [-end, -start];
      fbox(out, 'timber', F, low, high, 4.6, 4.71, 0, 0.06, wood, { bottom: true });
    }
  }
}

function centerTower(out, tier) {
  const [x0, x1] = towerEnds;
  const width = 4.55;
  wallBlock(out, x0, railX - width / 2, deck);
  wallBlock(out, railX + width / 2, x1, deck);
  portal(out, railX, width, 4.03, 1.08, deck, [4, 7, 14, 22][tier]);
  const apex = [(x0 + x1) / 2, ridge, 0];
  const base = [
    [x0 - 0.27, clerestoryTop, east + 0.25],
    [x1 + 0.27, clerestoryTop, east + 0.25],
    [x1 + 0.27, clerestoryTop, west - 0.25],
    [x0 - 0.27, clerestoryTop, west - 0.25],
  ];
  for (let i = 0; i < 4; i++)
    tri(out, 'roof', base[i], base[(i + 1) % 4], apex, i % 2 ? tileShade : tile);
  if (tier === 0) {
    abox(out, 'timber', [x0, deck, west], [x1, clerestoryTop, east], pane, { bottom: false });
    return;
  }
  abox(
    out,
    'glazing',
    [x0 + 0.045, deck, west + 0.045],
    [x1 - 0.045, clerestoryTop, east - 0.045],
    pane,
    { bottom: false },
  );
  for (const [a, b] of [
    [
      [x0, east],
      [x1, east],
    ],
    [
      [x1, east],
      [x1, west],
    ],
    [
      [x1, west],
      [x0, west],
    ],
    [
      [x0, west],
      [x0, east],
    ],
  ]) {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = tier > 1 ? 5 : 3;
    for (let j = 0; j <= count; j++) {
      const offset = (length * j) / count;
      fbox(
        out,
        'timber',
        F,
        offset - 0.065,
        offset + 0.065,
        deck,
        clerestoryTop + 0.05,
        0,
        0.053,
        wood,
        { bottom: true },
      );
    }
    if (tier >= 2)
      for (const y of [deck + 0.03, deck + 0.61, clerestoryTop - 0.05])
        fbox(out, 'timber', F, 0, length, y - 0.048, y + 0.048, 0, 0.064, wood, { bottom: true });
  }
  if (tier >= 2) {
    for (const [F, dir] of [
      [front, -1],
      [rear, 1],
    ]) {
      for (const x of [-1.63, 1.7])
        opening(out, F, dir * x, 7.29, 0.8, 1.04, {
          glassSlot: 'glazing',
          frameSlot: 'arch',
          glass: pane,
          frame: brickArch,
          frameWidth: 0.1,
          frameDepth: 0.019,
          sill: false,
          head: 'tudor',
          mullions: tier === 3 ? 1 : 0,
        });
    }
    abox(
      out,
      'timber',
      [apex[0] - 0.025, ridge, -0.025],
      [apex[0] + 0.025, ridge + 0.43, 0.025],
      wood,
    );
  }
}

const northWindows = [
  [6.7, 0.88, 1.32],
  [9.8, 0.76, 1.3],
  [14.2, 0.84, 1.2],
  [19.8, 0.69, 1.2],
  [25.05, 0.71, 1.33],
  [31.05, 0.71, 1.28],
  [34.35, 0.66, 1.2],
];
const southWindows = [
  [-34.4, 0.68, 1.25],
  [-30.4, 0.66, 1.28],
  [-25.7, 0.74, 1.18],
  [-22.15, 0.7, 1.18],
  [-11.2, 0.78, 1.29],
  [-7.1, 0.84, 1.31],
  [-4.7, 0.72, 1.3],
];
function build(out, tier) {
  wing(out, wingEnds[0], towerEnds[0], southWindows, tier, true);
  wing(out, towerEnds[1], wingEnds[1], northWindows, tier, false);
  centerTower(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);

export const buildCloseup = buildMaster;
