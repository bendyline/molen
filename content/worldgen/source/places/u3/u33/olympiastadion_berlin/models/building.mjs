/**
 * Olympiastadion, Berlin: Werner March's oval stadium of 1934–36, a ring of 136 shell-limestone pillars before
 * a two-storey arcade, broken in the west by the Marathon Gate with its two stone blocks and stair. The bowl is
 * sunk almost 15 m into the ground: a lower tier below street level, a gallery at street level and an upper
 * tier above it. The roof of 2000–04 (gmp) is a horseshoe of white membrane with a glass inner rim, standing on
 * thin posts on the old parapet and on twenty branching columns in the upper tier; it stays open over the gate.
 *
 * Frame (footprint.json): origin in the middle of the pitch, +X runs along the long axis away from the
 * Marathon Gate (east-north-east), +Z toward the south gate. Y = 0 is the paving round the ring, 67.7 m above
 * sea level; the track lies at -14.7 m, so the placement cuts the terrain inside the ring. Plan from Berlin's
 * LoD2 model and true orthophoto, levels from its 1 m terrain model, parts from photographs (listed in
 * reference-observations.json).
 *
 * Every ring is an offset `d` inward from the oval of the pillars' outer faces, walked from the gate's north
 * side (s = 0) round by the east to its south side (s = 1). One recipe draws four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  seat: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  membrane: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.7 },
  steel: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  ground: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const PILLAR = rgb('c6b99f'),
  PILLAR_B = rgb('bcae94'),
  BEAM = rgb('bfb298'),
  RECESS = rgb('a4967e'),
  RECESS_MID = rgb('968a75'),
  LEDGE = rgb('9b8e77'),
  PARAPET = rgb('c9bea6'),
  BRACKET = rgb('a89b84'),
  VOID = rgb('2f2b27'),
  PANE = rgb('4d5454'),
  RAIL = rgb('4a4844'),
  CONCRETE = rgb('b3b0a8'),
  CONCRETE_B = rgb('a19d95'),
  AISLE = rgb('a9a59b'),
  SEAT_LOW = rgb('5d6266'),
  SEAT_LOW_B = rgb('565b60'),
  SEAT_UP = rgb('4a4f54'),
  SEAT_UP_B = rgb('44494e'),
  WHITE = rgb('f0f0ec'),
  WHITE_B = rgb('e6e6e1'),
  EDGE = rgb('8f9496'),
  STRIP = rgb('c9ccca'),
  UNDER = rgb('a39b8b'),
  UNDER_EDGE = rgb('5c5d5d'),
  TRUSS = rgb('4f5554'),
  GLASS = rgb('9dbcbd'),
  GLASS_B = rgb('8fb0b2'),
  GRID = rgb('6f8b8c'),
  RIM = rgb('5f8f8c'),
  PANEL = rgb('2c3646'),
  STEEL = rgb('a9adad'),
  FLAME_BOWL = rgb('7d6a58'),
  TRACK = rgb('23409f'),
  APRON = rgb('c3c5c2'),
  GRASS = rgb('4d8a2f'),
  GRASS_B = rgb('5c9a37'),
  LINE = rgb('f4f5f0'),
  PAVING = rgb('bdb19d'),
  STEP = rgb('8f8a7a'),
  MOSS = rgb('6c6b52');

const pick = (detail, ...v) => v[detail];
const lerp = (a, b, t) => a + (b - a) * t;
const range = (n) => Array.from({ length: n }, (_, i) => i);

// ---------------------------------------------------------------- the oval and its rings
// The ring is a little fuller on its diagonals than an ellipse: a superellipse of exponent 2.14 follows the
// LoD2 outline to within about a metre.
const A = 151.9,
  C = 114.6,
  N = 2.14;
const power = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
const face = (f) => [A * power(Math.cos(f), 2 / N), C * power(Math.sin(f), 2 / N)];
const normal = (f) => {
  const [x, z] = face(f),
    gx = power(x / A, N - 1) / A,
    gz = power(z / C, N - 1) / C,
    n = Math.hypot(gx, gz);
  return [gx / n, gz / n];
};
/** The point `d` metres inside the pillars' outer faces, on the normal at ellipse angle `f`. */
const oval = (d, f) => {
  const [nx, nz] = normal(f),
    [x, z] = face(f);
  return [x - d * nx, z - d * nz];
};
// Arc length from the east end, so bays come out equally wide.
const ARC = [0];
const STEPS = 720;
for (let i = 1; i <= STEPS; i++) {
  const a = face(((i - 1) / STEPS) * Math.PI),
    b = face((i / STEPS) * Math.PI);
  ARC.push(ARC[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
}
const arcAt = (f) => {
  const k = Math.min(STEPS - 1e-9, (f / Math.PI) * STEPS),
    i = Math.floor(k);
  return lerp(ARC[i], ARC[i + 1], k - i);
};
const angleAt = (length) => {
  let lo = 0,
    hi = STEPS;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (ARC[mid] <= length) lo = mid;
    else hi = mid;
  }
  return ((lo + (length - ARC[lo]) / (ARC[hi] - ARC[lo])) / STEPS) * Math.PI;
};
/** The ellipse angle at which the ring `d` meets the line z = `half` beside the gate. */
const endAngle = (d, half) => {
  let lo = Math.PI / 2,
    hi = Math.PI;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (oval(d, mid)[1] > half) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};
const angle = (d, half, s) => {
  const u = 2 * s - 1;
  return Math.sign(u) * angleAt(Math.abs(u) * arcAt(endAngle(d, half)));
};
/** A square bar without ends. */
const stick = (out, slot, a, b, w, h, color) => {
  const t = b.map((v, i) => v - a[i]),
    l = Math.hypot(...t),
    flat = Math.hypot(t[0], t[2]);
  const across = flat > 0.1 * l ? [-t[2] / flat, 0, t[0] / flat] : [1, 0, 0];
  const up = [
    (t[1] * across[2] - t[2] * across[1]) / l,
    (t[2] * across[0] - t[0] * across[2]) / l,
    (t[0] * across[1] - t[1] * across[0]) / l,
  ];
  const at = (p, i) => {
    const u = i === 0 || i === 3 ? -w / 2 : w / 2,
      v = i < 2 ? -h / 2 : h / 2;
    return p.map((q, k) => q + across[k] * u + up[k] * v);
  };
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    quad4(out, slot, at(a, i), at(a, k), at(b, k), at(b, i), color);
  }
};
const GATE = () => 14.9;
const ROOF_CUT = (d) =>
  d < 9.5
    ? lerp(27, 21.5, Math.max(0, d) / 9.5)
    : d < 54.2
      ? lerp(21.5, 12.8, Math.pow((d - 9.5) / 44.7, 0.7))
      : lerp(12.8, 11.3, (d - 54.2) / 13.1);
