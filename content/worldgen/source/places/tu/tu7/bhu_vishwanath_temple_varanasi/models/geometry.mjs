/**
 * New Vishwanath Temple, Banaras Hindu University: a white marble tower with curved spire and two side spires
 * over a rose-colored two-storey temple with a long front hall, two arms, roof kiosks and a marble porch.
 *
 * Model axes: +Z the entrance front (east-southeast), +X to the right of the front seen from outside, y 0 the court.
 * The plan follows OpenStreetMap way 320995844; heights are measured on open photographs and set to the
 * published 77 m of the tower.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  rose: { graph: 'plaster_lime', slot: 'wall', roughness: 0.86, metallic: 0 },
  marble: { graph: 'stone_marble', slot: 'trim', roughness: 0.6, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Dark opening',
    slot: 'window',
    roughness: 0.3,
    metallic: 0,
  },
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
};

const rose = rgb('d58c77'),
  roseLight = rgb('dd9a86'),
  roseDark = rgb('b87462'),
  roseFar = rgb('cd8672'),
  pale = rgb('dcd8cc'),
  paleShade = rgb('ccc7ba'),
  paleDark = rgb('8f8b80'),
  paleFar = rgb('d2cdc0'),
  white = rgb('e8e6de'),
  whiteShade = rgb('cfcbc0'),
  gold = rgb('b08b4a'),
  dark = rgb('3d3835'),
  dim = rgb('6f5a52'),
  plinthTint = rgb('a59a8b'),
  floor = rgb('c0b3a3'),
  roofTint = rgb('b5a698');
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
const GROUND = -2.7,
  PLINTH = 0.85,
  T = 4.9, // terrace over the lower storey
  EAVE = 9.4,
  ROOF = 9.95,
  RAIL = 10.75,
  MID = -12.75; // middle of the arms
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
/** Straight wall between two plan points, outside on the left hand going from a to b seen from above. */
function side(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  return {
    F: frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx) / DEG),
    half: Math.hypot(dx, dz) / 2,
  };
}
const inner = ([x0, x1], [y0, y1], [z0, z1]) => [rect(x0, x1, z0, z1), y0, y1];
/** A closed box with a level top, and an underside where it hangs over. */
function box(out, slot, x, y, z, tint, under = false, top = tint) {
  const [ring, a, b] = inner(x, y, z);
  prism(out, slot, ring, a, b, tint, { topTint: top });
  if (under) flat(out, slot, ring, a, tint, false);
}
/** Beehive roof on a square: rounded corners, bands, knob. */
function hive(out, slot, x, z, y, r, h, tint, sides, bands = 6) {
  const p = [[r, y]];
  for (let i = 0; i < bands; i++) {
    const t = (i + 1) / bands,
      q = r * Math.pow(1 - Math.pow(t, 2.1), 0.62);
    p.push([Math.max(q, r * 0.2), y + h * t * 0.86]);
  }
  p.push(
    ...(bands > 3
      ? [
          [r * 0.32, y + h * 0.88],
          [r * 0.1, y + h * 0.93],
        ]
      : []),
    [r * 0.04, y + h * 1.04],
  );
  lathe(out, slot, [x, z], p, sides, tint);
}
/** Open kiosk on four posts. */
function kiosk(out, x, z, detail, y = ROOF) {
  const b = RAIL + 0.25;
  if (detail > 1) box(out, 'rose', [x - 1.05, x + 1.05], [y, b], [z - 1.05, z + 1.05], rose);
  if (detail > 1)
    for (const [i, k] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      prism(
        out,
        'rose',
        rect(x + i * 0.68 - 0.2, x + i * 0.68 + 0.2, z + k * 0.68 - 0.2, z + k * 0.68 + 0.2),
        b,
        b + 1.75,
        roseLight,
        { top: false },
      );
  else box(out, 'rose', [x - 0.8, x + 0.8], [y, b + 1.75], [z - 0.8, z + 0.8], roseDark);
  box(
    out,
    'rose',
    [x - 1.15, x + 1.15],
    [b + 1.75, b + 1.98],
    [z - 1.15, z + 1.15],
    roseLight,
    true,
  );
  hive(out, 'rose', x, z, b + 1.98, 1, 2.7, rose, detail > 1 ? 7 : 4, detail > 1 ? 3 : 2);
}
/** Pierced rail with a coping and small slots, along a wall frame. */
function rail(
  out,
  F,
  half,
  y0,
  y1,
  detail,
  { slot = 'rose', tint = rose, hole = dim, back = -0.24, medal = false } = {},
) {
  if (detail < 2 || F.n[2] < -0.9)
    return slab(out, slot, F, [-half, half], [y0, y1], [back, 0], tint, detail > 1 ? 'u' : 'ulr');
  slab(out, slot, F, [-half, half], [y0, y1 - 0.14], [back, 0], tint, 'ut');
  slab(
    out,
    slot,
    F,
    [-half, half],
    [y1 - 0.14, y1],
    [back - 0.05, 0.07],
    slot === 'rose' ? roseLight : tint,
    'u',
  );
  const n = Math.max(1, Math.round((half * 2) / 3.5)),
    w = (half * 2) / n;
  for (let i = 0; i < n; i++) {
    const c = (i + 0.5) * w - half;
    slab(
      out,
      slot,
      F,
      [c - w / 2 - 0.13, c - w / 2 + 0.13],
      [y0, y1 + 0.05],
      [-0.02, 0.1],
      tint,
      'bu',
    );
    if (medal && i % 3 === 1) {
      disc(out, F, c, (y0 + y1) / 2 - 0.05, 0.36, 0.04);
      continue;
    }
    for (const s of [-0.5, 0.5])
      panel(out, slot, F, c + s - 0.3, c + s + 0.3, y0 + 0.2, y1 - 0.26, 0.012, hole);
  }
}
/** White lotus disc. */
function disc(out, F, s, y, r, d) {
  const n = 8,
    p = (k, q, e) =>
      at(F, s + q * Math.sin((k * 2 * Math.PI) / n), y + q * Math.cos((k * 2 * Math.PI) / n), e);
  for (let i = 0; i < n; i++) {
    tri(out, 'marble', p(i, r, d), p(i + 1, r, d), at(F, s, y, d + 0.06), F.n, white);
  }
}
/** Cornice band around a wall top: three steps out. */
function cornice(out, ring, y0, y1, reach, tint, detail) {
  const steps = detail > 1 ? 2 : 1;
  for (let i = 0; i < steps; i++) {
    const a = y0 + ((y1 - y0) * i) / steps,
      o = grow(ring, (reach * (i + 1)) / steps);
    ledge(
      out,
      'rose',
      ring,
      o,
      a,
      y0 + ((y1 - y0) * (i + 1)) / steps,
      i + 1 === steps ? roseLight : tint,
    );
  }
}
/** Plan moved outward by `d`, corners mitred; plans run counterclockwise in x, z. */
function grow(ring, d) {
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length],
      n = [
        [a, p],
        [p, b],
      ].map(([u, v]) => {
        const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
        return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l];
      }),
      k = d / (1 + n[0][0] * n[1][0] + n[0][1] * n[1][1]);
    return [p[0] + (n[0][0] + n[1][0]) * k, p[1] + (n[0][1] + n[1][1]) * k];
  });
}
/** A ring that sticks out of a wall: outer face, top and underside. */
function ledge(out, slot, ring, o, y0, y1, tint) {
  const i = grow(ring, -0.02);
  o.forEach((p, k) => {
    const j = (k + 1) % o.length,
      q = o[j],
      n = [q[1] - p[1], 0, p[0] - q[0]];
    quad(
      out,
      slot,
      [p[0], y0, p[1]],
      [q[0], y0, q[1]],
      [q[0], y1, q[1]],
      [p[0], y1, p[1]],
      n,
      tint,
    );
    quad(
      out,
      slot,
      [p[0], y1, p[1]],
      [q[0], y1, q[1]],
      [i[j][0], y1, i[j][1]],
      [i[k][0], y1, i[k][1]],
      UP,
      tint,
    );
    quad(
      out,
      slot,
      [p[0], y0, p[1]],
      [q[0], y0, q[1]],
      [i[j][0], y0, i[j][1]],
      [i[k][0], y0, i[k][1]],
      DOWN,
      tint,
    );
  });
}
const mirrorX = (list) => list.map(([x, z]) => [-x, z]).reverse();
/** Every edge of a plan as a frame looking out. */
const edges = (ring) =>
  ring.map((a, i) => ({
    a,
    b: ring[(i + 1) % ring.length],
    ...side(ring[(i + 1) % ring.length], a),
  }));

