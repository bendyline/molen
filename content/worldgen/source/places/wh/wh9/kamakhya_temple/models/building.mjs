/**
 * Kamakhya Temple on Nilachal Hill in Guwahati, rebuilt in 1565 and lengthened by the Ahom kings: a sixteen-sided
 * beehive dome of brick on an older carved stone base ringed by little turrets, a square chamber under a curved
 * Bengal roof with its vaulted porch, a flat-roofed hall with five domed cupolas, and a long hall with a rounded end
 * under a roof like an upturned boat.
 *
 * Sizes come from cameras solved together on two photographs from the north-west with people in them for scale, set
 * against the mapped outline of 38.4 by 18.7 m. Z runs from the dome to the rounded end (west by north), X to the
 * south; the origin is the middle of the temple.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, figure, flat, pennant, pick, rod, star, turn } from './indic.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  plaster: { slot: 'foundation', graph: 'plaster_lime', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.8 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.65 },
};
const BRICK = rgb('a08c6d'),
  BRICKD = rgb('7f6d55'),
  STONE = rgb('9a8a72'),
  STONED = rgb('766855'),
  LIGHT = rgb('b0a18a'),
  TURRET = rgb('b4aea2'),
  CHALA = rgb('7d766b'),
  BASALT = rgb('665a4e'),
  CREAM = rgb('ddd2bd'),
  WHITE = rgb('e4dfd4'),
  ORANGE = rgb('c97f5c'),
  ORANGED = rgb('ad6546'),
  BOAT = rgb('b0806a'),
  PORCH = rgb('c56f3c'),
  RED = rgb('9c3f2b'),
  GOLD = rgb('d8a23c'),
  STATUE = rgb('5d5148'),
  FLAG = rgb('d3301f'),
  DARK = rgb('1a1310');

/** Middle of the dome and of the hall with five cupolas. */
const D = [0, -13.5],
  P = [0, 5.5];
const RAD = Math.PI / 180;

/** The stone base: a wide middle face to each side and three narrow piers round every corner. */
const PIERS = [];
for (let q = 0; q < 4; q++)
  for (const [a, w, r] of [[0, 1.42, 5.95], [23.5, 0.56, 5.72], [45, 0.56, 5.72], [66.5, 0.56, 5.72]]) {
    const A = (q * 90 + a) * RAD;
    PIERS.push({ a: q * 90 + a, w, r, F: facade(D, [Math.cos(A), -Math.sin(A)]) });
  }
/** The plan of the base moved out by o: two corners to a pier and a hollow between neighbours. */
function baseRing(o, deep = 0.45) {
  const ring = [];
  PIERS.forEach((p, i) => {
    const n = PIERS[(i + 1) % PIERS.length];
    for (const s of [-1, 1]) {
      const [x, , z] = p.F.P(s * (p.w + o * 0.6), 0, p.r + o);
      ring.push([x, z]);
    }
    const end = Math.atan((p.w + o * 0.6) / (p.r + o)) / RAD + p.a,
      start = n.a + (n.a < p.a ? 360 : 0) - Math.atan((n.w + o * 0.6) / (n.r + o)) / RAD;
    const m = ((end + start) / 2) * RAD,
      r = 5.72 + o - deep;
    ring.push([D[0] + r * Math.sin(m), D[1] + r * Math.cos(m)]);
  });
  return ring;
}

/** A turret of the ring: a six-sided body under a curved, drooping roof, with a pot and a red flag. */
function turret(out, F, r, w, h, d, flag) {
  const c = F.P(0, 0, r),
    at = [c[0], c[2]],
    y = 3.36;
  const turnBy = Math.atan2(c[0] - D[0], c[2] - D[1]);
  const n = d < 2 ? 4 : 6,
    rot = Math.PI / 2 - turnBy + Math.PI / n;
  const k = d < 2 ? 1.25 : 1.1;
  turn(out, 'stone', at, d < 2 ? [[y, w * k], [y + h * 0.5, w * k]] : [[y, w * k * 1.08], [y + h * 0.05, w * k * 1.08], [y + h * 0.08, w * k], [y + h * 0.46, w * k], [y + h * 0.5, w * k * 1.12]], n, TURRET, { rotation: rot });
  turn(out, 'stone', at, d < 2 ? [[y + h * 0.48, w * 1.5], [y + h, 0]] : [[y + h * 0.48, w * 1.32], [y + h * 0.53, w * 1.36], [y + h * 0.66, w * 1.08], [y + h * 0.8, w * 0.64], [y + h * 0.92, w * 0.2], [y + h * 0.94, 0.05]], n, CHALA, { rotation: rot, capBottom: d > 1 });
  if (d < 2) return;
  turn(out, 'stone', at, d === 3 ? [[y + h * 0.9, 0.07], [y + h * 0.95, 0.15], [y + h * 0.99, 0.06], [y + h * 1.03, 0.11], [y + h * 1.08, 0.04], [y + h * 1.16, 0]] : [[y + h * 0.9, 0.12], [y + h * 1.14, 0]], d === 3 ? 7 : 4, CHALA);
  if (d < 3) return;
  // A round boss and slim shafts on the outer face.
  const G = { P: (u, Y, e) => F.P(u, Y, r + w * k * 0.88 + e) };
  fan(out, 'stone', Array.from({ length: 10 }, (_, i) => G.P(0.13 * Math.cos((i / 10) * 2 * Math.PI), y + h * 0.27 + 0.13 * Math.sin((i / 10) * 2 * Math.PI), 0.04)), LIGHT);
  if (!flag) return;
  rod(out, 'stone', [at[0], y + h * 1.1, at[1]], [at[0], y + h * 1.62, at[1]], 0.018, 0.015, CHALA);
  pennant(out, 'roof', [at[0], y + h * 1.6, at[1]], [0.35, 0.94], 0.5, 0.3, FLAG);
}

