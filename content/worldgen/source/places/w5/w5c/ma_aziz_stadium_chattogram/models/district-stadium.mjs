import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { fieldRing } from './mapped-field-ring.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stand: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  rim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.77 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.97 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.91 },
};
const old = rgb('a7a39b'),
  stairs = rgb('b5b2a6'),
  upper = rgb('989790');
const roof = rgb('85918d'),
  grass = rgb('759555'),
  pitch = rgb('a59466'),
  dark = rgb('52615e');
function point(a, outward, y) {
  const x = Math.cos(a),
    z = Math.sin(a);
  for (let i = 0; i < fieldRing.length; i++) {
    const [ex, ez] = fieldRing[i],
      [nx, nz] = fieldRing[(i + 1) % fieldRing.length];
    const dx = nx - ex,
      dz = nz - ez;
    const scale = x * dz - z * dx;
    if (Math.abs(scale) < 0.00001) continue;
    const portion = (ex * z - ez * x) / scale;
    if (portion < -0.000001 || portion > 1.000001) continue;
    const r = (ex * dz - ez * dx) / scale;
    if (r > 0) return [(r + outward) * x, y, (r + outward) * z];
  }
  throw new Error('Mapped stadium field must surround the local origin.');
}

function gallery(out, a, b, rows, depth, height, segments, offset = 0, base = 0) {
  const t = (i) => a + ((b - a) * i) / segments;
  for (let j = 0; j < rows; j++) {
    const r0 = offset + (j * depth) / rows,
      r1 = offset + ((j + 1) * depth) / rows;
    const y0 = base + (j * height) / rows,
      y1 = base + ((j + 1) * height) / rows;
    for (let i = 0; i < segments; i++) {
      const u = t(i),
        v = t(i + 1);
      quad4(
        out,
        'stand',
        point(u, r0, y0),
        point(v, r0, y0),
        point(v, r0, y1),
        point(u, r0, y1),
        old,
      );
      quad4(
        out,
        'rim',
        point(u, r0, y1),
        point(v, r0, y1),
        point(v, r1, y1),
        point(u, r1, y1),
        j % 2 ? stairs : upper,
      );
      if (j === rows - 1)
        quad4(
          out,
          'stand',
          point(v, r1, base),
          point(u, r1, base),
          point(u, r1, y1),
          point(v, r1, y1),
          old,
        );
    }
    for (const u of [a, b]) {
      const pts = [point(u, r0, base), point(u, r1, base), point(u, r1, y1), point(u, r0, y1)];
      quad4(out, 'stand', ...(u === a ? pts : pts.reverse()), old);
    }
  }
}

function tower(out, x, z, level, tier) {
  const s = 0.68;
  if (tier === 2) {
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        box(
          out,
          'roof',
          [x + i * s - 0.14, 0, z + j * s - 0.14],
          [x + i * s + 0.14, level, z + j * s + 0.14],
          roof,
        );
    for (let y = 3; y < level - 2; y += 3.4) {
      box(
        out,
        'roof',
        [x - s - 0.06, y, z - s - 0.06],
        [x + s + 0.06, y + 0.14, z + s + 0.06],
        roof,
      );
    }
  } else box(out, 'roof', [x - 0.41, 0, z - 0.41], [x + 0.41, level, z + 0.41], roof);
  box(out, 'roof', [x - 2.46, level - 0.37, z - 0.53], [x + 2.46, level + 1.34, z + 0.53], roof);
  if (tier)
    for (let i = 0; i < 5; i++) {
      const q = x + (i - 2) * 0.9;
      box(
        out,
        'rim',
        [q - 0.24, level - 0.2, z - 0.56],
        [q + 0.24, level + 1.11, z + 0.56],
        stairs,
      );
    }
}

function build(out, tier) {
  for (let i = 0; i < fieldRing.length; i++) {
    const [a, b] = fieldRing[i],
      [c, d] = fieldRing[(i + 1) % fieldRing.length];
    tri(out, 'lawn', [0, 0.03, 0], [c, 0.03, d], [a, 0.03, b], grass);
  }
  if (tier) box(out, 'lawn', [-1.65, 0, -10.06], [1.65, 0.055, 10.06], pitch);
  const sectors = [
    [0.06, 0.73],
    [0.8, 1.56],
    [1.63, 2.32],
    [2.41, 3.07],
    [3.15, 3.89],
    [3.98, 4.72],
    [4.79, 5.51],
    [5.6, 6.21],
  ];
  for (const [i, [a, b]] of sectors.entries()) {
    gallery(
      out,
      a,
      b,
      tier === 2 ? 8 : tier === 1 ? 5 : 2,
      13.0,
      i === 4 || i === 3 ? 6.51 : 5.27,
      tier === 2 ? 7 : tier === 1 ? 4 : 3,
    );
  }
  gallery(
    out,
    2.545,
    3.73,
    tier === 2 ? 7 : tier ? 4 : 2,
    8.1,
    4.62,
    tier === 2 ? 12 : tier ? 7 : 4,
    10.8,
    6.1,
  );
  box(out, 'stand', [98, 0, -19.5], [112.87, 10.57, 20.2], old);
  box(out, 'rim', [97.12, 10.25, -20.31], [114.29, 10.92, 21.02], stairs);
  box(out, 'roof', [100.16, 15.1, -18.9], [113.09, 15.7, 18.96], roof);
  box(out, 'shade', [102.07, 11.05, -17.5], [111.94, 15.11, 17.19], dark);
  box(out, 'stand', [-16.3, 0, -126.8], [16.31, 8.67, -114], old);
  box(out, 'roof', [-17.1, 8.49, -127.3], [17.07, 9.04, -113.19], roof);
  if (tier) {
    for (let j = 0; j < 7; j++) {
      const z = (j - 3) * 5.23;
      box(out, 'rim', [99.79, 10.69, z - 0.18], [100.34, 15.16, z + 0.18], stairs);
      box(out, 'shade', [97.973, 3.93, z - 1.53], [98.01, 6.7, z + 1.53], dark);
    }
    for (const x of [-11, -5.5, 0, 5.5, 11])
      box(out, 'shade', [x - 1.59, 5.78, -114.02], [x + 1.59, 7.82, -113.94], dark);
  }
  for (const x of [-83.6, 85.6]) for (const z of [-91, 91]) tower(out, x, z, 34.1, tier);
}

export const buildMaster = outward((out) => build(out, 2));
export const buildDistrict = outward((out) => build(out, 1));
export const buildSkyline = outward((out) => build(out, 0));
