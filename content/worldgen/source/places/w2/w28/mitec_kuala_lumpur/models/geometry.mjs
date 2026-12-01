/** Long double-curved exhibition shell with diamond cladding and two glazed arrivals. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.77 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.47, metallic: 0.28 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Recessed cool arrival glazing',
    roughness: 0.35,
    metallic: 0.28,
  },
};
const pale = rgb('c7ceca'),
  stone = rgb('a8aeaa'),
  silver = rgb('b9c2bd'),
  dark = rgb('415b62'),
  blue = rgb('668991');
const panels = ['bcc6c8', 'a8b6ba', 'c4cccb', 'aebfbe', 'b2bdbb', 'b8c5c5'].map(rgb);
function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function blend(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function volume(u, v) {
  const part = Math.pow(Math.sin(Math.PI * u), 0.62),
    fall = Math.sin(Math.PI * u);
  const height = 9.2 + 5.8 * fall;
  const hull = 10 + 67 * part;
  const theta = Math.PI * v;
  const center = -9.4 * Math.sin(2 * Math.PI * u);
  const x = center - hull * Math.cos(theta);
  const y = height + 28 * Math.pow(fall, 0.8) * Math.pow(Math.sin(theta), 0.82);
  return [x, y, -157 + 314 * u];
}
function porousBase(out, detail) {
  const n = [12, 20, 31, 40][detail];
  for (const side of [0, 1]) {
    for (let i = 0; i < n; i++) {
      const a = volume(i / n, side),
        b = volume((i + 1) / n, side);
      const low = ([x, , z]) => [x, 0.36, z];
      const l = low(a),
        r = low(b);
      const room = i < n * 0.19 || i > n * 0.79 ? 'glass' : 'wall';
      const color = room === 'glass' ? (i % 2 ? blue : dark) : stone;
      if (side === 0) quad(out, room, l, r, b, a, color);
      else quad(out, room, r, l, a, b, color);
      if (detail >= 1) {
        const v0 = blend(a, l, 0.54),
          v1 = blend(b, r, 0.54);
        beam(out, 'metal', v0, v1, 0.25, 0.33, silver);
      }
      if (detail >= 2 || (detail === 1 && i % 2 === 0)) beam(out, 'metal', l, a, 0.26, 0.27, pale);
    }
  }
  for (const sign of [-1, 1]) {
    const aq = sign < 0 ? 0 : 1;
    const z = sign * 157;
    const left = volume(aq, 0),
      right = volume(aq, 1);
    const y = left[1];
    box(out, 'glass', [left[0] - 2.3, 0.35, z - 0.6], [right[0] + 2.3, y, z + 0.6], dark);
    box(out, 'wall', [left[0] - 6.62, -0.49, z - 7.35], [right[0] + 6.48, 0.37, z + 7.43], stone);
    box(
      out,
      'metal',
      [left[0] - 7.2, y + 0.15, z - 7.3],
      [right[0] + 7.6, y + 0.72, z + 7.1],
      silver,
    );
    for (let i = 0; i < [3, 5, 9, 11][detail]; i++) {
      const m = [3, 5, 9, 11][detail];
      const x = left[0] + ((right[0] - left[0]) * i) / (m - 1);
      beam(
        out,
        'metal',
        [x, 0.42, z + sign * 0.79],
        [x + 0.3, y + 0.21, z + sign * 0.79],
        0.18,
        0.21,
        pale,
      );
    }
  }
}
function shell(out, detail) {
  const n = [16, 24, 38, 54][detail],
    k = [8, 12, 18, 24][detail];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < k; j++) {
      const a = volume(i / n, j / k),
        b = volume(i / n, (j + 1) / k),
        c = volume((i + 1) / n, (j + 1) / k),
        d = volume((i + 1) / n, j / k);
      if (detail >= 2) {
        const mid = blend(blend(a, c, 0.5), blend(b, d, 0.5), 0.5);
        tri(out, 'roof', a, d, mid, panels[(i + j) % 6]);
        tri(out, 'roof', d, c, mid, panels[(i * 2 + j + 1) % 6]);
        tri(out, 'roof', c, b, mid, panels[(i + j + 3) % 6]);
        tri(out, 'roof', b, a, mid, panels[(i + j * 3 + 4) % 6]);
      } else {
        quad(out, 'roof', a, d, c, b, panels[(i + j) % 6]);
      }
      if (detail >= 1 && i > 0 && i % [99, 4, 4, 3][detail] === 0)
        beam(out, 'metal', a, b, 0.19, 0.2, silver);
      if (detail >= 2 && (j === k / 2 || j === 0 || j === k - 1))
        beam(out, 'metal', a, d, 0.18, 0.21, pale);
    }
  }
}
function arrival(out, detail) {
  const y = 8.6,
    z = 141;
  box(out, 'wall', [-44.8, -0.3, 118.58], [-8.8, 0.43, 154.8], stone);
  box(out, 'glass', [-40.8, 0.45, 119.36], [-9.28, y, 139.72], blue);
  const slices = [5, 9, 14, 20][detail];
  for (let i = 0; i < slices; i++) {
    const left = -46 + (42 * i) / slices,
      right = -46 + (42 * (i + 1)) / slices;
    const r = (x) => 10.12 + 4.05 * Math.sin((Math.PI * (x + 46)) / 42);
    const a = [left, r(left), 117.23],
      b = [left, r(left) - 1.75, z + 9.1],
      c = [right, r(right) - 1.75, z + 9.37],
      d = [right, r(right), 117.45];
    quad(out, 'roof', a, b, c, d, panels[(i + 4) % 6]);
    quad(out, 'metal', [b[0], b[1] - 0.54, b[2]], [c[0], c[1] - 0.54, c[2]], c, b, pale);
    if (i % 2 === 0)
      beam(
        out,
        'wall',
        [left, 0.54, z + 2.35],
        [left + 1.0, r(left) - 1.84, z + 2.41],
        0.51,
        0.52,
        pale,
      );
  }
}
function exhibition(out, detail) {
  porousBase(out, detail);
  shell(out, detail);
  arrival(out, detail);
}
export const buildSkyline = (out) => exhibition(out, 0);
export const buildDistrict = (out) => exhibition(out, 1);
export const buildStreet = (out) => exhibition(out, 2);
export const buildCloseup = (out) => exhibition(out, 3);