/** The dome: a sixteen-sided beehive in brick courses, its stone and gold finial. */
const DOME = [[3.3, 4.85], [5.7, 4.78], [7.5, 4.58], [8.8, 4.26], [10, 3.72], [11, 3.1], [11.9, 2.32], [12.5, 1.66], [12.95, 1]];
/** Rows of a banded dome from its outline: every course ends in a thin projecting edge. */
function bands(outline, n, lip, d) {
  const y0 = outline[0][0],
    y1 = outline.at(-1)[0];
  const at = (y) => {
    const i = Math.max(1, outline.findIndex(([Y]) => Y >= y - 1e-9)),
      [[a, r], [b, s]] = [outline[i - 1], outline[i]];
    return r + ((s - r) * (y - a)) / (b - a);
  };
  const rows = [];
  for (let i = 0; i < n; i++) {
    // Courses get lower toward the top, as the slope flattens.
    const f = (k) => y0 + (y1 - y0) * (1 - Math.pow(1 - k / n, 1.35)),
      y = f(i),
      Y = f(i + 1),
      h = Y - y;
    rows.push([y, at(y)]);
    if (d === 3) rows.push([y + h * 0.7, at(y + h * 0.7)], [y + h * 0.72, at(y + h * 0.7) + lip], [y + h * 0.92, at(y + h * 0.92) + lip]);
    else rows.push([y + h * 0.7, at(y + h * 0.7) + lip]);
  }
  rows.push([y1, at(y1)]);
  return rows;
}
/** The base: mouldings, carved wall and cornice, and the coping on which the turrets stand. */
function base(out, d) {
  const rows = pick(
    d,
    [[0.25, -1.4], [0.25, 0.9], [0, 1.1], [0.05, 3.4]],
    [[0.35, -1.4], [0.35, 0.5], [0.12, 1.1], [0, 1.2], [0, 2.9], [0.14, 3.0], [0.14, 3.4]],
    [[0.4, -1.4], [0.4, 0.26], [0.22, 0.34], [0.34, 0.5], [0.34, 0.72], [0.16, 0.8], [0.22, 0.95], [0.22, 1.14], [0, 1.2], [0, 2.72], [0.14, 2.82], [0.05, 2.94], [0.2, 3.06], [0.2, 3.18], [0.04, 3.4]],
    [[0.42, -1.4], [0.42, 0.18], [0.34, 0.26], [0.22, 0.3], [0.22, 0.38], [0.34, 0.44], [0.37, 0.56], [0.34, 0.68], [0.18, 0.74], [0.18, 0.82], [0.25, 0.88], [0.25, 1.1], [0.12, 1.16], [0, 1.18], [0, 2.66], [0.1, 2.72], [0.15, 2.8], [0.15, 2.88], [0.04, 2.92], [0.04, 2.98], [0.2, 3.04], [0.22, 3.12], [0.16, 3.24], [0.02, 3.38]],
  );
  const list = rows.map(([o, y]) => [baseRing(o), y]);
  for (let j = 0; j + 1 < list.length; j++) {
    const [[p, y], [q, Y]] = [list[j], list[j + 1]],
      top = Y > 2.7;
    for (let i = 0; i < p.length; i++) {
      const k = (i + 1) % p.length;
      quad4(out, 'stone', [p[i][0], y, p[i][1]], [p[k][0], y, p[k][1]], [q[k][0], Y, q[k][1]], [q[i][0], Y, q[i][1]], i % 3 ? STONED : top ? LIGHT : STONE);
    }
  }
  star(out, 'stone', list.at(-1)[0], D, rows.at(-1)[1], STONED);
}

function dome(out, d) {
  if (d === 0) turn(out, 'stone', D, [[-1.4, 6.35], [1, 6.2], [1.1, 5.95], [3.36, 6]], 10, STONE, { rotation: Math.PI / 10, capTop: true });
  else base(out, d);
  for (const { a, r, F, w } of PIERS) {
    if (a === 0) continue;
    if (d > 1) carving(out, F, r, w, d, a);
    if (w > 1) for (const s of [-1, 1]) turret(out, { P: (u, y, e) => F.P(u + s * 0.82, y, e) }, r - 0.5, 0.56, 1.75, d, s > 0);
    else turret(out, F, r - 0.42, 0.42, 1.75, d, (a / 22.5) % 2 < 1);
  }
  const n = pick(d, 10, 16, 16, 16);
  const rot = Math.PI / 16;
  if (d === 0) turn(out, 'stone', D, [[3.3, 4.9], [7.5, 4.65], [10, 3.8], [11.9, 2.4], [13, 0.95]], n, BRICK, { rotation: rot });
  else {
    const list2 = bands(DOME, pick(d, 0, 6, 17, 23), pick(d, 0, 0.05, 0.09, 0.09), d);
    // One colour for the courses, a darker one for the undersides.
    for (let j = 0; j + 1 < list2.length; j++) turn(out, 'stone', D, [list2[j], list2[j + 1]], n, d === 3 && j % 4 === 1 ? BRICKD : d === 3 && j % 4 >= 2 ? LIGHT : BRICK, { rotation: rot });
    if (d === 3) tileEnds(out, 'stone', D, list2, n, rot, 0.5, BRICKD);
  }
  const s = pick(d, 5, 6, 8, 12);
  turn(out, 'stone', D, d < 2 ? [[12.8, 1], [13.8, 0.7], [14.9, 0.38]] : [[12.85, 1.05], [13, 0.95], [13.1, 0.78], [13.5, 0.74], [13.82, 0.92], [13.94, 0.92], [14.02, 0.56], [14.3, 0.48], [14.5, 0.68], [14.6, 0.66], [14.68, 0.38], [14.92, 0.4], [15.08, 0.58], [15.16, 0.56], [15.36, 0.21]], s, BRICK);
  finial(out, D, 15.25, 1.5, 0.23, d);
}
/** Pointed tile ends hanging along every projecting edge of a banded dome. */
function tileEnds(out, slot, at, rows, n, rot, step, color) {
  const corner = (i, r) => [at[0] + r * Math.cos(rot + (i / n) * 2 * Math.PI), at[1] + r * Math.sin(rot + (i / n) * 2 * Math.PI)];
  for (let j = 2; j < rows.length - 8; j += 4) {
    const [y, r] = rows[j],
      h = rows[j + 1][0] - y;
    for (let i = 0; i < n; i++) {
      const F = wallFace(corner(i + 1, r), corner(i, r)),
        c = Math.max(2, Math.round(F.length / step));
      for (let k = 0; k < c; k++) {
        const u = ((k + 0.5) * F.length) / c,
          w = step * 0.2;
        tri(out, slot, F.P(u - w, y + h * 0.8, 0.012), F.P(u, y - h * 0.7, 0.03), F.P(u + w, y + h * 0.8, 0.012), color);
      }
    }
  }
}