/** Window with a pale frame, posts and a stepped hood. */
function hooded(out, F, s, y0, y1, half, detail, pierced = false) {
  panel(out, 'glass', F, s - half, s + half, y0, y1, 0.03, dark);
  if (detail < 2) return;
  for (const k of [-1, 1])
    slab(
      out,
      'rose',
      F,
      [s + k * (half + 0.16) - 0.13, s + k * (half + 0.16) + 0.13],
      [y0 - 0.1, y1 + 0.12],
      [-0.02, 0.24],
      roseLight,
      'bu',
    );
  slab(
    out,
    'rose',
    F,
    [s - half - 0.42, s + half + 0.42],
    [y0 - 0.28, y0 - 0.08],
    [-0.02, 0.32],
    roseLight,
    'b',
  );
  slab(
    out,
    'rose',
    F,
    [s - half - 0.5, s + half + 0.5],
    [y1 + 0.12, y1 + 0.42],
    [-0.02, 0.52],
    roseLight,
    'b',
  );
  slab(
    out,
    'rose',
    F,
    [s - half - 0.22, s + half + 0.22],
    [y1 + 0.42, y1 + 0.72],
    [-0.02, 0.34],
    rose,
    'bu',
  );
  slab(
    out,
    'rose',
    F,
    [s - half * 0.55, s + half * 0.55],
    [y1 + 0.72, y1 + 1],
    [-0.02, 0.2],
    rose,
    'bu',
  );
  if (pierced)
    slab(out, 'marble', F, [s - half, s + half], [y0, y0 + 0.75], [0, 0.14], white, 'bu');
}

const FRONT = 30.4,
  ARM = 31.3;
/** Plan of the lower storey: front block, hall behind the colonnade, arms and rear. */
const LOWER_HALF = [
  [13, FRONT],
  [13, 25.5],
  [14.1, 25.5],
  [14.1, 20.6],
  [11.5, 20.6],
  [11.5, 3],
  [ARM, 3],
  [ARM, -28.5],
  [16.2, -28.5],
  [16.2, -32.2],
];
const LOWER = [...mirrorX(LOWER_HALF), ...LOWER_HALF].reverse();
/** Terrace edge: like the lower storey, with the colonnade roof and the portals. */
const TERRACE_HALF = [
  [14.2, 25.5],
  [14.2, 3],
  [19.2, 3],
  [19.2, 5.3],
  [25.9, 5.3],
  [25.9, 3],
  [ARM, 3],
  [ARM, -28.5],
  [16.2, -28.5],
  [16.2, -32.2],
];
/** Upper storey: hall, corner blocks and arms. */
const UPPER_HALF = [
  [13, FRONT],
  [13, 24.9],
  [11.5, 24.9],
  [11.5, -0.4],
  [13.1, -0.4],
  [13.1, 0.8],
  [16, 0.8],
  [16, -1.8],
  [21.2, -1.8],
  [21.2, 2 * MID + 1.8],
  [16, 2 * MID + 1.8],
  [16, 2 * MID - 0.8],
  [13.1, 2 * MID - 0.8],
  [13.1, 2 * MID + 0.4],
  [7.4, 2 * MID + 0.4],
  [7.4, -29.6],
];
const UPPER = [...mirrorX(UPPER_HALF), ...UPPER_HALF].reverse();

