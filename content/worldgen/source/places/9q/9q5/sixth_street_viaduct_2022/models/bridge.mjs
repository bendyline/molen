/** Civil alignment, curved deck, concrete tied arches and three public approach ramps. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { alignment } from './alignment.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const concrete = rgb('c5c6bf');
const pier = rgb('b0b4ad');
const travel = rgb('848681');
const white = rgb('d9dbd2');
const silver = rgb('879294');
const yellow = rgb('d6b567');
const cant = Math.tan((9 * Math.PI) / 180);
const deckHalf = 15.24;
const oldWest = -215.666;

function evaluate(points, x) {
  let next = points.findIndex(([station]) => station >= x);
  if (next <= 0) next = next < 0 ? points.length - 1 : 1;
  const [a, u] = points[next - 1],
    [b, v] = points[next];
  return u + ((v - u) * (x - a)) / (b - a);
}

export function deckPoint(x, offset = 0, lift = 0) {
  const z = evaluate(alignment.points, x);
  const direction = evaluate(alignment.points, x + 0.6) - evaluate(alignment.points, x - 0.6);
  const slope = direction / 1.2;
  const normal = offset / Math.hypot(1, slope);
  return [
    x - normal * slope,
    evaluate(alignment.profile, x) - alignment.elevation + lift,
    z + normal,
  ];
}

export function deckWidth(x) {
  const t = Math.max(0, Math.min(1, (x - alignment.start) / (oldWest - alignment.start)));
  return 11.65 + (deckHalf - 11.65) * t;
}

const sample = (start, end, count) =>
  Array.from({ length: count + 1 }, (_, i) => start + ((end - start) * i) / count);
const stations = [alignment.start, -319, -237, ...alignment.archStations];
function pointsFor(detail) {
  const intervals = [2, 3, 8][detail];
  return stations
    .slice(1)
    .flatMap((end, i) => sample(stations[i], end, intervals).slice(0, -1))
    .concat(stations.at(-1));
}

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points), color);
}

function deck(out, detail) {
  const points = pointsFor(detail);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    const upper = [
      deckPoint(a, -deckWidth(a)),
      deckPoint(a, deckWidth(a)),
      deckPoint(b, deckWidth(b)),
      deckPoint(b, -deckWidth(b)),
    ];
    const lower = upper.map(([x, y, z]) => {
      const normal = y - 1.82;
      const fill = Math.max(0, Math.min(1, (-211 - x) / 26));
      return [x, normal + fill * (Math.min(normal, -0.42) - normal), z];
    });
    face(out, 'concrete', upper, concrete);
    face(out, 'concrete', [...lower].reverse(), concrete);
    face(out, 'concrete', [lower[0], upper[0], upper[3], lower[3]], concrete);
    face(out, 'concrete', [lower[2], upper[2], upper[1], lower[1]], concrete);
    if (!detail) continue;
    const panel = [
      deckPoint(a, -8.44, 0.02),
      deckPoint(a, 8.44, 0.02),
      deckPoint(b, 8.44, 0.02),
      deckPoint(b, -8.44, 0.02),
    ];
    face(out, 'deck', panel, travel);
    for (const side of [-1, 1]) {
      const aWidth = side * (deckWidth(a) - 0.21),
        bWidth = side * (deckWidth(b) - 0.21);
      face(
        out,
        'trim',
        [
          deckPoint(a, aWidth, 0.12),
          deckPoint(a, aWidth, 1.12),
          deckPoint(b, bWidth, 1.12),
          deckPoint(b, bWidth, 0.12),
        ],
        silver,
      );
      face(
        out,
        'trim',
        [
          deckPoint(b, bWidth + side * 0.05, 0.12),
          deckPoint(b, bWidth + side * 0.05, 1.12),
          deckPoint(a, aWidth + side * 0.05, 1.12),
          deckPoint(a, aWidth + side * 0.05, 0.12),
        ],
        silver,
      );
      if (detail === 2) {
        face(
          out,
          'concrete',
          [
            deckPoint(a, side * 8.6, 0.03),
            deckPoint(a, side * 8.6, 0.74),
            deckPoint(b, side * 8.6, 0.74),
            deckPoint(b, side * 8.6, 0.03),
          ],
          concrete,
        );
      }
    }
  }
  for (const [x, sign] of [
    [alignment.start, -1],
    [alignment.end, 1],
  ]) {
    const a = deckPoint(x, sign * deckWidth(x)),
      b = deckPoint(x, -sign * deckWidth(x));
    face(out, 'concrete', [a, b, [b[0], b[1] - 1.82, b[2]], [a[0], a[1] - 1.82, a[2]]], concrete);
  }
  if (detail < 2) return;
  for (const [offset, tint] of [
    [-3.85, white],
    [0, yellow],
    [3.85, white],
  ]) {
    const interval = offset === 0 ? 12 : 13.1;
    for (let x = alignment.start + 0.9; x < alignment.end - 5; x += interval) {
      const end = Math.min(x + (offset === 0 ? interval : 3.45), alignment.end);
      face(
        out,
        'trim',
        [
          deckPoint(x, offset - 0.075, 0.031),
          deckPoint(x, offset + 0.075, 0.031),
          deckPoint(end, offset + 0.075, 0.031),
          deckPoint(end, offset - 0.075, 0.031),
        ],
        tint,
      );
    }
  }
}

function arches(out, detail) {
  const count = [3, 7, 25][detail];
  const cables = [0, 4, 17][detail];
  for (let i = 0; i < alignment.archRises.length; i++) {
    const a = alignment.archStations[i],
      b = alignment.archStations[i + 1],
      rise = alignment.archRises[i];
    for (const side of [-1, 1]) {
      const at = (t) => {
        const arch = rise * Math.sin(Math.PI * t);
        return deckPoint(a + (b - a) * t, side * (13.32 + arch * cant), arch - 0.21);
      };
      beamPath(
        out,
        'concrete',
        sample(0, 1, count).map(at),
        detail === 0 ? 3.04 : 2.42,
        detail === 0 ? 2.82 : 2.18,
        concrete,
      );
      for (let k = 0; k < cables; k++) {
        const t = (k + 1) / (cables + 1);
        const toe = Math.min(0.94, Math.max(0.06, t + (k % 2 === 0 ? 0.18 : -0.18)));
        beam(
          out,
          'stays',
          at(t),
          deckPoint(a + (b - a) * toe, side * 12.08, 0.09),
          detail === 1 ? 0.148 : 0.081,
          detail === 1 ? 0.143 : 0.081,
          silver,
        );
      }
    }
  }
}

function piers(out, detail) {
  for (const { x, feet } of alignment.piers) {
    for (const [baseX, side, rawGround] of feet) {
      const base = deckPoint(baseX, side * 10.54);
      base[1] = rawGround - alignment.elevation;
      const cap = deckPoint(x, side * 13.18, -1.02);
      if (!detail) {
        const ring = ([x, y, z]) =>
          [
            [-1.7, -1.7],
            [-1.7, 1.7],
            [1.7, 1.7],
            [1.7, -1.7],
          ].map(([a, b]) => [x + a, y, z + b]);
        loft(out, 'tower', [ring(base), ring(cap)], pier, { cap: false });
        continue;
      }
      const split = deckPoint(x, side * 12.36, -5.1);
      beam(out, 'tower', base, split, 3.08, 3.56, pier);
      for (const dx of [-4.7, 4.7])
        beam(out, 'tower', split, deckPoint(x + dx, side * 13.42, -1.17), 2.76, 3.0, pier);
    }
  }
}

function approachTrack(plan, bottom, top) {
  const lengths = [0];
  for (let i = 1; i < plan.length; i++)
    lengths.push(
      lengths.at(-1) + Math.hypot(plan[i][0] - plan[i - 1][0], plan[i][1] - plan[i - 1][1]),
    );
  const total = lengths.at(-1);
  return plan.map(([x, z], i) => [
    x,
    bottom + ((top - bottom) * lengths[i]) / total - alignment.elevation,
    z,
  ]);
}

function guardrail(out, points, width) {
  for (const side of [-1, 1]) {
    const line = points.map(([x, y, z], i) => {
      const before = points[Math.max(i - 1, 0)],
        after = points[Math.min(i + 1, points.length - 1)];
      const dx = after[0] - before[0],
        dz = after[2] - before[2],
        f = (width * side) / Math.hypot(dx, dz) / 2;
      return [x - f * dz, y + 1.03, z + f * dx];
    });
    beamPath(out, 'trim', line, 0.105, 0.13, silver);
  }
}

function accessiblePaths(out, detail) {
  if (!detail) return;
  const info = alignment.eastHelix;
  const top = evaluate(alignment.profile, info.deckJoin);
  const helixEnd = deckPoint(info.deckJoin, -14.5).filter((_, i) => i !== 1);
  const helix = approachTrack([...info.points, helixEnd], info.baseY, top);
  const southEnd = alignment.southRamp.points.at(-1);
  const merge =
    helix.find(([x, , z]) => Math.hypot(x - southEnd[0], z - southEnd[1]) < 0.26) ?? helix[35];
  const south = approachTrack(
    alignment.southRamp.points,
    evaluate(alignment.profile, alignment.southRamp.points[0][0]),
    merge[1] + alignment.elevation,
  );
  const west = alignment.westRamp.centerline.map(([x, z, y]) => [x, y - alignment.elevation, z]);
  for (const [sequence, width] of [
    [helix, info.width],
    [south, alignment.southRamp.width],
    [west, 3.66],
  ]) {
    const points =
      detail === 1 ? sequence.filter((_, i) => i % 3 === 0 || i === sequence.length - 1) : sequence;
    beamPath(out, 'concrete', points, width, 0.54, concrete);
    if (detail === 2) guardrail(out, points, width);
  }
  for (const i of [15, 29, 44, 58]) {
    const [x, y, z] = helix[i];
    beam(
      out,
      'tower',
      [x, info.baseY - alignment.elevation - 0.5, z],
      [x, y - 0.13, z],
      1.0,
      1.1,
      pier,
    );
  }
}

function build(out, detail) {
  deck(out, detail);
  arches(out, detail);
  piers(out, detail);
  accessiblePaths(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
