/**
 * The Victoria Tower's skyline and district levels, from its master's dimensions
 * (buildVictoria in gothic-heritage-tower-models.mjs). Simplification left the skyline without its
 * lanterns, crown and flag and folded the tall windows over each other; here the walls, turrets and
 * roof are closed surfaces and the thin ironwork gets fewer, wider bars. The nearer levels are
 * reductions of the master.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { transform } from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  box,
  face,
  openBox,
  pipe,
  ribbon,
  rod,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94, metallic: 0 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.88, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.84, metallic: 0 },
  shadow: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
  carvedstone: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.94, metallic: 0 },
};

const stone = [0.77, 0.64, 0.42],
  trim = [0.87, 0.75, 0.53],
  slate = [0.31, 0.37, 0.35],
  gold = [0.88, 0.64, 0.2],
  iron = [0.14, 0.2, 0.19],
  dark = [0.075, 0.085, 0.085];
const unit = (v) => v.map((value) => value / Math.hypot(...v));
const mix = (a, b, t) => a.map((value, axis) => value + (b[axis] - value) * t);
// Glass with its thin iron bars.
const glass = mix(dark, trim, 0.1);

// The walls stand 10.075 m from the axis; what they show lies between the turrets, 7.6 m each way.
const WALL = 10.075,
  HALF = 7.6;
const sides = [0, 1, 2, 3].map((side) => (side * Math.PI) / 2);
/** Three tall lancets a storey: foot, spring line, width. The north and east sides have all three. */
const LANCETS = [
  { y: 3.3, spring: 14, rise: 2.5, w: 2.9, depth: 0.7 },
  { y: 20.5, spring: 31.2, rise: 2.55, w: 3.16, depth: 0.85 },
  { y: 46.5, spring: 65, rise: 2.55, w: 3.16, depth: 0.85 },
];
const PORCH = { x: 0, y: 0, spring: 11.7, rise: 5.9, w: 8.4, depth: 2.1 };
const SMALL = [
  [37, 41],
  [71.4, 75.5],
];
const BANDS = [18.4, 34.6, 42.3, 68.9, 76.8];

/** Points of a pointed arch from its left to its right foot, as the master curves it. */
function arch({ x, spring, rise, w }, cuts) {
  return cuts.map((t) => [
    x + (t * w) / 2,
    spring + (rise * Math.sqrt(4 - (Math.abs(t) + 1) ** 2)) / Math.sqrt(3),
  ]);
}
const CURVE = [
  [-1, 0, 1],
  [-1, -0.5, 0, 0.5, 1],
];

function rect(out, slot, [x0, x1], [y0, y1], z, color, way = 1) {
  const points = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ];
  face(out, slot, points, color, [0, 0, way]);
}

/** A flat pane in the shape of a window, in triangles from its apex. */
function pane(out, slot, window, cuts, z, color) {
  const head = arch(window, cuts);
  const ring = [[head[0][0], window.y], ...head, [head.at(-1)[0], window.y]];
  const top = head[(head.length - 1) / 2];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    if (a === top || b === top) return;
    const points = [top, b, a].map(([x, y]) => [x, y, z]);
    out.addTriangle(slot, 'palette:#ffffff', points, [0, 0, 1], points, color);
  });
}

/** Jambs of an opening in a wall at `z`, and the wall beside its pointed head up to `top`. */
function opening(out, window, cuts, z, top) {
  const head = arch(window, cuts);
  const inner = z - window.depth;
  for (let i = 1; i < head.length; i++) {
    const [a, b] = [head[i - 1], head[i]];
    const spandrel = [
      [...a, z],
      [...b, z],
      [b[0], top, z],
      [a[0], top, z],
    ];
    face(out, 'limestone', spandrel, stone, [0, 0, 1]);
    if (window !== PORCH) continue;
    const soffit = [
      [...a, inner],
      [...b, inner],
      [...b, z],
      [...a, z],
    ];
    face(out, 'limestone', soffit, stone, [0, -1, 0]);
  }
  for (const [x, y] of [head[0], head.at(-1)]) {
    const jamb = [
      [x, window.y, inner],
      [x, y, inner],
      [x, y, z],
      [x, window.y, z],
    ];
    face(out, 'limestone', jamb, stone, [window.x - x, 0, 0]);
  }
}

