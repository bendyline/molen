/**
 * Avukana Buddha: the standing figure cut from a granite cliff, right hand raised and left hand holding the robe at
 * the shoulder, on its round lotus pedestal, with the cliff behind it and the stone walls of the image house that
 * once enclosed it.
 *
 * The body, the robe over the left arm and the head are lofts through sections measured in metres; the robe's mesh
 * follows its pleats, which run level round the right side and turn up towards the left shoulder. Sizes come from
 * cameras solved together on four open photographs, scaled by the published height of the figure.
 * Z runs east, the way the figure looks, X north; the origin is between its feet and Y = 0 is the sandy court.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, faces, mould, pick, rect, rod, turn } from './indic.mjs';

export const surfaces = {
  statue: { slot: 'trim', graph: 'stone_granite', roughness: 0.95 },
  masonry: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  rock: { slot: 'roof', graph: 'stone_granite', roughness: 1 },
  brick: { slot: 'foundation', graph: 'brick', roughness: 0.95 },
  sand: { slot: 'door', localRef: 'palette:#ffffff', roughness: 1 },
};
const SKIN = rgb('b69b77'),
  PLEAT = rgb('b39874'),
  UNDER = rgb('a38867'),
  DEEP = rgb('7c6449'),
  FACE = rgb('b6a184'),
  HAIR = rgb('a38b6c'),
  LINE = rgb('917b61'),
  FLAME = rgb('8a765d'),
  ROCK = [rgb('9a8466'), rgb('937c5e'), rgb('a08a6c'), rgb('957c5b')],
  ROCKD = [rgb('6d5c4c'), rgb('695849'), rgb('716050')],
  STONE = rgb('937d5d'),
  STONED = rgb('7e694f'),
  RIB = rgb('9f896a'),
  TOP = rgb('55504a'),
  BRICK = rgb('846853'),
  SLAB = rgb('8d7d66'),
  LOTUS = rgb('977f5e'),
  ALTAR = rgb('4f453d'),
  SAND = rgb('bd9767');

const mix = (a, b, t) => a + (b - a) * t;
/** Values between rows [y, …] at height y. */
function key(rows, y) {
  if (y <= rows[0][0]) return rows[0].slice(1);
  for (let i = 1; i < rows.length; i++)
    if (y <= rows[i][0]) {
      const t = (y - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]);
      return rows[i].slice(1).map((v, k) => mix(rows[i - 1][k + 1], v, t));
    }
  return rows.at(-1).slice(1);
}
/** A quad drawn as two triangles, each with its own normal; slivers are left out. */
function patch(out, slot, a, b, c, e, color) {
  for (const [p, q, r] of [[a, b, c], [a, c, e]]) {
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
      v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    if (Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) > 2e-4) tri(out, slot, p, q, r, color);
  }
}
/** Skin between rows of points, the rows rising and the points running to the right as seen from outside. */
function sheet(out, slot, rows, color, closed = false) {
  for (let j = 0; j + 1 < rows.length; j++) {
    const [a, b] = [rows[j], rows[j + 1]],
      n = a.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const k = (i + 1) % n;
      patch(out, slot, a[i], a[k], b[k], b[i], typeof color === 'function' ? color(i, j) : color);
    }
  }
}
/** A body through oval sections [y, x, z, half-width, half-depth], closed at both ends. */
function stack(out, slot, sections, n, color, shape = () => 1) {
  const rows = sections.map(([y, x, z, a, b]) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * 2 * Math.PI,
        k = shape(i, y);
      return [x + a * k * Math.sin(t), y, z + b * k * Math.cos(t)];
    }));
  sheet(out, slot, rows, color, true);
  for (const [row, s, up] of [[rows[0], sections[0], false], [rows.at(-1), sections.at(-1), true]])
    for (let i = 0; i < n; i++) {
      const c = [s[1], s[0], s[2]],
        [p, q] = [row[i], row[(i + 1) % n]];
      if (up) tri(out, slot, c, p, q, typeof color === 'function' ? color(i, 0) : color);
      else tri(out, slot, c, q, p, typeof color === 'function' ? color(i, 0) : color);
    }
}

/** Hem, waist and shoulders: height, middle, half-width, front and back of the body. */
const HEM = 2.64,
  TOP_Y = 11.12;
const BODY = [
  [2.23, 0.03, 1.43, 1.72, -0.7],
  [2.64, 0.03, 1.42, 1.76, -0.8],
  [3.4, 0.05, 1.27, 1.86, -0.8],
  [4.3, 0.04, 1.26, 1.88, -0.8],
  [5.45, -0.01, 1.29, 1.86, -0.8],
  [6.6, -0.07, 1.31, 1.76, -0.8],
  [7.1, -0.1, 1.27, 1.68, -0.8],
  [7.7, -0.13, 1.18, 1.62, -0.8],
  [8.25, -0.11, 1.05, 1.5, -0.8],
  [8.8, -0.03, 1.01, 1.4, -0.8],
  [9.3, -0.02, 1.05, 1.36, -0.8],
  [9.8, -0.02, 1.17, 1.33, -0.8],
  [10.2, 0, 1.32, 1.27, -0.7],
  [10.5, 0, 1.43, 1.12, -0.6],
  [10.75, 0, 1.42, 0.93, -0.45],
  [10.95, 0, 1.18, 0.78, -0.3],
  [11.05, 0, 0.88, 0.7, -0.2],
  [11.12, 0, 0.62, 0.66, -0.1],
];
/** A point of the body at angle a from the front (to the figure's left positive), pushed out by e. */
function body(y, a, e = 0) {
  const [cx, w, f, k] = key(BODY, y),
    b = (f - k) / 2;
  const s = Math.sin(a),
    c = Math.cos(a);
  // The cloth sinks a little between the thighs and flares at the hem on the figure's right.
  const legs = y > 2.6 && y < 7.6 ? 0.055 * Math.exp(-Math.pow((a - 0.02) / 0.3, 2)) * Math.min(1, (7.6 - y) / 1.2) : 0;
  const flare = y > HEM - 0.01 && y < 3.42 && a < -0.35 ? 0.24 * Math.sin(Math.min(1, (3.42 - y) / 0.24) * (Math.PI / 2)) * Math.min(1, (-0.35 - a) / 0.9) * mix(0.55, 1, (y - HEM) / 0.78) : 0;
  const under = y <= HEM - 0.01 ? 0.06 * (Math.exp(-Math.pow((a + 0.42) / 0.26, 2)) + Math.exp(-Math.pow((a - 0.5) / 0.26, 2))) - 0.03 : 0;
  const k2 = 1 - legs + under;
  return [cx + (w * k2 + e + flare) * Math.sign(s) * Math.pow(Math.abs(s), 0.9), y, (f + k) / 2 + (b * k2 + e + flare * 0.5) * Math.sign(c) * Math.pow(Math.abs(c), 0.9)];
}
/** Upper edge of the robe across the chest, by x: under the right arm and up to the left shoulder. */
const NECKLINE = [[-1.3, 9.72], [-0.95, 9.67], [-0.72, 9.65], [-0.38, 9.74], [-0.05, 9.97], [0.28, 10.5], [0.5, 10.82], [0.8, 11.04], [1.2, 11.06]];
/** Lowest pleat that crosses the body, by x: it sags over the right thigh and climbs the left side of the waist. */
const GROIN = [[-1.3, 7.82], [-1.05, 7.76], [-0.7, 7.62], [-0.4, 7.58], [0, 7.74], [0.3, 7.92], [0.66, 8.22], [0.95, 8.62], [1.2, 9.1]];
/** How far the level pleats over the right leg sag and then turn up into the hollow between the legs, by x. */
const LEG = [[-1.3, 0], [-1.0, -0.13], [-0.7, -0.22], [-0.48, -0.2], [-0.3, -0.04], [-0.18, 0.2], [-0.08, 0.5], [0.03, 0.85]];

