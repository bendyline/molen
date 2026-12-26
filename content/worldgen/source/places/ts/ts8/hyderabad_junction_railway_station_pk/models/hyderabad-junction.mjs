/**
 * Hyderabad Junction railway station: a long white building with a tall square hall in the middle, a
 * projecting carriage porch, tiled arcades along the forecourt and small domed kiosks on the corners.
 *
 * Model axes: +Z the forecourt (north-northwest), +X to the right as seen from there (west-southwest),
 * y 0 the forecourt. Plan after OSM way 925243283; hall, porch and heights are read from an open photograph.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: { graph: 'concrete_plain', slot: 'trim', roughness: 0.86, metallic: 0 },
  tile: {
    localRef: 'palette:#fefefe',
    name: 'Blue and white glazed tile',
    slot: 'trim',
    roughness: 0.5,
    metallic: 0.03,
  },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.92, metallic: 0 },
  dome: { graph: 'plaster_lime', slot: 'roof', roughness: 0.85, metallic: 0 },
  wood: {
    localRef: 'palette:#ffffff',
    name: 'Doors, shutters, screens and passages',
    slot: 'door',
    roughness: 0.8,
    metallic: 0,
  },
};

const white = rgb('e6e2d8'),
  white2 = rgb('dcd8cd'),
  jali = rgb('c9c6bd'),
  slab1 = rgb('cfcabd'),
  roofTint = rgb('b9b3a6'),
  roofTint2 = rgb('c4beb1'),
  tileBlue = rgb('93abd0'),
  tileBlue2 = rgb('a9bcd9'),
  farLow = rgb('bab3ab'),
  farTiles = rgb('b9c0ca'),
  navy = rgb('46609f'),
  door = rgb('7d4f3d'),
  grille = rgb('6a4a3e'),
  hollow = rgb('545250'),
  louvre = rgb('a7a294'),
  terracotta = rgb('b06a48'),
  kerbDark = rgb('4e4d4b'),
  signTeal = rgb('3f7f80'),
  signRed = rgb('9a4038'),
  sheet = rgb('a8aeb0'),
  steel = rgb('6f7577');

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
/** Arch line from left to right over a half width; `pointed` bends the shoulders and gives a peak. */
function arch(half, spring, rise, n, pointed = false) {
  if (!rise)
    return [
      [-half, spring],
      [half, spring],
    ];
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
/** A raised band that follows an arch, from `d0` out to `d1`. */
function archBand(out, slot, F, o, width, d0, d1, tint) {
  const line = arch(o.half, o.spring, o.rise ?? 0, o.n ?? 8, o.pointed).map(([s, h]) => [
      s + o.s,
      h,
    ]),
    k = (o.half + width) / o.half,
    outer = line.map(([s, h]) => [
      o.s + (s - o.s) * k,
      o.spring + (h - o.spring) * ((o.rise + width) / o.rise),
    ]);
  const inner = [[o.s - o.half, o.foot ?? o.sill], ...line, [o.s + o.half, o.foot ?? o.sill]],
    rim = [
      [o.s - o.half - width, o.foot ?? o.sill],
      ...outer,
      [o.s + o.half + width, o.foot ?? o.sill],
    ];
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, b, c, e] = [inner[i], inner[i + 1], rim[i + 1], rim[i]];
    quad(out, slot, at(F, ...a, d1), at(F, ...b, d1), at(F, ...c, d1), at(F, ...e, d1), F.n, tint);
    const m = (c[0] + e[0]) / 2 - o.s;
    quad(
      out,
      slot,
      at(F, ...e, d0),
      at(F, ...c, d0),
      at(F, ...c, d1),
      at(F, ...e, d1),
      [F.s[0] * m, i ? 0.6 * o.half : 0, F.s[2] * m],
      tint,
    );
    quad(
      out,
      slot,
      at(F, ...a, d0),
      at(F, ...b, d0),
      at(F, ...b, d1),
      at(F, ...a, d1),
      i && i + 2 < inner.length ? look(F, o, a, b) : [F.s[0] * -m, 0, F.s[2] * -m],
      tint,
    );
  }
}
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

/** Middle of the hall, where the mapped passage crosses the building. */
const HX = -1.8;
const FOOT = -3.4,
  EAVE = 4.35,
  LOW = 4.75;
const BAY = 3.1;

