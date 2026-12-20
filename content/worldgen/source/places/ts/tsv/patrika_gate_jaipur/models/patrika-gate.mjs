import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  pink: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  band: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.88 },
  painted: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  dome: { slot: 'roof', graph: 'plaster_lime', roughness: 0.88 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.94 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const rose = rgb('dc937f'),
  coral = rgb('c87161'),
  light = rgb('f2bfa5'),
  pale = rgb('efd2af');
const roof = rgb('d5a48b'),
  terrace = rgb('b08d7d'),
  dark = rgb('824f48');
const pigments = [
  '8faca2',
  'dd9e72',
  'a8a9c9',
  'd98975',
  '94aeaa',
  'd3a866',
  '95b4a0',
  'dca595',
  '96a4ba',
].map(rgb);
const top = 32.9184;
const floor = 1.34;
const half = 12.3444;

function edge(x, radius, spring, crown, i, steps, lobes = 0) {
  const t = i / steps;
  const v = 2 * t - 1;
  const scallop = Math.sin(t * lobes * Math.PI) ** 2;
  return [
    x + v * radius,
    spring + (crown - spring) * (1 - Math.pow(Math.abs(v), 1.57)) - 0.3 * scallop,
  ];
}

function portal(out, x, halfBay, radius, spring, crown, beam, z0, z1, steps, tint, decoration = 0) {
  box(out, 'pink', [x - halfBay, floor, z0], [x - radius, beam, z1], rose);
  box(out, 'pink', [x + radius, floor, z0], [x + halfBay, beam, z1], rose);
  for (let i = 0; i < steps; i++) {
    const a = edge(x, radius, spring, crown, i, steps, decoration);
    const b = edge(x, radius, spring, crown, i + 1, steps, decoration);
    quad4(
      out,
      'pink',
      [a[0], a[1], z1],
      [b[0], b[1], z1],
      [b[0], beam, z1],
      [a[0], beam, z1],
      rose,
    );
    quad4(
      out,
      'pink',
      [b[0], b[1], z0],
      [a[0], a[1], z0],
      [a[0], beam, z0],
      [b[0], beam, z0],
      rose,
    );
    quad4(
      out,
      'painted',
      [a[0], a[1], z0],
      [b[0], b[1], z0],
      [b[0], b[1], z1],
      [a[0], a[1], z1],
      tint,
    );
  }
  if (decoration) {
    for (const sign of [-1, 1]) {
      const z = sign > 0 ? z1 + 0.012 : z0 - 0.012;
      const face = (p, q, r, s, color) =>
        quad4(out, 'band', ...(sign > 0 ? [p, q, r, s] : [s, r, q, p]), color);
      for (let i = 0; i < steps; i++) {
        const a = edge(x, radius, spring, crown, i, steps, decoration);
        const b = edge(x, radius, spring, crown, i + 1, steps, decoration);
        const c = edge(x, radius + 0.3, spring, crown + 0.39, i + 1, steps);
        const d = edge(x, radius + 0.3, spring, crown + 0.39, i, steps);
        face([...a, z], [...b, z], [...c, z], [...d, z], i % 4 ? light : pale);
      }
    }
  }
}

function chhatri(out, x, z, y, r, h, steps, pillars) {
  profile(
    out,
    [
      [y, r * 1.28, r * 1.28],
      [y + 0.48, r * 1.3, r * 1.3, 'band', light],
    ],
    8,
    [x, z],
  );
  for (let i = 0; i < pillars; i++) {
    const angle = (2 * Math.PI * (i + 0.5)) / pillars;
    const [xx, zz] = [x + r * Math.cos(angle), z + r * Math.sin(angle)];
    box(out, 'pink', [xx - 0.16, y + 0.41, zz - 0.16], [xx + 0.16, y + h * 0.49, zz + 0.16], coral);
  }
  profile(
    out,
    [
      [y + h * 0.48, r * 1.34, r * 1.34],
      [y + h * 0.56, r * 1.43, r * 1.43, 'band', light],
      [y + h * 0.6, r * 0.89, r * 0.89, 'dome', roof],
      [y + h * 0.7, r * 1.06, r * 1.06, 'dome', roof],
      [y + h * 0.79, r * 0.87, r * 0.87, 'dome', roof],
      [y + h * 0.94, r * 0.22, r * 0.22, 'dome', roof],
      [y + h, r * 0.07, r * 0.07, 'band', pale],
    ],
    steps,
    [x, z],
  );
}

function facade(out, z, tier) {
  const sign = Math.sign(z);
  const depth = 0.85;
  const z0 = z - depth / 2;
  const z1 = z + depth / 2;
  const steps = tier === 2 ? 23 : 11;
  portal(out, 0, 4.0, 3.2, 12.35, 20.5, 23.95, z0, z1, steps, pigments[4], tier === 2 ? 9 : 5);
  for (const side of [-1, 1]) {
    portal(
      out,
      side * 6.0,
      2.0,
      1.23,
      7.25,
      11.12,
      14.15,
      z0,
      z1,
      steps,
      pigments[1],
      tier === 2 ? 7 : 3,
    );
    box(out, 'pink', [side < 0 ? -8 : 4, 14.15, z0], [side < 0 ? -4 : 8, 23.95, z1], rose);
    box(out, 'pink', [side < 0 ? -half : 8, floor, z0], [side < 0 ? -8 : half, 23.95, z1], coral);
    const fz = z + sign * 0.49;
    for (const xx of [side * 8.85, side * 11.23]) {
      box(out, 'band', [xx - 0.17, 3.08, fz - 0.14], [xx + 0.17, 22.45, fz + 0.14], light);
    }
    for (const y of [9.1, 15.1, 20.72]) {
      const x = side * (y > 13 ? 6.3 : 10.25);
      box(out, 'shade', [x - 0.72, y, fz - 0.09], [x + 0.72, y + 2.18, fz + 0.09], dark);
      box(out, 'band', [x - 1.02, y - 0.2, fz - 0.45], [x + 1.02, y + 0.03, fz + 0.45], light);
      box(out, 'band', [x - 0.94, y + 2.18, fz - 0.35], [x + 0.94, y + 2.51, fz + 0.35], pale);
      for (const offset of tier === 2 ? [-0.65, -0.34, 0, 0.34, 0.65] : [-0.6, 0, 0.6]) {
        box(
          out,
          'band',
          [x + offset - 0.05, y, fz - 0.12],
          [x + offset + 0.05, y + 2.18, fz + 0.12],
          light,
        );
      }
      if (tier === 2) {
        for (const s of [-1, 1]) {
          const dx = x + s * 0.73;
          box(out, 'band', [dx - 0.13, y - 0.65, fz - 0.2], [dx + 0.13, y - 0.18, fz + 0.2], light);
        }
        for (const height of [0.45, 0.91, 1.37, 1.83]) {
          box(
            out,
            'band',
            [x - 0.71, y + height, fz - 0.13],
            [x + 0.71, y + height + 0.07, fz + 0.13],
            pale,
          );
        }
      }
    }
  }
  if (tier === 2) {
    const front = z + sign * 0.51;
    for (let i = 0; i < 28; i++) {
      const x = (i - 13.5) * 0.86;
      box(
        out,
        'band',
        [x - 0.29, 22.85, front - 0.11],
        [x + 0.29, 23.3, front + 0.11],
        i % 2 ? pale : light,
      );
    }
  }
}

function mass(out, tier) {
  box(out, 'paving', [-half, 0, -13.18], [half, floor, 13.18], terrace);
  for (const side of [-1, 1]) {
    const xa = side < 0 ? -half : 9.35,
      xb = side < 0 ? -9.35 : half;
    box(out, 'pink', [xa, floor, -12.1], [xb, 23.85, 12.1], rose);
    if (tier)
      for (const y of [2.0, 13.95, 19.15, 22.85]) {
        box(out, 'band', [xa - 0.03, y, -12.22], [xb + 0.03, y + 0.31, 12.22], light);
      }
  }
  box(out, 'pink', [-half, 22.85, -12.05], [half, 24.2, 12.05], rose);
  box(out, 'band', [-half - 0.26, 24.2, -12.34], [half + 0.26, 24.57, 12.34], light);
  box(out, 'pink', [-half + 0.28, 24.57, -11.96], [half - 0.28, 25.88, 11.96], coral);
  box(out, 'band', [-half - 0.13, 25.88, -12.17], [half + 0.13, 26.17, 12.17], light);
}

function build(out, tier) {
  mass(out, tier);
  for (const z of [-11.64, 11.64]) facade(out, z, tier);
  for (const z of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const run = 0.51 * (6 - i),
        near = 13.0,
        far = near + run;
      box(
        out,
        'paving',
        [-5.93, 0, Math.min(z * near, z * far)],
        [5.93, ((i + 1) * floor) / 7, Math.max(z * near, z * far)],
        terrace,
      );
    }
  }
  const steps = tier === 2 ? 13 : 5;
  for (let i = 0; i < 9; i++) {
    const z = (i - 4) * 2.49;
    portal(
      out,
      0,
      6.1,
      2.86,
      9.7,
      14.05,
      16.3,
      z - 0.24,
      z + 0.24,
      steps,
      pigments[i],
      tier === 2 ? 7 : 0,
    );
    if (tier === 2)
      for (const side of [-1, 1]) {
        const x = side * 3.06,
          pz = z + 0.26;
        for (let j = 0; j < 4; j++) {
          const y = 2.0 + 1.49 * j;
          box(
            out,
            'painted',
            [x - 0.19, y, pz],
            [x + 0.19, y + 1.02, pz + 0.04],
            pigments[(i + j + 3) % 9],
          );
        }
      }
  }
  for (const x of [-9.75, 9.75])
    for (const z of [-8.92, 8.92])
      chhatri(out, x, z, 26.17, 1.6, 4.83, tier === 2 ? 12 : 8, tier === 2 ? 8 : 4);
  for (const z of [-9.46, 9.46])
    chhatri(out, 0, z, 26.17, 1.8, top - 26.17, tier === 2 ? 16 : 8, tier === 2 ? 8 : 4);
}

