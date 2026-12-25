/**
 * Al-Saleh Mosque in Sanaa as open photographs of 2009 to 2017 show it: a long hall of pale stone
 * with one great dome, four middle ones and four small ones, two open wings of round arches between
 * pairs of 100 m minarets, and a lower court with two 80 m minarets toward the forecourt.
 *
 * Meters. The origin lies on the paving on the center line of the mosque, 23 m in front of the great
 * dome. Local +Z looks away from the direction of prayer toward the forecourt, local +X to the east.
 */
import {
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { graph: 'stone_ashlar', slot: 'wall', metallic: 0, roughness: 0.9 },
  trim: { graph: 'plaster_lime', slot: 'trim', metallic: 0, roughness: 0.88 },
  shaft: { graph: 'stucco', slot: 'foundation', metallic: 0, roughness: 0.88 },
  dome: { graph: 'tile_ceramic', slot: 'roof', metallic: 0, roughness: 0.72 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark lattice windows and carved doors',
    slot: 'window',
    metallic: 0.05,
    roughness: 0.5,
  },
};
const stone = rgb('cbb79f'),
  stoneDark = rgb('b7a38c'),
  cream = rgb('ddccb2'),
  brown = rgb('7a5141'),
  red = rgb('96604a'),
  tan = rgb('dcb78c'),
  tanNet = rgb('cda67d'),
  gold = rgb('c9a24e'),
  paving = rgb('cfc4b4'),
  roofing = rgb('c8b69e'),
  dark = rgb('2f2622'),
  door = rgb('4f2f22');

/** Paving, crenels of the outer walls, of the raised middle and of the open wings. */
const PAVE = 0,
  LOW = 18.6,
  HIGH = 22.4,
  WING = 16.4;
const FOOT = -4;

