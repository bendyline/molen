/** Henri Konan Bédié Bridge: two box-girder decks of thirty 50 m spans on shared crossheads and paired lagoon piles. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86, metallic: 0 },
  road: { localRef: 'palette:#eeeeee', slot: 'roof', roughness: 0.92, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0 },
  paint: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.81, metallic: 0 },
};
const concrete = [0.57, 0.53, 0.44],
  shade = [0.41, 0.385, 0.325],
  road = [0.15, 0.152, 0.15],
  joint = [0.075, 0.077, 0.078],
  walk = [0.46, 0.43, 0.37],
  steel = [0.42, 0.445, 0.44],
  fence = [0.034, 0.105, 0.072],
  paint = [0.86, 0.85, 0.79];

/** Local +X runs north to the Riviéra dike, +Z east. The deck ends where OpenStreetMap ends the bridge. */
export const END = 769.2;
const HALF = 750,
  SPAN = 50,
  BED = -6;
/** Shallow summit read from the GPS heights of the photographs; the last 290 m come down to the open terrain. */
export const level = (x) => {
  const past = Math.max(0, Math.abs(x) - 480) / (END - 480);
  return 10.5 - 4.2 * (x / END) ** 2 - (x > 0 ? 3.7 : 2.9) * past * past;
};
const stations = (step) => {
  const out = [-END];
  for (let x = -HALF; x < HALF; x += step) out.push(x);
  return [...out, HALF, END];
};
const face = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);

/** Carry a closed section (z, lift above the deck), listed clockwise seen from the north, along the bridge. */
function extrude(out, slot, section, xs, color, { open = false, ends = !open } = {}) {
  const at = (x, [z, y]) => [x, level(x) + y, z];
  for (let i = 1; i < xs.length; i++)
    for (let k = 0; k < section.length - (open ? 1 : 0); k++) {
      const a = section[k],
        b = section[(k + 1) % section.length];
      face(out, slot, [at(xs[i - 1], a), at(xs[i], a), at(xs[i], b), at(xs[i - 1], b)], color);
    }
  if (!ends) return;
  for (const [x, ring] of [
    [xs[0], [...section]],
    [xs.at(-1), [...section].reverse()],
  ]) {
    const p = ring.map((q) => at(x, q));
    out.addConvexPolygon(
      slot,
      'palette:#ffffff',
      p,
      [x < 0 ? -1 : 1, 0, 0],
      (q) => [q[2], q[1]],
      color,
    );
  }
}

/** One carriageway: road slab with thin cantilevers over a deep box with leaning webs. */
function deck(out, side, tier) {
  const xs = stations(tier === 'skyline' ? 150 : SPAN),
    at = (z, y) => [side * z, y];
  const order = (ring) => (side > 0 ? ring : [...ring].reverse());
  const roadTop = order([at(14, 0), at(0.02, 0)]);
  extrude(out, 'road', roadTop, xs, road, { open: true });
  const under = order([
    at(0.02, 0),
    at(0.02, -0.3),
    ...(tier === 'skyline' ? [] : [at(3.5, -0.62)]),
    at(4.4, -2.75),
    at(9.6, -2.75),
    ...(tier === 'skyline' ? [] : [at(10.5, -0.62)]),
    at(14, -0.3),
    at(14, 0),
  ]);
  extrude(out, 'concrete', under, xs, concrete, { open: true });
  if (side < 0) return;
  for (const s of [-1, 1]) {
    const y = level(s * END),
      p = [
        [s * END, y - 0.42, s * 14],
        [s * END, y - 0.42, -s * 14],
        [s * END, y, -s * 14],
        [s * END, y, s * 14],
      ];
    face(out, 'concrete', p, concrete);
  }
}

function piers(out, tier) {
  const n = tier === 'skyline' ? 4 : tier === 'district' ? 6 : 12;
  for (let i = 0; i <= 30; i++) {
    const x = -HALF + SPAN * i,
      top = level(x) - 2.77;
    for (const z of [-7, 7]) {
      const ring = (r, y) =>
        Array.from({ length: n }, (_, k) => {
          const t = -((k + 0.5) * 2 * Math.PI) / n;
          return [x + r * Math.cos(t), y, z + r * Math.sin(t)];
        });
      const low = ring(1, BED),
        high = ring(1, top - 1.35);
      for (let k = 0; k < n; k++) {
        const j = (k + 1) % n;
        face(out, 'concrete', [low[k], low[j], high[j], high[k]], concrete);
      }
    }
    if (tier === 'skyline') {
      for (const s of [-1, 1]) {
        const p = [
          [x + s * 1.5, top - 1.4, s * 11.6],
          [x + s * 1.5, top - 1.4, -s * 11.6],
          [x + s * 1.5, top, -s * 11.6],
          [x + s * 1.5, top, s * 11.6],
        ];
        face(out, 'concrete', p, shade);
      }
    } else {
      box(out, 'concrete', [x - 1.5, top - 1.6, -11.6], [x + 1.5, top - 0.2, 11.6], concrete);
      if (tier === 'master')
        for (const z of [-8.9, -5.1, 5.1, 8.9])
          box(
            out,
            'concrete',
            [x - 0.55, top - 0.2, z - 0.45],
            [x + 0.55, top + 0.02, z + 0.45],
            shade,
          );
    }
  }
}

/** The banks: walls that close the deck ends down into the ground. */
function abutments(out) {
  for (const s of [-1, 1]) {
    const a = s * (HALF + 1.6),
      b = s * END,
      y = Math.min(level(a), level(b)) - 0.35;
    box(
      out,
      'concrete',
      [Math.min(a, b), BED, -13.6],
      [Math.max(a, b) - (s > 0 ? 0.05 : 0), y, 13.6],
      concrete,
    );
  }
}

