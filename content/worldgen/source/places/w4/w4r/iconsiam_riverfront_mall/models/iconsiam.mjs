/** Pleated riverfront glass below stepped dark terraces, white folded side walls and the gold-rimmed leaf roof. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.87, metallic: 0 },
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.6, metallic: 0.21 },
  gold: { slot: 'roof', graph: 'metal_bronze_cast', roughness: 0.64, metallic: 0.19 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.18 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.17 },
  rail: {
    slot: 'window',
    localRef: 'palette:#fefefe',
    roughness: 0.26,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.58],
    doubleSided: true,
  },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96, metallic: 0 },
};

const roof = ['a7a9a2', 'a1a59d', 'a8aaa0'].map(rgb);
const stone = rgb('a8a49b');
const cream = ['c2b9a9', 'b9b2a3', 'c4bdb0', 'bbb6aa'].map(rgb);
const white = ['dfdfda', 'd6d7d3', 'e3e3de', 'd9dad6'].map(rgb);
const dark = ['4b5c62', '55686e', '435459', '5d7176'].map(rgb);
const night = rgb('2f3a3e');
const goldTone = ['c6a24a', 'c09b43', 'caa751'].map(rgb);
const blue = ['536c73', '60797f', '6b848a', '5d747a', '718b90', '55727a'].map(rgb);
const metal = rgb('a99266');
const fin = rgb('9aa5a4');
const guard = rgb('8aa6ac');
const green = rgb('788965');
const doorGlass = rgb('3e595f');

// Trace of the mapped mall, with the recessed boundary kept beside the residential tower.
const building = [
  [-124.53, -75.87], [-98.2, -83.23], [56.54, -130.31], [65.07, -132.02],
  [98.2, -51.11], [96.33, -42.75], [17.92, -7.46], [31.63, 54.87], [45, 59.58],
  [57.98, 69.69], [67.04, 83.85], [70.93, 101.71], [52.22, 107.24],
  [43.4, 107.54], [34.01, 106.47], [22.97, 100.1], [15.12, 97.84],
  [-7.06, 100.82], [-28.16, 109.2], [-37.38, 107.5], [-44.04, 103.81],
  [-48.01, 107.57], [-45.9, 115.13], [-64.1, 118.79], [-75.08, 114.19],
  [-80.27, 107.54], [-83.29, 96.91], [-72.49, 91.78], [-77.29, 69.37],
  [-83.44, 59.37], [-92.04, 51.92],
].reverse();
const pleats = [
  { x: -83.44, z: 59.37, y: 24.2 },
  { x: -77.29, z: 69.37, y: 24.4 },
  { x: -72.49, z: 91.78, y: 25.2 },
  { x: -83.29, z: 96.91, y: 25.2 },
  { x: -75.08, z: 114.19, y: 24.6 },
  { x: -64.10, z: 118.79, y: 24.6 },
  { x: -45.90, z: 115.13, y: 24.5 },
  { x: -44.04, z: 103.81, y: 24.5 },
  { x: -28.16, z: 109.20, y: 25.2 },
  { x: -7.06, z: 100.82, y: 24.7 },
  { x: 15.12, z: 97.84, y: 24.2 },
  { x: 19.2, z: 100.2, y: 21.2 },
  { x: 34.01, z: 106.47, y: 20.6 },
  { x: 43.4, z: 107.54, y: 20.4 },
  { x: 70.93, z: 101.71, y: 19.2 },
  { x: 67.04, z: 83.85, y: 19.2 },
  { x: 57.98, z: 69.7, y: 19.4 },
  { x: 45, z: 59.58, y: 19.6 },
];
const entrances = new Set([1, 4, 7, 8, 11, 14]);
const detail = {
  skyline: { subdivisions: 1, stories: 2, stairs: 3, rear: 2 },
  district: { subdivisions: 5, stories: 3, stairs: 6, rear: 6 },
  street: { subdivisions: 15, stories: 3, stairs: 11, rear: 12 },
  closeup: { subdivisions: 27, stories: 3, stairs: 15, rear: 19 },
};
const tint = (colors, i) => colors[i % colors.length];
const mix = (a, b, f) => a + (b - a) * f;
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function cap(out, slot, ring, height, color) {
  const triangles = triangulate(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3).map((index) => ring[index]);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 1e-3) continue; // points on one line of the deck edge
    const ordered = area > 0 ? [a, c, b] : [a, b, c];
    const [p, q, r] = ordered.map(([x, z]) => [x, height, z]);
    tri(out, slot, p, q, r, color);
  }
}

function lowerGlass(out, options, fine) {
  for (let i = 0; i < pleats.length - 1; i++) {
    const a = pleats[i];
    const b = pleats[i + 1];
    const count = options.subdivisions;
    const point = (column, rise, lip = 0) => {
      const u = column / count;
      const ply = column % 2 === 1 && column < count ? 1 : 0;
      const x = mix(a.x, b.x, u);
      const y = mix(1.2, mix(a.y, b.y, u), rise);
      const z = mix(a.z, b.z, u) + (fine ? 0.55 : 0.8) * ply - 1.5 * rise + lip;
      return [x, y, z];
    };
    const sillA = point(0, 0);
    const sillB = point(count, 0);
    quad(out, 'ground', [sillA[0], 0, sillA[2]], [sillB[0], 0, sillB[2]], sillB, sillA, stone);
    quad(
      out,
      'ground',
      sillA,
      sillB,
      [sillB[0], 1.2, sillB[2] - 2],
      [sillA[0], 1.2, sillA[2] - 2],
      stone,
    );
    for (let j = 0; j < count; j++) {
      // Lower twenty metres carry the shop fronts. The upper four are the glass guard.
      for (let k = 0; k < options.stories; k++) {
        const lo = (k * 0.83) / options.stories;
        const hi = ((k + 1) * 0.83) / options.stories;
        quad(
          out,
          'glass',
          point(j, lo),
          point(j + 1, lo),
          point(j + 1, hi),
          point(j, hi),
          tint(blue, i + k + (j % 2)),
        );
      }
      quad(out, 'rail', point(j, 0.83), point(j + 1, 0.83), point(j + 1, 1), point(j, 1), guard);
      if (fine) {
        const low = point(j, 0, 0.08);
        const high = point(j, 1, 0.08);
        beam(out, 'trim', low, high, 0.08, 0.09, fin);
      }
    }
    if (entrances.has(i)) {
      const F = wallFace([a.x, a.z], [b.x, b.z]);
      const left = F.length / 2 - 4.3;
      const right = F.length / 2 + 4.3;
      const jamb = 0.56;
      const lintel = 7.35;
      fbox(out, 'bronze', F, left, left + jamb, 1.2, lintel, 0.15, 1.42, metal);
      fbox(out, 'bronze', F, right - jamb, right, 1.2, lintel, 0.15, 1.42, metal);
      fbox(out, 'bronze', F, left, right, lintel, 7.72, 0.15, 1.42, metal, {
        bottom: true,
      });
      quad(
        out,
        'glass',
        F.P(left + jamb, 1.2, 0.74),
        F.P(right - jamb, 1.2, 0.74),
        F.P(right - jamb, lintel, 0.74),
        F.P(left + jamb, lintel, 0.74),
        doorGlass,
      );
    }
  }
}

/** Deck edge at one height along the pleats `from`..`to`, following every fold of the glass. */
function deckEdge(options, fine, from, to, height) {
  const line = [];
  for (let i = from; i < to; i++) {
    const a = pleats[i];
    const b = pleats[i + 1];
    for (let column = 0; column < options.subdivisions; column++) {
      const u = column / options.subdivisions;
      const rise = Math.min(1, (height - 1.2) / (mix(a.y, b.y, u) - 1.2));
      line.push([
        mix(a.x, b.x, u),
        mix(a.z, b.z, u) + (fine ? 0.55 : 0.8) * (column % 2) - 1.5 * rise,
      ]);
    }
  }
  const last = pleats[to];
  line.push([last.x, last.z - 1.5 * Math.min(1, (height - 1.2) / (last.y - 1.2))]);
  return line;
}

