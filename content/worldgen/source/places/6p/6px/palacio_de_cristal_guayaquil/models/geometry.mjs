import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.68 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  soffit: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.6 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  glass: {
    slot: 'window',
    localRef: 'glass:hall',
    name: 'clear hall glazing',
    roughness: 0.18,
    metallic: 0.05,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.42],
    doubleSided: true,
  },
};
const paint = rgb('a4acae'),
  post = rgb('9aa3a6'),
  white = rgb('d3d6d2'),
  sheet = rgb('b3b8b8'),
  edge = rgb('868c8f'),
  under = rgb('4a4d50'),
  truss = rgb('565b5f'),
  steel = rgb('5d646a'),
  louvre = rgb('6f6a62'),
  hole = rgb('383c40'),
  line = rgb('7f878a'),
  pane = rgb('7fa09c'),
  floor = rgb('77736d'),
  stripe = rgb('b9b5ab'),
  curb = rgb('3d4f8c'),
  stone = rgb('9b978e');

// Metres. Bays of 5 m along x; +Z faces the city; heights count from the hall floor.
const CURB = 0.2,
  FOOT = -1.8,
  END = 47.5, // last columns
  Z = 9.74, // column lines
  ZP = 12.63, // columns of the porch
  ZG = 14.37, // gable plane
  EX = 50.05, // eaves
  EZ = 12.44,
  EY = 6.92,
  RIDGE = 11.57,
  HIP = 46, // end of the ridge
  PX = 7.78, // eaves of the porch roof
  LOW = 2.26,
  HIGH = 5.39,
  GIRDER = [5.95, 6.55],
  GLASS = [18.3, 46.9, 9];

const sides = [-1, 1];
/** Planar polygon turned so that it looks along `dir`. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points,
    u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const ring =
    n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (ring.length === 3) tri(out, slot, ...ring, color);
  else if (ring.length === 4) quad4(out, slot, ...ring, color);
  else fan(out, slot, ring, color);
}
/** Roof sheet with its dark underside. */
function sheetFace(out, points, drop = 0.2) {
  face(out, 'roof', points, [0, 1, 0], sheet);
  face(
    out,
    'soffit',
    points.map(([x, y, z]) => [x, y - drop, z]),
    [0, -1, 0],
    under,
  );
}
/** Flat strip along [u, y] points on a facade, `both` for a strip seen from two sides. */
function strip(out, F, pts, w, d, color, { both = false, slot = 'iron' } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [u0, y0] = pts[i],
      [u1, y1] = pts[i + 1],
      l = Math.hypot(u1 - u0, y1 - y0);
    if (l < 1e-4) continue;
    const ou = (-(y1 - y0) / l) * (w / 2),
      oy = ((u1 - u0) / l) * (w / 2);
    const q = [
      F.P(u0 - ou, y0 - oy, d),
      F.P(u1 - ou, y1 - oy, d),
      F.P(u1 + ou, y1 + oy, d),
      F.P(u0 + ou, y0 + oy, d),
    ];
    quad4(out, slot, ...q, color);
    if (both) quad4(out, slot, ...q.slice().reverse(), color);
  }
}
/** Spiral of iron: centre, outer radius, start angle, turns (sign gives the hand). */
const spiral = (u, y, r, from, turns, steps) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps,
      a = from + turns * 2 * Math.PI * t,
      q = r * (1 - 0.78 * t);
    return [u + q * Math.cos(a), y + q * Math.sin(a)];
  });
/** Row of small upright points along a roof edge. */
function crest(out, a, b, step, h, color = edge) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    n = Math.max(1, Math.round(l / step));
  const at = (t) => a.map((v, i) => v + (b[i] - v) * t);
  for (let i = 0; i < n; i++) {
    const p = at(i / n),
      q = at((i + 1) / n),
      m = at((i + 0.5) / n);
    m[1] += h;
    tri(out, 'iron', p, q, m, color);
    tri(out, 'iron', q, p, m, color);
  }
}
/** Slender upright bar with three faces. */
function bar(out, F, u, y0, y1, w, color) {
  const p = [
    [u - w / 2, 0],
    [u + w / 2, 0],
    [u, -w * 0.87],
  ];
  for (let i = 0; i < 3; i++) {
    const [ua, da] = p[i],
      [ub, db] = p[(i + 1) % 3];
    quad4(out, 'iron', F.P(ua, y0, da), F.P(ub, y0, db), F.P(ub, y1, db), F.P(ua, y1, da), color);
  }
}