/** One ring of points at height y, at the stations `at` (0..1). */
const ring = (d, y, at, cut = GATE) =>
  at.map((s) => {
    const [x, z] = oval(d, angle(d, cut(d), s));
    return [x, y, z];
  });
const stations = (n) => range(n + 1).map((i) => i / n);
/** Faces between two rings: outward when a lies below b, upward when a lies outside b. */
const band = (out, slot, a, b, color) => {
  for (let i = 0; i + 1 < a.length; i++) {
    const c = typeof color === 'function' ? color(i) : color;
    // A twisted face is two flat ones.
    tri(out, slot, a[i + 1], a[i], b[i], c);
    tri(out, slot, a[i + 1], b[i], b[i + 1], c);
  }
};
/** Runs a section [[d, y, slot, colour of the face that ends here]…] round the oval. */
const section = (out, points, at, cut) => {
  let last = ring(points[0][0], points[0][1], at, cut);
  for (const [d, y, slot, color] of points.slice(1)) {
    const next = ring(d, y, at, cut);
    if (slot) band(out, slot, last, next, color);
    last = next;
  }
};
/** The frame of bay `s`: u along the ring, d outward from the pillars' faces. */
const bay = (s, half = 18.9) => {
  const f = angle(0, half, s),
    [nx, nz] = normal(f);
  return facade(oval(0, f), [nz, -nx]);
};

// ---------------------------------------------------------------- the track's curve and the front of the seats
const CURVE = [
  [0, 46.6],
  [40, 46.5],
  [47, 45.2],
  [54, 42.6],
  [61, 38.6],
  [68, 33.2],
  [73.6, 28.2],
  [78.2, 23.8],
  [82, 19],
  [85.4, 13.2],
  [87.9, 7],
  [88.7, 3],
  [88.8, 0],
];
/** The track's outer edge moved outward by `grow`, all round, from the west end by the north. */
const curve = (grow, n) => {
  const quarter = CURVE.map((p, i) => {
    const a = CURVE[Math.max(0, i - 1)],
      b = CURVE[Math.min(CURVE.length - 1, i + 1)];
    let nx = a[1] - b[1],
      nz = b[0] - a[0];
    if (i === 0) nx = 0;
    if (i === CURVE.length - 1) nz = 0;
    const l = Math.hypot(nx, nz);
    return [p[0] + (nx / l) * grow, p[1] + (nz / l) * grow];
  });
  const loop = [
    ...quarter.slice(1).map(([x, z]) => [x, z]),
    ...quarter
      .slice(0, -1)
      .reverse()
      .map(([x, z]) => [x, -z]),
    ...quarter.slice(1).map(([x, z]) => [-x, -z]),
    ...quarter
      .slice(0, -1)
      .reverse()
      .map(([x, z]) => [-x, z]),
  ];
  return n === 0 ? loop.filter((_, i) => i % 2 === 1) : loop;
};
const FRONT = curve(3.4, 1).reduce((all, p) => {
  if (p[1] >= 0 && p[0] >= 0) all.push(p);
  return all;
}, []);
FRONT.sort((p, q) => p[0] - q[0]);
const frontAt = (x) => {
  const v = Math.abs(x);
  for (let i = 0; i + 1 < FRONT.length; i++)
    if (v <= FRONT[i + 1][0])
      return lerp(FRONT[i][1], FRONT[i + 1][1], (v - FRONT[i][0]) / (FRONT[i + 1][0] - FRONT[i][0] || 1));
  return -1;
};
/** How far inside the pillars the wall below the front row stands, on the normal at angle f. */
const frontDepth = (f) => {
  let lo = 40,
    hi = 80;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2,
      [x, z] = oval(mid, f);
    if (Math.abs(z) < frontAt(x)) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
};
/** A ring of the lower tier: t = 0 at the gallery, 1 at the front wall. */
const LOW = 36;
const lowRing = (t, y, at) =>
  at.map((s) => {
    const base = angle(LOW, 14.9, s),
      d = lerp(LOW, frontDepth(base), t),
      [x, z] = oval(d, angle(d, 14.9, s));
    return [x, y, z];
  });

// ---------------------------------------------------------------- levels
const TRACK_Y = -14.7;
/** Every wall goes down past the track, so the ring is closed below. */
const DEEP = -15.2;
const UP = { d0: 4.2, y0: 16.2, d1: 34.8, y1: 3.3 };
const LOWER = { y0: -0.3, y1: -13.3 };

/** A tier of seats as steps: rows of dark seats with light stairs between the blocks. */
function tier(out, detail, rowRing, y0, y1, colors) {
  const blocks = pick(detail, 28, 56, 40, 56),
    rows = pick(detail, 1, 1, 5, 12);
  const at = [];
  const w = 0.075;
  if (detail < 2) at.push(...stations(blocks));
  else
    for (let i = 0; i < blocks; i++) {
      at.push(i / blocks);
      if (i > 0) at.push((i + w) / blocks);
      if (i === blocks - 1) at.push(1);
    }
  const seat = (i, r) => {
    if (detail < 2) return colors[0];
    if (i > 0 && i % 2 === 1 && at[i + 1] - at[i] < (0.5 / blocks)) return AISLE;
    return colors[r % 2];
  };
  if (rows === 1) {
    band(out, 'seat', rowRing(0, y0, at), rowRing(1, y1, at), colors[0]);
    return;
  }
  const h = (y0 - y1) / rows;
  let outer = rowRing(0, y0, at);
  for (let r = 0; r < rows; r++) {
    // Each step: its tread, then the riser down to the next.
    const edge = rowRing((r + 1) / rows, y0 - r * h, at),
      foot = edge.map(([x, , z]) => [x, y0 - (r + 1) * h, z]);
    band(out, 'seat', outer, edge, (i) => seat(i, r));
    band(out, 'seat', edge, foot, (i) => seat(i, r));
    outer = foot;
  }
}

