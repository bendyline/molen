/** Bower's Tower: a square lookout with grey panels, a gallery and an open domed lantern. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  steps: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.93, metallic: 0 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.1 },
  shadow: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Stairwell in shade',
    roughness: 0.9,
    metallic: 0,
  },
};
const tint = (hex) =>
  [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const granite = tint('94726a');
const stained = tint('876a5e');
const panel = tint('a3a797');
const concrete = tint('8d8478');
const pier = tint('85807a');
const brick = tint('b56a50');
const brickTop = tint('c47d62');
const doorGreen = tint('8a8a52');
const doorPink = tint('bf8a78');
const iron = tint('453d38');
const marble = tint('d9d9d4');
const dark = tint('2f2a27');

const PLATFORM = 0.95;
const SLAB_LOW = 11.55;
const GALLERY = 11.92;
const BLOCK_TOP = 14.55;
const DRUM_TOP = 15.33;
const RING = 17.27;
const DOME = 17.5;
const TOP = 18.29;
const PANEL = [4.36, 10.98];
/** Half width of the shaft, which narrows a little towards the gallery. */
const half = (y) => 1.39 - (y - PLATFORM) * 0.0066;

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mid = (points) => [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
/** One flat face with three or more corners, turned toward `hint`. */
function face(out, slot, points, color, hint) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = dot(n, hint) < 0 ? points.toReversed() : points;
  const facing = normalFor(p[0], p[1], p[2]);
  if (p.length === 4) quad(out, slot, p, facing, color);
  else out.addConvexPolygon(slot, 'palette:#ffffff', p, facing, (w) => [w[0] + w[2], w[1]], color);
}
/** A closed convex block from two outlines with the same number of corners. */
function block(out, slot, low, high, color, topColor = color) {
  const c = mid([...low, ...high]);
  low.forEach((p, i) => {
    const j = (i + 1) % low.length;
    const side = [p, low[j], high[j], high[i]];
    face(out, slot, side, color, sub(mid(side), c));
  });
  face(out, slot, low, color, [0, -1, 0]);
  face(out, slot, high, topColor, [0, 1, 0]);
}
const rect = (x0, x1, z0, z1, y) => [
  [x0, y, z0],
  [x1, y, z0],
  [x1, y, z1],
  [x0, y, z1],
];
const ring = (r, y, sides, turn = 0) =>
  Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * 2 * Math.PI + turn;
    return [r * Math.sin(a), y, r * Math.cos(a)];
  });
const cut = (h, c, y) =>
  [
    [-h + c, -h],
    [h - c, -h],
    [h, -h + c],
    [h, h - c],
    [h - c, h],
    [-h + c, h],
    [-h, h - c],
    [-h, -h + c],
  ].map(([x, z]) => [x, y, z]);
/** Turns a point given for the south side to one of the four sides. */
const turn = (side) => (p) => {
  const [c, s] = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ][side];
  return [p[0] * c + p[2] * s, p[1], p[2] * c - p[0] * s];
};
const diagonal = (corner) => {
  const a = Math.PI / 4 + (corner * Math.PI) / 2;
  return ([s, y, t]) => [s * Math.sin(a) + t * Math.cos(a), y, s * Math.cos(a) - t * Math.sin(a)];
};
function bar(out, a, b, w) {
  const flat = Math.abs(b[1] - a[1]) < 0.01;
  const along = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
  const side = flat ? [-(b[2] - a[2]) / along, 0, (b[0] - a[0]) / along] : [1, 0, 0];
  const up = flat ? [0, 1, 0] : [0, 0, 1];
  const end = (p) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => p.map((v, k) => v + ((side[k] * i + up[k] * j) * w) / 2));
  const p = end(a);
  const q = end(b);
  const c = mid([...p, ...q]);
  for (let i = 0; i < 4; i++) {
    const s = [p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]];
    face(out, 'rail', s, iron, sub(mid(s), c));
  }
}

