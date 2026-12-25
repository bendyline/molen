/**
 * Holkar Cricket Stadium, Indore: a round three-tier bowl in four parts. Long east and west stands
 * under flat metal roofs with a yellow and white fascia, the south pavilion under a scalloped
 * membrane, the smaller north pavilion with its arched roof, a score screen and six floodlight masts.
 *
 * Model axes: +X east, +Z south, y 0 the field. Parts are set out by map bearing `a` (degrees
 * clockwise from north) and radius around the middle of the mapped field (OSM way 191824824).
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  sheet: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.75 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Glazing, screens and shaded openings',
    roughness: 0.5,
  },
  seats: {
    slot: 'trim',
    localRef: 'palette:#fefefe',
    name: 'Seat rows and painted bands',
    roughness: 0.78,
  },
  turf: {
    slot: 'roof',
    localRef: 'palette:#fdfdfd',
    name: 'Mown field, track and pitches',
    roughness: 0.94,
  },
};
const concrete = rgb('c3bcae'),
  cream = rgb('e2dccb'),
  step = rgb('aaa294'),
  shade = rgb('7b766c'),
  dark = rgb('4a4b4a'),
  glass = rgb('56636b'),
  yellow = rgb('e6c935'),
  ochre = rgb('b98a34'),
  white = rgb('f0eee6'),
  chair = rgb('c9a244'),
  chair2 = rgb('5b78a6'),
  roofTop = rgb('c9cbc7'),
  under = rgb('a9a79e'),
  fence = rgb('3f4240'),
  steel = rgb('b9bdbd'),
  lamp = rgb('e9ecee'),
  screenBlue = rgb('3f74b8'),
  screenRim = rgb('8c4a86'),
  track = rgb('a48a63'),
  rope = rgb('f0d23a'),
  strip = rgb('c8ad72'),
  black = rgb('33373a');
const grass = ['7b9d42', '74963e'].map(rgb);
/** Foundations reach below the lowest ground at the outer walls. */
const FOOT = -1.5;
/** Bearing of the pitch and radius of the boundary rope. */
const PITCH = 4;
const ROPE = 67.7;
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
const rad = (a) => (a * Math.PI) / 180;
/** Point at map bearing a, radius r and height y. */
const pt = (a, r, y) => [r * Math.sin(rad(a)), y, -r * Math.cos(rad(a))];
/** Direction from bearing: `o` outward, `s` clockwise, `u` up. */
const dir = (a, o, u = 0, s = 0) => [
  o * Math.sin(rad(a)) + s * Math.cos(rad(a)),
  u,
  -o * Math.cos(rad(a)) + s * Math.sin(rad(a)),
];
/** Steps between two bearings of at most `size` degrees. */
const cuts = (a0, a1, size) => {
  const n = Math.max(1, Math.round((a1 - a0) / size));
  return Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n);
};
/** Turn a section, listed as [radius, height] from the field outward, around the middle. */
function turn(out, slot, list, section, tint) {
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i], list[i + 1]],
      m = (a + b) / 2;
    for (let j = 0; j + 1 < section.length; j++) {
      const [[r0, y0], [r1, y1]] = [section[j], section[j + 1]];
      quad(
        out,
        slot,
        pt(a, r0, y0),
        pt(b, r0, y0),
        pt(b, r1, y1),
        pt(a, r1, y1),
        dir(m, y0 - y1, r1 - r0),
        tint,
      );
    }
  }
}
/** Close the end of a stand with its section; side -1 is the end met first going clockwise. */
function endWall(out, a, section, side, tint) {
  for (const t of clip(section))
    tri(out, 'wall', ...t.map(([r, y]) => pt(a, r, y)), dir(a, 0, 0, side), tint);
}
/** A straight bar of square section between two points. */
function bar(out, slot, p, q, w, tint, h = w) {
  const f = unit(sub(q, p)),
    s = unit(Math.abs(f[1]) > 0.95 ? [1, 0, 0] : cross(f, UP)),
    u = cross(s, f),
    c = (o, i, j) => o.map((v, k) => v + (s[k] * i * w) / 2 + (u[k] * j * h) / 2);
  for (const [i0, j0, i1, j1] of [
    [-1, -1, 1, -1],
    [1, -1, 1, 1],
    [1, 1, -1, 1],
    [-1, 1, -1, -1],
  ])
    quad(
      out,
      slot,
      c(p, i0, j0),
      c(p, i1, j1),
      c(q, i1, j1),
      c(q, i0, j0),
      [0, 1, 2].map((k) => s[k] * (i0 + i1) + u[k] * (j0 + j1)),
      tint,
    );
}
/** Seat rows from [r, y] to [r, y]: steps with a colored seat back near, one slope of the mean color far. */
function tier(out, L, list, [r0, y0], [r1, y1], n, seat, mix) {
  if (L < 2)
    return turn(
      out,
      'seats',
      list,
      [
        [r0, y0],
        [r1, y1],
      ],
      mix,
    );
  const dr = (r1 - r0) / n,
    dy = (y1 - y0) / n,
    flat = [],
    fine = L > 2;
  for (let i = 0; i < n; i++) {
    const [r, y] = [r0 + i * dr, y0 + i * dy];
    if (fine) {
      turn(
        out,
        'seats',
        list,
        [
          [r, y],
          [r + dr * 0.42, y],
        ],
        step,
      );
      turn(
        out,
        'seats',
        list,
        [
          [r + dr * 0.42, y],
          [r + dr * 0.5, y + 0.42],
          [r + dr, y + 0.42],
        ],
        seat,
      );
      turn(
        out,
        'seats',
        list,
        [
          [r + dr, y + 0.42],
          [r + dr, y + dy],
        ],
        step,
      );
    } else flat.push([r, y], [r + dr, y]);
  }
  if (!fine) turn(out, 'seats', list, [...flat, [r1, y1]], mix);
}
/** Flights of steps that cut the rows. */
function aisles(out, L, list, [r0, y0], [r1, y1]) {
  if (L < 2) return;
  for (const a of list) {
    const w = 0.55 / ((r0 + r1) / 2) / DEG,
      p = [
        pt(a - w, r0, y0 + 0.5),
        pt(a + w, r0, y0 + 0.5),
        pt(a + w, r1, y1 + 0.5),
        pt(a - w, r1, y1 + 0.5),
      ];
    quad(out, 'wall', ...p, dir(a, y0 - y1, r1 - r0), flight);
  }
}
const mixed = rgb('bfa05a'),
  mixed2 = rgb('b2a17c'),
  flight = rgb('b39c6c');
