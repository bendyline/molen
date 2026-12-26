/**
 * National Monument (Tugu Negara), Kuala Lumpur, by Felix de Weldon, opened 1966: seven bronze figures on a mound of
 * Swedish stone over a black granite plinth. Five soldiers stand, kneel and lie above two fallen men; the highest
 * holds the flag and waves. The plinth stands on a white terrace set in a blue pool, and a white crescent pavilion with
 * three gold ribbed domes closes the pool behind it.
 *
 * Frame (footprint.json): origin under the middle of the plinth, +Z out of its front (south), +X east, Y = 0 the ground
 * round the pool. The pavilion, pool and terrace follow the map. The rest was read from five photographs whose cameras
 * were solved together against that plan: `seen` turns a pixel of the front view and a depth into model metres, and the
 * depths come from the views from behind and from the left.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { blob, limb, skin, smooth } from './figure.mjs';
import { DOWN, SIDES, TAU, UP, block, dash, face, flat, lid, looking, mix, mould, ngon, offset, pick, range, rect, rod, stud, stud2, turn } from './parts.mjs';

export const surfaces = {
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.75 },
  white: { slot: 'wall', graph: 'stone_marble', roughness: 0.6 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.28 },
  rock: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.9 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.5, metallic: 0.35 },
  plain: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
  gold: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.35 },
  water: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.12 },
};
const PAVING = rgb('4d5350'),
  WHITE = rgb('d9d8d2'),
  EDGE = rgb('c9c8c1'),
  LINE = rgb('4e4f4d'),
  SHADE = rgb('3b3d3e'),
  BLACK = rgb('2b2827'),
  STEP = rgb('4a403c'),
  JOINT = rgb('57524e'),
  WATER = rgb('384a7c'),
  BOWL = rgb('a7a493'),
  GREEN = rgb('7fa7a2'),
  LILY = rgb('5b5a52'),
  POST = rgb('33363a'),
  GOLD = rgb('c9a04a'),
  DOME = rgb('ae9772'),
  RIB = rgb('4a3a2a'),
  SCREEN = rgb('b9b09b'),
  HOLE = rgb('4b463c'),
  ROOFING = rgb('5d5f5e'),
  RED = rgb('a22b33'),
  BLUE = rgb('26305f'),
  SKY = rgb('3b87a6'),
  YELLOW = rgb('d8b23f'),
  PALE = rgb('e4e0d6');

// Heights: paving round the pool, white terrace, water, pavilion floor, soffit and roof.
const PAVE = 0.16,
  TOP = 0.5,
  POOL = -0.36,
  FLOOR = 1.1,
  SOFFIT = 4.8,
  ROOF = 5.66;
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const between = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((q) => q / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A pixel of the front photograph at a depth, as a point of the model. */
const seen = (px, py, z) => {
  const far = 23.73 - z;
  return [((px - 800) * far) / 1436 - 0.04, TOP + 1.5 + ((1051.5 - py) / 1436 + 0.0095) * far, z + 1];
};

// ---------------------------------------------------------------- plan
/** The right halves of the pavilion's inner and outer edges, from the end by the forecourt to the axis. */
const INNER = [[14.8, -21.95], [14.15, -28.3], [12.4, -36.4], [10.2, -42.1], [6, -47.2], [2.8, -48.6], [0, -49.2]],
  OUTER = [[23.75, -22.15], [21.4, -34.7], [17.75, -46], [15.4, -50.9], [8, -56.8], [3.8, -58.3], [0, -58.6]];
/** Evenly spaced points along a curve through the given ones. */
function curve(points, n) {
  const fine = smooth(points.map(([x, z]) => [x, 0, z, 1]), 8).map((p) => [p[0], p[2]]),
    run = [0];
  for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  return range(n + 1).map((k) => {
    const s = (run.at(-1) * k) / n;
    let i = 1;
    while (i < run.length - 1 && run[i] < s) i++;
    return between(fine[i - 1], fine[i], (s - run[i - 1]) / (run[i] - run[i - 1]));
  });
}
const whole = (points, n) => {
  const right = curve(points, n);
  return [...right.map(([x, z]) => [-x, z]), ...right.slice(0, -1).reverse()];
};
/** A point `t` of the way round from the left end to the right one, `inset` metres in from the edge `from` toward `to`. */
const FINE = [whole(INNER, 60), whole(OUTER, 60)];
function along(from, t, inset) {
  const [a, b] = [FINE[from], FINE[1 - from]],
    s = Math.min(119.999, Math.max(0, t * 120)),
    i = Math.floor(s),
    p = between(a[i], a[i + 1], s - i),
    q = between(b[i], b[i + 1], s - i),
    l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return between(p, q, inset / l);
}
const POOL_SOUTH = 35.55,
  basin = (n) => [[-18.55, POOL_SOUTH], [18.55, POOL_SOUTH], [15, -18], ...whole(INNER, n).reverse(), [-15, -18]];
const SKIRT = [[-23.75, -21.9], [-24.3, -17.8], [-32.2, 48.3], [0, 50.1], [32.2, 48.3], [24.3, -17.8], [23.75, -21.9]],
  FORECOURT = [...SKIRT, [14.95, -21.9], [15, -18], [18.55, POOL_SOUTH], [-18.55, POOL_SOUTH], [-15, -18], [-14.95, -21.9]];
const TERRACE = [[-15.05, 21.6], [15.05, 21.6], [12.55, -17.5], [-12.55, -17.5]];

/** The stretch of the line through p along v inside a convex ring. */
function clip(p, v, ring) {
  let [a, b] = [-1e3, 1e3];
  const mid = ring.reduce((s, q) => add(s, q, 1 / ring.length), [0, 0]);
  ring.forEach((q, i) => {
    const r = ring[(i + 1) % ring.length];
    let n = [r[1] - q[1], q[0] - r[0]];
    if (n[0] * (mid[0] - q[0]) + n[1] * (mid[1] - q[1]) < 0) n = [-n[0], -n[1]];
    const h = n[0] * (p[0] - q[0]) + n[1] * (p[1] - q[1]),
      k = n[0] * v[0] + n[1] * v[1];
    if (Math.abs(k) < 1e-9) {
      if (h < 0) b = -1e3;
    } else if (k > 0) a = Math.max(a, -h / k);
    else b = Math.min(b, -h / k);
  });
  return b - a > 0.3 ? [add(p, v, a), add(p, v, b)] : null;
}
/** A flat stripe on the ground. */
function stripe(out, slot, line, w, y, color) {
  if (!line) return;
  const [a, b] = line,
    [x, z] = unit([b[0] - a[0], b[1] - a[1]]),
    n = [(-z * w) / 2, (x * w) / 2];
  face(out, slot, [add(a, n), add(b, n), add(b, n, -1), add(a, n, -1)].map(([p, q]) => [p, y, q]), UP, color);
}

function ground(out, d) {
  const n = pick(d, 3, 6, 12, 24),
    ring = basin(n);
  lid(out, 'water', offset(ring, 0.7), POOL, WATER);
  lid(out, 'paving', FORECOURT, PAVE, PAVING);
  mould(out, 'paving', SKIRT, [[0, -1.2], [0, PAVE]], PAVING, { closed: false });
  // The white kerb and the wall down to the water, on the three open sides.
  const kerb = [[-14.95, -21.9], [-15, -18], [-18.55, POOL_SOUTH], [18.55, POOL_SOUTH], [15, -18], [14.95, -21.9]];
  for (const i of range(5)) {
    const [a, b] = [kerb[i], kerb[i + 1]],
      [x, z] = unit([b[0] - a[0], b[1] - a[1]]),
      into = [z, -x];
    face(out, 'white', [[a[0], -1, a[1]], [b[0], -1, b[1]], [b[0], PAVE + 0.02, b[1]], [a[0], PAVE + 0.02, a[1]]], [into[0], 0, into[1]], EDGE);
    if (d > 0) face(out, 'white', [a, b, add(b, into, -0.45), add(a, into, -0.45)].map(([p, q]) => [p, PAVE + 0.02, q]), UP, WHITE);
  }
  // The terrace, floating on a dark recess.
  mould(out, 'white', TERRACE, [[-0.3, -1, SHADE], [-0.3, POOL + 0.1, SHADE], [0, POOL + 0.1, SHADE], [0, TOP, EDGE]], EDGE, { top: true, topColor: WHITE });
  if (d === 0) return;
  for (const x of [1.85, 5.55, 9.25, 12.95]) for (const s of SIDES) stripe(out, 'paving', clip([x * s, 0], [0, 1], TERRACE), 0.3, TOP + 0.012, LINE);
  for (const i of range(10)) stripe(out, 'paving', clip([0, -14.8 + i * 3.7], [1, 0], TERRACE), 0.3, TOP + 0.01, LINE);
  const fields = [...SIDES.map((s) => [[15.45 * s, -17.8], [24.2 * s, -17.8], [30.65 * s, POOL_SOUTH], [19 * s, POOL_SOUTH]]), [[-30.7, 36], [30.7, 36], [32.1, 48.3], [0, 50], [-32.1, 48.3]]];
  for (const f of fields)
    for (const s of SIDES)
      for (const i of range(27)) stripe(out, 'white', clip([0, -52 + i * 6], [Math.SQRT1_2, Math.SQRT1_2 * s], f), 0.26, PAVE + (s > 0 ? 0.012 : 0.01), WHITE);
  // Stepping slabs over the side channels.
  for (const s of SIDES)
    for (const i of range(6)) {
      const x = s * (14.92 + i * 0.44);
      block(out, 'paving', x - 0.18, 14.4, x + 0.18, 16.3, d > 1 ? -0.2 : -0.1, i ? -0.05 : 0.12, rgb('7d7a70'), { bottom: d > 1 });
    }
  fountain(out, d);
}

