/**
 * Sydney Harbour Bridge: a two-hinged steel arch with its own stations for the arch ends and the
 * pylons. Plan, spans and heights come from ../site-controls.json ("bridge structure"); s is the
 * distance along the bridge axis from mid-span, south negative, and d the distance east of it.
 */
import {
  beam,
  beamPath,
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  fan,
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { surfaces } from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const B = site.structure;
const steel = rgb(site.paint),
  steelDark = rgb('474c50'),
  asphalt = rgb('5d5c5b'),
  ballast = rgb('776e64'),
  path = rgb('8d8a84'),
  line = rgb('d9d6cc'),
  granite = rgb('b7ab95'),
  graniteTop = rgb('bfae8f'),
  graniteBand = rgb('cdc4b2'),
  parapet = rgb('7a7266'),
  pier = rgb('a79c89'),
  shade = rgb('2c2c2b');

const hypot = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** The axis as short pieces: straight from the south end to the north pylons, then a smooth curve. */
function axisPoints() {
  const { south, southPylons, northPylons, northPiers, north } = B.axis;
  const bend = [northPylons, ...northPiers, north];
  const points = [south, southPylons, northPylons];
  for (let i = 0; i + 1 < bend.length; i++) {
    const p0 = bend[i - 1] ?? southPylons,
      p1 = bend[i],
      p2 = bend[i + 1],
      p3 = bend[i + 2] ?? p2.map((v, k) => 2 * v - p1[k]);
    // The straight before the bend is long: take its direction only, at the piece's own length.
    const near = i ? p0 : mix(p1, p0, hypot(p1, p2) / hypot(p0, p1));
    for (let j = 1; j <= 4; j++) {
      const t = j / 4;
      points.push(
        p1.map(
          (v, k) =>
            0.5 *
            (2 * v +
              (p2[k] - near[k]) * t +
              (2 * near[k] - 5 * v + 4 * p2[k] - p3[k]) * t * t +
              (3 * v - near[k] - 3 * p2[k] + p3[k]) * t * t * t),
        ),
      );
    }
  }
  return points;
}

const AXIS = axisPoints();
const RUN = [0];
for (let i = 1; i < AXIS.length; i++) RUN.push(RUN[i - 1] + hypot(AXIS[i - 1], AXIS[i]));
const PYLON_S = hypot(B.axis.southPylons, B.axis.northPylons) / 2;
const MID = RUN[1] + PYLON_S;
const START = -MID,
  END = RUN.at(-1) - MID;
const HALF = B.archSpan / 2;

/** Plan point s along the axis and d east of it. */
function at(s, d = 0) {
  const r = s + MID;
  let i = RUN.findIndex((v) => v >= r);
  if (i < 0) i = RUN.length - 1;
  i = Math.max(1, i);
  const a = AXIS[i - 1],
    b = AXIS[i],
    n = RUN[i] - RUN[i - 1],
    t = (r - RUN[i - 1]) / n;
  return [
    a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * d) / n,
    a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * d) / n,
  ];
}
const P = (s, d, y) => {
  const [x, z] = at(s, d);
  return [x, y, z];
};

/**
 * A straight member. Far levels draw it as an open tube, three-sided at the farthest: its ends lie
 * inside the members it joins.
 */
function member(out, detail, a, b, width, depth, color) {
  if (detail === 3) {
    beam(out, 'steel', a, b, width, depth, color);
    return;
  }
  const axis = normalize(b.map((v, i) => v - a[i])),
    across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0])),
    other = cross(axis, across);
  const corners = detail
    ? [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ]
    : [
        [-0.6, -0.4],
        [0.6, -0.4],
        [0, 0.7],
      ];
  loft(
    out,
    'steel',
    [a, b].map((center) =>
      corners.map(([u, v]) => center.map((n, i) => n + across[i] * u * width + other[i] * v * depth)),
    ),
    color,
    { cap: false },
  );
}

