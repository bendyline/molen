import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { fieldRing, outerRing } from './mapped-field-ring.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stand: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  rim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.77 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.97 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.91 },
};
const old = rgb('a7a39b'),
  stairs = rgb('b5b2a6');

const roof = rgb('85918d'),
  grass = rgb('759555'),
  pitch = rgb('a59466'),
  dark = rgb('52615e');
function radius(a, boundary) {
  const x = Math.cos(a),
    z = Math.sin(a);
  for (let i = 0; i < boundary.length; i++) {
    const [ex, ez] = boundary[i],
      [nx, nz] = boundary[(i + 1) % boundary.length];
    const dx = nx - ex,
      dz = nz - ez;
    const scale = x * dz - z * dx;
    if (Math.abs(scale) < 0.00001) continue;
    const portion = (ex * z - ez * x) / scale;
    if (portion < -0.000001 || portion > 1.000001) continue;
    const r = (ex * dz - ez * dx) / scale;
    if (r > 0) return r;
  }
  throw new Error('Mapped stadium field must surround the local origin.');
}

// Interpolate from the pitch edge to the outer wall along each radial cut.
function point(a, offset, y) {
  const t = offset / 20,
    r = (1 - t) * radius(a, fieldRing) + t * radius(a, outerRing);
  return [r * Math.cos(a), y, r * Math.sin(a)];
}
function gallery(out, a, b, rows, depth, height, segments, offset = 0, base = 0) {
  const t = (i) => a + ((b - a) * i) / segments;

  if (base) {
    // The exposed end cheeks and soffit carry the upper deck back to the lower rake.
    for (let k = 0; k < segments; k++) {
      const u = t(k),
        v = t(k + 1);
      quad4(
        out,
        'stand',
        point(u, offset, base),
        point(v, offset, base),
        point(v, offset + depth, base - 0.12),
        point(u, offset + depth, base - 0.12),
        old,
      );
    }
    for (const end of [a, b])
      for (let j = 0; j < rows; j++) {
        const r0 = offset + (j * depth) / rows,
          r1 = offset + ((j + 1) * depth) / rows,
          y = base + ((j + 1) * height) / rows;
        const pts = [
          point(end, r0, base - (0.12 * j) / rows),
          point(end, r1, base - (0.12 * (j + 1)) / rows),
          point(end, r1, y),
          point(end, r0, y),
        ];
        quad4(out, 'stand', ...(end === a ? pts : pts.reverse()), old);
      }
  }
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
        j % 6 === 0
          ? stairs
          : a < Math.PI / 2
            ? rgb('8fb2a1')
            : a < Math.PI
              ? rgb('adbbac')
              : a < 1.5 * Math.PI
                ? rgb('d5c296')
                : rgb('83aebd'),
      );
      if (j === rows - 1)
        quad4(
          out,
          'stand',
          point(v, r1, base ? base - 0.12 : -8),
          point(u, r1, base ? base - 0.12 : -8),
          point(u, r1, y1),
          point(v, r1, y1),
          old,
        );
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
          [x + i * s - 0.14, -8, z + j * s - 0.14],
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
  } else box(out, 'roof', [x - 0.41, -8, z - 0.41], [x + 0.41, level, z + 0.41], roof);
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

  const cuts = tier === 2 ? 18 : tier ? 10 : 4;
  const rows = tier === 2 ? 16 : tier ? 7 : 3;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    gallery(out, a, ((i + 1) * Math.PI) / 4, rows, 20, 8.5, cuts);
  }
  gallery(
    out,
    2.67,
    3.62,
    tier === 2 ? 12 : tier ? 5 : 3,
    10,
    4.3,
    tier === 2 ? 28 : tier ? 14 : 6,
    9.75,
    8.38,
  );
  // Short covered pavilion on the east, a separate box on the north end.
  box(out, 'stand', [81.02, 4, -17], [86.48, 12.1, 17], old);
  box(out, 'shade', [80.93, 9.2, -16.86], [86.56, 11.67, 16.86], dark);
  box(out, 'roof', [77, 12.02, -17.55], [87.35, 12.51, 17.55], rgb('79a6b7'));
  box(out, 'stand', [-17.22, 6.3, -105.6], [7.2, 12.1, -99.18], old);
  box(out, 'roof', [-17.62, 12, -106], [7.64, 12.54, -98.72], roof);
  if (tier) {
    for (let j = -3; j <= 3; j++)
      box(out, 'rim', [80.62, 8.64, j * 5 - 0.17], [81.13, 12.1, j * 5 + 0.17], stairs);
    for (let j = -2; j <= 2; j++)
      box(out, 'shade', [-6.8 + j * 4.6, 9.7, -99.36], [-3.1 + j * 4.6, 11.42, -99.09], dark);
  }
  for (const a of [0.78, 2.29, 3.95, 5.49]) {
    const [x, , z] = point(a, 17.4, 0);
    tower(out, x, z, 34.1, tier);
  }
}
export const buildMaster = outward((out) => build(out, 2));
export const buildDistrict = outward((out) => build(out, 1));
export const buildSkyline = outward((out) => build(out, 0));
