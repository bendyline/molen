/**
 * The cable-stayed part of the Pasupati flyover in Bandung, from pier W1 to pier E3. +X runs along the
 * bridge to the east-northeast, X = 0 is the pylon, Y = 0 its foot. Spans, deck width, pylon height and
 * the number of cables are published; the shapes and colors follow open street-level photographs.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad as plainQuad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  surface: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Asphalt and lane paint',
    roughness: 0.92,
    metallic: 0,
  },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  cable: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'White cable tubes and red-brown sleeves',
    roughness: 0.5,
    metallic: 0.05,
  },
};
const CONCRETE = rgb('c9c6b8'),
  SHADED = rgb('b4b1a5'),
  UNDER = rgb('a3a197'),
  PARAPET = rgb('a9b5b1'),
  FOOT = rgb('9aa9ae'),
  BROWN = rgb('9a5a4a'),
  BROWN_DARK = rgb('7f473b'),
  SLEEVE = rgb('a34a38'),
  WHITE = rgb('e9e8e0'),
  GREY_CABLE = rgb('c9c7bb'),
  ROAD = rgb('575b5c'),
  PAINT = rgb('e2e2da'),
  YELLOW = rgb('d8a848'),
  RAIL = rgb('93a19d');

/** Road level at the pylon and the total height of the pylon, meters above its foot. */
const DECK = 17.71;
const TOP = 53;
/** Piers W1, E1, E2 and E3, with the level their foundation reaches. */
const PIERS = [
  [-55, 1.6, 18.96],
  [106, -5.4, 15.415],
  [159, -2.6, 15.415],
  [203.5, 2.2, 15.415],
];
const WEST = -55,
  EAST = 203.5;
/** Half the median between the two carriageways; the pylon and the cables stand in it. */
const MEDIAN = 2.45;

/** A quad turned to look along `toward`. */
function face(out, slot, points, color, toward) {
  let p = points,
    n = normalFor(p[0], p[1], p[2]);
  if (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    p = [...points].reverse();
    n = n.map((v) => -v);
  }
  plainQuad(out, slot, p, n, color);
}
/** A solid along X with one cross-section [z, y] at x0 and another at x1. */
function bar(out, slot, x0, a, x1, b, colors, { ends = true } = {}) {
  const mid = a.reduce((s, p) => [s[0] + p[0] / a.length, s[1] + p[1] / a.length], [0, 0]);
  a.forEach((p, i) => {
    const k = (i + 1) % a.length,
      q = a[k];
    const out2 = [q[1] - p[1], -(q[0] - p[0])];
    const c = [(p[0] + q[0]) / 2 - mid[0], (p[1] + q[1]) / 2 - mid[1]];
    const s = out2[0] * c[0] + out2[1] * c[1] < 0 ? -1 : 1;
    const color = Array.isArray(colors[0]) ? colors[i % colors.length] : colors;
    if (!color) return;
    const quad = [
      [x0, p[1], p[0]],
      [x0, q[1], q[0]],
      [x1, b[k][1], b[k][0]],
      [x1, b[i][1], b[i][0]],
    ];
    face(out, slot, quad, color, [0, s * out2[1], s * out2[0]]);
  });
  if (!ends) return;
  const color = Array.isArray(colors[0]) ? colors.find(Boolean) : colors;
  for (const [x, ring, way] of [
    [x0, a, -1],
    [x1, b, 1],
  ])
    for (let i = 1; i + 1 < ring.length; i += 2) {
      const last = ring[Math.min(i + 2, ring.length - 1)];
      const p = [ring[0], ring[i], ring[i + 1], last].map(([z, y]) => [x, y, z]);
      face(out, slot, p, color, [way, 0, 0]);
    }
}
const rect = (z0, z1, y0, y1) => [
  [z0, y0],
  [z1, y0],
  [z1, y1],
  [z0, y1],
];
/** A round bar between two points. */
function rod(out, slot, a, b, radius, sides, color, { end = false } = {}) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    n = d.map((v) => v / l);
  const flat = Math.hypot(n[0], n[2]);
  const u = flat < 1e-6 ? [1, 0, 0] : [-n[2] / flat, 0, n[0] / flat];
  const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const at = (p, i) => {
    const t = ((i + 0.5) / sides) * Math.PI * 2;
    return p.map((v, k) => v + radius * (Math.cos(t) * u[k] + Math.sin(t) * w[k]));
  };
  for (let i = 0; i < sides; i++) {
    const m = ((i + 1) / sides) * Math.PI * 2;
    const toward = u.map((v, k) => Math.cos(m) * v + Math.sin(m) * w[k]);
    face(out, slot, [at(a, i), at(a, i + 1), at(b, i + 1), at(b, i)], color, toward);
  }
  if (end)
    for (let i = 1; i + 1 < sides; i += 2)
      face(out, slot, [at(b, 0), at(b, i), at(b, i + 1), at(b, Math.min(i + 2, sides - 1))], color, n);
}
const halfWidth = (x) => (x >= 0 ? 15.415 : 15.415 + ((18.96 - 15.415) * -x) / 55);

