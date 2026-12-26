/**
 * The Spanish Steps: Francesco de Sanctis's stair of 1723-1726 from Piazza di Spagna up to Trinità
 * dei Monti, with Pietro Bernini's Barcaccia fountain at its foot, the Sallustian obelisk on the
 * terrace at the top, and the twin-towered church behind it.
 *
 * Frame (footprint.json): the anchor lies on the middle terrace, +Z runs down to the fountain and
 * +X toward the Keats-Shelley House. Y = 0 is Piazza di Spagna. The outline of every flight, terrace
 * and retaining wall follows OpenStreetMap; the flights carry the mapped step counts (40, 36, 24 and
 * 36) at 0.165 m a step. The church stands 10 degrees askew to the stair and is drawn in a frame of
 * its own (`turned`), as mapped.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const STEP = rgb('dcd4c4'),
  RISER = rgb('b3aa98'),
  PAVE = rgb('cdc5b6'),
  WALL = rgb('ddd5c5'),
  PALE = rgb('ebe6da');
const PANEL = rgb('c99c6c'),
  WHITE = rgb('f4f1e9'),
  CREAM = rgb('e9e3d6'),
  SIDE = rgb('dfd2b8');
const TILE = rgb('b9795a'),
  LEAD = rgb('97969a'),
  GRANITE = rgb('b8957f'),
  BLOCK = rgb('b0a196'),
  IRON = rgb('4b5450');
const DARK = rgb('2f3438'),
  WATER = rgb('5f8a8c');

const LANDING = 6.6,
  FRONT = 10,
  MIDDLE = 12.5,
  UPPER = 16.5,
  TOP = 22.4;
const pick = (d, ...v) => v[d];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The same recorder with every point turned about Y and moved: a building in its own frame. */
function turned(out, cx, cz, angle) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const at = ([x, y, z]) => [cx + x * c - z * s, y, cz + x * s + z * c];
  const dir = ([x, y, z]) => [x * c - z * s, y, x * s + z * c];
  const ring = (r) => r.map(([x, z]) => [cx + x * c - z * s, cz + x * s + z * c]);
  return {
    addTriangle: (a, b, p, n, ...r) => out.addTriangle(a, b, p.map(at), dir(n), ...r),
    addQuad: (a, b, p, n, ...r) => out.addQuad(a, b, p.map(at), dir(n), ...r),
    addConvexPolygon: (a, b, p, n, ...r) => out.addConvexPolygon(a, b, p.map(at), dir(n), ...r),
    addCap: (a, b, o, h, ...r) => out.addCap(a, b, ring(o), h.map(ring), ...r),
  };
}

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** A flight between two edges given left to right as seen from the foot; `n` steps, or a ramp. */
function flight(out, lower, upper, y0, y1, n, detail) {
  const steps = pick(detail, 1, 1, Math.max(2, Math.round(n / 3)), n);
  const dy = (y1 - y0) / steps;
  for (let i = 0; i < steps; i++) {
    const a = lower.map((p, k) => mix(p, upper[k], i / steps)),
      b = lower.map((p, k) => mix(p, upper[k], (i + 1) / steps));
    const y = y0 + dy * i,
      Y = y + dy;
    for (let k = 0; k + 1 < a.length; k++) {
      const P = (p, h) => [p[0], h, p[1]];
      if (detail > 1) quad4(out, 'stone', P(a[k], y), P(a[k + 1], y), P(a[k + 1], Y), P(a[k], Y), RISER);
      const h = detail > 1 ? Y : y;
      tri(out, 'stone', P(a[k], h), P(a[k + 1], h), P(b[k + 1], Y), STEP);
      tri(out, 'stone', P(a[k], h), P(b[k + 1], Y), P(b[k], Y), STEP);
    }
  }
}

const slab = (out, ring, y, color = PAVE, depth = 0.8) => extrude(out, 'stone', ring, y - depth, y, color);

/** A sloping wall along [x, z, top] points, its foot `deep` below its top. */
function parapet(out, path, width, deep, detail, color = WALL) {
  for (let i = 0; i + 1 < path.length; i++) {
    const [ax, az, ay] = path[i],
      [bx, bz, by] = path[i + 1];
    const F = wallFace([ax, az], [bx, bz]),
      l = F.length + 0.1,
      w = width / 2;
    const p = (u, d, Y) => F.P(u ? l : -0.1, Y, d * w);
    const lowA = Math.max(-1.2, ay - deep),
      lowB = Math.max(-1.2, by - deep);
    quad4(out, 'stone', p(0, 1, lowA), p(1, 1, lowB), p(1, 1, by), p(0, 1, ay), color);
    quad4(out, 'stone', p(1, -1, lowB), p(0, -1, lowA), p(0, -1, ay), p(1, -1, by), color);
    quad4(out, 'trim', p(0, 1, ay), p(1, 1, by), p(1, -1, by), p(0, -1, ay), PALE);
    quad4(out, 'stone', p(0, -1, lowA), p(0, 1, lowA), p(0, 1, ay), p(0, -1, ay), color);
    quad4(out, 'stone', p(1, 1, lowB), p(1, -1, lowB), p(1, -1, by), p(1, 1, by), color);
    if (detail === 3)
      for (const d of [-1, 1]) {
        const q = [F.P(-0.1, ay - 0.18, d * (w + 0.06)), F.P(l, by - 0.18, d * (w + 0.06)), F.P(l, by, d * (w + 0.06)), F.P(-0.1, ay, d * (w + 0.06))];
        quad4(out, 'trim', ...(d > 0 ? q : q.reverse()), PALE);
      }
  }
}

