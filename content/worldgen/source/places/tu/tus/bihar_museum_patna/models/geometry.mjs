/**
 * Bihar Museum, Patna (Maki and Associates with Opolis, opened 2015 to 2017): a campus along Bailey Road. From east to
 * west: exhibition halls of dark granite with steep weathering-steel roofs around a pale stone court, a white
 * administration cube on columns over a granite podium, a stepped green bank with a steel box, the entrance hall under
 * its curved canopy, and the round children's museum with terracotta blocks and a long flat walkway roof.
 *
 * Model axes: +Z the road side (north), +X west, y 0 the pavement of the road. Points are written as [e, n]: metres
 * east and north along the axes of the cube. Plan from open height data and OpenStreetMap, heights solved from nine
 * open photographs (reference-rights/open-review.md).
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  pale: { graph: 'stone_limestone', slot: 'wall', roughness: 0.88, metallic: 0 },
  granite: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.82, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'wall', roughness: 0.86, metallic: 0.05 },
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.88, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  turf: {
    slot: 'roof',
    localRef: 'palette:#fdfdfd',
    name: 'Lawn and planted steps',
    roughness: 0.95,
  },
  pane: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Window glass',
    roughness: 0.42,
    metallic: 0.1,
  },
};

const pale = rgb('e4dac6'),
  paleLow = rgb('d3c8b3'),
  white = rgb('ebe6da'),
  taupe = rgb('a79c8f'),
  granite = rgb('737a7d'),
  graniteLow = rgb('656c70'),
  coping = rgb('8d9395'),
  rust = [rgb('9c5138'), rgb('8f4731'), rgb('a65a3f'), rgb('94492f')],
  seam = rgb('5f3024'),
  terracotta = rgb('b05a3e'),
  grass = rgb('7f9b52'),
  grassLow = rgb('66823f'),
  lawn = rgb('86a356'),
  gravel = rgb('dcd8cc'),
  paving = rgb('9b9d9b'),
  wood = rgb('a08c78'),
  glass = rgb('6d8294'),
  dim = rgb('5b6870');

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
/** A plan point [e, n] in model axes, and the same with a height. */
const P = ([e, n]) => [-e, n];
const V = ([e, n], y) => [-e, y, n];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Wall frame from `a` to `b`, left to right as seen from outside. */
function span(a, b) {
  const [ax, az] = P(a),
    [bx, bz] = P(b),
    len = Math.hypot(bx - ax, bz - az),
    s = [(bx - ax) / len, 0, (bz - az) / len];
  return { F: { o: [ax, 0, az], s, n: [-s[2], 0, s[0]] }, len };
}
/** A closed body over [e, n] corners. Walls named in `skip` (by first corner) are drawn elsewhere. */
function body(
  out,
  corners,
  y0,
  y1,
  slot,
  tint,
  { skip = [], roof = 'deck', roofTint = gravel, bare = false } = {},
) {
  const pts = corners.map(P),
    area = pts.reduce((s, p, i) => {
      const q = pts[(i + 1) % pts.length];
      return s + p[0] * q[1] - q[0] * p[1];
    }, 0);
  pts.forEach((a, i) => {
    if (skip.includes(i)) return;
    const b = pts[(i + 1) % pts.length],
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
  if (!bare) flat(out, roof, pts, y1, roofTint);
}
/** Weathering-steel sheets between a lower edge a-b and an upper edge c-d (points with heights), split in n strips. */
function sheets(out, a, b, d, c, n, face, lv) {
  if (!lv) n = Math.min(n, 2);
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [i / n, (i + 1) / n],
      gap = lv > 1 && i ? 0.045 / n + 0.02 * (1 / n) : 0,
      at4 = (t) => [mix(a, b, t), mix(d, c, t)],
      [p0, q0] = at4(t0 + gap),
      [p1, q1] = at4(t1);
    quad(out, 'steel', p0, p1, q1, q0, face, lv ? rust[(i * 7 + (i >> 2)) % 4] : rust[i % 2]);
    if (gap) {
      const [p, q] = at4(t0);
      quad(out, 'steel', p, p0, q0, q, face, seam);
    }
  }
}
/** Upright steel sheets on the wall from a to b. */
function sheetWall(out, a, b, y0, y1, n, lv) {
  const { F } = span(a, b);
  sheets(out, V(a, y0), V(b, y0), V(a, y1), V(b, y1), n, F.n, lv);
}
/**
 * A pale wall with fields of tall slits { slit: [s0, s1], pitch, w, y: [h0, h1] } and fields of small square windows
 * { dots: [s0, s1], pitch, rows: [h, ...] } in staggered rows. The fields must not overlap along the wall.
 */
function stoneWall(out, a, b, y0, y1, lv, fields = [], tint = pale) {
  const { F, len } = span(a, b);
  if (lv < 2) {
    panel(out, 'pale', F, 0, len, y0, y1, 0, tint);
    for (const f of fields) {
      const [s0, s1] = f.slit ?? f.dots;
      if (f.slit && !lv) panel(out, 'pale', F, s0, s1, f.y[0], f.y[1], 0.05, taupe);
      else if (f.slit)
        for (let s = s0 + f.pitch / 2; s < s1; s += f.pitch)
          panel(out, 'pane', F, s - f.w / 2, s + f.w / 2, f.y[0], f.y[1], 0.04, dim);
      else if (lv)
        f.rows.forEach((h, r) => {
          for (let s = s0 + f.pitch * (r % 2 ? 0.75 : 0.25); s < s1; s += f.pitch)
            panel(out, 'pane', F, s - 0.26, s + 0.26, h - 0.28, h + 0.28, 0.04, dim);
        });
    }
    return;
  }
  let from = 0;
  for (const f of [...fields].sort((p, q) => (p.slit ?? p.dots)[0] - (q.slit ?? q.dots)[0])) {
    const [s0, s1] = f.slit ?? f.dots;
    if (s0 > from + 1e-6) panel(out, 'pale', F, from, s0, y0, y1, 0, tint);
    from = s1;
    if (f.slit) {
      const list = [];
      for (let s = s0 + f.pitch / 2; s + f.w / 2 < s1; s += f.pitch)
        list.push({
          s,
          half: f.w / 2,
          sill: f.y[0],
          spring: f.y[1],
          depth: 0.75,
          back: ['pane', dim],
          side: ['pale', paleLow],
        });
      wall(out, 'pale', F, s0, s1, y0, y1, 0, tint, list);
      continue;
    }
    let low = y0;
    [...f.rows]
      .sort((p, q) => p - q)
      .forEach((h, r, all) => {
        const high = r + 1 < all.length ? (h + all[r + 1]) / 2 : y1,
          list = [];
        for (let s = s0 + f.pitch * (r % 2 ? 0.75 : 0.25); s + 0.26 < s1; s += f.pitch)
          list.push({
            s,
            half: 0.26,
            sill: h - 0.28,
            spring: h + 0.28,
            depth: 0.35,
            back: ['pane', dim],
            side: ['pale', paleLow],
          });
        wall(out, 'pale', F, s0, s1, low, high, 0, tint, list);
        low = high;
      });
  }
  if (len > from + 1e-6) panel(out, 'pale', F, from, len, y0, y1, 0, tint);
}
/** Planted steps between a lower front line [a, b] and an upper line [c, d]. */
function steps(out, [a, b], [d, c], y0, y1, n, lv) {
  const k = lv ? n : Math.ceil(n / 3),
    rise = (y1 - y0) / k,
    { F } = span(b, a);
  for (let i = 0; i < k; i++) {
    const [t0, t1] = [i / k, (i + 1) / k],
      [p, q, r, s] = [mix(a, d, t0), mix(b, c, t0), mix(b, c, t1), mix(a, d, t1)],
      y = y0 + rise * (i + 1);
    const lip = lv > 1 ? 0.16 : 0;
    quad(out, 'turf', V(p, y - rise), V(q, y - rise), V(q, y - lip), V(p, y - lip), F.n, grassLow);
    if (lip) quad(out, 'granite', V(p, y - lip), V(q, y - lip), V(q, y), V(p, y), F.n, coping);
    quad(out, 'turf', V(p, y), V(q, y), V(r, y), V(s, y), UP, i % 2 ? grass : lawn);
  }
}
/** A leaning side wall of a bank: from `a` (top ya) down to `b` (top yb), thickness t. */
function ramp(out, a, b, ya, yb, t, foot = -0.6) {
  const { F, len } = span(a, b),
    p = (s, h, d) => at(F, s, h, d);
  for (const [d, m] of [
    [t / 2, F.n],
    [-t / 2, neg(F.n)],
  ])
    quad(out, 'granite', p(0, foot, d), p(len, foot, d), p(len, yb, d), p(0, ya, d), m, granite);
  quad(
    out,
    'granite',
    p(0, ya, -t / 2),
    p(len, yb, -t / 2),
    p(len, yb, t / 2),
    p(0, ya, t / 2),
    UP,
    coping,
  );
  for (const [s, y, m] of [
    [0, ya, neg(F.s)],
    [len, yb, F.s],
  ])
    quad(
      out,
      'granite',
      p(s, foot, -t / 2),
      p(s, foot, t / 2),
      p(s, y, t / 2),
      p(s, y, -t / 2),
      m,
      granite,
    );
}

const FOOT = -0.6;

/** Granite cladding: one face, and near by a pattern of blocks in three tones. */
function cladding(out, F, s0, s1, h0, h1, lv) {
  if (lv < 2) return panel(out, 'granite', F, s0, s1, h0, h1, 0, granite);
  const cols = Math.round((s1 - s0) / 2.4),
    rows = Math.round((h1 - h0) / 1.2);
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const tone = [granite, graniteLow, granite, rgb('7c8486')][
        (i * 5 + j * 3 + ((i * j) >> 1)) % 4
      ];
      panel(
        out,
        'granite',
        F,
        s0 + ((s1 - s0) * i) / cols,
        s0 + ((s1 - s0) * (i + 1)) / cols,
        h0 + ((h1 - h0) * j) / rows,
        h0 + ((h1 - h0) * (j + 1)) / rows,
        0,
        tone,
      );
    }
  return undefined;
}

