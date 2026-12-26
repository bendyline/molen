/** Public exterior of the raised arts terrace in Barra da Tijuca. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { plate, ramps, stageTower } from './alignment.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94, metallic: 0 },
  frame: { slot: 'trim', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  slab: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.94, metallic: 0 },
  grayRoof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.41, metallic: 0.11 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.79, metallic: 0.25 },
};
const skin = rgb('c3bfb1');
const shadow = rgb('a7a398');
const trim = rgb('d7d6cf');
const white = rgb('efeee7');
const deck = rgb('b9b6aa');
const gravel = rgb('8b8177');
const towerTone = rgb('c4c9ca');
const windowTone = rgb('5d757c');
const slatTone = rgb('aeb2ae');
const dark = rgb('3a4244');
const railing = rgb('8e9999');
const deckY = 10;
const underDeck = 8.5;
const ceiling = 30.2;
const roofY = 31.6;
const foot = -3.75;

function face(out, material, points, color, hint) {
  let normal = normalFor(...points);
  if (hint && normal.reduce((sum, value, axis) => sum + value * hint[axis], 0) < 0) {
    points = [...points].reverse();
    normal = normalFor(...points);
  }
  const uv = points.map(([x, y, z]) =>
    Math.abs(normal[1]) > 0.7 ? [x, z] : [Math.abs(normal[0]) > 0.7 ? z : x, y],
  );
  if (points.length === 3) out.addTriangle(material, 'palette:#ffffff', points, normal, uv, color);
  else out.addQuad(material, 'palette:#ffffff', points, normal, uv, color);
}

/** Upright body on a plan outline; `bottom` may move the lower ring. */
function mass(out, material, ring, low, high, color, topColor = color, bottom = ring) {
  const cx = ring.reduce((sum, [x]) => sum + x, 0) / ring.length;
  const cz = ring.reduce((sum, [, z]) => sum + z, 0) / ring.length;
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i];
    const [u, v] = ring[(i + 1) % ring.length];
    area += (x - cx) * (v - cz) - (u - cx) * (z - cz);
  }
  for (let i = 0; i < ring.length; i++) {
    const k = (i + 1) % ring.length;
    const [a, b] = [ring[i], ring[k]];
    const out2 = area > 0 ? [b[1] - a[1], 0, a[0] - b[0]] : [a[1] - b[1], 0, b[0] - a[0]];
    face(
      out,
      material,
      [
        [bottom[i][0], low, bottom[i][1]],
        [bottom[k][0], low, bottom[k][1]],
        [b[0], high, b[1]],
        [a[0], high, a[1]],
      ],
      color,
      out2,
    );
  }
  const cut = earcut(ring.flat(), undefined, 2);
  for (let i = 0; i < cut.length; i += 3) {
    const at = (from, y) => cut.slice(i, i + 3).map((n) => [from[n][0], y, from[n][1]]);
    face(out, material, at(bottom, low), color, [0, -1, 0]);
    face(out, material, at(ring, high), topColor, [0, 1, 0]);
  }
}

/** Value on a polyline of [key, value] pairs. */
function along(pairs, key) {
  const rising = pairs[0][0] < pairs.at(-1)[0];
  const list = rising ? pairs : [...pairs].reverse();
  if (key <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++)
    if (key <= list[i][0]) {
      const [a, b] = [list[i - 1], list[i]];
      return a[1] + ((b[1] - a[1]) * (key - a[0])) / (b[0] - a[0]);
    }
  return list.at(-1)[1];
}