/** The mosaic bowl behind the monument and the ring of metal water lilies round it. */
function fountain(out, d) {
  const c = [0, -35.2],
    n = pick(d, 6, 10, 20, 40);
  turn(out, 'paving', c, [[-1, 1.55], [-0.3, 1.6], [0.02, 1.95]], n, SHADE, { capTop: false });
  turn(out, 'white', c, d > 1 ? [[0.02, 1.95], [0.06, 2.3], [0.18, 2.47], [0.32, 2.5], [0.43, 2.42], [0.47, 2.28], [0.42, 2.12], [0.3, 2.04]] : [[0.02, 1.95], [0.32, 2.5], [0.45, 2.3], [0.3, 2.04]], n, BOWL, { capTop: false });
  lid(out, 'water', ngon(c, 2.1, n), 0.34, GREEN);
  if (d < 2) return;
  for (const i of range(16)) {
    const a = ((i + 0.5) / 16) * TAU,
      [x, z] = [5.1 * Math.cos(a), c[1] + 5.1 * Math.sin(a)];
    for (const k of range(3)) {
      const t = a + 0.5 + (k / 3) * TAU,
        tip = [x + 0.62 * Math.cos(t), POOL + 0.08, z + 0.62 * Math.sin(t)],
        [u, v] = [-0.19 * Math.sin(t), 0.19 * Math.cos(t)];
      const m = [x + 0.38 * Math.cos(t), POOL + 0.1, z + 0.38 * Math.sin(t)],
        leaf = [[x, POOL + 0.03, z], [m[0] + u, m[1], m[2] + v], tip, [m[0] - u, m[1], m[2] - v]];
      face(out, 'plain', leaf, UP, rgb('8f8d82'));
    }
    const petals = d === 3 ? 10 : 5;
    for (const r of d === 3 ? [0.26, 0.15] : [0.24])
      for (const k of range(petals)) {
        const t = (k / petals) * TAU + r * 3,
          p = (e, h, w) => [x + e * Math.cos(t) - w * Math.sin(t), POOL + h, z + e * Math.sin(t) + w * Math.cos(t)];
        face(out, 'plain', [p(0.04, 0.05, 0), p(r * 0.6, 0.16, -0.06), p(r, 0.2 + (0.26 - r) * 0.9, 0), p(r * 0.6, 0.16, 0.06)], UP, LILY);
      }
  }
}

// ---------------------------------------------------------------- pavilion
function pavilion(out, d) {
  const n = pick(d, 5, 8, 16, 30),
    a = whole(INNER, n),
    b = whole(OUTER, n),
    last = a.length - 1;
  const inset = range(a.length).map((i) => between(a[i], b[i], 0.9 / Math.hypot(b[i][0] - a[i][0], b[i][1] - a[i][1])));
  const at = ([x, z], y) => [x, y, z];
  /** One upright strip along a run of points, facing away from (or toward) the other edge. */
  const band = (slot, run, other, y, Y, color, way = 1) => {
    for (const i of range(run.length - 1)) {
      const m = between(run[i], run[i + 1], 0.5),
        o = between(other[i], other[i + 1], 0.5);
      face(out, slot, [at(run[i], y), at(run[i + 1], y), at(run[i + 1], Y), at(run[i], Y)], [(m[0] - o[0]) * way, 0, (m[1] - o[1]) * way], color);
    }
  };
  const deck = (slot, p, q, y, dir, color) => {
    for (const i of range(p.length - 1)) face(out, slot, [p[i], p[i + 1], q[i + 1], q[i]].map((v) => at(v, y)), dir, color);
  };
  deck('white', a, b, FLOOR, UP, WHITE);
  if (d > 0) deck('white', a, inset, FLOOR - 0.62, DOWN, SHADE);
  deck('white', a, b, SOFFIT, DOWN, WHITE);
  deck('gold', a, b, ROOF - 0.04, UP, ROOFING);
  band('white', a, b, d > 0 ? FLOOR - 0.62 : -1, FLOOR, EDGE);
  if (d > 0) band('paving', inset, b, -1, FLOOR - 0.62, SHADE);
  band('white', b, a, -1.4, FLOOR, EDGE);
  const lip = d > 0 ? ROOF - 0.14 : ROOF - 0.04;
  band('white', a, b, SOFFIT, lip, WHITE);
  band('white', b, a, SOFFIT, lip, WHITE);
  // The dark upstand of the roofing over the white fascia.
  if (d > 0) for (const [p, q] of [[a, b], [b, a]]) band('gold', p, q, lip, ROOF - 0.04, ROOFING);
  for (const i of [0, last]) {
    const [p, q] = [a[i], b[i]],
      put = (slot, y, Y, color, r = p) => face(out, slot, [at(r, y), at(q, y), at(q, Y), at(r, Y)], [0, 0, 1], color);
    put('white', FLOOR - 0.62, FLOOR, EDGE);
    put('white', -1.4, FLOOR - 0.62, EDGE, d > 0 ? inset[i] : p);
    put('white', SOFFIT, lip, WHITE);
    if (d > 0) put('gold', lip, ROOF - 0.04, ROOFING);
  }
  columns(out, d);
  dome(out, [-17.8, -25.5], 2.4, ROOF - 0.05, 9.6, 16, d);
  dome(out, [17.8, -25.5], 2.4, ROOF - 0.05, 9.6, 16, d);
  dome(out, [0, -53.7], 4.25, ROOF + 0.5, 12.5, 24, d, true);
  // Floating steps from the floor's ends to the forecourt.
  for (const s of SIDES)
    for (const i of range(d === 0 ? 0 : 5)) {
      const [x0, x1] = [16.6 * s, 20.8 * s].sort((p, q) => p - q),
        Y = FLOOR - (i + 1) * 0.157,
        z = -22.2 + i * 0.36;
      block(out, 'white', x0, z, x1, z + 0.5, Y - 0.09, Y, WHITE, { bottom: d > 1 });
    }
  // Steps up to the open middle from the garden side.
  const [m, w] = [n, pick(d, 1, 2, 4, 7)],
    run = b.slice(m - w, m + w + 1),
    push = (p, i, e) => add(p, unit(add(p, a[m - w + i], -1)), e);
  for (const k of range(d === 0 ? 0 : 6)) {
    const Y = FLOOR - (k * FLOOR) / 6,
      ring = (e) => run.map((p, i) => push(p, i, e));
    const [p, q] = [ring(k * 0.36), ring((k + 1) * 0.36)];
    if (k) deck('white', p, q, Y, UP, WHITE);
    if (k) band('white', q, p, Y - FLOOR / 6 - (k === 5 ? 0.6 : 0), Y, EDGE);
    if (k) for (const [i, s] of [[0, -1], [run.length - 1, 1]]) face(out, 'white', [at(p[i], -0.6), at(q[i], -0.6), at(q[i], Y), at(p[i], Y)], [s, 0, 0.2], EDGE);
  }
}

