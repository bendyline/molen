/** Jubilee House, Accra: four flared legs of patterned panels under a curled open canopy, a golden stool among low wings on the mapped outline. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84, metallic: 0 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.82, metallic: 0 },
  paint: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Painted parts',
    roughness: 0.8,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Glazing',
    roughness: 0.38,
    metallic: 0,
  },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
};
const GOLD = rgb('c4a970'),
  GAP = rgb('5c3529'),
  MIX = rgb('a98d5c'),
  DOT = rgb('62462e'),
  RIB = rgb('e2dccf');
const PLINTH = rgb('9cc6b6'),
  BROWN = rgb('a56c5a'),
  GLASS = rgb('88a39e'),
  MULLION = rgb('4d605d'),
  DARK = rgb('30373a');
const CREAM = rgb('d9cfbe'),
  WALL = rgb('c3b39b'),
  ROOF = rgb('b1a898'),
  LATTICE = rgb('e3dccc'),
  YELLOW = rgb('ecca5a'),
  FASCIA = rgb('8d7766'),
  PURLIN = rgb('a68c67'),
  ARMS = rgb('a8842f');

/** Middle of the stool on the mapped outline, and its measured section. */
const CX = 0.6,
  CZ = 19.2;
const FOOT = 6.5,
  TOP = 26.35,
  INNER = 5.1,
  SIDE = 5;
const lean = (y) => Math.pow((TOP - Math.max(y, FOOT)) / 19.4, 2.4);
const halfX = (y) => 16.35 + 6.7 * lean(y);
const halfZ = (y) => 15.3 + 5.5 * lean(y);
const slopeX = (y) => 24.05 + (0.75 * (FOOT - y)) / FOOT;
const slopeZ = (y) => 21.4 + (2.4 * (FOOT - y)) / FOOT;

/** Mapped outline without the two front legs, and its courts. */
const OUTLINE = [
  [-84.1, -28.1],
  [-63.8, -28.1],
  [-63.8, -23.8],
  [-54.3, -23.8],
  [-54.3, -28.5],
  [-24.8, -28.5],
  [-24.8, -24.9],
  [23, -24.9],
  [23, -30],
  [53.6, -30],
  [53.6, -26.2],
  [63.6, -26.2],
  [63.6, -30.2],
  [83.3, -30.2],
  [83.3, -14],
  [70.2, -14],
  [70.2, 11.4],
  [84.7, 11.4],
  [84.7, 26.6],
  [64.5, 26.6],
  [64.5, 21],
  [54.2, 21],
  [54.2, 27.6],
  [25, 27.6],
  [-24, 28.8],
  [-53, 28.8],
  [-53, 23.5],
  [-63.2, 23.5],
  [-63.2, 29.3],
  [-83.7, 29.3],
  [-83.7, 13.4],
  [-68.7, 13.4],
  [-68.7, -12.4],
  [-84.1, -12.4],
];
const COURTS = [
  [25, 2.8, 35.7, 12.8],
  [39.3, 2.9, 49, 12.1],
  [38.8, -14.5, 48.9, -4.7],
  [25.3, -13.6, 35.1, -4.6],
  [-48.1, -13.4, -39, -3.6],
  [-47.7, 4, -38.8, 13.7],
  [-35.4, 4.9, -24.7, 13.4],
  [-35.5, -13.5, -25.3, -4.9],
];
const BASE = -3,
  SOFFIT = 6,
  DECK = 6.9;

const minus = (v) => v.map((x) => -x);
/** A flat face turned toward `want`, whichever way its corners were listed. */
function face(out, slot, points, want, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0 ? [...points].reverse() : points;
  if (p.length === 4) quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
}
function block(
  out,
  slot,
  [x0, x1, z0, z1],
  y0,
  y1,
  color,
  { top = true, under = false, sides = true } = {},
) {
  if (sides)
    for (const [a, b, n] of [
      [
        [x0, z1],
        [x1, z1],
        [0, 0, 1],
      ],
      [
        [x1, z0],
        [x0, z0],
        [0, 0, -1],
      ],
      [
        [x1, z1],
        [x1, z0],
        [1, 0, 0],
      ],
      [
        [x0, z0],
        [x0, z1],
        [-1, 0, 0],
      ],
    ])
      face(
        out,
        slot,
        [
          [a[0], y0, a[1]],
          [b[0], y0, b[1]],
          [b[0], y1, b[1]],
          [a[0], y1, a[1]],
        ],
        n,
        color,
      );
  for (const [on, y, d] of [
    [top, y1, 1],
    [under, y0, -1],
  ])
    if (on)
      face(
        out,
        slot,
        [
          [x0, y, z0],
          [x1, y, z0],
          [x1, y, z1],
          [x0, y, z1],
        ],
        [0, d, 0],
        color,
      );
}

