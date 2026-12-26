/**
 * Weiwuying: one white roof wave over the open Banyan Plaza, on rounded cores, with a theater of
 * grass and steps where the roof comes down to the ground on the south side.
 *
 * The outline is the mapped one (OpenStreetMap way 203360692). Façade edges, glass bands, plaza
 * ramps and the rim of the theater were read from cameras solved on two open photographs; the roof
 * waves come from its outline there and from satellite laser heights
 * (see reference-rights/open-review.md). +X runs east along the long side, +Z faces the park in the
 * south; y = 0 is the south plaza.
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  canopy: { slot: 'roof', graph: 'metal_painted', metallic: 0.1, roughness: 0.72 },
  hull: { slot: 'wall', graph: 'metal_painted', metallic: 0.08, roughness: 0.75 },
  stone: { slot: 'trim', graph: 'concrete_plain', roughness: 0.92 },
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.12, roughness: 0.34 },
};

const roofWhite = rgb('dadcda');
const roofPale = rgb('d0d3d2');
const seam = rgb('8f9596');
const skylight = rgb('7f9aa6');
const panelA = rgb('e8e8e4');
const panelB = rgb('e1e2de');
const soffit = rgb('d2d1cb');
const shell = rgb('dcdbd5');
const glass = rgb('4b7270');
const glassPale = rgb('5f8886');
const bar = rgb('9fb2b0');
const dark = rgb('2c3a3c');
const paving = rgb('97958f');
const skirt = rgb('bcbab3');
const grassA = rgb('7c8a4e');
const grassB = rgb('6f7c45');
const seat = rgb('cfcabd');
const deck = rgb('a89b84');

/** Corners of the mapped outline: south-west, north-west, north-east, south-east. */
const SW = [-109.331, 79.456];
const NW = [-113.486, -77.371];
const NE = [109.848, -79.647];
const SE = [111.024, 79.456];
const FOOT = -3;

const at = (table, v) => {
  if (v <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++)
    if (v <= table[i][0]) {
      const [a, b] = [table[i - 1], table[i]];
      return a[1] + ((b[1] - a[1]) * (v - a[0])) / (b[0] - a[0]);
    }
  return table.at(-1)[1];
};
const ease = (t) => {
  const v = Math.max(0, Math.min(1, t));
  return v * v * (3 - 2 * v);
};
const mean = (list) => list[0].map((_, i) => list.reduce((s, c) => s + c[i], 0) / list.length);

/**
 * The four façades. `s` is x on the long sides and z on the short ones. `low` is the lower edge of
 * the white band, `glass` the window bands as [from, to, sill table, head table].
 */
