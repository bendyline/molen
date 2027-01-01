/**
 * Shedd Aquarium, Chicago: the octagon of 1930 in white marble, with its Doric portico and gabled nave to the
 * west, the ribbed skylights of its arms and the eight-sided lantern with a glazed roof and finial over the rotunda; the
 * Oceanarium of 1991 on the lake side, a curved wall of thirteen glass bays under a white fascia with four
 * sawtooth skylight steps behind it; the white block to the south-east with two rows of windows; the terraces and
 * stairs in front; and the curved lakewalk with its wave wall, lower ledge and sheet piling, which is the edge of the land.
 *
 * Frame (footprint.json): the origin is the middle of the lantern, +X runs east to the lake and +Z south, both turned 1.25
 * degrees counterclockwise. Y = 0 is the plaza before the stairs, 185.8 m above the sea; the lake lies at about -9.9.
 * Plan lines are the mapped outline; heights, terraces and the lakewalk come from the 2017 lidar survey named in the
 * sources. The lake front is an arc of 70 m round (42.8, 0.3), the skylight steps are arcs round (-2.5, 0.3).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.7 },
  white: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.75 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.1 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
};

/** A tint that shows as `hex` once the surface's texture, `mean` on average, has multiplied it. */
const shows = (hex, mean) => rgb(hex).map((v, i) => Math.min(1, v / mean[i]));
const inMarble = (hex) => shows(hex, [0.92, 0.92, 0.92]);
const inWhite = (hex) => shows(hex, [0.91, 0.91, 0.91]);
const inConcrete = (hex) => shows(hex, [0.71, 0.71, 0.68]);

const STONE = inMarble('d6d3cc'),
  STONE2 = inMarble('cbc8c1'),
  CARVED = inMarble('dedbd4');
const PANEL = inWhite('d9dcdd'),
  PANEL2 = inWhite('c6cacc'),
  PIER = inWhite('e2e4e4'),
  CANVAS = inWhite('e6e8e8');
const ROOF = rgb('c3c6c6'),
  ROOF2 = rgb('d2d4d3'),
  ROOF3 = rgb('aeb2b3'),
  UNIT = rgb('9da2a4'),
  COPPER = rgb('5f8486'),
  RIB = rgb('9aaeab'),
  BROWN = rgb('77706a');
const PAVING = inConcrete('b3aca0'),
  WALK = inConcrete('b9b1a3'),
  WAVE = inConcrete('aaa294'),
  LEDGE = inConcrete('a49a8b'),
  PARAPET = inConcrete('beb9ae');
const GLASS = rgb('1d3a40'),
  GLASS2 = rgb('244a50'),
  SKYLIGHT = rgb('74909c'),
  CLEAR = rgb('27363b'),
  WATER = rgb('6d8f94');
const PILE = rgb('4c3a30'),
  PILE2 = rgb('5c483b'),
  TEAL = rgb('3f7f82'),
  BRONZE = rgb('4a3f33'),
  LETTER = rgb('4d4a45'),
  HEDGE = rgb('4a6038'),
  STATUE = rgb('6b6153');

const TAU = Math.PI * 2,
  RAD = Math.PI / 180;
/** The lake front and the skylight steps. */
const LAKE = [42.81, 0.26],
  STEPS = [-2.5, 0.29];
const on = ([cx, cz], r, a, y) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];

/** A skin between two polylines: `a` inner or upper, `b` outer or lower, both in the order of growing angle round the origin. */
function skin(out, slot, a, b, color) {
  for (let i = 0; i + 1 < a.length; i++) {
    const [p, q, r, s] = [a[i], a[i + 1], b[i + 1], b[i]];
    const c = Array.isArray(color[0]) ? color[i % color.length] : color;
    const flat = Math.abs((q[1] - p[1]) * (r[0] - p[0]) - (r[1] - p[1]) * (q[0] - p[0])) < 1e-6 && p[1] === q[1] && r[1] === s[1];
    if (flat) quad4(out, slot, p, q, r, s, c);
    else {
      tri(out, slot, p, q, r, c);
      tri(out, slot, p, r, s, c);
    }
  }
}

/** A ring moved `d` metres inwards. */
function inset(ring, d) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    const n = (s, t) => {
      const l = Math.hypot(t[0] - s[0], t[1] - s[1]);
      return [-(t[1] - s[1]) / l, (t[0] - s[0]) / l];
    };
    const [m, k] = [n(a, p), n(p, b)];
    const f = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] - (d * (m[0] + k[0])) / f, p[1] - (d * (m[1] + k[1])) / f];
  });
}

/** Walls, a roof below the wall top and the parapet round it. */
function block(out, slot, ring, y0, roofY, top, color, { roof = ROOF, thick = 0.8, roofSlot = 'roof' } = {}) {
  const inner = inset(ring, thick);
  extrude(out, slot, ring, y0, top, color, { holes: [inner] });
  extrude(out, roofSlot, inset(ring, thick - 0.05), roofY - 0.4, roofY, roof);
}

const OCTAGON = [
  [24.9, 39.2], [25.1, 45], [-24.9, 45.2], [-24.9, 39.2], [-39.1, 24.9], [-45.4, 25], [-45.4, -25.4],
  [-39, -25.6], [-25.2, -39.5], [-25.1, -45.5], [25.2, -45.5], [25.2, -39], [38.7, -24.8], [45.4, -24.7], [45.2, 25.4], [39, 25.5],
];
const EAST = [
  [57.3, -70], [65.1, -62.5], [72.1, -53.9], [51.2, -37.2], [57.9, -25.7], [62.2, -9.2], [63, 3.1], [61, 16.8], [55.1, 31.6], [50.7, 38.6],
  [45.5, 44.5], [37.3, 51.5], [30, 46.5], [24.6, 45], [24.6, 39], [38.6, 25], [44.8, 25], [44.8, -24.4], [38.6, -24.4], [24.6, -39], [25, -44.8],
  [33.6, -44.8], [38.2, -50.6], [43, -58.7], [50.3, -64.8],
];
const SOUTHEAST = [
  [42.7, 59.1], [37.3, 51.5], [45.5, 44.5], [50.7, 38.6], [72.1, 55.1], [66.4, 62.1], [60, 68.2], [56.7, 70.3], [51.3, 63.5], [49.7, 64.6], [44.5, 57.8],
];
const ROOF_Y = 11.2,
  WALL_Y = 12.1;