/** One leg: two flared outer faces, two plain inner faces. f runs from the gap (0) to the outer corner (1). */
function leg(out, sx, sz, tier) {
  const front = {
    n: [0, 0, sz],
    a: [sx, 0, 0],
    at: (f, y, e) => [CX + sx * (INNER + (halfX(y) - INNER) * f), y, CZ + sz * (halfZ(y) + e)],
  };
  const flank = {
    n: [sx, 0, 0],
    a: [0, 0, sz],
    at: (f, y, e) => [CX + sx * (halfX(y) + e), y, CZ + sz * (SIDE + (halfZ(y) - SIDE) * f)],
  };
  const steps = [8, 8, 14, 14][tier],
    level = (i, n) => FOOT + ((TOP - FOOT) * i) / n;
  for (const s of [front, flank]) {
    for (let i = 0; i < steps; i++) {
      const a = level(i, steps),
        b = level(i + 1, steps);
      face(
        out,
        'panel',
        [s.at(0, a, 0), s.at(1, a, 0), s.at(1, b, 0), s.at(0, b, 0)],
        s.n,
        tier ? GAP : MIX,
      );
    }
    const rows = [0, 22, 44, 44][tier],
      bays = tier > 1 ? 7 : 4;
    for (let r = 0; r < rows; r++) {
      const h = (TOP - FOOT) / rows,
        a = FOOT + h * (r + 0.1),
        b = a + h * 0.68,
        e = tier > 1 ? 0.08 : 0.14;
      face(out, 'panel', [s.at(0, a, e), s.at(1, a, e), s.at(1, b, e), s.at(0, b, e)], s.n, GOLD);
      if (tier === 3)
        for (let k = 0; k < bays; k++)
          for (let d = 0; d < 4; d++) {
            const f = (k + 0.17 + d * 0.22) / bays,
              w = 0.055 / bays,
              p = a + (b - a) * 0.22,
              q = a + (b - a) * 0.78;
            face(
              out,
              'paint',
              [
                s.at(f - w, p, 0.12),
                s.at(f + w, p, 0.12),
                s.at(f + w, q, 0.12),
                s.at(f - w, q, 0.12),
              ],
              s.n,
              DOT,
            );
          }
    }
    if (tier)
      for (let k = 0; k <= bays; k++) {
        const n = tier > 1 ? 7 : 4,
          e = 0.24,
          w = (y) => (tier > 1 ? 0.09 : 0.14) / (s === front ? halfX(y) - INNER : halfZ(y) - SIDE);
        for (let i = 0; i < n; i++) {
          const a = level(i, n),
            b = level(i + 1, n),
            at = (d, y, o) => s.at(k / bays + (k ? (k === bays ? d - 1 : d) : d + 1) * w(y), y, o);
          face(out, 'trim', [at(-1, a, e), at(1, a, e), at(1, b, e), at(-1, b, e)], s.n, RIB);
          for (const d of [-1, 1])
            if (tier > 1 || (d > 0 && k === bays))
              face(
                out,
                'trim',
                [at(d, a, 0), at(d, a, e), at(d, b, e), at(d, b, 0)],
                d > 0 ? s.a : minus(s.a),
                RIB,
              );
        }
      }
  }
  for (let i = 0; i < steps; i++) {
    const a = level(i, steps),
      b = level(i + 1, steps),
      x = CX + sx * INNER,
      z = CZ + sz * SIDE;
    face(
      out,
      'panel',
      [
        [x, a, z],
        [x, a, CZ + sz * halfZ(a)],
        [x, b, CZ + sz * halfZ(b)],
        [x, b, z],
      ],
      [-sx, 0, 0],
      BROWN,
    );
    face(
      out,
      'panel',
      [
        [x, a, z],
        [CX + sx * halfX(a), a, z],
        [CX + sx * halfX(b), b, z],
        [x, b, z],
      ],
      [0, 0, -sz],
      BROWN,
    );
  }
  const xs = [CX + sx * (INNER - 0.1), CX + sx * (halfX(TOP) + 0.3)].sort((p, q) => p - q);
  const zs = [CZ + sz * (SIDE - 0.1), CZ + sz * (halfZ(TOP) + 0.3)].sort((p, q) => p - q);
  block(out, 'trim', [...xs, ...zs], TOP - 0.05, TOP + 0.3, RIB, { under: true });
  if (tier)
    for (const x of [6.4, 14.6])
      for (const z of [6.4, 13.6]) {
        const px = CX + sx * x,
          pz = CZ + sz * z;
        block(out, 'trim', [px - 0.28, px + 0.28, pz - 0.28, pz + 0.28], TOP + 0.3, 28.1, RIB, {
          top: false,
        });
      }
  if (sz < 0) return;
  // Glazed green foot of the two front legs, between pale edges, sloping out to the mapped line.
  const F = (f, y, e = 0) => [CX + sx * (INNER + (slopeX(y) - INNER) * f), y, CZ + slopeZ(y) + e];
  const S = (z, y, e = 0) => [CX + sx * (slopeX(y) + e), y, z];
  for (const [a, b] of [
    [BASE, 0],
    [0, FOOT],
  ]) {
    const lo = Math.max(a, 0);
    const P = (f, y, e) => {
      const q = F(f, Math.max(y, 0), e);
      q[1] = y;
      return q;
    };
    face(out, 'trim', [P(0, a), P(1, a), P(1, b), P(0, b)], [0, 0, 1], PLINTH);
    const back = 27,
      Z = (y) => CZ + slopeZ(Math.max(y, 0));
    const Q = (z, y) => {
      const q = S(z, Math.max(y, 0));
      q[1] = y;
      return q;
    };
    face(out, 'trim', [Q(back, a), Q(Z(a), a), Q(Z(b), b), Q(back, b)], [sx, 0, 0], PLINTH);
    const x = CX + sx * INNER;
    face(
      out,
      'trim',
      [
        [x, a, back],
        [x, a, Z(a)],
        [x, b, Z(b)],
        [x, b, back],
      ],
      [-sx, 0, 0],
      CREAM,
    );
    if (tier && lo === 0 && b > 0)
      for (const [p, q] of [
        [0, 0.028],
        [0.972, 1],
      ])
        face(
          out,
          'trim',
          [P(p, 0, 0.1), P(q, 0, 0.1), P(q, b, 0.1), P(p, b, 0.1)],
          [0, 0, 1],
          CREAM,
        );
  }
  const x0 = CX + sx * INNER,
    x1 = CX + sx * slopeX(FOOT),
    zf = CZ + slopeZ(FOOT);
  face(
    out,
    'trim',
    [
      [x0, FOOT, 27],
      [x1, FOOT, 27],
      [x1, FOOT, zf],
      [x0, FOOT, zf],
    ],
    [0, 1, 0],
    CREAM,
  );
}

