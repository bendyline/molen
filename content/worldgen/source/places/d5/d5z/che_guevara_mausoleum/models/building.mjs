/**
 * Che Guevara Mausoleum, Santa Clara, Cuba (Delarra with the architects Jorge Cao and Blanca Hernández, 1982-1988): a wide
 * terrace of pale limestone with a hedge and dark granite steps, on it the long wall with the relief of the march from the
 * Sierra Maestra, the tall plinth with the bronze figure of Che Guevara, the block with his farewell letter and two low
 * blocks; in front a lawn, and across the avenue the paved way of the Plaza de la Revolución with its white star pattern.
 *
 * Frame (footprint.json, heading -9.5): +X along the front to the right seen from the plaza, +Z towards the plaza, origin
 * between plinth and terrace edge, Y = 0 the lawn. The figure is drawn in simple form, the relief as raised shapes without
 * likeness. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.93 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.75 },
  bronze: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.55, metalness: 0.35 },
  green: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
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
const PALE = rgb('cfc7b2'),
  STONE = rgb('bdb39b'),
  RELIEF = rgb('dbd5c6'),
  WORN = rgb('9d9480'),
  GRANITE = rgb('5e6262'),
  FLOOR = rgb('a9a79e'),
  BRONZE = rgb('454a47'),
  HEDGE = rgb('4f6a32'),
  LEAF = rgb('6b8443'),
  PINK = rgb('b98a83'),
  BAND = rgb('dcd3c4'),
  INK = rgb('6e675a');

const LOW = 2.1; // top of the terrace wall
const TOP = 3.5; // the platform the monument stands on

const range = (n) => Array.from({ length: n }, (_, i) => i);
const chance = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

/** A round bar tapering from a to b (3D points): a limb, a pole, a barrel. */
function limb(out, slot, a, b, ra, rb, n, color, caps = 3) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const s = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cr(t, s),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    w = cr(t, u);
  const at = (c, r, i) => { const q = (i / n) * 2 * Math.PI; return c.map((v, k) => v + r * (Math.cos(q) * u[k] + Math.sin(q) * w[k])); };
  for (let i = 0; i < n; i++) {
    const p = [at(a, ra, i), at(a, ra, i + 1), at(b, rb, i + 1), at(b, rb, i)];
    if (rb < 1e-4) tri(out, slot, p[0], p[1], b, color);
    else quad4(out, slot, ...p, color);
  }
  const ring = (c, r) => Array.from({ length: n }, (_, i) => at(c, r, i));
  if (caps & 1 && ra > 1e-4) fan(out, slot, ring(a, ra).reverse(), color);
  if (caps & 2 && rb > 1e-4) fan(out, slot, ring(b, rb), color);
}