/* ---------- exhibition halls ---------- */
const N0 = [12, 58.5],
  N1 = [121, 106],
  front = (e) => [e, 58.5 + ((e - 12) * 47.5) / 109];
/** One hall body: granite below the eave, steep steel above it on the outer side, pale stone to the court. */
function halls(out, lv) {
  const base = 6.6;
  /* outer granite walls, road side first */
  const doors = (F, list) => {
    for (const [s, w, h] of list) {
      panel(out, 'pane', F, s, s + w, 0.2, h, 0.04, rgb('3f464b'));
      if (lv > 1)
        for (const g of [s - 0.12, s + w])
          slab(out, 'granite', F, [g, g + 0.12], [FOOT, h + 0.1], [0, 0.12], coping, 'bu');
    }
  };
  const road = span(N1, N0);
  cladding(out, road.F, 0, road.len, FOOT, base, lv);
  doors(road.F, [
    [road.len - 9.2, 1.1, 4.4],
    [road.len - 26, 1.1, 4.4],
    [road.len - 48, 1.1, 4.4],
    [road.len - 72, 1.1, 4.4],
  ]);
  if (lv)
    slab(out, 'granite', road.F, [0, road.len], [base - 0.12, base], [0, 0.14], coping, 'blr');
  const east = span([121, 2.5], N1);
  cladding(out, east.F, 0, east.len, FOOT, base, lv);
  doors(east.F, [
    [18, 3, 3.6],
    [62, 1.1, 4.4],
  ]);
  const south = span([17, 4.5], [121, 2.5]);
  cladding(out, south.F, 0, south.len, FOOT, 6, lv);
  doors(south.F, [
    [24, 1.1, 4.4],
    [52, 1.1, 4.4],
    [78, 3, 3.6],
  ]);

  /* west hall on the road */
  const a = 11,
    w0 = [12.8, 56.4],
    w1 = [52.5, front(52.5)[1] - 2.3];
  sheets(out, V(front(52.5), base), V(N0, base), V(w1, a), V(w0, a), 27, [0, 1, 0.6], lv);
  const wEnd = [18.2, 44];
  quad(out, 'granite', V(N0, FOOT), V(wEnd, FOOT), V(wEnd, a), V(w0, a), [1, 0, -0.2], granite);
  tri(out, 'granite', V(N0, FOOT), V(w0, a), V(N0, base), [1, 0, -0.2], granite);
  flat(out, 'deck', [w0, w1, [52.5, 58.2], wEnd].map(P), a, gravel);
  stoneWall(out, wEnd, [52.5, 58.2], FOOT, a, lv, []);

  /* tall north hall */
  const t = 17,
    n0 = [52.5, front(52.5)[1] - 4.5],
    n1 = [92, front(92)[1] - 4.5];
  sheets(out, V(front(92), base), V(front(52.5), base), V(n1, t), V(n0, t), 26, [0, 1, 0.8], lv);
  sheets(
    out,
    V(front(52.5), base),
    V([52.5, 53.6], base),
    V(n0, t),
    V([52.5, 53.6], t),
    13,
    [1, 0, 0],
    lv,
  );
  tri(out, 'steel', V(front(92), base), V(n1, t), V([92, 83.5], t), [-1, 0, 0], rust[1]);
  flat(out, 'deck', [n0, n1, [92, 62.5], [52.5, 53.6]].map(P), t, gravel);
  stoneWall(out, [52.5, 53.6], [90.5, 62.2], FOOT, t, lv, [
    { slit: [3, 15], pitch: 1.9, w: 0.75, y: [0.1, 3.6] },
    { dots: [16, 36], pitch: 2.2, rows: [2.6, 3.7, 4.8, 9.2, 10.4, 11.6] },
  ]);

  /* east hall, the highest */
  const h = 19.5,
    top = [
      [91, 83],
      [115, 86.5],
      [115, 27],
      [91, 27],
    ];
  sheets(out, V(N1, base), V(front(91), base), V(top[1], h), V(top[0], h), 18, [0, 1, 1], lv);
  sheets(
    out,
    V([121, 26.9], base),
    V(N1, base),
    V([115, 27], h),
    V(top[1], h),
    34,
    [-1, 0.6, 0],
    lv,
  );
  quad(
    out,
    'steel',
    V([121, 26.9], base),
    V([115, 27], h),
    V([112, 27], h),
    V([112, 27], 15),
    [0, 0, -1],
    rust[1],
  );
  flat(out, 'deck', top.map(P), h, gravel);
  quad(
    out,
    'pale',
    V([91, 62.3], FOOT),
    V(front(91), base),
    V(top[0], h),
    V([91, 62.3], h),
    [1, 0, 0],
    pale,
  );
  stoneWall(out, [91, 62.3], [91, 26], FOOT, h, lv, [
    { slit: [22, 34], pitch: 2.1, w: 0.8, y: [0.1, 4.6] },
    { dots: [2, 21], pitch: 2, rows: [3.4, 4.5, 5.6, 9.4, 10.6, 11.8] },
  ]);
  quad(
    out,
    'pale',
    V([91, 27], t - 1),
    V([112, 27], t - 1),
    V([112, 27], h),
    V([91, 27], h),
    [0, 0, -1],
    pale,
  );

  /* south wing: lower west part with a stone gable to the lawn, taller steel part behind it */
  const s = 10,
    k = [17, 25.5];
  const gable = [[17, 4.5], [17, 7.6], k];
  quad(out, 'granite', V(gable[0], FOOT), V(k, FOOT), V(k, s), V(gable[1], s), [1, 0, 0], granite);
  tri(out, 'granite', V(gable[0], FOOT), V(gable[1], s), V(gable[0], 6), [1, 0, 0], granite);
  /* the gable stands free over the low walk */
  quad(
    out,
    'granite',
    V([17.6, 21], 4.8),
    V([17.6, 25.5], 4.8),
    V([17.6, 25.5], s),
    V([17.6, 21], s),
    [-1, 0, 0],
    graniteLow,
  );
  quad(
    out,
    'granite',
    V([17.6, 25.5], FOOT),
    V(k, FOOT),
    V(k, s),
    V([17.6, 25.5], s),
    [0, 0, 1],
    granite,
  );
  quad(out, 'granite', V([17, 21], s), V(k, s), V([17.6, 25.5], s), V([17.6, 21], s), UP, coping);
  if (lv) panel(out, 'granite', span(k, gable[0]).F, 7.4, 9.4, 0, 3.6, 0.05, coping);
  sheets(
    out,
    V([17, 4.5], 6),
    V([52.5, 3.8], 6),
    V([17, 7.6], s),
    V([52.5, 7.6], s),
    24,
    [0, 0.6, -1],
    lv,
  );
  flat(
    out,
    'deck',
    [
      [17, 7.6],
      [52.5, 7.6],
      [52.5, 21],
      [17, 21],
    ].map(P),
    s,
    gravel,
  );
  stoneWall(out, [52.5, 21], [17, 21], 4.6, s, lv, []);
  const u = 17;
  sheets(
    out,
    V([52.5, 3.8], 6),
    V([121, 2.5], 6),
    V([52.5, 9.4], u),
    V([113.5, 9.4], u),
    44,
    [0, 0.6, -1],
    lv,
  );
  sheets(
    out,
    V([121, 2.5], 6),
    V([121, 27], 6.6),
    V([113.5, 9.4], u),
    V([113.5, 27.1], u),
    14,
    [-1, 0.6, 0],
    lv,
  );
  sheets(
    out,
    V([52.5, 26], s - 0.2),
    V([52.5, 9.4], s - 0.2),
    V([52.5, 26], u),
    V([52.5, 9.4], u),
    11,
    [1, 0, 0],
    lv,
  );
  tri(
    out,
    'steel',
    V([52.5, 9.4], s - 0.2),
    V([52.5, 6.9], s - 0.2),
    V([52.5, 9.4], u),
    [1, 0, 0],
    rust[1],
  );
  quad(
    out,
    'pale',
    V([52.5, 26], FOOT),
    V([52.5, 21], FOOT),
    V([52.5, 21], s),
    V([52.5, 26], s),
    [1, 0, 0],
    pale,
  );
  flat(
    out,
    'deck',
    [
      [52.5, 9.4],
      [113.5, 9.4],
      [113.5, 27.1],
      [90.9, 27.1],
      [90.9, 26],
      [52.5, 26],
    ].map(P),
    u,
    gravel,
  );
  stoneWall(out, [91, 26], [52.5, 26], FOOT, u, lv, [
    { slit: [22, 37], pitch: 1.9, w: 0.8, y: [0.1, 3.8] },
    { dots: [2, 20], pitch: 2.2, rows: [2.4, 3.5, 4.6, 9.2, 10.4, 11.6] },
  ]);

  /* low walks along the narrow end of the court, and the glazed link to the lawn */
  const walk = 4.9;
  const northWalk = [
    [18.5, 38.4],
    [52.5, 52.6],
  ];
  stoneWall(out, northWalk[0], northWalk[1], FOOT, walk, lv, [
    { slit: [5, 24], pitch: 1.9, w: 0.8, y: [0.1, 3.4] },
    { dots: [25, 36], pitch: 2, rows: [1.6, 2.5, 3.4] },
  ]);
  flat(out, 'deck', [northWalk[0], northWalk[1], [52.5, 58.2], wEnd].map(P), walk, gravel);
  quad(
    out,
    'pale',
    V(northWalk[0], FOOT),
    V(wEnd, FOOT),
    V(wEnd, walk),
    V(northWalk[0], walk),
    [1, 0, 0],
    pale,
  );
  quad(
    out,
    'pale',
    V(northWalk[1], FOOT),
    V([52.5, 58.2], FOOT),
    V([52.5, 58.2], walk),
    V(northWalk[1], walk),
    [-1, 0, 0],
    pale,
  );
  stoneWall(out, [52.5, 25.8], [18.5, 25.8], FOOT, walk, lv, [
    { dots: [1, 12], pitch: 2, rows: [1.6, 2.5, 3.4] },
    { slit: [13, 30], pitch: 1.9, w: 0.8, y: [0.1, 3.4] },
  ]);
  flat(
    out,
    'deck',
    [
      [18.5, 25.8],
      [52.5, 25.8],
      [52.5, 21],
      [17, 21],
      [17, 25.5],
    ].map(P),
    walk,
    gravel,
  );
  const link = [
    [13.5, 27],
    [19.5, 27],
    [19.5, 39.5],
    [15, 44],
  ];
  body(out, link, FOOT, walk + 0.2, 'pale', pale, { roof: 'deck' });
  for (const [p, q] of [
    [link[3], link[0]],
    [link[1], link[2]],
  ]) {
    const { F, len } = span(p, q),
      k2 = Math.round(len / 2.2);
    panel(out, 'pane', F, 0.9, len - 0.5, 0.1, 3.9, 0.05, glass);
    if (lv)
      for (let g = 0; g <= k2; g++)
        slab(
          out,
          'granite',
          F,
          [0.84 + (g * (len - 1.4)) / k2, 0.96 + (g * (len - 1.4)) / k2],
          [0.1, 3.9],
          [0.05, 0.17],
          graniteLow,
          'bu',
        );
  }
  /* the entry between the bank and the west gable: a stone wall with a door, up a few steps */
  const slot = span([12.4, 52.5], [7, 50.4]);
  slab(out, 'granite', slot.F, [0, slot.len], [FOOT, 5.3], [-0.5, 0], graniteLow, 'u');
  flat(
    out,
    'deck',
    [
      [7, 50.2],
      [12.4, 52.3],
      [18.2, 44],
      [13.55, 32],
      [10.5, 38],
    ].map(P),
    0.1,
    gravel,
  );
  panel(out, 'pale', slot.F, 1.3, 3, 0.75, 3.3, 0.05, white);
  if (lv)
    for (let i = 0; i < 4; i++)
      slab(
        out,
        'granite',
        slot.F,
        [0, slot.len + 1],
        [FOOT, 0.72 - i * 0.18],
        [i * 0.45, 0.45 + i * 0.45],
        coping,
        'bu',
      );

  /* bridge over the court on two forked columns */
  const b0 = [64.5, 56],
    b1 = [69, 26];
  const B = span(b0, b1),
    half = 2.5,
    prof = [
      [-half, 6.9],
      [-half, 9.5],
      [-half + 0.9, 11.8],
      [half - 0.9, 11.8],
      [half, 9.5],
      [half, 6.9],
    ];
  prof.forEach((p, i) => {
    const q = prof[(i + 1) % prof.length],
      mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 9.2],
      dir = [B.F.n[0] * mid[0] * 0.5, mid[1], B.F.n[2] * mid[0] * 0.5];
    quad(
      out,
      i === 5 ? 'granite' : 'pale',
      at(B.F, 0, p[1], p[0]),
      at(B.F, B.len, p[1], p[0]),
      at(B.F, B.len, q[1], q[0]),
      at(B.F, 0, q[1], q[0]),
      dir,
      i === 5 ? paleLow : pale,
    );
  });
  if (lv)
    for (const g of [-1, 1])
      for (let i = 0; i < 14; i++) {
        const c = 2 + i * 2,
          y = i % 2 ? 8 : 8.8,
          F = g > 0 ? B.F : { o: at(B.F, B.len, 0), s: neg(B.F.s), n: neg(B.F.n) };
        panel(out, 'pane', F, c - 0.28, c + 0.28, y - 0.32, y + 0.32, half + 0.04, dim);
      }
  for (const c of [9.5, 21]) {
    slab(out, 'pale', B.F, [c - 0.45, c + 0.45], [0, 6.9], [-0.55, 0.55], white, 'btu');
    slab(out, 'pale', B.F, [c - 0.45, c + 0.45], [0, 6.9], [-0.55, 0.55], white, 'frltu');
    if (lv)
      for (const g of [-1, 1])
        for (const [d, m] of [
          [0.42, B.F.n],
          [-0.42, neg(B.F.n)],
        ])
          tri(
            out,
            'pale',
            at(B.F, c + g * 0.45, 5, d),
            at(B.F, c + g * 0.45, 6.9, d),
            at(B.F, c + g * 1.7, 6.9, d),
            m,
            white,
          );
  }

  /* ground of the court */
  const court = [
    [18, 25.4],
    [91.2, 25.4],
    [91.2, 62.6],
    [52.5, 53.9],
    [18, 39],
  ];
  flat(out, 'deck', court.map(P), 0.1, gravel);
  if (lv) {
    flat(
      out,
      'granite',
      [
        [72, 26.2],
        [90.8, 26.2],
        [90.8, 62],
        [84, 60.6],
        [83, 34],
        [72, 32],
      ].map(P),
      0.16,
      paving,
    );
    [
      [
        [24, 32.5],
        [40, 34.5],
      ],
      [
        [40, 34.5],
        [36, 38],
      ],
      [
        [36, 38],
        [58, 41],
      ],
      [
        [58, 41],
        [80, 36],
      ],
    ].forEach(([p, q], i) => {
      const { F, len } = span(p, q);
      slab(out, 'granite', F, [0, len], [0, 0.17 + i * 0.004], [-0.6, 0.6], graniteLow, 'bu');
    });
  }
}