/** Barriers, the walkway behind its barrier on the east edge, and the green fence between road and walkway. */
function edges(out, tier) {
  const xs = stations(tier === 'skyline' ? 250 : SPAN);
  const wall = (z, foot, head, high, color, base = 0) =>
    extrude(
      out,
      'concrete',
      [
        [z + foot, base],
        [z + head, high],
        [z - head, high],
        [z - foot, base],
      ],
      xs,
      color,
      { open: true, ends: true },
    );
  wall(-0.01, 0.32, 0.12, 0.86, concrete);
  if (tier === 'skyline') return;
  wall(-13.72, 0.24, 0.12, 0.8, concrete);
  wall(10.9, 0.3, 0.11, 0.86, concrete);
  extrude(
    out,
    'concrete',
    [
      [14, 0.18],
      [11.18, 0.18],
      [11.18, 0.0],
    ],
    xs,
    walk,
    { open: true },
  );
  if (tier !== 'master') return;
  wall(13.86, 0.13, 0.12, 0.36, concrete, 0.1);
  const rail = (z, y, w, h, color) =>
    extrude(
      out,
      'metal',
      [
        [z + w, y],
        [z + w, y + h],
        [z - w, y + h],
        [z - w, y],
      ],
      xs,
      color,
    );
  rail(13.86, 1.06, 0.05, 0.08, steel);
  rail(10.96, 2.72, 0.045, 0.08, fence);
  rail(10.96, 1.78, 0.025, 0.05, fence);
  rail(-13.72, 1.02, 0.05, 0.08, steel);
  const post = (z, low, high, pitch, w, color) => {
    for (let x = -END + 1; x < END; x += pitch) {
      const y = level(x),
        r = [
          [x - w, z - w],
          [x - w, z + w],
          [x + w, z + w],
          [x + w, z - w],
        ];
      for (let k = 0; k < 4; k++) {
        const [a, b] = [r[k], r[(k + 1) % 4]];
        face(
          out,
          'metal',
          [
            [a[0], y + low, a[1]],
            [b[0], y + low, b[1]],
            [b[0], y + high, b[1]],
            [a[0], y + high, a[1]],
          ],
          color,
        );
      }
    }
  };
  post(10.96, 0.8, 2.78, 3, 0.045, fence);
  post(13.86, 0.34, 1.08, 6, 0.05, steel);
}

function lamps(out, tier) {
  if (tier === 'skyline') return;
  for (let i = 0; i < 30; i++) {
    const x = -HALF + SPAN * (i + 0.5),
      y = level(x);
    const w = tier === 'master' ? 0.17 : 0.24;
    const base = [x, y + 0.8, -0.01],
      head = [x, y + 12.4, -0.01];
    beam(out, 'metal', base, head, w, w, steel);
    beam(out, 'metal', [x, y + 12.35, -2.2], [x, y + 12.35, 2.18], 0.12, 0.1, steel);
    if (tier === 'master')
      for (const s of [-1, 1])
        box(
          out,
          'metal',
          [x - 0.16, y + 12.22, s * 2.45 - 0.42],
          [x + 0.16, y + 12.4, s * 2.45 + 0.42],
          steel,
        );
  }
}

function marks(out, tier) {
  if (tier === 'skyline') return;
  const stripe = (z, x0, x1, w) => {
    const y = 0.035;
    face(
      out,
      'paint',
      [
        [x0, level(x0) + y, z + w],
        [x1, level(x1) + y, z + w],
        [x1, level(x1) + y, z - w],
        [x0, level(x0) + y, z - w],
      ],
      paint,
    );
  };
  // The deck is straight between its stations, so a mark follows the chord of its span.
  const chord = (x) => {
    const xs = stations(SPAN),
      k = Math.max(
        1,
        xs.findIndex((v) => v >= x),
      ),
      t = (x - xs[k - 1]) / (xs[k] - xs[k - 1]);
    return level(xs[k - 1]) * (1 - t) + level(xs[k]) * t;
  };
  const dash = (z, x, length, w) => {
    const p = [
      [x, z + w],
      [x + length, z + w],
      [x + length, z - w],
      [x, z - w],
    ].map(([a, b]) => [a, chord(a) + 0.035, b]);
    face(out, 'paint', p, paint);
  };
  const xs = stations(SPAN);
  for (const z of [0.72, 10.2, -0.74, -11.4])
    for (let i = 1; i < xs.length; i++)
      stripe(z, xs[i - 1], xs[i], tier === 'master' ? 0.09 : 0.14);
  if (tier !== 'master') return;
  for (const z of [3.9, 7.05, -4.3, -7.85])
    for (let x = -END + 2; x < END - 6; x += 13) {
      const break_ = xs.find((v) => v > x && v < x + 3);
      dash(z, break_ ?? x, 3, 0.09);
    }
  for (let i = 0; i <= 30; i++) {
    const x = -HALF + SPAN * i;
    for (const [z0, z1] of [
      [-13.45, -0.36],
      [0.34, 10.58],
    ])
      for (const s of [-1, 1]) {
        const a = Math.min(x, x + s * 0.2),
          b = a + 0.2;
        const p = [
          [a, z1],
          [b, z1],
          [b, z0],
          [a, z0],
        ].map(([u, v]) => [u, chord(u) + 0.03, v]);
        face(out, 'road', p, joint);
      }
  }
}

function bridge(out, tier) {
  piers(out, tier);
  for (const side of [-1, 1]) deck(out, side, tier);
  abutments(out);
  edges(out, tier);
  lamps(out, tier);
  marks(out, tier);
}
export const buildMaster = (out) => bridge(out, 'master');
export const buildDistrict = (out) => bridge(out, 'district');
export const buildSkyline = (out) => bridge(out, 'skyline');
