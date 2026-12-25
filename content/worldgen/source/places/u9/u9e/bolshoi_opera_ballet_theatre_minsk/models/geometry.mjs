/**
 * National Academic Grand Opera and Ballet Theatre of Belarus, Minsk, drawn from open sources: the mapped
 * outline and building parts (OpenStreetMap, ODbL) and an open photograph of the front whose camera was
 * solved against that outline. See reference-rights/open-review.md. +Z faces the stairs and the fountain;
 * units are metres.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  sheet: { slot: 'roof', graph: 'metal_painted', roughness: 0.75, metallic: 0.1 },
  window: { slot: 'window', localRef: 'palette:#ffffff', name: 'glass and doors', roughness: 0.45 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
};
const WALL = rgb('ddd5be'),
  RIB = rgb('e8e1cd'),
  CORNICE = rgb('efe9d8'),
  SHADE = rgb('cbc3ac'),
  GRANITE = rgb('8f8d88'),
  STEP = rgb('b1aca1'),
  RISER = rgb('928d83'),
  PAVING = rgb('b7b1a4'),
  ROOF = rgb('9da19f'),
  GLASS = rgb('a3aba9'),
  GLASS_DARK = rgb('5c676a'),
  BAR = rgb('d5d0c1'),
  DOOR = rgb('3f2f27'),
  DOOR_LIGHT = rgb('5a4437'),
  LETTER = rgb('4a463b'),
  BRONZE = rgb('66634f'),
  BRONZE_DARK = rgb('4f4c3d');

/** Centre and radii of the tiers in front of the crossbar; the drum has its own mapped centre. */
const C = [7.5, 7.1],
  R_LOW = 42.3,
  R_BAY = 42.1,
  R_BACK = 39.2,
  R_RING = 31.9,
  DRUM = [8.4, 7.1],
  R_DRUM = 24.2,
  AXIS = 7.75;
/** Levels above the floor of the portico, which lies a metre above the ground at the anchor. */
const FLOOR = 1,
  FOOT = -6.5,
  BAND1 = FLOOR + 4.85,
  TOP1 = FLOOR + 7.45,
  LINTEL = FLOOR + 5.3,
  TOPP = FLOOR + 7.9,
  BAND2 = FLOOR + 15,
  TOP2 = FLOOR + 17.7,
  RING = FLOOR + 20.2,
  MID = FLOOR + 27,
  BAND3 = FLOOR + 28.2,
  TOP3 = FLOOR + 32.6,
  PYLON = FLOOR + 35.5;

const RAD = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const at = (c, r, deg, y) => [c[0] + r * Math.sin(deg * RAD), y, c[1] + r * Math.cos(deg * RAD)];
/** Facade frame on an arc: `u` to the viewer's right, `d` outwards. */
const frame = (c, r, deg) => facade([c[0] + r * Math.sin(deg * RAD), c[1] + r * Math.cos(deg * RAD)], [Math.cos(deg * RAD), -Math.sin(deg * RAD)]);
const plate = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Projecting piece without a back: front, both ends, and as asked its top and underside. */
function lug(out, slot, F, u0, u1, y0, y1, d, color, { ends = true, top = true, bottom = true, d0 = 0 } = {}) {
  plate(out, slot, F, u0, u1, y0, y1, d, color);
  if (ends) {
    quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d), F.P(u0, y1, d), F.P(u0, y1, d0), color);
    quad4(out, slot, F.P(u1, y0, d), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d), color);
  }
  if (top) quad4(out, slot, F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  if (bottom) quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d), F.P(u0, y0, d), color);
}
/** Flat top over a ring of [x, z] points. */
function deck(out, slot, ring, y, color) {
  const r = outwardRing(ring),
    index = earcut(r.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3) tri(out, slot, ...index.slice(i, i + 3).map((k) => [r[k][0], y, r[k][1]]), color);
}
/** Surface of revolution over part of a circle; `profile` lists [height, radius] from low to high. */
function sweep(out, slot, c, a0, a1, n, profile, color) {
  for (let i = 0; i < n; i++) {
    const p = lerp(a0, a1, i / n),
      q = lerp(a0, a1, (i + 1) / n);
    for (let j = 1; j < profile.length; j++) {
      const [y0, r0] = profile[j - 1],
        [y1, r1] = profile[j];
      quad4(out, slot, at(c, r0, p, y0), at(c, r0, q, y0), at(c, r1, q, y1), at(c, r1, p, y1), color);
    }
  }
}

/** Mouldings of the three storeys as [low, high, projection]; they step forward over every pilaster. */
const mouldings = (storey, L) => {
  const [band, top] = storey === 1 ? [BAND1, TOP1] : storey === 2 ? [BAND2, TOP2] : [BAND3, TOP3];
  if (!L) return [];
  if (L === 1) return [[top - 0.5, top, 0.35]];
  if (L === 2)
    return [
      [band, band + 0.32, 0.18],
      [top - 0.5, top, 0.34],
    ];
  return [
    [band, band + 0.16, 0.1],
    [band + 0.16, band + 0.32, 0.22],
    [top - 0.95, top - 0.8, 0.08],
    [top - 0.55, top - 0.26, 0.2],
    [top - 0.26, top, 0.4],
  ];
};
function courses(out, F, u0, u1, storey, L, { ends = false, base = 0 } = {}) {
  for (const [y0, y1, d] of mouldings(storey, L)) lug(out, 'plaster', F, u0, u1, y0, y1, base + d, CORNICE, { ends, bottom: L >= 2 });
}
/** Flat pilaster through a whole storey, with the mouldings carried round it. */
function pilaster(out, F, w, depth, y0, storey, L, u = 0) {
  const y1 = storey === 1 ? TOP1 : storey === 2 ? TOP2 : TOP3;
  if (L < 1) return;
  if (L === 1) {
    lug(out, 'plaster', F, u - w / 2, u + w / 2, y0, y1, depth, RIB, { top: false, bottom: false });
    return;
  }
  lug(out, 'plaster', F, u - w / 2, u + w / 2, y0, y1 - 0.02, depth, RIB, { top: false, bottom: false });
  for (const [a, b, d] of mouldings(storey, L)) lug(out, 'plaster', F, u - w / 2 - d * 0.5, u + w / 2 + d * 0.5, a, b, depth + d, CORNICE, { d0: d });
}

