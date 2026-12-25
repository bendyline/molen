/**
 * Stavros Niarchos Foundation Cultural Center, Kallithea: opera and national library under one roof
 * plane that climbs out of the park towards the sea, with the solar canopy on slender columns on top.
 *
 * Local frame: the origin lies on the agora between the two houses, +Z looks at the canal, +X at the
 * library and the park, -X at the sea. The plan is OpenStreetMap way 376880079 with the agora
 * (438622618), the garden over the parking garage (448157449) and the mapped paths. Heights and all
 * depths the map does not hold were measured in four photographs whose cameras were worked out
 * together, with the 100 m square of the canopy as the scale.
 */
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.55 },
  stone: { slot: 'roof', graph: 'stone_granite', roughness: 0.9 },
  canopy: { slot: 'roof', graph: 'membrane', roughness: 0.62 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.1 },
  lawn: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.96 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};

const C = {
  concrete: rgb('dedad1'),
  smooth: rgb('dfdcd4'),
  shade: rgb('b9b5ab'),
  fascia: rgb('dcd3c0'),
  soffit: rgb('e3dacb'),
  canopy: rgb('f1ebe1'),
  canopyTop: rgb('cfcabd'),
  column: rgb('eceae4'),
  steel: rgb('a9b0b2'),
  rod: rgb('5b5d5e'),
  mullion: rgb('9fb0b4'),
  glass: rgb('5f7f8c'),
  glassDark: rgb('46606b'),
  dark: rgb('30383b'),
  panel: rgb('33424d'),
  step: rgb('bfb3a3'),
  nosing: rgb('e4ddd0'),
  tread: rgb('b3a99b'),
  path: rgb('d8cfbf'),
  marbles: ['dcdcd9', 'c9ccce', 'e3e1dc', 'b9bfc4'].map(rgb),
  meadow: rgb('8e8d57'),
  grass: rgb('77824a'),
  shrub: rgb('4c5f36'),
  olive: rgb('66724c'),
  ivy: rgb('3c4b2c'),
  soil: rgb('8f7f63'),
  red: rgb('c23a3a'),
  white: rgb('f2f1ed'),
};

/** Where the walls go into the ground, for the fall of the open terrain. */
const FOOT = -6.5;
const SLAB = 1.36;
/** The roof plane: 23.6 m at the corner over the agora, 31.5 m at the sea, down to the park. */
const EDGE = -21.7;
const R = (x) => (x < EDGE ? 23.58 + 0.0931 * (EDGE - x) : 23.58 - 0.0792 * (x - EDGE));
const DECK = 32.3; // the terrace of the visitor center ("lighthouse")
const GARDEN = 14.5; // garden over the parking garage

/** A four-sided face that looks the way `facing` says. */
function face(out, slot, points, color, facing) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]);
  const v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const same = n[0] * facing[0] + n[1] * facing[1] + n[2] * facing[2] > 0;
  const p = same ? points : [...points].reverse();
  if (p.length === 3) tri(out, slot, p[0], p[1], p[2], color);
  else quad4(out, slot, p[0], p[1], p[2], p[3], color);
}
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const box = (out, slot, x0, x1, y0, y1, z0, z1, color) =>
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
/** A block whose top and bottom follow functions of x. */
function sloped(out, slot, x0, x1, z0, z1, low, high, color, { top = slot, topColor = color } = {}) {
  const [a, b] = [x0, x1].map((x) => [low(x), high(x)]);
  face(out, top, [[x0, a[1], z0], [x1, b[1], z0], [x1, b[1], z1], [x0, a[1], z1]], topColor, UP);
  face(out, slot, [[x0, a[0], z0], [x1, b[0], z0], [x1, b[0], z1], [x0, a[0], z1]], color, DOWN);
  for (const [z, d] of [[z0, -1], [z1, 1]])
    face(out, slot, [[x0, a[0], z], [x1, b[0], z], [x1, b[1], z], [x0, a[1], z]], color, [0, 0, d]);
  face(out, slot, [[x0, a[0], z0], [x0, a[0], z1], [x0, a[1], z1], [x0, a[1], z0]], color, [-1, 0, 0]);
  face(out, slot, [[x1, b[0], z0], [x1, b[0], z1], [x1, b[1], z1], [x1, b[1], z0]], color, [1, 0, 0]);
}
/** A round bar with `sides` flanks; the ends stay open where they enter something. */
function bar(out, slot, a, b, r0, r1, sides, color, cap = false) {
  const d = b.map((v, i) => v - a[i]);
  const l = Math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2);
  const w = d.map((v) => v / l);
  const h = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : UP;
  let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
  const m = Math.sqrt(u[0] ** 2 + u[1] ** 2 + u[2] ** 2);
  u = u.map((v) => v / m);
  const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  const at = (o, r, i) => {
    const t = (2 * Math.PI * (i % sides)) / sides;
    return o.map((q, k) => q + r * (Math.cos(t) * u[k] + Math.sin(t) * v[k]));
  };
  for (let i = 0; i < sides; i++) {
    const t = (2 * Math.PI * (i + 0.5)) / sides;
    const n = u.map((q, k) => Math.cos(t) * q + Math.sin(t) * v[k]);
    face(out, slot, [at(a, r0, i), at(a, r0, i + 1), at(b, r1, i + 1), at(b, r1, i)], color, n);
    if (cap) face(out, slot, [b, at(b, r1, i), at(b, r1, i + 1)], color, w);
  }
}

