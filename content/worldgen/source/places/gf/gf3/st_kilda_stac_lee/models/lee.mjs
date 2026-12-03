import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.98 },
  tide: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.91 },
  ledge: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  guano: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Pale lichen and seabird stains',
    roughness: 0.97,
  },
};

const cold = rgb('747e88'),
  warm = rgb('98958a'),
  shade = rgb('41474f'),
  pale = rgb('ddd9c7'),
  chalk = rgb('ede7d5');
const tideDark = rgb('45484a'),
  tideGreen = rgb('5d624b'),
  wetOchre = rgb('776e53');
const { land, summitLocal } = site;
const ring = outwardRing(land);
const [sx, sz] = summitLocal;
const [cx, cz] = [-5.3, -5.1];
const clamp = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const at = (points, i) => points[(i + points.length) % points.length];

// Shoreline rows retain the exact archived perimeter. The crest position and vertical height
// are also measured. Rakes and the cliff-face terraces between them are set from the photographs.
const profile = [
  [-2.4, 1, 1, 0, 0, 0],
  [0, 1, 1, 0, 0, 0],
  [4.1, 0.991, 0.995, 0.2, 0.16, 0.44],
  [11.0, 0.977, 0.979, -0.8, -0.3, 1.16],
  [22.9, 0.942, 0.953, -2.1, -0.9, 2.11],
  [35.5, 0.951, 0.949, -2.0, -1.75, 2.4],
  [47.3, 0.93, 0.94, -2.9, -2.33, 4.1],
  [61.7, 0.904, 0.908, -4.05, -3.4, 4.68],
  [76.1, 0.852, 0.874, -4.28, -4.9, 5.96],
  [87.4, 0.838, 0.836, -5.75, -6.22, 5.13],
  [100.9, 0.768, 0.789, -5.83, -7.2, 6.8],
  [113.8, 0.692, 0.732, -3.21, -9.66, 6.26],
  [127.5, 0.599, 0.651, -0.54, -11.72, 5.31],
  [139.1, 0.491, 0.544, 3.14, -14.53, 4.65],
  [149.5, 0.397, 0.423, 6.03, -16.18, 3.88],
  [157.9, 0.288, 0.313, 8.18, -18.41, 2.97],
  [164.9, 0.176, 0.198, 10.44, -20.61, 1.86],
  [169.4, 0.079, 0.101, 11.07, -22.37, 0.82],
  [171.2, 0.028, 0.047, sx - 0.42, sz - 0.79, 0.38],
];

function perimeter(subdivisions) {
  return ring.flatMap(([a, b], i) => {
    const [c, d] = at(ring, i + 1);
    return Array.from({ length: subdivisions }, (_, j) => [
      lerp(a, c, j / subdivisions),
      lerp(b, d, j / subdivisions),
    ]);
  });
}

function obliqueContact(angle, h) {
  return (
    h +
    19 * Math.cos(angle + 0.77) +
    5 * Math.sin(2 * angle - 0.51) +
    2.8 * Math.sin(angle * 9 + 0.33)
  );
}

function position([u, v], row, strength) {
  const [h, rx, rz, x, z, wave] = row;
  const a = Math.atan2(v - cz, u - cx);
  const relief =
    (0.027 * Math.sin(7 * a + h * 0.052) +
      0.024 * Math.cos(13 * a - 0.091 * h) +
      0.017 * Math.sin(22 * a + 0.133 * h)) *
    strength;
  const joint = Math.max(0, 1 - Math.abs(Math.sin(5.51 * a + h * 0.031)) / 0.24);
  const terrace = Math.max(0, Math.sin(obliqueContact(a, h) * 0.191 + 0.33) - 0.64);
  const side =
    1 + (relief - 0.029 * joint + 0.16 * terrace * strength) * Math.min(1, Math.max(0, h * 0.047));
  const jitter =
    wave *
    (0.5 * Math.sin(3 * a + 0.18) +
      0.33 * Math.cos(5 * a - 0.15 + h * 0.037) +
      0.17 * Math.sin(a * 8 - h * 0.055));
  return [x + rx * u * side, Math.min(171.69, h + jitter), z + rz * v * side];
}

