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
    localRef: 'palette:#838b59',
    name: 'garden roof',
    roughness: 0.97,
    metallic: 0,
  },
};

const limestone = [0.77, 0.75, 0.69];
const ivory = [0.84, 0.83, 0.77];
const overcastWhite = [0.69, 0.69, 0.64];
const garden = [0.32, 0.37, 0.22];
const shade = [0.48, 0.47, 0.42];
const glass = [0.21, 0.29, 0.28];
const radius = 18.6;

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function cylinder(out, slot, profile, sides, color) {
  loft(
    out,
    slot,
    profile.map(([y, r]) => radialRing(y, r, r, sides)),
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
      for (let sector = 0; sector < 14; sector++) {
        const a = ((sector + (row % 2) * 0.5) * 2 * Math.PI) / 14;
        const p = (delta, height, r) => [
          Math.cos(a + delta) * r,
          y + height,
          Math.sin(a + delta) * r,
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
      const point = (a, h, r) => [r * Math.cos(center + a), yc + h, r * Math.sin(center + a)];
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

function inclinedGarden(out, x0, x1, z0, z1) {
  const upper = [x0, 13.15, z0],
    topRight = [x1, 13.15, z0];
  const bottomRight = [x1, 3.3, z1],
    bottomLeft = [x0, 3.3, z1];
  face(out, 'garden', [upper, bottomLeft, bottomRight, topRight], garden);
  face(out, 'podium', [[x0, 0, z0], [x0, 0, z1], bottomLeft, upper], limestone);
  face(out, 'podium', [[x1, 0, z1], [x1, 0, z0], topRight, bottomRight], limestone);
  face(out, 'podium', [[x0, 0, z1], [x1, 0, z1], bottomRight, bottomLeft], shade);
}

function podium(out, detail) {
  box(out, 'footing', [-34, 0, -26.3], [36, 0.53, 28], shade);
  box(out, 'podium', [-34, 0.53, -25.5], [35.8, 10.2, 10.8], limestone);
  box(out, 'podium', [-29.8, 10.19, -23.2], [26.4, 12.87, 12.3], overcastWhite);
  box(out, 'podium', [-31, 0.2, 17], [36, 6.3, 30.4], limestone);
  box(out, 'fins', [-31.25, 6.3, 16.8], [36.2, 7.1, 31.05], ivory);
  inclinedGarden(out, -29.8, 25.9, 10.7, 56.4);
  box(out, 'footing', [-31, 0.0, 54.8], [27, 0.37, 58.1], shade);
  if (detail === 'skyline') return;
  for (let index = 0; index < 3; index++) {
    const x = [-26.5, -7.2, 12.1][index];
    const left = [
      [x, 12.98, 11],
      [x, 3.29, 56],
      [x + 1.06, 3.29, 56],
      [x + 1.06, 12.98, 11],
    ];
    const strip = left.map(([a, b, c]) => [a, b + 0.18, c]);
    face(out, 'fins', strip, limestone);
  }
  const panes = detail === 'master' ? 14 : 7;
  for (let i = 0; i < panes; i++) {
    const x = -29.6 + (i * 63) / panes;
    const w = 63 / panes - 0.5;
    face(
      out,
      'glass',
      [
        [x, 1.59, -25.55],
        [x, 7.89, -25.55],
        [x + w, 7.89, -25.55],
        [x + w, 1.59, -25.55],
      ],
      glass,
    );
  }
  box(out, 'podium', [29.35, 6.87, 3], [35.94, 8.1, 31], ivory);
  box(out, 'glass', [30.05, 2.03, 28.8], [35.41, 6.25, 30.75], glass);
  box(out, 'footing', [24.3, 0.1, 28.45], [36.0, 0.59, 44.8], shade);
}

function centre(out, detail) {
  podium(out, detail);
  shell(out, detail);
}

export const buildModel = (out) => centre(out, 'master');
export const buildDistrict = (out) => centre(out, 'district');
export const buildSkyline = (out) => centre(out, 'skyline');
