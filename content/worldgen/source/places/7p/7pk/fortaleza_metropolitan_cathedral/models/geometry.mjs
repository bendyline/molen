/**
 * Catedral Metropolitana de Fortaleza. +Z is the entrance front (west-northwest), +X the south side;
 * y=0 is the yard and FLOOR the sill of the west doors. The plan follows OpenStreetMap way
 * 1170435911, the heights open photographs measured against that plan.
 */
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stucco', slot: 'wall', roughness: 0.9, metallic: 0 },
  trim: { graph: 'stucco', slot: 'trim', roughness: 0.88, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.88, metallic: 0 },
  foundation: { graph: 'stone_granite', slot: 'foundation', roughness: 0.92, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark glazing, louvers and tracery',
    slot: 'window',
    roughness: 0.62,
    metallic: 0.02,
  },
};

const srgb = (hex) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const WALL = srgb('#c4bdae');
const PALE = srgb('#ddd6c6');
const STAIN = srgb('#8a857d');
const DARK = srgb('#67635e');
const SPIRE = srgb('#a39d92');
const JOINT = srgb('#7a756d');
const SHEET = srgb('#c0b9aa');
const LANTERN = srgb('#cdbf9f');
const BASE = srgb('#8c8980');
const PAVE = srgb('#bdb6a7');
const GLASS = srgb('#33373b');
const DOOR = srgb('#2b2622');
const TRACERY = srgb('#e9e4d8');

const FOUNDATION = -7;
const FLOOR = 4;
/** Heights above the yard. */
const EAVE = FLOOR + 24.6;
const PARAPET = FLOOR + 27;
const RIDGE = FLOOR + 30.2;
const PEAK = FLOOR + 30.8;
const AISLE = FLOOR + 10.2;
const LEAN = FLOOR + 14.4;
/** Plan. */
const NAVE = 7;
const SIDE = 15;
const ARM = 21.7;
const CHOIR = -29.4;
const RAD = Math.PI / 180;

function face(out, slot, points, look, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const turned = n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0;
  const p = turned ? [...points].reverse() : points;
  const normal = turned ? n.map((v) => -v) : n;
  if (points.length === 4) quad(out, slot, p, normal, color);
  else
    out.addConvexPolygon(slot, 'palette:#ffffff', p, normal, (q) => [(q[0] + q[2]) / 4, q[1] / 4], color);
}
const block = (out, slot, [x0, x1], [y0, y1], [z0, z1], color) =>
  box(out, slot, [Math.min(x0, x1), y0, Math.min(z0, z1)], [Math.max(x0, x1), y1, Math.max(z0, z1)], color);
/** A square or eight-sided solid through [height, half width] stages, straight up from (x, z). */
function stack(out, slot, [x, z], stages, sides, color) {
  const turn = 180 / sides;
  const ring = ([y, half]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (turn + (360 * i) / sides) * RAD;
      const r = half / Math.cos(turn * RAD);
      return [x + r * Math.sin(a), y, z + r * Math.cos(a)];
    });
  for (let k = 1; k < stages.length; k++) {
    const [low, high] = [ring(stages[k - 1]), ring(stages[k])];
    const level = stages[k - 1][0] === stages[k][0];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const mid = [(low[i][0] + low[j][0]) / 2 - x, 0, (low[i][2] + low[j][2]) / 2 - z];
      const look = level ? [0, stages[k][1] < stages[k - 1][1] ? 1 : -1, 0] : mid;
      if (stages[k][1] < 0.001) face(out, slot, [low[i], low[j], high[i]], look, color);
      else face(out, slot, [low[i], low[j], high[j], high[i]], look, color);
    }
  }
  const [top, half] = stages.at(-1);
  if (half > 0.1) face(out, slot, ring([top, half]), [0, 1, 0], color);
}

