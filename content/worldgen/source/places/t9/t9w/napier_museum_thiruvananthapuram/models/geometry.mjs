/**
 * Napier Museum in Thiruvananthapuram (Robert Chisholm, 1880) from open photographs of 2013 and
 * 2025: a tall hall between four corner towers, a windowed bay on each long side, tiled hip-gable
 * roofs in several tiers, low galleries and two end pavilions with oriels, all in patterned
 * red, pink and slate-blue brick with pale stone trim.
 *
 * Meters. +X runs along the garden front, +Z faces the fountain. The origin is the middle of the
 * mapped outline at terrace level. The rear repeats the photographed front.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'brick', slot: 'wall', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.86, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.84, metallic: 0 },
  timber: { graph: 'wood_plain', slot: 'trim', roughness: 0.78, metallic: 0 },
  glass: { graph: 'metal_painted', slot: 'trim', roughness: 0.32, metallic: 0 },
};

const brick = [0.48, 0.095, 0.062],
  pink = [0.72, 0.29, 0.23],
  stone = [0.6, 0.5, 0.39],
  white = [0.76, 0.72, 0.64],
  slate = [0.07, 0.08, 0.13],
  wood = [0.045, 0.026, 0.018],
  screen = [0.17, 0.05, 0.03],
  pane = [0.035, 0.042, 0.05],
  tile = [0.25, 0.115, 0.062],
  mossy = [0.215, 0.125, 0.058],
  under = [0.05, 0.03, 0.022];

const BASE = -3.4;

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

/** The same parts again on the other side: a reflection in x, z or both. */
function mirrored(out, sx, sz) {
  const flip = sx * sz < 0;
  const at = (p) => [p[0] * sx, p[1], p[2] * sz];
  return {
    addConvexPolygon(slot, ref, ring, normal, uv, color) {
      const points = ring.map(at);
      out.addConvexPolygon(slot, ref, flip ? points.reverse() : points, at(normal), uv, color);
    },
    addQuad(slot, ref, ring, normal, uv, color) {
      const points = ring.map(at);
      if (flip) points.reverse();
      out.addQuad(slot, ref, points, at(normal), flip ? uv.toReversed() : uv, color);
    },
  };
}
const both = (out) => [out, mirrored(out, 1, -1)];
const ends = (out) => [out, mirrored(out, -1, 1)];
const corners = (out) => both(out).flatMap(ends);

/** The far level draws roofs as single sheets. */
let sheets = false;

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

/** Maps along/up/across to world coordinates for a ridge along x or along z. */
const frame = (axis, cx, cz) =>
  axis === 'x' ? (u, y, v) => [cx + u, y, cz + v] : (u, y, v) => [cx + v, y, cz + u];

/** Kerala roof: hipped below, with a small open gable at each end of the ridge. */
function hipGable(out, at, r, color, finials) {
  const { U, V, eave, foot, w, ridge, F, over = 0.35 } = r;
  for (const s of [-1, 1]) {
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
    const front = at(s, 0, 0).map((v, i) => v - at(0, 0, 0)[i]);
    face(
      out,
      'timber',
      [at(s * F, foot - 0.17, -w), at(s * F, foot - 0.17, w), at(s * F, ridge - 0.19, 0)],
      front,
      wood,
    );
    if (finials)
      tube(
        out,
        'timber',
        at(s * (F + over - 0.06), ridge - 0.05, 0),
        at(s * (F + over - 0.06), ridge + 0.55, 0),
        0.05,
        wood,
        3,
      );
  }
}

/** Small gable standing on a slope that falls toward +v; `back` is where its ridge meets it. */
function gablet(out, at, g, color, finials) {
  const { u = 0, half, foot, peak, v, back, over = 0.35, fill = wood } = g;
  for (const s of [-1, 1])
    plate(
      out,
      [
        at(u, peak, back),
        at(u, peak, v + over),
        at(u + s * half, foot, v + over * 0.6),
        at(u + s * half, foot, v - 0.15),
      ],
      color,
      0.16,
      [0, 3],
    );
  const toward = at(0, 0, 1).map((q, i) => q - at(0, 0, 0)[i]);
  face(
    out,
    'timber',
    [at(u - half, foot - 0.25, v), at(u + half, foot - 0.25, v), at(u, peak - 0.17, v)],
    toward,
    fill,
  );
  if (finials)
    tube(out, 'timber', at(u, peak - 0.05, v + over), at(u, peak + 0.5, v + over), 0.05, wood, 3);
}

