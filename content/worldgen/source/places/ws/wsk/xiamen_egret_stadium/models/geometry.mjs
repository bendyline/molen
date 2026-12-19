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
    localRef: 'palette:#849eaa',
    name: 'Blue-green stadium glazing',
    roughness: 0.44,
  },
  field: {
    slot: 'trim',
    localRef: 'palette:#7c9073',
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
function param(a, rx, rz, y) {
  return [rx * Math.cos(a), y, rz * Math.sin(a)];
}
function roofHeight(a) {
  const wing = Math.abs(Math.cos(a));
  const asymmetric = Math.cos(a) < 0 ? 8 : 0;
  return (
    28.5 + (49.75 + asymmetric) * Math.pow(wing, 1.55) + 1.75 * Math.sin(a) * wing * (1 - wing)
  );
}
function shell(out, detail) {
  const n = [28, 52, 76, 112][detail];
  const lofts = [
    [145, 173, 0.2],
    [145, 174, 2.1],
    [139, 172, 8.6],
    [140, 175, 14.9],
    [141, 175, 22.3],
  ];
  const point = (a, rx, rz, y) => param(a, rx, rz, y);
  for (let k = 0; k < n; k++) {
    const a = (k * 2 * Math.PI) / n,
      b = ((k + 1) * 2 * Math.PI) / n,
      m = (a + b) / 2;
    const slot = Math.abs(Math.cos(m)) < 0.305;
    const runs = detail ? lofts : [lofts[0], lofts[2], lofts[4]];
    for (let i = 1; i < runs.length; i++) {
      const [x, z, y] = runs[i - 1],
        [xx, zz, yy] = runs[i];
      const glassHere = slot && i >= Math.ceil(runs.length / 2);
      const p = [point(a, x, z, y), point(a, xx, zz, yy), point(b, xx, zz, yy), point(b, x, z, y)];
      panel(out, glassHere ? 'glass' : 'wall', p, glassHere ? glass : i % 2 === 0 ? white : side);
    }
    const loc = (angle, index) => {
      const h = roofHeight(angle);
      const wave = h - 22.3;
      const stations = [
        [141, 175, 22.3],
        [130, 163, 22.3 + wave * 0.44],
        [110, 145, h],
        [85, 111, 22.3 + wave * 0.92],
        [60, 94, 22.3 + wave * 0.77],
      ];
      return param(angle, ...stations[index]);
    };
    const sections = detail ? [0, 1, 2, 3, 4] : [0, 2, 4];
    for (let i = 1; i < sections.length; i++) {
      const from = sections[i - 1],
        to = sections[i];
      if (slot && i > 1) continue;
      const p = [loc(a, from), loc(a, to), loc(b, to), loc(b, from)];
      panel(out, 'roof', p, k % 5 === 0 ? side : i % 2 ? white : ivory);
      if (detail) {
        panel(out, 'roof', p.map(([x, y, z]) => [x, y - 0.55, z]).reverse(), i % 2 ? shade : side);
        if (i === sections.length - 1)
          panel(
            out,
            'frame',
            [p[1], p[2], [p[2][0], p[2][1] - 0.58, p[2][2]], [p[1][0], p[1][1] - 0.58, p[1][2]]],
            ivory,
          );
      }
    }
    if (detail && k % [1, 3, 2, 2][detail] === 0 && !slot) {
      const from = loc(a, 0),
        top = loc(a, 2),
        inward = loc(a, 4);
      for (const [p, q] of [
        [from, top],
        [top, inward],
      ])
        beam(out, 'frame', [p[0], p[1] - 0.57, p[2]], [q[0], q[1] - 0.57, q[2]], 0.27, 0.29, side);
    }
    if (slot) {
      const top = point(a, 132, 168, 32.3),
        next = point(b, 132, 168, 32.3);
      const low = point(a, 140, 172, 9.5),
        nextLow = point(b, 140, 172, 9.5);
      panel(out, 'glass', [low, top, next, nextLow], k % 2 ? glass : bright);
      if (detail) beam(out, 'frame', low, top, 0.44, 0.39, ivory);
    }
  }
  if (detail) {
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const z = sign * (174.3 + i * 1.26);
        const y = 2.35 - 0.44 * i;
        box(out, 'wall', [-37, -0.19, z - 0.83], [37, y, z + 0.84], concrete);
      }
    }
  }
}
function oval(rx, rz, halfStraight, y, n) {
  const points = [];
  for (const end of [1, -1])
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (i / n + (end === 1 ? 0 : 1));
      points.push([rx * Math.cos(a), y, end * halfStraight + rz * Math.sin(a)]);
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
      [[0, 0.51, 0], b, a],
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
    const z = -52.5 + 13.125 * i;
    panel(
      out,
      'field',
      [
        [-33.6, 0.58, z],
        [-33.6, 0.58, z + 13.125],
        [33.6, 0.58, z + 13.125],
        [33.6, 0.58, z],
      ],
      i % 2 ? grass : grass2,
    );
  }
  if (detail)
    for (const z of [-52.5, 0, 52.5])
      box(out, 'field', [-33.6, 0.58, z - 0.08], [33.6, 0.61, z + 0.08], ivory);
  const levels = [3, 5, 9, 13][detail];
  for (let i = 0; i < levels; i++) {
    const r = 46.1 + (38.3 * i) / levels,
      y = 1.08 + (33.4 * i) / levels;
    const next = 46.1 + (38.3 * (i + 1)) / levels,
      hi = 1.08 + (33.4 * (i + 1)) / levels;
    band(out, 'wall', make(next - 0.55, y), make(r, y), (k) =>
      (Math.floor(k / 3) + i) % 4 === 0 ? white : blue,
    );
    band(out, 'wall', make(next, hi), make(next - 0.55, y), i % 2 ? blueDark : blue);
  }
}
function stadium(out, detail) {
  shell(out, detail);
  athletics(out, detail);
  const extent = [145, 173];
  const n = [16, 32, 46, 62][detail];
  const footing = () =>
    Array.from({ length: n }, (_, i) => param((i * 2 * Math.PI) / n, ...extent, -0.35));
  out.addConvexPolygon(
    'wall',
    'palette:#ffffff',
    footing(),
    [0, -1, 0],
    (p) => [p[0], p[2]],
    concrete,
  );
}
export const buildSkyline = outward((out) => stadium(out, 0));
export const buildDistrict = outward((out) => stadium(out, 1));
export const buildStreet = outward((out) => stadium(out, 2));
export const buildCloseup = outward((out) => stadium(out, 3));