/** A gilded finial of stacked pots: height h, greatest radius r. */
function finial(out, at, y, h, r, d, trident = false) {
  if (d < 2) return turn(out, 'gold', at, [[y, r], [y + h * 0.35, r * 0.9], [y + h, 0]], 4, GOLD);
  const rows = [[0, 0.95], [0.1, 1], [0.14, 0.55], [0.24, 0.5], [0.32, 0.88], [0.37, 0.9], [0.43, 0.4], [0.5, 0.42], [0.56, 0.7], [0.6, 0.7], [0.66, 0.3], [0.72, 0.45], [0.77, 0.4], [0.82, 0.18], [1, 0]];
  turn(out, 'gold', at, rows.filter((_, i) => d === 3 || i % 2 === 0).map(([k, s]) => [y + h * k, r * s]), d === 3 ? 10 : 6, GOLD);
  if (!trident || d < 3) return;
  const Y = y + h * 0.97;
  rod(out, 'gold', [at[0], Y, at[1]], [at[0], Y + 0.4, at[1]], 0.02, 0.008, GOLD);
  for (const s of [-1, 1]) {
    rod(out, 'gold', [at[0], Y + 0.1, at[1]], [at[0] + s * 0.1, Y + 0.17, at[1]], 0.016, 0.016, GOLD);
    rod(out, 'gold', [at[0] + s * 0.1, Y + 0.16, at[1]], [at[0] + s * 0.12, Y + 0.36, at[1]], 0.016, 0.005, GOLD);
  }
}

/** Figures between shafts on the narrow piers, sunk panels and a carved band on the wide faces. */
function carving(out, F, r, w, d, a) {
  if (w > 1) {
    fbox(out, 'stone', F, -w * 0.97, w * 0.97, 1.2, 1.5, r - 0.1, r + 0.16, LIGHT);
    const n = d === 3 ? 7 : 4;
    for (let i = 0; i < n; i++) {
      const u = -w + ((i + 0.5) * 2 * w) / n,
        t = (w / n) * 0.52;
      fbox(out, 'stone', F, u - t, u + t, 1.5, 2.66, r - 0.1, r + 0.09, i % 2 ? STONE : LIGHT);
      if (d === 3) for (let k = 0; k < 4; k++) fbox(out, 'stone', F, u - t * 0.55, u + t * 0.55, 1.6 + k * 0.26, 1.76 + k * 0.26, r, r + 0.12, k % 2 ? LIGHT : STONE);
    }
    if (d === 3) for (let i = 0; i < 11; i++) figure(out, 'stone', F, -w * 0.88 + (i * w * 1.76) / 10, 1.23, 0.24, r + 0.15, STONE, 2, 0.24);
    return;
  }
  for (const s of [-1, 1]) {
    const c = F.P(s * (w - 0.09), 0, r + 0.02);
    turn(out, 'stone', [c[0], c[2]], d === 3 ? [[1.18, 0.1], [1.32, 0.1], [1.36, 0.075], [1.8, 0.07], [1.84, 0.095], [1.92, 0.095], [1.96, 0.07], [2.4, 0.07], [2.46, 0.1], [2.64, 0.11]] : [[1.18, 0.09], [2.64, 0.09]], d === 3 ? 7 : 4, LIGHT);
  }
  if (d < 3) return figure(out, 'stone', F, 0, 1.3, 1.15, r, LIGHT, d, 0.14);
  flat(out, 'stone', F, -w + 0.2, w - 0.2, 1.24, 2.5, r + 0.012, STONED);
  figure(out, 'stone', F, 0, 1.3, 1.12, r + 0.02, LIGHT, d, 0.16, (a / 22) % 2 < 1);
  fbox(out, 'stone', F, -0.24, 0.24, 1.2, 1.3, r, r + 0.2, LIGHT);
}

