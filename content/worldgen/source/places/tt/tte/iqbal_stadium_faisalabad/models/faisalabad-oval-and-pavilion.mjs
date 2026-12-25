/**
 * Iqbal Stadium, Faisalabad: a round cricket ground inside a ring of open concrete terraces, with a
 * three-storey building under a flat white roof slab at each end, a scoreboard and four tall floodlights.
 *
 * Model axes: +Z south to the entrance side, +X east, y 0 the edge of the field. Heights and the north
 * building are solved from one open photograph; the plan of the ring from open Sentinel-2 images.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  field: {
    localRef: 'palette:#ffffff',
    name: 'Grass, pitches and painted seats',
    slot: 'foundation',
    roughness: 0.96,
    metallic: 0,
  },
  glass: {
    localRef: 'palette:#fefefe',
    name: 'Dark panes, shade cloth and displays',
    slot: 'window',
    roughness: 0.5,
    metallic: 0.05,
  },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.15 },
};

const step1 = rgb('ddd3bb'),
  step2 = rgb('cbc1aa'),
  grey1 = rgb('c4bba9'),
  grey2 = rgb('b2a998'),
  cream = rgb('e6dfca'),
  cream2 = rgb('cfc7b2'),
  outer = rgb('c9bfa9'),
  rib = rgb('d8cfba'),
  dark = rgb('3a3b3c'),
  shade = rgb('43474b'),
  pane = rgb('2c343a'),
  white = rgb('e9e8e2'),
  steel = rgb('b9bcb8'),
  greenRail = rgb('3d8f68'),
  yellow = rgb('d9b93c'),
  violet = rgb('55547c'),
  grass = rgb('5f7436'),
  grass2 = rgb('6b803d'),
  clay = rgb('b59a70'),
  pitch = rgb('cbb68d'),
  slatRed = rgb('8e4a3c');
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

/** Ring of terraces: radii in meters from the middle of the field, heights over its edge. */
const FRONT = 72.5,
  FIRST = 73.4,
  TOP = 89.4,
  BACK = 92,
  LOW = 1.3,
  WALK = 7.2,
  RIM = 8.65,
  FOOT = -1;
/** Compass angle (0 north, 90 east), radius and height to model axes. */
const P = (a, r, y) => [r * Math.sin(a * DEG), y, -r * Math.cos(a * DEG)];
const away = (a) => [Math.sin(a * DEG), 0, -Math.cos(a * DEG)];
const along = (a) => [Math.cos(a * DEG), 0, Math.sin(a * DEG)];

