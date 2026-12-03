import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  slab: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.98 },
  block: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  edging: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
};
const stone = ['b6a183', 'bda989', 'c0af91', 'b4a486', 'ad987b', 'c6b394'].map(rgb);
const F = wallFace(...site.frame),
  Y = (y) => site.grade + y;
const XZ = ([x, , z]) => [x, z];
const p = ([x, z]) => XZ(F.P(x, 0, z));
const rect = (a, b, c, d) =>
  [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map(p);

function brokenWall(out, [a, b, width, base, crest, missing], detail, i) {
  const S = wallFace(p(a), p(b));
  const count = Math.max(1, Math.ceil(S.length / (detail === 0 ? 4.8 : 2.35)));
  for (let j = 0; j < count; j++) {
    const t = (j + 0.5) / count;
    if (missing && t >= missing[0] && t <= missing[1]) continue;
    const start = (S.length * j) / count,
      end = (S.length * (j + 1)) / count;
    const low = Math.min(Y(base), site.foundation),
      breaks = ((i * 73 + j * 41) % 13) * 0.052;
    const h = Y(crest - breaks),
      k = (i + 3 * j) % stone.length;
    fbox(out, 'masonry', S, start, end, low, h, -width * 0.47, width * 0.5, stone[k]);
    if (detail >= 1) {
      const inset = 0.11 + (j % 3) * 0.076;
      if (h - low > 0.65)
        fbox(
          out,
          'block',
          S,
          start + inset,
          end - 0.09,
          h - 0.28,
          h + 0.081,
          -width * 0.4,
          width * 0.42,
          stone[(k + 2) % 6],
        );
    }
    if (detail >= 2 && (i + j) % 3 === 1)
      fbox(
        out,
        'block',
        S,
        start - 0.04,
        start + 0.46,
        low,
        low + 0.24,
        -width * 0.55,
        width * 0.55,
        stone[(k + 1) % 6],
      );
  }
}

const walls = [
  [[3.2, 24.1], [3.2, 35.08], 1.01, -0.66, 0.77],
  [[3.17, 24.08], [14.72, 23.87], 1.13, -0.61, 1.09, [0.45, 0.63]],
  [[14.91, 24.09], [14.91, 35.21], 0.93, -0.66, 1.3, [0.69, 0.88]],
  [[14.9, 25.31], [27.16, 25.29], 0.89, -0.83, 0.89],
  [[27.22, 25.35], [27.22, 35.26], 0.95, -0.82, 1.42, [0.36, 0.56]],
  [[27.15, 25.3], [35.13, 25.45], 0.87, -0.4, 0.75],
  [[35.1, 25.4], [35.06, 36.19], 1.15, -0.4, 1.67, [0.44, 0.71]],
  [[3.3, 35.2], [35.34, 35.2], 0.84, -0.69, 1.28, [0.44, 0.59]],
  [[4.97, 35.21], [4.9, 47.12], 1.03, -0.19, 1.37, [0.57, 0.82]],
  [[16.37, 35.21], [16.28, 46.4], 0.71, -0.17, 0.95, [0.49, 0.77]],
  [[5.3, 46.38], [16.3, 46.38], 0.88, -0.17, 1.24],
  [[16.39, 49.9], [26.47, 49.8], 0.88, 0.08, 1.86, [0.35, 0.49]],
  [[26.52, 36.33], [26.49, 49.91], 1.05, 0.06, 1.52],
  [[4.62, 50.0], [4.61, 60.79], 0.84, 0.56, 1.89, [0.42, 0.64]],
  [[4.63, 60.77], [12.66, 60.82], 1.08, 0.54, 2.52],
  [[12.66, 50.0], [12.65, 60.77], 0.96, 0.52, 2.07, [0.49, 0.69]],
  [[4.65, 50.0], [12.66, 49.99], 0.8, 0.53, 1.47, [0.28, 0.55]],
  [[1.09, 13.43], [9.5, 13.16], 1.33, -0.25, 1.28],
  [[10.11, 12.92], [15.9, 15.03], 1.13, -0.29, 1.23],
  [[20.22, 13.86], [21.7, 19.98], 0.89, -0.34, 1.15],
];
function basinSteps(out) {
  const u = 15.43,
    d = 30.89;
  for (let i = 0; i < 5; i++)
    fbox(
      out,
      'edging',
      F,
      u,
      u + 2.21 + i * 0.28,
      Y(-0.83),
      Y(-0.6 + i * 0.2),
      d,
      d + 2.44,
      stone[(i + 2) % 6],
    );
}
function draw(out, detail) {
  const mesh = withFootprintCaps(out);
  for (const [i, { u, d, floor }] of site.areas.entries())
    extrude(mesh, 'slab', rect(...u, ...d), Y(floor - 0.31), Y(floor), stone[(i + 2) % 6]);
  for (const [i, w] of walls.entries()) brokenWall(out, w, detail, i);
  basinSteps(out);
  if (detail >= 1) {
    for (const [i, [u, d, y, h]] of [
      [11.9, 22.65, -0.3, 0.5],
      [6.25, 34.72, -0.39, 0.61],
      [19.93, 39.65, 0.21, 0.45],
      [33.21, 33.31, -0.18, 0.35],
      [22.69, 44.82, 0.23, 0.49],
      [9.51, 56.31, 0.8, 0.39],
      [10.85, 57.42, 0.81, 0.55],
    ].entries()) {
      fbox(
        out,
        'masonry',
        F,
        u,
        u + 1.2 + (i % 3) * 0.25,
        Y(y),
        Y(y + h),
        d,
        d + 0.64,
        stone[(i + 2) % 6],
      );
    }
  }
  if (detail >= 2) {
    for (const [j, { u, d, floor }] of site.areas.entries()) {
      const m = Math.floor((u[1] - u[0] - 1.3) / 2),
        n = Math.floor((d[1] - d[0] - 1.3) / 2.1);
      for (let a = 0; a < m; a++)
        for (let b = 0; b < n; b++) {
          if ((a * 11 + b * 7 + j * 3) % 8 === 0) continue;
          const x = u[0] + 0.56 + 2 * a,
            z = d[0] + 0.53 + 2.1 * b;
          fbox(
            out,
            'slab',
            F,
            x,
            x + 1.965,
            Y(floor - 0.021),
            Y(floor + 0.019),
            z,
            z + 2.058,
            stone[(a + 3 * b + j) % 6],
          );
        }
    }
  }
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
