/**
 * Sree Padmanabhaswamy Temple in Thiruvananthapuram from open photographs of 2010 to 2026 and the
 * mapped precinct: the broad cream gopuram on a brown stone base over the east gate, its white
 * front hall with the stone porch and steps, the three tiled Kerala gates, the stone wall, the
 * long pillared corridor and the tiled shrines inside.
 *
 * Meters. +X is north, +Z is east (the gopuram front). The origin is the published reference
 * point of the temple at courtyard level. The buildings inside the corridor are not visible in
 * open photographs: their outlines are mapped, their looks are generic Kerala temple forms.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ground: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.95, metallic: 0 },
  stone: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.86, metallic: 0 },
  timber: { graph: 'wood_plain', slot: 'trim', roughness: 0.8, metallic: 0 },
  gold: { graph: 'metal_painted', slot: 'trim', roughness: 0.38, metallic: 0.5 },
};

const cream = [0.74, 0.62, 0.32],
  creamLight = [0.8, 0.7, 0.4],
  recess = [0.47, 0.36, 0.16],
  brown = [0.33, 0.2, 0.11],
  brownLight = [0.42, 0.27, 0.15],
  granite = [0.38, 0.32, 0.25],
  graniteDark = [0.24, 0.2, 0.16],
  white = [0.82, 0.82, 0.78],
  orange = [0.6, 0.14, 0.05],
  sand = [0.55, 0.46, 0.34],
  tile = [0.36, 0.12, 0.055],
  oldTile = [0.27, 0.12, 0.065],
  wood = [0.06, 0.035, 0.025],
  under = [0.07, 0.045, 0.032],
  black = [0.02, 0.018, 0.016],
  gold = [0.78, 0.47, 0.1];

const BASE = -5.2;

function face(out, slot, points, toward, color) {
  const edge = (a, b) => b.map((v, i) => v - a[i]);
  const n = normalize(cross(edge(points[0], points[1]), edge(points[0], points[2])));
  const same = n.reduce((sum, v, i) => sum + v * toward[i], 0) > 0;
  const ring = same ? points : points.toReversed();
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    ring,
    same ? n : n.map((v) => -v),
    (p) => [p[0], p[2]],
    color,
  );
}

/** A convex sheet: `at(u, y, d)` places its outline, given as u and y, between two depths. */
function sheet(out, slot, at, outline, d0, d1, color) {
  const n = at(0, 0, 1).map((v, i) => v - at(0, 0, 0)[i]);
  face(
    out,
    slot,
    outline.map(([u, y]) => at(u, y, d1)),
    n,
    color,
  );
  face(
    out,
    slot,
    outline.map(([u, y]) => at(u, y, d0)),
    n.map((v) => -v),
    color,
  );
  const middle = [0, 1].map((k) => outline.reduce((sum, p) => sum + p[k], 0) / outline.length);
  outline.forEach(([u, y], i) => {
    const [v, w] = outline[(i + 1) % outline.length];
    let side = [w - y, u - v];
    if (side[0] * ((u + v) / 2 - middle[0]) + side[1] * ((y + w) / 2 - middle[1]) < 0)
      side = side.map((q) => -q);
    const toward = at(side[0], side[1], 0).map((q, k) => q - at(0, 0, 0)[k]);
    face(out, slot, [at(u, y, d0), at(v, w, d0), at(v, w, d1), at(u, y, d1)], toward, color);
  });
}

/** Farther levels draw roofs as single sheets, the farthest without the ridge gables. */
let sheets = false,
  far = false;

/** A sloping slab: its upper outline, thickness measured straight down. */
function plate(out, points, color, thick = 0.18, open = []) {
  const low = points.map(([x, y, z]) => [x, y - thick, z]);
  face(out, 'roof', points, [0, 1, 0], color);
  if (sheets) return;
  face(out, 'timber', low, [0, -1, 0], under);
  const middle = [0, 2].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
  points.forEach((p, i) => {
    if (open.includes(i)) return;
    const j = (i + 1) % points.length,
      q = points[j];
    let toward = [q[2] - p[2], 0, p[0] - q[0]];
    if (
      toward[0] * ((p[0] + q[0]) / 2 - middle[0]) + toward[2] * ((p[2] + q[2]) / 2 - middle[1]) <
      0
    )
      toward = toward.map((v) => -v);
    face(out, 'timber', [p, q, low[j], low[i]], toward, wood);
  });
}

/** Along/up/across to world coordinates for a ridge along x or along z. */
const frame = (axis, cx, cz) =>
  axis === 'x' ? (u, y, v) => [cx + u, y, cz + v] : (u, y, v) => [cx + v, y, cz + u];

