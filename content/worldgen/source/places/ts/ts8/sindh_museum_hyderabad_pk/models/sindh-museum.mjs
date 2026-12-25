/**
 * Sindh Museum, Hyderabad: a low flat-roofed building with an ochre roof band over stepped cream mouldings,
 * a rounded entrance canopy in the middle of the front and a small tiled hip roof with a lattice band above it.
 *
 * Model axes: +Z the front (southwest), +X to the right as seen from there (southeast), y 0 the forecourt.
 * Plan after the open Microsoft building outline; front and heights are read from two open photographs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  band: { graph: 'plaster_lime', slot: 'trim', roughness: 0.86, metallic: 0 },
  deck: { graph: 'membrane', slot: 'roof', roughness: 0.92, metallic: 0 },
  tile: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.82, metallic: 0 },
  floor: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  screen: {
    localRef: 'palette:#fefefe',
    name: 'Lattice, doors and windows',
    slot: 'door',
    roughness: 0.78,
    metallic: 0,
  },
};

const cream = rgb('e3dcc3'),
  cream2 = rgb('d6cdb1'),
  shade = rgb('c2b89c'),
  ochre = rgb('d29a66'),
  tiles = rgb('caa17e'),
  tileEdge = rgb('c28254'),
  lattice = rgb('e4e4da'),
  eye = rgb('4a5454'),
  line = rgb('5d4433'),
  dark = rgb('3f4240'),
  screenTint = rgb('b7b3a3'),
  frameWood = rgb('5b4331'),
  leaf = rgb('3b3029'),
  deckTint = rgb('b5afa1'),
  roofTint = rgb('c0b9aa'),
  glass = rgb('8f9a9b'),
  step = rgb('b9b1a0');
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
const FOOT = -2.2,
  FLOOR = 0.35,
  SOFFIT = 3.9,
  TOP = 5.3,
  DECK = 4.15;
/** The walls stand this far behind the roof edge. */
const IN = 0.95;
/** Roof edge around the building, front left corner first. */
const PLAN = [
  [33.3, 33.3],
  [33.3, -30.4],
  [6.1, -30.4],
  [6.1, -22.5],
  [-6.5, -22.5],
  [-6.5, -33.4],
  [-27.4, -33.4],
  [-27.4, 2.7],
  [-33.3, 2.7],
  [-33.3, 33.3],
];
const PORCH = 5.2,
  REACH = 2.9;

/** The entrance canopy: rounded corners and a slightly curved front. */
function canopy(n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI - (Math.PI * i) / n,
      c = Math.cos(a),
      s = Math.sin(a);
    return [PORCH * Math.sign(c) * Math.abs(c) ** 0.62, 33.3 + REACH * s ** 0.72];
  });
}
/** A plan ring moved inward by `d`, corners kept sharp. */
function inset(ring, d) {
  const m = ring.length,
    side = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    };
  const turn =
    ring.reduce((s, p, i) => s + p[0] * ring[(i + 1) % m][1] - ring[(i + 1) % m][0] * p[1], 0) > 0
      ? 1
      : -1;
  return ring.map((p, i) => {
    const u = side(ring[(i + m - 1) % m], p),
      v = side(p, ring[(i + 1) % m]),
      k = (turn * d) / (1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
  });
}
/** Carries a profile of [inset, height, slot, tint] around a ring; the look belongs to the part that ends there. */
function carry(out, ring, profile) {
  const turn =
    ring.reduce(
      (s, p, i) =>
        s + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1],
      0,
    ) > 0
      ? 1
      : -1;
  for (let j = 0; j + 1 < profile.length; j++) {
    const [p, q] = [profile[j], profile[j + 1]],
      [A, B] = [inset(ring, p[0]), inset(ring, q[0])];
    ring.forEach((_, i) => {
      const k = (i + 1) % ring.length,
        e = [ring[k][0] - ring[i][0], ring[k][1] - ring[i][1]],
        l = Math.hypot(...e),
        n = [(turn * e[1]) / l, (-turn * e[0]) / l],
        rise = q[1] - p[1],
        back = q[0] - p[0];
      quad(
        out,
        q[2],
        [A[i][0], p[1], A[i][1]],
        [A[k][0], p[1], A[k][1]],
        [B[k][0], q[1], B[k][1]],
        [B[i][0], q[1], B[i][1]],
        [n[0] * rise, back, n[1] * rise],
        q[3],
      );
    });
  }
}

