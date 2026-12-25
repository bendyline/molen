/**
 * Charbagh railway station, Lucknow (1914-1925): a long red and white front of octagonal piers with small domed
 * kiosks, six tall domed towers, a central hall of five ogee arches behind an arcaded porch, and two side halls
 * with porches of their own.
 *
 * Model axes: +Z the forecourt side (north), +X to the west (to the right as seen from the forecourt), y 0 the
 * forecourt. The plan follows OpenStreetMap way 101225610; positions along the front and all heights were solved
 * from five open photographs (reference-rights/open-review.md).
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  brick: { graph: 'plaster_lime', slot: 'wall', roughness: 0.9, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.86, metallic: 0 },
  dome: { graph: 'plaster_lime', slot: 'roof', roughness: 0.8, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  paving: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
};

const red = rgb('a8453f'),
  redDeep = rgb('8f3b37'),
  white = rgb('f0eadd'),
  shade = rgb('d9d1c2'),
  cream = rgb('ece4d2'),
  dark = rgb('4d4a4c'),
  pane = rgb('6f7477'),
  deckTint = rgb('b3ada0'),
  inner = rgb('cfc6b5'),
  plinth = rgb('8d6f63');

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

/** Heights over the forecourt. */
const RED = 9.7,
  LEDGE = 11.1,
  ROOF = 11.7,
  TOP = 12.6,
  PORCH = 5.7,
  FOOT = -5.6;
const OUT = (F) => ({ o: F.o, s: neg(F.s), n: neg(F.n) });
const span = (list) => [Math.min(...list), Math.max(...list)];

/** Flat plate with an arched head, `d` in front of the wall plane. */
function plate(out, slot, F, o, d, tint) {
  const line = arch(o.half, o.spring, o.rise ?? 0, o.n ?? 6, o.pointed ?? true);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad(
      out,
      slot,
      at(F, o.s + a[0], o.sill, d),
      at(F, o.s + b[0], o.sill, d),
      at(F, o.s + b[0], b[1], d),
      at(F, o.s + a[0], a[1], d),
      F.n,
      tint,
    );
  }
}
/** Octagonal pier with a domed kiosk: red shaft, white shaft with dark slots, sloping eave, red ring, dome, finial. */
function pier(out, x, z, p, detail, from = FOOT) {
  const n = detail > 1 ? 8 : detail ? 6 : 4,
    { r, band, eave, top, wide, cup } = p,
    turn = { turn: 0.5 };
  if (band > from + 0.1)
    lathe(
      out,
      'brick',
      [x, z],
      [
        [r * 1.06, from],
        [r * 1.06, band],
      ],
      n,
      red,
      turn,
    );
  const shaft =
    detail > 1
      ? [
          [r * 1.06, band],
          [r, band + 0.12],
        ]
      : [[r, band]];
  lathe(
    out,
    'trim',
    [x, z],
    [
      ...shaft,
      [r, eave - 0.25],
      [wide, eave - 0.32],
      [detail ? r * 1.05 : cup, eave + 0.18],
      ...(detail > 1 ? [[cup * 1.16, eave + 0.2]] : []),
    ],
    n,
    white,
    turn,
  );
  if (detail) {
    const ring = eave + 0.2 + (top - eave) * 0.12;
    lathe(
      out,
      'brick',
      [x, z],
      [
        [cup * 1.16, eave + 0.2],
        [cup * 1.13, ring + 0.14],
      ],
      n,
      red,
      turn,
    );
    const m = detail > 1 ? 12 : n,
      h = top - ring - 0.14;
    const curve =
      detail > 1
        ? [
            [1.13, 0],
            [1.06, 0.1],
            [1.08, 0.38],
            [0.94, 0.66],
            [0.62, 0.88],
            [0.16, 1],
          ]
        : [
            [1.13, 0],
            [0.98, 0.6],
            [0.1, 1],
          ];
    lathe(
      out,
      'dome',
      [x, z],
      curve.map(([q, t]) => [cup * q, ring + 0.14 + h * t]),
      m,
      cream,
      turn,
    );
    if (detail > 1)
      lathe(
        out,
        'trim',
        [x, z],
        [
          [0.05 + cup * 0.07, top - 0.03],
          [0.02, top + cup * 0.95],
        ],
        4,
        white,
        turn,
      );
  } else
    lathe(
      out,
      'dome',
      [x, z],
      [
        [cup * 1.13, eave + 0.18],
        [0.3, top],
      ],
      n,
      cream,
      { ...turn, cap: true },
    );
  if (detail > 1) {
    const lo = band + 0.45,
      hi = eave - 0.95,
      apothem = r * Math.cos(Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const a = i * 45,
        F = frame(x + apothem * Math.sin(a * DEG), z + apothem * Math.cos(a * DEG), a);
      plate(
        out,
        'brick',
        F,
        { s: 0, half: r * 0.17, sill: lo, spring: hi, rise: r * 0.2, n: 2 },
        0.04,
        redDeep,
      );
    }
  }
}
const SMALL = { r: 0.92, band: RED, eave: 13.1, top: 14.8, wide: 1.75, cup: 0.78 },
  REAR = { r: 0.8, band: RED, eave: 13.4, top: 14.9, wide: 1.6, cup: 0.72 },
  TALL = { r: 1.4, band: RED, eave: 15.2, top: 17.5, wide: 2.75, cup: 1.08 },
  LOW = { r: 0.72, band: 5.1, eave: 8, top: 9.4, wide: 1.4, cup: 0.64 },
  SIDE = { r: 0.85, band: 7.1, eave: 10.2, top: 11.7, wide: 1.65, cup: 0.74 };