/** Kerala roof: hipped below, with an open gable at each end of the ridge. */
function hipGable(out, at, r, color) {
  const { U, V, eave, foot, w, ridge, F, over = 0.3 } = r;
  for (const s of [-1, 1]) {
    if (far) {
      plate(
        out,
        [at(-U, eave, s * V), at(U, eave, s * V), at(F, ridge, 0), at(-F, ridge, 0)],
        color,
      );
      plate(out, [at(s * U, eave, -V), at(s * U, eave, V), at(s * F, ridge, 0)], color);
      continue;
    }
    plate(
      out,
      [at(-U, eave, s * V), at(U, eave, s * V), at(F, foot, s * w), at(-F, foot, s * w)],
      color,
      0.18,
      [1, 2, 3],
    );
    plate(
      out,
      [at(s * U, eave, -V), at(s * U, eave, V), at(s * F, foot, w), at(s * F, foot, -w)],
      color,
      0.18,
      [1, 2, 3],
    );
    plate(
      out,
      [
        at(-F - 0.1, foot, s * w),
        at(F + 0.1, foot, s * w),
        at(F + over, ridge, 0),
        at(-F - over, ridge, 0),
      ],
      color,
      0.18,
      [0, 2],
    );
    face(
      out,
      'timber',
      [at(s * F, foot - 0.17, -w), at(s * F, foot - 0.17, w), at(s * F, ridge - 0.19, 0)],
      at(s, 0, 0).map((v, i) => v - at(0, 0, 0)[i]),
      wood,
    );
  }
}

/** Gable standing on a slope that falls toward +v; `back` is where its ridge meets it. */
function gablet(out, at, g, color, fill = wood) {
  const { half, foot, peak, v, back, over = 0.35, drop = 0.25 } = g;
  for (const s of [-1, 1])
    plate(
      out,
      [
        at(0, peak, back),
        at(0, peak, v + over),
        at(s * half, foot, v + over),
        at(s * half, foot, v - 0.15),
      ],
      color,
      0.16,
      [0, 3],
    );
  face(
    out,
    'timber',
    [at(-half, foot - drop, v), at(half, foot - drop, v), at(0, peak - 0.17, v)],
    at(0, 0, 1).map((q, i) => q - at(0, 0, 0)[i]),
    fill,
  );
}

/** Tiled range: walls, and a hipped roof with small gables along its longer side. */
function range(out, [x0, x1, z0, z1], opts) {
  const { wall = 3.2, ridge, over = 0.7, color = oldTile, stone = false, paint = white } = opts;
  const along = x1 - x0 > z1 - z0 ? 'x' : 'z';
  const U = Math.max(x1 - x0, z1 - z0) / 2 + over,
    V = Math.min(x1 - x0, z1 - z0) / 2 + over;
  const eave = wall - 0.1,
    top = ridge ?? eave + V * 0.68,
    w = V * 0.32,
    foot = eave + (top - eave) * 0.68;
  box(out, stone ? 'stone' : 'wall', [x0, BASE + 1.6, z0], [x1, wall, z1], stone ? granite : paint);
  hipGable(
    out,
    frame(along, (x0 + x1) / 2, (z0 + z1) / 2),
    { U, V, eave, foot, w, ridge: top, F: U - (V - w) * 0.95 },
    color,
  );
}

/** Wall planes around a rectangle; `p(u, y, d)` lies d in front, u runs along the wall. */
const walls = (cx, cz, w, d) => [
  [{ p: (u, y, e) => [cx + u, y, cz + d / 2 + e], n: [0, 0, 1] }, w],
  [{ p: (u, y, e) => [cx + u, y, cz - d / 2 - e], n: [0, 0, -1] }, w],
  [{ p: (u, y, e) => [cx + w / 2 + e, y, cz + u], n: [1, 0, 0] }, d],
  [{ p: (u, y, e) => [cx - w / 2 - e, y, cz + u], n: [-1, 0, 0] }, d],
];
function patch(out, slot, wall, u0, u1, y0, y1, d, color) {
  face(
    out,
    slot,
    [wall.p(u0, y0, d), wall.p(u1, y0, d), wall.p(u1, y1, d), wall.p(u0, y1, d)],
    wall.n,
    color,
  );
}
/** Raised block on a wall: front, two sides, top and underside. */
function relief(out, slot, wall, u0, u1, y0, y1, d, color, back = -0.04) {
  patch(out, slot, wall, u0, u1, y0, y1, d, color);
  const side = (a, b, c, e, toward) =>
    face(out, slot, [wall.p(...a), wall.p(...b), wall.p(...c), wall.p(...e)], toward, color);
  const dir = (u) => wall.p(u, 0, 0).map((v, i) => v - wall.p(0, 0, 0)[i]);
  side([u0, y0, back], [u0, y1, back], [u0, y1, d], [u0, y0, d], dir(-1));
  side([u1, y0, back], [u1, y1, back], [u1, y1, d], [u1, y0, d], dir(1));
  side([u0, y1, back], [u1, y1, back], [u1, y1, d], [u0, y1, d], [0, 1, 0]);
  side([u0, y0, back], [u1, y0, back], [u1, y0, d], [u0, y0, d], [0, -1, 0]);
}
const block = (out, slot, cx, cz, w, d, y0, y1, color) =>
  box(out, slot, [cx - w / 2, y0, cz - d / 2], [cx + w / 2, y1, cz + d / 2], color);

