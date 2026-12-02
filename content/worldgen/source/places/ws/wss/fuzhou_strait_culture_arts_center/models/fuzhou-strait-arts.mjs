import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  seam: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  ceramic: { slot: 'wall', graph: 'tile_ceramic', roughness: 0.74 },
  slat: { slot: 'trim', graph: 'tile_glazed', roughness: 0.65 },
  soffit: { slot: 'trim', graph: 'concrete_plain', roughness: 0.84 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const zinc = ['c8c9c3', 'cdd0ca', 'c3c7c2', 'd3d3cb', 'c1c3bf'].map(rgb);
const ivory = ['d2d0c3', 'd6d3c7', 'cfcec3', 'caced0'].map(rgb);
const windows = ['657676', '6c7676', '637272', '718080', '697878'].map(rgb);
const under = rgb('b0b1a6'),
  joint = rgb('9ea59e'),
  stone = rgb('aaa99e');
const halls = [
  { x: -143, z: -43, yaw: -0.62, length: 84, width: 67, crest: 31, roll: 3 },
  { x: -61, z: -94, yaw: -0.24, length: 112, width: 81, crest: 45, roll: -2 },
  { x: 45, z: -95, yaw: 0.13, length: 112, width: 85, crest: 46, roll: 2 },
  { x: 145, z: -52, yaw: 0.62, length: 94, width: 71, crest: 34, roll: -2 },
  { x: 8, z: 54, yaw: 1.47, length: 117, width: 77, crest: 32, roll: 2.8 },
];
function world(h, x, y, z) {
  const c = Math.cos(h.yaw),
    s = Math.sin(h.yaw);
  return [h.x + c * x + s * z, y, h.z + c * z - s * x];
}
function halfWidth(h, t) {
  const q = 1 - 0.76 * Math.pow(Math.abs(t), 2.2);
  return h.width * 0.53 * q * (0.92 + 0.13 * t);
}
function edgeHeight(h, t) {
  return 13 + h.crest * 0.23 + 5.6 * t + 3.6 * Math.sin((t + 0.2) * Math.PI * 0.82);
}
function roof(h, u, t, offset = 0) {
  const x = u * halfWidth(h, t) + 0.1 * h.width * Math.sin(t * 1.7);
  const sweep =
    (h.crest - edgeHeight(h, t)) *
    Math.pow(1 - u * u, 1.4) *
    Math.pow(1 - 0.84 * Math.abs(t), 1.08);
  const y = edgeHeight(h, t) + sweep + u * h.roll * (0.5 + 0.5 * t) + offset;
  return world(h, x, y, t * h.length * 0.5 + 3.8 * u * u * Math.sin(t * 1.51));
}
function roofShell(out, h, index, detail) {
  const nu = detail === 'master' ? 11 : detail === 'district' ? 5 : 4;
  const nt = detail === 'master' ? 21 : detail === 'district' ? 9 : 4;
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nt; j++) {
      const u = -1 + (2 * i) / nu,
        U = -1 + (2 * (i + 1)) / nu,
        t = -1 + (2 * j) / nt,
        T = -1 + (2 * (j + 1)) / nt;
      const a = roof(h, u, t),
        b = roof(h, u, T),
        c = roof(h, U, T),
        d = roof(h, U, t);
      const A = roof(h, u, t, -1.65),
        B = roof(h, u, T, -1.65),
        C = roof(h, U, T, -1.65),
        D = roof(h, U, t, -1.65);
      const color = zinc[(i + index + (i % 2 === 0 ? 0 : 1)) % 5];
      tri(out, 'seam', a, b, c, color);
      tri(out, 'seam', a, c, d, color);
      tri(out, 'soffit', A, C, B, under);
      tri(out, 'soffit', A, D, C, under);
      if (i === 0) quad4(out, 'ceramic', b, a, A, B, ivory[0]);
      if (i === nu - 1) quad4(out, 'ceramic', d, c, C, D, ivory[1]);
      if (j === 0) quad4(out, 'ceramic', a, d, D, A, ivory[2]);
      if (j === nt - 1) quad4(out, 'ceramic', c, b, B, C, ivory[3]);
    }
}
function envelope(h, u, t, f, y) {
  const p = roof(h, u, t);
  return [h.x + (p[0] - h.x) * f, y, h.z + (p[2] - h.z) * f];
}
function walls(out, h, k, detail) {
  const segments = detail === 'master' ? 30 : detail === 'district' ? 8 : 4;
  for (const side of [-1, 1]) {
    for (let j = 0; j < segments; j++) {
      const t = -1 + (2 * j) / segments,
        T = -1 + (2 * (j + 1)) / segments;
      const top = roof(h, side, t)[1] - 1.65,
        end = roof(h, side, T)[1] - 1.65;
      const a = envelope(h, side, t, 0.865, 0.78),
        b = envelope(h, side, T, 0.865, 0.78);
      const c = envelope(h, side, T, 0.865, end),
        d = envelope(h, side, t, 0.865, top);
      const slot = j % 5 < 3 ? 'glass' : 'ceramic';
      const color = slot === 'glass' ? windows[(j + k) % 5] : ivory[(j + k) % 4];
      if (side === 1) quad4(out, slot, b, a, d, c, color);
      else quad4(out, slot, a, b, c, d, color);
      if (detail === 'skyline') continue;
      const fin = envelope(h, side, t, 0.883, 1.58),
        finTop = envelope(h, side, t, 0.883, top - 0.2);
      beam(out, 'slat', fin, finTop, 0.32, 0.39, ivory[(j + k) % 4]);
      if (detail === 'master' && j % 3 === 0) {
        const fin = envelope(h, side, t + 0.024, 0.883, 1.85),
          finTop = envelope(h, side, t + 0.024, 0.883, top - 0.52);
        beam(out, 'slat', fin, finTop, 0.23, 0.31, ivory[(j + k + 2) % 4]);
      }
    }
  }
  const n = detail === 'master' ? 11 : detail === 'district' ? 5 : 3;
  for (const t of [-1, 1])
    for (let j = 0; j < n; j++) {
      const u = -1 + (2 * j) / n,
        U = -1 + (2 * (j + 1)) / n;
      const top = roof(h, u, t)[1] - 1.65,
        end = roof(h, U, t)[1] - 1.65;
      const a = envelope(h, u, t, 0.865, 0.78),
        b = envelope(h, U, t, 0.865, 0.78);
      const c = envelope(h, U, t, 0.865, end),
        d = envelope(h, u, t, 0.865, top);
      const slot = t === 1 ? 'glass' : 'ceramic',
        color = t === 1 ? windows[(j + k) % 5] : ivory[(j + k) % 4];
      if (t === 1) quad4(out, slot, a, b, c, d, color);
      else quad4(out, slot, b, a, d, c, color);
      if (detail !== 'skyline') beam(out, 'frame', a, d, 0.29, 0.31, joint);
    }
}
function plinth(out, h, detail) {
  const n = detail === 'master' ? 18 : detail === 'district' ? 10 : 4;
  const loop = [];
  for (let i = 0; i < n; i++) loop.push(envelope(h, -1, -1 + (2 * i) / n, 0.873, 0));
  loop.push(envelope(h, -1, 1, 0.873, 0), envelope(h, 1, 1, 0.873, 0));
  for (let i = 1; i < n; i++) loop.push(envelope(h, 1, 1 - (2 * i) / n, 0.873, 0));
  loop.push(envelope(h, 1, -1, 0.873, 0));
  const at = (p, y) => [p[0], y, p[2]];
  for (let i = 0; i < loop.length; i++) {
    const a = loop[i],
      b = loop[(i + 1) % loop.length];
    quad4(out, 'paving', a, b, at(b, 0.78), at(a, 0.78), stone);
    tri(out, 'paving', at(a, 0.78), at(b, 0.78), [h.x, 0.78, h.z], stone);
  }
}
function coveredLink(out, h, detail) {
  const baseZ = h.z > 0 ? 25.8 : -24.5;
  const start = [Math.max(-113, Math.min(113, h.x)), baseZ];
  let closest;
  for (const side of [-1, 1])
    for (let j = 0; j <= 12; j++) {
      const p = envelope(h, side, -1 + j / 6, 0.848, 0);
      const d = Math.hypot(start[0] - p[0], start[1] - p[2]);
      if (!closest || d < closest.d) closest = { d, p };
    }
  const endX = closest.p[0],
    endZ = closest.p[2];
  if (closest.d < 4) return;
  const centerX = endX + 0.13 * (h.x - endX),
    centerZ = endZ + 0.13 * (h.z - endZ);
  const dx = centerX - start[0],
    dz = centerZ - start[1],
    distance = Math.hypot(dx, dz);
  const half = detail === 'skyline' ? 2.9 : 3.6,
    hx = (half * dz) / distance,
    hz = (-half * dx) / distance;
  const contact = (x, z, y) => [x, y, z];
  const edge = (x, z, y, side) => contact(x + side * hx, z + side * hz, y);
  beam(
    out,
    'paving',
    contact(...start, 0.6),
    contact(centerX, centerZ, 0.6),
    half * 2,
    1.18,
    stone,
  );
  beam(
    out,
    'soffit',
    contact(...start, 10.96),
    contact(centerX, centerZ, 10.96),
    half * 2,
    0.58,
    under,
  );
  if (detail === 'skyline') return;
  for (const side of [-1, 1]) {
    const a = edge(...start, 1.1, side),
      b = edge(centerX, centerZ, 1.1, side);
    const c = edge(centerX, centerZ, 10.74, side),
      d = edge(...start, 10.74, side);
    if (side < 0) quad4(out, 'glass', b, a, d, c, windows[4]);
    else quad4(out, 'glass', a, b, c, d, windows[0]);
  }
}
function make(out, detail) {
  for (let i = 0; i < halls.length; i++) {
    const h = halls[i];
    plinth(out, h, detail);
    walls(out, h, i, detail);
    roofShell(out, h, i, detail);
    coveredLink(out, h, detail);
  }
  const floor = 1.1,
    top = 11.9;
  abox(out, 'paving', [-115, 0, -30], [117, floor, -19], stone);
  abox(out, 'soffit', [-115, top, -30], [117, top + 0.58, -19], under);
  abox(out, 'paving', [-14, 0, -19], [14, floor, 26], stone);
  abox(out, 'soffit', [-14, top, -19], [14, top + 0.58, 26], under);
  const n = detail === 'master' ? 26 : detail === 'district' ? 12 : 7;
  for (let i = 0; i < n; i++) {
    const x = -115 + (i * 232) / n,
      xx = -115 + ((i + 1) * 232) / n;
    for (const z of [-29.79, -19.21]) {
      if (z > -25 && x < 14 && xx > -14) continue;
      const pts = [
        [x, floor, z],
        [xx, floor, z],
        [xx, top, z],
        [x, top, z],
      ];
      if (z > -25) quad4(out, 'glass', ...pts, windows[i % 5]);
      else quad4(out, 'glass', pts[1], pts[0], pts[3], pts[2], windows[i % 5]);
      if (detail !== 'skyline') beam(out, 'frame', pts[0], pts[3], 0.23, 0.26, joint);
    }
  }
  for (const x of [-13.79, 13.79]) {
    const points = [
      [x, floor, -19],
      [x, floor, 26],
      [x, top, 26],
      [x, top, -19],
    ];
    if (x < 0) quad4(out, 'glass', ...points, windows[0]);
    else quad4(out, 'glass', points[1], points[0], points[3], points[2], windows[1]);
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
