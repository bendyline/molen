/**
 * Green Park Stadium, Kanpur: a cricket ground inside a broken ring of unlike stands. A tall stand with a
 * teal roof and a blue glass back wall in the north, older roofed stands with a white and a blue roof in the
 * west, painted terraces in the east, a black media block, a two-deck stand with striped seats in the
 * southeast and the players' pavilion between two pylons in the southwest.
 *
 * Model axes: +X east, +Z south, y 0 the ground of the field. The rings follow OpenStreetMap ways 611986415
 * and 665592716, the pavilion way 665592720. Heights, colors and the borders of the stands come from the open
 * photographs listed in reference-rights/open-review.md.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { fieldRing, outerRing } from './mapped-field-ring.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  seat: { graph: 'metal_painted', slot: 'trim', roughness: 0.7, metallic: 0.05 },
  sheet: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.7, metallic: 0.1 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'stadium glass',
    slot: 'window',
    roughness: 0.24,
    metallic: 0,
  },
  lawn: {
    localRef: 'palette:#ffffff',
    name: 'matte cricket field',
    slot: 'foundation',
    roughness: 0.98,
    metallic: 0,
  },
};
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

const cream = rgb('d8d2c0'),
  plain = rgb('c9c2b2'),
  white = rgb('e4e2da'),
  shade = rgb('6f6b64'),
  dark = rgb('2f3134'),
  step = rgb('b9b4a8'),
  riser = rgb('99948a'),
  rail = rgb('dfe1de'),
  steel = rgb('aeb4b6'),
  truss = rgb('2c3a4c'),
  lamp = rgb('eceee8');
const teal = rgb('4f9a92'),
  lip = rgb('8fbcc0'),
  tealWall = rgb('2c6c8e'),
  tealLine = rgb('5f9bb4'),
  navySeat = rgb('2e4590'),
  skySeat = rgb('4b86bf');
const whiteRoof = rgb('d6d2c8'),
  blueRoof = rgb('a4b8c6'),
  greenBand = rgb('a9c0ae');
const grass = rgb('75904a'),
  mown = rgb('7f9a50'),
  square = rgb('93a45c'),
  strip = rgb('bfb184');
const YELLOW = rgb('d9c06c'),
  RED = rgb('b9565a'),
  GREEN = rgb('74a588'),
  SAND = rgb('c3b48f'),
  ROSE = rgb('c79a86'),
  CYAN = rgb('4fa0b8'),
  AQUA = rgb('58a996'),
  GREY = rgb('b3ada0');

/** Distance from the middle to a mapped line in direction `a` (degrees, 0 east, 90 south). */
function reach(ring, a) {
  const x = Math.cos(a * DEG),
    z = Math.sin(a * DEG);
  let far = 0;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length],
      dx = bx - ax,
      dz = bz - az,
      den = x * dz - z * dx;
    if (Math.abs(den) < 1e-9) return;
    const t = (ax * z - az * x) / den,
      r = (ax * dz - az * dx) / den;
    if (t >= -1e-6 && t <= 1 + 1e-6) far = Math.max(far, r);
  });
  return far;
}
/** The mapped lines have few corners; a mean over some degrees gives the curve of the stands. */
const mean = (ring, a, w) =>
  [-1, -0.5, 0, 0.5, 1].reduce((s, k) => s + reach(ring, a + k * w), 0) / 5;
const memo = new Map();
const radii = (a) => {
  const k = a.toFixed(3);
  if (!memo.has(k)) memo.set(k, [mean(fieldRing, a, 7), mean(outerRing, a, 3)]);
  return memo.get(k);
};
/**
 * A stand between two directions. `inner` and `outer` give its ends at the field and at the back, because the
 * ends are not all radial; t runs from 0 at the field to 1 at the outer line, u along the stand.
 */