/** Smooth plan curve z(x) through measured points. */
function curve(points) {
  const list = points[0][0] < points.at(-1)[0] ? points : [...points].reverse();
  const slope = list.map((_, i) => {
    const a = list[Math.max(0, i - 1)];
    const b = list[Math.min(list.length - 1, i + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  });
  return (x) => {
    let i = 1;
    while (i < list.length - 1 && x > list[i][0]) i++;
    const [a, b] = [list[i - 1], list[i]];
    const h = b[0] - a[0];
    const t = (x - a[0]) / h;
    if (t < 0) return a[1] + slope[i - 1] * (x - a[0]);
    if (t > 1) return b[1] + slope[i] * (x - b[0]);
    const [t2, t3] = [t * t, t * t * t];
    return (
      (2 * t3 - 3 * t2 + 1) * a[1] +
      (t3 - 2 * t2 + t) * h * slope[i - 1] +
      (3 * t2 - 2 * t3) * b[1] +
      (t3 - t2) * h * slope[i]
    );
  };
}

/**
 * The upright concrete sails: a curved wall whose two side edges are cut on a slant. `left` and
 * `right` give the edge as [height, x]; the wall is a closed sheet of the given thickness.
 */
function sail(out, plan, { left, right, levels, thick = 0.6 }, columns, color) {
  const z = curve(plan);
  const at = (x, y, depth) => {
    const d = (z(x + 0.05) - z(x - 0.05)) / 0.1;
    const n = Math.sqrt(1 + d * d);
    return [x + (d * depth) / n, y, z(x) - depth / n];
  };
  const rows = levels.map((y) => {
    const [a, b] = [along(left, y), along(right, y)];
    return [0, thick].map((depth) =>
      Array.from({ length: columns + 1 }, (_, i) => at(a + ((b - a) * i) / columns, y, depth)),
    );
  });
  for (let r = 1; r < rows.length; r++) {
    const [low, high] = [rows[r - 1], rows[r]];
    for (let i = 0; i < columns; i++)
      for (const side of [0, 1]) {
        const p = [low[side][i], low[side][i + 1], high[side][i + 1], high[side][i]];
        const q = low[1 - side][i];
        const facing = p[0].map((v, axis) => v - q[axis]);
        // Split on the diagonal: the four corners are not in one plane where the wall curves.
        face(out, 'concrete', [p[0], p[1], p[2]], color, facing);
        face(out, 'concrete', [p[0], p[2], p[3]], color, facing);
      }
    for (const [i, sign] of [
      [0, Math.sign(rows[r][0][0][0] - rows[r][0][1][0])],
      [columns, Math.sign(rows[r][0][columns][0] - rows[r][0][columns - 1][0])],
    ])
      face(out, 'concrete', [low[0][i], low[1][i], high[1][i], high[0][i]], trim, [sign, 0, 0]);
  }
  for (const [row, up] of [
    [rows[0], -1],
    [rows.at(-1), 1],
  ])
    for (let i = 0; i < columns; i++)
      face(out, 'concrete', [row[0][i], row[0][i + 1], row[1][i + 1], row[1][i]], color, [
        0,
        up,
        0,
      ]);
}

// Sail plans and edges, solved from the aerial photograph of 2017 and the east view of 2018.
const westPlan = [
  [128, 30.4],
  [122, 32.5],
  [107, 37.2],
  [91.4, 40],
  [73, 40.5],
  [58, 38],
  [46, 33.5],
];
const westSail = {
  left: [
    [foot, 89.5],
    [-0.5, 84],
    [1.5, 76],
    [4.3, 67],
    [8.3, 61],
    [10, 57.5],
    [12, 54.5],
    [15, 52],
    [20, 50],
    [25, 48],
    [ceiling, 46.5],
  ],
  right: [
    [foot, 91],
    [-0.6, 91.6],
    [8.2, 102.4],
    [17.8, 112.7],
    [27, 122.6],
    [ceiling, 126],
  ],
};
const eastPlan = [
  [-7, 30.4],
  [-14.4, 33.9],
  [-24, 36.8],
  [-42.3, 39],
  [-56, 39],
  [-66, 37.6],
  [-73, 35.8],
  [-79.5, 33.6],
  [-85.5, 31.4],
  [-88.5, 30.2],
];
const eastSail = {
  left: [
    [foot, -27],
    [-0.3, -35],
    [2, -40],
    [5, -46],
    [8.5, -52],
    [10, -57.5],
    [14.8, -68.3],
    [18.3, -74.5],
    [22.8, -81],
    [25.5, -84.3],
    [ceiling, -88.4],
  ],
  right: [
    [foot, -16.3],
    [0.6, -15.1],
    [10.5, -12.2],
    [16, -10.4],
    [26, -8],
    [ceiling, -7.3],
  ],
};
const innerPlan = [
  [-9.5, 28.4],
  [4, 25.3],
  [14, 22.6],
  [24, 20.2],
  [36, 18.5],
  [46, 17.5],
];
const innerSail = {
  left: [
    [deckY, -9.5],
    [ceiling, -9.5],
  ],
  right: [
    [deckY, 4],
    [11.4, 9.5],
    [12.9, 14],
    [17.8, 22.5],
    [22.4, 31],
    [ceiling, 45],
  ],
};

/** Point on the west end, `s` metres from the northwest roof corner and `inset` metres inside. */
const onEnd = (from, to, sign) => {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const d = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  return (s, inset = 0) => [
    from[0] + d[0] * s + sign * d[1] * inset,
    from[1] + d[1] * s - sign * d[0] * inset,
  ];
};
const west = onEnd(plate[0], plate[3], 1);
const east = onEnd(plate[1], plate[2], -1);
const lift = ([x, z], y) => [x, y, z];
const shift = ([x, z], dx) => [x + dx, z];

/** White slanted slats between two sloping lines. */
function slats(out, count, lower, upper, lean, detail) {
  if (detail === 0) {
    face(out, 'metal', [lower(0), lower(1), upper(1, 0), upper(0, 0)], slatTone);
    return;
  }
  const step = detail === 1 ? 2 : 1;
  for (let i = 0; i < count; i += step) {
    const t = (i + 0.5 * step) / count;
    beam(out, 'metal', lower(t), upper(t, lean(i)), 0.4 * step, 0.34, white);
  }
}

function westEnd(out, detail) {
  // Blank concrete box under the roof, with the recessed foyer and its slats below.
  mass(
    out,
    'concrete',
    [west(12, 0.25), west(42.5, 0.25), shift(west(42.5), -20), shift(west(12), -20)],
    17.3,
    ceiling + 0.02,
    skin,
  );
  mass(
    out,
    'glass',
    [west(19, 5), west(42, 5), shift(west(42), -15), shift(west(19), -15)],
    deckY - 0.02,
    17.32,
    dark,
  );
  slats(
    out,
    15,
    (t) => lift(west(20.3 + 13.7 * t, 0.7 + 1.6 * t), deckY - 0.02),
    (t) => lift(west(21.6 + 20.4 * t, 0.7), 17.35),
    () => 0,
    detail,
  );
  if (detail > 1)
    slats(
      out,
      8,
      (t) => lift(west(24 + 16 * t, 2.6), deckY - 0.02),
      (t) => lift(west(21.5 + 16 * t, 2.2), 17.35),
      () => 0,
      detail,
    );
  // South block with three slits, the cafe corner and the upper floor behind crossed slats.
  mass(
    out,
    'concrete',
    [west(56, 0.35), west(85, 0.35), shift(west(85), -16), shift(west(56), -16)],
    deckY - 0.03,
    21.3,
    skin,
  );
  if (detail > 0)
    for (const [top, foot1] of [
      [57.8, 62.2],
      [68.1, 72.4],
      [78.6, 80.8],
    ])
      face(
        out,
        'glass',
        [
          lift(west(top - 0.5, 0.29), 20.9),
          lift(west(top + 0.6, 0.29), 20.9),
          lift(west(foot1 + 0.1, 0.29), 10.4),
          lift(west((top + foot1) / 2 - 0.3, 0.29), 14.4),
        ],
        dark,
        [1, 0, -0.57],
      );
  mass(
    out,
    'glass',
    [west(85.02, 1), west(95.6, 1), shift(west(95.6), -9), shift(west(85.02), -9)],
    deckY - 0.02,
    20.4,
    windowTone,
  );
  mass(
    out,
    'glass',
    [west(61, 2.4), west(95.6, 2.4), shift(west(95.6), -14), shift(west(61), -14)],
    20.38,
    ceiling + 0.02,
    dark,
  );
  mass(
    out,
    'concrete',
    [west(85, 0.3), west(96, 0.3), shift(west(96), -9.5), shift(west(85), -9.5)],
    20.36,
    21.28,
    skin,
  );
  mass(
    out,
    'concrete',
    [west(95.9, 0.3), west(98.2, 0.3), shift(west(98.2), -4), shift(west(95.9), -4)],
    deckY - 0.03,
    ceiling + 0.02,
    skin,
  );
  column(out, west(57.6, 2.2), 21.2, ceiling, 0.85, detail);
  const lean = (i) => 0.4 + 1.5 * ((i * 5) % 7) * 0.16;
  slats(
    out,
    24,
    (t) => lift(west(56.3 + 38.2 * t, 0.75), 21.25),
    (t, d) => lift(west(56.3 + 38.2 * t - d * 1.5, 0.75), ceiling + 0.02),
    lean,
    detail,
  );
  slats(
    out,
    24,
    (t) => lift(west(56.9 + 38.2 * t, 1.2), 21.25),
    (t, d) => lift(west(56.9 + 38.2 * t + d, 1.2), ceiling + 0.02),
    lean,
    detail,
  );
  if (detail > 1)
    for (let i = 0; i <= 5; i++) {
      const s = 85.2 + 2.06 * i;
      beam(out, 'frame', lift(west(s, 0.95), deckY), lift(west(s, 0.95), 20.4), 0.12, 0.12, trim);
    }
}

const block = [
  [-84.7, 30.6],
  [-93.1, 29.2],
  [-96.2, 27.2],
  [-102.4, 10],
  [-107.1, -4.8],
  [-90, -9],
  [-72, -8],
  [-72, 31],
];

function eastEnd(out, detail) {
  // Curved foyer block in front of the hall, standing a little over the edge of the terrace.
  mass(out, 'concrete', block, 9.7, 22, skin, deck);
  if (detail > 0) {
    const onFace = (a, b, u, y, depth) => {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const d = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
      return [a[0] + d[0] * u + d[1] * depth, y, a[1] + d[1] * u - d[0] * depth];
    };
    const [, n, corner, bend, end] = block;
    for (const [a, b, points, hint] of [
      [corner, bend, [[0, 19.5], [0, 18.6], [8.2, 17], [3.4, 19]], [-1, 0, 0.3]],
      [corner, n, [[0, 19.5], [0, 18.6], [3.4, 19]], [-0.5, 0, 0.9]],
      [end, bend, [[0.9, 17.2], [0.9, 18.4], [4.4, 18.9]], [-1, 0, 0.3]],
      [end, bend, [[3, 10.6], [6.6, 12.5], [5, 10.9]], [-1, 0, 0.3]],
    ]) {
      // `onFace` steps off to one side of the walking direction, so mirror it for the others.
      const depth = a === corner && b === bend ? 0.06 : -0.06;
      face(
        out,
        'glass',
        points.map(([u, y]) => onFace(a, b, u, y, depth)),
        dark,
        hint,
      );
    }
    rail(out, [block[0], [-93, 28.95], [-95.9, 27.05]].map((p) => lift(p, 22)), detail);
    // Glazed foyer strip on the terrace below the curved wall.
    mass(
      out,
      'glass',
      [
        [-87.2, 31.2],
        [-84.6, 32.6],
        [-79.8, 34],
        [-73, 35.3],
        [-73, 32],
        [-84.6, 29.5],
      ],
      deckY - 0.02,
      13.4,
      windowTone,
    );
  }
  slats(
    out,
    13,
    (t) => lift(east(26.8 + 13.6 * t, 1.1), 21.96),
    (t, d) => lift(east(26.2 + 13.6 * t + d, 0.8), ceiling + 0.02),
    (i) => (i < 4 ? -1.6 : 0.5 + (i % 3) * 0.35),
    detail,
  );
  // Two leaning cross walls carry the southeast corner; between them hangs the slatted room.
  for (const [zz, top, low, inner] of [
    [-13.8, -116.6, -108.7, -92],
    [-32.2, -127.8, -118.6, -100],
  ]) {
    const profile = [
      [top, ceiling + 0.02],
      [low, deckY - 0.02],
      [inner, deckY - 0.02],
      [inner, ceiling + 0.02],
    ];
    for (const [side, z] of [
      [1, zz],
      [-1, zz - 0.7],
    ])
      face(
        out,
        'concrete',
        profile.map(([x, y]) => [x, y, z]),
        shadow,
        [0, 0, side],
      );
    for (let i = 0; i < 4; i++) {
      const [a, b] = [profile[i], profile[(i + 1) % 4]];
      face(
        out,
        'concrete',
        [
          [a[0], a[1], zz],
          [b[0], b[1], zz],
          [b[0], b[1], zz - 0.7],
          [a[0], a[1], zz - 0.7],
        ],
        trim,
        [
          [-1, 0, 0],
          [0, -1, 0],
          [1, 0, 0],
          [0, 1, 0],
        ][i],
      );
    }
  }
  const front = [
    [-113, -13.9],
    [-117.2, -16.6],
    [-123.4, -32.1],
  ];
  mass(out, 'concrete', [...front, [-101, -32.1], [-101, -13.9]], 20.2, 21.6, skin);
  mass(
    out,
    'glass',
    [
      [-109, -14.55],
      [-114.6, -17.4],
      [-120.4, -32.15],
      [-103, -32.15],
      [-103, -14.55],
    ],
    21.58,
    ceiling + 0.02,
    dark,
  );
  slats(
    out,
    12,
    (t) => [-117.3 - 5.7 * t, 21.58, -17.2 - 14.2 * t],
    (t, d) => [-117.9 - 7.4 * t - d * 0.5, ceiling + 0.02, -15.4 - 14.8 * t - d * 0.86],
    (i) => (i < 8 ? 0.4 : -1.2),
    detail,
  );
}

function column(out, [x, z], low, high, radius, detail) {
  tube(out, 'frame', [x, low - 0.05, z], [x, high + 0.02, z], radius, skin, detail === 0 ? 4 : 10);
}

/** Glazed box with a light concrete frame and thin bars on the listed faces. */
function lookout(out, [x0, y0, z0], [x1, y1, z1], bars, detail, westGlass = false) {
  box(out, 'frame', [x0, y0, z0], [x1, y1, z1], trim);
  const pane = (a, b, hint) => {
    face(
      out,
      'glass',
      [
        [a[0], y0 + 0.5, a[1]],
        [b[0], y0 + 0.5, b[1]],
        [b[0], y1 - 0.5, b[1]],
        [a[0], y1 - 0.5, a[1]],
      ],
      windowTone,
      hint,
    );
    if (detail < 2) return;
    for (let i = 1; i < bars; i++) {
      const p = [a[0] + ((b[0] - a[0]) * i) / bars, a[1] + ((b[1] - a[1]) * i) / bars];
      const q = [p[0] + hint[0] * 0.04, p[1] + hint[2] * 0.04];
      beam(out, 'metal', lift(q, y0 + 0.5), lift(q, y1 - 0.5), 0.1, 0.1, trim);
    }
  };
  if (detail === 0) return;
  pane([x0 + 0.5, z1 + 0.05], [x1 - (westGlass ? 0.5 : 3.4), z1 + 0.05], [0, 0, 1]);
  if (westGlass) pane([x1 + 0.05, z0 + 1], [x1 + 0.05, z1 - 0.5], [1, 0, 0]);
}

function rail(out, points, detail) {
  if (detail < 2) return;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const up = (p, h) => [p[0], p[1] + h, p[2]];
    for (const h of [0.55, 1.05]) beam(out, 'metal', up(a, h), up(b, h), 0.06, 0.06, railing);
    const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 3));
    for (let k = 0; k < count; k++) {
      const p = a.map((v, axis) => v + ((b[axis] - v) * k) / count);
      beam(out, 'metal', up(p, -0.05), up(p, 1.05), 0.07, 0.07, railing);
    }
  }
}