/** A balustrade along [x, z] points at height y. */
function balustrade(out, path, y, detail, h = 1.05) {
  for (let i = 0; i + 1 < path.length; i++) {
    const F = wallFace(path[i], path[i + 1]);
    if (detail < 2) {
      fbox(out, 'trim', F, 0, F.length, y, y + h, -0.4, 0, PALE);
      continue;
    }
    fbox(out, 'trim', F, 0, F.length, y, y + 0.2, -0.46, 0.04, PALE);
    fbox(out, 'trim', F, 0, F.length, y + h - 0.2, y + h, -0.46, 0.04, PALE, { bottom: true });
    fbox(out, 'trim', F, -0.28, 0.28, y, y + h + 0.03, -0.5, 0.08, PALE);
    const n = Math.max(1, Math.round(F.length / (detail === 3 ? 0.52 : 1.6)));
    for (let k = 0; k < n; k++) {
      const u = (F.length * (k + 0.5)) / n;
      if (detail === 3) {
        const p = F.P(u, 0, -0.21);
        lathe(out, 'trim', [p[0], p[2]], [[y + 0.2, 0.08, 0.08], [y + 0.42, 0.14, 0.14], [y + h - 0.2, 0.07, 0.07]], 4, PALE, { capTop: false });
      } else for (const d of [-0.12, -0.3]) {
        const q = [F.P(u - 0.3, y + 0.2, d), F.P(u + 0.3, y + 0.2, d), F.P(u + 0.3, y + h - 0.2, d), F.P(u - 0.3, y + h - 0.2, d)];
        quad4(out, 'trim', ...(d > -0.2 ? q : q.reverse()), PALE);
      }
    }
  }
}

/** A retaining wall along [x, z] points with ochre panels between travertine strips; stretch `tablet` bears the inscribed stone instead. */
function panelled(out, path, y0, y1, detail, tablet) {
  for (let i = 0; i + 1 < path.length; i++) {
    const F = wallFace(path[i], path[i + 1]);
    flat(out, 'stone', F, 0, F.length, y0 - 0.6, y1, 0, WALL);
    if (detail === 0) continue;
    if (F.length > 1.6) flat(out, 'wall', F, 0.55, F.length - 0.55, y0 + 0.75, y1 - 0.5, detail === 1 ? 0.14 : 0.05, i === tablet ? PALE : PANEL);
    if (detail < 2) continue;
    fbox(out, 'trim', F, -0.05, F.length + 0.05, y1 - 0.28, y1, 0, 0.2, PALE, { bottom: true });
    fbox(out, 'trim', F, -0.05, F.length + 0.05, y0 - 0.1, y0 + 0.45, 0, 0.14, PALE);
    fbox(out, 'trim', F, -0.4, 0.4, y0, y1, 0, 0.12, PALE);
  }
}

function lamp(out, x, z, y, detail) {
  if (detail < 2) return;
  lathe(out, 'granite', [x, z], [[y, 0.26, 0.26], [y + 0.9, 0.16, 0.16], [y + 1, 0.08, 0.08], [y + 3.7, 0.06, 0.06]], detail === 3 ? 8 : 4, IRON);
  lathe(out, 'glass', [x, z], [[y + 3.7, 0.16, 0.16], [y + 4.3, 0.3, 0.3]], detail === 3 ? 6 : 4, PALE);
  lathe(out, 'granite', [x, z], [[y + 4.3, 0.34, 0.34], [y + 4.7, 0.08, 0.08]], detail === 3 ? 6 : 4, IRON);
}

/** A stone globe on its pillar at the foot of the stair. */
function globe(out, x, z, y, detail) {
  abox(out, 'trim', [x - 0.55, -1.2, z - 0.55], [x + 0.55, y + 1.7, z + 0.55], WALL, { bottom: false });
  abox(out, 'trim', [x - 0.7, y + 1.7, z - 0.7], [x + 0.7, y + 1.95, z + 0.7], PALE);
  sphere(out, 'trim', [x, y + 2.65, z], [0.72, 0.72, 0.72], PALE, pick(detail, 4, 5, 8, 14), pick(detail, 2, 3, 5, 8));
}

const LEFT = [[-9.6, 44.2], [-10.1, 39.5], [-8.5, 34.3], [-7.8, 31.3], [-7, 26.3], [-7.6, 21.8], [-10.3, 19.1], [-12.9, 15.1], [-14.8, 10.3], [-17.3, 3.2]];
const RIGHT = [[20.2, 6.9], [19.3, 12.2], [17.2, 16.5], [14.4, 19.9], [12.3, 22.9], [12.1, 32], [11.8, 41.6], [11.4, 44.8]];
const EDGE_B = [[-10.3, 7.8], [-8.3, 6.5], [-4.2, 6.5], [-0.8, 6.6], [2.5, 6.7], [5.2, 6.4], [7.8, 6.2], [10.4, 7.1], [12.9, 8.1], [13.5, 9.1]];
const EDGE_C = [[-17.8, -34], [-14.8, -30.8], [-11.4, -28], [-7.4, -25.9], [-2.6, -24.3], [1.8, -23.6], [6.2, -23.1], [8.6, -23.3], [14.1, -24.1], [18.6, -26], [23.8, -30.2]];

const levelAt = (z) => {
  const t = [[46, 0], [24, LANDING], [21.5, LANDING], [15.5, FRONT], [4.5, MIDDLE], [-6, MIDDLE], [-18, UPPER], [-24, UPPER], [-34, TOP]];
  if (z >= t[0][0]) return 0;
  for (let i = 0; i + 1 < t.length; i++)
    if (z >= t[i + 1][0]) return t[i][1] + ((t[i + 1][1] - t[i][1]) * (t[i][0] - z)) / (t[i][0] - t[i + 1][0]);
  return TOP;
};

