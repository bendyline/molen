/**
 * Bharat Kala Bhavan, Banaras Hindu University: a long two-storey museum in cream plaster with dark red
 * eaves, bands, window hoods and balcony; an octagonal middle block with a white-columned porch, a balcony
 * with the name board and an open loggia above it.
 *
 * Model axes: +Z the garden front (north-northwest), +X to the right of the front seen from outside, y 0 the drive.
 * The plan follows OpenStreetMap way 322459733; the middle and all heights are read from one open photograph.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  cream: { graph: 'plaster_lime', slot: 'wall', roughness: 0.85, metallic: 0 },
  red: { graph: 'plaster_lime', slot: 'trim', roughness: 0.8, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Louvered window',
    slot: 'window',
    roughness: 0.24,
    metallic: 0,
  },
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
};

const cream = rgb('e6dcbd'),
  creamDim = rgb('d5caa9'),
  pebble = rgb('c2b798'),
  red = rgb('93393b'),
  redDark = rgb('7a2f33'),
  redFar = rgb('8d3a3c'),
  white = rgb('ebeae4'),
  louver = rgb('4d5760'),
  dark = rgb('3a3634'),
  grille = rgb('6d6a66'),
  winFar = rgb('69474a'),
  wallFar = rgb('ded2b2'),
  floor = rgb('b3a592'),
  roofTint = rgb('b9b1a0'),
  board = rgb('c3d2de'),
  ink = rgb('2b4a7c');
const DEG = Math.PI / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v) => {
  const d = Math.hypot(...v) || 1;
  return v.map((n) => n / d);
};
const neg = (v) => v.map((n) => -n);
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];

/** One triangle turned so that it is seen from the side `look` points to. */
function tri(out, slot, a, b, c, look, tint) {
  let n = cross(sub(b, a), sub(c, a));
  if (Math.hypot(...n) < 1e-5) return;
  if (dot(n, look) < 0) {
    [b, c] = [c, b];
    n = neg(n);
  }
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
  ];
  out.addTriangle(slot, 'palette:#ffffff', [a, b, c], unit(n), uv, tint);
}
function quad(out, slot, a, b, c, d, look, tint) {
  tri(out, slot, a, b, c, look, tint);
  tri(out, slot, a, c, d, look, tint);
}
/** A wall frame: a point on the ground, `deg` the way it faces (0 is +Z, 90 is +X), s to the right as seen from outside. */
const frame = (x, z, deg, y = 0) => ({
  o: [x, y, z],
  s: [Math.cos(deg * DEG), 0, -Math.sin(deg * DEG)],
  n: [Math.sin(deg * DEG), 0, Math.cos(deg * DEG)],
});
const at = (F, s, h, d = 0) => F.o.map((v, i) => v + F.s[i] * s + F.n[i] * d + (i === 1 ? h : 0));
/** A flat rectangle in the wall plane. */
function panel(out, slot, F, s0, s1, h0, h1, d, tint) {
  quad(
    out,
    slot,
    at(F, s0, h0, d),
    at(F, s1, h0, d),
    at(F, s1, h1, d),
    at(F, s0, h1, d),
    F.n,
    tint,
  );
}
/** A box in a wall frame; `skip` names faces that sit in something: f(ront) b(ack) l r t u(nder). */
function slab(out, slot, F, [s0, s1], [h0, h1], [d0, d1], tint, skip = 'bu') {
  const p = (s, h, d) => at(F, s, h, d);
  if (!skip.includes('f')) panel(out, slot, F, s0, s1, h0, h1, d1, tint);
  if (!skip.includes('b'))
    quad(out, slot, p(s0, h0, d0), p(s1, h0, d0), p(s1, h1, d0), p(s0, h1, d0), neg(F.n), tint);
  if (!skip.includes('l'))
    quad(out, slot, p(s0, h0, d0), p(s0, h0, d1), p(s0, h1, d1), p(s0, h1, d0), neg(F.s), tint);
  if (!skip.includes('r'))
    quad(out, slot, p(s1, h0, d0), p(s1, h0, d1), p(s1, h1, d1), p(s1, h1, d0), F.s, tint);
  if (!skip.includes('t'))
    quad(out, slot, p(s0, h1, d0), p(s1, h1, d0), p(s1, h1, d1), p(s0, h1, d1), UP, tint);
  if (!skip.includes('u'))
    quad(out, slot, p(s0, h0, d0), p(s1, h0, d0), p(s1, h0, d1), p(s0, h0, d1), DOWN, tint);
}
/** Lobed arch line: an odd number of flat scallops with points between them that look into the opening, and a raised tip. */
function cusped(half, spring, rise, lobes) {
  const w = Math.PI / lobes,
    line = [[-half, spring]];
  for (let j = 0; j < lobes; j++) {
    const mid = j === (lobes - 1) / 2,
      steps = mid
        ? [
            [0.24, 1],
            [0.5, 1.12],
            [0.76, 1],
          ]
        : [
            [0.24, 1],
            [0.76, 1],
          ];
    for (const [t, k] of [...steps, ...(j + 1 < lobes ? [[1, 0.89]] : [])]) {
      const a = w * (j + t);
      line.push([-half * k * Math.cos(a), spring + rise * k * Math.sin(a)]);
    }
  }
  return [...line, [half, spring]];
}
/** Arch line from left to right over a half width; `pointed` bends the shoulders and gives a peak. */
function arch(half, spring, rise, n, pointed = false) {
  if (!rise)
    return [
      [-half, spring],
      [half, spring],
    ];
  if (pointed === 'cusp') return cusped(half, spring, rise, n);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = -1 + (2 * i) / n,
      a = Math.abs(t);
    if (!pointed)
      return [-half * Math.cos((Math.PI * i) / n), spring + rise * Math.sin((Math.PI * i) / n)];
    return [half * t, spring + rise * (0.72 * Math.sqrt(Math.max(0, 1 - a * a)) + 0.28 * (1 - a))];
  });
}
/**
 * A wall field with openings side by side. An opening is { s, half, sill, spring, rise, n, pointed, depth, back, side }:
 * reveals run in by `depth` and end at a `back` face of [slot, tint] (none when null).
 */
