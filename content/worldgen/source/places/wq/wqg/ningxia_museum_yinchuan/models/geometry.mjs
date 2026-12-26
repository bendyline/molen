/**
 * Ningxia Museum: a square of pale red granite on four equal fronts. Tall wall panels stand before
 * slim piers, an open frame runs round the top storey, and a pointed portal between two carved
 * panels opens in the middle of every side. The front follows an open photograph of the south side.
 */
import {
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { foundation, gates, outline } from './plan.mjs';

export const surfaces = {
  stone: { graph: 'stone_granite', slot: 'wall', roughness: 0.86 },
  carved: { graph: 'plaster_lime', slot: 'trim', roughness: 0.92 },
  steps: { graph: 'stone_granite', slot: 'foundation', roughness: 0.88 },
  marble: { graph: 'stone_marble', slot: 'trim', roughness: 0.7 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.89 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.08, roughness: 0.6 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.39 },
};

const granite = rgb('b9a99e');
const pierTone = rgb('a99a8f');
const recess = rgb('958880');
const joint = rgb('8f8178');
const relief = rgb('9d948d');
const reliefDark = rgb('7b736c');
const tread = rgb('b8ada4');
const white = rgb('ded9d0');
const paneTone = rgb('46555c');
const dark = rgb('2c3336');
const bronze = rgb('4a3a33');
const wood = rgb('6b5147');
const gold = rgb('c9a04c');
const roofTone = rgb('9c948b');

// Heights over the model's datum. The parapet is the published 21.2 m.
const landing = 0.9;
const base = 3;
const panelTop = 16.3;
const blockTop = 17.57;
const frameLow = 18.5;
const deck = 20.2;
const height = 21.2;
// Depths behind the mapped wall.
const frameFront = -0.6;
const frameBack = -1.2;
const pier = -1.1;
const upper = -3.2;
/** Half the width of the entrance bay, up to the first wall panel; the slots between panels. */
const bay = 12;
const slot = 1.1;

const ring = outwardRing(outline);
/** The mapped ring moved inward. */
const inset = (d) =>
  ring.map((p, i) => {
    const [a, b] = [ring[(i + ring.length - 1) % ring.length], ring[(i + 1) % ring.length]];
    const [f, g] = [wallFace(a, p), wallFace(p, b)];
    const q = f.P(0, 0, d);
    const r = g.P(0, 0, d);
    // Neighbouring walls are square to each other within a fraction of a degree.
    const t = [(p[0] - a[0]) / f.length, (p[1] - a[1]) / f.length];
    const u = [(b[0] - p[0]) / g.length, (b[1] - p[1]) / g.length];
    const det = t[0] * u[1] - t[1] * u[0];
    const s = ((r[0] - q[0]) * u[1] - (r[2] - q[2]) * u[0]) / det;
    return [q[0] + t[0] * s, q[2] + t[1] * s];
  });

/** One side seen from outside, with u measured from its middle to the right. */
function sideOf(i) {
  const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
  const half = F.length / 2;
  const out = F.P(0, 0, 1).map((v, k) => v - F.P(0, 0, 0)[k]);
  const gate = gates.find((g) => g.out[0] * out[0] + g.out[1] * out[2] > 0.99);
  return { P: (u, y, d = 0) => F.P(half + u, y, d), half, gate, odd: i % 2 };
}
const face = (out, id, f, u0, u1, y0, y1, d, tint) =>
  quad4(out, id, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), tint);
/** A wall square to the side; `way` is the direction along u it looks to. */
const cheek = (out, id, f, u, way, y0, y1, back, front, tint) => {
  const q = [f.P(u, y0, front), f.P(u, y0, back), f.P(u, y1, back), f.P(u, y1, front)];
  quad4(out, id, ...(way > 0 ? q : q.reverse()), tint);
};
const flat = (out, id, f, u0, u1, y, d0, d1, tint) =>
  quad4(out, id, f.P(u0, y, d1), f.P(u1, y, d1), f.P(u1, y, d0), f.P(u0, y, d0), tint);