/** A vertical wall plane: `p(u, y, d)` lies `d` in front of it. */
const front = (z) => ({ p: (u, y, d) => [u, y, z + d], n: [0, 0, 1] });
const side = (x) => ({ p: (u, y, d) => [x + d, y, u], n: [1, 0, 0] });
const inner = (x) => ({ p: (u, y, d) => [x - d, y, u], n: [-1, 0, 0] });

function patch(out, slot, wall, u0, u1, y0, y1, d, color) {
  face(
    out,
    slot,
    [wall.p(u0, y0, d), wall.p(u1, y0, d), wall.p(u1, y1, d), wall.p(u0, y1, d)],
    wall.n,
    color,
  );
}
function slab(out, slot, wall, u0, u1, y0, y1, d, color) {
  const a = wall.p(u0, y0, -0.05),
    b = wall.p(u1, y1, d);
  box(
    out,
    slot,
    a.map((v, i) => Math.min(v, b[i])),
    a.map((v, i) => Math.max(v, b[i])),
    color,
  );
}
function diamond(out, wall, u, y, r, d, color = slate) {
  const ring = [
    [u - r * 0.82, y],
    [u, y - r],
    [u + r * 0.82, y],
    [u, y + r],
  ];
  face(
    out,
    'wall',
    ring.map(([a, b]) => wall.p(a, b, d)),
    wall.n,
    color,
  );
}
/** Pink panel in the red brick with a row of slate diamonds. */
function panel(out, wall, u0, u1, y0, y1, count, detail) {
  patch(out, 'wall', wall, u0, u1, y0, y1, 0.04, pink);
  if (detail < 2) return;
  const r = Math.min((y1 - y0) * 0.38, ((u1 - u0) / count) * 0.5, 0.3);
  for (let i = 0; i < count; i++)
    diamond(out, wall, u0 + ((i + 0.5) * (u1 - u0)) / count, (y0 + y1) / 2, r, 0.08);
}
/** Dark window with a cusped ogee head. */
function lancet(out, wall, u, half, y0, y1, d, detail, slot = 'glass', color = pane) {
  const s = Math.min(1.25, (y1 - y0) * 0.4),
    y = (k) => y1 - s * k,
    ring = (points) =>
      face(
        out,
        slot,
        points.map(([a, b]) => wall.p(u + a, b, d)),
        wall.n,
        color,
      );
  if (detail < 2) {
    ring([
      [-half, y0],
      [half, y0],
      [half, y(0.55)],
      [0, y1],
      [-half, y(0.55)],
    ]);
    return;
  }
  const a = half * 0.86,
    b = half * 1.14,
    c = half * 0.66;
  ring([
    [-a, y0],
    [a, y0],
    [a, y(0.95)],
    [-a, y(0.95)],
  ]);
  ring([
    [-a, y(0.95)],
    [a, y(0.95)],
    [b, y(0.75)],
    [c, y(0.55)],
    [-c, y(0.55)],
    [-b, y(0.75)],
  ]);
  ring([
    [-c, y(0.55)],
    [c, y(0.55)],
    [c * 0.9, y(0.35)],
    [0, y1],
    [-c * 0.9, y(0.35)],
  ]);
}

/** Row of brackets that carry an eave. */
function brackets(out, wall, from, to, step, low, high, reach) {
  const count = Math.max(1, Math.round((to - from) / step));
  for (let i = 0; i <= count; i++) {
    const u = from + ((to - from) * i) / count;
    tube(out, 'timber', wall.p(u, low, 0), wall.p(u, high, reach), 0.07, wood, 4);
  }
}

const BAY = 7.4,
  FACE = 13.4;