function deck(out, tier) {
  const cuts = tier ? [WEST, -36, -18, 0, 26.5, 53, 79.5, 106, 159, EAST] : [WEST, 0, 106, EAST];
  const hull = (w) => [
    [-w, DECK - 0.02],
    [-w, DECK - 0.42],
    [-w + 6.2, DECK - 0.95],
    [-w + 7.6, DECK - 3.05],
    [w - 7.6, DECK - 3.05],
    [w - 6.2, DECK - 0.95],
    [w, DECK - 0.42],
    [w, DECK - 0.02],
  ];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const x0 = cuts[i],
      x1 = cuts[i + 1],
      w0 = halfWidth(x0),
      w1 = halfWidth(x1);
    const last = i + 2 === cuts.length;
    bar(out, 'wall', x0, hull(w0), x1, hull(w1), [PARAPET, UNDER, SHADED, UNDER, SHADED, UNDER, PARAPET, null], {
      ends: false,
    });
    if (i === 0 || last)
      for (const [x, w, way] of [
        [x0, w0, -1],
        [x1, w1, 1],
      ])
        if ((way < 0) === (i === 0) || (way > 0 && last)) {
          const h = hull(w).map(([z, y]) => [x, y, z]);
          face(out, 'wall', [h[0], h[1], h[6], h[7]], SHADED, [way, 0, 0]);
          face(out, 'wall', [h[1], h[2], h[5], h[6]], SHADED, [way, 0, 0]);
          face(out, 'wall', [h[2], h[3], h[4], h[5]], SHADED, [way, 0, 0]);
        }
    for (const s of [-1, 1]) {
      const m = MEDIAN;
      face(
        out,
        'surface',
        [
          [x0, DECK, s * m],
          [x0, DECK, s * w0],
          [x1, DECK, s * w1],
          [x1, DECK, s * m],
        ],
        ROAD,
        [0, 1, 0],
      );
      // Parapet with a sloping foot and a rail, and the barrier along the median.
      const edge = (w) => [
        [s * w, DECK - 0.02],
        [s * w, DECK + 0.95],
        [s * (w - 0.26), DECK + 0.95],
        [s * (w - 0.5), DECK],
      ];
      bar(out, 'wall', x0, edge(w0), x1, edge(w1), [PARAPET, PARAPET, PARAPET, null], { ends: i === 0 || last });
      const inner = [
        [s * (m - 0.3), DECK - 0.02],
        [s * (m - 0.3), DECK + 0.9],
        [s * m, DECK + 0.9],
        [s * (m + 0.24), DECK],
      ];
      bar(out, 'wall', x0, inner, x1, inner, [PARAPET, PARAPET, PARAPET, null], { ends: i === 0 || last });
      if (tier > 0) {
        const r = (w) => rect(s * (w - 0.2), s * (w - 0.08), DECK + 1.22, DECK + 1.36);
        bar(out, 'rail', x0, r(w0), x1, r(w1), RAIL, { ends: i === 0 || last });
      }
    }
    face(
      out,
      'wall',
      [
        [x0, DECK + 0.05, -MEDIAN + 0.3],
        [x0, DECK + 0.05, MEDIAN - 0.3],
        [x1, DECK + 0.05, MEDIAN - 0.3],
        [x1, DECK + 0.05, -MEDIAN + 0.3],
      ],
      SHADED,
      [0, 1, 0],
    );
  }
  if (tier > 1)
    for (let x = WEST + 1.5; x < EAST; x += tier > 2 ? 3 : 6)
      for (const s of [-1, 1]) {
        const w = halfWidth(x);
        bar(out, 'rail', x, rect(s * (w - 0.18), s * (w - 0.1), DECK + 0.95, DECK + 1.22), x + 0.1, rect(s * (w - 0.18), s * (w - 0.1), DECK + 0.95, DECK + 1.22), RAIL, { ends: true });
      }
  if (tier === 0) return;
  // Lane paint: a yellow line at the median, a white one outside, two broken lines between three lanes.
  const y = DECK + 0.03;
  const stripe = (x0, x1, z, half, color) =>
    face(
      out,
      'surface',
      [
        [x0, y, z - half],
        [x0, y, z + half],
        [x1, y, z + half],
        [x1, y, z - half],
      ],
      color,
      [0, 1, 0],
    );
  for (const s of [-1, 1]) {
    stripe(WEST, EAST, s * 3.35, 0.08, YELLOW);
    stripe(0, EAST, s * 14.2, 0.08, PAINT);
    for (const z of [6.95, 10.55])
      if (tier === 1) stripe(0, EAST, s * z, 0.05, PAINT);
      else for (let x = WEST + 2; x + 5 < EAST; x += 13) stripe(x, x + 5, s * z, 0.07, PAINT);
  }
}

