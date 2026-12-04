/** Offset brick and stainless masses along MIT's Vassar Street. */
import {
  loft,
  normalFor,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', metallic: 0, roughness: 0.85 },
  zinc: { slot: 'wall', graph: 'metal_stainless', metallic: 0.41, roughness: 0.51 },
  paint: { slot: 'wall', graph: 'metal_painted', metallic: 0.16, roughness: 0.63 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.27, roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.18, roughness: 0.34 },
  base: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.84 },
};

const brick = rgb('aa7760');
const russet = rgb('9c624e');
const golden = rgb('c6a65a');
const yellow = rgb('cfb363');
const silver = ['a5afb0', 'c0c4be', '99a5aa', 'b2b9b7', '858f94'].map(rgb);
const glass = ['4e6b75', '648087', '56767c', '729195'].map(rgb);
const frame = rgb('748487');
const base = rgb('a6a59c');
const gray = rgb('7f8a83');

const forms = [
  {
    center: [-37, -12],
    size: [28, 32],
    slot: 'brick',
    floors: [2, 14, 26, 38],
    tips: [
      [0, 0],
      [-2, 3],
      [-0.6, 2],
      [4, 1],
    ],
    phase: 1,
    roof: 40.9,
  },
  {
    center: [-30, 16],
    size: [28, 24],
    slot: 'zinc',
    floors: [6, 15, 25, 38.45],
    tips: [
      [0, 0],
      [3, -1],
      [-1, 5],
      [-4.5, 8],
    ],
    phase: 2,
    roof: 43,
  },
  {
    center: [-9, 20],
    size: [16, 23],
    slot: 'zinc',
    floors: [0.5, 8, 15.5, 20.3],
    tips: [
      [0, 0],
      [2.5, -1],
      [-4, 1],
      [-2.2, 5],
    ],
    phase: 3,
    roof: 22.1,
  },
  {
    center: [28, -13],
    size: [31, 32],
    slot: 'brick',
    floors: [1.2, 13, 26, 39],
    tips: [
      [0, 0],
      [-3.1, -0.5],
      [0.7, 1],
      [3.5, -1.5],
    ],
    phase: 4,
    roof: 41.1,
  },
  {
    center: [37, 18],
    size: [25, 22],
    slot: 'zinc',
    floors: [4.0, 13, 23, 34.5],
    tips: [
      [0, 0],
      [3, 2],
      [0.3, -1],
      [3.6, 3.3],
    ],
    phase: 5,
    roof: 42,
  },
  {
    center: [21, 18.6],
    size: [18, 20],
    slot: 'brick',
    floors: [0.4, 7, 16.4, 27.1],
    tips: [
      [0, 0],
      [1, 1.8],
      [-2.8, 1],
      [-2.9, 6],
    ],
    phase: 6,
    roof: 29.9,
  },
  {
    center: [8.2, -18],
    size: [17, 19],
    slot: 'zinc',
    floors: [4.2, 12, 20.4, 28.3],
    tips: [
      [0, 0],
      [-1, -1],
      [3.3, 0],
      [5.0, -3],
    ],
    phase: 7,
    roof: 34.2,
  },
  {
    center: [-43, 29.8],
    size: [14.5, 14.5],
    slot: 'brick',
    floors: [0.55, 9, 15, 24],
    tips: [
      [0, 0],
      [-1.2, -0.5],
      [0, 2],
      [2, 3.1],
    ],
    phase: 8,
    roof: 27.1,
  },
];

function ring(form, i) {
  const [x, z] = form.center;
  const [dx, dz] = form.tips[i];
  const size = i === 2 ? 1.02 : i === 3 ? 0.89 : 1;
  const angle = ((form.phase % 3) - 1) * 0.055 + 0.033 * i;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const half = form.size.map((value) => value * 0.5 * size);
  return [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ].map(([u, v], corner) => {
    const a = u * half[0] + 1.35 * Math.sin(form.phase + corner * 2 + i * 1.7);
    const b = v * half[1] + 1.46 * Math.cos(form.phase * 2 + corner + i * 0.8);
    return [x + dx + a * c - b * s, form.floors[i], z + dz + a * s + b * c];
  });
}

function face(out, slot, points, tint) {
  for (const indices of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const p = indices.map((i) => points[i]);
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
      tint,
    );
  }
}