/** Domed octagonal tower on `y`: panelled drum, belt, open arcade, wide eave, red ring and dome. */
function tower(out, x, z, y, detail) {
  const n = 8,
    c = [x, z],
    R = 3.45;
  const lv = (h) => y + h;
  lathe(
    out,
    'brick',
    c,
    [
      [R + 0.12, lv(0)],
      [R + 0.12, lv(2.05)],
    ],
    n,
    red,
  );
  lathe(
    out,
    'trim',
    c,
    [
      [R + 0.12, lv(2.05)],
      [R + 0.3, lv(2.15)],
      [R + 0.3, lv(2.6)],
      [R, lv(2.7)],
      [R, lv(3.3)],
    ],
    n,
    white,
  );
  const eave = lv(7.95);
  if (detail) {
    const a = R * Math.cos(Math.PI / 8),
      half = R * Math.sin(Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const deg = i * 45,
        F = frame(x + a * Math.sin(deg * DEG), z + a * Math.cos(deg * DEG), deg),
        o = {
          s: 0,
          half: 0.78,
          sill: lv(3.3),
          spring: lv(5.7),
          rise: 0.85,
          n: detail > 1 ? 6 : 2,
          pointed: true,
          depth: detail > 1 ? 0.5 : 0.01,
          open: true,
          side: ['trim', shade],
        };
      wall(out, 'brick', F, -half, half, lv(3.3), lv(7.2), 0, red, [o]);
      if (detail > 1) {
        const G = OUT(F),
          h2 = (a - 0.5) * Math.tan(Math.PI / 8);
        wall(out, 'trim', { ...G, o: at(F, 0, 0, -0.5) }, -h2, h2, lv(3.3), lv(7.2), 0, inner, [
          { ...o, depth: 0 },
        ]);
        archBand(out, 'trim', F, o, 0.2, 0, 0.07, white);
        slab(out, 'trim', F, [-0.78, 0.78], [lv(3.3), lv(3.95)], [-0.3, -0.1], white, 'u');
        for (const s of [-0.62, 0.62]) {
          plate(
            out,
            'trim',
            F,
            { s, half: 0.4, sill: lv(0.35), spring: lv(1.5), rise: 0.3, n: 2 },
            0.17,
            white,
          );
          plate(
            out,
            'brick',
            F,
            { s, half: 0.21, sill: lv(0.5), spring: lv(1.4), rise: 0.22, n: 2 },
            0.21,
            redDeep,
          );
        }
        for (const s of [-0.95, 0.95]) lozenge(out, 'trim', F, s, lv(6.85), 0.2, 0.06, white);
      } else
        plate(
          out,
          'trim',
          F,
          { s: 0, half: 0.4, sill: lv(0.4), spring: lv(1.6), rise: 0.2, n: 2 },
          0.17,
          white,
        );
    }
    flat(out, 'trim', ring8(x, z, R - 0.1), lv(3.3), shade);
    flat(out, 'trim', ring8(x, z, R - 0.1), lv(7.2), inner, false);
  } else {
    lathe(
      out,
      'brick',
      c,
      [
        [R, lv(3.3)],
        [R, lv(7.2)],
      ],
      n,
      rgb('b18c80'),
    );
  }
  lathe(
    out,
    'trim',
    c,
    [
      [R, lv(7.2)],
      [R + 0.06, eave - 0.1],
      [5.15, eave - 0.3],
      [5.15, eave - 0.18],
      [R - 0.05, eave + 0.65],
      [R - 0.05, eave + 0.95],
    ],
    n,
    white,
  );
  lathe(
    out,
    'brick',
    c,
    [
      [R - 0.05, eave + 0.95],
      [R - 0.1, eave + 1.6],
    ],
    n,
    red,
  );
  const m = detail > 1 ? 24 : detail ? 12 : 8,
    b = eave + 1.6;
  const curve = detail
    ? [
        [3.3, 0],
        [2.95, 0.12],
        [3.02, 1],
        [2.95, 1.7],
        [2.62, 2.4],
        [2.02, 2.95],
        [1.2, 3.35],
        [0.15, 3.65],
      ]
    : [
        [3.3, 0],
        [3, 1.4],
        [2, 2.9],
        [0.1, 3.6],
      ];
  lathe(
    out,
    'dome',
    c,
    curve.map(([r, h]) => [r, b + h]),
    m,
    cream,
  );
  if (detail)
    lathe(
      out,
      'brick',
      c,
      [
        [1.25, b + 3.36],
        [0.12, b + 3.85],
      ],
      m > 12 ? 12 : 6,
      redDeep,
    );
  if (detail > 1)
    lathe(
      out,
      'trim',
      c,
      [
        [0.16, b + 3.6],
        [0.22, b + 4.1],
        [0.03, b + 4.95],
      ],
      6,
      white,
    );
}
const ring8 = (x, z, r) =>
  Array.from({ length: 8 }, (_, i) => [
    x + r * Math.sin((i + 0.5) * 45 * DEG),
    z + r * Math.cos((i + 0.5) * 45 * DEG),
  ]);
