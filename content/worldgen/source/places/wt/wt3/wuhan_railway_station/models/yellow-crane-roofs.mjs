/** Wuhan Station's high arched hall and repeated crane-wing platform roofs. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  shell: { graph: 'metal_painted', slot: 'roof', metallic: 0.35, roughness: 0.57 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.24, roughness: 0.62 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.89 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Wuhan blue structural glazing',
    slot: 'window',
    metallic: 0.23,
    roughness: 0.27,
  },
};
const pearl = [0.8, 0.82, 0.8],
  gray = [0.48, 0.53, 0.52],
  concrete = [0.57, 0.58, 0.54];
const glazing = [0.17, 0.3, 0.37],
  trim = [0.38, 0.43, 0.44],
  rail = [0.38, 0.4, 0.37];
const tint = (rgb, f) => rgb.map((x) => x * f);
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
const arch = (t, z) => [58 * t, 58 - 34.2 * t * t - 2.4 * (z / 76) * (z / 76), z];
const drop = ([x, y, z], t) => [x, y - t, z];

function central(out, tier) {
  const nx = [8, 18, 38][tier],
    nz = [4, 10, 28][tier];
  for (let i = 0; i < nx; i++) {
    const a = -1 + (2 * i) / nx,
      b = -1 + (2 * (i + 1)) / nx;
    for (let j = 0; j < nz; j++) {
      const z = -76 + (152 * j) / nz,
        next = -76 + (152 * (j + 1)) / nz;
      const [p, q, r, s] = [arch(a, z), arch(b, z), arch(b, next), arch(a, next)];
      surface(out, 'shell', [p, q, r, s], [0, 1, 0], tint(pearl, 0.96 + 0.01 * (j % 5)));
      if (tier > 0)
        surface(
          out,
          'shell',
          [p, q, r, s].map((v) => drop(v, 1.24)),
          [0, -1, 0],
          tint(gray, 1.07),
        );
      if (j === 0) surface(out, 'trim', [p, q, drop(q, 1.24), drop(p, 1.24)], [0, 0, -1], gray);
      if (j === nz - 1) surface(out, 'trim', [s, r, drop(r, 1.24), drop(s, 1.24)], [0, 0, 1], gray);
      if (i === 0) surface(out, 'trim', [p, s, drop(s, 1.24), drop(p, 1.24)], [-1, 0, 0], gray);
      if (i === nx - 1) surface(out, 'trim', [q, r, drop(r, 1.24), drop(q, 1.24)], [1, 0, 0], gray);
    }
  }
  for (const z of [-73.3, 73.3]) {
    const s = Math.sign(z);
    const glassEnd = (t) => drop(arch(t, z), 1.48);
    for (let i = 0; i < nx; i++) {
      const a = -1 + (2 * i) / nx,
        b = -1 + (2 * (i + 1)) / nx;
      const [p, q] = [glassEnd(a), glassEnd(b)];
      const low = ([x, , w], y) => [x, y, w];
      const y = 13.3;
      surface(
        out,
        'glass',
        [low(p, y), low(q, y), q, p],
        [0, 0, s],
        tint(glazing, 0.86 + 0.043 * (i % 6)),
      );
      if (tier === 0) continue;
      const x = p[0];
      const zz = z + s * 0.12;
      const face = (a, b, c, d) =>
        surface(
          out,
          'trim',
          [
            [a, c, zz],
            [b, c, zz],
            [b, d, zz],
            [a, d, zz],
          ],
          [0, 0, s],
          trim,
        );
      face(x - 0.15, x + 0.15, y, Math.min(p[1], q[1]));
      for (const h of [19, 27, 35, 43, 51]) {
        if (h > Math.min(p[1], q[1]) - 0.6) break;
        face(p[0], q[0], h, h + 0.16);
      }
    }
  }
}
function wing(out, sign, index, tier) {
  const start = 53.5 + 36.0 * index,
    height = 39.2 - 4.8 * index;
  const depth = 121.5 - 5.0 * index;
  const nx = [2, 5, 10][tier],
    nz = [4, 11, 21][tier];
  const at = (u, v) => {
    const taper = 1 - 0.12 * v * v;
    const x = sign * (start + 38.9 * u * taper + 5.0 * v * v + 0.32 * index);
    const z = depth * v + 4.9 * u * Math.sin(v * Math.PI);
    const lift =
      (height - 10.9) *
      Math.sin(Math.PI * (0.26 + 0.68 * u)) *
      (0.91 + 0.09 * Math.cos((v * Math.PI) / 2));
    return [x, 10.4 + lift + 3.9 * v * v, z];
  };
  for (let i = 0; i < nx; i++) {
    const a = i / nx,
      b = (i + 1) / nx;
    for (let j = 0; j < nz; j++) {
      const v = -1 + (2 * j) / nz,
        w = -1 + (2 * (j + 1)) / nz;
      const [p, q, r, s] = [at(a, v), at(b, v), at(b, w), at(a, w)];
      surface(
        out,
        'shell',
        [p, q, r, s],
        [0, 1, 0],
        tint(pearl, 0.915 + 0.027 * (i % 4) + (index % 2) * 0.031),
      );
      if (tier === 2)
        surface(
          out,
          'shell',
          [p, q, r, s].map((x) => drop(x, 0.82)),
          [0, -1, 0],
          gray,
        );
      if (i === 0) surface(out, 'trim', [p, s, drop(s, 1.1), drop(p, 1.1)], [-sign, 0, 0], trim);
      if (i === nx - 1)
        surface(out, 'trim', [q, r, drop(r, 1.1), drop(q, 1.1)], [sign, 0, 0], trim);
      if (j === 0) surface(out, 'trim', [p, q, drop(q, 1.15), drop(p, 1.15)], [0, 0, -1], trim);
      if (j === nz - 1) surface(out, 'trim', [s, r, drop(r, 1.15), drop(s, 1.15)], [0, 0, 1], trim);
    }
  }
  if (tier === 0) return;
  for (const u of [0.17, 0.8]) {
    for (const v of tier === 2 ? [-0.76, -0.37, 0, 0.37, 0.76] : [-0.63, 0, 0.63]) {
      const p = at(u, v);
      beam(out, 'trim', [p[0] - 0.7 * sign, 4.9, p[2]], [p[0], p[1] - 0.8, p[2]], 1.18, 1.17, gray);
    }
  }
}
function foundations(out, tier) {
  box(out, 'base', [-212, 0, -109], [212, 4.55, 109], concrete);
  box(out, 'wall', [-58.7, 4.55, -80], [58.7, 13.35, 80], tint(concrete, 1.04));
  box(out, 'base', [-69.8, 10.3, 76], [69.8, 11.64, 102], concrete);
  box(out, 'base', [-69.8, 10.3, -102], [69.8, 11.64, -76], concrete);
  if (tier > 0)
    for (const z of [-91, 91])
      for (const x of [-54, -26, 0, 26, 54]) {
        box(out, 'base', [x - 1.25, 0, z - 1.25], [x + 1.25, 10.3, z + 1.25], concrete);
      }
  for (const z of tier === 0
    ? [-77, -34, 10, 54]
    : [-86, -68, -50, -32, -14, 4, 22, 40, 58, 76, 94]) {
    box(out, 'base', [-212.1, 4.55, z - 1.43], [212.1, 5.78, z + 1.43], tint(concrete, 1.03));
    if (tier === 2) {
      for (const offset of [-3.15, 3.15]) {
        box(out, 'trim', [-212, 4.55, z + offset - 0.26], [212, 4.78, z + offset + 0.26], rail);
      }
    }
  }
}
function build(out, tier) {
  foundations(out, tier);
  central(out, tier);
  for (const sign of [-1, 1]) for (let i = 0; i < 4; i++) wing(out, sign, i, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
