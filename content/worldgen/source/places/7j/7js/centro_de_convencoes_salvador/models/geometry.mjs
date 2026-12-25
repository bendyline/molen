/**
 * Centro de Convenções Salvador. The plan is the mapped outline: two long halls that meet at an
 * angle, the foyer between them. +Z is the middle of the front toward the avenue, -Z the sea.
 */
import {
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.84, metallic: 0 },
  panel: { graph: 'metal_painted', slot: 'trim', roughness: 0.73, metallic: 0.18 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.74, metallic: 0.16 },
  apron: { graph: 'concrete_boardformed', slot: 'foundation', roughness: 0.92, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.12 },
};
const wall = rgb('dcdcd4');
const shade = rgb('b9bab4');
const base = rgb('a9a79e');
const roof = rgb('c9ccca');
// The farthest level has no shared texture, which darkens the metal nearby.
const roofFar = roof.map((v) => v * 0.72);
const frame = rgb('33383b');
const doorFrame = rgb('cfd1cf');
const paving = rgb('8d8a85');
const glass = rgb('5b7480');
const glassDark = rgb('43575f');
const plant = rgb('9aa09f');
const folds = ['59625c', '56636a', '5f5d57', '505a62', '666a5f', '4a5861'].map(rgb);

const FLOOR = 0.8;
const ROOF = 14.9;
const PARAPET = 15.6;
// Middle of the six-sided foyer, behind the front doors.
const HEX_Z = 24;

// Corners of the mapped outline, from the tip of the west hall round the front and back.
const FRONT_L = [
  [-153.6, -30.4],
  [-26.4, 44.2],
];
const FRONT_R = [
  [27.3, 45.1],
  [155.6, -27.1],
];
const MIDDLE = [
  [-22.6, 38],
  [22.6, 38],
];
const BACK_R = [
  [128.2, -74.2],
  [113.6, -65.7],
  [107.5, -75.4],
  [100.6, -71.2],
  [98.8, -74.4],
  [29.3, -34.7],
];
const BACK_L = [
  [-28.2, -34.5],
  [-97.4, -75.2],
  [-100.4, -70.2],
  [-106.8, -74.6],
  [-111.1, -67.6],
  [-126.6, -77],
];
const OUTLINE = [...FRONT_L, ...MIDDLE, ...FRONT_R, ...BACK_R, ...BACK_L];

/** The front line moved back by `depth`, so that the folded panels end on the outline. */
function setBack([a, b], depth) {
  const F = wallFace(a, b);
  return [a, b].map(([x, z]) => [x - F.normal[0] * depth, z - F.normal[1] * depth]);
}
/** Every edge of a ring moved inward, corners mitred. */
function inset(ring, depth) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const u = wallFace(r[(i + r.length - 1) % r.length], p).normal;
    const v = wallFace(p, r[(i + 1) % r.length]).normal;
    const k = depth / Math.max(0.4, 1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] - (u[0] + v[0]) * k, p[1] - (u[1] + v[1]) * k];
  });
}
const LINE_L = setBack(FRONT_L, 1.5);
const LINE_R = setBack(FRONT_R, 1.5);
const BODY = [...LINE_L, ...MIDDLE, ...LINE_R, ...BACK_R, ...BACK_L];

const at = ([x, z], y) => [x, y, z];

function walls(out, slot, ring, y0, y1, color) {
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    quad4(out, slot, at(a, y0), at(b, y0), at(b, y1), at(a, y1), color);
  });
}

/** Flat cap of a concave ring, cut into triangles ear by ear. */
function cap(out, slot, ring, y, color) {
  const r = outwardRing(ring);
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  while (r.length > 2) {
    let best = -1;
    let score = Infinity;
    for (let i = 0; i < r.length; i++) {
      const a = r[(i + r.length - 1) % r.length];
      const b = r[i];
      const c = r[(i + 1) % r.length];
      if (turn(a, b, c) >= -1e-9) continue;
      const blocked = r.some(
        (p) =>
          p !== a &&
          p !== b &&
          p !== c &&
          turn(a, b, p) <= 0 &&
          turn(b, c, p) <= 0 &&
          turn(c, a, p) <= 0,
      );
      const span = Math.hypot(c[0] - a[0], c[1] - a[1]);
      if (!blocked && span < score) {
        best = i;
        score = span;
      }
    }
    if (best < 0) throw new Error('cap: no ear left');
    const n = r.length;
    const [a, b, c] = [r[(best + n - 1) % n], r[best], r[(best + 1) % n]];
    tri(out, slot, at(a, y), at(b, y), at(c, y), color);
    r.splice(best, 1);
  }
}

