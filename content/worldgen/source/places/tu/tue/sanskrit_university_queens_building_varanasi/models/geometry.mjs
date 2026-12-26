/**
 * Queen's College, Benares (by Major Markham Kittoe, about 1850), now the main building of Sampurnanand Sanskrit
 * University, Varanasi: a cruciform Perpendicular Gothic hall in sandstone with a crossing tower of four domed corner
 * turrets, gabled nave ends between slender turrets, low arcades and four square corner pavilions with pinnacles.
 *
 * Model axes: +Z the fountain court (south), +X east, y 0 the ground at the walls. Plan and heights were solved from
 * five open photographs and scaled by open footprint data and the published tower height
 * (reference-rights/open-review.md).
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  stone: { graph: 'stone_sandstone', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.84, metallic: 0 },
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.9, metallic: 0 },
  dome: { graph: 'stone_sandstone', slot: 'roof', roughness: 0.82, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
};

const stone = rgb('c8976d'),
  stoneLow = rgb('b9875f'),
  trim = rgb('d8ac82'),
  shade = rgb('a87a55'),
  red = rgb('b4593c'),
  domeTint = rgb('d3b48b'),
  rib = rgb('a8503c'),
  white = rgb('eee9de'),
  pale = rgb('e6dfd1'),
  cream = rgb('e2cfa4'),
  pane = rgb('62656a'),
  shadow = rgb('7a6350'),
  deckTint = rgb('b9ab99'),
  door = rgb('6b4f3b'),
  iron = rgb('8b8177');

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

const FOOT = -1.8,
  FLOOR = 0.3,
  SILL4 = 4.4,
  /** Distances from the crossing: wall planes of the nave ends, the porches, the arcades and the pavilions. */
  NAVE = 26.25,
  PORCH = 30.5,
  ARCADE = 29.5,
  AISLE = 26.1,
  SIDE = 20.5,
  SIDE_WALL = 17.3,
  END = 21.1,
  ARM = 6,
  PAV = { x: 19.35, z: 29.15, half: 3.8 };
const spot = (F, s, d) => {
  const p = at(F, s, 0, d);
  return [p[0], p[2]];
};
const both = [-1, 1];

