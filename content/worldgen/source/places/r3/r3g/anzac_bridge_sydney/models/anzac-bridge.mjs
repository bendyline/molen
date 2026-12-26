/**
 * Anzac Bridge: a cable-stayed road bridge with two diamond-shaped concrete pylons over
 * Johnstons Bay. Local +X runs toward Pyrmont, the origin lies at sea level under the middle
 * of the main span; the path is on the -Z side.
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  cable: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  stripe: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.9, metallic: 0 },
};
const stone = rgb('b3ad9f'),
  edge = rgb('a7a195'),
  under = rgb('8b867c'),
  pale = rgb('dad8cf'),
  asphalt = rgb('55575a'),
  path = rgb('b4afa4'),
  barrier = rgb('c0bab0'),
  fence = rgb('8f897b'),
  stay = rgb('3f4346'),
  chalk = rgb('eeeee6'),
  steel = rgb('9aa0a2'),
  flags = [rgb('24386f'), rgb('24386f')];

/** Published spans in meters: 140 + 345 + 140, 805 with the approaches; pylons 120 high. */
const PYLON = 172.5,
  SIDE = 140,
  WEST = -407.9,
  EAST = 370,
  AXIS = -1.2;

const mix = (a, b, t) => a + (b - a) * t;
const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v) => {
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
};
const table = (rows, x) => {
  let i = 0;
  while (i < rows.length - 2 && x > rows[i + 1][0]) i++;
  const [[a, p], [b, q]] = [rows[i], rows[i + 1]];
  return mix(p, q, Math.min(1, Math.max(0, (x - a) / (b - a))));
};
/** Road surface: a crest at 32 m over the bay, even grades of 3.7 % down to both ends. */
export const deckAt = (x) => {
  const d = Math.abs(x),
    k = 8.75e-5;
  return d < 210 ? 32 - k * d * d : 32 - k * 210 * 210 - 2 * k * 210 * (d - 210);
};
/** Both edges and the middle barrier of the mapped deck (z at x). */
const LEFT = [
  [WEST, -15],
  [-329, -16.5],
  [247, -16.5],
  [264, -18.1],
  [298, -21.3],
  [307, -22.6],
  [317.4, -26],
];
const TURN = 317.5;
const LEFT2 = [
  [TURN, -5],
  [EAST, 5.2],
];
const RIGHT = [
  [WEST, 13.2],
  [-250, 14],
  [223, 14.8],
  [248, 14.4],
  [267, 15.5],
  [285.5, 17.1],
  [EAST, 30.8],
];
const MIDDLE = [
  [WEST, 0.1],
  [180, -0.1],
  [255, 1.4],
  [280, 3.8],
  [304, 6.6],
  [328, 10.4],
  [EAST, 18.3],
];
const left = (x) => (x < TURN ? table(LEFT, x) : table(LEFT2, x)),
  right = (x) => table(RIGHT, x),
  middle = (x) => table(MIDDLE, x);

/** Sweeps a closed cross section (list of [z, y] for x) through the stations. */
function sweep(out, slot, xs, section, color, caps = true) {
  const rings = xs.map((x) => section(x).map(([z, y]) => [x, y, z]));
  for (let s = 0; s + 1 < rings.length; s++) {
    const [p, q] = [rings[s], rings[s + 1]];
    p.forEach((a, i) => {
      const j = (i + 1) % p.length;
      const c = Array.isArray(color[0]) ? color[i] : color;
      if (c) quad4(out, slot, a, p[j], q[j], q[i], c);
    });
  }
  if (!caps) return;
  const c = Array.isArray(color[0]) ? color.find(Boolean) : color;
  // Sections are listed so that they turn clockwise seen from +x.
  for (const [ring, flip] of [
    [rings[0], false],
    [rings.at(-1), true],
  ])
    earcut(ring.flatMap(([, y, z]) => [z, y])).forEach((_, i, t) => {
      if (i % 3) return;
      const [p, q, r] = [ring[t[i]], ring[t[i + 1]], ring[t[i + 2]]],
        turn = (q[2] - p[2]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[2] - p[2]) > 0;
      if (turn === flip) tri(out, slot, p, r, q, c);
      else tri(out, slot, p, q, r, c);
    });
}
/** Bar with square or round section between two points. */
function member(out, slot, a, b, ra, rb, sides, color, caps = true) {
  const d = unit(add(b, a, -1)),
    e = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
    f = cross(e, d);
  const ring = (c, r) =>
    Array.from({ length: sides }, (_, i) => {
      const t = ((i + 0.5) / sides) * 2 * Math.PI;
      return add(add(c, e, r * Math.cos(t)), f, r * Math.sin(t));
    });
  const [p, q] = [ring(a, ra), ring(b, rb)];
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    quad4(out, slot, p[j], p[i], q[i], q[j], color);
    if (!caps) continue;
    tri(out, slot, p[i], p[j], a, color);
    tri(out, slot, q[j], q[i], b, color);
  }
}
/** Solid between two level rectangles: [x0, x1, z0, z1, y]. */
function frustum(out, slot, low, high, color, top = color) {
  const ring = ([a, b, c, d, y]) => [
    [a, y, d],
    [b, y, d],
    [b, y, c],
    [a, y, c],
  ];
  const [p, q] = [ring(low), ring(high)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, p[i], p[j], q[j], q[i], color);
  }
  quad4(out, slot, q[0], q[1], q[2], q[3], top);
  quad4(out, slot, p[3], p[2], p[1], p[0], color);
}