/** The wall between openings of one row, from `y0` to `y1`. */
function piers(out, windows, y0, y1, z, way = 1, half = HALF) {
  const edges = [-half, ...windows.flatMap(({ x, w }) => [x - w / 2, x + w / 2]), half];
  for (let i = 0; i < edges.length; i += 2)
    rect(out, 'limestone', [edges[i], edges[i + 1]], [y0, y1], z, stone, way);
}

function wall(out, level, side) {
  const porch = side > 1;
  const cuts = CURVE[level];
  const rows = LANCETS.map((row) => [-4.15, 0, 4.15].map((x) => ({ ...row, x })));
  if (porch) rows[0] = [PORCH];
  let y = 0;
  for (const row of rows) {
    const { y: foot, spring, rise } = row[0];
    const cut = level || row[0] === PORCH;
    const top = spring + rise + 0.05;
    if (cut) {
      if (foot > y) piers(out, [], y, foot, WALL);
      piers(out, row, foot, top, WALL);
      for (const window of row) {
        opening(out, window, cuts, WALL, top);
      }
      // One dark pane runs on behind the wall, over the heads and under the sills.
      const { depth } = row[0];
      if (foot) rect(out, 'shadow', [-6.6, 6.6], [foot - depth, top + depth], WALL - depth, glass);
      y = top;
    } else
      for (const window of row) {
        pane(out, 'shadow', window, cuts, WALL + 0.1, glass);
        rect(
          out,
          'limestone',
          [window.x - 0.18, window.x + 0.18],
          [foot, spring],
          WALL + 0.2,
          trim,
        );
      }
    if (!level || row[0] === PORCH) continue;
    for (const { x, w } of row) {
      for (const s of [-1, 1]) {
        rect(
          out,
          'limestone',
          [x + s * 0.51 - 0.07, x + s * 0.51 + 0.07],
          [foot, spring + 0.8],
          9.6,
          trim,
        );
        // A steep gable of mouldings over each window.
        const from = [x + s * (w / 2 + 0.31), spring + 0.55, WALL + 0.2];
        ribbon(out, 'limestone', from, [x, top + 1.3, WALL + 0.2], 0.22, trim, [0, 0, 1]);
      }
      const middle = (foot + spring) / 2;
      rect(out, 'limestone', [x - w / 2, x + w / 2], [middle, middle + 0.3], 9.7, trim);
    }
  }
  piers(out, [], y, 80.4, WALL);
  for (const [foot, top] of SMALL) {
    if (level) {
      for (let i = -3; i <= 3; i++) {
        const window = { x: i * 1.62, y: foot, spring: top - 0.75, rise: 0.69, w: 0.95 };
        pane(out, 'shadow', window, CURVE[0], WALL + 0.06, dark);
      }
    } else rect(out, 'shadow', [-5.4, 5.4], [foot, top - 0.3], WALL + 0.1, mix(dark, stone, 0.36));
  }
  for (const band of BANDS) {
    if (!level) {
      rect(out, 'limestone', [-HALF, HALF], [band, band + 0.6], WALL + 0.15, trim);
      continue;
    }
    openBox(out, 'limestone', [-HALF, band, WALL], [HALF, band + 0.35, 10.42], trim, '-x +x -z');
    rect(
      out,
      'limestone',
      [-HALF, HALF],
      [band + 0.55, band + 1.75],
      WALL + 0.06,
      mix(stone, trim, 0.5),
    );
  }
  if (level)
    for (const x of [-7.4, -6.35, 6.35, 7.4])
      rect(out, 'limestone', [x - 0.1, x + 0.1], [2, 78.8], WALL + 0.12, trim);
}

