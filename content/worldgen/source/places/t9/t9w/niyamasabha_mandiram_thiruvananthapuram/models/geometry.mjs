/**
 * Kerala Legislative Assembly (Niyamasabha Mandiram, 1998) in Thiruvananthapuram from open
 * photographs of 2006 to 2025: a four-storey hall with a gallery behind slender white columns with
 * stepped brackets, a tiled parapet all around, a deck with a tiled edge, a broad stair in red and
 * black stripes, the round gold emblem, and the pink tiered roof of the chamber in the middle.
 *
 * Meters. +Z is the garden front in the east, +X runs north along it. The origin is the middle of
 * the mapped outline, which is the edge of the deck; zero is the ground at the side roads. Laser
 * heights of ICESat-2 give the deck and the flat roof, four solved photographs the parts between.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  column: { graph: 'concrete_plain', slot: 'wall', roughness: 0.8, metallic: 0 },
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.86, metallic: 0 },
  stair: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.7, metallic: 0 },
  tile: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.85, metallic: 0 },
  metal: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.55, metallic: 0.05 },
  flat: { graph: 'membrane', slot: 'roof', roughness: 0.92, metallic: 0 },
  fine: { graph: 'metal_painted', slot: 'trim', roughness: 0.4, metallic: 0 },
  gold: { graph: 'metal_painted', slot: 'trim', roughness: 0.42, metallic: 0.35 },
};

const white = [0.8, 0.79, 0.75],
  cream = [0.66, 0.59, 0.45],
  pale = [0.74, 0.71, 0.63],
  red = [0.2, 0.024, 0.026],
  dark = [0.035, 0.032, 0.03],
  pane = [0.045, 0.055, 0.065],
  bars = [0.2, 0.19, 0.17],
  tiles = [0.56, 0.2, 0.115],
  pink = [0.62, 0.17, 0.18],
  maroon = [0.11, 0.04, 0.042],
  concrete = [0.42, 0.39, 0.34],
  roofing = [0.46, 0.43, 0.38],
  brown = [0.17, 0.05, 0.035],
  stepRed = [0.33, 0.035, 0.034],
  stepBlack = [0.028, 0.028, 0.03],
  board = [0.36, 0.022, 0.035],
  gold = [0.6, 0.45, 0.16],
  goldDark = [0.4, 0.28, 0.08];

// Column planes, walls behind the gallery and eave, measured from the middle.
const X = 40.6,
  Z = 46.05,
  WALL_X = 37.9,
  WALL_Z = 43.05,
  EAVE_X = 41.8,
  EAVE_Z = 47.37,
  DECK = 5.1,
  PLAZA = 0,
  BASE = -5.7,
  RIM = 21.87,
  SOFFIT = 22.35,
  ROOF = 22.55;
const DECK_X = 47.3,
  DECK_Z = 53.1;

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
      Math.abs(n[0]) > 0.7 ? [p[2], p[1]] : Math.abs(n[2]) > 0.7 ? [p[0], p[1]] : [p[0], p[2]],
    color,
  );
}

/** A vertical plane: `at(u, y, d)` lies `d` in front of it, `half` is its half length. */
const plane = (axis, sign, base, half) => ({
  at: (u, y, d) => (axis === 'z' ? [u, y, sign * (base + d)] : [sign * (base + d), y, u]),
  n: axis === 'z' ? [0, 0, sign] : [sign, 0, 0],
  half,
});
const around = (x, z) => [
  plane('z', 1, z, x),
  plane('z', -1, z, x),
  plane('x', 1, x, z),
  plane('x', -1, x, z),
];
/** Column planes; `set` is the way back to the wall, `inside` the half length of that wall. */
const SIDES = around(X, Z).map((w) => ({
  ...w,
  set: w.n[2] ? Z - WALL_Z : X - WALL_X,
  inside: w.n[2] ? WALL_X : WALL_Z,
}));

function patch(out, slot, w, [u0, u1], [y0, y1], d, color) {
  face(out, slot, [w.at(u0, y0, d), w.at(u1, y0, d), w.at(u1, y1, d), w.at(u0, y1, d)], w.n, color);
}
function block(out, slot, w, [u0, u1], [y0, y1], [d0, d1], color) {
  const a = w.at(u0, y0, d0),
    b = w.at(u1, y1, d1);
  box(
    out,
    slot,
    a.map((v, i) => Math.min(v, b[i])),
    a.map((v, i) => Math.max(v, b[i])),
    color,
  );
}

/** Sweeps a profile of [distance, height] points along a plane; ends are mitred or cut. */
function sweep(out, w, profile, looks, from, to) {
  for (let i = 0; i + 1 < profile.length; i++) {
    const [d0, y0] = profile[i],
      [d1, y1] = profile[i + 1],
      [slot, color] = looks[i];
    const a = (d) => from ?? -w.half - d,
      b = (d) => to ?? w.half + d;
    // The profile runs outward along the bottom, up the face and back inward.
    const turn = [y1 - y0, d0 - d1];
    const zero = w.at(0, 0, 0),
      out1 = w.at(0, turn[1], turn[0]).map((v, k) => v - zero[k]);
    face(
      out,
      slot,
      [w.at(a(d0), y0, d0), w.at(b(d0), y0, d0), w.at(b(d1), y1, d1), w.at(a(d1), y1, d1)],
      out1,
      color,
    );
  }
}