const shape = (out, id, f, points, d, tint) =>
  fan(out, id, points.map(([u, y]) => f.P(u, y, d)), tint);

function around(out, id, d, y0, y1, tint, inward = false) {
  const r = inset(d);
  for (let i = 0; i < 4; i++) {
    const [a, b] = inward ? [r[(i + 1) % 4], r[i]] : [r[i], r[(i + 1) % 4]];
    quad4(out, id, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], tint);
  }
}
/** Level strip between two rings, looking up or down. */
function strip(out, id, d0, d1, y, tint, down = false) {
  const [a, b] = [inset(d0), inset(d1)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const q = [a[i], a[j], b[j], b[i]].map(([x, z]) => [x, y, z]);
    quad4(out, id, ...(down ? q.reverse() : q), tint);
  }
}

function panels(out, f, detail) {
  const step = (f.half - bay + slot) / 4;
  for (const s of [-1, 1]) {
    const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    for (let k = 0; k < 4; k++) {
      const [near, far] = [bay + k * step, bay + (k + 1) * step - slot];
      const [u0, u1] = span(near, far);
      face(out, 'stone', f, u0, u1, base, panelTop, 0, granite);
      cheek(out, 'stone', f, s * near, -s, k ? base : landing, panelTop, pier, 0, pierTone);
      if (k < 3) cheek(out, 'stone', f, s * far, s, base, panelTop, pier, 0, pierTone);
      flat(out, 'stone', f, ...span(near, k === 3 && f.odd ? far + pier : far), panelTop, pier, 0, granite);
      if (detail > 1) {
        for (let y = base + 1.55; y < panelTop - 0.5; y += 1.55)
          face(out, 'carved', f, u0, u1, y, y + 0.05, 0.03, joint);
        const mid = (u0 + u1) / 2;
        fbox(out, 'carved', side(f), mid - 0.62, mid + 0.62, 13.2, 15.1, 0, 0.1, relief);
        fbox(out, 'carved', side(f), mid - 0.32, mid + 0.32, 13.4, 14.8, 0.1, 0.3, reliefDark);
      }
      if (k === 3) continue;
      // The slot with its pier, which carries the open frame above.
      const [v0, v1] = span(far, far + slot);
      face(out, 'stone', f, v0, v1, base, panelTop, pier, recess);
      flat(out, 'stone', f, v0, v1, base, pier, 0, granite);
      if (detail > 0) face(out, 'carved', f, v0 + 0.05, v1 - 0.05, 0.4, 2.85, 0.05, relief);
      post(out, f, (v0 + v1) / 2, detail);
    }
    const [e0, e1] = span(bay, f.half);
    face(out, 'stone', f, e0, e1, foundation, base, 0, granite);
    post(out, f, s * (bay - slot / 2), detail, blockTop);
  }
}
const side = (f) => ({ P: f.P });
function post(out, f, u, detail, low = panelTop) {
  if (detail === 0) return face(out, 'stone', f, u - 0.55, u + 0.55, low, frameLow, pier, pierTone);
  fbox(out, 'stone', side(f), u - 0.55, u + 0.55, low, frameLow, -1.7, pier, pierTone);
  fbox(out, 'stone', side(f), u - 0.6, u + 0.6, frameLow - 0.05, frameLow + 1.15, frameFront, -0.32, granite, { bottom: true });
  const beams = detail > 1 ? [0, 2.9, 5.8] : [0];
  for (const b of beams)
    fbox(out, 'stone', side(f), u + b - 0.25, u + b + 0.25, 17.75, frameLow + 0.02, upper, frameBack + 0.02, pierTone, { bottom: true });
}

/** Half width, height at the sides and in the middle of the pointed opening, by depth. */
const steps = [
  [7.7, 10.6, 12.9, -0.3],
  [7.1, 10, 12.2, -1.2],
  [6.45, 9.35, 11.5, -2.1],
  [5.85, 8.7, 10.8, -3],
];
const pointed = ([h, s, a]) => [[-h, landing], [-h, s], [0, a], [h, s], [h, landing]];
const roofLine = ([h, s, a], u) => a - ((a - s) * Math.abs(u)) / h;

