/**
 * Baluarte Bridge (Puente Baluarte Bicentenario, 2008-2013): the cable-stayed bridge that carries the
 * Durango-Mazatlan motorway over the gorge of the Baluarte river, 403 m above the water.
 *
 * Drawn as it stands: a main span of 520 m between two concrete pylons, 169 and 157 m tall, whose legs
 * spread like a V under the road and lean together above it into twin shafts; 152 stays in two fans on each
 * side; a deck of green steel in the middle and of concrete beside the pylons; tall two-legged piers on both
 * slopes; the mouth of the tunnel at the eastern end; and the twin viaducts on hammerhead piers that take
 * the two carriageways on along the western slope.
 *
 * Frame: +X to Durango (east-north-east), +Z south-south-east, Y = 0 at 1,000 m above the sea. The road
 * climbs 5 % to the east. The main bridge is straight; the last 100 m in the west curve with the map.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
};
const OVER = ['concrete', 'road', 'steel'];

const CONCRETE = rgb('b6b4ab'),
  PALER = rgb('c4c2b9'),
  SHADED = rgb('8f8a80'),
  UNDER = rgb('7f7b73'),
  SHOTCRETE = rgb('beb9ad'),
  SHOTCRETE_DARK = rgb('b0aa9d'),
  EARTH = rgb('aba18c'),
  SCREE = rgb('9f957f');
const GREEN = rgb('4d6257'),
  GREEN_DARK = rgb('3b4b43'),
  STAY = rgb('d4d5d0'),
  RAIL = rgb('cf9f2c'),
  POLE = rgb('a3a7a8'),
  NOTCH = rgb('55524c');
const ASPHALT = rgb('6a6a6b'),
  LINE = rgb('dddbd2'),
  YELLOW = rgb('d2a535');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const lerp = (a, b, t) => a + (b - a) * t;
/** The value at `x` of a table of [x, value], ascending in x. */
function table(list, x) {
  let i = 1;
  while (i < list.length - 1 && list[i][0] < x) i++;
  const [a, b] = [list[i - 1], list[i]];
  return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
}

/** The middle of the bridge, and of the two viaducts west of it, from west to east, as mapped. */
export const MIDDLE = [[-630, -28.6], [-620, -23.6], [-600, -15], [-580, -8.3], [-560, -3.6], [-540, -0.6], [-515, 0], [420, 0], [440, 0.5], [460, 1.7], [480, 3.5], [501.5, 5.5]];
export const SOUTHERN = [[-916.9, -142.2], [-900, -142.2], [-880.9, -141.3], [-865.9, -139.7], [-850.3, -136.8], [-833.6, -132.5], [-818.3, -127.7], [-800.7, -121.4], [-782, -113.4], [-762.7, -103.7], [-742.6, -92.4], [-724.6, -81.3], [-693, -60.8], [-669, -45], [-648.3, -32.3], [-627.8, -21.6]];
export const NORTHERN = [[-914, -152.6], [-900, -152.2], [-884.8, -151.1], [-860.9, -148.2], [-835.2, -142.8], [-811.2, -135.8], [-788.3, -127], [-775, -121.2], [-763.8, -115.6], [-727, -95.2], [-679.8, -65.4], [-661.9, -53.5], [-642.9, -41.4], [-632.2, -35.6]];
/** Height of the road: 5 % on the bridge, easing on the viaducts to the ground in the west. */
export const deck = (x) => (x > -630 ? 119.5 + 0.05 * x : table([[-917, 82.35], [-790, 83.9], [-700, 85.6], [-630, 88]], x));

