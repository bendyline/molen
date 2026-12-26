/**
 * Xinjiang International Exhibition Center, Urumqi. +Z faces the plaza (south), +X is east, meters, origin on the
 * middle axis of the building, height 0 at the paving of the plaza in front of the stairs.
 * A silver ellipsoid with a long glass front rests on two slab legs with a glass hall between them, over a high
 * platform with stairs and planted beds. On both sides lie three halls under arched roofs.
 * Plan of the halls and the notch in the middle: OpenStreetMap way 340073552. Everything else was read from five
 * open photographs whose viewpoints were solved together against one ellipsoid and that outline.
 */
export const surfaces = {
  metal: { slot: 'wall', graph: 'metal_painted', roughness: 0.36, metallic: 0.35 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.45, metallic: 0.3 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Grey green glazing',
    roughness: 0.16,
  },
  lawn: { slot: 'door', localRef: 'palette:#ffffff', name: 'Planted beds', roughness: 0.95 },
};
/** A color seen on the building, as sRGB bytes, divided by the mean of the texture it is multiplied with. */
const paint = (rgb, mean = [1, 1, 1]) => rgb.map((v, i) => Math.min(1, (v / 255) ** 2.2 / mean[i]));
const PAINTED = [0.91, 0.91, 0.91],
  GRANITE = [0.7, 0.7, 0.7];
const SILVER = paint([190, 191, 189], PAINTED),
  UNDER = paint([164, 162, 156], PAINTED),
  JOINT = paint([140, 141, 140], PAINTED),
  VENT = paint([66, 66, 64], PAINTED),
  LEG = paint([112, 116, 119], PAINTED),
  FIN = paint([170, 173, 176], PAINTED),
  /** Fins and shaded gaps of the legs together, for the far levels. */
  LEGS = paint([144, 147, 150], PAINTED),
  ROOF = paint([180, 180, 176], PAINTED),
  SEAM = paint([134, 134, 131], PAINTED),
  WHITE = paint([212, 210, 205], PAINTED),
  TRUSS = paint([72, 74, 74], PAINTED),
  PLATE = paint([152, 154, 152], PAINTED),
  POST = paint([188, 192, 192], PAINTED),
  STONE = paint([186, 179, 163], GRANITE),
  STEP = paint([164, 156, 140], GRANITE),
  KERB = paint([212, 210, 204], GRANITE),
  UPPER = paint([80, 94, 92]),
  LOWER = paint([98, 106, 92]),
  LINE = paint([52, 60, 58], PAINTED),
  HALL = paint([64, 80, 82]),
  /** Glass with its posts, for the far levels. */
  HALLS = paint([76, 91, 93]),
  DARK = paint([46, 56, 60]),
  WALLS = paint([54, 64, 68]),
  GRASS = paint([88, 104, 66]),
  /** Lawn, kerbs and shade together, for the far level. */
  TERRACE = paint([140, 146, 122]);
const FOOT = -1.5;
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
const mix = (a, b, t) => a + (b - a) * t;
/** Curve through [position, value] pairs, straight between them. */
function along(points, v) {
  const i = Math.max(
      1,
      points.findIndex((p) => p[0] >= v),
    ),
    [a, b] = [points[i - 1], points[i]];
  return mix(a[1], b[1], (v - a[0]) / (b[0] - a[0]));
}

/** The ellipsoid: half length, half depth, middle in depth, heights of the widest line, the top and the underside. */
const E = { a: 81.3, b: 52, z: 8, mid: 35.6, top: 47.3, low: 25.3 };
/** Share of the full plan size at a height, and the height at a share. */
const share = (y) =>
  y >= E.mid
    ? (1 - ((y - E.mid) / (E.top - E.mid)) ** 2.23) ** (1 / 2.23)
    : (1 - ((E.mid - y) / (E.mid - E.low)) ** 1.95) ** (1 / 1.95);
const under = (r) => E.mid - (E.mid - E.low) * (1 - r ** 1.95) ** (1 / 1.95);
/** Point on the ellipsoid; `turn` in degrees from the plaza side toward +X. */
const skin = ([r, y], turn, lift = 0) => {
  const [s, c] = [Math.sin(turn * DEG), Math.cos(turn * DEG)],
    p = [E.a * r * s, y, E.z + E.b * r * c];
  if (!lift) return p;
  const n = outward(p);
  return p.map((v, i) => v + n[i] * lift);
};
/** Direction away from the ellipsoid. */
function outward([x, y, z]) {
  const h = y >= E.mid ? E.top - E.mid : E.mid - E.low;
  return unit([x / E.a ** 2, (y - E.mid) / h ** 2 + 1e-9, (z - E.z) / E.b ** 2]);
}
/** Half length of the front glass at a height: the ends are cut like a flat hexagon. */
const BAND = [30.6, 40.5],
  RIBBON = [34.4, 36.7],
  ends = [
    [30.6, 47.4],
    [35.4, 50.3],
    [40.5, 45.7],
  ];
