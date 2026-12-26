/**
 * Manhattan Bridge: slim blue steel towers of four columns with crossed bracing and round finials,
 * two decks between four trusses with the subway tracks on the outer sides, four cables, stone
 * anchorages with a street arch and colonnades, and the arch and colonnade at the Manhattan plaza.
 * Stations are metres along the mapped axis from the Manhattan end, offsets are metres to the right
 * of it (south-west), heights are metres above the sea-level datum.
 */
import {
  cross,
  loft,
  normalize,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { surfaces } from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const { axis, extent, lower, upper, deck, truss, tower, cable, anchorages, anchorage, viaduct } =
  site.structure;
const steel = rgb(site.paint),
  shade = rgb('4d6675'),
  light = rgb('8fa9b8'),
  soffit = rgb('3e4d57'),
  // Trusses and floors together, as they read from far away.
  blend = rgb('808a8c'),
  // The web of the trusses is painted cream, their chords and the towers blue.
  web = rgb('cfc8b9'),
  wire = rgb('d6d3ca'),
  asphalt = rgb('6c6a68'),
  ties = rgb('77716a'),
  path = rgb('a9a59d'),
  ink = rgb('dedacf'),
  masonry = rgb(site.stone),
  trimStone = rgb('bcae98'),
  reveal = rgb('8a7c69'),
  pier = rgb('a08f78'),
  marble = rgb('beb9b0'),
  relief = rgb('a19c94');

/** Linear between listed points, as the placement record's deck profiles are. */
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
const low = along(lower),
  up = along(upper);
const [from, to] = extent,
  [t0, t1] = tower.stations;
const between = (a, b, more = []) =>
  [...new Set([a, b, ...more.filter((s) => s > a + 0.5 && s < b - 0.5)])].sort((p, q) => p - q);
const breaks = (a, b, detail) =>
  between(a, b, detail > 1 ? [...lower, ...upper].map(([s]) => s) : deck.far);

/** Upright solid lofted through rows of [height, half length, near offset, far offset]. */
function solid(out, slot, s, rows, color) {
  loft(
    out,
    slot,
    rows.map(([y, l, a, b]) => [at(s - l, b, y), at(s + l, b, y), at(s + l, a, y), at(s - l, a, y)]),
    color,
  );
}
/** Upright solid between two stations and two offsets whose top follows the deck. */
function hull(out, slot, s0, s1, d0, d1, foot, top, color, grow = 0) {
  const g = grow,
    y = typeof top === 'function' ? top : () => top;
  loft(
    out,
    slot,
    [
      [at(s0 - g, d1 + g, foot), at(s1 + g, d1 + g, foot), at(s1 + g, d0 - g, foot), at(s0 - g, d0 - g, foot)],
      [at(s0, d1, y(s0)), at(s1, d1, y(s1)), at(s1, d0, y(s1)), at(s0, d0, y(s0))],
    ],
    color,
  );
}
/** Bar without end caps, for members whose ends lie inside others. */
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
  const p = corners.map(([s, y]) => at(s, typeof d === 'function' ? d(s, y) : d, y));
  quad4(out, slot, ...(side > 0 ? p : p.reverse()), color);
}
/** Slab between two offsets that follows a height line. */
function strip(out, list, left, right, y, thick, inks, slots) {
  for (let i = 1; i < list.length; i++) {
    const [P, Q] = [list[i - 1], list[i]].map((s) => [
      at(s, left, y(s)),
      at(s, right, y(s)),
      at(s, right, y(s) - thick),
      at(s, left, y(s) - thick),
    ]);
    quad4(out, slots[0], P[0], P[1], Q[1], Q[0], inks[0]);
    if (!thick) continue;
    quad4(out, slots[1], P[2], P[3], Q[3], Q[2], inks[2]);
    quad4(out, slots[1], P[1], P[2], Q[2], Q[1], inks[1]);
    quad4(out, slots[1], P[3], P[0], Q[0], Q[3], inks[1]);
  }
}

