import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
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
// The current occupied outline includes end bays beyond the published 56.24 m hall.
const hx = 36.7,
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
  box(out, 'wall', [-6.2, 0.4, 2.5], [6.2, 12.58, 10.8], red);
  box(out, 'trim', [-6.4, 11.88, 2.27], [6.4, 12.2, 11.03], band);
  box(out, 'wall', [-6.1, 12.56, 2.19], [6.1, 12.82, 10.94], darkRed);
  for (const side of [-1, 1]) {
    const x = side * 35.4;
    box(out, 'wall', [x - 1.23, 5.38, 2.57], [x + 1.23, 10.63, 5.61], darkRed);
    box(out, 'trim', [x - 1.39, 10.58, 2.4], [x + 1.39, 10.9, 5.79], band);
    for (let i = 0; i < 7; i++) {
      const xx = side * (8.21 + i * 4.02);
      portal(
        out,
        xx,
        0.45,
        4.78,
        2.01,
        1.5,
        2.17,
        3.53,
        5.13,
        tier === 2 ? 13 : tier === 1 ? 8 : 3,
        tier,
      );
      if (tier)
        for (const j of [-1, 1]) {
          inset(out, xx + j * 0.75, 6.22, 5.205, 0.89, 1.69, 1, tier);
          inset(out, xx + j * 0.75, 6.22, -5.202, 0.89, 1.69, -1, tier);
        }
    }
  }
  box(out, 'base', [-6.36, 0, 5.37], [6.36, 0.41, 11.04], grey);
  box(out, 'trim', [-6.27, 5.2, 5.46], [6.27, 5.45, 11.01], band);
  for (const side of [-1, 1]) {
    const x = side * 4;
    inset(out, x, 0.44, 10.85, 2.8, 2.85, 1, 0);
    quad4(
      out,
      'shade',
      [x - 1.4, 3.23, 10.87],
      [x + 1.4, 3.23, 10.87],
      [x + 0.57, 4.35, 10.87],
      [x - 0.57, 4.35, 10.87],
      shadow,
    );
    if (tier) {
      inset(out, x, 7, 10.84, 1.6, 2, 1, tier);
      const bx = side * 9.5;
      box(out, 'trim', [bx - 2.9, 5.48, 5.1], [bx + 2.9, 5.7, 6.48], band);
      box(out, 'roof', [bx - 3, 8.29, 5.1], [bx + 3, 8.55, 6.57], tile);
      box(out, 'trim', [bx - 2.92, 6.55, 6.35], [bx + 2.92, 6.72, 6.48], grey);
      for (let i = -4; i <= 4; i++) {
        const u = bx + i * 0.69;
        box(out, 'trim', [u - 0.055, 5.66, 6.3], [u + 0.055, i % 2 === 0 ? 8.34 : 6.6, 6.41], grey);
      }
    }
  }
  // Three visible faces of the projecting stair turret carry pointed lights.
  profile(
    out,
    [
      [0, 1.92, 1.92],
      [5.25, 1.92, 1.92, 'wall', red],
      [5.45, 2.03, 2.03, 'trim', band],
      [5.65, 1.92, 1.92, 'wall', red],
      [12.85, 1.92, 1.92, 'wall', red],
      [13.25, 2.04, 2.04, 'trim', band],
      [13.5, 1.86, 1.86, 'wall', red],
      [14.05, 1.72, 1.72, 'roof', tile],
      [14.7, 1.13, 1.13, 'roof', tile],
      [15.1, 0.12, 0.12, 'roof', tile],
    ],
    8,
    [0, 10.8],
  );
  if (tier)
    for (const y of [1.25, 6.7])
      for (const angle of [-0.785, 0, 0.785]) {
        const point = (u, v) => [
          Math.sin(angle) * 1.94 + u * Math.cos(angle),
          y + v,
          10.8 + Math.cos(angle) * 1.94 - u * Math.sin(angle),
        ];
        quad4(
          out,
          'shade',
          point(-0.44, 0),
          point(0.44, 0),
          point(0.44, 2.1),
          point(-0.44, 2.1),
          shadow,
        );
        quad4(
          out,
          'shade',
          point(-0.44, 2.1),
          point(0.44, 2.1),
          point(0.16, 2.5),
          point(-0.16, 2.5),
          shadow,
        );
      }
}

export const buildMaster = (out) => main(out, 2);
export const buildDistrict = (out) => main(out, 1);
export const buildSkyline = (out) => main(out, 0);