/** One bay of the tiled arcade along the forecourt. */
function tiledBay(out, F, s, w, detail, kind) {
  const half = 0.98,
    spring = 2.45,
    top = 3.5;
  if (!detail) {
    // From afar: doors and blue pilasters below, the arches' tiles above, each band in its mean colour.
    panel(out, 'tile', F, s - w / 2, s + w / 2, 0, spring, 0, farLow);
    panel(out, 'tile', F, s - w / 2, s + w / 2, spring, 3.6, 0, farTiles);
    panel(out, 'plaster', F, s - w / 2, s + w / 2, 3.6, EAVE, 0, white);
    return;
  }
  if (detail < 2) {
    panel(out, 'plaster', F, s - w / 2, s + w / 2, 0, EAVE, 0, white);
    panel(out, 'tile', F, s - w / 2 + 0.04, s - w / 2 + 0.56, 0.2, 3.9, 0.04, tileBlue);
    panel(out, 'tile', F, s - half, s + half, 2.75, top, 0.04, tileBlue2);
    panel(out, 'wood', F, s - 0.62, s + 0.62, kind ? 0.95 : 0, 2.15, 0.04, door);
    return;
  }
  panel(out, 'plaster', F, s - w / 2, s - half, 0, EAVE, 0, white);
  panel(out, 'plaster', F, s + half, s + w / 2, 0, EAVE, 0, white);
  panel(out, 'plaster', F, s - half, s + half, top, EAVE, 0, white);
  opening(
    out,
    'tile',
    F,
    {
      s,
      half,
      sill: 0,
      spring,
      rise: 0.78,
      n: 6,
      pointed: true,
      depth: 0.22,
      back: ['plaster', white2],
      side: ['plaster', white],
      open: true,
    },
    top,
    0,
    tileBlue2,
  );
  for (const k of [-1, 1])
    panel(
      out,
      'tile',
      F,
      s + k * (half + 0.12) - 0.05,
      s + k * (half + 0.12) + 0.05,
      0.2,
      top + 0.12,
      0.035,
      navy,
    );
  panel(out, 'tile', F, s - half - 0.17, s + half + 0.17, top + 0.12, top + 0.22, 0.035, navy);
  // Tiled pilaster on the left edge of the bay.
  const p = s - w / 2 + 0.3;
  slab(out, 'tile', F, [p - 0.27, p + 0.27], [0.1, 3.95], [0, 0.1], navy);
  panel(out, 'tile', F, p - 0.19, p + 0.19, 0.25, 3.85, 0.135, tileBlue);
  const [lo, hi] = kind ? [0.95, 2.15] : [0, 2.2];
  slab(
    out,
    'wood',
    F,
    [s - 0.68, s + 0.68],
    [lo, hi],
    [-0.22, -0.13],
    kind ? grille : door,
    kind ? 'b' : 'bu',
  );
  if (kind) slab(out, 'trim', F, [s - 0.78, s + 0.78], [lo - 0.12, lo], [-0.22, -0.06], slab1, 'b');
  else panel(out, 'wood', F, s - 0.5, s + 0.5, 0.1, 2.05, -0.095, hollow);
}
/** One plain bay: door or window in a white wall. */
function plainBay(out, F, s, w, detail, kind, h = EAVE) {
  panel(out, 'plaster', F, s - w / 2, s + w / 2, 0, h, 0, white);
  if (!detail) return;
  const [lo, hi] = kind ? [1.0, 2.3] : [0, 2.35];
  panel(out, 'wood', F, s - 0.62, s + 0.62, lo, hi, 0.04, kind ? grille : door);
  if (detail === 2) {
    slab(out, 'trim', F, [s - 0.8, s + 0.8], [hi, hi + 0.16], [0, 0.16], slab1, 'b');
    if (kind) slab(out, 'trim', F, [s - 0.75, s + 0.75], [lo - 0.12, lo], [0, 0.1], slab1, 'b');
    else panel(out, 'tile', F, s - 0.62, s + 0.62, hi + 0.2, hi + 0.7, 0.04, jali);
  }
}
/** Cornice and low parapet along a wall, with small pendants under it. */
function cornice(out, F, s0, s1, y, detail, { pendants = true, h = 0.4 } = {}) {
  slab(out, 'trim', F, [s0, s1], [y, y + 0.14], [-0.3, 0.34], white2, 'b');
  slab(out, 'plaster', F, [s0, s1], [y + 0.14, y + 0.14 + h], [-0.3, 0.12], white, 'u');
  if (detail === 2 && pendants) {
    const n = Math.round((s1 - s0) / 1.7);
    for (let i = 0; i < n; i++) {
      const s = s0 + ((i + 0.5) * (s1 - s0)) / n;
      slab(out, 'plaster', F, [s - 0.09, s + 0.09], [y - 0.34, y], [0, 0.2], white2, 'bt');
    }
  }
}
/** Pierced white parapet: posts and lattice panels. */
function lattice(out, F, s0, s1, y, h, detail) {
  slab(out, 'plaster', F, [s0, s1], [y, y + h], [-0.12, 0], white, 'u');
  if (!detail) return;
  const n = Math.max(1, Math.round((s1 - s0) / (detail === 2 ? 2.05 : 6)));
  for (let i = 0; i < n; i++) {
    const a = s0 + (i * (s1 - s0)) / n,
      b = s0 + ((i + 1) * (s1 - s0)) / n;
    panel(out, 'plaster', F, a + 0.12, b - 0.12, y + 0.14, y + h - 0.16, 0.035, jali);
  }
  if (detail === 2)
    slab(out, 'trim', F, [s0, s1], [y + h - 0.1, y + h + 0.04], [-0.17, 0.07], white2, 'bu');
}
/** Square kiosk with an eaves slab, an onion dome and a finial. */
function kiosk(out, x, z, y, k, detail) {
  const F = (d) => frame(x + 0.62 * k * Math.sin(d * DEG), z + 0.62 * k * Math.cos(d * DEG), d, y);
  for (const d of [0, 90, 180, 270]) {
    const G = F(d),
      w = 0.62 * k;
    if (detail === 2)
      wall(out, 'plaster', G, -w, w, 0, 1.75 * k, 0, white, [
        {
          s: 0,
          half: 0.3 * k,
          sill: 0.45 * k,
          spring: 1.15 * k,
          rise: 0.3 * k,
          n: 6,
          pointed: true,
          depth: 0.14,
          back: ['wood', hollow],
        },
      ]);
    else panel(out, 'plaster', G, -w, w, 0, 1.75 * k, 0, white);
  }
  if (detail)
    slab(
      out,
      'trim',
      frame(x, z, 0, y),
      [-1.02 * k, 1.02 * k],
      [1.75 * k, 1.89 * k],
      [-1.02 * k, 1.02 * k],
      white2,
      '',
    );
  const top = y + 1.89 * k,
    shell = [
      [0.5, 0],
      [0.5, 0.16],
      [0.63, 0.36],
      [0.66, 0.58],
      [0.56, 0.84],
      [0.34, 1.04],
      [0.12, 1.18],
    ];
  lathe(
    out,
    'dome',
    [x, z],
    (detail === 2 ? shell : [shell[0], shell[3], shell[6]]).map(([r, h]) => [r * k, top + h * k]),
    detail === 2 ? 16 : detail ? 8 : 4,
    white,
    { turn: 0 },
  );
  if (detail)
    lathe(
      out,
      'dome',
      [x, z],
      [
        [0.12 * k, top + 1.18 * k],
        [0.05 * k, top + 1.4 * k],
        [0.09 * k, top + 1.52 * k],
        [0.02 * k, top + 1.85 * k],
      ].filter((_, i) => detail === 2 || i % 3 === 0),
      detail === 2 ? 8 : 4,
      white2,
      { turn: 0 },
    );
}