/** The outside walls of both houses and the link, clockwise from the sea end of the canal front. */
const GLASS = 'glass';
const WALL = 'wall';
const RING = [
  [[-104.5, 17.6], [-89.4, 17.6], GLASS],
  [[-89.4, 17.6], [-69.5, 17.6], WALL],
  [[-69.5, 17.6], [-31.2, 17.6], GLASS],
  [[-31.2, 17.6], [-31.2, 9.5], GLASS],
  [[-31.2, 9.5], [-24.8, 9.5], GLASS],
  [[-24.8, 9.5], [-24.8, -15], GLASS],
  [[-24.8, -15], [-24.8, -27], WALL],
  [[-24.8, -27], [-15.3, -27], WALL],
  [[-15.3, -27], [-15.3, -19.6], WALL],
  [[-15.3, -19.6], [-12.2, -19.6], WALL],
  [[-12.2, -19.6], [5.1, -19.6], GLASS],
  [[5.1, -19.6], [16.5, -19.6], WALL],
  [[16.5, -19.6], [16.5, 8.5], GLASS],
  [[16.5, 8.5], [22.4, 8.5], GLASS],
  [[22.4, 8.5], [22.4, 17], GLASS],
  [[22.4, 17], [43, 17], GLASS],
  [[43, 17], [80, 17], WALL],
  [[80, 17], [80, -72], WALL],
  [[80, -72], [6.4, -72], WALL],
  [[6.4, -72], [6.4, -52.5], WALL],
  [[6.4, -52.5], [-12.3, -52.5], WALL],
  [[-12.3, -52.5], [-12.3, -79.6], WALL],
  [[-12.3, -79.6], [-104.5, -79.6], WALL],
  [[-104.5, -79.6], [-104.5, 17.6], WALL],
];
const under = (x) => R(x) - SLAB;

function walls(out, d) {
  for (const [[ax, az], [bx, bz], kind] of RING) {
    const l = Math.abs(bx - ax) + Math.abs(bz - az);
    const [tx, tz] = [(bx - ax) / l, (bz - az) / l];
    const n = [-tz, 0, tx]; // outside, the ring runs with the house on its right
    const at = (u, y, o = 0) => [ax + tx * u + n[0] * o, y, az + tz * u + n[2] * o];
    const top = (u) => under(ax + tx * u);
    // The roof plane bends over the agora corner; no wall crosses that line.
    face(out, kind, [at(0, FOOT), at(l, FOOT), at(l, top(l)), at(0, top(0))], kind === GLASS ? C.glass : C.concrete, n);
    if (kind !== GLASS || d === 0) continue;
    const post = (u, w, depth, color) => {
      const [a, b] = [Math.max(0, u - w / 2), Math.min(l, u + w / 2)];
      const y = Math.min(top(a), top(b));
      face(out, 'trim', [at(a, FOOT, depth), at(b, FOOT, depth), at(b, y, depth), at(a, y, depth)], color, n);
      for (const [c, s] of [[a, -1], [b, 1]])
        face(out, 'trim', [at(c, FOOT, 0), at(c, FOOT, depth), at(c, y, depth), at(c, y, 0)], color, [tx * s, 0, tz * s]);
    };
    const count = Math.max(2, Math.round(l / (d === 1 ? 5.4 : 1.55)));
    for (let i = 0; i <= count; i++) post((l * i) / count, d === 1 ? 0.35 : 0.14, 0.42, C.mullion);
    for (let y = 3.9; y < Math.max(top(0), top(l)) - 0.8; y += d === 1 ? 7.8 : 3.9) {
      // A rail stops where the falling soffit meets it.
      let [a, b] = [0, l];
      if (top(0) < y + 0.4) a = (l * (y + 0.4 - top(0))) / (top(l) - top(0));
      if (top(l) < y + 0.4) b = (l * (y + 0.4 - top(0))) / (top(l) - top(0));
      const o = 0.3;
      face(out, 'trim', [at(a, y, o), at(b, y, o), at(b, y + 0.16, o), at(a, y + 0.16, o)], C.mullion, n);
      if (d > 1) {
        face(out, 'trim', [at(a, y + 0.16, 0), at(b, y + 0.16, 0), at(b, y + 0.16, o), at(a, y + 0.16, o)], C.mullion, UP);
        face(out, 'trim', [at(a, y, 0), at(b, y, 0), at(b, y, o), at(a, y, o)], C.shade, DOWN);
      }
    }
  }
  if (d === 0) return;
  if (d > 1) {
    // Doors at the foot of the glass, and the round lobby in the opera's cut corner.
    for (const [x, z0, z1, s] of [[-24.36, -13, 8, 1], [16.06, -13, 7, -1]])
      face(out, 'glass', [[x, 0.05, z0], [x, 0.05, z1], [x, 2.7, z1], [x, 2.7, z0]], C.glassDark, [s, 0, 0]);
    face(out, 'glass', [[-11, 0.05, -19.16], [4, 0.05, -19.16], [4, 3.2, -19.16], [-11, 3.2, -19.16]], C.glassDark, [0, 0, 1]);
    bar(out, 'glass', [-28.6, -0.2, 10.4], [-28.6, 2.9, 10.4], 1.7, 1.7, 12, C.dark);
    bar(out, 'trim', [-28.6, 2.9, 10.4], [-28.6, 3.3, 10.4], 1.85, 1.85, 12, C.steel, true);
  }
  // Windows in the bare walls: three over three beside the opera's stairs, five at the library, the
  // tall pairs along the back and the five over the open court.
  const pane = (x0, x1, y0, y1, z, s) =>
    face(out, 'glass', [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], C.glassDark, [0, 0, s]);
  const reveal = (x0, x1, y0, y1, z, s) => {
    pane(x0, x1, y0, y1, z + 0.05 * s, s);
    if (d > 1) box(out, 'trim', x0 - 0.12, x1 + 0.12, y1, y1 + 0.14, Math.min(z, z + 0.2 * s), Math.max(z, z + 0.2 * s), C.shade);
  };
  for (const x of [-85.5, -83, -80.5]) {
    reveal(x - 0.7, x + 0.7, 24.3, 27, 17.6, 1);
    reveal(x - 0.7, x + 0.7, 18.4, 20.9, 17.6, 1);
  }
  for (let i = 0; i < 5; i++) reveal(46.2 + 4.1 * i, 47.8 + 4.1 * i, 11.9 - 0.33 * i, 15.1 - 0.33 * i, 17, 1);
  for (let i = 0; i < (d === 1 ? 6 : 12); i++) {
    const x = -99 + (d === 1 ? 14.6 : 7.3) * i;
    const y = under(x + 3) - 4.8;
    for (const s of [0, 2.2]) reveal(x + s, x + s + 0.95, y, y + 3.2, -79.6, -1);
    if (d > 1 && i % 3 === 0) reveal(x + 1, x + 2.2, 15.4, 17, -79.6, -1);
  }
  for (let i = 0; i < 5; i++) {
    const z = -70.5 + 3.8 * i;
    face(out, 'glass', [[6.35, 16, z], [6.35, 16, z + 1.4], [6.35, 19, z + 1.4], [6.35, 19, z]], C.glassDark, [-1, 0, 0]);
  }
}

