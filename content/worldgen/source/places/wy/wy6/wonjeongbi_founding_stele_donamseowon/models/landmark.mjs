import { readFileSync } from 'node:fs';
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const { axis, front } = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.89 },
  incisions: { slot: 'trim', graph: 'stone_marble', roughness: 0.98 },
};

const place = ([u, y, v]) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const face = (out, slot, a, b, c, d, color) =>
  quad4(out, slot, place(a), place(b), place(c), place(d), color);
const baseColors = ['787874', '8a8880', '93918a', '878781', '9e9b91'].map(rgb);
const capColors = ['64635b', '6b6961', '6e6c64', '706e66', '76736a'].map(rgb);
const marbleColors = ['b3b2ad', 'aeafa9', 'bfbeb9', 'c3c1bb', 'b8b7b2'].map(rgb);
const incisionColors = ['8e8f89', '9a9b94', 'a0a19c', 'a6a6a1'].map(rgb);

function variation(index) {
  const mixed = Math.imul(index + 377, 104729);
  return ((mixed ^ (mixed >>> 11)) & 127) / 127 - 0.5;
}

function octagon(w, d, y, cut) {
  return [
    [-w + cut, y, d],
    [w - cut, y, d],
    [w, y, d - cut],
    [w, y, -d + cut],
    [w - cut, y, -d],
    [-w + cut, y, -d],
    [-w, y, -d + cut],
    [-w, y, d - cut],
  ];
}

function stone(out, slot, rows, colors, top) {
  const rings = rows.map((params) => octagon(...params));
  for (let row = 1; row < rings.length; row++) {
    const low = rings[row - 1];
    const high = rings[row];
    for (let i = 0; i < low.length; i++) {
      const j = (i + 1) % low.length;
      face(out, slot, low[i], low[j], high[j], high[i], colors[row - 1][i % 4]);
    }
  }
  const lower = rings[0];
  const upper = rings.at(-1);
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    tri(out, slot, place([0, rows[0][2], 0]), place(lower[j]), place(lower[i]), colors[0][0]);
    tri(out, slot, place([0, rows.at(-1)[2], 0]), place(upper[i]), place(upper[j]), top);
  }
}

function stroke(out, points, width, color) {
  for (let i = 1; i < points.length; i++) {
    const [u, y, v] = points[i - 1];
    const [u1, y1, v1] = points[i];
    const scale = width / (2 * Math.hypot(u1 - u, y1 - y));
    const dx = (y1 - y) * scale;
    const dy = (u1 - u) * scale;
    const a = [u + dx, y - dy, v];
    const b = [u1 + dx, y1 - dy, v1];
    const c = [u1 - dx, y1 + dy, v1];
    const d = [u - dx, y + dy, v];
    if (v > 0) face(out, 'incisions', a, b, c, d, color);
    else face(out, 'incisions', d, c, b, a, color);
  }
}

// Leaf tips rise over the rolled shoulder. The darker grooves are narrow accent relief.
function carvedShoulder(out, level) {
  const count = level < 2 ? 6 : 8;
  for (const sign of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const x = ((i - (count - 1) / 2) * 1.105) / count;
      const width = 0.9 / count;
      const tint = baseColors[3];
      const groove = baseColors[0];
      const inner = (u, y, v) => [u, y, sign * v];
      const tip = inner(x, 0.537, 0.305);
      const left = inner(x - width * 0.49, 0.525, 0.364);
      const right = inner(x + width * 0.49, 0.525, 0.364);
      const curlL = inner(x - width * 0.31, 0.47, 0.445);
      const curlR = inner(x + width * 0.31, 0.47, 0.445);
      const toe = inner(x, 0.391, 0.484);
      const crest = inner(x, 0.489, 0.438);
      const half = (a, b, color) => {
        const [first, second] = sign > 0 ? [a, b] : [b, a];
        tri(out, 'granite', place(crest), place(first), place(second), color);
      };
      half(tip, left, baseColors[4]);
      half(left, curlL, tint);
      half(curlL, toe, baseColors[2]);
      half(toe, curlR, baseColors[3]);
      half(curlR, right, baseColors[4]);
      half(right, tip, baseColors[2]);
      if (level > 1) {
        stroke(out, [curlL, inner(x - width * 0.24, 0.435, 0.466), toe], 0.007, groove);
        stroke(out, [toe, inner(x + width * 0.24, 0.435, 0.466), curlR], 0.006, tint);
      }
    }
  }
}