/* ---------- administration cube ---------- */
const CUBE = { e0: -17.6, e1: 8.2, n0: -30.8, n1: -5, base: 7.9, mid: 16.1, top: 24.6 };
function cube(out, lv) {
  const { e0, e1, n0, n1, base, mid, top } = CUBE,
    c = [(e0 + e1) / 2, (n0 + n1) / 2],
    half = (e1 - e0) / 2,
    F = [0, 90, 180, 270].map((deg) => frame(...P(c), deg));
  const slabAll = (y0, y1, over) => {
    const r = half + over,
      q = [
        [c[0] - r, c[1] - r],
        [c[0] + r, c[1] - r],
        [c[0] + r, c[1] + r],
        [c[0] - r, c[1] + r],
      ];
    body(out, q, y0, y1, 'pale', white, { roofTint: white, roof: 'pale' });
    flat(out, 'pale', q.map(P), y0, paleLow, false);
  };
  slabAll(base, base + 0.75, 0.3);
  /* the glazed rooms behind the fins */
  const deep = 1.25,
    room = half - deep,
    roof = 21.1;
  F.forEach((f, side) => {
    const ends = side % 2 === 0;
    if (!lv) {
      panel(
        out,
        'pale',
        f,
        -half + 0.4,
        half - 0.4,
        base + 0.75,
        ends ? 21.6 : top,
        half - 0.4,
        ends ? rgb('a5a39c') : rgb('d2cabb'),
      );
      slab(
        out,
        'pale',
        f,
        [-half - 0.3, half + 0.3],
        [mid, mid + 0.6],
        [half - 0.4, half + 0.3],
        white,
        'blru',
      );
      slab(
        out,
        'pale',
        f,
        [-half - 0.3, half + 0.3],
        [top - 0.1, top + 0.6],
        [half - 2, half + 0.3],
        white,
        'lr',
      );
      if (ends)
        for (let i = 0; i <= 6; i++)
          panel(
            out,
            'pale',
            f,
            Math.max(-half, (i / 3 - 1) * half - 0.6),
            Math.min(half, (i / 3 - 1) * half + 0.6),
            base + 0.75,
            top,
            half,
            white,
          );
      return;
    }
    panel(
      out,
      'pale',
      f,
      -room,
      room,
      base + 0.75,
      ends ? roof + 0.9 : top,
      room,
      ends ? taupe : rgb('c6bcad'),
    );
    if (ends)
      for (const [y0, y1] of [
        [9.3, 11.6],
        [13, 15.4],
        [17.4, 20.4],
      ])
        for (let i = 0; i < 21; i++) {
          if (i % 6 === 5) continue;
          const s = -half + ((i + 0.5) * 2 * half) / 21;
          if (Math.abs(s) < room - 0.5)
            panel(out, 'pane', f, s - 0.45, s + 0.45, y0, y1, room + 0.03, dim);
        }
    /* bands: at the middle, at the half floors behind the fins, and the open frame at the top */
    slab(
      out,
      'pale',
      f,
      [-half - 0.3, half + 0.3],
      [mid, mid + 0.65],
      [half - deep, half + 0.3],
      white,
      'blr',
    );
    if (ends)
      for (const y of [12, 20.6])
        slab(
          out,
          'pale',
          f,
          [-half, half],
          [y, y + 0.5],
          [half - deep, half - 0.75],
          paleLow,
          'blr',
        );
    slab(
      out,
      'pale',
      f,
      [-half - 0.3, half + 0.3],
      [top, top + 0.6],
      [half - 2.2, half + 0.3],
      white,
      'lr',
    );
    for (const [y0, y1] of [
      [base + 0.75, mid],
      [mid + 0.65, top],
    ]) {
      if (ends) {
        for (let i = 1; i <= 20; i++) {
          const s = -half + (i * 2 * half) / 21;
          slab(
            out,
            'pale',
            f,
            [s - 0.2, s + 0.2],
            [y0, y1],
            [half - 0.55, half],
            white,
            lv > 1 ? 'tu' : 'btu',
          );
        }
        continue;
      }
      for (const g of [-1, 1])
        slab(
          out,
          'pale',
          f,
          g > 0 ? [half - 1.6, half] : [-half, 1.6 - half],
          [y0, y1],
          [half - deep, half],
          white,
          'btu',
        );
      for (let i = 1; i <= 16; i++) {
        const s = 1.6 - half + (i * (2 * half - 3.2)) / 17;
        slab(out, 'pale', f, [s - 0.16, s + 0.16], [y0, y1], [half - 0.6, half], white, 'btu');
      }
    }
  });
  if (lv) {
    const q = [
      [c[0] - room, c[1] - room],
      [c[0] + room, c[1] - room],
      [c[0] + room, c[1] + room],
      [c[0] - room, c[1] + room],
    ];
    flat(out, 'deck', q.map(P), roof, gravel);
    F.forEach((f, side) =>
      slab(
        out,
        'pale',
        f,
        [-room, room],
        [roof, side % 2 ? top : roof + 0.9],
        [room - 0.25, room],
        paleLow,
        side % 2 ? 'flrtu' : 'flru',
      ),
    );
    body(
      out,
      [
        [-9, -23],
        [0, -23],
        [0, -13],
        [-9, -13],
      ],
      roof,
      23.6,
      'pale',
      paleLow,
    );
  } else
    flat(
      out,
      'deck',
      [
        [e0 + 1, n0 + 1],
        [e1 - 1, n0 + 1],
        [e1 - 1, n1 - 1],
        [e0 + 1, n1 - 1],
      ].map(P),
      22,
      gravel,
    );
  /* columns and the glazed lobby below */
  const g = half - 3.2;
  for (const i of [-1, -1 / 3, 1 / 3, 1])
    for (const j of [-1, -1 / 3, 1 / 3, 1]) {
      if (Math.abs(i) + Math.abs(j) < 1) continue;
      if (!lv && Math.abs(i) + Math.abs(j) < 1.9) continue;
      lathe(
        out,
        'pale',
        P([c[0] + i * g, c[1] + j * g]),
        [
          [0.66, 5.4],
          [0.66, base],
        ],
        lv > 1 ? 14 : lv ? 8 : 4,
        white,
      );
    }
  const r = 6.4;
  body(
    out,
    [
      [c[0] - r, c[1] - r],
      [c[0] + r, c[1] - r],
      [c[0] + r, c[1] + r],
      [c[0] - r, c[1] + r],
    ],
    5.5,
    base,
    'pane',
    dim,
    { bare: true },
  );
}

