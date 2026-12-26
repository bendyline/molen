/**
 * Brooklyn Bridge: two granite towers with a pair of pointed arches each, four cables, the fan of
 * diagonal stays over the hangers, truss decks with a raised wooden promenade between them, and the
 * masonry approaches. Stations are metres along the mapped axis from its Manhattan end, offsets are
 * metres to the right of it (south-west), heights are metres above the sea-level datum.
 */
import {
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  pointedArch,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { surfaces as shared } from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ...shared,
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
};

const { axis, extent, profile, deck, promenade, tower, cable, stays, approaches } = site.structure;
const granite = rgb(site.stone),
  recessed = granite.map((v) => v * 0.93),
  trimStone = rgb('cabca7'),
  footStone = rgb('a39481'),
  infill = rgb('8d7a69'),
  steel = rgb(site.paint),
  shade = rgb('7b6550'),
  wire = rgb('cfc4b1'),
  wrapped = rgb('b59b7d'),
  soffit = rgb('5b564c'),
  asphalt = rgb('6f6b68'),
  // Roads, trusses and boardwalk together, as they read from far away.
  blend = rgb('8a7967'),
  path = rgb('b3ada1'),
  planks = rgb('9c7f60'),
  laneInk = rgb('dedacf');

/** Linear between listed points, as the placement record's deck profile is. */
const along = (rows) => (s) => {
  const i = rows.findIndex(([v]) => v >= s);
  if (i < 1) return rows[i < 0 ? rows.length - 1 : 0][1];
  const [[a, b], [c, d]] = [rows[i - 1], rows[i]];
  return b + ((d - b) * (s - a)) / (c - a);
};
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const mix = (a, b, t) => a + (b - a) * t;

const [A, B] = axis,
  length = Math.hypot(B[0] - A[0], B[1] - A[1]),
  U = [(B[0] - A[0]) / length, (B[1] - A[1]) / length];
const at = (s, d, y) => [A[0] + U[0] * s - U[1] * d, y, A[1] + U[1] * s + U[0] * d];
const road = along(profile),
  north = along(deck.north),
  south = along(deck.south),
  leftEdge = along(deck.left),
  rightEdge = along(deck.right),
  middle = (s) => (north(s) + south(s)) / 2,
  walk = along(promenade.lift);
const [from, to] = extent,
  [hangFrom, hangTo] = deck.suspended;

/** Upright solid lofted through rows of [height, half length, near offset, far offset]. */
function solid(out, slot, s, rows, color) {
  const rings = rows.map(([y, l, a, b]) => [
    at(s - l, b, y),
    at(s + l, b, y),
    at(s + l, a, y),
    at(s - l, a, y),
  ]);
  loft(out, slot, rings, color);
}
/** Bar between two points; without end caps where its ends lie inside other members. */
function bar(out, a, b, width, depth, color, slot = 'steel', cap = false) {
  const dir = normalize(b.map((v, i) => v - a[i]));
  const u = normalize(cross(dir, Math.abs(dir[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0])),
    v = cross(dir, u);
  const ring = (c) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => c.map((n, k) => n + (u[k] * i * width) / 2 + (v[k] * j * depth) / 2));
  loft(out, slot, [ring(a), ring(b)], color, { cap });
}
function tube(out, points, radius, sides, color) {
  const rings = points.map((p, i) => {
    const dir = normalize(
      points[Math.min(i + 1, points.length - 1)].map((v, k) => v - points[Math.max(i - 1, 0)][k]),
    );
    const u = normalize(cross(dir, [0, 1, 0])),
      v = cross(dir, u);
    return Array.from({ length: sides }, (_, j) => {
      const q = (2 * Math.PI * (j + 0.5)) / sides;
      return p.map((n, k) => n + radius * (u[k] * Math.cos(q) + v[k] * Math.sin(q)));
    });
  });
  loft(out, 'steel', rings, color, { cap: false });
}
/** Face across the bridge at one station; corners [offset, height] run counterclockwise. */
function across(out, slot, s, face, corners, color) {
  const p = corners.map(([d, y]) => at(s, d, y));
  quad4(out, slot, ...(face < 0 ? p : p.reverse()), color);
}
/** Face along the bridge; corners [station, height] run counterclockwise seen from the right. */
function beside(out, slot, d, side, corners, color) {
  const p = corners.map(([s, y]) => at(s, typeof d === 'function' ? d(s) : d, y));
  quad4(out, slot, ...(side > 0 ? p : p.reverse()), color);
}
/** Slab between two lines of offsets; `lift` is added to the road height. */
function strip(out, stations, left, right, lift, thick, inks, slots, sides = true) {
  for (let i = 1; i < stations.length; i++) {
    const [P, Q] = [stations[i - 1], stations[i]].map((s) => {
      const y = road(s) + lift(s);
      return [
        at(s, left(s), y),
        at(s, right(s), y),
        at(s, right(s), y - thick),
        at(s, left(s), y - thick),
      ];
    });
    quad4(out, slots[0], P[0], P[1], Q[1], Q[0], inks[0]);
    if (!thick) continue;
    quad4(out, slots[1], P[2], P[3], Q[3], Q[2], inks[2]);
    if (!sides) continue;
    quad4(out, slots[1], P[1], P[2], Q[2], Q[1], inks[1]);
    quad4(out, slots[1], P[3], P[0], Q[0], Q[3], inks[1]);
  }
}
const between = (a, b, more = []) =>
  [...new Set([a, b, ...more.filter((s) => s > a + 0.5 && s < b - 0.5)])].sort((p, q) => p - q);
