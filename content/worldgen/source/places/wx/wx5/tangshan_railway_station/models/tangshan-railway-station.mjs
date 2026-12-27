import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9 },
  face: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const white = ['b9bdb6', 'c3c5bc', 'bfc2bb', 'c2c5be'].map(rgb);
const zinc = ['b1b6b2', 'b4b9b5', 'b9bfbb', 'b2b7b4'].map(rgb);
const glass = ['687a7d', '6a7d7e', '667679', '68787a', '627476'].map(rgb);
const gray = rgb('a7a89e'),
  shadow = rgb('9ba19b');
function archY(x, z) {
  return (
    13.4 +
    26.1 * Math.pow(Math.max(0, 1 - Math.pow(x / 119.5, 2)), 0.74) +
    3.3 * Math.pow(1 - Math.abs(x / 119.5), 1.4) * Math.sin(((z + 60) / 124) * Math.PI)
  );
}
function roof(out, detail) {
  const n = detail === 'master' ? 44 : detail === 'district' ? 24 : 12;
  const rows = detail === 'master' ? 8 : detail === 'district' ? 5 : 3;
  function at(u, v, depth = 0) {
    const x = -119.5 + 239 * u,
      z = -60 + 124 * v;
    return [x, archY(x, z) + depth, z];
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k < rows; k++) {
      const u = i / n,
        U = (i + 1) / n,
        v = k / rows,
        V = (k + 1) / rows;
      const a = at(u, v),
        b = at(u, V),
        c = at(U, V),
        d = at(U, v);
      const A = at(u, v, -1.17),
        B = at(u, V, -1.17),
        C = at(U, V, -1.17),
        D = at(U, v, -1.17);
      tri(out, 'roof', a, b, c, zinc[(i + k) % 4]);
      tri(out, 'roof', a, c, d, zinc[(i + k) % 4]);
      tri(out, 'face', A, C, B, white[1]);
      tri(out, 'face', A, D, C, white[1]);
      if (k === 0) quad4(out, 'face', a, d, D, A, white[0]);
      if (k === rows - 1) quad4(out, 'face', c, b, B, C, white[(i + 1) % 4]);
      if (i === 0) quad4(out, 'face', b, a, A, B, white[1]);
      if (i === n - 1) quad4(out, 'face', d, c, C, D, white[2]);
    }
}
function facade(out, z, detail, back) {
  const n = detail === 'master' ? 46 : detail === 'district' ? 24 : 12;
  for (let i = 0; i < n; i++) {
    const x = -115.08 + (i * 230.16) / n,
      X = x + 230.16 / n;
    const top = archY(x, z) - 1.32,
      finish = archY(X, z) - 1.32;
    const a = [x, 1.36, z],
      b = [X, 1.36, z],
      c = [X, finish, z],
      d = [x, top, z];
    if (back) quad4(out, 'glass', b, a, d, c, glass[i % 5]);
    else quad4(out, 'glass', a, b, c, d, glass[i % 5]);
    if (detail === 'skyline') continue;
    const Z = z + (back ? -0.08 : 0.08);
    beam(out, 'face', [x, 1.36, Z], [x, top, Z], 0.22, 0.24, shadow);
    if (detail === 'master') {
      const a = top * 0.65,
        b = finish * 0.65;
      for (const f of [0.27, 0.55, 0.76])
        beam(out, 'face', [x, a * f, Z], [X, b * f, Z], 0.17, 0.18, shadow);
    }
  }
}
function supports(out, detail) {
  const n = detail === 'master' ? 16 : detail === 'district' ? 10 : 6;
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        x = -105.3 + 210.6 * t,
        z = side * (side < 0 ? 56.2 : 60.1);
      const y = archY(x, z) - 1.28;
      beam(
        out,
        'face',
        [x * 0.979, 1.36, z - signSlide(side)],
        [x, y, z],
        0.69,
        0.71,
        white[i % 4],
      );
    }
    const x = side * 117.3;
    abox(out, 'wall', [x - 2.85, 9.24, -56.6], [x + 2.85, 14.1, 59.5], white[2]);
  }
}
function signSlide(s) {
  return 6.3 * s;
}

// Fit every tier to the same mapped envelope. Transform normals by inverse transpose.
function make(target, detail) {
  const scale = [0.695, 0.8878504672897197, 1.85],
    offset = [0, 0, -15.8];
  function fit(method) {
    return (slot, ref, points, normal, uv, color) => {
      const n = normal.map((v, j) => v / scale[j]),
        length = Math.hypot(...n);
      return target[method](
        slot,
        ref,
        points.map((p) => p.map((v, j) => v * scale[j] + offset[j])),
        n.map((v) => v / length),
        uv,
        color,
      );
    };
  }
  const out = {
    addQuad: fit('addQuad'),
    addTriangle: fit('addTriangle'),
    addConvexPolygon: fit('addConvexPolygon'),
  };

  abox(out, 'stone', [-78, 8.2, -51], [78, 9.26, 51], gray);

  // Keep the concourse above the platform canopies between the two terminal halls.
  abox(out, 'wall', [-85, 9.25, -51.7], [85, 11.3, 50.3], white[1]);
  for (const z of [-51.8, 39]) {
    abox(out, 'stone', [-123.7, -1.8, z - 3], [123.7, 1.37, z + 14], gray);
    abox(out, 'wall', [-117.8, 1.36, z], [117.8, 11.31, z + 12.9], white[1]);
  }
  roof(out, detail);
  facade(out, 53.57, detail, false);
  facade(out, -54.7, detail, true);
  supports(out, detail);
  for (const z of [-65.5, 53.1]) abox(out, 'stone', [-117, -1.8, z], [117, 1.35, z + 14.66], gray);
  const n = detail === 'master' ? 13 : detail === 'district' ? 8 : 5;
  for (let i = 0; i < n; i++) {
    const z = 67.74 + i * 0.77;
    abox(out, 'stone', [-96.6, 0, z], [96.6, 1.35 - (i * 1.21) / n, z + 0.85], gray);
  }
  abox(out, 'face', [-62, 10.89, 53.28], [62, 12.62, 59.2], white[0]);
  if (detail !== 'skyline') abox(out, 'face', [-60, 23.5, 53.64], [60, 26.71, 54.1], white[0]);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