/** Diamond shape in a wall plane. */
function diamond(out, slot, F, s, h, a, b, d, tint) {
  quad(
    out,
    slot,
    at(F, s - a, h, d),
    at(F, s, h - b, d),
    at(F, s + a, h, d),
    at(F, s, h + b, d),
    F.n,
    tint,
  );
}
/** Dark pierced panel standing on its corner, in a cream frame. */
function lozenge(out, F, s, h, detail) {
  if (detail === 2) diamond(out, 'band', F, s, h, 0.68, 0.6, 0.035, cream2);
  diamond(out, 'screen', F, s, h, 0.56, 0.49, 0.07, detail === 2 ? dark : eye);
  if (detail < 2) return;
  for (let i = -1; i <= 1; i++)
    for (let k = -1; k <= 1; k++)
      diamond(
        out,
        'screen',
        F,
        s + (i - k) * 0.17,
        h + (i + k) * 0.15,
        0.09,
        0.08,
        0.105,
        screenTint,
      );
}
/** Upright pierced strip beside the entrance. */
function strip(out, F, s, lo, hi, detail) {
  panel(out, 'screen', F, s - 0.28, s + 0.28, lo, hi, 0.04, detail === 2 ? lattice : eye);
  if (detail < 2) return;
  const n = Math.round((hi - lo) / 0.28);
  for (let i = 0; i < n; i++) {
    const h = lo + ((i + 0.5) * (hi - lo)) / n;
    for (const k of [-0.14, 0.14]) diamond(out, 'screen', F, s + k, h, 0.11, 0.115, 0.075, dark);
  }
}
/** Lattice band: white with dark openings between its stars. */
function latticeBand(out, F, half, lo, hi, detail) {
  panel(out, 'screen', F, -half, half, lo, hi, 0, detail === 2 ? lattice : screenTint);
  if (detail < 2) return;
  const n = Math.round((2 * half) / 0.36),
    w = (2 * half) / n,
    h = hi - lo;
  for (let i = 0; i < n; i++) {
    const s = -half + (i + 0.5) * w;
    for (const [a, b] of [
      [-0.25, 0.27],
      [0.25, 0.27],
      [-0.25, -0.27],
      [0.25, -0.27],
    ])
      diamond(out, 'screen', F, s + a * w, (lo + hi) / 2 + b * h, w * 0.17, h * 0.17, 0.035, eye);
  }
}

/** The raised hall over the entrance with its tiled hip roof. */
function entranceHall(out, detail) {
  const E = 4.2,
    Z = 30.5 - E,
    W = E - 0.5,
    y = 7.0;
  for (const d of [0, 90, 180, 270]) {
    const F = (r) => frame(r * Math.sin(d * DEG), Z + r * Math.cos(d * DEG), d);
    panel(out, 'plaster', F(W), -W, W, DECK - 0.05, 6.32, 0, cream);
    const [G, H] = [F(W), F(E - 0.06)];
    // Cove under the lattice band.
    quad(
      out,
      'band',
      at(G, -W, 6.32),
      at(G, W, 6.32),
      at(H, E - 0.06, 6.56),
      at(H, 0.06 - E, 6.56),
      [F(1).n[0], -1.5, F(1).n[2]],
      detail ? shade : cream2,
    );
    panel(out, 'screen', H, 0.06 - E, E - 0.06, 6.56, 6.62, 0, line);
    latticeBand(out, H, E - 0.06, 6.62, 6.96, detail);
    panel(out, 'tile', F(E), -E, E, 6.96, y + 0.05, 0, tileEdge);
    if (detail)
      quad(
        out,
        'tile',
        at(H, 0.06 - E, 6.96),
        at(H, E - 0.06, 6.96),
        at(F(E), E, 6.96),
        at(F(E), -E, 6.96),
        DOWN,
        tileEdge,
      );
    const slope = [F(1).n[0], 2.4, F(1).n[2]];
    tri(out, 'tile', at(F(E), -E, y + 0.05), at(F(E), E, y + 0.05), [0, 8.75, Z], slope, tiles);
    if (detail === 2) {
      // Courses of the tiles as thin lines and the ridge along the left edge of each side.
      for (let r = 1; r < 9; r++) {
        const k = 1 - r / 9.5,
          g = F(E * k),
          h = y + 0.05 + (1 - k) * 1.7;
        quad(
          out,
          'tile',
          at(g, -E * k, h + 0.035),
          at(g, E * k, h + 0.035),
          at(g, E * k - 0.02, h + 0.055, -0.06),
          at(g, 0.02 - E * k, h + 0.055, -0.06),
          slope,
          tileEdge,
        );
      }
    }
  }
}