function crown(out, level) {
  // A single dressed stone with upturned eaves, steep curved ends and a raised ridge.
  const profiles = [
    [-0.31, 2.205, 0.619, 0.032],
    [-0.375, 2.32, 0.636, 0.127],
    [-0.378, 2.379, 0.627, 0.128],
    [-0.292, 2.4, 0.58, 0.12],
    [-0.189, 2.467, 0.51, 0.113],
    [-0.102, 2.57, 0.427, 0.08],
    [-0.052, 2.637, 0.391, 0.067],
    [0.05, 2.64, 0.393, 0.064],
    [0.108, 2.563, 0.426, 0.083],
    [0.187, 2.461, 0.505, 0.111],
    [0.294, 2.398, 0.575, 0.118],
    [0.372, 2.378, 0.623, 0.123],
    [0.369, 2.311, 0.633, 0.121],
    [0.299, 2.206, 0.607, 0.032],
  ];
  const n = [6, 10, 16, 26][level];
  const rings = profiles.map(([v, y, w, lift], row) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = -1 + (2 * i) / n;
      const tip = Math.abs(t);
      const wear = (0.0004 + 0.0012 * level) * variation(i * 31 + row * 197);
      return [w * t + wear * 0.45, y + lift * (tip * tip * tip) + wear, v + wear * 0.45];
    }),
  );
  for (let row = 1; row < rings.length; row++) {
    const a = rings[row - 1];
    const b = rings[row];
    for (let i = 1; i <= n; i++) {
      const base = row === 1 || row === rings.length - 1 ? 0 : 1;
      const color = capColors[base + ((i + row * 7) % 3)];
      const surface = [a[i - 1], b[i - 1], b[i], a[i]];
      const points = surface.map(place);
      const delta = (p) => p.map((value, axis) => value - points[0][axis]);
      const normal = normalize(cross(delta(points[1]), delta(points[2])));
      if (row > 2 && row < rings.length - 2)
        out.addQuad(
          'granite',
          'metric:uv',
          points,
          normal,
          surface.map(([u, , v]) => [u, v]),
          color,
        );
      else face(out, 'granite', ...surface, color);
    }
    const west = [-0.491, 2.385, 0.003];
    const east = [0.491, 2.389, -0.003];
    tri(out, 'granite', place(west), place(b[0]), place(a[0]), capColors[(row + 1) % 4]);
    tri(out, 'granite', place(east), place(a[n]), place(b[n]), capColors[(row + 1) % 4]);
  }
  const rear = rings[0];
  const frontEdge = rings.at(-1);
  for (let i = 1; i <= n; i++) {
    face(out, 'granite', rear[i - 1], rear[i], frontEdge[i], frontEdge[i - 1], capColors[0]);
  }
  tri(
    out,
    'granite',
    place([-0.491, 2.385, 0.003]),
    place(rear[0]),
    place(frontEdge[0]),
    capColors[0],
  );
  tri(
    out,
    'granite',
    place([0.491, 2.389, -0.003]),
    place(frontEdge[n]),
    place(rear[n]),
    capColors[0],
  );
}

const details = [
  [
    [-0.14, 0.68],
    [0.12, 0.71],
    [-0.04, 0.11],
    [0.22, 0.12],
  ],
  [
    [-0.18, 0.82],
    [0.14, 0.87],
    [0.16, 0.37],
    [-0.17, 0.39],
    [-0.17, 0.8],
  ],
  [
    [-0.2, 0.58],
    [0.16, 0.73],
    [0.04, 0.81],
    [-0.04, 0.28],
    [0.2, 0.38],
  ],
  [
    [-0.16, 0.28],
    [-0.15, 0.75],
    [0.2, 0.7],
    [0.03, 0.57],
    [0.2, 0.16],
  ],
  [
    [-0.21, 0.49],
    [0.07, 0.79],
    [0.14, 0.87],
    [0.17, 0.56],
    [-0.15, 0.19],
  ],
  [
    [-0.17, 0.76],
    [0.14, 0.77],
    [0.07, 0.37],
    [-0.16, 0.32],
    [0.19, 0.14],
  ],
];