/** Eight-sided medallion on a wall. */
function lozenge(out, slot, F, s, h, r, d, tint) {
  const p = Array.from({ length: 8 }, (_, i) =>
    at(F, s + r * Math.cos((i * Math.PI) / 4), h + r * Math.sin((i * Math.PI) / 4), d),
  );
  for (let i = 1; i < 7; i++) tri(out, slot, p[0], p[i], p[i + 1], F.n, tint);
}
/** White frieze, ledge and red parapet with white balustrade fields, from `lo` (top of the red wall) up. */
function crown(out, F, s0, s1, lo, detail, thick = 0.4) {
  const k = lo - RED,
    [ledge, roof, top] = [LEDGE + k, ROOF + k, TOP + k];
  if (s1 - s0 < 0.2) return;
  if (!detail) {
    panel(out, 'trim', F, s0, s1, lo, roof, 0.12, white);
    panel(out, 'brick', F, s0, s1, roof, top, 0.12, red);
    quad(
      out,
      'trim',
      at(F, s0, top, 0.12),
      at(F, s1, top, 0.12),
      at(F, s1, top, -0.3),
      at(F, s0, top, -0.3),
      UP,
      white,
    );
    panel(out, 'brick', OUT(F), -s1, -s0, roof, top, 0.3, red);
    return;
  }
  slab(out, 'trim', F, [s0, s1], [lo, ledge], [-0.05, 0.12], white, 'bt');
  slab(out, 'trim', F, [s0, s1], [ledge, ledge + 0.16], [-0.05, 0.7], white, 'b');
  slab(out, 'trim', F, [s0, s1], [ledge + 0.16, roof], [-thick, 0.1], white, 'ut');
  slab(out, 'brick', F, [s0, s1], [roof, top - 0.14], [-thick, 0.06], red, 'ut');
  slab(out, 'trim', F, [s0, s1], [top - 0.14, top], [-thick - 0.05, 0.16], white, '');
  if (detail > 1) {
    const n = Math.max(1, Math.round((s1 - s0) / 3.2)),
      w = (s1 - s0) / n;
    for (let i = 0; i < n; i++) {
      const m = s0 + (i + 0.5) * w,
        h = w * 0.3;
      panel(out, 'trim', F, m - h, m + h, roof + 0.02, top - 0.14, 0.1, shade);
      const q = Math.round((2 * h) / 0.42);
      for (let j = 0; j < q; j++) {
        const s = m - h + ((j + 0.5) * 2 * h) / q;
        panel(out, 'trim', F, s - 0.06, s + 0.06, roof + 0.12, top - 0.24, 0.14, dark);
      }
    }
  }
}
/** Blind ogee arch in a red wall: white frame and field, three dark lancets and two small ones, medallions. */
const ogee = (s, sill, spring, half, rise, n) => ({
  s,
  half,
  sill,
  spring,
  rise,
  n,
  pointed: true,
  depth: 0.3,
  back: ['trim', white],
  side: ['trim', white],
});
function ogeeTrim(out, F, o, detail) {
  if (detail > 1) archBand(out, 'trim', F, o, 0.32, 0, 0.1, white);
  const L = [
    [0, 1],
    [-0.62, 0.86],
    [0.62, 0.86],
    [-1.7, 0.4],
    [1.7, 0.4],
  ];
  for (const [ds, t] of detail > 1 ? L : L.slice(0, 1))
    plate(
      out,
      'trim',
      F,
      {
        s: o.s + (ds * o.half) / 2.55,
        half: detail > 1 ? 0.17 : 0.8,
        sill: o.sill + 0.1,
        spring: o.sill + (o.spring + o.rise - o.sill) * t * 0.7,
        rise: 0.25,
        n: 2,
      },
      -0.26,
      detail > 1 ? dark : pane,
    );
  if (detail > 1)
    for (const k of [-1, 1])
      lozenge(
        out,
        'trim',
        F,
        o.s + k * (o.half + 0.55),
        o.spring + o.rise * 0.55,
        0.42,
        0.08,
        white,
      );
}

/** Arcaded porch in front of a hall: `groups` of three arches between red piers, one wide arch at each end. */
function porch(out, cx, half, z0, z1, groups, detail) {
  const F = frame(cx, z1, 0),
    pitch = (2 * half) / groups,
    lobes = detail > 1 ? 6 : 2,
    holes = [];
  const [s0, s1] = [-half, half];
  for (let g = 0; g < groups; g++)
    for (const k of [-1, 0, 1])
      holes.push({
        s: s0 + (g + 0.5) * pitch + k * 2.5,
        half: 0.72,
        sill: 0.3,
        spring: 1.95,
        rise: 0.8,
        n: lobes,
        pointed: true,
        depth: 0.55,
        open: true,
        side: ['trim', shade],
      });
  const back = (W, a, b, list) =>
    wall(
      out,
      'trim',
      { ...OUT(W), o: at(W, 0, 0, -0.55) },
      -b,
      -a,
      0.3,
      4.9,
      0,
      inner,
      list.map((o) => ({ ...o, s: -o.s, depth: 0 })),
    );
  if (detail) {
    wall(out, 'trim', F, s0, s1, 0.3, 4.1, 0, white, holes);
    if (detail > 1) back(F, s0 + 0.55, s1 - 0.55, holes);
    for (let g = 0; g < groups; g++) {
      const m = s0 + (g + 0.5) * pitch;
      for (const s of [m - 1.25, m + 1.25])
        slab(out, 'brick', F, [s - 0.29, s + 0.29], [0.3, 3.95], [0, 0.12], red, 'bu');
      if (detail > 1)
        for (const k of [-1, 0, 1])
          for (const q of [-0.66, 0.66])
            lozenge(out, 'brick', F, m + k * 2.5 + q, 3.42, 0.2, 0.05, redDeep);
    }
  } else {
    panel(out, 'trim', F, s0, s1, 0, 4.1, 0, white);
    for (let g = 0; g < groups; g++)
      panel(out, 'trim', F, s0 + g * pitch + 1.4, s0 + (g + 1) * pitch - 1.4, 0.3, 2.6, 0.12, pane);
  }
  for (let g = 0; g <= groups; g++) {
    const s = s0 + g * pitch,
      [a, b] = [Math.max(s0, s - 1.1), Math.min(s1, s + 1.1)];
    slab(out, 'brick', F, [a, b], [0, 4.1], [0, 0.16], red, 'bu');
    if (!detail) continue;
    const m = g === 0 ? s + 0.7 : g === groups ? s - 0.7 : s;
    slab(out, 'brick', F, [m - 0.62, m + 0.62], [0, 4.1], [0.1, 0.5], red, 'bu');
    slab(out, 'trim', F, [m - 0.6, m + 0.6], [4.1, 6.15], [-0.35, 0.52], white, 'u');
    slab(out, 'trim', F, [m - 0.68, m + 0.68], [6.15, 6.3], [-0.43, 0.6], white, '');
  }
  slab(out, 'paving', F, [s0 - 0.5, s1 + 0.5], [FOOT, 0.3], [-(z1 - z0), 0.75], plinth, 'bu');
  const sides = [
    [frame(cx - half, (z0 + z1) / 2, 270), 0],
    [frame(cx + half, (z0 + z1) / 2, 90), 1],
  ];
  const h = (z1 - z0) / 2,
    big = {
      s: 0,
      half: Math.min(2.9, h - 1.3),
      sill: 0.3,
      spring: 2.1,
      rise: 2,
      n: detail > 1 ? 10 : 4,
      pointed: true,
      depth: 0.55,
      open: true,
      side: ['trim', shade],
    };
  for (const [G] of sides) {
    if (detail) {
      wall(out, 'brick', G, -h, h, 0.3, 4.1, 0, red, [big]);
      if (detail > 1) {
        archBand(out, 'trim', G, big, 0.38, 0, 0.1, white);
        back(G, -h + 0.55, h, [big]);
      }
    } else {
      panel(out, 'brick', G, -h, h, 0, 4.1, 0, red);
      panel(out, 'trim', G, -2.4, 2.4, 0.3, 3.4, 0.1, pane);
    }
  }
  const all = [[F, s0, s1], ...sides.map(([G]) => [G, -h, h])];
  for (const [G, a, b] of all) {
    const corner = G === F ? 0.1 : 0;
    slab(
      out,
      'trim',
      G,
      [a - corner, b + corner],
      [4.1, 4.75],
      [-0.55, 0.1],
      white,
      detail > 1 ? 't' : 'btu',
    );
    slab(
      out,
      'trim',
      G,
      [a - (G === F ? 0.75 : 0), b + (G === F ? 0.75 : 0)],
      [4.62, 4.75],
      [-0.05, 0.75],
      white,
      'b',
    );
    slab(out, 'trim', G, [a - corner, b + corner], [4.75, 5.05], [-0.35, 0.1], white, 'ut');
    slab(
      out,
      'brick',
      G,
      [a - 0.6 * corner, b + 0.6 * corner],
      [5.05, PORCH - 0.14],
      [-0.35, 0.06],
      red,
      'ut',
    );
    slab(
      out,
      'trim',
      G,
      [a - corner * 1.4, b + corner * 1.4],
      [PORCH - 0.14, PORCH],
      [-0.42, 0.14],
      white,
      '',
    );
  }
  const ring = [
    [cx - half + 0.3, z0],
    [cx + half - 0.3, z0],
    [cx + half - 0.3, z1 - 0.3],
    [cx - half + 0.3, z1 - 0.3],
  ];
  flat(out, 'deck', ring, 5.05, deckTint);
  if (detail > 1) flat(out, 'trim', ring, 4.7, inner, false);
}

