/**
 * Tali Shiva Temple in Kozhikode from open photographs of September 2022: a walled Kerala temple
 * with a two-storey tiled gate in the east, a hall on round silver columns, a flag mast, an inner
 * range behind a dark timber lattice with twin gables at the corners, and the square main shrine
 * under two slate roofs. A second, smaller range with a red painted shrine stands in the northeast.
 *
 * Meters. +Z faces east toward the gate, +X runs north toward the pond. The origin is the middle of
 * the mapped precinct at the level of the ground.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  paving: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  grass: {
    localRef: 'palette:#ffffff',
    name: 'short grass',
    slot: 'foundation',
    roughness: 0.97,
    metallic: 0,
  },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.88, metallic: 0 },
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.86, metallic: 0 },
  timber: { graph: 'wood_plain', slot: 'trim', roughness: 0.75, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.45, metallic: 0.3 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.86, metallic: 0 },
};

const tile = [0.33, 0.13, 0.062],
  oldTile = [0.24, 0.105, 0.058],
  newTile = [0.5, 0.15, 0.045],
  slate = [0.23, 0.255, 0.235],
  white = [0.74, 0.73, 0.7],
  cream = [0.66, 0.55, 0.3],
  blueWhite = [0.42, 0.5, 0.68],
  red = [0.38, 0.045, 0.03],
  darkRed = [0.17, 0.022, 0.018],
  orange = [0.62, 0.15, 0.04],
  ochre = [0.56, 0.27, 0.05],
  ochreDark = [0.33, 0.12, 0.025],
  lattice = [0.018, 0.017, 0.019],
  latticeBar = [0.075, 0.065, 0.06],
  darkWood = [0.05, 0.03, 0.022],
  paleWood = [0.36, 0.24, 0.12],
  carving = [0.2, 0.22, 0.23],
  laterite = [0.34, 0.23, 0.11],
  granite = [0.17, 0.165, 0.155],
  blackStone = [0.045, 0.043, 0.042],
  paving = [0.26, 0.245, 0.21],
  green = [0.12, 0.17, 0.045],
  silver = [0.33, 0.34, 0.345],
  ceiling = [0.62, 0.52, 0.33],
  paleYellow = [0.62, 0.62, 0.2],
  arch = [0.6, 0.66, 0.72],
  stepStone = [0.34, 0.36, 0.33],
  signYellow = [0.75, 0.52, 0.02],
  copper = [0.27, 0.085, 0.035],
  brass = [0.55, 0.36, 0.09],
  skyBlue = [0.07, 0.24, 0.42];

const BASE = -2.5;

function face(out, slot, points, toward, color) {
  const edge = (a, b) => b.map((v, i) => v - a[i]);
  let n = normalize(cross(edge(points[0], points[1]), edge(points[0], points[2])));
  const same = n.reduce((sum, v, i) => sum + v * toward[i], 0) > 0;
  if (!same) n = n.map((v) => -v);
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    same ? points : points.toReversed(),
    n,
    (p) =>
      Math.abs(n[0]) > Math.abs(n[2])
        ? [p[2], p[1] / Math.max(0.35, Math.hypot(n[0], n[2]))]
        : [p[0], p[1] / Math.max(0.35, Math.hypot(n[0], n[2]))],
    color,
  );
}
/** Level surface, with the pattern laid out in plan. */
function floor(out, slot, x0, x1, z0, z1, y, color, up = 1) {
  const points = [
    [x0, y, z0],
    [x1, y, z0],
    [x1, y, z1],
    [x0, y, z1],
  ];
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    up > 0 ? points.toReversed() : points,
    [0, up, 0],
    (p) => [p[0], p[2]],
    color,
  );
}

// ------------------------------------------------------------- rings of four sides around a place

const rect = (x, z, hx, hz = hx) => ({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz });
const grow = (r, d) => ({ x0: r.x0 - d, x1: r.x1 + d, z0: r.z0 - d, z1: r.z1 + d });
const corners = (r, y) => [
  [r.x0, y, r.z1],
  [r.x1, y, r.z1],
  [r.x1, y, r.z0],
  [r.x0, y, r.z0],
];
const FACING = [
  [0, 0, 1],
  [1, 0, 0],
  [0, 0, -1],
  [-1, 0, 0],
];

/** Four faces between rectangle `a` at height `ya` and `b` at `yb`; [away, up] says how they look. */
function ring(out, slot, a, ya, b, yb, [away, up], color, skip = []) {
  const [p, q] = [corners(a, ya), corners(b, yb)];
  FACING.forEach((n, i) => {
    if (skip.includes(i)) return;
    const j = (i + 1) % 4;
    face(out, slot, [p[i], p[j], q[j], q[i]], [n[0] * away, up, n[2] * away], color);
  });
}
const walls = (out, slot, r, y0, y1, color, skip) =>
  ring(out, slot, r, y0, r, y1, [1, 0], color, skip);

/** Tiled skirt from its eave up to `inner`: slope, board at the eave, dark underside to the wall. */
function skirt(out, eave, y0, inner, y1, color, board, under, detail) {
  ring(out, 'roof', eave, y0, inner, y1, [0.6, 1], color);
  if (!detail) return;
  walls(out, 'timber', eave, y0 - 0.16, y0, board);
  ring(out, 'timber', eave, y0 - 0.16, under, y0 - 0.1, [0, -1], darkWood);
}

/** Slopes of a pointed or ridged roof, `up` 1 seen from above and -1 from below, over a rectangle: four slopes to a ridge of half length `h` along x or z. */
function slopes(out, slot, eave, y0, y1, color, h = 0, axis = 'z', up = 1) {
  const x = (eave.x0 + eave.x1) / 2,
    z = (eave.z0 + eave.z1) / 2;
  const c = corners(eave, y0);
  const ends =
    axis === 'z'
      ? [
          [x, y1, z + h],
          [x, y1, z - h],
        ]
      : [
          [x + h, y1, z],
          [x - h, y1, z],
        ];
  const top = axis === 'z' ? [[0], [0, 1], [1], [1, 0]] : [[1, 0], [0], [0, 1], [1]];
  FACING.forEach((n, i) => {
    const j = (i + 1) % 4;
    const upper = (h ? top[i] : [0]).map((k) => ends[k]);
    const points = upper.length > 1 ? [c[i], c[j], upper[1], upper[0]] : [c[i], c[j], upper[0]];
    // Keep the outline free of crossings whichever way the ridge runs.
    if (points.length === 4) {
      const d = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
      if (d(points[1], points[2]) > d(points[1], points[3]))
        [points[2], points[3]] = [points[3], points[2]];
    }
    face(out, slot, points, [n[0], up, n[2]], color);
  });
}
function hipped(out, eave, y0, y1, color, board, under, detail, h = 0, axis = 'z') {
  slopes(out, 'roof', eave, y0, y1, color, h, axis);
  if (!detail) return;
  walls(out, 'timber', eave, y0 - 0.16, y0, board);
  ring(out, 'timber', eave, y0 - 0.16, under, y0 - 0.1, [0, -1], darkWood);
}