/** The windowed bay in the middle of each long side. */
function bay(out, detail) {
  const wall = front(FACE);
  box(out, 'wall', [-BAY, BASE, 9], [BAY, 9.3, FACE], brick);
  box(out, 'stone', [-BAY - 0.3, 9.22, 9.6], [BAY + 0.3, 9.72, FACE + 0.3], white);
  box(out, 'timber', [-BAY + 0.2, 9.7, 9.6], [BAY - 0.2, 12, FACE - 0.2], under);
  slab(out, 'stone', wall, -4.95, 4.95, 4.72, 9, 0.12, stone);
  if (!detail) patch(out, 'glass', wall, -4.4, 4.4, 5.08, 8.3, 0.16, pane);
  for (let i = detail ? -3 : 9; i <= 3; i++) {
    lancet(out, wall, i * 1.35, 0.44, 5.08, 8.6, 0.16, detail);
    if (detail > 1 && i < 3)
      slab(out, 'stone', wall, i * 1.35 + 0.6, i * 1.35 + 0.75, 5.05, 7.75, 0.24, stone);
  }
  if (detail > 1) slab(out, 'stone', wall, -5.05, 5.05, 4.68, 4.98, 0.24, stone);
  const rows = [
    [8.52, 9.02, 4],
    [7.12, 8.06, 1],
    [5.74, 6.68, 2],
    [4.78, 5.3, 4],
  ];
  for (const s of [-1, 1]) {
    if (detail) {
      slab(
        out,
        'stone',
        wall,
        s * (BAY - 0.24) - 0.24,
        s * (BAY - 0.24) + 0.24,
        0,
        9.22,
        0.07,
        stone,
      );
      for (const [a, b, n] of rows)
        panel(out, wall, s * 6.02 - 0.86, s * 6.02 + 0.86, a, b, n, detail);
      for (const y of [8.29, 6.9, 5.52])
        slab(out, 'stone', wall, s * 6.05 - 1.1, s * 6.05 + 1.1, y - 0.13, y + 0.13, 0.06, stone);
    }
    // Ground floor: paired openings with white pierced screens, pink panels and end columns.
    if (detail) {
      slab(out, 'stone', wall, s * 4.12 - 0.92, s * 4.12 + 0.92, 1.35, 3.75, 0.1, stone);
      for (const k of [-0.38, 0.38])
        lancet(out, wall, s * 4.12 + k, 0.29, 1.6, 3.55, 0.14, detail, 'stone', [0.5, 0.5, 0.48]);
      for (const [a, b] of [
        [2.95, 3.6],
        [1.95, 2.7],
        [1.02, 1.7],
      ]) {
        panel(out, wall, s * 6 - 0.86, s * 6 + 0.86, a, b, 1, detail);
        panel(out, wall, s * 2.45 - 0.5, s * 2.45 + 0.5, a, b, 1, detail);
      }
      tube(
        out,
        'stone',
        [s * 7.9, BASE, 14.7],
        [s * 7.9, 4, 14.7],
        0.16,
        stone,
        detail > 1 ? 8 : 4,
      );
      const flank = side(BAY);
      const o = s > 0 ? out : mirrored(out, -1, 1);
      for (const [a, b, n] of rows) panel(o, flank, 10.15, 13.05, a, b, n > 2 ? 6 : 4, detail);
      for (const y of [8.29, 6.9, 5.52])
        slab(o, 'stone', flank, 10, 13.4, y - 0.13, y + 0.13, 0.06, stone);
      slab(o, 'stone', flank, 12.95, 13.42, 0, 9.22, 0.06, stone);
      if (detail > 1) brackets(o, side(BAY - 0.2), 10.4, 13.2, 1.4, 9.75, 10.62, 1.15);
    }
  }
  if (detail) {
    slab(out, 'stone', wall, -1.6, 1.6, 0, 3.75, 0.12, stone);
    patch(out, 'glass', wall, -1.05, 1.05, 0.6, 3.3, 0.17, [0.025, 0.028, 0.035]);
    box(out, 'stone', [-1.9, BASE, FACE], [1.9, 0.6, FACE + 0.6], stone);
    box(out, 'stone', [-2.1, BASE, FACE + 0.6], [2.1, 0.3, FACE + 1.1], stone);
  }
  if (detail > 1) {
    for (let i = 0; i < 13; i++) {
      const u = -7 + i * 1.1667;
      if (Math.abs(u) > 1.8) diamond(out, wall, u, 0.62, 0.24, 0.05);
    }
    brackets(out, front(FACE - 0.2), -7, 7, 1.4, 9.75, 10.62, 1.25);
  }
  // Skirt roof over the ground floor.
  const top = 4.66,
    eave = 3.86,
    reach = 8.45,
    z = 15.2;
  plate(
    out,
    [
      [-reach, eave, z],
      [reach, eave, z],
      [BAY - 0.05, top, FACE - 0.02],
      [-BAY + 0.05, top, FACE - 0.02],
    ],
    tile,
    0.12,
    [1, 2, 3],
  );
  for (const o of ends(out))
    plate(
      o,
      [
        [reach, eave, z],
        [reach, eave, 9.9],
        [BAY - 0.05, top, 9.9],
        [BAY - 0.05, top, FACE - 0.02],
      ],
      tile,
      0.12,
      [1, 2, 3],
    );
  if (detail)
    for (const s of [-1, 1])
      plate(
        out,
        [
          [0, 4.68, FACE],
          [0, 4.68, z + 0.35],
          [s * 2.3, 3.96, z + 0.35],
          [s * 2.3, 3.96, z - 0.2],
        ],
        tile,
        0.14,
        [0, 3],
      );
  // Main bay roof with its great gable.
  const X = 8.5,
    Z = 14.9;
  plate(
    out,
    [
      [-X, 10.7, Z],
      [X, 10.7, Z],
      [4.4, 15.4, 11],
      [-4.4, 15.4, 11],
    ],
    tile,
    0.18,
    [1, 2, 3],
  );
  for (const o of ends(out))
    plate(
      o,
      [
        [X, 10.7, Z],
        [X, 10.7, 6.4],
        [4.4, 15.4, 6.4],
        [4.4, 15.4, 11],
      ],
      tile,
      0.18,
      [1, 2, 3],
    );
  for (const s of [-1, 1])
    plate(
      out,
      [
        [0, 14.7, 11.55],
        [0, 14.7, 15.5],
        [s * 3.65, 10.15, 15.35],
        [s * 3.21, 10.7, 14.87],
      ],
      tile,
      0.2,
      [0, 3],
    );
  box(out, 'timber', [-2.6, 9.72, 13], [2.6, 11.55, 14.35], screen);
  face(
    out,
    'timber',
    [
      [-2.55, 11.5, 14.3],
      [2.55, 11.5, 14.3],
      [0, 14.55, 14.3],
    ],
    [0, 0, 1],
    [0.09, 0.034, 0.022],
  );
  if (detail > 1) {
    const board = front(14.35);
    for (let i = 0; i <= 6; i++)
      slab(
        out,
        'timber',
        board,
        -2.55 + i * 0.85 - 0.04,
        -2.55 + i * 0.85 + 0.04,
        9.76,
        11.5,
        0.06,
        wood,
      );
    for (const y of [10.35, 10.95, 11.5])
      slab(out, 'timber', board, -2.6, 2.6, y - 0.04, y + 0.04, 0.09, wood);
    slab(out, 'timber', front(14.3), -1.35, 1.35, 12.85, 12.95, 0.08, wood);
    tube(out, 'timber', [0, 14.6, 15.4], [0, 15.25, 15.4], 0.06, wood, 3);
  }
}