function wall(out, slot, F, s0, s1, h0, h1, d, tint, openings = []) {
  let from = s0;
  for (const o of [...openings].sort((a, b) => a.s - b.s)) {
    const l = o.s - o.half,
      r = o.s + o.half;
    if (l > from + 1e-6) panel(out, slot, F, from, l, h0, h1, d, tint);
    if (o.sill > h0 + 1e-6) panel(out, slot, F, l, r, h0, o.sill, d, tint);
    opening(out, slot, F, o, h1, d, tint);
    from = r;
  }
  if (s1 > from + 1e-6) panel(out, slot, F, from, s1, h0, h1, d, tint);
}
function opening(out, slot, F, o, top, d, tint) {
  const line = arch(o.half, o.spring, o.rise ?? 0, o.n ?? 8, o.pointed).map(([s, h]) => [
      s + o.s,
      h,
    ]),
    side = o.side ?? [slot, tint],
    e = d - o.depth,
    l = o.s - o.half,
    r = o.s + o.half;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad(
      out,
      slot,
      at(F, a[0], a[1], d),
      at(F, b[0], b[1], d),
      at(F, b[0], top, d),
      at(F, a[0], top, d),
      F.n,
      tint,
    );
    quad(
      out,
      side[0],
      at(F, a[0], a[1], d),
      at(F, b[0], b[1], d),
      at(F, b[0], b[1], e),
      at(F, a[0], a[1], e),
      look(F, o, a, b),
      side[1],
    );
    if (o.back)
      quad(
        out,
        o.back[0],
        at(F, a[0], o.sill, e),
        at(F, b[0], o.sill, e),
        at(F, b[0], b[1], e),
        at(F, a[0], a[1], e),
        F.n,
        o.back[1],
      );
  }
  quad(
    out,
    side[0],
    at(F, l, o.sill, d),
    at(F, l, o.sill, e),
    at(F, l, line[0][1], e),
    at(F, l, line[0][1], d),
    F.s,
    side[1],
  );
  quad(
    out,
    side[0],
    at(F, r, o.sill, d),
    at(F, r, o.sill, e),
    at(F, r, line[0][1], e),
    at(F, r, line[0][1], d),
    neg(F.s),
    side[1],
  );
  if (!o.open)
    quad(
      out,
      side[0],
      at(F, l, o.sill, d),
      at(F, r, o.sill, d),
      at(F, r, o.sill, e),
      at(F, l, o.sill, e),
      UP,
      side[1],
    );
}
/** Inner side of an arch line: toward the middle of the opening and down. */
const look = (F, o, a, b) => {
  const m = o.s - (a[0] + b[0]) / 2;
  return [F.s[0] * m, -0.6 * o.half, F.s[2] * m];
};
/** A turned body over [radius, height] pairs; `wave` changes the radius around it. */
function lathe(
  out,
  slot,
  [cx, cz],
  profile,
  sides,
  tint,
  { turn = 0.5, wave = null, cap = false } = {},
) {
  const p = (i, [r, y]) => {
    const a = ((i + turn) * 2 * Math.PI) / sides,
      q = wave ? r * wave(i) : r;
    return [cx + q * Math.sin(a), y, cz + q * Math.cos(a)];
  };
  for (let j = 0; j + 1 < profile.length; j++) {
    const [a, b] = [profile[j], profile[j + 1]];
    for (let i = 0; i < sides; i++) {
      const t = ((i + turn + 0.5) * 2 * Math.PI) / sides,
        rise = b[1] - a[1],
        out3 = [Math.sin(t) * rise, a[0] - b[0], Math.cos(t) * rise];
      quad(out, slot, p(i, a), p(i + 1, a), p(i + 1, b), p(i, b), out3, tint);
    }
  }
  const last = profile[profile.length - 1];
  if (cap)
    for (let i = 1; i + 1 < sides; i++)
      tri(out, slot, p(0, last), p(i, last), p(i + 1, last), UP, tint);
}
/** A plan polygon [x, z] split in triangles. */
function clip(ring) {
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const P = area < 0 ? [...ring].reverse() : [...ring],
    T = [],
    turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = 0; P.length > 3 && guard < 5000; guard++) {
    const i = P.findIndex((b, k) => {
      const a = P[(k + P.length - 1) % P.length],
        c = P[(k + 1) % P.length];
      if (turn(a, b, c) <= 1e-9) return false;
      return !P.some(
        (q) =>
          q !== a &&
          q !== b &&
          q !== c &&
          turn(a, b, q) >= -1e-9 &&
          turn(b, c, q) >= -1e-9 &&
          turn(c, a, q) >= -1e-9,
      );
    });
    const k = i < 0 ? 0 : i;
    T.push([P[(k + P.length - 1) % P.length], P[k], P[(k + 1) % P.length]]);
    P.splice(k, 1);
  }
  T.push(P);
  return T;
}
function flat(out, slot, ring, y, tint, up = true) {
  for (const t of clip(ring)) tri(out, slot, ...t.map(([x, z]) => [x, y, z]), up ? UP : DOWN, tint);
}
/** Plan of the walls, clockwise seen from above with the front at the bottom. */
const EAST = [
    [-52.7, -12.1],
    [-52.7, 5.4],
    [-55, 5.4],
    [-55, 11.2],
    [-47.6, 11.2],
    [-47.6, 7.3],
    [-39.9, 7.3],
    [-39.9, 10.5],
    [-32.4, 10.5],
    [-32.4, 3.9],
  ],
  MIDDLE = [
    [-13.6, 3.9],
    [-13.6, 7.6],
    [-10.9, 7.6],
    [-10.9, 12.5],
    [-8.85, 14.8],
  ],
  LOGGIA = [
    [-3.3, 14.8],
    [-3.3, 16.3],
  ],
  WEST = [
    [33.8, 3.9],
    [33.8, 11.2],
    [41.4, 11.2],
    [41.4, 8.1],
    [48.4, 8.1],
    [48.4, 11.5],
    [57, 11.5],
    [57, 3.7],
    [54.3, 3.7],
    [54.3, -6.8],
    [57.1, -6.8],
    [57.1, -15],
    [53.3, -15],
    [53.3, -39.4],
    [34.6, -39.4],
    [34.6, -12.1],
  ];
