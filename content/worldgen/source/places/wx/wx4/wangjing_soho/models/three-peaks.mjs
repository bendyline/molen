/** Three ribboned tower envelopes around the Wangjing SOHO plaza. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.29, metallic: 0.17 },
  ribbon: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.14 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
};

const ref = 'palette:#ffffff';
const glaze = [0.2, 0.29, 0.34];
const aluminum = [0.87, 0.9, 0.9];
const roof = [0.66, 0.68, 0.68];
const concrete = [0.54, 0.55, 0.54];
const tint = (color, amount) => color.map((v) => v * amount);

// Plan vertices from ways 327007845–47, translated to the fixed east/south site frame.
// The upper rings fit the visible forms and retain the architect's three published heights.
const towers = [
  {
    outline: [
      [-9.42, -38.55], [-2.32, -39.04], [5.76, -36.62], [26.72, -22.7], [57.53, 1.94],
      [105.87, 34.71], [152.98, 61.53], [167.57, 70.72], [161.61, 75.86], [149.06, 79.42],
      [133.13, 82.21], [115.17, 82.8], [96.8, 80.07], [79.19, 73.17], [62.81, 65.61],
      [46.52, 55.07], [12.62, 31.54], [-4.71, 16.74], [-11.67, 4.14], [-16.41, -10.32],
      [-19.19, -26.22], [-15.45, -35.18],
    ].reverse(),
    crown: [63, 25],
    height: 118,
    floors: 25,
    footing: -3.5,
    curve: 1.42,
  },
  {
    outline: [
      [-80.75, -141.42], [-87.22, -79.02], [-94.98, -36.75], [-100.96, -3.76],
      [-99.26, 12.08], [-90.77, 16.54], [-79.93, 11.77], [-66.93, 1.03], [-55.68, -11.23],
      [-39.32, -43.77], [-35.29, -67.04], [-40.34, -97.09], [-46.49, -113.49],
      [-57.34, -134.96], [-72.76, -155.89], [-80.05, -154.22],
    ],
    crown: [-53, -54],
    height: 127,
    floors: 26,
    footing: -7,
    curve: 1.51,
  },
  {
    outline: [
      [-62.98, 28.86], [-55.42, 24.79], [-34.3, 24.5], [-9.12, 32.75], [17.62, 54.95],
      [27.54, 70.47], [30.74, 84.21], [33.78, 109.87], [30.48, 117.55], [24.08, 119.91],
      [13.08, 115.65], [-18.82, 78.91], [-50.19, 48.17], [-61.91, 34.51],
    ].reverse(),
    crown: [3, 66],
    height: 200,
    floors: 44,
    footing: -4,
    curve: 1.69,
  },
];

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function facadePoints(outline, segmentLength) {
  return outline.flatMap(([x, z], index) => {
    const [nextX, nextZ] = outline[(index + 1) % outline.length];
    const length = Math.hypot(nextX - x, nextZ - z);
    const segments = Math.max(1, Math.ceil(length / segmentLength));
    return Array.from({ length: segments }, (_, step) => [
      x + ((nextX - x) * step) / segments,
      z + ((nextZ - z) * step) / segments,
    ]);
  });
}

function towerPoint(tower, [x, z], h, rim = 0) {
  const [cx, cz] = tower.crown;
  const taper = Math.min(1, Math.sqrt(1 - Math.pow(h, tower.curve)) + rim);
  return [cx + (x - cx) * taper, h * tower.height, cz + (z - cz) * taper];
}

function shell(out, tower, tier) {
  const points = facadePoints(tower.outline, tier === 'master' ? 20 : Infinity);
  const floors = tier === 'master' ? tower.floors : tier === 'district' ? Math.ceil(tower.floors / 3) : 4;
  const bandWidth = 0.31 / floors;
  const plinth = 1.25 / tower.height;
  const cap = 1 - 1.35 / tower.height;
  const hAt = (level) => plinth + (level * (cap - plinth)) / floors;
  const ring = (point, h, rim) => towerPoint(tower, point, h, rim);
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    panel(out, 'base', [[a[0], tower.footing, a[1]], [b[0], tower.footing, b[1]], ring(b, plinth), ring(a, plinth)], concrete);
    for (let floor = 0; floor < floors; floor++) {
      const low = hAt(floor);
      const high = hAt(floor + 1);
      const strip = high - bandWidth;
      const color = tint(glaze, 0.94 + ((i * 17 + floor * 23) % 11) * 0.012);
      const louver = 0.009;
      const lowRim = floor === 0 ? 0 : louver;
      panel(out, 'glass', [ring(a, low, lowRim), ring(b, low, lowRim), ring(b, strip), ring(a, strip)], color);
      panel(
        out,
        'ribbon',
        [ring(a, strip), ring(b, strip), ring(b, high, louver), ring(a, high, louver)],
        aluminum,
      );
    }
    const peak = [tower.crown[0], tower.height, tower.crown[1]];
    const crown = [ring(a, cap, 0.009), ring(b, cap, 0.009), peak];
    out.addTriangle(
      'roof',
      ref,
      crown,
      normalFor(...crown),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      roof,
    );
  }
}

function complex(out, tier) {
  for (const tower of towers) shell(out, tower, tier);
}

export const buildMaster = (out) => complex(out, 'master');
export const buildDistrict = (out) => complex(out, 'district');
export const buildSkyline = (out) => complex(out, 'skyline');