/** Windows of `w` by `h` metres in a wall, at the given distances from the middle, as seen from outside. */
function windows(out, a, b, at, y, w, h, detail, { glass = CLEAR, frameSlot = 'marble', frame = STONE2, mullions = 1 } = {}) {
  const F = wallFace(a, b);
  for (const u of at) {
    if (detail < 2) fbox(out, 'glass', F, F.length / 2 + u - w / 2, F.length / 2 + u + w / 2, y, y + h, -0.1, 0.12, glass, { bottom: true });
    else opening(out, F, F.length / 2 + u, y, w, h, { glass, frame, frameSlot, frameWidth: 0.18, frameDepth: 0.14, sill: detail > 2, mullions: detail > 2 ? mullions : 0, transoms: 0, mullionColor: BRONZE, d: 0.06 });
  }
}

const row = (n, step) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step);

function octagon(out, detail) {
  block(out, 'marble', OCTAGON, -5.5, ROOF_Y, WALL_Y, STONE, { roof: ROOF });
  const ring = outwardRing(OCTAGON);
  const side = (a, b) => ring.findIndex((p, i) => Math.hypot(p[0] - a[0], p[1] - a[1]) < 0.1 && Math.hypot(ring[(i + 1) % ring.length][0] - b[0], ring[(i + 1) % ring.length][1] - b[1]) < 0.1) >= 0 ? [a, b] : [b, a];
  if (detail > 0) {
    // A cornice course and the plinth.
    const outer = inset(ring, -0.28);
    extrude(out, 'marble', outer, WALL_Y - 1.5, WALL_Y - 1.15, CARVED, { holes: [inset(ring, 0.2)], bottom: true });
    if (detail > 1) {
      extrude(out, 'marble', inset(ring, -0.2), WALL_Y - 0.25, WALL_Y + 0.12, CARVED, { holes: [inset(ring, 0.9)], bottom: true });
      extrude(out, 'marble', inset(ring, -0.3), -5.5, 1.1, STONE2, { holes: [inset(ring, 0.3)] });
    }
    // The west front beside the portico, and the slanting and flat sides.
    const [sw, nw] = [side(OCTAGON[3], OCTAGON[4]), side(OCTAGON[7], OCTAGON[8])];
    for (const [a, b] of [[[-45.4, 11], [-45.4, 25]], [[-45.4, -25.4], [-45.4, -11]]]) windows(out, a, b, row(3, 4.2), 4.3, 1.5, 3.5, detail);
    for (const [a, b] of [sw, nw]) windows(out, a, b, row(4, 4.3), 4.3, 1.5, 3.5, detail);
    windows(out, ...side(OCTAGON[1], OCTAGON[2]), row(5, 7.6), 4.3, 1.5, 3.5, detail);
    windows(out, ...side(OCTAGON[9], OCTAGON[10]), row(5, 7.6), 4.3, 1.5, 3.5, detail);
  }
  // The cresting of small leaves along the wall.
  if (detail > 2)
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      const n = Math.round(F.length / 1.15);
      if (F.length > 3) for (let k = 0; k < n; k++) fbox(out, 'marble', F, ((k + 0.22) / n) * F.length, ((k + 0.78) / n) * F.length, WALL_Y + 0.12, WALL_Y + 0.5, -0.3, 0.1, CARVED);
    }
  if (detail === 0) return;
  // Skylights: two long ridges on the north, south and east arms.
  const lights = (a, b, width) => {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    fbox(out, 'roof', F, 0, L, ROOF_Y - 0.2, ROOF_Y + 0.7, -width / 2, width / 2, ROOF2);
    gableRoof(out, 'roof', a, b, width, ROOF_Y + 0.7, ROOF_Y + 1.9, ROOF2, { overhang: 0.25, endSlot: 'roof', endColor: ROOF2 });
    if (detail > 1) {
      const n = Math.round(L / 3.2);
      for (let i = 0; i < n; i++)
        for (const s of [1, -1]) {
          const u0 = ((i + 0.16) / n) * L,
            u1 = ((i + 0.84) / n) * L,
            at = (u, d) => F.P(u, ROOF_Y + 1.98 - (1.2 * d) / (width / 2), s * d);
          const q = [at(u0, width * 0.4), at(u1, width * 0.4), at(u1, width * 0.12), at(u0, width * 0.12)];
          quad4(out, 'glass', ...(s > 0 ? q : q.reverse()), SKYLIGHT);
        }
    }
  };
  for (const x of [-13.5, 5]) {
    lights([x, -42], [x, -16], 7.4);
    lights([x, 16], [x, 42], 7.4);
  }
  lights([16, -8.5], [41, -8.5], 7);
  lights([16, 8.5], [41, 8.5], 7);
  // Plant on the roof.
  for (const [x, z, w, d, h] of [[24, -22, 11, 4, 4.1], [26, 21, 13, 5, 4.3], [-28, 19, 5, 9, 1.6], [-29, -21, 7, 5, 1.4], [31, -13.4, 6, 1.8, 1.1], [18, 27, 5, 6, 1.5], [18, -31, 4, 6, 1.4], [49, -14, 5, 3, 1.9], [51, 14, 5, 3, 1.9]])
    abox(out, 'roof', [x - w / 2, ROOF_Y - 0.1, z - d / 2], [x + w / 2, ROOF_Y + h, z + d / 2], UNIT);
}