const mirror = (list) => list.map(([x, z]) => [-x, z]).reverse();
const RING = [...EAST, ...MIDDLE, ...mirror(MIDDLE), ...WEST],
  TOP = [...EAST, ...MIDDLE, ...LOGGIA, ...mirror(LOGGIA), ...mirror(MIDDLE), ...WEST];
const EAVE = 10.45,
  PARAPET = 11.7,
  BAND = 5.95;

/** Every side of a plan as a wall frame about its middle, with half its length. */
const sides = (ring) =>
  ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      dx = b[0] - a[0],
      dz = b[1] - a[1];
    return {
      F: frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx) / DEG),
      half: Math.hypot(dx, dz) / 2,
      front: a[1] > 7 && b[1] > 7 && Math.abs(a[0]) < 11 && Math.abs(b[0]) < 11,
      main: a[1] === 14.8 && b[1] === 14.8,
    };
  });
/** The plan moved outward by `d`, corners mitred. */
function offset(ring, d) {
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length],
      n = [
        [a, p],
        [p, b],
      ].map(([u, v]) => {
        const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
        return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l];
      }),
      k = d / (1 + n[0][0] * n[1][0] + n[0][1] * n[1][1]);
    return [p[0] + (n[0][0] + n[1][0]) * k, p[1] + (n[0][1] + n[1][1]) * k];
  });
}
/** A strip between two plans of the same count of corners at two heights. */
function strip(out, slot, a, ya, b, yb, up, tint) {
  a.forEach((p, i) => {
    const k = (i + 1) % a.length,
      q = a[k],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = [-(q[1] - p[1]) / l, 0, (q[0] - p[0]) / l];
    quad(
      out,
      slot,
      [p[0], ya, p[1]],
      [q[0], ya, q[1]],
      [b[k][0], yb, b[k][1]],
      [b[i][0], yb, b[i][1]],
      up === 0 ? n : up === 2 ? neg(n) : [n[0] * 0.05, up, n[2] * 0.05],
      tint,
    );
  });
}
/** Sloping eave around a plan: top, lip and underside. */
function eave(out, ring, reach, y, rise, tint, detail) {
  const o = offset(ring, reach),
    i = offset(ring, -0.02);
  strip(out, 'red', o, y + 0.16, i, y + 0.16 + rise, 1, tint);
  strip(out, 'red', o, y, o, y + 0.16, 0, tint);
  strip(out, 'red', o, y, i, y, -1, detail ? redDark : tint);
}
/** A flat cut-out plate in a wall frame. */
function plate(out, slot, F, points, d0, d1, tint) {
  for (const t of clip(points)) tri(out, slot, ...t.map(([s, h]) => at(F, s, h, d1)), F.n, tint);
  const c = points.reduce(
    ([a, b], p) => [a + p[0] / points.length, b + p[1] / points.length],
    [0, 0],
  );
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length],
      m = [(p[0] + q[0]) / 2 - c[0], (p[1] + q[1]) / 2 - c[1]];
    quad(
      out,
      slot,
      at(F, ...p, d0),
      at(F, ...q, d0),
      at(F, ...q, d1),
      at(F, ...p, d1),
      F.s.map((v, j) => v * m[0] + (j === 1 ? m[1] : 0)),
      tint,
    );
  });
}

const LOW = [1.3, 3.5],
  HIGH = [7, 9.2];
