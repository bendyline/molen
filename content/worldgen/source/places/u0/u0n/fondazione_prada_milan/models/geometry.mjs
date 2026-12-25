/**
 * Fondazione Prada, Largo Isarco, Milan. An old distillery of plastered halls round a court, with
 * the gold-leafed house, the grey podium under its long upper bar, the mirrored cinema and the
 * white concrete tower with its leaning strut and open lift shaft. Plans follow OpenStreetMap;
 * +X is east, +Z south.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  abox,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  tower: { slot: 'wall', graph: 'concrete_plain', roughness: 0.8, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  foam: { slot: 'wall', graph: 'stone_granite', roughness: 0.7, metallic: 0.1 },
  gold: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'gold leaf',
    roughness: 0.42,
    metallic: 0.25,
  },
  tile: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'clay tiles',
    roughness: 0.9,
    metallic: 0,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'gallery glass',
    roughness: 0.24,
    metallic: 0.05,
  },
  mirror: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'mirrored cinema skin',
    roughness: 0.12,
    metallic: 0.2,
  },
};
const white = rgb('eceae4'),
  loggia = rgb('9b9c9a'),
  loggiaDark = rgb('6b6d6c'),
  foam = rgb('b7b9b7'),
  foamLight = rgb('cfd1ce'),
  steel = rgb('3d4147'),
  silver = rgb('cfd4d6'),
  gold = rgb('d9a93a'),
  goldLight = rgb('ecc457'),
  goldDark = rgb('b98a2a'),
  cream = rgb('cfc3a9'),
  creamPale = rgb('d9cfba'),
  strip = rgb('e4e0d6'),
  orange = rgb('c9774a'),
  brown = rgb('5f4a40'),
  clay = rgb('a9623f'),
  shutter = rgb('66686a'),
  dark = rgb('2f363b'),
  pane = rgb('46616e'),
  paneLight = rgb('5d7f8d'),
  mirrorTone = rgb('7f939d'),
  deck = rgb('a5a5a0');

const lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
const V = (p, y) => [p[0], y, p[1]];
/** Upright rectangle on a wall plane. */
function plate(out, slot, F, u0, y0, u1, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}
const edges = (ring) => {
  const r = outwardRing(ring);
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
};
function lid(out, slot, ring, y, color, up = true) {
  const r = outwardRing(ring),
    ids = earcut(r.flat(), null, 2);
  for (let i = 0; i < ids.length; i += 3) {
    const t = [r[ids[i]], r[ids[i + 1]], r[ids[i + 2]]];
    const cross =
      (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]);
    const q = cross > 0 === up ? [t[0], t[2], t[1]] : t;
    tri(out, slot, ...q.map((p) => V(p, y)), color);
  }
}
function walls(out, slot, ring, y0, y1, color) {
  for (const F of edges(ring)) plate(out, slot, F, 0, y0, F.length, y1, 0, color);
}
/** Walls, a flat roof below a low parapet. */
function flat(out, slot, ring, y1, color, roofColor = deck, y0 = -1.2) {
  walls(out, slot, ring, y0, y1, color);
  lid(out, 'tower', ring, y1, roofColor);
}
/**
 * Pitched roof over four corners a, b, c, d (a-b and c-d are the ends). `hip` pulls the ridge in,
 * `eave` and `ridge` are heights, `over` is the overhang.
 */
