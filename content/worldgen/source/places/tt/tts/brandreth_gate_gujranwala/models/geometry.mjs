import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.89, metallic: 0 },
  lime: { graph: 'plaster_lime', slot: 'trim', roughness: 0.9, metallic: 0 },
  stone: { graph: 'stone_limestone_weathered', slot: 'foundation', roughness: 0.88, metallic: 0 },
};

const brick = [0.66, 0.38, 0.29];
const rust = [0.59, 0.33, 0.27];
const terra = [0.75, 0.49, 0.36];
const pale = [0.89, 0.82, 0.7];
const sand = [0.77, 0.71, 0.61];
const deep = [0.37, 0.27, 0.24];
const half = 3.77;

function wall(out, slot, coords, color) {
  quad(out, slot, coords, normalFor(...coords.slice(0, 3)), color);
}

function arch(out, detail) {
  const bays = [6, 10, 16][detail];
  const point = (i, z, edge = 0) => {
    const u = i / bays;
    const x = (half + edge) * (2 * u - 1);
    const t = 1 - Math.abs(2 * u - 1);
    const y = 5.11 + (2.48 + edge) * (2 * t - t * t * 0.83);
    return [x, y, z];
  };
  for (let i = 0; i < bays; i++) {
    const a = point(i, 1.69),
      b = point(i + 1, 1.69),
      c = point(i, -1.69),
      d = point(i + 1, -1.69);
    wall(out, 'brick', [a, b, [b[0], 9.96, 1.69], [a[0], 9.96, 1.69]], brick);
    wall(out, 'brick', [d, c, [c[0], 9.96, -1.69], [d[0], 9.96, -1.69]], brick);
    wall(out, 'brick', [b, a, c, d], rust);
    for (const sign of [-1, 1]) {
      const z = sign * 1.735;
      const points = [point(i, z), point(i + 1, z), point(i + 1, z, 0.37), point(i, z, 0.37)];
      if (sign < 0) points.reverse();
      wall(out, 'lime', points, detail && i % 3 === 1 ? sand : pale);
    }
  }
}

function ornament(out, x, z, detail) {
  const foot = 9.57;
  profile(
    out,
    [
      [foot, 0.43, 0.43, 'brick', rust],
      [10.31, 0.43, 0.43, 'brick', rust],
      [10.34, 0.47, 0.47, 'lime', sand],
      [10.61, 0.43, 0.43, 'lime', pale],
      [11.49, 0.31, 0.31, 'lime', pale],
      [11.8, 0.45, 0.45, 'lime', pale],
      [12.12, 0.23, 0.23, 'lime', pale],
      [12.46, 0.11, 0.11, 'brick', terra],
      [12.65, 0.033, 0.033, 'lime', pale],
    ],
    detail === 2 ? 9 : 5,
    [x, z],
  );
}

function gate(out, detail) {
  for (const side of [-1, 1]) {
    const axis = side * 5.35;
    const lo = Math.min(half * side, 7.0 * side),
      hi = Math.max(half * side, 7.0 * side);
    box(out, 'stone', [lo, 0, -1.9], [hi, 0.38, 1.9], sand);
    box(out, 'brick', [lo, 0.32, -1.69], [hi, 10, 1.69], brick);
    box(out, 'brick', [axis - 0.7, 0.35, -1.94], [axis + 0.7, 9.96, 1.94], terra);
    box(out, 'lime', [lo, 0.91, -1.82], [hi, 1.12, 1.82], sand);
    box(out, 'lime', [lo, 4.92, -1.83], [hi, 5.2, 1.83], pale);
    box(out, 'lime', [lo, 8.8, -1.8], [hi, 9.04, 1.8], sand);
    if (detail) {
      for (const sign of [-1, 1]) {
        const z = sign * 1.958;
        box(out, 'brick', [axis - 0.47, 2.0, z - 0.038], [axis + 0.47, 4.21, z + 0.038], rust);
        const shadeZ = sign * 1.998;
        box(
          out,
          'brick',
          [axis - 0.35, 2.16, shadeZ - 0.022],
          [axis + 0.35, 4.06, shadeZ + 0.022],
          deep,
        );
        box(
          out,
          'lime',
          [axis - 0.49, 4.13, shadeZ - 0.055],
          [axis + 0.49, 4.29, shadeZ + 0.055],
          sand,
        );
        box(out, 'lime', [axis - 0.47, 7.72, z - 0.05], [axis + 0.47, 7.95, z + 0.05], pale);
      }
    }
  }
  arch(out, detail);
  for (const [low, high, w, z, tint] of [
    [9.5, 9.74, 7.12, 1.89, pale],
    [9.92, 10.1, 7.22, 1.94, sand],
    [10.13, 10.54, 6.99, 1.76, terra],
  ]) {
    box(out, low > 10.1 ? 'brick' : 'lime', [-w, low, -z], [w, high, z], tint);
  }
  const width = detail === 0 ? 1.45 : 1.07;
  for (let x = -6.93; x + width * 0.56 < 6.96; x += width) {
    box(out, 'brick', [x, 10.47, -1.8], [x + width * 0.56, 10.84, -1.38], terra);
    box(out, 'brick', [x, 10.47, 1.38], [x + width * 0.56, 10.84, 1.8], terra);
  }
  for (const x of [-5.35, 5.35]) for (const z of [-1.48, 1.48]) ornament(out, x, z, detail);
  if (detail) {
    for (const sign of [-1, 1]) {
      const z = sign * 1.75;
      box(out, 'lime', [-1.82, 8.42, z - 0.044], [1.82, 9.09, z + 0.044], sand);
      const plaque = sign * 1.806;
      box(out, 'brick', [-1.59, 8.53, plaque - 0.028], [1.59, 8.94, plaque + 0.028], rust);
    }
  }
}

export const buildSkyline = (out) => gate(out, 0);
export const buildDistrict = (out) => gate(out, 1);
export const buildMaster = (out) => gate(out, 2);