/** A cupola in banded facets with a gilded finial. */
function cupola(out, at, y, r, h, sidesOf, gold, d) {
  const outline = [[0, 1.0], [0.36, 0.98], [0.55, 0.9], [0.72, 0.74], [0.87, 0.5], [1, 0.24]].map(([k, s]) => [y + h * k, r * s]);
  const n = d ? sidesOf : 6,
    rot = Math.PI / sidesOf + 0.2;
  if (d < 2) turn(out, 'roof', at, outline.filter((_, i) => (d ? i !== 1 : i % 5 === 0 || i === 3)), n, ORANGE, { rotation: rot });
  else {
    const rows = bands(outline, d < 3 ? (r > 2 ? 10 : 7) : r > 2 ? 13 : 9, d < 3 ? r * 0.03 + 0.02 : r * 0.012 + 0.028, d);
    for (let j = 0; j + 1 < rows.length; j++) turn(out, 'roof', at, [rows[j], rows[j + 1]], n, d === 3 && j % 4 >= 1 && j % 4 < 3 ? ORANGED : ORANGE, { rotation: rot });
    if (d === 3) tileEnds(out, 'roof', at, rows, n, rot, r > 2 ? 0.34 : 0.26, ORANGE);
  }
  finial(out, at, y + h * 0.97, gold, r * (r > 2 ? 0.2 : 0.21), d, true);
}

/** The square chamber beside the dome: walls, a lower roof with eaves arched up over the doors, a drum and the curved upper roof. */
function chamber(out, d) {
  const z0 = -8.7,
    z1 = -2.15,
    c = [0, (z0 + z1) / 2],
    a = 4.9,
    b = (z1 - z0) / 2;
  box(out, 'stone', -a + 0.15, -1.4, z0, a - 0.15, 1.7, z1, BASALT);
  box(out, 'plaster', -a + 0.18, 1.65, z0, a - 0.18, 3.2, z1, CREAM);
  const n = pick(d, 2, 4, 8, 14);
  for (const s of [-1, 1]) {
    // North and south slopes, their eaves rising in a bow to the middle.
    const F = facade([0, c[1]], [0, -s]);
    const rows = pick(d, 1, 2, 4, 6);
    const at = (i, j) => {
      const u = -b + (i / n) * 2 * b,
        t = j / rows,
        eave = 2.05 + 1.35 * (1 - (u / b) * (u / b));
      return F.P(u, eave + (4.5 - eave) * Math.pow(t, 0.8), a + 0.32 - t * 1.5);
    };
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < rows; j++) quad4(out, 'plaster', at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), WHITE);
      // Moulded edge and the wall under the bow.
      const [p, q] = [at(i, 0), at(i + 1, 0)],
        low = (v, k, e) => [v[0] - s * e, v[1] - k, v[2]];
      quad4(out, 'roof', low(p, 0.14, 0), low(q, 0.14, 0), q, p, ORANGED);
      quad4(out, 'roof', low(p, 0.14, 0.4), low(q, 0.14, 0.4), low(q, 0.14, 0), low(p, 0.14, 0), ORANGED);
      quad4(out, 'plaster', [p[0] - s * 0.42, 1.5, p[2]], [q[0] - s * 0.42, 1.5, q[2]], low(q, 0.1, 0.42), low(p, 0.1, 0.42), CREAM);
    }
  }
  box(out, 'roof', -3.75, 3, z0, 3.75, 4.55, z1 + 0.2, ORANGED);
  // Drum and upper roof: four curved slopes to a short ridge, eaves dropping to the corners.
  const h = 2.72,
    y = 4.5,
    m = pick(d, 2, 4, 8, 12),
    rows = pick(d, 1, 3, 6, 9),
    C = [0, -4.85];
  box(out, 'roof', C[0] - h + 0.3, y, C[1] - h + 0.3, C[0] + h - 0.3, 6.1, C[1] + h - 0.3, ORANGED);
  for (const [k, F] of [facade(C, [1, 0]), facade(C, [0, -1]), facade(C, [-1, 0]), facade(C, [0, 1])].entries()) {
    const ridge = k % 2 ? 0.02 : 0.7,
      off = k % 2 ? 0.7 : 0.02;
    const at = (i, j) => {
      const v = -1 + (2 * i) / m,
        t = j / rows,
        eave = 6.3 - 1.0 * v * v,
        w = h + (ridge - h) * t,
        e = h + (off - h) * t;
      return F.P(v * w, eave + (9.52 - eave) * Math.pow(t, 0.86), e);
    };
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < rows; j++) quad4(out, 'roof', at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), ORANGE);
      const [p, q] = [at(i, 0), at(i + 1, 0)];
      const v = (g, e, dy) => F.P(((-1 + (2 * g) / m) * (h - e)), 6.3 - 1.0 * Math.pow(-1 + (2 * g) / m, 2) - dy, h - e);
      quad4(out, 'roof', v(i, 0, 0.16), v(i + 1, 0, 0.16), q, p, ORANGED);
      quad4(out, 'roof', v(i, 0.32, 0.16), v(i + 1, 0.32, 0.16), v(i + 1, 0, 0.16), v(i, 0, 0.16), ORANGED);
      const [g0, g1] = [v(i, 0.3, 0.1), v(i + 1, 0.3, 0.1)];
      quad4(out, 'roof', [g0[0], y, g0[2]], [g1[0], y, g1[2]], g1, g0, ORANGED);
    }
    if (d > 1 && k % 2) {
      // An arched opening under the bow of the north and south eaves.
      arch(out, F, 0, y + 0.05, 0.62, 1.42, h - 0.3, d, 'roof', ORANGE, DARK, false);
    }
  }
  finial(out, C, 9.42, 1.15, 0.24, d);
}

