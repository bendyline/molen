/**
 * Hood Canal Bridge: fixed girder approaches on both shores, a hinged tube truss at each end, and
 * between them the floating pontoons, which carry the road on columns where it still slopes and
 * hold the retractable draw in the middle. Stations are metres along the mapped centre line from
 * the west (Shine) end, offsets are metres to its right, heights are metres above the water.
 */
import {
  beam,
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { surfaces } from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const { alignment, profile, deck, trusses, pontoons, draw, piers, lamps } = site.structure;
const steel = rgb(site.paint),
  asphalt = rgb('7d7a75'),
  soffit = rgb('5d5d5a'),
  concrete = rgb('bdb8ac'),
  float = rgb('a8a398'),
  footingInk = rgb('8b877d'),
  dark = rgb('5b6266'),
  wall = rgb('dcd9cf'),
  frame = rgb('a3b3a6'),
  grating = rgb('55575a'),
  laneInk = rgb('d9b544');

/** Points beside the centre line: at(station, offset) in the model frame. */
const line = (() => {
  const s = [0];
  for (let i = 1; i < alignment.length; i++)
    s.push(
      s[i - 1] +
        Math.hypot(alignment[i][0] - alignment[i - 1][0], alignment[i][1] - alignment[i - 1][1]),
    );
  return s;
})();
const length = line.at(-1);
function at(station, offset, y) {
  const s = Math.max(0, Math.min(length, station));
  const i = Math.max(
    1,
    line.findIndex((v) => v >= s - 1e-6),
  );
  const [a, b] = [alignment[i - 1], alignment[i]],
    n = line[i] - line[i - 1],
    t = (s - line[i - 1]) / n,
    u = [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
  return [a[0] + u[0] * n * t - u[1] * offset, y, a[1] + u[1] * n * t + u[0] * offset];
}
/** Linear between listed points, as the placement record's deck profile is. */
const along = (rows) => (s) => {
  const i = rows.findIndex(([v]) => v >= s);
  if (i < 1) return rows[i < 0 ? rows.length - 1 : 0][1];
  const [[a, b], [c, d]] = [rows[i - 1], rows[i]];
  return b + ((d - b) * (s - a)) / (c - a);
};
const road = along(profile);
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** Upright solid lofted through rows of [height, length along the bridge, width across, offset]. */
function solid(out, slot, station, rows, color) {
  const rings = rows.map(([y, l, w, d]) =>
    [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
    ].map(([i, j]) => at(station + (i * l) / 2, d + (j * w) / 2, y)),
  );
  loft(out, slot, rings, color);
}
/** Bar without end caps, for members whose ends lie inside others. */
function bar(out, a, b, width, depth, color, slot = 'steel') {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const u = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0])),
    v = cross(axis, u);
  const ring = (c) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => c.map((n, k) => n + (u[k] * i * width) / 2 + (v[k] * j * depth) / 2));
  loft(out, slot, [ring(a), ring(b)], color, { cap: false });
}
const tubes = (detail) => [4, 4, 5, 8][detail];
/** Round tube between two points. */
function pipe(out, a, b, radius, sides, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const u = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0])),
    v = cross(axis, u);
  const ring = (c) =>
    Array.from({ length: sides }, (_, j) => {
      const q = (2 * Math.PI * (j + 0.5)) / sides;
      return c.map((n, k) => n + radius * (u[k] * Math.cos(q) + v[k] * Math.sin(q)));
    });
  loft(out, 'steel', [ring(a), ring(b)], color, { cap: sides > 4 });
}

