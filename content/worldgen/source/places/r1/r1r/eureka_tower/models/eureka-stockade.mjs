/**
 * Eureka Tower: two thin blue blades side by side, a lower shoulder on each flank, one white band
 * for every floor and a ten-floor gold crown with a red stripe. The plan follows the mapped tower
 * parts. Frame: +X west, +Z north toward the Yarra, y = 0 is the street.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  blue: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.2 },
  gold: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.5 },
  alloy: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.18 },
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
};

const deep = rgb('325b92'),
  dusk = rgb('365579'),
  sky = rgb('6d8aa6'),
  night = rgb('24364c'),
  band = rgb('dcdcd2'),
  thin = rgb('a9b9c4'),
  gold = rgb('b99a55'),
  goldLine = rgb('8c713a'),
  red = rgb('c3202f'),
  shade = rgb('343a41'),
  slab = rgb('a4a7a5'),
  stone = rgb('55585b'),
  roof = rgb('83868a');

const FLOOR = 3.15,
  FOOT = 20,
  GOLD = 261.5,
  BLUE_TOP = 290,
  TOP = 297.3;
/** Map metres east and south of the anchor to the model: the front looks north. */
const plan = (points) => points.map(([e, s]) => [-e, -s]);
const main = plan([
  [-1.2, -1.5],
  [-10.1, -28.6],
  [-4.9, -27.1],
  [-3.2, -29.8],
  [13.3, -19.9],
  [19.2, -12.1],
  [26.7, 7.7],
  [21.7, 8.6],
  [20.6, 10.8],
  [0.9, -1.9],
]);
const eastShoulder = plan([
  [12.4, -20.5],
  [23.7, -30.3],
  [38.8, -11.2],
  [23.9, 0.3],
  [19.2, -12.1],
]);
const westShoulder = plan([
  [6.1, 1.4],
  [-4.6, 10.3],
  [-22.1, -10],
  [-7.8, -21.7],
  [-1.2, -1.5],
]);
const podium = [
  [39.2, 19],
  [6.3, 30.3],
  [-13.2, 45.3],
  [-15.9, 42.2],
  [-19.3, 45.1],
  [-27.4, 35],
  [-43.5, 14.9],
  [-55.1, 23.6],
  [-63.2, 14.1],
  [-43.1, 7.8],
  [-51.2, -2.2],
  [-58.5, -21.9],
  [-78, -16.4],
  [-80.6, -20.6],
  [-41, -43.2],
  [-39.1, -40.5],
  [-21.1, -54.7],
];

