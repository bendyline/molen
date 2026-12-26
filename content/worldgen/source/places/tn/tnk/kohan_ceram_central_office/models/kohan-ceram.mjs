/**
 * Kohan Ceram's head office: a six-storey corner block in terracotta. The two street fronts are
 * brick screens with round glazed holes, and planted recesses step along them from floor to floor.
 *
 * Height, floors, areas, the 60 cm between the screen and the windows and the planted recesses are
 * published in text. Everything else follows from plain rules (reference-rights/open-review.md):
 * equal storeys and bays, one planted bay a floor on each front, the stair head on the north end.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'clay_fired', roughness: 0.86, metallic: 0 },
  masonry: { slot: 'wall', graph: 'brick_stack', roughness: 0.89, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.22 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.22 },
  leaf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95, metallic: 0 },
};

const clay = ['a86d50', 'a5694d', 'a97050', 'aa6c50', 'a4694e', 'ac7150'].map(rgb);
/** The screen from afar: the brick and its glazed holes run together. */
const screenBlend = rgb('8d6350');
const deepClay = rgb('785543');
const sidewalk = rgb('a79c8c');
const roofColor = rgb('a18b72');
const frame = rgb('585653');
const gateColor = rgb('6b6159');
const glass = ['455658', '4e5f5d', '687978', '546263', '6a7168'].map(rgb);
const green = ['6c7852', '626e47', '75885a', '566347'].map(rgb);

/** 887.34 m² above ground on six storeys is 147.9 m² a floor; the sides stand as 3 to 2. */
const halfX = 7.45;
const halfZ = 4.965;
const storeys = 6;
const storey = 3.5;
const roofLevel = storeys * storey;
const parapetTop = roofLevel + 0.9;
const height = 24.76;
const plinth = 0.16;
/** The screened part of a bay, from the bay line and from the floor. */
const pier = 0.3;
const sill = 0.55;
const head = 3.0;
const recessDepth = 1.2;

const ring = [
  [-halfX, halfZ],
  [halfX, halfZ],
  [halfX, -halfZ],
  [-halfX, -halfZ],
];
/** `green` names the planted bay of each floor above the ground, in steps that never meet at the corner. */
const fronts = [
  {
    face: wallFace(ring[0], ring[1]),
    bays: 4,
    ground: ['screen', 'screen', 'screen', 'screen'],
    green: [1, 3, 0, 2, 1],
  },
  {
    face: wallFace(ring[1], ring[2]),
    bays: 3,
    ground: ['entry', 'screen', 'gate'],
    green: [0, 2, 1, 0, 2],
  },
];

const detail = [
  { across: 0, up: 0, sides: 0, panes: 1, clumps: 1 },
  { across: 3, up: 3, sides: 4, panes: 1, clumps: 2 },
  { across: 5, up: 5, sides: 8, panes: 3, clumps: 5 },
  { across: 7, up: 7, sides: 8, panes: 3, clumps: 5, deep: true },
];

function plane(out, slot, F, a, b, y0, y1, d, tint) {
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), tint);
}