function lower(out, detail) {
  prism(out, 'stone', grow(LOWER, 0.12), GROUND, PLINTH, plinthTint, { top: false });
  const g = grow(LOWER, 0.12),
    i = grow(LOWER, -0.02);
  g.forEach((p, k) => {
    const j = (k + 1) % g.length;
    quad(
      out,
      'stone',
      [p[0], PLINTH, p[1]],
      [g[j][0], PLINTH, g[j][1]],
      [i[j][0], PLINTH, i[j][1]],
      [i[k][0], PLINTH, i[k][1]],
      UP,
      plinthTint,
    );
  });
  prism(out, 'rose', LOWER, PLINTH - 0.05, T, rose, { top: false });
  const terrace = [...mirrorX(TERRACE_HALF), ...TERRACE_HALF].reverse(),
    edge = grow(terrace, 0.22);
  prism(out, 'rose', edge, T - 0.45, T, roseLight, { topSlot: 'stone', topTint: floor });
  flat(out, 'rose', edge, T - 0.45, roseDark, false);
  for (const { F, half, a, b } of edges(terrace)) {
    const x = Math.abs(F.o[0]),
      hall = x > 14 && x < 14.4 && half > 5,
      wide = Math.abs(a[0]) < 14.3 && Math.abs(b[0]) < 14.3 && a[1] > 20 && b[1] > 20;
    if (wide) continue;
    rail(
      out,
      F,
      half,
      T,
      T + 1.05,
      half > 1.2 ? detail : Math.min(detail, 1.5),
      hall ? { slot: 'marble', tint: white, hole: whiteShade } : { medal: true },
    );
  }
  for (const m of [-1, 1]) {
    colonnade(out, m, detail);
    portal(out, m, detail);
    // beehive roofs at the outer corners of the terrace
    for (const [x, z] of [
      [ARM - 0.6, 2.4],
      [ARM - 0.6, -3.4],
      [27.4, 2.4],
      [ARM - 0.6, -27.9],
    ]) {
      box(out, 'rose', [m * x - 0.75, m * x + 0.75], [T, T + 1.35], [z - 0.75, z + 0.75], rose);
      hive(
        out,
        'rose',
        m * x,
        z,
        T + 1.35,
        0.8,
        2.5,
        roseLight,
        detail > 1 ? 6 : 4,
        detail > 1 ? 4 : 2,
      );
    }
    if (!detail) continue;
    // doors and windows of the arms, front, end and rear
    const E = frame(m * ARM, MID, m * 90),
      A = frame(m * 28.8, 3, 0),
      R = frame(m * 24, -28.5, 180);
    for (const s of [-11, -5.5, 0, 5.5, 11]) {
      slab(out, 'rose', E, [s - 2.6, s - 2.1], [PLINTH, T - 0.45], [-0.02, 0.14], roseLight, 'btu');
      panel(out, 'glass', E, s - 0.65, s + 0.65, s ? 2 : PLINTH, 3.6, 0.03, dark);
    }
    panel(out, 'glass', A, -0.7, 0.7, PLINTH, 3.5, 0.03, dark);
    panel(out, 'glass', A, m * -2.05 - 0.4, m * -2.05 + 0.4, 1.9, 3.5, 0.03, dark);
    panel(out, 'glass', frame(m * 17, 3, 0), -0.5, 0.5, 1.9, 3.5, 0.03, dark);
    for (const s of [-6, -2, 2, 6])
      panel(out, 'glass', R, s - 0.55, s + 0.55, 1.9, 3.5, 0.03, dark);
    if (detail > 1)
      for (const s of [-1.2, 1.2, 2.25])
        slab(
          out,
          'rose',
          A,
          [m * s - 0.22, m * s + 0.22],
          [PLINTH, T - 0.45],
          [-0.02, 0.14],
          roseLight,
          'btu',
        );
  }
}
/** White columns under the terrace beside the hall, a lattice bay and a balcony at the front end. */
function colonnade(out, m, detail) {
  const F = frame(m * 14.1, 11.8, m * 90),
    q = (z) => m * (11.8 - z);
  box(out, 'stone', m > 0 ? [11.4, 14.1] : [-14.1, -11.4], [GROUND, 0.8], [3, 20.6], floor);
  // the marble beam hangs under the terrace
  slab(out, 'marble', F, [-8.8, 8.8], [3.95, T - 0.44], [-0.5, 0.02], whiteShade, 't');
  for (let i = 0; i < 7; i++) {
    const z = 4.6 + i * 2.25;
    if (detail > 1) {
      slab(out, 'marble', F, [q(z) - 0.27, q(z) + 0.27], [0.8, 1.7], [-0.54, 0], white, 'u');
      lathe(
        out,
        'marble',
        [m * 13.83, z],
        [
          [0.24, 1.7],
          [0.19, 2],
          [0.19, 2.85],
          [0.28, 3.1],
          [0.2, 3.35],
          [0.2, 3.6],
        ],
        6,
        white,
      );
      slab(out, 'marble', F, [q(z) - 0.34, q(z) + 0.34], [3.6, 3.96], [-0.6, 0.04], white, 't');
    } else
      slab(out, 'marble', F, [q(z) - 0.22, q(z) + 0.22], [0.8, 3.96], [-0.5, -0.04], white, 'tu');
  }
  if (!detail) return;
  const W = frame(m * 11.5, 11.8, m * 90);
  for (const z of [6, 10.5, 15])
    panel(out, 'glass', W, q(z) - 0.8, q(z) + 0.8, 0.85, 3.4, 0.03, dark);
  // blind panel and balcony at the front end
  const B = frame(m * 14.1, 23.05, m * 90);
  slab(out, 'rose', B, [-1.5, 1.5], [1.1, 4.1], [-0.02, 0.05], roseDark, 'b');
  slab(
    out,
    'marble',
    F,
    [Math.min(q(18.4), q(20.6)), Math.max(q(18.4), q(20.6))],
    [0.8, 3.96],
    [-0.5, -0.02],
    white,
    'tu',
  );
  slab(out, 'rose', B, [-2.3, 2.3], [T - 0.5, T + 0.02], [0, 1.75], roseDark, 'b');
  const L = frame(m * 15.85, 23.05, m * 90);
  rail(out, L, 2.3, T, T + 1.25, detail, {});
  for (const k of [-1, 1])
    rail(
      out,
      frame(m * 15, 23.05 + k * 2.3, k > 0 ? 0 : 180),
      0.85,
      T,
      T + 1.25,
      Math.min(detail, 1.5),
      {},
    );
}
/** Entrance in the arm: two rose columns, marble wall, door, steps. */
function portal(out, m, detail) {
  const x = m * 22.55,
    F = frame(x, 5.3, 0);
  box(out, 'stone', [x - 3.35, x + 3.35], [GROUND, 0.8], [3, 5.3], plinthTint);
  for (const s of [-2.85, 2.85])
    slab(out, 'rose', F, [s - 0.42, s + 0.42], [0.8, T - 0.44], [-0.85, -0.02], rose, 'tu');
  if (!detail) return;
  for (const s of [-2.85, 2.85])
    slab(out, 'rose', F, [s - 0.62, s + 0.62], [3.7, 4.05], [-0.95, 0.12], roseLight, '');
  const W = frame(x, 3, 0);
  slab(out, 'marble', W, [-2.4, 2.4], [0.8, 4.4], [-0.02, 0.1], white, 'btu');
  panel(out, 'glass', W, -1, 1, 0.82, 3.3, 0.13, dark);
  if (detail > 1)
    for (const [i, y] of [0.6, 0.4, 0.2].entries())
      slab(out, 'stone', F, [-1.9, 1.9], [GROUND, y], [-0.02, 0.34 * (i + 1)], floor, 'bu');
}