function floors(out, detail) {
  const w = 50.3,
    d = 10.55,
    p = 9.2,
    q = 13.5;
  const ring = [
    [-w, d],
    [-p, d],
    [-p, q],
    [p, q],
    [p, d],
    [w, d],
    [w, -d],
    [p, -d],
    [p, -q],
    [-p, -q],
    [-p, -d],
    [-w, -d],
  ];
  for (const [x0, x1, z0, z1] of [
    [-w, w, -d, d],
    [-p, p, d, q],
    [-p, p, -q, -d],
  ])
    face(
      out,
      'base',
      [
        [x0, 0, z0],
        [x1, 0, z0],
        [x1, 0, z1],
        [x0, 0, z1],
      ],
      [0, 1, 0],
      floor,
    );
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      halls = Math.abs(a[0]) !== Math.abs(b[0]) || Math.abs(a[0]) === w;
    const tone = detail && halls ? curb : stripe;
    quad4(
      out,
      'base',
      [a[0], -0.2, a[1]],
      [b[0], -0.2, b[1]],
      [b[0], 0, b[1]],
      [a[0], 0, a[1]],
      tone,
    );
    quad4(
      out,
      'base',
      [a[0], FOOT, a[1]],
      [b[0], FOOT, b[1]],
      [b[0], -0.2, b[1]],
      [a[0], -0.2, a[1]],
      stone,
    );
  }
  if (detail > 1)
    for (const [r0, r1, n] of [
      [7.5, 7.85, 32],
      [3.3, 3.6, 20],
    ])
      for (let i = 0; i < n; i++) {
        const at = (r, k) => [
          r * Math.cos((k * 2 * Math.PI) / n),
          0.02,
          r * Math.sin((k * 2 * Math.PI) / n),
        ];
        face(out, 'base', [at(r0, i), at(r1, i), at(r1, i + 1), at(r0, i + 1)], [0, 1, 0], stripe);
      }
}

function roofs(out, detail) {
  const top = [0, RIDGE, 0],
    h = 0.16;
  for (const s of sides) {
    const peak = [s * HIP, RIDGE, 0];
    sheetFace(out, [peak, [s * EX, EY, EZ], [s * EX, EY, -EZ]]);
    for (const t of sides) {
      const corner = [s * EX, EY, t * EZ],
        valley = [s * PX, EY, t * EZ];
      sheetFace(out, [top, peak, corner, valley]);
      sheetFace(out, [top, valley, [s * PX, EY, t * (ZG + 0.15)], [0, RIDGE, t * (ZG + 0.15)]]);
      // Edge boards of the eaves.
      const F = t > 0 ? facade([0, EZ], [1, 0]) : facade([0, -EZ], [-1, 0]),
        a = s * t * PX,
        b = s * t * EX;
      fbox(out, 'iron', F, Math.min(a, b), Math.max(a, b), 6.62, EY + 0.03, -0.1, 0.03, edge, {
        bottom: true,
      });
      abox(
        out,
        'iron',
        [Math.min(s * PX, s * (PX - 0.1)), 6.62, Math.min(t * EZ, t * (ZG + 0.15))],
        [Math.max(s * PX, s * (PX - 0.1)), EY + 0.03, Math.max(t * EZ, t * (ZG + 0.15))],
        edge,
      );
      if (detail) {
        const step = detail > 1 ? 0.45 : 3;
        crest(out, peak, corner, step, h);
        if (detail > 1) crest(out, [0, RIDGE, t * 5.6], [0, RIDGE, t * (ZG + 0.12)], 0.4, h);
      }
    }
    const E = s > 0 ? facade([EX, 0], [0, -1]) : facade([-EX, 0], [0, 1]);
    fbox(out, 'iron', E, -EZ, EZ, 6.62, EY + 0.03, -0.1, 0.03, edge, { bottom: true });
    if (detail) crest(out, [s * 5.6, RIDGE, 0], [s * 12, RIDGE, 0], detail > 1 ? 0.45 : 3, h);
    ventilator(out, s, detail);
  }
}

