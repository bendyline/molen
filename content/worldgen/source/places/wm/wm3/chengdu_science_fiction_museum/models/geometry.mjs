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
    localRef: 'palette:#5d7984',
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
const soffit = [0.42, 0.47, 0.47];
const blue = [
  [0.25, 0.38, 0.45],
  [0.28, 0.42, 0.48],
  [0.31, 0.43, 0.49],
];
const lengths = [115, 142, 103, 136, 129, 105];

function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function canopy(a, t) {
  const petal = (((a / (Math.PI / 3)) % 6) + 6) % 6;
  const p = Math.floor(petal);
  const next = (p + 1) % 6;
  const length = lengths[p] + (lengths[next] - lengths[p]) * (petal - p);
  const ray = Math.pow(0.5 + 0.5 * Math.cos(a * 6), 1.65);
  const reach = 62 + (length - 62) * ray + 8 * Math.sin(2 * a - 0.7);
  const theta = a + 0.29 * t * t;
  const r = 11 + (reach - 11) * t;
  const wing = 31 - 15 * t - 9 * t * t * ray + 2.8 * Math.sin(a * 3 + 0.9) * (t + 0.18);
  return [r * Math.cos(theta), wing, r * Math.sin(theta) * 0.86];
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
      if (detail !== 'skyline') {
        const bottom = (p, t) => [p[0], bottomY(p[1], t), p[2]];
        face(
          out,
          'trim',
          [
            bottom(a[i], bands[j - 1]),
            bottom(b[i], bands[j]),
            bottom(b[k], bands[j]),
            bottom(a[k], bands[j]),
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
    [radialRing(29.8, 12.5, 10.7, 18), radialRing(32.5, 11.1, 9.5, 18)],
    [0.22, 0.32, 0.39],
  );
}

function volume(out, detail) {
  const count = { master: 48, district: 32, skyline: 14 }[detail];
  const outline = (t, y) =>
    Array.from({ length: count }, (_, i) => {
      const a = (-2 * Math.PI * i) / count;
      const p = canopy(a, t);
      return [p[0], typeof y === 'number' ? y : Math.min(p[1] - 3.1, 25.8), p[2]];
    });
  const deck = outline(0.73, 3.2);
  loft(out, 'base', [outline(0.74, 0), deck], pavement, { cap: false });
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
  box(out, 'base', [-24, 0, 37], [23.4, 3.22, 118], pavement);
  for (let i = 0; i < 5; i++)
    box(
      out,
      'base',
      [-24, 0, 118 + i * 1.32],
      [23.4, 3.17 - i * 0.52, 119.37 + i * 1.32],
      pavement,
    );
  box(out, 'wall', [-13.3, 3.17, 44], [13.4, 9.42, 46.2], soffit);
}
function build(out, detail) {
  volume(out, detail);
  roof(out, detail);
}
export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