/** Road height: a shallow curve over the arch, then an even fall to both ends. */
export const road = (s) => {
  const u = Math.abs(s);
  return u <= HALF
    ? B.deck.crown - (B.deck.crown - B.deck.archEnd) * (u / HALF) ** 2
    : B.deck.archEnd - B.deck.approachGrade * (u - HALF);
};
const lowerChord = (s) =>
  B.lowerChord.crown - (B.lowerChord.crown - B.lowerChord.end) * (s / HALF) ** 2;
/** The upper chord's surveyed-from-photo heights, one a panel from the arch end to the crown. */
const upperChord = (s) => {
  const list = B.upperChord,
    t = (1 - Math.abs(s) / HALF) * (list.length - 1),
    i = Math.min(list.length - 2, Math.floor(t));
  return list[i] + (list[i + 1] - list[i]) * (t - i);
};

/** A box between two stations, d0..d1 across, following the road height with offsets y0..y1. */
function strip(out, slot, stations, d0, d1, y0, y1, color, sides = color) {
  for (let i = 1; i < stations.length; i++) {
    const [a, b] = [stations[i - 1], stations[i]];
    const [A, C] = [a, b].map((s) => [
      P(s, d0, road(s) + y1),
      P(s, d1, road(s) + y1),
      P(s, d1, road(s) + y0),
      P(s, d0, road(s) + y0),
    ]);
    quad4(out, slot, A[0], A[1], C[1], C[0], color);
    quad4(out, slot, A[1], A[2], C[2], C[1], sides);
    quad4(out, slot, A[2], A[3], C[3], C[2], sides);
    quad4(out, slot, A[3], A[0], C[0], C[3], sides);
    if (i === 1) quad4(out, slot, A[3], A[2], A[1], A[0], sides);
    if (i === stations.length - 1) quad4(out, slot, C[0], C[1], C[2], C[3], sides);
  }
}
/** A painted or paved band lying on the road. */
function band(out, slot, stations, d0, d1, lift, color) {
  for (let i = 1; i < stations.length; i++) {
    const [a, b] = [stations[i - 1], stations[i]];
    quad4(
      out,
      slot,
      P(a, d0, road(a) + lift),
      P(a, d1, road(a) + lift),
      P(b, d1, road(b) + lift),
      P(b, d0, road(b) + lift),
      color,
    );
  }
}

function deckStations(detail) {
  const bends = RUN.map((r) => r - MID).filter((s) => s > PYLON_S - 1);
  const panel = B.archSpan / B.archPanels;
  const arch = [];
  const step = [7, 4, 1, 1][detail];
  for (let i = 0; i <= B.archPanels; i += step) arch.push(-HALF + i * panel);
  const north = bends.filter((_, i) => i % [4, 2, 1, 1][detail] === 0);
  return [...new Set([START, ...arch, ...north, END])].sort((a, b) => a - b);
}