/** Raised louvre strip over the ridge of one hall. */
function ventilator(out, s, detail) {
  const x0 = 12.3,
    x1 = 43.7,
    zw = 2.21,
    ze = 2.55,
    y0 = 10.64,
    y1 = 11.64,
    yr = 12.72;
  const lo = Math.min(s * x0, s * x1),
    hi = Math.max(s * x0, s * x1);
  for (const t of sides) {
    const wall = [
      [lo, y0, t * zw],
      [hi, y0, t * zw],
      [hi, y1, t * zw],
      [lo, y1, t * zw],
    ];
    face(out, 'panel', wall, [0, 0, t], louvre);
    for (const [x, d] of [
      [s * x0, -s],
      [s * x1, s],
    ]) {
      const end = [
        [x, y0, t * zw],
        [x, RIDGE - 0.1, 0],
        [x, y1, 0],
        [x, y1, t * zw],
      ];
      face(out, 'panel', end, [d, 0, 0], louvre);
    }
  }
  const ends = [s * (x0 - 0.35), s * (x1 + 0.35)],
    ridge = [ends[0], s * (x1 - 0.9)];
  for (const t of sides) {
    face(
      out,
      'roof',
      [
        [ends[0], y1, t * ze],
        [ends[1], y1, t * ze],
        [ridge[1], yr, 0],
        [ridge[0], yr, 0],
      ],
      [0, 1, 0],
      sheet,
    );
    const F = t > 0 ? facade([0, zw], [1, 0]) : facade([0, -zw], [-1, 0]);
    if (detail) {
      const n = detail > 1 ? 19 : 10;
      for (let i = 0; i <= n; i++) {
        const u = s * t * (x0 + ((x1 - x0) * i) / n);
        strip(
          out,
          F,
          [
            [u, 10.6],
            [u, y1],
          ],
          0.14,
          0.04,
          white,
          { slot: 'panel' },
        );
      }
    }
    if (detail > 1)
      for (const y of [10.95, 11.2, 11.45])
        strip(
          out,
          F,
          [
            [s * t * x0, y],
            [s * t * x1, y],
          ].sort((a, b) => a[0] - b[0]),
          0.05,
          0.02,
          hole,
        );
  }
  face(
    out,
    'roof',
    [
      [ends[1], y1, ze],
      [ends[1], y1, -ze],
      [ridge[1], yr, 0],
    ],
    [s, 1, 0],
    sheet,
  );
  face(
    out,
    'panel',
    [
      [ends[0], y1, ze],
      [ends[0], y1, -ze],
      [ridge[0], yr, 0],
    ],
    [-s, 0, 0],
    white,
  );
  abox(out, 'iron', [Math.min(...ends), y1 - 0.08, -ze], [Math.max(...ends), y1 + 0.02, ze], edge);
  if (detail) {
    crest(out, [ridge[0], yr, 0], [ridge[1], yr, 0], detail > 1 ? 0.45 : 3, 0.15);
    for (const x of [12.8, 22.8, 32.8])
      lathe(
        out,
        'iron',
        [s * x, 0],
        [
          [yr - 0.05, 0.035, 0.035],
          [15.9, 0.02, 0.02],
        ],
        3,
        edge,
      );
  }
}