const seam = 11;
const [southDeck, northDeck] = [20.2, 17.3];

/** The glass volume on the river: a floor behind the glass and planted roof terraces. */
function podium(out, options, fine) {
  extrude(out, 'ground', building, -2.35, 1.2, stone, { top: false });
  const south = deckEdge(options, fine, 0, seam, southDeck);
  const north = deckEdge(options, fine, seam, pleats.length - 1, northDeck);
  const wall = ([x, z], [X, Z], top, color) =>
    quad(out, 'glass', [x, 1.2, z], [X, 1.2, Z], [X, top, Z], [x, top, z], color);
  wall([-92.04, 51.92], south[0], southDeck, blue[0]);
  wall(north.at(-1), [31.63, 54.87], northDeck, blue[1]);
  wall([31.63, 54.87], [24.6, 23], northDeck, white[1]);
  // The step between the higher southern and the lower northern terrace.
  quad(
    out,
    'glass',
    [south.at(-1)[0], northDeck, south.at(-1)[1]],
    [16, northDeck, 40],
    [16, southDeck, 40],
    [south.at(-1)[0], southDeck, south.at(-1)[1]],
    blue[2],
  );
  cap(out, 'ground', [...south, [16, 40], [-88, 44], [-92.04, 51.92]], southDeck, cream[0]);
  cap(out, 'ground', [...north, [31.63, 54.87], [24.6, 23], [14, 34], [16, 40]], northDeck, cream[0]);
}