function deck(out, detail) {
  const stations = deckStations(detail),
    half = B.deck.width / 2,
    { slab, depth } = B.deck;
  const T = B.trussSpacing / 2;
  if (!detail) {
    strip(out, 'steel', stations, -half, half, -3, 0, asphalt, steelDark);
    return;
  }
  strip(out, 'steel', stations, -half, half, -slab, 0, asphalt, steelDark);
  // The stringers and cross girders between the trusses read as one dark mass from the water.
  strip(out, 'steel', stations, -T - 0.9, T + 0.9, -depth, -slab, steelDark);
  // Railway side, roadway, eastern lane and footways, set out from the mapped lines.
  for (const [d0, d1, color] of [
    [-half + 0.5, -21.6, path],
    [-21.2, -17.2, ballast],
    [-13.8, -9.8, ballast],
    [21, half - 0.5, path],
  ])
    band(out, 'paving', stations, d0, d1, 0.07, color);
  // Outer railings: a solid kerb with a rail above it.
  for (const side of [-1, 1]) {
    const d = side * (half - 0.2);
    if (detail < 2) continue;
    strip(out, 'steel', stations, d - 0.16, d + 0.16, 0, 0.5, steel);
    if (detail === 3) strip(out, 'steel', stations, d - 0.09, d + 0.09, 1.25, 1.45, steel);
    strip(out, 'steel', stations, d - 0.08, d + 0.08, 2.6, 2.8, steel);
    const posts = Math.round((END - START) / (detail === 2 ? 18 : 4.5));
    for (let i = 0; i <= posts; i++) {
      const s = START + 0.2 + ((END - START - 0.4) * i) / posts;
      member(out, detail, P(s, d, road(s) + 0.3), P(s, d, road(s) + 2.7), 0.16, 0.16, steel);
    }
  }
  if (detail < 2) return;
  for (const d of [-19.95, -18.45, -12.55, -11.05])
    band(out, 'steel', stations, d - 0.09, d + 0.09, 0.16, steelDark);
  for (const d of [-8.75, 8.75, 13.7, 16.4, 20.6])
    band(out, 'stripe', stations, d - 0.09, d + 0.09, 0.06, line);
  const dashes = detail === 2 ? 38 : 90;
  for (let i = 0; i < dashes; i++) {
    const s0 = START + ((END - START) * i) / dashes,
      s1 = s0 + ((END - START) / dashes) * 0.45;
    for (const d of [-5.8, -2.9, 0, 2.9, 5.8])
      band(out, 'stripe', [s0, s1], d - 0.08, d + 0.08, 0.06, line);
  }
  // Brackets carry the footways outside the trusses.
  const count = Math.round((END - START) / (detail === 2 ? 18 : 9));
  for (let i = 1; i < count; i++) {
    const s = START + ((END - START) * i) / count,
      y = road(s) - slab;
    if (Math.abs(Math.abs(s) - PYLON_S) < 15) continue;
    for (const side of [-1, 1])
      member(
        out,
        detail,
        P(s, side * (T + 0.5), y - 2.1),
        P(s, side * (half - 0.5), y - 0.15),
        0.45,
        0.5,
        steel,
      );
  }
}

/** A long chord for the farthest level, three-sided with the edge up. */
function ridge(out, stations, d, height, width, depth, color) {
  loft(
    out,
    'steel',
    stations.map((s) => [
      P(s, d - width / 2, height(s) - depth * 0.45),
      P(s, d + width / 2, height(s) - depth * 0.45),
      P(s, d, height(s) + depth * 0.55),
    ]),
    color,
    { cap: false },
  );
}

/** The two arch trusses, their hangers and the bracing between them. */
function arch(out, detail) {
  const n = [12, 28, 28, 28][detail],
    T = B.trussSpacing / 2,
    S = Array.from({ length: n + 1 }, (_, i) => -HALF + (B.archSpan * i) / n);
  const heavy = detail ? 1 : 1.5;
  for (const d of [-T, T]) {
    for (const [chord, width, depth] of [
      [lowerChord, 1.7, 2.5],
      [upperChord, 1.6, 2.1],
    ])
      if (detail)
        beamPath(
          out,
          'steel',
          S.map((s) => P(s, d, chord(s))),
          width,
          depth,
          steel,
        );
      else ridge(out, S, d, chord, width * heavy, depth * heavy, steel);
    for (const [i, s] of S.entries()) {
      const end = i === 0 || i === n,
        size = end ? 2.1 : 1.35;
      member(out, detail, P(s, d, lowerChord(s)), P(s, d, upperChord(s)), size, size, steel);
      // Each tie leans from the outer top to the inner foot.
      if (s < -1e-6) {
        for (const side of [-1, 1])
          member(
            out,
            detail,
            P(side * s, d, upperChord(s)),
            P(side * S[i + 1], d, lowerChord(S[i + 1])),
            1.05 * heavy,
            1.05 * heavy,
            steel,
          );
      }
      const low = lowerChord(s),
        y = road(s);
      if (!end && low > y + 1.5 && (detail > 1 || (detail && i % 2 === 0)))
        member(out, detail, P(s, d, y - 1), P(s, d, low), 0.62, 0.62, steelDark);
    }
  }
  if (detail < 2) return;
  // Level bracing between the trusses, left out where it would cross the traffic.
  for (const chord of [upperChord, lowerChord])
    for (const [i, s] of S.entries()) {
      const clear = (t) => {
        const y = chord(t);
        return y > road(t) + 8 || y < road(t) - B.deck.depth - 2;
      };
      if (clear(s)) member(out, detail, P(s, -T, chord(s)), P(s, T, chord(s)), 0.9, 1.1, steel);
      if (i === n || !clear(s) || !clear(S[i + 1])) continue;
      const m = (s + S[i + 1]) / 2,
        y = (chord(s) + chord(S[i + 1])) / 2;
      for (const d of [-T, T]) {
        member(out, detail, P(s, d, chord(s)), P(m, 0, y), 0.6, 0.6, steel);
        member(out, detail, P(S[i + 1], d, chord(S[i + 1])), P(m, 0, y), 0.6, 0.6, steel);
      }
    }
  // V bracing below the road between the end posts.
  for (const s of [-HALF, HALF])
    for (const [y0, y1] of [
      [8, 25],
      [25, 42],
    ]) {
      beam(out, 'steel', P(s, -T, y1), P(s, T, y1), 0.9, 0.9, steel);
      for (const d of [-T, T])
        beam(out, 'steel', P(s, d, y1), P(s, 0, y0), 0.8, 0.8, steel);
    }
  // Two flagpoles at the crown.
  for (const d of [-T, T])
    beam(out, 'steel', P(0, d, upperChord(0)), P(0, d, upperChord(0) + 9), 0.3, 0.3, steelDark);
}