function pitched(
  out,
  [a, b, c, d],
  eave,
  ridge,
  wall,
  tile,
  { over = 0.5, hip = 0, wallSlot = 'plaster', y0 = -1.2 } = {},
) {
  const ring = [a, b, c, d];
  walls(out, wallSlot, ring, y0, eave, wall);
  const m = lerp(a, b, 0.5),
    n = lerp(c, d, 0.5),
    len = Math.hypot(n[0] - m[0], n[1] - m[1]),
    half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2,
    fall = ((ridge - eave) * over) / half;
  const along = [(n[0] - m[0]) / len, (n[1] - m[1]) / len],
    out2 = (p, s) => {
      const side = [
          p[0] - (p === a || p === b ? m[0] : n[0]),
          p[1] - (p === a || p === b ? m[1] : n[1]),
        ],
        k = Math.hypot(...side);
      return [
        p[0] + (side[0] / k) * over + along[0] * s,
        p[1] + (side[1] / k) * over + along[1] * s,
      ];
    };
  const [A, B, C, D] = [out2(a, -over), out2(b, -over), out2(c, over), out2(d, over)];
  const M = lerp(m, n, hip ? hip / len : -over / len),
    N = lerp(n, m, hip ? hip / len : -over / len),
    low = eave - fall;
  // Seen from above, a -> b -> c -> d runs counterclockwise.
  const slope = (...p) => {
    fan(out, 'tile', p, tile);
  };
  slope(V(B, low), V(C, low), V(N, ridge), V(M, ridge));
  slope(V(D, low), V(A, low), V(M, ridge), V(N, ridge));
  const under = lerp(wall, brown, 0.7);
  for (const [p, q, P, Q] of [
    [b, c, B, C],
    [d, a, D, A],
  ])
    quad4(
      out,
      'trim',
      V(Q, low - 0.06),
      V(P, low - 0.06),
      V(p, eave - 0.06),
      V(q, eave - 0.06),
      under,
    );
  if (hip) {
    slope(V(A, low), V(B, low), V(M, ridge));
    slope(V(C, low), V(D, low), V(N, ridge));
  } else {
    tri(out, wallSlot, V(a, eave), V(b, eave), V(m, ridge), wall);
    tri(out, wallSlot, V(c, eave), V(d, eave), V(n, ridge), wall);
  }
}
/** Window with a flat arch, grid bars and a sill. */
function arched(
  out,
  F,
  u,
  y0,
  w,
  h,
  { color = dark, bar = shutter, slot = 'trim', cols = 3, rows = 3, sill = strip, surround } = {},
) {
  const rise = w * 0.16,
    r = w / 2,
    top = y0 + h;
  const shape = (e, d) => [
    F.P(u - r - e, y0, d),
    F.P(u + r + e, y0, d),
    F.P(u + r + e, top - rise, d),
    F.P(u + r * 0.5, top - rise * 0.25 + e, d),
    F.P(u, top + e, d),
    F.P(u - r * 0.5, top - rise * 0.25 + e, d),
    F.P(u - r - e, top - rise, d),
  ];
  if (surround) fan(out, slot, shape(0.2, 0.03), surround);
  fan(out, 'glass', shape(0, 0.065), color);
  for (let i = 1; i < cols; i++) {
    const x = u - r + (w * i) / cols;
    plate(out, slot, F, x - 0.045, y0, x + 0.045, top - rise * 0.6, 0.1, bar);
  }
  for (let j = 1; j < rows; j++) {
    const y = y0 + ((h - rise) * j) / rows;
    plate(out, slot, F, u - r, y - 0.045, u + r, y + 0.045, 0.1, bar);
  }
  if (sill) {
    plate(out, slot, F, u - r - 0.2, y0 - 0.2, u + r + 0.2, y0, 0.16, sill);
    quad4(
      out,
      slot,
      F.P(u - r - 0.2, y0, 0.16),
      F.P(u + r + 0.2, y0, 0.16),
      F.P(u + r + 0.2, y0, 0),
      F.P(u - r - 0.2, y0, 0),
      sill,
    );
  }
}
/** Rows of windows on one wall; `at` lists places from 0 to 1. */
function windows(out, F, at, sills, w, h, options) {
  for (const y of sills) for (const t of at) arched(out, F, F.length * t, y, w, h, options);
}
const even = (n) => Array.from({ length: n }, (_, i) => (i + 0.5) / n);
/** House window between open shutters. */
function shuttered(out, F, at, y0, w, h) {
  for (const t of at) {
    const u = F.length * t;
    plate(out, 'glass', F, u - w / 2, y0, u + w / 2, y0 + h, 0.05, dark);
    for (const s of [-1, 1])
      plate(
        out,
        'trim',
        F,
        u + s * w * 0.78 - w * 0.25,
        y0,
        u + s * w * 0.78 + w * 0.25,
        y0 + h,
        0.09,
        shutter,
      );
    plate(out, 'trim', F, u - w * 0.65, y0 - 0.15, u + w * 0.65, y0, 0.1, strip);
  }
}
const facing = (ring, x, z) =>
  edges(ring)
    .map((F) => ({ F, k: F.normal[0] * x + F.normal[1] * z + F.length / 1000 }))
    .sort((p, q) => q.k - p.k)[0].F;

/* ---------------------------------------------------------------- white tower */
const SE = [-48.2, -15.5],
  NE = [-49.2, -33.3],
  NW = [-83.6, -31.4],
  SW = [-82.4, -13.7],
  CUT = [-83, -22.3];
