import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.87 },
};
const [
  limestone,
  pale,
  warm,
  darker,
  red,
  redShadow,
  lightRed,
  clay,
  roofFade,
  roofShade,
  wood,
  woodLight,
  dark,
  iron,
] = [
  'b19a71',
  'c3af89',
  'bd9e6d',
  'a48b68',
  'ac553a',
  '8b4436',
  'b86b48',
  '885538',
  '9c6346',
  '77503d',
  '5d412d',
  '806043',
  '322b23',
  '655646',
].map(rgb);
const { east, south } = site.axes;
const { frontZ, rearZ, halfWidth } = site;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = ([x, z]) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const edge = (a, b) => wallFace(Q(a), Q(b));
const width = halfWidth,
  floor = 0.54,
  wallTop = 8.52,
  crestHeight = 11.85;
const L = -width,
  R = width,
  front = edge([L, frontZ], [R, frontZ]);
const box = (o, slot, x0, x1, z0, z1, b, t, color) =>
  extrude(
    withFootprintCaps(o),
    slot,
    outwardRing(
      [
        [x0, z0],
        [x0, z1],
        [x1, z1],
        [x1, z0],
      ].map(Q),
    ),
    b,
    t,
    color,
    { bottom: true },
  );
const frontBox = (o, slot, x0, x1, y0, y1, d, depth, color) =>
  fbox(o, slot, front, x0 + width, x1 + width, y0, y1, d, depth, color, { bottom: true });
const face = (o, slot, f, a, b, y0, y1, d, color) =>
  quad4(o, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), color);
const beamLocal = (o, slot, p, q, w, h, color) => beam(o, slot, P(...p), P(...q), w, h, color);
const latheLocal = (o, slot, x, z, p, n, color) =>
  lathe(
    o,
    slot,
    Q([x, z]),
    p.map(([y, r]) => [y, r, r]),
    n,
    color,
    {},
  );

function spanArch(x, spring, rise, half, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (1 - i / n) * Math.PI;
    return [x + half * Math.cos(a), spring + rise * Math.sin(a)];
  });
}

function surround(o, f, x0, y0, spring, rise, r, stage, thickness = 0.25) {
  const n = [6, 10, 16, 22][stage],
    d = 0.12;
  const a = spanArch(x0, spring, rise, r, n),
    b = spanArch(x0, spring, rise + thickness, r + thickness, n);
  for (let i = 1; i < a.length; i++) {
    const [l, y] = a[i - 1],
      [r, h] = a[i],
      [L, Y] = b[i - 1],
      [R, H] = b[i];
    quad4(
      o,
      'brick',
      f.P(l, y, d),
      f.P(r, h, d),
      f.P(R, H, d),
      f.P(L, Y, d),
      i % 4 === 0 ? lightRed : red,
    );
  }
  for (const s of [-1, 1]) {
    const p = x0 + s * r,
      q = x0 + s * (r + thickness);
    fbox(o, 'brick', f, Math.min(p, q), Math.max(p, q), y0, spring, d, 0.195, red, {
      bottom: true,
    });
  }
}