/** Pairs of dark posts edged in gold along both sides, pierced screens between the outer ones. */
function columns(out, d) {
  const inner = pick(d, 0, 11, 22, 22),
    outer = pick(d, 9, 15, 30, 30),
    row = (k, n, e) => range(n).map((i) => along(k, (i + 0.22) / (n - 0.56), e));
  const posts = [...row(0, inner, 0.9), ...(d ? row(1, outer, 1.7) : [])],
    turnOf = [...range(inner).map((i) => [0, i, inner]), ...range(d ? outer : 0).map((i) => [1, i, outer])];
  posts.forEach((p, j) => {
    const [k, i, n] = turnOf[j],
      list = k ? posts.slice(inner) : posts,
      v = unit(add(list[Math.min(n - 1, i + 1)], list[Math.max(0, i - 1)], -1)),
      F = facade(p, v);
    if (d === 1) return post(out, F, 0, 0.42, d);
    for (const s of SIDES) post(out, F, s * 0.3, 0.17, d);
  });
  // Screens stand between the outer posts, but not in the two bays at each end nor in the open middle.
  const line = row(1, outer, 1.7),
    skip = pick(d, 0, 1, 2, 2);
  for (const i of range(outer - 1)) {
    const [p, q] = [line[i], line[i + 1]],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (i < skip || i > outer - 2 - skip || Math.abs(p[0] + q[0]) / 2 < 8.6) continue;
    const F = facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]),
      gap = d > 1 ? 0.5 : 0;
    stud2(out, 'plain', F, gap, l - gap, FLOOR, SOFFIT, 0.16, d > 1 ? SCREEN : rgb('8f8877'));
    if (d < 2) continue;
    const cell = d === 3 ? 0.41 : 0.82,
      cols = Math.max(1, Math.round((l - 2 * gap) / cell)),
      w = (l - 2 * gap) / cols,
      rows = Math.round((SOFFIT - FLOOR) / cell),
      h = (SOFFIT - FLOOR) / rows;
    for (const c of range(cols))
      for (const r of range(rows)) {
        const [u, y] = [gap + (c + 0.5) * w, FLOOR + (r + 0.5) * h],
          cut = [[u, y - h * 0.42], [u + w * 0.42, y], [u, y + h * 0.42], [u - w * 0.42, y]];
        for (const s of SIDES) face(out, 'plain', cut.map(([e, t]) => F.P(e, t, 0.088 * s)), [F.normal[0] * s, 0, F.normal[1] * s], HOLE);
      }
  }
  if (d < 2) return;
  // A dark metal lattice across the middle, between the inner posts.
  const mid = row(0, inner, 0.9).filter(([x]) => Math.abs(x) < 6.4);
  for (const i of range(mid.length - 1)) {
    const [p, q] = [mid[i], mid[i + 1]],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      F = facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]),
      k = d === 3 ? 6 : 3,
      w = (l - 1) / k;
    for (const y of [FLOOR + 0.1, 3.9]) stud2(out, 'plain', F, 0.5, l - 0.5, y, y + 0.08, 0.06, POST, true);
    for (const c of range(k))
      for (const r of range(k))
        for (const s of SIDES) {
          const [u, y, h] = [0.5 + (c + 0.5) * w, FLOOR + 0.18 + ((r + 0.5) * 2.62) / k, 1.31 / k];
          rod(out, 'plain', F.P(u - w / 2, y - h * s, 0), F.P(u + w / 2, y + h * s, 0), 0.03, 0.03, POST);
        }
  }
}
function post(out, F, u, r, d) {
  stud2(out, 'plain', F, u - r, u + r, FLOOR, SOFFIT, 2 * r, POST);
  if (d < 2) return;
  const e = r + 0.02,
    ring = [F.P(u - e, 0, e), F.P(u + e, 0, e), F.P(u + e, 0, -e), F.P(u - e, 0, -e)].map(([x, , z]) => [x, z]);
  for (const [y, Y] of [[FLOOR, FLOOR + 0.16], [SOFFIT - 0.12, SOFFIT]].slice(0, d - 1)) mould(out, 'gold', ring, [[0, y], [0, Y]], GOLD);
  if (d < 3) return;
  for (const s of SIDES) {
    face(out, 'gold', [[-0.025, FLOOR], [0.025, FLOOR], [0.025, SOFFIT], [-0.025, SOFFIT]].map(([e, y]) => F.P(u + e, y, s * (r + 0.006))), [F.normal[0] * s, 0, F.normal[1] * s], GOLD);
    face(out, 'gold', [[-0.025, FLOOR], [0.025, FLOOR], [0.025, SOFFIT], [-0.025, SOFFIT]].map(([e, y]) => F.P(u + s * (r + 0.006), y, e)), [F.along[0] * s, 0, F.along[1] * s], GOLD);
  }
}
/** A ribbed onion dome: [height, radius] as shares of its own. */
const ONION = [[0, 0.93], [0.06, 0.95], [0.18, 0.995], [0.31, 1], [0.44, 0.94], [0.56, 0.8], [0.67, 0.59], [0.76, 0.38], [0.85, 0.21], [0.93, 0.1], [1, 0.02]];
function dome(out, c, r, y, Y, ribs, d, drum = false) {
  const rows = ONION.filter((_, i) => d > 2 || (d === 2 ? [0, 3, 5, 6, 8, 10] : [0, 3, 5, 7, 10]).includes(i)).map(([h, w]) => [y + h * (Y - y), r * w]),
    n = pick(d, 6, 10, ribs, ribs);
  turn(out, 'gold', c, rows, n, DOME, { capTop: false });
  if (drum) {
    turn(out, 'plain', c, [[ROOF - 0.1, r * 0.92], [y + 0.02, r * 0.92]], n, rgb('8b8c89'), { capTop: false });
    if (d > 1) for (const i of range(ribs * 2)) {
      const t = ((i + 0.5) / (ribs * 2)) * TAU,
        F = facade([c[0] + r * 0.925 * Math.cos(t), c[1] + r * 0.925 * Math.sin(t)], [-Math.sin(t), Math.cos(t)]),
        s = F.normal[0] * Math.cos(t) + F.normal[1] * Math.sin(t) > 0 ? 1 : -1;
      face(out, 'plain', [[0, ROOF + 0.05], [0.16, ROOF + 0.22], [0, ROOF + 0.4], [-0.16, ROOF + 0.22]].map(([u, h]) => F.P(u, h, 0.02 * s)), [Math.cos(t), 0, Math.sin(t)], SHADE);
    }
  }
  if (d < 2) return;
  turn(out, 'gold', c, [[y - 0.02, r * 0.97], [y + 0.12, r * 0.97], [y + 0.12, r * 0.9]], n, rgb('a5854f'), { capTop: false });
  const w = d === 3 ? 0.028 : 0.04;
  for (const i of range(ribs)) {
    const t = (i / ribs) * TAU,
      p = ([h, e], k, o) => [c[0] + (e + o) * Math.cos(t) - k * w * Math.sin(t), h, c[1] + (e + o) * Math.sin(t) + k * w * Math.cos(t)];
    for (const j of range(rows.length - 1)) {
      const out3 = [Math.cos(t), 0.3, Math.sin(t)];
      face(out, 'gold', [p(rows[j], -1, 0.03), p(rows[j], 1, 0.03), p(rows[j + 1], 1, 0.03), p(rows[j + 1], -1, 0.03)], out3, RIB);
      if (d === 3) for (const s of SIDES) face(out, 'gold', [p(rows[j], s, -0.03), p(rows[j], s, 0.03), p(rows[j + 1], s, 0.03), p(rows[j + 1], s, -0.03)], [-s * Math.sin(t), 0, s * Math.cos(t)], RIB);
    }
  }
  if (!drum) return;
  // The crescent on the middle dome, open to the top.
  rod(out, 'gold', [c[0], Y - 0.1, c[1]], [c[0], Y + 0.27, c[1]], 0.05, 0.035, GOLD);
  const n2 = d === 3 ? 14 : 8,
    arc = (r, h, i, s) => {
      const e = Math.asin(0.2 / r),
        a = e + ((TAU - 2 * e) * i) / n2;
      return [c[0] + r * Math.sin(a), Y + h + r * Math.cos(a), c[1] + s * 0.035];
    },
    big = (i, s) => arc(0.3, 0.54, i, s),
    small = (i, s) => arc(0.235, 0.64, i, s);
  for (const i of range(n2)) {
    for (const s of SIDES) face(out, 'gold', [big(i, s), big(i + 1, s), ...(i < n2 - 1 ? [small(i + 1, s)] : []), ...(i ? [small(i, s)] : [])], [0, 0, s], GOLD);
    const m = big(i + 0.5, 0);
    face(out, 'gold', [big(i, -1), big(i + 1, -1), big(i + 1, 1), big(i, 1)], [m[0] - c[0], m[1] - Y - 0.54, 0], GOLD);
    face(out, 'gold', [small(i, -1), small(i + 1, -1), small(i + 1, 1), small(i, 1)], [c[0] - m[0], Y + 0.54 - m[1], 0], GOLD);
  }
}

// ---------------------------------------------------------------- plinth
const CAP = TOP + 3.51;
function plinth(out, d) {
  const steps = [[4.72, 2.41, CAP - 0.14], [4.45, 2.53, CAP - 0.07], [3.06, 2.65, CAP]];
  mould(out, 'plinth', rect(-6.83, -4.78, 6.83, 4.78), [[0, TOP - 0.1], [0, TOP + 0.2]], STEP, { top: true });
  const rows = d < 2 ? steps.slice(0, 1).map(([x, z]) => [x, z + 0.24, CAP]) : steps;
  for (const [x, z, Y] of rows) {
    mould(out, 'plinth', rect(-x, -z, x, z), [[0, TOP + 0.18], [0, Y]], BLACK, { top: true });
    if (d > 1) mould(out, 'plinth', rect(-x, -z, x, z), [[0.06, TOP + 0.18], [0.06, TOP + 0.52], [0, TOP + 0.52]], BLACK);
  }
  if (d === 0) return;
  const F = looking.front(2.65),
    slot = 'plain';
  if (d === 3) for (const s of SIDES) {
    const G = s > 0 ? F : looking.back(-2.65);
    for (const u of [-2.4, -1.05, 0.35, 1.7]) flat(out, 'plinth', G, u - 0.008, u + 0.008, TOP + 0.54, CAP - 0.02, 0.004, JOINT);
  }
  inscription(out, slot, F, d);
}