function stands(out, detail) {
  const at = stations(pick(detail, 28, 56, 68, 136));
  const tuck = detail === 3 ? 0.6 : 1.2;
  // The arcade's back wall, soffit, architrave, cornice band and parapet.
  const back = pick(detail, 0, 4.6, 4.6, 4.6);
  const wall = [[back, DEEP]];
  if (detail < 2) wall.push([back, 13.7, 'stone', detail ? RECESS : LEDGE]);
  else
    wall.push(
      [back, 4.4, 'stone', RECESS],
      [back, 11.4, 'stone', RECESS],
      [back, 13.7, 'stone', RECESS_MID],
    );
  // Coarser rings cut the corners of the oval, so there the beam stands a little further out.
  const proud = pick(detail, 0, -0.3, -0.25, 0);
  wall.push([proud, 13.7, detail ? 'stone' : null, LEDGE]);
  if (detail)
    wall.push([proud, 15.6, 'stone', BEAM], [-0.7, 15.6, 'stone', BRACKET], [-0.7, 17.3, 'stone', PARAPET]);
  else wall.push([0, 17.3, 'stone', PARAPET]);
  if (detail > 1) wall.push([0.6, 17.3, 'stone', PARAPET], [0.6, 16.2, 'stone', PARAPET]);
  // Near by, each section runs a little under the next, whose corners fall elsewhere on the curve.
  wall.push([UP.d0, 16.2, 'concrete', CONCRETE_B]);
  if (detail > 1) wall.push([UP.d0 + tuck, 16.18, 'concrete', CONCRETE_B]);
  section(out, wall, at);
  // Upper tier, its front, the gallery behind the lower tier.
  const up = (t, y, s) => ring(lerp(UP.d0, UP.d1, t), y, s);
  tier(out, detail, up, UP.y0, UP.y1, [SEAT_UP, SEAT_UP_B]);
  const inner = stations(pick(detail, 28, 56, 60, 92));
  section(
    out,
    detail > 1
      ? [
          [UP.d1 - tuck, UP.y1 - 0.05],
          [UP.d1, UP.y1 - 0.05, 'concrete', CONCRETE],
          [UP.d1, UP.y1 + 0.7, 'concrete', CONCRETE],
          [UP.d1 + 0.6, UP.y1 + 0.7, 'concrete', CONCRETE],
          [UP.d1 + 0.6, 2.45, 'concrete', CONCRETE],
          [30.5, 2.45, 'concrete', CONCRETE_B],
          [30.5, -0.3, 'glass', VOID],
          [LOW, -0.3, 'concrete', CONCRETE],
          [LOW + tuck, -0.32, 'concrete', CONCRETE],
        ]
      : detail === 1
        ? [
            [UP.d1, UP.y1],
            [UP.d1, 2.45, 'concrete', CONCRETE],
            [30.5, 2.45, 'glass', VOID],
            [30.5, -0.3, 'glass', VOID],
            [LOW, -0.3, 'concrete', CONCRETE],
          ]
        : [
            [UP.d1, UP.y1],
            [LOW, -0.3, 'glass', VOID],
          ],
    inner,
  );
  tier(out, detail, lowRing, LOWER.y0, LOWER.y1, [SEAT_LOW, SEAT_LOW_B]);
  // The wall in front of the first row.
  const low = lowRing(pick(detail, 1, 1, 0.96, 0.985), LOWER.y1 - (detail > 1 ? 0.05 : 0), inner),
    foot = lowRing(1, DEEP, inner);
  if (detail > 1) {
    const head = lowRing(1, LOWER.y1 + 0.75, inner),
      face = lowRing(1.012, LOWER.y1 + 0.75, inner),
      base = lowRing(1.012, DEEP, inner);
    band(out, 'concrete', low, head, CONCRETE);
    band(out, 'concrete', head, face, CONCRETE);
    band(out, 'concrete', face, base, CONCRETE);
  } else band(out, 'concrete', low, foot, CONCRETE);
  if (detail > 1) galleryPosts(out, detail);
}

function galleryPosts(out, detail) {
  const n = pick(detail, 0, 0, 60, 92);
  for (let i = 0; i < n; i++) {
    const f = angle(UP.d1 - 0.9, 14.9, (i + 0.5) / n),
      [nx, nz] = normal(f),
      F = facade(oval(UP.d1 - 0.9, f), [-nz, nx]);
    fbox(out, 'concrete', F, -0.35, 0.35, -0.35, 2.5, -0.4, 0.3, CONCRETE);
  }
  // Stair mouths in the upper tier.
  const mouths = 46;
  if (detail < 3) return;
  for (let i = 1; i < mouths; i += 2) {
    const d = 21.5,
      y = lerp(UP.y0, UP.y1, (d - UP.d0) / (UP.d1 - UP.d0)),
      f = angle(d, 14.9, i / mouths),
      [nx, nz] = normal(f),
      F = facade(oval(d, f), [-nz, nx]);
    fbox(out, 'concrete', F, -1.7, 1.7, y - 1.6, y + 1.5, -3.2, 1.2, CONCRETE_B);
    fbox(out, 'glass', F, -0.9, 0.9, y - 0.5, y + 1.2, 1.2, 1.27, VOID);
  }
}

