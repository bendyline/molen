/** MuBE: the 60 m concrete beam over an upper terrace, a stage court and a mosaic arrival court. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  boardform: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.87, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.94, metallic: 0 },
  mosaic: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91, metallic: 0 },
  water: {
    slot: 'foundation',
    localRef: 'palette:#384b4a',
    name: 'dark reflecting basins',
    roughness: 0.2,
    metallic: 0.1,
  },
  shadow: {
    slot: 'window',
    localRef: 'palette:#2c3130',
    name: 'recessed glazing and lamp slots',
    roughness: 0.4,
    metallic: 0.1,
  },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  leaves: {
    slot: 'trim',
    localRef: 'palette:#55702f',
    name: 'papyrus in the carp pool',
    roughness: 0.9,
    metallic: 0,
  },
};

const concrete = [0.33, 0.32, 0.295];
const slab = [0.17, 0.165, 0.155];
const mosaic = [0.52, 0.49, 0.44];
const water = [0.17, 0.23, 0.21];
const dark = [0.05, 0.055, 0.055];
const rust = [0.13, 0.075, 0.06];
const pond = [0.075, 0.095, 0.035];

// Levels above the arrival court, meters: the city's 3.02 m terrace and 7.41 m beam top.
const FOOT = -3;
const STAGE = 1.7;
const UPPER = 3.02;
const BEAM = 5.41;
const STEPS = [-14.7, -20.9];
const POND = -0.9;

// The strip along the west side: ramp to the upper court, carp pool, gallery wall.
const RAMP = [-33.4, -31.35];
const WALL = -26.9;
const PIER = [-30.4, -29.35];
const NORTH = -20.6;
const SOUTH = 10.6;
// The oblique wall of the court meets the pool wall here.
const END = 9.07;
// The gallery windows: the first post and the distance of the posts.
const POST = END - 1.4;
const BAY = (POST - NORTH - 0.35) / 4;

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

/** A level surface over a ring, facing up: a prism without its sides. */
function floor(out, slot, ring, y, color) {
  const level = {
    addQuad: () => {},
    addTriangle: (part, group, points, normal, ...rest) => {
      if (normal[1]) out.addTriangle(part, group, points, normal, ...rest);
    },
  };
  prism(level, slot, ring, y - 1, y, color, { bottom: false });
}

/** Walls along a path, seen from the right-hand side when walking it (north of an eastward path). */
function walls(out, path, y0, y1, slot = 'boardform', color = concrete, forward = 0) {
  for (let i = 0; i < path.length - 1; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [((b[1] - a[1]) / length) * forward, (-(b[0] - a[0]) / length) * forward];
    const p = ([x, z], y) => [x + n[0], y, z + n[1]];
    face(out, slot, [p(b, y0), p(a, y0), p(a, y1), p(b, y1)], color);
  }
}