/** Window with red frame; hood above, and on the middle block a crest. */
function window(out, F, s, [y0, y1], half, detail, fine, upper, sunk) {
  const f = half + 0.24;
  if (detail < 2) {
    panel(out, 'red', F, s - f - 0.1, s + f + 0.1, y0 - 0.25, y1 + 0.45, 0.05, red);
    panel(out, 'glass', F, s - half, s + half, y0, y1, 0.09, louver);
    return;
  }
  if (sunk) {
    slab(out, 'red', F, [s - f, s - half], [y0, y1], [-0.02, 0.1], red, 'btu');
    slab(out, 'red', F, [s + half, s + f], [y0, y1], [-0.02, 0.1], red, 'btu');
    slab(out, 'red', F, [s - f, s + f], [y1, y1 + 0.26], [-0.02, 0.1], red, fine ? 'btu' : 'btulr');
  } else {
    slab(out, 'red', F, [s - f, s + f], [y0, y1 + 0.26], [-0.02, 0.06], red, 'btu');
    panel(out, 'glass', F, s - half, s + half, y0, y1, 0.08, louver);
  }
  slab(
    out,
    'red',
    F,
    [s - f - 0.08, s + f + 0.08],
    [y0 - 0.24, y0],
    [-0.02, 0.16],
    red,
    fine ? 'b' : 'blru',
  );
  // hood
  const h = y1 + 0.26,
    w = f + 0.32;
  quad(
    out,
    'red',
    at(F, s - w, h, 0.62),
    at(F, s + w, h, 0.62),
    at(F, s + w - 0.25, h + 0.24, 0),
    at(F, s - w + 0.25, h + 0.24, 0),
    [F.n[0], 1, F.n[2]],
    red,
  );
  quad(
    out,
    'red',
    at(F, s - w, h, 0.62),
    at(F, s + w, h, 0.62),
    at(F, s + w, h, 0),
    at(F, s - w, h, 0),
    DOWN,
    redDark,
  );
  if (sunk)
    for (const k of [-1, 1])
      tri(
        out,
        'red',
        at(F, s + k * w, h, 0.62),
        at(F, s + k * w, h, 0),
        at(F, s + k * (w - 0.25), h + 0.24, 0),
        F.s.map((v) => v * k),
        red,
      );
  if (!fine) return;
  for (const k of [-0.34, 0, 0.34])
    slab(
      out,
      'glass',
      F,
      [s - half, s + half],
      [(y0 + y1) / 2 + k * 2 - 0.02, (y0 + y1) / 2 + k * 2 + 0.03],
      [-0.16, -0.12],
      grille,
      'blru',
    );
  if (upper) {
    slab(out, 'red', F, [s - 0.72, s + 0.72], [h + 0.14, h + 0.42], [-0.02, 0.36], red, 'bu');
    slab(out, 'red', F, [s - 0.42, s + 0.42], [h + 0.42, h + 0.62], [-0.02, 0.24], red, 'bu');
  } else {
    plate(
      out,
      'red',
      F,
      [
        [-0.95, 0.12],
        [0.95, 0.12],
        [0.95, 0.42],
        [1.02, 0.72],
        [0.86, 0.92],
        [0.66, 0.78],
        [0.62, 0.55],
        [0.5, 1],
        [0.18, 1.28],
        [0, 1.56],
        [-0.18, 1.28],
        [-0.5, 1],
        [-0.62, 0.55],
        [-0.66, 0.78],
        [-0.86, 0.92],
        [-1.02, 0.72],
        [-0.95, 0.42],
      ].map(([x, y]) => [s + x, h + y]),
      -0.02,
      0.12,
      red,
    );
    plate(
      out,
      'red',
      F,
      [
        [-0.26, 0.42],
        [0.26, 0.42],
        [0.26, 0.85],
        [0, 1.12],
        [-0.26, 0.85],
      ].map(([x, y]) => [s + x, h + y]),
      0.1,
      0.16,
      redDark,
    );
  }
}
function walls(out, detail) {
  for (const { F, half, front, main } of sides(RING)) {
    const count = main || half < 1.6 ? 0 : Math.max(1, Math.round((half * 2) / 3.35)),
      narrow = half < 2,
      list = main
        ? [-7.4, 7.4]
        : Array.from({ length: count }, (_, i) => ((i + 0.5) / count - 0.5) * 2 * half),
      w = narrow ? 0.38 : 0.56,
      sunk = F.n[2] > 0.5,
      back = ['glass', louver],
      holes = (y) =>
        detail > 1 && sunk
          ? list.map((s) => ({
              s,
              half: w,
              sill: y[0],
              spring: y[1],
              depth: 0.2,
              back,
              side: ['red', redDark],
            }))
          : [];
    if (main) {
      // behind the porch a deep doorway, behind the loggia three louvered windows
      const door = [
        {
          s: 0,
          half: 2.55,
          sill: 0.8,
          spring: 4.4,
          depth: 2,
          open: true,
          side: ['cream', creamDim],
        },
      ];
      wall(out, 'cream', F, -half, half, 0.3, BAND, 0, cream, [
        ...holes(LOW),
        ...(detail ? door : []),
      ]);
      wall(out, 'cream', F, -half, half, BAND, EAVE, 0, cream, [
        ...holes(HIGH),
        ...(detail
          ? [-2.2, 0, 2.2].map((s) => ({
              s,
              half: 0.78,
              sill: detail > 1 ? 7.2 : 7,
              spring: 9.8,
              depth: 0.15,
              back,
              side: ['cream', creamDim],
            }))
          : []),
      ]);
    } else {
      wall(out, 'cream', F, -half, half, 0.3, BAND, 0, cream, holes(LOW));
      wall(out, 'cream', F, -half, half, BAND, EAVE + 0.02, 0, cream, holes(HIGH));
    }
    if (detail)
      for (const s of list)
        for (const [y, up] of [
          [LOW, false],
          [HIGH, true],
        ])
          window(out, F, s, y, w, detail, front && !narrow, up, sunk);
    // brackets below the eave
    if (detail > 1) {
      const step = front ? 0.62 : sunk ? 1.65 : 3.35,
        k = Math.floor((half * 2 - 0.3) / step);
      for (let i = 0; i < k; i++) {
        const s = (i - (k - 1) / 2) * step;
        if (main && Math.abs(s) < 3.3) continue;
        slab(
          out,
          'red',
          F,
          [s - 0.08, s + 0.08],
          [EAVE - 0.3, EAVE + 0.01],
          [-0.02, 0.62],
          red,
          'bt',
        );
      }
    }
  }
}
/** Pierced rosette in a parapet or rail. */
function rosette(out, F, s, y, r, d, detail) {
  const ring = Array.from({ length: 8 }, (_, i) => [
    s + r * Math.sin(((i + 0.5) * Math.PI) / 4),
    y + r * Math.cos(((i + 0.5) * Math.PI) / 4),
  ]);
  for (const t of clip(ring)) tri(out, 'red', ...t.map(([a, b]) => at(F, a, b, d)), F.n, red);
  if (detail < 2) return;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      p = (q, t) => at(F, s + r * q * Math.sin(t), y + r * q * Math.cos(t), d + 0.015);
    tri(out, 'cream', p(0.25, a), p(0.76, a - 0.36), p(0.76, a + 0.36), F.n, creamDim);
  }
}
function top(out, detail) {
  const rim = offset(TOP, -0.28),
    post = (F, s, y) => {
      slab(
        out,
        'cream',
        F,
        [s - 0.24, s + 0.24],
        [EAVE + 0.55, y + 0.12],
        [-0.3, 0.07],
        cream,
        'tu',
      );
      slab(out, 'red', F, [s - 0.3, s + 0.3], [y + 0.1, y + 0.24], [-0.34, 0.13], red, '');
      if (detail > 1)
        plate(
          out,
          'red',
          F,
          [
            [-0.26, 0.5],
            [0.26, 0.5],
            [0.08, 0.68],
            [0, 0.98],
            [-0.08, 0.68],
          ].map(([a, b]) => [s + a, EAVE + b + 0.08]),
          0.05,
          0.1,
          red,
        );
    };
  strip(out, 'cream', TOP, EAVE, TOP, PARAPET, 0, cream);
  strip(out, 'cream', TOP, PARAPET, rim, PARAPET, 1, detail ? creamDim : wallFar);
  strip(out, 'cream', rim, 10.95, rim, PARAPET, 2, creamDim);
  flat(out, 'roof', rim, 10.95, roofTint);
  eave(out, TOP, 1.15, EAVE, 0.36, detail ? red : redFar, detail);
  if (!detail) return;
  for (const { F, half } of sides(TOP)) {
    const loggia = F.o[2] > 16;
    if (loggia) {
      slab(out, 'cream', F, [-3.3, 3.3], [PARAPET - 0.02, 12.1], [-0.28, 0], cream, 'u');
      for (const s of [-3.06, -1.4, 1.4, 3.06]) post(F, s, 12.1);
      for (const s of [-2.23, 0, 2.23]) rosette(out, F, s, 11.62, 0.27, 0.02, detail);
      continue;
    }
    if (half < 1.2) continue;
    const n = Math.max(1, Math.round((half * 2) / 3.35));
    for (let i = 0; i < n; i++)
      if (detail > 1)
        rosette(out, F, ((i + 0.5) / n - 0.5) * 2 * half, 11.32, 0.24, 0.02, F.o[2] > 14 ? 2 : 1);
    if (detail > 1)
      for (let i = 1; i < n; i++)
        if (F.n[2] > -0.5 || i % 2) post(F, (i / n - 0.5) * 2 * half, PARAPET);
  }
}
/** Letters as plain strokes in a box of 1 by 1: [x0, y0, x1, y1]. */
const GLYPH = {
  A: [
    [0, 0, 0.2, 1],
    [0.8, 0, 1, 1],
    [0.2, 0.84, 0.8, 1],
    [0.2, 0.36, 0.8, 0.52],
  ],
  B: [
    [0, 0, 0.2, 1],
    [0.2, 0.84, 0.8, 1],
    [0.2, 0.42, 0.8, 0.58],
    [0.2, 0, 0.8, 0.16],
    [0.8, 0.1, 1, 0.9],
  ],
  H: [
    [0, 0, 0.2, 1],
    [0.8, 0, 1, 1],
    [0.2, 0.42, 0.8, 0.58],
  ],
  K: [
    [0, 0, 0.2, 1],
    [0.2, 0.42, 0.6, 0.58],
    [0.6, 0.52, 0.95, 1],
    [0.6, 0, 0.95, 0.48],
  ],
  L: [
    [0, 0, 0.2, 1],
    [0.2, 0, 0.9, 0.16],
  ],
  N: [
    [0, 0, 0.2, 1],
    [0.8, 0, 1, 1],
    [0.2, 0.5, 0.5, 0.85],
    [0.5, 0.15, 0.8, 0.5],
  ],
  R: [
    [0, 0, 0.2, 1],
    [0.2, 0.84, 0.8, 1],
    [0.2, 0.42, 0.8, 0.58],
    [0.8, 0.5, 1, 0.92],
    [0.7, 0, 0.92, 0.42],
  ],
  T: [
    [0, 0.84, 1, 1],
    [0.4, 0, 0.6, 0.84],
  ],
  V: [
    [0, 0.4, 0.2, 1],
    [0.8, 0.4, 1, 1],
    [0.15, 0.15, 0.4, 0.4],
    [0.6, 0.15, 0.85, 0.4],
    [0.35, 0, 0.65, 0.2],
  ],
};
const PORCH = 23,
  HALF = 4.45;