const WINDOWS = [
  [6.1, 8.1],
  [10.8, 12.6],
  [15.15, 16.95],
  [19.42, 21.45],
];
/** Around the southeast corner the two lower rows stand higher and are taller, for six bays. */
const CORNER = [[6.4, 9.35], [10.75, 13.7], ...WINDOWS.slice(2)];
const rows = (w, k, bays) =>
  (w.n[2] === 1 && k < 6) || (w.n[0] === -1 && k >= bays - 6) ? CORNER : WINDOWS;

/**
 * Columns of a side: count and width of its bays, the thicker columns at the thirds, and the
 * columns without a pilaster behind them. Those are read from the front and the north side; the
 * photograph of the south side shows none of the six next to the front either.
 */
const stations = (w) =>
  w.n[2]
    ? { bays: 36, pitch: 2.23, thick: [13, 23], bare: [2, 4, 6, 30, 32, 34] }
    : {
        bays: 40,
        pitch: 2.265,
        thick: [13, 27],
        bare: [2, 4, 6, 16, 18, 20, 22, 24, 34, 36, 38, ...(w.n[0] < 0 ? [35, 37, 39] : [])],
      };
/** Under the canopy the columns end on its roof. */
const covered = (w, u) => w.n[2] === 1 && Math.abs(u) < 7.4;

function facades(out, detail) {
  for (const w of SIDES) {
    const { bays, pitch, thick, bare } = stations(w),
      { set, inside } = w;
    face(
      out,
      'wall',
      [
        w.at(-inside, DECK - 0.3, -set),
        w.at(inside, DECK - 0.3, -set),
        w.at(inside, SOFFIT + 0.05, -set),
        w.at(-inside, SOFFIT + 0.05, -set),
      ],
      w.n,
      red,
    );
    const at = (k) => (k - bays / 2) * pitch;
    const glass = (from, to, band) => patch(out, 'fine', w, [from, to], band, 0.05 - set, pane);
    if (!detail) for (const band of WINDOWS) glass(0.1 - inside, inside - 0.1, band);
    else if (detail < 2) {
      const runs = [0.1 - inside, at(6), at(bays - 6), inside - 0.1];
      for (const [i, k] of [1, 6, bays - 1].entries())
        for (const band of rows(w, k, bays)) glass(runs[i], runs[i + 1], band);
    } else
      for (let k = 1; k < bays - 1; k++)
        for (const band of rows(w, k, bays)) {
          const u = at(k + 0.5),
            [a, b] = [u - 0.92, u + 0.92];
          if (covered(w, u) && band[0] < 8) continue;
          glass(a, b, band);
          patch(out, 'fine', w, [u - 0.05, u + 0.05], band, 0.1 - set, bars);
          patch(out, 'fine', w, [a, b], [band[1] - 0.62, band[1] - 0.52], 0.1 - set, bars);
        }
    for (let k = 1; k < bays; k++)
      column(out, w, at(k), thick.includes(k) ? 0.31 : 0.175, detail, !bare.includes(k));
  }
  // The last columns of two sides cross at the corner; a pier ends the walls behind them.
  const pier = (x, z, [x0, x1], [z0, z1], [y0, y1]) =>
    box(
      out,
      'column',
      [Math.min(x * x0, x * x1), y0, Math.min(z * z0, z * z1)],
      [Math.max(x * x0, x * x1), y1, Math.max(z * z0, z * z1)],
      white,
    );
  const tall = [DECK - 0.3, SOFFIT + 0.05],
    [a, b] = [40.14, 45.3];
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      if (!detail) {
        pier(x, z, [X - 0.8, X], [Z - 0.8, Z], tall);
        continue;
      }
      pier(x, z, [a - 0.175, a + 0.175], [Z - 0.95, Z], tall);
      pier(x, z, [X - 0.8, X], [b - 0.175, b + 0.175], tall);
      pier(x, z, [WALL_X - 0.05, 38.04], [WALL_Z - 0.05, 43.18], tall);
      for (const [reach, low, high] of STEPS) {
        pier(x, z, [a - 0.17, a + 0.17], [Z - 0.3, Z + reach], [low, high]);
        pier(x, z, [X - 0.3, X + reach], [b - 0.17, b + 0.17], [low, high]);
      }
    }
}

/** Reach, lower and upper edge of the bracket steps below the eave. */
const STEPS = [
  [0.25, 19.95, 20.55],
  [0.5, 20.55, 21.15],
  [0.88, 21.15, SOFFIT + 0.05],
];

/**
 * Slender white column with steps that carry the eave. A beam below the ceiling of the gallery
 * joins it to the wall, most often to a cream pilaster on it.
 */
