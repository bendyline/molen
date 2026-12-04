import {
  beam,
  loft,
  normalFor,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cream: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.83 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.79 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.46, metallic: 0.12 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.72 },
};
const round = (out, material, levels, sides, color, center = [0, 0]) =>
  loft(
    out,
    material,
    levels.map(([y, r]) => radialRing(y, r, r, sides, center)),
    color,
  );
const red = rgb('a36148');
const buff = rgb('c3a280');
const limestone = rgb('d4b998');
const deep = rgb('6a6159');
const slate = rgb('807b71');
const ochre = rgb('a47153');
const pale = rgb('d8bd9d');

function arch(out, x, y, z, w, h, dir, segments) {
  const r = w / 2;
  const rise = h - r;
  const a = [];
  a.push([x - r, y, z], [x + r, y, z], [x + r, y + rise, z]);
  for (let i = 1; i <= segments; i++) {
    const t = (i * Math.PI) / segments;
    a.push([x + r * Math.cos(t), y + rise + r * Math.sin(t), z]);
  }
  if (dir < 0) a.reverse();
  out.addConvexPolygon('metal', 'palette:#ffffff', a, [0, 0, dir], ([px, py]) => [px, py], deep);
  for (let i = 0; i < segments; i++) {
    const a0 = (i * Math.PI) / segments,
      a1 = ((i + 1) * Math.PI) / segments;
    const p = (r, a) => [x + r * Math.cos(a), y + rise + r * Math.sin(a), z + dir * 0.025];
    const trim = [p(r, a0), p(r + 0.16, a0), p(r + 0.16, a1), p(r, a1)];
    if (dir < 0) trim.reverse();
    quad(out, 'trim', trim, [0, 0, dir], pale);
  }
  for (const dx of [-r - 0.08, r + 0.08])
    B(out, 'trim', x + dx, y, z + dir * 0.015, 0.16, rise, 0.22, limestone);
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.13, 0, 103.8, 0.46, 20.9, ochre);
  B(out, 'stone', 0, 0.31, -0.71, 101.8, 11.68, 18.5, red);
  B(out, 'trim', 0, 5.87, -0.68, 102.3, 0.44, 18.77, limestone);
  B(out, 'trim', 0, 11.72, -0.68, 103.6, 0.52, 19.7, limestone);
  B(out, 'roof', 0, 12.24, -0.68, 102.5, 0.58, 19.03, slate);
  for (const x of [-48.3, 48.3]) {
    B(out, 'stone', x, 0.31, -0.55, 5.15, 13.14, 20.0, red);
    B(out, 'trim', x, 12.61, -0.55, 5.55, 0.52, 20.5, limestone);
  }
  B(out, 'stone', 0, 0.3, 0.02, 17.7, 14.86, 19.64, ochre);
  B(out, 'trim', 0, 14.77, 0.02, 18.32, 0.53, 20.2, limestone);
  B(out, 'stone', 0, 15.28, 0.64, 7.72, 1.76, 12.6, red);
  B(out, 'trim', 0, 16.83, 0.64, 8.27, 0.39, 12.97, limestone);
  B(out, 'stone', 0, 0.29, 12.1, 19, 0.47, 8.93, ochre);
  B(out, 'roof', 0, 4.88, 12.44, 20.9, 0.49, 7.86, buff);
  B(out, 'trim', 0, 5.29, 12.44, 21.18, 0.21, 8.16, limestone);
  for (const x of [-9.12, -3.04, 3.04, 9.12]) {
    B(out, 'trim', x, 0.66, 15.82, 0.69, 4.23, 0.88, limestone);
    B(out, 'stone', x, 0.42, 15.82, 1.05, 0.36, 1.12, buff);
  }
  B(out, 'roof', 0, 4.77, -12.34, 100, 0.29, 5.0, slate);
  B(out, 'trim', 0, 4.88, -14.89, 100, 0.27, 0.3, buff);
  const count = detail === 0 ? 8 : detail === 1 ? 16 : 18;
  for (let i = 0; i < count; i++) {
    const x = -48.1 + (96.2 * (i + 0.5)) / count;
    B(out, 'stone', x, -0.13, -14.12, 0.38, 4.93, 0.41, buff);
    if (Math.abs(x) < 8.4) continue;
    if (detail === 0) {
      for (const s of [-1, 1]) {
        const z = s === 1 ? 8.59 : -10.05;
        B(out, 'metal', x, 0.74, z, 2.28, 4.55, 0.21, deep);
        B(out, 'metal', x, 6.67, z, 2.04, 3.63, 0.21, deep);
      }
    } else {
      const segments = detail === 2 ? 8 : 4;
      arch(out, x, 0.76, 8.61, 2.86, 4.55, 1, segments);
      arch(out, x, 6.58, 8.61, 2.61, 4.03, 1, segments);
      arch(out, x, 0.63, -10.06, 2.83, 4.17, -1, segments);
      arch(out, x, 6.59, -10.06, 2.55, 3.92, -1, segments);
    }
  }
  for (const x of [-5.18, 0, 5.18]) {
    arch(out, x, 0.52, 9.87, 3.34, 5.19, 1, detail ? 8 : 4);
    arch(out, x, 6.51, 9.87, 3.38, 5.36, 1, detail ? 8 : 4);
  }
  if (detail) {
    const clock = radialRing(0, 1.17, 1.17, detail === 2 ? 20 : 12).map(([x, , z]) => [
      x,
      13.42 - z,
      9.91,
    ]);
    out.addConvexPolygon(
      'trim',
      'palette:#ffffff',
      clock,
      [0, 0, 1],
      ([x, y]) => [x, y],
      limestone,
    );
    beam(out, 'metal', [0, 13.42, 9.96], [0.57, 13.74, 9.96], 0.086, 0.085, deep);
    beam(out, 'metal', [0, 13.42, 9.96], [-0.21, 14.14, 9.96], 0.084, 0.084, deep);
    for (const x of [-8.49, 8.49]) B(out, 'trim', x, 0.42, 9.87, 0.4, 13.97, 0.51, buff);
  }
  if (detail === 2)
    for (let i = 0; i < 9; i++) {
      const y = 0.42 + (i + 1) * 1.12;
      for (const x of [-25.8, 25.8]) B(out, 'trim', x, y, 8.79, 33.5, 0.068, 0.07, ochre);
    }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