function terraces(out, detail) {
  // Mosaic court at the Rua Alemanha level, with the walkway to the doors.
  floor(
    out,
    'mosaic',
    [
      [RAMP[0], 13.9],
      [-15.3, 18.4],
      [8.9, 18.4],
      [8.9, 15.7],
      [-6.5, 14.3],
      [-6.5, -3.7],
      [WALL, END],
      [WALL, SOUTH],
      [RAMP[1], SOUTH],
      [RAMP[1], 9.2],
      [RAMP[0], 9.2],
    ],
    0,
    mosaic,
  );
  floor(
    out,
    'mosaic',
    [
      [7.1, -20.9],
      [8.9, -20.9],
      [8.9, -5.8],
      [7.1, -5.8],
    ],
    0,
    mosaic,
  );
  floor(
    out,
    'paving',
    [
      [-6.5, 14.3],
      [8.9, 15.7],
      [8.9, -5.8],
      [7.1, -5.8],
      [7.1, STEPS[0]],
      [-6.5, STEPS[0]],
    ],
    STAGE,
    slab,
  );
  floor(
    out,
    'paving',
    [
      [8.9, -30.3],
      [35.2, -30.3],
      [35.2, 23.5],
      [27.2, 23.8],
      [27.3, 43],
      [3.7, 29.3],
      [1.9, 32.6],
      [-4.2, 29],
      [-2.4, 26.1],
      [-15.3, 18.4],
      [8.9, 18.4],
    ],
    UPPER,
    slab,
  );
  floor(
    out,
    'paving',
    [
      [-6.5, -30.3],
      [8.9, -30.3],
      [8.9, STEPS[1]],
      [-6.5, STEPS[1]],
    ],
    UPPER,
    slab,
  );
  floor(
    out,
    'paving',
    [
      [RAMP[0], NORTH],
      [RAMP[0], -24],
      [-22, -25],
      [-6.5, -30.3],
      [-6.5, -3.7],
      [WALL, END],
      [WALL, NORTH],
    ],
    UPPER,
    slab,
  );

  // Broad steps from the stage to the upper court.
  const rows = detail === 'skyline' ? 3 : 7;
  for (let i = 0; i < rows; i++) {
    const z = (k) => STEPS[0] + ((STEPS[1] - STEPS[0]) * k) / rows;
    const y = (k) => STAGE + ((UPPER - STAGE) * k) / rows;
    walls(
      out,
      [
        [7.1, z(i)],
        [-6.5, z(i)],
      ],
      y(i),
      y(i + 1),
      'paving',
      slab,
    );
    floor(
      out,
      'paving',
      [
        [-6.5, z(i)],
        [7.1, z(i)],
        [7.1, z(i + 1)],
        [-6.5, z(i + 1)],
      ],
      y(i + 1),
      slab,
    );
    walls(
      out,
      [
        [7.1, z(i + 1)],
        [7.1, z(i)],
      ],
      0,
      y(i + 1),
    );
  }

  // Ramp from the court to the upper terrace, open to the pool on its inner side.
  const [west, east] = RAMP;
  const ramp = (x, z, top) => [x, top ?? ((9.2 - z) / (9.2 - NORTH)) * UPPER, z];
  face(
    out,
    'mosaic',
    [ramp(west, 9.2), ramp(east, 9.2), ramp(east, NORTH), ramp(west, NORTH)],
    mosaic,
  );
  face(
    out,
    'boardform',
    [ramp(west, NORTH, FOOT), ramp(west, 9.2, FOOT), ramp(west, 9.2), ramp(west, NORTH)],
    concrete,
  );
  face(
    out,
    'boardform',
    [ramp(east, 9.2, POND), ramp(east, NORTH, POND), ramp(east, NORTH), ramp(east, 9.2)],
    concrete,
  );
  floor(
    out,
    'water',
    [
      [east, NORTH],
      [east, SOUTH],
      [WALL, SOUTH],
      [WALL, NORTH],
    ],
    POND,
    pond,
  );
  walls(
    out,
    [
      [east, 9.2],
      [east, SOUTH],
      [WALL, SOUTH],
      [WALL, END],
    ],
    POND,
    0,
  );
  walls(
    out,
    [
      [WALL, NORTH],
      [east, NORTH],
    ],
    POND,
    UPPER,
  );

  // Retaining walls between the levels.
  walls(
    out,
    [
      [-6.5, 14.3],
      [-6.5, -3.7],
    ],
    0,
    STAGE,
  );
  walls(
    out,
    [
      [8.9, 15.7],
      [-6.5, 14.3],
    ],
    0,
    STAGE,
  );
  walls(
    out,
    [
      [-6.5, STEPS[1]],
      [-6.5, -3.7],
    ],
    STAGE,
    UPPER,
  );
  walls(
    out,
    [
      [-6.5, -3.7],
      [WALL, END],
    ],
    0,
    UPPER,
  );
  gallery(out, detail);
  walls(
    out,
    [
      [-15.3, 18.4],
      [8.9, 18.4],
    ],
    0,
    UPPER,
  );
  walls(
    out,
    [
      [8.9, 18.4],
      [8.9, 15.7],
    ],
    0,
    UPPER,
  );
  walls(
    out,
    [
      [8.9, 15.7],
      [8.9, -5.8],
    ],
    STAGE,
    UPPER,
  );
  walls(
    out,
    [
      [8.9, -5.8],
      [8.9, STEPS[1]],
    ],
    0,
    UPPER,
  );
  walls(
    out,
    [
      [8.9, STEPS[1]],
      [7.1, STEPS[1]],
    ],
    0,
    UPPER,
  );
  walls(
    out,
    [
      [7.1, STEPS[0]],
      [7.1, -5.8],
    ],
    0,
    STAGE,
  );
  walls(
    out,
    [
      [7.1, -5.8],
      [8.9, -5.8],
    ],
    0,
    STAGE,
  );

  // Outer walls down into the ground.
  walls(
    out,
    [
      [RAMP[0], NORTH],
      [RAMP[0], -24],
    ],
    FOOT,
    UPPER,
  );
  walls(
    out,
    [
      [RAMP[0], -24],
      [-22, -25],
      [-6.5, -30.3],
      [8.9, -30.3],
      [35.2, -30.3],
      [35.2, 23.5],
      [27.2, 23.8],
      [27.3, 43],
      [3.7, 29.3],
      [1.9, 32.6],
      [-4.2, 29],
      [-2.4, 26.1],
      [-15.3, 18.4],
    ],
    FOOT,
    UPPER,
  );
  walls(
    out,
    [
      [-15.3, 18.4],
      [RAMP[0], 13.9],
      [RAMP[0], 9.2],
    ],
    FOOT,
    0,
  );
}