function base(out, detail) {
  const count = detail === 0 ? 3 : 6;
  for (let k = 0; k < count; k++) {
    const h = 5.72 - (2.7 * k) / (count - 1);
    const y = (PLATFORM * (k + 1)) / count;
    const c = 0.55 - (0.35 * k) / count;
    block(
      out,
      'steps',
      cut(h, c, k ? y - PLATFORM / count - 0.05 : -1.6),
      cut(h, c, y),
      brick,
      brickTop,
    );
  }
  const layers =
    detail < 2
      ? [[1.7, 7.25, 0.31, 2.05]]
      : [
          [1.7, 6.8, 0.38, 1.76],
          [1.7, 7.05, 0.27, 1.91],
          [1.7, 7.3, 0.17, 2.05],
        ];
  for (let corner = 0; corner < 4; corner++) {
    const at = diagonal(corner);
    const slab = (s0, s1, t, y) => rect(s0, s1, -t, t, y).map(([s, h, w]) => at([s, h, w]));
    for (const [s0, s1, t, y] of layers)
      block(out, 'wall', slab(s0, s1, t, 0.4), slab(s0, s1, t, y), stained);
    block(out, 'wall', slab(5.2, 7.72, 0.55, -1.6), slab(5.2, 7.72, 0.55, 1), stained);
  }
}

function shaft(out, detail) {
  if (detail === 0) {
    const h = half(PLATFORM);
    const g = half(SLAB_LOW);
    block(out, 'wall', rect(-h, h, -h, h, 0.8), rect(-g, g, -g, g, SLAB_LOW), granite);
    for (let side = 0; side < 4; side++) {
      const at = turn(side);
      const strip = (u, y0, y1, d, slot, color) =>
        face(
          out,
          slot,
          [
            [-u, y0, half(y0) + d],
            [u, y0, half(y0) + d],
            [u, y1, half(y1) + d],
            [-u, y1, half(y1) + d],
          ].map(at),
          color,
          at([0, 0, 1]),
        );
      strip(0.53, ...PANEL, 0.04, 'wall', panel);
      if (side % 2 === 0) strip(0.5, PLATFORM, 3.35, 0.04, 'trim', doorGreen);
    }
    return;
  }
  const bevel = 0.07;
  for (let side = 0; side < 4; side++) {
    const at = turn(side);
    const front = at([0, 0, 1]);
    const p = (u, y, inset = 0) => at([u, y, half(y) - inset]);
    const edge = (y) => half(y) - bevel;
    const door = side % 2 === 0;
    const low = door ? 3.35 : PLATFORM - 0.2;
    const wall = (points) => face(out, 'wall', points, granite, front);
    const opening = (u, y0, y1, depth, slot, color) => {
      face(
        out,
        slot,
        [p(-u, y0, depth), p(u, y0, depth), p(u, y1, depth), p(-u, y1, depth)],
        color,
        front,
      );
      for (const s of [-1, 1])
        face(
          out,
          'wall',
          [p(s * u, y0), p(s * u, y0, depth), p(s * u, y1, depth), p(s * u, y1)],
          granite,
          at([-s, 0, 0]),
        );
      face(
        out,
        'wall',
        [p(-u, y1), p(u, y1), p(u, y1, depth), p(-u, y1, depth)],
        granite,
        [0, -1, 0],
      );
      face(
        out,
        'wall',
        [p(-u, y0), p(u, y0), p(u, y0, depth), p(-u, y0, depth)],
        granite,
        [0, 1, 0],
      );
    };
    // the wall around the panel, and around the door on the north and south sides
    const span = (y0, y1, u) => {
      if (!u) wall([p(-edge(y0), y0), p(edge(y0), y0), p(edge(y1), y1), p(-edge(y1), y1)]);
      else
        for (const s of [-1, 1])
          wall([p(s * u, y0), p(s * edge(y0), y0), p(s * edge(y1), y1), p(s * u, y1)]);
    };
    if (door) span(PLATFORM - 0.2, 3.35, 0.5);
    span(low, PANEL[0]);
    span(...PANEL, 0.53);
    span(PANEL[1], SLAB_LOW);
    opening(0.53, ...PANEL, 0.07, 'wall', panel);
    const slits = [
      [10.1, 10.9],
      [7.6, 8.45],
      [4.55, 5.4],
    ];
    if (!door) slits.push([1.9, 3.3]);
    for (const [y0, y1] of slits) {
      const inset = y1 < 4 ? -0.03 : 0.04;
      face(
        out,
        'shadow',
        [p(-0.035, y0, inset), p(0.035, y0, inset), p(0.035, y1, inset), p(-0.035, y1, inset)],
        dark,
        front,
      );
    }
    if (door) {
      opening(0.5, PLATFORM, 3.35, 0.16, 'trim', doorGreen);
      if (detail > 1) {
        const leaf = (y0, y1, color) =>
          face(
            out,
            'trim',
            [p(-0.42, y0, 0.12), p(0.42, y0, 0.12), p(0.42, y1, 0.12), p(-0.42, y1, 0.12)],
            color,
            front,
          );
        leaf(1.78, 2.2, doorPink);
        leaf(2.25, 2.88, doorPink);
      }
    }
    face(
      out,
      'wall',
      [
        [edge(0.75), 0.75, half(0.75)],
        [half(0.75), 0.75, edge(0.75)],
        [half(SLAB_LOW), SLAB_LOW, edge(SLAB_LOW)],
        [edge(SLAB_LOW), SLAB_LOW, half(SLAB_LOW)],
      ].map(at),
      granite,
      at([1, 0, 1]),
    );
  }
  if (detail > 1) {
    const at = diagonal(0);
    const plate = (d, y) => rect(2.75, 3.45, -0.39 - d, -0.3, y).map(([s, h, w]) => at([s, h, w]));
    block(out, 'trim', plate(0.03, 1.12), plate(0.03, 1.6), marble);
  }
}

