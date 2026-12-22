import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  gfcr: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  face: { slot: 'trim', graph: 'concrete_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.84 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const shell = ['c5c7be', 'c7c7bc', 'c7cbc2', 'c3c5bd', 'c8c8be'].map(rgb);
const membrane = ['d0d3ca', 'd3d5cc', 'd1d4cd', 'ced0c7'].map(rgb);
const glass = ['657677', '687977', '627271', '6b7c7b', '657578'].map(rgb),
  sill = rgb('a6a99f');
const guard = rgb('969f98'),
  under = rgb('adafa5');
const venues = [
  { x: -86, z: -44, a: -0.19, rx: 88, rz: 50, top: 49, flare: 0.32, cut: 0.8, rear: 1.2 },
  { x: 105, z: -22, a: 0.29, rx: 65, rz: 40, top: 26, flare: 0.27, cut: -0.2, rear: 4.3 },
  { x: 14, z: 79, a: 1.44, rx: 60, rz: 43, top: 32, flare: -0.16, cut: 1.05, rear: 2.87 },
];
function sweep(a, v, r, y) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const twist = 0.17 * Math.sin(a + v.cut) + 0.032 * Math.sin(3 * a + v.rear);
  const x = v.rx * c * r * (1 + 0.044 * Math.cos(a + v.rear));
  const z = v.rz * s * r * (1 + v.flare * c + twist);
  const n = Math.cos(v.a),
    m = Math.sin(v.a);
  return [v.x + n * x + m * z, y, v.z + n * z - m * x];
}
function eave(a, v) {
  return v.top * 0.49 + 6.7 * Math.sin(a - 0.72 + v.cut) + 3.6 * Math.sin(2 * a + v.rear);
}
function roofHeight(a, v, r) {
  return (
    v.top +
    (eave(a, v) - v.top) * Math.pow(r, 1.74) +
    2.2 * Math.sin((1 - r) * 2.4 + a) * r * (1 - r)
  );
}
function roofBands(out, v, detail, segments) {
  const levels =
    detail === 'master' ? [0.012, 0.25, 0.45, 0.65, 0.82, 0.95, 1] : [0.018, 0.37, 0.64, 0.86, 1];
  const at = (a, r, off = 0) => sweep(a, v, r, roofHeight(a, v, r) + off);
  for (let i = 0; i < segments; i++) {
    const a = (i * 2 * Math.PI) / segments,
      b = ((i + 1) * 2 * Math.PI) / segments;
    for (let row = 0; row < levels.length - 1; row++) {
      const r = levels[row],
        R = levels[row + 1];
      const p = at(a, r),
        q = at(b, r),
        s = at(b, R),
        t = at(a, R);
      const P = at(a, r, -1.22),
        Q = at(b, r, -1.22),
        S = at(b, R, -1.22),
        T = at(a, R, -1.22);
      tri(out, 'roof', p, q, s, membrane[row % 4]);
      tri(out, 'roof', p, s, t, membrane[row % 4]);
      tri(out, 'face', P, S, Q, under);
      tri(out, 'face', P, T, S, under);
      if (row === 0) {
        tri(out, 'roof', [v.x, v.top, v.z], q, p, membrane[0]);
        tri(out, 'face', [v.x, v.top - 1.22, v.z], P, Q, under);
      }
      if (row === levels.length - 2) quad4(out, 'gfcr', s, t, T, S, shell[i % 5]);
    }
  }
}
function elevation(out, v, detail, segments) {
  const hit = (angle, rise, low = 0) => {
    const high = Math.max(3.1, eave(angle, v) - 1.0);
    return sweep(angle, v, rise, Math.max(0.88, high - low));
  };
  for (let i = 0; i < segments; i++) {
    const a = (i * 2 * Math.PI) / segments,
      b = ((i + 1) * 2 * Math.PI) / segments;
    const p = sweep(a, v, 0.855, 0.88),
      q = sweep(b, v, 0.855, 0.88);
    const r = hit(b, 0.921),
      s = hit(a, 0.921);
    const glazable = Math.cos(a + v.cut) > -0.42;
    quad4(out, glazable ? 'glass' : 'gfcr', p, s, r, q, glazable ? glass[i % 5] : shell[i % 5]);
    const t = 0.5 + 0.5 * Math.sin(a * 2 + v.rear),
      T = 0.5 + 0.5 * Math.sin(b * 2 + v.rear);
    const g = hit(a, 1.001, 1.12),
      h = hit(b, 1.001, 1.12);
    const G = hit(a, 0.952, 2.98 + 2.0 * t),
      H = hit(b, 0.952, 2.98 + 2.0 * T);
    quad4(out, 'gfcr', G, g, h, H, shell[(i + 1) % 5]);
    quad4(out, 'face', G, H, hit(b, 0.927, 2.98 + 2.0 * T), hit(a, 0.927, 2.98 + 2.0 * t), under);
    if (detail === 'master' || (detail === 'district' && i % 2 === 0)) {
      beam(out, 'trim', p, s, 0.16, 0.22, guard);
      if (glazable && detail === 'master') {
        const m = (a + b) * 0.5,
          lowPoint = sweep(m, v, 0.859, 0.89);
        beam(out, 'trim', lowPoint, hit(m, 0.924), 0.13, 0.16, guard);
      }
    }
  }
}
function ground(out, v, segments) {
  for (let i = 0; i < segments; i++) {
    const a = (i * 2 * Math.PI) / segments,
      b = ((i + 1) * 2 * Math.PI) / segments;
    const p = sweep(a, v, 0.884, 0),
      q = sweep(b, v, 0.884, 0);
    const r = sweep(b, v, 0.884, 0.89),
      s = sweep(a, v, 0.884, 0.89);
    quad4(out, 'plinth', p, s, r, q, sill);
    tri(out, 'plinth', r, s, [v.x, 0.89, v.z], sill);
  }
}
function make(out, detail) {
  const segments = detail === 'master' ? 72 : detail === 'district' ? 36 : 11;
  for (const v of venues) {
    ground(out, v, segments);
    elevation(out, v, detail, segments);
    roofBands(out, v, detail, segments);
  }
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => make(out, 'skyline'), { maxTriangles: 1000 });
