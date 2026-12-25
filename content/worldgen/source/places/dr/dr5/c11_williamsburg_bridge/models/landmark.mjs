/**
 * Williamsburg Bridge: two lattice steel towers of eight columns on paired stone piers, one deep pair
 * of stiffening trusses from anchorage to anchorage, main cables that carry only the river span, side
 * spans on steel piers, raised walks with red fences, and the approach viaducts on both shores.
 * Stations are metres along the mapped axis, offsets are metres to the right of it (south-west),
 * heights are metres above the sea-level datum.
 */
import {
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { surfaces } from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const { axis, extent, deck, truss, tower, cable, piers, pier, anchorages, bents, paths } =
  site.structure;
const steel = rgb(site.paint),
  shade = rgb('6d757d'),
  light = rgb('a3abb1'),
  soffit = rgb('454a4f'),
  // Lattice and the air in it together, as they read from far away.
  blend = rgb('7d868f'),
  caps = rgb('4c4f53'),
  asphalt = rgb('6c6a68'),
  ties = rgb('77716a'),
  path = rgb('a39f98'),
  fence = rgb(site.fence),
  ink = rgb('dedacf'),
  concrete = rgb('a5a198'),
  masonry = rgb(site.stone),
  trimStone = rgb('a3978a'),
  base = rgb('83715f');

/** Linear between listed points, as the placement record's deck profiles are. */
const along = (rows) => (s) => {
  const i = rows.findIndex(([v]) => v >= s);
  if (i < 1) return rows[i < 0 ? rows.length - 1 : 0][1];
  const [[a, b], [c, d]] = [rows[i - 1], rows[i]];
  return b + ((d - b) * (s - a)) / (c - a);
};
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const mix = (a, b, t) => a + (b - a) * t;
const asc = (a, b) => (a < b ? [a, b] : [b, a]);

const [A, B] = axis,
  length = Math.hypot(B[0] - A[0], B[1] - A[1]),
  U = [(B[0] - A[0]) / length, (B[1] - A[1]) / length];
const at = (s, d, y) => [A[0] + U[0] * s - U[1] * d, y, A[1] + U[1] * s + U[0] * d];
const road = along(site.structure.road),
  rail = along(site.structure.rail),
  outer = along(deck.outer),
  inner = along(deck.inner);
const [from, to] = extent,
  [t0, t1] = tower.stations;
const high = (s) => road(s) + truss.low + truss.depth,
  bottom = (s) => road(s) + truss.low;
const between = (a, b, more = []) =>
  [...new Set([a, b, ...more.filter((s) => s > a + 0.5 && s < b - 0.5)])].sort((p, q) => p - q);
const knots = [site.structure.road, site.structure.rail, deck.outer, deck.inner].flatMap((rows) =>
  rows.map(([s]) => s),
);
const plain = [site.structure.road, deck.outer, deck.inner].flatMap((rows) => rows.map(([s]) => s));
const breaks = (a, b, detail) => between(a, b, [deck.far, deck.far, plain, knots][detail]);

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
    f = typeof foot === 'function' ? foot : () => foot;
  loft(
    out,
    slot,
    [
      [at(s0 - g, d1 + g, f(s0)), at(s1 + g, d1 + g, f(s1)), at(s1 + g, d0 - g, f(s1)), at(s0 - g, d0 - g, f(s0))],
      [at(s0, d1, top(s0)), at(s1, d1, top(s1)), at(s1, d0, top(s1)), at(s0, d0, top(s0))],
    ],
    color,
  );
}
/** Bar between two points; without end caps where its ends lie inside other members. */
function bar(out, a, b, width, depth, color, slot = 'steel', cap = false) {
  const dir = normalize(b.map((v, i) => v - a[i]));
  const u = normalize(cross(dir, Math.abs(dir[1]) < 0.95 ? [0, 1, 0] : [U[1], 0, -U[0]])),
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
/** Thin two-sided ribbon in the plane with the given normal: lattice bars of the far levels. */
function ribbon(out, a, b, width, color, normal, gap = 0.05) {
  const u = normalize(cross(normalize(b.map((v, i) => v - a[i])), normal)).map((v) => (v * width) / 2);
  for (const f of [-1, 1]) {
    const q = [
      [a, -1],
      [b, -1],
      [b, 1],
      [a, 1],
    ].map(([p, k]) => p.map((v, i) => v + k * u[i] + f * gap * normal[i]));
    quad4(out, 'steel', ...(f < 0 ? q : q.reverse()), color);
  }
}
const lateral = [-U[1], 0, U[0]],
  forward = [U[0], 0, U[1]];
function tube(out, points, radius, sides, color) {
  const rings = points.map((p, i) => {
    const dir = normalize(
      points[Math.min(i + 1, points.length - 1)].map((v, k) => v - points[Math.max(i - 1, 0)][k]),
    );
    const u = normalize(cross(dir, Math.abs(dir[1]) < 0.95 ? [0, 1, 0] : [U[1], 0, -U[0]])),
      v = cross(dir, u);
    return Array.from({ length: sides }, (_, j) => {
      const q = (2 * Math.PI * (j + 0.5)) / sides;
      return p.map((n, k) => n + radius * (u[k] * Math.cos(q) + v[k] * Math.sin(q)));
    });
  });
  loft(out, 'steel', rings, color, { cap: false });
}
/** Slab whose edges and height follow the deck; edges are offsets or functions of the station. */
function strip(out, list, left, right, y, thick, inks, slots) {
  const [l, r] = [left, right].map((v) => (typeof v === 'function' ? v : () => v));
  const rings = list.map((s) => [
    at(s, l(s), y(s)),
    at(s, r(s), y(s)),
    at(s, r(s), y(s) - thick),
    at(s, l(s), y(s) - thick),
  ]);
  for (let i = 1; i < rings.length; i++) {
    const [P, Q] = [rings[i - 1], rings[i]];
    quad4(out, slots[0], P[0], P[1], Q[1], Q[0], inks[0]);
    if (!thick) continue;
    quad4(out, slots[1], P[2], P[3], Q[3], Q[2], inks[2]);
    quad4(out, slots[1], P[1], P[2], Q[2], Q[1], inks[1]);
    quad4(out, slots[1], P[3], P[0], Q[0], Q[3], inks[1]);
  }
  if (!thick) return;
  const [P, Q] = [rings[0], rings.at(-1)];
  quad4(out, slots[1], P[3], P[2], P[1], P[0], inks[1]);
  quad4(out, slots[1], Q[0], Q[1], Q[2], Q[3], inks[1]);
}

/** Roads, tracks and their edges over the whole length. */
function decks(out, detail) {
  const [w0, w1] = deck.truss,
    [g0, g1] = deck.gap;
  const slots = ['paving', 'steel'],
    grey = ['paving', 'concrete'];
  if (!detail) {
    for (const [a, b] of [
      [from, w0],
      [w1, to],
    ])
      strip(out, breaks(a, b, 0), (s) => -outer(s), outer, (s) => road(s) + 0.4, 2.4, [asphalt, concrete, soffit], grey);
    strip(out, breaks(w0, w1, 0), -outer(500), outer(500), road, 1.9, [asphalt, steel, soffit], slots);
    return;
  }
  for (const side of [-1, 1]) {
    const edge = (f) => (s) => side * (typeof f === 'function' ? f(s) : f);
    const slab = (a, b, near, far, thick, inks, use) => {
      const pair = side > 0 ? [edge(near), edge(far)] : [edge(far), edge(near)];
      strip(out, breaks(a, b, detail), ...pair, road, thick, inks, use);
    };
    slab(from, w0, inner, outer, 1.7, [asphalt, concrete, soffit], grey);
    slab(w1, to, inner, outer, 1.7, [asphalt, concrete, soffit], grey);
    slab(w0, w1, g1, outer, 0.5, [asphalt, light, soffit], slots);
    slab(w0, w1, deck.center + 0.05, g0, 0.5, [asphalt, shade, soffit], slots);
    // Barriers at both edges of the roads.
    const wall = (a, b, f, tall, color, slot) =>
      loft(
        out,
        slot,
        breaks(a, b, detail).map((s) => {
          const [d, y] = [edge(f)(s), road(s) - 0.1];
          return [at(s, d - 0.15, y + tall), at(s, d + 0.15, y + tall), at(s, d + 0.15, y), at(s, d - 0.15, y)];
        }),
        color,
      );
    wall(from, w0, (s) => outer(s) - 0.2, 1.2, concrete, 'concrete');
    wall(w1, to, (s) => outer(s) - 0.2, 1.2, concrete, 'concrete');
    wall(w0, w1, outer(500) - 0.05, 1.3, light, 'steel');
    if (detail < 2) continue;
    wall(from, w0, (s) => inner(s) + 0.2, 1.1, concrete, 'concrete');
    wall(w1, to, (s) => inner(s) + 0.2, 1.1, concrete, 'concrete');
  }
  const line = breaks(deck.bores[1], to, detail),
    c = deck.track;
  strip(out, breaks(w0, w1, detail), -deck.center, deck.center, rail, 0.6, [ties, shade, soffit], slots);
  for (const [a, b] of [
    [deck.bores[1], w0 - 0.05],
    [w1 + 0.05, to],
  ])
    strip(out, breaks(a, b, detail), -c, c, rail, 1.4, [ties, shade, soffit], slots);
  if (detail < 3) return;
  for (const r of deck.rails) strip(out, line, r - 0.06, r + 0.06, (s) => rail(s) + 0.06, 0, [shade], ['steel']);
  const count = 170;
  for (let i = 0; i < count; i++) {
    const s = mix(from + 6, to - 10, i / (count - 1)),
      wide = s < w0 || s > w1;
    for (const d of wide ? [mix(inner(s), outer(s), 0.5)] : [6.8, 14.5])
      for (const side of [-1, 1])
        quad4(
          out,
          'stripe',
          at(s, side * d - 0.08, road(s) + 0.04),
          at(s, side * d + 0.08, road(s) + 0.04),
          at(s + 4, side * d + 0.08, road(s + 4) + 0.04),
          at(s + 4, side * d - 0.08, road(s + 4) + 0.04),
          ink,
        );
  }
}

/** The two stiffening trusses with crossed web, floor beams below and bracing on top. */
function trusses(out, detail) {
  const { offset, from: a, to: b, panel } = truss,
    list = breaks(a, b, detail);
  for (const d of [-offset, offset]) {
    if (!detail) {
      const [n, f] = asc(d - 0.4, d + 0.4);
      strip(out, list, n, f, high, truss.depth, [light, blend, soffit], ['steel', 'steel']);
      continue;
    }
    for (let i = 1; i < list.length; i++) {
      const [p, q] = [list[i - 1], list[i]],
        end = detail > 1 && (i === 1 || i === list.length - 1);
      bar(out, at(p, d, high(p)), at(q, d, high(q)), 0.75, 0.9, light, 'steel', end);
      bar(out, at(p, d, bottom(p)), at(q, d, bottom(q)), 0.75, 0.9, steel, 'steel', end);
      // From far away the web closes to a darker band behind its main lines.
      if (detail === 1)
        bar(out, at(p, d, road(p) + 5.1), at(q, d, road(q) + 5.1), 0.24, truss.depth - 1, shade);
    }
    if (detail > 1) for (const s of [a, b]) bar(out, at(s, d, bottom(s)), at(s, d, high(s)), 0.8, 0.8, steel);
  }
  if (!detail) return;
  const count = Math.round((b - a) / (panel * [0, 5, 2, 1][detail])),
    pitch = (b - a) / count,
    reach = detail === 1 ? 0.5 : detail === 2 ? 0.75 : 1.5,
    w = [0, 0.6, 0.55, 0.42][detail];
  for (let i = 0; i <= count; i++) {
    const s = a + pitch * i;
    for (const d of [-offset, offset]) {
      for (const k of [-reach, reach]) {
        const e = s + k * pitch;
        if (e < a || e > b) continue;
        if (detail === 1) ribbon(out, at(s, d, high(s)), at(e, d, bottom(e)), w * 1.3, light, lateral, 0.18);
        else bar(out, at(s, d, high(s)), at(e, d, bottom(e)), w, k < 0 ? w : w * 0.86, steel);
      }
      // Ties that carry the floor beams.
      if (detail === 3 && i && i < count) bar(out, at(s, d, bottom(s)), at(s, d, high(s)), 0.2, 0.3, shade);
    }
    if (detail < 2) continue;
    if (detail > 2 || i % 4 === 0) bar(out, at(s, -offset, high(s)), at(s, offset, high(s)), 0.4, 0.5, light);
    if (detail === 3) {
      const y = road(s) - 0.52;
      solid(
        out,
        'steel',
        s,
        [
          [y - 1.25, 0.2, -12.6, 12.6],
          [y - 0.5, 0.2, -17.6, 17.6],
          [y, 0.2, -17.6, 17.6],
        ],
        shade,
      );
      if (i < count)
        for (const side of [-1, 1])
          bar(
            out,
            at(s, side * (i % 2 ? offset : 0), high(s)),
            at(s + pitch, side * (i % 2 ? 0 : offset), high(s + pitch)),
            0.24,
            0.3,
            steel,
          );
    } else bar(out, at(s, -17.6, road(s) - 1.1), at(s, 17.6, road(s) - 1.1), 0.5, 1.1, shade, 'steel', true);
  }
  // Heavier posts where the trusses rest on the piers.
  if (detail > 1)
    for (const [s] of piers)
      for (const d of [-offset, offset]) bar(out, at(s, d, bottom(s)), at(s, d, high(s)), 0.85, 0.85, steel);
}

/** Raised walks: one over the tracks in Manhattan, two over the inner roads, two beside the Brooklyn approach. */
function walks(out, detail) {
  for (const { width, points } of detail ? paths : paths.slice(0, 1)) {
    const pts = detail > 1 ? points : points.filter((_, i) => i % 3 === 0 || i === points.length - 1);
    const normal = pts.map((_, i) => {
      const [p, q] = [pts[Math.max(i - 1, 0)], pts[Math.min(i + 1, pts.length - 1)]],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    });
    const side = (i, k, y = 0) => at(pts[i][0] + normal[i][0] * k, pts[i][1] + normal[i][1] * k, pts[i][2] + y);
    const h = width / 2;
    if (detail)
      for (const k of [-h, h])
        for (const [y0, y1, wide] of detail < 3
          ? [[-0.5, 1.5, 0.12]]
          : [
              [-0.48, 0.57, 0.14],
              [1.15, 1.25, 0.08],
              [2.29, 2.41, 0.1],
            ])
          loft(
            out,
            'steel',
            pts.map((_, i) => [side(i, k - wide / 2, y1), side(i, k + wide / 2, y1), side(i, k + wide / 2, y0), side(i, k - wide / 2, y0)]),
            fence,
          );
    for (let i = 1; i < pts.length; i++) {
      const ring = (j) => [side(j, -h), side(j, h), side(j, h, -0.45), side(j, -h, -0.45)];
      const [P, Q] = [ring(i - 1), ring(i)];
      quad4(out, 'concrete', P[0], P[1], Q[1], Q[0], detail ? path : fence);
      quad4(out, 'steel', P[2], P[3], Q[3], Q[2], soffit);
      if (!detail) {
        quad4(out, 'steel', P[1], P[2], Q[2], Q[1], fence);
        quad4(out, 'steel', P[3], P[0], Q[0], Q[3], fence);
        continue;
      }
      if (detail < 3) continue;
      for (const k of [-h, h]) {
        const run = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
          n = Math.max(1, Math.round(run / 7.6));
        for (let j = 0; j < n; j++) {
          const [p, q] = [side(i - 1, k), side(i, k)],
            m = p.map((v, x) => mix(v, q[x], j / n)),
            e = p.map((v, x) => mix(v, q[x], (j + 0.5) / n));
          bar(out, m, [e[0], e[1] + 2.35, e[2]], 0.1, 0.1, fence);
          bar(out, [e[0], e[1] + 2.35, e[2]], p.map((v, x) => mix(v, q[x], (j + 1) / n)), 0.1, 0.1, fence);
        }
      }
    }
  }
}

const shape = (y) => {
  const { rows } = tower,
    i = Math.max(1, rows.findIndex(([v]) => v >= y)),
    j = rows.findIndex(([v]) => v >= y) < 0 ? rows.length - 1 : i,
    [p, q] = [rows[j - 1], rows[j]],
    t = (y - p[0]) / (q[0] - p[0]);
  return [1, 2, 3].map((k) => mix(p[k], q[k], t));
};

/** Lattice of one leg face between two of its columns: a cross and a cross bar in every panel. */
function lattice(out, levels, left, right, width, inks, normal) {
  for (let i = 1; i < levels.length; i++) {
    const [y0, y1] = [levels[i - 1], levels[i]];
    if (normal) {
      ribbon(out, left(y0), right(y1), width, inks[0], normal);
      ribbon(out, right(y0), left(y1), width, inks[0], normal);
      if (inks[1]) ribbon(out, left(y0), right(y0), width, inks[1], normal, 0.12);
      continue;
    }
    bar(out, left(y0), right(y1), width, width, inks[0]);
    bar(out, right(y0), left(y1), width, width * 0.85, inks[0]);
    if (inks[1]) bar(out, left(y0), right(y0), width, width * 1.25, inks[1]);
  }
}

/** Upright member lofted through rows of [height, station, offset, half length, half width]. */
function post(out, slot, rows, color, cap = true) {
  loft(
    out,
    slot,
    rows.map(([y, s, d, l, w]) => [at(s - l, d + w, y), at(s + l, d + w, y), at(s + l, d - w, y), at(s - l, d - w, y)]),
    color,
    { cap },
  );
}

/** The tower as it reads from kilometres away. */
function towerFar(out, s) {
  const { rows, cornice, girder, housing, strut } = tower,
    [low, top] = [rows[0], rows[6]];
  const at0 = (y) => [1, 2, 3].map((k) => mix(low[k], top[k], (y - low[0]) / (top[0] - low[0])));
  for (const side of [-1, 1]) {
    for (const e of [-1, 1])
      for (const k of [2, 3])
        post(out, 'steel', [low, top].map((row) => [row[0], s + e * row[1], side * row[k], 0.95, 0.95]), steel, false);
    for (const run of [[low[0], 34], [46, top[0]]]) {
      lattice(out, run, (y) => at(s - at0(y)[0], side * at0(y)[2], y), (y) => at(s + at0(y)[0], side * at0(y)[2], y), 1.6, [blend], lateral);
      lattice(out, run, (y) => at(s, side * at0(y)[1], y), (y) => at(s, side * at0(y)[2], y), 1.6, [blend], forward);
    }
    const [, i, o] = top;
    solid(out, 'steel', s, [[cornice[0][0], 4.2, ...asc(side * (i - 1), side * (o + 1))], [housing.top - 0.6, 3.4, ...asc(side * (i - 0.6), side * (o + 0.8))]], caps);
    const [, l, a, b] = tower.pier[0];
    solid(out, 'stone', s, [tower.pier[0][0], tower.pier.at(-1)[0]].map((y) => [y, l, ...asc(side * a, side * b)]), base);
  }
  bar(out, at(s, -9, (girder[0] + girder[1]) / 2), at(s, 9, (girder[0] + girder[1]) / 2), 3.4, girder[1] - girder[0], steel, 'steel', true);
  const p = (y, side) => at(s, side * at0(y)[1], y);
  lattice(out, [strut, girder[0]], (y) => p(y, -1), (y) => p(y, 1), 1.6, [steel], forward);
}

function towerAt(out, s, detail) {
  const { rows, column, levels, portal, crown, cornice, girder, strut, arch, housing } = tower;
  const thin = (v) =>
    detail === 3
      ? v
      : detail === 2
        ? v.filter((_, i) => i % 2 === 0 || i === v.length - 1)
        : detail
          ? steps(v[0], v.at(-1), v[0] < portal[0] ? 1 : 2)
          : [v[0], v.at(-1)];
  if (!detail) {
    towerFar(out, s);
    return;
  }
  const list = detail === 3 ? rows : detail === 2 ? [rows[0], rows[3], rows[5], rows[6]] : [rows[0], rows[3], rows[6]];
  for (const side of [-1, 1]) {
    const w = column * (detail ? 1 : 1.6);
    for (const e of [-1, 1])
      for (const k of [2, 3])
        post(
          out,
          'steel',
          list.map((row, i) => {
            const wide = w + (i === 0 && detail > 1 ? 0.4 : 0);
            return [row[0], s + e * row[1], side * row[k], wide, wide];
          }),
          steel,
          false,
        );
    const web = [0.9, 0.7, 0.55, 0.45][detail],
      inks = [detail > 2 ? light : steel, detail > 1 ? steel : undefined];
    // Faces along the bridge at the inner and the outer columns.
    for (const k of [1, 2])
      for (const run of [thin(levels.low), thin([levels.low.at(-1), ...levels.side])]) {
        const p = (e) => (y) => at(s + e * shape(y)[0], side * shape(y)[k], y);
        lattice(out, run, p(-1), p(1), web, k > 1 || detail > 2 ? inks : [inks[0]], detail < 3 ? lateral : undefined);
      }
    // Faces across the bridge, open where the outer road runs through the leg.
    for (const e of [-1, 1])
      for (const run of [thin(levels.faceLow), thin(levels.face)]) {
        const p = (k) => (y) => at(s + e * shape(y)[0], side * shape(y)[k], y);
        lattice(out, run, p(1), p(2), web, inks, detail < 3 ? forward : undefined);
      }
    if (detail > 1) {
      // Beams over and under the road, and the arched plates under the top.
      for (const e of [-1, 1]) {
        for (const y of [...portal, crown[0]]) {
          const [l, i, o] = shape(y);
          bar(out, at(s + e * l, side * i, y), at(s + e * l, side * o, y), 0.6, 0.9, steel);
        }
        const [l, i, o] = shape(crown[1]),
          n = detail === 3 ? 8 : 4,
          curve = steps(0, 1, n).map((v) => [Math.cos(Math.PI * v), Math.sin(Math.PI * v)]);
        for (let j = 1; j <= n; j++) {
          const gap = detail > 2 ? 0.08 : 0.01;
          // `out1`: does the listed order of corners face outwards here?
          const plate = (point, shift, out1) => {
            const [c0, h0] = curve[j - 1],
              [c1, h1] = curve[j],
              y = (h) => crown[0] + 0.6 + h * (crown[1] - crown[0] - 1.6);
            for (const f of [1, -1]) {
              const q = [
                [c1, y(h1)],
                [c0, y(h0)],
                [c0, crown[1]],
                [c1, crown[1]],
              ].map(([c, h]) => point(c, h).map((v, k) => v + f * gap * shift[k]));
              quad4(out, 'steel', ...((f > 0) === out1 ? q : q.reverse()), f > 0 || detail < 3 ? steel : shade);
            }
            if (detail < 3) return;
            const edge = [
              [c0, y(h0), 1],
              [c1, y(h1), 1],
              [c1, y(h1), -1],
              [c0, y(h0), -1],
            ].map(([c, h, f]) => point(c, h).map((v, k) => v + f * gap * shift[k]));
            quad4(out, 'steel', ...(out1 ? edge : edge.reverse()), steel);
          };
          plate(
            (c, y) => at(s + e * l, side * mix(i, o, (1 - c) / 2), y),
            forward.map((v) => v * e),
            side * e > 0,
          );
          if (e > 0)
            for (const [d, f] of [
              [i, -side],
              [o, side],
            ])
              plate(
                (c, y) => at(s + c * l, side * d, y),
                lateral.map((v) => v * f),
                f > 0,
              );
        }
      }
      // Refuge at road height outside the leg.
      const y = road(s) - 0.1,
        o = shape(y)[2];
      const [d0, d1] = asc(side * (o + 0.3), side * (o + 2.6));
      solid(out, 'steel', s, [[y - 0.35, 5, d0, d1], [y, 5, d0, d1]], light);
      bar(out, at(s - 5, side * (o + 2.5), y + 0.6), at(s + 5, side * (o + 2.5), y + 0.6), 0.1, 1, light, 'steel', true);
      for (const e of [-3.4, 3.4])
        bar(out, at(s + e, side * o, y - 4.6), at(s + e, side * (o + 2.3), y - 0.3), 0.35, 0.5, steel);
    }
    // Cornice and one curved housing over each cable.
    solid(
      out,
      'steel',
      s,
      (detail > 1 ? cornice : [cornice[0], cornice.at(-1)]).map(([y, l, g]) => {
        const [, i, o] = shape(crown[1]);
        return [y, l, ...asc(side * (i - g - 0.4), side * (o + g + 0.4))];
      }),
      caps,
    );
    for (const c of cable.tower) {
      const n = [2, 2, 4, 9][detail],
        d = side * c,
        half = housing.width * (detail ? 1 : 1.4);
      const curve = steps(-1, 1, n).map((v) => [s + v * housing.half, mix(housing.base + 0.5, housing.top, 1 - v * v)]);
      for (let i = 1; i <= n; i++) {
        const [[s0, y0], [s1, y1]] = [curve[i - 1], curve[i]];
        quad4(out, 'steel', at(s0, d - half, y0), at(s0, d + half, y0), at(s1, d + half, y1), at(s1, d - half, y1), caps);
        for (const f of [-1, 1]) {
          const q = [
            at(s0, d + f * half, housing.base - 0.1),
            at(s1, d + f * half, housing.base - 0.1),
            at(s1, d + f * half, y1),
            at(s0, d + f * half, y0),
          ];
          quad4(out, 'steel', ...(f > 0 ? q : q.reverse()), caps);
        }
      }
      for (const f of [-1, 1]) {
        const e = s + f * housing.half,
          q = [
            at(e, d - half, housing.base - 0.1),
            at(e, d + half, housing.base - 0.1),
            at(e, d + half, housing.base + 0.5),
            at(e, d - half, housing.base + 0.5),
          ];
        quad4(out, 'steel', ...(f < 0 ? q : q.reverse()), caps);
      }
    }
    // Stone pier under this leg.
    solid(
      out,
      'stone',
      s,
      (detail > 2 ? tower.pier : [0, 1, 4, 5].map((i) => tower.pier[i]))
        .filter((_, i) => detail > 1 || i % 3 === 0)
        .map(([y, l, a, b]) => [y, l, ...asc(side * a, side * b)]),
      base,
    );
  }
  // Between the legs: a plate girder on top, one great cross in each plane, a beam over the trusses.
  const reach = (y, k = 1) => shape(y)[k];
  {
    const y = (girder[0] + girder[1]) / 2;
    for (const e of detail > 1 ? [-1, 1] : [0])
      bar(out, at(s + e * 2.6, -reach(y), y), at(s + e * 2.6, reach(y), y), detail > 1 ? 0.5 : 4.6, girder[1] - girder[0], steel, 'steel', detail < 2);
  }
  for (const e of detail > 1 ? [-1, 1] : [0]) {
    const [y0, y1] = [strut + 0.6, girder[0] + 0.4],
      p = (y, side) => at(s + e * shape(y)[0] * 0.92, side * reach(y), y);
    const w = [1.3, 1.2, 1, 0.9][detail];
    bar(out, p(y0, -1), p(y1, 1), w, 0.7, detail > 1 ? steel : shade);
    bar(out, p(y0, 1), p(y1, -1), w, 0.6, detail > 1 ? steel : shade);
    if (detail) bar(out, p(strut, -1), p(strut, 1), 0.7, 1.4, steel);
  }
  if (detail < 2) return;
  // Under the deck an arched rib joins both legs, stiffened by a lattice above it.
  const n = detail === 3 ? 12 : 6,
    curve = steps(0, 1, n).map((v) => [-arch.radius * Math.cos(Math.PI * v), arch.center + arch.radius * Math.sin(Math.PI * v)]);
  for (const e of [-1, 1]) {
    const x = s + e * shape(arch.center)[0];
    for (let i = 1; i <= n; i++) bar(out, at(x, ...curve[i - 1]), at(x, ...curve[i]), 0.9, 0.7, light);
    const crownY = arch.center + arch.radius + 0.9;
    bar(out, at(x, -reach(crownY), crownY + 0.4), at(x, reach(crownY), crownY + 0.4), 0.6, 0.8, steel);
    if (detail > 2)
      for (const side of [-1, 1])
        for (const [d, y, d2] of [
          [9.4, 26.5, 5.4],
          [9.6, 30.2, 5.4],
          [9.6, 33.8, 8.2],
        ])
          bar(out, at(x, side * d, y), at(x, side * d2, arch.center + Math.sqrt(arch.radius ** 2 - d2 ** 2) + 0.2), 0.4, 0.4, steel);
  }
}

/** Steel piers of the side spans: two legs of four columns on stone footings. */
function pierAt(out, [s, ground], detail) {
  const { top, base: wide, footing } = pier,
    head = road(s) - 2.1,
    foot = ground + 1.6,
    at0 = (y) => (y - foot) / (head - foot);
  const size = (y) => [0, 1, 2].map((k) => mix(wide[k], top[k], at0(y)));
  for (const side of [-1, 1]) {
    if (!detail) {
      const d = (k) => side * mix(k[1], k[2], 0.5);
      bar(out, at(s, d(wide), ground - 2), at(s, d(top), head + 0.6), 3.4, 5.4, blend);
      continue;
    }
    for (const e of [-1, 1])
      for (const k of [1, 2])
        post(
          out,
          'steel',
          [detail > 1 ? foot : ground - 2, detail > 1 ? head : head + 0.8].map((y) => [y, s + e * size(y)[0], side * size(y)[k], detail > 1 ? 0.4 : 0.5, detail > 1 ? 0.4 : 0.5]),
          steel,
          false,
        );
    if (detail === 1) {
      const run = steps(foot, head, 2);
      lattice(out, run, (y) => at(s - size(y)[0], side * size(y)[2], y), (y) => at(s + size(y)[0], side * size(y)[2], y), 0.7, [steel], lateral);
      continue;
    }
    const levels = steps(foot + 0.3, head - 1, detail === 3 ? 5 : 3),
      w = 0.34,
      inks = detail > 2 ? [light, steel] : [steel];
    for (const k of [1, 2]) {
      const p = (e) => (y) => at(s + e * size(y)[0], side * size(y)[k], y);
      lattice(out, levels, p(-1), p(1), w, inks, detail < 3 ? lateral : undefined);
    }
    for (const e of [-1, 1]) {
      const p = (k) => (y) => at(s + e * size(y)[0], side * size(y)[k], y);
      lattice(out, levels, p(1), p(2), w, inks, detail < 3 ? forward : undefined);
    }
    solid(out, 'steel', s, [[head - 1.1, top[0] + 0.45, ...asc(side * (top[1] - 0.5), side * (top[2] + 0.5))], [head + 0.35, top[0] + 0.45, ...asc(side * (top[1] - 0.5), side * (top[2] + 0.5))]], steel);
    solid(
      out,
      'stone',
      s,
      [[ground - 3, footing[0], ...asc(side * footing[1], side * footing[2])], [foot, footing[0] - 0.2, ...asc(side * (footing[1] + 0.2), side * (footing[2] - 0.2))]],
      trimStone,
    );
  }
  if (detail < 2) return;
  for (const e of [-1, 1]) {
    bar(out, at(s + e * 1.2, -top[1], head - 0.4), at(s + e * 1.2, top[1], head - 0.4), 0.4, 1, steel);
    if (detail > 2)
      for (const side of [-1, 1])
        bar(out, at(s + e * 1.4, side * top[1], head - 8), at(s + e * 1.4, side * 3.4, head - 0.6), 0.35, 0.5, steel);
  }
}

function suspension(out, detail) {
  const [e0, e1] = cable.ends;
  for (const side of [-1, 1])
    for (const c of [0, 1]) {
      const [dt, dm, de] = [cable.tower[c], cable.mid[c], cable.end[c]];
      const main = (s) => {
        const t = (s - t0) / (t1 - t0),
          f = 4 * t * (1 - t);
        return [side * mix(dt, dm, f), cable.saddle - cable.sag * f];
      };
      const back = (a, b) => (s) => {
        const t = (s - a) / (b - a);
        return [side * mix(dt, de, t), mix(cable.saddle, road(b) - cable.drop[c], t) - 4 * cable.sideSag * t * (1 - t)];
      };
      const draw = (a, b, f, n) =>
        tube(
          out,
          steps(a, b, n).map((s) => at(s, ...f(s))),
          cable.radius * [2.1, 1.7, 1.2, 1][detail],
          [3, 3, 4, 8][detail],
          light,
        );
      draw(t0, t1, main, [4, 8, 13, 40][detail]);
      draw(e0, t0, back(t0, e0), [1, 2, 3, 8][detail]);
      draw(t1, e1, back(t1, e1), [1, 2, 3, 8][detail]);
      if (!detail) continue;
      const count = Math.round((t1 - t0) / (truss.panel * [0, 10, 2, 1][detail])),
        w = [0, 0.26, 0.17, 0.1][detail];
      for (let i = 1; i < count; i++) {
        const s = mix(t0, t1, i / count),
          [d, y] = main(s);
        if (Math.min(s - t0, t1 - s) < 8 || y < road(s) + 1.5) continue;
        const foot = at(s, side * cable.mid[c], road(s) - 0.3);
        if (detail === 1) ribbon(out, foot, at(s, d, y), w, light, lateral);
        else if (detail === 2) tube(out, [foot, at(s, d, y)], w * 0.62, 3, light);
        else bar(out, foot, at(s, d, y), w, w, light);
        if (detail === 3) {
          const [, h] = main(s + 0.4);
          bar(out, at(s - 0.4, d, 2 * y - h), at(s + 0.4, d, h), 0.66, 0.66, steel, 'steel', true);
        }
      }
    }
}

/** Rock-faced granite block with a wider rear part, coped walls and a pavilion on each rear corner. */
function anchorageAt(out, { front, step, end, dir, half, foot }, detail) {
  const span = (a, b) => asc(a, b),
    under = (s) => road(s) - 1.72,
    wall = (s) => road(s) + 1.25;
  const block = (a, b, h, g) => {
    const [s0, s1] = span(a, b);
    hull(out, 'stone', s0, s1, -h, h, foot, detail ? under : (s) => road(s) + 0.3, masonry, g);
    if (!detail) return;
    for (const side of [-1, 1]) {
      const [d0, d1] = asc(side * 18.2, side * h);
      hull(out, 'stone', s0, s1, d0, d1, (s) => under(s) - 0.02, wall, trimStone);
      if (detail < 2) continue;
      // Two projecting courses below the parapet.
      const [c0, c1] = asc(side * (h - 0.6), side * (h + 0.45));
      hull(out, 'stone', s0 - 0.35, s1 + 0.35, c0, c1, (s) => road(s) - 2.6, (s) => road(s) - 1.9, trimStone);
      const [p0, p1] = asc(side * 18.1, side * (h + 0.2));
      hull(out, 'stone', s0 - 0.2, s1 + 0.2, p0, p1, wall, (s) => wall(s) + 0.25, trimStone);
    }
  };
  block(front, step + dir * 0.02, half[0], 0.8);
  block(step, end, half[1], 0.9);
  const c = end - dir * 3.1;
  for (const side of [-1, 1]) {
    const h = half[1],
      [d0, d1] = asc(side * (h - 5.2), side * (h + 0.75)),
      y = wall(c);
    if (!detail) continue;
    // Corner buttress, then the pavilion with its low roof.
    const [b0, b1] = asc(side * (h - 1.2), side * (h + 0.75));
    if (detail > 1)
      solid(out, 'stone', c, [[foot, 4.1, b0 - (side < 0 ? 0.8 : 0), b1 + (side > 0 ? 0.8 : 0)], [road(c) - 2.4, 3.5, b0, b1]], masonry);
    solid(
      out,
      'stone',
      c,
      detail > 1
        ? [
            [road(c) - 2.4, 3.7, d0 - 0.15, d1 + 0.15],
            [y + 0.7, 3.7, d0 - 0.15, d1 + 0.15],
            [y + 0.75, 3, d0 + 0.5, d1 - 0.5],
            [y + 5.1, 2.8, d0 + 0.6, d1 - 0.6],
            [y + 5.2, 3.5, d0, d1],
            [y + 5.7, 3.6, d0 - 0.1, d1 + 0.1],
            [y + 7, 0.6, (d0 + d1) / 2 - 1.6, (d0 + d1) / 2 + 1.6],
          ]
        : [
            [road(c) - 2.4, 3.6, d0, d1],
            [y + 6.4, 3.2, d0, d1],
          ],
      trimStone,
    );
    if (detail > 2)
      // Blind openings between the corner piers of the pavilion.
      for (const f of [-1, 1]) {
        const e = c + f * 2.98,
          q = [
            [d0 + 1.6, y + 1.2],
            [d1 - 1.6, y + 1.2],
            [d1 - 1.6, y + 4.4],
            [d0 + 1.6, y + 4.4],
          ].map(([d, h2]) => at(e, d, h2));
        quad4(out, 'stone', ...(f < 0 ? q : q.reverse()), base);
      }
    if (detail < 2) continue;
    // Steel hood over the place where the outer cable enters the stone.
    const face = front - dir * 0.3,
      tip = front - dir * 6.5,
      [a, b] = asc(side * 17, side * 21.4);
    const ring = (s, lo) => [at(s, a, road(s) - 0.9), at(s, b, road(s) - 0.9), at(s, b, lo), at(s, a, lo)];
    const [P, Q] = [ring(face, road(face) - 7.4), ring(tip, road(tip) - 3.4)];
    loft(out, 'steel', dir > 0 ? [Q, P] : [P, Q], steel);
  }
}

/** Approach viaducts: concrete columns with wide heads under the roads, steel columns under the tracks. */
function bentsOf(out, detail) {
  bents.forEach(([s, ground], i) => {
    if (detail < 2 && i % [10, 5][detail]) return;
    const y = road(s) - 1.68,
      mid = mix(inner(s), outer(s), 0.55);
    for (const side of [-1, 1]) {
      const d = side * mid;
      if (detail === 2) {
        bar(out, at(s, d, ground - 1.5), at(s, d, y - 1), 1.7, 1.7, concrete, 'concrete');
        bar(out, at(s, d - 4.3, y - 0.75), at(s, d + 4.3, y - 0.75), 1.9, 1.5, concrete, 'concrete', true);
      } else if (detail > 1)
        solid(
          out,
          'concrete',
          s,
          [
            [ground - 1.5, 0.85, d - 0.85, d + 0.85],
            [Math.max(ground, y - 2.4), 0.8, d - 0.8, d + 0.8],
            [y - 1.2, 0.95, d - 4.3, d + 4.3],
            [y, 0.95, d - 4.3, d + 4.3],
          ],
          concrete,
        );
      else bar(out, at(s, d, ground - 1.5), at(s, d, y + 0.3), 2, 1.8, concrete, 'concrete');
      if (detail < 2 || s < deck.bores[1]) continue;
      bar(out, at(s, side * 3.2, ground - 1.5), at(s, side * 3.2, rail(s) - 1), 0.8, 0.8, steel);
    }
    if (detail < 2 || s < deck.bores[1]) return;
    if (detail > 2) bar(out, at(s, -4.3, rail(s) - 1.9), at(s, 4.3, rail(s) - 1.9), 0.6, 1.1, steel, 'steel', true);
    // Posts that carry the raised walk.
    const [walk] = paths;
    const h = along(walk.points.map(([a, , b]) => [a, b]))(s);
    if (s < walk.points.at(-1)[0] - 4)
      for (const side of detail > 2 ? [-1, 1] : []) bar(out, at(s, side * 2.7, rail(s) - 0.6), at(s, side * 2.7, h - 0.2), 0.35, 0.35, steel);
    for (const [n, start] of deck.ramps) {
      const row = paths[n].points.filter(([a]) => a >= 1080);
      if (s < row[0][0] || s > start) continue;
      const d = along(row.map(([a, b]) => [a, b]))(s),
        top = along(row.map(([a, , b]) => [a, b]))(s) - 0.4;
      bar(out, at(s, d, ground - 1.5), at(s, d, top), 0.7, 0.7, steel);
      if (detail > 2) bar(out, at(s, d - 1.7, top - 0.2), at(s, d + 1.7, top - 0.2), 0.4, 0.5, steel, 'steel', true);
    }
  });
}

/** Where the roads come down, they lie between stone walls; the walk rises over the closed track cut. */
function abutments(out, detail) {
  deck.walls.forEach(([a, b], i) => {
    if (!detail) {
      hull(out, 'stone', a, b, -outer(a) + 0.1, outer(a) - 0.1, deck.foot[i] - 1.5, (s) => road(s) - 1.9, masonry);
      return;
    }
    for (const side of [-1, 1])
      for (const [s0, s1] of [[a, b]]) {
        const list = breaks(s0, s1, detail);
        for (let k = 1; k < list.length; k++) {
          const [p, q] = [list[k - 1], list[k]],
            e = (s, f, m) => at(s, side * (f(s) - m), 0);
          const y = (s) => road(s) - 1.66;
          const ring = (s, f, m, h) => { const v = e(s, f, m); return [v[0], h, v[2]]; };
          const lower = [ring(p, outer, 0.1, deck.foot[i]), ring(q, outer, 0.1, deck.foot[i]), ring(q, inner, -0.1, deck.foot[i]), ring(p, inner, -0.1, deck.foot[i])],
            upper = [ring(p, outer, 0.1, y(p)), ring(q, outer, 0.1, y(q)), ring(q, inner, -0.1, y(q)), ring(p, inner, -0.1, y(p))];
          loft(out, 'stone', [lower, upper].map((v) => (side > 0 ? v : v.reverse())), masonry);
        }
      }
  });
  if (!detail) return;
  const [walk] = paths,
    h = along(walk.points.map(([a, , b]) => [a, b])),
    [a, b] = deck.bores,
    [p0, p1, ceiling] = deck.passage,
    list = detail > 1 ? between(a, b, [p0, p1, ...walk.points.map(([s]) => s)]) : [a, b];
  // A street passes through between `p0` and `p1`.
  for (let i = 1; i < list.length; i++) {
    const foot = list[i - 1] === p0 ? ceiling : deck.foot[0] - 1;
    hull(out, 'stone', list[i - 1], list[i], -3.3, 3.3, foot, (s) => h(s) - 0.47, masonry);
  }
  // The outer walks come down on solid ramps where the map ends the bridge.
  for (const [n, start, foot] of deck.ramps) {
    const { width, points } = paths[n],
      f = (k) => along(points.map((v) => [v[0], v[k]])),
      last = points.at(-1)[0],
      stops = between(start, last, detail > 1 ? points.map(([s]) => s) : []);
    for (let i = 1; i < stops.length; i++) {
      const [s0, s1] = [stops[i - 1], stops[i]],
        d = f(1)((s0 + s1) / 2),
        w = width / 2 - 0.12;
      hull(out, 'stone', s0, s1, d - w, d + w, foot, (s) => f(2)(s) - 0.44, masonry);
    }
  }
}

function build(out, detail) {
  decks(out, detail);
  trusses(out, detail);
  walks(out, detail);
  for (const s of tower.stations) towerAt(out, s, detail);
  for (const item of piers) pierAt(out, item, detail);
  suspension(out, detail);
  for (const item of anchorages) anchorageAt(out, item, detail);
  bentsOf(out, detail);
  abutments(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