function saucer(out, detail) {
  const at0 = (r) => [r, under(r)],
    of = (y) => [share(y), y],
    rows =
      detail > 1
        ? [
            [0, E.low],
            at0(0.3),
            at0(0.5),
            at0(0.68),
            at0(0.79),
            ...[30.6, 32.5, 34.4, 35.6, 36.7, 38.6, 40.5, 42.3, 44, 45.6, 46.7].map(of),
            [0, E.top],
          ]
        : detail
          ? [
              [0, E.low],
              at0(0.42),
              at0(0.68),
              at0(0.79),
              ...[30.6, 34.4, 36.7, 40.5, 42.6, 44.8, 46.5].map(of),
              [0, E.top],
            ]
          : [[0, E.low], at0(0.68), ...[30.6, 34.4, 36.7, 40.5, 44.2].map(of), [0, E.top]];
  const [front, gap, side] = [
    [4, 1, 4],
    [12, 1, 6],
    [40, 2, 12],
  ][detail];
  /** Turns of the columns in one row: glass, a plain piece, the ribbon around the end, and the same behind. */
  const turns = ([r, y]) => {
    const h = Math.max(BAND[0], Math.min(BAND[1], y)),
      g = Math.asin(along(ends, h) / (E.a * share(h))) / DEG,
      w = Math.max(g + 3, Math.asin(55.2 / E.a) / DEG),
      half = [
        ...Array.from({ length: front }, (_, i) => g * ((2 * i) / front - 1)),
        ...Array.from({ length: gap }, (_, i) => mix(g, w, i / gap)),
        ...Array.from({ length: side }, (_, i) => mix(w, 180 - w, i / side)),
        ...Array.from({ length: gap }, (_, i) => mix(180 - w, 180 - g, i / gap)),
      ];
    return [...half, ...half.map((v) => v + 180)];
  };
  const T = rows.map(turns),
    count = T[0].length / 2,
    kind = (i) => {
      const k = i % count;
      return k < front ? 'glass' : k >= front + gap && k < front + gap + side ? 'ribbon' : '';
    };
  for (let j = 0; j + 1 < rows.length; j++) {
    const [p, q] = [rows[j], rows[j + 1]],
      m = (p[1] + q[1]) / 2,
      band = m > BAND[0] && m < BAND[1],
      strip = m > RIBBON[0] && m < RIBBON[1];
    for (let i = 0; i < 2 * count; i++) {
      const n = (i + 1) % (2 * count),
        wrap = (t) => (n ? t : t + 360),
        k = kind(i),
        glazed = (k === 'glass' && band) || (k === 'ribbon' && strip),
        vent = k === 'ribbon' && p[0] === 0.68 && j < 5 && detail,
        c = [
          skin(p, T[j][i]),
          skin(p, wrap(T[j][n])),
          skin(q, wrap(T[j + 1][n])),
          skin(q, T[j + 1][i]),
        ],
        o = outward(c[0].map((v, x) => (v + c[1][x] + c[2][x] + c[3][x]) / 4));
      quad(
        out,
        glazed ? 'glass' : 'metal',
        ...c,
        o,
        glazed ? (m > 35 ? UPPER : LOWER) : vent ? VENT : m < BAND[0] ? UNDER : SILVER,
      );
    }
  }
  if (detail < 2) return;
  /** A thin line on the skin between two points of the grid. */
  const line = (a, b, u, v, slot, tint) =>
    quad(
      out,
      slot,
      a,
      b,
      b.map((x, i) => x + v[i]),
      a.map((x, i) => x + u[i]),
      outward(a),
      tint,
    );
  const step = (a, b, w) => unit(sub(b, a)).map((v) => v * w);
  for (let j = 1; j + 1 < rows.length; j++)
    for (let i = 0; i < 2 * count; i++) {
      const n = (i + 1) % (2 * count),
        wrap = (t) => (n ? t : t + 360),
        k = kind(i),
        y = rows[j][1],
        glazed = k === 'glass' && y >= BAND[0] && y <= BAND[1],
        a = skin(rows[j], T[j][i], 0.05),
        b = skin(rows[j], wrap(T[j][n]), 0.05),
        up = skin(rows[j + 1], T[j + 1][i], 0.05);
      // Lines around the skin: joints of the panels, frames of the glass.
      if (glazed || (y > 41 && y < 45) || (y > 27 && y < 28))
        line(
          a,
          b,
          step(a, up, glazed ? 0.13 : 0.1),
          step(b, skin(rows[j + 1], wrap(T[j + 1][n]), 0.05), glazed ? 0.13 : 0.1),
          'steel',
          glazed ? LINE : JOINT,
        );
      // Lines from the underside up to the top.
      const inside = k === 'glass' && y >= BAND[0] && rows[j + 1][1] <= BAND[1],
        ribbon = k === 'ribbon' && y >= RIBBON[0] && rows[j + 1][1] <= RIBBON[1],
        vent = k === 'ribbon' && j === 3;
      if (
        rows[j + 1][0] > 0.3 &&
        (inside || ribbon || vent || (i % 2 === 0 && y < BAND[0]) || i % 4 === 0)
      ) {
        const w = vent ? 0.9 : inside ? 0.14 : 0.1;
        line(
          a,
          up,
          step(a, b, w),
          step(up, skin(rows[j + 1], wrap(T[j + 1][n]), 0.05), w),
          'steel',
          inside || ribbon ? LINE : vent ? UNDER : JOINT,
        );
      }
      // Pale columns behind the upper half of the glass.
      if (inside && y > 35 && i % 5 === 2)
        line(
          skin(rows[j], T[j][i] + 0.35, 0.03),
          skin(rows[j + 1], T[j + 1][i] + 0.35, 0.03),
          step(a, b, 0.45),
          step(a, b, 0.45),
          'metal',
          PLATE,
        );
    }
}

