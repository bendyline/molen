/**
 * House of Music Hungary, City Park, Budapest. A thick, waving roof with 99 openings on slender dark columns
 * over a glazed hall: near-black ceiling under a dense layer of golden leaf plates, gold-lined shafts, office windows
 * above the southern tree recess, stone paving, stepped seats in the west and trees that grow through the roof.
 * Shape and colors follow 20 openly licensed photographs, the plan follows OpenStreetMap (reference-rights/open-review.md).
 */
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { canopyPlan, terrain, treesByMap } from './site-geometry.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', name: 'pale roofing', roughness: 0.88 },
  soffit: { slot: 'trim', localRef: 'palette:#ffffff', name: 'near-black ceiling', roughness: 0.92 },
  gold: { slot: 'trim', localRef: 'palette:#fff4ba', name: 'gold anodised leaf', roughness: 0.5, metallic: 0.3 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.66 },
  wood: { slot: 'wall', graph: 'wood_vertical', roughness: 0.77 },
  pane: { slot: 'window', localRef: 'palette:#ffffff', name: 'office glazing', roughness: 0.22, metallic: 0.1 },
  planting: { slot: 'trim', localRef: 'palette:#ffffff', name: 'planting', roughness: 0.96 },
  glass: {
    slot: 'window',
    localRef: 'palette:#cbe3df',
    name: 'transparent park glazing',
    roughness: 0.3,
    alphaMode: 'BLEND',
    baseColorFactor: [0.78, 0.9, 0.87, 0.36],
    doubleSided: true,
  },
};
const ROOF = rgb('b9b7ad');
const BLACK = rgb('24211d');
const CEILING = rgb('957842');
const RIM = rgb('b99a4c');
const GOLD = ['e2b13c', 'd8a736', 'e8bb4d', 'cf9c30'].map(rgb);
const LEAF = ['d8b056', 'c9a048', 'e2be68', 'ba9242', 'd2a852'].map(rgb);
const STEEL = rgb('4b4a49');
const FRAME = rgb('2d3030');
const PAVING = rgb('cfc7b9');
const TIMBER = rgb('a97f55');
const OFFICE = rgb('88a2b3');
const GLASS = rgb('b4cdc4');
const BED = rgb('6d7a47');
const CROWN = ['5f7c3c', '6b8842', '557036'].map(rgb);
const BARK = rgb('62513f');

const BASE = -3;
const HALL = [-5.6, 0.45];
const outer = outwardRing(canopyPlan);
const smooth = (t) => {
  const s = Math.min(1, Math.max(0, t));
  return s * s * (3 - 2 * s);
};
const spread = (p) => Math.hypot(p[0], p[1]);
const lift = (p, height) => [p[0], height(p), p[1]];
const pick = (detail, ...values) => values[detail];

/** Ceiling: lowest over the southern entrance side, rising to the rim and towards the lower eastern ground. */
const ceilingAt = ([x, z]) =>
  6.2 + 2.2 * smooth((spread([x, z]) - 22) / 19) - 0.04 * x + 0.5 * Math.cos((x + 9.5) / 9) + 0.45 * Math.sin((z - 4.3) / 8.5);
/** The roof holds a storey of offices in the middle and thins out to a blade at the rim. */
const topAt = (p) => ceilingAt(p) + 0.45 + 4.35 * (1 - smooth((spread(p) - 26) / 14.5));
const floorAt = ([x, z]) => 0.52 + 0.018 * x + 0.0025 * z;

/** Plan of the glass wall, a rounded free form of 94 panes. */
function hallRing(samples, grow = () => 1) {
  return Array.from({ length: samples }, (_, i) => {
    const a = (i * Math.PI * 2) / samples;
    const r = (1 + 0.06 * Math.cos(a * 3 - 0.6) + 0.055 * Math.sin(a * 2 + 0.8)) * grow(a);
    return [HALL[0] + 25 * r * Math.cos(a), HALL[1] + 27 * r * Math.sin(a)];
  });
}
const hall = hallRing(94);
function distanceTo(ring, p) {
  let minimum = Infinity;
  let inside = false;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < a[0] + (dx * (p[1] - a[1])) / dz) inside = !inside;
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz)));
    minimum = Math.min(minimum, Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t));
  }
  return inside ? minimum : -minimum;
}