function roadway(out, detail) {
  const listed = [...line, ...profile.map(([s]) => s), ...[...trusses, ...draw.lifts].flatMap((t) => [t.from, t.to])]
    .filter((s) => s <= length)
    .sort((a, b) => a - b);
  const breaks = listed.filter((s, i) => !i || s - listed[i - 1] > 0.5);
  const { half, thickness, girder } = deck;
  for (let i = 1; i < breaks.length; i++) {
    const [a, b] = [breaks[i - 1], breaks[i]];
    const [A, B] = [a, b].map((s) => {
      const y = road(s);
      return [
        at(s, -half, y),
        at(s, half, y),
        at(s, half, y - thickness),
        at(s, -half, y - thickness),
      ];
    });
    const lift = draw.lifts.some((l) => a >= l.from - 0.1 && b <= l.to + 0.1);
    quad4(out, 'paving', A[0], A[1], B[1], B[0], lift ? grating : asphalt);
    quad4(out, 'concrete', A[1], A[2], B[2], B[1], concrete);
    quad4(out, 'concrete', A[2], A[3], B[3], B[2], soffit);
    quad4(out, 'concrete', A[3], A[0], B[0], B[3], concrete);
    if (!detail) continue;
    const truss = trusses.some((t) => a >= t.from - 0.1 && b <= t.to + 0.1);
    if (!truss && !lift)
      for (const side of [-1, 1])
        bar(
          out,
          at(a, side * girder.offset, road(a) - thickness - girder.depth / 2 + 0.05),
          at(b, side * girder.offset, road(b) - thickness - girder.depth / 2 + 0.05),
          girder.width,
          girder.depth,
          soffit,
          'concrete',
        );
    if (detail < 2) continue;
    for (const side of [-1, 1]) {
      const d = side * (half - 0.35);
      bar(out, at(a, d, road(a) + 0.4), at(b, d, road(b) + 0.4), 0.4, 0.9, concrete, 'concrete');
      bar(out, at(a, d, road(a) + 1.35), at(b, d, road(b) + 1.35), 0.1, 0.1, steel);
    }
  }
  if (detail < 2) return;
  // Double yellow centre line.
  for (let i = 1; i < breaks.length; i++)
    for (const d of [-0.18, 0.18]) {
      const p = (s, w) => at(s, d + w, road(s) + 0.04);
      const [a, b] = [breaks[i - 1], breaks[i]];
      quad4(out, 'stripe', p(a, -0.07), p(a, 0.07), p(b, 0.07), p(b, -0.07), laneInk);
    }
  for (let s = lamps.from; s <= lamps.to; s += lamps.every) {
    if ([...trusses, ...draw.lifts].some((t) => s > t.from - 3 && s < t.to + 3)) continue;
    const d = half - 0.35;
    bar(out, at(s, d, road(s) + 0.8), at(s, d, road(s) + 9.5), 0.22, 0.22, steel);
    bar(out, at(s, d, road(s) + 9.4), at(s, d - 2.6, road(s) + 9.4), 0.22, 0.16, steel);
  }
}

/** Through truss of tubes beside and over the road, one end on land piers, one on a pontoon. */
function tubeTruss(out, { from, to, panels }, detail) {
  const { half, rise, drop, chord, post, brace } = trusses[0].size;
  const n = detail ? panels : 3,
    s = (i) => from + ((to - from) * i) / n,
    sides = tubes(detail);
  const top = (i, side) => at(s(i), side * half, road(s(i)) + rise),
    low = (i, side) => at(s(i), side * half, road(s(i)) - drop);
  const each = (draw3) => {
    for (const side of [-1, 1]) draw3(side);
  };
  each((side) => {
    pipe(out, top(0, side), top(n, side), chord, sides, steel);
    pipe(out, low(0, side), low(n, side), chord, sides, steel);
    for (let i = 0; i <= n; i++) {
      const end = i === 0 || i === n;
      pipe(out, low(i, side), top(i, side), end ? chord : post, sides, steel);
      if (i) pipe(out, low(i - 1, side), top(i, side), brace, sides, steel);
    }
  });
  for (let i = 0; i <= n; i++) {
    pipe(out, top(i, -1), top(i, 1), i === 0 || i === n ? post : brace, sides, steel);
    if (detail) pipe(out, low(i, -1), low(i, 1), brace, sides, steel);
  }
}

function floats(out, detail) {
  const { runs, half, top, draft, columns, unit } = pontoons;
  const joint = detail > 1 ? 0.25 : 0;
  for (const [from, to] of runs) {
    const n = Math.max(1, Math.round((to - from) / (detail ? unit : unit * 3)));
    for (let i = 0; i < n; i++) {
      const l = (to - from) / n;
      solid(
        out,
        'concrete',
        from + l * (i + 0.5),
        [
          [-draft, l - joint, half * 2, 0],
          [top, l - joint, half * 2, 0],
        ],
        float,
      );
    }
  }
  // Road columns stand on the pontoons; where the road runs low they are walls.
  const step = columns.every * [0, 3, 1, 1][detail];
  for (let s = runs[0][0] + 6; detail && s < runs.at(-1)[1] - 3; s += step) {
    if (!runs.some(([a, b]) => s > a + 1 && s < b - 1)) continue;
    const head = road(s) - deck.thickness - deck.girder.depth + 0.1;
    if (head < top + 0.5) continue;
    if (detail === 1) {
      solid(
        out,
        'concrete',
        s,
        [
          [top - 0.1, 1.2, 9, 0],
          [head, 1.2, 9, 0],
        ],
        concrete,
      );
      continue;
    }
    for (const side of [-1, 1])
      solid(
        out,
        'concrete',
        s,
        [
          [top - 0.1, 1.1, 1.1, side * columns.offset],
          [head, 1.1, 1.1, side * columns.offset],
        ],
        concrete,
      );
    solid(
      out,
      'concrete',
      s,
      [
        [head - 0.7, 1.4, columns.offset * 2 + 2.2, 0],
        [head + 0.05, 1.4, columns.offset * 2 + 2.2, 0],
      ],
      concrete,
    );
  }
  // Wide units: the cross pontoons under the trusses and the arms around both draw wells.
  for (const { from, to, sides } of draw.arms)
    for (const [a, b] of sides)
      solid(
        out,
        'concrete',
        (from + to) / 2,
        [
          [-draft, to - from, b - a, (a + b) / 2],
          [top + 0.08, to - from, b - a, (a + b) / 2],
        ],
        float,
      );
}