function finial(out, x, y, z, size, color, detail) {
  if (!detail) return;
  if (detail > 1) {
    tube(out, 'metal', [x, y - 0.1, z], [x, y + 0.28 * size, z], 0.17 * size, color, 6);
    tube(out, 'metal', [x, y + 0.28 * size, z], [x, y + 0.46 * size, z], 0.09 * size, color, 5);
  }
  tube(out, 'metal', [x, y, z], [x, y + size, z], 0.045 * size, color, 3);
}

// ------------------------------------------------------------------------------------- the gables

/**
 * Small gabled roof that runs out from a slope: `front` is the middle of its face at the foot,
 * `dir` the way it looks, `back` how far it runs behind.
 */
function gablet(out, front, dir, half, rise, back, looks, detail) {
  const [x, y, z] = front,
    side = [dir[2], 0, -dir[0]];
  const at = (u, v, d) => [x + side[0] * u + dir[0] * d, y + v, z + side[2] * u + dir[2] * d];
  const lap = 0.35;
  for (const e of [-1, 1])
    face(
      out,
      'roof',
      [
        at(e * half * 1.12, -rise * 0.12, lap),
        at(0, rise, lap),
        at(0, rise, -back),
        at(e * half * 1.12, -rise * 0.12, -back),
      ],
      [side[0] * e, 0.8, side[2] * e],
      looks.roof,
    );
  face(out, 'timber', [at(-half, 0, 0), at(half, 0, 0), at(0, rise * 0.97, 0)], dir, looks.face);
  if (!detail) return;
  // Barge boards.
  const wide = 0.24;
  for (const e of [-1, 1]) {
    const board = [
      at(e * half * 1.14, -rise * 0.14 - wide * 0.4, lap + 0.03),
      at(e * half * 1.14, -rise * 0.14 + wide * 0.7, lap + 0.03),
      at(0, rise + 0.08, lap + 0.03),
      at(0, rise - wide * 1.15, lap + 0.03),
    ];
    face(out, 'timber', board, dir, looks.board);
    if (detail > 1)
      face(
        out,
        'timber',
        board.map((p) => p.map((v, i) => v - dir[i] * 0.05)),
        dir.map((v) => -v),
        looks.board,
      );
  }
  if (detail < 2) return;
  tube(out, 'timber', at(0, rise - 0.35, lap), at(0, rise + 0.55, lap), 0.05, looks.board, 4);
  // Carved figures as plain blocks.
  const block = (u0, u1, v0, v1, d) => {
    const [a, b] = [at(u0, v0, 0), at(u1, v1, d)];
    box(
      out,
      'timber',
      a.map((v, i) => Math.min(v, b[i])),
      a.map((v, i) => Math.max(v, b[i])),
      looks.carving,
    );
  };
  block(-half * 0.62, half * 0.62, 0, rise * 0.13, 0.22);
  block(-half * 0.42, -half * 0.18, rise * 0.13, rise * 0.45, 0.16);
  block(half * 0.18, half * 0.42, rise * 0.13, rise * 0.45, 0.16);
  block(-half * 0.24, half * 0.24, rise * 0.45, rise * 0.62, 0.18);
}
const aged = { roof: oldTile, face: blackStone, board: paleWood, carving };

// ----------------------------------------------------------------- ranges behind a timber lattice

/** Outer side of a range: stone plinth, ledge, and the dark lattice with its bars. */
function latticeWall(out, r, detail, gaps = []) {
  const wall = grow(r, -0.95),
    plinth = grow(r, -0.35);
  walls(out, 'stone', plinth, BASE, 0.92, laterite);
  ring(out, 'stone', plinth, 0.92, wall, 1.02, [0.2, 1], granite);
  if (detail > 1) {
    walls(out, 'stone', grow(plinth, 0.14), 0.42, 0.66, laterite);
    ring(out, 'stone', grow(plinth, 0.14), 0.66, plinth, 0.74, [0.3, 1], laterite);
    ring(out, 'stone', plinth, 0.34, grow(plinth, 0.14), 0.42, [0.3, -1], laterite);
    walls(out, 'stone', grow(plinth, 0.05), 0.8, 0.93, blackStone);
  }
  walls(out, 'timber', wall, 1, 3.55, lattice);
  if (!detail) return;
  const c = corners(wall, 0);
  FACING.forEach((n, i) => {
    const [a, b] = [c[i], c[(i + 1) % 4]],
      long = Math.hypot(b[0] - a[0], b[2] - a[2]),
      dir = [(b[0] - a[0]) / long, 0, (b[2] - a[2]) / long];
    const at = (u, y, d = 0.04) => [a[0] + dir[0] * u + n[0] * d, y, a[2] + dir[2] * u + n[2] * d];
    const bar = (u0, u1, y0, y1) =>
      face(out, 'timber', [at(u0, y0), at(u1, y0), at(u1, y1), at(u0, y1)], n, latticeBar);
    const runs = gaps[i]
      ? [
          [0, long / 2 + gaps[i][0]],
          [long / 2 + gaps[i][1], long],
        ]
      : [[0, long]];
    for (const [from, to] of runs) {
      const rows = detail > 1 ? 9 : 4;
      for (let k = 0; k < rows; k++) {
        const y = 1.12 + (k * 2.2) / (rows - 1);
        bar(from, to, y - 0.035, y + 0.035);
      }
      if (detail < 2) continue;
      const count = Math.round((to - from) / 0.95);
      for (let k = 0; k <= count; k++) {
        const u = from + ((to - from) * k) / count;
        bar(Math.max(from, u - 0.05), Math.min(to, u + 0.05), 1.02, 3.5);
      }
    }
  });
}

