import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  plinth: { slot: 'wall', graph: 'stone_granite', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.65 },
};
const C = { granite: rgb('a0a19e'), plinth: rgb('9c7770'), metal: rgb('343a3b') };
function line(out, a, b, w) {
  beam(out, 'metal', a, b, w, w, C.metal);
}
function finial(out, x, z, y, size) {
  const base = [
      [x - size, y, z - size],
      [x + size, y, z - size],
      [x + size, y, z + size],
      [x - size, y, z + size],
    ],
    tip = [x, y + size * 3.5, z];
  for (let k = 0; k < 4; k++) {
    const a = base[k],
      b = base[(k + 1) % 4];
    out.addTriangle(
      'metal',
      'palette:#ffffff',
      [a, tip, b],
      normalFor(a, tip, b),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      C.metal,
    );
  }
}
function ring(out, n) {
  const ro = 0.64,
    ri = 0.445,
    cy = 3.62,
    depth = 0.15;
  for (let k = 0; k < n; k++) {
    const a = (k * Math.PI * 2) / n,
      b = ((k + 1) * Math.PI * 2) / n,
      pt = (r, t, z) => [r * Math.cos(t), cy + r * Math.sin(t), z];
    for (const z of [-depth, depth])
      quad(
        out,
        'granite',
        z > 0
          ? [pt(ri, a, z), pt(ro, a, z), pt(ro, b, z), pt(ri, b, z)]
          : [pt(ri, b, z), pt(ro, b, z), pt(ro, a, z), pt(ri, a, z)],
        [0, 0, Math.sign(z)],
        C.granite,
      );
    quad(
      out,
      'granite',
      [pt(ro, a, -depth), pt(ro, b, -depth), pt(ro, b, depth), pt(ro, a, depth)],
      [Math.cos((a + b) / 2), Math.sin((a + b) / 2), 0],
      C.granite,
    );
    quad(
      out,
      'granite',
      [pt(ri, b, -depth), pt(ri, a, -depth), pt(ri, a, depth), pt(ri, b, depth)],
      [-Math.cos((a + b) / 2), -Math.sin((a + b) / 2), 0],
      C.granite,
    );
  }
}
function foundation(out, d) {
  if (!d) box(out, 'plinth', [-1.9, -0.5, -1.65], [1.9, 0.45, 1.65], C.plinth);
  else {
    box(
      out,
      'plinth',
      [-1.885, -0.5, -1.635],
      [1.885, 0.43, 1.635],
      C.plinth.map((v) => v * 0.83),
    );
    const courses = d === 1 ? 1 : 2;
    for (let course = 0; course < courses; course++) {
      const low = -0.5 + (course * 0.95) / courses,
        high = low + 0.95 / courses - 0.012;
      for (const [axis, L, z] of [
        ['x', 3.8, -1.65],
        ['x', 3.8, 1.65],
        ['z', 3.3, -1.9],
        ['z', 3.3, 1.9],
      ]) {
        const count = axis === 'x' ? 6 : 5;
        for (let j = 0; j < count; j++) {
          const a = -L / 2 + (j * L) / count + 0.008,
            b = -L / 2 + ((j + 1) * L) / count - 0.008,
            v = 1 + 0.07 * Math.sin(j * 2.2 + course * 3.5 + z),
            col = C.plinth.map((c) => c * v);
          if (axis === 'x') box(out, 'plinth', [a, low, z - 0.025], [b, high, z + 0.025], col);
          else box(out, 'plinth', [z - 0.025, low, a], [z + 0.025, high, b], col);
        }
      }
    }
    box(out, 'plinth', [-1.9, 0.42, -1.65], [1.9, 0.45, 1.65], C.plinth);
  }
  box(out, 'granite', [-0.72, 0.45, -0.6], [0.72, 0.67, 0.6], C.granite);
  box(out, 'granite', [-0.48, 0.67, -0.42], [0.48, 1.15, 0.42], C.granite);
  box(out, 'granite', [-0.17, 1.15, -0.14], [0.17, 3.47, 0.14], C.granite);
  box(out, 'granite', [-0.15, 3.47, -0.16], [0.15, 4.43, 0.16], C.granite);
  box(out, 'granite', [-0.83, 3.48, -0.17], [0.83, 3.76, 0.17], C.granite);
  ring(out, [16, 28, 48, 72][d]);
}
function fence(out, d) {
  const corners = [
      [-1.76, -1.51],
      [1.76, -1.51],
      [1.76, 1.51],
      [-1.76, 1.51],
    ],
    y0 = 0.46,
    y1 = 1.5;
  for (let e = 0; e < 4; e++) {
    const a = corners[e],
      b = corners[(e + 1) % 4],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = d === 0 ? 7 : Math.round(L / 0.165),
      p = (u, y) => [a[0] + (b[0] - a[0]) * u, y, a[1] + (b[1] - a[1]) * u];
    for (const y of [y0 + 0.13, y1]) line(out, p(0, y), p(1, y), d === 0 ? 0.055 : 0.045);
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      line(out, p(u, y0), p(u, y1), k === 0 || k === n ? 0.075 : d === 0 ? 0.04 : 0.025);
      if (d >= 1) finial(out, ...[p(u, 0)[0], p(u, 0)[2], y1], k === 0 || k === n ? 0.055 : 0.027);
    }
    if (d >= 1)
      for (let k = 0; k < n; k++) {
        const steps = [0, 2, 6, 10][d],
          ym = y1 - 0.19;
        for (let j = 0; j < steps; j++) {
          const u = j / steps,
            v = (j + 1) / steps;
          line(
            out,
            p((k + u) / n, ym + 0.19 * Math.sin(Math.PI * u)),
            p((k + v) / n, ym + 0.19 * Math.sin(Math.PI * v)),
            0.022,
          );
        }
        if (d >= 2) {
          const mid = p((k + 0.5) / n, y0 + 0.15);
          line(
            out,
            [mid[0] - 0.035, mid[1] - 0.06, mid[2]],
            [mid[0] + 0.035, mid[1] + 0.06, mid[2]],
            0.019,
          );
        }
      }
  }
}
function build(out, d) {
  foundation(out, d);
  fence(out, d);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
