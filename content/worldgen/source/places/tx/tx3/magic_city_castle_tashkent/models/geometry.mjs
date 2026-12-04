import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.86, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.83, metallic: 0 },
  tile: { graph: 'tile_glazed', slot: 'roof', roughness: 0.59, metallic: 0.04 },
  gold: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.53, metallic: 0.34 },
  dark: {
    localRef: 'palette:#ffffff',
    name: 'muted slate and entrance glazing',
    slot: 'window',
    roughness: 0.5,
    metallic: 0.1,
  },
};

const sand = [0.71, 0.65, 0.55];
const plaster = [0.86, 0.68, 0.61];
const blush = [0.76, 0.55, 0.48];
const ivory = [0.89, 0.82, 0.68];
const blue = [0.25, 0.47, 0.62];
const blueEdge = [0.22, 0.39, 0.5];
const metal = [0.72, 0.56, 0.33];
const shade = [0.21, 0.28, 0.31];
const range = (y, r, slot, tint) => [y, r, r, slot, tint];

function panel(out, slot, vertices, tint) {
  quad(out, slot, vertices, normalFor(...vertices.slice(0, 3)), tint);
}

function aperture(out, x, z, half, y0, spring, crown, detail, surround) {
  const draw = (slot, width, lower, rise, depth, tint) => {
    panel(
      out,
      slot,
      [
        [x - width, lower, depth],
        [x + width, lower, depth],
        [x + width, spring, depth],
        [x - width, spring, depth],
      ],
      tint,
    );
    const n = detail > 1 ? 12 : detail ? 8 : 5;
    const vertex = (i) => {
      const a = (Math.PI * i) / n;
      return [x + width * Math.cos(a), spring + rise * Math.pow(Math.sin(a), 0.66), depth];
    };
    for (let i = 0; i < n; i++) {
      out.addTriangle(
        slot,
        'palette:#ffffff',
        [[x, spring, depth], vertex(i), vertex(i + 1)],
        [0, 0, 1],
        [
          [0.5, 0],
          [0, 1],
          [1, 1],
        ],
        tint,
      );
    }
  };
  draw('trim', half + surround, y0 - 0.12, crown - spring + surround, z + 0.032, ivory);
  draw('dark', half, y0, crown - spring, z + 0.059, shade);
}

function turret(out, [x, z, y, wallTop, spire, radius], detail) {
  const sides = [8, 12, 20][detail];
  const t = radius;
  const wall = [
    range(y, t, 'wall', blush),
    range(y + 0.82, t, 'trim', sand),
    range(wallTop - 1.45, t * 0.92, 'wall', plaster),
    range(wallTop - 0.98, t * 1.08, 'trim', ivory),
    range(wallTop, t * 1.06, 'wall', blush),
  ];
  const roof = [
    range(wallTop, t * 1.2, 'tile', blueEdge),
    range(wallTop + (spire - wallTop) * 0.14, t * 0.88, 'tile', blue),
    range(wallTop + (spire - wallTop) * 0.59, t * 0.32, 'tile', blue),
    range(spire - 0.37, t * 0.048, 'tile', blueEdge),
    range(spire, Math.min(0.08, t * 0.02), 'gold', metal),
  ];
  const layers = detail
    ? [...wall, ...roof.map(([h, ...r], i) => [h + (i === 0 ? 0.013 : 0), ...r])]
    : [
        wall[0],
        wall[2],
        wall.at(-1),
        [roof[0][0] + 0.013, ...roof[0].slice(1)],
        roof[2],
        roof.at(-1),
      ];
  profile(out, layers, sides, [x, z]);
  if (detail && wallTop - y > 12) {
    const bottom = wallTop - Math.min(8.4, (wallTop - y) * 0.4);
    aperture(out, x, z + t * 0.929, t * 0.226, bottom, bottom + 2.43, bottom + 3.31, detail, 0.16);
  }
}

function greatRoof(out, x, z, hx, hz, y, crest) {
  const topLeft = [x - hx * 0.55, crest, z],
    topRight = [x + hx * 0.55, crest, z];
  panel(out, 'tile', [[x - hx, y, z + hz], [x + hx, y, z + hz], topRight, topLeft], blue);
  panel(out, 'tile', [[x + hx, y, z - hz], [x - hx, y, z - hz], topLeft, topRight], blue);
  for (const side of [-1, 1]) {
    const a = [x + side * hx, y, z + side * hz];
    const b = [x + side * hx, y, z - side * hz];
    const p = [a, b, side > 0 ? topRight : topLeft];
    out.addTriangle(
      'tile',
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      blueEdge,
    );
  }
}

const towers = [
  [1.15, -6.4, 15.6, 40.4, 60, 6.91],
  [-22.8, 13.2, 0, 24.2, 40.1, 5.82],
  [22.8, 13.2, 0, 25.8, 42.3, 5.82],
  [-17.9, -11.1, 5.7, 27.2, 46.7, 4.93],
  [18.7, -12.1, 5.7, 30.1, 51.5, 4.65],
  [-10.7, 11.8, 14.0, 22.0, 31.9, 3.26],
  [10.9, 11.8, 14.0, 22.6, 34.4, 3.26],
];

function architecture(out, detail) {
  box(out, 'base', [-31.7, 0, -21.31], [31.7, 0.65, 22.78], sand);
  box(out, 'wall', [-23.48, 0.65, -20.2], [23.48, 16.3, 13.52], plaster);
  box(out, 'wall', [-17.5, 16.3, -18], [17.5, 24.48, 9.34], blush);
  greatRoof(out, 0.05, -5.82, 18.0, 14.98, 24.48, 31.25);
  box(out, 'wall', [-13.06, 0.65, 9], [13.06, 22.02, 17.65], plaster);
  box(out, 'trim', [-13.5, 20.8, 8.6], [13.5, 22.31, 17.93], ivory);
  box(out, 'wall', [-8.31, 22.31, 10.06], [8.31, 24.37, 17.2], blush);
  aperture(out, 0, 17.65, 5.51, 1.03, 10.62, 16.77, detail, 0.78);
  for (const shape of detail ? towers : towers.slice(0, 5)) turret(out, shape, detail);
  if (detail) {
    for (const x of [-18.1, -10.53, 10.53, 18.1]) {
      aperture(
        out,
        x,
        x === -10.53 || x === 10.53 ? 17.65 : 13.52,
        1.16,
        7.45,
        10.87,
        12.42,
        detail,
        0.16,
      );
    }
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 3.13;
      box(out, 'trim', [x - 0.74, 22.3, 17.21], [x + 0.74, 23.64, 17.96], ivory);
    }
  }
  if (detail > 1) {
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 3.06;
      aperture(out, x, 17.65, 0.36, 18.19, 19.22, 19.87, detail, 0.17);
    }
  }
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
