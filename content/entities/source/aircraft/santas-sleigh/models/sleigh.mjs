import {
  bake,
  blend,
  box,
  brass,
  cord,
  cream,
  glow,
  gold,
  group,
  ink,
  leather,
  loft,
  oval,
  pad,
  pine,
  scarlet,
  sheet,
  sides,
  smooth,
  wine,
} from './geometry.mjs';
import { santa } from './santa.mjs';

const up = [0, 1, 0];
const velvet = '#1c6a57',
  needles = '#1d6b4c',
  berry = '#d92b3a',
  burlap = '#b98d5c';
export const cabZ = -5.65;
export const eye = [0, 1.92, cabZ + 0.515];

// The coachwork in the Z,Y plane. The rim runs from the curl of the back to the curl of the
// dash; the sill returns under the floor. Sides, tail and dash all bow outward from it.
const rim = [
  [-1.405, 1.5],
  [-1.389, 1.605],
  [-1.3, 1.672],
  [-1.185, 1.655],
  [-1.075, 1.57],
  [-0.914, 1.401],
  [-0.744, 1.246],
  [-0.544, 1.122],
  [-0.314, 1.027],
  [-0.09, 0.971],
  [0.145, 0.95],
  [0.381, 0.978],
  [0.604, 1.056],
  [0.809, 1.188],
  [0.95, 1.306],
  [1.075, 1.365],
  [1.187, 1.338],
  [1.236, 1.238],
];
const tail = [
  [-1.048, 0.426],
  [-1.158, 0.545],
  [-1.21, 0.804],
  [-1.262, 1.1],
  [-1.334, 1.33],
  [-1.405, 1.5],
];
const dash = [
  [0.848, 0.426],
  [0.974, 0.595],
  [1.08, 0.887],
  [1.17, 1.09],
  [1.236, 1.238],
];
const rimLine = smooth(rim, 3),
  tailLine = smooth(tail, 3),
  dashLine = smooth(dash, 3);
/** Half the body's width at a point of its side, fullest at the waist. */
const width = (z, y) =>
  0.652 +
  0.075 * Math.max(0, 1 - ((y - 0.93) / 0.7) ** 2) * Math.max(0, 1 - Math.pow((z + 0.05) / 1.6, 4));
/** `line` (Z,Y points) resampled to `n` even steps. */
function even(line, n) {
  const at = [0];
  for (let i = 1; i < line.length; i++)
    at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return Array.from({ length: n + 1 }, (_, k) => {
    const d = (at.at(-1) * k) / n;
    let i = 1;
    while (i < at.length - 1 && at[i] < d) i++;
    const t = (d - at[i - 1]) / (at[i] - at[i - 1]);
    return line[i].map((v, c) => line[i - 1][c] + (v - line[i - 1][c]) * t);
  });
}
/** Where an end (the tail or the dash) stands at height `y`, `x` off its middle, bowed by `bulge`. */
const end = (line, bulge) => (x, y) => {
  let i = 1;
  while (i < line.length - 1 && line[i][1] < y) i++;
  const [z0, y0] = line[i - 1],
    [z1, y1] = line[i];
  return z0 + ((z1 - z0) * (y - y0)) / (y1 - y0) + bulge * (1 - (x / 0.66) ** 2);
};
const tailZ = end(tailLine, -0.085),
  dashZ = end(dashLine, 0.095);

function star(node, x, y, z, r) {
  // Eight points raised to a ridge, so each catches the light on one face.
  const s = Math.sign(x);
  const tip = (i, size, out) => {
    const a = (i * Math.PI) / 8;
    return [x + s * out, y + Math.sin(a) * size, z + Math.cos(a) * size];
  };
  for (let i = 0; i < 16; i += 2) {
    const r0 = r * (i % 4 ? 0.66 : 1);
    sheet(
      node,
      gold,
      [
        [tip(i - 1, r * 0.25, 0), tip(i, r0, -0.004)],
        [[x + s * 0.03, y, z], tip(i + 1, r * 0.25, 0)],
      ],
      s > 0,
      1,
    );
    sheet(
      node,
      gold,
      [
        [[x + s * 0.03, y, z], tip(i, r0, -0.004)],
        [tip(i - 1, r * 0.25, 0), tip(i - 1, r * 0.25, 0)],
      ],
      s < 0,
      1,
    );
  }
}

