/**
 * Aleppo International Stadium as photographs of 2005 to 2010 show it: an oval bowl with three stands of
 * pale blue seats under a full concrete roof ring. 78 thin fins carry the curved roof shell outside, an
 * orange edge and a rail of lamps run around the opening. X follows the long axis of the field to the
 * south-south-east, +Z points to the west side. The two ovals are fitted to OpenStreetMap ways 447489898
 * and 447489900; heights come from cameras fitted to the field lines of two photographs. Y = 0 is the field.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  shell: { graph: 'concrete_panel', slot: 'roof', roughness: 0.9, metallic: 0 },
  seats: { graph: 'metal_painted', slot: 'trim', roughness: 0.7, metallic: 0.02 },
  paint: { graph: 'stucco', slot: 'trim', roughness: 0.8, metallic: 0 },
  ground: {
    localRef: 'palette:#ffffff',
    name: 'track and grass',
    slot: 'foundation',
    roughness: 0.95,
    metallic: 0,
  },
  window: {
    localRef: 'palette:#ffffff',
    name: 'dark openings',
    slot: 'window',
    roughness: 0.6,
    metallic: 0.03,
  },
};
const concrete = rgb('b7b9b2'),
  fin = rgb('c8c9c2'),
  roofing = rgb('a9ada8'),
  beige = rgb('b9ad92'),
  deck = rgb('9da09c'),
  dark = rgb('2b2f33'),
  soffit = rgb('6d6f70'),
  rib = rgb('84888a'),
  orange = rgb('dba066'),
  seatA = rgb('6ea6c6'),
  seatB = rgb('82b5d1'),
  blue = rgb('8fb1c4'),
  stair = rgb('80603f'),
  yellow = rgb('d3aa49'),
  apron = rgb('8aa9ba'),
  track = rgb('a4574a'),
  grassA = rgb('5c8a3b'),
  grassB = rgb('6c9a47'),
  white = rgb('e6e6df'),
  lamp = rgb('3a3d40'),
  steel = rgb('a9b9c2');

const BAYS = 78;
const BASE = -6;
const CENTER = [0.9, -0.5];
/** Half axes and exponent of the oval at s: 0 is the roof opening, 1 the outer tips of the fins. */
const oval = (s) => (s < 0 ? [100.1 + 30 * s, 71.2 + 46 * s, 2.38] : [100.1 + 45.2 * s, 71.2 + 44.1 * s, 2.38 - 0.17 * s]);
const curve = (s, t) => {
  const [a, b, n] = oval(s),
    c = Math.cos(t),
    d = Math.sin(t);
  return [CENTER[0] + a * Math.sign(c) * Math.abs(c) ** (2 / n), CENTER[1] + b * Math.sign(d) * Math.abs(d) ** (2 / n)];
};
// Parameters of 78 equal steps along the middle oval, so the bays keep one width.
const steps = (() => {
  const m = 7200,
    pts = Array.from({ length: m + 1 }, (_, i) => curve(0.6, (2 * Math.PI * i) / m));
  const len = [0];
  for (let i = 0; i < m; i++) len.push(len[i] + Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]));
  const out = [];
  for (let k = 0, i = 0; k < BAYS * 2; k++) {
    const goal = (len[m] * k) / (BAYS * 2);
    while (len[i + 1] < goal) i++;
    out.push((2 * Math.PI * (i + (goal - len[i]) / (len[i + 1] - len[i]))) / m);
  }
  return out;
})();
/** Plan outline of an oval, for the ground opening and the fit to the map. */
export const outline = (s, count = 40) =>
  Array.from({ length: count }, (_, i) => curve(s, (2 * Math.PI * i) / count).map((v) => +v.toFixed(2)));
/** Point at half-bay k (0 to 155) of the oval s and height y. */
const at = (s, k, y) => {
  const n = BAYS * 2,
    i = Math.floor(k),
    f = k - i,
    a = steps[((i % n) + n) % n],
    b = steps[(((i + 1) % n) + n) % n];
  const [x, z] = curve(s, a + f * (b < a ? b + 2 * Math.PI - a : b - a));
  return [x, y, z];
};