/** Large openings [x, z, radius, radius, turn]; the first three stand open over trees. */
const prominent = [
  [-10.5, 32.2, 4.4, 2.9, 0.12],
  [27.2, 12.4, 4.3, 3.2, 1.1],
  [23.4, -20.6, 4.2, 2.8, 2.25],
  [29.6, -3.6, 2.9, 2.4, 0.48],
  [-14.6, -33, 3.2, 2.4, 0.25],
  [6, 14.6, 3.2, 2.6, 0.8],
  [-16.4, -13.6, 3.3, 2.6, 0.72],
  [-5, -11.6, 3.18, 2.42, -0.22],
  [-2.6, 3.4, 2.75, 2.4, 0.25],
  [10.6, -6.4, 2.7, 2.1, 0.98],
  [-23.6, 0.8, 2.5, 1.95, 0.8],
  [-17.4, 14.2, 3.3, 2.9, 0.38],
];
function findOpenings() {
  const holes = [];
  const add = (hole) => {
    const [x, z, r, s] = hole;
    const wide = Math.max(r, s) * 1.08;
    if (distanceTo(outer, [x, z]) < wide + 0.5) return false;
    if (Math.abs(distanceTo(hall, [x, z])) < wide + 0.3) return false;
    if (holes.some(([a, b, r0, r1]) => Math.hypot(a - x, b - z) < Math.max(r0, r1) * 1.08 + wide + 0.45)) return false;
    holes.push(hole);
    return true;
  };
  for (const hole of prominent) if (!add(hole)) throw new Error(`Opening does not fit: ${hole.join(', ')}`);
  let seed = 77819463;
  const roll = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; holes.length < 99 && i < 40000; i++) {
    const x = roll() * 78 - 38;
    const z = roll() * 80 - 41;
    const r = 0.62 + 1.1 * roll();
    add([x, z, r, r * (0.66 + 0.34 * roll()), roll() * Math.PI]);
  }
  if (holes.length !== 99) throw new Error(`Only ${holes.length} of 99 roof openings fit.`);
  return holes;
}
const openings = findOpenings();
export const masterOpeningCount = () => openings.length;
function openingRing([x, z, r, s, turn], sides) {
  const [c, v] = [Math.cos(turn), Math.sin(turn)];
  return Array.from({ length: sides }, (_, i) => {
    const phase = (i * Math.PI * 2) / sides;
    const bend = 1 + 0.075 * Math.sin(3 * phase + 0.45);
    const [a, b] = [r * Math.cos(phase) * bend, s * Math.sin(phase) * bend];
    return [x + c * a - v * b, z + v * a + c * b];
  });
}
const within = ([x, z, r, s, turn], p, margin) => {
  const [dx, dz] = [p[0] - x, p[1] - z];
  const [c, v] = [Math.cos(turn), Math.sin(turn)];
  return ((c * dx + v * dz) / (r + margin)) ** 2 + ((c * dz - v * dx) / (s + margin)) ** 2 < 1;
};

/** Ring with no edge longer than `span`, so that neighbouring faces share its points. */
const divided = (ring, span) =>
  ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const parts = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / span));
    return Array.from({ length: parts }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / parts, a[1] + ((b[1] - a[1]) * k) / parts]);
  });

/** Curved, perforated sheet: triangles are halved on their longest edge until none is longer than `span`. */
function sheet(out, slot, ring, holes, height, up, color, span) {
  const kept = [];
  const long = (a, b) => (a[0] - b[0]) ** 2 + (a[2] - b[2]) ** 2;
  const panel = (points) => {
    const edges = points.map((p, i) => long(p, points[(i + 1) % 3]));
    const edge = edges.indexOf(Math.max(...edges));
    if (edges[edge] <= span * span * 1.001) {
      tri(out, slot, ...points, color);
      kept.push(points);
      return;
    }
    const [a, b, c] = [0, 1, 2].map((i) => points[(i + edge) % 3]);
    const [x, z] = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
    const middle = [x, height([x, z]), z];
    panel([a, middle, c]);
    panel([middle, b, c]);
  };
  const sink = withFootprintCaps({ addTriangle: (_slot, _ref, points) => panel(points) });
  if (!sink.addCap(slot, 'palette:#ffffff', ring, holes, height, [0, up, 0], (p) => p, color))
    throw new Error('Roof sheet did not triangulate.');
  return kept;
}

