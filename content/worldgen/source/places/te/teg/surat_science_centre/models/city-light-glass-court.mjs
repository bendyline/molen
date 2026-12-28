import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  footing: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.79 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.84 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.44, roughness: 0.56 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'reflective green-blue courtyard glazing',
    slot: 'window',
    metallic: 0.38,
    roughness: 0.28,
  },
};
const concrete = [0.74, 0.73, 0.68];
const light = [0.84, 0.83, 0.77];
const paving = [0.64, 0.65, 0.62];
const darker = [0.29, 0.34, 0.34];
const iron = [0.4, 0.44, 0.43];
const glazing = [0.26, 0.46, 0.48];
const tint = (c, f) => c.map((v) => v * f);

// +X runs south along City Light Road. The two mapped ranges and a
// shorter third volume around the open court follow the bright roofs.
function build(out, tier) {
  const strip = (a, b, z, y, h) => {
    box(out, 'glass', [a, y, z - 0.07], [b, y + h, z + 0.07], glazing);
    if (tier === 0) return;
    const n = Math.round((b - a) / (tier === 1 ? 5 : 2.42));
    for (let i = 1; i < n; i++) {
      const x = a + ((b - a) * i) / n;
      box(out, 'frame', [x - 0.065, y - 0.03, z - 0.17], [x + 0.065, y + h + 0.03, z + 0.17], iron);
    }
  };
  function range(a, u, b, v, y, h, rows) {
    box(out, 'footing', [a, 0, u], [b, y + 0.13, v], paving);
    box(out, 'wall', [a + 0.02, y, u + 0.02], [b - 0.02, h, v - 0.02], concrete);
    box(out, 'roof', [a - 0.22, h - 0.1, u - 0.22], [b + 0.22, h + 0.54, v + 0.22], light);
    for (let k = 0; k < rows; k++) {
      const low = y + ((h - y) * k) / rows + 1.21,
        open = (h - y) / rows - 2.02;
      strip(a + 1.43, b - 1.43, v, low, open);
      strip(a + 1.44, b - 1.44, u, low + 0.22, open - 0.32);
      for (const x of [a, b]) {
        box(out, 'glass', [x - 0.06, low, u + 1.6], [x + 0.06, low + open, v - 1.6], glazing);
        if (tier === 2)
          for (let z = u + 3.9; z < v - 2; z += 2.47)
            box(
              out,
              'frame',
              [x - 0.11, low - 0.06, z - 0.07],
              [x + 0.11, low + open + 0.06, z + 0.07],
              iron,
            );
      }
    }
  }
  range(-31.6, 18.4, 30.36, 38.17, 2.18, 20.55, 3);
  range(-70.61, 21.69, -31.44, 36.83, 2.92, 14.42, 2);
  range(30.21, 22.62, 68.63, 37.35, 3.06, 14.05, 2);
  range(-71.91, -34.29, -53.21, 11.64, 3.85, 14.82, 2);
  range(51.66, -30.14, 69.23, 20.24, 3.55, 14.3, 2);
  // Generic two-bay drop-off facing the road.
  box(out, 'footing', [-13.81, 0, 38.12], [13.83, 2.94, 44.12], paving);
  box(out, 'glass', [-11.5, 2.75, 38.1], [11.54, 7.97, 38.51], tint(glazing, 0.84));
  box(out, 'frame', [-13.6, 8, 38], [13.66, 8.27, 44.02], iron);
  for (const x of [-12.38, -4.31, 4.31, 12.38])
    box(out, 'wall', [x - 0.23, 2.88, 43.15], [x + 0.23, 8.08, 43.61], light);
  for (let k = 0; k < 3; k++)
    box(
      out,
      'footing',
      [-11.7, 0, 44.03 + k * 0.36],
      [11.7, 2.78 - 0.15 * k, 44.48 + k * 0.36],
      paving,
    );
  if (tier === 0) return;
  for (const x of [-8, -4, 0, 4, 8])
    box(out, 'frame', [x - 0.07, 2.85, 38.48], [x + 0.07, 7.97, 38.61], iron);
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 8; k++) {
      const a = -28 + k * 7.1,
        u = 22.4 + 7 * j;
      box(out, 'roof', [a, 21.06, u], [a + 6.37, 21.33, u + 3.51], paving);
      box(out, 'glass', [a + 0.12, 21.28, u + 0.16], [a + 6.19, 21.38, u + 3.38], darker);
    }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