/** Window in a raised plain surround, with slim cross bars. */
function window(out, F, u, w, y0, y1, L, { bars = 3, color = GLASS } = {}) {
  if (L < 3) {
    if (L === 2) plate(out, 'plaster', F, u - w / 2 - 0.26, u + w / 2 + 0.26, y0 - 0.24, y1 + 0.26, 0.05, CORNICE);
    plate(out, 'window', F, u - w / 2, u + w / 2, y0, y1, 0.1, color);
    return;
  }
  plate(out, 'window', F, u - w / 2, u + w / 2, y0, y1, 0.03, color);
  for (const s of [-1, 1]) lug(out, 'plaster', F, u + s * (w / 2 + 0.13) - 0.13, u + s * (w / 2 + 0.13) + 0.13, y0 - 0.24, y1 + 0.26, 0.17, CORNICE);
  lug(out, 'plaster', F, u - w / 2, u + w / 2, y1, y1 + 0.26, 0.17, CORNICE, { ends: false });
  lug(out, 'plaster', F, u - w / 2, u + w / 2, y0 - 0.24, y0, 0.17, CORNICE, { ends: false });
  for (let i = 1; i <= bars; i++) {
    const y = lerp(y0, y1, i / (bars + 1));
    plate(out, 'window', F, u - w / 2, u + w / 2, y - 0.05, y + 0.05, 0.07, BAR);
  }
  plate(out, 'window', F, u - 0.03, u + 0.03, y0, y1, 0.06, BAR);
}
const tall = (out, F, u, L, sill = FLOOR + 8.05) => window(out, F, u, 1.05, sill, FLOOR + 14.05, L);
const small = (out, F, u, L) => window(out, F, u, 1, FLOOR + 0.6, FLOOR + 3.85, L, { bars: 1, color: GLASS_DARK });

function door(out, F, u, w, h, L) {
  plate(out, 'window', F, u - w / 2, u + w / 2, FLOOR + 0.02, FLOOR + h, 0.05, DOOR);
  if (L < 3) return;
  for (const s of [-1, 1]) lug(out, 'plaster', F, u + s * (w / 2 + 0.12) - 0.12, u + s * (w / 2 + 0.12) + 0.12, FLOOR, FLOOR + h + 0.24, 0.14, CORNICE);
  lug(out, 'plaster', F, u - w / 2, u + w / 2, FLOOR + h, FLOOR + h + 0.24, 0.14, CORNICE, { ends: false });
  for (const s of [-1, 1]) {
    const c = u + (s * w) / 4;
    for (const [a, b, color] of [[0.08, 0.3, DOOR_LIGHT], [0.36, 0.7, GLASS_DARK], [0.76, 0.96, GLASS_DARK]])
      plate(out, 'window', F, c - w * 0.18, c + w * 0.18, FLOOR + h * a, FLOOR + h * b, 0.09, color);
  }
}

/**
 * The upper storey bends back between four statue bays. Each entry: first and last angle, radius of the
 * upper wall and the joints between its flat panels.
 */
const GROUPS = [
  { r: R_BACK, cuts: [-11.8, -6.6, -2.2, 2.2, 6.6, 11.8], kind: 'centre' },
  ...[1, -1].flatMap((s) =>
    [
      { r: R_BAY, cuts: [11.8, 17, 22.8, 28], kind: 'bay' },
      { r: R_BACK, cuts: [28, 33, 37.8, 42.6, 47.4, 52.4], kind: 'back' },
      { r: R_BAY, cuts: [52.4, 57.6, 63.4, 68.6], kind: 'bay' },
      { r: R_BACK, cuts: [68.6, 73.6, 78.4, 83.2, 89.9], kind: 'back' },
    ].map((g) => (s > 0 ? g : { ...g, cuts: g.cuts.map((a) => -a).reverse() })),
  ),
];
const panel = (r, a, b) => {
  const [p, q] = [at(C, r, a, 0), at(C, r, b, 0)];
  return wallFace([p[0], p[2]], [q[0], q[2]]);
};