/** A glazed band on a wall: one pane field, posts and rails in front of it. */
function glazing(out, F, u0, u1, y0, y1, posts, rails, color = glass, bars = frame) {
  quad4(
    out,
    'glass',
    F.P(u0, y0, 0.05),
    F.P(u1, y0, 0.05),
    F.P(u1, y1, 0.05),
    F.P(u0, y1, 0.05),
    color,
  );
  for (let i = 0; i <= posts; i++) {
    const u = u0 + ((u1 - u0) * i) / posts;
    fbox(out, 'panel', F, u - 0.08, u + 0.08, y0, y1, 0, 0.24, bars);
  }
  for (const y of rails) fbox(out, 'panel', F, u0, u1, y - 0.07, y + 0.07, 0, 0.17, bars);
}

/** Folded metal panels above the ground floor of a hall. */
function foldedFront(out, line, tier, phase) {
  const F = wallFace(...line);
  const count = [5, 14, 21][tier];
  const y0 = 4.9;
  const y1 = 14.5;
  for (let i = 0; i < count; i++) {
    const a = (F.length * i) / count;
    const b = (F.length * (i + 1)) / count;
    const m = a + (b - a) * (i % 2 ? 0.38 : 0.6);
    const [low, high] = i % 2 ? [0.55, 1.42] : [1.42, 0.55];
    const A = F.P(a, y0, 0.12);
    const B = F.P(b, y0, 0.12);
    const C = F.P(b, y1, 0.12);
    const D = F.P(a, y1, 0.12);
    const K = F.P(m, y0, low);
    const T = F.P(m, y1, high);
    const plain = folds[(i + phase) % folds.length];
    const dim = plain.map((v) => v * 0.82);
    tri(out, 'panel', A, K, D, dim);
    tri(out, 'panel', K, T, D, dim);
    tri(out, 'panel', K, B, T, plain);
    tri(out, 'panel', B, C, T, plain);
    tri(out, 'panel', A, B, K, frame);
  }
  fbox(out, 'shell', F, 0, F.length, y1, PARAPET, 0.02, 1.5, wall, { bottom: true });
  const bays = [3, 9, 18][tier];
  glazing(
    out,
    F,
    2,
    F.length - 2,
    FLOOR,
    4.3,
    bays * (tier === 2 ? 2 : 1),
    tier ? [3.1] : [],
    glassDark,
  );
  for (let i = 0; i <= bays && tier; i++) {
    const u = 2 + ((F.length - 4) * i) / bays;
    fbox(out, 'shell', F, u - 0.25, u + 0.25, FLOOR, y0 + 0.1, 0.62, 1.12, shade);
  }
}

/** Sea side of a hall: wide doors, windows of the meeting rooms, a thin canopy. */
function seaSide(out, a, b, tier) {
  const F = wallFace(a, b);
  const doors = [2, 6, 6][tier];
  const step = (F.length - 6) / doors;
  for (let i = 0; i < doors; i++) {
    const u = 3 + step * i;
    glazing(
      out,
      F,
      u + 1.2,
      u + step - 1.2,
      FLOOR,
      4.6,
      [1, 3, 5][tier],
      tier === 2 ? [3.2] : [],
      glassDark,
    );
    glazing(out, F, u + 0.6, u + step - 0.6, 7.2, 9.4, [1, 3, 6][tier], []);
  }
  fbox(out, 'shell', F, 2, F.length - 2, 5.2, 5.6, 0, 3.2, wall, { bottom: true });
  if (tier) {
    for (let i = 0; i <= doors; i++) {
      const u = 3 + step * i;
      fbox(out, 'panel', F, u - 0.12, u + 0.12, FLOOR - 0.02, 5.2, 2.6, 2.84, frame);
    }
  }
}