// ---------------------------------------------------------------- the pillared front
const BAYS = 136;
function arcade(out, detail) {
  const F0 = range(BAYS).map((i) => bay((i + 0.5) / BAYS));
  const half = 2.96;
  const sheet = (F, slot, u0, u1, y0, y1, d, color) =>
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  F0.forEach((F, i) => {
    const color = i % 3 === 1 ? PILLAR_B : PILLAR;
    // The pillar: front and sides; its back stands in shadow but closes it.
    const y0 = pick(detail, 0, DEEP, 0.2, 0.2),
      p = (u, y, d) => F.P(u, y, d),
      w = 0.8,
      deep = -1.75;
    quad4(out, 'stone', p(-w, y0, 0), p(w, y0, 0), p(w, 13.75, 0), p(-w, 13.75, 0), color);
    quad4(out, 'stone', p(w, y0, 0), p(w, y0, deep), p(w, 13.75, deep), p(w, 13.75, 0), color);
    quad4(out, 'stone', p(-w, y0, deep), p(-w, y0, 0), p(-w, 13.75, 0), p(-w, 13.75, deep), color);
    quad4(out, 'stone', p(w, y0, deep), p(-w, y0, deep), p(-w, 13.75, deep), p(w, 13.75, deep), color);
    if (detail < 2) return;
    // Two storeys of openings behind it: this bay runs from pillar to pillar on its right.
    const M = i + 1 < BAYS ? bay((i + 1) / BAYS) : null;
    if (!M) return;
    const wall = -4.6;
    const wide = i % 4 === 1;
    if (detail === 2) {
      sheet(M, 'glass', -1.7, 1.7, 0.4, 3.4, wall + 0.14, VOID);
      sheet(M, 'glass', -1.7, 1.7, 4.8, 7.8, wall + 0.14, PANE);
    } else if (wide) {
      fbox(out, 'glass', M, -1.9, 1.9, 0.4, 3.7, wall, wall + 0.07, VOID);
      fbox(out, 'glass', M, -1.9, -0.25, 4.7, 7.9, wall, wall + 0.07, VOID);
      fbox(out, 'glass', M, 0.25, 1.9, 4.7, 7.9, wall, wall + 0.07, VOID);
    } else {
      for (const u of [-1.25, 1.25]) {
        fbox(out, 'glass', M, u - 0.6, u + 0.6, i % 4 === 3 ? 0.4 : 1.2, 3.5, wall, wall + 0.07, i % 4 === 3 ? VOID : PANE);
        fbox(out, 'glass', M, u - 0.55, u + 0.55, 4.7, 7.7, wall, wall + 0.07, PANE);
      }
      fbox(out, 'glass', M, -0.5, 0.5, 9.2, 9.7, wall, wall + 0.06, VOID);
    }
    // Balcony with its railing.
    const b = half + 0.1;
    if (detail === 2) {
      sheet(M, 'stone', -b, b, 4.15, 4.6, -1.85, LEDGE);
      quad4(out, 'stone', M.P(-b, 4.6, -1.85), M.P(b, 4.6, -1.85), M.P(b, 4.6, wall), M.P(-b, 4.6, wall), LEDGE);
      quad4(out, 'stone', M.P(-b, 4.15, wall), M.P(b, 4.15, wall), M.P(b, 4.15, -1.85), M.P(-b, 4.15, -1.85), LEDGE);
    } else fbox(out, 'stone', M, -b, b, 4.15, 4.6, wall - 0.1, -1.85, LEDGE, { bottom: true });
    if (detail === 3) {
      fbox(out, 'steel', M, -b + 0.7, b - 0.7, 5.6, 5.68, -2.05, -1.97, RAIL, { bottom: true });
      fbox(out, 'steel', M, -b + 0.7, b - 0.7, 4.72, 4.78, -2.05, -1.97, RAIL);
      for (let k = 0; k < 7; k++) {
        const u = -1.98 + k * 0.66;
        sheet(M, 'steel', u - 0.03, u + 0.03, 4.75, 5.62, -2, RAIL);
      }
      // Brackets below the cornice band.
      for (const u of [-2.22, -0.74, 0.74, 2.22])
        fbox(out, 'stone', M, u - 0.28, u + 0.28, 15.2, 15.62, -0.05, 0.58, BRACKET, { bottom: true });
    }
  });
  if (detail > 1) {
    // Stepped ledges where the upper tier comes through, and the step the pillars stand on.
    const at = stations(pick(detail, 0, 0, 68, BAYS)),
      cut = () => 18.4;
    const ledges = detail === 3 ? [[4.1, 11.2, 11.9], [3.5, 11.9, 12.6], [2.9, 12.6, 13.3]] : [[3.6, 11.8, 12.8]];
    for (const [d, y0, y1] of ledges)
      section(out, [[4.7, y0], [d, y0, 'stone', LEDGE], [d, y1, 'stone', RECESS], [4.7, y1, 'stone', LEDGE]], at, cut);
    section(out, [[-0.9, DEEP], [-0.9, 0.22, 'concrete', PAVING], [4.7, 0.22, 'concrete', PAVING]], at, cut);
  }
}

