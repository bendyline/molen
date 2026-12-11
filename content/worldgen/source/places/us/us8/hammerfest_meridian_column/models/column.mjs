import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  sphere,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.83 },
  shaft: { slot: 'wall', graph: 'stone_granite', roughness: 0.37 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.67, metallic: 0.63 },
  gold: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.59, metallic: 0.7 },
};
const c = palette({
  base: 'b59a89',
  shaft: '8b6b5e',
  green: '687f73',
  dark: '465f54',
  light: '81988b',
  gold: 'd2af59',
});
const tau = Math.PI * 2;
function lathe(out, slot, profile, color, n) {
  const rings = profile.map(([y, r]) =>
    Array.from({ length: n }, (_, i) => [
      Math.cos((-i / n) * tau) * r,
      y,
      Math.sin((-i / n) * tau) * r,
    ]),
  );
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        p = [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]],
        r = (profile[j - 1][1] + profile[j][1]) / 2;
      out.addQuad(
        slot,
        'metric:uv',
        p,
        normalFor(...p),
        [
          [(i / n) * tau * r, profile[j - 1][0]],
          [((i + 1) / n) * tau * r, profile[j - 1][0]],
          [((i + 1) / n) * tau * r, profile[j][0]],
          [(i / n) * tau * r, profile[j][0]],
        ],
        color,
      );
    }
  for (const [ring, norm] of [
    [rings[0], [0, -1, 0]],
    [rings.at(-1), [0, 1, 0]],
  ])
    face(out, slot, ring, norm, color);
}
function square(out, low, high, r0, r1, color) {
  const ring = (y, r) => [
    [-r, y, -r],
    [-r, y, r],
    [r, y, r],
    [r, y, -r],
  ];
  loft(out, 'base', [ring(low, r0), ring(high, r1)], color);
}
const glyph = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.2, 0.42, 0.8, 0.42],
  ],
  B: [
    [0, 0, 0, 1],
    [0, 1, 0.8, 1],
    [0.8, 1, 1, 0.75],
    [1, 0.75, 0.7, 0.52],
    [0.7, 0.52, 0, 0.52],
    [0.7, 0.52, 1, 0.25],
    [1, 0.25, 0.8, 0],
    [0.8, 0, 0, 0],
  ],
  C: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  D: [
    [0, 0, 0, 1],
    [0, 1, 0.7, 1],
    [0.7, 1, 1, 0.75],
    [1, 0.75, 1, 0.25],
    [1, 0.25, 0.7, 0],
    [0.7, 0, 0, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.8, 0.5],
    [0, 0, 1, 0],
  ],
  F: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.8, 0.5],
  ],
  G: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 0.5],
    [1, 0.5, 0.5, 0.5],
  ],
  H: [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 0.5, 1, 0.5],
  ],
  I: [
    [0.5, 0, 0.5, 1],
    [0, 0, 1, 0],
    [0, 1, 1, 1],
  ],
  J: [
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
  ],
  K: [
    [0, 0, 0, 1],
    [0, 0.5, 1, 1],
    [0, 0.5, 1, 0],
  ],
  L: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.45],
    [0.5, 0.45, 1, 1],
    [1, 1, 1, 0],
  ],
  N: [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  O: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
  ],
  P: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0.5],
    [1, 0.5, 0, 0.5],
  ],
  Q: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
    [0.5, 0.3, 1, -0.1],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0.5],
    [1, 0.5, 0, 0.5],
    [0.5, 0.5, 1, 0],
  ],
  S: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
    [1, 0.5, 1, 0],
    [1, 0, 0, 0],
  ],
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  U: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 1],
  ],
  V: [
    [0, 1, 0.5, 0],
    [0.5, 0, 1, 1],
  ],
  W: [
    [0, 1, 0.25, 0],
    [0.25, 0, 0.5, 0.5],
    [0.5, 0.5, 0.75, 0],
    [0.75, 0, 1, 1],
  ],
  X: [
    [0, 0, 1, 1],
    [0, 1, 1, 0],
  ],
  Y: [
    [0, 1, 0.5, 0.5],
    [1, 1, 0.5, 0.5],
    [0.5, 0.5, 0.5, 0],
  ],
  Z: [
    [0, 1, 1, 1],
    [1, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  0: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
  ],
  1: [[0.5, 0, 0.5, 1]],
  2: [
    [0, 1, 1, 1],
    [1, 1, 1, 0.5],
    [1, 0.5, 0, 0.5],
    [0, 0.5, 0, 0],
    [0, 0, 1, 0],
  ],
  3: [
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [0, 0.5, 1, 0.5],
    [0, 0, 1, 0],
  ],
  4: [
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
    [1, 1, 1, 0],
  ],
  5: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
    [1, 0.5, 1, 0],
    [1, 0, 0, 0],
  ],
  6: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 0.5],
    [1, 0.5, 0, 0.5],
  ],
  7: [
    [0, 1, 1, 1],
    [1, 1, 0.2, 0],
  ],
  8: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
    [0, 0.5, 1, 0.5],
  ],
  9: [
    [1, 0, 1, 1],
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
  ],
};
function inscription(out, rows, phase) {
  rows.forEach((word, row) => {
    const y = 2.47 - row * 0.075,
      h = 0.034,
      advance = Math.min(0.023, 0.65 / word.length),
      width = word.length * advance;
    const at = (u, v) => {
      const a = phase + (u - width / 2) / 0.251,
        r = 0.279 - (y + v - 0.97) * 0.026 + 0.0016;
      return [Math.sin(a) * r, y + v, Math.cos(a) * r];
    };
    for (let i = 0; i < word.length; i++)
      for (const [x0, y0, x1, y1] of glyph[word[i]] ?? []) {
        const a = [i * advance + x0 * advance * 0.75, y0 * h],
          b = [i * advance + x1 * advance * 0.75, y1 * h],
          len = Math.hypot(b[0] - a[0], b[1] - a[1]),
          d = [(-(b[1] - a[1]) / len) * 0.0012, ((b[0] - a[0]) / len) * 0.0012];
        const p = [
          [a[0] + d[0], a[1] + d[1]],
          [a[0] - d[0], a[1] - d[1]],
          [b[0] - d[0], b[1] - d[1]],
          [b[0] + d[0], b[1] + d[1]],
        ].map((q) => at(...q));
        face(out, 'gold', p, [Math.sin(phase), 0, Math.cos(phase)], c.gold);
      }
  });
}
function build(out, tier) {
  // Granitic mineral grain is millimetric; use a finer repeat than architectural stone cladding.
  const sink = out,
    scale = 8;
  const uv = (p, n) =>
    Math.abs(n[1]) > 0.98
      ? [p[0] * scale, p[2] * scale]
      : [(p[0] * n[2] - p[2] * n[0]) * scale, p[1] * scale];
  out = {
    ...sink,
    addQuad(slot, ref, p, n, v, c) {
      sink.addQuad(
        slot,
        ['base', 'shaft'].includes(slot) ? 'metric:uv' : ref,
        p,
        n,
        ['base', 'shaft'].includes(slot)
          ? ref === 'metric:uv'
            ? v.map((q) => q.map((x) => x * scale))
            : p.map((q) => uv(q, n))
          : v,
        c,
      );
    },
    addConvexPolygon(slot, ref, p, n, v, c) {
      if (['base', 'shaft'].includes(slot)) {
        for (let i = 1; i < p.length - 1; i++) {
          const points = [p[0], p[i], p[i + 1]];
          sink.addTriangle(
            slot,
            'metric:uv',
            points,
            n,
            points.map((q) => uv(q, n)),
            c,
          );
        }
      } else sink.addConvexPolygon(slot, ref, p, n, v, c);
    },
  };
  const n = [12, 24, 48, 72][tier];
  square(out, -0.16, 0.28, 1.02, 1.02, c.base);
  square(out, 0.28, 0.5, 0.63, 0.63, c.base);
  square(out, 0.5, 0.66, 0.63, 0.48, c.base);
  square(out, 0.66, 0.83, 0.48, 0.48, c.base);
  square(out, 0.83, 0.88, 0.48, 0.42, c.base);
  lathe(
    out,
    'base',
    [
      [0.85, 0.35],
      [0.88, 0.33],
      [0.94, 0.31],
      [0.98, 0.28],
    ],
    c.base,
    n,
  );
  lathe(
    out,
    'shaft',
    [
      [0.97, 0.279],
      [2.63, 0.236],
    ],
    c.shaft,
    n,
  );
  lathe(
    out,
    'base',
    [
      [0.94, 0.28],
      [0.955, 0.295],
      [0.98, 0.298],
      [0.998, 0.28],
    ],
    c.base,
    n,
  );
  lathe(
    out,
    'bronze',
    [
      [2.62, 0.244],
      [2.64, 0.263],
      [2.67, 0.267],
      [2.69, 0.247],
      [2.99, 0.26],
      [3.03, 0.35],
    ],
    c.dark,
    n,
  );
  // The four corners point north, east, south and west. Each has its own face corbel.
  const corner = Math.PI / 4;
  const rotate = (p, a) => [
    p[0] * Math.cos(a) + p[2] * Math.sin(a),
    p[1],
    -p[0] * Math.sin(a) + p[2] * Math.cos(a),
  ];
  const caps = [
    [-0.37, 3.03, -0.37],
    [-0.37, 3.03, 0.37],
    [0.37, 3.03, 0.37],
    [0.37, 3.03, -0.37],
  ];
  loft(
    out,
    'bronze',
    [caps, caps.map((p) => [p[0], 3.16, p[2]])].map((r) => r.map((p) => rotate(p, corner))),
    c.light,
  );
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      at = (p) => rotate(p, a),
      r = tier ? 12 : 6;
    sphere(out, 'bronze', at([0, 3.175, 0.39]), [0.105, 0.135, 0.105], c.light, r, tier ? 6 : 4);
    const prof = [
        [2.69, 0.24],
        [2.72, 0.34],
        [2.84, 0.34],
        [2.99, 0.44],
        [3.04, 0.44],
      ],
      w = 0.06;
    for (let j = 1; j < prof.length; j++) {
      const [y0, z0] = prof[j - 1],
        [y1, z1] = prof[j];
      face(
        out,
        'bronze',
        [at([-w, y0, z0]), at([w, y0, z0]), at([w, y1, z1]), at([-w, y1, z1])],
        at([0, 0, 1]),
        c.green,
      );
      for (const s of [-1, 1])
        face(
          out,
          'bronze',
          [at([s * w, y0, 0.22]), at([s * w, y0, z0]), at([s * w, y1, z1]), at([s * w, y1, 0.22])],
          at([s, 0, 0]),
          c.green,
        );
    }
    if (tier > 0) {
      sphere(out, 'bronze', at([0, 2.94, 0.433]), [0.057, 0.073, 0.038], c.light, 12, 8);
      sphere(out, 'bronze', at([0, 2.94, 0.468]), [0.017, 0.026, 0.022], c.green, 8, 6);
      beam(
        out,
        'bronze',
        at([-0.026, 2.969, 0.467]),
        at([0.026, 2.969, 0.467]),
        0.007,
        0.007,
        c.dark,
      );
      beam(
        out,
        'bronze',
        at([-0.019, 2.907, 0.466]),
        at([0.019, 2.907, 0.466]),
        0.006,
        0.006,
        c.dark,
      );
    }
  }
  sphere(
    out,
    'bronze',
    [0, 3.5, 0],
    [0.38, 0.38, 0.38],
    c.dark,
    n,
    tier === 0 ? 6 : tier === 1 ? 12 : 24,
  );
  if (tier > 0) {
    const point = (a, b, r = 0.382) => [
      Math.cos(b) * Math.sin(a) * r,
      3.5 + Math.sin(b) * r,
      Math.cos(b) * Math.cos(a) * r,
    ];
    const parallels = tier === 1 ? [0] : [-Math.PI / 3, 0, Math.PI / 3],
      meridians = tier === 1 ? 4 : 8,
      divisions = tier === 1 ? 8 : 16;
    for (const b of parallels)
      for (let i = 0; i < n; i++)
        beam(
          out,
          'bronze',
          point((i / n) * tau, b),
          point(((i + 1) / n) * tau, b),
          0.003,
          0.003,
          c.green,
        );
    for (let a = 0; a < meridians; a++)
      for (let i = 0; i < divisions; i++)
        beam(
          out,
          'bronze',
          point((a / meridians) * tau, -Math.PI / 2 + 0.04 + (i / divisions) * (Math.PI - 0.08)),
          point(
            (a / meridians) * tau,
            -Math.PI / 2 + 0.04 + ((i + 1) / divisions) * (Math.PI - 0.08),
          ),
          0.003,
          0.003,
          c.green,
        );
    beam(out, 'bronze', [0, 3.86, -0.05], [0, 3.94, -0.065], 0.008, 0.008, c.green);
    // Relief shield and an original simplified heraldic animal, without copying the sculpture.
    for (const a of [Math.PI / 4, Math.PI * 1.25]) {
      const at = (p) => rotate(p, a);
      face(
        out,
        'bronze',
        [
          [-0.1, 3.01, 0.268],
          [0.1, 3.01, 0.268],
          [0.1, 2.8, 0.268],
          [0, 2.76, 0.268],
          [-0.1, 2.8, 0.268],
        ].map(at),
        at([0, 0, 1]),
        c.green,
      );
      if (tier > 1) {
        for (const [p, q] of [
          [
            [0, 2.87, 0.277],
            [0.025, 2.95, 0.277],
          ],
          [
            [-0.065, 2.83, 0.277],
            [0.01, 2.88, 0.277],
          ],
          [
            [-0.035, 2.89, 0.277],
            [0.06, 2.9, 0.277],
          ],
          [
            [0.035, 2.85, 0.277],
            [0.055, 2.79, 0.277],
          ],
        ])
          beam(out, 'bronze', at(p), at(q), 0.016, 0.009, c.light);
        sphere(out, 'bronze', at([0.026, 2.974, 0.277]), [0.026, 0.022, 0.012], c.light, 8, 6);
      }
    }
  }
  if (tier > 1) {
    inscription(
      out,
      [
        'DET NORDLIGSTE ENDEPUNCT',
        'AF EN MERIDIANBUE PAA 25 20',
        'FRA DET NORDLIGE OCEAN',
        'TIL DONAU FLODEN',
        'IGJENNEM',
        'NORGE SVERIGE OG RUSLAND',
        'EFTER FORANSTALTNING AF',
        'HANS MAJESTAET KONG',
        'OSCAR I',
        'OG KEISERNE',
        'ALEXANDER I',
        'OG NICOLAUS I',
        'VED UAFBRUDT ARBEIDE',
        'FRA 1816 TIL 1852',
        'UDMAALT AF',
        'DE TRE NATIONERS GEOMETRER',
        'BREDE 70 40 11 3',
      ],
      Math.PI / 4,
    );
    inscription(
      out,
      [
        'TERMINUS SEPTENTRIONALIS',
        'ARCUS MERIDIANI 25 20',
        'QUEM INDE AB OCEANO ARCTICO',
        'AD FLUVIUM DANUBIUM USQUE',
        'PER NORVEGIAM SUECIAM',
        'ET ROSSIAM',
        'JUSSU ET AUSPICIIS',
        'REGIS AUGUSTISSIMI',
        'OSCARIS I',
        'ET IMPERATORUM',
        'ALEXANDRI I',
        'ATQUE NICOLAI I',
        'ANNIS 1816 AD 1852',
        'CONTINUO LABORE',
        'EMENSI SUNT',
        'TRIUM GENTIUM GEOMETRAE',
        'LATITUDO 70 40 11 3',
      ],
      Math.PI * 1.25,
    );
  }
  if (tier > 0)
    for (const z of [-1.021, 1.021])
      box(out, 'shaft', [-0.53, -0.14, z - 0.001], [-0.524, 0.277, z + 0.001], c.shaft);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