/** One battered granite pylon with the arched way through it at road height. */
function pylon(out, end, side, detail) {
  const s0 = end * PYLON_S,
    c = side * B.pylon.offset,
    y = road(s0),
    top = B.pylon.top;
  const ring = (h, along, west, east, d = c) =>
    [
      [-along, -west],
      [along, -west],
      [along, east],
      [-along, east],
    ].map(([u, v]) => P(s0 + u, d + v, h));
  const stack = (rings, color, slot = 'stone') =>
    loft(
      out,
      slot,
      rings.map(([h, a, b]) => ring(h, a, b, b)),
      color,
    );
  const foot = B.pylon.foot,
    sill = y - B.deck.slab - 0.6,
    head = y + B.pylon.wayHeight;
  if (!detail) {
    stack(
      [
        [foot, 13.6, 8.7],
        [y, 12.6, 5.5],
        [73, 11.9, 5.1],
        [top, 9.6, 3.9],
      ],
      granite,
    );
    return;
  }
  stack(
    [
      [foot, 13.6, 8.7],
      [sill, 12.6, 5.5],
    ],
    granite,
  );
  // Two legs beside the way. It carries the outer track or lane and the footway.
  const inner = 1.6,
    outer = 1.7;
  for (const [west, width] of [
    [-5.5, side < 0 ? outer : inner],
    [5.5 - (side < 0 ? inner : outer), side < 0 ? inner : outer],
  ])
    loft(
      out,
      'stone',
      [sill, head].map((h) => ring(h, 12.6, 0, width, c + west)),
      granite,
    );
  stack(
    [
      [head, 12.6, 5.5],
      [73, 11.9, 5.15],
    ],
    granite,
  );
  stack(
    [
      [73, 11.2, 4.75],
      [85.6, 10.3, 4.2],
    ],
    graniteTop,
  );
  stack(
    [
      [85.6, 8.7, 3.5],
      [top, 8.6, 3.4],
    ],
    parapet,
  );
  stack(
    [
      [head + 0.4, 12.85, 5.75],
      [head + 1.6, 12.8, 5.72],
    ],
    graniteBand,
  );
  if (detail < 2) return;
  // The way's round head: spandrels between the legs at both faces.
  const wayMid = c + (side < 0 ? (outer - inner) / 2 : (inner - outer) / 2),
    half = 5.5 - (inner + outer) / 2,
    curve = roundArch(half, detail === 2 ? 8 : 14);
  for (const u of [-1, 1])
    for (let i = 0; i + 1 < curve.length; i++) {
      const [a, b] = [curve[i], curve[i + 1]].map(([v, h]) => [wayMid + v, head - half + h]);
      const S = [12.58, 10.6].map((m) => s0 + u * m);
      const F = [
        P(S[0], a[0], a[1]),
        P(S[0], b[0], b[1]),
        P(S[0], b[0], head + 0.05),
        P(S[0], a[0], head + 0.05),
      ];
      const K = [
        P(S[1], a[0], a[1]),
        P(S[1], b[0], b[1]),
        P(S[1], b[0], head + 0.05),
        P(S[1], a[0], head + 0.05),
      ];
      quad4(out, 'stone', F[0], F[1], F[2], F[3], granite);
      quad4(out, 'stone', K[3], K[2], K[1], K[0], granite);
      quad4(out, 'stone', F[1], F[0], K[0], K[1], granite);
    }
  // Upright front on the outer face: tall panel, arched opening, balcony and inscription block.
  const out1 = side * 1;
  const face = (u, d, h) => P(s0 + u, c + out1 * d, h);
  const box = (u0, u1, h0, h1, d0, d1, color) =>
    loft(
      out,
      'stone',
      [h0, h1].map((h) => [
        face(u0, d0, h),
        face(u1, d0, h),
        face(u1, d1, h),
        face(u0, d1, h),
      ]),
      color,
    );
  const flat = (points, d, color) =>
    fan(
      out,
      'stone',
      points.map(([u, h]) => face(u, d, h)),
      color,
    );
  box(-5.4, 5.4, y - 1.2, 77.5, 4.4, 5.95, granite);
  const arched = (w, h0, h1) => [
    [-w, h0],
    [w, h0],
    ...roundArch(w, detail === 2 ? 6 : 10)
      .slice()
      .reverse()
      .map(([u, h]) => [u, h1 - w + h]),
  ];
  flat(arched(3.5, y + 0.2, y + 10.6), 5.99, graniteBand);
  flat(arched(2.8, y + 0.2, y + 9.9), 6.03, shade);
  box(-5.6, 5.6, y - 3.4, y - 0.4, 4.4, 7.3, graniteBand);
  box(-3.6, 3.6, y - 10, y - 3.4, 4.6, 6.75, graniteBand);
  if (detail < 3) return;
  strip3(out, face, y);
  const slit = (u, h0, h1, d) =>
    flat(
      [
        [u - 0.3, h0],
        [u + 0.3, h0],
        [u + 0.3, h1],
        [u - 0.3, h1],
      ],
      d,
      shade,
    );
  slit(0, 65, 73, 5.99);
  for (const u of [-1.5, 1.5]) slit(u, y - 18.5, y - 12.5, 7.2);
}
/** Balcony rail in front of the pylon's outer opening. */
function strip3(out, face, y) {
  for (const h of [0.5, 1.1])
    beam(out, 'steel', face(-5.3, 7.1, y - 0.4 + h), face(5.3, 7.1, y - 0.4 + h), 0.1, 0.1, steelDark);
  for (let i = 0; i <= 8; i++) {
    const u = -5.3 + (10.6 * i) / 8;
    beam(out, 'steel', face(u, 7.1, y - 0.45), face(u, 7.1, y + 0.7), 0.1, 0.1, steelDark);
  }
}

