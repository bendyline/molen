/**
 * The Centaurus, Islamabad: three equal towers with bowed sides, pale bands and blue-green glass under
 * smooth oval crowns, on a shopping mall whose metal roof runs in one long wave over patchwork walls.
 *
 * Model axes: +Z the long front toward Jinnah Avenue (south-southeast), -X the entrance end, y 0 the ground
 * at the entrance. Outline after OSM way 472380415; proportions and heights are solved from six open photographs.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { graph: 'metal_painted', slot: 'wall', roughness: 0.55, metallic: 0.12 },
  glass: {
    localRef: 'palette:#fefefe',
    name: 'Blue-green tinted glazing',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.05,
  },
  roof: {
    localRef: 'palette:#fdfdfd',
    name: 'Standing-seam metal roof',
    slot: 'roof',
    roughness: 0.6,
    metallic: 0.1,
  },
  trim: {
    localRef: 'palette:#ffffff',
    name: 'Cladding panels, columns and frames',
    slot: 'trim',
    roughness: 0.6,
    metallic: 0.05,
  },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
};

const band = rgb('cfd1d2'),
  band2 = rgb('b9bcbe'),
  pier = rgb('d8dadb'),
  slotGray = rgb('7d7974'),
  crownTint = rgb('bfc2c4'),
  crownTint2 = rgb('bbbec1'),
  pane = rgb('35596a'),
  pane2 = rgb('2d4c5b'),
  dark = rgb('2b3236'),
  far = rgb('86979f'),
  farPane = rgb('4d6878'),
  roofTint = rgb('7d8083'),
  roofLight = rgb('a5a8aa'),
  edge = rgb('d3d5d6'),
  soffit = rgb('8f908f'),
  stone = rgb('cbc2aa'),
  tiles = [
    rgb('d3bd86'),
    rgb('a7a6a0'),
    rgb('e2dcc9'),
    rgb('b9b19c'),
    rgb('8e8f8c'),
    rgb('dccb98'),
  ],
  concrete = rgb('b4b1aa');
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

/** Half width, half depth and bow of a tower; rises of the bows. */
const A = 11.1,
  B = 27.5,
  BOW_X = 1.9,
  BOW_Z = 1.6,
  NOSE = 7.5;
const FOOT = -7,
  ROOF_Z = 35.3,
  WALL_Z = 32.8,
  END_X = -87.5,
  GABLE_X = 76,
  TERRACE_X = 92.5,
  TERRACE_Y = 16.6;
/** Upper edge of the wave roof along the front, x and height. */
const WAVE = [
  [-92.4, 13.5],
  [-89.6, 17],
  [-86, 20.8],
  [-81.9, 24.5],
  [-77.3, 27.7],
  [-72, 30.3],
  [-65.6, 32.4],
  [-59.5, 33],
  [-52.5, 32.4],
  [-45.5, 30.9],
  [-38.5, 29],
  [-31.5, 27.2],
  [-24.5, 26],
  [-17.5, 25.3],
  [-9.5, 25],
  [-1.5, 25.2],
  [5.5, 25.9],
  [12, 27],
  [18.5, 28.5],
  [24.8, 30.3],
  [31.5, 32.1],
  [38, 33.3],
  [44.5, 33.7],
  [51.5, 33],
  [58, 31.6],
  [64, 30],
  [69, 27.8],
  [73, 25.8],
  [76.5, 23.8],
  [79, 22],
];
const DECK = 0.9;
const waveAt = (x) => {
  const i = Math.max(
      1,
      WAVE.findIndex((p) => p[0] >= x),
    ),
    [a, b] = [WAVE[i - 1], WAVE[i]];
  return a[1] + ((x - a[0]) * (b[1] - a[1])) / (b[0] - a[0]);
};
/** Top of the patchwork walls: a flatter curve under the roof edge. */
const wallTop = (x) => {
  const y = waveAt(x) - DECK;
  return y - 0.6 - 3 * Math.min(1, Math.max(0, (y - 24) / 7));
};
const pick = (n) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const TOWERS = [
  { x: -64.7, y0: 36.4, y1: 114.1, n: 22, slot: true, crown: [116, 127] },
  { x: -10, y0: 36.4, y1: 114.1, n: 22, slot: true, crown: [116, 127] },
  { x: 44.9, y0: 35.6, y1: 119.1, n: 20, slot: false, crown: [119.1, 130.4] },
];