const TOP = 17.4;
const sides = {
  south: {
    a: SW,
    b: SE,
    axis: 0,
    sign: 1,
    high: [
      [-88, TOP],
      [-80, 16.9],
      [-75, 16.2],
      [-70, 14.9],
      [-63.3, 12.2],
      [-56.3, 8.6],
      [-49, 4.5],
      [-41, 1.7],
      [-35, 0.5],
      [-29, 0.3],
      [-4, 0.3],
      [0, 0.6],
      [7.5, 3.6],
      [17.6, 7.9],
      [28, 14],
      [32.2, 15.6],
      [40.5, 17.2],
      [47, TOP],
    ],
    low: [
      [-109.4, 8.5],
      [-104, 8.7],
      [-94, 9.5],
      [-85.4, 9.9],
      [-77.6, 9.6],
      [-70, 8.5],
      [-63.4, 6.7],
      [-56.3, 4],
      [-49, 1.1],
      [-45, 0.04],
      [8, 0.04],
      [16.8, 2.9],
      [26.5, 6.4],
      [32.5, 9.1],
      [38.7, 10.4],
      [46.4, 10.7],
      [56.7, 10],
      [71.4, 8.8],
      [84.5, 8.5],
    ],
    glass: [
      [
        -109.331,
        -75.1,
        [
          [-109.3, 10.4],
          [-93.7, 11.3],
          [-82, 11.7],
        ],
        [
          [-88, 15.4],
          [-75, 14.2],
        ],
      ],
      [
        47.3,
        111.024,
        [
          [47.3, 13.1],
          [65, 11.4],
          [84.4, 10.4],
        ],
        [[47, 15.2]],
      ],
    ],
  },
  west: {
    a: NW,
    b: SW,
    axis: 1,
    sign: 1,
    high: [[0, TOP]],
    low: [
      [-58, 8.5],
      [-39, 9.1],
      [-28.5, 10.3],
      [-15.5, 12.5],
      [-2.3, 13.7],
      [9.6, 14],
      [24.8, 13],
      [40.1, 11],
      [53.7, 9.4],
      [65.7, 8.7],
      [79.5, 8.5],
    ],
    glass: [
      [
        -77.371,
        -20.6,
        [
          [-77, 10.5],
          [-47, 11],
          [-35, 11.4],
          [-20.6, 13.6],
        ],
        [[0, 15.4]],
      ],
      [
        37,
        79.456,
        [
          [37, 13.9],
          [45, 12.6],
          [58, 11.2],
          [79.5, 10.5],
        ],
        [[0, 15.5]],
      ],
    ],
  },
  north: {
    a: NW,
    b: NE,
    axis: 0,
    sign: -1,
    high: [[0, TOP]],
    low: [
      [-57, 8.5],
      [-41, 9],
      [-9, 11.5],
      [18, 12.8],
      [28, 11.6],
      [32, 7.6],
      [35, 4.6],
      [37, 0.04],
      [46, 0.04],
      [49, 5],
      [54, 9],
      [62, 11],
      [78, 9.6],
      [90, 8.5],
    ],
    glass: [
      [
        -113.486,
        -10,
        [
          [-113, 10.5],
          [-85, 11],
          [-50, 11.5],
          [-31, 11.9],
          [-10, 13.4],
        ],
        [[0, 15.4]],
      ],
      [
        78,
        109.848,
        [
          [78, 12.6],
          [94, 11],
          [109, 10.5],
        ],
        [[0, 15.4]],
      ],
    ],
  },
  east: {
    a: NE,
    b: SE,
    axis: 1,
    sign: -1,
    high: [[0, TOP]],
    low: [
      [-79.6, 8.5],
      [-70, 9.3],
      [-60, 11],
      [-52, 12.2],
      [-42, 12.6],
      [-38.5, 11.5],
      [-36.5, 8],
      [-34, 0.04],
      [-29, 0.04],
      [-26.5, 8],
      [-24.5, 12],
      [-20, 13.4],
      [0, 13.8],
      [20, 13.7],
      [36, 12.9],
      [47, 11.4],
      [58, 9.6],
      [69, 8.6],
      [79.5, 8.5],
    ],
    glass: [
      [
        -79.647,
        -60,
        [
          [-79, 10.5],
          [-67, 12.3],
          [-60, 13.5],
        ],
        [[0, 15.4]],
      ],
      [
        47,
        79.456,
        [
          [47, 13.3],
          [58, 11.6],
          [74, 10.5],
        ],
        [[0, 15.4]],
      ],
    ],
  },
};
/** Plan point of a façade at s. */
const on = (side, s) => {
  const { a, b, axis } = sides[side];
  const t = (s - a[axis]) / (b[axis] - a[axis]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
};
const westX = (z) => on('west', z)[0];
const eastX = (z) => on('east', z)[0];
const northZ = (x) => on('north', x)[1];
const SOUTH = 79.456;

/** Roof waves [x, z, height, reach in x, reach in z] over a level of 19 m behind the parapet. */
const WAVES = [
  [-73.7, -1.7, 11.4, 24.4, 38.1],
  [0.7, -21.1, 17.95, 50.7, 30.9],
  [68.4, 23.7, 13.3, 25.7, 33.4],
  [48.7, -45.4, 12.4, 26.5, 12.1],
];
/** Rim of the open-air theater in the roof [x, z, y]. */
const RIM = [
  [-75, SOUTH, 16.2],
  [-70, 68, 19.2],
  [-60, 59, 19.4],
  [-50, 52.5, 19.5],
  [-40, 46, 19.4],
  [-32, 41.5, 19.4],
  [-20, 40, 19.3],
  [-10, 42, 19],
  [0, 46, 17.4],
  [8, 52, 15.5],
  [15, 59, 13.8],
  [20, 65, 12.9],
  [24, 71, 12.6],
  [28, SOUTH, 14],
];
const rimZ = (x) =>
  x <= -75 || x >= 28
    ? SOUTH
    : at(
        RIM.map(([a, z]) => [a, z]),
        x,
      );
const rimY = (x) =>
  at(
    RIM.map(([a, , y]) => [a, y]),
    x,
  );

function waves(x, z) {
  let y = 19;
  for (const [cx, cz, h, rx, rz] of WAVES)
    y += h * Math.exp(-(((x - cx) / rx) * ((x - cx) / rx) + ((z - cz) / rz) * ((z - cz) / rz)));
  return y;
}
/** Height of the white roof. */
function roofAt(x, z) {
  let y = waves(x, z);
  // Pull the skin onto the rim of the theater.
  let best = Infinity;
  let gap = 0;
  for (let i = 1; i < RIM.length; i++) {
    const [a, b] = [RIM[i - 1], RIM[i]];
    const v = [b[0] - a[0], b[1] - a[1]];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * v[0] + (z - a[1]) * v[1]) / (v[0] * v[0] + v[1] * v[1])));
    const [px, pz] = [a[0] + v[0] * t, a[1] + v[1] * t];
    const d = Math.hypot(x - px, z - pz);
    if (d < best) {
      best = d;
      gap = a[2] + (b[2] - a[2]) * t - waves(px, pz);
    }
  }
  y += gap * Math.exp((-best * best) / 128);
  // Down to the parapets of the façades.
  const south = x <= -75 || x >= 28 ? SOUTH - z : Infinity;
  for (const [d, edge] of [
    [x - westX(z), TOP],
    [eastX(z) - x, TOP],
    [z - northZ(x), TOP],
    [south, at(sides.south.high, x)],
  ])
    if (d < 6) y = edge + (y - edge) * ease(d / 6);
  return y;
}
const bowlAt = (x, t) => {
  const foot = at(sides.south.high, x);
  return foot + (rimY(x) - foot) * Math.pow(t, 1.08);
};