/**
 * Pleated cloth over a surface S(y, column, push): the pleats are the curves at(r, column), a lip every `pitch` of r,
 * each a slope that ends in an undercut, kept between lo and hi.
 */
function pleats(out, S, at, lo, hi, from, to, pitch, amp) {
  const n = lo.length,
    row = (r, e) => lo.map((l, i) => S(Math.max(l, Math.min(hi[i], at(r, i))), i, e));
  for (let k = Math.floor(from / pitch); k * pitch < to; k++) {
    const a = row(k * pitch, amp),
      b = row((k + 0.8) * pitch, 0),
      c = row((k + 1) * pitch, amp);
    for (let i = 0; i + 1 < n; i++) {
      patch(out, 'statue', a[i], a[i + 1], b[i + 1], b[i], PLEAT);
      patch(out, 'statue', b[i], b[i + 1], c[i + 1], c[i], UNDER);
    }
  }
}
const spread = (a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n);
/** Value of a table by x at body angle a; behind the sides it keeps the value of the side. */
const across = (table, a) => key(table, 1.2 * Math.sin(Math.max(-Math.PI / 2, Math.min(Math.PI / 2, a))))[0];

/** The robe round the body: pleats over the chest, the right leg, and long folds that swing under them to the left. */
function robe(out, d) {
  const n = pick(d, 7, 11, 20, 40),
    [a0, a1] = [-2.45, 2.2];
  const angle = spread(a0, a1, n),
    hi = angle.map((a) => across(NECKLINE, a));
  if (d < 2) {
    const lo = HEM - 0.05,
      ys = pick(d, [0, 0.12, 0.42, 0.62, 0.8, 1], [0, 0.05, 0.14, 0.3, 0.46, 0.58, 0.68, 0.76, 0.87, 1]);
    sheet(out, 'statue', ys.map((t) => angle.map((a, i) => body(mix(lo, hi[i], t), a, 0.02))), PLEAT);
  } else {
    const pitch = pick(d, 0, 0, 0.36, 0.176),
      amp = pick(d, 0, 0, 0.045, 0.036);
    const S = (list) => (y, i, e) => body(y, list[i], e);
    // Chest and waist.
    const low = angle.map((a) => across(GROIN, a));
    pleats(out, S(angle), (r, i) => mix(low[i], hi[i], (r - 7.8) / 1.92), low, hi, 7.8, 9.72, pitch, amp);
    // Long folds: nested curves from the turned-up corner on the right, along the hem and up the left side.
    const m = pick(d, 0, 0, 10, 26),
      [flat, bend, up] = pick(d, null, null, [4, 3, 5], [9, 7, 12]);
    const curve = (t) => {
      const end = mix(0.03, a1, t),
        y0 = 3.02 - 1.5 * t,
        r = 0.72 * (1 - 0.3 * t),
        h = 1.15 + 0.35 * t,
        rise = (1 - t) * 0.2,
        top = across(GROIN, end);
      const p = [];
      for (let i = 0; i <= flat; i++) {
        const a = mix(a0, end - r, i / flat);
        p.push([a, Math.max(HEM, y0 + rise * Math.pow(Math.max(0, Math.min(1, (-0.75 - a) / 0.9)), 1.5))]);
      }
      for (let i = 1; i <= bend; i++) {
        const q = ((i / bend) * Math.PI) / 2;
        p.push([end - r + r * Math.sin(q), Math.max(HEM, y0 + h * (1 - Math.cos(q)))]);
      }
      for (let i = 1; i <= up; i++) p.push([end, mix(y0 + h, top, i / up)]);
      return p;
    };
    const relief = (i) => (i % 2 ? 1 : 0) * (i === 0 || i === m ? 0 : i / m < 0.32 ? 0.012 : 0.034);
    const strips = Array.from({ length: m + 1 }, (_, i) => curve(i / m).map(([a, y]) => body(y, a, relief(i))));
    for (let i = 0; i < m; i++) for (let j = 0; j + 1 < strips[i].length; j++) patch(out, 'statue', strips[i + 1][j], strips[i + 1][j + 1], strips[i][j + 1], strips[i][j], i % 2 && i / m > 0.32 ? UNDER : PLEAT);
    // Level pleats round the right leg, ending on the innermost long fold.
    const inner = curve(0),
      k = pick(d, 0, 0, 12, 24),
      legs = [...spread(a0, -0.6, k / 2), ...spread(-0.6, 0.03, k / 2).slice(1)];
    const floor = legs.map((a, i) => {
      if (i === legs.length - 1) return inner[flat + bend][1];
      const j = inner.findIndex((p) => p[0] > a);
      return mix(inner[j - 1][1], inner[j][1], (a - inner[j - 1][0]) / (inner[j][0] - inner[j - 1][0]));
    });
    pleats(out, S(legs), (r, i) => r + across(LEG, legs[i]), floor, legs.map((a) => across(GROIN, a)), 2.9, 8.1, pitch, amp);
  }
  // Dark cloth close behind the pleats, for the small gaps where two sets of them meet; deeper where the hem flares.
  if (d > 1) {
    const flared = [HEM, 3.15, 3.3, 3.45].map((y) => angle.map((a) => body(y, a, -0.12)));
    sheet(out, 'statue', [...flared, ...spread(0, 1, pick(d, 0, 0, 6, 12)).map((t) => angle.map((a, i) => body(mix(3.5, hi[i], t), a, -0.05)))], DEEP);
  }
  // Skin above the robe's edge, and the edge itself.
  const m = pick(d, 2, 3, 5, 9);
  sheet(out, 'statue', Array.from({ length: m + 1 }, (_, j) => angle.map((a, i) => body(mix(hi[i], TOP_Y, j / m), a, -0.02))), SKIN);
  if (d === 3) sheet(out, 'statue', [angle.map((a, i) => body(hi[i] - 0.05, a, 0.045)), angle.map((a, i) => body(hi[i], a, 0.045)), angle.map((a, i) => body(hi[i] + 0.012, a, -0.02))], SKIN);
  // The plain underskirt and its underside.
  const skirt = [2.23, 2.3, HEM - 0.02, HEM + 0.06].filter((_, i) => d > 1 || i % 2 === 0 || i === 3).map((y) => angle.map((a) => body(Math.min(y, HEM - 0.012), a, y > HEM ? 0.03 : 0)));
  sheet(out, 'statue', skirt, SKIN);
  const under = skirt[0];
  for (let i = 0; i + 1 < under.length; i++) tri(out, 'statue', [0, 2.23, 0.4], under[i + 1], under[i], DEEP);
}

