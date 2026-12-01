/** Four stiffened mast towers support Hard Rock Stadium’s open 2016 shade canopy. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.82, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.68, metallic: 0.03 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.39, metallic: 0.24 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.29, metallic: 0.11 },
  turf: { localRef: 'palette:#effff2', slot: 'foundation', roughness: 0.83, metallic: 0 },
};
const palette = {
  white: [0.803, 0.816, 0.786],
  roof: [0.637, 0.687, 0.709],
  edge: [0.599, 0.62, 0.602],
  concrete: [0.571, 0.595, 0.579],
  foot: [0.436, 0.459, 0.437],
  dark: [0.267, 0.328, 0.332],
  glass: [0.166, 0.341, 0.399],
  etfe: [0.575, 0.689, 0.73],
  turf: [0.197, 0.397, 0.17],
  seat: [0.139, 0.407, 0.425],
  orange: [0.65, 0.347, 0.166],
  line: [0.868, 0.875, 0.822],
};
const canopyY = 157 * 0.3048,
  spire = 357 * 0.3048;
const tint = (rgb, m) => rgb.map((v) => v * m);
const face = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);

function roundRing(x, z, y, r, steps) {
  const corners = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  return corners.flatMap(([xs, zs], i) =>
    Array.from({ length: steps + 1 }, (_, j) => {
      const angle = Math.PI * 0.5 * (2 - i - j / steps);
      return [xs * (x - r) + r * Math.cos(angle), y, zs * (z - r) + r * Math.sin(angle)];
    }),
  );
}

function band(out, slot, bottom, top, c) {
  for (let i = 0; i < bottom.length; i++) {
    const j = (i + 1) % bottom.length;
    face(out, slot, [bottom[i], bottom[j], top[j], top[i]], c);
  }
}

function shell(out, tier) {
  const resolution = tier === 'master' ? 7 : tier === 'district' ? 4 : 1;
  const layers = [
    [101, 83, 0, 17],
    [105.5, 87.4, 8.9, 18.9],
    [108.9, 90.6, 14.9, 20],
    [111.9, 95.1, 22.5, 20.5],
    [114.9, 97.3, 31.6, 21.3],
    [115.8, 99.1, 40.1, 22.3],
  ];
  const rings = layers.map(([x, z, y, r]) => roundRing(x, z, y, r, resolution));
  for (let i = 1; i < rings.length; i++) {
    band(
      out,
      i === 2 || i === 4 ? 'glazing' : 'concrete',
      rings[i - 1],
      rings[i],
      i === 2 || i === 4 ? palette.glass : tint(palette.concrete, 0.93 + i * 0.024),
    );
  }
  for (let i = 1; i < layers.length; i++) {
    const [x, z, y, r] = layers[i];
    const a = roundRing(x + 0.3, z + 0.3, y - 0.62, r, resolution),
      b = roundRing(x + 0.4, z + 0.4, y + 0.46, r, resolution);
    band(out, 'concrete', a, b, tint(palette.white, 0.9 + i * 0.019));
  }
  if (tier === 'skyline') return;
  for (const s of [-1, 1]) {
    for (const z of [-64, -41, -17, 7, 30, 54, 75]) {
      box(
        out,
        'concrete',
        [s * 103 - 1.36, 0, z - 1.2],
        [s * 103 + 1.36, 8.85, z + 1.2],
        tint(palette.concrete, 0.91),
      );
    }
  }
  for (const side of [-1, 1]) {
    const n = tier === 'master' ? 45 : 24;
    for (let i = 0; i < n; i++) {
      const x = -91 + (182 * i) / n;
      for (const [z, y0, y1] of [
        [side * 88.0, 9.12, 14.59],
        [side * 96.7, 22.96, 30.77],
      ]) {
        const x0 = x - 0.11,
          x1 = x + 0.11;
        const p = [
          [x0, y0, z - side * 0.55],
          [x1, y0, z - side * 0.55],
          [x1, y1, z + side * 0.23],
          [x0, y1, z + side * 0.23],
        ];
        face(out, 'metal', side === 1 ? p : p.reverse(), tint(palette.edge, 0.74 + (i % 3) * 0.11));
      }
    }
  }
}

function roof(out, tier) {
  const count = tier === 'master' ? 10 : tier === 'district' ? 6 : 3;
  const outside = roundRing(145, 132, canopyY, 13.1, count);
  const glass = roundRing(82.3, 64.8, canopyY - 0.42, 17.2, count);
  const opening = roundRing(76.25, 54.75, canopyY - 1.04, 15.25, count);
  const base = outside.map(([x, y, z]) => [x, y - 2.12, z]);
  band(out, 'metal', base, outside, tint(palette.white, 0.92));
  for (let i = 0; i < outside.length; i++) {
    const j = (i + 1) % outside.length;
    const shade = tint(palette.roof, 0.92 + (i % 6) * 0.025);
    face(out, 'roof', [outside[i], outside[j], glass[j], glass[i]], shade);
    face(
      out,
      'roof',
      [glass[i], glass[j], opening[j], opening[i]],
      tint(palette.etfe, 0.92 + (i % 3) * 0.039),
    );
    const lower = (p) => [p[0], p[1] - 1.65, p[2]];
    face(out, 'roof', [lower(glass[i]), lower(glass[j]), base[j], base[i]], tint(shade, 0.79));
    const o = opening.map(([x, y, z]) => [x, y - 1.25, z]);
    face(out, 'metal', [opening[i], opening[j], o[j], o[i]], tint(palette.white, 0.91));
  }
  const n = tier === 'master' ? 18 : tier === 'district' ? 9 : 0;
  for (let i = 0; i < n; i++) {
    const x = -137 + (274 * i) / (n - 1);
    if (Math.abs(x) >= 82.3) {
      beam(
        out,
        'metal',
        [x, canopyY + 0.028, -129],
        [x, canopyY + 0.028, 129],
        0.107,
        0.062,
        tint(palette.roof, 0.83),
      );
      continue;
    }
    for (const s of [-1, 1]) {
      const p = [x, canopyY + 0.026, s * 129.7],
        q = [x, canopyY + 0.012, s * 63.3];
      const pts = [
        [p[0] - 0.055, p[1], p[2]],
        [p[0] + 0.055, p[1], p[2]],
        [q[0] + 0.055, q[1], q[2]],
        [q[0] - 0.055, q[1], q[2]],
      ];
      face(out, 'metal', s === 1 ? pts : pts.reverse(), tint(palette.roof, 0.83));
    }
  }
}

function masts(out, tier) {
  const cableEnds = [
    [101, 124],
    [83, 122],
    [62, 113],
    [46, 105],
    [39, 87],
    [55, 67],
    [107, 42],
    [126, 72],
  ];
  for (const xSign of [-1, 1])
    for (const zSign of [-1, 1]) {
      const at = (x, y, z) => [x * xSign, y, z * zSign];
      const a = at(119.4, 43.5, 104.4),
        b = at(121.4, spire, 105.6);
      beam(out, 'metal', a, at(120.6, 74.5, 105), 2.9, 2.9, tint(palette.white, 1.02));
      beam(out, 'metal', at(120.6, 74.5, 105), b, 1.46, 1.46, palette.white);
      for (const [x, z] of [
        [117.7, 114.5],
        [127.8, 103.34],
      ]) {
        if (tier === 'skyline') {
          beam(out, 'concrete', at(x, 0.42, z), at(121.3, 53.21, 105.5), 4.7, 4.1, palette.white);
          continue;
        }
        const [cx, , cz] = at(x, 0, z);
        box(out, 'base', [cx - 3.51, 0, cz - 3.12], [cx + 3.51, 0.71, cz + 3.12], palette.foot);
        const mid = at(x - 1.7, 36.6, z - 1.6);
        beam(out, 'concrete', at(x, 0.42, z), mid, 6.3, 5.3, tint(palette.concrete, 0.91));
        beam(out, 'concrete', mid, at(121.3, 53.21, 105.5), 4.65, 3.9, palette.white);
      }
      const sides = tier === 'master' ? 6 : 4;
      for (const [index, [x, z]] of cableEnds.entries()) {
        if (tier === 'skyline' && index % 2 !== 0) continue;
        const upper = at(121.34, spire - 1.74 - (index % 3) * 4.14, 105.6);
        tube(
          out,
          'metal',
          upper,
          at(x, canopyY - 0.08, z),
          tier === 'skyline' ? 0.18 : 0.115,
          tint(palette.edge, 0.82),
          sides,
        );
      }
    }
}

function ramps(out, tier) {
  const n = tier === 'master' ? 25 : tier === 'district' ? 15 : 4;
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const cx = s * 92.4,
        cz = t * 87.6;
      const p = (i, r, y) => [
        cx + Math.cos((i / n) * 2.33 * Math.PI + s * 0.76) * r,
        y,
        cz + Math.sin((i / n) * 2.33 * Math.PI + s * 0.76) * r,
      ];
      for (let i = 0; i < n; i++) {
        const a = 1.62 + (26.2 * i) / n,
          b = 1.62 + (26.2 * (i + 1)) / n;
        const outer = [p(i, 19.2, a), p(i + 1, 19.2, b)],
          inner = [p(i, 11.1, a), p(i + 1, 11.1, b)];
        face(
          out,
          'concrete',
          [outer[0], outer[1], inner[1], inner[0]],
          tint(palette.concrete, 0.93 + (i % 5) * 0.028),
        );
        face(
          out,
          'concrete',
          [
            outer[1],
            outer[0],
            [outer[0][0], a + 0.85, outer[0][2]],
            [outer[1][0], b + 0.85, outer[1][2]],
          ],
          palette.white,
        );
      }
      const nPosts = tier === 'master' ? 10 : tier === 'district' ? 6 : 1;
      for (let k = 1; k <= nPosts; k++) {
        const i = Math.floor((n * k) / (nPosts + 1));
        const [x, y, z] = p(i, 17.93, 1.62 + (26.2 * i) / n);
        box(out, 'base', [x - 0.48, 0, z - 0.48], [x + 0.48, y, z + 0.48], palette.concrete);
      }
    }
}

function bowl(out, tier) {
  const n = tier === 'master' ? 11 : tier === 'district' ? 6 : 3,
    step = tier === 'master' ? 8 : tier === 'district' ? 5 : 2;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const x0 = 55.9 + a * 39.2,
      x1 = 55.9 + b * 39.2,
      z0 = 26.7 + a * 52.4,
      z1 = 26.7 + b * 52.4;
    const lower = roundRing(x0, z0, 0.45 + 35 * a, 14.1 + 5 * a, step);
    const upper = roundRing(x1, z1, 0.45 + 35 * b, 14.1 + 5 * b, step);
    for (let k = 0; k < lower.length; k++) {
      const j = (k + 1) % lower.length;
      const c =
        i === 5 && k % 3 === 1
          ? palette.orange
          : tint(palette.seat, 0.81 + ((i * 7 + k) % 12) * 0.039);
      face(out, 'concrete', [lower[j], lower[k], upper[k], upper[j]], c);
    }
  }
  box(out, 'turf', [-55.1, 0, -24.6], [55.1, 0.15, 24.6], palette.turf);
  const rows = tier === 'skyline' ? 4 : 12;
  for (let i = 0; i < rows; i++) {
    const x = -54.864 + (109.728 * i) / rows,
      end = x + 109.728 / rows;
    if (i % 2 === 0)
      box(out, 'turf', [x, 0.15, -24.36], [end, 0.154, 24.36], tint(palette.turf, 0.95));
  }
  if (tier === 'skyline') return;
  for (let i = 0; i <= 10; i++) {
    const x = -45.72 + 9.144 * i;
    face(
      out,
      'glazing',
      [
        [x - 0.08, 0.162, 24.38],
        [x + 0.08, 0.162, 24.38],
        [x + 0.08, 0.162, -24.38],
        [x - 0.08, 0.162, -24.38],
      ],
      palette.line,
    );
  }
  for (const s of [-1, 1]) {
    box(
      out,
      'turf',
      [-54.864, 0.15, s * 24.23 - 0.069],
      [54.864, 0.164, s * 24.23 + 0.069],
      palette.line,
    );
    box(
      out,
      'turf',
      [s * 54.81 - 0.08, 0.15, -24.384],
      [s * 54.81 + 0.08, 0.164, 24.384],
      palette.line,
    );
  }
}
function stadium(out, tier) {
  shell(out, tier);
  bowl(out, tier);
  ramps(out, tier);
  roof(out, tier);
  masts(out, tier);
}
export const buildMaster = (out) => stadium(out, 'master');
export const buildDistrict = (out) => stadium(out, 'district');
export const buildSkyline = (out) => stadium(out, 'skyline');
