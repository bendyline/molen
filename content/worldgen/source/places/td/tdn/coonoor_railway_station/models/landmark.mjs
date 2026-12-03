import { createRequire } from 'node:module';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../coonoor-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.89 },
  cream: { slot: 'trim', graph: 'wood_plain', roughness: 0.89 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.91 },
  window: { slot: 'window', graph: 'glass_frit_triangular', roughness: 0.57 },
  name: { slot: 'trim', localRef: 'coonoor-station-lettering', roughness: 0.8 },
};
const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { default: earcut } = require('earcut');
const { origin, along, across } = plan.frame;
const rgbStone = rgb('716456'),
  darkStone = rgb('504940'),
  mortar = rgb('a19780');
const tile = rgb('a5533d'),
  ridge = rgb('a8624d'),
  cream = rgb('ded7c2'),
  creamShade = rgb('ada594');
const glass = rgb('3f4b45'),
  iron = rgb('445760'),
  charcoal = rgb('272823');
const tint = (color, factor) => color.map((value) => value * factor);
const shade = (i) => ((i * 741 + 355) % 783) / 782;
const G = (u, z) => origin.map((v, i) => v + u * along[i] + z * across[i]);
const F = (u, z, du, dz) =>
  facade(
    G(u, z),
    along.map((v, i) => v * du + across[i] * dz),
  );
const P = (u, z, y) => {
  const [x, v] = G(u, z);
  return [x, y, v];
};
const base = F(0, 0, 1, 0);
const b = (out, slot, x, X, z, Z, y, Y, c) => fbox(out, slot, base, x, X, y, Y, z, Z, c);
const fill = (out, slot, f, shape, d, color, holes = []) => {
  const points = shape.concat(...holes);
  let start = shape.length;
  const offsets = holes.map((hole) => {
    const index = start;
    start += hole.length;
    return index;
  });
  const indices = earcut(points.flat(), offsets);
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((j) => f.P(...points[j], d));
    tri(out, slot, p[0], p[1], p[2], color);
  }
};
const panel = (out, slot, f, x, X, y, Y, d, c) =>
  quad4(out, slot, f.P(x, y, d), f.P(X, y, d), f.P(X, Y, d), f.P(x, Y, d), c);
const circle = (x, y, r, h, n) =>
  Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((i * 2 * Math.PI) / n),
    y + h * Math.sin((i * 2 * Math.PI) / n),
  ]);
const arc = ({ x, half, spring, rise }, n, inset = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (1 - i / n) * Math.PI;
    return [x + (half + inset) * Math.cos(a), spring + (rise + inset) * Math.sin(a)];
  });
const shell = (out, slot, f, path, d, D, c) => {
  for (let i = 1; i < path.length; i++) {
    const p = path[i - 1],
      q = path[i];
    quad4(out, slot, f.P(...p, d), f.P(...q, d), f.P(...q, D), f.P(...p, D), c);
  }
};
const band = (out, slot, f, path, edge, d, c, joints = false) => {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      A = edge[i - 1],
      B = edge[i];
    quad4(
      out,
      slot,
      f.P(...a, d),
      f.P(...b, d),
      f.P(...B, d),
      f.P(...A, d),
      tint(c, 0.87 + 0.2 * shade(i)),
    );
    if (joints) {
      const [x, y] = a,
        [X, Y] = A,
        w = 0.016;
      quad4(
        out,
        'trim',
        f.P(x - w, y, d + 0.006),
        f.P(x + w, y, d + 0.006),
        f.P(X + w, Y, d + 0.006),
        f.P(X - w, Y, d + 0.006),
        mortar,
      );
    }
  }
};

