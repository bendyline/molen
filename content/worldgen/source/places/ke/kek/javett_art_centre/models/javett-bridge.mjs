/** Javett Art Centre galleries, faceted Mapungubwe vault, and Lynnwood Road bridge. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  gallery: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88 },
  screen: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.28 },
  brick: { graph: 'brick_flemish', slot: 'wall', roughness: 0.93 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84 },
  glazing: {
    localRef: 'palette:#66858c',
    name: 'Steel-blue gallery glazing',
    slot: 'window',
    metallic: 0.11,
    roughness: 0.37,
  },
};
const concrete = rgb('b4b1a4');
const vaultConcrete = rgb('c4c0b2');
const pale = rgb('bbb8a9');
const metal = rgb('b4bab8');
const innerMetal = rgb('a0a8a6');
const brick = rgb('9d533a');
const clay = rgb('ad7356');
const gray = rgb('6d7777');
const roof = rgb('959d9e');
const window = rgb('566e76');
const tint = (color, amount) => color.map((value) => value * amount);
const lerp = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const bridgeSoffit = 7.85;
const bridgeFloor = 8.51;
const screenTop = 12.15;
const bridgeRoof = 12.8;
const northLanding = 56;
const deckWidth = 17.8;

function plate(out, key, points, facing, color) {
  const n = normalFor(...points);
  const p =
    n.reduce((sum, value, i) => sum + value * facing[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p), color);
}

function galleryVolume(out, key, ring, lower, upper, color) {
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [a, b] = ring[(i + 1) % ring.length];
    plate(
      out,
      key,
      [
        [x, lower, z],
        [a, lower, b],
        [a, upper, b],
        [x, upper, z],
      ],
      [b - z, 0, x - a],
      color,
    );
  }
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const face = indices.slice(i, i + 3).map((index) => ring[index]);
    for (const [y, sign] of [
      [lower, -1],
      [upper, 1],
    ]) {
      plate(
        out,
        key,
        face.map(([x, z]) => [x, y, z]),
        [0, sign, 0],
        color,
      );
    }
  }
}

function galleries(out, detail) {
  const main = [
    [14.74, 3.1],
    [-9.62, -2.31],
    [-18.44, -7.97],
    [-16.09, -25.11],
    [-23.33, -29.95],
    [-30.54, -42.3],
    [-25.95, -54.03],
    [25.51, -41.66],
  ];
  const donor = [
    [24.57, -41.44],
    [-19.87, -51.69],
    [-17.17, -64.76],
    [25.3, -53.66],
  ];
  galleryVolume(out, 'gallery', main, 0, 10.85, concrete);
  prism(out, 'gallery', donor, 0, 8.35, pale);
  galleryVolume(out, 'roof', main, 10.85, 11.07, roof);
  prism(out, 'roof', donor, 8.35, 8.62, roof);
  prism(
    out,
    'roof',
    [
      [10.88, -8.7],
      [-10.42, -13],
      [-7.62, -30.31],
      [13.91, -25.04],
    ],
    11.08,
    12.84,
    rgb('aab0af'),
  );
  prism(
    out,
    'gallery',
    [
      [-14.5, -25.29],
      [-29.73, -28.67],
      [-32.65, -40.39],
      [-20.37, -39.61],
    ],
    0,
    7.1,
    pale,
  );
  const front = [
    [-17.56, 2.93, -8.1],
    [-28.91, 2.93, -27.8],
    [-28.91, 7.1, -27.8],
    [-17.56, 7.1, -8.1],
  ];
  plate(out, 'glazing', front, [-1, 0, 0], window);
  const entry = [
    [-31.1, 3.2, -33.6],
    [-28.4, 3.86, -47.69],
    [-28.4, 7.11, -47.69],
    [-31.1, 7.11, -33.6],
  ];
  plate(out, 'glazing', entry, [-1, 0, 0], window);
  if (!detail) return;
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    beam(out, 'screen', lerp(entry[0], entry[1], t), lerp(entry[3], entry[2], t), 0.09, 0.1, metal);
  }
  const canopy = [
    [-28.8, 7.58, -32.7],
    [-27.9, 7.2, -47.8],
    [-36.6, 7.58, -49.8],
    [-38.6, 7.99, -34.4],
  ];
  plate(out, 'roof', canopy, [0, 1, 0], roof);
  plate(
    out,
    'screen',
    canopy.map(([x, y, z]) => [x, y - 0.23, z]),
    [0, -1, 0],
    gray,
  );
  for (const [x, z] of [
    [-36.8, -34.66],
    [-35.91, -48.3],
  ]) {
    box(out, 'screen', [x - 0.18, 0, z - 0.18], [x + 0.18, 7.43, z + 0.18], gray);
  }
}

function mountain(out, detail) {
  const feet = [
    [-17.55, 0, -13.51],
    [-20.86, 0, -10.77],
    [-31.64, 0, -13.81],
    [-33.8, 0, -21.4],
    [-29.59, 0, -29.69],
    [-17.78, 0, -27.29],
    [-15.02, 0, -22.2],
  ];
  const shoulders = [
    [-16.68, 13.2, -14.92],
    [-20.11, 14.91, -11.63],
    [-30.85, 14.93, -14.87],
    [-32.09, 12.41, -21.6],
    [-27.7, 11.97, -28.65],
    [-18.18, 15.05, -26.78],
    [-16.16, 12.77, -21.42],
  ];
  const ridge = [-27.01, 17.65, -17.38];
  for (let i = 0; i < feet.length; i++) {
    const j = (i + 1) % feet.length;
    const mid = lerp(feet[i], feet[j], 0.5),
      side = [mid[0] + 24, 0, mid[2] + 20.5];
    plate(
      out,
      'gallery',
      [feet[i], feet[j], shoulders[j]],
      side,
      tint(vaultConcrete, 0.94 + 0.023 * (i % 4)),
    );
    plate(
      out,
      'gallery',
      [feet[i], shoulders[j], shoulders[i]],
      side,
      tint(vaultConcrete, 0.98 + 0.018 * (i % 3)),
    );
    plate(
      out,
      'gallery',
      [ridge, shoulders[i], shoulders[j]],
      [0, 1, 0],
      tint(vaultConcrete, 0.94 + 0.017 * (i % 4)),
    );
    if (detail >= 2 && i !== 3) {
      for (let index = 1; index < 7; index++) {
        const u = 0.12 + index * 0.095,
          v = 0.27 + (index % 4) * 0.12;
        const lower = lerp(feet[i], feet[j], u),
          upper = lerp(shoulders[i], shoulders[j], u);
        const start = lerp(lower, upper, v);
        const end = lerp(start, lerp(feet[j], shoulders[j], v), 0.095);
        beam(out, 'gallery', start, end, 0.055, 0.033, tint(vaultConcrete, 0.86));
      }
    }
  }
}

function screenCell(out, x, lo, hi, from, to, sign, crossHole) {
  const point = (u, v) => [x, lo + (hi - lo) * v, from + (to - from) * u];
  const faces = crossHole
    ? [
        [0, 0, 0.22, 1],
        [0.78, 0, 1, 1],
        [0.22, 0, 0.78, 0.2],
        [0.22, 0.8, 0.78, 1],
        [0.22, 0.2, 0.39, 0.39],
        [0.61, 0.2, 0.78, 0.39],
        [0.22, 0.61, 0.39, 0.8],
        [0.61, 0.61, 0.78, 0.8],
      ]
    : [
        [0, 0, 0.26, 1],
        [0.74, 0, 1, 1],
        [0.26, 0, 0.74, 0.26],
        [0.26, 0.74, 0.74, 1],
      ];
  for (const [u, v, w, t] of faces) {
    const ring = [point(u, v), point(w, v), point(w, t), point(u, t)];
    plate(out, 'screen', ring, [sign, 0, 0], metal);
    plate(
      out,
      'screen',
      ring.map(([a, b, c]) => [a - sign * 0.064, b, c]),
      [-sign, 0, 0],
      innerMetal,
    );
  }
}

function bridge(out, detail) {
  const left = -deckWidth / 2,
    right = deckWidth / 2;
  const start = (x) => x * 0.22;
  const end = (x) => 35.5 + x * 0.22;
  const ring = [
    [left, start(left)],
    [right, start(right)],
    [right, end(right)],
    [left, end(left)],
  ];
  prism(out, 'gallery', ring, bridgeSoffit, bridgeFloor, concrete);
  prism(out, 'roof', ring, bridgeRoof, bridgeRoof + 0.38, roof);
  for (const side of [-1, 1]) {
    const x = (side * deckWidth) / 2;
    const a = start(x),
      b = end(x);
    const glassX = x - side * 1.52;
    plate(
      out,
      'glazing',
      [
        [glassX, bridgeFloor, a],
        [glassX, bridgeFloor, b],
        [glassX, bridgeRoof, b],
        [glassX, bridgeRoof, a],
      ],
      [side, 0, 0],
      window,
    );
    if (!detail) {
      plate(
        out,
        'screen',
        [
          [x, bridgeFloor, a],
          [x, bridgeFloor, b],
          [x, bridgeRoof, b],
          [x, bridgeRoof, a],
        ],
        [side, 0, 0],
        metal,
      );
      continue;
    }
    const cols = detail === 2 ? 32 : 11,
      rows = detail === 2 ? 5 : 2;
    for (let i = 0; i < cols; i++) {
      const u = a + ((b - a) * i) / cols,
        v = a + ((b - a) * (i + 1)) / cols;
      for (let j = 0; j < rows; j++) {
        const lo = bridgeFloor + ((screenTop - bridgeFloor) * j) / rows,
          hi = bridgeFloor + ((screenTop - bridgeFloor) * (j + 1)) / rows;
        screenCell(out, x, lo, hi, u, v, side, (i + j) % 3 !== 1);
      }
      if (i % 4 === 0)
        beam(out, 'screen', [x, bridgeFloor, u], [x, bridgeRoof, u], 0.085, 0.1, innerMetal);
    }
    plate(
      out,
      'screen',
      [
        [x, screenTop, a],
        [x, screenTop, b],
        [x, bridgeRoof, b],
        [x, bridgeRoof, a],
      ],
      [side, 0, 0],
      metal,
    );
  }
  const landing = [
    [left, end(left)],
    [right, end(right)],
    [6.15, 44.72],
    [-6.86, 44.72],
    [-8.4, 42.8],
  ];
  prism(out, 'gallery', landing, 0.65, bridgeFloor, concrete);
  const lip = [
    [-8.75, bridgeRoof, 33.26],
    [9.22, bridgeRoof, 37.57],
    [-7.31, 14.12, 58.2],
  ];
  plate(out, 'roof', lip, [0, 1, 0], roof);
  plate(
    out,
    'screen',
    lip.map(([x, y, z]) => [x, y - 0.26, z]),
    [0, -1, 0],
    innerMetal,
  );
  const pathLeft = -7.06,
    pathRight = -0.68,
    stairRun = 12.75;
  const toe = 1.87;
  for (const x of [pathLeft - 0.29, pathRight + 0.29]) {
    const top = bridgeFloor + 0.24,
      end = toe + 1.68,
      base = toe - 0.61;
    for (const [side, sign] of [
      [x - 0.34, -1],
      [x + 0.33, 1],
    ]) {
      plate(
        out,
        'brick',
        [
          [side, base, 44.72],
          [side, base, 57.12],
          [side, end, 57.12],
          [side, top, 44.72],
        ],
        [sign, 0, 0],
        brick,
      );
    }
    plate(
      out,
      'brick',
      [
        [x - 0.34, top, 44.72],
        [x - 0.34, end, 57.12],
        [x + 0.33, end, 57.12],
        [x + 0.33, top, 44.72],
      ],
      [0, 1, 0],
      clay,
    );
    box(out, 'screen', [x - 0.12, bridgeFloor - 1.12, 47.8], [x + 0.12, 13.38, 48.04], gray);
  }
  const n = detail === 2 ? 32 : detail === 1 ? 12 : 4;
  for (let i = 0; i < n; i++) {
    const low = 44.72 + (stairRun * i) / n,
      high = 44.72 + (stairRun * (i + 1)) / n;
    const top = bridgeFloor - ((bridgeFloor - toe) * (i + 1)) / n;
    box(out, 'gallery', [pathLeft, top - 0.27, low], [pathRight, top, high + 0.02], pale);
  }
  if (detail) {
    for (const x of [pathLeft + 0.28, pathRight - 0.27]) {
      beam(
        out,
        'screen',
        [x, bridgeFloor + 0.92, 44.72],
        [x, toe + 0.92, 57.48],
        0.061,
        0.077,
        gray,
      );
    }
    box(out, 'brick', [-8.4, 0.63, northLanding - 0.2], [-6.7, toe, northLanding + 4.01], clay);
    const pavilion = [
      [-9.08, 43.15],
      [-7.24, 43.15],
      [-7.24, 47.68],
      [-9.08, 47.68],
    ];
    prism(out, 'brick', pavilion, 0.72, bridgeFloor - 0.1, brick);
    prism(out, 'glazing', pavilion, bridgeFloor - 0.1, 12.12, window);
    for (const [x, z] of pavilion) {
      box(
        out,
        'screen',
        [x - 0.055, bridgeFloor - 0.12, z - 0.055],
        [x + 0.055, 12.38, z + 0.055],
        metal,
      );
    }
  }
}

function build(out, detail) {
  galleries(out, detail);
  mountain(out, detail);
  bridge(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