/** The gabled hall behind the portico, and the portico in its west end. */
function nave(out, detail) {
  const [EAVE, RIDGE, FLOOR] = [17.1, 20.1, 5];
  const HEAD = 14.75;
  const back = detail > 0 ? -44.9 : -48.1;
  // Walls from the roof deck up; the south and north walls stand free above it.
  abox(out, 'marble', [back, FLOOR - 6, -11.05], [-11.5, EAVE, 11.05], STONE, { bottom: false });
  gableRoof(out, 'roof', [-47.9, 0], [-11.6, 0], 22.1, EAVE + 0.4, RIDGE + 0.35, ROOF2, { overhang: 0.7, endSlot: 'marble', endColor: STONE2 });
  if (detail > 0) {
    for (const s of [1, -1]) {
      const F = s > 0 ? facade([-48.1, 11.05], [1, 0]) : facade([-11.6, -11.05], [-1, 0]);
      const u = s > 0 ? (x) => x + 48.1 : (x) => -11.6 - x;
      const [e0, e1] = [u(-48.4), u(-11.6)].sort((a, b) => a - b);
      fbox(out, 'marble', F, e0, e1, EAVE - 0.75, EAVE + 0.12, -0.3, 0.55, CARVED, { bottom: true });
      if (detail > 1) for (const x of [-36, -31, -26]) opening(out, F, u(x), 13.4, 2.6, 1.7, { glass: CLEAR, frame: STONE2, frameSlot: 'marble', frameWidth: 0.16, frameDepth: 0.12, sill: false, d: 0.06 });
    }
    if (detail > 2) for (let i = 0; i < 24; i++) abox(out, 'marble', [-46.5 + i * 1.42, RIDGE + 0.3, -0.16], [-45.85 + i * 1.42, RIDGE + 0.85, 0.16], CARVED);
    if (detail > 1) for (const x of [-38, -29, -20]) for (const s of [1, -1]) {
      const y = (z) => RIDGE + 0.43 - ((RIDGE - EAVE - 0.05) * Math.abs(z)) / 11.05;
      const q = [[x - 0.1, y(10.4), s * 10.4], [x + 0.1, y(10.4), s * 10.4], [x + 0.1, y(0.6), s * 0.6], [x - 0.1, y(0.6), s * 0.6]];
      quad4(out, 'roof', ...(s > 0 ? q : q.reverse()), UNIT);
    }
  }
  if (detail === 0) {
    const F = facade([-48.1, -11.05], [0, 1]);
    fbox(out, 'glass', F, 2.6, 19.5, FLOOR, HEAD, -0.2, 0.14, BRONZE, { bottom: true });
    return;
  }
  // The portico: two broad piers, four fluted columns, entablature, pediment and the bronze and glass wall behind.
  const F = facade([-48.1, -11.05], [0, 1]),
    W = 22.1;
  fbox(out, 'marble', F, 0, W, FLOOR - 6, FLOOR, -3.4, 0, STONE2);
  for (const u of [0, W - 2.5]) {
    fbox(out, 'marble', F, u, u + 2.5, FLOOR, HEAD, -3.4, 0, STONE);
    if (detail > 1) fbox(out, 'marble', F, u - 0.14, u + 2.64, HEAD - 0.55, HEAD, -3.4, 0.16, CARVED, { bottom: true });
  }
  fbox(out, 'marble', F, -0.02, W + 0.02, HEAD, EAVE - 0.6, -3.4, 0.05, STONE, { bottom: true });
  fbox(out, 'marble', F, -0.45, W + 0.45, EAVE - 0.6, EAVE + 0.05, -3.4, 0.6, CARVED, { bottom: true });
  if (detail > 1) {
    fbox(out, 'marble', F, 0.1, W - 0.1, HEAD + 0.85, HEAD + 1.02, 0, 0.18, CARVED, { bottom: true });
    // The name over the door, one block a word.
    for (const [a, b] of [[6.1, 7.9], [8.35, 8.8], [9.2, 11.4], [11.9, 15.9]]) {
      const n = detail > 2 ? Math.max(1, Math.round((b - a) / 0.55)) : 1;
      for (let i = 0; i < n; i++) fbox(out, 'dark', F, a + ((b - a) * i) / n, a + ((b - a) * (i + (n > 1 ? 0.68 : 1))) / n, HEAD + 1.3, HEAD + 1.85, 0.05, 0.11, LETTER, { bottom: true });
    }
    if (detail > 2) for (const u of [1.3, 5.1, 17, 20.8]) lathe2(out, F, u, HEAD + 1.58, 0.52, 0.05, 0.14, CARVED, 12);
  }
  const slope = (d, y0, y1, h) => {
    // One raking cornice: a beam from the eave to the ridge.
    for (const [ua, ub] of [[-0.75, W / 2], [W + 0.75, W / 2]]) {
      const p = (u, y, e) => F.P(u, y, e);
      const [l, r] = ua < ub ? [[ua, y0], [ub, y1]] : [[ub, y1], [ua, y0]];
      const q = (pt, dy, e) => p(pt[0], pt[1] + dy, e);
      quad4(out, 'marble', q(l, -h, d), q(r, -h, d), q(r, 0, d), q(l, 0, d), CARVED);
      quad4(out, 'marble', q(l, -h, -0.4), q(r, -h, -0.4), q(r, -h, d), q(l, -h, d), CARVED);
      quad4(out, 'marble', q(l, 0, d), q(r, 0, d), q(r, 0, -0.4), q(l, 0, -0.4), CARVED);
      quad4(out, 'marble', q(r, -h, -0.4), q(l, -h, -0.4), q(l, 0, -0.4), q(r, 0, -0.4), CARVED);
      const low = ua < ub ? l : r;
      const ends = [q(low, -h, -0.4), q(low, -h, d), q(low, 0, d), q(low, 0, -0.4)];
      quad4(out, 'marble', ...(ua < ub ? ends : ends.reverse()), CARVED);
    }
  };
  tri(out, 'marble', F.P(0.2, EAVE, 0.02), F.P(W - 0.2, EAVE, 0.02), F.P(W / 2, RIDGE + 0.1, 0.02), STONE);
  slope(0.62, EAVE + 0.3, RIDGE + 0.62, 0.55);
  if (detail > 1) {
    lathe2(out, F, W / 2, EAVE + 1.35, 0.95, 0.02, 0.2, CARVED, detail > 2 ? 20 : 10);
    // Leaves at the peak and the corners.
    fbox(out, 'marble', F, W / 2 - 0.7, W / 2 + 0.7, RIDGE + 0.45, RIDGE + 0.95, -0.35, 0.5, CARVED);
    fbox(out, 'marble', F, W / 2 - 0.5, W / 2 + 0.5, RIDGE + 0.9, RIDGE + 1.75, -0.2, 0.3, CARVED);
    for (const u of [-0.7, W - 0.1]) fbox(out, 'marble', F, u, u + 0.8, EAVE + 0.25, EAVE + 1.25, -0.4, 0.5, CARVED);
  }
  // Back wall of the porch.
  fbox(out, 'glass', F, 2.5, W - 2.5, FLOOR, HEAD, -3.35, -2.9, GLASS);
  if (detail > 1) {
    fbox(out, 'dark', F, 2.5, W - 2.5, FLOOR + 2.7, FLOOR + 3.1, -2.95, -2.75, BRONZE, { bottom: true });
    for (let i = 0; i <= 10; i++) fbox(out, 'dark', F, 2.5 + i * 1.69, 2.62 + i * 1.69, FLOOR, HEAD, -2.95, -2.78, BRONZE);
  }
  for (const u of [-5.77, -1.97, 1.97, 5.77]) column(out, F, W / 2 + u, FLOOR, HEAD, detail);
}

