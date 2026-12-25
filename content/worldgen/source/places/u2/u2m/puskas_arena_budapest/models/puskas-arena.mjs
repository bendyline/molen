/**
 * Puskás Aréna in metres, y = 0 on the plaza. Plan, roof opening and pitch follow the mapped outlines
 * in site-geometry.mjs. Heights, the skin's curve, pylons, stairs and roof edge were measured by
 * resection from open photographs (see reference-rights/open-review.md).
 */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { canopyOpening, stadiumOutline } from './site-geometry.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  mesh: { slot: 'trim', graph: 'metal_painted', metallic: 0.08, roughness: 0.78 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.2, roughness: 0.7 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.16, roughness: 0.66 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  turf: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.95 },
  seat: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.87 },
};

const stone = rgb('8d8d85');
const concrete = rgb('a9a89e');
const frame = rgb('b9b8ae');
const lattice = rgb('9a9a92');
const steps = rgb('c4c0b2');
const skinTones = ['959086', '918c82', '99948a', '938e84'].map(rgb);
const course = rgb('b3aea3');
const seam = rgb('6e6a61');
const tube = rgb('c3c2bc');
const edge = rgb('9d9e98');
const gutter = rgb('3c4347');
const roofTones = ['868b8d', '7f8587', '898e8f', '818789'].map(rgb);
const ribTone = rgb('c2c5c4');
const clearTones = ['b9c4c7', 'b2bec2', 'bcc6c9', 'b5c0c4'].map(rgb);
const soffit = rgb('4f5654');
const truss = rgb('7d8583');
const recess = rgb('343b3d');
const pane = rgb('49575c');
const boards = rgb('23272a');
const chalk = rgb('e9e7dc');
const turf = rgb('5f7f42');
const grasses = ['678a47', '5f8040'].map(rgb);
const seatTones = ['932b31', '8c262c', '993137', '87242a'].map(rgb);
const fascia = rgb('b03a3d');
const aisle = rgb('a7a49b');

const { PI, atan2, cos, hypot, max, min, sin } = Math;
const BASE = -6;
const PITCH = 3.55;
/** Bays round the oval, counted from the one behind the old tower towards the north end (+Z). */
const BAYS = 39;
/** Bays with an open stair, as mapped; the pylon places beside the tower carry plain piers only. */
const STAIRS = [2, 3, 4, 5, 14, 15, 16, 17, 21, 22, 23, 24, 34, 35, 36, 37];
const GATES = [0.5, BAYS - 0.5];
const TOWER_BAY = [-123.38, 10.29];