/** One side of the tower plan as points [x, z] from right to left seen from above; `o` grows the outline. */
const broad = (k, z, o) => [k * (A + o + BOW_X * (1 - (z / B) ** 2)), z];
const nose = (k, x, o) => [
  x,
  k * (B + o + (Math.abs(x) < NOSE ? BOW_Z * (1 - (x / NOSE) ** 2) : 0)),
];
/** Runs of the outline between corner piers and slots, each as a function of the offset. */
function runs(t, detail) {
  const nb = [2, 2, 3][detail],
    nn = [1, 1, 2][detail],
    list = [],
    cut = t.slot ? 2.05 : 0,
    cut2 = t.slot ? 1.95 : 0;
  const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  for (const k of [-1, 1]) {
    for (const h of [-1, 1]) {
      list.push((o) => steps(cut, B - 0.65, nb).map((z) => broad(k, h * z, o)));
      list.push((o) => [...steps(cut2, NOSE, nn), A - 0.65].map((x) => nose(k, h * x, o)));
    }
  }
  return list;
}
const shift = (t, [x, z], y) => [t.x + x, y, z];
function strip(out, slot, t, line, y0, y1, tint) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      m = [a[0] + b[0], 0, a[1] + b[1]];
    const n = Math.abs(a[0] - b[0]) < Math.abs(a[1] - b[1]) ? [m[0], 0, 0] : [0, 0, m[2]];
    quad(out, slot, shift(t, a, y0), shift(t, b, y0), shift(t, b, y1), shift(t, a, y1), n, tint);
  }
}
function lip(out, slot, t, inner, outer, y, look, tint) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad(
      out,
      slot,
      shift(t, inner[i], y),
      shift(t, inner[i + 1], y),
      shift(t, outer[i + 1], y),
      shift(t, outer[i], y),
      look,
      tint,
    );
}
/** Full tower outline, for the top, the underside and the parapet. */
function outline(o, detail) {
  const nb = [4, 6, 10][detail],
    pts = [];
  for (const k of [1, -1]) {
    for (let i = 0; i <= nb; i++) pts.push(broad(k, k * (B - (2 * B * i) / nb), o));
    const xs = detail === 2 ? [NOSE, NOSE / 2, 0, -NOSE / 2, -NOSE] : [NOSE, 0, -NOSE];
    for (const x of xs) pts.push(nose(-k, k * x, o));
  }
  return pts;
}
function cap(out, slot, t, ring, y, look, tint) {
  ring.forEach((a, i) =>
    tri(
      out,
      slot,
      [t.x, y, 0],
      shift(t, a, y),
      shift(t, ring[(i + 1) % ring.length], y),
      look,
      tint,
    ),
  );
}
/** Oval crown: a superellipse with a flat stretch at both noses. */
function oval(a, b, n) {
  const pts = [];
  for (const k of [1, -1]) {
    pts.push([-k * 1.5, k * b], [k * 1.5, k * b]);
    for (let i = 1; i < n; i++) {
      const u = (i / n) * Math.PI,
        c = Math.sin(u),
        s = Math.cos(u);
      pts.push([
        k * (1.5 * Math.abs(s) ** 3 + a * Math.abs(c) ** 0.8),
        k * Math.sign(s) * b * Math.abs(s) ** 0.85,
      ]);
    }
  }
  return pts;
}