function upper(out, detail) {
  prism(out, 'rose', UPPER, T - 0.05, ROOF, rose, { topSlot: 'roof', topTint: roofTint });
  if (detail > 1) cornice(out, UPPER, EAVE - 0.35, ROOF - 0.05, 0.36, rose, detail);
  for (const { F, half, a } of edges(UPPER)) {
    if (a[1] >= FRONT && half > 10) continue;
    rail(out, F, half, ROOF - 0.02, RAIL, half > 2.4 ? detail : Math.min(detail, 1.5), {});
  }
  for (const m of [-1, 1]) {
    for (const [x, z] of [
      [14.5, -0.8],
      [19.8, -3.2],
      [19.8, 2 * MID + 3.2],
      [14.5, 2 * MID + 0.8],
    ])
      kiosk(out, m * x, z, detail);
    kiosk(out, m * 10.3, 1, detail);
    pavilion(out, m, detail);
    if (!detail) continue;
    // hall windows between pilasters
    const F = frame(m * 11.5, 12.25, m * 90);
    for (let i = 0; i < 7; i++) {
      const s = (i - 3) * 3.15;
      panel(out, 'glass', F, s - 0.75, s + 0.75, 6.1, 8.3, 0.03, dim);
      if (detail > 1) {
        slab(out, 'rose', F, [s - 1.75, s - 1.4], [T, EAVE - 0.3], [-0.02, 0.2], roseLight, 'btu');
        slab(out, 'rose', F, [s - 0.95, s + 0.95], [8.3, 8.6], [-0.02, 0.16], roseLight, 'b');
      }
    }
    // small domes on the hall rail
    if (detail > 1)
      for (const z of [5.5, 14.5, 23])
        hive(out, 'rose', m * 11.3, z, RAIL - 0.02, 0.42, 1.2, roseLight, 5, 2);
    box(out, 'rose', [m * 10.6 - 0.9, m * 10.6 + 0.9], [ROOF, 12], [9, 10.8], rose);
    hive(out, 'rose', m * 10.6, 9.9, 12, 0.8, 1.4, roseLight, detail > 1 ? 8 : 4, 2);
    // windows of the arms, front and rear
    for (const [G, k] of [
      [frame(m * 17.2, -1.8, 0), 1],
      [frame(m * 17.2, 2 * MID + 1.8, 180), 1],
      [frame(m * 12.3, -0.4, 0), 0.7],
      [frame(m * 10.2, 2 * MID + 0.4, 180), 1],
    ]) {
      panel(out, 'glass', G, -0.55 * k, 0.55 * k, T + 0.05, 7.4, 0.03, dark);
      if (detail > 1)
        slab(out, 'rose', G, [-0.95 * k, 0.95 * k], [7.4, 7.8], [-0.02, 0.22], roseLight, 'b');
    }
    for (const z of [-4, -21.5])
      panel(out, 'glass', frame(m * 21.2, z, m * 90), -0.6, 0.6, T + 0.05, 7.4, 0.03, dark);
  }
  // raised block at the rear, broad eave and points
  box(out, 'rose', [-6.6, 6.6], [ROOF - 0.05, 12.9], [-29.2, -24.6], rose);
  box(out, 'rose', [-7.7, 7.7], [12.9, 13.25], [-30.3, -23.9], roseLight, true);
  crest(out, [-6.6, 6.6], [-29.2, -24.6], 13.25, detail);
  if (detail)
    for (const s of [-4, 0, 4])
      panel(
        out,
        'marble',
        frame(0, -29.2, 180),
        s - 0.7,
        s + 0.7,
        10.6,
        12.2,
        0.03,
        detail > 1 ? whiteShade : dim,
      );
}
/** Row of pointed merlons between corner knobs on a rectangular parapet. */
function crest(out, [x0, x1], [z0, z1], y, detail) {
  box(out, 'rose', [x0, x1], [y - 0.02, y + 0.95], [z0, z1], rose, false, roofTint);
  for (const x of [x0 + 0.6, x1 - 0.6])
    for (const z of [z0 + 0.6, z1 - 0.6]) {
      box(out, 'rose', [x - 0.68, x + 0.68], [y, y + 1.5], [z - 0.68, z + 0.68], roseLight);
      if (detail > 1)
        lathe(
          out,
          'rose',
          [x, z],
          [
            [0.8, y + 1.5],
            [0.76, y + 1.75],
            [0.48, y + 1.95],
            [0.5, y + 2.1],
            [0.03, y + 2.8],
          ],
          6,
          rose,
        );
    }
  if (detail < 2) return;
  for (const [F, half] of [
    [frame((x0 + x1) / 2, z1, 0), (x1 - x0) / 2],
    [frame((x0 + x1) / 2, z0, 180), (x1 - x0) / 2],
  ]) {
    const n = Math.floor((half * 2 - 2.9) / 0.72);
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) * 0.72,
        b = [
          at(F, s - 0.29, y + 0.93, -0.06),
          at(F, s + 0.29, y + 0.93, -0.06),
          at(F, s + 0.29, y + 0.93, -0.5),
          at(F, s - 0.29, y + 0.93, -0.5),
        ],
        tip = at(F, s, y + 1.85, -0.28);
      b.forEach((p, k) =>
        tri(
          out,
          'rose',
          p,
          b[(k + 1) % 4],
          tip,
          sub(
            [(p[0] + b[(k + 1) % 4][0]) / 2, y + 1.2, (p[2] + b[(k + 1) % 4][2]) / 2],
            [tip[0], y + 0.9, tip[2]],
          ),
          roseLight,
        ),
      );
    }
  }
}
/** Open pavilion at the end of an arm: a room without walls below, a tall panel and broad eave above. */
function pavilion(out, m, detail) {
  const [x0, x1] = [21.6, 28.6],
    [z0, z1] = [MID - 6.3, MID + 6.3],
    c = m * 25.1;
  for (const x of [x0 + 0.65, x1 - 0.65])
    for (const z of [z0 + 0.65, z1 - 0.65]) {
      prism(
        out,
        'rose',
        rect(m * x - 0.65, m * x + 0.65, z - 0.65, z + 0.65),
        T - 0.02,
        8.1,
        rose,
        { top: false },
      );
    }
  const [a, b] = m > 0 ? [x0, x1] : [-x1, -x0];
  prism(out, 'rose', rect(a, b, z0, z1), 8.05, 11.5, rose, { top: false });
  flat(out, 'rose', rect(a, b, z0, z1), 8.05, roseDark, false);
  box(out, 'rose', [a - 1.15, b + 1.15], [11.5, 11.85], [z0 - 1.15, z1 + 1.15], roseLight, true);
  crest(out, [a, b], [z0, z1], 11.85, detail);
  if (!detail) return;
  for (const F of [frame(c, z1, 0), frame(c, z0, 180)]) {
    slab(out, 'rose', F, [-2.3, 2.3], [8.5, 10.3], [-0.02, 0.06], roseLight, 'b');
    if (detail > 1)
      for (const [s, y, r] of [
        [0, 9.4, 0.42],
        [0, 10.85, 0.3],
        [-2.85, 10.85, 0.3],
        [2.85, 10.85, 0.3],
      ])
        disc(out, F, s, y, r, 0.08);
  }
  // middle posts of the long side
  for (const z of [MID - 2.1, MID + 2.1])
    prism(
      out,
      'rose',
      rect(m * 27.95 - 0.35, m * 27.95 + 0.35, z - 0.35, z + 0.35),
      T - 0.02,
      8.1,
      roseLight,
      { top: false },
    );
}

