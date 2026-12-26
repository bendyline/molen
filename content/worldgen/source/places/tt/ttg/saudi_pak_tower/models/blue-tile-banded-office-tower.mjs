/**
 * Saudi Pak Tower, Islamabad: four pale corner towers with dark slits around recessed middle bays with
 * blue-framed pointed arches, a taller core between them, and a low chamfered block toward Jinnah Avenue.
 *
 * Model axes: +Z the front toward Jinnah Avenue (south-southeast), +X to the right as seen from there,
 * y 0 the ground at the entrance. Outline after OSM way 23520214; the plan and the heights are solved from
 * five open photographs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.92, metallic: 0 },
  glass: {
    localRef: 'palette:#fefefe',
    name: 'Dark glazed slits',
    slot: 'window',
    roughness: 0.35,
    metallic: 0.05,
  },
  trim: {
    localRef: 'palette:#ffffff',
    name: 'Blue tile bands, arched panels and canopy',
    slot: 'trim',
    roughness: 0.7,
    metallic: 0,
  },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
};

const stone = rgb('ddd0b8'),
  stone2 = rgb('cfc2aa'),
  joint = rgb('bfb299'),
  farStone = rgb('c8c1b3'),
  roofTint = rgb('cbbfa8'),
  blue = rgb('35789d'),
  farBlue = rgb('9db0b5'),
  pale = rgb('e4dac5'),
  screen = rgb('c2b59c'),
  screen2 = rgb('a79b85'),
  slit = rgb('2f3436'),
  dark = rgb('3a3936'),
  awning = rgb('ebe8df'),
  sign = rgb('2f7a5a'),
  steel = rgb('c9c9c4'),
  dish = rgb('eeeeea');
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

/** Plan of one tower storey, half widths: outer corners, chamfers, and the recessed middle bays. */
const HX = 15.3,
  HZ = 15,
  X2 = 13.05,
  X1 = 6.25,
  X0 = 4.8,
  Z2 = 12.75,
  Z1 = 6.3,
  Z0 = 4.3,
  C1 = 1.75,
  C2 = 2.35;
const ZT = -21.9,
  TOP = 62.8,
  CORE = 68.2,
  FOOT = -4;
/** Front block. */
const PX = 15,
  PZ = 37.2,
  PTOP = 15.1,
  START = 4.6,
  ATTIC = 19.3;
const SLIT_TOP = 58.2,
  FRIEZE = [59.4, 61.2],
  MODULE = 18.4;

/** A pointed arch polygon around s with its foot at h0, as [s, h] points. */
const pointed = (s, half, h0, spring, rise, n) => [
  [s - half, h0],
  ...arch(half, spring, rise, n, true).map(([a, h]) => [a + s, h]),
  [s + half, h0],
];
/** A flat polygon in a wall plane, fanned from the middle of its foot. */
function shape(out, slot, F, pts, d, tint) {
  const m = [(pts[0][0] + pts[pts.length - 1][0]) / 2, pts[0][1]];
  for (let i = 0; i + 1 < pts.length; i++)
    tri(out, slot, at(F, ...m, d), at(F, ...pts[i], d), at(F, ...pts[i + 1], d), F.n, tint);
}
/** Small arched panel in a blue frame, the motif of all the friezes. */
function motif(out, F, s, w, h0, h1, d) {
  const h = h1 - h0;
  panel(out, 'trim', F, s - w / 2, s + w / 2, h0, h1, d + 0.03, blue);
  panel(out, 'trim', F, s - w / 2 + 0.12, s + w / 2 - 0.12, h0 + 0.12, h1 - 0.12, d + 0.06, pale);
  shape(
    out,
    'trim',
    F,
    pointed(s, w * 0.33, h0 + 0.24, h0 + h * 0.55, h * 0.31, 4),
    d + 0.09,
    blue,
  );
  shape(
    out,
    'trim',
    F,
    pointed(s, w * 0.33 - 0.1, h0 + 0.34, h0 + h * 0.54, h * 0.25, 4),
    d + 0.12,
    screen,
  );
}
function frieze(out, F, list, w, h0, h1, d, detail) {
  if (detail === 2) for (const s of list) motif(out, F, s, w, h0, h1, d);
  else if (detail === 1)
    panel(
      out,
      'trim',
      F,
      Math.min(...list) - w / 2,
      Math.max(...list) + w / 2,
      h0,
      h1,
      d + 0.08,
      farBlue,
    );
}
/** A wall field with dark slits in it, cut in near by and laid on from afar. */
function slitWall(out, F, a, b, h0, h1, d, list, sill, head, detail, half = 0.26) {
  if (detail === 2)
    wall(
      out,
      'wall',
      F,
      a,
      b,
      h0,
      h1,
      d,
      stone,
      list.map((s) => ({
        s,
        half,
        sill,
        spring: head,
        rise: 0,
        depth: 0.16,
        back: ['glass', slit],
        side: ['wall', dark],
      })),
    );
  else {
    panel(out, 'wall', F, a, b, h0, h1, d, detail ? stone : farStone);
    if (detail)
      for (const s of list) panel(out, 'glass', F, s - half, s + half, sill, head, d + 0.08, slit);
  }
}
/** A frame whose s axis runs from plan point a to b, facing away from the middle c. */
function edgeFrame(a, b, c) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  if (n[0] * (m[0] - c[0]) + n[1] * (m[1] - c[1]) < 0) n = [-n[0], -n[1]];
  return { F: frame(m[0], m[1], Math.atan2(n[0], n[1]) / DEG), half: l / 2 };
}
/** Horizontal joints of the precast panels. */
function joints(out, F, half, d) {
  for (let h = 4.6; h < 58; h += 4.6)
    panel(out, 'wall', F, -half, half, h - 0.035, h + 0.035, d + 0.03, joint);
}

