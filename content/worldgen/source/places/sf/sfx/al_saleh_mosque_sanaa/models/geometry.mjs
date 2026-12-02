import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.89, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.94, metallic: 0 },
  trim: { graph: 'stone_limestone_weathered', slot: 'trim', roughness: 0.86, metallic: 0 },
  dome: { graph: 'stone_marble', slot: 'roof', roughness: 0.78, metallic: 0 },
  copper: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.6, metallic: 0.29 },
  window: {
    localRef: 'palette:#ffffff',
    name: 'deep warm prayer hall glazing',
    slot: 'window',
    roughness: 0.55,
    metallic: 0.07,
  },
};
const limestone = [0.81, 0.75, 0.62];
const white = [0.87, 0.84, 0.74];
const russet = [0.58, 0.4, 0.32];
const basalt = [0.42, 0.4, 0.36];
const plaster = [0.8, 0.79, 0.72];
const brass = [0.67, 0.56, 0.36];
const glass = [0.24, 0.27, 0.25];
const circle = (y, r, slot, tint) => [y, r, r, slot, tint];

const towers = [
  [-54.0, -38.9, 100],
  [54.0, -38.9, 100],
  [-54.0, 37.7, 100],
  [54.0, 37.7, 100],
  [-64.6, 57, 80],
  [64.6, 57, 80],
];

function minaret(out, x, z, high, detail) {
  box(out, 'base', [x - 5.1, 0, z - 5.1], [x + 5.1, 1.2, z + 5.1], basalt);
  const level = (fraction, radius, slot, tint) => circle(fraction * high, radius, slot, tint);
  const reduced = [
    circle(1.2, 3.15, 'wall', limestone),
    level(0.69, 2.07, 'wall', limestone),
    level(0.71, 3.01, 'trim', white),
    level(0.89, 1.5, 'wall', limestone),
    level(0.96, 0.76, 'wall', white),
    circle(high, 0.13, 'copper', brass),
  ];
  const full = [
    circle(1.2, 3.15, 'wall', limestone),
    level(0.077, 3.15, 'wall', limestone),
    level(0.106, 2.74, 'trim', white),
    level(0.37, 2.39, 'wall', limestone),
    level(0.38, 2.39, 'trim', russet),
    level(0.58, 2.16, 'wall', limestone),
    level(0.59, 2.19, 'trim', russet),
    level(0.667, 2.07, 'wall', limestone),
    level(0.68, 2.17, 'trim', white),
    level(0.702, 3.01, 'trim', white),
    level(0.714, 3.01, 'wall', russet),
    level(0.72, 1.88, 'trim', white),
    level(0.826, 1.68, 'wall', limestone),
    level(0.842, 2.04, 'trim', white),
    level(0.857, 2.04, 'wall', russet),
    level(0.861, 1.42, 'trim', white),
    level(0.923, 1.37, 'wall', limestone),
    level(0.944, 1.17, 'dome', plaster),
    level(0.978, 0.43, 'dome', plaster),
    circle(high, 0.13, 'copper', brass),
  ];
  profile(out, detail ? full : reduced, [6, 8, 20][detail], [x, z]);
}

function dome(out, x, z, radius, shoulder, high, detail) {
  const rim = 24.1;
  const round = (f, r) => circle(shoulder + (high - shoulder) * f, radius * r, 'dome', plaster);
  const few = [
    circle(rim, radius * 1.05, 'trim', russet),
    round(0, 1),
    round(0.5, 0.88),
    round(0.87, 0.53),
    round(1, 0.025),
  ];
  const full = [
    circle(rim, radius * 1.05, 'trim', russet),
    circle(rim + 1, radius * 1.05, 'trim', white),
    circle(shoulder - 0.45, radius * 0.98, 'wall', limestone),
    round(0, 1),
    round(0.17, 1),
    round(0.43, 0.92),
    round(0.68, 0.73),
    round(0.85, 0.47),
    round(0.96, 0.25),
    round(0.99, 0.068),
    circle(high, 0.065, 'copper', brass),
  ];
  profile(out, detail ? full : few, detail > 1 ? 32 : detail ? 12 : radius > 10 ? 8 : 6, [x, z]);
}

function opening(out, x, z, reach, floor, spring, top, detail, rim) {
  const fill = (slot, r, bottom, high, depth, tint) => {
    quad(
      out,
      slot,
      [
        [x - r, bottom, depth],
        [x + r, bottom, depth],
        [x + r, spring, depth],
        [x - r, spring, depth],
      ],
      [0, 0, 1],
      tint,
    );
    const count = detail > 1 ? 10 : detail ? 7 : 4;
    const point = (i) => {
      const a = (i * Math.PI) / count;
      return [x + Math.cos(a) * r, spring + high * Math.pow(Math.sin(a), 0.72), depth];
    };
    for (let i = 0; i < count; i++)
      out.addTriangle(
        slot,
        'palette:#ffffff',
        [[x, spring, depth], point(i), point(i + 1)],
        [0, 0, 1],
        [
          [0.5, 0],
          [1, 1],
          [0, 1],
        ],
        tint,
      );
  };
  fill('trim', reach + rim, floor - 0.12, top - spring + rim, z + 0.04, white);
  fill('window', reach, floor, top - spring, z + 0.07, glass);
}

function architecture(out, detail) {
  box(out, 'base', [-69.12, 0, -51.6], [69.12, 1.57, 51.45], basalt);
  box(out, 'wall', [-67, 1.57, -50.25], [67, 23.02, 49.65], limestone);
  box(out, 'trim', [-67.46, 22.63, -50.66], [67.46, 24.82, 50.42], white);
  box(out, 'trim', [-67.28, 20.08, -50.33], [67.28, 20.88, 50.0], russet);
  box(out, 'wall', [-18.4, 1.57, 44.1], [18.4, 29.1, 52.94], limestone);
  box(out, 'trim', [-18.73, 28.63, 44.2], [18.73, 30.31, 53.06], white);
  opening(out, 0, 52.94, 7.47, 1.7, 12.1, 22.15, detail, 1.0);
  for (const x of [-49.8, -35.8, -22.0, 22.0, 35.8, 49.8]) {
    opening(out, x, 49.65, 4.3, 2.25, 10.13, 16.64, detail, 0.62);
  }
  for (const [x, z, high] of towers) minaret(out, x, z, high, detail);
  dome(out, 0, -3, 13.7, 28.1, 51.45, detail);
  for (const x of [-33.2, 33.2])
    for (const z of [-27.4, 22.1]) {
      dome(out, x, z, 7.8, 26.1, 40.15, detail);
    }
  if (!detail) return;
  for (const x of [-57.3, -43.2, -29, 29, 43.2, 57.3]) {
    box(out, 'trim', [x - 0.46, 1.61, 49.33], [x + 0.46, 20.19, 51.24], white);
  }
  for (let i = 0; i < (detail > 1 ? 19 : 11); i++) {
    const x = -63.8 + i * (detail > 1 ? 7.1 : 12.77);
    box(out, 'trim', [x - 1.4, 24.5, 49.07], [x + 1.4, 25.86, 50.44], white);
  }
  for (const side of [-1, 1]) {
    const x = side * 67.04;
    for (const z of [-38, -25.4, -12.8, 0, 12.8, 25.4, 38]) {
      const a = [min(x, x + side * 0.2), 7.32, z - 1.7];
      const b = [max(x, x + side * 0.2), 16.13, z + 1.7];
      box(out, 'window', a, b, glass);
    }
  }
}
const min = Math.min;
const max = Math.max;

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