// ---------------------------------------------------------------- the roof
const ROOF = [
  // d, top, underside
  [-0.7, 21.6, 20.6],
  [9.5, 22.3, 19.2],
  [27, 23.1, 17.4],
  [54.2, 24.1, 22],
  [67.3, 24.8, 24.3],
];
const roofTop = (d) => {
  for (let i = 0; i + 1 < ROOF.length; i++)
    if (d <= ROOF[i + 1][0]) return lerp(ROOF[i][1], ROOF[i + 1][1], (d - ROOF[i][0]) / (ROOF[i + 1][0] - ROOF[i][0]));
  return 24.8;
};
function roof(out, detail) {
  const n = pick(detail, 28, 50, 76, 76),
    at = stations(n);
  const R = (d, y) => ring(d, y, at, ROOF_CUT);
  let rowsAt = [9.5, 54.2];
  // Edge and the metal strip that carries the solar panels.
  band(out, 'steel', R(-0.7, 20.6), R(-0.7, 21.6), EDGE);
  band(out, 'steel', R(-0.7, 21.6), R(9.5, 22.3), STRIP);
  // The membrane, in cushions between the radial trusses.
  if (detail < 2) band(out, 'membrane', R(9.5, 22.3), R(54.2, 24.1), detail ? (i) => (i % 2 ? WHITE : WHITE_B) : WHITE);
  else {
    const rows = 5,
      nu = pick(detail, 0, 0, 2, 4),
      nv = pick(detail, 0, 0, 1, 2),
      fine = stations(n * nu);
    const rise = 0.75;
    const grid = range(rows * nv + 1).map((j) => {
      const v = j / (rows * nv),
        d = lerp(9.5, 54.2, v),
        q = nv === 1 ? 0.6 : j % nv === 0 ? 0.45 : 1;
      return ring(d, 0, fine, ROOF_CUT).map(([x, , z], i) => [
        x,
        roofTop(d) + 0.06 + rise * q * Math.sin(((i % nu) / nu) * Math.PI),
        z,
      ]);
    });
    // The first and last row lie on the straight edges of the strip and the glass.
    const straight = (row, y) =>
      row.map((p, i) => {
        const k = Math.min(i - (i % nu), row.length - 1 - nu),
          a = row[k],
          b = row[k + nu],
          t = (i - k) / nu;
        return [lerp(a[0], b[0], t), y ?? p[1], lerp(a[2], b[2], t)];
      });
    grid[0] = straight(grid[0]);
    grid[grid.length - 1] = straight(grid.at(-1));
    rowsAt = range(rows * nv + 1).map((j) => lerp(9.5, 54.2, j / (rows * nv)));
    for (let j = 0; j + 1 < grid.length; j++)
      band(out, 'membrane', grid[j], grid[j + 1], (i) => ((Math.floor(i / nu) + Math.floor(j / nv)) % 2 ? WHITE : WHITE_B));
    band(out, 'membrane', straight(grid[0], roofTop(9.5) - 0.02), grid[0], WHITE_B);
    const last = grid.at(-1);
    band(out, 'membrane', last, straight(last, roofTop(54.2) - 0.02), WHITE_B);
  }
  // Glass rim, its inner edge and the underside back to the outer edge.
  band(out, 'glass', R(54.2, 24.1), R(67.3, 24.8), detail > 1 ? (i) => (i % 2 ? GLASS : GLASS_B) : GLASS);
  band(out, 'steel', R(67.3, 24.8), R(67.3, 24.3), RIM);
  if (detail > 1) {
    band(out, 'glass', R(67.3, 24.3), R(54.2, 23.4), GLASS_B);
    band(out, 'steel', R(54.2, 23.4), R(54.2, 22), RIM);
  } else if (detail) band(out, 'glass', R(67.3, 24.3), R(54.2, 22), GLASS_B);
  if (detail) {
    band(out, 'membrane', R(54.2, 22), R(27, 17.4), UNDER);
    band(out, 'membrane', R(27, 17.4), R(9.5, 19.2), UNDER);
    band(out, 'membrane', R(9.5, 19.2), R(-0.7, 20.6), UNDER_EDGE);
  } else {
    band(out, 'membrane', R(67.3, 24.3), R(27, 17.4), UNDER);
    band(out, 'membrane', R(27, 17.4), R(-0.7, 20.6), UNDER_EDGE);
  }
  // The two cut ends over the Marathon Gate, their lower edge along the underside's own edge.
  const lower = [
    [-0.7, 20.6],
    ...(detail ? [[9.5, 19.2]] : []),
    [27, 17.4],
    ...(detail ? [[54.2, 22]] : []),
    [67.3, 24.3],
  ];
  const cuts = [...new Set([-0.7, 9.5, 27, 54.2, 67.3, ...(detail ? rowsAt : [])])].sort((p, q) => p - q);
  for (const s of [0, 1]) {
    const P = (d, y) => ring(d, y, [s], ROOF_CUT)[0];
    const along = (knots, d) => {
      let i = 0;
      while (i + 2 < knots.length && d > knots[i + 1][0]) i++;
      const [d0, y0] = knots[i],
        [d1, y1] = knots[i + 1],
        p = P(d0, y0),
        q = P(d1, y1),
        t = (d - d0) / (d1 - d0);
      return p.map((v, k) => lerp(v, q[k], t));
    };
    const edge = [-0.7, ...rowsAt, 67.3].map((d) => [d, roofTop(d) + (rowsAt.length > 2 && d > 0 && d < 60 ? 0.06 : 0)]);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [c0, c1] = [cuts[i], cuts[i + 1]];
      const face = [along(lower, c0), along(lower, c1), along(edge, c1), along(edge, c0)];
      const rim = c0 >= 54;
      quad4(out, rim ? 'glass' : 'steel', ...(s === 1 ? face.reverse() : face), rim ? RIM : i === 0 ? EDGE : WHITE_B);
    }
  }
  if (detail < 2) return;
  roofParts(out, detail, at);
}