function side(cab, s) {
  // Laminated runners turn up into a full scroll. The two trestles rise from
  // the runners through the cross rails, leaving daylight beneath the floor.
  const profile = [
    [-1.6, 0.215],
    [-1.4, 0.095],
    [-1.12, 0.048],
    [-0.1, 0.048],
    [0.94, 0.048],
    [1.215, 0.088],
    [1.426, 0.187],
    [1.572, 0.33],
    [1.622, 0.49],
    [1.584, 0.641],
    [1.484, 0.737],
    [1.355, 0.759],
    [1.243, 0.706],
    [1.196, 0.605],
    [1.231, 0.514],
    [1.312, 0.482],
    [1.372, 0.53],
  ];
  const runner = (a) => a.map(([z, y, ...r]) => [s * 0.574, y, z, ...r]);
  loft(
    cab,
    gold,
    // Eight sides rest a corner on the ground, and the curve must not dip under it at the curl.
    smooth(
      runner(profile.map((p, i) => [...p, i < 9 ? 0.058 : 0.058 - (i - 8) * 0.0025, 0.048])),
      2,
    ).map(([x, y, z, ...r]) => [x, Math.max(0.048, y), z, ...r]),
    8,
  );
  cord(
    cab,
    brass,
    smooth(
      runner([
        [-1.53, 0.2],
        [-1.33, 0.118],
        [-1.06, 0.084],
        [0.94, 0.084],
        [1.2, 0.121],
        [1.39, 0.214],
      ]),
      2,
    ),
    0.027,
  );
  oval(cab, gold, [s * 0.574, 0.535, 1.372], [0.07, 0.066, 0.066], 10, 6);
  for (const z of [-0.879, 0.735]) {
    for (const d of sides)
      cord(
        cab,
        brass,
        smooth(
          runner([
            [z + d * 0.31, 0.06],
            [z + d * 0.2, 0.11],
            [z + d * 0.1, 0.21],
            [z + d * 0.058, 0.33],
            [z + d * 0.075, 0.45],
          ]),
          2,
        ),
        0.042,
        7,
      );
    oval(cab, gold, [s * 0.604, 0.25, z], [0.062, 0.078, 0.078], 10, 6);
  }

  // The side is one bowed sheet between rim and sill, red outside and wine within.
  const n = 26,
    rows = 5;
  const top = even(rimLine, n),
    bottom = even([...tailLine].reverse().concat(dashLine), n);
  const skin = (inset) =>
    Array.from({ length: rows + 1 }, (_, i) =>
      top.map(([z, y], j) => {
        const t = i / rows,
          pz = bottom[j][0] + (z - bottom[j][0]) * t,
          py = bottom[j][1] + (y - bottom[j][1]) * t;
        return [s * (width(pz, py) - inset), py, pz];
      }),
    );
  sheet(cab, scarlet, skin(0), s > 0);
  sheet(cab, wine, skin(0.07), s < 0);
  const on = (points, out) => points.map(([z, y]) => [s * (width(z, y) + out), y, z]);
  // A rolled gold rim ends in a volute at the back and at the dash, like a sofa's arm.
  const volute = (z, y, r, from, turn) =>
    Array.from({ length: 9 }, (_, i) => {
      const a = from + turn * i * 0.62,
        d = r * (1 - i * 0.085);
      return [z + Math.cos(a) * d, y + Math.sin(a) * d];
    });
  const back = volute(-1.3, 1.542, 0.112, Math.PI * 1.12, 1),
    front = volute(1.142, 1.243, 0.096, -0.05, -1);
  const roll = [...back.slice().reverse(), ...rim.slice(1, -1), ...front];
  loft(
    cab,
    gold,
    smooth(
      roll.map(([z, y], i) => {
        const curl = Math.min(1, i / 8, (roll.length - 1 - i) / 8);
        return [s * (width(z, y) - 0.012 + 0.03 * (1 - curl)), y, z, 0.026 + 0.026 * curl];
      }),
      2,
    ),
    8,
  );
  oval(cab, gold, [s * 0.692, 1.542, -1.3], [0.034, 0.042, 0.042], 10, 6);
  oval(cab, gold, [s * 0.69, 1.243, 1.142], [0.034, 0.036, 0.036], 10, 6);
  cord(cab, gold, on([...smooth(tail, 2)].reverse().concat(smooth(dash, 2)), 0), 0.026, 7);

  // Scrollwork and pinstripes lie on the bow of the side.
  const scroll = (points, r) =>
    loft(
      cab,
      gold,
      smooth(
        on(points, 0.006).map((p, i, all) => {
          const t = i / (all.length - 1);
          return [...p, r * (0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)))];
        }),
        2,
      ),
      5,
    );
  scroll(
    [
      [-0.27, 0.786],
      [-0.5, 0.79],
      [-0.75, 0.83],
      [-0.96, 0.93],
      [-1.09, 1.08],
      [-1.11, 1.24],
      [-1.03, 1.32],
      [-0.95, 1.27],
      [-0.965, 1.19],
      [-1.02, 1.195],
    ],
    0.024,
  );
  scroll(
    [
      [-0.56, 0.822],
      [-0.7, 0.93],
      [-0.72, 1.03],
      [-0.65, 1.075],
      [-0.6, 1.02],
      [-0.635, 0.98],
    ],
    0.019,
  );
  scroll(
    [
      [0.26, 0.78],
      [0.47, 0.785],
      [0.7, 0.835],
      [0.88, 0.94],
      [0.97, 1.07],
      [0.94, 1.17],
      [0.86, 1.165],
      [0.845, 1.09],
      [0.895, 1.075],
    ],
    0.024,
  );
  scroll(
    [
      [0.5, 0.81],
      [0.6, 0.9],
      [0.59, 0.975],
      [0.52, 0.985],
      [0.505, 0.93],
      [0.545, 0.915],
    ],
    0.018,
  );
  cord(
    cab,
    gold,
    smooth(
      on(
        [
          [-1.12, 0.71],
          [-1.05, 0.57],
          [-0.92, 0.53],
          [0.0, 0.53],
          [0.76, 0.53],
          [0.88, 0.6],
          [0.95, 0.72],
        ],
        0.004,
      ),
      3,
    ),
    0.011,
    6,
  );
  star(cab, s * (width(-0.005, 0.786) + 0.004), 0.786, -0.005, 0.2);
  for (const z of [-0.8, -0.6, -0.4, 0.4, 0.6])
    oval(cab, gold, [s * (width(z, 0.62) + 0.004), 0.62, z], [0.014, 0.018, 0.018], 7, 4);
  // Little lights along the rim.
  for (const [z, y] of even(rimLine, 17).slice(1, -1))
    oval(cab, glow, [s * (width(z, y) + 0.036), y - 0.012, z], [0.019, 0.021, 0.021], 6, 3);

  // The bow lanterns are also the navigation light mounts: candle light in a brass cage.
  const lamp = group(cab, 'bow-lantern', [s * 0.617, 1.376, 1.071]);
  pad(lamp, brass, [0, 0.012, 0], [0.156, 0.06, 0.156], 0.014);
  loft(
    lamp,
    glow,
    [
      [0, 0.04, 0, 0.066],
      [0, 0.1, 0, 0.076],
      [0, 0.172, 0, 0.07],
    ],
    10,
    up,
  );
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    cord(
      lamp,
      gold,
      [
        [Math.cos(a) * 0.078, 0.036, Math.sin(a) * 0.078],
        [Math.cos(a) * 0.09, 0.1, Math.sin(a) * 0.09],
        [Math.cos(a) * 0.084, 0.18, Math.sin(a) * 0.084],
      ],
      0.0085,
      5,
    );
  }
  loft(
    lamp,
    gold,
    [
      [0, 0.168, 0, 0.108],
      [0, 0.184, 0, 0.112],
      [0, 0.222, 0, 0.066],
      [0, 0.25, 0, 0.036],
      [0, 0.262, 0, 0.02],
    ],
    12,
    up,
  );
  oval(lamp, gold, [0, 0.276, 0], [0.022, 0.024, 0.022], 8, 6);
  // The colored jewel on its outer face: red to port, green to starboard.
  oval(lamp, s > 0 ? '#e0303c' : '#1c9a62', [s * 0.082, 0.108, 0], [0.026, 0.044, 0.038], 10, 7);
  bake(lamp);
}