const stand = (inner, outer, n) => ({ inner, outer, n });
const mix = (a, b, t) => a + (b - a) * t;
function spot(S, u, t, y) {
  const a = mix(mix(S.inner[0], S.inner[1], u), mix(S.outer[0], S.outer[1], u), t),
    [i, o] = S.rim ? S.rim(a) : radii(a),
    r = mix(i, o, t);
  return [r * Math.cos(a * DEG), y, r * Math.sin(a * DEG)];
}
/** Direction at u along the stand: 'out' of the ring, 'in' to the field, 'left' and 'right' along it. */
function way(S, u, side) {
  if (side === 'up') return UP;
  if (side === 'down') return DOWN;
  const a = mix((S.inner[0] + S.outer[0]) / 2, (S.inner[1] + S.outer[1]) / 2, u) * DEG,
    o = [Math.cos(a), 0, Math.sin(a)];
  return side === 'out'
    ? o
    : side === 'in'
      ? neg(o)
      : side === 'right'
        ? [-o[2], 0, o[0]]
        : [o[2], 0, -o[0]];
}
/** A strip along the stand between two profile points [t, y]; `side` names where it is seen from. */
function band(out, slot, S, p, q, side, tint, u0 = 0, u1 = 1) {
  const n = Math.max(1, Math.round(S.n * (u1 - u0)));
  for (let i = 0; i < n; i++) {
    const a = mix(u0, u1, i / n),
      b = mix(u0, u1, (i + 1) / n),
      w = way(S, (a + b) / 2, side.split(' ')[0]),
      v = side.includes(' ') ? w.map((k, j) => k + way(S, (a + b) / 2, side.split(' ')[1])[j]) : w;
    quad(
      out,
      slot,
      spot(S, a, ...p),
      spot(S, b, ...p),
      spot(S, b, ...q),
      spot(S, a, ...q),
      v,
      tint,
    );
  }
}
/** A cross wall of the stand: a polygon of [t, y] at u. */
function cheek(out, slot, S, u, line, side, tint) {
  for (const t of clip(line))
    tri(out, slot, ...t.map((p) => spot(S, u, ...p)), way(S, u, side), tint);
}
/** Rows of steps from [t0, y0] to [t1, y1]; one slope when there are no rows. */
function rows(out, S, count, [t0, y0], [t1, y1], tint, u0 = 0, u1 = 1) {
  if (!count)
    return band(
      out,
      'seat',
      S,
      [t0, y0],
      [t1, y1],
      'up',
      tint.map((c) => c * 0.93),
      u0,
      u1,
    );
  for (let r = 0; r < count; r++) {
    const a = r / count,
      b = (r + 1) / count,
      t = mix(t0, t1, a),
      y = mix(y0, y1, b);
    band(
      out,
      'seat',
      S,
      [t, mix(y0, y1, a)],
      [t, y],
      'in',
      tint.map((c) => c * 0.8),
      u0,
      u1,
    );
    band(out, 'seat', S, [t, y], [mix(t0, t1, b), y], 'up', tint, u0, u1);
  }
}
/** A frame on the chord of the stand between two u at depth t, looking out of the ring or to the field. */
function chord(S, u0, u1, t, inward = false) {
  const a = spot(S, u0, t, 0),
    b = spot(S, u1, t, 0),
    n = [b[2] - a[2], 0, a[0] - b[0]],
    k = n[0] * a[0] + n[2] * a[2] > 0 !== inward ? 1 : -1,
    F = frame((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, Math.atan2(n[0] * k, n[2] * k) / DEG);
  return { F, half: Math.hypot(b[0] - a[0], b[2] - a[2]) / 2 };
}
const FOOT = -1.5;

function field(out, detail) {
  const n = [12, 36, 72][detail],
    p = (k, i) => {
      const a = (i * 360) / n,
        r = radii(a)[0] * k;
      return [r * Math.cos(a * DEG), 0.1, r * Math.sin(a * DEG)];
    };
  for (let i = 0; i < n; i++) {
    if (!detail) {
      tri(out, 'lawn', [0, 0.1, 0], p(1.004, i), p(1.004, i + 1), UP, grass);
      continue;
    }
    // the inner circle of 30 yards is mown lighter
    const c = [i, i + 1].map((k) => [
      27.4 * Math.cos((k * 2 * Math.PI) / n),
      0.1,
      27.4 * Math.sin((k * 2 * Math.PI) / n),
    ]);
    tri(out, 'lawn', [0, 0.1, 0], c[0], c[1], UP, mown);
    quad(out, 'lawn', c[0], p(1.004, i), p(1.004, i + 1), c[1], UP, grass);
  }
  const F = frame(0, 0, 0);
  if (detail) slab(out, 'lawn', F, [-13, 13], [0.1, 0.13], [-11.5, 11.5], square);
  slab(out, 'lawn', F, [-1.6, 1.6], [0.1, 0.17], [-11, 11], strip);
}

/** An open painted terrace on solid ground: front wall, steps, walk and back wall. */
function terrace(out, detail, S, depth, top, colors, count, ends = [true, true]) {
  const c = [0, Math.ceil(count / 3), count][detail],
    t0 = 0.05,
    y0 = 1.3;
  band(out, 'concrete', S, [0, FOOT], [0, y0], 'in', cream);
  band(out, 'concrete', S, [0, y0], [t0, y0], 'up', step);
  let from = 0;
  for (const [to, tint] of colors) {
    rows(out, S, c, [t0, y0], [depth, top], tint, from, to);
    from = to;
  }
  band(out, 'concrete', S, [depth, top], [depth + 0.07, top], 'up', step);
  if (detail) {
    band(out, 'wall', S, [depth + 0.07, top], [depth + 0.07, top + 1], 'in', cream);
    band(out, 'wall', S, [depth + 0.07, top + 1], [depth + 0.08, top + 1], 'up', cream);
    band(out, 'wall', S, [depth + 0.08, FOOT], [depth + 0.08, top + 1], 'out', plain);
  } else band(out, 'wall', S, [depth + 0.07, FOOT], [depth + 0.07, top], 'out', plain);
  const back = depth + (detail ? 0.08 : 0.07),
    line = [
      [0, FOOT],
      [0, y0],
      [t0, y0],
      [depth, top],
      ...(detail
        ? [
            [depth + 0.07, top],
            [depth + 0.07, top + 1],
            [back, top + 1],
          ]
        : [[back, top]]),
      [back, FOOT],
    ];
  ends.forEach((e, i) => e && cheek(out, 'wall', S, i, line, i ? 'right' : 'left', plain));
}

/** Two decks with striped seats: low steps at the field, a raking upper deck on frames behind them. */
function southeast(out, detail) {
  const S = stand([40, 96.5], [41, 97], [6, 9, 18][detail]),
    c = [0, 3, 11][detail];
  const at0 = 0.3,
    lowTop = 3.4;
  band(out, 'concrete', S, [0, FOOT], [0, 1.2], 'in', cream);
  if (detail) {
    band(out, 'concrete', S, [0, 1.2], [0.05, 1.2], 'up', step);
    let from = 0;
    for (const [to, tint] of [
      [2 / 9, SAND],
      [4 / 9, RED],
      [5 / 9, AQUA],
      [7 / 9, ROSE],
      [1, SAND],
    ]) {
      rows(out, S, detail > 1 ? 4 : 0, [0.05, 1.2], [at0, lowTop], tint, from, to);
      from = to;
    }
  } else band(out, 'concrete', S, [0, 1.2], [at0, lowTop], 'up', ROSE);
  band(out, 'concrete', S, [at0, lowTop], [0.5, lowTop], 'up', step);
  band(out, 'wall', S, [0.5, lowTop], [0.5, 9.3], 'in', dark);
  // the upper deck: green rail in front, seats in six stripes, parapet behind
  const f = [0.29, 8],
    b = [0.93, 16.2];
  band(out, 'seat', S, [f[0], f[1] - 0.9], [f[0], f[1] + 0.8], 'in', rgb('5f8f78'));
  if (detail) band(out, 'seat', S, [f[0], f[1] + 0.8], [f[0] + 0.012, f[1] + 0.8], 'up', rail);
  if (detail) band(out, 'seat', S, [f[0] + 0.012, f[1]], [f[0] + 0.012, f[1] + 0.8], 'out', rail);
  if (detail) band(out, 'concrete', S, [f[0] + 0.012, f[1]], [f[0] + 0.05, f[1]], 'up', step);
  const s0 = detail ? [f[0] + 0.05, f[1]] : [f[0], f[1] + 0.8];
  let from = 0;
  const stripes = detail
    ? [
        [3 / 18, YELLOW],
        [5 / 18, RED],
        [8 / 18, GREEN],
        [10 / 18, YELLOW],
        [13 / 18, RED],
        [1, rgb('bdb58f')],
      ]
    : [
        [1 / 6, YELLOW],
        [2 / 6, RED],
        [3 / 6, GREEN],
        [4 / 6, YELLOW],
        [5 / 6, RED],
        [1, rgb('bdb58f')],
      ];
  for (const [to, tint] of stripes) {
    const at1 = Math.round(to * S.n) / S.n;
    rows(out, S, c, s0, b, tint, from, at1);
    from = at1;
  }
  band(out, 'concrete', S, b, [0.985, b[1]], 'up', step);
  if (detail) band(out, 'wall', S, [0.985, b[1]], [0.985, 17.2], 'in', cream);
  band(out, 'wall', S, [0.985, detail ? 17.2 : b[1]], [1, detail ? 17.2 : b[1]], 'up', cream);
  // the raking underside and the back wall
  band(out, 'concrete', S, [f[0], f[1] - 0.9], [0.5, 9.3], 'down', shade);
  const roofline = detail ? 17.2 : b[1];
  if (detail < 2) band(out, 'wall', S, [1, FOOT], [1, roofline], 'out', plain);
  if (detail === 1)
    for (const [y0, y1] of [
      [1, 4.4],
      [6.2, 9.4],
      [11.2, 14.2],
    ])
      for (let i = 0; i < 9; i++) {
        const { F, half } = chord(S, i / 9, (i + 1) / 9, 1);
        panel(out, 'glass', F, -half * 0.72, half * 0.72, y0, y1, 0.12, dark);
      }
  if (detail > 1)
    for (let i = 0; i < 18; i++) {
      const { F, half } = chord(S, i / 18, (i + 1) / 18, 1);
      let y = FOOT;
      for (const [sill, spring, top] of [
        [1, 4.4, 5.6],
        [6.2, 9.4, 10.6],
        [11.2, 14.2, roofline],
      ]) {
        wall(out, 'wall', F, -half, half, y, top, 0, plain, [
          {
            s: 0,
            half: half - 0.75,
            sill,
            spring,
            depth: 0.7,
            back: ['glass', dark],
            side: ['wall', cream],
          },
        ]);
        y = top;
      }
      for (const h of [5.5, 10.5])
        slab(out, 'wall', F, [-half, half], [h, h + 0.5], [0, 0.3], cream, 'blr');
    }
  // open ends: a plain wall in the outline of the deck, a cream raking beam and dark bays
  for (const [u, side] of [
    [0, 'left'],
    [1, 'right'],
  ]) {
    const crest = detail
      ? [
          [f[0] + 0.012, f[1] + 0.8],
          [f[0] + 0.012, f[1]],
          s0,
          b,
          [0.985, b[1]],
          [0.985, 17.2],
          [1, 17.2],
        ]
      : [b, [1, b[1]]];
    cheek(
      out,
      'wall',
      S,
      u,
      [[f[0], f[1] - 0.9], [f[0], f[1] + 0.8], ...crest, [1, FOOT], [0.5, FOOT], [0.5, 9.3]],
      side,
      plain,
    );
    cheek(
      out,
      'concrete',
      S,
      u,
      [
        [0, FOOT],
        [0, 1.2],
        ...(detail ? [[0.05, 1.2]] : []),
        [at0, lowTop],
        [0.5, lowTop],
        [0.5, FOOT],
      ],
      side,
      plain,
    );
    if (detail < 2) continue;
    const e = u + 0.002 * (u ? 1 : -1);
    cheek(
      out,
      'wall',
      S,
      e,
      [
        [f[0] + 0.02, 7.5],
        [f[0] + 0.02, 8.4],
        [0.98, 17],
        [0.98, 15.7],
      ],
      side,
      cream,
    );
    cheek(
      out,
      'glass',
      S,
      e,
      [
        [0.62, 5.8],
        [0.62, 8.6],
        [0.92, 11.8],
        [0.92, 5.8],
      ],
      side,
      dark,
    );
    cheek(
      out,
      'glass',
      S,
      e,
      [
        [0.62, 0.6],
        [0.62, 4],
        [0.92, 4],
        [0.92, 0.6],
      ],
      side,
      dark,
    );
  }
  if (detail > 1)
    for (let i = 0; i <= 9; i++) {
      const p = spot(S, mix(0.006, 0.994, i / 9), 0.37, 0),
        F = frame(p[0], p[2], 0);
      lathe(
        out,
        'wall',
        [F.o[0], F.o[2]],
        [
          [0.35, lowTop],
          [0.35, 8],
        ],
        6,
        cream,
      );
    }
}

/** The two older roofed stands: a lower and an upper deck, a pale parapet outside, a sheet roof on dark trusses. */
function west(out, detail, S, o) {
  const c = [0, 3, 8][detail],
    W = o.back,
    top = 14.5;
  band(out, 'concrete', S, [0, FOOT], [0, 1.2], 'in', cream);
  band(out, 'concrete', S, [0, 1.2], [0.05, 1.2], 'up', step);
  rows(out, S, c, [0.05, 1.2], [0.42, 4.6], o.low);
  band(out, 'concrete', S, [0.42, 4.6], [0.47, 4.6], 'up', step);
  band(out, 'glass', S, [0.47, 4.6], [0.47, 7.4], 'in', dark);
  rows(out, S, c, [0.47, 7.4], [detail ? W - 0.06 : W, 12.4], o.high);
  if (detail) {
    band(out, 'concrete', S, [W - 0.06, 12.4], [W - 0.015, 12.4], 'up', step);
    band(out, 'wall', S, [W - 0.015, 12.4], [W - 0.015, top], 'in', cream);
    band(out, 'wall', S, [W - 0.015, top], [W, top], 'up', cream);
  } else band(out, 'wall', S, [W, 12.4], [W, top], 'in', cream);
  // roof: sheet on top, dark trusses at both long edges
  const R = o.roof,
    r0 = 0.02,
    r1 = W + 0.05;
  band(out, 'sheet', S, [r0, R + 0.35], [r1, R], 'up', o.tint);
  band(out, 'sheet', S, [r0, R - 0.15], [r1, R - 0.5], 'down', shade);
  for (const [t, y, side] of [
    [r0, R + 0.35, 'in'],
    [r1, R, 'out'],
  ]) {
    band(out, 'sheet', S, [t, y - 0.5], [t, y], side, o.edge);
    if (!detail) continue;
    const q = t + (side === 'in' ? 0.012 : -0.012);
    band(out, 'seat', S, [q, y - 1.3], [q, y - 0.5], side, truss);
    band(out, 'seat', S, [q, y - 1.3], [q, y - 0.5], side === 'in' ? 'out' : 'in', truss);
  }
  for (const [u, side] of [
    [0, 'left'],
    [1, 'right'],
  ]) {
    cheek(
      out,
      'sheet',
      S,
      u,
      [
        [r0, R - 0.15],
        [r0, R + 0.35],
        [r1, R],
        [r1, R - 0.5],
      ],
      side,
      o.edge,
    );
    cheek(
      out,
      'wall',
      S,
      u,
      [
        [0, FOOT],
        [0, 1.2],
        [0.05, 1.2],
        [0.42, 4.6],
        [0.47, 4.6],
        [0.47, 7.4],
        ...(detail
          ? [
              [W - 0.06, 12.4],
              [W - 0.015, 12.4],
              [W - 0.015, top],
            ]
          : [[W, 12.4]]),
        [W, top],
        [W, FOOT],
      ],
      side,
      cream,
    );
  }
  // posts
  const m = o.posts;
  for (let i = 0; i <= m; i++) {
    if (!detail) break;
    for (const [t, y] of [
      [0.07, 1.2],
      [W - 0.04, 12.4],
    ]) {
      const p = spot(S, mix(0.012, 0.988, i / m), t, 0),
        F = frame(p[0], p[2], -Math.atan2(p[2], p[0]) / DEG + 90);
      slab(out, 'seat', F, [-0.22, 0.22], [y, R - 0.2], [-0.22, 0.22], truss, 'tu');
    }
  }
  // outer wall
  if (detail < 2) band(out, 'wall', S, [W, FOOT], [W, top], 'out', detail ? cream : rgb('aca79b'));
  if (!detail) return;
  for (let i = 0; i < o.bays; i++) {
    const { F, half } = chord(S, i / o.bays, (i + 1) / o.bays, W);
    if (detail < 2) {
      panel(out, 'glass', F, -half * 0.88, half * 0.88, 8.6, 11.2, 0.1, dark);
      if (!o.annex)
        for (const [y0, y1] of [
          [0.5, 3.4],
          [5, 6.8],
        ])
          panel(out, 'glass', F, -half * 0.7, half * 0.7, y0, y1, 0.1, shade);
      continue;
    }
    if (!o.annex) {
      wall(out, 'wall', F, -half, half, FOOT, 4.4, 0, cream, [
        {
          s: 0,
          half: half - 0.45,
          sill: 0.3,
          spring: 3.7,
          depth: 0.5,
          back: ['seat', rgb('9fa3a3')],
        },
      ]);
      wall(
        out,
        'wall',
        F,
        -half,
        half,
        4.4,
        8.2,
        0,
        cream,
        [-1, 1].map((k) => ({
          s: k * half * 0.45,
          half: half * 0.34,
          sill: 5.2,
          spring: 7,
          depth: 0.25,
          back: ['glass', dark],
        })),
      );
    }
    wall(out, 'wall', F, -half, half, o.annex ? 6 : 8.2, 11.6, 0, cream, [
      { s: 0, half: half - 0.3, sill: 8.7, spring: 11.3, depth: 1.4, back: ['glass', dark] },
    ]);
    slab(out, 'wall', F, [-half, half], [11.6, top + 0.12], [0, 0.45], o.band, 'blr');
    slab(
      out,
      'wall',
      F,
      [-half - 0.22, -half + 0.22],
      [o.annex ? 9.5 : FOOT, 11.6],
      [0, 0.4],
      cream,
      'btu',
    );
    slab(out, 'wall', F, [-half, half], [8.1, 8.5], [0, 0.5], cream, 'blr');
  }
}
/** The service block along the foot of the white stand: three rows of windows between pale green bands. */
function annex(out, detail, S, W) {
  const A = { ...S, n: Math.max(2, Math.round(S.n / 2)) },
    t = 1.03,
    top = 9.4;
  band(out, 'concrete', A, [W - 0.01, top], [t, top], 'up', step);
  for (const [u, side] of [
    [0, 'left'],
    [1, 'right'],
  ])
    cheek(
      out,
      'wall',
      A,
      u,
      [
        [W - 0.01, FOOT],
        [W - 0.01, top],
        [t, top],
        [t, FOOT],
      ],
      side,
      cream,
    );
  const n = A.n;
  for (let i = 0; i < n; i++) {
    const { F, half } = chord(A, i / n, (i + 1) / n, t);
    if (detail < 2) {
      panel(out, 'wall', F, -half, half, FOOT, top, 0, detail ? cream : rgb('b7b5a8'));
      if (detail)
        for (const y of [0.9, 4, 7])
          panel(out, 'glass', F, -half * 0.9, half * 0.9, y + 0.2, y + 1.4, 0.08, shade);
      continue;
    }
    const k = 4;
    for (const [y0, y1] of [
      [FOOT, 3.2],
      [3.2, 6.3],
      [6.3, top],
    ])
      wall(
        out,
        'wall',
        F,
        -half,
        half,
        y0,
        y1,
        0,
        cream,
        Array.from({ length: k }, (_, j) => ({
          s: half * ((2 * j + 1) / k - 1),
          half: (half / k) * 0.62,
          sill: y1 - 2.2,
          spring: y1 - 0.8,
          depth: 0.3,
          back: ['glass', dark],
        })),
      );
    for (const y of [3.1, 6.2, 9.1])
      slab(out, 'wall', F, [-half, half], [y - 0.35, y + 0.35], [0, 0.35], greenBand, 'blr');
  }
}

/** The north stand: blue decks under a deep teal roof that curls over a wall of blue glass. */
function north(out, detail) {
  const S = stand([249, 321], [244.5, 328], [7, 14, 24][detail]),
    c = [0, 4, 9][detail];
  band(out, 'concrete', S, [0, FOOT], [0, 1.3], 'in', cream);
  band(out, 'concrete', S, [0, 1.3], [0.04, 1.3], 'up', step);
  rows(out, S, c, [0.04, 1.3], [0.34, 5.6], skySeat);
  band(out, 'concrete', S, [0.34, 5.6], [0.4, 5.6], 'up', step);
  band(out, 'glass', S, [0.4, 5.6], [0.4, 8.6], 'in', dark);
  if (detail) band(out, 'wall', S, [0.397, 8], [0.397, 9.1], 'in', rail);
  if (detail) band(out, 'wall', S, [0.397, 9.1], [0.41, 9.1], 'up', rail);
  rows(out, S, c, [detail ? 0.41 : 0.4, 8.6], [0.93, 18.6], navySeat);
  band(out, 'concrete', S, [0.93, 18.6], [0.985, 18.6], 'up', step);
  band(out, 'wall', S, [0.985, 18.6], [0.985, 21.6], 'in', tealLine);
  // the wall of blue glass with light ribs
  band(out, 'wall', S, [1, FOOT], [1, 1.2], 'out', plain);
  band(out, 'glass', S, [1, 1.2], [1, 21.6], 'out', detail ? tealWall : rgb('35738f'));
  if (detail) {
    const n = detail > 1 ? 36 : 12;
    for (let i = 0; i <= n; i++) {
      const p = spot(S, i / n, 1, 0),
        F = frame(p[0], p[2], -Math.atan2(p[2], p[0]) / DEG + 90);
      if (detail > 1)
        slab(out, 'seat', F, [-0.12, 0.12], [1.2, 21.6], [-0.15, 0.22], tealLine, 'btu');
      else panel(out, 'seat', F, -0.3, 0.3, 1.2, 21.6, 0.15, tealLine);
    }
    if (detail > 1)
      for (const y of [7.8, 14.6])
        band(out, 'seat', { ...S }, [1.004, y], [1.004, y + 0.3], 'out', tealLine);
  }
  // roof section from the field edge over the crown to the curled lip and back
  const skin = detail
    ? [
        [0.01, 25.2, teal],
        [0.35, 25.5, teal],
        [0.7, 25.1, teal],
        [0.93, 24.2, teal],
        [0.99, 23.4, lip],
        [1.02, 22.3, lip],
        [1.012, 21.3, lip],
      ]
    : [
        [0.01, 25.2, teal],
        [0.6, 25.3, teal],
        [0.96, 24, teal],
        [1.02, 21.4, lip],
      ];
  for (let i = 0; i + 1 < skin.length; i++) {
    const [a, b] = [skin[i], skin[i + 1]];
    band(out, 'sheet', S, [a[0], a[1]], [b[0], b[1]], b[1] < 24 ? 'out up' : 'up', b[2]);
  }
  const last = skin[skin.length - 1];
  band(out, 'sheet', S, [0.01, 24.5], [0.01, 25.2], 'in', lip);
  band(out, 'sheet', S, [0.01, 24.5], [0.985, 21.6], 'down', shade);
  band(out, 'sheet', S, [0.985, 21.6], [last[0], last[1]], 'down', shade);
  for (const [u, side] of [
    [0, 'left'],
    [1, 'right'],
  ]) {
    cheek(
      out,
      'sheet',
      S,
      u,
      [[0.01, 24.5], ...skin.map(([t, y]) => [t, y]), [0.985, 21.6]],
      side,
      lip,
    );
    const seat = [
      [0, FOOT],
      [0, 1.3],
      [0.04, 1.3],
      [0.34, 5.6],
      [0.4, 5.6],
      ...(detail
        ? [
            [0.397, 8],
            [0.397, 9.1],
            [0.41, 9.1],
            [0.41, 8.6],
          ]
        : [[0.4, 8.6]]),
      [0.93, 18.6],
      [0.985, 18.6],
      [0.985, 21.6],
      [1, 21.6],
      [1, FOOT],
    ];
    cheek(out, 'wall', S, u, seat, side, white);
    if (detail > 1) {
      const e = u + 0.0015 * (u ? 1 : -1);
      cheek(
        out,
        'seat',
        S,
        e,
        [
          [0.93, 0],
          [0.93, 18.2],
          [0.995, 18.2],
          [0.995, 0],
        ],
        side,
        lip,
      );
      cheek(
        out,
        'glass',
        S,
        e,
        [
          [0.62, 1],
          [0.62, 10.4],
          [0.72, 12.4],
          [0.72, 1],
        ],
        side,
        dark,
      );
    }
  }
  // posts that carry the roof, on the edge of the upper deck
  const m = [2, 8, 8][detail];
  for (let i = 0; i <= m; i++) {
    const p = spot(S, mix(0.01, 0.99, i / m), 0.385, 0);
    lathe(
      out,
      'wall',
      [p[0], p[2]],
      [
        [0.32, 5.6],
        [0.32, 23.6],
      ],
      detail > 1 ? 8 : 4,
      white,
    );
    if (detail < 2) continue;
    // raking struts from the post head
    const q = spot(S, mix(0.01, 0.99, i / m), 0.12, 24.1),
      h = [p[0], 20.5, p[2]],
      w = way(S, i / m, 'right').map((k) => k * 0.14);
    for (const k of [1, -1])
      quad(
        out,
        'wall',
        h,
        q,
        [q[0], q[1] - 0.35, q[2]],
        [h[0], h[1] - 0.45, h[2]],
        w.map((v) => v * k),
        white,
      );
  }
}

/** Media block: steps in front, a black box with a white portal above, white top floor. */
function media(out, detail) {
  const S = stand([25.6, 39.4], [25.6, 39.6], [2, 4, 6][detail]),
    B = { ...S, n: 1 };
  band(out, 'concrete', S, [0, FOOT], [0, 1.2], 'in', cream);
  const c = [0, 2, 5][detail];
  rows(out, S, c, [0, 1.2], [0.36, 4.8], ROSE, 0, detail ? 4 / 6 : 0.5);
  rows(out, S, c, [0, 1.2], [0.36, 4.8], rgb('86adc4'), detail ? 4 / 6 : 0.5, 1);
  for (const [u, side] of [
    [0, 'left'],
    [1, 'right'],
  ])
    cheek(
      out,
      'concrete',
      S,
      u,
      [
        [0, FOOT],
        [0, 1.2],
        [0.36, 4.8],
        [0.36, FOOT],
      ],
      side,
      plain,
    );
  const box = (t0, t1, y0, y1, tint, slot = 'wall', under = false) => {
    band(out, slot, B, [t0, y0], [t0, y1], 'in', tint);
    band(out, slot, B, [t1, y0], [t1, y1], 'out', tint);
    for (const [u, side] of [
      [0, 'left'],
      [1, 'right'],
    ])
      cheek(
        out,
        slot,
        B,
        u,
        [
          [t0, y0],
          [t0, y1],
          [t1, y1],
          [t1, y0],
        ],
        side,
        tint,
      );
    band(out, slot, B, [t0, y1], [t1, y1], 'up', tint);
    if (under) band(out, slot, B, [t0, y0], [t1, y0], 'down', tint);
  };
  box(0.36, 0.95, FOOT, 8.2, cream);
  box(0.3, 0.97, 8.2, 14.6, rgb('35383d'), 'seat', true);
  box(0.28, 0.99, 14.6, 16.9, white, 'wall', true);
  if (!detail) return;
  const { F, half } = chord(B, 0, 1, 0.3, true),
    T = chord(B, 0, 1, 0.28, true),
    L = chord(B, 0, 1, 0.36, true),
    O = chord(B, 0, 1, 0.99);
  panel(out, 'glass', L.F, -half * 0.86, half * 0.86, 5.4, 7.7, 0.08, dark);
  // white portal with dark glass in the black box
  for (const s of [-5.2, -1.8, 1.8, 5.2])
    slab(out, 'wall', F, [s - 0.22, s + 0.22], [8.4, 12.2], [0, 0.35], white, 'b');
  slab(out, 'wall', F, [-5.42, 5.42], [12.2, 12.7], [0, 0.4], white, 'b');
  panel(out, 'glass', F, -5, 5, 8.6, 12.2, 0.06, rgb('4c6270'));
  const w = detail > 1 ? 6 : 3;
  for (const [G, d] of [
    [T, 0.06],
    [O, 0.06],
  ])
    for (let i = 0; i < w; i++) {
      const s = G.half * ((2 * i + 1) / w - 1);
      panel(
        out,
        'glass',
        G.F,
        s - (G.half / w) * 0.72,
        s + (G.half / w) * 0.72,
        15.1,
        16.3,
        d,
        dark,
      );
    }
  const G = chord(B, 0, 1, 0.95);
  for (const y of [1, 4.6])
    for (let i = 0; i < w; i++) {
      const s = G.half * ((2 * i + 1) / w - 1);
      panel(
        out,
        'glass',
        G.F,
        s - (G.half / w) * 0.6,
        s + (G.half / w) * 0.6,
        y,
        y + 2,
        0.06,
        dark,
      );
    }
}

/** Letters as lines in a box of 1 by 1. */
const GLYPH = {
  G: [
    [0.95, 0.85, 0.1, 0.92],
    [0.1, 0.95, 0.1, 0.05],
    [0.1, 0.08, 0.92, 0.08],
    [0.9, 0.05, 0.9, 0.5],
    [0.9, 0.46, 0.5, 0.46],
  ],
  R: [
    [0.1, 0, 0.1, 1],
    [0.1, 0.92, 0.85, 0.92],
    [0.85, 0.95, 0.85, 0.45],
    [0.85, 0.48, 0.1, 0.48],
    [0.45, 0.48, 0.9, 0],
  ],
  E: [
    [0.1, 0, 0.1, 1],
    [0.1, 0.92, 0.95, 0.92],
    [0.1, 0.5, 0.8, 0.5],
    [0.1, 0.08, 0.95, 0.08],
  ],
  N: [
    [0.1, 0, 0.1, 1],
    [0.1, 1, 0.9, 0],
    [0.9, 0, 0.9, 1],
  ],
  P: [
    [0.1, 0, 0.1, 1],
    [0.1, 0.92, 0.85, 0.92],
    [0.85, 0.95, 0.85, 0.42],
    [0.85, 0.45, 0.1, 0.45],
  ],
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.22, 0.34, 0.78, 0.34],
  ],
  K: [
    [0.1, 0, 0.1, 1],
    [0.1, 0.4, 0.95, 1],
    [0.38, 0.6, 0.95, 0],
  ],
  U: [
    [0.1, 1, 0.1, 0.05],
    [0.1, 0.08, 0.9, 0.08],
    [0.9, 0.05, 0.9, 1],
  ],
};
function lettering(out, F, text, s0, h0, size, pitch, d, tint) {
  [...text].forEach((g, i) =>
    (GLYPH[g] ?? []).forEach(([a, b, c, e]) => {
      const p = [s0 + i * pitch + a * size * 0.8, h0 + b * size],
        q = [s0 + i * pitch + c * size * 0.8, h0 + e * size],
        k = 0.055 / Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = [(p[1] - q[1]) * k, (q[0] - p[0]) * k];
      quad(
        out,
        'seat',
        at(F, p[0] + n[0], p[1] + n[1], d),
        at(F, q[0] + n[0], q[1] + n[1], d),
        at(F, q[0] - n[0], q[1] - n[1], d),
        at(F, p[0] - n[0], p[1] - n[1], d),
        F.n,
        tint,
      );
    }),
  );
}