/** A wall to draw on: (along, height, out) in meters. */
const wallZ = (z, sign = 1) => ({ at: (u, y, d = 0) => [u, y, z + d * sign], look: [0, 0, sign] });
const wallX = (x, z = 0) => ({ at: (u, y, d = 0) => [x + Math.sign(x) * d, y, z + u], look: [Math.sign(x), 0, 0] });
/** The wall of a round or eight-sided part, seen along `degrees` from +Z toward +X. */
const wallAt = ([x, z], r, degrees) => {
  const [s, c] = [Math.sin(degrees * RAD), Math.cos(degrees * RAD)];
  return { at: (u, y, d = 0) => [x + s * (r + d) + c * u, y, z + c * (r + d) - s * u], look: [s, 0, c] };
};
const archLine = (w, y0, top, steps) => {
  const half = w / 2;
  const head = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (180 * i) / steps * RAD;
    return [half * Math.cos(a), top - half + half * Math.sin(a)];
  });
  return [[-half, y0], [half, y0], ...head];
};
/** A round-headed window: pale surround, dark pane, a mullion that forks at the head. */
function opening(out, wall, u, w, y0, top, detail, { pane = GLASS, frame = PALE, mullion = true } = {}) {
  const steps = [2, 4, 8][detail];
  const draw = (grow, d, slot, color) =>
    face(out, slot, archLine(w + grow * 2, y0 - grow * 0.6, top + grow, steps).map(([a, y]) => wall.at(u + a, y, d)), wall.look, color);
  if (detail && frame) draw(0.4, 0.05, 'trim', frame);
  draw(0, 0.1, 'glass', pane);
  if (detail < 2 || !mullion) return;
  const bar = (a0, b0, a1, b1) =>
    face(out, 'trim', [wall.at(u + a0, b0, 0.15), wall.at(u + a1, b0, 0.15), wall.at(u + a1, b1, 0.15), wall.at(u + a0, b1, 0.15)], wall.look, PALE);
  bar(-0.11, y0, 0.11, top - w * 0.42);
  bar(-w / 2, top - w * 0.55, w / 2, top - w * 0.42);
}
/** A rose window with eight petals in pale tracery. */
function rose(out, wall, y, r, detail) {
  const disc = (radius, d, slot, color, n) =>
    face(out, slot, Array.from({ length: n }, (_, i) => wall.at(radius * Math.cos((360 * i / n) * RAD), y + radius * Math.sin((360 * i / n) * RAD), d)), wall.look, color);
  const n = [8, 12, 24][detail];
  if (detail) disc(r * 1.32, 0.05, 'trim', PALE, n);
  disc(r, 0.1, 'glass', GLASS, n);
  const hoop = (cu, cv, radius, width, sides) => {
    for (let i = 0; i < sides; i++) {
      const [a, b] = [i, i + 1].map((k) => (360 * k / sides) * RAD);
      const p = (t, q) => wall.at(cu + q * Math.cos(t), y + cv + q * Math.sin(t), 0.15);
      face(out, 'glass', [p(a, radius), p(b, radius), p(b, radius + width), p(a, radius + width)], wall.look, TRACERY);
    }
  };
  if (detail === 2) {
    hoop(0, 0, r * 0.94, r * 0.08, 24);
    hoop(0, 0, r * 0.2, r * 0.07, 10);
    for (let k = 0; k < 8; k++) hoop(r * 0.6 * Math.cos(45 * k * RAD), r * 0.6 * Math.sin(45 * k * RAD), r * 0.27, r * 0.065, 10);
  } else if (detail)
    for (let k = 0; k < 8; k++) {
      const [c, s] = [Math.cos(45 * k * RAD), Math.sin(45 * k * RAD)];
      const p = (a, b) => wall.at(a * c - b * s, y + a * s + b * c, 0.15);
      face(out, 'glass', [p(r * 0.2, -r * 0.05), p(r * 0.95, -r * 0.05), p(r * 0.95, r * 0.05), p(r * 0.2, r * 0.05)], wall.look, TRACERY);
    }
}
/** A gable wall with its pale raking cope. */
function gable(out, wall, half, eave, peak, detail) {
  face(out, 'stone', [wall.at(-half, eave), wall.at(half, eave), wall.at(0, peak)], wall.look, WALL);
  if (detail)
    for (const s of [-1, 1])
      beam(out, 'trim', wall.at(s * (half + 0.3), eave - 0.1, 0.1), wall.at(0, peak + 0.15, 0.1), 0.9, 0.6, STAIN);
}