/** Plan of the roof slab in strips of x: [x0, x1, z0, z1]. */
const ROOF = [
  [-106.3, EDGE, -79.6, 19.1],
  [EDGE, -15.3, -79.6, -27],
  [-15.3, -12.3, -79.6, -18.6],
  [-12.3, 6.4, -52.5, -18.6],
  [6.4, 13.4, -72, -18.6],
  [13.4, 80, -72, 18.9],
];
const RIM = [
  [-106.3, 19.1], [EDGE, 19.1], [EDGE, -27], [-15.3, -27], [-15.3, -18.6], [13.4, -18.6],
  [13.4, 18.9], [80, 18.9], [80, -72], [6.4, -72], [6.4, -52.5], [-12.3, -52.5], [-12.3, -79.6],
  [EDGE, -79.6], [-106.3, -79.6],
];

/** A strip on the roof or the park, `lift` over the roof plane; `points` are its middle line. */
function trail(out, slot, points, width, lift, color, height = R) {
  const offset = points.map(([x, z], i) => {
    const [px, pz] = points[Math.max(0, i - 1)];
    const [qx, qz] = points[Math.min(points.length - 1, i + 1)];
    const l = Math.sqrt((qx - px) ** 2 + (qz - pz) ** 2);
    const [nx, nz] = [((qz - pz) / l) * (width / 2), (-(qx - px) / l) * (width / 2)];
    return [[x + nx, z + nz], [x - nx, z - nz]].map(([u, w]) => [u, height(u) + lift, w]);
  });
  for (let i = 0; i + 1 < offset.length; i++) {
    const [[a, b], [c, e]] = [offset[i], offset[i + 1]];
    face(out, slot, [a, b, e], color, UP);
    face(out, slot, [a, e, c], color, UP);
  }
}

