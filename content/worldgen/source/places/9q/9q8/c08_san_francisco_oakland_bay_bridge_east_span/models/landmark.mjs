/**
 * San Francisco–Oakland Bay Bridge, east span: from Yerba Buena Island a short viaduct, the
 * self-anchored suspension span with one tower and one looped cable, the long skyway on paired
 * piers and the Oakland touchdown. Two separate decks run beside each other. Stations are metres
 * along the mapped centre line from the island end, offsets are metres to its right, heights are
 * metres above the sea-level datum of the placement.
 */
import {
  beam,
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { surfaces } from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const { alignment, profile, decks, path, runs, haunch, mainCable, tower, crossbeams, columns, piers, lamps, deckFar } =
  site.structure;
const white = rgb(site.paint),
  shade = rgb('c2c3bf'),
  asphalt = rgb('807c76'),
  soffit = rgb('9d9b93'),
  concrete = rgb('c9c4b8'),
  under = rgb('99958b'),
  footingInk = rgb('8d897f'),
  laneInk = rgb('efece2');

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
function tube(out, points, radius, sides) {
  const rings = points.map((p, i) => {
    const axis = normalize(
      points[Math.min(i + 1, points.length - 1)].map((v, k) => v - points[Math.max(i - 1, 0)][k]),
    );
    const u = normalize(cross(axis, [0, 1, 0])),
      v = cross(axis, u);
    return Array.from({ length: sides }, (_, j) => {
      const q = (2 * Math.PI * (j + 0.5)) / sides;
      return p.map((n, k) => n + radius * (u[k] * Math.cos(q) + v[k] * Math.sin(q)));
    });
  });
  loft(out, 'steel', rings, white, { cap: false });
}
const offsets = decks.map((d) => along(d.offset));

/** Depth of the box below the road: constant, or haunched towards the piers of the skyway. */
function depthAt(run, s) {
  if (run.foot !== undefined) return road(s) - run.foot;
  if (run.depth) return run.depth;
  const i = Math.max(
      1,
      haunch.findIndex(([v]) => v >= s - 1e-6),
    ),
    [a, , da] = haunch[i - 1],
    [b, mid, db] = haunch[i],
    t = (s - a) / (b - a);
  return mid + ((t < 0.5 ? da : db) - mid) * (2 * t - 1) ** 2;
}

/** One deck: road surface, edge faces, sloping webs and soffit of a box girder. */
function boxDeck(out, run, k, breaks, detail) {
  const { half } = decks[k],
    ink = run.slot === 'steel' ? white : concrete;
  const ring = (s) => {
    const c = offsets[k](s),
      y = road(s),
      low = y - depthAt(run, s);
    return [
      at(s, c - half, y),
      at(s, c + half, y),
      at(s, c + half, y - 0.8),
      at(s, c + run.base, low),
      at(s, c - run.base, low),
      at(s, c - half, y - 0.8),
    ];
  };
  const rings = breaks.map(ring);
  if (!detail) {
    // Far away the edge faces and the webs are one plane.
    for (let i = 1; i < rings.length; i++) {
      const [A, B] = [rings[i - 1], rings[i]];
      quad4(out, 'paving', A[0], A[1], B[1], B[0], asphalt);
      quad4(out, run.slot, A[1], A[3], B[3], B[1], ink);
      quad4(out, run.slot, A[3], A[4], B[4], B[3], run.slot === 'steel' ? shade : under);
      quad4(out, run.slot, A[4], A[0], B[0], B[4], ink);
    }
    return;
  }
  for (let i = 1; i < rings.length; i++) {
    const [A, B] = [rings[i - 1], rings[i]];
    quad4(out, 'paving', A[0], A[1], B[1], B[0], asphalt);
    quad4(out, run.slot, A[1], A[2], B[2], B[1], ink);
    quad4(out, run.slot, A[2], A[3], B[3], B[2], ink);
    quad4(out, run.slot, A[3], A[4], B[4], B[3], run.slot === 'steel' ? shade : under);
    quad4(out, run.slot, A[4], A[5], B[5], B[4], ink);
    quad4(out, run.slot, A[5], A[0], B[0], B[5], ink);
  }
  fan(out, run.slot, rings[0], ink);
  fan(out, run.slot, rings.at(-1).slice().reverse(), ink);
}

function roadway(out, detail) {
  for (const run of runs) {
    const span = [run.from, run.to];
    const inner = detail
      ? [...line.filter((_, i) => detail > 1 || i % 2 === 0), ...profile.map(([s]) => s)]
      : deckFar;
    if (run.haunched && detail)
      for (let i = 1; i < haunch.length; i++) {
        const [a, b] = [haunch[i - 1][0], haunch[i][0]];
        for (const t of [[], [0, 0.5], [0, 0.2, 0.5, 0.8], [0, 0.12, 0.28, 0.5, 0.72, 0.88]][detail])
          inner.push(a + (b - a) * t);
      }
    const listed = [...span, ...inner.filter((s) => s > span[0] + 3 && s < span[1] - 3)].sort(
      (a, b) => a - b,
    );
    const breaks = listed.filter((s, i) => !i || i === listed.length - 1 || s - listed[i - 1] > 3);
    for (const k of [0, 1]) boxDeck(out, run, k, breaks, detail);
    if (!detail) continue;
    // The cycle path runs outside the eastbound deck, a little apart from it.
    const edge = (s, d) => offsets[1](s) + decks[1].half + d;
    for (let i = 1; i < breaks.length; i++) {
      const [a, b] = [breaks[i - 1], breaks[i]];
      const [A, B] = [a, b].map((s) => {
        const y = road(s) - 0.05;
        return [
          at(s, edge(s, path.gap), y),
          at(s, edge(s, path.gap + path.width), y),
          at(s, edge(s, path.gap + path.width), y - 0.6),
          at(s, edge(s, path.gap), y - 0.6),
        ];
      });
      quad4(out, 'paving', A[0], A[1], B[1], B[0], concrete);
      quad4(out, 'steel', A[1], A[2], B[2], B[1], white);
      quad4(out, 'steel', A[3], A[0], B[0], B[3], white);
      if (detail < 2) continue;
      quad4(out, 'steel', A[2], A[3], B[3], B[2], shade);
      for (const [k, side] of [
        [0, -1],
        [0, 1],
        [1, -1],
        [1, 1],
      ]) {
        const d = (s) => offsets[k](s) + side * (decks[k].half - 0.35);
        bar(out, at(a, d(a), road(a) + 0.4), at(b, d(b), road(b) + 0.4), 0.4, 0.9, concrete, 'concrete');
      }
      const rail = (s) => edge(s, path.gap + path.width - 0.15);
      bar(out, at(a, rail(a), road(a) + 1.25), at(b, rail(b), road(b) + 1.25), 0.12, 0.12, white);
    }
  }
  if (detail < 2) return;
  const n = detail === 3 ? 215 : 105;
  for (let i = 0; i < n; i++) {
    const a = (length * (i + 0.3)) / n,
      b = a + 4.6;
    for (const k of [0, 1])
      for (const lane of decks[k].laneLines) {
        const p = (s, w) => at(s, offsets[k](s) + lane + w, road(s) + 0.04);
        quad4(out, 'stripe', p(a, -0.09), p(a, 0.09), p(b, 0.09), p(b, -0.09), laneInk);
      }
  }
  for (let s = lamps.from; s <= lamps.to; s += lamps.every)
    for (const [k, side] of [
      [0, 1],
      [1, -1],
    ]) {
      const d = offsets[k](s) + side * (decks[k].half - 0.35);
      bar(out, at(s, d, road(s) + 0.8), at(s, d, road(s) + 11.5), 0.3, 0.3, white);
      bar(out, at(s, d, road(s) + 11.4), at(s, d - side * 2.6, road(s) + 11.4), 0.3, 0.2, white);
    }
}

/** Four tapering legs with a gap between them, tied by links, on one footing in the water. */
function mast(out, detail) {
  const { station, footing, legs, gap, links, horns } = tower;
  solid(out, 'concrete', station, footing.map(([y, l, w]) => [y, l, w, 0]), footingInk);
  if (!detail) {
    solid(
      out,
      'steel',
      station,
      [legs[0], legs.at(-1)].map(([y, l, w]) => [y, l, w, 0]),
      white,
    );
  } else {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const rings = legs.map(([y, l, w]) => {
          const [a, b, c] = [l / 2, w / 2, w * 0.14];
          const ring = [
            [gap / 2, b],
            [a - c, b],
            [a, b - c],
            [a, gap / 2],
            [gap / 2, gap / 2],
          ].map(([u, v]) => at(station + i * u, j * v, y));
          return i * j > 0 ? ring : ring.reverse();
        });
        loft(out, 'steel', rings, white);
      }
    const size = (y, k) => along(legs.map((r) => [r[0], r[k]]))(y);
    for (const y of detail === 1 ? links.filter((_, i) => i % 3 === 1) : links)
      for (const side of [-1, 1]) {
        const [l, w] = [size(y, 1), size(y, 2)];
        beam(
          out,
          'steel',
          at(station + side * l * 0.3, -gap / 2 - 0.1, y),
          at(station + side * l * 0.3, gap / 2 + 0.1, y),
          l * 0.3,
          1.5,
          shade,
        );
        beam(
          out,
          'steel',
          at(station - gap / 2 - 0.1, side * w * 0.3, y),
          at(station + gap / 2 + 0.1, side * w * 0.3, y),
          w * 0.3,
          1.5,
          shade,
        );
      }
  }
  const [low, high, l, w, d] = horns;
  for (const side of [-1, 1])
    solid(
      out,
      'steel',
      station,
      [
        [low, l, w, side * d],
        [high, l - 1, w - 0.4, side * d],
      ],
      white,
    );
}