function stations(from, to, step) {
  const list = [from];
  const marks = [-329, -210, 210, 247, 264, 285.5, 307];
  for (let x = Math.ceil(from / step) * step; x < to; x += step) if (x > from + 1) list.push(x);
  for (const m of marks)
    if (step < 40 && m > from + 1 && m < to - 1 && !list.some((v) => Math.abs(v - m) < 2))
      list.push(m);
  list.push(to);
  return list.sort((a, b) => a - b).filter((v, i, l) => i === 0 || v - l[i - 1] > 0.5);
}

function deck(out, tier) {
  const step = [80, 40, 20, 10][tier];
  for (const [from, to] of [
    [WEST, TURN],
    [TURN, EAST],
  ]) {
    const xs = stations(from, to, step),
      paved = from === WEST;
    const l = (x) => (paved ? table(LEFT, x) : table(LEFT2, x));
    // Slab with a deep girder along each edge.
    const body = (x) => {
      const [a, b, y] = [l(x), right(x), deckAt(x) - 0.02];
      return tier === 0
        ? [
            [b, y],
            [b, y - 1.9],
            [a, y - 1.9],
            [a, y],
          ]
        : [
            [b, y],
            [b, y - 2],
            [b - 1.6, y - 2],
            [b - 2.2, y - 0.6],
            [a + 2.2, y - 0.6],
            [a + 1.6, y - 2],
            [a, y - 2],
            [a, y],
          ];
    };
    const n = body(from).length;
    sweep(
      out,
      'concrete',
      xs,
      body,
      Array.from({ length: n }, (_, i) =>
        i === 0 || i === n - 2 ? edge : i === n - 1 ? null : under,
      ),
    );
    // Surface in lanes: kerb, path, carriageways on both sides of the middle barrier.
    const cut = paved ? 4.3 : 0.5;
    const lanes =
      tier === 0
        ? [[l, right, asphalt]]
        : [
            ...(paved ? [[l, (x) => l(x) + cut, path]] : [[l, (x) => l(x) + cut, barrier]]),
            [(x) => l(x) + cut, (x) => middle(x), asphalt],
            [middle, (x) => right(x) - 0.5, asphalt],
            [(x) => right(x) - 0.5, right, barrier],
          ];
    for (const [a, b, color] of lanes)
      for (let s = 0; s + 1 < xs.length; s++) {
        const [p, q] = [xs[s], xs[s + 1]],
          [y0, y1] = [deckAt(p), deckAt(q)];
        quad4(out, 'deck', [p, y0, b(p)], [q, y1, b(q)], [q, y1, a(q)], [p, y0, a(p)], color);
      }
    // Skirts close the thin step between the surface and the slab.
    for (const [z, s] of [
      [l, -1],
      [right, 1],
    ])
      for (let i = 0; i + 1 < xs.length; i++) {
        const [p, q] = [xs[i], xs[i + 1]],
          pts = [
            [p, deckAt(p) - 0.02, z(p)],
            [q, deckAt(q) - 0.02, z(q)],
            [q, deckAt(q), z(q)],
            [p, deckAt(p), z(p)],
          ];
        if (tier > 1) quad4(out, 'concrete', ...(s > 0 ? pts : pts.reverse()), edge);
      }
    if (tier === 0) continue;
    const rail = (z, w, h, color, slot = 'concrete') =>
      sweep(
        out,
        slot,
        xs,
        (x) => {
          const y = deckAt(x) - 0.01;
          return [
            [z(x) - w, y],
            [z(x) + w, y],
            [z(x) + w, y + h],
            [z(x) - w, y + h],
          ].reverse();
        },
        color,
      );
    if (paved) {
      rail((x) => l(x) + 0.2, 0.14, 1.5, fence, 'cable');
      rail((x) => l(x) + cut + 0.05, 0.25, 0.95, barrier);
    } else rail((x) => l(x) + 0.3, 0.25, 1.1, barrier);
    rail(middle, 0.3, 0.85, barrier);
    rail((x) => right(x) - 0.3, 0.25, 1.1, barrier);
    if (tier < 2) continue;
    for (const [a, b] of [
      [(x) => l(x) + cut + 0.5, (x) => middle(x) - 0.5],
      [(x) => middle(x) + 0.5, (x) => right(x) - 0.8],
    ])
      for (let k = 1; k < 4; k++)
        for (let x = from + 4; x + 3 < to; x += tier > 2 ? 9 : 18) {
          const z = (u) => mix(a(u), b(u), k / 4);
          const p = (u, d) => [u, deckAt(u) + 0.05, z(u) + d];
          quad4(out, 'stripe', p(x, 0.09), p(x + 3, 0.09), p(x + 3, -0.09), p(x, -0.09), chalk);
        }
    if (tier < 3) continue;
    // Cross girders under the slab.
    for (let x = from + 4; x < to - 1; x += 7.5) {
      const y = deckAt(x) - 0.6;
      frustum(
        out,
        'concrete',
        [x - 0.2, x + 0.2, l(x) + 1.7, right(x) - 1.7, y - 1.1],
        [x - 0.2, x + 0.2, l(x) + 1.7, right(x) - 1.7, y + 0.1],
        under,
      );
    }
  }
}