/** Pixels of the full-size front photograph to the front face: u along it, y up. */
const onFace = ([x, y]) => [(x / 2.4 - 797.5) * 0.01482, CAP - (y / 2.4 - 926) * 0.01489];
const GLYPHS = {
  A: [[0, 0, 2, 6, 4, 0], [0.8, 2, 3.2, 2]],
  B: [[0, 0, 0, 6, 3, 6, 3.6, 4.6, 3, 3.2, 4, 1.6, 3, 0, 0, 0], [0, 3.2, 3, 3.2]],
  C: [[4, 5, 2.7, 6, 1.3, 6, 0, 4.2, 0, 1.8, 1.3, 0, 2.7, 0, 4, 1]],
  D: [[0, 0, 0, 6, 2.4, 6, 4, 4, 4, 2, 2.4, 0, 0, 0]],
  E: [[3.4, 6, 0, 6, 0, 0, 3.4, 0], [0, 3, 3, 3]],
  F: [[3.4, 6, 0, 6, 0, 0], [0, 3, 3, 3]],
  G: [[4, 5, 2.7, 6, 1.3, 6, 0, 4.2, 0, 1.8, 1.3, 0, 2.7, 0, 4, 1, 4, 2.8, 2.6, 2.8]],
  H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]],
  I: [[0.6, 0, 0.6, 6]],
  L: [[0, 6, 0, 0, 3.4, 0]],
  M: [[0, 0, 0.5, 6, 2.2, 1.6, 3.9, 6, 4.4, 0]],
  N: [[0, 0, 0, 6, 4, 0, 4, 6]],
  O: [[1.3, 0, 0, 1.8, 0, 4.2, 1.3, 6, 2.7, 6, 4, 4.2, 4, 1.8, 2.7, 0, 1.3, 0]],
  P: [[0, 0, 0, 6, 3, 6, 4, 4.5, 3, 2.8, 0, 2.8]],
  R: [[0, 0, 0, 6, 3, 6, 4, 4.5, 3, 2.8, 0, 2.8], [2, 2.8, 4, 0]],
  S: [[3.8, 5.2, 2.8, 6, 1, 6, 0.1, 4.6, 3.8, 1.6, 2.9, 0, 1, 0, 0, 0.9]],
  T: [[0, 6, 4, 6], [2, 6, 2, 0]],
  U: [[0, 6, 0, 1.6, 1.2, 0, 2.8, 0, 4, 1.6, 4, 6]],
  Y: [[0, 6, 2, 3, 4, 6], [2, 3, 2, 0]],
};
const pairs = (list) => range(list.length / 2).map((i) => [list[2 * i], list[2 * i + 1]]);
/** A drawn line on the face, `w` half as wide as the stroke. */
const pen = (out, slot, F, points, w, dep, color) => points.slice(1).forEach((q, i) => dash(out, slot, F, points[i], q, w, dep, color));
function letters(out, slot, F, text, [x0, y0, x1, y1], w, dep, color) {
  const wide = (c) => (c === ' ' ? 3 : c === 'I' ? 2.6 : c === 'M' ? 5.9 : 5.4),
    k = (x1 - x0) / ([...text].reduce((s, c) => s + wide(c), 0) - 1.4),
    h = (y1 - y0) / 6;
  let x = x0;
  for (const c of text) {
    for (const line of GLYPHS[c] ?? []) pen(out, slot, F, pairs(line).map(([a, b]) => onFace([x + a * k, y1 - b * h])), w, dep, color);
    x += wide(c) * k;
  }
}
const ENGLISH = [['DEDICATED TO', 402, 205, 643, 228], ['THE HEROIC FIGHTERS', 339, 243, 704, 267], ['IN THE CAUSE OF', 378, 283, 664, 306], ['PEACE AND FREEDOM', 339, 323, 706, 346], ['MAY THE BLESSING OF', 340, 401, 704, 425], ['ALLAH BE UPON THEM', 339, 442, 704, 466]];
/** The Malay text in Jawi script, its pen strokes followed on the photograph (4.6 to a pixel). */
const JAWI = [
  [1135, 108, 1118, 98, 1102, 112, 1118, 130, 1135, 108], [1118, 130, 1095, 150, 1110, 178, 1085, 172, 1060, 160, 1035, 158, 1025, 125, 1008, 112, 995, 135, 1005, 158, 960, 170, 930, 185, 905, 215, 880, 222, 845, 192], [878, 68, 880, 185],
  [830, 95, 828, 150, 815, 180, 790, 165, 770, 135, 745, 118, 735, 140, 770, 150, 800, 122], [790, 165, 740, 190, 680, 205, 610, 212, 540, 212, 480, 200, 450, 175, 435, 130, 427, 68], [700, 135, 640, 150, 560, 152, 490, 145, 480, 125, 510, 105, 570, 95, 600, 90, 605, 68],
  [1495, 285, 1470, 275, 1445, 300, 1455, 325, 1490, 325, 1495, 285], [1490, 325, 1440, 350, 1390, 360, 1350, 385, 1310, 405, 1275, 385], [1355, 285, 1325, 255, 1312, 285, 1335, 305, 1355, 285, 1340, 330, 1300, 375, 1265, 395], [1270, 262, 1275, 310, 1250, 325, 1215, 330, 1190, 360, 1165, 395, 1145, 405, 1115, 365], [1145, 245, 1150, 365], [1055, 245, 1085, 243, 1105, 235], [1080, 243, 1092, 300],
  [1075, 285, 1075, 350, 1050, 380, 1015, 378, 985, 355, 945, 335, 920, 340, 905, 305, 890, 335, 860, 320, 820, 365, 780, 395, 735, 350], [985, 355, 990, 300, 960, 270, 940, 290, 965, 320, 990, 300], [865, 310, 800, 290, 740, 268, 690, 265, 680, 285], [800, 290, 745, 310, 715, 325, 680, 335, 650, 345, 632, 325, 655, 305, 680, 335, 665, 365, 620, 390, 575, 402, 540, 375, 535, 310], [582, 240, 585, 355],
  [510, 290, 490, 270, 470, 295, 490, 325, 530, 315, 490, 335, 465, 370, 480, 400, 530, 415, 590, 405], [435, 240, 440, 365], [405, 285, 408, 335, 345, 335, 335, 300], [345, 335, 275, 345, 262, 320, 290, 305, 305, 335, 290, 370, 240, 400, 205, 412, 180, 385, 178, 350], [212, 325, 180, 325, 165, 300, 190, 280, 215, 300, 205, 365, 160, 390, 110, 395, 70, 375, 60, 335, 70, 300],
  [1500, 508, 1480, 485, 1455, 505, 1470, 525, 1500, 508], [1470, 525, 1425, 520, 1420, 490], [1420, 520, 1365, 520, 1335, 480, 1310, 430, 1430, 380], [1310, 430, 1340, 530, 1280, 535, 1265, 500, 1290, 480, 1300, 515], [1280, 535, 1200, 535, 1185, 480, 1150, 440, 1275, 400], [1150, 440, 1165, 490, 1150, 530, 1090, 565, 1000, 580, 900, 570, 810, 540],
  [1115, 410, 1050, 440, 985, 470, 1040, 520, 1040, 550, 990, 558, 970, 510, 965, 400], [945, 388, 925, 398, 942, 407, 920, 415], [960, 525, 930, 505, 915, 530, 940, 545, 895, 555, 875, 510, 865, 395], [850, 485, 840, 505, 800, 480, 790, 520, 760, 565, 720, 575, 690, 545], [630, 455, 685, 505, 680, 550, 630, 565], [615, 420, 620, 540], [575, 480, 580, 530, 550, 560, 480, 575, 400, 575, 300, 560],
  [465, 430, 420, 450, 365, 480, 400, 500, 530, 505, 550, 530, 500, 550, 400, 550, 250, 545, 100, 555, 70, 530, 62, 430], [285, 500, 290, 540], [220, 500, 235, 540], [335, 425, 330, 465, 305, 470, 300, 435], [305, 470, 275, 470, 270, 440], [275, 470, 215, 475, 180, 455, 185, 500, 150, 525, 110, 520, 85, 470],
  [1320, 882, 1300, 860, 1275, 880, 1295, 900, 1320, 882], [1295, 900, 1225, 895, 1205, 870, 1190, 890, 1225, 895, 1205, 935, 1165, 960, 1115, 965], [1145, 800, 1165, 920, 1120, 930, 1050, 925, 1015, 910], [1120, 850, 1095, 858, 1115, 870, 1080, 885], [1020, 805, 1045, 812, 1060, 800], [1045, 812, 1048, 870], [985, 810, 995, 920], [945, 805, 965, 900, 940, 940, 925, 900, 915, 840], [930, 930, 890, 945, 870, 900, 865, 850], [885, 940, 845, 935, 835, 880, 805, 905, 830, 930],
  [835, 870, 790, 850, 730, 845, 700, 850], [790, 865, 740, 885, 680, 905, 660, 890, 680, 870, 700, 895, 680, 925, 630, 950, 590, 955], [640, 865, 590, 845, 545, 840], [610, 865, 530, 900, 505, 890, 520, 870, 540, 890, 520, 925, 480, 945, 440, 955], [500, 830, 480, 850, 440, 890, 410, 945, 370, 920, 350, 870, 345, 920, 310, 950, 275, 935, 270, 880], [490, 800, 420, 820, 365, 850, 400, 890, 412, 920],
  [1500, 1000, 1460, 1000, 1430, 1040, 1390, 1080, 1355, 1060], [1400, 1020, 1340, 1005, 1280, 990, 1270, 1005], [1350, 1015, 1290, 1030, 1250, 1050, 1270, 1080, 1220, 1065, 1080, 1065, 1010, 1035, 985, 1055, 950, 1085, 930, 1050], [780, 960, 720, 985, 690, 1010, 740, 1025, 890, 1030, 915, 1055, 870, 1070, 760, 1080, 680, 1070, 655, 1020, 645, 960], [640, 1010, 620, 1035, 580, 1030, 570, 1005], [580, 1030, 530, 1035, 520, 1010], [530, 1035, 500, 1055, 440, 1075, 360, 1078, 280, 1065],
  [450, 1018, 460, 1000, 435, 990, 420, 1010, 450, 1020, 380, 1025, 300, 1020, 265, 1045, 215, 1088, 180, 1070], [240, 925, 170, 945, 125, 965, 165, 995, 195, 1050, 235, 1050, 230, 1010], [195, 1050, 160, 1078, 110, 1085, 70, 1065, 65, 1020], [125, 1000, 110, 1010, 128, 1020, 115, 1032],
];
const DOTS = [1000, 92, 1018, 75, 1034, 92, 752, 98, 768, 82, 784, 98, 790, 205, 808, 205, 545, 75, 565, 75, 580, 180, 605, 180, 1445, 258, 1460, 238, 1476, 258, 1228, 350, 1250, 350, 960, 250, 976, 232, 992, 250, 1025, 400, 1048, 400, 868, 355, 712, 360, 480, 235, 495, 215, 510, 235, 370, 262, 295, 258, 318, 258, 175, 250, 198, 250, 1380, 445, 1240, 455, 1265, 455, 1085, 500, 818, 430, 740, 490, 560, 465, 152, 575, 225, 572, 245, 572, 285, 572, 130, 455, 890, 820, 910, 820, 730, 915, 745, 930, 755, 912, 575, 905, 590, 920, 600, 905, 312, 880, 955, 990, 975, 990, 590, 990, 612, 990, 195, 1082, 215, 1100];
/** The left tiger of the arms and the left ribbon (5 to a pixel); the right ones mirror them. */
const TIGER = [250, 250, 280, 245, 320, 210, 355, 220, 395, 215, 430, 250, 432, 290, 470, 330, 455, 345, 420, 335, 425, 365, 390, 375, 440, 415, 465, 460, 600, 465, 670, 460, 680, 490, 650, 500, 560, 490, 465, 490, 440, 530, 490, 640, 545, 690, 520, 720, 470, 690, 400, 620, 385, 690, 330, 760, 378, 780, 385, 900, 390, 980, 470, 1030, 440, 1050, 390, 1045, 320, 970, 330, 900, 270, 870, 200, 960, 170, 1020, 230, 1080, 180, 1100, 130, 1080, 100, 990, 150, 930, 165, 830, 200, 720, 250, 600, 275, 500, 245, 380, 245, 320, 275, 290, 250, 250],
  MARKS = [[260, 350, 300, 365, 340, 350], [265, 390, 310, 405, 350, 390], [285, 430, 330, 445, 375, 430], [285, 480, 330, 495, 390, 480], [280, 540, 320, 550, 360, 535], [255, 600, 300, 615, 350, 600], [230, 660, 280, 680, 330, 665], [210, 730, 255, 745, 300, 735], [185, 800, 225, 815, 265, 800], [170, 880, 205, 890, 240, 875], [340, 820, 375, 830], [335, 880, 375, 890], [345, 940, 380, 950], [400, 560, 440, 580], [430, 610, 470, 630], [500, 478, 520, 470], [560, 480, 580, 470], [330, 260, 365, 265], [380, 290, 420, 300]],
  TAIL = [[170, 830, 110, 812, 60, 760, 40, 700, 75, 640, 115, 580, 105, 530, 80, 490, 100, 480, 130, 535, 135, 590, 95, 660, 75, 710, 90, 765, 130, 795, 180, 795]],
  RIBBON = [[120, 1115, 300, 1070, 515, 1040, 590, 1135, 450, 1130, 300, 1160, 145, 1200, 40, 1075, 60, 1042, 100, 1055, 110, 1080, 85, 1090, 75, 1070], [590, 1135, 430, 1245], [420, 1140, 250, 1225], [290, 1325, 245, 1230, 400, 1265, 765, 1280], [290, 1325, 520, 1372, 765, 1385]];