/** One cable: over the tower head, down to the deck edges at both ends, each half in one plane. */
function suspension(out, detail) {
  const { top, spread, edges, radius, hanger, spans } = mainCable;
  for (const { to, bow } of spans) {
    const run = Math.abs(to - tower.station),
      way = Math.sign(to - tower.station);
    for (const side of [0, 1]) {
      const outer = edges[side],
        inner = (side ? 1 : -1) * spread;
      // t runs from the tower to the anchorage; r is the share of the rise above the deck edge.
      const r = (t) => 1 - t - bow * t * (1 - t);
      const cable = (t) => {
        const s = tower.station + way * run * t,
          foot = road(s) + 0.6;
        return at(s, outer + (inner - outer) * r(t), foot + (top - foot) * r(t));
      };
      const n = Math.max(3, Math.round(run / [64, 32, 20, 12][detail]));
      const points = steps(0, 1, n).map(cable);
      tube(
        out,
        way > 0 ? points : points.reverse(),
        radius * [1.4, 1.15, 1, 1][detail],
        [3, 4, 4, 6][detail],
      );
      if (!detail) continue;
      const gap = hanger * [0, 5, 1, 1][detail];
      for (let d = gap; d < run - 4; d += gap) {
        const t = d / run;
        if (r(t) * (top - 50) < 1.5) continue;
        const s = tower.station + way * d,
          w = [0, 0.32, 0.2, 0.17][detail];
        bar(out, at(s, outer, road(s) - 0.3), cable(t), w, w, white);
      }
    }
  }
  if (detail)
    for (let s = crossbeams.from; s <= crossbeams.to; s += crossbeams.every) {
      if (Math.abs(s - tower.station) < 16) continue;
      const y = road(s) - 1.2 - crossbeams.height / 2;
      beam(out, 'steel', at(s, -9.2, y), at(s, 9.2, y), crossbeams.length, crossbeams.height, shade);
    }
}

