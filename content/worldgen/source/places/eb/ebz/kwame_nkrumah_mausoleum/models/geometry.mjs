/** Don-Arthur's inverted-sword marble forms and the foreground reflection pools. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_granite', roughness: 0.6 },
  base: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.85 },
  shade: {
    slot: 'door',
    localRef: 'palette:#454743',
    name: 'Shaded memorial chambers',
    roughness: 0.84,
  },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.66 },
  water: {
    slot: 'trim',
    localRef: 'palette:#6b9495',
    name: 'Shallow reflecting pool surface',
    roughness: 0.44,
  },
};
const marble = rgb('a4a5a0'),
  light = rgb('b8b8ac'),
  base = rgb('bcb5a4');
const dark = rgb('3e423f'),
  black = rgb('31312e'),
  trim = rgb('888982');
const water = rgb('7c9691'),
  rim = rgb('aaa99b');
function wedges(out, detail) {
  const cross = [
    [0.24, 0.77, 2, 1.32],
    [0.24, 2.04, 1.87, 1.18],
    [0.24, 5.01, 1.76, 1.08],
    [0.24, 8.72, 1.57, 0.89],
    [0.26, 12.72, 1.48, 0.72],
    [0.25, 16.48, 1.27, 0.61],
    [0.25, 18.5, 1.05, 0.53],
    [0.24, 19.85, 0.58, 0.47],
  ];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const rings = cross.map(([shift, y, rx, rz], i) => {
        const x = sx * (5.67 - 0.66 * i + shift),
          z = sz * (4.23 - 0.51 * i + shift);
        const cut = 0.44;
        return [
          [x - rx, y, z - rz + cut],
          [x - rx, y, z + rz - cut],
          [x - rx + cut, y, z + rz],
          [x + rx - cut, y, z + rz],
          [x + rx, y, z + rz - cut],
          [x + rx, y, z - rz + cut],
          [x + rx - cut, y, z - rz],
          [x - rx + cut, y, z - rz],
        ];
      });
      loft(
        out,
        'marble',
        detail ? rings : rings.filter((_, i) => [0, 3, 5, 7].includes(i)),
        sx === sz ? marble : light,
      );
      if (detail) {
        const sides = detail > 1 ? [0, 2, 4, 6] : [0, 4];
        for (const i of sides) {
          for (let k = 1; k < rings.length; k++) {
            const a = rings[k][i],
              b = rings[k][i + 1];
            beam(out, 'marble', a, b, 0.055, 0.048, trim);
          }
        }
      }
    }
}
function archPiers(out, detail) {
  const n = [5, 8, 12, 15][detail];
  for (const direction of [0, 1, 2, 3]) {
    const angle = (direction * Math.PI) / 2,
      co = Math.cos(angle),
      si = Math.sin(angle);
    const to = (x, y, z) => [x * co + z * si, y, z * co - x * si];
    const z = 4.66;
    const innerRadius = 2.88,
      shoulder = 3.18,
      height = 3.05;
    for (let side = 0; side < 2; side++) {
      const offset = z - 0.83 * side;
      const norm = [si, 0, co].map((a) => a * (side === 0 ? 1 : -1));
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * i) / n,
          b = (Math.PI * (i + 1)) / n;
        const topX = innerRadius * Math.cos(a),
          bottomX = innerRadius * Math.cos(b);
        const A = to(topX, shoulder + height * Math.sin(a), offset);
        const B = to(bottomX, shoulder + height * Math.sin(b), offset);
        quad(
          out,
          'marble',
          [A, B, to(bottomX, 7.59, offset), to(topX, 7.59, offset)],
          norm,
          side ? trim : marble,
        );
        if (side === 0) {
          const edge = [A, to(topX, A[1], z - 0.83), to(bottomX, B[1], z - 0.83), B];
          quad(out, 'marble', edge, normalFor(...edge), trim);
        }
      }
    }
    for (const sign of [-1, 1]) {
      const coords = [to(sign * 2.72, 0.81, z - 0.83), to(sign * 3.16, 3.62, z)];
      box(
        out,
        'marble',
        coords[0].map((v, i) => Math.min(v, coords[1][i])),
        coords[0].map((v, i) => Math.max(v, coords[1][i])),
        marble,
      );
    }
  }
  box(out, 'shade', [-2.28, 0.83, -1.65], [2.28, 8.65, 1.65], dark);
  box(out, 'marble', [-6.48, 7.58, -5.99], [6.48, 8.73, 5.99], marble);
}
function cap(out, detail) {
  box(out, 'marble', [-2.28, 18.83, -1.68], [2.28, 19.22, 1.68], light);
  const centerY = 20.02,
    r = 0.98;
  const ring = Array.from({ length: 10 }, (_, i) => {
    const f = i % 2 ? 0.42 : 1,
      a = (Math.PI * i) / 5;
    return [r * Math.sin(a) * f, centerY + r * Math.cos(a) * f];
  });
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % 10;
    for (const sign of [-1, 1]) {
      const z = sign * 0.075;
      const a = sign === 1 ? next : i,
        b = sign === 1 ? i : next;
      out.addTriangle(
        'dark',
        'palette:#ffffff',
        [
          [0, centerY, z],
          [...ring[a], z],
          [...ring[b], z],
        ],
        [0, 0, sign],
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        black,
      );
    }
    if (detail) {
      const points = [
        [...ring[i], -0.075],
        [...ring[i], 0.075],
        [...ring[next], 0.075],
        [...ring[next], -0.075],
      ];
      quad(out, 'dark', points, normalFor(...points), black);
    }
  }
}
function basin(out, x0, x1, z0, z1, detail) {
  box(out, 'base', [x0, -0.2, z0], [x1, 0.05, z1], base);
  box(out, 'water', [x0 + 0.25, 0.045, z0 + 0.23], [x1 - 0.25, 0.099, z1 - 0.23], water);
  for (const x of [x0, x1 - 0.2]) box(out, 'base', [x, 0, z0], [x + 0.2, 0.23, z1], rim);
  for (const z of [z0, z1 - 0.21])
    box(out, 'base', [x0 + 0.2, 0, z], [x1 - 0.2, 0.22, z + 0.21], rim);
  if (detail)
    for (let i = 0; i < 4 + detail; i++) {
      const z = z0 + 1.62 + (i * (z1 - z0 - 3.3)) / (3 + detail);
      const x = (x0 + x1) / 2;
      box(out, 'base', [x - 0.44, 0.05, z - 0.42], [x + 0.44, 0.31, z + 0.42], rim);
      if (detail > 1)
        box(out, 'dark', [x - 0.067, 0.27, z - 0.07], [x + 0.067, 0.45, z + 0.07], trim);
    }
}
function monument(out, detail) {
  box(out, 'base', [-9.3, -0.3, -8.17], [9.3, 0.36, 8.75], base);
  box(out, 'marble', [-8.37, 0.35, -7.47], [8.37, 0.77, 7.87], light);
  for (const x of [-1, 1]) {
    const a = x < 0 ? -11.25 : 4.12,
      b = x < 0 ? -4.12 : 11.25;
    basin(out, a, b, 8.75, 39.6, detail);
  }
  box(out, 'base', [-3.99, 0.02, 8.74], [3.99, 0.19, 39.6], base);
  wedges(out, detail);
  archPiers(out, detail);
  cap(out, detail);
}
export const buildSkyline = (out) => monument(out, 0);
export const buildDistrict = (out) => monument(out, 1);
export const buildStreet = (out) => monument(out, 2);
export const buildCloseup = (out) => monument(out, 3);