/** An arched opening: a raised band, scalloped where `foils`, round a dark or coloured recess, on a facade at depth e. */
function arch(out, F, u, y, w, h, e, d, slot, band, fill, foils = true, rim = 1.28) {
  const n = pick(d, 4, 4, 6, 12),
    s = h - w;
  const pts = (k, lobes) => {
    const p = [F.P(u - w * k, y, 0)];
    for (let i = 0; i <= n; i++) {
      const a = Math.PI - (i / n) * Math.PI,
        r = w * k * (lobes && i % 2 ? 1.1 : 1);
      p.push([a, r]);
    }
    return p;
  };
  const line = (k, off, lobes) => {
    const p = [F.P(u - w * k, y, off)];
    for (const [a, r] of pts(k, lobes).slice(1)) p.push(F.P(u + r * Math.cos(a), y + s + r * Math.sin(a) * (1 + 0.12 * Math.sin(a)), off));
    p.push(F.P(u + w * k, y, off));
    return p;
  };
  const outer = line(rim, e + 0.07, foils && d === 3),
    inner = line(1, e + 0.07, false),
    back = line(rim, e - 0.02, foils && d === 3),
    deep = line(1, e + 0.02, false);
  for (let i = 0; i + 1 < outer.length; i++) {
    quad4(out, slot, inner[i], inner[i + 1], outer[i + 1], outer[i], band);
    quad4(out, slot, outer[i], outer[i + 1], back[i + 1], back[i], band);
    if (d === 3) quad4(out, slot, inner[i + 1], inner[i], deep[i], deep[i + 1], band);
  }
  fan(out, 'dark', [...deep].reverse(), fill);
}

/** The vaulted porch on the north side with its painted walls and gilded front. */
function porch(out, d) {
  const c = -6.1,
    w = 1.75,
    x0 = -8.55,
    x1 = -4.6,
    n = pick(d, 3, 5, 8, 14);
  box(out, 'roof', x0 + 0.1, -1.2, c - w, x1, 2.3, c + w, PORCH);
  box(out, 'plaster', x0 - 0.3, -1.2, c - w - 0.2, x1, 0.16, c + w + 0.2, WHITE);
  const F = facade([x0, c], [0, 1]);
  // F runs along +z and faces north (-x).
  const at = (i, e, k = 1) => {
    const a = Math.PI - (i / n) * Math.PI;
    return F.P((w + 0.16) * k * Math.cos(a), 2.2 + 1.35 * k * Math.sin(a), e);
  };
  for (let i = 0; i < n; i++) {
    quad4(out, 'roof', at(i, 0.12), at(i + 1, 0.12), at(i + 1, x0 - x1), at(i, x0 - x1), ORANGE);
    if (d > 1) {
      quad4(out, 'gold', at(i, 0.16, 0.9), at(i + 1, 0.16, 0.9), at(i + 1, 0.16, 1.04), at(i, 0.16, 1.04), GOLD);
      quad4(out, 'gold', at(i, 0.16, 1.04), at(i + 1, 0.16, 1.04), at(i + 1, -0.02, 1.04), at(i, -0.02, 1.04), GOLD);
    }
  }
  fan(out, 'plaster', Array.from({ length: n + 1 }, (_, i) => at(i, 0.1)).reverse(), WHITE);
  flat(out, 'plaster', F, -w, w, -0.2, 2.25, 0, WHITE);
  arch(out, F, 0, 0.16, 0.72, 2.0, 0.06, d, 'gold', GOLD, DARK);
  if (d < 2) return;
  for (const s of [-1, 1]) {
    fbox(out, 'plaster', F, s * 1.42 - 0.2, s * 1.42 + 0.2, 0.1, 2.3, 0, 0.14, WHITE);
    fbox(out, 'gold', F, s * 1.42 - 0.24, s * 1.42 + 0.24, 2.2, 2.32, 0, 0.18, GOLD, { bottom: true });
    if (d === 3) turn(out, 'gold', [F.P(s * 1.42, 0, 0.06)[0], F.P(s * 1.42, 0, 0.06)[2]], [[2.3, 0.1], [2.4, 0.13], [2.5, 0.05], [2.68, 0]], 6, GOLD);
    // Outlined panels on the side walls.
    const G = s > 0 ? facade([(x0 + x1) / 2, c + w], [1, 0]) : facade([(x0 + x1) / 2, c - w], [-1, 0]);
    for (const u of [-0.95, 0.85]) {
      const [p, q, y, Y] = [u - 0.72, u + 0.72, 0.45, 1.95];
      for (const [a, b2, e, f] of [[p, q, y, y + 0.07], [p, q, Y - 0.07, Y], [p, p + 0.07, y, Y], [q - 0.07, q, y, Y]]) flat(out, 'gold', G, a, b2, e, f, 0.015, GOLD);
      if (d === 3) arch(out, G, u, 0.95, 0.15, 0.55, 0.0, 2, 'roof', RED, DARK, false);
    }
    fbox(out, 'roof', G, -1.98, 1.98, 2.14, 2.26, -0.05, 0.16, ORANGED, { bottom: true });
  }
}

