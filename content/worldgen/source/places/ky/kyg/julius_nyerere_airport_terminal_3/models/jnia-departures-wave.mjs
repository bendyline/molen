/** The completed Terminal 3 envelope and shaded public curb at JNIA. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.35, roughness: 0.59 },
  edge: { graph: 'metal_painted', slot: 'trim', metallic: 0.34, roughness: 0.61 },
  grade: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  cladding: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'terminal facade insulated glazing',
    slot: 'window',
    metallic: 0.22,
    roughness: 0.29,
  },
};
const pearl = [0.79, 0.81, 0.78],
  silver = [0.59, 0.63, 0.61],
  dark = [0.3, 0.36, 0.38];
const gray = [0.53, 0.55, 0.52],
  tan = [0.64, 0.61, 0.55],
  blue = [0.17, 0.28, 0.34],
  walk = [0.62, 0.63, 0.58];
const tint = (rgb, f) => rgb.map((v) => v * f);
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((v, c, i) => v + c * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
const roofPoint = (t, s) => {
  const eave =
    21.8 + 3.1 * Math.cos((t + 0.16) * 0.81 * Math.PI) + 1.55 * Math.sin(2.4 * Math.PI * t);
  const bow = 0.516 + 0.48 * Math.cos((s * Math.PI) / 2);
  const lift = 7.4 * (1 - t * t) * bow + 3.9 * (1 - s * s);
  const sweep = 2.5 * Math.cos(Math.PI * t) + 1.1 * Math.sin(2 * Math.PI * t);
  return [206 * t + 3.9 * Math.abs(s), eave + lift, 52.3 * s + sweep];
};
const down = ([x, y, z], h) => [x, y - h, z];

function roof(out, tier) {
  const nx = [13, 26, 58][tier],
    ns = [4, 9, 20][tier];
  for (let i = 0; i < nx; i++) {
    const a = -1 + (2 * i) / nx,
      b = -1 + (2 * (i + 1)) / nx;
    for (let j = 0; j < ns; j++) {
      const v = -1 + (2 * j) / ns,
        w = -1 + (2 * (j + 1)) / ns;
      const p = roofPoint(a, v),
        q = roofPoint(b, v),
        r = roofPoint(b, w),
        s = roofPoint(a, w);
      surface(out, 'roof', [p, q, r, s], [0, 1, 0], tint(pearl, 0.98 + 0.008 * (i % 5)));
      if (tier === 2)
        surface(
          out,
          'roof',
          [p, q, r, s].map((x) => down(x, 1.27)),
          [0, -1, 0],
          tint(silver, 0.95),
        );
      if (j === 0) surface(out, 'edge', [p, q, down(q, 1.27), down(p, 1.27)], [0, 0, -1], silver);
      if (j === ns - 1)
        surface(out, 'edge', [s, r, down(r, 1.27), down(s, 1.27)], [0, 0, 1], silver);
      if (i === 0) surface(out, 'edge', [p, s, down(s, 1.27), down(p, 1.27)], [-1, 0, 0], silver);
      if (i === nx - 1)
        surface(out, 'edge', [q, r, down(r, 1.27), down(q, 1.27)], [1, 0, 0], silver);
    }
    if (tier === 0) continue;
    for (const v of [-0.44, 0.34]) {
      const p = roofPoint(a, v),
        q = roofPoint(b, v),
        r = roofPoint(b, v + 0.03),
        s = roofPoint(a, v + 0.03);
      const light = [p, q, r, s].map(([x, y, z]) => [x, y + 0.084, z]);
      surface(out, 'glass', light, [0, 1, 0], tint(blue, 1.18));
    }
  }
}
function frontage(out, tier) {
  const nx = [10, 31, 64][tier];
  for (const side of [-1, 1]) {
    const frame = (t, r) => {
      const [x, y, z] = roofPoint(t, 0.844 * side);
      return [x, 2.26 + (y - 3.74) * r, z];
    };
    for (let i = 0; i < nx; i++) {
      const a = -0.974 + (1.948 * i) / nx,
        b = -0.974 + (1.948 * (i + 1)) / nx;
      const [p, q, r, s] = [frame(a, 0), frame(b, 0), frame(b, 1), frame(a, 1)];
      const dir = [0, 0, side];
      surface(out, 'glass', [p, q, r, s], dir, tint(blue, 0.83 + 0.054 * (i % 5)));
      if (tier === 0) continue;
      for (const f of [0.18, 0.54, 0.86]) {
        const pop = ([x, y, z]) => [x, y, z + 0.075 * side];
        surface(
          out,
          'edge',
          [frame(a, f), frame(b, f), frame(b, f + 0.012), frame(a, f + 0.012)].map(pop),
          dir,
          dark,
        );
      }
      const u = a + 0.073 * (b - a),
        v = a + 0.108 * (b - a);
      const pop = ([x, y, z]) => [x, y, z + 0.11 * side];
      surface(
        out,
        'edge',
        [frame(u, 0), frame(v, 0), frame(v, 1), frame(u, 1)].map(pop),
        dir,
        tint(dark, 1.12),
      );
    }
  }
}
function canopy(out, tier) {
  const div = [6, 18, 38][tier];
  const height = (x) => 10.8 + 3.24 * (1 - (x * x) / (162 * 162));
  const at = (x, z) => [x, height(x) + (z - 45) * 0.037, z + Math.cos(x / 39) * 0.89];
  for (let i = 0; i < div; i++) {
    const a = -164 + (328 * i) / div,
      b = -164 + (328 * (i + 1)) / div;
    const p = [at(a, 43), at(b, 43), at(b, 67), at(a, 67)];
    surface(out, 'roof', p, [0, 1, 0], tint(pearl, 0.95 + 0.017 * (i % 4)));
    if (tier > 0)
      surface(
        out,
        'roof',
        p.map((x) => down(x, 0.63)),
        [0, -1, 0],
        tint(silver, 0.87),
      );
    surface(out, 'edge', [p[2], p[3], down(p[3], 0.68), down(p[2], 0.68)], [0, 0, 1], silver);
  }
  const posts = [6, 12, 19][tier];
  for (let i = 0; i < posts; i++) {
    const x = -157 + (312 * i) / (posts - 1),
      z = 64.5 + 0.89 * Math.cos(x / 39);
    box(
      out,
      'edge',
      [x - 0.46, 0.54, z - 0.41],
      [x + 0.46, height(x) + 0.46, z + 0.41],
      tint(dark, 1.22),
    );
  }
}
function foundations(out, tier) {
  box(out, 'grade', [-204, 0, -50], [202, 2.34, 51.2], gray);
  box(out, 'cladding', [-202, 2.2, -44.2], [-198.9, 19.2, 43.1], tan);
  box(out, 'cladding', [200.8, 2.2, -44.2], [205.4, 18.2, 43.2], tan);
  box(out, 'grade', [-209, 0, 48.9], [210, 0.58, 71.5], walk);
  box(out, 'grade', [-176, 0, -62], [177, 0.67, -49.8], gray);
  if (tier === 0) return;
  for (const x of [-166, -137, -96, -56, -19, 25, 66, 104, 143, 169]) {
    box(out, 'cladding', [x - 3.0, 1.3, -50], [x + 3.0, 8.6, -43.3], tint(tan, 0.97));
    box(out, 'grade', [x - 4.12, 7.56, -57], [x + 4.12, 8.34, -48], silver);
  }
}
function build(out, tier) {
  foundations(out, tier);
  frontage(out, tier);
  roof(out, tier);
  canopy(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
