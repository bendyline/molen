/** Crystalline shaft and the two street-side podium plazas of Portside Tower. */
import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.57 },
  glass: {
    slot: 'window',
    localRef: 'palette:#577788',
    name: 'Blue and slate curtain wall',
    roughness: 0.34,
  },
};

const colors = {
  concrete: rgb('b3aba0'),
  stone: rgb('d1c4ae'),
  roof: rgb('859493'),
  metal: rgb('869da0'),
  glass: rgb('5b7988'),
  dark: rgb('394f61'),
  clear: rgb('76949d'),
  screen: rgb('526367'),
};

function drum(out, slot, lo, hi, width, depth, corner, center, color) {
  const [x, z] = center;
  loft(
    out,
    slot,
    [
      chamferedRectangle(x, lo, z, width, depth, corner),
      chamferedRectangle(x, hi, z, width, depth, corner),
    ],
    color,
  );
}

function shaft(out, detail) {
  const sections = [
    [18.2, 46, 32, 2.3, 0, -2.1],
    [64.4, 45, 31.8, 2.5, 0, -2.4],
    [102.0, 43.7, 31.4, 3.1, -0.5, -2.7],
    [124.8, 42.0, 29.3, 3.63, -1.05, -3.05],
    [135.0, 39.7, 26.4, 4, -1.4, -3.4],
  ];
  const rings = sections.map(([y, w, d, ch, x, z]) => chamferedRectangle(x, y, z, w, d, ch));
  loft(out, 'glass', rings, colors.glass);
  const slot = 'metal';
  const count = [1, 5, 7, 10][detail];
  for (let edge = 0; edge < 8; edge++) {
    const opposite = (edge + 1) % 8;
    const howMany = edge % 2 === 0 ? 0 : count;
    const [ax, , az] = rings[0][edge];
    const [bx, , bz] = rings[0][opposite];
    const dx = bx - ax,
      dz = bz - az;
    const norm = Math.hypot(dx, dz);
    const normal = [-dz / norm, dx / norm];
    for (let j = 1; j <= howMany; j++) {
      const fraction = j / (howMany + 1);
      const points = rings.map((ring) => {
        const from = ring[edge],
          to = ring[opposite];
        return [
          from[0] + (to[0] - from[0]) * fraction + normal[0] * 0.24,
          from[1],
          from[2] + (to[2] - from[2]) * fraction + normal[1] * 0.24,
        ];
      });
      for (let i = 1; i < points.length; i++)
        beam(out, slot, points[i - 1], points[i], 0.12, 0.12, colors.metal);
    }
  }
  const spacing = [18, 9, 4.0, 3.58][detail];
  for (let y = 22.0; y < 134.5; y += spacing) {
    const i = sections.findIndex((section) => section[0] > y);
    if (i < 1) continue;
    const lo = sections[i - 1],
      hi = sections[i];
    const fraction = (y - lo[0]) / (hi[0] - lo[0]);
    const [, w, d, ch, x, z] = lo.map((number, j) => number + (hi[j] - number) * fraction);
    drum(out, 'metal', y - 0.048, y + 0.048, w + 0.34, d + 0.34, ch, [x, z], colors.dark);
  }
  drum(out, 'roof', 134.94, 136.24, 40.04, 26.64, 4, [-1.4, -3.4], colors.roof);
  drum(out, 'metal', 136.0, 139, 24.4, 13.5, 1.05, [-2.9, -5.1], colors.screen);
}

function podium(out, detail) {
  box(out, 'concrete', [-32, -3.2, -24], [32, 0.15, 23.5], colors.concrete);
  box(out, 'glass', [-25.8, 0.15, -19.35], [25.8, 6.7, 18.75], colors.dark);
  for (const z of [-1, 1]) {
    const line = 18.82 * z;
    box(out, 'glass', [-15.5, 0.35, line - 0.38], [15.5, 6.65, line + 0.38], colors.clear);
    box(out, 'stone', [-19.0, 6.48, line - 2.85], [19.0, 7.1, line + 2.85], colors.stone);
    for (const x of [-24, -16, -8, 0, 8, 16, 24]) {
      if (x === 0) continue;
      box(
        out,
        'stone',
        [x - 0.23, 0.12, line + z * 1.5 - 0.28],
        [x + 0.23, 6.65, line + z * 1.5 + 0.28],
        colors.stone,
      );
    }
  }
  drum(out, 'metal', 7.1, 18.5, 59.5, 42.4, 1.8, [0, -0.4], colors.screen);
  for (let y = 8.0; y < 18.45; y += detail ? 1.85 : 3.7)
    drum(out, 'stone', y - 0.28, y + 0.28, 60.2, 43.1, 2.1, [0, -0.4], colors.stone);
  if (detail >= 2) {
    for (let x = -23; x <= 23; x += 2.75) {
      box(out, 'metal', [x - 0.09, 7.14, 21.0], [x + 0.09, 18.32, 21.12], colors.metal);
      box(out, 'metal', [x - 0.09, 7.14, -21.92], [x + 0.09, 18.32, -21.8], colors.metal);
    }
  }
  box(out, 'concrete', [25.5, -1.2, -12], [31.5, 0.31, 6], colors.concrete);
}

function build(out, detail) {
  podium(out, detail);
  shaft(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