/** Porch gable with its fan window. `F` looks out, u = 0 on the axis. */
function gable(out, F, detail) {
  const half = 2.3,
    spring = 8.38,
    rise = 2.4,
    y0 = 6.66,
    slope = (RIDGE - EY) / PX;
  const rake = (u) => RIDGE - 0.06 - Math.abs(u) * slope,
    n = [8, 10, 14][detail];
  const arch = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI - (i / n) * Math.PI;
    return [half * Math.cos(a), spring + rise * Math.sin(a)];
  });
  const at = ([u, y], d = 0) => F.P(u, y, d);
  // Dark space of the porch roof behind the window.
  const back = detail ? -0.9 : -0.04;
  fan(
    out,
    'iron',
    [[-half, y0], [half, y0], ...arch.slice().reverse()].map((p) => at(p, back)),
    hole,
  );
  // Inner side of the gable, seen from under the porch.
  const inside = [at([-PX + 0.2, y0], back - 0.05), at([PX - 0.2, y0], back - 0.05)];
  if (detail)
    face(
      out,
      'soffit',
      [...inside, at([0, RIDGE - 0.3], back - 0.05)],
      [-F.normal[0], 0, -F.normal[1]],
      under,
    );
  for (const s of sides) {
    const p = [
      [s * half, y0],
      [s * (PX - 0.35), y0],
      [s * (PX - 0.35), rake(PX - 0.35)],
      [s * half, rake(half)],
    ];
    face(
      out,
      'panel',
      p.map((q) => at(q)),
      [F.normal[0], 0, F.normal[1]],
      white,
    );
    if (detail) {
      // Reveal of the opening.
      const inner = [at([s * half, y0], back), at([s * half, spring], back)];
      face(
        out,
        'panel',
        [at([s * half, y0]), at([s * half, spring]), inner[1], inner[0]],
        F.P(-s, 0).map((v, i) => v - F.P(0, 0)[i]),
        paint,
      );
    }
  }
  // Panel between the arch and the rakes.
  for (let i = 0; i < n; i++) {
    const a = arch[i],
      b = arch[i + 1];
    quad4(out, 'panel', at(a), at(b), at([b[0], rake(b[0])]), at([a[0], rake(a[0])]), white);
    if (detail) {
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - spring];
      face(
        out,
        'panel',
        [at(a), at(b), at(b, back), at(a, back)],
        F.P(-m[0], -m[1]).map((v, k) => v - F.P(0, 0)[k]),
        paint,
      );
    }
  }
  // Rake boards and crest.
  for (const s of sides) {
    const a = [0, RIDGE + 0.06],
      b = [s * (PX + 0.05), EY + 0.03],
      drop = 0.3;
    face(
      out,
      'iron',
      [at(a, 0.16), at(b, 0.16), at([b[0], b[1] - drop], 0.16), at([0, a[1] - drop], 0.16)],
      [F.normal[0], 0, F.normal[1]],
      edge,
    );
    face(
      out,
      'iron',
      [
        at([0, a[1] - drop], 0.16),
        at([b[0], b[1] - drop], 0.16),
        at([b[0], b[1] - drop], 0),
        at([0, a[1] - drop], 0),
      ],
      [0, -1, 0],
      under,
    );
    if (detail > 1) crest(out, at(a, 0.12), at(b, 0.12), 0.36, 0.17);
  }
  fbox(out, 'iron', F, -PX, PX, y0 - 0.12, y0 + 0.08, -0.1, 0.08, edge, { bottom: true });
  if (!detail) return;
  const w = detail > 1 ? 0.055 : 0.1,
    rays = detail > 1 ? 14 : 6;
  // Frame, spring bar, rays, inner ring and hub.
  strip(out, F, arch, detail > 1 ? 0.14 : 0.2, 0.03, white, { slot: 'panel' });
  strip(
    out,
    F,
    [
      [-half, spring],
      [half, spring],
    ],
    0.09,
    0.02,
    white,
    { slot: 'panel' },
  );
  for (let i = 1; i < rays; i++) {
    const a = (i / rays) * Math.PI,
      c = Math.cos(a),
      s = Math.sin(a);
    strip(
      out,
      F,
      [
        [0.4 * c, spring + 0.4 * s],
        [half * c, spring + rise * s],
      ],
      w,
      0,
      white,
      {
        slot: 'panel',
      },
    );
  }
  const arc = (r) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI - (i / n) * Math.PI;
      return [r * Math.cos(a), spring + r * 1.04 * Math.sin(a)];
    });
  if (detail > 1) strip(out, F, arc(1.75), 0.05, 0.01, white, { slot: 'panel' });
  fan(
    out,
    'panel',
    [[0.4, spring], ...arc(0.42).slice(1, -1).reverse(), [-0.4, spring]].map((p) => at(p, 0.03)),
    white,
  );
  const bars = detail > 1 ? 15 : 7;
  for (let i = 1; i < bars; i++) {
    const u = -half + (2 * half * i) / bars;
    strip(
      out,
      F,
      [
        [u, 7.2],
        [u, spring],
      ],
      w,
      0,
      white,
      { slot: 'panel' },
    );
  }
  strip(
    out,
    F,
    [
      [-half, 7.2],
      [half, 7.2],
    ],
    0.08,
    0.02,
    white,
    { slot: 'panel' },
  );
  if (detail < 2) return;
  for (let i = 0; i < 10; i++) {
    const u = -half + (2 * half * i) / 10,
      v = u + (2 * half) / 10;
    strip(
      out,
      F,
      [
        [u, 6.75],
        [v, 7.17],
      ],
      0.05,
      0,
      white,
      { slot: 'panel' },
    );
    strip(
      out,
      F,
      [
        [u, 7.17],
        [v, 6.75],
      ],
      0.05,
      0.005,
      white,
      { slot: 'panel' },
    );
  }
  for (const s of sides) {
    // Openings beside the head of the arch.
    for (const [u, y, r] of [
      [1.98, 10.02, 0.13],
      [1.35, 10.62, 0.1],
    ])
      fan(
        out,
        'iron',
        [
          [s * u - r, y],
          [s * u, y - r],
          [s * u + r, y],
          [s * u, y + r],
        ].map((p) => at(p, 0.015)),
        hole,
      );
    // Drawn frame and scrolls of the side panels.
    const m = (pts) => pts.map(([u, y]) => [s * u, y]),
      g = (pts, t = 0.05) => strip(out, F, s > 0 ? m(pts) : m(pts).reverse(), t, 0.02, line);
    g(
      [
        [2.55, 6.95],
        [6.95, 6.95],
        [2.55, rake(2.55) - 0.42],
        [2.55, 6.95],
      ],
      0.045,
    );
    g(spiral(3.62, 7.72, 0.56, 1.2, 1.4, 13));
    g([
      [3.82, 8.24],
      [4.4, 8.12],
      [4.75, 7.7],
      [4.95, 7.3],
      [5.5, 7.16],
      [6.0, 7.3],
    ]);
    g([
      [2.78, 7.2],
      [2.76, 8.1],
      [2.95, 8.75],
      [3.25, 9.0],
    ]);
    g(spiral(3.2, 8.85, 0.16, 1.3, -0.9, 5));
    g(spiral(5.85, 7.42, 0.17, -0.6, 0.9, 5));
    g([
      [4.75, 7.7],
      [4.62, 7.4],
      [4.4, 7.25],
    ]);
  }
}

