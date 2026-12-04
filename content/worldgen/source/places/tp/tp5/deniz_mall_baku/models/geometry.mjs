import {
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  shell: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  ribs: { slot: 'trim', graph: 'metal_painted', roughness: 0.73 },
  tower: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.7 },
  window: {
    slot: 'window',
    localRef: 'palette:#687f84',
    name: 'Mall glass wings',
    roughness: 0.54,
  },
};
const stone = rgb('acad9d'),
  white = rgb('cdd1c6'),
  pearl = rgb('bbc2b8'),
  rim = rgb('b2bcb3'),
  dark = rgb('657e82'),
  bronze = rgb('a78d6b'),
  frame = rgb('a4aba2');
const profiles = [
  [19, 14, 22.4, 19.2],
  [33, 20, 33.2, 18.8],
  [52, 18.6, 32.1, 14.5],
  [70, 11.2, 24.2, 9.4],
  [86.7, 1.16, 8.4, 5.4],
];
const intermediateProfiles = [
  [24, 17.4, 28.5, 19.1],
  [42, 19.8, 33.8, 17.2],
  [61, 15.6, 29.4, 12.1],
  [78, 6.8, 14.4, 7.4],
];
function face(out, key, points, color) {
  quad(out, key, points, normalFor(points[0], points[1], points[2]), color);
}
function petal(out, a, detail) {
  const n = [3, 4, 6, 8][detail];
  const turn = (r, y, t) => [
    r * Math.cos(a) - t * Math.sin(a),
    y,
    r * Math.sin(a) + t * Math.cos(a),
  ];
  const sections =
    detail > 1
      ? profiles.flatMap((profile, i) =>
          i < intermediateProfiles.length ? [profile, intermediateProfiles[i]] : [profile],
        )
      : profiles;
  const arch = sections.map(([r, w, top, edge]) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = (2 * i) / n - 1;
      return turn(r, edge + (top - edge) * Math.cos((t * Math.PI) / 2), t * w);
    }),
  );
  for (let j = 0; j < arch.length - 1; j++) {
    const here = arch[j],
      next = arch[j + 1];
    for (let i = 0; i < n; i++)
      face(
        out,
        'shell',
        [here[i], here[i + 1], next[i + 1], next[i]],
        i === 0 || i === n - 1 ? pearl : white,
      );
    for (const edge of [0, n]) {
      const a = here[edge],
        b = next[edge];
      const c = [a[0], 0.66, a[2]],
        d = [b[0], 0.66, b[2]];
      const panel = edge === 0 ? [d, c, a, b] : [c, d, b, a];
      face(out, 'window', panel, dark);
    }
  }
  for (let i = 0; i < n; i++) {
    const a = arch.at(-1)[i],
      b = arch.at(-1)[i + 1];
    face(out, 'window', [[b[0], 0.66, b[2]], [a[0], 0.66, a[2]], a, b], dark);
  }
  if (detail) {
    for (const edge of [0, n])
      beamPath(
        out,
        'ribs',
        arch.map((row) => row[edge]),
        0.32,
        0.42,
        rim,
      );
    const seamRows = detail > 1 ? [arch[2], arch[4], arch[6]] : arch.slice(1, -1);
    for (const row of seamRows) {
      beamPath(out, 'ribs', row, 0.13, 0.16, frame);
      if (detail > 1) {
        for (const v of [row[0], row[n]])
          beamPath(out, 'ribs', [[v[0], 0.7, v[2]], v], 0.18, 0.21, frame);
      }
    }
  }
}
function build(out, detail) {
  const n = [12, 16, 24, 32][detail];
  const ring = (y, r, dx = 0, dz = 0) => radialRing(y, r, r, n, [dx, dz]);
  loft(out, 'base', [ring(-0.38, 83), ring(0.72, 83)], stone);
  loft(out, 'window', [ring(0.64, 38.8), ring(18.1, 37.58)], dark);
  loft(out, 'shell', [ring(17.84, 37.7), ring(19.85, 23.8)], pearl);
  for (let i = 0; i < 8; i++) petal(out, ((i - 0.5) * Math.PI) / 4, detail);
  loft(
    out,
    'tower',
    [
      ring(18.3, 11.7, -1.55),
      ring(30.0, 12.5, -1.04),
      ring(42.4, 10.28, 0.82),
      ring(47.9, 7.91, 2.55),
    ],
    bronze,
  );
  loft(out, 'window', [ring(47.82, 7.92, 2.55), ring(55.6, 6.35, 3.2)], dark);
  loft(out, 'tower', [ring(55.53, 6.62, 3.2), ring(62.55, 4.6, 4.13), ring(70, 0.21, 5.8)], bronze);
  if (!detail) loft(out, 'ribs', [ring(28.9, 12.55, -1.04), ring(29.16, 12.55, -1.04)], rim);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