/** End wall of a hall with two gates and upright joints. */
function endWall(out, a, b, tier) {
  const F = wallFace(a, b);
  for (const k of [0.3, 0.7]) {
    const u = F.length * k;
    fbox(out, 'panel', F, u - 3, u + 3, FLOOR, 5.8, 0, 0.09, plant);
  }
  if (!tier) return;
  const joints = tier === 2 ? 11 : 5;
  for (let i = 1; i < joints; i++) {
    const u = (F.length * i) / joints;
    fbox(out, 'shell', F, u - 0.09, u + 0.09, 6.3, ROOF - 0.2, 0, 0.12, shade);
  }
}

/** Foyer front with the canopy over the drop-off. */
function foyerFront(out, tier) {
  const F = wallFace(...MIDDLE);
  const L = F.length;
  // A row of glass doors in pale metal frames, and the glass wall above them.
  const sill = tier ? 3.5 : FLOOR;
  if (tier) glazing(out, F, 0.5, L - 0.5, FLOOR, sill, [0, 20, 40][tier], [3.43], glass, doorFrame);
  glazing(out, F, 0.5, L - 0.5, sill, 14.3, [6, 12, 20][tier], tier ? [8.4, 12.6] : []);
  for (const y of [5.9, 10.7])
    fbox(out, 'shell', F, 0.3, L - 0.3, y - 0.3, y + 0.3, 0, 0.36, wall, { bottom: true });
  fbox(out, 'shell', F, 0, L, 14.3, PARAPET, 0.02, 1.4, wall, { bottom: true });
  // Drop-off: a paved walk along the glass and a high flat roof. The service road runs below it
  // between the two rows of columns, 5 to 13 m in front of the wall.
  fbox(out, 'apron', F, -2.2, L + 2.2, -2.6, FLOOR - 0.06, 0, 4.8, paving);
  fbox(out, 'shell', F, -1, L + 1, 9, 9.7, 0.4, 16.4, wall, { bottom: true });
  for (const u of [2, L / 3, (2 * L) / 3, L - 2]) {
    for (const [d, foot] of tier
      ? [
          [4.2, 0.7],
          [15, -2.6],
        ]
      : [[15, -2.6]])
      fbox(out, 'panel', F, u - 0.22, u + 0.22, foot, 9, d - 0.22, d + 0.22, frame);
  }
  if (tier) fbox(out, 'panel', F, -1.05, L + 1.05, 8.92, 9.12, 16.36, 16.5, frame);
}

/** Sea side of the middle: doors below, the restaurant floor with its balcony above. */
function foyerSea(out, tier) {
  const F = wallFace(BACK_R.at(-1), BACK_L[0]);
  const L = F.length;
  glazing(out, F, 3, L - 3, FLOOR, 4.8, [4, 9, 16][tier], tier ? [3.4] : [], glassDark);
  glazing(out, F, 2, L - 2, 10.8, 14.4, [5, 10, 18][tier], tier === 2 ? [13.4] : []);
  if (tier) glazing(out, F, 6, L - 6, 6.6, 8.8, [0, 8, 14][tier], []);
  fbox(out, 'shell', F, 1, L - 1, 10.1, 10.6, 0, 3.4, wall, { bottom: true });
  fbox(out, 'shell', F, 0.4, L - 0.4, 14.9, PARAPET, 0.02, 3.8, wall, { bottom: true });
  if (!tier) return;
  fbox(out, 'panel', F, 1, L - 1, 11.56, 11.64, 3.26, 3.34, frame, { bottom: true });
  const posts = tier === 2 ? 24 : 8;
  for (let i = 0; i <= posts; i++) {
    const u = 1.1 + ((L - 2.2) * i) / posts;
    fbox(out, 'panel', F, u - 0.03, u + 0.03, 10.6, 11.56, 3.27, 3.33, frame);
  }
}

/**
 * The six-sided roof of the foyer: pale panels below, glass above, black ribs on the edges, and a
 * small flat pane at the top.
 */