/** Range around a court: outer lattice, tiled roof with a ridge all round, inner walls. */
function range(out, r, deep, look, detail, gaps) {
  latticeWall(out, r, detail, gaps);
  const ridge = grow(r, -deep * 0.46),
    inner = grow(r, -deep),
    top = 3.45 + deep * 0.46 * 0.52;
  ring(out, 'roof', r, 3.4, ridge, top, [0.6, 1], look.roof);
  ring(out, 'roof', ridge, top, inner, 2.75, [-0.6, 1], look.roof);
  if (detail) {
    walls(out, 'timber', r, 3.26, 3.4, darkWood);
    ring(out, 'timber', r, 3.26, grow(r, -0.95), 3.4, [0, -1], darkWood);
  }
  ring(out, 'wall', grow(inner, -0) && inner, 2.6, inner, 2.75, [-1, 0], darkWood);
  ring(out, 'wall', grow(inner, 0.9), 0, grow(inner, 0.9), 2.9, [-1, 0], blueWhite);
  if (detail > 1) {
    // Doors toward the court.
    const w = grow(inner, 0.86),
      c = corners(w, 0);
    FACING.forEach((n, i) => {
      const [a, b] = [c[i], c[(i + 1) % 4]];
      for (const f of [0.2, 0.4, 0.6, 0.8]) {
        const m = a.map((v, k) => v + (b[k] - v) * f),
          s = [n[2] * 0.5, 0, -n[0] * 0.5];
        face(
          out,
          'timber',
          [
            [m[0] - s[0], 0.35, m[2] - s[2]],
            [m[0] + s[0], 0.35, m[2] + s[2]],
            [m[0] + s[0], 2.2, m[2] + s[2]],
            [m[0] - s[0], 2.2, m[2] - s[2]],
          ],
          n.map((v) => -v),
          darkRed,
        );
      }
    });
  }
  // Twin gables at the corners.
  const g = deep * 0.46;
  if (look.gables && detail)
    for (const [cx, ex] of [
      [r.x0, -1],
      [r.x1, 1],
    ])
      for (const [cz, ez] of [
        [r.z0, -1],
        [r.z1, 1],
      ]) {
        const [px, pz] = [cx - ex * g, cz - ez * g],
          own = ex > 0 && ez > 0 ? { ...look.gables, ...look.northeast } : look.gables;
        gablet(
          out,
          [px + ex * (g - 0.75), top - 0.72, pz],
          [ex, 0, 0],
          1.35,
          1.6,
          g - 0.7,
          own,
          detail,
        );
        gablet(
          out,
          [px, top - 0.72, pz + ez * (g - 0.75)],
          [0, 0, ez],
          1.35,
          1.6,
          g - 0.7,
          own,
          detail,
        );
      }
}

// ---------------------------------------------------------------------------------- the buildings

const MAIN = { x0: -24.2, x1: 16.1, z0: -30, z1: 16.6 },
  SECOND = { x0: 7.4, x1: 27.6, z0: 21.2, z1: 40.2 };

/** Main shrine: carved ochre walls between pilasters, two slate roofs. */
function mainShrine(out, x, z, detail) {
  const plinth = rect(x, z, 4.5),
    wall = rect(x, z, 3.95);
  walls(out, 'stone', plinth, BASE, 0.7, granite);
  ring(out, 'stone', plinth, 0.7, grow(plinth, -0.28), 0.8, [0.2, 1], granite);
  walls(out, 'stone', grow(plinth, -0.28), 0.8, 1.18, blackStone);
  ring(out, 'stone', grow(plinth, -0.28), 1.18, wall, 1.21, [0.2, 1], blackStone);
  walls(out, 'wall', wall, 1.15, 4.1, ochre);
  if (detail) {
    for (const [i, n] of FACING.entries()) {
      const s = [n[2], 0, -n[0]];
      const patch = (u0, u1, y0, y1, d, color, slot = 'wall') => {
        const p = (u, v, w) => [
          x + s[0] * u + n[0] * (3.95 + w),
          v,
          z + s[2] * u + n[2] * (3.95 + w),
        ];
        const [a, b] = [p(u0, y0, -0.02), p(u1, y1, d)];
        box(
          out,
          slot,
          a.map((v, k) => Math.min(v, b[k])),
          a.map((v, k) => Math.max(v, b[k])),
          color,
        );
      };
      if (detail > 1) {
        for (const u of [-3.62, -2.2, -0.95, 0.95, 2.2, 3.62]) {
          patch(u - 0.24, u + 0.24, 1.18, 2.75, 0.14, ochre);
          patch(u - 0.34, u + 0.34, 3.12, 3.62, 0.42, ochreDark);
        }
        for (const u of [-1.58, 1.58])
          patch(u - 0.2, u + 0.2, 1.21, 2.35, 0.04, blackStone, 'timber');
        for (const u of [-2.9, 2.9]) patch(u - 0.2, u + 0.2, 1.21, 2.35, 0.05, ochreDark);
        patch(-0.72, 0.72, 1.18, 2.62, 0.08, ochreDark);
        patch(-0.36, 0.36, 1.18, 2.4, 0.12, i === 0 ? darkWood : ochre);
        if (i === 1) patch(-0.14, 0.14, 0.86, 1.1, 1.5, blackStone, 'stone');
      }
      patch(-4.05, 4.05, 2.75, 3.12, 0.3, ochre);
    }
  }
  skirt(out, rect(x, z, 5.85), 4, rect(x, z, 2.2), 7, slate, paleWood, wall, detail);
  walls(out, 'wall', rect(x, z, 2.25), 6.8, 7.85, detail ? ochreDark : ochre);
  if (detail > 1)
    for (const n of FACING)
      for (const u of [-1.7, -0.6, 0.6, 1.7]) {
        const c = [x + n[0] * 2.3 + n[2] * u, z + n[2] * 2.3 - n[0] * u];
        box(out, 'wall', [c[0] - 0.16, 6.9, c[1] - 0.16], [c[0] + 0.16, 7.8, c[1] + 0.16], ochre);
      }
  hipped(out, rect(x, z, 3.3), 7.78, 10.9, slate, paleWood, rect(x, z, 2.25), detail);
  finial(out, x, 10.85, z, 0.95, blackStone, detail);
}

/** Low hall of dark carved stone that joins the main shrine to the court, under a slate roof. */
function shrineHall(out, z0, z1, detail) {
  const base = { x0: -3.05, x1: 3.05, z0, z1: z1 + 0.3 },
    wall = { x0: -2.7, x1: 2.7, z0, z1 };
  walls(out, 'stone', base, BASE, 0.55, granite, [2]);
  ring(out, 'stone', base, 0.55, wall, 0.7, [0.3, 1], granite, [2]);
  walls(out, 'stone', wall, 0.6, 2.5, blackStone, [2]);
  if (detail > 1) {
    for (const e of [-1, 1])
      for (const z of [z0 + 1.5, z0 + 2.6, z1 - 0.35])
        box(
          out,
          'stone',
          [e > 0 ? 2.68 : -2.82, 0.7, z - 0.17],
          [e > 0 ? 2.82 : -2.68, 2.4, z + 0.17],
          carving,
        );
    face(
      out,
      'timber',
      [
        [-0.7, 0.75, z1 + 0.05],
        [0.7, 0.75, z1 + 0.05],
        [0.7, 2.3, z1 + 0.05],
        [-0.7, 2.3, z1 + 0.05],
      ],
      [0, 0, 1],
      darkRed,
    );
  }
  // Slate roof, hipped toward the court and tucked under the eave of the shrine.
  const eave = { x0: -3.5, x1: 3.5, z0, z1: z1 + 0.8 },
    [low, high, ridge] = [2.4, 3.95, z1 - 1.9];
  for (const e of [-1, 1])
    face(
      out,
      'roof',
      [
        [e * 3.5, low, eave.z1],
        [e * 3.5, low, z0],
        [e * 0.6, high, z0],
        [e * 0.6, high, ridge],
      ],
      [e, 1, 0],
      slate,
    );
  face(
    out,
    'roof',
    [
      [-3.5, low, eave.z1],
      [3.5, low, eave.z1],
      [0.6, high, ridge],
      [-0.6, high, ridge],
    ],
    [0, 1, 1],
    slate,
  );
  floor(out, 'roof', -0.6, 0.6, z0, ridge, high, slate);
  if (!detail) return;
  walls(out, 'timber', eave, low - 0.16, low, paleWood, [2]);
  ring(out, 'timber', eave, low - 0.16, wall, low - 0.1, [0, -1], darkWood, [2]);
}