/** A round plate standing on a facade. */
function lathe2(out, F, u, y, r, d0, d1, color, n) {
  const p = (i, d) => F.P(u + r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU), d);
  for (let i = 0; i < n; i++) {
    quad4(out, 'marble', p(i, d0), p(i + 1, d0), p(i + 1, d1), p(i, d1), color);
    tri(out, 'marble', F.P(u, y, d1), p(i, d1), p(i + 1, d1), color);
  }
}

function column(out, F, u, y0, y1, detail) {
  const [x, , z] = F.P(u, 0, -0.95);
  const n = detail > 2 ? 20 : detail > 1 ? 12 : 6;
  lathe(out, 'marble', [x, z], [[y0, 0.86, 0.86], [y0 + 4, 0.8, 0.8], [y1 - 0.95, 0.68, 0.68]], n, STONE, { capTop: false });
  lathe(out, 'marble', [x, z], [[y1 - 0.95, 0.68, 0.68], [y1 - 0.5, 0.95, 0.95]], n, CARVED, { capTop: false });
  abox(out, 'marble', [x - 0.98, y1 - 0.5, z - 0.98], [x + 0.98, y1, z + 0.98], CARVED);
  // Flutes, as dark grooves on the lit half.
  if (detail > 2)
    for (let i = 0; i < 20; i++) {
      const a = ((i + 0.5) / 20) * TAU,
        [c, s] = [Math.cos(a), Math.sin(a)];
      const at = (y, r, k) => [x + r * c - k * s, y, z + r * s + k * c];
      quad4(out, 'marble', at(y0 + 0.1, 0.862, 0.045), at(y0 + 0.1, 0.862, -0.045), at(y1 - 1.05, 0.7, -0.035), at(y1 - 1.05, 0.7, 0.035), STONE2);
    }
}

/** The rotunda's lantern: eight plain marble walls, a cornice with cresting, a set-back glazed band, the roof and its finial. */
function lantern(out, detail) {
  const R = 12.35 / Math.cos(Math.PI / 8);
  const at = (r, y) => [y, r / Math.cos(Math.PI / 8), r / Math.cos(Math.PI / 8)];
  const turn = Math.PI / 8;
  if (detail === 0) {
    lathe(out, 'marble', [0, 0], [[ROOF_Y - 0.5, R, R], at(12.35, 26.4)], 8, STONE, { rotation: turn });
    lathe(out, 'roof', [0, 0], [at(12.1, 26.4), at(12.1, 27.1), at(0.9, 31.2), [33.6, 0, 0]], 8, COPPER, { rotation: turn });
    return;
  }
  lathe(out, 'marble', [0, 0], [at(12.6, ROOF_Y - 0.5), at(12.6, 13.4), at(12.35, 13.5), at(12.35, 23.9)], 8, STONE, { rotation: turn, capTop: false });
  lathe(out, 'marble', [0, 0], [at(12.55, 23.9), at(12.55, 24.4), at(12.4, 24.45), at(12.4, 25.2), at(13.05, 25.5), at(13.05, 26.05), at(11.9, 26.1)], 8, CARVED, { rotation: turn });
  lathe(out, 'dark', [0, 0], [at(11.6, 26.1), at(11.6, 26.9)], 8, BRONZE, { rotation: turn, capTop: false });
  const eave = [12.45, 26.85],
    peak = [1, 31.1];
  const roofY = (r) => peak[1] + ((eave[1] - peak[1]) * (r - peak[0])) / (eave[0] - peak[0]);
  lathe(out, 'roof', [0, 0], [at(eave[0], eave[1] - 0.45), at(eave[0], eave[1]), at(peak[0], peak[1])], 8, COPPER, { rotation: turn, capBottom: true });
  for (let i = 0; i < 8; i++) {
    const a = turn + (i / 8) * TAU,
      b = turn + ((i + 1) / 8) * TAU,
      k = 1 / Math.cos(Math.PI / 8);
    const p = (r, t, up) => {
      const [x0, z0] = [r * k * Math.cos(a), r * k * Math.sin(a)],
        [x1, z1] = [r * k * Math.cos(b), r * k * Math.sin(b)];
      return [x0 + (x1 - x0) * t, roofY(r) + up, z0 + (z1 - z0) * t];
    };
    // The hip, and the ribs between the panes.
    const h = (r, w, up) => [r * k * Math.cos(a) - w * Math.sin(a), roofY(r) + up, r * k * Math.sin(a) + w * Math.cos(a)];
    const [A, B, C, D] = [h(12.5, 0.18, 0), h(12.5, -0.18, 0), h(1, -0.12, 0), h(1, 0.12, 0)];
    const lift = (v, d) => [v[0], v[1] + d, v[2]];
    quad4(out, 'roof', lift(A, 0.3), lift(B, 0.3), lift(C, 0.3), lift(D, 0.3), RIB);
    quad4(out, 'roof', lift(B, -0.1), lift(C, -0.1), lift(C, 0.3), lift(B, 0.3), RIB);
    quad4(out, 'roof', lift(D, -0.1), lift(A, -0.1), lift(A, 0.3), lift(D, 0.3), RIB);
    quad4(out, 'roof', lift(A, -0.1), lift(B, -0.1), lift(B, 0.3), lift(A, 0.3), RIB);
    if (detail > 1) {
      // Panes: a paler band by the eave, and ribs that run up the slope.
      const n = 6;
      for (let j = 1; j < n; j++) {
        const t = j / n,
          top = Math.max(1.6, 12.45 * Math.abs(2 * t - 1) + 0.5);
        const w = 0.075 / (12.5 * k * 2 * Math.sin(Math.PI / 8));
        const m = (r, dt, up) => {
          // The rib keeps square to the eave: its place along the side is measured at the eave.
          const mid = 0.5 + ((t + dt - 0.5) * 12.45) / r;
          return p(r, Math.min(1, Math.max(0, mid)), up);
        };
        quad4(out, 'roof', m(12.3, w, 0.14), m(12.3, -w, 0.14), m(top, -w, 0.14), m(top, w, 0.14), RIB);
      }
      for (const r of [9.2, 5.6]) quad4(out, 'roof', p(r + 0.08, 0.985, 0.12), p(r + 0.08, 0.015, 0.12), p(r - 0.08, 0.015, 0.12), p(r - 0.08, 0.985, 0.12), RIB);
    }
    if (detail > 2) {
      const F = wallFace([12.95 * k * Math.cos(b), 12.95 * k * Math.sin(b)], [12.95 * k * Math.cos(a), 12.95 * k * Math.sin(a)]);
      const n = 9;
      for (let j = 0; j < n; j++) fbox(out, 'marble', F, ((j + 0.25) / n) * F.length, ((j + 0.75) / n) * F.length, 26.03, 26.45, -0.3, 0.05, CARVED);
    }
  }
  // The south wall carries the name.
  if (detail > 1) {
    const F = facade([-12.6 * Math.tan(Math.PI / 8), 12.35], [1, 0]);
    for (const [y, a, b, n] of [[21, 3.6, 6.8, 5], [19.7, 2.6, 7.8, 8]])
      for (let i = 0; i < n; i++) fbox(out, 'dark', F, a + ((b - a) * i) / n, a + ((b - a) * (i + 0.66)) / n, y, y + 0.85, 0, 0.12, LETTER, { bottom: true });
  }
  const s = detail > 2 ? 12 : 8;
  lathe(out, 'dark', [0, 0], [[30.9, 1.15, 1.15], [31.3, 1.2, 1.2], [31.5, 0.75, 0.75], [32.1, 0.85, 0.85], [32.4, 0.4, 0.4], [32.8, 0.5, 0.5], [33.1, 0.14, 0.14], [34.2, 0.03, 0.03]], s, BRONZE);
}