function tower(out, s, detail) {
  const c = [s * 10.7, 38];
  const [x, z] = c;
  block(out, 'foundation', [x - 4.9, x + 4.9], [FOUNDATION, FLOOR + 0.6], [z - 4.7, z + 5], BASE);
  block(out, 'stone', [x - 4.1, x + 4.1], [FLOOR, FLOOR + 39.4], [z - 4.1, z + 4.1], WALL);
  // Corner buttresses in two stages, dark with weather, each closed by a slope.
  if (!detail) block(out, 'trim', [x - 4.7, x + 4.7], [FLOOR, FLOOR + 30], [z - 4.7, z + 4], STAIN);
  for (const u of detail ? [-1, 1] : [])
    for (const v of [-1, 1]) {
      const at = [x + u * 3.85, z + v * 3.85];
      stack(out, 'trim', at, [[FLOOR, 1.25], [FLOOR + 28.8, 1.05], [FLOOR + 30, 0.8]], 4, STAIN);
      stack(out, 'trim', at, [[FLOOR + 29.2, 0.85], [FLOOR + 35.4, 0.85], [FLOOR + 37.2, 0.4]], 4, v > 0 ? PALE : STAIN);
    }
  // Belfry head: dark cornices round a lower stage with cut corners.
  stack(out, 'trim', c, [[FLOOR + 39.2, 4.3], [FLOOR + 39.8, 4.75], [FLOOR + 40.6, 4.75]], 4, DARK);
  stack(out, 'stone', c, [[FLOOR + 40.6, 4], [FLOOR + 46, 4]], detail ? 8 : 4, STAIN);
  if (detail) stack(out, 'stone', c, [[FLOOR + 40.6, 3.7], [FLOOR + 46, 3.7]], 4, STAIN);
  stack(out, 'trim', c, [[FLOOR + 45.8, 4.2], [FLOOR + 46.6, 4.45], [FLOOR + 46.6, 3.6]], 4, DARK);
  // Spire of eleven stone courses, each a little wider than the foot of the next.
  const [low, high] = [FLOOR + 46.6, FLOOR + 66.4];
  const half = (y) => 0.12 + (3.55 * (high - y)) / (high - low);
  const courses = [1, 5, 11][detail];
  const stages = [];
  for (let k = 0; k < courses; k++) {
    const [a, b] = [k, k + 1].map((i) => low + ((high - low) * i) / courses);
    stages.push([a, half(a)], [b, half(b) + (detail ? 0.1 : 0)]);
  }
  if (detail)
    for (let k = 0; k < courses; k++) {
      const [a, b] = [stages[2 * k], stages[2 * k + 1]];
      stack(out, 'roof', c, [a, [b[0] - 0.28, b[1] + 0.02]], 8, k % 3 === 2 ? STAIN : SPIRE);
      stack(out, 'roof', c, [[b[0] - 0.28, b[1] + 0.1], b], 8, JOINT);
    }
  else stack(out, 'roof', c, [stages[0], [high, 0]], 8, SPIRE);
  if (detail)
    for (const u of [-1, 1])
      for (const v of [-1, 1]) stack(out, 'roof', [x + u * 3.3, z + v * 3.3], [[low, 0.85], [FLOOR + 51.8, 0]], 4, SPIRE);
  tube(out, 'glass', [x, high - 0.4, z], [x, 75, z], detail ? 0.09 : 0.14, DARK, 4);
  if (detail === 2) beam(out, 'glass', [x - 0.8, 73.8, z], [x + 0.8, 73.8, z], 0.16, 0.16, DARK);
  // Openings, the same on the three free sides.
  const sides = [wallZ(z + 4.1), { at: (u, y, d = 0) => [x + s * (4.1 + d), y, z + u], look: [s, 0, 0] }, { at: (u, y, d = 0) => [x - s * (4.1 + d), y, z + u], look: [-s, 0, 0] }, { at: (u, y, d = 0) => [x + u, y, z - 4.1 - d], look: [0, 0, -1] }];
  sides.forEach((wall, i) => {
    const own = i === 0 ? { at: (u, y, d = 0) => wall.at(x + u, y, d), look: wall.look } : wall;
    louver(out, own, 3.6, FLOOR + 29.6, FLOOR + 36.8, detail);
    const inner = { at: (u, y, d = 0) => own.at(u, y, d - 0.4), look: own.look };
    if (detail) for (const u of [-2.55, 0, 2.55]) block4(out, inner, u, u ? 1.05 : 1.9, FLOOR + 42.2, FLOOR + 44.9);
    if (i > 1) return;
    louver(out, own, 3.6, FLOOR + (i ? 21 : 14.2), FLOOR + (i ? 26 : 21.6), detail);
    if (i) return;
    // Side door under its deep round arch, and the balustrade across the tower.
    if (detail) opening(out, own, 0, 4.5, FLOOR + 0.1, FLOOR + 6.9, detail, { pane: STAIN, mullion: false });
    const door = { at: (u, y, d = 0) => own.at(u, y, d + 0.05), look: own.look };
    opening(out, door, 0, 3.2, FLOOR + 0.1, FLOOR + 6.2, detail, { pane: DOOR, frame: null, mullion: false });
  });
  // Stair turret on the outer side, with its ringed cone.
  if (!detail) return;
  const t = [x + s * 4.9, 38.6];
  stack(out, 'stone', t, [[FOUNDATION, 1.7], [FLOOR + 17.6, 1.55]], 8, WALL);
  stack(out, 'roof', t, [[FLOOR + 17.6, 1.85], [FLOOR + 19.4, 1.15], [FLOOR + 19.4, 1.35], [FLOOR + 22.4, 0]], 8, SPIRE);
}
function louver(out, wall, w, y0, top, detail) {
  opening(out, wall, 0, w, y0, top, Math.min(detail, 1), { pane: GLASS });
  if (detail < 2) return;
  for (const u of [-w / 4, w / 4])
    for (let y = y0 + 0.5; y < top - w * 0.42; y += 1.05)
      face(out, 'glass', [wall.at(u - w * 0.19, y, 0.15), wall.at(u + w * 0.19, y, 0.15), wall.at(u + w * 0.19, y + 0.42, 0.15), wall.at(u - w * 0.19, y + 0.42, 0.15)], wall.look, PALE);
  face(out, 'trim', [wall.at(-0.16, y0, 0.18), wall.at(0.16, y0, 0.18), wall.at(0.16, top - w * 0.3, 0.18), wall.at(-0.16, top - w * 0.3, 0.18)], wall.look, PALE);
}
const block4 = (out, wall, u, w, y0, y1) =>
  face(out, 'glass', [wall.at(u - w / 2, y0, 0.1), wall.at(u + w / 2, y0, 0.1), wall.at(u + w / 2, y1, 0.1), wall.at(u - w / 2, y1, 0.1)], wall.look, GLASS);

