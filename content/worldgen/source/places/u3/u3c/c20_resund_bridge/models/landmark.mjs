/**
 * Øresund Bridge: approach spans on 53 mapped piers, the cable-stayed high bridge between two pairs of free pylons and
 * the low viaduct on Peberholm. Motorway on the upper deck, railway in the truss below it. Alignment, pier stations
 * and road profile come from site-controls.json; t = 0 is the end at Lernacken.
 */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.34 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  paving: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  stripe: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.83 },
};

const C = {
  asphalt: rgb('6d6a68'),
  line: rgb('dedacf'),
  concrete: rgb('a9a8a2'),
  pier: rgb('b5b3ab'),
  pylon: rgb('b3b2aa'),
  steel: rgb('3f4547'),
  web: rgb('5b6163'),
  rail: rgb('9a9d9b'),
  stay: rgb('4a4f51'),
  mouth: rgb('232627'),
};

const [route] = site.decks;
const { path, section, pylons, high, viaduct } = route;
const stations = [0];
for (let i = 1; i < path.length; i++)
  stations.push(
    stations[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
  );
const total = stations.at(-1);
const breaks = [...new Set([...stations, ...route.grade.map(([t]) => t * total)])].sort(
  (a, b) => a - b,
);

/** Height of the road at a station. */
function road(s) {
  const t = s / total;
  const i = Math.max(
    1,
    route.grade.findIndex(([v]) => v >= t),
  );
  const [a, b] = route.grade[i - 1],
    [c, d] = route.grade[i];
  return b + ((d - b) * (t - a)) / (c - a);
}

/** Model point at station s, d metres to the right of the axis (north side), at height y. */
function at(s, d, y) {
  const i = Math.max(
    1,
    stations.findIndex((v) => v >= s - 1e-6),
  );
  const [ax, az] = path[i - 1],
    [bx, bz] = path[i];
  const n = stations[i] - stations[i - 1],
    t = (s - stations[i - 1]) / n;
  return [
    ax + (bx - ax) * t - ((bz - az) * d) / n,
    y,
    az + (bz - az) * t + ((bx - ax) * d) / n,
  ];
}

/** Stations of a sweep from a to b: the bends and grade points, thinned for the far levels. */
function cuts(a, b, every = 1) {
  const inside = breaks.filter((s) => s > a + 2 && s < b - 2);
  return [a, ...inside.filter((_, i) => i % every === 0), b];
}

/** Sweeps a closed ring of [d, height below the road] along the deck, with end faces. */
function sweep(out, line, ring, paint) {
  const rows = line.map((s) => ring.map(([d, h]) => at(s, d, road(s) + h)));
  for (let k = 1; k < rows.length; k++)
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length,
        [slot, color] = paint(i);
      quad4(out, slot, rows[k - 1][i], rows[k - 1][j], rows[k][j], rows[k][i], color);
    }
  return rows;
}

/** Box along the deck between two heights below the road. */
function bar(out, line, slot, [d0, d1], [low, high_], color, top) {
  const rows = sweep(
    out,
    line,
    [
      [d0, high_],
      [d1, high_],
      [d1, low],
      [d0, low],
    ],
    (i) => (i === 0 && top ? top : [slot, color]),
  );
  const [first, last] = [rows[0], rows.at(-1)];
  quad4(out, slot, first[0], first[3], first[2], first[1], color);
  quad4(out, slot, last[0], last[1], last[2], last[3], color);
}

const half = section.width / 2;