// Floors take the whole plan or leave the north-west corner free, in turn.
const FLOORS = [
  [-1.2, 11.6, false],
  [11.6, 21, true],
  [21, 32.4, false],
  [32.4, 45, true],
  [45, 60, false],
];
function tower(out, detail) {
  const east = wallFace(SE, NE),
    u0 = 3.8,
    u1 = 16.1;
  const holes = [
    [12.8, 17.8],
    [23.6, 28.6],
    [34.9, 42.4],
  ];
  const door = [6, east.length, 3.3];
  if (detail) {
    plate(out, 'tower', east, 0, -1.2, u0, 60, 0, white);
    plate(out, 'tower', east, u1, 6.4, east.length, 60, 0, white);
    let y = 6.4;
    for (const [a, b] of [...holes, [60, 60]]) {
      plate(out, 'tower', east, u0, y, u1, a, 0, white);
      y = b;
    }
    plate(out, 'tower', east, u0, -1.2, door[0], 6.4, 0, white);
    plate(out, 'tower', east, door[0], door[2], east.length, 6.4, 0, white);
    // Entrance passage and the window band above it.
    const [a, b, h] = door,
      e = 15.9,
      back = -4.6;
    quad4(
      out,
      'tower',
      east.P(a, -0.4, 0),
      east.P(a, -0.4, back),
      east.P(a, h, back),
      east.P(a, h, 0),
      loggia,
    );
    quad4(
      out,
      'trim',
      east.P(e, -0.4, back),
      east.P(e, -0.4, 0),
      east.P(e, h, 0),
      east.P(e, h, back),
      silver,
    );
    plate(out, 'tower', east, e, -1.2, b, h, 0, white);
    plate(out, 'glass', east, a, -0.4, e, h, back, dark);
    quad4(
      out,
      'tower',
      east.P(a, h, back),
      east.P(e, h, back),
      east.P(e, h, 0),
      east.P(a, h, 0),
      loggiaDark,
    );
    quad4(
      out,
      'tower',
      east.P(a, 0.02, 0),
      east.P(e, 0.02, 0),
      east.P(e, 0.02, back),
      east.P(a, 0.02, back),
      loggia,
    );
    plate(out, 'trim', east, a, 3.75, e, 6.1, 0.04, dark);
    for (let i = 0; i < 4; i++)
      plate(
        out,
        'glass',
        east,
        a + 0.12 + i * 2.58,
        3.87,
        a + 2.58 + i * 2.58 - 0.05,
        5.98,
        0.08,
        paneLight,
      );
    if (detail === 2)
      for (const d of [-0.5, -3.4])
        fbox(out, 'trim', east, e - 1.7, e - 1.35, 0, h, d - 0.35, d, steel);
    for (const [lo, hi] of holes) {
      const k = -4.6;
      plate(out, 'tower', east, u0, lo, u1, hi, k, loggiaDark);
      plate(out, 'glass', east, u0 + 0.6, lo + 1.2, u1 - 2.6, lo + 3, k + 0.05, pane);
      quad4(
        out,
        'tower',
        east.P(u0, lo, 0),
        east.P(u0, lo, k),
        east.P(u0, hi, k),
        east.P(u0, hi, 0),
        loggia,
      );
      quad4(
        out,
        'tower',
        east.P(u1, lo, k),
        east.P(u1, lo, 0),
        east.P(u1, hi, 0),
        east.P(u1, hi, k),
        loggia,
      );
      quad4(
        out,
        'tower',
        east.P(u0, hi, k),
        east.P(u1, hi, k),
        east.P(u1, hi, 0),
        east.P(u0, hi, 0),
        loggiaDark,
      );
      quad4(
        out,
        'tower',
        east.P(u0, lo, 0),
        east.P(u1, lo, 0),
        east.P(u1, lo, k),
        east.P(u0, lo, k),
        loggia,
      );
      fbox(out, 'tower', east, u0, u1, lo, lo + 1.7, -0.75, -0.45, foam);
    }
  } else {
    plate(out, 'tower', east, 0, -1.2, east.length, 60, 0, white);
    for (const [lo, hi] of holes) plate(out, 'tower', east, u0, lo, u1, hi, 0.1, loggiaDark);
  }
  const south = wallFace(SW, SE);
  plate(out, 'tower', south, 0, -1.2, south.length, 60, 0, white);
  FLOORS.forEach(([y0, y1, whole], i) => {
    const corner = whole ? NW : CUT,
      north = wallFace(NE, corner);
    plate(out, 'tower', wallFace(corner, SW), 0, y0, wallFace(corner, SW).length, y1, 0, white);
    plate(out, 'tower', north, 0, y0, north.length, y1, 0, white);
    const a = Math.max(0.4, y0 + 0.9),
      b = y1 - 0.9;
    plate(out, 'glass', north, 1.2, a, north.length - 1.2, b, 0.05, i % 2 ? pane : paneLight);
    if (detail === 2)
      for (let k = 1; k < 9; k++) {
        const u = 1.2 + ((north.length - 2.4) * k) / 9;
        plate(out, 'trim', north, u - 0.09, a, u + 0.09, b, 0.1, steel);
      }
    if (whole) {
      lid(out, 'tower', [NE, NW, CUT], y1, white);
      lid(out, 'tower', [NE, NW, CUT], y0, loggia, false);
    }
  });
  lid(out, 'tower', [SE, NE, CUT, SW], 60, deck);
  // Glazed slit that opens toward the ground.
  const at = (x, y, d) => south.P(((x - SW[0]) / (SE[0] - SW[0])) * south.length, y, d);
  fan(
    out,
    'glass',
    [at(-69.4, 12.5, 0.06), at(-62.6, 12.5, 0.06), at(-69.3, 47, 0.06), at(-70.4, 28, 0.06)],
    pane,
  );
  if (detail === 2)
    for (let y = 15; y < 45; y += 3) {
      const r = -62.6 - (6.7 * (y - 12.5)) / 34.5,
        l = y > 28 ? -70.4 + (1.1 * (y - 28)) / 19 : -69.4 - (y - 12.5) / 15.5;
      quad4(
        out,
        'trim',
        at(l, y, 0.1),
        at(r, y, 0.1),
        at(r, y + 0.22, 0.1),
        at(l, y + 0.22, 0.1),
        silver,
      );
    }
  // Leaning strut, broader leg to the west and the open lift shaft between them.
  const lean = (x0, x1, line) => {
    // `line` is a convex outline [z, y], counterclockwise seen from the east with south to the left.
    const face = (x) => line.map(([z, y]) => [x, y, z]);
    fan(out, 'tower', face(x1), white);
    fan(out, 'tower', face(x0).reverse(), white);
    for (let i = 0; i < line.length; i++) {
      const p = line[i],
        q = line[(i + 1) % line.length];
      quad4(
        out,
        'tower',
        [x1, p[1], p[0]],
        [x0, p[1], p[0]],
        [x0, q[1], q[0]],
        [x1, q[1], q[0]],
        white,
      );
    }
  };
  lean(-70.9, -67.9, [
    [2.4, 12],
    [-0.7, 12],
    [-13.4, 63.8],
    [-10.4, 63.8],
  ]);
  lean(-70.9, -67.9, [
    [-11.2, 57.4],
    [-15, 57.4],
    [-15, 60.2],
    [-12.2, 60.2],
  ]);
  lean(-82.35, -76.5, [
    [-4.6, 12],
    [-14.2, 12],
    [-14.2, 44.5],
    [-13.4, 44.5],
  ]);
  const box = (x0, y0, z0, x1, y1, z1, slot, color) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
  box(-75.7, 12, -14.4, -71.35, 64.4, -11.3, 'glass', rgb('59656d'));
  if (detail) {
    for (const x of [-76, -71.6])
      for (const z of [-14.7, -11.5]) box(x, 12, z, x + 0.55, 65, z + 0.5, 'trim', steel);
    const n = detail === 2 ? 12 : 4;
    for (let i = 1; i <= n; i++) {
      const y = 12 + (52.6 * i) / n;
      box(-76.05, y - 0.35, -14.75, -71, y, -10.95, 'trim', steel);
    }
    box(-81.6, 44.5, -13.9, -76.8, 47.6, -12.3, 'trim', silver);
  }
}