function lantern(out, detail) {
  const w = 5.57,
    y0 = 9.39,
    y1 = 14.73,
    e = 6.87,
    top = 18.86;
  for (const [o, a] of [
    [
      [0, w],
      [1, 0],
    ],
    [
      [w, 0],
      [0, -1],
    ],
    [
      [0, -w],
      [-1, 0],
    ],
    [
      [-w, 0],
      [0, 1],
    ],
  ]) {
    const F = facade(o, a);
    // The walls end between the roof sheets and their undersides.
    const foot = o[0]
      ? [
          [-w, y0],
          [0, RIDGE - 0.1],
          [w, y0],
        ]
      : [
          [-w, y0],
          [-3.48, y0],
          [0, RIDGE - 0.1],
          [3.48, y0],
          [w, y0],
        ];
    for (let i = 0; i + 1 < foot.length; i++) {
      const [a0, b0] = [foot[i], foot[i + 1]];
      quad4(out, 'panel', F.P(...a0), F.P(...b0), F.P(b0[0], y1), F.P(a0[0], y1), white);
    }
    for (const [u0, u1] of [
      [-4.65, -2.95],
      [-1.86, -0.07],
      [0.07, 1.86],
      [2.95, 4.65],
    ]) {
      const p = [
        [u0, 12.2],
        [u1, 12.2],
        [u1, 14.45],
        [u0, 14.45],
      ];
      quad4(out, 'iron', ...p.map(([u, y]) => F.P(u, y, 0.02)), hole);
      if (detail < 2) continue;
      strip(out, F, [...p, p[0]], 0.07, 0.04, paint);
      strip(
        out,
        F,
        [
          [u0, 13.35],
          [u1, 13.35],
        ],
        0.05,
        0.035,
        paint,
      );
      const c = (u0 + u1) / 2,
        q = (u1 - u0) / 2;
      for (const s of sides) {
        strip(
          out,
          F,
          spiral(c + s * (q - 0.33), 14.1, 0.27, s > 0 ? 0 : Math.PI, s, 5),
          0.045,
          0.035,
          paint,
        );
        strip(
          out,
          F,
          spiral(c + s * (q - 0.3), 12.52, 0.25, s > 0 ? 0 : Math.PI, -s, 5),
          0.045,
          0.035,
          paint,
        );
      }
    }
    if (detail > 1) {
      // Drawn scrolls on the plain wall over the roof valleys.
      for (const s of sides) {
        const m = (pts) => (s > 0 ? pts : pts.map(([u, y]) => [-u, y]).reverse());
        strip(
          out,
          F,
          m([
            [5.35, 9.75],
            [5.35, 11.5],
            [0.9, 11.75],
          ]),
          0.045,
          0.02,
          line,
        );
        strip(out, F, m(spiral(4.6, 11, 0.42, 0.4, 1.25, 11)), 0.05, 0.02, line);
        strip(out, F, m(spiral(3.45, 11.2, 0.27, 3.4, -1, 8)), 0.05, 0.02, line);
        strip(
          out,
          F,
          m([
            [4.2, 10.75],
            [3.6, 10.88],
            [3.0, 11.3],
            [2.3, 11.52],
          ]),
          0.05,
          0.02,
          line,
        );
      }
      for (const u of [-w + 0.05, -1.9 - 0.4, 0, 1.9 + 0.4, w - 0.05]) {
        // Struts to the eaves.
        const a = F.P(u, 13.9, 0.02),
          b = F.P(u, y1 - 0.03, e - w - 0.15),
          d = [F.along[0] * 0.05, 0, F.along[1] * 0.05];
        const q = [
          a.map((v, i) => v - d[i]),
          a.map((v, i) => v + d[i]),
          b.map((v, i) => v + d[i]),
          b.map((v, i) => v - d[i]),
        ];
        quad4(out, 'iron', ...q, paint);
        quad4(out, 'iron', ...q.slice().reverse(), paint);
      }
    }
    // Eaves, soffit and one roof side.
    const E = facade([o[0] * (e / w), o[1] * (e / w)], a);
    fbox(out, 'iron', E, -e, e, y1, y1 + 0.24, -0.12, 0, edge);
    face(
      out,
      'iron',
      [F.P(-e, y1 + 0.02, e - w), F.P(e, y1 + 0.02, e - w), F.P(w, y1 + 0.02), F.P(-w, y1 + 0.02)],
      [0, -1, 0],
      under,
    );
    const l = E.P(-e, y1 + 0.24),
      r = E.P(e, y1 + 0.24);
    tri(out, 'roof', l, r, [0, top, 0], sheet);
    if (detail) crest(out, l, [0, top, 0], detail > 1 ? 0.45 : 3, 0.16);
  }
  if (detail > 1)
    for (let i = 0; i < 4; i++) {
      const c = [1, 0, -1, 0][i],
        s = [0, 1, 0, -1][i];
      const F = facade([0, 0], [c, s]);
      strip(
        out,
        F,
        [
          [0.42, 18.6],
          [0.16, 19.2],
          [0.3, 19.7],
          [0.12, 20.2],
        ],
        0.06,
        0,
        edge,
        { both: true },
      );
      strip(out, F, spiral(0.34, 19.35, 0.16, 3.1, 1, 5), 0.05, 0, edge, { both: true });
    }
  lathe(
    out,
    'iron',
    [0, 0],
    [
      [top - 0.2, 0.09, 0.09],
      [20.2, 0.06, 0.06],
      [26.5, 0.025, 0.025],
    ],
    detail > 1 ? 5 : 3,
    edge,
  );
}

