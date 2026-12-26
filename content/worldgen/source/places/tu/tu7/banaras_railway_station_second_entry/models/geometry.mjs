/**
 * Banaras railway station, the entry building beside platform 8: a long hall range clad in terracotta
 * panels and dark glass, three great shallow arches over the middle, a porch of five smaller arched bays in
 * front of them with the station name on its beam, and a tiered pyramid on the roof on either side.
 *
 * Model axes: +Z the forecourt (west), +X to the right of the front (south), y 0 the forecourt.
 * The plan is the mapped strip of OpenStreetMap way 813153071; heights are read from open photographs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  panel: { graph: 'metal_painted', slot: 'wall', roughness: 0.62, metallic: 0.08 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Dark tinted glass',
    slot: 'window',
    roughness: 0.24,
    metallic: 0,
  },
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.85, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.7, metallic: 0.12 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.8, metallic: 0 },
};

const terra = rgb('ac6249'),
  terraLight = rgb('b56c52'),
  terraDark = rgb('8a4937'),
  soffit = rgb('5d3a31'),
  granite = rgb('a38876'),
  tread = rgb('b7a18f'),
  paving = rgb('a49a8c'),
  dark = rgb('3c4142'),
  tint = rgb('5b6365'),
  tintLow = rgb('4c5355'),
  frameTint = rgb('83898a'),
  sheet = rgb('a7a6a0'),
  sheetRed = rgb('9d5a48'),
  flatRoof = rgb('a7a196'),
  letter = rgb('f1ede4'),
  shikhara = rgb('cfc9bb'),
  shikhara2 = rgb('b9b2a4'),
  plain = rgb('c9c0ae');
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
/** Walls and top over a plan polygon given in order around it. */
function prism(out, slot, ring, y0, y1, tint, { top = true, topSlot = slot, topTint = tint } = {}) {
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      n = area > 0 ? [b[1] - a[1], 0, a[0] - b[0]] : [a[1] - b[1], 0, b[0] - a[0]];
    quad(
      out,
      slot,
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
      n,
      tint,
    );
  });
  if (top) flat(out, topSlot, ring, y1, topTint);
}

const D = 8.25, // half depth of the range
  FLOOR = 1.2,
  LOW = 1.1, // the clad walls start a little under the floor
  BLOCK = 13.4,
  SPRING = 10.6,
  CROWN = 13.7,
  PORCH = 17.6; // front line of the porch
const FRONT = frame(0, D, 0),
  BACK = frame(0, -D, 180);
/** Height of a circular arc over a half span. */
function arc(half, spring, crown) {
  const rise = crown - spring,
    r = (half * half + rise * rise) / (2 * rise);
  return (s) => spring + Math.sqrt(Math.max(0, r * r - s * s)) - (r - rise);
}
/** A wall that ends in an arc; windows [left, right, sill, band under the arc] are set back by `deep`. */
function arcWall(out, F, c, half, y0, curve, windows, n, deep, tintWall) {
  const cuts = [
    ...new Set(
      [
        ...Array.from({ length: n + 1 }, (_, i) => -half + (2 * half * i) / n),
        ...windows.flatMap((w) => [w[0], w[1]]),
      ].map((v) => +v.toFixed(4)),
    ),
  ].sort((a, b) => a - b);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]],
      m = (a + b) / 2,
      w = windows.find((v) => m > v[0] && m < v[1]);
    const strip = (slot, h0, h1, d, tone) =>
      quad(
        out,
        slot,
        at(F, c + a, h0(a), d),
        at(F, c + b, h0(b), d),
        at(F, c + b, h1(b), d),
        at(F, c + a, h1(a), d),
        F.n,
        tone,
      );
    if (!w) {
      strip('panel', () => y0, curve, 0, tintWall);
      continue;
    }
    const top = (s) => Math.max(w[2], curve(s) - w[3]);
    if (w[2] > y0)
      strip(
        'panel',
        () => y0,
        () => w[2],
        0,
        tintWall,
      );
    strip('panel', top, curve, 0, tintWall);
    strip('glass', () => w[2], top, -deep, tint);
    quad(
      out,
      'panel',
      at(F, c + a, top(a), 0),
      at(F, c + b, top(b), 0),
      at(F, c + b, top(b), -deep),
      at(F, c + a, top(a), -deep),
      DOWN,
      soffit,
    );
    quad(
      out,
      'panel',
      at(F, c + a, w[2], 0),
      at(F, c + b, w[2], 0),
      at(F, c + b, w[2], -deep),
      at(F, c + a, w[2], -deep),
      UP,
      terraDark,
    );
  }
  for (const w of windows)
    for (const [s, way] of [
      [w[0], 1],
      [w[1], -1],
    ]) {
      const h = Math.max(w[2], curve(s) - w[3]);
      if (h - w[2] > 0.02)
        quad(
          out,
          'panel',
          at(F, c + s, w[2], 0),
          at(F, c + s, w[2], -deep),
          at(F, c + s, h, -deep),
          at(F, c + s, h, 0),
          F.s.map((v) => v * way),
          terraDark,
        );
    }
}
/** Arched roof between two depths. */
function vault(out, c, half, curve, z0, z1, n, tone, lift = 0) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [-half + (2 * half * i) / n, -half + (2 * half * (i + 1)) / n];
    quad(
      out,
      'roof',
      [c + a, curve(a) + lift, z0],
      [c + b, curve(b) + lift, z0],
      [c + b, curve(b) + lift, z1],
      [c + a, curve(a) + lift, z1],
      [(a + b) / 2 / half, 2, 0],
      tone,
    );
  }
}

