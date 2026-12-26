/**
 * Palais de la Culture Sawa, Douala. Metres; y 0 lies 1.2 m below the hall floor; +x east, +z south; the front looks
 * west to the boulevard. The plan is the three mapped buildings in one line, 87 m long: the published
 * hall block with a wing of four levels at each end, 1,760 m2 in all. The published shape is a
 * pirogue, so the eaves rise to both ends; the published colour is golden yellow. No open photograph
 * of the outside is known: heights, bays and windows are assumptions.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.74, metallic: 0.05 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Hall glazing', roughness: 0.36 },
};
const yellow = rgb('d6ac57');
const pale = rgb('e2c27c');
const stone = rgb('b7b1a2');
const grey = rgb('8d8a80');
const light = rgb('dcd8cc');
const glass = rgb('4d6467');

// mapped outlines, each in the order that puts the outside on the left
const main = [
  [19, -23.3], [-3.5, -23.3], [-3.5, -5.9], [-9.3, -5.9], [-9.3, 3.9], [-3.7, 3.9], [-3.7, 22.1], [18.5, 22.1], [18.6, 12.2],
  [23.3, 12.2], [23.3, -14.9], [19, -14.9],
];
const north = [[19.6, -44.6], [4.6, -44.8], [4.3, -25.8], [19.3, -25.5]];
const south = [[18.5, 22.1], [4.2, 22.1], [4.1, 42.4], [18.4, 42.5]];
const FLOOR = 1.2;

/** A flat piece, front on the side of `look`. */
function face(out, slot, points, look, color) {
  for (let i = 1; i + 1 < points.length; i++) {
    let p = [points[0], points[i], points[i + 1]];
    const u = p[1].map((v, k) => v - p[0][k]),
      w = p[2].map((v, k) => v - p[0][k]);
    if (Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) < 1e-3) continue;
    let n = normalFor(...p);
    if (n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0) {
      p = [p[0], p[2], p[1]];
      n = normalFor(...p);
    }
    const uv = Math.abs(n[1]) > 0.6 ? (q) => [q[2] / 4, q[0] / 4] : Math.abs(n[0]) > Math.abs(n[2]) ? (q) => [q[2] / 4, q[1] / 4] : (q) => [q[0] / 4, q[1] / 4];
    out.addTriangle(slot, 'palette:#ffffff', p, n, p.map(uv), color);
  }
}
/** Wall over the plan line a-b, front to the left of the way from a to b seen from above (the outside of `outline`). */
function wall(out, slot, a, b, y0, y1, color, o = 0) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz),
    nx = -dz / l,
    nz = dx / l;
  const [t0, t1] = Array.isArray(y1) ? y1 : [y1, y1],
    [b0, b1] = Array.isArray(y0) ? y0 : [y0, y0];
  face(out, slot, [[a[0] + nx * o, b0, a[1] + nz * o], [b[0] + nx * o, b1, b[1] + nz * o], [b[0] + nx * o, t1, b[1] + nz * o], [a[0] + nx * o, t0, a[1] + nz * o]], [nx, 0, nz], color);
}
function level(out, slot, plan, height, color, up = 1) {
  const index = earcut(plan.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3)
    face(out, slot, index.slice(i, i + 3).map((k) => [plan[k][0], typeof height === 'function' ? height(...plan[k]) : height, plan[k][1]]), [0, up, 0], color);
}

/** Eaves line of the boat: level in the middle, rising to both ends. */
const eaves = (z) => 11.2 + 4.8 * Math.pow(Math.abs(z + 1.2) / 43.6, 1.7);