/** Hall front: red wall of `bays` ogee arches between octagonal piers, over the porch roof. */
function hallFront(out, cx, z, bays, pitch, up, kind, detail) {
  const half = (bays * pitch) / 2,
    F = frame(cx, z, 0),
    k = up - RED,
    holes = Array.from({ length: bays }, (_, i) =>
      ogee((i + 0.5) * pitch - half, 5.4 + k * 0.7, 7.1 + k, 2.45, 1.75, detail > 1 ? 10 : 4),
    );
  const doors =
    detail > 1
      ? holes.map((o) => ({
          s: o.s,
          half: 2.2,
          sill: 0.3,
          spring: 2.4,
          rise: 1.5,
          n: 6,
          pointed: true,
          depth: 0.5,
          back: ['trim', dark],
          side: ['trim', shade],
        }))
      : [];
  if (detail) {
    wall(out, 'trim', F, -half, half, 0.3, 5.1, 0, inner, doors);
    wall(out, 'brick', F, -half, half, 5.1, up, 0, red, holes);
    for (const o of holes) ogeeTrim(out, F, o, detail);
  } else {
    panel(out, 'brick', F, -half, half, 4, up, 0, red);
    for (const o of holes) plate(out, 'trim', F, { ...o, n: 2 }, 0.1, shade);
  }
  crown(out, F, -half, half, up, detail);
  for (let i = 0; i <= bays; i++)
    if (detail || i % 2 === 0)
      pier(out, cx + i * pitch - half, z + 0.45, kind, detail, detail ? 5 : 5);
}

/** Square tower block with four tall octagonal piers; the front one has the giant arch. */
function gate(out, x, z, front, detail, drop = 0) {
  const w = 4.45,
    base = 14.6 - drop,
    q = drop ? { ...TALL, eave: TALL.eave - drop * 0.6, top: TALL.top - drop * 0.6 } : TALL;
  for (const [sx, sz] of [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ])
    if (detail || sz === 1) pier(out, x + sx * w, z + sz * w, q, detail);
  for (const deg of [0, 90, 180, 270]) {
    const F = frame(
        x + (w - 0.35) * Math.sin(deg * DEG),
        z + (w - 0.35) * Math.cos(deg * DEG),
        deg,
      ),
      giant = {
        s: 0,
        half: 2.55,
        sill: 0.3,
        spring: 6.1,
        rise: 2.3,
        n: detail > 1 ? 10 : 4,
        pointed: true,
        depth: 0.35,
        back: ['trim', white],
        side: ['trim', white],
      };
    if (deg === 0 && front && detail) {
      wall(out, 'brick', F, -w, w, FOOT, RED, 0, red, [giant]);
      if (detail > 1) {
        archBand(out, 'trim', F, giant, 0.42, 0, 0.12, white);
        for (const s of [-1.35, 0, 1.35]) {
          for (const [a, b] of [
            [0.9, 2.5],
            [3, 4.6],
            [6.1, 7.1],
          ])
            plate(
              out,
              'brick',
              F,
              { s, half: 0.36, sill: a, spring: b + (s ? 0 : a > 6 ? 0.5 : 0), rise: 0.2, n: 2 },
              -0.31,
              a > 6 ? dark : redDeep,
            );
          plate(
            out,
            'trim',
            F,
            { s, half: 0.34, sill: 4.95, spring: 5.5, rise: 0.25, n: 2 },
            -0.31,
            dark,
          );
        }
        for (const s of [-3, 3]) lozenge(out, 'trim', F, s, 8.6, 0.42, 0.08, white);
      }
    } else {
      panel(out, 'brick', F, -w, w, FOOT, RED, 0, red);
      if (deg === 0 && front) plate(out, 'trim', F, { ...giant, n: 2 }, 0.1, white);
    }
    crown(out, F, -w, w, RED, detail);
    const B = frame(x + 3.95 * Math.sin(deg * DEG), z + 3.95 * Math.cos(deg * DEG), deg);
    panel(out, 'trim', B, -3.95, 3.95, ROOF, base, 0, white);
    if (detail > 1) {
      for (const s of [-2.35, 2.35])
        panel(out, 'brick', B, s - 0.95, s + 0.95, 12.2, base - 0.75, 0.05, red);
      plate(
        out,
        'trim',
        B,
        { s: 0, half: 1.15, sill: 11.9, spring: base - 1.5, rise: 0.75, n: 6 },
        0.06,
        shade,
      );
    }
  }
  const h = 4.3;
  prism(
    out,
    'trim',
    [
      [x - h, z - h],
      [x + h, z - h],
      [x + h, z + h],
      [x - h, z + h],
    ],
    base - 0.35,
    base,
    white,
  );
  if (detail)
    flat(
      out,
      'trim',
      [
        [x - h, z - h],
        [x + h, z - h],
        [x + h, z + h],
        [x - h, z + h],
      ],
      base - 0.35,
      shade,
      false,
    );
  flat(
    out,
    'deck',
    [
      [x - w, z - w],
      [x + w, z - w],
      [x + w, z + w],
      [x - w, z + w],
    ],
    ROOF,
    deckTint,
  );
  tower(out, x, z, base, detail);
}

