/**
 * Tomb of Mian Ghulam Nabi Kalhoro: an octagon of four broad portal faces and four corner faces on a
 * low terrace, dressed in blue tile framed with cream plaster, with fluted corner kiosks, a drum of
 * blind arches and a bare gray dome under a lotus crown.
 *
 * Model axes: +Z the entrance (east), y 0 the garden path. Plan after OSM way 96682995 (16.9 m
 * across); heights are read from open photographs with the mapped width as scale.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.9, metallic: 0 },
  gloss: { graph: 'tile_glazed', slot: 'trim', roughness: 0.55, metallic: 0.04 },
  stone: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'plaster_lime', slot: 'roof', roughness: 0.92, metallic: 0 },
  portal: {
    localRef: 'palette:#ffffff',
    name: 'Carved door, screens and openings',
    slot: 'door',
    roughness: 0.85,
    metallic: 0,
  },
};

const cream = rgb('d9c9a0'),
  ochre = rgb('cda75f'),
  coping = rgb('b3a184'),
  brick = rgb('b98d6b'),
  dome = rgb('a89d8d'),
  drumTint = rgb('c9baa0'),
  kiosk = rgb('cdbfa5'),
  melon = rgb('c4b8a3'),
  tile = rgb('6187c0'),
  tileB = rgb('6f95cb'),
  dado = rgb('8fb2d6'),
  lacework = rgb('a9c0dc'),
  turquoise = rgb('4f9fae'),
  door = rgb('8d6b4c'),
  woodPale = rgb('c9ab7a'),
  hollow = rgb('4c4a46'),
  terrace = rgb('c8b48d'),
  terraceTop = rgb('cdbd9f');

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

/** Terrace height, foot of its walls (the open terrain dips), half width of a portal face, its distance from the middle. */
const T = 1.05,
  FOOT = -1.7,
  HALF = 4.35,
  REACH = 8.45;
const FACES = [0, 90, 180, 270].map((deg) =>
  frame(REACH * Math.sin(deg * DEG), REACH * Math.cos(deg * DEG), deg, T),
);
const CORNER = (HALF + REACH) / 2,
  CHAMFER = (REACH - HALF) / Math.SQRT2;
const CORNERS = [45, 135, 225, 315].map((deg) =>
  frame(
    CORNER * Math.SQRT2 * Math.sin(deg * DEG),
    CORNER * Math.SQRT2 * Math.cos(deg * DEG),
    deg,
    T,
  ),
);

/** A tiled field: two blues in a woven pattern near by, one mean blue from afar. */
function tiles(out, F, s0, s1, h0, h1, d, detail) {
  const step = detail === 2 ? 0.62 : 99,
    n = Math.max(1, Math.round((s1 - s0) / step)),
    m = Math.max(1, Math.round((h1 - h0) / step));
  if (detail < 2 || n * m < 2) return panel(out, 'gloss', F, s0, s1, h0, h1, d, tile);
  const p = (i, j) => at(F, s0 + ((s1 - s0) * i) / n, h0 + ((h1 - h0) * j) / m, d);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const c = p(i + 0.5, j + 0.5);
      tri(out, 'gloss', p(i, j), p(i + 1, j), c, F.n, tile);
      tri(out, 'gloss', p(i + 1, j + 1), p(i, j + 1), c, F.n, tile);
      tri(out, 'gloss', p(i + 1, j), p(i + 1, j + 1), c, F.n, tileB);
      tri(out, 'gloss', p(i, j + 1), p(i, j), c, F.n, tileB);
    }
}