/** Carved horseshoe pediment: an arched plate with a rim, a dark niche and a crown. */
function pediment(out, at, half, y0, height, d0, d1, detail) {
  const arch = (k, h) => [
    [-half * k, y0],
    [half * k, y0],
    [half * 1.08 * k, y0 + h * 0.28],
    [half * 0.86 * k, y0 + h * 0.58],
    [half * 0.42 * k, y0 + h * 0.78],
    [-half * 0.42 * k, y0 + h * 0.78],
    [-half * 0.86 * k, y0 + h * 0.58],
    [-half * 1.08 * k, y0 + h * 0.28],
  ];
  if (sheets) {
    const toward = at(0, 0, 1).map((v, i) => v - at(0, 0, 0)[i]);
    const shape = arch(1, height).map(([u, y]) => at(u, y, d1));
    face(out, 'wall', shape, toward, cream);
    return;
  }
  sheet(out, 'wall', at, arch(1, height), d0, d1, cream);
  sheet(
    out,
    'wall',
    at,
    [
      [-half * 0.3, y0 + height * 0.74],
      [half * 0.3, y0 + height * 0.74],
      [half * 0.1, y0 + height],
      [-half * 0.1, y0 + height],
    ],
    d0 + 0.05,
    d1 - 0.05,
    creamLight,
  );
  if (!detail) return;
  const n = at(0, 0, 1).map((v, i) => v - at(0, 0, 0)[i]);
  const flat = (k, h, d, color) =>
    face(
      out,
      'wall',
      arch(k, h).map(([u, y]) => at(u, y, d)),
      n,
      color,
    );
  flat(0.82, height * 0.84, d1 + 0.05, recess);
  flat(0.62, height * 0.66, d1 + 0.1, cream);
  flat(0.24, height * 0.42, d1 + 0.15, recess);
}

const GX = -4.1,
  GZ = 85.9;
/** Cream tiers of the gopuram: floor height, width, depth, height. */
const tiers = [
  [9.6, 31.5, 13.4, 3.2],
  [12.8, 30.1, 12.3, 3],
  [15.8, 28.7, 11.2, 2.85],
  [18.65, 27.3, 10.1, 2.7],
  [21.35, 26, 9, 2.5],
];

function gopuram(out, detail) {
  // Brown stone base in two storeys of pilasters.
  block(out, 'stone', GX, GZ, 33.4, 14.8, BASE, 1.1, brown);
  block(out, 'stone', GX, GZ, 31.8, 13.4, 1.1, 9, brown);
  block(out, 'stone', GX, GZ, 33.2, 14.6, 4.5, 5.2, brownLight);
  block(out, 'stone', GX, GZ, 33, 14.4, 8.8, 9.65, brownLight);
  if (detail)
    for (const [wall, length] of walls(GX, GZ, 31.8, 13.4)) {
      const step = detail > 1 ? 1.45 : 6.4,
        count = Math.floor((length - 0.6) / step);
      for (let i = 0; i <= count; i++) {
        const u = (i - count / 2) * step;
        if (Math.abs(u) < 2.6 && length > 20) continue;
        const half = detail > 1 ? 0.2 : 0.5;
        relief(out, 'stone', wall, u - half, u + half, 1.1, 4.5, 0.3, brownLight);
        relief(out, 'stone', wall, u - half, u + half, 5.2, 8.8, 0.3, brownLight);
      }
      if (detail > 1)
        relief(out, 'stone', wall, -length / 2 - 0.3, length / 2 + 0.3, 1.1, 1.5, 0.55, brownLight);
    }
  // The gate passage, open to the courtyard.
  for (const s of [-1, 1]) {
    const wall = { p: (u, y, d) => [GX + u, y, GZ + s * (6.7 + d)], n: [0, 0, s] };
    relief(out, 'stone', wall, -2.6, 2.6, 0, 7.4, 0.55, brownLight);
    patch(out, 'timber', wall, -1.7, 1.7, 0.1, 6.2, 0.6, black);
  }
  tiers.forEach(([y, w, d, h], i) => {
    if (!detail) {
      block(out, 'wall', GX, GZ, w - 0.7, d - 0.7, y, y + h, cream);
      if (i % 2 === 0) block(out, 'wall', GX, GZ, w, d, y + h * 0.42, y + h * 0.54, creamLight);
      return;
    }
    const last = i === 4;
    block(out, 'wall', GX, GZ, w, d, y, y + 0.22, creamLight);
    block(out, 'wall', GX, GZ, w - 1.1, d - 1.1, y + 0.2, y + h, recess);
    const cornice = last ? 0.82 : 0.5;
    block(
      out,
      'wall',
      GX,
      GZ,
      w + 0.1,
      d + 0.1,
      y + h * cornice,
      y + h * cornice + 0.26,
      creamLight,
    );
    for (const [wall, length] of walls(GX, GZ, w - 1.1, d - 1.1)) {
      const long = length > 14,
        bay = long ? 1.8 : 1.2,
        reach = length / 2;
      // Middle bay with its dark opening.
      relief(out, 'wall', wall, -bay, bay, y + 0.2, y + h - 0.12, 0.72, cream);
      relief(out, 'wall', wall, -bay - 0.2, bay + 0.2, y + h - 0.3, y + h, 0.95, creamLight);
      patch(out, 'timber', wall, -bay * 0.27, bay * 0.27, y + 0.3, y + h * 0.8, 0.77, black);
      if (detail > 1)
        for (const s of [-1, 1])
          relief(
            out,
            'wall',
            wall,
            s * bay * 0.62 - 0.17,
            s * bay * 0.62 + 0.17,
            y + 0.3,
            y + h * 0.74,
            0.92,
            creamLight,
          );
      const top = y + h * cornice + 0.26;
      const figures = detail > 1 ? 0.9 : 4.4;
      const free = reach - bay - 0.35,
        count = Math.max(1, Math.round(free / figures));
      for (const s of [-1, 1]) {
        for (let k = 0; k < count && (long || detail > 1); k++) {
          const u = s * (bay + 0.35 + ((k + 0.5) * free) / count),
            half = detail > 1 ? (k % 3 === 1 ? 0.24 : 0.15) : 1.2;
          relief(
            out,
            'wall',
            wall,
            u - half,
            u + half,
            y + 0.2,
            y + h * cornice,
            0.42,
            k % 2 ? cream : creamLight,
          );
        }
        if (last) continue;
        // Row of little shrines on the cornice, wide and narrow in turn.
        const n = Math.max(1, Math.round(free / (detail > 1 ? 2.1 : 5)));
        for (let k = 0; k < n; k++) {
          const u = s * (bay + 0.35 + ((k + 0.5) * free) / n),
            half = (free / n) * (k % 2 ? 0.27 : 0.42),
            height = h * (1 - cornice) - 0.26;
          const body = detail > 1 ? 0.62 : 0.9;
          relief(out, 'wall', wall, u - half, u + half, top, top + height * body, 0.5, cream);
          if (detail < 2) continue;
          relief(
            out,
            'wall',
            wall,
            u - half * 0.7,
            u + half * 0.7,
            top + height * 0.62,
            top + height,
            0.34,
            creamLight,
          );
        }
      }
    }
  });
  crown(out, detail);
}