/** A place to model in: [right, up, ahead] in units of `h`, turned to `heading` (degrees, 0 = towards +Z, 90 = +X). */
const stand = ([x, z], y, h, heading = 0) => {
  const a = (heading * Math.PI) / 180,
    s = Math.sin(a),
    c = Math.cos(a);
  return (p) => [x + h * (-p[0] * c + p[2] * s), y + h * p[1], z + h * (p[0] * s + p[2] * c)];
};

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };
/** A man of bronze or stone, `at` a place made by `stand`, his joints moved by `pose`; a long coat, a cap, or neither. */
function man(out, slot, at, pose, color, detail, { coat = 0, hat = 0, robe = 0 } = {}) {
  const j = { ...POSE, ...pose },
    n = [3, 3, 4, 7][detail],
    h = Math.hypot(...at([0, 1, 0]).map((v, k) => v - at([0, 0, 0])[k]));
  const p = (a, b, ra, rb, caps = 3) => limb(out, slot, at(a), at(b), ra * h, rb * h, n, color, caps);
  const add = (a, b) => a.map((v, k) => v + b[k]);
  const chest = [0, 1, 2].map((k) => j.hip[k] + (j.neck[k] - j.hip[k]) * 0.72);
  if (robe) p([j.hip[0], 0, j.hip[2]], j.hip, 0.17, 0.12);
  else
    for (const [s, f, k] of [[-1, j.lf, j.lk], [1, j.rf, j.rk]]) {
      p(f, k, 0.042, 0.058);
      p(k, add(j.hip, [s * 0.045, 0, 0]), 0.058, 0.075);
      if (detail > 2) p(add(f, [0, 0.02, -0.03]), add(f, [0, 0.02, 0.09]), 0.032, 0.026);
    }
  if (coat) p(add(j.hip, [0, -coat, 0]), add(j.hip, [0, 0.02, 0]), 0.125, 0.095);
  p(add(j.hip, [0, -0.04, 0]), chest, 0.092, 0.115);
  p(chest, add(j.neck, [0, 0.01, 0]), 0.115, 0.05);
  for (const [s, e, w] of [[-1, j.le, j.lh], [1, j.re, j.rh]]) {
    const q = add(chest, [s * 0.115, 0.05, 0]);
    p(q, e, 0.045, 0.036);
    p(e, w, 0.036, 0.026);
  }
  const top = add(j.neck, [0, 0.1, 0.012]);
  ball(out, slot, at(top), [0.055 * h, 0.075 * h, 0.055 * h], detail > 2 ? 8 : 4, detail > 2 ? 6 : 4, color);
  if (hat) p(add(top, [0, 0.03, 0]), add(top, [0, 0.03 + hat, 0]), 0.062, 0.05);
}

const FRONT = (z) => facade([0, z], [1, 0]);

/** The terrace: retaining wall with its hedge, side stairs, dark steps up to the platform, the opening in the middle. */
function terrace(out, detail) {
  const box = (s, a, b, c, o) => abox(out, s, a, b, c, o);
  box('stone', [-37, -0.8, -13.4], [37, LOW, 12.3], STONE, { bottom: false, topColor: FLOOR });
  // Steps all along the front, returning on both short sides.
  const n = [2, 4, 7, 7][detail];
  for (const i of range(n)) {
    const y = LOW + ((TOP - LOW) * i) / n,
      Y = LOW + ((TOP - LOW) * (i + 1)) / n,
      k = (i * 7) / n;
    box('granite', [-34.5 + k * 0.36, y - 0.02, -12.4], [34.5 - k * 0.36, Y, 9.2 - k * 0.42], GRANITE, { bottom: false, topColor: i + 1 === n ? FLOOR : undefined });
  }
  quad4(out, 'stone', [-31.9, TOP + 0.03, 6.6], [31.9, TOP + 0.03, 6.6], [31.9, TOP + 0.03, -12.3], [-31.9, TOP + 0.03, -12.3], FLOOR);
  // The walk and its side stairs cover a terrain opening at every level, including skyline.
  // The hedges on the wall and at its foot, open where a short stair leads up in the middle.
  for (const [a, b] of [[-19.6, -1.5], [1.7, 22.3]]) {
    box('green', [a, LOW, 10.9], [b, LOW + 0.75, 12.2], HEDGE, { bottom: false });
    box('green', [a, -0.2, 12.5], [b, 0.55, 13.5], HEDGE, { bottom: false });
  }
  box('stone', [-20, LOW - 0.3, 9.4], [-19.6, LOW + 0.25, 12.42], PALE, { bottom: false });
  box('stone', [22.3, LOW - 0.3, 9.4], [22.7, LOW + 0.25, 12.42], PALE, { bottom: false });
  if (detail > 1) {
    const F = FRONT(12.3);
    course(out, F, -37, 37, LOW - 0.28, LOW - 0.02, 0.12, PALE, 'stone');
    pane(out, 'dark', F, [[-1.4, 0], [-1.4, LOW - 0.4], [1.6, LOW - 0.4], [1.6, 0]], 0.05, INK);
  }
  // The wide side stairs from the walks round the lawn.
  for (const [a, b] of [[-33.6, -20.4], [23.1, 36.6]]) flight(out, 'stone', FRONT(12.3), a, b, 0, LOW, 0, 5.4, [2, 4, 8, 12][detail], PALE, -0.6);
  for (const x of [-34.3, 36.7]) box('stone', [x, -0.6, 12.2], [x + 0.6, LOW + 0.5, 17.4], STONE, { bottom: false });
  // The walk round the lawn.
  for (const [x0, z0, x1, z1] of [[-33.8, 17.2, -20, 40.6], [22.7, 17.2, 37, 40.6], [-20, 26, 22.7, 40.6]]) quad4(out, 'stone', [x0, 0.09, z1], [x1, 0.09, z1], [x1, 0.09, z0], [x0, 0.09, z0], PALE);
  for (const [a, b] of [[[-33.8, 40.6], [37, 40.6]], [[37, 40.6], [37, 17.2]], [[-33.8, 17.2], [-33.8, 40.6]], [[-20, 26], [-20, 17.2]], [[22.7, 26], [-20, 26]], [[22.7, 17.2], [22.7, 26]]]) {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    quad4(out, 'stone', F.P(0, -0.5, 0), F.P(L, -0.5, 0), F.P(L, 0.09, 0), F.P(0, 0.09, 0), PALE);
  }
}