/** Glazed storeys between the legs: a bridge over the open passage and a bay in each side gap. */
function core(out, tier) {
  const y0 = 13.6,
    y1 = 25.2,
    x0 = CX - INNER,
    x1 = CX + INNER,
    zf = CZ + 3,
    zb = CZ - 3;
  for (const [z, d] of [
    [zf, 1],
    [zb, -1],
  ]) {
    face(
      out,
      'glass',
      [
        [x0, y0 + 1.3, z],
        [x1, y0 + 1.3, z],
        [x1, y1, z],
        [x0, y1, z],
      ],
      [0, 0, d],
      GLASS,
    );
    face(
      out,
      'trim',
      [
        [x0, y0, z],
        [x1, y0, z],
        [x1, y0 + 1.3, z],
        [x0, y0 + 1.3, z],
      ],
      [0, 0, d],
      FASCIA,
    );
    if (tier > 1) {
      for (let i = 0; i <= 6; i++) {
        const x = x0 + 0.1 + ((x1 - x0 - 0.2) * i) / 6;
        block(out, 'paint', [x - 0.05, x + 0.05, z - 0.06, z + 0.06], y0 + 1.3, y1, MULLION, {
          top: false,
        });
      }
      for (let i = 1; i < 7; i++) {
        const y = y0 + 1.3 + ((y1 - y0 - 1.3) * i) / 7;
        const thick = i === 3 ? 0.3 : 0.05;
        block(out, 'paint', [x0, x1, z - 0.09, z + 0.09], y - thick, y + thick, MULLION, {
          under: true,
        });
      }
    }
  }
  face(
    out,
    'panel',
    [
      [x0, y0, zb],
      [x1, y0, zb],
      [x1, y0, zf],
      [x0, y0, zf],
    ],
    [0, -1, 0],
    BROWN,
  );
  face(
    out,
    'roof',
    [
      [x0, y1, zb],
      [x1, y1, zb],
      [x1, y1, zf],
      [x0, y1, zf],
    ],
    [0, 1, 0],
    ROOF,
  );
  for (const s of [-1, 1]) {
    const xi = CX + s * INNER,
      xo = CX + s * 13,
      za = CZ - SIDE,
      zc = CZ + SIDE;
    face(
      out,
      'glass',
      [
        [xo, DECK, za],
        [xo, DECK, zc],
        [xo, y1, zc],
        [xo, y1, za],
      ],
      [s, 0, 0],
      GLASS,
    );
    face(
      out,
      'glass',
      [
        [xi, DECK, za],
        [xi, DECK, zc],
        [xi, y1, zc],
        [xi, y1, za],
      ],
      [-s, 0, 0],
      GLASS,
    );
    face(
      out,
      'roof',
      [
        [xi, y1, za],
        [xo, y1, za],
        [xo, y1, zc],
        [xi, y1, zc],
      ],
      [0, 1, 0],
      ROOF,
    );
    if (tier > 1)
      for (let i = 0; i < 5; i++) {
        const y = DECK + 3.6 * i;
        block(
          out,
          'panel',
          [Math.min(xo, xo + s * 0.3), Math.max(xo, xo + s * 0.3), za, zc],
          y,
          y + 1.1,
          BROWN,
          { under: true },
        );
        for (let k = 1; k < 6; k++)
          if (y + 3.6 < y1 + 0.1) {
            const z = za + (k * (zc - za)) / 6;
            block(
              out,
              'paint',
              [Math.min(xo, xo + s * 0.12), Math.max(xo, xo + s * 0.12), z - 0.07, z + 0.07],
              y + 1.1,
              y + 3.6,
              MULLION,
              { top: false },
            );
          }
      }
  }
}