const DECK = 8.1,
  HALF = 51.7,
  LEGX = [32.8, 44.8],
  LEGZ = [-11.7, 31.7],
  GLASS_Z = 20,
  LINK = 20.4,
  BACK = -70.5;
/** Two slab legs with round corners and level fins. */
function legs(out, detail) {
  for (const m of [-1, 1]) {
    const ring = (d) => {
      const R = 2.4,
        n = detail > 1 ? 3 : detail ? 2 : 0,
        [x0, x1, z0, z1] = [LEGX[0] - d, LEGX[1] + d, LEGZ[0] - d, LEGZ[1] + d];
      return [
        [x1, z1, 0],
        [x1, z0, 90],
        [x0, z0, 180],
        [x0, z1, 270],
      ].flatMap(([x, z, t]) => {
        const cx = x - Math.sign(x - 38.8) * R,
          cz = z - Math.sign(z - 10) * R;
        if (!n) return [[m * x, z]];
        return Array.from({ length: n + 1 }, (_, i) => {
          const a = (t + 90 * (i / n)) * DEG;
          return [m * (cx + R * Math.sin(a)), cz + R * Math.cos(a)];
        });
      });
    };
    prism(out, 'metal', ring(0), DECK - 0.5, 29.4, detail > 1 ? LEG : LEGS, { top: false });
    if (detail < 2) continue;
    const [a, b] = [ring(0), ring(0.24)];
    for (let i = 0; i < 17; i++) {
      const y = DECK + 0.9 + i * 1.1;
      for (let j = 0; j < a.length; j++) {
        const k = (j + 1) % a.length,
          o = [b[j][0] + b[k][0] - 2 * m * 38.8, 0, b[j][1] + b[k][1] - 20],
          n =
            Math.abs(b[j][0] - b[k][0]) > Math.abs(b[j][1] - b[k][1]) ? [0, 0, o[2]] : [o[0], 0, 0],
          v = (p, h) => [p[0], h, p[1]];
        quad(out, 'metal', v(b[j], y), v(b[k], y), v(b[k], y + 0.42), v(b[j], y + 0.42), n, FIN);
        quad(out, 'metal', v(a[j], y), v(a[k], y), v(b[k], y), v(b[j], y), DOWN, FIN);
        if (y < 13)
          quad(
            out,
            'metal',
            v(a[j], y + 0.42),
            v(a[k], y + 0.42),
            v(b[k], y + 0.42),
            v(b[j], y + 0.42),
            UP,
            FIN,
          );
      }
    }
  }
}
/** Glass hall between the legs, the lower block behind it that joins the side halls, and the glass strips beside the legs. */
function middle(out, detail) {
  const F = frame(0, GLASS_Z, 0),
    w = LEGX[0] + 0.2,
    tint = detail > 1 ? HALL : HALLS;
  panel(out, 'glass', F, -w, w, DECK, 27.2, 0, tint);
  const B = frame(0, -9, 180);
  panel(out, 'glass', B, -w, w, LINK - 0.5, 28, 0, tint);
  if (detail) {
    slab(out, 'steel', F, [-w, w], [16.1, 16.75], [0, 0.35], LINE, 'blr');
    slab(out, 'metal', F, [-8.7, 8.7], [11, 12], [0, 3.6], WHITE, 'b');
    for (const k of [-1, 1])
      slab(out, 'metal', F, [k * 8.4 - 0.3, k * 8.4 + 0.3], [DECK, 11], [0, 3.6], WHITE, 'btu');
    panel(out, 'glass', F, -8.1, 8.1, DECK, 11, 0.12, DARK);
  }
  if (detail > 1) {
    for (let i = 1; i < 32; i++)
      slab(
        out,
        'steel',
        F,
        [-w + (i * 2 * w) / 32 - 0.1, -w + (i * 2 * w) / 32 + 0.1],
        [DECK, 27.2],
        [0, 0.4],
        POST,
        'btu',
      );
    for (const y of [12.6, 20.6, 23.8]) panel(out, 'steel', F, -w, w, y, y + 0.12, 0.06, LINE);
    for (let i = 1; i < 16; i++)
      panel(
        out,
        'steel',
        B,
        -w + (i * 2 * w) / 16 - 0.1,
        -w + (i * 2 * w) / 16 + 0.1,
        LINK,
        28,
        0.08,
        POST,
      );
  }
  // Lower block.
  flat(
    out,
    'roof',
    [
      [-HALF, GLASS_Z - 0.3],
      [HALF, GLASS_Z - 0.3],
      [HALF, BACK],
      [-HALF, BACK],
    ],
    LINK,
    ROOF,
  );
  for (const m of [-1, 1]) {
    const [s0, s1] = m > 0 ? [LEGX[1] - 0.6, HALF] : [-HALF, 0.6 - LEGX[1]];
    panel(out, 'glass', F, s0, s1, DECK, LINK - 1.6, 2, tint);
    slab(out, 'metal', F, [s0, s1], [LINK - 1.7, LINK + 0.3], [-0.4, 2.8], PLATE, 'lr');
    // Its rear part stands higher than the arch beside it.
    for (const [z0, z1] of [
      [-36, -54],
      [-54, BACK],
    ])
      quad(
        out,
        'metal',
        [m * HALF, 12, z0],
        [m * HALF, 8, z1],
        [m * HALF, LINK, z1],
        [m * HALF, LINK, z0],
        [m, 0, 0],
        PLATE,
      );
    if (detail > 1)
      for (const s of [46.6, 48.2])
        panel(out, 'steel', F, m * s - 0.09, m * s + 0.09, DECK, LINK - 1.7, 2.08, POST);
  }
  const R = frame(0, BACK, 180);
  panel(out, 'glass', R, -HALF, HALF, 1, LINK - 1.7, 0, detail > 1 ? DARK : WALLS);
  panel(out, 'stone', R, -HALF, HALF, FOOT, 1, 0, STONE);
  slab(out, 'metal', R, [-HALF, HALF], [LINK - 1.7, LINK + 0.3], [-0.6, 0.6], PLATE, '');
  if (detail > 1)
    for (let i = 1; i < 36; i++)
      panel(
        out,
        'steel',
        R,
        -HALF + i * 2.75 - 0.09,
        -HALF + i * 2.75 + 0.09,
        1,
        LINK - 1.7,
        0.08,
        POST,
      );
}

