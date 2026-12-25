/** The April 2011 broadcast-era Nagoya TV Tower in Hisaya-odori Park. */
import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { face } from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const plan = JSON.parse(readFileSync(new URL('../plan-controls.json', import.meta.url)));
const frame = JSON.parse(readFileSync(new URL('../map-frame.json', import.meta.url)));
const { section } = plan;
const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.25 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.38, metallic: 0.12 },
};
const colors = {
  steel: [0.65, 0.7, 0.72],
  pale: [0.87, 0.9, 0.89],
  darkSteel: [0.42, 0.47, 0.49],
  concrete: [0.71, 0.69, 0.64],
  shadedConcrete: [0.58, 0.57, 0.53],
  soffit: [0.5, 0.55, 0.56],
  shaft: [0.4, 0.45, 0.47],
  mesh: [0.62, 0.66, 0.67],
  roof: [0.55, 0.56, 0.55],
  glass: [0.21, 0.26, 0.27],
  deckGlass: [0.36, 0.49, 0.52],
  panel: [0.1, 0.12, 0.13],
  darkGlass: [0.16, 0.2, 0.21],
};
const cornerSigns = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const square = (y, half) => cornerSigns.map(([x, z]) => [half * x, y, half * z]);
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const wrap = (i, ring) => (i + 1) % ring.length;
const deckRing = (y, width, chamfer) => chamferedRectangle(0, y, 0, width, width, chamfer);
const ringRails = (out, ring, radius, color, level) => {
  for (let i = 0; i < ring.length; i++) {
    tube(out, 'steel', ring[i], ring[wrap(i, ring)], radius, color, level >= 2 ? 4 : 3);
  }
};

/** Leg centre-lines, read from open photos of 2011 and 2015: [height, half spacing, leg width]. */
const legProfile = [
  [0.71, 17.5, 0.82],
  [9.2, 15.65, 0.8],
  [18.3, 13.75, 0.78],
  [26.9, 11.6, 0.74],
  [35.6, 9.65, 0.7],
  [49.2, 7.4, 0.64],
  [61.6, 6.1, 0.6],
  [71.2, 5.4, 0.56],
  [80.5, 4.95, 0.54],
  [89.2, 4.7, 0.52],
];
const headProfile = [
  [93.2, 4.3, 0.46],
  [101, 3.9, 0.42],
  [108.7, 3.5, 0.38],
  [125, 2.75, 0.33],
  [144.9, 1.9, 0.28],
];
const halfAt = (profile, y) => {
  const i = Math.max(1, Math.min(profile.length - 1, profile.findIndex(([h]) => h >= y)));
  const [y0, h0] = profile[i - 1],
    [y1, h1] = profile[i];
  return h0 + ((h1 - h0) * (y - y0)) / (y1 - y0);
};
/** A point on side `side` of a square tower: t runs from -1 to 1 between its two legs. */
const onSide = (side, y, half, t = 0, reach = half) =>
  [
    [t * half, y, reach],
    [reach, y, -t * half],
    [-t * half, y, -reach],
    [-reach, y, t * half],
  ][side];

function legs(out, profile) {
  const rings = profile.map(([y, half]) => square(y, half));
  for (let j = 0; j < 4; j++) {
    loft(
      out,
      'steel',
      rings.map((ring, i) => {
        const [x, y, z] = ring[j];
        const half = profile[i][2] / 2;
        return cornerSigns.toReversed().map(([dx, dz]) => [x + dx * half, y, z + dz * half]);
      }),
      colors.steel,
    );
  }
}

/** Each bay has a girder at its foot and two braces falling from the legs to the girder's middle. */
function veeBays(out, profile, levels, level, width, { girderFrom = 0, struts = false } = {}) {
  for (let i = 1; i < levels.length; i++) {
    const [y0, y1] = [levels[i - 1], levels[i]];
    const [h0, h1] = [halfAt(profile, y0), halfAt(profile, y1)];
    for (let side = 0; side < 4; side++) {
      const foot = onSide(side, y0, h0);
      if (level > 0 && i > girderFrom)
        beam(out, 'steel', onSide(side, y0, h0, -1), onSide(side, y0, h0, 1), width, width, colors.steel);
      for (const sign of [-1, 1]) {
        const top = onSide(side, y1, h1, sign);
        if (level === 0) {
          tube(out, 'steel', top, foot, width * 0.55, colors.steel, 3);
          continue;
        }
        beam(out, 'steel', top, foot, width, width, colors.steel);
        if (!struts || level < 2) continue;
        const middle = blend(top, foot, 0.5);
        const ym = (y0 + y1) / 2;
        const leg = onSide(side, ym, halfAt(profile, ym), sign);
        tube(out, 'steel', leg, middle, width * 0.3, colors.darkSteel, 3);
        tube(out, 'steel', onSide(side, y0, h0, sign), middle, width * 0.34, colors.darkSteel, 3);
      }
    }
  }
}

