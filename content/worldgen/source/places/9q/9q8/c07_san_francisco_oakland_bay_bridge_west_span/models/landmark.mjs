/**
 * San Francisco–Oakland Bay Bridge, west span: two suspension bridges end to end that share the
 * center anchorage W4. Stations are metres along the mapped centre line from the San Francisco end,
 * offsets are metres to its right, heights are metres above the sea-level datum of the placement.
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

const { alignment, deck, cable, towers, anchorage, bents, shoreAnchorages } = site.structure;
const steel = rgb(site.paint),
  shade = rgb('6f716c'),
  asphalt = rgb('746d69'),
  soffit = rgb('55595a'),
  barrier = rgb('b4b0a4'),
  concrete = rgb('c4beb0'),
  footingInk = rgb('75726a'),
  laneInk = rgb('dedacf');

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
const road = along(deck.profile);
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
function bar(out, a, b, width, depth, color) {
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
  loft(out, 'steel', [ring(a), ring(b)], color, { cap: false });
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
  loft(out, 'steel', rings, steel, { cap: false });
}
/** Slab between two offsets with its top `drop` below the road. */
function slab(out, breaks, half, drop, thick, slot, inks) {
  for (let i = 1; i < breaks.length; i++) {
    const [A, B] = [breaks[i - 1], breaks[i]].map((s) => {
      const y = road(s) - drop;
      return [at(s, -half, y), at(s, half, y), at(s, half, y - thick), at(s, -half, y - thick)];
    });
    quad4(out, slot, A[0], A[1], B[1], B[0], inks[0]);
    quad4(out, 'steel', A[1], A[2], B[2], B[1], inks[1]);
    quad4(out, 'steel', A[2], A[3], B[3], B[2], inks[2]);
    quad4(out, 'steel', A[3], A[0], B[0], B[3], inks[1]);
  }
}

const blockEnds = [anchorage.station - anchorage.top[0] / 2, anchorage.station + anchorage.top[0] / 2];

/** Two decks between two stiffening trusses. */
function stiffenedDeck(out, detail) {
  const far = new Set(deck.far);
  const listed = [...line, ...deck.profile.map(([s]) => s)]
    .filter((s) => detail || far.has(s) || s === length)
    .sort((a, b) => a - b);
  const breaks = listed.filter((s, i) => s <= length && (!i || s - listed[i - 1] > 0.5));
  const { half, trussHalf, depth } = deck;
  if (!detail) {
    slab(out, breaks, trussHalf + 0.4, 0, depth, 'paving', [asphalt, shade, soffit]);
    return;
  }
  slab(out, breaks, half, 0, 0.7, 'paving', [asphalt, steel, soffit]);
  slab(out, breaks, half, depth - 1.1, 0.7, 'paving', [asphalt, steel, soffit]);
  for (const side of [-1, 1])
    for (let i = 1; i < breaks.length; i++) {
      const [a, b] = [breaks[i - 1], breaks[i]];
      for (const drop of [0.35, depth - 0.4])
        beam(
          out,
          'steel',
          at(a, side * trussHalf, road(a) - drop),
          at(b, side * trussHalf, road(b) - drop),
          0.8,
          0.8,
          steel,
        );
      if (detail === 1) {
        const face = [
          at(a, side * trussHalf, road(a) - depth + 0.4),
          at(b, side * trussHalf, road(b) - depth + 0.4),
          at(b, side * trussHalf, road(b) - 0.4),
          at(a, side * trussHalf, road(a) - 0.4),
        ];
        if (side < 0) face.reverse();
        quad4(out, 'steel', ...face, shade);
      } else
        beam(
          out,
          'steel',
          at(a, side * (half - 0.55), road(a) + 0.42),
          at(b, side * (half - 0.55), road(b) + 0.42),
          0.3,
          0.95,
          barrier,
        );
    }
  if (detail === 1) return;
  const panels = Math.round(length / deck.panel);
  for (let i = 0; i < panels; i++) {
    const a = (length * i) / panels,
      b = (length * (i + 1)) / panels;
    if (a > blockEnds[0] && b < blockEnds[1]) continue;
    const [lo, hi] = i % 2 ? [a, b] : [b, a];
    for (const side of [-1, 1]) {
      const p = side * trussHalf;
      bar(out, at(lo, p, road(lo) - depth + 0.5), at(hi, p, road(hi) - 0.45), 0.5, 0.55, steel);
      if (detail === 3 && i)
        bar(out, at(a, p, road(a) - depth + 0.5), at(a, p, road(a) - 0.45), 0.34, 0.34, steel);
    }
  }
  for (let s = deck.lamps; s < length - 20; s += deck.lamps)
    for (const side of [-1, 1]) {
      const d = side * (half - 0.4);
      if (s > blockEnds[0] - 4 && s < blockEnds[1] + 4) continue;
      bar(out, at(s, d, road(s) + 0.8), at(s, d, road(s) + 9.4), 0.24, 0.24, steel);
      if (detail === 3)
        bar(out, at(s, d, road(s) + 9.3), at(s, d - side * 2.4, road(s) + 9.3), 0.24, 0.16, steel);
    }
  const dashes = detail === 3 ? 210 : 100;
  for (let i = 0; i < dashes; i++) {
    const a = (length * (i + 0.2)) / dashes,
      b = a + 4.6;
    for (const d of deck.laneLines)
      quad4(
        out,
        'stripe',
        at(a, d - 0.08, road(a) + 0.04),
        at(a, d + 0.08, road(a) + 0.04),
        at(b, d + 0.08, road(b) + 0.04),
        at(b, d - 0.08, road(b) + 0.04),
        laneInk,
      );
  }
}