/** Level of the open plaza: up to 3.5 m over the south side toward the corners with basements. */
function plazaAt(x, z) {
  const west =
    at(
      [
        [-40, 1],
        [-22, 0.65],
        [-8, 0.47],
        [18, 0.26],
        [39, 0.08],
        [55, 0],
      ],
      z,
    ) *
    at(
      [
        [-75, 1],
        [-60, 0.9],
        [-21, 0.57],
        [10, 0],
      ],
      x,
    );
  const east =
    at(
      [
        [48, 0],
        [60, 0.23],
        [72, 0.66],
        [85, 1],
      ],
      x,
    ) *
    at(
      [
        [15, 0],
        [45, 1],
      ],
      z,
    );
  return 0.05 + 3.45 * Math.max(west, east);
}

/** Rounded cores [x, z, half width, half depth]. */
const CORES = [
  [-80, -6, 24, 42],
  [-86, 60, 15.5, 13.5],
  [0, -26, 34, 34],
  [73, 14, 28, 30],
  [66, -50, 24, 17],
];
const corePoint = ([cx, cz, rx, rz], angle) => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const p = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.78);
  return [cx + rx * p(c), cz + rz * p(s)];
};
const outlines = CORES.map((core) =>
  Array.from({ length: 48 }, (_, i) => corePoint(core, (i / 48) * Math.PI * 2)),
);
function distance([x, z], ring) {
  let d = Infinity;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const v = [b[0] - a[0], b[1] - a[1]];
    const l = v[0] * v[0] + v[1] * v[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * v[0] + (z - a[1]) * v[1]) / l));
    d = Math.min(d, Math.hypot(x - a[0] - v[0] * t, z - a[1] - v[1] * t));
  }
  return d;
}
const rimLine = RIM.map(([x, z]) => [x, z]);
const inner = ([x, z]) =>
  Math.min(
    x - westX(z),
    eastX(z) - x,
    z - northZ(x),
    SOUTH - z,
    z > 30 ? distance([x, z], [...rimLine, ...rimLine.slice(1, -1).reverse()]) : Infinity,
  );

/** Width of the strip that carries each façade edge into the underside. */
const STRIP = 2.6;
/** Underside of the roof between the cores: the façade edges carried inward to about 10.5 m. */
function soffitAt(x, z) {
  let [sum, weight] = [10.5 / 170, 1 / 170];
  for (const [d, edge] of [
    [x - westX(z), at(sides.west.low, z)],
    [eastX(z) - x, at(sides.east.low, z)],
    [z - northZ(x), at(sides.north.low, x)],
    [SOUTH - z, at(sides.south.low, x)],
  ]) {
    const w = 1 / ((Math.max(0, d) + 1.5) * (Math.max(0, d) + 1.5));
    // The legs in the north and east façades are thin: behind them the full height is back at once.
    const y = d === SOUTH - z ? edge : edge + (Math.max(edge, 8.5) - edge) * ease(d / STRIP);
    sum += y * w;
    weight += w;
  }
  const y = sum / weight;
  const rim = rimZ(x);
  if (z > rim) return Math.min(y, bowlAt(x, (SOUTH - z) / (SOUTH - rim)) - 1.4);
  return y;
}

const V = ([x, z], y) => [x, y, z];
function facet(out, slot, a, b, c, color) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (Math.hypot(...n) > 2e-3) tri(out, slot, a, b, c, color);
}
/** Four corners that need not lie in one plane. */
function patch(out, slot, a, b, c, d, color) {
  facet(out, slot, a, b, c, color);
  facet(out, slot, a, c, d, color);
}

const noise = (a, b) => {
  const v = Math.sin(a * 91.7 + b * 47.3) * 9173.31;
  return v - Math.floor(v);
};
const divide = (stops, step) => {
  const list = [];
  for (let i = 1; i < stops.length; i++) {
    const n = Math.max(1, Math.round((stops[i] - stops[i - 1]) / step));
    for (let k = 0; k < n; k++) list.push(stops[i - 1] + ((stops[i] - stops[i - 1]) * k) / n);
  }
  list.push(stops.at(-1));
  return list;
};