/** Steel stair from the terrace down to the park, along its mapped line. */
function parkStair(out, xTop, xFoot, z, detail) {
  const [yTop, yFoot] = [deckY - 0.06, -1.2];
  const at = (t, dy, dz) => [xTop + (xFoot - xTop) * t, yTop + (yFoot - yTop) * t + dy, z + dz];
  const hint = [Math.sign(xFoot - xTop), 1, 0];
  for (const dz of [-1.6, 1.6]) {
    beam(out, 'frame', at(0, -0.35, dz), at(1, -0.35, dz), 0.24, 0.95, trim);
    if (detail > 1) beam(out, 'metal', at(0.16, 0.95, dz), at(1, 0.95, dz), 0.07, 0.07, railing);
    if (detail > 1)
      for (let i = 2; i <= 10; i++)
        beam(out, 'metal', at(i / 10, 0, dz), at(i / 10, 0.95, dz), 0.05, 0.05, railing);
  }
  if (detail < 2) {
    const p = [at(0, -0.3, -1.5), at(1, -0.3, -1.5), at(1, -0.3, 1.5), at(0, -0.3, 1.5)];
    face(out, 'metal', p, railing, hint);
    face(out, 'metal', p, railing, [-hint[0], -1, 0]);
    return;
  }
  const count = detail === 2 ? 18 : 30;
  const run = (Math.abs(xFoot - xTop) / count) * 0.8;
  for (let i = 0; i < count; i++) {
    const [x, y] = at((i + 0.5) / count, -0.2, 0);
    box(out, 'metal', [x - run / 2, y - 0.07, z - 1.5], [x + run / 2, y, z + 1.5], railing);
  }
}