const breaks = (a, b, detail) =>
  between(
    a,
    b,
    detail > 1
      ? profile.map(([s]) => s)
      : [...tower.stations, ...(detail ? deck.district : deck.far)],
  );

/** Two carriageways between trusses, joined by floor beams and by crossbeams over the traffic. */
function trussDeck(out, detail) {
  const { outer, inner, top, mid, low, panel } = deck,
    list = breaks(hangFrom, hangTo, detail);
  if (!detail) {
    strip(
      out,
      list,
      () => -outer - 0.3,
      () => outer + 0.3,
      () => 0.6,
      2.6,
      [blend, steel, soffit],
      ['paving', 'steel'],
    );
    return;
  }
  for (const side of [-1, 1]) {
    const [a, b] = side < 0 ? [-outer, -inner] : [inner, outer];
    strip(
      out,
      list,
      () => a,
      () => b,
      () => 0,
      0.7,
      [asphalt, shade, soffit],
      ['paving', 'steel'],
    );
  }
  const heavy = detail === 1;
  for (const d of [-outer, -inner, inner, outer])
    for (let i = 1; i < list.length; i++) {
      const [a, b] = [list[i - 1], list[i]];
      const chord = (h, w, t) => bar(out, at(a, d, road(a) + h), at(b, d, road(b) + h), w, t, steel);
      if (heavy) {
        chord(top, 0.6, 0.7);
        bar(
          out,
          at(a, d, road(a) + (mid + low) / 2),
          at(b, d, road(b) + (mid + low) / 2),
          0.5,
          mid - low,
          shade,
        );
        continue;
      }
      chord(top, 0.42, 0.5);
      if (detail === 3 || Math.abs(d) === outer) chord(mid, 0.34, 0.4);
      chord(low, 0.42, 0.45);
    }
  const count = Math.round((hangTo - hangFrom) / (panel * [0, 8, 2.6, 1][detail]) / 2) * 2,
    station = (i) => mix(hangFrom, hangTo, i / count);
  for (let i = 0; i < count; i++) {
    const [a, b] = [station(i), station(i + 1)];
    for (const d of [-outer, -inner, inner, outer]) {
      const edge = Math.abs(d) === outer,
        P = (s, h) => at(s, d, road(s) + h);
      if (heavy) {
        if (edge) bar(out, P(a, mid), P(a, top), 0.5, 0.5, steel);
        continue;
      }
      if (edge || detail === 3) bar(out, P(a, low), P(a, top), 0.3, 0.3, steel);
      const flip = i % 2 ? 1 : 0;
      if (detail === 3) {
        bar(out, P(flip ? a : b, mid), P(flip ? b : a, top), 0.2, 0.2, steel);
        if (edge) bar(out, P(flip ? b : a, mid), P(flip ? a : b, top), 0.16, 0.16, steel);
        if (edge) bar(out, P(flip ? b : a, low), P(flip ? a : b, mid), 0.2, 0.2, steel);
      } else bar(out, P(flip ? a : b, low), P(flip ? b : a, top), 0.28, 0.28, steel);
    }
    if (heavy) continue;
    for (const side of [-1, 1])
      bar(
        out,
        at(a, side * inner, road(a) + top),
        at(a, side * outer, road(a) + top),
        0.26,
        0.34,
        steel,
      );
    if (i % (detail === 3 ? 2 : 4) === 0)
      bar(out, at(a, -outer, road(a) + low + 0.3), at(a, outer, road(a) + low + 0.3), 0.3, 0.7, shade);
  }
}