/** The players' pavilion: colored panels to the road, glazed rooms, seats and a roof between two pylons to the field. */
function pavilion(out, detail) {
  const F = frame(-103.365, 40.545, -62.15),
    X = 27.3,
    D = 7.9,
    Y = 19,
    pale = rgb('9fb0aa'),
    maroon = rgb('7d4143'),
    lemon = rgb('ddd6a4'),
    black = rgb('34332f'),
    mint = rgb('46737c');
  // the block along the road
  if (detail < 2) panel(out, 'wall', F, -X, X, FOOT, Y, 0, detail ? pale : rgb('a3a295'));
  else {
    wall(out, 'wall', F, -X, X, FOOT, 13.9, 0, pale, []);
    wall(
      out,
      'wall',
      F,
      -X,
      X,
      13.9,
      Y,
      0,
      white,
      [-22.8, -16.2, -9.6, 9.6, 16.2, 22.8].map((s) => ({
        s,
        half: 2.6,
        sill: 14.7,
        spring: 17.4,
        depth: 1.1,
        back: ['glass', dark],
      })),
    );
  }
  if (detail) {
    const strips = [
      [-26.2, -21.6, mint],
      [-21.2, -18.6, white],
      [-18.4, -16.6, black],
      [-16.2, -11.2, lemon],
      [-10.9, -9, black],
      [-8.7, -6, white],
      [5.6, 9, mint],
      [9.3, 11, black],
      [11.3, 13.1, white],
      [13.4, 15.2, black],
      [15.5, 20, lemon],
      [20.3, 22.1, black],
      [22.4, 25, white],
    ];
    for (const [a, b, tint] of strips) {
      const slot = tint === black || tint === mint ? 'glass' : 'wall',
        low = tint === mint ? 0.4 : 4.6;
      if (detail > 1 && slot === 'wall')
        slab(out, slot, F, [a, b], [low, 13.3], [0, 0.18], tint, 'b');
      else panel(out, slot, F, a, b, low, 13.3, 0.06, tint);
    }
    if (detail < 2)
      for (const s of [-22.8, -16.2, -9.6, 9.6, 16.2, 22.8])
        panel(out, 'glass', F, s - 2.6, s + 2.6, 14.7, 17.4, 0.06, dark);
    for (const [a, b] of [
      [-20.6, -7],
      [10.4, 24.6],
    ]) {
      panel(out, 'glass', F, a, b, 1, 3.4, 0.06, dark);
      if (detail > 1)
        for (let s = a + 2.2; s < b - 1; s += 2.4)
          panel(out, 'wall', F, s - 0.15, s + 0.15, 1, 3.4, 0.1, white);
    }
    if (detail > 1)
      for (const [a, b] of [
        [-X, -5.4],
        [5.5, X],
      ])
        slab(out, 'wall', F, [a, b], [13.4, 13.9], [0, 0.35], white, 'b');
  }
  // the middle: two maroon fins with glazed landings between them
  for (const s of [-4, 4])
    slab(out, 'wall', F, [s - 1.35, s + 1.35], [FOOT, Y - 0.4], [0, 1.1], maroon, 'bu');
  panel(out, 'glass', F, -2.65, 2.65, 0.3, Y - 0.6, 0.12, dark);
  if (detail > 1)
    for (const y of [4.3, 8.9, 13.5])
      slab(out, 'wall', F, [-2.65, 2.65], [y, y + 0.5], [0.12, 0.4], white, 'blr');
  // its ends, back and top
  quad(
    out,
    'glass',
    at(F, -X, FOOT, -D),
    at(F, -X, FOOT, 0),
    at(F, -X, Y, 0),
    at(F, -X, Y, -D),
    neg(F.s),
    rgb('2f4a66'),
  );
  quad(
    out,
    'wall',
    at(F, X, FOOT, -D),
    at(F, X, FOOT, 0),
    at(F, X, Y, 0),
    at(F, X, Y, -D),
    F.s,
    pale,
  );
  quad(
    out,
    'wall',
    at(F, -X, FOOT, -D),
    at(F, X, FOOT, -D),
    at(F, X, Y, -D),
    at(F, -X, Y, -D),
    neg(F.n),
    plain,
  );
  quad(
    out,
    'concrete',
    at(F, -X, Y, -D),
    at(F, X, Y, -D),
    at(F, X, Y, 0),
    at(F, -X, Y, 0),
    UP,
    step,
  );
  if (detail)
    for (const [a, b] of [
      [-24, -15],
      [9, 20],
    ])
      slab(out, 'sheet', F, [a, b], [Y, Y + 0.9], [-5.6, -1.4], RED, 'u');
  // the part toward the field, seen from there: s to the right, d toward the field
  const o = at(F, 0, 0, -26.5),
    G = frame(o[0], o[2], 180 - 62.15),
    H = 21.8,
    B = D - 26.5; // back of this part on the block
  slab(out, 'concrete', G, [-H, H], [FOOT, 0.5], [-1.8, 0], plain, 'bu');
  panel(out, 'glass', G, -H, H, 0.5, 3.2, -1.8, dark);
  slab(out, 'wall', G, [-H, H], [3.2, 4.3], [-1.8, 0.1], white, 'b');
  slab(out, 'glass', G, [-H, H], [4.3, 8], [-1.8, -0.35], rgb('5d7178'), 'btu');
  slab(out, 'wall', G, [-H - 0.3, H + 0.3], [8, 8.9], [-1.8, 0.35], white, 'bt');
  if (detail) {
    const n = detail > 1 ? 10 : 5;
    for (let i = 0; i <= n; i++)
      slab(
        out,
        'wall',
        G,
        [mix(-H + 0.2, H - 0.2, i / n) - 0.2, mix(-H + 0.2, H - 0.2, i / n) + 0.2],
        [0.5, 3.2],
        [-0.6, -0.2],
        cream,
        'tu',
      );
    if (detail > 1)
      for (let i = 0; i <= 20; i++)
        panel(
          out,
          'wall',
          G,
          mix(-H + 0.1, H - 0.1, i / 20) - 0.06,
          mix(-H + 0.1, H - 0.1, i / 20) + 0.06,
          4.3,
          8,
          -0.3,
          steel,
        );
    if (detail > 1)
      lettering(out, G, 'GREEN PARK KANPUR', -14.8, 3.36, 0.78, 1.4, 0.14, rgb('3d4246'));
  }
  // seats: pink rows in front and at the back, yellow between
  const count = [3, 6, 14][detail],
    from = [-1.1, 8.9],
    to = [-15.6, 15.6];
  for (let r = 0; r < count; r++) {
    const a = r / count,
      b = (r + 1) / count,
      tint = a < 0.28 || a > 0.84 ? rgb('c46a70') : rgb('d6bd80'),
      d0 = mix(from[0], to[0], a),
      d1 = mix(from[0], to[0], b),
      y0 = mix(from[1], to[1], a),
      y1 = mix(from[1], to[1], b);
    panel(
      out,
      'seat',
      G,
      -H,
      H,
      y0,
      y1,
      d0,
      tint.map((c) => c * 0.8),
    );
    quad(
      out,
      'seat',
      at(G, -H, y1, d0),
      at(G, H, y1, d0),
      at(G, H, y1, d1),
      at(G, -H, y1, d1),
      UP,
      tint,
    );
    if (detail > 1)
      for (const s of [-14.5, -5, 5, 14.5]) {
        quad(
          out,
          'concrete',
          at(G, s - 0.6, y1 + 0.03, d0 + 0.02),
          at(G, s + 0.6, y1 + 0.03, d0 + 0.02),
          at(G, s + 0.6, y1 + 0.03, d1 + 0.02),
          at(G, s - 0.6, y1 + 0.03, d1 + 0.02),
          UP,
          step,
        );
        panel(out, 'concrete', G, s - 0.6, s + 0.6, y0 + 0.03, y1 + 0.03, d0 + 0.02, riser);
      }
  }
  if (detail > 1)
    for (const s of [-9.7, 9.7]) {
      slab(out, 'glass', G, [s - 1.6, s + 1.6], [11.2, 13.1], [-9, -6.4], dark, 'bu');
      slab(out, 'seat', G, [s - 2, s + 2], [13.1, 13.35], [-9.4, -5.9], YELLOW, 'b');
    }
  // the walk in front of the seats lies on the white edge beam
  quad(
    out,
    'concrete',
    at(G, -H - 0.3, 8.9, -1.8),
    at(G, H + 0.3, 8.9, -1.8),
    at(G, H + 0.3, 8.9, 0.35),
    at(G, -H - 0.3, 8.9, 0.35),
    UP,
    step,
  );
  quad(
    out,
    'concrete',
    at(G, -H, to[1], to[0]),
    at(G, H, to[1], to[0]),
    at(G, H, to[1], B),
    at(G, -H, to[1], B),
    UP,
    step,
  );
  // side walls below the seats
  for (const [s, n] of [
    [-H, neg(G.s)],
    [H, G.s],
  ])
    for (const t of clip([
      [-1.8, FOOT],
      [-1.8, 8.9],
      [-1.1, 8.9],
      [to[0], to[1]],
      [B, to[1]],
      [B, FOOT],
    ]))
      tri(out, 'wall', ...t.map(([d, y]) => at(G, s, y, d)), n, plain);
  // pylons, beam and the curved roof
  for (const s of [-H + 0.3, H - 0.3])
    slab(out, 'wall', G, [s - 1, s + 1], [8.9, 19.9], [-2.4, 0.3], cream, 'u');
  slab(out, 'wall', G, [-H + 1.3, H - 1.3], [16, 18.3], [-1.5, -0.2], cream, 'lr');
  const curve = detail
    ? [
        [-0.4, 18.3],
        [-4, 19.4],
        [-9, 19.9],
        [-14, 19.8],
        [B, 19.2],
      ]
    : [
        [-0.4, 18.3],
        [-8, 19.8],
        [B, 19.2],
      ];
  const span = [-H - 0.4, H + 0.4];
  for (let i = 0; i + 1 < curve.length; i++) {
    const [a, b] = [curve[i], curve[i + 1]],
      k = [0.35, 0.35];
    quad(
      out,
      'sheet',
      at(G, span[0], a[1], a[0]),
      at(G, span[1], a[1], a[0]),
      at(G, span[1], b[1], b[0]),
      at(G, span[0], b[1], b[0]),
      UP,
      rgb('c3cbcc'),
    );
    quad(
      out,
      'sheet',
      at(G, span[0], a[1] - k[0], a[0]),
      at(G, span[1], a[1] - k[0], a[0]),
      at(G, span[1], b[1] - k[1], b[0]),
      at(G, span[0], b[1] - k[1], b[0]),
      DOWN,
      rgb('74393c'),
    );
    for (const [s, n] of [
      [span[0], neg(G.s)],
      [span[1], G.s],
    ])
      quad(
        out,
        'sheet',
        at(G, s, a[1] - 0.35, a[0]),
        at(G, s, b[1] - 0.35, b[0]),
        at(G, s, b[1], b[0]),
        at(G, s, a[1], a[0]),
        n,
        rail,
      );
  }
  panel(out, 'sheet', G, span[0], span[1], curve[0][1] - 0.35, curve[0][1], curve[0][0], rail);
  slab(out, 'wall', G, [-H - 0.4, H + 0.4], [18.2, 19.2], [B - 0.02, B + 0.3], cream, 'b');
  // landings of the stairs in the two corners
  if (detail)
    for (const k of [1, -1]) {
      const lo = k > 0 ? H : -27,
        hi = k > 0 ? 27 : -H;
      for (const y of [4.2, 8.4, 12.6]) {
        slab(
          out,
          'concrete',
          G,
          [lo, hi],
          [y, y + 0.35],
          [B, B + 5.2],
          cream,
          'b' + (k > 0 ? 'l' : 'r'),
        );
        if (detail > 1) {
          for (const h of [0.75, 1.25])
            slab(
              out,
              'wall',
              G,
              [lo, hi],
              [y + h, y + h + 0.1],
              [B + 5, B + 5.1],
              rail,
              k > 0 ? 'l' : 'r',
            );
          for (const s of [0.05, 0.5, 0.95])
            slab(
              out,
              'wall',
              G,
              [mix(lo, hi, s) - 0.05, mix(lo, hi, s) + 0.05],
              [y + 0.35, y + 1.35],
              [B + 5, B + 5.1],
              rail,
              'tu',
            );
          // a flight from the landing below
          const [a, b] = [mix(lo, hi, 0.12), mix(lo, hi, 0.88)],
            run = (d) => [
              at(G, a, y - 3.85, d),
              at(G, b, y + 0.2, d),
              at(G, b, y - 0.15, d),
              at(G, a, y - 4.2, d),
            ];
          const [p, q] = [run(B + 1.2), run(B + 2.6)];
          quad(out, 'concrete', p[0], p[1], q[1], q[0], UP, step);
          quad(out, 'concrete', p[3], p[2], q[2], q[3], DOWN, shade);
          quad(out, 'concrete', ...q, G.n, cream);
        }
      }
      const s = k > 0 ? hi - 0.3 : lo + 0.3;
      slab(out, 'wall', G, [s - 0.25, s + 0.25], [FOOT, 12.6], [B + 4.5, B + 5], cream, 'tu');
    }
}

