/**
 * Nyerere Bridge over the Kurasini creek: two tapering concrete pylons in the median, one plane
 * of white stay cables, twin three-lane carriageways and footways behind steel railings.
 * Y is metres above sea level. X runs along the bridge toward Kigamboni.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pier: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  tower: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  stay: { graph: 'metal_painted', slot: 'trim', metallic: 0.37, roughness: 0.59 },
  rail: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.61 },
  road: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.92 },
};
const stone = [0.56, 0.56, 0.52];
const pale = [0.72, 0.72, 0.68];
const towerLight = [0.69, 0.67, 0.62];
const towerShade = [0.6, 0.58, 0.54];
const cable = [0.93, 0.93, 0.91];
const steel = [0.63, 0.66, 0.68];
const lamp = [0.85, 0.87, 0.88];
const asphalt = [0.24, 0.24, 0.24];
const path = [0.6, 0.6, 0.57];
const paint = [0.9, 0.9, 0.86];

/** Half of the mapped bridge length and half of the published deck width. */
const half = 342.5;
const edge = 16;
/** Road level: the abutments meet the banks, and the crown keeps the steepest grade at 4.4%. */
export const height = (x) => 18.5 + 1.05 * (x / half) - 6.95 * (x / half) * (x / half);
const point = (x, y, z) => [x, y + height(x), z];
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

/** A strip of deck between stations a and b: top y0, thickness depth, from z0 to z1. */
function strip(out, slot, a, b, z0, z1, y, depth, color, { under = true, sides = true } = {}) {
  const [p, q, r, s] = [point(a, y, z0), point(b, y, z0), point(b, y, z1), point(a, y, z1)];
  const low = ([x, h, z]) => [x, h - depth, z];
  face(out, slot, [s, r, q, p], color);
  if (sides) {
    face(out, slot, [p, q, low(q), low(p)], color);
    face(out, slot, [r, s, low(s), low(r)], color);
  }
  if (under) face(out, slot, [low(p), low(q), low(r), low(s)], color);
}

function deck(out, tier) {
  const steps = line(-half, half, [10, 24, 48][tier]);
  for (let i = 0; i < steps.length - 1; i++) {
    const [a, b] = [steps[i], steps[i + 1]];
    // Thin wings on a box girder.
    strip(out, 'pier', a, b, -edge, edge, 0, 0.75, pale);
    strip(out, 'pier', a, b, -8.6, 8.6, -0.8, 2.1, stone);
    if (tier === 0) {
      strip(out, 'road', a, b, -13, 13, 0.12, 0.12, asphalt, { under: false, sides: false });
      continue;
    }
    for (const side of [-1, 1]) {
      const z = (lo, hi) => (side > 0 ? [lo, hi] : [-hi, -lo]);
      strip(out, 'road', a, b, ...z(1.5, 12.9), 0.06, 0.06, asphalt, { under: false, sides: false });
      strip(out, 'road', a, b, ...z(13.3, 15.5), 0.16, 0.16, path, { under: false });
      // Guard rail beside the traffic and the outer hand rail.
      strip(out, 'rail', a, b, ...z(12.95, 13.2), 0.95, tier === 2 ? 0.42 : 0.95, steel);
      strip(out, 'rail', a, b, ...z(15.65, 15.9), 1.25, tier === 2 ? 0.16 : 1.25, steel);
      strip(out, 'pier', a, b, ...z(1.0, 1.45), 0.85, 0.85, pale, { under: false });
      if (tier === 2) {
        strip(out, 'rail', a, b, ...z(15.7, 15.85), 0.75, 0.12, steel);
        if (i % 2 === 0)
          for (const lane of [5.3, 9.1])
            strip(out, 'road', a, a + (b - a) * 0.6, ...z(lane - 0.08, lane + 0.08), 0.1, 0.04, paint, {
              under: false,
              sides: false,
            });
      }
    }
  }
  if (tier === 2)
    for (let x = -336; x <= 336; x += 8)
      for (const z of [-15.77, 15.77]) {
        const y = height(x);
        box(out, 'rail', [x - 0.07, y - 0.1, z - 0.07], [x + 0.07, y + 1.1, z + 0.07], steel);
      }
  for (const x of [-307, -271, -235, -200, -160, 160, 200, 235, 271, 307]) {
    const top = height(x) - 2.85;
    box(out, 'pier', [x - 1.5, -7, -5.6], [x + 1.5, top - 0.9, 5.6], stone);
    if (tier) box(out, 'pier', [x - 1.9, top - 0.9, -8.2], [x + 1.9, top, 8.2], pale);
  }
  for (const side of [-1, 1]) {
    const x = side * (half - 1.6);
    box(out, 'pier', [x - 1.6, -7, -edge + 0.1], [x + 1.6, height(x) - 0.75, edge - 0.1], stone);
  }
  if (tier === 0) return;
  // Lamp posts on the footway edge.
  for (let x = -324; x <= 324; x += tier === 2 ? 36 : 72)
    for (const side of [-1, 1]) {
      const y = height(x);
      const z = side * 13.05;
      tube(out, 'rail', [x, y, z], [x, y + 11, z], tier === 2 ? 0.12 : 0.17, lamp, tier === 2 ? 5 : 3);
      box(out, 'rail', [x - 0.12, y + 10.85, Math.min(z, z - side * 2.6)], [x + 0.12, y + 11.08, Math.max(z, z - side * 2.6)], lamp);
    }
}

function pylon(out, x, tier) {
  const y = height(x);
  box(out, 'pier', [x - 8, -7, -11], [x + 8, 2.6, 11], stone);
  // The shaft narrows from the pile cap to the top, and the deck passes around it.
  const levels = [
    [2.6, 3.3, 4.6],
    [y - 2.9, 3.1, 3.3],
    [y, 2.9, 1.6],
    [y + 18, 2.4, 1.45],
    [y + 50, 1.6, 1.2],
  ];
  const hw = ([h, a, b]) => [
    [x - a, h, -b],
    [x + a, h, -b],
    [x + a, h, b],
    [x - a, h, b],
  ];
  for (let i = 0; i < levels.length - 1; i++) {
    const a = hw(levels[i]);
    const b = hw(levels[i + 1]);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      face(out, 'tower', [a[k], a[j], b[j], b[k]], j % 2 ? towerShade : towerLight);
    }
  }
  face(out, 'tower', hw(levels.at(-1)).reverse(), towerLight);
  if (tier) box(out, 'pier', [x - 4.2, y - 0.1, -1.95], [x + 4.2, y + 0.5, 1.95], pale);
  const count = [5, 9, 9][tier];
  for (const sign of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      const ax = x + sign * (14 + 78 * f);
      const at = y + 19 + 28 * f;
      const face0 = 2.4 - (0.8 * (at - y - 18)) / 32;
      const low = point(ax, 0.55, 0);
      tube(out, 'stay', low, [x + sign * (face0 - 0.1), at, 0], [0.4, 0.22, 0.15][tier], cable, [3, 3, 6][tier]);
      if (tier === 2) {
        const h = height(ax);
        box(out, 'rail', [ax - 0.4, h, -0.32], [ax + 0.4, h + 0.75, 0.32], steel);
      }
    }
  }
}

function build(out, tier) {
  deck(out, tier);
  pylon(out, -100, tier);
  pylon(out, 100, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -7, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -7, maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { grade: -7, maxTriangles: 16000 });