/** The raised walk in the middle, the platforms around the towers, and the walk on the approaches. */
function walkway(out, detail) {
  if (!detail) return;
  const { half, platform } = promenade;
  const wide = (h) => [(s) => middle(s) - h, (s) => middle(s) + h];
  const runs = [];
  let start = hangFrom;
  for (const t of tower.stations) {
    runs.push([start, t - platform.reach]);
    start = t + platform.reach;
  }
  runs.push([start, hangTo]);
  const extra = promenade.lift.map(([s]) => s);
  for (const [a, b] of runs) {
    const list = between(a, b, [...profile.map(([s]) => s), ...extra]);
    strip(out, list, ...wide(half), walk, 0.35, [planks, shade, soffit], ['wood', 'steel'], detail > 1);
    if (detail < 2) continue;
    for (const side of [-1, 1])
      for (let i = 1; i < list.length; i++) {
        const [p, q] = [list[i - 1], list[i]].map((s) =>
          at(s, middle(s) + side * half, road(s) + walk(s) + 1.05),
        );
        bar(out, p, q, 0.1, 0.12, steel);
        if (detail === 3)
          bar(
            out,
            p.map((v, k) => v - (k === 1 ? 0.5 : 0)),
            q.map((v, k) => v - (k === 1 ? 0.5 : 0)),
            0.06,
            0.06,
            steel,
          );
      }
  }
  for (const t of tower.stations) {
    const flat = road(t) + platform.lift,
      l = platform.pier;
    const pads = [
      [t - platform.reach, t - l, -platform.half, platform.half],
      [t + l, t + platform.reach, -platform.half, platform.half],
      [t - l, t + l, -platform.half, -platform.inner],
      [t - l, t + l, platform.inner, platform.half],
    ];
    for (const [a, b, c, d] of pads) {
      const box = (y, drop) => [at(a, d, y - drop), at(b, d, y - drop), at(b, c, y - drop), at(a, c, y - drop)];
      const [hi, lo] = [box(flat, 0), box(flat, 0.35)];
      quad4(out, 'wood', ...hi, planks);
      if (detail < 2) continue;
      quad4(out, 'steel', ...[...lo].reverse(), soffit);
      for (let k = 0; k < 4; k++)
        quad4(out, 'steel', lo[k], lo[(k + 1) % 4], hi[(k + 1) % 4], hi[k], shade);
    }
    if (detail > 1)
      for (const side of [-1, 1]) {
        const d = side * (platform.half - 0.1);
        bar(out, at(t - platform.reach, d, flat + 1), at(t + platform.reach, d, flat + 1), 0.1, 0.12, steel);
      }
  }
  // On the masonry the walk lies between the roads, a step above them.
  for (const [a, b] of [
    [from, hangFrom],
    [hangTo, to],
  ])
    strip(
      out,
      between(a, b, [...profile, ...deck.north, ...deck.south].map(([s]) => s)),
      ...wide(half + 0.2),
      () => promenade.curb,
      0,
      [path],
      ['concrete'],
    );
}

function paint(out, detail) {
  if (detail < 2) return;
  const count = detail === 3 ? 170 : 60;
  for (let i = 0; i < count; i++) {
    const a = mix(from, to, (i + 0.2) / count),
      b = a + 3.6;
    for (const line of [north, south])
      for (const shift of [-1.6, 1.6])
        quad4(
          out,
          'stripe',
          at(a, line(a) + shift - 0.08, road(a) + 0.04),
          at(a, line(a) + shift + 0.08, road(a) + 0.04),
          at(b, line(b) + shift + 0.08, road(b) + 0.04),
          at(b, line(b) + shift - 0.08, road(b) + 0.04),
          laneInk,
        );
  }
  // The barrier of the two-way bicycle path in the lane beside the promenade, Manhattan-bound side.
  const list = between(from, to, [...profile, ...deck.north].map(([s]) => s));
  for (let i = 1; i < list.length; i++)
    bar(
      out,
      ...[list[i - 1], list[i]].map((s) => at(s, north(s) + deck.bicycleBarrier, road(s) + 0.42)),
      0.3,
      0.84,
      path,
      'concrete',
      detail > 1 && (i === 1 || i === list.length - 1),
    );
}