/** Barrel roof with horned ends, pediments and seven gold finials. */
function crown(out, detail) {
  const y = 23.85,
    half = 11.4;
  block(out, 'wall', GX, GZ, 24.4, 8, y, y + 0.35, creamLight);
  const curve =
    detail > 1
      ? [
          [3.35, 0.3],
          [3.62, 1.1],
          [3.45, 2.05],
          [2.8, 2.95],
          [1.75, 3.6],
          [0.75, 3.85],
        ]
      : [
          [3.45, 0.3],
          [3.45, 1.9],
          [1.5, 3.8],
        ];
  const ring = [...curve, ...curve.toReversed().map(([v, h]) => [-v, h])];
  const at = (u, v, h) => [GX + u, y + h, GZ + v];
  for (let i = 0; i < ring.length - 1; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    face(
      out,
      'wall',
      [at(-half, ...a), at(half, ...a), at(half, ...b), at(-half, ...b)],
      [0, a[0] - b[0] === 0 ? 0 : 1, (a[0] + b[0]) * 2 + 1e-6],
      i === (ring.length - 2) / 2 ? creamLight : cream,
    );
  }
  block(out, 'wall', GX, GZ, 22.6, 1.7, y + 3.7, y + 4.35, creamLight);
  for (const s of [-1, 1]) {
    // End arch, seen from north and south, and the horn that curves up from the ridge.
    const end = (u, h, d) => [GX + s * (half + d), h, GZ + u];
    pediment(out, end, 4, y + 0.2, 5.4, -0.2, 0.7, detail);
    const horn = (u, h, d) => [GX + s * u, h, GZ + d];
    sheet(
      out,
      'wall',
      horn,
      [
        [7.8, y + 4.2],
        [12, y + 4.2],
        [11.7, y + 5.35],
        [10.4, y + 4.85],
      ],
      -0.45,
      0.45,
      cream,
    );
    sheet(
      out,
      'wall',
      horn,
      [
        [11.2, y + 5],
        [12.2, y + 4.9],
        [12.75, y + 6.2],
        [12.1, y + 6.3],
      ],
      -0.35,
      0.35,
      creamLight,
    );
    const front = (u, h, d) => [GX + u, h, GZ + s * d];
    if (detail) pediment(out, front, 1.45, y + 0.1, 3.9, 2.4, 4.15, detail > 1 ? 1 : 0);
    if (detail)
      for (const t of [-1, 1]) {
        pediment(
          out,
          (u, h, d) => front(u + t * 7.6, h, d),
          1.25,
          y + 0.35,
          2.9,
          2.4,
          3.9,
          detail > 1 ? 1 : 0,
        );
        if (detail > 1)
          for (const u0 of [3.7, 5.3, 10])
            pediment(out, (u, h, d) => front(u + t * u0, h, d), 0.55, y + 0.35, 1.9, 2.4, 3.85, 0);
      }
  }
  if (detail)
    for (let i = -3; i <= 3; i++) {
      const x = GX + i * 2.5,
        h = y + 4.35;
      box(out, 'wall', [x - 0.4, h - 0.05, GZ - 0.4], [x + 0.4, h + 0.2, GZ + 0.4], cream);
      const sides = detail > 1 ? 8 : 4;
      if (detail > 1) tube(out, 'gold', [x, h + 0.2, GZ], [x, h + 0.55, GZ], 0.18, gold, sides);
      tube(out, 'gold', [x, h + 0.5, GZ], [x, h + 0.95, GZ], 0.42, gold, sides);
      if (detail > 1) tube(out, 'gold', [x, h + 1.05, GZ], [x, h + 1.3, GZ], 0.25, gold, sides);
      tube(out, 'gold', [x, h + 0.9, GZ], [x, h + 2.2, GZ], 0.09, gold, 4);
    }
}