/** Ribbon loops and tails, tied at the origin and lying in the XY plane, `size` across a loop. */
function bow(node, color, size) {
  for (const s of sides) {
    loft(
      node,
      color,
      smooth(
        [
          [0, 0, 0, size * 0.1, size * 0.1],
          [s * size * 0.42, size * 0.26, size * 0.1, size * 0.1, size * 0.3],
          [s * size * 0.95, size * 0.32, size * 0.06, size * 0.09, size * 0.38],
          [s * size * 1.06, size * 0.1, -0.004, size * 0.08, size * 0.28],
          [s * size * 0.5, -size * 0.05, -size * 0.02, size * 0.07, size * 0.16],
          [0, 0, 0, size * 0.06, size * 0.08],
        ],
        2,
      ),
      6,
    );
  }
  oval(node, color, [0, 0, size * 0.05], [size * 0.2, size * 0.19, size * 0.17], 10, 6);
}
function gift(node, x, y, z, w, h, d, color, tape, angle, lean = 0.09) {
  const parcel = group(node, 'parcel', [x, y, z]);
  parcel.rotation.set(lean, angle, angle * 0.34);
  pad(parcel, color, [0, 0, 0], [w, h, d], 0.018);
  box(parcel, tape, [0, 0, 0], [w * 1.012, h * 1.012, 0.062]);
  box(parcel, tape, [0, 0, 0], [0.062, h * 1.014, d * 1.012]);
  const knot = group(parcel, 'knot', [0, h / 2 + 0.024, 0]);
  knot.rotation.set(-0.7, 0.35, 0);
  bow(knot, tape, 0.115);
  bake(knot);
  bake(parcel);
}
/** A cane of peppermint from `foot`, leaning by `tilt`, its hook toward `s`. */
function cane(node, foot, tilt, s) {
  const stick = group(node, 'cane', foot);
  stick.rotation.set(...tilt);
  const path = smooth(
    [
      [0, 0, 0],
      [0, 0.17, 0],
      [0, 0.34, 0],
      [s * 0.025, 0.425, 0],
      [s * 0.085, 0.455, 0],
      [s * 0.143, 0.42, 0],
      [s * 0.155, 0.36, 0],
    ],
    3,
  );
  for (let i = 0; i + 1 < path.length; i++)
    cord(stick, i % 2 ? cream : berry, [path[i], path[i + 1]], 0.0235, 6);
  bake(stick);
}
// Looking out over the tail from the mouth of the sack.
function teddy(node, position) {
  const bear = group(node, 'teddy', position);
  bear.rotation.set(-0.1, Math.PI - 0.32, 0.06);
  const plush = '#c98a4b',
    pale = '#eecb96';
  oval(bear, plush, [0, -0.1, -0.01], [0.128, 0.15, 0.11], 12, 8);
  oval(bear, plush, [0, 0.105, 0.012], [0.128, 0.116, 0.112], 14, 9);
  oval(bear, pale, [0, 0.078, 0.106], [0.057, 0.045, 0.043], 12, 8);
  oval(bear, ink, [0, 0.1, 0.145], [0.021, 0.015, 0.012], 8, 5);
  for (const s of sides) {
    oval(bear, plush, [s * 0.096, 0.2, 0], [0.047, 0.047, 0.028], 10, 7);
    oval(bear, pale, [s * 0.096, 0.198, 0.018], [0.028, 0.029, 0.017], 8, 6);
    oval(bear, ink, [s * 0.046, 0.132, 0.105], [0.0135, 0.015, 0.009], 8, 6);
    loft(
      bear,
      plush,
      smooth(
        [
          [s * 0.09, -0.03, 0.02, 0.043],
          [s * 0.15, -0.055, 0.085, 0.046],
          [s * 0.14, -0.095, 0.155, 0.044],
          [s * 0.135, -0.118, 0.18, 0.018],
        ],
        2,
      ),
      9,
    );
  }
  const tie = group(bear, 'tie', [0, 0.002, 0.108]);
  bow(tie, berry, 0.07);
  bake(tie);
  bake(bear);
}
function cargo(cab) {
  const sack = group(cab, 'gift-sack', [-0.2, 0, -0.74]);
  // Burlap, full at the bottom, gathered into folds under the cord and flared open above it.
  loft(
    sack,
    // Shaded toward the floor, and dark down inside the open mouth.
    blend('#6f4d2e', burlap, (x, y, z) =>
      y > 1.63 && Math.hypot(x + 0.035, z + 0.045) < 0.236 ? 0 : 0.35 + (y - 0.6) / 1.1,
    ),
    smooth(
      [
        [0, 0.483, 0, 0.26, 0.24],
        [0, 0.7, 0.01, 0.41, 0.36],
        [0, 1.03, 0, 0.44, 0.385],
        [0, 1.32, -0.02, 0.4, 0.36],
        [-0.02, 1.52, -0.03, 0.29, 0.265],
        [-0.03, 1.612, -0.035, 0.205, 0.19],
        [-0.035, 1.7, -0.04, 0.25, 0.235],
        [-0.035, 1.757, -0.045, 0.274, 0.262],
        [-0.035, 1.752, -0.045, 0.242, 0.23],
        [-0.035, 1.67, -0.045, 0.2, 0.19],
      ],
      2,
    ),
    22,
    up,
    (a, i) => {
      const gather = Math.max(0, Math.min(1, (i - 4) / 5));
      return 1 + 0.055 * gather * Math.sin(9 * a + 0.6) + 0.018 * Math.sin(3 * a + i * 0.7);
    },
  );
  loft(
    sack,
    gold,
    smooth(
      [
        [-0.03, 1.588, -0.035, 0.212, 0.197],
        [-0.03, 1.612, -0.035, 0.236, 0.221],
        [-0.03, 1.636, -0.035, 0.216, 0.201],
      ],
      2,
    ),
    20,
    up,
  );
  for (const [x, drop] of [
    [-0.06, 0.29],
    [-0.12, 0.21],
  ]) {
    cord(
      sack,
      gold,
      smooth(
        [
          [-0.09, 1.61, -0.25],
          [x - 0.02, 1.55, -0.32],
          [x, 1.6 - drop, -0.385],
        ],
        3,
      ),
      0.013,
    );
    oval(sack, gold, [x, 1.585 - drop, -0.388], [0.026, 0.046, 0.026], 8, 6);
  }
  teddy(sack, [-0.09, 1.86, -0.09]);
  cane(sack, [0.13, 1.62, -0.04], [-0.16, 0.5, -0.2], 1);
  cane(sack, [0.07, 1.6, 0.09], [0.2, -0.3, 0.08], -1);
  bake(sack);
  gift(cab, 0.4, 1.4, -0.89, 0.39, 0.6, 0.4, '#b72b41', gold, -0.2);
  gift(cab, 0.42, 1.44, -0.5, 0.35, 0.37, 0.31, '#197b79', cream, 0.2);
  gift(cab, 0.33, 1.835, -0.86, 0.35, 0.26, 0.34, '#e5a34a', wine, 0.35, 0.04);
}