/** Height of a drawn sheet at a point, from its triangles; falls back to the curve outside it. */
function surfaceOf(triangles, height) {
  const cells = new Map();
  const size = 4;
  const key = (x, z) => `${Math.floor(x / size)},${Math.floor(z / size)}`;
  for (const t of triangles) {
    const [xs, zs] = [t.map((p) => p[0]), t.map((p) => p[2])];
    for (let x = Math.floor(Math.min(...xs) / size); x <= Math.floor(Math.max(...xs) / size); x++)
      for (let z = Math.floor(Math.min(...zs) / size); z <= Math.floor(Math.max(...zs) / size); z++) {
        const k = `${x},${z}`;
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(t);
      }
  }
  return ([x, z]) => {
    for (const [a, b, c] of cells.get(key(x, z)) ?? []) {
      const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
      const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / area;
      const v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / area;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001) return a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]);
    }
    return height([x, z]);
  };
}

/** Roof body: pale top, dark ceiling, gold shafts, blade-thin rim and the office windows over the southern recess. */
function canopy(out, detail) {
  const modeled = openings.slice(0, pick(detail, 12, 33, 99, 99));
  const span = pick(detail, 24, 16, 9, 4.2);
  const holes = modeled.map((hole, i) => openingRing(hole, i < 12 ? pick(detail, 6, 8, 11, 18) : pick(detail, 5, 6, 6, 10)));
  const ring = divided(outer, pick(detail, 24, 24, 4.5, 3));
  sheet(out, 'roof', ring, holes, topAt, 1, ROOF, span);
  const under = surfaceOf(sheet(out, 'soffit', ring, holes, ceilingAt, -1, detail > 1 ? BLACK : CEILING, span), ceilingAt);

  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const at = (p, y) => [p[0], y, p[1]];
    const wall = (slot, low, high, color) =>
      quad4(out, slot, at(a, low(a)), at(b, low(b)), at(b, high(b)), at(a, high(a)), color);
    const sill = (p) => ceilingAt(p) + 1.45;
    const head = (p) => topAt(p) - 0.62;
    const recess = detail > 0 && a[1] < -29 && b[1] < -29 && Math.abs((a[0] + b[0]) / 2 - 1) < 7;
    if (recess && head(a) - sill(a) > 0.35 && head(b) - sill(b) > 0.35) {
      wall('gold', ceilingAt, sill, GOLD[i % 4]);
      wall('pane', sill, head, OFFICE);
      wall('wood', head, topAt, TIMBER);
      if (detail > 1) {
        const F = wallFace(a, b);
        for (const y of [sill, head])
          beam(out, 'metal', F.P(0, y(a), 0.03), F.P(F.length, y(b), 0.03), 0.1, 0.1, FRAME);
        beam(out, 'metal', F.P(0, sill(a), 0.03), F.P(0, head(a), 0.03), 0.08, 0.08, FRAME);
        beam(out, 'metal', F.P(F.length / 2, sill(a) / 2 + sill(b) / 2, 0.03), F.P(F.length / 2, head(a) / 2 + head(b) / 2, 0.03), 0.08, 0.08, FRAME);
      }
    } else wall('gold', ceilingAt, topAt, recess ? GOLD[i % 4] : RIM);
  }
  for (const [n, loop] of holes.entries()) {
    const shaft = outwardRing(loop).reverse();
    for (const [i, a] of shaft.entries()) {
      const b = shaft[(i + 1) % shaft.length];
      quad4(out, 'gold', lift(a, ceilingAt), lift(b, ceilingAt), lift(b, topAt), lift(a, topAt), GOLD[(n + i) % 4]);
    }
    const [x, z, r, s, turn] = modeled[n];
    if (detail < 2 || distanceTo(hall, [x, z]) < 0) continue;
    // A skylight closes every shaft over the glazed hall.
    const y = Math.min(...loop.map(topAt)) - 0.25;
    const lid = outwardRing(loop);
    for (let i = 1; i + 1 < lid.length; i++)
      tri(out, 'glass', ...[lid[0], lid[i], lid[i + 1]].map((p) => [p[0], y, p[1]]), GLASS);
    if (n < 12)
      for (const [length, a] of [[r, turn], [s, turn + Math.PI / 2]]) {
        const [u, v] = [Math.cos(a) * length * 0.94, Math.sin(a) * length * 0.94];
        beam(out, 'metal', [x - u, y - 0.1, z - v], [x + u, y - 0.1, z + v], 0.12, 0.12, FRAME);
      }
  }
  if (detail > 1) leaves(out, modeled, under, detail === 3 ? 0.86 : 2.1);
  return under;
}