function stairs(out, detail) {
  // First flight, 40 steps, with a bowed foot.
  const foot = [[-9.6, 44.2], [-5.4, 45.3], [-1, 46], [3.5, 46], [7.6, 45.4], [11.4, 44.8]],
    head = [[-7.3, 24], [-3.2, 23.4], [0.6, 23.1], [4.4, 23.1], [8.3, 23.4], [12.3, 23.9]];
  const mid = [[-10, 39.4], [-5.4, 39.8], [-1, 40.1], [3.5, 40.1], [7.6, 39.8], [11.9, 39.4]],
    high = [[-8.2, 32.4], [-3.9, 32.3], [0.1, 32.3], [4, 32.3], [8, 32.3], [12.1, 32.3]];
  const y1 = 1.8,
    y2 = 4.2;
  // The lowest step goes down into the paving, which falls a little under the zero level here.
  for (let k = 0; k + 1 < foot.length; k++)
    quad4(out, 'stone', [foot[k][0], -1.2, foot[k][1]], [foot[k + 1][0], -1.2, foot[k + 1][1]], [foot[k + 1][0], 0.05, foot[k + 1][1]], [foot[k][0], 0.05, foot[k][1]], RISER);
  flight(out, foot, mid, 0.05, y1, 11, detail);
  flight(out, mid, high, y1, y2, 14, detail);
  flight(out, high, head, y2, LANDING, 15, detail);
  // The landing and the second flight, which opens like a fan to the front terrace and both flanks.
  const start = [[-7.6, 21.8], [-4.4, 20.7], [-1.6, 20], [2.4, 20.2], [6.2, 21.4], [8.6, 21.9], [12.7, 22.3]];
  for (const [a, b] of [[head, start]]) {
    const ring = [...a, ...b.slice().reverse()];
    slab(out, ring, LANDING);
  }
  flight(out, start, [[-12, 16.5], [-7.5, 14.7], [-2.5, 13.1], [1.7, 13.1], [7.3, 14.7], [10.3, 16], [16.8, 17]], LANDING, FRONT, 21, detail);
  const flank = (edges, ys, n) => {
    for (let i = 0; i + 1 < edges.length; i++) flight(out, edges[i], edges[i + 1], ys[i], ys[i + 1], n[i], detail);
  };
  flank([[[-12, 16.5], [-7.5, 14.7]], [[-14.6, 10.8], [-8.7, 11.7]], [[-17.1, 3.8], [-10.6, 5]]], [FRONT, 11.2, MIDDLE], [7, 8]);
  flank([[[10.3, 16], [16.8, 17]], [[11.9, 12.5], [19.3, 12.2]], [[13.5, 8.9], [19.9, 8.9]], [[14, 5.6], [20.2, 6.5]]], [FRONT, 11.2, 12, MIDDLE], [7, 5, 3]);
  // The cheeks of those flanks, toward the front terrace.
  parapet(out, [[-10.6, 5, 12.75], [-8.7, 11.7, 11.45], [-7.5, 14.7, 10.25]], 0.4, 2.8, 1);
  parapet(out, [[10.3, 16, 10.25], [11.9, 12.5, 11.45], [13.5, 8.9, 12.25]], 0.4, 2.8, 1);
  slab(out, [[-7.5, 14.7], [-8.7, 11.7], ...EDGE_B, [11.9, 12.5], [10.3, 16], [7.3, 14.7], [1.7, 13.1], [-2.5, 13.1]], FRONT);
  panelled(out, EDGE_B, FRONT, MIDDLE, detail, 3);
  balustrade(out, EDGE_B, MIDDLE, detail);
  // The middle terrace, reaching both garden sides.
  const front3 = [[-10.4, -10], [-6.2, -6.6], [-2.6, -5.4], [1, -5.2], [5.5, -5], [10.5, -5.3], [13.4, -7.2]],
    back3 = [[-6.5, -19.1], [-4.4, -18.5], [-2.7, -18.1], [1.4, -17.7], [4.8, -17.6], [6.6, -17.9], [10.4, -16.5]];
  slab(out, [[-19.2, 3.3], [-17.1, 3.6], [-10.6, 4.8], ...EDGE_B, [14, 5.6], [20.2, 6.5], [23.1, 6.4], [22.7, -0.2], [20.3, 0.1], [19.7, -2.1], [18.7, -4.2], [16.5, -6.1], ...front3.slice().reverse(), [-12.8, -9.8], [-14.6, -8.8], [-15.9, -7.1], [-16, -5.1], [-18.4, -5.6]], MIDDLE, PAVE, 3.4);
  // Third flight, then the upper landing under the high wall, and the two curved flights to the top.
  flight(out, front3, back3, MIDDLE, UPPER, 24, detail);
  slab(out, [...back3, [6.4, -23], [1.8, -23.5], [-2.6, -24.2]], UPPER);
  flank([[[-6.5, -19.1], [-2.6, -24.2]], [[-9.4, -20.8], [-7.4, -25.8]], [[-14.9, -24.5], [-11.4, -27.9]], [[-19.2, -28.8], [-14.8, -30.7]], [[-23.4, -34], [-17.8, -34]]], [UPPER, 17.8, 19.4, 21, TOP], [8, 10, 10, 8]);
  flank([[[6.4, -23], [10.4, -16.5]], [[8.6, -23.2], [13, -17.6]], [[14.1, -24], [18.5, -19.4]], [[18.6, -25.9], [22.2, -21.7]], [[23.8, -30.1], [28.4, -30]]], [UPPER, 17.3, 19.2, 20.6, TOP], [5, 11, 9, 11]);
  panelled(out, EDGE_C, UPPER + 0.1, TOP, detail, 4);
  balustrade(out, EDGE_C, TOP, detail);
  slab(out, [...EDGE_C, [28.4, -30], [28.2, -35.6], [17.4, -34.2], [10, -34], [0.4, -35.2], [-19, -38.5], [-23.4, -34]], TOP, PAVE, 6.5);
  // Side walls, their tops a hand's breadth over the steps.
  const rail = (path) => path.map(([x, z]) => [x, z, levelAt(z) + 0.95]);
  parapet(out, rail(LEFT), 0.6, 7.6, detail);
  parapet(out, rail(RIGHT), 0.6, 7.6, detail);
  parapet(out, [[-17.3, 3.2], [-19.2, 3.3], [-18.4, -5.6], [-16, -5.1], [-15.9, -7.1], [-14.6, -8.8], [-12.8, -9.8], [-10.5, -10.1]].map(([x, z]) => [x, z, MIDDLE + 0.95]), 0.5, 5, detail);
  parapet(out, [[13.4, -7.2], [16.5, -6.1], [18.7, -4.2], [19.7, -2.1], [20.3, 0.1], [22.7, -0.2], [23.1, 6.4], [20.2, 6.9]].map(([x, z]) => [x, z, MIDDLE + 0.95]), 0.5, 5, detail);
  parapet(out, [[-10.5, -10.1, 13.5], [-9.4, -11.6, 14], [-8.2, -14.2, 15], [-6.9, -17.1, 16.6], [-6.5, -19.1, 17.5], [-9.4, -20.8, 18.7], [-14.9, -24.5, 20.3], [-19.2, -28.8, 21.9], [-23.4, -34, 23.4]], 0.5, 6, detail);
  parapet(out, [[28.4, -30, 23.4], [26.2, -25, 22.2], [22.2, -21.7, 21.5], [18.5, -19.4, 20.1], [13, -17.6, 18.2], [10.4, -16.5, 17.5], [11.6, -12.4, 15.6], [13.4, -7.2, 13.5]], 0.5, 6, detail);
  // Two chains of blocks climb the first flight from the globes to the lamp pedestals on the landing.
  const run = 2.9;
  for (const x of [-2.6, 6.6]) {
    if (detail > 0)
      for (let i = 0; i < 7; i++) {
        const z = 43.9 - run * i,
          h = levelAt(z - run) + 0.35;
        abox(out, 'trim', [x - 0.6, h - 2, z - run], [x + 0.6, h, z], WALL, { bottom: false });
      }
    globe(out, x, 45, 0, detail);
  }
  const LAMP = LANDING + 2.1;
  if (detail > 0)
    for (const x of [-7.4, -2.6, 6.6, 12.3]) {
      abox(out, 'trim', [x - 0.5, LANDING - 1, 22.5], [x + 0.5, LAMP - 0.2, 23.5], WALL, { bottom: false });
      abox(out, 'trim', [x - 0.62, LAMP - 0.2, 22.38], [x + 0.62, LAMP, 23.62], PALE, { bottom: true });
      lamp(out, x, 23, LAMP, detail);
    }
  globe(out, -9.8, 44.6, 0.2, detail);
  globe(out, 11.6, 45.2, 0.2, detail);
  for (const [x, z] of [[-10.1, 7.5], [13.3, 8.8], [-7.4, -26.1], [8.6, -23.5], [-16, -32], [21.6, -28.6]]) lamp(out, x, z, z > 0 ? 13.5 : 23.4, detail);
}

