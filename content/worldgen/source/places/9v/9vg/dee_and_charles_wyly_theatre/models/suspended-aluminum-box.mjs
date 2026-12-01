/** Vertically stacked Wyly Theatre and its raised silver tube skin. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  siding: { graph: 'metal_painted', slot: 'wall', metallic: 0.43, roughness: 0.55 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.64 },
  grade: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Wyly transparent stage level',
    slot: 'window',
    metallic: 0.23,
    roughness: 0.25,
  },
};
const aluminum = [0.66, 0.69, 0.68],
  dark = [0.4, 0.43, 0.42],
  steel = [0.48, 0.52, 0.5];
const concrete = [0.52, 0.53, 0.48],
  glazing = [0.18, 0.28, 0.31],
  pale = [0.69, 0.69, 0.64];
const tint = (v, f) => v.map((x) => x * f);
const sides = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const pt = (side, x, y, z) => [side[1] * x + side[0] * z, y, -side[0] * x + side[1] * z];
function surface(out, key, pts, n, color) {
  const p =
    normalFor(...pts.slice(0, 3)).reduce((sum, x, i) => sum + x * n[i], 0) >= 0
      ? pts
      : [...pts].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function sheath(out, tier) {
  const width = 13.7,
    depth = 12.8;
  box(out, 'siding', [-width, 9.48, -depth], [width, 37.84, depth], dark);
  box(
    out,
    'siding',
    [-width - 0.12, 37.84, -depth - 0.08],
    [width + 0.12, 38.1, depth + 0.08],
    aluminum,
  );
  const n = [18, 44, 89][tier];
  for (let s = 0; s < sides.length; s++) {
    const side = sides[s],
      half = s % 2 === 0 ? width : depth,
      z = s % 2 === 0 ? depth : width;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        x = -half + 2 * half * t;
      const variation = Math.sin(i * 0.62 + s * 2.1) * 0.42 + 0.54 * Math.sin(i * 1.22 + 0.7);
      const top = 37.83 - 0.6 * (0.5 + 0.5 * Math.sin(t * 15.91 + s)) * (i % 8 === 0 ? 1 : 0.2);
      const cut = 1.28 + 0.82 * Math.abs(Math.sin(t * 14.35 + s + 0.32)) + 0.6 * Math.cos(i * 3.6);
      const foot =
        9.24 + cut + (t > 0.51 && t < 0.78 ? 1.8 * Math.sin(((t - 0.51) / 0.27) * Math.PI) : 0);
      const r = [0.11, 0.089, 0.076][tier] * (0.88 + 0.12 * (i % 4));
      tube(
        out,
        'siding',
        pt(side, x, foot, z + r * 0.78),
        pt(side, x, top, z + r * 0.78),
        r,
        tint(aluminum, 0.91 + 0.062 * ((i + s) % 4) + variation * 0.04),
        [3, 4, 5][tier],
      );
      if (tier === 2 && i % 5 === 1) {
        tube(
          out,
          'frame',
          pt(side, x + 0.094, 10.04, z + r * 0.82),
          pt(side, x + 0.094, foot + 0.13, z + r * 0.82),
          r * 0.68,
          steel,
          3,
        );
      }
    }
    if (tier === 0) continue;
    const arch = (x, y) => pt(side, x, y, z + 0.089);
    const dir = [side[0], 0, side[1]];
    surface(
      out,
      'frame',
      [arch(-half, 10.0), arch(half, 10.0), arch(half, 10.22), arch(-half, 10.22)],
      dir,
      steel,
    );
  }
}
function theater(out, tier) {
  box(out, 'grade', [-14.72, 0, -14.44], [14.72, 0.52, 14.42], concrete);
  box(out, 'glass', [-11.2, 0.52, -10.32], [11.2, 9.4, 10.33], glazing);
  box(out, 'frame', [-13.75, 9.1, -12.87], [13.75, 9.52, 12.87], steel);
  box(out, 'grade', [-10.82, 0, 10.31], [10.85, 0.34, 18.92], pale);
  const top = [
    [-15.1, 0.52, 12.65],
    [-10.8, 0.55, 11.91],
    [8.95, 1.52, 18.55],
    [-15.1, 1.52, 18.55],
  ];
  surface(out, 'grade', top, [0, 1, 0], concrete);
  if (tier > 0) {
    for (const x of [-10.45, -7.01, -3.37, 0.05, 3.52, 7.05, 10.58]) {
      box(out, 'frame', [x - 0.078, 0.51, 10.35], [x + 0.078, 9.1, 10.53], steel);
    }
    box(out, 'frame', [-11.18, 4.29, 10.36], [11.19, 4.45, 10.52], steel);
    box(out, 'frame', [-11.2, 8.13, 10.36], [11.2, 8.3, 10.52], steel);
  }
}
function build(out, tier) {
  theater(out, tier);
  sheath(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