function tower(out, t, detail) {
  const { x, y0, y1, n } = t,
    pitch = (y1 - 1.3 - (y0 + 0.9)) / n,
    full = outline(0, detail);
  // Glass body, or its mean colour from afar.
  full.forEach((a, i) => {
    const b = full[(i + 1) % full.length],
      m = [a[0] + b[0], 0, a[1] + b[1]],
      w = Math.abs(a[0] - b[0]) < Math.abs(a[1] - b[1]) ? [m[0], 0, 0] : [0, 0, m[2]];
    quad(
      out,
      detail ? 'glass' : 'wall',
      shift(t, a, y0),
      shift(t, b, y0),
      shift(t, b, y1),
      shift(t, a, y1),
      w,
      detail === 2 ? pane : detail ? farPane : far,
    );
  });
  cap(out, 'roof', t, full, y1, UP, roofTint);
  cap(out, 'wall', t, full, y0, DOWN, band2);
  if (detail) {
    for (const run of runs(t, detail)) {
      const o = detail === 2 ? 0.22 : 0.12,
        line = run(o),
        inner = run(0);
      for (let i = 0; i <= n; i++) {
        const b0 = i ? y0 + 0.9 + i * pitch - 1.62 : y0,
          b1 = i === n ? y1 : y0 + 0.9 + i * pitch;
        strip(out, 'wall', t, line, b0, b1, band);
        if (detail < 2) continue;
        if (i) lip(out, 'wall', t, inner, line, b0, DOWN, band2);
        lip(out, 'wall', t, inner, line, b1, UP, band2);
      }
    }
  }
  // Corner piers and the gray slots with their pale edges.
  const piers = detail ? 0.75 : 0.9;
  for (const k of [-1, 1])
    for (const q of [-1, 1])
      slab(
        out,
        'wall',
        frame(x + k * (A - 0.05), q * (B - 0.05), 0),
        [-piers, piers],
        [y0, y1 + 0.5],
        [-piers, piers],
        pier,
        detail === 2 ? '' : 'tu',
      );
  for (const deg of [0, 90, 180, 270]) {
    const F = frame(x, 0, deg),
      d = deg % 180 ? A + BOW_X : B + BOW_Z;
    if (t.slot) {
      panel(out, 'wall', F, -1.6, 1.6, y0, y1, d + (detail ? 0.1 : 0.15), slotGray);
      if (detail === 2)
        for (const e of [-1, 1])
          slab(
            out,
            'wall',
            F,
            [e * 1.82 - 0.24, e * 1.82 + 0.24],
            [y0, y1 + 0.15],
            [d - 0.25, d + 0.4],
            pier,
            'b',
          );
    } else if (deg % 180 && detail) {
      for (const s of [-12, 12]) {
        const e = A + BOW_X * (1 - (s / B) ** 2);
        slab(
          out,
          'wall',
          F,
          [s - 0.35, s + 0.35],
          [y0, y1],
          [e - 0.3, e + 0.42],
          pier,
          detail === 2 ? 'b' : 'btu',
        );
      }
    }
  }
  // Oval crown over a dark recess.
  const [c0, c1] = t.crown,
    ring = oval(12.85, 27.1, [5, 7, 14][detail]),
    neck = oval(11.9, 26.1, [5, 7, 14][detail]);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      hole = t.slot && detail && Math.abs(a[0]) < 1.6 && Math.abs(b[0]) < 1.6,
      m = [(a[0] + b[0]) / 12.85 ** 2, 0, (a[1] + b[1]) / 27.1 ** 2];
    const side = (y, z, tint, slot = 'wall') =>
      quad(out, slot, shift(t, a, y), shift(t, b, y), shift(t, b, z), shift(t, a, z), m, tint);
    if (hole) {
      side(c0, c1 - 1.4, dark);
      side(c1 - 1.4, c1, crownTint);
    } else if (detail === 2) {
      const h = (c1 - c0) / 3;
      for (let j = 0; j < 3; j++)
        side(c0 + j * h, c0 + (j + 1) * h, (i + j) % 2 ? crownTint : crownTint2);
    } else side(c0, c1, crownTint);
    if (c0 > y1) {
      const p = neck[i],
        q = neck[(i + 1) % neck.length];
      quad(
        out,
        'glass',
        shift(t, p, y1),
        shift(t, q, y1),
        shift(t, q, c0),
        shift(t, p, c0),
        m,
        detail === 2 ? pane2 : farPane,
      );
      quad(
        out,
        'wall',
        shift(t, a, c0),
        shift(t, b, c0),
        shift(t, q, c0),
        shift(t, p, c0),
        DOWN,
        band2,
      );
    }
  });
  cap(out, 'roof', t, ring, c1, UP, roofTint);
  if (detail === 2 && t.slot) {
    for (const k of [-1, 1]) {
      const F = frame(x, k * 27.1, k > 0 ? 0 : 180);
      for (const h of [c0 + 3.2, c0 + 6.4])
        slab(out, 'trim', F, [-1.5, 1.5], [h, h + 0.35], [0, 0.12], band2, 'b');
    }
    // Rail crane that carries the window cleaners.
    slab(out, 'trim', frame(x, 8, 0), [-0.7, 0.7], [c1, c1 + 2.4], [-0.7, 0.7], band2, 'u');
    slab(out, 'trim', frame(x, 8, 0), [-6.5, 1.5], [c1 + 2.4, c1 + 3], [-0.35, 0.35], band2, '');
  }
  // Setback storeys above the mall roof with round columns along the broad sides.
  const w = A - 0.4,
    d = B - 1.2,
    foot = 22;
  for (const deg of [0, 90, 180, 270]) {
    const F = frame(x, 0, deg),
      [h, e] = deg % 180 ? [d, w] : [w, d];
    panel(out, 'wall', F, -h, h, foot, y0, e, detail ? band : band2);
    if (deg % 180) {
      const cols = [-27.1, -19.4, -11.6, -3.9, 3.9, 11.6, 19.4, 27.1];
      cols.forEach((s, i) => {
        const r = 0.75,
          c = A + BOW_X * (1 - (s / B) ** 2) - 0.85;
        const p = at(F, s, 0, c);
        if (detail)
          lathe(
            out,
            'wall',
            [p[0], p[2]],
            [
              [r, foot],
              [r, y0],
            ],
            detail === 2 ? 10 : 4,
            pier,
          );
        if (detail === 2 && [2, 5, 6].includes(i)) {
          panel(out, 'glass', F, s + 1.2, s + 6.5, y0 - 4.4, y0 - 0.6, e + 0.06, pane2);
          for (let j = 1; j < 5; j++)
            panel(
              out,
              'trim',
              F,
              s + 1.2 + j * 1.06 - 0.06,
              s + 1.2 + j * 1.06 + 0.06,
              y0 - 4.4,
              y0 - 0.6,
              e + 0.1,
              band2,
            );
        } else if (detail === 2 && i < 7)
          for (const j of [2.2, 3.4, 4.6, 5.8])
            panel(
              out,
              'trim',
              F,
              s + 1.2,
              s + 6.5,
              y0 - j - 0.09,
              y0 - j + 0.09,
              e + 0.05,
              slotGray,
            );
      });
    } else if (detail) {
      panel(
        out,
        'glass',
        F,
        -4.4,
        4.4,
        y0 - 4.1,
        y0 - 1.3,
        e + 0.07,
        detail === 2 ? pane2 : farPane,
      );
      if (detail === 2)
        slab(out, 'wall', F, [-3.1, 3.1], [y0 - 7.3, y0 - 4.5], [e, e + 1.1], band2, 'b');
    }
  }
}