/** Ring surface from (s0, y0) to (s1, y1) every `step` half-bays; it faces inward and up, or outward and down. */
function ring(out, slot, step, s0, y0, s1, y1, color, away = false, from = 0, to = BAYS * 2) {
  for (let k = from; k < to; k += step) {
    const e = Math.min(k + step, to);
    const q = [at(s0, k, y0), at(s0, e, y0), at(s1, e, y1), at(s1, k, y1)];
    quad4(out, slot, ...(away ? q.reverse() : q), color);
  }
}

const SHELL = [
  [0, 38.1],
  [0.2, 37.3],
  [0.4, 35.9],
  [0.6, 33.6],
  [0.76, 30.6],
  [0.88, 27],
  [0.955, 22.9],
];
const FIN = [
  [0, 38.3],
  [0.2, 38.1],
  [0.4, 37.3],
  [0.61, 35.3],
  [0.78, 32.5],
  [0.9, 29],
  [0.97, 25.2],
  [1, 20.3],
];
function roof(out, detail) {
  const step = detail > 0 ? 2 : 6;
  const fine = detail > 1.5;
  const line = fine ? SHELL : detail > 0 ? [0, 2, 4, 6].map((i) => SHELL[i]) : [SHELL[0], SHELL[3], SHELL[6]];
  for (let i = 0; i + 1 < line.length; i++) ring(out, 'shell', step, ...line[i], ...line[i + 1], roofing, false);
  if (detail > 0) ring(out, 'concrete', step, 0.955, 22.1, 0.955, 22.9, concrete, true);
  // The skyline's coarse shell runs lower there, so its underside does too.
  const under = detail > 0 ? 30.2 : 29.4;
  ring(out, 'concrete', step, 0.72, under, 0.955, detail > 0 ? 22.1 : 22.9, dark, true);
  ring(out, 'concrete', step, 0, 36.5, 0.72, under, soffit, true);
  ring(out, 'paint', step, 0, 36.5, 0, 38.1, orange);
  if (detail < 1) return;
  // Fins stand on every bay line: a low rib over the shell and a pointed blade below the eave.
  const top = fine ? [FIN[0], FIN[2], FIN[3], FIN[4], FIN[5], FIN[6], FIN[7]] : detail > 1 ? [FIN[0], FIN[2], FIN[4], FIN[6], FIN[7]] : [FIN[1], [0.82, 31.9], FIN[7]];
  const low = fine ? [SHELL[0], SHELL[2], SHELL[3], SHELL[4], SHELL[5], SHELL[6]] : detail > 1 ? [SHELL[0], SHELL[2], SHELL[4], SHELL[6]] : [SHELL[1], SHELL[4], SHELL[6]];
  const blade = detail > 1 ? [[1, 20.3], [0.9, 18.3], [0.77, 16.6], [0.77, 20], [0.955, 22.4]] : [[1, 20.3], [0.77, 16.6], [0.955, 22.6]];
  for (let b = 0; b < BAYS; b++) {
    const k = b * 2;
    const p = at(0.2, k, 0),
      q = at(0.9, k, 0);
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]),
      w = 0.38,
      nx = (-(q[2] - p[2]) / l) * w,
      nz = ((q[0] - p[0]) / l) * w;
    const L = ([s, y], e) => {
      const c = at(s, k, y);
      return [c[0] + e * nx, y, c[2] + e * nz];
    };
    for (let i = 0; i + 1 < top.length; i++) {
      const a = top[i],
        c = top[i + 1],
        u = low[Math.min(i, low.length - 1)],
        v = low[Math.min(i + 1, low.length - 1)];
      quad4(out, 'concrete', L(a, -1), L(a, 1), L(c, 1), L(c, -1), fin);
      for (const e of [-1, 1]) {
        const s = u === v ? [L(a, e), L(c, e), L(u, e)] : [L(a, e), L(c, e), L(v, e), L(u, e)];
        fan(out, 'concrete', e < 0 ? s : [s[0], ...s.slice(1).reverse()], fin);
      }
    }
    for (const e of [-1, 1]) {
      const s = blade.map((v) => L(v, e));
      fan(out, 'concrete', e < 0 ? s : [s[0], ...s.slice(1).reverse()], fin);
    }
    for (let i = 0; i + 1 < (detail > 1 ? 3 : 2); i++) quad4(out, 'concrete', L(blade[i], -1), L(blade[i], 1), L(blade[i + 1], 1), L(blade[i + 1], -1), fin);
    if (detail > 1) {
      const [x, , z] = at(0.015, k, 0);
      abox(out, 'concrete', [x - 0.1, 38, z - 0.1], [x + 0.1, 41.6, z + 0.1], steel, { bottom: false });
    }
    if (fine) {
      // Beam under the inner roof.
      const m = (s, y, e) => {
        const c = at(s, k, y);
        return [c[0] + e * nx * 1.3, y, c[2] + e * nz * 1.3];
      };
      quad4(out, 'concrete', m(0.02, 35.9, 1), m(0.02, 35.9, -1), m(0.72, 29.7, -1), m(0.72, 29.7, 1), rib);
      for (const e of [-1, 1]) {
        const s = [m(0.02, 35.9, e), m(0.72, 29.7, e), m(0.72, 30.25, e), m(0.02, 36.35, e)];
        quad4(out, 'concrete', ...(e < 0 ? s : s.reverse()), rib);
      }
    }
  }
  // Rail of floodlights above the inner edge.
  const y = 41.6;
  if (fine) {
    ring(out, 'concrete', 2, 0.01, y, 0.01, y + 0.3, steel);
    ring(out, 'concrete', 2, 0.01, y + 0.3, 0.02, y + 0.3, steel);
    ring(out, 'concrete', 2, 0.02, y, 0.02, y + 0.3, steel, true);
    ring(out, 'concrete', 2, 0.01, y, 0.02, y, steel, true);
    for (let k = 0; k < BAYS * 2; k++) {
      const [x, , z] = at(0.014, k + 0.5, 0);
      abox(out, 'concrete', [x - 0.3, y + 0.3, z - 0.3], [x + 0.3, y + 0.85, z + 0.3], lamp);
    }
  } else {
    ring(out, 'concrete', 2, 0.01, y, 0.01, y + 0.7, lamp);
    ring(out, 'concrete', 2, 0.012, y, 0.012, y + 0.7, lamp, true);
  }
}