/* ---------- podium, lawn, seats and the green bank ---------- */
const TILT = 0.374;
const along = (e, [e0, n0]) => [e, n0 + (e - e0) * TILT];
function grounds(out, lv) {
  const deck = 5.5;
  /* podium under the cube: granite wall to the lawn, stairs down on the south side */
  const pod = [
    [16.9, 4.4],
    [14, 0],
    [12, -6.2],
    [-20.2, -6.6],
    [-34.8, -20.2],
    [-34.8, -35.5],
    [16.9, -35.5],
  ];
  body(out, pod, FOOT, deck, 'granite', granite, { skip: [2], roof: 'granite', roofTint: paving });
  const lawnWall = span(pod[2], pod[3]);
  cladding(out, lawnWall.F, 0, lawnWall.len, FOOT, deck, lv);
  if (lv)
    for (const [p, q] of [
      [pod[2], pod[3]],
      [pod[4], pod[5]],
      [pod[5], [-20, -35.5]],
      [[-4, -35.5], pod[6]],
      [pod[6], pod[0]],
    ]) {
      const { F, len } = span(q, p),
        rail = (h, w) =>
          slab(
            out,
            'granite',
            F,
            [0, len],
            [deck + h - w, deck + h],
            [-0.24, -0.24 + w],
            coping,
            'lr',
          );
      rail(0.95, 0.07);
      if (lv > 1) rail(0.5, 0.05);
      const k2 = Math.max(2, Math.round(len / (lv > 1 ? 1.6 : 3.2)));
      for (let g = 0; g <= k2; g++)
        slab(
          out,
          'granite',
          F,
          [(g * (len - 0.06)) / k2, (g * (len - 0.06)) / k2 + 0.06],
          [deck, deck + 0.9],
          [-0.24, -0.18],
          coping,
          'btu',
        );
    }
  const stair = 9;
  for (let i = 0; i < (lv ? stair : 3); i++) {
    const m = lv ? stair : 3,
      y = deck - (i * deck) / m;
    body(
      out,
      [
        [-20, -35.5],
        [-4, -35.5],
        [-4, -35.5 - ((i + 1) * 9) / m],
        [-20, -35.5 - ((i + 1) * 9) / m],
      ],
      FOOT,
      y - deck / m + 0.02 * (m - i),
      'granite',
      coping,
      { roof: 'granite', roofTint: coping },
    );
  }

  /* lawn with its paved edge */
  const lawnRing = [
    [-35.2, 20],
    [13.6, 38.2],
    [13.6, 27],
    [17, 27],
    [17.1, 4.3],
    [10, 12.5],
    [5, 1],
    [1.5, -6.2],
    [-20.2, -6.6],
    [-35, 11.6],
  ];
  flat(out, 'granite', lawnRing.map(P), 0.08, paving);
  flat(
    out,
    'turf',
    [
      [-24, 21.2],
      [10.5, 34],
      [13.2, 26],
      [14.6, 16],
      [9, 13.6],
      [3.4, 1.4],
      [0.2, -4.6],
      [-17.6, -4.6],
      [-29, 9.8],
    ].map(P),
    0.16,
    lawn,
  );
  /* stepped seats that climb to the podium */
  const low = [
      [1.5, -6.25],
      [5, 1],
      [10, 12.4],
    ],
    high = [
      [12, -6.25],
      [14, 0],
      [16.9, 4.4],
    ],
    rows = lv ? 7 : 3;
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < rows; i++) {
      const [t0, t1] = [i / rows, (i + 1) / rows],
        y = ((i + 1) * deck) / rows,
        [p, q, r, s] = [
          mix(low[j], high[j], t0),
          mix(low[j + 1], high[j + 1], t0),
          mix(low[j + 1], high[j + 1], t1),
          mix(low[j], high[j], t1),
        ],
        { F } = span(q, p);
      quad(out, 'pale', V(p, y - deck / rows), V(q, y - deck / rows), V(q, y), V(p, y), F.n, white);
      if (lv) {
        const [m, k] = [mix(p, s, 0.55), mix(q, r, 0.55)];
        quad(out, 'pale', V(p, y), V(q, y), V(k, y), V(m, y), UP, white);
        quad(out, 'turf', V(m, y), V(k, y), V(r, y), V(s, y), UP, grass);
      } else quad(out, 'pale', V(p, y), V(q, y), V(r, y), V(s, y), UP, white);
    }
  for (let i = 0; i < rows; i++) {
    const [p, q] = [mix(low[2], high[2], i / rows), mix(low[2], high[2], (i + 1) / rows)],
      y = ((i + 1) * deck) / rows;
    quad(out, 'pale', V(p, 0), V(q, 0), V(q, y), V(p, y), [0.2, 0, 1], pale);
  }
  if (lv)
    for (const [j, u] of [
      [0, 0.7],
      [1, 0.4],
    ]) {
      const [a, b] = [mix(low[j], low[j + 1], u), mix(high[j], high[j + 1], u)],
        { F } = span(mix(low[j], low[j + 1], u + 0.06), a),
        side = (q, g) => [q[0] - F.s[0] * g, q[1] + F.s[2] * g];
      for (let i = 0; i < rows; i++) {
        const [p, r] = [mix(a, b, i / rows), mix(a, b, (i + 1) / rows)],
          y = ((i + 1) * deck) / rows,
          q = { ...F, o: V(p, 0) };
        slab(
          out,
          'granite',
          q,
          [-0.95, 0.95],
          [y - deck / rows, y - deck / rows / 2],
          [0, 0.42],
          coping,
          'bu',
        );
        quad(
          out,
          'granite',
          V(side(p, -0.95), y + 0.03),
          V(side(p, 0.95), y + 0.03),
          V(side(r, 0.95), y + 0.03),
          V(side(r, -0.95), y + 0.03),
          UP,
          coping,
        );
        panel(out, 'granite', q, -0.95, 0.95, y - deck / rows / 2, y + 0.03, 0.02, coping);
      }
    }

  /* green bank between the entrance hall and the exhibition halls */
  const top = 6.6,
    foot = 1.7,
    frontAt = (e) => along(e, [-22.6, 57.6]),
    ridge = (e) => along(e, [-29, 38]),
    back = (e) => along(e, [-29, 22.3]);
  const west = -35.4,
    split = [-29, -22.6],
    eastTop = 8.6,
    eastFoot = 2.2;
  const wallA = [back(west), back(14.6)];
  /* street wall */
  const street = span(frontAt(eastFoot), frontAt(split[1]));
  slab(out, 'granite', street.F, [0, street.len], [FOOT, foot], [-0.4, 0], granite, 'bu');
  steps(
    out,
    [frontAt(split[1]), frontAt(eastFoot)],
    [ridge(split[0]), ridge(eastTop)],
    foot,
    top,
    8,
    lv,
  );
  const wLow = [
    [west + 0.2, 47.2],
    [-25.6, 50.9],
  ];
  steps(out, wLow, [ridge(west), ridge(split[0])], foot + 0.7, top, 5, lv);
  const gate = span(wLow[1], wLow[0]);
  panel(out, 'granite', gate.F, 0, gate.len, FOOT, foot + 0.7, 0, granite);
  ramp(out, ridge(split[0]), frontAt(split[1]), top + 0.45, foot + 0.15, 0.7);
  ramp(out, ridge(west), wLow[0], top + 0.1, foot + 0.85, 0.6);
  ramp(out, ridge(eastTop), frontAt(eastFoot), top + 0.1, foot + 0.15, 0.6);
  flat(
    out,
    'turf',
    [ridge(west), ridge(eastTop), back(eastTop + 5), back(west)].map(P),
    top,
    grass,
  );
  const eastWall = span(back(eastTop + 5), ridge(eastTop));
  panel(out, 'granite', eastWall.F, 0, eastWall.len, FOOT, top, 0, granite);
  const westWall = span(ridge(west), back(west));
  panel(out, 'granite', westWall.F, 0, westWall.len, FOOT, top, 0, granite);
  /* its stone wall to the lawn */
  const lenA = span(wallA[0], wallA[1]).len;
  stoneWall(
    out,
    wallA[0],
    wallA[1],
    FOOT,
    top,
    lv,
    [
      { slit: [4, 14], pitch: 1.75, w: 0.8, y: [0.1, 3.5] },
      { dots: [15, 21], pitch: 2, rows: [1.5, 2.5, 3.5] },
      { slit: [22, 33], pitch: 1.75, w: 0.8, y: [0.1, 3.5] },
      { dots: [34, 40], pitch: 2, rows: [1.5, 2.5, 3.5] },
      { slit: [41, 50], pitch: 1.75, w: 0.8, y: [0.1, 3.5] },
    ].filter((f) => (f.slit ?? f.dots)[1] < lenA),
  );

  /* the steel box on the bank */
  const K = [
    [-20.5, 45.1],
    [-0.9, 52.6],
    [4.1, 39.5],
    [-15.5, 32],
  ];
  sheetWall(out, K[1], K[0], 4.6, 8.3, 17, lv);
  for (const [p, q] of [
    [K[0], K[3]],
    [K[3], K[2]],
    [K[2], K[1]],
  ])
    panel(out, 'granite', span(p, q).F, 0, span(p, q).len, 4.6, 8.3, 0, coping);
  flat(out, 'deck', K.map(P), 8.3, gravel);
  if (lv)
    body(
      out,
      [mix(K[0], K[2], 0.3), [-5, 46.2], mix(K[2], K[0], 0.3), [-10, 38.6]],
      8.3,
      8.75,
      'granite',
      coping,
      { roof: 'pane', roofTint: glass },
    );
}