/** The wave roof with its silver edge and underside. */
function wave(out, detail) {
  const P = detail ? WAVE : WAVE.filter((_, i) => i % 3 === 0 || i === WAVE.length - 1 || i === 1);
  const low = P.map((p, i) => {
    const a = P[Math.max(0, i - 1)],
      b = P[Math.min(P.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [p[0] + ((b[1] - a[1]) / l) * DECK, p[1] - ((b[0] - a[0]) / l) * DECK];
  });
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b, c, e] = [P[i], P[i + 1], low[i + 1], low[i]],
      n = [a[1] - b[1], b[0] - a[0], 0];
    quad(
      out,
      'roof',
      [a[0], a[1], ROOF_Z],
      [b[0], b[1], ROOF_Z],
      [b[0], b[1], -ROOF_Z],
      [a[0], a[1], -ROOF_Z],
      n,
      roofTint,
    );
    for (const k of [-1, 1]) {
      quad(
        out,
        'roof',
        [a[0], a[1], k * ROOF_Z],
        [b[0], b[1], k * ROOF_Z],
        [c[0], c[1], k * ROOF_Z],
        [e[0], e[1], k * ROOF_Z],
        [0, 0, k],
        edge,
      );
      if (detail)
        quad(
          out,
          'wall',
          [e[0], e[1], k * ROOF_Z],
          [c[0], c[1], k * ROOF_Z],
          [c[0], c[1], k * (WALL_Z - 0.1)],
          [e[0], e[1], k * (WALL_Z - 0.1)],
          neg(n),
          soffit,
        );
    }
    if (a[0] < END_X || b[0] > GABLE_X)
      quad(
        out,
        'wall',
        [e[0], e[1], WALL_Z],
        [c[0], c[1], WALL_Z],
        [c[0], c[1], -WALL_Z],
        [e[0], e[1], -WALL_Z],
        neg(n),
        soffit,
      );
  }
  for (const [p, q, k] of [
    [P[0], low[0], -1],
    [P[P.length - 1], low[low.length - 1], 1],
  ])
    quad(
      out,
      'roof',
      [p[0], p[1], ROOF_Z],
      [q[0], q[1], ROOF_Z],
      [q[0], q[1], -ROOF_Z],
      [p[0], p[1], -ROOF_Z],
      [k, 0, 0],
      edge,
    );
  if (detail < 2) return;
  // Pale seam at half height and the groups of roof lights below the end towers.
  const patch = (x0, x1, z0, z1, tint) => {
    const [h0, h1] = [waveAt(x0) + 0.07, waveAt(x1) + 0.07];
    quad(
      out,
      'roof',
      [x0, h0, z0],
      [x0, h0, z1],
      [x1, h1, z1],
      [x1, h1, z0],
      [h0 - h1, x1 - x0, 0],
      tint,
    );
  };
  patch(-85.4, -84.9, -ROOF_Z, ROOF_Z, edge);
  for (const [z0, z1] of [
    [-28, -13],
    [-4, 4],
    [12, 27],
  ]) {
    const n = Math.round((z1 - z0) / 3.8);
    for (let i = 0; i < n; i++)
      patch(
        -81.7,
        -78,
        z0 + (i * (z1 - z0)) / n + 0.12,
        z0 + ((i + 1) * (z1 - z0)) / n - 0.12,
        roofLight,
      );
  }
  for (const [z0, z1] of [
    [-27, -13],
    [12, 25],
  ])
    for (const x of [64.4, 67]) patch(x, x + 1.9, z0, z1, roofLight);
}

