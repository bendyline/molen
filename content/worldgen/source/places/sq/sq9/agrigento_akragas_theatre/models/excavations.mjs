import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  at,
  face,
  floorSampler,
  mix,
  pairs,
  palette,
  planarMid,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  dressed: surface('wall', 'stone_limestone_raw', 0.93),
  rock: surface('foundation', 'stone_limestone_weathered', 0.98),
  soil: surface('foundation', 'stone_sandstone_raw', 0.99),
};

const color = palette({
  earth: '9e846a',
  bed: 'ad9d83',
  ochre: 'b7a181',
  buff: 'c6b498',
  rubble: 'a99b83',
  grey: 'b7ae9d',
  pale: 'd5c4a9',
});
const stock = floorSampler(site.terrainGrid);
const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

function variation(seed, salt) {
  let v = Math.imul(seed + 21, 0x9e3779b1) ^ Math.imul(salt + 91, 0x85ebca6b);
  v = Math.imul(v ^ (v >>> 16), 0x27d4eb2d);
  return ((v ^ (v >>> 13)) >>> 0) / 0x100000000;
}

function excavatedBed(out, edge, depth, level, id) {
  const center = planarMid(edge);
  const contour = edge.flatMap((p, i) => {
    const next = edge[(i + 1) % edge.length];
    return level < 2 ? [p] : [p, blend(p, next, 0.5)];
  });
  const inner = contour.map((p) => blend(p, center, 0.12));
  const rim = contour.map((p) => blend(p, center, -0.008));
  const upper = rim.map((p) => at(p, stock(p) - 0.018));
  const lower = inner.map((p) => at(p, stock(p) - depth));
  for (let i = 0; i < contour.length; i++) {
    const j = (i + 1) % contour.length;
    const tint = blend(color.earth, color.ochre, variation(id, i) * 0.57);
    face(out, 'soil', [upper[i], upper[j], lower[j], lower[i]], [0, 1, 0], tint);
  }
  const indices = triangulate(inner.flat());
  for (let i = 0; i < indices.length; i += 3) {
    face(
      out,
      'soil',
      indices.slice(i, i + 3).map((index) => lower[index]),
      [0, 1, 0],
      color.bed,
    );
  }
}

function cutRock(out, { points, width, height }, depth, level, id) {
  const stations = pairs(points).flatMap(([a, b]) =>
    level < 2 ? [a] : [a, blend(a, b, 0.37), blend(a, b, 0.74)],
  );
  stations.push(points.at(-1));
  const profile = stations.map((p, i) => {
    const a = stations[Math.max(0, i - 1)],
      b = stations[Math.min(stations.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (a[1] - b[1]) / d,
      dz = (b[0] - a[0]) / d;
    const shade = width * (0.46 + 0.07 * variation(id, i));
    const foot = stock(p) - depth - 0.03;
    const top = foot + height * (0.84 + 0.21 * variation(id + 9, i));
    return [
      [p[0] - dx * shade, foot, p[1] - dz * shade],
      [p[0] - dx * shade * 0.72, top - 0.08, p[1] - dz * shade * 0.72],
      [p[0] + dx * shade * 0.56, top, p[1] + dz * shade * 0.56],
      [p[0] + dx * shade, foot, p[1] + dz * shade],
    ];
  });
  for (const [i, [a, b]] of pairs(profile).entries()) {
    const tint = blend(color.ochre, color.grey, 0.19 + variation(id, i) * 0.53);
    for (let j = 0; j < 3; j++)
      face(out, 'rock', [a[j], b[j], b[j + 1], a[j + 1]], [0, 1, 0], tint);
  }
}

function stones(out, { kind, points, width, height }, depth, level, id) {
  const slot = kind === 'dressed' ? 'dressed' : 'rock';
  for (const [index, [a, b]] of pairs(points).entries()) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const normal = [(a[1] - b[1]) / length, (b[0] - a[0]) / length];
    const atOffset = (t, d) => blend(a, b, t).map((x, i) => x + d * normal[i]);
    const bottom = (p) => stock(p) - depth - 0.052;
    const rubble = kind === 'rubble';
    const n = Math.max(
      1,
      Math.ceil(length / ([4.4, 2.05, 1.07, 0.74][level] * (rubble ? 0.81 : 1))),
    );
    if (rubble) {
      const rim = [
        atOffset(0, -width * 0.48),
        atOffset(0, width * 0.48),
        atOffset(1, width * 0.47),
        atOffset(1, -width * 0.47),
      ];
      loft(
        out,
        slot,
        [
          rim.map((p) => at(p, bottom(p))),
          rim.map((p, i) => at(p, bottom(p) + height * (0.39 + 0.11 * variation(id, index + i)))),
        ],
        color.ochre,
      );
    }
    for (let i = 0; i < n; i++) {
      const seed = id * 53 + i * 7 + index * 97;
      const gap = 0.021 / length;
      const divide = (j) =>
        (j +
          (j === 0 || j === n
            ? 0
            : (variation(id, j + index * 71) - 0.5) * (rubble ? 0.77 : 0.52))) /
        n;
      const t = divide(i) + gap;
      const u = divide(i + 1) - gap;
      const w = width * (0.43 + variation(seed, 1) * 0.082);
      const outline = [atOffset(t, -w), atOffset(u, -w), atOffset(u, w), atOffset(t, w)].reverse();
      const center = planarMid(outline);
      const shape =
        level < 2
          ? outline
          : outline.flatMap((p, j) => [
              blend(p, outline[(j + 3) % 4], 0.1 + variation(seed, j) * (rubble ? 0.25 : 0.09)),
              blend(
                p,
                outline[(j + 1) % 4],
                0.08 + variation(seed, j + 14) * (rubble ? 0.14 : 0.04),
              ),
            ]);
      const head = height * (0.68 + variation(seed, 3) * 0.41);
      const tint =
        slot === 'dressed'
          ? blend(color.buff, i % 3 === 1 ? color.grey : color.pale, variation(seed, 2) * 0.75)
          : blend(color.buff, i % 3 === 1 ? color.grey : color.ochre, variation(seed, 2) * 0.79);
      loft(
        out,
        slot,
        [
          shape.map((p) => at(p, bottom(p) + (rubble ? height * 0.34 : 0))),
          shape.map((p, j) =>
            at(
              blend(p, center, level < 2 ? 0.025 : rubble ? 0.18 : 0.095),
              bottom(p) + head + variation(seed, j + 7) * (rubble ? 0.092 : 0.048),
            ),
          ),
        ],
        tint,
      );
    }
  }
}

function build(out, level) {
  for (const [i, { edge, depth, courses }] of site.beds.entries()) {
    excavatedBed(out, edge, depth, level, 19 + i * 29);
    for (const [j, course] of courses.entries()) {
      const form = course.kind === 'rock' ? cutRock : stones;
      form(out, course, depth, level, i * 37 + j);
    }
  }
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['rock', 'soil'], grade: -4 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['rock', 'soil'], grade: -4 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['rock', 'soil'], grade: -4 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['rock', 'soil'], grade: -4 });
export const buildMaster = buildCloseup;