/** Bends of the south edge where it runs down to the ground; façade and slope share these stations. */
const MOUTH = [-75, -70, -63.3, -56.3, -49, -41, -35, -29, -4, 0, 7.5, 17.6, 28];

/** Roof and theater slope share one net, so that the white skin ends exactly on the rim. */
function roof(out, tier) {
  const step = [28, 14, 5.6, 4.2][tier];
  const across = divide(
    [
      SW[0],
      ...(tier === 0 ? [] : [-103]),
      ...MOUTH.filter((_, i) => tier > 0 || i % 2 === 0),
      ...(tier === 0 ? [] : [42, 105]),
      SE[0],
    ],
    step,
  );
  const rows = [6, 11, 27, 36][tier];
  const slope = [2, 4, 8, 12][tier];
  const west = (x) => Math.max(0, Math.min(1, (-75 - x) / 34.331));
  const east = (x) => Math.max(0, Math.min(1, (x - 28) / 83.024));
  const place = (x, z) => [
    x + (westX(z) - SW[0]) * west(x) + (eastX(z) - SE[0]) * east(x),
    z,
  ];
  // Rows crowd at both ends, where the skin bends down to the parapet.
  const ends = tier === 0 ? [0, 0.045] : [0, 0.015, 0.038];
  const shares = [...ends];
  const from = ends.at(-1);
  const inside = rows - 2 * (ends.length - 1);
  for (let i = 1; i <= inside; i++) shares.push(from + ((1 - 2 * from) * i) / inside);
  for (const e of ends.slice(0, -1).reverse()) shares.push(1 - e);
  const net = across.map((x) => {
    const [z0, z1] = [northZ(x), rimZ(x)];
    return shares.map((t) => {
      const p = place(x, z0 + (z1 - z0) * t);
      return V(p, t === 1 && x > -75 && x < 28 ? rimY(x) : roofAt(...p));
    });
  });
  for (let i = 1; i < across.length; i++)
    for (let j = 1; j < shares.length; j++) {
      const color = mean([roofWhite, noise(i, j) > 0.5 ? roofWhite : roofPale]);
      patch(out, 'canopy', net[i - 1][j], net[i][j], net[i][j - 1], net[i - 1][j - 1], color);
    }
  // Grass slope, with a pale bed where the rows of seats lie.
  for (let i = 1; i < across.length; i++) {
    const [x0, x1] = [across[i - 1], across[i]];
    if (x0 < -75.01 || x1 > 28.01) continue;
    const p = (x, k) => {
      const t = k / slope;
      const z = SOUTH + (rimZ(x) - SOUTH) * t;
      return [x, t === 1 ? rimY(x) : bowlAt(x, t), z];
    };
    for (let k = 0; k < slope; k++) {
      const [mx, my] = [(x0 + x1) / 2, bowlAt((x0 + x1) / 2, (k + 0.5) / slope)];
      const seats = mx < SEATS && my < 11.5;
      const color = seats ? mean([seat, seat, deck]) : noise(i, k) > 0.5 ? grassA : grassB;
      patch(out, seats ? 'stone' : 'turf', p(x0, k), p(x1, k), p(x1, k + 1), p(x0, k + 1), color);
    }
  }
  if (tier < 2) return;
  // Raised seams along the net, as the dark lines that show the waves in the photographs.
  const lift = 0.07;
  const strip = (a, b, side) => {
    const w = 0.16;
    const [p, q] = [a, b].map(([x, y, z]) => [x, y + lift, z]);
    const o = side ? [w, 0] : [0, w];
    const f = ([x, y, z], k) => [x + o[0] * k, y, z + o[1] * k];
    if (side) patch(out, 'canopy', f(p, -1), f(q, -1), f(q, 1), f(p, 1), seam);
    else patch(out, 'canopy', f(p, 1), f(q, 1), f(q, -1), f(p, -1), seam);
  };
  for (const target of [-84, -56, -28, 0, 28, 56, 84]) {
    let i = 0;
    for (const [k, x] of across.entries()) if (Math.abs(x - target) < Math.abs(across[i] - target)) i = k;
    for (let j = 3; j < shares.length - 2; j++) strip(net[i][j - 1], net[i][j], true);
  }
  for (const share of [0.2, 0.4, 0.6, 0.8]) {
    const j = Math.round(share * (shares.length - 1));
    for (let i = 2; i < across.length - 1; i++) strip(net[i - 1][j], net[i][j], false);
  }
  for (const [x, z, turn] of SKYLIGHTS) {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const p = (u, v) => {
      const q = [x + u * c - v * s, z + u * s + v * c];
      return [q[0], roofAt(...q) + 0.32, q[1]];
    };
    const n = 3;
    for (let k = 0; k < n; k++) {
      const [u0, u1] = [-3.2 + (6.4 * k) / n, -3.2 + (6.4 * (k + 1)) / n];
      const cut = (u) => (Math.abs(u) > 3 ? 1 : 1.9);
      patch(out, 'glazing', p(u0, cut(u0)), p(u1, cut(u1)), p(u1, -cut(u1)), p(u0, -cut(u0)), skylight);
    }
  }
}
/** Skylights read from the photograph on the west and middle waves, repeated on the others. */
const SKYLIGHTS = [
  [-21.3, 0.8, 0.5],
  [-23.3, 10.3, 0.5],
  [9.5, 3.6, 0.5],
  [38.1, 25.8, 0.6],
  [-27.5, 33.6, 0.4],
  [-76.2, 26.4, 0],
  [-85.7, 15.3, 0],
  [-90.4, 30.1, 0],
  [-56.7, 14.9, 0.3],
  [-40.3, 2.8, 0.3],
  [18, 38, 0.6],
  [38, 52, 0.6],
  [78, 12, 0.2],
  [88, 26, 0.2],
  [12, -42, 0],
  [-14, -48, 0],
  [40, -30, 0.3],
  [-88, -34, 0],
];