/** Lower floor with road and tracks, upper roads on both sides, and the outer walks. */
function decks(out, detail) {
  const { half, walk, walks, road, middle } = deck;
  if (!detail) {
    const list = breaks(from, to, 0);
    for (let i = 1; i < list.length; i++) {
      const [P, Q] = [list[i - 1], list[i]].map((s) => [
        at(s, -half, up(s) + 0.4),
        at(s, half, up(s) + 0.4),
        at(s, half, low(s) - 1.2),
        at(s, -half, low(s) - 1.2),
      ]);
      quad4(out, 'paving', P[0], P[1], Q[1], Q[0], asphalt);
      quad4(out, 'steel', P[2], P[3], Q[3], Q[2], soffit);
      quad4(out, 'steel', P[1], P[2], Q[2], Q[1], blend);
      quad4(out, 'steel', P[3], P[0], Q[0], Q[3], blend);
    }
    return;
  }
  const all = breaks(from, to, detail),
    span = breaks(truss.from, truss.to, detail);
  for (const side of [-1, 1]) {
    const [a, b] = [side * road[0], side * road[1]].sort((p, q) => p - q);
    strip(out, all, a, b, up, 0.55, [asphalt, steel, soffit], ['paving', 'steel']);
    const [c, d] = [side * walk[0], side * walk[1]].sort((p, q) => p - q);
    strip(
      out,
      breaks(...walks, detail),
      c,
      d,
      (s) => low(s) + 0.35,
      0.4,
      [path, light, soffit],
      ['concrete', 'steel'],
    );
  }
  strip(out, span, -half, half, low, 1.1, [ties, shade, soffit], ['paving', 'steel']);
  if (detail < 2) return;
  // Fronts of the road slabs at both ends of the bridge.
  for (const [s, face] of [
    [from, -1],
    [to, 1],
  ])
    for (const side of [-1, 1]) {
      const [a, b] = [side * road[0], side * road[1]].sort((p, q) => p - q);
      across(
        out,
        'concrete',
        s,
        face,
        [
          [a, up(s) - 0.55],
          [b, up(s) - 0.55],
          [b, up(s)],
          [a, up(s)],
        ],
        trimStone,
      );
    }
  strip(out, all, -middle, middle, (s) => low(s) + 0.05, 0, [asphalt], ['paving']);
  // Edge of the walks: a latticed band under the handrail.
  for (const side of [-1, 1]) {
    const list = breaks(...walks, detail),
      edge = side * (walk[1] + 0.08);
    for (let i = 1; i < list.length; i++) {
      const [p, q] = [list[i - 1], list[i]];
      const line = (h, w, t, color) =>
        bar(out, at(p, edge, low(p) + h), at(q, edge, low(q) + h), w, t, color);
      line(0.72, 0.1, 0.8, light);
    }
  }
  if (detail < 3) return;
  // Rails, two tracks on each side.
  for (const c of [-12.35, -8.35, 8.35, 12.35])
    for (const r of [-0.72, 0.72])
      strip(out, span, c + r - 0.07, c + r + 0.07, (s) => low(s) + 0.05, 0, [shade], ['steel']);
}

/** Four trusses, floor beams, brackets of the walks and beams under the upper roads. */
function trusses(out, detail) {
  if (!detail) return;
  const { inner, outer } = truss,
    list = breaks(truss.from, truss.to, detail),
    high = (s) => up(s) + deck.trussTop,
    base = (s) => low(s) + deck.trussLow;
  for (const d of [-outer, -inner, inner, outer]) {
    const edge = Math.abs(d) === outer;
    if (detail === 1 && !edge) continue;
    for (let i = 1; i < list.length; i++) {
      const [a, b] = [list[i - 1], list[i]];
      bar(out, at(a, d, high(a)), at(b, d, high(b)), 0.62, 0.62, steel);
      if (detail === 1)
        bar(
          out,
          at(a, d * 0.985, (high(a) + base(a)) / 2),
          at(b, d * 0.985, (high(b) + base(b)) / 2),
          0.3,
          high(a) - base(a) - 0.5,
          shade,
        );
      bar(out, at(a, d, base(a)), at(b, d, base(b)), 0.62, 0.75, steel);
    }
  }
  const count = Math.round((truss.to - truss.from) / (deck.bay * [0, 9.6, 3.6, 1][detail])),
    pitch = (truss.to - truss.from) / count;
  for (let i = 0; i <= count; i++) {
    const a = truss.from + pitch * i,
      m = a + pitch / 2,
      b = a + pitch;
    for (const d of [-outer, -inner, inner, outer]) {
      const edge = Math.abs(d) === outer;
      if (detail === 1 && !edge) continue;
      const e = detail === 1 ? d * 1.012 : d;
      if (detail === 3 || (detail === 2 && edge)) bar(out, at(a, e, base(a)), at(a, e, high(a)), 0.34, 0.34, web);
      if (i === count) continue;
      bar(out, at(a, e, base(a)), at(m, e, high(m)), 0.45, 0.45, web);
      bar(out, at(m, e, high(m)), at(b, e, base(b)), 0.45, 0.45, web);
      if (detail === 3 && edge) bar(out, at(m, d, base(m)), at(m, d, high(m)), 0.28, 0.28, web);
    }
    if (detail < 2) continue;
    for (const s of detail === 3 && i < count ? [a, m] : [a]) {
      bar(out, at(s, -deck.half, low(s) - 1.5), at(s, deck.half, low(s) - 1.5), 0.45, 1, shade);
      for (const side of [-1, 1]) {
        if (detail > 2) beside(
          out,
          'steel',
          side * deck.half,
          side,
          [
            [s - 0.22, low(s) - 2],
            [s + 0.22, low(s) - 2],
            [s + 0.22, low(s) - 1],
            [s - 0.22, low(s) - 1],
          ],
          shade,
        );
        if (s > deck.walks[0] && s < deck.walks[1])
          bar(
            out,
            at(s, side * (deck.half - 0.1), low(s) - 1.1),
            at(s, side * (deck.walk[1] - 0.12), low(s) + 0.15),
            0.26,
            0.34,
            steel,
          );
        if (up(s) - low(s) > 4 && s === a)
          bar(out, at(s, side * inner, up(s) - 0.85), at(s, side * outer, up(s) - 0.85), 0.35, 0.6, shade);
      }
    }
  }
}

function paint(out, detail) {
  if (detail < 2) return;
  const count = detail === 3 ? 150 : 46;
  for (let i = 0; i < count; i++) {
    const a = mix(from + 5, to - 8, i / (count - 1)),
      b = a + 4;
    for (const [d, y] of [
      [-10.4, up],
      [10.4, up],
      [-1.85, (s) => low(s) + 0.05],
      [1.85, (s) => low(s) + 0.05],
    ])
      quad4(
        out,
        'stripe',
        at(a, d - 0.08, y(a) + 0.04),
        at(a, d + 0.08, y(a) + 0.04),
        at(b, d + 0.08, y(b) + 0.04),
        at(b, d - 0.08, y(b) + 0.04),
        ink,
      );
  }
}

