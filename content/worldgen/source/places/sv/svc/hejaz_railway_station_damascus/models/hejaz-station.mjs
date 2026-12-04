import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.85, metallic: 0 },
  pale: { graph: 'stone_limestone', slot: 'trim', roughness: 0.78, metallic: 0 },
  basalt: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.83, metallic: 0 },
  frame: { graph: 'wood_vertical', slot: 'trim', roughness: 0.75, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'inset station glazing',
    slot: 'window',
    roughness: 0.44,
    metallic: 0.04,
  },
};
const cream = [0.77, 0.69, 0.54],
  carved = [0.85, 0.76, 0.61],
  stone = [0.31, 0.3, 0.27],
  dark = [0.2, 0.23, 0.23],
  wood = [0.32, 0.23, 0.16],
  tile = [0.39, 0.23, 0.18],
  clock = [0.88, 0.86, 0.73];
const ref = 'palette:#ffffff';
function face(out, slot, points, color) {
  if (points.length === 4) quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
  else
    out.addTriangle(
      slot,
      ref,
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
}
function arch(out, x, y, w, h, z, level) {
  const r = w / 2,
    spring = y + h - r;
  face(
    out,
    'glass',
    [
      [x - r, y, z],
      [x + r, y, z],
      [x + r, spring, z],
      [x - r, spring, z],
    ],
    dark,
  );
  const segments = level === 2 ? 10 : 6;
  const mould = 0.22;
  const p = (a, R, Z) => [x + Math.cos(a) * R, spring + Math.sin(a) * R, Z];
  for (let j = 0; j < segments; j++) {
    const a = (j * Math.PI) / segments,
      b = ((j + 1) * Math.PI) / segments;
    face(out, 'glass', [[x, spring, z], p(a, r, z), p(b, r, z)], dark);
    face(
      out,
      j % 3 === 1 && level === 2 ? 'basalt' : 'pale',
      [p(a, r, z + 0.07), p(a, r + mould, z + 0.09), p(b, r + mould, z + 0.09), p(b, r, z + 0.07)],
      j % 3 === 1 && level === 2 ? stone : carved,
    );
  }
  for (const side of [-1, 1]) {
    const s = x + side * r;
    box(out, 'pale', [s - mould / 2, y, z - 0.03], [s + mould / 2, spring, z + 0.08], carved);
  }
  if (level === 2) {
    box(out, 'frame', [x - 0.044, y, z + 0.02], [x + 0.044, spring + 0.28, z + 0.1], wood);
    box(out, 'frame', [x - r, spring - 0.12, z + 0.02], [x + r, spring - 0.055, z + 0.1], wood);
  }
}
function gableRoom(out, x, z, w, d, y, rise) {
  const a = x - w / 2,
    b = x + w / 2,
    f = z + d / 2,
    k = z - d / 2;
  const ridge = y + rise;
  face(
    out,
    'roof',
    [
      [a, y, f],
      [x, ridge, f],
      [x, ridge, k],
      [a, y, k],
    ],
    tile,
  );
  face(
    out,
    'roof',
    [
      [x, ridge, f],
      [b, y, f],
      [b, y, k],
      [x, ridge, k],
    ],
    tile,
  );
  face(
    out,
    'wall',
    [
      [a, y, f],
      [b, y, f],
      [x, ridge, f],
    ],
    cream,
  );
  face(
    out,
    'wall',
    [
      [b, y, k],
      [a, y, k],
      [x, ridge, k],
    ],
    cream,
  );
  box(out, 'pale', [a, y - 0.28, f - 0.09], [b, y + 0.12, f + 0.12], carved);
}
function clockFace(out, level) {
  const z = 13.23,
    y = 14.78,
    radius = 1.08;
  const count = level === 2 ? 20 : 12;
  const p = (a, r, Z) => [Math.cos(a) * r, y + Math.sin(a) * r, Z];
  for (let i = 0; i < count; i++) {
    const start = (2 * Math.PI * i) / count,
      end = (2 * Math.PI * (i + 1)) / count;
    face(out, 'basalt', [[0, y, z], p(start, radius + 0.17, z), p(end, radius + 0.17, z)], stone);
    face(
      out,
      'pale',
      [[0, y, z + 0.018], p(start, radius, z + 0.018), p(end, radius, z + 0.018)],
      clock,
    );
  }
  if (level === 2) {
    tube(out, 'frame', [0, y, z + 0.07], [-0.51, y + 0.44, z + 0.07], 0.06, wood, 5);
    tube(out, 'frame', [0, y, z + 0.07], [0.1, y + 0.68, z + 0.07], 0.052, wood, 5);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      tube(out, 'frame', p(a, 0.83, z + 0.047), p(a, 0.94, z + 0.047), 0.024, wood, 4);
    }
  }
}
function facadeDetails(out, level) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = side * (9.2 + i * 3.72);
      arch(out, x, 2.55, 1.62, 2.17, 10.04, level);
      arch(out, x, 7.02, 1.65, 2.57, 10.04, level);
      box(out, 'pale', [x - 1.02, 6.82, 9.97], [x + 1.02, 7.03, 10.32], carved);
    }
    arch(out, side * 22.9, 10.65, 1.72, 1.83, 10.91, level);
  }
  for (const x of [-4.41, 0, 4.41]) {
    arch(out, x, 1.22, 2.64, 4.86, 12.83, level);
    arch(out, x, 8.28, 2.1, 3.55, 12.83, level);
  }
  box(out, 'pale', [-7, 6.23, 12.69], [7, 6.76, 15.25], carved);
  box(out, 'pale', [-6.85, 6.76, 15.01], [6.85, 7.47, 15.23], carved);
  if (level === 2) {
    for (const x of [-6.1, -2.93, 2.93, 6.1]) {
      tube(out, 'pale', [x, 1.23, 14.05], [x, 6.38, 14.05], 0.26, carved, 8);
      box(out, 'pale', [x - 0.43, 6.02, 13.69], [x + 0.43, 6.29, 14.41], carved);
    }
    for (const x of [-24.0, -17.8, -11.65, 11.65, 17.8, 24.0]) {
      for (const y of [1.34, 5.9, 9.93])
        box(out, 'pale', [x - 0.22, y, 9.96], [x + 0.22, y + 0.34, 10.24], carved);
    }
  }
  clockFace(out, level);
}
function station(out, level) {
  box(out, 'basalt', [-28, 0, -14], [28, 1.2, 10.2], stone);
  box(out, 'wall', [-27.5, 1.2, -13.1], [27.5, 9.96, 10.0], cream);
  box(out, 'wall', [-7.6, 1.2, -12.2], [7.6, 13.3, 12.77], cream);
  box(out, 'wall', [-27.5, 9.7, 3.2], [-18.8, 11.3, 10.78], cream);
  box(out, 'wall', [18.8, 9.7, 3.2], [27.5, 11.3, 10.78], cream);
  gableRoom(out, 0, 1.4, 15.5, 23.5, 13.3, 5.1);
  for (const x of [-23.15, 23.15]) gableRoom(out, x, 7.15, 9, 7.4, 11.3, 2.43);
  const back = [
    [-27.7, 9.96, 10.2],
    [27.7, 9.96, 10.2],
    [27.7, 9.96, -13.3],
    [-27.7, 9.96, -13.3],
  ];
  const crest = [
    [-24.8, 12.36, -1.1],
    [24.8, 12.36, -1.1],
    [24.8, 12.36, -2.2],
    [-24.8, 12.36, -2.2],
  ];
  loft(out, 'roof', [back, crest], tile);
  box(out, 'pale', [-27.9, 9.62, 9.91], [27.9, 10.09, 10.27], carved);
  const steps = level === 0 ? 2 : 8;
  for (let i = 0; i < steps; i++) {
    const z = 12.74 + (i * 3.4) / steps;
    box(
      out,
      'basalt',
      [-7.44, 0, z],
      [7.44, (1.2 * (steps - i)) / steps, z + 3.4 / steps + 0.015],
      stone,
    );
  }
  if (level > 0) facadeDetails(out, level);
}
export function buildMaster(out) {
  station(out, 2);
}
export function buildDistrict(out) {
  station(out, 1);
}
export function buildSkyline(out) {
  station(out, 0);
}