/** East end of the seats; the rest of the slope is grass. */
const SEATS = -9;
/** Rows of steps that follow the level lines of the theater slope. */
function theater(out, tier) {
  if (tier >= 2) {
    const pitch = tier === 3 ? 0.62 : 0.95;
    const n = tier === 3 ? 9 : 6;
    let row = 0;
    for (let y = 1.1; y < 11.6; y += pitch, row++) {
      const left = at(
        [...sides.south.high].slice(0, 9).reverse().map(([x, h]) => [h, x]),
        y,
      );
      const x0 = Math.min(-36, left + 1.2);
      const x1 = SEATS + 5 * noise(row, 3) - (y > 9 ? 4 : 0);
      const z = (x) => {
        const foot = at(sides.south.high, x);
        const t = Math.pow(Math.max(0, (y - foot) / (rimY(x) - foot)), 1 / 1.08);
        return SOUTH - (SOUTH - rimZ(x)) * t;
      };
      for (let k = 0; k < n; k++) {
        const [a, b] = [x0 + ((x1 - x0) * k) / n, x0 + ((x1 - x0) * (k + 1)) / n];
        const [za, zb] = [z(a), z(b)];
        const [lo, hi] = [y - 0.12, y + 0.36];
        patch(out, 'stone', [a, lo, za + 0.1], [b, lo, zb + 0.1], [b, hi, zb + 0.1], [a, hi, za + 0.1], seat);
        patch(out, 'stone', [a, hi, za + 0.1], [b, hi, zb + 0.1], [b, hi, zb - 0.75], [a, hi, za - 0.75], deck);
      }
    }
  }
  // Control room at the head of the seats.
  const [x0, x1, z0, z1] = [-30.5, -8, 55.4, 47.4];
  const [y0, y1] = [11.6, 15.7];
  const q = (slot, a, b, c, d, color) => quad4(out, slot, a, b, c, d, color);
  const lip = tier === 0 ? z0 : z0 + 1;
  q('hull', [x0, y1, lip], [x1, y1, lip], [x1, y1, z1], [x0, y1, z1], panelA);
  if (tier === 0) {
    q('glazing', [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], glass);
    return;
  }
  q('hull', [x0, y1 - 0.9, z0 + 1], [x1, y1 - 0.9, z0 + 1], [x1, y1, z0 + 1], [x0, y1, z0 + 1], panelA);
  q('hull', [x1, y1 - 0.9, z0 + 1], [x0, y1 - 0.9, z0 + 1], [x0, y1 - 0.9, z0 - 1.2], [x1, y1 - 0.9, z0 - 1.2], soffit);
  q('glazing', [x0, y0, z0 - 1.2], [x1, y0, z0 - 1.2], [x1, y1 - 0.9, z0 - 1.2], [x0, y1 - 0.9, z0 - 1.2], dark);
  for (const [x, sign] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const p = [
      [x, y0, z0 - 1.2],
      [x, y0, z1],
      [x, y1, z1],
      [x, y1, z0 + 1],
      [x, y1 - 0.9, z0 + 1],
      [x, y1 - 0.9, z0 - 1.2],
    ];
    const order = sign > 0 ? [0, 1, 2, 3, 4, 5] : [0, 5, 4, 3, 2, 1];
    const f = (a, b, c) => facet(out, 'hull', p[order[a]], p[order[b]], p[order[c]], panelB);
    f(0, 1, 5);
    f(1, 2, 5);
    f(2, 3, 5);
    f(3, 4, 5);
  }
}