/** An eight-sided shaft: half length along the bridge, half width across it and the corner cut. */
const octagon = (y, l, w, c) => [
  [l, y, w - c],
  [l - c, y, w],
  [-l + c, y, w],
  [-l, y, w - c],
  [-l, y, -w + c],
  [-l + c, y, -w],
  [l - c, y, -w],
  [l, y, -w + c],
];
function shaft(out, slot, rings, colors, cap) {
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < 8; i++) {
      const k = (i + 1) % 8,
        a = rings[j][i],
        b = rings[j][k];
      const mid = [a[0] + b[0], 0, a[2] + b[2]];
      const color = Array.isArray(colors[0]) ? colors[j] : colors;
      face(out, slot, [a, b, rings[j + 1][k], rings[j + 1][i]], color, mid);
    }
  if (!cap) return;
  const r = rings.at(-1);
  face(out, slot, [r[0], r[1], r[2], r[3]], cap, [0, 1, 0]);
  face(out, slot, [r[0], r[3], r[4], r[7]], cap, [0, 1, 0]);
  face(out, slot, [r[4], r[5], r[6], r[7]], cap, [0, 1, 0]);
}
const CLAD = 35.2; // the red-brown blades start here, halfway between the road and the top
function pylon(out, tier) {
  shaft(
    out,
    'wall',
    [
      octagon(-1.6, 4.1, 3.1, 1),
      octagon(6, 3.5, 2.6, 0.95),
      octagon(DECK + 0.05, 2.75, 2.08, 0.75),
    ],
    CONCRETE,
  );
  shaft(
    out,
    'wall',
    [
      octagon(DECK + 0.05, 2.75, 2.08, 0.75),
      octagon(DECK + 4.4, 2.6, 1.98, 0.72),
      octagon(CLAD, 2.15, 1.6, 0.6),
    ],
    [FOOT, CONCRETE],
    SHADED,
  );
  // The core that holds the cables, between two clad blades that rise above it.
  const core = (y, l) => [
    [l, y, 0.52],
    [-l, y, 0.52],
    [-l, y, -0.52],
    [l, y, -0.52],
  ];
  const low = core(CLAD, 1.95),
    high = core(TOP - 2.6, 1.6);
  for (const [i, k, toward] of [
    [0, 1, [0, 0, 1]],
    [1, 2, [-1, 0, 0]],
    [2, 3, [0, 0, -1]],
    [3, 0, [1, 0, 0]],
  ])
    face(out, 'wall', [low[i], low[k], high[k], high[i]], CONCRETE, toward);
  face(out, 'wall', high, SHADED, [0, 1, 0]);
  const at = (t) => CLAD - 0.35 + (TOP - CLAD + 0.35) * t;
  for (const s of [-1, 1]) {
    const blade = (t) => {
      const l = 2.42 - 0.5 * t,
        w = 1.78 - 0.24 * t,
        c = 0.5,
        y = at(t);
      return [
        [l, y, s * 0.5],
        [l, y, s * (w - c)],
        [l - c, y, s * w],
        [-l + c, y, s * w],
        [-l, y, s * (w - c)],
        [-l, y, s * 0.5],
      ];
    };
    const steps = tier > 1 ? 8 : 1;
    for (let j = 0; j < steps; j++) {
      const a = blade(j / steps),
        b = blade((j + (steps > 1 ? 0.965 : 1)) / steps),
        c = blade((j + 1) / steps);
      const sides = [
        [0, 1, [1, 0, 0]],
        [1, 2, [1, 0, s]],
        [2, 3, [0, 0, s]],
        [3, 4, [-1, 0, s]],
        [4, 5, [-1, 0, 0]],
        [5, 0, [0, 0, -s]],
      ];
      for (const [i, k, toward] of sides) {
        face(out, 'rail', [a[i], a[k], b[k], b[i]], BROWN, toward);
        if (steps > 1) face(out, 'rail', [b[i], b[k], c[k], c[i]], BROWN_DARK, toward);
      }
    }
    for (const [t, way] of [
      [0, -1],
      [1, 1],
    ]) {
      const r = blade(t);
      face(out, 'rail', [r[0], r[1], r[4], r[5]], BROWN_DARK, [0, way, 0]);
      face(out, 'rail', [r[1], r[2], r[3], r[4]], BROWN_DARK, [0, way, 0]);
    }
  }
  if (tier > 1) rod(out, 'rail', [0, TOP - 2.6, 0], [0, TOP + 0.2, 0], 0.04, 4, RAIL);
}

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** The cable line carried on down into the median slab, so that no sleeve ends open above it. */
const sunk = (foot, head) => mix(foot, head, (DECK - 0.35 - foot[1]) / (head[1] - foot[1]));
function cables(out, tier) {
  const sides = [3, 4, 6, 8][tier];
  // East: nine cables in one plane, spread over the main span like a fan.
  for (let i = 0; i < 9; i++) {
    const head = [1.75 - 0.03 * i, 36.9 + 1.44 * i, 0],
      foot = [16 + 10.05 * i, DECK + 0.55, 0];
    const length = Math.hypot(...foot.map((v, k) => v - head[k]));
    const joint = mix(foot, head, 4.4 / length);
    rod(out, 'cable', joint, head, tier ? 0.15 : 0.2, sides, WHITE);
    rod(out, 'cable', sunk(foot, head), joint, tier ? 0.25 : 0.3, sides, SLEEVE, { end: tier > 0 });
    if (tier > 1) rod(out, 'cable', sunk(foot, head), mix(foot, head, 1.7 / length), 0.36, sides, SLEEVE, { end: true });
  }
  // West: five parallel pairs, a harp.
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1]) {
      const head = [-1.8, 36.8 + 2.95 * i, s * 1.02],
        foot = [-29.6 - 4.95 * i, DECK + 0.5, s * 1.35];
      const length = Math.hypot(...foot.map((v, k) => v - head[k]));
      const joint = mix(foot, head, 2.6 / length);
      rod(out, 'cable', joint, head, tier ? 0.115 : 0.17, sides, GREY_CABLE);
      rod(out, 'cable', sunk(foot, head), joint, tier ? 0.2 : 0.24, sides, BROWN_DARK, { end: tier > 0 });
    }
}

