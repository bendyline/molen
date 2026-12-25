/**
 * Jinnah Stadium, Gujranwala: a round open cricket bowl with one terraced ring of concrete steps around
 * the field, a plain roofed stand and six floodlight masts.
 *
 * Model axes: +X east, +Z south, y 0 the ground of the field. The ring follows the two circles of
 * OpenStreetMap relation 9132922 (89 m and 72 m). Heights, roof, masts and pitch follow plain rules.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  seat: { graph: 'metal_painted', slot: 'trim', roughness: 0.7, metallic: 0.1 },
  cover: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.75, metallic: 0.15 },
  lawn: {
    localRef: 'palette:#ffffff',
    name: 'matte cricket field',
    slot: 'foundation',
    roughness: 0.98,
    metallic: 0,
  },
};

const step = rgb('c3bfb2'),
  riser = rgb('a29e93'),
  farStep = rgb('b8b4a8'),
  aisle = rgb('d8d4c7'),
  plaster = rgb('d3ccb9'),
  pier = rgb('c2baa6'),
  cap = rgb('dcd6c6'),
  recess = rgb('8d877a'),
  sheet = rgb('8c9694'),
  steel = rgb('b9bdbc'),
  lamp = rgb('e4e6e2'),
  grass = rgb('6f8d4a'),
  mown = rgb('7c9a53'),
  strip = rgb('b9ad7c'),
  crease = rgb('efeee6'),
  rope = rgb('e9e7dc');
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

const OFF = [-0.9, 0.3]; // middle of the field from the middle of the ring
const N = 38; // corners of the mapped circles
const circle = (r, a, y, off = [0, 0]) => [off[0] + r * Math.sin(a), y, off[1] + r * Math.cos(a)];
/** Point of the ring: t 0 at the field, 1 at the outer wall. */
const ring = (t, a, y) => {
  const i = circle(72.3, a, y, OFF),
    o = circle(89.2, a, y);
  return i.map((v, k) => v + (o[k] - v) * t);
};
const outOf = (a, k = 1) => [k * Math.sin(a), 0, k * Math.cos(a)];

function field(out, detail) {
  const n = detail ? N * 2 : N,
    line = (r, y) => Array.from({ length: n }, (_, i) => circle(r, (i * 2 * Math.PI) / n, y, OFF));
  const edge = line(72.6, 0.12),
    middle = [OFF[0], 0.12, OFF[1]];
  // the inner circle of 27.4 m is mown lighter
  const inner = line(27.4, 0.12);
  edge.forEach((a, i) => {
    const k = (i + 1) % n;
    if (!detail) return tri(out, 'lawn', middle, a, edge[k], UP, grass);
    tri(out, 'lawn', middle, inner[i], inner[k], UP, mown);
    quad(out, 'lawn', inner[i], a, edge[k], inner[k], UP, grass);
  });
  if (detail > 1) {
    const [a, b] = [line(65.2, 0.16), line(65.5, 0.16)];
    a.forEach((p, i) => quad(out, 'lawn', p, a[(i + 1) % n], b[(i + 1) % n], b[i], UP, rope));
  }
  // the pitch and the strips beside it, north to south
  const F = frame(OFF[0], OFF[1], 0);
  slab(out, 'lawn', F, [-1.53, 1.53], [0.12, 0.17], [-11, 11], strip);
  if (detail > 1)
    for (const d of [-10.06, -8.84, 8.84, 10.06])
      slab(out, 'lawn', F, [-1.83, 1.83], [0.17, 0.21], [d - 0.05, d + 0.05], crease);
}

const FOOT = 1.35,
  TOP = 7.35,
  BACK = 8.35;