// ---------------------------------------------------------------- walls
/** Merlons along a wall top; `F` looks out, L is its length. */
function merlons(out, F, L, y, tier, pitch = 2.8) {
  if (tier < 2) {
    if (tier) fbox(out, 'trim', F, 0, L, y, y + 0.7, -0.4, 0, cream);
    return;
  }
  fbox(out, 'trim', F, 0, L, y, y + 0.45, -0.45, 0, cream);
  const n = Math.max(1, Math.floor(L / pitch)),
    w = L / n;
  for (let i = 0; i < n; i++) {
    const u = w * (i + 0.5),
      h = w * 0.33,
      y0 = y + 0.45;
    const outline = [
      [u - h * 0.55, y0],
      [u + h * 0.55, y0],
      [u + h, y0 + 0.55],
      [u, y0 + 1.15],
      [u - h, y0 + 0.55],
    ];
    fan(
      out,
      'trim',
      outline.map(([a, b]) => F.P(a, b, -0.05)),
      cream,
    );
    fan(
      out,
      'trim',
      outline.map(([a, b]) => F.P(a, b, -0.35)).reverse(),
      cream,
    );
    for (let k = 1; k < 5; k++) {
      const [p, q] = [outline[k], outline[(k + 1) % 5]];
      quad4(out, 'trim', F.P(p[0], p[1], -0.05), F.P(p[0], p[1], -0.35), F.P(q[0], q[1], -0.35), F.P(q[0], q[1], -0.05), cream);
    }
  }
}
/** Box walls of a footprint with a red band and a cornice below the crenels, and a flat roof. */
function block(out, ring, y0, top, tier, { crenel = true, skip = [], band = true } = {}) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]),
      L = F.length;
    quad4(out, 'wall', F.P(0, y0), F.P(L, y0), F.P(L, top), F.P(0, top), stone);
    if (skip.includes(i)) continue;
    if (tier === 2) {
      fbox(out, 'trim', F, -0.5, L + 0.5, top - 0.65, top, -0.1, 0.55, cream, { bottom: true });
      if (band) quad4(out, 'shaft', F.P(0, top - 1.75, 0.05), F.P(L, top - 1.75, 0.05), F.P(L, top - 0.95, 0.05), F.P(0, top - 0.95, 0.05), red);
    } else if (tier) quad4(out, 'trim', F.P(0, top - 0.9, 0.06), F.P(L, top - 0.9, 0.06), F.P(L, top, 0.06), F.P(0, top, 0.06), cream);
    if (crenel) merlons(out, F, L, top, tier);
  }
  // Every footprint here is convex.
  fan(
    out,
    'trim',
    r.map(([x, z]) => [x, top, z]),
    roofing,
  );
  return r;
}
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** Window or door with an arched head; the frame stands 12 cm proud. */
function arched(out, F, u, y0, w, h, tier, { color = dark, frame = 0.35, rise = w * 0.62 } = {}) {
  const n = tier === 2 ? 6 : 2,
    s = y0 + h - rise;
  const head = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI - (Math.PI * i) / n;
    return [u + (w / 2) * Math.cos(a), s + rise * Math.sin(a)];
  });
  const ring = [[u - w / 2, y0], [u + w / 2, y0], ...head.slice().reverse()];
  fan(
    out,
    'glass',
    ring.map(([a, b]) => F.P(a, b, 0.05)),
    color,
  );
  if (tier < 2 || !frame) return;
  const path = [[u - w / 2, y0], ...head, [u + w / 2, y0]];
  const wide = path.map(([a, b], i) => {
    if (i === 0) return [a - frame, b];
    if (i === path.length - 1) return [a + frame, b];
    const t = Math.PI - (Math.PI * (i - 1)) / n;
    return [u + (w / 2 + frame) * Math.cos(t), s + (rise + frame) * Math.sin(t)];
  });
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b, c, d] = [path[i], path[i + 1], wide[i + 1], wide[i]];
    quad4(out, 'trim', F.P(...a, 0.14), F.P(...b, 0.14), F.P(...c, 0.14), F.P(...d, 0.14), cream);
    quad4(out, 'trim', F.P(...d, 0.14), F.P(...c, 0.14), F.P(...c, 0), F.P(...d, 0), cream);
  }
}
/** Two storeys of arched windows in tall flat niches, spread over u0..u1. */
function bays(out, F, u0, u1, n, top, tier, { doors = false } = {}) {
  const w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const u = u0 + w * (i + 0.5);
    const y1 = top * 0.6;
    if (tier === 0) {
      if (n > 4) quad4(out, 'glass', F.P(u - 1.1, 1.2, 0.1), F.P(u + 1.1, 1.2, 0.1), F.P(u + 1.1, y1 + 3.6, 0.1), F.P(u - 1.1, y1 + 3.6, 0.1), stoneDark);
      continue;
    }
    arched(out, F, u, y1, 2.5, 4, tier);
    arched(out, F, u, doors ? 0.05 : 1.1, 2, doors ? 5.4 : 4.4, tier, { color: doors ? door : dark });
    if (tier === 2) {
      // Pilasters and the straight head of the niche.
      const h = Math.min(w * 0.36, 2.4);
      for (const s of [-1, 1]) fbox(out, 'wall', F, u + s * h - 0.28, u + s * h + 0.28, 0, top - 2.6, 0, 0.3, stoneDark);
      fbox(out, 'trim', F, u - h - 0.28, u + h + 0.28, top - 2.6, top - 2.15, 0, 0.34, cream, { bottom: true });
    }
  }
}

