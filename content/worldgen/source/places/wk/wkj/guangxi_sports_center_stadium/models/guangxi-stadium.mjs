import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.17 },
  membrane: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78, metallic: 0.09 },
  tiers: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  sport: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const white = ['d0d3cc', 'c5cec9', 'b7c4c6', 'd3d6d0'].map(rgb);
const concrete = rgb('aeaa9e');
const silver = rgb('adbbb4');
const track = rgb('ad6958');
const turf = rgb('718f62');
const lines = rgb('c9c3b0');
const seats = ['ae736b', 'b17a68', 'a98b61', '829297'].map(rgb);
function stadium(out, detail) {
  const n = detail === 'master' ? 84 : detail === 'district' ? 42 : 18;
  const stairs = detail === 'master' ? 9 : detail === 'district' ? 4 : 2;
  const p = ([x, z, y], i) => [
    x * Math.cos((i * 2 * Math.PI) / n),
    y,
    z * Math.sin((i * 2 * Math.PI) / n),
  ];
  function annular(slot, a, b, colors) {
    for (let i = 0; i < n; i++) {
      const shade = colors[Math.min(colors.length - 1, Math.floor((colors.length * i) / n))];
      if (b[0] === 0) tri(out, slot, p(a, i), p(b, i), p(a, i + 1), shade);
      else quad4(out, slot, p(a, i), p(b, i), p(b, i + 1), p(a, i + 1), shade);
    }
  }
  annular('footing', [138, 153, 0], [61, 88, 0], [concrete]);
  annular('footing', [138, 153, 0], [138, 153, 1.12], [concrete]);
  annular('footing', [138, 153, 1.12], [59, 86, 1.12], [concrete]);
  annular('sport', [60, 88, 1.2], [44, 72.6, 1.2], [track]);
  annular('sport', [44, 72.6, 1.23], [0, 0, 1.23], [turf]);
  abox(out, 'sport', [-34, 1.233, -52.5], [34, 1.25, 52.5], turf);
  if (detail !== 'skyline')
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      annular(
        'footing',
        [44 + 16 * t, 72.6 + 15.4 * t, 1.218],
        [43.91 + 16 * t, 72.51 + 15.4 * t, 1.218],
        [lines],
      );
    }
  for (let i = 0; i < stairs; i++) {
    const a = i / stairs,
      b = (i + 1) / stairs;
    const [x, z, y] = [61 + 63 * a, 89 + 55 * a, 1.3 + 22 * a];
    const [X, Z, Y] = [61 + 63 * b, 89 + 55 * b, 1.3 + 22 * b];
    annular('tiers', [X, Z, y], [x, z, y], seats);
    annular('tiers', [X, Z, Y], [X, Z, y], [concrete]);
  }
  annular('tiers', [135, 149, 1.08], [134, 148, 8.65], [concrete]);
  annular('tiers', [134, 148, 8.65], [129, 145, 9.14], [silver]);
}
function canopy(out, detail) {
  const n = detail === 'master' ? 96 : detail === 'district' ? 48 : 18;
  const at = (a, t) => {
    const ripple = 0.5 + 0.5 * Math.cos(2 * a - 0.44);
    const depth = 0.14 + 0.225 * ripple;
    const rr = 1.02 - depth * (1 - t);
    return [
      138 * rr * Math.cos(a),
      27.5 + 7.2 * ripple + 2.05 * Math.sin(t * Math.PI) + 1.1 * (1 - t),
      152 * rr * Math.sin(a),
    ];
  };
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    const stages = detail === 'skyline' ? 2 : 5;
    for (let j = 0; j < stages; j++) {
      const u = j / stages,
        v = (j + 1) / stages;
      const p = at(a, u),
        q = at(b, u),
        r = at(b, v),
        s = at(a, v);
      tri(out, 'membrane', p, q, r, white[(i + j) % white.length]);
      tri(out, 'membrane', p, r, s, white[(i + j) % white.length]);
      const under = ([x, y, z]) => [x, y - 0.56, z];
      tri(out, 'membrane', under(p), under(r), under(q), silver);
      tri(out, 'membrane', under(p), under(s), under(r), silver);
    }
    if (detail !== 'skyline' && i % 3 === 0) {
      const top = at(a, 0.93);
      const start = [0.94 * top[0], 4.9, 0.94 * top[2]];
      beam(out, 'steel', start, top, 0.64, 0.53, silver);
      if (detail === 'master') {
        const wing = at(a + 0.04, 0.83);
        const junction = [0.97 * top[0], top[1] - 8, 0.97 * top[2]];
        beam(out, 'steel', junction, wing, 0.31, 0.39, silver);
        const bottom = at(a, 0.06);
        beam(
          out,
          'steel',
          [bottom[0], bottom[1] + 0.11, bottom[2]],
          [top[0], top[1] + 0.11, top[2]],
          0.16,
          0.15,
          silver,
        );
      }
    }
  }
}
function build(out, detail) {
  stadium(out, detail);
  canopy(out, detail);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