/** White hall, stone porch, arched doorway and steps in front of the gopuram. */
function forecourt(out, detail) {
  const z = 98.2,
    y = 5.35;
  box(out, 'wall', [GX - 10, BASE, 92.9], [GX + 10, y, z], white);
  box(out, 'stone', [GX - 10.7, y, 92.9], [GX + 10.7, y + 0.28, z + 0.7], graniteDark);
  box(out, 'wall', [GX - 10.3, y + 0.26, 92.9], [GX + 10.3, y + 1.05, z + 0.3], creamLight);
  const wall = { p: (u, h, d) => [GX + u, h, z + d], n: [0, 0, 1] };
  for (const s of [-1, 1]) {
    for (const u of [5.35, 8.35])
      patch(out, 'timber', wall, s * u - 1, s * u + 1, 2.85, 4.2, 0.05, [0.05, 0.045, 0.045]);
    if (detail)
      for (const u of [4.05, 6.85, 9.8])
        relief(out, 'wall', wall, s * u - 0.16, s * u + 0.16, 0, y, 0.07, orange);
  }
  // Porch: two tall carved piers with a beam, lower aisles on both sides.
  const front = 100.2;
  for (const s of [-1, 1]) {
    const pier = (u, z0, half, top) => {
      block(out, 'stone', GX + s * u, z0, half * 2, half * 2, BASE, top, granite);
      if (detail) {
        block(out, 'stone', GX + s * u, z0, half * 2.7, half * 2.7, 0, 1, granite);
        block(out, 'stone', GX + s * u, z0, half * 2.7, half * 2.7, top - 0.9, top - 0.45, granite);
        block(out, 'stone', GX + s * u, z0, half * 3.2, half * 3.2, top - 0.35, top, granite);
      }
    };
    pier(2.3, front, 0.3, 7);
    pier(3.95, front - 0.3, 0.26, 5.3);
    box(
      out,
      'stone',
      [GX + s * 3.75 - 1.25, 5.3, 97.9],
      [GX + s * 3.75 + 1.25, 5.75, front + 0.35],
      granite,
    );
  }
  box(out, 'stone', [GX - 3, 7, 94], [GX + 3, 7.65, front + 0.5], granite);
  box(out, 'wall', [GX - 2.7, 7.6, 95.5], [GX + 2.7, 8.1, front + 0.35], creamLight);
  box(out, 'stone', [GX - 2.6, 5.4, 94], [GX + 2.6, 7.05, z + 0.4], graniteDark);
  pediment(out, (u, h, d) => [GX + u, h, front - 0.6 + d], 2.45, 8, 4.7, -0.4, 0.5, detail);
  // White dotted rim around the arched doorway.
  const arch = (r, d, color, slot, top) => {
    const spring = 2.5,
      n = detail > 1 ? 12 : 6;
    const points = [
      [-r, 0],
      [r, 0],
    ];
    for (let i = 0; i <= n; i++) {
      const a = (Math.PI * i) / n;
      points.push([r * Math.cos(a), spring + top * Math.sin(a)]);
    }
    face(
      out,
      slot,
      points.map(([u, h]) => wall.p(u, h, d)),
      wall.n,
      color,
    );
  };
  arch(2.05, 0.12, white, 'wall', 2.75);
  arch(1.5, 0.18, black, 'timber', 2.1);
  const steps = detail > 1 ? 14 : detail ? 5 : 2,
    rise = 2.8 / steps,
    run = 5.2 / steps;
  box(out, 'stone', [GX - 12.4, BASE, 92.9], [GX + 12.4, 0.06, 101], brownLight);
  for (let i = 0; i < steps; i++)
    box(
      out,
      'stone',
      [GX - 12.4, BASE, 100.9],
      [GX + 12.4, -rise * (i + 1) + 0.06, 101 + run * (i + 1)],
      brownLight,
    );
  if (detail > 1)
    for (const s of [-1, 1]) {
      // Tall oil lamps beside the porch.
      const x = GX + s * 5.9;
      tube(out, 'timber', [x, 0, 100.3], [x, 3.2, 100.3], 0.05, wood, 5);
      for (let k = 0; k < 7; k++)
        tube(
          out,
          'timber',
          [x, 0.5 + k * 0.38, 100.3],
          [x, 0.58 + k * 0.38, 100.3],
          0.38 - k * 0.03,
          wood,
          8,
        );
    }
}