function bowl(out, detail) {
  const rows = [0, 6, 12][detail],
    n = N;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n,
      m = (a + b) / 2;
    const band = (slot, t0, t1, y0, y1, look, tint) =>
      quad(
        out,
        slot,
        ring(t0, a, y0),
        ring(t0, b, y0),
        ring(t1, b, y1),
        ring(t1, a, y1),
        look,
        tint,
      );
    band('concrete', 0, 0, -0.4, FOOT, outOf(m, -1), riser);
    // a walk along the field, then the steps
    band('concrete', 0, 0.09, FOOT, FOOT, UP, aisle);
    for (let r = 0; r < rows; r++) {
      const t0 = 0.09 + (0.82 * r) / rows,
        t1 = 0.09 + (0.82 * (r + 1)) / rows,
        y0 = FOOT + ((TOP - FOOT) * r) / rows,
        y1 = FOOT + ((TOP - FOOT) * (r + 1)) / rows;
      band('concrete', t0, t0, y0, y1, outOf(m, -1), riser);
      band('concrete', t0, t1, y1, y1, UP, step);
    }
    if (!detail) band('concrete', 0.09, 0.91, FOOT, TOP, UP, farStep);
    band('concrete', 0.91, 0.982, TOP, TOP, UP, aisle);
    band('wall', 0.982, 0.982, TOP, BACK, outOf(m, -1), plaster);
    band('wall', 0.982, 1, BACK, BACK, UP, cap);
    band('wall', 1, 1, -1.5, BACK, outOf(m), plaster);
    if (!detail) continue;
    // outside: a pier at each corner, a coping and a dark recess under the steps in each bay
    const w = 89.2 * Math.cos(Math.PI / n),
      half = 89.2 * Math.sin(Math.PI / n),
      F = frame(w * Math.sin(m), w * Math.cos(m), (m * 180) / Math.PI);
    slab(
      out,
      'wall',
      F,
      [-half - 0.02, half + 0.02],
      [BACK - 0.55, BACK + 0.12],
      [-0.34, 0.16],
      cap,
      'lr',
    );
    slab(out, 'wall', F, [-half, -half + 0.9], [-1.5, BACK - 0.55], [-0.1, 0.34], pier, 'btu');
    for (const s of [-3.35, 0.55, 4.45])
      panel(out, 'concrete', F, s - 1.35, s + 1.35, 0.02, 3.1, 0.04, recess);
    // stair aisles down the steps at every second corner
    if (i % 2 === 0) {
      const e = 0.62 / 80,
        p = (t, s, y) => ring(t, a + s * e, y);
      for (let r = 0; r < rows; r++) {
        const t0 = 0.09 + (0.82 * r) / rows,
          t1 = 0.09 + (0.82 * (r + 1)) / rows,
          y = FOOT + ((TOP - FOOT) * (r + 1)) / rows + 0.04;
        quad(
          out,
          'concrete',
          p(t0 - 0.004, -1, y),
          p(t0 - 0.004, 1, y),
          p(t1 - 0.004, 1, y),
          p(t1 - 0.004, -1, y),
          UP,
          aisle,
        );
        quad(
          out,
          'concrete',
          p(t0 - 0.004, -1, y - (TOP - FOOT) / rows),
          p(t0 - 0.004, 1, y - (TOP - FOOT) / rows),
          p(t0 - 0.004, 1, y),
          p(t0 - 0.004, -1, y),
          outOf(a, -1),
          aisle,
        );
      }
    }
  }
}

/** The plain roofed stand: a sheet roof on posts over the west part of the ring. */
function stand(out, detail) {
  const bays = 6,
    a0 = (28.5 - 3) * ((2 * Math.PI) / N),
    da = (2 * Math.PI) / N;
  const under = (t) => 11.7 + 1.1 * (1 - t),
    p = (t, a, y) => ring(t, a, y);
  for (let i = 0; i < bays; i++) {
    const a = a0 + i * da,
      b = a + da,
      m = (a + b) / 2;
    const q = (t0, t1, d0, d1, look, tint, slot = 'cover') =>
      quad(
        out,
        slot,
        p(t0, a, under(t0) + d0),
        p(t0, b, under(t0) + d0),
        p(t1, b, under(t1) + d1),
        p(t1, a, under(t1) + d1),
        look,
        tint,
      );
    q(0.3, 1.03, 0.32, 0.32, UP, sheet);
    q(0.3, 1.03, 0, 0, DOWN, steel);
    q(0.3, 0.3, 0, 0.32, outOf(m, -1), cap);
    q(1.03, 1.03, 0, 0.32, outOf(m), cap);
    if (i === 0 || i === bays - 1) {
      const e = i ? b : a,
        side = [Math.cos(e) * (i ? 1 : -1), 0, -Math.sin(e) * (i ? 1 : -1)];
      quad(
        out,
        'cover',
        p(0.3, e, under(0.3)),
        p(1.03, e, under(1.03)),
        p(1.03, e, under(1.03) + 0.32),
        p(0.3, e, under(0.3) + 0.32),
        side,
        cap,
      );
    }
  }
  for (let i = 0; i <= bays; i++)
    for (const [t, y] of [
      [0.42, FOOT],
      [0.955, TOP - 0.2],
    ]) {
      const a = a0 + i * da,
        c = p(t, a, 0),
        F = frame(c[0], c[2], (a * 180) / Math.PI);
      if (detail || i % 2 === 0)
        slab(out, 'wall', F, [-0.22, 0.22], [y, under(t) + 0.05], [-0.22, 0.22], cap, 'tu');
    }
}

function lights(out, detail) {
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) * Math.PI) / 3,
      [x, , z] = circle(91.4, a, 0),
      F = frame(x, z, (a * 180) / Math.PI + 180);
    if (detail) slab(out, 'concrete', F, [-1.1, 1.1], [-1.5, 0.8], [-1.1, 1.1], riser, 'u');
    lathe(
      out,
      'seat',
      [x, z],
      [
        [detail ? 0.55 : 0.75, detail ? 0.75 : -1.5],
        [detail ? 0.32 : 0.5, 34],
      ],
      detail > 1 ? 8 : 4,
      steel,
    );
    slab(out, 'seat', F, [-3.2, 3.2], [31.6, 36.4], [0.3, 0.75], steel, '');
    if (detail > 1)
      for (let r = 0; r < 4; r++)
        for (let k = 0; k < 6; k++)
          panel(
            out,
            'seat',
            F,
            -3 + k * 1.02,
            -3 + k * 1.02 + 0.86,
            31.8 + r * 1.14,
            31.8 + r * 1.14 + 0.92,
            0.79,
            lamp,
          );
    else panel(out, 'seat', F, -3, 3, 31.8, 36.2, 0.79, lamp);
  }
}

function stadium(out, detail) {
  field(out, detail);
  bowl(out, detail);
  stand(out, detail);
  lights(out, detail);
}

export const buildSkyline = (out) => stadium(out, 0);
export const buildDistrict = (out) => stadium(out, 1);
export const buildMaster = (out) => stadium(out, 2);