function deck(out, detail) {
  const every = [4, 1, 1, 1][detail],
    end = viaduct.from;
  const line = cuts(0, end, every),
    below = cuts(1.5, end, every),
    low = cuts(end, total, every);
  const top = ['paving', C.asphalt];
  bar(out, line, 'concrete', [-half, half], [-section.slab, 0], C.concrete, top);
  bar(out, low, 'concrete', [-half, half], [-viaduct.slab, 0], C.concrete, top);
  if (detail)
    bar(
      out,
      below,
      'concrete',
      [-section.trough / 2, section.trough / 2],
      [-section.depth, -section.rail],
      C.concrete,
    );
  if (detail < 2)
    bar(
      out,
      below,
      'steel',
      [-section.truss, section.truss],
      [-(detail ? section.rail : section.depth), -section.slab],
      C.web,
    );
  else truss(out, detail, end);
  if (detail < 2) return;
  const all = cuts(0, total);
  for (const d of [-half + 0.2, half - 0.2])
    bar(out, all, 'steel', [d - 0.16, d + 0.16], detail > 2 ? [0.62, 1.15] : [0, 1.15], C.rail);
  bar(out, all, 'concrete', [-0.3, 0.3], [0, 0.85], C.concrete);
  if (detail > 2)
    for (let s = 12; s < total; s += 24)
      for (const d of [-half + 0.2, half - 0.2])
        beam(out, 'steel', at(s, d, road(s) - 0.05), at(s, d, road(s) + 0.7), 0.2, 0.2, C.rail);
  // Lane lines: edge lines throughout, dashes between the two lanes of each side.
  const paint = (a, b, d) =>
    quad4(
      out,
      'stripe',
      at(a, d - 0.13, road(a) + 0.03),
      at(a, d + 0.13, road(a) + 0.03),
      at(b, d + 0.13, road(b) + 0.03),
      at(b, d - 0.13, road(b) + 0.03),
      C.line,
    );
  for (const side of [-1, 1]) {
    for (const d of section.lines.edges)
      for (let i = 1; i < all.length; i++) paint(all[i - 1], all[i], side * d);
    if (detail > 2)
      for (let s = 9; s + 18 < total; s += 36) {
        const cut = breaks.find((v) => v > s + 0.5 && v < s + 17.5);
        for (const [a, b] of cut
          ? [
              [s, cut],
              [cut, s + 18],
            ]
          : [[s, s + 18]])
          paint(a, b, side * section.lines.middle);
      }
  }
}

/** Warren truss on both sides of the railway, one diagonal pair for each bay of the deck. */
function truss(out, detail, end) {
  const bays = Math.round(end / section.bay),
    step = end / bays;
  const line = cuts(1.5, end);
  for (const side of [-1, 1]) {
    const d = side * section.truss,
      box = [d - 0.55, d + 0.55];
    bar(out, line, 'steel', box, [-section.slab - 1.1, -section.slab + 0.04], C.steel);
    if (detail > 2) bar(out, line, 'steel', box, [-section.rail - 0.04, -section.rail + 0.9], C.steel);
    for (let k = 0; k < bays; k++) {
      const knots = [Math.max(1.5, k * step), (k + 0.5) * step, (k + 1) * step];
      const high_ = (s) => road(s) - section.slab - 0.5,
        low = (s) => road(s) - section.rail + 0.2;
      for (const [a, b, ya, yb] of [
        [knots[0], knots[1], low(knots[0]), high_(knots[1])],
        [knots[1], knots[2], high_(knots[1]), low(knots[2])],
      ]) {
        if (detail > 2) {
          beam(out, 'steel', at(a, d, ya), at(b, d, yb), 0.8, 0.8, C.steel);
          continue;
        }
        // Two faces are enough where the diagonals are seen from far away.
        for (const e of [-0.4, 0.4]) {
          const q = [
            at(a - 0.55, d + e, ya),
            at(a + 0.55, d + e, ya),
            at(b + 0.55, d + e, yb),
            at(b - 0.55, d + e, yb),
          ];
          if (e > 0 === yb > ya) q.reverse();
          quad4(out, 'steel', ...q, C.steel);
        }
      }
    }
  }
}

/** Closed column with rings of [along, across], counterclockwise in that frame, at the given heights. */
function column(out, s, levels, color, cap = true) {
  loft(
    out,
    'concrete',
    levels.map(([y, ring]) => [...ring].reverse().map(([a, d]) => at(s + a, d, y))),
    color,
    { cap },
  );
}

function piers(out, detail) {
  const { across, along, floor } = route.piers;
  const a = along / 2,
    d = across / 2;
  const ring = detail
    ? [
        [a, -d + a],
        [a, d - a],
        [0, d],
        [-a, d - a],
        [-a, -d + a],
        [0, -d],
      ]
    : [
        [a, -d],
        [a, d],
        [-a, d],
        [-a, -d],
      ];
  for (const s of route.piers.stations) {
    const seat = road(s) - section.depth + 0.05,
      top = seat - (detail > 1 ? 2.4 : 0);
    if (detail > 1) bearings(out, s, a - 0.2, [4.4, d - a * 0.6], [top - 0.1, seat]);
    column(
      out,
      s,
      [
        [floor, ring],
        [top, ring],
      ],
      C.pier,
      detail > 2,
    );
  }
}

/** The two raised heads that carry the trusses, with the open notch between them. */
function bearings(out, s, a, [inner, outer], heights) {
  for (const side of [-1, 1]) {
    const [d0, d1] = side > 0 ? [inner, outer] : [-outer, -inner];
    column(
      out,
      s,
      heights.map((y) => [
        y,
        [
          [a, d0],
          [a, d1],
          [-a, d1],
          [-a, d0],
        ],
      ]),
      C.pier,
    );
  }
}