/** One module of the screen: a brick face round a hole of `sides` sides. */
function module(out, F, a, b, y0, y1, tint, { sides, deep }) {
  const cu = (a + b) / 2;
  const cy = (y0 + y1) / 2;
  const edge = [
    [b, cy],
    [b, y1],
    [cu, y1],
    [a, y1],
    [a, cy],
    [a, y0],
    [cu, y0],
    [b, y0],
  ];
  const radius = 0.33 * Math.min(b - a, y1 - y0);
  const turn = sides === 4 ? Math.PI / 4 : 0;
  const at = (i) => {
    const angle = turn + (i * 2 * Math.PI) / sides;
    return [cu + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  };
  for (let i = 0; i < sides; i++) {
    const from = sides === 4 ? i * 2 + 1 : i;
    const to = (from + 8 / sides) % 8;
    const p = at(i);
    const q = at(i + 1);
    quad4(out, 'brick', F.P(...edge[from], 0), F.P(...edge[to], 0), F.P(...q, 0), F.P(...p, 0), tint);
    if (deep) quad4(out, 'brick', F.P(...p, 0), F.P(...q, 0), F.P(...q, -0.1), F.P(...p, -0.1), deepClay);
  }
}

function screen(out, F, a, b, y0, y1, options, seed) {
  if (!options.across) {
    plane(out, 'brick', F, a, b, y0, y1, 0, screenBlend);
    return;
  }
  const du = (b - a) / options.across;
  const dy = (y1 - y0) / options.up;
  for (let i = 0; i < options.across; i++)
    for (let j = 0; j < options.up; j++)
      module(
        out,
        F,
        a + i * du,
        a + (i + 1) * du,
        y0 + j * dy,
        y0 + (j + 1) * dy,
        clay[(i * 2 + j * 5 + seed) % clay.length],
        options,
      );
  plane(out, 'glass', F, a, b, y0, y1, -0.1, glass[seed % glass.length]);
}

/** The sides, soffit and floor of a hole in the wall, with panes or a leaf of metal at its back. */
function recess(out, F, a, b, y0, y1, depth, slot, options) {
  const at = (u, y, d = 0) => F.P(u, y, d);
  const back = -depth;
  quad4(out, 'masonry', at(a, y0), at(a, y0, back), at(a, y1, back), at(a, y1), deepClay);
  quad4(out, 'masonry', at(b, y0, back), at(b, y0), at(b, y1), at(b, y1, back), clay[0]);
  quad4(out, 'masonry', at(a, y1), at(a, y1, back), at(b, y1, back), at(b, y1), deepClay);
  quad4(out, 'masonry', at(a, y0), at(b, y0), at(b, y0, back), at(a, y0, back), clay[3]);
  if (slot === 'metal') {
    plane(out, 'metal', F, a, b, y0, y1, back, gateColor);
    return;
  }
  const width = (b - a) / options.panes;
  for (let i = 0; i < options.panes; i++) {
    plane(out, 'glass', F, a + i * width, a + (i + 1) * width, y0, y1, back, glass[(i + 2) % glass.length]);
    if (i) plane(out, 'metal', F, a + i * width - 0.03, a + i * width + 0.03, y0, y1, back + 0.04, frame);
  }
}

function planting(out, F, a, b, y, { clumps }) {
  fbox(out, 'masonry', F, a + 0.12, b - 0.12, y, y + 0.42, -0.62, -0.12, deepClay);
  const width = (b - a - 0.4) / clumps;
  for (let i = 0; i < clumps; i++) {
    const u = a + 0.2 + i * width;
    const top = y + 0.85 + ((i * 3) % 5) * 0.13;
    fbox(out, 'leaf', F, u, u + width * 0.9, y + 0.42, top, -0.54, -0.2, green[i % green.length]);
  }
}

function front(out, { face: F, bays, ground, green: planted }, options, side) {
  const width = F.length / bays;
  const wall = clay[side];
  for (let floor = 0; floor < storeys; floor++) {
    const y = floor * storey;
    const kinds = floor ? null : ground;
    // The brick between two rows of openings, whole along the front above the ground floor.
    if (floor) plane(out, 'brick', F, 0, F.length, y - storey + head, y + sill, 0, wall);
    for (let bay = 0; bay < bays; bay++) {
      const a = bay * width + pier;
      const b = (bay + 1) * width - pier;
      const kind = kinds ? kinds[bay] : planted[floor - 1] === bay ? 'green' : 'screen';
      const low = kind === 'entry' || kind === 'gate' ? plinth : y + sill;
      const high = y + head;
      plane(out, 'brick', F, a - pier, a, floor ? y + sill : plinth, high, 0, wall);
      plane(out, 'brick', F, b, b + pier, floor ? y + sill : plinth, high, 0, wall);
      if (!floor && low > plinth) plane(out, 'brick', F, a, b, plinth, low, 0, wall);
      if (kind === 'screen') screen(out, F, a, b, low, high, options, floor * 2 + bay + side);
      else recess(out, F, a, b, low, high, kind === 'gate' ? 0.35 : recessDepth, kind === 'gate' ? 'metal' : 'glass', options);
      if (kind === 'green') planting(out, F, a, b, low, options);
      if (kind === 'entry') fbox(out, 'concrete', F, a, b, -0.4, 0.06, 0.02, 0.5, sidewalk);
    }
  }
  plane(out, 'brick', F, 0, F.length, roofLevel - storey + head, parapetTop, 0, wall);
}

/** The sides away from the streets: plain brick, with one window a floor on the yard side. */
function rear(out, F, windows, options) {
  plane(out, 'masonry', F, 0, F.length, plinth, parapetTop, 0, clay[2]);
  if (!windows) return;
  for (let floor = 1; floor < storeys; floor++) {
    const y = floor * storey + 0.95;
    const middle = F.length / 2;
    plane(out, 'glass', F, middle - 1.8, middle + 1.8, y, y + 1.4, 0.04, glass[floor % glass.length]);
    if (options.panes > 1) plane(out, 'metal', F, middle - 0.03, middle + 0.03, y, y + 1.4, 0.08, frame);
  }
}

function roof(out) {
  const t = 0.3;
  const y = roofLevel;
  quad4(out, 'concrete', [-halfX + t, y, halfZ - t], [halfX - t, y, halfZ - t], [halfX - t, y, -halfZ + t], [-halfX + t, y, -halfZ + t], roofColor);
  const inner = [
    [-halfX + t, halfZ - t],
    [halfX - t, halfZ - t],
    [halfX - t, -halfZ + t],
    [-halfX + t, -halfZ + t],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const at = ([x, z], level) => [x, level, z];
    quad4(out, 'masonry', at(ring[i], parapetTop), at(ring[j], parapetTop), at(inner[j], parapetTop), at(inner[i], parapetTop), clay[3]);
    quad4(out, 'masonry', at(inner[j], y), at(inner[i], y), at(inner[i], parapetTop), at(inner[j], parapetTop), deepClay);
  }
  // Stair and lift head on the north end, midway between the street and the yard.
  abox(out, 'masonry', [-halfX + 0.6, y - 0.1, -2.4], [-halfX + 5.4, height - 0.2, 2.4], clay[1]);
  abox(out, 'concrete', [-halfX + 0.5, height - 0.2, -2.5], [-halfX + 5.5, height, 2.5], roofColor);
  // Cooling units, generic.
  for (const x of [0.6, 3.2]) abox(out, 'metal', [x, y - 0.1, -3.4], [x + 1.6, y + 1.1, -2.2], gateColor);
}

function build(out, level) {
  const options = detail[level];
  abox(out, 'concrete', [-halfX - 0.06, -1.18, -halfZ - 0.06], [halfX + 0.06, plinth, halfZ + 0.06], sidewalk);
  fronts.forEach((plan, side) => {
    front(out, plan, options, side);
  });
  rear(out, wallFace(ring[2], ring[3]), true, options);
  rear(out, wallFace(ring[3], ring[0]), false, options);
  roof(out);
}

const over = { over: ['masonry', 'brick', 'concrete', 'glass', 'metal'], grade: 0 };
const drawn = (level) => layered(outward((out) => build(out, level)), over);

export const buildSkyline = drawn(0);
export const buildDistrict = drawn(1);
export const buildStreet = drawn(2);
export const buildCloseup = drawn(3);