/** One stand: rows of seats in two blues, stairs with yellow edges, and an orange front. */
function stand(out, detail, s0, y0, s1, y1, rows) {
  const step = detail > 1 ? 2 : 6;
  const mix = (i, n) => [s0 + ((s1 - s0) * i) / n, y0 + ((y1 - y0) * i) / n];
  const n = detail > 1.5 ? rows : detail > 1 ? Math.floor(rows / 2) : 1;
  for (let i = 0; i < n; i++) ring(out, 'seats', step, ...mix(i, n), ...mix(i + 1, n), i % 2 ? seatB : seatA);
  if (detail < 1) return;
  for (let b = 0; b < BAYS; b += 3) {
    const k = b * 2 + (detail > 1 ? 2 : 0);
    const edged = detail > 1.5 || (detail > 1 && s0 < 0);
    // The slope of the oval changes at s = 0, so a stair across that line has a joint at the row there.
    const joints = [[s0, y0], [s1, y1]];
    if (s0 < 0 && n > 1) joints.splice(1, 0, mix(Math.floor((-s0 / (s1 - s0)) * n + 1e-6), n));
    const lift = detail > 1.5 ? 0.07 : 0.16;
    for (const [a, c, color] of edged ? [[-0.19, -0.1, yellow], [-0.1, 0.1, stair], [0.1, 0.19, yellow]] : [[-0.19, 0.19, stair]]) {
      const p = ([s, y], u) => {
        const v = at(s, k + u, y);
        return [v[0], y + lift, v[2]];
      };
      for (let j = 0; j + 1 < joints.length; j++) quad4(out, 'paint', p(joints[j], a), p(joints[j], c), p(joints[j + 1], c), p(joints[j + 1], a), color);
    }
  }
}
function stands(out, detail) {
  const step = detail > 1 ? 2 : 6;
  // Lower stand behind a low blue wall.
  if (detail > 0) ring(out, 'paint', step, -0.25, 0, -0.25, 1.4, blue);
  stand(out, detail, -0.25, 1.4, 0.2, 9.6, 9);
  if (detail > 0) {
    ring(out, 'concrete', step, 0.2, 9.6, 0.5, 9.6, deck);
    ring(out, 'concrete', step, 0.5, 9.6, 0.5, 17.2, dark);
  } else ring(out, 'concrete', step, 0.2, 9.6, 0.2, 13.4, dark);
  // Middle stand: orange front, seats, dark underside.
  if (detail > 1) ring(out, 'concrete', step, 0.13, 11.7, 0.5, 15.4, soffit, true);
  ring(out, 'paint', step, 0.13, 11.7, 0.13, 13.4, orange);
  stand(out, detail, 0.13, 12.9, 0.4, 17.7, 5);
  // Upper stand.
  if (detail > 1) ring(out, 'concrete', step, 0.34, 18, 0.72, 25.4, soffit, true);
  ring(out, 'paint', step, 0.34, 18, 0.34, 19.7, orange);
  stand(out, detail, 0.34, 19.2, 0.7, 27.4, 8);
  // Arcade under the roof: wide low openings between piers.
  ring(out, 'paint', step, 0.72, 27.4, 0.72, detail > 0 ? 30.4 : 29.5, detail > 1 ? blue : dark);
  if (detail > 1) {
    ring(out, 'concrete', 2, 0.7, 27.4, 0.72, 27.4, deck);
    for (let b = 0; b < BAYS; b++) {
      const k = b * 2,
        p = (u, y) => at(0.714, k + u, y);
      const w = 0.17;
      fan(out, 'window', [p(w, 27.5), p(2 - w, 27.5), p(2 - w, 29), p(1.6, 29.55), p(1, 29.75), p(0.4, 29.55), p(w, 29)], dark);
    }
    // Columns between the lower and the middle stand.
    for (let b = 0; b < BAYS; b++) {
      const [x, , z] = at(0.27, b * 2, 0);
      abox(out, 'concrete', [x - 0.35, 9.6, z - 0.35], [x + 0.35, 13.3, z + 0.35], blue, { bottom: false });
    }
    // Press boxes on the west side and the two tunnels at the ends of the west and east stands.
    const near = (deg) => {
      const t = (deg * Math.PI) / 180;
      let best = 0,
        d = 1e9;
      for (let k = 0; k < BAYS * 2; k++) {
        const [x, , z] = at(0.2, k, 0);
        const a = Math.abs(Math.atan2(Math.sin(Math.atan2(z, x) - t), Math.cos(Math.atan2(z, x) - t)));
        if (a < d) [best, d] = [k, a];
      }
      return best;
    };
    const [a, b] = [near(103), near(134)];
    ring(out, 'paint', 1, 0.21, 9.6, 0.21, 11.5, white, false, a, b);
    for (let k = a; k < b; k++) quad4(out, 'window', at(0.206, k + 0.12, 10.4), at(0.206, k + 0.88, 10.4), at(0.206, k + 0.88, 11.2), at(0.206, k + 0.12, 11.2), dark);
    for (const deg of [145, -146]) {
      const k = near(deg);
      const p = (s, u, y) => at(s, k + u, y);
      quad4(out, 'window', p(-0.262, -0.45, 0.05), p(-0.262, 0.45, 0.05), p(-0.262, 0.45, 3.2), p(-0.262, -0.45, 3.2), dark);
      for (const [u0, u1] of [[-0.6, -0.45], [0.45, 0.6]]) quad4(out, 'paint', p(-0.265, u0, 0.05), p(-0.265, u1, 0.05), p(-0.265, u1, 3.6), p(-0.265, u0, 3.6), blue);
      quad4(out, 'paint', p(-0.265, -0.45, 3.2), p(-0.265, 0.45, 3.2), p(-0.265, 0.45, 3.6), p(-0.265, -0.45, 3.6), blue);
      quad4(out, 'paint', p(-0.265, -0.6, 3.6), p(-0.265, 0.6, 3.6), p(-0.12, 0.6, 3.75), p(-0.12, -0.6, 3.75), blue);
      for (const e of [-1, 1]) {
        const q = [p(-0.265, e * 0.6, 0.05), p(-0.265, e * 0.6, 3.6), p(-0.12, e * 0.6, 3.75)];
        fan(out, 'paint', e > 0 ? q : q.reverse(), blue);
      }
    }
  }
}