/** Blue double line with cross blocks around a tall bay. */
function blueBand(out, F, half, h0, h1, d, detail) {
  const w = 0.85;
  for (const k of [-1, 1]) {
    const [a, b] = [k * half, k * (half - w)].sort((p, q) => p - q);
    panel(
      out,
      'trim',
      F,
      a,
      b,
      h0,
      h1,
      d + (detail === 2 ? 0.03 : 0.08),
      detail === 2 ? blue : farBlue,
    );
    if (detail === 2)
      for (let h = h0 + 0.2; h < h1 - 1; h += 3.1)
        panel(out, 'trim', F, a + 0.2, b - 0.2, h, Math.min(h + 2.75, h1 - w), d + 0.06, pale);
  }
  panel(
    out,
    'trim',
    F,
    -half + w,
    half - w,
    h1 - w,
    h1,
    d + (detail === 2 ? 0.03 : 0.08),
    detail === 2 ? blue : farBlue,
  );
  if (detail === 2)
    panel(
      out,
      'trim',
      F,
      -half + w + 0.2,
      half - w - 0.2,
      h1 - w + 0.22,
      h1 - 0.22,
      d + 0.06,
      pale,
    );
}
/** Large blind arch with the bar and frieze above it; `lattice` gives the pierced screens of the side bays. */
function bigArch(out, F, half, h0, d, detail, lattice) {
  if (!detail) return;
  const top = h0 + 9.7;
  const e = detail === 2 ? 0 : 0.05;
  if (detail === 2) {
    panel(out, 'trim', F, -half, half, h0, top, d + 0.03, blue);
    panel(out, 'trim', F, -half + 0.12, half - 0.12, h0 + 0.9, top - 0.14, d + 0.06, stone);
    panel(out, 'trim', F, -half + 0.12, half - 0.12, h0 + 0.14, h0 + 0.32, d + 0.06, pale);
  }
  shape(
    out,
    'trim',
    F,
    pointed(0, half - 0.12, h0 + 0.9, h0 + 6.5, 2.4, detail === 2 ? 8 : 4),
    d + 0.09 + e,
    blue,
  );
  shape(
    out,
    'trim',
    F,
    pointed(0, half - 0.3, h0 + (detail === 2 ? 1.05 : 0.9), h0 + 6.5, 2.15, detail === 2 ? 8 : 4),
    d + 0.12 + e * 2,
    lattice ? screen : stone,
  );
  if (detail < 2) return;
  if (lattice)
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 4; c++) {
        const w = (2 * half - 1) / 4,
          s = -half + 0.5 + w * (c + 0.5);
        panel(
          out,
          'trim',
          F,
          s - w / 2 + 0.1,
          s + w / 2 - 0.1,
          h0 + 1.25 + r * 0.98,
          h0 + 2.1 + r * 0.98,
          d + 0.15,
          screen2,
        );
      }
  frieze(out, F, [-half * 0.65, 0, half * 0.65], half * 0.6, top + 0.2, top + 2, d, 2);
}