/** The front between the towers: rose under a wide gable, gallery, and the gabled porch. */
function front(out, detail) {
  const wall = wallZ(41.4);
  block(out, 'stone', [-6.7, 6.7], [FLOOR, FLOOR + 26.3], [33.6, 41.4], WALL);
  gable(out, wall, 6.7, FLOOR + 26.3, PEAK, detail);
  rose(out, wall, FLOOR + 19.4, 3.75, detail);
  if (detail) slots(out, wall, 7, FLOOR + 13, FLOOR + 15.7, 9.6, detail);
  // Balustrade over the doors.
  for (const [a, b, z] of [[-6.5, 6.5, 41.4], [7.9, 13.5, 42.1], [-13.5, -7.9, 42.1]]) {
    block(out, 'trim', [a, b], [FLOOR + 11.2, FLOOR + 12.9], [z - 0.2, z + 0.5], DARK);
  }
  // Porch: a gabled block with four arched orders stepping back to the door.
  const z = 43.2;
  const outer = [[-5.3, FLOOR], [5.3, FLOOR], [5.3, FLOOR + 7.9], [0, FLOOR + 11.3], [-5.3, FLOOR + 7.9]];
  const orders = detail === 2 ? 5 : detail ? 3 : 1;
  const radius = (k) => 4.3 - (2.1 * k) / orders;
  const depth = (k) => z - (1.6 * k) / orders; // the back stays in front of the nave wall
  const steps = [4, 6, 12][detail];
  const spring = FLOOR + 4.9;
  // Rays from the middle of the arch, through its points and the corners of the block.
  const rays = [...new Set([...Array.from({ length: steps + 1 }, (_, i) => (180 * i) / steps), ...outer.slice(2).map(([u, y]) => Math.atan2(y - spring, u) / RAD)])].sort((a, b) => a - b);
  const reach = (a) => {
    let best = Infinity;
    const [c, q] = [Math.cos(a * RAD), Math.sin(a * RAD)];
    outer.forEach((p, i) => {
      const e = outer[(i + 1) % outer.length];
      const [dx, dy] = [e[0] - p[0], e[1] - p[1]];
      const det = c * dy - q * dx;
      if (Math.abs(det) < 1e-9) return;
      const t = (p[0] * dy - (p[1] - spring) * dx) / det;
      const w = (p[0] * q - (p[1] - spring) * c) / det;
      if (t > 0 && w > -1e-6 && w < 1 + 1e-6) best = Math.min(best, t);
    });
    return best;
  };
  const on = (a, r, d) => [r * Math.cos(a * RAD), spring + r * Math.sin(a * RAD), d];
  for (let i = 0; i + 1 < rays.length; i++) {
    const [a, b] = [rays[i], rays[i + 1]];
    face(out, 'stone', [on(a, radius(0), z), on(b, radius(0), z), on(b, reach(b), z), on(a, reach(a), z)], [0, 0, 1], PALE);
    for (let k = 0; k < orders; k++) {
      const [r, n] = [radius(k), radius(k + 1)];
      const inward = [-Math.cos(((a + b) / 2) * RAD), -Math.sin(((a + b) / 2) * RAD), 0];
      face(out, 'trim', [on(a, r, depth(k)), on(b, r, depth(k)), on(b, r, depth(k + 1)), on(a, r, depth(k + 1))], inward, STAIN);
      face(out, 'trim', [on(a, r, depth(k + 1)), on(b, r, depth(k + 1)), on(b, n, depth(k + 1)), on(a, n, depth(k + 1))], [0, 0, 1], WALL);
    }
  }
  for (const s of [-1, 1]) {
    face(out, 'stone', [[s * 5.3, FLOOR, z], [s * radius(0), FLOOR, z], [s * radius(0), spring, z], [s * 5.3, spring, z]], [0, 0, 1], PALE);
    for (let k = 0; k < orders; k++) {
      const [r, n] = [radius(k), radius(k + 1)];
      face(out, 'trim', [[s * r, FLOOR, depth(k)], [s * r, FLOOR, depth(k + 1)], [s * r, spring, depth(k + 1)], [s * r, spring, depth(k)]], [-s, 0, 0], STAIN);
      face(out, 'trim', [[s * r, FLOOR, depth(k + 1)], [s * n, FLOOR, depth(k + 1)], [s * n, spring, depth(k + 1)], [s * r, spring, depth(k + 1)]], [0, 0, 1], WALL);
    }
    face(out, 'stone', [[s * 5.3, FLOOR, z], [s * 5.3, FLOOR, 41], [s * 5.3, FLOOR + 7.9, 41], [s * 5.3, FLOOR + 7.9, z]], [s, 0, 0], WALL);
    face(out, 'roof', [[s * 5.7, FLOOR + 7.7, z + 0.3], [s * 5.7, FLOOR + 7.7, 41.2], [0, FLOOR + 11.5, 41.2], [0, FLOOR + 11.5, z + 0.3]], [s, 2, 0], DARK);
    beam(out, 'trim', [s * 5.6, FLOOR + 7.55, z + 0.12], [0, FLOOR + 11.25, z + 0.12], 0.5, 0.45, DARK);
  }
  const back = wallZ(depth(orders) - 0.02);
  face(out, 'trim', archLine(4.4, FLOOR, spring + 2.2, steps).map(([u, y]) => back.at(u, y)), [0, 0, 1], PALE);
  block4(out, back, 0, 2.9, FLOOR, FLOOR + 4.1);
  if (detail) face(out, 'glass', Array.from({ length: 10 }, (_, i) => back.at(0.95 * Math.cos(36 * i * RAD), FLOOR + 5.7 + 0.95 * Math.sin(36 * i * RAD), 0.1)), [0, 0, 1], GLASS);
}
/** A row of dark upright slots in a pale frame. */
function slots(out, wall, n, y0, y1, width, detail) {
  if (detail < 2) return block4(out, wall, 0, width - 0.6, y0, y1);
  face(out, 'trim', [wall.at(-width / 2, y0 - 0.3, 0.05), wall.at(width / 2, y0 - 0.3, 0.05), wall.at(width / 2, y1 + 0.4, 0.05), wall.at(-width / 2, y1 + 0.4, 0.05)], wall.look, PALE);
  for (let i = 0; i < n; i++) block4(out, wall, ((i + 0.5) / n - 0.5) * (width - 0.4), ((width - 0.4) / n) * 0.62, y0, y1);
}