/** The Oceanarium: thirteen bays of glass to the lake, the white fascia, the flat rim and the four skylight steps. */
function oceanarium(out, detail) {
  const [A0, A1] = [-58.4 * RAD, 58.9 * RAD];
  const BAYS = 13,
    per = [1, 1, 2, 4][detail];
  const n = detail === 0 ? 8 : BAYS * per;
  const arc = (r, y, from = A0, to = A1, m = n) => Array.from({ length: m + 1 }, (_, i) => on(LAKE, r, from + ((to - from) * i) / m, y));
  const [FOOT, SILL, HEAD, TOP] = [-6.5, -3.3, 7.3, 10.25];
  skin(out, 'concrete', arc(69.9, SILL), arc(69.9, FOOT), PARAPET);
  if (detail > 0) skin(out, 'concrete', arc(69.2, SILL), arc(69.9, SILL), PARAPET);
  skin(out, 'glass', arc(69.3, HEAD), arc(69.3, SILL), detail > 0 ? [GLASS] : GLASS);
  if (detail > 0) skin(out, 'white', arc(70.35, HEAD).reverse(), arc(69.2, HEAD).reverse(), PANEL2);
  skin(out, 'white', arc(70.35, TOP), arc(70.35, HEAD), PANEL);
  skin(out, 'white', arc(69.5, TOP), arc(70.35, TOP), PIER);
  if (detail > 1) {
    skin(out, 'white', arc(70.5, HEAD + 0.35), arc(70.5, HEAD - 0.05), PIER);
    skin(out, 'white', arc(70.3, HEAD + 0.35), arc(70.5, HEAD + 0.35), PIER);
    skin(out, 'white', arc(70.5, HEAD - 0.05).reverse(), arc(70.3, HEAD - 0.05).reverse(), PANEL2);
  }
  const step = (A1 - A0) / BAYS;
  for (let i = 0; i <= BAYS && detail > 0; i++) {
    const a = A0 + step * i;
    const [x, , z] = on(LAKE, 69.95, a, 0);
    if (detail > 1) lathe(out, 'white', [x, z], [[FOOT, 0.42, 0.42], [HEAD, 0.42, 0.42]], detail > 2 ? 12 : 8, PIER, { capTop: false });
    else {
      const F = facade([x, z], [Math.sin(a), -Math.cos(a)]);
      fbox(out, 'white', F, -0.45, 0.45, SILL - 1, HEAD, -0.6, 0.35, PIER);
    }
  }
  if (detail > 1) {
    // Transoms, lights and the panel joints of the fascia.
    for (const k of detail > 2 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]) {
      const y = SILL + ((HEAD - SILL) * k) / (detail > 2 ? 6 : 5);
      skin(out, 'dark', arc(69.42, y + 0.07), arc(69.42, y - 0.07), TEAL);
    }
    for (let i = 0; i < BAYS; i++) {
      for (const f of [0.25, 0.5, 0.75]) {
        const a = A0 + step * (i + f);
        const [x, , z] = on(LAKE, 69.3, a, 0);
        fbox(out, 'dark', facade([x, z], [Math.sin(a), -Math.cos(a)]), -0.06, 0.06, SILL, HEAD, -0.05, 0.14, TEAL);
      }
      if (detail > 2)
        for (const f of [0, 1 / 3, 2 / 3]) {
          const a = A0 + step * (i + f);
          const [x, , z] = on(LAKE, 70.32, a, 0);
          fbox(out, 'white', facade([x, z], [Math.sin(a), -Math.cos(a)]), -0.06, 0.06, HEAD + 0.36, TOP, -0.05, 0.1, PANEL2, { bottom: true });
        }
    }
  }
  // The flat ends against the neighbours.
  for (const [a, b] of [[[72, -53.8], [79.6, -59.4]], [[79.1, 60.2], [72, 55]]]) {
    const F = wallFace(...(Math.sign(a[1]) < 0 ? [b, a] : [b, a]));
    const G = F.normal[1] * Math.sign(a[1]) > 0 ? F : wallFace(a, b);
    fbox(out, 'white', G, 0, G.length, FOOT, TOP, -1, 0, PANEL);
  }
  // Skylight steps round the older centre, rising to the lake and dropping at each clerestory.
  const E = 34 * RAD,
    m = detail === 0 ? 5 : detail === 1 ? 8 : 24;
  const steps = [[64.2, 11.45, 76.3, 13.35], [76.3, 11.7, 85.3, 12.95], [85.3, 11.2, 93.8, 12.45], [93.8, 10.7, 102.6, 12]];
  const ring = (r, y) => Array.from({ length: m + 1 }, (_, i) => on(STEPS, r, -E + (2 * E * i) / m, y));
  // Rim roof between the last step and the arc of the front: joined ray by ray from the older centre.
  const rim = (a) => {
    const [dx, dz] = [LAKE[0] - STEPS[0], LAKE[1] - STEPS[1]];
    const b = dx * Math.cos(a) + dz * Math.sin(a);
    return on(STEPS, b + Math.sqrt(b ** 2 - (dx ** 2 + dz ** 2 - 69.9 ** 2)), a, TOP - 0.15);
  };
  const front = Array.from({ length: m + 1 }, (_, i) => rim(-E + (2 * E * i) / m));
  // Its two narrow ends beside the steps.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-35.6 * RAD, -E] : [E, 35.6 * RAD];
    skin(out, 'roof', [on(STEPS, 64, a, TOP - 0.15), on(STEPS, 64, b, TOP - 0.15)], [rim(a), rim(b)], ROOF2);
  }
  if (detail === 0) {
    skin(out, 'roof', ring(62, 12), ring(102.6, 12), SKYLIGHT);
    skin(out, 'roof', ring(102.6, 12), front, ROOF2);
    return;
  }
  skin(out, 'roof', ring(102.2, TOP - 0.15), front, ROOF2);
  for (const [r0, y0, r1, y1] of steps) {
    skin(out, 'roof', ring(r0, y0), ring(r1, y1), ROOF2);
    // A clerestory: white kerb below, one low band of glass under the eave.
    skin(out, 'white', ring(r1, y1 - 1), ring(r1, 10), PANEL2);
    skin(out, 'glass', ring(r1, y1 - 0.18), ring(r1, y1 - 1), GLASS2);
    skin(out, 'white', ring(r1, y1), ring(r1 + 0.02, y1 - 0.2), PIER);
    for (const s of [-1, 1]) {
      const p = (r, y) => on(STEPS, r, s * E, y);
      const q = [p(r0, 10), p(r1, 10), p(r1, y1), p(r0, y0)];
      quad4(out, 'white', ...(s > 0 ? q : q.reverse()), PANEL);
    }
    // Strips of glass laid up the slope.
    const k = detail > 1 ? 28 : 14;
    const y = (r) => y0 + ((y1 - y0) * (r - r0)) / (r1 - r0) + 0.1;
    const [ra, rb] = [r0 + (r1 - r0) * 0.16, r0 + (r1 - r0) * 0.92];
    for (let i = 0; i < k; i++) {
      const [a, b] = [0.2, 0.62].map((f) => -E * 0.94 + ((2 * E * 0.94) / k) * (i + f));
      quad4(out, 'glass', on(STEPS, ra, a, y(ra)), on(STEPS, ra, b, y(ra)), on(STEPS, rb, b, y(rb)), on(STEPS, rb, a, y(rb)), SKYLIGHT);
    }
  }
}

