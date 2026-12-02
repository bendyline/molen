import {
  beam,
  chamferedRectangle,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.86 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.79 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.86 },
  tile: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.59 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.48 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
};
const brick = rgb('a3624c');
const white = rgb('d9d1b8');
const sand = rgb('bbab8b');
const shadow = rgb('4e5c5b');
const blue = rgb('467c95');
const azure = rgb('5a9baf');
const ink = rgb('3c5c75');

function arch(out, x, y, z, width, height, frame, inner, detail, side = 1) {
  const n = detail === 2 ? 10 : detail ? 6 : 4;
  const sill = y + height - width * 0.41;
  function path(w, bottom, shift, rise) {
    const outline = [
      [x - w, bottom, z + side * shift],
      [x + w, bottom, z + side * shift],
    ];
    for (let i = 0; i <= n; i++) {
      const a = (Math.PI * i) / n;
      outline.push([x + Math.cos(a) * w, sill + Math.sin(a) * rise, z + side * shift]);
    }
    return side === 1 ? outline : outline.reverse();
  }
  for (const [slot, polygon, tint] of [
    ['tile', path(width / 2 + 0.14, y - 0.15, 0, width * 0.41 + 0.15), frame],
    ['metal', path(width / 2, y, 0.035, width * 0.41), inner],
  ])
    out.addConvexPolygon(slot, 'palette:#ffffff', polygon, [0, 0, side], (p) => [p[0], p[1]], tint);
}

function ringSolid(out, slot, x, z, levels, tint, n) {
  loft(
    out,
    slot,
    levels.map(([y, r]) => radialRing(y, r, r, n, [x, z])),
    tint,
  );
}

function dome(out, slot, x, y, z, radius, height, detail, tint, bulbous = false) {
  const n = detail === 2 ? 24 : detail ? 14 : 7;
  const levels = detail === 2 ? 9 : detail ? 5 : 3;
  const profile = Array.from({ length: levels + 1 }, (_, i) => {
    const p = i / levels;
    const a = (p * Math.PI) / 2;
    const r = Math.max(
      0.055,
      radius * Math.cos(a) * (bulbous ? 0.82 + 0.31 * Math.sin(p * Math.PI) : 1),
    );
    return [y + height * Math.sin(a), r];
  });
  ringSolid(out, slot, x, z, profile, tint, n);
}

function steps(out, x, z, width, rise, run, detail) {
  const n = detail === 2 ? 7 : detail ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const f = i / n;
    B(out, 'stone', x, -0.14, z + run * f, width, rise * (1 - f) + 0.14, 0.28 + run / n, sand);
  }
}

function mass(out, slot, x, z, profile, tint) {
  loft(
    out,
    slot,
    profile.map(([y, w, d, c = 0.46]) => chamferedRectangle(x, y, z, w, d, c)),
    tint,
  );
}

const rose = rgb('97624b');
const mint = rgb('488678');
const green = rgb('5b9174');
const gold = rgb('b7a36c');
const goldLight = rgb('c9b687');