// Glass wedges and concrete light scoops on the roof, read off the aerial photograph of 2017.
const skylights = [
  [16.7, 16.4], [21.4, 11.2], [26, 10.9], [25.3, 5.6], [30.6, 5.8], [35.7, 10.8], [29.6, 0],
  [40.7, 5.8], [-11.2, -20.9], [-6.4, -21.4], [-1, -15.5], [4.1, -15.8], [9.9, -10.1],
  [4.1, -20.8], [3.6, -26.3], [14.4, -20.6], [60.8, 5.8], [75.4, 5.7], [86, 11.3], [80.2, 0.5],
  [79.5, -10.2], [48.2, -36.9], [58.7, -36.5], [63.1, -37], [68.6, -31.4], [74.6, -25.5],
  [73.6, -31.4],
];
const scoops = [
  [-10.2, -0.5], [-20.1, -10.7], [-15.3, -11.1], [34.6, -15.9], [70, -5.1], [85.1, -15.1],
  [100.3, 5.5], [102.7, 21.3], [100.5, 15.9], [101.6, 31.6],
];

function roofscape(out, detail) {
  mass(out, 'frame', plate, ceiling, roofY - 0.12, trim);
  const cx = plate.reduce((sum, [x]) => sum + x, 0) / 4;
  const cz = plate.reduce((sum, [, z]) => sum + z, 0) / 4;
  const inner = plate.map(([x, z]) => [cx + (x - cx) * 0.984, cz + (z - cz) * 0.965]);
  // Light concrete rim, one step above the brown gravel.
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    const [a, b, c, d] = [plate[i], plate[k], inner[k], inner[i]];
    const mid = [(a[0] + b[0]) / 2 - cx, 0, (a[1] + b[1]) / 2 - cz];
    face(out, 'frame', [a, b, c, d].map((p) => lift(p, roofY)), trim, [0, 1, 0]);
    face(out, 'frame', [lift(a, roofY - 0.12), lift(b, roofY - 0.12), lift(b, roofY), lift(a, roofY)], trim, mid);
    face(
      out,
      'frame',
      [lift(d, roofY - 0.12), lift(c, roofY - 0.12), lift(c, roofY), lift(d, roofY)],
      trim,
      mid.map((v) => -v),
    );
  }
  face(out, 'grayRoof', inner.map((p) => lift(p, roofY - 0.07)), gravel, [0, 1, 0]);
  mass(out, 'concrete', stageTower, roofY - 0.1, 43.6, towerTone, gravel);
  if (detail === 0) return;
  const low = roofY - 0.09;
  mass(out, 'grayRoof', [[-46, -4], [-24.5, -6], [-24.5, -13], [-46, -12]], low, 32.1, shadow, shadow);
  mass(out, 'glass', [[41.5, -2.6], [54.6, -1.6], [54.6, 1], [41.5, 0]], low, 33, windowTone, trim);
  mass(out, 'frame', [[41.5, -31.2], [62, -32.6], [62, -30.4], [41.5, -29]], low, 32.7, trim);
  mass(out, 'grayRoof', [[25.6, -32.6], [39.6, -34], [39.6, -29.6], [25.6, -27.6]], low, 32.2, shadow, shadow);
  mass(out, 'frame', [[-73, -22.4], [-19.5, -18.2], [-19.5, -16.8], [-73, -21]], low, 32.1, trim);
  if (detail < 2) return;
  for (const [x, z] of skylights) {
    const [a, b, c] = [
      [x - 1.7, z + 1.4],
      [x - 1.7, z - 1.4],
      [x + 2.4, z],
    ];
    const [ha, hc] = [roofY + 0.95, roofY + 0.12];
    face(out, 'glass', [lift(a, ha), lift(b, ha), lift(c, hc)], windowTone, [0, 1, 0]);
    face(out, 'metal', [lift(a, low), lift(b, low), lift(b, ha), lift(a, ha)], trim, [-1, 0, 0]);
    face(out, 'metal', [lift(a, low), lift(c, low), lift(c, hc), lift(a, ha)], trim, [0, 0, 1]);
    face(out, 'metal', [lift(b, low), lift(c, low), lift(c, hc), lift(b, ha)], trim, [0, 0, -1]);
  }
  for (const [x, z] of scoops)
    box(out, 'concrete', [x - 1.7, low, z - 0.9], [x + 1.7, roofY + 1.15, z + 0.9], shadow);
}