/** Broad face: tiled field, cream frame, deep pointed recess with door or blind panel. */
function portal(out, F, detail, entrance) {
  const front = 0.28,
    k = detail === 2 ? 14 : detail ? 8 : 4,
    W = HALF + 0.1;
  const recess = {
    s: 0,
    half: 2.6,
    sill: 0,
    spring: 5.35,
    rise: 1.95,
    n: k,
    pointed: true,
    depth: 1.15,
    open: true,
    side: ['plaster', cream],
  };
  // Plinth, dado and tiled jambs beside the frame; then the frame, its lacework and the strips above.
  for (const side of [-1, 1]) {
    const [a, b] = side < 0 ? [-W, -2.95] : [2.95, W];
    panel(out, 'plaster', F, a, b, 0, 1, front, ochre);
    panel(out, 'gloss', F, a, b, 1, 2.0, front, dado);
    panel(out, 'plaster', F, a, b, 2.0, 2.16, front, cream);
    const edge = side < 0 ? [a, a + 0.26] : [b - 0.26, b];
    panel(out, 'plaster', F, ...edge, 2.16, 10.4, front, cream);
    tiles(out, F, ...(side < 0 ? [a + 0.26, b] : [a, b - 0.26]), 2.16, 8.85, front, detail);
    panel(out, 'plaster', F, ...(side < 0 ? [-2.95, -2.6] : [2.6, 2.95]), 0, 8.85, front, cream);
  }
  opening(out, 'gloss', F, recess, 7.75, front, lacework);
  panel(out, 'plaster', F, -2.6, 2.6, 7.75, 7.95, front, cream);
  panel(out, 'gloss', F, -2.6, 2.6, 7.95, 8.6, front, tile);
  panel(out, 'plaster', F, -2.6, 2.6, 8.6, 8.85, front, cream);
  tiles(out, F, -W + 0.26, W - 0.26, 8.85, 10.4, front, detail);
  slab(out, 'plaster', F, [-W, W], [10.4, 11.05], [-0.65, front], coping, 'bu');
  slab(out, 'plaster', F, [-W, W], [9.2, 11.05], [-0.65, front], coping, 'flrtu');
  for (const side of [-1, 1])
    quad(
      out,
      'plaster',
      at(F, side * W, 0, front),
      at(F, side * W, 0, -0.65),
      at(F, side * W, 10.4, -0.65),
      at(F, side * W, 10.4, front),
      F.s.map((v) => v * side),
      cream,
    );
  if (detail) {
    slab(out, 'plaster', F, [-W, W], [10.62, 10.74], [front, front + 0.07], brick, 'b');
    archBand(out, 'plaster', F, { ...recess, foot: 2.0 }, 0.16, front, front + 0.06, cream);
  }
  // Back wall of the recess: dado, door bay, small screens, upper window.
  const e = front - 1.15,
    G = { ...F, o: at(F, 0, 0, e) },
    line = arch(2.6, 5.35, 1.95, k, true);
  panel(out, 'plaster', G, -2.6, 2.6, 0, 0.95, 0, ochre);
  panel(out, 'gloss', G, -2.6, 2.6, 0.95, 1.95, 0, dado);
  panel(out, 'plaster', G, -2.6, 2.6, 1.95, 2.12, 0, cream);
  panel(out, 'gloss', G, -2.6, 2.6, 2.12, 4.6, 0, tile);
  panel(out, 'plaster', G, -2.6, 2.6, 4.6, 4.78, 0, cream);
  panel(out, 'gloss', G, -2.6, 2.6, 4.78, 5.35, 0, tile);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad(out, 'gloss', at(G, a[0], 5.35), at(G, b[0], 5.35), at(G, ...b), at(G, ...a), F.n, tile);
  }
  if (!detail) {
    if (entrance) panel(out, 'portal', G, -0.8, 0.8, 0, 2.4, 0.06, door);
    return;
  }
  const doorway = {
    s: 0,
    half: 1.0,
    sill: 0,
    spring: 2.65,
    rise: 1.0,
    n: detail === 2 ? 10 : 6,
    pointed: true,
  };
  archBand(out, 'plaster', G, doorway, 0.24, 0, 0.12, cream);
  const inner = arch(1.0, 2.65, 1.0, doorway.n, true);
  for (let i = 0; i + 1 < inner.length; i++)
    quad(
      out,
      'portal',
      at(G, inner[i][0], 2.62, 0.05),
      at(G, inner[i + 1][0], 2.62, 0.05),
      at(G, ...inner[i + 1], 0.05),
      at(G, ...inner[i], 0.05),
      F.n,
      woodPale,
    );
  if (entrance) {
    slab(out, 'plaster', G, [-1.0, -0.78], [0, 2.62], [0, 0.16], cream);
    slab(out, 'plaster', G, [0.78, 1.0], [0, 2.62], [0, 0.16], cream);
    slab(out, 'plaster', G, [-1.0, 1.0], [2.38, 2.62], [0, 0.18], cream, 'b');
    panel(out, 'portal', G, -0.78, 0.78, 0, 2.38, 0.05, door);
    if (detail === 2) {
      slab(out, 'portal', G, [-0.05, 0.05], [0, 2.38], [0.05, 0.11], woodPale);
      for (const s of [-0.42, 0.42])
        for (const h of [0.25, 0.95, 1.65])
          slab(
            out,
            'portal',
            G,
            [s - 0.26, s + 0.26],
            [h, h + 0.55],
            [0.05, 0.09],
            rgb('9b7856'),
            'b',
          );
    }
  } else panel(out, 'plaster', G, -1.0, 1.0, 0, 2.62, 0.05, cream);
  if (detail === 2)
    for (const s of [-1, 1]) {
      slab(out, 'plaster', G, s < 0 ? [-1.42, -1.3] : [1.3, 1.42], [2.12, 4.6], [0, 0.07], cream);
      slab(out, 'plaster', G, s < 0 ? [-1.42, -1.3] : [1.3, 1.42], [4.78, 5.4], [0, 0.07], cream);
    }
  if (detail === 2) panel(out, 'gloss', G, -1.2, 1.2, 4.86, 5.3, 0.04, lacework);
  for (const s of [-1.88, 1.88]) {
    const w = { s, half: 0.4, sill: 2.4, spring: 3.35, rise: 0.5, n: 6, pointed: true };
    if (detail === 2) archBand(out, 'plaster', G, w, 0.14, 0, 0.07, cream);
    const l = arch(0.4, 3.35, 0.5, 6, true);
    for (let i = 0; i < 6; i++)
      quad(
        out,
        'portal',
        at(G, l[i][0] + s, 2.4, 0.04),
        at(G, l[i + 1][0] + s, 2.4, 0.04),
        at(G, l[i + 1][0] + s, l[i + 1][1], 0.04),
        at(G, l[i][0] + s, l[i][1], 0.04),
        F.n,
        rgb('8d8263'),
      );
  }
  const top = { s: 0, half: 0.4, sill: 5.45, spring: 6.1, rise: 0.4, n: 6, pointed: true };
  if (detail === 2) archBand(out, 'plaster', G, top, 0.12, 0, 0.07, cream);
  const l = arch(0.4, 6.1, 0.4, 6, true);
  for (let i = 0; i < 6; i++)
    quad(
      out,
      'portal',
      at(G, l[i][0], 5.45, 0.04),
      at(G, l[i + 1][0], 5.45, 0.04),
      at(G, ...l[i + 1], 0.04),
      at(G, ...l[i], 0.04),
      F.n,
      rgb('4d7f8a'),
    );
}