function tower(out, detail) {
  const c = [0, ZT],
    P = (x, z) => [x, z + ZT];
  // Corner towers: each quarter has two broad faces, an outer chamfer and two inner chamfers.
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const faces = [
        [P(i * X1, j * HZ), P(i * X2, j * HZ), [-1.95, 1.95], [-1.75, 0, 1.75]],
        [P(i * X2, j * HZ), P(i * HX, j * Z2), [0], [0]],
        [P(i * HX, j * Z2), P(i * HX, j * Z1), [-1.8, 1.8], [-1.7, 0, 1.7]],
        [P(i * X1, j * HZ), P(i * X0, j * (HZ - C1)), [0], [0]],
        [P(i * HX, j * Z1), P(i * (HX - C2), j * Z0), [0], [0]],
      ];
      const q = [i * X1 * 1.7, ZT + j * Z1 * 1.7];
      faces.forEach(([a, b, slits, arches], k) => {
        const { F, half } = edgeFrame(a, b, k > 2 ? [i * 40, ZT + j * 40] : q);
        // Inner chamfers look back toward the bay.
        const G = k > 2 ? edgeFrame(a, b, q).F : F;
        slitWall(out, G, -half, half, FOOT, TOP, 0, slits, 2, SLIT_TOP, detail);
        frieze(
          out,
          G,
          arches,
          Math.min(1.62, 2 * half - 0.4),
          ...FRIEZE,
          0,
          k > 2 && detail < 2 ? 0 : detail,
        );
        if (detail === 2) joints(out, G, half, 0);
      });
    }
  // Middle bays toward the avenue and the back: the wall of the core, blue frame, blind arches.
  for (const deg of [0, 180]) {
    const F = frame(0, ZT, deg),
      d = HZ - C1;
    panel(out, 'wall', F, -X0, X0, FOOT, CORE, d, detail ? stone : farStone);
    blueBand(out, F, 4.65, deg ? 0 : 4, 59.1, d, detail);
    if (detail) {
      frieze(out, F, [-1.95, 0, 1.95], 1.75, 59.7, 61.3, d, detail);
      frieze(out, F, [-1.95, 0, 1.95], 1.75, 65.1, 66.9, d, detail);
      for (let m = 0; m < 3; m++) {
        const h0 = 39.9 - m * MODULE;
        bigArch(out, F, 2.9, h0, d, detail, false);
        if (detail === 2) {
          panel(out, 'trim', F, -2.9, 2.9, h0 + 12.6, h0 + 13.3, d + 0.03, blue);
          panel(out, 'trim', F, -2.7, 2.7, h0 + 12.78, h0 + 13.12, d + 0.06, pale);
        }
      }
    } else panel(out, 'trim', F, -2.9, 2.9, 4, 52, d + 0.1, farStone);
  }
  // Side bays: pierced screens between dark open floors.
  for (const deg of [90, 270]) {
    const F = frame(0, ZT, deg),
      d = HX - C2;
    if (detail === 2) {
      const gaps = [
        [0.1, 3.6],
        [17.2, 21.6],
        [35.4, 40],
        [53.4, 58],
      ];
      let h = FOOT;
      for (const [a, b] of gaps) {
        panel(out, 'wall', F, -Z0, Z0, h, a, d, stone);
        const e = d - 2.4;
        panel(out, 'wall', F, -Z0, Z0, a, b, e, dark);
        for (const k of [-1, 1])
          quad(
            out,
            'wall',
            at(F, k * Z0, a, d),
            at(F, k * Z0, a, e),
            at(F, k * Z0, b, e),
            at(F, k * Z0, b, d),
            F.s.map((v) => -k * v),
            stone2,
          );
        quad(
          out,
          'wall',
          at(F, -Z0, b, d),
          at(F, Z0, b, d),
          at(F, Z0, b, e),
          at(F, -Z0, b, e),
          DOWN,
          stone2,
        );
        quad(
          out,
          'wall',
          at(F, -Z0, a, d),
          at(F, Z0, a, d),
          at(F, Z0, a, e),
          at(F, -Z0, a, e),
          UP,
          stone2,
        );
        for (const s of [-1.5, 1.5])
          slab(out, 'wall', F, [s - 0.2, s + 0.2], [a, b], [e, e + 0.6], stone2, 'btu');
        h = b;
      }
      panel(out, 'wall', F, -Z0, Z0, h, TOP, d, stone);
    } else {
      panel(out, 'wall', F, -Z0, Z0, FOOT, TOP, d, detail ? stone : farStone);
      for (const [a, b] of [
        [17.2, 21.6],
        [35.4, 40],
        [53.4, 58],
      ])
        panel(out, 'glass', F, -Z0, Z0, a, b, d + 0.1, dark);
    }
    if (detail) frieze(out, F, [-2.5, 0, 2.5], 1.9, 59.8, 61.5, d, detail);
    for (let m = 0; m < 3; m++) {
      const h0 = [40.3, 22, 3.9][m];
      if (detail === 2) {
        for (const k of [-1, 1])
          panel(
            out,
            'trim',
            F,
            Math.min(k * 4.05, k * 4.2),
            Math.max(k * 4.05, k * 4.2),
            h0 - 0.2,
            h0 + 12.9,
            d + 0.03,
            blue,
          );
        for (const h of [h0 - 0.2, h0 + 12.6])
          panel(out, 'trim', F, -4.05, 4.05, h, h + 0.3, d + 0.03, blue);
      }
      bigArch(out, F, 3.5, h0 + 0.3, d, detail, true);
    }
  }
  // Roofs behind a parapet, the taller core and its equipment.
  const plan = [];
  for (const [i, j, turn] of [
    [1, 1, 0],
    [1, -1, 1],
    [-1, -1, 0],
    [-1, 1, 1],
  ]) {
    const run = [
      [i * X0, j * (HZ - C1)],
      [i * X1, j * HZ],
      [i * X2, j * HZ],
      [i * HX, j * Z2],
      [i * HX, j * Z1],
      [i * (HX - C2), j * Z0],
    ];
    plan.push(...(turn ? run.reverse() : run).map(([x, z]) => P(x, z)));
  }
  const drop = detail === 2 ? 0.9 : 0;
  flat(out, 'roof', plan, TOP - drop, roofTint);
  if (drop) {
    // Inner face and top of the parapet.
    const grown = plan.map(([x, z]) => [x * 0.975, ZT + (z - ZT) * 0.975]);
    plan.forEach((a, i) => {
      const k = (i + 1) % plan.length,
        b = plan[k],
        [p, q] = [grown[i], grown[k]];
      if (Math.abs(a[0]) <= X0 + 0.01 && Math.abs(b[0]) <= X0 + 0.01) return;
      quad(
        out,
        'wall',
        [a[0], TOP, a[1]],
        [b[0], TOP, b[1]],
        [q[0], TOP, q[1]],
        [p[0], TOP, p[1]],
        UP,
        stone2,
      );
      const e = edgeFrame(p, q, c).F;
      quad(
        out,
        'wall',
        [p[0], TOP - drop, p[1]],
        [q[0], TOP - drop, q[1]],
        [q[0], TOP, q[1]],
        [p[0], TOP, p[1]],
        neg(e.n),
        stone2,
      );
    });
  }
  // Raised core heads at both middle bays.
  for (const k of [1, -1]) {
    const F = frame(0, ZT, k > 0 ? 0 : 180),
      d = HZ - C1,
      xk = 6.5,
      z1 = d - 1.75,
      z2 = 6.4;
    const pt = (s, h, z) => at(F, s, h, z);
    const ring = [
      [-X0, d],
      [X0, d],
      [xk, z1],
      [xk, z2 + 1.4],
      [X0, z2],
      [-X0, z2],
      [-xk, z2 + 1.4],
      [-xk, z1],
    ];
    ring.forEach((a, i) => {
      if (!i) return;
      const b = ring[(i + 1) % ring.length],
        A = pt(a[0], 0, a[1]),
        B = pt(b[0], 0, b[1]),
        e = edgeFrame([A[0], A[2]], [B[0], B[2]], [0, ZT + k * 10]);
      panel(out, 'wall', e.F, -e.half, e.half, TOP - drop, CORE, 0, detail ? stone : farStone);
      if (detail === 2 && (i === 1 || i === 7)) motif(out, e.F, 0, 1.5, 65.1, 66.9, 0);
      if (detail === 2 && (i === 2 || i === 6))
        for (const s of [-0.95, 0.95]) motif(out, e.F, s, 1.5, 65.1, 66.9, 0);
    });
    flat(
      out,
      'roof',
      ring.map(([s, z]) => {
        const p = pt(s, 0, z);
        return [p[0], p[2]];
      }),
      CORE,
      roofTint,
    );
  }
  if (detail === 2) {
    for (const [x, z, r] of [
      [-9.5, -14, 1.5],
      [-8.5, -23, 1.5],
      [10.5, -11, 1.5],
    ]) {
      lathe(
        out,
        'trim',
        [x, z],
        [
          [0.12, TOP - 0.9],
          [0.12, TOP + 0.9],
        ],
        6,
        steel,
      );
      const F = frame(x, z, 150, TOP + 1.7),
        ring = Array.from({ length: 12 }, (_, i) => [
          r * Math.cos((i * Math.PI) / 6),
          r * Math.sin((i * Math.PI) / 6),
        ]);
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % 12];
        tri(
          out,
          'trim',
          at(F, 0, -0.45, -0.35),
          at(F, a[0], a[1] * 0.85, 0.2 + a[1] * 0.5),
          at(F, b[0], b[1] * 0.85, 0.2 + b[1] * 0.5),
          [F.n[0], 0.7, F.n[2]],
          dish,
        );
        tri(
          out,
          'trim',
          at(F, 0, -0.45, -0.38),
          at(F, a[0], a[1] * 0.85, 0.17 + a[1] * 0.5),
          at(F, b[0], b[1] * 0.85, 0.17 + b[1] * 0.5),
          [-F.n[0], -0.7, -F.n[2]],
          steel,
        );
      });
    }
    slab(
      out,
      'wall',
      frame(-1, ZT, 0),
      [-2.2, 2.2],
      [TOP - 0.9, TOP + 2.2],
      [-4, 3.5],
      stone2,
      'u',
    );
    for (const [x, z] of [
      [-3, -11],
      [3.4, -12],
    ])
      lathe(
        out,
        'trim',
        [x, z],
        [
          [0.09, CORE],
          [0.05, CORE + 5],
        ],
        5,
        steel,
        { cap: true },
      );
  }
}

