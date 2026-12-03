import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  apron: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.93 },
  basin: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.82 },
};
const C = {
  concrete: rgb('d8d0bd'),
  light: rgb('ded6c6'),
  sides: rgb('c8bfad'),
  apron: rgb('aba293'),
  basin: rgb('667871'),
};
const step = (a, b, scale) => a.map((x, i) => x + b[i] * scale);
const xyz = ([x, z], y) => [x, y, z];

function loft(out, ring, center, layers) {
  const profile = outwardRing(ring);
  const position = (p, [y, u, d, a, b]) => {
    const x = p[0] - center[0],
      z = p[1] - center[1];
    return [center[0] + x * a + u, y, center[1] + z * b + d];
  };
  for (let j = 1; j < layers.length; j++) {
    const low = layers[j - 1],
      high = layers[j];
    for (const [i, p] of profile.entries()) {
      const q = profile[(i + 1) % profile.length];
      const a = position(p, low),
        b = position(q, low),
        c = position(q, high),
        d = position(p, high);
      const color = i % 3 ? C.concrete : C.light;
      tri(out, 'concrete', a, b, c, color);
      tri(out, 'concrete', a, c, d, color);
    }
  }
  const high = layers.at(-1);
  const cap = profile.map((q) => {
    const [x, , z] = position(q, high);
    return [x, z];
  });
  if (
    !out.addCap(
      'concrete',
      'metric:uv',
      cap,
      [],
      () => high[0],
      [0, 1, 0],
      (p) => p,
      C.light,
    )
  )
    throw new Error('The monument fin could not be capped');
}

function principalSpire(out, detail) {
  const { center, axis, cross, spireY } = site;
  const bands = [
    [0, 6.2, 1.84, 6.25, 4.73],
    [2.7, 3.8, 1.07, 5.55, 4.19],
    [6.9, 1.92, 0.58, 4.21, 3.25],
    [12.6, 0.9, 0.27, 3.0, 2.55],
    [21.7, 0.25, 0.08, 2.04, 1.85],
    [34.5, -0.36, 0, 1.41, 1.24],
    [47.0, -0.64, -0.09, 0.97, 0.88],
    [55.8, -0.83, -0.15, 0.64, 0.62],
    [57, -0.84, -0.17, 0.59, 0.58],
  ];
  const n = [10, 17, 26, 40][detail];
  const pt = ([h, u, v, r, d], i, lining = false) => {
    const t = (i / n) * 2 * Math.PI;
    const b = step(
      step(center, axis, u + (r - (lining ? 0.13 : 0)) * Math.cos(t)),
      cross,
      v + (d - (lining ? 0.13 : 0)) * Math.sin(t),
    );
    return xyz(b, spireY + h);
  };
  const level = detail > 1 ? bands : bands.filter((_, i) => ![1, 7].includes(i));
  for (let j = 1; j < level.length; j++)
    for (let i = 0; i < n; i++) {
      const a = pt(level[j - 1], i),
        b = pt(level[j - 1], i + 1);
      const c = pt(level[j], i + 1),
        d = pt(level[j], i);
      tri(out, 'concrete', a, d, c, C.concrete);
      tri(out, 'concrete', a, c, b, C.concrete);
    }
  const end = bands.at(-1);
  const inside = [end[0] - 2.82, ...end.slice(1)];
  for (let i = 0; i < n; i++) {
    const a = pt(end, i),
      b = pt(end, i + 1);
    const c = pt(end, i + 1, true),
      d = pt(end, i, true);
    const e = pt(inside, i, true),
      f = pt(inside, i + 1, true);
    tri(out, 'concrete', a, b, c, C.light);
    tri(out, 'concrete', a, c, d, C.light);
    tri(out, 'concrete', d, c, f, C.sides);
    tri(out, 'concrete', d, f, e, C.sides);
  }
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  for (const [i, a] of site.walk.entries()) {
    if (!detail && i !== 3 && i !== 4) continue;
    extrude(out, 'apron', a.ring, a.y - 0.74, a.y, C.apron);
  }
  principalSpire(out, detail);
  for (const [i, f] of site.fins.entries()) {
    const g = f.grade;
    const ring = detail ? f.ring : f.ring.filter((_, i) => i % 2 === 0);
    const h = f.top;
    loft(
      out,
      ring,
      f.center,
      i === 0
        ? [
            [g - 0.48, 0, 0, 1, 1],
            [g + 4.81, 0.11, 0.21, 0.76, 0.81],
            [g + 15.67, 0.4, 0.09, 0.49, 0.54],
            [g + h, 0.4, 0.12, 0.23, 0.24],
          ]
        : [
            [g - 0.36, 0, 0, 1, 1],
            [g + h * 0.38, 0.09, 0.25, 0.86, 0.92],
            [g + h * 0.78, 0.32, 0.33, 0.56, 0.59],
            [g + h, 0.52, 0.48, 0.21, 0.33],
          ],
    );
  }
  for (const d of site.domes) {
    const r = Math.min(...d.ring.map((q) => Math.hypot(q[0] - d.center[0], q[1] - d.center[1])));
    const n = [6, 10, 16, 21][detail];
    const levels = [0, 0.43, 0.76, 0.92, 1].map((a) => {
      const width = r * Math.sqrt(1 - a * a);
      return [d.y + a * d.h, width, width];
    });
    lathe(out, 'concrete', d.center, levels, n, C.concrete);
  }
  if (detail) {
    const basin = Array.from({ length: detail > 1 ? 26 : 12 }, (_, i) => {
      const n = detail > 1 ? 26 : 12;
      const t = (i / n) * 2 * Math.PI;
      return step(
        step(site.center, site.axis, 0.8 + 5.11 * Math.cos(t)),
        site.cross,
        4.35 * Math.sin(t),
      );
    });
    const level = Math.max(site.walk[4].y + 0.035, site.spireY - 0.17);
    extrude(out, 'basin', basin, level - 0.09, level, C.basin);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
