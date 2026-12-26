/**
 * The Golden Mount (Phu Khao Thong, Borom Banphot) of Wat Saket in Bangkok: a white battered masonry mount
 * climbed by two spiral stairs that wind round it as a double helix, the square shrine with redented corners
 * on its top, four corner turrets and the gilded bell-shaped chedi.
 *
 * Frame (footprint.json): +Z is the south side of the shrine, +X the east side; the origin is the middle of
 * the shrine and Y = 0 the street round the mount. Plans are the mapped mount, shrine and stairs. Heights
 * come from photographs whose cameras were solved against the shrine's mapped square: shrine 35.7 m up,
 * turrets 46.3 m, chedi 63.5 m. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 *
 * `spiral` holds the ring round the shrine as [x, z, y]: level terraces on the east and west, humps on the
 * north and south. `ROUTES` are the two stairs going down from those terraces, [outer edge, inner edge, y].
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  paving: { slot: 'foundation', graph: 'tile_flat', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.55 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.38, metallic: 0.4 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const WHITE = rgb('efeeea'),
  YELLOW = rgb('d9ab48'),
  PALE = rgb('e6c477'),
  ORANGE = rgb('c4683a'),
  GOLD = rgb('cf9a34'),
  DARK = rgb('33211f'),
  SOFFIT = rgb('5a3326'),
  STAIR = rgb('9a5a48'),
  MOSAIC = rgb('5d7486');
const FOOT = -1.5,
  BATTER = 0.13,
  EAST = 28.8,
  HUMP = 33.3;

// ------------------------------------------------------------------------------------------- the mount

const SPIRAL = [
  [22.2, 6.5, EAST],
  [22.4, -1, EAST],
  [22, -8.5, EAST],
  [15, -11.4, 29.6],
  [13.8, -17.6, 31.6],
  [8.8, -21.7, HUMP],
  [-10.8, -21.3, HUMP],
  [-18.2, -17.3, 32],
  [-23.8, -11.8, 29.8],
  [-25.2, -6.5, EAST],
  [-25.3, 1, EAST],
  [-24.8, 8.5, EAST],
  [-15.4, 11, 29.6],
  [-14.4, 15.8, 31.6],
  [-7, 19, HUMP],
  [9.3, 19, HUMP],
  [15.4, 14.8, 31.7],
  [20, 9.4, 29.4],
];
const ROUTES = [
  // From the east terrace round the north and west sides, then out over the slope to the south-east.
  [
    [22, -7, 14, -10.5, EAST],
    [22, -15, 13.8, -14, 26.7],
    [17.5, -22.3, 11.5, -19, 25.7],
    [9, -25.3, 8, -21, 25],
    [-10.5, -25, -10.5, -20.5, 24],
    [-20.5, -20.8, -18, -16.5, 23],
    [-27.4, -12.5, -23, -10, 22.3],
    [-28.6, -4, -24, -4, 22],
    [-28.6, 9, -24, 9, 22],
    [-29.8, 17, -26.6, 15.8, 20.3],
    [-27.3, 23.2, -24.5, 21.1, 18.2],
    [-16.9, 35.5, -14.6, 32.9, 14.5],
    [-5.4, 40.6, -4.2, 37.4, 11.3],
    [3.2, 42.2, 4.2, 39, 8.8],
    [13.5, 45.9, 14.9, 43.1, 4.6],
    [18.6, 51.4, 21, 49.6, 0.4],
  ],
  // From the west terrace round the south and east sides, then out over the slope to the north-west.
  [
    [-24.8, 7, -15.5, 10.5, EAST],
    [-24.6, 15, -14.6, 14, 26.7],
    [-19.6, 21.6, -13, 17.6, 25.7],
    [-11, 23.2, -10, 18.5, 25],
    [9, 23, 9, 18.5, 24],
    [18.6, 18.8, 15, 14.5, 22.8],
    [24.6, 10, 20.2, 8, 21],
    [25.2, 2, 22, 2, 20.5],
    [25.2, -8, 22, -8, 20.5],
    [25.6, -16, 22.5, -15.4, 19.3],
    [21.4, -25.6, 18.6, -24, 17.2],
    [14.2, -35.8, 11.8, -33.4, 14.3],
    [6.3, -41.3, 4.5, -38.3, 11.9],
    [-3.6, -44.9, -4.4, -41.7, 9.4],
    [-17.1, -48.2, -17.7, -45, 6.6],
    [-32.6, -51.2, -33.2, -48, 3.4],
    [-48.6, -54, -49, -50.8, 0.3],
  ],
];
const BARE = [6, 9]; // the second stair has no balustrade along the east side, where photographs show a plain ledge
const FREE = 9; // from this point on a stair stands clear of the mount and has a balustrade on both sides

/** Catmull-Rom through points of any width, `n` steps a segment. */
function smooth(points, n, closed) {
  if (n < 2) return points;
  const L = points.length,
    p = (i) => (closed ? points[(i + L) % L] : points[Math.max(0, Math.min(L - 1, i))]),
    out = [];
  for (let i = 0; i < (closed ? L : L - 1); i++)
    for (let k = 0; k < n; k++) {
      const t = k / n,
        [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
      out.push(b.map((v, j) => 0.5 * (2 * v + (c[j] - a[j]) * t + (2 * a[j] - 5 * v + 4 * c[j] - e[j]) * t * t + (3 * v - a[j] - 3 * c[j] + e[j]) * t * t * t)));
    }
  if (!closed) out.push(points.at(-1));
  return out;
}

/** A quad whose corners need not lie in one plane. */
function bent(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

/** Outward direction at each point of an edge line, for a line that has the outside on its right. */
const normals = (line, closed) =>
  line.map((_, i) => {
    const L = line.length,
      a = line[closed ? (i + L - 1) % L : Math.max(0, i - 1)],
      b = line[closed ? (i + 1) % L : Math.min(L - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
const lift = ([x, z, y], h = 0, n = [0, 0], o = 0) => [x + n[0] * o, y + h, z + n[1] * o];

/** Wall under an edge line, leaning out by `batter` toward its foot. */
function wall(out, line, closed, batter, top = 0) {
  const N = normals(line, closed);
  for (let i = 0; i + (closed ? 0 : 1) < line.length; i++) {
    const j = (i + 1) % line.length,
      foot = (k) => {
        const o = batter * (line[k][2] - FOOT);
        return [line[k][0] + N[k][0] * o, FOOT, line[k][1] + N[k][1] * o];
      };
    bent(out, 'plaster', foot(i), foot(j), lift(line[j], top), lift(line[i], top), WHITE);
  }
}

/** Balustrade standing on an edge line, its outer face on the line. */
function balustrade(out, line, closed, d, top = 0) {
  const N = normals(line, closed),
    H = top + 1.05,
    T = -0.26;
  const band = (i, j, h0, h1, o0, o1) => {
    const p = (k, h, o) => lift(line[k], h, N[k], o);
    bent(out, 'plaster', p(i, h0, o1), p(j, h0, o1), p(j, h1, o1), p(i, h1, o1), WHITE);
    bent(out, 'plaster', p(j, h0, o0), p(i, h0, o0), p(i, h1, o0), p(j, h1, o0), WHITE);
    bent(out, 'plaster', p(i, h1, o1), p(j, h1, o1), p(j, h1, o0), p(i, h1, o0), WHITE);
    if (h0 > top + 0.3) bent(out, 'plaster', p(j, h0, o1), p(i, h0, o1), p(i, h0, o0), p(j, h0, o0), WHITE);
  };
  for (let i = 0; i + (closed ? 0 : 1) < line.length; i++) {
    const j = (i + 1) % line.length;
    if (d < 3) {
      band(i, j, top, H, T, 0);
      continue;
    }
    band(i, j, top, top + 0.24, T, 0.03);
    band(i, j, H - 0.2, H, T - 0.03, 0.06);
    const [a, b] = [line[i], line[j]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      F = facade([a[0], a[1]], [b[0] - a[0], b[1] - a[1]]),
      n = Math.max(1, Math.round(l / 0.42)),
      at = (u) => a[2] + ((b[2] - a[2]) * u) / l;
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * l) / n,
        w = 0.115,
        q = (v, o, h) => F.P(v, at(v) + h, o);
      bent(out, 'plaster', q(u - w, -0.06, top + 0.24), q(u + w, -0.06, top + 0.24), q(u + w, -0.06, H - 0.2), q(u - w, -0.06, H - 0.2), WHITE);
      bent(out, 'plaster', q(u + w, -0.2, top + 0.24), q(u - w, -0.2, top + 0.24), q(u - w, -0.2, H - 0.2), q(u + w, -0.2, H - 0.2), WHITE);
    }
    const m = Math.max(1, Math.round(l / 2.6));
    for (let k = 0; k < m; k++) {
      const u = (k * l) / m,
        y = at(u);
      fbox(out, 'plaster', F, u - 0.17, u + 0.17, y + top, y + H + 0.1, T - 0.06, 0.09, WHITE);
    }
  }
}

/** One of the two stairs: a paved ribbon between two edges, its walls and its balustrades. */
function route(out, points, d, bare) {
  const n = d > 1 ? 2 : 1,
    line = smooth(points, n, false),
    outer = line.map((p) => [p[0], p[1], p[4]]),
    inner = line.map((p) => [p[2], p[3], p[4]]).reverse(),
    free = FREE * n,
    curb = d === 3 ? 0.12 : 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      steps = d === 3 ? Math.max(1, Math.round((a[4] - b[4]) / 0.17)) : 1,
      mix = (t) => a.map((v, k) => v + (b[k] - v) * t);
    for (let k = 0; k < steps; k++) {
      const [p, q] = [mix(k / steps), mix((k + 1) / steps)],
        [y, Y] = steps > 1 ? [p[4], p[4]] : [p[4], q[4]];
      bent(out, 'paving', [p[0], y, p[1]], [q[0], Y, q[1]], [q[2], Y, q[3]], [p[2], y, p[3]], STAIR);
      if (steps > 1) bent(out, 'paving', [q[0], q[4], q[1]], [q[2], q[4], q[3]], [q[2], Y, q[3]], [q[0], Y, q[1]], STAIR);
    }
  }
  wall(out, outer, false, 0.12, curb);
  const back = inner.slice(0, inner.length - (d ? free - 2 * n : 1));
  wall(out, back, false, 0.02, curb);
  const e = line.at(-1);
  bent(out, 'plaster', [e[0], FOOT, e[1]], [e[2], FOOT, e[3]], [e[2], e[4], e[3]], [e[0], e[4], e[1]], WHITE);
  if (!d) return;
  if (bare) {
    balustrade(out, outer.slice(0, bare[0] * n + 1), false, d, curb);
    balustrade(out, outer.slice(bare[1] * n), false, d, curb);
  } else balustrade(out, outer, false, d, curb);
  balustrade(out, inner.slice(0, inner.length - free), false, d, curb);
}

function mount(out, d) {
  const ring = smooth(SPIRAL, d === 3 ? 3 : d === 2 ? 2 : 1, true);
  wall(out, ring, true, BATTER);
  // The terrace runs in under the shrine's battered base.
  const inside = ([x, z, y]) => {
    const f = 11.4 / Math.max(Math.abs(x), Math.abs(z));
    return [x * f, y, z * f];
  };
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    bent(out, 'paving', lift(p), lift(q), inside(q), inside(p), STAIR);
  });
  if (d) balustrade(out, ring, true, d);
  route(out, ROUTES[0], d);
  route(out, ROUTES[1], d, BARE);
}

// ------------------------------------------------------------------------------------------ the shrine

/** The shrine's outline moved out by `e`: a square whose corners step back twice. */
const HALF = 11.7;
const plan = (e, plain) => {
  const [a, b, c] = [HALF + e, 10.3 + e, 8.9 + e],
    // One corner, counterclockwise from above: the east side's north end round to the north side's east end.
    corner = plain ? [[a, -c], [c, -a]] : [[a, -c], [b, -c], [b, -b], [c, -b], [c, -a]];
  const turn = ([x, z], k) => (k === 0 ? [x, z] : k === 1 ? [z, -x] : k === 2 ? [-x, -z] : [-z, x]);
  return [0, 1, 2, 3].flatMap((k) => corner.map((p) => turn(p, k)));
};
function loft(out, slot, a, y, b, Y, color) {
  a.forEach((p, i) => {
    const j = (i + 1) % a.length;
    quad4(out, slot, [p[0], y, p[1]], [a[j][0], y, a[j][1]], [b[j][0], Y, b[j][1]], [b[i][0], Y, b[i][1]], color);
  });
}
const SIDES = [
  [[0, HALF], [1, 0]],
  [[HALF, 0], [0, -1]],
  [[0, -HALF], [-1, 0]],
  [[-HALF, 0], [0, 1]],
];

function leaf(out, F, u, y, w, h, o, d) {
  const shape = (s, up) => [
    [u - w * s, y],
    [u + w * s, y],
    [u + w * s * 1.02, y + h * 0.42 * up],
    [u + w * s * 0.55, y + h * 0.74 * up],
    [u, y + h * up],
    [u - w * s * 0.55, y + h * 0.74 * up],
    [u - w * s * 1.02, y + h * 0.42 * up],
  ];
  const at = (p, e) => p.map(([a, b]) => F.P(a, b, e));
  const edge = shape(1, 1);
  fan(out, 'plaster', at(edge, o), YELLOW);
  fan(out, 'plaster', at(edge, o - 0.35).reverse(), YELLOW);
  if (d > 1)
    edge.forEach((p, i) => {
      if (!i) return;
      const q = edge[(i + 1) % edge.length];
      quad4(out, 'plaster', F.P(p[0], p[1], o), F.P(p[0], p[1], o - 0.35), F.P(q[0], q[1], o - 0.35), F.P(q[0], q[1], o), YELLOW);
    });
  if (d > 1) fan(out, 'plaster', at(shape(0.62, 0.72), o + 0.03), WHITE);
}

function shrine(out, d) {
  const P = (e) => plan(e, d === 0);
  // The battered white base, the yellow plinth, the windowed wall, the tiled skirt roof and the parapet.
  loft(out, 'plaster', P(1), 27, P(0), 35.7, WHITE);
  if (d > 1) {
    loft(out, 'plaster', P(0), 35.7, P(0.32), 35.95, YELLOW);
    loft(out, 'plaster', P(0.32), 35.95, P(0.32), 36.3, PALE);
    loft(out, 'plaster', P(0.32), 36.3, P(0.12), 36.45, YELLOW);
    loft(out, 'plaster', P(0.12), 36.45, P(0.12), 36.72, YELLOW);
    loft(out, 'plaster', P(0.12), 36.72, P(0), 36.72, YELLOW);
  } else loft(out, 'plaster', P(0.2), 35.7, P(0.2), 36.7, YELLOW);
  loft(out, 'plaster', P(0), 36.6, P(0), 39.6, WHITE);
  if (d) loft(out, 'wood', P(0), 39.3, P(0.92), 39.12, SOFFIT);
  if (d > 1) loft(out, 'plaster', P(0.92), 39.12, P(0.95), 39.28, YELLOW);
  loft(out, 'tile', P(0.95), d > 1 ? 39.28 : 39.12, P(-0.15), 40.2, ORANGE);
  loft(out, 'plaster', P(-0.15), 40.15, P(-0.15), 41.2, d === 0 ? PALE : YELLOW);
  const ring = P(-0.15),
    lip = P(-0.5);
  if (d) {
    ring.forEach((p, i) => {
      const j = (i + 1) % ring.length;
      quad4(out, 'plaster', [p[0], 41.2, p[1]], [ring[j][0], 41.2, ring[j][1]], [lip[j][0], 41.2, lip[j][1]], [lip[i][0], 41.2, lip[i][1]], PALE);
      quad4(out, 'plaster', [lip[j][0], 40.3, lip[j][1]], [lip[i][0], 40.3, lip[i][1]], [lip[i][0], 41.2, lip[i][1]], [lip[j][0], 41.2, lip[j][1]], WHITE);
    });
  }
  const deck = d ? lip : ring,
    level = d ? 40.3 : 41;
  deck.forEach((p, i) => {
    const q = deck[(i + 1) % deck.length];
    tri(out, 'paving', [0, level, 0], [p[0], level, p[1]], [q[0], level, q[1]], STAIR);
  });

  SIDES.forEach(([o, along], s) => {
    const F = facade(o, along);
    for (let k = -2; k <= 2; k++) {
      const u = 3.35 * k,
        door = s % 2 === 0 && k === 0,
        [y, w] = [door ? 36.72 : 37.4, 0.8];
      if (d === 0) continue;
      const q = (u0, u1, y0, y1, o, slot, c) => quad4(out, slot, F.P(u0, y0, o), F.P(u1, y0, o), F.P(u1, y1, o), F.P(u0, y1, o), c);
      q(u - w, u + w, y, 39.05, 0.03, 'glass', DARK);
      if (d < 2) continue;
      for (const [a, b, c, e] of [[u - w - 0.14, u - w, y, 39.2], [u + w, u + w + 0.14, y, 39.2], [u - w, u + w, 39.05, 39.2]]) fbox(out, 'plaster', F, a, b, c, e, 0, 0.1, YELLOW);
      if (!door) fbox(out, 'plaster', F, u - w - 0.14, u + w + 0.14, y - 0.14, y, 0, 0.14, YELLOW);
      if (d < 3) continue;
      fbox(out, 'wood', F, u - 0.04, u + 0.04, y, 39.05, 0.03, 0.08, rgb('5d2a28'));
      for (const v of [-1, 1]) fbox(out, 'plaster', F, u + v * (w + 0.2) - 0.03, u + v * (w + 0.2) + 0.03, 36.72, 39.3, 0, 0.05, PALE);
      if (!door) for (const h of [36.86, 37.12]) fbox(out, 'plaster', F, u - w - 0.1, u + w + 0.1, h, h + 0.05, 0, 0.05, PALE);
    }
    // Pilasters between the windows and at the stepped corners.
    if (d > 0) {
      const w = 0.24;
      for (const u of [-5.02, -1.67, 1.67, 5.02]) {
        fbox(out, 'plaster', F, u - w, u + w, 36.7, 39.3, 0, 0.16, YELLOW);
        if (d === 3) for (const h of [36.75, 37.4, 38.85]) fbox(out, 'plaster', F, u - w - 0.07, u + w + 0.07, h, h + 0.14, 0, 0.22, PALE);
      }
      for (const v of [-1, 1]) {
        const c = v * 8.62;
        fbox(out, 'plaster', F, c - 0.29, c + 0.29, 36.7, 39.3, 0, 0.12, YELLOW);
        if (d > 1) {
          fbox(out, 'plaster', F, v * 10.05 - 0.26, v * 10.05 + 0.26, 36.7, 39.3, -1.4, -1.28, YELLOW);
          fbox(out, 'plaster', F, v * 11.45 - 0.26, v * 11.45 + 0.26, 36.7, 39.3, -2.8, -2.68, YELLOW);
        }
      }
    }
    // White panels of the parapet and the crest over the middle.
    if (d > 1)
      for (let k = -5; k <= 5; k++) {
        const u = 1.68 * k,
          w = Math.abs(k) === 1 ? 0.5 : 0.72;
        quad4(out, 'plaster', F.P(u - w, 40.42, -0.12), F.P(u + w, 40.42, -0.12), F.P(u + w, 40.92, -0.12), F.P(u - w, 40.92, -0.12), WHITE);
      }
    if (d > 1) fbox(out, 'plaster', F, -8.95, 8.95, 41.08, 41.26, -0.2, 0, YELLOW);
    if (d > 1) for (const u of [-4.2, -1.9, 1.9, 4.2]) fbox(out, 'plaster', F, u - 0.22, u + 0.22, 40.1, 41.4, -0.5, 0.05, YELLOW);
    if (d > 0) {
      fbox(out, 'plaster', F, -1.95, 1.95, 41.1, 41.42, -0.5, 0, YELLOW);
      leaf(out, F, 0, 41.4, 0.74, 1.5, -0.05, d);
      for (const v of [-1, 1]) leaf(out, F, v * 1.32, 41.4, 0.52, 0.86, -0.08, d);
    }
    // Bells under the eaves.
    if (d === 3)
      for (let k = -21; k <= 21; k++) {
        const u = k * 0.45;
        tri(out, 'gold', F.P(u - 0.07, 38.92, 0.86), F.P(u + 0.07, 38.92, 0.86), F.P(u, 39.14, 0.86), rgb('6b5a35'));
      }
  });

  for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) turret(out, 9.05 * x, 9.05 * z, d);
  if (d > 1) for (const s of [1, -1]) doorStair(out, s, d);
}

/** The two flights against the base that climb from the terraces to a door, on the south and the north. */
function doorStair(out, s) {
  const p = (u, y, o) => [s * u, y, s * o];
  for (const v of [1, -1]) {
    const line = [[11.6, 29.6], [3.4, 34.6], [0.9, 36.6]].map(([u, y]) => [u * v, y]);
    for (let i = 0; i < 2; i++) {
      const [a, b] = v > 0 ? [line[i + 1], line[i]] : [line[i], line[i + 1]];
      quad4(out, 'paving', p(a[0], a[1], 14.6), p(b[0], b[1], 14.6), p(b[0], b[1], 11.6), p(a[0], a[1], 11.6), STAIR);
      quad4(out, 'plaster', p(a[0], 28, 14.6), p(b[0], 28, 14.6), p(b[0], b[1] + 0.9, 14.6), p(a[0], a[1] + 0.9, 14.6), WHITE);
      quad4(out, 'plaster', p(b[0], b[1], 14.4), p(a[0], a[1], 14.4), p(a[0], a[1] + 0.9, 14.4), p(b[0], b[1] + 0.9, 14.4), WHITE);
      quad4(out, 'plaster', p(a[0], a[1] + 0.9, 14.6), p(b[0], b[1] + 0.9, 14.6), p(b[0], b[1] + 0.9, 14.4), p(a[0], a[1] + 0.9, 14.4), WHITE);
    }
  }
  const F = facade([0, s * 14.6], [s, 0]);
  fbox(out, 'plaster', F, -0.9, 0.9, 28, 36.6, -3, 0, WHITE);
  fbox(out, 'plaster', F, -0.9, 0.9, 36.6, 37.5, -0.2, 0, WHITE);
}

function turret(out, x, z, d) {
  const box = (h, y, Y, c) => abox(out, 'plaster', [x - h, y, z - h], [x + h, Y, z + h], c, { bottom: false });
  if (d === 0) {
    box(0.95, 41, 43.6, YELLOW);
    lathe(out, 'gold', [x, z], [[43.6, 0.7, 0.7], [46.35, 0, 0]], 4, GOLD, { capTop: false });
    return;
  }
  box(0.95, 40.3, 42.35, YELLOW);
  box(1.14, 42.35, 42.58, PALE);
  box(0.76, 42.58, 43.5, YELLOW);
  if (d > 1)
    for (const a of [[1, 0], [0, -1], [-1, 0], [0, 1]]) {
      const F = facade([x - a[1] * 0.76, z + a[0] * 0.76], a);
      fbox(out, 'plaster', F, -0.76, -0.46, 42.58, 43.42, 0, 0.12, PALE);
      fbox(out, 'plaster', F, 0.46, 0.76, 42.58, 43.42, 0, 0.12, PALE);
      const niche = (w, h, o) => [F.P(-w, 42.6, o), F.P(w, 42.6, o), F.P(w, 42.6 + h * 0.6, o), F.P(0, 42.6 + h, o), F.P(-w, 42.6 + h * 0.6, o)];
      fan(out, 'plaster', niche(0.62, 1.5, 0.07), YELLOW);
      fan(out, 'glass', niche(0.3, 0.95, 0.11), MOSAIC);
    }
  const rings = d === 3 ? 8 : d === 2 ? 4 : 0,
    n = d === 3 ? 12 : d === 2 ? 8 : 6,
    line = [[43.5, 0.72, 0.72]];
  if (d > 1) line.push([43.72, 0.78, 0.78], [43.8, 0.6, 0.6]);
  for (let k = 0; k < rings; k++) {
    const y = 43.8 + (1.45 * k) / rings,
      r = 0.62 - (0.42 * k) / rings,
      s = 1.45 / rings;
    line.push([y + s * 0.25, r, r], [y + s * 0.6, r, r], [y + s, r - 0.1, r - 0.1]);
  }
  line.push([45.3, 0.17, 0.17], [46.05, 0.06, 0.06]);
  if (d === 3) line.push([46.12, 0.12, 0.12], [46.2, 0.1, 0.1]);
  line.push([46.35, 0, 0]);
  lathe(out, 'gold', [x, z], line, n, GOLD, { capTop: false });
}

// ------------------------------------------------------------------------------------------- the chedi

function chedi(out, d) {
  const n = [10, 14, 24, 36][d],
    turn = (line, sides = n) => lathe(out, 'gold', [0, 0], line.map(([y, r]) => [y, r, r]), sides, GOLD, { capTop: false });
  if (d === 0) {
    turn([[41, 4.75], [43, 4.1], [46.7, 2.9], [49.4, 2.55], [49.75, 1.7], [51.2, 1.4], [57, 0.38], [60.6, 0.1], [63.5, 0]]);
    return;
  }
  const body = [[40.3, 5], [41, 5], [41.15, 4.8], [42, 4.77], [42.55, 4.5], [43.04, 4.1]];
  // Ringed mouldings up to the bell.
  const tiers = [[43.1, 43.72, 4.18], [43.78, 44.3, 3.78], [44.36, 44.9, 3.58], [44.96, 45.45, 3.42], [45.5, 45.95, 3.26], [46, 46.62, 3.08]];
  if (d === 1) body.push([44.4, 3.7], [46.6, 3.02]);
  else
    for (const [y, Y, r] of tiers) {
      if (d === 3) body.push([y, r - 0.12], [y + 0.1, r], [y + (Y - y) * 0.5, r + 0.05], [Y - 0.1, r], [Y, r - 0.14]);
      else body.push([y, r], [Y, r - 0.08]);
    }
  body.push([46.79, 2.86], [47.42, 2.7], [48.48, 2.62], [49.3, 2.56]);
  if (d > 1) body.push([49.5, 2.48], [49.64, 2.32], [49.72, 2]);
  body.push([49.76, 1.4]);
  turn(body);
  // Square throne, colonnade, ringed spire and finial.
  const box = (h, y, Y) => abox(out, 'gold', [-h, y, -h], [h, Y, h], GOLD, { bottom: true });
  box(1.72, 49.6, 50.3);
  if (d > 1) {
    box(1.52, 50.3, 50.72);
    box(1.66, 50.72, 50.97);
  } else box(1.55, 50.3, 50.97);
  turn([[50.97, d > 1 ? 0.95 : 1.25], [51.56, d > 1 ? 0.95 : 1.25]], d > 1 ? 12 : n);
  if (d > 1)
    for (let k = 0; k < 12; k++) {
      const a = ((k + 0.5) * Math.PI) / 6,
        [x, z] = [1.2 * Math.cos(a), 1.2 * Math.sin(a)];
      abox(out, 'gold', [x - 0.1, 50.97, z - 0.1], [x + 0.1, 51.56, z + 0.1], GOLD, { bottom: false });
    }
  const rings = d === 3 ? 26 : d === 2 ? 13 : 0,
    spire = [[51.52, 0.9], [51.56, 1.38], [51.74, 1.38]],
    s = 5.2 / Math.max(1, rings);
  for (let k = 0; k < rings; k++) {
    const y = 51.8 + s * k,
      r = 1.3 - (0.92 * k) / rings;
    spire.push([y, r - 0.07], [y + s * 0.3, r], [y + s * 0.75, r]);
  }
  spire.push([57, 0.36], [60.58, 0.11]);
  if (d > 1) spire.push([60.7, 0.2], [60.93, 0.24], [61.14, 0.16]);
  spire.push([61.2, 0.05], d > 1 ? [63.1, 0.04] : [63.5, 0]);
  turn(spire, d === 3 ? 20 : d === 2 ? 14 : 8);
  // The crowning finial, a small tree of gilded leaves.
  if (d > 1) turn([[62.2, 0.04], [62.35, 0.16], [62.9, 0.1], [63.5, 0]], 6);
}

function draw(out, d) {
  mount(out, d);
  shrine(out, d);
  chedi(out, d);
}

const over = ['paving', 'plaster', 'wood', 'glass', 'tile', 'gold'];
export const buildSkyline = layered(outward((out) => draw(out, 0), { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward((out) => draw(out, 1), { maxTriangles: 3990 }), { over });
export const buildStreet = layered(outward((out) => draw(out, 2), { maxTriangles: 15900 }), { over });
export const buildCloseup = layered(outward((out) => draw(out, 3), { maxTriangles: 63900 }), { over });
