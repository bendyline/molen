/** The pale fluted shaft and low plaza steps of Tugu Pahlawan. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  masonry: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.87 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  tip: { graph: 'metal_painted', slot: 'trim', metallic: 0.46, roughness: 0.55 },
};
const ivory = [0.83, 0.81, 0.74],
  cream = [0.77, 0.75, 0.68],
  dark = [0.44, 0.46, 0.42],
  gold = [0.68, 0.56, 0.3];
const tau = 2 * Math.PI;
const tint = (v, f) => v.map((x) => x * f);
const rows = [
  [2.46, 1.55],
  [3.12, 1.5],
  [4.3, 1.46],
  [8.0, 1.366],
  [13.2, 1.245],
  [18.38, 1.105],
  [24, 0.986],
  [29.35, 0.859],
  [34.1, 0.755],
  [37.5, 0.662],
  [39.27, 0.598],
  [40.13, 0.47],
  [40.67, 0.32],
  [41.03, 0.135],
  [41.15, 0.031],
];
function shaft(out, tier) {
  const n = [20, 40, 80][tier];
  const source =
    tier === 0 ? rows.filter((_, i) => i === 0 || i === 1 || i % 3 === 0 || i > 11) : rows;
  const at = (a, y, r) => {
    const flutes = 1 - 0.073 * (1 - Math.cos(10 * a));
    return [r * flutes * Math.cos(a), y, r * flutes * Math.sin(a)];
  };
  for (let j = 0; j < source.length - 1; j++) {
    const [y, r] = source[j],
      [z, s] = source[j + 1];
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        b = ((i + 1) * tau) / n;
      const p = [at(b, y, r), at(a, y, r), at(a, z, s), at(b, z, s)];
      const key = y >= 40.13 ? 'tip' : 'masonry';
      const c = key === 'tip' ? gold : tint(ivory, 0.95 + 0.055 * (i % 3));
      quad(out, key, p, normalFor(...p.slice(0, 3)), c);
    }
  }
}
function plinth(out, tier) {
  const rings = [
    [0, 6.72, 6.72, 'base', dark],
    [0.16, 6.72, 6.72, 'base', dark],
    [0.16, 6.17, 6.17, 'base', cream],
    [0.32, 6.17, 6.17, 'base', cream],
    [0.32, 5.61, 5.61, 'base', dark],
    [0.51, 5.61, 5.61, 'base', cream],
    [0.51, 4.15, 4.15, 'base', cream],
    [0.69, 4.15, 4.15, 'base', dark],
    [0.69, 2.71, 2.71, 'base', cream],
    [1.17, 2.65, 2.65, 'base', dark],
    [1.17, 2.38, 2.38, 'base', cream],
    [1.86, 2.29, 2.29, 'masonry', cream],
    [2.1, 2.25, 2.25, 'masonry', ivory],
    [2.1, 1.88, 1.88, 'masonry', ivory],
    [2.48, 1.82, 1.82, 'masonry', cream],
    [2.48, 1.54, 1.54, 'masonry', ivory],
  ];
  const selected = tier === 0 ? rings.filter((_, i) => i < 3 || i % 3 !== 0 || i > 12) : rings;
  profile(out, selected, [16, 30, 56][tier], [0, 0]);
}
function build(out, tier) {
  plinth(out, tier);
  shaft(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
