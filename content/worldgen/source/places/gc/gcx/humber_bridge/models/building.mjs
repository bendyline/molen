/**
 * Humber Bridge (Freeman Fox & Partners, 1972-1981), between Barton-upon-Humber and Hessle, England: a
 * 1,410 m main span between two bare concrete towers, side spans of 530 m to the south and 280 m to the
 * north, a thin aerofoil box girder with a walkway hung lower on each side, inclined hangers that zigzag
 * between deck and cable, ribbed concrete anchorages, and the viaduct that comes down to the south bank.
 *
 * Frame (footprint.json): origin at the middle of the main span, +X north to Hessle, +Z east, Y above sea
 * level. The bridge is straight from x = -1339 to its north end and bends west (-Z) on the south viaduct, so
 * everything along the road is placed by `at(x, u, dy)`: `x` is the station, `u` the offset toward +Z, `dy`
 * the height over the road. The model's road ends at S0 and S1, flush with the map's own A15 there.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.93 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.08 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const CONCRETE = rgb('b0a690'),
  CONCRETE_LIGHT = rgb('b9af9a'),
  CONCRETE_SHADE = rgb('9f947d'),
  CONCRETE_WET = rgb('77705f');
const BOX = rgb('8d928c'),
  SOFFIT = rgb('80857f'),
  PANEL = rgb('ccd1c7'),
  RAIL = rgb('d3d7cd'),
  BARRIER = rgb('4b4e4c'),
  CABLE = rgb('5d6462'),
  CLAMP = rgb('4c5250'),
  HANGER = rgb('a9aeab'),
  LAMP = rgb('dcdedb');
const ROAD = rgb('63625e'),
  PATH = rgb('757470'),
  LINE = rgb('e4e2d8');

export const S0 = -1611.5,
  S1 = 1050;
export const TOWER = 705;
const NORTH = 985, // where the box girder ends on the north anchorage
  SOUTH = -1235; // and on the south anchorage
const TOP = 159, // of the towers' concrete
  BASE = 5.4, // of the legs
  SADDLE = 159.7, // middle of the cables there
  LOW = 46.6, // middle of the cables at midspan
  CABLE_Z = 11;

/** Smooth curve through [x, value] knots. */
function through(knots) {
  const slope = (k) => {
    if (k === 0 || k === knots.length - 1) {
      const [a, b] = k === 0 ? [knots[0], knots[1]] : [knots.at(-2), knots.at(-1)];
      return (b[1] - a[1]) / (b[0] - a[0]);
    }
    const [a, b, c] = [knots[k - 1], knots[k], knots[k + 1]];
    const [p, q] = [(b[1] - a[1]) / (b[0] - a[0]), (c[1] - b[1]) / (c[0] - b[0])];
    return (p * (c[0] - b[0]) + q * (b[0] - a[0])) / (c[0] - a[0]);
  };
  return (x) => {
    let i = 1;
    while (i < knots.length - 1 && knots[i][0] < x) i++;
    const [a, b] = [knots[i - 1], knots[i]],
      w = b[0] - a[0],
      q = Math.min(1, Math.max(0, (x - a[0]) / w)),
      [m0, m1] = [slope(i - 1) * w, slope(i) * w];
    const c2 = 3 * (b[1] - a[1]) - 2 * m0 - m1,
      c3 = 2 * (a[1] - b[1]) + m0 + m1;
    return { value: a[1] + m0 * q + c2 * q * q + c3 * q * q * q, slope: (m0 + 2 * c2 * q + 3 * c3 * q * q) / w };
  };
}
const HEIGHT = through([
  [S0, 12.2], [-1535, 15.1], [-1417, 19.7], [-1300, 24], [-1200, 27.8], [-1100, 31.3], [-1000, 34.3], [-900, 36.8], [-800, 38.7], [-706, 40.1],
  [-480, 42.6], [-240, 44.2], [0, 44.7], [240, 44.2], [480, 42.6], [706, 40.1], [800, 38.5], [985, 36], [S1, 35.3],
]);
const BEND = through([[-1612, -39.3], [-1572.6, -28.4], [-1534.2, -19.6], [-1495.5, -12.55], [-1456.4, -6.4], [-1417.1, -2.35], [-1378, -0.35], [-1339, 0]]);
/** Road height at the centreline. */
export const deck = (x) => HEIGHT(x).value;
export const centre = (x) => (x >= -1339 ? { value: 0, slope: 0 } : BEND(x));
/** The point `u` to the east of the centreline at station x, `dy` over the road. */
export function at(x, u, dy = 0) {
  const c = centre(x),
    n = Math.hypot(1, c.slope);
  return [x - (c.slope / n) * u, deck(x) + dy, c.value + u / n];
}