/** Corner face: tiled field with a tall plaster bay that holds a pointed niche and a blind panel. */
function corner(out, F, detail) {
  const h = CHAMFER,
    bay = 1.45,
    top = 8.95,
    e = -0.3;
  for (const side of [-1, 1]) {
    const [a, b] = side < 0 ? [-h, -bay] : [bay, h];
    panel(out, 'plaster', F, a, b, 0, 1, 0, ochre);
    panel(out, 'gloss', F, a, b, 1, 2.0, 0, dado);
    panel(out, 'plaster', F, a, b, 2.0, 2.16, 0, cream);
    tiles(out, F, a, b, 2.16, top, 0, detail);
    const s = side * bay;
    quad(
      out,
      'plaster',
      at(F, s, 0, 0),
      at(F, s, 0, e),
      at(F, s, 7.5, e),
      at(F, s, 7.5, 0),
      F.s.map((v) => -v * side),
      cream,
    );
  }
  tiles(out, F, -bay, bay, 7.5, top, 0, detail);
  quad(
    out,
    'plaster',
    at(F, -bay, 7.5, 0),
    at(F, bay, 7.5, 0),
    at(F, bay, 7.5, e),
    at(F, -bay, 7.5, e),
    DOWN,
    cream,
  );
  const G = { ...F, o: at(F, 0, 0, e) };
  panel(out, 'plaster', G, -bay, bay, 0, 1, 0, ochre);
  panel(out, 'gloss', G, -bay, bay, 1, 2.0, 0, dado);
  if (!detail) panel(out, 'plaster', G, -bay, bay, 2.0, 5.5, 0, drumTint);
  else
    wall(out, 'plaster', G, -bay, bay, 2.0, 5.5, 0, cream, [
      {
        s: 0,
        half: 0.95,
        sill: 2.1,
        spring: 3.9,
        rise: 1.0,
        n: detail === 2 ? 10 : 4,
        pointed: true,
        depth: 0.55,
        back: ['plaster', drumTint],
      },
    ]);
  panel(out, 'plaster', G, -bay, bay, 5.5, 7.5, 0, drumTint);
  if (detail) {
    slab(out, 'plaster', G, [-bay, bay], [5.45, 5.6], [0, 0.09], cream, 'blr');
    slab(out, 'portal', G, [-0.95, 0.95], [3.55, 3.72], [-0.5, -0.38], cream, 'blr');
    panel(out, 'portal', G, -0.8, 0.8, 3.72, 4.3, -0.5, hollow);
  }
  if (detail === 2)
    for (const s of [-0.47, 0.47])
      archBand(
        out,
        'plaster',
        { ...G, o: at(G, 0, 0, -0.55) },
        { s, half: 0.3, sill: 2.1, spring: 2.95, rise: 0.35, n: 6, pointed: true },
        0.09,
        0,
        0.05,
        cream,
      );
  // Parapet with a brick band of blind battlements.
  slab(out, 'plaster', F, [-h, h], [top, 9.25], [-0.45, 0], cream, 'bulrt');
  slab(out, 'plaster', F, [-h, h], [9.25, 9.75], [-0.45, 0.03], brick, 'ulr');
  if (detail === 2)
    for (let i = 0; i < 8; i++)
      slab(
        out,
        'plaster',
        F,
        [-h + 0.12 + i * 0.72, -h + 0.6 + i * 0.72],
        [9.32, 9.68],
        [0.03, 0.07],
        coping,
        'b',
      );
}

