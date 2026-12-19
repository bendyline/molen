import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { fieldRing } from './mapped-field-ring.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.78 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  field: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96 },
  glazing: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.38 },
};
const grass = rgb('6e9454'),
  pitch = rgb('aa9864'),
  shade = rgb('4d6767');
const concrete = rgb('a8a99b'),
  trim = rgb('d2caba'),
  roof = rgb('788d92');
const seats = ['799195', 'a5a06d', '738e95', '889a88', '83979c', '899bb0', '879f8e'].map(rgb);

function radial(angle, offset, y) {
  const x = Math.cos(angle),
    z = Math.sin(angle);
  for (let i = 0; i < fieldRing.length; i++) {
    const [ax, az] = fieldRing[i],
      [bx, bz] = fieldRing[(i + 1) % fieldRing.length];
    const dx = bx - ax,
      dz = bz - az,
      den = x * dz - z * dx;
    if (Math.abs(den) < 0.00001) continue;
    const t = (ax * z - az * x) / den,
      r = (ax * dz - az * dx) / den;
    if (t >= -0.000001 && t <= 1.000001 && r > 0) return [(r + offset) * x, y, (r + offset) * z];
  }
  throw new Error('Field ring must surround origin.');
}

function tieredStand(out, sector, subdivisions, rows, offset = 0, elevation = 0) {
  const { a, b, d, h, color } = sector;
  for (let j = 0; j < rows; j++) {
    const n = offset + (j * d) / rows,
      o = offset + ((j + 1) * d) / rows;
    const y = elevation + (j * h) / rows,
      top = elevation + ((j + 1) * h) / rows;
    for (let i = 0; i < subdivisions; i++) {
      const u = a + ((b - a) * i) / subdivisions,
        v = a + ((b - a) * (i + 1)) / subdivisions;
      quad4(
        out,
        'concrete',
        radial(u, n, y),
        radial(v, n, y),
        radial(v, n, top),
        radial(u, n, top),
        concrete,
      );
      quad4(
        out,
        'concrete',
        radial(u, n, top),
        radial(v, n, top),
        radial(v, o, top),
        radial(u, o, top),
        j % 3 === 0 ? trim : color,
      );
      if (j === rows - 1)
        quad4(
          out,
          'concrete',
          radial(v, o, elevation),
          radial(u, o, elevation),
          radial(u, o, top),
          radial(v, o, top),
          concrete,
        );
    }
    for (const edge of [a, b]) {
      const points = [
        radial(edge, n, elevation),
        radial(edge, o, elevation),
        radial(edge, o, top),
        radial(edge, n, top),
      ];
      quad4(out, 'concrete', ...(edge === a ? points : points.reverse()), concrete);
    }
  }
}

function floodlight(out, x, z, tier) {
  const k = tier === 2 ? 8 : 6;
  const h = 29.7;
  profile(
    out,
    [
      [0, 0.96, 0.96],
      [7.5, 0.64, 0.64, 'metal', roof],
      [h - 0.88, 0.3, 0.3, 'metal', roof],
    ],
    k,
    [x, z],
  );
  box(out, 'metal', [x - 2.13, h - 1.34, z - 0.46], [x + 2.13, h + 0.37, z + 0.46], roof);
  if (tier)
    for (let i = 0; i < 5; i++) {
      const q = x + (i - 2) * 0.75;
      box(out, 'metal', [q - 0.23, h - 0.77, z + 0.37], [q + 0.23, h + 0.18, z + 0.51], trim);
    }
}

function pavilions(out, tier) {
  box(out, 'concrete', [-54.3, 0, 80.7], [18.6, 10.95, 98.2], concrete);
  box(out, 'glazing', [-52.7, 10.45, 81.17], [16.9, 16.39, 95.4], shade);
  box(out, 'roof', [-57.2, 16.35, 76.8], [21.3, 17.36, 98.8], roof);
  box(out, 'metal', [-56.9, 16.16, 76.51], [20.9, 16.51, 77.06], trim);
  box(out, 'concrete', [26, 0, 75.5], [64.9, 8.86, 90.95], concrete);
  box(out, 'glazing', [27.21, 8.86, 76.35], [63.92, 13.53, 89.77], shade);
  box(out, 'roof', [25.3, 13.36, 71.5], [65.48, 14.16, 91.75], roof);
  box(out, 'concrete', [-8.6, 0, -103.1], [24.8, 11.22, -80.4], concrete);
  box(out, 'glazing', [-7.7, 10.45, -99.97], [23.8, 14.42, -82.63], shade);
  box(out, 'roof', [-10.2, 14.39, -104.2], [27.4, 15.38, -79.41], roof);
  if (tier) {
    for (let i = 0; i < 11; i++) {
      const x = -50.73 + i * 6.52;
      box(out, 'metal', [x - 0.19, 10.46, 80.986], [x + 0.19, 16.37, 81.2], trim);
    }
    for (const y of [12.79, 14.74]) {
      box(out, 'metal', [-52.78, y, 80.85], [16.93, y + 0.2, 81.29], trim);
    }
    for (let i = 0; i < 4; i++) {
      const x = -5.1 + i * 8.17;
      box(out, 'concrete', [x - 0.19, 10.51, -83.04], [x + 0.14, 14.49, -82.61], concrete);
    }
  }
}
function build(out, tier) {
  for (let i = 0; i < fieldRing.length; i++) {
    const [a, b] = fieldRing[i],
      [c, d] = fieldRing[(i + 1) % fieldRing.length];
    tri(out, 'field', [0, 0.03, 0], [c, 0.03, d], [a, 0.03, b], grass);
  }
  if (tier) box(out, 'field', [-1.73, 0, -10.06], [1.73, 0.052, 10.06], pitch);
  const sectors = [
    [0.05, 0.65, 15, 7.6, 0],
    [0.71, 1.17, 13, 6.3, 1],
    [1.2, 2.14, 11, 5.1, 2],
    [2.22, 3.03, 19, 9.9, 3],
    [3.1, 3.94, 21, 12.1, 4],
    [4.02, 4.64, 17, 7.2, 5],
    [4.72, 5.44, 20, 10.2, 6],
    [5.51, 6.21, 16, 7.9, 2],
  ];
  for (const [a, b, d, h, index] of sectors) {
    tieredStand(
      out,
      { a, b, d, h, color: seats[index] },
      tier === 2 ? 8 : tier === 1 ? 5 : 3,
      tier === 2 ? 8 : tier === 1 ? 4 : 2,
    );
  }
  tieredStand(
    out,
    { a: 2.45, b: 3.66, d: 6.3, h: 4.6, color: seats[4] },
    tier === 2 ? 11 : tier === 1 ? 7 : 4,
    tier === 2 ? 7 : tier === 1 ? 4 : 2,
    13.4,
    7.0,
  );
  pavilions(out, tier);
  for (const [x, z] of [
    [-82, -61],
    [68, -72],
    [81, 65],
    [-84, 67],
  ])
    floodlight(out, x, z, tier);
}

export const buildMaster = outward((out) => build(out, 2));
export const buildDistrict = outward((out) => build(out, 1));
export const buildSkyline = outward((out) => build(out, 0));