function tiers(out, L) {
  for (const { r, cuts, kind } of GROUPS) {
    const simple = L ? cuts : [cuts[0], (cuts[0] + cuts.at(-1)) / 2, cuts.at(-1)];
    for (let i = 1; i < simple.length; i++) {
      const [a, b] = [simple[i - 1], simple[i]],
        F = panel(r, a, b),
        G = panel(R_LOW, a, b),
        mid = i === 2 && kind === 'bay';
      plate(out, 'plaster', F, 0, F.length, kind === 'centre' ? TOPP : TOP1, TOP2, 0, WALL);
      sweep(out, 'sheet', C, a, b, 1, [[TOP2, r + (L ? 0.02 : 0)], [TOP2, R_RING - 0.3]], ROOF);
      courses(out, F, 0, F.length, 2, L);
      if (kind !== 'centre') {
        plate(out, 'granite', G, 0, G.length, FOOT, FLOOR, 0.06, GRANITE);
        plate(out, 'plaster', G, 0, G.length, FLOOR, TOP1, 0, WALL);
        sweep(out, 'sheet', C, a, b, 1, [[TOP1, R_LOW], [TOP1, r - 0.3]], ROOF);
        if (L >= 2 && !mid) quad4(out, 'granite', G.P(0, FLOOR, 0.06), G.P(G.length, FLOOR, 0.06), G.P(G.length, FLOOR, 0), G.P(0, FLOOR, 0), GRANITE);
        if (!mid) courses(out, G, 0, G.length, 1, L);
      }
      if (!L) continue;
      if (mid) {
        niche(out, F, F.length / 2, L);
        continue;
      }
      tall(out, F, F.length / 2, L, kind === 'centre' ? FLOOR + 10.3 : undefined);
      if (kind !== 'centre') small(out, G, G.length / 2, L);
    }
    if (!L) continue;
    // Pilasters stand on the joints; the statue bays carry broader ones at both ends.
    for (const [i, deg] of cuts.entries()) {
      const first = i === 0,
        last = i === cuts.length - 1,
        bay = kind === 'bay';
      if ((first || last) && !bay) {
        if (kind === 'back' && Math.abs(deg) > 89) pilaster(out, frame(C, r, deg - Math.sign(deg) * 0.9), 1.2, 0.3, TOP1, 2, L);
        continue;
      }
      const inset = first ? 0.92 : last ? -0.92 : 0;
      pilaster(out, frame(C, r, deg + inset), bay ? 1.24 : 1.4, bay ? 0.26 : 0.34, kind === 'centre' ? TOPP : TOP1, 2, L);
      if (kind !== 'centre' && (!bay || first || last)) pilaster(out, frame(C, R_LOW, deg + inset), bay ? 1.24 : 1.4, 0.28, FLOOR, 1, L);
    }
  }
  // Side walls of the statue bays, where the upper wall steps back.
  for (const s of [-1, 1])
    for (const [deg, turn] of [[11.8, -1], [28, 1], [52.4, -1], [68.6, 1]]) {
      const p = at(C, R_BACK - 0.05, s * deg, 0),
        q = at(C, R_BAY, s * deg, 0),
        F = s * turn > 0 ? wallFace([q[0], q[2]], [p[0], p[2]]) : wallFace([p[0], p[2]], [q[0], q[2]]);
      plate(out, 'plaster', F, 0, F.length, TOP1, TOP2, 0, WALL);
      courses(out, F, 0, F.length, 2, L);
    }
  // The set-back ring behind the roof of the second storey.
  sweep(out, 'plaster', C, -90, 90, [6, 12, 24, 36][L], L >= 2 ? [[TOP2, R_RING], [RING - 0.4, R_RING], [RING - 0.38, R_RING + 0.25], [RING, R_RING + 0.25]] : [[TOP2, R_RING], [RING, R_RING]], SHADE);
  sweep(out, 'sheet', C, -90, 90, [6, 12, 24, 36][L], [[RING, R_RING + (L >= 2 ? 0.25 : 0)], [RING, R_DRUM - 1.5]], ROOF);
  for (const [a, b] of [[C[0] + R_RING, 32.6], [-15.8, C[0] - R_RING]]) {
    const F = wallFace([a, C[1]], [b, C[1]]);
    plate(out, 'plaster', F, 0, F.length, TOP2, RING, 0, SHADE);
  }
}
/** Shallow framed niche behind a statue. */
function niche(out, F, u, L) {
  if (L < 2) return;
  const w = 2.1,
    y1 = FLOOR + 14.3;
  for (const s of [-1, 1]) lug(out, 'plaster', F, u + s * (w / 2 + 0.16) - 0.16, u + s * (w / 2 + 0.16) + 0.16, TOP1, y1 + 0.32, 0.18, CORNICE, { bottom: false });
  lug(out, 'plaster', F, u - w / 2, u + w / 2, y1, y1 + 0.32, 0.18, CORNICE, { ends: false });
  plate(out, 'plaster', F, u - w / 2, u + w / 2, TOP1, y1, 0.02, SHADE);
}

/** Round limb between two points. */
function limb(out, a, b, r0, r1, L, color = BRONZE) {
  const n = L >= 3 ? 6 : 4,
    v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    len = Math.hypot(...v),
    w = v.map((x) => x / len),
    s = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    p = [w[1] * s[2] - w[2] * s[1], w[2] * s[0] - w[0] * s[2], w[0] * s[1] - w[1] * s[0]],
    k = Math.hypot(...p),
    e = p.map((x) => x / k),
    f = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]],
    ring = (c, r) => Array.from({ length: n }, (_, i) => c.map((x, j) => x + r * (e[j] * Math.cos((i / n) * 2 * Math.PI) + f[j] * Math.sin((i / n) * 2 * Math.PI)))),
    [p0, p1] = [ring(a, r0), ring(b, r1)];
  for (let i = 0; i < n; i++) quad4(out, 'bronze', p0[i], p0[(i + 1) % n], p1[(i + 1) % n], p1[i], color);
  fan(out, 'bronze', p1, color);
  fan(out, 'bronze', p0.toReversed(), color);
}
/** Standing figure of height `h` at (u, d) of a frame. `arms` are pairs of elbow and hand as [u, y, d] parts of h. */
function figure(out, F, u, d, y, h, arms, L, { robe = true, lean = 0 } = {}) {
  const c = (v) => F.P(u + lean * v * h, 0, d),
    n = L >= 3 ? 10 : 6,
    body = robe
      ? [[0, 0.15], [0.05, 0.145], [0.3, 0.105], [0.55, 0.09], [0.63, 0.075], [0.72, 0.105], [0.8, 0.1], [0.84, 0.04]]
      : [[0.46, 0.085], [0.55, 0.09], [0.63, 0.08], [0.74, 0.115], [0.81, 0.11], [0.85, 0.04]];
  for (let i = 1; i < body.length; i++) {
    const [[v0, r0], [v1, r1]] = [body[i - 1], body[i]],
      [p, q] = [c(v0), c(v1)],
      ring = (o, v, r) => Array.from({ length: n }, (_, k) => [o[0] + r * h * Math.sin((k / n) * 2 * Math.PI), y + v * h, o[2] + r * h * 0.85 * Math.cos((k / n) * 2 * Math.PI)]),
      [a, b] = [ring(p, v0, r0), ring(q, v1, r1)];
    for (let k = 0; k < n; k++) quad4(out, 'bronze', a[k], a[(k + 1) % n], b[(k + 1) % n], b[k], BRONZE);
  }
  const head = c(0.9);
  lathe(out, 'bronze', [head[0], head[2]], [[0.83, 0.03], [0.87, 0.052], [0.92, 0.062], [0.97, 0.048], [1, 0.012]].map(([v, r]) => [y + v * h, r * h, r * h]), n, BRONZE);
  if (!robe) for (const s of [-1, 1]) limb(out, F.P(u + s * 0.055 * h, y, d + 0.02 * h), F.P(u + s * 0.045 * h, y + 0.5 * h, d), 0.035 * h, 0.06 * h, L);
  const joint = ([a, v, b]) => F.P(u + (a + lean * v) * h, y + v * h, d + b * h);
  for (const [elbow, hand] of arms) {
    const shoulder = [Math.sign(elbow[0]) * 0.1, 0.78, 0];
    limb(out, joint(shoulder), joint(elbow), 0.034 * h, 0.028 * h, L);
    limb(out, joint(elbow), joint(hand), 0.028 * h, 0.02 * h, L);
  }
  return joint;
}