function halls(out, detail) {
  const columns = [5, 10, 20, 26][detail];
  const heights = [
    [foot, 4.3, 10, 18.3, ceiling],
    [foot, 0, 4, 8.4, 10, 14, 18.3, 23, ceiling],
    [foot, -0.5, 2, 5, 8.4, 10, 12, 14.8, 18.3, 22.8, 26, ceiling],
    [foot, -0.5, 0.6, 2, 4.3, 6.4, 8.4, 10, 12, 14.8, 16.5, 18.3, 20.5, 22.8, 25.5, 28, ceiling],
  ][detail];
  const top = (list) => list.map((y) => (y === ceiling ? ceiling + 0.02 : y));
  sail(out, westPlan, { ...westSail, levels: top(heights) }, columns, skin);
  sail(out, eastPlan, { ...eastSail, levels: top(heights) }, columns, skin);
  const upper = heights.filter((y) => y >= deckY);
  sail(out, innerPlan, { ...innerSail, levels: top(upper) }, Math.ceil(columns / 2), shadow);
  // Closed hall bodies behind the sails.
  mass(
    out,
    'concrete',
    [
      [-9, 27],
      [-20, 33],
      [-42, 37],
      [-62, 37],
      [-72, 34.2],
      [-84.7, 30.4],
      [-81, 18],
      [-74, -8],
      [-42, -13],
      [-14, -8.8],
      [-6, -2.4],
    ],
    deckY - 0.02,
    ceiling + 0.02,
    shadow,
  );
  mass(
    out,
    'concrete',
    [
      [72, 38],
      [84, 38.9],
      [96, 38.1],
      [100, 30],
      [98, 13],
      [70, 15],
      [63, 27],
    ],
    deckY - 0.02,
    ceiling + 0.02,
    shadow,
  );
  const drum = Array.from({ length: detail === 0 ? 8 : 20 }, (_, i) => {
    const a = (i / (detail === 0 ? 8 : 20)) * Math.PI * 2;
    return [60 + 20 * Math.cos(a), -11 + 11.8 * Math.sin(a)];
  });
  mass(out, 'concrete', drum, deckY - 0.02, ceiling + 0.02, skin);
  mass(
    out,
    'concrete',
    [
      [76, -34.6],
      [60.3, -35],
      [8.1, -33.1],
      [-14.9, -26.5],
      [-68.2, -22.7],
      [-100, -22.7],
      [-100, -38.4],
      [-77.5, -39.1],
      [-42.7, -38.1],
      [-8, -40.5],
      [33.7, -40.8],
      [76, -40.2],
    ],
    deckY - 0.02,
    20.3,
    skin,
    deck,
  );
  // Raised foyer room beside the terrace steps, and the two glazed boxes in the sails.
  mass(
    out,
    'concrete',
    [
      [27.3, 23.5],
      [27.3, 29],
      [49, 31.5],
      [49, 23.5],
    ],
    deckY - 0.02,
    20.2,
    skin,
  );
  if (detail > 0) {
    face(
      out,
      'glass',
      [
        [28.6, 16.4, 29.2],
        [46, 16.4, 31.2],
        [46, 19.2, 31.2],
        [28.6, 19.2, 29.2],
      ],
      windowTone,
      [0, 0, 1],
    );
    const steps = detail === 1 ? 6 : 14;
    for (let i = 0; i < steps; i++)
      box(
        out,
        'frame',
        [11.7 + (15.6 * i) / steps, deckY - 0.02, 25.2],
        [27.32, deckY + (6 * (i + 1)) / steps, 28.8],
        deck,
      );
  }
  lookout(out, [59.9, 16.3, 36], [74, 22.1, 42.2], 4, detail);
  lookout(out, [-18, 11.8, 25], [0, 18.4, 36.4], 7, detail, true);
  if (detail === 0) return;
  const [zw, ze] = [curve(westPlan), curve(eastPlan)];
  for (const [z, x0, x1, y1] of [
    [ze, -40.6, -38, 12.5],
    [ze, -23.4, -21.8, 12.3],
    [zw, 69.2, 70.4, 12.6],
  ])
    face(
      out,
      'glass',
      [
        [x0, deckY, z(x0) + 0.12],
        [x1, deckY, z(x1) + 0.12],
        [x1, y1, z(x1) + 0.12],
        [x0, y1, z(x0) + 0.12],
      ],
      dark,
      [0, 0, 1],
    );
}