/** Nave and choir: clerestory, pierced parapet, low roofs, aisles and their raking buttresses. */
function hall(out, detail) {
  const stretches = [
    { from: 33.7, to: 7, piers: [27.4, 21, 14.6], windows: [30.6, 24.2, 17.8, 10.9], low: [30.6, 24.2, 17.8] },
    { from: -7, to: CHOIR, piers: [-14.2, -20.2, -26.2], windows: [-10.7, -17.2, -23.2, -28], low: [-10.7] },
  ];
  block(out, 'stone', [-NAVE, NAVE], [FLOOR, EAVE], [CHOIR, 34], WALL);
  for (const s of [-1, 1]) {
    for (const { from, to, piers, windows, low } of stretches) {
      const [z0, z1] = [to, from];
      block(out, 'trim', [s * (NAVE - 0.5), s * (NAVE + 0.35)], [EAVE, PARAPET], [z0, z1], DARK);
      face(out, 'roof', [[s * (NAVE - 0.4), PARAPET - 0.5, z0], [s * (NAVE - 0.4), PARAPET - 0.5, z1], [0, RIDGE, z1], [0, RIDGE, z0]], [s, 3, 0], SHEET);
      // Aisle: rough base, wall, lean-to roof.
      block(out, 'foundation', [s * (NAVE - 1), s * (SIDE + 0.25)], [FOUNDATION, FLOOR + 0.6], [z0, z1], BASE);
      block(out, 'stone', [s * (NAVE - 1), s * SIDE], [FLOOR + 0.6, AISLE], [z0, z1], WALL);
      face(out, 'roof', [[s * (SIDE + 0.35), AISLE, z0], [s * (SIDE + 0.35), AISLE, z1], [s * NAVE, LEAN, z1], [s * NAVE, LEAN, z0]], [s, 3, 0], SHEET);
      if (detail) block(out, 'trim', [s * SIDE, s * (SIDE + 0.4)], [AISLE - 0.7, AISLE + 0.05], [z0, z1], STAIN);
      const high = wallX(s * NAVE);
      for (const z of windows) if (detail || z % 1 !== 0) opening(out, high, z, z < -27 ? 2 : 3.1, FLOOR + 15.4, FLOOR + 22.6, detail);
      if (detail) for (const z of low) opening(out, wallX(s * SIDE), z, 2.8, FLOOR + 2.6, FLOOR + 8, detail);
      for (const z of piers) {
        if (!detail) {
          beam(out, 'trim', [s * 14.6, FLOOR + 11.4, z], [s * NAVE, FLOOR + 20.4, z], 0.8, 1.3, STAIN);
          continue;
        }
        block(out, 'trim', [s * (SIDE - 0.4), s * (SIDE + 1.3)], [FOUNDATION, FLOOR + 11.3], [z - 0.55, z + 0.55], STAIN);
        stack(out, 'trim', [s * (SIDE + 0.45), z], [[FLOOR + 11.3, 0.8], [FLOOR + 13.2, 0]], 4, STAIN);
        beam(out, 'trim', [s * (SIDE + 0.3), FLOOR + 11, z], [s * (NAVE - 0.2), FLOOR + 20.8, z], 0.62, 1.25, STAIN);
        block(out, 'trim', [s * NAVE, s * (NAVE + 0.45)], [LEAN - 1, EAVE + 0.1], [z - 0.4, z + 0.4], STAIN);
        stack(out, 'trim', [s * (NAVE + 0.05), z], [[PARAPET, 0.5], [PARAPET + 2.3, 0]], 4, DARK);
      }
      // Round holes in the parapet: the light roof shows through them.
      if (detail === 2)
        for (let z = z1 - 1.5; z > z0 + 0.8; z -= 2.05) {
          if (piers.some((p) => Math.abs(p - z) < 0.8)) continue;
          const wall = wallX(s * (NAVE + 0.35), z);
          face(out, 'glass', Array.from({ length: 8 }, (_, i) => wall.at(0.42 * Math.cos(45 * i * RAD), PARAPET - 1.05 + 0.42 * Math.sin(45 * i * RAD), 0.05)), wall.look, TRACERY);
        }
    }
  }
}