/** A smooth curve through [y, value] pairs that never swings past them. */
const table = (...rows) => {
  const slope = rows.slice(1).map(([y, v], i) => (v - rows[i][1]) / (y - rows[i][0]));
  const lean = rows.map((_, i) => {
    const [a, b] = [slope[i - 1], slope[i]];
    if (a === undefined || b === undefined) return a ?? b;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (y) => {
    if (y <= rows[0][0]) return rows[0][1];
    for (let i = 1; i < rows.length; i++) {
      const [[a, u], [b, v]] = [rows[i - 1], rows[i]];
      if (y > b) continue;
      const [w, t] = [b - a, (y - a) / (b - a)];
      const curve = u + (v - u) * t * t * (3 - 2 * t);
      return curve + w * t * (1 - t) * (lean[i - 1] * (1 - t) - lean[i] * t);
    }
    return rows.at(-1)[1];
  };
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const normal = ([a, b, c]) => cross(b.map((n, k) => n - a[k]), c.map((n, k) => n - a[k]));

/** Four corners as a quad, or as triangles where they do not lie flat, facing along `way`. */
function patch(out, slot, corners, tone, way) {
  const ring = corners.filter((p, i) => hypot(...p.map((v, k) => v - corners.at(i - 1)[k])) > 1e-3);
  if (ring.length < 3) return;
  const [a, b, c, d] = ring;
  const parts = (d ? [[a, b, c], [a, c, d]] : [ring]).filter((t) => hypot(...normal(t)) > 1e-4);
  const [m, n] = parts.map(normal);
  if (n && dot(m, n) > 0.99995 * hypot(...m) * hypot(...n)) {
    quad4(out, slot, ...(dot(m, way) < 0 ? [d, c, b, a] : ring), tone);
    return;
  }
  for (const t of parts) tri(out, slot, ...(dot(normal(t), way) < 0 ? [t[0], t[2], t[1]] : t), tone);
}

// ---- The oval. The mapped rings are smoothed by their first harmonics round the middle. ----
const MIDDLE = [1.9, 2.2];
const SAMPLES = 720;
/** The mapped ring without the step it takes round the old tower, which stands under the roof. */
const outline = stadiumOutline.filter(([x, z]) => !(x > -120 && x < -100 && z > 0 && z < 25));
function reach(ring, angle) {
  const [x, z] = [cos(angle), sin(angle)];
  let far = 0;
  ring.forEach(([a0, b0], i) => {
    const [a, b] = [a0 - MIDDLE[0], b0 - MIDDLE[1]];
    const [dx, dz] = [ring[(i + 1) % ring.length][0] - a0, ring[(i + 1) % ring.length][1] - b0];
    const across = x * dz - z * dx;
    if (Math.abs(across) < 1e-9) return;
    const t = (a * z - b * x) / across;
    if (t >= -1e-9 && t <= 1 + 1e-9) far = max(far, (a * dz - b * dx) / across);
  });
  return far;
}
/** Points and outward normals of a smoothed ring at even angles. */
function oval(ring, harmonics) {
  const r = Array.from({ length: SAMPLES }, (_, i) => reach(ring, (2 * PI * i) / SAMPLES));
  const waves = Array.from({ length: harmonics + 1 }, (_, k) => {
    const sum = (f) => (r.reduce((s, v, i) => s + v * f((2 * PI * k * i) / SAMPLES), 0) * (k ? 2 : 1)) / SAMPLES;
    return [sum(cos), sum(sin)];
  });
  return Array.from({ length: SAMPLES }, (_, i) => {
    const t = (2 * PI * i) / SAMPLES;
    const [d, e] = waves.reduce(
      ([v, w], [a, b], k) => [
        v + a * cos(k * t) + b * sin(k * t),
        w + k * (b * cos(k * t) - a * sin(k * t)),
      ],
      [0, 0],
    );
    const n = [d * cos(t) + e * sin(t), d * sin(t) - e * cos(t)];
    const l = hypot(...n);
    return { p: [MIDDLE[0] + d * cos(t), MIDDLE[1] + d * sin(t)], n: n.map((v) => v / l) };
  });
}
/** Point and normal by bay number: equal lengths along the ring from the bay behind the tower. */
function byBay(ring, inset) {
  const on = ring.map(({ p, n }) => p.map((v, k) => v - n[k] * inset));
  const away = on.map((p) => hypot(p[0] - TOWER_BAY[0], p[1] - TOWER_BAY[1]));
  const first = away.indexOf(min(...away));
  const walk = [0];
  // Angles grow from +X towards +Z, so the way north from the tower on the -X side runs backwards.
  const index = (i) => (first - i + 2 * SAMPLES) % SAMPLES;
  for (let i = 1; i <= SAMPLES; i++) {
    const [a, b] = [on[index(i - 1)], on[index(i)]];
    walk.push(walk[i - 1] + hypot(a[0] - b[0], a[1] - b[1]));
  }
  return (bay) => {
    const s = ((((bay % BAYS) + BAYS) % BAYS) / BAYS) * walk[SAMPLES];
    let i = 1;
    while (i < SAMPLES && walk[i] < s) i++;
    const t = (s - walk[i - 1]) / (walk[i] - walk[i - 1]);
    const [a, b] = [ring[index(i - 1)], ring[index(i)]];
    const n = mix(a.n, b.n, t);
    const l = hypot(...n);
    return { p: mix(a.p, b.p, t), n: n.map((v) => v / l) };
  };
}
const rim = byBay(oval(outline, 6), 4);
const lens = byBay(oval(canopyOpening, 5), 0);
const cache = new Map();
/** The point `inset` metres inside the roof edge at a bay number, and the same round the opening. */
const place = (ring, name) => (bay, inset, y) => {
  const key = `${name}${bay}`;
  if (!cache.has(key)) cache.set(key, ring(bay));
  const { p, n } = cache.get(key);
  return [p[0] - n[0] * inset, y, p[1] - n[1] * inset];
};
const at = place(rim, 'r');
const inner = place(lens, 'l');
const out3 = (bay) => {
  at(bay, 0, 0);
  const { n } = cache.get(`r${bay}`);
  return [n[0], 0, n[1]];
};

/** How far the mesh skin stands inside the roof edge, by height. */
const skinInset = table([11, 16.4], [15, 15], [20, 13.2], [26, 11], [31.8, 8.9], [36, 6.2], [40, 3.5]);
const TOP = 31.8;
/** The pylons' fronts lean outwards by a tenth. */
const front = (y) => 12.9 - (max(y, 0) / TOP) * 4.6;

/** Closed bands round the oval between two curves of (bay) => point. */
function band(out, slot, columns, low, high, tone, way) {
  columns.forEach((u, i) => {
    const v = i + 1 < columns.length ? columns[i + 1] : BAYS + columns[0];
    const n = out3((u + v) / 2);
    const w = typeof way === 'function' ? way(n) : way;
    patch(out, slot, [low(u), low(v), high(v), high(u)], Array.isArray(tone) && Array.isArray(tone[0]) ? tone[i % tone.length] : tone, w);
  });
}
const outwards = (n) => n;
const inwards = (n) => n.map((v) => -v);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const evenly = (per) => Array.from({ length: BAYS * per }, (_, i) => (i + (per === 1 ? 0.5 : 0)) / per);

function facade(out, tier, columns) {
  const heights = [[11, 27, 40], [11, 19, 30, 40], [11, 17, 24, 31.5, 36, 40], [11, 14, 17.5, 21, 24.5, 28, 31.5, 34.5, 37.3, 40]][tier];
  for (let i = 1; i < heights.length; i++) {
    const [a, b] = [heights[i - 1], heights[i]];
    band(out, 'mesh', columns, (u) => at(u, skinInset(a), a), (u) => at(u, skinInset(b), b), tier > 1 ? skinTones : skinTones[0], outwards);
  }
  // The recess under the skin: glass at the plaza, a floor on the stairs' level, glass above it.
  if (tier === 0) band(out, 'glass', columns, (u) => at(u, 17.4, BASE), (u) => at(u, 16.4, 11), recess, outwards);
  else if (tier === 1) {
    band(out, 'footing', columns, (u) => at(u, 18.6, BASE), (u) => at(u, 18.6, 1), stone, outwards);
    band(out, 'glass', columns, (u) => at(u, 18.6, 1), (u) => at(u, 18.6, 11), recess, outwards);
    band(out, 'concrete', columns, (u) => at(u, 18.6, 11), (u) => at(u, skinInset(11), 11), concrete, DOWN);
  } else {
    band(out, 'footing', columns, (u) => at(u, 18, BASE), (u) => at(u, 18, 0.5), stone, outwards);
    band(out, 'glass', columns, (u) => at(u, 18, 0.5), (u) => at(u, 18, 7.3), [recess, pane], outwards);
    band(out, 'concrete', columns, (u) => at(u, 18, 7.3), (u) => at(u, 16.2, 7.3), concrete, DOWN);
    band(out, 'concrete', columns, (u) => at(u, 16.2, 7.3), (u) => at(u, 16.2, 8.3), frame, outwards);
    band(out, 'concrete', columns, (u) => at(u, 16.2, 8.3), (u) => at(u, 21, 8.3), concrete, UP);
    band(out, 'glass', columns, (u) => at(u, 21, 8.3), (u) => at(u, 21, 11), [pane, recess], outwards);
    band(out, 'concrete', columns, (u) => at(u, 21, 11), (u) => at(u, skinInset(11), 11), concrete, DOWN);
    // Light courses and dark joints of the mesh.
    const rows = tier === 2 ? [21.5, 31.5] : [13.2, 15.9, 18.6, 21.3, 24, 26.7, 29.4, 32.1, 34.7, 37.3];
    const w = tier === 2 ? 0.16 : 0.11;
    for (const y of [11.2, ...rows])
      band(out, 'steel', columns, (u) => at(u, skinInset(y - w) - 0.06, y - w), (u) => at(u, skinInset(y + w) - 0.06, y + w), course, outwards);
    if (tier === 3)
      for (const u of columns) {
        const p = cache.get(`r${u}`).n;
        const side = (inset, y, s) => {
          const q = at(u, inset - 0.04, y);
          return [q[0] - p[1] * s, y, q[2] + p[0] * s];
        };
        for (let i = 1; i < heights.length; i++) {
          const [a, b] = [heights[i - 1], heights[i]];
          patch(out, 'steel', [side(skinInset(a), a, -0.06), side(skinInset(a), a, 0.06), side(skinInset(b), b, 0.06), side(skinInset(b), b, -0.06)], seam, out3(u));
        }
      }
  }
  // The pale tube that closes the skin, and the walk behind it to the top of the stands.
  const round = [[[3.5, 40], [3.4, 40.7]], [[3.5, 40], [3.1, 40.4], [3.9, 40.8]], [[3.5, 39.9], [2.9, 40.35], [3.6, 40.8]], [[3.5, 39.8], [3, 39.95], [2.8, 40.35], [3, 40.75], [3.5, 40.9], [4, 40.75]]][tier];
  for (let i = 1; i < round.length; i++)
    band(out, 'steel', columns, (u) => at(u, ...round[i - 1]), (u) => at(u, ...round[i]), tube, (n) => [n[0], i > round.length / 2 ? 1.5 : 0, n[2]]);
  band(out, 'concrete', columns, (u) => at(u, ...round.at(-1)), (u) => at(u, 7.5, 40.4), concrete, UP);
}

/** Local frame at a bay: along the wall, inset from the roof edge, height. */
const local = (bay) => {
  at(bay, 0, 0);
  const { p, n } = cache.get(`r${bay}`);
  const P = (s, inset, y) => [p[0] - n[0] * inset - n[1] * s, y, p[1] - n[1] * inset + n[0] * s];
  return { P, n: [n[0], 0, n[1]], t: [-n[1], 0, n[0]] };
};
const minus = (v) => v.map((k) => -k);
/** Upright box between two insets; faces that nobody sees can be left out. */
function block(out, slot, F, s0, s1, d0, d1, y0, y1, tone, { top = true, back = false } = {}) {
  const c = (s, d, y) => F.P(s, d, y);
  patch(out, slot, [c(s0, d0, y0), c(s1, d0, y0), c(s1, d0, y1), c(s0, d0, y1)], tone, F.n);
  if (back) patch(out, slot, [c(s0, d1, y0), c(s1, d1, y0), c(s1, d1, y1), c(s0, d1, y1)], tone, minus(F.n));
  patch(out, slot, [c(s0, d0, y0), c(s0, d1, y0), c(s0, d1, y1), c(s0, d0, y1)], tone, minus(F.t));
  patch(out, slot, [c(s1, d0, y0), c(s1, d1, y0), c(s1, d1, y1), c(s1, d0, y1)], tone, F.t);
  if (top) patch(out, slot, [c(s0, d0, y1), c(s1, d0, y1), c(s1, d1, y1), c(s0, d1, y1)], tone, UP);
}

/** One wedge: concrete cheeks that run into the skin, and a lattice front in a pale frame. */
function pylon(out, tier, bay) {
  const F = local(bay);
  const W = 3.7;
  const cuts = [[BASE, TOP], [BASE, 11, 22, TOP], [BASE, 11, 15, 20, 26, TOP], [BASE, 11, 13, 15, 17.5, 20, 23, 26, 29, TOP]][tier];
  const back = (y) => (y <= 11 ? 17.4 : skinInset(y) + 0.5);
  for (const s of [-W, W])
    for (let i = 1; i < cuts.length; i++) {
      const [a, b] = [cuts[i - 1], cuts[i]];
      const low = i === 1 ? back(b) : back(a);
      patch(out, 'concrete', [F.P(s, front(a), a), F.P(s, low, a), F.P(s, back(b), b), F.P(s, front(b), b)], concrete, s < 0 ? minus(F.t) : F.t);
    }
  const face = (s0, s1, y0, y1, slot, tone, d = 0) =>
    patch(out, slot, [F.P(s0, front(y0) + d, y0), F.P(s1, front(y0) + d, y0), F.P(s1, front(y1) + d, y1), F.P(s0, front(y1) + d, y1)], tone, F.n);
  if (tier === 0) {
    face(-W, W, BASE, TOP, 'concrete', lattice);
    return;
  }
  patch(out, 'concrete', [F.P(-W, front(TOP), TOP), F.P(W, front(TOP), TOP), F.P(W, back(TOP), TOP), F.P(-W, back(TOP), TOP)], frame, UP);
  if (tier === 1) {
    face(-W, W, BASE, TOP, 'concrete', frame);
    face(-3, 3, 4.5, 30.8, 'mesh', rgb('6f7270'), -0.05);
    face(-2.6, 2.6, 0.1, 3.5, 'glass', recess, -0.05);
    return;
  }
  const [J, LOW, HIGH] = [3, 4.4, 30.9];
  patch(out, 'concrete', [F.P(-W, front(BASE), BASE), F.P(W, front(BASE), BASE), F.P(W, 17.4, BASE), F.P(-W, 17.4, BASE)], concrete, DOWN);
  patch(out, 'concrete', [F.P(-W, 17.4, BASE), F.P(W, 17.4, BASE), F.P(W, 17.4, 11), F.P(-W, 17.4, 11)], concrete, minus(F.n));
  face(-W, -J, 0, TOP, 'concrete', frame);
  face(J, W, 0, TOP, 'concrete', frame);
  face(-W, W, BASE, 0, 'footing', stone);
  face(-J, J, HIGH, TOP, 'concrete', frame);
  face(-J, J, 3.6, LOW, 'concrete', frame);
  // Reveals of the lattice and of the glass doors below it.
  for (const [y0, y1, d] of [[LOW, HIGH, 0.22], [0, 3.6, 0.7]]) {
    for (const s of [-J, J])
      patch(out, 'concrete', [F.P(s, front(y0), y0), F.P(s, front(y0) + d, y0), F.P(s, front(y1) + d, y1), F.P(s, front(y1), y1)], concrete, s < 0 ? F.t : minus(F.t));
    patch(out, 'concrete', [F.P(-J, front(y1), y1), F.P(J, front(y1), y1), F.P(J, front(y1) + d, y1), F.P(-J, front(y1) + d, y1)], concrete, DOWN);
    patch(out, 'concrete', [F.P(-J, front(y0), y0), F.P(J, front(y0), y0), F.P(J, front(y0) + d, y0), F.P(-J, front(y0) + d, y0)], concrete, UP);
  }
  face(-J, J, LOW, HIGH, 'steel', lattice, 0.22);
  face(-J, J, 0, 3.6, 'glass', recess, 0.7);
  if (tier === 3) for (const s of [-1, 1]) face(s - 0.05, s + 0.05, 0.05, 3.55, 'steel', truss, 0.62);
  // The rings of the lattice, as dark openings set in staggered rows.
  const [nu, nv] = tier === 2 ? [4, 11] : [6, 23];
  const [w, h] = [(2 * J) / nu, (HIGH - LOW) / nv];
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu - (j % 2); i++) {
      const [s, y] = [-J + w * (i + 0.5 + (j % 2) / 2), LOW + h * (j + 0.5)];
      const hole = [[s, y - h * 0.62], [s + w * 0.42, y], [s, y + h * 0.62], [s - w * 0.42, y]];
      if (y - h * 0.62 < LOW || y + h * 0.62 > HIGH) hole.forEach((c) => (c[1] = min(HIGH - 0.03, max(LOW + 0.03, c[1]))));
      patch(out, 'steel', hole.map(([a, b]) => F.P(a, front(b) + 0.17, b)), gutter, F.n);
    }
}

/** An open stair from the plaza to the floor under the skin. */
function stair(out, tier, bay) {
  const F = local(bay);
  const [W, foot, head, rise] = [5.5, 2.4, 16.2, 8.3];
  const slope = (d) => (rise * (d - foot)) / (head - foot);
  for (const s of [-W, W]) {
    const way = s < 0 ? minus(F.t) : F.t;
    patch(out, 'concrete', [F.P(s, foot, BASE), F.P(s, head, BASE), F.P(s, head, 0), F.P(s, foot, 0)], concrete, way);
    patch(out, 'concrete', [F.P(s, foot, 0), F.P(s, head, 0), F.P(s, head, rise)], concrete, way);
  }
  patch(out, 'concrete', [F.P(-W, foot, BASE), F.P(W, foot, BASE), F.P(W, foot, 0), F.P(-W, foot, 0)], concrete, F.n);
  const flights = [0, 0, 6, 18][tier];
  if (!flights) {
    patch(out, 'concrete', [F.P(-W, foot, 0), F.P(W, foot, 0), F.P(W, head, rise), F.P(-W, head, rise)], steps, [F.n[0], 1.6, F.n[2]]);
    return;
  }
  for (let i = 0; i < flights; i++) {
    const [a, b] = [i, i + 1].map((k) => foot + ((head - foot) * k) / flights);
    const [y0, y1] = [slope(a), slope(b)];
    patch(out, 'concrete', [F.P(-W, a, y0), F.P(W, a, y0), F.P(W, a, y1), F.P(-W, a, y1)], concrete, F.n);
    patch(out, 'concrete', [F.P(-W, a, y1), F.P(W, a, y1), F.P(W, b, y1), F.P(-W, b, y1)], steps, UP);
    for (const s of [-W, W])
      patch(out, 'concrete', [F.P(s, a, y0), F.P(s, b, y1), F.P(s, a, y1)], concrete, s < 0 ? minus(F.t) : F.t);
  }
  const lift = rise / flights + 0.95;
  for (const s of tier === 2 ? [-W + 0.15, W - 0.15] : [-W + 0.15, 0, W - 0.15]) {
    beam(out, 'steel', F.P(s, foot, lift), F.P(s, head, rise + lift), 0.09, 0.07, tube);
    if (tier === 3)
      for (let k = 0; k <= 4; k++) {
        const d = foot + 0.1 + ((head - foot - 0.2) * k) / 4;
        beam(out, 'steel', F.P(s, d, slope(d)), F.P(s, d, slope(d) + lift), 0.07, 0.07, tube);
      }
  }
}

/** Two slanted concrete fins over each pylon carry the roof edge across the open gap. */
function fins(out, tier, bay) {
  const F = local(bay);
  const T = 0.4;
  for (const c of tier === 0 ? [] : [-3.3, 3.3]) {
    const [a, b] = [c - T, c + T];
    const [lo, hi] = [[3.7, 40.6], [1.3, 45.2]];
    const [li, hj] = [[8.2, 40.6], [6.4, 45.2]];
    patch(out, 'concrete', [F.P(a, ...lo), F.P(b, ...lo), F.P(b, ...hi), F.P(a, ...hi)], frame, F.n);
    if (tier > 2) patch(out, 'concrete', [F.P(a, ...li), F.P(b, ...li), F.P(b, ...hj), F.P(a, ...hj)], concrete, minus(F.n));
    for (const s of [a, b])
      patch(out, 'concrete', [F.P(s, ...lo), F.P(s, ...li), F.P(s, ...hj), F.P(s, ...hi)], concrete, s === a ? minus(F.t) : F.t);
  }
  if (tier < 3) return;
  // Steelwork between the pairs.
  const G = local(bay + 0.5);
  beam(out, 'steel', F.P(4, 7, 41), G.P(0, 8, 45), 0.32, 0.32, truss);
  beam(out, 'steel', G.P(0, 8, 45), local(bay + 1).P(-4, 7, 41), 0.32, 0.32, truss);
}

/** Bars of light steel between the pylons under the hem of the skin, and the plain gate piers. */
function hem(out, tier) {
  for (let k = 0; k < BAYS; k++) {
    const [F, G] = [local(k + 0.5), local(((k + 1) % BAYS) + 0.5)];
    if (k === BAYS - 1) continue;
    for (const d of tier === 3 ? [12.9, 15.2] : [13.4])
      beam(out, 'steel', F.P(3.6, d, 11.1), G.P(-3.6, d, 11.1), 0.3, 0.45, tube);
  }
  for (const [bay, s] of [[GATES[0], 3.2], [GATES[1], -3.2]])
    block(out, 'concrete', local(bay), s - 0.6, s + 0.6, 12.4, 13.6, BASE, 11.4, frame, { back: true });
}

const HOLE = 26.5;
function roof(out, tier, columns) {
  const dish = (t) => 47 + 4.1 * t;
  const roofAt = (u, t, up = 0) => {
    const [a, b] = [at(u, 4.4, 0), inner(u, 0, 0)];
    return [a[0] + (b[0] - a[0]) * t, dish(t) + up, a[2] + (b[2] - a[2]) * t];
  };
  const lensAt = (u, t, up = 0) => inner(u, HOLE * t, 51.1 + 0.3 * t + up);
  const lip = tier === 0 ? [[1, 45.2], [0, 46.4], [4.4, 47]] : tier < 3 ? [[1, 45.2], [0, 46.2], [0.5, 47], [2.6, 47.15]] : [[1.3, 45.2], [0.35, 45.6], [0, 46.3], [0.5, 47], [2.6, 47.15]];
  for (let i = 1; i < lip.length; i++)
    band(out, 'steel', columns, (u) => at(u, ...lip[i - 1]), (u) => at(u, ...lip[i]), edge, (n) => (i === lip.length - 1 ? UP : i === 1 ? [n[0], -0.4, n[2]] : n));
  const rimEnd = lip.at(-1);
  if (tier === 1) band(out, 'roof', columns, (u) => at(u, ...rimEnd), (u) => roofAt(u, 0), gutter, UP);
  else if (tier > 1) {
    band(out, 'steel', columns, (u) => at(u, ...rimEnd), (u) => at(u, rimEnd[0], 46.6), gutter, inwards);
    band(out, 'roof', columns, (u) => at(u, rimEnd[0], 46.6), (u) => { const p = roofAt(u, 0); return [p[0], 46.6, p[2]]; }, gutter, UP);
    band(out, 'roof', columns, (u) => { const p = roofAt(u, 0); return [p[0], 46.6, p[2]]; }, (u) => roofAt(u, 0), gutter, outwards);
  }
  const rings = tier === 3 ? [0, 0.25, 0.5, 0.75, 1] : tier === 2 ? [0, 0.5, 1] : [0, 1];
  for (let i = 1; i < rings.length; i++)
    band(out, 'roof', columns, (u) => roofAt(u, rings[i - 1]), (u) => roofAt(u, rings[i]), tier > 1 ? roofTones : roofTones[0], UP);
  band(out, 'glass', columns, (u) => lensAt(u, 0), (u) => lensAt(u, 1), tier > 1 ? clearTones : clearTones[0], UP);
  // Underside, and the steel ring at the opening.
  const under = tier === 0 ? [(u) => at(u, ...lip[0]), (u) => lensAt(u, 1, -1.9)] : [(u) => at(u, ...lip[0]), (u) => at(u, 12, 44.6), (u) => inner(u, 0, 47.4), (u) => lensAt(u, 1, -1.9)];
  for (let i = 1; i < under.length; i++) band(out, 'steel', columns, under[i - 1], under[i], soffit, DOWN);
  if (tier < 2) {
    band(out, 'steel', columns, (u) => lensAt(u, 1, -1.9), (u) => lensAt(u, 1, tier ? 0.6 : 0), truss, inwards);
    if (tier) band(out, 'steel', columns, (u) => lensAt(u, 1), (u) => lensAt(u, 1, 0.6), truss, outwards);
    return;
  }
  band(out, 'steel', columns, (u) => lensAt(u, 1, -1.9), (u) => lensAt(u, 1), soffit, inwards);
  // Radial ribs stand on every bay line, thin joints run across the sheets.
  const rib = (bay, from, to, w, h, tone) => {
    const { t } = local(bay);
    const [a, b] = [from, to];
    const c = (p, s, up) => [p[0] + t[0] * s, p[1] + up, p[2] + t[2] * s];
    patch(out, 'steel', [c(a, -w, h), c(a, w, h), c(b, w, h), c(b, -w, h)], tone, UP);
    for (const s of [-w, w]) patch(out, 'steel', [c(a, s, -0.02), c(a, s, h), c(b, s, h), c(b, s, -0.02)], tone, s < 0 ? minus(t) : t);
    patch(out, 'steel', [c(a, -w, -0.02), c(a, w, -0.02), c(a, w, h), c(a, -w, h)], tone, out3(bay));
  };
  for (let bay = 0; bay < BAYS; bay++) {
    rib(bay, roofAt(bay, 0), roofAt(bay, 1), 0.3, 0.32, ribTone);
    rib(bay, lensAt(bay, 0.004), lensAt(bay, 1), 0.3, 0.32, ribTone);
  }
  const strip = (slot, f, t, w, up, tone) =>
    band(out, slot, columns, (u) => f(u, t - w, up), (u) => f(u, t + w, up), tone, UP);
  strip('steel', roofAt, 0.994, 0.006, 0.09, edge);
  for (const t of tier === 3 ? [0.07, 0.36, 0.66] : [0.36]) strip('steel', roofAt, t, 0.0035, 0.07, ribTone);
  if (tier === 3) for (const t of [0.2, 0.4, 0.6, 0.8]) strip('steel', lensAt, t, 0.006, 0.07, ribTone);
  if (tier === 2) {
    band(out, 'steel', columns, (u) => lensAt(u, 1.004), (u) => lensAt(u, 1.004, 0.58), truss, inwards);
    band(out, 'steel', columns, (u) => lensAt(u, 0.985, 0.02), (u) => lensAt(u, 1.004, 0.58), truss, outwards);
    return;
  }
  const chord = (up, back) => columns.map((u) => lensAt(u, 1 + back / HOLE, up));
  const [high, low] = [chord(0.47, 0.35), chord(-1.75, 0.7)];
  columns.forEach((_, i) => {
    const j = (i + 1) % columns.length;
    beam(out, 'steel', high[i], high[j], 0.26, 0.26, truss);
    beam(out, 'steel', low[i], low[j], 0.22, 0.22, truss);
    beam(out, 'steel', i % 2 ? high[i] : low[i], i % 2 ? low[j] : high[j], 0.16, 0.16, truss);
  });
  for (let bay = 0.5; bay < BAYS; bay++) {
    beam(out, 'steel', at(bay, 12, 44.1), inner(bay, 0, 46.9), 0.4, 0.7, truss);
    beam(out, 'steel', inner(bay, 0, 46.9), lensAt(bay, 1, -2.2), 0.4, 0.6, truss);
  }
}

/** The turf's edge: a rounded rectangle round the marked pitch. */
const FRONT = [43, 61.5];
const nearTurf = (u) => {
  const p = at(u, 7.5, 0);
  const t = atan2(p[2], p[0]);
  const r = ((cos(t) / FRONT[0]) ** 4 + (sin(t) / FRONT[1]) ** 4) ** -0.25;
  return [r * cos(t), r * sin(t)];
};
function stands(out, tier, columns) {
  const row = (t, y) => (u) => {
    const [a, b] = [nearTurf(u), at(u, 7.5, 0)];
    return [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[2] - a[1]) * t];
  };
  const tones = tier === 3 ? [aisle, ...seatTones.slice(0, 1), aisle, seatTones[1]] : null;
  const tiers = tier === 0
    ? [[0, 0.4, PITCH, 14], [0.4, 0.61, 14, 26], [0.61, 1, 26, 40.4]]
    : [[0, 0.4, PITCH + 1, 13], [0.38, 0.62, 16, 24.4], [0.59, 1, 27.6, 40.4]];
  if (tier) band(out, 'concrete', columns, row(0, PITCH), row(0, PITCH + 1), boards, inwards);
  tiers.forEach(([t0, t1, y0, y1], k) => {
    const n = [1, 1, 3, 6][tier];
    for (let j = 0; j < n; j++) {
      const [a, b] = [mix([t0], [t1], j / n)[0], mix([t0], [t1], (j + 1) / n)[0]];
      const [c, d] = [y0 + ((y1 - y0) * j) / n, y0 + ((y1 - y0) * (j + 1)) / n];
      const tone = tones ?? (tier === 2 ? seatTones.map((_, i) => seatTones[(i + j + k) % 4]) : seatTones[k]);
      if (tier === 3) {
        band(out, 'seat', columns, row(a, c), row(b, c + (d - c) * 0.72), tone, UP);
        band(out, 'concrete', columns, row(b, c + (d - c) * 0.72), row(b, d), aisle, inwards);
      } else band(out, 'seat', columns, row(a, c), row(b, d), tone, UP);
    }
    if (k === 2 || tier === 0) return;
    // The wall behind a tier, and the red front of the next one.
    const next = tiers[k + 1];
    band(out, 'concrete', columns, row(t1, y1), row(t1, next[2] - 1.1), gutter, inwards);
    band(out, 'concrete', columns, row(t1, next[2] - 1.1), row(next[0], next[2] - 1.1), gutter, DOWN);
    band(out, 'seat', columns, row(next[0], next[2] - 1.1), row(next[0], next[2]), fascia, inwards);
  });
}

function pitch(out, tier, columns) {
  const ring = columns.map(nearTurf);
  const t = earcut(ring.flat());
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = t.slice(i, i + 3).map((k) => [ring[k][0], PITCH, ring[k][1]]);
    patch(out, 'turf', [a, b, c], turf, UP);
  }
  const sheet = (x0, x1, z0, z1, y, tone) =>
    patch(out, 'turf', [[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]], tone, UP);
  if (tier > 0) {
    const n = tier === 1 ? 6 : 18;
    for (let i = 0; i < n; i++) sheet(-34, 34, -52.5 + (105 * i) / n, -52.5 + (105 * (i + 1)) / n, PITCH + 0.04, grasses[i % 2]);
  }
  const w = 0.1;
  const line = (x0, x1, z0, z1) => sheet(min(x0, x1) - w, max(x0, x1) + w, min(z0, z1) - w, max(z0, z1) + w, PITCH + 0.08, chalk);
  if (tier === 0) return;
  for (const z of [-52.5, 0, 52.5]) line(-34, 34, z, z);
  for (const x of [-34, 34]) line(x, x, -52.5, 52.5);
  if (tier < 2) return;
  for (const s of [-1, 1]) {
    for (const [d, half] of [[5.5, 9.16], [16.5, 20.16]]) {
      for (const x of [-half, half]) line(x, x, s * 52.5, s * (52.5 - d));
      line(-half, half, s * (52.5 - d), s * (52.5 - d));
    }
    const goal = (a, b) => beam(out, 'steel', a, b, 0.13, 0.13, chalk);
    for (const x of [-3.72, 3.72]) goal([x, PITCH, s * 52.5], [x, PITCH + 2.5, s * 52.5]);
    goal([-3.72, PITCH + 2.5, s * 52.5], [3.72, PITCH + 2.5, s * 52.5]);
  }
  const count = 32;
  for (let i = 0; i < count; i++) {
    const [a, b] = [i, i + 1].map((k) => (2 * PI * k) / count);
    const p = (r, q) => [r * cos(q), PITCH + 0.08, r * sin(q)];
    patch(out, 'turf', [p(9.05, a), p(9.25, a), p(9.25, b), p(9.05, b)], chalk, UP);
  }
}