/** Two-tier tiled gate house; `at(u, y, v)` turns it so that +v is the street side. */
function gate(out, at, g, detail) {
  const { half, depth, ridge = 8.2, hip = true, street = 0 } = g;
  const wallHalf = half - 1.35,
    d = depth / 2 - 1.1;
  const put = (slot, u0, u1, y0, y1, v0, v1, color) => {
    const [a, b] = [at(u0, y0, v0), at(u1, y1, v1)];
    box(
      out,
      slot,
      a.map((v, i) => Math.min(v, b[i])),
      a.map((v, i) => Math.max(v, b[i])),
      color,
    );
  };
  put('stone', -wallHalf - 0.2, wallHalf + 0.2, BASE + 1, 0.35, -d - 0.2, d + 0.2, granite);
  put('wall', -wallHalf, wallHalf, 0.3, 4.5, -d, d, white);
  put('timber', -wallHalf + 0.3, wallHalf - 0.3, 4.4, 5.8, -d + 0.3, d - 0.3, under);
  // Lower skirt roof on all four sides.
  const U = half,
    V = depth / 2,
    y = 3.85,
    top = 4.95,
    a = wallHalf - 0.15,
    b = d - 0.15;
  for (const s of [-1, 1]) {
    plate(
      out,
      [at(-U, y, s * V), at(U, y, s * V), at(a, top, s * b), at(-a, top, s * b)],
      tile,
      0.14,
      [1, 2, 3],
    );
    plate(
      out,
      [at(s * U, y, -V), at(s * U, y, V), at(s * a, top, b), at(s * a, top, -b)],
      tile,
      0.14,
      [1, 2, 3],
    );
  }
  const RV = V + 0.15,
    slope = (ridge - 5.6) / RV;
  if (hip)
    hipGable(
      out,
      at,
      {
        U: U + 0.15,
        V: RV,
        eave: 5.6,
        foot: ridge - 0.95,
        w: 0.95 / slope,
        ridge,
        F: U - (RV - 0.95 / slope) * 0.75,
      },
      oldTile,
    );
  else
    for (const s of [-1, 1]) {
      plate(
        out,
        [at(-U, 5.6, s * RV), at(U, 5.6, s * RV), at(U, ridge, 0), at(-U, ridge, 0)],
        oldTile,
        0.18,
        [2],
      );
      face(
        out,
        'timber',
        [
          at(s * (U - 0.5), 5.5, -RV + 0.3),
          at(s * (U - 0.5), 5.5, RV - 0.3),
          at(s * (U - 0.5), ridge - 0.2, 0),
        ],
        at(s, 0, 0).map((v, i) => v - at(0, 0, 0)[i]),
        wood,
      );
    }
  // Great gable over the door on the street side, and the little porch gable below it.
  const G = 2.4,
    peak = ridge - 0.35;
  gablet(
    out,
    at,
    { half: G, foot: 5.62, peak, v: RV - 0.35, back: (ridge - peak) / slope, over: 0.5, drop: 0.5 },
    oldTile,
  );
  if (!detail) return;
  const P = 2.25,
    out1 = V + 1.5;
  plate(
    out,
    [at(-P, 3.75, out1), at(P, 3.75, out1), at(0.75, 4.95, V - 0.3), at(-0.75, 4.95, V - 0.3)],
    tile,
    0.14,
    [1, 2, 3],
  );
  for (const s of [-1, 1])
    plate(
      out,
      [
        at(s * P, 3.75, out1),
        at(s * P, 3.75, V - 0.4),
        at(s * 0.75, 4.95, V - 0.4),
        at(s * 0.75, 4.95, V - 0.3),
      ],
      tile,
      0.14,
      [1, 2, 3],
    );
  gablet(
    out,
    at,
    { half: 0.95, foot: 4.85, peak: 6.05, v: V - 0.15, back: V - 1.4, over: 0.3 },
    tile,
    [0.2, 0.09, 0.05],
  );
  for (const s of [-1, 1]) {
    put('timber', s * 1.75 - 0.16, s * 1.75 + 0.16, BASE + 1, 3.75, out1 - 0.75, out1 - 0.43, wood);
    const wall = {
      p: (u, h, e) => at(u, h, s * (d + e)),
      n: at(0, 0, s).map((v, i) => v - at(0, 0, 0)[i]),
    };
    patch(out, 'timber', wall, -1.05, 1.05, 0.36, 3.4, 0.06, black);
    for (let u = 1.35; u < wallHalf + 0.1; u += (wallHalf - 1.5) / (g.posts ?? 2)) {
      for (const t of [-1, 1]) {
        relief(out, 'timber', wall, t * u - 0.17, t * u + 0.17, 0.36, 3.95, 0.16, wood);
        if (detail > 1)
          relief(out, 'timber', wall, t * u - 0.42, t * u + 0.42, 3.4, 3.7, 0.2, wood);
      }
    }
  }
  if (street < 0) {
    const n = detail > 1 ? 8 : 3;
    for (let i = 0; i < n; i++)
      put(
        'stone',
        -2.6,
        2.6,
        BASE + 1,
        0.3 + (street * (i + 1)) / n,
        d,
        d + 1.2 + (2.8 * (i + 1)) / n,
        granite,
      );
  }
}