const area = (p) =>
  p.reduce((sum, a, i) => {
    const b = p[(i + 1) % p.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0);
/** Same outline, ordered so that wallFace() looks out. */
const ring = (p) => (area(p) > 0 ? p.toReversed() : p);
const pane = (out, slot, F, u0, u1, y0, y1, color, d = 0) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Flat polygon with any outline, cut into triangles from its convex corners. */
function flat(out, slot, outline, y, color) {
  const p = ring(outline).slice();
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  while (p.length > 2) {
    const i = p.findIndex((b, k) => {
      const a = p[(k + p.length - 1) % p.length],
        c = p[(k + 1) % p.length];
      if (turn(a, b, c) >= 0) return false;
      return !p.some(
        (q) =>
          ![a, b, c].includes(q) && turn(a, b, q) <= 0 && turn(b, c, q) <= 0 && turn(c, a, q) <= 0,
      );
    });
    if (i < 0) throw new Error('The outline crosses itself');
    const corners = [p[(i + p.length - 1) % p.length], p[i], p[(i + 1) % p.length]];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      corners.map(([x, z]) => [x, y, z]),
      [0, 1, 0],
      corners,
      color,
    );
    p.splice(i, 1);
  }
}

/** White floor bands: every third runs the full width, the others stop short. */
function bands(out, F, y0, y1, tier, from, to) {
  const w = F.length,
    count = Math.floor((y1 - y0) / FLOOR);
  for (let i = 0; i < count; i++) {
    const full = i % 3 === 0;
    if (!full && tier === 0) continue;
    const y = y0 + i * FLOOR;
    pane(out, 'alloy', F, full ? 0.05 : w * from, full ? w - 0.05 : w * to, y, y + (tier ? 0.75 : 1.1), band, 0.05);
  }
}
/** Faint grid of the plain glass faces: a line at each floor and a few uprights. */
function grid(out, F, y0, y1, tier, color) {
  if (tier === 0) return;
  const w = F.length;
  for (let y = y0; y < y1 - 1; y += FLOOR * (tier === 1 ? 3 : 1))
    pane(out, 'alloy', F, 0.05, w - 0.05, y, y + (tier === 1 ? 0.45 : 0.24), color, 0.04);
  if (tier < 2) return;
  const n = Math.max(1, Math.round(w / 2.4));
  for (let i = 1; i < n; i++) pane(out, 'blue', F, (w * i) / n - 0.05, (w * i) / n + 0.05, y0, y1, night, 0.08);
}
/** Open balconies: a dark recess with a pale slab edge at every floor. */
function balconies(out, F, u0, u1, y0, y1, tier) {
  pane(out, 'base', F, u0, u1, y0 - FLOOR, y1, shade, 0.03);
  const every = [9, 3, 1][tier];
  for (let i = 0; y0 + i * FLOOR < y1 - 1; i += every) {
    const y = y0 + i * FLOOR;
    if (tier === 2) fbox(out, 'base', F, u0 + 0.05, u1 - 0.05, y, y + 0.62, 0.03, 1.1, slab, { bottom: true });
    else pane(out, 'base', F, u0, u1, y, y + (tier ? 1.1 : 1.6), slab, 0.08);
  }
}

function shoulder(out, outline, top, tier) {
  const p = ring(outline);
  // The first three sides of the outline are open; the others lie in the main tower.
  const turned = p[0] !== outline[0];
  [0, 1, 2].forEach((i) => {
    const F = wallFace(...(turned ? [outline[i + 1], outline[i]] : [outline[i], outline[i + 1]]));
    const wide = F.length > 22,
      side = !wide;
    pane(out, 'blue', F, 0, F.length, FOOT - 0.5, top, wide ? deep : dusk);
    if (wide) bands(out, F, FOOT + 3, top - 1, tier, 0.2, 0.78);
    else if (side) {
      // The inner half next to the tower opens in balconies, the outer half is glass.
      const near = Math.hypot(...F.P(0, 0).filter((_, k) => k !== 1)) < Math.hypot(...F.P(F.length, 0).filter((_, k) => k !== 1));
      const [u0, u1] = near ? [0.1, F.length * 0.52] : [F.length * 0.48, F.length - 0.1];
      balconies(out, F, u0, u1, FOOT + 3, top - 0.8, tier);
      const [v0, v1] = near ? [u1, F.length - 0.05] : [0.05, u0];
      for (let y = FOOT + 3; tier && y < top - 2; y += FLOOR * 3)
        pane(out, 'alloy', F, v0, v1, y, y + 0.75, band, 0.05);
    }
    pane(out, 'alloy', F, 0, F.length, top - 0.5, top + 0.5, band, 0.06);
  });
  flat(out, 'base', p, top, roof);
}

function tower(out, tier) {
  const p = ring(main);
  p.forEach((a, i) => {
    const F = wallFace(a, p[(i + 1) % p.length]),
      w = F.length;
    // The two long slanted sides carry the crown; everything else is blue to the blade's top.
    const front = w > 19 && Math.abs(F.normal[1]) > 0.7;
    if (front) {
      pane(out, 'blue', F, 0, w, FOOT - 0.5, GOLD - 1.9, deep);
      pane(out, 'base', F, 0, w, GOLD - 1.9, GOLD, shade);
      const north = F.normal[1] > 0;
      bands(out, F, FOOT + 3, GOLD - 2, tier, north ? 0.02 : 0.16, north ? 0.84 : 0.98);
      crownFace(out, F, 0, w, GOLD, BLUE_TOP, tier);
      return;
    }
    const long = w > 19,
      end = w < 4;
    pane(out, 'blue', F, 0, w, FOOT - 0.5, end ? GOLD - 1.9 : BLUE_TOP, long ? sky : end ? deep : dusk);
    if (end) {
      pane(out, 'gold', F, 0, w, GOLD - 1.9, TOP, gold);
      if (w > 2) for (let y = FOOT + 3; y < GOLD - 4; y += FLOOR * 3) pane(out, 'alloy', F, 0, w, y, y + (tier ? 0.75 : 1.1), band, 0.05);
    } else if (long) bands(out, F, FOOT + 3, BLUE_TOP - 3, tier, 0.06, 0.99);
    else grid(out, F, FOOT + 3, BLUE_TOP, tier, rgb('4d6883'));
    if (long) {
      // Open terrace of the viewing floor at the south end of the blade.
      const near = F.P(0, 0)[2] < F.P(w, 0)[2];
      const [u0, u1] = near ? [0.2, w * 0.36] : [w * 0.64, w - 0.2];
      if (tier) pane(out, 'base', F, u0, u1, 281, 284.4, shade, 0.09);
    }
  });
  flat(out, 'base', p, BLUE_TOP, roof);
}
function crownFace(out, F, u0, u1, y0, y1, tier) {
  pane(out, 'gold', F, u0, u1, y0, y1, gold);
  if (tier === 0) return;
  for (let y = y0 + FLOOR; y < y1 - 1; y += FLOOR) pane(out, 'gold', F, u0, u1, y, y + 0.22, goldLine, 0.04);
  if (tier < 2) return;
  const n = Math.round((u1 - u0) / 1.6);
  for (let i = 1; i < n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    pane(out, 'gold', F, u - 0.05, u + 0.05, y0, y1, goldLine, 0.08);
  }
}

function crown(out, tier) {
  // Each gold box sails past the blue wall at one end.
  for (const corners of [
    [[13.3, -19.9], [21.2, -15.2], [19.2, -12.1]],
    [[0.9, -1.9], [-3.7, -4.8], [-2.9, -6.7]],
  ]) {
    const wing = ring(plan(corners));
    wing.forEach((a, i) => {
      const F = wallFace(a, wing[(i + 1) % 3]);
      if (Math.abs(F.normal[1]) > 0.7 || F.length < 5) crownFace(out, F, 0, F.length, GOLD, BLUE_TOP, F.length > 5 ? tier : 0);
    });
    for (const [y, up] of [[GOLD, false], [BLUE_TOP, true]]) {
      const q = up ? wing : wing.toReversed();
      out.addTriangle('base', 'palette:#ffffff', q.map(([x, z]) => [x, y, z]), [0, up ? 1 : -1, 0], q, shade);
    }
  }
  // Both gold boxes stand above the blades.
  for (const box of [
    [[-3.2, -29.8], [21.2, -15.2], [17.7, -9.8], [-6.4, -25]],
    [[-3.7, -4.8], [20.6, 10.8], [23.6, 5], [-0.6, -10.3]],
  ]) {
    const p = ring(plan(box));
    p.forEach((a, i) => {
      const F = wallFace(a, p[(i + 1) % 4]);
      // The outer long side continues the crown face below it.
      const outer = Math.abs(F.normal[1]) > 0.5 && F.normal[1] * F.P(0, 0)[2] > 0;
      crownFace(out, F, 0, F.length, BLUE_TOP, TOP, outer ? tier : 0);
    });
    flat(out, 'base', p, TOP, roof);
  }
  for (const south of [false, true]) finAndStripe(out, tier, south);
  // Plant on the roof between the two gold boxes.
  if (tier) abox(out, 'base', [-15, BLUE_TOP - 0.1, 2], [-8, 293.5, 7], roof);
}

/** Leaning blue fin with a white edge through the gold, and the red stripe; the south side repeats it. */
function finAndStripe(out, tier, south) {
  // The plan is point-symmetric about (7.1, -10.9) in the map frame.
  const spot = ([e, z]) => plan([south ? [14.2 - e, -21.8 - z] : [e, z]])[0];
  const [a, b, tip0, tip1] = [[13.3, -19.9], [19.2, -12.1], [20.6, -20.4], [15.7, -22]].map(spot);
  const y0 = south ? 170 : 200,
    y1 = 288;
  const at = ([x, z], y) => [x, y, z];
  quad4(out, 'blue', at(a, y0), at(tip0, y0), at(tip1, y1), at(a, y1), dusk);
  quad4(out, 'blue', at(tip0, y0), at(b, y0), at(b, y1), at(tip1, y1), sky);
  out.addTriangle('base', 'palette:#ffffff', [at(a, y1), at(b, y1), at(tip1, y1)], [0, 1, 0], [a, b, tip1], roof);
  const s = south ? -1 : 1;
  const edge = (t, side) => [
    tip0[0] + (tip1[0] - tip0[0]) * t + side * 0.5 * s,
    y0 + (y1 + 0.6 - y0) * t,
    tip0[1] + (tip1[1] - tip0[1]) * t + 0.12 * s,
  ];
  quad4(out, 'alloy', edge(0, -1), edge(0, 1), edge(1, 1), edge(1, -1), band);
  if (tier)
    for (let y = y0 + 3; y < GOLD - 1; y += FLOOR * (tier === 1 ? 3 : 1)) {
      const t = (y - y0) / (y1 - y0),
        tip = [0, 1].map((k) => tip0[k] + (tip1[k] - tip0[k]) * t);
      const one = wallFace(tip, b);
      const F = one.normal[0] * s < 0 ? one : wallFace(b, tip);
      pane(out, 'alloy', F, 0.1, F.length - 0.1, y, y + 0.7, band, 0.12);
    }
  const p = ring(main);
  const F = p
    .map((v, i) => wallFace(v, p[(i + 1) % p.length]))
    .find((f) => f.length > 19 && f.normal[1] * s > 0.7);
  // 8.9 m from the free end of the face, on either side.
  const u = F.length - 9.6;
  fbox(out, 'alloy', F, u, u + 1.4, 253, 271, 0.02, 0.7, red, { bottom: true });
}

function lower(out, tier) {
  const p = ring(podium);
  p.forEach((a, i) => {
    const F = wallFace(a, p[(i + 1) % p.length]),
      w = F.length;
    pane(out, 'base', F, 0, w, -8, FOOT, stone);
    if (w < 9) return;
    pane(out, 'blue', F, 0.8, w - 0.8, 0.6, 5.2, night, 0.05);
    if (tier) for (const y of [8, 12, 16]) pane(out, 'blue', F, 0.8, w - 0.8, y, y + 2.3, dusk, 0.05);
    if (tier) for (const y of [6, 10.6, 14.6, 19]) pane(out, 'alloy', F, 0, w, y, y + 0.7, band, 0.07);
    if (tier < 2) return;
    const n = Math.round(w / 4);
    for (let k = 1; k < n; k++) pane(out, 'base', F, (w * k) / n - 0.15, (w * k) / n + 0.15, 0, FOOT, stone, 0.1);
  });
  flat(out, 'base', p, FOOT, roof);
}

function build(out, tier) {
  lower(out, tier);
  shoulder(out, eastShoulder, 207, tier);
  shoulder(out, westShoulder, 177, tier);
  tower(out, tier);
  crown(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = buildStreet;