/** Two flared wall piers side by side under the box girder. */
function piers(out, tier) {
  for (const [x, foot] of PIERS) {
    const soffit = DECK - 3.05;
    for (const s of [-1, 1]) {
      const c = s * 4.6;
      const slab = (y, half, t) => [
        [x - t, y, c - half],
        [x + t, y, c - half],
        [x + t, y, c + half],
        [x - t, y, c + half],
      ];
      const inward = x === EAST ? -1.3 : x === WEST ? 1.3 : 0;
      const rings = [
        slab(foot, 1.75, 1.1),
        slab(soffit - 5.2, 1.75, 1.1),
        slab(soffit - 0.45, 2.95, 1.1),
        slab(soffit + 0.06, 2.95, 1.1),
      ].map((r) => r.map(([a, y, z]) => [a + inward, y, z]));
      for (let j = 0; j + 1 < rings.length; j++)
        for (let i = 0; i < 4; i++) {
          const k = (i + 1) % 4,
            toward = [
              [0, 0, -1],
              [1, 0, 0],
              [0, 0, 1],
              [-1, 0, 0],
            ][i];
          face(out, 'wall', [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]], i % 2 ? CONCRETE : SHADED, toward);
        }
    }
    if (tier === 0) continue;
  }
}

function bridge(out, tier) {
  deck(out, tier);
  pylon(out, tier);
  cables(out, tier);
  piers(out, tier);
}
export const buildSkyline = (out) => bridge(out, 0);
export const buildDistrict = (out) => bridge(out, 1);
export const buildStreet = (out) => bridge(out, 2);
export const buildCloseup = (out) => bridge(out, 3);