function arcade(out, f, left, right, low, high, arches, detail, thick = 0.68) {
  const shape = [
    [left, low],
    [right, low],
    [right, high],
    [left, high],
  ];
  const n = [6, 8, 12, 18][detail];
  const holes = arches.map((a) => [[a.x - a.half, a.base], ...arc(a, n), [a.x + a.half, a.base]]);
  fill(out, 'stone', f, shape, 0, rgbStone, holes);
  for (let i = 0; i < arches.length; i++) {
    const a = arches[i],
      rim = arc(a, n),
      surround = arc(a, n, 0.23);
    shell(out, 'stone', f, holes[i], -thick, 0.01, darkStone);
    band(out, 'stone', f, rim, surround, 0.012, rgbStone, detail > 1);
    for (const s of [-1, 1]) {
      const x = a.x + s * (a.half + 0.09);
      fbox(
        out,
        'trim',
        f,
        x - 0.19,
        x + 0.19,
        a.spring - 0.075,
        a.spring + 0.05,
        -0.07,
        0.065,
        creamShade,
      );
    }
  }
  shell(out, 'stone', f, shape.concat([shape[0]]), 0, -thick, darkStone);
}

function arcadeCoursing(out, f, left, right, low, high, arches, detail) {
  if (detail < 2) return;
  const course = 0.337,
    block = 0.79,
    gap = 0.032;
  const visible = (y, h) => {
    const clear = [];
    let last = left + 0.019;
    for (const a of arches) {
      const q = Math.max(0, y - a.spring) / (a.rise + 0.23);
      if (y + h < a.base - 0.007 || q >= 1) continue;
      const wide = (a.half + 0.244) * Math.sqrt(1 - q * q);
      if (a.x - wide > last) clear.push([last, a.x - wide]);
      last = a.x + wide;
    }
    if (right - last > 0.025) clear.push([last, right - 0.017]);
    return clear;
  };
  for (let row = 1, y = low + course; y + gap < high; y += course, row++) {
    for (const [u, v] of visible(y, gap)) panel(out, 'trim', f, u, v, y, y + gap, 0.007, mortar);
    for (const [u, v] of visible(y - course + gap, course - gap)) {
      const offset = (row % 2) * 0.5;
      for (let i = Math.ceil((u - left) / block - offset); ; i++) {
        const x = left + (i + offset) * block + 0.1 * (shade(i + row * 23) - 0.5);
        if (x + gap >= v) break;
        if (x > u + 0.02)
          panel(
            out,
            'trim',
            f,
            x,
            x + gap,
            y - course + gap,
            y,
            0.007,
            tint(mortar, 0.9 + 0.08 * shade(i)),
          );
      }
    }
  }
}

function sash(out, f, x, y, w, h, detail, arched = true) {
  const top = y + h,
    spring = top - (arched ? 0.27 : 0),
    half = w * 0.5;
  const head = arched
    ? arc({ x, half, spring, rise: 0.27 }, detail > 1 ? 8 : 5)
    : [
        [x - half, top],
        [x + half, top],
      ];
  const shape = [[x - half, y], ...head, [x + half, y]];
  fill(out, 'window', f, shape, 0.011, glass);
  if (arched) {
    band(
      out,
      'trim',
      f,
      head,
      arc({ x, half, spring, rise: 0.27 }, detail > 1 ? 8 : 5, 0.13),
      0.04,
      cream,
    );
  }
  if (detail === 0) return;
  for (const u of [x - half, x + half])
    fbox(out, 'cream', f, u - 0.046, u + 0.046, y, spring, 0, 0.075, cream);
  fbox(out, 'trim', f, x - half - 0.12, x + half + 0.12, y - 0.064, y + 0.035, 0, 0.14, creamShade);
  if (detail > 1) {
    fbox(out, 'cream', f, x - 0.03, x + 0.03, y, spring - 0.01, 0.012, 0.054, cream);
    for (const v of [y + 0.37 * h, y + 0.72 * h])
      panel(out, 'cream', f, x - half, x + half, v - 0.026, v + 0.026, 0.051, cream);
  }
}