/** Granite abutment between and in front of each pair of pylons; the arch bears on its toe. */
function abutment(out, end, detail) {
  const s = (v) => end * v,
    foot = B.pylon.foot,
    d = 13.5,
    top = road(s(PYLON_S)) - B.deck.depth - 0.4;
  const block = (rings, color) =>
    loft(
      out,
      'stone',
      rings.map(([h, near, far, half]) => [
        P(s(near), -half, h),
        P(s(far), -half, h),
        P(s(far), half, h),
        P(s(near), half, h),
      ]),
      color,
    );
  block(
    [
      [foot, PYLON_S - 11, PYLON_S + 11.5, d],
      [top, PYLON_S - 9.5, PYLON_S + 11.5, d],
    ],
    granite,
  );
  // Toe under the bearings.
  if (!detail) return;
  block(
    [
      [foot, HALF - 5, PYLON_S - 10, 21],
      [B.lowerChord.end - 1, HALF - 3.5, PYLON_S - 10, 20],
    ],
    pier,
  );
}

/** Five deck-truss spans at each end on pairs of granite piers, the last on a wall across the deck. */
function approaches(out, detail) {
  const T = B.trussSpacing / 2,
    { fromEnd, thickness, width } = B.endWall;
  for (const end of [-1, 1]) {
    const limit = end < 0 ? -START : END;
    const wall = limit - fromEnd,
      supports = [PYLON_S + 11.6, ...B.pierStations, wall];
    loft(
      out,
      'stone',
      [B.pylon.foot, road(wall) - B.deck.slab - 0.1].map((h) =>
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([u, v]) => P(end * wall + (u * thickness) / 2, (v * width) / 2, h)),
      ),
      pier,
    );
    for (const v of B.pierStations) {
      const s = end * v,
        top = road(s) - B.approachTruss.depth - 0.6;
      const ring = (h, a, b, d) =>
        [
          [-a, -b],
          [a, -b],
          [a, b],
          [-a, b],
        ].map(([u, w]) => P(s + u, d + w, h));
      if (!detail) {
        loft(out, 'stone', [B.pylon.foot, top].map((h) => ring(h, 2.5, T + 3, 0)), pier);
        continue;
      }
      for (const d of [-T, T]) {
        if (detail === 1) {
          loft(out, 'stone', [ring(B.pylon.foot, 3.1, 3.6, d), ring(top, 2.7, 3.2, d)], pier);
          continue;
        }
        loft(out, 'stone', [ring(B.pylon.foot, 3.1, 3.6, d), ring(top - 2, 2.5, 3, d)], pier);
        loft(out, 'stone', [ring(top - 2, 2.9, 3.4, d), ring(top, 3, 3.5, d)], graniteBand);
      }
    }
    const low = (s) => road(s) - B.approachTruss.depth,
      high = (s) => road(s) - B.deck.depth - 0.2;
    // One continuous bottom chord is enough from afar.
    if (detail < 2)
      for (const d of [-T, T]) {
        const bend = supports.filter((_, i) => detail || i === 0 || i === 5 || (end > 0 && i === 2));
        if (detail)
          beamPath(
            out,
            'steel',
            bend.map((v) => P(end * v, d, low(end * v))),
            1.5,
            1.5,
            steel,
          );
        else ridge(out, bend.map((v) => end * v), d, low, 1.5, 2.4, steel);
      }
    if (!detail) continue;
    const n = detail === 1 ? 4 : 6;
    for (let k = 0; k + 1 < supports.length; k++) {
      const S = Array.from(
        { length: n + 1 },
        (_, i) => end * (supports[k] + ((supports[k + 1] - supports[k]) * i) / n),
      );
      for (const d of [-T, T]) {
        if (detail >= 2)
          for (const chord of [low, high])
            beamPath(
              out,
              'steel',
              S.map((s) => P(s, d, chord(s))),
              1.1,
              1.2,
              steel,
            );
        for (let i = 0; i < n; i++) {
          if (detail >= 2 || i === 0)
            member(out, detail, P(S[i], d, low(S[i])), P(S[i], d, high(S[i])), 0.7, 0.7, steel);
          const [a, b] = i % 2 ? [high, low] : [low, high];
          member(
            out,
            detail,
            P(S[i], d, a(S[i])),
            P(S[i + 1], d, b(S[i + 1])),
            detail === 1 ? 1.1 : 0.8,
            detail === 1 ? 1.1 : 0.8,
            steel,
          );
        }
      }
      if (detail === 3)
        for (const s of S)
            member(out, detail, P(s, -T, low(s)), P(s, T, low(s)), 0.6, 0.6, steelDark);
    }
  }
}

function build(out, detail) {
  deck(out, detail);
  arch(out, detail);
  for (const end of [-1, 1]) {
    abutment(out, end, detail);
    for (const side of [-1, 1]) pylon(out, end, side, detail);
  }
  approaches(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