function kiosks(out, detail) {
  for (const [x, z] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ].map(([a, b]) => [a * 5.4, b * 5.4])) {
    const y = T + 9.2,
      half = 1.02 * Math.tan(22.5 * DEG);
    if (detail < 2)
      lathe(
        out,
        'plaster',
        [x, z],
        [
          [1.1, y],
          [1.1, y + 2.9],
        ],
        detail ? 8 : 6,
        kiosk,
      );
    else
      for (let i = 0; i < 8; i++) {
        const F = frame(
          x + 1.02 * Math.sin(i * 45 * DEG),
          z + 1.02 * Math.cos(i * 45 * DEG),
          i * 45,
          y,
        );
        wall(out, 'plaster', F, -half, half, 0, 2.9, 0, kiosk, [
          {
            s: 0,
            half: 0.24,
            sill: 0.95,
            spring: 1.85,
            rise: 0.4,
            n: 6,
            pointed: true,
            depth: 0.22,
            back: ['portal', hollow],
          },
        ]);
      }
    if (detail)
      lathe(
        out,
        'gloss',
        [x, z],
        [
          [1.16, y + 2.86],
          [1.22, y + 3.02],
          [1.05, y + 3.02],
        ],
        detail === 2 ? 16 : 8,
        turquoise,
        { turn: detail === 2 ? 1 : 0.5 },
      );
    const ribs = detail === 2 ? 32 : detail ? 12 : 6;
    lathe(
      out,
      'plaster',
      [x, z],
      [
        [1.1, y + 2.98],
        [1.13, y + 3.3],
        [1.02, y + 3.75],
        [0.72, y + 4.15],
        [0.34, y + 4.38],
        [0.02, y + 4.46],
      ].filter((_, i) => detail || i % 2 || i === 0),
      ribs,
      melon,
      { turn: 0, wave: detail === 2 ? (i) => (i % 2 ? 0.93 : 1) : null },
    );
  }
}