function verge(out, f, x, y, z, peak, run, detail) {
  const steps = detail > 1 ? Math.ceil(run / 0.31) : Math.ceil(run / 0.65);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < steps; i++) {
      const s = i / steps,
        t = (i + 1) / steps;
      const u = x + sign * run * s,
        v = x + sign * run * t;
      const h = peak + (y - peak) * s,
        j = peak + (y - peak) * t;
      const points = [
        [u, h],
        [v, j],
        [v, j - 0.14],
        [(u + v) * 0.5, (h + j) * 0.5 - 0.22],
        [u, h - 0.14],
      ];
      fill(out, 'cream', f, points, z, cream);
    }
  }
}

const letters = {
  C: [
    [
      [3, 5],
      [1, 5],
      [0, 4],
      [0, 1],
      [1, 0],
      [3, 0],
    ],
  ],
  O: [
    [
      [1, 0],
      [0, 1],
      [0, 4],
      [1, 5],
      [2, 5],
      [3, 4],
      [3, 1],
      [2, 0],
      [1, 0],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 5],
      [3, 0],
      [3, 5],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 5],
      [2, 5],
      [3, 4],
      [3, 3],
      [2, 2.6],
      [0, 2.6],
    ],
    [
      [1.4, 2.6],
      [3, 0],
    ],
  ],
};
function name(out, f, x, y) {
  let u = x;
  for (const letter of 'COONOOR') {
    for (const path of letters[letter])
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1],
          b = path[j],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          l = Math.hypot(dx, dy);
        const U = u + 0.132 * a[0],
          V = y + 0.148 * a[1],
          X = u + 0.132 * b[0],
          Y = y + 0.148 * b[1],
          o = 0.036;
        const p = f.P(U - (dy / l) * o, V + (dx / l) * o, 0.039),
          q = f.P(U + (dy / l) * o, V - (dx / l) * o, 0.039);
        quad4(
          out,
          'name',
          p,
          q,
          f.P(X + (dy / l) * o, Y - (dx / l) * o, 0.039),
          f.P(X - (dy / l) * o, Y + (dx / l) * o, 0.039),
          rgb('38a367'),
        );
      }
    u += 0.56;
  }
}