/* ---------------------------------------------------------------- gold house */
function goldHouse(out, detail) {
  const C = [
    [45.75, 7.6],
    [61.9, 6.8],
    [62.8, 20.6],
    [46.3, 21.4],
  ];
  const P = (s, t) => lerp(lerp(C[0], C[1], s), lerp(C[3], C[2], s), t);
  const part = (s0, s1, t0, t1) => [P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)];
  // The farthest level carries the dark windows in the colour.
  const skin = detail ? gold : lerp(gold, dark, 0.12);
  const block = (ring, cornice, top) => {
    walls(out, 'gold', ring, -1.2, top, skin);
    lid(out, 'gold', ring, top, goldDark);
    if (!detail) return;
    for (const F of edges(ring)) {
      fbox(out, 'gold', F, -0.3, F.length + 0.3, cornice - 0.35, cornice, 0, 0.32, goldLight);
      if (detail === 2) {
        fbox(
          out,
          'gold',
          F,
          -0.15,
          F.length + 0.15,
          top - 0.22,
          top + 0.03,
          -0.05,
          0.16,
          goldLight,
          { bottom: true },
        );
        for (const u of [0.35, F.length - 0.35])
          plate(out, 'gold', F, u - 0.3, -1.2, u + 0.3, cornice - 0.35, 0.05, goldLight);
      }
    }
  };
  const tall = part(0, 1, 0.42, 1),
    mid = part(0.23, 0.62, 0, 0.42),
    eastWing = part(0.62, 1, 0, 0.42),
    westWing = part(0, 0.23, 0, 0.42);
  block(tall, 17, 21);
  block(mid, 17, 18.2);
  block(eastWing, 13.2, 14.4);
  block(westWing, 13.2, 14.4);
  if (!detail) return;
  const style = {
    color: rgb('25343a'),
    bar: goldLight,
    slot: 'gold',
    cols: 4,
    rows: detail === 2 ? 4 : 1,
    sill: detail === 2 ? goldLight : null,
    surround: detail === 2 ? goldLight : null,
  };
  if (detail === 1) style.cols = 1;
  const rows = [1.7, 5.7, 9.6, 13.4],
    h = 2.55;
  const south = facing(tall, 0, 1),
    east = facing(tall, 1, 0),
    west = facing(tall, -1, 0);
  windows(out, south, [0.53, 0.86], rows, 1.9, h, style);
  windows(out, east, [0.5], [...rows, 18], 1.7, h, style);
  windows(out, west, [0.5], [...rows, 18], 1.7, h, style);
  windows(out, facing(mid, 0, -1), [0.5], rows, 1.9, h, style);
  windows(out, facing(eastWing, 0, -1), [0.5], rows.slice(0, 3), 1.9, h, style);
  windows(out, facing(eastWing, 1, 0), [0.5], rows.slice(0, 3), 1.5, h, style);
  windows(out, facing(westWing, 0, -1), [0.5], rows.slice(0, 3), 1.2, h, style);
  windows(out, facing(westWing, -1, 0), [0.5], rows.slice(0, 3), 1.5, h, style);
  // Pilasters and blind arches of the street side.
  if (detail === 2) {
    for (const t of [0.27, 0.71])
      plate(
        out,
        'gold',
        south,
        south.length * t - 0.25,
        -1.2,
        south.length * t + 0.25,
        16.6,
        0.07,
        goldLight,
      );
    for (const t of [0.2, 0.38, 0.55, 0.72])
      plate(
        out,
        'gold',
        south,
        south.length * t - 0.2,
        17,
        south.length * t + 0.2,
        20.7,
        0.07,
        goldLight,
      );
    for (const y of [5.7, 9.6, 13.4])
      arched(out, south, south.length * 0.13, y, 2.1, 2.6, {
        color: gold,
        slot: 'gold',
        cols: 1,
        rows: 1,
        sill: goldLight,
        surround: goldLight,
      });
  }
}