function groundAndLegs(out, level) {
  for (const {
    xz: [x, z],
    sourceGroundY,
  } of plan.footings) {
    box(
      out,
      'concrete',
      [x - 1.37, sourceGroundY - 0.38, z - 1.37],
      [x + 1.37, 0.72, z + 1.37],
      colors.concrete,
    );
    if (level >= 2) {
      box(out, 'steel', [x - 0.56, 0.71, z - 0.56], [x + 0.56, 0.87, z + 0.56], colors.darkSteel);
    }
  }
  const archNodes = level === 0 ? 4 : level === 1 ? 8 : 16;
  for (const sign of [-1, 1]) {
    const points = Array.from({ length: archNodes + 1 }, (_, i) => {
      const t = i / archNodes;
      const x = 35 * (t - 0.5);
      return [x, 0.6 + 49.6 * t * (1 - t), sign * x];
    });
    beamPath(out, 'concrete', points, 1.38, 1.08, colors.shadedConcrete);
  }
  legs(out, level === 0 ? legProfile.filter((_, i) => [0, 3, 5, 9].includes(i)) : legProfile);
  const [bottom, crown] = [0.9, 17.6];
  const [h0, h1] = [halfAt(legProfile, bottom), halfAt(legProfile, crown)];
  for (let side = 0; side < 4; side++) {
    for (const sign of [-1, 1]) {
      const foot = onSide(side, bottom, h0, sign),
        apex = onSide(side, crown, h1, sign * 0.02);
      if (level === 0) {
        tube(out, 'steel', foot, apex, 0.36, colors.steel, 3);
        continue;
      }
      beam(out, 'steel', foot, apex, 0.62, 0.5, colors.steel);
      if (level < 2) continue;
      const middle = blend(foot, apex, 0.58);
      const high = onSide(side, 16.8, halfAt(legProfile, 16.8), sign);
      beam(out, 'steel', high, middle, 0.4, 0.34, colors.steel);
      const hold = onSide(side, middle[1], halfAt(legProfile, middle[1]), sign);
      beam(out, 'steel', hold, middle, 0.3, 0.3, colors.steel);
      const low = blend(foot, apex, 0.27);
      const lowLeg = onSide(side, low[1], halfAt(legProfile, low[1]), sign);
      tube(out, 'steel', lowLeg, low, 0.13, colors.darkSteel, 3);
      tube(out, 'steel', hold, low, 0.13, colors.darkSteel, 3);
    }
  }
  const levels = [19.3, 35.6, 49.2, 61.6, 71.2, 80.5, 89];
  veeBays(
    out,
    legProfile,
    level === 0 ? [26.7, 49.2, 71.2, 89] : levels,
    level,
    level === 0 ? 0.6 : 0.46,
    { girderFrom: 1, struts: true },
  );
}

function glazedFacets(out, ring, top, level, options) {
  const { spacing, rail, rows = [] } = options;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[wrap(i, ring)],
      at = top[i],
      bt = top[wrap(i, ring)];
    for (const [low, high, tint] of options.spans) {
      face(out, 'glass', [blend(a, at, low), blend(b, bt, low), blend(b, bt, high), blend(a, at, high)], tint);
    }
    if (level === 0) continue;
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const divisions = level === 1 ? Math.max(1, Math.round(length / 9)) : Math.max(2, Math.round(length / spacing));
    for (let j = 0; j < divisions; j++) {
      const t = j / divisions;
      const width = j === 0 ? rail * 1.6 : rail;
      beam(out, 'steel', blend(a, b, t), blend(at, bt, t), width, width, colors.pale);
    }
    if (level < 2) continue;
    for (const t of rows) {
      beam(out, 'steel', blend(a, at, t), blend(b, bt, t), rail * 0.8, rail * 0.8, colors.pale);
    }
  }
}