function pylon(out, side, tier) {
  const x = side * PYLON,
    leg = (s, [y0, o0, i0, h0], [y1, o1, i1, h1]) => {
      const z = (o, i) => (s > 0 ? [AXIS + i, AXIS + o] : [AXIS - o, AXIS - i]);
      frustum(
        out,
        'concrete',
        [x - h0, x + h0, ...z(o0, i0), y0],
        [x - h1, x + h1, ...z(o1, i1), y1],
        stone,
      );
    };
  frustum(
    out,
    'concrete',
    [x - 6, x + 6, AXIS - 14.5, AXIS + 14.5, -4],
    [x - 6, x + 6, AXIS - 14.5, AXIS + 14.5, 3.6],
    edge,
  );
  for (const s of [-1, 1]) {
    leg(s, [3.4, 11.6, 6.6, 3.2], [24.5, 21, 16.9, 3.1]);
    leg(s, [24.4, 21, 16.9, 3.1], [89.2, 6.95, 3.4, 2.7]);
    leg(s, [89, 6.95, 3.3, 2.7], [120, 4.2, 1.9, 2.5]);
  }
  const half = (y) => mix(3.4, 2, (y - 89) / 31);
  const plate = (y0, y1, h, color) =>
    frustum(
      out,
      'concrete',
      [x - h, x + h, AXIS - half(y0) - 0.05, AXIS + half(y0) + 0.05, y0],
      [x - h, x + h, AXIS - half(y1) - 0.05, AXIS + half(y1) + 0.05, y1],
      color,
    );
  plate(88.4, 91.4, 2.68, stone);
  plate(91.3, 118.1, 1.7, pale);
  plate(118, 119.98, 2.48, stone);
  // Beam between the legs, below the deck.
  frustum(
    out,
    'concrete',
    [x - 2.6, x + 2.6, AXIS - 17.6, AXIS + 17.6, 21.6],
    [x - 2.6, x + 2.6, AXIS - 18, AXIS + 18, 25.6],
    stone,
  );
  for (const s of [-1, 1])
    if (tier > 0)
      frustum(
        out,
        'concrete',
        [x - 1, x + 1, AXIS + s * 11 - 1.2, AXIS + s * 11 + 1.2, 25.5],
        [x - 1, x + 1, AXIS + s * 11 - 1.2, AXIS + s * 11 + 1.2, deckAt(PYLON) - 0.55],
        under,
      );
  // Flagpole and flag.
  member(out, 'cable', [x, 119.8, AXIS], [x, 130, AXIS], 0.16, 0.1, tier > 1 ? 6 : 3, steel);
  if (tier > 0)
    frustum(
      out,
      'stripe',
      [x - 3.6, x - 0.1, AXIS - 0.04, AXIS + 0.04, 127.6],
      [x - 3.6, x - 0.1, AXIS - 0.04, AXIS + 0.04, 129.6],
      flags[side > 0 ? 1 : 0],
    );
  // Two planes of stays on both sides of the pylon.
  const count = [5, 8, 16, 16][tier],
    [r, sides] = [
      [0.24, 3],
      [0.2, 3],
      [0.13, 4],
      [0.11, 6],
    ][tier];
  for (const way of [-1, 1]) {
    const reach = way === -side ? PYLON - 8 : SIDE - 3,
      first = way === -side ? 13 : 11;
    for (const s of [-1, 1])
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1),
          end = x + way * mix(first, reach, t),
          y = mix(92.6, 116.8, t),
          z = s < 0 ? left(end) + 0.55 : right(end) - 0.55;
        member(
          out,
          'cable',
          [x + way * 1.6, y, AXIS + s * (half(y) - 0.35)],
          [end, deckAt(end) + 0.1, z],
          r,
          r,
          sides,
          stay,
          tier > 0,
        );
        if (tier > 2)
          member(
            out,
            'cable',
            [end - way * 0.02, deckAt(end) - 0.1, z],
            add(
              [end, deckAt(end) + 0.1, z],
              unit([x - end, y - deckAt(end), AXIS + s * half(y) - z]),
              3.2,
            ),
            0.24,
            0.2,
            6,
            stay,
          );
      }
  }
}

