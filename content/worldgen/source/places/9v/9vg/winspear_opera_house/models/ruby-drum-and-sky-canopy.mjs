/** Winspear's ruby auditorium, low glazed lobby and four-sided open canopy. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  drum: {
    localRef: 'palette:#ffffff',
    name: 'ruby laminated auditorium panels',
    slot: 'wall',
    metallic: 0.16,
    roughness: 0.3,
  },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'Sammons Park lobby glass',
    slot: 'window',
    metallic: 0.22,
    roughness: 0.23,
  },
  steel: { graph: 'metal_painted', slot: 'trim', metallic: 0.31, roughness: 0.58 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.21, roughness: 0.67 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
};
const ruby = [0.67, 0.12, 0.12],
  burgundy = [0.49, 0.13, 0.13],
  steel = [0.66, 0.69, 0.66];
const glass = [0.18, 0.33, 0.39],
  concrete = [0.54, 0.56, 0.52],
  pearl = [0.8, 0.8, 0.76],
  roof = [0.4, 0.43, 0.41];
const tau = 2 * Math.PI;
const tint = (v, f) => v.map((x) => x * f);
const drumX = -6.8,
  drumZ = -5.7,
  rx = 24.5,
  rz = 23.7;
const rim = (a, y, xr = rx, zr = rz) => [drumX + xr * Math.cos(a), y, drumZ + zr * Math.sin(a)];
function surface(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? pts : [...pts].reverse();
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
function auditorium(out, tier) {
  const n = [17, 43, 86][tier],
    layers = tier === 0 ? [5.8, 17.1, 29.8] : [5.8, 8.8, 13.6, 17.1, 20.75, 25.27, 29.8];
  const center = [drumX, 29.35, drumZ];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n,
      t = (a + b) / 2,
      d = [Math.cos(t), 0, Math.sin(t)];
    for (let j = 0; j < layers.length - 1; j++) {
      const y = layers[j],
        h = layers[j + 1];
      const lo = y < 18 ? 0 : 0.31,
        hi = h < 18 ? 0 : 0.31;
      const p = [
        rim(a, y, rx - lo, rz - lo),
        rim(b, y, rx - lo, rz - lo),
        rim(b, h, rx - hi, rz - hi),
        rim(a, h, rx - hi, rz - hi),
      ];
      surface(out, 'drum', p, d, tint(ruby, 0.93 + 0.041 * (i % 5) + 0.018 * (j % 3)));
      if (tier > 0) {
        const v = a + 0.068 * (b - a),
          w = a + 0.121 * (b - a),
          rp = rx + 0.042 - hi,
          zp = rz + 0.042 - hi;
        surface(
          out,
          'drum',
          [rim(v, y, rp, zp), rim(w, y, rp, zp), rim(w, h, rp, zp), rim(v, h, rp, zp)],
          d,
          burgundy,
        );
      }
    }
    const p = rim(a, 29.8, rx - 0.31, rz - 0.31),
      q = rim(b, 29.8, rx - 0.31, rz - 0.31);
    surface(out, 'roof', [p, q, center], [0, 1, 0], roof);
  }
}
function shade(out, tier) {
  const xs = [-67.5, 65.2],
    zs = [-61, 62.3],
    y = 20.8;
  function crossbar(x0, x1, z, width, depth) {
    box(out, 'steel', [x0, y - depth, z - width * 0.5], [x1, y + 0.02, z + width * 0.5], steel);
  }
  function louver(z0, z1, x, width, depth) {
    box(
      out,
      'steel',
      [x - width * 0.5, y - depth, z0],
      [x + width * 0.5, y + 0.02, z1],
      tint(pearl, 0.9),
    );
  }
  const n = [10, 36, 71][tier],
    p = [6, 13, 21][tier];
  for (let i = 0; i < n; i++) {
    const x = xs[0] + ((xs[1] - xs[0]) * i) / (n - 1);
    const f = (x - drumX) / (rx + 0.28);
    if (Math.abs(f) >= 1) {
      louver(zs[0], zs[1], x, 0.24, 0.78);
      continue;
    }
    const cut = (rz + 0.28) * Math.sqrt(1 - f * f);
    louver(zs[0], drumZ - cut, x, 0.24, 0.78);
    louver(drumZ + cut, zs[1], x, 0.24, 0.78);
  }
  for (let i = 0; i < p; i++) {
    const z = zs[0] + ((zs[1] - zs[0]) * i) / (p - 1);
    const f = (z - drumZ) / (rz + 0.61),
      w = tier === 0 ? 0.38 : 0.28;
    if (Math.abs(f) >= 1) {
      crossbar(xs[0], xs[1], z, w, 0.93);
      continue;
    }
    const cut = (rx + 0.61) * Math.sqrt(1 - f * f);
    crossbar(xs[0], drumX - cut, z, w, 0.93);
    crossbar(drumX + cut, xs[1], z, w, 0.93);
  }
  const supports = [
    [-64, 56],
    [-64, -48],
    [62, -48],
    [62, 56],
    [-37, 56],
    [36, 56],
    [-46, -48],
    [43, -48],
    [62, 7],
    [-64, 7],
    [10, 56],
  ];
  for (const [x, z] of tier === 0 ? supports.slice(0, 7) : supports) {
    box(out, 'steel', [x - 0.31, 0, z - 0.37], [x + 0.31, 20.21, z + 0.37], steel);
  }
}
function lobby(out, tier) {
  box(out, 'base', [-39.6, 0, -39.4], [41.5, 1.07, 42.5], concrete);
  box(out, 'glazing', [-32.6, 1.07, -34.12], [35.6, 18.288, 34.8], glass);
  box(out, 'steel', [-33.8, 17.91, -34.6], [36.8, 18.34, 35.2], steel);
  box(out, 'glazing', [28.5, 1.1, -38.5], [42.2, 14.3, 17.7], tint(glass, 0.88));
  if (tier === 0) return;
  for (let i = 0; i < 17; i++) {
    const x = -31.7 + (66.1 * i) / 16;
    box(out, 'steel', [x - 0.076, 1.13, 34.75], [x + 0.076, 18.19, 34.93], steel);
  }
  box(out, 'steel', [-32.57, 6.17, 34.76], [35.57, 6.31, 34.97], steel);
  box(out, 'steel', [-32.57, 12.34, 34.76], [35.57, 12.47, 34.97], steel);
}
function build(out, tier) {
  lobby(out, tier);
  auditorium(out, tier);
  shade(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