function lowerBuilding(out, level) {
  const ring = (y, width, chamfer = 2.5) => deckRing(y, width, chamfer);
  const { lowerFloor, lowerBlockRoof } = section;
  if (level === 0) {
    loft(out, 'glass', [ring(lowerFloor - 0.9, 23), ring(17.75, 24.5)], colors.darkGlass);
    loft(out, 'glass', [ring(17.75, 28.5), ring(18.9, 31.8), ring(26, 32.8)], colors.glass);
    loft(out, 'steel', [ring(26, 33.1), ring(lowerBlockRoof + 0.4, 33.1)], colors.pale);
    box(out, 'glass', [-8.2, 26.3, -8.2], [8.2, 30, 8.2], colors.glass);
    box(out, 'concrete', [-2.05, -0.42, -2.05], [2.05, 14.2, 2.05], colors.shadedConcrete);
    box(out, 'steel', [-1.9, 29.9, -1.9], [1.9, 89, 1.9], colors.shaft);
    return;
  }
  // The recessed lower storey hangs between the legs below the wide glazed box.
  loft(out, 'concrete', [ring(lowerFloor - 1.1, 20), ring(lowerFloor - 0.2, 24.6)], colors.shadedConcrete);
  loft(out, 'steel', [ring(lowerFloor - 0.2, 24.9), ring(lowerFloor + 0.1, 24.9)], colors.pale);
  glazedFacets(out, ring(lowerFloor + 0.1, 24.5), ring(17.75, 24.5), level, {
    spacing: 1.45,
    rail: 0.11,
    spans: [[0, 1, colors.darkGlass]],
    rows: [0.3],
  });
  loft(out, 'steel', [ring(17.7, 27.4), ring(18.75, 31.9)], colors.darkSteel);
  loft(out, 'steel', [ring(18.75, 32.1), ring(19, 32.1)], colors.pale);
  // Two storeys of dark glass with a darker band at the floor between them; the walls lean outward.
  glazedFacets(out, ring(19, 31.8), ring(lowerBlockRoof - 0.1, 32.8), level, {
    spacing: 1.36,
    rail: 0.13,
    spans: [
      [0, 0.13, colors.panel],
      [0.13, 0.47, colors.glass],
      [0.47, 0.64, colors.panel],
      [0.64, 1, colors.glass],
    ],
    rows: [0.13, 0.47, 0.64],
  });
  loft(out, 'steel', [ring(lowerBlockRoof - 0.1, 33.1), ring(lowerBlockRoof + 0.35, 33.1)], colors.pale);
  loft(out, 'concrete', [ring(lowerBlockRoof + 0.34, 32.4), ring(lowerBlockRoof + 0.4, 32.4)], colors.roof);
  // Lift hall on the roof, whose upper floor is the published 30 m level.
  loft(out, 'glass', [ring(lowerBlockRoof + 0.39, 16.4, 0.6), ring(29.7, 16.4, 0.6)], colors.glass);
  loft(out, 'steel', [ring(29.7, 17, 0.6), ring(30, 17, 0.6)], colors.pale);
  box(out, 'concrete', [-2.05, -0.42, -2.05], [2.05, lowerFloor - 0.9, 2.05], colors.shadedConcrete);
  box(out, 'glass', [-1.68, 0.1, 2.03], [1.68, 3.55, 2.13], colors.darkGlass);
  // Lift and stair shaft from the roof to the observation deck, behind close-set screens.
  const half = 1.9;
  const [low, high] = [29.9, 89];
  legs(out, [
    [low, half, 0.24],
    [high, half, 0.24],
  ]);
  box(out, 'steel', [-1.15, low, -1.15], [1.15, high, 1.15], colors.shaft);
  const rows = [0, 6, 20, 34][level];
  for (let i = 1; i < rows; i++) {
    const y = low + ((high - low) * i) / rows;
    for (let side = 0; side < 4; side++) {
      const size = i % 5 === 0 ? 0.32 : 0.16;
      beam(out, 'steel', onSide(side, y, half, -1), onSide(side, y, half, 1), size, size, colors.steel);
    }
  }
}