/** Tall glass bays of 6 m between clad piers. */
function bays(out, F, from, count, top, detail) {
  const open = Array.from({ length: count }, (_, i) => ({
    s: from + 6 * i + 3,
    half: 2.1,
    sill: FLOOR,
    spring: 9.2,
    depth: 0.7,
    back: ['glass', tintLow],
    side: ['panel', terraDark],
  }));
  wall(out, 'panel', F, from, from + 6 * count, LOW, top, 0, terra, open);
  if (detail < 2) return;
  for (const o of open) {
    for (const s of [-0.7, 0.7])
      slab(
        out,
        'glass',
        F,
        [o.s + s - 0.04, o.s + s + 0.04],
        [FLOOR, 9.2],
        [-0.71, -0.63],
        frameTint,
        'btu',
      );
    for (const h of [3.2, 5.2, 7.2])
      slab(
        out,
        'glass',
        F,
        [o.s - 2.1, o.s + 2.1],
        [h - 0.04, h + 0.04],
        [-0.71, -0.64],
        frameTint,
        'blr',
      );
  }
  for (let i = 0; i <= count; i++)
    panel(
      out,
      'panel',
      F,
      from + 6 * i - 0.02,
      from + 6 * i + 0.02,
      FLOOR,
      top - 0.5,
      0.03,
      terraDark,
    );
}

function hall(out, detail) {
  const n = [5, 8, 14][detail],
    curve = arc(9, SPRING, CROWN);
  for (const c of [-18, 0, 18]) {
    const windows = [
      [-7.6, -3.55, 9.2, 0.85],
      [-2.15, 2.15, 9.2, 0.85],
      [3.55, 7.6, 9.2, 0.85],
    ];
    arcWall(out, FRONT, c, 9, 9.2, curve, windows, n, 0.6, terraLight);
    arcWall(out, BACK, c, 9, 6.4, curve, detail ? windows : [], n, 0.4, terra);
    vault(out, c, 9, curve, -D, D, n, sheet);
    if (detail > 1) vault(out, c, 9, curve, D - 0.9, D + 0.14, n, sheetRed, 0.07);
    if (detail > 1)
      for (const s of [-1.05, 0, 1.05])
        slab(
          out,
          'glass',
          FRONT,
          [c + s - 0.04, c + s + 0.04],
          [9.2, curve(s) - 0.86],
          [-0.62, -0.53],
          frameTint,
          'btu',
        );
  }
  // platform side: a clad wall with dark doors
  wall(
    out,
    'panel',
    BACK,
    -27,
    27,
    LOW,
    6.4,
    0,
    terra,
    detail
      ? Array.from({ length: 9 }, (_, i) => ({
          s: -24 + 6 * i,
          half: 2.2,
          sill: FLOOR,
          spring: 4.6,
          depth: 0.5,
          back: ['glass', dark],
          side: ['panel', terraDark],
        }))
      : [],
  );
  // front under the arches: glass bays outside the porch, open doors behind it
  for (const s of [-27, 15]) bays(out, FRONT, s, 2, 9.2, detail);
  const doors = [-12, -6, 0, 6, 12].map((s) => ({
    s,
    half: 2.2,
    sill: FLOOR,
    spring: 4.3,
    depth: 1.2,
    back: ['glass', dark],
    side: ['panel', terraDark],
  }));
  wall(out, 'panel', FRONT, -15, 15, LOW, 9.2, 0, terra, detail ? doors : []);
  if (!detail)
    for (const o of doors) panel(out, 'glass', FRONT, o.s - 2.2, o.s + 2.2, FLOOR, 4.3, 0.05, dark);
}