/** One closed body: the hall has tall glass between columns, a wing four rows of windows. */
function body(out, plan, detail, wing) {
  plan.forEach((a, i) => {
    const b = plan[(i + 1) % plan.length],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]),
      cut = [1, 2, 4, 6][detail],
      side = Math.abs(a[0] - b[0]) < 0.6;
    if (wing && a[1] === 22.1 && b[1] === 22.1) return; // the south wing leans on the hall here
    wall(out, 'base', a, b, -3.2, FLOOR, stone);
    const n = side ? Math.max(1, Math.min(cut, Math.round(length / 3))) : 1;
    const at = (f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    for (let k = 0; k < n; k++) {
      const p = at(k / n),
        q = at((k + 1) / n);
      wall(out, 'wall', p, q, FLOOR, [eaves(p[1]), eaves(q[1])], yellow);
      // the eaves band runs a little past each corner, so that it closes there
      const u = at(k === 0 ? -0.3 / length : k / n),
        v = at(k + 1 === n ? 1 + 0.3 / length : (k + 1) / n);
      wall(out, 'trim', u, v, [eaves(p[1]) - 0.7, eaves(q[1]) - 0.7], [eaves(p[1]), eaves(q[1])], light, 0.3);
      const ox = (-(b[1] - a[1]) / length) * 0.3,
        oz = ((b[0] - a[0]) / length) * 0.3;
      for (const [drop, up] of detail > 0 ? [[0, 1], [0.7, -1]] : [[0, 1]])
        face(out, 'trim', [[p[0], eaves(p[1]) - drop, p[1]], [q[0], eaves(q[1]) - drop, q[1]], [v[0] + ox, eaves(q[1]) - drop, v[1] + oz], [u[0] + ox, eaves(p[1]) - drop, u[1] + oz]], [0, up, 0], light);
    }
    if (wing) {
      const m = [1, 4, 5, 5][detail];
      for (let floor = 0; floor < 4; floor++)
        for (let k = 0; k < m; k++) wall(out, 'glass', at((k + (m > 1 ? 0.22 : 0.08)) / m), at((k + (m > 1 ? 0.78 : 0.92)) / m), FLOOR + 1 + floor * 3.1, FLOOR + 2.7 + floor * 3.1, glass, 0.06);
      return;
    }
    if (!side || length < 8) return;
    const bays = Math.max(2, Math.round(length / 3.6));
    if (detail === 0) {
      wall(out, 'glass', at(0.06), at(0.94), FLOOR + 0.9, 8.6, glass, 0.06);
      return;
    }
    for (let k = 0; k < bays; k++) wall(out, 'glass', at((k + 0.2) / bays), at((k + 0.8) / bays), FLOOR + 0.9, 8.6, glass, 0.06);
    if (detail < 2) return;
    // the tall columns in front of the glass
    const ux = (b[0] - a[0]) / length,
      uz = (b[1] - a[1]) / length,
      nx = -uz,
      nz = ux;
    for (let k = 0; k <= bays; k++) {
      const [cx, cz] = at(Math.min(0.985, Math.max(0.015, k / bays)));
      const c = [[-0.28, 0.02], [0.28, 0.02], [0.28, 0.6], [-0.28, 0.6]].map(([s, o]) => [cx + ux * s + nx * o, cz + uz * s + nz * o]);
      const top = eaves(cz) - 0.72;
      face(out, 'wall', [[c[3][0], FLOOR, c[3][1]], [c[2][0], FLOOR, c[2][1]], [c[2][0], top, c[2][1]], [c[3][0], top, c[3][1]]], [nx, 0, nz], pale);
      face(out, 'wall', [[c[1][0], FLOOR, c[1][1]], [c[2][0], FLOOR, c[2][1]], [c[2][0], top, c[2][1]], [c[1][0], top, c[1][1]]], [ux, 0, uz], pale);
      face(out, 'wall', [[c[0][0], FLOOR, c[0][1]], [c[3][0], FLOOR, c[3][1]], [c[3][0], top, c[3][1]], [c[0][0], top, c[0][1]]], [-ux, 0, -uz], pale);
    }
  });
}

/** Curved roof strips over a rectangle of the plan. */
function roof(out, x0, x1, z0, z1, detail) {
  const n = Math.max(1, Math.round((z1 - z0) / [24, 12, 6, 4][detail]));
  for (let k = 0; k < n; k++) {
    const a = z0 + ((z1 - z0) * k) / n,
      b = z0 + ((z1 - z0) * (k + 1)) / n;
    face(out, 'roof', [[x0, eaves(a), a], [x1, eaves(a), a], [x1, eaves(b), b], [x0, eaves(b), b]], [0, 1, 0], grey);
  }
}

function build(out, detail) {
  body(out, main, detail, false);
  body(out, north, detail, true);
  body(out, south, detail, true);
  roof(out, 4.4, 19.4, -44.7, -25.7, detail);
  roof(out, -3.6, 19, -23.3, 22.1, detail);
  roof(out, 19, 23.3, -14.9, 12.2, detail);
  roof(out, -9.3, -3.6, -5.9, 3.9, detail);
  roof(out, 4.2, 18.5, 22.1, 42.4, detail);
  // the ramp up to the raised entrance in the west
  face(out, 'base', [[-9.6, FLOOR, -3.4], [-9.6, FLOOR, 1.4], [-25, -2, 1.4], [-25, -2, -3.4]], [0, 1, 0], stone);
  for (const [z, dir] of [[-3.4, -1], [1.4, 1]]) face(out, 'base', [[-9.6, FLOOR, z], [-25, -2, z], [-25, -3.2, z], [-9.6, -3.2, z]], [0, 0, dir], stone);
  face(out, 'base', [[-25, -2, -3.4], [-25, -2, 1.4], [-25, -3.2, 1.4], [-25, -3.2, -3.4]], [-1, 0, 0], stone);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