function roofParts(out, detail, at) {
  const n = at.length - 1;
  // Solar panels on the outer strip, a flag pole and posts by the pillars.
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5) / n,
      f = angle(4.6, ROOF_CUT(4.6), s),
      [nx, nz] = normal(f),
      F = facade(oval(4.6, f), [nz, -nx]);
    const y = roofTop(4.6);
    if (detail === 3) {
      fbox(out, 'glass', F, -4, -0.3, y - 0.2, y + 0.42, -2.6, 2.2, PANEL);
      fbox(out, 'glass', F, 0.3, 4, y - 0.2, y + 0.42, i % 3 ? -2.6 : -0.6, 2.2, PANEL);
    } else quad4(out, 'glass', F.P(-4, y + 0.3, 2.2), F.P(4, y + 0.3, 2.2), F.P(4, y + 0.45, -2.4), F.P(-4, y + 0.45, -2.4), PANEL);
  }
  for (let i = 0; i < BAYS; i++) {
    const f = angle(0, 18.9, (i + 0.5) / BAYS),
      p = oval(0.1, f);
    if (Math.abs(p[1]) < 28.5 && p[0] < 0) continue;
    const thick = detail === 3 ? 0.3 : 0.34;
    if (detail === 3 || i % 2 === 0) stick(out, 'steel', [p[0], 17.2, p[1]], [p[0], 20.75, p[1]], thick, thick, STEEL);
    if (i % 2 === 0) {
      // A flag pole, drawn to a point.
      const [x, z] = oval(-0.45, f),
        t = detail === 3 ? 0.13 : 0.2;
      const foot = [[x + t, 21.4, z], [x, 21.4, z - t], [x - t, 21.4, z], [x, 21.4, z + t]];
      foot.forEach((q, k) => tri(out, 'steel', q, foot[(k + 1) % 4], [x, 31, z], STEEL));
    }
  }
  // Twenty branching columns in the upper tier.
  const D = 27;
  for (let i = 0; i < 20; i++) {
    const s = (i + 0.5) / 20,
      f = angle(D, 14.9, lerp(0.02, 0.98, s)),
      [x, z] = oval(D, f),
      [nx, nz] = normal(f),
      y0 = lerp(UP.y0, UP.y1, (D - UP.d0) / (UP.d1 - UP.d0)) - 0.6;
    if (detail === 3) lathe(out, 'steel', [x, z], [[y0, 0.2, 0.2], [14.2, 0.2, 0.2]], 8, STEEL);
    else stick(out, 'steel', [x, y0, z], [x, 14.2, z], 0.4, 0.4, STEEL);
    for (const [u, v] of detail === 3 ? [[-5, -3], [5, -3], [-5, 4], [5, 4]] : [[-5, 0], [5, 0]]) {
      const q = [x - nz * u + nx * v, 0, z + nx * u + nz * v];
      stick(out, 'steel', [x, 14, z], [q[0], v < 0 ? 18.2 : 17.9, q[2]], 0.2, 0.2, STEEL);
    }
  }
  if (detail < 3) return;
  // Steel grid on the glass, trusses below the membrane.
  const line = (points, w, h, slot, color) => {
    for (let i = 0; i + 1 < points.length; i++) stick(out, slot, points[i], points[i + 1], w, h, color);
  };
  for (const d of [54.4, 58.5, 62.9]) line(ring(d, roofTop(d) + 0.08, at, ROOF_CUT), 0.22, 0.22, 'steel', GRID);
  for (let i = 0; i <= n; i++) {
    const P = (d, y) => ring(d, y, [i / n], ROOF_CUT)[0];
    stick(out, 'steel', P(54.2, roofTop(54.2) + 0.08), P(67.3, 24.88), 0.2, 0.2, GRID);
    stick(out, 'steel', P(52, 21.5), P(27, 17.3), 0.28, 0.34, TRUSS);
    stick(out, 'steel', P(27, 17.3), P(9.5, 19.1), 0.28, 0.34, TRUSS);
  }
  for (const [d, y] of [[45, 20.4], [36, 18.87], [18, 18.25]]) line(ring(d, y, at.filter((_, i) => i % 2 === 0), ROOF_CUT), 0.2, 0.24, 'steel', TRUSS);
}