/** Plate between two columns that ends below in a round arch. */
function archPlate(out, s, { spring, top }, h, detail) {
  const r = tower.columns[0] - tower.half,
    n = [2, 3, 6, 12][detail],
    curve = steps(0, 1, n).map((t) => [-r * Math.cos(Math.PI * t), spring + r * Math.sin(Math.PI * t)]);
  for (let i = 1; i <= n; i++) {
    const [[d0, y0], [d1, y1]] = [curve[i - 1], curve[i]];
    for (const face of [-1, 1])
      across(
        out,
        'steel',
        s + face * h,
        face,
        [
          [d0, y0],
          [d1, y1],
          [d1, top],
          [d0, top],
        ],
        shade,
      );
    quad4(out, 'steel', at(s - h, d1, y1), at(s - h, d0, y0), at(s + h, d0, y0), at(s + h, d1, y1), soffit);
    if (detail < 2) continue;
    const mid = (k, y) => [k * 0.985, y + 0.1];
    for (const face of [-1, 1])
      bar(out, at(s + face * h, ...mid(d0, y0)), at(s + face * h, ...mid(d1, y1)), 0.4, 0.5, steel);
  }
}

function towerAt(out, s, detail) {
  const { columns, half, rows, panels, arches, head, balcony, finial, saddle } = tower;
  const picked = detail > 2 ? rows : rows.filter((_, i) => [0, 2, 4, rows.length - 1].includes(i));
  const list = detail ? picked : [rows[1], rows.at(-1)];
  const lineHalf = along(rows);
  for (const side of [-1, 1])
    for (const c of columns) {
      const d = side * c;
      solid(
        out,
        'steel',
        s,
        list.map(([y, l]) => [y, l, d - half, d + half]),
        steel,
      );
      if (detail === 3)
        for (const face of [-1, 1]) {
          // The broad sides of the columns are open frames closed by lacing.
          for (let i = 1; i < rows.length; i++) {
            const [[y0, l0], [y1, l1]] = [rows[i - 1], rows[i]];
            beside(
              out,
              'steel',
              d + face * (half + 0.04),
              face,
              [
                [s - l0 + 0.5, y0],
                [s + l0 - 0.5, y0],
                [s + l1 - 0.5, y1],
                [s - l1 + 0.5, y1],
              ],
              soffit,
            );
          }
          const n = 18;
          for (let i = 0; i < n; i++) {
            const y0 = mix(11, 93.5, i / n),
              y1 = mix(11, 93.5, (i + 1) / n),
              k = i % 2 ? 1 : -1;
            bar(
              out,
              at(s + k * (lineHalf(y0) - 0.45), d + face * (half + 0.12), y0),
              at(s - k * (lineHalf(y1) - 0.45), d + face * (half + 0.12), y1),
              0.12,
              0.3,
              steel,
            );
          }
        }
      const ped = tower.pedestal;
      if (detail > 1)
        solid(
          out,
          'stone',
          s,
          (detail > 2 ? ped : [ped[0], ped.at(-1)]).map(([y, l, w]) => [y, l, d - w, d + w]),
          pier,
        );
    }
  // Crossed bracing between the two columns of each side.
  for (const side of [-1, 1])
    for (const key of detail ? ['low', 'high'] : ['high']) {
      const full = panels[key],
        levels = detail > 1 ? full : detail && key === 'high' ? [full[0], full[2], full.at(-1)] : [full[0], full.at(-1)];
      const inside = columns[0] + half - 0.15,
        outside = columns[1] - half + 0.15;
      for (let i = 1; i < levels.length; i++) {
        const [y0, y1] = [levels[i - 1], levels[i]];
        const planes = detail === 3 ? [-1, 1] : [0];
        for (const plane of planes) {
          const l = (y) => s + plane * (lineHalf(y) - 0.45);
          const w = [1.1, 0.9, 0.75, 0.7][detail];
          bar(out, at(l(y0), side * inside, y0), at(l(y1), side * outside, y1), w, 0.5, shade);
          bar(out, at(l(y0), side * outside, y0), at(l(y1), side * inside, y1), w, 0.42, shade);
          if (detail) bar(out, at(l(y0), side * inside, y0), at(l(y0), side * outside, y0), 0.5, 0.6, steel);
        }
      }
    }
  for (const item of detail ? arches : arches.slice(0, 1))
    archPlate(out, s, item, detail > 1 ? 1.15 : 1, detail);
  if (detail) {
    const strut = panels.high[0];
    bar(out, at(s, -columns[1], strut), at(s, columns[1], strut), 1.5, 1.1, steel);
  }
  solid(
    out,
    'steel',
    s,
    (detail > 1 ? head : [head[0], head.at(-1)]).map(([y, l, w]) => [y, l, -w, w]),
    steel,
  );
  // Saddle, pedestal and round finial over each column.
  for (const side of [-1, 1])
    for (const c of columns) {
      const d = side * c,
        [base, ball, r, tip] = finial;
      solid(
        out,
        'steel',
        s,
        detail > 2
          ? [
              [head.at(-1)[0], 1.75, d - 1, d + 1],
              [saddle + 0.5, 1.4, d - 0.9, d + 0.9],
              [saddle + 0.6, 0.85, d - 0.85, d + 0.85],
              [base, 0.7, d - 0.7, d + 0.7],
              [base + 0.15, 0.95, d - 0.95, d + 0.95],
              [base + 0.45, 0.95, d - 0.95, d + 0.95],
            ]
          : [
              [head.at(-1)[0], 1.3, d - 1, d + 1],
              [detail ? base + 0.4 : tip - 0.6, detail ? 0.8 : 1, d - (detail ? 0.8 : 1), d + (detail ? 0.8 : 1)],
            ],
        steel,
      );
      if (!detail) continue;
      sphere(out, 'steel', at(s, d, ball), [r, r, r], steel, [0, 5, 8, 14][detail], [0, 2, 5, 9][detail]);
      if (detail > 1) bar(out, at(s, d, ball + r - 0.2), at(s, d, tip), 0.24, 0.24, steel);
    }
  // Masonry pier in the river.
  solid(
    out,
    'stone',
    s,
    (detail > 2 ? tower.pier : detail > 1 ? [0, 1, 3, 5].map((i) => tower.pier[i]) : [tower.pier[0], tower.pier.at(-1)]).map(([y, l, w]) => [y, l, -w, w]),
    pier,
  );
  if (detail < 2) return;
  // Gallery round the columns above the upper roads.
  const [stage, l, w] = tower.gallery;
  solid(
    out,
    'steel',
    s,
    [
      [stage - 0.4, l, -w, w],
      [stage, l, -w, w],
    ],
    light,
  );
  for (const e of [-1, 1]) {
    bar(out, at(s + e * l, -w, stage + 0.6), at(s + e * l, w, stage + 0.6), 0.08, 0.9, light);
    bar(out, at(s - l, e * w, stage + 0.6), at(s + l, e * w, stage + 0.6), 0.08, 0.9, light);
  }
  // The walks widen to a rounded balcony around each tower, under a small hood.
  for (const side of [-1, 1]) {
    const y = low(s) + 0.34,
      rim = balcony.map(([p, d]) => [s + p, side * d]);
    const order = side > 0 ? rim : [...rim].reverse();
    for (let i = 1; i < order.length; i++) {
      const [p, q] = [order[i - 1], order[i]],
        c = [s, side * 18.3];
      tri(out, 'concrete', at(...c, y), at(...p, y), at(...q, y), path);
      tri(out, 'steel', at(...c, y - 0.45), at(...q, y - 0.45), at(...p, y - 0.45), soffit);
      quad4(out, 'steel', at(...q, y - 0.45), at(...q, y), at(...p, y), at(...p, y - 0.45), light);
      bar(out, at(...p, y + 0.75), at(...q, y + 0.75), 0.1, 0.8, light);
    }
    for (const p of [-1.6, 1.6]) {
      const steps3 = [
        [columns[1] + half, 31.5],
        [columns[1] + half + 1.4, 35.5],
        [columns[1] + half + 3.6, 37.8],
        [21.4, low(s) - 0.3],
      ];
      for (let i = 1; i < steps3.length; i++)
        bar(out, at(s + p, side * steps3[i - 1][0], steps3[i - 1][1]), at(s + p, side * steps3[i][0], steps3[i][1]), 0.4, 0.7, steel, 'steel', i === 3);
    }
    if (detail < 3) continue;
    const c = 17.1,
      r = 1.75,
      hood = steps(0, 1, 8).map((t) => [c - r * Math.cos(Math.PI * t), y + 2.5 + r * Math.sin(Math.PI * t)]);
    for (let i = 1; i < hood.length; i++) {
      const [[d0, y0], [d1, y1]] = [hood[i - 1], hood[i]];
      const P = (e, d, h) => at(s + e * 1.9, side * d, h);
      const top = [P(-1, d0, y0), P(1, d0, y0), P(1, d1, y1), P(-1, d1, y1)];
      quad4(out, 'steel', ...(side > 0 ? top.reverse() : top), steel);
      const under = [P(-1, d0, y0 - 0.12), P(1, d0, y0 - 0.12), P(1, d1, y1 - 0.12), P(-1, d1, y1 - 0.12)];
      quad4(out, 'steel', ...(side > 0 ? under : under.reverse()), soffit);
      for (const e of [-1, 1]) {
        const rim2 = [P(e, d0, y0 - 0.12), P(e, d1, y1 - 0.12), P(e, d1, y1), P(e, d0, y0)];
        quad4(out, 'steel', ...((side > 0) === e < 0 ? rim2 : rim2.reverse()), steel);
      }
    }
    for (const [d, face] of [
      [c + r, side],
      [c - r, -side],
    ])
      beside(
        out,
        'steel',
        side * d,
        face,
        [
          [s - 1.9, y + 2.38],
          [s + 1.9, y + 2.38],
          [s + 1.9, y + 2.5],
          [s - 1.9, y + 2.5],
        ],
        steel,
      );
    for (const e of [-1.7, 1.7]) bar(out, at(s + e, side * (c + r - 0.1), y), at(s + e, side * (c + r - 0.1), y + 2.6), 0.2, 0.2, steel);
  }
}