function shell(out, detail, form) {
  const rows = form.floors.map((_, i) => ring(form, i));
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1];
    const b = rows[i];
    for (let e = 0; e < a.length; e++) {
      const k = (e + 1) % a.length;
      const normal = normalFor(a[e], a[k], b[k]);
      const p = (u, v, offset = 0) =>
        a[e].map((base, axis) => {
          const lo = base * (1 - u) + a[k][axis] * u;
          const hi = b[e][axis] * (1 - u) + b[k][axis] * u;
          return lo * (1 - v) + hi * v + normal[axis] * offset;
        });
      const pane = (slot, u0, u1, v0, v1, tint, offset = 0) =>
        face(
          out,
          slot,
          [p(u0, v0, offset), p(u1, v0, offset), p(u1, v1, offset), p(u0, v1, offset)],
          tint,
        );
      const tone =
        form.slot === 'zinc'
          ? silver[(i + e + form.phase) % silver.length]
          : i === 1
            ? russet
            : brick;
      for (let col = 0; col < detail.joints; col++) {
        const u0 = col / detail.joints;
        const u1 = (col + 1) / detail.joints;
        pane(
          form.slot,
          u0,
          u1,
          0,
          1,
          form.slot === 'zinc' && col % 4 === 0 ? silver[(e + col) % silver.length] : tone,
        );
        if (detail.joints >= 7 && form.slot === 'zinc' && col > 0)
          pane('trim', u0, u0 + 0.004, 0, 1, silver[4], 0.018);
      }
      if (detail.windows === 0) continue;
      for (let j = 0; j < detail.windows; j++) {
        const s = (j + 0.33) / detail.windows;
        const width = (form.slot === 'zinc' ? 0.32 : 0.46) / detail.windows;
        const top = i % 2 ? 0.74 : 0.62;
        pane('glass', s, s + width, 0.23, top, glass[(j + e) % glass.length], 0.095);
        if (detail.windows >= 4) pane('trim', s, s + width, 0.442, 0.49, frame, 0.105);
      }
    }
  }
  const points = rows.at(-1);
  const [x, z] = form.center;
  const cap = [x + form.tips.at(-1)[0] + 3.1, form.roof, z + form.tips.at(-1)[1] - 3.6];
  for (let e = 0; e < points.length; e++) {
    const p = [cap, points[e], points[(e + 1) % points.length]];
    out.addTriangle(
      form.slot === 'zinc' ? 'zinc' : 'roof',
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0.5, 1],
        [0, 0],
        [1, 0],
      ],
      form.slot === 'zinc' ? silver[(e + form.phase) % silver.length] : gray,
    );
  }
}

function drum(out, slot, size, center, y, top, n, tint) {
  loft(
    out,
    slot,
    [
      radialRing(y, size, size * 0.88, n, center),
      radialRing(top, size * 0.96, size * 0.845, n, center),
    ],
    tint,
  );
}