/** Boarded wall over the carp pool: a strip of gallery windows between posts, on a ledge just above the water. */
function gallery(out, detail) {
  const [sill, head, deep] = [-0.15, 1.15, 0.55];
  // The oblique wall of the court cuts the south end of the strip.
  const end = END - deep * 0.67;
  if (detail !== 'master') {
    walls(
      out,
      [
        [WALL, END],
        [WALL, NORTH],
      ],
      POND,
      UPPER,
    );
    if (detail === 'district')
      for (let k = 0; k < 4; k++)
        walls(
          out,
          [
            [WALL, POST - 0.35 - BAY * k],
            [WALL, POST + 0.35 - BAY * (k + 1)],
          ],
          sill,
          head,
          'shadow',
          dark,
          0.05,
        );
    return;
  }
  walls(
    out,
    [
      [WALL, END],
      [WALL, NORTH],
    ],
    head,
    UPPER,
  );
  prism(
    out,
    'boardform',
    [
      [WALL - 0.45, NORTH],
      [WALL - 0.45, END],
      [WALL, END],
      [WALL + deep, end],
      [WALL + deep, NORTH],
    ],
    POND - 0.05,
    sill,
    concrete,
    { bottom: false },
  );
  face(
    out,
    'boardform',
    [
      [WALL, head, NORTH],
      [WALL + deep, head, NORTH],
      [WALL + deep, head, end],
      [WALL, head, END],
    ],
    concrete,
  );
  walls(
    out,
    [
      [WALL + deep, end],
      [WALL + deep, NORTH],
    ],
    sill,
    head,
    'shadow',
    dark,
  );
  for (let k = 0; k < 5; k++) {
    const z = POST - BAY * k;
    if (k)
      box(
        out,
        'boardform',
        [WALL, sill, k === 4 ? NORTH : z - 0.35],
        [WALL + deep, head, z + 0.35],
        concrete,
      );
    else
      prism(
        out,
        'boardform',
        [
          [WALL, z - 0.35],
          [WALL, END],
          [WALL + deep, end],
          [WALL + deep, z - 0.35],
        ],
        sill,
        head,
        concrete,
        { bottom: false },
      );
    if (k < 4)
      for (const t of [1, 2]) {
        const at = z - 0.35 - ((BAY - 0.7) * t) / 3;
        box(
          out,
          'rail',
          [WALL + deep - 0.1, sill, at - 0.04],
          [WALL + deep, head, at + 0.04],
          rust,
        );
      }
  }
}

