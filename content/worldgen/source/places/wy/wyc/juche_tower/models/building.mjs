/**
 * The Tower of the Juche Idea on the east bank of the Taedong, Pyongyang (1982): a tapering shaft of white
 * granite in eighteen stages, each with a broad slab standing out on all four sides and a carved ledge at
 * the corners, on a stepped base; over it a gilt bowl with the faceted red flame, 170 m in all. Before it
 * the double stair down to the river front with the pedestal of the bronze group, which is only massed:
 * three plain figures holding up a hammer, a brush and a sickle.
 *
 * Frame (footprint.json): +Z looks west over the river, along the axis of the square on the far bank; +X is
 * south; Y = 0 is the terrace round the base and the forecourt before the stair lies 3.6 m lower. Stage
 * heights and widths are the mapped building parts. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  pave: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  gilt: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.7 },
  flame: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  bronze: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55, metallic: 0.35 },
};

const STONE = rgb('dcdad2'),
  STONE_B = rgb('cfcdc6'),
  STONE_C = rgb('e6e4dd'),
  SHADE = rgb('b3b1aa'),
  LEDGE = rgb('c4c2ba'),
  BASE = rgb('d6d2c6'),
  STEP = rgb('bdbab1'),
  GOLD = rgb('e0b040'),
  RED = [rgb('b5232b'), rgb('c43338'), rgb('9d1b25'), rgb('cf4a45')],
  SEAM = rgb('c99a4a'),
  BRONZE = rgb('7d5238'),
  BRONZE_DARK = rgb('5f3d2b'),
  DARK = rgb('4a4744'),
  HEDGE = rgb('4f6b3a');

const C = [0.35, 0.45];
const pick = (detail, ...values) => values[detail];
/** Height of a stage's slabs, half the shaft across the slabs, half the core, half a slab's width. */
const STAGES = [
  [15, 9.75, 7.75, 5.5],
  [26, 9.35, 7.3, 5.1],
  [36, 9.05, 7, 5],
  [45.75, 8.65, 6.75, 4.75],
  [54.75, 8.3, 6.4, 4.65],
  [63.5, 7.95, 6.15, 4.45],
  [72, 7.65, 6, 4.25],
  [80, 7.4, 5.75, 4.15],
  [87.5, 7.1, 5.55, 3.95],
  [94.5, 6.75, 5.25, 3.75],
  [101.25, 6.5, 5.05, 3.6],
  [107.75, 6.2, 4.75, 3.45],
  [114, 5.9, 4.6, 3.3],
  [120, 5.6, 4.4, 3.2],
  [125.75, 5.35, 4.15, 2.95],
  [131.25, 5.05, 3.95, 2.85],
  [136.25, 4.8, 3.65, 2.6],
  [144.75, 4.5, 3.45, 2.5],
];
const FOOT = 12.1;
/** The four sides: front (river), south, back, north; half is the distance of the wall from the axis. */
const side = (k, half) =>
  [
    facade([C[0], C[1] + half], [1, 0]),
    facade([C[0] + half, C[1]], [0, -1]),
    facade([C[0], C[1] - half], [-1, 0]),
    facade([C[0] - half, C[1]], [0, 1]),
  ][k];

/** A square frustum round the axis from [y0, half0] to [y1, half1]. */
function frustum(out, slot, y0, h0, y1, h1, color) {
  for (let k = 0; k < 4; k++) {
    const A = side(k, h0),
      B = side(k, h1);
    quad4(out, slot, A.P(-h0, y0, 0), A.P(h0, y0, 0), B.P(h1, y1, 0), B.P(-h1, y1, 0), color);
  }
}
const lid = (out, slot, y, h, color, up = true) => {
  const p = [
    [C[0] - h, y, C[1] + h],
    [C[0] + h, y, C[1] + h],
    [C[0] + h, y, C[1] - h],
    [C[0] - h, y, C[1] - h],
  ];
  quad4(out, slot, ...(up ? p : p.reverse()), color);
};
/** A repeatable value from 0 to 1 for two whole numbers. */
const speck = (a, b) => {
  const n = (a * 7919 + b * 104729 + a * b * 31) % 1009;
  return ((n * n + 17 * n) % 1009) / 1009;
};

