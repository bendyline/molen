/** The original CTC tower between the twin reinforced-concrete service cores. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  core: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.42 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.13 },
};
const color = {
  core: rgb('a4a79d'),
  pale: rgb('bcc1bb'),
  glass: rgb('427486'),
  blueGlass: rgb('598798'),
  shaded: rgb('304957'),
  grille: rgb('869895'),
  roof: rgb('767c73'),
  footing: rgb('aaa69b'),
};
function surface(out, slot, points, tint) {
  const n = normalFor(...points);
  out.addQuad(
    slot,
    'palette:#ffffff',
    points,
    n,
    points.map(([x, y, z]) => [x + z, y]),
    tint,
  );
}
const faceZ = (x) => 16.3 - 0.16 * x;
function glazing(out, detail) {
  const rows = detail === 2 ? 30 : 10;
  const columns = detail === 2 ? 12 : 8;
  const span = 30.0;
  const bottom = 9.2;
  const height = 102.6;
  for (let row = 0; row < rows; row++) {
    const y = bottom + (row * height) / rows;
    for (let column = 0; column < columns; column++) {
      const a = -15 + (column * span) / columns;
      const b = a + span / columns - (detail === 2 ? 0.075 : 0.2);
      const top = y + height / rows - (detail === 2 ? 0.16 : 0.25);
      const tint =
        (column + row * 3) % 11 === 0
          ? color.shaded
          : (column + row) % 5 === 0
            ? color.blueGlass
            : color.glass;
      surface(
        out,
        'glass',
        [
          [a, y, faceZ(a)],
          [b, y, faceZ(b)],
          [b, top, faceZ(b)],
          [a, top, faceZ(a)],
        ],
        tint,
      );
    }
  }
  for (const facing of [-1, 1]) {
    for (const side of [-1, 1]) {
      const x = side * 15.39;
      if (detail === 2) {
        for (let y = 13; y <= 104; y += 4.0) {
          B(out, 'steel', x, y, facing * 9.9, 0.48, 0.17, 10.1, color.grille);
        }
      }
    }
  }
}
function build(out, detail) {
  B(out, 'base', 1.3, 0, 1.7, 61.3, 0.83, 60.0, color.footing);
  B(out, 'core', -0.15, 0.81, -13.9, 58.2, 14.0, 28.0, color.core);
  B(out, 'glass', -0.1, 1.2, 9.8, 34.8, 10.1, 20.1, color.shaded);
  B(out, 'core', -0.1, 11.9, 11.2, 39.3, 1.21, 24.0, color.pale);
  B(out, 'roof', -0.15, 14.78, -14.4, 57.3, 0.46, 26.6, color.roof);
  B(out, 'glass', 3.0, 11.3, -0.75, 27.0, 103.48, 28.2, color.shaded);
  B(out, 'core', -18.6, 1.6, 1.1, 7.2, 127.8, 33.6, color.core);
  B(out, 'core', 18.6, 1.6, -0.6, 7.2, 127.8, 32.2, color.core);
  B(out, 'core', -18.5, 124.9, -0.5, 8.7, 9.1, 31.6, color.pale);
  B(out, 'core', 17.9, 124.9, -0.3, 8.5, 8.75, 30.9, color.pale);
  B(out, 'steel', 0, 111.8, 3.2, 34.1, 11.65, 31.3, color.grille);
  B(out, 'roof', 0, 123.2, 1.4, 33.8, 0.59, 30.5, color.roof);
  B(out, 'glass', 0, 104.2, -15.1, 29.7, 15.2, 0.42, color.shaded);
  tube(out, 'steel', [-18.9, 132.1, -5.9], [-18.9, 143, -5.9], 1.05, color.grille, detail ? 16 : 8);
  if (!detail) {
    surface(
      out,
      'glass',
      [
        [-15, 12, faceZ(-15)],
        [15, 12, faceZ(15)],
        [15, 111.6, faceZ(15)],
        [-15, 111.6, faceZ(-15)],
      ],
      color.glass,
    );
  } else glazing(out, detail);
  const bands = detail === 2 ? 14 : detail === 1 ? 7 : 2;
  for (let i = 0; i < bands; i++) {
    const y = 113.0 + (i * 9.6) / bands;
    beam(
      out,
      'steel',
      [-15.5, y, faceZ(-15.5) + 0.3],
      [15.5, y, faceZ(15.5) + 0.3],
      0.25,
      0.32,
      color.shaded,
    );
  }
  if (detail) {
    for (const side of [-1, 1]) {
      beam(
        out,
        'steel',
        [side * 15, 114.5, faceZ(side * 15) + 0.5],
        [0, 127.0, 16.8],
        0.36,
        0.53,
        color.pale,
      );
      beam(
        out,
        'steel',
        [side * 15, 126.95, faceZ(side * 15) + 0.5],
        [0, 114.5, 16.8],
        0.36,
        0.53,
        color.pale,
      );
    }
    for (let x = -15; x <= 15; x += 3.75) {
      B(out, 'steel', x, 1.16, 19.9, 0.19, 9.87, 0.32, color.grille);
    }
    if (detail === 2) {
      for (const side of [-1, 1]) {
        for (let floor = 0; floor < 31; floor++) {
          const y = 10.0 + floor * 3.63;
          B(
            out,
            'glass',
            side * 18.5,
            y,
            side === -1 ? 18.0 : 15.58,
            2.65,
            1.22,
            0.22,
            color.shaded,
          );
        }
      }
    }
  }
  for (const sign of [-1, 1]) B(out, 'core', sign * 15.1, 0.9, 23.8, 1.7, 8.9, 1.7, color.pale);
  B(out, 'steel', 0, 9.6, 21.5, 33.5, 0.61, 10.4, color.grille);
  B(out, 'base', 0, 0, 23.0, 31.8, 0.26, 12.9, color.footing);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