function street(out, detail) {
  const deck = plan.floorLevels.street,
    front = F(0, 11.93, 1, 0),
    backPorch = F(0, 8.96, 1, 0);
  const arches = [
    { x: 7.2, half: 2.39, base: deck, spring: 3.48, rise: 1.58 },
    { x: 15.28, half: 2.6, base: deck, spring: 3.48, rise: 1.61 },
  ];
  const entry = [{ x: 26.43, half: 2.52, base: deck, spring: 3.86, rise: 1.86 }];
  arcade(out, front, 0.2, 21.03, deck - 0.31, 5.39, arches, detail);
  arcade(out, front, 21.03, 32.14, deck - 0.31, 7.38, entry, detail, 0.81);
  arcadeCoursing(out, front, 0.2, 21.03, deck - 0.31, 5.31, arches, detail);
  arcadeCoursing(out, front, 21.03, 32.14, deck - 0.31, 5.96, entry, detail);
  const facadeLimit = 32.12;
  b(out, 'stone', 0.22, facadeLimit, 8.63, 11.92, deck - 0.252, deck, creamShade);
  b(out, 'stone', 0.16, 21.05, 8.32, 8.96, deck, 7.82, darkStone);
  b(out, 'stone', 21.07, 32.11, 5.7, 9.3, deck + 0.26, 7.33, darkStone);
  const inner = F(0, 9.305, 1, 0);
  panel(out, 'stone', inner, 23.3, 29.55, deck + 0.25, 6.08, 0.006, tint(darkStone, 0.6));
  fbox(out, 'trim', inner, 23.6, 29.27, deck - 0.028, deck + 0.13, 0.003, 0.62, creamShade);
  fbox(out, 'trim', inner, 23.6, 29.27, deck + 0.09, deck + 0.25, 0.003, 0.3, creamShade);
  // The arcade remains open under the lower tiled roof; the elevated railway hall supplies the back wall.
  fbox(out, 'trim', front, 0.21, 21.01, 5.252, 5.396, -0.55, 0.015, creamShade);
  fbox(out, 'trim', front, 21.1, 32.16, 5.98, 6.13, -0.48, 0.018, creamShade);
  const portico = F(0, 9.01, 1, 0);
  for (const u of [3.39, 18.92]) sash(out, backPorch, u, 5.68, 1.16, 1.57, detail);
  for (const u of [3.2, 7.2, 15.3, 19.25]) sash(out, portico, u, 2.89, 1.15, 1.42, detail, false);
  sash(out, front, 26.43, 6.31, 2.46, 1.08, detail);
  for (const s of [-1, 1]) sash(out, front, 26.43 + s * 3.38, 6.38, 1.08, 0.98, detail);
  const gable = F(0, 11.939, 1, 0),
    oval = circle(26.43, 8.43, 0.47, 0.57, detail > 1 ? 24 : 12);
  fill(out, 'window', gable, oval, 0.009, charcoal);
  fill(out, 'trim', gable, circle(26.43, 8.43, 0.58, 0.7, oval.length), 0.025, cream, [oval]);
  if (detail > 0) {
    verge(out, gable, 26.43, 7.33, 0.014, 9.63, 5.53, detail);
    name(out, backPorch, 9.05, 6.18);
    for (let i = 0; i < 48; i += detail > 1 ? 1 : 3) {
      const u = 0.28 + i * 0.429;
      fill(
        out,
        'cream',
        front,
        [
          [u, 5.4],
          [u + 0.18, 5.4],
          [u + 0.18, 5.236],
          [u + 0.087, 5.166],
          [u, 5.236],
        ],
        0.037,
        cream,
      );
    }
  }
  b(out, 'stone', 0.15, 0.61, 8.85, 11.9, deck - 0.29, 5.34, rgbStone);
  b(out, 'stone', 31.84, 32.15, 8.82, 11.88, deck - 0.29, 7.33, rgbStone);
}

function track(out, detail) {
  const f = F(0, 2.77, -1, 0),
    floor = plan.floorLevels.track;
  b(out, 'stone', 0.1, 33.27, 2.74, 3.22, floor, 7.34, rgbStone);
  b(out, 'trim', 0.14, 33.22, 0.034, 2.74, floor - 0.27, floor, creamShade);
  for (let i = 0; i < 9; i++) {
    const x = -1.63 - i * 3.75;
    sash(out, f, x, 5.33, 1.31, 1.62, detail);
    if (i % 3 === 1 && detail > 0) {
      fbox(out, 'cream', f, x - 0.55, x + 0.55, floor, 3.15, 0, 0.027, creamShade);
      panel(out, 'window', f, x - 0.45, x + 0.45, 2.23, 2.96, 0.035, glass);
    } else {
      sash(out, f, x, 1.64, 1.22, 1.26, detail, false);
    }
  }
  const columnX = [0.55, 4.57, 8.61, 12.63, 16.65, 20.7, 24.72, 28.76, 32.74];
  for (const u of columnX) {
    b(out, 'iron', u - 0.078, u + 0.078, 0.32, 0.484, floor, 3.79, iron);
    if (detail > 0) {
      b(out, 'trim', u - 0.112, u + 0.112, 0.275, 0.524, floor, floor + 0.17, creamShade);
      b(out, 'iron', u - 0.14, u + 0.14, 0.31, 0.51, 3.64, 3.8, iron);
      if (detail > 1) {
        const bracket = F(0, 0.4, 1, 0);
        fill(
          out,
          'iron',
          bracket,
          [
            [u, 3.26],
            [u + 0.45, 3.76],
            [u + 0.18, 3.76],
            [u, 3.46],
          ],
          0.05,
          iron,
        );
        fill(
          out,
          'iron',
          bracket,
          [
            [u, 3.26],
            [u - 0.45, 3.76],
            [u - 0.18, 3.76],
            [u, 3.46],
          ],
          0.052,
          iron,
        );
      }
    }
  }
  b(out, 'stone', 0.18, 0.56, 3.2, 8.82, 0.02, 7.34, rgbStone);
  b(out, 'stone', 32.09, 32.53, 3.15, 8.85, 0.02, 7.34, rgbStone);
  for (const z of [4.44, 6.94]) {
    sash(out, F(0.169, 0, 0, 1), z, 5.39, 1.03, 1.47, detail);
    sash(out, F(32.54, 0, 0, -1), -z, 5.39, 1.04, 1.47, detail);
  }
  b(out, 'stone', 32.53, 38.23, 2.756, 9.452, -0.63, 4.67, rgbStone);
  for (const u of [34.01, 36.87]) {
    sash(out, F(0, 9.456, 1, 0), u, 2.31, 1.23, 1.48, detail);
    sash(out, F(0, 2.751, -1, 0), -u, 1.38, 1.08, 1.22, detail, false);
  }
}

