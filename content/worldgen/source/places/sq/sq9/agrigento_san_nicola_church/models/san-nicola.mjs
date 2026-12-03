import {
  abox,
  facade,
  fbox,
  gableRoof,
  opening,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  molding: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  covering: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
  tiles: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
};
const tone = Object.fromEntries(
  Object.entries({
    front: 'ecc99b',
    stone: 'ddbf95',
    shadow: 'c7ad87',
    north: 'd1b88f',
    course: 'd9bb92',
    lighter: 'e9ca9f',
    wear: 'c5a981',
    drip: '9b876b',
    dress: 'e4c293',
    scarce: 'd9b78d',
    foundation: 'dfc29a',
    mainRoof: '777266',
    seam: '928978',
    tile: 'a88a6f',
    tileLight: 'b19a83',
    tileDark: '937c6c',
    door: '574b43',
    wood: '716251',
    insert: '4d443c',
    deep: '4c443b',
    whitish: 'dfd6bb',
  }).map(([key, color]) => [key, rgb(color)]),
);
const half = 5.8;
const front = 16.93;
const facadeZ = 16.4;
const rear = -24.29;
const spring = 2.52;
const threshold = 0.21;
const F = facade([0, facadeZ], [1, 0]);

function box(o, slot, x0, x1, y0, y1, z0, z1, color) {
  abox(o, slot, [x0, y0, z0], [x1, y1, z1], tone[color]);
}
function slab(o, slot, plane, x0, x1, y0, y1, d0, d1, color) {
  fbox(o, slot, plane, x0, x1, y0, y1, d0, d1, tone[color]);
}

function baseAndWalls(o, level) {
  box(o, 'base', -5.87, 5.87, -1.0, 0.58, rear, front, 'foundation');
  box(o, 'wall', -half, half, 0.28, 11.87, -3.2, facadeZ - 0.08, 'stone');
  box(o, 'wall', -5.77, 5.77, 0.28, 11.29, -13.8, -3.16, 'stone');
  box(o, 'wall', -5.75, 5.75, 0.28, 10.47, -19.77, -13.76, 'shadow');
  box(o, 'wall', -5.74, 5.74, 0.28, 8.66, rear, -19.73, 'north');
  box(o, 'molding', -5.91, 5.91, 0.56, 0.72, -18.82, 16.52, 'wear');
  for (const [a, b, h] of [
    [-13.38, -12.87, 11.39],
    [-4.49, -4.18, 11.56],
    [3.36, 3.62, 12.04],
    [10.72, 11.04, 12.04],
  ]) {
    box(o, 'molding', -5.89, -5.78, 0.66, h, a, b, 'stone');
    if (level >= 1) box(o, 'molding', 5.71, 5.88, 3.52, h, a + 0.05, b + 0.06, 'shadow');
  }
  // The western wall reads as continuous masonry below the eave. Narrow upper recesses are visible on the east.
  const east = facade([half, 0], [0, -1]);
  const west = facade([-half, 0], [0, 1]);
  for (const z of level ? [-10.85, -2.87, 5.67, 11.45] : [-2.87, 11.45]) {
    const h = z < -5.0 ? 7.14 : 8.23;
    opening(o, east, -z, h, 0.33, 1.29, {
      head: 'pointed',
      glassSlot: 'wood',
      frameSlot: 'molding',
      glass: tone.deep,
      frame: tone.shadow,
      frameWidth: 0.075,
      frameDepth: 0.052,
      d: 0.033,
      sill: false,
    });
  }
  opening(o, west, -13.94, 2.18, 0.48, 1.3, {
    head: 'flat',
    glassSlot: 'wood',
    frameSlot: 'molding',
    glass: tone.deep,
    frame: tone.wear,
    frameWidth: 0.092,
    frameDepth: 0.065,
    d: 0.033,
    sill: false,
  });
  for (const side of [-1, 1]) {
    const x = side * 5.8;
    box(o, 'molding', x - 0.087, x + 0.087, 7.27, 7.52, -3.1, 16.49, 'shadow');
    box(o, 'molding', x - 0.09, x + 0.09, 11.63, 11.88, -3.16, 16.8, 'dress');
  }
}

function archProfile(rise, radius, count) {
  return pointedArch(radius, rise, count).map(([x, y]) => [x, y + spring]);
}