/** Open canopy: bands of pale louvres over purlins, curled up at both ends, with a round opening in the middle. */
function canopy(out, tier) {
  const Y = 28.35,
    FLAT = 17.1,
    D = 18.6,
    R = 3.7,
    T = 0.2;
  const arc = [2, 3, 5, 5][tier],
    curl = [];
  for (let i = 0; i <= arc; i++) {
    const a = (i / arc) * 1.35;
    curl.push([FLAT + 2.35 * Math.sin(a), Y + 2.35 * (1 - Math.cos(a))]);
  }
  const bands = [1, 8, 16, 16][tier],
    gap = tier ? [0, 0.4, 0.26, 0.26][tier] : 0;
  const slab = (pts, want, color = LATTICE) => face(out, 'trim', pts, want, color);
  for (let k = 0; k < bands; k++) {
    const a = -D + (2 * D * k) / bands + gap / 2,
      b = -D + (2 * D * (k + 1)) / bands - gap / 2,
      ya = Y,
      yb = Y + T;
    const cuts = tier ? [a, b] : [-D, -R, -R / 2, 0, R / 2, R, D];
    for (let c = 0; c + 1 < cuts.length; c++) {
      const za = cuts[c],
        zb = cuts[c + 1],
        h = (z) => (Math.abs(z) < R ? Math.sqrt(R * R - z * z) : 0),
        ha = h(za),
        hb = h(zb);
      // The ceiling is yellow over the front legs and the passage; the overhangs and the rear are pale.
      const parts = [[yb, 1, 0, FLAT, LATTICE]];
      if (za + zb > -18) parts.push([ya, -1, 0, 13.6, YELLOW], [ya, -1, 13.6, FLAT, LATTICE]);
      else parts.push([ya, -1, 0, FLAT, LATTICE]);
      for (const s of [-1, 1])
        for (const [y, d, from, to, color] of parts)
          slab(
            [
              [s * (from || ha), za],
              [s * to, za],
              [s * to, zb],
              [s * (from || hb), zb],
            ].map(([x, z]) => [CX + x, y, CZ + z]),
            [0, d, 0],
            color,
          );
      // Long edges of the band, seen through the gaps.
      if (tier)
        for (const s of [-1, 1])
          for (const [z, x, d] of [
            [za, ha, -1],
            [zb, hb, 1],
          ])
            slab(
              [
                [CX + s * x, ya, CZ + z],
                [CX + s * FLAT, ya, CZ + z],
                [CX + s * FLAT, yb, CZ + z],
                [CX + s * x, yb, CZ + z],
              ],
              [0, 0, d],
            );
    }
    for (const s of [-1, 1])
      for (let i = 0; i < arc; i++) {
        const [p, q] = [curl[i], curl[i + 1]],
          n = [q[1] - p[1], -(q[0] - p[0])],
          l = Math.hypot(...n),
          u = [(n[0] / l) * T, (n[1] / l) * T];
        const P = (c, z, o) => [CX + s * (c[0] - u[0] * o), c[1] - u[1] * o, CZ + z];
        slab([P(p, a, 0), P(q, a, 0), P(q, b, 0), P(p, b, 0)], [s * n[0], n[1], 0]);
        slab([P(p, a, 1), P(q, a, 1), P(q, b, 1), P(p, b, 1)], [-s * n[0], -n[1], 0]);
        if (tier > 1)
          for (const [z, d] of [
            [a, -1],
            [b, 1],
          ])
            slab([P(p, z, 0), P(q, z, 0), P(q, z, 1), P(p, z, 1)], [0, 0, d]);
      }
  }
  for (const s of [-1, 1]) {
    const z = CZ + s * (D + 0.15);
    block(
      out,
      'trim',
      [CX - FLAT - 0.4, CX + FLAT + 0.4, z - 0.15, z + 0.15],
      Y - 0.05,
      Y + 0.65,
      RIB,
      { under: true },
    );
    const [x, y] = curl[arc];
    if (tier)
      block(
        out,
        'trim',
        [CX + s * x - 0.12, CX + s * x + 0.12, CZ - D - 0.3, CZ + D + 0.3],
        y - 0.12,
        y + 0.12,
        RIB,
        { under: true },
      );
  }
  if (!tier) return;
  for (let i = -4; i <= 4; i++) {
    const x = i * 3.9,
      h = Math.abs(x) < R ? Math.sqrt(R * R - x * x) : 0;
    for (const [a, b] of h
      ? [
          [-D, -h],
          [h, D],
        ]
      : [[-D, D]])
      block(
        out,
        'paint',
        [CX + x - 0.12, CX + x + 0.12, CZ + a, CZ + b],
        Y - 0.32,
        Y - 0.02,
        PURLIN,
        { under: true, top: false },
      );
  }
  const n = tier > 1 ? 20 : 12;
  for (let i = 0; i < n; i++) {
    const at = (k, r, y) => [
      CX + r * Math.cos((2 * Math.PI * k) / n),
      y,
      CZ + r * Math.sin((2 * Math.PI * k) / n),
    ];
    const m = at(i + 0.5, 1, 0),
      w = [m[0] - CX, 0, m[2] - CZ],
      r = R + 0.05,
      q = R - 0.15;
    face(
      out,
      'paint',
      [at(i, q, Y - 0.34), at(i + 1, q, Y - 0.34), at(i + 1, q, Y + 0.3), at(i, q, Y + 0.3)],
      minus(w),
      PURLIN,
    );
    face(
      out,
      'paint',
      [at(i, q, Y - 0.34), at(i + 1, q, Y - 0.34), at(i + 1, r, Y - 0.34), at(i, r, Y - 0.34)],
      [0, -1, 0],
      PURLIN,
    );
    face(
      out,
      'paint',
      [
        at(i, r + 0.1, Y + 0.3),
        at(i + 1, r + 0.1, Y + 0.3),
        at(i + 1, q, Y + 0.3),
        at(i, q, Y + 0.3),
      ],
      [0, 1, 0],
      PURLIN,
    );
  }
}