function barcaccia(out, detail) {
  const c = [1.1, 56.3],
    n = pick(detail, 8, 10, 16, 28);
  const P = (i, rx, rz, y) => {
    const a = (-i / n) * 2 * Math.PI;
    return [c[0] + rx * Math.cos(a), y, c[1] + rz * Math.sin(a)];
  };
  const band = (a, b, slot, color) => {
    for (let i = 0; i < n; i++) quad4(out, slot, P(i, ...a), P(i + 1, ...a), P(i + 1, ...b), P(i, ...b), color);
  };
  band([6.4, 4.1, -1.2], [6.4, 4.1, 0.45], 'trim', WALL);
  band([6.4, 4.1, 0.45], [5.9, 3.6, 0.45], 'trim', PALE);
  band([5.9, 3.6, 0.45], [5.9, 3.6, 0.1], 'trim', WALL);
  fan(out, 'glass', Array.from({ length: n }, (_, i) => P(i, 5.95, 3.65, 0.16)), WATER);
  // The half-sunk boat: a hull with raised prow and stern and a spouting block amidships.
  const hull = (t, w) => [c[0] + t * 4.6, c[1] + w * 1.7 * (1 - t * t * 0.55)];
  const m = pick(detail, 2, 4, 6, 12);
  const sheer = (t) => 0.6 + 1.1 * t * t;
  for (let i = 0; i < m; i++) {
    const a = -1 + (2 * i) / m,
      b = -1 + (2 * (i + 1)) / m;
    for (const w of [-1, 1]) {
      const p = [hull(a, w * 0.8), hull(b, w * 0.8), hull(b, w), hull(a, w)];
      const q = [[p[0][0], 0.1, p[0][1]], [p[1][0], 0.1, p[1][1]], [p[2][0], sheer(b), p[2][1]], [p[3][0], sheer(a), p[3][1]]];
      quad4(out, 'trim', ...(w > 0 ? q : q.reverse()), CREAM);
      const inner = [hull(a, w * 0.72), hull(b, w * 0.72)];
      const top = [[p[3][0], sheer(a), p[3][1]], [p[2][0], sheer(b), p[2][1]], [inner[1][0], sheer(b), inner[1][1]], [inner[0][0], sheer(a), inner[0][1]]];
      quad4(out, 'trim', ...(w > 0 ? top : top.reverse()), PALE);
      const down = [[inner[1][0], 0.3, inner[1][1]], [inner[0][0], 0.3, inner[0][1]], [inner[0][0], sheer(a), inner[0][1]], [inner[1][0], sheer(b), inner[1][1]]];
      quad4(out, 'trim', ...(w > 0 ? down : down.reverse()), WALL);
    }
  }
  for (const s of [-1, 1]) abox(out, 'trim', [c[0] + s * 4.6 - 0.35, 0, c[1] - 0.75], [c[0] + s * 4.6 + 0.35, 1.75, c[1] + 0.75], CREAM);
  lathe(out, 'trim', c, [[0.2, 0.8, 0.55], [0.8, 0.45, 0.35], [1.1, 0.75, 0.55], [1.35, 0.5, 0.4]], pick(detail, 4, 4, 6, 10), PALE);
}