function portal(out, f, detail) {
  const [outer, slit, wide] = [steps[0], 0.58, 9.4];
  const front = outer[3];
  const split = -1.35;
  const at = roofLine(outer, slit);
  for (const s of [-1, 1]) {
    const poly = (points, id, d, tint) =>
      shape(out, id, f, s > 0 ? points : points.map(([u, y]) => [-u, y]).reverse(), d, tint);
    poly([[outer[0], landing], [wide, landing], [wide, outer[1]], [outer[0], outer[1]]], 'stone', front, granite);
    poly([[slit, at], [outer[0], outer[1]], [wide, outer[1]], [wide, blockTop], [slit, blockTop]], 'stone', front, granite);
    const carved = [[1.65, 13.25], [7.5, 11.35], [7.5, 17], [1.65, 17]];
    poly(carved, 'carved', front + 0.07, relief);
    if (detail > 1) scrolls(out, f, s, front + 0.11, detail);
    cheek(out, 'stone', f, s * slit, -s, at, blockTop, split, front, pierTone);
    // Tall glass beside the portal block, and the pier next to it.
    const [g0, g1] = s > 0 ? [wide, bay - slot] : [-(bay - slot), -wide];
    face(out, 'glass', f, g0, g1, landing, blockTop, -2.2, paneTone);
    cheek(out, 'stone', f, s * wide, s, landing, blockTop, -2.2, front, pierTone);
    cheek(out, 'stone', f, s * (bay - slot), -s, landing, blockTop, -2.2, pier, pierTone);
    const [p0, p1] = s > 0 ? [bay - slot, bay] : [-bay, -(bay - slot)];
    face(out, 'stone', f, p0, p1, landing, blockTop, pier, granite);
    cheek(out, 'stone', f, s * bay, s, panelTop, blockTop, upper, pier, pierTone);
    flat(out, 'stone', f, ...(s > 0 ? [slit, wide] : [-wide, -slit]), blockTop, upper, front, granite);
    flat(out, 'stone', f, ...(s > 0 ? [wide, bay - slot] : [slot - bay, -wide]), blockTop, upper, -2.2, granite);
    flat(out, 'stone', f, p0, p1, blockTop, upper, pier, granite);
    if (detail > 0)
      for (const y of [3.9, 6.9, 9.9, 12.9, 15.9]) face(out, 'trim', f, g0, g1, y, y + 0.09, -2.15, dark);
  }
  face(out, 'stone', f, -slit, slit, at, blockTop, split, recess);
  flat(out, 'stone', f, -slit, slit, blockTop, upper, split, granite);
  // The opening narrows in steps to the doors.
  const rows = detail === 0 ? [steps[0], steps[3]] : steps;
  for (let k = 0; k + 1 < rows.length; k++) {
    const [a, b] = [pointed(rows[k]), pointed(rows[k + 1])];
    const [d, e] = [rows[k][3], rows[k + 1][3]];
    for (let i = 0; i < 4; i++) {
      quad4(out, 'stone', f.P(...a[i + 1], e), f.P(...a[i + 1], d), f.P(...a[i], d), f.P(...a[i], e), i % 3 ? recess : pierTone);
      quad4(out, 'stone', f.P(...b[i], e), f.P(...b[i + 1], e), f.P(...a[i + 1], e), f.P(...a[i], e), k % 2 ? pierTone : granite);
    }
  }
  const inner = steps[3];
  const [w, back] = [inner[0], inner[3]];
  shape(out, 'glass', f, [[-w, 5.4], [w, 5.4], [w, inner[1]], [0, inner[2]], [-w, inner[1]]], back, dark);
  face(out, 'trim', f, -w, w, 4.1, 5.4, back, bronze);
  face(out, 'glass', f, -w, w, landing, 4.1, back, rgb('231f1d'));
  if (detail === 0) return;
  for (let k = -3; k <= 3; k++) {
    const u = (k * w) / 4;
    face(out, 'trim', f, u - 0.05, u + 0.05, 5.4, roofLine(inner, u), back + 0.05, wood);
  }
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++) {
      const u = s * (1.9 + k * 1.55);
      face(out, 'trim', f, u - 0.68, u + 0.68, landing + 0.05, 4.05, back + 0.05, bronze);
      if (detail < 2) continue;
      face(out, 'trim', f, u - 0.42, u + 0.42, landing + 0.7, 3.5, back + 0.09, gold);
      face(out, 'trim', f, u - 0.34, u + 0.34, landing + 0.78, 3.42, back + 0.13, bronze);
    }
  if (detail > 1) tracery(out, f, w, back + 0.09, inner);
}
/** Pointed bars of the window above the doors: a low row between the bars and a tall one over it. */
function tracery(out, f, w, d, inner) {
  const bar = (a, b) => {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const n = 0.045 / Math.hypot(dx, dy);
    const q = [[a[0] + dy * n, a[1] - dx * n], [b[0] + dy * n, b[1] - dx * n], [b[0] - dy * n, b[1] + dx * n], [a[0] - dy * n, a[1] + dx * n]];
    shape(out, 'trim', f, q, d, wood);
  };
  const arch = (u, half, low, high) => {
    for (const s of [-1, 1]) {
      const p = [0, 0.35, 0.7, 1].map((t) => [u + s * half * (1 - t ** 1.8), low + (high - low) * t]);
      for (let i = 0; i < 3; i++) bar(p[i], p[i + 1]);
    }
  };
  for (let k = 0; k < 8; k++) arch(((k - 3.5) * w) / 4, w / 8, 6.3, 7.9);
  for (let k = -2; k <= 2; k++) arch((k * w) / 4, w / 4, 7.2, Math.min(10.4, roofLine(inner, (k * w) / 4) - 0.1));
}
/** Carved scrolls as staggered raised diamonds inside each panel. */
function scrolls(out, f, s, d, detail) {
  const step = detail > 2 ? 0.62 : 0.9;
  const r = step * 0.36;
  let row = 0;
  for (let y = 11.8; y < 16.8; y += step * 0.8, row++)
    for (let u = 2.1 + (row % 2) * (step / 2); u < 7.2; u += step) {
      if (y - r < 13.35 - ((u - 1.65) * 1.9) / 5.85) continue;
      shape(out, 'carved', f, [[s * u, y - r], [s * u + r, y], [s * u, y + r], [s * u - r, y]], d, reliefDark);
    }
}

