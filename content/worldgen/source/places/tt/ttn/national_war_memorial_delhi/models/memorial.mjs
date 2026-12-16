/** Central Courts of the National War Memorial. +Z faces India Gate along the approach. */
import {
  loft,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.83, metallic: 0 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.76, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.62, metallic: 0.54 },
  lawn: { slot: 'foundation', localRef: 'palette:#fcfffc', roughness: 0.95, metallic: 0 },
  leaves: { slot: 'wall', localRef: 'palette:#fffcff', roughness: 0.94, metallic: 0 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.88, metallic: 0 },
  glow: { slot: 'trim', localRef: 'palette:#fffdfc', roughness: 0.74, metallic: 0 },
};

const TAU = Math.PI * 2;
const court = -3.1;
const clay = rgb('b87456');
const darkerClay = rgb('a8624b');
const plinth = rgb('b28770');
const path = rgb('c7b19a');
const joint = rgb('b4a08d');
const lawn = rgb('8a985f');
const plantedRoof = rgb('697749');
const bronze = rgb('806047');
const leaf = [rgb('68844b'), rgb('749151'), rgb('788f59')];
const bark = rgb('a38a6c');
const point = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];

/** Annular top, with an optional change of height from inner to outer edge. */
function band(out, slot, radii, heights, start, end, count, color) {
  const [inner, outer] = radii;
  const [low, high] = heights;
  for (let i = 0; i < count; i++) {
    const a = start + (i / count) * (end - start);
    const b = start + ((i + 1) / count) * (end - start);
    quad4(
      out,
      slot,
      point(inner, a, low),
      point(inner, b, low),
      point(outer, b, high),
      point(outer, a, high),
      color,
    );
  }
}

function curvedWall(out, slot, r, width, bottom, top, start, end, count, color) {
  const outer = r + width;
  band(out, slot, [r, outer], [top, top], start, end, count, color);
  for (let i = 0; i < count; i++) {
    const a = start + (i / count) * (end - start);
    const b = start + ((i + 1) / count) * (end - start);
    quad4(
      out,
      slot,
      point(r, a, bottom),
      point(r, b, bottom),
      point(r, b, top),
      point(r, a, top),
      color,
    );
    quad4(
      out,
      slot,
      point(outer, b, bottom),
      point(outer, a, bottom),
      point(outer, a, top),
      point(outer, b, top),
      color,
    );
  }
  if (end - start >= TAU - 0.00001) return;
  quad4(
    out,
    slot,
    point(outer, start, bottom),
    point(r, start, bottom),
    point(r, start, top),
    point(outer, start, top),
    color,
  );
  quad4(
    out,
    slot,
    point(r, end, bottom),
    point(outer, end, bottom),
    point(outer, end, top),
    point(r, end, top),
    color,
  );
}

function obelisk(out, segments, close) {
  profile(
    out,
    [
      [court - 0.17, 10.8, 10.8],
      [court + 0.18, 10.8, 10.8, 'stone', plinth],
    ],
    segments,
  );
  profile(
    out,
    [
      [court + 0.18, 9.7, 9.7],
      [court + 0.41, 9.7, 9.7, 'stone', clay],
    ],
    segments,
  );
  profile(
    out,
    [
      [court + 0.41, 8.65, 8.65],
      [court + 0.61, 8.65, 8.65, 'stone', plinth],
    ],
    segments,
  );
  const square = (y, w) => [
    [-w, y, w],
    [w, y, w],
    [w, y, -w],
    [-w, y, -w],
  ];
  loft(
    out,
    'stone',
    [
      square(court + 0.6, 1.44),
      square(court + 1.2, 1.44),
      square(court + 1.28, 1.16),
      square(court + 13.8, 0.79),
      square(court + 14.76, 0.7),
    ],
    clay,
  );
  loft(out, 'stone', [square(court + 14.76, 0.7), square(court + 15.5, 0.31)], plinth);
  box(out, 'bronze', [-0.63, court + 0.61, 2.55], [0.63, court + 1.05, 3.65], bronze);
  if (close) sphere(out, 'glow', [0, court + 1.25, 3.1], [0.24, 0.27, 0.19], rgb('f7b351'), 7, 4);
}

function galleries(out, arcSteps, detail) {
  const westOpening = 0.24;
  const from = Math.PI / 2 + westOpening;
  const width = (TAU - 2 * westOpening) / 6;
  for (let i = 0; i < 6; i++) {
    const a = from + i * width + 0.035;
    const b = from + (i + 1) * width - 0.035;
    // Gallery roof from OSM: memorial way 839844477 (r 31.7) to grass ring way 1024422181 (r 39.7).
    curvedWall(out, 'stone', 39.18, 0.52, court, -0.22, a, b, arcSteps, darkerClay);
    band(out, 'lawn', [31.7, 39.7], [-0.25, -0.19], a, b, arcSteps, plantedRoof);
    if (!detail) continue;
    const midpoint = (a + b) / 2;
    curvedWall(
      out,
      'bronze',
      39.08,
      0.1,
      court + 0.52,
      court + 2.18,
      midpoint - 0.16,
      midpoint + 0.16,
      3,
      bronze,
    );
    for (const angle of [a + 0.06, midpoint, b - 0.06]) {
      const [x, , z] = point(32.1, angle, 0);
      box(out, 'stone', [x - 0.22, court, z - 0.22], [x + 0.22, -0.23, z + 0.22], clay);
    }
  }
}