function obelisk(out, detail) {
  const x = 1.6,
    z = -32.4,
    y = TOP;
  const block = (r, a, b, color = PALE, slot = 'trim') => abox(out, slot, [x - r, a, z - r], [x + r, b, z + r], color, { bottom: a > y });
  block(2.6, y - 0.5, y + 0.7);
  block(2.1, y + 0.7, y + 1.5);
  block(1.75, y + 1.5, y + 7.4, WHITE);
  block(2.1, y + 7.4, y + 8);
  if (detail > 1) for (const r of [2.35]) block(r, y + 8, y + 8.35);
  const taper = (a, b, y0, y1, slot, color) =>
    lathe(out, slot, [x, z], [[y0, a * Math.SQRT2, a * Math.SQRT2], [y1, b * Math.SQRT2, b * Math.SQRT2]], 4, color, { rotation: Math.PI / 4 });
  taper(1.6, 1.25, y + 8, y + 9.6, 'trim', PALE);
  taper(1.25, 1.15, y + 9.6, y + 12.6, 'granite', BLOCK);
  taper(1.3, 1.3, y + 12.6, y + 12.9, 'trim', PALE);
  taper(0.92, 0.6, y + 12.9, y + 25.7, 'granite', GRANITE);
  lathe(out, 'granite', [x, z], [[y + 25.7, 0.6 * Math.SQRT2, 0.6 * Math.SQRT2], [y + 26.8, 0.1, 0.1]], 4, GRANITE, { rotation: Math.PI / 4 });
  if (detail === 0) return;
  lathe(out, 'granite', [x, z], [[y + 26.7, 0.14, 0.14], [y + 30.4, 0.07, 0.07]], 4, IRON);
  beam(out, 'granite', [x - 0.6, y + 29.4, z], [x + 0.6, y + 29.4, z], 0.12, 0.12, IRON);
  if (detail > 1) sphere(out, 'granite', [x, y + 27.7, z], [0.45, 0.5, 0.45], IRON, 6, 4);
}

function arched(out, slot, F, u, y, half, spring, d, color, steps) {
  const head = roundArch(half, steps);
  fan(out, slot, [[u - half, y], [u + half, y], ...head.slice().reverse().map(([a, b]) => [u + a, spring + b])].filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-3).map(([a, b]) => F.P(a, b, d)), color);
}
function archivolt(out, F, u, half, spring, w, d, color, steps) {
  const a = roundArch(half, steps),
    b = roundArch(half + w, steps);
  for (let i = 0; i < steps; i++)
    quad4(out, 'trim', F.P(u + a[i][0], spring + a[i][1], d), F.P(u + a[i + 1][0], spring + a[i + 1][1], d), F.P(u + b[i + 1][0], spring + b[i + 1][1], d), F.P(u + b[i][0], spring + b[i][1], d), color);
}

const CHURCH = { floor: TOP + 4.5, order: TOP + 16, attic: TOP + 22.2, bell: TOP + 30.4 };

function bellTower(out, x0, x1, detail) {
  const { attic, bell } = CHURCH,
    z0 = -7.9,
    cx = (x0 + x1) / 2,
    cz = z0 / 2,
    w = x1 - x0;
  const pier = 1.75,
    spring = bell - 3.6;
  const inset = 0.25;
  const lo = [x0 + inset, z0 + inset],
    hi = [x1 - inset, -inset];
  for (const x of [lo[0], hi[0] - pier]) for (const z of [lo[1], hi[1] - pier]) abox(out, 'wall', [x, attic, z], [x + pier, bell, z + pier], WHITE, { bottom: false });
  const sides = [facade([cx, hi[1]], [1, 0]), facade([cx, lo[1]], [-1, 0]), facade([hi[0], cz], [0, -1]), facade([lo[0], cz], [0, 1])];
  const steps = pick(detail, 2, 3, 6, 10);
  sides.forEach((F, i) => {
    const half = (i < 2 ? w : -z0) / 2 - inset - pier;
    if (detail === 0) {
      flat(out, 'glass', F, -half, half, attic + 1.4, spring + 1, -0.8, DARK);
      flat(out, 'wall', F, -half, half, spring + 1, bell, 0, WHITE);
      flat(out, 'wall', F, -half, half, attic, attic + 1.4, 0, WHITE);
      return;
    }
    // The wall over the arch, both ways, its soffit, a sill balustrade, and the dark behind.
    const h = Math.min(half, 1.45),
      head = roundArch(h, steps);
    for (const s of [-1, 1]) if (half > h + 0.02) fbox(out, 'wall', F, s < 0 ? -half : h, s < 0 ? -h : half, attic, bell, -1.2, 0, WHITE);
    for (let k = 0; k < steps; k++) {
      const [a, b] = head[k],
        [c, d] = head[k + 1];
      quad4(out, 'wall', F.P(a, spring + b, 0), F.P(c, spring + d, 0), F.P(c, bell, 0), F.P(a, bell, 0), WHITE);
      quad4(out, 'wall', F.P(c, spring + d, -1.2), F.P(a, spring + b, -1.2), F.P(a, bell, -1.2), F.P(c, bell, -1.2), CREAM);
      quad4(out, 'wall', F.P(a, spring + b, -1.2), F.P(c, spring + d, -1.2), F.P(c, spring + d, 0), F.P(a, spring + b, 0), CREAM);
    }
    fbox(out, 'trim', F, -h, h, attic, attic + 1.5, -0.7, -0.2, CREAM);
    if (detail > 1) {
      archivolt(out, F, 0, h, spring, 0.34, 0.08, CREAM, steps);
      for (const s of [-1, 1]) {
        fbox(out, 'trim', F, s * (half + pier - 0.55) - 0.5, s * (half + pier - 0.55) + 0.5, attic + 0.6, bell - 0.9, 0, 0.18, WHITE);
        fbox(out, 'trim', F, s * (half + pier - 0.55) - 0.6, s * (half + pier - 0.55) + 0.6, bell - 0.95, bell - 0.1, 0, 0.3, CREAM, { bottom: true });
      }
      fbox(out, 'trim', F, -half - pier, half + pier, attic, attic + 0.6, 0, 0.22, CREAM);
    }
  });
  sphere(out, 'granite', [cx, bell - 4, cz], [0.9, 1.1, 0.9], IRON, pick(detail, 4, 4, 6, 10), 4);
  // Entablature, four low pediments, the eight-sided drum, the lead dome and its lantern.
  abox(out, 'trim', [x0 - 0.1, bell, z0 - 0.1], [x1 + 0.1, bell + 0.7, 0.1], WHITE);
  abox(out, 'trim', [x0 - 0.55, bell + 0.7, z0 - 0.55], [x1 + 0.55, bell + 1.15, 0.55], CREAM);
  const y = bell + 1.15;
  if (detail > 0) {
    gableRoof(out, 'trim', [cx, z0 - 0.4], [cx, 0.4], w + 0.4, y, y + 1.6, CREAM, { overhang: 0.2, endSlot: 'wall', endColor: WHITE });
    gableRoof(out, 'trim', [x0 - 0.4, cz], [x1 + 0.4, cz], -z0 + 0.4, y, y + 1.6, CREAM, { overhang: 0.2, endSlot: 'wall', endColor: WHITE });
  }
  const r = w / 2 - 0.15;
  lathe(out, 'wall', [cx, cz], [[y, r, r], [y + 2.6, r, r], [y + 2.6, r + 0.45, r + 0.45], [y + 3, r + 0.45, r + 0.45]], 8, WHITE, { rotation: Math.PI / 8, capTop: true });
  if (detail > 1)
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2,
        d = r * Math.cos(Math.PI / 8);
      const F = facade([cx + d * Math.cos(a), cz + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      const n = detail === 3 ? 12 : 8;
      fan(out, 'glass', Array.from({ length: n }, (_, i) => F.P(0.5 * Math.cos((i / n) * 2 * Math.PI), y + 1.7 + 0.5 * Math.sin((i / n) * 2 * Math.PI), 0.08)), DARK);
    }
  const R = r - 0.1,
    Y = y + 3;
  lathe(out, 'lead', [cx, cz], pick(detail, [[Y, R, R], [Y + 2.15, R * 0.7, R * 0.7], [Y + 3.4, 0.7, 0.7]], [[Y, R, R], [Y + 1.6, R * 0.84, R * 0.84], [Y + 3.4, 0.7, 0.7]], [[Y, R, R], [Y + 1.15, R * 0.92, R * 0.92], [Y + 2.3, R * 0.68, R * 0.68], [Y + 3.4, 0.7, 0.7]], [[Y, R, R], [Y + 0.7, R * 0.97, R * 0.97], [Y + 1.5, R * 0.86, R * 0.86], [Y + 2.3, R * 0.68, R * 0.68], [Y + 2.95, R * 0.44, R * 0.44], [Y + 3.4, 0.7, 0.7]]), 8, LEAD, { rotation: Math.PI / 8 });
  if (detail === 3)
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k * Math.PI) / 4;
      const p = (q, h) => [cx + q * Math.cos(a), h, cz + q * Math.sin(a)];
      beam(out, 'lead', p(R, Y), p(R * 0.86, Y + 1.52), 0.2, 0.16, LEAD);
      beam(out, 'lead', p(R * 0.86, Y + 1.52), p(R * 0.44, Y + 2.97), 0.2, 0.16, LEAD);
    }
  lathe(out, 'wall', [cx, cz], [[Y + 3.2, 0.75, 0.75], [Y + 4.5, 0.6, 0.6], [Y + 4.6, 0.85, 0.85], [Y + 5.6, 0.12, 0.12]], pick(detail, 4, 4, 6, 8), WHITE);
  if (detail > 0) {
    beam(out, 'granite', [cx, Y + 5.4, cz], [cx, Y + 7.6, cz], 0.14, 0.14, IRON);
    beam(out, 'granite', [cx - 0.55, Y + 6.9, cz], [cx + 0.55, Y + 6.9, cz], 0.12, 0.12, IRON);
  }
}