function nave(o, stage) {
  box(o, 'limestone', L, R, rearZ, frontZ, -3.31, floor, limestone);
  box(o, 'limestone', L + 0.18, R - 0.17, rearZ + 0.12, frontZ - 1.82, floor, wallTop, warm);
  const side = [
    edge([R - 0.17, frontZ - 1.82], [R - 0.17, rearZ + 0.12]),
    edge([L + 0.18, rearZ + 0.12], [L + 0.18, frontZ - 1.82]),
  ];
  const back = edge([R - 0.17, rearZ + 0.12], [L + 0.18, rearZ + 0.12]);
  tri(
    o,
    'limestone',
    back.P(0, wallTop),
    back.P(back.length, wallTop),
    P(0, crestHeight - 0.16, rearZ + 0.12),
    limestone,
  );
  for (const [i, f] of side.entries()) {
    for (const [b, t] of [
      [floor - 0.04, floor + 0.19],
      [wallTop - 0.35, wallTop - 0.15],
    ]) {
      fbox(o, 'brick', f, 0.04, f.length - 0.03, b, t, 0.035, 0.14, i === 0 ? red : redShadow, {
        bottom: true,
      });
    }
    if (stage >= 1) {
      for (const [j, u] of [5.82, 14.47, 23.5, 32.1, 40.78, 49.31, 58.33].entries()) {
        const sill = j === 5 ? floor + 1.45 : 5.2,
          w = j === 5 ? 1.19 : 0.83;
        opening(o, f, u, sill, w, j === 5 ? 2.41 : 1.72, {
          head: 'round',
          frameWidth: stage >= 2 ? 0.12 : 0,
          frameSlot: 'brick',
          glassSlot: 'wood',
          frame: redShadow,
          glass: dark,
          d: 0.038,
          mullions: stage >= 2 ? 2 : 0,
        });
      }
      for (const u of [1.85, 12, 26.5, 43.6, 56.1]) {
        fbox(o, 'ashlar', f, u - 0.33, u + 0.33, floor, wallTop - 0.33, 0.06, 0.34, limestone, {
          bottom: true,
        });
        fbox(o, 'brick', f, u - 0.47, u + 0.47, floor + 0.12, floor + 0.31, 0.07, 0.38, redShadow, {
          bottom: true,
        });
      }
    }
    if (stage >= 2)
      for (let j = 0; j < 9; j++) {
        const a = ((j + 0.38) * f.length) / 9.18,
          b = Math.min(f.length, a + f.length / 13.3);
        face(
          o,
          'limestone',
          f,
          a,
          b,
          floor + 0.27,
          floor + 0.89,
          0.004,
          j % 2 === 0 ? limestone : darker,
        );
      }
  }
  const end = frontZ - 0.47;
  const stations = stage === 0 ? [rearZ, end] : [rearZ, rearZ + 12.2, -9.35, 8.1, 22.2, end];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1],
      b = stations[i],
      t = i % 3 === 1 ? clay : roofFade;
    quad4(
      o,
      'roof',
      P(L + 0.03, wallTop + 0.025, a),
      P(L + 0.03, wallTop + 0.025, b),
      P(0, crestHeight, b),
      P(0, crestHeight, a),
      t,
    );
    quad4(
      o,
      'roof',
      P(0, crestHeight, a),
      P(0, crestHeight, b),
      P(R - 0.025, wallTop + 0.025, b),
      P(R - 0.025, wallTop + 0.025, a),
      i % 3 === 0 ? roofShade : clay,
    );
  }
  for (const x of [L + 0.025, R - 0.025])
    beamLocal(
      o,
      'roof',
      [x, wallTop + 0.037, rearZ],
      [x, wallTop + 0.037, end],
      0.183,
      0.28,
      roofShade,
    );
  beamLocal(
    o,
    'roof',
    [0, crestHeight + 0.025, rearZ],
    [0, crestHeight + 0.025, end],
    0.174,
    0.23,
    roofShade,
  );
}