/** Raised shapes on a wall face, people of the relief in simple form: rows of heads and bodies. */
function relief(out, F, u0, u1, y0, y1, seed, detail) {
  if (detail < 2) return;
  const rows = [[y0 + 0.35, 1.7], [y0 + (y1 - y0) * 0.36, 1.9], [y0 + (y1 - y0) * 0.64, 1.95]];
  rows.forEach(([y, h], r) => {
    const n = Math.floor((u1 - u0) / 0.95);
    for (let i = 0; i < n; i++) {
      if (chance(i + r * 40, seed) < 0.16) continue;
      const u = u0 + ((i + 0.5) * (u1 - u0)) / n + (chance(i, seed + r) - 0.5) * 0.4,
        t = h * (0.86 + 0.26 * chance(i * 3 + r, seed)),
        b = y + (chance(i * 5, seed + r) - 0.5) * 0.5,
        w = 0.34 + 0.16 * chance(i, r + 3),
        lean = (chance(i, r + 9) - 0.5) * 0.7,
        d = 0.12 + 0.12 * chance(i, r);
      if (b + t > y1 - 0.15) continue;
      const body = [[u - w * 0.5, b], [u + w * 0.6, b], [u + w + lean, b + t * 0.68], [u + lean * 1.1 + w * 0.3, b + t * 0.8], [u - w + lean, b + t * 0.68]];
      const head = range(6).map((k) => [u + lean * 1.15 + 0.17 * Math.cos((k / 6) * 6.283), b + t * 0.9 + 0.2 * Math.sin((k / 6) * 6.283)]);
      for (const o of [body, head]) {
        fan(out, 'stone', o.map(([p, q]) => F.P(p, q, d)), RELIEF);
        if (detail > 2) o.forEach((p, k) => {
          const q = o[(k + 1) % o.length];
          quad4(out, 'stone', F.P(p[0], p[1], -0.02), F.P(q[0], q[1], -0.02), F.P(q[0], q[1], d), F.P(p[0], p[1], d), STONE);
        });
      }
    }
  });
}

/** Lines of cut lettering as faint rows, without words. */
function lines(out, F, u0, u1, y0, y1, step, seed) {
  for (let y = y1; y > y0; y -= step) quad4(out, 'dark', F.P(u0, y - step * 0.42, 0.05), F.P(u1 - chance(Math.round(y * 9), seed) * 0.5, y - step * 0.42, 0.05), F.P(u1 - chance(Math.round(y * 9), seed) * 0.5, y, 0.05), F.P(u0, y, 0.05), INK);
}