function foyerRoof(out, tier) {
  const ring = (radius, y) =>
    Array.from({ length: 6 }, (_, i) => [
      radius * Math.cos((i * Math.PI) / 3),
      y,
      HEX_Z + radius * Math.sin((i * Math.PI) / 3),
    ]).reverse();
  const low = ring(11.8, 16);
  const mid = ring(6.8, 18.9);
  const high = ring(1.1, 22.2);
  walls(
    out,
    'shell',
    low.map(([x, , z]) => [x, z]),
    ROOF,
    16,
    wall,
  );
  const bar = (a, b, width) => {
    // A flat rib that lies on the slope between two points.
    const along = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const flat = Math.hypot(along[0], along[2]) || 1;
    const side = [(-along[2] / flat) * width, 0, (along[0] / flat) * width];
    const p = (q, s, lift) => [q[0] + side[0] * s, q[1] + lift, q[2] + side[2] * s];
    quad4(out, 'panel', p(a, 1, 0.16), p(b, 1, 0.16), p(b, -1, 0.16), p(a, -1, 0.16), frame);
    quad4(out, 'panel', p(a, 1, -0.1), p(b, 1, -0.1), p(b, 1, 0.16), p(a, 1, 0.16), frame);
    quad4(out, 'panel', p(b, -1, -0.1), p(a, -1, -0.1), p(a, -1, 0.16), p(b, -1, 0.16), frame);
  };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    quad4(out, 'roof', low[i], low[j], mid[j], mid[i], tier ? roof : roofFar);
    quad4(out, 'glass', mid[i], mid[j], high[j], high[i], glass);
    bar(mid[i], high[i], 0.16);
    if (!tier) continue;
    bar(mid[i], mid[j], 0.14);
    bar(low[i], mid[i], 0.12);
    bar(high[i], high[j], 0.08);
    const n = tier === 2 ? 4 : 2;
    for (let k = 1; k < n; k++) {
      const t = k / n;
      bar(mix(mid[i], high[i], t), mix(mid[j], high[j], t), 0.05);
      if (tier === 2) bar(mix(mid[i], mid[j], t), mix(high[i], high[j], t), 0.05);
    }
  }
  fan(out, 'glass', high, glass);
}

/** Plant boxes and walkways on the flat roofs of the halls. */
function hallRoof(out, line, tier) {
  const F = wallFace(...line);
  const count = [2, 4, 7][tier];
  for (let i = 0; i < count; i++) {
    const u = (line === LINE_R ? 40 : 32) + ((F.length - 72) * (i + 0.5)) / count;
    fbox(out, 'panel', F, u - 3.4, u + 3.4, ROOF - 0.02, ROOF + 2.1, -57, -53, plant);
    if (tier === 2) fbox(out, 'panel', F, u - 2, u + 2, ROOF - 0.02, ROOF + 1.4, -48, -45.6, plant);
  }
  if (tier)
    for (const d of [-20, -36])
      fbox(out, 'roof', F, 12, F.length - 14, ROOF - 0.02, ROOF + 0.45, d - 1.1, d + 1.1, wall);
}

function build(out, tier) {
  walls(out, 'apron', OUTLINE, -3.4, FLOOR, base);
  cap(out, 'apron', OUTLINE, FLOOR, base);
  walls(out, 'shell', BODY, FLOOR, PARAPET, wall);
  cap(out, 'roof', BODY, ROOF, tier ? roof : roofFar);
  const edge = outwardRing(BODY);
  const inner = inset(BODY, 0.45);
  edge.forEach((a, i) => {
    const j = (i + 1) % edge.length;
    const [b, c, d] = [edge[j], inner[j], inner[i]];
    quad4(out, 'shell', at(a, PARAPET), at(b, PARAPET), at(c, PARAPET), at(d, PARAPET), wall);
    quad4(out, 'shell', at(c, ROOF), at(d, ROOF), at(d, PARAPET), at(c, PARAPET), wall);
  });
  foldedFront(out, LINE_L, tier, 0);
  foldedFront(out, LINE_R, tier, 3);
  endWall(out, FRONT_R[1], BACK_R[0], tier);
  endWall(out, BACK_L.at(-1), FRONT_L[0], tier);
  seaSide(out, BACK_R[4], BACK_R[5], tier);
  seaSide(out, BACK_L[0], BACK_L[1], tier);
  foyerFront(out, tier);
  foyerSea(out, tier);
  foyerRoof(out, tier);
  hallRoof(out, LINE_L, tier);
  hallRoof(out, LINE_R, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