// ---------------------------------------------------------------- domes
/** Dome with a ring of windows and a spreading skirt; net of darker lines from alternating triangles. */
function domed(out, x, z, r, y, tier, { skirt, foot, sides = [6, 12, 24][tier], windows = 12 }) {
  const c = [x, z],
    turn = Math.PI / 8;
  const drum = r * 0.26;
  // Skirt: an eight-sided tent that bends up to the drum.
  const layers =
    tier === 2
      ? [
          [foot, skirt, skirt],
          [foot + (y - foot) * 0.34, r + (skirt - r) * 0.46, r + (skirt - r) * 0.46],
          [y, r * 1.02, r * 1.02],
        ]
      : [
          [foot, skirt, skirt],
          [y, r * 1.02, r * 1.02],
        ];
  lathe(out, 'trim', c, layers, tier ? 8 : 4, cream, { rotation: tier ? turn : Math.PI / 4, capTop: false });
  if (tier) lathe(
    out,
    'trim',
    c,
    [
      [y, r * 0.98, r * 0.98],
      [y + drum, r * 0.98, r * 0.98],
    ],
    sides,
    cream,
    { rotation: turn, capTop: false },
  );
  const y0 = tier ? y + drum : y;
  const profile = [
    [0, 0.98],
    [0.12, 1.02],
    [0.34, 0.985],
    [0.56, 0.86],
    [0.75, 0.66],
    [0.9, 0.38],
    [1, 0],
  ];
  const H = r * (tier ? 1.27 : 1.53),
    pick = [[0, 3, 5, 6], [0, 2, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6]][tier].map((i) => profile[i]);
  const at = (j, i) => {
    const a = turn + (2 * Math.PI * i) / sides,
      R = r * pick[j][1];
    return [x + R * Math.cos(a), y0 + H * pick[j][0], z + R * Math.sin(a)];
  };
  for (let j = 0; j + 1 < pick.length; j++)
    for (let i = 0; i < sides; i++) {
      const a = at(j, i),
        b = at(j, i + 1),
        p = at(j + 1, i + 1),
        q = at(j + 1, i);
      if (j + 2 === pick.length) tri(out, 'dome', b, a, q, (i + j) % 2 ? tan : tanNet);
      else if (tier === 0) quad4(out, 'dome', b, a, q, p, tan);
      else if ((i + j) % 2) {
        tri(out, 'dome', b, a, q, tan);
        tri(out, 'dome', b, q, p, tanNet);
      } else {
        tri(out, 'dome', b, a, p, tanNet);
        tri(out, 'dome', a, q, p, tan);
      }
    }
  if (tier === 2) {
    lathe(
      out,
      'shaft',
      c,
      [
        [y0 - 0.02 * r, r * 1.03, r * 1.03],
        [y0 + 0.05 * r, r * 1.035, r * 1.035],
      ],
      sides,
      red,
      { rotation: turn, capTop: true, capBottom: true },
    );
    for (let i = 0; i < windows; i++) {
      const a = turn + (2 * Math.PI * (i + 0.5)) / windows,
        R = r * 0.985;
      const F = facade([x + R * Math.cos(a), z + R * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      arched(out, F, 0, y + drum * 0.12, r * 0.13, drum * 0.68, 2, { frame: 0 });
    }
  }
  if (tier === 2 || (tier && r > 10)) finial(out, x, z, y0 + H - 0.1, r * 0.36, tier);
}
function finial(out, x, z, y, h, tier) {
  const r = h * 0.05;
  lathe(
    out,
    'trim',
    [x, z],
    tier === 2
      ? [
          [y, r * 3, r * 3],
          [y + h * 0.12, r * 1.2, r * 1.2],
          [y + h * 0.3, r * 2.6, r * 2.6],
          [y + h * 0.42, r * 0.8, r * 0.8],
          [y + h * 0.74, r * 0.6, r * 0.6],
        ]
      : [
          [y, r * 2, r * 2],
          [y + h, 0, 0],
        ],
    tier === 2 ? 6 : 3,
    gold,
  );
  if (tier < 2) return;
  const c = y + h * 0.87,
    R = h * 0.115,
    n = 8;
  const ring = Array.from({ length: n + 1 }, (_, i) => {
    const a = 2.2 + (4.95 * i) / n,
      w = h * 0.05 * Math.sin((Math.PI * i) / n) + 0.004;
    return [
      [x + (R + w) * Math.cos(a), c + (R + w) * Math.sin(a)],
      [x + (R - w) * Math.cos(a), c + (R - w) * Math.sin(a)],
    ];
  });
  for (let i = 0; i < n; i++)
    for (const s of [1, -1]) {
      const q = [ring[i][0], ring[i + 1][0], ring[i + 1][1], ring[i][1]].map(([a, b]) => [a, b, z + s * 0.06]);
      quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), gold);
    }
}

