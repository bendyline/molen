/** Westlands office shaft, projecting vertical fins and attached lobby. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Westlands blue curtain wall',
    slot: 'window',
    metallic: 0.24,
    roughness: 0.24,
  },
  fin: { graph: 'metal_painted', slot: 'trim', metallic: 0.29, roughness: 0.54 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.85 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
};
const blue = [0.18, 0.32, 0.4],
  steel = [0.6, 0.66, 0.66],
  shadow = [0.4, 0.46, 0.47];
const concrete = [0.54, 0.57, 0.54],
  gray = [0.59, 0.6, 0.55],
  lobby = [0.16, 0.3, 0.34];
const tint = (v, f) => v.map((x) => x * f);
const facades = [
  { x0: -22, z0: 21.5, x1: 22, z1: 21.5, n: [0, 0, 1] },
  { x0: 22, z0: 21.5, x1: 22, z1: -21.5, n: [1, 0, 0] },
  { x0: 22, z0: -21.5, x1: -22, z1: -21.5, n: [0, 0, -1] },
  { x0: -22, z0: -21.5, x1: -22, z1: 21.5, n: [-1, 0, 0] },
];
function surface(out, key, points, n, color) {
  const dir = normalFor(...points.slice(0, 3));
  const p = dir.reduce((sum, x, i) => sum + x * n[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function shaft(out, tier) {
  const floors = [12, 22, 43][tier],
    bands = [7, 13, 23][tier];
  for (const { x0, z0, x1, z1, n } of facades) {
    const point = (u, y, d = 0) => [
      x0 + (x1 - x0) * u + d * n[0],
      y,
      z0 + (z1 - z0) * u + d * n[2],
    ];
    const panel = (key, a, b, lo, hi, c, d = 0, dir = n) =>
      surface(
        out,
        key,
        [point(a, lo, d), point(b, lo, d), point(b, hi, d), point(a, hi, d)],
        dir,
        c,
      );
    for (let i = 0; i < floors; i++) {
      const y = 10.55 + ((182.6 - 10.55) * i) / floors,
        top = 10.55 + ((182.6 - 10.55) * (i + 1)) / floors;
      const sectors = tier === 2 ? 8 : tier === 1 ? 4 : 1;
      for (let s = 0; s < sectors; s++) {
        const a = s / sectors,
          b = (s + 1) / sectors;
        const c = tint(blue, 0.92 + 0.032 * (s % 4) + 0.029 * (i % 5));
        panel('glass', a, b, y, top, c);
      }
      if (tier > 0) panel('fin', 0, 1, top - 0.108, top, tint(shadow, 0.83), 0.038);
    }
    for (let i = 0; i < bands; i++) {
      const a = (i + 0.11) / bands,
        b = Math.min(0.999, a + (tier === 0 ? 0.023 : 0.0126));
      panel('fin', a, b, 10.61, 183.15, tint(steel, 0.93 + 0.029 * (i % 4)), 0.8);
      if (tier > 0) {
        const tangent = [-n[2], 0, n[0]];
        surface(
          out,
          'fin',
          [
            point(a, 10.61, 0.04),
            point(a, 10.61, 0.8),
            point(a, 183.15, 0.8),
            point(a, 183.15, 0.04),
          ],
          tangent,
          tint(shadow, 0.92),
        );
        surface(
          out,
          'fin',
          [
            point(b, 10.61, 0.04),
            point(b, 10.61, 0.8),
            point(b, 183.15, 0.8),
            point(b, 183.15, 0.04),
          ],
          tangent.map((x) => -x),
          tint(shadow, 0.98),
        );
      }
    }
  }
  box(out, 'roof', [-22.12, 182.5, -21.65], [22.12, 184, 21.65], gray);
}
function podium(out, tier) {
  box(out, 'base', [-29, 0, -27.9], [29.6, 5.85, 28.1], concrete);
  box(out, 'glass', [-21.9, 5.85, -21.4], [21.9, 10.55, 21.4], lobby);
  box(out, 'glass', [-19.8, 5.85, 20.7], [18.4, 13.4, 26.9], tint(lobby, 0.92));
  box(out, 'fin', [-20.85, 13.31, 21.22], [19.42, 14.14, 30.2], steel);
  box(out, 'base', [-33.3, 0, -18.37], [-21.89, 11.23, 17.1], gray);
  box(out, 'glass', [-33.0, 6.88, -17.5], [-21.91, 10.87, 17.25], tint(lobby, 0.95));
  if (tier === 0) return;
  for (const x of [-17.6, -8.75, 0.2, 9.19, 18.23]) {
    box(out, 'fin', [x - 0.16, 5.81, 27.32], [x + 0.16, 13.37, 27.68], shadow);
  }
  for (let i = 0; i < 6; i++) {
    const z = 28.1 + i * 1.32;
    box(out, 'base', [-16, 0, z], [16, 5.85 - i * 0.88, z + 1.32], concrete);
  }
}
function build(out, tier) {
  podium(out, tier);
  shaft(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