function archOrder(o, order, steps, level) {
  const [r, h, z, w, shade] = order;
  const low = archProfile(h, r, steps),
    high = archProfile(h + w, r + w, steps);
  const d = z - facadeZ;
  const inset = level > 1 ? 0.05 : 0.035;
  for (let i = 1; i < low.length; i++) {
    const a = low[i - 1],
      b = low[i],
      c = high[i],
      e = high[i - 1];
    const bandColor = level >= 2 && i % 7 === 2 ? 'lighter' : shade;
    quad4(o, 'molding', F.P(...a, d), F.P(...b, d), F.P(...c, d), F.P(...e, d), tone[bandColor]);
    if (level) {
      quad4(
        o,
        'molding',
        F.P(...b, d),
        F.P(...a, d),
        F.P(...a, d - inset),
        F.P(...b, d - inset),
        tone.wear,
      );
      quad4(
        o,
        'molding',
        F.P(...e, d),
        F.P(...c, d),
        F.P(...c, d - 0.043),
        F.P(...e, d - 0.043),
        tone.shadow,
      );
    }
  }
  for (const side of [-1, 1]) {
    const a = side < 0 ? -r - w : r,
      b = a + w;
    slab(o, 'molding', F, a, b, threshold, spring, d - 0.1, d, shade);
    if (level >= 1) {
      slab(
        o,
        'molding',
        F,
        a - 0.037,
        b + 0.037,
        spring - 0.065,
        spring + 0.036,
        d - 0.11,
        d + 0.033,
        'dress',
      );
      slab(
        o,
        'base',
        F,
        a - 0.034,
        b + 0.035,
        threshold - 0.023,
        threshold + 0.16,
        d - 0.13,
        d + 0.02,
        'wear',
      );
    }
  }
}