/** Porch on two piers with a statue on its roof, in front of each bay. */
function porch(out, deg, L, pose) {
  const F = frame(C, R_LOW, deg),
    W = 3.05,
    D = 4.15,
    edge = 1.3;
  if (!L) {
    fbox(out, 'plaster', F, -W, W, BAND1, TOP1, 0, D, WALL, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'plaster', F, s * (W - edge / 2) - edge / 2, s * (W - edge / 2) + edge / 2, FOOT, BAND1, D - edge, D, WALL);
    fbox(out, 'bronze', F, -0.6, 0.6, TOP1, TOP1 + 5, 1.7, 2.7, BRONZE);
    return;
  }
  lug(out, 'plaster', F, -W, W, BAND1, TOP1, D, WALL, { top: true, bottom: true });
  for (const s of [-1, 1]) {
    fbox(out, 'plaster', F, s * (W - edge / 2) - edge / 2, s * (W - edge / 2) + edge / 2, FLOOR, BAND1, D - edge, D, RIB);
    if (L >= 2) lug(out, 'plaster', F, s * (W - 0.4) - 0.4, s * (W - 0.4) + 0.4, FLOOR, BAND1, 0.45, RIB, { top: false, bottom: false });
  }
  if (L >= 2) {
    const [p, q, r, t] = [F.P(-W, 0, 0), F.P(-W, 0, D), F.P(W, 0, D), F.P(W, 0, 0)].map((v) => [v[0], v[2]]);
    for (const [a, b, side] of [[p, q, 1], [q, r, 0], [r, t, 2]]) {
      const G = wallFace(a, b);
      courses(out, G, 0, G.length, 1, L, { ends: true });
      const spots = side === 0 ? [edge / 2, G.length - edge / 2] : [side === 1 ? G.length - edge / 2 : edge / 2];
      for (const u of spots) pilaster(out, G, edge, 0.08, BAND1, 1, L, u);
    }
    door(out, F, 0, 1.5, 2.75, L);
    window(out, F, 0, 1.5, FLOOR + 3.45, FLOOR + 4.4, L, { bars: 0, color: GLASS_DARK });
  } else plate(out, 'window', F, -0.8, 0.8, FLOOR, FLOOR + 3.2, 0.06, DOOR);
  fbox(out, 'plaster', F, -0.95, 0.95, TOP1, TOP1 + 0.45, 1.3, 2.9, CORNICE);
  if (L >= 2) {
    const joint = figure(out, F, 0, 2.1, TOP1 + 0.45, 4.9, pose.arms, L);
    if (pose.lyre && L >= 3)
      for (const s of [-1, 1]) {
        limb(out, joint([0.2 + s * 0.035, 0.66, 0.12]), joint([0.2 + s * 0.075, 0.8, 0.12]), 0.05, 0.05, L, BRONZE_DARK);
        limb(out, joint([0.2 + s * 0.075, 0.8, 0.12]), joint([0.2 + s * 0.05, 0.92, 0.12]), 0.05, 0.04, L, BRONZE_DARK);
      }
    if (pose.lyre && L >= 3) limb(out, joint([0.13, 0.86, 0.12]), joint([0.27, 0.86, 0.12]), 0.035, 0.035, L, BRONZE_DARK);
  } else fbox(out, 'bronze', F, -0.5, 0.5, TOP1 + 0.45, TOP1 + 5.3, 1.7, 2.5, BRONZE);
  if (Math.abs(deg) < 40) return;
  // The two side porches stand on their own granite floor with steps down to the ground.
  const steps = deg > 0 ? 18 : 4,
    tread = 0.3,
    rise = 0.15;
  for (const s of [-1, 1]) {
    const q = [F.P(s * (W + 0.3), FOOT, 0), F.P(s * (W + 0.3), FOOT, D + 0.3), F.P(s * (W + 0.3), FLOOR, D + 0.3), F.P(s * (W + 0.3), FLOOR, 0)];
    quad4(out, 'granite', ...(s < 0 ? q : q.toReversed()), PAVING);
  }
  quad4(out, 'granite', F.P(-W - 0.3, FLOOR, D + 0.3), F.P(W + 0.3, FLOOR, D + 0.3), F.P(W + 0.3, FLOOR, 0), F.P(-W - 0.3, FLOOR, 0), PAVING);
  flight(out, F, -W - 0.3, W + 0.3, D + 0.3, steps, rise, tread, L);
}
/** Stair that starts at the floor level and runs outwards from `d`. */
function flight(out, F, u0, u1, d, steps, rise, tread, L) {
  const low = FLOOR - steps * rise,
    end = d + steps * tread;
  if (L < 2) quad4(out, 'granite', F.P(u0, FLOOR, d), F.P(u0, low, end), F.P(u1, low, end), F.P(u1, FLOOR, d), STEP);
  else {
    const m = L >= 3 ? steps : Math.ceil(steps / 2),
      h = (steps * rise) / m,
      t = (steps * tread) / m;
    for (let k = 0; k < m; k++) {
      const y = FLOOR - (k + 1) * h;
      plate(out, 'granite', F, u0, u1, y, y + h, d + k * t, RISER);
      quad4(out, 'granite', F.P(u0, y, d + (k + 1) * t), F.P(u1, y, d + (k + 1) * t), F.P(u1, y, d + k * t), F.P(u0, y, d + k * t), STEP);
    }
  }
  for (const [u, s] of [[u0, -1], [u1, 1]]) {
    const q = [F.P(u, FOOT, d), F.P(u, FOOT, end), F.P(u, low, end), F.P(u, FLOOR, d)];
    quad4(out, 'granite', ...(s < 0 ? q : q.toReversed()), RISER);
  }
  plate(out, 'granite', F, u0, u1, FOOT, low, end, RISER);
}