function column(out, x, z, top, detail, color = post) {
  const at = [x, z],
    open = { capTop: false };
  if (!detail) {
    lathe(
      out,
      'iron',
      at,
      [
        [0, 0.2, 0.2],
        [top, 0.16, 0.16],
      ],
      3,
      color,
      open,
    );
    return;
  }
  if (detail < 2) {
    lathe(
      out,
      'iron',
      at,
      [
        [0, 0.2, 0.2],
        [top, 0.14, 0.14],
      ],
      4,
      color,
      open,
    );
    return;
  }
  abox(out, 'iron', [x - 0.25, 0, z - 0.25], [x + 0.25, 0.24, z + 0.25], color, { bottom: false });
  const shaft = [
    [0.24, 0.23, 0.23],
    [0.45, 0.16, 0.16],
    [LOW, 0.16, 0.16],
    [top, 0.125, 0.125],
  ];
  lathe(out, 'iron', at, shaft, 5, color, open);
}

/** Lattice girder from u0 to u1 with `n` crosses. */
function girder(out, F, u0, u1, n, detail) {
  const [a, b] = GIRDER,
    two = { both: true };
  if (!detail) {
    strip(
      out,
      F,
      [
        [u0, (a + b) / 2],
        [u1, (a + b) / 2],
      ],
      b - a,
      0,
      truss,
      two,
    );
    return;
  }
  for (const y of [a, b])
    strip(
      out,
      F,
      [
        [u0, y],
        [u1, y],
      ],
      detail > 1 ? 0.12 : 0.16,
      0,
      truss,
      two,
    );
  for (let i = 0; i < n; i++) {
    const p = u0 + ((u1 - u0) * i) / n,
      q = u0 + ((u1 - u0) * (i + 1)) / n,
      w = detail > 1 ? 0.075 : 0.12;
    strip(
      out,
      F,
      [
        [p, a],
        [q, b],
      ],
      w,
      0.015,
      truss,
      two,
    );
    strip(
      out,
      F,
      [
        [p, b],
        [q, a],
      ],
      w,
      -0.015,
      truss,
      two,
    );
  }
}

