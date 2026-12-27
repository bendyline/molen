import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Long steel terminal roof and covered platform wings at Hefeinan. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.83 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.54, roughness: 0.53 },
  metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.45, roughness: 0.56 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'deep blue-grey station glass',
    slot: 'window',
    metallic: 0.36,
    roughness: 0.25,
  },
};
const pale = [0.79, 0.8, 0.78],
  white = [0.86, 0.87, 0.84],
  concrete = [0.64, 0.65, 0.62],
  silver = [0.65, 0.69, 0.7];
const glass = [0.27, 0.41, 0.47],
  dark = [0.29, 0.33, 0.34],
  paving = [0.66, 0.66, 0.61],
  red = [0.54, 0.22, 0.2];
const mix = (a, b, f) => a + (b - a) * f;
const tint = (c, f) => c.map((v) => v * f);
function face(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function cover(x, z) {
  const xNorm = x / 196,
    zNorm = z / 103;
  const rise = 5.55 * Math.pow(Math.max(0, 1 - xNorm * xNorm), 1.85);
  const center = 1.1 * Math.cos(xNorm * Math.PI) * Math.pow(Math.abs(zNorm), 2);
  return 33.8 + 3.2 * Math.pow(Math.abs(zNorm), 2) + rise + center;
}
function mainRoof(out, tier) {
  const nx = [9, 21, 51][tier],
    nz = [5, 11, 22][tier];
  const p = (x, z, dy = 0) => [x, cover(x, z) + dy, z];
  for (let i = 0; i < nx; i++) {
    const u = mix(-196, 196, i / nx),
      v = mix(-196, 196, (i + 1) / nx);
    for (let j = 0; j < nz; j++) {
      const a = mix(-103, 103, j / nz),
        b = mix(-103, 103, (j + 1) / nz);
      const glazing = j === Math.floor(nz / 2) && i > 0 && i < nx - 1;
      face(
        out,
        glazing ? 'glass' : 'roof',
        [p(u, a), p(v, a), p(v, b), p(u, b)],
        [0, 1, 0],
        glazing ? silver : tint(pale, 0.96 + 0.019 * ((i + j) % 4)),
      );
      if (tier > 0 && (j === 0 || j === nz - 1)) {
        face(
          out,
          'roof',
          [p(u, a, -1.98), p(v, a, -1.98), p(v, b, -1.98), p(u, b, -1.98)],
          [0, -1, 0],
          white,
        );
      }
    }
    for (const sign of [-1, 1]) {
      const z = sign * 103;
      face(out, 'roof', [p(u, z, -1.96), p(v, z, -1.96), p(v, z), p(u, z)], [0, 0, sign], white);
      if (tier > 0 && i % 2 === 0) {
        const center = (u + v) / 2;
        tube(
          out,
          'metal',
          p(center, sign * 103, -1.89),
          p(center, sign * 73, -2.08),
          0.26,
          silver,
          4,
        );
      }
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 196;
    for (let j = 0; j < nz; j++) {
      const a = mix(-103, 103, j / nz),
        b = mix(-103, 103, (j + 1) / nz);
      face(out, 'roof', [p(x, a, -1.96), p(x, b, -1.96), p(x, b), p(x, a)], [sign, 0, 0], white);
    }
  }
}
function station(out, tier) {
  box(out, 'base', [-181, 0, -96.6], [181, 0.68, 98.0], paving);
  box(out, 'wall', [-170.4, 0.65, -76.5], [170.4, 6.4, 76.5], concrete);
  box(out, 'wall', [-170.4, 6.35, -71.4], [170.4, 27.08, 71.4], pale);
  for (const sign of [-1, 1]) {
    const z = sign * 71.45;
    const edge = sign * 170.4;
    for (let j = 0; j < 8; j++) {
      const a = mix(-71.4, 71.4, j / 8),
        b = mix(-71.4, 71.4, (j + 1) / 8);
      face(
        out,
        'glass',
        [
          [edge, 27.04, a],
          [edge, 27.04, b],
          [edge, cover(edge, b), b],
          [edge, cover(edge, a), a],
        ],
        [sign, 0, 0],
        tint(glass, 0.69),
      );
    }
    const count = [8, 22, 44][tier],
      rows = [2, 4, 7][tier];
    const p = (x, y, d = 0) => [x, y, z + sign * d];
    for (let i = 0; i < count; i++) {
      const x0 = mix(-164, 164, i / count),
        x1 = mix(-164, 164, (i + 1) / count);
      for (let j = 0; j < rows; j++) {
        const y0 = mix(3.4, 26.75, j / rows),
          y1 = mix(3.4, 26.75, (j + 1) / rows);
        face(
          out,
          'glass',
          [p(x0, y0), p(x1, y0), p(x1, y1), p(x0, y1)],
          [0, 0, sign],
          tint(glass, 0.86 + 0.026 * ((i * 3 + j * 7) % 10)),
        );
      }
      if (tier > 0 && i > 0) {
        face(
          out,
          'metal',
          [
            p(x0 - 0.065, 3.3, 0.14),
            p(x0 + 0.065, 3.3, 0.14),
            p(x0 + 0.065, 27.0, 0.14),
            p(x0 - 0.065, 27.0, 0.14),
          ],
          [0, 0, sign],
          dark,
        );
      }
    }
    // The glass clerestory closes the gap between the concourse and the wave roof.
    for (let i = 0; i < count; i++) {
      const a = mix(-170.4, 170.4, i / count),
        b = mix(-170.4, 170.4, (i + 1) / count);
      face(
        out,
        'glass',
        [p(a, 27.04), p(b, 27.04), p(b, cover(b, z)), p(a, cover(a, z))],
        [0, 0, sign],
        tint(glass, 0.71),
      );
    }
    for (const y of [6.5, 13, 20, 27]) {
      face(
        out,
        'metal',
        [p(-165, y, 0.11), p(165, y, 0.11), p(165, y + 0.29, 0.11), p(-165, y + 0.29, 0.11)],
        [0, 0, sign],
        silver,
      );
    }
    const posts = [5, 9, 13][tier];
    for (let i = 0; i < posts; i++) {
      const x = mix(-170, 170, (i + 0.5) / posts),
        depth = z + sign * 13.46;
      const width = tier === 0 ? 1.2 : 1.44;
      box(
        out,
        'wall',
        [x - width, 0.67, depth - 1.37],
        [x + width, cover(x, depth) - 1.92, depth + 1.37],
        i % 3 === 0 ? concrete : pale,
      );
      if (tier > 0)
        box(
          out,
          'wall',
          [x - width - 0.23, 0.62, depth - 1.59],
          [x + width + 0.23, 2.72, depth + 1.59],
          concrete,
        );
    }
    const lo = Math.min(sign * 73.4, sign * 104.2),
      hi = Math.max(sign * 73.4, sign * 104.2);
    box(out, 'base', [-154, 0.57, lo], [154, 1.49, hi], paving);
    box(out, 'roof', [-78, 8.63, lo], [78, 9.36, hi], white);
    for (const x of [-68, -23, 23, 68]) {
      const depth = sign * 99.0;
      box(out, 'wall', [x - 0.68, 1.4, depth - 0.69], [x + 0.68, 8.71, depth + 0.69], pale);
    }
    box(out, 'metal', [-29.0, 27.75, z - 0.27], [29.0, 28.18, z + 0.27], red);
    for (const x of [-157, 157]) {
      const depth = sign * 67.7;
      box(out, 'wall', [x - 2.2, 0.72, depth - 2.1], [x + 2.2, 28.4, depth + 2.1], concrete);
    }
  }
}
function platformWings(out, tier) {
  const bays = [6, 11, 11][tier],
    length = [1, 2, 12][tier];
  for (const s of [-1, 1]) {
    const lo = Math.min(179 * s, 430 * s),
      hi = Math.max(179 * s, 430 * s);
    for (let i = 0; i < bays; i++) {
      const z = [-78.3, 0, 0][tier] + i * [31.32, 16.0, 16.0][tier];
      const center = (tier === 0 ? z : z - 80) * 0.832 - 4.5;
      const g0 = center - 4.8,
        g1 = center + 4.8;
      box(out, 'base', [lo, 0, g0], [hi, 0.69, g1], paving);
      const arch = [
        [g0, 8.16],
        [center - 2.55, 8.84],
        [center, 9.1],
        [center + 2.55, 8.84],
        [g1, 8.16],
      ];
      const chosen = tier === 0 ? [arch[0], arch[2], arch[4]] : arch;
      for (let a = 0; a < chosen.length - 1; a++) {
        const [z0, y0] = chosen[a],
          [z1, y1] = chosen[a + 1];
        for (let j = 0; j < length; j++) {
          const x0 = mix(lo, hi, j / length),
            x1 = mix(lo, hi, (j + 1) / length);
          face(
            out,
            'roof',
            [
              [x0, y0, z0],
              [x1, y0, z0],
              [x1, y1, z1],
              [x0, y1, z1],
            ],
            [0, 1, 0],
            tint(pale, 0.94 + 0.023 * ((j + i) % 4)),
          );
        }
      }
      if (tier > 0) {
        const frames = tier === 1 ? 1 : 7;
        for (let j = 0; j < frames; j++) {
          const x = mix(lo, hi, (j + 0.5) / frames);
          box(out, 'wall', [x - 0.3, 0.12, g0 - 0.27], [x + 0.3, 8.16, g0 + 0.27], silver);
        }
        for (const z of [g0 - 2.8, g1 + 2.8]) {
          box(out, 'metal', [lo, 0.03, z - 0.09], [hi, 0.11, z + 0.09], dark);
        }
      }
    }
  }
}
// OSM way 328506500 measures about 206 m across the front and 390 m along the hall.
function build(target, tier) {
  const sx = 0.526,
    sz = 1.895;
  function scaled(points, normal) {
    const n = [normal[0] / sx, normal[1], normal[2] / sz],
      factor = Math.hypot(...n);
    return [points.map(([x, y, z]) => [x * sx, y, z * sz]), n.map((t) => t / factor)];
  }
  const out = {
    addConvexPolygon(key, ref, points, normal, ...attrs) {
      target.addConvexPolygon(key, ref, ...scaled(points, normal), ...attrs);
    },
    addTriangle(key, ref, points, normal, ...attrs) {
      target.addTriangle(key, ref, ...scaled(points, normal), ...attrs);
    },
    addQuad(key, ref, points, normal, ...attrs) {
      target.addQuad(key, ref, ...scaled(points, normal), ...attrs);
    },
  };

  platformWings(out, tier);
  station(out, tier);
  mainRoof(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
