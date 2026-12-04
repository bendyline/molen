/** Shallow 220-metre dome, its triangular panels and low perimeter access volumes. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.8 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.14, roughness: 0.61 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.42, roughness: 0.56 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed dome entrance glazing',
    slot: 'window',
    metallic: 0.24,
    roughness: 0.3,
  },
};
const tau = 2 * Math.PI;
const pale = [0.81, 0.82, 0.8],
  white = [0.86, 0.86, 0.82],
  gray = [0.66, 0.69, 0.66];
const glass = [0.33, 0.42, 0.45],
  trim = [0.57, 0.6, 0.59];
const tint = (c, f) => c.map((v) => v * f);
function triangle(out, slot, a, b, c, col) {
  const n = normalFor(a, b, c);
  const p = n[1] >= 0 ? [a, b, c] : [a, c, b];
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    col,
  );
}
function shell(out, tier) {
  const sides = [28, 61, 112][tier],
    rings = [5, 14, 27][tier];
  const radius = 109.37,
    rise = 41.125,
    sphere = (radius * radius + rise * rise) / (2 * rise);
  const angle = Math.asin(radius / sphere);
  const p = (row, i) => {
    const a = ((i + 0.5 * (row % 2)) * tau) / sides;
    const sweep = (row * angle) / rings;
    const r = sphere * Math.sin(sweep);
    return [r * Math.cos(a), 46 - sphere * (1 - Math.cos(sweep)), r * Math.sin(a)];
  };
  for (let i = 0; i < sides; i++) {
    triangle(out, 'roof', [0, 46, 0], p(1, i), p(1, i + 1), pale);
    for (let row = 1; row < rings; row++) {
      const a = p(row, i),
        b = p(row, i + 1),
        c = p(row + 1, i + 1),
        d = p(row + 1, i);
      const low = tint(pale, 0.96 + 0.012 * ((i + 2 * row) % 5)),
        high = tint(white, 0.94 + 0.012 * ((2 * i + row) % 5));
      if (row % 2) {
        triangle(out, 'roof', a, b, c, low);
        triangle(out, 'roof', a, c, d, high);
      } else {
        triangle(out, 'roof', a, b, d, low);
        triangle(out, 'roof', b, c, d, high);
      }
    }
  }
}
function belt(out, tier) {
  const rings = [
    [0, 110, 110, 'base', gray],
    [0.64, 110, 110, 'base', gray],
    [0.79, 109.7, 109.7, 'wall', pale],
    [4.08, 109.55, 109.55, 'wall', pale],
    [4.31, 109.8, 109.8, 'trim', trim],
    [4.89, 109.39, 109.39, 'wall', white],
  ];
  profile(out, tier === 0 ? [rings[0], rings[1], rings[3], rings[5]] : rings, [24, 58, 105][tier]);
}
function pavilion(out, ang, dist, w, dep, tier) {
  const p = (x, y, z) => [
    x * Math.cos(ang) + z * Math.sin(ang),
    y,
    z * Math.cos(ang) - x * Math.sin(ang),
  ];
  const facade = {
    addQuad: (slot, ref, pts, n, uv, c) =>
      out.addQuad(
        slot,
        ref,
        pts.map((v) => p(...v)),
        p(...n),
        uv,
        c,
      ),
  };
  box(
    facade,
    'base',
    [-w / 2 - 0.65, 0, dist - 1.1],
    [w / 2 + 0.65, 0.38, dist + dep + 1.62],
    gray,
  );
  box(facade, 'wall', [-w / 2, 0.38, dist], [w / 2, 6.5, dist + dep], pale);
  box(
    facade,
    'roof',
    [-w / 2 - 0.68, 6.49, dist - 0.25],
    [w / 2 + 0.68, 6.9, dist + dep + 0.76],
    white,
  );
  box(
    facade,
    'glass',
    [-w / 2 + 2.2, 1.09, dist + dep - 0.05],
    [w / 2 - 2.2, 4.85, dist + dep + 0.11],
    glass,
  );
  if (tier > 0) {
    const count = tier === 1 ? 4 : 8;
    for (let i = 0; i < count; i++) {
      const x = ((i + 1) * w) / (count + 1) - w / 2;
      box(
        facade,
        'trim',
        [x - 0.058, 1.08, dist + dep + 0.108],
        [x + 0.058, 4.88, dist + dep + 0.19],
        trim,
      );
    }
  }
}
function build(out, tier) {
  belt(out, tier);
  shell(out, tier);
  for (const a of [-Math.PI / 2, Math.PI / 2]) pavilion(out, a, 106, 29.8, 16.8, tier);
  for (const a of [-0.58, 0.57, 2.66]) pavilion(out, a, 106, 19.1, 7.8, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
