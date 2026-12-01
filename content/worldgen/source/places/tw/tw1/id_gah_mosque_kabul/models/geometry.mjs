/** Low elongated shabestan, central iwan and foreground assembly court. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.88, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'plaster_tadelakt', roughness: 0.79, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.8, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#647b7a',
    name: 'Glazed screens and recesses',
    roughness: 0.44,
    metallic: 0.15,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#423927',
    name: 'Recessed timber',
    roughness: 0.72,
    metallic: 0,
  },
  water: {
    slot: 'foundation',
    localRef: 'palette:#718d88',
    name: 'Courtyard reflecting channel',
    roughness: 0.26,
    metallic: 0.08,
  },
};
const pink = [0.75, 0.6, 0.5],
  cream = [0.85, 0.79, 0.62],
  pale = [0.78, 0.7, 0.55],
  brown = [0.32, 0.27, 0.19],
  turquoise = [0.3, 0.43, 0.44];
const stone = [0.64, 0.59, 0.5],
  top = [0.63, 0.59, 0.48];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
const heightAt = (u, spring, rise) => spring + rise * (1 - Math.pow(Math.abs(u), 1.6));
function opening(out, x, y, z, w, spring, rise, tier, slot, color, frame) {
  const n = tier === 2 ? 12 : tier === 1 ? 6 : 4;
  const p = (u, h, l = 0) => [x + w * u, y + h, z + l];
  for (let j = 0; j < n; j++) {
    const a = -1 + (j * 2) / n,
      b = a + 2 / n;
    face(
      out,
      slot,
      [p(a, 0), p(b, 0), p(b, heightAt(b, spring, rise)), p(a, heightAt(a, spring, rise))],
      color,
    );
  }
  if (frame === 0) return;
  const tips = Array.from({ length: n + 1 }, (_, i) => {
    const u = -1 + (i * 2) / n;
    return p(u, heightAt(u, spring, rise), 0.1);
  });
  beamPath(out, 'trim', [p(-1, 0, 0.1), ...tips, p(1, 0, 0.1)], frame, 0.15, cream);
}
const ring = (x, z, y, r, n) => radialRing(y, r, r, n, [x, z]);
function cup(out, x, z, y, r, rise, n) {
  loft(
    out,
    'roof',
    [
      [0, 1],
      [0.52, 0.86],
      [0.9, 0.49],
      [1, 0.2],
    ].map(([level, d]) => ring(x, z, y + rise * level, r * d, n)),
    top,
  );
}
function minaret(out, x, z, y, scale, tier) {
  const n = tier === 2 ? 12 : tier === 1 ? 9 : 6;
  const shaft = [
    [0, 0.87],
    [1.3, 0.81],
    [9.35, 0.6],
    [9.65, 0.8],
    [10.15, 0.87],
    [10.47, 0.58],
    [11.58, 0.54],
  ];
  loft(
    out,
    'plaster',
    (tier === 0 ? shaft.filter((_, i) => i !== 1 && i !== 4) : shaft).map(([h, r]) =>
      ring(x, z, y + h * scale, r * scale, n),
    ),
    cream,
  );
  loft(
    out,
    'roof',
    [
      [11.5, 0.65],
      [12.26, 0.53],
      [13.4, 0.22],
      [13.91, 0.085],
    ].map(([h, r]) => ring(x, z, y + h * scale, r * scale, n)),
    pale,
  );
  if (tier === 2)
    loft(
      out,
      'trim',
      [
        ring(x, z, y + 14.02 * scale, 0.13 * scale, n),
        ring(x, z, y + 14.38 * scale, 0.046 * scale, n),
      ],
      turquoise,
    );
}
function mosque(out, tier) {
  box(out, 'base', [-73, 0, -22], [73, 0.46, 22.6], stone);
  box(out, 'plaster', [-73, 0.45, -21.8], [73, 8.52, 20.75], pink);
  box(out, 'roof', [-73.2, 8.44, -22], [73.2, 8.89, 21.01], top);
  box(out, 'trim', [-73.2, 8.59, 20.83], [73.2, 9.31, 21.26], cream);
  box(out, 'trim', [-73.1, 1.07, 20.74], [73.1, 1.62, 21.03], pale);
  box(out, 'plaster', [-10.65, 0.49, 19.6], [10.65, 15.45, 23.0], pink);
  box(out, 'trim', [-10.92, 14.77, 22.89], [10.92, 15.57, 23.32], cream);
  box(out, 'trim', [-10.3, 1.0, 22.92], [-8.95, 15.2, 23.4], cream);
  box(out, 'trim', [8.95, 1.0, 22.92], [10.3, 15.2, 23.4], cream);
  box(out, 'plaster', [-8.72, 1.74, 23.0], [8.72, 14.2, 23.13], pale);
  opening(out, 0, 1.85, 23.17, 6.02, 6.24, 4.18, tier, 'glass', turquoise, 0.59);
  opening(out, 0, 1.85, 23.33, 3.23, 4.29, 2.73, tier, 'door', brown, 0.28);
  for (const p of [
    [-10.8, 23.5, 8.6, 0.83],
    [10.8, 23.5, 8.6, 0.83],
    [-67.6, 19.3, 7.4, 0.6],
    [67.6, 19.3, 7.4, 0.6],
  ])
    minaret(out, ...p, tier);
  cup(out, 0, 1, 9.2, 8.2, 4.65, tier === 2 ? 20 : tier === 1 ? 12 : 8);
  const rows = tier === 2 ? 4 : tier === 1 ? 2 : 1;
  const count = tier === 2 ? 19 : tier === 1 ? 9 : 4;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const x = -67 + (i * 134) / (count - 1),
        z = -15 + (j * 28) / Math.max(1, rows - 1);
      if (Math.abs(x) < 10 && Math.abs(z - 1) < 8) continue;
      cup(out, x, z, 8.74, Math.abs(x) < 10 ? 2.36 : 2.67, 1.02, tier === 2 ? 8 : 5);
    }
  const perSide = tier === 2 ? 13 : tier === 1 ? 10 : 5;
  for (const side of [-1, 1])
    for (let i = 0; i < perSide; i++) {
      const x = side * (13.85 + (i * 55.9) / perSide),
        w = 19.6 / perSide;
      opening(
        out,
        x,
        2.08,
        20.86,
        w,
        2.79,
        1.62,
        tier,
        'glass',
        i % 3 === 0 ? turquoise : brown,
        tier === 2 ? 0.21 : 0,
      );
    }
  box(out, 'base', [-72, 0, 21.4], [72, 0.32, 76], stone);
  box(out, 'base', [-16, 0, 22.8], [16, 1.5, 28.2], pale);
  for (let k = 0; k < (tier === 0 ? 2 : 6); k++) {
    const n = tier === 0 ? 2 : 6,
      z = 28.2 + (k * 4.1) / n;
    box(
      out,
      'base',
      [-16.4 - 0.13 * k, 0, z],
      [16.4 + 0.13 * k, 1.45 * (1 - k / n), z + 4.1 / n + 0.08],
      pale,
    );
  }
  if (tier === 0) return;
  box(out, 'trim', [-1.86, 0.31, 35.9], [1.86, 0.53, 72], cream);
  box(out, 'water', [-1.57, 0.53, 36.15], [1.57, 0.57, 71.7], [0.4, 0.54, 0.52]);
  if (tier !== 2) return;
  for (const x of [-8.3, 8.3]) {
    const z = 23.29;
    box(out, 'trim', [x - 0.11, 2.0, z], [x + 0.11, 13.98, z + 0.16], cream);
    box(out, 'glass', [x - 0.53, 12.11, z], [x + 0.53, 13.05, z + 0.18], turquoise);
  }
}
export const buildModel = (out) => mosque(out, 2);
export const buildDistrict = (out) => mosque(out, 1);
export const buildSkyline = (out) => mosque(out, 0);
