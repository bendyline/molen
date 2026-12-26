/**
 * Congress Hall of Tashkent City. +Z faces Islam Karimov Street (south), +X is the right-hand side seen from there,
 * meters, origin near the middle of the mapped outline, height 0 at the paving.
 * The plan follows the mapped outline (OpenStreetMap way 1076824766) and the mapped raised roof (way 1076824765).
 * The wave of the lower edge and the heights were read from an open aerial photograph whose viewpoint was solved
 * against the mapped outline and paths; the lattice skin and the smooth lip follow an open photograph from the street.
 */
export const surfaces = {
  lattice: { slot: 'wall', graph: 'metal_rosette_screen', roughness: 0.6, metallic: 0.15 },
  lip: { slot: 'trim', graph: 'metal_painted', roughness: 0.42, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue green curtain wall',
    roughness: 0.2,
  },
};
/** A color seen on the building, as sRGB bytes, divided by the mean of the texture it is multiplied with. */
const paint = (rgb, mean = [1, 1, 1]) => rgb.map((v, i) => Math.min(1, (v / 255) ** 2.2 / mean[i]));
const PAINTED = [0.91, 0.91, 0.91],
  SEAM = [0.72, 0.75, 0.76];
const SKIN = paint([142, 141, 139], [0.85, 0.85, 0.85]),
  LIP = paint([172, 174, 176], PAINTED),
  SOFFIT = paint([120, 124, 128], PAINTED),
  STEEL = paint([92, 98, 104], PAINTED),
  /** Wall behind the lattice. */
  BEHIND = paint([88, 90, 92], PAINTED),
  CREAM = paint([206, 201, 180], SEAM),
  STRIPE = paint([138, 135, 114], SEAM),
  CURB = paint([84, 82, 96], PAINTED),
  STONE = paint([170, 167, 160], [0.7, 0.7, 0.7]),
  GLASS = paint([42, 68, 80]),
  DOOR = paint([24, 38, 46]);
const TOP = 17.8,
  DECK = 0.4,
  FOOT = -3.8,
  /** Middle lines of the four sides and the radius of the corners. */
  WEST = -61.9,
  EAST = 60.3,
  NORTH = -79.7,
  SOUTH = 72.2,
  R = 11;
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
/** Smooth curve through [position, value] pairs, flat outside of them. */
function through(points, v) {
  if (v <= points[0][0]) return points[0][1];
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    if (v > b[0]) continue;
    const t = (v - a[0]) / (b[0] - a[0]),
      before = points[i - 1] ?? a,
      after = points[i + 2] ?? b,
      m0 = i ? ((b[1] - before[1]) / (b[0] - before[0])) * (b[0] - a[0]) : 0,
      m1 = i + 2 < points.length ? ((after[1] - a[1]) / (after[0] - a[0])) * (b[0] - a[0]) : 0;
    return (
      a[1] * (1 + 2 * t) * (1 - t) ** 2 +
      m0 * t * (1 - t) ** 2 +
      b[1] * t * t * (3 - 2 * t) +
      m1 * t * t * (t - 1)
    );
  }
  return points.at(-1)[1];
}
/** Lower edge of the lip along the west and east sides (by z), the north side and the south side (by x). */
const LONG = [
    [-68, 2.6],
    [-56, 4.1],
    [-41, 7.5],
    [-22, 11.9],
    [-6, 12.5],
    [10, 11],
    [26, 5.9],
    [40, 3],
    [54, 2.5],
  ],
  NORTH_EDGE = [
    [-50, 2.6],
    [-38, 3.7],
    [-23, 9.1],
    [-8, 12.7],
    [8, 12.7],
    [23, 9.1],
    [38, 3.7],
    [50, 2.6],
  ],
  SOUTH_EDGE = [
    [-50, 2.5],
    [-43, 3.5],
    [-35, 7.3],
    [-27, 10.9],
    [-14, 12],
    [8, 11.7],
    [24, 9.5],
    [37, 6.5],
    [46, 3.9],
    [52, 2.5],
  ],
  /** Upper edge of the lip on the south side: there it runs up to the roof and turns into the canopy. */
  SOUTH_LIP = [
    [-50, 3.7],
    [-43, 5.1],
    [-36, 10.1],
    [-28, 14.7],
    [-19, 17.3],
    [-10, TOP],
    [30, TOP],
    [37, 16.1],
    [44, 8.9],
    [49, 4.5],
    [52, 3.7],
  ],
  /** How far the canopy leans out over the south forecourt. */
  CANOPY = [
    [-44, 0],
    [-26, 1.6],
    [-4, 4],
    [18, 4.4],
    [32, 2.6],
    [44, 0],
  ];