const roofHeight = 68;
const deckLevels = [20.1, 26.2, 32.3, 38.4, 44.5];
const canopyLevel = [50.6, 55.2];
const core = [
  [-92.04, 51.92], [-89.6, 47], [-84, 39], [-46, 35], [2, 27], [19, 22], [24.6, 23], [17.92, -7.46],
  [96.33, -42.75], [98.2, -51.11], [65.07, -132.02], [56.54, -130.31], [-98.2, -83.23],
  [-124.53, -75.87],
];
// Facets of the terraces from south to north: position and share of the setback.
const facets = [
  [-91, 50.6, 0], [-80, 52, 0.3], [-69, 55, 0.6], [-57, 54, 0.85], [-45, 56.5, 1], [-33, 56, 1],
  [-21, 57, 1], [-9, 53.5, 0.9], [2, 47, 0.75], [12, 38, 0.5], [21, 28, 0.2], [24, 23.6, 0],
];
const terraceLine = (step, jog, share = 1) =>
  facets.map(([x, z, part], i) => {
    const inner = i > 0 && i < facets.length - 1;
    return [x, z + part * step + (inner ? ((i + jog) % 2 ? 1.7 : -1.7) * share : 0)];
  });
const closeTo = (line) => [...line, [21, 21], [2, 26], [-46, 34], [-84, 38], [-90, 47]];

/** Dark mullions, floor lines and the glass guard of a faceted glass front. */
function glazingLines(out, line, y0, y1, spacing) {
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i], line[i + 1]);
    const count = Math.max(1, Math.round(F.length / spacing));
    const strip = (u, U, y, Y) =>
      quad(out, 'trim', F.P(u, y, 0.06), F.P(U, y, 0.06), F.P(U, Y, 0.06), F.P(u, Y, 0.06), night);
    for (let j = 0; j < count; j++) {
      const u = (F.length * j) / count;
      strip(u, u + 0.16, y0, y1);
    }
    strip(0, F.length, y1 - 1.45, y1 - 1.2);
  }
}