/** Two-storey wing between two towers with the low annex in front of it. */
function wing(out, x0, x1, zu, za, zb, detail) {
  const F = frame((x0 + x1) / 2, zu, 0),
    half = (x1 - x0) / 2,
    n = 5,
    pitch = (2 * half) / n;
  if (detail > 1) {
    const holes = [];
    for (let i = 0; i < n * 3; i++)
      holes.push({
        s: -half + ((i + 0.5) * pitch) / 3,
        half: 0.62,
        sill: 6.5,
        spring: 8.6,
        depth: 0.25,
        back: ['trim', pane],
        side: ['trim', shade],
      });
    wall(out, 'brick', F, -half, half, PORCH - 0.8, RED - 0.5, 0, red, holes);
    for (const o of holes) {
      slab(out, 'trim', F, [o.s - 0.95, o.s + 0.95], [8.75, RED - 0.4], [0, 0.1], white, 'bu');
      slab(out, 'trim', F, [o.s - 1, o.s + 1], [8.72, 8.84], [0, 0.5], white, 'b');
      for (const k of [-1, 1])
        panel(out, 'trim', F, o.s + k * 0.8 - 0.16, o.s + k * 0.8 + 0.16, 5.9, 8.72, 0.06, white);
      panel(out, 'trim', F, o.s - 0.6, o.s + 0.6, 9.75, 10.35, 0.16, dark);
    }
  } else {
    panel(out, 'brick', F, -half, half, PORCH - 0.8, RED - 0.5, 0, red);
    for (let i = 0; i < n; i++)
      panel(
        out,
        'trim',
        F,
        -half + i * pitch + 1.6,
        -half + (i + 1) * pitch - 1.6,
        6.4,
        8.8,
        0.08,
        detail ? rgb('b5aea3') : shade,
      );
  }
  slab(out, 'trim', F, [-half, half], [RED - 0.5, RED], [0, 0.12], white, 'bu');
  crown(out, F, -half, half, RED, detail);
  for (let i = 0; i <= n; i++) {
    const x = x0 + (i * (x1 - x0)) / n;
    if (i && i < n && (detail || i % 2)) pier(out, x, zu + 0.45, SMALL, detail, PORCH - 1);
  }
  // annex
  const G = frame((x0 + x1) / 2, za, 0);
  if (detail > 1) {
    const holes = [];
    for (let i = 0; i < n * 4; i++)
      for (const [a, b] of [[0.9, 2.3]])
        holes.push({
          s: -half + ((i + 0.5) * pitch) / 4,
          half: 0.5,
          sill: a,
          spring: b,
          depth: 0.2,
          back: ['trim', pane],
          side: ['trim', shade],
        });
    wall(out, 'brick', G, -half, half, FOOT, 2.75, 0, red, holes);
    wall(
      out,
      'brick',
      G,
      -half,
      half,
      2.75,
      4.1,
      0,
      red,
      holes.map((o) => ({ ...o, sill: 3.1, spring: 3.85 })),
    );
    for (const o of holes)
      slab(out, 'trim', G, [o.s - 0.75, o.s + 0.75], [2.42, 2.54], [0, 0.4], white, 'b');
    slab(out, 'trim', G, [-half, half], [2.7, 2.85], [0, 0.1], white, 'bu');
  } else panel(out, 'brick', G, -half, half, FOOT, 4.1, 0, red);
  slab(out, 'trim', G, [-half, half], [4.1, 4.75], [-0.05, 0.1], white, 'bt');
  slab(out, 'trim', G, [-half, half], [4.62, 4.75], [-0.05, 0.65], white, 'b');
  slab(out, 'brick', G, [-half, half], [4.75, PORCH - 0.14], [-0.35, 0.06], red, 'ut');
  slab(out, 'trim', G, [-half, half], [PORCH - 0.14, PORCH], [-0.42, 0.14], white, '');
  if (detail)
    for (let i = 0; i < n; i++)
      slab(
        out,
        'trim',
        G,
        [-half + (i + 0.5) * pitch - 0.55, -half + (i + 0.5) * pitch + 0.55],
        [2.9, 6.1],
        [-0.3, 0.32],
        white,
        'u',
      );
  flat(
    out,
    'deck',
    [
      [x0, zu],
      [x1, zu],
      [x1, za - 0.3],
      [x0, za - 0.3],
    ],
    4.95,
    deckTint,
  );
  flat(
    out,
    'deck',
    [
      [x0, zb],
      [x1, zb],
      [x1, zu - 0.35],
      [x0, zu - 0.35],
    ],
    ROOF,
    deckTint,
  );
}