/** Stations along a façade: ends of the glass, bends of both edges and an even division. */
function stations(name, tier) {
  const side = sides[name];
  const [s0, s1] = [side.a[side.axis], side.b[side.axis]];
  const marks = [s0, s1, ...side.glass.flatMap(([a, b]) => [a, b])];
  if (tier > 0) for (const [s] of [...side.low, ...side.high]) marks.push(s);
  else for (const s of { south: [...MOUTH.filter((_, i) => i % 2 === 0), 40.5], north: [28, 37, 46, 54], west: [], east: [-38.5, -34, -29, -24.5] }[name]) marks.push(s);
  if (tier === 0 && name === 'west') marks.push(6);
  const sorted = marks.filter((s) => s >= s0 - 0.01 && s <= s1 + 0.01).sort((a, b) => a - b);
  const kept = sorted.filter((s, i) => i === 0 || s - sorted[i - 1] > (tier === 3 ? 0.8 : 1.6));
  kept[0] = s0;
  if (s1 - kept.at(-1) < 1.6 && kept.length > 2) kept.pop();
  kept.push(s1);
  return divide(kept, [60, 14, 5, 2.6][tier]);
}

function facades(out, tier) {
  for (const name of Object.keys(sides)) {
    const side = sides[name];
    const n = Math.hypot(side.b[0] - side.a[0], side.b[1] - side.a[1]);
    const t = [(side.b[0] - side.a[0]) / n, (side.b[1] - side.a[1]) / n];
    // Outward normal: +z on the south, −x on the west, −z on the north, +x on the east.
    const normal = { south: [-t[1], t[0]], west: [-t[1], t[0]], north: [t[1], -t[0]], east: [t[1], -t[0]] }[name];
    const flip = side.sign < 0;
    const P = (s, y, d) => {
      const [x, z] = on(name, s);
      return [x + normal[0] * d, y, z + normal[1] * d];
    };
    const put = (slot, a, b, ya, yb, za, zb, color, d = 0) => {
      const p = [P(a, ya, d), P(b, yb, d), P(b, zb, d), P(a, za, d)];
      if (flip) patch(out, slot, p[1], p[0], p[3], p[2], color);
      else patch(out, slot, ...p, color);
    };
    const list = stations(name, tier);
    for (let i = 1; i < list.length; i++) {
      const [a, b] = [list[i - 1], list[i]];
      const m = (a + b) / 2;
      const low = [at(side.low, a), at(side.low, b)];
      const high = [at(side.high, a), at(side.high, b)];
      const color = tier < 2 ? mean([panelA, panelB]) : i % 2 ? panelA : panelB;
      const band = side.glass.find(([g0, g1]) => m > g0 && m < g1);
      if (!band) {
        put('hull', a, b, low[0], low[1], high[0], high[1], color);
        continue;
      }
      const sill = [at(band[2], a), at(band[2], b)];
      const head = [at(band[3], a), at(band[3], b)];
      put('hull', a, b, low[0], low[1], sill[0], sill[1], color);
      put('hull', a, b, head[0], head[1], high[0], high[1], color);
      put('glazing', a, b, sill[0], sill[1], head[0], head[1], tier < 2 ? mean([glass, glassPale, bar]) : i % 3 ? glass : glassPale);
      if (tier < 2) continue;
      put('hull', a, a + 0.14, sill[0], sill[0], head[0], head[0], bar, 0.05);
      // The slanted posts of the roof truss show through the glass.
      if (i % 3 === 1 && i + 1 < list.length && b - a > 1.5) {
        const w = Math.min(0.5, (b - a) / 4);
        const p = [P(a + 0.2, sill[0], 0.035), P(a + 0.2 + w, sill[0], 0.035), P(b, head[1], 0.035), P(b - w, head[1], 0.035)];
        if (flip) patch(out, 'hull', p[1], p[0], p[3], p[2], bar);
        else patch(out, 'hull', ...p, bar);
      }
    }
  }
}

