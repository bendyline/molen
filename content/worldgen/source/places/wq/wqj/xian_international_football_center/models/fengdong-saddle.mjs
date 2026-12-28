/** Rounded-square roof ring, free concourses and independent seating at Fengdong. */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.32, roughness: 0.62 },
  membrane: {
    localRef: 'palette:#ffffff',
    name: 'cable-net translucent membrane',
    slot: 'roof',
    metallic: 0.08,
    roughness: 0.62,
  },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.62 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  field: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.95 },
  seats: { graph: 'metal_painted', slot: 'wall', metallic: 0.03, roughness: 0.81 },
};
const white = [0.85, 0.86, 0.82],
  silver = [0.79, 0.82, 0.83],
  stone = [0.63, 0.64, 0.58];
const concrete = [0.23, 0.27, 0.29],
  red = [0.56, 0.25, 0.24],
  green = [0.27, 0.46, 0.24];
const tau = 2 * Math.PI;
const tint = (rgb, f) => rgb.map((x) => x * f);
const round = (v) => Math.sign(v) * Math.sqrt(Math.abs(v));
const sq = (a, x, z, y) => [x * round(Math.cos(a)) - 0.38, y, z * round(Math.sin(a)) + 18.5];
const horizontal = (a) => [Math.cos(a), 0, Math.sin(a)];
function surface(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
const roofPoint = (a, r, bias = 0) => {
  const y = 54.0 + 9.9 * Math.cos(a) * Math.cos(a) - 17.7 * r + 2.88 * Math.sin(Math.PI * r) + bias;
  return sq(a, 50 + 74.5 * r, 84 + 64 * r, y);
};
function roof(out, tier) {
  const div = [20, 44, 82][tier],
    rings = [2, 5, 11][tier];
  for (let i = 0; i < div; i++) {
    const a = (i * tau) / div,
      b = ((i + 1) * tau) / div,
      d = horizontal((a + b) / 2);
    for (let j = 0; j < rings; j++) {
      const r = j / rings,
        s = (j + 1) / rings;
      const key = r < 0.37 ? 'membrane' : 'roof';
      const panel = [roofPoint(a, r), roofPoint(b, r), roofPoint(b, s), roofPoint(a, s)];
      surface(out, key, panel, [0, 1, 0], tint(r < 0.37 ? white : silver, 0.957 + 0.019 * (i % 4)));
      if (tier === 2)
        surface(
          out,
          key,
          panel.map(([x, y, z]) => [x, y - 0.84, z]),
          [0, -1, 0],
          tint(silver, 0.95),
        );
      if (j === 0)
        surface(
          out,
          'trim',
          [panel[0], panel[1], roofPoint(b, 0, -1.14), roofPoint(a, 0, -1.14)],
          d.map((x) => -x),
          silver,
        );
      if (j === rings - 1)
        surface(
          out,
          'trim',
          [panel[2], panel[3], roofPoint(a, 1, -1.8), roofPoint(b, 1, -1.8)],
          d,
          white,
        );
      if (tier === 2 && j < 4 && i % 2 === 0) {
        const c = a + (b - a) * 0.09,
          e = c + 0.025 * (b - a);
        surface(
          out,
          'trim',
          [
            roofPoint(c, r, -0.86),
            roofPoint(e, r, -0.86),
            roofPoint(e, s, -0.86),
            roofPoint(c, s, -0.86),
          ],
          [0, -1, 0],
          silver,
        );
      }
    }
  }
}
function concourse(out, tier) {
  const count = [14, 32, 65][tier];
  const walks = [
    [122, 141, -1.5],
    [124, 143, 2.5],
    [120, 138, 4.25],
    [91, 98, 4.25],
  ];
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count,
      b = ((i + 1) * tau) / count,
      d = horizontal((a + b) / 2);
    for (let j = 0; j < walks.length - 1; j++) {
      const [x, z, y] = walks[j],
        [u, v, w] = walks[j + 1];
      surface(
        out,
        'concrete',
        [sq(a, x, z, y), sq(b, x, z, y), sq(b, u, v, w), sq(a, u, v, w)],
        w === y ? [0, 1, 0] : d,
        tint(stone, 1 - 0.021 * (j % 4)),
      );
    }
    for (const [y, r] of [
      [13.8, 1],
      [22.7, 0.92],
    ]) {
      const p = (t, f) => sq(t, 110 * r * f, 128.5 * r * f, y);
      if (tier > 0)
        surface(out, 'concrete', [p(a, 0.83), p(b, 0.83), p(b, 1), p(a, 1)], [0, 1, 0], stone);
      const down = ([x, , z]) => [x, y - 1.2, z];
      surface(out, 'trim', [p(a, 1), p(b, 1), down(p(b, 1)), down(p(a, 1))], d, silver);
    }
  }
  const cols = [14, 40, 64][tier];
  for (let i = 0; i < cols; i++) {
    const a = ((i + 0.17) * tau) / cols;
    const low = sq(a, 112, 132, 4.22);
    const top = roofPoint(a, 0.87, -0.72);
    beam(out, 'concrete', low, top, tier === 0 ? 4.0 : 2.95, tier === 0 ? 3.75 : 2.8, white);
  }
}
function bowl(out, tier) {
  const n = [17, 32, 63][tier],
    rows = [1, 6, 15][tier];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n,
      d = horizontal((a + b) / 2);
    const side = (t) => 18.4 + 18.9 * Math.cos(t) * Math.cos(t);
    const seat = (t, r, y) => sq(t, 37.8 + 63 * r, 58.4 + 51 * r, y);
    surface(
      out,
      'concrete',
      [seat(a, 1, 4.2), seat(b, 1, 4.2), seat(b, 1, side(b) + 3.1), seat(a, 1, side(a) + 3.1)],
      d,
      concrete,
    );
    for (let j = 0; j < rows; j++) {
      const r = j / rows,
        s = (j + 1) / rows;
      const edge1 = seat(a, r, 2.52 + side(a) * s),
        edge2 = seat(b, r, 2.52 + side(b) * s);
      const c = tint(red, 0.87 + 0.077 * (j % 4) + 0.047 * (i % 3));
      surface(
        out,
        'seats',
        [edge1, edge2, seat(b, s, edge2[1]), seat(a, s, edge1[1])],
        [0, 1, 0],
        c,
      );
      if (tier > 0)
        surface(
          out,
          'seats',
          [edge1, edge2, seat(b, r, 2.52 + side(b) * r), seat(a, r, 2.52 + side(a) * r)],
          d.map((x) => -x),
          tint(c, 0.8),
        );
    }
  }
}
function pitch(target, tier) {
  const shift =
    (method) =>
    (slot, ref, points, ...rest) =>
      target[method](
        slot,
        ref,
        points.map(([x, y, z]) => [x - 0.38, y, z + 18.5]),
        ...rest,
      );
  const out = { addQuad: shift('addQuad'), addTriangle: shift('addTriangle') };
  box(out, 'field', [-42, -1.5, -62], [42, 2.31, 62], tint(green, 0.78));
  box(out, 'field', [-34, 2.31, -52.5], [34, 2.45, 52.5], green);
  if (tier === 0) return;
  const mark = (a, b, c, d) => box(out, 'field', [a, 2.45, b], [c, 2.49, d], white);
  mark(-34, -52.5, -33.9, 52.5);
  mark(33.9, -52.5, 34, 52.5);
  mark(-34, -52.5, 34, -52.39);
  mark(-34, 52.39, 34, 52.5);
  mark(-34, -0.058, 34, 0.058);
  for (const sign of [-1, 1]) {
    const near = sign < 0 ? -52.5 : 36.0,
      far = sign < 0 ? -36.0 : 52.5;
    mark(-20.16, near, -20.04, far);
    mark(20.04, near, 20.16, far);
    const z = sign * 36;
    mark(-20.13, z - 0.05, 20.13, z + 0.05);
  }
}
function build(out, tier) {
  concourse(out, tier);
  bowl(out, tier);
  pitch(out, tier);
  roof(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = (out) => build(out, 2);