function wallOpening(o, x, b, half, spring, rise, top, stage, door = false) {
  const n = [5, 9, 16, 20][stage],
    hole = spanArch(x, spring, rise, half, n),
    d = 1.49;
  for (let i = 1; i < hole.length; i++) {
    const [a, y] = hole[i - 1],
      [b, h] = hole[i];
    quad4(
      o,
      'limestone',
      P(a, y, frontZ),
      P(b, h, frontZ),
      P(b, top, frontZ),
      P(a, top, frontZ),
      pale,
    );
    quad4(
      o,
      'ashlar',
      P(a, y, frontZ - d),
      P(b, h, frontZ - d),
      P(b, h, frontZ),
      P(a, y, frontZ),
      i % 4 === 0 ? darker : warm,
    );
  }
  for (const s of [-1, 1]) {
    const a = x + s * half,
      points = [
        P(a, b, frontZ),
        P(a, b, frontZ - d),
        P(a, spring, frontZ - d),
        P(a, spring, frontZ),
      ];
    quad4(o, 'ashlar', ...(s > 0 ? points : points.toReversed()), darker);
  }
  if (stage < 2 || door) {
    const closed = [[x - half, b], [x + half, b], ...hole.toReversed()];
    fan(
      o,
      'wood',
      closed.map(([a, y]) => P(a, y, frontZ - d + 0.028)),
      door ? wood : dark,
    );
  } else {
    perforatedScreen(o, x, b, half, spring, hole, frontZ - d + 0.061, stage);
  }
  surround(o, front, x + width, b, spring, rise, half, stage, door ? 0.33 : 0.235);
  if (stage >= 1 && (stage < 2 || door)) {
    const n = door ? (stage === 1 ? 7 : 15) : stage === 1 ? 4 : 7;
    for (let i = 1; i < n; i++) {
      const u = x - half + (2 * half * i) / n;
      const q = (u - x) / half,
        y = spring + rise * Math.sqrt(Math.max(0, 1 - q * q)) - 0.053;
      beamLocal(
        o,
        'wood',
        [u, b + 0.067, frontZ - d + 0.065],
        [u, y, frontZ - d + 0.065],
        door ? 0.076 : 0.102,
        0.051,
        door ? woodLight : dark,
      );
    }
    if (door && stage >= 2) {
      for (const s of [-1, 1]) {
        const u = x + s * half * 0.47;
        for (const y of [b + 0.53, b + 1.78, b + 3.0]) {
          const points = [
            [u - 0.39, y],
            [u + 0.39, y],
            [u + 0.39, y + 0.59],
            [u - 0.39, y + 0.59],
            [u - 0.39, y],
          ];
          beamPath(
            o,
            'wood',
            points.map(([a, b]) => P(a, b, frontZ - d + 0.095)),
            0.059,
            0.081,
            woodLight,
          );
        }
      }
      for (const x of [-0.14, 0.14])
        beamLocal(
          o,
          'bronze',
          [x, b + 1.15, frontZ - d + 0.1],
          [x, b + 1.42, frontZ - d + 0.1],
          0.045,
          0.056,
          iron,
        );
    }
  }
}

function perforatedScreen(o, x, y0, half, spring, head, z, stage) {
  const columns = 5,
    rows = Math.max(4, Math.round((spring - y0) / 0.37));
  const w = (2 * half) / columns,
    h = (spring - y0) / rows,
    n = stage === 2 ? 8 : 16;
  const backing = edge([x - half, z - 0.19], [x + half, z - 0.19]);
  face(o, 'wood', backing, 0, backing.length, y0, spring, 0.01, rgb('74604b'));
  fan(
    o,
    'wood',
    head.toReversed().map(([u, y]) => P(u, y, z)),
    dark,
  );
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const u = x - half + w * (i + 0.5),
        y = y0 + h * (j + 0.5),
        r = Math.min(w, h) * 0.311;
      const at = (s, q) => {
        const a = (s / n) * Math.PI * 2,
          c = Math.cos(a),
          v = Math.sin(a),
          square = Math.max(Math.abs(c), Math.abs(v));
        return q === 1
          ? P(u + ((c / square) * w) / 2, y + ((v / square) * h) / 2, z)
          : P(u + c * r, y + v * r, z + q * 0.061);
      };
      for (let k = 0; k < n; k++) {
        quad4(o, 'wood', at(k, 1), at(k + 1, 1), at(k + 1, 0), at(k, 0), j % 2 === 0 ? dark : wood);
        if (stage === 3)
          quad4(o, 'wood', at(k, 0), at(k + 1, 0), at(k + 1, -1), at(k, -1), woodLight);
      }
    }
}