function leanRoof(out, x, X, z, Z, y, Y, detail) {
  const a = P(x, z, y),
    b = P(X, z, y),
    c = P(X, Z, Y),
    d = P(x, Z, Y);
  quad4(out, 'tile', a, d, c, b, tile);
  quad4(
    out,
    'cream',
    P(x, z, y - 0.087),
    P(X, z, y - 0.087),
    P(X, Z, Y - 0.087),
    P(x, Z, Y - 0.087),
    creamShade,
  );
  const delta = Y - y;
  if (detail > 1) {
    const n = Math.floor((Z - z) * 4.6);
    for (let j = 1; j < n; j++) {
      const s = j / n,
        v = z + (Z - z) * s,
        h = y + delta * s;
      quad4(
        out,
        'tile',
        P(x, v, h + 0.023),
        P(x, v + 0.014, h + 0.024),
        P(X, v + 0.014, h + 0.024),
        P(X, v, h + 0.023),
        tint(tile, 0.74 + 0.14 * shade(j)),
      );
    }
  }
}
function roof(out, detail) {
  gableRoof(out, 'tile', G(0.26, 6.42), G(32.05, 6.42), 6.64, 7.35, 9.17, tile, {
    overhang: 0.13,
    endSlot: 'stone',
    endColor: rgbStone,
  });
  gableRoof(out, 'tile', G(26.43, 6.02), G(26.43, 11.95), 10.62, 7.37, 9.63, ridge, {
    overhang: 0.13,
    endSlot: 'stone',
    endColor: rgbStone,
    ends: [false, true],
  });
  gableRoof(out, 'tile', G(32.4, 6.07), G(38.08, 6.07), 6.28, 4.73, 6.12, tile, {
    overhang: 0.19,
    endSlot: 'stone',
    endColor: rgbStone,
    ends: [false, true],
  });
  leanRoof(out, 0.16, 32.98, 0.08, 3.08, 3.71, 4.76, detail);
  leanRoof(out, 0.14, 21.09, 8.82, 11.94, 6.33, 5.4, detail);
  if (detail > 0) {
    b(out, 'cream', 0.17, 33.0, 0.04, 0.107, 3.63, 3.76, creamShade);
    b(out, 'cream', 0.17, 20.99, 11.9, 11.965, 5.33, 5.46, cream);
    b(out, 'cream', 0.15, 20.85, 9.75, 9.815, 7.22, 7.39, creamShade);
  }
}

function build(out, detail) {
  extrude(out, 'stone', plan.outline, -2.38, -0.13, darkStone, { top: false });
  track(out, detail);
  street(out, detail);
  roof(out, detail);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export function buildMaster(out) {
  buildCloseup(out);
}