function blocks(out, detail) {
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -69 : 27,
      x1 = x0 + 42,
      mid = side * 60;
    bays(out, FRONT, x0, 7, BLOCK - 0.3, detail);
    wall(
      out,
      'panel',
      BACK,
      -x1,
      -x0,
      LOW,
      BLOCK - 0.3,
      0,
      terra,
      detail
        ? Array.from({ length: 7 }, (_, i) => ({
            s: -x1 + 6 * i + 3,
            half: 2.1,
            sill: 6.8,
            spring: 9.8,
            depth: 0.4,
            back: ['glass', tintLow],
            side: ['panel', terraDark],
          }))
        : [],
    );
    const ring = (o) => [
      [x0 - o, -D - o],
      [x1 + o, -D - o],
      [x1 + o, D + o],
      [x0 - o, D + o],
    ];
    // the ends above the hall and the wings
    for (const [x, look] of [
      [x0, -1],
      [x1, 1],
    ])
      quad(
        out,
        'panel',
        [x, LOW, -D],
        [x, LOW, D],
        [x, BLOCK, D],
        [x, BLOCK, -D],
        [look, 0, 0],
        terraDark,
      );
    prism(out, 'panel', ring(0.4), BLOCK - 0.3, BLOCK, soffit, { top: false });
    flat(out, 'panel', ring(0.4), BLOCK - 0.3, soffit, false);
    flat(out, 'roof', ring(0.4), BLOCK, flatRoof);
    pyramid(out, mid, detail);
    // low end wings
    const [w0, w1] = side < 0 ? [-100.4, -69] : [69, 100.4],
      n = 5,
      p = (w1 - w0) / n;
    for (const F of [FRONT, BACK]) {
      const s0 = F === FRONT ? w0 : -w1;
      wall(
        out,
        'panel',
        F,
        s0,
        s0 + n * p,
        LOW,
        5.6,
        0,
        terra,
        detail
          ? Array.from({ length: n }, (_, i) => ({
              s: s0 + p * (i + 0.5),
              half: 2,
              sill: FLOOR + 0.9,
              spring: 4.4,
              depth: 0.3,
              back: ['glass', tintLow],
              side: ['panel', terraDark],
            }))
          : [],
      );
    }
    const e = side < 0 ? w0 : w1;
    quad(out, 'panel', [e, LOW, -D], [e, LOW, D], [e, 5.6, D], [e, 5.6, -D], [side, 0, 0], terra);
    flat(
      out,
      'roof',
      [
        [w0, -D],
        [w1, -D],
        [w1, D],
        [w0, D],
      ],
      5.6,
      flatRoof,
    );
  }
  // granite foot of the whole range
  const R = 100.4;
  prism(
    out,
    'stone',
    [
      [-R - 0.12, -D - 0.12],
      [R + 0.12, -D - 0.12],
      [R + 0.12, D + 0.12],
      [-R - 0.12, D + 0.12],
    ],
    -1.6,
    FLOOR - 0.04,
    granite,
  );
}

/** Three stepped tiers and a finial, square in plan. */
function pyramid(out, x, detail) {
  const base = BLOCK,
    tiers = [
      [6.9, 0, 6, 4.9],
      [5.7, 5.1, 4.1, 8.4],
      [3.9, 8.6, 0.12, 13.6],
    ];
  const sq = (h) => [
    [x - h, -h],
    [x + h, -h],
    [x + h, h],
    [x - h, h],
  ];
  prism(out, 'trim', sq(7.1), base, base + 0.7, shikhara2);
  for (const [a, y0, b, y1] of tiers) {
    const [lo, hi] = [sq(a), sq(b)];
    lo.forEach((p, i) => {
      const k = (i + 1) % 4,
        m = [(p[0] + lo[k][0]) / 2 - x, 0, (p[1] + lo[k][1]) / 2];
      quad(
        out,
        'trim',
        [p[0], base + 0.7 + y0, p[1]],
        [lo[k][0], base + 0.7 + y0, lo[k][1]],
        [hi[k][0], base + 0.7 + y1, hi[k][1]],
        [hi[i][0], base + 0.7 + y1, hi[i][1]],
        [m[0], (a * (a - b)) / (y1 - y0), m[2]],
        shikhara,
      );
    });
    if (b > 1 && detail)
      prism(out, 'trim', sq(b + 0.25), base + 0.7 + y1 - 0.02, base + 0.7 + y1 + 0.22, shikhara2);
    if (b > 1 && detail) flat(out, 'trim', sq(b + 0.25), base + 0.7 + y1 - 0.02, shikhara2, false);
  }
  if (detail)
    lathe(
      out,
      'trim',
      [x, 0],
      [
        [0.12, base + 14.1],
        [0.3, base + 14.7],
        [0.03, base + 15.6],
      ],
      6,
      shikhara2,
    );
}