/** The lower white buildings between the octagon and the Oceanarium. */
function links(out, detail) {
  const hole = detail === 0;
  if (hole) {
    extrude(out, 'white', EAST, -5.5, 12.2, PANEL, { topSlot: 'roof', topColor: ROOF });
    extrude(out, 'white', SOUTHEAST, -5.5, 8, PANEL, { topSlot: 'roof', topColor: ROOF2 });
    return;
  }
  extrude(out, 'white', EAST, -5.5, 11.7, PANEL, { topSlot: 'roof', topColor: ROOF });
  // Raised wedges on both sides, white as the walls.
  const north = [[57.3, -70], [65.1, -62.5], [72.1, -53.9], [51.2, -37.2], [40.5, -26], [26.5, -40], [33.6, -44.8], [38.2, -50.6], [43, -58.7], [50.3, -64.8]];
  const south = [[50.7, 38.6], [45.5, 44.5], [37.3, 51.5], [30, 46.5], [26, 44], [26, 40.4], [40, 26.6], [44.5, 26.6]];
  extrude(out, 'white', inset(north, 0.06), 11.5, 12.5, PANEL, { topSlot: 'roof', topColor: ROOF2 });
  extrude(out, 'white', inset(south, 0.06), 11.5, 12.5, PANEL, { topSlot: 'roof', topColor: ROOF2 });
  block(out, 'white', SOUTHEAST, -5.5, 7.6, 8.1, PANEL, { roof: ROOF2, thick: 0.5 });
  // Two rows of windows to the south-east and south-west.
  const G = { glass: GLASS2, frameSlot: 'white', frame: PIER, mullions: 0 };
  const face = (a, b) => (wallFace(a, b).normal[1] > 0 ? [a, b] : [b, a]);
  windows(out, ...face([56.7, 70.3], [72.1, 55.1]), row(6, 3.2), 3.6, 1.7, 2.3, detail, G);
  windows(out, ...face([56.7, 70.3], [72.1, 55.1]), row(6, 3.2), -1.4, 1.7, 2.1, detail, G);
  windows(out, ...face([51.3, 63.5], [56.7, 70.3]), row(2, 3.2), 3.6, 1.7, 2.3, detail, G);
  windows(out, ...face([42.7, 59.1], [49.7, 64.6]), row(2, 3), 3.6, 1.7, 2.3, detail, G);
  windows(out, ...face([37.3, 51.5], [42.7, 59.1]), row(2, 3.4), 3.6, 1.7, 2.3, detail, G);
  const N = (a, b) => (wallFace(a, b).normal[1] < 0 ? [a, b] : [b, a]);
  windows(out, ...N([57.3, -70], [65.1, -62.5]), row(3, 3), 4.5, 1.7, 2.6, detail, G);
  windows(out, ...N([65.1, -62.5], [72.1, -53.9]), row(3, 3), 4.5, 1.7, 2.6, detail, G);
  if (detail > 1) {
    for (const [ring, y] of [[north, 12.5], [south, 12.5]]) extrude(out, 'white', inset(ring, 0.03), y - 0.3, y + 0.25, PIER, { holes: [inset(ring, 0.45)], bottom: true });
    for (const [x, z, w, d, h] of [[52, -8, 5, 7, 1.7], [52, 6, 4, 9, 1.4], [47.5, 0, 2.4, 14, 2.1]]) abox(out, 'roof', [x - w / 2, 11.6, z - d / 2], [x + w / 2, 11.7 + h, z + d / 2], UNIT);
    // Solar panels.
    for (const [x, z, w, d] of [[41.5, 40, 6, 5]]) abox(out, 'glass', [x - w / 2, 12.6, z - d / 2], [x + w / 2, 12.9, z + d / 2], GLASS2);
  }
  // The long low building along the north wall.
  extrude(out, 'white', [[-10, -51.8], [32, -51.8], [32, -45.2], [-10, -45.2]], -3, 5.6, PANEL2, { topSlot: 'roof', topColor: ROOF2 });
}