export const buildMaster = layered((out) => build(out, 2));
export const buildDistrict = layered((out) => build(out, 1));
export const buildSkyline = layered(function buildSkyline(out) {
  mass(out, 0);
  for (const z of [-11.64, 11.64]) {
    portal(out, 0, 4, 3.2, 12.35, 20.5, 23.95, z - 0.425, z + 0.425, 4, pale);
    for (const side of [-1, 1]) {
      portal(out, side * 6, 2, 1.23, 7.25, 11.12, 14.15, z - 0.425, z + 0.425, 3, pale);
      box(
        out,
        'pink',
        [side < 0 ? -8 : 4, 14.15, z - 0.425],
        [side < 0 ? -4 : 8, 23.95, z + 0.425],
        rose,
      );
      box(
        out,
        'pink',
        [side < 0 ? -half : 8, floor, z - 0.425],
        [side < 0 ? -8 : half, 23.95, z + 0.425],
        coral,
      );
    }
  }
  for (const x of [-9.75, 9.75])
    for (const z of [-8.92, 8.92]) {
      profile(
        out,
        [
          [26.17, 1.8, 1.8],
          [28.78, 1.61, 1.61, 'pink', rose],
          [29.25, 1.92, 1.92, 'band', light],
          [31, 0.13, 0.13, 'dome', roof],
        ],
        6,
        [x, z],
      );
    }
  for (const z of [-9.46, 9.46]) {
    profile(
      out,
      [
        [26.17, 1.85, 1.85],
        [29.38, 1.81, 1.81, 'pink', rose],
        [30.08, 2.12, 2.12, 'band', light],
        [top, 0.18, 0.18, 'dome', roof],
      ],
      6,
      [0, z],
    );
  }
});