/** West and south arches open into one hall with a ceiling and the royal doorway on the north. */
function porch(out, level) {
  const cuts = CURVE[level];
  const inner = WALL - PORCH.depth,
    hall = 8.15,
    top = 18.85;
  for (const angle of sides.slice(2)) {
    const side = transform(out, angle);
    const arc = arch(PORCH, cuts);
    const crown = PORCH.spring + PORCH.rise + 0.05;
    piers(side, [PORCH], 0, crown, inner, -1, hall);
    rect(side, 'limestone', [-hall, hall], [crown, top], inner, stone, -1);
    for (let i = 1; i < arc.length; i++) {
      const [a, b] = [arc[i - 1], arc[i]];
      const points = [
        [...a, inner],
        [...b, inner],
        [b[0], crown, inner],
        [a[0], crown, inner],
      ];
      face(side, 'limestone', points, stone, [0, 0, -1]);
    }
    if (!level) continue;
    // Five mouldings frame the arch; iron gates with gilded rails stand in it.
    const ring = (grow) => {
      const around = arch({ ...PORCH, w: PORCH.w + 2 * grow, rise: PORCH.rise + grow }, cuts);
      return [[-4.2 - grow, 0], ...around, [4.2 + grow, 0]];
    };
    const [near, far] = [ring(0), ring(0.85)];
    for (let i = 1; i < near.length; i++) {
      const points = [near[i - 1], near[i], far[i], far[i - 1]].map(([x, y]) => [
        x,
        y,
        WALL + 0.12,
      ]);
      face(side, 'limestone', points, trim, [0, 0, 1]);
    }
    for (let x = -3.6; x < 4; x += 1.2)
      rod(side, 'metal', [x, 0, 10.2], [x, 3.9, 10.2], 0.16, [0.15, 0.18, 0.16]);
    for (const y of [1.4, 3.6])
      strut(side, 'metal', [-4.2, y, 10.2], [4.2, y, 10.2], 0.14, 0.14, gold);
    for (const x of [-6.1, 6.1])
      rect(side, 'limestone', [x - 0.4, x + 0.4], [9.4, 12], WALL + 0.25, trim);
  }
  const corner = (angle, facing) => {
    const side = transform(out, angle);
    rect(side, 'limestone', [-hall, hall], [0, top], -hall, stone);
    if (facing && level) rect(side, 'wood', [-3.6, 3.6], [0, 8.4], -hall + 0.1, [0.17, 0.14, 0.11]);
  };
  corner(-Math.PI / 2, true);
  corner(Math.PI, false);
  const ceiling = [
    [-hall, top, -hall],
    [hall, top, -hall],
    [hall, top, hall],
    [-hall, top, hall],
  ];
  face(out, 'limestone', ceiling, stone, [0, -1, 0]);
}

/** Round the axis of a turret at [x, z], its flat sides to the compass points. */
function octagon(out, slot, [x, z], profile, color, skip = []) {
  for (let i = 0; i < 8; i++) {
    const middle = (i * Math.PI) / 4;
    if (skip.includes(i)) continue;
    const at = (turn, [y, r]) => {
      const a = middle + (turn * Math.PI) / 8;
      return [x + r * Math.sin(a), y, z + r * Math.cos(a)];
    };
    for (let j = 1; j < profile.length; j++) {
      const [low, high] = [profile[j - 1], profile[j]];
      const rise = high[0] - low[0],
        shrink = low[1] - high[1];
      const way = [rise * Math.sin(middle), shrink, rise * Math.cos(middle)];
      if (low[1] && high[1])
        face(out, slot, [at(-1, low), at(1, low), at(1, high), at(-1, high)], color, way);
      else {
        // A cap or a tip is one triangle a side, counterclockwise seen from outside.
        const points = low[1]
          ? [at(-1, low), at(1, low), at(0, high)]
          : [at(1, high), at(-1, high), at(0, low)];
        out.addTriangle(slot, 'palette:#ffffff', points, unit(way), points, color);
      }
    }
  }
}