/** Broad steps from the ground of each side up to the one floor inside. */
function stair(out, f, detail) {
  const ground = Math.min(...f.gate.y);
  const [head, halfWidth, depth] = [2.6, 13.2, 0.34];
  const count = Math.ceil((landing - ground + 0.35) / 0.16);
  const rise = 0.16;
  const low = landing - count * rise;
  const end = head + count * depth;
  flat(out, 'steps', f, -halfWidth, halfWidth, landing, steps[3][3], head, tread);
  const flights = detail === 0 ? 1 : detail === 1 ? Math.ceil(count / 3) : count;
  if (flights === 1)
    quad4(out, 'steps', f.P(-halfWidth, low, end), f.P(halfWidth, low, end), f.P(halfWidth, landing, head), f.P(-halfWidth, landing, head), tread);
  else
    for (let j = 0; j < flights; j++) {
      const [d, e] = [head + ((end - head) * j) / flights, head + ((end - head) * (j + 1)) / flights];
      const [y, z] = [landing - ((landing - low) * j) / flights, landing - ((landing - low) * (j + 1)) / flights];
      face(out, 'steps', f, -halfWidth, halfWidth, z, y, d, pierTone);
      flat(out, 'steps', f, -halfWidth, halfWidth, z, d, e, tread);
    }
  face(out, 'steps', f, -halfWidth, halfWidth, foundation, low, end, granite);
  for (const s of [-1, 1]) {
    const line = [[0, landing], [head, landing], [end, low]];
    const wall = (u, way, lift, floor, id, tint) => {
      for (let k = 0; k < 2; k++) {
        const [[d, y], [e, z]] = [line[k], line[k + 1]];
        const q = [f.P(u, floor ?? z, e), f.P(u, floor ?? y, d), f.P(u, y + lift, d), f.P(u, z + lift, e)];
        quad4(out, id, ...(way > 0 ? q : q.reverse()), tint);
      }
    };
    if (detail === 0) {
      wall(s * halfWidth, s, 0, foundation, 'steps', granite);
      continue;
    }
    // White balustrade on the edge.
    const [i, o] = [halfWidth - 0.35, halfWidth];
    wall(s * o, s, 1, foundation, 'marble', white);
    wall(s * i, -s, 1, undefined, 'marble', white);
    for (let k = 0; k < 2; k++) {
      const [[d, y], [e, z]] = [line[k], line[k + 1]];
      const [a, b] = s > 0 ? [i, o] : [-o, -i];
      quad4(out, 'marble', f.P(a, z + 1, e), f.P(b, z + 1, e), f.P(b, y + 1, d), f.P(a, y + 1, d), white);
    }
    const [a, b] = s > 0 ? [i, o] : [-o, -i];
    face(out, 'marble', f, a, b, low, low + 1, end, white);
    // A carved white slab lies on the steps on either side of the middle flight.
    const [m, n] = s > 0 ? [6.4, 8.5] : [-8.5, -6.4];
    const [d, e] = [head - 0.5, end - 0.3];
    const y = (q) => landing + 0.24 - ((q - head) * rise) / depth;
    quad4(out, 'marble', f.P(m, y(e), e), f.P(n, y(e), e), f.P(n, y(d), d), f.P(m, y(d), d), white);
    cheek4(out, f, m, -1, d, e, y);
    cheek4(out, f, n, 1, d, e, y);
    face(out, 'marble', f, m, n, y(e) - 0.4, y(e), e, white);
    quad4(out, 'marble', f.P(n, landing, d), f.P(m, landing, d), f.P(m, y(d), d), f.P(n, y(d), d), white);
  }
}
const cheek4 = (out, f, u, way, d, e, y) => {
  const q = [f.P(u, y(e) - 0.4, e), f.P(u, y(d) - 0.4, d), f.P(u, y(d), d), f.P(u, y(e), e)];
  quad4(out, 'marble', ...(way > 0 ? q : q.reverse()), white);
};