function observationDecks(out, level) {
  const { indoorDeck, outdoorBalcony } = section;
  const deck = (y, width) => deckRing(y, width, 3.5);
  if (level === 0) {
    loft(out, 'steel', [deck(indoorDeck - 1.3, 17.3), deck(indoorDeck - 0.1, 17.5)], colors.pale);
    loft(
      out,
      'glass',
      [deck(indoorDeck - 0.1, 17.3), deck(indoorDeck + 3.3, 17.95)],
      colors.deckGlass,
    );
    const mesh = [
      [indoorDeck + 3.3, 13.7],
      [97.6, 12.2],
      [outdoorBalcony, 9.7],
    ].map(([y, width]) => deckRing(y, width, width * 0.21));
    loft(out, 'steel', mesh, colors.mesh);
    return;
  }
  loft(out, 'steel', [deck(indoorDeck - 1.3, 16.9), deck(indoorDeck - 1.2, 17.3)], colors.soffit);
  loft(out, 'steel', [deck(indoorDeck - 1.2, 17.36), deck(indoorDeck - 0.1, 17.5)], colors.pale);
  glazedFacets(out, deck(indoorDeck - 0.1, 17.3), deck(indoorDeck + 3.1, 17.95), level, {
    spacing: 1.2,
    rail: 0.12,
    spans: [[0, 1, colors.deckGlass]],
    rows: [0.3, 0.85],
  });
  loft(out, 'steel', [deck(indoorDeck + 3.1, 18.3), deck(indoorDeck + 3.45, 18.3)], colors.pale);
  if (level >= 2) {
    // Girders run from the legs to the corners, with joists between them, under the flat deck.
    const y = indoorDeck - 1.36;
    const h = halfAt(legProfile, y);
    const edge = deck(y, 16.7);
    for (let side = 0; side < 4; side++) {
      beam(out, 'steel', onSide(side, y, 8.1, -1, h), onSide(side, y, 8.1, 1, h), 0.24, 0.34, colors.steel);
      for (const t of [-0.6, -0.2, 0.2, 0.6]) {
        beam(out, 'steel', onSide(side, y, h, t), onSide(side, y, h, t, 8.3), 0.16, 0.2, colors.steel);
      }
    }
    for (const [i, [sx, sz]] of [
      [0, [-1, -1]],
      [2, [-1, 1]],
      [4, [1, 1]],
      [6, [1, -1]],
    ]) {
      const corner = blend(edge[i], edge[i + 1], 0.5);
      beam(out, 'steel', [sx * h, y, sz * h], corner, 0.22, 0.32, colors.steel);
    }
  }
  // A mesh cage curves inward over the open balcony and ends at its published 100 m level.
  const cage = [
    [indoorDeck + 3.44, 13.7],
    [95.6, 13.3],
    [97.6, 12.2],
    [99.1, 10.9],
    [outdoorBalcony, 9.7],
  ].map(([y, width]) => deckRing(y, width, width * 0.21));
  loft(out, 'steel', [deckRing(indoorDeck + 3.44, 12.6, 2.6), deckRing(94.7, 12.6, 2.6)], colors.pale);
  if (level < 2) {
    loft(out, 'steel', [cage[0], cage[2], cage[4]], colors.mesh);
    return;
  }
  loft(out, 'steel', [deckRing(94.69, 9.9, 1), deckRing(99.4, 8.9, 1)], colors.shaft);
  for (const [j, ring] of cage.entries()) {
    if (j > 0) ringRails(out, ring, j === cage.length - 1 ? 0.09 : 0.055, colors.pale, level);
  }
  for (let i = 0; i < 8; i++) {
    const k = wrap(i, cage[0]);
    const length = Math.hypot(...cage[0][i].map((v, n) => cage[0][k][n] - v));
    const bars = Math.round(length / (level === 3 ? 0.62 : 1.15));
    for (let n = 0; n < bars; n++) {
      const t = n / bars;
      const line = cage.map((ring) => blend(ring[i], ring[k], t));
      for (let j = 1; j < line.length; j++) {
        beam(out, 'steel', line[j - 1], line[j], 0.09, 0.09, colors.pale);
      }
    }
  }
}