/** Four octagonal turrets, each with a two-storey open lantern, a spire and a gilded ball. */
function turret(out, level, sx, sz) {
  const at = [sx * 9.53, sz * 9.51];
  // The sides within the walls are left out: 0 looks to +z, 2 to +x.
  const inward = (Math.round((Math.atan2(-sx, -sz) * 4) / Math.PI) + 8) % 8;
  const hidden = [inward, (inward + 1) % 8, (inward + 7) % 8];
  const shaft = level
    ? [
        [0, 2.35],
        [0.8, 2.18],
        [78.7, 2.18],
      ]
    : [
        [0, 2.2],
        [78.7, 2.2],
      ];
  octagon(out, 'limestone', at, shaft, stone, [inward]);
  if (level) {
    for (const y of BANDS)
      octagon(
        out,
        'limestone',
        at,
        [
          [y, 2.2],
          [y + 0.35, 2.44],
          [y + 0.8, 2.2],
        ],
        trim,
        hidden,
      );
    for (let i = 0; i < 8; i++) {
      if (hidden.includes(i)) continue;
      const side = transform(out, (i * Math.PI) / 4, [at[0], 0, at[1]]);
      // Blind tracery on the shaft is a paler field.
      for (const y of [3.8, 23.7, 47.5])
        rect(side, 'limestone', [-0.55, 0.55], [y, y + 8.9], 2.08, mix(stone, trim, 0.6));
    }
  }
  const ring = (y0, y1, r = 2.39) => {
    octagon(
      out,
      'limestone',
      at,
      [
        [y0, 0],
        [y0, r],
        [y1, r],
        [y1, 0],
      ],
      trim,
    );
  };
  if (level) {
    ring(78.7, 80.15);
    ring(85.8, 86.78);
  } else {
    const [x, z] = at;
    for (const [y0, y1] of [
      [78.7, 80.15],
      [85.8, 86.78],
    ])
      box(out, 'limestone', [x - 2.2, y0, z - 2.2], [x + 2.2, y1, z + 2.2], trim);
  }
  const posts = level ? 8 : 4;
  for (let i = 0; i < posts; i++) {
    const a = ((i + 0.5) * Math.PI * 2) / posts;
    const r = level ? 2.02 : 2.2;
    const foot = (y) => [at[0] + r * Math.sin(a), y, at[1] + r * Math.cos(a)];
    const width = level ? 0.62 : 0.9;
    rod(out, 'limestone', foot(80.1), foot(92.6), width, trim);
    if (!level) continue;
    // Pointed heads of the openings.
    const side = transform(out, (i * Math.PI) / 4, [at[0], 0, at[1]]);
    for (const top of [85.8, 92.5])
      for (const s of [-1, 1]) {
        const points = [
          [s * 0.75, top - 1.6, 2],
          [s * 0.75, top, 2],
          [0, top, 2],
        ];
        if (s < 0) points.reverse();
        side.addTriangle('limestone', 'palette:#ffffff', points, [0, 0, 1], points, trim);
      }
  }
  octagon(
    out,
    'limestone',
    at,
    [
      [92.5, 0],
      [92.5, 2.39],
      [93.25, 2.36],
      [96.8, 0.2],
    ].slice(level ? 0 : 1),
    stone,
  );
  const [x, z] = at;
  if (level) {
    rod(out, 'limestone', [x, 96.6, z], [x, 97.7, z], 0.5, trim);
    octagon(
      out,
      'metal',
      at,
      [
        [97.55, 0.05],
        [97.92, 0.37],
        [98.5, 0],
      ],
      gold,
    );
  } else rod(out, 'metal', [x, 96.6, z], [x, 98.5, z], 0.6, gold);
}

/** Slate mansard with three dormers a side, behind a low parapet. */
function roof(out, level) {
  const flat = (half, y) => [
    [-half, y, -half],
    [half, y, -half],
    [half, y, half],
    [-half, y, half],
  ];
  face(out, 'limestone', flat(WALL, 80.25), stone, [0, 1, 0]);
  face(out, 'slate', flat(5.1, 87), slate, [0, 1, 0]);
  for (const angle of sides) {
    const side = transform(out, angle);
    const slope = [
      [-8.1, 80.25, 8.1],
      [8.1, 80.25, 8.1],
      [5.1, 87, 5.1],
      [-5.1, 87, 5.1],
    ];
    face(side, 'slate', slope, slate, [0, 1, 1]);
    for (const x of [-4.6, 0, 4.6]) {
      const window = { x, y: 80.3, spring: 83.3, rise: 0.7, w: 1.28 };
      if (!level) {
        rect(side, 'limestone', [x - 1.1, x + 1.1], [80.2, 84.8], 8.1, trim);
        rect(side, 'shadow', [x - 0.6, x + 0.6], [80.3, 83.8], 8.2, dark);
        continue;
      }
      openBox(side, 'limestone', [x - 1.1, 80.2, 7.9], [x + 1.1, 84.3, 8.07], trim, '-y');
      pane(side, 'shadow', window, CURVE[0], 8.14, dark);
      const peak = [
        [x - 1.2, 84.2, 8.1],
        [x + 1.2, 84.2, 8.1],
        [x, 85.3, 8.1],
      ];
      for (const s of [0, 1]) {
        for (const way of [1, -1])
          ribbon(side, 'limestone', peak[s], peak[2], 0.24, trim, [0, 0, way]);
      }
    }
  }
}

