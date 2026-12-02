import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cladding: { graph: 'metal_painted', slot: 'wall', roughness: 0.76, metallic: 0.12 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.8, metallic: 0.15 },
  concrete: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.89, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.78, metallic: 0.12 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.47,
    metallic: 0.12,
    name: 'Steel-blue tinted glazing',
  },
};

const red = [0.72, 0.095, 0.07];
const redShade = [0.53, 0.066, 0.055];
const redRoof = [0.61, 0.085, 0.07];
const joint = [0.54, 0.066, 0.052];
const gray = [0.54, 0.55, 0.53];
const dark = [0.3, 0.34, 0.35];
const blue = [0.2, 0.32, 0.37];
const charcoal = [0.21, 0.25, 0.26];
const wings = [
  { x: -45, z: -11, w: 23, d: 43, angle: -0.062, y: 8.8, h: 11.5 },
  { x: -15.2, z: -7, w: 24.5, d: 49, angle: 0.063, y: 8.2, h: 10.1 },
  { x: 15.7, z: -2.5, w: 24, d: 45, angle: -0.036, y: 8.9, h: 11.9 },
  { x: 45.3, z: 2.8, w: 24.5, d: 48, angle: 0.084, y: 9.3, h: 11.5 },
];

function modelPoint(wing, u, y, v) {
  const c = Math.cos(wing.angle);
  const s = Math.sin(wing.angle);
  return [wing.x + c * u + s * v, y, wing.z - s * u + c * v];
}

function face(out, material, points, tint) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), tint);
}

function wingGeometry(out, wing, detail) {
  const { w, d, y, h } = wing;
  const p = (u, v, t) => modelPoint(wing, u, t, v);
  const x = w / 2;
  const z = d / 2;
  const h0 = y + h - 0.43;
  const h1 = y + h + 0.43;
  face(out, 'roof', [p(-x, z, h0), p(x, z, h1), p(x, -z, h1), p(-x, -z, h0)], redRoof);
  face(out, 'cladding', [p(-x, -z, y), p(x, -z, y), p(x, z, y), p(-x, z, y)], redShade);
  face(out, 'cladding', [p(-x, z, y), p(x, z, y), p(x, z, h1), p(-x, z, h0)], red);
  face(out, 'cladding', [p(x, -z, y), p(-x, -z, y), p(-x, -z, h0), p(x, -z, h1)], red);
  face(out, 'cladding', [p(-x, -z, y), p(-x, z, y), p(-x, z, h0), p(-x, -z, h0)], redShade);
  face(out, 'cladding', [p(x, z, y), p(x, -z, y), p(x, -z, h1), p(x, z, h1)], red);
  if (!detail) return;
  for (const sign of [-1, 1]) {
    for (let i = 1; i < (detail === 2 ? 12 : 6); i++) {
      const u = -x + (w * i) / (detail === 2 ? 12 : 6);
      const at = z * sign + sign * 0.015;
      const yTop = h0 + ((u + x) / w) * (h1 - h0) - 0.13;
      let points = [
        p(u - 0.047, at, y + 0.17),
        p(u + 0.047, at, y + 0.17),
        p(u + 0.047, at, yTop),
        p(u - 0.047, at, yTop),
      ];
      if (sign < 0) points = points.reverse();
      face(out, 'cladding', points, joint);
    }
    if (detail === 2)
      for (let i = 1; i < 18; i++) {
        const v = z - (d * i) / 18;
        const u = x * sign + sign * 0.018;
        let points = [
          p(u, v + 0.052, y + 0.19),
          p(u, v - 0.052, y + 0.19),
          p(u, v - 0.052, sign > 0 ? h1 - 0.13 : h0 - 0.13),
          p(u, v + 0.052, sign > 0 ? h1 - 0.13 : h0 - 0.13),
        ];
        if (sign < 0) points = points.reverse();
        face(out, 'cladding', points, joint);
      }
  }
}

function plaza(out, detail) {
  box(out, 'concrete', [-62, 0, -35], [62, 0.6, 28], gray);
  box(out, 'concrete', [-60, 0.6, -31], [59, 5.0, 12], dark);
  box(out, 'glass', [-58, 1.07, 12], [57, 4.66, 12.25], blue);
  box(out, 'concrete', [-61, 4.69, -32], [61, 5.44, 14.0], gray);
  box(out, 'concrete', [-54, 0.61, 14], [53, 1.45, 34], gray);
  for (const wing of wings) {
    const x = wing.x;
    box(out, 'frame', [x - 5.8, 5.43, wing.z - 4], [x + 5.8, wing.y + 0.025, wing.z + 6], charcoal);
    box(out, 'glass', [x - 8.7, 5.8, wing.z + 4], [x + 8.7, 7.1, wing.z + 6.04], blue);
  }
  for (const [left, right] of [
    [-58, -42],
    [25, 53],
  ]) {
    const stairCount = detail ? 11 : 4;
    for (let i = 0; i < stairCount; i++) {
      const front = 28 - (i * 15) / stairCount;
      const top = 1.45 + ((i + 1) * 3.99) / stairCount;
      box(out, 'concrete', [left, 1.42, 12.2], [right, top, front], gray);
    }
    if (detail)
      for (const x of [left + 0.22, right - 0.22]) {
        tube(out, 'frame', [x, 2.35, 28], [x, 6.39, 13], 0.058, charcoal, 4);
        for (let i = 0; i <= 4; i++)
          tube(
            out,
            'frame',
            [x, 1.49 + i * 0.9975, 28 - i * 3.75],
            [x, 2.35 + i * 1.01, 28 - i * 3.75],
            0.046,
            charcoal,
            4,
          );
      }
  }
  if (detail) {
    const count = detail === 2 ? 40 : 19;
    for (let i = 0; i <= count; i++) {
      const x = -57 + (113 * i) / count;
      box(out, 'frame', [x - 0.059, 1.07, 12.235], [x + 0.059, 4.66, 12.31], charcoal);
    }
    for (const [left, right] of [
      [-59, -42],
      [-31, 23],
      [53, 60],
    ]) {
      tube(out, 'frame', [left, 6.4, 13.88], [right, 6.4, 13.88], 0.047, charcoal, 4);
      for (let x = left; x <= right; x += 3.0)
        tube(out, 'frame', [x, 5.44, 13.88], [x, 6.4, 13.88], 0.04, charcoal, 4);
    }
  }
}

function build(out, detail) {
  plaza(out, detail);
  for (const wing of wings) wingGeometry(out, wing, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