/* ---------- entrance hall, canopy and restaurant ---------- */
function entrance(out, lv) {
  const E0 = [-38.4, 33.4],
    E1 = [-57, 26.6],
    F0 = [-76.4, 19.6],
    F1 = [-93.4, 11.4],
    h = 7.5;
  const ringMain = [
    E0,
    E1,
    [-58.8, 21.6],
    [-75.2, 15.4],
    F0,
    F1,
    [-90.4, -9],
    [-62, -8],
    [-49.6, -3.4],
    [-35, 11.6],
    [-35.4, 21.5],
  ];
  body(out, ringMain, FOOT, h, 'pale', pale, { skip: [0, 2, 4] });
  sheetWall(out, E0, E1, FOOT, h, 16, lv);
  sheetWall(out, F0, F1, FOOT, h, 15, lv);
  /* glazed entrance under the canopy */
  const G = span([-58.8, 21.6], [-75.2, 15.4]);
  panel(out, 'pane', G.F, 0, G.len, 0, 4.6, 0, glass);
  panel(out, 'pale', G.F, 0, G.len, 4.6, h, 0, pale);
  panel(out, 'granite', G.F, 0, G.len, FOOT, 0, 0, graniteLow);
  if (lv)
    for (let i = 0; i <= 8; i++)
      slab(
        out,
        'granite',
        G.F,
        [(i * G.len) / 8 - 0.07, (i * G.len) / 8 + 0.07],
        [0, 4.6],
        [0, 0.16],
        graniteLow,
        'bu',
      );
  /* second, higher screen behind the front one */
  const S = [
      [-76, 14.8],
      [-93.3, 8.2],
      [-96, -9.4],
      [-73, -7.4],
    ],
    hs = [7.6, 9.1, 9.3, 7.8];
  sheets(out, V(S[0], h), V(S[1], h), V(S[0], hs[0]), V(S[1], hs[1]), 13, [0.4, 0, 1], lv);
  for (const [i, j, m] of [
    [1, 2, [1, 0, -0.1]],
    [2, 3, [0, 0, -1]],
    [3, 0, [-1, 0, 0]],
  ])
    quad(
      out,
      'pale',
      V(S[i], i === 1 ? FOOT : h),
      V(S[j], i === 1 ? FOOT : h),
      V(S[j], hs[j]),
      V(S[i], hs[i]),
      m,
      pale,
    );
  quad(out, 'deck', V(S[0], hs[0]), V(S[1], hs[1]), V(S[2], hs[2]), V(S[3], hs[3]), UP, gravel);
  /* windows to the west and south */
  if (lv) {
    const W = span([-90.4, -9], [-62, -8]);
    for (let i = 0; i < 11; i++)
      panel(out, 'pane', W.F, 2 + i * 2.4, 3.6 + i * 2.4, 0.3, 4.2, 0.04, dim);
  }

  /* canopy: thin front edge, soffit that falls in a curve to the back */
  const front2 = [
      [-57.2, 36.4],
      [-80.4, 28],
    ],
    rear = [
      [-57, 26.9],
      [-76.4, 19.9],
    ],
    n = lv > 1 ? 10 : lv ? 6 : 3,
    topY = 6.45,
    soffit = (t) => 6.15 - 1.75 * Math.sin((Math.PI / 2) * Math.pow(t, 0.8));
  flat(out, 'deck', [front2[0], front2[1], rear[1], rear[0]].map(P), topY, coping);
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [i / n, (i + 1) / n],
      [a, b, c, d] = [
        mix(front2[0], rear[0], t0),
        mix(front2[1], rear[1], t0),
        mix(front2[1], rear[1], t1),
        mix(front2[0], rear[0], t1),
      ];
    quad(
      out,
      'pale',
      V(a, soffit(t0)),
      V(b, soffit(t0)),
      V(c, soffit(t1)),
      V(d, soffit(t1)),
      [0, -1, 0.3],
      rgb('b9b4aa'),
    );
    quad(
      out,
      'pale',
      V(a, soffit(t0)),
      V(d, soffit(t1)),
      V(d, topY),
      V(a, topY),
      [-1, 0, 0],
      white,
    );
    quad(out, 'pale', V(b, soffit(t0)), V(c, soffit(t1)), V(c, topY), V(b, topY), [1, 0, 0], white);
  }
  const lip = span(front2[0], front2[1]);
  panel(out, 'pale', lip.F, 0, lip.len, 6.15, topY, 0, white);
  const back2 = span(rear[1], rear[0]);
  panel(out, 'pale', back2.F, 0, back2.len, soffit(1), topY, 0, white);
  if (lv)
    for (const u of [0.12, 0.5, 0.88])
      lathe(
        out,
        'pale',
        P(mix(mix(front2[0], front2[1], u), mix(rear[0], rear[1], u), 0.72)),
        [
          [0.35, FOOT],
          [0.35, soffit(0.72)],
        ],
        lv > 1 ? 12 : 6,
        white,
      );
  flat(
    out,
    'granite',
    [
      [-57.2, 34.8],
      [-79.6, 26.6],
      [-76.4, 19.7],
      [-75.2, 15.4],
      [-58.8, 21.6],
      [-57, 26.6],
    ].map(P),
    0.1,
    paving,
  );
  /* steel wall with the name on the sidewalk, and the mast */
  const sign = span([-57, 50.2], [-67.2, 46.4]);
  slab(out, 'steel', sign.F, [0, sign.len], [FOOT, 2.1], [-0.4, 0], rust[1], 'u');
  if (lv > 1) {
    slab(out, 'pale', sign.F, [3.2, 6.6], [0.95, 1], [0, 0.04], white, 'bu');
    for (let i = 0; i < 9; i++)
      slab(
        out,
        'pale',
        sign.F,
        [3.4 + i * 0.33, 3.58 + i * 0.33],
        [1.05, 1.22 + (i % 3) * 0.05],
        [0, 0.04],
        white,
        'bu',
      );
    lathe(
      out,
      'pale',
      P([-60.4, 50.2 - 3.4 * 0.373 + 0.06]),
      [
        [0.05, 1.2],
        [0.05, 1.5],
      ],
      4,
      white,
    );
  }
  const [mx, mz] = P([-73.6, 32.2]);
  slab(out, 'steel', frame(mx, mz, 20.5), [-0.32, 0.32], [FOOT, 13.2], [-0.32, 0.32], rust[0], 'u');

  /* restaurant: a square turned by 45 degrees; steel to the northwest, stone screen to the lawn, sunk court behind */
  const D = { n: [-35, 11.6], e: [-20.2, -6.8], s: [-34.8, -20.2], w: [-49.6, -3.4] },
    hd = 11.6;
  sheetWall(out, D.n, D.w, 0, hd, 15, lv);
  const cutA = mix(D.n, D.e, 0.42),
    cutB = mix(D.w, D.s, 0.42);
  /* roofed part */
  flat(out, 'deck', [D.n, cutA, cutB, D.w].map(P), 6.2, gravel);
  const back3 = span(D.w, D.n);
  panel(out, 'pale', back3.F, 0, back3.len, 6.2, hd, 0.5, paleLow);
  slab(out, 'steel', back3.F, [0, back3.len], [hd - 0.1, hd], [0, 0.5], rust[1], 'bflru');
  panel(out, 'pale', { ...back3.F, s: back3.F.n, n: neg(back3.F.s) }, 0, 0.5, 6.2, hd, 0, paleLow);
  /* screen wall to the lawn with its tall louvred window */
  const T = span(D.e, D.n),
    L = T.len,
    s0 = L * 0.3,
    s1 = L * 0.64;
  panel(out, 'pale', T.F, 0, s0, FOOT, hd, 0, pale);
  panel(out, 'pale', T.F, s1, L, FOOT, hd, 0, pale);
  panel(out, 'pale', T.F, s0, s1, 8.2, hd, 0, pale);
  panel(out, 'pane', T.F, s0, s1, 0, 8.2, -0.6, dim);
  for (const [s, m] of [
    [s0, T.F.s],
    [s1, neg(T.F.s)],
  ])
    quad(
      out,
      'pale',
      at(T.F, s, 0, 0),
      at(T.F, s, 0, -0.6),
      at(T.F, s, 8.2, -0.6),
      at(T.F, s, 8.2, 0),
      m,
      paleLow,
    );
  quad(
    out,
    'pale',
    at(T.F, s0, 8.2, 0),
    at(T.F, s1, 8.2, 0),
    at(T.F, s1, 8.2, -0.6),
    at(T.F, s0, 8.2, -0.6),
    DOWN,
    paleLow,
  );
  if (lv) {
    const fins = lv > 1 ? 11 : 6;
    for (let i = 0; i < fins; i++)
      slab(
        out,
        'pale',
        T.F,
        [
          s0 + ((i + 0.6) * (s1 - s0)) / (fins + 0.2) - 0.13,
          s0 + ((i + 0.6) * (s1 - s0)) / (fins + 0.2) + 0.13,
        ],
        [2.4, 8.2],
        [-0.55, -0.05],
        white,
        'btu',
      );
    slab(out, 'pale', T.F, [s0, s1], [2.2, 2.5], [-0.6, -0.02], white, 'blr');
    slab(out, 'pale', T.F, [s0, s1], [3.6, 3.8], [-0.5, -0.1], white, 'blr');
  }
  quad(
    out,
    'pale',
    at(T.F, 0, hd, 0),
    at(T.F, L, hd, 0),
    at(T.F, L, hd, -0.5),
    at(T.F, 0, hd, -0.5),
    UP,
    white,
  );
  const inner = { o: at(T.F, L, 0, -0.62), s: neg(T.F.s), n: neg(T.F.n) };
  panel(out, 'pale', inner, 0.5, L - 0.5, 0.5, hd, 0, pale);
  quad(
    out,
    'pale',
    at(T.F, 0, FOOT, 0),
    at(T.F, 0, FOOT, -0.62),
    at(T.F, 0, hd, -0.62),
    at(T.F, 0, hd, 0),
    neg(T.F.s),
    pale,
  );
  /* sunk court: wooden floor, terracotta walls, a stair along the stone wall */
  flat(out, 'deck', [cutA, D.e, D.s, cutB].map(P), 0.55, wood);
  const brickWall = (p, q) => {
    const { F, len } = span(p, q);
    panel(out, 'brick', F, 0, len, 0.5, 5, 0, terracotta);
  };
  brickWall(mix(D.s, D.e, 0.98), D.s);
  const inside = span(cutA, cutB);
  panel(out, 'pane', { ...inside.F, n: neg(inside.F.n) }, 0, inside.len, 0.5, 4.8, 0, glass);
  panel(out, 'brick', { ...inside.F, n: neg(inside.F.n) }, 0, inside.len, 4.8, 6.2, 0, terracotta);
  const S2 = span(D.w, cutB);
  panel(out, 'pale', S2.F, 0, S2.len, FOOT, 6.2, 0, pale);
  const S3 = span(cutB, D.s);
  panel(out, 'pale', S3.F, 0, S3.len, FOOT, 5.4, 0, pale);
  panel(out, 'brick', { ...S3.F, n: neg(S3.F.n) }, 0, S3.len, 0.5, 5.4, 0.3, terracotta);
  quad(
    out,
    'pale',
    at(S3.F, 0, 5.4, 0),
    at(S3.F, S3.len, 5.4, 0),
    at(S3.F, S3.len, 5.4, -0.3),
    at(S3.F, 0, 5.4, -0.3),
    UP,
    white,
  );
  if (lv) {
    const m = lv > 1 ? 14 : 6;
    for (let i = 0; i < m; i++)
      slab(
        out,
        'brick',
        inner,
        [L * 0.5 + (i * L * 0.42) / m, L * 0.5 + ((i + 1) * L * 0.42) / m],
        [0.5, 0.5 + ((i + 1) * 4.5) / m],
        [0, 1.7],
        i % 2 ? terracotta : rgb('a5543a'),
        'bur',
      );
  }
  /* lower block to the southwest */
  body(
    out,
    [
      [-84, -9],
      [-63.4, -9],
      [-63.4, -30.3],
      [-84, -30.3],
    ],
    FOOT,
    5.2,
    'pale',
    pale,
  );
  if (lv)
    for (const [p, q] of [
      [
        [-84, -30.3],
        [-63.4, -30.3],
      ],
      [
        [-63.4, -30.3],
        [-63.4, -9],
      ],
    ]) {
      const { F } = span(p, q);
      for (let i = 0; i < 8; i++)
        panel(out, 'pane', F, 1.6 + i * 2.35, 2.9 + i * 2.35, 0.3, 3.7, 0.04, dim);
    }
}