/** The open gilded crown: railing, pointed arches, corner posts and the braces of the flagstaff. */
function crown(out, level) {
  const thin = (side, a, b, width) => {
    for (const way of [1, -1]) ribbon(side, 'metal', a, b, width, gold, [0, 0, way]);
  };
  for (const angle of sides) {
    const side = transform(out, angle);
    if (!level) {
      thin(side, [-5.8, 87, 5.62], [5.8, 87, 5.62], 0.5);
      strut(side, 'metal', [5.5, 87.5, 5.5], [0, 98.2, 0], 0.4, 0.4, mix(gold, iron, 0.4));
      continue;
    }
    for (const y of [86.45, 87.62])
      strut(side, 'metal', [-5.85, y, 5.62], [5.85, y, 5.62], 0.18, 0.18, gold);
    strut(side, 'metal', [5.5, 87.7, 5.5], [0, 98.25, 0], 0.22, 0.22, gold);
    strut(side, 'metal', [5, 87.8, 4.8], [0, 97.6, 0], 0.18, 0.18, [0.2, 0.26, 0.24]);
    rod(side, 'metal', [5.55, 86.4, 5.55], [5.55, 93.4, 5.55], 0.24, gold);
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 2.07;
      if (i) thin(side, [x - 1.035, 87.6, 5.05], [x - 1.035, 91, 5.05], 0.16);
      for (const s of [-1, 1]) thin(side, [x + s * 1.035, 91, 5.05], [x, 92.5, 5.05], 0.16);
    }
  }
}

/** Colors of the Union flag, the mean of the master's cells within one of ours. */
function flagColor(i, j, cols, rows) {
  const sum = [0, 0, 0];
  const n = 8;
  for (let a = 0; a < n * n; a++) {
    const x = (2 * (i + ((a % n) + 0.5) / n)) / cols - 1,
      y = (2 * (j + (Math.floor(a / n) + 0.5) / n)) / rows - 1;
    const diagonal = Math.min(Math.abs(y - x), Math.abs(y + x));
    let color = [0.08, 0.16, 0.36];
    if (diagonal < 0.17 || Math.abs(x) < 0.18 || Math.abs(y) < 0.26) color = [0.94, 0.94, 0.88];
    if (diagonal < 0.064 || Math.abs(x) < 0.105 || Math.abs(y) < 0.15) color = [0.73, 0.13, 0.17];
    color.forEach((value, axis) => {
      sum[axis] += value / (n * n);
    });
  }
  return sum;
}

function flagstaff(out, level) {
  const heights = [94, 98.5, 111, 120.5].map((y) => [0, y, 0]);
  const widths = level ? [0.66, 0.54, 0.34, 0.24] : [0.8, 0.7, 0.55, 0.45];
  pipe(out, 'metal', heights, widths, iron, level ? 5 : 3);
  if (level)
    for (const angle of sides)
      rod(
        transform(out, angle),
        'metal',
        [5.3, 87.8, 5.3],
        [0, 112.5, 0],
        0.06,
        [0.25, 0.29, 0.27],
      );
  const [cols, rows] = level ? [10, 5] : [5, 3];
  const at = (i, j) => {
    const u = i / cols;
    return [u * 7.2, 118.7 - (j / rows) * 3.6, 0.28 + Math.sin(u * Math.PI * 2.7) * 0.35 + u * 0.3];
  };
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const points = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      for (const way of [1, -1])
        face(out, 'carvedstone', points, flagColor(i, j, cols, rows), [0, 0, way]);
    }
}

function build(out, level) {
  sides.forEach((angle, side) => {
    wall(transform(out, angle), level, side);
  });
  porch(out, level);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) turret(out, level, sx, sz);
  roof(out, level);
  crown(out, level);
  flagstaff(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