/** Slabs of a slightly different stone in the courses of a wall, u within ±half. */
function courses(out, F, half, y0, y1, seed) {
  const rows = Math.floor((y1 - y0 - 0.6) / 1.05);
  for (let r = 0; r < rows; r++) {
    const n = Math.max(2, Math.round((half * 2) / 2.3)),
      w = (half * 2) / n;
    for (let i = 0; i < n; i++) {
      const v = speck(seed * 13 + r, i + seed);
      if (v > 0.42) continue;
      const off = (r % 2) * w * 0.5,
        a = Math.max(-half + 0.1, -half + i * w + off - w * 0.25),
        b = Math.min(half - 0.1, a + w);
      const y = y0 + 0.3 + r * 1.05;
      quad4(out, 'granite', F.P(a, y, 0.06), F.P(b, y, 0.06), F.P(b, y + 1.02, 0.06), F.P(a, y + 1.02, 0.06), v > 0.2 ? STONE_B : STONE_C);
    }
  }
}

function shaft(out, detail) {
  STAGES.forEach(([top, half, core, slab], i) => {
    const y0 = i ? STAGES[i - 1][0] : FOOT;
    const inner = i ? STAGES[i - 1][0] - 0.7 : FOOT - 0.1,
      head = top - 0.7;
    // The core with its ledge; the wall leans in a little so every stage steps out again.
    const lean = i ? 0.12 : 0;
    if (detail < 2) {
      frustum(out, 'granite', inner - 0.1, core, head, core - lean, SHADE);
      frustum(out, 'granite', head - 0.9, core + 0.25, head, core + 0.45, LEDGE);
      lid(out, 'granite', head, core + 0.45, LEDGE);
    } else {
      frustum(out, 'granite', inner - 0.1, core, head - 1.1, core - lean, STONE_B);
      lid(out, 'granite', head - 1.1, core + 0.2, SHADE, false);
      frustum(out, 'granite', head - 1.1, core + 0.2, head - 0.6, core + 0.25, LEDGE);
      frustum(out, 'granite', head - 0.6, core + 0.25, head - 0.45, core + 0.5, SHADE);
      frustum(out, 'granite', head - 0.45, core + 0.5, head, core + 0.5, LEDGE);
      lid(out, 'granite', head, core + 0.5, LEDGE);
    }
    for (let k = 0; k < 4; k++) {
      const F = side(k, half),
        G = side(k, half - lean),
        deep = half - core + 0.6;
      // The slab: front, two edges, top.
      const p = (u, y, d) => (y > y0 + 0.01 ? G : F).P(u, y, d);
      quad4(out, 'granite', p(-slab, y0, 0), p(slab, y0, 0), p(slab, top, 0), p(-slab, top, 0), STONE);
      quad4(out, 'granite', p(slab, y0, 0), p(slab, y0, -deep), p(slab, top, -deep), p(slab, top, 0), STONE);
      quad4(out, 'granite', p(-slab, y0, -deep), p(-slab, y0, 0), p(-slab, top, 0), p(-slab, top, -deep), STONE);
      quad4(out, 'granite', p(-slab, top, 0), p(slab, top, 0), p(slab, top, -deep), p(-slab, top, -deep), LEDGE);
      if (!i || detail < 2) continue;
      // A dark joint under the head of the slab, a band of carving under the ledge on both sides.
      fbox(out, 'granite', G, -slab - 0.08, slab + 0.08, top - 0.42, top, -0.2, 0.12, LEDGE, { bottom: true });
      const W = side(k, core - lean);
      for (const s of [-1, 1]) {
        const a = Math.min(s * (slab - 0.1), s * (core - 0.05)),
          b = Math.max(s * (slab - 0.1), s * (core - 0.05));
        fbox(out, 'granite', W, a, b, head - 2.4, head - 1.25, -0.3, 0.16, STONE_C, { bottom: true });
        if (detail < 3) continue;
        const n = 3,
          w = (b - a) / n;
        for (let j = 0; j < n; j++) {
          const u = a + (j + 0.5) * w;
          fbox(out, 'granite', W, u - w * 0.36, u + w * 0.36, head - 2.2, head - 1.45, 0.1, 0.26, SHADE, { bottom: true });
        }
      }
      if (detail > 2) {
        courses(out, G, slab, y0 + 0.2, top - 0.4, i * 4 + k);
        fbox(out, 'granite', G, -slab, slab, y0, y0 + 0.35, -0.2, 0.18, STONE_B, { bottom: true });
      }
    }
  });
  // The fluted head under the bowl.
  frustum(out, 'granite', 143.9, 3.1, 146.6, 2.9, STONE_B);
  lid(out, 'granite', 146.6, 2.9, LEDGE);
  if (detail > 2)
    for (let k = 0; k < 4; k++) {
      const F = side(k, STAGES[17][1] - 0.12);
      for (let j = 0; j < 8; j++) {
        const u = -2.2 + (j + 0.5) * 0.55;
        fbox(out, 'granite', F, u - 0.18, u + 0.18, 142.1, 144.75, -0.15, 0.16, STONE_C, { bottom: true });
      }
    }
  // The name in gilt letters on the front and the back.
  if (detail > 1) for (const k of [0, 2]) letters(out, k);
}
/** The two syllables of the name, drawn as plain strokes. */
function letters(out, k) {
  const stroke = (F, u0, y0, u1, y1, w) => beam(out, 'gilt', F.P(u0, y0, 0.22), F.P(u1, y1, 0.22), w, 0.34, GOLD);
  const F = side(k, STAGES[14][1] - 0.05),
    a = 120.7; // ㅈ over ㅜ
  stroke(F, -1.6, a + 4, 1.6, a + 4, 0.55);
  stroke(F, 0, a + 3.9, -1.6, a + 2.2, 0.55);
  stroke(F, 0, a + 3.6, 1.6, a + 2.2, 0.55);
  stroke(F, -2.3, a + 1.5, 2.3, a + 1.5, 0.55);
  stroke(F, 0, a + 1.4, 0, a - 0.2, 0.55);
  const G = side(k, STAGES[11][1] - 0.05),
    b = 102.3; // ㅊ beside ㅔ
  stroke(G, -1.5, b + 4.5, -0.6, b + 4.2, 0.5);
  stroke(G, -2.3, b + 3.4, 0.2, b + 3.4, 0.5);
  stroke(G, -1, b + 3.3, -2.4, b + 0.9, 0.5);
  stroke(G, -1, b + 2.7, 0.2, b + 1, 0.5);
  stroke(G, 0.25, b + 2.3, 1.1, b + 2.3, 0.45);
  stroke(G, 1.25, b + 4.4, 1.25, b + 0.2, 0.5);
  stroke(G, 2.25, b + 4.8, 2.25, b - 0.2, 0.5);
}