function entrance(o, level) {
  const halfDoor = 1.22,
    rise = 1.54;
  box(o, 'wall', -half, half, -0.55, 8.08, facadeZ - 0.26, facadeZ, 'front');
  // Layered stone archivolt and carved two-leaf timber door.
  const orders = [
    [1.22, 1.54, 16.47, 0.325, 'dress'],
    [1.65, 2.0, 16.55, 0.335, 'scarce'],
    [2.08, 2.45, 16.63, 0.34, 'dress'],
    [2.52, 2.9, 16.71, 0.344, 'scarce'],
    [2.97, 3.35, 16.8, 0.349, 'dress'],
  ];
  for (const order of level ? orders : [orders[0], orders[2], orders[4]])
    archOrder(o, order, [3, 6, 10, 13, 16][level], level);
  const door = archProfile(rise, halfDoor, [4, 8, 10, 14, 16][level]);
  box(o, 'wood', -halfDoor, halfDoor, threshold, spring, facadeZ + 0.006, facadeZ + 0.027, 'door');
  for (let i = 1; i < door.length; i++) {
    const [a, ya] = door[i - 1],
      [b, yb] = door[i];
    const z = facadeZ + 0.026;
    if (Math.abs(ya - spring) < 1e-6)
      tri(o, 'wood', [a, spring, z], [b, spring, z], [b, yb, z], tone.door);
    else if (Math.abs(yb - spring) < 1e-6)
      tri(o, 'wood', [a, spring, z], [b, spring, z], [a, ya, z], tone.door);
    else quad4(o, 'wood', [a, spring, z], [b, spring, z], [b, yb, z], [a, ya, z], tone.door);
  }
  box(o, 'wood', -0.061, 0.061, threshold, 3.93, facadeZ + 0.03, facadeZ + 0.055, 'wood');
  if (level >= 1) {
    const limits = [-1.19, -0.6, 0, 0.6, 1.19];
    for (const x of limits)
      box(
        o,
        'wood',
        x - 0.024,
        x + 0.024,
        threshold,
        spring + 0.123,
        facadeZ + 0.029,
        facadeZ + 0.073,
        'wood',
      );
    for (const y of [0.32, 0.85, 1.38, 1.91, 2.44])
      box(o, 'wood', -1.19, 1.19, y - 0.028, y + 0.028, facadeZ + 0.031, facadeZ + 0.078, 'wood');
    if (level >= 2)
      for (const x of [-0.91, -0.31, 0.31, 0.91])
        for (const y of [0.58, 1.12, 1.65, 2.18]) {
          const z = facadeZ + 0.066;
          quad4(
            o,
            'wood',
            [x - 0.17, y, z],
            [x, y - 0.184, z],
            [x + 0.17, y, z],
            [x, y + 0.184, z],
            tone.insert,
          );
          tri(
            o,
            'wood',
            [x - 0.14, y, z + 0.003],
            [x, y - 0.15, z + 0.003],
            [x, y + 0.15, z + 0.037],
            tone.wood,
          );
        }
  }

  // Massive square pilasters and a deep cornice, with the upper gable set back.
  for (const [left, right] of [
    [-5.86, -4.24],
    [4.24, 5.86],
  ]) {
    box(o, 'wall', left, right, -0.56, 7.56, facadeZ - 0.23, 17.64, 'front');
    for (const [d, lo, hi, shade] of [
      [0.055, 0.16, 0.57, 'wear'],
      [0.067, 0.57, 0.89, 'dress'],
      [0.027, 0.89, 1.13, 'stone'],
    ])
      box(o, 'base', left - d, right + d, lo, hi, facadeZ - 0.3, 17.64 + d, shade);
    const cornice = [
      [0.035, 7.46, 7.69, 'scarce'],
      [0.071, 7.69, 7.84, 'shadow'],
      [0.089, 7.84, 8.02, 'dress'],
      [0.05, 8.02, 8.18, 'drip'],
    ];
    for (const [d, lo, hi, shade] of level
      ? cornice
      : [
          [0.071, 7.46, 7.91, 'dress'],
          [0.05, 7.91, 8.18, 'drip'],
        ])
      box(o, 'molding', left - d, right + d, lo, hi, facadeZ - 0.38, 17.74 + d, shade);
    if (level >= 1) {
      const x = (left + right) / 2;
      box(o, 'molding', x - 0.16, x + 0.16, 6.14, 6.64, 17.643, 17.687, 'wear');
      if (level >= 2) {
        const Z = 17.689;
        tri(
          o,
          'molding',
          [x - 0.095, 6.26, Z],
          [x + 0.096, 6.27, Z],
          [x + 0.014, 6.6, Z + 0.045],
          tone.whitish,
        );
        tri(
          o,
          'molding',
          [x - 0.077, 6.41, Z],
          [x + 0.081, 6.4, Z],
          [x - 0.023, 6.17, Z + 0.039],
          tone.whitish,
        );
      }
    }
  }
  for (const [lo, hi, z, shade] of [
    [7.49, 7.62, 16.69, 'scarce'],
    [7.62, 7.78, 16.86, 'wear'],
    [7.78, 8.01, 16.99, 'dress'],
    [8.01, 8.15, 17.05, 'drip'],
  ])
    box(o, 'molding', -4.45, 4.45, lo, hi, facadeZ - 0.07, z, shade);
  box(o, 'wall', -half, half, 8.08, 11.87, facadeZ - 0.25, front - 0.31, 'front');
  const upper = facade([0, front - 0.309], [1, 0]);
  opening(o, upper, 0.2, 8.25, 0.68, 1.38, {
    head: 'flat',
    glassSlot: 'wood',
    frameSlot: 'molding',
    glass: tone.deep,
    frame: tone.dress,
    frameWidth: 0.11,
    d: 0.031,
  });
  box(o, 'base', -1.45, 1.45, 0.035, threshold, facadeZ - 0.02, 17.31, 'dress');
  if (level >= 2)
    box(o, 'molding', -0.17, 0.17, 6.93, 7.23, facadeZ + 0.016, facadeZ + 0.052, 'whitish');
}

