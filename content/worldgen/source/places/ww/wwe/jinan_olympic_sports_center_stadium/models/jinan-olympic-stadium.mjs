import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  shell: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.19 },
  strut: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.15 },
  seats: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  turf: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const roof = ['c8cfca', 'adbdbf', 'c0cbc8', 'b5c1c1'].map(rgb);
const stone = rgb('aea99d');
const silver = rgb('b9c1c0');
const green = rgb('6f8e61');
const turf = rgb('789267');
const ringColor = rgb('aa6657');
const paint = rgb('c5beb0');
const seats = rgb('ae695c');
function ring(out, slot, outer, inner, n, color) {
  const point = ([x, z, y], i) => [
    x * Math.cos((2 * Math.PI * i) / n),
    y,
    z * Math.sin((2 * Math.PI * i) / n),
  ];
  for (let i = 0; i < n; i++) {
    if (inner[0] === 0)
      tri(out, slot, point(outer, i), point(inner, i), point(outer, i + 1), color);
    else
      quad4(
        out,
        slot,
        point(outer, i),
        point(inner, i),
        point(inner, i + 1),
        point(outer, i + 1),
        color,
      );
  }
}
function terraces(out, detail) {
  const n = detail === 'master' ? 88 : detail === 'district' ? 44 : 20;
  const tiers = detail === 'master' ? 8 : detail === 'district' ? 4 : 2;
  ring(out, 'paving', [131, 147, 0], [56, 89, 0], n, stone);
  ring(out, 'paving', [130, 145, 1.92], [57, 89, 1.92], n, stone);
  ring(out, 'paving', [130, 145, 0], [130, 145, 1.92], n, stone);
  const step = (i) => [58 + (i * 59) / tiers, 90 + (i * 44) / tiers, 2 + (i * 23) / tiers];
  for (let i = 0; i < tiers; i++) {
    const [x, z, y] = step(i);
    const [X, Z, Y] = step(i + 1);
    ring(out, 'seats', [X, Z, y], [x, z, y], n, i % 3 === 2 ? stone : seats);
    ring(out, 'seats', [X, Z, Y], [X, Z, y], n, stone);
  }
  ring(out, 'turf', [58, 91, 1.93], [43, 73, 1.93], n, ringColor);
  ring(out, 'turf', [43, 73, 1.94], [0, 0, 1.94], n, turf);
  abox(out, 'turf', [-34, 1.96, -52.5], [34, 1.99, 52.5], green);
  if (detail !== 'skyline')
    for (let i = 1; i <= 6; i++) {
      const t = i / 7;
      ring(
        out,
        'paving',
        [43 + 15 * t, 73 + 18 * t, 1.97],
        [42.86 + 15 * t, 72.86 + 18 * t, 1.97],
        n,
        paint,
      );
    }
  if (detail === 'master') {
    for (const x of [-34, 34])
      abox(out, 'paving', [x - 0.07, 1.99, -52.5], [x + 0.07, 2.001, 52.5], paint);
    for (const z of [-52.5, 0, 52.5])
      abox(out, 'paving', [-34, 1.99, z - 0.07], [34, 2.001, z + 0.07], paint);
  }
}
function willow(out, detail) {
  const divs = detail === 'master' ? 64 : detail === 'district' ? 24 : 8;
  const cut = 0.9;
  for (let side = 0; side < 2; side++) {
    const offset = side * Math.PI;
    const edge = (u, v) => {
      const a = offset + (u * 2 - 1) * cut;
      const flare = Math.sin(u * Math.PI);
      const radius = 0.96 + 0.06 * v;
      const inner = 1 - 0.33 * flare;
      const r = inner + (radius - inner) * v;
      const y = 21 + flare * (9 + 17 * 4 * v * (1 - v)) + v * 3.5;
      return [130 * r * Math.cos(a), y, 145 * r * Math.sin(a)];
    };
    for (let i = 0; i < divs; i++) {
      const p = i / divs,
        q = (i + 1) / divs;
      for (const [lo, hi] of [
        [0, 0.26],
        [0.26, 0.55],
        [0.55, 0.84],
        [0.84, 1],
      ]) {
        const [a, b, c, d] = [edge(p, lo), edge(p, hi), edge(q, hi), edge(q, lo)];
        tri(out, 'shell', a, d, c, roof[i % 4]);
        tri(out, 'shell', a, c, b, roof[i % 4]);
      }
      const a = edge(p, 0.98);
      if (detail !== 'skyline' && i % 2 === 0) {
        const b = [a[0] * 0.95, 3, a[2] * 0.95];
        beam(out, 'strut', b, a, 0.48, 0.64, silver);
      }
      if (detail === 'master') {
        const b = edge(p, 0.04);
        beam(
          out,
          'strut',
          [b[0], b[1] + 0.14, b[2]],
          [a[0], a[1] + 0.14, a[2]],
          0.18,
          0.16,
          silver,
        );
      }
    }
  }
}
function build(out, detail) {
  terraces(out, detail);
  willow(out, detail);
}
export const buildMaster = outward((out) => build(out, 'master'), { ground: ['turf'] });
export const buildDistrict = outward((out) => build(out, 'district'), { ground: ['turf'] });
export const buildSkyline = outward((out) => build(out, 'skyline'), { ground: ['turf'] });