const GLYPHS = {
  Б: [[[1, 1], [0, 1], [0, 0], [0.8, 0], [1, 0.15], [1, 0.4], [0.8, 0.55], [0, 0.55]]],
  Е: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.52], [0.8, 0.52]]],
  Л: [[[0, 0], [0.25, 0.15], [0.38, 1], [1, 1], [1, 0]]],
  А: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.36], [0.8, 0.36]]],
  Р: [[[0, 0], [0, 1], [0.8, 1], [1, 0.85], [1, 0.62], [0.8, 0.46], [0, 0.46]]],
  К: [[[0, 0], [0, 1]], [[1, 1], [0, 0.44]], [[0.3, 0.6], [1, 0]]],
  І: [[[0.5, 0], [0.5, 1]], [[0.3, 0], [0.7, 0]], [[0.3, 1], [0.7, 1]]],
  Я: [[[1, 0], [1, 1], [0.2, 1], [0, 0.85], [0, 0.62], [0.2, 0.46], [1, 0.46]], [[0.5, 0.46], [0, 0]]],
  Н: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
  Ы: [[[0, 1], [0, 0], [0.5, 0], [0.66, 0.15], [0.66, 0.4], [0.5, 0.55], [0, 0.55]], [[1, 0], [1, 1]]],
  Ц: [[[0, 1], [0, 0], [1, 0], [1, 1]], [[1, 0], [1.12, -0.18]]],
  Ь: [[[0, 1], [0, 0], [0.8, 0], [1, 0.15], [1, 0.4], [0.8, 0.55], [0, 0.55]]],
  Д: [[[0, -0.16], [0, 0], [1.1, 0], [1.1, -0.16]], [[0.15, 0], [0.4, 1], [0.95, 1], [0.95, 0]]],
  Э: [[[0, 0.82], [0.2, 1], [0.8, 1], [1, 0.8], [1, 0.2], [0.8, 0], [0.2, 0], [0, 0.18]], [[0.35, 0.5], [1, 0.5]]],
  М: [[[0, 0], [0, 1], [0.5, 0.3], [1, 1], [1, 0]]],
  Ч: [[[0, 1], [0, 0.6], [0.2, 0.44], [1, 0.44]], [[1, 1], [1, 0]]],
  В: [[[0, 0], [0, 1], [0.7, 1], [0.9, 0.85], [0.9, 0.65], [0.7, 0.53], [0, 0.53]], [[0.7, 0.53], [1, 0.38], [1, 0.14], [0.8, 0], [0, 0]]],
  Т: [[[0.5, 0], [0.5, 1]], [[0, 1], [1, 1]]],
  О: [[[0.25, 0], [0, 0.25], [0, 0.75], [0.25, 1], [0.75, 1], [1, 0.75], [1, 0.25], [0.75, 0], [0.25, 0]]],
  П: [[[0, 0], [0, 1], [1, 1], [1, 0]]],
};
/** Name of the theatre in two lines on the portico. */
function lettering(out, F, centre, L) {
  if (L < 2) return;
  for (const [text, width, low, h] of [
    ['НАЦЫЯНАЛЬНЫ АКАДЭМІЧНЫ', 7.5, FLOOR + 6.86, 0.42],
    ['ВЯЛІКІ ТЭАТР ОПЕРЫ І БАЛЕТА', 8.5, FLOOR + 6.2, 0.44],
  ]) {
    const step = width / text.length;
    for (const [i, letter] of [...text].entries()) {
      if (letter === ' ') continue;
      const u = centre - width / 2 + (i + 0.5) * step,
        w = step * 0.68,
        t = 0.03;
      if (L === 2) {
        plate(out, 'bronze', F, u - w * 0.4, u + w * 0.4, low + 0.04, low + h - 0.04, 0.04, LETTER);
        continue;
      }
      for (const line of GLYPHS[letter])
        for (let k = 1; k < line.length; k++) {
          const [a, b] = [line[k - 1], line[k]].map(([x, v]) => [u + (x - 0.5) * w, low + v * h]),
            len = Math.hypot(b[0] - a[0], b[1] - a[1]),
            du = (b[0] - a[0]) / len,
            dy = (b[1] - a[1]) / len,
            p = [a[0] - du * t * 0.7, a[1] - dy * t * 0.7],
            q = [b[0] + du * t * 0.7, b[1] + dy * t * 0.7],
            d = 0.05 + 0.006 * k;
          quad4(out, 'bronze', F.P(p[0] + dy * t, p[1] - du * t, d), F.P(q[0] + dy * t, q[1] - du * t, d), F.P(q[0] - dy * t, q[1] + du * t, d), F.P(p[0] - dy * t, p[1] + du * t, d), LETTER);
        }
    }
  }
}

const PORTICO = { x0: -0.5, x1: 16, z0: 48.3, z1: 63.35 };
const PIERS = Array.from({ length: 6 }, (_, i) => 0.36 + i * 2.956);