function suspension(out, detail) {
  const [e0, e1] = cable.ends;
  for (const side of [-1, 1])
    for (const c of tower.columns) {
      const d = side * c;
      for (const [a, b, ya, yb, sag] of [
        [e0[0], t0, e0[1], tower.saddle, cable.sideSag],
        [t0, t1, tower.saddle, tower.saddle, cable.sag],
        [t1, e1[0], tower.saddle, e1[1], cable.sideSag],
      ]) {
        const h = (s) => {
          const t = (s - a) / (b - a);
          return mix(ya, yb, t) - 4 * sag * t * (1 - t);
        };
        const n = Math.max(3, Math.round((b - a) / [110, 68, 34, 15][detail]));
        tube(
          out,
          steps(a, b, n).map((s) => at(s, d, h(s))),
          cable.radius * [1.8, 1.5, 1.15, 1][detail],
          [3, 3, 5, 8][detail],
          wire,
        );
        if (!detail) continue;
        const gap = cable.hanger * [0, 8, 3.6, 1][detail],
          count = Math.round((b - a) / gap);
        for (let i = 1; i < count; i++) {
          const s = mix(a, b, i / count);
          if (h(s) < up(s) + deck.trussTop + 0.5 || Math.min(Math.abs(s - t0), Math.abs(s - t1)) < 5) continue;
          if (s < anchorages[0].front || s > anchorages[1].front) continue;
          const w = [0, 0.26, 0.2, 0.11][detail];
          for (const e of detail === 3 ? [-0.3, 0.3] : [0])
            bar(out, at(s + e, d, up(s) + deck.trussTop), at(s + e, d, h(s)), w, w, wire);
          if (detail === 3) {
            // Cable band where the ropes hang on.
            const t = (h(s + 0.5) - h(s - 0.5)) / 1;
            tube(out, [at(s - 0.45, d, h(s) - 0.45 * t), at(s + 0.45, d, h(s) + 0.45 * t)], cable.radius + 0.09, 6, wire);
          }
        }
      }
    }
}

