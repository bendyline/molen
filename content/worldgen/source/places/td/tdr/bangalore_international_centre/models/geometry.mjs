/**
 * Domlur's three-storey concrete frame before a glass front, with a solar roof over the terrace.
 *
 * The published texts give three storeys, concrete portals along the eastern front, glass behind them,
 * brick as the second material and a large solar roof over the terrace. OpenStreetMap gives the outline, the two
 * doors and the lifts. Everything between those is a plain rule: eleven equal bays, three equal
 * storeys, one strip window per bay and storey at the back, a solar roof over the middle of the deck.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.8 },
  plinth: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.82 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.25 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Recessed blue-gray Domlur glazing',
    roughness: 0.36,
    metallic: 0.18,
  },
};

const concrete = rgb('c4c5c2');
const white = rgb('dfded7');
const taupe = rgb('929086');
const wall = rgb('b0aea4');
const plinth = rgb('515355');
const brick = rgb('a25e41');
const metal = rgb('9a9d98');
const roof = rgb('9b9c96');
const solar = rgb('293641');
const glazing = ['486369', '516870', '40585e', '587176', '42595f'].map(rgb);
const ground = [
  [-34.77, -13.15],
  [34.83, -7.02],
  [34, 10.2],
  [-34.18, 10.2],
];
const west = -34.2;
const east = 33.88;
const front = 10.22;
const glassPlane = 7.7;
const bays = 11;
const pierHalf = 0.29;
const pierAt = (i) => west + pierHalf + (i * (east - west - 2 * pierHalf)) / bays;
const deckTop = 11.5;
const storeys = [0.95, 4.47, 7.98, deckTop];
const slab = 0.36;
/** The mapped door nodes, in the model's frame, each inside one bay. */
const doorways = [
  { x: -19.55, halfWidth: 1.55, stairBase: 0.6, main: true },
  { x: 12.08, halfWidth: 1.28, stairBase: 0.81, main: false },
];
const rearAt = (x) => -13.15 + (x + 34.77) * 0.08807;
const rearNormal = [0.0877, 0, -0.9961];

function rearBlock(out, slot, a, b, near, base, top, color, proud = 0) {
  prism(
    out,
    slot,
    [
      [a, rearAt(a) - proud],
      [b, rearAt(b) - proud],
      [b, near ?? rearAt(b) + 0.4],
      [a, near ?? rearAt(a) + 0.4],
    ],
    base,
    top,
    color,
  );
}

function glazingGrid(out, left, right, floor, top, detail) {
  const columns = detail ? Math.max(1, Math.round((right - left) / (detail > 1 ? 1.4 : 2.8))) : 1;
  const rows = detail > 1 && top - floor > 1.6 ? 2 : 1;
  const w = (right - left) / columns;
  const h = (top - floor) / rows;
  for (let column = 0; column < columns; column++) {
    const a = left + column * w;
    for (let row = 0; row < rows; row++) {
      const y = floor + h * row;
      const tone = glazing[(column * 3 + row + Math.round(left + floor + 35)) % glazing.length];
      quad(
        out,
        'glass',
        [
          [a, y, glassPlane],
          [a + w, y, glassPlane],
          [a + w, y + h, glassPlane],
          [a, y + h, glassPlane],
        ],
        [0, 0, 1],
        tone,
      );
    }
    if (detail && column)
      box(out, 'metal', [a - 0.05, floor, glassPlane - 0.02], [a + 0.05, top, glassPlane + 0.09], metal);
  }
  if (rows > 1) {
    const y = floor + h;
    box(out, 'metal', [left, y - 0.05, glassPlane - 0.02], [right, y + 0.05, glassPlane + 0.12], metal);
  }
}

/** The frame along the eastern front: piers through three storeys, slab edges and glass behind. */
function portal(out, detail) {
  box(out, 'concrete', [west, 10.78, 7.6], [east, 12.05, front], concrete);
  for (let i = 0; i <= bays; i++) {
    const x = pierAt(i);
    box(out, 'concrete', [x - pierHalf, -0.76, 7.5], [x + pierHalf, 10.78, front], concrete);
  }
  for (let level = 0; level < 3; level++) {
    const floor = storeys[level];
    const top = level < 2 ? storeys[level + 1] - slab : 10.78;
    if (level < 2)
      box(out, 'concrete', [west + 0.3, top, 7.45], [east - 0.3, top + slab, 9.1], white);
    if (!detail) {
      const strip = [
        [west + 0.3, floor, glassPlane],
        [east - 0.3, floor, glassPlane],
        [east - 0.3, top, glassPlane],
        [west + 0.3, top, glassPlane],
      ];
      quad(out, 'glass', strip, [0, 0, 1], glazing[level]);
      continue;
    }
    for (let i = 0; i < bays; i++) {
      const a = pierAt(i) + pierHalf;
      const b = pierAt(i + 1) - pierHalf;
      const door = level === 0 && doorways.find(({ x }) => x > a && x < b);
      if (!door) {
        glazingGrid(out, a, b, floor, top, detail);
        continue;
      }
      glazingGrid(out, a, door.x - door.halfWidth, floor, 3.4, detail);
      glazingGrid(out, door.x + door.halfWidth, b, floor, 3.4, detail);
      glazingGrid(out, a, b, 3.4, top, detail);
    }
  }
}