function gallery(out, detail) {
  const s = 2.14;
  block(out, 'trim', rect(-s, s, -s, s, SLAB_LOW), rect(-s, s, -s, s, GALLERY), concrete);
  for (let side = 0; side < 4; side++) {
    const at = turn(side);
    if (detail > 0)
      for (const u of [-0.98, 0.98]) {
        const b = (z, y0, y1) => [
          [u - 0.13, y0, 1.2],
          [u + 0.13, y0, 1.2],
          [u + 0.13, y1, z],
          [u - 0.13, y1, z],
        ];
        block(out, 'trim', b(1.95, 11.2, 11.32).map(at), b(1.95, 11.56, 11.56).map(at), concrete);
      }
    const r = s - 0.12;
    const levels = detail === 0 ? [13.27] : [12.02, 12.7, 13.27];
    const w = detail === 0 ? 0.09 : 0.045;
    for (const y of levels) bar(out, at([-r, y, r]), at([r, y, r]), w);
    const posts = [2, 5, 11, 20][detail];
    for (let i = 0; i < posts; i++) {
      const u = -r + (2 * r * i) / posts;
      bar(out, at([u, GALLERY, r]), at([u, 13.27, r]), i ? w * 0.6 : w);
    }
  }
}

function chamber(out, detail) {
  const w = 1.205;
  if (detail === 0) {
    block(out, 'wall', rect(-w, w, -w, w, GALLERY - 0.1), rect(-w, w, -w, w, BLOCK_TOP), granite);
    for (let side = 0; side < 4; side++) {
      const at = turn(side);
      const p = [
        [-0.36, GALLERY, w + 0.04],
        [0.36, GALLERY, w + 0.04],
        [0.36, 13.9, w + 0.04],
        [-0.36, 13.9, w + 0.04],
      ].map(at);
      face(out, 'shadow', p, dark, at([0, 0, 1]));
    }
    return;
  }
  // four walls of 0.3 m with round-headed doorways, open to each other and to the stair
  const spring = 13.7;
  const n = [0, 4, 6, 10][detail];
  const arch = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI - (Math.PI * i) / n;
    return [0.36 * Math.cos(a), spring + 0.36 * Math.sin(a)];
  });
  for (let side = 0; side < 4; side++) {
    const at = turn(side);
    for (const [z, e, sign, color] of [
      [w, w, 1, granite],
      [w - 0.3, w - 0.3, -1, stained],
    ]) {
      const hint = at([0, 0, sign]);
      const f = (points) =>
        face(
          out,
          'wall',
          points.map(([u, y]) => at([u, y, z])),
          color,
          hint,
        );
      const y0 = GALLERY - 0.05;
      for (const s of [-1, 1])
        f([
          [s * 0.36, y0],
          [s * e, y0],
          [s * e, spring],
          [s * 0.36, spring],
        ]);
      for (let i = 0; i < n; i++) {
        const [a, b] = [arch[i], arch[i + 1]];
        const edge = (u) => (u / 0.36) * e;
        f([a, b, [edge(b[0]), BLOCK_TOP], [edge(a[0]), BLOCK_TOP]]);
      }
      for (const s of [-1, 1])
        f([
          [s * 0.36, spring],
          [s * e, spring],
          [s * e, BLOCK_TOP],
        ]);
    }
    const line = [[-0.36, GALLERY - 0.05], ...arch, [0.36, GALLERY - 0.05]];
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      const p = [
        [a[0], a[1], w],
        [b[0], b[1], w],
        [b[0], b[1], w - 0.3],
        [a[0], a[1], w - 0.3],
      ].map(at);
      face(out, 'wall', p, stained, sub(at([0, 13.2, w - 0.15]), mid(p)));
    }
  }
  block(out, 'trim', rect(-w, w, -w, w, BLOCK_TOP), rect(-w, w, -w, w, BLOCK_TOP + 0.05), concrete);
  // the winding stair that shows in the doorways
  block(out, 'trim', ring(0.09, GALLERY - 0.05, 6), ring(0.09, BLOCK_TOP, 6), stained);
  const treads = detail > 1 ? 9 : 5;
  for (let i = 0; i < treads; i++) {
    const a = i * 0.62;
    const y = GALLERY + 0.1 + (i * 2.3) / treads;
    const wedge = (h) => [
      [0.05 * Math.sin(a), h, 0.05 * Math.cos(a)],
      [0.62 * Math.sin(a), h, 0.62 * Math.cos(a)],
      [0.62 * Math.sin(a + 0.6), h, 0.62 * Math.cos(a + 0.6)],
    ];
    block(out, 'trim', wedge(y), wedge(y + 0.07), stained);
  }
}