// ---------------------------------------------------------------- the Marathon Gate
function gate(out, detail) {
  // Two stone blocks beside the opening.
  for (const m of [-1, 1]) {
    const z0 = m > 0 ? 13 : -17.9,
      z1 = m > 0 ? 19 : -11.9;
    abox(out, 'stone', [-151.7, DEEP, z0], [-142.2, 18.8, z1], PILLAR, { bottom: false });
    if (detail > 1) {
      abox(out, 'stone', [-151.95, 18.2, z0 - 0.25], [-141.95, 18.95, z1 + 0.25], PARAPET);
      abox(out, 'glass', [-149.5, 18.9, z0 + 1.6], [-145, 19.25, z1 - 1.6], PANEL);
    }
    if (detail === 3) {
      // The clock on the side toward the pitch.
      const F = facade([-142.2, (z0 + z1) / 2], [0, -1]);
      const r = 1.55;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2,
          b = ((i + 1) / 16) * Math.PI * 2,
          q = (t, e) => F.P(Math.cos(t) * (r + e), 16.2 + Math.sin(t) * (r + e), 0.1);
        quad4(out, 'steel', q(a, 0), q(a, 0.14), q(b, 0.14), q(b, 0), RAIL);
      }
      fbox(out, 'steel', F, -0.08, 0.08, 16.2, 17.4, 0, 0.12, RAIL);
      fbox(out, 'steel', F, -0.9, 0, 16.1, 16.26, 0, 0.12, RAIL);
    }
    // The cheek wall from the block down to the track, a little above the seats.
    const seatTop = (d) => (d < UP.d1 ? lerp(UP.y0, UP.y1, (d - UP.d0) / (UP.d1 - UP.d0)) : 0);
    const line = (d) => {
      const x = oval(d, endAngle(d, 14.9))[0];
      return x;
    };
// High enough to hide the ends of the steps, which are taller in the coarser levels.
    const rise = pick(detail, 1, 1, 2.7, 1.25);
    const knots = [[9.6, seatTop(9.6) + rise], [UP.d1 + 0.5, UP.y1 + rise], [UP.d1 + 1.6, rise - 0.3], [61, LOWER.y1 + rise]].map(([d, y], i) => [i ? line(d) : -142.4, y]);
    for (let i = 0; i + 1 < knots.length; i++) {
      const [x0, a] = knots[i],
        [x1, b] = knots[i + 1];
      const inner = (x) => lerp(14.2, 12.9, (x + 142) / 50) * m,
        outer = 15.3 * m;
      const deep = DEEP;
      const v = (x, y, z) => [x, y, z];
      const faces = [
        [v(x0, deep, inner(x0)), v(x1, deep, inner(x1)), v(x1, b, inner(x1)), v(x0, a, inner(x0))],
        [v(x0, a, inner(x0)), v(x1, b, inner(x1)), v(x1, b, outer), v(x0, a, outer)],
        [v(x1, deep, outer), v(x0, deep, outer), v(x0, a, outer), v(x1, b, outer)],
      ];
      for (const face of faces) quad4(out, 'stone', ...(m > 0 ? face.reverse() : face), PILLAR_B);
    }
    const [xe, ye] = knots.at(-1),
      zi = 12.9 * m,
      zo = 15.3 * m;
    const end = [[xe, DEEP, zo], [xe, DEEP, zi], [xe, ye, zi], [xe, ye, zo]];
    quad4(out, 'stone', ...(m > 0 ? end : end.reverse()), PILLAR_B);
  }
  // The terrace between the blocks and the ground it stands on.
  const T = 0.42;
  const half = 14.25;
  const slab = [[-151.6, -half], [-151.6, half], [-131, half], [-131, -half]];
  fan(out, 'concrete', slab.map(([x, z]) => [x, T, z]), PAVING);
  quad4(out, 'concrete', [-151.6, DEEP, -half], [-151.6, DEEP, half], [-151.6, T, half], [-151.6, T, -half], PAVING);
  // Side stairs, the slope between them and the tunnel to the track.
  const X0 = -131,
    X1 = -94.2,
    H = TRACK_Y + 0.1;
  const drop = (x) => lerp(T, H, (x - X0) / (X1 - X0));
  const S = pick(detail, 1, 3, 16, 32);
  const DOOR = -110.6,
    IN = 5.9;
  const flight = (za, zb, xa, xb, steps, color) => {
    const dx = (xb - xa) / steps;
    for (let i = 0; i < steps; i++) {
      const a = xa + i * dx,
        b = a + dx,
        y = steps === 1 ? null : drop(a);
      if (steps < 4) {
        quad4(out, 'concrete', [a, drop(a), za], [a, drop(a), zb], [b, drop(b), zb], [b, drop(b), za], color);
        continue;
      }
      quad4(out, 'concrete', [a, y, za], [a, y, zb], [b, y, zb], [b, y, za], color);
      quad4(out, 'concrete', [b, y, za], [b, y, zb], [b, drop(b), zb], [b, drop(b), za], CONCRETE_B);
    }
  };
  flight(-half, -IN, X0, X1, S, STEP);
  flight(IN, half, X0, X1, S, STEP);
  flight(-IN, IN, X0, DOOR, pick(detail, 1, 1, 6, 12), detail > 1 ? MOSS : STEP);
  // Tunnel mouth, its cheek walls and floor.
  const yd = drop(DOOR);
  quad4(out, 'stone', [DOOR, -9.4, IN], [DOOR, -9.4, -IN], [DOOR, yd, -IN], [DOOR, yd, IN], PILLAR);
  quad4(out, 'glass', [DOOR, H, IN], [DOOR, H, -IN], [DOOR, -9.4, -IN], [DOOR, -9.4, IN], VOID);
  quad4(out, 'concrete', [DOOR, H, -IN], [DOOR, H, IN], [X1 + 2, H, IN], [X1 + 2, H, -IN], CONCRETE);
  for (const m of [-1, 1]) {
    const a = IN * m,
      b = (IN + 0.7) * m,
      up = detail > 1 ? 0.9 : 0.3;
    const face = [[X1, H, a], [DOOR, H, a], [DOOR, yd + up, a], [X1, H + up, a]];
    const back = [[DOOR, H, b], [X1, H, b], [X1, H + up, b], [DOOR, yd + up, b]];
    const top = [[X1, H + up, a], [DOOR, yd + up, a], [DOOR, yd + up, b], [X1, H + up, b]];
    const front = [[X1, H, a], [X1, H + up, a], [X1, H + up, b], [X1, H, b]];
    const behind = [[DOOR, H, b], [DOOR, yd + up, b], [DOOR, yd + up, a], [DOOR, H, a]];
    for (const q of [face, back, top, front, behind]) quad4(out, 'stone', ...(m > 0 ? q : q.reverse()), PILLAR_B);
  }
  if (detail < 2) return;
  // The bowl of the Olympic flame on its plinth, and rails on the stairs.
  abox(out, 'stone', [-129.4, -1.5, -3.5], [-126, 1, 4], PILLAR_B, { bottom: false });
  lathe(out, 'steel', [-127.7, 0.3], [[2.75, 0.55, 0.55], [3.05, 0.85, 0.85], [3.5, 0.95, 0.95]], pick(detail, 0, 0, 8, 14), FLAME_BOWL, { capTop: true, capBottom: true });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4,
      x = -127.7 + Math.cos(a) * 0.85,
      z = 0.3 + Math.sin(a) * 0.85;
    stick(out, 'steel', [x, 1, z], [x, 3.1, z], 0.16, 0.16, STEEL);
  }
  if (detail === 3)
    for (const z of [-10.6, 10.6]) {
      stick(out, 'steel', [X0 + 1, drop(X0) + 0.95, z], [X1, drop(X1) + 0.95, z], 0.07, 0.07, STEEL);
      for (let k = 0; k < 10; k++) {
        const x = lerp(X0 + 1, X1, k / 9);
        stick(out, 'steel', [x, drop(x) - 0.4, z], [x, drop(x) + 0.95, z], 0.06, 0.06, STEEL);
      }
    }
}

// ---------------------------------------------------------------- honour stand on the south side
function honour(out, detail) {
  const F = facade([0, C - LOW], [-1, 0]);
  const depth = 28.4;
  const seatAt = (d) => lerp(LOWER.y0, LOWER.y1, d / depth);
  const rows = 4;
  for (let k = 0; k < rows; k++) {
    const d0 = 1.2 + k * 6.1,
      d1 = d0 + 6.1,
      y = seatAt(d0) - 0.2,
      w = 17 - k * 0.8;
    fbox(out, 'concrete', F, -w, w, seatAt(d1) - 1.2, y, d0 - 1, d1, CONCRETE);
    if (detail < 2) continue;
    // A dark row of boxes below each balustrade, posts between them.
    fbox(out, 'glass', F, -w + 0.6, w - 0.6, seatAt(d1) + 0.2, y - 0.75, d1, d1 + 0.08, VOID);
    if (detail === 3) {
      for (let u = -w + 0.6; u <= w - 0.5; u += (2 * w - 1.2) / 8) fbox(out, 'concrete', F, u - 0.2, u + 0.2, seatAt(d1) - 0.4, y - 0.6, d1, d1 + 0.3, CONCRETE);
      for (const e of [1.6, 3.2, 4.8]) fbox(out, 'seat', F, -w + 1, w - 1, y - 0.05, y + 0.45, d0 + e - 0.35, d0 + e + 0.35, SEAT_UP);
    }
  }
}