function doors(out, detail) {
  for (const { x, halfWidth, stairBase, main } of doorways) {
    const a = x - halfWidth;
    const b = x + halfWidth;
    const y = 0.98;
    box(out, 'plinth', [a - 0.28, -1.08, 7.85], [b + 0.28, y, 10.83], plinth);
    const count = main ? 2 : 1;
    for (let j = 0; j < count; j++) {
      const top = y - ((j + 1) * (y - stairBase)) / (count + 1);
      box(
        out,
        'plinth',
        [a - 0.31, -0.75, 10.82 + j * 0.31],
        [b + 0.31, top, 11.14 + j * 0.31],
        plinth,
      );
    }
    box(out, 'metal', [a, y, glassPlane - 0.1], [b, 3.4, glassPlane + 0.12], plinth);
    const panes = detail ? 4 : 2;
    const w = (b - a) / panes;
    for (let pane = 0; pane < panes; pane++) {
      const low = a + pane * w + 0.06;
      box(
        out,
        'glass',
        [low, y + 0.12, glassPlane + 0.1],
        [low + w - 0.12, 3.26, glassPlane + 0.17],
        glazing[0],
      );
    }
    if (main) box(out, 'metal', [a - 0.4, 3.4, glassPlane], [b + 0.4, 3.62, 11.4], plinth);
  }
}

/** The back and the ends: brick on the ground storey, concrete above, a strip window per bay. */
function sidesAndBack(out, detail) {
  rearBlock(out, 'brick', west, east, 7.5, 0.9, storeys[1] - 0.2, brick);
  rearBlock(out, 'concrete', west, east, 7.5, storeys[1] - 0.2, 11.2, wall);
  const bands = [storeys[1] - slab, storeys[2] - slab].map((y) => [y, y + slab]);
  for (const [low, high] of [...bands, [10.95, 12.05]]) {
    rearBlock(out, 'concrete', west - 0.12, east + 0.12, undefined, low, high, concrete, 0.12);
    box(out, 'concrete', [west - 0.12, low, rearAt(west) + 0.2], [west + 0.3, high, 7.7], concrete);
    box(out, 'concrete', [east - 0.3, low, rearAt(east) + 0.2], [east + 0.12, high, 7.7], concrete);
  }
  if (!detail) return;
  for (let level = 0; level < 3; level++) {
    const low = storeys[level] + 1.3;
    const high = low + 1.2;
    for (let i = 0; i < bays; i++) {
      const a = pierAt(i) + 1.3;
      const b = pierAt(i + 1) - 1.3;
      const at = (x, y) => [x, y, rearAt(x) - 0.05];
      quad(
        out,
        'glass',
        [at(b, low), at(a, low), at(a, high), at(b, high)],
        rearNormal,
        glazing[(i + level) % glazing.length],
      );
    }
  }
}

function roofDeck(out, detail) {
  rearBlock(out, 'roof', west + 0.28, east - 0.28, 7.65, 11.1, deckTop, roof, -0.28);
  // The mapped lifts come up through the deck at its back.
  box(out, 'concrete', [-1.6, deckTop - 0.1, -8.9], [7, 14.3, -4.7], white);
  for (const x of [-19.4, -9.8, -0.2, 9.4, 19]) {
    for (const z of [-6.9, 6.2]) {
      if (z < 0 && x > -1.7 && x < 7.1) continue;
      box(out, 'metal', [x - 0.1, deckTop - 0.05, z - 0.1], [x + 0.1, 14.8, z + 0.1], metal);
    }
  }
  box(out, 'metal', [-20.5, 14.72, -8.2], [20.1, 14.98, 7.3], metal);
  const rows = detail ? 7 : 3;
  const pitch = 15.1 / rows;
  for (let i = 0; i < rows; i++) {
    const z = -8 + i * pitch;
    box(out, 'glass', [-20.2, 14.95, z + 0.12], [19.8, 15.12, z + pitch - 0.12], solar);
  }
}

function buildBic(out, detail) {
  prism(out, 'plinth', ground, -1.22, 0.95, taupe);
  sidesAndBack(out, detail);
  portal(out, detail);
  roofDeck(out, detail);
  doors(out, detail);
}

const LAYERS = { over: ['brick', 'roof', 'concrete', 'metal', 'glass'] };
const level = (detail) => layered(outward((out) => buildBic(out, detail)), LAYERS);
export const buildSkyline = level(0);
export const buildDistrict = level(1);
export const buildStreet = level(2);
export const buildCloseup = level(2);