/** Square corner turret with a banded beehive roof and a marble bell on a chain. */
function turret(out, m, x, z, detail) {
  const c = m * x,
    r = 1.08;
  prism(out, 'rose', rect(c - r, c + r, z - r, z + r), GROUND, 10.3, rose, { top: false });
  if (detail > 1)
    box(
      out,
      'stone',
      [c - r - 0.06, c + r + 0.06],
      [GROUND, PLINTH],
      [z - r - 0.06, z + r + 0.06],
      plinthTint,
    );
  if (detail > 1)
    for (const y of [T, 7.6])
      ledge(
        out,
        'marble',
        rect(c - r, c + r, z - r, z + r),
        rect(c - r - 0.05, c + r + 0.05, z - r - 0.05, z + r + 0.05),
        y,
        y + 0.14,
        white,
      );
  box(out, 'rose', [c - 1.3, c + 1.3], [9.95, 10.25], [z - 1.3, z + 1.3], roseLight, true);
  box(out, 'rose', [c - 1.42, c + 1.42], [10.25, 10.6], [z - 1.42, z + 1.42], rose, true);
  hive(out, 'rose', c, z, 10.6, 1.3, 2.9, rose, detail > 1 ? 8 : 4, detail > 1 ? 5 : 2);
  if (detail < 2) return;
  for (const F of [frame(c, z + r, 0), frame(c + m * r, z, m * 90)]) {
    slab(out, 'marble', F, [-0.5, 0.5], [9.35, 9.8], [-0.02, 0.08], white, 'b');
    slab(out, 'marble', F, [-0.05, 0.05], [8.1, 9.35], [-0.02, 0.05], white, 'b');
    slab(out, 'marble', F, [-0.2, 0.2], [7.85, 8.2], [-0.02, 0.09], white, 'b');
  }
}
/** Tower beside the porch: tall shaft, small upper room with eave and stepped roof. */
function gateTower(out, m, detail) {
  const [x0, x1] = [4.4, 8],
    z1 = 31.6,
    z0 = 28,
    q = (a, b) => (m > 0 ? [a, b] : [-b, -a]),
    c = m * 6.2,
    zc = 29.8;
  box(out, 'rose', q(x0, x1), [GROUND, 10.35], [z0, z1], rose);
  box(out, 'stone', q(x0 - 0.05, x1 + 0.1), [GROUND, PLINTH], [z0, z1 + 0.12], plinthTint);
  box(out, 'rose', q(x0 - 0.22, x1 + 0.22), [10.0, 10.35], [z0, z1 + 0.22], roseLight, true);
  box(out, 'rose', q(x0 - 0.36, x1 + 0.36), [10.35, 10.75], [z0, z1 + 0.36], rose, true);
  box(out, 'rose', [c - 1.75, c + 1.75], [10.7, 13.7], [zc - 1.65, zc + 1.65], rose);
  box(out, 'rose', [c - 2.35, c + 2.35], [13.55, 13.85], [zc - 2.3, zc + 2.3], roseLight, true);
  for (const [r, y0, y1] of [
    [1.95, 13.85, 14.3],
    [1.5, 14.3, 14.8],
    [1.05, 14.8, 15.25],
  ])
    box(out, 'rose', [c - r, c + r], [y0, y1], [zc - r, zc + r], rose);
  lathe(
    out,
    'rose',
    [c, zc],
    [
      [0.6, 15.25],
      [1, 15.5],
      [1, 15.75],
      [0.55, 16],
      [0.6, 16.2],
      [0.25, 16.5],
      [0.3, 16.7],
      [0.04, 17.4],
    ],
    detail > 1 ? 8 : 4,
    roseLight,
  );
  if (!detail) return;
  const F = frame(c, z1, 0),
    U = frame(c, zc + 1.65, 0);
  hooded(out, F, 0, 5.9, 7.8, 0.5, detail, true);
  slab(out, 'marble', U, [-0.55, 0.55], [11.5, 12.95], [-0.02, 0.06], white, 'b');
  panel(out, 'rose', U, -0.36, 0.36, 11.65, 12.75, 0.075, roseDark);
  if (detail > 1)
    for (const s of [-1, 1])
      slab(out, 'marble', U, [s - 0.55, s + 0.55], [10.75, 11.1], [-0.02, 0.4], white, 'bu');
}
/** Two-storey entrance: marble piers and balcony below, open loggia with column pairs above. */
function porch(out, detail) {
  const z1 = 34.6,
    z0 = FRONT - 0.1,
    F = frame(0, z1, 0),
    D = z0 - z1;
  // floor, steps, piers
  slab(out, 'stone', F, [-4.75, 4.75], [GROUND, 0.75], [D, 0.1], plinthTint, 'b');
  if (detail)
    for (const [i, y] of [0.5, 0.25].entries())
      slab(out, 'marble', F, [-2.75, 2.75], [GROUND, y], [0.08, 0.1 + 0.42 * (i + 1)], white, 'bu');
  for (const k of [-1, 1]) {
    slab(
      out,
      'marble',
      F,
      [Math.min(k * 2.85, k * 4.6), Math.max(k * 2.85, k * 4.6)],
      [0.75, 4.35],
      [D, 0],
      white,
      'btu',
    );
    if (detail > 1)
      slab(
        out,
        'marble',
        F,
        [k * 3.72 - 0.55, k * 3.72 + 0.55],
        [1.7, 3.6],
        [-0.02, 0.05],
        whiteShade,
        'b',
      );
    if (detail > 1)
      slab(
        out,
        'marble',
        F,
        [k * 2.6 - 0.25, k * 2.6 + 0.25],
        [0.75, 4.35],
        [-0.9, -0.35],
        whiteShade,
        'tu',
      );
  }
  const W = frame(0, FRONT + 0.02, 0);
  panel(out, 'marble', W, -2.85, 2.85, 0.75, 4.35, 0, whiteShade);
  panel(out, 'glass', W, -1.5, 1.5, 0.77, 3.7, 0.04, dark);
  // balcony
  slab(out, 'marble', F, [-4.85, 4.85], [4.35, T + 0.05], [D, 0.3], white, 'b');
  const R = frame(0, z1 + 0.2, 0);
  rail(out, R, 4.7, T + 0.05, T + 1.2, detail, { slot: 'marble', tint: white, hole: whiteShade });
  for (const k of [-1, 1])
    rail(
      out,
      frame(k * 4.7, (z1 + 31.6) / 2 + 0.05, k * 90),
      1.5,
      T + 0.05,
      T + 1.2,
      Math.min(detail, 1.5),
      { slot: 'marble', tint: white },
    );
  // loggia: columns with bracket capitals, beam, eave, row of small domes
  const L = frame(0, z1 - 0.35, 0),
    V = frame(0, FRONT + 0.01, 0);
  for (const k of [-1, 1]) {
    const c = at(L, k * 3.05, 0, -0.55);
    if (detail > 1) {
      lathe(
        out,
        'marble',
        [c[0], c[2]],
        [
          [0.62, T],
          [0.5, 8.3],
        ],
        10,
        white,
      );
      lathe(
        out,
        'rose',
        [c[0], c[2]],
        [
          [0.56, 8.3],
          [0.62, 8.5],
          [0.48, 8.7],
          [0.62, 8.95],
        ],
        10,
        roseLight,
        { cap: true },
      );
      slab(
        out,
        'rose',
        L,
        [k * 3.05 - 0.95, k * 3.05 + 0.95],
        [8.95, 9.3],
        [-1.15, 0.05],
        roseLight,
        '',
      );
      slab(out, 'rose', L, [k * 3.05 - 0.55, k * 3.05 + 0.55], [9.3, 9.75], [-1.1, 0], rose, 'tu');
    } else
      slab(
        out,
        'marble',
        L,
        [k * 3.05 - 0.5, k * 3.05 + 0.5],
        [T, 9.75],
        [-1.05, -0.05],
        white,
        'tu',
      );
    if (detail)
      slab(out, 'marble', V, [k * 2.1 - 0.35, k * 2.1 + 0.35], [T, 9.2], [0.02, 0.7], white, 'tu');
  }
  slab(out, 'rose', L, [-4.45, 4.45], [9.7, 10.55], [D + 0.35, 0], rose, 't');
  panel(out, 'rose', V, -4.4, 4.4, T, 9.75, 0.01, roseDark);
  panel(out, 'glass', V, -1.7, 1.7, T + 0.05, 8.4, 0.05, dark);
  slab(out, 'rose', L, [-5.05, 5.05], [10.5, 10.85], [D + 0.35, 0.75], roseLight, '');
  slab(out, 'rose', L, [-4.35, 4.35], [10.85, 11.75], [D + 0.35, 0.05], rose, 'u');
  if (detail > 1) {
    for (let i = 0; i < 12; i++)
      slab(
        out,
        'rose',
        L,
        [(i - 5.5) * 0.7 - 0.16, (i - 5.5) * 0.7 + 0.16],
        [10.28, 10.52],
        [-0.02, 0.14],
        roseLight,
        'bt',
      );
    for (let i = 0; i < 7; i++) {
      const [x, , z] = at(L, (i - 3) * 1.22, 0, -0.5);
      hive(out, 'rose', x, z, 11.75, 0.56, 1.25, roseLight, 6, 3);
      disc(out, { ...L, o: [x, 0, z] }, 0, 12.15, 0.22, 0.54);
    }
  } else if (detail)
    for (let i = 0; i < 7; i++)
      slab(
        out,
        'rose',
        L,
        [(i - 3) * 1.22 - 0.45, (i - 3) * 1.22 + 0.45],
        [11.75, 12.7],
        [-0.9, -0.1],
        roseLight,
        'u',
      );
}
function front(out, detail) {
  porch(out, detail);
  for (const m of [-1, 1]) {
    gateTower(out, m, detail);
    turret(out, m, 12.9, 29.9, detail);
    turret(out, m, 12.9, 25.4, detail);
    if (!detail) continue;
    const F = frame(m * 9.95, FRONT, 0);
    hooded(out, F, 0, 5.9, 7.7, 0.5, detail);
    rail(out, F, 1.95, ROOF - 0.02, RAIL, detail, {});
    if (detail > 1)
      for (let i = 0; i < 5; i++)
        panel(out, 'rose', F, (i - 2) * 0.62 - 0.2, (i - 2) * 0.62 + 0.2, 4.6, 5.2, 0.02, roseDark);
    const S = frame(m * 13, 27.65, m * 90);
    hooded(out, S, 0, 5.9, 7.5, 0.45, detail);
    panel(out, 'glass', S, -0.6, 0.6, PLINTH, 3.4, 0.03, dark);
  }
}

