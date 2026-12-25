/** Picture-based Arundel Castle exterior on its hill: courts and wall feet follow the open 1 m lidar ground. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { arundelParts, arundelPlanPoint } from './arundel-castle-model.mjs';
import { normalFor } from './authored-structure-mesh.mjs';
import { layered } from './layered-faces.mjs';

const grade = JSON.parse(
  readFileSync(
    new URL(
      '../../../content/worldgen/source/places/gc/gcp/arundel_castle/lidar-ground.json',
      import.meta.url,
    ),
  ),
);
const BARBICAN = arundelPlanPoint(-61, 31.2);
/** Bilinear value of one of the two lidar grids; both lie in the plan axes of the castle. */
function sample(g, x, z) {
  const u = Math.max(0, Math.min(g.width - 1.000001, (x - g.origin[0]) / g.stepMeters)),
    v = Math.max(0, Math.min(g.height - 1.000001, (z - g.origin[1]) / g.stepMeters)),
    i = Math.floor(u),
    j = Math.floor(v),
    fx = u - i,
    fz = v - j,
    at = (a, b) => g.heights[(j + b) * g.width + i + a];
  return (
    (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fz) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fz
  );
}
// Meters by which a part may leave the levels before it is cut along them.
const BEND = {
    district: { complex: 2, courtyard: 2 },
    street: { complex: 0.7, courtyard: 0.7 },
    closeup: { complex: 0.25, courtyard: 0.25 },
  },
  COURT = 6, // quadrangle court above the model zero
  SUMMIT = 0.93, // surveyed motte summit (46.5 m) against the published round 20 m
  CO = Math.cos(grade.planAngleRadians),
  SI = Math.sin(grade.planAngleRadians),
  plan = (x, z) => [x * CO + z * SI, -x * SI + z * CO];