const T0 = 6.1,
  T1 = 9.9,
  TZ0 = 6.2,
  TZ1 = 10;

/** One corner tower of the hall, at +x and +z. */
function tower(out, detail) {
  const cx = (T0 + T1) / 2,
    cz = (TZ0 + TZ1) / 2;
  box(out, 'wall', [T0, BASE, TZ0], [T1, 13.4, TZ1], brick);
  box(out, 'stone', [T0 - 0.1, 13.35, TZ0 - 0.1], [T1 + 0.1, 13.75, TZ1 + 0.1], white);
  box(out, 'stone', [T0, 13.7, TZ0], [T1, 17.25, TZ1], stone);
  box(out, 'timber', [T0 + 0.1, 17.2, TZ0 + 0.1], [T1 - 0.1, 18.25, TZ1 - 0.1], under);
  const faces = [
    [front(TZ1), cx],
    [side(T1), cz],
    [{ p: (u, y, d) => [u, y, TZ0 - d], n: [0, 0, -1] }, cx],
    [inner(T0), cz],
  ];
  faces.forEach(([wall, c], k) => {
    if (!detail && k > 1) return;
    if (detail) {
      for (const s of [-1, 1]) {
        patch(out, 'wall', wall, c + s * 1.17 - 0.24, c + s * 1.17 + 0.24, 14, 16.6, 0.04, brick);
        if (detail > 1)
          for (const y of [14.35, 15.3, 16.2])
            patch(
              out,
              'wall',
              wall,
              c + s * 1.17 - 0.24,
              c + s * 1.17 + 0.24,
              y - 0.2,
              y + 0.2,
              0.08,
              pink,
            );
      }
      slab(out, 'stone', wall, c - 0.8, c + 0.8, 13.7, 17.5, 0.1, white);
    }
    lancet(out, wall, c, 0.42, 14, 17.15, 0.14, detail, 'timber', [0.07, 0.03, 0.025]);
    if (detail > 1) {
      slab(out, 'stone', wall, c - 0.5, c + 0.5, 14.85, 15.02, 0.2, white);
      brackets(out, wall, c - 1.5, c + 1.5, 1.5, 17.1, 17.65, 0.72);
    }
    if (k > 1 || !detail) return;
    // Outer shaft: stone corner, bands, paired window and patterned panels.
    slab(out, 'stone', wall, (k ? TZ1 : T1) - 0.42, (k ? TZ1 : T1) + 0.06, 0, 13.4, 0.06, stone);
    for (const y of k ? [11.95, 8.29, 5.52] : [11.95, 8.29, 6.9, 5.52, 4.2])
      slab(out, 'stone', wall, c - 1.9, c + 1.5, y - 0.11, y + 0.11, 0.045, stone);
    const w = k ? [c - 0.1, 9.9] : [c + 0.55, 7.05];
    slab(out, 'stone', wall, w[0] - 0.7, w[0] + 0.7, w[1], w[1] + 1.4, 0.1, stone);
    for (const s of [-1, 1])
      patch(
        out,
        'glass',
        wall,
        w[0] + s * 0.28 - 0.2,
        w[0] + s * 0.28 + 0.2,
        w[1] + 0.2,
        w[1] + 1.2,
        0.14,
        pane,
      );
    for (const [a, b] of [
      [12.3, 13.1],
      [10.3, 11.3],
      [5.9, 6.6],
      [4.5, 5.2],
      [2.7, 3.6],
      [1.3, 2.2],
    ]) {
      if (k && (a === 10.3 || a === 4.5)) continue;
      panel(out, wall, c - 1.35, c + 1.25, a, b, 3, detail);
    }
  });
  const roof = { U: 2.8, V: 2.8, eave: 17.7, foot: 19.25, w: 1.05, ridge: 20.4, F: 1.9, over: 0.4 };
  hipGable(out, frame('x', cx, cz), roof, tile, detail > 1);
  if (detail)
    for (const s of [-1, 1])
      gablet(
        out,
        (u, y, v) => [cx + u, y, cz + s * v],
        { half: 1.05, foot: 17.95, peak: 19.3, v: 2.45, back: 0.95, over: 0.3 },
        tile,
        detail > 1,
      );
}

