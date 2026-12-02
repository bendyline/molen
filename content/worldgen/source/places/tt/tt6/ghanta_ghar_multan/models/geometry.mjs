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
const sand = rgb('bbab8b');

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

const terracotta = rgb('be795c');
const cornice = rgb('c28d70');
const windows = rgb('775147');
const coin = rgb('ead3af');
const dial = rgb('f0e8ce');
const shaft = rgb('b57156');
const hands = rgb('584942');

function clockDial(out, x, h, z, detail) {
  const n = detail === 2 ? 28 : detail ? 16 : 10;
  for (const [radius, offset, color] of [
    [1.78, 0, hands],
    [1.58, 0.045, dial],
  ]) {
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return [x + Math.cos(a) * radius, h + Math.sin(a) * radius, z + offset];
    });
    out.addConvexPolygon('metal', 'palette:#ffffff', pts, [0, 0, 1], (p) => [p[0], p[1]], color);
  }
  if (detail) {
    beam(out, 'metal', [x, h, z + 0.105], [x + 0.22, h + 1.19, z + 0.105], 0.084, 0.071, hands);
    beam(out, 'metal', [x, h, z + 0.105], [x - 0.72, h + 0.36, z + 0.105], 0.077, 0.071, hands);
  }
  if (detail === 2)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const c = Math.cos(a);
      const s = Math.sin(a);
      beam(
        out,
        'metal',
        [x + 1.27 * c, h + 1.27 * s, z + 0.102],
        [x + 1.45 * c, h + 1.45 * s, z + 0.102],
        0.069,
        0.06,
        hands,
      );
    }
}

function cupola(out, x, y, z, scale, detail) {
  const n = detail ? 12 : 7;
  ringSolid(
    out,
    'brick',
    x,
    z,
    [
      [y, 1.34 * scale],
      [y + 0.31 * scale, 1.54 * scale],
      [y + 2.25 * scale, 1.27 * scale],
    ],
    terracotta,
    n,
  );
  ringSolid(
    out,
    'stone',
    x,
    z,
    [
      [y + 2.19 * scale, 1.48 * scale],
      [y + 2.5 * scale, 1.39 * scale],
    ],
    cornice,
    n,
  );
  dome(
    out,
    'brick',
    x,
    y + 2.43 * scale,
    z,
    1.44 * scale,
    1.97 * scale,
    detail ? 1 : 0,
    terracotta,
    true,
  );
  B(out, 'stone', x, y + 4.36 * scale, z, 0.15 * scale, 0.44 * scale, 0.15 * scale, coin);
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.24, -0.08, 55.6, 0.5, 27.1, sand);
  B(out, 'brick', 0, 0.15, -1.61, 52.55, 10.43, 21.7, brick);
  B(out, 'roof', 0, 10.17, -1.59, 52.81, 0.56, 22.05, windows);
  B(out, 'brick', 0, 0.12, 5.71, 52.8, 9.71, 8.31, terracotta);
  for (const y of [0.61, 4.95, 9.66]) B(out, 'stone', 0, y, 5.87, 53.25, 0.33, 8.69, cornice);
  B(out, 'brick', 0, 0.11, 5.91, 12.2, 13.54, 14.6, brick);
  B(out, 'brick', 0, 11.68, 5.77, 7.95, 12.35, 8.78, shaft);
  B(out, 'stone', 0, 12.42, 5.69, 12.77, 0.58, 15.18, terracotta);
  for (const [y, w, d, h] of [
    [18.32, 8.51, 9.28, 0.43],
    [21.63, 8.79, 9.41, 0.6],
    [24.07, 9.12, 9.51, 0.41],
  ])
    B(out, 'stone', 0, y, 5.79, w, h, d, cornice);
  B(out, 'brick', 0, 22.03, 5.71, 7.9, 2.27, 8.3, terracotta);
  B(out, 'brick', 0, 24.41, 5.72, 5.56, 2.0, 5.77, shaft);
  mass(
    out,
    'brick',
    0,
    5.72,
    [
      [26.3, 5.89, 5.92],
      [27.48, 3.66, 3.69],
      [29.98, 0.23, 0.23, 0.06],
    ],
    terracotta,
  );
  B(out, 'stone', 0, 29.91, 5.72, 0.14, 0.73, 0.14, coin);
  clockDial(out, 0, 20.02, 10.24, detail);
  arch(out, 0, 0.48, 13.24, 4.22, 7.1, cornice, hands, detail);
  arch(out, 0, 14.01, 10.19, 1.98, 3.43, cornice, windows, detail);
  B(out, 'stone', 0, -0.14, 14.9, 12.2, 0.74, 5.72, sand);
  steps(out, 0, 16.94, 8.8, 0.59, 2.51, detail);

  for (const side of [-1, 1]) {
    B(out, 'brick', side * 25.0, 0.16, 7.06, 4.35, 11.32, 9.8, shaft);
    B(out, 'stone', side * 25.02, 10.92, 7.06, 4.64, 0.54, 10.05, cornice);
    cupola(out, side * 24.44, 11.41, 8.28, 0.87, detail);
    if (detail)
      for (const x of [8.71, 12.39, 16.03, 19.68, 23.3]) {
        arch(out, side * x, 1.07, 9.91, 2.26, 3.09, cornice, windows, detail);
        arch(out, side * x, 5.53, 9.91, 2.17, 3.16, cornice, windows, detail);
        B(out, 'stone', side * (x - 1.29), 5.3, 9.81, 0.23, 3.73, 0.32, cornice);
        if (detail === 2) B(out, 'stone', side * x, 5.25, 10.03, 2.82, 0.23, 0.43, terracotta);
      }
    if (detail)
      for (const x of [7.1, 14.7, 22.8])
        arch(out, side * x, 5.6, -12.51, 1.69, 3.03, cornice, windows, detail, -1);
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
