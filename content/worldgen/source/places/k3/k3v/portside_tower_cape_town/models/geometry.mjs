/** Portside Tower, Cape Town: stepped glass blocks, open steel crowns and the parking and office base. */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Twice the signed area of a plan ring in x and z. */
const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0);

/** The normal of a flat polygon by its own winding. */
function newell(points) {
  const n = [0, 0, 0];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  });
  return normalize(n);
}

/** A flat convex polygon that faces the side `toward` points to. */
function poly(out, slot, points, toward, color) {
  let p = points;
  let n = newell(p);
  if (dot(n, toward) < 0) {
    p = [...points].reverse();
    n = n.map((v) => -v);
  }
  if (p.length === 4) quad(out, slot, p, n, color);
  else out.addConvexPolygon(slot, 'metal', p, n, (q) => [q[0], q[2]], color);
}

/** A level or sloping surface over any plan outline, holes after the outer ring. */
function cap(out, slot, rings, height, up, color) {
  const points = rings.flat();
  const holes = [];
  let count = 0;
  for (const ring of rings) {
    if (count) holes.push(count);
    count += ring.length;
  }
  const y = typeof height === 'function' ? height : () => height;
  const ids = earcut(points.flat(), holes);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((k) => [points[k][0], y(...points[k]), points[k][1]]);
    poly(out, slot, p, [0, up, 0], color);
  }
}

/** Upright faces along a plan ring, looking away from its inside (or into it). */
function wall(out, slot, ring, y0, y1, color, { inward = false, open = false } = {}) {
  const side = area(ring) > 0 !== inward ? 1 : -1;
  for (let i = 0; i < ring.length - (open ? 1 : 0); i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const points = [
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
    ];
    poly(out, slot, points, [(b[1] - a[1]) * side, 0, (a[0] - b[0]) * side], color);
  }
}

/** An upright block over a plan ring: walls, top and, on request, its underside. */
function solid(out, slot, ring, y0, y1, color, { bottom = false, top = slot, topColor } = {}) {
  wall(out, slot, ring, y0, y1, color);
  cap(out, top, [ring], y1, 1, topColor ?? color);
  if (bottom) cap(out, slot, [ring], y0, -1, color);
}

/** The plan ring of a rectangle by its middle, half sizes and turn (radians, x toward z). */
function rect(cx, cz, hx, hz, turn = 0) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [
    [-hx, -hz],
    [hx, -hz],
    [hx, hz],
    [-hx, hz],
  ].map(([x, z]) => [cx + x * c - z * s, cz + x * s + z * c]);
}

/** A round or square bar without end faces. */
function bar(out, slot, a, b, radius, color, sides = 4) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, across);
  const ring = (at) =>
    Array.from({ length: sides }, (_, i) => {
      const t = ((i + 0.5) / sides) * Math.PI * 2;
      const [u, v] = [Math.cos(t) * radius, Math.sin(t) * radius];
      return at.map((n, k) => n + across[k] * u + other[k] * v);
    });
  const [p, q] = [ring(a), ring(b)];
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    const t = ((i + 1) / sides) * Math.PI * 2;
    const way = across.map((n, j) => n * Math.cos(t) + other[j] * Math.sin(t));
    poly(out, slot, [p[i], p[k], q[k], q[i]], way, color);
  }
}

export const surfaces = {
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue-green curtain wall',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.08,
  },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.12 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.92, metallic: 0 },
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
};
const spandrel = [0.15, 0.265, 0.285];
const vision = [0.055, 0.125, 0.145];
const lit = [0.3, 0.42, 0.43];
const louver = [0.03, 0.034, 0.036];
const lobby = [0.045, 0.075, 0.085];
const mullion = [0.19, 0.29, 0.305];
const lattice = [0.27, 0.4, 0.4];
const gravel = [0.36, 0.37, 0.36];
const paving = [0.42, 0.41, 0.385];

/** Foot of all walls, under the lowest street. */
const BASE = -5;
/** The paving falls from Mechau Street to Hans Strijdom Avenue, like the open terrain. */
const paved = (x) => 1.42 - 0.052 * x;
const LOBBY = 7.6;
const FLOOR = 3.65;
/**
 * Tower blocks as [x0, x1, z0, z1, top of the glass, top of the open frame, parking levels]. Plan from
 * way 1419681361; the steps of the heights from open photographs, scaled to the published 139 m.
 */