/** Battered stone block pierced by a street arch, with sloping buttresses and two colonnades. */
function anchorageAt(out, { front, dir, foot }, index, detail) {
  const { main, rear, half, rearHalf, tunnel, terrace, colonnade } = anchorage;
  const S = (x) => front + dir * x,
    top = (s) => low(s) - 1.15,
    span = (a, b) => [S(a), S(b)].sort((p, q) => p - q);
  const edge = (y) => mix(half[0], half[1], (y - foot) / (top(front) - foot));
  if (!detail) {
    hull(out, 'stone', ...span(0, main), -half[1], half[1], foot, (s) => low(s) + 0.3, masonry, 0.9);
    hull(out, 'stone', ...span(main, rear), -rearHalf, rearHalf, foot, top, masonry);
  } else {
    const { at: mid, half: r, height, ground } = tunnel,
      g = ground[index],
      spring = g + height - r,
      n = [0, 3, 6, 12][detail];
    const X = (x, y) => S(x + (x <= 0.01 ? -1 : x >= main - 0.01 ? 1 : 0) * 0.9 * (1 - (y - foot) / (top(front) - foot)));
    const curve = steps(0, 1, n).map((t) => [mid - r * Math.cos(Math.PI * t), spring + r * Math.sin(Math.PI * t)]);
    // Long sides, broken by the arch.
    for (const side of [-1, 1]) {
      const wall = (corners) => {
        const p = corners.map(([x, y]) => at(X(x, y), side * edge(y), y));
        quad4(out, 'stone', ...(side * dir > 0 ? p : p.reverse()), masonry);
      };
      const T = (x) => top(S(x));
      wall([
        [0, foot],
        [mid - r, foot],
        [mid - r, T(mid - r)],
        [0, T(0)],
      ]);
      wall([
        [mid + r, foot],
        [main, foot],
        [main, T(main)],
        [mid + r, T(mid + r)],
      ]);
      for (let i = 1; i <= n; i++) {
        const [[x0, y0], [x1, y1]] = [curve[i - 1], curve[i]];
        wall([
          [x0, y0],
          [x1, y1],
          [x1, T(x1)],
          [x0, T(x0)],
        ]);
        if (detail > 1) {
          // Ring of dressed stones round the arch.
          const grow = ([x, y]) => [mid + (x - mid) * 1.16, spring + (y - spring) * 1.16];
          const ring = [[x0, y0], [x1, y1], grow([x1, y1]), grow([x0, y0])].map(([x, y]) => at(S(x), side * (edge(y) + 0.08), y));
          quad4(out, 'stone', ...(side * dir > 0 ? ring : ring.reverse()), trimStone);
        }
      }
    }
    for (let i = 1; i <= n; i++) {
      const [[x0, y0], [x1, y1]] = [curve[i - 1], curve[i]];
      const p = [at(S(x0), edge(y0), y0), at(S(x0), -edge(y0), y0), at(S(x1), -edge(y1), y1), at(S(x1), edge(y1), y1)];
      quad4(out, 'stone', ...(dir > 0 ? p : p.reverse()), reveal);
    }
    for (const [x, face] of [
      [mid - r, 1],
      [mid + r, -1],
    ])
      across(
        out,
        'stone',
        S(x),
        face * dir,
        [
          [-edge(foot), foot],
          [edge(foot), foot],
          [edge(spring), spring],
          [-edge(spring), spring],
        ],
        reveal,
      );
    for (const [x, face] of [
      [0, -1],
      [main, 1],
    ]) {
      const p = [
        [-1, foot],
        [1, foot],
        [1, top(S(x))],
        [-1, top(S(x))],
      ].map(([side, y]) => at(X(x, y), side * edge(y), y));
      quad4(out, 'stone', ...(face * dir < 0 ? p : p.reverse()), masonry);
    }
    const [a, b] = span(0, main);
    quad4(out, 'stone', at(a, -half[1], top(a)), at(a, half[1], top(a)), at(b, half[1], top(b)), at(b, -half[1], top(b)), masonry);
    hull(out, 'stone', ...span(main + 0.05, rear), -rearHalf, rearHalf, foot, (s) => top(s) - 0.05, masonry);
    // Terraces beside the deck, on the front and the rear part.
    for (const side of [-1, 1]) {
      const slab = (x0, x1, wide) =>
        hull(
          out,
          'stone',
          ...span(x0, x1),
          ...[side * terrace, side * wide].sort((p, q) => p - q),
          top(front) - 1.6 - Math.abs(x1) * 0.035,
          (s) => low(s) + 0.28,
          trimStone,
        );
      slab(-0.35, main + 0.35, half[1] + 0.45);
      if (detail > 1) slab(main + 0.45, rear + 0.25, rearHalf + 0.3);
    }
  }
  // Four buttresses lean on the river side, one under each cable.
  const slope = [
    [foot, 12.4],
    [6.2, 12.4],
    [6.8, 11],
    [top(front) - 3.5, 0.6],
  ];
  for (const side of [-1, 1])
    for (const c of tower.columns)
      loft(
        out,
        'stone',
        (detail > 1 ? slope : detail ? [slope[0], slope[1], slope[3]] : [slope[0], slope[3]]).map(([y, x], i, l) => {
          const w = mix(2.5, 1.9, i / (l.length - 1)),
            [p, q] = [S(-x), S(1.2)].sort((m, n) => m - n);
          return [at(p, side * c + w, y), at(q, side * c + w, y), at(q, side * c - w, y), at(p, side * c - w, y)];
        }),
        detail ? masonry : reveal,
      );
  // Colonnades: a pavilion at each end and five openings between them.
  const { inner, outer, pylons, beam, top: crown } = colonnade,
    floor = low(S(main / 2)) + 0.2;
  for (const side of [-1, 1]) {
    const [d0, d1] = [side * inner, side * outer].sort((p, q) => p - q);
    if (!detail) {
      hull(out, 'stone', ...span(pylons[0][0], pylons[1][1]), d0, d1, floor - 0.6, crown, trimStone);
      continue;
    }
    for (const [x0, x1] of pylons) {
      const s = S((x0 + x1) / 2),
        l = (x1 - x0) / 2;
      solid(
        out,
        'stone',
        s,
        detail > 1
          ? [
              [floor - 1, l, d0, d1],
              [floor + 1, l, d0, d1],
              [floor + 1.05, l - 0.25, d0 + 0.2, d1 - 0.2],
              [beam[0], l - 0.25, d0 + 0.2, d1 - 0.2],
              [beam[0] + 0.05, l, d0, d1],
              [beam[1] - 0.6, l, d0, d1],
              [beam[1] - 0.4, l + 0.35, d0 - 0.2, d1 + 0.35],
              [crown, l + 0.35, d0 - 0.2, d1 + 0.35],
            ]
          : [
              [floor - 1, l, d0, d1],
              [crown, l, d0, d1],
            ],
        trimStone,
      );
    }
    const [x0, x1] = [pylons[0][1], pylons[1][0]];
    hull(out, 'stone', ...span(x0 - 0.2, x1 + 0.2), d0 + 0.3, d1 - 0.3, beam[0] - 0.05, () => beam[1] - 0.15, trimStone);
    for (let i = 1; i < 5; i++) {
      const s = S(mix(x0, x1, i / 5));
      for (const d of detail > 1 ? [d0 + 0.95, d1 - 0.95] : [(d0 + d1) / 2]) {
        const w = detail > 1 ? 0.55 : 0.9,
          sides = detail === 3 ? 8 : 4;
        const ring = (y, k) =>
          Array.from({ length: sides }, (_, j) => {
            const q = (2 * Math.PI * (j + 0.5)) / sides;
            return at(s + Math.cos(q) * k, d + Math.sin(q) * k, y);
          });
        loft(out, 'stone', [ring(floor - 0.3, w * 1.12), ring(beam[0], w)].map((v) => v.reverse()), trimStone, { cap: false });
      }
    }
  }
}

