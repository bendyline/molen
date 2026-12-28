/** Low elongated shabestan, central iwan and the assembly court elevation. */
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
};
const pink = [0.85, 0.64, 0.39],
  cream = [0.85, 0.79, 0.62],
  pale = [0.9, 0.86, 0.73],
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
      [12.26, 0.73],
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
        ring(x, z, y + 13.83 * scale, 0.13 * scale, n),
        ring(x, z, y + 14.38 * scale, 0.046 * scale, n),
      ],
      turquoise,
    );
}
function mosque(out, tier) {
  const x = 12.73;
  box(out, 'base', [-126.15, 0, -6.8], [126.35, 0.64, 7.24], stone);
  box(out, 'plaster', [-125.95, 0.61, -6.59], [126.17, 8.81, 7.04], pale);
  box(out, 'roof', [-126, 8.68, -6.7], [126.21, 9.06, 7.21], top);
  box(out, 'trim', [-126.16, 8.39, 7.01], [126.34, 9.17, 7.42], cream);
  // The forward and rear steps at the iwan fix its offset within the long range.
  box(out, 'base', [4.76, 0, -8.93], [20.78, 0.68, 11.26], stone);
  box(out, 'plaster', [4.89, 0.59, -8.78], [20.56, 14.95, 11.09], pink);
  box(out, 'trim', [4.66, 14.08, 10.97], [20.79, 15.12, 11.49], cream);
  opening(
    out,
    x,
    0.67,
    11.14,
    4.25,
    7.42,
    3.41,
    tier,
    'plaster',
    [0.73, 0.77, 0.77],
    tier ? 0.31 : 0,
  );
  opening(out, x + 0.73, 0.68, 11.22, 1.81, 3.23, 1.66, tier, 'door', brown, tier ? 0.19 : 0);
  for (const sign of [-1, 1]) {
    minaret(out, x + sign * 7.42, 10.89, 9.12, 0.88, tier);
    if (tier) minaret(out, x + sign * 15.2, 7.06, 5.62, 0.68, tier);
    if (tier) {
      const u = x + sign * 6.02;
      box(out, 'trim', [u - 1.04, 0.71, 11.06], [u + 1.04, 13.9, 11.28], cream);
      for (const base of [1.7, 9.83])
        opening(
          out,
          u,
          base,
          11.33,
          0.72,
          1.58,
          0.82,
          tier,
          'plaster',
          pink,
          tier === 2 ? 0.12 : 0,
        );
      if (sign === 1) box(out, 'trim', [x - 5.18, 12.88, 11.16], [x + 5.18, 13.18, 11.41], pale);
    }
  }
  for (const [a, b, count] of [
    [-125.95, 4.89, 21],
    [20.56, 126.17, 17],
  ]) {
    const width = (b - a) / count;

    for (let j = 0; j < count; j++) {
      const u = a + (j + 0.5) * width;
      opening(
        out,
        u,
        0.73,
        7.11,
        width * 0.364,
        4.15,
        1.87,
        tier,
        'door',
        brown,
        tier === 2 ? 0.24 : 0,
      );
      if (!tier) continue;
      if (tier === 2)
        box(
          out,
          'trim',
          [a + j * width - 0.21, 0.68, 7.01],
          [a + j * width + 0.21, 8.39, 7.26],
          cream,
        );
      // Break up the long blind rear into bays at the arcade rhythm.
      if (tier === 2) {
        const start = a + j * width;
        box(out, 'trim', [start - 0.18, 0.67, -6.76], [start + 0.18, 8.58, -6.56], cream);
        box(out, 'plaster', [u - 1.24, 5.64, -6.67], [u + 1.24, 7.68, -6.54], pink);
      }
      for (const z of tier === 2 ? [-2.84, 3.21] : [0.24])
        cup(out, u, z, 9.01, tier === 2 ? 2.58 : 2.92, 1.19, tier === 2 ? 8 : 5);
    }
  }
  if (!tier) return;
  box(out, 'trim', [4.92, 12.32, 11.08], [20.55, 12.56, 11.32], cream);
  for (let j = 0; j < 3; j++) {
    const z = 11.21 + j * 0.39;
    box(out, 'base', [6.18 - j * 0.14, 0, z], [19.3 + j * 0.14, 0.66 - j * 0.2, z + 0.43], stone);
  }
  loft(out, 'glass', [ring(x, 3.5, 14.92, 0.49, 8), ring(x, 3.5, 16.21, 0.44, 8)], turquoise);
  cup(out, x, 3.5, 16.19, 0.62, 0.43, 8);
}
export const buildModel = (out) => mosque(out, 2);
export const buildDistrict = (out) => mosque(out, 1);
export const buildSkyline = (out) => mosque(out, 0);