function antennaArrays(out, level) {
  legs(out, level === 0 ? [headProfile[0], headProfile[2], headProfile[4]] : headProfile);
  veeBays(
    out,
    headProfile,
    level === 0 ? [93.2, 108.7] : [93.2, 101, 108.7],
    level,
    0.32,
    { girderFrom: 1, struts: true },
  );
  const top = headProfile.at(-1)[0];
  // Close-set screens cover the upper lattice and step inward twice.
  const screens = [
    [108.9, 124.6, 3.72, 3.02],
    [125, 135.8, 2.72, 2.44],
    [136.1, top, 2.2, 2.08],
  ];
  for (const [y0, y1, h0, h1] of screens) {
    if (level < 2) {
      loft(out, 'steel', [square(y0, h0 - 0.5).toReversed(), square(y1, h1 - 0.5).toReversed()], colors.shaft);
    }
    if (level === 0) continue;
    const rows = Math.round((y1 - y0) / [0, 7.8, 1.7, 0.95][level]);
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i <= rows; i++) {
        const t = i / rows,
          y = y0 + (y1 - y0) * t,
          h = h0 + (h1 - h0) * t;
        const size = i === 0 || i === rows ? 0.2 : 0.13;
        beam(out, 'steel', onSide(side, y, h, -1), onSide(side, y, h, 1), size, size, colors.steel);
      }
      if (level < 2) continue;
      for (const t of [-1, -0.33, 0.33]) {
        beam(out, 'steel', onSide(side, y0, h0, t), onSide(side, y1, h1, t), 0.12, 0.12, colors.steel);
      }
    }
  }
  if (level >= 2) {
    // The antenna masts and cables inside the screens.
    box(out, 'steel', [-0.95, 109, -0.95], [0.95, top, 0.95], colors.shaft);
  }
  const mastTop = 163;
  if (level === 0) {
    tube(out, 'steel', [0, top - 0.5, 0], [0, mastTop, 0], 0.72, colors.steel, 3);
  } else {
    const mast = [
      [top - 0.5, 0.62, 0.2],
      [mastTop, 0.55, 0.18],
    ];
    legs(out, mast);
    box(out, 'steel', [-0.3, top - 0.5, -0.3], [0.3, mastTop, 0.3], colors.shaft);
    const rows = [0, 2, 11, 20][level];
    for (let i = 1; i <= rows; i++) {
      const y = top + ((mastTop - top) * i) / rows;
      const h = halfAt(mast, y);
      for (let side = 0; side < 4; side++) {
        beam(out, 'steel', onSide(side, y, h, -1), onSide(side, y, h, 1), 0.1, 0.1, colors.steel);
      }
    }
  }
  tube(out, 'steel', [0, mastTop - 0.3, 0], [0, section.tip, 0], level === 0 ? 0.26 : 0.19, colors.pale, 4);
  if (level >= 2) {
    for (let i = 0; i < 9; i++) {
      const y = 164.2 + i * 1.6;
      const arm = i % 2 === 0 ? [0.62, 0, 0] : [0, 0, 0.62];
      tube(out, 'steel', [-arm[0], y, -arm[2]], [arm[0], y, arm[2]], 0.045, colors.pale, 3);
    }
  }
  // Four tall broadcast panels of the last analogue years stand out from the lattice like fins.
  const [panelLow, panelHigh] = [122, 142.2];
  const [inner, outer] = [4.55, 6.35];
  for (let side = 0; side < 4; side++) {
    const at = (y, reach, t = 0) => onSide(side, y, 1, t, reach);
    if (level === 0) {
      beam(out, 'steel', at(panelLow, 5.45), at(panelHigh, 5.45), 0.9, 0.9, colors.pale);
      continue;
    }
    for (const reach of [inner, outer]) {
      beam(out, 'steel', at(panelLow, reach), at(panelHigh, reach), 0.26, 0.26, colors.pale);
    }
    const rows = [0, 3, 14, 28][level];
    for (let i = 0; i <= rows; i++) {
      const y = panelLow + ((panelHigh - panelLow) * i) / rows;
      beam(out, 'steel', at(y, inner - 0.12), at(y, outer + 0.12), 0.3, 0.2, colors.pale);
    }
    if (level >= 2) {
      const middle = (inner + outer) / 2;
      beam(out, 'steel', at(panelLow, middle), at(panelHigh, middle), 0.16, 0.16, colors.pale);
    }
    for (const y of level === 1 ? [132.8] : [123.6, 128.2, 132.8, 137.4, 141.2]) {
      const root = y < 125 ? 3 : y < 136 ? 2.5 : 2;
      tube(out, 'steel', at(y, root), at(y, inner), 0.09, colors.steel, 3);
    }
  }
  if (level === 0) return;
  // Service platforms with relay dishes at the corners of the legs.
  for (const [i, [sx, sz]] of cornerSigns.entries()) {
    for (const y of i % 2 === 0 ? [106.4, 100.6] : [106.4]) {
      const h = halfAt(headProfile, y) + 0.95;
      const [x, z] = [sx * h, sz * h];
      box(out, 'steel', [x - 1.25, y - 0.42, z - 1.25], [x + 1.25, y, z + 1.25], colors.darkSteel);
      if (level < 2) continue;
      const [cx, cz] = [x + sx * 0.35, z + sz * 0.35];
      tube(out, 'steel', [cx, y - 0.05, cz], [cx, y + 1.25, cz], 0.2, colors.pale, 5);
      tube(
        out,
        'steel',
        [cx - sx * 0.15, y + 1.55, cz - sz * 0.15],
        [cx + sx * 0.45, y + 1.65, cz + sz * 0.45],
        0.72,
        colors.pale,
        level === 3 ? 12 : 7,
      );
      for (const [ax, az, bx, bz] of [
        [-1, -1, 1, -1],
        [1, -1, 1, 1],
        [1, 1, -1, 1],
        [-1, 1, -1, -1],
      ]) {
        const r = 1.2;
        tube(
          out,
          'steel',
          [x + ax * r, y + 0.95, z + az * r],
          [x + bx * r, y + 0.95, z + bz * r],
          0.05,
          colors.pale,
          3,
        );
        tube(out, 'steel', [x + ax * r, y - 0.05, z + az * r], [x + ax * r, y + 0.95, z + az * r], 0.05, colors.pale, 3);
      }
    }
  }
}