function church(target, detail) {
  const out = turned(target, 1.4, -48.05, Math.atan2(4.3, 23.6));
  const { floor, order, attic } = CHURCH;
  const base = TOP - 6,
    half = 11.95;
  const F = facade([0, 0], [1, 0]);
  // The front block: a giant order below, the clock storey over it.
  abox(out, 'wall', [-half, base, -8], [half, attic - 0.7, 0], WHITE, { bottom: false });
  abox(out, 'trim', [-half - 0.35, order - 0.9, -8.2], [half + 0.35, order, 0.45], CREAM);
  if (detail > 0) {
    abox(out, 'trim', [-half - 0.75, order - 0.35, -8.4], [half + 0.75, order, 0.85], WHITE);
    abox(out, 'trim', [-half - 0.3, attic - 0.75, -8.1], [half + 0.3, attic, 0.4], CREAM);
  } else abox(out, 'trim', [-half - 0.3, attic - 0.75, -8.1], [half + 0.3, attic, 0.4], CREAM);
  bellTower(out, -half, -half + 7.8, detail);
  bellTower(out, half - 7.8, half, detail);
  if (detail > 0) {
    if (detail > 1) fbox(out, 'trim', F, -half, half, order - 2, order - 1.7, 0, 0.3, CREAM, { bottom: true });
    for (const u of [-11.1, -5, 5, 11.1]) {
      fbox(out, 'trim', F, u - 0.8, u + 0.8, floor, order - 2, 0, 0.28, WHITE);
      if (detail > 1) {
        fbox(out, 'trim', F, u - 0.95, u + 0.95, order - 3.3, order - 2, 0, 0.5, CREAM, { bottom: true });
        fbox(out, 'trim', F, u - 0.95, u + 0.95, floor - 0.2, floor + 0.5, 0, 0.42, CREAM);
        fbox(out, 'trim', F, u - 0.7, u + 0.7, order, attic - 0.7, 0, 0.2, WHITE);
      }
    }
    const steps = pick(detail, 4, 5, 8, 14);
    for (const u of [-8.05, 8.05]) {
      flat(out, 'glass', F, u - 0.75, u + 0.75, floor + 1.4, floor + 3.6, 0.12, DARK);
      if (detail > 1) {
        for (const [a, b, y, Y] of [[-1, -0.75, 1.2, 3.8], [0.75, 1, 1.2, 3.8], [-1, 1, 3.6, 3.9], [-1.1, 1.1, 1.1, 1.4]]) fbox(out, 'trim', F, u + a, u + b, floor + y, floor + Y, 0, 0.22, CREAM, { bottom: true });
        archivolt(out, F, u, 1.35, order - 4.6, 0.3, 0.16, CREAM, steps);
        fan(out, 'glass', Array.from({ length: 10 }, (_, i) => F.P(u + 0.62 * Math.cos((i / 10) * 2 * Math.PI), order - 5 + 0.8 * Math.sin((i / 10) * 2 * Math.PI), 0.14)), DARK);
      }
      // The clock on the left, the sundial on the right.
      const n = pick(detail, 6, 10, 16, 28);
      const dial = (r, d, color) => fan(out, 'trim', Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), order + 2.9 + r * Math.sin((i / n) * 2 * Math.PI), d)), color);
      dial(1.75, 0.12, CREAM);
      dial(1.5, detail === 1 ? 0.24 : 0.17, u < 0 ? PALE : WHITE);
      if (detail === 3 && u < 0) {
        beam(out, 'granite', F.P(u - 1, order + 3.15, 0.24), F.P(u + 0.1, order + 2.85, 0.24), 0.12, 0.05, IRON);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 2 * Math.PI;
          beam(out, 'granite', F.P(u + 1.18 * Math.cos(a), order + 2.9 + 1.18 * Math.sin(a), 0.21), F.P(u + 1.4 * Math.cos(a), order + 2.9 + 1.4 * Math.sin(a), 0.21), 0.09, 0.05, IRON);
        }
      }
    }
    // The great lunette over the door, and the portal between its columns.
    arched(out, 'glass', F, 0, order + 0.5, 2.7, order + 0.6, 0.12, DARK, steps);
    archivolt(out, F, 0, 2.7, order + 0.6, 0.9, detail === 1 ? 0.24 : 0.2, CREAM, steps);
    if (detail > 1) for (const s of [-1, 1]) fbox(out, 'trim', F, s * 0.95 - 0.22, s * 0.95 + 0.22, order + 0.5, order + 2.9, 0.1, 0.3, WHITE);
    flat(out, 'glass', F, -1.25, 1.25, floor, floor + 4.6, 0.12, DARK);
    for (const s of [-1, 1]) {
      const p = F.P(s * 2.1, 0, 0.8);
      lathe(out, 'granite', [p[0], p[2]], [[floor, 0.42, 0.42], [floor + 5.6, 0.36, 0.36]], pick(detail, 4, 4, 6, 10), CREAM);
      if (detail > 1) fbox(out, 'trim', F, s * 1.42 - 0.17, s * 1.42 + 0.17, floor, floor + 4.9, 0, 0.3, WHITE);
    }
    fbox(out, 'trim', F, -2.8, 2.8, floor + 5.6, floor + 6.4, 0, 1.4, CREAM, { bottom: true });
    const G = facade([0, 1.35], [1, 0]);
    tri(out, 'trim', G.P(-2.95, floor + 6.4, 0), G.P(2.95, floor + 6.4, 0), G.P(0, floor + 7.8, 0), WHITE);
    for (const s of [-1, 1]) {
      const q = [[s * 2.95, floor + 6.4, 1.4], [s * 2.95, floor + 6.4, 0], [0, floor + 7.85, 0], [0, floor + 7.85, 1.4]];
      quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), CREAM);
    }
    // The balustrade between the towers.
    const H = facade([0, 0.1], [1, 0]);
    fbox(out, 'trim', H, -4.1, 4.1, attic, attic + 0.2, -0.4, 0, WHITE);
    fbox(out, 'trim', H, -4.1, 4.1, attic + 0.95, attic + 1.15, -0.4, 0, WHITE, { bottom: true });
    if (detail > 1)
      for (let i = 0; i < (detail === 3 ? 18 : 8); i++) {
        const u = -4 + (8 * (i + 0.5)) / (detail === 3 ? 18 : 8);
        fbox(out, 'trim', H, u - 0.1, u + 0.1, attic + 0.2, attic + 0.95, -0.3, -0.1, WHITE);
      }
    else flat(out, 'trim', H, -4.1, 4.1, attic + 0.2, attic + 0.95, -0.2, CREAM);
  } else {
    flat(out, 'glass', F, -1.5, 1.5, floor, floor + 5, 0.3, DARK);
    flat(out, 'glass', F, -2.4, 2.4, order + 0.5, order + 2.9, 0.3, DARK);
  }
  // Two flights against the front meet on a landing before the door.
  const n = detail === 3 ? 28 : detail === 2 ? 10 : 1;
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const a = 16.2 - (13.4 * i) / n,
        b = 16.2 - (13.4 * (i + 1)) / n,
        Y = TOP + (4.5 * (i + 1)) / n;
      if (n === 1) {
        const q = [[s * a, TOP, 0.05], [s * a, TOP, 3.4], [s * b, floor, 3.4], [s * b, floor, 0.05]];
        quad4(out, 'stone', ...(s > 0 ? q.reverse() : q), STEP);
        const g = [[s * a, TOP, 3.4], [s * b, TOP, 3.4], [s * b, floor, 3.4]];
        tri(out, 'stone', ...(s > 0 ? g.reverse() : g), WALL);
      } else abox(out, 'stone', [Math.min(s * a, s * b), TOP - 3, 0], [Math.max(s * a, s * b), Y, 3.4], i % 2 ? STEP : PAVE, { bottom: false });
    }
    const rise = detail > 1 ? 0.2 : 1;
    if (detail > 0) parapet(out, s > 0 ? [[16.4, 3.5, TOP + rise], [2.8, 3.5, floor + rise]] : [[-2.8, 3.5, floor + rise], [-16.4, 3.5, TOP + rise]], 0.4, 7, detail);
    if (detail > 1) {
      // The raking balustrade on that wall: a rail, its balusters and three posts.
      const at = (t) => [s * (16.4 - 13.6 * t), TOP + rise + (floor - TOP) * t];
      const [x0, Y0] = at(0),
        [x1, Y1] = at(1);
      beam(out, 'trim', [x0, Y0 + 0.9, 3.5], [x1, Y1 + 0.9, 3.5], 0.42, 0.2, PALE);
      for (const t of [0, 0.5, 1]) {
        const [x, y] = at(t);
        abox(out, 'trim', [x - 0.3, y - 0.3, 3.2], [x + 0.3, y + 1.06, 3.8], PALE, { bottom: false });
      }
      const count = detail === 3 ? 28 : 9;
      for (let i = 0; i < count; i++) {
        const [x, y] = at((i + 0.5) / count);
        lathe(out, 'trim', [x, 3.5], [[y - 0.1, 0.09, 0.09], [y + 0.25, 0.14, 0.14], [y + 0.85, 0.07, 0.07]], 4, PALE, { capTop: false });
      }
    }
  }
  abox(out, 'stone', [-2.9, TOP - 3, 0], [2.9, floor, 5], PAVE, { bottom: false });
  if (detail > 0) balustrade(out, [[-2.9, 5], [2.9, 5]], floor, detail);
  // Nave between lower chapels, the transept chapel on the south side, the square choir.
  const eave = TOP + 11.5,
    high = TOP + 17.6;
  abox(out, 'wall', [-9.8, base, -57], [10.6, eave, -7.5], SIDE, { bottom: false });
  abox(out, 'wall', [10, base, -42.6], [19.3, eave, -33.7], SIDE, { bottom: false });
  abox(out, 'wall', [-5.4, eave - 0.2, -55], [6.2, high, -7.5], SIDE, { bottom: false });
  gableRoof(out, 'roof', [0.4, -55], [0.4, -7.9], 11.6, high, high + 2.7, TILE, { overhang: 0.4, endSlot: 'wall', endColor: SIDE, ends: [true, false] });
  for (const [x0, x1, s] of [[-10.2, -5.3, -1], [6.1, 11, 1]]) {
    const q = s < 0 ? [[x0, eave, -7.9], [x1, eave + 2.2, -7.9], [x1, eave + 2.2, -57.4], [x0, eave, -57.4]] : [[x0, eave + 2.2, -7.9], [x1, eave, -7.9], [x1, eave, -57.4], [x0, eave + 2.2, -57.4]];
    quad4(out, 'roof', ...q, TILE);
    tri(out, 'wall', ...(s < 0 ? [[x1, eave, -57], [x0, eave, -57], [x1, eave + 2.2, -57]] : [[x1, eave, -57], [x0, eave, -57], [x0, eave + 2.2, -57]]), SIDE);
  }
  quad4(out, 'roof', [-5.4, eave + 2.2, -54.9], [6.2, eave + 2.2, -54.9], [6.2, eave, -57.4], [-5.4, eave, -57.4], TILE);
  gableRoof(out, 'roof', [10.4, -38.15], [19.2, -38.15], 8.9, eave, eave + 1.9, TILE, { overhang: 0.35, endSlot: 'wall', endColor: SIDE, ends: [false, true] });
  if (detail > 0) {
    for (const s of [-1, 1]) {
      const W = facade([s < 0 ? -5.4 : 6.2, -31], [0, -s]);
      for (let i = 0; i < 6; i++) flat(out, 'glass', W, -20 + i * 8 - 0.9, -20 + i * 8 + 0.9, eave + 3, high - 0.8, 0.12, DARK);
      if (detail > 1) fbox(out, 'trim', W, -23.4, 23.4, high - 0.5, high, 0, 0.35, CREAM, { bottom: true });
    }
    const W = facade([10.6, -31], [0, -1]);
    for (const u of [-18, -11, -4]) flat(out, 'glass', W, u - 0.8, u + 0.8, TOP + 5.5, TOP + 8.6, 0.12, DARK);
    if (detail > 1) fbox(out, 'trim', W, -23, 23, eave - 0.45, eave, 0, 0.35, CREAM, { bottom: true });
  }
}