// ---------------------------------------------------------------- track and pitch
function field(out, detail) {
  const flat = (points, y, color) => fan(out, 'ground', points.map(([x, z]) => [x, y, z]), color);
  const box = (x0, z0, x1, z1, y, color) => flat([[x0, z0], [x0, z1], [x1, z1], [x1, z0]], y, color);
  const step = detail === 3 ? 0.05 : 0.12;
  const y0 = TRACK_Y;
  const loop = curve(pick(detail, 3.4, 3.7, 3.7, 3.7), detail);
  // The apron reaches the front wall of the seats and runs a little under it.
  flat(loop, y0, APRON);
  // The paving goes on between the cheek walls to the foot of the gate's stairs.
  box(-95, -14.9, -84, 14.9, y0 - 0.06, APRON);
  const outer = curve(0, detail),
    inner = curve(-9.6, detail),
    y1 = y0 + step;
  outer.forEach((p, i) => {
    const k = (i + 1) % outer.length;
    quad4(out, 'ground', [outer[i][0], y1, outer[i][1]], [outer[k][0], y1, outer[k][1]], [inner[k][0], y1, inner[k][1]], [inner[i][0], y1, inner[i][1]], TRACK);
  });
  if (detail > 1) {
    const lanes = detail === 3 ? [0.05, 1.27, 2.49, 3.71, 4.93, 6.15, 7.37, 8.59, 9.55] : [0.1, 9.5],
      w = detail === 3 ? 0.1 : 0.16;
    for (const g of lanes) {
      const a = curve(-g + w / 2, 1),
        b = curve(-g - w / 2, 1);
      a.forEach((_, i) => {
        const k = (i + 1) % a.length,
          y = y1 + step;
        quad4(out, 'ground', [a[i][0], y, a[i][1]], [a[k][0], y, a[k][1]], [b[k][0], y, b[k][1]], [b[i][0], y, b[i][1]], LINE);
      });
    }
    // Run-ups in the two half-moons and on the axis.
    for (const [a, b, h] of [[-66, -65, 27], [-59.6, -58.6, 27], [57.2, 58.2, 27], [63.7, 64.7, 27], [-76.2, -73, 15]]) box(a, -h, b, h, y0 + step, TRACK);
    box(-91.8, -2, -58, 2, y0 + step * 1.6, TRACK);
    box(56.6, -2, 80, 2, y0 + step * 1.6, TRACK);
  }
  const g0 = -55.3,
    g1 = 54.3,
    gz = 36.4,
    yg = y0 + step * 2;
  const stripes = pick(detail, 1, 6, 12, 12);
  for (let i = 0; i < stripes; i++) box(g0, lerp(-gz, gz, i / stripes), g1, lerp(-gz, gz, (i + 1) / stripes), yg, i % 2 ? GRASS_B : GRASS);
  if (!detail) return;
  const yl = yg + step,
    w = pick(detail, 0, 0.35, 0.22, 0.14);
  const cx = -0.5;
  const bar = (x0, z0, x1, z1) => box(x0 - (x0 === x1 ? w / 2 : 0), z0 - (z0 === z1 ? w / 2 : 0), x1 + (x0 === x1 ? w / 2 : 0), z1 + (z0 === z1 ? w / 2 : 0), yl, LINE);
  const frameBox = (x0, z0, x1, z1) => {
    bar(x0, z0, x1, z0);
    bar(x0, z1, x1, z1);
    bar(x0, z0, x0, z1);
    bar(x1, z0, x1, z1);
  };
  frameBox(cx - 52.5, -34, cx + 52.5, 34);
  bar(cx, -34, cx, 34);
  const arc = (x, z, r, a0, a1, n) => {
    for (let i = 0; i < n; i++) {
      const a = lerp(a0, a1, i / n),
        b = lerp(a0, a1, (i + 1) / n),
        q = (t, e) => [x + Math.cos(t) * (r + e), z + Math.sin(t) * (r + e)];
      flat([q(a, w / 2), q(a, -w / 2), q(b, -w / 2), q(b, w / 2)], yl, LINE);
    }
  };
  arc(cx, 0, 9.15, 0, Math.PI * 2, pick(detail, 0, 12, 24, 40));
  if (detail < 2) return;
  for (const m of [-1, 1]) {
    const e = cx + 52.5 * m;
    const inside = (x) => (m > 0 ? [e - x, e] : [e, e + x]);
    for (const [deep, wide] of [[16.5, 20.16], [5.5, 9.16]]) {
      const [a, b] = inside(deep);
      frameBox(a, -wide, b, wide);
    }
    const mid = m > 0 ? Math.PI : 0;
    arc(e - 11 * m, 0, 9.15, mid - 0.925, mid + 0.925, pick(detail, 0, 0, 6, 12));
    if (detail === 3) {
      // Goals.
      for (const z of [-3.72, 3.72]) stick(out, 'steel', [e, y0, z], [e, y0 + 2.6, z], 0.12, 0.12, LINE);
      stick(out, 'steel', [e, y0 + 2.6, -3.78], [e, y0 + 2.6, 3.78], 0.12, 0.12, LINE);
    }
  }
}

function build(out, detail) {
  stands(out, detail);
  if (detail) arcade(out, detail);
  roof(out, detail);
  gate(out, detail);
  if (detail) honour(out, detail);
  field(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles, grade: -14.9, bowl: true, ground: ['ground'] }), { over: ['stone', 'concrete', 'seat', 'membrane', 'ground', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
