import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.85, metallic: 0 },
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.9, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.82, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.59, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.29, metallic: 0.2 },
};

const concrete = [0.66, 0.63, 0.56];
const facade = [0.77, 0.73, 0.64];
const roof = [0.48, 0.47, 0.43];
const trim = [0.84, 0.8, 0.7];
const dark = [0.29, 0.26, 0.23];
const glass = [0.28, 0.38, 0.38];
const grade = [0.63, 0.59, 0.53];

function layeredHall(out, detail) {
  box(out, 'base', [-26, 0, -22.8], [24.5, 0.65, 22], grade);
  box(out, 'wall', [-25.85, 0.65, -22.6], [24.4, 7.55, 21.95], facade);
  box(out, 'concrete', [-26.2, 7.55, -22.95], [24.75, 8.08, 22.3], concrete);
  box(out, 'wall', [-24.3, 8.08, -21.1], [23, 10.05, 18.4], facade);
  box(out, 'concrete', [-25, 10.05, -21.6], [23.7, 10.53, 19.1], trim);
  box(out, 'wall', [-22.75, 10.53, -19.65], [21.65, 12.62, 15.4], concrete);
  box(out, 'roof', [-23.05, 12.62, -19.95], [21.95, 12.96, 15.7], roof);
  if (detail === 0) return;

  for (const x of [-23, -18.8, 16.45, 20.65]) {
    box(out, 'glass', [x, 4.65, 21.92], [x + 2.15, 6.82, 22.01], glass);
    box(out, 'trim', [x - 0.07, 4.54, 21.92], [x + 2.22, 4.66, 22.12], trim);
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? -25.85 : 24.4;
    for (const z of [-17.4, -11.2, -5, 1.2, 7.4, 13.6]) {
      box(out, 'glass', [x - 0.055, 4.25, z], [x + 0.055, 6.63, z + 2.63], glass);
      if (detail < 2) continue;
      box(out, 'metal', [x - 0.09, 4.28, z + 1.3], [x + 0.09, 6.6, z + 1.37], dark);
      box(out, 'trim', [x - 0.13, 4.12, z - 0.08], [x + 0.13, 4.26, z + 2.71], trim);
    }
  }
}

function seminarWing(out, detail) {
  box(out, 'base', [24.15, 0, -11.8], [39.2, 0.55, 14.1], grade);
  box(out, 'wall', [24.1, 0.55, -11.7], [38.85, 6.9, 13.95], facade);
  box(out, 'concrete', [23.85, 6.9, -12], [39.18, 7.45, 14.33], trim);
  box(out, 'roof', [24.2, 7.45, -11.7], [38.85, 7.63, 13.95], roof);
  if (detail === 0) return;
  for (const y of [1.7, 4.63]) {
    for (const x of [26.15, 30.3, 34.45]) {
      box(out, 'glass', [x, y, 13.92], [x + 2.55, y + 1.76, 14.03], glass);
      if (detail === 2) box(out, 'metal', [x + 1.24, y, 14.02], [x + 1.31, y + 1.76, 14.09], dark);
    }
  }
}

function entry(out, detail) {
  const left = -15.7;
  const right = 15.7;
  const approach = 27.25;
  box(out, 'concrete', [left, 5.83, 21.02], [right, 6.72, 27.94], trim);
  box(out, 'roof', [left + 0.29, 6.72, 21.04], [right - 0.29, 6.93, 27.5], roof);
  box(out, 'base', [left, 0, 21.2], [right, 0.92, approach], grade);
  for (const x of [-14.7, -7.36, 7.36, 14.7])
    box(out, 'concrete', [x - 0.24, 0.91, 26.7], [x + 0.24, 5.84, 27.24], facade);
  for (let step = 0; step < 5; step++) {
    const y = step * 0.184;
    box(
      out,
      'base',
      [left - 0.33, y, approach - 0.12],
      [right + 0.33, y + 0.184, 30.48 - step * 0.61],
      grade,
    );
  }
  box(out, 'glass', [-13.72, 0.91, 21.91], [13.72, 5.81, 22.07], glass);
  if (detail === 0) return;
  for (const x of [-13.72, -10.3, -6.86, -3.43, 0, 3.43, 6.86, 10.3, 13.72])
    box(out, 'metal', [x - 0.035, 0.92, 22.04], [x + 0.035, 5.79, 22.12], dark);
  box(out, 'metal', [-13.72, 3.15, 22.04], [13.72, 3.23, 22.12], dark);
  if (detail === 2) {
    for (const x of [-11.7, -4.3, 4.3, 11.7])
      box(out, 'metal', [x - 0.45, 2.13, 22.13], [x + 0.45, 2.19, 22.18], trim);
  }
}

function build(out, detail) {
  layeredHall(out, detail);
  seminarWing(out, detail);
  entry(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