/** The round east end: high choir and the lower walk around it. */
function apse(out, detail) {
  const n = [4, 6, 8][detail];
  const ring = (r, y) => Array.from({ length: n + 1 }, (_, i) => {
    const a = (90 + (180 * i) / n) * RAD;
    return [r * Math.sin(a), y, CHOIR + r * Math.cos(a)];
  });
  const belt = (slot, r0, y0, r1, y1, color, look) => {
    const [a, b] = [ring(r0, y0), ring(r1, y1)];
    for (let i = 0; i < n; i++) {
      const mid = [a[i][0] + a[i + 1][0], look ?? 0, a[i][2] + a[i + 1][2] - 2 * CHOIR];
      if (r1 < 0.01) face(out, slot, [a[i], a[i + 1], b[i]], mid, color);
      else face(out, slot, [a[i], a[i + 1], b[i + 1], b[i]], mid, color);
    }
  };
  belt('foundation', 14.6, FOUNDATION, 14.6, FLOOR + 1.6, BASE);
  belt('stone', 14.2, FLOOR + 1.4, 14.2, AISLE, WALL);
  if (detail) belt('trim', 14.55, AISLE - 0.7, 14.55, AISLE, STAIN);
  belt('roof', 14.6, AISLE, NAVE, LEAN, SHEET, 40);
  belt('stone', NAVE, LEAN - 0.5, NAVE, EAVE, WALL);
  belt('trim', NAVE + 0.35, EAVE - 0.1, NAVE + 0.35, PARAPET, DARK);
  belt('trim', NAVE + 0.35, PARAPET, NAVE - 0.5, PARAPET, DARK, 40);
  belt('roof', NAVE - 0.4, PARAPET - 0.5, 0, RIDGE, SHEET, 40);
  if (!detail) return;
  for (let i = 0; i < n; i++) {
    const angle = 90 + (180 * (i + 0.5)) / n;
    const flat = Math.cos((90 / n) * RAD);
    if (detail === 2 || i % 2 === 0) opening(out, wallAt([0, CHOIR], NAVE * flat, angle), 0, 1.7, FLOOR + 15.8, FLOOR + 22.3, detail);
    opening(out, wallAt([0, CHOIR], 14.2 * flat, angle), 0, 2.4, FLOOR + 3, FLOOR + 8, detail);
    if (!i) continue;
    const a = (90 + (180 * i) / n) * RAD;
    const p = (r, y) => [r * Math.sin(a), y, CHOIR + r * Math.cos(a)];
    beam(out, 'trim', p(14.4, FLOOR + 11), p(NAVE - 0.2, FLOOR + 20.8), 0.55, 1.2, STAIN);
    stack(out, 'trim', [p(14.6, 0)[0], p(14.6, 0)[2]], [[FOUNDATION, 0.75], [FLOOR + 11.3, 0.75], [FLOOR + 13.2, 0]], 4, STAIN);
    stack(out, 'trim', [p(NAVE + 0.1, 0)[0], p(NAVE + 0.1, 0)[2]], [[PARAPET, 0.45], [PARAPET + 2.2, 0]], 4, DARK);
  }
}