const blocks = [
  { x: [30.2, 47.5], z: [-10.2, 21.7], top: 122.6, frame: 127, parking: true },
  { x: [30.2, 41.2], z: [21.7, 27.1], top: 110, frame: 111.4, parking: true },
  { x: [30.2, 42.2], z: [-27.2, -10.2], top: 124, frame: 139, parking: true },
  { x: [16, 30.2], z: [-32.4, -14], top: 112, frame: 113.6 },
  { x: [2.5, 16], z: [-26.8, -14], top: 106.8, frame: 108.2 },
  { x: [-6.2, 2.5], z: [-24.3, 27.1], top: 100.6, frame: 102 },
  { x: [2.5, 30.2], z: [-14, 27.1], top: 117.4, frame: 119.6 },
];
/** The ten-level part of way 1419681362, from the street front round to the tower. */
const base = [
  [16, -35],
  [16, -26.8],
  [2.5, -26.8],
  [2.5, -24.3],
  [-6.2, -24.3],
  [-6.2, 27.1],
  [29.8, 27.1],
  [29.8, 38.1],
  [-32.3, 38.1],
  [-32.3, 33.7],
  [-36.5, 33.7],
  [-36.7, -24.8],
  [-35.2, -24.8],
  [-35.2, -34.5],
];
const BASE_TOP = 37;

/** A steady scatter of 0 to 1 from three whole numbers. */
function scatter(a, b, c) {
  const n = (a * 73 + b * 179 + c * 283 + 57) % 1009;
  return ((n * n * 7 + n * 31) % 1013) / 1013;
}

/** One upright strip of wall from plan point a to b; `n` looks outward. */
function strip(out, slot, a, b, y0, y1, n, off, color) {
  const [ox, oz] = [n[0] * off, n[1] * off];
  const p = [
    [a[0] + ox, y0, a[1] + oz],
    [b[0] + ox, y0, b[1] + oz],
    [b[0] + ox, y1, b[1] + oz],
    [a[0] + ox, y1, a[1] + oz],
  ];
  poly(out, slot, p, [n[0], 0, n[1]], color);
}

/** A curtain wall of floor bands; `join` floors share one pair of bands at a distance. */
function curtain(out, a, b, y0, y1, n, { join, mullions, panes, parking, seed }) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 0.2 || y1 - y0 < 0.5) return;
  const at = (t) => lerp(a, b, t);
  let y = Math.max(y0, y0 < LOBBY ? LOBBY : LOBBY + Math.ceil((y0 - LOBBY) / FLOOR - 0.02) * FLOOR);
  if (y0 < LOBBY) strip(out, 'glass', a, b, y0, Math.min(y, y1), n, 0, lobby);
  else if (y > y0 + 0.02) strip(out, 'glass', a, b, y0, Math.min(y, y1), n, 0, spandrel);
  while (y < y1 - 0.05) {
    const level = Math.round((y - LOBBY) / FLOOR);
    const step = FLOOR * join;
    const middle = Math.min(y1, y + step * 0.42);
    const end = Math.min(y1, y + step);
    // Far away the bands of six floors run together to one tone.
    const far = join > 2;
    strip(out, 'glass', a, b, y, middle, n, 0, far ? lerp(spandrel, vision, 0.42) : spandrel);
    const core = level + join * 0.6;
    const dark =
      parking && core >= 1 && core < 7 ? louver : far ? lerp(spandrel, vision, 0.6) : vision;
    if (end > middle) strip(out, 'glass', a, b, middle, end, n, 0, dark);
    if (panes && end - middle > 1.5 && dark === vision) {
      const count = Math.floor(length / 3);
      for (let k = 0; k < count; k++) {
        const chance = scatter(level, k, seed);
        if (chance > 0.3) continue;
        const wide = chance < 0.12 ? 0.94 : 0.46;
        strip(
          out,
          'glass',
          at((k + 0.03) / count),
          at((k + wide) / count),
          middle + 0.25,
          end - 0.12,
          n,
          0.04,
          lit,
        );
      }
    }
    y = end;
  }
  if (!mullions) return;
  const count = Math.max(1, Math.round(length / mullions));
  for (let k = 0; k <= count; k++) {
    const t = Math.min(1 - 0.06 / length, Math.max(0.06 / length, k / count));
    const half = (k % count ? 0.05 : 0.09) / length;
    strip(
      out,
      'steel',
      at(Math.max(0, t - half)),
      at(Math.min(1, t + half)),
      y0,
      y1,
      n,
      0.09,
      mullion,
    );
  }
}