/** Gold emblem and five simplified characters of the name, on the photographed south side only. */
const glyphs = [
  // Strokes in a unit square: from, to.
  [[0.5, 1, 0.5, 0.88], [0.1, 0.85, 0.9, 0.85], [0.2, 0.7, 0.8, 0.7], [0.25, 0.5, 0.75, 0.5], [0.1, 0.36, 0.9, 0.36], [0.5, 0.36, 0.5, 0.02]],
  [[0.1, 0.96, 0.9, 0.96], [0.28, 0.8, 0.72, 0.8], [0.28, 0.66, 0.72, 0.66], [0.28, 0.5, 0.72, 0.5], [0.28, 0.8, 0.28, 0.5], [0.72, 0.8, 0.72, 0.5], [0.7, 0.38, 0.12, 0.02], [0.35, 0.36, 0.9, 0.02]],
  [[0.02, 0.62, 0.34, 0.62], [0.18, 1, 0.18, 0], [0.42, 0.86, 0.98, 0.86], [0.5, 0.7, 0.92, 0.7], [0.5, 0.52, 0.92, 0.52], [0.7, 1, 0.7, 0.42], [0.4, 0.34, 0.98, 0.34], [0.8, 0.42, 0.8, 0.02]],
  [[0.04, 0.7, 0.4, 0.7], [0.22, 1, 0.22, 0], [0.04, 0.32, 0.42, 0.44], [0.6, 0.98, 0.46, 0.6], [0.56, 0.78, 0.96, 0.78], [0.96, 0.78, 0.84, 0.04], [0.76, 0.76, 0.48, 0.1]],
  [[0.22, 1, 0.02, 0.72], [0.22, 1, 0.42, 0.76], [0.08, 0.6, 0.36, 0.6], [0.08, 0.34, 0.36, 0.34], [0.1, 0.6, 0.1, 0.02], [0.5, 0.86, 0.98, 0.86], [0.6, 0.66, 0.9, 0.66], [0.6, 0.44, 0.9, 0.44], [0.6, 0.66, 0.6, 0.02], [0.6, 0.06, 0.9, 0.06]],
];
function sign(out, f, detail) {
  if (f.gate.name !== 'south' || detail === 0) return;
  const d = frameFront + 0.12;
  const stroke = (x0, y0, x1, y1, w) => {
    const [dx, dy] = [x1 - x0, y1 - y0];
    const n = w / Math.hypot(dx, dy);
    const q = [[x0 + dy * n, y0 - dx * n], [x1 + dy * n, y1 - dx * n], [x1 - dy * n, y1 + dx * n], [x0 - dy * n, y0 + dx * n]];
    shape(out, 'trim', f, q, d, gold);
  };
  if (detail === 1) {
    for (let k = 0; k < 6; k++) face(out, 'trim', f, -7.9 + k * 2.95, -6.6 + k * 2.95, 19.1, 20.6, d, gold);
    return;
  }
  for (let k = 0; k < 5; k++)
    for (const [a, b, c, e] of glyphs[k]) {
      const u = -4.35 + k * 2.95;
      stroke(u + a * 1.4, 18.95 + b * 1.75, u + c * 1.4, 18.95 + e * 1.75, 0.075);
    }
  const sun = -7.3;
  for (let k = 0; k < 12; k++) {
    const t = (k * Math.PI) / 6;
    stroke(sun + 0.55 * Math.cos(t), 19.95 + 0.55 * Math.sin(t), sun + 0.9 * Math.cos(t), 19.95 + 0.9 * Math.sin(t), 0.06);
    const v = t + Math.PI / 6;
    stroke(sun + 0.42 * Math.cos(t), 19.95 + 0.42 * Math.sin(t), sun + 0.42 * Math.cos(v), 19.95 + 0.42 * Math.sin(v), 0.07);
  }
  stroke(sun - 1.3, 18.95, sun + 1.3, 18.95, 0.11);
}