function portico(out, L) {
  const { x0, x1, z0, z1 } = PORTICO,
    front = facade([x0, z1], [1, 0]),
    wide = x1 - x0,
    back = facade([x0, z0], [1, 0]);
  plate(out, 'plaster', back, 0, wide, FLOOR, TOPP, 0, SHADE);
  // Entablature on three sides, its roof, and the coffered ceiling behind the front beam.
  abox(out, 'plaster', [x0, LINTEL + (L >= 2 ? 0.55 : 0), 45.6], [x1, TOPP, z1], WALL);
  if (L >= 2) {
    abox(out, 'plaster', [x0, LINTEL, z1 - 1.3], [x1, LINTEL + 0.56, z1], WALL);
    for (const x of PIERS) abox(out, 'plaster', [Math.max(x0, x - 0.55), LINTEL, z0], [Math.min(x1, x + 0.55), LINTEL + 0.56, z1 - 1.3], RIB);
  }
  for (const [i, x] of PIERS.entries()) {
    const w = i % 5 ? 0.62 : 0.72,
      c = i === 0 ? x0 + 0.86 : i === 5 ? x1 - 0.86 : x;
    abox(out, 'plaster', [c - w, FLOOR, z1 - 1.42], [c + w, LINTEL, z1 - 0.12], RIB, { bottom: false });
    if (L >= 2 && i % 5 === 0) for (const z of [57.4, 52.4]) abox(out, 'plaster', [c - w, FLOOR, z - 0.6], [c + w, LINTEL, z + 0.6], RIB, { bottom: false });
    if (L >= 2) lug(out, 'plaster', back, c - x0 - 0.5, c - x0 + 0.5, FLOOR, LINTEL, 0.4, RIB, { top: false, bottom: false });
    // Lanterns on the two middle pairs of piers.
    if (L >= 3 && (i === 1 || i === 4)) {
      lathe(out, 'bronze', [c, z1 + 0.12], [[FLOOR + 2.55, 0.05, 0.05], [FLOOR + 2.7, 0.14, 0.14], [FLOOR + 3.15, 0.22, 0.22], [FLOOR + 3.3, 0.06, 0.06]], 8, BRONZE_DARK);
    }
  }
  if (L) for (let i = 1; i < 6; i++) door(out, back, (PIERS[i - 1] + PIERS[i]) / 2 - x0, L >= 2 ? 1.5 : 1.8, 3.1, L);
  if (L >= 2) {
    const sides = [wallFace([x0, z0], [x0, z1]), front, wallFace([x1, z1], [x1, z0])],
      lines =
        L >= 3
          ? [
              [LINTEL + 0.02, LINTEL + 0.3, 0.05],
              [LINTEL + 0.3, LINTEL + 0.42, 0.14],
              [TOPP - 0.46, TOPP - 0.34, 0.08],
              [TOPP - 0.2, TOPP, 0.2],
            ]
          : [
              [LINTEL + 0.02, LINTEL + 0.42, 0.1],
              [TOPP - 0.3, TOPP, 0.18],
            ];
    for (const [i, F] of sides.entries()) for (const [y0, y1, d] of lines) lug(out, 'plaster', F, i === 1 ? -d : 0, i === 1 ? wide + d : z1 - z0, y0, y1, d, CORNICE, { ends: true });
  }
  lettering(out, front, wide / 2, L);
  group(out, L);
}
/** Bronze group on the portico: a caped man with two wreaths between two women, and two low blocks. */
function group(out, L) {
  const F = facade([AXIS, 61.2], [1, 0]),
    y = TOPP;
  if (L < 2) {
    fbox(out, 'bronze', F, -0.75, 0.75, y, y + 5.4, -0.5, 0.5, BRONZE);
    if (L) for (const s of [-1, 1]) fbox(out, 'bronze', F, s * 2.2 - 0.6, s * 2.2 + 0.6, y, y + 3.1, -0.4, 0.4, BRONZE);
    return;
  }
  abox(out, 'bronze', [AXIS - 0.95, y, 60.4], [AXIS + 0.95, y + 0.5, 62], BRONZE_DARK);
  for (const s of [-1, 1]) {
    abox(out, 'bronze', s < 0 ? [AXIS - 4.6, y, 60.5] : [AXIS + 2.5, y, 60.5], s < 0 ? [AXIS - 2.5, y + 0.72, 61.9] : [AXIS + 4.6, y + 0.72, 61.9], BRONZE_DARK);
    abox(out, 'bronze', s < 0 ? [AXIS - 3, y, 60.6] : [AXIS + 1.4, y, 60.6], s < 0 ? [AXIS - 1.4, y + 0.3, 61.8] : [AXIS + 3, y + 0.3, 61.8], BRONZE_DARK);
  }
  const h = 4.9,
    joint = figure(out, F, 0, 0, y + 0.5, h, [[[-0.24, 0.72, 0.03], [-0.4, 0.755, 0.05]], [[0.22, 0.71, 0.03], [0.35, 0.775, 0.05]]], L, { robe: false });
  // Cape from the shoulders to the calves.
  const cape = [[0.13, 0.79], [0.18, 0.5], [0.16, 0.14]];
  for (let i = 1; i < cape.length; i++) {
    const [[a, v], [b, w]] = [cape[i - 1], cape[i]];
    for (const [d, turn] of [[-0.09, false], [-0.11, true]]) {
      const q = [joint([-b, w, d]), joint([b, w, d]), joint([a, v, d]), joint([-a, v, d])];
      quad4(out, 'bronze', ...(turn ? q.toReversed() : q), BRONZE_DARK);
    }
  }
  if (L >= 3)
    for (const hand of [[-0.44, 0.77, 0.06], [0.39, 0.79, 0.06]])
      for (let k = 0; k < 8; k++) {
        const p = (t) => joint([hand[0] + 0.05 * Math.cos((t / 8) * 2 * Math.PI), hand[1] + 0.018 * Math.sin((t / 8) * 2 * Math.PI), hand[2] + 0.05 * Math.sin((t / 8) * 2 * Math.PI)]);
        limb(out, p(k), p(k + 1), 0.05, 0.05, L, BRONZE_DARK);
      }
  figure(out, F, -2.15, 0.1, y + 0.3, 3.8, [[[-0.26, 0.86, 0.05], [-0.42, 1.04, 0.05]], [[0.2, 0.62, 0.12], [0.28, 0.66, 0.2]]], L, { lean: -0.16 });
  const muse = figure(out, F, 1.95, 0.1, y + 0.3, 4, [[[0.24, 0.8, 0.05], [0.33, 0.97, 0.05]], [[-0.2, 0.6, 0.1], [-0.27, 0.5, 0.14]]], L, { lean: 0.06 });
  if (L >= 3) limb(out, muse([0.22, 0.9, 0.06]), muse([0.44, 1.14, 0.06]), 0.035, 0.025, L, BRONZE_DARK);
}