/** The four sides of a block, each cut where a neighbor stands against it. */
function sides(block, others, foot) {
  const found = [];
  for (const [axis, side] of [
    ['x', 0],
    ['x', 1],
    ['z', 0],
    ['z', 1],
  ]) {
    const across = axis === 'x' ? 'z' : 'x';
    const line = block[axis][side];
    const sign = side ? 1 : -1;
    const near = others.filter(
      (o) =>
        Math.abs(o[axis][1 - side] - line) < 0.01 &&
        o[across][0] < block[across][1] &&
        o[across][1] > block[across][0],
    );
    const cuts = [...new Set([...block[across], ...near.flatMap((o) => o[across])])]
      .filter((v) => v >= block[across][0] && v <= block[across][1])
      .sort((p, q) => p - q);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const middle = (cuts[i] + cuts[i + 1]) / 2;
      const by = near.find((o) => o[across][0] < middle && o[across][1] > middle);
      const from = by ? by.top : foot;
      if (from >= block.top) continue;
      const point = (v) => (axis === 'x' ? [line, v] : [v, line]);
      found.push({
        a: point(cuts[i]),
        b: point(cuts[i + 1]),
        from,
        n: axis === 'x' ? [sign, 0] : [0, sign],
      });
    }
  }
  return found;
}

/** The open steel frame that carries the glass lines over the roof. */
function crown(out, block, detail) {
  const { x, z, top, frame } = block;
  const tall = frame - top > 4;
  if (!tall && detail < 2) return;
  const r = tall ? 0.16 : 0.09;
  const ring = [
    [x[0] + 0.2, z[0] + 0.2],
    [x[1] - 0.2, z[0] + 0.2],
    [x[1] - 0.2, z[1] - 0.2],
    [x[0] + 0.2, z[1] - 0.2],
  ];
  const rows = detail < 2 ? 2 : Math.max(1, Math.round((frame - top) / 2.4));
  const pitch = detail < 2 ? 6 : 3;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.round(length / pitch);
    for (let k = 0; k < count; k++) {
      const [px, pz] = lerp(a, b, k / count);
      bar(out, 'steel', [px, top, pz], [px, frame, pz], k ? r : r * 1.6, lattice);
    }
    for (let k = 1; k <= rows; k++) {
      const y = top + ((frame - top) * k) / rows - r;
      bar(out, 'steel', [a[0], y, a[1]], [b[0], y, b[1]], k === rows ? r * 1.6 : r, lattice);
    }
    if (tall && frame - top > 10 && detail > 1)
      for (let k = 0; k < count; k++) {
        const [p, q] = [lerp(a, b, k / count), lerp(a, b, (k + 1) / count)];
        const [u, v] = k % 2 ? [frame - 0.4, top + 7.4] : [top + 7.4, frame - 0.4];
        bar(out, 'steel', [p[0], u, p[1]], [q[0], v, q[1]], r * 0.7, lattice);
      }
  });
}