/** Pedestals with blunt cones over the eight corners. */
function pinnacles(out, detail) {
  if (!detail) return;
  for (const [a, b] of [
    [HALF, REACH],
    [REACH, HALF],
  ])
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const x = sx * (a === HALF ? a - 0.35 : a - 0.72),
          z = sz * (b === HALF ? b - 0.35 : b - 0.72),
          y = T + 9.2,
          F = frame(x, z, 0, y);
        slab(out, 'plaster', F, [-0.42, 0.42], [0, 1.75], [-0.42, 0.42], coping, 'u');
        lathe(
          out,
          'plaster',
          [x, z],
          [
            [0.36, y + 1.75],
            [0.29, y + 2.6],
            [0.17, y + 2.95],
            [0.02, y + 3.05],
          ],
          detail === 2 ? 12 : 5,
          coping,
        );
      }
}

function crown(out, detail) {
  const y = T + 9.2,
    r = 4.5,
    half = r * Math.tan(11.25 * DEG),
    n = detail === 2 ? 48 : detail ? 24 : 12;
  for (let i = 0; i < 16; i++) {
    const deg = i * 22.5,
      F = frame(r * Math.sin(deg * DEG), r * Math.cos(deg * DEG), deg, y);
    if (!detail) {
      panel(out, 'plaster', F, -half, half, 0, 3.9, 0, drumTint);
      continue;
    }
    wall(out, 'plaster', F, -half, half, 0, 3.9, 0, drumTint, [
      {
        s: 0,
        half: 0.58,
        sill: 0.9,
        spring: 1.9,
        rise: 0.55,
        n: detail === 2 ? 8 : 4,
        pointed: true,
        depth: 0.22,
        back: ['plaster', coping],
      },
    ]);
    if (detail === 2) panel(out, 'gloss', F, -0.5, 0.5, 2.72, 3.1, 0.04, dado);
  }
  lathe(
    out,
    'gloss',
    [0, 0],
    [
      [4.62, y + 3.88],
      [4.84, y + 4.0],
      [4.84, y + 4.14],
    ],
    detail === 2 ? 32 : detail ? 16 : 12,
    turquoise,
    { turn: detail === 2 ? 1 : 0.5 },
  );
  lathe(
    out,
    'plaster',
    [0, 0],
    [
      [4.84, y + 4.14],
      [4.8, y + 4.6],
      [4.7, y + 4.72],
    ],
    detail === 2 ? 32 : detail ? 16 : 12,
    drumTint,
    { turn: detail === 2 ? 1 : 0.5 },
  );
  if (detail === 2)
    for (let i = 0; i < 32; i++) {
      const deg = (i + 0.5) * 11.25,
        q = 4.82 * Math.cos(5.625 * DEG),
        F = frame(q * Math.sin(deg * DEG), q * Math.cos(deg * DEG), deg, y + 4.18);
      panel(out, 'gloss', F, -0.15, 0.15, 0, 0.34, 0.04, i % 3 ? turquoise : brick);
    }
  const shell = [
    [4.7, 4.7],
    [4.92, 5.2],
    [5.06, 5.9],
    [5.06, 6.5],
    [4.92, 7.15],
    [4.6, 7.8],
    [4.1, 8.4],
    [3.45, 8.95],
    [2.75, 9.38],
    [2.0, 9.72],
    [1.2, 9.98],
    [0.42, 10.15],
  ];
  lathe(
    out,
    'roof',
    [0, 0],
    (detail === 2 ? shell : shell.filter((_, i) => [0, 2, 5, 8, 11].includes(i))).map(([a, h]) => [
      a,
      y + h,
    ]),
    n,
    dome,
    { turn: 0, cap: true },
  );
  // Lotus crown: a ring of petals and the bud on top.
  if (detail === 2)
    for (let i = 0; i < 28; i++) {
      const a = (i * 2 * Math.PI) / 28,
        w = 0.11,
        u = [Math.sin(a), 0, Math.cos(a)],
        t = [Math.cos(a), 0, -Math.sin(a)],
        p = (q, h, s) => [u[0] * q + t[0] * s, y + h, u[2] * q + t[2] * s];
      quad(
        out,
        'plaster',
        p(2.32, 9.45, -0.24),
        p(2.32, 9.45, 0.24),
        p(2.62, 9.95, w),
        p(2.62, 9.95, -w),
        [u[0], -0.4, u[2]],
        coping,
      );
      quad(
        out,
        'plaster',
        p(2.2, 9.6, -0.24),
        p(2.2, 9.6, 0.24),
        p(2.62, 9.95, w),
        p(2.62, 9.95, -w),
        [-u[0], 1, -u[2]],
        coping,
      );
      for (const s of [-1, 1])
        tri(
          out,
          'plaster',
          p(2.32, 9.45, s * 0.24),
          p(2.2, 9.6, s * 0.24),
          p(2.62, 9.95, s * w),
          t.map((v) => v * s),
          coping,
        );
    }
  else if (detail)
    lathe(
      out,
      'plaster',
      [0, 0],
      [
        [2.3, y + 9.45],
        [2.6, y + 9.9],
        [2.1, y + 9.7],
      ],
      16,
      coping,
    );
  lathe(
    out,
    'plaster',
    [0, 0],
    [
      [0.62, y + 10.0],
      [0.7, y + 10.2],
      [0.42, y + 10.5],
      [0.34, y + 10.85],
      [0.14, y + 11.15],
      [0.02, y + 11.25],
    ].filter((_, i) => detail || i % 3 !== 1),
    detail === 2 ? 16 : 6,
    coping,
  );
  if (detail)
    lathe(
      out,
      'plaster',
      [0, 0],
      [
        [0.035, y + 11.2],
        [0.02, y + 13.0],
      ],
      4,
      hollow,
    );
}

