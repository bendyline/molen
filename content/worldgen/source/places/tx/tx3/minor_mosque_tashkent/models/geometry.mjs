/**
 * Minor Mosque, Tashkent. +Z faces the entrance side (north-east), +X is the right-hand side seen from there, meters,
 * origin on the axis of the dome, height 0 at the lawn in front of the entrance portal.
 * The plan follows the mapped outline (OpenStreetMap relation 4827007) and its mapped parts. Heights and the layout of
 * the fronts were read from two open photographs solved together against that plan.
 */
export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.62 },
  tile: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.5 },
  dome: { slot: 'roof', graph: 'tile_glazed', roughness: 0.34 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.55 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark blue glazing',
    roughness: 0.24,
  },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.6 },
};
/** A color seen on the building, as sRGB bytes, divided by the mean of the texture it is multiplied with. */
const paint = (rgb, mean = [1, 1, 1]) => rgb.map((v, i) => Math.min(1, (v / 255) ** 2.2 / mean[i]));
const MARBLE = [0.92, 0.92, 0.92],
  MOSAIC = [0.73, 0.76, 0.71];
const WHITE = paint([233, 233, 231], MARBLE),
  SHADE = paint([206, 208, 210], MARBLE),
  JOINT = paint([184, 188, 194], MARBLE),
  FLOOR = paint([190, 188, 184], MARBLE),
  FIELD = paint([186, 194, 212], MOSAIC),
  FAR = paint([152, 163, 189], MOSAIC),
  BLUE = paint([66, 86, 142], MOSAIC),
  SKY = paint([78, 128, 172], MOSAIC),
  GREEN = paint([70, 104, 98], MOSAIC),
  GRILLE = paint([126, 136, 158], MOSAIC),
  GOLD = paint([196, 154, 70], MOSAIC),
  TURQUOISE = paint([64, 150, 184], [0.67, 0.7, 0.66]),
  GRANITE = paint([140, 78, 66], [0.7, 0.7, 0.7]),
  GLASS = paint([34, 60, 84]),
  WOOD = paint([156, 88, 44], [0.82, 0.82, 0.82]);
/** Main sizes read from the solved photographs and the map. */
const SIDE = 21.8,
  FRONT = 65.1,
  BACK = 22.2,
  YARD = { x: 13.9, z0: 25.4, z1: 57.9 },
  HALL = 22.1,
  STONE = 1.6,
  LOW = 8.5,
  HIGH = 13,
  FOOT = -3.5;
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
/** A plan line moved out by `d` with mitered corners; open lines keep their ends square. */
function offset(line, d, side, closed) {
  const n = line.length;
  const normal = (i) => {
    const a = line[i % n],
      b = line[(i + 1) % n],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(side * (b[1] - a[1])) / l, (side * (a[0] - b[0])) / l];
  };
  return line.map(([x, z], i) => {
    const q = !closed && i === n - 1 ? normal(i - 1) : normal(i),
      p = !closed && i === 0 ? q : normal((i + n - 1) % n),
      k = d / (1 + p[0] * q[0] + p[1] * q[1]);
    return [x + (p[0] + q[0]) * k, z + (p[1] + q[1]) * k];
  });
}
/** A molding: [out, height] pairs carried along a plan line. `side` 1 lies to the right of the direction of travel seen from above. */
function sweep(out, slot, line, profile, tint, { side = 1, closed = false } = {}) {
  const rings = profile.map(([d]) => offset(line, d, side, closed)),
    n = closed ? line.length : line.length - 1;
  for (let j = 0; j + 1 < profile.length; j++) {
    const [[d0, y0], [d1, y1]] = [profile[j], profile[j + 1]];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % line.length,
        [a, b, c, e] = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]],
        l = Math.hypot(line[k][0] - line[i][0], line[k][1] - line[i][1]),
        nx = (side * (line[k][1] - line[i][1])) / l,
        nz = (side * (line[i][0] - line[k][0])) / l;
      quad(
        out,
        slot,
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [c[0], y1, c[1]],
        [e[0], y1, e[1]],
        [nx * (y1 - y0), d0 - d1, nz * (y1 - y0)],
        tint,
      );
    }
  }
}
/** The wall frame that runs from plan point a to b, with b on the right as seen from outside, and its length. */
function run(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [frame(a[0], a[1], Math.atan2(a[1] - b[1], b[0] - a[0]) / DEG), l];
}
const peak = (o, s) => {
  const t = Math.min(1, Math.abs(s - o.s) / o.half);
  return o.spring + o.rise * (0.72 * Math.sqrt(1 - t * t) + 0.28 * (1 - t));
};
/** A small star of the tile pattern. */
function star(out, F, s, h, r, d, tint, tall = 1) {
  quad(
    out,
    'tile',
    at(F, s - r, h, d),
    at(F, s, h - r * tall, d),
    at(F, s + r, h, d),
    at(F, s, h + r * tall, d),
    F.n,
    tint,
  );
}
/** Tile field over a pointed arch, up to a straight top. `o` is the arch at the lower edge of the field. */
function spandrel(out, F, o, top, d, detail, step = 0.5) {
  const line = arch(o.half, o.spring, o.rise, detail > 1 ? o.n : 2, true).map(([s, h]) => [
    s + o.s,
    h,
  ]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad(
      out,
      'tile',
      at(F, ...a, d),
      at(F, ...b, d),
      at(F, b[0], top, d),
      at(F, a[0], top, d),
      F.n,
      detail > 1 ? FIELD : FAR,
    );
  }
  if (detail < 2) return;
  const b = Math.min(0.12, step * 0.2);
  panel(out, 'tile', F, o.s - o.half, o.s + o.half, top - b, top, d + 0.03, BLUE);
  for (const k of [-1, 1])
    panel(
      out,
      'tile',
      F,
      Math.min(k * o.half, k * (o.half - b)) + o.s,
      Math.max(k * o.half, k * (o.half - b)) + o.s,
      o.spring + 0.3,
      top - b,
      d + 0.03,
      BLUE,
    );
  const r = step * 0.33;
  let row = 0;
  for (let h = top - b - r * 1.5; h > o.spring; h -= step * 0.72, row++)
    for (let s = -o.half + b + r * 1.4 + (row % 2 ? step / 2 : 0); s < o.half - b - r; s += step)
      if (h - r * 1.1 > Math.max(peak(o, o.s + s - r), peak(o, o.s + s + r), peak(o, o.s + s)))
        star(out, F, o.s + s, h, r, d + 0.03, (row + Math.round(s / step)) % 3 ? BLUE : SKY);
}
/** A framed tile field with a row of ornaments; `pointed` gives it an arched head. */
function field(
  out,
  F,
  s0,
  s1,
  h0,
  h1,
  d,
  detail,
  { pointed = false, tint = BLUE, step = 0.62 } = {},
) {
  const m = (s0 + s1) / 2,
    w = (s1 - s0) / 2,
    y = pointed ? h1 - w * 1.05 : h1;
  panel(out, 'tile', F, s0, s1, h0, y, d, detail > 1 ? FIELD : FAR);
  if (pointed) {
    const line = arch(w, y, w * 1.05, detail > 1 ? 6 : 2, true);
    for (let i = 0; i + 1 < line.length; i++)
      tri(
        out,
        'tile',
        at(F, m, y, d),
        at(F, m + line[i][0], line[i][1], d),
        at(F, m + line[i + 1][0], line[i + 1][1], d),
        F.n,
        detail > 1 ? FIELD : FAR,
      );
  }
  if (detail < 2) return;
  const b = 0.07;
  for (const [a, c, e, f] of [
    [s0, s0 + b, h0, y],
    [s1 - b, s1, h0, y],
    [s0 + b, s1 - b, h0, h0 + b],
  ])
    panel(out, 'tile', F, a, c, e, f, d + 0.03, BLUE);
  if (!pointed) panel(out, 'tile', F, s0 + b, s1 - b, h1 - b, h1, d + 0.03, BLUE);
  const wide = s1 - s0 > h1 - h0 + 0.4;
  if (wide) {
    const n = Math.max(1, Math.round((s1 - s0 - 0.2) / step)),
      p = (s1 - s0 - 0.2) / n;
    for (let i = 0; i < n; i++)
      star(
        out,
        F,
        s0 + 0.1 + (i + 0.5) * p,
        (h0 + h1) / 2,
        p * 0.42,
        d + 0.03,
        tint,
        ((h1 - h0) * 0.4) / (p * 0.42),
      );
  } else {
    // A stem of leaves: large ones in the middle, small ones left and right between them.
    const n = Math.max(1, Math.round((y - h0 - 0.2) / (step * 1.35))),
      p = (y - h0 - 0.2) / n;
    for (let i = 0; i < n; i++) {
      const h = h0 + 0.1 + (i + 0.5) * p;
      star(out, F, m, h, w * 0.34, d + 0.03, i % 2 ? SKY : tint, (p * 0.36) / (w * 0.34));
      if (i + 1 < n)
        for (const k of [-1, 1])
          star(out, F, m + k * w * 0.5, h + p / 2, w * 0.24, d + 0.03, BLUE, 1.5);
    }
  }
}
/**
 * One bay of a front: a shallow pointed niche under a tile field, with a pointed window in it.
 * q: { half, spring, rise, top, wide, win: [half, sill, spring, rise], back }.
 */