function tower(out, { detail, ...look }) {
  blocks.forEach((block, i) => {
    const others = blocks.filter((o) => o !== block);
    for (const s of sides(block, others, BASE))
      curtain(out, s.a, s.b, s.from, block.top, s.n, { ...look, parking: block.parking, seed: i });
    const plan = rect(
      (block.x[0] + block.x[1]) / 2,
      (block.z[0] + block.z[1]) / 2,
      (block.x[1] - block.x[0]) / 2,
      (block.z[1] - block.z[0]) / 2,
    );
    cap(out, 'roof', [plan], block.top, 1, gravel);
    crown(out, block, detail);
  });
  // Lift room inside the tallest frame.
  const [x0, x1, z0, z1] = [32.4, 40, -24.6, -12.8];
  if (detail)
    solid(
      out,
      'glass',
      rect((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2),
      124,
      131,
      spandrel,
      { top: 'roof', topColor: gravel },
    );
}

function offices(out, { detail, ...look }) {
  const open = detail > 1;
  // The walls against the tower stay out; the street sides stand over a two-floor arcade.
  for (let i = 0; i < base.length; i++) {
    const [a, b] = [base[i], base[(i + 1) % base.length]];
    if (i > 0 && i < 6) continue;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const way = area(base) > 0 ? [-n[0], -n[1]] : n;
    curtain(out, a, b, open ? LOBBY : BASE, BASE_TOP, way, { ...look, seed: 11 + i });
    if (!open || l < 8) continue;
    const count = Math.round(l / 6.2);
    for (let k = 0; k <= count; k++) {
      const [x, z] = lerp(a, b, Math.min(1 - 0.7 / l, Math.max(0.7 / l, k / count)));
      const [cx, cz] = [x - way[0] * 0.7, z - way[1] * 0.7];
      wall(out, 'stone', rect(cx, cz, 0.42, 0.42), BASE, LOBBY, paving);
    }
  }
  cap(out, 'roof', [base], BASE_TOP, 1, gravel);
  if (!open) return;
  cap(out, 'stone', [base], LOBBY, -1, paving);
  const inner = [
    [15.8, -31],
    [15.8, 33.4],
    [-32.6, 33.4],
    [-32.6, -31],
  ];
  wall(out, 'glass', inner, BASE, LOBBY, lobby);
  // Plant on the roof of the base.
  solid(out, 'steel', rect(-21, 2, 8, 14), BASE_TOP, BASE_TOP + 3, [0.42, 0.45, 0.45], {
    top: 'roof',
  });
}

/** Paving under the whole block, for the levels that show the columns. */
const site = [
  [30, -35],
  [30, -27.2],
  [42.2, -27.2],
  [42.2, -10.2],
  [47.5, -10.2],
  [47.5, 21.7],
  [41.2, 21.7],
  [41.2, 27.1],
  [29.8, 27.1],
  [29.8, 38.1],
  [-32.3, 38.1],
  [-32.3, 33.7],
  [-36.5, 33.7],
  [-36.7, -24.8],
  [-35.2, -24.8],
  [-35.2, -34.5],
];
function ground(out) {
  site.forEach((a, i) => {
    // The glass of the tower itself reaches down along these edges.
    if (i > 0 && i < 8) return;
    const b = site[(i + 1) % site.length];
    const side = area(site) > 0 ? 1 : -1;
    const face = [
      [a[0], BASE, a[1]],
      [b[0], BASE, b[1]],
      [b[0], paved(b[0]), b[1]],
      [a[0], paved(a[0]), a[1]],
    ];
    poly(out, 'stone', face, [(b[1] - a[1]) * side, 0, (a[0] - b[0]) * side], paving);
  });
  cap(out, 'stone', [site], paved, 1, paving);
}
function canopy(out) {
  const slab = rect(49.1, -1.5, 1.6, 8.5);
  solid(out, 'steel', slab, 5.9, 6.15, lattice, { bottom: true });
  for (const z of [-9, -4, 1, 6])
    bar(out, 'steel', [47.5, 8.4, z], [50.4, 6.15, z], 0.09, [0.7, 0.72, 0.7]);
}

export function buildCloseup(out) {
  const look = { detail: 3, join: 1, mullions: 3, panes: true };
  ground(out);
  tower(out, look);
  offices(out, look);
  canopy(out);
}
export function buildStreet(out) {
  const look = { detail: 2, join: 1, mullions: 6, panes: false };
  ground(out);
  tower(out, look);
  offices(out, look);
  canopy(out);
}
export function buildDistrict(out) {
  const look = { detail: 1, join: 2, mullions: 0, panes: false };
  tower(out, look);
  offices(out, look);
}
export function buildSkyline(out) {
  const look = { detail: 0, join: 6, mullions: 0, panes: false };
  tower(out, look);
  offices(out, look);
}