// Retained plan clips the low foundation and brick volume away from neighboring sites.
const foundationOutline = [
  [-57.3, -11.89769],
  [-57.1919, -12.65418],
  [-53.96094, -11.19238],
  [-50.10492, -16.14622],
  [-51.2814, -16.97511],
  [-44.29813, -26.17439],
  [-42.16322, -24.19506],
  [-40.4014, -23.49682],
  [-39.15612, -23.50192],
  [-37.2911, -24.05465],
  [-36.23527, -25.24539],
  [-35.47211, -26.3708],
  [-35.44353, -27.878],
  [-35.70761, -29.31986],
  [-36.66604, -30.4703],
  [-38.6115, -31.26398],
  [-40.22407, -31.44978],
  [-36.46552, -36.2],
  [-1.65705, -36.2],
  [10.81516, -34.92914],
  [10.81516, -34.92915],
  [10.81517, -34.92915],
  [10.81525, -34.92982],
  [10.97709, -36.2],
  [19.738, -36.2],
  [16.39327, -32.89977],
  [19.48081, -30.86021],
  [17.5872, -28.80028],
  [20.12381, -27.04705],
  [23.42889, -32.28723],
  [27.87073, -30.41353],
  [31.12888, -36.2],
  [36.5157, -36.2],
  [30.89528, -26.44979],
  [40.51354, -22.32061],
  [37.79379, -17.21108],
  [52.6, -8.22024],
  [52.6, 1.22681],
  [49.34154, 5.31578],
  [52.6, 7.20811],
  [52.6, 7.8358],
  [52.46929, 8.02856],
  [52.6, 8.10897],
  [52.6, 12.06013],
  [48.88899, 16.60467],
  [49.43992, 16.89101],
  [48.02262, 18.98106],
  [51.17315, 19.09644],
  [50.8519, 20.66896],
  [52.6, 20.81062],
  [52.6, 41.7],
  [44.74517, 41.7],
  [44.73598, 41.40825],
  [43.9288, 41.7],
  [37.35855, 41.7],
  [37.73476, 40.37871],
  [21.47725, 41.27889],
  [21.39682, 39.93247],
  [19.08989, 40.0381],
  [17.79628, 41.7],
  [7.36964, 41.7],
  [6.00567, 38.45626],
  [4.25549, 39.93843],
  [1.66171, 41.19959],
  [-0.20437, 41.7],
  [-7.18698, 41.7],
  [-9.80412, 40.89375],
  [-7.7729, 37.16586],
  [-7.1648, 34.43781],
  [-14.12275, 41.7],
  [-15.85745, 41.7],
  [-19.88705, 38.91486],
  [-19.07591, 41.7],
  [-34.82483, 41.7],
  [-35.08874, 38.6243],
  [-42.15294, 39.51895],
  [-43.76601, 32.37495],
  [-48.55769, 33.58096],
  [-54.72212, 17.76584],
  [-55.41647, 18.05727],
  [-54.45222, 20.29791],
  [-54.44059, 22.47831],
  [-57.3, 23.18913],
];
const brickGroundOutline = [
  [-50.4, -18.13621],
  [-44.29813, -26.17439],
  [-42.16322, -24.19506],
  [-40.4014, -23.49682],
  [-39.15612, -23.50192],
  [-37.2911, -24.05465],
  [-36.23527, -25.24539],
  [-35.47211, -26.3708],
  [-35.44353, -27.878],
  [-35.70761, -29.31986],
  [-36.66604, -30.4703],
  [-38.6115, -31.26398],
  [-38.92412, -31.3],
  [18.81504, -31.3],
  [19.48081, -30.86021],
  [17.5872, -28.80028],
  [20.12381, -27.04705],
  [22.80623, -31.3],
  [25.76924, -31.3],
  [27.87073, -30.41353],
  [28.36987, -31.3],
  [33.69114, -31.3],
  [30.89528, -26.44979],
  [40.51354, -22.32061],
  [37.79379, -17.21108],
  [47.7, -11.19569],
  [47.7, 24.5],
  [-50.4, 24.5],
  [-50.4, -15.76713],
  [-50.10492, -16.14622],
  [-50.4, -16.35412],
];
const foundationCaps = [
  [82, 1, 0],
  [82, 2, 1],
  [82, 3, 2],
  [3, 5, 4],
  [3, 6, 5],
  [3, 7, 6],
  [3, 8, 7],
  [3, 9, 8],
  [15, 17, 16],
  [15, 18, 17],
  [15, 19, 18],
  [19, 21, 20],
  [21, 23, 22],
  [21, 24, 23],
  [21, 25, 24],
  [21, 26, 25],
  [21, 27, 26],
  [28, 30, 29],
  [30, 32, 31],
  [30, 33, 32],
  [33, 35, 34],
  [35, 37, 36],
  [35, 38, 37],
  [38, 40, 39],
  [38, 41, 40],
  [41, 43, 42],
  [41, 44, 43],
  [44, 46, 45],
  [46, 48, 47],
  [48, 50, 49],
  [48, 51, 50],
  [48, 52, 51],
  [48, 53, 52],
  [48, 54, 53],
  [48, 55, 54],
  [48, 56, 55],
  [48, 57, 56],
  [48, 58, 57],
  [58, 60, 59],
  [58, 61, 60],
  [61, 63, 62],
  [61, 64, 63],
  [61, 65, 64],
  [61, 66, 65],
  [61, 67, 66],
  [61, 68, 67],
  [68, 70, 69],
  [68, 71, 70],
  [71, 73, 72],
  [71, 74, 73],
  [74, 76, 75],
  [76, 78, 77],
  [79, 81, 80],
  [79, 82, 81],
  [79, 3, 82],
  [79, 9, 3],
  [79, 10, 9],
  [79, 11, 10],
  [14, 19, 15],
  [19, 27, 21],
  [28, 33, 30],
  [28, 35, 33],
  [28, 38, 35],
  [38, 44, 41],
  [38, 46, 44],
  [46, 58, 48],
  [46, 61, 58],
  [46, 68, 61],
  [68, 74, 71],
  [68, 76, 74],
  [68, 78, 76],
  [78, 11, 79],
  [13, 19, 14],
  [13, 27, 19],
  [13, 28, 27],
  [13, 38, 28],
  [13, 46, 38],
  [13, 68, 46],
  [68, 11, 78],
  [68, 12, 11],
  [68, 13, 12],
];
const brickGroundCaps = [
  [29, 0, 30],
  [29, 1, 0],
  [29, 2, 1],
  [29, 3, 2],
  [29, 4, 3],
  [29, 5, 4],
  [11, 13, 12],
  [11, 14, 13],
  [11, 15, 14],
  [11, 16, 15],
  [16, 18, 17],
  [16, 19, 18],
  [19, 21, 20],
  [19, 22, 21],
  [22, 24, 23],
  [24, 26, 25],
  [24, 27, 26],
  [24, 28, 27],
  [24, 29, 28],
  [24, 5, 29],
  [24, 6, 5],
  [24, 7, 6],
  [24, 8, 7],
  [24, 9, 8],
  [24, 10, 9],
  [24, 11, 10],
  [24, 16, 11],
  [24, 19, 16],
  [24, 22, 19],
];