function inscription(out, slot, F, d) {
  const arms = ([x, y]) => onFace([1764 + x / 5, 2296 + y / 5]),
    fill = (list, dep, color) => face(out, slot, pairs(list).map((p) => F.P(...arms(p), dep)), [0, 0, 1], color);
  // Shield: a red chief with five daggers over eight quarters.
  fill([487, 492, 1045, 492, 1028, 730, 1005, 930, 960, 1015, 770, 1155, 575, 1015, 530, 930, 505, 730], 0.012, GOLD);
  fill([500, 504, 1032, 504, 1020, 697, 514, 697], 0.016, RED);
  if (d === 1) return;
  for (const [q, color] of [[[516, 712, 655, 712, 655, 900, 530, 900], YELLOW], [[657, 712, 768, 712, 768, 900, 657, 900], PALE], [[770, 712, 875, 712, 875, 900, 770, 900], RED], [[880, 712, 1016, 712, 1002, 900, 880, 900], SKY], [[532, 905, 655, 905, 655, 1062, 585, 1010, 545, 950], PALE], [[659, 905, 765, 905, 765, 1140, 659, 1066], BLACK], [[770, 905, 880, 905, 880, 1062, 770, 1140], YELLOW], [[884, 905, 1000, 905, 955, 1005, 884, 1058], SKY]]) fill(q, 0.016, color);
  for (const x of [565, 660, 762, 855, 955]) {
    fill([x - 11, 570, x + 11, 570, x + 5, 688, x - 5, 688], 0.02, GOLD);
    fill([x - 28, 572, x - 14, 520, x + 6, 540, x + 28, 575], 0.02, GOLD);
  }
  if (d === 3) {
    for (const y of [955, 1003, 1048]) fill([552 + (y - 955) * 0.6, y - 9, 653, y - 9, 653, y + 5, 560 + (y - 955) * 0.6, y + 5], 0.02, SKY);
    for (const q of [[888, 895, 895, 770, 930, 755, 930, 895], [930, 895, 930, 718, 965, 718, 970, 895], [968, 895, 972, 740, 1003, 745, 1000, 895], [560, 860, 535, 750, 560, 740, 582, 850], [572, 860, 565, 735, 605, 735, 598, 860], [590, 855, 615, 740, 640, 755, 605, 860]]) fill(q, 0.02, PALE);
  }
  // Star and crescent.
  const star = range(22).map((i) => [762 + (i % 2 ? 40 : 137) * Math.sin((i / 22) * TAU), 162 + (i % 2 ? 40 : 137) * Math.cos((i / 22) * TAU)]);
  for (const i of range(11)) fill([762, 162, ...star[(i * 2 + 21) % 22], ...star[i * 2], ...star[(i * 2 + 1) % 22]], 0.014, GOLD);
  const n = d === 3 ? 14 : 8,
    moon = (r, y, k) => {
      const e = Math.asin(145 / r);
      const a = e + ((TAU - 2 * e) * k) / n;
      return [762 - r * Math.sin(a), y - r * Math.cos(a)];
    };
  for (const i of range(n)) fill([...moon(171, 254, i), ...moon(171, 254, i + 1), ...(i < n - 1 ? moon(155.1, 218.4, i + 1) : []), ...(i ? moon(155.1, 218.4, i) : [])], 0.013, GOLD);
  const w = d === 3 ? 0.009 : 0.013;
  for (const m of SIDES) {
    const side = (list) => pairs(list).map(([x, y]) => arms([m < 0 ? x : 1530 - x, y]));
    for (const l of [TIGER, ...TAIL, ...RIBBON, ...(d === 3 ? MARKS : [])]) pen(out, slot, F, side(l), w, 0.01, GOLD);
  }
  if (d < 3) {
    // Seen from the street the lines of writing are bands of gold strokes.
    for (const [text, x0, y0, x1, y1] of ENGLISH) letters(out, slot, F, text, [1128 + x0 / 1.1504, 2160 + y0 / 1.1504, 1128 + x1 / 1.1504, 2160 + y1 / 1.1504], 0.011, 0.01, GOLD);
    for (const l of JAWI) pen(out, slot, F, pairs(l).filter((_, i, a) => i % 2 === 0 || i === a.length - 1).map(([x, y]) => onFace([2084 + x / 4.6, 2324 + y / 4.6])), 0.013, 0.01, GOLD);
    return;
  }
  for (const [text, x0, y0, x1, y1] of ENGLISH) letters(out, slot, F, text, [1128 + x0 / 1.1504, 2160 + y0 / 1.1504, 1128 + x1 / 1.1504, 2160 + y1 / 1.1504], 0.009, 0.01, GOLD);
  letters(out, slot, F, 'STRENGTH', [1764 + 345 / 5, 2296 + 1300 / 5, 1764 + 725 / 5, 2296 + 1350 / 5], 0.005, 0.01, GOLD);
  letters(out, slot, F, 'UNITY IS', [1764 + 175 / 5, 2296 + 1080 / 5, 1764 + 485 / 5, 2296 + 1130 / 5], 0.005, 0.01, GOLD);
  for (const l of JAWI) pen(out, slot, F, pairs(l).map(([x, y]) => onFace([2084 + x / 4.6, 2324 + y / 4.6])), 0.012, 0.01, GOLD);
  for (const [x, y] of pairs(DOTS)) {
    const [u, v] = onFace([2084 + x / 4.6, 2324 + y / 4.6]);
    face(out, slot, [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([a, b]) => F.P(u + a * 0.017, v + b * 0.017, 0.012)), [0, 0, 1], GOLD);
  }
}