/** A ring or swag of spruce at `at(t)`: overlapping sprigs, with berries, baubles and lights in them. */
function spruce(node, count, at, scale = 1) {
  const dark = '#14503c';
  for (let i = 0; i < count; i++) {
    const { p, turn, out } = at(i / count);
    for (const [k, lift] of [
      [-1, 0],
      [1, 0.4],
    ]) {
      const [x, y, z] = p;
      const side = [-Math.sin(turn) * 0.036 * k * scale, Math.cos(turn) * 0.036 * k * scale];
      oval(
        node,
        (i + (k > 0 ? 1 : 0)) % 2 ? needles : dark,
        [x + side[0], y + side[1] + out[1] * lift * 0.03, z + out[2] * lift * 0.03],
        [0.078 * scale, 0.036 * scale, 0.045 * scale],
        6,
        3,
        [0, 0, turn + 0.5 * k],
      );
    }
    const [x, y, z] = p;
    const lift = 0.052 * scale;
    const top = [x, y + out[1] * lift, z + out[2] * lift];
    if (i % 3 === 0) oval(node, berry, top, [0.027 * scale, 0.027 * scale, 0.027 * scale], 7, 5);
    if (i % 3 === 1) oval(node, glow, top, [0.018 * scale, 0.018 * scale, 0.018 * scale], 6, 4);
    if (i % 6 === 2) oval(node, gold, top, [0.031 * scale, 0.031 * scale, 0.031 * scale], 8, 5);
  }
}
/** An end panel, `inset` in from its outer face, between the two sides. */
function board(cab, line, bulge, color, inset, flip) {
  const reach = 8;
  sheet(
    cab,
    color,
    even(line, 7).map(([z, y]) =>
      Array.from({ length: reach + 1 }, (_, j) => {
        const u = (2 * j) / reach - 1,
          half = width(z, y) - 0.02;
        return [u * half, y, z + bulge * (1 - u * u) - Math.sign(bulge) * inset];
      }),
    ),
    flip,
  );
}
// On the chase side, a bowed tailboard with a spruce wreath and a tied velvet bow.
function tailboard(cab) {
  const face = (x, y, out = 0) => [x, y, tailZ(x, y) - out];
  board(cab, tailLine, -0.085, scarlet, 0, true);
  board(cab, tailLine, -0.085, wine, 0.07, false);
  const arch = (y0, y1, half, out) => {
    const run = [];
    for (let i = 0; i <= 8; i++) run.push([half * (i / 4 - 1), y0]);
    for (let i = 1; i <= 5; i++) run.push([half, y0 + ((y1 - y0) * i) / 5]);
    for (let i = 1; i <= 8; i++) run.push([half * (1 - i / 4), y1]);
    for (let i = 1; i <= 5; i++) run.push([-half, y1 + ((y0 - y1) * i) / 5]);
    return run.map(([x, y]) => face(x, y, out));
  };
  cord(cab, gold, arch(0.58, 1.44, 0.555, 0.004), 0.017, 7);
  for (const s of sides) {
    for (const y of [0.655, 1.365])
      oval(cab, gold, face(s * 0.485, y, 0.006), [0.03, 0.03, 0.018], 10, 6);
    const [x, y, z] = face(s * 0.479, 0.986, 0.012);
    oval(cab, gold, [x, y, z + 0.01], [0.062, 0.076, 0.026], 14, 8);
    oval(cab, glow, [x, y, z - 0.012], [0.043, 0.056, 0.026], 12, 8);
  }
  const wreath = group(cab, 'wreath', [0, 1.0, tailZ(0, 1.0) - 0.045]);
  wreath.rotation.x = -0.17;
  spruce(wreath, 24, (t) => {
    const a = 2 * Math.PI * t;
    return {
      p: [0.285 * Math.sin(a), 0.285 * Math.cos(a), 0],
      turn: -a,
      out: [0, 0, -1],
    };
  });
  const knot = group(wreath, 'velvet-bow', [0, 0.27, -0.085]);
  knot.rotation.y = Math.PI;
  bow(knot, '#e4323f', 0.17);
  for (const s of sides)
    loft(
      knot,
      '#c52434',
      smooth(
        [
          [0, 0, 0.01, 0.03, 0.012],
          [s * 0.05, -0.1, 0.02, 0.036, 0.01],
          [s * 0.105, -0.21, 0.004, 0.044, 0.01],
          [s * 0.115, -0.285, 0.014, 0.05, 0.01],
        ],
        2,
      ),
      8,
      up,
    );
  bake(knot);
  bake(wreath);
}
function front(cab) {
  board(cab, dashLine, 0.095, scarlet, 0, false);
  board(cab, dashLine, 0.095, wine, 0.06, true);
  const face = (x, y, out = 0) => [x, y, dashZ(x, y) + out];
  for (const [low, high, r] of [
    [0.68, 1.09, 0.02],
    [0.6, 0.99, 0.01],
  ])
    cord(
      cab,
      gold,
      smooth(
        [-0.6, -0.45, -0.22, 0, 0.22, 0.45, 0.6].map((x) =>
          face(x, low + (high - low) * Math.pow(Math.abs(x / 0.6), 1.7), 0.004),
        ),
        2,
      ),
      r,
      7,
    );
  // A snowflake in a gilt medallion.
  const [, y, z] = face(0, 1.02);
  const seal = group(cab, 'snow-seal', [0, y, z]);
  seal.rotation.x = 0.41;
  oval(seal, gold, [0, 0, 0.004], [0.172, 0.172, 0.036], 24, 6);
  oval(seal, pine, [0, 0, 0.018], [0.143, 0.143, 0.034], 22, 6);
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3,
      c = Math.cos(a),
      d = Math.sin(a);
    const at = (r, o = 0) => [c * r - d * o, d * r + c * o, 0.055 - 0.1 * r * r * 8];
    cord(seal, cream, [at(0), at(0.112)], 0.0085, 5);
    for (const o of sides) cord(seal, cream, [at(0.06), at(0.094, o * 0.032)], 0.0065, 5);
  }
  bake(seal);
}