function inscriptions(out, level) {
  const rows = level === 2 ? 13 : 24;
  const columns = 10;
  // Visual tone and column rhythm of the surviving engraving, without a legible transcription.
  for (let side = -1; side <= 1; side += 2) {
    const v = side * 0.1517;
    for (let col = 0; col < columns; col++) {
      for (let row = 0; row < rows; row++) {
        const j = col * 51 + row * 19 + side * 23 + 819;
        if (j % 29 < 2) continue;
        const u = -0.275 + 0.061 * col + 0.005 * variation(j);
        const y = 0.665 + row * (1.22 / rows) + 0.007 * variation(j + 13);
        const path = details[(row * 3 + col * 7 + (j % 5)) % details.length];
        const p = (x, dy) => [u + side * x * 0.075, y + dy * 0.038, v];
        stroke(
          out,
          path.map(([x, dy]) => p(x, dy)),
          0.0018,
          incisionColors[j % 4],
        );
        if (level === 3) {
          stroke(out, [p(-0.2, 0.46), p(0.21, 0.49)], 0.00153, incisionColors[(j + 2) % 4]);
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      const u = -0.205 + i * 0.205;
      const p = (x, y) => [side * (u + x * 0.119), 1.977 + y * 0.154, v];
      const shapes = [
        [
          [-0.27, 0.6],
          [0.22, 0.6],
          [0.22, 0.08],
          [-0.23, 0.08],
          [-0.27, 0.6],
        ],
        [
          [-0.23, 0.38],
          [0.24, 0.42],
        ],
        [
          [-0.18, 0.82],
          [0.19, 0.84],
        ],
        [
          [0, 0.94],
          [0.01, 0.04],
        ],
      ];
      for (const path of shapes) {
        stroke(
          out,
          path.map(([x, y]) => p(x, y)),
          0.003,
          incisionColors[(i + 1) % 4],
        );
      }
    }
  }
}

function build(out, level) {
  stone(
    out,
    'granite',
    [
      [0.668, 0.488, -0.2, 0.026],
      [0.677, 0.499, 0.01, 0.036],
      [0.673, 0.492, 0.321, 0.033],
      [0.655, 0.479, 0.381, 0.042],
      [0.6, 0.44, 0.465, 0.048],
      [0.511, 0.353, 0.522, 0.05],
      [0.438, 0.273, 0.536, 0.043],
    ],
    [
      [baseColors[0], baseColors[0], baseColors[1], baseColors[0]],
      [baseColors[0], baseColors[1], baseColors[0], baseColors[0]],
      [baseColors[1], baseColors[1], baseColors[3], baseColors[0]],
      [baseColors[2], baseColors[1], baseColors[3], baseColors[3]],
      [baseColors[2], baseColors[2], baseColors[2], baseColors[1]],
      [baseColors[3], baseColors[3], baseColors[4], baseColors[2]],
    ],
    baseColors[2],
  );
  stone(
    out,
    'marble',
    [
      [0.34, 0.14, 0.532, 0.011],
      [0.35, 0.15, 0.546, 0.014],
      [0.35, 0.15, 2.2, 0.014],
      [0.338, 0.139, 2.216, 0.012],
    ],
    [
      [marbleColors[1], marbleColors[0], marbleColors[1], marbleColors[0]],
      [marbleColors[3], marbleColors[2], marbleColors[0], marbleColors[4]],
      [marbleColors[1], marbleColors[0], marbleColors[1], marbleColors[0]],
    ],
    marbleColors[1],
  );
  crown(out, level);
  if (level > 0) carvedShoulder(out, level);
  if (level > 1) inscriptions(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
