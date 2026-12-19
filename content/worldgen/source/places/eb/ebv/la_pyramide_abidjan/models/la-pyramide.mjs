/** La Pyramide. Sloping triangular floors, market podium and the independent lift tower. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.64, metallic: 0.18 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.89, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.13 },
};
const pale = [0.576, 0.553, 0.499],
  gray = [0.427, 0.431, 0.411],
  cream = [0.658, 0.625, 0.542];
const glass = [0.154, 0.246, 0.252],
  steel = [0.332, 0.355, 0.331],
  roof = [0.462, 0.459, 0.416];
const tint = (rgb, gain) => rgb.map((channel) => channel * gain);
const wall = (out, slot, p, color) => quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
function footprint(y, inset = 0) {
  const t = Math.max(0, Math.min(1, (y - 4.25) / 51.8));
  const scale = 1 - 0.72 * t - inset;
  const cx = -8.2 * t,
    cz = -6.4 * t;
  return site.body.map(([x, z]) => [cx + x * scale, y, cz + z * scale]);
}

function railing(out, a, b, y, tier) {
  const depth = b[2] - a[2],
    length = Math.hypot(b[0] - a[0], depth);
  const p = (t, y, offset = 0) => [
    a[0] + (b[0] - a[0]) * t - (depth * offset) / length,
    y,
    a[2] + depth * t + ((b[0] - a[0]) * offset) / length,
  ];
  const panel = (u, v, start, top, slot, c, offset) =>
    wall(
      out,
      slot,
      [p(u, start, offset), p(v, start, offset), p(v, top, offset), p(u, top, offset)],
      c,
    );
  if (tier === 'skyline') {
    panel(0, 1, y, y + 0.8, 'metal', tint(steel, 0.79), 0.06);
    return;
  }
  panel(0, 1, y + 0.81, y + 0.93, 'metal', steel, 0.07);
  panel(0, 1, y + 0.51, y + 0.56, 'metal', tint(steel, 0.9), 0.07);
  const n = Math.max(2, Math.round(length / (tier === 'master' ? 1.8 : 4.5)));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.4) / n;
    const width = 0.13 / length;
    panel(t - width / 2, t + width / 2, y + 0.05, y + 0.89, 'metal', steel, 0.08);
  }
}

function floor(out, y, top, tier, index) {
  const outer = footprint(y),
    deck = footprint(y + 0.83, 0);
  loft(out, 'concrete', [outer, deck], tint(pale, 0.89 + (index % 5) * 0.033));
  const inner = footprint(y + 0.83, 0.087);
  const upper = inner.map(([x, _y, z]) => [x, top, z]);
  loft(out, 'glass', [inner, upper], tint(glass, 0.92 + (index % 6) * 0.025), { cap: false });
  for (let i = 0; i < inner.length; i++) {
    const j = (i + 1) % inner.length;
    railing(out, deck[i], deck[j], y + 0.83, tier);
    if (tier === 'skyline') continue;
    const a = inner[i],
      b = inner[j];
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const p = (t, h) => [
      a[0] + (b[0] - a[0]) * t - ((b[2] - a[2]) * 0.045) / length,
      h,
      a[2] + (b[2] - a[2]) * t + ((b[0] - a[0]) * 0.045) / length,
    ];
    const n = Math.round(length / (tier === 'master' ? 2.27 : 4.6));
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n,
        v = u + Math.min(0.116 / length, 0.02);
      wall(
        out,
        'metal',
        [p(u, y + 0.45), p(v, y + 0.45), p(v, top), p(u, top)],
        tint(steel, 0.85 + (k % 4) * 0.075),
      );
    }
  }
}

function body(out, tier) {
  const levels =
    tier === 'skyline'
      ? [4.25, 10.67, 17.09, 23.51, 29.93, 36.35, 42.77, 49.19, 55.61]
      : Array.from({ length: 15 }, (_, i) => 4.25 + 3.67 * i);
  for (let i = 0; i < levels.length; i++) {
    const y = levels[i],
      next = levels[i + 1] ?? 58.02;
    floor(out, y, next, tier, i);
  }
  loft(out, 'roof', [footprint(58), footprint(58.65)], roof);
  if (tier === 'skyline') return;
  for (const [a, b] of [
    [
      [-25, 3, 13],
      [-14, 29, 10],
    ],
    [
      [19, 3, 12],
      [5.4, 27, 6.8],
    ],
    [
      [-8, 5, -20],
      [-12, 25, -15],
    ],
  ]) {
    beam(out, 'concrete', a, b, 0.63, 1.34, tint(gray, 0.89));
  }
}

function approach(out) {
  const rows = site.steps;
  for (let i = 0; i < rows.length - 1; i++) {
    const near = rows[i],
      far = rows[i + 1];
    for (let j = 0; j < near.length - 1; j++) {
      const a = near[j],
        b = near[j + 1];
      const c = [far[j][0], a[1], far[j][2]],
        d = [far[j + 1][0], b[1], far[j + 1][2]];
      wall(out, 'base', [a, b, d, c], tint(gray, 1.17));
      const lower = i === rows.length - 2;
      const ca = [c[0], far[j][1] - (lower ? 0.45 : 0), c[2]];
      const cb = [d[0], far[j + 1][1] - (lower ? 0.45 : 0), d[2]];
      if (lower || Math.abs(c[1] - ca[1]) + Math.abs(d[1] - cb[1]) > 1e-5)
        wall(out, 'base', [cb, ca, c, d], tint(gray, 1.06));
    }
    for (const end of [0, near.length - 1]) {
      const a = near[end],
        b = [far[end][0], a[1], far[end][2]];
      const face = [[a[0], -0.97, a[2]], a, b, [b[0], -0.97, b[2]]];
      wall(out, 'base', end === 0 ? face : face.reverse(), tint(gray, 1.06));
    }
  }
}

function lobby(out, tier) {
  const floor = 0.78;
  const selected = tier === 'skyline' ? site.coarseSamples : site.foundation.map((_, i) => i);
  for (const [i, index] of selected.entries()) {
    const next = selected[(i + 1) % selected.length];
    const a = site.foundation[index],
      b = site.foundation[next];
    const z = (p, y) => [p[0], y, p[2]];
    wall(out, 'base', [a, z(a, floor), z(b, floor), b], tint(gray, 1.12));
    const p = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t];
    const left = p(0.05, floor),
      right = p(0.95, floor);
    const top = 4.1;
    wall(
      out,
      'glass',
      [left, z(left, top), z(right, top), right],
      tint(glass, 0.94 + (i % 5) * 0.06),
    );
    for (const u of [0, 0.96]) {
      const first = p(u, floor),
        last = p(u + 0.04, floor);
      wall(out, 'concrete', [first, z(first, top), z(last, top), last], pale);
    }
    if (tier !== 'skyline' && Math.max(site.surfaceY[index], site.surfaceY[next]) < -2.8) {
      const dx = b[0] - a[0],
        dz = b[2] - a[2],
        len = Math.hypot(dx, dz);
      const q = (t, y) => {
        const pnt = p(t, y);
        return [pnt[0] + (dz * 0.023) / len, y, pnt[2] - (dx * 0.023) / len];
      };
      wall(
        out,
        'glass',
        [q(0.14, -2.65), q(0.14, -0.65), q(0.87, -0.65), q(0.87, -2.65)],
        tint(glass, 0.64),
      );
    }
  }
  const index = earcut(site.outline.flat());
  for (let i = 0; i < index.length; i += 3) {
    const p = index.slice(i, i + 3).map((j) => [site.outline[j][0], 4.1, site.outline[j][1]]);
    out.addTriangle(
      'concrete',
      'palette:#ffffff',
      p,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      cream,
    );
  }
  approach(out);
}

function service(out, tier) {
  const core = [
    [-20.4, -11.9],
    [-8.1, -0.9],
  ];
  box(
    out,
    'concrete',
    [core[0][0], 0, core[0][1]],
    [core[1][0], 59.84, core[1][1]],
    tint(cream, 0.94),
  );
  box(out, 'concrete', [-20.66, 59.46, -12.2], [-7.9, 61, -0.65], pale);
  box(out, 'metal', [-19.2, 0.32, -12.03], [-16.83, 58.85, -11.92], tint(gray, 0.75));
  box(out, 'metal', [-15.26, 0.32, -12.05], [-12.91, 58.85, -11.91], tint(gray, 0.92));
  const rows = tier === 'master' ? 30 : tier === 'district' ? 15 : 7;
  for (let i = 0; i < rows; i++) {
    const y = 0.73 + (57 * i) / rows;
    box(
      out,
      'metal',
      [-19.32, y, -12.15],
      [-12.75, y + 0.23, -11.96],
      tint(steel, 0.94 + (i % 4) * 0.08),
    );
  }
  box(out, 'concrete', [-20.6, 48.12, -14.15], [-8, 51.93, 1.14], tint(cream, 0.87));
}
function pyramide(out, tier) {
  lobby(out, tier);
  body(out, tier);
  service(out, tier);
}
export const buildMaster = outward((out) => pyramide(out, 'master'), { grade: -5 });
export const buildDistrict = outward((out) => pyramide(out, 'district'), { grade: -5, maxTriangles: 4000 });
export const buildSkyline = outward((out) => pyramide(out, 'skyline'), { grade: -5 });