/** Letters of the name as plain strokes in a box of 1 by 1: [x0, y0, x1, y1]. */
const GLYPH = {
  B: [
    [0, 0, 0.24, 1],
    [0.24, 0.82, 0.8, 1],
    [0.24, 0.42, 0.8, 0.58],
    [0.24, 0, 0.8, 0.18],
    [0.74, 0.58, 1, 0.82],
    [0.74, 0.18, 1, 0.42],
  ],
  A: [
    [0, 0, 0.24, 0.84],
    [0.76, 0, 1, 0.84],
    [0.16, 0.82, 0.84, 1],
    [0.24, 0.34, 0.76, 0.5],
  ],
  N: [
    [0, 0, 0.24, 1],
    [0.76, 0, 1, 1],
    [0.24, 0.56, 0.5, 0.86],
    [0.5, 0.2, 0.76, 0.56],
  ],
  R: [
    [0, 0, 0.24, 1],
    [0.24, 0.82, 0.8, 1],
    [0.24, 0.42, 0.8, 0.58],
    [0.74, 0.58, 1, 0.82],
    [0.62, 0, 0.9, 0.42],
  ],
  S: [
    [0.12, 0.82, 1, 1],
    [0, 0.56, 0.26, 0.86],
    [0.12, 0.42, 0.88, 0.58],
    [0.74, 0.14, 1, 0.44],
    [0, 0, 0.88, 0.18],
  ],
};
const hindi = [
  [0, 0.8, 5.2, 0.94],
  [0.52, 0, 0.66, 0.8],
  [0.05, 0.28, 0.52, 0.4],
  [1.5, 0, 1.64, 0.8],
  [0.95, 0.34, 1.5, 0.46],
  [2.2, 0, 2.34, 0.8],
  [2.75, 0.4, 3.1, 0.8],
  [2.85, 0, 3.2, 0.4],
  [4.5, 0, 4.64, 0.8],
  [3.7, 0.3, 4.5, 0.44],
  [3.6, 0.44, 3.8, 0.8],
];
const urdu = [
  [0, 0.1, 0.9, 0.26],
  [0, 0.26, 0.14, 0.6],
  [0.8, 0.26, 0.94, 0.5],
  [1.2, 0, 1.4, 0.42],
  [1.7, 0.12, 1.84, 0.95],
  [2.1, 0.16, 3, 0.3],
  [2.9, 0.3, 3.04, 0.6],
  [2.4, 0.42, 2.54, 0.56],
];
function sign(out, F, s, strokes, size, detail) {
  const w = Math.max(...strokes.map((k) => k[2]));
  if (detail < 2)
    return panel(
      out,
      'trim',
      F,
      s - (w * size) / 2,
      s + (w * size) / 2,
      4.75,
      4.75 + size * 0.62,
      0.05,
      plain,
    );
  for (const [a, b, c, e] of strokes)
    slab(
      out,
      'trim',
      F,
      [s + (a - w / 2) * size, s + (c - w / 2) * size],
      [4.66 + b * size, 4.66 + e * size],
      [0.02, 0.12],
      letter,
      'b',
    );
}