function undercroft(out, detail) {
  // Hall cores reach the ground between the lower tips of the sails.
  for (const [ring, taper] of [
    [[[-28, 24], [-60, 27], [-64, 4], [-32, 1]], 0.78],
    [[[74, 33], [92, 34], [94, 18], [76, 16]], 0.8],
    [[[52, -4], [69, -4], [69, -18], [52, -18]], 0.8],
    [[[-12, -28], [14, -31], [14, -38], [-12, -37]], 0.9],
    [[[-86, 16], [-91.5, 16], [-91.5, 10.5], [-86, 10.5]], 0.8],
  ]) {
    const cx = ring.reduce((sum, [x]) => sum + x, 0) / 4;
    const cz = ring.reduce((sum, [, z]) => sum + z, 0) / 4;
    const low = ring.map(([x, z]) => [cx + (x - cx) * taper, cz + (z - cz) * taper]);
    mass(out, 'concrete', ring, foot, underDeck + 0.02, shadow, shadow, low);
  }
  for (const [p, both, radius] of [
    [[8.7, 35.6], true, 0.7],
    [[37.3, 35.2], true, 0.7],
    [[124.4, 35.3], false, 0.55],
    [west(45, 3.2), true, 0.95],
    [west(60, 5), true, 0.95],
    [west(90, 5), true, 0.95],
    [[28, -14], true, 0.7],
    [[6, -16], true, 0.7],
    [[36, 4], true, 0.7],
    [[-40, -31], true, 0.9],
    [[-88, -31], true, 0.9],
    [[-113, -36], true, 0.9],
  ]) {
    if (both) column(out, p, foot, underDeck, radius, detail);
    if (radius < 0.9) column(out, p, deckY, ceiling, radius * 0.93, detail);
  }
}