/** Hall between the towers: aisle, clerestory and the long top roof. */
function hall(out, detail) {
  box(out, 'wall', [-9.5, BASE, -6.3], [9.5, 11, 6.3], brick);
  box(out, 'wall', [-6.6, 10.9, -6.3], [6.6, 14.1, 6.3], brick);
  box(out, 'timber', [-6.55, 14.05, -6.3], [6.55, 15.2, 6.3], under);
  box(out, 'wall', [-4.6, 11, -11.1], [4.6, 15.9, 11.1], brick);
  box(out, 'timber', [-4.55, 15.85, -11.05], [4.55, 16.85, 11.05], under);
  const slope = 0.69,
    roof = { U: 12, V: 5.1, eave: 16.46, foot: 18.6, w: 2, ridge: 21, F: 9.6, over: 0.5 };
  hipGable(out, frame('z', 0, 0), roof, mossy, detail > 1);
  for (const o of ends(out)) {
    plate(
      o,
      [
        [5.1, 16.46, -6.15],
        [5.1, 16.46, 6.15],
        [7.6, 16.46 - 2.5 * slope, 6.15],
        [7.6, 16.46 - 2.5 * slope, -6.15],
      ],
      mossy,
      0.18,
      [0],
    );
    gablet(
      o,
      (u, y, v) => [v, y, u],
      { half: 1.75, foot: 16, peak: 18.55, v: 5.75, back: 2.05, over: 0.7 },
      mossy,
      detail > 1,
    );
    plate(
      o,
      [
        [6.55, 13.1, -6.15],
        [6.55, 13.1, 6.15],
        [10.5, 10.7, 6.15],
        [10.5, 10.7, -6.15],
      ],
      tile,
      0.18,
      [0],
    );
    if (detail) {
      const wall = side(6.6);
      for (let i = 0; i < (detail > 1 ? 9 : 5); i++) {
        const u = -5.4 + (i * 10.8) / (detail > 1 ? 8 : 4);
        slab(o, 'timber', wall, u - 0.08, u + 0.08, 14.05, 15, 0.06, screen);
      }
    }
  }
  if (detail > 1)
    for (const o of both(out)) {
      const wall = front(11.05);
      for (let i = 0; i < 8; i++)
        slab(
          o,
          'timber',
          wall,
          -4.2 + i * 1.2 - 0.07,
          -4.2 + i * 1.2 + 0.07,
          15.9,
          16.6,
          0.07,
          screen,
        );
      brackets(o, wall, -4.4, 4.4, 1.76, 15.8, 16.32, 0.85);
    }
}