function terraces(out, options, fine) {
  const tier = options.subdivisions;
  for (let k = 0; k + 1 < deckLevels.length; k++) {
    const line = terraceLine([10, 7, 4, 1.4][k], k, tier === 1 ? 0 : 1);
    const guard = k === 3 ? 0 : 1.1;
    extrude(out, 'glass', closeTo(line), deckLevels[k], deckLevels[k + 1] + guard, dark[k % 4], {
      topSlot: 'roof',
      topColor: roof[k % 3],
    });
    if (fine) glazingLines(out, line, deckLevels[k], deckLevels[k + 1] + guard, 3);
  }
  // The open terrace on gold columns below the canopy that carries the roof garden.
  if (tier > 1) {
    for (const [x, z] of [[-76, 47], [-59, 51], [-42, 52], [-25, 53], [-9, 49], [6, 39]]) {
      beam(out, 'gold', [x, 44.4, z], [x, 50.7, z], 1.5, 1.5, goldTone[1]);
    }
  }
  const canopy = terraceLine(5, 1, 0.8);
  extrude(out, 'glass', closeTo(canopy), canopyLevel[0], canopyLevel[1], dark[1], {
    topSlot: 'roof',
    topColor: roof[1],
    bottom: true,
  });
  if (fine) glazingLines(out, canopy, canopyLevel[0], canopyLevel[1], 3);
  const south = [[-91, 50.4], [-80, 52.5], [-70, 48.4], [-59, 52.8], [-50, 45], [-45.5, 33.5]];
  const north = [[-1.5, 26.6], [1, 40], [11, 37], [17, 31.5], [24, 23.6]];
  const bay = (line, back, top, color) => {
    extrude(out, 'glass', [...line, ...back], canopyLevel[1], top, color, {
      topSlot: 'roof',
      topColor: roof[2],
    });
    if (fine) {
      glazingLines(out, line, canopyLevel[1], 61.6, 3);
      glazingLines(out, line, 61.6, top, 3);
    }
  };
  bay(south, [[-84, 38], [-90, 47]], roofHeight + 0.9, dark[3]);
  bay(north, [[21, 21]], roofHeight + 0.4, dark[0]);
}

/** White folded cladding in four tiers that step out toward the foot, with sloping gold bands. */
function cladWall(out, a, b, options, fine, { slits = true, fall = 1, reach = 1 } = {}) {
  const F = wallFace(a, b);
  const tiers = [[8.2, 25], [25, 40.5], [40.5, 55], [55, roofHeight + 1.3]];
  if (options.subdivisions === 1) {
    fbox(out, 'concrete', F, 0, F.length, 8.2, roofHeight + 1.3, -0.6, 0.8 * reach, white[0], {
      bottom: true,
    });
  }
  for (const [k, [y0, y1]] of tiers.entries()) {
    const depth = [2, 1.45, 0.9, 0.35][k] * reach;
    if (options.subdivisions > 1)
      fbox(out, 'concrete', F, 0, F.length, y0, y1, -0.6, depth, white[k], { bottom: true });
    const front = options.subdivisions > 1 ? depth : 0.8 * reach;
    const lane = (slot, high, low, height, offset, color) => {
      const [left, right] = fall > 0 ? [high, low] : [low, high];
      quad(
        out,
        slot,
        F.P(0.4, left, front + offset),
        F.P(F.length - 0.4, right, front + offset),
        F.P(F.length - 0.4, right + (fall > 0 ? 0.3 : height), front + offset),
        F.P(0.4, left + (fall > 0 ? height : 0.3), front + offset),
        color,
      );
    };
    const drop = Math.min(y1 - y0 - 5, F.length * 0.1);
    const high = y1 - 3.4;
    lane('gold', high, high - drop, 1.5, 0.06, goldTone[k % 3]);
    if (slits && k > 1) lane('glass', high + 1.5, high - drop + 0.3, 1.5, 0.06, night);
  }
}