function bay(out, F, s, q, detail, sill) {
  const o = {
    s,
    half: q.half,
    sill,
    spring: q.spring,
    rise: q.rise,
    n: 6,
    pointed: true,
    depth: 0.22,
  };
  const [half, base, spring, rise] = q.win,
    e = -0.22;
  if (detail > 1) {
    spandrel(out, F, { ...o, half: q.wide, rise: q.rise + 0.16, n: 6 }, q.top, 0.03, 2, 0.5);
    wall(out, 'marble', F, s - q.half, s + q.half, sill, q.spring + q.rise, e, WHITE, [
      { s, half, sill: base, spring, rise, n: 6, pointed: true, depth: 0.18, back: q.back },
    ]);
    if (q.bars) {
      // Mullions of the tall glazing.
      for (const k of [-1, 1])
        slab(
          out,
          'marble',
          F,
          [s + k * half * 0.34 - 0.04, s + k * half * 0.34 + 0.04],
          [base, spring + rise * 0.6],
          [e - 0.17, e - 0.08],
          JOINT,
          'btu',
        );
      for (let h = base + 1.8; h < spring; h += 1.8)
        panel(out, 'marble', F, s - half, s + half, h, h + 0.09, e - 0.1, JOINT);
    } else {
      const n = Math.round((spring - base) / 0.5);
      for (let i = 0; i < n; i++)
        star(
          out,
          F,
          s,
          base + (i + 0.5) * ((spring - base) / n),
          half * 0.62,
          e - 0.15,
          i % 2 ? FIELD : BLUE,
          0.4,
        );
    }
    return o;
  }
  const [slot, tint] = q.back;
  if (detail) {
    spandrel(out, F, { ...o, half: q.wide, rise: q.rise + 0.16 }, q.top, 0.04, 1);
    panel(out, slot, F, s - half, s + half, base, spring, 0.04, tint);
    tri(
      out,
      slot,
      at(F, s - half, spring, 0.04),
      at(F, s + half, spring, 0.04),
      at(F, s, spring + rise, 0.04),
      F.n,
      tint,
    );
  } else {
    panel(out, slot, F, s - half, s + half, base, spring + rise * 0.5, 0.05, tint);
    if (!q.bars)
      panel(
        out,
        'tile',
        F,
        s - q.wide,
        s + q.wide,
        q.top - (q.top - q.spring) * 0.55,
        q.top,
        0.05,
        FAR,
      );
  }
  return null;
}
/** The row of small stalactites under a cornice. */
function teeth(out, F, s0, s1, h, d) {
  const n = Math.round((s1 - s0) / 0.62),
    p = (s1 - s0) / n;
  for (let i = 0; i < n; i++) {
    const s = s0 + (i + 0.5) * p;
    tri(
      out,
      'marble',
      at(F, s - p * 0.38, h, d),
      at(F, s + p * 0.38, h, d),
      at(F, s, h - 0.42, d),
      F.n,
      JOINT,
    );
  }
}
const LATTICE = ['tile', GRILLE],
  PANE = ['glass', GLASS];
const COURT_BAY = {
    half: 1.42,
    spring: 4.3,
    rise: 1.35,
    top: 6.2,
    wide: 1.55,
    win: [0.7, 1.9, 3.6, 0.95],
    back: LATTICE,
  },
  HALL_BAY = {
    half: 1.95,
    spring: 8.0,
    rise: 1.9,
    top: 10.7,
    wide: 2.1,
    win: [1.45, 1.9, 7.6, 1.5],
    back: PANE,
    bars: true,
  };