/** Two free legs beside the deck: outer side upright, inner side leaning out, one cross beam under the deck. */
function pylon(out, detail, s) {
  const { base, head, along, height, tie, floor } = pylons;
  const leg = (side, [inner, outer], a) => {
    const nose = inner + (outer - inner) * 0.6;
    const ring = [
      [a, inner],
      [a, nose],
      [0, outer],
      [-a, nose],
      [-a, inner],
    ].map(([u, d]) => [u, side * d]);
    return side > 0 ? ring : ring.reverse();
  };
  for (const side of [-1, 1])
    column(
      out,
      s,
      [
        [floor, leg(side, base, along[0] / 2)],
        [height, leg(side, head, along[1] / 2)],
      ],
      C.pylon,
    );
  const w = tie.along / 2,
    e = base[0] + 1;
  column(
    out,
    s,
    tie.heights.map((y) => [
      y,
      [
        [w, -e],
        [w, e],
        [-w, e],
        [-w, -e],
      ],
    ]),
    C.pylon,
  );
  if (!detail) return;
  if (detail > 1)
    bearings(out, s, 1.6, [4.4, 8.2], [tie.heights[1] - 0.1, road(s) - section.depth + 0.05]);
  const { first, step, pairs, rise, plane } = high.stays;
  for (let k = 0; k < pairs; k++) {
    const x = first + k * step;
    for (const way of [-1, 1])
      for (const side of [-1, 1]) {
        const foot = s + way * x,
          y = road(foot);
        const anchor = road(s) + x * rise;
        const width = detail > 1 ? high.stays.width : high.stays.width * 1.6;
        beam(
          out,
          'steel',
          at(foot, side * plane, y - 0.4),
          at(s + way * along[1] * 0.3, side * (plane + 1.8), anchor),
          width,
          width,
          C.stay,
        );
        if (detail < 2) continue;
        // Outrigger: a bracket from the foot of the truss to the anchorage of the stay.
        beam(
          out,
          'steel',
          at(foot, side * (section.truss - 0.3), y - section.rail + 0.6),
          at(foot, side * plane, y - 0.9),
          0.9,
          0.9,
          C.steel,
        );
        if (detail < 3) continue;
        beam(
          out,
          'steel',
          at(foot, side * (half - 0.4), y - 0.75),
          at(foot, side * (plane + 0.4), y - 0.75),
          0.9,
          0.8,
          C.steel,
        );
      }
  }
}

/** Low motorway viaduct on Peberholm: frames that leave the two mapped tracks free. */
function frames(out, detail) {
  if (!detail) return;
  const { supports, floor, slab } = viaduct;
  for (const [s, d0, d1] of supports) {
    const top = road(s) - slab + 0.05;
    for (const d of [d0, d1])
      column(
        out,
        s,
        [floor, top - 0.6].map((y) => [
          y,
          [
            [0.7, d - 0.7],
            [0.7, d + 0.7],
            [-0.7, d + 0.7],
            [-0.7, d - 0.7],
          ],
        ]),
        C.pier,
        detail > 2,
      );
    column(
      out,
      s,
      [top - 1.3, top].map((y) => [
        y,
        [
          [0.85, d0 - 0.9],
          [0.85, d1 + 0.9],
          [-0.85, d1 + 0.9],
          [-0.85, d0 - 0.9],
        ],
      ]),
      C.pier,
    );
  }
}

/** Concrete ends: both landings, the seat of the truss on Peberholm and the tunnel mouth of the railway at Lernacken. */
function abutments(out, detail) {
  if (!detail) return;
  for (const { from, to, across, floor, below } of route.abutments) {
    const a = (to - from) / 2,
      s = (from + to) / 2,
      d = across / 2;
    const ring = (y) => [
      [a, -d],
      [a, d],
      [-a, d],
      [-a, -d],
    ].map(([u, v]) => [u, v, y(s + u)]);
    // The top follows the slope of the road.
    const [low, top] = [ring(() => floor), ring((v) => road(v) - below)].map((q) =>
      q.reverse().map(([u, v, y]) => at(s + u, v, y)),
    );
    loft(out, 'concrete', [low, top], C.concrete);
  }
  const s = route.abutments[0].to + 0.04,
    w = section.trough / 2 - 1.2;
  quad4(
    out,
    'steel',
    at(s, -w, road(s) - section.rail),
    at(s, -w, road(s) - section.slab - 1.2),
    at(s, w, road(s) - section.slab - 1.2),
    at(s, w, road(s) - section.rail),
    C.mouth,
  );
}

function build(sink, detail) {
  const out = withFootprintCaps(sink);
  deck(out, detail);
  abutments(out, detail);
  piers(out, detail);
  for (const s of pylons.stations) pylon(out, detail, s);
  frames(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