/** Low gallery between the hall and the pavilion at +x. */
function gallery(out, detail) {
  const a = 9.6,
    b = 21.2;
  box(out, 'wall', [a, BASE, -8.3], [b, 4.2, 8.3], brick);
  box(out, 'timber', [a, 4.2, -8.15], [b, 6.6, 8.15], under);
  const pitch = 5.8 / 9.35;
  for (const o of both(out)) {
    box(o, 'stone', [a, 4.15, 8], [b, 4.42, 8.45], white);
    plate(
      o,
      [
        [a, 6.1, 9.35],
        [22.2, 6.1, 9.35],
        [22.2, 11.9, 0],
        [a, 11.9, 0],
      ],
      tile,
      0.18,
      [1, 2, 3],
    );
    gablet(
      o,
      (u, y, v) => [14 + u, y, v],
      { half: 1.5, foot: 9.45, peak: 12.05, v: 9.35 - 3.3 / pitch, back: -0.1, over: 0.45 },
      tile,
      detail > 1,
    );
    plate(
      o,
      [
        [a, 2.85, 10.05],
        [b, 2.85, 10.05],
        [b, 4.12, 8.25],
        [a, 4.12, 8.25],
      ],
      tile,
      0.14,
      [1, 2, 3],
    );
    if (!detail) continue;
    box(o, 'wall', [a, BASE, 9.5], [b, 0.75, 9.8], brick);
    box(o, 'stone', [a, BASE, 8.2], [b, 0.1, 9.6], stone);
    const wall = front(8.15);
    const count = detail > 1 ? 12 : 5;
    for (let i = 0; i < count; i++) {
      const u = a + 0.9 + (i * (b - a - 1.6)) / (count - 1);
      patch(o, 'glass', wall, u - 0.32, u + 0.32, 4.7, 5.95, 0.05, pane);
    }
    for (let i = 0; i < 4; i++)
      box(
        o,
        'stone',
        [11.2 + i * 2.8 - 0.15, 0.7, 9.5],
        [11.2 + i * 2.8 + 0.15, 2.92, 9.76],
        stone,
      );
    panel(o, front(9.8), a + 0.6, b - 0.4, 0.1, 0.6, 12, detail);
    panel(o, front(8.3), a + 0.6, b - 0.4, 1.3, 2.1, 8, detail);
  }
}

const P0 = 20.9,
  P1 = 31.4,
  PC = (P0 + P1) / 2;

