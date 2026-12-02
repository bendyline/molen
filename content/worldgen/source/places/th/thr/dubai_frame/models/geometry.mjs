import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cladding: { graph: 'metal_stainless', slot: 'wall', roughness: 0.47, metallic: 0.63 },
  ornament: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.55, metallic: 0.62 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.68, metallic: 0.38 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'cool observation glazing',
    slot: 'window',
    roughness: 0.22,
    metallic: 0.18,
  },
};

const gold = [0.74, 0.52, 0.23];
const paleGold = [0.82, 0.63, 0.32];
const ornament = [0.47, 0.28, 0.098];
const glass = [0.17, 0.29, 0.33];
const limestone = [0.55, 0.49, 0.38];

function plate(out, slot, x0, y0, x1, y1, z, color) {
  const points = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ];
  quad(out, slot, z > 0 ? points : points.reverse(), [0, 0, Math.sign(z)], color);
}

function rosette(out, x, y, z, radius, sides) {
  for (let i = 0; i < sides; i++) {
    const a = (Math.PI * 2 * i) / sides;
    const b = (Math.PI * 2 * (i + 1)) / sides;
    const edge = (angle, r) => [x + r * Math.cos(angle), y + r * Math.sin(angle), z];
    const points = [
      edge(a, radius * 0.79),
      edge(a, radius),
      edge(b, radius),
      edge(b, radius * 0.79),
    ];
    quad(out, 'ornament', z > 0 ? points : points.reverse(), [0, 0, Math.sign(z)], ornament);
  }
}

function tower(out, side, details) {
  const cx = side * 40.25;
  const outline = [
    [cx - 6.25, -8.2],
    [cx + 4.2, -8.2],
    [cx + 6.25, 8.2],
    [cx - 4.2, 8.2],
  ];
  prism(out, 'cladding', outline, 2.8, 150, gold);
  prism(out, 'base', outline, 0, 2.8, limestone);
  if (!details) return;
  for (const z of [-8.22, 8.22]) {
    const offset = z > 0 ? 1.025 : -1.025;
    plate(out, 'cladding', cx + offset - 4.9, 6, cx + offset - 4.64, 145, z, paleGold);
    plate(out, 'cladding', cx + offset + 4.64, 6, cx + offset + 4.9, 145, z, paleGold);
    if (details > 1) {
      for (let i = 0; i < 28; i++) {
        for (let j = -1; j <= 1; j++) {
          const radius = (i + j) % 3 === 0 ? 1.24 : 0.86;
          rosette(out, cx + offset + j * 2.85, 10 + i * 4.66 + (j === 0 ? 1.6 : 0), z, radius, 8);
        }
      }
    }
  }
  const liftCenter = cx - side * 2.6;
  plate(out, 'glazing', liftCenter - 1.25, 6, liftCenter + 1.25, 137.5, -8.25, glass);
  if (details > 1)
    for (let i = 0; i < 42; i++)
      plate(
        out,
        'cladding',
        liftCenter - 1.24,
        7.6 + i * 3.06,
        liftCenter + 1.24,
        7.73 + i * 3.06,
        -8.275,
        paleGold,
      );
}

function frame(out, details) {
  tower(out, -1, details);
  tower(out, 1, details);
  box(out, 'base', [-44.6, 0, -10], [44.6, 4.2, 12.1], limestone);
  box(out, 'cladding', [-44.5, 4.2, -9.8], [44.5, 5.5, 11.9], gold);
  box(out, 'cladding', [-40.4, 140.4, -8.14], [40.4, 143.8, 8.14], gold);
  box(out, 'glazing', [-40.4, 143.8, -7.8], [40.4, 147.2, 7.8], glass);
  box(out, 'cladding', [-40.4, 147.2, -8.15], [40.4, 149.7, 8.15], gold);
  box(out, 'roof', [-40.5, 149.7, -8.18], [40.5, 150, 8.18], paleGold);
  if (!details) return;
  for (const z of [-7.84, 7.84]) {
    for (let i = 0; i <= 34; i++) {
      const x = -34 + i * 2;
      plate(out, 'cladding', x - 0.065, 143.8, x + 0.065, 147.2, z, gold);
      if (details > 1 && i < 34) rosette(out, x + 1, 142.23, Math.sign(z) * 8.17, 0.64, 8);
    }
  }
  for (let i = 0; i < 19; i++) {
    const x = -11.4 + i * 1.22;
    plate(out, 'glazing', x, 0.75, x + 1.08, 3.72, 12.12, glass);
  }
}

export const buildSkyline = (out) => frame(out, 0);
export const buildDistrict = (out) => frame(out, 1);
export const buildMaster = (out) => frame(out, 2);