/** Small square shrine with one pointed roof. */
function shrine(out, x, z, s, detail) {
  const plinth = rect(x, z, s.plinth);
  walls(out, 'stone', plinth, BASE, s.base * 0.55, s.stone);
  ring(out, 'stone', plinth, s.base * 0.55, grow(plinth, -0.35), s.base * 0.62, [0.3, 1], s.stone);
  walls(out, 'stone', grow(plinth, -0.35), s.base * 0.62, s.base, blackStone);
  ring(out, 'stone', grow(plinth, -0.35), s.base, rect(x, z, s.wall), s.base, [0, 1], blackStone);
  walls(out, 'wall', rect(x, z, s.wall), s.base, s.eave + 0.25, s.color);
  if (detail > 1)
    for (const n of FACING) {
      const face4 = (u0, u1, y0, y1, d, color) => {
        const p = (u, v) => [
          x + n[2] * u + n[0] * (s.wall + d),
          v,
          z - n[0] * u + n[2] * (s.wall + d),
        ];
        face(out, 'timber', [p(u0, y0), p(u1, y0), p(u1, y1), p(u0, y1)], n, color);
      };
      for (const u of [-0.92, -0.36, 0.36, 0.92])
        face4(u * s.wall - 0.16, u * s.wall + 0.16, s.base, s.eave + 0.1, 0.05, s.pilaster);
      face4(-0.42, 0.42, s.base, s.base + 1.3, 0.05, s.door);
    }
  hipped(out, rect(x, z, s.over), s.eave, s.top, s.roof, s.board, rect(x, z, s.wall), detail);
  finial(out, x, s.top - 0.05, z, 0.8, copper, detail);
}

/** Open pavilion: posts on a low floor under a hipped roof. */
function pavilion(out, r, floorY, eave, top, posts, looks, detail, over = 0.8) {
  walls(out, 'stone', r, BASE, floorY, looks.floor);
  floor(out, 'paving', r.x0, r.x1, r.z0, r.z1, floorY, looks.floor);
  const [nx, nz] = posts,
    long = r.x1 - r.x0 > r.z1 - r.z0;
  if (detail)
    for (let i = 0; i < nx; i++)
      for (let k = 0; k < nz; k++) {
        if (i > 0 && i < nx - 1 && k > 0 && k < nz - 1) continue;
        const x = r.x0 + 0.35 + ((r.x1 - r.x0 - 0.7) * i) / (nx - 1),
          z = r.z0 + 0.35 + ((r.z1 - r.z0 - 0.7) * k) / (nz - 1);
        const middle = floorY + (eave - floorY) * 0.5;
        box(out, 'wall', [x - 0.16, floorY, z - 0.16], [x + 0.16, middle, z + 0.16], looks.low);
        box(
          out,
          'wall',
          [x - 0.16, middle, z - 0.16],
          [x + 0.16, eave + 0.1, z + 0.16],
          looks.high,
        );
      }
  else walls(out, 'wall', grow(r, -0.5), floorY, eave, looks.low);
  const lengths = Math.abs(r.x1 - r.x0 - (r.z1 - r.z0)) / 2,
    h = lengths > 0.05 ? lengths : 0;
  hipped(
    out,
    grow(r, over),
    eave,
    top,
    looks.roof,
    darkWood,
    grow(r, -0.1),
    detail,
    h,
    long ? 'x' : 'z',
  );
}

/** Hall between the gate and the inner range: round silver columns, hipped roof with a white edge. */
function hall(out, detail) {
  const [z0, z1] = [21.4, 34.2],
    eave = { x0: -4.35, x1: 4.35, z0: z0 - 1.35, z1: z1 + 1.35 };
  for (let k = 0; k < 5; k++)
    for (const x of [-3, 3]) {
      const z = z0 + ((z1 - z0) * k) / 4;
      if (detail > 1) {
        tube(out, 'metal', [x, 0, z], [x, 0.42, z], 0.42, silver, 10);
        tube(out, 'metal', [x, 4.5, z], [x, 4.72, z], 0.31, orange, 10);
        tube(out, 'metal', [x, 4.72, z], [x, 4.95, z], 0.4, blackStone, 10);
      }
      tube(out, 'metal', [x, 0, z], [x, 4.9, z], 0.28, silver, detail > 1 ? 10 : 4);
    }
  const under = { x0: -3.1, x1: 3.1, z0, z1 },
    middle = (z0 + z1) / 2,
    ridge = 4.4;
  slopes(out, 'roof', eave, 4.55, 7.35, oldTile, ridge);
  if (!detail) return;
  walls(out, 'timber', eave, 4.37, 4.55, white);
  slopes(out, 'wall', eave, 4.37, 7.17, ceiling, ridge, 'z', -1);
  // Orange beams on the columns and rafters below the pale ceiling.
  ring(out, 'wall', grow(under, 0.12), 4.9, grow(under, 0.12), 5.2, [1, 0], orange);
  ring(out, 'wall', grow(under, -0.12), 4.9, grow(under, -0.12), 5.2, [-1, 0], orange);
  ring(out, 'wall', grow(under, -0.12), 4.9, grow(under, 0.12), 4.9, [0, -1], orange);
  if (detail < 2) return;
  const rafter = (from, to, side) => {
    const at = (p, u, d) => [p[0] + side[0] * u, p[1] - d, p[2] + side[2] * u];
    face(
      out,
      'wall',
      [at(from, -0.13, 0.26), at(from, 0.13, 0.26), at(to, 0.13, 0.26), at(to, -0.13, 0.26)],
      [0, -1, 0],
      orange,
    );
    for (const e of [-1, 1])
      face(
        out,
        'wall',
        [
          at(from, 0.13 * e, 0.26),
          at(to, 0.13 * e, 0.26),
          at(to, 0.13 * e, 0),
          at(from, 0.13 * e, 0),
        ],
        side.map((v) => v * e),
        orange,
      );
  };
  const y = 4.37 + ((4.35 - 3) / 4.35) * 2.8;
  for (const e of [-1, 1]) {
    for (const z of [middle - 3.2, middle, middle + 3.2])
      rafter([3 * e, y, z], [0, 7.17, z], [0, 0, 1]);
    for (const f of [-1, 1])
      rafter(
        [3 * e, y, middle + 6.4 * f],
        [0, 7.17, middle + ridge * f],
        normalize([2 * f, 0, 3 * e]),
      );
  }
  // Low wall on the south side and two lamps on painted blocks.
  box(out, 'wall', [-3, 0, 28.6], [-2.6, 0.72, 35.6], paleYellow);
  box(out, 'wall', [-3.08, 0.72, 28.52], [-2.52, 0.92, 35.68], red);
  for (const x of [-1.75, 1.75]) {
    box(out, 'wall', [x - 0.42, 0, 23.6], [x + 0.42, 0.62, 24.44], paleYellow);
    box(out, 'wall', [x - 0.48, 0.62, 23.54], [x + 0.48, 0.72, 24.5], red);
    tube(out, 'metal', [x, 0.72, 24.02], [x, 2.7, 24.02], 0.05, brass, 5);
    for (let k = 0; k < 6; k++)
      tube(
        out,
        'metal',
        [x, 1.05 + k * 0.28, 24.02],
        [x, 1.1 + k * 0.28, 24.02],
        0.3 - k * 0.035,
        brass,
        8,
      );
  }
}

