/** Suramadu’s twin stay towers and unequal transition and shore viaducts. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pier: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  concrete: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.86 },
  lane: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.94 },
  edge: { graph: 'metal_painted', slot: 'trim', metallic: 0.29, roughness: 0.62 },
};
const pale = [0.72, 0.73, 0.68],
  footing = [0.51, 0.54, 0.52],
  gray = [0.58, 0.6, 0.57];
const edge = [0.63, 0.66, 0.62],
  asphalt = [0.29, 0.31, 0.3],
  paint = [0.76, 0.76, 0.69];
const southEnd = -2539,
  northEnd = 2899;
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
function deckHeight(x) {
  const u = Math.abs(x);
  if (u <= 409) return 40.55 - 5.85 * (u / 409) * (u / 409);
  if (u >= 1081) return 9.15 - (2.25 * (u - 1081)) / (x < 0 ? 1458 : 1818);
  const f = (u - 409) / 672;
  return 34.7 - 25.55 * f * f * (3 - 2 * f);
}
const at = (x, y, z) => [x, deckHeight(x) + y, z];
function roadPanel(out, key, a, b, top, depth, z0, z1, color) {
  const [p, q, r, s] = [at(a, top, z0), at(b, top, z0), at(b, top, z1), at(a, top, z1)];
  const [v, w, x, y] = [
    at(a, top - depth, z0),
    at(b, top - depth, z0),
    at(b, top - depth, z1),
    at(a, top - depth, z1),
  ];
  for (const ps of [
    [s, r, q, p],
    [v, w, x, y],
    [p, q, w, v],
    [r, s, y, x],
  ]) {
    quad(out, key, ps, normalFor(...ps.slice(0, 3)), color);
  }
}
function deck(out, tier) {
  const a = [6, 11, 21][tier],
    b = [3, 7, 14][tier];
  const section = [southEnd, -1081, -409, 409, 1081, northEnd];
  const xs = section
    .slice(1)
    .flatMap((x, i) => line(section[i], x, i === 2 ? a : b).slice(0, -1))
    .concat(northEnd);
  for (let i = 0; i < xs.length - 1; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    roadPanel(out, 'concrete', a, b, 0, 2.36, -15, 15, gray);
    if (tier === 0) continue;
    roadPanel(out, 'lane', a, b, 0.06, 0.09, -13.38, 13.38, asphalt);
    if (tier === 1) continue;
    for (const z of [-14.88, 14.88]) {
      roadPanel(out, 'edge', a, b, 1.15, 0.24, z - 0.095, z + 0.095, edge);
    }
    if (i % 2 === 0)
      for (const z of [-9.51, -5, 0, 5, 9.51]) {
        const ps = [
          at(a, 0.115, z + 0.058),
          at(b, 0.115, z + 0.058),
          at(b, 0.115, z - 0.058),
          at(a, 0.115, z - 0.058),
        ];
        quad(out, 'lane', ps, normalFor(...ps.slice(0, 3)), paint);
      }
  }
}
function piers(out, tier) {
  for (const [a, b, n] of [
    [southEnd, -1081, 36],
    [-1081, -409, 7],
    [409, 1081, 7],
    [1081, northEnd, 45],
  ]) {
    const controls = line(a, b, n);
    const transition = Math.max(Math.abs(a), Math.abs(b)) <= 1081;
    for (let j = 0; j < controls.length; j++) {
      if (j % [7, 2, 1][tier] !== 0 && j !== n) continue;
      const x = controls[j],
        y = deckHeight(x) - 2.22;
      const w = transition ? 4.45 : 2.78,
        d = transition ? 7.35 : 5.6;
      box(out, 'pier', [x - w, 0, -d], [x + w, y - 0.72, d], footing);
      if (tier > 0)
        box(
          out,
          'concrete',
          [x - w - 0.35, y - 0.77, -d - 1.92],
          [x + w + 0.35, y, d + 1.92],
          gray,
        );
    }
  }
}
function pylon(out, x, tier) {
  for (const sign of [-1, 1]) {
    const z = sign * 12.25;
    box(out, 'pier', [x - 9.5, 0, z - 7.03], [x + 9.5, 6.21, z + 7.03], footing);
    beam(out, 'concrete', [x, 5.87, sign * 15.1], [x, 71.25, sign * 11.05], 7.16, 5.85, pale);
    beam(out, 'concrete', [x, 70.95, sign * 11.05], [x, 143.7, sign * 7.72], 5.54, 4.74, pale);
    box(
      out,
      'concrete',
      [x - 2.6, 143.7, sign * 7.72 - 2.29],
      [x + 2.6, 146, sign * 7.72 + 2.29],
      pale,
    );
  }
  box(out, 'concrete', [x - 4.0, 62.45, -11.75], [x + 4.0, 68.47, 11.75], pale);
  box(out, 'concrete', [x - 3.6, 125.92, -8.62], [x + 3.6, 132.2, 8.62], pale);
  const n = [5, 10, 17][tier];
  for (const sign of [-1, 1])
    for (const edgeSign of [-1, 1])
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          dx = sign * (29 + 153 * t),
          z = 13.2 * edgeSign;
        const high = [x + sign * 2.63, 95.7 + 45.3 * t, edgeSign * (10.03 - 2.22 * t)];
        tube(
          out,
          'edge',
          at(x + dx, 0.27, z),
          high,
          [0.46, 0.33, 0.21][tier],
          edge,
          [3, 4, 6][tier],
        );
      }
}
function build(out, tier) {
  deck(out, tier);
  piers(out, tier);
  pylon(out, -217, tier);
  pylon(out, 217, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