/** One straight front from plan point a to b with its bays at the given middles. */
function front(out, a, b, top, bays, q, detail, extra = [], sides = [0, 0]) {
  const [F, l] = run(a, b),
    list = bays.map((s) => bay(out, F, s, q, detail, STONE)).filter(Boolean);
  wall(out, 'marble', F, 0, l, STONE, top - 0.02, 0, WHITE, [...list, ...extra]);
  if (detail > 1) teeth(out, F, 0.2 + sides[0], l - 0.2 - sides[1], top - 0.62, 0.05);
  return F;
}
const cornice = (top, detail) =>
  detail
    ? [
        [0, top - 0.6],
        [0.1, top - 0.55],
        [0.1, top - 0.35],
        [0.28, top - 0.2],
        [0.28, top],
        [-0.4, top],
        [-0.4, top - 0.4],
      ]
    : [
        [0, top - 0.3],
        [0.28, top - 0.3],
        [0.28, top],
        [-0.4, top],
        [-0.4, top - 0.4],
      ];
const base = [
  [0.14, FOOT],
  [0.14, STONE],
  [0, STONE],
];

/** Low marble building around the courtyard. */
function court(out, detail) {
  const mid = 43.75;
  for (const k of [1, -1]) {
    const pt = (x, z) => [k * x, z],
      line = [pt(13.4, 16.9), pt(19.4, BACK), pt(SIDE, BACK), pt(SIDE, FRONT), pt(7.45, FRONT)],
      side = k;
    sweep(out, 'granite', line, base, GRANITE, { side });
    sweep(out, 'marble', line, cornice(LOW, detail), WHITE, { side });
    // From left to right as seen from outside.
    const go = (a, b, bays, q, extra) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return k > 0
        ? front(out, b, a, LOW, bays, q, detail, extra)
        : front(
            out,
            a,
            b,
            LOW,
            bays.map((s) => l - s),
            q,
            detail,
            extra,
          );
    };
    // Bays are counted from the entrance side on the right half and mirrored on the left.
    const doorway = (l) => [
      {
        s: k > 0 ? FRONT - mid : l - (FRONT - mid),
        half: 1.75,
        sill: STONE,
        spring: 4.5,
        rise: 1.75,
        n: 8,
        pointed: true,
        depth: 0.7,
        back: ['wood', WOOD],
        open: true,
      },
    ];
    const bays = [2.9, 8.45, 14, 28.7, 34.25, 39.8];
    const G = go(line[2], line[3], bays, COURT_BAY, detail > 1 ? doorway(FRONT - BACK) : []),
      c = k > 0 ? FRONT - mid : mid - BACK,
      arc = { s: c, half: 2.4, spring: 4.5, rise: 2.3, n: 8 };
    if (detail) spandrel(out, G, arc, 7.45, 0.03, detail, 0.55);
    if (detail > 1) {
      // Leaves of the wooden side door and the light over them.
      panel(out, 'glass', G, c - 1.3, c - 0.12, STONE + 0.9, 4.2, -0.66, GLASS);
      panel(out, 'glass', G, c + 0.12, c + 1.3, STONE + 0.9, 4.2, -0.66, GLASS);
      quad(
        out,
        'glass',
        at(G, c - 1.35, 4.5, -0.66),
        at(G, c + 1.35, 4.5, -0.66),
        at(G, c + 0.5, 5.75, -0.66),
        at(G, c - 0.5, 5.75, -0.66),
        G.n,
        GLASS,
      );
    } else panel(out, 'wood', G, c - 1.6, c + 1.6, STONE, 5.7, 0.05, WOOD);
    go(line[3], line[4], [5.45, 11.05], COURT_BAY);
    go(line[1], line[2], [], COURT_BAY);
    go(line[0], line[1], [], COURT_BAY);
    stairs(out, G, c, detail);
    // Roof.
    const y = LOW - 0.4,
      r = (x0, x1, z0, z1) =>
        quad(
          out,
          'marble',
          pt(x0, z0).toSpliced(1, 0, y),
          pt(x1, z0).toSpliced(1, 0, y),
          pt(x1, z1).toSpliced(1, 0, y),
          pt(x0, z1).toSpliced(1, 0, y),
          UP,
          SHADE,
        );
    r(YARD.x, SIDE, BACK, 60.8);
    r(7.5, SIDE, 60.8, FRONT);
    r(0, YARD.x, YARD.z1, 60.8);
    r(7.3, YARD.x, BACK - 0.05, YARD.z0);
    flat(out, 'marble', [pt(13.4, 16.9), pt(19.4, BACK), pt(9, BACK), pt(9, 21.9)], y, SHADE);
  }
  yard(out, detail);
}
/** Granite landing with a flight to both sides in front of a side door. */
function stairs(out, F, c, detail) {
  if (!detail) return;
  const w = 2.7,
    L = 2.6;
  slab(out, 'granite', F, [c - L, c + L], [FOOT, STONE - 0.02], [0.1, w], GRANITE, 'bu');
  for (const k of [-1, 1]) {
    const s = (v) => c + k * (L + v),
      n = detail > 1 ? 9 : 1,
      run1 = 3.2;
    if (detail < 2) {
      quad(
        out,
        'granite',
        at(F, s(0), STONE - 0.02, 0.1),
        at(F, s(0), STONE - 0.02, w),
        at(F, s(run1), 0, w),
        at(F, s(run1), 0, 0.1),
        UP,
        GRANITE,
      );
      tri(
        out,
        'granite',
        at(F, s(0), STONE - 0.02, w),
        at(F, s(run1), 0, w),
        at(F, s(0), 0, w),
        F.n,
        GRANITE,
      );
      quad(
        out,
        'granite',
        at(F, s(0), 0, w),
        at(F, s(run1), 0, w),
        at(F, s(run1), FOOT, w),
        at(F, s(0), FOOT, w),
        F.n,
        GRANITE,
      );
      quad(
        out,
        'granite',
        at(F, s(run1), 0, 0.1),
        at(F, s(run1), 0, w),
        at(F, s(run1), FOOT, w),
        at(F, s(run1), FOOT, 0.1),
        F.s.map((v) => v * k),
        GRANITE,
      );
      continue;
    }
    for (let i = 0; i < n; i++) {
      const a = s((i * run1) / n),
        b = s(((i + 1) * run1) / n),
        y = STONE - 0.02 - ((i + 1) * (STONE - 0.02)) / (n + 1);
      slab(
        out,
        'granite',
        F,
        [Math.min(a, b), Math.max(a, b)],
        [i + 1 < n ? y - 0.16 : FOOT, y],
        [0.1, w],
        GRANITE,
        k > 0 ? 'blu' : 'bru',
      );
      if (i + 1 < n)
        panel(out, 'granite', F, Math.min(a, b), Math.max(a, b), FOOT, y - 0.16, w, GRANITE);
    }
    // Steel rail along the outer edge.
    const p = (v, h) => at(F, s(v), h, w - 0.1),
      bar = (a, b, r) => {
        for (const d of [r, -r])
          quad(
            out,
            'marble',
            [a[0], a[1] - 0.03, a[2]].map((v, i) => v + F.n[i] * d),
            [b[0], b[1] - 0.03, b[2]].map((v, i) => v + F.n[i] * d),
            [b[0], b[1] + 0.03, b[2]].map((v, i) => v + F.n[i] * d),
            [a[0], a[1] + 0.03, a[2]].map((v, i) => v + F.n[i] * d),
            d > 0 ? F.n : neg(F.n),
            JOINT,
          );
      };
    for (const h of [0.25, 0.95]) {
      bar(p(0, STONE + h), p(run1, 0.14 + h), 0.02);
      if (k > 0) bar(at(F, c - L, STONE + h, w - 0.1), at(F, c + L, STONE + h, w - 0.1), 0.02);
    }
    for (let i = 0; i <= 3; i++) {
      const v = (i * run1) / 3,
        y = STONE - (v * (STONE - 0.14)) / run1;
      slab(
        out,
        'marble',
        F,
        [s(v) - 0.025, s(v) + 0.025],
        [y - 0.1, y + 0.98],
        [w - 0.125, w - 0.075],
        JOINT,
        'u',
      );
    }
    for (let v = -L + 0.65; v < 0; v += 1.3)
      if (k > 0 || v < -0.1)
        slab(
          out,
          'marble',
          F,
          [s(v) - 0.02, s(v) + 0.02],
          [STONE - 0.05, STONE + 0.98],
          [w - 0.12, w - 0.08],
          JOINT,
          'u',
        );
  }
}
/** Courtyard: floor, arcades in shallow relief on three sides. Its walls are not visible in the open photographs. */
function yard(out, detail) {
  const { x, z0, z1 } = YARD,
    ring = [
      [-x, z0],
      [x, z0],
      [x, z1],
      [-x, z1],
    ];
  flat(out, 'marble', detail > 1 ? offset(ring, -1, -1, true) : ring, STONE, FLOOR);
  sweep(
    out,
    'marble',
    ring,
    [
      [0, LOW - 0.5],
      [0.2, LOW - 0.35],
      [0.2, LOW],
      [-0.4, LOW],
      [-0.4, LOW - 0.4],
    ],
    WHITE,
    { side: -1, closed: true },
  );
  const arc = (s, half = 1.75) => ({
    s,
    half,
    sill: STONE,
    spring: 4.6,
    rise: 1.7,
    n: 6,
    pointed: true,
    depth: 0.9,
    back: ['marble', JOINT],
    open: true,
  });
  const go = (a, b, middles, half) => {
    const [F, l] = run(a, b);
    if (detail > 1)
      wall(
        out,
        'marble',
        F,
        0,
        l,
        STONE,
        LOW - 0.48,
        0,
        WHITE,
        middles.map((s) => arc(s, half)),
      );
    else {
      panel(out, 'marble', F, 0, l, STONE, LOW - 0.48, 0, WHITE);
      if (detail)
        for (const s of middles) panel(out, 'marble', F, s - 1.6, s + 1.6, STONE, 5.6, 0.05, JOINT);
    }
  };
  const many = Array.from({ length: 6 }, (_, i) => 2.7 + i * 5.42);
  go([x, z0], [x, z1], many);
  go([-x, z1], [-x, z0], many);
  go([x, z1], [-x, z1], [3, 8.4, 13.9, 19.4, 24.8]);
  go([-x, z0], [-7.4, z0], [3.2], 1.6);
  go([7.4, z0], [x, z0], [3.3], 1.6);
}
/** The two high portals: a marble slab with an arched recess, tile fields beside and over it. */
function portal(out, z, depth, X, top, q, detail) {
  const F = frame(0, z, 0),
    B = frame(0, z - depth, 180);
  const o = {
    s: 0,
    half: q.half,
    sill: STONE,
    spring: q.spring,
    rise: q.rise,
    n: 16,
    pointed: true,
    depth: q.reveal,
    back: null,
    side: ['tile', FIELD],
    open: true,
  };
  if (detail)
    wall(out, 'marble', F, -X, X, STONE, top, 0, WHITE, [detail > 1 ? o : { ...o, n: 4 }]);
  else panel(out, 'marble', F, -X, X, STONE, top, 0, WHITE);
  panel(out, 'marble', B, -X, X, 0, top, 0, WHITE);
  for (const k of [-1, 1]) {
    const G = frame(k * X, z - depth, k * 90),
      s = (v) => (k > 0 ? depth - v : v),
      r = (a, b) => [
        Math.min(s(a), s(b)) - (k > 0 ? depth : 0),
        Math.max(s(a), s(b)) - (k > 0 ? depth : 0),
      ];
    panel(out, 'marble', G, ...r(0, depth), 0, top, 0, WHITE);
    if (detail > 1)
      for (const v of [0.55, depth - 0.75])
        panel(out, 'marble', G, ...r(v, v + 0.2), STONE + 0.1, top - 0.5, 0.03, SHADE);
  }
  // Coping.
  const ring = [
    [-X, z],
    [X, z],
    [X, z - depth],
    [-X, z - depth],
  ];
  if (detail)
    sweep(
      out,
      'marble',
      ring,
      [
        [0, top - 0.35],
        [0.12, top - 0.35],
        [0.12, top],
        [-0.3, top],
        [-0.3, top - 0.1],
      ],
      WHITE,
      { side: -1, closed: true },
    );
  flat(
    out,
    'marble',
    detail ? offset(ring, -0.3, -1, true) : ring,
    detail ? top - 0.1 : top,
    SHADE,
  );
  if (detail) {
    const w = q.band;
    spandrel(
      out,
      F,
      { ...o, half: q.half + w, spring: q.spring, rise: q.rise + w * 1.1 },
      q.top,
      0.03,
      detail,
      0.52,
    );
    if (detail > 1) archBand(out, 'tile', F, { ...o, foot: q.foot }, 0.26, 0, 0.06, SKY);
    if (detail > 1 && q.band > 0.6)
      for (const k of [-1, 0, 1]) {
        const c = [k * q.half * 0.74, k ? q.top - 1.05 : q.top - 0.62],
          rr = k ? 0.55 : 0.3;
        for (const [r, tint, e] of [
          [rr, GREEN, 0.075],
          [rr * 0.55, BLUE, 0.105],
        ]) {
          const p = Array.from({ length: 8 }, (_, i) =>
            at(
              F,
              c[0] + r * Math.cos((i * Math.PI) / 4),
              c[1] + r * Math.sin((i * Math.PI) / 4),
              e,
            ),
          );
          for (let i = 1; i < 7; i++) tri(out, 'tile', p[0], p[i], p[i + 1], F.n, tint);
        }
      }
    field(out, F, -q.half - w, q.half + w, ...q.text, 0.03, detail, { step: 0.5 });
    for (const k of [-1, 1])
      for (const [h0, h1, kind] of q.fields) {
        const [a, b] = q.at;
        field(out, F, k > 0 ? a : -b, k > 0 ? b : -a, h0, h1, 0.03, detail, {
          pointed: kind === 'arch',
          tint: kind === 'star' ? GREEN : BLUE,
        });
      }
  } else {
    // Far look: the shaded recess and the tile fields as flat areas.
    panel(out, 'tile', F, -q.half - 0.3, q.half + 0.3, q.spring, q.top, 0.05, FAR);
    quad(
      out,
      'marble',
      at(F, -q.half, STONE, 0.1),
      at(F, q.half, STONE, 0.1),
      at(F, q.half, q.spring, 0.1),
      at(F, -q.half, q.spring, 0.1),
      F.n,
      JOINT,
    );
    tri(
      out,
      'marble',
      at(F, -q.half, q.spring, 0.1),
      at(F, q.half, q.spring, 0.1),
      at(F, 0, q.spring + q.rise, 0.1),
      F.n,
      JOINT,
    );
    for (const k of [-1, 1])
      panel(
        out,
        'tile',
        F,
        k > 0 ? q.at[0] : -q.at[1],
        k > 0 ? q.at[1] : -q.at[0],
        q.fields.at(-1)[0],
        q.fields[0][1],
        0.05,
        FAR,
      );
  }
  return F;
}
const GATE = {
    half: 4.05,
    spring: 10.9,
    rise: 4.4,
    reveal: 0.5,
    band: 0.65,
    top: 17.45,
    text: [18.0, 19.2],
    at: [5.2, 6.4],
    foot: STONE,
    fields: [
      [18.05, 19.15, 'star'],
      [13.3, 17.15, 'arch'],
      [11.95, 12.85, 'star'],
      [8.35, 11.5, ''],
      [7.0, 7.85, 'star'],
      [2.5, 6.55, ''],
    ],
  },
  INNER = {
    half: 3.25,
    spring: 12.3,
    rise: 3.5,
    reveal: 1.9,
    band: 0.62,
    top: 17.8,
    text: [18.65, 19.75],
    at: [4.6, 5.8],
    foot: 9,
    fields: [
      [18.65, 19.75, 'star'],
      [14.0, 17.7, 'arch'],
      [12.5, 13.5, 'star'],
      [9.2, 12.0, ''],
    ],
  };