/** A parapet with narrow slits between broad merlons. */
function crenel(
  out,
  F,
  s0,
  s1,
  y0,
  y1,
  d,
  detail,
  { pitch = 1.3, gap = 0.26, drop = 0.5, tint = stone, thick = 0.3 } = {},
) {
  if (!detail) {
    slab(out, 'stone', F, [s0, s1], [y0, y1 - drop * 0.2], [d - thick, d], tint, 'lru');
    return;
  }
  slab(out, 'stone', F, [s0, s1], [y0, y1 - drop], [d - thick, d], tint, 'lru');
  const n = Math.max(1, Math.round((s1 - s0) / (detail > 1 ? pitch : pitch * 1.25))),
    w = (s1 - s0) / n;
  for (let i = 0; i < n; i++) {
    const a = s0 + i * w + (i ? gap / 2 : 0),
      b = s0 + (i + 1) * w - (i + 1 < n ? gap / 2 : 0);
    slab(out, 'stone', F, [a, b], [y1 - drop, y1], [d - thick, d], tint, detail > 1 ? 'u' : 'ulr');
    if (detail > 1)
      slab(
        out,
        'trim',
        F,
        [a - 0.03, b + 0.03],
        [y1, y1 + 0.09],
        [d - thick - 0.05, d + 0.05],
        trim,
        '',
      );
  }
}
/** A band of pierced quatrefoils between two rails. */
function pierced(
  out,
  F,
  s0,
  s1,
  y0,
  y1,
  d,
  detail,
  { tint = trim, hole = shade, thick = 0.25 } = {},
) {
  slab(out, 'trim', F, [s0, s1], [y0, y1], [d - thick, d], tint, 'lru');
  if (!detail) return;
  const h = y1 - y0,
    n = Math.max(1, Math.round((s1 - s0) / (detail > 1 ? h * 0.72 : h * 2.1))),
    w = (s1 - s0) / n,
    r = Math.min(h * 0.3, w * 0.42);
  for (let i = 0; i < n; i++) {
    const s = s0 + (i + 0.5) * w,
      y = (y0 + y1) / 2,
      p = (a, b) => at(F, s + a, y + b, d + 0.03);
    quad(out, 'trim', p(-r, 0), p(0, -r), p(r, 0), p(0, r), F.n, hole);
  }
  if (detail > 1)
    slab(out, 'trim', F, [s0, s1], [y1, y1 + 0.1], [d - thick - 0.04, d + 0.08], trim, 'lr');
}
/** A crocketed stone pinnacle on a square foot. */
function pinnacle(out, x, z, y0, y1, r, detail) {
  if (!detail) {
    lathe(
      out,
      'trim',
      [x, z],
      [
        [r * 1.3, y0],
        [0, y1],
      ],
      4,
      trim,
    );
    return;
  }
  const h = y1 - y0,
    steps = detail > 1 ? 6 : 1,
    line = [
      [r * 1.3, y0],
      [r * 1.45, y0 + h * 0.16],
      [r * 0.95, y0 + h * 0.24],
    ];
  for (let k = 1; k <= steps; k++) {
    const t = k / (steps + 0.6),
      y = y0 + h * (0.24 + 0.7 * t),
      q = r * (0.95 - 0.75 * t);
    line.push([q, y], [q + r * 0.24, y + h * 0.02]);
  }
  line.push([0, y1]);
  lathe(out, 'trim', [x, z], line, 4, trim);
}
/** A plain post with a round moulded cap. */
function capped(out, x, z, y0, y1, r, detail) {
  if (!detail) return;
  if (detail < 2) {
    lathe(
      out,
      'trim',
      [x, z],
      [
        [r, y0],
        [r, y1 - 0.25],
        [r * 1.7, y1 - 0.18],
        [r * 1.7, y1],
      ],
      4,
      trim,
      { cap: true },
    );
    return;
  }
  const n = 8;
  lathe(
    out,
    'trim',
    [x, z],
    [
      [r, y0],
      [r, y1 - 0.32],
      [r * 1.7, y1 - 0.18],
      [r * 1.7, y1 - 0.05],
      [r * 0.5, y1],
    ],
    n,
    trim,
    { cap: true },
  );
}
/** A square-headed Gothic window: recess, mullions, a row of cusped heads and a label above. */
const light = (s, half, y0, y1) => ({
  s,
  half,
  sill: y0,
  spring: y1,
  depth: 0.28,
  back: ['stone', pane],
  side: ['stone', shade],
});
function dress(out, F, d, s, half, y0, y1, detail, { lights = 2, blind = false } = {}) {
  if (!detail) return;
  const w = (2 * half) / lights,
    e = d - 0.28;
  if (blind)
    slab(out, 'stone', F, [s - half, s + half], [y0, y1 - 0.75], [e, e + 0.08], stoneLow, 'blru');
  for (let i = 1; i < lights; i++)
    slab(
      out,
      'trim',
      F,
      [s - half + i * w - 0.05, s - half + i * w + 0.05],
      [y0, y1],
      [e, e + 0.16],
      trim,
      'btu',
    );
  slab(
    out,
    'trim',
    F,
    [s - half - 0.22, s + half + 0.22],
    [y1 + 0.06, y1 + 0.24],
    [d, d + 0.14],
    trim,
    'b',
  );
  if (detail < 2) return;
  for (const g of both)
    slab(
      out,
      'trim',
      F,
      [s + g * (half + 0.13) - 0.09, s + g * (half + 0.13) + 0.09],
      [y1 - 0.55, y1 + 0.06],
      [d, d + 0.1],
      trim,
      'bt',
    );
  for (let i = 0; i < lights; i++) {
    const c = s - half + (i + 0.5) * w;
    wall(out, 'trim', F, c - w / 2, c + w / 2, y1 - 0.75, y1, e + 0.12, trim, [
      {
        s: c,
        half: w * 0.36,
        sill: y1 - 0.75,
        spring: y1 - 0.5,
        rise: 0.34,
        n: 4,
        pointed: true,
        depth: 0.1,
        back: ['stone', pane],
        open: true,
      },
    ]);
  }
}
/** A wall with windows; far away the windows are plain dark panels on it. */
function facade(out, slot, F, s0, s1, h0, h1, d, tint, lights, detail) {
  if (detail) return wall(out, slot, F, s0, s1, h0, h1, d, tint, lights);
  panel(out, slot, F, s0, s1, h0, h1, d, tint);
  for (const o of lights)
    panel(out, 'stone', F, o.s - o.half, o.s + o.half, o.sill, o.spring, d + 0.05, pane);
}
/** A buttress in two stages with a weathered slope between them. */
function buttress(out, F, s, half, y0, y1, y2, d, deep, tint = stone) {
  slab(out, 'stone', F, [s - half, s + half], [y0, y1], [d, d + deep], tint, 'btu');
  const a = (q, h, e) => at(F, s + q * half, h, e);
  quad(
    out,
    'trim',
    a(-1, y1, d + deep),
    a(1, y1, d + deep),
    a(1, y1 + deep * 1.1, d + deep * 0.45),
    a(-1, y1 + deep * 1.1, d + deep * 0.45),
    F.n.map((v, i) => v + UP[i]),
    trim,
  );
  for (const q of both)
    tri(
      out,
      'stone',
      a(q, y1, d),
      a(q, y1, d + deep),
      a(q, y1 + deep * 1.1, d + deep * 0.45),
      F.s.map((v) => v * q),
      tint,
    );
  slab(out, 'stone', F, [s - half, s + half], [y1, y2], [d, d + deep * 0.45], tint, 'bu');
}
/** Four-centred arches with a square label and carved spandrels; the opening leads into a gallery. */
const gate = (s, half, spring = 2.65, rise = 0.88) => ({
  s,
  half,
  sill: FLOOR,
  spring,
  rise,
  n: 8,
  pointed: true,
  depth: 0.55,
  back: null,
  open: true,
});
function gateTrim(out, F, d, o, detail) {
  if (!detail) return;
  if (detail > 1) archBand(out, 'trim', F, { ...o, n: 8 }, 0.16, d, d + 0.08, trim);
  const top = o.spring + o.rise + 0.32,
    e = o.half + 0.3;
  slab(
    out,
    'trim',
    F,
    [o.s - e - 0.05, o.s + e + 0.05],
    [top, top + 0.12],
    [d, d + 0.12],
    trim,
    'b',
  );
  if (detail < 2) return;
  for (const g of both) {
    slab(
      out,
      'trim',
      F,
      [o.s + g * e - 0.06, o.s + g * e + 0.06],
      [o.spring - 0.25, top],
      [d, d + 0.1],
      trim,
      'bt',
    );
    const c = at(F, o.s + g * (o.half * 0.78), o.spring + o.rise * 0.98, d + 0.03);
    const p = (a, b) => c.map((v, i) => v + F.s[i] * a + (i === 1 ? b : 0));
    quad(out, 'trim', p(-0.17, 0), p(0, -0.17), p(0.17, 0), p(0, 0.17), F.n, shade);
  }
}
/** A run of arches with cornice and crenellated parapet in front of a gallery `deep` metres wide. */
function arcade(out, F, s0, s1, d, deep, stops, detail, caps) {
  const n = stops.length - 1,
    arches = Array.from({ length: n }, (_, i) => gate((stops[i] + stops[i + 1]) / 2, 1.1));
  wall(
    out,
    'stone',
    F,
    s0,
    s1,
    FOOT,
    SILL4,
    d,
    stone,
    arches.map((o) => ({ ...o, n: detail > 1 ? 8 : detail ? 4 : 2 })),
  );
  for (const o of arches) gateTrim(out, F, d, o, detail);
  if (detail) {
    slab(out, 'trim', F, [s0, s1], [3.92, 4.02], [d, d + 0.1], trim, 'blr');
    slab(out, 'trim', F, [s0, s1], [SILL4, 4.56], [d - 0.1, d + 0.16], trim, 'blr');
  }
  crenel(out, F, s0, s1, detail ? 4.56 : SILL4, 5.4, d, detail);
  caps.forEach((kind, i) => {
    const s = stops[i + 1];
    if (!kind) return;
    if (kind === 'b') {
      if (detail) buttress(out, F, s, 0.27, FOOT, 2.9, 5.7, d, 0.5);
      capped(out, ...spot(F, s, d + 0.12), detail ? 5.7 : 4.4, 6.5, 0.24, detail);
    } else {
      if (detail)
        slab(out, 'trim', F, [s - 0.17, s + 0.17], [4.56, 6.2], [d + 0.01, d + 0.33], trim, 'bu');
      if (detail)
        lathe(
          out,
          'trim',
          spot(F, s, d + 0.17),
          [
            [0.3, 6.2],
            [0.3, 6.35],
            [0.05, 6.62],
          ],
          4,
          trim,
        );
      if (detail > 1)
        slab(out, 'trim', F, [s - 0.16, s + 0.16], [4.2, 4.5], [d + 0.16, d + 0.75], shade, 'b');
    }
  });
  /* the gallery: back wall, floor and ceiling */
  const b = d - deep;
  if (detail === 1)
    for (const o of arches.filter((_, i) => i % 2 === 0))
      panel(out, 'plaster', F, o.s - 0.6, o.s + 0.6, FLOOR, 2.7, b + 0.05, door);
  wall(
    out,
    'plaster',
    F,
    s0,
    s1,
    FLOOR,
    4.2,
    b,
    cream,
    detail > 1
      ? arches
          .filter((_, i) => i % 2 === 0)
          .map((o) => ({
            s: o.s,
            half: 0.6,
            sill: FLOOR,
            spring: 2.7,
            depth: 0.2,
            back: ['plaster', door],
            side: ['plaster', shade],
          }))
      : [],
  );
  const strip = (y, up, slot, tint) =>
    quad(
      out,
      slot,
      at(F, s0, y, b),
      at(F, s1, y, b),
      at(F, s1, y, d - 0.3),
      at(F, s0, y, d - 0.3),
      up ? UP : DOWN,
      tint,
    );
  quad(
    out,
    'deck',
    at(F, s0, FLOOR, b),
    at(F, s1, FLOOR, b),
    at(F, s1, FLOOR, d),
    at(F, s0, FLOOR, d),
    UP,
    deckTint,
  );
  strip(4.2, false, 'plaster', cream);
  strip(4.6, true, 'deck', deckTint);
}
/** A wall under a gable with a pointed window; `top(s)` gives the upper edge. */
function gableWall(out, F, d, half, foot, top, o, n = 8) {
  const line = arch(o.half, o.spring, o.rise, n, true),
    P = (s, h, e = d) => at(F, s, h, e),
    e = d - 0.35;
  for (const g of both) {
    quad(
      out,
      'stone',
      P(g * half, foot),
      P(g * o.half, foot),
      P(g * o.half, top(o.half)),
      P(g * half, top(half)),
      F.n,
      stone,
    );
    quad(
      out,
      'trim',
      P(g * o.half, o.sill),
      P(g * o.half, o.sill, e),
      P(g * o.half, o.spring, e),
      P(g * o.half, o.spring),
      F.s.map((v) => -g * v),
      trim,
    );
  }
  panel(out, 'stone', F, -o.half, o.half, foot, o.sill, d, stone);
  quad(
    out,
    'trim',
    P(-o.half, o.sill),
    P(o.half, o.sill),
    P(o.half, o.sill, e),
    P(-o.half, o.sill, e),
    UP,
    trim,
  );
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad(
      out,
      'stone',
      P(...a),
      P(...b),
      P(b[0], top(Math.abs(b[0]))),
      P(a[0], top(Math.abs(a[0]))),
      F.n,
      stone,
    );
    quad(
      out,
      'trim',
      P(...a),
      P(...b),
      P(...b, e),
      P(...a, e),
      look(F, { s: 0, half: o.half }, a, b),
      trim,
    );
    quad(out, 'stone', P(a[0], o.sill, e), P(b[0], o.sill, e), P(...b, e), P(...a, e), F.n, pane);
  }
}
/** White intersecting tracery in a pointed window. */
function tracery(out, F, d, o, detail) {
  if (!detail) return;
  const e = d - 0.35,
    bars = detail > 1 ? 4 : 3,
    w = (2 * o.half) / (bars + 1),
    top = (s) => {
      const a = Math.min(1, Math.abs(s) / o.half);
      return o.spring + o.rise * (0.72 * Math.sqrt(1 - a * a) + 0.28 * (1 - a));
    };
  for (let i = 1; i <= bars; i++) {
    const s = -o.half + i * w;
    slab(out, 'plaster', F, [s - 0.05, s + 0.05], [o.sill, o.spring], [e, e + 0.12], white, 'btu');
    for (const g of both) {
      const n = 7;
      let last = [s, o.spring];
      for (let k = 1; k <= n; k++) {
        const q = -o.half + (k / n) * o.half,
          p = [s + g * (q + o.half), top(q)];
        if (Math.abs(p[0]) >= o.half || p[1] > top(p[0])) break;
        const v = [p[0] - last[0], p[1] - last[1]],
          l = Math.hypot(...v),
          m = [(-v[1] / l) * 0.045, (v[0] / l) * 0.045];
        quad(
          out,
          'plaster',
          at(F, last[0] - m[0], last[1] - m[1], e + 0.09),
          at(F, last[0] + m[0], last[1] + m[1], e + 0.09),
          at(F, p[0] + m[0], p[1] + m[1], e + 0.09),
          at(F, p[0] - m[0], p[1] - m[1], e + 0.09),
          F.n,
          white,
        );
        last = p;
      }
    }
  }
}
/** The sloping gable parapet: a pierced band between two copings, both ways. */
function rake(out, F, d, half, foot, apex, high, detail, deep = 0.35) {
  for (const g of both) {
    const P = (t, h, e) => at(F, g * half * (1 - t), foot + (apex - foot) * t + h, e),
      N = neg(F.n);
    quad(out, 'trim', P(0, 0, d), P(1, 0, d), P(1, high, d), P(0, high, d), F.n, trim);
    quad(
      out,
      'trim',
      P(0, -0.9, d - deep),
      P(1, foot - apex - 0.9, d - deep),
      P(1, high, d - deep),
      P(0, high, d - deep),
      N,
      trim,
    );
    quad(
      out,
      'trim',
      P(0, high, d + 0.1),
      P(1, high, d + 0.1),
      P(1, high, d - deep),
      P(0, high, d - deep),
      UP,
      trim,
    );
    if (!detail) continue;
    for (const h of [-0.12, high - 0.18]) {
      quad(
        out,
        'trim',
        P(0, h, d + 0.14),
        P(1, h, d + 0.14),
        P(1, h + 0.2, d + 0.14),
        P(0, h + 0.2, d + 0.14),
        F.n,
        trim,
      );
      quad(out, 'trim', P(0, h, d), P(1, h, d), P(1, h, d + 0.14), P(0, h, d + 0.14), DOWN, shade);
      quad(
        out,
        'trim',
        P(0, h + 0.2, d),
        P(1, h + 0.2, d),
        P(1, h + 0.2, d + 0.14),
        P(0, h + 0.2, d + 0.14),
        UP,
        trim,
      );
    }
    const n = detail > 1 ? 9 : 5;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        m = high * 0.5 + 0.02,
        r = high * 0.24,
        k = r / half;
      quad(
        out,
        'trim',
        P(t - k, m, d + 0.03),
        P(t, m - r, d + 0.03),
        P(t + k, m, d + 0.03),
        P(t, m + r, d + 0.03),
        F.n,
        shade,
      );
    }
  }
}
/** Slender octagonal turret of the nave ends: panelled shaft, lattice stage, ribbed ogee dome, finial and cross. */
function slender(out, x, z, detail) {
  const n = detail ? 8 : 4,
    r = detail ? 0.82 : 0.95;
  lathe(
    out,
    'stone',
    [x, z],
    [
      [r, SILL4],
      [r, 9.45],
    ],
    n,
    stone,
  );
  if (detail)
    lathe(
      out,
      'trim',
      [x, z],
      [
        [r, 9.45],
        [r + 0.14, 9.5],
        [r + 0.14, 9.62],
        [r - 0.08, 9.72],
      ],
      n,
      trim,
    );
  lathe(
    out,
    'stone',
    [x, z],
    [
      [r - 0.08, detail ? 9.72 : 9.45],
      [r - 0.08, 12.35],
    ],
    n,
    detail ? shadow : shade,
  );
  if (detail)
    for (let i = 0; i < 8; i++) {
      const F = frame(x, z, i * 45),
        a = (r - 0.08) * Math.cos(Math.PI / 8);
      slab(
        out,
        'trim',
        F,
        [-0.36, -0.2],
        [9.72, 12.35],
        [a, a + 0.1],
        trim,
        detail > 1 ? 'btu' : 'btulr',
      );
      slab(
        out,
        'trim',
        F,
        [0.2, 0.36],
        [9.72, 12.35],
        [a, a + 0.1],
        trim,
        detail > 1 ? 'btu' : 'btulr',
      );
      if (detail > 1)
        for (let k = 0; k < 6; k++) {
          const y = 9.8 + k * 0.42;
          for (const g of both)
            quad(
              out,
              'trim',
              at(F, g * -0.2, y, a + 0.05),
              at(F, g * -0.2, y + 0.08, a + 0.05),
              at(F, g * 0.2, y + 0.42, a + 0.05),
              at(F, g * 0.2, y + 0.34, a + 0.05),
              F.n,
              trim,
            );
        }
    }
  lathe(
    out,
    'trim',
    [x, z],
    [
      [r - 0.08, 12.35],
      [r + 0.16, 12.5],
      [r + 0.16, 12.68],
      [r + 0.02, 12.7],
    ],
    n,
    trim,
  );
  lathe(
    out,
    'dome',
    [x, z],
    [
      [r + 0.02, 12.7],
      [r + 0.04, 13],
      [r * 0.86, 13.4],
      [r * 0.5, 13.8],
      [0.18, 14.15],
    ],
    n,
    domeTint,
  );
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const F = frame(x, z, i * 45 + 22.5),
        L = [
          [r + 0.02, 12.7],
          [r + 0.04, 13],
          [r * 0.86, 13.4],
          [r * 0.5, 13.8],
          [0.18, 14.15],
        ];
      for (let k = 0; k + 1 < L.length; k++)
        for (const g of both)
          quad(
            out,
            'dome',
            at(F, g * 0.07, L[k][1], L[k][0] - 0.02),
            at(F, 0, L[k][1] + 0.05, L[k][0] + 0.1),
            at(F, 0, L[k + 1][1] + 0.05, L[k + 1][0] + 0.1),
            at(F, g * 0.07, L[k + 1][1], L[k + 1][0] - 0.02),
            F.n.map((v, i) => v + F.s[i] * g),
            rib,
          );
    }
  lathe(
    out,
    'trim',
    [x, z],
    detail > 1
      ? [
          [0.18, 14.15],
          [0.11, 14.45],
          [0.22, 14.55],
          [0.1, 14.7],
          [0.17, 14.95],
          [0.14, 15.15],
          [0.02, 15.45],
        ]
      : [
          [0.2, 14.15],
          [0, 15.45],
        ],
    detail > 1 ? 6 : 4,
    trim,
  );
  if (detail > 1) {
    const F = frame(x, z, 0);
    slab(out, 'trim', F, [-0.025, 0.025], [15.4, 16.05], [-0.025, 0.025], iron, 'u');
    slab(out, 'trim', F, [-0.18, 0.18], [15.75, 15.8], [-0.02, 0.02], iron, '');
  }
}
/** One nave end: porch of three arches with a pierced balcony, the gable with its great window, two slender turrets. */
function front(out, F, detail) {
  const o = { half: 1.9, spring: 7.75, rise: 2.42, sill: 5.3 };
  const arches = [gate(0, 1.05, 2.85, 0.8), gate(-3.6, 0.98), gate(3.6, 0.98)];
  wall(
    out,
    'stone',
    F,
    -5.7,
    5.7,
    FOOT,
    4.55,
    PORCH,
    stone,
    arches.map((a) => ({ ...a, n: detail > 1 ? 8 : detail ? 4 : 2 })),
  );
  for (const a of arches) gateTrim(out, F, PORCH, a, detail);
  for (const g of both) {
    quad(
      out,
      'stone',
      at(F, g * 5.7, FOOT, PORCH),
      at(F, g * 5.7, 4.55, PORCH),
      at(F, g * 5.7, 4.55, ARCADE),
      at(F, g * 5.7, FOOT, ARCADE),
      F.s.map((v) => v * g),
      stone,
    );
    const side = F.s.map((v) => -v * g);
    quad(
      out,
      'plaster',
      at(F, g * 5.4, FLOOR, PORCH),
      at(F, g * 5.4, 4.2, PORCH),
      at(F, g * 5.4, 4.2, NAVE),
      at(F, g * 5.4, FLOOR, NAVE),
      side,
      cream,
    );
  }
  panel(out, 'plaster', F, -5.4, -0.9, FLOOR, 4.2, NAVE, cream);
  panel(out, 'plaster', F, 0.9, 5.4, FLOOR, 4.2, NAVE, cream);
  panel(out, 'plaster', F, -0.9, 0.9, 3.2, 4.2, NAVE, cream);
  panel(out, 'plaster', F, -0.9, 0.9, FLOOR, 3.2, NAVE - 0.03, door);
  quad(
    out,
    'deck',
    at(F, -5.4, FLOOR, NAVE),
    at(F, 5.4, FLOOR, NAVE),
    at(F, 5.4, FLOOR, PORCH),
    at(F, -5.4, FLOOR, PORCH),
    UP,
    deckTint,
  );
  quad(
    out,
    'plaster',
    at(F, -5.4, 4.2, NAVE),
    at(F, 5.4, 4.2, NAVE),
    at(F, 5.4, 4.2, PORCH),
    at(F, -5.4, 4.2, PORCH),
    DOWN,
    cream,
  );
  quad(
    out,
    'deck',
    at(F, -5.7, 4.62, NAVE),
    at(F, 5.7, 4.62, NAVE),
    at(F, 5.7, 4.62, PORCH - 0.2),
    at(F, -5.7, 4.62, PORCH - 0.2),
    UP,
    deckTint,
  );
  if (detail) slab(out, 'trim', F, [-5.7, 5.7], [4.02, 4.12], [PORCH, PORCH + 0.1], trim, 'b');
  slab(out, 'trim', F, [-5.7, 5.7], [4.55, 4.72], [PORCH - 0.24, PORCH + 0.14], trim, 'b');
  /* the balcony: pierced panels under merlons */
  if (detail > 1) {
    const n = 22,
      w = 11.4 / n;
    for (const [e, f] of [
      [0, F],
      [0.24, { ...F, n: neg(F.n), s: F.s }],
    ]) {
      const G = { ...F, n: f.n };
      for (let i = 0; i < n; i++) {
        const s = -5.7 + (i + 0.5) * w,
          up = i % 4 < 3 ? 6.25 : 5.85,
          line = arch(w * 0.27, 5.45, 0.24, 2, true).map(([q, h]) => [q + s, h]);
        const p = (q, h) => at(F, q, h, PORCH - e);
        quad(
          out,
          'trim',
          p(s - w / 2, 4.72),
          p(s - w * 0.27, 4.72),
          p(s - w * 0.27, 5.45),
          p(s - w / 2, 5.45),
          G.n,
          trim,
        );
        quad(
          out,
          'trim',
          p(s + w / 2, 4.72),
          p(s + w * 0.27, 4.72),
          p(s + w * 0.27, 5.45),
          p(s + w / 2, 5.45),
          G.n,
          trim,
        );
        quad(
          out,
          'trim',
          p(s - w / 2, 5.45),
          p(line[0][0], 5.45),
          p(line[1][0], line[1][1]),
          p(s - w / 2, up),
          G.n,
          trim,
        );
        quad(
          out,
          'trim',
          p(s + w / 2, 5.45),
          p(line[2][0], 5.45),
          p(line[1][0], line[1][1]),
          p(s + w / 2, up),
          G.n,
          trim,
        );
        tri(out, 'trim', p(line[1][0], line[1][1]), p(s - w / 2, up), p(s + w / 2, up), G.n, trim);
        if (!e)
          quad(
            out,
            'trim',
            at(F, s - w / 2, up, PORCH),
            at(F, s + w / 2, up, PORCH),
            at(F, s + w / 2, up, PORCH - 0.24),
            at(F, s - w / 2, up, PORCH - 0.24),
            UP,
            trim,
          );
      }
    }
  } else pierced(out, F, -5.7, 5.7, 4.72, 6.15, PORCH, detail, { hole: shade });
  for (const s of [-1.9, 1.9]) {
    if (detail) buttress(out, F, s, 0.26, FOOT, 3.3, 6.1, PORCH, 0.6);
    capped(out, ...spot(F, s, PORCH + 0.15), 6.05, 6.75, 0.25, detail);
  }
  for (const g of both) {
    if (detail) buttress(out, F, g * 5.4, 0.36, FOOT, 3.3, 6.5, PORCH, 0.7);
    pinnacle(out, ...spot(F, g * 5.4, PORCH + 0.05), detail ? 6.5 : 4.55, 8.75, 0.3, detail);
  }
  /* the gable */
  const top = (s) => 9.9 + 2.55 * (1 - Math.min(1, s / 3.7));
  gableWall(out, F, NAVE, 3.7, SILL4, top, o, detail > 1 ? 12 : detail ? 6 : 4);
  if (detail)
    archBand(
      out,
      'trim',
      F,
      { s: 0, ...o, sill: 7.5, n: detail > 1 ? 12 : 6, pointed: true },
      0.55,
      NAVE,
      NAVE + 0.16,
      trim,
    );
  tracery(out, F, NAVE, o, detail);
  rake(out, F, NAVE, 3.7, 9.9, 12.45, 1.12, detail);
  for (const g of both) {
    const [a, b] = span([g * 3.7, g * 5.2]);
    panel(out, 'stone', F, a, b, SILL4, 9.35, NAVE, stone);
    pierced(out, F, a, b, 9.35, 10.25, NAVE, detail);
    slender(out, ...spot(F, g * 5.4, NAVE), detail);
    if (!detail) continue;
    slab(
      out,
      'trim',
      F,
      [g * 3.82 - 0.24, g * 3.82 + 0.24],
      [9.3, 11.05],
      [NAVE - 0.4, NAVE + 0.16],
      trim,
      'u',
    );
    if (detail > 1) {
      slab(
        out,
        'trim',
        F,
        [g * 3.82 - 0.15, g * 3.82 + 0.15],
        [11.05, 11.5],
        [NAVE - 0.35, NAVE + 0.1],
        shade,
        'u',
      );
      slab(
        out,
        'trim',
        F,
        [g * 3.82 - 0.13, g * 3.82 + 0.13],
        [11.5, 11.8],
        [NAVE - 0.15, NAVE + 0.16],
        shade,
        'u',
      );
    }
  }
  if (detail) {
    slab(out, 'trim', F, [-0.17, 0.17], [12.3, 13.9], [NAVE - 0.2, NAVE + 0.2], trim, 'u');
    lathe(
      out,
      'trim',
      spot(F, 0, NAVE),
      [
        [0.26, 13.9],
        [0.12, 14.1],
        [0.16, 14.3],
        [0.02, 14.65],
      ],
      4,
      trim,
    );
  }
  /* the arcades between porch and pavilions */
  for (const g of both) {
    const [a, b] = span([g * 5.7, g * 15.6]);
    arcade(
      out,
      F,
      a,
      b,
      ARCADE,
      ARCADE - AISLE,
      g > 0 ? [5.65, 8.85, 12.05, 15.25] : [-15.25, -12.05, -8.85, -5.65],
      detail,
      ['m', 'm'],
    );
    quad(
      out,
      'plaster',
      at(F, g * 5.7, FLOOR, AISLE),
      at(F, g * 5.7, 4.2, AISLE),
      at(F, g * 5.7, 4.2, ARCADE),
      at(F, g * 5.7, FLOOR, ARCADE),
      F.s.map((v) => v * g),
      cream,
    );
    panel(out, 'stone', F, a, b, SILL4, 6.1, AISLE, stone);
    pierced(out, F, a, b, 6.1, 6.7, AISLE, detail, { tint: red, hole: rib });
  }
}
/** One side: arcades and the end of the cross arm with its porch. `turreted` is the west end. */
function flank(out, F, turreted, detail) {
  for (const g of both) {
    const [a, b] = span([g * ARM, g * 25.4]),
      stops = [6, 9.3, 12.6, 15.9, 19.2, 22.5, 25.6].map((v) => v * g);
    arcade(out, F, a, b, SIDE, SIDE - SIDE_WALL, g > 0 ? stops : [...stops].reverse(), detail, [
      'm',
      'b',
      'm',
      'b',
      'm',
    ]);
    panel(out, 'stone', F, a, b, SILL4, 6.1, SIDE_WALL, stone);
    pierced(out, F, a, b, 6.1, 6.7, SIDE_WALL, detail, { tint: red, hole: rib });
  }
  /* end wall of the arm */
  const o = { half: 1.55, spring: 7.9, rise: 1.75, sill: 5.6 },
    high = turreted ? 3.2 : 2.4,
    foot = turreted ? 10.1 : 10.3,
    top = (s) => foot + high * (1 - Math.min(1, s / 3.9));
  gableWall(out, F, END, 3.9, FOOT, top, o, detail > 1 ? 12 : detail ? 6 : 4);
  if (detail)
    archBand(
      out,
      'trim',
      F,
      { s: 0, ...o, sill: 7.6, n: detail > 1 ? 12 : 6, pointed: true },
      0.35,
      END,
      END + 0.12,
      trim,
    );
  tracery(out, F, END, o, detail);
  rake(out, F, END, 3.9, foot, foot + high, 0.95, detail);
  for (const g of both) {
    const [a, b] = span([g * 3.9, g * ARM]);
    panel(out, 'stone', F, a, b, FOOT, 10.15, END, stone);
    slab(out, 'trim', F, [a, b], [10.15, 11.05], [END - 0.3, END], trim, 'lru');
    if (turreted) battled(out, ...spot(F, g * 5.3, END - 0.1), 1.02, FOOT, 13.4, detail);
    else {
      if (detail)
        slab(
          out,
          'stone',
          F,
          [g * ARM - 0.32, g * ARM + 0.32],
          [FOOT, 11.1],
          [END - 0.5, END + 0.35],
          stone,
          'u',
        );
      pinnacle(out, ...spot(F, g * ARM, END - 0.05), 11.05, 12.9, 0.3, detail);
      if (detail)
        slab(
          out,
          'trim',
          F,
          [g * 3.9 - 0.2, g * 3.9 + 0.2],
          [10, 11.5],
          [END - 0.4, END + 0.15],
          trim,
          'u',
        );
    }
  }
  const peak = foot + high + 0.85;
  if (turreted) {
    lathe(
      out,
      'trim',
      spot(F, 0, END - 0.15),
      [
        [0.42, peak - 0.7],
        [0.42, peak + 0.3],
        [0.55, peak + 0.4],
        [0.5, peak + 0.6],
        [0.1, peak + 1.3],
        [0.02, peak + 1.6],
      ],
      detail ? 8 : 4,
      trim,
    );
  } else {
    lathe(
      out,
      'trim',
      spot(F, 0, END - 0.12),
      [
        [0.24, peak - 0.6],
        [0.1, peak + 0.5],
        [0.07, peak + 1.2],
      ],
      4,
      trim,
    );
    slab(
      out,
      'trim',
      F,
      [-0.36, 0.36],
      [peak + 0.75, peak + 0.9],
      [END - 0.2, END - 0.04],
      trim,
      '',
    );
  }
  /* the porch in front of the arm */
  const deep = 27,
    w = 3.6,
    G = {
      sill: FLOOR,
      spring: 2.9,
      rise: 1,
      n: detail > 1 ? 8 : detail ? 4 : 2,
      pointed: true,
      depth: 0.7,
      back: ['stone', shadow],
      side: ['stone', stoneLow],
    };
  const faces = [[F, -w, w, deep, { ...G, s: 0, half: 1.3 }]];
  for (const g of both) {
    const [x, z] = spot(F, g * w, 0),
      deg = (Math.atan2(F.n[0], F.n[2]) * 180) / Math.PI + g * 90,
      H = frame(x, z, deg),
      m = g * -(END + deep) * 0.5;
    faces.push([
      H,
      Math.min(g * -END, g * -deep),
      Math.max(g * -END, g * -deep),
      0,
      { ...G, s: m, half: 1.1 },
    ]);
  }
  for (const [H, a, b, d, q] of faces) {
    wall(out, 'stone', H, a, b, FOOT, 5.8, d, stone, [q]);
    gateTrim(out, H, d, q, detail);
    slab(out, 'trim', H, [a, b], [5.8, 5.98], [d - 0.3, d + 0.14], trim, 'bu');
    crenel(out, H, a, b, 5.98, 7.3, d, detail, { pitch: 0.85, gap: 0.3, drop: 0.5 });
  }
  quad(
    out,
    'deck',
    at(F, -w, 6.2, END),
    at(F, w, 6.2, END),
    at(F, w, 6.2, deep - 0.2),
    at(F, -w, 6.2, deep - 0.2),
    UP,
    deckTint,
  );
  for (const g of both)
    for (const d of [END + 0.3, deep])
      battled(
        out,
        ...spot(F, g * w, d),
        0.72,
        FOOT,
        8.8,
        detail && d === deep ? detail : Math.min(detail, 1),
      );
}
/** An octagonal turret with a corbelled, battlemented crown. */
function battled(out, x, z, r, y0, y1, detail) {
  const n = detail ? 8 : 4,
    k = detail ? 1 : 1.12;
  lathe(
    out,
    'stone',
    [x, z],
    [
      [r * k, y0],
      [r * k, y1 - 1.35],
    ],
    n,
    stone,
  );
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const F = frame(x, z, i * 45),
        a = r * Math.cos(Math.PI / 8);
      slab(out, 'trim', F, [r * 0.3, r * 0.44], [y1 - 4.2, y1 - 1.35], [a, a + 0.07], trim, 'btu');
      slab(
        out,
        'trim',
        F,
        [-r * 0.44, -r * 0.3],
        [y1 - 4.2, y1 - 1.35],
        [a, a + 0.07],
        trim,
        'btu',
      );
    }
  const q = r * 1.22;
  lathe(
    out,
    'trim',
    [x, z],
    [
      [r * k, y1 - 1.35],
      [q * k, y1 - 1.1],
      [q * k, y1 - (detail > 1 ? 0.5 : 0.1)],
    ],
    n,
    trim,
  );
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const F = frame(x, z, i * 45),
        a = q * Math.cos(Math.PI / 8);
      slab(out, 'trim', F, [-q * 0.3, q * 0.3], [y1 - 0.5, y1], [a - 0.2, a], trim, 'u');
    }
  lathe(
    out,
    'deck',
    [x, z],
    [
      [q * k, y1 - (detail > 1 ? 0.5 : 0.1)],
      [0.02, y1 - (detail > 1 ? 0.5 : 0.1)],
    ],
    n,
    deckTint,
  );
}
const span = (p) => (p[0] < p[1] ? p : [p[1], p[0]]);