// ---------------------------------------------------------------- the mound
/** A rough upright stone: `r` half sizes, `k` its own irregularity, `foot` closes it underneath. */
function stone(out, c, r, yaw, k, color, sides = 6, foot = false) {
  const wob = (i) => 0.84 + 0.16 * (((k * 7 + i * 5) % 11) / 5 - 1),
    ring = (y, g, tilt) => range(sides).map((i) => {
      const a = yaw - (i / sides) * TAU,
        [x, z] = [r[0] * g * wob(i) * Math.cos(a) * 1.12, r[2] * g * wob(i + 3) * Math.sin(a) * 1.12];
      return [c[0] + x, c[1] + y + tilt * r[1] * 0.22 * Math.sin(a + k), c[2] + z];
    });
  const shade = (_, n) => color.map((v) => Math.min(1, v * (0.9 + 0.16 * n[1] + 0.05 * (((k * 3) % 5) - 2))));
  skin(out, 'rock', sides > 4 ? [ring(-r[1], 1, 0), ring(r[1] * 0.55, 0.97, 0.6), ring(r[1], 0.72, 1)] : [ring(-r[1], 1, 0), ring(r[1], 0.85, 1)], shade, { start: foot });
}
const ROCK = ['575350', '635e57', '4c4642', '6b6662', '56423b', '767068', '484442', '5e5049'].map((c) => rgb(c));
// [x, foot, z, half width, height, half depth]: the tiers of the mound, front to back.
const LEDGE = CAP - 0.1;
const STONES = [
  // the core
  [0.1, LEDGE, -0.6, 3.35, 2.75, 1.75], [0.5, LEDGE, 1.1, 3, 1.3, 0.85],
  // left flank, seen from the west
  [-3.25, LEDGE, -1.7, 0.62, 3, 0.75], [-3.35, LEDGE, -0.75, 0.6, 2.6, 0.65], [-3.3, LEDGE, 0.4, 0.62, 2.7, 0.62], [-3.05, LEDGE, 1.2, 0.62, 2.55, 0.5], [-2.35, LEDGE + 0.9, 1.05, 0.78, 1.98, 0.55], [-3.1, LEDGE + 1.7, -0.4, 0.55, 1.35, 0.7],
  // right flank
  [3.35, LEDGE, -1.7, 0.6, 1.75, 0.6], [3.55, LEDGE, -0.5, 0.52, 1.35, 0.65], [3.6, LEDGE, 0.75, 0.55, 1.5, 0.6], [2.75, LEDGE + 1.1, 0.2, 0.75, 1.35, 0.6], [2.4, LEDGE + 1, -1.1, 0.8, 1.6, 0.7], [1.65, LEDGE + 1.55, 1, 0.8, 1.15, 0.55], [0.62, LEDGE + 1.6, 1.25, 0.7, 1.24, 0.6],
  // the tall slabs along the back
  [-2.5, LEDGE, -2, 0.62, 2, 0.5], [-1.55, LEDGE, -2.08, 0.55, 2.35, 0.45], [-0.75, LEDGE, -2.02, 0.6, 1.9, 0.5], [0.15, LEDGE, -2.08, 0.52, 2.2, 0.45], [1, LEDGE, -2.02, 0.62, 2.05, 0.5], [1.85, LEDGE, -2.08, 0.55, 2.3, 0.45], [2.6, LEDGE, -1.95, 0.6, 1.9, 0.5],
  [-1.9, LEDGE + 2, -1.75, 0.8, 1.2, 0.55], [-0.5, LEDGE + 1.8, -1.7, 0.85, 1.5, 0.6], [0.75, LEDGE + 2, -1.75, 0.8, 1.35, 0.6], [1.9, LEDGE + 2, -1.6, 0.75, 1, 0.6],
  // the two high pillars under the flag bearer's feet
  [-2.35, LEDGE + 2.6, -0.75, 0.42, 3.3, 0.5], [-1.85, LEDGE + 2.6, -0.65, 0.36, 3.45, 0.46], [0.42, LEDGE + 2.5, -1.05, 0.62, 2.45, 0.55], [0.35, LEDGE + 4.3, -0.95, 0.42, 1.36, 0.5], [1.05, LEDGE + 2.4, -0.95, 0.5, 1.5, 0.5], [-0.35, LEDGE + 2.6, -1.25, 0.45, 1.75, 0.4],
  // small stones along the front edge, under the fallen men
  [-3.35, LEDGE, 2.1, 0.6, 0.5, 0.42], [-1.35, LEDGE, 2.2, 0.95, 0.55, 0.42], [0.25, LEDGE, 2.2, 0.62, 0.42, 0.4], [1.75, LEDGE, 2.2, 1, 0.58, 0.42], [3.35, LEDGE, 2.1, 0.68, 0.62, 0.45], [3.35, LEDGE + 0.4, 1.55, 0.55, 1.15, 0.45],
  // rubble packed between them
  [-0.2, LEDGE + 2.35, -0.1, 0.7, 0.5, 0.6], [0.65, LEDGE + 2.35, 0.1, 0.55, 0.75, 0.5], [-2.9, LEDGE + 2.4, 0.6, 0.6, 0.55, 0.6], [-1.45, LEDGE + 2.2, 0.85, 0.75, 0.62, 0.6], [2.4, LEDGE + 2.2, 0.75, 0.7, 0.42, 0.5], [1.95, LEDGE + 2.2, 0.05, 0.46, 1.62, 0.5],
];
const BIG = [0, 1, 2, 4, 10, 15, 17, 26, 28];
function mound(out, d) {
  STONES.forEach(([x, y, z, a, h, b], i) => {
    if (d === 0 && !BIG.includes(i)) return;
    const sides = pick(d, 4, 4, 5, i < 2 ? 9 : 7),
      yaw = 0.3 + i * 0.7;
    if (d < 2 || i < 2 || h < 1.7) return stone(out, [x, y + h / 2 - 0.05, z], [a, h / 2 + 0.05, b], yaw, i + 2, i < 2 ? ROCK[6] : ROCK[(i * 3) % 8], sides);
    // A tall one is two boulders, the upper turned and set a little aside.
    const cut = h * (0.44 + 0.05 * (i % 4)),
      aside = 0.08 * ((i % 3) - 1),
      n = d === 3 ? sides : 4;
    stone(out, [x, y + cut / 2, z], [a * 1.06, cut / 2 + 0.08, b * 1.06], yaw, i + 2, ROCK[(i * 3) % 8], n);
    stone(out, [x + aside, y + (cut + h) / 2 - 0.05, z], [a * 0.98, (h - cut) / 2 + 0.05, b], yaw + 1.1, i + 7, ROCK[(i * 5 + 3) % 8], n, d === 3);
  });
}

// ---------------------------------------------------------------- figures
const METAL = rgb('665b4e'),
  metal = (_, n) => METAL.map((v) => Math.min(1, v * (0.88 + 0.26 * n[1])));
/** A limb in creased cloth. */
function cloth(out, path, d, { sides = pick(d, 3, 4, 5, 12), steps = pick(d, 1, 1, 1, 3), amp = 0.06, front = [0, 0, 1] } = {}) {
  limb(out, 'bronze', path, metal, { sides, steps, flat: front, ripple: d === 3 ? amp : 0, start: d > 2, end: d > 1 });
}
/** The slouch hat: a curled brim and a soft crown about an axis. */
function hat(out, c, axis, front, d) {
  const up = unit(axis),
    f = unit(add(front, up, -(front[0] * up[0] + front[1] * up[1] + front[2] * up[2]))),
    s = cross(up, f),
    n = pick(d, 4, 6, 8, 16);
  const ring = (r, h, curl) => range(n).map((i) => {
    const a = (i / n) * TAU,
      e = r * (1 + 0.1 * Math.cos(a) * Math.cos(a));
    return add(add(add(c, f, e * Math.cos(a)), s, e * Math.sin(a)), up, h + curl * Math.sin(a) * Math.sin(a) - curl * 0.5 * Math.cos(a));
  });
  const rows = d === 0 ? [[0.5, 0, 0], [0.2, 0.42, 0]] : d === 1 ? [[0.5, 0, 0.1], [0.32, 0.07, 0], [0.26, 0.38, 0]] : [[0.26, -0.04, 0], [0.5, -0.02, 0.1], [0.52, 0.03, 0.1], [0.32, 0.06, 0.02], [0.31, 0.17, 0], [0.27, 0.36, 0], [0.14, 0.4, 0]];
  skin(out, 'bronze', rows.map((r) => ring(...r)), metal, { start: d > 0 });
}
/**
 * One figure from its joints. `front` is where the chest looks, `face` where the head does; limbs are lists of joints:
 * arms shoulder, elbow, wrist and legs hip, knee, ankle, toe.
 */