/** Turned surface between two compass angles; the visible side lies left of the line [radius, height]. */
function sweep(out, slot, a0, a1, line, turn, tint) {
  const n = Math.max(1, Math.round((a1 - a0) / turn));
  for (let k = 0; k < n; k++) {
    const a = a0 + ((a1 - a0) * k) / n,
      b = a0 + ((a1 - a0) * (k + 1)) / n,
      m = away((a + b) / 2);
    for (let i = 0; i + 1 < line.length; i++) {
      const [r0, y0] = line[i],
        [r1, y1] = line[i + 1];
      quad(
        out,
        slot,
        P(a, r0, y0),
        P(b, r0, y0),
        P(b, r1, y1),
        P(a, r1, y1),
        [m[0] * (y0 - y1), r1 - r0, m[2] * (y0 - y1)],
        typeof tint === 'function' ? tint(i) : tint,
      );
    }
  }
}
/** A plate standing on a radius; `side` is 1 when it faces the larger angle. */
function radial(out, slot, a, ring, side, tint) {
  const n = along(a).map((v) => v * side);
  for (const t of clip(ring)) tri(out, slot, ...t.map(([r, y]) => P(a, r, y)), n, tint);
}
const height = (r) => LOW + ((r - FIRST) / (TOP - FIRST)) * (WALK - LOW);
/** The steps of the terrace as a line of radii and heights. */
function steps(rows, top = TOP) {
  const line = [
      [FRONT, LOW],
      [FIRST, LOW],
    ],
    n = Math.max(1, Math.round((rows * (top - FIRST)) / (TOP - FIRST)));
  for (let i = 0; i < n; i++) {
    const r0 = FIRST + ((top - FIRST) * i) / n,
      r1 = FIRST + ((top - FIRST) * (i + 1)) / n;
    line.push([r0, height(r1)], [r1, height(r1)]);
  }
  return line;
}
/** One closed sector of the terraces with its wall at the back. */
function stand(out, a0, a1, rows, turn, [tread, riser]) {
  const line = rows
      ? steps(rows)
      : [
          [FRONT, LOW],
          [TOP, WALK],
        ],
    y = WALK;
  sweep(
    out,
    'wall',
    a0,
    a1,
    [
      [FRONT, FOOT],
      [FRONT, LOW],
    ],
    turn,
    cream2,
  );
  sweep(out, 'deck', a0, a1, line, turn, (i) => (rows && i % 2 ? riser : tread));
  sweep(
    out,
    'deck',
    a0,
    a1,
    [
      [TOP, y],
      [BACK - 0.3, y],
    ],
    turn,
    tread,
  );
  sweep(
    out,
    'wall',
    a0,
    a1,
    [
      [BACK - 0.3, y],
      [BACK - 0.3, RIM],
    ],
    turn,
    cream,
  );
  sweep(
    out,
    'wall',
    a0,
    a1,
    [
      [BACK - 0.3, RIM],
      [BACK, RIM],
    ],
    turn,
    cream,
  );
  sweep(
    out,
    'wall',
    a0,
    a1,
    [
      [BACK, RIM],
      [BACK, FOOT],
    ],
    turn,
    outer,
  );
  const cut = [
    [FRONT, FOOT],
    ...line,
    [BACK - 0.3, y],
    [BACK - 0.3, RIM],
    [BACK, RIM],
    [BACK, FOOT],
  ];
  radial(out, 'wall', a0, cut, -1, cream2);
  radial(out, 'wall', a1, cut, 1, cream2);
}
/** Way through the terraces: a passage under a sloping slab, with a canopy on the field side. */
function tunnel(out, a0, a1, detail) {
  const turn = detail === 2 ? 3 : 6,
    inR = 80,
    roof = (r) => 3.75 + ((r - 75.6) / (TOP - 75.6)) * (WALK - 3.7),
    mid = (a0 + a1) / 2;
  sweep(
    out,
    'deck',
    a0 - 0.03,
    a1 + 0.03,
    [
      [75.6, roof(75.6)],
      [TOP, roof(TOP)],
    ],
    turn,
    cream,
  );
  sweep(
    out,
    'wall',
    a0 - 0.03,
    a1 + 0.03,
    [
      [75.6, roof(75.6) - 0.4],
      [75.6, roof(75.6)],
    ],
    turn,
    cream,
  );
  sweep(
    out,
    'deck',
    a0,
    a1,
    [
      [inR, roof(inR) - 0.4],
      [75.6, roof(75.6) - 0.4],
    ],
    turn,
    dark,
  );
  sweep(
    out,
    'glass',
    a0,
    a1,
    [
      [inR, FOOT],
      [inR, roof(inR) - 0.4],
    ],
    turn,
    dark,
  );
  // The slab ends in the walkway; walkway, rim and back wall go on over the passage.
  sweep(
    out,
    'wall',
    a0,
    a1,
    [
      [TOP, roof(TOP)],
      [TOP, WALK],
    ],
    turn,
    cream,
  );
  sweep(
    out,
    'deck',
    a0,
    a1,
    [
      [TOP, WALK],
      [BACK - 0.3, WALK],
    ],
    turn,
    step1,
  );
  sweep(
    out,
    'wall',
    a0,
    a1,
    [
      [BACK - 0.3, WALK],
      [BACK - 0.3, RIM],
    ],
    turn,
    cream,
  );
  sweep(
    out,
    'wall',
    a0,
    a1,
    [
      [BACK - 0.3, RIM],
      [BACK, RIM],
    ],
    turn,
    cream,
  );
  sweep(
    out,
    'wall',
    a0,
    a1,
    [
      [BACK, RIM],
      [BACK, FOOT],
    ],
    turn,
    outer,
  );
  // Cheeks beside the slab stand over the steps on both sides.
  const cheek = [
    [75.6, LOW],
    [75.6, roof(75.6)],
    [TOP, roof(TOP)],
    [TOP, LOW],
  ];
  radial(out, 'wall', a0 - 0.02, cheek, -1, cream2);
  radial(out, 'wall', a1 + 0.02, cheek, 1, cream2);
  radial(
    out,
    'wall',
    a0 + 0.02,
    [
      [75.6, FOOT],
      [75.6, roof(75.6) - 0.02],
      [inR, roof(inR) - 0.02],
      [inR, FOOT],
    ],
    1,
    cream2,
  );
  radial(
    out,
    'wall',
    a1 - 0.02,
    [
      [75.6, FOOT],
      [75.6, roof(75.6) - 0.02],
      [inR, roof(inR) - 0.02],
      [inR, FOOT],
    ],
    -1,
    cream2,
  );
  // Door on the street side.
  const [x, , z] = P(mid, BACK, 0),
    G = frame(x, z, 180 - mid);
  slab(out, 'trim', G, [-2.2, 2.2], [FOOT, 3.4], [-0.2, 0.06], greenRail, 'bu');
  if (!detail) return;
  const [fx, , fz] = P(mid, 72.2, 0),
    F = frame(fx, fz, -mid);
  slab(out, 'deck', F, [-3.3, 3.3], [3.05, 3.3], [-3.2, 1], cream, '');
  if (detail === 2)
    for (const s of [-3, 3])
      slab(out, 'wall', F, [s - 0.15, s + 0.15], [FOOT, 3.05], [0.4, 0.7], white, 'tu');
}
/** Half steps and green rails of an aisle. */
function aisle(out, a, rows, rails) {
  const w = 0.7,
    d = (TOP - FIRST) / rows,
    h = (WALK - LOW) / rows;
  for (let i = 0; i < rows; i++) {
    const r = FIRST + i * d,
      y = LOW + i * h,
      p = (k, dr, dy) => P(a + (k * w) / DEG / r, r - d * 0.45 + dr, y + dy),
      n = away(a);
    quad(
      out,
      'deck',
      p(-1, 0, h / 2),
      p(1, 0, h / 2),
      p(1, d * 0.45, h / 2),
      p(-1, d * 0.45, h / 2),
      UP,
      cream,
    );
    quad(out, 'deck', p(-1, 0, 0), p(1, 0, 0), p(1, 0, h / 2), p(-1, 0, h / 2), neg(n), step2);
    for (const k of [-1, 1])
      quad(
        out,
        'deck',
        p(k, 0, 0),
        p(k, d * 0.45, 0),
        p(k, d * 0.45, h / 2),
        p(k, 0, h / 2),
        along(a).map((v) => v * k),
        step2,
      );
  }
  if (!rails) return;
  const b = a + 0.75,
    line = [
      [FIRST + 0.6, height(FIRST) + 1],
      [TOP, WALK + 1],
    ],
    t = 0.09;
  for (const s of [-1, 1])
    radial(
      out,
      'trim',
      b + s * 0.03,
      [line[0], line[1], [line[1][0], line[1][1] - t], [line[0][0], line[0][1] - t]],
      s,
      greenRail,
    );
  quad(
    out,
    'trim',
    P(b - 0.03, ...line[0]),
    P(b + 0.03, ...line[0]),
    P(b + 0.03, ...line[1]),
    P(b - 0.03, ...line[1]),
    UP,
    greenRail,
  );
  for (let i = 0; i < 4; i++) {
    const r = FIRST + 0.7 + (i * (TOP - FIRST - 1)) / 3;
    for (const s of [-1, 1])
      radial(
        out,
        'trim',
        b + s * 0.03,
        [
          [r, height(r) - 0.4],
          [r, height(r) + 1],
          [r + 0.09, height(r) + 1],
          [r + 0.09, height(r) - 0.4],
        ],
        s,
        greenRail,
      );
  }
}
/** Rows of coloured chairs over the steps. */
function chairs(out, a0, a1, rows, turn, tint) {
  const d = (TOP - FIRST) / rows;
  for (let i = 0; i < rows; i++) {
    const r = FIRST + (i + 1) * d - 0.1,
      y = height(FIRST + (i + 1) * d) - 0.05,
      deep = d * (rows > 9 ? 0.58 : 0.92);
    const row = [
      [r - deep, y],
      [r - deep, y + 0.47],
      [r - 0.06, y + 0.47],
      [r, y + 0.85],
      [r, y],
    ];
    sweep(out, 'field', a0, a1, row, turn, tint);
    radial(out, 'field', a0, row, -1, tint);
    radial(out, 'field', a1, row, 1, tint);
  }
}
const N = { x: -0.7, z: -74 };
/** Building at the golf course end, as photographed: gallery with shade cloth, glazed storey, roof slab with camera booths. */
function north(out, detail) {
  const F = frame(N.x, N.z, 0),
    H = 15.4,
    W = 16.8,
    near = detail === 2,
    B = 17,
    T = 12.9,
    U = 11.8;
  // Closed core behind the open front.
  slab(out, 'wall', F, [-H, H], [FOOT, U], [-B, -2.6], cream2, 'fut');
  slab(out, 'wall', F, [-W, W], [U, T], [-B - 0.6, 1.5], cream, '');
  if (!detail) {
    slab(out, 'glass', F, [-H, H], [3.1, 11.8], [-2.7, -0.4], shade, 'but');
    slab(out, 'wall', F, [-H, H], [FOOT, 3.1], [-2.7, 0], cream2, 'bu');
    slab(out, 'wall', F, [-H, H], [6.2, 7.3], [-0.5, 0.05], cream, 'b');
    slab(out, 'wall', F, [-13, 13], [T, 14.4], [-4, -1], cream2, 'u');
    return;
  }
  // Ground floor: cream parapet of the gallery, people's floor behind it, dark net above.
  panel(out, 'wall', F, -H, H, 2, U, -2.6, cream2);
  for (const [a, b] of [
    [-H, -2],
    [6.4, H],
  ]) {
    slab(out, 'wall', F, [a, b], [FOOT, 3.1], [-0.25, 0], cream, 'u');
    slab(out, 'glass', F, [a, b], [3.9, 6.35], [-0.2, -0.12], shade, '');
    panel(out, 'glass', F, a + 0.5, b - 0.5, 2, 5.6, -2.55, pane);
  }
  panel(out, 'glass', F, -2, 6.4, 0, 6.2, -0.3, dark);
  quad(
    out,
    'deck',
    at(F, -H, 2, -0.25),
    at(F, H, 2, -0.25),
    at(F, H, 2, -2.6),
    at(F, -H, 2, -2.6),
    UP,
    step2,
  );
  for (const s of [-H, H])
    slab(
      out,
      'wall',
      F,
      s < 0 ? [s, s + 0.3] : [s - 0.3, s],
      [FOOT, U],
      [-2.6, -0.25],
      cream,
      'btu',
    );
  // Balcony and set-back glazing of the upper storey.
  slab(out, 'deck', F, [-H, H], [6.35, 6.65], [-2.6, 0.1], cream, 'b');
  for (const [a, b] of [
    [-H, -8.2],
    [-4.4, 3],
    [6.8, H],
  ]) {
    slab(out, 'wall', F, [a, b], [6.65, 7.4], [-0.05, 0.1], white, 'u');
    panel(out, 'glass', F, a + 0.3, b - 0.3, 7.1, 10.7, -2.55, pane);
    if (near) {
      const n = Math.round((b - a) / 1.9);
      for (let i = 1; i < n; i++) {
        const s = a + ((b - a) * i) / n;
        slab(out, 'trim', F, [s - 0.05, s + 0.05], [7.1, 10.7], [-2.55, -2.46], white, 'btu');
      }
      slab(out, 'trim', F, [a + 0.3, b - 0.3], [9.4, 9.5], [-2.55, -2.45], white, 'b');
    }
  }
  // Two commentary bays stand forward.
  for (const s of [-6.3, 4.9]) {
    slab(out, 'wall', F, [s - 1.9, s + 1.9], [6.2, U], [-2.6, 0.6], cream, 'bt');
    panel(out, 'glass', F, s - 1.6, s + 1.6, 8.6, 10.2, 0.63, pane);
    for (const q of [-1, 1]) {
      const G = frame(...((p) => [p[0], p[2]])(at(F, s + q * 1.9, 0, -1)), q * 90);
      panel(out, 'glass', G, -1.2, 1.2, 8.6, 10.2, 0.03, pane);
    }
    if (near)
      for (const q of [-0.8, 0, 0.8])
        slab(out, 'trim', F, [s + q - 0.04, s + q + 0.04], [8.6, 10.2], [0.63, 0.68], white, 'btu');
  }
  // Slender end columns lean out to the roof slab.
  for (const q of [-1, 1]) {
    const c = (s, y, d) => at(F, q * s, y, d),
      ring = [
        [15.45, 15.75, 0.95, 1.35],
        [15.9, 16.3, 0.85, 1.4],
      ];
    const lo = [
        c(ring[0][0], FOOT, ring[0][2]),
        c(ring[0][1], FOOT, ring[0][2]),
        c(ring[0][1], FOOT, ring[0][3]),
        c(ring[0][0], FOOT, ring[0][3]),
      ],
      hi = [
        c(ring[1][0], U, ring[1][2]),
        c(ring[1][1], U, ring[1][2]),
        c(ring[1][1], U, ring[1][3]),
        c(ring[1][0], U, ring[1][3]),
      ],
      looks = [neg(F.n), F.s.map((v) => v * q), F.n, F.s.map((v) => -v * q)];
    for (let i = 0; i < 4; i++)
      quad(out, 'wall', lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], looks[i], white);
  }
  // Black sight screen on the grass.
  slab(out, 'glass', F, [-2, 6.4], [0.3, 5.3], [2.3, 2.5], dark, '');
  if (near)
    for (const s of [-1.7, 2.2, 6.1])
      slab(out, 'trim', F, [s - 0.06, s + 0.06], [FOOT, 5.3], [2.18, 2.3], steel, 'fu');
  // Roof: parapet, camera booths in light frames, two taller boxes.
  slab(out, 'wall', F, [-W + 0.2, W - 0.2], [T, 13.45], [1.15, 1.35], white, 'u');
  for (const [s, w] of [
    [-13.9, 1.45],
    [-10.4, 1.5],
    [-6.4, 1.8],
    [6.7, 1.8],
    [10.6, 1.5],
    [14, 1.45],
  ]) {
    const top = 15.3;
    slab(out, 'trim', F, [s - w, s + w], [top - 0.16, top], [-1.9, 0.9], white, '');
    slab(out, 'glass', F, [s - w + 0.1, s + w - 0.1], [T, top - 0.16], [-1.9, -1.8], shade, 'tu');
    for (const q of [-1, 1])
      for (const d of near ? [0.7, -1.75] : [0.7])
        slab(
          out,
          'trim',
          F,
          [s + q * (w - 0.08) - 0.08, s + q * (w - 0.08) + 0.08],
          [T, top - 0.16],
          [d - 0.08, d + 0.08],
          white,
          'tu',
        );
    if (Math.abs(s) < 7) {
      slab(out, 'glass', F, [s - 1.4, s + 1.4], [15.55, 16.9], [-1.5, 0.5], shade, 'u');
      slab(out, 'trim', F, [s - 1.5, s + 1.5], [16.9, 17.05], [-1.6, 0.6], white, '');
      slab(out, 'trim', F, [s - 1.5, s + 1.5], [15.4, 15.55], [-1.6, 0.6], white, '');
    }
  }
  slab(out, 'field', F, [-4.4, 4.6], [T, 14.5], [-2.2, -1.9], slatRed, 'u');
  slab(out, 'wall', F, [-5, 5], [T, 15.6], [-B + 2, -B + 6], cream2, 'u');
  // Plain windows to the street and doors at the back.
  const R = frame(N.x, N.z - B, 180);
  for (const s of [-12, -8, -4, 4, 8, 12])
    for (const h of [2.4, 7.4]) panel(out, 'glass', R, s - 1.1, s + 1.1, h, h + 1.9, 0.03, pane);
  slab(out, 'trim', R, [-1.4, 1.4], [FOOT, 2.8], [-0.1, 0.06], greenRail, 'bu');
}
/** Main pavilion on the entrance side: size from its roof and shadow on satellite images, everything else a plain stand-in. */
function south(out, detail) {
  const F = frame(-0.5, 81.6, 180),
    G = frame(-0.5, 98.2, 0),
    H = 27,
    D = 16.6,
    T = 14.5,
    near = detail === 2;
  slab(out, 'wall', F, [-H, H], [FOOT, T - 0.8], [-D, -2.4], cream2, detail ? 'fut' : 'ut');
  slab(out, 'wall', F, [-H - 0.8, H + 0.8], [T - 0.8, T], [-D - 0.8, 0.8], cream, '');
  slab(out, 'wall', F, [-9, 9], [T, T + 2.2], [-D + 1, -D + 7], cream2, 'u');
  if (!detail) {
    slab(out, 'glass', F, [-H, H], [4, T - 0.8], [-2.45, -0.5], shade, 'but');
    slab(out, 'wall', F, [-H, H], [FOOT, 4], [-2.45, 0], cream2, 'bu');
    slab(out, 'wall', F, [-H, H], [8.6, 9.7], [-0.6, 0.05], cream, 'b');
    return;
  }
  panel(out, 'wall', F, -H, H, 3.6, T - 0.8, -2.4, cream2);
  slab(out, 'wall', F, [-H, H], [FOOT, 4], [-0.3, 0], cream, 'bu');
  for (const s of [-H, H])
    slab(
      out,
      'wall',
      F,
      s < 0 ? [s, s + 0.35] : [s - 0.35, s],
      [FOOT, T - 0.8],
      [-2.4, -0.3],
      cream,
      'btu',
    );
  const bays = 9;
  for (const [y, top] of [
    [3.6, 8.2],
    [8.9, T - 0.9],
  ]) {
    if (y > 4) slab(out, 'deck', F, [-H, H], [y - 0.35, y], [-2.4, 0.1], cream, 'b');
    else
      quad(
        out,
        'deck',
        at(F, -H, y, 0),
        at(F, H, y, 0),
        at(F, H, y, -2.4),
        at(F, -H, y, -2.4),
        UP,
        step2,
      );
    if (y > 4) slab(out, 'wall', F, [-H, H], [y, y + 0.8], [-0.05, 0.1], white, 'u');
    for (let i = 0; i < bays; i++) {
      const s = -H + ((i + 0.5) * 2 * H) / bays;
      panel(out, 'glass', F, s - 2.5, s + 2.5, y + 0.3, top - 0.7, -2.36, pane);
      if (near)
        for (const q of [-0.83, 0.83])
          slab(
            out,
            'trim',
            F,
            [s + q - 0.05, s + q + 0.05],
            [y + 0.3, top - 0.7],
            [-2.36, -2.28],
            white,
            'btu',
          );
      if (i)
        slab(
          out,
          'wall',
          F,
          [s - H / bays - 0.2, s - H / bays + 0.2],
          [y, y > 4 ? T - 0.8 : 8.55],
          [-0.5, -0.1],
          cream,
          'tu',
        );
    }
  }
  for (let i = 0; i < 12; i++) {
    const s = -H + ((i + 0.5) * 2 * H) / 12;
    for (const h of [1.6, 5.6, 9.8])
      if (h > 2 || Math.abs(s) > 5) panel(out, 'glass', G, s - 1.2, s + 1.2, h, h + 2, 0.03, pane);
  }
  slab(out, 'deck', G, [-6, 6], [3.8, 4.15], [0, 5], cream, 'b');
  for (const s of [-5.6, 5.6])
    slab(out, 'wall', G, [s - 0.2, s + 0.2], [FOOT, 3.8], [4.4, 4.8], cream, 'tu');
  slab(out, 'glass', G, [-4, 4], [FOOT, 3.2], [-0.1, 0.05], pane, 'bu');
}
/** Low rows of the enclosure before the main pavilion. */
function enclosure(out, a0, a1, rows, turn) {
  const line = [
    [FRONT, FOOT],
    [FRONT, LOW],
    [FIRST, LOW],
  ];
  for (let i = 0; i < rows; i++) {
    const r0 = FIRST + (7.6 * i) / rows,
      r1 = FIRST + (7.6 * (i + 1)) / rows;
    line.push([r0, height(r1) - 0.4], [r1, height(r1) - 0.4]);
  }
  sweep(out, 'deck', a0, a1, line, turn, (i) => (i % 2 ? grey1 : grey2));
  // The rows run up to the straight front of the pavilion.
  const n = Math.max(1, Math.round((a1 - a0) / turn)),
    y = height(81) - 0.4;
  for (let k = 0; k < n; k++) {
    const a = a0 + ((a1 - a0) * k) / n,
      b = a0 + ((a1 - a0) * (k + 1)) / n,
      [p, q] = [P(a, 81, y), P(b, 81, y)];
    if (p[2] < 82 && q[2] < 82) quad(out, 'deck', p, q, [q[0], y, 82], [p[0], y, 82], UP, grey1);
  }
  for (const [a, side] of [
    [a0, -1],
    [a1, 1],
  ]) {
    const [x, , z] = P(a, 81, y);
    radial(out, 'wall', a, [...line, [81, FOOT]], side, cream2);
    quad(out, 'wall', [x, FOOT, z], [x, FOOT, 82], [x, y, 82], [x, y, z], [-side, 0, 0], cream2);
  }
}
/** Scoreboard over the rim in the northeast. */
function board(out, detail) {
  const [x, , z] = P(53.7, 90, 0),
    F = frame(x, z, -53.7);
  slab(out, 'wall', F, [-5.9, 5.9], [FOOT, 15.6], [-3.4, 0], cream, detail ? 'u' : 'u');
  slab(out, 'glass', F, [-4.9, 3.6], [9.2, 15.1], [0, 0.06], pane, 'b');
  if (!detail) return;
  slab(out, 'glass', F, [4.5, 5], [9.2, 15.1], [0, 0.06], pane, 'b');
  slab(out, 'trim', F, [-4, 3.6], [15.6, 16.3], [-0.4, -0.2], white, 'u');
  if (detail === 2)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 5; j++)
        slab(
          out,
          'trim',
          F,
          [-4.3 + i * 2.7, -2.4 + i * 2.7],
          [9.9 + j, 10.25 + j],
          [0.06, 0.09],
          steel,
          'b',
        );
}
/** A floodlight: tapered mast with a rack of lamps turned to the field. */
function mast(out, a, detail) {
  const [x, , z] = P(a, 95.6, 0),
    F = frame(x, z, -a),
    sides = [4, 5, 8][detail];
  lathe(
    out,
    'trim',
    [x, z],
    detail
      ? [
          [1, FOOT],
          [0.95, 8],
          [0.55, 47],
        ]
      : [
          [1, FOOT],
          [0.6, 47],
        ],
    sides,
    steel,
  );
  slab(out, 'trim', F, [-3.2, 3.2], [46.6, 51.4], [0.4, 0.75], detail ? steel : white, '');
  if (!detail) return;
  if (detail === 2)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++)
        slab(
          out,
          'glass',
          F,
          [-2.9 + i, -2.1 + i],
          [46.9 + j * 1.1, 47.7 + j * 1.1],
          [0.75, 0.95],
          white,
          'b',
        );
  else slab(out, 'glass', F, [-2.9, 2.9], [46.9, 51.1], [0.75, 0.95], white, 'b');
  slab(out, 'trim', F, [-3.4, 3.4], [46.2, 46.35], [-0.9, 1.1], steel, '');
}
/** Mesh fence in front of the terraces: posts and three rails. */
function fence(out, a0, a1, posts) {
  const n = Math.max(1, Math.round((a1 - a0) / 4)),
    r = 72;
  for (const y of [1.25, 2.5])
    for (let k = 0; k < n; k++) {
      const a = a0 + ((a1 - a0) * k) / n,
        b = a0 + ((a1 - a0) * (k + 1)) / n,
        m = away((a + b) / 2);
      quad(
        out,
        'trim',
        P(a, r, y),
        P(b, r, y),
        P(b, r, y + 0.07),
        P(a, r, y + 0.07),
        neg(m),
        steel,
      );
      quad(
        out,
        'trim',
        P(a, r + 0.04, y),
        P(b, r + 0.04, y),
        P(b, r + 0.04, y + 0.07),
        P(a, r + 0.04, y + 0.07),
        m,
        steel,
      );
    }
  const m = Math.round((a1 - a0) / posts);
  for (let k = 0; k <= m; k++) {
    const a = a0 + ((a1 - a0) * k) / m,
      [x, , z] = P(a, r + 0.02, 0);
    slab(out, 'trim', frame(x, z, -a), [-0.05, 0.05], [-0.3, 2.6], [-0.05, 0.05], steel, 'u');
  }
}
/** The field with its square of pitches. */
function ground(out, detail) {
  const n = [24, 36, 72][detail],
    Y = 0.06;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * 360) / n, ((i + 1) * 360) / n];
    tri(out, 'field', [0, Y, 0], P(a, 66, Y), P(b, 66, Y), UP, grass);
    quad(
      out,
      'field',
      P(a, 66, Y),
      P(b, 66, Y),
      P(b, FRONT + 0.1, Y),
      P(a, FRONT + 0.1, Y),
      UP,
      grass2,
    );
  }
  sweep(
    out,
    'deck',
    0,
    360,
    [
      [FRONT + 0.1, Y],
      [80.1, Y],
    ],
    [15, 10, 5][detail],
    grey2,
  );
  const F = frame(0.6, 0.7, 0);
  slab(out, 'field', F, [-14.8, 14.8], [Y, Y + 0.04], [-14, 14], clay, 'bfulr');
  if (detail === 2)
    slab(out, 'field', F, [-3.2, -0.2], [Y + 0.04, Y + 0.07], [-11, 11], pitch, 'bfulr');
}
/** Sectors of the terraces between the buildings and the ways through, by compass angle. */
const PLAN = [
  [9.1, 44.9, 'plain'],
  [50.2, 87.3, 'plain'],
  [92.7, 132, 'plain'],
  [132, 157, 'grey'],
  [200, 224, 'plain'],
  [224, 267.3, 'plain'],
  [272.7, 306.4, 'plain'],
  [311.7, 350, 'plain'],
];
const WAYS = [
  [44.9, 50.2],
  [87.3, 92.7],
  [267.3, 272.7],
  [306.4, 311.7],
];
const AISLES = [23.8, 68.5, 110, 231.5, 249.5, 290, 334.4];