/** One arm of the transept with its rose, the round chapel before it and the side doors. */
function arm(out, s, detail) {
  const wall = wallX(s * ARM);
  block(out, 'foundation', [s * 6, s * (ARM + 0.4)], [FOUNDATION, FLOOR + 0.6], [-7.3, 7.3], BASE);
  block(out, 'stone', [s * 6, s * ARM], [FLOOR + 0.6, FLOOR + 26.3], [-7, 7], WALL);
  gable(out, wall, 7, FLOOR + 26.3, PEAK, detail);
  for (const v of [-1, 1]) {
    face(out, 'roof', [[s * (ARM + 0.2), FLOOR + 26.4, v * 7.2], [0, FLOOR + 26.4, v * 7.2], [0, PEAK + 0.1, 0], [s * (ARM + 0.2), PEAK + 0.1, 0]], [0, 2, v], SHEET);
    if (!detail) continue;
    block(out, 'trim', [s * (ARM - 1.6), s * (ARM + 0.6)], [FOUNDATION, FLOOR + 25], [v * 5.7, v * 7.5], STAIN);
    stack(out, 'trim', [s * (ARM - 0.4), v * 6.7], [[FLOOR + 25, 0.9], [FLOOR + 28.4, 0]], 4, STAIN);
    block(out, 'trim', [s * (NAVE + 0.6), s * (ARM - 1.6)], [EAVE + 0.4, FLOOR + 26.6], [v * 7, v * 7.3], DARK);
    for (const x of [10.6, 16]) opening(out, v > 0 ? shift(wallZ(7), s * x) : shift(wallZ(-7, -1), s * x), 0, 2.6, FLOOR + 15.4, FLOOR + 22.6, detail);
  }
  rose(out, wall, FLOOR + 20.4, 3.6, detail);
  if (detail) slots(out, wall, 8, FLOOR + 12.4, FLOOR + 15.4, 8.4, detail);
  // Chapel: five free sides of an octagon.
  const c = [s * ARM, -0.4];
  stack(out, 'foundation', c, [[FOUNDATION, 4.4], [FLOOR + 1, 4.4]], 8, BASE);
  stack(out, 'stone', c, [[FLOOR + 1, 4.1], [FLOOR + 8.2, 4.1]], 8, STAIN);
  stack(out, 'roof', c, [[FLOOR + 8, 4.6], [FLOOR + 8.5, 4.6], [FLOOR + 11.4, 0]], 8, SPIRE);
  if (detail) for (const a of [0, 45, 90, 135, 180]) opening(out, wallAt(c, 4.1, s * a), 0, 1.7, FLOOR + 3.4, FLOOR + 7.2, detail);
  // Lean-to beside the arm, falling away from it, with a small rose over its door.
  for (const v of [-1, 1]) {
    const [near, far] = [v * 6.9, v * 14.2];
    const [x0, x1] = [s * (SIDE - 1), s * 19.6];
    const top = [FLOOR + 13.6, FLOOR + 8.6];
    const side = (x) => [[x, FOUNDATION, near], [x, FOUNDATION, far], [x, top[1], far], [x, top[0], near]];
    face(out, 'stone', side(x1), [s, 0, 0], WALL);
    face(out, 'stone', [[x0, FOUNDATION, far], [x1, FOUNDATION, far], [x1, top[1], far], [x0, top[1], far]], [0, 0, v], WALL);
    face(out, 'roof', [[s * 7, top[0] + 0.15, near], [x1 + s * 0.4, top[0] + 0.15, near], [x1 + s * 0.4, top[1] + 0.05, far + v * 0.4], [s * 7, top[1] + 0.05, far + v * 0.4]], [0, 3, v], SHEET);
    if (!detail) continue;
    const at = shift(wallX(x1), v * 10.4);
    opening(out, at, 0, 1.9, FLOOR + 0.1, FLOOR + 3.8, 1, { pane: DOOR, mullion: false });
    small(out, at, FLOOR + 6.3, 1.25, detail);
    // Porch on posts before the door, with its flight of stairs.
    const [z0, z1] = v > 0 ? [8, 14.2] : [-14.5, -8];
    block(out, 'foundation', [x1, s * 26.6], [FLOOR - 0.5, FLOOR], [z0, z1], PAVE);
    for (const z of [z0 + 0.4, z1 - 0.4]) block(out, 'foundation', [s * 25.8, s * 26.5], [FOUNDATION, FLOOR + 1.1], [z - 0.35, z + 0.35], BASE);
    block(out, 'trim', [s * 26.2, s * 26.5], [FLOOR, FLOOR + 0.95], [z0 + 0.6, z1 - 0.6], STAIN);
    const steps = detail === 2 ? 6 : 3;
    if (v > 0) for (let i = 0; i < steps; i++) block(out, 'foundation', [s * 23.6, s * 26.4], [FOUNDATION, FLOOR - ((i + 0.6) * FLOOR) / steps], [14.2 + (i * 4.6) / steps, 14.2 + ((i + 1) * 4.6) / steps], PAVE);
  }
  // Low flat sacristy beside the choir.
  block(out, 'foundation', [s * 13, s * 21.9], [FOUNDATION, FLOOR + 0.6], [-29.5, -14.4], BASE);
  block(out, 'stone', [s * 13, s * 21.6], [FLOOR + 0.6, FLOOR + 7], [-29.2, -14.6], WALL);
  block(out, 'trim', [s * 13, s * 21.95], [FLOOR + 7, FLOOR + 7.9], [-29.5, -14.4], STAIN);
  if (detail) for (const z of [-18.6, -25.2]) opening(out, wallX(s * 21.6), z, 2.7, FLOOR + 2, FLOOR + 6.3, detail);
}
const shift = (wall, by) => ({ at: (u, y, d) => wall.at(u + by, y, d), look: wall.look });
function small(out, wall, y, r, detail) {
  const n = detail === 2 ? 12 : 8;
  const disc = (radius, d, slot, color) =>
    face(out, slot, Array.from({ length: n }, (_, i) => wall.at(radius * Math.cos(((360 * i) / n) * RAD), y + radius * Math.sin(((360 * i) / n) * RAD), d)), wall.look, color);
  disc(r * 1.35, 0.05, 'trim', PALE);
  disc(r, 0.1, 'glass', GLASS);
}