function person(out, p, d) {
  const J = Object.fromEntries(Object.entries(p.at).map(([k, v]) => [k, seen(...v)])),
    front = unit(p.front),
    look = unit(p.face ?? p.front);
  const { neck, chest, waist, pelvis, head } = J,
    collar = between(chest, neck, 0.62);
  if (d === 0) limb(out, 'bronze', [[...pelvis, 0.45, 0.4], [...chest, 0.62, 0.42], [...neck, 0.3, 0.28]], metal, { sides: 4, flat: front, turn: TAU / 8, start: false, end: !p.hat });
  else cloth(out, [[...add(pelvis, unit(add(pelvis, waist, -1)), 0.26), 0.34, 0.3], [...pelvis, 0.53, 0.42], [...waist, 0.47, 0.36], ...(d > 1 ? [[...between(waist, chest, 0.6), 0.6, 0.42]] : []), [...chest, 0.67, 0.43], ...(d > 1 ? [[...collar, 0.62, 0.33]] : []), [...neck, 0.23, 0.22]], d, { sides: pick(d, 4, 6, 8, 14), front, amp: 0.025 });
  if (d > 1) limb(out, 'bronze', [[...add(waist, unit(add(waist, pelvis, -1)), -0.13), 0.53, 0.42], [...add(waist, unit(add(waist, pelvis, -1)), 0.02), 0.51, 0.4]], metal, { sides: pick(d, 4, 6, 8, 14), flat: front });
  // Head and neck.
  const top = unit(p.crown ?? [0, 1, 0]);
  if (d > 1) limb(out, 'bronze', [[...neck, 0.2, 0.2], [...add(head, top, -0.12), 0.18, 0.19]], metal, { sides: pick(d, 3, 4, 6, 8), end: false });
  if (d > 0) {
    const seg = pick(d, 4, 5, 7, 14);
    limb(out, 'bronze', [[...add(head, top, -0.33), 0.12, 0.14], ...(d > 1 ? [[...add(head, top, -0.2), 0.22, 0.24]] : []), [...head, 0.26, 0.3], [...add(head, top, 0.2), 0.25, 0.3], [...add(head, top, 0.36), 0.12, 0.16]].slice(0, p.hat && d < 3 ? -1 : 5), metal, { sides: seg, flat: look, steps: d === 3 ? 2 : 1 });
    if (d === 3) limb(out, 'bronze', [[...add(add(head, look, 0.27), top, 0.1), 0.03, 0.03], [...add(add(head, look, 0.36), top, -0.05), 0.06, 0.05], [...add(add(head, look, 0.27), top, -0.08), 0.04, 0.03]], metal, { sides: 5 });
    if (d === 3) for (const s of SIDES) blob(out, 'bronze', add(add(head, cross(top, look), 0.27 * s), top, 0.02), [0.05, 0.09, 0.07], metal, { seg: 5, lat: 3 });
  }
  if (p.hat) hat(out, add(head, unit(p.hat), 0.2), p.hat, look, d);
  for (const [a, b, c] of p.arms.map((names) => names.map((k) => J[k]))) {
    const cuff = between(a, b, 0.72),
      way = unit(add(c, b, -1));
    if (d === 1) {
      limb(out, 'bronze', [[...between(collar, a, 0.55), 0.24], [...a, 0.28], [...b, 0.19], [...add(c, way, 0.3), 0.12]], metal, { sides: 4 });
      continue;
    }
    if (d === 0) {
      if (p.hat) limb(out, 'bronze', [[...a, 0.24], [...b, 0.19], [...c, 0.13]], metal, { sides: 3, start: false, end: false });
      continue;
    }
    cloth(out, [[...between(collar, a, 0.55), 0.24, 0.24], [...a, 0.29, 0.29], [...between(a, b, 0.4), 0.27, 0.27], [...cuff, 0.27, 0.27]], d, { front });
    cloth(out, [[...between(a, b, 0.6), 0.17, 0.17], [...b, 0.175, 0.175], [...between(b, c, 0.35), 0.18, 0.17], [...c, 0.115, 0.1]], d, { front, amp: 0 });
    // Hand: a palm and, close up, curled fingers.
    limb(out, 'bronze', [[...c, 0.11, 0.09], [...add(c, way, 0.15), 0.17, 0.1], [...add(c, way, 0.34), 0.12, 0.08]], metal, { sides: pick(d, 3, 4, 4, 8), flat: front });
  }
  for (const [a, b, c, t] of p.legs.map((names) => names.map((k) => J[k]))) {
    if (d === 0) {
      limb(out, 'bronze', [[...a, 0.36], [...b, 0.29], [...c, 0.2]], metal, { sides: 3, start: false, end: false });
      continue;
    }
    cloth(out, [[...between(pelvis, a, 0.7), 0.38, 0.38], [...between(a, b, 0.3), 0.41, 0.4], ...(d > 2 ? [[...between(a, b, 0.75), 0.34, 0.35]] : []), [...b, 0.32, 0.33], ...(d > 1 ? [[...between(b, c, 0.35), 0.31, 0.32], [...between(b, c, 0.56), 0.27, 0.29], [...between(b, c, 0.6), 0.22, 0.24]] : [[...between(b, c, 0.5), 0.28, 0.3]]), [...c, 0.18, 0.2]], d, { front });
    // Boot.
    const toe = unit(add(t, c, -1)),
      sole = p.sole ?? [0, 1, 0],
      heel = add(c, toe, -0.12);
    limb(out, 'bronze', [[...heel, 0.15, 0.17], [...between(c, t, 0.4), 0.19, 0.17], [...between(c, t, 0.8), 0.2, 0.13], [...add(t, toe, 0.1), 0.13, 0.09]].filter((_, i) => d > 1 || i % 3 === 0), metal, { sides: pick(d, 3, 3, 5, 8), flat: sole });
  }
  if (p.pack && d > 0) {
    const back = add(chest, front, -0.55),
      t = unit(add(neck, waist, -1));
    limb(out, 'bronze', [[...add(back, t, -0.42), 0.4, 0.2], [...add(back, t, -0.36), 0.46, 0.27], [...add(back, t, 0.38), 0.44, 0.25], [...add(back, t, 0.46), 0.36, 0.18]], metal, { sides: d > 1 ? 8 : 4, flat: front, turn: TAU / 8 });
    if (d > 1) limb(out, 'bronze', [[...add(add(back, t, -0.62), front, -0.05), 0.42, 0.17], [...add(add(back, t, -0.44), front, -0.05), 0.42, 0.17]], metal, { sides: 8, flat: front });
  }
  // Breast pockets and collar.
  if (d === 3) {
    const t = unit(add(neck, waist, -1)),
      s = cross(t, front);
    for (const k of SIDES) {
      const c = add(add(add(chest, s, 0.27 * k), front, 0.4), t, 0.02);
      limb(out, 'bronze', [[...add(c, t, -0.17), 0.13, 0.03], [...add(c, t, 0.08), 0.14, 0.035], [...add(c, t, 0.1), 0.15, 0.05], [...add(c, t, 0.16), 0.15, 0.04]], metal, { sides: 4, flat: front, turn: TAU / 8 });
      const n = add(neck, t, -0.06);
      limb(out, 'bronze', [[...add(add(n, s, 0.17 * k), front, 0.05), 0.06, 0.04], [...add(add(add(n, s, 0.14 * k), front, 0.27), t, -0.2), 0.08, 0.03]], metal, { sides: 4, flat: front });
    }
  }
}
const ARMS = [['shR', 'elR', 'haR'], ['shL', 'elL', 'haL']],
  LEGS = [['hipR', 'knR', 'anR', 'toR'], ['hipL', 'knL', 'anL', 'toL']];