/** Long corridor around the courtyard: tiled ranges on stone pillars. */
function corridor(out, detail) {
  const ranges = [
    // mapped outer and inner lines: x −55.4 to 44.4 and −46.2 to 36.3, z −56.3 to 74.7
    [-55.4, 44.4, -56.3, -46.8, 'x'],
    [-55.4, 44.4, 65.6, 74.7, 'x'],
    [-55.4, -46.2, -56.3, 74.7, 'z'],
    [36.3, 44.4, -56.3, 74.7, 'z'],
  ];
  const eave = 3.7,
    top = 5.7;
  const outer = [-55.9, 44.9, -56.8, 75.2],
    inner = [-45.7, 35.8, -46.3, 65.1],
    middle = [-50.8, 40.35, -51.55, 70.15];
  const corner = (r, i, y) =>
    [
      [r[0], y, r[2]],
      [r[1], y, r[2]],
      [r[1], y, r[3]],
      [r[0], y, r[3]],
    ][i % 4];
  for (let i = 0; i < 4; i++) {
    for (const r of [outer, inner])
      plate(
        out,
        [
          corner(r, i, eave),
          corner(r, i + 1, eave),
          corner(middle, i + 1, top),
          corner(middle, i, top),
        ],
        oldTile,
        0.2,
        [1, 2, 3],
      );
  }
  if (!detail) {
    box(out, 'stone', [-55.4, BASE + 1.6, -56.3], [44.4, 3.7, -47.6], graniteDark);
    box(out, 'stone', [-55.4, BASE + 1.6, 66.4], [44.4, 3.7, 74.7], graniteDark);
    box(out, 'stone', [-55.4, BASE + 1.6, -47.7], [-47, 3.7, 66.5], graniteDark);
    box(out, 'stone', [37.1, BASE + 1.6, -47.7], [44.4, 3.7, 66.5], graniteDark);
    return;
  }
  // Raised floor, outer wall and inner pillars.
  for (const [x0, x1, z0, z1, axis] of ranges)
    if (axis === 'x') box(out, 'stone', [x0, BASE + 1.6, z0], [x1, 0.75, z1], granite);
    else box(out, 'stone', [x0, BASE + 1.6, -46.85], [x1, 0.75, 65.65], granite);
  box(out, 'stone', [-55.4, 0.7, -56.3], [44.4, 3.7, -55.6], granite);
  box(out, 'stone', [-55.4, 0.7, 74], [44.4, 3.7, 74.7], granite);
  box(out, 'stone', [-55.4, 0.7, -55.7], [-54.7, 3.7, 74.1], granite);
  box(out, 'stone', [43.7, 0.7, -55.7], [44.4, 3.7, 74.1], granite);
  const step = detail > 1 ? 4.35 : detail ? 16 : 0;
  if (step) {
    const post = (x, z) =>
      box(out, 'stone', [x - 0.24, 0.7, z - 0.24], [x + 0.24, eave - 0.05, z + 0.24], granite);
    for (let x = -46.3; x <= 36.6; x += step) {
      post(x, -46.95);
      post(x, 65.75);
    }
    for (let z = -46.9 + step; z < 65; z += step) {
      post(-46.35, z);
      post(36.45, z);
    }
  }
  // Mapped arms to the four gates.
  const arms = [
    [44.4, 63.2, -3.9, 3.7],
    [-73, -55.4, -5.3, 1.4],
    [-8.3, -0.3, -65.2, -56.3],
    [-14, 5, 74.7, 78.8],
  ];
  for (const a of arms) range(out, a, { wall: 3.7, ridge: 5.9, over: 0.3, stone: true });
}

/** Shrines inside: mapped outlines, generic looks. */
function sanctum(out, detail) {
  // Four-sided inner hall around the sanctum court.
  const outer = [-26.4, 17.3, -20.4, 48.1],
    inner = [-15.6, 7, -7.9, 35],
    ridge = [-21, 12.15, -14.15, 41.55];
  const corner = (r, i, y) =>
    [
      [r[0], y, r[2]],
      [r[1], y, r[2]],
      [r[1], y, r[3]],
      [r[0], y, r[3]],
    ][i % 4];
  for (let i = 0; i < 4; i++)
    for (const r of [outer, inner])
      plate(
        out,
        [
          corner(r, i, 3.3),
          corner(r, i + 1, 3.3),
          corner(ridge, i + 1, 6.4),
          corner(ridge, i, 6.4),
        ],
        oldTile,
        0.2,
        [1, 2, 3],
      );
  box(out, 'wall', [-25.7, BASE + 1.6, -19.7], [16.6, 3.4, -8.6], white);
  box(out, 'wall', [-25.7, BASE + 1.6, 35.7], [16.6, 3.4, 47.4], white);
  box(out, 'wall', [-25.7, BASE + 1.6, -8.7], [-16.3, 3.4, 35.8], white);
  box(out, 'wall', [7.7, BASE + 1.6, -8.7], [16.6, 3.4, 35.8], white);
  range(out, [-9.8, -0.8, 47.3, 54.7], { wall: 3.6, ridge: 6.2, over: 0.5 });
  // Sanctum: two roof tiers under one ridge along the reclining image (north to south).
  box(out, 'stone', [-15.4, BASE + 1.6, -2.6], [3.1, 5, 10.4], granite);
  plate(
    out,
    [
      [-16.6, 4.6, 11.6],
      [4.3, 4.6, 11.6],
      [1.2, 7, 8.5],
      [-13.5, 7, 8.5],
    ],
    tile,
    0.2,
    [1, 2, 3],
  );
  plate(
    out,
    [
      [-16.6, 4.6, -3.8],
      [4.3, 4.6, -3.8],
      [1.2, 7, -0.7],
      [-13.5, 7, -0.7],
    ],
    tile,
    0.2,
    [1, 2, 3],
  );
  plate(
    out,
    [
      [-16.6, 4.6, -3.8],
      [-16.6, 4.6, 11.6],
      [-13.5, 7, 8.5],
      [-13.5, 7, -0.7],
    ],
    tile,
    0.2,
    [1, 2, 3],
  );
  plate(
    out,
    [
      [4.3, 4.6, -3.8],
      [4.3, 4.6, 11.6],
      [1.2, 7, 8.5],
      [1.2, 7, -0.7],
    ],
    tile,
    0.2,
    [1, 2, 3],
  );
  box(out, 'timber', [-13.4, 4.9, -0.6], [1.1, 8.2, 8.4], under);
  hipGable(
    out,
    frame('x', -6.15, 3.9),
    { U: 8.7, V: 6, eave: 7.8, foot: 11, w: 1.9, ridge: 12.6, F: 4.7 },
    tile,
  );
  for (const s of detail ? [-1, 0, 1] : [])
    tube(out, 'gold', [-6.15 + s * 4.6, 12.5, 3.9], [-6.15 + s * 4.6, 13.6, 3.9], 0.14, gold, 5);
  // Single stone mandapam in front of the sanctum, and the pillared hall by the east walk.
  range(out, [-10.5, -0.8, 14.4, 27.2], {
    wall: 3.6,
    ridge: 6.6,
    over: 0.6,
    stone: true,
    color: tile,
  });
  box(out, 'stone', [-46.2, BASE + 1.6, 51], [-10.8, 1, 65.5], granite);
  box(out, 'stone', [-46.4, 4.6, 50.8], [-10.6, 5.4, 65.7], granite);
  const step = detail > 1 ? 4.3 : 8.6;
  if (detail)
    for (let x = -45.4; x < -11; x += step)
      for (const z of detail > 1 ? [51.8, 56, 60.5, 64.7] : [51.8, 64.7])
        box(out, 'stone', [x - 0.35, 0.95, z - 0.35], [x + 0.35, 4.65, z + 0.35], granite);
  else box(out, 'stone', [-45.6, 0.9, 51.6], [-11.4, 4.7, 64.9], graniteDark);
  // Gold-clad flag mast, 80 feet high by the published figure.
  block(out, 'stone', -5.2, 60, 2.6, 2.6, BASE + 1.6, 1.3, granite);
  tube(
    out,
    'gold',
    [-5.2, 1.3, 60],
    [-5.2, 24.4, 60],
    detail ? 0.24 : 0.3,
    gold,
    detail > 1 ? 8 : 4,
  );
  if (detail > 1) {
    for (let y = 3; y < 22; y += 2.4)
      tube(out, 'gold', [-5.2, y, 60], [-5.2, y + 0.14, 60], 0.32, gold, 8);
    box(out, 'gold', [-5.3, 23, 60], [-5.1, 23.3, 61.7], gold);
  }
  // Krishna shrine in the northwest court and the other mapped buildings.
  range(out, [6.4, 34.8, -45.8, -35.4], { wall: 3.2, ridge: 6.2 });
  range(out, [17.5, 26.2, -36.2, -26], { wall: 3.2, ridge: 6 });
  range(out, [-38.3, -29.8, 1.8, 36], { wall: 3.3, ridge: 6.3 });
  range(out, [47.5, 58.35, 5.5, 49.1], { wall: 3.8, ridge: 7.6 });
  range(out, [-76.2, -55.95, 28, 48.3], { wall: 4, ridge: 9 });
  if (!detail) return;
  range(out, [47.6, 55.5, -56, -47.1], { wall: 3, ridge: 5.6 });
  range(out, [-71.1, -62.8, 1.8, 16.7], { wall: 3.2, ridge: 5.9 });
  range(out, [-65.1, -57.3, 65.1, 72.9], { wall: 3, ridge: 5.6 });
  range(out, [-53.9, -46.05, -67.2, -58.65], { wall: 3, ridge: 5.6 });
}