/** The eight-sided lantern over the crossing. */
function lantern(out, detail) {
  const c = [0, 0];
  stack(out, 'stone', c, [[FLOOR + 25.5, 7.1], [FLOOR + 36.6, 7.1]], 8, LANTERN);
  stack(out, 'roof', c, [[FLOOR + 36.4, 7.75], [FLOOR + 36.9, 7.75], [FLOOR + 40.6, 1], [FLOOR + 40.6, 0.75], [FLOOR + 43, 0]], 8, SPIRE);
  tube(out, 'glass', [0, FLOOR + 42.2, 0], [0, FLOOR + 46, 0], 0.13, DARK, 4);
  if (detail) beam(out, 'glass', [0, FLOOR + 44.9, -0.95], [0, FLOOR + 44.9, 0.95], 0.22, 0.22, DARK);
  if (detail) stack(out, 'trim', c, [[FLOOR + 30.6, 7.15], [FLOOR + 31, 7.35], [FLOOR + 31.4, 7.15]], 8, STAIN);
  for (let k = 0; k < 8; k++) {
    const wall = wallAt(c, 7.1, 45 * k);
    if (detail) for (const u of [-1.55, 0, 1.55]) opening(out, wall, u, 1.05, FLOOR + 32, FLOOR + 34.9, 1, { mullion: false, frame: null });
    else if (k % 2 === 0) block4(out, wall, 0, 4, FLOOR + 32, FLOOR + 34.6);
  }
}

/** The raised forecourt and its steps, facing the square. */
function steps(out, detail) {
  const n = [1, 4, 8][detail];
  block(out, 'foundation', [-17.5, 17.5], [FOUNDATION, FLOOR - 0.05], [42, 47.5], PAVE);
  for (let i = 0; i < n; i++)
    block(out, 'foundation', [-17.5 - (i + 1) * (3 / n), 17.5 + (i + 1) * (3 / n)], [FOUNDATION, FLOOR - 0.05 - ((i + 1) * (FLOOR - 0.3)) / (n + 0.4)], [41 - i * 0.02, 47.5 + ((i + 1) * 5.5) / n], PAVE);
}

function cathedral(out, detail) {
  steps(out, detail);
  hall(out, detail);
  apse(out, detail);
  for (const s of [-1, 1]) {
    tower(out, s, detail);
    arm(out, s, detail);
  }
  front(out, detail);
  lantern(out, detail);
}

const LAYERS = { over: ['foundation', 'stone', 'roof', 'trim', 'glass'], grade: FOUNDATION };
const level = (detail, maxTriangles) =>
  layered(outward((out) => cathedral(out, detail), { maxTriangles }), LAYERS);
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildMaster = level(2, 16000);
