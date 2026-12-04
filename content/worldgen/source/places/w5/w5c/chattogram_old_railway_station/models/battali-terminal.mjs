import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.94 },
};
const red = rgb('a65145'),
  darkRed = rgb('924a42'),
  band = rgb('ba7864');
const tile = rgb('80706b'),
  shadow = rgb('50423c'),
  grey = rgb('a5978e');
const hx = 28.12,
  hz = 5.185;

function portal(out, x, y, z, half, r, shoulder, crown, cap, steps, tier) {
  box(out, 'wall', [x - half, y, z - 0.41], [x - r, cap, z + 0.41], red);
  box(out, 'wall', [x + r, y, z - 0.41], [x + half, cap, z + 0.41], red);
  const edge = (i, q = 0) => {
    const u = (2 * i) / steps - 1;
    return [
      x + (r + q) * u,
      y + shoulder + (crown - shoulder + q) * (1 - Math.pow(Math.abs(u), 1.55)),
    ];
  };
  for (let i = 0; i < steps; i++) {
    const p = edge(i),
      q = edge(i + 1);
    const front = z + 0.41,
      back = z - 0.41;
    quad4(out, 'wall', [...p, front], [...q, front], [q[0], cap, front], [p[0], cap, front], red);
    quad4(out, 'wall', [...q, back], [...p, back], [p[0], cap, back], [q[0], cap, back], darkRed);
    quad4(out, 'trim', [...p, back], [...q, back], [...q, front], [...p, front], band);
    if (tier === 2) {
      const a = edge(i, 0.2),
        b = edge(i + 1, 0.2),
        f = front + 0.018;
      quad4(out, 'trim', [...p, f], [...q, f], [...b, f], [...a, f], band);
    }
  }
}

function inset(out, x, y, z, w, h, side, tier) {
  box(out, 'shade', [x - w / 2, y, z - 0.022], [x + w / 2, y + h, z + 0.022], shadow);
  if (tier === 2) {
    box(out, 'trim', [x - w / 2 - 0.09, y - 0.12, z - 0.04], [x + w / 2 + 0.09, y, z + 0.07], band);
    box(out, 'trim', [x - 0.04, y, z - 0.044], [x + 0.04, y + h, z + 0.046], band);
    const sign = Math.sign(side);
    box(
      out,
      'roof',
      [x - w / 2 - 0.14, y + h + 0.07, z - 0.02],
      [x + w / 2 + 0.14, y + h + 0.23, z + 0.02 + 0.32 * (sign === 1)],
      tile,
    );
  }
}

function main(out, tier) {
  box(out, 'base', [-hx - 0.42, 0, -hz - 0.21], [hx + 0.42, 0.45, hz + 0.56], grey);
  box(out, 'wall', [-hx, 0.45, -hz], [hx, 5.13, 3.34], darkRed);
  box(out, 'wall', [-hx, 5.13, -hz], [hx, 9.26, hz], red);
  box(out, 'trim', [-hx - 0.14, 5.12, -hz - 0.04], [hx + 0.14, 5.38, hz + 0.22], band);
  box(out, 'trim', [-hx - 0.17, 8.94, -hz - 0.16], [hx + 0.17, 9.3, hz + 0.17], band);
  box(out, 'roof', [-hx - 0.03, 9.12, -hz - 0.09], [hx + 0.03, 9.42, hz + 0.06], tile);
  box(out, 'wall', [-3.5, 0.45, 2.5], [3.5, 12.58, 5.52], red);
  box(out, 'trim', [-3.73, 11.88, 2.27], [3.73, 12.2, 5.73], band);
  box(out, 'wall', [-2.9, 12.56, 2.19], [2.9, 13.18, 5.82], darkRed);
  for (const side of [-1, 1]) {
    const x = side * 26.92;
    box(out, 'wall', [x - 1.23, 5.38, 2.57], [x + 1.23, 10.63, 5.61], darkRed);
    box(out, 'trim', [x - 1.39, 10.58, 2.4], [x + 1.39, 10.9, 5.79], band);
    for (let i = 0; i < 5; i++) {
      const xx = side * (5.93 + i * 4.31);
      portal(
        out,
        xx,
        0.45,
        4.78,
        2.155,
        1.45,
        2.17,
        3.53,
        5.13,
        tier === 2 ? 13 : tier === 1 ? 8 : 4,
        tier,
      );
      if (tier)
        for (const j of [-1, 1]) {
          inset(out, xx + j * 0.75, 6.22, 5.205, 0.89, 1.69, 1, tier);
          inset(out, xx + j * 0.75, 6.22, -5.202, 0.89, 1.69, -1, tier);
        }
    }
  }
  const n = tier ? 11 : 5;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    const center = [0, 2.95, 5.55],
      p = [1.6 * Math.cos(a), 2.95 + 1.2 * Math.sin(a), 5.55],
      q = [1.6 * Math.cos(b), 2.95 + 1.2 * Math.sin(b), 5.55];
    tri(out, 'shade', center, p, q, shadow);
  }
  box(out, 'shade', [-1.6, 0.45, 5.527], [1.6, 2.95, 5.563], shadow);
  box(out, 'trim', [-2.63, 5.5, 5.44], [2.63, 5.8, 6.35], band);
  if (tier) for (const xx of [-1.52, 0, 1.52]) inset(out, xx, 8.53, 5.54, 0.82, 2.38, 1, tier);
  profile(
    out,
    [
      [13.18, 1.51, 1.25],
      [13.47, 1.65, 1.34, 'trim', band],
      [14.02, 1.28, 1.09, 'roof', tile],
      [14.55, 0.66, 0.6, 'roof', tile],
      [14.92, 0.15, 0.15, 'roof', tile],
    ],
    tier === 2 ? 14 : 8,
    [0, 4.05],
  );
}

export const buildMaster = (out) => main(out, 2);
export const buildDistrict = (out) => main(out, 1);
export const buildSkyline = (out) => main(out, 0);