function porch(out, detail) {
  const n = [3, 5, 10][detail],
    F = frame(0, PORCH, 0),
    curve = arc(3, 6.65, 7.1),
    X = 15.45;
  // raised floor and steps between the columns
  slab(out, 'stone', F, [-X, X], [-1.6, FLOOR], [D - PORCH + 0.1, -2.7], paving, 'bu');
  const count = [1, 3, 7][detail];
  for (let i = 0; i < count; i++)
    slab(
      out,
      'stone',
      F,
      [-X, X],
      [-1.6, (FLOOR * (count - i)) / (count + 1)],
      [-2.72 + (2.6 * i) / count, -2.7 + (2.6 * (i + 1)) / count],
      tread,
      'bu',
    );
  // columns: granite foot, clad shaft
  for (let i = 0; i < 6; i++) {
    const s = -15 + 6 * i;
    if (detail)
      slab(out, 'stone', F, [s - 0.42, s + 0.42], [-1.6, 1.7], [-0.92, 0.04], granite, 'u');
    slab(
      out,
      'panel',
      F,
      [s - 0.38, s + 0.38],
      [detail ? 1.7 : -1.6, 4.4],
      [-0.88, 0],
      terra,
      'tu',
    );
  }
  // beam, ceiling and side beams
  panel(out, 'panel', F, -X, X, 4.4, 5.6, 0.02, terraLight);
  quad(
    out,
    'panel',
    at(F, -X, 4.4, 0.02),
    at(F, X, 4.4, 0.02),
    at(F, X, 4.4, -0.9),
    at(F, -X, 4.4, -0.9),
    DOWN,
    soffit,
  );
  panel(out, 'panel', frame(0, PORCH - 0.9, 180), -X, X, 4.4, 5.2, 0, soffit);
  quad(
    out,
    'panel',
    at(F, -X, 5.2, -0.9),
    at(F, X, 5.2, -0.9),
    at(F, X, 5.2, D - PORCH),
    at(F, -X, 5.2, D - PORCH),
    DOWN,
    soffit,
  );
  for (const side of [-1, 1]) {
    const x = side * X,
      i = side * (X - 0.8);
    quad(
      out,
      'panel',
      [x, 4.4, D],
      [x, 4.4, PORCH + 0.02],
      [x, 6.65, PORCH + 0.02],
      [x, 6.65, D],
      [side, 0, 0],
      terra,
    );
    quad(
      out,
      'panel',
      [i, 4.4, D],
      [i, 4.4, PORCH - 0.9],
      [i, 5.2, PORCH - 0.9],
      [i, 5.2, D],
      [-side, 0, 0],
      soffit,
    );
    quad(
      out,
      'panel',
      [x, 4.4, D],
      [x, 4.4, PORCH - 0.9],
      [i, 4.4, PORCH - 0.9],
      [i, 4.4, D],
      DOWN,
      soffit,
    );
    quad(
      out,
      'panel',
      at(F, side * 15, 5.6, 0),
      at(F, x, 5.6, 0),
      at(F, x, 6.65, 0),
      at(F, side * 15, 6.65, 0),
      F.n,
      terra,
    );
    quad(
      out,
      'roof',
      [side * 15, 6.65, D],
      [x, 6.65, D],
      [x, 6.65, PORCH],
      [side * 15, 6.65, PORCH],
      UP,
      sheet,
    );
  }
  for (let i = 0; i < 5; i++) {
    const c = -12 + 6 * i;
    arcWall(out, F, c, 3, 5.6, curve, [[-2.2, 2.2, 5.66, 0.5]], detail ? n : 2, 0.7, terra);
    vault(out, c, 3, curve, D, PORCH, n, sheet);
    if (detail > 1) vault(out, c, 2.85, curve, PORCH - 0.5, PORCH + 0.12, n, letter, 0.05);
    if (detail > 1)
      for (const s of [-1.1, 0, 1.1])
        slab(
          out,
          'glass',
          F,
          [c + s - 0.03, c + s + 0.03],
          [5.66, curve(s) - 0.52],
          [-0.72, -0.64],
          frameTint,
          'btu',
        );
  }
  // the name: Sanskrit, English, Hindi and Urdu from left to right
  const name = [...'BANARAS'].flatMap((g, k) =>
    GLYPH[g].map(([a, b, c, e]) => [a * 0.64 + k * 0.88, b, c * 0.64 + k * 0.88, e]),
  );
  const G = { ...F, o: at(F, 0, 0, 0.02) };
  sign(out, G, -12, [...hindi, [5.5, 0.15, 5.66, 0.32], [5.5, 0.5, 5.66, 0.67]], 0.46, detail);
  sign(out, G, -6, name, 0.6, detail);
  sign(out, G, 0, hindi, 0.5, detail);
  sign(out, G, 6, urdu, 0.62, detail);
}

function station(out, detail) {
  hall(out, detail);
  blocks(out, detail);
  porch(out, detail);
}

export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildMaster = (out) => station(out, 2);