/** The flame: a bulb of twisting folds that narrows, leans over and ends in tongues. */
const FOLDS = 5;
const PROFILE = [
  // [height, radius, lean toward +X, depth of the folds]
  [152.2, 3.9, 0, 0.02],
  [154.2, 5.1, 0, 0.09],
  [156.4, 5.75, 0, 0.14],
  [158.6, 5.6, 0, 0.17],
  [160.4, 4.9, 0.1, 0.19],
  [161.9, 3.9, 0.3, 0.2],
  [163.2, 2.75, 0.7, 0.2],
  [164.7, 2.85, 1.1, 0.22],
  [166.2, 2.7, 1.5, 0.25],
  [167.4, 2.2, 1.9, 0.3],
];
function torch(out, detail) {
  const n = pick(detail, 8, 12, 20, 30);
  const bowl = [[146.4, 2.95], [147.2, 2.75], [148.9, 2.75], [149.5, 3], [150, 3.9], [151, 4.5], [151.9, 4.75], [152.5, 4.75], [152.5, 4]];
  const cup = detail > 1 ? bowl : [bowl[0], bowl[2], bowl[5], bowl[7]];
  lathe(out, 'gilt', C, cup.map(([y, r]) => [y, r, r]), n, GOLD);
  const turn = (y) => (y - 152) * 0.115;
  const at = ([y, r, lean, fold], a) => {
    const w = Math.cos(FOLDS * (a - turn(y)));
    const q = r * (1 + fold * (w > 0 ? w : 0.8 * w));
    return [C[0] + lean + q * Math.cos(a), y + (y > 153 ? fold * 1.6 * Math.sin(FOLDS * (a - turn(y))) : 0), C[1] + q * Math.sin(a)];
  };
  const rows = detail > 1 ? PROFILE : detail ? PROFILE.filter((_, i) => i % 2 === 0 || i === 9) : [PROFILE[0], PROFILE[2], PROFILE[4], PROFILE[6], PROFILE[9]];
  const sides = pick(detail, 8, 15, 25, 40);
  const ang = (i, y) => (i / sides) * Math.PI * 2 + turn(y);
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < sides; i++) {
      const a = at(rows[j], ang(i, rows[j][0])),
        b = at(rows[j], ang(i + 1, rows[j][0])),
        c = at(rows[j + 1], ang(i + 1, rows[j + 1][0])),
        d = at(rows[j + 1], ang(i, rows[j + 1][0]));
      const tint = RED[Math.floor(speck(i + 3, j + 5) * 4)];
      tri(out, 'flame', a, d, c, tint);
      tri(out, 'flame', a, c, b, detail > 1 ? RED[Math.floor(speck(i + 11, j + 2) * 4)] : tint);
    }
  // The crown closes in three tongues, the tallest leaning south.
  const last = rows.at(-1),
    ring = Array.from({ length: sides }, (_, i) => at(last, ang(i, last[0]))),
    mid = [C[0] + 2, 167.1, C[1]];
  for (let i = 0; i < sides; i++) tri(out, 'flame', ring[(i + 1) % sides], ring[i], mid, RED[2]);
  for (const [dx, dz, y, r, tx, tz] of [
    [2.7, 0.5, 170, 1.35, 1.1, 0.3],
    [1.1, 1.1, 168.9, 1.1, -0.1, 0.5],
    [1.5, -1.2, 168.4, 1.1, 0.2, -0.6],
  ]) {
    const m = detail > 1 ? 7 : 4;
    const low = Array.from({ length: m }, (_, i) => [C[0] + dx + r * Math.cos((i / m) * Math.PI * 2), 166, C[1] + dz + r * Math.sin((i / m) * Math.PI * 2)]);
    const high = low.map((p) => [C[0] + dx + tx * 0.6 + (p[0] - C[0] - dx) * 0.75, 168 + (y - 168) * 0.35, C[1] + dz + tz * 0.6 + (p[2] - C[1] - dz) * 0.6]);
    const tip = [C[0] + dx + tx, y, C[1] + dz + tz];
    for (let i = 0; i < m; i++) {
      const k = (i + 1) % m;
      quad4(out, 'flame', low[i], high[i], high[k], low[k], RED[i % 4]);
      tri(out, 'flame', high[i], tip, high[k], RED[(i + 1) % 4]);
    }
  }
  if (detail < 3) return;
  // Gilt seams along the ridges of the folds.
  for (let f = 0; f < FOLDS; f++)
    for (let j = 1; j + 1 < rows.length; j++) {
      const p = at(rows[j], (f / FOLDS) * Math.PI * 2 + turn(rows[j][0])),
        q = at(rows[j + 1], (f / FOLDS) * Math.PI * 2 + turn(rows[j + 1][0]));
      beam(out, 'gilt', p, q, 0.26, 0.26, SEAM);
    }
}

