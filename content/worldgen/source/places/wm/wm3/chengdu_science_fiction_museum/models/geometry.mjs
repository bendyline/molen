import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Swept star-cloud roof and lakeside galleries in the Pidu Science Fiction Museum. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.51, metallic: 0.28 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.12 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#3e5665',
    name: 'tinted lakefront glass',
    roughness: 0.26,
    metallic: 0.16,
  },
  light: {
    slot: 'roof',
    localRef: 'palette:#455966',
    name: 'blue-grey atrium roof glazing',
    roughness: 0.34,
    metallic: 0.13,
  },
};
const pavement = [0.53, 0.56, 0.55];
const silver = [
  [0.66, 0.69, 0.69],
  [0.69, 0.71, 0.7],
  [0.72, 0.74, 0.73],
  [0.71, 0.72, 0.72],
];
const side = [0.61, 0.65, 0.66];
const soffit = [0.28, 0.29, 0.32];
const blue = [
  [0.25, 0.38, 0.45],
  [0.28, 0.42, 0.48],
  [0.31, 0.43, 0.49],
];
// OSM way 1215805937 in 96 directions, rounded to meters.
const radii = [
  93, 99, 108, 119, 128, 125, 110, 98, 88, 80, 74, 69, 66, 64, 65, 67, 70, 75, 79, 85, 92, 96, 97,
  99, 101, 104, 108, 112, 117, 123, 131, 140, 151, 164, 181, 185, 161, 134, 115, 101, 91, 83, 76,
  71, 66, 63, 61, 61, 63, 66, 70, 72, 69, 66, 62, 60, 58, 58, 59, 61, 76, 83, 93, 113, 124, 120,
  115, 108, 103, 104, 109, 117, 128, 141, 146, 125, 92, 91, 95, 103, 112, 117, 114, 105, 96, 90, 86,
  84, 82, 81, 80, 80, 81, 82, 84, 88,
];
function radius(a) {
  const f = ((-a / (Math.PI * 2)) * radii.length + radii.length) % radii.length;
  const k = Math.floor(f);
  return radii[k] + (radii[(k + 1) % radii.length] - radii[k]) * (f - k);
}

function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function canopy(a, t) {
  const span = radius(a);
  const r = 11 + (span - 11) * t;
  const y = 31 - 10 * t + Math.sin(3 * a) * t * 1.6 - (span - 90) * t * t * 0.045;
  return [r * Math.cos(a), y, r * Math.sin(a)];
}
function roof(out, detail) {
  const count = { master: 96, district: 48, skyline: 24 }[detail];
  const bands =
    detail === 'master'
      ? [0, 0.12, 0.24, 0.39, 0.55, 0.71, 0.83, 0.93, 1]
      : detail === 'district'
        ? [0, 0.22, 0.44, 0.64, 0.84, 1]
        : [0, 0.3, 0.61, 0.83, 1];
  const levels = bands.map((t) =>
    Array.from({ length: count }, (_, i) => canopy((-2 * Math.PI * i) / count, t)),
  );
  const bottomY = (y, t) => Math.max(2.7, y - (4.6 - 3.2 * t));
  for (let j = 1; j < levels.length; j++) {
    const [a, b] = [levels[j - 1], levels[j]];
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count;
      const color = silver[(Math.floor(i / 3) + (j % 3)) % silver.length];
      face(out, 'roof', [a[i], b[i], b[k], a[k]], color);
      {
        const bottom = (p, t) => [p[0], bottomY(p[1], t), p[2]];
        face(
          out,
          'trim',
          [
            bottom(a[i], bands[j - 1]),
            bottom(a[k], bands[j - 1]),
            bottom(b[k], bands[j]),
            bottom(b[i], bands[j]),
          ],
          soffit,
        );
      }
    }
  }
  const edge = levels.at(-1);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    const floor = (p) => [p[0], bottomY(p[1], 1), p[2]];
    face(out, 'trim', [floor(edge[i]), floor(edge[k]), edge[k], edge[i]], side);
  }
  loft(
    out,
    'light',
    [radialRing(29.8, 12.5, 12.5, 18), radialRing(32.5, 11.1, 11.1, 18)],
    [0.22, 0.32, 0.39],
  );
}

function volume(out, detail) {
  const count = { master: 48, district: 48, skyline: 24 }[detail];
  const outline = (t, y) =>
    Array.from({ length: count }, (_, i) => {
      const a = (-2 * Math.PI * i) / count;
      const p = canopy(a, t);
      return [p[0], typeof y === 'number' ? y : Math.min(p[1] - 1.8, 26.5), p[2]];
    });
  const deck = outline(0.73, 3.2);
  loft(out, 'base', [outline(0.74, -6), deck], pavement, { cap: false });
  for (let i = 0; i < count; i++) {
    const q = [[0, 3.2, 0], deck[i], deck[(i + 1) % count]];
    out.addTriangle(
      'base',
      'palette:#ffffff',
      q,
      normalFor(...q),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      pavement,
    );
  }
  const foot = outline(0.61, 3.03),
    mid = outline(0.66, 10.5),
    upper = outline(0.68);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    face(out, 'glass', [foot[i], foot[k], mid[k], mid[i]], blue[i % blue.length]);
    face(out, 'glass', [mid[i], mid[k], upper[k], upper[i]], blue[(i + 1) % blue.length]);
  }
  if (detail !== 'skyline') {
    const trim = (p, offset) => [p[0] * 1.008, p[1] + offset, p[2] * 1.008];
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count;
      face(
        out,
        'trim',
        [trim(mid[i], -0.19), trim(mid[k], -0.19), trim(mid[k], 0.15), trim(mid[i], 0.15)],
        side,
      );
    }
  }
  box(out, 'base', [-17, -6, 38], [22, 3.22, 91], pavement);
  for (let i = 0; i < 24; i++)
    box(out, 'base', [-17, -6, 90.9 + i * 0.9], [22, 3.08 - i * 0.27, 91.82 + i * 0.9], pavement);
  box(out, 'wall', [-13.3, 3.17, 63], [13.4, 9.42, 68], soffit);
}
function build(out, detail) {
  volume(out, detail);
  roof(out, detail);
}
export const buildModel = outward((out) => build(out, 'master'), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