/** The end of the robe hanging over the left arm to the ankle: height, front edge x and z, outer x. */
const FALL = [
  [2.25, 1.45, 1.8, 2.02],
  [4.4, 1.46, 1.68, 2.08],
  [6.6, 1.46, 1.58, 2.13],
  [8.2, 1.45, 1.52, 2.15],
  [9.2, 1.44, 1.48, 2.13],
  [9.9, 1.42, 1.42, 2.02],
  [10.3, 1.3, 1.12, 1.94],
  [10.65, 1.18, 0.86, 1.84],
  [10.85, 1.1, 0.68, 1.68],
  [10.98, 1.05, 0.5, 1.42],
  [11.03, 1.02, 0.35, 1.15],
];
function fall(out, d) {
  const n = pick(d, 3, 5, 9, 18),
    back = -1.15,
    mid = 0.35;
  // Columns run from the front edge round the arm and back to the cliff.
  const S = (y, t, e = 0) => {
    const [xf, zf, xo] = key(FALL, y),
      f = xf + 0.12;
    if (t < 0.6) {
      const a = (t / 0.6) * (Math.PI / 2);
      return [f + (xo + e - f) * Math.sin(a), y, mid + (zf + e - mid) * Math.cos(a)];
    }
    return [xo + e - 0.06 * ((t - 0.6) / 0.4), y, mix(mid, back, (t - 0.6) / 0.4)];
  };
  const T = Array.from({ length: n + 1 }, (_, i) => i / n);
  const lo = T.map(() => 2.25),
    hi = T.map((t) => (t < 0.15 ? 9.93 + (t / 0.15) * 0.5 : Math.min(11.03, 10.43 + (t - 0.15) * 1.7)));
  const lift = T.map((t) => -0.8 * Math.log(1 - Math.min(0.96, 1 - t * 1.02 + 0.0)) - 0.02);
  if (d > 1) pleats(out, (y, i, e) => S(y, T[i], e), (r, i) => r + lift[i], lo, hi, 2.25 - Math.max(...lift), 11.1, pick(d, 0, 0, 0.42, 0.19), pick(d, 0, 0, 0.045, 0.036));
  else sheet(out, 'statue', pick(d, [0, 0.6, 1], [0, 0.3, 0.6, 0.87, 1]).map((t) => T.map((u, i) => S(mix(lo[i], hi[i], t), u))), PLEAT);
  // Its inner side, seen past the figure's back from beside the cliff.
  if (d > 1) sheet(out, 'statue', FALL.map(([y, , , xo]) => [back, -0.4, mid].map((z) => [xo - 0.1, y, z])), DEEP);
  if (d > 1) sheet(out, 'statue', spread(0, 1, pick(d, 0, 0, 7, 14)).map((t) => T.map((u, i) => S(mix(lo[i], hi[i] - 0.02, t), u, -0.05))), DEEP);
  // The flat front edge, and the hollow between the hanging cloth and the body with its upright folds.
  const ys = pick(d, [2.25, 9.93], [2.25, 6.6, 9.93], [2.25, 4.4, 6.6, 8.2, 9.93], [2.25, 3.4, 4.4, 5.5, 6.6, 7.4, 8.2, 9.2, 9.93]);
  sheet(out, 'statue', ys.map((y) => {
    const [xf, zf] = key(FALL, y);
    return [[xf - 0.03, y, zf - 0.1], [xf, y, zf], [xf + 0.12, y, zf + (d > 1 ? 0.04 : 0.005)]];
  }), SKIN);
  const m = pick(d, 1, 2, 4, 10);
  sheet(out, 'statue', [...ys, ...(d > 1 ? [10.3, 10.65, 10.85] : [])].map((y) => {
    const [xf, zf] = key(FALL, y);
    return Array.from({ length: m + 1 }, (_, i) => [mix(1.0, xf - 0.03, i / m) + (d === 3 && i < m ? (i % 2 ? 0.03 : -0.03) : 0), y, mix(0.6, zf - 0.1, i / m)]);
  }), d === 3 ? (i) => (i % 2 ? PLEAT : DEEP) : DEEP);
  // The broken lower end.
  const [xf, zf] = key(FALL, 2.25),
    c = [1.5, 2.25, 0.3];
  const ring = [[1.0, 2.25, 0.6], [xf - 0.03, 2.25, zf - 0.1], [xf, 2.25, zf], ...T.map((t) => S(2.25, t, 0.02))];
  for (let i = 0; i + 1 < ring.length; i++) if (Math.hypot(ring[i][0] - ring[i + 1][0], ring[i][2] - ring[i + 1][2]) > 1e-3) tri(out, 'statue', c, ring[i + 1], ring[i], DEEP);
}