/** Track side of the station: plain walls, parapet, small kiosks and the platform canopy. */
function trackSide(out, detail) {
  const F = frame(0, -16.6, 180),
    L = 101.7;
  panel(out, 'brick', F, -L, L, FOOT, RED, 0, red);
  crown(out, F, -L, L, RED, detail ? 1 : 0);
  if (detail > 1)
    for (let i = 0; i < 47; i++) {
      const s = -L + 2 + i * 4.3;
      if (Math.abs(Math.abs(s) - 33) > 6) {
        plate(out, 'trim', F, { s, half: 1, sill: 5.6, spring: 7.6, rise: 0.8, n: 4 }, 0.05, white);
        plate(
          out,
          'trim',
          F,
          { s, half: 0.72, sill: 5.8, spring: 7.5, rise: 0.6, n: 4 },
          0.09,
          pane,
        );
        plate(
          out,
          'trim',
          F,
          { s, half: 1.1, sill: 0.3, spring: 2.6, rise: 0.8, n: 4 },
          0.05,
          dark,
        );
      }
    }
  if (detail)
    for (const x of [
      -23.6, -14.15, -4.7, 4.7, 14.15, 23.6, 43.2, 53, 62.8, 72.6, 82.4, -43.2, -53, -62.8, -72.6,
      -82.4,
    ])
      if (detail > 1 || Math.abs(x) > 40)
        pier(out, x, -16.2, REAR, detail, detail > 1 ? RED : ROOF);
  const [a, b, z] = [-151, 139, -21.1];
  prism(
    out,
    'deck',
    [
      [a, z],
      [b, z],
      [b, -16.4],
      [a, -16.4],
    ],
    4.35,
    4.6,
    deckTint,
  );
  flat(
    out,
    'deck',
    [
      [a, z],
      [b, z],
      [b, -16.4],
      [a, -16.4],
    ],
    4.35,
    shade,
    false,
  );
  if (detail > 1)
    for (let x = a + 1; x < b; x += 9.6)
      slab(
        out,
        'trim',
        frame(x, z + 0.6, 180),
        [-0.16, 0.16],
        [FOOT, 4.36],
        [-0.16, 0.16],
        pane,
        'tu',
      );
}