function lantern(out, detail) {
  const n = [8, 14, 20, 32][detail];
  const top = BLOCK_TOP + (detail ? 0.05 : 0);
  block(out, 'wall', ring(0.9, top - 0.04, n), ring(0.9, DRUM_TOP, n), granite, concrete);
  for (let corner = 0; corner < 4; corner++) {
    const at = diagonal(corner);
    const leg = (y) => rect(0.87, 1.29, -0.25, 0.25, y).map(([s, h, t]) => at([s, h, t]));
    block(out, 'trim', leg(top - 0.04), leg(17.85), pier);
  }
  block(out, 'trim', ring(0.86, 16.98, n), ring(0.86, RING + 0.02, n), concrete);
  block(out, 'trim', ring(1.08, RING, n), ring(1.08, DOME, n), concrete);
  const rows = [2, 3, 5, 8][detail];
  const level = (k) => {
    const a = (k / rows) * (Math.PI / 2);
    return ring(0.77 * Math.cos(a), DOME + (TOP - DOME) * Math.sin(a), n);
  };
  for (let k = 0; k < rows; k++) {
    const a = level(k);
    const b = level(k + 1);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const p = k === rows - 1 ? [a[i], a[j], [0, TOP, 0]] : [a[i], a[j], b[j], b[i]];
      face(out, 'trim', p, concrete, sub(mid(p), [0, DOME - 0.4, 0]));
    }
  }
}

function build(out, detail) {
  base(out, detail);
  shaft(out, detail);
  gallery(out, detail);
  chamber(out, detail);
  lantern(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
