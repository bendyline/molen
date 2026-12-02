import {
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
const red = rgb('aa674e');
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

const ivory = rgb('dad6c3');
const chalk = rgb('cbc6af');
const backdrop = rgb('87948a');
const glazed = rgb('4d849d');
const sands = rgb('c5baa2');
const finial = rgb('99907a');
const dz = -0.3;

function minaret(out, x, z, height, detail) {
  const n = detail === 2 ? 12 : detail ? 9 : 5;
  ringSolid(
    out,
    'plaster',
    x,
    z,
    [
      [0.18, 0.73],
      [0.91, 0.64],
      [height - 5.05, 0.52],
      [height - 1.86, 0.39],
    ],
    ivory,
    n,
  );
  ringSolid(
    out,
    'tile',
    x,
    z,
    [
      [height - 3.37, 0.61],
      [height - 3.08, 0.6],
      [height - 2.9, 0.44],
    ],
    blue,
    n,
  );
  ringSolid(
    out,
    'plaster',
    x,
    z,
    [
      [height - 1.98, 0.44],
      [height - 1.74, 0.62],
    ],
    chalk,
    n,
  );
  dome(out, 'plaster', x, height - 1.81, z, 0.65, 1.06, 0, ivory, true);
  B(out, 'metal', x, height - 0.78, z, 0.12, 0.78, 0.12, finial);
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.23, 4.02, 80.1, 0.53, 26.2, sands);
  B(out, 'plaster', 0, 0.22, dz, 76, 7.21, 16, ivory);
  B(out, 'stone', 0, 0.19, dz, 77.12, 0.62, 17.15, sand);
  B(out, 'brick', 0, 7.15, dz, 76.31, 0.54, 16.32, red);
  B(out, 'roof', 0, 7.67, dz, 76.34, 0.63, 16.27, backdrop);
  B(out, 'tile', 0, 0.66, 7.9, 76.55, 6.76, 0.63, glazed);
  B(out, 'plaster', 0, 7.39, 8.13, 77.29, 0.49, 0.45, chalk);
  B(out, 'tile', 0, 8.04, 8.14, 77.22, 0.23, 0.44, ink);
  const domes = [-31.78, -21.32, -10.63, 0, 10.63, 21.32, 31.78];
  for (const [i, x] of domes.entries()) {
    const main = i === 3;
    const rr = main ? 6.07 : 3.97;
    const base = main ? 10.52 : 8.07;
    const top = main ? 16.64 : 11.74;
    const n = detail === 2 ? 20 : detail ? 14 : 7;
    if (main) B(out, 'plaster', 0, 7.97, -0.4, 17.72, 2.69, 17.05, ivory);
    if (detail)
      ringSolid(
        out,
        'plaster',
        x,
        -0.72,
        [
          [base - 0.1, rr * 0.89],
          [base + 0.59, rr * 0.91],
        ],
        chalk,
        n,
      );
    dome(
      out,
      'plaster',
      x,
      base + (detail ? 0.51 : 0.1),
      -0.72,
      rr,
      top - base,
      detail,
      ivory,
      true,
    );
    B(out, 'metal', x, top + 0.11, -0.72, 0.13, 0.89, 0.13, finial);
    if (detail || main) {
      if (!main) B(out, 'tile', x, 0.8, 8.28, 7.41, 5.5, 0.22, azure);
      arch(out, x, 0.9, 8.46, main ? 5.9 : 3.83, main ? 6.08 : 4.71, white, shadow, detail);
      if (detail)
        for (const sign of [-1, 1])
          B(
            out,
            'plaster',
            x + sign * (main ? 3.26 : 2.18),
            0.8,
            8.52,
            0.19,
            main ? 6.37 : 4.93,
            0.17,
            chalk,
          );
      if (detail === 2 && !main)
        for (const dx of [-2.91, 2.91]) B(out, 'tile', x + dx, 1.41, 8.48, 0.29, 4.4, 0.22, ink);
    }
  }
  B(out, 'plaster', 0, 6.9, 7.92, 13.1, 3.86, 1.13, ivory);
  B(out, 'tile', 0, 6.57, 8.53, 11.13, 1.95, 0.18, blue);
  B(out, 'plaster', 0, 10.45, 8.04, 14.22, 0.51, 1.47, white);
  for (const side of [-1, 1]) {
    const x = side * 38.07;
    if (detail) minaret(out, x, 7.28, 14.12, detail);
    else B(out, 'plaster', x, 0.32, 7.28, 0.68, 14.05, 0.68, ivory);
    if (detail) minaret(out, side * 7.31, 8.15, 15.28, detail);
    else B(out, 'plaster', side * 7.31, 0.32, 8.15, 0.68, 15.09, 0.68, ivory);
    if (detail)
      for (const xx of [10.63, 21.32, 31.78])
        arch(out, side * xx, 1.72, -8.32, 2.41, 3.11, white, shadow, detail, -1);
  }
  if (detail) steps(out, 0, 9.27, 73.19, 0.79, 3.21, detail);
  else B(out, 'stone', 0, -0.14, 9.27, 73.19, 0.79, 3.21, sand);
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