/** Outside below the roof: beige bands, dark walls, paired columns and a deck on a tall base. */
function outside(out, detail) {
  const step = detail > 1 ? 2 : 6;
  if (detail < 1) {
    ring(out, 'window', step, 0.76, 9.9, 0.76, 27, dark, true);
    ring(out, 'concrete', step, 0.8, 17, 0.8, 19.2, beige, true);
    ring(out, 'concrete', step, 0.9, BASE, 0.9, 9.9, concrete, true);
    ring(out, 'concrete', step, 0.76, 9.9, 0.9, 9.9, deck);
    return;
  }
  ring(out, 'window', step, 0.72, 19.2, 0.72, 25.4, dark, true);
  ring(out, 'concrete', step, 0.72, 19.2, 0.8, 19.2, beige);
  ring(out, 'concrete', step, 0.8, 17, 0.8, 19.2, beige, true);
  ring(out, 'concrete', step, 0.76, 17, 0.8, 17, dark, true);
  ring(out, 'window', step, 0.76, 14.9, 0.76, 17, dark, true);
  ring(out, 'concrete', step, 0.76, 14.9, 0.84, 14.9, deck);
  ring(out, 'concrete', step, 0.84, 14.3, 0.84, 14.9, beige, true);
  ring(out, 'concrete', step, 0.78, 14.3, 0.84, 14.3, dark, true);
  ring(out, 'window', step, 0.78, 9.9, 0.78, 14.3, rgb('45494c'), true);
  ring(out, 'concrete', step, 0.78, 9.9, 0.9, 9.9, deck);
  ring(out, 'concrete', step, 0.9, 8.2, 0.9, 9.9, beige, true);
  ring(out, 'concrete', step, 0.84, 8.2, 0.9, 8.2, dark, true);
  ring(out, 'concrete', step, 0.84, BASE, 0.84, 8.2, concrete, true);
  if (detail <= 1) return;
  for (let b = 0; b < BAYS; b++) {
    const k = b * 2;
    // Pair of thin blue columns under each fin.
    for (const e of detail > 1.5 ? [-0.09, 0.09] : [0]) {
      const [x, , z] = at(0.82, k + e, 0);
      abox(out, 'concrete', [x - 0.16, 9.9, z - 0.16], [x + 0.16, 17.2, z + 0.16], blue, { bottom: false });
    }
    const p = (s, u, y) => at(s, k + u, y);
    quad4(out, 'window', p(0.844, 1.75, 3.4), p(0.844, 0.25, 3.4), p(0.844, 0.25, 7.6), p(0.844, 1.75, 7.6), dark);
  }
}