function column(out, w, u, half, detail, backed) {
  const y = [covered(w, u) ? 9.9 : DECK - 0.3, SOFFIT + 0.05];
  // From far away the white fronts and the deep flanks read as one broader stripe.
  const wide = detail ? half : Math.max(half, 0.6);
  patch(out, 'column', w, [u - wide, u + wide], y, 0, white);
  if (!detail) return;
  const flank = (s, [y0, y1], [d0, d1], color = white) => {
    const toward = w.at(s, 0, 0).map((v, i) => v - w.at(0, 0, 0)[i]);
    const x = u + s * half;
    face(
      out,
      'column',
      [w.at(x, y0, d0), w.at(x, y0, d1), w.at(x, y1, d1), w.at(x, y1, d0)],
      toward,
      color,
    );
  };
  const under = (low, d0, d1) =>
    face(
      out,
      'column',
      [
        w.at(u - half, low, d0),
        w.at(u + half, low, d0),
        w.at(u + half, low, d1),
        w.at(u - half, low, d1),
      ],
      [0, -1, 0],
      cream,
    );
  if (detail < 2) for (const s of [-1, 1]) flank(s, y, [-w.set, 0], pale);
  else {
    const back = -0.8,
      front = backed ? 0.72 - w.set : -w.set,
      beam = 21.1;
    if (backed) patch(out, 'column', w, [u - half, u + half], [y[0], beam], front, cream);
    const points = [
      [u - half, y[0]],
      [u + half, y[0]],
      [u + half, beam],
      [u - half, beam],
    ];
    face(
      out,
      'column',
      points.map(([a, b]) => w.at(a, b, back)),
      w.n.map((v) => -v),
      white,
    );
    under(beam, front, back);
    for (const s of [-1, 1]) {
      flank(s, y, [back, 0]);
      if (backed) flank(s, y, [-w.set, front], cream);
      flank(s, [beam, y[1]], [front, back], cream);
    }
  }
  const steps = detail > 1 ? STEPS : [[0.7, 20.4, SOFFIT]];
  for (const [reach, low, high] of steps) {
    patch(out, 'column', w, [u - half, u + half], [low, high], reach, white);
    under(low, 0, reach);
    for (const s of [-1, 1]) flank(s, [low, high], [0, reach]);
  }
}

/** White eave, sloping band of tiles and white cap: a tall parapet around the sunken flat roof. */
function fascia(out, detail) {
  const profile = [
    [-4.5, SOFFIT],
    [-0.3, SOFFIT],
    [-0.3, RIM],
    [0, RIM],
    [0, 22.4],
    [-0.1, 22.4],
    [-1.55, 25.4],
    [-1.47, 25.4],
    [-1.47, 25.8],
    [-2, 25.8],
    [-2, ROOF - 0.05],
  ];
  const looks = [
    ['column', cream],
    ['column', cream],
    ['column', cream],
    ['column', white],
    ['column', white],
    ['tile', tiles],
    ['column', white],
    ['column', white],
    ['column', white],
    ['column', white],
  ];
  const far = [0, 3, 4, 6, 9, 10];
  const sides = around(EAVE_X, EAVE_Z);
  for (const w of sides) {
    if (detail) sweep(out, w, profile, looks);
    else
      sweep(
        out,
        w,
        far.map((i) => profile[i]),
        [looks[0], looks[3], looks[5], looks[7], looks[9]],
      );
    if (detail > 1) {
      const { bays, pitch, thick } = stations(w);
      // Joints of the parapet above the thicker columns and beside the southeast corner.
      for (const k of w.n[2] === 1 ? [1, ...thick] : thick) {
        const u = (k - bays / 2) * pitch;
        face(
          out,
          'fine',
          [
            w.at(u - 0.05, 22.48, -0.08),
            w.at(u + 0.05, 22.48, -0.08),
            w.at(u + 0.05, 25.36, -1.47),
            w.at(u - 0.05, 25.36, -1.47),
          ],
          w.at(0, 1, 2).map((v, i) => v - w.at(0, 0, 0)[i]),
          brown,
        );
      }
    }
  }
  const x = EAVE_X - 1.95,
    z = EAVE_Z - 1.95;
  face(
    out,
    'flat',
    [
      [-x, ROOF, -z],
      [x, ROOF, -z],
      [x, ROOF, z],
      [-x, ROOF, z],
    ],
    [0, 1, 0],
    roofing,
  );
}

/** Rooms on the flat roof, as far as the laser and the view over the city show them. */
function plantRooms(out) {
  for (const [x0, x1, z0, z1, top] of [
    [24, 30, -26.5, -12.4, 25.5],
    [-35, -26, -26, -14, 25.5],
    [22, 28, 32, 42.5, 26.5],
    [-12, 8, -27, -19, 26.4],
  ])
    box(out, 'flat', [x0, ROOF - 0.1, z0], [x1, top, z1], [0.6, 0.56, 0.48]);
}