/** Both arms and hands. */
function arms(out, d) {
  const n = pick(d, 5, 7, 10, 18),
    some = (rows) => (d > 1 ? rows : rows.filter((_, i) => i % 2 === 0 || i === rows.length - 1));
  // The right arm: down from the bare shoulder, then the forearm up and forward to the raised hand.
  stack(out, 'statue', some([[8.1, -1.63, 0.42, 0.14, 0.2], [8.22, -1.63, 0.38, 0.27, 0.42], [8.5, -1.6, 0.26, 0.35, 0.58], [9, -1.53, 0.12, 0.38, 0.58], [9.6, -1.44, 0.06, 0.39, 0.54], [10.2, -1.32, 0.08, 0.39, 0.51], [10.6, -1.23, 0.12, 0.36, 0.45], [10.85, -1.1, 0.18, 0.24, 0.32]]), n, SKIN);
  stack(out, 'statue', some([[8.08, -1.6, 0.5, 0.1, 0.12], [8.18, -1.61, 0.54, 0.24, 0.27], [8.4, -1.66, 0.6, 0.35, 0.38], [8.8, -1.72, 0.74, 0.4, 0.42], [9.3, -1.79, 0.9, 0.365, 0.38], [9.85, -1.87, 1.05, 0.3, 0.32], [10.3, -1.92, 1.16, 0.235, 0.26], [10.42, -1.93, 1.18, 0.222, 0.255]]), n, SKIN);
  stack(out, 'statue', some([[10.4, -1.93, 1.18, 0.215, 0.25], [10.46, -1.93, 1.19, 0.275, 0.34], [10.62, -1.94, 1.2, 0.295, 0.39], [10.85, -1.95, 1.2, 0.26, 0.385], [11.1, -1.96, 1.19, 0.195, 0.36], [11.24, -1.96, 1.18, 0.16, 0.34]]), n, SKIN);
  const tube = (p, a) => {
    for (let i = 0; i + 1 < p.length; i++) rod(out, 'statue', p[i], p[i + 1], a[i], a[i + 1], SKIN, pick(d, 3, 4, 5, 7));
  };
  if (d < 2) stack(out, 'statue', [[11.2, -1.96, 1.18, 0.15, 0.34], [11.8, -1.92, 1.2, 0.05, 0.2]], pick(d, 4, 5), SKIN);
  else
    for (const [z, y] of [[1.45, 11.6], [1.28, 11.78], [1.1, 11.82], [0.93, 11.68]]) tube([[-1.965, 11.12, z], [-1.95, mix(11.2, y, 0.55), z + 0.01], [-1.92, y - 0.05, z + 0.01], [-1.91, y, z + 0.01]], [0.112, 0.1, 0.075, 0.02]);
  if (d) tube([[-1.78, 10.55, 1.02], [-1.68, 10.85, 0.92], [-1.655, 11.1, 0.9], [-1.655, 11.2, 0.9]], [0.17, 0.125, 0.1, 0.03]);
  if (d > 1) rod(out, 'statue', [-1.66, 10.75, 0.9], [-1.36, 10.72, 0.45], 0.1, 0.12, SKIN, 5);
  // The left forearm inside the hanging cloth and the hand that gathers the robe at the shoulder.
  stack(out, 'statue', some([[8.9, 1.62, 1.1, 0.12, 0.2], [9.3, 1.55, 1.16, 0.22, 0.28], [9.65, 1.44, 1.23, 0.24, 0.27], [9.95, 1.32, 1.29, 0.22, 0.23]]), n, SKIN);
  stack(out, 'statue', some([[9.9, 1.29, 1.28, 0.21, 0.21], [10.0, 1.29, 1.29, 0.27, 0.25], [10.25, 1.26, 1.28, 0.33, 0.27], [10.55, 1.22, 1.24, 0.37, 0.26], [10.8, 1.18, 1.2, 0.36, 0.22], [10.88, 1.17, 1.18, 0.33, 0.17]]), n, SKIN);
  if (d < 2) return;
  for (const [x, y, a] of [[0.9, 11.02, 0.09], [1.07, 10.98, 0.085], [1.22, 10.98, 0.085]]) tube([[x + 0.02, 10.72, 1.22], [x - 0.01, y - 0.02, 1.2], [x - 0.03, y - 0.03, 1.02], [x - 0.06, y - 0.32, 0.86]], [a, a, a * 0.95, a * 0.8]);
  tube([[1.36, 10.72, 1.2], [1.34, 11.0, 1.2], [1.3, 11.2, 1.16], [1.27, 11.24, 1.06]], [0.115, 0.11, 0.1, 0.06]);
}

/** Sections of the head: height, half-width, front and back. */
const HEAD = [
  [11.22, 0.2, 1.0, 0.1],
  [11.28, 0.35, 1.13, -0.05],
  [11.42, 0.49, 1.22, -0.2],
  [11.65, 0.59, 1.28, -0.32],
  [11.9, 0.635, 1.3, -0.38],
  [12.2, 0.665, 1.29, -0.4],
  [12.5, 0.675, 1.26, -0.4],
  [12.8, 0.65, 1.2, -0.36],
  [13.0, 0.58, 1.09, -0.26],
  [13.16, 0.48, 0.96, -0.12],
  [13.29, 0.35, 0.8, 0.04],
  [13.38, 0.22, 0.66, 0.2],
];
function headAt(y, a, e = 0) {
  const [w, f, k] = key(HEAD, y),
    s = Math.sin(a),
    c = Math.cos(a);
  return [(w + e) * Math.sign(s) * Math.pow(Math.abs(s), 0.95), y, (f + k) / 2 + ((f - k) / 2 + e) * Math.sign(c) * Math.pow(Math.abs(c), 0.92)];
}
/** Lower edge of the hair by angle from the front. */
const hairline = (a) => (Math.abs(a) < 0.95 ? 12.84 : Math.abs(a) < 1.35 ? 12.62 : 11.75);
const bump = (u, v) => Math.pow(Math.max(0, 1 - u * u - v * v), 0.8);
/** How far the features stand out of the smooth face at (x, y): nose, eyes, lips, chin. */
function feature(x, y) {
  const t = Math.max(0, Math.min(1, (12.5 - y) / 0.52)),
    u = Math.abs(x),
    eye = 0.33;
  const nose = y > 11.905 && y < 12.62 ? (0.045 + 0.15 * Math.pow(t, 1.3)) * Math.max(0, 1 - Math.pow(u / mix(0.075, 0.115, t), 2)) * Math.min(1, (12.62 - y) / 0.12) + 0.075 * bump((u - 0.105) / 0.062, (y - 11.965) / 0.075) : 0;
  const socket = -0.05 * Math.exp(-Math.pow((u - eye) / 0.17, 2) - Math.pow((y - 12.44) / 0.1, 2));
  const ball = 0.085 * bump((u - eye) / 0.18, (y - 12.385) / 0.085);
  const lips = 0.075 * bump(x / 0.235, (y - 11.8 - 0.25 * x * x) / 0.055) + 0.095 * bump(x / 0.195, (y - 11.695 - 0.6 * x * x) / 0.065);
  return nose + socket + ball + lips + 0.035 * Math.exp(-Math.pow(x / 0.17, 2) - Math.pow((y - 11.46) / 0.1, 2)) + 0.03 * Math.exp(-Math.pow((u - 0.4) / 0.16, 2) - Math.pow((y - 11.98) / 0.2, 2));
}
/** A point of the face at (x, y), e in front of the skin. */
function onFace(x, y, e = 0) {
  const [w] = key(HEAD, y);
  const p = headAt(y, Math.asin(Math.max(-1, Math.min(1, Math.sign(x) * Math.pow(Math.abs(x) / w, 1 / 0.95)))));
  return [p[0], y, p[2] + feature(x, y) + e];
}