function rolls(o, stage) {
  const lower = [
    [L, 8.41],
    [-9.87, 8.41],
    [-8.72, 8.91],
    [-7.64, 9.83],
    [-6.73, 11.03],
    [-5.42, 12.72],
    [-4.82, 13.62],
  ];
  const crest = [
    ...lower,
    [-3.78, 13.71],
    [-2.73, 13.98],
    [-2.13, 14.47],
    [-1.59, 15.19],
    [-0.85, 15.74],
    [0, 15.87],
    [0.85, 15.74],
    [1.59, 15.19],
    [2.13, 14.47],
    [2.73, 13.98],
    [3.78, 13.71],
    [4.82, 13.62],
    ...lower
      .slice(0, -1)
      .toReversed()
      .map(([x, y]) => [-x, y]),
  ];
  const body = stage === 0 ? crest.filter((_, i) => i % 2 === 0) : crest;
  const left = -4.7,
    right = 4.7,
    apertureHalf = 1.47,
    archSpring = 11.39,
    archRise = 1.4;
  for (let i = 1; i < body.length; i++) {
    const [a, y] = body[i - 1],
      [b, h] = body[i];
    const low = Math.abs((a + b) / 2) > 4.86 ? 8.26 : 13.36;
    if (Math.min(y, h) <= low - 0.001) continue;
    quad4(
      o,
      'limestone',
      P(a, low, frontZ),
      P(b, low, frontZ),
      P(b, h, frontZ),
      P(a, y, frontZ),
      pale,
    );
    quad4(
      o,
      'limestone',
      P(b, low, frontZ - 1.23),
      P(a, low, frontZ - 1.23),
      P(a, y, frontZ - 1.23),
      P(b, h, frontZ - 1.23),
      limestone,
    );
    quad4(
      o,
      'brick',
      P(a, y, frontZ + 0.08),
      P(b, h, frontZ + 0.08),
      P(b, h, frontZ - 1.23),
      P(a, y, frontZ - 1.23),
      red,
    );
  }
  box(o, 'limestone', left, -apertureHalf, frontZ - 1.77, frontZ, 8.18, 13.4, pale);
  box(o, 'limestone', apertureHalf, right, frontZ - 1.77, frontZ, 8.18, 13.4, limestone);
  for (const x of [left, right]) {
    box(o, 'limestone', x - 0.28, x + 0.28, frontZ - 1.75, frontZ - 0.012, 8.19, 13.61, pale);
  }
  wallOpening(o, 0, 8.62, apertureHalf, archSpring, archRise, 13.42, stage);
  box(o, 'limestone', -apertureHalf, apertureHalf, frontZ - 1.56, frontZ, 8.18, 8.62, pale);
  box(o, 'wood', -apertureHalf, apertureHalf, frontZ - 1.775, frontZ - 1.72, 8.61, 13.4, dark);
  const materialLine = body.map(([a, h]) => P(a, h + 0.033, frontZ + 0.025));
  beamPath(o, 'brick', materialLine, 0.139, 0.165, redShadow);
  const pins = [
    [-12.06, 8.34],
    [-4.7, 13.65],
    [4.7, 13.65],
    [12.06, 8.34],
  ];
  for (const [i, [x, y]] of pins.entries()) {
    frontBox(o, 'brick', x - 0.35, x + 0.35, y - 0.47, y + 0.13, 0.035, 0.68, red);
    if (stage === 0) {
      latheLocal(
        o,
        'ashlar',
        x,
        frontZ - 0.37,
        [
          [y + 0.11, 0.28],
          [y + 1.83, 0.02],
        ],
        4,
        pale,
      );
    } else {
      const pinH = i === 1 || i === 2 ? 2.47 : 2.04;
      latheLocal(
        o,
        'ashlar',
        x,
        frontZ - 0.37,
        [
          [y + 0.1, 0.333],
          [y + 0.45, 0.278],
          [y + 0.63, 0.34],
          [y + 0.81, 0.24],
          [y + pinH - 0.42, 0.032],
          [y + pinH, 0.009],
        ],
        6,
        pale,
      );
      latheLocal(
        o,
        'brick',
        x,
        frontZ - 0.37,
        [
          [y + 0.38, 0.36],
          [y + 0.55, 0.36],
          [y + 0.64, 0.305],
        ],
        6,
        red,
      );
    }
  }
  beamLocal(o, 'bronze', [0, 15.72, frontZ - 0.4], [0, 17.63, frontZ - 0.4], 0.11, 0.115, iron);
  beamLocal(
    o,
    'bronze',
    [-0.55, 17.07, frontZ - 0.39],
    [0.55, 17.07, frontZ - 0.39],
    0.11,
    0.11,
    iron,
  );
  if (stage >= 1) {
    const pino = [
      [0, 14.19],
      [-0.11, 14.47],
      [-0.31, 14.75],
      [-0.15, 15.06],
      [0, 15.21],
      [0.15, 15.06],
      [0.31, 14.75],
      [0.11, 14.47],
      [0, 14.19],
    ];
    beamPath(
      o,
      'brick',
      pino.map(([x, y]) => P(x, y, frontZ + 0.07)),
      0.065,
      0.051,
      lightRed,
    );
  }
}