/** One bay of the iron grille between columns, u0 to u1. */
function grille(out, F, u0, u1, detail, open = false, flower = true) {
  const low = open ? HIGH : LOW,
    two = { both: true };
  if (!open && detail > 1)
    fbox(out, 'iron', F, u0, u1, LOW - 0.09, LOW + 0.09, -0.08, 0.08, paint, { bottom: true });
  if (!open && detail < 2)
    strip(
      out,
      F,
      [
        [u0, LOW],
        [u1, LOW],
      ],
      0.2,
      0,
      paint,
      two,
    );
  strip(
    out,
    F,
    [
      [u0, HIGH],
      [u1, HIGH],
    ],
    0.08,
    0.02,
    paint,
    two,
  );
  const n = detail > 1 ? 13 : 5;
  for (let i = 1; i < n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    if (detail > 1 && !open) bar(out, F, u, low, GIRDER[0], 0.05, paint);
    else
      strip(
        out,
        F,
        [
          [u, low],
          [u, GIRDER[0]],
        ],
        0.08,
        0,
        paint,
        two,
      );
  }
  if (detail < 2 || open || !flower) return;
  const c = (u0 + u1) / 2,
    y = LOW + 0.1;
  const put = (pts) => strip(out, F, pts, 0.065, 0.06, line);
  for (const s of sides) {
    put(spiral(c + s * 0.42, y + 0.27, 0.26, s > 0 ? Math.PI : 0, -s * 0.95, 6));
    put([
      [c + s * 0.42, y + 0.02],
      [c + s * 0.82, y + 0.07],
      [c + s * 0.8, y + 0.22],
    ]);
    put([
      [c + s * 0.12, y + 0.5],
      [c + s * 0.22, y + 0.74],
      [c, y + 0.84],
    ]);
  }
  put([
    [c, y],
    [c, y + 1.02],
  ]);
}

/** Curved strut from a column to the eaves in front of it. */
function strut(out, F, u, reach) {
  const p = [
    [0.05, 5.2],
    [reach * 0.45, 5.75],
    [reach, 6.58],
  ];
  for (let i = 0; i + 1 < p.length; i++) {
    const q = [
      F.P(u - 0.04, p[i][1], p[i][0]),
      F.P(u + 0.04, p[i][1], p[i][0]),
      F.P(u + 0.04, p[i + 1][1], p[i + 1][0]),
      F.P(u - 0.04, p[i + 1][1], p[i + 1][0]),
    ];
    quad4(out, 'iron', ...q, truss);
    quad4(out, 'iron', ...q.slice().reverse(), truss);
  }
}

function ironwork(out, detail) {
  const n = [1, 2, 4][detail];
  for (const t of sides) {
    const F = t > 0 ? facade([0, Z], [1, 0]) : facade([0, -Z], [-1, 0]),
      G = t > 0 ? facade([0, ZP], [1, 0]) : facade([0, -ZP], [-1, 0]);
    for (let i = 0; i < 20; i++) {
      const x = -END + 5 * i;
      column(out, x, t * Z, 6.6, detail);
      if (detail > 1 && Math.abs(x) > 8) strut(out, F, x * t, EZ - Z - 0.2);
      if (i === 19 || !detail) continue;
      const u0 = t > 0 ? x : -x - 5,
        inner = Math.abs(x + 2.5) < 6;
      girder(out, F, u0, u0 + 5, n, detail);
      if (!inner || detail > 1) grille(out, F, u0 + 0.1, u0 + 4.9, detail, inner);
    }
    if (!detail) {
      girder(out, F, -END, END, 1, 0);
      for (const s of sides) {
        const a = s * 7.5,
          b = s * END;
        strip(
          out,
          F,
          [
            [Math.min(a, b), LOW],
            [Math.max(a, b), LOW],
          ],
          0.24,
          0,
          paint,
          { both: true },
        );
      }
    }
    for (const x of [-7.5, -2.5, 2.5, 7.5]) {
      column(out, x, t * ZP, 6.6, detail);
      if (detail > 1) strut(out, G, x * t, ZG - ZP - 0.1);
    }
    girder(out, G, -7.5, 7.5, n * 3, detail);
  }
  for (const s of sides) {
    const F = s > 0 ? facade([END, 0], [0, -1]) : facade([-END, 0], [0, 1]),
      w = Z / 2;
    for (const z of detail ? [-w, 0, w] : [0]) column(out, s * END, z, 6.6, detail);
    if (!detail) girder(out, F, -Z, Z, 1, 0);
    else
      for (let i = -2; i < 2; i++) {
        girder(out, F, i * w, (i + 1) * w, n, detail);
        grille(out, F, i * w + 0.1, (i + 1) * w - 0.1, detail, false, false);
      }
    if (!detail) continue;
    // Later steel columns inside the halls, and the roof trusses they carry.
    for (const x of [7.5, 17.5, 27.5, 37.5]) {
      for (const t of sides)
        lathe(
          out,
          'iron',
          [s * x, t * 8.45],
          [
            [0, 0.24, 0.24],
            [8.2, 0.24, 0.24],
          ],
          detail > 1 ? 8 : 4,
          steel,
          { capTop: false, rotation: Math.PI / 4 },
        );
      if (detail > 1) trussAt(out, s * x);
    }
  }
}