/** Deck around the hall with its tiled edge, and the open ground floor below it. */
function deck(out, detail) {
  const profile = [
    [-7.5, 4.1],
    [0, 4.1],
    [0, 4.5],
    [-0.09, 4.5],
    [-0.72, 5.62],
    [-0.65, 5.62],
    [-0.65, 5.88],
    [-0.95, 5.88],
    [-0.95, DECK - 0.02],
  ];
  const looks = [
    ['column', concrete],
    ['column', white],
    ['column', white],
    ['tile', tiles],
    ['column', white],
    ['column', white],
    ['column', white],
    ['column', white],
  ];
  const shape = detail ? profile : [profile[1], profile[2], profile[4], profile[7]],
    skins = detail ? looks : [looks[1], looks[3], looks[5]];
  const sides = around(DECK_X, DECK_Z),
    [south, north] = [FLIGHTS[0].x[0], FLIGHTS[0].x.at(-1)];
  for (const [i, w] of sides.entries()) {
    if (i) {
      sweep(out, w, shape, skins);
      continue;
    }
    sweep(out, w, shape, skins, undefined, south);
    sweep(out, w, shape, skins, north, undefined);
    // Landing at the head of the stair, with the ceiling below it.
    const landing = (y, toward) =>
      face(
        out,
        'stair',
        [
          [south, y, Z - 0.5],
          [north, y, Z - 0.5],
          [north, y, DECK_Z],
          [south, y, DECK_Z],
        ],
        toward,
        concrete,
      );
    landing(DECK, [0, 1, 0]);
    if (!detail) continue;
    landing(4.1, [0, -1, 0]);
    for (const [u, s] of [
      [south, 1],
      [north, -1],
    ])
      face(
        out,
        'column',
        [profile[1], profile[2], profile[4], profile[7], [-0.95, 4.1]].map(([d, y]) =>
          w.at(u, y, d),
        ),
        [s, 0, 0],
        white,
      );
  }
  const [x, z] = [DECK_X - 0.9, DECK_Z - 0.9];
  const floor = (x0, x1, z0, z1) =>
    face(
      out,
      'stair',
      [
        [x0, DECK, z0],
        [x1, DECK, z0],
        [x1, DECK, z1],
        [x0, DECK, z1],
      ],
      [0, 1, 0],
      concrete,
    );
  floor(-x, x, -z, Z - 0.5);
  floor(-x, south, Z - 0.5, z);
  floor(north, x, Z - 0.5, z);
  // Recessed ground floor: brown wall, dark shop fronts, and square posts below the deck edge.
  box(out, 'wall', [-X, BASE, -Z], [X, 4.15, Z], brown);
  box(
    out,
    'stair',
    [-DECK_X + 0.8, BASE, -DECK_Z + 0.8],
    [DECK_X - 0.8, PLAZA + 0.12, DECK_Z - 0.8],
    concrete,
  );
  if (!detail) return;
  for (const w of SIDES) {
    const { bays, pitch } = stations(w),
      span = pitch * 3,
      count = Math.floor(bays / 3);
    for (let k = 0; k < count; k++) {
      const u = (k - (count - 1) / 2) * span;
      patch(out, 'fine', w, [u - span * 0.41, u + span * 0.41], [PLAZA + 0.5, 3.5], 0.06, dark);
    }
  }
  // One post at every fourth bay; the stair takes the place of the two in the middle.
  for (const [i, w] of sides.entries())
    for (const s of [-1, 1])
      for (const k of i > 1 ? [3, 7, 11, 15, 19] : i ? [1, 5, 9, 13, 17] : [9, 13, 17]) {
        const u = s * k * stations(w).pitch;
        block(out, 'column', w, [u - 0.3, u + 0.3], [PLAZA, 4.15], [-1.5, -0.9], cream);
      }
}

/**
 * Three flights of 6, 12 and 13 steps, each wider than the one above. `x` holds the edges of the
 * black and red stripes from south to north; the flights grow more to the south, as photographed.
 */
const FLIGHTS = [
  { z: [DECK_Z, 54.9], y: [DECK, 4.11], x: [-8.7, -5.75, -5.1, -4.45, 3.95, 4.55, 5.15, 7.9] },
  { z: [54.9, 58.5], y: [4.11, 2.14], x: [-10.75, -7.4, -6.6, -5.85, 4.05, 4.7, 5.4, 8.85] },
  { z: [58.5, 62.3], y: [2.14, PLAZA], x: [-13.6, -9.3, -8.6, -7.8, 4.05, 4.8, 5.65, 9.7] },
];

function stair(out, detail) {
  for (const { z, y, x } of FLIGHTS) {
    const rise = y[0] - y[1],
      count = detail > 1 ? Math.round(rise / 0.165) : detail ? 3 : 1,
      ends = [x[0], x.at(-1)];
    const strip = (a, b, points, toward, color) =>
      face(
        out,
        'stair',
        [
          [a, ...points[0]],
          [b, ...points[0]],
          [b, ...points[1]],
          [a, ...points[1]],
        ],
        toward,
        color,
      );
    for (let i = 0; i + 1 < x.length; i++) {
      const [a, b] = [x[i], x[i + 1]],
        color = i % 2 ? stepRed : stepBlack;
      if (detail < 2) {
        strip(
          a,
          b,
          [
            [y[0], z[0]],
            [y[1], z[1]],
          ],
          [0, 1, 1],
          color,
        );
        continue;
      }
      for (let k = 0; k < count; k++) {
        const top = y[0] - (rise * k) / count,
          low = y[0] - (rise * (k + 1)) / count,
          z0 = z[0] + ((z[1] - z[0]) * k) / count,
          z1 = z[0] + ((z[1] - z[0]) * (k + 1)) / count;
        strip(
          a,
          b,
          [
            [top, z0],
            [top, z1],
          ],
          [0, 1, 0],
          color,
        );
        strip(
          a,
          b,
          [
            [top, z1],
            [low, z1],
          ],
          [0, 0, 1],
          color,
        );
      }
    }
    // White cheek walls down to the ground.
    for (const s of [-1, 1]) {
      const edge = s < 0 ? ends[0] : ends[1],
        [x0, x1] = [edge - s * 0.02, edge + s * 0.4],
        tops = [
          [y[0] + 0.4, z[0] - 0.02],
          [y[1] + 0.5, z[1] + 0.05],
        ];
      for (const [at, toward] of [
        [x0, -s],
        [x1, s],
      ])
        face(
          out,
          'column',
          [
            [at, BASE, tops[0][1]],
            [at, BASE, tops[1][1]],
            [at, ...tops[1]],
            [at, ...tops[0]],
          ],
          [toward, 0, 0],
          white,
        );
      strip(x0, x1, tops, [0, 1, 0], white);
      strip(x0, x1, [[BASE, tops[1][1]], tops[1]], [0, 0, 1], white);
      strip(x0, x1, [[BASE, tops[0][1]], tops[0]], [0, 0, -1], white);
    }
    for (const [i, toward] of [
      [1, 1],
      [0, -1],
    ])
      strip(
        ...ends,
        [
          [BASE, z[i]],
          [y[i], z[i]],
        ],
        [0, 0, toward],
        concrete,
      );
  }
}