// A hand-sized binnacle above the footwell. The dial and pointer share the
// same zero and sweep, ten major divisions of 100 mph each.
function controls(cab) {
  const panel = group(cab, 'drivers-panel', [0, 1.204, 0.932]);
  panel.rotation.x = -0.54;
  pad(panel, gold, [0, 0, 0], [1.082, 0.083, 0.276], 0.016);
  pad(panel, leather, [0, 0.014, 0], [1.05, 0.079, 0.246], 0.01);
  const dial = group(panel, 'speed-dial', [0, 0.058, 0]);
  loft(
    dial,
    gold,
    [
      [0, 0, 0, 0.116],
      [0, 0.012, 0, 0.11],
    ],
    32,
    up,
  );
  loft(
    dial,
    pine,
    [
      [0, 0.012, 0, 0.104],
      [0, 0.016, 0, 0.102],
    ],
    32,
    up,
  );
  const sweep = 1.5 * Math.PI;
  for (let i = 0; i <= 20; i++) {
    const a = sweep * (i / 20 - 0.5);
    box(
      dial,
      cream,
      [0.085 * Math.sin(a), 0.017, 0.085 * Math.cos(a)],
      [i % 2 ? 0.004 : 0.008, 0.003, i % 2 ? 0.012 : 0.023],
      [0, a, 0],
    );
  }
  const needle = group(dial, 'speed-needle', [0, 0.022, 0]);
  box(needle, '#ffab54', [0, 0, 0.033], [0.008, 0.005, 0.091]);
  oval(needle, gold, [0, 0.005, 0], [0.013, 0.006, 0.013], 10, 5);
  for (const [action, x, color] of [
    ['engine', -0.442, '#4baf7b'],
    ['brake', -0.3, scarlet],
  ]) {
    loft(
      panel,
      brass,
      [
        [x, 0.05, 0.015, 0.06],
        [x, 0.068, 0.015, 0.055],
      ],
      20,
      up,
    );
    const button = group(panel, `${action}-button`, [x, 0.068, 0.015]);
    button.userData.aircraftControl = {
      action,
      motion: { property: 'position', axis: 'y', scale: -0.017 },
    };
    loft(
      button,
      color,
      [
        [0, 0, 0, 0.043],
        [0, 0.03, 0, 0.043],
        [0, 0.038, 0, 0.039],
        [0, 0.041, 0, 0.03],
      ],
      20,
      up,
    );
    if (action === 'brake') {
      for (const s of sides) box(button, cream, [s * 0.011, 0.042, 0], [0.009, 0.004, 0.037]);
    } else {
      cord(
        button,
        cream,
        [
          [-0.014, 0.042, 0],
          [0, 0.042, 0.016],
          [0.014, 0.042, 0],
        ],
        0.005,
      );
    }
  }
  for (const [name, x, color] of [
    ['rein-stick', -0.167, pine],
    ['power-lever', 0.172, scarlet],
  ]) {
    pad(panel, brass, [x, 0.058, 0], [0.059, 0.014, 0.161], 0.005);
    box(panel, leather, [x, 0.066, 0], [0.033, 0.008, 0.134]);
    const lever = group(panel, name, [x, 0.06, 0]);
    cord(
      lever,
      gold,
      [
        [0, 0, 0],
        [0, 0.113, 0],
      ],
      0.012,
      8,
    );
    oval(lever, color, [0, 0.112, 0], [0.042, 0.041, 0.041], 16, 10);
  }
  const pedals = group(panel, 'steering-pedals', [0.374, 0.076, 0]);
  pad(pedals, gold, [0, 0, 0], [0.205, 0.021, 0.038], 0.006);
  for (const s of sides) pad(pedals, pine, [s * 0.08, 0.017, 0], [0.059, 0.031, 0.079], 0.008);
  const turn = (node, source, axis, scale, offset = 0) => ({
    node,
    source,
    property: 'rotation',
    axis,
    scale,
    offset,
  });
  return {
    nodes: [panel.name],
    bindings: [
      turn(needle.name, 'airspeed', 'y', sweep / 447.04, -sweep / 2),
      turn('rein-stick', 'pitchInput', 'x', -0.39),
      turn('rein-stick', 'rollInput', 'z', 0.4),
      turn('power-lever', 'power', 'x', 0.9, -0.45),
      turn(pedals.name, 'yawInput', 'y', -0.35),
    ],
  };
}