/** Stepped gold fins that close the white side walls at the river corners. */
function cornerFin(out, corner, along, options) {
  const F = facade(corner, along);
  const steps = options.subdivisions > 1 ? 4 : 1;
  for (let k = 0; k < steps; k++) {
    const lo = 20 + ((roofHeight - 18) * k) / steps;
    const hi = 20 + ((roofHeight - 18) * (k + 1)) / steps;
    fbox(out, 'gold', F, -2.6, 0.5, lo, hi, -1.2, 3.1 - 0.7 * k, goldTone[k % 3], { bottom: true });
  }
}

function mainBlock(out, options, fine) {
  extrude(out, 'glass', core, 1.2, roofHeight, dark[2], { topSlot: 'roof', topColor: roof[0] });
  cladWall(out, [-124.53, -75.87], [-92.04, 51.92], options, fine);
  cladWall(out, [56.54, -130.31], [-98.2, -83.23], options, fine, { fall: -1 });
  cladWall(out, [98.2, -51.11], [65.07, -132.02], options, fine, { slits: false });
  cladWall(out, [17.92, -7.46], [96.33, -42.75], options, fine, { slits: false, reach: 0.5 });
  cladWall(out, [24.6, 23], [17.92, -7.46], options, fine, { slits: false, reach: 0.3 });
  cornerFin(out, [-92.04, 51.92], [0.246, 0.969], options);
  cornerFin(out, [24.6, 23], [-0.214, -0.977], options);
  if (options.subdivisions > 1) entranceProw(out, options, fine);
  // Plant screens of the flat roof: a generic low block inside the edge.
  extrude(out, 'concrete', [[-88, -70], [-12, -92], [40, -104], [56, -72], [34, -48], [-76, -30]],
    roofHeight, roofHeight + 3.2, roof[2], { topSlot: 'roof', topColor: roof[1] });
}

/** The folded glass prow over the street entrance at the southwest corner. */
function entranceProw(out, options, fine) {
  const F = wallFace([-98.2, -83.23], [-124.53, -75.87]);
  const [left, right, middle] = [3, F.length - 2.2, F.length * 0.53];
  const [y0, y1] = [6.5, 65.5];
  const at = (u, y) => F.P(u, y, u === middle ? 7.4 : 2.3);
  const base = (u, y) => F.P(u, y, 0);
  const rows = fine ? 12 : 4;
  for (const [u, U] of [[left, middle], [middle, right]]) {
    for (let i = 0; i < rows; i++) {
      const lo = mix(y0, y1, i / rows);
      const hi = mix(y0, y1, (i + 1) / rows);
      quad(out, 'glass', at(u, lo), at(U, lo), at(U, hi), at(u, hi), blue[(i + (u === left ? 0 : 2)) % 6]);
      if (!fine) continue;
      const lift = (p) => [p[0] + F.normal[0] * 0.09, p[1], p[2] + F.normal[1] * 0.09];
      beam(out, 'gold', lift(at(u, lo)), lift(at(U, hi)), 0.24, 0.2, goldTone[0]);
      beam(out, 'gold', lift(at(u, lo)), lift(at(U, lo)), 0.2, 0.2, goldTone[1]);
    }
  }
  for (const [y, color] of [[y1, roof[1]], [y0, stone]]) {
    const cover = [base(left, y), base(right, y), at(right, y), at(middle, y), at(left, y)];
    for (let i = 1; i + 1 < cover.length; i++) tri(out, 'roof', cover[0], cover[i], cover[i + 1], color);
  }
  for (const u of [left, right]) {
    quad(out, 'gold', base(u, y0), at(u, y0), at(u, y1), base(u, y1), goldTone[1]);
    for (let k = 0; k < 4; k++) {
      const [lo, hi] = [mix(8.2, y1, k / 4), mix(8.2, y1, (k + 1) / 4)];
      const reach = 5.4 - 0.75 * k;
      const wide = 2.4 - 0.3 * k;
      const start = u === left ? u - wide : u;
      fbox(out, 'gold', F, start, start + wide, lo, hi, 0, reach, goldTone[k % 3], { bottom: true });
    }
  }
  // The bronze pyramid that stands in the fold over the doors.
  const peak = F.P(middle, 25, 7.8);
  const foot = [F.P(left + 2.4, 1.1, 5.5), F.P(middle, 1.1, 11.5), F.P(right - 2.4, 1.1, 5.5)];
  tri(out, 'bronze', foot[0], foot[1], peak, metal);
  tri(out, 'bronze', foot[1], foot[2], peak, metal);
  tri(out, 'bronze', foot[2], foot[0], peak, metal);
}