/** The long wall, the plinth, the letter block and the two low blocks. */
function stones(out, detail) {
  const slab = (x0, x1, z0, z1, h, color, tuft) => {
    abox(out, 'stone', [x0, TOP - 0.05, z0], [x1, TOP + h, z1], color, { bottom: false, topColor: WORN });
    if (detail > 1) abox(out, 'stone', [x0 - 0.04, TOP + h - 0.45, z0 - 0.04], [x1 + 0.04, TOP + h + 0.02, z1 + 0.04], WORN, { bottom: true });
    if (tuft && detail > 0) for (const i of range(detail > 1 ? 9 : 3)) ball(out, 'green', [x0 + (x1 - x0) * (0.12 + 0.76 * chance(i, 1)), TOP + h + 0.12, z0 + (z1 - z0) * (0.12 + 0.76 * chance(i, 2))], [0.75, 0.55, 0.75], 5, 4, i % 2 ? LEAF : HEDGE);
  };
  slab(-25.9, -5.9, -3.2, -0.8, 6.7, PALE);
  relief(out, FRONT(-0.8), -22.2, -6.6, TOP, TOP + 6.2, 5, detail);
  slab(-2.05, 2.15, -7.4, -3.9, 10.9, STONE);
  slab(10.1, 14.4, -0.7, 3.1, 7.4, STONE, true);
  relief(out, facade([14.4, 3.1], [0, -1]), 0.5, 3.3, TOP + 0.4, TOP + 6.6, 9, detail);
  slab(-30.4, -27.2, -2.6, 0, 2.5, STONE);
  slab(23.6, 27, -2, 0.8, 2.7, STONE, true);
  if (detail < 2) return;
  lines(out, FRONT(3.1), 10.55, 13.9, TOP + 0.9, TOP + 6.7, 0.42, 3);
  lines(out, FRONT(0.8), 24, 26.6, TOP + 0.6, TOP + 2, 0.4, 5);
  lines(out, FRONT(-0.8), -25.5, -22.6, TOP + 0.5, TOP + 1.9, 0.34, 7);
  lines(out, FRONT(-3.9), -1.5, 1.1, TOP + 8, TOP + 9.8, 0.62, 8);
  // The joints of the big slabs on plinth and wall.
  if (detail < 3) return;
  const P = FRONT(-3.9);
  for (const k of range(9)) quad4(out, 'dark', P.P(-2.05, TOP + 1.1 * (k + 1), 0.03), P.P(2.15, TOP + 1.1 * (k + 1), 0.03), P.P(2.15, TOP + 1.1 * (k + 1) + 0.05, 0.03), P.P(-2.05, TOP + 1.1 * (k + 1) + 0.05, 0.03), WORN);
}

/** Che Guevara in bronze, 6.8 m tall, striding towards the plaza, rifle low in his right hand, the left arm in a sling. */
function che(out, detail) {
  const y = TOP + 10.9,
    place = stand([0.05, -5.5], y + 0.25, 6.6, 0),
    at = (p) => place([-p[0], p[1], p[2]]);
  abox(out, 'bronze', [-1.1, y, -6.6], [1.2, y + 0.3, -4.5], BRONZE, { bottom: false });
  man(out, 'bronze', at, { lf: [-0.07, 0, 0.1], lk: [-0.07, 0.27, 0.09], rf: [0.08, 0, -0.07], rk: [0.075, 0.26, 0.03], re: [0.19, 0.63, 0.06], rh: [0.03, 0.62, 0.15], le: [-0.2, 0.62, -0.03], lh: [-0.18, 0.47, 0.07] }, BRONZE, Math.max(1, detail), { hat: 0.045, coat: 0.09 });
  if (detail < 1) return;
  const n = detail > 2 ? 6 : 4;
  limb(out, 'bronze', at([-0.12, 0.42, 0.24]), at([-0.24, 0.52, -0.12]), 0.09, 0.16, n, BRONZE);
  limb(out, 'bronze', at([-0.24, 0.52, -0.12]), at([-0.29, 0.5, -0.24]), 0.16, 0.24, n, BRONZE);
  if (detail < 2) return;
  // Long hair and beard, the bag on the hip.
  ball(out, 'bronze', at([0, 0.9, -0.03]), [0.52, 0.5, 0.45], 7, 5, BRONZE);
  ball(out, 'bronze', at([0, 0.875, 0.055]), [0.24, 0.28, 0.2], 6, 4, BRONZE);
  limb(out, 'bronze', at([0.15, 0.4, -0.04]), at([0.15, 0.52, -0.03]), 0.42, 0.36, n, BRONZE);
  limb(out, 'bronze', at([-0.11, 0.8, 0.05]), at([0.09, 0.6, 0.14]), 0.12, 0.12, 4, BRONZE);
}