/** Low wings on the mapped outline: a band of windows under a deep pale roof edge, courts, and a set-back storey at each end. */
function wings(out, tier) {
  const ring = outwardRing(OUTLINE),
    n = ring.length,
    dir = ring.map((a, i) => {
      const b = ring[(i + 1) % n],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l];
    });
  const E = 0.5,
    edge = ring.map((p, i) => {
      const a = dir[(i + n - 1) % n],
        b = dir[i],
        c = a[0] * b[1] - a[1] * b[0];
      if (Math.abs(c) < 0.05) return [p[0] - b[1] * E, p[1] + b[0] * E];
      const na = [-a[1], a[0]],
        nb = [-b[1], b[0]];
      return [
        p[0] + ((na[0] + nb[0]) * E) / (1 + na[0] * nb[0] + na[1] * nb[1]),
        p[1] + ((na[1] + nb[1]) * E) / (1 + na[0] * nb[0] + na[1] * nb[1]),
      ];
    });
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n],
      [dx, dz, l] = dir[i],
      w = [-dz, 0, dx],
      A = edge[i],
      B = edge[(i + 1) % n];
    const wall = (p, q, y0, y1, slot, c, e = 0) =>
      face(
        out,
        slot,
        [
          [p[0] + w[0] * e, y0, p[1] + w[2] * e],
          [q[0] + w[0] * e, y0, q[1] + w[2] * e],
          [q[0] + w[0] * e, y1, q[1] + w[2] * e],
          [p[0] + w[0] * e, y1, p[1] + w[2] * e],
        ],
        w,
        c,
      );
    wall(a, b, BASE, tier ? SOFFIT : DECK, 'trim', WALL);
    if (!tier) {
      if (l > 8) wall([a[0] + dx, a[1] + dz], [b[0] - dx, b[1] - dz], 3.9, 5.7, 'glass', DARK, 0.1);
      return;
    }
    wall(A, B, SOFFIT, DECK, 'trim', CREAM);
    face(
      out,
      'trim',
      [
        [a[0], SOFFIT, a[1]],
        [b[0], SOFFIT, b[1]],
        [B[0], SOFFIT, B[1]],
        [A[0], SOFFIT, A[1]],
      ],
      [0, -1, 0],
      CREAM,
    );
    if (l < 3) return;
    const panes = tier > 1 ? Math.max(1, Math.round((l - 0.8) / 2)) : 1,
      step = (l - 0.8) / panes;
    for (let k = 0; k < panes; k++) {
      const p = 0.4 + step * k + (tier > 1 ? 0.14 : 0),
        q = 0.4 + step * (k + 1) - (tier > 1 ? 0.14 : 0),
        at = (t) => [a[0] + dx * t, a[1] + dz * t];
      wall(at(p), at(q), 3.9, 5.7, 'glass', DARK, 0.05);
    }
  });
  const cap = tier ? edge : ring,
    courts = tier ? COURTS : [],
    flat = [
      ...cap,
      ...courts.flatMap(([x0, z0, x1, z1]) => [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ]),
    ];
  const index = earcut(
    flat.flat(),
    courts.map((_, i) => cap.length + i * 4),
  );
  for (let i = 0; i < index.length; i += 3)
    face(
      out,
      'roof',
      index.slice(i, i + 3).map((k) => [flat[k][0], DECK, flat[k][1]]),
      [0, 1, 0],
      ROOF,
    );
  for (const [x0, z0, x1, z1] of courts) {
    for (const [p, q, w] of [
      [
        [x0, z0],
        [x1, z0],
        [0, 0, 1],
      ],
      [
        [x1, z1],
        [x0, z1],
        [0, 0, -1],
      ],
      [
        [x0, z1],
        [x0, z0],
        [1, 0, 0],
      ],
      [
        [x1, z0],
        [x1, z1],
        [-1, 0, 0],
      ],
    ]) {
      const at = (c, y, e) => [c[0] + w[0] * e, y, c[1] + w[2] * e];
      face(out, 'trim', [at(p, 3.2, 0), at(q, 3.2, 0), at(q, DECK, 0), at(p, DECK, 0)], w, WALL);
      if (tier > 1) {
        const m = (c, o) => c.map((v, j) => v + (o[j] - v) * 0.08);
        face(
          out,
          'glass',
          [
            at(m(p, q), 3.9, 0.05),
            at(m(q, p), 3.9, 0.05),
            at(m(q, p), 5.7, 0.05),
            at(m(p, q), 5.7, 0.05),
          ],
          w,
          DARK,
        );
      }
    }
    face(
      out,
      'roof',
      [
        [x0, 3.2, z0],
        [x1, 3.2, z0],
        [x1, 3.2, z1],
        [x0, 3.2, z1],
      ],
      [0, 1, 0],
      WALL,
    );
  }
  for (const [x0, x1] of [
    [-67.3, -49.6],
    [50.4, 68.8],
  ]) {
    const b = [x0, x1, -21.4, 19.4];
    block(out, 'trim', b, DECK, 9.6, WALL, { top: false });
    block(out, 'trim', [x0 - 1.2, x1 + 1.2, b[2] - 1.2, b[3] + 1.2], 9.55, 10.4, CREAM, {
      under: true,
      top: false,
    });
    face(
      out,
      'roof',
      [
        [x0 - 1.2, 10.4, b[2] - 1.2],
        [x1 + 1.2, 10.4, b[2] - 1.2],
        [x1 + 1.2, 10.4, b[3] + 1.2],
        [x0 - 1.2, 10.4, b[3] + 1.2],
      ],
      [0, 1, 0],
      ROOF,
    );
    if (tier)
      for (const [z, d] of [
        [b[3], 1],
        [b[2], -1],
      ])
        for (let k = 0; k < 6; k++) {
          const w = (x1 - x0 - 1) / 6,
            p = x0 + 0.5 + w * k + 0.2,
            q = p + w - 0.4;
          face(
            out,
            'glass',
            [
              [p, 7.6, z + d * 0.05],
              [q, 7.6, z + d * 0.05],
              [q, 9.1, z + d * 0.05],
              [p, 9.1, z + d * 0.05],
            ],
            [0, 0, d],
            DARK,
          );
        }
    if (tier)
      for (const [x, d] of [
        [x1, 1],
        [x0, -1],
      ])
        for (let k = 0; k < 12; k++) {
          const w = (b[3] - b[2] - 1) / 12,
            p = b[2] + 0.5 + w * k + 0.2,
            q = p + w - 0.4;
          face(
            out,
            'glass',
            [
              [x + d * 0.05, 7.6, p],
              [x + d * 0.05, 7.6, q],
              [x + d * 0.05, 9.1, q],
              [x + d * 0.05, 9.1, p],
            ],
            [d, 0, 0],
            DARK,
          );
        }
  }
}