/** Side hall of three bays with its porch, `s` 1 for the west one, -1 for the east one. */
function sideHall(out, s, detail) {
  const cx = s * 117.5,
    z = 8.2,
    up = 7.1,
    kind = SIDE,
    ends = span([s * 101.6, s * 139]),
    roof = ROOF + up - RED;
  porch(out, cx, 14.6, z, 20.5, 3, detail);
  hallFront(out, cx, z, 3, 9.6, up, kind, detail);
  for (const e of [span([s * 101.6, s * 103.1]), span([s * 131.9, s * 139])]) {
    const m = (e[0] + e[1]) / 2,
      F = frame(m, z, 0),
      h = (e[1] - e[0]) / 2;
    panel(out, 'brick', F, -h, h, FOOT, up, 0, red);
    crown(out, F, -h, h, up, detail);
    if (detail > 1 && h > 2) {
      panel(out, 'trim', F, -1, 1, 0.8, 4.6, 0.05, white);
      panel(out, 'trim', F, -0.6, 0.6, 2, 4, 0.1, pane);
    }
  }
  for (const x of ends) {
    const deg = x < cx ? 270 : 90,
      F = frame(x, (z - 16.6) / 2, deg),
      h = (z + 16.6) / 2;
    panel(out, 'brick', F, -h, h, FOOT, up, 0, red);
    crown(out, F, -h, h, up, detail ? 1 : 0);
  }
  const F = frame(cx + s * 2.8, -16.6, 180);
  panel(out, 'brick', F, -18.7, 18.7, FOOT, up, 0, red);
  crown(out, F, -18.7, 18.7, up, detail ? 1 : 0);
  flat(
    out,
    'deck',
    [
      [ends[0], -16.4],
      [ends[1], -16.4],
      [ends[1], z - 0.2],
      [ends[0], z - 0.2],
    ],
    roof,
    deckTint,
  );
  if (detail) {
    pier(out, s * 139, z - 0.1, kind, detail);
    for (const x of [103.1, 117.5, 131.9])
      pier(out, s * x, -16.2, { ...REAR, band: up, eave: 10.8, top: 12.2 }, detail, up);
  }
}
/** End tower with its two-storey porch and the link to the side hall. */
function endTower(out, s, detail) {
  const x = s * 97,
    z = -4.6;
  gate(out, x, z, false, detail, 2);
  const [w, z0, z1, h] = [3.95, -0.4, 6.6, 5.6],
    F = frame(x, z1, 0);
  const doors =
    detail > 1
      ? [
          {
            s: 0,
            half: 1.7,
            sill: 0.2,
            spring: 2.5,
            rise: 1.3,
            n: 8,
            pointed: true,
            depth: 0.5,
            back: ['trim', dark],
            side: ['trim', white],
          },
        ]
      : [];
  wall(out, 'brick', F, -w, w, FOOT, h - 0.9, 0, red, doors);
  if (doors[0]) archBand(out, 'trim', F, doors[0], 0.35, 0, 0.1, white);
  else
    plate(out, 'trim', F, { s: 0, half: 1.8, sill: 0.2, spring: 2.6, rise: 1.3, n: 2 }, 0.08, pane);
  for (const [k, deg] of [
    [-1, 270],
    [1, 90],
  ])
    panel(
      out,
      'brick',
      frame(x + k * w, (z0 + z1) / 2, deg),
      -(z1 - z0) / 2,
      (z1 - z0) / 2,
      FOOT,
      h - 0.9,
      0,
      red,
    );
  const ring = [
    [x - w - 0.1, z0],
    [x + w + 0.1, z0],
    [x + w + 0.1, z1 + 0.1],
    [x - w - 0.1, z1 + 0.1],
  ];
  prism(out, 'trim', ring, h - 0.9, h + 0.7, white, { topSlot: 'deck', topTint: deckTint });
  // upper arch on the tower front, over the balcony
  const T = frame(x, z + 4.1, 0);
  if (detail) {
    plate(
      out,
      'trim',
      T,
      { s: 0, half: 2.6, sill: h + 0.7, spring: 7.4, rise: 1.7, n: detail > 1 ? 10 : 4 },
      0.08,
      white,
    );
    plate(
      out,
      'trim',
      T,
      { s: 0, half: 2.1, sill: h + 0.7, spring: 7.3, rise: 1.35, n: detail > 1 ? 10 : 4 },
      0.13,
      pane,
    );
    for (const k of [-1, 1])
      for (const zz of detail > 1 ? [z1 - 0.3, 1.8] : [z1 - 0.3])
        pier(out, x + k * (w - 0.2), zz, LOW, detail, FOOT);
  }
}
/** Low corner pavilion at the east end, on its own mapped outline. */
function corner(out, detail) {
  const [x0, x1, z0, z1, h] = [-173.3, -153, -12.5, 10, 5.4],
    faces = [
      [(x0 + x1) / 2, z1, 0, (x1 - x0) / 2],
      [x0, (z0 + z1) / 2, 270, (z1 - z0) / 2],
      [x1, (z0 + z1) / 2, 90, (z1 - z0) / 2],
      [(x0 + x1) / 2, z0, 180, (x1 - x0) / 2],
    ];
  for (const [x, z, deg, half] of faces) {
    const F = frame(x, z, deg),
      n = Math.round(half / 3.4),
      holes =
        detail > 1
          ? Array.from({ length: n }, (_, i) => ({
              s: -half + ((i + 0.5) * 2 * half) / n,
              half: 1.7,
              sill: 0.4,
              spring: 2.6,
              rise: 1.4,
              n: 8,
              pointed: true,
              depth: 0.3,
              back: ['trim', white],
              side: ['trim', white],
            }))
          : [];
    wall(out, 'brick', F, -half, half, FOOT, h, 0, red, holes);
    for (const o of holes) {
      archBand(out, 'trim', F, o, 0.3, 0, 0.1, white);
      plate(
        out,
        'trim',
        F,
        { s: o.s, half: 0.55, sill: 0.45, spring: 2.3, rise: 0.4, n: 4 },
        -0.26,
        dark,
      );
    }
    if (detail === 1)
      for (let i = 0; i < n; i++)
        plate(
          out,
          'trim',
          F,
          {
            s: -half + ((i + 0.5) * 2 * half) / n,
            half: 1.6,
            sill: 0.4,
            spring: 2.6,
            rise: 1.4,
            n: 2,
          },
          0.08,
          shade,
        );
    crown(out, F, -half, half, h, detail);
  }
  flat(
    out,
    'deck',
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    h + 2,
    deckTint,
  );
  const kind = { ...SIDE, r: 0.95, band: h, eave: 8.9, top: 10.7, cup: 0.86, wide: 1.85 };
  if (detail)
    for (const x of [x0, x1, ...(detail > 1 ? [(x0 + x1) / 2] : [])])
      for (const z of [z0, z1]) pier(out, x, z, kind, detail);
  // link with three arches
  const [a, b, zl] = [-153.2, -138.8, 5.3],
    L = frame((a + b) / 2, zl, 0),
    w = (b - a) / 2,
    three =
      detail > 1
        ? [-4.4, 0, 4.4].map((s) => ({
            s,
            half: 1.3,
            sill: 0.3,
            spring: 2.2,
            rise: 1.1,
            n: 8,
            pointed: true,
            depth: 0.4,
            back: ['trim', dark],
            side: ['trim', shade],
          }))
        : [];
  wall(out, 'brick', L, -w, w, FOOT, 4.1, 0, red, three);
  for (const o of three) archBand(out, 'trim', L, o, 0.28, 0, 0.1, white);
  slab(out, 'trim', L, [-w, w], [4.1, 5.5], [-0.3, 0.1], white, 'u');
  const B = frame((a + b) / 2, -12.3, 180);
  panel(out, 'brick', B, -w, w, FOOT, 5.5, 0, red);
  flat(
    out,
    'deck',
    [
      [a, -12.3],
      [b, -12.3],
      [b, zl - 0.3],
      [a, zl - 0.3],
    ],
    5.4,
    deckTint,
  );
}
/** Plain low blocks at the west end, on the mapped outline. */
function westEnd(out, detail) {
  const low = rgb('b9675c');
  const blocks = [
    [
      [
        [139, -16.4],
        [214.5, -16.4],
        [214.5, 8.7],
        [139, 8.7],
      ],
      5.4,
    ],
    [
      [
        [214.5, -16.4],
        [241.6, -16.4],
        [241.6, 2.7],
        [236.9, 2.7],
        [236.9, 10],
        [229.7, 10],
        [229.7, 41.2],
        [220.4, 41.2],
        [220.4, 16.5],
        [214.5, 16.5],
      ],
      4.8,
    ],
    [
      [
        [139, -21.1],
        [284.3, -21.1],
        [284.3, -8.6],
        [241.6, -8.6],
        [241.6, -16.4],
        [139, -16.4],
      ],
      4.4,
    ],
  ];
  for (const [ring, h] of blocks) {
    prism(out, 'brick', ring, FOOT, h - 0.9, low, { top: false });
    prism(out, 'trim', ring, h - 0.9, h, white, { topSlot: 'deck', topTint: deckTint });
  }
  if (detail < 2) return;
  const F = frame((139 + 214.5) / 2, 8.7, 0);
  for (let i = 0; i < 12; i++) {
    const s = -37.75 + (i + 0.5) * 6.29;
    plate(out, 'trim', F, { s, half: 1.5, sill: 0.3, spring: 2.6, rise: 1, n: 6 }, 0.05, white);
    plate(out, 'trim', F, { s, half: 1.15, sill: 0.35, spring: 2.5, rise: 0.8, n: 6 }, 0.09, dark);
  }
}