function build(out, tier) {
  const columns = evenly([2 / 3, 1, 2, 4][tier]);
  const rows = tier === 3 ? Array.from({ length: BAYS * 4 }, (_, i) => Math.floor(i / 4) + [0, 0.04, 0.5, 0.54][i % 4]) : tier === 2 ? columns : tier === 1 ? evenly(1) : columns;
  facade(out, tier, columns);
  for (let k = 0; k < BAYS; k++) {
    if (!GATES.includes(k + 0.5)) pylon(out, tier, k + 0.5);
    fins(out, tier, k + 0.5);
  }
  if (tier > 0) for (const bay of STAIRS) stair(out, tier, bay);
  if (tier > 1) hem(out, tier);
  roof(out, tier, columns);
  stands(out, tier, rows);
  pitch(out, tier, rows);
}

const level = (tier, options) =>
  layered(outward((out) => build(out, tier), { grade: BASE, bowl: true, ...options }), {
    over: ['footing', 'turf', 'seat', 'concrete', 'mesh', 'roof', 'glass', 'steel'],
    grade: BASE,
  });
export const buildSkyline = level(0, { maxTriangles: 1000, dropUnseen: true });
export const buildDistrict = level(1, { maxTriangles: 4000, dropUnseen: true });
export const buildStreet = level(2, { maxTriangles: 16000 });
export const buildMaster = level(3, {});