/** Head, ears, neck, hair of small curls, and the stone flame on top. */
function head(out, d) {
  const n = pick(d, 8, 12, 18, 28);
  const ring = (y) => Array.from({ length: n }, (_, i) => headAt(y, (i / n) * 2 * Math.PI));
  const ys = pick(d, [11.22, 11.42, 12.2, 12.8, 13.38], [11.22, 11.3, 11.6, 12.2, 12.84, 13.16, 13.38], HEAD.map((r) => r[0]), [11.22, 11.28, 11.35, 11.42, 11.53, 11.65, 11.78, 11.9, 12.05, 12.2, 12.35, 12.5, 12.62, 12.72, 12.84, 13.0, 13.16, 13.29, 13.38]);
  sheet(out, 'statue', ys.map(ring), (i, j) => {
    const a = ((i + 0.5) / n) * 2 * Math.PI;
    return (ys[j] + ys[j + 1]) / 2 > hairline(a > Math.PI ? a - 2 * Math.PI : a) ? HAIR : FACE;
  }, true);
  if (d > 0) {
    // The face proper: a fine sheet just proud of the head, with the features in it.
    const half = pick(d, 0, [0, 0.12, 0.33, 0.58], [0, 0.07, 0.13, 0.2, 0.33, 0.46, 0.58], [0, 0.03, 0.06, 0.085, 0.11, 0.14, 0.17, 0.21, 0.25, 0.29, 0.33, 0.37, 0.41, 0.45, 0.49, 0.54, 0.585]);
    const xs = [...half.slice(1).map((x) => -x).reverse(), ...half];
    const rows = pick(d, 0, [11.36, 11.7, 11.89, 11.93, 12.39, 12.6, 12.82], [11.3, 11.46, 11.6, 11.7, 11.75, 11.8, 11.86, 11.9, 11.95, 12.1, 12.3, 12.39, 12.47, 12.6, 12.82], [11.27, 11.33, 11.4, 11.47, 11.54, 11.6, 11.64, 11.67, 11.7, 11.73, 11.755, 11.78, 11.805, 11.83, 11.87, 11.9, 11.91, 11.94, 11.97, 12.0, 12.05, 12.12, 12.2, 12.27, 12.31, 12.34, 12.37, 12.4, 12.43, 12.46, 12.49, 12.53, 12.58, 12.64, 12.72, 12.83]);
    sheet(out, 'statue', rows.map((y) => {
      const w = key(HEAD, y)[0];
      return xs.map((x) => {
        const u = (x / 0.585) * Math.min(0.585, w * 0.9);
        return onFace(u, y, Math.abs(x) > 0.57 ? -0.01 : 0.008);
      });
    }), FACE);
  }
  stack(out, 'statue', [[10.8, 0, 0.35, 0.72, 0.52], [10.98, 0, 0.38, 0.6, 0.47], [11.15, 0, 0.42, 0.52, 0.45], [11.45, 0, 0.42, 0.5, 0.45]], n, SKIN);
  // The ring and flame (siraspata), fluted like folded leaves.
  turn(out, 'statue', [0, 0.45], d > 1 ? [[13.3, 0.3], [13.37, 0.37], [13.48, 0.38], [13.56, 0.32], [13.62, 0.25]] : [[13.3, 0.36], [13.6, 0.28]], pick(d, 5, 6, 10, 16), HAIR);
  const m = pick(d, 5, 6, 12, 20);
  stack(out, 'statue', pick(d, [[13.5, 0.03, 0.45, 0.24, 0.14], [14.4, 0.03, 0.45, 0.14, 0.08]], [[13.5, 0.03, 0.45, 0.22, 0.14], [13.8, 0.03, 0.45, 0.28, 0.16], [14.42, 0.03, 0.45, 0.12, 0.07]], null, null) ?? [[13.55, 0.03, 0.45, 0.2, 0.13], [13.62, 0.03, 0.45, 0.255, 0.155], [13.76, 0.03, 0.45, 0.28, 0.165], [14.0, 0.03, 0.45, 0.262, 0.15], [14.2, 0.03, 0.45, 0.235, 0.13], [14.33, 0.03, 0.45, 0.19, 0.1], [14.43, 0.04, 0.45, 0.1, 0.05]], m, FLAME, d > 1 ? (i) => (i % 2 ? 0.86 : 1) : undefined);
  if (d === 0) return;
  // Ears with long lobes.
  for (const s of [-1, 1]) {
    const F = s > 0 ? facade([0.665, 0.42], [0, -1]) : facade([-0.665, 0.42], [0, 1]);
    const outline = d > 1
      ? [[-0.17, 12.3], [-0.14, 12.0], [-0.09, 11.65], [-0.13, 11.42], [-0.07, 11.33], [0.06, 11.32], [0.1, 11.42], [0.05, 11.65], [0.06, 11.9], [0.13, 12.1], [0.17, 12.3], [0.12, 12.42], [0, 12.47], [-0.12, 12.42]]
      : [[-0.14, 12.4], [-0.12, 11.34], [0.06, 11.34], [0.15, 12.4], [0, 12.54]];
    const P = (i, e) => {
      const [u, y] = outline[(i + outline.length) % outline.length];
      return F.P(u * s, y, e * (e > 0 ? 1 + 0.75 * Math.sin(Math.max(0, Math.min(1, (y - 11.95) / 0.45)) * 2.4) : 1));
    };
    const c = (e) => F.P(0, 12.0, e),
      e = 0.07;
    for (let i = 0; i < outline.length; i++) {
      const [a, b, A, B] = [P(i, e), P(i + 1, e), P(i, -0.1), P(i + 1, -0.1)];
      if (s > 0) {
        tri(out, 'statue', c(e + (d === 3 ? -0.03 : 0)), a, b, FACE);
        patch(out, 'statue', A, B, b, a, FACE);
      } else {
        tri(out, 'statue', c(e + (d === 3 ? -0.03 : 0)), b, a, FACE);
        patch(out, 'statue', B, A, a, b, FACE);
      }
    }
  }
  if (d < 2) return;
  for (const s of [-1, 1]) {
    // Brow ridges and the lines of the lids.
    const arc = (w, h, y, r, c) => {
      const m2 = d === 3 ? 9 : 4;
      const p = Array.from({ length: m2 + 1 }, (_, i) => {
        const u = (i / m2) * 2 - 1;
        return onFace(s * (0.33 + u * w), y + h * (1 - u * u) - 0.03 * (1 - u) * (u < 0 ? 1 : 0), 0.008);
      });
      for (let i = 0; i < m2; i++) rod(out, 'statue', p[i], p[i + 1], r, r, c, 4);
    };
    arc(0.25, 0.15, 12.52, 0.018, FACE);
    if (d === 3) {
      arc(0.19, 0.085, 12.4, 0.011, LINE);
      arc(0.185, -0.03, 12.375, 0.009, LINE);
    }
  }
  // Curls of the hair, row by row.
  const step = d === 3 ? 0.135 : 0.27;
  for (let y = 11.82, k = 0; y < 13.32; y += step * 0.92, k++) {
    const [w] = key(HEAD, y),
      m3 = Math.max(6, Math.round((2 * Math.PI * (w + 0.12)) / step));
    for (let i = 0; i < m3; i++) {
      const t = ((i + (k % 2) / 2) / m3) * 2 * Math.PI,
        a = t > Math.PI ? t - 2 * Math.PI : t;
      if (y < hairline(a) + 0.02 || Math.abs(a) > 2.5) continue;
      const h = step * 0.53,
        da = h / (w + 0.12);
      const hex = (r, e) => [[-1, 0], [-0.5, -0.87], [0.5, -0.87], [1, 0], [0.5, 0.87], [-0.5, 0.87]].map(([u, v]) => headAt(y + v * h * r, a + u * da * r, e));
      const [p, q] = [hex(1, 0), hex(0.72, step * 0.34)],
        c = headAt(y, a, step * 0.46);
      for (let j = 0; j < 6; j++) {
        const g = (j + 1) % 6;
        if (d === 3) {
          patch(out, 'statue', p[j], p[g], q[g], q[j], HAIR);
          tri(out, 'statue', c, q[j], q[g], HAIR);
        } else tri(out, 'statue', c, p[j], p[g], HAIR);
      }
    }
  }
  if (d < 3) return;
  // The mark on the bare breast.
  const F = facade([-0.66, 0], [1, 0]);
  const z0 = body(9.97, -0.6, -0.02)[2];
  for (let i = 0; i < 10; i++) {
    const p = (j, r, e) => F.P(r * Math.cos((j / 10) * 2 * Math.PI), 9.97 + r * Math.sin((j / 10) * 2 * Math.PI), z0 + e);
    quad4(out, 'statue', p(i, 0.05, 0.03), p(i, 0.085, 0.0), p(i + 1, 0.085, 0.0), p(i + 1, 0.05, 0.03), SKIN);
    tri(out, 'statue', F.P(0, 9.97, z0 + 0.045), p(i, 0.05, 0.03), p(i + 1, 0.05, 0.03), SKIN);
  }
}

