/** Porous diamond steel frame, translucent crest and colored outer pods. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  walls: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.75 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.64 },
  glass: {
    slot: 'window',
    localRef: 'palette:#76898b',
    name: 'Recessed stadium screens',
    roughness: 0.49,
  },
  seats: { slot: 'trim', localRef: 'palette:#778555', name: 'Seat-band colors', roughness: 0.86 },
  field: { slot: 'wall', localRef: 'palette:#708650', name: 'Football pitch', roughness: 0.94 },
};
const cream = rgb('d0d2c8'),
  white = rgb('dbdbd2'),
  roof = rgb('cdd0c6');
const grey = rgb('9e9f95'),
  concrete = rgb('b8b2a1'),
  steel = rgb('aab1a7');
const dark = rgb('627777'),
  pitch = rgb('67824d');
const colors = [rgb('938256'), rgb('9a6e59'), rgb('8d8759'), rgb('879c8a'), rgb('8e745d')];
const seatColors = [rgb('88966d'), rgb('919772'), rgb('a29b71'), rgb('87966f')];

function circle([rx, rz, y], alpha) {
  return [rx * Math.cos(alpha), y, rz * Math.sin(alpha)];
}
function belt(out, slot, a, b, n, colors, reverse = false) {
  for (let i = 0; i < n; i++) {
    const p = (2 * Math.PI * i) / n,
      q = (2 * Math.PI * (i + 1)) / n;
    let pts = [circle(a, p), circle(a, q), circle(b, q), circle(b, p)];
    if (reverse) pts = pts.toReversed();
    quad(out, slot, pts, normalFor(pts[0], pts[1], pts[2]), colors[i % colors.length]);
  }
}

function mass(out, detail) {
  const n = [16, 40, 64, 84][detail];
  const footing = [
    [131, 109, -4.3],
    [131.5, 109.1, 0.5],
    [126, 104.5, 7.85],
    [122, 101.4, 18.2],
  ];
  for (let i = 1; i < footing.length; i++)
    belt(out, 'walls', footing[i - 1], footing[i], n, [concrete], true);
  const shell = [
    [126, 106, 15.85],
    [129, 109, 24.84],
    [129.9, 109.95, 34.94],
    [126.7, 107.5, 39.7],
  ];
  for (let i = 1; i < shell.length; i++)
    belt(out, 'glass', shell[i - 1], shell[i], n, [dark, grey, dark, dark], true);
  const rim = [
    [126.8, 108, 38.82],
    [126.5, 108.3, 41.27],
    [118.0, 100.7, 43.5],
    [101.5, 87.2, 43.15],
    [81.4, 70.1, 40.9],
    [81.4, 70.1, 39.04],
    [126.8, 108, 38.82],
  ];
  for (let i = 1; i < rim.length; i++)
    belt(out, 'roof', rim[i - 1], rim[i], n, [white, roof, cream, roof, white], true);
}

function weave(out, detail) {
  const n = [7, 25, 42, 54][detail];
  const angle = (x) => (x * Math.PI * 2) / n;
  for (let i = 0; i < n; i++) {
    const a = angle(i),
      b = angle(i + 1),
      middle = angle(i + 0.5);
    const top = circle([128.85, 109.7, 39.68], middle);
    const bottom = circle([128.85, 109.65, 15.62], middle);
    const left = circle([132.6, 112.8, 27.4], a),
      right = circle([132.6, 112.8, 27.4], b);
    const width = detail === 0 ? 0.4 : detail === 1 ? 0.32 : 0.25;
    for (const point of [left, right]) {
      beam(out, 'frame', bottom, point, width, width * 0.86, steel);
      beam(out, 'frame', point, top, width, width * 0.86, cream);
    }
    if (detail >= 2) {
      const a2 = circle([132.3, 112.6, 29.39], a),
        b2 = circle([132.3, 112.6, 29.39], b);
      beam(out, 'frame', a2, b2, 0.11, 0.11, white);
    }
  }
}

function bowl(out, detail) {
  const segments = [16, 40, 64, 84][detail];
  const rows = [3, 6, 11, 16][detail];
  for (let i = 0; i < rows; i++) {
    const a = i / rows,
      b = (i + 1) / rows;
    const y = 2.45 + 25.48 * a,
      v = 2.45 + 25.48 * b;
    const inner = [74.9 + 31.6 * a, 54.11 + 26.9 * a, y];
    const edge = [74.9 + 31.6 * b, 54.11 + 26.9 * b, y];
    belt(out, 'seats', inner, edge, segments, seatColors);
    belt(out, 'walls', edge, [edge[0], edge[1], v], segments, [concrete]);
  }
  box(out, 'field', [-57, -0.63, -38.9], [57, 0.11, 38.9], pitch);
  if (detail > 0) {
    for (const x of [-52.5, 0, 52.5])
      box(out, 'field', [x - 0.07, 0.11, -34], [x + 0.07, 0.13, 34], white);
    for (const z of [-34, 34])
      box(out, 'field', [-52.5, 0.11, z - 0.08], [52.5, 0.13, z + 0.08], white);
  }
}

function pods(out, detail) {
  const n = [0, 9, 12, 14][detail];
  const sides = [6, 8, 12, 15][detail];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * (i + 0.45)) / n;
    const [x, , z] = circle([129, 107, 0], a);
    loft(
      out,
      'walls',
      [
        radialRing(-2.4, 4.8, 3.8, sides, [x, z]),
        radialRing(0.31, 4.8, 3.8, sides, [x, z]),
        radialRing(8.78, 5.5, 4.45, sides, [x, z]),
      ],
      colors[i % colors.length],
    );
    loft(
      out,
      'roof',
      [radialRing(8.75, 5.58, 4.55, sides, [x, z]), radialRing(9.95, 4.1, 3.25, sides, [x, z])],
      roof,
    );
  }
}

function build(out, detail) {
  mass(out, detail);
  weave(out, detail);
  bowl(out, detail);
  pods(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