/** Golden plates under the dark ceiling: two darts a cell, turned by a fixed pattern, about three fifths of it covered. */
function leaves(out, modeled, under, pitch) {
  const dart = [[0, 0.62], [0.44, -0.4], [0, -0.12], [-0.44, -0.4]];
  let row = 0;
  for (let z = -41; z <= 40; z += pitch, row++) {
    let column = 0;
    for (let x = -40 + (row % 2) * pitch * 0.5; x <= 41; x += pitch, column++) {
      const p = [x, z];
      if (distanceTo(outer, p) < pitch * 0.62) continue;
      if (modeled.some((hole) => within(hole, p, pitch * 0.45))) continue;
      if (Math.abs(distanceTo(hall, p)) < pitch * 0.4) continue;
      const mix = (row * 37 + column * 23 + ((row * column) % 7) * 5) % 24;
      for (const side of [0, 1]) {
        const turn = ((mix + side * 11) * Math.PI) / 12;
        const [c, v] = [Math.cos(turn), Math.sin(turn)];
        const offset = (side ? 0.25 : -0.25) * pitch;
        const points = dart.map(([a, b]) => {
          const q = [x + offset + pitch * (c * a - v * b), z + offset * 0.8 + pitch * (v * a + c * b)];
          return [q[0], under(q) - 0.1 - side * 0.05, q[1]];
        });
        const color = LEAF[(row * 19 + column * 7 + side * 3) % LEAF.length];
        tri(out, 'gold', points[0], points[2], points[1], color);
        tri(out, 'gold', points[0], points[3], points[2], color);
      }
    }
  }
}

/** Doors and a transom stand towards the southern recess and the northern park path. */
const isDoor = (a, b) => {
  const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (z < -21 && x > -14 && x < 12) || (z > 21 && x > -4 && x < 13);
};
function glazing(out, detail, under) {
  const ring = outwardRing(detail > 1 ? hall : hallRing(pick(detail, 23, 47)));
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    const [y0, y1] = [floorAt(a) - 0.06, floorAt(b) - 0.06];
    const [t0, t1] = [under(a) + 0.12, under(b) + 0.12];
    quad4(out, 'glass', F.P(0, y0), F.P(F.length, y1), F.P(F.length, t1), F.P(0, t0), GLASS);
    if (detail === 0) continue;
    fbox(out, 'metal', F, 0, detail === 1 ? 0.12 : 0.09, y0, t0, -0.12, 0.05, FRAME);
    if (detail < 2) continue;
    if (isDoor(a, b)) {
      fbox(out, 'metal', F, 0.09, F.length, y0 + 2.75, y0 + 2.9, -0.06, 0.08, FRAME, { bottom: true });
      fbox(out, 'metal', F, F.length / 2 - 0.05, F.length / 2 + 0.05, y0, y0 + 2.75, -0.05, 0.07, FRAME);
      fbox(out, 'metal', F, 0.09, F.length, y0, y0 + 0.16, -0.05, 0.07, FRAME);
    }
  }
}