/** The way up: two flights with a landing, side terraces behind parapets, and the south garden with its pavilion. */
function terraces(out, detail) {
  const flight = (x0, x1, z, y0, y1) => {
    const n = [1, 2, 8, 15][detail];
    if (detail < 2) {
      // One slope of steps.
      const p = (x, y, zz) => [x, y, zz];
      quad4(out, 'concrete', p(x0, y0, -z), p(x0, y0, z), p(x1, y1, z), p(x1, y1, -z), PAVING);
      for (const s of [1, -1]) {
        const q = [p(x0, y0 - 1.5, s * z), p(x1, y0 - 1.5, s * z), p(x1, y1, s * z), p(x0, y0, s * z)];
        quad4(out, 'concrete', ...(s > 0 ? q : q.reverse()), PAVING);
      }
      quad4(out, 'concrete', p(x0, y0 - 1.5, -z), p(x0, y0 - 1.5, z), p(x0, y0, z), p(x0, y0, -z), PAVING);
      return;
    }
    for (let i = 0; i < n; i++) abox(out, 'concrete', [x0 + ((x1 - x0) * i) / n, y0 - 1.5, -z], [x1 + 0.02, y0 + ((y1 - y0) * (i + 1)) / n, z], i % 2 ? PAVING : WALK, { bottom: false });
  };
  if (detail > 0) {
    abox(out, 'concrete', [-66, -1.5, -25], [-45.2, 2.35, 25], PAVING, { bottom: false });
    flight(-72.4, -65.9, 12.6, 0, 2.35);
    flight(-56.4, -48, 9.2, 2.35, 5);
    for (const s of [1, -1]) {
      const [z0, z1] = [s * 9.2, s * 11.2].sort((a, b) => a - b);
      abox(out, 'marble', [-55, -1.5, z0], [-47.9, 5.3, z1], STONE2, { bottom: false });
      const [w0, w1] = [s * 12.6, s * 13.6].sort((a, b) => a - b);
      abox(out, 'marble', [-73, -1.5, w0], [-65.6, 3.1, w1], STONE2, { bottom: false });
      // Parapet and planting on the terrace.
      const [t0, t1] = [s * 13.6, s * 25].sort((a, b) => a - b);
      abox(out, 'marble', [-66.4, -1.5, t0], [-65.7, 3.35, t1], STONE2, { bottom: false });
      const [e0, e1] = [s * 24.4, s * 25.2].sort((a, b) => a - b);
      abox(out, 'marble', [-66.4, -1.5, e0], [-45.3, 3.35, e1], STONE2, { bottom: false });
      const [h0, h1] = [s * 15.4, s * 22.8].sort((a, b) => a - b);
      abox(out, 'dark', [-64.6, 2.3, h0], [-59.4, 3.5, h1], HEDGE, { bottom: false });
      abox(out, 'dark', [-57.4, 2.3, h0], [-48.5, 3.3, h1], HEDGE, { bottom: false });
    }
  } else abox(out, 'concrete', [-70, -1.5, -13], [-48, 2.6, 13], PAVING, { bottom: false });
  // The garden south of the octagon.
  const garden = [[-32.5, 45], [33, 45], [34, 69], [30, 73.5], [15, 75.6], [0, 76.2], [-15, 74.6], [-29, 70.2], [-34, 60]];
  if (detail > 0) {
    block(out, 'concrete', garden, -1.8, 2.95, 3.7, PARAPET, { roof: PAVING, thick: 0.45, roofSlot: 'concrete' });
    for (const ring of [[[-31.5, 47], [-24, 47], [-20, 57], [-20, 68], [-28.4, 69], [-33, 59.6]], [[18.5, 69.5], [30, 69], [29, 72.6], [15, 74.6], [0, 75.2], [-15, 73.6], [-19, 72.4], [-17, 70.3], [0, 72]]]) extrude(out, 'dark', ring, 2.5, 3.9, HEDGE);
    const [e, r] = [5.4, 8];
    abox(out, 'white', [-14, 2.9, 54.7], [13.3, e, 66.9], CANVAS, { bottom: false });
    gableRoof(out, 'white', [-14, 60.8], [13.3, 60.8], 12.2, e, r, CANVAS, { overhang: 0.3, endSlot: 'white', endColor: CANVAS });
    if (detail > 1) for (let i = 0; i < 5; i++) for (const s of [1, -1]) {
      const F = s > 0 ? facade([-14, 66.9], [1, 0]) : facade([13.3, 54.7], [-1, 0]);
      fbox(out, 'glass', F, i * 5.46 + 0.5, i * 5.46 + 4.96, 3.1, 5.1, -0.1, 0.06, SKYLIGHT, { bottom: true });
    }
  } else extrude(out, 'concrete', garden, -1.8, 3.1, PAVING);
  if (detail === 0) return;
  // The fountain with the man and the fish.
  const s = detail > 1 ? 24 : 12;
  lathe(out, 'dark', [-61.5, 62], [[-1, 8.4, 8.4], [0.85, 8.4, 8.4], [0.9, 7.7, 7.7]], s, rgb('39393a'), { capTop: false });
  lathe(out, 'glass', [-61.5, 62], [[0.6, 7.75, 7.75], [0.7, 7.7, 7.7]], s, WATER);
  if (detail > 1) {
    lathe(out, 'dark', [-61.5, 62], [[0.6, 1.5, 1.5], [1.6, 1.2, 1.2], [1.7, 0.8, 0.8], [4.2, 0.75, 0.65], [4.8, 0.35, 0.35], [5.4, 0.3, 0.3], [5.6, 0.1, 0.1]], 8, STATUE);
    lathe(out, 'dark', [-60.7, 62.5], [[2.2, 0.15, 0.15], [3, 0.6, 0.45], [4.6, 0.5, 0.4], [5.1, 0.15, 0.15]], 8, rgb('8f918c'));
  }
  // The paved terrace over the north lawn.
  extrude(out, 'concrete', [[38, -86.4], [57.2, -74.8], [45, -58.6], [38, -56], [24.7, -71.7]], -5.6, -1.35, PARAPET, { topColor: PAVING });
  // The cafe on the way to the museum: one low storey, brown under a parapet.
  const cafe = [[-44.6, 136.8], [-63.6, 110.4], [-58, 106.3], [-51.3, 115.8], [-49.9, 114.9], [-44.8, 122.2], [-46.1, 123], [-39.4, 132.7]];
  block(out, 'marble', cafe, -2, 3.3, 4, inMarble('b3ada3'), { roof: BROWN, thick: 0.6 });
  if (detail > 1) windows(out, ...((f) => (f.normal[0] < 0 ? [cafe[0], cafe[1]] : [cafe[1], cafe[0]]))(wallFace(cafe[0], cafe[1])), row(7, 4), 0.6, 2.8, 2.2, detail, { frameSlot: 'dark', frame: BRONZE });
}