/** Floodlight masts outside the ring: a tapered pole with five rows of lamps toward the field. */
function lights(out, detail) {
  for (const [x, z] of [
    [-25.6, -119.6],
    [109.5, -33.5],
    [-117.5, 38.5],
    [38, 124],
  ]) {
    const F = frame(x, z, Math.atan2(-x, -z) / DEG);
    if (detail) slab(out, 'concrete', F, [-1.2, 1.2], [FOOT, 0.6], [-1.2, 1.2], riser, 'u');
    lathe(
      out,
      'seat',
      [x, z],
      detail
        ? [
            [0.6, 0.6],
            [0.4, 40.2],
            [0.22, 48],
          ]
        : [
            [0.8, FOOT],
            [0.45, 47.8],
          ],
      detail > 1 ? 8 : 4,
      steel,
    );
    if (detail < 2) {
      for (const [d, k] of [
        [0.35, 1],
        [0.3, -1],
      ])
        quad(
          out,
          'seat',
          at(F, -3.4, 40.8, d),
          at(F, 3.4, 40.8, d),
          at(F, 3.4, 47.8, d),
          at(F, -3.4, 47.8, d),
          F.n.map((v) => v * k),
          rgb(k > 0 ? 'c6cac8' : '9ea3a4'),
        );
      continue;
    }
    slab(out, 'seat', F, [-3.7, 3.7], [40.2, 40.35], [-0.5, 0.9], steel, '');
    for (let r = 0; r < 5; r++) {
      const y = 41.2 + r * 1.55;
      slab(out, 'seat', F, [-3.5, 3.5], [y - 0.35, y - 0.2], [0.3, 0.45], steel, 'lr');
      for (let k = 0; k < 7; k++)
        slab(
          out,
          'seat',
          F,
          [-3.4 + k, -2.72 + k],
          [y - 0.2, y + 0.42],
          [0.2, 0.55],
          lamp,
          k ? 'lu' : 'u',
        );
    }
  }
}