/**
 * One stand between two bearings: front rows, first tier, upper tier, back wall and open outer frame.
 * `back` is the outer radius of the mapped outline.
 */
function stand(out, L, a0, a1, back, posts, south) {
  const size = [16.5, 7.6, 7.6, 3.8][L],
    list = cuts(a0, a1, size),
    e = back - 1.2,
    top = 19;
  tier(out, L, list, [70.6, 0.9], [75.4, 2.9], 6, chair, mixed2);
  turn(
    out,
    'wall',
    list,
    L
      ? [
          [70.4, FOOT],
          [70.4, 1.5],
          [70.6, 1.5],
          [70.6, 0.9],
        ]
      : [
          [70.4, FOOT],
          [70.6, 0.9],
        ],
    concrete,
  );
  if (L)
    turn(
      out,
      'glass',
      list,
      [
        [75.4, 2.9],
        [75.4, 3.5],
      ],
      dark,
    );
  if (L > 1)
    turn(
      out,
      'wall',
      list,
      [
        [75.4, 3.5],
        [75, 3.5],
      ],
      shade,
    );
  turn(
    out,
    'seats',
    list,
    L
      ? [
          [75, 3.5],
          [75, 4.7],
          [75.25, 4.7],
          [75.25, 3.95],
        ]
      : [
          [75.4, 2.9],
          [75, 4.7],
        ],
    yellow,
  );
  tier(out, L, list, L ? [75.25, 3.95] : [75, 4.7], [83.4, 9], 10, chair, mixed);
  turn(
    out,
    south || L < 2 ? 'glass' : 'wall',
    list,
    [
      [83.4, 9],
      [83.4, 12.4],
    ],
    south ? glass : shade,
  );
  if (L > 1)
    turn(
      out,
      'wall',
      list,
      [
        [83.4, 12.4],
        [79.75, 9.9],
        [79.5, 9.9],
      ],
      shade,
    );
  else
    turn(
      out,
      'wall',
      list,
      [
        [83.4, 12.4],
        [79.5, 9.9],
      ],
      shade,
    );
  turn(
    out,
    'seats',
    list,
    [
      [79.5, 9.9],
      [79.5, 11.15],
      [79.75, 11.15],
      [79.75, 10.7],
    ].slice(0, L ? 4 : 2),
    yellow,
  );
  tier(
    out,
    L,
    list,
    L ? [79.75, 10.7] : [79.5, 11.15],
    [back - 2.2, top],
    13,
    south ? chair2 : chair,
    south ? rgb('85908f') : mixed,
  );
  turn(
    out,
    'wall',
    list,
    [
      [back - 2.2, top],
      [back - 2.2, south ? 21.2 : 20.7],
      [back - 1.9, south ? 21.2 : 20.7],
    ].slice(0, L ? 3 : 2),
    cream,
  );
  // outer side: floors, columns and a recessed wall
  if (L < 2) {
    turn(
      out,
      'wall',
      list,
      [
        [back - 1.9, south ? 21.2 : 20.7],
        [back - 1.2, 18.6],
        [e, FOOT],
      ],
      shade,
    );
    for (const y of L ? [4, 9, 14, 18.4] : [4, 9, 14])
      turn(
        out,
        'wall',
        list,
        [
          [back, y + 0.9],
          [back, y],
        ],
        cream,
      );
    if (L)
      for (const y of [4, 9, 14, 18.4])
        turn(
          out,
          'wall',
          list,
          [
            [e, y + 0.9],
            [back, y + 0.9],
          ],
          cream,
        );
  } else {
    turn(
      out,
      'wall',
      list,
      [
        [back - 1.9, south ? 21.2 : 20.7],
        [back - 1.9, 19.3],
        [back, 19.3],
        [back, 18.4],
        [e, 18.4],
      ],
      cream,
    );
    for (const y of [4, 9, 14])
      turn(
        out,
        'wall',
        list,
        [
          [e, y + 0.9],
          [back, y + 0.9],
          [back, y],
          [e, y],
        ],
        cream,
      );
    for (const [y0, y1] of [
      [4.9, 9],
      [9.9, 14],
      [14.9, 18.4],
    ])
      turn(
        out,
        'wall',
        list,
        [
          [e, y1],
          [e, y0],
        ],
        shade,
      );
    turn(
      out,
      'wall',
      list,
      [
        [e, 4],
        [e, FOOT],
      ],
      shade,
    );
  }
  const profile = [
    [70.4, FOOT],
    [70.4, 1.5],
    [75, 3.5],
    [75, 4.7],
    [79.9, 6.9],
    [79.5, 9.9],
    [79.5, 11.15],
    [back - 2.2, 19.4],
    [back - 1.9, 20.7],
    [back - 1.9, 19.3],
    [back, 19.3],
    [back, FOOT],
  ];
  endWall(out, a0, profile, -1, concrete);
  endWall(out, a1, profile, 1, concrete);
  // the ends seen from inside the open frame
  if (L)
    for (const [a, s] of [
      [a0, 1],
      [a1, -1],
    ]) {
      quad(
        out,
        'wall',
        pt(a, e, FOOT),
        pt(a, back, FOOT),
        pt(a, back, 18.4),
        pt(a, e, 18.4),
        dir(a, 0, 0, s),
        concrete,
      );
      quad(
        out,
        'wall',
        pt(a, 79.9, 6.3),
        pt(a, 83.4, 8.4),
        pt(a, 83.4, 12.4),
        pt(a, 79.5, 9.9),
        dir(a, 0, 0, s),
        concrete,
      );
    }
  if (L)
    for (const a of L > 1 ? posts : posts.filter((_, i) => i % 2 === 0)) {
      slab(out, 'wall', seat(a, back), [-0.3, 0.3], [FOOT, 18.4], [-0.5, 0.06], cream, 'tu');
      if (L > 1)
        slab(out, 'wall', seat(a, 80.1), [-0.22, 0.22], [6.6, 9.85], [-0.22, 0.22], cream, 'tu');
    }
  if (L > 1)
    aisles(
      out,
      L,
      posts.map((a) => a + 3.8).filter((a) => a < a1 - 1),
      [75.4, 4.0],
      [83.3, 9],
    );
  if (L > 1)
    aisles(
      out,
      L,
      posts.map((a) => a + 3.8).filter((a) => a < a1 - 1),
      [79.9, 10.8],
      [back - 2.3, top],
    );
}
/** Wall frame that looks outward at bearing a (s runs counter-clockwise seen from above the field). */
const seat = (a, r) => {
  const [x, , z] = pt(a, r, 0);
  return frame(x, z, 180 - a);
};
/** Flat metal roof with a deep fascia in yellow and white blocks, on round ochre posts. */
function sheetRoof(out, L, a0, a1, back, posts, blocks) {
  const list = cuts(a0, a1, [16.5, 7.6, 7.6, 3.8][L]),
    [r0, r1] = [77.6, back + 1];
  turn(
    out,
    'sheet',
    list,
    [
      [r0, 21],
      [r1, 21.9],
    ],
    roofTop,
  );
  turn(
    out,
    'sheet',
    list,
    [
      [r1, 21.9],
      [r1, 21.3],
      [r0 + 0.2, 20.3],
    ],
    under,
  );
  if (L > 1)
    turn(
      out,
      'metal',
      list,
      [
        [r0 + 0.2, 20.3],
        [r0 + 0.2, 19.2],
        [r0, 19.2],
      ],
      under,
    );
  const n = Math.round((a1 - a0) / blocks[0]);
  for (let i = 0; i < n; i++) {
    const [a, b] = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + blocks[1])) / n],
      c = a0 + ((a1 - a0) * (i + 1)) / n;
    if (L)
      turn(
        out,
        'metal',
        [a, b],
        [
          [r0, 19.2],
          [r0, 21],
        ],
        yellow,
      );
    if (L)
      turn(
        out,
        'metal',
        [b, c],
        [
          [r0, 19.2],
          [r0, 21],
        ],
        white,
      );
  }
  if (!L)
    turn(
      out,
      'metal',
      list,
      [
        [r0, 19.2],
        [r0, 21],
      ],
      blocks[1] > 0.4 ? rgb('eeda8c') : rgb('efe3b0'),
    );
  for (const [a, s] of [
    [a0, -1],
    [a1, 1],
  ])
    endWall(
      out,
      a,
      [
        [r0, 21],
        [r0, 19.2],
        [r0 + 0.2, 19.2],
        [r0 + 0.2, 20.3],
        [r1, 21.3],
        [r1, 21.9],
      ],
      s,
      white,
    );
  if (L)
    for (const a of L > 1 ? posts : posts.filter((_, i) => i % 2 === 0)) {
      lathe(
        out,
        'metal',
        [pt(a, 80, 0)[0], pt(a, 80, 0)[2]],
        [
          [0.24, 10.6],
          [0.24, 20.6],
        ],
        [3, 4, 5, 8][L],
        ochre,
      );
      if (L > 1) bar(out, 'metal', pt(a, 78, 20.1), pt(a, back - 0.4, 20.75), 0.2, steel, 0.4);
    }
}
/** Membrane over the south pavilion: a point at each strut, a hanging edge between them. */
function membraneRoof(out, L, a0, a1, back, pitch) {
  const n = Math.round((a1 - a0) / pitch),
    k = [1, 2, 3, 6][L],
    m = [1, 1, 2, 4][L],
    w = (a1 - a0) / n,
    at2 = (i, u, v) => {
      const hang = 4 * u * (1 - u),
        r = 79 + (back - 78) * v + 1.9 * hang * (1 - v) ** 2,
        y = 24.9 + 2 * v - hang * (0.5 + 1.1 * v * (1 - v) * 2);
      return pt(a0 + (i + u) * w, r, y);
    };
  for (let i = 0; i < n; i++)
    for (let p = 0; p < k; p++)
      for (let q = 0; q < m; q++) {
        const c = [
          at2(i, p / k, q / m),
          at2(i, (p + 1) / k, q / m),
          at2(i, (p + 1) / k, (q + 1) / m),
          at2(i, p / k, (q + 1) / m),
        ];
        quad(out, 'membrane', ...c, UP, white);
        quad(out, 'membrane', ...c, DOWN, under);
      }
  if (!L) return;
  for (let i = 0; i <= n; i++) {
    const a = a0 + i * w;
    bar(out, 'metal', pt(a, 79.4, 24.6), pt(a, back - 0.4, 24.3), L > 1 ? 0.24 : 0.4, white);
    bar(out, 'metal', pt(a, back - 0.5, 17.5), pt(a, back + 0.6, 26.7), L > 1 ? 0.3 : 0.45, white);
  }
  if (L > 1)
    for (const r of [80, 82.4])
      bar(out, 'metal', pt(a1 - 0.2, 79.2, 24.6), pt(a1 - 0.2, r, r > 81 ? 13 : 11.2), 0.07, steel);
}
/** White raking frames at the south end of the west stand. */
function rakers(out, L, a) {
  if (!L) return;
  const o = -0.45;
  for (const [r0, y0, r1, y1] of [
    [79, 11.6, 89.6, 19.6],
    [71, 3.4, 81, 9.2],
  ])
    bar(out, 'metal', pt(a + o, r0, y0), pt(a + o, r1, y1), 0.55, white, 1.5);
  if (L > 1)
    for (const [r, y0, y1] of [
      [76.5, 5.8, 11],
      [84, 9, 15.2],
    ])
      bar(out, 'metal', pt(a + o, r, y0), pt(a + o, r, y1), 0.7, white);
}
/** North pavilion: glazed floors with yellow bands, open deck under an arched membrane. */
function northPavilion(out, L) {
  const a = 353.2,
    F0 = seat(a, 72),
    // s to the right as seen from the field
    F = { o: F0.o, s: neg(F0.s), n: neg(F0.n) },
    w = 16.6,
    deep = -15;
  for (const [y0, y1, d, tint, slot] of [
    [FOOT, 5.3, 0, concrete, 'wall'],
    [6.7, 9.6, -1.6, glass, 'glass'],
    [11.4, 16.4, -1.6, glass, 'glass'],
  ]) {
    slab(out, slot, F, [-w + 0.3, w - 0.3], [y0, y1], [deep + 0.3, d], tint, 'tu');
  }
  for (const [y0, y1, tint] of [
    [5.3, 6.7, yellow],
    [9.6, 11.4, yellow],
    [16.4, 17.4, white],
  ])
    slab(out, tint === white ? 'wall' : 'seats', F, [-w, w], [y0, y1], [deep, 0], tint, '');
  if (L > 1) {
    for (let i = 0; i < 9; i++) {
      const s = -w + 0.6 + (i * (2 * w - 1.2)) / 8;
      for (const [y0, y1] of [
        [6.7, 9.6],
        [11.4, 16.4],
      ])
        slab(out, 'wall', F, [s - 0.25, s + 0.25], [y0, y1], [-1.1, -0.6], cream, 'tu');
      slab(out, 'metal', F, [s - 0.04, s + 0.04], [17.4, 18.4], [-0.3, -0.22], steel, 'tu');
      if (i === 8) continue;
      if (L > 2)
        for (const k of [1, 2])
          slab(
            out,
            'metal',
            F,
            [s + k * 1.33 - 0.05, s + k * 1.33 + 0.05],
            [11.4, 16.4],
            [-1.6, -1.52],
            cream,
            'btu',
          );
    }
    for (const y of [17.85, 18.35])
      slab(out, 'metal', F, [-w + 0.2, w - 0.2], [y, y + 0.06], [-0.29, -0.23], steel, '');
    for (let i = 0; i < 5; i++)
      slab(
        out,
        'seats',
        F,
        [-w + 1, w - 1],
        [17.4, 17.9 + i * 0.5],
        [-3 - i * 1.1 - 1.1, -3 - i * 1.1],
        i % 2 ? chair : chair2,
        i < 4 ? 'bu' : 'u',
      );
  }
  const n = [4, 6, 8, 14][L],
    arc = Array.from({ length: n + 1 }, (_, i) => {
      const t = -1 + (2 * i) / n;
      return [t * (w + 0.4), 21 + 4.2 * (1 - t * t)];
    });
  for (let i = 0; i < n; i++) {
    const [p, q] = [arc[i], arc[i + 1]],
      c = (o, d, h = 0) => at(F, o[0], o[1] + h, d);
    quad(out, 'membrane', c(p, 0.6), c(q, 0.6), c(q, deep), c(p, deep), UP, white);
    quad(
      out,
      'membrane',
      c(p, 0.6, -0.12),
      c(q, 0.6, -0.12),
      c(q, deep, -0.12),
      c(p, deep, -0.12),
      DOWN,
      under,
    );
    for (const [d, z] of [
      [0.6, F.n],
      [deep, neg(F.n)],
    ])
      quad(out, 'metal', c(p, d, -0.35), c(q, d, -0.35), c(q, d, 0.1), c(p, d, 0.1), z, white);
    if (L > 1)
      quad(
        out,
        'metal',
        c(p, 0.55, -0.35),
        c(q, 0.55, -0.35),
        c(q, 0.55, 0),
        c(p, 0.55, 0),
        neg(F.n),
        under,
      );
  }
  for (const s of L ? [-w + 0.3, w - 0.3] : [])
    for (const d of [0.3, deep + 0.4])
      bar(out, 'metal', at(F, s, 17.4, d), at(F, s, 21.1, d), 0.35, white);
  // sight screen
  slab(out, 'glass', F, [-6.6, 11.4], [L ? 0.7 : FOOT, 5.5], [0.5, 0.9], black, L ? '' : 'ub');
  if (L > 1)
    for (const s of [-6, -1, 5, 10.8])
      slab(out, 'metal', F, [s - 0.1, s + 0.1], [FOOT, 0.7], [0.6, 0.8], fence, 'tu');
}
/** Score screen on a frame in the gap beside the north pavilion. */
function scoreScreen(out, L) {
  const F0 = seat(329, 76.4),
    F = { o: F0.o, s: neg(F0.s), n: neg(F0.n) };
  slab(out, 'metal', F, [-6.2, 6.2], [2.8, 10.3], [-0.7, 0], screenRim, L ? '' : 'ub');
  panel(out, 'glass', F, -5.6, 5.6, 3.4, 9.7, 0.04, screenBlue);
  if (L < 2) return;
  for (const s of [-5, 0, 5]) {
    bar(out, 'metal', at(F, s, FOOT, -0.35), at(F, s, 2.9, -0.35), 0.3, steel);
    bar(out, 'metal', at(F, s, FOOT, -4), at(F, s, 8, -0.8), 0.2, steel);
  }
  for (const [y, u] of [
    [8.2, 4.6],
    [6.7, 3.4],
    [5.2, 4.1],
  ])
    for (const s of [-4.8, 0.6]) panel(out, 'glass', F, s, s + u * 0.9, y, y + 0.5, 0.08, lamp);
}
/** Floodlight mast at a bearing: tapered tube and a head of six lamp rows turned to the field. */
function mast(out, L, a) {
  const [x, , z] = pt(a, 98, 0);
  lathe(
    out,
    'metal',
    [x, z],
    L > 1
      ? [
          [1.05, FOOT],
          [1.05, 1],
          [0.8, 1.2],
          [0.45, 45],
        ]
      : [
          [1, FOOT],
          [0.45, 45],
        ],
    [3, 4, 6, 10][L],
    steel,
  );
  const F0 = seat(a, 97.2),
    F = { o: F0.o, s: neg(F0.s), n: neg(F0.n) };
  if (L < 2) {
    slab(out, 'metal', F, [-4.2, 4.2], [43.4, 53.2], [-0.5, 0], L ? steel : lamp, L ? 'u' : 'ulr');
    if (L)
      for (let i = 0; i < 6; i++)
        panel(out, 'glass', F, -4, 4, 43.8 + i * 1.62, 44.9 + i * 1.62, 0.04, lamp);
    return;
  }
  for (const s of [-2.6, 0, 2.6])
    slab(out, 'metal', F, [s - 0.1, s + 0.1], [43.4, 52.9], [-0.55, -0.35], steel, '');
  for (let i = 0; i < 6; i++) {
    const y = 43.7 + i * 1.72;
    slab(out, 'metal', F, [-4.2, 4.2], [y - 0.1, y + 0.05], [-0.4, 0.35], steel, L > 2 ? '' : 'b');
    if (L < 3) {
      slab(out, 'glass', F, [-4, 4], [y + 0.05, y + 0.95], [-0.2, 0.25], lamp, 'u');
      continue;
    }
    for (let k = 0; k < 8; k++)
      slab(
        out,
        'glass',
        F,
        [-4 + k * 1.02, -4 + k * 1.02 + 0.84],
        [y + 0.05, y + 0.92],
        [-0.2, 0.25],
        lamp,
        'u',
      );
  }
}
/** Field in mown bands, boundary rope, earth track, pitches and the mesh fence. */
function field(out, L) {
  const n = [12, 24, 48, 72][L],
    ring = (r) => Array.from({ length: n }, (_, i) => pt((i * 360) / n, r, 0)),
    [g, t] = [ring(ROPE), ring(70.4)];
  const dirn = [Math.sin(rad(PITCH)), -Math.cos(rad(PITCH))],
    across = [dirn[1], -dirn[0]],
    m = L > 1 ? 14 : 1;
  const poly = g.map(([x, , z]) => [x * across[0] + z * across[1], x * dirn[0] + z * dirn[1]]);
  const back = ([u, v], y) => [u * across[0] + v * dirn[0], y, u * across[1] + v * dirn[1]];
  const side = (P, lim, sign) => {
    const Q = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length],
        [d, e] = [(p[0] - lim) * sign, (q[0] - lim) * sign];
      if (d >= 0) Q.push(p);
      if (d * e < 0) Q.push([lim, p[1] + ((q[1] - p[1]) * d) / (d - e)]);
    });
    return Q;
  };
  for (let i = 0; i < m; i++) {
    const [u0, u1] = [-ROPE + (2 * ROPE * i) / m, -ROPE + (2 * ROPE * (i + 1)) / m],
      band = side(side(poly, u0, 1), u1, -1);
    for (let k = 1; k + 1 < band.length; k++)
      tri(
        out,
        'turf',
        back(band[0], 0),
        back(band[k], 0),
        back(band[k + 1], 0),
        UP,
        L > 1 ? grass[i % 2] : rgb('76983f'),
      );
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad(out, 'turf', g[i], g[j], t[j], t[i], UP, track);
    if (L)
      quad(
        out,
        'turf',
        t[i],
        t[j],
        [t[j][0], -0.6, t[j][2]],
        [t[i][0], -0.6, t[i][2]],
        [t[i][0], 0, t[i][2]],
        track,
      );
    if (L > 0)
      quad(
        out,
        'seats',
        pt((i * 360) / n, ROPE - 0.3, 0.07),
        pt(((i + 1) * 360) / n, ROPE - 0.3, 0.07),
        pt(((i + 1) * 360) / n, ROPE, 0.07),
        pt((i * 360) / n, ROPE, 0.07),
        UP,
        rope,
      );
  }
  const plot = (u, v, w, l, y, tint) =>
    quad(
      out,
      'turf',
      ...[
        [u - w, v - l],
        [u + w, v - l],
        [u + w, v + l],
        [u - w, v + l],
      ].map((q) => back(q, y)),
      UP,
      tint,
    );
  if (!L) return plot(1, 0, 9, 10, 0.05, rgb('94a04f'));
  plot(1, 0, 16, 11.8, 0.04, rgb('88a04a'));
  for (const u of L > 1 ? [-12, -6, 1.5, 7, 14] : [1.5]) plot(u, 0, 1.4, 10.4, 0.08, strip);
  if (L < 2) return;
  for (const [u, v] of [
    [-30.2, 39.5],
    [-36.8, 39],
  ])
    plot(u, v, 1.4, 9, 0.05, strip);
  for (const v of [-10, 10])
    for (const u of [1.38, 1.5, 1.62])
      bar(out, 'seats', back([u, v], 0.05), back([u, v], 0.8), 0.05, white);
  const line = cuts(0, 360, L > 2 ? 2.5 : 7.5);
  for (const a of line.slice(1)) bar(out, 'metal', pt(a, 70.1, 0), pt(a, 70.1, 2.1), 0.08, fence);
  for (const y of L > 2 ? [0.5, 1.05, 1.6, 2.05] : [1.05, 2.05]) turnRail(out, line, 70.1, y);
}
function turnRail(out, list, r, y) {
  turn(
    out,
    'metal',
    list,
    [
      [r - 0.03, y - 0.04],
      [r - 0.03, y + 0.04],
      [r + 0.03, y + 0.04],
      [r + 0.03, y - 0.04],
    ],
    fence,
  );
}
const row = (a0, step, n) => Array.from({ length: n }, (_, i) => a0 + i * step);
function stadium(out, L) {
  // The field lies a hand above the ground around it, so level ground never shows through.
  field(
    {
      addTriangle: (slot, ref, points, ...rest) =>
        out.addTriangle(
          slot,
          ref,
          points.map(([x, y, z]) => [x, y + 0.12, z]),
          ...rest,
        ),
    },
    L,
  );
  const W = row(239.4, 7.65, 12),
    E = row(10.7, 7.5, 13),
    S = row(113.5, 8.35, 14);
  stand(out, L, 233.6, 324.2, 90.4, W, false);
  sheetRoof(out, L, 233.6, 324.2, 90.4, W, [7.65, 0.28]);
  stand(out, L, 7.2, 102, 91, E, false);
  sheetRoof(out, L, 7.2, 102, 91, E, [7.5, 0.5]);
  stand(out, L, 109.6, 226.6, 94, S, true);
  membraneRoof(out, L, 109.6, 226.6, 94, 8.35);
  rakers(out, L, 233.6);
  northPavilion(out, L);
  scoreScreen(out, L);
  for (const a of [27, 90, 134, 207, 270, 314]) mast(out, L, a);
}
export const buildCloseup = (out) => stadium(out, 3);
export const buildStreet = (out) => stadium(out, 2);
export const buildDistrict = (out) => stadium(out, 1);
export const buildSkyline = (out) => stadium(out, 0);