/** The stepped base with its bands of carving and the two arched doors. */
function base(out, detail) {
  frustum(out, 'granite', -1.2, 24.9, 0.8, 24.9, STEP);
  lid(out, 'granite', 0.8, 24.9, STEP);
  frustum(out, 'granite', 0.7, 21.4, 5.8, 20.9, BASE);
  lid(out, 'granite', 5.8, 20.9, BASE);
  frustum(out, 'granite', 5.7, 18.2, 7, 18.1, BASE);
  lid(out, 'granite', 7, 18.1, BASE);
  frustum(out, 'granite', 6.9, 14.6, 8, 14.6, BASE);
  lid(out, 'granite', 8, 14.6, BASE);
  // The block under the shaft: a carved band under a plain slab.
  frustum(out, 'granite', 7.9, 12, 10.1, 12, STONE_B);
  frustum(out, 'granite', 10.05, 12.4, 12.1, 12.4, BASE);
  lid(out, 'granite', 10.05, 12.4, SHADE, false);
  lid(out, 'granite', 12.1, 12.4, BASE);
  for (let k = 0; k < 4; k++) {
    const F = side(k, 21.4);
    // The middle of each side stands forward.
    const w = 10.6;
    fbox(out, 'granite', F, -w, w, -1, 5.8, -4, 1.1, BASE);
    fbox(out, 'granite', F, -w + 0.4, w - 0.4, 5.75, 6.7, -4, 0.7, BASE);
    if (detail < 1) continue;
    if (k % 2 === 0) {
      // Arched doorway.
      const n = pick(detail, 0, 4, 8, 14),
        arch = (r, y, d) => Array.from({ length: n + 1 }, (_, i) => F.P(r * Math.cos((i / n) * Math.PI), y + r * Math.sin((i / n) * Math.PI), d));
      const o = arch(1.7, 2.7, 1.22);
      for (let i = 0; i < n; i++) tri(out, 'granite', F.P(0, 2.7, 1.22), o[i], o[i + 1], DARK);
      quad4(out, 'granite', F.P(-1.7, 0.8, 1.22), F.P(1.7, 0.8, 1.22), F.P(1.7, 2.7, 1.22), F.P(-1.7, 2.7, 1.22), DARK);
      if (detail > 1) {
        const a = arch(1.7, 2.7, 1.4),
          b = arch(2.35, 2.7, 1.4),
          a0 = arch(1.7, 2.7, 1.1),
          b0 = arch(2.35, 2.7, 1.1);
        for (let i = 0; i < n; i++) {
          quad4(out, 'granite', a[i], b[i], b[i + 1], a[i + 1], STONE_C);
          quad4(out, 'granite', b[i], b0[i], b0[i + 1], b[i + 1], STONE_C);
          quad4(out, 'granite', a0[i], a[i], a[i + 1], a0[i + 1], STONE_C);
        }
        for (const s of [-1, 1]) fbox(out, 'granite', F, s * 2.02 - 0.33, s * 2.02 + 0.33, 0.7, 2.75, 1, 1.4, STONE_C);
      }
    }
    if (detail < 2) continue;
    const B = side(k, 12);
    const m = detail > 2 ? 18 : 9,
      step = 23.6 / m;
    for (let j = 0; j < m; j++) {
      const u = -11.8 + (j + 0.5) * step;
      fbox(out, 'granite', B, u - step * 0.36, u + step * 0.36, 8.3, 9.8, -0.1, 0.18, STONE_C, { bottom: true });
      if (detail > 2) fbox(out, 'granite', B, u - step * 0.16, u + step * 0.16, 8.55, 9.5, 0.1, 0.32, SHADE, { bottom: true });
    }
    // Panels of the outer blocks, with tablets of red lettering left plain.
    for (const s of [-1, 1]) {
      const G = side(k, 21.15);
      fbox(out, 'granite', G, s * 16 - 4, s * 16 + 4, 1.4, 4.8, -0.6, 0.35, STONE_B, { bottom: true });
    }
  }
}