function field(out, detail) {
  // Red ground inside the wall, blue apron, eight-lane track with lines, striped grass.
  const n = detail > 1 ? 14 : 6;
  const oblong = (r) => {
    const pts = [];
    for (const s of [1, -1]) for (let i = 0; i <= n; i++) {
      const a = (s > 0 ? -Math.PI / 2 : Math.PI / 2) + (Math.PI * i) / n;
      pts.push([s * 42.2 + r * Math.cos(a), r * Math.sin(a)]);
    }
    return pts;
  };
  const step = detail > 1 ? 2 : 6;
  const wall = [];
  for (let k = 0; k < BAYS * 2; k += step) {
    const [x, , z] = at(-0.25, k, 0);
    wall.push([x, z]);
  }
  if (detail > 0) extrude(out, 'ground', wall, -0.4, 0, apron);
  else fan(out, 'ground', wall.map(([x, z]) => [x, 0, z]).reverse(), apron);
  extrude(out, 'ground', oblong(46.3), 0, 0.05, track);
  const stripes = detail > 1 ? 12 : detail > 0 ? 6 : 1;
  for (let i = 0; i < stripes; i++) {
    const a = -54.7 + (109.4 * i) / stripes,
      b = -54.7 + (109.4 * (i + 1)) / stripes;
    quad4(out, 'ground', [a, 0.1, 35.8], [b, 0.1, 35.8], [b, 0.1, -35.8], [a, 0.1, -35.8], i % 2 ? grassB : grassA);
  }
  if (detail <= 1) return;
  const flat = (x0, x1, z0, z1, y, color) => quad4(out, 'ground', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  const w = 0.12,
    y = 0.14;
  for (const z of [-34, 34]) flat(-52.5, 52.5, z - w, z + w, y, white);
  for (const x of [-52.5, 0, 52.5]) flat(x - w, x + w, -34, 34, y, white);
  for (const s of [-1, 1]) {
    const box = (d, h) => {
      const x = s * (52.5 - d);
      flat(x - w, x + w, -h, h, y, white);
      for (const z of [-h, h]) flat(Math.min(x, s * 52.5), Math.max(x, s * 52.5), z - w, z + w, y, white);
    };
    box(16.5, 20.16);
    box(5.5, 9.16);
    // Goals.
    for (const z of [-3.66, 3.66]) abox(out, 'concrete', [s * 52.5 - 0.06, 0.1, z - 0.06], [s * 52.5 + 0.06, 2.5, z + 0.06], white, { bottom: false });
    abox(out, 'concrete', [s * 52.5 - 0.06, 2.44, -3.72], [s * 52.5 + 0.06, 2.56, 3.72], white);
  }
  const loop = (pts, half, h, color) => {
    for (let i = 0; i < pts.length; i++) {
      const [a, b] = [pts[i], pts[(i + 1) % pts.length]];
      quad4(out, 'ground', [a[1][0], h, a[1][1]], [b[1][0], h, b[1][1]], [b[0][0], h, b[0][1]], [a[0][0], h, a[0][1]], color);
    }
  };
  const circle = Array.from({ length: 28 }, (_, i) => {
    const a = (2 * Math.PI * i) / 28;
    return [[(9.15 - w) * Math.cos(a), (9.15 - w) * Math.sin(a)], [(9.15 + w) * Math.cos(a), (9.15 + w) * Math.sin(a)]];
  });
  loop(circle, w, y, white);
  for (const r of [36.5, 38.94, 41.38, 43.82]) {
    const a = oblong(r - 0.06),
      b = oblong(r + 0.06);
    loop(a.map((p, i) => [p, b[i]]), 0.06, 0.085, white);
  }
  // Long-jump lanes and sand on the west and east aprons.
  for (const s of [-1, 1]) {
    flat(-20, 22, s * 52.4 - 0.7, s * 52.4 + 0.7, 0.05, track);
    flat(22, 31, s * 52.4 - 1.5, s * 52.4 + 1.5, 0.05, rgb('cdb27a'));
  }
}

function stadium(out, detail) {
  field(out, detail);
  stands(out, detail);
  outside(out, detail);
  roof(out, detail);
}
const OVER = ['concrete', 'shell', 'seats', 'paint', 'window', 'ground'];
export const buildMaster = layered(outward((out) => stadium(out, 2), { grade: BASE, bowl: true }), { over: OVER });
export const buildStreet = layered(
  outward((out) => stadium(out, 1.5), { grade: BASE, maxTriangles: 16000, bowl: true }),
  { over: OVER },
);
export const buildDistrict = layered(
  outward((out) => stadium(out, 1), { grade: BASE, maxTriangles: 4000, bowl: true }),
  { over: OVER },
);
export const buildSkyline = layered(
  outward((out) => stadium(out, 0), { grade: BASE, maxTriangles: 1000, bowl: true }),
  { over: OVER },
);