/** Flag mast of copper rings on a stone foot within a white fence. */
function mast(out, x, z, top, detail) {
  box(out, 'stone', [x - 1, BASE, z - 1], [x + 1, 0.5, z + 1], blackStone);
  tube(out, 'metal', [x, 0.5, z], [x, top, z], 0.17, copper, detail > 1 ? 8 : 4);
  if (detail < 2) return;
  for (let y = 1.2; y < top; y += 0.95)
    tube(out, 'metal', [x, y, z], [x, y + 0.16, z], 0.24, copper, 8);
  tube(out, 'metal', [x, 0.5, z], [x, 0.95, z], 0.42, copper, 8);
  box(out, 'metal', [x - 0.55, top - 0.35, z - 0.12], [x + 0.55, top - 0.15, z + 0.12], copper);
  const r = rect(x, z, 0.88);
  for (const y of [0.62, 1.75])
    for (const [a, b] of [
      [
        [r.x0, y, r.z0],
        [r.x1, y, r.z0],
      ],
      [
        [r.x1, y, r.z0],
        [r.x1, y, r.z1],
      ],
      [
        [r.x1, y, r.z1],
        [r.x0, y, r.z1],
      ],
      [
        [r.x0, y, r.z1],
        [r.x0, y, r.z0],
      ],
    ])
      tube(out, 'metal', a, b, 0.035, white, 3);
  for (let i = 0; i < 6; i++)
    for (const [px, pz] of [
      [r.x0 + 0.352 * i, r.z0],
      [r.x0 + 0.352 * i, r.z1],
      [r.x0, r.z0 + 0.352 * i],
      [r.x1, r.z0 + 0.352 * i],
    ])
      tube(out, 'metal', [px, 0.5, pz], [px, 2, pz], 0.022, white, 3);
}

/** Letters given as rows of [start, end, start, end, ...] in cells. */
function raster(out, slot, rows, columns, [x0, x1], [y0, y1], z, color) {
  const w = (x1 - x0) / columns,
    h = (y1 - y0) / rows.length;
  rows.forEach((row, r) => {
    for (let i = 0; i < row.length; i += 2) {
      const [a, b, y] = [x0 + row[i] * w, x0 + row[i + 1] * w, y1 - (r + 1) * h];
      face(
        out,
        slot,
        [
          [a, y, z],
          [b, y, z],
          [b, y + h, z],
          [a, y + h, z],
        ],
        [0, 0, 1],
        color,
      );
    }
  });
}
/** The two lines of the board over the gate in Malayalam script: greeting to Shiva, name of the temple. */
const GREETING = [
  [51, 55],
  [51, 52, 54, 55],
  [3, 6, 10, 12, 25, 27, 29, 31, 36, 39, 47, 49, 54, 55, 59, 61, 69, 71, 75, 77, 78, 80, 82, 83],
  [
    1, 4, 5, 7, 9, 13, 24, 32, 34, 40, 42, 43, 45, 51, 54, 55, 57, 63, 65, 67, 68, 70, 71, 72, 74,
    81, 82, 84,
  ],
  [
    0, 2, 6, 7, 9, 10, 12, 14, 15, 19, 23, 25, 27, 29, 31, 33, 34, 35, 37, 38, 39, 40, 42, 43, 45,
    46, 47, 49, 50, 51, 54, 55, 57, 58, 62, 63, 65, 67, 68, 69, 71, 73, 74, 75, 77, 78, 80, 81, 83,
    84,
  ],
  [
    0, 3, 5, 7, 12, 14, 15, 16, 18, 20, 23, 25, 27, 29, 31, 33, 34, 35, 37, 38, 39, 40, 42, 43, 45,
    46, 47, 48, 50, 51, 54, 55, 57, 58, 62, 63, 65, 67, 72, 73, 74, 75, 77, 78, 80, 81, 83, 84,
  ],
  [
    0, 2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 23, 25, 27, 29, 31, 33, 34, 35, 36, 38, 39, 40,
    42, 43, 45, 46, 47, 51, 54, 55, 57, 58, 62, 63, 65, 67, 68, 69, 71, 73, 74, 76, 77, 78, 80, 81,
    83, 84,
  ],
  [
    0, 2, 3, 4, 6, 8, 9, 10, 12, 13, 15, 16, 18, 20, 23, 25, 27, 29, 31, 32, 34, 37, 39, 40, 43, 45,
    48, 50, 54, 55, 57, 58, 62, 63, 65, 67, 68, 70, 71, 73, 75, 76, 78, 81, 82, 83,
  ],
  [
    1, 4, 5, 7, 10, 12, 16, 19, 24, 25, 27, 28, 31, 32, 34, 40, 44, 45, 47, 50, 54, 55, 57, 59, 61,
    67, 69, 72, 76, 82,
  ],
  [44, 45, 46, 47, 48, 50],
  [44, 47, 48, 50],
];
const NAME = [
  [20, 23],
  [19, 20, 22, 23],
  [
    3, 5, 6, 8, 14, 17, 22, 24, 30, 32, 45, 47, 52, 54, 59, 61, 68, 69, 75, 76, 84, 85, 89, 91, 92,
    94,
  ],
  [1, 10, 12, 19, 22, 24, 28, 34, 43, 49, 51, 55, 57, 62, 67, 71, 74, 77, 80, 82, 84, 85, 87, 96],
  [
    0, 2, 3, 7, 9, 10, 12, 15, 17, 19, 22, 24, 28, 29, 31, 32, 33, 34, 42, 44, 48, 49, 50, 52, 54,
    55, 57, 58, 59, 62, 66, 68, 70, 71, 74, 75, 76, 78, 79, 82, 83, 85, 86, 88, 90, 93, 95, 96, 99,
    102,
  ],
  [
    0, 1, 3, 5, 6, 8, 9, 11, 12, 13, 14, 15, 16, 19, 22, 24, 28, 29, 31, 32, 33, 35, 37, 41, 42, 44,
    48, 49, 54, 55, 56, 58, 60, 61, 64, 73, 74, 82, 83, 85, 86, 88, 89, 91, 92, 94, 95, 97, 98, 100,
    101, 103,
  ],
  [
    0, 1, 3, 4, 6, 8, 9, 11, 12, 13, 14, 15, 17, 19, 22, 24, 28, 29, 30, 32, 33, 35, 36, 37, 40, 41,
    42, 44, 48, 49, 54, 55, 56, 58, 60, 62, 63, 65, 66, 68, 69, 71, 72, 74, 76, 78, 80, 82, 83, 85,
    86, 88, 89, 90, 92, 94, 95, 97, 98, 99, 102, 103,
  ],
  [
    0, 2, 3, 5, 6, 8, 9, 10, 13, 15, 18, 19, 22, 24, 28, 29, 30, 31, 33, 35, 36, 37, 40, 41, 43, 44,
    48, 49, 50, 52, 54, 55, 57, 58, 59, 60, 61, 62, 63, 65, 66, 68, 69, 71, 72, 74, 76, 78, 80, 82,
    83, 84, 86, 88, 89, 91, 92, 94, 95, 96, 98, 99, 101, 103,
  ],
  [
    1, 2, 4, 7, 9, 10, 12, 19, 22, 24, 28, 35, 36, 38, 39, 44, 47, 49, 51, 55, 57, 62, 64, 70, 72,
    82, 83, 85, 87, 88, 90, 93, 95, 96, 98, 102,
  ],
  [12, 13, 83, 86],
  [12, 19],
];