/** Flared walls of the cores and the level underside of the roof between them. */
function underside(out, tier) {
  const around = [8, 14, 28, 40][tier];
  const steps = [1, 3, 5, 7][tier];
  const flat = [];
  const points = [];
  const holes = [];
  /**
   * `plan` is where the point stands for the triangulation. The sides bow inward by up to 30 cm
   * there: on a straight line points would be dropped, and an arch would be closed by its chord.
   */
  const push = (p, y, plan = p) => {
    flat.push(...plan);
    points.push(V(p, y));
  };
  // Once round the outline: south, east and north against their direction, west. A strip along each
  // façade carries the curve of its edge 2.6 m inward. Below the theater the open field ends at the
  // rim, and a net of its own runs down to the ground.
  const mouth = [];
  const inward = { south: [0, -1], north: [0, 1], west: [1, 0], east: [-1, 0] };
  for (const name of ['south', 'east', 'north', 'west']) {
    const side = sides[name];
    const list = stations(name, tier);
    const [s0, s1] = [side.a[side.axis], side.b[side.axis]];
    const back = name === 'east' || name === 'north';
    if (back) list.reverse();
    const within = (s) => {
      const [x, z] = on(name, s0 + STRIP + ((s - s0) * (s1 - s0 - 2 * STRIP)) / (s1 - s0));
      return [x + inward[name][0] * STRIP, z + inward[name][1] * STRIP];
    };
    const open = (s) => name === 'south' && s > -75.01 && s < 28.01;
    for (const [i, s] of list.entries()) {
      const next = list[i + 1];
      if (open(s)) mouth.push(s);
      const p = within(s);
      if (next !== undefined && !(open(s) && open(next))) {
        const q = within(next);
        const [a, b] = [V(on(name, s), at(side.low, s)), V(on(name, next), at(side.low, next))];
        patch(out, 'hull', a, V(p, soffitAt(...p)), V(q, soffitAt(...q)), b, soffit);
      }
      if (next === undefined) continue;
      const bow = 0.3 * Math.cos((s / 115) * (Math.PI / 2));
      const bowed = [p[0] + inward[name][0] * bow, p[1] + inward[name][1] * bow];
      if (!open(s)) push(p, soffitAt(...p), bowed);
      else if (Math.abs(s + 75) < 0.02 || Math.abs(s - 28) < 0.02) {
        const edge = [[s, SOUTH], at(side.low, s)];
        if (s < 0) push(p, soffitAt(...p), bowed);
        push(...edge);
        if (s > 0) push(p, soffitAt(...p), bowed);
      } else push([s, rimZ(s)], soffitAt(s, rimZ(s)));
    }
  }
  const deep = [2, 3, 5, 7][tier];
  const under = (x, k) => {
    const z = SOUTH + (rimZ(x) - SOUTH) * (k / deep);
    return [x, k === 0 ? at(sides.south.low, x) : soffitAt(x, z), z];
  };
  for (let i = 1; i < mouth.length; i++)
    for (let k = 0; k < deep; k++) {
      const [a, b] = [mouth[i - 1], mouth[i]];
      patch(out, 'hull', under(a, k), under(a, k + 1), under(b, k + 1), under(b, k), soffit);
    }
  for (const [c, core] of CORES.entries()) {
    const rings = [];
    const spread = [];
    for (let i = 0; i < around; i++) {
      const angle = (i / around) * Math.PI * 2;
      const p = corePoint(core, angle);
      const [q0, q1] = [corePoint(core, angle - 0.02), corePoint(core, angle + 0.02)];
      const l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]);
      const n = [(q1[1] - q0[1]) / l, -(q1[0] - q0[0]) / l];
      let w = 0.4;
      while (w < 8.5) {
        const q = [p[0] + n[0] * (w + 0.3), p[1] + n[1] * (w + 0.3)];
        const others = Math.min(...outlines.filter((_, k) => k !== c).map((ring) => distance(q, ring)));
        if (inner(q) < STRIP + 0.5 || others < w + 1) break;
        w += 0.3;
      }
      spread.push({ p, n, w });
    }
    for (let k = 0; k <= steps; k++) {
      const angle = (Math.PI / 2) * (k / steps);
      rings.push(
        spread.map(({ p, n, w }) => {
          const d = w * (1 - Math.cos(angle));
          const q = [p[0] + n[0] * d, p[1] + n[1] * d];
          const base = plazaAt(...p) - (tier < 2 ? 1.4 : 0.4);
          const end = [p[0] + n[0] * w, p[1] + n[1] * w];
          return V(q, base + (soffitAt(...end) - base) * Math.sin(angle));
        }),
      );
    }
    for (let k = 0; k < steps; k++)
      for (let i = 0; i < around; i++) {
        const j = (i + 1) % around;
        const color = mean([shell, k > steps / 2 ? soffit : shell]);
        patch(out, 'hull', rings[k][i], rings[k + 1][i], rings[k + 1][j], rings[k][j], color);
      }
    holes.push(points.length);
    for (const [x, y, z] of rings.at(-1)) push([x, z], y);
    if (tier >= 2) coreGlass(out, core, spread);
  }
  const index = earcut(flat, holes);
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [points[index[i]], points[index[i + 1]], points[index[i + 2]]];
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    facet(out, 'hull', a, up ? c : b, up ? b : c, soffit);
  }
}
/** Dark glazed fronts at the foot of the cores. */
const FRONTS = [
  [0, [-0.5, 0.35], [2.3, 2.8], [3.9, 4.5]],
  [1, [1.1, 1.75]],
  [2, [0.9, 2.2], [3.5, 4.1], [5.2, 5.9]],
  [3, [0.7, 2], [3.6, 4.4]],
  [4, [2.6, 3.4], [4.9, 5.6]],
];
function coreGlass(out, core) {
  const [, ...ranges] = FRONTS.find(([k]) => CORES[k] === core);
  for (const [a0, a1] of ranges) {
    const n = 5;
    const p = (i, d) => {
      const angle = a0 + ((a1 - a0) * i) / n;
      const q = corePoint(core, angle);
      const l = Math.hypot(q[0] - core[0], q[1] - core[1]);
      return [q[0] + ((q[0] - core[0]) / l) * d, q[1] + ((q[1] - core[1]) / l) * d];
    };
    for (let i = 0; i < n; i++) {
      const [a, b] = [p(i, 0.95), p(i + 1, 0.95)];
      const [ya, yb] = [plazaAt(...a), plazaAt(...b)];
      patch(out, 'glazing', V(b, yb - 0.1), V(a, ya - 0.1), V(a, ya + 3.1), V(b, yb + 3.1), i % 2 ? dark : mean([dark, glass]));
      const [c, d] = [p(i, -0.6), p(i + 1, -0.6)];
      patch(out, 'hull', V(b, yb + 3.1), V(a, ya + 3.1), V(c, ya + 3.1), V(d, yb + 3.1), shell);
    }
    // Cheeks between the front and the rounded wall behind it.
    for (const [i, q, r] of [[0, -0.6, 0.95], [n, 0.95, -0.6]]) {
      const [a, b] = [p(i, q), p(i, r)];
      const y = plazaAt(...p(i, 0.95));
      patch(out, 'hull', V(b, y - 0.1), V(a, y - 0.1), V(a, y + 3.1), V(b, y + 3.1), shell);
    }
  }
}