const line = (a, b, step) => {
  const n = Math.max(1, Math.round(Math.abs(b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  fan(out, key, n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...points].reverse() : points, color);
}
/** A closed member along the road: `corners(x)` gives [dy, u] clockwise seen from the south with east to the
 * right, `looks[i]` the [surface, color] of the side from corner i to the next, or null where it stays open. */
function tube(out, xs, corners, looks, ends = []) {
  const rings = xs.map((x) => corners(x).map(([dy, u]) => at(x, u, dy)));
  for (let i = 1; i < rings.length; i++)
    looks.forEach((look, k) => {
      if (!look) return;
      const m = (k + 1) % looks.length;
      fan(out, look[0], [rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k]], look[1]);
    });
  if (ends[0]) face(out, ends[0][0], rings[0], [-1, 0, 0], ends[0][1]);
  if (ends[1]) face(out, ends[1][0], rings.at(-1), [1, 0, 0], ends[1][1]);
}

/** Straight piece between two knots, clamped outside them. */
const ease = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const nearTower = (x) => Math.abs(Math.abs(x) - TOWER);
/** The walkway: height under the road and outer edge. It hangs 1.65 m lower along the bridge, goes round the
 * towers' legs, and comes up beside the road at both ends of the model. */
const low = (x) => 1.65 * ease(x, S0 + 2, S0 + 70) * ease(-x, -S1 + 1, -S1 + 45);
const inner = (x) => 9.55 + 1.35 * Math.min(ease(x, S0 + 2, S0 + 70), ease(-x, -S1 + 1, -S1 + 45), ease(nearTower(x), 4.2, 5));
const outer = (x) => 12.6 + 1.65 * Math.min(ease(x, S0 + 2, S0 + 70), ease(-x, -S1 + 1, -S1 + 45)) + 4.5 * (1 - ease(nearTower(x), 9.5, 17));

const STEP = [520, 176, 94, 36];
/** Stations of the girder, with the corners of the walkway's way round the towers in the near levels. */
function stations(a, b, detail) {
  const marks = [a, b];
  for (const x of [-1339, SOUTH, -TOWER, TOWER, NORTH, 0]) if (x > a && x < b) marks.push(x);
  if (detail > 0)
    for (const s of [-TOWER, TOWER]) for (const d of detail > 1 ? [-17, -9.5, -5, -4.2, 4.2, 5, 9.5, 17] : [-17, -9.5, 9.5, 17]) if (s + d > a && s + d < b) marks.push(s + d);
  if (detail > 1) for (const x of [S0 + 2, S0 + 70, S1 - 45, S1 - 1]) if (x > a && x < b) marks.push(x);
  const sorted = [...new Set(marks)].sort((p, q) => p - q);
  const out = [a];
  for (let i = 1; i < sorted.length; i++) {
    const bent = sorted[i] <= -1338;
    out.push(...line(sorted[i - 1], sorted[i], bent ? Math.min(STEP[detail], detail === 0 ? 140 : 68) : STEP[detail]).slice(1));
  }
  return out;
}

function girder(out, detail) {
  const web = ['steel', BOX],
    under = ['steel', SOFFIT],
    top = ['road', ROAD],
    panel = ['steel', PANEL],
    path = ['road', PATH];
  const full = (half) => [...half.map(([y, u]) => [y, -u]), ...[...half].reverse()];
  if (detail === 0) {
    tube(out, stations(S0, S1, 0), () => full([[-4.3, 5], [-1.8, 14], [0, 9.2]]), [web, panel, top, panel, web, under], [under, under]);
    return;
  }
  const xs = stations(S0, S1, detail);
  const depth = (x) => (x < SOUTH || x > NORTH ? 3.4 : 4.4);
  tube(
    out,
    xs,
    (x) => full([[-depth(x), 4.8], [-low(x) - 0.32, inner(x)], [-low(x), inner(x)], [0, 9.2]]),
    [web, web, panel, top, panel, web, web, under],
    [under, under],
  );
  for (const s of [-1, 1]) {
    const corner = (x) => {
      const p = [[-low(x) - 0.3, inner(x) - 0.04], [-low(x) - 0.14, outer(x)], [-low(x) + 0.01, outer(x)], [-low(x) + 0.01, inner(x) - 0.04]];
      return s > 0 ? p.reverse() : p.map(([y, u]) => [y, -u]);
    };
    tube(out, xs, corner, s > 0 ? [path, panel, under, under] : [under, panel, path, under], [under, under]);
  }
  if (detail < 2) return;
  // The brackets under the walkways, one to each box section.
  if (detail === 3)
    for (let x = SOUTH + 9; x < NORTH; x += 9.04) {
      if (nearTower(x) < 18) continue;
      for (const s of [-1, 1]) {
        const p = (dx, k) => at(x + dx, s * [9.6, 14.1, 11][k], [-2.5, -low(x) - 0.15, -low(x) - 0.3][k]);
        const [a, b] = [[0, 1, 2].map((k) => p(-0.07, k)), [0, 1, 2].map((k) => p(0.07, k))];
        face(out, 'steel', a, [-1, 0, 0], SOFFIT);
        face(out, 'steel', b, [1, 0, 0], SOFFIT);
        face(out, 'steel', [a[0], a[1], b[1], b[0]], [0, -1, 0], SOFFIT);
      }
    }
}

/** Markings, the dark crash barriers beside and between the carriageways, the pale parapets and the lamps. */
function road(out, detail) {
  if (detail === 0) return;
  const xs = stations(S0, S1, detail);
  const flat = (x0, x1, u, w, color) =>
    fan(out, 'paint', [at(x0, u + w, 0.05), at(x1, u + w, 0.05), at(x1, u - w, 0.05), at(x0, u - w, 0.05)], color);
  /** A band seen from both sides, upright along the road; `edge(x)` gives its foot as [u, dy]. */
  const upright = (edge, y0, y1, color) => {
    for (let i = 1; i < xs.length; i++) {
      const [[u, d], [v, e]] = [edge(xs[i - 1]), edge(xs[i])];
      const p = [at(xs[i - 1], u, d + y0), at(xs[i], v, e + y0), at(xs[i], v, e + y1), at(xs[i - 1], u, d + y1)];
      fan(out, 'steel', p, color);
      fan(out, 'steel', [...p].reverse(), color);
    }
  };
  const parapet = (s) => (x) => [s * (outer(x) - 0.12), -low(x)];
  if (detail === 1) {
    for (const s of [-1, 1]) {
      upright(parapet(s), 0, 1.35, RAIL);
      upright(() => [s * 8.95, 0], 0.15, 0.95, BARRIER);
    }
    return;
  }
  const w = detail === 3 ? 0.1 : 0.16;
  for (const s of [-1, 1]) {
    for (const u of [1.15, 8.3]) for (let i = 1; i < xs.length; i++) flat(xs[i - 1], xs[i], s * u, w, LINE);
    const [dash, gap] = detail === 3 ? [4, 8] : [8, 16];
    for (let x = S0 + 4; x + dash < S1 - 2; x += dash + gap) flat(x, x + dash, s * 4.7, w, LINE);
  }
  const BARS = [0.34, 0.6, 0.86];
  if (detail === 2) {
    for (const s of [-1, 1]) {
      upright(parapet(s), 0.12, 0.24, RAIL);
      upright(parapet(s), 1.18, 1.36, RAIL);
      upright(parapet(s), 0.62, 0.78, RAIL);
      upright(() => [s * 8.95, 0], 0.32, 0.92, BARRIER);
      upright(() => [s * 0.62, 0], 0.32, 0.92, BARRIER);
    }
  } else {
    const rail = (edge, y, h, d, color) =>
      tube(
        out,
        xs,
        (x) => {
          const [u, dy] = edge(x);
          return [[dy + y, u - d], [dy + y + h, u - d], [dy + y + h, u + d], [dy + y, u + d]];
        },
        Array.from({ length: 4 }, () => ['steel', color]),
        [['steel', color], ['steel', color]],
      );
    for (const s of [-1, 1]) {
      rail(parapet(s), 0.12, 0.09, 0.04, RAIL);
      rail(parapet(s), 0.62, 0.1, 0.03, RAIL);
      rail(parapet(s), 1.24, 0.12, 0.08, RAIL);
      for (const y of BARS) rail(() => [s * 8.95, 0], y, 0.12, 0.06, BARRIER);
      rail(() => [s * 0.62, 0], 0.5, 0.36, 0.07, BARRIER);
    }
  }
  // Posts, as crossed plates.
  const every = detail === 3 ? 6 : 28;
  for (let x = S0 + 1.5; x < S1 - 1; x += every)
    for (const s of [-1, 1])
      for (const [u, d, h, t, color] of [
        [s * (outer(x) - 0.12), -low(x), 1.24, 0.06, RAIL],
        [s * 8.95 + s * 0.17, 0, 0.98, 0.1, BARRIER],
        [s * 0.62, 0, 0.8, 0.055, BARRIER],
      ]) {
        const k = detail === 3 ? t : t * 1.8;
        const q = [at(x - k, u, d), at(x + k, u, d), at(x + k, u, d + h), at(x - k, u, d + h)];
        const p = [at(x, u - k, d), at(x, u + k, d), at(x, u + k, d + h), at(x, u - k, d + h)];
        for (const plate of detail === 3 ? [p, q] : [q]) {
          fan(out, 'steel', plate, color);
          fan(out, 'steel', [...plate].reverse(), color);
        }
      }
  // Twin-armed lamps down the middle.
  const pace = detail === 3 ? 36 : 72;
  for (let x = S0 + 20; x < S1 - 10; x += pace) {
    if (nearTower(x) < 6) continue;
    const r = detail === 3 ? 0.13 : 0.2;
    const foot = at(x, 0, 0);
    const ring = (y, k) => [[-k, -k], [k, -k], [k, k], [-k, k]].map(([a, b]) => [foot[0] + a, foot[1] + y, foot[2] + b]);
    loft(out, 'paint', [ring(0, r), ring(11.6, r * 0.7)], LAMP, { cap: false });
    for (const s of [-1, 1]) {
      const [a, b] = [at(x, s * 0.05, 11.5), at(x, s * 2.9, 11.8)];
      const t = detail === 3 ? 0.07 : 0.12;
      const cross = (p, k, h) => [[p[0] - k, p[1] - h, p[2]], [p[0] + k, p[1] - h, p[2]], [p[0] + k, p[1] + h, p[2]], [p[0] - k, p[1] + h, p[2]]];
      const m = [a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55, a[2] + (b[2] - a[2]) * 0.55];
      loft(out, 'paint', [cross(a, t, t), cross(m, t, t)], LAMP, { cap: false });
      loft(out, 'paint', [cross(m, 0.2, 0.09), cross(b, 0.2, 0.06)], LAMP);
    }
  }
}

/** Ends of the cables, where they run down beside the road into the anchorages: [x, y]. */
const CABLE_END = { '-1': [-1246, deck(-1246) - 0.9], 1: [998, deck(998) - 0.9] };
const BEND_Y = (8 * (SADDLE - LOW)) / (4 * TOWER ** 2); // of the parabola: y'' of the main cable
/** Middle of the main cables at x. */
export function cable(x) {
  if (Math.abs(x) <= TOWER) return LOW + (SADDLE - LOW) * (x / TOWER) ** 2;
  const dir = x < 0 ? -1 : 1,
    [end, y] = CABLE_END[dir],
    span = Math.abs(end) - TOWER,
    t = (Math.abs(x) - TOWER) / span;
  return SADDLE + (y - SADDLE) * t - (BEND_Y / 2) * span * span * t * (1 - t);
}
/** Hangers lean both ways from the edge of the girder, every 18.08 m, to clamps half way between. */
const HANGERS = [];
for (const [from, count, dir] of [[-TOWER, 78, 1], [-TOWER, 29, -1], [TOWER, 15, 1]])
  for (let i = 1; i < count; i++) {
    const foot = from + dir * 18.08 * i;
    HANGERS.push([foot, foot - 9.04], [foot, foot + 9.04]);
  }

function cables(out, detail) {
  const radius = [0.8, 0.6, 0.42, 0.36][detail],
    sides = [3, 4, 6, 8][detail];
  const pace = [141, 64, 41, 20.7][detail];
  for (const z of [-CABLE_Z, CABLE_Z]) {
    for (const xs of [line(CABLE_END[-1][0], -TOWER, pace), line(-TOWER, TOWER, pace), line(TOWER, CABLE_END[1][0], pace)]) {
      const rings = xs.map((x, i) => {
        const e = i === xs.length - 1 ? -0.4 : 0.4,
          rise = (cable(x + e) - cable(x)) / e,
          n = Math.hypot(1, rise);
        return Array.from({ length: sides }, (_, k) => {
          const w = (2 * Math.PI * (k + 0.5)) / sides,
            r = radius * Math.cos(w);
          return [x - (rise / n) * r, cable(x) + r / n, z - radius * Math.sin(w)];
        });
      });
      loft(out, 'steel', rings, CABLE, { cap: false });
    }
    if (detail === 0) continue;
    const s = Math.sign(z);
    HANGERS.forEach(([x, head], n) => {
      if (detail === 1 && n % 4 > 1) return;
      const foot = deck(x) - low(x) + 0.25,
        y = cable(head) - radius * 0.6;
      if (y - foot < 1.1) return;
      if (detail < 3) {
        const r = detail === 1 ? 0.2 : 0.12;
        const p = [[x - r, foot, z], [x + r, foot, z], [head + r, y, z], [head - r, y, z]];
        fan(out, 'steel', p, HANGER);
        fan(out, 'steel', [...p].reverse(), HANGER);
        return;
      }
      const r = 0.055;
      const ring = (a, h) => [[a - r, h, z + r * 0.6], [a + r, h, z + r * 0.6], [a, h, z - r]];
      loft(out, 'steel', [ring(x, foot), ring(head, y)], HANGER, { cap: false });
      if (n % 2 === 0)
        // The socket on the sloping edge of the girder.
        abox(out, 'steel', [x - 0.35, foot - 0.45, z - 0.18 - s * 0.05], [x + 0.35, foot + 0.35, z + 0.18 - s * 0.05], CLAMP);
    });
    if (detail === 3)
      for (const [from, count, dir] of [[-TOWER, 78, 1], [-TOWER, 29, -1], [TOWER, 16, 1]])
        for (let i = 0; i < count; i++) {
          const x = from + dir * (9.04 + 18.08 * i);
          const slope = (cable(x + 0.3) - cable(x - 0.3)) / 0.6,
            h = 0.46;
          const end = (d) => [[-h, h], [h, h], [h * 0.6, -h - 0.3], [-h * 0.6, -h - 0.3]].map(([a, b]) => [x + d, cable(x) + b + d * slope, z + a]);
          loft(out, 'steel', [end(-0.55), end(0.55)], CLAMP);
        }
  }
}

const lerp = (rows, y, column) => {
  let i = 1;
  while (i < rows.length - 1 && rows[i][0] < y) i++;
  const [a, b] = [rows[i - 1], rows[i]];
  return a[column] + ((b[column] - a[column]) * (y - a[0])) / (b[0] - a[0]);
};
/** A leg by height: [y, middle z, half width across, half thickness along the road, chamfer]. */
const LEG = [
  [BASE, 13.1, 3, 3, 0.9],
  [TOP - 3.4, 11.05, 2.3, 2.4, 0.75],
];
/** Cross-beams: [underside, top]. The lowest carries the girder and has curved haunches. */
const BEAMS = [[67.2, 71.6], [107.2, 111.6], [148.6, 153.4]];

function tower(out, dir, detail) {
  const X = dir * TOWER;
  const lifts = detail < 2 ? [BASE, TOP - 3.4] : [BASE, 20, 34.6, 50, 65, 80, 95, 110, 125, 140, TOP - 3.4];
  const bands = [CONCRETE, CONCRETE_LIGHT, CONCRETE, rgb('aaa08b')];
  for (const s of [-1, 1]) {
    const ring = (y, dz = 0, c = 0) => {
      const [z, w, t, k] = [1, 2, 3, 4].map((i) => lerp(LEG, Math.min(y, TOP - 3.4), i));
      const [a, b] = [w - c, t - c];
      const p =
        detail === 0
          ? [[-b, a], [b, a], [b, -a], [-b, -a]]
          : [[-b + k, a], [b - k, a], [b, a - k], [b, -a + k * 0.5], [b - k * 0.5, -a], [-b + k * 0.5, -a], [-b, -a + k * 0.5], [-b, a - k]];
      const q = p.map(([x, v]) => [X + x, y, s * (z + dz) + s * v]);
      return s > 0 ? q : q.reverse();
    };
    for (let i = 1; i < lifts.length; i++) loft(out, 'concrete', [ring(lifts[i - 1]), ring(lifts[i])], detail < 2 ? CONCRETE : bands[i % 4], { cap: false });
    // The shoulders under the saddle.
    if (detail < 2) loft(out, 'concrete', [ring(TOP - 3.4), ring(TOP, -0.2, 0.6)], CONCRETE_LIGHT);
    else {
      loft(out, 'concrete', [ring(TOP - 3.4), ring(TOP - 1.3, -0.1, 0.3)], CONCRETE_LIGHT, { cap: false });
      loft(out, 'concrete', [ring(TOP - 1.3, -0.1, 0.3), ring(TOP, -0.25, 1)], CONCRETE);
      const z = s * CABLE_Z;
      abox(out, 'steel', [X - 1.7, TOP - 0.1, z - 0.75], [X + 1.7, TOP + 1.15, z + 0.75], CLAMP);
      if (detail === 3) {
        // Platform, rails and the red lamp on the saddle.
        abox(out, 'steel', [X - 1.1, TOP + 1.15, z - 1], [X + 1.1, TOP + 1.27, z + 1], CLAMP);
        for (const a of [-1, 1]) for (const b of [-1, 1]) abox(out, 'steel', [X + a - 0.05, TOP + 1.2, z + b * 0.9 - 0.05], [X + a + 0.05, TOP + 2.35, z + b * 0.9 + 0.05], CLAMP);
        for (const b of [-1, 1]) abox(out, 'steel', [X - 1.05, TOP + 2.25, z + b * 0.9 - 0.05], [X + 1.05, TOP + 2.37, z + b * 0.9 + 0.05], CLAMP);
        abox(out, 'steel', [X - 0.3, TOP + 1.27, z - 0.3], [X + 0.3, TOP + 2, z + 0.3], rgb('b0483a'));
        // The door from the leg to the walkway.
        const [zz, w] = [lerp(LEG, 40, 1), lerp(LEG, 40, 2)];
        const y = deck(X) - 1.62;
        abox(out, 'steel', [X - 0.5, y, s * (zz + w) - 0.06], [X + 0.5, y + 2.1, s * (zz + w) + 0.06], CLAMP);
      }
    }
  }
  const beam = (y0, y1, inset, color, curved) => {
    const t = (y) => lerp(LEG, y, 3) - inset;
    const zi = (y) => lerp(LEG, y, 1) - lerp(LEG, y, 2) + 0.12;
    const foot = curved && detail > 1 ? [[-1, 0], [-0.8, 1.5], [-0.55, 2.3], [0.55, 2.3], [0.8, 1.5], [1, 0]] : [[-1, curved ? 1 : 0], [1, curved ? 1 : 0]];
    const low0 = foot.map(([q, up]) => [q * zi(y0), y0 + up]);
    for (const e of [-1, 1])
      for (let i = 1; i < low0.length; i++) {
        const [a, b] = [low0[i - 1], low0[i]];
        const f = (v) => (v / zi(y0)) * zi(y1);
        face(out, 'concrete', [[X + e * t(y0), a[1], a[0]], [X + e * t(y0), b[1], b[0]], [X + e * t(y1), y1, f(b[0])], [X + e * t(y1), y1, f(a[0])]], [e, 0, 0], color);
      }
    for (let i = 1; i < low0.length; i++) {
      const [a, b] = [low0[i - 1], low0[i]];
      face(out, 'concrete', [[X - t(y0), a[1], a[0]], [X + t(y0), a[1], a[0]], [X + t(y0), b[1], b[0]], [X - t(y0), b[1], b[0]]], [0, -1, 0], CONCRETE_SHADE);
    }
    face(out, 'concrete', [[X - t(y1), y1, -zi(y1)], [X + t(y1), y1, -zi(y1)], [X + t(y1), y1, zi(y1)], [X - t(y1), y1, zi(y1)]], [0, 1, 0], CONCRETE_LIGHT);
  };
  beam(23.4, deck(X) - 5, 0.4, CONCRETE, true);
  for (const [y0, y1] of BEAMS) beam(y0, y1, 0.5, CONCRETE_LIGHT, false);
  if (detail === 3)
    // Hand rails on the cross-beams.
    for (const [, y] of BEAMS)
      for (const e of [-1, 1]) {
        const z = lerp(LEG, y, 1) - lerp(LEG, y, 2);
        abox(out, 'steel', [X + e * 1.7 - 0.04, y + 1, -z], [X + e * 1.7 + 0.04, y + 1.1, z], CLAMP);
        for (const q of [-0.75, -0.25, 0.25, 0.75]) abox(out, 'steel', [X + e * 1.7 - 0.05, y - 0.02, q * z - 0.05], [X + e * 1.7 + 0.05, y + 1.02, q * z + 0.05], CLAMP);
      }
  // Bearings under the girder.
  if (detail > 1) for (const e of [-1, 1]) abox(out, 'steel', [X - 1.4, deck(X) - 5.05, e * 3.4 - 0.7], [X + 1.4, deck(X) - 4.35, e * 3.4 + 0.7], CLAMP);

  if (dir < 0) {
    // Two round caissons joined by a wall, in the river.
    const n = [6, 10, 16, 24][detail];
    const drum = (s, y, r) => Array.from({ length: n }, (_, k) => [X + r * Math.cos((2 * Math.PI * (k + 0.5)) / n), y, s * 14 - r * Math.sin((2 * Math.PI * (k + 0.5)) / n)]);
    for (const s of [-1, 1]) {
      const rows = detail < 2 ? [-14, BASE + 0.05] : [-14, 2.4, BASE + 0.05];
      for (let i = 1; i < rows.length; i++) loft(out, 'concrete', [drum(s, rows[i - 1], 11.4), drum(s, rows[i], 11.4)], i === 1 && rows.length > 2 ? CONCRETE_WET : CONCRETE_SHADE, { cap: i === rows.length - 1 });
    }
    if (detail > 0) abox(out, 'concrete', [X - 7.4, -14, -9], [X + 7.4, BASE, 9], CONCRETE_SHADE);
  } else if (detail > 0) abox(out, 'concrete', [X - 8, -4, -22], [X + 8, BASE + 0.05, 22], CONCRETE_SHADE);
  else abox(out, 'concrete', [X - 8, -4, -22], [X + 8, BASE + 0.05, 22], CONCRETE_SHADE, { bottom: false });
}

/** Anchorage: the block under the road, and beside the walkways two horns of folded concrete that stand
 * higher than the road. d is the distance landward from the end of the box girder. */
function anchorage(out, dir, detail) {
  const [start, end] = dir < 0 ? [SOUTH, -1299.6] : [NORTH, 1043];
  const foot = -2;
  const X = (d) => start + dir * d;
  const length = Math.abs(end - start);
  // The block under the road, set back behind the horns.
  const y = (d) => deck(X(d)) - 2.3;
  const slab = (d0, d1, u, color) => {
    const [a, b] = [X(d0), X(d1)];
    for (const s of [-1, 1]) face(out, 'concrete', [[a, foot, s * u], [b, foot, s * u], [b, y(d1), s * u], [a, y(d0), s * u]], [0, 0, s], color);
    face(out, 'concrete', [[a, foot, -u], [a, foot, u], [a, y(d0), u], [a, y(d0), -u]], [-dir, 0, 0], CONCRETE);
    face(out, 'concrete', [[b, foot, -u], [b, foot, u], [b, y(d1), u], [b, y(d1), -u]], [dir, 0, 0], CONCRETE_SHADE);
    face(out, 'concrete', [[a, y(d0), -u], [b, y(d1), -u], [b, y(d1), u], [a, y(d0), u]], [0, 1, 0], CONCRETE_SHADE);
  };
  slab(0, 36, 14.6, CONCRETE);
  slab(36, length, 13.2, CONCRETE_SHADE);
  // Rough courses of the rear wall.
  if (detail > 1)
    for (const s of [-1, 1])
      for (let row = 0, h = foot + 5.2; h < y(length) - 1.2; h += 2.4, row++)
        for (let d = 37.2 + (row % 2) * 1.6; d + 2 < length - 0.5; d += detail === 3 ? 3.4 : 7.6) {
          const [a, b] = [X(d), X(d + (detail === 3 ? 2 : 4))];
          abox(out, 'concrete', [Math.min(a, b), h, s > 0 ? 13.1 : -13.55], [Math.max(a, b), h + 0.7, s > 0 ? 13.55 : -13.1], CONCRETE_LIGHT);
        }
  // Horns: five folds, each a little higher and further out than the last.
  const over = (d) => deck(X(d)) + 3.4 + (d / 26) * 1.6;
  for (const s of [-1, 1]) {
    const folds = detail === 0 ? 1 : 5,
      w = 26 / folds;
    for (let i = 0; i < folds; i++) {
      const [d0, d1] = [2 + i * w, 2 + (i + 1) * w];
      const [u0, u1] = detail === 0 ? [20.4, 20.4] : [19.4 + i * 0.35, 20.9 + i * 0.35];
      const [t0, t1] = [over(i * w) + (detail > 1 ? 0 : 1), over(i * w) + (detail > 1 ? 1 : 1)];
      const zi = 14.9 + (i % 2) * 0.08;
      const plan = [[d0, zi], [d1 + (detail > 0 && i < folds - 1 ? 0.1 : 0), zi], [d1 + (detail > 0 && i < folds - 1 ? 0.1 : 0), u1], [d1 - w * 0.18, u1], [d0, u0]];
      const ring = (h) => {
        const p = plan.map(([d, u], k) => [X(d), typeof h === 'number' ? h : k === 0 || k === 4 ? t0 : t1, s * u]);
        return s * dir > 0 ? p.reverse() : p;
      };
      const [a, b] = [ring(foot), ring('top')];
      for (let k = 0; k < 5; k++) {
        const m = (k + 1) % 5;
        const mid = [(a[k][0] + a[m][0]) / 2 - (X(d0) + X(d1)) / 2, 0, (a[k][2] + a[m][2]) / 2 - s * 17.6];
        const edge = [a[m][0] - a[k][0], a[m][2] - a[k][2]];
        let normal = [edge[1], 0, -edge[0]];
        if (normal[0] * mid[0] + normal[2] * mid[2] < 0) normal = normal.map((v) => -v);
        face(out, 'concrete', [a[k], a[m], b[m], b[k]], normal, i % 2 ? CONCRETE_LIGHT : CONCRETE);
      }
      if (detail > 0) face(out, 'concrete', a, [0, -1, 0], CONCRETE_SHADE);
      const c = [b.reduce((q, p) => q + p[0], 0) / 5, (t0 + t1) / 2, b.reduce((q, p) => q + p[2], 0) / 5];
      for (let k = 0; k < 5; k++) face(out, 'concrete', [b[k], b[(k + 1) % 5], c], [0, 1, 0], CONCRETE_LIGHT);
    }
    if (detail > 0) {
      // The plain wall behind the folds, up to the walkway's edge.
      const [a, b] = [X(27.9), X(36)];
      const h = (d) => deck(X(d)) - 0.35;
      face(out, 'concrete', [[a, foot, s * 15], [a, foot, s * 18.4], [a, h(28), s * 18.4], [a, h(28), s * 15]], [-dir, 0, 0], CONCRETE);
      face(out, 'concrete', [[a, foot, s * 18.4], [b, foot, s * 18.4], [b, h(36), s * 18.4], [a, h(28), s * 18.4]], [0, 0, s], CONCRETE_LIGHT);
      face(out, 'concrete', [[b, foot, s * 15], [b, foot, s * 18.4], [b, h(36), s * 18.4], [b, h(36), s * 15]], [dir, 0, 0], CONCRETE);
      face(out, 'concrete', [[a, h(28), s * 15], [b, h(36), s * 15], [b, h(36), s * 18.4], [a, h(28), s * 18.4]], [0, 1, 0], CONCRETE);
      face(out, 'concrete', [[a, foot, s * 15], [b, foot, s * 15], [b, h(36), s * 15], [a, h(28), s * 15]], [0, 0, -s], CONCRETE);
    }
    if (detail > 1) {
      // The cable's housing between road and walkway, and the platform over it.
      const [cx] = CABLE_END[dir];
      const top = deck(cx) + 0.9;
      const lo = Math.min(cx - dir * 0.8, cx + dir * 9),
        hi = Math.max(cx - dir * 0.8, cx + dir * 9);
      abox(out, 'concrete', [lo, deck(cx) - 2.5, s * 11 - 0.95], [hi, top, s * 11 + 0.95], CONCRETE_LIGHT);
      if (detail === 3)
        for (const [q, z0] of [[-1, -1.2], [-1, 1.2], [1.6, -1.2], [1.6, 1.2]]) abox(out, 'steel', [cx - dir * 5 + q - 0.08, deck(cx - dir * 5) - 0.6, s * 11 + z0 - 0.08], [cx - dir * 5 + q + 0.08, deck(cx - dir * 5) + 5.6, s * 11 + z0 + 0.08], CLAMP);
      if (detail === 3) abox(out, 'steel', [cx - dir * 5 - 1.3, deck(cx) + 5.5, s * 11 - 1.5], [cx - dir * 5 + 1.9, deck(cx) + 5.7, s * 11 + 1.5], CLAMP);
    }
  }
}

/** Twin columns of the south viaduct. */
export const PIERS = Array.from({ length: 6 }, (_, i) => -1344 - 44.4 * i);
function pier(out, x, detail) {
  const c = centre(x),
    n = Math.hypot(1, c.slope);
  const Q = (a, y, b) => [x + (a - c.slope * b) / n, y, c.value + (b + c.slope * a) / n];
  const top = deck(x) - 3.3;
  for (const s of [-1, 1]) {
    const ring = (y) => [Q(-1.1, y, s * 6.3 + 2), Q(1.1, y, s * 6.3 + 2), Q(1.1, y, s * 6.3 - 2), Q(-1.1, y, s * 6.3 - 2)];
    loft(out, 'concrete', [ring(-2), ring(top + (detail > 1 ? 0.05 : 1.2))], CONCRETE_LIGHT, { cap: detail > 1 });
  }
}
/** The abutment under the south end, in the embankment. */
function abutment(out, detail) {
  if (detail === 0) return;
  const box = (d0, d1, y0, y1) => {
    const ring = (dy) => [at(S0 + d1, -12, dy), at(S0 + d0, -12, dy), at(S0 + d0, 12, dy), at(S0 + d1, 12, dy)];
    loft(out, 'concrete', [ring(y0), ring(y1)], CONCRETE_SHADE);
  };
  box(0.05, 4, -15, -3.3);
}

function build(out, detail) {
  girder(out, detail);
  road(out, detail);
  cables(out, detail);
  for (const dir of [-1, 1]) {
    tower(out, dir, detail);
    anchorage(out, dir, detail);
  }
  for (const [i, x] of PIERS.entries()) if (detail > 0 || i % 2 === 0) pier(out, x, detail);
  abutment(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['concrete', 'steel', 'road', 'paint'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