/** The hall with five cupolas: dark stone below, ribbed cream plaster above, stone lattice windows, a rounded coping. */
function fiveJewels(out, d) {
  const [a, z0, z1, h] = [4.98, -2.2, 9.55, 4.55];
  box(out, 'stone', -a, -1.4, z0, a, 1.88, z1, BASALT);
  box(out, 'plaster', -a - 0.03, 1.88, z0, a + 0.03, h, z1 + 0.03, CREAM);
  box(out, 'roof', -a + 0.12, h - 0.2, z0 - 0.3, a - 0.12, h + 0.04, z1 - 0.3, ORANGED);
  const mid = (z0 + z1) / 2,
    half = (z1 - z0) / 2;
  for (const s of [-1, 1]) {
    const F = facade([s * a, mid], [0, -s]);
    if (d) {
      // Rolled coping in red over a cream cornice.
      fbox(out, 'plaster', F, -half, half, h - 0.12, h + 0.02, -0.4, 0.2, WHITE, { bottom: true });
      const r = 0.2,
        n = pick(d, 2, 2, 4, 6),
        c = (i, u) => F.P(u, h + 0.02 + r * 1.3 * Math.sin((i / n) * Math.PI), -0.08 + r * 1.1 * Math.cos((i / n) * Math.PI));
      for (let i = 0; i < n; i++) quad4(out, 'roof', c(i, -half - 0.05), c(i, half + 0.05), c(i + 1, half + 0.05), c(i + 1, -half - 0.05), ORANGE);
      for (const e of [-1, 1]) {
        const p = Array.from({ length: n + 1 }, (_, i) => c(i, e * (half + 0.05)));
        fan(out, 'roof', e > 0 ? p : p.reverse(), ORANGE);
      }
    }
    if (d > 1) {
      for (let i = 0; i < 5; i++) {
        const u = -s * (-half + 2.75 + i * 1.95);
        flat(out, 'dark', F, u - 0.24, u + 0.24, 0.72, 1.82, 0.05, DARK);
        fbox(out, 'plaster', F, u - 0.32, u + 0.32, 0.62, 0.72, 0, 0.1, WHITE);
        fbox(out, 'plaster', F, u - 0.32, u + 0.32, 1.82, 1.92, 0, 0.1, WHITE, { bottom: true });
        for (const e of [-1, 1]) fbox(out, 'plaster', F, u + e * 0.28 - 0.04, u + e * 0.28 + 0.04, 0.7, 1.84, 0, 0.1, WHITE);
        if (d === 3) {
          for (let k = 1; k < 7; k++) flat(out, 'plaster', F, u - 0.24, u + 0.24, 0.72 + k * 0.157 - 0.04, 0.72 + k * 0.157 + 0.04, 0.07, WHITE);
          for (const e of [-0.09, 0.09]) flat(out, 'plaster', F, u + e - 0.035, u + e + 0.035, 0.72, 1.82, 0.075, WHITE);
        }
      }
      // Shallow ribs up the plaster, gold beasts carrying the cornice.
      const m = d === 3 ? 30 : 10;
      for (let i = 0; i <= m; i++) {
        const u = -half + 0.12 + (i * (2 * half - 0.24)) / m;
        fbox(out, 'plaster', F, u - 0.04, u + 0.04, 2.1, h - 0.1, 0, 0.035, CREAM);
      }
      fbox(out, 'plaster', F, -half, half, 1.98, 2.1, 0, 0.09, WHITE, { bottom: true });
      for (const u of [-half + 0.35, -half * 0.36, half * 0.36, half - 0.35]) {
        rod(out, 'gold', F.P(u, h - 0.24, 0), F.P(u, h - 0.12, 0.42), 0.09, 0.08, GOLD, d === 3 ? 6 : 4);
        if (d === 3) rod(out, 'gold', F.P(u, h - 0.11, 0.38), F.P(u, h - 0.04, 0.58), 0.11, 0.05, GOLD, 6);
      }
    }
  }
  // West wall over the long roof, in orange.
  const W = facade([0, z1], [1, 0]);
  flat(out, 'roof', W, -a, a, 1.8, h - 0.1, 0.05, PORCH);
  if (d) fbox(out, 'roof', W, -a - 0.1, a + 0.1, h - 0.1, h + 0.22, -0.4, 0.16, ORANGE, { bottom: true });
  cupola(out, P, h - 0.05, 2.78, 4.98, 12, 2.15, d);
  for (const [x, z] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) cupola(out, [P[0] + x * 3.52, P[1] + z * 3.45 - 0.1], h - 0.05, 1.4, 2.78, 8, 1.1, d);
}

/**
 * The long hall: bays round a rounded west end, each [kind, width], their widths measured along the wall from the
 * solved photograph; mirrored on the south side. The last is half of the bay on the axis.
 */
const BAYS = [['three', 2.95], ['tall', 1.2], ['door', 2.2], ['tall', 0.85], ['pair', 0.92], ['pair', 0.95], ['door', 2.35], ['wide', 1.35], ['pair', 0.95], ['big', 0.8]];
const START = 9.5,
  BEND = 14.4,
  END = 21.6,
  WIDE = 5.02,
  EAVE = 2.8;
/** Points of the wall line: straight, then half an ellipse; t is the angle on the bend. */
const bend = (o) => (t) => [-(WIDE + o) * Math.cos(t), BEND + (END + o - BEND) * Math.sin(t)];
/** The north wall line cut at the bays' widths, from the start to the axis. */
const CUTS = (() => {
  const line = [[-WIDE, START]];
  for (let i = 0; i <= 120; i++) line.push(bend(0)((i / 120) * (Math.PI / 2)));
  const len = [0];
  for (let i = 1; i < line.length; i++) len.push(len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = BAYS.reduce((s, [, w]) => s + w, 0),
    list = [0];
  let at = 0;
  for (const [, w] of BAYS) {
    at += (w / total) * len.at(-1);
    list.push(at);
  }
  return list.map((l) => {
    const i = Math.min(line.length - 1, Math.max(1, len.findIndex((v) => v >= l - 1e-9)));
    const t = (l - len[i - 1]) / (len[i] - len[i - 1]);
    return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t];
  });
})();