/** Front block: three storeys around a court, with the chamfered corners and the entrance arch. */
function block(out, detail) {
  const zf = PZ,
    cz = PZ - 1.6,
    tz = ZT + HZ,
    body = detail ? stone : farStone;
  const sideLen = cz - START,
    list = Array.from({ length: 15 }, (_, i) => -sideLen / 2 + (sideLen * (i + 0.5)) / 15);
  for (const k of [-1, 1]) {
    const S = frame(k * PX, (cz + START) / 2, k * 90),
      slits = [1, 4, 5, 8, 9, 12, 13, 16, 17, 20].map(
        (i) => -sideLen / 2 + (sideLen * (i + 0.6)) / 22.2,
      );
    slitWall(
      out,
      S,
      -sideLen / 2,
      sideLen / 2,
      FOOT,
      PTOP,
      0,
      slits.map((s) => (k > 0 ? s : -s)),
      0.8,
      11.7,
      detail,
      0.3,
    );
    frieze(out, S, list, 1.75, 12.4, 14.3, 0, detail);
    const ch = edgeFrame([k * PX, cz], [k * X2, zf], [0, 20]);
    slitWall(out, ch.F, -ch.half, ch.half, FOOT, PTOP, 0, [0], 0.8, 11.7, detail, 0.3);
    frieze(out, ch.F, [0], 1.75, 12.4, 14.3, 0, detail);
    const f = edgeFrame([k * X2, zf], [k * X1, zf], [0, 20]);
    slitWall(out, f.F, -f.half, f.half, FOOT, PTOP, 0, [-1.95, 1.95], 0.8, 11.7, detail, 0.3);
    frieze(out, f.F, [-1.95, 0, 1.95], 1.75, 12.4, 14.3, 0, detail);
    const inner = edgeFrame([k * X1, zf], [k * X0, zf - C1], [k * 10, 20]);
    panel(out, 'wall', inner.F, -inner.half, inner.half, FOOT, PTOP, 0, body);
    // Set-back link with its own framed arch between block and tower.
    const L = frame(k * 13.3, (START + tz) / 2, k * 90),
      h = (START - tz) / 2;
    panel(out, 'wall', L, -h, h, FOOT, PTOP, 0, body);
    panel(
      out,
      'wall',
      frame(k * ((PX + 13.3) / 2), START, 180),
      -(PX - 13.3) / 2,
      (PX - 13.3) / 2,
      FOOT,
      PTOP,
      0,
      detail ? stone2 : farStone,
    );
    if (detail) {
      blueBand(out, L, 5.2, 0.2, 14.8, 0, detail);
      if (detail === 2) {
        frieze(out, L, [-2.4, 0, 2.4], 1.9, 11.2, 13.4, 0, 2);
        shape(out, 'trim', L, pointed(0, 3.2, 0.2, 7, 3, 8), 0.05, blue);
        shape(out, 'trim', L, pointed(0, 2.95, 3.4, 7, 2.7, 8), 0.09, screen);
        panel(out, 'glass', L, -2.95, 2.95, 0.2, 3.4, 0.09, dark);
      }
    }
    // Court side of the wing.
    const C = frame(k * 6.4, 7.1, k * -90);
    panel(out, 'wall', C, -15.8, 15.8, 3.5, PTOP, 0, detail ? stone2 : farStone);
    if (detail === 2)
      for (let i = 0; i < 9; i++)
        for (const y of [8, 11.6])
          shape(out, 'trim', C, pointed(-10 + i * 2.6, 0.62, y, y + 1.1, 0.7, 4), 0.05, pale);
    const x0 = 6.4,
      wing = [
        [x0, tz - 1.7],
        [x0, 22.9],
        [0, 22.9],
        [0, zf - C1],
        [X0, zf - C1],
        [X1, zf],
        [X2, zf],
        [PX, cz],
        [PX, START],
        [13.3, START],
        [13.3, tz - 1.7],
      ];
    flat(
      out,
      'roof',
      wing.map(([x, z]) => [k * x, z]),
      PTOP - (detail === 2 ? 0.5 : 0),
      roofTint,
    );
  }
  if (detail === 2) {
    // Upstand around the outer edge, the court and the set-back link.
    slab(
      out,
      'wall',
      frame(0, zf - C1, 0),
      [-X0, X0],
      [PTOP - 0.5, PTOP],
      [-0.35, 0],
      stone2,
      'fu',
    );
    for (const k of [-1, 1]) {
      slab(
        out,
        'wall',
        frame(k * 6.4, (tz + 22.9) / 2, k * -90),
        [-(22.9 - tz) / 2, (22.9 - tz) / 2],
        [PTOP - 0.5, PTOP],
        [-0.35, 0],
        stone2,
        'fu',
      );
      slab(
        out,
        'wall',
        frame(k * 13.3, (START + tz) / 2, k * 90),
        [-(START - tz) / 2, (START - tz) / 2],
        [PTOP - 0.5, PTOP],
        [-0.35, 0],
        stone2,
        'fu',
      );
      slab(
        out,
        'wall',
        frame(k * ((PX + 13.3) / 2), START, 180),
        [-(PX - 13.3) / 2, (PX - 13.3) / 2],
        [PTOP - 0.5, PTOP],
        [-0.35, 0],
        stone2,
        'fu',
      );
      const run = [
        [X0, zf - C1],
        [X1, zf],
        [X2, zf],
        [PX, cz],
        [PX, START],
      ];
      for (let i = 0; i + 1 < run.length; i++) {
        const e = edgeFrame(
          [k * run[i][0], run[i][1]],
          [k * run[i + 1][0], run[i + 1][1]],
          i ? [0, 20] : [k * 10, 20],
        );
        slab(out, 'wall', e.F, [-e.half, e.half], [PTOP - 0.5, PTOP], [-0.35, 0], stone2, 'fu');
      }
    }
  }
  flat(
    out,
    'roof',
    [
      [-6.4, tz - 1.8],
      [6.4, tz - 1.8],
      [6.4, 22.9],
      [-6.4, 22.9],
    ],
    3.5,
    stone2,
  );
  panel(
    out,
    'wall',
    frame(0, 22.9, 180),
    -6.4,
    6.4,
    3.5,
    PTOP - 0.5,
    0,
    detail ? stone2 : farStone,
  );
  // Entrance bay with the great arch.
  const E = frame(0, zf - C1, 0);
  panel(out, 'wall', E, -X0, X0, FOOT, PTOP, 0, body);
  if (detail) {
    blueBand(out, E, 4.7, 0, 14.5, 0, detail);
    if (detail === 2) {
      panel(out, 'trim', E, -3, 3, 0, 11.6, 0.03, blue);
      panel(out, 'trim', E, -2.86, 2.86, 0, 11.45, 0.06, stone);
      shape(out, 'trim', E, pointed(0, 2.75, 0, 7.6, 2.9, 8), 0.09, blue);
      shape(out, 'trim', E, pointed(0, 2.5, 0, 7.6, 2.6, 8), 0.12, pale);
      frieze(out, E, [-1.95, 0, 1.95], 1.8, 11.8, 13.5, 0, 2);
      panel(out, 'glass', E, -2.3, 2.3, 0, 3.4, 0.16, dark);
      for (const s of [-1.15, 0, 1.15])
        panel(out, 'trim', E, s - 0.05, s + 0.05, 0, 3.4, 0.2, steel);
    } else shape(out, 'trim', E, pointed(0, 2.75, 0, 7.6, 2.9, 4), 0.1, pale);
  }
  // Entrance canopy out to the drive.
  const K = frame(0.6, 0, 0);
  slab(out, 'trim', K, [-2.4, 2.4], [3.8, 4.3], [zf - C1, 50.3], awning, detail === 2 ? 'b' : 'bu');
  if (detail === 2) {
    for (const z of [43, 49.6])
      for (const s of [-2.1, 2.1])
        lathe(
          out,
          'trim',
          [0.6 + s, z],
          [
            [0.1, FOOT],
            [0.1, 3.8],
          ],
          6,
          steel,
        );
  }
  // Raised attic with the name of the building, here a plain green strip.
  const a = 8.7,
    b = 11.3,
    z0 = 22.9,
    z1 = 30.2,
    ring = [
      [-a, z1],
      [a, z1],
      [b, z1 - 1.7],
      [b, z0],
      [-b, z0],
      [-b, z1 - 1.7],
    ];
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length],
      e = edgeFrame(p, q, [0, 26]);
    panel(out, 'wall', e.F, -e.half, e.half, PTOP - 0.5, ATTIC, 0, body);
    if (detail < 2) return;
    const at3 = [
      [-7.2, -5, -2, 0, 2, 5, 7.2],
      [0],
      [-1.4, 1.4],
      [-8.5, -5.1, -1.7, 1.7, 5.1, 8.5],
      [-1.4, 1.4],
      [0],
    ][i];
    for (const s of at3) motif(out, e.F, s, 1.7, 16.1, 18, 0);
    if (!i) panel(out, 'trim', e.F, -3, 3, 18.35, 18.85, 0.05, sign);
  });
  flat(out, 'roof', ring, ATTIC, roofTint);
  if (detail === 2)
    for (const s of [-8.4, 8.4])
      lathe(
        out,
        'trim',
        [s, 26.5],
        [
          [1.9, ATTIC],
          [1.9, ATTIC + 1.2],
          [1.6, ATTIC + 1.2],
          [1.6, ATTIC + 0.1],
        ],
        12,
        steel,
      );
}
function build(out, detail) {
  tower(out, detail);
  block(out, detail);
}
/** The far level is drawn without textures: each tint is multiplied by the mean tone of the surface that stands there near by. */
const PLAIN = {
  wall: [0.71, 0.71, 0.68],
  roof: [0.4, 0.4, 0.39],
  base: [0.71, 0.71, 0.68],
};
const plain = (out) => ({
  addTriangle: (slot, ref, points, normal, uv, tint) =>
    out.addTriangle(
      slot,
      ref,
      points,
      normal,
      uv,
      PLAIN[slot] ? tint.map((v, i) => v * PLAIN[slot][i]) : tint,
    ),
});
export const buildSkyline = (out) => build(plain(out), 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