function frontFacade(o, stage) {
  const doorBottom = floor + 0.02,
    wallBase = 8.32;
  const portals = [
    [-7.17, 1.46, 2.36, 4.92, 0.91],
    [0, 1.86, doorBottom, 4.83, 1.56],
    [7.21, 1.46, 2.36, 4.92, 0.91],
  ];
  let last = L;
  for (const [x, w, b, s, r] of portals) {
    box(o, 'limestone', last, x - w, frontZ - 1.84, frontZ, floor, wallBase, warm);
    if (b > floor + 0.06)
      box(o, 'limestone', x - w, x + w, frontZ - 1.82, frontZ, floor, b, limestone);
    wallOpening(o, x, b, w, s, r, wallBase, stage, x === 0);
    last = x + w;
  }
  box(o, 'limestone', last, R, frontZ - 1.84, frontZ, floor, wallBase, warm);
  for (const [a, b] of [
    [L, -2.26],
    [2.26, R],
  ])
    frontBox(o, 'brick', a, b, floor - 0.07, floor + 0.56, 0.035, 0.19, redShadow);
  frontBox(o, 'brick', L + 0.02, R - 0.02, 7.67, 8.27, 0.032, 0.24, red);
  if (stage >= 1) {
    frontBox(o, 'ashlar', L - 0.018, R + 0.017, 7.62, 7.74, 0.041, 0.249, pale);
    frontBox(o, 'brick', L - 0.025, R + 0.033, 8.2, 8.38, 0.08, 0.27, redShadow);
    for (const x of [-11.58, -4.88, 4.88, 11.58]) {
      frontBox(o, 'brick', x - 0.36, x + 0.36, floor + 0.41, 7.71, 0.029, 0.218, red);
      frontBox(o, 'ashlar', x - 0.44, x + 0.44, floor + 0.34, floor + 0.56, 0.08, 0.22, pale);
      frontBox(o, 'brick', x - 0.47, x + 0.47, 7.31, 7.66, 0.031, 0.275, redShadow);
      if (stage >= 2) {
        const n = stage === 2 ? 15 : 24;
        for (let j = 0; j < n; j++) {
          const y = floor + 0.61 + (6.5 * j) / n;
          frontBox(
            o,
            'ashlar',
            x - 0.31 + 0.15 * (j % 2),
            x - 0.125 + 0.15 * (j % 2),
            y,
            y + 0.119,
            0.196,
            0.249,
            pale,
          );
        }
      }
    }
    for (const x of [-4.47, 4.47]) {
      frontBox(o, 'brick', x - 0.22, x + 0.22, 8.27, 13.63, 0.021, 0.208, red);
      frontBox(o, 'brick', x - 0.31, x + 0.31, 13.38, 13.66, 0.048, 0.273, redShadow);
    }
    if (stage >= 2) {
      const n = stage === 2 ? 36 : 68;
      for (let j = 0; j < n; j++) {
        const a = L + 0.1 + ((R - L - 0.2) * (j + 0.15)) / n;
        frontBox(
          o,
          'ashlar',
          a,
          a + 0.105,
          7.94,
          8.086,
          0.218,
          0.256,
          j % 3 === 0 ? lightRed : pale,
        );
      }
    }
  }
  rolls(o, stage);
  for (const [j, [a, z, h]] of [
    [2.3, 0.8, 0.147],
    [2.27, 0.51, 0.26],
    [2.23, 0.21, 0.42],
  ].entries()) {
    box(
      o,
      'ashlar',
      -a,
      a,
      frontZ - 0.45,
      frontZ + z,
      -0.16,
      floor - 0.52 + h,
      j % 2 === 0 ? pale : limestone,
    );
  }
}

export function buildLevel(o, stage) {
  nave(o, stage);
  frontFacade(o, stage);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