/** Bulge of the south front as mapped. */
const bulge = (x, size = 12.7) => size * Math.max(0, 1 - (x / 44) ** 2) ** 1.5;
/** Points around the hall: down the west side, along the south front, up the east side, back along the north. */
function outline(steps, inset = 0, front = 12.7) {
  const list = [],
    r = R - inset * 0.6,
    [w, e, n, s] = [WEST + inset, EAST - inset, NORTH + inset, SOUTH - inset],
    side = (count, f) => {
      for (let i = 0; i < count; i++) list.push(f(i / count));
    },
    bend = Math.max(2, Math.round(steps / 6)),
    corner = (cx, cz, from) => {
      for (let i = 0; i < bend; i++) {
        const a = (from - (i * 90) / bend) * DEG;
        list.push({
          x: cx + r * Math.cos(a),
          z: cz + r * Math.sin(a),
          edge: 2.5,
          lip: 3.7,
          out: 0,
        });
      }
    };
  const long = (x, z) => {
    const edge = through(LONG, z);
    return { x, z, edge, lip: edge + 1.2, out: 0 };
  };
  side(steps, (t) => long(w, n + r + (s - n - 2 * r) * t));
  corner(w + r, s - r, 180);
  side(steps, (t) => {
    const x = w + r + (e - w - 2 * r) * t;
    return {
      x,
      z: s + bulge(x, front),
      edge: through(SOUTH_EDGE, x),
      lip: through(SOUTH_LIP, x),
      out: through(CANOPY, x),
    };
  });
  corner(e - r, s - r, 90);
  side(steps, (t) => long(e, s - r - (s - n - 2 * r) * t));
  corner(e - r, n + r, 0);
  side(steps, (t) => {
    const x = e - r - (e - w - 2 * r) * t,
      edge = through(NORTH_EDGE, x);
    return { x, z: n, edge, lip: edge + 1.3, out: 0 };
  });
  corner(w + r, n + r, -90);
  // Outward direction at every point.
  return list.map((p, i) => {
    const a = list[(i + list.length - 1) % list.length],
      b = list[(i + 1) % list.length],
      l = Math.hypot(b.x - a.x, b.z - a.z);
    return { ...p, n: [-(b.z - a.z) / l, (b.x - a.x) / l] };
  });
}
const spot = (p, d, y) => [p.x + p.n[0] * d, y, p.z + p.n[1] * d];