/** The stair in two flights, the planted blocks beside it. */
const TOP = 0.3,
  LOW = -3.3,
  DEEP = -5;
function stair(out, detail) {
  const n = pick(detail, 1, 1, 6, 12);
  const [x0, x1] = [-45.3, 45.2];
  const line = [[44.2, TOP]];
  const run = (z0, z1, y0, y1) => {
    if (detail < 2) return line.push([z0, y0], [z1, y1]);
    for (let i = 0; i < n; i++) {
      const z = z0 + ((z1 - z0) * i) / (n - 0.0001);
      line.push([z, y0 + ((y1 - y0) * i) / n], [z, y0 + ((y1 - y0) * (i + 1)) / n]);
    }
  };
  run(45.8, 50.8, TOP, -1.5);
  run(53.4, 58.4, -1.5, LOW);
  line.push([60.4, LOW]);
  const p = (x, [z, y]) => [x, y, z];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 0.01) continue;
    quad4(out, 'pave', p(x0, b), p(x1, b), p(x1, a), p(x0, a), STEP);
    if (Math.abs(a[0] - b[0]) < 0.01) continue;
    quad4(out, 'pave', [x1, DEEP, b[0]], [x1, DEEP, a[0]], p(x1, a), p(x1, b), STEP);
    quad4(out, 'pave', [x0, DEEP, a[0]], [x0, DEEP, b[0]], p(x0, b), p(x0, a), STEP);
  }
  quad4(out, 'pave', [x0, DEEP, 60.4], [x1, DEEP, 60.4], [x1, LOW, 60.4], [x0, LOW, 60.4], STEP);
  quad4(out, 'pave', [x1, DEEP, 44.2], [x0, DEEP, 44.2], [x0, TOP, 44.2], [x1, TOP, 44.2], STEP);
  quad4(out, 'pave', [x0, DEEP, 44.2], [x1, DEEP, 44.2], [x1, DEEP, 60.4], [x0, DEEP, 60.4], STEP);
  for (const s of [-1, 1]) {
    const a = s > 0 ? 45 : -65,
      b = s > 0 ? 65 : -45;
    abox(out, 'granite', [a, DEEP, 43.6], [b, 0.9, 60.8], BASE);
    abox(out, 'pave', [a + 0.9, 0.8, 44.5], [b - 0.9, 1.7, 59.9], HEDGE, { bottom: false });
    if (detail > 1) abox(out, 'granite', [a - 0.25, 0.55, 43.35], [b + 0.25, 1, 61.05], STONE_C);
  }
}