/** The point of a line at `x`, with the unit vector along it. */
function along(line, x) {
  let i = 1;
  while (i < line.length - 1 && line[i][0] < x) i++;
  const [a, b] = [line[i - 1], line[i]],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { x, z: table(line, x), d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
}
/** The point `u` metres along and `t` metres to the south of a place. */
const from = ({ x, z, d }, u, t) => [x + u * d[0] - t * d[1], z + u * d[1] + t * d[0]];

/** Cross-sections of a line: its own points and `extra` ones, each with a mitred normal. */
function sections(line, extra = [], x0 = line[0][0], x1 = line.at(-1)[0]) {
  const xs = [...new Set([...line.map(([x]) => x), ...extra, x0, x1])].filter((x) => x >= x0 && x <= x1).sort((a, b) => a - b);
  const pts = xs.map((x) => [x, table(line, x)]);
  return pts.map(([x, z], i) => {
    const e = [pts[Math.max(0, i - 1)], pts[i], pts[Math.min(pts.length - 1, i + 1)]];
    const unit = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    const p = i ? unit(e[0], e[1]) : unit(e[1], e[2]),
      q = i < pts.length - 1 ? unit(e[1], e[2]) : p;
    const m = [p[0] + q[0], p[1] + q[1]],
      l = Math.hypot(...m),
      k = 1 / ((m[0] * p[0] + m[1] * p[1]) / l);
    return { x, at: (t, h) => [x - (t * k * m[1]) / l, deck(x) + h, z + (t * k * m[0]) / l] };
  });
}
/** A band along the sections between the points [t, h] a (left) and b (right), looking east. */
function band(out, slot, list, a, b, color) {
  for (const [i, q] of list.slice(1).entries()) {
    const o = list[i];
    quad4(out, slot, o.at(...a), o.at(...b), q.at(...b), q.at(...a), color);
  }
}
/** A closed profile [[t, h]...] (counter-clockwise looking east, t to the right) pulled along the sections. */
function pull(out, slot, list, profile, color, colors = {}) {
  for (const [i, a] of profile.entries()) if (colors[i] !== null) band(out, slot, list, a, profile[(i + 1) % profile.length], colors[i] ?? color);
}

const HALF = 9.88,
  STEEL = 216,
  P5 = 260,
  P6 = -260;
/** The two-legged piers: place, height of the lowest visible foot, number of cross-beams. */
const PIERS = [[452, 116], [388, 95], [315, 80], [-322, 29], [-384, 13], [-456, 39], [-526, 48], [-588, 50]];
const LAST = -627;

/** Slab, girders, lanes, barrier and railings of one deck. */
function lanes(out, list, middle, detail, [h0, h1] = [3.65, 3.55]) {
  if (detail < 2) return;
  const line = (t, w, color) => band(out, 'road', list, [t - w, 0.03], [t + w, 0.03], color);
  line(middle - h0, 0.09, middle < 0 ? LINE : YELLOW);
  line(middle + h1, 0.09, middle < 0 ? YELLOW : LINE);
  if (detail === 2) return line(middle, 0.09, LINE);
  // Broken line between the two lanes.
  for (const [i, q] of list.slice(1).entries()) {
    const o = list[i],
      [a, b] = [o.at(middle, 0.03), q.at(middle, 0.03)],
      l = Math.hypot(b[0] - a[0], b[2] - a[2]),
      n = Math.max(1, Math.round(l / 12));
    const [nx, nz] = [(-(b[2] - a[2]) / l) * 0.09, ((b[0] - a[0]) / l) * 0.09];
    for (const k of range(n)) {
      const p = (f) => a.map((v, j) => lerp(v, b[j], f));
      const [c, d] = [p((k + 0.2) / n), p((k + 0.62) / n)];
      quad4(out, 'road', [c[0] - nx, c[1], c[2] - nz], [c[0] + nx, c[1], c[2] + nz], [d[0] + nx, d[1], d[2] + nz], [d[0] - nx, d[1], d[2] - nz], LINE);
    }
  }
}
/** A yellow railing `t` metres from the middle, on a kerb. */
function railing(out, list, line, t, detail) {
  if (detail < 2) return;
  if (detail === 2) return pull(out, 'steel', list, [[t - 0.06, 0.45], [t + 0.06, 0.45], [t + 0.06, 0.95], [t - 0.06, 0.95]], RAIL);
  for (const [h, w] of [[0.55, 0.05], [0.95, 0.07]]) pull(out, 'steel', list, [[t - 0.05, h], [t + 0.05, h], [t + 0.05, h + 2 * w], [t - 0.05, h + 2 * w]], RAIL);
  const [x0, x1] = [list[0].x, list.at(-1).x],
    n = Math.round((x1 - x0) / 3);
  for (const i of range(n)) {
    const x = lerp(x0, x1, (i + 0.5) / n),
      p = along(line, x),
      [a, b] = from(p, 0, t),
      y = deck(x);
    if (Math.abs(Math.abs(x) - 260) < 3) continue;
    for (const s of [-1, 1]) quad4(out, 'steel', [a - 0.06 * s, y + 0.2, b + 0.02], [a + 0.06 * s, y + 0.2, b + 0.02], [a + 0.06 * s, y + 1.06, b + 0.02], [a - 0.06 * s, y + 1.06, b + 0.02], RAIL);
  }
}

function mainDeck(out, detail) {
  const all = sections(MIDDLE, [-STEEL, STEEL]);
  const parts = [[-630, -STEEL, false], [-STEEL, STEEL, true], [STEEL, 501.5, false]];
  if (detail === 0) {
    const list = sections([MIDDLE[0], MIDDLE[2], MIDDLE[4], [-515, 0], [440, 0.5], MIDDLE.at(-1)], [-STEEL, STEEL]);
    band(out, 'road', list, [-HALF, 0.4], [HALF, 0.4], ASPHALT);
    for (const [x0, x1, steel] of parts) {
      const l = list.filter((s) => s.x >= x0 && s.x <= x1);
      band(out, steel ? 'steel' : 'concrete', l, [HALF, 0.4], [HALF * 0.8, -2.7], steel ? GREEN : CONCRETE);
      band(out, steel ? 'steel' : 'concrete', l, [-HALF * 0.8, -2.7], [-HALF, 0.4], steel ? GREEN : CONCRETE);
      band(out, 'concrete', l, [HALF * 0.8, -2.7], [-HALF * 0.8, -2.7], UNDER);
    }
    return;
  }
  band(out, 'road', all, [-9, 0], [9, 0], ASPHALT);
  for (const [x0, x1, steel] of parts) {
    const l = all.filter((s) => s.x >= x0 && s.x <= x1);
    for (const s of [-1, 1]) {
      const m = (list) => (s > 0 ? list : list.map(([t, h]) => [-t, h]).reverse());
      if (detail === 1) {
        pull(out, 'concrete', l, m([[9, 0], [9, 0.9], [HALF, 0.9], [HALF, -0.5]]), PALER);
        pull(out, steel ? 'steel' : 'concrete', l, m([[HALF, -0.5], [9.1, -2.75], [6.4, -2.75], [6.4, -0.4]]), steel ? GREEN : CONCRETE);
        continue;
      }
      // Kerb and edge of the slab.
      pull(out, 'concrete', l, m([[8.75, 0], [8.8, 0.32], [HALF, 0.32], [HALF, -0.42], [6, -0.42]]), PALER);
      if (steel) {
        // Steel girder: web, lower flange, and a stiffener's shade line under the slab.
        pull(out, 'steel', l, m([[9.35, -0.42], [9.35, -2.55], [9.65, -2.55], [9.65, -2.75], [8.75, -2.75], [8.75, -2.55], [9.05, -2.55], [9.05, -0.42]]), GREEN);
      } else {
        pull(out, 'concrete', l, m([[9.35, -0.42], [9.0, -2.75], [6.3, -2.75], [6.0, -0.42]]), CONCRETE, { 1: SHADED });
      }
      railing(out, l, MIDDLE, s * 9.15, detail);
    }
    band(out, 'concrete', l, [HALF - 0.6, -0.41], [0.6 - HALF, -0.41], UNDER);
    if (detail === 1) continue;
    // The barrier between the carriageways.
    pull(out, 'concrete', l, [[0.32, 0], [0.14, 0.85], [-0.14, 0.85], [-0.32, 0]], PALER);
  }
  for (const m of [-4.45, 4.45]) lanes(out, all, m, detail, m < 0 ? [3.75, 3.45] : [3.45, 3.75]);
  if (detail < 2) return;
  // Cross-girders under the slab: every 4 m in steel, 8 m apart in concrete.
  const step = detail === 3 ? 4 : 12;
  for (const i of range(Math.round((2 * STEEL) / step) + 1)) {
    const x = -STEEL + i * step,
      y = deck(x);
    quad4(out, 'steel', [x, y - 0.42, -9.05], [x, y - 0.42, 9.05], [x, y - 2.3, 9.05], [x, y - 2.3, -9.05], GREEN_DARK);
    quad4(out, 'steel', [x, y - 0.42, 9.05], [x, y - 0.42, -9.05], [x, y - 2.3, -9.05], [x, y - 2.3, 9.05], GREEN_DARK);
    if (detail === 3) for (const s of [-1, 1]) abox(out, 'steel', [x - 0.03, y - 2.55, s > 0 ? 9.35 : -9.55], [x + 0.03, y - 0.44, s > 0 ? 9.55 : -9.35], GREEN);
  }
  for (const [x0, x1] of [[-508, -STEEL - 4], [STEEL + 4, 436]]) {
    const n = Math.round((x1 - x0) / (detail === 3 ? 8 : 24));
    for (const i of range(n + 1)) {
      const x = lerp(x0, x1, i / n),
        y = deck(x);
      abox(out, 'concrete', [x - 0.2, y - 2.1, -6.1], [x + 0.2, y - 0.42, 6.1], SHADED);
    }
  }
  for (const x of [-STEEL, STEEL]) abox(out, 'concrete', [x + (x > 0 ? 0 : -1.2), deck(x) - 2.8, -9.4], [x + (x > 0 ? 1.2 : 0), deck(x) - 0.44, 9.4], CONCRETE);
}

/** One of the twin viaducts: slab on four beams, kerbs and railings. */
function viaduct(out, line, middle, detail) {
  const list = detail === 0 ? sections(line.filter((_, i) => i % 5 === 0 || i === line.length - 1)) : sections(line);
  const w = 4.95;
  if (detail < 2) {
    pull(out, 'concrete', list, [[-w, 0.3], [w, 0.3], [w, -0.6], [w - 0.9, -2.2], [0.9 - w, -2.2], [-w, -0.6]], PALER, { 0: null, 2: CONCRETE, 3: UNDER, 4: CONCRETE });
    band(out, 'road', list, [-w, 0.3], [w, 0.3], ASPHALT);
    return;
  }
  band(out, 'road', list, [-4.35, 0], [4.35, 0], ASPHALT);
  for (const s of [-1, 1]) {
    const m = (p) => (s > 0 ? p : p.map(([t, h]) => [-t, h]).reverse());
    pull(out, 'concrete', list, m([[4.3, 0], [4.35, 0.32], [w, 0.32], [w, -0.4], [4, -0.4]]), PALER);
    railing(out, list, line, s * 4.65, detail);
  }
  if (detail === 2) pull(out, 'concrete', list, [[4.1, -0.4], [4.1, -2.1], [-4.1, -2.1], [-4.1, -0.4]], CONCRETE, { 1: UNDER });
  else {
    band(out, 'concrete', list, [4.4, -0.39], [-4.4, -0.39], UNDER);
    for (const t of [-3.7, -1.25, 1.25, 3.7]) pull(out, 'concrete', list, [[t + 0.14, -0.4], [t + 0.14, -1.65], [t + 0.36, -1.75], [t + 0.36, -2.1], [t - 0.36, -2.1], [t - 0.36, -1.75], [t - 0.14, -1.65], [t - 0.14, -0.4]], CONCRETE, { 3: SHADED });
  }
  lanes(out, list, middle * 0.01, detail, middle < 0 ? [3.65, 3.55] : [3.55, 3.65]);
}

/** Quads between two rings of the same number of points, the lower one first; rings run counter-clockwise seen from above. */
function wall(out, slot, low, high, color) {
  for (const [i, p] of low.entries()) {
    const j = (i + 1) % low.length;
    quad4(out, slot, p, low[j], high[j], high[i], color);
  }
}
const lift = (color, i) => color.map((v) => v * [1, 0.965, 1.015, 0.98, 0.955][i % 5]);

/** A leg of a pylon on side `s`, through stations [height, inner z, outer z, half length in x]. */
function leg(out, x0, y0, s, stations, detail, step) {
  const ring = ([h, a, b, u]) => {
    const [n, f] = s > 0 ? [a, b] : [-b, -a];
    return [[x0 - u, y0 + h, f], [x0 + u, y0 + h, f], [x0 + u, y0 + h, n], [x0 - u, y0 + h, n]];
  };
  let k = 0;
  for (const [i, q] of stations.slice(1).entries()) {
    const o = stations[i],
      n = detail === 3 ? Math.max(1, Math.round((q[0] - o[0]) / step)) : 1;
    const mix = (f) => o.map((v, j) => lerp(v, q[j], f));
    for (const m of range(n)) wall(out, 'concrete', ring(mix(m / n)), ring(mix((m + 1) / n)), detail === 3 ? lift(CONCRETE, k++) : CONCRETE);
  }
}

const TOP = 101.26,
  KNEE = 42;

function pylon(out, x, foot, solid, detail) {
  const y = deck(x);
  const base = foot - 7 - y;
  if (detail === 0) {
    const r = (h, z, u) => [[x - u, y + h, z], [x + u, y + h, z], [x + u, y + h, -z], [x - u, y + h, -z]];
    wall(out, 'concrete', r(base, 9, 4.2), r(solid, 9.4, 3.9), CONCRETE);
    for (const s of [-1, 1]) leg(out, x, y, s, [[solid, 0, 9.4, 3.9], [0, 10.4, 14, 2.75], [KNEE, 1.2, 4, 2.05]], 0);
    wall(out, 'concrete', r(KNEE, 4, 2.05), r(TOP, 4, 2.05), CONCRETE);
    fan(out, 'concrete', r(TOP, 4, 2.05), CONCRETE);
    return;
  }
  const r = (h, z, u) => [[x - u, y + h, z], [x + u, y + h, z], [x + u, y + h, -z], [x - u, y + h, -z]];
  const n = detail === 3 ? Math.round((solid - base) / 5) : 1;
  for (const i of range(n)) wall(out, 'concrete', r(lerp(base, solid, i / n), 9, lerp(4.35, 4, i / n)), r(lerp(base, solid, (i + 1) / n), 9, lerp(4.35, 4, (i + 1) / n)), lift(CONCRETE, i + 2));
  for (const s of [-1, 1]) {
    leg(out, x, y, s, [[solid, 0.4, 9, 4], [-3, 10.2, 13.75, 2.9], [0.5, 10.4, 13.9, 2.75], [KNEE, 1.5, 4, 2.05], [97.6, 1.5, 4, 2.05]], detail, 4.6);
    // The slanting top of a shaft, high on the outside.
    const [a, b] = [1.5 * s, 4 * s];
    const q = [[x - 2.05, y + 97.6, b], [x + 2.05, y + 97.6, b], [x + 2.05, y + TOP, b], [x - 2.05, y + TOP, b]];
    quad4(out, 'concrete', ...(s > 0 ? q : q.slice().reverse()), PALER);
    const t = [[x - 2.05, y + 97.6, a], [x + 2.05, y + 97.6, a], [x + 2.05, y + TOP, b], [x - 2.05, y + TOP, b]];
    quad4(out, 'concrete', ...(s > 0 ? t.slice().reverse() : t), SHADED);
    for (const u of [-2.05, 2.05]) {
      const c = [[x + u, y + 97.6, a], [x + u, y + 97.6, b], [x + u, y + TOP, b]];
      tri(out, 'concrete', ...(u * s > 0 ? c.reverse() : c), PALER);
    }
  }
  // The floor of the V, the beam under the road, and the pieces that tie the shafts together.
  quad4(out, 'concrete', [x - 3.99, y + solid + 0.02, 0.5], [x + 3.99, y + solid + 0.02, 0.5], [x + 3.99, y + solid + 0.02, -0.5], [x - 3.99, y + solid + 0.02, -0.5], SHADED);
  abox(out, 'concrete', [x - 2.3, y - 5.43, -11.2], [x + 2.3, y - 2.78, 11.2], CONCRETE, { bottom: true });
  const tie = (h0, h1, rise) => {
    // A block between the shafts with a round soffit.
    const z = 1.52,
      u = 1.85,
      k = detail === 3 ? 6 : 2;
    const arc = range(k + 1).map((i) => {
      const a = (i / k) * Math.PI;
      return [z * Math.cos(a), h0 + rise * Math.sin(a)];
    });
    for (const s of [-1, 1]) {
      const face = arc.map(([w, h]) => [x + s * u, y + h, w]);
      const top = [[x + s * u, y + h1, -z], [x + s * u, y + h1, z]];
      for (const i of range(k)) {
        const m = (i + 0.5) / k < 0.5 ? top[1] : top[0];
        const t = [face[i], face[i + 1], m];
        tri(out, 'concrete', ...(s > 0 ? t.slice().reverse() : t), CONCRETE);
      }
      const t = [face[k / 2], top[0], top[1]];
      tri(out, 'concrete', ...(s > 0 ? t.slice().reverse() : t), CONCRETE);
    }
    for (const i of range(k)) quad4(out, 'concrete', [x - u, y + arc[i][1], arc[i][0]], [x + u, y + arc[i][1], arc[i][0]], [x + u, y + arc[i + 1][1], arc[i + 1][0]], [x - u, y + arc[i + 1][1], arc[i + 1][0]], SHADED);
    quad4(out, 'concrete', [x - u, y + h1, z], [x + u, y + h1, z], [x + u, y + h1, -z], [x - u, y + h1, -z], PALER);
  };
  tie(41.2, 47.5, 1.5);
  tie(91, 95.4, 1.5);
}

/** Ends of the stays: distance from the pylon on the road and height on the shaft. */
const STAYS = range(19).map((i) => ({ main: 21 + i * 12.55, side: 17 + i * 11.4, high: 47 + (i / 18) * 48 }));
const NINE = [0, 3, 6, 9, 12, 15, 18];

function stays(out, detail) {
  const list = detail === 0 ? [0, 6, 12, 18] : detail === 1 ? range(10).map((i) => i * 2) : range(19);
  const radius = [0.34, 0.24, 0.16, 0.115][detail];
  for (const x of [P5, P6]) for (const z of [-1, 1]) for (const way of [-1, 1]) for (const i of list) {
    const inward = way * x < 0;
    const { main, side, high } = STAYS[i];
    const X = x + way * (inward ? main : side),
      y = deck(x);
    const m = table(MIDDLE, X);
    const foot = [X, deck(X) + 0.3, m + z * 9.62],
      head = [x + way * 2, y + high, z * 2.75];
    limb(out, 'steel', foot, head, radius, radius, detail === 3 ? 5 : 3, STAY, detail < 2 ? 3 : 0);
    if (detail < 2) continue;
    const [w, h] = [0.32, 0.75],
      f = x + way * 2.07;
    const q = [[f, y + high - h, z * 2.75 - w], [f, y + high - h, z * 2.75 + w], [f, y + high + h, z * 2.75 + w], [f, y + high + h, z * 2.75 - w]];
    quad4(out, 'concrete', ...(way > 0 ? q.reverse() : q), NOTCH);
    if (detail < 3) continue;
    // The steel sleeve over the anchorage.
    const p = (t) => foot.map((v, k) => lerp(v, head[k], t)),
      l = Math.hypot(head[0] - foot[0], head[1] - foot[1], head[2] - foot[2]);
    limb(out, 'steel', foot, p(3.2 / l), 0.24, 0.2, 5, POLE, 2);
  }
}

/** A pier of two concrete legs with cross-beams, square to the road. */
function frame(out, x, foot, detail, { cap = false } = {}) {
  const p = along(MIDDLE, x),
    top = deck(x) - 2.72 - (cap ? 1.7 : 0);
  const box = (u, t0, t1, y0, y1, color, taper = 0) => {
    const c = (k) => [[-u - k, t1], [u + k, t1], [u + k, t0], [-u - k, t0]].map(([a, b]) => from(p, a, b));
    const at = (y, k) => c(k).map(([a, b]) => [a, y, b]);
    const n = detail === 3 && y1 - y0 > 9 ? Math.round((y1 - y0) / 5.8) : 1;
    for (const i of range(n)) wall(out, 'concrete', at(lerp(y0, y1, i / n), taper * (1 - i / n)), at(lerp(y0, y1, (i + 1) / n), taper * (1 - (i + 1) / n)), n > 1 ? lift(color, i) : color);
    return at;
  };
  for (const s of [-1, 1]) {
    const [t0, t1] = s > 0 ? [6.7, 9.75] : [-9.75, -6.7];
    const at = box(2.1, t0, t1, foot, top, CONCRETE, 0.5);
    fan(out, 'concrete', at(top, 0), SHADED);
    fan(out, 'concrete', at(foot, 0.5).reverse(), SHADED);
  }
  if (detail === 0) return;
  const deep = 3.4;
  const beam = (y) => {
    const at = box(1.45, -6.72, 6.72, y - deep, y, PALER);
    fan(out, 'concrete', at(y, 0), PALER);
    fan(out, 'concrete', at(y - deep, 0).reverse(), SHADED);
  };
  for (let y = top - 13.4; y > foot + 8; y -= 17) beam(y);
  if (cap) {
    const at = box(1.9, -10.1, 10.1, top, top + 1.7, PALER);
    fan(out, 'concrete', at(top + 1.7, 0), PALER);
    fan(out, 'concrete', at(top, 0).reverse(), SHADED);
  }
}

/** A hammerhead pier of a viaduct. */
function hammer(out, line, x, foot, detail) {
  const p = along(line, x),
    top = deck(x) - 2.1;
  const at = (y, u, t) => [[-u, t], [u, t], [u, -t], [-u, -t]].map(([a, b]) => {
    const [i, j] = from(p, a, b);
    return [i, y, j];
  });
  const n = detail === 3 ? Math.max(1, Math.round((top - 2.4 - foot) / 5)) : 1;
  for (const i of range(n)) wall(out, 'concrete', at(lerp(foot, top - 2.4, i / n), 1.15, 2.3), at(lerp(foot, top - 2.4, (i + 1) / n), 1.15, 2.3), detail === 3 ? lift(CONCRETE, i) : CONCRETE);
  if (detail === 0) {
    fan(out, 'concrete', at(top - 2.4, 1.15, 2.3), SHADED);
    fan(out, 'concrete', at(foot, 1.15, 2.3).reverse(), SHADED);
    return;
  }
  wall(out, 'concrete', at(top - 2.4, 1.15, 2.3), at(top - 1.2, 1.15, 4.7), CONCRETE);
  wall(out, 'concrete', at(top - 1.2, 1.15, 4.7), at(top, 1.15, 4.7), PALER);
  fan(out, 'concrete', at(top, 1.15, 4.7), PALER);
  if (detail < 3) return;
  for (const s of [-1, 1]) {
    const q = (y) => [[-1.15, s > 0 ? 4.7 : -4.25], [1.15, s > 0 ? 4.7 : -4.25], [1.15, s > 0 ? 4.25 : -4.7], [-1.15, s > 0 ? 4.25 : -4.7]].map(([a, b]) => {
      const [i, j] = from(p, a, b);
      return [i, y, j];
    });
    wall(out, 'concrete', q(top), q(top + 0.9), PALER);
    fan(out, 'concrete', q(top + 0.9), PALER);
  }
}
const HAMMERS = [[SOUTHERN, [[-668, 49], [-707, 47], [-747, 51], [-787, 54], [-828, 58], [-866, 70]]], [NORTHERN, [[-668, 57], [-707, 55], [-747, 58], [-787, 63], [-828, 68], [-863, 76]]]];

/** Height of the hill where the apron over the tunnel meets it, 31 m behind the mouth, by z. */
const HILL = [[-27, 171], [-24, 170.8], [-16, 168.9], [-8, 167.2], [0, 165.9], [8, 166.9], [16, 166.6], [24, 168.6], [30, 170]];
/** The mouth of the tunnel in its face of sprayed concrete, and the rough apron over its first metres. */
function tunnel(out, detail) {
  const x = 503,
    y = deck(501.5),
    c = 5.5,
    R = 10.3,
    spring = 1.6,
    rise = 6.2;
  const steps = [2, 4, 7, 12][detail];
  const arc = (r, h) => range(2 * steps + 1).map((i) => {
    const a = (i / (2 * steps)) * Math.PI;
    return [c + r * Math.cos(a), y + spring + h * Math.sin(a)];
  });
  const hole = [[c + R, y - 2.5], ...arc(R, rise), [c - R, y - 2.5]];
  // The face: a rough outline a little above the hill, walked in step with the opening.
  const crest = [[30, 147], [24, 153.4], [15, 156], [5.5, 156.7], [-5, 157.4], [-14, 157.8], [-20, 155.6], [-27, 148]];
  const outer = hole.map(([z, h], i) => {
    const f = i / (hole.length - 1);
    if (f === 0) return [30, y - 2.5];
    if (f === 1) return [-27, y - 2.5];
    const k = ((f - 1 / (hole.length - 1)) / (1 - 2 / (hole.length - 1))) * (crest.length - 1),
      j = Math.min(crest.length - 2, Math.floor(k));
    return [lerp(crest[j][0], crest[j + 1][0], k - j), lerp(crest[j][1], crest[j + 1][1], k - j)];
  });
  for (const i of range(hole.length - 1)) {
    const [a, b, d, e] = [hole[i], hole[i + 1], outer[i + 1], outer[i]].map(([z, h]) => [x, h, z]);
    quad4(out, 'concrete', a, e, d, b, i % 3 === 1 && detail > 1 ? SHOTCRETE_DARK : SHOTCRETE);
    // The apron that runs back from its top to the hill, over the lining, and the lining itself.
    const hill = (p) => [x + 31, table(HILL, p[2]), p[2]],
      back = (p) => [x + (detail > 1 ? 27 : 2.6), p[1], p[2] - (detail > 1 ? 1.2 : 0)];
    if (i && i < hole.length - 2) for (const t of [[e, hill(e), d], [hill(e), hill(d), d]]) tri(out, 'concrete', ...t, i % 4 === 1 && detail > 1 ? SCREE : EARTH);
    quad4(out, 'concrete', b, back(b), back(a), a, SHADED);
  }
  // The apron's sides, down into the hill.
  for (const [z, h, s] of [[30, 147, 1], [-27, 148, -1]]) {
    const q = [[x, h, z], [x, h - 8, z], [x + 31, table(HILL, z) - 9, z], [x + 31, table(HILL, z), z]];
    quad4(out, 'concrete', ...(s > 0 ? q : q.reverse()), EARTH);
  }
  if (detail < 3) quad4(out, 'concrete', [x + 2.5, y - 0.4, c + R], [x + 2.5, y + 7.7, c + R], [x + 2.5, y + 7.7, c - R], [x + 2.5, y - 0.4, c - R], NOTCH);
  if (detail === 0) return;
  // The collar of the lining.
  const rim = arc(R + 0.7, rise + 0.7);
  const inner = arc(R, rise);
  if (detail > 1) for (const i of range(2 * steps)) {
    const f = (p, u) => [x - u, p[1], p[0]];
    quad4(out, 'concrete', f(inner[i], 0.35), f(rim[i], 0.35), f(rim[i + 1], 0.35), f(inner[i + 1], 0.35), PALER);
    quad4(out, 'concrete', f(rim[i], 0.35), f(rim[i], 0), f(rim[i + 1], 0), f(rim[i + 1], 0.35), PALER);
    quad4(out, 'concrete', f(inner[i], 0), f(inner[i], 0.35), f(inner[i + 1], 0.35), f(inner[i + 1], 0), SHADED);
  }
}

function build(out, detail) {
  mainDeck(out, detail);
  viaduct(out, SOUTHERN, 1, detail);
  viaduct(out, NORTHERN, -1, detail);
  pylon(out, P5, 68.8, -36.8, detail);
  pylon(out, P6, 62, -36.8, detail);
  for (const [x, foot] of PIERS) frame(out, x, foot, detail);
  frame(out, LAST, 28, detail, { cap: true });
  for (const [line, list] of HAMMERS) for (const [x, foot] of detail ? list : list.filter((_, i) => i % 2)) hammer(out, line, x, foot - 5, detail);
  stays(out, detail);
  tunnel(out, detail);
  // The eastern abutment.
  if (detail) {
    const p = along(MIDDLE, 494);
    const at = (y) => [[-1.6, 10.2], [1.6, 10.2], [1.6, -10.2], [-1.6, -10.2]].map(([a, b]) => from(p, a, b)).map(([a, b]) => [a, y, b]);
    wall(out, 'concrete', at(128), at(deck(494) - 0.45), CONCRETE);
  }
  if (detail < 2) return;
  // Lamps along the northern edge of the western half.
  for (const i of range(16)) {
    const x = -290 - i * 40,
      line = x > -630 ? MIDDLE : NORTHERN,
      p = along(line, x),
      t = x > -630 ? -9.5 : -4.75;
    const at = (b, h) => {
      const [a, c] = from(p, 0, b);
      return [a, deck(x) + h, c];
    };
    limb(out, 'steel', at(t, 0.3), at(t, 10.5), 0.11, 0.07, detail === 3 ? 5 : 3, POLE, 0);
    limb(out, 'steel', at(t, 10.4), at(t + 2, 10.9), 0.07, 0.07, 3, POLE, 0);
    if (detail === 3) limb(out, 'steel', at(t + 1.5, 10.78), at(t + 2.3, 10.95), 0.17, 0.12, 4, PALER, 3);
  }
}

const skyline = (out) => build(out, 0);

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

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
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