/** Steel bents under the approaches, each column on a stone footing. */
function bents(out, detail) {
  viaduct.forEach(([s, ground], i) => {
    if (detail < 2 && i % [5, 3][detail]) return;
    const head = low(s) - 1.8,
      columns = [-truss.outer, -truss.inner, truss.inner, truss.outer];
    for (const d of detail > 1 ? columns : [-10.4, 10.4]) {
      const w = detail > 1 ? 1.15 : 2.2;
      bar(out, at(s, d, ground - 1.5), at(s, d, head + 0.4), w, w, detail > 1 ? steel : shade);
      if (detail > 2)
        solid(
          out,
          'concrete',
          s,
          [
            [ground - 1.5, 1.25, d - 1.25, d + 1.25],
            [ground + 0.8, 1.1, d - 1.1, d + 1.1],
          ],
          pier,
        );
    }
    if (detail < 2) return;
    bar(out, at(s, -deck.half, head - 0.1), at(s, deck.half, head - 0.1), 0.9, 1.1, steel, 'steel', detail > 2);
    if (detail < 3 || head - ground < 6) return;
    for (const side of [-1, 1])
      for (const [y0, y1] of head - ground > 14 ? [[ground + 1, (head + ground) / 2], [(head + ground) / 2, head - 0.5]] : [[ground + 1, head - 0.5]]) {
        bar(out, at(s, side * truss.inner, y0), at(s, side * truss.outer, y1), 0.4, 0.3, shade);
        bar(out, at(s, side * truss.outer, y0), at(s, side * truss.inner, y1), 0.4, 0.24, shade);
      }
  });
}