function shadeFace(position, h, part) {
  const angle = Math.atan2(position[2] - cz, position[0] - cx);
  if (h < 4.2) return mix(tideDark, wetOchre, 0.23 + 0.12 * Math.sin(angle * 8 + part * 0.77));
  if (h < 11.1)
    return mix(
      mix(tideDark, tideGreen, 0.57),
      cold,
      0.43 + 0.15 * Math.sin(angle * 9 + part * 0.77),
    );
  const gray =
    0.46 +
    0.22 * Math.sin(angle * 3 - 0.6) +
    0.11 * Math.sin(angle * 6 - h * 0.11) +
    0.058 * Math.sin(angle * 17 + part * 2.8);
  const color = mix(cold, warm, clamp(gray));
  const season =
    0.24 * Math.sin(angle * 5.85 + 1.16) +
    0.14 * Math.sin(angle * 17.1 - 0.29) +
    0.06 * Math.cos(angle * 23.5 + h * 0.058);
  const upper = clamp((h - 77) / 92);
  const broadGuano = clamp(
    0.021 + 0.49 * upper + 0.38 * Math.max(0, Math.cos(angle - 2.27)) * upper + season * 0.14,
  );
  const contact = Math.max(0, Math.sin(obliqueContact(angle, h) * 0.191 + 0.33) - 0.64);
  const wash = clamp(broadGuano + contact * (0.67 + 0.29 * Math.sin(angle * 7 + 0.9)));
  const notch = clamp(Math.sin(8 * angle - 0.48 + 0.06 * h) - 0.76) * 0.51;
  return mix(mix(color, shade, notch), pale, wash);
}

function tinge(out, a, b, c, grade, phase) {
  const dot = (w) => a.map((x, i) => x * w[0] + b[i] * w[1] + c[i] * w[2]);
  const top = dot([0.66, 0.2, 0.14]),
    mid = dot([0.38, 0.43, 0.19]),
    end = dot([0.36, 0.16, 0.48]);
  const lift = ([x, y, z]) => [x + (x - cx) * 0.00048, y + 0.033, z + (z - cz) * 0.00048];
  tri(out, 'guano', lift(top), lift(mid), lift(end), mix(pale, chalk, clamp(grade + 0.12 * phase)));
}

function build(out, stage) {
  const vertices = perimeter([1, 1, 2, 3][stage]);
  const levels =
    stage === 0
      ? [0, 1, 3, 6, 8, 10, 12, 14, 16, 18]
      : stage === 1
        ? [0, 1, 2, 4, 6, 8, 10, 11, 12, 14, 16, 17, 18]
        : profile.map((_, i) => i);
  const brightness = [0.44, 0.67, 0.86, 1][stage];
  const rows = levels.map((k) => vertices.map((p) => position(p, profile[k], brightness)));
  for (let i = 1; i < rows.length; i++)
    for (let j = 0; j < vertices.length; j++) {
      const a = rows[i - 1][j],
        b = at(rows[i - 1], j + 1),
        c = at(rows[i], j + 1),
        d = rows[i][j];
      const h = profile[levels[i]][0];
      const color = shadeFace(d, h, Math.floor(j / [1, 1, 2, 3][stage]));
      const face = h <= 4.1 ? 'tide' : h >= 123 && (j + i * 2) % 8 === 0 ? 'ledge' : 'rock';
      tri(out, face, a, c, d, color);
      tri(out, face, a, b, c, mix(color, shade, (i + j) % 3 === 0 ? 0.076 : 0.021));
      if (stage >= 2 && h > 65 && h < 166 && (j * 13 + i * 23) % 37 === 5 && d[0] < 61)
        tinge(out, a, c, d, 0.28 + (i % 4) * 0.09, j % 3);
    }
  const last = rows.at(-1),
    top = [sx, site.summitElevation, sz];
  for (let j = 0; j < last.length; j++) {
    const a = at(last, j),
      b = at(last, j + 1);
    tri(out, 'ledge', top, a, b, mix(pale, chalk, 0.39 + 0.26 * Math.sin(0.63 * j)));
  }
  withFootprintCaps(out).addCap(
    'tide',
    'stac-lee-below-water',
    ring,
    [],
    () => -2.4,
    [0, -1, 0],
    (p) => p,
    tideDark,
  );
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