/** Two battered steel legs on one pier, braced across the bridge in crossed panels. */
function tower(out, { station, top }, detail) {
  const { pier, pedestal, legs, panels, struts } = towers;
  solid(
    out,
    'concrete',
    station,
    pier.map(([y, l, w]) => [y, l, w, 0]),
    footingInk,
  );
  const row = along(legs.map(([y, , , d]) => [y, d]));
  for (const side of [-1, 1]) {
    if (detail)
      solid(
        out,
        'concrete',
        station,
        pedestal.map(([y, l, w]) => [y, l, w, side * legs[0][3]]),
        concrete,
      );
    solid(
      out,
      'steel',
      station,
      legs
        .filter((_, i) => detail || i === 0 || i === legs.length - 1)
        .map(([y, l, w, d]) => [y, l, w, side * d]),
      steel,
    );
    if (detail)
      solid(
        out,
        'steel',
        station,
        [
          [top - 2.6, legs.at(-1)[1] + 1, legs.at(-1)[2] + 1, side * legs.at(-1)[3]],
          [top, legs.at(-1)[1] - 1.4, legs.at(-1)[2] - 0.6, side * legs.at(-1)[3]],
        ],
        steel,
      );
  }
  for (const [lo, hi] of panels) {
    for (const s of [-1, 1]) {
      const a = at(station + s * 0.5, -s * row(lo), lo),
        b = at(station + s * 0.5, s * row(hi), hi);
      if (detail) beam(out, 'steel', a, b, 1.1, 2, steel);
      else {
        // Far away each diagonal is a flat strip seen from both sides.
        const [c, d] = [a, b].map(([x, y, z]) => [x, y + 2.4, z]);
        quad4(out, 'steel', a, b, d, c, steel);
        quad4(out, 'steel', b, a, c, d, steel);
      }
    }
  }
  if (detail)
    for (const [y, height] of struts)
      beam(out, 'steel', at(station, -row(y), y), at(station, row(y), y), 2.8, height, steel);
}