function supports(out, detail) {
  for (const { station: s, foot, decks: on } of columns)
    for (const k of detail || on.length > 1 ? on : []) {
      const run = runs.find((r) => s >= r.from && s <= r.to);
      const c = offsets[k](s),
        head = road(s) - depthAt(run, s) + 0.3;
      if (detail)
        for (const side of [-1, 1])
          solid(
            out,
            'concrete',
            s,
            [
              [foot, 3.4, 3.4, c + side * 5],
              [head, 3.4, 3.4, c + side * 5],
            ],
            concrete,
          );
      else
        solid(
          out,
          'concrete',
          s,
          [
            [foot, 3.4, 11, c],
            [head, 3.4, 11, c],
          ],
          concrete,
        );
    }
  // Cap beams tie both decks where the cable is anchored.
  for (const s of detail ? piers.caps : []) {
    const y = road(s) - 6.6;
    beam(out, 'concrete', at(s, -30, y), at(s, 30, y), 9, 4.4, concrete);
  }
  for (const { station: s, cap, shaft } of piers.places)
    for (const k of detail || cap[1] > 14 ? [0, 1] : []) {
      const run = runs.find((r) => s >= r.from && s < r.to);
      const c = offsets[k](s),
        head = road(s) - depthAt(run, s) + 0.3;
      const [l, w] = shaft;
      if (detail > 1 || (detail && cap[1] > 14))
        solid(
          out,
          'concrete',
          s,
          [
            [-3, cap[0], cap[1], c],
            [cap[2], cap[0], cap[1], c],
          ],
          footingInk,
        );
      const flare = Math.min(9, (head - 4) * 0.4);
      solid(
        out,
        'concrete',
        s,
        detail > 1
          ? [
              [cap[2] - 0.3, l, w, c],
              [head - flare, l, w, c],
              [head, l * 1.12, w * 1.32, c],
            ]
          : [
              [detail ? cap[2] - 0.3 : -3, l, w, c],
              [head, l, w * 1.2, c],
            ],
        concrete,
      );
    }
}

function build(out, detail) {
  roadway(out, detail);
  mast(out, detail);
  suspension(out, detail);
  supports(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