/** Pedestal and the bronze group, massed only. */
function group(out, detail) {
  const x = 0.5;
  const block = (w0, w1, y0, y1, z0, z1, d, color, slot = 'granite') =>
    loft(
      out,
      slot,
      [
        [w0, y0, z0 - d, z1 + d],
        [w1, y1, z0, z1],
      ].map(([w, y, a, b]) => [
        [x - w, y, b],
        [x + w, y, b],
        [x + w, y, a],
        [x - w, y, a],
      ]),
      color,
    );
  block(8, 7.8, DEEP, 1.2, 43.2, 54.8, 0.2, BASE);
  block(6.5, 6.1, 1.1, 6.9, 43.6, 54.2, 0.4, BASE);
  if (detail > 1) for (const s of [-3, -1, 1, 3]) fbox(out, 'granite', facade([x, 54.45], [1, 0]), s * 1.5 - 1.2, s * 1.5 + 1.2, 1.3, 6.7, -0.5, 0.18, STONE_C);
  block(5.7, 4.6, 6.8, 7.9, 45, 53, 0.4, BRONZE_DARK, 'bronze');
  figure(out, x - 3.3, 48.4, 13.4, detail, 'coat');
  figure(out, x, 50, 14.6, detail, 'worker');
  figure(out, x + 3.5, 48.4, 13.2, detail, 'skirt');
  // The hammer, the brush and the sickle, held up together.
  const z = 49.6,
    k = detail > 1;
  const rod = (a, b, w) => beam(out, 'bronze', a, b, w, w, BRONZE);
  rod([x + 0.5, 23, z], [x - 3, 27.2, z], 0.42);
  rod([x + 0.3, 22.4, z], [x + 0.3, 26.6, z], 0.42);
  rod([x + 0.1, 22.8, z + 0.3], [x + 3.5, 26.4, z + 0.3], 0.42);
  beam(out, 'bronze', [x - 4, 26.4, z], [x - 2.2, 27.9, z], 1.1, 1.1, BRONZE);
  if (k) lathe(out, 'bronze', [x + 0.3, z], [[26.5, 0.35, 0.35], [27.1, 0.6, 0.6], [28.9, 0, 0]], 8, BRONZE);
  const arc = Array.from({ length: k ? 7 : 4 }, (_, i, all) => {
    const a = -0.15 + (i / 6) * 2.3 * (k ? 1 : 2);
    return [x + 1.8 + 1.75 * Math.cos(a), 26.7 + 1.7 * Math.sin(a), z + 0.3];
  });
  for (let i = 0; i + 1 < arc.length; i++) beam(out, 'bronze', arc[i], arc[i + 1], 0.5, 0.3, BRONZE);
}
/** A plain standing figure H tall: legs or a skirt, a body, arms, a head without features. */
function figure(out, x, z, H, detail, kind) {
  const n = pick(detail, 4, 6, 8, 12),
    y = 7.7,
    u = H / 7.5;
  const ring = (cx, cz, h, a, b) => Array.from({ length: n }, (_, i) => [cx + a * Math.cos((i / n) * Math.PI * 2), y + h * u, cz - b * Math.sin((i / n) * Math.PI * 2)]);
  const mass = (list, color = BRONZE) => loft(out, 'bronze', list.map((r) => ring(...r)), color);
  if (kind === 'skirt') {
    for (const s of [-1, 1]) mass([[x + s * 0.5 * u, z + s * 0.3, 0, 0.26 * u, 0.4 * u], [x + s * 0.4 * u, z, 2, 0.3 * u, 0.3 * u]]);
    mass([[x, z, 1.7, 1.05 * u, 0.75 * u], [x, z, 3, 0.8 * u, 0.6 * u], [x, z, 4.4, 0.52 * u, 0.42 * u]]);
  } else {
    for (const s of [-1, 1]) mass([[x + s * 0.48 * u, z + s * 0.35, 0, 0.3 * u, 0.46 * u], [x + s * 0.42 * u, z + s * 0.15, 2, 0.36 * u, 0.38 * u], [x + s * 0.34 * u, z, 4, 0.46 * u, 0.46 * u]]);
    if (kind === 'coat') mass([[x, z, 3.1, 0.86 * u, 0.6 * u], [x, z, 4.5, 0.64 * u, 0.48 * u]]);
  }
  mass([[x, z, 3.9, 0.7 * u, 0.5 * u], [x, z, 4.6, 0.62 * u, 0.46 * u], [x, z, 5.7, 0.92 * u, 0.52 * u], [x, z, 6.15, 0.8 * u, 0.42 * u], [x, z, 6.4, 0.26 * u, 0.26 * u], [x, z, 6.7, 0.24 * u, 0.24 * u]]);
  sphere(out, 'bronze', [x, y + 6.95 * u, z], [0.42 * u, 0.55 * u, 0.48 * u], BRONZE, n, Math.max(4, n / 2));
  const limb = (pts, w) => {
    for (let i = 0; i + 1 < pts.length; i++) beam(out, 'bronze', pts[i], pts[i + 1], w * u, w * u, BRONZE);
  };
  const S = (s, h, out0, dz) => [x + s * out0 * u, y + h * u, z + dz];
  const down = (s) => limb([S(s, 5.85, 0.86, 0), S(s, 4.5, 1.12, 0.1), S(s, 3.3, 1, 0.9)], 0.42);
  if (kind === 'worker') {
    limb([S(-1, 5.85, 0.8, 0), S(-1, 6.9, 1, 0), [x + 0.1, 23.3, z - 0.3]], 0.42);
    down(1);
  } else if (kind === 'skirt') {
    limb([S(-1, 5.85, 0.8, 0), S(-1, 6.9, 1, 0.4), [x - 3.1, 23.2, z + 1.3]], 0.38);
    down(1);
  } else {
    limb([S(1, 5.85, 0.8, 0), S(1, 6.9, 1, -0.4), [x + 3.5, 22.6, z + 1]], 0.38);
    down(-1);
  }
}