function build(out, detail) {
  const rows = [0, 5, 15][detail],
    turn = [12, 7, 5][detail];
  ground(out, detail);
  for (const [a, b, look] of PLAN)
    stand(out, a, b, rows, turn, look === 'grey' ? [grey1, grey2] : [step1, step2]);
  for (const [a, b] of WAYS) tunnel(out, a, b, detail);
  if (detail) {
    enclosure(out, 160.5, 200, detail === 2 ? 6 : 2, turn);
    chairs(out, 201, 223.4, detail === 2 ? 15 : 5, turn, yellow);
    chairs(out, 140.5, 156.4, detail === 2 ? 15 : 5, turn, violet);
  } else {
    sweep(
      out,
      'field',
      201,
      223.4,
      [
        [FIRST, LOW + 0.5],
        [TOP, WALK + 0.4],
      ],
      turn,
      yellow,
    );
    sweep(
      out,
      'field',
      140.5,
      156.4,
      [
        [FIRST, LOW + 0.5],
        [TOP, WALK + 0.4],
      ],
      turn,
      violet,
    );
    sweep(
      out,
      'deck',
      160.5,
      200,
      [
        [FRONT, FOOT],
        [FRONT, LOW],
        [82.5, 3.8],
      ],
      turn,
      grey1,
    );
  }
  north(out, detail);
  south(out, detail);
  board(out, detail);
  for (const a of [35.6, 143.7, 216.3, 323.7]) mast(out, a, detail);
  if (detail < 2) return;
  for (const a of AISLES) aisle(out, a, rows, true);
  for (const [a, b] of [
    [10.5, 44.7],
    [50.4, 87.1],
    [92.9, 267.1],
    [272.9, 306.2],
    [311.9, 348.5],
  ])
    fence(out, a, b, 2.4);
  for (let a = 12; a < 350; a += 6) {
    if (a > 156 && a < 201) continue;
    if (WAYS.some(([p, q]) => a > p - 1.5 && a < q + 1.5) || Math.abs(a - 53.7) < 5) continue;
    const [x, , z] = P(a, BACK, 0);
    slab(
      out,
      'wall',
      frame(x, z, 180 - a),
      [-0.25, 0.25],
      [FOOT, RIM - 0.4],
      [-0.1, 0.45],
      rib,
      'bu',
    );
  }
}
/** The far level is drawn without textures: each tint is multiplied by the mean tone of the surface that stands there near by. */
const PLAIN_TONE = { wall: [0.71, 0.71, 0.68], deck: [0.71, 0.71, 0.68], trim: [0.91, 0.91, 0.91] };
const plain = (out) => ({
  addTriangle: (slot, ref, points, normal, uv, tint) =>
    out.addTriangle(
      slot,
      ref,
      points,
      normal,
      uv,
      PLAIN_TONE[slot] ? tint.map((v, i) => v * PLAIN_TONE[slot][i]) : tint,
    ),
});
export function buildMaster(out) {
  build(out, 2);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildSkyline(out) {
  build(plain(out), 0);
}