/** Repeatable scatter: the same numbers on every machine. */
function scatter(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
/** A rounded shrub or low olive: two rings and a top. */
function shrub(out, x, y, z, r, h, color, sides = 6) {
  const ring = (k, q, i) => {
    const t = (2 * Math.PI * ((i % sides) + (k ? 0.5 : 0))) / sides;
    return [x + r * q * Math.cos(t), y + h * [-0.15, 0.55][k], z + r * q * Math.sin(t)];
  };
  for (let i = 0; i < sides; i++) {
    const t = (2 * Math.PI * (i + 0.5)) / sides;
    const n = [Math.cos(t), 0.2, Math.sin(t)];
    face(out, 'lawn', [ring(0, 0.86, i), ring(0, 0.86, i + 1), ring(1, 1, i)], color, n);
    face(out, 'lawn', [ring(0, 0.86, i + 1), ring(1, 1, i + 1), ring(1, 1, i)], color, n);
    face(out, 'lawn', [ring(1, 1, i), ring(1, 1, i + 1), [x, y + h, z]], color, [n[0], 1, n[2]]);
  }
}

function roof(out, d) {
  for (const [x0, x1, z0, z1] of ROOF) {
    const opera = x1 <= EDGE;
    face(out, opera ? 'stone' : 'lawn', [[x0, R(x0), z0], [x1, R(x1), z0], [x1, R(x1), z1], [x0, R(x0), z1]], opera ? C.step : C.meadow, UP);
  }
  for (const [x0, x1, z0, z1] of [[-106.3, EDGE, -20, 19.1], [13.4, 80, -20, 18.9], [-15.3, 13.4, -20, -18.6], [-106.3, -104.5, -79.6, -20]])
    face(out, 'trim', [[x0, under(x0), z0], [x1, under(x1), z0], [x1, under(x1), z1], [x0, under(x0), z1]], C.soffit, DOWN);
  RIM.forEach(([ax, az], i) => {
    const [bx, bz] = RIM[(i + 1) % RIM.length];
    const l = Math.abs(bx - ax) + Math.abs(bz - az);
    const n = [-(bz - az) / l, 0, (bx - ax) / l];
    face(out, 'base', [[ax, under(ax), az], [bx, under(bx), bz], [bx, R(bx), bz], [ax, R(ax), az]], C.fascia, n);
    if (d === 0 || (ax === 80 && bx === 80)) return;
    // The planted trough behind the edge, and what hangs over it.
    const inside = (p, o) => [p[0] - n[0] * o, p[1] - n[2] * o];
    const [p, q] = [inside([ax, az], 0.7), inside([bx, bz], 0.7)];
    const [s, t] = [inside([ax, az], 2.6), inside([bx, bz], 2.6)];
    const h = 0.3;
    const y = (v, k) => [v[0], R(v[0]) + k, v[1]];
    face(out, 'lawn', [y(p, h), y(q, h), y(t, h), y(s, h)], C.shrub, UP);
    face(out, 'lawn', [y(p, 0), y(q, 0), y(q, h), y(p, h)], C.shrub, n);
    face(out, 'lawn', [y(s, 0), y(t, 0), y(t, h), y(s, h)], C.shrub, n.map((v) => -v));
    if (d < 2) return;
    const next = scatter(311 + 97 * i);
    const [tx, tz] = [(bx - ax) / l, (bz - az) / l];
    // Bushes on the edge and tendrils down the stone, in loose groups.
    const step = d === 3 ? 0.62 : 1.7;
    for (let u = 0.8; u < l - 1.4; u += step * (0.7 + 0.8 * next())) {
      const patch = 0.5 + 0.5 * Math.sin(u * 0.41 + i) * Math.sin(u * 0.17 + 2.1 * i);
      if (next() > 0.25 + 0.75 * patch) continue;
      const w = (d === 3 ? 0.45 : 0.9) + 0.7 * next();
      const drop = 0.15 + 1.5 * patch * next();
      const [o, k] = [0.12 + 0.1 * next(), 0.12 + 0.6 * next()];
      const g = (v, yy, e) => {
        const x = ax + tx * v;
        return [x + n[0] * e, R(x) + yy, az + tz * v + n[2] * e];
      };
      const m = u + w * (0.3 + 0.4 * next());
      const e = Math.min(l, u + w);
      face(out, 'lawn', [g(u, k, 0), g(e, k, 0), g(m, -drop, o)], C.ivy, n);
      face(out, 'lawn', [g(u, k, 0), g(m, -drop, o), g(u, -drop * 0.3, 0.02)], C.ivy, n);
      face(out, 'lawn', [g(e, k, 0), g(m, -drop, o), g(e, -drop * 0.5, 0.02)], C.ivy, n);
    }
  });
  if (d === 0) return;
  // The broad stone steps along the back of the opera's roof, white nosings across the walk.
  if (d > 1)
    for (let x = -103; x < -36; x += d === 3 ? 2.1 : 4.2)
      sloped(out, 'stone', x, x + 0.32, -72, -53.3, R, (v) => R(v) + 0.09, C.nosing);
  trail(out, 'stone', [[-24, -38.4], [80, -38]], 4.2, 0.06, C.path);
  trail(out, 'stone', [[18.7, -36], [18.7, 6]], 2, 0.06, C.path);
  // Skylights and the lift head on the library's green roof.
  const flat = (x0, x1, z0, z1) => sloped(out, 'canopy', x0, x1, z0, z1, R, (x) => R(x) + 0.5, C.white);
  flat(50, 68, -30, -19);
  if (d > 1) for (const [x, z] of [[72, -6], [60, 4], [72, -27]]) flat(x - 4, x + 4, z - 2, z + 2);
  box(out, 'wall', 14, 19.4, 19, 26.3, -19, -14.2, C.smooth);
  box(out, 'canopy', 14.3, 19.1, 24.3, 26.9, -19.2, -14, C.white);
}

/** Canopy: a square 100 m on a side, thin at its edges, with a bellied underside. */
const CX = -64.5;
const CZ = -27.3;
const belly = (x, z) => {
  const e = Math.min(50 - Math.abs(x - CX), 50 - Math.abs(z - CZ), 20) / 20;
  return 1 - (1 - e) * (1 - e);
};
const low = (x, z) => 41.32 - 1.2 * belly(x, z);
const high = (x, z) => 41.67 + 0.9 * belly(x, z);
const ROWS = [15.2, -0.4, -15.9, -29.4, -42.9, -56.4, -69.9];
const COLS = [-27, -42, -57, -72.1, -87.1, -102.1];
const onDeck = (x, z) => (x < -40 && z < 2 && z > -53) || (x < -33.5 && z < -10 && z > -53);
const standing = (i, j) => i === 0 || i === 5 || j < 2 || j > 4;
const footOf = (x, z) => (onDeck(x, z) ? DECK : R(x));

function canopy(out, d) {
  const cut = [
    [-50, 0, 50],
    [-50, -36, 0, 36, 50],
    [-50, -46, -41, -34, -20, 0, 20, 34, 41, 46, 50],
    [-50, -47, -44, -40, -35, -28, -14, 0, 14, 28, 35, 40, 44, 47, 50],
  ][d];
  for (let i = 0; i + 1 < cut.length; i++)
    for (let j = 0; j + 1 < cut.length; j++)
      for (const [height, slot, color, way] of [[high, 'canopy', C.canopyTop, UP], [low, 'trim', C.canopy, DOWN]]) {
        const p = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => {
          const [x, z] = [CX + cut[a], CZ + cut[b]];
          return [x, height(x, z), z];
        });
        face(out, slot, [p[0], p[1], p[2]], color, way);
        face(out, slot, [p[0], p[2], p[3]], color, way);
      }
  for (const s of [-50, 50]) {
    face(out, 'canopy', [[CX + s, 41.32, CZ - 50], [CX + s, 41.32, CZ + 50], [CX + s, 41.67, CZ + 50], [CX + s, 41.67, CZ - 50]], C.white, [s, 0, 0]);
    face(out, 'canopy', [[CX - 50, 41.32, CZ + s], [CX + 50, 41.32, CZ + s], [CX + 50, 41.67, CZ + s], [CX - 50, 41.67, CZ + s]], C.white, [0, 0, s]);
  }
  // The field of solar cells.
  const n = [2, 5, 9, 12][d];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const [w, g] = [92 / n, d === 0 ? 0 : 0.5];
      const [x0, z0] = [CX - 46 + w * i, CZ - 46 + w * j];
      const y = Math.max(high(x0, z0), high(x0 + w, z0), high(x0, z0 + w), high(x0 + w, z0 + w)) + 0.12;
      face(out, 'glass', [[x0 + g, y, z0 + g], [x0 + w - g, y, z0 + g], [x0 + w - g, y, z0 + w - g], [x0 + g, y, z0 + w - g]], C.panel, UP);
    }
  const sides = [3, 5, 8, 12][d];
  COLS.forEach((x, i) =>
    ROWS.forEach((z, j) => {
      if (!standing(i, j)) return;
      const top = low(x, z);
      bar(out, 'trim', [x, footOf(x, z) - 0.3, z], [x, top + 0.1, z], d === 0 ? 0.5 : 0.4, d === 0 ? 0.5 : 0.36, sides, C.column);
      if (d < 1) return;
      // The shallow dish the column head sits in.
      const k = [0, 6, 10, 16][d];
      const at = (q, r, y) => [x + r * Math.cos((2 * Math.PI * (q % k)) / k), y, z + r * Math.sin((2 * Math.PI * (q % k)) / k)];
      for (let q = 0; q < k; q++) face(out, 'trim', [at(q, 2.1, top + 0.04), at(q + 1, 2.1, top + 0.04), [x, top - 0.42, z]], C.canopy, DOWN);
    }),
  );
  if (d < 1) return;
  // Crossing pairs of rods in every bay of the four sides.
  const brace = (ax, az, bx, bz) => {
    const l = Math.sqrt((bx - ax) ** 2 + (bz - az) ** 2);
    const [tx, tz] = [(bx - ax) / l, (bz - az) / l];
    for (const [x, z, u, v, s] of [[ax, az, bx, bz, 1], [bx, bz, ax, az, -1]])
      for (const o of d === 3 ? [-0.13, 0.13] : [0])
        bar(out, 'trim', [x + tx * s * 0.6, low(x, z) - 0.3 + o, z + tz * s * 0.6], [u - tx * s * 0.9, footOf(u, v) + 0.3 + o, v - tz * s * 0.9], d === 3 ? 0.045 : d === 2 ? 0.08 : 0.12, d === 3 ? 0.045 : d === 2 ? 0.08 : 0.12, 3, C.rod);
  };
  for (const z of [ROWS[0], ROWS[6]]) for (let i = 0; i < 5; i++) brace(COLS[i], z, COLS[i + 1], z);
  for (const x of [COLS[0], COLS[5]]) for (let j = 0; j < 6; j++) brace(x, ROWS[j], x, ROWS[j + 1]);
}