/** End pavilion at +x: patterned ground floor, glazed upper floor, oriel and a steep roof. */
function pavilion(out, detail) {
  box(out, 'wall', [P0, BASE, -10], [P1, 4.9, 10], brick);
  box(out, 'stone', [P0 - 0.22, 4.86, -10.22], [P1 + 0.22, 5.34, 10.22], white);
  box(out, 'timber', [P0 + 0.25, 5.3, -9.75], [P1 - 0.25, 7.7, 9.75], under);
  const roof = {
    U: 11.3,
    V: 6.55,
    eave: 7.3,
    foot: 12.3,
    w: 1.85,
    ridge: 14.8,
    F: 7,
    over: 0.6,
  };
  hipGable(out, frame('z', PC, 0), roof, tile, detail > 1);
  for (const s of [-1, 1])
    gablet(
      out,
      (u, y, v) => [PC + s * v, y, u],
      { half: 1.85, foot: 11.3, peak: 14.35, v: 2.85, back: 0.25, over: 0.6 },
      tile,
      detail > 1,
    );
  if (!detail) {
    for (const o of both(out)) {
      const wall = front(9.75);
      patch(o, 'glass', wall, P0 + 0.8, P1 - 0.8, 5.5, 7, 0.05, pane);
      oriel(o, 0);
    }
    patch(out, 'glass', side(P1 - 0.25), -9.2, 9.2, 5.5, 7, 0.05, pane);
    return;
  }
  const pier = (o, wall, u, half) => {
    slab(o, 'wall', wall, u - half, u + half, 5.3, 7.55, 0.24, brick);
    for (const y of [5.7, 6.35, 7])
      patch(o, 'wall', wall, u - half, u + half, y - 0.14, y + 0.14, 0.28, pink);
  };
  const panes = (o, wall, u0, u1) => {
    const n = Math.max(2, Math.round((u1 - u0) / 0.85));
    for (let i = 0; i < n; i++)
      lancet(o, wall, u0 + ((i + 0.5) * (u1 - u0)) / n, 0.31, 5.45, 7.1, 0.05, 1);
  };
  for (const o of both(out)) {
    oriel(o, detail);
    const wall = front(9.75);
    for (const s of [-1, 1]) {
      pier(o, wall, PC + s * 4.95, 0.28);
      pier(o, wall, PC + s * 2.05, 0.22);
      if (detail > 1) panes(o, wall, PC + s * 3.5 - 1.15, PC + s * 3.5 + 1.15);
      else patch(o, 'glass', wall, PC + s * 3.5 - 1.1, PC + s * 3.5 + 1.1, 5.5, 7, 0.05, pane);
    }
    const low = front(10);
    for (const s of [-1, 1]) {
      const c = PC + s * 1.95;
      slab(o, 'stone', low, c - 0.95, c + 0.95, 0, 3.75, 0.12, stone);
      patch(o, 'glass', low, c - 0.62, c + 0.62, 0.15, 3.35, 0.16, [0.02, 0.022, 0.028]);
      const e = PC + s * 4.99;
      slab(o, 'stone', low, e - 0.28, e + 0.28, 0, 4.6, 0.07, stone);
      slab(o, 'stone', low, PC + s * 4.6 - 0.65, PC + s * 4.6 + 0.65, 4.52, 4.9, 0.06, stone);
      panel(o, low, PC + s * 2.7 - 1.75, PC + s * 2.7 + 1.75, 3.98, 4.42, 7, detail);
      for (const [y0, y1] of [
        [2.65, 3.5],
        [1.6, 2.4],
        [0.5, 1.35],
      ])
        panel(o, low, PC + s * 3.8 - 0.78, PC + s * 3.8 + 0.78, y0, y1, 2, detail);
    }
    panel(o, low, PC - 0.72, PC + 0.72, 0.5, 1.7, 1, detail);
    // The end wall and the wall toward the garden court.
    for (const [w, z0] of [
      [side(P1), 4.7],
      [inner(P0), 8.6],
    ]) {
      slab(o, 'stone', w, 9.46, 10.05, 0, 4.9, 0.06, stone);
      if (z0 > 8) continue;
      for (const [y0, y1, n] of [
        [3.65, 4.5, 4],
        [2.75, 3.3, 7],
        [1.75, 2.4, 6],
        [0.6, 1.35, 4],
      ])
        panel(o, w, z0, 9.25, y0, y1, n, detail);
    }
    const end = side(P1 - 0.25);
    for (const u of [9.7, 6, 2]) pier(o, end, u, 0.26);
    for (const [u0, u1] of [
      [6.4, 9.3],
      [2.4, 5.6],
    ])
      if (detail > 1) panes(o, end, u0, u1);
      else patch(o, 'glass', end, u0, u1, 5.5, 7, 0.05, pane);
    pier(o, inner(P0 + 0.25), 9.7, 0.26);
    if (detail > 1) {
      for (const s of [-1, 1]) brackets(o, front(9.75), PC + s * 5, PC + s * 3, 2, 6.75, 7.2, 1.3);
      brackets(o, end, 0, 9.6, 1.92, 6.75, 7.2, 1.2);
    }
  }
  patch(out, 'glass', side(P1 - 0.25), -1.6, 1.6, 5.5, 7, 0.05, pane);
}