const EDGE = 62,
  FOOTZ = 100,
  STAIR = 21.8,
  BED = 29.3,
  RAMP = 38;
/** Platform in front of the glass hall, three flights of stairs, planted beds and a sloping parapet on both sides. */
function platform(out, detail) {
  flat(
    out,
    'stone',
    [
      [-HALF, GLASS_Z - 0.3],
      [HALF, GLASS_Z - 0.3],
      [HALF, EDGE],
      [-HALF, EDGE],
    ],
    DECK,
    STONE,
  );
  const F = frame(0, EDGE, 0),
    drop = DECK / 3,
    run = 7.2,
    pitch = (FOOTZ - EDGE - run) / 2;
  const quadX = (x0, x1, [z0, y0], [z1, y1], slot, tint, look) =>
    quad(out, slot, [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], look, tint);
  // From afar the stairs and the beds are one slope.
  if (!detail)
    for (const [a, b, slot, tint] of [
      [-STAIR, STAIR, 'stone', STEP],
      [-BED, -STAIR, 'lawn', TERRACE],
      [STAIR, BED, 'lawn', TERRACE],
    ])
      quadX(a, b, [EDGE, DECK], [FOOTZ, 0.1], slot, tint, [0, 1, 0.2]);
  for (let f = 0; detail && f < 3; f++) {
    const z = EDGE + f * pitch,
      y = DECK - f * drop,
      n = detail > 1 ? 16 : 1;
    if (n === 1) quadX(-STAIR, STAIR, [z, y], [z + run, y - drop], 'stone', STEP, [0, 1, 1]);
    else
      for (let i = 0; i < n; i++) {
        const [a, b] = [z + (run * i) / n, z + (run * (i + 1)) / n],
          [h0, h1] = [y - (drop * i) / n, y - (drop * (i + 1)) / n];
        quadX(-STAIR, STAIR, [a, h0], [a, h1], 'stone', STEP, [0, 0, 1]);
        quadX(-STAIR, STAIR, [a, h1], [b, h1], 'stone', STONE, UP);
      }
    if (f < 2) quadX(-STAIR, STAIR, [z + run, y - drop], [z + pitch, y - drop], 'stone', STONE, UP);
    for (const m of [-1, 1]) {
      const z0 = EDGE + ((FOOTZ - EDGE) * f) / 3,
        z1 = z0 + (FOOTZ - EDGE) / 3,
        x = (v) => m * v;
      // Planted terrace between two stepped kerbs.
      quadX(
        x(STAIR + 0.6),
        x(BED - 0.6),
        [z0, y + 0.2],
        [z1 - 0.5, y - drop + 0.55],
        'lawn',
        GRASS,
        [0, 1, 0.2],
      );
      for (const [a, b] of [
        [STAIR, STAIR + 0.6],
        [BED - 0.6, BED],
      ]) {
        const ring = [
          [x(a), z0],
          [x(b), z0],
          [x(b), z1],
          [x(a), z1],
        ];
        prism(out, 'stone', ring, f < 2 ? 0 : FOOT, y + 0.6, KERB);
      }
      slab(
        out,
        'stone',
        frame(x((STAIR + BED) / 2), z1, 0),
        [(STAIR - BED) / 2 + 0.6, (BED - STAIR) / 2 - 0.6],
        [f < 2 ? y - drop - 0.2 : FOOT, y - drop + 0.7],
        [-0.5, 0],
        KERB,
        'lru',
      );
    }
  }
  quadX(
    detail ? -STAIR : -BED,
    detail ? STAIR : BED,
    [FOOTZ, detail ? 0 : 0.1],
    [FOOTZ, FOOT],
    'stone',
    STONE,
    [0, 0, 1],
  );
  for (const m of [-1, 1]) {
    const x = (v) => m * v,
      top = 0.95,
      edge = (v, z, y) => [x(v), y, z];
    // Slope beside the bed with its stone parapet.
    quadX(x(BED), x(RAMP - 0.5), [EDGE, DECK], [FOOTZ, 0.1], 'stone', STONE, [0, 1, 0.2]);
    quad(
      out,
      'stone',
      edge(RAMP, EDGE, FOOT),
      edge(RAMP, FOOTZ, FOOT),
      edge(RAMP, FOOTZ, top),
      edge(RAMP, EDGE, DECK + top),
      [m, 0, 0],
      KERB,
    );
    quad(
      out,
      'stone',
      edge(RAMP - 0.5, EDGE, DECK),
      edge(RAMP - 0.5, FOOTZ, 0.1),
      edge(RAMP - 0.5, FOOTZ, top),
      edge(RAMP - 0.5, EDGE, DECK + top),
      [-m, 0, 0],
      KERB,
    );
    quad(
      out,
      'stone',
      edge(RAMP - 0.5, EDGE, DECK + top),
      edge(RAMP, EDGE, DECK + top),
      edge(RAMP, FOOTZ, top),
      edge(RAMP - 0.5, FOOTZ, top),
      [0, 1, 0.2],
      KERB,
    );
    quad(
      out,
      'stone',
      edge(RAMP - 0.5, FOOTZ, 0),
      edge(RAMP, FOOTZ, 0),
      edge(RAMP, FOOTZ, top),
      edge(RAMP - 0.5, FOOTZ, top),
      [0, 0, 1],
      KERB,
    );
    quad(
      out,
      'stone',
      edge(BED, FOOTZ, 0.1),
      edge(RAMP, FOOTZ, 0.1),
      edge(RAMP, FOOTZ, FOOT),
      edge(BED, FOOTZ, FOOT),
      [0, 0, 1],
      STONE,
    );
    // Front of the platform beside the slope, with the low doors under it.
    const [s0, s1] = m > 0 ? [RAMP, HALF] : [-HALF, -RAMP];
    panel(out, 'stone', F, s0, s1, 3.6, DECK, 0, STONE);
    panel(out, 'glass', F, s0, s1, 0, 3.6, detail ? -0.6 : 0, DARK);
    panel(out, 'stone', F, s0, s1, FOOT, 0, 0, STONE);
    if (detail) {
      quad(
        out,
        'stone',
        at(F, s0, 3.6, 0),
        at(F, s1, 3.6, 0),
        at(F, s1, 3.6, -0.6),
        at(F, s0, 3.6, -0.6),
        DOWN,
        STEP,
      );
      quad(
        out,
        'stone',
        at(F, s0, 0, 0),
        at(F, s1, 0, 0),
        at(F, s1, 0, -0.6),
        at(F, s0, 0, -0.6),
        UP,
        STEP,
      );
      slab(out, 'stone', F, [s0, s1], [DECK, DECK + 0.95], [-0.4, 0], KERB, 'u');
      for (const [s, o] of [
        [s0, 1],
        [s1, -1],
      ])
        quad(
          out,
          'stone',
          at(F, s, 0, 0),
          at(F, s, 0, -0.6),
          at(F, s, 3.6, -0.6),
          at(F, s, 3.6, 0),
          [o, 0, 0],
          STEP,
        );
    }
  }
}

