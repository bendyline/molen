/** Coastal Egret Stadium with above-bowl wing membranes and a low southern view opening. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.66 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.63 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-green stadium glazing',
    roughness: 0.44,
  },
  field: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Athletics surface and infield',
    roughness: 0.9,
  },
};
const white = rgb('d9ddda'),
  ivory = rgb('e2e3dc'),
  side = rgb('c9d0cf');
const shade = rgb('a0acaf'),
  blue = rgb('7196a9'),
  blueDark = rgb('58788a');
const grass = rgb('769259'),
  grass2 = rgb('859b66'),
  red = rgb('a46259'),
  concrete = rgb('aaa99d');
const glass = rgb('738890'),
  bright = rgb('899c9e');

function panel(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p), tint);
}
// Approximate the diamond plan with rounded tips and a smaller oval opening.
// The inner and outer contours come from OSM relation 19248811.
function param(a, rx, rz, y) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const power = (v) => Math.sign(v) * Math.pow(Math.abs(v), 1.23);
  return [13 + rx * power(c), y, rz * power(s)];
}
function shell(out, detail) {
  const n = [24, 44, 72, 112][detail];
  function profile(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    const height = 33.5 + (44.75 + (c < 0 ? 8 : 0)) * Math.pow(Math.abs(c), 1.55);
    const outside = param(a, 165, 180, 23);
    const rim = [17 + 48 * c, 0, 5 + 72 * s];
    const point = (t, h) => [
      outside[0] + t * (rim[0] - outside[0]),
      h,
      outside[2] + t * (rim[2] - outside[2]),
    ];
    return [
      param(a, 153, 168, -4),
      param(a, 153, 168, 3),
      param(a, 148, 161, 10),
      outside,
      point(0.22, 23 + (height - 23) * 0.7),
      point(0.48, height),
      point(0.75, height * 0.96),
      point(1, height * 0.87),
    ];
  }
  const steps = detail ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 3, 5, 7];
  const under = (p) => [p[0], p[1] - 0.7, p[2]];
  for (let k = 0; k < n; k++) {
    const a = (k * 2 * Math.PI) / n,
      b = ((k + 1) * 2 * Math.PI) / n;
    const u = profile(a),
      v = profile(b);
    const slot = Math.abs(Math.cos((a + b) * 0.5)) < 0.33;
    for (let j = 1; j < steps.length; j++) {
      const l = steps[j - 1],
        r = steps[j],
        p = [u[l], u[r], v[r], v[l]];
      if (r <= 3)
        panel(
          out,
          r === 1 ? 'wall' : 'glass',
          [p[0], p[3], p[2], p[1]],
          r === 1 ? concrete : shade,
        );
      if (r === 1) panel(out, 'wall', p, concrete);
      else if (r <= 3) panel(out, 'glass', p, slot ? glass : bright);
      else {
        panel(out, 'roof', p, k % 5 === 0 ? side : j % 2 ? white : ivory);
        panel(out, 'roof', [p[0], p[3], p[2], p[1]].map(under), shade);
      }
    }
    panel(out, 'frame', [u[7], under(u[7]), under(v[7]), v[7]], ivory);
    if (detail && (detail > 1 || k % 2 === 0)) {
      beam(out, 'frame', u[1], u[2], 0.36, 0.36, white);
      beam(out, 'frame', u[2], u[3], 0.36, 0.36, white);
      if (k % (detail === 1 ? 4 : 3) === 0)
        for (let j = 3; j < 7; j++)
          beam(out, 'frame', under(u[j]), under(u[j + 1]), 0.36, 0.36, ivory);
    }
  }
  if (detail)
    for (let i = 0; i < 6; i++) {
      box(out, 'wall', [-15, -4, 147], [41, 3 - i * 0.5, 168 + i * 1.5], concrete);
    }
}
function oval(rx, rz, halfStraight, y, n) {
  const points = [];
  for (const end of [1, -1])
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (i / n + (end === 1 ? 0 : 1));
      points.push([17 + rx * Math.cos(a), y, 5 + end * halfStraight + rz * Math.sin(a)]);
    }
  return points;
}
function band(out, slot, outer, inner, color) {
  for (let i = 0; i < outer.length; i++) {
    const n = (i + 1) % outer.length;
    panel(
      out,
      slot,
      [outer[i], inner[i], inner[n], outer[n]],
      typeof color === 'function' ? color(i) : color,
    );
  }
}
function athletics(out, detail) {
  const n = [8, 14, 22, 32][detail];
  const make = (r, y) => oval(r, r + 1.3, 39.0, y, n);
  const inner = make(35.9, 0.51);
  for (const [i, a] of inner.entries()) {
    const b = inner[(i + 1) % inner.length];
    out.addTriangle(
      'field',
      'palette:#ffffff',
      [[17, 0.51, 5], b, a],
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      grass,
    );
  }
  band(out, 'field', make(45.9, 0.54), make(35.8, 0.54), red);
  if (detail) {
    const lanes = detail === 1 ? [0, 3, 6] : [0, 1, 2, 3, 4, 5, 6, 7];
    for (const track of lanes) {
      const r = 36.3 + 1.18 * track;
      band(out, 'field', make(r + 0.17, 0.555), make(r, 0.555), ivory);
    }
  }
  for (let i = 0; i < 8; i++) {
    const z = -47.5 + 13.125 * i;
    panel(
      out,
      'field',
      [
        [-16.6, 0.58, z],
        [-16.6, 0.58, z + 13.125],
        [50.6, 0.58, z + 13.125],
        [50.6, 0.58, z],
      ],
      i % 2 ? grass : grass2,
    );
  }
  if (detail)
    for (const z of [-47.5, 5, 57.5])
      box(out, 'field', [-16.6, 0.58, z - 0.08], [50.6, 0.61, z + 0.08], ivory);
  const levels = [3, 5, 9, 13][detail];
  band(out, 'wall', make(84.4, 25.48), make(84.4, 0.22), shade);
  for (let i = 0; i < levels; i++) {
    const r = 46.1 + (38.3 * i) / levels,
      y = 1.08 + (24.4 * i) / levels;
    const next = 46.1 + (38.3 * (i + 1)) / levels,
      hi = 1.08 + (24.4 * (i + 1)) / levels;
    band(out, 'wall', make(next - 0.55, y), make(r, y), (k) =>
      (Math.floor(k / 3) + i) % 4 === 0 ? white : blue,
    );
    band(out, 'wall', make(next, hi), make(next - 0.55, y), i % 2 ? blueDark : blue);
  }
}
function stadium(out, detail) {
  shell(out, detail);
  athletics(out, detail);
  const extent = [153, 168];
  const n = [24, 44, 72, 112][detail];
  const footing = () =>
    Array.from({ length: n }, (_, i) => param((i * 2 * Math.PI) / n, ...extent, -4));
  out.addConvexPolygon(
    'wall',
    'palette:#ffffff',
    footing()
      .map(([x, , z]) => [x, 0.25, z])
      .reverse(),
    [0, 1, 0],
    (p) => [p[0], p[2]],
    concrete,
  );
  out.addConvexPolygon(
    'wall',
    'palette:#ffffff',
    footing(),
    [0, -1, 0],
    (p) => [p[0], p[2]],
    concrete,
  );
}
export const buildSkyline = outward((out) => stadium(out, 0), { bowl: true });
export const buildDistrict = outward((out) => stadium(out, 1), { bowl: true });
export const buildStreet = outward((out) => stadium(out, 2), { bowl: true });
export const buildCloseup = outward((out) => stadium(out, 3), { bowl: true });
