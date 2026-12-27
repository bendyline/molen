import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** North concert lobby and screened opera hall in Quanzhou. */
import {
  loft,
  radialRing,
  beam,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
export const surfaces = {
  band: { slot: 'wall', graph: 'metal_painted', metallic: 0.21, roughness: 0.6 },
  lip: { slot: 'trim', graph: 'metal_painted', metallic: 0.21, roughness: 0.62 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.18, roughness: 0.35 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.87 },
};
// Local frame from OSM way 705652320. Keep the taper at both ends.
const plan = [
  [-19, 72],
  [23, 62],
  [27, 49],
  [26, -69],
  [-10, -65],
  [-27, -54],
  [-36, -30],
  [-35, 54],
  [-30, 63],
];
const pale = rgb('cfcfc7'),
  metal = rgb('959ba3'),
  shadow = rgb('536471'),
  stone = rgb('9c9a97'),
  warm = rgb('91484a');
const ring = (y, s) => plan.map(([x, z]) => [x * s, y, z * s]);
function build(out, n, divisions) {
  loft(out, 'base', [ring(-2, 1.02), ring(2, 1.02)], stone);
  loft(out, 'glazing', [ring(1.99, 0.975), ring(33, 0.975)], shadow);
  loft(out, 'roof', [ring(32.95, 1.01), ring(35.8, 0.997)], pale);
  const cylinder = (y, s) => radialRing(y, 15 * s, 14 * s, n, [-4, 60]);
  loft(out, 'glazing', [cylinder(1.9, 1), cylinder(34.6, 1)], warm);
  loft(out, 'roof', [cylinder(34.5, 1.01), cylinder(35.2, 0.99)], metal);
  for (let j = 0; j < 7; j++) {
    const y = 4.6 + j * 4.15;
    loft(
      out,
      'band',
      [ring(y, 0.95), ring(y + 0.3, 1.004), ring(y + 3.15, 1), ring(y + 3.25, 0.95)],
      j % 2 === 0 ? metal : rgb('9da1a7'),
      { cap: false },
    );
    if (divisions === 0) continue;
    loft(
      out,
      'lip',
      [
        cylinder(y, 0.99),
        cylinder(y + 0.05, 1.02),
        cylinder(y + 0.36, 1.02),
        cylinder(y + 0.42, 0.99),
      ],
      shadow,
      { cap: false },
    );
    const a = ring(y + 1.5, 1.005);
    for (let i = 0; i < a.length; i++) {
      const p = a[i],
        q = a[(i + 1) % a.length];
      const count = Math.ceil(Math.hypot(p[0] - q[0], p[2] - q[2]) / divisions);
      const at = (t) => p.map((v, k) => v + (q[k] - v) * t);
      for (let k = 0; k < count; k++) {
        const point = at((k + 0.1) / count),
          end = at((k + 0.61) / count);
        end[1] += 0.61;
        beam(out, 'lip', point, end, 0.15, 0.16, pale);
      }
    }
  }
  if (divisions) {
    for (let i = 0; i < 2 * n; i++) {
      const angle = (Math.PI * i) / (2 * n - 1),
        x = -4 + 15 * Math.cos(angle),
        z = 60 + 14 * Math.sin(angle);
      beam(out, 'lip', [x, 2, z], [x, 34.6, z], 0.12, 0.12, metal);
    }
  }
  for (let i = 0; i < 10; i += divisions ? 1 : 5)
    box(out, 'base', [-15, -2, 69], [8, 2 - i * 0.2, 80 - i * 0.58], stone);
}
export const { buildSkyline, buildDistrict, buildStreet, buildCloseup } = outwardLevels({
  buildSkyline: (out) => build(out, 10, 0),
  buildDistrict: (out) => build(out, 20, 21),
  buildStreet: (out) => build(out, 36, 5),
  buildCloseup: (out) => build(out, 64, 3.5),
});