function suspension(out, detail) {
  const { half, radius, saddle, spans, hanger } = cable;
  for (const { from, to, sag } of spans) {
    const [a, b] = [from, to].map(({ station, height, above = 0 }) => [
      station,
      height ?? (above === 'saddle' ? saddle : road(station) + above),
    ]);
    const span = b[0] - a[0];
    const h = (s) => {
      const t = (s - a[0]) / span;
      return a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t);
    };
    const n = Math.max(2, Math.round(span / [92, 60, 32, 18][detail]));
    for (const side of [-1, 1]) {
      const wide = (s) =>
        side *
        ((from.half ?? half) + (((to.half ?? half) - (from.half ?? half)) * (s - a[0])) / span);
      tube(
        out,
        steps(a[0], b[0], n).map((s) => at(s, wide(s), h(s))),
        radius * [1.5, 1.25, 1, 1][detail],
        [3, 4, 4, 6][detail],
      );
      if (!detail || !sag) continue;
      const gap = hanger * [0, 4, 1, 1][detail],
        first = Math.ceil(a[0] / gap),
        last = Math.floor(b[0] / gap);
      for (let k = first; k <= last; k++) {
        const s = k * gap;
        if (h(s) < road(s) + 1.2 || Math.min(s - a[0], b[0] - s) < 5) continue;
        const w = [0, 0.3, 0.2, 0.17][detail];
        bar(out, at(s, wide(s), road(s) - 0.2), at(s, wide(s), h(s)), w, w, steel);
      }
    }
  }
}

function masonry(out, detail) {
  const { station, base, body, top, wall } = anchorage;
  solid(out, 'concrete', station, base, footingInk);
  solid(out, 'concrete', station, body, concrete);
  for (const side of [-1, 1]) {
    const [l, low, high] = top,
      [inner, outer] = wall,
      d = (side * (inner + outer)) / 2;
    solid(
      out,
      'concrete',
      station,
      [
        [low, l, outer - inner, d],
        [high, l - 1.6, outer - inner, d],
      ],
      concrete,
    );
    if (detail >= 2)
      for (const s of [-1, 1])
        solid(
          out,
          'concrete',
          station + s * l * 0.3,
          [
            [high - 0.4, 7, outer - inner - 1.6, d],
            [high + 1.4, 7, outer - inner - 1.6, d],
          ],
          concrete,
        );
  }
  for (const { station: s, foot, width, depth } of bents) {
    const head = road(s) - deck.depth - 0.1;
    if (!detail) {
      solid(
        out,
        'concrete',
        s,
        [
          [foot, depth, 19, 0],
          [head, depth, 19, 0],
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
          [foot, depth, width, side * 8.6],
          [head - 2.2, depth, width, side * 8.6],
        ],
        concrete,
      );
    solid(
      out,
      'concrete',
      s,
      [
        [head - 2.4, depth + 0.5, 23.5, 0],
        [head, depth + 0.5, 23.5, 0],
      ],
      concrete,
    );
  }
  for (const { from, to, foot, half, cheek } of shoreAnchorages) {
    const s = (from + to) / 2,
      head = Math.min(road(from), road(to)) - deck.depth - 0.1;
    solid(
      out,
      'concrete',
      s,
      [
        [foot, to - from, half * 2, 0],
        [head, to - from, half * 2, 0],
      ],
      concrete,
    );
    // Cheeks beside the decks take the cables.
    for (const side of [-1, 1])
      solid(
        out,
        'concrete',
        s,
        [
          [head - 0.5, to - from - 0.4, half - cheek - 0.2, (side * (half + cheek - 0.2)) / 2],
          [
            Math.min(road(from), road(to)) + 1.3,
            to - from - 0.4,
            half - cheek - 0.2,
            (side * (half + cheek - 0.2)) / 2,
          ],
        ],
        concrete,
      );
  }
}

function build(out, detail) {
  stiffenedDeck(out, detail);
  for (const t of towers.places) tower(out, t, detail);
  suspension(out, detail);
  masonry(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