/** Two-storey gate in the east: stone columns, skirt roof, dark red upper floor, gabled porch. */
function gate(out, detail) {
  const [z0, z1] = [36.4, 42.6],
    body = { x0: -6.2, x1: 6.2, z0, z1 },
    upper = { x0: -4.8, x1: 4.8, z0: 37.6, z1: 41.4 };
  // Stone base with raised benches on both sides of the way through, and steps in front.
  for (const e of [-1, 1]) {
    const [a, b] = e < 0 ? [-6.6, -1.5] : [1.5, 6.6];
    box(out, 'wall', [a, BASE, z0 - 0.4], [b, 1.62, z1 + 0.4], white);
    if (detail)
      box(out, 'stone', [a - 0.05, 1.62, z0 - 0.45], [b + 0.05, 1.76, z1 + 0.45], granite);
  }
  box(out, 'stone', [-1.5, BASE, z0 - 0.4], [1.5, 1, z1 + 0.4], granite);
  const steps = detail > 1 ? 6 : 1;
  for (let k = 0; k < steps; k++)
    box(
      out,
      'stone',
      [-4.1, BASE, z1 + 0.4],
      [4.1, 1 - (k * 1) / steps, z1 + 0.75 + (k + 0.5) * (2 / steps)],
      stepStone,
    );
  // Ground floor: red and white walls set back behind columns.
  const inner = { x0: -5.4, x1: 5.4, z0: 37.3, z1: 41.2 };
  for (const e of [-1, 1]) {
    const [a, b] = e < 0 ? [inner.x0, -1.35] : [1.35, inner.x1];
    box(out, 'wall', [a, 1.6, inner.z0], [b, 4.5, inner.z1], detail ? white : red);
    if (detail > 1)
      for (const [zf, n] of [
        [inner.z1 + 0.04, 1],
        [inner.z0 - 0.04, -1],
      ])
        for (const u of [0.04, 0.5, 0.96]) {
          const m = a + (b - a) * u;
          face(
            out,
            'wall',
            [
              [m - 0.4, 1.76, zf],
              [m + 0.4, 1.76, zf],
              [m + 0.4, 4.4, zf],
              [m - 0.4, 4.4, zf],
            ],
            [0, 0, n],
            red,
          );
        }
  }
  box(out, 'wall', [-1.4, 3.6, inner.z0 + 0.2], [1.4, 4.5, inner.z1 - 0.2], darkRed);
  if (detail) {
    for (const x of [-5.9, -3.55, -1.6, 1.6, 3.55, 5.9])
      for (const z of [z0 + 0.1, z1]) {
        const w = 0.22;
        box(out, 'stone', [x - w, 1.6, z - w], [x + w, 2.55, z + w], granite);
        box(
          out,
          'stone',
          [x - w * 0.75, 2.55, z - w * 0.75],
          [x + w * 0.75, 4.2, z + w * 0.75],
          granite,
        );
      }
  }
  skirt(out, grow(body, 1.15), 4.05, grow(upper, 0.05), 6.05, tile, darkRed, body, detail);
  // Upper floor: a timber foot and dark red panels that lean outward to the eaves.
  walls(out, 'timber', upper, 5.8, 6.45, [0.3, 0.13, 0.055]);
  ring(out, 'timber', upper, 6.45, grow(upper, 0.95), 7.5, [1, -0.5], darkRed);
  if (detail > 1) {
    const c = corners(upper, 6.45),
      d = corners(grow(upper, 0.95), 7.5);
    FACING.forEach((n, i) => {
      const j = (i + 1) % 4,
        count = i % 2 ? 5 : 11;
      for (let k = 0; k <= count; k++) {
        const mix = (a, b, f) => a.map((v, m) => v + (b[m] - v) * f);
        const f0 = Math.max(0, k / count - 0.007 * (11 / count)),
          f1 = Math.min(1, k / count + 0.007 * (11 / count));
        face(
          out,
          'timber',
          [mix(c[i], c[j], f0), mix(c[i], c[j], f1), mix(d[i], d[j], f1), mix(d[i], d[j], f0)].map(
            (p) => [p[0] + n[0] * 0.05, p[1], p[2] + n[2] * 0.05],
          ),
          [n[0], -0.5, n[2]],
          red,
        );
      }
    });
  }
  // Great roof: hips below, gables above, three finials on the ridge.
  const eave = grow(upper, 1.4),
    [ye, yr, z] = [7.55, 9.95, 39.5],
    b = eave.z1 - z,
    yk = 8.75,
    zk = b * (1 - (yk - ye) / (yr - ye)),
    [a, g, e] = [eave.x1, 4.75, 5.3];
  for (const s of [-1, 1]) {
    face(
      out,
      'roof',
      [
        [-a, ye, z + s * b],
        [a, ye, z + s * b],
        [g, yk, z + s * zk],
        [-g, yk, z + s * zk],
      ],
      [0, 1, s],
      tile,
    );
    face(
      out,
      'roof',
      [
        [-e, yk, z + s * zk],
        [e, yk, z + s * zk],
        [e, yr, z],
        [-e, yr, z],
      ],
      [0, 1, s],
      tile,
    );
    face(
      out,
      'roof',
      [
        [s * a, ye, z - b],
        [s * a, ye, z + b],
        [s * g, yk, z + zk],
        [s * g, yk, z - zk],
      ],
      [s, 1, 0],
      tile,
    );
    face(
      out,
      'timber',
      [
        [s * g, yk - 0.02, z - zk],
        [s * g, yk - 0.02, z + zk],
        [s * g, yr, z],
      ],
      [s, 0, 0],
      darkWood,
    );
    if (detail > 1)
      for (const t of [-1, 1])
        face(
          out,
          'timber',
          [
            [s * (e + 0.02), yk - 0.1, z + t * (zk + 0.1)],
            [s * (e + 0.02), yk + 0.16, z + t * (zk + 0.02)],
            [s * (e + 0.02), yr + 0.06, z],
            [s * (e + 0.02), yr - 0.2, z],
          ],
          [s, 0, 0],
          paleWood,
        );
  }
  if (detail) {
    walls(out, 'timber', eave, ye - 0.16, ye, [0.42, 0.34, 0.16]);
    ring(out, 'timber', eave, ye - 0.16, grow(upper, 0.9), ye - 0.1, [0, -1], darkRed);
  }
  for (const x of [-3.1, 0, 3.1]) finial(out, x, yr - 0.05, z, 0.8, blackStone, detail);
  // Porch: skirt roof on two pairs of columns, and the tall gable with the name of the temple.
  const porch = { x0: -4.3, x1: 4.3, z0: 41.5, z1: 45 };
  const [py, pt] = [4.35, 6.25];
  face(
    out,
    'roof',
    [
      [porch.x0, py, porch.z1],
      [porch.x1, py, porch.z1],
      [2, pt, 43.1],
      [-2, pt, 43.1],
    ],
    [0, 1, 1],
    tile,
  );
  for (const s of [-1, 1])
    face(
      out,
      'roof',
      [
        [s * 4.3, py, porch.z1],
        [s * 4.3, py, porch.z0],
        [s * 2, pt, porch.z0],
        [s * 2, pt, 43.1],
      ],
      [s, 1, 0],
      tile,
    );
  if (detail) {
    face(
      out,
      'timber',
      [
        [porch.x0, py - 0.16, porch.z1],
        [porch.x1, py - 0.16, porch.z1],
        [porch.x1, py, porch.z1],
        [porch.x0, py, porch.z1],
      ],
      [0, 0, 1],
      darkRed,
    );
    floor(out, 'timber', porch.x0, porch.x1, porch.z0, porch.z1, py - 0.14, darkWood, -1);
    for (const x of [-3.5, -1.65, 1.65, 3.5]) {
      box(out, 'stone', [x - 0.25, 0.2, 43.55], [x + 0.25, 2.6, 44.05], granite);
      box(out, 'stone', [x - 0.18, 2.6, 43.62], [x + 0.18, 4.25, 43.98], granite);
    }
  }
  gablet(
    out,
    [0, 6.2, 43.2],
    [0, 0, 1],
    1.95,
    2.05,
    3.4,
    { roof: tile, face: blackStone, board: [0.5, 0.53, 0.54], carving: [0.3, 0.32, 0.12] },
    detail,
  );
  // Yellow board with the name of the temple in blue and red letters.
  box(out, 'metal', [-1.5, 5.98, 43.55], [1.5, 6.53, 43.68], signYellow);
  if (detail > 1) {
    box(out, 'metal', [-1.13, 6.53, 43.55], [1.13, 6.92, 43.68], signYellow);
    raster(out, 'metal', GREETING, 84, [-1.02, 1.05], [6.5, 6.86], 43.72, [0.05, 0.17, 0.62]);
    raster(out, 'metal', NAME, 103, [-1.38, 1.38], [6.04, 6.47], 43.72, [0.6, 0.06, 0.035]);
    // Pale arch that lifts the eave over the way in, dark below, and closed back to the roof.
    const at = (r, t, z = 45.06) => [r * Math.cos(t), 4.2 + r * 0.5 * Math.sin(t), z];
    const roofAt = (r, t) => 45.06 - Math.max(0, r * 0.5 * Math.sin(t) - 0.12);
    const [inside, outside] = [1.62, 1.95];
    for (let k = 0; k < 8; k++) {
      const [p, q] = [k, k + 1].map((v) => (Math.PI * v) / 8);
      face(
        out,
        'wall',
        [at(inside, p), at(outside, p), at(outside, q), at(inside, q)],
        [0, 0, 1],
        arch,
      );
      const middle = (p + q) / 2;
      face(
        out,
        'wall',
        [
          at(outside, p),
          at(outside, q),
          at(outside, q, roofAt(outside, q)),
          at(outside, p, roofAt(outside, p)),
        ].filter(
          (point, i, all) =>
            all.findIndex((o) => Math.hypot(...o.map((v, m) => v - point[m])) < 0.01) === i,
        ),
        [Math.cos(middle), Math.sin(middle), 0],
        arch,
      );
    }
    const under = Array.from({ length: 9 }, (_, k) => at(inside, (Math.PI * k) / 8, 45.03));
    face(out, 'timber', under, [0, 0, 1], darkWood);
    // White brackets on the porch roof below the gable.
    for (const x of [-1.32, -0.62, 0.62, 1.32]) {
      box(out, 'wall', [x - 0.19, 5.3, 43.4], [x + 0.19, 5.68, 44.02], white);
      box(out, 'wall', [x - 0.09, 5.68, 43.4], [x + 0.09, 5.95, 43.9], carving);
    }
  }
}