/** Where the bridge comes down, the roads lie between stone walls. */
function abutments(out, detail) {
  for (const { from: a, to: b, shelf, foot } of site.structure.ends) {
    if (!detail) {
      hull(out, 'stone', a, b, -deck.half, deck.half, foot, (s) => low(s) - 1.1, masonry);
      continue;
    }
    for (const side of [-1, 1]) {
      const pair = (p, q) => [side * p, side * q].sort((m, n) => m - n);
      hull(out, 'stone', a, b, ...pair(deck.middle, deck.half - 0.1), foot, (s) => up(s) - 0.35, masonry);
      hull(out, 'stone', ...shelf, ...pair(deck.half - 0.15, deck.walk[1] - 0.15), foot, (s) => low(s) + 0.15, masonry);
      for (const [d, w] of [
        [deck.half - 0.35, 0.5],
        [deck.middle + 0.35, 0.4],
      ].slice(0, detail > 1 ? 2 : 1)) {
        const list = breaks(a, b, detail);
        for (let i = 1; i < list.length; i++)
          bar(out, at(list[i - 1], side * d, up(list[i - 1]) + 0.35), at(list[i], side * d, up(list[i]) + 0.35), w, 1.35, trimStone, 'stone', true);
      }
    }
    hull(out, 'stone', a, b, -deck.middle, deck.middle, foot, (s) => low(s) - 0.02, masonry);
  }
}

