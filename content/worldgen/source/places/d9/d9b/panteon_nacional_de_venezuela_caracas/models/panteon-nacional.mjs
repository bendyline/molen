/** The original neocolonial Panteón Nacional and three reconstructed façade towers. */
import {
  extrude,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  box,
  profile,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.83 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.89 },
  pane: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.12, roughness: 0.49 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.49, roughness: 0.73 },
};
export const footprint = [
  [19.187, 40.24],
  [-19.342, 40.098],
  [-19.342, -31.483],
  [19.187, -31.341],
  [20.071, 22.599],
];
export const steps = [-8.86, 39.64, 8.88, 49.03];
export const footing = -9.12;
const cream = rgb('e6e0cd');
const white = rgb('ece8dc');
const pale = rgb('f1ebdc');
const ochre = rgb('c1905f');
const molded = rgb('d4aa78');
const sandstone = rgb('c3baa6');
const base = rgb('ada89a');
const terra = rgb('935e49');
const dark = rgb('4e504b');
const door = rgb('5c4537');
const iron = rgb('665b4d');
const frontZ = 40.19;

function wall(out, slot, outline, low, high, tint) {
  extrude(out, slot, outline, low, high, tint, { top: false });
}
function roof(out, x, z, X, Z, eave, crown, side = white) {
  const m = (x + X) / 2;
  quad4(out, 'tile', [x, eave, z], [x, eave, Z], [m, crown, Z], [m, crown, z], terra);
  quad4(out, 'tile', [X, eave, z], [m, crown, z], [m, crown, Z], [X, eave, Z], terra);
  tri(out, 'wall', [x, eave, Z], [X, eave, Z], [m, crown, Z], side);
  tri(out, 'wall', [X, eave, z], [x, eave, z], [m, crown, z], side);
}

function arch(out, p, half, low, spring, rise, tier, tint, panel = false) {
  const n = [4, 6, 9, 13][tier];
  const rad = (a, r, h, depth) => p(r * Math.cos(a), spring + h * Math.sin(a), depth);
  const edge = 0.123;
  const mold = 0.11;
  quad4(
    out,
    'pane',
    p(-half, low, 0.029),
    p(half, low, 0.029),
    p(half, spring, 0.029),
    p(-half, spring, 0.029),
    tint,
  );
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    tri(
      out,
      'pane',
      p(0, spring, 0.029),
      rad(a, half, rise, 0.029),
      rad(b, half, rise, 0.029),
      tint,
    );
    quad4(
      out,
      'trim',
      rad(a, half, rise, mold),
      rad(a, half + edge, rise + edge, mold),
      rad(b, half + edge, rise + edge, mold),
      rad(b, half, rise, mold),
      molded,
    );
  }
  for (const x of [-half - edge, half]) {
    quad4(
      out,
      'trim',
      p(x, low, mold),
      p(x + edge, low, mold),
      p(x + edge, spring, mold),
      p(x, spring, mold),
      molded,
    );
  }
  if (tier) {
    const tint = panel ? iron : sandstone;
    beam(
      out,
      'metal',
      p(0, low + 0.035, 0.063),
      p(0, spring + rise - 0.045, 0.063),
      0.072,
      0.067,
      tint,
    );
    beam(
      out,
      'trim',
      p(-half - 0.12, low - 0.065, 0.08),
      p(half + 0.12, low - 0.065, 0.08),
      0.174,
      0.13,
      molded,
    );
    if (tier > 1)
      beam(out, 'metal', p(-half, spring, 0.067), p(half, spring, 0.067), 0.07, 0.077, tint);
  }
}

function roundWindow(out, p, r, height, tier) {
  const n = [10, 14, 18, 24][tier];
  const at = (a, k, d) => p(k * r * Math.cos(a), height + k * r * 1.4 * Math.sin(a), d);
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    tri(out, 'pane', p(0, height, 0.027), at(a, 1, 0.027), at(b, 1, 0.027), dark);
    quad4(
      out,
      'trim',
      at(a, 1, 0.095),
      at(a, 1.13, 0.095),
      at(b, 1.13, 0.095),
      at(b, 1, 0.095),
      ochre,
    );
  }
  if (tier >= 2) {
    beam(
      out,
      'metal',
      p(0, height - r * 1.38, 0.07),
      p(0, height + r * 1.38, 0.07),
      0.11,
      0.12,
      iron,
    );
    beam(out, 'metal', p(-r, height, 0.07), p(r, height, 0.07), 0.115, 0.11, iron);
  }
}