function roofs(o, level) {
  gableRoof(o, 'covering', [0, -3.12], [0, front - 0.3], 11.6, 11.87, 14.83, tone.mainRoof, {
    overhang: 0.078,
    endSlot: 'wall',
    endColor: tone.front,
    ends: [false, true],
  });
  if (level >= 1)
    for (const sign of [-1, 1])
      for (const a of [1.16, 3.24, 5.14]) {
        const x = sign * a;
        const y = 14.83 - (Math.abs(x) / half) * (14.83 - 11.87);
        box(o, 'covering', x - 0.016, x + 0.016, y - 0.016, y + 0.035, -3.07, front - 0.33, 'seam');
      }
  const left = -5.84,
    right = 5.84,
    start = -13.75,
    end = -3.13,
    h = 11.3;
  const A = [left, h, start],
    B = [right, h, start],
    C = [right, h, end],
    D = [left, h, end],
    center = [0.14, 14.91, -8.74];
  // A compact hipped transition separates the main covering from the rear vaults.
  for (const [a, b, shade] of [
    [B, A, 'tileDark'],
    [C, B, 'tile'],
    [D, C, 'tileLight'],
    [A, D, 'tile'],
  ])
    tri(o, 'tiles', a, b, center, tone[shade]);
  gableRoof(o, 'tiles', [0, -19.71], [0, -13.79], 11.5, 10.47, 13.83, tone.tile, {
    overhang: 0.07,
    endSlot: 'wall',
    endColor: tone.shadow,
    ends: [true, true],
  });
  gableRoof(o, 'tiles', [0, rear + 0.07], [0, -19.76], 11.48, 8.66, 10.54, tone.tileDark, {
    overhang: 0.06,
    endSlot: 'wall',
    endColor: tone.north,
    ends: [true, true],
  });
  if (level >= 2)
    for (const [x, z, yy] of [
      [-0.17, -8.6, 14.87],
      [0, -16.85, 13.84],
      [0, -21.96, 10.54],
    ])
      box(o, 'tiles', x - 0.05, x + 0.05, yy - 0.02, yy + 0.073, z - 0.24, z + 0.24, 'tileLight');
}

function stoneCourses(o, level) {
  if (level < 1) return;
  for (const sign of [-1, 1]) {
    const face = facade([sign * half, 0], [0, -sign]);
    const walls =
      sign < 0
        ? [
            [-3.1, 16.0, 0.84, 7.09],
            [-3.1, 16.0, 7.69, 11.53],
          ]
        : [
            [-3.0, 14.8, 4.45, 7.04],
            [-3.0, 14.8, 9.74, 11.52],
          ];
    for (const [a, b, y0, y1] of walls) {
      const sgn = sign < 0 ? 1 : -1,
        u0 = Math.min(a * sgn, b * sgn),
        u1 = Math.max(a * sgn, b * sgn);
      const rows = level === 1 ? 5 : Math.ceil((y1 - y0) / 0.43),
        count = level === 1 ? 8 : 16;
      for (let j = 0; j < rows; j++) {
        const l = y0 + ((y1 - y0) * j) / rows,
          h = y0 + ((y1 - y0) * (j + 1)) / rows;
        const breaks = [
          u0,
          ...Array.from(
            { length: count - 1 },
            (_, i) => u0 + ((u1 - u0) * (i + 1)) / count + (((i * 19 + j * 7) % 15) - 7) * 0.031,
          ),
          u1,
        ];
        for (let k = 1; k < breaks.length; k++) {
          const shade = ['stone', 'course', 'stone', 'course', 'front', 'stone'][
            (k * 13 + j * 7 + Math.abs(sign)) % 6
          ];
          const relief = 0.011 + ((k * 3 + j * 7) % 6) * 0.003;
          slab(
            o,
            'molding',
            face,
            breaks[k - 1] + 0.009,
            breaks[k] - 0.011,
            l + 0.023,
            h - 0.013,
            0,
            relief,
            shade,
          );
        }
      }
    }
  }
  for (const [lo, hi, edge] of [
    [-5.82, -4.27, 17.643],
    [4.28, 5.82, 17.643],
  ]) {
    const face = facade([0, edge], [1, 0]);
    for (let j = 0; j < 9; j++) {
      const y = 1.19 + 0.54 * j;
      const shade = j % 4 === 2 ? 'stone' : 'front';
      slab(o, 'wall', face, lo, hi, y, y + 0.51, -0.007, 0.018, shade);
    }
  }
}

function church(o, level) {
  baseAndWalls(o, level);
  entrance(o, level);
  roofs(o, level);
  stoneCourses(o, level);
}

export const buildSkyline = (o) => {
  church(o, 0);
};
export const buildDistrict = (o) => {
  church(o, 1);
};
export const buildStreet = (o) => {
  church(o, 2);
};
export const buildCloseup = (o) => {
  church(o, 3);
};
export const buildMaster = (o) => {
  church(o, 4);
};