function build(out, level) {
  groundAndLegs(out, level);
  lowerBuilding(out, level);
  observationDecks(out, level);
  antennaArrays(out, level);
}

export const towerSkyline = (out) => build(out, 0);
export const towerDistrict = (out) => build(out, 1);
export const towerStreet = (out) => build(out, 2);
export const towerCloseup = (out) => build(out, 3);
const recipe = 'nagoya-tv-tower-model.mjs';
const camera = [110, 74, 220],
  lookAt = [0, 86, 0];
const authoredLevels = Object.fromEntries(
  [
    ['district', 'towerDistrict', 0.75],
    ['street', 'towerStreet', 0.28],
    ['closeup', 'towerCloseup', 0.07],
  ].map(([level, entry, errorMeters]) => [level, { export: entry, errorMeters, surfaces }]),
);

export const towerModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  surfaces,
  build: towerCloseup,
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'Silver lattice broadcast tower with four splayed legs, suspended glazed floors and paired observation decks in central Nagoya.',
  camera,
  lookAt,
  buildingCutout: {
    outline: frame.geometry.polygons[0],
    minimumCoverage: 0.92,
    basis: 'Named OpenStreetMap Nagoya TV Tower outline, ODbL 1.0.',
  },
  mediumFiContext: {
    scale: 1.6,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: ['metal_painted', 'concrete_plain'],
  qaCameras: [
    { name: 'plaza-and-suspended-floors', position: [38, 8, 56], lookAt: [0, 19, 0] },
    { name: 'observation-deck-and-balcony', position: [32, 88, 44], lookAt: [0, 96, 0] },
    { name: 'lattice-mast-and-antenna-arrays', position: [35, 135, 60], lookAt: [0, 147, 0] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `whole-nagoya-tv-tower-${reviewLod}`,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'towerSkyline',
    errorMeters: 1.5,
    surfaces,
    authoredLevels,
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under the repository license. Footprint © OpenStreetMap contributors, ODbL 1.0. Two exact CC0 Qualla exterior photographs. Ground elevations from Geospatial Information Authority of Japan.',
};