/** Slender round steel columns: around the glass, near the rim and inside the hall. */
function columns(out, detail, under) {
  const rows = [
    [pick(detail, 6, 10, 15, 15), (a) => ringPoint(a, 1.17)],
    [pick(detail, 0, 10, 17, 17), (a) => [35.2 * Math.cos(a), 35.2 * Math.sin(a)]],
    [pick(detail, 0, 0, 9, 9), (a) => ringPoint(a, 0.8)],
  ];
  for (const [k, [count, place]] of rows.entries())
    for (let i = 0; i < count; i++) {
      const p = place(((i + 0.31 + 0.23 * k + 0.16 * (i % 3)) * Math.PI * 2) / count);
      if (distanceTo(outer, p) < 0.9 || openings.some((hole) => within(hole, p, 0.45))) continue;
      const r = i % 4 === 0 ? 0.26 : 0.21;
      lathe(out, 'metal', p, [[BASE, r, r], [under(p) + 0.3, r * 0.9, r * 0.9]], pick(detail, 4, 5, 6, 12), STEEL, { capTop: false });
    }
}
function ringPoint(a, grow) {
  const r = (1 + 0.06 * Math.cos(a * 3 - 0.6) + 0.055 * Math.sin(a * 2 + 0.8)) * grow;
  return [HALL[0] + 25 * r * Math.cos(a), HALL[1] + 27 * r * Math.sin(a)];
}

/** Stone floor under the glass and around it, planted banks down (or up) to the park, the northern path. */
const seats = { from: -0.3, to: 0.62, inner: 30, tread: 0.88, rise: 0.33, rows: 6 };
function ground(out, detail) {
  const samples = pick(detail, 23, 47, 94, 94);
  const wide = (a) => 1.12 + 0.2 * smooth((Math.cos(a - 0.14) - 0.72) / 0.18);
  const edge = outwardRing(hallRing(samples, wide));
  const floor = edge.map((p) => lift(p, floorAt));
  loft(out, 'stone', [edge.map(([x, z]) => [x, BASE, z]), floor], PAVING, { cap: false });
  if (!out.addCap('stone', 'palette:#ffffff', edge, [], floorAt, [0, 1, 0], (p) => p, PAVING)) throw new Error('Floor did not triangulate.');
  if (detail === 0) return;
  // Planting falls from the paving to just under the park ground.
  const rim = outwardRing(hallRing(samples, (a) => wide(a) + 0.14)).map((p) => [p[0], terrain(p) - 0.35, p[1]]);
  const start = edge.map((p) => [p[0], floorAt(p) - 0.05, p[1]]);
  loft(out, 'planting', [rim, start], BED, { cap: false });
  // Path from the park in the north, a gentle ramp.
  const path = [[1.6, 27.5], [6.4, 27.5], [5.2, 41], [0.4, 41]];
  const y = (p) => (p[1] < 30 ? floorAt(p) + 0.04 : 0.14);
  loft(out, 'stone', [path.slice().reverse().map(([x, z]) => [x, BASE + 0.5, z]), path.slice().reverse().map((p) => lift(p, y))], PAVING);

  // Six curved rows of stone seats climb away from the western paving; planting closes their back.
  const n = pick(detail, 0, 5, 10, 16);
  const at = (r, k) => {
    const a = seats.from + ((seats.to - seats.from) * k) / n;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  const rows = detail === 1 ? 3 : seats.rows;
  const [tread, rise] = [(seats.tread * seats.rows) / rows, (seats.rise * seats.rows) / rows];
  const level = (p, k) => floorAt([30 * Math.cos(Math.atan2(p[1], p[0])), p[1]]) + rise * k;
  const V = (p, h) => [p[0], h, p[1]];
  for (let k = 0; k < rows; k++) {
    const [r0, r1] = [seats.inner + tread * k, seats.inner + tread * (k + 1)];
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [at(r0, i), at(r0, i + 1), at(r1, i + 1), at(r1, i)];
      const [low, high] = [k ? k : -1, k + 1];
      quad4(out, 'stone', V(a, level(a, low)), V(b, level(b, low)), V(b, level(b, high)), V(a, level(a, high)), PAVING);
      quad4(out, 'stone', V(a, level(a, high)), V(b, level(b, high)), V(c, level(c, high)), V(d, level(d, high)), PAVING);
    }
    for (const [i, flip] of [[0, false], [n, true]]) {
      const [a, d] = [at(r0, i), at(r1, i)];
      const side = [V(d, -1), V(a, -1), V(a, level(a, k + 1)), V(d, level(d, k + 1))];
      quad4(out, 'stone', ...(flip ? side.reverse() : side), PAVING);
    }
  }
  const [back, foot] = [seats.inner + tread * rows, 38.6];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(back, i), at(back, i + 1), at(foot, i + 1), at(foot, i)];
    const down = (p) => V(p, terrain(p) - 0.35);
    quad4(out, 'planting', V(a, level(a, rows)), V(b, level(b, rows)), down(c), down(d), BED);
  }
  for (const [i, flip] of [[0, false], [n, true]]) {
    const [a, d] = [at(back, i), at(foot, i)];
    const side = [V(d, -1), V(a, -1), V(a, level(a, rows)), V(d, terrain(d) - 0.35)];
    quad4(out, 'planting', ...(flip ? side.reverse() : side), BED);
  }
}