function mast(out, d) {
  const cuts = [[41.9, 68.8, C.white], [68.8, 74.3, C.red], [74.3, 83, C.white], [83, 86, C.red]];
  const r = (y) => 0.42 - (0.32 * (y - 41.9)) / 44.1;
  for (const [a, b, color] of cuts)
    bar(out, 'trim', [-28.2, a, -29.4], [-28.2, b, -29.4], r(a), r(b), d > 1 ? 8 : 3, color, b === 86);
}

function rail(out, a, b, y, d, color = C.steel) {
  // A rail of two bars with posts along x or z.
  if (d < 2) return;
  const l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
  const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (const h of d === 3 ? [0.55, 1.1] : [1.1]) bar(out, 'trim', [a[0], y(a[0]) + h, a[1]], [b[0], y(b[0]) + h, b[1]], 0.04, 0.04, 3, color);
  const n = Math.max(1, Math.round(l / (d === 3 ? 3 : 6)));
  for (let i = 0; i <= n; i++) {
    const [x, z] = at(i / n);
    bar(out, 'trim', [x, y(x), z], [x, y(x) + 1.1, z], 0.035, 0.035, 3, color);
  }
}

function terrace(out, d) {
  const flat = () => DECK;
  sloped(out, 'wall', -104.4, -40, -53, 2, (x) => R(x) - 0.4, flat, C.smooth, { top: 'marble', topColor: C.marbles[1] });
  sloped(out, 'wall', -40, -33.5, -53, -10, (x) => R(x) - 0.4, flat, C.smooth, { top: 'marble', topColor: C.marbles[1] });
  for (const [a, b] of [[[-104.4, -52.9], [-33.6, -52.9]], [[-33.6, -52.9], [-33.6, -22]], [[-33.6, -18.7], [-33.6, -10.1]], [[-40.1, -10.1], [-40.1, 1.9]], [[-40.1, 1.9], [-104.4, 1.9]]])
    rail(out, a, b, flat, d);
  // The glazed hall on the terrace, under a roof with a bowed front.
  const [x0, x1, z0, z1] = [-94, -60, -40, -14];
  box(out, 'glass', x0, x1, DECK, 36.6, z0, z1, C.glass);
  if (d === 0) box(out, 'trim', x0 - 1, x1 + 1, 36.6, 37.6, z0 - 1.5, z1 + 1.5, C.canopy);
  else {
    const n = d === 1 ? 4 : 8;
    const y = (t) => 36.6 + 1.1 * (1 - (2 * t - 1) ** 2);
    for (let i = 0; i < n; i++) {
      const [s, t] = [i / n, (i + 1) / n];
      const [a, b] = [z0 - 1.5 + (z1 - z0 + 3) * s, z0 - 1.5 + (z1 - z0 + 3) * t];
      face(out, 'trim', [[x0 - 1, y(s) + 0.5, a], [x1 + 2.5, y(s) + 0.5, a], [x1 + 2.5, y(t) + 0.5, b], [x0 - 1, y(t) + 0.5, b]], C.canopy, UP);
      for (const [x, w] of [[x0 - 1, -1], [x1 + 2.5, 1]])
        face(out, 'trim', [[x, 36.5, a], [x, 36.5, b], [x, y(t) + 0.5, b], [x, y(s) + 0.5, a]], C.canopy, [w, 0, 0]);
    }
    face(out, 'trim', [[x0 - 1, 36.5, z0 - 1.5], [x1 + 2.5, 36.5, z0 - 1.5], [x1 + 2.5, 36.5, z1 + 1.5], [x0 - 1, 36.5, z1 + 1.5]], C.soffit, DOWN);
    for (const [z, s] of [[z0 - 1.5, -1], [z1 + 1.5, 1]])
      face(out, 'trim', [[x0 - 1, 36.5, z], [x1 + 2.5, 36.5, z], [x1 + 2.5, 37.1, z], [x0 - 1, 37.1, z]], C.canopy, [0, 0, s]);
  }
  if (d > 1) {
    for (let x = x0; x <= x1; x += 3.4) for (const z of [z0, z1]) box(out, 'trim', x - 0.07, x + 0.07, DECK, 36.6, z - 0.1, z + 0.1, C.steel);
    for (let z = z0; z <= z1; z += 3.25) for (const x of [x0, x1]) box(out, 'trim', x - 0.1, x + 0.1, DECK, 36.6, z - 0.07, z + 0.07, C.steel);
  }
  // The walkway out over the agora, past the lift tower.
  box(out, 'trim', -33.5, -10.8, 31.6, DECK, -22, -18.7, C.white);
  box(out, 'trim', -35.5, -9.6, 34.7, 35, -22.2, -18.5, C.white);
  if (d > 0) {
    for (let x = -32.5; x < -11; x += d === 1 ? 7 : 3.05)
      for (const z of [-21.9, -18.8]) box(out, 'trim', x - 0.06, x + 0.06, DECK, 34.7, z - 0.06, z + 0.06, C.steel);
    box(out, 'glass', -11.1, -10.9, DECK, 34.7, -21.8, -18.9, C.glass);
    for (const z of [-21.9, -18.8]) rail(out, [-33.4, z], [-11, z], flat, d);
  }
  // Lift tower at the inner corner of the agora: three concrete blades, two glass shafts.
  for (const [a, b] of [[EDGE, -20.7], [-18.9, -17.9], [-16.3, -15.3]]) box(out, 'wall', a, b, FOOT, 37, -27, -22.4, C.smooth);
  for (const [a, b] of [[-20.7, -18.9], [-17.9, -16.3]]) {
    box(out, 'glass', a, b, FOOT, 36, -26.8, -22.9, C.dark);
    box(out, 'canopy', a - 0.5, b + 0.5, 35.9, 39.7, -26.4, -22.7, C.white);
    if (d > 1) for (let y = 3.9; y < 35; y += 3.9) box(out, 'trim', a, b, y, y + 0.3, -22.95, -22.6, C.steel);
  }
}