/** What stands in the pool: papyrus in two long clumps, slabs to step on and boulders. */
function planting(out) {
  const mid = (RAMP[1] + WALL) / 2;
  const leaf = (a, b, c, shade) => {
    for (const points of [
      [a, b, c],
      [a, c, b],
    ])
      out.addTriangle(
        'leaves',
        'papyrus',
        points,
        [0, 1, 0],
        [
          [0, 0],
          [1, 0],
          [0.5, 1],
        ],
        shade,
      );
  };
  const clump = (x, z, r, tall, seed) => {
    for (let i = 0; i < 16; i++) {
      const out1 = Math.sqrt((i + 0.4) / 16) * r;
      const turn = i * 2.39996 + seed;
      const top = [
        x + Math.cos(turn) * out1,
        POND + tall * (1 - 0.5 * (out1 / r) ** 2),
        z + Math.sin(turn) * out1,
      ];
      const shade = i % 3 ? [0.1, 0.18, 0.035] : [0.16, 0.25, 0.055];
      for (let k = 0; k < 6; k++) {
        const [u, v] = [turn + (k * Math.PI) / 3, turn + (k * Math.PI) / 3 + 0.5];
        const tip = (w, d, y) => [top[0] + Math.cos(w) * d, top[1] + y, top[2] + Math.sin(w) * d];
        leaf(top, tip(u, 0.42, -0.16), tip(v, 0.36, -0.12), shade);
      }
    }
  };
  for (const [z, r, tall] of [
    [-8.4, 1.15, 1.5],
    [-10.4, 1.1, 1.2],
    [-14.6, 1.2, 1.4],
    [-17, 0.95, 1.1],
  ])
    clump(mid - 0.5, z, r, tall, z);
  for (const [x, z] of [
    [mid + 0.9, -12.4],
    [mid + 0.8, -18.6],
  ])
    box(out, 'paving', [x - 0.5, POND, z - 0.5], [x + 0.5, POND + 0.22, z + 0.5], concrete);
  for (const z of [-12, -16])
    prism(
      out,
      'boardform',
      [
        [-0.45, 0.1],
        [-0.2, 0.42],
        [0.3, 0.35],
        [0.46, -0.1],
        [0.1, -0.4],
        [-0.35, -0.3],
      ].map(([a, b]) => [mid - 1.2 + a, z + b]),
      POND - 0.05,
      POND + 0.4,
      slab,
      { bottom: false },
    );
}

/** Steel stair from the upper court down to the stage, under the edge of the beam. */
function stair(out) {
  const [z0, z1, run] = [-5.4, -4.5, 2.3];
  for (const z of [z0, z1]) {
    beam(out, 'rail', [8.95, UPPER - 0.1, z], [8.9 - run, STAGE + 0.05, z], 0.06, 0.22, rust);
    beam(out, 'rail', [8.95, UPPER + 0.95, z], [8.9 - run, STAGE + 0.95, z], 0.05, 0.05, rust);
    beam(out, 'rail', [8.9 - run, STAGE, z], [8.9 - run, STAGE + 0.95, z], 0.05, 0.05, rust);
  }
  for (let i = 1; i < 7; i++) {
    const [x, y] = [8.9 - (run * i) / 7, UPPER - ((UPPER - STAGE) * i) / 7];
    box(out, 'rail', [x - 0.15, y - 0.04, z0], [x + 0.15, y, z1], rust);
  }
}

function openings(out, detail) {
  // Doors at the end of the walkway, the strip window under the stage and the gallery entrance.
  walls(
    out,
    [
      [8.9, 18.2],
      [8.9, 15.9],
    ],
    0.02,
    2.16,
    'shadow',
    dark,
    0.05,
  );
  const under = (x) => [x, 14.3 + ((x + 6.5) / 15.4) * 1.4];
  walls(out, [under(8.4), under(-4.6)], 0.4, 1.12, 'shadow', dark, 0.05);
  const along = (t) => [-6.5 - 15.5 * t, -3.7 + 9.7 * t];
  walls(out, [along(0.02), along(0.24)], 0.02, 2.3, 'shadow', dark, 0.05);
  if (detail !== 'master') return;
  for (let x = -4.6; x < 8.5; x += 1.3)
    walls(out, [under(x + 0.07), under(x)], 0.4, 1.12, 'rail', rust, 0.09);
  walls(out, [under(8.4), under(-4.6)], 0.73, 0.78, 'rail', rust, 0.09);
  walls(
    out,
    [
      [8.9, 17.1],
      [8.9, 17.02],
    ],
    0.02,
    2.16,
    'rail',
    rust,
    0.09,
  );
}