/** Canopy with a tiled edge over the doors, the gold letters and the round emblem above it. */
function entrance(out, detail) {
  const back = WALL_Z - 0.05,
    end = 49.5,
    middle = 0.15,
    half = 7.7;
  const slope = [
    [half, 8.64, end],
    [half - 0.65, 9.7, end - 0.65],
  ];
  const slab = (reach, [y0, y1], z) =>
    box(out, 'column', [middle - reach, y0, back], [middle + reach, y1, z], white);
  slab(half, [8.17, 8.66], end);
  slab(half - 0.62, [9.66, 9.96], end - 0.62);
  const [low, high] = slope;
  const at = (s, [x, y, z]) => [middle + s * x, y, z];
  face(out, 'tile', [at(-1, low), at(1, low), at(1, high), at(-1, high)], [0, 1, 1], tiles);
  for (const s of [-1, 1])
    face(
      out,
      'tile',
      [at(s, [low[0], low[1], back]), at(s, low), at(s, high), at(s, [high[0], high[1], back])],
      [s, 1, 0],
      tiles,
    );
  if (detail) {
    for (const x of [-6.3, -2.2, 2.2, 6.3]) {
      const post = (y0, y1, reach) =>
        box(
          out,
          'column',
          [middle + x - 0.2, y0, end - 1.4],
          [middle + x + 0.2, y1, end - 0.75 + reach],
          white,
        );
      post(DECK - 0.1, 8.2, 0);
      if (detail < 2) continue;
      post(7.35, 7.75, 0.2);
      post(7.77, 8.19, 0.45);
    }
    box(out, 'fine', [-7.2, DECK - 0.1, back - 0.2], [7.5, 8.2, back + 0.15], dark);
    if (detail > 1)
      for (let x = -6; x < 7; x += 1.1)
        box(out, 'fine', [x - 0.04, DECK, back], [x + 0.04, 8.2, back + 0.21], bars);
  }
  emblem(out, detail);
  if (detail > 1) {
    // Two rows of gold letters on dark plates.
    box(out, 'fine', [-5.75, 10.2, Z + 0.03], [6.1, 11.12, Z + 0.12], dark);
    box(out, 'fine', [-2.75, 11.14, Z + 0.03], [3.05, 11.76, Z + 0.12], dark);
    raster(out, 'gold', FONT_ROWS, FONT_COLUMNS, [-5.3, 5.7], [10.36, 11], Z + 0.17, gold);
    raster(out, 'gold', STATE, 86, [-2.5, 2.8], [11.18, 11.74], Z + 0.17, gold);
  }
  // Red sign board on posts behind the parapet, with the name in Malayalam.
  box(out, 'fine', [-7.1, 24.9, 42.9], [7.5, 28.35, 43.2], board);
  for (const x of detail ? [-6.6, -2.2, 2.6, 7] : [])
    box(out, 'fine', [x - 0.1, ROOF - 0.05, 42.6], [x + 0.1, 28, 42.88], bars);
  if (detail > 1) raster(out, 'fine', NAME, 121, [-4.25, 4.75], [27.2, 28.1], 43.28, white);
  if (detail > 1) tube(out, 'fine', [0.15, ROOF - 0.05, 42.3], [0.15, 34.1, 42.3], 0.06, white, 6);
}