function stadium(out, detail) {
  field(out, detail);
  // open terraces from the north stand round the east to the media block, and the low one in the south
  terrace(
    out,
    detail,
    stand([321.5, 349], [328.5, 349], [3, 5, 9][detail]),
    0.62,
    8.5,
    [
      [detail ? 0.2 : 0.34, SAND],
      [detail ? 0.6 : 0.67, GREEN],
      [1, RED],
    ].map(([u, t], i, l) => [
      i + 1 < l.length ? Math.round(u * [3, 5, 9][detail]) / [3, 5, 9][detail] : 1,
      t,
    ]),
    9,
  );
  terrace(
    out,
    detail,
    stand([349.3, 365.7], [349.3, 365.7], [2, 3, 5][detail]),
    0.5,
    3.4,
    [[1, GREY]],
    3,
  );
  terrace(
    out,
    detail,
    stand([366, 385.2], [366, 385.2], [2, 3, 6][detail]),
    0.7,
    6.2,
    [
      [detail ? 2 / 3 : 0.5, ROSE],
      [1, CYAN],
    ],
    7,
  );
  media(out, detail);
  southeast(out, detail);
  terrace(
    out,
    detail,
    stand([97.5, 138], [97.8, 136.8], [3, 6, 11][detail]),
    0.6,
    3.2,
    [[1, ROSE]],
    3,
  );
  const blue = stand([177, 207], [177.4, 204], [3, 5, 9][detail]),
    pale = stand([207.2, 241], [204.2, 235.5], [3, 6, 11][detail]);
  west(out, detail, blue, {
    back: 0.99,
    roof: 16.4,
    tint: blueRoof,
    edge: rgb('7f9db4'),
    low: GREY,
    high: rgb('9fb2bd'),
    band: cream,
    bays: detail > 1 ? 9 : 5,
    posts: 4,
  });
  west(out, detail, pale, {
    back: 0.9,
    roof: 18.1,
    tint: whiteRoof,
    edge: rgb('86a4bd'),
    low: GREY,
    high: rgb('9fb2bd'),
    band: rgb('dccfc6'),
    bays: detail > 1 ? 11 : 6,
    posts: 5,
    annex: true,
  });
  annex(out, detail, pale, 0.9);
  // a plain stair block between the white and the teal stand
  const link = stand([241.2, 248.8], [235.7, 244.3], [1, 1, 2][detail]);
  band(out, 'concrete', link, [0, 0.1], [0.5, 0.1], 'up', step);
  band(out, 'wall', link, [0.5, FOOT], [0.5, 10.6], 'in', cream);
  band(out, 'wall', link, [0.5, 10.6], [0.97, 10.6], 'up', step);
  band(out, 'wall', link, [0.97, FOOT], [0.97, 10.6], 'out', white);
  for (const [u, side] of [
    [0, 'left'],
    [1, 'right'],
  ])
    cheek(
      out,
      'wall',
      link,
      u,
      [
        [0.5, FOOT],
        [0.5, 10.6],
        [0.97, 10.6],
        [0.97, FOOT],
      ],
      side,
      white,
    );
  if (detail > 1)
    for (const y of [1, 4.4, 7.6]) {
      const { F, half } = chord(link, 0.5, 1, 0.97);
      panel(out, 'glass', F, -half * 0.5, half * 0.5, y, y + 1.6, 0.08, dark);
    }
  north(out, detail);
  pavilion(out, detail);
  lights(out, detail);
}

export const buildSkyline = (out) => stadium(out, 0);
export const buildDistrict = (out) => stadium(out, 1);
export const buildMaster = (out) => stadium(out, 2);
