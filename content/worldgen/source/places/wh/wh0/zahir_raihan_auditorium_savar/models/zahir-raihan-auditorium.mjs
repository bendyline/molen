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

const concrete = [0.52, 0.49, 0.44];
const facade = [0.6, 0.57, 0.51];
const roof = [0.48, 0.47, 0.43];
const trim = [0.84, 0.8, 0.7];
const dark = [0.29, 0.26, 0.23];
const glass = [0.28, 0.38, 0.38];
const grade = [0.63, 0.59, 0.53];

// Use the shoulder changes on OSM way 244877155. The street line
// along the west boundary overlaps the mapped corner, so inset that wing.
function build(out, detail) {
  const block = (x, z, u, v, height) => {
    box(out, 'base', [x, 0, z], [u, 0.72, v], grade);
    box(out, 'concrete', [x + 0.08, 0.69, z + 0.07], [u - 0.08, height, v - 0.07], concrete);
    box(out, 'roof', [x - 0.12, height - 0.04, z - 0.1], [u + 0.12, height + 0.16, v + 0.1], roof);
  };
  block(-25.43, -24.96, 22.46, 9.3, 10.72);
  box(out, 'wall', [-23.73, 10.63, -23.22], [20.7, 12.78, 7.2], facade);
  box(out, 'roof', [-23.88, 12.71, -23.34], [20.81, 12.99, 7.35], roof);
  block(-29.42, -15.93, -25.2, 9.56, 8.27);
  block(22.25, -13.83, 32.9, 9.15, 8.44);
  // The broad southern stem opens onto the circulation loop.
  block(-16.95, 9.12, 13.8, 18.2, 8.29);
  box(out, 'base', [-16.87, 0, 17.95], [13.72, 0.79, 22.95], grade);
  box(out, 'concrete', [-17.1, 5.78, 18.05], [13.94, 7.24, 24.8], concrete);
  box(out, 'roof', [-16.91, 7.21, 18.17], [13.79, 7.38, 24.48], roof);
  for (const x of [-15.73, -8.67, 5.56, 12.79])
    box(out, 'concrete', [x - 0.26, 0.72, 21.86], [x + 0.26, 5.85, 22.47], facade);
  for (let i = 0; i < 4; i++)
    box(
      out,
      'base',
      [-16.89 - i * 0.04, 0, 22.92 + i * 0.45],
      [13.74 + i * 0.04, 0.75 - i * 0.18, 23.41 + i * 0.45],
      grade,
    );
  box(out, 'glass', [-15.99, 0.81, 18.09], [12.84, 5.81, 18.3], glass);
  if (detail === 0) return;
  for (let i = 0; i < 9; i++) {
    const x = -16 + i * 3.6;
    box(out, 'metal', [x - 0.07, 0.8, 18.25], [x + 0.07, 5.82, 18.42], dark);
  }
  box(out, 'metal', [-16, 3.23, 18.31], [12.91, 3.35, 18.48], dark);
  for (const x of [-22.55, -19.53, 16.6, 19.58, 25.19, 28.21, 31.23]) {
    const z = x > 23 ? 9.13 : 9.27;
    box(out, 'glass', [x - 0.71, 2.8, z - 0.11], [x + 0.71, 6.17, z + 0.02], glass);
    if (detail === 2) box(out, 'trim', [x - 0.84, 2.7, z - 0.14], [x + 0.84, 2.85, z + 0.14], trim);
  }
  // Subtle formwork courses on the broad blank walls.
  for (const y of [2.35, 4.83, 7.31, 9.79]) {
    box(out, 'wall', [-25.38, y, -24.96], [22.36, y + 0.06, -24.85], facade);
    if (y < 8) {
      box(out, 'wall', [32.77, y, -13.7], [32.88, y + 0.06, 9.05], facade);
      box(out, 'wall', [-29.38, y, -15.8], [-29.27, y + 0.06, 9.45], facade);
    }
  }
  if (detail === 2)
    for (const x of [-10.54, -3.35, 3.84, 11.03])
      box(out, 'metal', [x - 0.49, 2.1, 18.31], [x + 0.49, 2.22, 18.5], trim);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