/** The lakewalk by angle round the lake front's centre: inner kerb, foot of the wave wall, edge over the water. */
const WALKWAY = [
  [-140, 113.8, 118.9, 128.7], [-135, 110.6, 116, 124.1], [-130, 107.2, 112.8, 120.3], [-125, 103.9, 109.1, 117], [-120, 100.1, 105.4, 113.6], [-115, 96.3, 101.9, 110],
  [-110, 92.9, 97.8, 106.6], [-105, 90.3, 95.3, 103.8], [-100, 88.4, 93.4, 101.9], [-92, 87.1, 92.4, 100.4], [-75, 87.4, 92.6, 99.9], [-60, 87.9, 93, 100.1], [-30, 88.4, 93.5, 100.8], [0, 88.8, 94.2, 101.1], [30, 88.9, 94.4, 101.1], [45, 88.2, 93.9, 101],
];
function lakewalk(out, detail) {
  const stride = [20, 10, 5, 2.5][detail];
  const angles = [];
  for (let a = -140; a <= 45.001; a += stride) angles.push(Math.min(45, a));
  if (angles.at(-1) < 45) angles.push(45);
  const at = (a, k) => {
    const i = Math.max(1, WALKWAY.findIndex((w) => w[0] >= a));
    const [p, q] = [WALKWAY[i - 1], WALKWAY[i]],
      t = (a - p[0]) / (q[0] - p[0]);
    const r = p[k] + (q[k] - p[k]) * t;
    return [LAKE[0] + r * Math.cos(a * RAD), LAKE[1] + r * Math.sin(a * RAD)];
  };
  // The curve, then straight south to the corner with the causeway.
  const line = (k, last) => [...angles.map((a) => at(a, k)), ...last];
  const inner = line(1, [[96, 76], [94.6, 98.6]]),
    wall = line(2, [[105.7, 76], [105.7, 98.6]]),
    edge = line(3, [[112.3, 76], [112.3, 98.6]]);
  const mix = (a, b, d) =>
    a.map((p, i) => {
      const [x, z] = [b[i][0] - p[0], b[i][1] - p[1]],
        l = Math.hypot(x, z);
      return [p[0] + (x * d) / l, p[1] + (z * d) / l];
    });
  const up = (pts, y) => pts.map(([x, z]) => [x, y, z]);
  const [DECK, LOW, BED] = [-5.3, -7.35, -14];
  const crest = mix(wall, inner, 0.45),
    foot = mix(wall, edge, 1.7);
  skin(out, 'concrete', up(inner, -7.5).reverse(), up(inner, DECK).reverse(), PARAPET);
  if (detail < 2) {
    skin(out, 'concrete', up(inner, DECK), up(wall, DECK), WALK);
    skin(out, 'concrete', up(wall, DECK), up(foot, LOW), WAVE);
  } else {
    skin(out, 'concrete', up(inner, DECK), up(crest, DECK), WALK);
    skin(out, 'concrete', up(crest, DECK - 0.1).reverse(), up(crest, DECK + 0.45).reverse(), WAVE);
    skin(out, 'concrete', up(crest, DECK + 0.45), up(wall, DECK + 0.45), PARAPET);
    const [w1, w2] = [mix(wall, edge, 0.25), mix(wall, edge, 0.8)];
    skin(out, 'concrete', up(wall, DECK + 0.45), up(w1, DECK - 0.55), WAVE);
    skin(out, 'concrete', up(w1, DECK - 0.55), up(w2, LOW + 0.55), WAVE);
    skin(out, 'concrete', up(w2, LOW + 0.55), up(foot, LOW), WAVE);
  }
  skin(out, 'concrete', up(foot, LOW), up(edge, LOW - 0.25), LEDGE);
  if (detail < 3) skin(out, 'dark', up(edge, LOW - 0.25), up(edge, BED), PILE);
  else {
    // Sheet piling: a cap and folds of half a metre's depth, as the photographs show.
    skin(out, 'dark', up(edge, LOW - 0.2), up(edge, LOW - 0.75), PILE2);
    for (let i = 0; i + 1 < edge.length; i++) {
      const F = wallFace(edge[i + 1], edge[i]);
      const n = Math.max(1, Math.round(F.length / 1.5));
      for (let j = 0; j < n; j++) {
        const [u0, u1] = [(j / n) * F.length, ((j + 0.5) / n) * F.length];
        fbox(out, 'dark', F, u0, u1, BED, LOW - 0.72, -0.6, -0.08, PILE2);
      }
    }
    skin(out, 'dark', up(mix(edge, wall, 0.45), LOW - 0.7), up(mix(edge, wall, 0.45), BED), PILE);
  }
  // Both ends.
  for (const [i, flip] of [[0, false], [edge.length - 1, true]]) {
    const prof = [[inner[i], DECK], [wall[i], DECK], [foot[i], LOW], [edge[i], LOW - 0.25]];
    for (let k = 0; k + 1 < prof.length; k++) {
      const [[p, y0], [q, y1]] = [prof[k], prof[k + 1]];
      const f = [[p[0], BED, p[1]], [q[0], BED, q[1]], [q[0], y1, q[1]], [p[0], y0, p[1]]];
      quad4(out, 'concrete', ...(flip ? f.reverse() : f), WAVE);
    }
  }
}

/** The flat white canopy on the lawn north-west of the plaza, open on all sides, with a square hole in its middle. */
const CANOPY = [[-162.7, -108.6], [-149.8, -97.9], [-161.0, -84.8], [-173.9, -96.0]],
  EYE = [[-163.4, -97.8], [-165.8, -99.8], [-168.5, -97.0], [-166.1, -94.7]];
function canopy(out, detail) {
  extrude(out, 'white', CANOPY, -3.75, -3.15, CANVAS, { bottom: true, topSlot: 'roof', topColor: ROOF2, ...(detail > 0 ? { holes: [EYE] } : {}) });
  if (detail === 0) return;
  // Round posts near the corners and the middles of the sides.
  const c = [(CANOPY[0][0] + CANOPY[2][0]) / 2, (CANOPY[0][1] + CANOPY[2][1]) / 2];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [CANOPY[i], CANOPY[(i + 1) % 4]];
    for (const t of [0, 0.5]) {
      const [x, z] = [0, 1].map((k) => c[k] + (a[k] + (b[k] - a[k]) * t - c[k]) * 0.84);
      lathe(out, 'white', [x, z], [[-10.5, 0.22, 0.22], [-3.7, 0.22, 0.22]], detail > 1 ? 10 : 6, PIER, { capTop: false });
    }
  }
}

function build(out, detail) {
  octagon(out, detail);
  nave(out, detail);
  lantern(out, detail);
  links(out, detail);
  oceanarium(out, detail);
  terraces(out, detail);
  lakewalk(out, detail);
  canopy(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'roof', 'marble', 'white', 'glass', 'dark'] });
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
