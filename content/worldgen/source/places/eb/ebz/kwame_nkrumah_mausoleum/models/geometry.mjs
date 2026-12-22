/** Don-Arthur's inverted-sword marble forms and the dry-island stone plinth. */
import {
  beam,
  loft,
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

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
};
const marble = rgb('a4a5a0'),
  light = rgb('b8b8ac'),
  base = rgb('bcb5a4');
const dark = rgb('3e423f'),
  black = rgb('31312e'),
  trim = rgb('888982');
const rim = rgb('aaa99b');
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
const deckHeight = (x) => site.centerDeck + site.slope * x;

function stonePlinth(out) {
  const inward = 0.98;
  const deck = ([x, z]) => [x * inward, deckHeight(x * inward), z * inward];
  const rimTop = ([x, , z], i) => [x, site.rim[i], z];
  for (const [i, a] of site.wall.entries()) {
    const next = (i + 1) % site.wall.length;
    const b = site.wall[next];
    const outerA = rimTop(a, i);
    const outerB = rimTop(b, next);
    const innerA = deck([a[0], a[2]]);
    const innerB = deck([b[0], b[2]]);
    quad(out, 'base', [a, b, outerB, outerA], normalize([b[2] - a[2], 0, a[0] - b[0]]), base);
    for (const points of [
      [outerB, outerA, innerA],
      [innerB, outerB, innerA],
    ]) {
      let normal = normalFor(...points);
      if (normal[1] < 0) normal = normal.map((n) => -n);
      out.addTriangle(
        'base',
        'palette:#ffffff',
        points,
        normal,
        points.map(([x, , z]) => [x, z]),
        rim,
      );
    }
  }
  const cap = site.outline.map(deck);
  out.addConvexPolygon(
    'base',
    'palette:#ffffff',
    cap,
    normalize([-site.slope, 1, 0]),
    ([x, , z]) => [x, z],
    base,
  );
}

function fitMarbleChamber(out) {
  const [sx, sz] = site.baseScale;
  const deckY = 0.77;
  const highest = 21;
  const height = highest - deckY;
  const at = ([x, y, z]) => {
    const base = deckHeight(x * sx);
    return [x * sx, base + ((y - deckY) * (highest - base)) / height, z * sz];
  };
  return Object.fromEntries(
    ['addQuad', 'addTriangle', 'addConvexPolygon'].map((method) => [
      method,
      (slot, ref, points, [nx, ny, nz], uv, tint) => {
        const [x, y] = points[0];
        const verticalScale = (highest - deckHeight(x * sx)) / height;
        const transverseGrade = (site.slope * (highest - y)) / height;
        const normal = normalize([
          nx / sx - (transverseGrade * ny) / verticalScale,
          ny / verticalScale,
          nz / sz,
        ]);
        out[method](slot, ref, points.map(at), normal, uv, tint);
      },
    ]),
  );
}

function monument(out, detail) {
  stonePlinth(out);
  const chamber = fitMarbleChamber(out);
  wedges(chamber, detail);
  archPiers(chamber, detail);
  cap(chamber, detail);
}
export const buildSkyline = outward((out) => monument(out, 0));
export const buildDistrict = outward((out) => monument(out, 1));
export const buildStreet = outward((out) => monument(out, 2));
export const buildCloseup = outward((out) => monument(out, 3));
