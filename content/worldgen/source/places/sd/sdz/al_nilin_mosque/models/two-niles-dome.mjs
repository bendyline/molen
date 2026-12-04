/** Al-Nilin's aluminum geometric dome, circular hall and single minaret. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  concrete: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.83 },
  aluminium: { graph: 'metal_painted', slot: 'roof', metallic: 0.42, roughness: 0.57 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.36, roughness: 0.62 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'screened hall windows',
    slot: 'window',
    metallic: 0.14,
    roughness: 0.29,
  },
};
const white = [0.8, 0.81, 0.76],
  cream = [0.74, 0.7, 0.6],
  gray = [0.56, 0.6, 0.58];
const silver = [0.73, 0.77, 0.75],
  glass = [0.25, 0.35, 0.37],
  dark = [0.44, 0.46, 0.42];
const tau = 2 * Math.PI;
const ring = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
const tint = (rgb, f) => rgb.map((v) => v * f);
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((v, c, i) => v + c * dir[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function dome(out, tier) {
  const segments = [16, 36, 72][tier],
    intervals = [7, 11, 19][tier];
  const point = (q, j) => {
    const e = (j * Math.PI) / (2 * intervals);
    return ring(
      ((q + 0.5 * (j % 2)) * tau) / segments,
      22.6 * Math.cos(e),
      8.45 + 22.6 * Math.sin(e),
    );
  };
  const top = [0, 31.05, 0];
  for (let i = 0; i < segments; i++) {
    const m = ((i + 0.5) * tau) / segments,
      c0 = [Math.cos(m), 0.72, Math.sin(m)];
    for (let j = 0; j < intervals - 1; j++) {
      const a = point(i, j),
        b = point(i + 1, j),
        c = point(i + 1, j + 1),
        d = point(i, j + 1);
      const faces =
        j % 2 === 0
          ? [
              [a, b, d],
              [b, c, d],
            ]
          : [
              [a, b, c],
              [a, c, d],
            ];
      const shade = tint(silver, 0.905 + 0.027 * ((i + 3 * j) % 5));
      surface(out, 'aluminium', faces[0], c0, shade);
      surface(out, 'aluminium', faces[1], c0, tint(shade, 1.03));
      if (tier === 2 && i % 4 === 0 && j % 2 === 1) {
        const [u, v] = faces[0];
        const bias = ([x, y, z]) => [1.002 * x, 8.45 + (y - 8.45) * 1.002, 1.002 * z];
        tube(out, 'trim', bias(u), bias(v), 0.039, gray, 3);
      }
    }
    const a = point(i, intervals - 1),
      b = point(i + 1, intervals - 1);
    surface(out, 'aluminium', [a, b, top], [0, 1, 0], silver);
  }
}
function drum(out, tier) {
  const n = [20, 38, 68][tier];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n,
      c = (a + b) / 2;
    const d = [Math.cos(c), 0, Math.sin(c)];
    const base = (t) => ring(t, 25.6, 0),
      r = (t) => ring(t, 25.6, 1.9),
      f = (t) => ring(t, 24, 2.4);
    const end = (t) => ring(t, 23.0, 8.45),
      shallow = (t) => ring(t, 23.2, 3.45);
    surface(out, 'base', [base(a), base(b), r(b), r(a)], d, cream);
    surface(out, 'base', [r(a), r(b), f(b), f(a)], [0, 1, 0], tint(cream, 0.95));
    surface(out, 'concrete', [f(a), f(b), shallow(b), shallow(a)], d, white);
    surface(
      out,
      'glass',
      [shallow(a), shallow(b), end(b), end(a)],
      d,
      tint(glass, 0.86 + 0.038 * (i % 6)),
    );
    if (tier === 0) continue;
    const t = a + 0.08 * (b - a),
      u = a + 0.25 * (b - a);
    surface(
      out,
      'concrete',
      [ring(t, 23.27, 3.4), ring(u, 23.27, 3.4), ring(u, 23.08, 8.43), ring(t, 23.08, 8.43)],
      d,
      white,
    );
    surface(
      out,
      'trim',
      [ring(a, 23.35, 7.88), ring(b, 23.35, 7.88), ring(b, 23.32, 8.45), ring(a, 23.32, 8.45)],
      d,
      silver,
    );
  }
  box(out, 'base', [-8.6, 0, 22], [8.6, 1.25, 28.2], cream);
  box(out, 'base', [-7.8, 1.25, 21.8], [7.8, 2.4, 26], tint(cream, 1.04));
  box(out, 'concrete', [-6.1, 7.55, 21], [6.1, 8.25, 26.1], white);
  if (tier > 0)
    for (const x of [-5.5, 5.5])
      box(out, 'concrete', [x - 0.22, 2.4, 24.5], [x + 0.22, 7.55, 24.93], white);
}
function minaret(out, tier) {
  const x = -34,
    z = -4.8;
  box(out, 'base', [x - 3.3, 0, z - 3.25], [x + 3.3, 1.36, z + 3.25], cream);
  const path = [
    [1.35, 2.31, 2.31, 'concrete', cream],
    [5.42, 2.18, 2.18, 'concrete', white],
    [26.75, 1.46, 1.46, 'concrete', white],
    [28.35, 1.48, 1.48, 'concrete', white],
    [28.91, 2.03, 2.03, 'concrete', cream],
    [29.63, 2.06, 2.06, 'concrete', white],
    [30.17, 1.16, 1.16, 'trim', gray],
    [36.0, 0.94, 0.94, 'concrete', white],
    [37.0, 1.43, 1.43, 'concrete', white],
    [38.4, 1.25, 1.25, 'aluminium', silver],
    [40.5, 0.54, 0.54, 'aluminium', silver],
    [41.8, 0.08, 0.08, 'aluminium', silver],
  ];
  profile(out, path, [8, 14, 28][tier], [x, z]);
  if (tier > 0) tube(out, 'trim', [x, 41.55, z], [x, 43.3, z], 0.093, dark, 5);
}
function build(out, tier) {
  drum(out, tier);
  dome(out, tier);
  minaret(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