function pools(out) {
  const corners = [
    [-4, 22.7],
    [27.1, 22.7],
    [27.1, 41.9],
  ];
  floor(out, 'water', corners, UPPER + 0.16, water);
  for (let i = 0; i < 3; i++) {
    const [a, b] = [corners[i], corners[(i + 1) % 3]];
    beam(
      out,
      'boardform',
      [a[0], UPPER + 0.12, a[1]],
      [b[0], UPPER + 0.12, b[1]],
      0.35,
      0.34,
      concrete,
    );
  }
  floor(
    out,
    'water',
    [
      [-25.6, 12.4],
      [-21.2, 12.4],
      [-20.2, 13.6],
      [-21.2, 14.8],
      [-24, 14.2],
      [-26.2, 13.3],
    ],
    0.05,
    dark,
  );
}

function railings(out, detail) {
  const lines = [
    [
      [-6.35, -3.4, STAGE],
      [-6.35, 14.1, STAGE],
    ],
    [
      [-6.35, 14.1, STAGE],
      [8.7, 15.5, STAGE],
    ],
    [
      [-6.7, -20.6, UPPER],
      [-6.7, -3.8, UPPER],
      [WALL + 0.2, END - 0.4, UPPER],
      [WALL + 0.2, NORTH - 0.15, UPPER],
      [RAMP[1] - 0.12, NORTH - 0.15, UPPER],
      [RAMP[1] - 0.12, 9.1, 0],
    ],
    [
      [9.1, -20.9, UPPER],
      [9.1, -5.45, UPPER],
    ],
    [
      [9.1, -4.45, UPPER],
      [9.1, 18.6, UPPER],
      [-15, 18.6, UPPER],
    ],
    [
      [6.95, -20.9, UPPER],
      [6.95, STEPS[0], STAGE],
      [6.95, -5.7, STAGE],
    ],
  ];
  const heights = detail === 'master' ? [0.95, 0.42] : [0.95];
  for (const line of lines)
    for (let i = 0; i < line.length - 1; i++) {
      const [a, b] = [line[i], line[i + 1]];
      for (const h of heights)
        beam(out, 'rail', [a[0], a[2] + h, a[1]], [b[0], b[2] + h, b[1]], 0.06, 0.06, rust);
      const count = Math.max(
        1,
        Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail === 'master' ? 2 : 6)),
      );
      for (let k = 0; k < count; k++) {
        const t = k / count;
        const [x, z, y] = a.map((v, j) => v + (b[j] - v) * t);
        beam(out, 'rail', [x, y - 0.02, z], [x, y + 0.93, z], 0.06, 0.06, rust);
      }
    }
}

function portico(out, detail) {
  box(out, 'boardform', [-30.4065, BEAM, -5.993], [30.4065, 7.41, 5.993], concrete);
  box(out, 'boardform', [PIER[0], POND - 0.05, -5.52], [PIER[1], BEAM, 5.51], concrete);
  box(out, 'boardform', [28.3, UPPER - 0.02, -5.52], [30.4, BEAM, 5.51], concrete);
  if (detail !== 'master') return;
  for (const [x, z, long] of [
    [-15, 2.5, 1.2],
    [-6, -1, 2.6],
    [4, 1.5, 2.6],
    [14, -2, 1.2],
    [21, 2, 2.6],
  ])
    face(
      out,
      'shadow',
      [
        [x, BEAM - 0.04, z],
        [x + long, BEAM - 0.04, z],
        [x + long, BEAM - 0.04, z + 0.9],
        [x, BEAM - 0.04, z + 0.9],
      ],
      dark,
    );
}

function mube(out, detail) {
  terraces(out, detail);
  portico(out, detail);
  pools(out);
  if (detail === 'skyline') return;
  openings(out, detail);
  railings(out, detail);
  if (detail !== 'master') return;
  planting(out);
  stair(out);
}

export const buildModel = (out) => mube(out, 'master');
export const buildDistrict = (out) => mube(out, 'district');
export const buildSkyline = (out) => mube(out, 'skyline');