/** Twin wall piers of the approaches and the western abutment. */
function piers(out) {
  for (const x of [-PYLON - SIDE, -360, PYLON + SIDE, 352]) {
    const [a, b, y] = [
      x > TURN ? table(LEFT2, x) : Math.max(left(x), -17),
      right(x),
      deckAt(x) - 0.55,
    ];
    for (const t of [0.24, 0.76]) {
      const z = mix(a, b, t);
      frustum(
        out,
        'concrete',
        [x - 1.4, x + 1.4, z - 3.4, z + 3.4, -1.5],
        [x - 1.4, x + 1.4, z - 3.4, z + 3.4, y],
        stone,
      );
    }
    frustum(
      out,
      'concrete',
      [x - 1.7, x + 1.7, a + 1.5, b - 1.5, y - 2.6],
      [x - 1.7, x + 1.7, a + 1.5, b - 1.5, y + 0.02],
      stone,
    );
  }
  const y = deckAt(WEST);
  frustum(
    out,
    'concrete',
    [WEST + 0.1, WEST + 7, -14.8, 13, 6],
    [WEST + 0.1, WEST + 7, -14.8, 13, y - 0.1],
    stone,
  );
}
function lamps(out) {
  for (let x = -390; x < 310; x += 42) {
    const z = left(x) + 4.35,
      y = deckAt(x);
    if (Math.abs(Math.abs(x) - PYLON) < 8) continue;
    member(out, 'cable', [x, y + 0.9, z], [x, y + 11.5, z], 0.13, 0.08, 6, steel);
    member(out, 'cable', [x, y + 11.4, z - 0.1], [x, y + 11.9, z + 2.6], 0.07, 0.07, 4, steel);
    frustum(
      out,
      'cable',
      [x - 0.18, x + 0.18, z + 2.4, z + 3.3, y + 11.82],
      [x - 0.18, x + 0.18, z + 2.4, z + 3.3, y + 11.98],
      steel,
    );
  }
}

function build(out, tier) {
  deck(out, tier);
  for (const side of [-1, 1]) pylon(out, side, tier);
  piers(out);
  if (tier > 2) lamps(out);
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