/** Timber-lined concert hall and a second room, seen through the glass; both end under the ceiling. */
function rooms(out, detail) {
  const concert = [[-22.8, -17.07], [-7.9, -19.6], [4.4, -16.9], [6.15, -9.45], [4.8, -2.35], [1.3, 3.9], [-8.28, 6.78], [-17.7, 4.55], [-23.7, -1.4], [-25.2, -9.1]];
  extrude(out, 'wood', concert, 0.05, 4.9, TIMBER);
  const visitor = [[-18.9, 9.5], [-13.5, 8.3], [-8.5, 10.6], [-5.71, 14.1], [-7.6, 17.35], [-12.7, 18.7], [-17.45, 16.88]];
  extrude(out, 'wood', visitor, 0.05, 3.7, TIMBER);
  if (detail < 3) return;
  const wall = outwardRing(concert);
  for (const [i, a] of wall.entries()) {
    const F = wallFace(a, wall[(i + 1) % wall.length]);
    for (let u = 0.28; u < F.length - 0.15; u += 0.9) fbox(out, 'wood', F, u - 0.05, u + 0.05, 0.4, 4.6, 0, 0.12, TIMBER);
  }
}

/** Trees in the mapped recesses and in three large openings; their crowns rise above the roof. */
function trees(out, detail) {
  const places = [...treesByMap, ...prominent.slice(0, 3)];
  const sides = pick(detail, 0, 5, 6, 9);
  for (const [i, [x, z]] of places.entries()) {
    const foot = terrain([x, z]);
    const size = i < 4 ? 1 + 0.1 * (i % 3) : 0.98;
    const reach = Math.min(2.3, i < 4 ? 2.3 : prominent[i - 4][3] - 0.75) * size;
    lathe(out, 'planting', [x, z], [[foot - 0.6, 0.3, 0.3], [foot + 6.4, 0.19, 0.19]], pick(detail, 0, 4, 5, 7), BARK, { capTop: false });
    const crown = [[4.4, 0.3], [5.8, 0.86], [8, 1], [10.6, 0.92], [12.9, 0.6], [14.5, 0.18]].filter((_, k) => detail > 1 || k !== 2);
    const rings = crown.map(([y, r], k) =>
      Array.from({ length: sides }, (_, j) => {
        const a = (-(j + (k % 2) * 0.5) * Math.PI * 2) / sides + i;
        const q = reach * r * (1 + (k > 0 && k < 5 ? 0.14 * Math.sin(3 * a + k * 1.7 + i) : 0));
        return [x + q * Math.cos(a), foot + y * size, z + q * Math.sin(a)];
      }),
    );
    for (let k = 1; k < rings.length; k++)
      for (let j = 0; j < sides; j++) {
        const [a, b, c, d] = [rings[k - 1][j], rings[k - 1][(j + 1) % sides], rings[k][(j + 1) % sides], rings[k][j]];
        tri(out, 'planting', a, b, c, CROWN[(i + j + k) % 3]);
        tri(out, 'planting', a, c, d, CROWN[(i + j + k) % 3]);
      }
    const [low, high] = [rings[0], rings.at(-1)];
    for (let j = 1; j + 1 < sides; j++) {
      tri(out, 'planting', low[0], low[j + 1], low[j], CROWN[2]);
      tri(out, 'planting', high[0], high[j], high[j + 1], CROWN[1]);
    }
  }
}

function build(sink, detail) {
  const out = withFootprintCaps(sink);
  const under = canopy(out, detail);
  ground(out, detail);
  glazing(out, detail, under);
  columns(out, detail, under);
  if (detail === 0) return;
  rooms(out, detail);
  trees(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