/** Lift spans over the wells, which rise to let the draw pontoons slide in, and the houses. */
function drawSpan(out, detail) {
  const base = pontoons.top;
  for (const { from, to } of draw.lifts) {
    const y = (s) => road(s) - 0.7;
    for (const side of [-1, 1]) {
      const edges = detail > 1 ? [7.4, 10] : [8.7];
      for (const d of edges)
        bar(
          out,
          at(from, side * d, y(from)),
          at(to, side * d, y(to)),
          detail > 1 ? 0.5 : 2.8,
          1.3,
          frame,
        );
      const n = detail === 3 ? 20 : 10;
      for (let i = 0; detail > 1 && i <= n; i++) {
        const s = from + ((to - from) * i) / n;
        bar(out, at(s, side * 7.4, y(s) + 0.3), at(s, side * 10, y(s) + 0.3), 0.4, 0.4, frame);
      }
      for (let i = 0; detail && i <= 4; i++) {
        const s = from + 2 + ((to - from - 4) * i) / 4;
        solid(
          out,
          'steel',
          s,
          [
            [base - 0.1, 1.1, 1.1, side * 11.2],
            [road(s) + 0.6, 1.1, 1.1, side * 11.2],
          ],
          frame,
        );
        bar(out, at(s, side * 9.8, y(s)), at(s, side * 11.2, y(s)), 0.6, 0.6, frame);
      }
    }
  }
  for (const { station, offset, size, height, cabin } of draw.houses) {
    if (!detail && height < 8) continue;
    const [l, w] = size;
    solid(
      out,
      'concrete',
      station,
      [
        [base, l, w, offset],
        [base + height, l, w, offset],
      ],
      wall,
    );
    if (!cabin || !detail) continue;
    // Watch room: a band of windows under a flat roof.
    solid(
      out,
      'glass',
      station,
      [
        [base + height - 0.05, l - 0.3, w - 0.3, offset],
        [base + height + 1.9, l + 0.1, w + 0.1, offset],
      ],
      dark,
    );
    solid(
      out,
      'concrete',
      station,
      [
        [base + height + 1.85, l + 0.7, w + 0.7, offset],
        [base + height + 2.6, l + 0.7, w + 0.7, offset],
      ],
      wall,
    );
  }
}

/** Fixed piers of the shore approaches: two columns, a cap and, in the water, a footing. */
function shorePiers(out, detail) {
  for (const { station: s, foot, footing } of piers.places) {
    const head = road(s) - deck.thickness - deck.girder.depth + 0.15;
    const { offset, size } = piers;
    if (footing !== undefined && detail)
      solid(
        out,
        'concrete',
        s,
        [
          [foot, 5, 13, 0],
          [footing, 5, 13, 0],
        ],
        footingInk,
      );
    for (const side of detail ? [-1, 1] : [0])
      solid(
        out,
        'concrete',
        s,
        [
          [foot, size, detail ? size : 9, side * offset],
          [head - 1.2, size, detail ? size : 9, side * offset],
        ],
        concrete,
      );
    solid(
      out,
      'concrete',
      s,
      [
        [head - 1.3, size + 0.6, 13.4, 0],
        [head, size + 0.6, 13.4, 0],
      ],
      concrete,
    );
  }
  for (const { from, to, foot } of piers.abutments) {
    const low = Math.min(road(from), road(to)) - deck.thickness + 0.1;
    solid(
      out,
      'concrete',
      (from + to) / 2,
      [
        [foot, to - from, deck.half * 2 - 0.2, 0],
        [low, to - from, deck.half * 2 - 0.2, 0],
      ],
      concrete,
    );
  }
}

function build(out, detail) {
  roadway(out, detail);
  for (const t of trusses) tubeTruss(out, t, detail);
  floats(out, detail);
  drawSpan(out, detail);
  shorePiers(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