/** Lowest bare ground near a point, above the model zero. */
export function arundelGround(x, z) {
  return sample(grade.grid, ...plan(x, z)) - grade.baseElevationMeters;
}
/** The northern ward and its banks lie up to 15 m above the quadrangle court. */
export function arundelWardLevel(x, z) {
  return sample(grade.levels, ...plan(x, z));
}
/** How far the ward level leaves the plane through a triangle, sampled over its area. */
function bend(p) {
  const [a, b, c] = p.map(([x, , z]) => arundelWardLevel(x, z));
  let most = 0;
  for (let i = 0; i <= 6; i++)
    for (let j = 0; j <= 6 - i; j++) {
      const w = [i / 6, j / 6, (6 - i - j) / 6],
        [x, z] = [0, 2].map((k) => w.reduce((sum, v, n) => sum + v * p[n][k], 0));
      most = Math.max(most, Math.abs(arundelWardLevel(x, z) - w[0] * a - w[1] * b - w[2] * c));
    }
  return most;
}
/** Cut a triangle along the level grid where it bends by more than the tolerance. */
function alongLevels(p, tolerance) {
  if (bend(p) <= tolerance) return [p];
  const g = grade.levels,
    q = p.map(([x, , z]) => plan(x, z)),
    span = (k) => [Math.min(...q.map((v) => v[k])), Math.max(...q.map((v) => v[k]))];
  let parts = [p];
  for (const k of [0, 1])
    for (let i = 0; i < (k ? g.height : g.width); i++) {
      const at = g.origin[k] + i * g.stepMeters;
      if (at <= span(k)[0] + 0.02 || at >= span(k)[1] - 0.02) continue;
      parts = parts.flatMap((part) => {
        const side = (v) => plan(v[0], v[2])[k] - at,
          halves = [[], []];
        for (let j = 0; j < part.length; j++) {
          const a = part[j],
            b = part[(j + 1) % part.length],
            sa = side(a),
            sb = side(b);
          if (sa >= 0) halves[0].push(a);
          if (sa <= 0) halves[1].push(a);
          if (sa * sb < 0) {
            const c = a.map((v, n) =>
              n === 1 && v === b[1] ? v : v + ((b[n] - v) * sa) / (sa - sb),
            );
            for (const half of halves) half.push(c);
          }
        }
        return halves.filter((half) => half.length > 2);
      });
    }
  return parts;
}
const PLAIN_LAWNS = [
  [
    [
      [-62, 16],
      [-86, 18],
      [-124, 6],
      [-130, -20],
      [-128, -42],
      [-62, -44],
    ],
    [7, 7, 7, 7, 7, 7],
  ],
  [
    [
      [-62, 16],
      [-62, -44],
      [0, -44],
      [0, -37],
      [-48, -34],
      [-48, 14],
    ],
    [7, 7, 6, 5, 0, 0],
  ],
  [
    [
      [-48, 14],
      [-48, -34],
      [0, -30],
      [105, -29],
      [106, 4],
      [36, 15],
    ],
    [0, 0, 0, 0, 0, 0],
  ],
];
function reviewed(o, level) {
  const far = level === 'skyline';
  const plain = far || level === 'district';
  let lawn;
  const emitter = (name) => (s, r, polygon, n, _uv, c) => {
    if (far && n[1] < -0.98) return;
    if (s === 'lawn') lawn = [r, c];
    if (plain && name === 'courtyard' && Math.abs(polygon[0][1] - 0.015) < 1e-4) return;
    const follows = name === 'complex' || name === 'courtyard',
      col = c;
    let fixed = 0;
    if (name === 'gates') {
      const mid = [0, 2].map((k) => polygon.reduce((sum, v) => sum + v[k], 0) / polygon.length);
      if (plan(...mid)[0] < -50) fixed = arundelWardLevel(...BARBICAN);
    }
    // Each level bends as finely as its triangle ceiling allows; the far one only at its corners.
    for (const part of follows && !far ? alongLevels(polygon, BEND[level][name]) : [polygon]) {
      const ps = part.map(([x, y, z]) => {
        const lift = follows ? arundelWardLevel(x, z) : fixed,
          height = name === 'motte' ? y * SUMMIT : name === 'keep' ? y - 20 * (1 - SUMMIT) : y;
        return [
          x,
          y === 0 && n[1] < 0.98
            ? Math.min(COURT - 0.5 + lift, arundelGround(x, z) - 1)
            : height + COURT + lift,
          z,
        ].map(Math.fround);
      });
      for (let i = 1; i < ps.length - 1; i++) {
        const t = [ps[0], ps[i], ps[i + 1]],
          m = normalFor(...t);
        if (Math.hypot(...m) < 0.5) continue;
        o.addTriangle(
          s,
          r,
          t,
          m,
          [
            [0, 0],
            [1, 0],
            [0, 1],
          ],
          col,
        );
      }
    }
  };
  const d = { skyline: 0, district: 1, street: 2, closeup: 3 }[level];
  for (const [name, build] of Object.entries(arundelParts)) {
    const emit = emitter(name);
    build(
      Object.fromEntries(['addQuad', 'addTriangle', 'addConvexPolygon'].map((k) => [k, emit])),
      d,
    );
  }
  // At these ranges plain sheets stand for the lawns: the ward, the slope into the ditch and the
  // quadrangle, each at its surveyed level.
  if (plain)
    for (const [corners, rise] of PLAIN_LAWNS)
      for (let i = 1; i < corners.length - 1; i++) {
        const t = [corners[0], corners[i], corners[i + 1]].map(([x, z], j) => {
            const [e, q] = arundelPlanPoint(x, z);
            return [e, COURT + rise[[0, i, i + 1][j]], q].map(Math.fround);
          }),
          up = normalFor(...t)[1] < 0 ? [t[0], t[2], t[1]] : t;
        o.addTriangle(
          'lawn',
          lawn[0],
          up,
          normalFor(...up),
          [
            [0, 0],
            [1, 0],
            [0, 1],
          ],
          lawn[1],
        );
      }
}
export const buildArundelReviewedMaster = layered((o) => reviewed(o, 'closeup'));
export const buildArundelReviewedSkyline = layered((o) => reviewed(o, 'skyline'));
export const buildArundelReviewedDistrict = layered((o) => reviewed(o, 'district'));
export const buildArundelReviewedStreet = layered((o) => reviewed(o, 'street'));
export const buildArundelReviewedCloseup = layered((o) => reviewed(o, 'closeup'));