/** Height of the arched roofs over the distance from their middle line. */
const ARC = [
    [0, 24.2],
    [12, 23.6],
    [24, 22.3],
    [36, 20.6],
    [48, 18.6],
    [58, 16.4],
    [66, 14.2],
    [72, 12.4],
    [77, 10.8],
  ],
  EAVE = 77,
  WALL = 70,
  START = 50.3,
  UNIT = 64.9;
const arc = (z) => along(ARC, Math.abs(z));
/** One arched roof over a hall: x0 to x1 from the middle outward, `m` the side, `k` its number. */
function hall(out, m, k, detail) {
  const x0 = START + k * UNIT,
    x1 = x0 + UNIT,
    X = (v) => m * v,
    cut = detail ? ARC.map((p) => p[0]) : [0, 24, 48, 66, 77],
    zs =
      detail > 1
        ? [
            ...cut
              .slice(1)
              .reverse()
              .map((v) => -v),
            ...cut,
          ]
        : detail
          ? [-77, -66, -48, -24, 0, 24, 48, 66, 77]
          : [-77, -58, -28, 0, 28, 58, 77];
  /** A strip of the arch between two distances and two lifts. */
  const sheet = (slot, a, b, ha, hb, look, tint, from = zs) => {
    for (let i = 0; i + 1 < from.length; i++) {
      const [p, q] = [from[i], from[i + 1]];
      quad(
        out,
        slot,
        [X(a), arc(p) + ha, p],
        [X(b), arc(p) + hb, p],
        [X(b), arc(q) + hb, q],
        [X(a), arc(q) + ha, q],
        look,
        tint,
      );
    }
  };
  const rib = k
    ? [
        [0, 1.2],
        [3.3, 4.5],
      ]
    : [[0, 2.4]];
  if (detail) {
    for (const [a, b] of rib) {
      const deep = k ? -1.3 : -2.3;
      sheet('metal', x0 + a, x0 + b, 0, 0, UP, WHITE);
      sheet('metal', x0 + a, x0 + a, 0, deep, [-m, 0, 0], WHITE);
      sheet('metal', x0 + b, x0 + b, 0, deep, [m, 0, 0], WHITE);
      if (!k) sheet('metal', x0, x0 + b, deep, deep, DOWN, PLATE);
      for (const s of [-1, 1])
        quad(
          out,
          'metal',
          [X(x0 + a), arc(77), s * 77],
          [X(x0 + b), arc(77), s * 77],
          [X(x0 + b), arc(77) + deep, s * 77],
          [X(x0 + a), arc(77) + deep, s * 77],
          [0, 0, s],
          WHITE,
        );
    }
    sheet('roof', x0 + 0.6, x1, -0.8, -0.8, UP, ROOF);
  } else sheet('roof', x0, x1, -0.4, -0.4, UP, ROOF);
  // Raised leaf: flush with the arch at the inner end, 2.4 m above it and narrow at the outer end.
  const [u0, u1] = [x0 + 14, x1 - 2.5],
    half = (u) => mix(37, 8, u),
    lift = (u) => mix(-0.75, 2.4, u),
    us = detail > 1 ? 6 : detail ? 3 : 1,
    vs = detail > 1 ? 8 : detail ? 4 : 2,
    leaf = (i, j) => {
      const u = i / us,
        z = half(u) * ((2 * j) / vs - 1);
      return [X(mix(u0, u1, u)), arc(z) + lift(u), z];
    },
    down = (p, d) => [p[0], Math.max(p[1] - d, arc(p[2]) - 0.85), p[2]];
  for (let i = 0; i < us; i++) {
    for (let j = 0; j < vs; j++)
      quad(out, 'roof', leaf(i, j), leaf(i + 1, j), leaf(i + 1, j + 1), leaf(i, j + 1), UP, ROOF);
    for (const [j, s] of [
      [0, -1],
      [vs, 1],
    ]) {
      const [a, b] = [leaf(i, j), leaf(i + 1, j)],
        e = detail ? 0.6 : 0;
      if (e) quad(out, 'metal', a, b, down(b, e), down(a, e), [0, 0, s], WHITE);
      quad(
        out,
        'glass',
        down(a, e),
        down(b, e),
        down(b, 9),
        down(a, 9),
        [0, 0, s],
        detail ? DARK : WALLS,
      );
    }
  }
  for (let j = 0; j < vs; j++) {
    const [a, b] = [leaf(us, j), leaf(us, j + 1)];
    if (detail) quad(out, 'metal', a, b, down(b, 0.6), down(a, 0.6), [m, 0, 0], WHITE);
    quad(
      out,
      'glass',
      down(a, detail ? 0.6 : 0),
      down(b, detail ? 0.6 : 0),
      down(b, 9),
      down(a, 9),
      [m, 0, 0],
      detail ? DARK : WALLS,
    );
  }
  for (const s of [-1, 1]) {
    const F = frame(0, s * WALL, s > 0 ? 0 : 180),
      // Along the wall as seen from outside.
      S = (a, b) => (m * s > 0 ? [a, b] : [-b, -a]),
      [w0, w1] = S(x0 + (k ? 0 : 1.4), x1),
      y = arc(EAVE) - (detail ? 0.8 : 0.4);
    // Eave, soffit, wall.
    panel(out, 'metal', F, ...S(x0 + (k ? 0 : 0.6), x1), y - 1, y, EAVE - WALL, WHITE);
    quad(
      out,
      'metal',
      at(F, w0, y - 1, 0),
      at(F, w1, y - 1, 0),
      at(F, w1, y - 1, EAVE - WALL),
      at(F, w0, y - 1, EAVE - WALL),
      DOWN,
      PLATE,
    );
    panel(out, 'glass', F, w0, w1, 0.4, y - 1, 0, detail > 1 ? DARK : WALLS);
    panel(out, 'stone', F, w0, w1, FOOT, 0.4, detail ? 0.12 : 0, STONE);
    if (!detail) continue;
    // Gutter tube along the eave.
    const pts = (detail > 1 ? [0, 40, 80, 120, 160, 200] : [0, 100, 200]).map((t) => [
      EAVE - WALL + 0.45 * Math.sin(t * DEG),
      y - 0.5 + 0.55 * Math.cos(t * DEG),
    ]);
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]],
        [t0, t1] = S(x0 + 4.6, x1 - 0.2);
      quad(
        out,
        'metal',
        at(F, t0, a[1], a[0]),
        at(F, t1, a[1], a[0]),
        at(F, t1, b[1], b[0]),
        at(F, t0, b[1], b[0]),
        at(F, 0, a[1] + b[1] - 2 * y + 1, a[0] + b[0] - 2 * (EAVE - WALL)).map(
          (v, i2) => v - F.o[i2],
        ),
        WHITE,
      );
    }
    // Closed bay with doors in the middle of the hall.
    slab(out, 'stone', F, S(x0 + 30, x0 + 37), [0, 6.6], [0, 0.6], STONE, 'bu');
    if (detail > 1)
      for (let i = 1; i < 24; i++)
        slab(
          out,
          'steel',
          F,
          S(x0 + (i * UNIT) / 24 - 0.09, x0 + (i * UNIT) / 24 + 0.09),
          [0.4, y - 1],
          [0, s > 0 ? 0.3 : 0.1],
          PLATE,
          s > 0 ? 'btu' : 'btulr',
        );
    if (detail > 1) panel(out, 'steel', F, w0, w1, 4.6, 4.78, 0.1, PLATE);
    if (s < 0) continue;
    // Canopy of long blades over the doors on the plaza side.
    const [c0, c1] = S(x0 + 8, x0 + 58);
    if (detail > 1) {
      for (let i = 0; i < 6; i++)
        slab(out, 'metal', F, [c0, c1], [7, 7.35], [1.2 + i * 1.35, 2.1 + i * 1.35], WHITE, 'blr');
      for (let i = 0; i <= 5; i++)
        slab(
          out,
          'metal',
          F,
          [mix(c0, c1, i / 5) - 0.15, mix(c0, c1, i / 5) + 0.15],
          [6.6, 7.5],
          [0, 9],
          PLATE,
          'b',
        );
    } else slab(out, 'metal', F, [c0, c1], [6.9, 7.4], [0, 9], WHITE, 'b');
  }
  if (detail > 1)
    for (const z of [15, 29, 44, 60])
      for (const s of [-1, 1]) {
        const a = [x0 + 4.6, x1],
          v = (x, d) => [X(x), arc(z + d) - 0.74, s * (z + d)];
        // The leaf covers part of the joint.
        const u = (37 - z) / 29,
          from = u > 0 ? x0 + 14 : null;
        const spans = from ? [[a[0], from]] : [a];
        for (const [p, q] of spans)
          quad(out, 'steel', v(p, 0), v(q, 0), v(q, 0.18), v(p, 0.18), UP, SEAM);
      }
  // Glass end walls: toward the middle under a dark truss, and the outer end of the last hall.
  for (const [x, look, use] of [
    [x0 + 1.4, -m, !k],
    [x1 - 0.2, m, k === 2],
  ]) {
    if (!use) continue;
    const inner = [-WALL, ...zs.filter((z) => Math.abs(z) < WALL), WALL],
      off = detail ? 2.2 : 0.4,
      up = (z, d) => [X(x), arc(z) - d, z],
      foot = (z, y) => [X(x), y, z];
    for (let i = 0; i + 1 < inner.length; i++) {
      const [p, q] = [inner[i], inner[i + 1]];
      if (detail)
        quad(
          out,
          'steel',
          up(p, off + 1.9),
          up(q, off + 1.9),
          up(q, 0.8),
          up(p, 0.8),
          [look, 0, 0],
          TRUSS,
        );
      quad(
        out,
        'glass',
        foot(p, FOOT),
        foot(q, FOOT),
        up(q, detail ? off + 1.9 : off),
        up(p, detail ? off + 1.9 : off),
        [look, 0, 0],
        detail > 1 ? DARK : WALLS,
      );
    }
    // The overhang of the eaves at the end.
    for (const s of [-1, 1])
      quad(
        out,
        'metal',
        [X(x), arc(WALL) - 0.8, s * WALL],
        [X(x), arc(EAVE) - 0.8, s * EAVE],
        [X(x), arc(EAVE) - 1.8, s * EAVE],
        [X(x), arc(EAVE) - 1.8, s * WALL],
        [look, 0, 0],
        PLATE,
      );
    if (detail < 2) continue;
    const G = frame(X(x), 0, look * 90),
      along2 = (z) => (look > 0 ? -z : z);
    for (let z = -66; z <= 66; z += 4)
      slab(
        out,
        'steel',
        G,
        [along2(z) - 0.09, along2(z) + 0.09],
        [FOOT, arc(z) - off - 1.9],
        [0, 0.2],
        PLATE,
        'btu',
      );
    if (!k)
      for (let z = 22; z < 68; z += 3.2) {
        // Diagonals of the truss.
        const p = (v, d) => [X(x) + look * 0.07, arc(v) - d, v];
        quad(
          out,
          'steel',
          p(z, off + 1.8),
          p(z + 0.25, off + 1.8),
          p(z + 1.85, off),
          p(z + 1.6, off),
          [look, 0, 0],
          PLATE,
        );
        quad(
          out,
          'steel',
          p(z + 1.6, off),
          p(z + 1.85, off),
          p(z + 3.45, off + 1.8),
          p(z + 3.2, off + 1.8),
          [look, 0, 0],
          PLATE,
        );
      }
  }
  // Floodlights in a row on the arch beside the stairs.
  if (detail > 1 && !k)
    for (let i = 0; i < 12; i++) {
      const z = 18 + i * 4.4,
        a = X(x0 + 1.2),
        h = arc(z);
      prism(
        out,
        'steel',
        [
          [a - 0.25, z - 0.25],
          [a + 0.25, z - 0.25],
          [a + 0.25, z + 0.25],
          [a - 0.25, z + 0.25],
        ],
        h - 0.2,
        h + 0.6,
        TRUSS,
      );
    }
}
function all(out, detail) {
  saucer(out, detail);
  legs(out, detail);
  middle(out, detail);
  platform(out, detail);
  for (const m of [-1, 1]) for (let k = 0; k < 3; k++) hall(out, m, k, detail);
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