/** Outside stairs along a canal front: `s` = -1 climbs to the sea (opera), 1 to the park (library). */
function stairs(out, d, { foot, top, end, s, slope, wall, inner, landing, cap }) {
  const rise = (x) => Math.max(0, Math.min(landing, slope * (x - foot) * s));
  const crest = (x) => Math.max(0.5, Math.min(cap, rise(x) + 1));
  const [zo, zi] = [wall, inner];
  const stops = [foot - 1.2 * s, foot, top, end];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [Math.min(stops[i], stops[i + 1]), Math.max(stops[i], stops[i + 1])];
    // The parapets: the wall under the outer one is drawn with its doors, see fronts and library.
    sloped(out, 'wall', a, b, zo - 0.45, zo, (x) => rise(x) - 0.6, crest, C.concrete);
    if (d > 0) sloped(out, 'wall', a, b, zi, zi + 0.4, (x) => rise(x) - 0.6, crest, C.smooth);
  }
  const n = [1, 8, 30, 46][d];
  for (let i = 0; i < n; i++) {
    const [p, q] = [foot + ((top - foot) * i) / n, foot + ((top - foot) * (i + 1)) / n];
    const [y0, y1] = [(landing * i) / n, (landing * (i + 1)) / n];
    if (d < 2) face(out, 'stone', [[p, y0, zi], [q, y1, zi], [q, y1, zo - 0.4], [p, y0, zo - 0.4]], C.tread, UP);
    else {
      face(out, 'stone', [[p, y1, zi], [q, y1, zi], [q, y1, zo - 0.4], [p, y1, zo - 0.4]], C.tread, UP);
      face(out, 'stone', [[p, y0, zi], [p, y1, zi], [p, y1, zo - 0.4], [p, y0, zo - 0.4]], C.shade, [-s, 0, 0]);
    }
  }
  face(out, 'stone', [[top, landing, zi - 0.6], [end, landing, zi - 0.6], [end, landing, zo], [top, landing, zo]], C.step, UP);
  if (d > 1) {
    const m = (zo + zi) / 2;
    for (const z of [m - 0.2, m + 0.2]) bar(out, 'trim', [foot, 0.95, z], [top, landing + 0.95, z], 0.04, 0.04, 3, rgb('c98d3e'));
  }
}

/** The bare wall in front of the opera's stairs with the two sheltered entrances under it. */
function fronts(out, d) {
  const z = 25;
  const crest = (x) => Math.max(0.5, Math.min(19.3, 0.411 * (-33.5 - x) + 1));
  const niches = d === 0 ? [] : [[-97.4, -76.5], [-71.5, -62]];
  const stops = [-105.4, -78.5, -34.7, -32.3, ...niches.flat()].sort((a, b) => a - b);
  for (let i = 0; i + 1 < stops.length; i++) {
    const [a, b] = [stops[i], stops[i + 1]];
    const open = niches.some(([p, q]) => a >= p && b <= q);
    const y = open ? 3 : FOOT;
    face(out, 'wall', [[a, y, z], [b, y, z], [b, crest(b), z], [a, crest(a), z]], C.concrete, [0, 0, 1]);
  }
  for (const [a, b] of niches) {
    const [p, q] = [a + 2.4, b - 3.4];
    face(out, 'wall', [[p, FOOT, 20.8], [q, FOOT, 20.8], [q, 3, 20.8], [p, 3, 20.8]], C.shade, [0, 0, 1]);
    face(out, 'wall', [[a, FOOT, z], [p, FOOT, 20.8], [p, 3, 20.8], [a, 3, z]], C.shade, [1, 0, 0.4]);
    face(out, 'wall', [[b, FOOT, z], [q, FOOT, 20.8], [q, 3, 20.8], [b, 3, z]], C.shade, [-1, 0, 0.4]);
    face(out, 'base', [[a, 3, z], [p, 3, 20.8], [q, 3, 20.8], [b, 3, z]], C.soffit, DOWN);
    face(out, 'base', [[a, 0.03, z], [p, 0.03, 20.8], [q, 0.03, 20.8], [b, 0.03, z]], C.path, UP);
    const doors = b - a > 15 ? [[-88.9, -86], [-83.5, -80.4]] : [[-68.6, -66.4]];
    for (const [u, v] of doors) face(out, 'glass', [[u, 0.05, 20.85], [v, 0.05, 20.85], [v, 2.7, 20.85], [u, 2.7, 20.85]], C.dark, [0, 0, 1]);
    // The lit canopy edge over the opening.
    box(out, 'base', a - 0.3, b + 0.3, 3, 3.22, z, z + 0.7, C.fascia);
  }
  // The end towards the sea, and the terrace along the west side.
  box(out, 'wall', -115.2, -111.6, FOOT, 18.4, 21.6, 25, C.concrete);
  sloped(out, 'wall', -111.6, -104.5, -79.6, 21.6, () => FOOT, () => 18.3, C.concrete, { top: 'stone', topColor: C.step });
  face(out, 'wall', [[-105.4, FOOT, 25], [-105.4, FOOT, 21.6], [-105.4, 19.3, 21.6], [-105.4, 19.3, 25]], C.concrete, [-1, 0, 0]);
  face(out, 'wall', [[-105.4, FOOT, 21.6], [-104.5, FOOT, 21.6], [-104.5, 19.3, 21.6], [-105.4, 19.3, 21.6]], C.concrete, [0, 0, -1]);
  box(out, 'wall', -111.6, -111.2, 18.3, 19.3, -79.6, 21.6, C.concrete);
  if (d > 0) {
    // Glass towards the sea on the upper floors.
    face(out, 'glass', [[-104.55, 20.4, 17.6], [-104.55, 20.4, -34], [-104.55, 29.6, -34], [-104.55, 29.6, 17.6]], C.glass, [-1, 0, 0]);
    if (d > 1)
      for (let q = 17.4; q > -34.2; q -= 2.6) box(out, 'trim', -104.9, -104.5, 20.4, 29.7, q - 0.08, q + 0.08, C.mullion);
  }
  // The lift in front of the wall.
  for (const [a, b, y] of [[-89.9, -88.7, 24], [-86.3, -85.1, 19.6]]) box(out, 'wall', a, b, FOOT, y, 24.6, 26.8, C.smooth);
  box(out, 'glass', -88.7, -86.3, FOOT, 23, 24.6, 26.2, C.dark);
  box(out, 'canopy', -88.9, -86.1, 21.6, 24, 24.4, 26.5, C.white);
  if (d > 1) for (let y = 3; y < 21; y += 3) box(out, 'trim', -88.7, -86.3, y, y + 0.2, 26.1, 26.4, C.steel);
}