// ---------------------------------------------------------------- minarets
/**
 * A square stone base with a flared top, an arched drum, a fluted red-brown shaft with zigzag bands,
 * one or two balconies on corbels and a cream cap. `tall` ones reach 100 m, the others 80 m.
 */
function minaret(out, x, z, tall, tier) {
  const base = tall ? 25.8 : 23.4,
    half = tall ? 4.4 : 4.1;
  const F4 = outwardRing(rect(x - half, x + half, z - half, z + half));
  for (let i = 0; i < 4; i++) {
    const F = wallFace(F4[i], F4[(i + 1) % 4]),
      L = F.length;
    quad4(out, 'wall', F.P(0, FOOT), F.P(L, FOOT), F.P(L, base), F.P(0, base), stone);
    if (tier === 0) continue;
    if (tier === 2) {
      arched(out, F, L / 2, 3.6, 2.3, 7.2, 2);
      arched(out, F, L / 2, 13.1, 2.2, 3.8, 2);
      for (const s of [-1.35, 0, 1.35]) arched(out, F, L / 2 + s, base - 2, 0.7, 1.4, 1);
      quad4(out, 'shaft', F.P(0, base - 4.6, 0.05), F.P(L, base - 4.6, 0.05), F.P(L, base - 3, 0.05), F.P(0, base - 3, 0.05), red);
      const n = 9,
        w = L / n;
      for (let k = 0; k < n; k++)
        tri(out, 'trim', F.P(w * k, base - 4.45, 0.1), F.P(w * (k + 1), base - 4.45, 0.1), F.P(w * (k + 0.5), base - 3.15, 0.1), cream);
    } else arched(out, F, L / 2, 3.6, 2.4, 7.2, 1);
  }
  const q = Math.SQRT2,
    square = Math.PI / 4,
    c = [x, z];
  const top = base + 3.1;
  lathe(
    out,
    'trim',
    c,
    [
      [base, half * q, half * q],
      [base + 1.1, (half + 1) * q, (half + 1) * q],
      [top, (half + 1.05) * q, (half + 1.05) * q],
    ],
    4,
    cream,
    { rotation: square },
  );
  const sides = [5, 8, 24][tier];
  const stack = (slot, layers, color, o = {}) =>
    lathe(out, slot, c, layers.map(([y, r]) => [y, r, r]), o.sides ?? sides, color, { rotation: Math.PI / 8, capTop: false, ...o });
  // Heights above the base of the drum, from the photographs.
  const D = tall
    ? { drum: 34.2, low: 40.5, flute: 57.5, band: 65, b2: 68.4, mid: 76, b1: 80, up: 91.2, cap: 95.6, tip: 100, r: 3.55, r2: 2.95, r3: 2.5 }
    : { drum: 31, low: 35.4, flute: 48.5, band: 58.6, b2: 62, mid: 62, b1: 62, up: 71.4, cap: 75.6, tip: 80, r: 3.15, r2: 2.6, r3: 2.5 };
  if (tier === 0) {
    stack(
      'shaft',
      [
        [top, D.r],
        [D.band, D.r],
      ],
      brown,
    );
    stack(
      'trim',
      [
        [D.band, D.r],
        [D.b2, D.r + 0.75],
      ],
      cream,
      { capTop: true },
    );
    if (tall) {
      stack(
        'shaft',
        [
          [D.b2, D.r2],
          [D.mid, D.r2],
        ],
        brown,
      );
      stack(
        'trim',
        [
          [D.mid, D.r2],
          [D.b1, D.r2 + 0.85],
        ],
        cream,
        { capTop: true },
      );
    }
    stack(
      'shaft',
      [
        [D.b1, D.r3],
        [D.up, D.r3],
      ],
      brown,
    );
    stack(
      'trim',
      [
        [D.up, D.r3],
        [D.tip - 2, 0],
      ],
      cream,
    );
    return;
  }
  // Eight-sided drum with dark arches.
  stack(
    'shaft',
    [
      [top, 3.9],
      [D.drum - 1.3, 3.9],
    ],
    brown,
    { sides: 8 },
  );
  stack(
    'trim',
    [
      [D.drum - 1.3, 3.9],
      [D.drum - 0.9, 4.15],
      [D.drum, 4.15],
      [D.drum + 0.3, D.r + 0.2],
    ],
    cream,
    { sides: 8 },
  );
  if (tier === 2)
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 4 + Math.PI / 4,
        R = 3.9 * Math.cos(Math.PI / 8);
      const F = facade([x + R * Math.cos(a), z + R * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      arched(out, F, 0, top + 0.2, 1.3, D.drum - 1.9 - top, 2, { frame: 0.22 });
    }
  // Cream bands with a zigzag, then the flutes: thin pale strips on the red-brown shaft.
  stack(
    'trim',
    [
      [D.drum - 0.5, D.r + 0.2],
      [D.low - 1, D.r + 0.12],
      [D.low, D.r + 0.12],
      [D.low + 0.2, D.r],
    ],
    cream,
  );
  const ringAt = (y, r, k = 0) => (i) => {
    const a = Math.PI / 8 + (2 * Math.PI * (i + k)) / sides;
    return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  };
  const zigzag = (y0, y1, r, hot, cold) => {
    if (tier < 2) return;
    const lo = ringAt(y0, r + 0.04),
      hi = ringAt(y1, r + 0.04, 0.5);
    for (let i = 0; i < sides; i++) tri(out, 'trim', lo(i + 1), lo(i), hi(i), i % 2 ? hot : cold);
  };
  zigzag(D.drum + 1.7, D.drum + 3.3, D.r + 0.18, brown, brown);
  const s0 = D.low + 0.2;
  stack(
    'shaft',
    [
      [s0, D.r],
      [D.band, D.r - 0.12],
    ],
    brown,
  );
  if (tier === 2) {
    for (let i = 0; i < sides; i++) {
      const lo = ringAt(s0 + 1, D.r + 0.05),
        hi = ringAt(D.flute, D.r - 0.03);
      const mix = (p, r, t) => p.map((v, k) => v + (r[k] - v) * t);
      quad4(out, 'trim', mix(lo(i), lo(i + 1), 0.66), mix(lo(i), lo(i + 1), 0.34), mix(hi(i), hi(i + 1), 0.34), mix(hi(i), hi(i + 1), 0.66), cream);
    }
    const step = (D.band - D.flute - 0.6) / 3;
    for (let k = 0; k < 3; k++) zigzag(D.flute + 0.5 + step * k, D.flute + 0.5 + step * (k + 0.75), D.r - 0.08, cream, cream);
  }
  const balcony = (y0, y1, r) => {
    stack(
      'trim',
      [
        [y0, r - 0.1],
        [y0 + (y1 - y0) * 0.45, r + 0.72],
        [y1, r + 0.78],
        [y1, r - 0.4],
      ],
      cream,
    );
    if (tier === 2)
      stack(
        'shaft',
        [
          [y1 - 1.05, r + 0.82],
          [y1 - 0.45, r + 0.82],
        ],
        brown,
        { sides: 12 },
      );
  };
  balcony(D.band, D.b2, D.r);
  const windowsAt = (y, h, r, w) => {
    if (tier < 2) return;
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (Math.PI * (2 * i + 1)) / 24 + (Math.PI * i) / 4 - (Math.PI * i) / 12;
      const R = r * Math.cos(Math.PI / sides) + 0.03;
      const F = facade([x + R * Math.cos(a), z + R * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      arched(out, F, 0, y, w, h, 1);
    }
  };
  if (tall) {
    stack(
      'shaft',
      [
        [D.b2, D.r2],
        [D.mid, D.r2],
      ],
      brown,
    );
    windowsAt(D.b2 + 1.2, 4.6, D.r2, 0.62);
    balcony(D.mid, D.b1, D.r2);
  }
  stack(
    'shaft',
    [
      [D.b1, D.r3 + 0.1],
      [D.up, D.r3],
    ],
    brown,
  );
  zigzag(D.b1 + 1, D.b1 + 2.2, D.r3 + 0.06, cream, cream);
  windowsAt(D.b1 + 4, 3.2, D.r3, 0.62);
  zigzag(D.up - 2, D.up - 0.8, D.r3 + 0.02, cream, cream);
  stack(
    'trim',
    [
      [D.up, D.r3 + 0.15],
      [D.up + 1.1, D.r3 + 0.2],
      [D.up + 2.6, D.r3 - 0.35],
      [D.up + 3.8, D.r3 - 1.4],
      [D.cap, 0],
    ],
    cream,
    { sides: tier === 2 ? 16 : 8 },
  );
  finial(out, x, z, D.cap - 0.25, D.tip - D.cap + 0.25, tier);
}

// ---------------------------------------------------------------- open wings
/** Five round arches on columns between two minarets; `s` is the side, -1 west, 1 east. */
function wing(out, s, tier) {
  const xo = 88.6 * s,
    xi = 76.2 * s,
    z0 = -39.1,
    z1 = -3.4;
  // Seen from outside, u runs from left to right.
  const F = s > 0 ? facade([xo, z1], [0, -1]) : facade([xo, z0], [0, 1]);
  const L = z1 - z0,
    n = 5,
    w = L / n,
    R = w / 2 - 0.5,
    spring = 8.2,
    steps = [2, 4, 8][tier],
    d = 0.9;
  const face = (P, color) => {
    for (let i = 0; i < n; i++) {
      const c = w * (i + 0.5);
      const arc = Array.from({ length: steps + 1 }, (_, k) => {
        const a = Math.PI - (Math.PI * k) / steps;
        return [c + R * Math.cos(a), spring + R * 1.06 * Math.sin(a)];
      });
      for (let k = 0; k < steps; k++) {
        const [p, q] = [arc[k], arc[k + 1]];
        P([p[0], p[1]], [q[0], q[1]], [q[0], WING], [p[0], WING], color);
      }
      P([w * i, spring], [c - R, spring], [c - R, WING], [w * i, WING], color);
      P([c + R, spring], [w * (i + 1), spring], [w * (i + 1), WING], [c + R, WING], color);
      if (tier === 2)
        for (let k = 0; k < steps; k++) {
          const [p, q] = [arc[k], arc[k + 1]];
          if (P === front) quad4(out, 'trim', F.P(...p, 0), F.P(...p, -d), F.P(...q, -d), F.P(...q, 0), stoneDark);
        }
    }
  };
  const front = (a, b, c, e, color) => quad4(out, 'trim', F.P(...a), F.P(...b), F.P(...c), F.P(...e), color);
  const back = (a, b, c, e, color) => quad4(out, 'trim', F.P(...b, -d), F.P(...a, -d), F.P(...e, -d), F.P(...c, -d), color);
  face(front, cream);
  if (tier) face(back, stoneDark);
  for (let i = 0; i <= n; i++) {
    const u = w * i;
    if (tier === 2) quad4(out, 'trim', F.P(u - 0.55, spring, -d), F.P(u + 0.55, spring, -d), F.P(u + 0.55, spring, 0), F.P(u - 0.55, spring, 0), stoneDark);
    if (i === 0 || i === n || tier === 0) continue;
    const c = F.P(u, 0, -d / 2);
    lathe(
      out,
      'trim',
      [c[0], c[2]],
      tier === 2
        ? [
            [PAVE, 0.75, 0.75],
            [0.7, 0.75, 0.75],
            [0.8, 0.48, 0.48],
            [7.2, 0.42, 0.42],
            [spring, 0.72, 0.72],
          ]
        : [
            [PAVE, 0.5, 0.5],
            [spring, 0.5, 0.5],
          ],
      [3, 4, 9][tier],
      cream,
      { capTop: false, rotation: Math.PI / 4 },
    );
  }
  // Inscription band, roof and crenels.
  if (tier === 2) quad4(out, 'shaft', F.P(0.4, 13.3, 0.05), F.P(L - 0.4, 13.3, 0.05), F.P(L - 0.4, 14.9, 0.05), F.P(0.4, 14.9, 0.05), rgb('bfae97'));
  const lo = Math.min(xo, xi),
    hi = Math.max(xo, xi);
  quad4(out, 'trim', [lo, WING, z1], [hi, WING, z1], [hi, WING, z0], [lo, WING, z0], roofing);
  if (tier) quad4(out, 'trim', [lo, WING - 1, z0], [hi, WING - 1, z0], [hi, WING - 1, z1], [lo, WING - 1, z1], stoneDark);
  merlons(out, F, L, WING, tier);
  if (tier)
    for (let i = 0; i < n; i++) {
      const c = F.P(w * (i + 0.5), 0, -5.6);
      const r = 2.7;
      lathe(
        out,
        'dome',
        [c[0], c[2]],
        tier === 2
          ? [
              [WING, r, r],
              [WING + 0.95, r * 0.8, r * 0.8],
              [WING + 1.7, 0, 0],
            ]
          : [
              [WING, r, r],
              [WING + 1.7, 0, 0],
            ],
        tier === 2 ? 12 : 5,
        tan,
      );
    }
  // Doors in the wall behind.
  if (tier) {
    const G = s > 0 ? facade([xi - 0.2 * s, z1], [0, -1]) : facade([xi - 0.2 * s, z0], [0, 1]);
    for (let i = 0; i < n; i++) {
      arched(out, G, w * (i + 0.5), 0.05, 3, 5.6, tier, { color: door, rise: 0.4 });
      if (tier === 2) arched(out, G, w * (i + 0.5), 7, 3, 2.6, 2);
    }
  }
}

// ---------------------------------------------------------------- the whole
function hall(out, tier) {
  const HX = 76,
    N = -68,
    S = 24;
  const r = block(out, rect(-HX, HX, N, S), FOOT, LOW, tier);
  for (let i = 0; i < 4; i++) {
    const F = wallFace(r[i], r[(i + 1) % 4]),
      L = F.length;
    if (F.normal[1] < -0.9) {
      // Prayer side: windows left and right of the projecting niche block.
      bays(out, F, 2, 60, 8, LOW, tier);
      bays(out, F, L - 60, L - 2, 8, LOW, tier);
    } else if (F.normal[1] > 0.9) {
      bays(out, F, 1.5, 31, 4, LOW, tier, { doors: true });
      bays(out, F, L - 31, L - 1.5, 4, LOW, tier, { doors: true });
    } else {
      // Two bays beside each minaret pair.
      const south = F.along[1] > 0 ? [L - 18.3, L - 1] : [1, 18.3],
        north = F.along[1] > 0 ? [1, 19.5] : [L - 19.5, L - 1];
      bays(out, F, ...south, 2, LOW, tier, { doors: true });
      bays(out, F, ...north, 2, LOW, tier);
    }
  }
  // Niche block of the prayer wall.
  block(out, rect(-15, 15, N - 5, N + 1), FOOT, 12.6, tier, { skip: [], band: true });
  // Raised middle with its own crenels.
  block(out, rect(-56, 56, -54, 7), LOW - 0.5, HIGH, tier, { band: false });
  domed(out, 0, -23.4, 13.85, 28.6, tier, { skirt: 23.5, foot: HIGH + 0.05, windows: 24 });
  for (const x of [-45.7, 45.7]) for (const z of [-38, -8.8]) domed(out, x, z, 8, 26.8, tier, { skirt: 13.6, foot: HIGH + 0.05 });
  for (const x of [-65.6, 65.6]) for (const z of [-58.6, 13.6]) domed(out, x, z, 4.8, 21.2, tier, { skirt: 7.6, foot: LOW + 0.05, windows: 8, sides: [4, 8, 16][tier] });
}
/** Buildings round the open court between the hall and the forecourt. */
function court(out, tier) {
  const TOP = 17.4;
  for (const s of [-1, 1]) {
    const lo = s > 0 ? 29 : -39.5,
      hi = s > 0 ? 39.5 : -29;
    // Low link next to the hall.
    const link = block(out, rect(lo, hi, 24, 39), FOOT, 11.6, tier, { crenel: false });
    const wide = s > 0 ? rect(29, 43, 39, 69) : rect(-43, -29, 39, 69);
    // 10 cm lower than the front range it runs into, so no two roofs share a plane.
    const side = block(out, wide, FOOT, TOP - 0.1, tier);
    const outer = (r) => {
      for (let i = 0; i < 4; i++) {
        const F = wallFace(r[i], r[(i + 1) % 4]);
        if (F.normal[0] * s > 0.9) return F;
      }
    };
    const G = outer(link),
      H = outer(side);
    if (tier) {
      arched(out, G, G.length / 2, 0.05, 3.6, 7, tier, { color: door });
      const m = s > 0 ? H.length : 0,
        q = (u) => Math.abs(m - u);
      arched(out, H, q(5.5), 9.6, 4.4, 3.6, tier);
      arched(out, H, q(5.5), 0.05, 4, 4.6, tier, { color: door });
      if (tier === 2) for (const u of [12, 15.4, 21.6, 25]) {
          arched(out, H, q(u), 10, 2.1, 3.4, 2, { frame: 0.22 });
          quad4(out, 'glass', H.P(q(u) - 1, 4.8, 0.05), H.P(q(u) + 1, 4.8, 0.05), H.P(q(u) + 1, 7.4, 0.05), H.P(q(u) - 1, 7.4, 0.05), dark);
          arched(out, H, q(u), 0.05, 2.1, 3.2, 2, { frame: 0, color: door });
        }
    }
  }
  // Front range with a tall gate.
  const front = block(out, rect(-39.9, 39.9, 66, 76), FOOT, TOP, tier);
  for (let i = 0; i < 4; i++) {
    const F = wallFace(front[i], front[(i + 1) % 4]);
    if (F.normal[1] < 0.9) continue;
    const L = F.length;
    fbox(out, 'wall', F, L / 2 - 8, L / 2 + 8, FOOT, TOP + 3.6, 0, 1.6, stone);
    if (tier) {
      arched(out, { ...F, P: (u, y, d = 0) => F.P(u, y, d + 1.6) }, L / 2, 0.05, 8, 14.5, tier, { color: door, frame: 0.8 });
      bays(out, F, 5, L / 2 - 9, 3, TOP, tier, { doors: true });
      bays(out, F, L / 2 + 9, L - 5, 3, TOP, tier, { doors: true });
    }
  }
}
/** Paving round the building and the half-round forecourt, two steps above the ground. */
function pavement(out, tier) {
  const c = [2, 8, 20][tier];
  const ring = outwardRing([
    [-97, -78],
    [97, -78],
    [97, 32],
    [52, 82],
    ...Array.from({ length: c + 1 }, (_, i) => {
      const a = (Math.PI * i) / c;
      return [35 * Math.cos(a), 82 + 33 * Math.sin(a)];
    }),
    [-52, 82],
    [-97, 32],
  ]);
  const y = PAVE;
  // The outline is convex except beside the half round, so the two parts are drawn apart.
  const body = [
    [-97, -78],
    [-97, 32],
    [-52, 82],
    [52, 82],
    [97, 32],
    [97, -78],
  ];
  fan(
    out,
    'trim',
    body.map(([x, z]) => [x, y, z]),
    paving,
  );
  const half = Array.from({ length: c + 1 }, (_, i) => {
    const a = Math.PI - (Math.PI * i) / c;
    return [35 * Math.cos(a), y, 82 + 33 * Math.sin(a)];
  });
  fan(out, 'trim', half, paving);
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    quad4(out, 'trim', [a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], stoneDark);
  }
}

function build(out, tier) {
  pavement(out, tier);
  hall(out, tier);
  court(out, tier);
  for (const s of [-1, 1]) {
    wing(out, s, tier);
    minaret(out, 86 * s, -43.5, true, tier);
    minaret(out, 86 * s, 1, true, tier);
    minaret(out, 44 * s, 73, false, tier);
  }
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 32000 });