/** The roof of a block between its walls. */
const deck = (out, x0, x1, z0, z1, y, tint) =>
  flat(
    out,
    'roof',
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    y,
    tint,
  );
const front = (z) => frame(0, z, 0),
  rear = (z) => frame(0, z, 180),
  right = (x) => frame(x, 0, 90),
  left = (x) => frame(x, 0, 270);

/** Bays along a wall; the rhythm of doors and windows repeats every third bay. */
function run(out, F, s0, s1, detail, bay) {
  const n = Math.max(1, Math.round((s1 - s0) / (detail ? BAY : 99))),
    w = (s1 - s0) / n;
  for (let i = 0; i < n; i++) bay(out, F, s0 + (i + 0.5) * w, w, detail, i % 3 !== 1);
}
const plinth = (out, F, s0, s1) => panel(out, 'plaster', F, s0, s1, FOOT, 0, 0, white2);

/** Single-storey range: forecourt side with tiles, the other sides plain. */
function range(out, detail, x0, x1, z0, z1, ends = 'lr') {
  run(out, front(z1), x0, x1, detail, tiledBay);
  plinth(out, front(z1), x0, x1);
  cornice(out, front(z1), x0, x1, EAVE, detail);
  run(out, rear(z0), -x1, -x0, detail, plainBay);
  plinth(out, rear(z0), -x1, -x0);
  cornice(out, rear(z0), -x1, -x0, EAVE, detail, { pendants: false });
  if (ends.includes('r')) {
    run(out, right(x1), -z1, -z0, detail, plainBay);
    plinth(out, right(x1), -z1, -z0);
    cornice(out, right(x1), -z1, -z0, EAVE, detail, { pendants: false });
  }
  if (ends.includes('l')) {
    run(out, left(x0), z0, z1, detail, plainBay);
    plinth(out, left(x0), z0, z1);
    cornice(out, left(x0), z0, z1, EAVE, detail, { pendants: false });
  }
  deck(out, x0, x1, z0, z1, LOW, roofTint);
}