function sacrifice(out, steps, detail) {
  for (let sector = 0; sector < 8; sector++) {
    const a = (sector * TAU) / 8 + (sector === 2 ? 0.25 : 0.045);
    const b = ((sector + 1) * TAU) / 8 - (sector === 1 ? 0.25 : 0.045);
    for (const [r, bottom, top] of [
      [48.4, -2.08, -0.33],
      [58.5, -1.36, 0.29],
    ]) {
      curvedWall(out, 'granite', r, 0.87, bottom, top, a, b, steps, clay);
      if (!detail) continue;
      for (let j = 0; j < 4; j++) {
        const y = bottom + 0.21 + j * 0.29;
        const inner = r - 0.013;
        for (let k = 0; k < steps; k++) {
          const head = a + ((b - a) * k) / steps;
          const end = a + ((b - a) * (k + 1)) / steps;
          // Match the chord of each wall facet so plaques stay in front of the granite.
          const p = point(inner, head, y),
            q = point(inner, end, y);
          for (let tile = 0; tile < 3; tile++) {
            const at = (t, h) => [p[0] + (q[0] - p[0]) * t, h, p[2] + (q[2] - p[2]) * t];
            const lo = (tile + 0.025) / 3,
              hi = (tile + 0.975) / 3;
            quad4(
              out,
              'granite',
              at(lo, y),
              at(hi, y),
              at(hi, y + 0.22),
              at(lo, y + 0.22),
              j % 2 === 0 ? plinth : darkerClay,
            );
          }
        }
      }
    }
  }
}

function sentinelTrees(out, detail) {
  const count = detail === 'street' ? 56 : 36;
  for (let i = 0; i < count; i++) {
    const a = (TAU * i) / count;
    if (Math.abs(a - Math.PI / 2) < 0.14 || Math.abs(a - (3 * Math.PI) / 2) < 0.12) continue;
    const [x, , z] = point(96 - (i % 2) * 4, a, 0);
    box(out, 'wood', [x - 0.21, -0.08, z - 0.21], [x + 0.21, 3.1, z + 0.21], bark);
    sphere(
      out,
      'leaves',
      [x, 4.1, z],
      [2.65, 2.95, 2.5],
      leaf[i % leaf.length],
      detail === 'street' ? 8 : 6,
      4,
    );
  }
}

function westApproach(out) {
  const stations = [[86.55, 0.025, 8.3], [104, 0.02, 7.9], [126, -0.19, 5.9], [139.25, -0.32, 5.7]];
  for (let i = 1; i < stations.length; i++) {
    const [from, low, a] = stations[i - 1];
    const [to, high, b] = stations[i];
    quad4(out, 'paving', [-a, low, from], [-b, high, to], [b, high, to], [a, low, from], path);
  }
}

export function buildMemorial(out, detail = 'street') {
  const close = detail === 'street';
  const skyline = detail === 'skyline';
  const segments = skyline ? 15 : close ? 48 : 32;
  profile(
    out,
    [
      [court - 0.19, 19.5, 19.5],
      [court, 19.5, 19.5, 'paving', path],
    ],
    segments,
  );
  band(out, 'paving', [19.5, 31.7], [court, court], 0, TAU, segments, clay);
  band(out, 'paving', [31.7, 39.7], [court, -2.82], 0, TAU, segments, joint);
  band(out, 'paving', [39.7, 49.25], [-2.82, -2.03], 0, TAU, segments, path);
  band(out, 'paving', [49.25, 59.4], [-2.03, -1.30], 0, TAU, segments, joint);
  band(out, 'paving', [59.4, 69.5], [-1.30, -0.065], 0, TAU, segments, path);
  const quarter = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const direction = i * quarter;
    const gap = i === 1 ? 0.11 : 0.036;
    const nextGap = (i+1) % 4 === 1 ? 0.11 : 0.036;
    band(out, 'lawn', [69.5, 83.15], [-0.065, -0.04], direction+gap,
      direction+quarter-nextGap, Math.ceil(segments/4), lawn);
    band(out, 'paving', [69.5, 83.15], [-0.065, -0.04], direction-gap, direction+gap, 2, path);
  }
  // Promenade: OSM footway ring way 1024424765 (mean r 84.9) with a generic 3.5 m width.
  band(out, 'paving', [83.15, 86.65], [-0.04, -0.01], 0, TAU, segments, path);
  band(out, 'lawn', [86.65, 105], [-0.01, -0.04], 0, TAU, segments, lawn);
  westApproach(out);
  obelisk(out, segments, close);
  galleries(out, skyline ? 3 : close ? 9 : 5, close);
  sacrifice(out, skyline ? 2 : close ? 8 : 5, close);
  if (!skyline) sentinelTrees(out, detail);
}

export const buildSkyline = (out) => buildMemorial(out, 'skyline');
export const buildDistrict = (out) => buildMemorial(out, 'district');