/** Porch of the inner range: tiled skirt and a red gable with a white name board. */
function innerPorch(out, x, z, dir, detail) {
  const looks = { roof: newTile, face: lattice, board: [0.55, 0.05, 0.03], carving };
  const f = MAIN.z1;
  const at = (u, y, d) => (dir > 0 ? [x + u, y, z + d] : [x + u, y, z - d]);
  const n = [0, 0, dir];
  face(
    out,
    'roof',
    [at(-3, 2.95, 1.5), at(3, 2.95, 1.5), at(1.9, 3.75, 0.2), at(-1.9, 3.75, 0.2)],
    [0, 1, dir],
    newTile,
  );
  for (const s of [-1, 1])
    face(
      out,
      'roof',
      [
        at(s * 3, 2.95, 1.5),
        at(s * 3, 2.95, -0.5),
        at(s * 1.9, 3.75, -0.5),
        at(s * 1.9, 3.75, 0.2),
      ],
      [s, 1, 0],
      newTile,
    );
  gablet(out, at(0, 3.55, 0.35), n, 1.9, 1.55, 2.6, looks, detail);
  if (!detail || !f) return;
  for (const s of [-1, 1]) {
    const [a, b] = [at(s * 2.4 - 0.14, 0, 0.95), at(s * 2.4 + 0.14, 2.95, 1.23)];
    box(
      out,
      'timber',
      a.map((v, i) => Math.min(v, b[i])),
      a.map((v, i) => Math.max(v, b[i])),
      darkWood,
    );
  }
  if (detail < 2) return;
  const [a, b] = [at(-1.15, 3.35, 0.42), at(1.15, 3.72, 0.5)];
  box(
    out,
    'metal',
    a.map((v, i) => Math.min(v, b[i])),
    a.map((v, i) => Math.max(v, b[i])),
    white,
  );
  const door = [at(-0.8, 1, -0.9), at(0.8, 1, -0.9), at(0.8, 2.9, -0.9), at(-0.8, 2.9, -0.9)];
  face(out, 'timber', door, n, darkRed);
  for (let k = 0; k < 4; k++) {
    const [c, d] = [at(-1.6, BASE, -0.4), at(1.6, 0.95 - k * 0.24, 0.1 + k * 0.32)];
    box(
      out,
      'stone',
      c.map((v, i) => Math.min(v, d[i])),
      c.map((v, i) => Math.max(v, d[i])),
      granite,
    );
  }
}