/** Upper storey of the middle range, set back behind the arcade. */
function upper(out, detail, x0, x1, end) {
  const z0 = -6.2,
    z1 = 5.5,
    y = 7.35;
  for (const [F, a, b] of [
    [front(z1), x0, x1],
    [rear(z0), -x1, -x0],
    end > 0 ? [right(x1), -z1, -z0] : [left(x0), z0, z1],
  ]) {
    panel(out, 'plaster', F, a, b, LOW, y, 0, white);
    slab(out, 'trim', F, [a - 0.1, b + 0.1], [y, y + 0.16], [-0.2, 0.55], white2, 'b');
    lattice(out, F, a, b, y + 0.16, 1.05, detail);
    if (!detail) continue;
    const n = Math.round((b - a) / BAY);
    for (let i = 0; i < n; i++) {
      const s = a + ((i + 0.5) * (b - a)) / n;
      if (detail === 2) {
        slab(out, 'wood', F, [s - 0.6, s + 0.6], [6.0, 6.75], [0, 0.05], grille, 'b');
        slab(out, 'trim', F, [s - 0.8, s + 0.8], [6.8, 6.92], [0, 0.35], white2, 'b');
        slab(
          out,
          'plaster',
          F,
          [s + BAY / 2 - 0.1, s + BAY / 2 + 0.1],
          [6.95, y],
          [0, 0.4],
          white2,
          'bt',
        );
      } else if (i % 2) panel(out, 'wood', F, s - 1.2, s + 1.2, 6.15, 6.7, 0.04, grille);
    }
  }
  deck(out, x0, x1, z0, z1, y + 0.3, roofTint2);
}

function hall(out, detail) {
  const [x0, x1, z0, z1] = [HX - 6.2, HX + 6.2, -6.6, 9.6],
    y = 11.95;
  const F = frame(HX, z1, 0),
    arches = detail
      ? [
          {
            s: 0,
            half: 1.75,
            sill: 8.0,
            spring: 9.6,
            rise: 1.5,
            n: detail === 2 ? 12 : 6,
            pointed: true,
            depth: 0.35,
            back: ['wood', louvre],
          },
          {
            s: -4.05,
            half: 0.95,
            sill: 8.0,
            spring: 9.3,
            rise: 1.1,
            n: detail === 2 ? 8 : 4,
            pointed: true,
            depth: 0.35,
            back: ['wood', louvre],
          },
          {
            s: 4.05,
            half: 0.95,
            sill: 8.0,
            spring: 9.3,
            rise: 1.1,
            n: detail === 2 ? 8 : 4,
            pointed: true,
            depth: 0.35,
            back: ['wood', louvre],
          },
        ]
      : [];
  panel(out, 'plaster', F, -6.2, 6.2, LOW, 7.6, 0, white);
  wall(out, 'plaster', F, -6.2, 6.2, 7.6, y, 0, white, arches);
  const sides = [
    [right(x1), -z1, -z0],
    [left(x0), z0, z1],
    [rear(z0), -x1, -x0],
  ];
  for (const [G, a, b] of sides) panel(out, 'plaster', G, a, b, LOW, y, 0, white);
  for (const [G, a, b] of [[F, -6.2, 6.2], ...sides]) {
    slab(out, 'trim', G, [a - 0.1, b + 0.1], [y, y + 0.16], [-0.2, 0.75], white2, 'b');
    lattice(out, G, a, b, y + 0.16, 1.0, detail);
    if (detail) slab(out, 'trim', G, [a, b], [7.45, 7.62], [0, 0.4], white2, 'b');
    if (detail === 2) {
      const n = Math.round((b - a) / 1.05);
      for (let i = 0; i < n; i++) {
        const s = a + ((i + 0.5) * (b - a)) / n;
        slab(out, 'plaster', G, [s - 0.08, s + 0.08], [y - 0.38, y], [0, 0.5], white2, 'bt');
      }
    }
  }
  if (detail === 2) {
    for (const o of arches) {
      archBand(out, 'plaster', F, { ...o, foot: 8.0 }, 0.16, 0, 0.1, white2);
      for (let h = 8.35; h < 10.4; h += 0.42)
        if (h < o.spring + 0.3)
          slab(
            out,
            'wood',
            F,
            [o.s - o.half + 0.05, o.s + o.half - 0.05],
            [h, h + 0.12],
            [-0.35, -0.18],
            jali,
          );
    }
    for (const s of [-2.35, 2.35])
      slab(out, 'tile', F, [s - 0.24, s + 0.24], [10.2, 11.0], [0, 0.05], tileBlue);
  }
  deck(out, x0, x1, z0, z1, y + 0.3, roofTint2);
  for (const x of [x0 + 0.5, x1 - 0.5])
    for (const z of [z0 + 0.5, z1 - 0.5]) kiosk(out, x, z, y + 0.3, 1.12, detail);
}