function library(out, d) {
  // Outer wall of the stairs, then the long wall that sinks into the park.
  const crest = (x) => Math.max(0.5, Math.min(12.4, 0.4 * (x - 27) + 1));
  const stops = [25.8, 28, 55.5, 80];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [stops[i], stops[i + 1]];
    face(out, 'wall', [[a, FOOT, 24.2], [b, FOOT, 24.2], [b, crest(b), 24.2], [a, crest(a), 24.2]], C.concrete, [0, 0, 1]);
  }
  face(out, 'wall', [[80, 11.4, 24.2], [80, 11.4, 17], [80, R(80), 17], [80, R(80), 24.2]], C.concrete, [-1, 0, 0]);
  if (d > 1) rail(out, [56, 23.9], [80, 23.9], () => 12.4, d);
}

/** The park: the roof plane goes on down to natural ground at the far end. */
const FAR = 256;
const HILL = -82;
const FRONT = 24.2;
function park(out, d) {
  const n = [1, 3, 6, 10][d];
  const at = (i) => 80 + ((FAR - 80) * i) / n;
  const toe = (x) => HILL - 2.4 * (R(x) - FOOT);
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    face(out, 'lawn', [[a, R(a), HILL], [b, R(b), HILL], [b, R(b), FRONT], [a, R(a), FRONT]], C.meadow, UP);
    face(out, 'lawn', [[a, R(a), HILL], [b, R(b), HILL], [b, FOOT, toe(b)], [a, FOOT, toe(a)]], C.grass, [0, 1, -1]);
    face(out, 'wall', [[a, FOOT, FRONT], [b, FOOT, FRONT], [b, R(b), FRONT], [a, R(a), FRONT]], C.concrete, [0, 0, 1]);
  }
  face(out, 'lawn', [[FAR, R(FAR), HILL], [FAR, R(FAR), FRONT], [FAR + 24, FOOT, FRONT], [FAR + 24, FOOT, HILL]], C.grass, UP);
  face(out, 'lawn', [[FAR, R(FAR), HILL], [FAR + 24, FOOT, HILL], [FAR, FOOT, toe(FAR)]], C.grass, [0, 1, -1]);
  face(out, 'wall', [[FAR, R(FAR), FRONT], [FAR, FOOT, FRONT], [FAR + 24, FOOT, FRONT]], C.concrete, [0, 0, 1]);
  face(out, 'wall', [[80, FOOT, HILL], [80, R(80), HILL], [80, FOOT, toe(80)]], C.concrete, [-1, 0, 0]);
  face(out, 'wall', [[80, FOOT, HILL], [80, FOOT, -72], [80, R(80), -72], [80, R(80), HILL]], C.concrete, [-1, 0, 0]);
  // The lower wall along the promenade carries a planted ledge.
  if (d > 0) {
    box(out, 'wall', 84, 196, FOOT, 4.2, FRONT, 27.4, C.concrete);
    face(out, 'lawn', [[84.4, 4.45, FRONT], [195.6, 4.45, FRONT], [195.6, 4.45, 27], [84.4, 4.45, 27]], C.shrub, UP);
    face(out, 'lawn', [[84.4, 4.2, 27], [195.6, 4.2, 27], [195.6, 4.45, 27], [84.4, 4.45, 27]], C.shrub, [0, 0, 1]);
  }
  if (d === 0) return;
  const walks = [
    [[80, -38], [131, -37.9], [196, -37], [250, -36.8]],
    [[101.8, -38], [101.8, -52.9], [101.6, -71.6], [100.5, -80.5]],
    [[142.6, 21], [140, 8.5], [137.3, -4.7], [133.8, -21.8], [130.5, -37.9], [127.5, -52.2], [123.4, -71.9], [121.6, -81]],
    [[127.5, -52.2], [169.2, -52], [195.3, -52.2], [246.3, -51.7], [249.8, -36.8]],
    [[142, -71.5], [169.1, -71.3], [242.8, -70.9], [246.3, -51.7]],
    [[142.3, -52.1], [142, -71.5], [141.8, -80]],
    [[169.2, -38], [169.2, -80]],
    [[147.1, 21.1], [158, 9], [170, -4.3], [185.8, -21.7]],
    [[137.3, -4.7], [164, -4.4], [195.7, -4.3]],
    [[140, 8.5], [196.2, 9.6]],
    [[112, -22], [133.8, -21.8], [190.7, -22]],
  ];
  for (const w of d === 1 ? walks.slice(0, 3) : walks) trail(out, 'stone', w, w === walks[0] ? 4.5 : 2.6, 0.08, C.path);
  if (d < 2) return;
  const next = scatter(20260);
  const far = (x, z) =>
    walks.every((w) =>
      w.every((p, i) => {
        if (!i) return true;
        const [ax, az] = w[i - 1];
        const [ex, ez] = [p[0] - ax, p[1] - az];
        const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)));
        return (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2 > 16;
      }),
    );
  for (let i = 0; i < (d === 3 ? 760 : 260); i++) {
    const [x, z, q, h] = [118 + 134 * next(), -79 + 99 * next(), next(), next()];
    if (far(x, z)) shrub(out, x, R(x), z, 1.3 + 1.5 * q, 1.3 + 2 * h, q > 0.45 ? C.olive : C.shrub, d === 3 ? 6 : 5);
  }
}