/** Wall around the precinct: white with a red coping, open at the gate. */
function precinct(out, detail) {
  const [x0, x1, z0, z1] = [-33.6, 33.4, -42.4, 42.6],
    t = 0.3;
  const run = (ax, az, bx, bz, coping) => {
    const lo = [Math.min(ax, bx) - t, BASE, Math.min(az, bz) - t],
      hi = [Math.max(ax, bx) + t, 2.9, Math.max(az, bz) + t];
    box(out, 'wall', lo, hi, white);
    if (!detail) return;
    box(out, 'wall', [lo[0] - 0.06, 2.9, lo[2] - 0.06], [hi[0] + 0.06, 3.2, hi[2] + 0.06], coping);
    // Sloping top.
    const alongX = Math.abs(bx - ax) > Math.abs(bz - az),
      r = { x0: lo[0] - 0.18, x1: hi[0] + 0.18, z0: lo[2] - 0.18, z1: hi[2] + 0.18 };
    for (const s of [-1, 1]) {
      const m = alongX ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2;
      const p = alongX
        ? [
            [r.x0, 3.2, s < 0 ? r.z0 : r.z1],
            [r.x1, 3.2, s < 0 ? r.z0 : r.z1],
            [r.x1, 3.6, m],
            [r.x0, 3.6, m],
          ]
        : [
            [s < 0 ? r.x0 : r.x1, 3.2, r.z0],
            [s < 0 ? r.x0 : r.x1, 3.2, r.z1],
            [m, 3.6, r.z1],
            [m, 3.6, r.z0],
          ];
      face(out, 'roof', p, alongX ? [0, 1, s] : [s, 1, 0], coping === red ? red : oldTile);
    }
  };
  run(x0, z1, -6.9, z1, red);
  run(6.9, z1, x1, z1, red);
  run(x1, z0, x1, z1, oldTile);
  run(x0, z0, x0, z1, red);
  run(x0, z0, x1, z0, red);
  floor(out, 'paving', x0, x1, z0, z1, 0, paving);
  if (!detail) return;
  // Grass between the paths and around the inner range.
  const strip = (a, b, c, d) => floor(out, 'grass', a, b, c, d, 0.05, green);
  strip(MAIN.x0 - 2, MAIN.x0 + 0.3, MAIN.z0 - 2, MAIN.z1);
  strip(MAIN.x1 - 0.3, MAIN.x1 + 2, MAIN.z0 - 2, MAIN.z1 - 3);
  strip(MAIN.x0 + 0.3, MAIN.x1 - 0.3, MAIN.z0 - 2, MAIN.z0 + 0.3);
  strip(x0 + 0.4, MAIN.x0 - 4.5, z0 + 0.4, 34);
  strip(x1 - 9, x1 - 0.4, z0 + 0.4, 16);
}

function temple(out, detail) {
  precinct(out, detail);
  range(
    out,
    MAIN,
    6.4,
    { roof: tile, gables: aged, northeast: { board: orange } },
    detail,
    detail ? [[4.05 - 2.4, 4.05 + 2.4]] : [],
  );
  range(out, SECOND, 4.2, { roof: oldTile, gables: detail > 1 ? aged : undefined }, detail);
  mainShrine(out, 0, -12.5, detail);
  shrineHall(out, -8.6, -4.3, detail);
  // Pavilion for prayer on the axis, and two open wings of the east range beside it.
  const court = { floor: granite, low: granite, high: darkWood, roof: oldTile };
  pavilion(out, rect(0, -0.1, 2.5), 0.6, 2.55, 5.2, [3, 3], court, detail, 0.75);
  if (detail) walls(out, 'timber', rect(0, -0.1, 2.34), 0.6, 1.35, darkRed);
  finial(out, 0, 5.15, -0.1, 0.75, blackStone, detail);
  if (detail)
    for (const wing of [
      { x0: 4.2, x1: 10.4, z0: -3.7, z1: 0.9 },
      { x0: -11.6, x1: -4.2, z0: -3.7, z1: 0.9 },
    ])
      pavilion(out, wing, 0.25, 2.4, 4.7, [4, 3], court, detail, 0.6);
  // Tall block over the north range.
  box(out, 'wall', [9.4, 0, -25], [15, 6.1, -9], white);
  hipped(
    out,
    { x0: 8.5, x1: 15.9, z0: -26, z1: -8 },
    6,
    8.5,
    oldTile,
    darkWood,
    { x0: 9.4, x1: 15, z0: -25, z1: -9 },
    detail,
    5.3,
    'z',
  );
  innerPorch(out, 0, MAIN.z1 - 0.4, 1, detail);
  mast(out, 0, 19.1, 11.2, detail);
  mast(out, 17.4, 18.9, 9.6, detail);
  hall(out, detail);
  gate(out, detail);
  const painted = {
    plinth: 4.1,
    wall: 3.3,
    base: 1.5,
    eave: 3.35,
    over: 5,
    top: 6.3,
    stone: granite,
    color: [0.5, 0.075, 0.025],
    pilaster: orange,
    door: ochre,
    roof: oldTile,
    board: skyBlue,
  };
  shrine(out, 17.5, 30.7, painted, detail);
  const small = {
    plinth: 2.3,
    wall: 1.75,
    base: 0.95,
    eave: 2.55,
    over: 2.9,
    top: 4.9,
    stone: blackStone,
    color: cream,
    pilaster: red,
    door: ochre,
    roof: slate,
    board: ochreDark,
  };
  shrine(out, 3, -36.4, small, detail);
  pavilion(
    out,
    { x0: -9.6, x1: -1.6, z0: -39.8, z1: -33.6 },
    0.55,
    3,
    4.9,
    [4, 2],
    { floor: granite, low: blackStone, high: white, roof: oldTile },
    detail,
  );
  shrine(
    out,
    -10.5,
    23.6,
    { ...small, plinth: 1.9, wall: 1.45, over: 2.5, top: 4.6, roof: oldTile, board: darkWood },
    detail,
  );
  pavilion(
    out,
    { x0: -9.6, x1: -6.4, z0: 27.2, z1: 31 },
    0.3,
    2.6,
    3.9,
    [2, 2],
    { floor: granite, low: red, high: red, roof: newTile },
    detail,
  );
}

const order = { over: ['foundation', 'wall', 'roof', 'trim'] };
export const buildSkyline = layered(
  outward((out) => temple(out, 0), { maxTriangles: 1000 }),
  order,
);
export const buildDistrict = layered(
  outward((out) => temple(out, 1), { maxTriangles: 4000 }),
  order,
);
export const buildMaster = layered(
  outward((out) => temple(out, 2), { maxTriangles: 16000 }),
  order,
);