function terraceRails(out, detail) {
  // Gaps where the three ramps arrive.
  const y = (p) => lift(p, deckY);
  const [nw, ne] = [west(0, 0), east(0, 0)];
  const z = nw[1] - 0.2;
  rail(out, [y([nw[0] - 0.5, z]), y([11.5, z])], detail);
  rail(out, [y([1, z]), y([ne[0] + 0.3, z])], detail);
  rail(out, [y(west(0.6, 0.2)), y(west(44.5, 0.2))], detail);
  rail(out, [y(west(52.5, 0.2)), y(west(98.3, 0.2))], detail);
  rail(out, [y(east(0.6, 0.2)), y(east(13.8, 0.2))], detail);
  rail(out, [y(east(62.5, 0.2)), y(east(97.5, 0.2))], detail);
}

function between(a, b, u) {
  return a.map((value, axis) => value + (b[axis] - value) * u);
}

function edgeSections(ramp) {
  return ramp.points.map(([x, y, z], i) => {
    const before = ramp.points[Math.max(0, i - 1)];
    const after = ramp.points[Math.min(ramp.points.length - 1, i + 1)];
    const dx = after[0] - before[0],
      dz = after[2] - before[2];
    const scale = ramp.width / 2 / Math.hypot(dx, dz);
    return [
      [x - dz * scale, y, z + dx * scale],
      [x + dz * scale, y, z - dx * scale],
    ];
  });
}
function lower(point, d) {
  return [point[0], point[1] - d, point[2]];
}