/** The gold-rimmed leaf: a pointed vault whose tip leans out over a triangular window. */
function leafRoof(out, options, fine) {
  const turn = [Math.sin(0.42), Math.cos(0.42)];
  const tip = [-24, 44.5];
  const at = (back, side, y) => [
    tip[0] - turn[0] * back + turn[1] * side,
    y,
    tip[1] - turn[1] * back - turn[0] * side,
  ];
  const n = { 1: 4, 5: 8, 15: 14, 27: 20 }[options.subdivisions];
  // Stations behind the tip: setback, half width, ridge and eave height, sweep of the sides.
  const stations = [
    [0, 26, 86.5, 66.5, 15], [15, 28, 84, 67.5, 13], [32, 25.5, 79.6, 67.6, 9],
    [49, 18, 74.6, 67.7, 4], [62, 8, 69.6, 67.8, 0],
  ];
  const arch = (t) => 1 - Math.abs(t) ** 1.45;
  const point = ([back, half, ridge, eave, sweep], t, drop = 0) =>
    at(back + sweep * Math.abs(t) ** 1.25, half * t, eave + (ridge - eave) * arch(t) - drop);
  const sides = Array.from({ length: n + 1 }, (_, i) => (2 * i) / n - 1);
  const thick = 1.9;
  for (let j = 0; j + 1 < stations.length; j++) {
    for (let i = 0; i < n; i++) {
      const [a, b] = [sides[i], sides[i + 1]];
      quad(out, 'gold', point(stations[j], a), point(stations[j], b), point(stations[j + 1], b),
        point(stations[j + 1], a), goldTone[(i + j) % 2]);
      quad(out, 'gold', point(stations[j], b, thick), point(stations[j], a, thick),
        point(stations[j + 1], a, thick), point(stations[j + 1], b, thick), goldTone[1]);
    }
    for (const t of [-1, 1]) {
      quad(out, 'gold', point(stations[j], t, thick), point(stations[j + 1], t, thick),
        point(stations[j + 1], t), point(stations[j], t), goldTone[2]);
      const [near, far] = [stations[j], stations[j + 1]].map(([back, half, ...rest]) => [back, half * 0.96, ...rest]);
      const drop = ([x, , z]) => [x, 55, z];
      const [high, low] = [point(near, t, thick - 0.1), point(far, t, thick - 0.1)];
      quad(out, 'concrete', drop(high), drop(low), low, high, white[j % 4]);
    }
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = [sides[i], sides[i + 1]];
    const last = stations.at(-1);
    quad(out, 'gold', point(stations[0], a, thick), point(stations[0], b, thick), point(stations[0], b),
      point(stations[0], a), goldTone[2]);
    quad(out, 'gold', point(last, b, thick), point(last, a, thick), point(last, a), point(last, b), goldTone[1]);
    // White ribbed skirt behind the rim, splayed from the window to the feet of the leaf.
    const wall = [7.5, 26.6, 84.6, 67, 14.2];
    const foot = (t) => {
      const p = point(wall, t);
      return [p[0], 55, p[2]];
    };
    quad(out, 'concrete', foot(a), foot(b), point(wall, b, 1), point(wall, a, 1), white[i % 2 ? 1 : 2]);
  }
  // Triangular window with a white frame, standing a little out of the skirt.
  const corner = (side, y, d = 0) => at(6.2 - d, side, y);
  const [w, bottom, top] = [9.6, 57.4, 79.4];
  const frame = [[-w - 2.4, 55.1], [w + 2.4, 55.1], [0, top + 3.4]];
  const inner = [[-w, bottom], [w, bottom], [0, top]];
  for (let i = 0; i < 3; i++) {
    const k = (i + 1) % 3;
    quad(out, 'concrete', corner(...frame[i], 0.6), corner(...frame[k], 0.6), corner(...inner[k], 0.6),
      corner(...inner[i], 0.6), white[0]);
    quad(out, 'concrete', corner(...frame[i], -9), corner(...frame[k], -9), corner(...frame[k], 0.6),
      corner(...frame[i], 0.6), white[3]);
    quad(out, 'concrete', corner(...inner[k], -0.4), corner(...inner[i], -0.4), corner(...inner[i], 0.6),
      corner(...inner[k], 0.6), white[1]);
  }
  tri(out, 'glass', ...inner.map((p) => corner(...p, 0)), night);
}