function emit(out, detail) {
  B(out, 'stone', 0, -0.26, 0, 24.7, 0.52, 23.7, sand);
  B(out, 'stone', 0, 0.14, 0, 21.1, 0.39, 20.96, sand);
  B(out, 'brick', 0, 0.31, -0.17, 18.2, 8.81, 18.25, brick);
  for (const [y, w, d, slot, tint] of [
    [0.56, 18.87, 18.92, 'stone', sand],
    [4.12, 18.28, 18.39, 'tile', blue],
    [7.3, 18.64, 18.65, 'tile', ink],
    [7.66, 18.69, 18.69, 'tile', azure],
    [8.07, 18.72, 18.74, 'plaster', white],
    [8.68, 19.21, 19.23, 'brick', rose],
  ])
    B(out, slot, 0, y, -0.17, w, 0.26, d, tint);
  mass(
    out,
    'brick',
    0,
    -0.21,
    [
      [8.79, 17.55, 17.56, 3.1],
      [9.47, 15.66, 15.73, 3.78],
      [13.27, 14.48, 14.49, 3.1],
    ],
    brick,
  );
  for (const [y, w, c, tint] of [
    [9.4, 16.1, 3.83, azure],
    [11.89, 15.1, 3.15, blue],
    [12.86, 15.07, 3.2, white],
  ])
    mass(
      out,
      'tile',
      0,
      -0.19,
      [
        [y, w, w, c],
        [y + 0.27, w - 0.11, w - 0.11, c],
      ],
      tint,
    );

  const n = detail === 2 ? 28 : detail ? 14 : 7;
  ringSolid(
    out,
    'brick',
    0,
    -0.22,
    [
      [13.11, 6.49],
      [13.96, 6.51],
      [16.22, 6.03],
      [17.31, 5.95],
    ],
    brick,
    n,
  );
  for (const [y, r, h, tint] of [
    [13.31, 6.56, 0.21, ink],
    [14.03, 6.54, 0.64, azure],
    [15.74, 6.2, 0.51, blue],
    [16.72, 6.13, 0.37, goldLight],
  ])
    if (detail || y > 14)
      ringSolid(
        out,
        'tile',
        0,
        -0.22,
        [
          [y, r],
          [y + h, r - 0.02],
        ],
        tint,
        n,
      );
  dome(out, 'tile', 0, 17.17, -0.22, 6.11, 6.32, detail, green);
  ringSolid(
    out,
    'tile',
    0,
    -0.22,
    [
      [17.11, 6.13],
      [17.41, 6.15],
      [17.62, 6.12],
    ],
    mint,
    n,
  );
  ringSolid(
    out,
    'tile',
    0,
    -0.22,
    [
      [23.24, 0.57],
      [23.58, 0.52],
      [23.91, 0.24],
      [24.38, 0.066],
    ],
    gold,
    detail ? 12 : 6,
  );

  B(out, 'brick', 0, 0.51, 9.07, 8.77, 6.29, 2.4, rose);
  B(out, 'tile', 0, 1.05, 10.29, 7.39, 5.5, 0.19, blue);
  arch(out, 0, 0.89, 10.44, 4.24, 5.29, white, shadow, detail);
  B(out, 'stone', 0, -0.14, 11.91, 10.47, 0.67, 4.92, sand);
  steps(out, 0, 13.62, 8.77, 0.53, 1.87, detail);
  for (const side of [-1, 1]) {
    const x = side * 7.46;
    B(out, 'brick', x, 0.22, 7.16, 2.48, 8.51, 2.44, rose);
    B(out, 'tile', x, 7.63, 7.16, 2.59, 0.39, 2.77, azure);
    if (detail) {
      ringSolid(
        out,
        'stone',
        x,
        7.13,
        [
          [8.64, 1.12],
          [9.04, 0.99],
        ],
        white,
        10,
      );
      dome(out, 'tile', x, 9, 7.13, 1.09, 1.47, 0, mint, true);
      B(out, 'stone', x, 10.41, 7.13, 0.12, 0.38, 0.12, gold);
    }
    if (detail)
      for (const sign of [-1, 1]) {
        arch(out, side * 5.93, 1.47, sign * 9.28 - 0.16, 2.57, 3.87, azure, shadow, detail, sign);
        arch(out, side * 3.47, 9.95, sign * 6.98 - 0.22, 1.56, 2.51, blue, ink, detail, sign);
      }
  }
  if (detail) {
    for (const orientation of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const x = -7.7 + i * 2.2;
        B(out, 'tile', x, 7.55, orientation * 9.28 - 0.17, 0.55, 0.29, 0.12, i % 2 ? blue : white);
      }
      for (const z of [-5.9, 0, 5.9]) {
        B(out, 'tile', orientation * 9.16, 1.54, z - 0.17, 0.11, 3.6, 2.35, blue);
        B(out, 'metal', orientation * 9.24, 1.73, z - 0.17, 0.11, 3.23, 1.97, shadow);
      }
    }
  }
  if (detail === 2)
    for (let i = 0; i < 16; i++) {
      const a = (i * 2 * Math.PI) / 16;
      const x = 6.34 * Math.cos(a);
      const z = -0.22 + 6.34 * Math.sin(a);
      beam(
        out,
        'tile',
        [x, 14.57, z],
        [x * 0.962, 15.58, -0.22 + (z + 0.22) * 0.962],
        0.12,
        0.14,
        azure,
      );
    }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