/** A tower: one wall with three buttressed shafts, solid below the road, open in two arches above. */
function towerAt(out, s, detail) {
  const { rows, belt, wall, shafts, arch, cap } = tower;
  const pick = (list) =>
    detail > 1
      ? list
      : list.filter(
          ([y], i) => i === 0 || i === list.length - 1 || (detail && tower.district.includes(y)),
        );
  const lower = rows.filter(([y]) => y <= belt.low),
    upper = rows.filter(([y]) => y >= belt.high);
  for (const part of [lower, upper]) {
    const list = pick(part),
      edge = tower.half;
    for (const side of [-1, 1]) {
      const grow = (w) => w - edge;
      // Buttress on both faces, and the shorter one on the side of the tower.
      solid(
        out,
        'stone',
        s,
        list.map(([y, l, w]) => {
          const p = [side * shafts.outer[0], side * (shafts.outer[1] + grow(w) / 2)];
          return [y, l, Math.min(...p), Math.max(...p)];
        }),
        granite,
      );
      if (detail)
        solid(
          out,
          'stone',
          s,
          list.map(([y, l, w]) => {
            const p = [side * (shafts.outer[1] - 1), side * w];
            return [y, wall + (l - tower.long) * 0.4, Math.min(...p), Math.max(...p)];
          }),
          granite,
        );
    }
    solid(
      out,
      'stone',
      s,
      list.map(([y, l]) => [y, l, -shafts.inner, shafts.inner]),
      granite,
    );
  }
  const foot = lower[0][0],
    reach = shafts.outer[0] + 0.4;
  solid(
    out,
    'stone',
    s,
    [
      [foot, wall + 0.7, -reach, reach],
      [belt.wallTop, wall + 0.7, -reach, reach],
    ],
    recessed,
  );
  // The projecting course at the level of the road, broken where the roads pass.
  const { low, high, long, wide } = belt,
    course = [
      [low, long[0], wide[0]],
      [low + 3.7, long[1], wide[1]],
      [high, long[1], wide[1]],
    ].slice(detail ? 0 : 1);
  if (!detail) course[0][0] = low;
  for (const side of [-1, 0, 1])
    solid(
      out,
      'stone',
      s,
      course.map(([y, l, w]) =>
        side
          ? [y, l, ...[side * shafts.outer[0], side * w].sort((p, q) => p - q)]
          : [y, l, -shafts.inner, shafts.inner],
      ),
      trimStone,
    );
  // Wall over the two pointed arches.
  const points = pointedArch(arch.half, arch.rise, [1, 2, 4, 7][detail]).map(([u, y]) => [
    u,
    arch.spring + y,
  ]);
  const head = upper.at(-1)[0];
  for (const c of [-arch.center, arch.center]) {
    for (const face of [-1, 1])
      for (let i = 1; i < points.length; i++) {
        const [[u0, y0], [u1, y1]] = [points[i - 1], points[i]];
        across(
          out,
          'stone',
          s + face * wall,
          face,
          [
            [c + u0, y0],
            [c + u1, y1],
            [c + u1, head],
            [c + u0, head],
          ],
          recessed,
        );
        // Voussoirs stand a little proud of the wall and follow the arch.
        if (detail === 3) {
          const grow = ([u, y]) => [c + u * 1.2, arch.spring + (y - arch.spring) * 1.12];
          const [p, q] = [grow([u0, y0]), grow([u1, y1])];
          across(
            out,
            'stone',
            s + face * (wall + 0.12),
            face,
            [[c + u0, y0], [c + u1, y1], q, p],
            trimStone,
          );
        }
      }
    for (let i = 1; i < points.length; i++) {
      const [[u0, y0], [u1, y1]] = [points[i - 1], points[i]];
      quad4(
        out,
        'stone',
        at(s - wall, c + u1, y1),
        at(s - wall, c + u0, y0),
        at(s + wall, c + u0, y0),
        at(s + wall, c + u1, y1),
        footStone,
      );
    }
  }
  // Cornice: a flare and a slab over each shaft and, lower by a hand, over the wall between.
  const crown = (a, b, l, drop, ink) =>
    solid(
      out,
      'stone',
      s,
      detail > 1
        ? [
            [head - 0.1, l - 1, a + 0.9, b - 0.9],
            [cap.flare - drop, l - 0.2, a + 0.2, b - 0.2],
            [cap.flare - drop, l, a, b],
            [cap.top - drop, l, a, b],
          ].map((r, i) => (i === 2 ? [r[0] + 0.02, ...r.slice(1)] : r))
        : [
            [head - 0.1, l - 0.7, a + 0.5, b - 0.5],
            [cap.top - drop, l, a, b],
          ],
      ink,
    );
  const over = shafts.outer[1] + 0.9;
  crown(-over, -shafts.outer[0] + 0.7, cap.long, 0, trimStone);
  crown(shafts.outer[0] - 0.7, over, cap.long, 0, trimStone);
  crown(-shafts.inner - 0.9, shafts.inner + 0.9, cap.long, 0, trimStone);
  crown(-cap.half, cap.half, wall + 1.2, 0.14, trimStone);
}
/** Cable planes lean: wide apart at the towers, close to the trusses at the middle of the span. */
function cableLines() {
  const [t0, t1] = tower.stations;
  return cable.pairs.flatMap(({ top, low }) =>
    [-1, 1].map((side) => ({
      side,
      top,
      low,
      spans: [
        [hangFrom, t0, road(hangFrom) + cable.anchor, cable.saddle, cable.sideSag],
        [t0, t1, cable.saddle, cable.saddle, cable.sag],
        [t1, hangTo, cable.saddle, road(hangTo) + cable.anchor, cable.sideSag],
      ].map(([a, b, ya, yb, sag]) => {
        const h = (s) => {
          const t = (s - a) / (b - a);
          return ya + (yb - ya) * t - 4 * sag * t * (1 - t);
        };
        const bottom = Math.min(ya, yb) - (ya === yb ? sag : 0);
        const d = (s) => side * mix(low, top, Math.max(0, (h(s) - bottom) / (cable.saddle - bottom)));
        return { a, b, h, d };
      }),
    })),
  );
}
function suspension(out, detail) {
  const { long } = tower,
    { low, inner, outer } = deck;
  for (const line of cableLines()) {
    const foot = line.side * (line.low > 5 ? outer : inner);
    for (const { a, b, h, d } of line.spans) {
      const n = Math.max(3, Math.round((b - a) / [70, 48, 34, 16][detail]));
      tube(
        out,
        steps(a, b, n).map((s) => at(s, d(s), h(s))),
        cable.radius * [2, 1.6, 1.15, 1][detail],
        [3, 3, 4, 6][detail],
        wrapped,
      );
      if (!detail) continue;
      const near = line.low < 5,
        gap = deck.panel * (near ? [0, 60, 5.2, 1] : [0, 6, 2.6, 1])[detail],
        count = Math.round((b - a) / gap);
      for (let i = 1; i < count; i++) {
        const s = mix(a, b, i / count);
        if (h(s) < road(s) + deck.top + 0.4 || Math.min(s - a, b - s) < (tower.stations.includes(a) || tower.stations.includes(b) ? 4 : 0))
          continue;
        if (tower.stations.some((t) => Math.abs(s - t) < long + 1.5)) continue;
        const w = [0, 0.22, 0.13, 0.09][detail];
        bar(out, at(s, foot, road(s) + (detail === 1 ? deck.top : low)), at(s, d(s), h(s)), w, w, wire);
      }
    }
    // The fan of stays runs from the top of the tower straight to the trusses.
    const each = [2, 3, 8, 22][detail];
    if (!detail && line.low < 5) continue;
    for (const t of tower.stations)
      for (const way of [-1, 1])
        for (let i = 1; i <= each; i++) {
          const run = mix(stays.first, stays.last, each === 1 ? 1 : (i - (detail ? 1 : 0.4)) / (each - (detail ? 1 : 0.4))),
            s = t + way * run,
            w = [0.4, 0.22, 0.13, 0.09][detail];
          bar(
            out,
            at(t + way * (long - 0.6), line.side * (line.top - 0.1), cable.saddle - 1.2 - stays.drop * (1 - i / each)),
            at(s, foot, road(s) + (detail > 1 ? 0.2 : deck.top)),
            w,
            w,
            wire,
          );
        }
  }
}