/** The paved way of the plaza between its low walls: pink slabs with a net of white bands. */
function plaza(out, detail) {
  const y = 0.06,
    A = [[-26.7, 65], [30.7, 65], [37.7, 71.5], [36.9, 87.2], [31.8, 87.4], [8.6, 110.5], [8.6, 125], [4.6, 129], [4.6, 168], [-5.4, 168], [-5.4, 129], [-9.6, 125], [-9.6, 110.5], [-32, 87.2], [-36.5, 86.6], [-36.5, 71]];
  const ring = outwardRing(A);
  out.addCap('stone', 'palette:#ffffff', ring, [], () => y, [0, 1, 0], (p) => p, PINK);
  ring.forEach((a, i) => {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    quad4(out, 'stone', F.P(0, -0.6, 0), F.P(F.length, -0.6, 0), F.P(F.length, y, 0), F.P(0, y, 0), WORN);
  });
  if (detail < 1) return;
  // Low planter walls along the funnel and the neck.
  for (const [a, b] of [[[8.6, 125], [8.6, 110.5]], [[8.6, 110.5], [31.8, 87.4]], [[-32, 87.2], [-9.6, 110.5]], [[-9.6, 110.5], [-9.6, 125]]]) {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    fbox(out, 'stone', F, 0, L, -0.5, 0.95, -0.05, 0.5, STONE);
    if (detail > 1) fbox(out, 'stone', F, 1.5, L - 1.5, -0.5, 0.55, 2.9, 3.4, STONE);
  }
  const inside = ([x, z], m) => {
    let c = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [p, q] = [ring[i], ring[j]];
      if (p[1] > z !== q[1] > z && x < ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]) + p[0]) c = !c;
      const l2 = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2,
        t = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / l2));
      if (Math.hypot(x - p[0] - (q[0] - p[0]) * t, z - p[1] - (q[1] - p[1]) * t) < m) return false;
    }
    return c;
  };
  const stripe = (a, b, w) => {
    if (!inside(a, w * 0.6) || !inside(b, w * 0.6)) return;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [(-(b[1] - a[1]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5];
    quad4(out, 'dark', [a[0] + n[0], y + 0.03, a[1] + n[1]], [b[0] + n[0], y + 0.03, b[1] + n[1]], [b[0] - n[0], y + 0.03, b[1] - n[1]], [a[0] - n[0], y + 0.03, a[1] - n[1]], BAND);
  };
  const w = detail > 1 ? 0.9 : 1.4,
    X = 4.6,
    Z = 6.2;
  for (const r of range(18))
    for (const k of range(17)) {
      const x = -0.4 + (k - 8) * X + (r % 2 ? X / 2 : 0),
        z = 63.5 + r * Z;
      stripe([x, z + 2.6], [x, z + 0.3], w * 1.6);
      stripe([x - X / 2, z - Z + 2.9], [x, z + 0.3], w);
      stripe([x, z + 0.3], [x + X / 2, z - Z + 2.9], w);
    }
}

const OVER = ['dark'],
  GROUND = ['green'];
function build(out, detail) {
  terrace(out, detail);
  stones(out, detail);
  che(out, detail);
  plaza(out, detail);
}
const skyline = (out) => build(out, 0);

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: GROUND }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

