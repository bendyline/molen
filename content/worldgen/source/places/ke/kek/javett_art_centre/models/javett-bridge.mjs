/** Pretoria art centre, faceted vault and perforated Lynnwood Road gallery bridge. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  gallery: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.88 },
  screen: { graph: 'concrete_plain', slot: 'trim', metallic: 0, roughness: 0.79 },
  floor: { graph: 'stone_travertine', slot: 'foundation', metallic: 0, roughness: 0.86 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.84 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'gallery glass',
    slot: 'window',
    metallic: 0.11,
    roughness: 0.24,
  },
};
const concrete = [0.59, 0.57, 0.51],
  white = [0.75, 0.75, 0.7],
  ground = [0.54, 0.51, 0.44],
  roof = [0.47, 0.49, 0.45];
const window = [0.14, 0.25, 0.27],
  gray = [0.31, 0.35, 0.35];
const tint = (c, f) => c.map((x) => x * f);
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
function plate(out, key, points, dir, tint) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), tint);
}
function mountain(out) {
  const lower = [
    [-36, 0, -30],
    [-17, 0, -42],
    [0, 0, -38],
    [6, 0, -22],
    [2, 0, -7],
    [-14, 0, -2],
    [-32, 0, -9],
  ];
  const upper = [
    [-31, 11, -25],
    [-15, 17, -35],
    [-3, 13, -31],
    [1, 16, -20],
    [-1, 12, -8],
    [-17, 16, -5],
    [-29, 18, -10],
  ];
  const peak = [-20.8, 26.4, -22.7];
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    const mid = lerp(lower[i], lower[j], 0.5),
      dir = [mid[0] + 16, 0, mid[2] + 21];
    plate(
      out,
      'gallery',
      [lower[i], lower[j], upper[j]],
      dir,
      tint(concrete, 0.9 + 0.061 * (i % 4)),
    );
    plate(
      out,
      'gallery',
      [lower[i], upper[j], upper[i]],
      dir,
      tint(concrete, 0.98 + 0.043 * ((i + 1) % 4)),
    );
    plate(
      out,
      'gallery',
      [peak, upper[i], upper[j]],
      [0, 1, 0],
      tint(concrete, 0.94 + 0.047 * ((i + 2) % 4)),
    );
  }
}
function cutScreen(out, q, sign, kind) {
  const center = q.reduce((sum, p) => sum.map((v, i) => v + p[i] / 4), [0, 0, 0]);
  const h = q.map((p, i) => lerp(center, lerp(p, q[(i + 1) % 4], 0.5), kind ? 0.61 : 0.46));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const patches = [
      [q[i], q[j], h[i]],
      [q[j], h[j], h[i]],
    ];
    for (const patch of patches) {
      plate(out, 'screen', patch, [sign, 0, 0], white);
      plate(
        out,
        'screen',
        patch.map(([x, y, z]) => [x - sign * 0.095, y, z]),
        [-sign, 0, 0],
        tint(white, 0.85),
      );
    }
  }
}
function bridge(out, columns, tier) {
  const z0 = 5.4,
    z1 = 50.2;
  const h0 = 6.85,
    h1 = 11.4;
  const bounds = [-5.75, 5.75];
  box(out, 'gallery', [bounds[0], 6.15, z0], [bounds[1], h0, z1], gray);
  const yRoof = (z) => 12.25 + 0.072 * (z - z0);
  const left = (x) => [x, yRoof(z0), z0];
  const far = (x) => [x, yRoof(z1), z1];
  plate(out, 'roof', [left(-7.75), left(7.88), far(6.35), far(-6.35)], [0, 1, 0], roof);
  plate(
    out,
    'screen',
    [left(-7.75), left(7.88), far(6.35), far(-6.35)].map(([x, y, z]) => [x, y - 0.31, z]),
    [0, -1, 0],
    white,
  );
  for (const sign of [-1, 1]) {
    const x = sign * 6.45;
    const end = tier === 0 ? 2 : 4;
    for (let i = 0; i < columns; i++) {
      const a = z0 + (i * (z1 - z0)) / columns,
        b = z0 + ((i + 1) * (z1 - z0)) / columns;
      for (let j = 0; j < end; j++) {
        const lo = h0 + (j * (h1 - h0)) / end,
          hi = h0 + ((j + 1) * (h1 - h0)) / end;
        cutScreen(
          out,
          [
            [x, lo, a],
            [x, lo, b],
            [x, hi, b],
            [x, hi, a],
          ],
          sign,
          (i + j) % 3 !== 0,
        );
      }
      const xBack = x - sign * 1.3;
      plate(
        out,
        'glazing',
        [
          [xBack, h0, a],
          [xBack, h0, b],
          [xBack, yRoof(b) - 0.8, b],
          [xBack, yRoof(a) - 0.8, a],
        ],
        [sign, 0, 0],
        tint(window, 0.94 + 0.052 * (i % 3)),
      );
      if (tier === 2) {
        box(out, 'gallery', [x - 0.055, h0, a - 0.06], [x + 0.055, yRoof(a) - 0.3, a + 0.06], gray);
      }
    }
  }
  const roofPatch = [
    [-8, 12.24, 35],
    [-8, 14.71, 53],
    [2, 13.89, 59],
    [10, 12.69, 50],
    [11, 11.85, 35],
  ];
  for (let i = 1; i + 1 < roofPatch.length; i++)
    plate(out, 'screen', [roofPatch[0], roofPatch[i], roofPatch[i + 1]], [0, 1, 0], white);
  box(out, 'floor', [-13.3, 0, 49], [13.6, 6.23, 66], ground);
  box(out, 'gallery', [-10.2, 6.2, 51.5], [10.1, 7.04, 60.4], concrete);
}
function build(out, tier) {
  const footprint = [
    [-35, -11],
    [-30, -36],
    [25, -39],
    [39, -28],
    [38, 0],
    [16, 13],
    [-23, 12],
  ];
  prism(out, 'floor', footprint, 0, 0.34, ground);
  prism(
    out,
    'gallery',
    [
      [0, -37],
      [25, -38.8],
      [37, -25],
      [37, -4],
      [21, 4],
      [3, 2],
    ],
    0.34,
    14.7,
    concrete,
  );
  box(out, 'roof', [3.1, 14.43, -35.7], [25.6, 15.2, -6.9], roof);
  mountain(out);
  box(out, 'gallery', [-11.5, 8.3, -9.8], [31.8, 12.8, 12.1], concrete);
  box(out, 'roof', [-11.9, 12.73, -10.4], [32.2, 13.34, 12.56], roof);
  box(out, 'glazing', [-10.5, 0.34, -3.4], [23.4, 8.39, 9.45], window);
  box(out, 'floor', [-10.5, 0.34, 9.5], [25.1, 0.75, 13.4], ground);
  const mullions = tier === 0 ? 4 : tier === 1 ? 9 : 14;
  for (let j = 0; j <= mullions; j++) {
    const x = -10.5 + (j * 33.9) / mullions;
    box(out, 'screen', [x - 0.057, 0.35, 9.46], [x + 0.057, 8.39, 9.57], tint(white, 0.76));
  }
  bridge(out, tier === 0 ? 7 : tier === 1 ? 12 : 25, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