// A spruce-green bench: a rolled cushion and a buttoned back.
function bench(cab) {
  box(cab, leather, [0, 0.652, 0.039], [1.2, 0.317, 0.755]);
  pad(cab, velvet, [0, 0.832, 0.07], [1.24, 0.156, 0.78], 0.06, undefined, 2);
  const columns = 24,
    rows = 6;
  const back = group(cab, 'bench-back', [0, 1.1, -0.27]);
  back.rotation.x = 0.197;
  pad(back, velvet, [0, 0, -0.05], [1.24, 0.6, 0.11], 0.04, undefined, 2);
  sheet(
    back,
    velvet,
    Array.from({ length: rows + 1 }, (_, i) =>
      Array.from({ length: columns + 1 }, (_, j) => {
        const u = j / columns,
          v = i / rows;
        // Diamonds between the buttons, puffed where the diagonals are farthest.
        const p =
          Math.abs(Math.sin(Math.PI * (u * 6 + v * 1.5))) *
          Math.abs(Math.sin(Math.PI * (u * 6 - v * 1.5)));
        const edge = Math.min(1, 9 * Math.min(u, 1 - u, v, 1 - v));
        return [(u - 0.5) * 1.17, (v - 0.5) * 0.53, 0.004 + 0.056 * Math.sqrt(p) * edge];
      }),
    ),
    false,
    75,
  );
  bake(back);
  cord(
    cab,
    gold,
    smooth(
      [
        [-0.6, 1.36, -0.262],
        [-0.3, 1.412, -0.252],
        [0, 1.43, -0.248],
        [0.3, 1.412, -0.252],
        [0.6, 1.36, -0.262],
      ],
      2,
    ),
    0.026,
    8,
  );
}