/** Paved terrace before the front, with the public stair and its two granite slabs. */
function terrace(out, L) {
  const x0 = -11.2,
    x1 = 26.7,
    z = 64.2,
    n = [1, 2, 4, 5][L],
    side = (from, to) => Array.from({ length: n + 1 }, (_, i) => at(C, R_LOW, lerp(from, to, i / n), 0)).map((p) => [p[0], p[2]]),
    [right, left] = [Math.asin((x1 - C[0]) / R_LOW) / RAD, Math.asin((x0 - C[0]) / R_LOW) / RAD],
    ring = [[x0, z], [x1, z], ...side(right, 11.8), [PORTICO.x1, PORTICO.z0], [PORTICO.x0, PORTICO.z0], ...side(-11.8, left)];
  deck(out, 'granite', ring, FLOOR, PAVING);
  for (const [a, b] of [[ring.at(-1), ring[0]], [ring[1], ring[2]]]) {
    const F = wallFace(a, b);
    plate(out, 'granite', F, 0, F.length, FOOT, FLOOR, 0, GRANITE);
    if (L >= 2) fbox(out, 'granite', F, 0.4, F.length, FLOOR, FLOOR + 0.35, -0.6, 0, GRANITE);
  }
  const F = facade([x0, z], [1, 0]),
    steps = 30;
  flight(out, F, 0, x1 - x0, 0, steps, 0.15, 0.3, L);
  if (L < 2) return;
  const lift = 0.5,
    low = FLOOR - steps * 0.15;
  for (const u of [0.45, AXIS - x0 - 9.4, AXIS - x0 + 9.4, x1 - x0 - 0.45]) {
    const w = u < 1 || u > x1 - x0 - 1 ? 0.45 : 1.1,
      top = [[-0.9, FLOOR + lift], [0.5, FLOOR + lift], [steps * 0.3 - 0.6, low + lift], [steps * 0.3 + 0.3, low + lift]];
    for (let i = 1; i < top.length; i++) {
      const [[d0, y0], [d1, y1]] = [top[i - 1], top[i]];
      quad4(out, 'granite', F.P(u - w, y1, d1), F.P(u + w, y1, d1), F.P(u + w, y0, d0), F.P(u - w, y0, d0), GRANITE);
      for (const s of [-1, 1]) {
        const q = [F.P(u + s * w, FOOT, d0), F.P(u + s * w, FOOT, d1), F.P(u + s * w, y1, d1), F.P(u + s * w, y0, d0)];
        quad4(out, 'granite', ...(s < 0 ? q : q.toReversed()), GRANITE);
      }
    }
    plate(out, 'granite', F, u - w, u + w, FOOT, low + lift, steps * 0.3 + 0.3, GRANITE);
    quad4(out, 'granite', F.P(u + w, FLOOR, -0.9), F.P(u - w, FLOOR, -0.9), F.P(u - w, FLOOR + lift, -0.9), F.P(u + w, FLOOR + lift, -0.9), GRANITE);
  }
}

/** Pilasters of the drum as [angle, width, depth]; the broad ones step forward twice. */
const DRUM_RIBS = [0, 8.7, 27.3, 40.5, 47.2, 63, 70, 77, 84.5].flatMap((a) => (a ? [[a, 1.6, 0.24], [-a, 1.6, 0.24]] : [[0, 1.6, 0.24]]));
const DRUM_STACKS = [20.3, 55.2].flatMap((a) => [a, -a]);

function drum(out, L) {
  const n = [8, 16, 36, 54][L];
  sweep(out, 'plaster', DRUM, -90, 90, n, [[RING, R_DRUM], [TOP3, R_DRUM]], WALL);
  if (L)
    for (const [y0, y1, d] of mouldings(3, L))
      sweep(out, 'plaster', DRUM, -90, 90, n, L >= 2 ? [[y0, R_DRUM], [y0, R_DRUM + d], [y1, R_DRUM + d], [y1, R_DRUM]] : [[y0, R_DRUM + d], [y1, R_DRUM + d], [y1, R_DRUM]], CORNICE);
  if (L) for (const [deg, w, d] of DRUM_RIBS) pilaster(out, frame(DRUM, R_DRUM, deg), w, d, RING, 3, L);
  if (L)
    for (const deg of DRUM_STACKS) {
      const F = frame(DRUM, R_DRUM, deg);
      pilaster(out, F, 3, 0.26, RING, 3, L);
      if (L >= 2) pilaster(out, F, 1.7, 0.52, RING, 3, L);
    }
  const rim = Array.from({ length: n + 1 }, (_, i) => at(DRUM, R_DRUM, lerp(-90, 90, i / n), 0)).map((p) => [p[0], p[2]]);
  deck(out, 'sheet', rim, TOP3, ROOF);
}