/** Feet with their toes, on the pedestal. */
function feet(out, d) {
  const y0 = 1.42;
  for (const [s, ankle, toe] of [[-1, -0.46, -0.56], [1, 0.62, 0.75]]) {
    stack(out, 'statue', [[1.7, ankle, 1.15, 0.32, 0.46], [1.95, ankle, 1.15, 0.28, 0.35], [2.32, ankle, 1.15, 0.28, 0.31]], pick(d, 5, 6, 9, 14), SKIN);
    // The foot as arched slices from heel to ball.
    const m = pick(d, 3, 4, 6, 10);
    const slices = [[0.68, 0.18, 0.3], [0.8, 0.28, 0.44], [1.15, 0.33, 0.66], [1.5, 0.34, 0.64], [1.85, 0.37, 0.5], [2.2, 0.41, 0.38], [2.5, 0.42, 0.29], [2.6, 0.41, 0.24]].filter((_, i) => d > 1 || i % 2 === 0 || i === 7);
    const rows = slices.map(([z, w, h]) => {
      const c = mix(ankle, toe, Math.max(0, (z - 1.15) / 1.45));
      return Array.from({ length: m + 1 }, (_, i) => {
        const a = (i / m) * Math.PI;
        return [c - w * Math.cos(a) * -1, y0 + h * Math.pow(Math.sin(a), 0.6), z];
      });
    });
    // Rows run from heel to toe, so each strip is turned to face up and out.
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < m; i++) patch(out, 'statue', rows[j + 1][i], rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], SKIN);
    for (let i = 1; i < m; i++) tri(out, 'statue', rows.at(-1)[0], rows.at(-1)[i], rows.at(-1)[i + 1], SKIN);
    if (d === 0) continue;
    const inner = -s;
    for (const [i, [u, z, r]] of [[0.27, 2.72, 0.15], [0.045, 2.71, 0.112], [-0.12, 2.67, 0.1], [-0.262, 2.61, 0.092], [-0.38, 2.53, 0.085]].entries()) {
      if (d === 1 && i % 2) continue;
      const x = toe + inner * u;
      rod(out, 'statue', [x, y0 + r * 1.15, 2.4], [x, y0 + r * 1.02, z], r * 1.02, r, SKIN, pick(d, 4, 4, 6, 8));
      rod(out, 'statue', [x, y0 + r * 1.02, z], [x, y0 + r * 0.8, z + r * 0.85], r, r * 0.35, SKIN, pick(d, 4, 4, 6, 8));
    }
  }
}