/* ---------- children's museum ---------- */
const DRUM = { c: [-133.6, -33.8], r: 16.8, top: 13 };
function children(out, lv, thin) {
  const { c, r, top } = DRUM,
    m = lv > 1 ? 56 : lv ? 36 : thin ? 12 : 18;
  /* round wall with an open court in its middle */
  lathe(
    out,
    'pale',
    P(c),
    [
      [r, FOOT],
      [r, top],
    ],
    m,
    pale,
  );
  lathe(
    out,
    'pale',
    P(c),
    [
      [r, top],
      [r - 0.5, top],
      [r - 0.5, 9.4],
    ],
    m,
    white,
  );
  const well = 5.4,
    wellC = [c[0] + 1.6, c[1] - 3.4];
  for (let i = 0; i < m; i++) {
    const p = (j, q, cc, y) => {
      const a = ((j + 0.5) * 2 * Math.PI) / m;
      return [-cc[0] + q * Math.sin(a), y, cc[1] + q * Math.cos(a)];
    };
    quad(
      out,
      'deck',
      p(i, r - 0.5, c, 9.4),
      p(i + 1, r - 0.5, c, 9.4),
      p(i + 1, well, wellC, 9.4),
      p(i, well, wellC, 9.4),
      UP,
      gravel,
    );
  }
  lathe(
    out,
    'pane',
    P(wellC),
    [
      [well, 9.4],
      [well, 0.2],
    ],
    m,
    glass,
    {},
  );
  flat(
    out,
    'turf',
    Array.from({ length: m }, (_, i) => {
      const a = ((i + 0.5) * 2 * Math.PI) / m;
      return [-wellC[0] + well * Math.sin(a), wellC[1] + well * Math.cos(a)];
    }),
    0.2,
    lawn,
  );
  if (lv)
    for (const [row, y] of [6.4, 7.6, 8.8].entries())
      for (let i = 0; i < 30; i++) {
        /* small square windows from the northeast round to the southwest */
        const deg = -115 + i * 6.4 + (row % 2) * 3.2,
          f = frame(...P(c), -deg - 20);
        panel(out, 'pane', f, -0.27, 0.27, y - 0.28, y + 0.28, r + 0.05, dim);
      }

  /* flat white roof on columns over the terrace, joined to the round wall */
  const roof = [
    [-101.6, -14],
    [-101.6, -31.6],
    [-120.5, -31.6],
    [-120.5, -20.4],
  ];
  body(out, roof, 9.1, 10.5, 'pale', white, { roofTint: gravel });
  flat(out, 'pale', roof.map(P), 9.1, paleLow, false);
  if (!thin)
    for (const [e, n] of [
      [-103.4, -15.8],
      [-108, -17.6],
      [-112.6, -19.3],
      [-103.4, -29.8],
      [-109.5, -29.8],
      [-103.4, -22.8],
    ])
      lathe(
        out,
        'pale',
        P([e, n]),
        [
          [0.42, 7],
          [0.42, 9.1],
        ],
        lv > 1 ? 12 : 6,
        white,
      );
  body(
    out,
    [
      [-107, -22],
      [-107, -29],
      [-117.5, -29],
      [-117.5, -22],
    ],
    7,
    9.1,
    'pane',
    dim,
    { bare: true },
  );

  /* green bank in front of the terrace */
  const low = [
      [-117.3, 4.6],
      [-96.6, 12.6],
    ],
    high = [
      [-117.3, -12.6],
      [-93.4, -9],
    ],
    split = [mix(low[1], low[0], 0.21), mix(high[1], high[0], 0.57)];
  const foot = 3.1,
    crown = 7.1;
  steps(out, [split[0], low[1]], [split[1], high[1]], foot, crown, 7, lv);
  steps(out, [low[0], split[0]], [high[0], split[1]], foot, crown, 6, lv);
  ramp(out, split[1], split[0], crown + 0.4, foot + 0.2, 0.7);
  ramp(out, high[1], low[1], crown + 0.1, foot + 0.1, 0.5);
  const terrace = [
    high[0],
    high[1],
    [-90.4, -9.6],
    [-86, -10.4],
    [-86, -31.8],
    [-101.5, -31.9],
    [-120, -31.9],
    [-120, -22],
  ];
  body(out, terrace, FOOT, crown, 'granite', granite, {
    roof: 'granite',
    roofTint: paving,
    skip: [],
  });
  const wallS = span(low[1], low[0]);
  panel(out, 'granite', wallS.F, 0, wallS.len, FOOT, foot, 0, granite);
  panel(
    out,
    'granite',
    span(low[0], high[0]).F,
    0,
    span(low[0], high[0]).len,
    FOOT,
    foot,
    0,
    granite,
  );
  /* planted terrace on the south side */
  body(
    out,
    [
      [-85.5, -31.9],
      [-85.5, -49],
      [-111.6, -48],
      [-118.2, -57.2],
      [-129.3, -50.2],
      [-120, -31.9],
    ],
    FOOT,
    4.4,
    'granite',
    granite,
    { roof: 'turf', roofTint: grass },
  );

  /* terracotta blocks */
  const brick = (corners, y1) => {
    body(out, corners, FOOT, y1, 'brick', terracotta, { roofTint: gravel });
    if (!lv) return;
    const e = [...corners, corners[0]];
    for (let i = 0; i + 1 < e.length; i++) {
      const { F, len } = span(e[i + 1], e[i]);
      const out1 = F;
      slab(out, 'brick', out1, [0, len], [y1, y1 + 0.35], [-0.3, 0], rgb('a5543a'), 'ulr');
    }
  };
  brick(
    [
      [-134.6, -4.9],
      [-117.4, 2.3],
      [-117.4, -14],
      [-120.6, -23],
      [-134.8, -17.2],
    ].reverse(),
    6.6,
  );
  /* its road wall runs on over the entrance as a hanging screen */
  const Q = span([-110, 5.6], [-134.6, -4.7]);
  slab(out, 'brick', Q.F, [0, Q.len], [4.8, 6.95], [0, 0.5], terracotta, '');
  slab(out, 'brick', Q.F, [11, Q.len], [FOOT, 4.8], [0, 0.5], terracotta, 'bu');
  if (lv > 1)
    for (let i = 1; i < 5; i++)
      slab(
        out,
        'brick',
        Q.F,
        [0, Q.len],
        [4.8 + i * 0.43, 4.86 + i * 0.43],
        [0.5, 0.53],
        rgb('9b4d35'),
        'blr',
      );
  panel(out, 'pane', Q.F, 8, 11, 0, 3.6, -0.02, dim);
  brick(
    [
      [-164.4, -14.6],
      [-144.2, -15.2],
      [-143.4, -20.2],
      [-149.8, -28.2],
      [-159.6, -27.4],
    ].reverse(),
    6.4,
  );
  brick(
    [
      [-159.8, -41.6],
      [-148.7, -42.1],
      [-142.5, -48.4],
      [-145.2, -55.3],
      [-164.3, -54.6],
    ].reverse(),
    6.4,
  );

  /* long flat walkway roof along the road and round the forecourt */
  const run = (p, q, w, ends = '') => {
    const { F, len } = span(p, q);
    slab(out, 'pale', F, [0, len], [2.85, 3.25], [-w / 2, w / 2], white, ends);
    const k2 = Math.round(len / (lv > 1 ? 6 : lv ? 9 : 30));
    if (!thin)
      for (let i = 0; i <= k2; i++)
        lathe(
          out,
          'granite',
          P(mix(p, q, (i + 0.2) / (k2 + 0.4))),
          [
            [0.14, FOOT],
            [0.14, 2.85],
          ],
          lv > 1 ? 8 : 4,
          coping,
        );
  };
  run([-81, 22.8], [-216.9, -32.6], 2.8);
  run([-215.6, -33.4], [-194.8, -86.2], 2.8);
  run([-205.2, -68.8], [-248.2, -86.8], 2.7);
}

/** Every part at its own level: 0 plain, 1 with fins, windows and steps, 2 with reveals and joints. */
function campus(out, [hall, tower, ground, entry, round], thin = false) {
  halls(out, hall);
  cube(out, tower);
  grounds(out, ground);
  entrance(out, entry);
  children(out, round, thin);
}

export const buildSkyline = (out) => campus(out, [0, 0, 0, 0, 0], true);
export const buildDistrict = (out) => campus(out, [0, 1, 1, 0, 0]);
export const buildStreet = (out) => campus(out, [1, 1, 1, 1, 1]);
export const buildMaster = (out) => campus(out, [2, 2, 2, 2, 2]);