function longHall(out, d) {
  // The bay on the axis is one flat face, so the line has no corner there.
  const north = d < 2 ? [0, 2, 3, 6, 7, 9].map((i) => CUTS[i]) : CUTS.slice(0, -1);
  // Points from the north-east corner round the end to the south-east corner.
  const ring = [...north, ...north.map(([x, z]) => [-x, z]).reverse()],
    n = ring.length;
  const norm = ring.map((p, i) => {
    const a = ring[Math.max(0, i - 1)],
      b = ring[Math.min(n - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const at = (o) => ring.map((p, i) => [p[0] + norm[i][0] * o, i === 0 || i === n - 1 ? p[1] : p[1] + norm[i][1] * o]);
  const wall = (slot, rows, color) => {
    for (let j = 0; j + 1 < rows.length; j++) {
      const [p, q] = [at(rows[j][0]), at(rows[j + 1][0])];
      for (let i = 0; i + 1 < n; i++) quad4(out, slot, [p[i][0], rows[j][1], p[i][1]], [p[i + 1][0], rows[j][1], p[i + 1][1]], [q[i + 1][0], rows[j + 1][1], q[i + 1][1]], [q[i][0], rows[j + 1][1], q[i][1]], color);
    }
  };
  wall('stone', [[0.32, -1.4], [0.32, 0.12], [0.1, 0.13]], BASALT);
  wall('roof', [[0.1, 0.1], [0.1, 0.42], [0, 0.44]], RED);
  wall('plaster', d > 1 ? [[0, 0.4], [0, 2.52], [0.1, 2.58], [0.1, EAVE + 0.06]] : [[0, 0.4], [0, EAVE + 0.06]], CREAM);
  // The boat-shaped roof: every point of the eave climbs to its place on the ridge.
  const m = pick(d, 2, 3, 6, 9),
    [rz0, rz1] = [7.3, 17.7],
    turns = pick(d, 4, 6, 12, 22);
  const half = (o) => [[-(WIDE + o), START], [-(WIDE + o), (START + BEND) / 2], ...Array.from({ length: turns + 1 }, (_, i) => bend(o)((i / turns) * (Math.PI / 2)))].filter((_, i) => d > 1 || i !== 1);
  const whole = (o) => [...half(o), ...half(o).slice(0, -1).map(([x, z]) => [-x, z]).reverse()],
    eave = whole(0.42),
    inner = whole(-0.12),
    k = eave.length;
  const ridgeAt = (z) => 6.5 + 0.08 * Math.pow((z - rz0) / (rz1 - rz0), 2);
  const P3 = (i, j) => {
    const [x, z] = eave[i],
      s = j / m,
      rz = rz0 + (rz1 - rz0) * Math.min(1, Math.max(0, (z - START) / 9.6)),
      top = ridgeAt(rz),
      y0 = EAVE;
    return [x * (1 - s), y0 + (top - y0) * (1 - Math.pow(1 - s, 1.36)), z + (rz - z) * s];
  };
  for (let i = 0; i + 1 < k; i++) {
    for (let j = 0; j < m; j++) {
      const [a, b, c, e] = [P3(i, j), P3(i + 1, j), P3(i + 1, j + 1), P3(i, j + 1)];
      if (Math.hypot(c[0] - e[0], c[2] - e[2]) < 1e-3) tri(out, 'roof', a, b, c, BOAT);
      else quad4(out, 'roof', a, b, c, e, BOAT);
    }
    const [p, q] = [P3(i, 0), P3(i + 1, 0)],
      lower = (v, g) => [v[0], v[1] - g, v[2]];
    // A thin red edge with a gilded cord along its foot.
    quad4(out, 'roof', lower(p, d > 1 ? 0.075 : 0.1), lower(q, d > 1 ? 0.075 : 0.1), q, p, RED);
    if (d > 1) quad4(out, 'gold', lower(p, 0.1), lower(q, 0.1), lower(q, 0.075), lower(p, 0.075), GOLD);
    if (d) quad4(out, 'plaster', [inner[i][0], EAVE - 0.1, inner[i][1]], [inner[i + 1][0], EAVE - 0.1, inner[i + 1][1]], lower(q, 0.1), lower(p, 0.1), CREAM);
  }
  // East end of the roof, standing on the flat hall.
  const cap = [...Array.from({ length: m + 1 }, (_, j) => P3(0, j)), ...Array.from({ length: m }, (_, j) => P3(k - 1, m - 1 - j))];
  for (let i = 0; i + 1 < cap.length; i++) tri(out, 'roof', [0, EAVE, 9.4], cap[i], cap[i + 1], ORANGED);
  if (d) {
    // Ridge band and the gilded beast at its west end.
    const parts = pick(d, 0, 2, 5, 8);
    for (let i = 0; i < parts; i++) {
      const [a, b] = [rz0 + (i * (rz1 - rz0)) / parts, rz0 + ((i + 1) * (rz1 - rz0)) / parts],
        [A, B] = [ridgeAt(a), ridgeAt(b)];
      for (const s of [-1, 1]) {
        const q = [[s * 0.34, A - 0.16, a], [s * 0.34, B - 0.16, b], [s * 0.2, B + 0.13, b], [s * 0.2, A + 0.13, a]];
        quad4(out, 'roof', ...(s < 0 ? q : q.reverse()), ORANGED);
      }
      quad4(out, 'roof', [-0.2, A + 0.13, a], [-0.2, B + 0.13, b], [0.2, B + 0.13, b], [0.2, A + 0.13, a], ORANGE);
    }
    fan(out, 'roof', [[-0.34, ridgeAt(rz1) - 0.16, rz1], [0.34, ridgeAt(rz1) - 0.16, rz1], [0.2, ridgeAt(rz1) + 0.13, rz1], [-0.2, ridgeAt(rz1) + 0.13, rz1]], ORANGE);
  }
  if (d > 1) {
    const y = ridgeAt(rz1) + 0.12;
    rod(out, 'gold', [0, y + 0.1, rz1 - 1.0], [0, y + 0.18, rz1 - 0.1], 0.1, 0.16, GOLD, d === 3 ? 7 : 4);
    rod(out, 'gold', [0, y + 0.2, rz1 - 0.2], [0, y + 0.42, rz1 + 0.12], 0.15, 0.1, GOLD, d === 3 ? 7 : 4);
  }
  if (d < 2) {
    for (const s of [-1, 1]) for (const i of [2, 6]) {
      const [p, q] = [CUTS[i], CUTS[i + 1]];
      const F = s < 0 ? wallFace(p, q) : wallFace([-q[0], q[1]], [-p[0], p[1]]);
      flat(out, 'dark', F, F.length * 0.25, F.length * 0.75, 0.15, 2.1, 0.03 + (d ? 0 : 0.2), DARK);
    }
    return;
  }
  for (const s of [-1, 1])
    BAYS.forEach(([kind], i) => {
      if (kind === 'big') {
        if (s < 0) bay(out, wallFace(CUTS[i], [-CUTS[i][0], CUTS[i][1]]), -CUTS[i][0], kind, d, s, i);
        return;
      }
      const [p, q] = [CUTS[i], CUTS[i + 1]];
      const F = s < 0 ? wallFace(p, q) : wallFace([-q[0], q[1]], [-p[0], p[1]]),
        u = F.length / 2;
      bay(out, F, u, kind, d, s, i);
    });
}

/** One bay of the long hall's wall: a door, a tall niche, niches one over the other or the large figure on the axis. */
function bay(out, F, u, kind, d, s, i) {
  const niche = (y, w, h, at = u) => {
    arch(out, F, at, y, w, h, 0.02, d, 'gold', GOLD, RED);
    if (d === 3) figure(out, 'stone', F, at, y + 0.04, h * 0.84, 0.04, STATUE, d, 0.07, i % 2 > 0);
    else fbox(out, 'stone', F, at - w * 0.45, at + w * 0.45, y, y + h * 0.8, 0.02, 0.09, STATUE);
  };
  const rosette = (at, y) => fan(out, 'gold', Array.from({ length: 10 }, (_, k) => F.P(at + 0.14 * Math.cos((k / 10) * 2 * Math.PI), y + 0.14 * Math.sin((k / 10) * 2 * Math.PI), 0.04)), GOLD);
  for (const e of [0.02, F.length - 0.02]) fbox(out, 'plaster', F, e - 0.05, e + 0.05, 0.42, 2.54, -0.05, 0.03, CREAM);
  if (kind === 'pair') {
    niche(0.42, 0.18, 0.86);
    niche(1.62, 0.17, 0.66);
    if (d === 3) for (const y of [0.34, 1.43, 2.42]) fbox(out, 'plaster', F, 0.12, F.length - 0.12, y, y + 0.04, 0, 0.03, CREAM);
  } else if (kind === 'wide') {
    niche(0.4, 0.28, 0.92);
    niche(1.62, 0.24, 0.68);
    if (d === 3) for (const y of [0.32, 1.46, 2.46]) fbox(out, 'plaster', F, 0.14, F.length - 0.14, y, y + 0.04, 0, 0.03, CREAM);
  } else if (kind === 'three') {
    // Beside the older hall: two niches below and a small one over the space between them.
    niche(0.5, 0.2, 0.92, u);
    niche(0.42, 0.18, 0.86, u - s * 1);
    niche(1.72, 0.13, 0.5, u - s * 0.45);
  } else if (kind === 'tall') niche(0.46, 0.21, 1.62);
  else if (kind === 'big') {
    niche(0.5, 0.42, 1.36);
    if (d === 3) for (const e of [-1, 1]) rosette(u + e * 0.36, 2.38);
  } else {
    // Door: gold scalloped arch on short columns, makara heads at its feet, two rosettes above.
    arch(out, F, u, 0.12, 0.62, 2.02, 0.06, d, 'gold', GOLD, DARK, true, 1.17);
    for (const e of [-1, 1]) {
      const c = F.P(u + e * 0.76, 0, 0.12);
      turn(out, 'roof', [c[0], c[2]], d === 3 ? [[0.1, 0.14], [0.34, 0.14], [0.38, 0.1], [1.4, 0.09], [1.46, 0.13], [1.62, 0.14]] : [[0.1, 0.12], [1.62, 0.12]], d === 3 ? 8 : 4, RED);
      rod(out, 'stone', F.P(u + e * 0.7, 1.68, 0.12), F.P(u + e * 0.98, 1.76, 0.14), 0.11, 0.07, STATUE, d === 3 ? 6 : 4);
      if (d === 3) {
        rod(out, 'stone', F.P(u + e * 0.74, 1.72, 0.12), F.P(u + e * 0.8, 1.98, 0.13), 0.09, 0.04, STATUE, 5);
        rosette(u + e * 0.64, 2.42);
      }
    }
  }
}

function draw(out, d) {
  dome(out, d);
  chamber(out, d);
  porch(out, d);
  fiveJewels(out, d);
  longHall(out, d);
}

const build = (detail, maxTriangles) =>
  layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['stone', 'plaster', 'roof', 'gold', 'dark'] });
export const buildSkyline = build(0, 1000);
export const buildDistrict = build(1, 4000);
export const buildStreet = build(2, 16000);
export const buildCloseup = build(3, 64000);