/** Gold disc with two elephants that raise their trunks to a crown. */
function emblem(out, detail) {
  const [cx, cy, r] = [0.1, 15.87, 4.1],
    q = r / 4.65,
    z = Z + 0.45,
    n = detail > 1 ? 40 : detail ? 20 : 12;
  const ring = Array.from({ length: n }, (_, k) => {
    const a = (2 * Math.PI * k) / n;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  /** A flat shape given from the middle of the disc. */
  const disc = (points, d, color, size = q) =>
    face(
      out,
      'gold',
      points.map(([x, y]) => [cx + x * size, cy + y * size, d]),
      [0, 0, 1],
      color,
    );
  disc(ring, z, gold, 1);
  face(
    out,
    'gold',
    ring.map(([x, y]) => [cx + x, cy + y, Z + 0.02]),
    [0, 0, -1],
    goldDark,
  );
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % n];
    face(
      out,
      'gold',
      [
        [cx + a[0], cy + a[1], Z + 0.02],
        [cx + b[0], cy + b[1], Z + 0.02],
        [cx + b[0], cy + b[1], z],
        [cx + a[0], cy + a[1], z],
      ],
      [a[0] + b[0], a[1] + b[1], 0],
      gold,
    );
  });
  if (!detail) return;
  const oval = (x, y, a, b, k = 14) =>
    Array.from({ length: k }, (_, i) => {
      const t = (2 * Math.PI * i) / k;
      return [x + a * Math.cos(t), y + b * Math.sin(t)];
    });
  const steps = detail > 1 ? 14 : 8;
  for (const s of [-1, 1]) {
    disc(oval(s * 2.45, 0.05, 1.25, 0.85, steps), z + 0.05, goldDark);
    disc(oval(s * 1.25, 0.75, 0.62, 0.62, steps), z + 0.1, goldDark);
    if (detail < 2) continue;
    for (const [x, w] of [
      [3.3, 0.22],
      [2.75, 0.2],
      [1.95, 0.22],
      [1.45, 0.2],
    ])
      disc(
        [
          [s * (x - w), -1.75],
          [s * (x + w), -1.75],
          [s * (x + w), -0.3],
          [s * (x - w), -0.3],
        ],
        z + 0.15,
        goldDark,
      );
    const trunk = [
      [0.95, 1.05, 0.26],
      [0.55, 1.7, 0.22],
      [0.4, 2.3, 0.17],
      [0.6, 2.75, 0.12],
    ];
    for (let i = 0; i + 1 < trunk.length; i++) {
      const [a, b, w] = trunk[i],
        [c, d, v] = trunk[i + 1];
      disc(
        [
          [s * (a - w), b],
          [s * (a + w), b],
          [s * (c + v), d],
          [s * (c - v), d],
        ],
        z + 0.2,
        goldDark,
      );
    }
  }
  if (detail > 1) {
    disc(oval(0, 0.35, 0.42, 0.5, 12), z + 0.25, goldDark);
    disc(oval(0, -2.55, 2.6, 0.34, 12), z + 0.05, goldDark);
    disc(oval(0, -0.9, 0.3, 0.7, 10), z + 0.3, goldDark);
  }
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
/** "Niyamasabhamandiram" in Malayalam script. */
const NAME = [
  [12, 16, 98, 102],
  [11, 13, 14, 17, 97, 99, 101, 103],
  [11, 12, 15, 17, 97, 98, 101, 103],
  [
    2, 5, 7, 10, 15, 17, 20, 27, 29, 30, 34, 39, 44, 48, 49, 53, 56, 57, 61, 66, 70, 73, 78, 83, 87,
    91, 93, 97, 101, 103, 107, 111,
  ],
  [
    1, 3, 4, 8, 9, 11, 15, 17, 19, 21, 22, 24, 26, 28, 29, 31, 33, 35, 36, 40, 43, 45, 47, 50, 51,
    53, 56, 58, 60, 63, 65, 67, 69, 71, 72, 74, 77, 79, 80, 84, 86, 89, 90, 94, 95, 97, 101, 103,
    105, 108, 110, 112,
  ],
  [
    0, 2, 5, 7, 10, 12, 15, 17, 19, 20, 22, 24, 26, 28, 29, 31, 33, 34, 37, 38, 39, 41, 43, 44, 47,
    49, 52, 54, 56, 58, 60, 61, 63, 67, 69, 70, 73, 75, 76, 78, 80, 82, 83, 84, 86, 88, 91, 93, 96,
    98, 101, 103, 105, 107, 109, 113, 116, 120,
  ],
  [
    0, 2, 5, 7, 10, 12, 15, 17, 18, 20, 22, 24, 26, 28, 30, 31, 33, 34, 37, 38, 39, 41, 42, 44, 47,
    49, 52, 54, 57, 58, 59, 61, 62, 66, 73, 75, 76, 78, 80, 82, 83, 84, 86, 88, 91, 93, 94, 97, 101,
    103, 105, 106, 109, 110, 112, 113, 115, 117, 119, 121,
  ],
  [
    0, 2, 5, 7, 10, 12, 15, 17, 19, 20, 22, 24, 26, 28, 29, 31, 33, 34, 36, 38, 39, 41, 42, 44, 47,
    49, 52, 54, 57, 58, 59, 61, 62, 66, 73, 75, 76, 78, 80, 81, 83, 84, 86, 88, 91, 93, 94, 98, 101,
    103, 105, 106, 108, 110, 112, 113, 115, 116, 119, 121,
  ],
  [
    0, 2, 5, 7, 10, 12, 15, 17, 19, 21, 23, 24, 25, 27, 29, 31, 33, 34, 35, 37, 39, 41, 43, 44, 47,
    49, 52, 54, 56, 58, 60, 61, 63, 67, 69, 70, 73, 75, 76, 78, 79, 81, 83, 84, 86, 88, 91, 93, 96,
    98, 101, 103, 105, 106, 108, 110, 112, 113, 115, 116, 119, 121,
  ],
  [
    0, 2, 5, 7, 10, 11, 15, 17, 20, 22, 23, 27, 28, 30, 33, 37, 39, 41, 43, 45, 47, 49, 52, 54, 56,
    58, 60, 62, 66, 67, 69, 71, 72, 74, 76, 80, 82, 84, 86, 88, 91, 93, 96, 98, 101, 103, 105, 107,
    108, 110, 111, 113, 115, 117, 119, 121,
  ],
  [
    1, 3, 5, 7, 9, 11, 15, 17, 21, 29, 33, 41, 43, 45, 48, 49, 53, 57, 60, 62, 63, 67, 70, 73, 76,
    84, 87, 88, 91, 93, 94, 97, 101, 103, 106, 107, 109, 112, 116, 120,
  ],
];
/** "Kerala Niyamasabha" in Malayalam script. */
const STATE = [
  [44, 47],
  [47, 48],
  [
    2, 4, 11, 12, 20, 22, 28, 30, 37, 39, 41, 42, 47, 48, 51, 52, 54, 55, 62, 64, 69, 70, 73, 74,
    82, 84,
  ],
  [
    1, 2, 3, 5, 10, 11, 12, 13, 18, 20, 22, 23, 26, 27, 30, 31, 36, 37, 39, 41, 42, 44, 47, 48, 50,
    51, 52, 54, 55, 56, 57, 58, 60, 62, 63, 66, 68, 69, 70, 73, 74, 75, 78, 79, 81, 82, 84, 86,
  ],
  [
    0, 1, 3, 4, 5, 6, 9, 10, 13, 14, 18, 19, 21, 24, 25, 28, 31, 32, 36, 37, 39, 40, 43, 44, 47, 48,
    49, 50, 52, 53, 55, 56, 58, 59, 60, 61, 63, 64, 65, 66, 67, 68, 71, 72, 75, 76, 78, 79, 80, 81,
    85, 86,
  ],
  [
    0, 1, 4, 5, 8, 15, 17, 18, 21, 22, 23, 24, 25, 26, 28, 29, 30, 31, 39, 40, 43, 44, 47, 48, 49,
    50, 52, 53, 55, 56, 58, 59, 60, 61, 63, 64, 65, 66, 67, 68, 71, 72, 75, 76, 78, 79, 80, 81, 82,
    83,
  ],
  [
    0, 1, 3, 5, 6, 8, 9, 10, 13, 14, 15, 16, 17, 18, 20, 21, 23, 24, 25, 26, 28, 29, 31, 32, 39, 40,
    43, 44, 47, 48, 49, 50, 52, 53, 55, 56, 58, 59, 60, 61, 62, 63, 65, 66, 67, 68, 71, 72, 75, 76,
    78, 79, 80, 81, 82, 85,
  ],
  [
    0, 1, 3, 4, 5, 7, 9, 10, 13, 14, 16, 17, 18, 19, 20, 21, 23, 24, 26, 28, 31, 32, 36, 37, 39, 40,
    43, 44, 47, 48, 50, 51, 53, 54, 55, 56, 57, 58, 60, 61, 62, 63, 65, 66, 71, 72, 75, 76, 78, 79,
    80, 81, 85, 86,
  ],
  [
    1, 5, 7, 13, 14, 16, 18, 19, 21, 24, 26, 32, 36, 37, 39, 40, 42, 43, 47, 48, 51, 58, 60, 66, 68,
    69, 71, 72, 75, 78, 80, 81, 82, 86,
  ],
  [25, 26],
  [25, 32],
];
const FONT = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  G: [15, 16, 16, 19, 17, 17, 15],
  I: [14, 4, 4, 4, 4, 4, 14],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  V: [17, 17, 17, 17, 17, 10, 4],
  Y: [17, 17, 10, 4, 4, 4, 4],
};
const TEXT = [...'KERALA LEGISLATIVE ASSEMBLY'];
const FONT_COLUMNS = TEXT.length * 6 - 1;
const FONT_ROWS = Array.from({ length: 7 }, (_, r) => {
  const runs = [];
  TEXT.forEach((sign, i) => {
    const row = FONT[sign]?.[r] ?? 0;
    for (let c = 0; c < 5; c++) {
      if (!(row & (16 >> c))) continue;
      let last = c;
      while (last < 4 && row & (16 >> (last + 1))) last++;
      runs.push(i * 6 + c, i * 6 + last + 1);
      c = last;
    }
  });
  return runs;
});