/** Long walls of nave and cross arm above the aisles. */
function upper(out, detail) {
  for (const deg of [0, 180]) {
    const F = frame(0, 0, deg);
    for (const g of both) {
      const [a, b] = span([g * 5.4, g * END]),
        spots = [7.5, 11, 14.55, 18.1].map((v) => v * g);
      facade(
        out,
        'stone',
        F,
        a,
        b,
        6.1,
        10.15,
        ARM,
        stone,
        spots.map((s) => light(s, 0.78, 7.2, 9.35)),
        detail,
      );
      for (const s of spots) dress(out, F, ARM, s, 0.78, 7.2, 9.35, detail);
      pierced(out, F, a, b, 10.15, 11.05, ARM, detail);
      for (const s of [9.25, 12.78, 16.3, 19.85]) {
        if (detail)
          slab(
            out,
            'stone',
            F,
            [g * s - 0.2, g * s + 0.2],
            [6.1, 11.1],
            [ARM, ARM + 0.3],
            stone,
            'bu',
          );
        pinnacle(out, ...spot(F, g * s, ARM + 0.08), 11.05, 12.65, 0.2, detail);
      }
      panel(out, 'stone', F, ...span([g * SIDE_WALL, g * END]), SILL4, 6.1, ARM, stone);
      panel(out, 'plaster', F, ...span([g * SIDE_WALL, g * SIDE]), FLOOR, 4.2, ARM, cream);
      panel(out, 'stone', F, ...span([g * SIDE, g * END]), FOOT, SILL4, ARM, stone);
    }
  }
  for (const deg of [90, 270]) {
    const F = frame(0, 0, deg);
    for (const g of both) {
      const [a, b] = span([g * ARM, g * NAVE]),
        spots = [10, 15, 20].map((v) => v * g);
      facade(
        out,
        'plaster',
        F,
        a,
        b,
        6.1,
        9.4,
        5,
        pale,
        spots.map((s) => ({ ...light(s, 0.6, 7, 8.5), side: ['plaster', shade] })),
        detail,
      );
      if (detail) {
        slab(out, 'plaster', F, [a, b], [8.75, 8.87], [5, 5.12], pale, 'blr');
        slab(out, 'plaster', F, [a, b], [9.4, 9.52], [4.7, 5.14], pale, 'lru');
        if (detail > 1)
          for (const s of [8, 12.5, 17.5, 22.5])
            capped(out, ...spot(F, g * s, 5.05), 8.87, 10.15, 0.2, detail);
      }
    }
  }
}
/** The crossing tower: three tall windows a side, four panelled corner turrets with small domes. */
function tower(out, detail) {
  const BASE = 6.1,
    STAGE = 12.6,
    BAND = 18.05,
    n = detail > 1 ? 10 : detail ? 6 : 2;
  for (const deg of [0, 90, 180, 270]) {
    const F = frame(0, 0, deg),
      d = 5.6;
    panel(out, 'stone', F, -4.05, 4.05, BASE, STAGE, d, stone);
    if (detail)
      slab(out, 'trim', F, [-4.05, 4.05], [STAGE, STAGE + 0.16], [d, d + 0.14], trim, 'blr');
    const wins = [
      [0, 0.82],
      [-2.72, 0.68],
      [2.72, 0.68],
    ].map(([s, half]) => ({
      s,
      half,
      sill: 13.1,
      spring: 16.1,
      rise: 1.2,
      n,
      pointed: true,
      depth: 0.4,
      back: ['stone', pane],
      side: ['trim', shade],
    }));
    if (detail) wall(out, 'stone', F, -4.05, 4.05, STAGE, BAND, d, stone, wins);
    else {
      panel(out, 'stone', F, -4.05, 4.05, STAGE, BAND, d, stone);
      for (const o of wins) {
        const p = (s, h) => at(F, o.s + s * o.half, h, d + 0.05);
        quad(out, 'stone', p(-1, 13.1), p(1, 13.1), p(1, 16.2), p(-1, 16.2), F.n, pane);
        tri(out, 'stone', p(-1, 16.2), p(1, 16.2), p(0, 17.3), F.n, pane);
      }
    }
    for (const o of wins) {
      if (!detail) continue;
      archBand(out, 'trim', F, { ...o, sill: 13.1 }, 0.16, d, d + 0.1, trim);
      slab(
        out,
        'trim',
        F,
        [o.s - 0.06, o.s + 0.06],
        [13.1, 16.6],
        [d - 0.4, d - 0.22],
        trim,
        'btu',
      );
      if (detail > 1) {
        for (const h of [14.6, 16])
          slab(
            out,
            'trim',
            F,
            [o.s - o.half, o.s + o.half],
            [h, h + 0.1],
            [d - 0.4, d - 0.26],
            trim,
            'blr',
          );
        for (const g of both)
          slab(
            out,
            'trim',
            F,
            [o.s + g * o.half * 0.5 - 0.03, o.s + g * o.half * 0.5 + 0.03],
            [13.1, 16],
            [d - 0.4, d - 0.28],
            trim,
            'btu',
          );
      }
    }
    if (detail) {
      const c = detail > 1 ? 14 : 8,
        ring = Array.from({ length: c }, (_, i) =>
          at(
            F,
            0.52 * Math.cos((2 * Math.PI * i) / c),
            15.45 + 0.52 * Math.sin((2 * Math.PI * i) / c),
            d - 0.14,
          ),
        );
      for (let i = 1; i + 1 < c; i++)
        tri(out, 'plaster', ring[0], ring[i], ring[i + 1], F.n, white);
    }
    slab(out, 'trim', F, [-4.05, 4.05], [BAND, BAND + 0.25], [d - 0.3, d + 0.2], trim, 'blr');
    pierced(out, F, -4.05, 4.05, BAND + 0.25, 18.95, d, detail);
    crenel(out, F, -4.05, 4.05, 18.95, 19.85, d, detail, { pitch: 0.9, gap: 0.16, drop: 0.55 });
    for (const s of [-1.42, 1.42]) {
      if (detail)
        slab(
          out,
          'stone',
          F,
          [s - 0.17, s + 0.17],
          [STAGE + 0.16, 19.9],
          [d, d + 0.26],
          trim,
          'bu',
        );
      pinnacle(out, ...spot(F, s, d + 0.05), 19.85, 21.45, 0.19, detail);
    }
  }
  flat(
    out,
    'deck',
    [
      [-5.4, -5.4],
      [5.4, -5.4],
      [5.4, 5.4],
      [-5.4, 5.4],
    ],
    18.95,
    deckTint,
  );
  for (const x of [-5.25, 5.25])
    for (const z of [-5.25, 5.25]) {
      const r = 1.2;
      for (const deg of [0, 90, 180, 270]) {
        const F = frame(x, z, deg);
        panel(out, 'stone', F, -r, r, BASE, STAGE, r, stone);
        if (detail > 1) {
          slab(out, 'trim', F, [-r - 0.1, r + 0.1], [STAGE, STAGE + 0.2], [r, r + 0.12], trim, 'b');
          wall(
            out,
            'stone',
            F,
            -r,
            r,
            STAGE,
            BAND,
            r,
            stone,
            [-0.74, 0, 0.74].map((s) => ({
              s,
              half: 0.25,
              sill: 13.9,
              spring: 17.2,
              rise: 0.3,
              n: 2,
              pointed: true,
              depth: 0.16,
              back: ['stone', stoneLow],
              side: ['stone', shade],
            })),
          );
          pierced(out, F, -r, r, 13, 13.6, r + 0.02, 1);
        } else if (detail) {
          panel(out, 'stone', F, -r, r, STAGE, BAND, r, stone);
          for (const s of [-0.74, 0, 0.74])
            panel(out, 'stone', F, s - 0.22, s + 0.22, 13.7, 17.4, r + 0.03, shade);
        } else panel(out, 'stone', F, -r, r, STAGE, BAND, r, stoneLow);
        slab(
          out,
          'trim',
          F,
          [-r - 0.14, r + 0.14],
          [BAND, BAND + 0.25],
          [r - 0.1, r + 0.14],
          trim,
          'b',
        );
        if (detail) {
          pierced(out, F, -r, r, BAND + 0.25, 18.95, r, detail);
          const slits = (y0, y1, m) =>
            Array.from({ length: m }, (_, i) => ({
              s: -r + ((i + 0.5) * 2 * r) / m,
              half: (0.6 * r) / m,
              sill: y0 + 0.1,
              spring: y1 - 0.14,
              depth: 0.15,
              back: ['stone', pane],
              side: ['trim', shade],
            }));
          wall(
            out,
            'trim',
            F,
            -r,
            r,
            18.95,
            19.7,
            r,
            trim,
            detail > 1 ? slits(18.95, 19.7, 6) : [],
          );
          wall(
            out,
            'trim',
            F,
            -r,
            r,
            19.7,
            20.95,
            r,
            trim,
            detail > 1 ? slits(19.75, 20.9, 5) : [],
          );
          if (detail < 2)
            for (const s of [-0.75, -0.25, 0.25, 0.75])
              panel(out, 'stone', F, s - 0.14, s + 0.14, 19.85, 20.76, r + 0.03, pane);
        } else panel(out, 'trim', F, -r, r, BAND + 0.25, 20.95, r, stone);
        slab(out, 'trim', F, [-r - 0.1, r + 0.1], [20.95, 21.08], [r - 0.2, r + 0.1], trim, 'bu');
      }
      lathe(
        out,
        'dome',
        [x, z],
        [
          [r * 1.42, 21.08],
          [r * 1.34, 21.5],
          [r * 1.02, 22],
          [r * 0.6, 22.35],
          [0.26, 22.7],
        ],
        4,
        domeTint,
      );
      lathe(
        out,
        'trim',
        [x, z],
        detail > 1
          ? [
              [0.26, 22.7],
              [0.16, 23.05],
              [0.3, 23.2],
              [0.14, 23.4],
              [0.22, 23.75],
              [0.12, 24],
              [0.17, 24.2],
              [0.02, 24.5],
            ]
          : [
              [0.26, 22.7],
              [0, 24.5],
            ],
        detail > 1 ? 6 : 4,
        trim,
      );
      if (detail > 1) {
        const F = frame(x, z, 45);
        slab(out, 'trim', F, [-0.025, 0.025], [24.4, 25.4], [-0.025, 0.025], iron, 'u');
        slab(out, 'trim', F, [-0.24, 0.24], [24.9, 24.95], [-0.02, 0.02], iron, '');
      }
      if (detail)
        for (const a of both)
          for (const b of both)
            pinnacle(out, x + a * r, z + b * r, 20.95, 22.4, 0.12, Math.min(detail, 2) - 1);
    }
}
/** A two-storey corner pavilion: traceried windows, buttressed corners with tall pinnacles, crenellated top. */
function pavilion(out, x, z, detail) {
  const r = PAV.half,
    up = [5.85, 8.95],
    low = [1, 3.7];
  for (const deg of [0, 90, 180, 270]) {
    const F = frame(x, z, deg),
      inner = F.n[0] * x + F.n[2] * z < 0,
      S = [-1.85, 1.85],
      base = inner ? SILL4 : FOOT;
    if (inner) {
      /* below the arcade roof only the part outside the galleries shows */
      const g = Math.sign(F.s[0] * x + F.s[2] * z),
        cut = Math.abs(F.n[2]) > 0.5 ? SIDE - PAV.x : ARCADE - PAV.z,
        [a, b] = span([g * cut, g * r]);
      panel(out, 'stone', F, a, b, FOOT, SILL4, r, stone);
      panel(out, 'plaster', F, ...span([g * cut, -g * r]), FLOOR, 4.2, r, cream);
      facade(
        out,
        'stone',
        F,
        -r,
        r,
        base,
        10,
        r,
        stone,
        S.map((s) => light(s, 0.76, up[0] + 0.9, up[1])),
        detail,
      );
      for (const s of S) dress(out, F, r, s, 0.76, up[0] + 0.9, up[1], detail);
    } else {
      facade(
        out,
        'stone',
        F,
        -r,
        r,
        base,
        4.6,
        r,
        stone,
        S.map((s) => light(s, 0.76, ...low)),
        detail,
      );
      facade(
        out,
        'stone',
        F,
        -r,
        r,
        4.6,
        10,
        r,
        stone,
        S.map((s) => light(s, 0.76, ...up)),
        detail,
      );
      for (const s of S) {
        dress(out, F, r, s, 0.76, ...low, detail, { lights: detail > 1 ? 3 : 2, blind: true });
        dress(out, F, r, s, 0.76, ...up, detail, { lights: detail > 1 ? 3 : 2, blind: s > 0 });
      }
      if (detail) {
        slab(out, 'trim', F, [-r, r], [4.55, 4.7], [r, r + 0.12], trim, 'blr');
        slab(out, 'trim', F, [-r, r], [5.45, 5.6], [r, r + 0.12], trim, 'blr');
        slab(out, 'trim', F, [-r, r], [FOOT, 0.45], [r, r + 0.14], stoneLow, 'bu');
        if (detail > 1)
          for (const g of both)
            for (let i = 0; i < 7; i++)
              panel(
                out,
                'stone',
                F,
                g * 0.45 + g * i * 0.42 - 0.13 + g * 0.2,
                g * 0.45 + g * i * 0.42 + 0.13 + g * 0.2,
                4.8,
                5.35,
                r + 0.03,
                shade,
              );
      }
    }
    slab(out, 'trim', F, [-r, r], [10, 10.18], [r - 0.2, r + 0.18], trim, 'blr');
    pierced(out, F, -r, r, 10.18, 10.6, r, detail > 1 ? 2 : 0);
    crenel(out, F, -r, r, 10.6, 11.65, r, detail, { pitch: 0.95, gap: 0.2, drop: 0.45 });
    if (detail > 1) {
      const m = 16;
      for (let i = 0; i < m; i++) {
        const s = -r + ((i + 0.5) * 2 * r) / m;
        if (Math.abs(s) > 0.3)
          panel(out, 'stone', F, s - 0.12, s + 0.12, 10.68, 11.15, r + 0.03, shade);
      }
    }
    if (detail) {
      if (inner)
        slab(out, 'stone', F, [-0.24, 0.24], [SILL4 + 0.2, 11.3], [r, r + 0.3], stone, 'btu');
      else {
        buttress(out, F, 0, 0.24, FOOT, 4.3, 8.6, r, 0.6);
        slab(out, 'stone', F, [-0.24, 0.24], [8.6, 11.3], [r, r + 0.18], stone, 'bu');
      }
    }
    capped(out, ...spot(F, 0, r + 0.02), 11.2, 11.95, 0.27, detail);
  }
  flat(
    out,
    'deck',
    [
      [x - r + 0.1, z - r + 0.1],
      [x + r - 0.1, z - r + 0.1],
      [x + r - 0.1, z + r - 0.1],
      [x - r + 0.1, z + r - 0.1],
    ],
    10.7,
    deckTint,
  );
  for (const a of both)
    for (const b of both) {
      const c = [x + a * (r - 0.08), z + b * (r - 0.08)],
        ring = (q) => [
          [c[0] - q, c[1] - q],
          [c[0] + q, c[1] - q],
          [c[0] + q, c[1] + q],
          [c[0] - q, c[1] + q],
        ];
      const covered = Math.abs(c[0]) < SIDE && Math.abs(c[1]) < ARCADE;
      if (detail && !covered) {
        prism(out, 'stone', ring(0.52), FOOT, 4.5, stone, { topSlot: 'trim', topTint: trim });
        prism(out, 'stone', ring(0.43), 4.5, 8.7, stone, { topSlot: 'trim', topTint: trim });
      }
      if (detail) prism(out, 'stone', ring(0.32), covered ? SILL4 : 8.7, 12, stone);
      pinnacle(out, ...c, detail ? 12 : 11.6, 14.35, 0.3, detail);
    }
}
function hall(out, detail) {
  for (const deg of [0, 180]) front(out, frame(0, 0, deg), detail);
  flank(out, frame(0, 0, 90), false, detail);
  flank(out, frame(0, 0, 270), true, detail);
  upper(out, detail);
  tower(out, detail);
  for (const a of both)
    for (const b of both) {
      pavilion(out, a * PAV.x, b * PAV.z, detail);
      const roof = (x0, x1, z0, z1, y) =>
        flat(
          out,
          'deck',
          [
            [a * x0, b * z0],
            [a * x1, b * z0],
            [a * x1, b * z1],
            [a * x0, b * z1],
          ],
          y,
          deckTint,
        );
      roof(5, SIDE_WALL, ARM, AISLE, 6.3);
    }
  for (const g of both) {
    flat(
      out,
      'deck',
      [
        [-5, g * 5.6],
        [5, g * 5.6],
        [5, g * NAVE],
        [-5, g * NAVE],
      ],
      9.2,
      deckTint,
    );
    flat(
      out,
      'deck',
      [
        [g * 5.6, -ARM],
        [g * END, -ARM],
        [g * END, ARM],
        [g * 5.6, ARM],
      ],
      10.4,
      deckTint,
    );
  }
}