function approach(out, path, detail) {
  const edges = edgeSections(path);
  const thickness = 0.39;
  for (let i = 1; i < edges.length; i++) {
    const [a, b] = edges[i - 1],
      [c, d] = edges[i];
    face(out, 'frame', [a, b, d, c], trim, [0, 1, 0]);
    face(
      out,
      'slab',
      [lower(a, thickness), lower(c, thickness), lower(d, thickness), lower(b, thickness)],
      deck,
      [0, -1, 0],
    );
    face(out, 'slab', [a, c, lower(c, thickness), lower(a, thickness)], deck);
    face(out, 'slab', [d, b, lower(b, thickness), lower(d, thickness)], deck);
  }
  const [endA, endB] = edges.at(-1);
  const toe = path.points.at(-1);
  const nextToToe = path.points.at(-2);
  const dx = toe[0] - nextToToe[0],
    dz = toe[2] - nextToToe[2];
  const endFactor = 1.6 / Math.hypot(dx, dz);
  const guide = (p) => [
    toe[0] + (p[0] - toe[0]) * 0.45 + dx * endFactor,
    toe[1] - 0.045,
    toe[2] + (p[2] - toe[2]) * 0.45 + dz * endFactor,
  ];
  const footA = guide(endA),
    footB = guide(endB);
  face(out, 'frame', [endA, endB, footB, footA], trim, [0, 1, 0]);
  face(out, 'slab', [endA, footA, lower(footA, thickness), lower(endA, thickness)], deck);
  face(out, 'slab', [footB, endB, lower(endB, thickness), lower(footB, thickness)], deck);
  face(out, 'slab', [footA, footB, lower(footB, thickness), lower(footA, thickness)], deck);
  // Slender V-shaped legs, as under the real ramps, leave the park below open.
  for (const index of path.supports) {
    const [x, y, z] = path.points[index];
    if (detail < 1) beam(out, 'frame', [x, -3.7, z], [x, y - 0.3, z], 0.9, 0.9, trim);
    else
      for (const [px, , pz] of edges[index])
        beam(
          out,
          'frame',
          [x, -3.7, z],
          [x + (px - x) * 0.6, y - 0.3, z + (pz - z) * 0.6],
          0.42,
          0.42,
          trim,
        );
  }
  if (detail < 1) return;
  for (let side = 0; side < 2; side++) {
    for (let i = 1; i < edges.length; i++) {
      const a = edges[i - 1][side],
        b = edges[i][side];
      beam(out, 'metal', lower(a, -1.06), lower(b, -1.06), 0.072, 0.066, railing);
      for (const t of detail === 1 ? [0, 0.5] : [0, 0.25, 0.5, 0.75]) {
        const p = between(a, b, t);
        beam(out, 'metal', lower(p, 0.08), lower(p, -1.06), 0.052, 0.05, railing);
      }
    }
  }
}

function build(out, detail) {
  mass(out, 'slab', plate, underDeck, deckY, trim, deck);
  roofscape(out, detail);
  halls(out, detail);
  westEnd(out, detail);
  eastEnd(out, detail);
  undercroft(out, detail);
  terraceRails(out, detail);
  parkStair(out, 129.4, 139.6, 37.3, detail);
  parkStair(out, -86.6, -97.2, 37.8, detail);
  for (const ramp of ramps) approach(out, ramp, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2, maxTriangles: 11900 });
export const buildMaster = outward((out) => build(out, 3), { grade: -2, maxTriangles: 15900 });