/** Corners of a long octagon: half sizes, and half lengths of its facets. */
const octagon = ([hx, hz, lz, sx], y) => [
  [hx, y, -lz],
  [hx, y, lz],
  [sx, y, hz],
  [-sx, y, hz],
  [-hx, y, lz],
  [-hx, y, -lz],
  [-sx, y, -hz],
  [sx, y, -hz],
];

/** Faces between two rings, looking away from the middle (up when `lift` says so). */
function band(out, slot, low, high, color, lift = 0) {
  low.forEach((p, i) => {
    const j = (i + 1) % low.length,
      toward = [(p[0] + low[j][0]) / 2, 0, (p[2] + low[j][2]) / 2],
      size = Math.hypot(toward[0], toward[2]);
    const aim = [toward[0] / size, lift, toward[2] / size];
    if (Math.hypot(high[i][0] - high[j][0], high[i][2] - high[j][2]) < 1e-6)
      face(out, slot, [p, low[j], high[i]], aim, color);
    else face(out, slot, [p, low[j], high[j], high[i]], aim, color);
  });
}

/** Roof of one tier: sheet, thin edge and dark underside back to the drum below. */
function tier(out, eave, y, high, drum, detail) {
  const edge = octagon(eave, y),
    top = octagon(eave, y + 0.28);
  band(out, 'metal', top, high, pink, 1.2);
  if (!detail) return;
  band(out, 'metal', edge, top, maroon);
  band(out, 'metal', edge, octagon(drum, y + 0.05), maroon, -3);
}