export function sleigh(root, animation) {
  const cab = group(root, 'north-star-sleigh', [0, 0, cabZ]);
  for (const s of sides) side(cab, s);
  for (const z of [-0.879, 0.735]) pad(cab, brass, [0, 0.384, z], [1.31, 0.115, 0.108], 0.02);
  box(cab, leather, [0, 0.458, -0.09], [1.33, 0.09, 1.9]);
  tailboard(cab);
  front(cab);
  // Rolled gold caps over the tail and the dash, and the shelf behind the driver's panel.
  const cap = (z, y, bulge, r) =>
    cord(
      cab,
      gold,
      Array.from({ length: 11 }, (_, i) => {
        const u = i / 5 - 1;
        return [u * 0.655, y, z + bulge * (1 - u * u)];
      }),
      r,
      8,
    );
  cap(-1.39, 1.585, -0.085, 0.045);
  cap(1.205, 1.3, 0.095, 0.044);
  cap(-1.06, 0.43, -0.085, 0.024);
  cap(0.858, 0.43, 0.095, 0.024);
  sheet(
    cab,
    leather,
    [0, 1].map((edge) =>
      Array.from({ length: 11 }, (_, i) => {
        const u = i / 5 - 1;
        return edge ? [u * 0.65, 1.3, 1.2 + 0.095 * (1 - u * u)] : [u * 0.65, 1.268, 1.03];
      }),
    ),
    true,
  );
  // A swag of spruce along the dash.
  spruce(
    cab,
    17,
    (t) => {
      const u = 2 * (t + 0.5 / 17) - 1;
      return {
        p: [u * 0.5, 1.346 - 0.02 * Math.abs(u), 1.2 + 0.095 * (1 - u * u)],
        turn: 0,
        out: [0, 1, -0.15],
      };
    },
    0.82,
  );
  bench(cab);
  cargo(cab);
  santa(cab, animation);
  return controls(cab);
}