const GATE_X = 7.6,
  GATE_TOP = 20.7,
  INNER_X = 7.4,
  INNER_TOP = 21;

/** Half width of an arch at a height. */
function halfAt(o, h) {
  if (h <= o.spring) return o.half;
  let lo = 0,
    hi = o.half;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (peak({ ...o, s: 0 }, m) > h) lo = m;
    else hi = m;
  }
  return lo;
}
/** Stepped stalactite vault and back wall of the entrance portal. */
function iwan(out, F, q, detail) {
  const deep = 2.4,
    y0 = 9.1,
    end = q.spring + q.rise,
    e0 = -q.reveal;
  const plan = (h) => {
    const a = Math.max(0.02, halfAt(q, h)),
      t = Math.max(0, (h - y0) / (end + 0.35 - y0)),
      g = deep * Math.sqrt(1 - t * t);
    return [
      [-a, e0],
      [-a * 0.86, e0 - g],
      [a * 0.86, e0 - g],
      [a, e0],
    ];
  };
  const step = (p, a, b, tint) => {
    for (let i = 0; i < 3; i++) {
      const n = i === 1 ? F.n : F.s.map((v) => v * (i ? -1 : 1));
      quad(
        out,
        'marble',
        at(F, p[i][0], a, p[i][1]),
        at(F, p[i + 1][0], a, p[i + 1][1]),
        at(F, p[i + 1][0], b, p[i + 1][1]),
        at(F, p[i][0], b, p[i][1]),
        n,
        tint,
      );
    }
  };
  const low = plan(y0),
    rows = detail > 1 ? 9 : 3;
  // Lower back wall with the door, side walls of the recess.
  const D = low[1][1],
    w = low[2][0];
  if (detail > 1)
    wall(out, 'marble', F, -w, w, STONE, y0, D, SHADE, [
      {
        s: 0,
        half: 1.15,
        sill: STONE,
        spring: 3.75,
        rise: 1.45,
        n: 8,
        pointed: true,
        depth: 0.35,
        back: ['wood', WOOD],
        open: true,
      },
    ]);
  else panel(out, 'marble', F, -w, w, STONE, y0, D, SHADE);
  for (const k of [-1, 1]) {
    const a = at(F, k * q.half, STONE, e0),
      b = at(F, k * w, STONE, D),
      up = (p) => [p[0], y0, p[2]];
    quad(
      out,
      'marble',
      a,
      b,
      up(b),
      up(a),
      F.s.map((v) => -k * v),
      SHADE,
    );
  }
  flat(
    out,
    'marble',
    [
      [-q.half, F.o[2] + 0.05],
      [q.half, F.o[2] + 0.05],
      [w, F.o[2] + D],
      [-w, F.o[2] + D],
    ],
    STONE,
    FLOOR,
  );
  if (detail > 1) {
    const f = (s0, s1, h0, h1, o) => field(out, F, s0, s1, h0, h1, D + 0.03, 2, o);
    f(-w + 0.15, w - 0.15, 6.72, 7.6, { step: 0.5 });
    f(-w + 0.15, w - 0.15, 7.85, 9.0, { step: 0.4, tint: GREEN });
    spandrel(out, F, { s: 0, half: 1.6, spring: 3.8, rise: 1.75, n: 6 }, 6.3, D + 0.03, 2, 0.5);
    for (const k of [-1, 1])
      f(k > 0 ? 2.05 : -3.1, k > 0 ? 3.1 : -2.05, 2.4, 6.3, { pointed: true });
    panel(out, 'glass', F, -0.8, -0.06, STONE + 0.5, 3.6, D - 0.3, GLASS);
    panel(out, 'glass', F, 0.06, 0.8, STONE + 0.5, 3.6, D - 0.3, GLASS);
  } else {
    panel(out, 'wood', F, -1.1, 1.1, STONE, 4.9, D + 0.05, WOOD);
    panel(out, 'tile', F, -w + 0.1, w - 0.1, 6.7, 9.0, D + 0.05, FAR);
  }
  let last = low;
  for (let j = 0; j < rows; j++) {
    const a = y0 + ((end - y0) * j) / rows,
      b = y0 + ((end - y0) * (j + 1)) / rows,
      p = plan(b);
    for (let i = 0; i < 3; i++)
      quad(
        out,
        'marble',
        at(F, last[i][0], a, last[i][1]),
        at(F, last[i + 1][0], a, last[i + 1][1]),
        at(F, p[i + 1][0], a, p[i + 1][1]),
        at(F, p[i][0], a, p[i][1]),
        DOWN,
        JOINT,
      );
    step(p, a, b, j % 2 ? SHADE : WHITE);
    if (p[3][0] < 0.1)
      quad(
        out,
        'marble',
        at(F, -0.2, a, e0 + 0.02),
        at(F, 0.2, a, e0 + 0.02),
        at(F, 0.2, b, e0 + 0.02),
        at(F, -0.2, b, e0 + 0.02),
        F.n,
        SHADE,
      );
    // Closing pieces between the steps and the arch.
    for (const k of [-1, 1])
      quad(
        out,
        'marble',
        at(F, k * p[3][0], a - 0.02, e0 + 0.02),
        at(F, k * (halfAt(q, a) + 0.12), a - 0.02, e0 + 0.02),
        at(F, k * (p[3][0] + 0.12), b, e0 + 0.02),
        at(F, k * p[3][0], b, e0 + 0.02),
        F.n,
        SHADE,
      );
    if (detail > 1) {
      const n = Math.max(1, Math.round((p[2][0] * 2) / 0.62)),
        g = (p[2][0] * 2) / n,
        m = (a + b) / 2;
      if (p[2][0] > 0.4)
        for (let i = 0; i < n; i++)
          star(
            out,
            F,
            -p[2][0] + (i + 0.5) * g,
            m,
            0.17,
            p[1][1] + 0.03,
            (i + j) % 3 ? BLUE : GREEN,
            1.2,
          );
    }
    last = p;
  }
}
function gate(out, detail) {
  const z = 65.5;
  const F = portal(out, z, 4.8, GATE_X, GATE_TOP, GATE, detail);
  if (detail) iwan(out, F, GATE, detail);
  // Granite foot and the front steps.
  for (const k of [-1, 1])
    slab(
      out,
      'granite',
      F,
      k > 0 ? [4.05, GATE_X + 0.12] : [-GATE_X - 0.12, -4.05],
      [FOOT, STONE],
      [-1.2, 0.12],
      GRANITE,
      'bu',
    );
  if (detail > 1) {
    const n = 9;
    for (let i = 0; i < n; i++) {
      const y = STONE - 0.01 - (i * STONE) / (n + 0.5);
      slab(
        out,
        'granite',
        F,
        [-4.0, 4.0],
        [i + 1 < n ? y - STONE / (n + 0.5) - 0.01 : FOOT, y],
        [i ? 0.12 + i * 0.34 - 0.34 : 0.02, 0.12 + i * 0.34],
        GRANITE,
        'blru',
      );
    }
    for (const k of [-1, 1])
      slab(
        out,
        'granite',
        F,
        k > 0 ? [4.0, 4.4] : [-4.4, -4.0],
        [FOOT, STONE + 0.15],
        [0.12, 0.12 + 8 * 0.34 + 0.2],
        GRANITE,
        'bu',
      );
  } else slab(out, 'granite', F, [-4.4, 4.4], [FOOT, STONE - 0.02], [-0.6, 1.5], GRANITE, 'bu');
}
function inner(out, detail) {
  const z = YARD.z0 + 0.12,
    F = portal(out, z, 5.2, INNER_X, INNER_TOP, INNER, detail),
    e = -INNER.reveal;
  if (!detail) return;
  flat(
    out,
    'marble',
    [
      [-3.3, z + e - 0.05],
      [3.3, z + e - 0.05],
      [3.3, YARD.z0 - (detail > 1 ? 1 : 0)],
      [-3.3, YARD.z0 - (detail > 1 ? 1 : 0)],
    ],
    STONE,
    FLOOR,
  );
  // Screen in the arch: lattice over a glazed door wall.
  const o = {
    s: 0,
    half: INNER.half,
    sill: STONE,
    spring: INNER.spring,
    rise: INNER.rise,
    n: detail > 1 ? 16 : 4,
    pointed: true,
  };
  const line = arch(o.half, o.spring, o.rise, o.n, true);
  for (let i = 0; i + 1 < line.length; i++)
    tri(
      out,
      'tile',
      at(F, 0, o.spring, e),
      at(F, ...line[i], e),
      at(F, ...line[i + 1], e),
      F.n,
      GRILLE,
    );
  panel(out, 'tile', F, -o.half, o.half, 8.6, o.spring, e, GRILLE);
  panel(out, 'glass', F, -o.half, o.half, STONE, 8.6, e, GLASS);
  if (detail < 2) return;
  // Underside of the courtyard cornice where it crosses the glazed door wall.
  quad(
    out,
    'marble',
    [-3.25, LOW - 0.5, YARD.z0 - 0.4],
    [3.25, LOW - 0.5, YARD.z0 - 0.4],
    [3.25, LOW - 0.5, YARD.z0],
    [-3.25, LOW - 0.5, YARD.z0],
    DOWN,
    SHADE,
  );
  for (let h = 9.1; h < 15; h += 0.72) {
    const a = halfAt(o, h + 0.2) - 0.3,
      n = Math.max(1, Math.floor((a * 2) / 0.8));
    if (a > 0.3)
      for (let i = 0; i < n; i++)
        star(out, F, -a + ((i + 0.5) * 2 * a) / n, h, 0.26, e + 0.03, i % 2 ? BLUE : FIELD);
  }
  for (const s of [-1.1, 1.1])
    slab(out, 'marble', F, [s - 0.09, s + 0.09], [STONE, 8.5], [e, e + 0.12], SHADE, 'bu');
  for (const h of [4.4, 8.5])
    slab(out, 'marble', F, [-o.half, o.half], [h, h + 0.2], [e, e + 0.16], SHADE, 'blr');
  panel(out, 'wood', F, -1.0, 1.0, STONE, 4.4, e + 0.04, WOOD);
}
/** Eight-sided prayer hall with a lower second step, a drum with sixteen windows and the dome. */
function hall(out, detail) {
  const t = Math.tan(22.5 * DEG),
    oct = (r) => [
      [-r * t, r],
      [r * t, r],
      [r, r * t],
      [r, -r * t],
      [r * t, -r],
      [-r * t, -r],
      [-r, -r * t],
      [-r, r * t],
    ],
    ring = oct(HALL),
    L = 2 * HALL * t;
  sweep(out, 'granite', ring, base, GRANITE, { side: -1, closed: true });
  sweep(out, 'marble', ring, cornice(HIGH, detail), WHITE, { side: -1, closed: true });
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 8];
    // Face 0 stands behind the inner portal; faces 1 and 7 meet the low building.
    const bays = i === 0 ? [] : i === 1 ? [12.9] : i === 7 ? [L - 12.9] : [3.6, L / 2, L - 3.6];
    const F = front(out, a, b, HIGH, bays, HALL_BAY, detail);
    if (detail && (i === 2 || i === 6)) {
      // Flight of steps to the side doors of the hall.
      const n = detail > 1 ? 9 : 1;
      for (let j = 0; j < n; j++) {
        const y = detail > 1 ? STONE - 0.02 - (j * STONE) / (n + 0.5) : STONE - 0.8,
          d = 1.4 + j * 0.34;
        slab(
          out,
          'granite',
          F,
          [L / 2 - 2, L / 2 + 2],
          [detail > 1 && j + 1 < n ? y - STONE / (n + 0.5) - 0.01 : FOOT, y],
          [j ? d - 0.34 : 0.1, detail > 1 ? d : 3],
          GRANITE,
          n > 1 ? 'blru' : 'bu',
        );
      }
      if (detail > 1)
        for (const k of [-1, 1])
          slab(
            out,
            'granite',
            F,
            k > 0 ? [L / 2 + 2, L / 2 + 2.35] : [L / 2 - 2.35, L / 2 - 2],
            [FOOT, STONE + 0.15],
            [0.1, 1.4 + 8 * 0.34 + 0.15],
            GRANITE,
            'bu',
          );
    }
  });
  const roof = (r, y) => flat(out, 'marble', oct(r), y, SHADE);
  roof(HALL - 0.4, HIGH - 0.4);
  const two = oct(12.5);
  sweep(
    out,
    'marble',
    two,
    detail
      ? [
          [0, HIGH - 0.4],
          [0, 14.3],
          [0.2, 14.4],
          [0.2, 14.7],
          [0, 14.7],
        ]
      : [
          [0, HIGH - 0.4],
          [0, 14.7],
        ],
    WHITE,
    { side: -1, closed: true },
  );
  roof(12.5, 14.7);
  const n = detail > 1 ? 32 : detail ? 16 : 10;
  lathe(
    out,
    'marble',
    [0, 0],
    detail
      ? [
          [8.25, 14.7],
          [8.25, 19.05],
          [8.55, 19.25],
          [8.55, 19.8],
          [7.9, 19.85],
        ]
      : [
          [8.3, 14.7],
          [8.4, 19.8],
          [7.9, 19.8],
        ],
    n,
    WHITE,
  );
  for (let i = 0; i < 16 && detail; i++) {
    const F = frame(
      8.25 * Math.sin((i * 22.5 + 11.25) * DEG),
      8.25 * Math.cos((i * 22.5 + 11.25) * DEG),
      i * 22.5 + 11.25,
      0,
    );
    panel(out, 'glass', F, -0.42, 0.42, 16.0, 17.7, 0.05, GLASS);
    if (detail < 2) continue;
    for (const [a, b, c, e] of [
      [-0.6, -0.42, 15.8, 18.0],
      [0.42, 0.6, 15.8, 18.0],
      [-0.42, 0.42, 17.7, 18.0],
      [-0.42, 0.42, 15.8, 16.0],
    ])
      slab(out, 'tile', F, [a, b], [c, e], [-0.1, 0.1], GRILLE, 'b');
  }
  const near = [
    [7.9, 19.85],
    [8.05, 20.9],
    [7.95, 22.3],
    [7.6, 23.6],
    [6.95, 24.8],
    [6.05, 25.9],
    [4.9, 26.9],
    [3.55, 27.8],
    [2.1, 28.6],
    [0.75, 29.2],
    [0.35, 29.4],
  ];
  lathe(
    out,
    'dome',
    [0, 0],
    detail > 1
      ? near
      : detail
        ? [near[0], near[2], near[4], near[6], near[8], near[10]]
        : [near[0], near[2], near[5], near[8], [0.05, 29.5]],
    n,
    TURQUOISE,
    { cap: true },
  );
  finial(out, [0, 0], 29.35, 3.5, detail);
}
/** Gilded finial with a crescent. */
function finial(out, p, y, h, detail) {
  const k = h / 3.5;
  if (!detail)
    return lathe(
      out,
      'tile',
      p,
      [
        [0.12 * k, y],
        [0.02, y + h * 0.85],
      ],
      3,
      GOLD,
    );
  lathe(
    out,
    'tile',
    p,
    [
      [0.42 * k, y],
      [0.2 * k, y + 0.25 * k],
      [0.36 * k, y + 0.7 * k],
      [0.3 * k, y + 1.0 * k],
      [0.08 * k, y + 1.25 * k],
      [0.2 * k, y + 1.55 * k],
      [0.05 * k, y + 1.9 * k],
      [0.02 * k, y + 2.75 * k],
    ],
    detail > 1 ? 8 : 4,
    GOLD,
  );
  if (detail < 2) return;
  const F = frame(p[0], p[1], 0, y + 2.95 * k);
  for (let i = 0; i < 8; i++) {
    const a = [i, i + 1].map((j) => (-240 + j * 37.5) * DEG),
      w = [i, i + 1].map((j) => 0.02 + 0.08 * Math.sin((j / 8) * Math.PI)),
      r = 0.3 * k,
      q = (j, d) => at(F, (r - d) * Math.cos(a[j]), (r - d) * Math.sin(a[j]), 0);
    for (const n of [F.n, neg(F.n)])
      quad(out, 'tile', q(0, 0), q(1, 0), q(1, w[1] * k), q(0, w[0] * k), n, GOLD);
  }
}
/** A minaret: eight-sided foot, band with lattice squares, tapering shaft, lantern, flared gallery, blue cap. */
function minaret(out, p, detail) {
  const n = detail > 1 ? 16 : detail ? 8 : 6,
    turn = 0.5,
    c = Math.cos(Math.PI / 8);
  const foot = (r) => r / c;
  lathe(
    out,
    'granite',
    p,
    [
      [foot(2.85), FOOT],
      [foot(2.85), 1.5],
      [foot(2.7), 1.5],
    ],
    8,
    GRANITE,
    { turn },
  );
  lathe(
    out,
    'marble',
    p,
    detail
      ? [
          [foot(2.7), 1.5],
          [foot(2.62), 6.4],
          [foot(2.85), 7.4],
          [foot(2.85), 7.9],
          [foot(2.4), 8.25],
          [foot(2.35), 10.6],
          [foot(2.55), 10.8],
          [foot(2.55), 11.1],
          [1.75, 11.15],
        ]
      : [
          [foot(2.7), 1.5],
          [foot(2.75), 8],
          [foot(2.4), 8.2],
          [foot(2.45), 11.1],
          [1.75, 11.1],
        ],
    8,
    WHITE,
    { turn },
  );
  const up =
    detail > 1
      ? [
          [1.75, 11.1],
          [1.42, 35.2],
          [1.62, 35.5],
          [1.62, 36.0],
          [1.45, 36.3],
          [1.5, 38.6],
          [1.62, 39.0],
          [1.62, 39.3],
          [1.76, 39.5],
          [1.76, 39.8],
          [1.92, 40.0],
          [1.92, 40.5],
          [1.0, 40.5],
        ]
      : detail
        ? [
            [1.75, 11.1],
            [1.42, 35.2],
            [1.62, 35.6],
            [1.48, 36.3],
            [1.5, 38.6],
            [1.92, 40.0],
            [1.92, 40.5],
            [1.0, 40.5],
          ]
        : [
            [1.75, 11.1],
            [1.45, 36],
            [1.5, 38.6],
            [1.92, 40.5],
            [1.0, 40.5],
          ];
  lathe(out, 'marble', p, up, n, WHITE, { turn });
  const cap = [
    [1.15, 40.45],
    [1.2, 40.9],
    [1.05, 41.5],
    [0.7, 42.15],
    [0.3, 42.6],
    [0.1, 42.75],
  ];
  lathe(
    out,
    'dome',
    p,
    detail > 1 ? cap : [cap[0], cap[2], [0.05, 42.75]],
    detail > 1 ? 12 : n,
    TURQUOISE,
    { cap: detail > 1 },
  );
  finial(out, p, 42.7, 1.75, detail);
  if (!detail) return;
  for (let i = 0; i < 8; i++) {
    const a = i * 45,
      F = (r) => frame(p[0] + r * Math.sin(a * DEG), p[1] + r * Math.cos(a * DEG), a);
    // Pointed lattice slits in the foot, squares in the band, openings of the lantern.
    const L = F(2.72);
    if (i % 2 === 0 || detail > 1) {
      panel(out, 'tile', L, -0.36, 0.36, 1.9, 4.7, 0.03, GRILLE);
      tri(
        out,
        'tile',
        at(L, -0.36, 4.7, 0.03),
        at(L, 0.36, 4.7, 0.03),
        at(L, 0, 5.5, 0.03),
        L.n,
        GRILLE,
      );
    }
    panel(out, 'tile', F(2.42), -0.38, 0.38, 9.1, 9.8, 0.03, GRILLE);
    const G = F(1.5);
    panel(out, 'glass', G, -0.2, 0.2, 36.7, 37.8, 0.03, GLASS);
    if (detail < 2) continue;
    tri(
      out,
      'glass',
      at(G, -0.2, 37.8, 0.03),
      at(G, 0.2, 37.8, 0.03),
      at(G, 0, 38.2, 0.03),
      G.n,
      GLASS,
    );
    for (const k of [-1, 1])
      slab(
        out,
        'marble',
        G,
        k > 0 ? [0.24, 0.32] : [-0.32, -0.24],
        [36.6, 38.4],
        [-0.1, 0.09],
        WHITE,
        'b',
      );
    for (let j = 0; j < 4; j++)
      star(out, L, 0, 2.25 + j * 0.7, 0.24, 0.06, j % 2 ? FIELD : SHADE, 1.2);
    star(out, F(2.42), 0, 9.45, 0.24, 0.06, FIELD);
    // Small stalactites around the foot and under the gallery.
    const T = F(2.78);
    for (let j = 0; j < 4; j++) {
      const s = -0.84 + j * 0.56;
      tri(
        out,
        'marble',
        at(T, s - 0.2, 7.25, 0.09),
        at(T, s + 0.2, 7.25, 0.09),
        at(T, s, 6.6, -0.03),
        T.n,
        JOINT,
      );
    }
  }
}
function all(out, detail) {
  court(out, detail);
  gate(out, detail);
  inner(out, detail);
  hall(out, detail);
  for (const x of [-27.6, 27.6]) minaret(out, [x, 27.3], detail);
}

export function buildMaster(out) {
  all(out, 2);
}
export function buildDistrict(out) {
  all(out, 1);
}
export function buildSkyline(out) {
  all(out, 0);
}