/** Masonry block between two streets. Both ends may run askew with the street. */
function block(out, { ends, foot, arcades = [], piers = [], ink }, detail) {
  const [[l0, r0], [l1, r1]] = ends,
    head = (s) => road(s) - deck.slab,
    color = ink ? rgb(ink) : granite;
  const edge = { [-1]: (s) => leftEdge(s) + 0.35, 1: (s) => rightEdge(s) - 0.35 };
  // End faces.
  for (const [face, l, r] of [
    [-1, l0, r0],
    [1, l1, r1],
  ]) {
    const p = [
      at(l, edge[-1](l), foot),
      at(r, edge[1](r), foot),
      at(r, edge[1](r), head(r)),
      at(l, edge[-1](l), head(l)),
    ];
    if (Math.hypot(p[0][0] - p[1][0], p[0][2] - p[1][2]) > 0.1)
      quad4(out, 'stone', ...(face < 0 ? p : p.reverse()), color);
  }
  for (const side of [-1, 1]) {
    const [a, b] = side < 0 ? [l0, l1] : [r0, r1],
      line = edge[side];
    const flat = (p, q, lo = () => foot) =>
      q - p > 0.05 &&
      beside(
        out,
        'stone',
        line,
        side,
        [
          [p, lo(p)],
          [q, lo(q)],
          [q, head(q)],
          [p, head(p)],
        ],
        color,
      );
    let cursor = a;
    for (const { side: which, span, bays, pier, drop, deep = 1.6 } of arcades) {
      if (which !== side) continue;
      const [p, q] = span,
        pitch = (q - p) / bays,
        open = pitch - pier;
      if (detail < 2) {
        if (!detail) continue;
        for (let i = 0; i < bays; i++) {
          const m = p + pitch * (i + 0.5),
            top = head(m) - drop,
            over = (s) => line(s) + side * 0.06;
          beside(
            out,
            'stone',
            over,
            side,
            [
              [m - open / 2, foot],
              [m + open / 2, foot],
              [m + open / 2, top - open / 2],
              [m - open / 2, top - open / 2],
            ],
            infill,
          );
          beside(
            out,
            'stone',
            over,
            side,
            [
              [m - open / 2, top - open / 2],
              [m + open / 2, top - open / 2],
              [m + open * 0.24, top - open * 0.06],
              [m - open * 0.24, top - open * 0.06],
            ],
            infill,
          );
        }
        continue;
      }
      flat(cursor, p + pier / 2);
      cursor = q - pier / 2;
      const curve = steps(0, 1, detail === 3 ? 6 : 3).map((t) => [
        -Math.cos(Math.PI * t),
        Math.sin(Math.PI * t),
      ]);
      const back = (s) => line(s) - side * deep;
      for (let i = 0; i < bays; i++) {
        const m = p + pitch * (i + 0.5),
          r = open / 2,
          spring = head(m) - drop - r;
        const arch = curve.map(([u, v]) => [m + u * r, spring + v * r]);
        // The arches stand on a projecting course at the head of each pier.
        if (detail === 3)
          for (const c of i ? [m + pitch / 2] : [m - pitch / 2, m + pitch / 2]) {
            const d = [line(c) - side * 0.3, line(c) + side * 0.28].sort((x, y) => x - y);
            solid(
              out,
              'stone',
              c,
              [
                [spring - 0.75, pier / 2 + 0.04, ...d],
                [spring - 0.1, pier / 2 + 0.22, ...d],
              ],
              trimStone,
            );
          }
        if (i) flat(m - pitch + r, m - r);
        for (let k = 1; k < arch.length; k++) {
          const [[s0, y0], [s1, y1]] = [arch[k - 1], arch[k]];
          beside(
            out,
            'stone',
            line,
            side,
            [
              [s0, y0],
              [s1, y1],
              [s1, head(s1)],
              [s0, head(s0)],
            ],
            color,
          );
          const [c0, d0, c1, d1] = [line(s0), back(s0), line(s1), back(s1)];
          quad4(
            out,
            'stone',
            at(s0, Math.max(c0, d0), y0),
            at(s0, Math.min(c0, d0), y0),
            at(s1, Math.min(c1, d1), y1),
            at(s1, Math.max(c1, d1), y1),
            footStone,
          );
        }
        for (const [s, face] of [
          [m - r, 1],
          [m + r, -1],
        ]) {
          const [lo, hi] = [Math.min(line(s), back(s)), Math.max(line(s), back(s))];
          across(
            out,
            'stone',
            s,
            face,
            [
              [lo, foot],
              [hi, foot],
              [hi, spring],
              [lo, spring],
            ],
            footStone,
          );
        }
        // Brick closes the arches at the back.
        beside(
          out,
          'stone',
          back,
          side,
          [
            [m - r, foot],
            [m + r, foot],
            [m + r, spring + r],
            [m - r, spring + r],
          ],
          infill,
        );
      }
    }
    flat(cursor, b);
  }
  if (!detail) return;
  for (const [side, p, q] of piers) {
    const d = (s) => (side < 0 ? leftEdge(s) : rightEdge(s)),
      m = (p + q) / 2,
      c = [d(m) - side * 0.2, d(m) + side * approaches.pierProud].sort((x, y) => x - y);
    solid(
      out,
      'stone',
      m,
      [
        [foot, (q - p) / 2, ...c],
        [road(m) + deck.parapet + 0.35, (q - p) / 2, ...c],
      ],
      trimStone,
    );
  }
}
/** Road over the masonry and over the streets between the blocks, with its cornice and parapets. */
function masonry(out, detail) {
  for (const [a, b] of [
    [from, hangFrom],
    [hangTo, to],
  ]) {
    const list = between(
      a,
      b,
      detail ? [...(detail > 1 ? profile : []), ...deck.left, ...deck.right].map(([s]) => s) : [],
    );
    strip(
      out,
      list,
      leftEdge,
      rightEdge,
      () => 0,
      deck.slab,
      [asphalt, trimStone, soffit],
      ['paving', 'stone'],
    );
    for (const s of [a, b])
      across(
        out,
        'stone',
        s,
        s === a ? -1 : 1,
        [
          [leftEdge(s), road(s) - deck.slab],
          [rightEdge(s), road(s) - deck.slab],
          [rightEdge(s), road(s)],
          [leftEdge(s), road(s)],
        ],
        trimStone,
      );
    if (!detail) continue;
    for (const side of [-1, 1]) {
      const edge = side < 0 ? leftEdge : rightEdge;
      const open = approaches.ramps.filter(([w]) => w === side).map(([, p, q]) => [p, q]);
      let p = a;
      for (const [o0, o1] of [...open.filter(([o0]) => o0 > a && o0 < b), [b, b]]) {
        const rail = between(p, o0, list);
        for (let i = 1; i < rail.length; i++)
          bar(
            out,
            ...[rail[i - 1], rail[i]].map((s) =>
              at(s, edge(s) - side * 0.26, road(s) + deck.parapet / 2 - 0.02),
            ),
            0.5,
            deck.parapet + 0.04,
            trimStone,
            'stone',
            detail > 1 && (i === 1 || i === rail.length - 1),
          );
        p = o1;
      }
    }
  }
  for (const item of approaches.blocks) block(out, item, detail);
  if (!detail) return;
  for (const { left, right, deep, posts = [] } of approaches.gaps) {
    for (const [side, [a, b]] of [
      [-1, left],
      [1, right],
    ]) {
      const edge = side < 0 ? leftEdge : rightEdge,
        d = (s) => edge(s) - side * 0.6;
      for (const face of detail === 1 ? [side] : [side, -side])
        beside(
          out,
          'steel',
          (s) => d(s) + face * 0.15,
          face,
          [
            [a, road(a) - deck.slab - deep],
            [b, road(b) - deck.slab - deep],
            [b, road(b) - deck.slab + 0.05],
            [a, road(a) - deck.slab + 0.05],
          ],
          steel,
        );
      for (const s of posts)
        bar(out, at(s, d(s) - side * 2.2, approaches.foot), at(s, d(s) - side * 2.2, road(s) - deck.slab), 0.9, 0.9, shade);
    }
  }
}

function build(out, detail) {
  trussDeck(out, detail);
  masonry(out, detail);
  walkway(out, detail);
  paint(out, detail);
  for (const s of tower.stations) towerAt(out, s, detail);
  suspension(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