/** Stone wall of the precinct with the ranges that stand against it. */
function precinct(out, detail) {
  const floor = (a, b) => box(out, 'ground', [a[0], BASE, a[1]], [b[0], 0, b[1]], sand);
  floor([-79.4, -74.3], [69.6, 78.9]);
  floor([-78.1, 78.8], [-20.7, 94]);
  floor([12.6, 78.8], [70, 91]);
  const wall = (x0, x1, z0, z1) => {
    box(out, 'stone', [x0, BASE, z0], [x1, 4.1, z1], brownLight);
    if (detail)
      box(out, 'stone', [x0 - 0.15, 4.05, z0 - 0.15], [x1 + 0.15, 4.4, z1 + 0.15], graniteDark);
  };
  wall(-79.4, -78, -74.3, -7.2);
  wall(-79.4, -78, 3.1, 94.4);
  wall(-78.05, -12.4, -74.3, -72.9);
  wall(3.6, 63, -74.3, -72.9);
  const high = { wall: 4.1, ridge: 7.4, over: 0.45, stone: true };
  range(out, [62.7, 69.5, -72.7, -5], high);
  range(out, [59.4, 69.9, 6.6, 82.4], { ...high, ridge: 8.4 });
  range(out, [13.2, 69.9, 82.2, 91], { ...high, ridge: 8 });
  range(out, [-77.4, -21.4, 87.5, 94.2], high);
  range(out, [-77.7, -71.3, 52.8, 74.2], { ...high, ridge: 7 });
  range(out, [-77.5, -68.1, -67.5, -15.4], { ...high, ridge: 7.6 });
}

function temple(out, detail) {
  sheets = detail < 2;
  far = !detail;
  precinct(out, detail);
  corridor(out, detail);
  sanctum(out, detail);
  sheets = !detail;
  // North, south and west gates; the photographs show them from the street.
  gate(out, (u, y, v) => [67.2 + v, y, 0.8 - u], { half: 6.45, depth: 9.4, street: -1.5 }, detail);
  gate(out, (u, y, v) => [-77.4 - v, y, -2 + u], { half: 6.4, depth: 8.6 }, detail);
  gate(
    out,
    (u, y, v) => [-4.4 - u, y, -71.1 - v],
    { half: 9.2, depth: 11, ridge: 9.4, hip: false, posts: 4 },
    detail,
  );
  forecourt(out, detail);
  sheets = detail < 2;
  gopuram(out, detail);
}

const over = ['ground', 'stone', 'wall', 'roof', 'timber', 'gold'];
const level = (detail, maxTriangles) =>
  layered(
    outward((out) => temple(out, detail), { maxTriangles }),
    { over },
  );
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildMaster = level(2, 16000);
