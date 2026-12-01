/** Three mapped-center silhouettes over the Centaurus retail podium. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.82 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.39, roughness: 0.57 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.52, roughness: 0.55 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Centaurus pale-blue curtain walls',
    slot: 'window',
    metallic: 0.4,
    roughness: 0.22,
  },
};
const tau = 2 * Math.PI;
const white = [0.84, 0.85, 0.81],
  pale = [0.76, 0.79, 0.78],
  blue = [0.3, 0.47, 0.53];
const silver = [0.57, 0.64, 0.66],
  dark = [0.3, 0.37, 0.39],
  ground = [0.63, 0.65, 0.61];
const tint = (c, f) => c.map((v) => v * f);
const mix = (a, b, f) => a + (b - a) * f;
function face(out, slot, pts, dir, c) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      c,
    );
  else quad(out, slot, p, normalFor(...p.slice(0, 3)), c);
}
function tower(out, x, z, height, west, tier) {
  const segments = [12, 24, 52][tier],
    rows = [4, 11, 26][tier];
  const at = (angle, t, outer = 0) => {
    const u = Math.cos(angle),
      v = Math.sin(angle),
      bulge = Math.sin(t * Math.PI);
    const rx = (west ? 16.2 : 16.9) + 2.7 * bulge - 2.1 * t,
      rz = 14.8 + 1.6 * bulge - 2.9 * t;
    const px = Math.sign(u) * Math.pow(Math.abs(u), 0.79);
    const pz = Math.sign(v) * Math.pow(Math.abs(v), 0.76);
    return [
      x + (rx + outer) * px + (west ? -3.3 : 2.7) * bulge,
      19 + (height - 19) * t,
      z + (rz + outer) * pz + 1.6 * t,
    ];
  };
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments,
      c = (a + b) / 2;
    const dir = [Math.cos(c), 0, Math.sin(c)];
    for (let j = 0; j < rows; j++) {
      const u = j / rows,
        v = (j + 1) / rows;
      const color = tint(blue, 0.87 + 0.029 * ((i * 2 + j * 7) % 11));
      const paleEdge = (i === 0 && tier === 0) || (i === Math.floor(segments / 2) && tier === 0);
      face(
        out,
        paleEdge ? 'wall' : 'glass',
        [at(a, u), at(b, u), at(b, v), at(a, v)],
        dir,
        paleEdge ? pale : color,
      );
      if (tier === 2 && j % 4 === 0 && i % 2 === 0) {
        face(
          out,
          'frame',
          [at(a, v - 0.0023, 0.032), at(b, v - 0.0023, 0.032), at(b, v, 0.032), at(a, v, 0.032)],
          dir,
          silver,
        );
      }
    }
    face(out, 'roof', [at(a, 1), at(b, 1), [x, height, z + 1.6]], [0, 1, 0], silver);
    if (tier > 0) {
      const angular = (b - a) * 0.08;
      const fin = i % Math.floor(segments / 4) === 0;
      if (fin || (tier === 2 && i % 3 === 0)) {
        for (let j = 0; j < rows; j++) {
          const u = j / rows,
            v = (j + 1) / rows;
          const w = fin ? 0.022 : angular;
          face(
            out,
            fin ? 'wall' : 'frame',
            [at(a - w, u, 0.056), at(a + w, u, 0.056), at(a + w, v, 0.056), at(a - w, v, 0.056)],
            dir,
            fin ? white : dark,
          );
        }
      }
    }
  }
  box(out, 'roof', [x - 8.2, height - 1.31, z - 7.9], [x + 8.6, height - 0.25, z + 7.5], dark);
}
function podium(out, tier) {
  const segments = [17, 38, 68][tier];
  const strips = [1, 5, 7][tier];
  const pav = (t, s, y, outer = 0) => {
    const x = mix(-96.7, 69.7, t);
    const f = Math.sin(Math.PI * t);
    const wave = 3.55 * Math.sin((t * 2.8 + 0.12) * Math.PI);
    const z = s > 0 ? 24.9 + 15.8 * f + 2.4 * Math.sin(t * 2 * Math.PI) : -29.6 - 7.4 * f;
    return [
      x,
      y + wave * Math.pow(Math.min(1, Math.max(0, y / 23)), 3) * (s > 0 ? 1 : 0.35),
      z + s * outer,
    ];
  };
  for (let i = 0; i < segments; i++) {
    const a = i / segments,
      b = (i + 1) / segments;
    for (const s of [-1, 1]) {
      const dir = [0, 0, s];
      const p = (f, y, extra = 0) => pav(f, s, y, extra);
      face(
        out,
        'base',
        [p(a, 0, 3.4), p(b, 0, 3.4), p(b, 1.11, 3.4), p(a, 1.11, 3.4)],
        dir,
        ground,
      );
      face(
        out,
        'base',
        [p(a, 1.11), p(b, 1.11), p(b, 1.11, 3.4), p(a, 1.11, 3.4)],
        [0, 1, 0],
        pale,
      );
      for (let j = 0; j < strips; j++) {
        const low = mix(1.12, 20.9, j / strips),
          high = mix(1.12, 20.9, (j + 1) / strips);
        face(
          out,
          'glass',
          [p(a, low), p(b, low), p(b, high), p(a, high)],
          dir,
          tint(blue, 0.79 + 0.035 * ((i * 2 + j) % 11)),
        );
      }
      face(
        out,
        'roof',
        [p(a, 20.97, 2), p(b, 20.97, 2), p(b, 23.0, 2.7), p(a, 23.0, 2.7)],
        dir,
        white,
      );
      if (s > 0)
        face(
          out,
          'roof',
          [p(a, 12.31, 0.3), p(b, 12.31, 0.3), p(b, 12.03, 4.38), p(a, 12.03, 4.38)],
          [0, 1, 0],
          white,
        );
      if (tier > 0 && i % 2 === 0) {
        face(
          out,
          'frame',
          [
            p(a + 0.0005, 1.44, 0.07),
            p(a + 0.0018, 1.44, 0.07),
            p(a + 0.0018, 21.3, 0.07),
            p(a + 0.0005, 21.3, 0.07),
          ],
          dir,
          silver,
        );
      }
    }
    const z0 = pav(a, -1, 22.95, 2.7),
      z1 = pav(b, -1, 22.95, 2.7),
      z2 = pav(b, 1, 22.95, 2.7),
      z3 = pav(a, 1, 22.95, 2.7);
    face(out, 'roof', [z0, z1, z2], [0, 1, 0], pale);
    face(out, 'roof', [z0, z2, z3], [0, 1, 0], pale);
  }
  for (const u of [0, 1]) {
    const x = pav(u, 1, 0)[0],
      s = u === 1 ? 1 : -1;
    face(
      out,
      'wall',
      [pav(u, -1, 0), pav(u, 1, 0), pav(u, 1, 23), pav(u, -1, 23)],
      [s, 0, 0],
      pale,
    );
    if (tier > 0) {
      box(out, 'glass', [x - 0.1, 3.48, -17.3], [x + 0.1, 17.82, 15.9], dark);
    }
  }
  box(out, 'base', [-29, 0, 35.2], [14, 0.65, 49.81], ground);
  box(out, 'roof', [-26.1, 4.87, 34.6], [11.5, 5.44, 48.33], white);
  for (const x of [-23.8, -6.3, 8.9])
    box(out, 'wall', [x - 0.26, 0.65, 47.07], [x + 0.26, 4.91, 47.61], pale);
}
function build(out, tier) {
  podium(out, tier);
  tower(out, -72.1, -6.1, 110, true, tier);
  tower(out, -15.7, -4.7, 108.7, false, tier);
  tower(out, 38.2, -6.2, 109.4, false, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
