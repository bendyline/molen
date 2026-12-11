/** Worli's cylindrical memorial tower with projecting jaali panels and a garden podium. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  podium: { slot: 'wall', graph: 'concrete_panel', roughness: 0.84, metallic: 0 },
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.57, metallic: 0.04 },
  fins: { slot: 'trim', graph: 'stone_marble', roughness: 0.61, metallic: 0.03 },
  glass: {
    slot: 'window',
    localRef: 'palette:#91aaa9',
    name: 'shadowed memorial windows',
    roughness: 0.29,
    metallic: 0.12,
  },
  garden: {
    slot: 'roof',
    localRef: 'palette:#627b3e',
    name: 'garden roof',
    roughness: 0.97,
    metallic: 0,
  },
  stair: { slot: 'trim', graph: 'concrete_panel', roughness: 0.89, metallic: 0 },
};

const limestone = [0.77, 0.75, 0.69];
const ivory = [0.84, 0.83, 0.77];
const overcastWhite = [0.69, 0.69, 0.64];
const garden = [0.25, 0.4, 0.16];
const shade = [0.48, 0.47, 0.42];
const glass = [0.21, 0.29, 0.28];
const redStone = [0.49, 0.23, 0.15];
const radius = 18.6;
const drumScale = 13.8 / radius;
export const heightMeters = 77.4;
export const footingY = -4.85;
const riseFromPodium = (y) => y <= 12.37 ? y : 12.37 + ((y - 12.37) * (heightMeters - 12.37)) / (58.75 - 12.37);

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function cylinder(out, slot, profile, sides, color) {
  loft(
    out,
    slot,
    profile.map(([y, r]) => radialRing(riseFromPodium(y), r * drumScale, r * drumScale, sides)),
    color,
  );
}

function shell(out, detail) {
  const count = { master: 72, district: 48, skyline: 24 }[detail];
  cylinder(
    out,
    'marble',
    [
      [6.8, 18.8],
      [11.75, 18.8],
      [12.1, radius],
      [56.2, radius],
      [57.4, 18.74],
    ],
    count,
    limestone,
  );
  cylinder(
    out,
    'fins',
    [
      [56.0, 18.82],
      [56.53, 19.1],
      [57.6, 19.1],
      [58.25, 18.86],
    ],
    count,
    ivory,
  );
  cylinder(
    out,
    'podium',
    [
      [57.61, 10.2],
      [58.75, 10],
    ],
    count > 32 ? 32 : 16,
    shade,
  );
  cylinder(
    out,
    'fins',
    [
      [11, 18.86],
      [11.8, 19.35],
      [12.37, 19.28],
    ],
    count,
    overcastWhite,
  );
  if (detail === 'skyline') {
    // Slightly larger top profile preserves the scalloped edge at distance.
    cylinder(
      out,
      'marble',
      [
        [15.1, 18.7],
        [18.2, 19.27],
        [51.9, 19.27],
        [55.4, 18.81],
      ],
      18,
      ivory,
    );
    for (let row = 0; row < 5; row++) {
      const y = 20 + row * 7.7;
      for (let sector = 0; sector < 13; sector++) {
        const a = ((sector + (row % 2) * 0.5) * 2 * Math.PI) / 13;
        const p = (delta, height, r) => [
          Math.cos(a + delta) * r * drumScale,
          riseFromPodium(y + height),
          Math.sin(a + delta) * r * drumScale,
        ];
        face(
          out,
          'fins',
          [p(0, -2.6, 19.34), p(-0.14, 0, 19.63), p(0, 2.6, 19.34), p(0.14, 0, 19.63)],
          overcastWhite,
        );
      }
    }
    return;
  }
  const sectors = detail === 'master' ? 34 : 22;
  const rows = detail === 'master' ? 13 : 8;
  const band = (55.5 - 13.05) / rows;
  const delta = (2 * Math.PI) / sectors;
  for (let j = 0; j < rows; j++) {
    const yc = 13.05 + band * (j + 0.5);
    for (let i = 0; i < sectors; i++) {
      const center = (i + (j % 2) * 0.5) * delta;
      const point = (a, h, r) => [
        r * drumScale * Math.cos(center + a),
        riseFromPodium(yc + h),
        r * drumScale * Math.sin(center + a),
      ];
      const vertical = Math.min(band * 0.8, yc - 12.24, 55.97 - yc);
      const rim = [
        point(0, -vertical, radius + 0.34),
        point(-delta * 0.48, 0, radius + 0.4),
        point(0, vertical, radius + 0.34),
        point(delta * 0.48, 0, radius + 0.45),
      ];
      const petals = [
        point(0, -vertical * 0.54, radius + 0.48),
        point(-delta * 0.22, -band * 0.025, radius + 1.26),
        point(0, vertical * 0.49, radius + 0.5),
        point(delta * 0.22, band * 0.025, radius + 0.94),
      ];
      for (let n = 0; n < 4; n++) {
        const next = (n + 1) % 4;
        face(
          out,
          'fins',
          [rim[n], rim[next], petals[next], petals[n]],
          n % 2 === 0 ? ivory : overcastWhite,
        );
      }
      const v = band * 0.135;
      const w = delta * 0.126;
      face(
        out,
        'glass',
        [
          point(w, -v, radius + 0.07),
          point(-w, -v, radius + 0.07),
          point(-w, v, radius + 0.07),
          point(w, v, radius + 0.07),
        ],
        glass,
      );
    }
  }
}

const upperGarden = { y: 12.8, z: 10.2 };
const lowerGarden = { y: 2.15, z: 63.4 };

function inclinedGarden(out) {
  const x0 = -15;
  const x1 = 15.5;
  const { y: high, z: z0 } = upperGarden;
  const { y: low, z: z1 } = lowerGarden;
  const upper = [x0, high, z0],
    topRight = [x1, high, z0];
  const bottomRight = [x1, low - 0.72, z1],
    bottomLeft = [x0, low, z1];
  face(out, 'garden', [upper, bottomLeft, bottomRight, topRight], garden);
  face(out, 'podium', [[x0, footingY, z0], [x0, footingY, z1], bottomLeft, upper], limestone);
  face(out, 'podium', [[x1, footingY, z1], [x1, footingY, z0], topRight, bottomRight], limestone);
  face(out, 'podium', [[x0, footingY, z1], [x1, footingY, z1], bottomRight, bottomLeft], shade);
}

function approachStair(out, detail) {
  const x0 = -14.8;
  const x1 = -7.1;
  const { y: high, z: z0 } = upperGarden;
  const { y: low, z: z1 } = lowerGarden;
  if (detail === 'skyline') {
    face(out, 'stair', [[x0, high + 0.18, z0], [x0, low + 0.18, z1], [x1, low + 0.18, z1], [x1, high + 0.18, z0]], redStone);
    return;
  }
  const count = detail === 'master' ? 52 : 20;
  for (let i = 0; i < count; i++) {
    const front = z1 - ((z1 - z0) * i) / count;
    const back = z1 - ((z1 - z0) * (i + 1)) / count;
    const foot = low + ((high - low) * i) / count;
    const top = low + ((high - low) * (i + 1)) / count + 0.04;
    face(out, 'stair', [[x0, top, back], [x0, top, front], [x1, top, front], [x1, top, back]], redStone);
    face(out, 'stair', [[x0, foot, front], [x1, foot, front], [x1, top, front], [x0, top, front]], redStone);
  }
}

function podium(out, detail) {
  box(out, 'footing', [-14.35, footingY, -25.6], [15.2, 0.53, 35.6], shade);
  box(out, 'podium', [-14.25, 0.53, -24], [15.15, 8.1, 12.1], limestone);
  box(out, 'podium', [-14.8, 8.09, -22.6], [15.5, 14.9, 11.9], overcastWhite);
  for (const [level, projection] of [[11.5, 16.62], [13.02, 14.05], [14.6, 12.72]]) {
    box(out, 'fins', [-15.05, level, -0.5], [15.7, level + 0.43, projection], ivory);
  }
  inclinedGarden(out);
  approachStair(out, detail);
  box(out, 'footing', [-15, footingY, 63.35], [-7.1, lowerGarden.y, 67.2], shade);
  if (detail === 'skyline') return;
  const panes = detail === 'master' ? 9 : 5;
  for (let i = 0; i < panes; i++) {
    const x = -13.6 + (i * 27.7) / panes;
    const w = 27.7 / panes - 0.4;
    face(
      out,
      'glass',
      [
        [x, 1.33, -24.045],
        [x, 6.82, -24.045],
        [x + w, 6.82, -24.045],
        [x + w, 1.33, -24.045],
      ],
      glass,
    );
  }
  box(out, 'podium', [14.95, 2.76, 8.5], [17.9, 3.32, 21.2], ivory);
  box(out, 'glass', [15.52, -2.12, 9.3], [17.1, 2.74, 20.7], glass);
  box(out, 'footing', [14.4, footingY, 8.25], [17.28, -2.15, 21.45], shade);
  const steps = detail === 'master' ? 11 : 6;
  for (let i = 0; i < steps; i++) {
    const x0 = 17.28 + (2.8 * i) / steps;
    const x1 = 17.28 + (2.8 * (i + 1)) / steps;
    const y = -2.15 - (2.04 * (i + 1)) / steps;
    box(out, 'footing', [x0, footingY, 11.4], [x1, y, 18.5], shade);
  }
}

function centre(out, detail) {
  podium(out, detail);
  shell(out, detail);
}

export const buildModel = (out) => centre(out, 'master');
export const buildDistrict = (out) => centre(out, 'district');
export const buildSkyline = (out) => centre(out, 'skyline');