/** The round lotus pedestal, the brick platform behind it and the round offering stone in front. */
function pedestal(out, d) {
  const n = pick(d, 8, 12, 24, 40),
    at = [0.14, 1.88];
  // The bell of lotus petals below, its edge gently scalloped, and the thick round slab on it.
  const bell = d > 1 ? [[-0.6, 2.4], [0.02, 2.4], [0.1, 2.34], [0.24, 2.14], [0.42, 1.98], [0.62, 1.86], [0.8, 1.76]] : [[-0.6, 2.42], [0.05, 2.42], [0.8, 1.72]];
  stack(out, 'statue', bell.map(([y, r]) => [y, at[0], at[1], r, r]), pick(d, 8, 12, 32, 56), LOTUS, d > 1 ? (i, y) => 1 + Math.max(0, 0.5 - y) * 0.09 * Math.abs(Math.cos((i / pick(d, 0, 0, 32, 56)) * 2 * Math.PI * 4)) : undefined);
  turn(out, 'statue', at, d > 1 ? [[0.78, 1.48], [0.9, 1.6], [1.08, 1.71], [1.25, 1.76], [1.38, 1.76], [1.42, 1.73]] : [[0.78, 1.55], [1.25, 1.76], [1.42, 1.74]], n, SLAB);
  box(out, 'brick', -4.25, -1, -1.6, 4.7, 1.4, 2.02, BRICK);
  box(out, 'statue', -2.42, 1.36, -1.4, 2.32, 1.418, 2.3, SLAB, true);
  for (const s of [-1, 1]) box(out, 'statue', s > 0 ? 1.7 : -2.42, 0.7, 1.6, s > 0 ? 2.32 : -1.6, 1.37, 2.28, LOTUS);
  const altar = [0.04, 6.33];
  turn(out, 'statue', altar, d > 1 ? [[-0.3, 0.84], [0.06, 0.84], [0.1, 0.74], [0.18, 0.72], [0.22, 0.6], [0.32, 0.52]] : [[-0.3, 0.8], [0.32, 0.6]], pick(d, 6, 8, 16, 28), STONED);
  turn(out, 'statue', altar, d > 1 ? [[0.3, 0.55], [0.42, 0.74], [0.52, 0.81], [0.58, 0.8]] : [[0.3, 0.6], [0.58, 0.8]], pick(d, 6, 8, 16, 28), ALTAR);
}

/** A cheap repeatable unevenness from grid places, 0 to 1. */
const rough = (i, j, k = 0) => {
  const v = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};
/** The cliff's face as seen from the court: height, left and right edge. */
const CLIFF = [
  [-1.5, -5.8, 2.85],
  [1.2, -5.76, 2.95],
  [4.1, -5.7, 3.42],
  [6.0, -5.45, 3.68],
  [7.6, -4.95, 4.0],
  [9.0, -4.5, 4.1],
  [10.4, -4.2, 4.18],
  [11.5, -3.68, 4.24],
  [12.4, -3.28, 4.02],
  [12.9, -3.05, 3.5],
  [13.35, -2.75, 2.3],
  [13.75, -2.5, 0.7],
  [14.0, -2.2, -0.4],
];
/** The cliff, the bank of rock beside it and the two boulders on that bank. */
function rock(out, d) {
  const m = pick(d, 4, 7, 14, 30),
    k = pick(d, 1, 2, 4, 6);
  const ys = pick(d, [0, 4, 7, 10, 12], [0, 2, 4, 5, 7, 8, 10, 12], null, null)?.map((i) => CLIFF[i][0]) ?? [...Array.from({ length: d === 3 ? 34 : 14 }, (_, i) => -1.5 + (i * 14.4) / (d === 3 ? 34 : 14)), 12.9, 13.35, 13.75, 14.0];
  const deep = (y) => mix(-9.5, -4.6, Math.pow(Math.max(0, y) / 14, 2));
  const ring = (y, j) => {
    const [x0, x1] = key(CLIFF, y),
      p = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m,
        x = mix(x0, x1, t);
      // The recess behind the figure, the swelling cliff on its right hand, squared ledges left by the chisel.
      const niche = x > -2.3 && x < 2.3 ? 0 : x < 0 ? 0.55 * Math.min(1, (-2.3 - x) / 0.5) : 0.1;
      const X = Math.floor((x + 6) / 0.95),
        Y = Math.floor((y + 2 + rough(X, 3, 9) * 1.2) / 1.5);
      const cut = d > 1 && y < 13 ? (rough(X, Y) > 0.66 ? 0.17 : rough(X, Y) > 0.42 ? 0.08 : 0) * (y < 10.4 ? 1 : 0.4) + rough(i, j, 1) * 0.05 : 0;
      p.push([x, y, -0.95 + niche - Math.max(0, y - 9.5) * 0.12 - cut - (i === 0 || i === m ? 0.55 : 0)]);
    }
    const z = deep(y);
    for (let i = 1; i <= k; i++) p.push([x1 + (d > 1 ? (rough(i, j, 2) - 0.4) * 0.4 : 0) - (i === k ? 0.8 : 0), y, mix(-1.9, z, i / k)]);
    for (let i = k; i >= 1; i--) p.push([x0 - (d > 1 ? (rough(i, j, 3) - 0.4) * 0.4 : 0) + (i === k ? 0.8 : 0), y, mix(-1.9, z, i / k)]);
    return p;
  };
  const rows = ys.map(ring),
    n = rows[0].length;
  const tone = (i, j) => {
    const [x, y] = rows[j][i];
    if (y > 13.3) return ROCKD[2];
    const dark = i > m || (x > 0.9 && y > 7.9 + rough(i, 1, 6) * 1.6);
    // Rain has streaked the face from top to bottom, so tones change sideways more than downwards.
    return dark ? ROCKD[Math.floor(rough(Math.floor(i / 2), Math.floor(j / 7), 4) * 3)] : ROCK[Math.floor(rough(Math.floor(i / 2), Math.floor(j / 6), 5) * 4)];
  };
  sheet(out, 'rock', rows, tone, true);
  const last = rows.at(-1),
    c = [mix(last[0][0], last[m][0], 0.5), 14.08, -2.8];
  for (let i = 0; i < n; i++) tri(out, 'rock', c, last[i], last[(i + 1) % n], ROCKD[2]);
  // The bank behind the north walls.
  const w = pick(d, 1, 3, 7, 14);
  const bank = [[-1.2, -1.7], [1.5, -1.9], [2.7, -2.4], [3.7, -3.7], [4.0, -8.6], [-1.2, -9.4]].map(([y, z], j) =>
    Array.from({ length: w + 1 }, (_, i) => {
      const t = i / w,
        g = d > 1 && j > 0 && j < 5 ? rough(i, j, 31) * 0.45 : 0;
      return [mix(2.4, 17, t) - (j > 1 && i === w ? j * 0.45 : 0), y > 0 ? y * (1 - 0.35 * t) - g * 0.5 : y, z - g];
    }));
  sheet(out, 'rock', bank, (i, j) => ROCK[Math.floor(rough(i, j, 32) * 4)]);
  const end = bank.map((r) => r[w]);
  for (let j = 1; j + 1 < end.length; j++) patch(out, 'rock', end[0], end[j + 1], end[j], end[0], ROCKD[0]);
  const boulder = (x, z, w2, b, y1, slope, seed) => {
    const u = pick(d, 6, 8, 12, 20);
    const list = [[-1, 0.96], [0.3, 0.97], [0.45, 1], [0.6, 0.99], [0.75, 1], [0.88, 0.97], [0.96, 0.9], [1, 0.74]].filter((_, i) => d > 0 || i % 3 === 0 || i === 7);
    const R = list.map(([f, s], j) =>
      Array.from({ length: u }, (_, i) => {
        const t = (i / u) * 2 * Math.PI,
          g = s * (0.95 + rough(i, d > 1 ? Math.floor(j / 2) : 0, seed) * 0.08);
        const [sx, cz] = [Math.sin(t), Math.cos(t)];
        const px = w2 * g * Math.sign(sx) * Math.pow(Math.abs(sx), 0.42);
        return [x + px + (d > 1 && j ? (rough(i, j, seed + 1) - 0.5) * 0.16 : 0), f < 0 ? f : (y1 - slope * px) * f, z + b * g * Math.sign(cz) * Math.pow(Math.abs(cz), 0.42)];
      }));
    sheet(out, 'rock', R, (i, j) => (j < 1 ? ROCK[1] : ROCKD[Math.floor(rough(Math.floor(i / 5), 0, seed + 2) * 3)]), true);
    const T = R.at(-1),
      e = [x, y1 + 0.12, z];
    for (let i = 0; i < u; i++) tri(out, 'rock', e, T[i], T[(i + 1) % u], ROCKD[2]);
  };
  boulder(7.15, -7.0, 2.95, 2.8, 12.0, 0.16, 11);
  boulder(13.8, -8.2, 2.9, 2.6, 9.7, 0.12, 23);
}