/** Plaza floor, its white edges over the basement windows, and the skirt. */
function plaza(out, tier) {
  const xs = divide([-109.331, -75, -60, -21, 10, 48, 60, 72, 85, 111.024], [60, 40, 20, 14][tier]);
  const zs = divide([-77.371, -40, -22, -8, 18, 39, 55, SOUTH], [60, 40, 20, 14][tier]);
  const point = (x, z) => {
    const u = (x - SW[0]) / (SE[0] - SW[0]);
    const v = (z + 77.371) / (SOUTH + 77.371);
    const n = on('north', NW[0] + (NE[0] - NW[0]) * u);
    const s = on('south', x);
    const p = [n[0] + (s[0] - n[0]) * v, n[1] + (s[1] - n[1]) * v];
    return V(p, plazaAt(...p));
  };
  const coarse = (list) => (tier === 0 ? list.filter((_, i) => i % 3 === 0 || i === list.length - 1) : list);
  const [cx, cz] = [coarse(xs), coarse(zs)];
  for (let i = 1; i < cx.length; i++)
    for (let j = 1; j < cz.length; j++)
      patch(out, 'footing', point(cx[i - 1], cz[j]), point(cx[i], cz[j]), point(cx[i], cz[j - 1]), point(cx[i - 1], cz[j - 1]), paving);
  // Round the outline, outward on every side.
  const ring = [
    ...cx.map((x) => point(x, SOUTH)),
    ...cz.slice(0, -1).reverse().map((z) => point(SE[0], z)),
    ...cx.slice(0, -1).reverse().map((x) => point(x, -77.371)),
    ...cz.slice(1, -1).map((z) => point(SW[0], z)),
  ];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const wall = (slot, ya, yb, za, zb, color, d = 0) => {
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const n = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l];
      const e = ([x, , z], y) => [x + n[0] * d, y, z + n[1] * d];
      patch(out, slot, e(a, ya), e(b, yb), e(b, zb), e(a, za), color);
    };
    wall('hull', FOOT, FOOT, a[1], b[1], tier < 2 ? mean([panelB, skirt]) : panelB);
    if (tier === 0) continue;
    const top = [a[1] - 1.35, b[1] - 1.35];
    if (Math.max(...top) < 0.4) continue;
    wall('glazing', -1.6, -1.6, Math.max(-1.6, top[0]), Math.max(-1.6, top[1]), tier < 2 ? mean([glass, panelB]) : glass, 0.05);
    if (tier < 2) continue;
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 3));
    for (let k = 0; k < n; k++) {
      const f = (t) => [a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t];
      const [p, q] = [f(k / n), f(k / n + 0.05 / n)];
      const y = Math.max(-1.6, top[0] + ((top[1] - top[0]) * k) / n);
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const o = [(-(b[2] - a[2]) / l) * 0.1, ((b[0] - a[0]) / l) * 0.1];
      patch(out, 'hull', [p[0] + o[0], -1.6, p[2] + o[1]], [q[0] + o[0], -1.6, q[2] + o[1]], [q[0] + o[0], y, q[2] + o[1]], [p[0] + o[0], y, p[2] + o[1]], bar);
    }
  }
}

function build(out, tier) {
  roof(out, tier);
  theater(out, tier);
  facades(out, tier);
  underside(out, tier);
  plaza(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
