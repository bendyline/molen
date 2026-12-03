import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const clinker = [0.4, 0.262, 0.209];
const darkerClinker = [0.36, 0.237, 0.179];
const redMullion = [0.45, 0.249, 0.182];
const roof = [0.19, 0.2, 0.2];
const windowRecess = [0.115, 0.114, 0.108];
const letterColor = [0.93, 0.86, 0.72];
const glassColors = [
  [0.17, 0.205, 0.219],
  [0.19, 0.22, 0.223],
  [0.145, 0.175, 0.187],
];
const emitBox = (out, slot, lo, hi, color) => box(out, slot, lo, hi, color);

function facade(out, a, b, low, high, offset, level, { bays, rows, inset = 0.08 }) {
  const x = b[0] - a[0],
    z = b[1] - a[1],
    span = Math.hypot(x, z);
  const outward = [z / span, 0, -x / span];
  const point = (p, y, k = offset) => [
    a[0] + p * x + k * outward[0],
    y,
    a[1] + p * z + k * outward[2],
  ];
  const sheet = (slot, left, right, bottom, top, color, depth = offset) =>
    quad(
      out,
      slot,
      [
        point(left, bottom, depth),
        point(right, bottom, depth),
        point(right, top, depth),
        point(left, top, depth),
      ],
      outward,
      color,
    );
  if (level === 0) {
    sheet('window', 0, 1, low, high, glassColors[0]);
    return;
  }
  sheet('window', 0, 1, low, high, windowRecess);
  const gutters = inset / span;
  const story = (high - low) / rows;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < bays; i++) {
      sheet(
        'window',
        i / bays + gutters,
        (i + 1) / bays - gutters,
        low + j * story + inset,
        low + (j + 1) * story - inset,
        glassColors[(i + 2 * j) % glassColors.length],
        offset + 0.02,
      );
    }
  }
  const mullion = (a, b, d = 0.11) => beam(out, 'steel', a, b, d, d, redMullion);
  if (level === 1) return;
  for (const p of [0, 1])
    mullion(point(p, low, offset + 0.045), point(p, high, offset + 0.045), 0.15);
  for (let j = 0; j <= rows; j++) {
    const y = low + j * story;
    mullion(point(0, y, offset + 0.045), point(1, y, offset + 0.045), 0.12);
  }
  for (let i = 1; i < bays; i++) {
    const p = i / bays;
    mullion(point(p, low, offset + 0.045), point(p, high, offset + 0.045), 0.084);
  }
  for (let j = 0; j < rows; j++) {
    const y = low + (j + 0.73) * story;
    mullion(point(0, y, offset + 0.045), point(1, y, offset + 0.045), 0.073);
  }
}

const characters = {
  Z: [
    [
      [0.05, 0.89],
      [0.13, 1],
      [0.77, 0.97],
      [0.16, 0.16],
      [0.62, 0.22],
      [0.79, 0.14],
    ],
    [
      [0.09, 0.08],
      [0.27, 0.21],
      [0.61, 0.04],
      [0.79, 0.17],
    ],
    [
      [0.29, 0.52],
      [0.59, 0.54],
    ],
  ],
  o: [
    [
      [0.18, 0.09],
      [0.05, 0.22],
      [0.05, 0.56],
      [0.29, 0.68],
      [0.54, 0.57],
      [0.54, 0.19],
      [0.32, 0.07],
      [0.18, 0.09],
    ],
  ],
  l: [
    [
      [0.19, 0.89],
      [0.32, 1],
      [0.25, 0.8],
      [0.25, 0.17],
      [0.42, 0.09],
    ],
  ],
  v: [
    [
      [0.04, 0.62],
      [0.14, 0.67],
      [0.25, 0.58],
      [0.26, 0.14],
      [0.42, 0.07],
      [0.57, 0.25],
      [0.62, 0.6],
    ],
  ],
  e: [
    [
      [0.11, 0.39],
      [0.51, 0.53],
      [0.34, 0.67],
      [0.11, 0.55],
      [0.11, 0.21],
      [0.33, 0.08],
      [0.55, 0.17],
    ],
  ],
  r: [
    [
      [0.03, 0.6],
      [0.16, 0.67],
      [0.24, 0.51],
      [0.24, 0.11],
    ],
    [
      [0.24, 0.49],
      [0.4, 0.65],
      [0.58, 0.55],
    ],
  ],
  i: [
    [
      [0.12, 0.6],
      [0.25, 0.67],
      [0.23, 0.19],
      [0.38, 0.1],
    ],
    [
      [0.23, 0.83],
      [0.27, 0.9],
    ],
  ],
  n: [
    [
      [0.02, 0.6],
      [0.15, 0.66],
      [0.24, 0.55],
      [0.24, 0.09],
    ],
    [
      [0.24, 0.5],
      [0.43, 0.66],
      [0.58, 0.54],
      [0.59, 0.16],
      [0.68, 0.09],
    ],
  ],
};
const widths = { Z: 0.95, o: 0.73, l: 0.46, v: 0.77, e: 0.69, r: 0.66, i: 0.43, n: 0.79 };