/** Carriage porch: three pointed arches to the front and one on each side. */
function porch(out, detail) {
  const [x0, x1, z0, z1] = [HX - 8.2, HX + 8.2, 9.9, 16.3],
    y = 5.55,
    n = detail === 2 ? 14 : 6;
  const F = frame(HX, z1, 0);
  const face = (G, a, b, list) => {
    if (!detail) {
      panel(out, 'plaster', G, a, b, 0, y, 0, white);
      for (const o of list) panel(out, 'wood', G, o.s - o.half, o.s + o.half, 0, 3.7, 0.05, hollow);
      return;
    }
    // Arches cut through a tiled field between white piers.
    let from = a;
    for (const o of list) {
      panel(out, 'plaster', G, from, o.s - o.half, 0, 4.9, 0, white);
      opening(
        out,
        'tile',
        G,
        { ...o, sill: 0, n, pointed: true, depth: 0.7, side: ['plaster', white2], open: true },
        4.9,
        0,
        tileBlue2,
      );
      from = o.s + o.half;
      if (detail === 2)
        archBand(out, 'plaster', G, { ...o, sill: 0, n, pointed: true }, 0.14, 0, 0.08, white2);
    }
    panel(out, 'plaster', G, from, b, 0, 4.9, 0, white);
    panel(out, 'plaster', G, a, b, 4.9, y, 0, white);
    if (detail === 2)
      for (const o of list) {
        for (const k of [-1, 1]) {
          const s = o.s + k * (o.half + 0.4);
          slab(out, 'tile', G, [s - 0.2, s + 0.2], [0.3, 4.95], [0, 0.08], navy);
          panel(out, 'tile', G, s - 0.13, s + 0.13, 0.4, 4.85, 0.115, tileBlue);
        }
        slab(
          out,
          'tile',
          G,
          [o.s - o.half - 0.6, o.s + o.half + 0.6],
          [4.95, 5.15],
          [0, 0.08],
          navy,
        );
      }
  };
  const list = [-5.1, 0, 5.1].map((s) => ({ s, half: 1.7, spring: 2.7, rise: 1.45 }));
  face(F, -8.2, 8.2, list);
  const side = [{ s: 0, half: 2.35, spring: 2.6, rise: 1.6 }],
    m = (z0 + z1) / 2,
    d = (z1 - z0) / 2;
  face(frame(x1, m, 90), -d, d, side);
  face(frame(x0, m, 270), -d, d, side);
  for (const [G, a, b] of [
    [F, -8.2, 8.2],
    [frame(x1, m, 90), -d, d],
    [frame(x0, m, 270), -d, d],
  ]) {
    slab(out, 'trim', G, [a - 0.1, b + 0.1], [y, y + 0.16], [-0.2, 0.6], white2, 'b');
    lattice(out, G, a, b, y + 0.16, 1.0, detail);
    plinth(out, G, a, b);
    if (detail === 2) {
      const k = Math.round((b - a) / 1.05);
      for (let i = 0; i < k; i++) {
        const s = a + ((i + 0.5) * (b - a)) / k;
        slab(out, 'plaster', G, [s - 0.08, s + 0.08], [y - 0.34, y], [0, 0.42], white2, 'bt');
      }
    }
  }
  if (detail) {
    // Inside: floor, ceiling, back wall of the entrance and the inner faces of the piers.
    flat(
      out,
      'trim',
      [
        [x0 + 0.7, z0],
        [x1 - 0.7, z0],
        [x1 - 0.7, z1 - 0.7],
        [x0 + 0.7, z1 - 0.7],
      ],
      0.05,
      slab1,
    );
    flat(
      out,
      'plaster',
      [
        [x0 + 0.7, z0],
        [x1 - 0.7, z0],
        [x1 - 0.7, z1 - 0.7],
        [x0 + 0.7, z1 - 0.7],
      ],
      4.9,
      white2,
      false,
    );
    const inner = (G, a, b, items) => {
      let from = a;
      for (const o of items) {
        panel(out, 'plaster', G, from, o.s - o.half, 0, 4.9, 0, white2);
        const l = arch(o.half, o.spring, o.rise, n, true).map(([s, h]) => [s + o.s, h]);
        for (let i = 0; i + 1 < l.length; i++)
          quad(
            out,
            'plaster',
            at(G, ...l[i]),
            at(G, ...l[i + 1]),
            at(G, l[i + 1][0], 4.9),
            at(G, l[i][0], 4.9),
            G.n,
            white2,
          );
        from = o.s + o.half;
      }
      panel(out, 'plaster', G, from, b, 0, 4.9, 0, white2);
    };
    inner(frame(HX, z1 - 0.7, 180), -7.5, 7.5, list);
    inner(frame(x1 - 0.7, m - 0.35, 270), -d + 0.35, d - 0.35, [{ ...side[0], s: 0.35 }]);
    inner(frame(x0 + 0.7, m - 0.35, 90), -d + 0.35, d - 0.35, [{ ...side[0], s: -0.35 }]);
  }
  // Entrance wall behind the porch, with the three passages into the hall.
  const E = frame(HX, z0, 0);
  if (detail)
    wall(
      out,
      'plaster',
      E,
      -8.2,
      8.2,
      0,
      4.9,
      0,
      white2,
      list.map((o) => ({ ...o, sill: 0, n: 6, pointed: true, depth: 1.2, back: ['wood', hollow] })),
    );
  deck(out, x0, x1, z0, z1, y + 0.3, roofTint2);
  // Name board over the front parapet, without lettering.
  slab(
    out,
    'trim',
    frame(HX, z1 + 0.1, 0),
    [-6.4, 6.4],
    [6.3, 8.1],
    [0, 0.18],
    detail ? signTeal : rgb('5b6b66'),
    '',
  );
  if (detail) panel(out, 'trim', frame(HX, z1 + 0.28, 0), -6.4, 6.4, 6.3, 6.75, 0.04, signRed);
  for (const x of [x0 + 0.5, x1 - 0.5]) kiosk(out, x, z1 - 0.5, y + 0.3, 0.95, detail);
}