/** Joints as [column, row, depth] of the front photograph; R and L are the figure's own right and left. */
const FIGURES = [
  { // the flag bearer
    front: [-0.12, -0.1, 1], face: [-0.3, -0.25, 1], hat: [-0.12, 1, 0.12],
    at: { head: [706, 369, -0.62], neck: [716, 396, -0.95], chest: [728, 428, -1.25], waist: [749, 470, -1.55], pelvis: [757, 494, -1.68], shR: [694, 412, -1.2], elR: [677, 466, -1.73], haR: [657, 425, -1.05], shL: [757, 384, -1.1], elL: [796, 352, -0.82], haL: [793, 297, -0.35], hipR: [737, 502, -1.6], knR: [695, 546, -1.4], anR: [682, 596, -1.67], toR: [675, 607, -1.25], hipL: [778, 502, -1.75], knL: [806, 565, -1.95], anL: [821, 630, -2.35], toL: [831, 641, -1.95] },
  },
  { // left, looking down along his rifle
    front: [-0.35, -0.2, 0.95], face: [-0.35, -0.45, 0.9], hat: [-0.1, 1, 0.3], pack: true,
    at: { head: [566, 498, -0.18], neck: [581, 520, -0.42], chest: [602, 550, -0.5], waist: [617, 594, -0.8], pelvis: [621, 612, -0.95], shR: [570, 532, -0.62], elR: [518, 551, -1.2], haR: [542, 572, -0.6], shL: [630, 524, -0.28], elL: [627, 560, 0.05], haL: [572, 588, 0.38], hipR: [607, 622, -1.1], knR: [606, 690, -1.9], anR: [616, 744, -2.65], toR: [618, 768, -2.3], hipL: [634, 622, -0.85], knL: [622, 668, -0.12], anL: [628, 748, -0.4], toL: [624, 764, 0.1] },
  },
  { // kneeling, holding the wounded man
    front: [0.45, -0.05, 0.9], face: [0.6, -0.4, 0.7], hat: [0.03, 1, 0.05],
    at: { head: [694, 580, 0.05], neck: [692, 602, -0.05], chest: [690, 632, -0.12], waist: [692, 675, -0.22], pelvis: [697, 692, -0.25], shR: [664, 614, 0.05], elR: [673, 655, 0.45], haR: [724, 684, 0.5], shL: [718, 612, -0.3], elL: [742, 640, -0.55], haL: [760, 655, -0.6], hipR: [683, 695, -0.12], knR: [684, 756, 0.18], anR: [676, 762, -0.75], toR: [674, 768, -1.05], hipL: [710, 694, -0.35], knL: [740, 716, 0.05], anL: [753, 757, -0.4], toL: [738, 768, -0.05] },
  },
  { // right, with the machine gun, looking away
    front: [0.2, 0, 1], face: [0.75, -0.05, 0.65], hat: [0.05, 1, 0.05], pack: true,
    at: { head: [877, 503, -0.2], neck: [871, 527, -0.3], chest: [879, 560, -0.35], waist: [875, 604, -0.42], pelvis: [874, 621, -0.42], shR: [847, 543, -0.25], elR: [804, 573, -0.05], haR: [853, 604, 0.32], shL: [910, 546, -0.5], elL: [926, 588, -0.2], haL: [924, 616, 0.12], hipR: [857, 634, -0.32], knR: [843, 688, 0.32], anR: [838, 744, 0.5], toR: [838, 764, 0.92], hipL: [892, 634, -0.5], knL: [903, 676, -0.75], anL: [907, 712, -1.15], toL: [914, 722, -0.85] },
  },
  { // the wounded man, arched back in the kneeling man's arms
    front: [0.25, 0.75, 0.62], face: [-0.75, 0.6, 0.2], crown: [-0.6, -0.55, 0.6], sole: [0.9, 0.3, 0],
    at: { head: [717, 620, -0.38], neck: [740, 634, -0.42], chest: [768, 660, -0.38], waist: [801, 688, -0.45], pelvis: [824, 704, -0.5], shR: [737, 662, -0.12], elR: [717, 712, 0.05], haR: [733, 750, 0.1], shL: [756, 628, -0.55], elL: [774, 572, -0.62], haL: [744, 574, -0.4], hipR: [842, 722, -0.32], knR: [905, 744, -0.32], anR: [968, 770, -0.62], toR: [986, 760, -0.5], hipL: [852, 706, -0.7], knL: [915, 712, -0.8], anL: [945, 752, -1], toL: [957, 750, -0.9] },
  },
  { // the upper of the fallen, face down
    front: [-0.05, -0.35, -0.9], face: [-0.4, -0.6, 0.6], crown: [-0.95, 0, 0.2], sole: [0.9, 0.2, 0.2], cap: true,
    at: { head: [702, 811, 0.95], neck: [728, 806, 0.85], chest: [768, 806, 0.81], waist: [825, 808, 0.77], pelvis: [855, 808, 0.77], shR: [755, 822, 1.17], elR: [738, 855, 1.5], haR: [676, 882, 1.77], shL: [738, 784, 0.6], elL: [704, 778, 0.7], haL: [692, 794, 0.87], hipR: [872, 824, 0.95], knR: [935, 844, 0.95], anR: [990, 836, 0.87], toR: [1008, 844, 0.9], hipL: [872, 800, 0.63], knL: [930, 806, 0.57], anL: [990, 803, 0.57], toL: [1006, 814, 0.57] },
  },
  { // the lower one, on his back, arms flung over his head
    front: [0.1, 0.72, 0.68], face: [-0.2, 0.6, 0.8], crown: [-1, 0.05, 0], sole: [0.9, 0.2, 0.2], cap: true,
    at: { head: [622, 863, 1.28], neck: [650, 863, 1.28], chest: [698, 868, 1.28], waist: [755, 872, 1.28], pelvis: [788, 876, 1.28], shR: [668, 884, 1.53], elR: [612, 902, 1.6], haR: [576, 884, 1.48], shL: [662, 850, 1.06], elL: [600, 868, 1.08], haL: [572, 876, 1.28], hipR: [805, 886, 1.5], knR: [880, 880, 1.6], anR: [965, 902, 1.48], toR: [986, 886, 1.48], hipL: [805, 862, 1.2], knL: [870, 852, 1.33], anL: [955, 876, 1.23], toL: [980, 858, 1.28] },
  },
];
function weapons(out, d) {
  if (d === 0) return;
  const bar = (a, b, r, R = r) => rod(out, 'bronze', a, b, r, R, METAL);
  // The left soldier's rifle with its bayonet.
  const [butt, breech, muzzle, tip] = [seen(527, 560, -1.35), seen(551, 580, -0.5), seen(573, 602, 0.7), seen(582, 612, 1.27)];
  bar(butt, breech, 0.14, 0.1);
  bar(breech, muzzle, 0.1, 0.05);
  bar(muzzle, tip, 0.05, 0.015);
  // The machine gun with its upright magazine and folded bipod.
  const [stock, body, front, end] = [seen(832, 582, 0.2), seen(866, 594, 0.3), seen(935, 618, 0.2), seen(998, 638, -0.05)];
  bar(stock, body, 0.14, 0.12);
  bar(body, front, 0.12, 0.09);
  bar(front, end, 0.055, 0.045);
  limb(out, 'bronze', [[...seen(904, 598, 0.25), 0.14, 0.06], [...seen(914, 578, 0.25), 0.15, 0.06], [...seen(926, 564, 0.25), 0.13, 0.06]], metal, { sides: 4, flat: [0, 0, 1], turn: TAU / 8 });
  if (d < 2) return;
  bar(seen(998, 638, -0.05), seen(1000, 639, -0.05), 0.08, 0.08);
  bar(seen(985, 634, 0), seen(986, 628, 0), 0.025);
  bar(seen(930, 622, 0.25), seen(965, 638, 0.1), 0.035);
  bar(seen(931, 625, 0.15), seen(966, 641, 0), 0.03);
  // The kneeling man's slung rifle and the slings.
  const [a, b] = [seen(641, 556, -0.05), seen(661, 738, -0.25)];
  bar(a, between(a, b, 0.45), 0.03, 0.06);
  bar(between(a, b, 0.45), b, 0.085, 0.13);
  if (d < 3) return;
  const sling = [butt, add(seen(546, 600, -0.3), [0, 0, 0]), seen(566, 600, 0.35), muzzle];
  for (const i of range(3)) bar(sling[i], sling[i + 1], 0.015);
}
/** The flag on its slanting pole, hanging to the left as in the front view. */
function flag(out, d) {
  const [top, foot] = [seen(574, 24, -0.18), seen(700, 640, -1.46)];
  limb(out, 'plain', [[...foot, 0.06], [...top, 0.045]], rgb('8b8c86'), { sides: pick(d, 3, 4, 6, 8) });
  if (d > 1) blob(out, 'plain', top, [0.07, 0.13, 0.07], rgb('6d6a60'), { seg: 6, lat: 4 });
  const on = (py) => between(top, foot, (py - 24) / (640 - 24)),
    corners = [on(62), on(152), seen(487, 212, 0.25), seen(494, 272, 0.1)],
    cols = pick(d, 1, 4, 8, 12),
    rows = pick(d, 2, 7, 14, 14);
  const at = (u, v) => {
    const p = between(between(corners[0], corners[1], v), between(corners[2], corners[3], v), u);
    return add(p, [0.05, -0.18 * Math.sin(u * Math.PI), 0.13 * Math.sin(u * 9 + v * 2) * Math.min(1, u * 3)]);
  };
  const tone = (u, v) => (d === 0 ? (v < 0.5 && u < 0.6 ? rgb('5a4a6a') : rgb('c78a8c')) : u < 0.5 && v < 8 / 14 ? BLUE : Math.floor(v * rows + 0.01) % 2 ? PALE : RED);
  for (const i of range(cols))
    for (const j of range(rows)) {
      const q = [at(i / cols, j / rows), at((i + 1) / cols, j / rows), at((i + 1) / cols, (j + 1) / rows), at(i / cols, (j + 1) / rows)],
        c = tone((i + 0.5) / cols, (j + 0.5) / rows);
      for (const s of SIDES) for (const t of [[0, 1, 2], [0, 2, 3]]) face(out, 'plain', t.map((k) => q[k]), [0.1 * s, 0, s], c);
    }
  if (d < 2) return;
  const mark = (u, v, k) => add(at(u, v), [0, 0, k * 0.012]);
  for (const s of SIDES)
    for (const i of range(6)) {
      const p = (r, t, o = 0) => mark(0.2 + o + r * Math.cos(t) * 0.62, 0.29 + r * Math.sin(t), s),
        [a, b] = [TAU * (0.12 + (i / 6) * 0.76), TAU * (0.12 + ((i + 1) / 6) * 0.76)];
      face(out, 'plain', [p(0.2, a), p(0.2, b), p(0.16, b, 0.02), p(0.16, a, 0.02)], [0, 0, s], YELLOW);
      face(out, 'plain', [p(0.09, (i / 6) * TAU, 0.11), p(0.09, ((i + 1) / 6) * TAU, 0.11), p(0, 0, 0.11)], [0, 0, s], YELLOW);
    }
}
function group(out, d) {
  mound(out, d);
  for (const f of FIGURES) person(out, { ...f, arms: ARMS, legs: LEGS }, d);
  weapons(out, d);
  flag(out, d);
}

function build(out, d) {
  ground(out, d);
  pavilion(out, d);
  plinth(out, d);
  group(out, d);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['water', 'paving', 'white', 'plinth', 'rock', 'gold', 'plain', 'bronze'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