/** The garden on the parking garage behind the houses, its paths as mapped. */
const GARAGE = [[-117.2, -86], [79, -86], [78.9, -132.4], [-103.9, -133.6]];
function garage(out, d) {
  GARAGE.forEach(([ax, az], i) => {
    const [bx, bz] = GARAGE[(i + 1) % 4];
    const n = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][i];
    face(out, 'wall', [[ax, FOOT, az], [bx, FOOT, bz], [bx, GARDEN, bz], [ax, GARDEN, az]], C.concrete, n);
  });
  face(out, 'lawn', GARAGE.map(([x, z]) => [x, GARDEN, z]), C.grass, UP);
  if (d === 0) return;
  const flat = () => GARDEN;
  const walks = [
    [[79, -119.3], [70.5, -122], [60.5, -117.5], [46.6, -114.5], [29.5, -114.6], [15.1, -119.1], [5.3, -117.1], [-1.8, -111.1], [-7.5, -111.5], [-16.9, -118.4], [-26.8, -114.9], [-33.4, -107.8], [-44.5, -114.5], [-59.6, -112.2], [-71.7, -113.6], [-85.4, -119.2], [-94.2, -111]],
    [[-96.5, -103.3], [-95.6, -94.3], [-83.2, -94.1], [-69.9, -98.2], [-57.3, -93.7], [-43.6, -94.4], [-26.7, -91.2], [-11.6, -91.9], [3.5, -90.5], [18.7, -94.2], [43.8, -91.9], [56.1, -95.9], [69.3, -110.5], [77.4, -120.3]],
    [[-69.9, -98.2], [-68.8, -111.9]],
    [[-43.6, -94.4], [-33.4, -107.8]],
    [[15.6, -94.2], [23.7, -107.7], [24.6, -115.8]],
    [[27.7, -92.9], [42.2, -102.2], [59.3, -104.9], [78.6, -98.5]],
    [[-5.5, -91.4], [-5.6, -112]],
  ];
  for (const w of d === 1 ? walks.slice(0, 2) : walks) trail(out, 'stone', w, 3.2, 0.06, C.path, flat);
  if (d < 2) return;
  rail(out, [-116.6, -86.4], [78.6, -86.4], flat, d);
  rail(out, [-103.5, -133], [78.6, -132], flat, d);
  const next = scatter(7411);
  const far = (x, z) =>
    walks.every((w) =>
      w.every((p, i) => {
        if (!i) return true;
        const [ax, az] = w[i - 1];
        const [ex, ez] = [p[0] - ax, p[1] - az];
        const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)));
        return (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2 > 14;
      }),
    );
  for (let i = 0; i < (d === 3 ? 620 : 210); i++) {
    const [x, z, q, h] = [-101 + 177 * next(), -130.5 + 42 * next(), next(), next()];
    if (far(x, z)) shrub(out, x, GARDEN, z, 1.3 + 1.6 * q, 1 + 1.5 * h, q > 0.6 ? C.olive : C.shrub, d === 3 ? 6 : 5);
  }
}

function make(out, d) {
  walls(out, d);
  roof(out, d);
  canopy(out, d);
  mast(out, d);
  terrace(out, d);
  fronts(out, d);
  stairs(out, d, { foot: -33.5, top: -78.1, end: -104.5, s: -1, slope: 0.4103, wall: 25, inner: 17.9, landing: 18.3, cap: 19.3 });
  library(out, d);
  stairs(out, d, { foot: 27, top: 55.5, end: 80, s: 1, slope: 0.4, wall: 24.2, inner: 17.3, landing: 11.4, cap: 12.4 });
  park(out, d);
  garage(out, d);
  // The two free columns under the corners of the roof.
  for (const [x, z] of [[-26.7, 15.8], [17.5, 14.5]]) bar(out, 'trim', [x, FOOT, z], [x, under(x) + 0.05, z], 0.55, 0.55, d > 1 ? 14 : 6, C.column);
  // The agora in striped marble, level with the promenade.
  const n = [1, 5, 14, 22][d];
  for (let i = 0; i < n; i++) {
    const [a, b] = [-33.3 + (61 * i) / n, -33.3 + (61 * (i + 1)) / n];
    const cut = d < 2 ? 1 : 3;
    for (let j = 0; j < cut; j++)
      face(out, 'marble', [[a, 0.04, -19.7 + (47 * j) / cut], [b, 0.04, -19.7 + (47 * j) / cut], [b, 0.04, -19.7 + (47 * (j + 1)) / cut], [a, 0.04, -19.7 + (47 * (j + 1)) / cut]], C.marbles[(i * 3 + j * 5) % 4], UP);
  }
  box(out, 'base', -33.3, 27.7, FOOT, 0.03, -19.7, 27.3, C.path);
}

const level = (d) => layered(outward((out) => make(out, d)), { over: ['wall', 'stone', 'trim', 'glass'], grade: 0 });
export const buildMaster = level(3);
export const buildStreet = level(2);
export const buildDistrict = level(1);
export const buildSkyline = level(0);