/** Stepped plan of a tower: middle panels, set-back corner piers. */
const TOWER = [
  [0.62, 1],
  [0.62, 0.92],
  [0.92, 0.92],
  [0.92, 0.62],
  [1, 0.62],
];
const plan = [0, 1, 2, 3].flatMap((k) =>
  TOWER.map(([x, z]) => {
    const a = (k * Math.PI) / 2,
      [c, s] = [Math.round(Math.cos(a)), Math.round(Math.sin(a))];
    return [x * c + z * s, -x * s + z * c];
  }),
);
const SQUARE = [
  [1, 1],
  [1, -1],
  [-1, -1],
  [-1, 1],
];
/** Skin between levels [half width, y] of a tower plan. */
function skin(out, [cx, cz], shape, levels, tint) {
  const p = (i, [r, y]) => [
    cx + shape[i % shape.length][0] * r,
    y,
    cz + shape[i % shape.length][1] * r,
  ];
  for (let j = 0; j + 1 < levels.length; j++) {
    const [a, b] = [levels[j], levels[j + 1]];
    for (let i = 0; i < shape.length; i++) {
      const u = shape[i],
        v = shape[(i + 1) % shape.length],
        n = [u[1] - v[1], 0, v[0] - u[0]],
        l = Math.hypot(n[0], n[2]),
        w = Math.sign(n[0] * (u[0] + v[0]) + n[2] * (u[1] + v[1])) || 1;
      quad(
        out,
        'marble',
        p(i, a),
        p(i + 1, a),
        p(i + 1, b),
        p(i, b),
        [(n[0] / l) * w * (b[1] - a[1] + 1e-3), a[0] - b[0], (n[2] / l) * w * (b[1] - a[1] + 1e-3)],
        tint,
      );
    }
  }
}
/** Half spire in relief on a tower side: `out0` gives the wall plane at a height. */
function relief(out, F, plane, y0, y1, half, detail, niche) {
  const n = detail > 1 ? (half > 3 ? 6 : 5) : 3,
    at0 = (t) => half * (0.36 + 0.64 * Math.pow(1 - Math.pow(t, 2.3), 0.7)),
    row = (i) => {
      const t = i / n,
        y = y0 + (y1 - y0) * t;
      return [y, at0(t), plane(y)];
    };
  const d = half * 0.13;
  for (let i = 0; i < n; i++) {
    const [a, b] = [row(i), row(i + 1)],
      strip = (s0, s1, e, tint) =>
        quad(
          out,
          'marble',
          at(F, s0 * a[1], a[0], a[2] + e),
          at(F, s1 * a[1], a[0], a[2] + e),
          at(F, s1 * b[1], b[0], b[2] + e),
          at(F, s0 * b[1], b[0], b[2] + e),
          F.n,
          tint,
        );
    if (detail > 1) {
      // banded rims with a sunk field between them
      for (const k of [-1, 1]) {
        const e = d + (i % 2 ? 0.02 * half : 0.05 * half);
        strip(k * 0.74, k, e, i % 2 ? paleShade : pale);
        quad(
          out,
          'marble',
          at(F, k * a[1], a[0], a[2] - 0.05),
          at(F, k * a[1], a[0], a[2] + e),
          at(F, k * b[1], b[0], b[2] + e),
          at(F, k * b[1], b[0], b[2] - 0.05),
          F.s.map((v) => v * k),
          paleShade,
        );
        quad(
          out,
          'marble',
          at(F, k * 0.74 * a[1], a[0], a[2] + d * 0.4),
          at(F, k * 0.74 * a[1], a[0], a[2] + e),
          at(F, k * 0.74 * b[1], b[0], b[2] + e),
          at(F, k * 0.74 * b[1], b[0], b[2] + d * 0.4),
          F.s.map((v) => -v * k),
          paleShade,
        );
      }
      strip(-0.74, 0.74, d * 0.4, pale);
    } else {
      strip(-1, 1, d, pale);
      for (const k of [-1, 1])
        quad(
          out,
          'marble',
          at(F, k * a[1], a[0], a[2] - 0.05),
          at(F, k * a[1], a[0], a[2] + d),
          at(F, k * b[1], b[0], b[2] + d),
          at(F, k * b[1], b[0], b[2] - 0.05),
          F.s.map((v) => v * k),
          paleShade,
        );
    }
  }
  // ribbed cap and knob
  const [y, w, e] = row(n),
    h = half * 0.17;
  slab(
    out,
    'marble',
    F,
    [-w * 1.15, w * 1.15],
    [y - 0.02, y + h],
    [e - half * 0.35, e + d * 2.4],
    paleShade,
    'b',
  );
  slab(
    out,
    'marble',
    F,
    [-w * 0.8, w * 0.8],
    [y + h, y + h * 1.9],
    [e - half * 0.45, e + d * 1.6],
    pale,
    'bu',
  );
  slab(
    out,
    'marble',
    F,
    [-w * 0.3, w * 0.3],
    [y + h * 1.9, y + h * 3.4],
    [e - half * 0.55, e + d * 0.8],
    pale,
    'bu',
  );
  // sill
  slab(
    out,
    'marble',
    F,
    [-half * 1.16, half * 1.16],
    [y0 - half * 0.13, y0 + 0.02],
    [plane(y0) - 0.1, plane(y0) + d * 2.4],
    paleShade,
    'b',
  );
  if (detail > 1 && niche) {
    const u = half * 0.2,
      v = y0 + (y1 - y0) * 0.16,
      g = plane(v) + d * 0.4;
    slab(
      out,
      'marble',
      F,
      [-u * 1.5, u * 1.5],
      [v - 0.25, v],
      [g - 0.2, g + u * 0.8],
      paleShade,
      'b',
    );
    slab(
      out,
      'glass',
      F,
      [-u * 0.6, u * 0.6],
      [v, v + u * 2.4],
      [g - 0.4, g + 0.06],
      paleDark,
      'btu',
    );
    slab(
      out,
      'marble',
      F,
      [-u * 1.7, u * 1.7],
      [v + u * 2.4, v + u * 2.9],
      [g - 0.6, g + u],
      paleShade,
      'b',
    );
  }
}
/** Ribbed cushion stones, gilded vase and trident. */
function crown(out, c, r, y, detail) {
  if (detail < 2) {
    lathe(
      out,
      'marble',
      c,
      [
        [r * 0.74, y],
        [r, y + r * 0.35],
        [r * 0.6, y + r * 1.05],
        [r * 0.64, y + r * 1.3],
        [r * 0.16, y + r * 1.98],
      ],
      detail ? 8 : 6,
      detail ? paleShade : paleFar,
    );
    lathe(
      out,
      'marble',
      c,
      [
        [r * 0.18, y + r * 1.96],
        [r * 0.008, y + r * 3.34],
      ],
      4,
      gold,
    );
    return;
  }
  const n = r > 3 ? 20 : 12,
    wave = (i) => ((((i % n) + n) % n) % 2 ? 0.94 : 1.02);
  lathe(
    out,
    'marble',
    c,
    [
      [r * 0.74, y],
      [r * 0.97, y + r * 0.2],
      [r, y + r * 0.45],
      [r * 0.9, y + r * 0.8],
      [r * 0.66, y + r * 1.02],
    ],
    n,
    paleShade,
    { wave },
  );
  lathe(
    out,
    'marble',
    c,
    [
      [r * 0.6, y + r],
      [r * 0.68, y + r * 1.15],
      [r * 0.6, y + r * 1.4],
      [r * 0.42, y + r * 1.55],
      [r * 0.38, y + r * 1.85],
      [r * 0.16, y + r * 1.98],
    ],
    r > 3 ? 14 : 8,
    pale,
  );
  lathe(
    out,
    'marble',
    c,
    [
      [r * 0.15, y + r * 1.96],
      [r * 0.2, y + r * 2.15],
      [r * 0.12, y + r * 2.35],
      [r * 0.06, y + r * 2.65],
      [r * 0.008, y + r * 3.34],
    ],
    6,
    gold,
  );
}
/** A tower with curved spire. `side` lists the faces that carry reliefs: degrees. */
function spire(out, c, w, [base, eave, top], levels, sides, detail, shaftBands) {
  const main = w > 5,
    flatPlan = detail > 1 || (detail && main) ? plan : SQUARE;
  skin(
    out,
    c,
    flatPlan,
    [
      [w, base],
      [w, eave],
    ],
    detail ? pale : paleFar,
  );
  const e = w * 0.13;
  // eave of the shaft and the moulded foot of the spire
  for (const [r, y0, y1, tint] of [
    [1.06, eave - e * 0.5, eave, paleDark],
    [1.13, eave, eave + e * 0.55, paleShade],
    [0.99, eave + e * 0.55, eave + e * 1.3, pale],
  ]) {
    if (detail ? !main && r < 1.1 : r > 1.1) continue;
    const s = detail > 1 && main ? plan : SQUARE;
    skin(
      out,
      c,
      s,
      [
        [w * r, y0],
        [w * r, y1],
      ],
      detail ? tint : paleShade,
    );
    const ring = s.map(([x, z]) => [c[0] + x * w * r, c[1] + z * w * r]);
    flat(out, 'marble', ring, y1, detail ? tint : paleShade);
    flat(out, 'marble', ring, y0, paleDark, false);
  }
  const foot = eave + e * (main || !detail ? 1.3 : 0.5),
    curve = levels.map(([r, t]) => [w * r, foot + (top - foot) * t]);
  skin(out, c, flatPlan, curve, detail ? pale : paleFar);
  const plane = (y) => {
    for (let i = 0; i + 1 < curve.length; i++) {
      const [a, b] = [curve[i], curve[i + 1]];
      if (y <= b[1]) return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
    }
    return curve[curve.length - 1][0];
  };
  crown(out, c, w * 0.49, top - w * 0.03, detail);
  if (!detail) return;
  for (const deg of sides)
    relief(
      out,
      frame(c[0], c[1], deg),
      plane,
      foot + e * 0.7,
      foot + (top - foot) * 0.6,
      w * 0.5,
      detail,
      main,
    );
  // bands on the corner piers
  const band = (y0, y1, r0, r1) => {
    for (const [i, k] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const q = (r, a, b) => [c[0] + i * r * a, c[1] + k * r * b],
        lo = [
          [0.66, 0.95],
          [0.95, 0.95],
          [0.95, 0.66],
        ].map(([a, b]) => q(r0, a, b)),
        hi = [
          [0.66, 0.95],
          [0.95, 0.95],
          [0.95, 0.66],
        ].map(([a, b]) => q(r1, a, b));
      for (let j = 0; j < 2; j++) {
        const n = j ? [i, 0, 0] : [0, 0, k];
        quad(
          out,
          'marble',
          [lo[j][0], y0, lo[j][1]],
          [lo[j + 1][0], y0, lo[j + 1][1]],
          [hi[j + 1][0], y1, hi[j + 1][1]],
          [hi[j][0], y1, hi[j][1]],
          n,
          paleShade,
        );
        if (!main) continue;
        const w2 = [
          [0.66, 0.95],
          [0.95, 0.95],
          [0.95, 0.66],
        ].map(([a, b]) => q(r1, a * 0.97, b * 0.97));
        quad(
          out,
          'marble',
          [hi[j][0], y1, hi[j][1]],
          [hi[j + 1][0], y1, hi[j + 1][1]],
          [w2[j + 1][0], y1, w2[j + 1][1]],
          [w2[j][0], y1, w2[j][1]],
          UP,
          paleShade,
        );
      }
    }
  };
  if (detail < 2) return;
  for (let i = 0; i < shaftBands; i++) {
    const h = (eave - e - base) / shaftBands;
    band(base + h * (i + 0.12), base + h * (i + 0.74), w, w);
  }
  const m = Math.round(shaftBands * 0.8);
  for (let i = 0; i < m; i++) {
    const h = (top - foot) / m,
      [y0, y1] = [foot + h * (i + 0.12), foot + h * (i + 0.7)];
    band(y0, y1, plane(y0), plane(y1));
  }
  if (!main) return;
  // corner spirelets at the foot of the spire
  for (const [i, k] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    for (const [a, b] of [
      [0.72, 1.0],
      [1.0, 0.72],
    ]) {
      const r = plane(foot + w * 0.3);
      lathe(
        out,
        'marble',
        [c[0] + i * r * a, c[1] + k * r * b],
        [
          [w * 0.095, foot],
          [w * 0.095, foot + w * 0.32],
          [w * 0.115, foot + w * 0.35],
          [w * 0.08, foot + w * 0.54],
          [w * 0.01, foot + w * 0.76],
        ],
        5,
        pale,
      );
    }
}
const CURVE = [
  [0.93, 0],
  [0.92, 0.14],
  [0.9, 0.3],
  [0.85, 0.46],
  [0.765, 0.62],
  [0.655, 0.76],
  [0.525, 0.88],
  [0.37, 1],
];
function towers(out, detail) {
  const zc = -15.3,
    W = 8.2;
  spire(
    out,
    [0, zc],
    W,
    [ROOF - 0.1, 37.6, 64.3],
    detail > 1 ? CURVE : CURVE.filter((_, i) => i % 2 || i === 0),
    [0, 90, 180, 270],
    detail,
    10,
  );
  for (const m of [-1, 1]) {
    const w = 3.95;
    spire(
      out,
      [m * 10.2, zc],
      w,
      [ROOF - 0.1, 24.3, 34.6],
      CURVE.filter((_, i) =>
        detail > 1 ? i !== 1 && i !== 5 : i === 0 || i === 3 || i === 5 || i === 7,
      ),
      detail > 1 ? [0, m * 90, 180] : [m * 90],
      detail,
      7,
    );
    if (detail > 1) {
      const F = frame(m * (10.2 + w), zc, m * 90);
      slab(out, 'marble', F, [-1.3, 1.3], [15.6, 15.9], [-0.02, 0.5], paleShade, 'b');
      panel(out, 'marble', F, -0.7, 0.7, 15.9, 18.2, 0.03, paleDark);
      slab(out, 'marble', F, [-1.4, 1.4], [18.2, 18.7], [-0.02, 0.6], paleShade, 'b');
    }
  }
  if (!detail) return;
  // relief and niche on the shaft, front and rear
  for (const deg of detail > 1 ? [0, 180] : [0]) {
    const F = frame(0, zc, deg);
    relief(out, F, () => W, 20.6, 31, 3.5, detail, false);
    if (detail < 2) continue;
    const G = frame(0, zc + (deg ? -W : W), deg);
    slab(out, 'marble', G, [-2.3, 2.3], [16.2, 16.6], [-0.02, 0.7], paleShade, 'b');
    slab(out, 'glass', G, [-1.2, 1.2], [13.4, 16.2], [-0.02, 0.05], paleDark, 'btu');
    for (const s of [-1.5, 1.5])
      slab(out, 'marble', G, [s - 0.25, s + 0.25], [13.2, 16.2], [-0.02, 0.4], pale, 'btu');
    lathe(
      out,
      'marble',
      [G.o[0], G.o[2]],
      [
        [0.2, 33.6],
        [0.6, 34],
        [0.6, 34.6],
        [0.3, 35],
        [0.5, 35.3],
        [0.1, 35.8],
      ],
      8,
      pale,
    );
    for (let i = 0; i < 8; i++)
      if (i !== 3 && i !== 4)
        panel(
          out,
          'marble',
          G,
          (i - 3.5) * 1.15 - 0.07,
          (i - 3.5) * 1.15 + 0.07,
          35,
          36.7,
          0.03,
          paleDark,
        );
    for (const y of [19.2, 28.6])
      slab(out, 'marble', G, [-0.62 * W, 0.62 * W], [y, y + 0.16], [-0.02, 0.06], paleShade, 'b');
  }
}
function temple(out, detail) {
  lower(out, detail);
  upper(out, detail);
  front(out, detail);
  towers(out, detail);
}
/** Far view: storeys as plain blocks, the tower group with its curve, dark rows for the openings. */
function far(out) {
  prism(out, 'rose', rect(-ARM, ARM, -28.5, 3), GROUND, T + 1, roseFar, {
    topSlot: 'stone',
    topTint: floor,
  });
  prism(out, 'rose', rect(-16.2, 16.2, -32.2, -28.4), GROUND, T + 1, roseFar, {
    topSlot: 'stone',
    topTint: floor,
  });
  box(out, 'rose', [-14.2, 14.2], [GROUND, T + 0.8], [2.9, 25], roseFar);
  for (const m of [-1, 1])
    panel(out, 'glass', frame(m * 14.2, 12, m * 90), -8, 8, 0.8, 4, 0.05, rgb('8f7a70'));
  box(out, 'rose', [-11.5, 11.5], [T, RAIL], [-2, 25], roseFar, false, roofTint);
  box(out, 'rose', [-21.2, 21.2], [T, RAIL], [-24.3, -1.2], roseFar, false, roofTint);
  box(out, 'rose', [-7, 7], [T, 14.2], [-29.6, -24.2], roseFar, false, roofTint);
  box(out, 'rose', [-13.6, 13.6], [GROUND, RAIL], [24.9, FRONT], roseFar, false, roofTint);
  for (const m of [-1, 1]) {
    const q = (a, b) => (m > 0 ? [a, b] : [-b, -a]);
    box(out, 'rose', q(21.6, 28.6), [8, 13], [MID - 6.3, MID + 6.3], roseFar, true, roofTint);
    for (const z of [MID - 5.6, MID + 5.6])
      box(out, 'rose', q(27.2, 28.6), [T, 8.1], [z - 0.7, z + 0.7], roseFar);
    box(out, 'rose', q(4.4, 8), [GROUND, 13.8], [28, 31.6], roseFar);
    lathe(
      out,
      'rose',
      [m * 6.2, 29.8],
      [
        [2.3, 13.8],
        [0.6, 15.6],
        [0.05, 17.4],
      ],
      4,
      roseFar,
    );
    for (const z of [29.9, 25.4])
      lathe(
        out,
        'rose',
        [m * 12.9, z],
        [
          [1.6, 10.6],
          [1.2, 12.2],
          [0.05, 13.8],
        ],
        4,
        roseFar,
      );
    for (const [x, z] of [
      [14.5, -0.8],
      [19.8, -2.6],
      [19.8, 2 * MID + 2.6],
      [14.5, 2 * MID + 0.8],
    ])
      lathe(
        out,
        'rose',
        [m * x, z],
        [
          [1, RAIL],
          [0.9, 13.5],
          [0.05, 15.6],
        ],
        4,
        roseFar,
      );
    for (const y of [6.1])
      panel(out, 'glass', frame(m * 11.5, 12.25, m * 90), -10, 10, y, 8.3, 0.05, rgb('a5776a'));
  }
  box(out, 'marble', [-4.7, 4.7], [GROUND, T + 1.1], [FRONT, 34.7], paleFar);
  panel(out, 'glass', frame(0, 34.7, 0), -2.8, 2.8, 0.6, 4.3, 0.05, dim);
  box(out, 'rose', [-4.5, 4.5], [9.7, 12.4], [FRONT, 34.4], roseFar, true);
  panel(out, 'glass', frame(0, FRONT, 0), -4.4, 4.4, T + 1, 9.8, 0.05, dim);
  for (const k of [-1, 1])
    box(out, 'marble', [k * 3.05 - 0.5, k * 3.05 + 0.5], [T + 1, 9.75], [33.2, 34.2], paleFar);
  towers(out, 0);
}

export const buildSkyline = far;
export const buildDistrict = (out) => temple(out, 1);
export const buildMaster = (out) => temple(out, 2);