function publicDeck(out, options, fine) {
  // The ground-level river park stays clear in front of the structural glass.
  const promenade = [
    [-75, 103], [-52, 110], [-21, 108], [24, 105], [65, 108], [63, 127],
    [39, 127], [34, 123], [13, 123], [7, 127.5], [-70, 128],
  ];
  extrude(out, 'ground', promenade, -0.3, 0.38, stone, { top: false });
  cap(out, 'ground', promenade, 0.38, stone);
  abox(out, 'ground', [-55, 0.38, 95], [43, 1.2, 115], cream[1]);
  const n = options.stairs;
  for (let i = 0; i < n; i++) {
    const front = 121 - (i * 9.6) / n;
    abox(
      out,
      'ground',
      [-46, 0.38, front - 9.6 / n],
      [37, 0.38 + (0.82 * (i + 1)) / n, front],
      stone,
    );
  }
  for (const bed of [
    [[-74, 90], [-60, 88], [-58, 104], [-66, 108], [-72, 103]],
    [[-8, 72], [12, 66], [14, 84], [-4, 92]],
  ])
    extrude(out, 'lawn', bed, southDeck - 0.1, southDeck + 0.6, green);
  extrude(out, 'lawn', [[30, 66], [46, 68], [58, 84], [48, 92], [32, 84]], northDeck - 0.1, northDeck + 0.6, green);
  // The unbranded upper pavilion is visible above the lower glazed façade.
  abox(out, 'glass', [-40.4, southDeck - 0.1, 78.8], [-6.4, 29.4, 94.5], blue[3]);
  abox(out, 'bronze', [-42.5, 29.4, 76.9], [-1.5, 30.2, 96.4], metal);
  if (fine) {
    for (let x = -40.25; x < -6.6; x += 2.4) {
      beam(out, 'trim', [x, southDeck, 94.58], [x, 29.45, 94.58], 0.072, 0.085, fin);
    }
  }
}

function build(out, tier) {
  const options = detail[tier];
  const fine = tier === 'street' || tier === 'closeup';
  podium(out, options, fine);
  lowerGlass(out, options, fine);
  mainBlock(out, options, fine);
  terraces(out, options, fine);
  leafRoof(out, options, fine);
  publicDeck(out, options, fine);
}

export const buildSkyline = layered(outward((out) => build(out, 'skyline'), { open: ['rail'], maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 'district'), { open: ['rail'] }));
// At the two closer runtime levels, use one concrete_plain draw for both the
// podium and flat roofs. The shared repeat and each face's vertex tint stay intact.
function combineConcrete(buildLevel) {
  return (out) => {
    const emit = (method) => (component, ...args) =>
      out[method](component === 'roof' ? 'ground' : component, ...args);
    buildLevel({
      addQuad: emit('addQuad'),
      addTriangle: emit('addTriangle'),
      addConvexPolygon: emit('addConvexPolygon'),
    });
  };
}

export const buildMaster = layered(outward((out) => build(out, 'closeup'), { open: ['rail'] }));
export const buildStreet = combineConcrete(
  layered(outward((out) => build(out, 'street'), { open: ['rail'] })),
);
export const buildCloseup = combineConcrete(buildMaster);