/** The same bodies as plain blocks for the far view. */
function far(out) {
  const wallTint = rgb('b98a65'),
    crown = rgb('cba27b');
  const box = (x0, x1, z0, z1, y0, y1, band = 0.8) => {
    const ring = [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ];
    prism(out, 'stone', ring, y0, y1 - band, wallTint, { top: false });
    prism(out, 'trim', ring, y1 - band, y1, crown, { topSlot: 'deck', topTint: deckTint });
  };
  box(-SIDE, SIDE, -ARCADE, ARCADE, FOOT, 5.35);
  box(-SIDE_WALL, SIDE_WALL, -AISLE, AISLE, 5, 6.7, 0.5);
  box(-5, 5, -NAVE, NAVE, 6, 9.5);
  box(-END, END, -ARM, ARM, 5, 11, 0.9);
  box(-27, 27, -3.6, 3.6, FOOT, 7.2);
  box(-5.7, 5.7, -PORCH, PORCH, FOOT, 6.2, 1.6);
  box(-5.7, 5.7, -5.7, 5.7, 9, 19.75, 1.7);
  for (const a of both)
    for (const b of both) {
      box(a * PAV.x - 3.85, a * PAV.x + 3.85, b * PAV.z - 3.85, b * PAV.z + 3.85, FOOT, 11.6, 1.5);
      const c = [a * 5.25, b * 5.25];
      lathe(
        out,
        'stone',
        c,
        [
          [1.7, 10],
          [1.7, 18],
        ],
        4,
        rgb('b08360'),
      );
      lathe(
        out,
        'trim',
        c,
        [
          [1.75, 18],
          [1.75, 21],
        ],
        4,
        crown,
      );
      lathe(
        out,
        'dome',
        c,
        [
          [1.75, 21],
          [1.35, 22],
          [0.25, 22.8],
          [0.05, 24.5],
        ],
        4,
        domeTint,
      );
      const t = [a * 5.4, b * NAVE];
      lathe(
        out,
        'trim',
        t,
        [
          [0.95, 6],
          [0.95, 12.6],
          [0.7, 13.5],
          [0.05, 15.4],
        ],
        4,
        crown,
      );
      for (const p of both)
        for (const q of both)
          lathe(
            out,
            'trim',
            [a * PAV.x + p * 3.7, b * PAV.z + q * 3.7],
            [
              [0.45, 11],
              [0.05, 14.3],
            ],
            4,
            crown,
          );
    }
  for (const [deg, d, half, foot, apex, w, spring] of [
    [0, NAVE, 3.7, 9.4, 13.55, 1.9, 7.75],
    [180, NAVE, 3.7, 9.4, 13.55, 1.9, 7.75],
    [90, END, 3.9, 10.9, 13.7, 1.5, 7.9],
    [270, END, 3.9, 10.9, 14.2, 1.5, 7.9],
  ]) {
    const F = frame(0, 0, deg),
      p = (s, h, e) => at(F, s, h, e);
    for (const [e, m] of [
      [d + 0.05, F.n],
      [d - 0.4, neg(F.n)],
    ])
      tri(out, 'stone', p(-half, foot, e), p(half, foot, e), p(0, apex, e), m, wallTint);
    for (const g of both)
      quad(
        out,
        'trim',
        p(g * half, foot, d + 0.05),
        p(0, apex, d + 0.05),
        p(0, apex, d - 0.4),
        p(g * half, foot, d - 0.4),
        UP,
        crown,
      );
    const line = arch(w, spring, 2.2, 2, true);
    quad(
      out,
      'stone',
      p(-w, 6.3, d + 0.12),
      p(w, 6.3, d + 0.12),
      p(...line[2], d + 0.12),
      p(...line[0], d + 0.12),
      F.n,
      pane,
    );
    tri(
      out,
      'stone',
      p(...line[0], d + 0.12),
      p(...line[2], d + 0.12),
      p(...line[1], d + 0.12),
      F.n,
      pane,
    );
  }
  for (const g of both)
    lathe(
      out,
      'trim',
      [-END, g * 5.3],
      [
        [1.15, 5],
        [1.15, 13.3],
      ],
      4,
      crown,
      { cap: true },
    );
  /* arches, pavilion windows and tower windows as flat fields in the mean colour of the openings */
  for (const [deg, d, stops] of [
    [0, ARCADE, [7.25, 10.45, 13.65]],
    [90, SIDE, [7.65, 10.95, 14.25, 17.55, 20.85, 24]],
  ])
    for (const turn of [0, 180]) {
      const F = frame(0, 0, deg + turn);
      for (const g of both)
        for (const s of stops)
          panel(out, 'plaster', F, g * s - 1, g * s + 1, 0.3, 3.3, d + 0.06, rgb('c9ae83'));
      if (!deg)
        for (const s of [-3.6, 0, 3.6])
          panel(out, 'plaster', F, s - 0.95, s + 0.95, 0.3, 3.3, PORCH + 0.06, rgb('c9ae83'));
      for (const s of [-2.72, 0, 2.72])
        panel(out, 'stone', F, s - 0.7, s + 0.7, 13.1, 16.9, 5.76, pane);
    }
  for (const a of both)
    for (const b of both)
      for (const deg of [b > 0 ? 0 : 180, a > 0 ? 90 : 270]) {
        const F = frame(a * PAV.x, b * PAV.z, deg);
        for (const s of [-1.85, 1.85])
          for (const [y0, y1] of [
            [1, 3.7],
            [5.9, 8.9],
          ])
            panel(out, 'stone', F, s - 0.76, s + 0.76, y0, y1, 3.91, pane);
      }
}

export const buildSkyline = far;
export const buildDistrict = (out) => hall(out, 0);
export const buildStreet = (out) => hall(out, 1);
export const buildMaster = (out) => hall(out, 2);