/** Pink roof of the chamber: three tiers over dark drums, with an open gable at each ridge end. */
function chamberRoof(out, detail) {
  const drum0 = [16.8, 22.55, 11.9, 6.85],
    drum1 = [13.8, 18.1, 9.7, 5.5],
    drum2 = [7.6, 12.4, 5.85, 2.3],
    eave1 = [17.7, 23.45, 12.4, 7.25],
    eave2 = [16, 20.35, 10.9, 6.45],
    eave3 = [9.65, 14.5, 7.75, 2.85];
  band(out, 'wall', octagon(drum0, ROOF - 0.1), octagon(drum0, 24.8), maroon);
  tier(out, eave1, 24.7, octagon(drum1, 28.35), drum0, detail);
  band(out, 'wall', octagon(drum1, 28.2), octagon(drum1, 30.9), maroon);
  tier(out, eave2, 30.75, octagon(drum2, 36.35), drum1, detail);
  band(out, 'wall', octagon(drum2, 36.2), octagon(drum2, 39.6), maroon);
  // Posts of the two drums.
  if (detail > 1)
    for (const [drum, y0, y1] of [
      [drum1, 28.35, 30.75],
      [drum2, 36.45, 39.35],
    ]) {
      const ring = octagon(drum, 0);
      ring.forEach((p, i) => {
        const q = ring[(i + 1) % 8],
          length = Math.hypot(q[0] - p[0], q[2] - p[2]),
          count = Math.max(2, Math.round(length / 1.7)),
          n = normalize([q[2] - p[2], 0, p[0] - q[0]]),
          s = n[0] * (p[0] + q[0]) + n[2] * (p[2] + q[2]) > 0 ? 1 : -1;
        for (let k = 0; k < count; k++) {
          const t = (k + 0.5) / count,
            w = 0.16 / length,
            at = (f, y) => [
              p[0] + (q[0] - p[0]) * f + n[0] * s * 0.04,
              y,
              p[2] + (q[2] - p[2]) * f + n[2] * s * 0.04,
            ];
          face(
            out,
            'fine',
            [at(t - w, y0), at(t + w, y0), at(t + w, y1), at(t - w, y1)],
            [n[0] * s, 0, n[2] * s],
            [0.3, 0.2, 0.19],
          );
        }
      });
    }
  // Top roof: eight slopes up to the foot of the gables, then two steeper ones to the ridge.
  const foot = 44.2,
    w = 3,
    ridge = 47.05,
    end = 7.7;
  const high = octagon([w, end, end, w], foot);
  tier(out, eave3, 39.35, high, drum2, detail);
  for (const s of [-1, 1]) {
    const reach = end + 0.8;
    face(
      out,
      'metal',
      [
        [s * (w + 0.12), foot - 0.12, -reach],
        [s * (w + 0.12), foot - 0.12, reach],
        [0, ridge, reach],
        [0, ridge, -reach],
      ],
      [s, 1, 0],
      pink,
    );
    if (detail)
      face(
        out,
        'metal',
        [
          [s * (w + 0.12), foot - 0.34, -reach],
          [s * (w + 0.12), foot - 0.34, reach],
          [0, ridge - 0.22, reach],
          [0, ridge - 0.22, -reach],
        ],
        [-s, -1, 0],
        maroon,
      );
    if (detail > 1)
      face(
        out,
        'metal',
        [
          [s * (w + 0.12), foot - 0.34, -reach],
          [s * (w + 0.12), foot - 0.34, reach],
          [s * (w + 0.12), foot - 0.12, reach],
          [s * (w + 0.12), foot - 0.12, -reach],
        ],
        [s, 0, 0],
        maroon,
      );
    face(
      out,
      'fine',
      [
        [-w, foot - 0.1, s * end],
        [w, foot - 0.1, s * end],
        [0, ridge - 0.12, s * end],
      ],
      [0, 0, s],
      dark,
    );
    if (detail < 2) continue;
    for (const side of [-1, 1])
      face(
        out,
        'metal',
        [
          [side * (w + 0.12), foot - 0.34, s * reach],
          [0, ridge - 0.22, s * reach],
          [0, ridge, s * reach],
          [side * (w + 0.12), foot - 0.12, s * reach],
        ],
        [0, 0, s],
        maroon,
      );
    for (let k = -4; k <= 4; k++) {
      const x = k * 0.55,
        y = ridge - 0.3 - (Math.abs(x) * (ridge - foot)) / w;
      face(
        out,
        'fine',
        [
          [x - 0.05, foot, s * (end + 0.06)],
          [x + 0.05, foot, s * (end + 0.06)],
          [x + 0.05, y - 0.05, s * (end + 0.06)],
          [x - 0.05, y - 0.05, s * (end + 0.06)],
        ],
        [0, 0, s],
        [0.3, 0.2, 0.19],
      );
    }
  }
}

function assembly(out, detail) {
  facades(out, detail);
  fascia(out, detail);
  deck(out, detail);
  stair(out, detail);
  entrance(out, detail);
  chamberRoof(out, detail);
  if (detail) plantRooms(out);
}

const order = { over: ['foundation', 'roof', 'wall', 'trim'] };
export const buildSkyline = layered(
  outward((out) => assembly(out, 0), { maxTriangles: 1000 }),
  order,
);
export const buildDistrict = layered(
  outward((out) => assembly(out, 1), { maxTriangles: 4000 }),
  order,
);
export const buildMaster = layered(
  outward((out) => assembly(out, 2), { maxTriangles: 16000 }),
  order,
);