function face4(x, z, w, d) {
  return [
    (a, y, n) => [x + a, y, z + d + n],
    (a, y, n) => [x - a, y, z - d - n],
    (a, y, n) => [x + w + n, y, z - a],
    (a, y, n) => [x - w - n, y, z + a],
  ];
}
function block(out, x, z, w, d, a, b, tint = white, slot = 'wall') {
  box(out, slot, [x - w, a, z - d], [x + w, b, z + d], tint);
}
function levels(out, x, z, w, d, h, top, w2, d2, tier) {
  const radii = [
    [h, w, d, 'trim', molded],
    [h + 0.17, w, d, 'wall', white],
    [h + 0.64, w - 0.1, d - 0.1, 'wall', cream],
    [top - 0.31, w2 + 0.12, d2 + 0.12, 'trim', ochre],
    [top, w2, d2, 'trim', molded],
  ];
  profile(out, radii, tier === 0 ? 6 : tier === 1 ? 10 : 12, [x, z]);
}
function cornice(out, x, z, w, d, y, h) {
  block(out, x, z, w, d, y, y + h, molded, 'trim');
  block(out, x, z, w + 0.11, d + 0.11, y + h * 0.76, y + h, ochre, 'trim');
}

function nave(out, tier) {
  wall(out, 'stone', footprint, footing, 0.42, base);
  wall(out, 'wall', footprint, 0.37, 11.02, cream);
  box(out, 'wall', [-10.36, 10.96, -31.15], [10.38, 17.05, 33.5], white);
  roof(out, -10.62, -31.21, 10.65, 34.01, 17.03, 21.51);
  roof(out, -19.18, -31.23, -10.43, 33.49, 11.03, 13.26);
  roof(out, 10.43, -31.09, 19.15, 33.49, 11.03, 13.26);
  for (const x of [-18.92, 18.96]) {
    const n = x > 0 ? 1 : -1;
    const edgeAt = (z) =>
      n < 0
        ? -19.342
        : z < 22.599
          ? 19.187 + ((20.071 - 19.187) * (z + 31.341)) / (22.599 + 31.341)
          : 20.071 + ((19.187 - 20.071) * (z - 22.599)) / (40.24 - 22.599);
    const row = (z) => (a, y, d) => {
      const at = z - n * a;
      return [edgeAt(at) + n * d, y, at];
    };
    if (tier)
      for (let k = 0; k < 8; k++) {
        const z = -25.73 + k * 7.37;
        arch(out, row(z), 1.01, 4.1, 6.58, 1.0, tier, dark);
        if (tier > 1)
          beam(
            out,
            'trim',
            [x + 0.055 * n, 1.1, z - 2.16],
            [x + 0.055 * n, 1.1, z + 2.16],
            0.16,
            0.11,
            molded,
          );
      }
    beam(out, 'trim', [x, 10.62, -31.06], [x, 10.62, 35.74], 0.22, 0.29, molded);
  }
  if (tier >= 2)
    for (const x of [-7.1, -3.1, 3.1, 7.1]) {
      const p = (u, y, d) => [x - u, y, -31.18 - d];
      arch(out, p, 0.91, 5.7, 8.36, 0.88, tier, dark);
    }
}
function approach(out, tier) {
  const [x, z, X, Z] = steps;
  box(out, 'stone', [x, -3.35, z], [X, -0.56, Z], base);
  const n = [3, 5, 7, 9][tier];
  for (let i = 0; i < n; i++) {
    const y = -0.61 + (i * 1.45) / n;
    box(out, 'trim', [x, y, z], [X, y + 1.47 / n, Z - ((Z - 41.0) * i) / n], sandstone);
  }
  const gate = (a, y, d) => [a, y, frontZ + d];
  arch(out, gate, 2.48, 0.83, 6.94, 2.2, tier, door, true);
  for (const x of [-4.18, 4.18]) {
    block(out, x, 39.91, 0.52, 0.57, 0.53, 9.72, pale, 'trim');
    block(out, x, 39.91, 0.76, 0.73, 0.52, 1.27, molded, 'trim');
    block(out, x, 39.91, 0.72, 0.68, 9.43, 9.97, molded, 'trim');
  }
  box(out, 'trim', [-5.9, 9.61, 39.64], [5.9, 10.18, 40.52], molded);
  tri(out, 'trim', [-5.52, 10.18, 40.43], [5.52, 10.18, 40.43], [0, 12.95, 40.43], ochre);
  if (tier)
    for (const x of [-9.8, 9.8]) {
      const f = (u, y, d) => [x + u, y, 40.098 + ((x + u + 19.342) * 0.142) / 38.529 + 0.02 + d];
      arch(out, f, 0.83, 3.71, 5.05, 0.81, tier, dark);
    }
}
function sideTower(out, x, tier) {
  const z = 36.03;
  block(out, x, z, 4.32, 4.01, 8.61, 19.42);
  cornice(out, x, z, 4.49, 4.13, 12.34, 0.54);
  cornice(out, x, z, 4.52, 4.17, 18.89, 0.63);
  const faces = face4(x, z, 4.32, 4.01);
  for (const f of tier ? faces : [faces[0]]) arch(out, f, 1.23, 14.0, 16.41, 1.04, tier, dark);
  block(out, x, z, 3.33, 3.11, 19.36, 23.14, pale);
  for (const f of face4(x, z, 3.33, 3.11).slice(0, tier ? 4 : 1))
    arch(out, f, 0.85, 20.1, 21.62, 0.75, tier, dark);
  cornice(out, x, z, 3.55, 3.39, 22.8, 0.48);
  levels(out, x, z, 3.5, 3.33, 23.23, 27.04, 0.89, 0.88, tier);
  const u = [0, 0.82, 0.45, 0.18, 0];
  profile(
    out,
    u.slice(1, -1).map((r, i) => [27.0 + i * 0.52, r, r, 'trim', molded]),
    [5, 7, 9, 11][tier],
    [x, z],
  );
}
function centralTower(out, tier) {
  const x = 0,
    z = 35.48;
  block(out, x, z, 5.76, 4.68, 8.64, 19.65);
  cornice(out, x, z, 5.96, 4.89, 18.78, 0.95);
  block(out, x, z, 4.32, 3.73, 19.61, 29.09, pale);
  const tier1 = face4(x, z, 4.32, 3.73);
  for (const face of tier ? tier1 : [tier1[0]]) roundWindow(out, face, 1.17, 24.07, tier);
  cornice(out, x, z, 4.52, 3.92, 28.52, 0.64);
  block(out, x, z, 3.19, 2.83, 29.03, 37.31);
  for (const face of face4(x, z, 3.19, 2.83).slice(0, tier ? 4 : 1))
    arch(out, face, 0.93, 31.17, 34.69, 1.28, tier, dark);
  cornice(out, x, z, 3.43, 3.01, 36.52, 0.71);
  levels(out, x, z, 3.22, 2.85, 37.18, 42.47, 1.32, 1.23, tier);
  block(out, x, z, 1.26, 1.15, 42.36, 44.26, pale, 'trim');
  levels(out, x, z, 1.24, 1.11, 44.19, 46.83, 0.21, 0.21, tier);
  const n = [4, 5, 7, 9][tier];
  tube(out, 'metal', [0, 46.8, z], [0, 48, z], 0.075, iron, n);
  if (tier) tube(out, 'metal', [-0.31, 47.62, z], [0.31, 47.62, z], 0.072, iron, n);
}
function build(out, tier) {
  nave(out, tier);
  approach(out, tier);
  for (const x of [-13.32, 13.32]) sideTower(out, x, tier);
  centralTower(out, tier);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildMaster = layered((out) => build(out, 3));