/** Platform side: passages of the hall and the mapped platform roof. */
function platform(out, detail) {
  const [x0, x1, z0, z1] = [-32.9, 33.6, -15.7, -10.05],
    y = 4.55;
  slab(out, 'trim', frame(0, 0, 0), [x0, x1], [y - 0.05, y + 0.12], [z0, z1], sheet, '');
  slab(out, 'trim', frame(0, 0, 0), [x0, x1], [y - 0.35, y - 0.05], [z0, z0 + 0.12], steel, 't');
  if (!detail) return;
  const n = detail === 2 ? 14 : 8;
  for (let i = 0; i <= n; i++) {
    const x = x0 + 0.4 + (i * (x1 - x0 - 0.8)) / n;
    slab(
      out,
      'trim',
      frame(x, 0, 0),
      [-0.09, 0.09],
      [FOOT, y - 0.05],
      [z0 + 0.35, z0 + 0.53],
      steel,
      'tu',
    );
    if (detail === 2)
      slab(
        out,
        'trim',
        frame(x, 0, 0),
        [-0.07, 0.07],
        [y - 0.3, y - 0.05],
        [z0 + 0.53, z1],
        steel,
        'tbf',
      );
  }
}

function station(out, detail) {
  // Ranges from right to left as seen from the forecourt, after the mapped outline.
  range(out, detail, 98.7, 106.7, -5.3, 11.5, 'r');
  range(out, detail, 48.9, 98.7, -5.3, 15.1, 'l');
  if (detail)
    for (const [x, a, b, f] of [[98.7, 11.5, 15.1, right]]) {
      panel(out, 'plaster', f(x), -b, -a, FOOT, EAVE, 0, white);
      cornice(out, f(x), -b, -a, EAVE, detail, { pendants: false });
    }
  else panel(out, 'plaster', right(98.7), -15.1, -11.5, FOOT, EAVE, 0, white);
  // Middle range, two storeys behind the arcade; the porch takes its middle.
  for (const [a, b] of [
    [HX + 8.2, 48.9],
    [-45.2, HX - 8.2],
  ]) {
    run(out, front(9.9), a, b, detail, tiledBay);
    plinth(out, front(9.9), a, b);
    cornice(out, front(9.9), a, b, EAVE, detail);
  }
  panel(out, 'plaster', rear(9.9), -HX - 8.2, -HX + 8.2, LOW - 0.02, 5.9, 0, white2);
  const back = rear(-9.7),
    gates = [-4.6, 0, 4.6].map((s) => ({
      s: s - HX,
      half: s ? 1.35 : 2.0,
      sill: 0,
      spring: 2.5,
      rise: s ? 1.1 : 1.45,
      n: detail === 2 ? 10 : 5,
      pointed: true,
      depth: 1.0,
      back: ['wood', hollow],
    }));
  run(out, back, -46.1, -HX - 7.2, detail, plainBay);
  run(out, back, -HX + 7.2, 45.2, detail, plainBay);
  wall(out, 'plaster', back, -HX - 7.2, -HX + 7.2, 0, EAVE, 0, white, detail ? gates : []);
  if (detail)
    for (const s of [-6.6, -2.65, 2.65, 6.6])
      slab(out, 'tile', back, [s - HX - 0.3, s - HX + 0.3], [0, 1.25], [0, 0.06], terracotta);
  plinth(out, back, -46.1, 45.2);
  cornice(out, back, -46.1, 45.2, EAVE, detail, { pendants: false });
  for (const [F, a, b] of [
    [right(46.1), 5.3, 9.7],
    [left(-45.2), -9.7, -5.3],
  ]) {
    panel(out, 'plaster', F, a, b, FOOT, EAVE, 0, white);
    cornice(out, F, a, b, EAVE, detail, { pendants: false });
  }
  flat(
    out,
    'roof',
    [
      [-45.2, -9.7],
      [46.1, -9.7],
      [46.1, -5.3],
      [48.9, -5.3],
      [48.9, 9.9],
      [-45.2, 9.9],
    ],
    LOW,
    roofTint,
  );
  panel(out, 'plaster', rear(-5.3), -48.9, -46.1, FOOT, LOW, 0, white);
  upper(out, detail, HX + 6.2, 46.1, 1);
  upper(out, detail, -45.2, HX - 6.2, -1);
  range(out, detail, -66.8, -45.2, -5.3, 9.9, '');
  range(out, detail, -87.3, -66.8, -5.3, 14.0, 'l');
  panel(out, 'plaster', right(-66.8), -14.0, -9.9, FOOT, EAVE, 0, white);
  cornice(out, right(-66.8), -14.0, -9.9, EAVE, detail, { pendants: false });
  hall(out, detail);
  porch(out, detail);
  platform(out, detail);
  if (detail === 2)
    for (const [a, b] of [
      [HX + 9.5, 46],
      [-44, HX - 9.5],
    ]) {
      const n = Math.round((b - a) / 0.75);
      for (let i = 0; i < n; i++)
        slab(
          out,
          'trim',
          front(12.6),
          [a + (i * (b - a)) / n, a + ((i + 1) * (b - a)) / n],
          [-0.3, 0.22],
          [0, 0.25],
          i % 2 ? white : kerbDark,
          'lru',
        );
      flat(
        out,
        'trim',
        [
          [a, 10.0],
          [b, 10.0],
          [b, 12.6],
          [a, 12.6],
        ],
        0.16,
        slab1,
      );
    }
}
export function buildMaster(out) {
  station(out, 2);
}
export function buildDistrict(out) {
  station(out, 1);
}
export function buildSkyline(out) {
  station(out, 0);
}