function makeSign(out, level) {
  const word = 'Zollverein';
  const height = 1.5;
  const size = [...word].reduce((n, c) => n + widths[c], 0) * height;
  let left = size / 2 - 0.16;
  for (const c of word) {
    for (const path of characters[c]) {
      for (let i = 0; i < path.length - 1; i++) {
        const [ax, ay] = path[i],
          [bx, by] = path[i + 1];
        const p = (u, v) => [11.79, 21.02 + height * v, left - height * u];
        const width = 0.089 + 0.042 * Math.abs(by - ay);
        if (level === 1) {
          const d = Math.hypot(bx - ax, by - ay);
          const h = width / (2 * height * d);
          const s = (by - ay) * h,
            t = (ax - bx) * h;
          quad(
            out,
            'letter',
            [p(ax - s, ay - t), p(bx - s, by - t), p(bx + s, by + t), p(ax + s, ay + t)],
            [1, 0, 0],
            letterColor,
          );
        } else {
          beam(out, 'letter', p(ax, ay), p(bx, by), width, 0.079, letterColor);
        }
      }
    }
    left -= widths[c] * height;
  }
}

function shaftWalls(out, level) {
  emitBox(out, 'brick', [-13.71, -0.71, -8.144], [18.59, 16.26, 8.497], clinker);
  emitBox(out, 'brick', [18.59, -0.71, -5.958], [19.31, 16.26, 8.457], clinker);
  emitBox(out, 'brick', [-12.95, 16.21, -7.98], [11.74, 23.16, 8.07], darkerClinker);
  emitBox(out, 'roof', [-13.75, 16.24, -8.172], [18.635, 16.44, 8.527], roof);
  emitBox(out, 'roof', [18.635, 16.24, -6], [19.35, 16.44, 8.492], roof);
  emitBox(out, 'roof', [-12.99, 23.15, -8.05], [11.77, 23.4, 8.134], roof);
  emitBox(out, 'foundation', [-13.76, -0.69, -8.2], [18.62, 0.22, 8.54], [0.42, 0.37, 0.31]);
  // Distinct higher window bank and setback of the lower winding hall roof.
  facade(out, [11.74, -3.37], [11.74, 3.25], 16.68, 20.72, 0.02, level, {
    bays: level > 1 ? 9 : 4,
    rows: 2,
  });
  facade(out, [19.31, -3.55], [19.31, 3.42], 3.0, 14.32, 0.02, level, {
    bays: level > 1 ? 10 : 4,
    rows: 4,
  });
  facade(out, [-13.71, 4.06], [-13.71, -3.9], 2.79, 15.11, 0.03, level, {
    bays: level > 1 ? 10 : 4,
    rows: 4,
  });
  facade(out, [-12.95, 4.02], [-12.95, -3.72], 17.09, 21.42, 0.02, level, {
    bays: level > 1 ? 8 : 4,
    rows: 2,
  });
  for (const side of [-1, 1]) {
    const ribbon = (x0, x1, h0, h1, bays, rows, high = false) => {
      const z = side === 1 ? (high ? 8.07 : 8.497) : high ? -7.98 : -8.144;
      const [a, b] =
        side === -1
          ? [
              [x0, z],
              [x1, z],
            ]
          : [
              [x1, z],
              [x0, z],
            ];
      facade(out, a, b, h0, h1, 0.022, level, { bays, rows });
    };
    ribbon(-11.62, -4.22, 3.1, 14.85, level > 1 ? 8 : 3, 4);
    ribbon(-2.05, 4.36, 3.2, 14.85, level > 1 ? 6 : 3, 4);
    ribbon(6.55, 13.81, 3.1, 14.3, level > 1 ? 7 : 3, 4);
    ribbon(-9.24, 8.26, 17.34, 21.44, level > 1 ? 18 : 5, 2, true);
    if (level === 0) continue;
    for (const x of [-13.65, -3.24, 5.54, 15.44, 18.56]) {
      beam(
        out,
        'steel',
        [x, 0.24, side * 8.313 + (side === 1 ? 0.23 : 0.13)],
        [x, 16.42, side * 8.313 + (side === 1 ? 0.23 : 0.13)],
        0.151,
        0.138,
        redMullion,
      );
    }
    for (const y of [5.81, 10.86, 15.6, 16.37]) {
      beam(
        out,
        'steel',
        [-13.72, y, side * 8.313 + (side === 1 ? 0.23 : 0.13)],
        [18.62, y, side * 8.313 + (side === 1 ? 0.23 : 0.13)],
        0.126,
        0.104,
        redMullion,
      );
    }
  }
  if (level >= 1) {
    for (const y of [5.85, 10.88, 15.6, 16.38])
      beam(out, 'steel', [19.355, y, -5.98], [19.355, y, 8.51], 0.145, 0.118, redMullion);
    for (const u of [-6.0, -3.8, 3.74, 8.5])
      beam(out, 'steel', [19.348, 0.2, u], [19.348, 16.39, u], 0.15, 0.123, redMullion);
    for (const v of [-7.94, -3.63, 3.5, 8.08])
      beam(out, 'steel', [11.783, 16.39, v], [11.783, 23.39, v], 0.125, 0.14, redMullion);
    for (const y of [16.44, 20.9, 23.39])
      beam(out, 'steel', [11.784, y, -8.03], [11.784, y, 8.12], 0.127, 0.15, redMullion);
    makeSign(out, level);
  }
  if (level >= 2) {
    emitBox(out, 'steel', [18.5, 0.11, -5.572], [19.34, 2.95, -3.85], redMullion);
    emitBox(out, 'window', [19.341, 0.23, -5.45], [19.37, 2.78, -3.97], windowRecess);
    emitBox(out, 'steel', [8.94, 23.39, -5.26], [10.44, 23.92, -3.94], roof);
    emitBox(out, 'steel', [-8.41, 23.39, 4.47], [-7.08, 24.08, 5.79], roof);
  }
}

export function buildShaftHall(out, level) {
  shaftWalls(out, level);
}