function groundVolume(out, slot, outline, caps, lo, hi, tint) {
  extrude(out, slot, outline, lo, hi, tint, { top: false });
  for (const cap of caps) {
    const vertices = cap.map((i) => [outline[i][0], hi, outline[i][1]]);
    out.addTriangle(slot, 'palette:#ffffff', vertices, [0, 1, 0], [[0, 0], [1, 0], [0, 1]], tint);
  }
}

function ground(out, detail) {
  groundVolume(out, 'base', foundationOutline, foundationCaps, -1.65, 0.57, base);
  groundVolume(out, 'brick', brickGroundOutline, brickGroundCaps, 0.49, 8.86, brick);
  box(out, 'glass', [-33.5, 0.51, 24.1], [33.8, 5.86, 31.48], glass[0]);
  box(out, 'roof', [-35.6, 5.79, 24.13], [35.5, 6.58, 33.21], gray);
  drum(out, 'paint', 6.8, [-13.34, 29.8], 1.1, 15.07, detail.ring, yellow);
  drum(out, 'paint', 7.04, [-13.34, 29.8], 14.7, 15.89, detail.ring, golden);
  for (const position of [
    [-1.1, 30.5],
    [7.45, 27.1],
  ]) {
    drum(out, 'zinc', 5.2, position, 3.5, 9.03, detail.ring, silver[1]);
    drum(out, 'glass', 4.92, position, 1.0, 3.9, detail.ring, glass[0]);
  }
  sphere(
    out,
    'glass',
    [-43.9, 9.75, 35.6],
    [3.6, 3, 3.7],
    glass[3],
    detail.ring,
    detail.ring > 10 ? 8 : 4,
  );
  if (detail.windows > 0) {
    // Gates and Dreyfoos each have a public Vassar Street entrance.
    for (const center of [-27.3, 27.0]) {
      box(out, 'trim', [center - 2.15, 0.59, 31.52], [center + 2.15, 3.68, 31.67], frame);
      for (const offset of [-1.52, 0, 1.52]) {
        box(out, 'glass', [center + offset - 0.68, 0.63, 31.672], [center + offset + 0.68, 3.44, 31.704], glass[2]);
        box(out, 'trim', [center + offset - 0.31, 1.65, 31.701], [center + offset + 0.31, 1.73, 31.74], frame);
      }
    }
  }
  if (detail.windows <= 2) return;
  for (let x = -31.7; x < 33.8; x += 3.2)
    box(out, 'trim', [x, 0.57, 31.43], [x + 0.12, 5.82, 31.55], frame);
}

function build(out, detail) {
  ground(out, detail);
  for (const form of forms) shell(out, detail, form);
}

export const buildSkyline = (out) => build(out, { ring: 8, joints: 1, windows: 0 });
export const buildDistrict = (out) => build(out, { ring: 12, joints: 2, windows: 2 });
export const buildStreet = (out) => build(out, { ring: 18, joints: 4, windows: 3 });
export const buildCloseup = (out) => build(out, { ring: 24, joints: 9, windows: 5 });