/** Walls under the wave on one long side: patchwork panels, a glazed strip and two leaning glass boxes. */
function longWall(out, k, detail) {
  const F = frame(0, 0, k > 0 ? 0 : 180),
    S = (x) => k * x;
  const xs = detail
    ? [END_X, ...WAVE.map((p) => p[0]).filter((x) => x > END_X + 1 && x < GABLE_X - 1), GABLE_X]
    : [END_X, -77.3, -59.5, -38.5, -9.5, 18.5, 44.5, 64, GABLE_X];
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const poly = (h0, fa, fb, d, slot, tint) =>
      quad(
        out,
        slot,
        at(F, S(a), h0, d),
        at(F, S(b), h0, d),
        at(F, S(b), fb, d),
        at(F, S(a), fa, d),
        F.n,
        tint,
      );
    if (detail) poly(12, waveAt(a) - 0.3, waveAt(b) - 0.3, WALL_Z - 0.35, 'wall', soffit);
    poly(
      FOOT,
      detail ? wallTop(a) : waveAt(a) - DECK,
      detail ? wallTop(b) : waveAt(b) - DECK,
      WALL_Z,
      'trim',
      stone,
    );
    if (detail === 2)
      quad(
        out,
        'trim',
        at(F, S(a), wallTop(a), WALL_Z),
        at(F, S(b), wallTop(b), WALL_Z),
        at(F, S(b), wallTop(b), WALL_Z - 0.35),
        at(F, S(a), wallTop(a), WALL_Z - 0.35),
        UP,
        stone,
      );
  }
  const boxes = [
      [-42.7, -32.7],
      [11.4, 21.6],
    ],
    strips = [
      [-83.6, -80.2, -45.4, -45.4],
      [-31.9, -31.9, 10.8, 10.8],
      [23.3, 23.3, 76, 73.5],
    ];
  for (const [a, a2, b, b2] of strips) {
    const d = WALL_Z + 0.14;
    quad(
      out,
      'glass',
      at(F, S(a), 15.7, d),
      at(F, S(b), 15.7, d),
      at(F, S(b2), 18.8, d),
      at(F, S(a2), 18.8, d),
      F.n,
      detail === 2 ? pane : farPane,
    );
    if (detail === 2) {
      const n = Math.round((b2 - a2) / 1.9);
      for (let i = 1; i < n; i++) {
        const s = S(a2 + (i * (b2 - a2)) / n);
        panel(out, 'trim', F, s - 0.07, s + 0.07, 15.7, 18.8, d + 0.04, band2);
      }
      slab(
        out,
        'trim',
        F,
        [S(a), S(b)].sort((p, q) => p - q),
        [15.35, 15.7],
        [WALL_Z, WALL_Z + 0.4],
        pier,
        'bu',
      );
    }
  }
  if (detail === 2) {
    const free = (a, b) => boxes.every(([p, q]) => b < p - 0.3 || a > q + 0.3);
    for (let r = 0; r < 19; r++) {
      const y0 = 0.4 + r * 1.45,
        y1 = y0 + 1.45;
      if (y1 > 15.3 && y0 < 18.9) continue;
      let x = END_X + 0.2 - pick(r) * 4;
      for (let i = 0; x < GABLE_X; i++) {
        const w = 2.6 + 6 * pick(r * 31 + i + (k > 0 ? 0 : 500)),
          a = Math.max(x, END_X + 0.1),
          b = Math.min(x + w, GABLE_X - 0.1),
          v = pick(r * 57 + i * 3 + 9);
        x += w;
        if (
          v < 0.42 ||
          b - a < 1 ||
          !free(a, b) ||
          Math.min(wallTop(a), wallTop(b), wallTop((a + b) / 2)) < y1
        )
          continue;
        const [s0, s1] = [S(a), S(b)].sort((p, q) => p - q);
        if (v > 0.93)
          panel(out, 'glass', F, s0 + 0.2, s1 - 0.2, y0 + 0.35, y1 - 0.45, WALL_Z + 0.07, dark);
        else
          panel(
            out,
            'trim',
            F,
            s0,
            s1,
            y0,
            y1,
            WALL_Z + 0.05,
            tiles[Math.floor(v * 97) % tiles.length],
          );
      }
    }
  }
  for (const [a, b] of boxes) {
    const [s0, s1] = [S(a), S(b)].sort((p, q) => p - q),
      h1 = detail ? 24.6 : 23,
      d0 = WALL_Z + 0.3,
      d1 = WALL_Z + 2.4,
      dAt = (h) => d0 + ((d1 - d0) * h) / h1,
      B0 = WALL_Z - 0.4;
    quad(
      out,
      'glass',
      at(F, s0, FOOT, d0),
      at(F, s1, FOOT, d0),
      at(F, s1, 0, d0),
      at(F, s0, 0, d0),
      F.n,
      detail === 2 ? pane2 : farPane,
    );
    quad(
      out,
      'glass',
      at(F, s0, 0, d0),
      at(F, s1, 0, d0),
      at(F, s1, h1, d1),
      at(F, s0, h1, d1),
      F.n,
      detail === 2 ? pane2 : farPane,
    );
    for (const [s, e] of [
      [s0, neg(F.s)],
      [s1, F.s],
    ]) {
      quad(
        out,
        'trim',
        at(F, s, FOOT, B0),
        at(F, s, FOOT, d0),
        at(F, s, 0, d0),
        at(F, s, 0, B0),
        e,
        band2,
      );
      quad(
        out,
        'trim',
        at(F, s, 0, B0),
        at(F, s, 0, d0),
        at(F, s, h1, d1),
        at(F, s, h1, B0),
        e,
        band2,
      );
    }
    quad(
      out,
      'trim',
      at(F, s0, h1, B0),
      at(F, s1, h1, B0),
      at(F, s1, h1, d1),
      at(F, s0, h1, d1),
      UP,
      band2,
    );
    if (detail === 2) {
      const bar = (u0, u1, h2, h3, t) =>
        quad(
          out,
          'trim',
          at(F, u0, h2, dAt(h2) + 0.05),
          at(F, u1, h2, dAt(h2) + 0.05),
          at(F, u1, h3, dAt(h3) + 0.05),
          at(F, u0, h3, dAt(h3) + 0.05),
          F.n,
          t,
        );
      for (let i = 0; i <= 6; i++)
        bar(
          s0 + (i * (s1 - s0 - 0.24)) / 6,
          s0 + (i * (s1 - s0 - 0.24)) / 6 + (i % 6 ? 0.12 : 0.24),
          0,
          h1,
          i % 6 ? band2 : edge,
        );
      for (let i = 1; i <= 12; i++) bar(s0, s1, (i * h1) / 12 - 0.14, (i * h1) / 12, band2);
    }
  }
}

