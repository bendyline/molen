/** The 2000 Pyatiletok Ice Palace with blue perimeter glazing and terrace. */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6a8395',
    name: 'Cool blue arena curtain wall',
    roughness: 0.44,
  },
};
const silver = rgb('b4bdbe'),
  light = rgb('c8caca'),
  blue = rgb('6c8598'),
  mid = rgb('7e94a0');
const dark = rgb('455e72'),
  gray = rgb('9fa6a6'),
  base = rgb('a5a6a0');
const p = (a, x, z, y) => [7 + 0.966 * x * Math.cos(a), y, -6 + 0.805 * z * Math.sin(a)];
function quadFace(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points), tint);
  // The projecting spandrels can also be seen from the recess against the glass.
  if (slot === 'trim') {
    const reverse = [...points].reverse();
    quad(out, slot, reverse, normalFor(...reverse), tint);
  }
}
function arena(out, detail) {
  const n = [32, 54, 78, 112][detail];
  const outline = [
    [79.5, 60, -0.34],
    [79.5, 60, 2.12],
    [83.15, 61.2, 5.9],
    [84.4, 62.75, 9.6],
    [84.23, 63.2, 12.22],
    [86.81, 63.84, 18.3],
    [88, 65.2, 23.2],
    [88.16, 65.1, 25.84],
    [87.74, 64.9, 28.55],
    [83.5, 61.1, 31.8],
    [64.1, 47.42, 34.1],
    [41.5, 28.4, 35],
  ];
  const frame = detail
    ? outline
    : [outline[0], outline[2], outline[6], outline[8], outline[9], outline[11]];
  function point(a, j) {
    const [x, z, y] = frame[j];
    return p(a, x, z, y);
  }
  for (let k = 0; k < n; k++) {
    const a = (2 * Math.PI * k) / n,
      b = (2 * Math.PI * (k + 1)) / n;
    for (let j = 1; j < frame.length; j++) {
      const midY = (frame[j - 1][2] + frame[j][2]) / 2;
      const covered = midY > 28.6,
        basement = midY < 3.5,
        cladding = midY > 23.35;
      const color = covered
        ? k % 6 === 0
          ? gray
          : silver
        : basement
          ? base
          : cladding
            ? silver
            : k % 5 === 0
              ? mid
              : k % 3 === 0
                ? blue
                : dark;
      quadFace(
        out,
        covered ? 'roof' : basement ? 'wall' : cladding ? 'trim' : 'glass',
        [point(a, j - 1), point(a, j), point(b, j), point(b, j - 1)],
        color,
      );
    }
    if (detail) {
      const y = [8.2, 13.8, 19.48, 23.97];
      const bands = detail === 1 ? [1, 3] : [0, 1, 2, 3];
      for (const i of bands) {
        const radius = [84.82, 85.62, 87.98, 88.6][i];
        const depth = [63.3, 63.95, 65.22, 65.62][i];
        quadFace(
          out,
          'trim',
          [
            p(a, radius, depth, y[i]),
            p(a, radius, depth, y[i] + 1.34),
            p(b, radius, depth, y[i] + 1.34),
            p(b, radius, depth, y[i]),
          ],
          light,
        );
      }
      if (k % [1, 4, 3, 2][detail] === 0)
        beam(out, 'trim', p(a, 83.58, 62.01, 5.55), p(a, 88.44, 65.39, 23.86), 0.16, 0.23, gray);
    }
  }
  for (const [ix, normal, tint, slot] of [
    [0, [0, -1, 0], base, 'wall'],
    [frame.length - 1, [0, 1, 0], silver, 'roof'],
  ]) {
    const ring = Array.from({ length: n }, (_, i) => point((2 * Math.PI * i) / n, ix));
    out.addConvexPolygon(slot, 'palette:#ffffff', ring, normal, (q) => [q[0], q[2]], tint);
  }
}
function entrances(out, detail) {
  box(out, 'wall', [-57, -0.3, 35.651], [55, 3.62, 54.362], base);
  box(out, 'glass', [-53, 0.62, 53.407], [52, 7.36, 54.416], dark);
  box(out, 'roof', [-55.2, 7.22, 38.962], [55.2, 8.08, 59.675], silver);
  box(out, 'trim', [-55.32, 7.4, 59.252], [55.32, 8.27, 59.998], light);
  box(out, 'wall', [39.13, -0.32, -45.584], [79, 5.51, -32.586], base);
  box(out, 'roof', [38.8, 5.5, -45.907], [79.55, 5.96, -31.108], gray);
  box(out, 'glass', [-75.2, -0.33, 30.107], [-65.3, 30.17, 42.912], blue);
  box(out, 'trim', [-75.54, 30.08, 29.953], [-64.95, 30.92, 43.151], silver);
  box(out, 'roof', [48.9, 5.5, 39.501], [76.13, 6.18, 51.474], silver);
  beam(out, 'trim', [73.22, -0.33, 49.904], [73.22, 5.61, 49.904], 0.48, 0.46, light);
  if (detail) {
    const count = [0, 8, 12, 17][detail];
    for (let i = 0; i < count; i++) {
      const x = -51.6 + (103.2 * i) / (count - 1);
      beam(out, 'trim', [x, -0.33, 56.133], [x, 7.45, 57.673], 0.23, 0.25, light);
      if (detail > 1) box(out, 'trim', [x - 0.053, 0.61, 54.4], [x + 0.053, 7.34, 54.51], gray);
    }
    const y = [5.7, 11.9, 17.5, 23.4, 28.2];
    for (const h of y) box(out, 'trim', [-75.47, h, 29.845], [-64.81, h + 0.18, 43.197], light);
    for (const x of [38.7, 45, 52, 59, 66, 73, 79.55])
      beam(out, 'trim', [x, 5.91, -45.122], [x, 6.98, -45.122], 0.07, 0.08, light);
    if (detail > 1)
      beam(out, 'trim', [38.72, 6.82, -45.122], [79.52, 6.82, -45.122], 0.075, 0.08, light);
  }
}
function palace(out, detail) {
  arena(out, detail);
  entrances(out, detail);
}
export const buildSkyline = layered(outward((out) => palace(out, 0), { maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => palace(out, 1), { maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => palace(out, 2), { maxTriangles: 16000 }));
export const buildCloseup = layered(outward((out) => palace(out, 3), { maxTriangles: 64000 }));