/** Timber oriel on a carved bracket, with its own curved tile roof. */
function oriel(out, detail) {
  const ring = [
    [-1.2, 9.9],
    [-0.75, 11.15],
    [0.75, 11.15],
    [1.2, 9.9],
  ];
  const at = (k, y, scale = 1) => [PC + ring[k][0] * scale, y, 9.9 + (ring[k][1] - 9.9) * scale];
  for (let k = 0; k < 3; k++) {
    const toward = [ring[k][0] + ring[k + 1][0], 0, k === 1 ? 1 : 0.6];
    const strip = (slot, y0, y1, s0, s1, color) =>
      face(
        out,
        slot,
        [at(k, y0, s0), at(k + 1, y0, s0), at(k + 1, y1, s1), at(k, y1, s1)],
        toward,
        color,
      );
    strip('timber', 5.05, 7.75, 1, 1, wood);
    strip('timber', 3.4, 5.05, 0.45, 1, [0.06, 0.03, 0.02]);
    strip('stone', 2.35, 3.4, 0.12, 0.42, stone);
    if (detail) {
      const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
      const push = normalize(toward).map((v) => v * 0.05);
      const p = (t, y) => mix(at(k, y), at(k + 1, y), t).map((v, i) => v + push[i]);
      face(
        out,
        'glass',
        [p(0.16, 5.5), p(0.84, 5.5), p(0.84, 6.95), p(0.16, 6.95)],
        toward,
        [0.08, 0.1, 0.11],
      );
    }
  }
  face(
    out,
    'stone',
    [at(0, 2.35, 0.12), at(1, 2.35, 0.12), at(2, 2.35, 0.12), at(3, 2.35, 0.12)],
    [0, -1, 0],
    stone,
  );
  const eave = [
    [-2.35, 11.2],
    [-1.75, 12.05],
    [-0.65, 12.5],
    [0.65, 12.5],
    [1.75, 12.05],
    [2.35, 11.2],
  ];
  const peak = [PC, 10.05, 8.93];
  for (let i = 0; i < 5; i++) {
    const [a, b] = [eave[i], eave[i + 1]].map(([x, z]) => [PC + x, 7.34, z]);
    face(out, 'roof', [a, b, peak], [0, 1, 0], tile);
    if (!detail) continue;
    const low = [b, a].map(([x, y, z]) => [x, y - 0.14, z]);
    face(out, 'timber', [a, b, ...low], [(a[0] + b[0]) / 2 - PC, 0, 2], wood);
  }
  if (detail)
    face(
      out,
      'timber',
      eave.map(([x, z]) => [PC + x, 7.2, z]),
      [0, -1, 0],
      under,
    );
}

/** Tiled entrance porch on the end wall. */
function porch(out, detail) {
  const x0 = P1 - 0.05,
    x1 = 35.4,
    e = 4.3,
    y = 3.5,
    top = 5.05,
    ridge = 33.2;
  for (const o of both(out))
    plate(
      o,
      [
        [x0, y, e],
        [x1, y, e],
        [ridge, top, 0],
        [x0, top, 0],
      ],
      tile,
      0.16,
      [1, 2, 3],
    );
  plate(
    out,
    [
      [x1, y, -e],
      [x1, y, e],
      [ridge, top, 0],
    ],
    tile,
    0.16,
    [1, 2],
  );
  box(out, 'stone', [x0, BASE, -4.1], [35.1, 0.12, 4.1], stone);
  for (const o of both(out)) {
    box(o, 'stone', [34.6, 0.1, 3.5], [35, 3.55, 3.9], stone);
    if (!detail) continue;
    box(o, 'stone', [34.6, 0.1, 1.2], [35, 3.6, 1.6], stone);
    box(o, 'stone', [32.2, 0.1, 3.5], [32.6, 3.55, 3.9], stone);
  }
  if (detail) {
    const wall = side(P1);
    slab(out, 'stone', wall, -1.4, 1.4, 0, 3.4, 0.1, stone);
    patch(out, 'glass', wall, -0.95, 0.95, 0.15, 3, 0.14, [0.02, 0.022, 0.028]);
  }
}

function museum(out, detail) {
  sheets = !detail;
  hall(out, detail);
  for (const o of both(out)) bay(o, detail);
  for (const o of corners(out)) tower(o, detail);
  for (const o of ends(out)) {
    gallery(o, detail);
    pavilion(o, detail);
    porch(o, detail);
  }
}

const over = ['wall', 'roof', 'timber', 'stone', 'glass'];
const level = (detail, maxTriangles) =>
  layered(
    outward((out) => museum(out, detail), { maxTriangles }),
    { over },
  );
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildMaster = level(2, 16000);