/* ---------------------------------------------------------------- podium and cinema */
function podium(out, detail) {
  const bar = [
    [25.6, -36.7],
    [42.6, -37.9],
    [43.3, -25.9],
    [45.6, 7.4],
    [32.9, 8.7],
    [34.6, 34.1],
    [30.1, 35.05],
    [26.5, -24.6],
  ];
  walls(out, 'foam', bar, 8.5, 14, foamLight);
  lid(out, 'tower', bar, 14, deck);
  lid(out, 'trim', bar, 7.3, steel, false);
  walls(out, 'trim', bar, 7.3, 8.5, steel);
  // Glazed ground floor; its south end leans back under the bar.
  const low = [
    [26.7, -24.4],
    [43.2, -25.8],
    [45.5, 7.4],
    [32.8, 8.8],
    [33.4, 19],
    [29.4, 19.3],
  ];
  walls(out, 'foam', low, -1.2, 7.35, foam);
  const west =
    wallFace([26.7, -24.4], [29.4, 19.3]).normal[0] < 0
      ? wallFace([26.7, -24.4], [29.4, 19.3])
      : wallFace([29.4, 19.3], [26.7, -24.4]);
  const south = west.normal[0] < 0 && west.origin[1] < 0;
  const end = south ? west.length : 0,
    s = south ? 1 : -1;
  fan(
    out,
    'foam',
    s > 0
      ? [west.P(end, 0, 0), west.P(end + 5, 7.3, 0), west.P(end, 7.3, 0)]
      : [west.P(end, 0, 0), west.P(end, 7.3, 0), west.P(end - 5, 7.3, 0)],
    foam,
  );
  const hall = [
    [43.3, -25.9],
    [60, -26.8],
    [61.9, 6.75],
    [45.6, 7.5],
  ];
  flat(out, 'foam', hall, 8.6, foam);
  if (!detail) {
    plate(out, 'glass', west, 4, 1, west.length - 4, 6.6, 0.08, pane);
    return;
  }
  const glaze = (F, a, b, n) => {
    plate(out, 'glass', F, a, 1, b, 6.6, 0.05, pane);
    if (detail < 2) return;
    for (let i = 0; i <= n; i++) {
      const u = a + ((b - a) * i) / n;
      fbox(out, 'trim', F, u - 0.13, u + 0.13, -0.4, 6.75, 0, 0.32, silver);
      if (i < n && i >= 3 && i < n - 4)
        plate(out, 'trim', F, u + 0.13, 3.7, a + ((b - a) * (i + 1)) / n - 0.13, 3.95, 0.1, silver);
    }
  };
  glaze(west, 3, west.length - 4.5, 16);
  glaze(facing(hall, 0, -1), 1.5, 15.2, 6);
  glaze(facing(hall, 1, 0), 2, 31.5, 12);
  if (detail === 2) {
    // Panel joints of the upper bar, round holes in the steel and posts under its two ends.
    for (const F of edges(bar))
      for (let u = 2.4; u < F.length - 1; u += 2.4)
        plate(out, 'trim', F, u - 0.03, 8.5, u + 0.03, 13.95, 0.035, foam);
    const side = facing(bar, -1, 0);
    for (const a of [0.03, 0.055, 0.08, 0.105, 0.9, 0.925, 0.95, 0.975]) {
      const u = side.length * a;
      fan(
        out,
        'glass',
        Array.from({ length: 8 }, (_, k) =>
          side.P(
            u + 0.3 * Math.cos((k * Math.PI) / 4),
            7.9 + 0.3 * Math.sin((k * Math.PI) / 4),
            0.05,
          ),
        ),
        dark,
      );
    }
    for (const [x, z] of [
      [26.2, -36.1],
      [41.9, -37.2],
      [30.7, 33.9],
      [33.9, 33.3],
    ])
      abox(out, 'trim', [x - 0.2, -0.6, z - 0.2], [x + 0.2, 7.32, z + 0.2], steel, {
        bottom: false,
      });
  }
  // East glazing of the narrow bar above the old gabled hall.
  const strips = edges(bar).filter((F) => F.length > 24 && F.length < 27 && F.normal[0] > 0.9);
  for (const F of strips) plate(out, 'glass', F, 0.8, 8.7, F.length - 4, 11.4, 0.06, pane);
}
function cinema(out, detail) {
  const ring = [
    [-9, -25.9],
    [2.1, -26.7],
    [5.1, 18.5],
    [5.4, 22.2],
    [-5.8, 22.9],
    [-5.7, 19],
  ];
  walls(out, 'mirror', ring, -1.2, 7.5, mirrorTone);
  lid(out, 'tower', ring, 7.5, rgb('77806a'));
  if (detail < 2) return;
  for (const F of edges(ring)) {
    if (F.length < 8) continue;
    const n = Math.round(F.length / 5.6);
    for (let i = 1; i < n; i++)
      plate(
        out,
        'trim',
        F,
        (F.length * i) / n - 0.04,
        0,
        (F.length * i) / n + 0.04,
        7.5,
        0.035,
        dark,
      );
    plate(out, 'trim', F, 0, 0.35, F.length, 0.45, 0.04, dark);
    plate(out, 'trim', F, 0, 5.1, F.length, 5.2, 0.04, dark);
  }
}