/** A long gallery with a window band under its shallow roof. */
function gallery(out, x0, x1, z0, z1, detail) {
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    y = 4.95,
    top = 5.95,
    o = 0.45;
  for (const [d, half, deep] of [
    [0, (x1 - x0) / 2, (z1 - z0) / 2],
    [180, (x1 - x0) / 2, (z1 - z0) / 2],
    [90, (z1 - z0) / 2, (x1 - x0) / 2],
    [270, (z1 - z0) / 2, (x1 - x0) / 2],
  ]) {
    const F = frame(cx + deep * Math.sin(d * DEG), cz + deep * Math.cos(d * DEG), d),
      long = d % 180 === 0;
    panel(out, 'plaster', F, -half, half, DECK - 0.05, y, 0, cream);
    slab(out, 'band', F, [-half - o, half + o], [y, y + 0.18], [-0.2, o], cream2, 'b');
    if (!long || !detail) continue;
    if (detail === 1) panel(out, 'screen', F, -half + 0.8, half - 0.8, 4.25, 4.8, 0.04, glass);
    else {
      const n = Math.round((2 * half - 1) / 1.9);
      for (let i = 0; i < n; i++) {
        const s = -half + 0.5 + ((i + 0.5) * (2 * half - 1)) / n;
        panel(out, 'screen', F, s - 0.7, s + 0.7, 4.25, 4.85, 0.04, glass);
        slab(out, 'band', F, [s - 0.78, s + 0.78], [4.18, 4.25], [0, 0.08], cream2, 'b');
      }
    }
  }
  const [a, b, c, e] = [x0 - o, x1 + o, z0 - o, z1 + o],
    r = (e - c) / 2,
    h = y + 0.18;
  const [p, q] = [
    [a + r, top, cz],
    [b - r, top, cz],
  ];
  quad(out, 'deck', [a, h, e], [b, h, e], q, p, [0, 1, 0.2], roofTint);
  quad(out, 'deck', [a, h, c], [b, h, c], q, p, [0, 1, -0.2], roofTint);
  tri(out, 'deck', [a, h, c], [a, h, e], p, [-0.2, 1, 0], roofTint);
  tri(out, 'deck', [b, h, c], [b, h, e], q, [0.2, 1, 0], roofTint);
}

function entrance(out, detail) {
  const F = frame(0, 33.3 - IN, 0);
  // Floor under the canopy with two rounded steps in front.
  const ring = (r, z) => {
    const c = canopy(detail === 2 ? 18 : detail ? 10 : 6).map(([x, q]) => [
      x * r,
      33.3 + (q - 33.3) * z,
    ]);
    return [...c, [PORCH * r, 33.3 - IN], [-PORCH * r, 33.3 - IN]];
  };
  prism(out, 'floor', ring(0.98, 0.9), FOOT, FLOOR, step);
  if (!detail) return;
  prism(out, 'floor', ring(1.06, 1.06), FOOT, 0.17, cream2);
  const door = (s, w, h) => {
    if (detail === 2)
      slab(
        out,
        'screen',
        F,
        [s - w - 0.12, s + w + 0.12],
        [FLOOR, h + 0.12],
        [0, 0.1],
        frameWood,
        'bu',
      );
    panel(out, 'screen', F, s - w, s + w, FLOOR, h, detail === 2 ? 0.135 : 0.05, leaf);
  };
  door(0, 1.15, 2.5);
  for (const k of [-1, 1]) {
    strip(out, F, k * 1.85, FLOOR, SOFFIT, detail);
    door(k * 3.2, 0.62, 2.45);
    lozenge(out, F, k * 3.2, 3.2, detail);
  }
  lozenge(out, F, 0, 3.2, detail);
}

function museum(out, detail) {
  const roof = [...PLAN, ...canopy(detail === 2 ? 28 : detail ? 12 : 6)],
    walls = PLAN;
  carry(out, walls, [
    [IN, FOOT],
    [IN, SOFFIT, 'plaster', cream],
  ]);
  const low = detail === 2 ? 0.45 : 0.3;
  flat(out, 'plaster', inset(roof, low), SOFFIT, cream2, false);
  carry(
    out,
    roof,
    detail === 2
      ? [
          [0.45, SOFFIT],
          [0.45, 4.08, 'band', cream],
          [0.3, 4.08, 'band', shade],
          [0.3, 4.28, 'band', cream],
          [0.15, 4.28, 'band', shade],
          [0.15, 4.48, 'band', cream],
          [0, 4.48, 'band', shade],
          [0, TOP, 'band', ochre],
          [0.5, TOP, 'band', cream2],
          [0.5, DECK, 'plaster', cream2],
        ]
      : [
          [0.3, SOFFIT],
          [0.3, 4.48, 'band', cream2],
          [0, 4.48, 'band', shade],
          [0, TOP, 'band', ochre],
          [0.5, TOP, 'band', cream2],
          [0.5, DECK, 'plaster', cream2],
        ],
  );
  flat(out, 'deck', inset(roof, 0.5), DECK, deckTint);
  entrance(out, detail);
  entranceHall(out, detail);
  gallery(out, 1.6, 25.6, -12.5, -1.5, detail);
  gallery(out, -25.6, -1.6, -12.5, -1.5, detail);
  if (!detail) return;
  // Pierced panels along the walls.
  const w = 33.3 - IN;
  const row = (f, a, b) => {
    const n = Math.max(1, Math.round((b - a) / 7));
    for (let i = 0; i < n; i++) lozenge(out, f, a + ((i + 0.5) * (b - a)) / n, 2.75, detail);
  };
  row(frame(0, w, 0), -w, -PORCH);
  row(frame(0, w, 0), PORCH, w);
  if (detail === 2) {
    row(frame(w, 0, 90), -w, 30.4 - IN);
    row(frame(-w, 0, 270), 2.7 + IN, w);
  }
}
export function buildMaster(out) {
  museum(out, 2);
}
export function buildDistrict(out) {
  museum(out, 1);
}
export function buildSkyline(out) {
  museum(out, 0);
}