function station(out, detail) {
  // central hall and its porch
  porch(out, 0, 24, 10.9, 24, 5, detail);
  hallFront(out, 0, 10.9, 5, 9.43, RED, SMALL, detail);
  for (const s of [-1, 1]) {
    for (const [a, b, half] of [
      [23.6, 28.9, 2.65],
      [37.1, 42.6, 2.75],
    ]) {
      const F = frame((s * (a + b)) / 2, 10.9, 0);
      const o = {
        s: 0,
        half: 0.55,
        sill: 6.2,
        spring: 7.7,
        rise: 0.4,
        n: 4,
        pointed: true,
        depth: 0.3,
        back: ['trim', pane],
        side: ['trim', shade],
      };
      wall(out, 'brick', F, -half, half, FOOT, RED, 0, red, detail > 1 ? [o] : []);
      if (detail > 1) {
        archBand(out, 'trim', F, o, 0.45, 0, 0.08, white);
        for (const [y0, y1] of [
          [3.4, 4.6],
          [0.6, 2.6],
        ]) {
          panel(out, 'trim', F, -1, 1, y0, y1, 0.05, white);
          panel(out, 'trim', F, -0.55, 0.55, y0 + 0.2, y1 - 0.2, 0.09, pane);
        }
      }
      crown(out, F, -half, half, RED, detail);
    }
    if (detail) pier(out, s * 42.4, 11, SMALL, detail);
    gate(out, s * 33, 10, true, detail);
    gate(out, s * 33, -13.3, false, detail);
    const side = frame(s * 42.6, 2.9, s > 0 ? 90 : 270);
    panel(out, 'brick', side, -8, 8, FOOT, RED, 0, red);
    crown(out, side, -8, 8, RED, detail ? 1 : 0);
    const [x0, x1] = span([s * 42.6, s * 93.1]);
    const [b0, b1] = span([s * 93, s * 101.7]);
    flat(
      out,
      'deck',
      [
        [b0, -16.4],
        [b1, -16.4],
        [b1, -8.4],
        [b0, -8.4],
      ],
      ROOF,
      deckTint,
    );
    wing(out, x0, x1, -4.9, 6, -16.4, detail);
    endTower(out, s, detail);
    const E = frame(s * 101.7, -12.5, s > 0 ? 90 : 270);
    panel(out, 'brick', E, -4.1, 4.1, 7, RED, 0, red);
    crown(out, E, -4.1, 4.1, RED, detail ? 1 : 0);
    sideHall(out, s, detail);
  }
  flat(
    out,
    'deck',
    [
      [-42.62, -16.4],
      [42.62, -16.4],
      [42.62, 10.6],
      [-42.62, 10.6],
    ],
    ROOF,
    deckTint,
  );
  trackSide(out, detail);
  corner(out, detail);
  westEnd(out, detail);
}

/** The whole station in a few plain bodies for the far view. */
function far(out) {
  const body = (x0, x1, z0, z1, a, b) => {
    const ring = [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ];
    prism(out, 'brick', ring, FOOT, a, rgb('a5524b'), { top: false });
    prism(out, 'trim', ring, a, b, rgb('dfc9bd'), { topSlot: 'deck', topTint: deckTint });
  };
  body(-42.6, 42.6, -16.6, 11, 9.4, TOP);
  body(-24, 24, 10.9, 24, 2.7, PORCH);
  body(139, 214.5, -16.6, 8.7, 3.6, 5.2);
  body(214.5, 284.3, -21.1, -8.6, 3.6, 4.6);
  body(-173.3, -153, -12.5, 10, 5.2, 8.1);
  const F = frame(0, 11, 0);
  for (let i = -2; i <= 2; i++)
    plate(
      out,
      'trim',
      F,
      { s: i * 9.43, half: 2.6, sill: 5.8, spring: 7, rise: 1.8, n: 2 },
      0.1,
      shade,
    );
  for (const s of [-1, 1]) {
    body(...span([s * 42.6, s * 92.6]), -16.6, -4.9, 6, TOP);
    body(...span([s * 42.6, s * 92.6]), -4.9, 6, 4.1, PORCH);
    body(...(s > 0 ? [101.6, 139] : [-153, -101.6]), -16.6, 8.2, 7, TOP + 7.1 - RED);
    body(s * 117.5 - 14.6, s * 117.5 + 14.6, 8.2, 20.5, 2.7, PORCH);
    plate(
      out,
      'trim',
      frame(s * 33, 14.6, 0),
      { s: 0, half: 2.9, sill: 0, spring: 6.1, rise: 2.7, n: 2 },
      0,
      shade,
    );
    for (const [x, z, k] of [
      [33, 10, 0],
      [33, -13.3, 0],
      [97, -4.6, 2],
    ]) {
      const y = 14.6 - k;
      body(s * x - 4.4, s * x + 4.4, z - 4.4, z + 4.4, 9.5, y);
      if (z !== -13.3)
        for (const q of [-4.45, 4.45]) {
          lathe(
            out,
            'trim',
            [s * x + q, z + 4.45],
            [
              [1.45, 9.5],
              [1.45, 15 - k],
              [2.4, 15 - k],
              [0.4, 17.3 - k],
            ],
            4,
            white,
          );
          lathe(
            out,
            'brick',
            [s * x + q, z + 4.45],
            [
              [1.45, 0],
              [1.45, 9.5],
            ],
            4,
            red,
          );
        }
      lathe(
        out,
        'brick',
        [s * x, z],
        [
          [3.5, y],
          [3.5, y + 7.3],
        ],
        6,
        rgb('c09a8d'),
      );
      lathe(
        out,
        'dome',
        [s * x, z],
        [
          [3.5, y + 7.3],
          [5.1, y + 7.8],
          [3.3, y + 8.8],
          [3, y + 11],
          [0.4, y + 13.3],
        ],
        6,
        rgb('e6dac8'),
      );
    }
  }
}

export const buildSkyline = far;
export const buildDistrict = (out) => station(out, 0);
export const buildStreet = (out) => station(out, 1);
export const buildMaster = (out) => station(out, 2);