function ground(out, detail) {
  // Terrace of rubble walls, wider along the garden front than deep; steps in the middle.
  const [x, back, front] = [16.5, -21, 12];
  prism(
    out,
    'stone',
    [
      [-x, front],
      [x, front],
      [x, back],
      [-x, back],
    ],
    FOOT,
    T,
    terrace,
    { topTint: terraceTop },
  );
  const n = detail === 2 ? 5 : 2;
  for (let i = 0; i < n; i++) {
    const z = front + (i * 1.75) / n,
      h = (T * (n - i)) / (n + 1);
    slab(out, 'stone', frame(0, z, 0), [-1.7, 1.7], [FOOT, h], [0, 1.75 / n], terrace, 'bu');
  }
  if (detail)
    slab(
      out,
      'plaster',
      frame(0, 0, 0, T),
      [-1.6, 1.6],
      [0, 0.14],
      [REACH + 0.2, REACH + 0.75],
      terrace,
      'bu',
    );
}

function tomb(out, detail) {
  ground(out, detail);
  FACES.forEach((F, i) => portal(out, F, detail, i === 0));
  CORNERS.forEach((F) => corner(out, F, detail));
  const v = [
    [HALF, REACH],
    [REACH, HALF],
    [REACH, -HALF],
    [HALF, -REACH],
    [-HALF, -REACH],
    [-REACH, -HALF],
    [-REACH, HALF],
    [-HALF, REACH],
  ];
  flat(out, 'roof', v, T + 9.2, coping);
  kiosks(out, detail);
  pinnacles(out, detail);
  crown(out, detail);
}
export function buildMaster(out) {
  tomb(out, 2);
}
export function buildDistrict(out) {
  tomb(out, 1);
}
export function buildSkyline(out) {
  tomb(out, 0);
}