/** Coursed stone wall over a rectangle: plinth, ledge, string and coping, with short pilasters between. */
function wall(out, x0, z0, x1, z1, h, d, skip = () => false) {
  const ring = rect(x0, z0, x1, z1),
    k = h / 3.3;
  const profile = pick(d, [[0, -1.2], [0, h]], [[0.1, -1.2], [0.1, 0.6 * k], [0, 0.65 * k], [0, h]], [[0.14, -1.2], [0.14, 0.6 * k], [0, 0.66 * k], [0, 1.36 * k], [0.14, 1.4 * k], [0.12, 1.68 * k], [0, 1.74 * k], [0, 2.95 * k], [0.12, 3 * k], [0.12, h]], [[0.12, -1.2], [0.15, 0.3 * k], [0.12, 0.58 * k], [0, 0.66 * k], [0, 1.34 * k], [0.12, 1.4 * k], [0.15, 1.5 * k], [0.12, 1.66 * k], [0, 1.74 * k], [0, 2.38 * k], [0.09, 2.42 * k], [0.09, 2.6 * k], [0, 2.64 * k], [0, 2.95 * k], [0.12, 3 * k], [0.14, h - 0.05], [0.1, h]]);
  mould(out, 'masonry', ring, profile, STONE, { top: true, topColor: TOP });
  if (d < 2) return;
  for (const F of faces(ring)) {
    const m = Math.round(F.length / 1.5);
    if (F.length < 1.6) continue;
    for (let i = 0; i < m; i++) {
      const u = ((i + 0.5) * F.length) / m,
        [x, , z] = F.P(u, 0, 0.1);
      if (skip(x, z)) continue;
      const w = 0.19;
      for (const [a, b] of [[0.6, 1.4], [1.7, 2.42], ...(d === 3 ? [[2.6, 2.98]] : [])]) fbox(out, 'masonry', F, u - w, u + w, a * k, b * k, 0, 0.07, RIB);
    }
  }
}

/** The fluted slab that ends a wall at the passage: z0 to z1 along it at x. */
function jamb(out, s, x, z0, z1, h, d) {
  const F = s > 0 ? facade([x, (z0 + z1) / 2], [0, 1]) : facade([-x, (z0 + z1) / 2], [0, -1]),
    l = (z1 - z0) / 2;
  fbox(out, 'masonry', F, -l, l, -1, h, -0.4, 0.05, STONE);
  if (d < 2) return;
  const m = d === 3 ? 7 : 4;
  for (let i = 0; i < m; i++) {
    const u = -l + ((i + 0.5) * 2 * l) / m;
    fbox(out, 'masonry', F, u - (l / m) * 0.62, u + (l / m) * 0.62, 0, h - 0.04, 0.03, i % 2 ? 0.1 : 0.15, i % 2 ? STONED : STONE);
  }
}

/** What is left of the image house: outer wall, front wall with its opening, and the thick walls of the shrine. */
function house(out, d) {
  box(out, 'sand', -3.62, -0.5, 1.95, 3.62, 0.03, 19.6, SAND);
  for (const s of [-1, 1]) {
    const W = (x0, z0, x1, z1, h, skip) => wall(out, Math.min(s * x0, s * x1), z0, Math.max(s * x0, s * x1), z1, h, d, skip);
    box(out, 'sand', Math.min(s * 3.6, s * 9.95), -0.5, 10.4, Math.max(s * 3.6, s * 9.95), 0.028, 16.8, SAND);
    W(3.72, 16.75, 11.3, 18.8, 3.3);
    jamb(out, s, 3.72, 16.72, 18.86, 3.55, d);
    W(9.9, -0.6, 11.3, 16.7, 2.95);
    W(3.72, 5.95, 7.35, 10.45, 3.2);
    jamb(out, s, 3.72, 9.35, 10.5, 3.32, d);
    // The doorway beside the figure, with its lintel and the masonry left standing on it.
    W(3.72, 2.0, 7.35, 4.65, 3.3);
    const [a, b] = [Math.min(s * 3.7, s * 7.35), Math.max(s * 3.7, s * 7.35)];
    box(out, 'masonry', a - 0.06, 2.95, 4.45, b + 0.06, 3.32, 6.15, STONED, true);
    mould(out, 'masonry', rect(s > 0 ? a + 0.1 : b - 2.3, 3.1, s > 0 ? a + 2.3 : b - 0.1, 6.2), [[0, 3.28], [0, 4.0]], STONED, { top: true, topColor: TOP });
    if (d > 1) box(out, 'masonry', s > 0 ? a - 0.02 : b - 0.46, 3.28, 3.0, s > 0 ? a + 0.46 : b + 0.02, 3.9, 6.25, STONE);
    // A low back wall closes the walk round the shrine.
    W(7.3, -0.6, 9.95, 0.5, 2.6);
  }
}

function draw(out, d) {
  house(out, d);
  rock(out, d);
  pedestal(out, d);
  feet(out, d);
  robe(out, d);
  fall(out, d);
  arms(out, d);
  head(out, d);
}

const build = (detail, maxTriangles) =>
  layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['sand', 'brick', 'rock', 'masonry', 'statue'] });
export const buildSkyline = build(0, 1000);
export const buildDistrict = build(1, 4000);
export const buildStreet = build(2, 16000);
export const buildCloseup = build(3, 64000);