/** Roof truss across the hall. */
function trussAt(out, x) {
  const F = facade([x, 0], [0, -1]),
    two = { both: true };
  const roofAt = (u) => RIDGE - 0.35 - (Math.abs(u) * (RIDGE - EY)) / EZ;
  fbox(out, 'iron', F, -Z, Z, 6.5, 6.64, -0.06, 0.06, truss, { bottom: true });
  for (let i = -4; i < 4; i++) {
    const a = (i * Z) / 4,
      b = ((i + 1) * Z) / 4;
    const up =
      i < 0
        ? [
            [a, 6.56],
            [b, roofAt(b)],
          ]
        : [
            [a, roofAt(a)],
            [b, 6.56],
          ];
    strip(out, F, up, 0.12, 0, truss, two);
    if (i > -4)
      strip(
        out,
        F,
        [
          [a, 6.56],
          [a, roofAt(a)],
        ],
        0.1,
        0,
        truss,
        two,
      );
  }
}

/** Glazed room inside one hall, with its gallery and stair. */
function glazing(out, s, detail) {
  const [x0, x1, z] = GLASS,
    top = GIRDER[0];
  const lo = Math.min(s * x0, s * x1),
    hi = Math.max(s * x0, s * x1);
  const walls = [
    [facade([0, z], [1, 0]), lo, hi],
    [facade([0, -z], [-1, 0]), -hi, -lo],
    [facade([hi, 0], [0, -1]), -z, z],
    [facade([lo, 0], [0, 1]), -z, z],
  ];
  for (const [F, a, b] of walls) {
    quad4(out, 'glass', F.P(a, 0.35), F.P(b, 0.35), F.P(b, top), F.P(a, top), pane);
    fbox(out, 'iron', F, a, b, 0, 0.35, -0.06, 0.06, paint);
    if (!detail) continue;
    fbox(out, 'iron', F, a, b, top - 0.05, top + 0.05, -0.05, 0.05, steel, { bottom: true });
    const n = Math.round((b - a) / (detail > 1 ? 2.4 : 9.6));
    for (let i = 0; i <= n; i++) {
      const u = a + ((b - a) * i) / n;

      strip(
        out,
        F,
        [
          [u, 0.35],
          [u, top],
        ],
        detail > 1 ? 0.09 : 0.14,
        0.01,
        steel,
        { both: true },
      );
    }
  }
  if (!detail) return;
  // Gallery slab and stair behind the city side.
  abox(
    out,
    'base',
    [Math.min(s * 31, s * 45.5), 3.15, -7.4],
    [Math.max(s * 31, s * 45.5), 3.5, 7.4],
    stripe,
  );
  const p = [
    [s * 22.5, 0, 0],
    [s * 31, 3.5, 0],
  ];
  for (const [y, dir] of [
    [0, 1],
    [-0.35, -1],
  ])
    face(
      out,
      'base',
      [
        [p[0][0], p[0][1] + y + 0.35, 5.2],
        [p[1][0], p[1][1] + y, 5.2],
        [p[1][0], p[1][1] + y, 7.2],
        [p[0][0], p[0][1] + y + 0.35, 7.2],
      ],
      [0, dir, 0],
      stripe,
    );
  for (const zz of [5.2, 7.2])
    face(
      out,
      'base',
      [
        [p[0][0], 0.35, zz],
        [p[1][0], 3.5, zz],
        [p[1][0], 3.15, zz],
        [p[0][0], 0, zz],
      ],
      [0, 0, zz > 6 ? 1 : -1],
      stripe,
    );
}

/** Raises the hall by the height of its curb, so that y = 0 is the pavement around it. */
const raised = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (slot, ref, points, ...rest) =>
        out[k](
          slot,
          ref,
          points.map(([x, y, z]) => [x, y + CURB, z]),
          ...rest,
        ),
    ]),
  );
const wrap = (detail, maxTriangles) =>
  layered(
    outward(
      (target) => {
        const out = raised(target);
        floors(out, detail);
        roofs(out, detail);
        gable(out, facade([0, ZG], [1, 0]), detail);
        gable(out, facade([0, -ZG], [-1, 0]), detail);
        lantern(out, detail);
        ironwork(out, detail);
        for (const s of sides) glazing(out, s, detail);
      },
      { grade: FOOT + CURB, maxTriangles, open: ['glass'], ground: ['soffit'] },
    ),
    { over: ['base', 'soffit', 'roof', 'panel', 'glass', 'iron'], grade: FOOT + CURB },
  );
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildCloseup = wrap(2, 16000);
export const buildStreet = buildCloseup;