function build(out, detail) {
  base(out, detail);
  shaft(out, detail);
  torch(out, detail);
  stair(out, detail);
  group(out, detail);
}

/** From afar: the cross-shaped shaft in eighteen steps, the base, the flame. */
function skyline(out) {
  // Two crossed slabs and the core of each stage; the short upper stages go in pairs.
  const kept = STAGES.filter((_, i) => i < 8 || i % 2);
  const prism = (hx, hz, y0, y1, color) => abox(out, 'granite', [C[0] - hx, y0, C[1] - hz], [C[0] + hx, y1, C[1] + hz], color, { bottom: false });
  kept.forEach(([top, half, core, slab], i) => {
    const y0 = (i ? kept[i - 1][0] : FOOT) - 0.05;
    prism(slab, half, y0, top, i % 2 ? STONE : STONE_C);
    prism(half, slab, y0, top - 0.03, i % 2 ? STONE : STONE_C);
    prism(core, core, y0, top - 0.7, SHADE);
  });
  prism(2.9, 2.9, 144.6, 146.6, STONE_B);
  frustum(out, 'granite', -1.2, 24.9, 0.8, 24.9, STEP);
  lid(out, 'granite', 0.8, 24.9, STEP);
  frustum(out, 'granite', 0.7, 21.4, 5.8, 20.9, BASE);
  lid(out, 'granite', 5.8, 20.9, BASE);
  frustum(out, 'granite', 5.7, 17, 8, 17, BASE);
  lid(out, 'granite', 8, 17, BASE);
  frustum(out, 'granite', 7.9, 12.3, 12.1, 12.3, BASE);
  lid(out, 'granite', 12.1, 12.3, BASE);
  torch(out, 0);
  stair(out, 0);
  // The group as one bronze mass on its pedestal.
  abox(out, 'granite', [-6, DEEP, 43.4], [7, 6.9, 54.4], BASE);
  for (const [x, h] of [
    [-2.8, 20.4],
    [0.5, 22],
    [4, 20.2],
  ])
    lathe(out, 'bronze', [x, 49], [[6.8, 1.3, 1.3], [h - 3.5, 1.7, 1.2], [h, 0.6, 0.6]], 4, BRONZE);
  beam(out, 'bronze', [0.8, 21, 49.6], [-3, 27.4, 49.6], 0.7, 0.7, BRONZE);
  beam(out, 'bronze', [0.6, 21, 49.6], [3.6, 27.4, 49.6], 0.7, 0.7, BRONZE);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['granite', 'pave', 'gilt', 'flame', 'bronze'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