function column(out, x, z, detail, r = 1) {
  const n = detail > 1 ? 12 : 6,
    fine = [
      [0.36, 0.8],
      [0.37, 0.95],
      [0.29, 1.08],
      [0.32, 1.16],
      [0.25, 1.28],
      [0.215, 3.4],
      [0.27, 3.46],
      [0.27, 3.54],
      [0.22, 3.6],
      [0.29, 3.78],
      [0.29, 3.92],
      [0.23, 4.08],
      [0.31, 4.2],
      [0.31, 4.42],
    ],
    plain = [
      [0.34, 0.8],
      [0.25, 1.28],
      [0.215, 3.4],
      [0.3, 4.42],
    ];
  lathe(
    out,
    'cream',
    [x, z],
    (detail > 1 ? fine : plain).map(([a, y]) => [a * r, y]),
    n,
    white,
  );
}
function porch(out, detail) {
  const F = frame(0, PORCH, 0),
    D = 14.8 - PORCH;
  // floor with steps between the middle columns
  slab(out, 'stone', F, [-HALF - 0.15, HALF + 0.15], [-1.6, 0.8], [D - 2.1, 0.15], redDark, 'btu');
  panel2(out, 'stone', [-HALF - 0.15, HALF + 0.15], [14.75, PORCH + 0.15], 0.8, floor);
  panel2(out, 'stone', [-2.55, 2.55], [12.8, 14.75], 0.8, floor);
  if (detail)
    for (const [i, y] of [0.54, 0.27].entries())
      slab(out, 'stone', F, [-1.05, 1.05], [-1.6, y], [0.13, 0.15 + 0.36 * (i + 1)], redDark, 'bu');
  // columns: pairs at the front corners, singles in the middle and along the sides
  for (const k of [-1, 1]) {
    for (const [x, z] of [
      [4.1, 22.62],
      [3.38, 22.62],
      [1.25, 22.62],
      [4.1, 21.9],
      [4.1, 18.9],
      [4.1, 15.7],
    ])
      if (detail > 1 || z > 22 || z < 19) column(out, k * x, z, detail);
  }
  // beam on cream blocks with red panels over the openings
  const G = frame(0, PORCH - 0.04, 0),
    skirt = (Q, s0, s1, d) => {
      slab(out, 'cream', Q, [s0, s1], [5.02, 5.62], [d, 0], cream, 'tlr');
    };
  skirt(G, -HALF, HALF, -0.68);
  for (const k of [-1, 1]) {
    const Q = frame(k * HALF, 18.9, k * 90),
      e = 4.06;
    skirt(Q, -e, e, -0.68);
    for (const [s0, s1] of [[-0.62, 0.62]])
      for (const z of detail > 1 ? [15.7, 18.9, 21.9] : [18.9])
        slab(
          out,
          'cream',
          Q,
          [k * (18.9 - z) + s0 * 0.5, k * (18.9 - z) + s1 * 0.5],
          [4.4, 5.04],
          [-0.66, -0.02],
          cream,
          't',
        );
    if (detail > 1)
      for (const [a, b] of [
        [16.05, 18.55],
        [19.25, 21.55],
      ])
        slab(
          out,
          'red',
          Q,
          [Math.min(k * (18.9 - a), k * (18.9 - b)), Math.max(k * (18.9 - a), k * (18.9 - b))],
          [4.6, 5.04],
          [-0.5, -0.14],
          red,
          'tlr',
        );
  }
  for (const [s0, s1] of [
    [-HALF, -3],
    [-1.62, -0.88],
    [0.88, 1.62],
    [3, HALF],
  ])
    slab(out, 'cream', G, [s0, s1], [4.4, 5.04], [-0.7, 0.01], cream, 't');
  for (const [s0, s1] of [
    [-3, -1.62],
    [-0.88, 0.88],
    [1.62, 3],
  ])
    slab(out, 'red', G, [s0, s1], [4.6, 5.04], [-0.52, -0.1], red, 'tlr');
  quad(
    out,
    'cream',
    [-HALF + 0.6, 5.5, 14.8],
    [HALF - 0.6, 5.5, 14.8],
    [HALF - 0.6, 5.5, PORCH - 0.6],
    [-HALF + 0.6, 5.5, PORCH - 0.6],
    DOWN,
    creamDim,
  );
  // eave, balcony base, floor and rail
  const r = HALF + 1.05,
    w = HALF - 0.1,
    lip = PORCH + 1.0,
    U = [
      [-r, 14.82],
      [-r, lip],
      [r, lip],
      [r, 14.82],
    ],
    I = [
      [-w, 14.82],
      [-w, PORCH - 0.14],
      [w, PORCH - 0.14],
      [w, 14.82],
    ];
  for (let i = 0; i < 3; i++) {
    const n = [
        [-1, 0, 0],
        [0, 0, 1],
        [1, 0, 0],
      ][i],
      v = (P, k, y) => [P[k][0], y, P[k][1]];
    quad(
      out,
      'red',
      v(U, i, 5.74),
      v(U, i + 1, 5.74),
      v(I, i + 1, 6),
      v(I, i, 6),
      [n[0] * 0.2, 1, n[2] * 0.2],
      red,
    );
    quad(out, 'red', v(U, i, 5.58), v(U, i + 1, 5.58), v(U, i + 1, 5.74), v(U, i, 5.74), n, red);
    quad(
      out,
      'red',
      v(U, i, 5.58),
      v(U, i + 1, 5.58),
      v(I, i + 1, 5.58),
      v(I, i, 5.58),
      DOWN,
      redDark,
    );
  }
  if (detail > 1) {
    for (let i = 0; i < 15; i++)
      slab(
        out,
        'red',
        F,
        [(i - 7) * 0.62 - 0.07, (i - 7) * 0.62 + 0.07],
        [5.3, 5.6],
        [-0.06, 0.5],
        red,
        'bt',
      );
    for (const k of [-1, 1])
      for (let i = 0; i < 12; i++)
        slab(
          out,
          'red',
          frame(k * HALF, 18.9, k * 90),
          [(i - 5.5) * 0.65 - 0.07, (i - 5.5) * 0.65 + 0.07],
          [5.3, 5.6],
          [-0.02, 0.5],
          red,
          'bt',
        );
  }
  panel2(out, 'stone', [-w + 0.1, w - 0.1], [14.8, PORCH - 0.24], 6.42, floor);
  for (const k of [-1, 1]) {
    const Q = frame(k * w, 18.83, k * 90);
    slab(out, 'red', Q, [-4.03, 4.03], [5.9, 7.24], [-0.16, 0], red, 'lru');
    slab(out, 'red', Q, [-4.05, 4.05], [7.2, 7.34], [-0.22, 0.06], redDark, 'lr');
    for (let i = 0; i < 9; i++) lattice(out, Q, (i - 4) * 0.86, 0.01, detail);
  }
  const R = frame(0, PORCH - 0.14, 0);
  slab(out, 'red', R, [-w, w], [5.9, 7.24], [-0.16, 0], red, 'u');
  slab(out, 'red', R, [-w - 0.06, w + 0.06], [7.2, 7.34], [-0.22, 0.06], redDark, '');
  slab(out, 'red', R, [-w - 0.03, w + 0.03], [6.02, 6.4], [-0.02, 0.07], red, 'b');
  for (const k of [-1, 1]) {
    for (let i = 0; i < 3; i++) lattice(out, R, k * (2.42 + i * 0.7), 0.01, detail);
    for (const s of [1.92, 4.25])
      slab(out, 'red', R, [k * s - 0.13, k * s + 0.13], [6.4, 7.5], [-0.2, 0.09], red, 'bu');
  }
  // name board
  slab(out, 'red', R, [-1.79, 1.79], [6.38, 7.44], [0, 0.16], board, 'b');
  if (detail > 1) {
    let x = -0.98;
    for (const g of 'BHARAT KALA BHAVAN') {
      if (GLYPH[g])
        for (const [a, b, c, e] of GLYPH[g])
          panel(
            out,
            'red',
            R,
            x + a * 0.086,
            x + c * 0.086,
            6.86 + b * 0.17,
            6.86 + e * 0.17,
            0.175,
            ink,
          );
      x += g === ' ' ? 0.07 : 0.115;
    }
    for (const [a, b, y] of [
      [-0.75, 0.75, 7.14],
      [-0.8, 0.85, 6.7],
      [-0.9, 0.95, 6.52],
    ])
      panel(out, 'red', R, a, b, y, y + 0.08, 0.175, ink);
    for (const s of [-1.4, 1.4])
      rosette(out, { ...R, o: at(R, 0, 0, 0.16) }, s, 6.94, 0.26, 0.015, 2);
  }
}
/** Square of cream lattice with a red rosette, set in the balcony rail. */
function lattice(out, F, s, d, detail) {
  panel(out, 'cream', F, s - 0.29, s + 0.29, 6.52, 7.1, d, detail > 1 ? creamDim : rgb('b58a80'));
  if (detail < 2) return;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      p = (r, t) => at(F, s + r * Math.sin(t), 6.81 + r * Math.cos(t), d + 0.015);
    tri(out, 'red', p(0.03, a), p(0.27, a - 0.42), p(0.27, a + 0.42), F.n, red);
  }
}
/** A level rectangle seen from above. */
function panel2(out, slot, [x0, x1], [z0, z1], y, tint) {
  quad(out, slot, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], UP, tint);
}
function middle(out, detail) {
  const F = frame(0, 14.8, 0);
  // vestibule with half columns on red feet, door and the small opening above it
  const V = frame(0, 12.8, 0);
  panel(out, 'cream', V, -2.55, 2.55, 0.8, 4.4, 0, creamDim);
  slab(out, 'glass', V, [-1.05, 1.05], [0.82, 3.5], [0, 0.05], dark, 'bu');
  slab(out, 'red', F, [-2.62, 2.62], [3.75, 4.42], [-0.35, 0.02], red, 'blrt');
  if (detail > 1) {
    for (let i = -4; i <= 4; i++)
      slab(
        out,
        'glass',
        V,
        [i * 0.24 - 0.02, i * 0.24 + 0.02],
        [0.82, 3.5],
        [0.05, 0.08],
        grille,
        'btu',
      );
    for (const y of [1.5, 2.2, 2.9])
      slab(out, 'glass', V, [-1.05, 1.05], [y - 0.02, y + 0.02], [0.05, 0.09], grille, 'blr');
    for (const k of [-1, 1]) {
      slab(out, 'red', F, [k * 2.95 - 0.33, k * 2.95 + 0.33], [0.8, 2], [-0.02, 0.3], red, 'bu');
      const c = at(F, k * 2.95, 0, 0.06);
      lathe(
        out,
        'cream',
        [c[0], c[2]],
        [
          [0.27, 2],
          [0.2, 2.2],
          [0.2, 3.3],
          [0.3, 3.45],
          [0.3, 3.6],
        ],
        10,
        white,
        { cap: true },
      );
    }
  }
  // rough strips beside the porch
  for (const k of [-1, 1])
    for (const [a, b] of [
      [0.5, BAND - 0.12],
      [BAND + 0.3, EAVE],
    ])
      slab(out, 'cream', F, [k * 6.1 - 0.2, k * 6.1 + 0.2], [a, b], [-0.02, 0.14], pebble, 'btu');
  // loggia frame over the balcony
  const L = frame(0, 16.3, 0);
  slab(out, 'cream', L, [-3.3, 3.3], [10.02, EAVE + 0.02], [-0.3, 0], cream, 'lrt');
  for (const s of [-3.17, -1.38, 1.38, 3.17])
    slab(out, 'cream', L, [s - 0.13, s + 0.13], [6.42, 10.04], [-0.28, -0.01], cream, 'tu');
  for (const k of [-1, 1])
    slab(
      out,
      'cream',
      frame(k * 3.3, 15.55, k * 90),
      [-0.75, 0.75],
      [10.02, EAVE + 0.02],
      [-0.3, 0],
      cream,
      'lrt',
    );
  quad(
    out,
    'cream',
    [-3.3, EAVE, 14.8],
    [3.3, EAVE, 14.8],
    [3.3, EAVE, 16.3],
    [-3.3, EAVE, 16.3],
    DOWN,
    creamDim,
  );
}
function base(out, detail) {
  strip(
    out,
    'stone',
    offset(RING, 0.1),
    -1.6,
    offset(RING, 0.1),
    0.52,
    0,
    detail ? redDark : redFar,
  );
  strip(out, 'stone', offset(RING, 0.1), 0.52, offset(RING, -0.02), 0.56, 1, redDark);
  if (!detail) return;
  const o = offset(RING, 0.28),
    i = offset(RING, -0.02);
  strip(out, 'red', o, BAND, i, BAND + 0.22, 1, red);
  strip(out, 'red', o, BAND - 0.18, o, BAND, 0, red);
  strip(out, 'red', i, BAND - 0.3, o, BAND - 0.18, -1, redDark);
}
function museum(out, detail) {
  base(out, detail);
  walls(out, detail);
  top(out, detail);
  middle(out, detail);
  porch(out, detail);
}
/** Far view: walls, eave, window rows as merged fields, porch with four columns. */
function far(out) {
  strip(out, 'cream', RING, -1.6, RING, EAVE, 0, wallFar);
  strip(out, 'cream', TOP, EAVE, TOP, PARAPET, 0, wallFar);
  flat(out, 'roof', TOP, PARAPET, roofTint);
  eave(out, TOP, 1.15, EAVE, 0.36, redFar, 0);
  quad(
    out,
    'cream',
    [-3.3, EAVE, 14.8],
    [3.3, EAVE, 14.8],
    [3.3, EAVE, 16.3],
    [-3.3, EAVE, 16.3],
    DOWN,
    wallFar,
  );
  for (const { F, half } of sides(RING)) {
    if (half < 2) continue;
    const n = Math.max(1, Math.round((half * 2) / 6.7));
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) / n - 0.5) * 2 * half,
        w = Math.min(1.7, half * 0.5);
      if (F.o[2] === 14.8 && Math.abs(s) < 4) continue;
      for (const [a, b] of [
        [1.1, 3.9],
        [6.8, 9.6],
      ])
        panel(out, 'red', F, s - w, s + w, a, b, 0.06, rgb('a07e74'));
    }
  }
  const F = frame(0, PORCH, 0);
  slab(out, 'stone', F, [-HALF, HALF], [-1.6, 0.8], [14.8 - PORCH, 0], redFar, 'bu');
  slab(out, 'cream', F, [-HALF, HALF], [4.4, 5.6], [14.8 - PORCH, 0], wallFar, 'bt');
  slab(out, 'red', F, [-HALF - 0.6, HALF + 0.6], [5.58, 6.3], [14.8 - PORCH, 0.6], redFar, 'b');
  slab(out, 'red', F, [-HALF, HALF], [6.28, 7.3], [14.8 - PORCH, -0.1], rgb('a55c57'), 'bu');
  for (const s of [-3.75, -1.25, 1.25, 3.75])
    slab(out, 'cream', F, [s - 0.28, s + 0.28], [0.8, 4.4], [-0.6, -0.1], white, 'tu');
  panel(out, 'glass', frame(0, 14.86, 0), -2.6, 2.6, 0.8, 4.3, 0, winFar);
  panel(out, 'glass', frame(0, 14.86, 0), -3, 3, 7.3, 10, 0, winFar);
}

export const buildSkyline = far;
export const buildDistrict = (out) => museum(out, 1);
export const buildMaster = (out) => museum(out, 2);