/** Triumphal arch over the lower road at the Manhattan plaza, with its curved colonnades. */
function plaza(out, detail) {
  const { ground, foot, arch, colonnade } = site.structure.plaza,
    [a, b] = arch.stations,
    s = (a + b) / 2,
    l = (b - a) / 2,
    { center: c, half, opening: r, spring, order, top } = arch;
  if (!detail) {
    for (const side of [-1, 1]) {
      const [p, q] = [c + side * r, c + side * half].sort((m, n) => m - n);
      solid(out, 'stone', s, [[foot, l, p, q], [spring + r, l, p, q]], marble);
      const { inner, outer } = colonnade[side > 0 ? 'right' : 'left'];
      const ends = [inner[0], inner.at(-1), outer.at(-1), outer[0]];
      const ring = (y) => (side > 0 ? ends : [...ends].reverse()).map(([m, d]) => at(m, d, y));
      loft(out, 'stone', [ring(foot), ring(ground + colonnade.top)], relief);
    }
    solid(out, 'stone', s, [[spring + r, l, c - half, c + half], [top, l, c - half, c + half]], marble);
    return;
  }
  const n = [0, 4, 8, 14][detail],
    curve = steps(0, 1, n).map((t) => [c - r * Math.cos(Math.PI * t), spring + r * Math.sin(Math.PI * t)]);
  for (const side of [-1, 1]) {
    const [p, q] = [c + side * r, c + side * half].sort((m, k) => m - k);
    solid(out, 'stone', s, [[foot, l, p, q], [order[0], l, p, q]], marble);
    if (detail < 2) continue;
    for (const face of [-1, 1]) {
      // Tall carved panel over a sculpture group on each pier.
      const e = s + face * (l + 0.12),
        m = (p + q) / 2;
      across(out, 'stone', e, face, [[m - 1.7, ground + 5.4], [m + 1.7, ground + 5.4], [m + 0.75, order[0] - 1.6], [m - 0.75, order[0] - 1.6]], relief);
      solid(out, 'stone', s + face * (l + 0.55), [[foot, 0.75, p + 0.5, q - 0.5], [ground + 1.9, 0.7, p + 0.6, q - 0.6]], marble);
      if (face < 0)
        solid(out, 'stone', s + face * (l + 0.5), [[ground + 1.85, 0.6, m - 1.6, m + 1.6], [ground + 4, 0.55, m - 1.3, m + 1.3], [ground + 5.6, 0.35, m - 0.5, m + 0.5]], relief);
    }
  }
  for (let i = 1; i <= n; i++) {
    const [[d0, y0], [d1, y1]] = [curve[i - 1], curve[i]];
    for (const face of [-1, 1]) {
      across(out, 'stone', s + face * l, face, [[d0, y0], [d1, y1], [d1, order[0]], [d0, order[0]]], marble);
      if (detail < 2) continue;
      const grow = ([d, y]) => [c + (d - c) * 1.17, spring + (y - spring) * 1.17];
      across(out, 'stone', s + face * (l + 0.1), face, [[d0, y0], [d1, y1], grow([d1, y1]), grow([d0, y0])], relief);
    }
    quad4(out, 'stone', at(s - l, d1, y1), at(s - l, d0, y0), at(s + l, d0, y0), at(s + l, d1, y1), relief);
  }
  // Entablature with its frieze, attic and projecting cornice.
  const band = (rows, ink) => solid(out, 'stone', s, rows.map(([y, g]) => [y, l + g, c - half - g, c + half + g]), ink);
  if (detail === 1)
    band([[order[0], 0.05], [order[1], 0.5], [top, 0.1]], marble);
  else {
    band([[order[0] - 0.02, 0.3], [order[0] + 0.4, 0.3], [order[0] + 0.42, 0.12], [order[1], 0.12], [order[1] + 0.3, 0.95], [order[1] + 0.75, 1.05]], marble);
    band([[order[1] + 0.7, 0], [top - 0.6, 0], [top - 0.4, 0.35], [top, 0.35]], marble);
    for (const face of [-1, 1])
      across(out, 'stone', s + face * (l + 0.2), face, [[c - r - 1.5, order[0] + 0.55], [c + r + 1.5, order[0] + 0.55], [c + r + 1.5, order[1] - 0.2], [c - r - 1.5, order[1] - 0.2]], relief);
  }
  for (const side of [-1, 1]) {
    const { inner, outer } = colonnade[side > 0 ? 'right' : 'left'],
      h = ground + colonnade.height,
      t = ground + colonnade.top;
    const shift = (k, i, g) => {
      // Move an outline point outward (g > 0) from the middle line of the colonnade.
      const m = [(inner[i][0] + outer[i][0]) / 2, (inner[i][1] + outer[i][1]) / 2],
        p = (k ? outer : inner)[i],
        w = Math.hypot(p[0] - m[0], p[1] - m[1]);
      return p.map((v, j) => v + ((v - m[j]) * g) / w);
    };
    const run = (y0, y1, g, ink) => {
      const count = inner.length;
      for (let i = 1; i < count; i++) {
        const corner = [shift(0, i - 1, g), shift(0, i, g), shift(1, i, g), shift(1, i - 1, g)];
        const base = side > 0 ? corner : [...corner].reverse();
        const [lo, hi] = [y0, y1].map((y) => base.map(([m, d]) => at(m, d, y)));
        quad4(out, 'stone', ...hi, ink);
        quad4(out, 'stone', ...[...lo].reverse(), relief);
        for (let k = 0; k < 4; k++) {
          const j = (k + 1) % 4,
            near = side > 0 ? k === 3 : k === 3;
          if ((k === 1 || near) && ((k === 1) === side > 0 ? i < count - 1 : i > 1)) continue;
          quad4(out, 'stone', lo[k], lo[j], hi[j], hi[k], ink);
        }
      }
    };
    run(foot, ground + 0.5, 0.35, relief);
    run(h, t - 0.5, -0.05, marble);
    if (detail > 1) run(t - 0.52, t - 0.1, 0.45, marble);
    if (detail > 1) run(t - 0.12, t + 0.9, -0.1, marble);
    const pairs = detail === 1 ? 3 : 6,
      line = (rows) => (v) => {
        const k = Math.min(rows.length - 2, Math.floor(v * (rows.length - 1))),
          f = v * (rows.length - 1) - k;
        return rows[k].map((x, j) => mix(x, rows[k + 1][j], f));
      };
    const [near, far] = [line(inner), line(outer)];
    for (let i = 0; i < pairs; i++) {
      const v = (i + 0.35) / pairs,
        [p, q] = [near(v), far(v)];
      for (const k of [0.13, 0.87]) {
        const [m, d] = p.map((x, j) => mix(x, q[j], k)),
          w = detail === 1 ? 0.6 : 0.52,
          sides = detail === 3 ? 10 : 4;
        const ring = (y, z) =>
          Array.from({ length: sides }, (_, j) => {
            const o = (2 * Math.PI * (j + 0.5)) / sides;
            return at(m + Math.cos(o) * z, d + Math.sin(o) * z, y);
          });
        loft(out, 'stone', [ring(ground + 0.45, w), ring(h + 0.05, w * 0.88)].map((x) => x.reverse()), marble, { cap: false });
      }
    }
    // Pavilion at the end of the colonnade.
    const [m0, d0] = inner.at(-1),
      [, d1] = outer.at(-1),
      [lo, hi] = [d0 + side * -0.6, d1 + side * 0.6].sort((x, y) => x - y);
    solid(out, 'stone', m0 - 2.6, [[foot, 2.7, lo, hi], [t - 0.15, 2.7, lo, hi], [t, 3.1, lo - 0.4, hi + 0.4], [t + 0.5, 3.1, lo - 0.4, hi + 0.4]], marble);
    if (detail < 2) continue;
    // Two columns stand before its front under a projecting piece of the entablature.
    const front = m0 - 5.3;
    hull(out, 'stone', front - 1.5, front + 0.1, lo + 0.1, hi - 0.1, foot, () => ground + 0.5, relief);
    hull(out, 'stone', front - 1.5, front + 0.1, lo + 0.1, hi - 0.1, h, () => t + 0.45, marble);
    for (const d of [lo + 0.85, hi - 0.85]) {
      const ring = (y, z) =>
        Array.from({ length: detail === 3 ? 10 : 4 }, (_, j, o = (2 * Math.PI * (j + 0.5)) / (detail === 3 ? 10 : 4)) =>
          at(front - 0.75 + Math.cos(o) * z, d + Math.sin(o) * z, y),
        );
      loft(out, 'stone', [ring(ground + 0.45, 0.55), ring(h + 0.05, 0.48)].map((x) => x.reverse()), marble, { cap: false });
    }
  }
}

function build(out, detail) {
  decks(out, detail);
  trusses(out, detail);
  paint(out, detail);
  for (const s of tower.stations) towerAt(out, s, detail);
  suspension(out, detail);
  anchorages.forEach((item, i) => anchorageAt(out, item, i, detail));
  bents(out, detail);
  abutments(out, detail);
  plaza(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
