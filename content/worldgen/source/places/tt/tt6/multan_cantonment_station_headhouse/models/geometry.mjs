import {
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
const white = rgb('d9d1b8');
const sand = rgb('bbab8b');
const blue = rgb('467c95');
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

const ivory = rgb('d8d4c4');
const concrete = rgb('bbb5a1');
const cornice = rgb('dad5c4');
const glass = rgb('586e73');
const slate = rgb('88928b');
const az = rgb('4f829e');

function domePavilion(out, x, y, z, detail) {
  B(out, 'plaster', x, y, z, 3.52, 0.36, 3.55, ivory);
  const n = detail ? 12 : 6;
  ringSolid(
    out,
    'plaster',
    x,
    z,
    [
      [y + 0.31, 1.34],
      [y + 1.75, 1.28],
    ],
    white,
    n,
  );
  ringSolid(
    out,
    'tile',
    x,
    z,
    [
      [y + 1.62, 1.42],
      [y + 1.96, 1.42],
    ],
    az,
    n,
  );
  dome(out, 'tile', x, y + 1.91, z, 1.51, 1.94, detail ? 1 : 0, blue, true);
  B(out, 'metal', x, y + 3.77, z, 0.13, 0.5, 0.13, ink);
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.25, 0, 92.04, 0.49, 29.74, sand);
  B(out, 'plaster', 0, 0.16, -0.86, 89.1, 7.38, 25.4, ivory);
  B(out, 'plaster', 0, 0.24, 12.18, 89.1, 6.43, 1.66, ivory);
  B(out, 'roof', 0, 7.35, -0.86, 89.76, 0.4, 26.04, slate);
  B(out, 'tile', 0, 0.43, 13.08, 90.47, 0.41, 0.29, blue);
  B(out, 'tile', 0, 5.83, 13.08, 90.36, 0.26, 0.16, az);
  B(out, 'plaster', 0, 6.66, 11.99, 90.9, 0.48, 0.65, cornice);
  B(out, 'tile', 0, 7.26, 12.13, 91.17, 0.29, 0.58, blue);
  B(out, 'plaster', 0, 7.51, 11.89, 91.22, 0.85, 0.83, ivory);
  B(out, 'stone', 0, -0.16, 14.95, 89.64, 0.75, 6.28, concrete);
  steps(out, 0, 17.66, 43.1, 0.56, 3.27, detail);

  mass(
    out,
    'plaster',
    0,
    9.82,
    [
      [0.29, 21.72, 11.4],
      [11.65, 22.05, 11.54],
      [15.18, 16.9, 10.32],
    ],
    ivory,
  );
  B(out, 'tile', 0, 0.65, 15.67, 13.96, 10.76, 0.2, blue);
  arch(out, 0, 0.69, 15.81, 8.93, 8.92, white, glass, detail);
  B(out, 'plaster', 0, 10.51, 15.71, 20.58, 0.57, 0.64, cornice);
  B(out, 'tile', 0, 11.31, 15.61, 17.2, 2.41, 0.48, az);
  B(out, 'plaster', 0, 13.89, 15.58, 18.08, 0.54, 0.53, ivory);
  B(out, 'tile', 0, 14.37, 9.52, 17.83, 0.37, 11.63, ink);
  for (const x of [-9.09, 9.09]) {
    B(out, 'tile', x, 0.49, 15.05, 0.6, 10.29, 0.71, blue);
    B(out, 'plaster', x, 0.55, 15.43, 0.49, 10.24, 0.57, ivory);
    domePavilion(out, x, 14.69, 13.26, detail);
  }

  for (const sign of [-1, 1]) {
    const x = sign * 30.57;
    B(out, 'plaster', x, 0.23, 10.2, 13.63, 7.91, 5.44, ivory);
    B(out, 'tile', x, 7.88, 11.45, 14.31, 0.34, 3.26, blue);
    B(out, 'plaster', x, 8.23, 10.36, 14.6, 1.38, 5.72, white);
    if (detail) domePavilion(out, sign * 36.32, 8.29, 9.45, detail - 1);
    const count = detail === 2 ? 7 : detail ? 5 : 3;
    for (let i = 0; i < count; i++) {
      const xx = sign * (13.63 + i * 4.38 * (6 / (count - 1)));
      arch(out, xx, 0.61, 13.02, 2.86, 4.24, az, glass, detail);
      if (detail) B(out, 'plaster', xx - sign * 1.93, 0.57, 13.07, 0.34, 5.11, 0.47, white);
      if (detail === 2) B(out, 'tile', xx, 6.15, 12.42, 1.27, 0.42, 0.22, i % 2 ? ink : az);
    }
    if (detail)
      for (const xx of [14.86, 21.1, 29.88, 41.44])
        arch(out, sign * xx, 1.11, -13.69, 1.71, 4.08, blue, glass, detail, -1);
  }
  B(out, 'plaster', 0, 0.22, -12.89, 13.84, 9.25, 3.16, ivory);
  B(out, 'tile', 0, 8.83, -13.87, 14.34, 0.39, 2.09, blue);
  if (detail) {
    arch(out, 0, 0.61, -14.56, 5.29, 5.17, blue, glass, detail, -1);
    for (const x of [-7.04, -3.52, 0, 3.52, 7.04]) {
      B(out, 'tile', x, 11.57, 15.91, 1.24, 1.45, 0.12, ink);
      B(out, 'plaster', x, 11.86, 16.02, 0.45, 0.88, 0.08, cornice);
    }
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