function top(out, detail) {
  strip(out, 'stone', pier, upper, panelTop, roofTone);
  around(out, 'glass', upper, panelTop, 17.6, paneTone);
  around(out, 'stone', upper, 17.6, deck, granite);
  around(out, 'stone', frameFront, frameLow, height, granite);
  around(out, 'stone', frameBack, frameLow, height, pierTone, true);
  strip(out, 'stone', frameFront, frameBack, height, granite);
  strip(out, 'stone', frameFront, frameBack, frameLow, recess, true);
  const plan = inset(upper);
  const indices = earcut(plan.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => plan[indices[i + k]]);
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    const p = (q) => [q[0], deck, q[1]];
    tri(out, 'roof', p(a), ...(up ? [p(b), p(c)] : [p(c), p(b)]), roofTone);
  }
  // Skylights over the hall in the middle.
  const F = facade([-18, 18], [36, 0]);
  fbox(out, 'roof', F, 0, 36, deck, 20.6, -36, 0, recess);
  const [cols, rows] = detail === 0 ? [1, 1] : detail === 1 ? [3, 3] : [6, 6];
  const [cw, cd] = [34 / cols, 34 / rows];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      fbox(out, 'glass', F, 1 + i * cw + 0.3, 1 + (i + 1) * cw - 0.3, 20.6, 20.85, -35 + j * cd + 0.3, -35 + (j + 1) * cd - 0.3, rgb('6f8389'));
}

function make(out, detail) {
  for (let i = 0; i < 4; i++) {
    const f = sideOf(i);
    panels(out, f, detail);
    portal(out, f, detail);
    stair(out, f, detail);
    sign(out, f, detail);
  }
  top(out, detail);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