/** Porch between the front legs: a pale lintel with the arms over a dark entrance, a deck with a glass rail above. */
function porch(out, tier) {
  const x0 = CX - INNER,
    x1 = CX + INNER;
  face(
    out,
    'glass',
    [
      [x0, BASE, 33],
      [x1, BASE, 33],
      [x1, 4.6, 33],
      [x0, 4.6, 33],
    ],
    [0, 0, 1],
    DARK,
  );
  face(
    out,
    'trim',
    [
      [x0, 4.6, 40.3],
      [x1, 4.6, 40.3],
      [x1, 5.95, 40.3],
      [x0, 5.95, 40.3],
    ],
    [0, 0, 1],
    CREAM,
  );
  face(
    out,
    'roof',
    [
      [x0, 5.95, 27.5],
      [x1, 5.95, 27.5],
      [x1, 5.95, 40.3],
      [x0, 5.95, 40.3],
    ],
    [0, 1, 0],
    ROOF,
  );
  face(
    out,
    'trim',
    [
      [x0, 4.6, 33],
      [x1, 4.6, 33],
      [x1, 4.6, 40.3],
      [x0, 4.6, 40.3],
    ],
    [0, -1, 0],
    WALL,
  );
  if (!tier) return;
  block(out, 'glass', [x0, x1, 39.6, 39.68], 5.95, 7.1, GLASS);
  if (tier < 2) return;
  const n = 8,
    r = 0.62;
  for (let i = 0; i < n; i++) {
    const p = (k) => [
      CX + r * Math.cos((2 * Math.PI * k) / n),
      5.28 + r * 0.95 * Math.sin((2 * Math.PI * k) / n),
      40.38,
    ];
    face(out, 'paint', [[CX, 5.28, 40.38], p(i), p(i + 1)], [0, 0, 1], ARMS);
  }
  for (const x of [x0 + 2.4, CX, x1 - 2.4])
    block(out, 'paint', [x - 0.12, x + 0.12, 33, 33.15], 0, 4.6, CREAM, { top: false });
}

function build(out, tier) {
  wings(out, tier);
  porch(out, tier);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) leg(out, sx, sz, tier);
  core(out, tier);
  canopy(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