function shell(out, detail) {
  const steps = [9, 18, 34][detail],
    ring = outline(steps),
    back = outline(steps, 2.8, 5.5),
    n = ring.length;
  for (let i = 0; i < n; i++) {
    const [a, b, g, h] = [ring[i], ring[(i + 1) % n], back[i], back[(i + 1) % n]],
      face = [a.n[0] + b.n[0], 0, a.n[1] + b.n[1]],
      down = [face[0], -1.2, face[2]];
    // Lattice skin from the lip to the roof edge.
    if (Math.max(TOP - a.lip, TOP - b.lip) > 0.02)
      quad(
        out,
        'lattice',
        spot(a, 0, a.lip),
        spot(b, 0, b.lip),
        spot(b, 0, TOP),
        spot(a, 0, TOP),
        face,
        SKIN,
      );
    // Closed wall behind the open pattern of the lattice.
    if (Math.max(TOP - a.lip, TOP - b.lip) > 0.02)
      quad(
        out,
        'lip',
        spot(a, -0.5, a.lip - 0.4),
        spot(b, -0.5, b.lip - 0.4),
        spot(b, -0.5, TOP - 0.1),
        spot(a, -0.5, TOP - 0.1),
        face,
        BEHIND,
      );
    // Smooth lip: a rounded band that turns into the canopy in front.
    const lip = (p) => {
      const t = (k) => p.lip + (p.edge - p.lip) * k;
      return detail > 1
        ? [
            [0, p.lip],
            [0.3 + p.out * 0.22, t(0.3)],
            [0.42 + p.out * 0.62, t(0.72)],
            [0.3 + p.out, t(0.95)],
            [0.05 + p.out, t(1)],
          ]
        : detail
          ? [
              [0, p.lip],
              [0.4 + p.out * 0.4, t(0.5)],
              [0.2 + p.out, t(1)],
            ]
          : [
              [0, p.lip],
              [0.2 + p.out, p.edge],
            ];
    };
    const [la, lb] = [lip(a), lip(b)];
    for (let j = 0; j + 1 < la.length; j++)
      quad(
        out,
        'lip',
        spot(a, ...la[j]),
        spot(b, ...lb[j]),
        spot(b, ...lb[j + 1]),
        spot(a, ...la[j + 1]),
        j + 2 < la.length || !detail ? [face[0], 0.4, face[2]] : [face[0], -0.6, face[2]],
        LIP,
      );
    // Soffit to the glass, glass, base.
    const inner = (p, y) => [p.x, y, p.z];
    quad(
      out,
      'lip',
      spot(a, ...la.at(-1)),
      spot(b, ...lb.at(-1)),
      inner(h, b.edge + 0.25),
      inner(g, a.edge + 0.25),
      down,
      SOFFIT,
    );
    quad(
      out,
      'glass',
      inner(g, DECK),
      inner(h, DECK),
      inner(h, b.edge + 0.25),
      inner(g, a.edge + 0.25),
      face,
      GLASS,
    );
    quad(
      out,
      'paving',
      inner(g, DECK),
      inner(h, DECK),
      spot(b, 0.3, DECK),
      spot(a, 0.3, DECK),
      UP,
      STONE,
    );
    quad(
      out,
      'paving',
      spot(a, 0.3, FOOT),
      spot(b, 0.3, FOOT),
      spot(b, 0.3, DECK),
      spot(a, 0.3, DECK),
      face,
      STONE,
    );
    // Roof edge.
    quad(
      out,
      'lip',
      spot(a, 0, TOP),
      spot(b, 0, TOP),
      spot(b, -0.7, TOP),
      spot(a, -0.7, TOP),
      UP,
      LIP,
    );
    if (detail)
      quad(
        out,
        'lip',
        spot(a, -0.7, TOP),
        spot(b, -0.7, TOP),
        spot(b, -0.7, TOP - 0.45),
        spot(a, -0.7, TOP - 0.45),
        face.map((v) => -v),
        SOFFIT,
      );
    if (detail > 1) mullions(out, g, h);
  }
  flat(
    out,
    'roof',
    ring.map((p) => {
      const [x, , z] = spot(p, -0.7, 0);
      return [x, z];
    }),
    detail ? TOP - 0.45 : TOP,
    CREAM,
  );
  return ring;
}
/** Two posts and the rails of one glass field. */
function mullions(out, a, b) {
  const l = Math.hypot(b.x - a.x, b.z - a.z);
  if (l < 0.5) return;
  // The ring runs west, south, east, north, so the next point lies on the right seen from outside.
  const F = {
      o: [a.x, 0, a.z],
      s: [(b.x - a.x) / l, 0, (b.z - a.z) / l],
      n: [-(b.z - a.z) / l, 0, (b.x - a.x) / l],
    },
    top = (s) => a.edge + ((b.edge - a.edge) * s) / l + 0.2,
    count = Math.max(1, Math.round(l / 1.9));
  for (let i = 0; i < count; i++) {
    const s = (i * l) / count;
    slab(out, 'lip', F, [s - 0.05, s + 0.05], [DECK, top(s)], [0, 0.24], STEEL, 'btu');
  }
  for (const h of [3.4, 6.4, 9.4])
    if (h < Math.min(a.edge, b.edge)) panel(out, 'lip', F, 0, l, h, h + 0.14, 0.1, STEEL);
}
/** Striped roof with the raised part over the big hall. */
function top(out, ring, detail) {
  const y = detail ? TOP - 0.45 : TOP,
    M = { x0: -42.2, x1: 53.2, z0: -42.5, z1: 39.2, h: TOP + 2.2 },
    rim = ring.map((p) => {
      const [x, , z] = spot(p, -1.2, 0);
      return [x, z];
    });
  prism(
    out,
    'lip',
    [
      [M.x0, M.z0],
      [M.x1, M.z0],
      [M.x1, M.z1],
      [M.x0, M.z1],
    ],
    y,
    M.h,
    CURB,
    { topSlot: 'roof', topTint: CREAM },
  );
  /** Left and right end of the roof at a depth. */
  const span = (z) => {
    const cut = [];
    rim.forEach((p, i) => {
      const q = rim[(i + 1) % rim.length];
      if (p[1] > z !== q[1] > z) cut.push(p[0] + ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]));
    });
    return cut.length < 2 ? null : [Math.min(...cut), Math.max(...cut)];
  };
  const pitch = 8.2,
    wide = 1.7,
    strip = (x0, x1, z0, h) => {
      if (x1 - x0 < 1) return;
      quad(
        out,
        'roof',
        [x0, h, z0],
        [x1, h, z0],
        [x1, h, z0 + wide],
        [x0, h, z0 + wide],
        UP,
        STRIPE,
      );
    };
  for (let z = M.z0 + 0.4 - 4 * pitch; z < 84; z += pitch) {
    const [a, b] = [span(z), span(z + wide)];
    if (!a || !b) continue;
    const x0 = Math.max(a[0], b[0]),
      x1 = Math.min(a[1], b[1]),
      lift = detail ? 0.06 : 0.1;
    if (z > M.z0 - wide && z < M.z1) {
      strip(x0, M.x0 - 0.1, z, y + lift);
      strip(M.x1 + 0.1, x1, z, y + lift);
      if (z > M.z0 && z + wide < M.z1) strip(M.x0 + 0.2, M.x1 - 0.2, z, M.h + lift);
    } else strip(x0, x1, z, y + lift);
  }
  if (detail < 2) return;
  // Vents on the lower roof.
  for (const [x, z] of [
    [-51, -52],
    [-51, -30],
    [-51, -8],
    [-51, 14],
    [-51, 36],
    [-34, 47],
    [-12, 47],
    [10, 47],
    [32, 47],
    [-22, 62],
    [2, 62],
    [26, 62],
    [-20, -56],
    [24, -56],
  ]) {
    prism(
      out,
      'lip',
      [
        [x - 0.6, z - 0.6],
        [x + 0.6, z - 0.6],
        [x + 0.6, z + 0.6],
        [x - 0.6, z + 0.6],
      ],
      y,
      y + 0.9,
      STEEL,
    );
  }
}
/** Glazed porches in the middle of each wave. */
function doors(out, detail) {
  if (!detail) return;
  for (const [x, z, deg, w] of [
    [4, SOUTH - 2.8 + 5.5 - 0.05, 0, 9],
    [WEST + 2.8, -10, -90, 6],
    [EAST - 2.8, -10, 90, 6],
    [0, NORTH + 2.8, 180, 6],
  ]) {
    const F = frame(x, z, deg, 0);
    slab(out, 'glass', F, [-w, w], [DECK, 3.1], [0.05, 1.4], DOOR, 'bu');
    slab(out, 'lip', F, [-w - 0.3, w + 0.3], [3.1, 3.45], [0.02, 2.2], LIP, 'b');
    if (detail > 1)
      for (let s = -w; s <= w + 0.01; s += 1.5)
        slab(out, 'lip', F, [s - 0.05, s + 0.05], [DECK, 3.1], [1.4, 1.5], STEEL, 'btu');
  }
}
function all(out, detail) {
  const ring = shell(out, detail);
  top(out, ring, detail);
  doors(out, detail);
}

export function buildMaster(out) {
  all(out, 2);
}
export function buildDistrict(out) {
  all(out, 1);
}
export function buildSkyline(out) {
  all(out, 0);
}