/* ---------------------------------------------------------------- distillery halls */
function depots(out, detail) {
  const east = [
      [-61.2, 50.7],
      [-44.2, 48],
      [-48.2, -15.6],
      [-65.3, -14.6],
    ],
    west = [
      [-78.4, 53.6],
      [-61.25, 50.75],
      [-65.35, -14.6],
      [-82.4, -13.8],
    ];
  for (const ring of [east, west]) pitched(out, ring, 13.4, 17.6, cream, brown, { over: 0.4 });
  if (!detail) return;
  const bands = (F, n, y0, y1, low) => {
    for (let i = 0; i <= n; i++) {
      const u = Math.min(F.length - 0.35, Math.max(0.35, (F.length * i) / n));
      plate(out, 'trim', F, u - 0.28, low, u + 0.28, 13.2, 0.06, orange);
      if (i < n) plate(out, 'glass', F, u + 1, y0, u + F.length / n - 1.2, y1, 0.05, dark);
    }
  };
  bands(facing(east, 1, 0), detail === 2 ? 12 : 6, 9.6, 11.2, 0);
  bands(facing(west, -1, 0), detail === 2 ? 12 : 6, 3, 4.4, 0);
  for (const ring of [east, west]) bands(facing(ring, 0, 1), 3, 3, 4.2, 0);
  if (detail === 2) {
    const F = facing(west, 0, 1);
    plate(out, 'trim', F, F.length / 2 - 1.6, 0, F.length / 2 + 1.6, 3.8, 0.1, shutter);
  }
}
function southRange(out, detail) {
  const s = (x) => 48 - (x + 44.2) * 0.1706,
    n = (x) => 35.1 - (x + 45.1) * 0.0672;
  flat(
    out,
    'plaster',
    [
      [-45, n(-45)],
      [-20.7, n(-20.7)],
      [-20.7, s(-20.7)],
      [-44.2, 48],
    ],
    6.3,
    cream,
  );
  for (const [a, b] of [
    [-20.7, -7.6],
    [-7.6, 5.5],
  ]) {
    const ring = [
      [a, s(a)],
      [b, s(b)],
      [b, n(b)],
      [a, n(a)],
    ];
    pitched(out, ring, 6.4, 9.3, cream, brown, { over: 0.02 });
    if (detail) {
      const F = facing(ring, 0, 1);
      for (const t of [0.03, 0.5, 0.97])
        plate(
          out,
          'trim',
          F,
          F.length * t - 0.26,
          0,
          F.length * t + 0.26,
          t === 0.5 ? 8.8 : 6.4,
          0.06,
          orange,
        );
      for (const t of [0.26, 0.74])
        plate(out, 'glass', F, F.length * t - 2.1, 3, F.length * t + 2.1, 4, 0.05, dark);
      const N = facing(ring, 0, -1);
      windows(out, N, [0.2, 0.5, 0.8], [1], 1.8, 3, {
        cols: detail === 2 ? 3 : 1,
        rows: detail === 2 ? 4 : 1,
        sill: null,
      });
    }
  }
  if (detail) {
    const F = wallFace([-44.2, 48], [-20.7, s(-20.7)]);
    for (let i = 0; i < 4; i++) {
      plate(out, 'trim', F, 0.5 + i * 5.8, 0, 1.05 + i * 5.8, 6.2, 0.06, orange);
      plate(out, 'glass', F, 1.9 + i * 5.8, 3, 5.4 + i * 5.8, 4, 0.05, dark);
    }
  }
  // Two-storey house with shutters: high plain wall to the square, tiled slope to the court.
  const h = [
    [5.5, 31.7],
    [29.8, 30.4],
    [30, 35.1],
    [6.2, 39.4],
  ];
  const S = wallFace(h[3], h[2]),
    N = wallFace(h[1], h[0]);
  walls(out, 'plaster', h, -1.2, 7.6, cream);
  plate(out, 'plaster', S, 0, 7.6, S.length, 9.2, 0, cream);
  quad4(out, 'tile', V([29.8, 29.6], 7.5), V([5.5, 30.9], 7.5), V(h[3], 9.2), V(h[2], 9.2), clay);
  tri(out, 'plaster', V(h[1], 7.6), V(h[2], 9.2), V(h[2], 7.6), cream);
  tri(out, 'plaster', V(h[0], 7.6), V(h[3], 7.6), V(h[3], 9.2), cream);
  if (detail === 1)
    for (const F of [S, N])
      for (const t of even(7)) {
        plate(out, 'glass', F, F.length * t - 0.9, 5, F.length * t + 0.9, 6.7, 0.05, shutter);
        plate(out, 'glass', F, F.length * t - 0.6, 0.4, F.length * t + 0.6, 2.9, 0.05, dark);
      }
  if (detail === 2) {
    for (const F of [S, N]) {
      shuttered(out, F, even(7), 5, 1.05, 1.7);
      windows(
        out,
        F,
        even(7).filter((_, i) => i % 2),
        [0.9],
        1.1,
        2,
        { cols: 2, rows: 3 },
      );
      windows(
        out,
        F,
        even(7).filter((_, i) => i % 2 === 0),
        [0],
        1.3,
        2.9,
        { cols: 2, rows: 3, sill: null },
      );
      plate(out, 'plaster', F, 0, 3.9, F.length, 4.15, 0.05, creamPale);
    }
    plate(out, 'plaster', S, 0, 8.75, S.length, 9.15, 0.1, creamPale);
  }
}
function eastRange(out, detail) {
  // Gabled hall with a tiled roof beside the gold house.
  const hall = [
    [34.7, 34.2],
    [47, 31.8],
    [45.65, 7.5],
    [33, 8.78],
  ];
  pitched(out, hall, 7, 10.5, creamPale, clay, { over: 0.35 });
  const gate = [
    [47.05, 21.45],
    [72.6, 21.4],
    [73.05, 27.6],
    [47.05, 31.8],
  ];
  flat(out, 'plaster', gate, 6.1, creamPale);
  const press = [
    [73.1, 27.6],
    [83.1, 26],
    [81.9, 1.65],
    [71.75, 2.4],
  ];
  pitched(out, press, 7.2, 10.8, creamPale, brown, { over: 0.35 });
  const library = [
    [80.1, -28.1],
    [70.1, -27.4],
    [71.7, 2.35],
    [81.9, 1.6],
  ];
  pitched(out, library, 9, 11.8, cream, brown, { over: 0.7, hip: 5 });
  const house = [
    [58.5, -52.2],
    [59.5, -39.9],
    [72.95, -40.8],
    [72.7, -52.8],
  ];
  pitched(out, house, 12, 14.6, cream, brown, { over: 0.8, hip: 5.5 });
  const annex = [
    [72.75, -52.8],
    [78.6, -53.2],
    [78.9, -45.8],
    [72.95, -45.3],
  ];
  flat(out, 'plaster', annex, 6.4, cream);
  if (!detail) return;
  const fine = detail === 2,
    grid = fine ? { cols: 4, rows: 4 } : { cols: 1, rows: 1, sill: null };
  const g = facing(hall, 0, 1);
  arched(out, g, g.length / 2, 0.9, 2, 5.2, grid);
  windows(out, g, [0.2, 0.8], [1.2], 1.6, 3.4, grid);
  const t = facing(gate, 0, 1);
  windows(out, t, [0.56, 0.7, 0.86], [1.6], 1.5, 2.9, grid);
  if (fine) windows(out, t, [0.08, 0.2, 0.32, 0.44], [1.5], 1, 1.4, { cols: 3, rows: 2 });
  const p = facing(press, 0, 1);
  windows(out, p, [0.27, 0.73], [1, 5], 1.35, 2.6, grid);
  windows(out, facing(press, 1, 0), even(5), [1, 4.6], 1.3, 2.2, grid);
  const books = facing(library, 1, 0),
    head = facing(library, 0, -1);
  windows(out, books, even(7), [1, 5.4], 1.4, 2.5, grid);
  windows(out, head, [0.25, 0.75], [1, 5.4], 1.4, 2.5, grid);
  for (const F of [facing(house, 1, 0), facing(house, 0, 1), facing(house, 0, -1)])
    for (const y of [1.1, 5, 8.8]) {
      if (F.normal[0] > 0.9 && y < 6) continue;
      if (fine) shuttered(out, F, even(3), y, 1.1, 1.9);
      else
        for (const u of even(3))
          plate(out, 'glass', F, F.length * u - 0.9, y, F.length * u + 0.9, y + 1.9, 0.05, shutter);
    }
  if (!fine) return;
  for (const F of [books, head, facing(library, -1, 0)])
    plate(out, 'plaster', F, 0, 4.35, F.length, 4.6, 0.05, creamPale);
  const a = facing(annex, 1, 0);
  shuttered(out, a, [0.3], 1.4, 1.1, 1.8);
  plate(out, 'trim', a, a.length * 0.72 - 0.75, 0, a.length * 0.72 + 0.75, 3, 0.05, shutter);
  for (const F of edges(annex))
    fbox(out, 'plaster', F, -0.1, F.length + 0.1, 6.4, 7.3, -0.15, 0.1, creamPale, {
      bottom: true,
    });
  // Gate posts and railings on the street between house and library.
  const gateLine = wallFace([80.1, -28.2], [78.95, -45.3]);
  for (const u of [0.5, 6.2, 11.6, 16.2])
    fbox(out, 'plaster', gateLine, u - 0.4, u + 0.4, -0.5, 3.6, -0.8, 0, creamPale);
  for (let u = 6.9; u < 15.8; u += 0.42) {
    if (Math.abs(u - 11.6) < 0.5) continue;
    plate(out, 'trim', gateLine, u - 0.03, 0.1, u + 0.03, 2.7, -0.4, shutter);
    quad4(
      out,
      'trim',
      gateLine.P(u + 0.03, 0.1, -0.42),
      gateLine.P(u - 0.03, 0.1, -0.42),
      gateLine.P(u - 0.03, 2.7, -0.42),
      gateLine.P(u + 0.03, 2.7, -0.42),
      shutter,
    );
  }
}
function northRange(out, detail) {
  // Long hall with pale strips between arched windows and a raised platform to the court.
  const hall = [
    [1.1, -36.2],
    [0.2, -48.6],
    [58.45, -52.2],
    [59.45, -39.9],
  ];
  pitched(out, [hall[1], hall[0], hall[3], hall[2]], 7, 8.4, cream, brown, { over: 0.9 });
  const west = [
    [0.15, -48.6],
    [1.05, -36.2],
    [-17.2, -35.2],
    [-17.5, -42.7],
  ];
  flat(out, 'plaster', west, 6, cream);
  flat(
    out,
    'plaster',
    [
      [-17.55, -42.7],
      [-17.25, -35.2],
      [-37.3, -34],
      [-37.8, -36.7],
    ],
    5,
    cream,
  );
  if (!detail) return;
  const court = facing(hall, 0, 1),
    rail = facing(hall, 0, -1);
  const n = 11;
  for (const F of [court, rail])
    for (let i = 0; i < n; i++) {
      const mid = (F.length * (i + 0.5)) / n,
        door = F === court && i % 3 === 1;
      for (const s of [-1.75, 1.75])
        plate(out, 'plaster', F, mid + s - 0.17, 1, mid + s + 0.17, 6.7, 0.08, strip);
      if (door) {
        plate(out, 'trim', F, mid - 1, 1, mid + 1, 3.9, 0.06, rgb('55656d'));
        arched(out, F, mid, 3.95, 2, 1.4, { cols: detail === 2 ? 5 : 1, rows: 1, sill: null });
      } else
        arched(out, F, mid, 2.3, 1.8, 3.1, {
          cols: detail === 2 ? 4 : 1,
          rows: detail === 2 ? 3 : 1,
          sill: detail === 2 ? strip : null,
          color: rgb('4b5b63'),
        });
    }
  if (detail === 2) {
    fbox(out, 'tower', court, 0.5, court.length - 0.5, -0.8, 1, 0, 1.9, foam);
    for (const i of [1, 4, 7, 10]) {
      const mid = (court.length * (i + 0.5)) / n;
      for (let k = 0; k < 4; k++)
        fbox(
          out,
          'tower',
          court,
          mid - 1.3,
          mid + 1.3,
          -0.8,
          0.8 - k * 0.2,
          1.9 + k * 0.32,
          2.22 + k * 0.32,
          foamLight,
        );
    }
    windows(out, facing(west, 0, 1), even(3), [1.6], 1.6, 2.8, { cols: 3, rows: 3 });
  }
}
function cistern(out, detail) {
  const ring = [
    [-23.3, -15.6],
    [-20.6, 23.5],
    [-28.1, 24.1],
    [-31.2, 23.1],
    [-32.4, 22.1],
    [-34.5, 19.1],
    [-36.3, -7.7],
    [-35.3, -11.7],
    [-33.1, -14.1],
    [-30.4, -15.2],
  ];
  flat(out, 'plaster', ring, 9.5, cream);
  if (!detail) return;
  for (const F of edges(ring)) {
    plate(out, 'plaster', F, 0, 9, F.length, 9.4, 0.08, creamPale);
    if (F.length < 25) continue;
    windows(out, F, even(3), [0.8], 2.6, 6.6, {
      cols: detail === 2 ? 4 : 1,
      rows: detail === 2 ? 6 : 1,
      sill: null,
    });
    if (detail === 2)
      for (let i = 0; i <= 6; i++)
        plate(
          out,
          'plaster',
          F,
          Math.min(F.length - 0.5, (F.length * i) / 6),
          0,
          Math.min(F.length, (F.length * i) / 6 + 0.5),
          9,
          0.06,
          creamPale,
        );
  }
}
function build(out, detail) {
  tower(out, detail);
  goldHouse(out, detail);
  podium(out, detail);
  cinema(out, detail);
  depots(out, detail);
  southRange(out, detail);
  eastRange(out, detail);
  northRange(out, detail);
  cistern(out, detail);
}
export const buildModel = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