/** Crossbar, stage and rear wings on their mapped outlines; they repeat the bays of the front. */
const WINGS = [[50.4, 7.1], [50.4, -4.6], [47.2, -4.6], [47.2, -18.1], [32.9, -18.1], [32.9, -41.7], [47.2, -41.7], [47.2, -57], [23.3, -57], [23.3, -51.1], [-8.6, -51.1], [-8.6, -56.6], [-33.1, -56.6], [-33.1, -40.8], [-18.2, -40.8], [-18.2, -18], [-32.6, -18], [-32.6, -4.6], [-35.2, -4.6], [-35.2, 7.1]];
const STAGE = [[-15.8, 7.1], [-15.8, -4.6], [-7.9, -4.6], [-7.9, -30.9], [0.6, -30.9], [0.6, -25.8], [16.5, -25.8], [16.5, -30.9], [24.9, -30.9], [24.9, -4.6], [32.6, -4.6], [32.6, 7.1]];
const edges = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => [a, r[(i + 1) % r.length]]);
};
function rear(out, L) {
  for (const [a, b] of edges(WINGS)) {
    if (a[1] === 7.1 && b[1] === 7.1) continue;
    const F = wallFace(a, b),
      end = Math.abs((a[0] + b[0]) / 2 - 7.6) > 42 && a[0] === b[0] && a[1] > -5 && b[1] > -5;
    storeys(out, F, end ? 2 : 1, L);
  }
  for (const [a, b] of [[-35.2, C[0] - R_BACK], [C[0] + R_BACK, 50.4]]) {
    const F = wallFace([a, 7.1], [b, 7.1]);
    plate(out, 'granite', F, 0, F.length, FOOT, FLOOR, 0, GRANITE);
    plate(out, 'plaster', F, 0, F.length, FLOOR, TOP2, 0, WALL);
    courses(out, F, 0, F.length, 2, L, { ends: true });
  }
  deck(out, 'sheet', WINGS, TOP2, ROOF);
  // Low ends of the crossbar with a side entrance each.
  for (const [p0, p1] of [[50.4, 61.9], [-47.9, -35.2]]) {
    const ring = [[p0, 7.1], [p1, 7.1], [p1, -4.6], [p0, -4.6]],
      inner = p0 > 0 ? p0 : p1;
    for (const [a, b] of edges(ring)) {
      if (a[0] === inner && b[0] === inner) continue;
      const F = wallFace(a, b);
      plate(out, 'granite', F, 0, F.length, FOOT, FLOOR, 0.06, GRANITE);
      plate(out, 'plaster', F, 0, F.length, FLOOR, TOP1, 0, WALL);
      courses(out, F, 0, F.length, 1, L, { ends: true });
      if (!L) continue;
      const m = 3;
      for (let i = 0; i <= m; i++) pilaster(out, F, 1.2, 0.26, FLOOR, 1, L, lerp(0.62, F.length - 0.62, i / m));
      for (let i = 0; i < m; i++) small(out, F, lerp(0.62, F.length - 0.62, (i + 0.5) / m), L);
    }
    deck(out, 'sheet', ring, TOP1, ROOF);
  }
  // Hall behind the stage, the stage tower and its lower rear part.
  for (const [a, b] of edges([[-11.3, -51.1], [27, -51.1], [27, -25.8], [-11.3, -25.8]])) {
    const F = wallFace(a, b);
    plate(out, 'plaster', F, 0, F.length, TOP2, RING, 0, WALL);
    if (L >= 2) lug(out, 'plaster', F, 0, F.length, RING - 0.4, RING, 0.25, CORNICE);
  }
  deck(out, 'sheet', [[-11.3, -51.1], [27, -51.1], [27, -25.8], [-11.3, -25.8]], RING, ROOF);
  for (const [a, b] of [[[24.9, -30.9], [24.9, -33.7]], [[24.9, -33.7], [-7.9, -33.7]], [[-7.9, -33.7], [-7.9, -30.9]]]) {
    const F = wallFace(a, b);
    plate(out, 'plaster', F, 0, F.length, RING, MID, 0, WALL);
    if (L >= 2) lug(out, 'plaster', F, 0, F.length, MID - 0.4, MID, 0.25, CORNICE);
  }
  deck(out, 'sheet', [[-7.9, -33.7], [24.9, -33.7], [24.9, -30.9], [16.5, -30.9], [16.5, -25.8], [0.6, -25.8], [0.6, -30.9], [-7.9, -30.9]], MID, ROOF);
  for (const [a, b] of edges(STAGE)) {
    if (a[1] === 7.1 && b[1] === 7.1) continue;
    const F = wallFace(a, b),
      notch = a[0] >= 0 && a[0] <= 17 && b[0] >= 0 && b[0] <= 17,
      base = notch ? MID : TOP2;
    plate(out, 'plaster', F, 0, F.length, base, TOP3, 0, WALL);
    if (notch) {
      for (const [y0, y1, d] of mouldings(3, L)) if (y0 > MID + 2) lug(out, 'plaster', F, 0, F.length, y0, y1, d, CORNICE, { ends: false });
      continue;
    }
    courses(out, F, 0, F.length, 3, L, { ends: true });
    const m = Math.max(1, Math.round(F.length / (L >= 2 ? 5.2 : 10)));
    if (L) for (let i = 0; i <= m; i++) pilaster(out, F, 1.5, 0.24, TOP2, 3, L, lerp(0.78, F.length - 0.78, i / m));
  }
  deck(out, 'sheet', STAGE, TOP3, ROOF);
  // Two pylons beside the drum and a block across the roof of the stage.
  for (const [x0, x1, z0, z1, low] of [
    [-18.3, -10.8, -1.3, 3.8, TOP2],
    [27.6, 34.9, -1.4, 3.2, TOP2],
    [-2.9, 20.5, -17.2, -12, TOP3],
  ]) {
    abox(out, 'plaster', [x0, low, z0], [x1, PYLON - (L >= 2 ? 0.45 : 0), z1], WALL, { bottom: false });
    if (L >= 2) {
      abox(out, 'plaster', [x0 - 0.3, PYLON - 0.45, z0 - 0.3], [x1 + 0.3, PYLON, z1 + 0.3], CORNICE);
      abox(out, 'plaster', [x0 - 0.14, PYLON - 1.6, z0 - 0.14], [x1 + 0.14, PYLON - 1.35, z1 + 0.14], CORNICE);
    }
  }
}
/** Straight wall of two storeys in the manner of the front, from the first or only the second. */
function storeys(out, F, from, L) {
  if (from === 1) {
    plate(out, 'granite', F, 0, F.length, FOOT, FLOOR, 0.06, GRANITE);
    plate(out, 'plaster', F, 0, F.length, FLOOR, TOP1, 0, WALL);
    courses(out, F, 0, F.length, 1, L);
  }
  plate(out, 'plaster', F, 0, F.length, TOP1, TOP2, 0, WALL);
  courses(out, F, 0, F.length, 2, L, { ends: true });
  if (!L || F.length < 3.5) return;
  const m = Math.max(1, Math.round(F.length / (L >= 2 ? 4.4 : 5.6))),
    spot = (i) => lerp(0.72, F.length - 0.72, i / m);
  for (let i = 0; i <= m; i++) {
    pilaster(out, F, 1.4, 0.3, TOP1, 2, L, spot(i));
    if (from === 1) pilaster(out, F, 1.4, 0.26, FLOOR, 1, L, spot(i));
  }
  for (let i = 0; i < m; i++) {
    tall(out, F, spot(i + 0.5), L);
    if (from === 1) small(out, F, spot(i + 0.5), L);
  }
}

const POSES = [
  { deg: 19.9, lyre: true, arms: [[[0.17, 0.62, 0.08], [0.2, 0.7, 0.14]], [[-0.17, 0.62, 0.1], [0.06, 0.66, 0.16]]] },
  { deg: -19.9, arms: [[[-0.2, 0.86, 0.04], [-0.17, 1.03, 0.06]], [[0.18, 0.62, 0.1], [0.1, 0.72, 0.16]]] },
  { deg: 60.5, arms: [[[0.2, 0.88, 0.02], [0.23, 1.06, 0.04]], [[-0.17, 0.62, 0.06], [-0.1, 0.52, 0.14]]] },
  { deg: -60.5, arms: [[[-0.16, 0.92, 0.02], [-0.02, 1.05, 0.04]], [[0.18, 0.64, 0.06], [0.08, 0.56, 0.12]]] },
];
function build(out, L) {
  terrace(out, L);
  portico(out, L);
  tiers(out, L);
  for (const pose of POSES) porch(out, pose.deg, L, pose);
  drum(out, L);
  rear(out, L);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -0.3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -0.3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -0.3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -0.3 });
