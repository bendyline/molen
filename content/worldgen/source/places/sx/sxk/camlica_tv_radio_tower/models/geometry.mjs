/** Çamlıca Tower, its white cladding and the landscaped arrival podium. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  cladding: { slot: 'wall', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.26 },
  paving: { slot: 'roof', graph: 'stone_travertine', roughness: 0.82 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.82 },
  glass: {
    slot: 'window',
    localRef: 'palette:#455a70',
    name: 'Recessed blue-gray tower glazing',
    roughness: 0.36,
    metallic: 0.18,
  },
  foyer: {
    slot: 'window',
    localRef: 'palette:#50636d',
    name: 'Charcoal glass podium',
    roughness: 0.38,
    metallic: 0.17,
  },
};
const white = rgb('e1dfd7');
const warm = rgb('d2d0c5');
const seam = rgb('b4b5ad');
const rail = rgb('a5aba8');
const metal = rgb('454b50');
const metalLite = rgb('686e6e');
const signal = rgb('ad5349');
const slate = rgb('343f4a');
const darkGlass = rgb('354953');
const blue = ['405262', '4b5d6c', '4a5966', '3b4d58'].map(rgb);
const stone = rgb('bab7aa');
const timber = rgb('875d41');
const tau = Math.PI * 2;

// Visible envelope control points in height, lateral position, two radii, and twist.
const shaft = [
  [-0.82, 0, 0, 11.32, 11.22, 0],
  [1.1, 0, 0, 11.16, 11.06, 0],
  [13, 0, 0, 10.5, 10.14, 0.07],
  [37, -0.73, 0.24, 8.6, 8.25, 0.13],
  [60, -1.45, 0.68, 8.31, 7.98, 0.24],
  [78, -1.92, 0.75, 8.77, 8.11, 0.25],
  [94, -2.5, 1.18, 7.46, 7.25, 0.32],
  [113, -2.74, 1.49, 6.3, 6.05, 0.38],
  [125, -1.45, 1.89, 7.15, 6.34, 0.43],
  [136, 1.6, 2.24, 9.75, 7.47, 0.55],
  [147, 3.33, 2.48, 12.12, 9.66, 0.71],
  [156, 3.35, 2.52, 14.05, 10.8, 0.8],
  [165, 2.2, 2.35, 14.1, 11.25, 0.91],
  [174, 0.68, 1.91, 13.44, 10.79, 1.02],
  [181, -0.52, 1.5, 12.41, 10.31, 1.14],
  [187, -1.61, 1.21, 10.62, 9.18, 1.22],
  [194.8, -2.33, 0.87, 7.23, 7.1, 1.29],
  [203.5, -2.52, 0.7, 3.02, 3.04, 1.31],
];
function section(y) {
  const i = shaft.findIndex((row) => row[0] >= y);
  if (i === 0) return shaft[0];
  if (i < 0) return shaft.at(-1);
  const a = shaft[i - 1],
    b = shaft[i],
    f = (y - a[0]) / (b[0] - a[0]);
  return a.map((n, j) => n + (b[j] - n) * f);
}
function at(y, a, inset = 0) {
  const [, x, z, rx, rz, yaw] = section(y);
  const u = (rx + inset) * Math.cos(a),
    v = (rz + inset) * Math.sin(a);
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return [x + u * c + v * s, y, z - u * s + v * c];
}
function ring(y, n, inset = 0) {
  return Array.from({ length: n }, (_, i) => at(y, (-tau * i) / n, inset));
}
function panel(out, key, a, b, c, d, shade) {
  const normal = normalFor(a, b, c);
  quad(out, key, [a, b, c, d], normal, shade);
}

function lowerShell(out, detail, n) {
  const control = shaft.slice(0, 9).map((row) => row[0]);
  loft(
    out,
    'cladding',
    control.map((y) => ring(y, n)),
    white,
  );
  loft(out, 'concrete', [ring(-0.92, n, 0.38), ring(0.34, n, 0.34)], warm);
  if (!detail) return;
  for (const y of [9, 17.5, 27, 36.5, 46, 55.5, 91, 100.5, 110, 119.5]) {
    if (detail === 1 && y < 35) continue;
    loft(out, 'cladding', [ring(y - 0.055, n, 0.04), ring(y + 0.034, n, 0.059)], seam, {
      cap: false,
    });
  }
  for (const a of [0.58, 0.58 + Math.PI]) {
    const strip = [0.8, 12, 36, 58, 79, 98, 115, 128, 143, 158, 175, 182];
    const angleWidth = detail >= 2 ? 0.123 : 0.12;
    for (let i = 1; i < strip.length; i++) {
      const y0 = strip[i - 1],
        y1 = strip[i];
      const lo = at(y0, a + angleWidth, 0.095),
        right = at(y0, a - angleWidth, 0.095);
      const topRight = at(y1, a - angleWidth, 0.115),
        topLeft = at(y1, a + angleWidth, 0.115);
      panel(out, 'glass', lo, right, topRight, topLeft, slate);
    }
    if (detail >= 2)
      for (let y = 5.5; y < 180; y += 4.5) {
        beam(
          out,
          'metal',
          at(y, a + angleWidth, 0.145),
          at(y, a - angleWidth, 0.145),
          0.063,
          0.06,
          rail,
        );
      }
  }
  // The low silver service galleries are a visible break in the white shaft.
  for (const y of [55.5, 62.1, 75.8, 82.6]) {
    const rim = detail >= 2 ? 1.2 : 0.78;
    loft(out, 'metal', [ring(y - 0.23, n, 0.25), ring(y, n, rim), ring(y + 0.48, n, rim)], rail, {
      cap: false,
    });
    if (detail >= 2)
      for (let i = 0; i < n; i += 3) {
        const a = (-tau * i) / n;
        beam(
          out,
          'metal',
          at(y - 0.13, a, rim - 0.13),
          at(y + 2.68, a, rim - 0.13),
          0.11,
          0.12,
          rail,
        );
      }
  }
}

const glazeCourses = [
  131.4, 135.7, 140.0, 144.1, 148.5, 153.0, 157.52, 162.1, 166.75, 171.05, 175.5, 180.0, 184.3,
  188.5, 192.5, 196.1,
];
function upperShell(out, detail, n) {
  const guides = detail ? glazeCourses : glazeCourses.filter((_, i) => i % 2 === 0);
  const edges = [125, ...guides, 203.5];
  for (let row = 0; row < edges.length - 1; row++) {
    const lower = edges[row],
      upper = edges[row + 1];
    const last = row === edges.length - 2;
    for (let i = 0; i < n; i++) {
      const a = (-tau * i) / n,
        b = (-tau * (i + 1)) / n,
        mid = (a + b) / 2;
      const ribbon = Math.sin(mid * 2 + (lower - 125) * 0.045);
      const wrap = Math.cos(mid * 3 + (lower - 159) * 0.065);
      const hasWindow = !last && row > 0 && (detail === 0 || wrap > -0.62 || ribbon > 0.54);
      const middle = lower + (upper - lower) * 0.47 + ribbon * 0.29;
      const clear = detail ? Math.min(2.7, (upper - lower) * 0.54) : (upper - lower) * 0.46;
      const gapA = middle - clear * 0.54,
        gapB = middle + clear * 0.48;
      if (!hasWindow) {
        panel(out, 'cladding', at(lower, a), at(lower, b), at(upper, b), at(upper, a), white);
        continue;
      }
      const lip = detail ? 0.22 : 0.12;
      const odd = (row + i) % 5 === 0;
      const yLo = Math.max(lower + 0.1, gapA + (odd ? 0.24 : 0)),
        yHi = Math.min(upper - 0.2, gapB - (odd ? 0.25 : 0));
      panel(out, 'cladding', at(lower, a), at(lower, b), at(yLo, b, lip), at(yLo, a, lip), warm);
      panel(
        out,
        'glass',
        at(yLo, a, 0.01),
        at(yLo, b, 0.01),
        at(yHi, b, -0.01),
        at(yHi, a, -0.01),
        blue[(row + i) % 4],
      );
      panel(out, 'cladding', at(yHi, a, lip), at(yHi, b, lip), at(upper, b), at(upper, a), white);
      if (detail >= 2) {
        panel(
          out,
          'cladding',
          at(yLo, a, 0.01),
          at(yLo, b, 0.01),
          at(yLo, b, lip),
          at(yLo, a, lip),
          warm,
        );
        panel(
          out,
          'cladding',
          at(yHi, a, lip),
          at(yHi, b, lip),
          at(yHi, b, -0.01),
          at(yHi, a, -0.01),
          seam,
        );
      }
      if (detail >= 2 && i % 3 === 0) {
        beam(out, 'metal', at(yLo, a, 0.06), at(yHi, a, 0.05), 0.057, 0.061, seam);
      }
    }
  }
}

function mast(out, detail) {
  const n = detail ? 10 : 7;
  const profile = [
    [203.45, 2.53],
    [222.2, 2.41],
    [250.8, 1.86],
    [280.3, 1.52],
    [310.0, 1.16],
    [332.2, 0.94],
    [355.8, 0.68],
    [362.3, 0.55],
    [369, 0.31],
  ];
  const shape = (y, w) => radialRing(y, w, w, n, [-2.52, 0.7]);
  loft(
    out,
    'metal',
    profile.map(([y, w]) => shape(y, w)),
    metal,
  );
  const collars = [
    [225.3, 2.76],
    [249.4, 2.57],
    [279.8, 2.21],
    [305.4, 1.78],
    [330.45, 1.38],
    [355.3, 1.01],
  ];
  for (const [y, r] of detail ? collars : collars.filter((_, i) => i % 2 === 0)) {
    loft(
      out,
      'metal',
      [shape(y - 0.14, r - 0.05), shape(y + 0.37, r), shape(y + 0.85, r - 0.12)],
      metalLite,
      { cap: false },
    );
  }
  const paint = [
    [360.75, signal],
    [363.25, white],
    [365.8, signal],
    [367.25, white],
  ];
  for (const [y, color] of detail ? paint : paint.slice(-1)) {
    const r = 0.6 - (y - 360.75) * 0.035;
    loft(out, 'metal', [shape(y, r), shape(Math.min(369, y + 1.29), r - 0.047)], color, {
      cap: false,
    });
  }
}

const ribbon = [
  [-72.2, 9.9, 1.28, 0.52],
  [-56.6, 11, 2.36, 0.78],
  [-37.5, 13.5, 3.34, 0.53],
  [-23.4, 16.2, 3.85, 0.18],
  [-9.6, 24.8, 4.05, -0.62],
  [4.3, 30.4, 4.4, -1.43],
  [11.2, 31, 4.32, -1.61],
  [18.8, 26.0, 4.0, -1.64],
  [23.8, 17.2, 3.59, -1.73],
  [25.9, 10.5, 3.11, -1.89],
  [26.3, 2.6, 2.99, -1.72],
  [19.9, -12.8, 3.08, -0.53],
  [16.8, -26.4, 3.59, 0.72],
  [9.9, -39, 4.04, 1.55],
  [0.6, -46.4, 4.53, 2.34],
];
function podium(out, detail) {
  const inset = ([x, z, y], d, drop = 0) => {
    const n = Math.hypot(x, z);
    return [x - (x * d) / n, y - drop, z - (z * d) / n];
  };
  for (let i = 1; i < ribbon.length; i++) {
    const p = ribbon[i - 1],
      q = ribbon[i];
    const a = inset(p, 0),
      b = inset(q, 0),
      u = inset(p, 4.25),
      v = inset(q, 4.25);
    const aa = inset(p, 0.19, 0.81),
      bb = inset(q, 0.19, 0.81);
    panel(out, 'paving', a, b, v, u, white);
    panel(out, 'cladding', aa, bb, b, a, white);
    if (i >= 3 && i <= 12) {
      const floorP = p[3],
        floorQ = q[3];
      const pa = inset(p, 0.58, p[2] - floorP),
        pb = inset(q, 0.58, q[2] - floorQ);
      const topP = inset(p, 0.51, 0.8),
        topQ = inset(q, 0.51, 0.8);
      panel(out, 'foyer', pa, pb, topQ, topP, darkGlass);
      const plinthP = [pa[0], floorP - 0.72, pa[2]],
        plinthQ = [pb[0], floorQ - 0.72, pb[2]];
      panel(out, 'concrete', plinthP, plinthQ, pb, pa, stone);
      const innerP = inset(p, 5.61, 0.92),
        innerQ = inset(q, 5.61, 0.92);
      panel(
        out,
        'concrete',
        innerP,
        innerQ,
        [innerQ[0], floorQ - 0.5, innerQ[2]],
        [innerP[0], floorP - 0.5, innerP[2]],
        seam,
      );
      panel(out, 'concrete', aa, bb, innerQ, innerP, warm);
      if (detail)
        for (let j = 0; j < 3; j++) {
          const t = j / 3,
            mix = (a, b) => a.map((x, k) => x + (b[k] - x) * t);
          beam(out, 'metal', mix(pa, pb), mix(topP, topQ), 0.06, 0.07, metal);
        }
      if (detail >= 2 && i === 5) {
        const doors = [0.48, 0.57, 0.66, 0.75].map((t) => [
          pa[0] + (pb[0] - pa[0]) * t,
          pa[1] + (pb[1] - pa[1]) * t,
          pa[2] + (pb[2] - pa[2]) * t + 0.07,
        ]);
        const header = doors.map(([x, y, z]) => [x, y + 2.64, z]);
        for (let j = 0; j < doors.length; j++)
          beam(out, 'metal', doors[j], header[j], 0.067, 0.075, rail);
        beam(out, 'metal', header[0], header.at(-1), 0.078, 0.087, rail);
      }
    }
  }
  if (!detail) return;
  for (const [x, z, roofHeight, foot] of [
    [-49.8, 11.9, 2.38, 1.46],
    [-28, 15.1, 3.56, 0.12],
    [25.0, 4.0, 2.94, -1.98],
    [11.1, -36.4, 4.0, 1.48],
  ]) {
    box(
      out,
      'metal',
      [x - 0.21, foot, z - 0.21],
      [x + 0.21, roofHeight - 0.77, z + 0.21],
      metalLite,
    );
  }
  // The park's small amphitheater steps descend toward the lower entrance path.
  const amphitheater = [
    [
      [-34.1, 46.6],
      [-31.75, 42.7],
      [-24.25, 43.35],
      [-13.25, 52.15],
    ],
    [
      [-32.75, 49.1],
      [-30.2, 45.05],
      [-23.8, 45.5],
      [-13.94, 53.97],
    ],
    [
      [-31.9, 51.8],
      [-28.9, 47.3],
      [-23.1, 47.75],
      [-14.7, 55.7],
    ],
    [
      [-30.83, 54.35],
      [-27.5, 49.7],
      [-22.9, 49.99],
      [-15.45, 57.1],
    ],
  ];
  for (let i = 1; i < amphitheater.length; i++) {
    const border = amphitheater[i - 1],
      next = amphitheater[i],
      y = -0.11 - i * 0.46;
    for (let j = 1; j < border.length; j++) {
      const p = border[j - 1],
        q = border[j],
        a = next[j - 1],
        b = next[j];
      panel(
        out,
        'wood',
        [p[0], y, p[1]],
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [q[0], y, q[1]],
        timber,
      );
      panel(
        out,
        'concrete',
        [a[0], y - 0.46, a[1]],
        [b[0], y - 0.46, b[1]],
        [b[0], y, b[1]],
        [a[0], y, a[1]],
        stone,
      );
    }
  }
}

function tower(out, detail) {
  const n = [9, 18, 32, 42][detail];
  lowerShell(out, detail, n);
  upperShell(out, detail, n);
  mast(out, detail);
  podium(out, detail);
}
export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildStreet = (out) => tower(out, 2);
export const buildCloseup = (out) => tower(out, 3);