function build(out, detail) {
  stairs(out, detail);
  barcaccia(out, detail);
  obelisk(out, detail);
  church(out, detail);
}

function skyline(out) {
  const y = (z) => levelAt(z);
  const strip = [[46, -9.6, 11.4], [24, -7.3, 12.3], [15.5, -12, 17], [5, -17, 21], [-6, -16, 18], [-18, -7, 11]];
  for (let i = 0; i + 1 < strip.length; i++) {
    const [z, a, b] = strip[i],
      [Z, c, d] = strip[i + 1];
    const p = [[a, y(z), z], [b, y(z), z], [d, y(Z), Z], [c, y(Z), Z]];
    tri(out, 'stone', p[0], p[1], p[2], STEP);
    tri(out, 'stone', p[0], p[2], p[3], STEP);
    for (const [q, r] of [[p[3], p[0]], [p[1], p[2]]]) quad4(out, 'stone', [q[0], -1.2, q[2]], [r[0], -1.2, r[2]], r, q, WALL);
  }
  for (const [path, y0, y1] of [[[EDGE_B[0], EDGE_B[4], EDGE_B[9]], FRONT, MIDDLE + 1], [EDGE_C.filter((_, i) => i % 2 === 0), UPPER, TOP + 1]])
    for (let i = 0; i + 1 < path.length; i++) {
      const F = wallFace(path[i], path[i + 1]);
      fbox(out, 'stone', F, 0, F.length, y0 - 3, y1, -0.6, 0, WALL);
      flat(out, 'wall', F, 0.8, F.length - 0.8, y0 + 0.6, y1 - 1.4, 0.2, PANEL);
    }
  extrude(out, 'stone', [[-6.5, -18], [11, -18], [28, -30], [28, -35], [-19, -38], [-23.4, -34]], 10, UPPER, STEP);
  extrude(out, 'stone', [...EDGE_C.filter((_, i) => i % 2 === 0), [24, -35], [-18, -37]], UPPER - 1, TOP, PAVE);
  lathe(out, 'trim', [1.1, 56.3], [[-1.2, 6.4, 4.1], [0.45, 6.4, 4.1]], 7, WALL);
  obelisk(out, 0);
  church(out, 0);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'wall', 'trim', 'roof', 'lead', 'granite', 'glass'] });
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
