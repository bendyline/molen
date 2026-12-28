import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  ground: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  track: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  field: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.94 },
  seat: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
};
const white = ['e4e5df', 'ddded9', 'e7e4dd', 'dcded6'].map(rgb);
const seat = ['889a93', '7b9890', '8aa49a', '78948c', '92a69c'].map(rgb);
const stone = rgb('aaa89b'),
  tread = rgb('9ea096'),
  steel = rgb('aeb5ae');
const track = rgb('b45c4a'),
  turf = rgb('709652'),
  chalk = rgb('c3bfa8');
function point(a, rx, rz, y) {
  const ca = Math.cos(a),
    sa = Math.sin(a),
    ratio = 1 + 0.043 * Math.pow(Math.abs(ca), 2);
  return [-rz * sa, y, rx * ratio * ca];
}
function ring(out, slot, n, from, to, color) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    quad4(out, slot, from(a), from(b), to(b), to(a), color);
  }
}
function site(out, detail, n) {
  abox(out, 'field', [-33, -2, -52.5], [33, 0.28, 52.5], turf);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    tri(out, 'field', [0, 0.24, 0], point(b, 77.2, 43.5, 0.24), point(a, 77.2, 43.5, 0.24), turf);
  }
  ring(
    out,
    'track',
    n,
    (a) => point(a, 71, 40, 0.31),
    (a) => point(a, 88, 53, 0.32),
    track,
  );
  const count = detail === 'master' ? 6 : detail === 'district' ? 3 : 0;
  for (let i = 1; i <= count; i++) {
    const w = 71 + (17 * i) / (count + 1),
      d = 40 + (13 * i) / (count + 1);
    ring(
      out,
      'track',
      n,
      (a) => point(a, w, d, 0.35),
      (a) => point(a, w + 0.09, d + 0.09, 0.35),
      chalk,
    );
  }
  ring(
    out,
    'ground',
    n,
    (a) => point(a, 121, 90, 1.12),
    (a) => point(a, 126, 93, -2),
    stone,
  );
}
function bowl(out, detail, n) {
  const levels = detail === 'master' ? 10 : detail === 'district' ? 6 : 3;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    const high = (a) => 13.5 + 3.1 * Math.sin(a) * Math.sin(a);
    const on = (a, t, off = 0) => point(a, 88 + 32 * t, 53 + 35 * t, 0.48 + high(a) * t + off);
    for (let j = 0; j < levels; j++) {
      const t = j / levels,
        T = (j + 1) / levels;
      const p = on(a, t),
        q = on(b, t),
        r = on(b, T),
        s = on(a, T);
      const slot = j % 5 === 0 ? 'wall' : 'seat';
      quad4(out, slot, p, q, r, s, j % 5 === 0 ? tread : seat[(i + j) % 5]);
      if (detail === 'master' && j % 2 === 1)
        quad4(out, 'wall', on(a, T, -0.15), on(b, T, -0.15), r, s, stone);
    }
    quad4(out, 'wall', point(a, 121, 90, 1.1), on(a, 1), on(b, 1), point(b, 121, 90, 1.1), tread);
    if (detail !== 'skyline')
      quad4(out, 'wall', point(b, 121, 90, 1.1), on(b, 1), on(a, 1), point(a, 121, 90, 1.1), stone);
  }
}
function standRoof(out, detail, start, end, primary) {
  const n = detail === 'master' ? 48 : detail === 'district' ? 24 : 9;
  const rows = detail === 'master' ? 7 : detail === 'district' ? 4 : 2;
  function p(t, f, offset = 0) {
    const a = start + (end - start) * t;
    const r = primary ? 0.65 + 0.35 * f : 0.84 + 0.16 * f,
      depth = primary ? 94 : 96;
    const high =
      (primary ? 20 : 18.5) +
      5.7 * Math.pow(Math.sin(Math.PI * t), 1.67) +
      1.3 * Math.sin(Math.PI * f);
    return point(a, 125 * r, depth * r, high + 1.17 * f + offset);
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k < rows; k++) {
      const t = i / n,
        u = (i + 1) / n,
        f = k / rows,
        F = (k + 1) / rows;
      const a = p(t, f),
        b = p(u, f),
        c = p(u, F),
        d = p(t, F);
      const A = p(t, f, -1.03),
        B = p(u, f, -1.03),
        C = p(u, F, -1.03),
        D = p(t, F, -1.03);
      tri(out, 'roof', a, b, c, white[(i + k) % 4]);
      tri(out, 'roof', a, c, d, white[(i + k) % 4]);
      tri(out, 'steel', A, C, B, steel);
      tri(out, 'steel', A, D, C, steel);
      if (i === 0) quad4(out, 'steel', a, d, D, A, steel);
      if (i === n - 1) quad4(out, 'steel', c, b, B, C, steel);
      if (k === 0) quad4(out, 'steel', a, b, B, A, white[2]);
      if (k === rows - 1) quad4(out, 'steel', c, d, D, C, white[0]);
    }
  const frames = detail === 'master' ? (primary ? 20 : 15) : detail === 'district' ? 11 : 5;
  for (let i = 0; i < frames; i++) {
    const t = 0.025 + (i * 0.95) / (frames - 1),
      a = start + (end - start) * t;
    const foot = point(a, 121, 90, 1.11),
      crest = p(t, 0.94, -0.6);
    beam(out, 'steel', foot, crest, 0.78, 0.83, white[i % 4]);
    if (detail !== 'skyline') {
      const inside = point(a, 118, 88, 5.9),
        tangent = Math.min(0.99, t + 0.029);
      beam(out, 'steel', inside, p(tangent, 0.73, -0.62), 0.51, 0.54, steel);
    }
  }
}
function make(out, detail) {
  const n = detail === 'master' ? 88 : detail === 'district' ? 46 : 16;
  site(out, detail, n);
  bowl(out, detail, n);
  standRoof(out, detail, 0.17, Math.PI - 0.18, true);
  standRoof(out, detail, Math.PI + 0.31, 2 * Math.PI - 0.38, false);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