/** Entrance end: a wide trapezoid of glass behind four raking struts under the eave. */
function entrance(out, detail) {
  const F = frame(END_X, 0, 270),
    top = waveAt(END_X) - DECK;
  panel(out, 'trim', F, -WALL_Z, WALL_Z, FOOT, top, 0, stone);
  const g = detail === 2 ? pane : farPane,
    trap = (d, z0, z1, h0, h1, slot, tint) =>
      quad(
        out,
        slot,
        at(F, -z0, h0, d),
        at(F, z0, h0, d),
        at(F, z1, h1, d),
        at(F, -z1, h1, d),
        F.n,
        tint,
      );
  trap(0.12, 21.3, 23.6, 5.4, 15.6, 'glass', g);
  if (!detail) return;
  panel(out, 'trim', F, -WALL_Z + 0.2, WALL_Z - 0.2, 4.1, 5.4, 0.15, band);
  panel(out, 'glass', F, -26, 26, 0.1, 4.1, 0.1, g);
  if (detail === 2) {
    for (let i = 1; i < 15; i++) {
      const s = -21.3 + (i * 42.6) / 15;
      quad(
        out,
        'trim',
        at(F, s - 0.07, 5.4, 0.17),
        at(F, s + 0.07, 5.4, 0.17),
        at(F, s * 1.108 + 0.07, 15.6, 0.17),
        at(F, s * 1.108 - 0.07, 15.6, 0.17),
        F.n,
        band2,
      );
    }
    for (let i = 1; i < 6; i++) {
      const h = 5.4 + i * 1.7,
        w = 21.3 + (2.3 * (h - 5.4)) / 10.2;
      panel(out, 'trim', F, -w, w, h - 0.07, h + 0.07, 0.17, band2);
    }
    for (let i = 0; i <= 10; i++)
      panel(out, 'trim', F, -26 + i * 5.2 - 0.25, -26 + i * 5.2 + 0.25, 0, 4.1, 0.18, pier);
    slab(out, 'trim', F, [-4.4, 4.4], [3.3, 3.7], [0.15, 3], pier, 'b');
    for (const q of [-1, 1])
      for (let r = 0; r < 8; r++) {
        const y0 = 5.6 + r * 1.45,
          s = [24.4 + r * 0.12, 32.4].map((v) => q * v).sort((a, b) => a - b),
          m = s[0] + (s[1] - s[0]) * (0.3 + 0.4 * pick(r + (q > 0 ? 40 : 60)));
        panel(out, 'trim', F, s[0], m, y0, y0 + 1.45, 0.06, tiles[Math.floor(pick(r + 71) * 6)]);
        if (r % 3 === 1) panel(out, 'glass', F, m + 0.5, s[1] - 0.5, y0 + 0.4, y0 + 1, 0.08, dark);
        else
          panel(out, 'trim', F, m, s[1], y0, y0 + 1.45, 0.06, tiles[Math.floor(pick(r + 83) * 6)]);
      }
  }
  // Struts from the ground in front of the wall up to the eave.
  for (const z of [-28.4, -12.6, 11.6, 27.8]) {
    const G = frame(0, z, 0),
      p = (x, h, d) => at(G, x, h, d);
    const L =
      detail === 2
        ? [
            [-97.3, FOOT, 1.1],
            [-97.2, 0, 1.1],
            [-95, 6, 1.35],
            [-92, 12.6, 1.6],
          ]
        : [
            [-97.3, FOOT, 1.1],
            [-97.2, 0, 1.1],
            [-92, 12.6, 1.6],
          ];
    for (let i = 0; i + 1 < L.length; i++) {
      const [a, b] = [L[i], L[i + 1]];
      for (const q of [-1, 1]) {
        quad(
          out,
          'trim',
          p(a[0], a[1], q * 0.3),
          p(a[0] + a[2], a[1], q * 0.3),
          p(b[0] + b[2], b[1], q * 0.3),
          p(b[0], b[1], q * 0.3),
          [0, 0, q],
          pier,
        );
        const e = q < 0 ? 0 : 1;
        quad(
          out,
          'trim',
          p(a[0] + e * a[2], a[1], -0.3),
          p(a[0] + e * a[2], a[1], 0.3),
          p(b[0] + e * b[2], b[1], 0.3),
          p(b[0] + e * b[2], b[1], -0.3),
          [q, 0, 0],
          pier,
        );
      }
    }
  }
}
/** Lower terrace at the far end, and the glazed lean-to roofs between the towers. */
function terrace(out, detail) {
  const c = (GABLE_X + TERRACE_X) / 2,
    h = (TERRACE_X - GABLE_X) / 2,
    F = frame(c, 0, 0);
  for (const k of [-1, 1])
    panel(out, 'trim', frame(c, 0, k > 0 ? 0 : 180), -h, h, FOOT, TERRACE_Y, WALL_Z, stone);
  const E = frame(0, 0, 90);
  panel(out, 'trim', E, -WALL_Z, WALL_Z, FOOT, TERRACE_Y, TERRACE_X, detail ? concrete : stone);
  flat(
    out,
    'roof',
    [
      [GABLE_X, -WALL_Z],
      [TERRACE_X, -WALL_Z],
      [TERRACE_X, WALL_Z],
      [GABLE_X, WALL_Z],
    ],
    TERRACE_Y,
    concrete,
  );
  panel(out, 'trim', E, -WALL_Z, WALL_Z, TERRACE_Y, waveAt(GABLE_X) - DECK, GABLE_X, soffit);
  if (detail)
    panel(
      out,
      'glass',
      E,
      -WALL_Z + 2,
      WALL_Z - 2,
      TERRACE_Y + 0.3,
      TERRACE_Y + 4.2,
      GABLE_X + 0.1,
      detail === 2 ? pane2 : farPane,
    );
  if (detail === 2) {
    for (let i = 1; i < 12; i++)
      panel(
        out,
        'trim',
        E,
        -30.8 + i * 5.13 - 0.12,
        -30.8 + i * 5.13 + 0.12,
        TERRACE_Y + 0.3,
        TERRACE_Y + 4.2,
        GABLE_X + 0.15,
        band2,
      );
    for (const k of [-1, 1]) {
      slab(
        out,
        'trim',
        frame(c, 0, k > 0 ? 0 : 180),
        [-h, h],
        [TERRACE_Y, TERRACE_Y + 1.1],
        [WALL_Z - 0.3, WALL_Z],
        concrete,
        'u',
      );
      for (let r = 0; r < 11; r++) {
        const y0 = 0.4 + r * 1.45,
          m = -h + 2 * h * (0.25 + 0.5 * pick(r * 5 + k));
        panel(
          out,
          'trim',
          frame(c, 0, k > 0 ? 0 : 180),
          r % 2 ? -h + 0.1 : m,
          r % 2 ? m : h - 0.1,
          y0,
          y0 + 1.45,
          WALL_Z + 0.05,
          tiles[(r * 5 + 2) % 6],
        );
      }
    }
    slab(
      out,
      'trim',
      E,
      [-WALL_Z + 0.3, WALL_Z - 0.3],
      [TERRACE_Y, TERRACE_Y + 1.1],
      [TERRACE_X - 0.3, TERRACE_X],
      concrete,
      'u',
    );
    slab(out, 'trim', F, [-1, 5.5], [TERRACE_Y, TERRACE_Y + 3.2], [-20, 6], dark, 'u');
  }
  // Lean-to roofs fall from the end towers to the middle one.
  for (const [hi, lo] of [
    [TOWERS[2].x - 10.6, TOWERS[1].x + 10.6],
    [TOWERS[0].x + 10.6, TOWERS[1].x - 10.6],
  ]) {
    const z = 21,
      [y1, y0] = [35, 27.2],
      s = Math.sign(hi - lo);
    quad(
      out,
      'roof',
      [hi, y1, -z],
      [hi, y1, z],
      [lo, y0, z],
      [lo, y0, -z],
      [-s, 3, 0],
      detail ? rgb('5d6468') : roofTint,
    );
    for (const k of [-1, 1])
      quad(
        out,
        'wall',
        [hi, y1, k * z],
        [lo, y0, k * z],
        [lo, 24, k * z],
        [hi, 24, k * z],
        [0, 0, k],
        band2,
      );
    if (detail === 2)
      for (let i = 0; i <= 8; i++) {
        const c1 = -z + (i * (2 * z - 0.4)) / 8;
        quad(
          out,
          'roof',
          [hi, y1 + 0.06, c1],
          [hi, y1 + 0.06, c1 + 0.4],
          [lo, y0 + 0.06, c1 + 0.4],
          [lo, y0 + 0.06, c1],
          [-s, 3, 0],
          roofLight,
        );
      }
  }
}
function build(out, detail) {
  for (const t of TOWERS) tower(out, t, detail);
  wave(out, detail);
  for (const k of [-1, 1]) longWall(out, k, detail);
  entrance(out, detail);
  terrace(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
