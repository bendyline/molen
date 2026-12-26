/**
 * The new Yunnan Provincial Museum in Kunming: a square, slightly battered block in a skin of
 * folded copper-brown perforated panels, cut by dark vertical slots with glass at their backs and
 * parted by one thin pale ledge at two thirds of its height.
 *
 * The plan is the mapped outline (OpenStreetMap way 631619836). Every edge of a panel, fold and slot
 * is read from the two square-on photographs named in reference-rights/open-review.md as a share of
 * the facade's width, at the foot and at the ledge or the top. Front and back carry the same pattern
 * in the photographs; the two sides without a photograph repeat it by rule.
 */
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  skin: { slot: 'wall', graph: 'metal_painted', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const copper = ['a46e54', '9f694f', 'a87258', 'a26c52', 'a66f56', '9d674d'].map(rgb);
const screen = rgb('c3a08c');
const shade = ['343b42', '2c3238', '3b4249'].map(rgb);
const pane = ['46607c', '3f5670', '4d6883'].map(rgb);
const mullion = rgb('23282d');
const pale = rgb('cfd0cd');
const ceiling = rgb('8f8d80');
const paving = rgb('a6a09a');
const roofGrey = rgb('8d8a84');
// The skyline level has no shared material: this is the roof membrane's mean color.
const roofFar = rgb('5c5a55');

// The four corners of the mapped building, front left first, as seen from the plaza.
export const museumOutline = [
  [-51.6643, 49.1044],
  [51.5322, 49.1044],
  [48.487, -50.9646],
  [-51.4655, -49.8681],
];
const HEIGHT = 34.2;
const LEDGE = 22.7; // two thirds of the height in both photographs
const ROOF = 31.6; // the glass behind the open slots ends here, under the screens
const BATTER = 2.45; // each wall leans in by this much from the ground to the top
const FOOT = -3.4;
const KNEE = 2.2; // below this the folds have run out
const FLOOR = 1.4;

const area = (a, b, c) => {
  const [p, q] = [b.map((v, i) => v - a[i]), c.map((v, i) => v - a[i])];
  return Math.hypot(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]) / 2;
};
/** Folds run out into points, so faces without an area are left out. */
const facet3 = (out, slot, a, b, c, color) => {
  if (area(a, b, c) > 2e-3) tri(out, slot, a, b, c, color);
};
const quad = (out, slot, a, b, c, d, color) => {
  if (Math.min(area(a, b, c), area(a, c, d)) > 2e-3) quad4(out, slot, a, b, c, d, color);
  else {
    facet3(out, slot, a, b, c, color);
    facet3(out, slot, a, c, d, color);
  }
};
const unit = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
/** The four corners moved in by `inset` from all walls. */
const corners = (inset) =>
  museumOutline.map((p, i) => {
    const before = unit(museumOutline[(i + 3) % 4], p);
    const after = unit(p, museumOutline[(i + 1) % 4]);
    const cross = before[0] * after[1] - before[1] * after[0];
    // Offset both walls and meet again.
    return [p[0] + (inset * (before[0] - after[0])) / cross, p[1] + (inset * (before[1] - after[1])) / cross];
  });
const top = corners(BATTER);
/** Point of side k: s of the way along it seen from outside, at height y, d metres in front. */
function side(k) {
  const [a, b, A, B] = [museumOutline[k], museumOutline[(k + 1) % 4], top[k], top[(k + 1) % 4]];
  const along = unit(a, b);
  const normal = [-along[1], along[0]];
  return (s, y, d = 0) => {
    const t = Math.max(0, y) / HEIGHT;
    const at = (axis) =>
      (a[axis] + (b[axis] - a[axis]) * s) * (1 - t) + (A[axis] + (B[axis] - A[axis]) * s) * t + normal[axis] * d;
    return [at(0), y, at(1)];
  };
}

// Ribs of the folded panels: [s at the foot, s at the head, depth at the foot, depth at the head].
// `slot` is the opening to the right of a panel: its depth and what stands at its back.
const LOWER = [
  { ribs: [[0, 0, 0, 0], [0.035, 0.056, 0, 0], [0.09, 0.115, 0, -1.3], [0.1835, 0.1819, 0, 0]], slot: [4, 'bands'] },
  { ribs: [[0.2196, 0.2194, 0, 0], [0.251, 0.2503, -0.2, -0.7], [0.3566, 0.3556, 0, -0.2]] },
  { ribs: [[0.3566, 0.3556, 0, -2.6], [0.3575, 0.3925, 0, 0], [0.4485, 0.466, -0.1, -0.7], [0.482, 0.4826, 0, 0]], slot: [3, 'bands'] },
  { ribs: [[0.4946, 0.4952, 0, 0], [0.512, 0.5118, -0.2, -0.6], [0.5895, 0.5914, 0, 0]], slot: [14, 'entry'] },
  { ribs: [[0.6659, 0.6679, 0, 0], [0.6975, 0.6955, 0, 0]] },
  { ribs: [[0.6975, 0.6955, 0, -0.9], [0.758, 0.7836, -0.4, -0.9], [0.806, 0.8066, 0, 0]], slot: [5, 'dark'] },
  { ribs: [[0.8185, 0.8181, 0, 0], [0.886, 0.872, 0, -0.6], [0.9249, 0.9023, 0, 0]], slot: [4, 'dark'] },
  { ribs: [[0.9249, 0.924, 0, -2.6], [0.926, 0.939, 0, 0], [1, 1, 0, 0]] },
];
const UPPER = [
  { ribs: [[0, 0, 0, 0], [0.19, 0.185, -0.4, -0.3], [0.2521, 0.2505, 0, 0]], slot: [7, 'glass'], screen: [0.085, 0.24] },
  { ribs: [[0.3467, 0.3458, 0, 0], [0.4219, 0.4208, -0.9, -0.8]], screen: [0.352, 0.415] },
  { ribs: [[0.4219, 0.4208, 0, 0], [0.5494, 0.55, 0, 0]], slot: [3, 'glass'], screen: [0.427, 0.545] },
  { ribs: [[0.5635, 0.5635, 0, 0], [0.5795, 0.58, -0.6, 0]] },
  { ribs: [[0.5795, 0.58, 0, 0], [0.666, 0.6735, 0, 0]] },
  { ribs: [[0.666, 0.6735, -1.2, 0], [0.6766, 0.6745, 0, 0], [0.7569, 0.748, 0, 0]], slot: [7, 'dark'] },
  { ribs: [[0.7698, 0.7716, 0, 0], [1, 1, 0, 0]], screen: [0.778, 0.93] },
];
const DETAIL = {
  master: { strip: 1.55, lower: 6, upper: 3, frames: true },
  district: { strip: 9, lower: 2, upper: 1, frames: false },
  skyline: { strip: 99, lower: 1, upper: 1, frames: false, coarse: true },
};

/** The ribs a level draws: the coarse one keeps the panel edges and the deepest folds. */
const ribsOf = (panel, options) =>
  options.coarse
    ? panel.ribs.filter(
        (r, i, all) => i === 0 || i === all.length - 1 || Math.abs(r[3] - all[i - 1][3]) > 1.2,
      )
    : panel.ribs;

/** Heights at which one storey's cladding is jointed. */
const levels = (y0, y1, rows) => Array.from({ length: rows + 1 }, (_, i) => y0 + ((y1 - y0) * i) / rows);

function storey(out, P, panels, y0, y1, rows, options, seed) {
  const knee = options.coarse ? y0 : Math.max(y0, KNEE);
  const at = (rib, y) => {
    const t = Math.max(0, (y - knee) / (y1 - knee));
    return [rib[0] + (rib[1] - rib[0]) * t, rib[2] + (rib[3] - rib[2]) * t];
  };
  const ys = [...(y0 < knee ? [y0] : []), ...levels(knee, y1, rows)];
  const point = (rib, y) => {
    const [s, d] = at(rib, y);
    return P(s, y, d);
  };
  const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
  panels.forEach((panel, index) => {
    // The coarse level keeps the panel edges and the deepest folds only.
    const ribs = ribsOf(panel, options);
    for (let i = 1; i < ribs.length; i++) {
      const wide = (Math.max(ribs[i][1] - ribs[i - 1][1], ribs[i][0] - ribs[i - 1][0]) * 100) / options.strip;
      const strips = Math.max(1, Math.round(wide));
      for (let n = 0; n < strips; n++) {
        const l = mix(ribs[i - 1], ribs[i], n / strips),
          r = mix(ribs[i - 1], ribs[i], (n + 1) / strips);
        for (let j = 1; j < ys.length; j++) {
          const tint = copper[(n * 5 + j * 7 + i * 3 + index + seed) % copper.length];
          const [a, b, c, d] = [point(l, ys[j - 1]), point(r, ys[j - 1]), point(r, ys[j]), point(l, ys[j])];
          facet3(out, 'skin', a, b, c, tint);
          facet3(out, 'skin', a, c, d, tint);
        }
      }
    }
    const last = ribs.at(-1),
      next = panels[index + 1]?.ribs[0];
    if (!next) return;
    for (let j = 1; j < ys.length; j++) {
      const [lo, hi] = [ys[j - 1], ys[j]];
      if (panel.slot) {
        // Dark reveals from both panels back to the wall behind the slot.
        const [depth] = panel.slot;
        const [s, d] = at(last, lo),
          [S] = at(last, hi),
          D = at(last, hi)[1];
        quad(out, 'edge', P(s, lo, d), P(s, lo, -depth), P(S, hi, -depth), P(S, hi, D), shade[0]);
        const [q, e] = at(next, lo),
          [Q, E] = at(next, hi);
        quad(out, 'edge', P(q, lo, -depth), P(q, lo, e), P(Q, hi, E), P(Q, hi, -depth), shade[0]);
      } else {
        // Two panels that meet at different depths: the step between them.
        const [a, b, c, d] = [point(last, lo), point(next, lo), point(next, hi), point(last, hi)];
        const inward = at(next, hi)[1] + at(next, lo)[1] < at(last, hi)[1] + at(last, lo)[1];
        const tone = inward ? shade[2] : copper[index % copper.length];
        const same = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]) < 1e-6;
        if (!same(a, b)) facet3(out, inward ? 'edge' : 'skin', a, b, c, tone);
        if (!same(c, d)) facet3(out, inward ? 'edge' : 'skin', a, c, d, tone);
      }
    }
    if (panel.slot) back(out, P, at, last, next, panel.slot, y0, Math.min(y1, y1 > LEDGE + 1 ? ROOF : y1), options);
  });
}

/** What stands at the back of a slot: glass with its frames, dark cladding, or the entrance. */
function back(out, P, at, last, next, [depth, kind], y0, y1, options) {
  const low = Math.max(y0, kind === 'entry' ? FLOOR : y0);
  const L = (y) => at(last, y)[0],
    R = (y) => at(next, y)[0];
  const wall = (slot, from, to, color, d = 0, l = 0, r = 1) => {
    // The edges of the slot bend where the folds run out.
    if (!options.coarse && from < KNEE - 0.01 && to > KNEE + 0.01) {
      wall(slot, from, KNEE, color, d, l, r);
      wall(slot, KNEE, to, color, d, l, r);
      return;
    }
    const x = (y, f) => L(y) + (R(y) - L(y)) * f;
    quad(out, slot, P(x(from, l), from, d - depth), P(x(from, r), from, d - depth), P(x(to, r), to, d - depth), P(x(to, l), to, d - depth), color);
  };
  if (kind === 'dark') {
    wall('edge', low, y1, shade[1]);
    return;
  }
  const bands = kind === 'bands';
  const cols = kind === 'entry' ? 4 : bands ? 2 : R(y1) - L(y1) > 0.05 ? 8 : 1;
  const rows = kind === 'entry' ? 11 : bands ? 9 : 6;
  if (!options.frames) {
    wall('glass', low, y1, pane[0]);
    if (bands && !options.coarse) for (const f of [0.3, 0.68]) wall('edge', low + (y1 - low) * f, low + (y1 - low) * (f + 0.05), shade[1], 0.12);
    return;
  }
  for (let j = 0; j < rows; j++) {
    const a = low + ((y1 - low) * j) / rows,
      b = low + ((y1 - low) * (j + 1)) / rows;
    const spandrel = bands && j % 3 === 2;
    for (let i = 0; i < cols; i++)
      wall(spandrel ? 'edge' : 'glass', a, b, spandrel ? shade[1] : pane[(i + j * 2) % 3], 0, i / cols, (i + 1) / cols);
    if (j > 0) wall('edge', a - 0.07, a + 0.07, mullion, 0.08);
  }
  const width = (R(y1) - L(y1)) * 100;
  for (let i = 1; i < cols; i++) wall('edge', low, y1, mullion, 0.1, i / cols - 0.05 / width, i / cols + 0.05 / width);
}

/** A box on a side: s0..s1 along it, y0..y1 up, d0..d1 out of the wall plane. */
function box(out, slot, P, s0, s1, y0, y1, d0, d1, color, under = color) {
  const p = (s, y, d) => P(s, y, d);
  quad(out, slot, p(s0, y0, d1), p(s1, y0, d1), p(s1, y1, d1), p(s0, y1, d1), color);
  quad(out, slot, p(s1, y0, d0), p(s0, y0, d0), p(s0, y1, d0), p(s1, y1, d0), color);
  quad(out, slot, p(s0, y0, d0), p(s0, y0, d1), p(s0, y1, d1), p(s0, y1, d0), color);
  quad(out, slot, p(s1, y0, d1), p(s1, y0, d0), p(s1, y1, d0), p(s1, y1, d1), color);
  quad(out, slot, p(s0, y1, d1), p(s1, y1, d1), p(s1, y1, d0), p(s0, y1, d0), color);
  quad(out, slot, p(s0, y0, d0), p(s1, y0, d0), p(s1, y0, d1), p(s0, y0, d1), under);
}

/** The screens stand 2.6 m above the roof: their caps, inner sides and the ends at the slots. */
function screens(out, P, options) {
  const thick = 0.5;
  UPPER.forEach((panel, index) => {
    const ribs = ribsOf(panel, options);
    for (let i = 1; i < ribs.length; i++) {
      const [s, S, d, D] = [ribs[i - 1][1], ribs[i][1], ribs[i - 1][3], ribs[i][3]];
      quad(out, 'edge', P(s, HEIGHT, d), P(S, HEIGHT, D), P(S, HEIGHT, D - thick), P(s, HEIGHT, d - thick), copper[3]);
      quad(out, 'edge', P(S, ROOF - 0.1, D - thick), P(s, ROOF - 0.1, d - thick), P(s, HEIGHT, d - thick), P(S, HEIGHT, D - thick), copper[5]);
    }
    const next = UPPER[index + 1]?.ribs[0];
    if (!panel.slot || !next) return;
    // The reveal goes on above the roof as a thin wall of its own.
    const [depth] = panel.slot,
      w = 0.004;
    for (const [s, dir] of [
      [panel.ribs.at(-1)[1], -1],
      [next[1], 1],
    ]) {
      const a = s + dir * w,
        [l, r] = dir < 0 ? [a, s] : [s, a];
      const p = (x, y, d) => P(x, y, d);
      quad(out, 'edge', p(l, HEIGHT, -thick), p(r, HEIGHT, -thick), p(r, HEIGHT, -depth), p(l, HEIGHT, -depth), shade[2]);
      if (dir < 0) quad(out, 'edge', p(a, ROOF - 0.1, -depth), p(a, ROOF - 0.1, -thick), p(a, HEIGHT, -thick), p(a, HEIGHT, -depth), shade[2]);
      else quad(out, 'edge', p(a, ROOF - 0.1, -thick), p(a, ROOF - 0.1, -depth), p(a, HEIGHT, -depth), p(a, HEIGHT, -thick), shade[2]);
      if (!options.coarse) quad(out, 'edge', p(r, ROOF - 0.1, -depth), p(l, ROOF - 0.1, -depth), p(l, HEIGHT, -depth), p(r, HEIGHT, -depth), shade[2]);
    }
  });
}

/** The flat roof behind the screens, notched where the slots cut through the edge. */
function roof(out, sides, options) {
  // Along the backs of the screens and round every open slot.
  const outline = sides.flatMap((P) => {
    const line = [];
    const put = (s, d) => {
      const [x, , z] = P(s, ROOF, d);
      line.push([x, z]);
    };
    const t = (ROOF - LEDGE) / (HEIGHT - LEDGE);
    UPPER.forEach((panel, i) => {
      const ribs = ribsOf(panel, options),
        next = UPPER[i + 1]?.ribs[0];
      for (const [n, r] of ribs.entries()) {
        const s = r[0] + (r[1] - r[0]) * t,
          d = r[2] + (r[3] - r[2]) * t - 0.3;
        if (i === 0 && n === 0) put(s + 0.003, -0.3);
        else if (next || n < ribs.length - 1) put(s, d);
      }
      if (!panel.slot || !next) return;
      const [last] = ribs.slice(-1);
      put(last[0] + (last[1] - last[0]) * t, -panel.slot[0]);
      put(next[0] + (next[1] - next[0]) * t, -panel.slot[0]);
    });
    return line;
  });
  if (!out.addCap('roof', 'palette:#ffffff', outwardRing(outline), [], () => ROOF, [0, 1, 0], (p) => p, options === DETAIL.skyline ? roofFar : roofGrey))
    throw new Error('roof: triangulation failed');
  // Rooflight over the middle hall, which is lit from above; its size is an estimate.
  const light = [[-13, 13], [13, 13], [13, -13], [-13, -13]];
  extrude(out, 'edge', light, ROOF - 0.1, ROOF + 1.1, pale, { topColor: pale });
  const rows = options.coarse ? 1 : 4;
  for (let i = 0; i < rows; i++) {
    const a = -12.2 + (24.4 * i) / rows + 0.25,
      b = -12.2 + (24.4 * (i + 1)) / rows - 0.25;
    quad(out, 'glass', [a, ROOF + 1.16, 12.2], [b, ROOF + 1.16, 12.2], [b, ROOF + 1.16, -12.2], [a, ROOF + 1.16, -12.2], pane[i % 3]);
  }
}

// The front stair edge parallels the retained crossing walk. The rear stair rises along the separate
// path that ends at the promenade door.
export const approaches = [
  {
    edge: 48.99,
    side: 1,
    controls: [
      [2.2, 51.2063, 0.4889],
      [3.3, 51.1531, 0.4889],
      [7, 50.974, 0.4889],
      [11.35, 50.7636, 0.4889],
      [15.3, 50.5724, 0.4889],
      [19.4, 50.374, 0.4889],
      [20.5, 50.3208, 0.4889],
    ],
  },
  {
    edge: -50.11,
    side: -1,
    controls: [
      [-24, -52.7, 1.3823],
      [-23, -52.7, 1.3252],
      [-21.6, -52.7, 1.2452],
      [-20, -52.7, 1.1538],
      [-17.9, -52.7, 1.2838],
      [-15.8, -52.7, 0.9139],
      [-13.5, -52.7, 0.7577],
      [-12.8, -52.7, 0.707],
      [-11.8, -52.7, 0.6347],
    ],
  },
];

function steps(out, options, entry) {
  const { edge, side: way } = entry;
  const controls = options.coarse ? [entry.controls[0], entry.controls.at(-1)] : entry.controls;
  const rows = options.coarse ? 1 : options.frames ? 7 : 4;
  const point = ([x, toe, grade], i) => [
    x,
    grade + ((FLOOR - grade) * i) / rows,
    toe + ((edge - toe) * i) / rows,
  ];
  const under = ([x, , z]) => [x, FOOT, z];
  const facet = (a, b, c, d) => {
    if (way > 0) quad(out, 'floor', a, b, c, d, paving);
    else quad(out, 'floor', d, c, b, a, paving);
  };
  for (let i = 0; i < rows; i++) {
    for (let j = 1; j < controls.length; j++) {
      const a = point(controls[j - 1], i),
        b = point(controls[j], i);
      const c = point(controls[j], i + 1),
        d = point(controls[j - 1], i + 1);
      const c0 = [c[0], b[1], c[2]],
        d0 = [d[0], a[1], d[2]];
      facet(a, b, c0, d0);
      facet(d0, c0, c, d);
    }
    const left = point(controls[0], i),
      leftNext = point(controls[0], i + 1);
    const right = point(controls.at(-1), i),
      rightNext = point(controls.at(-1), i + 1);
    facet(left, leftNext, under(leftNext), under(left));
    facet(rightNext, right, under(right), under(rightNext));
  }
  for (let i = 1; i < controls.length; i++) {
    const a = point(controls[i - 1], 0),
      b = point(controls[i], 0);
    facet(under(a), under(b), b, a);
  }
}

/** The six characters of the museum's name as strokes: left, right, bottom and top of each. */
const NAME = [
  [[0.1, 0.9, 1, 1.1], [0, 1, 0.78, 0.88], [0.45, 0.55, 0.62, 1.05], [0.2, 0.8, 0.46, 0.54], [0.05, 0.95, 0.27, 0.36], [0.2, 0.85, 0.02, 0.1], [0.25, 0.35, 0.05, 0.32], [0.7, 0.8, 0.05, 0.22]],
  [[0.1, 0.9, 0.92, 1.02], [0.45, 0.55, 0.72, 1.15], [0.08, 0.18, 0, 0.72], [0.82, 0.92, 0, 0.72], [0.08, 0.92, 0.66, 0.76], [0.28, 0.72, 0.42, 0.5], [0.28, 0.72, 0.2, 0.28], [0.45, 0.55, 0, 0.48]],
  [[0.45, 0.55, 0.82, 1.15], [0.1, 0.32, 0.86, 0.96], [0.68, 0.9, 0.86, 0.96], [0.26, 0.36, 0, 0.7], [0.68, 0.78, 0, 0.7], [0.26, 0.78, 0.64, 0.72], [0.26, 0.78, 0.42, 0.49], [0.26, 0.78, 0.2, 0.27], [0.26, 0.78, 0, 0.07]],
  [[0.14, 0.24, 0, 1.1], [0, 0.38, 0.68, 0.78], [0.42, 1, 0.92, 1.01], [0.48, 0.56, 0.45, 0.95], [0.86, 0.94, 0.45, 0.95], [0.67, 0.75, 0.4, 1.15], [0.48, 0.94, 0.65, 0.72], [0.42, 1, 0.28, 0.37], [0.8, 0.88, 0, 0.33], [0.52, 0.72, 0.08, 0.17]],
  [[0.18, 0.28, 0, 1.15], [0, 0.4, 0.74, 0.83], [0, 0.42, 0.4, 0.49], [0.5, 1, 0.82, 0.91], [0.9, 1, 0.05, 0.86], [0.7, 0.78, 0.2, 0.86], [0.5, 0.58, 0.32, 0.86]],
  [[0, 0.42, 0.88, 0.96], [0.04, 0.12, 0, 0.8], [0.32, 0.4, 0.35, 0.8], [0.04, 0.4, 0.58, 0.65], [0.04, 0.4, 0.34, 0.41], [0.04, 0.42, 0, 0.08], [0.5, 1, 0.9, 0.99], [0.7, 0.78, 0.95, 1.15], [0.54, 0.62, 0, 0.75], [0.54, 0.95, 0.7, 0.78], [0.87, 0.95, 0.45, 0.75], [0.54, 0.95, 0.42, 0.5], [0.54, 0.95, 0.22, 0.3], [0.87, 0.95, 0, 0.26], [0.54, 0.95, 0, 0.07]],
];

/** The way in: floor and doors in the deep slot, with the front's name board or the exit's box. */
function entrance(out, P, options, front) {
  const [l, r] = [0.5895, 0.6659];
  quad(out, 'floor', P(l, FLOOR, 0), P(r, FLOOR, 0), P(r, FLOOR, -14), P(l, FLOOR, -14), paving);
  quad(out, 'floor', P(l, FOOT, 0), P(r, FOOT, 0), P(r, FLOOR, 0), P(l, FLOOR, 0), paving);
  if (front) {
    // The thin canopy over the doors and the dark upright board with six white characters.
    if (!options.coarse) box(out, 'edge', P, l - 0.012, r + 0.014, 5.6, 5.95, -5, 1.6, shade[2]);
    if (!options.coarse) box(out, 'edge', P, l + 0.0015, l + 0.0165, 6.4, 20.4, -1, 0.35, shade[1]);
    if (options.frames)
      for (let i = 0; i < 6; i++) {
        const y = 18.4 - i * 1.72;
        for (const [u, U, v, V] of NAME[i])
          quad(out, 'edge', ...[[u, v], [U, v], [U, V], [u, V]].map(([a, b]) => P(l + 0.0032 + 0.0116 * a, y + b, U - u > V - v ? 0.43 : 0.39)), pale);
      }
  } else box(out, 'edge', P, l - 0.002, r + 0.016, 6.4, 9.3, -5, 2.4, pale, ceiling);
  if (!options.frames) return;
  const n = 5;
  for (let i = 0; i <= n; i++) {
    const s = l + 0.004 + ((r - l - 0.01) * i) / n;
    box(out, 'edge', P, s, s + 0.002, FLOOR, 4.4, -13.9, -13.6, mullion);
  }
}

function make(out, detail) {
  const options = DETAIL[detail];
  const sides = [0, 1, 2, 3].map(side);
  sides.forEach((P, k) => {
    storey(out, P, LOWER, FOOT, LEDGE, options.lower, options, k);
    storey(out, P, UPPER, LEDGE, HEIGHT, options.upper, options, k + 2);
    screens(out, P, options);
    // The ledge runs past all lower panels; deep in the slots it is their ceiling.
    box(out, 'edge', P, 0.0405, 0.961, LEDGE - 0.22, LEDGE + 0.2, -7.4, 0.28, pale, ceiling);
    if (k % 2 === 0) {
      box(out, 'edge', P, 0.585, 0.673, LEDGE - 0.2, LEDGE + 0.1, -14.4, -7.3, ceiling);
      entrance(out, P, options, k === 0);
    } else {
      // The unphotographed sides have no known door: the deep slot is glazed down to the ground.
      box(out, 'edge', P, 0.585, 0.673, LEDGE - 0.2, LEDGE + 0.1, -14.4, -7.3, ceiling);
      quad(out, 'floor', P(0.5895, FLOOR, 0), P(0.6659, FLOOR, 0), P(0.6659, FLOOR, -14), P(0.5895, FLOOR, -14), paving);
      quad(out, 'floor', P(0.5895, FOOT, 0), P(0.6659, FOOT, 0), P(0.6659, FLOOR, 0), P(0.5895, FLOOR, 0), paving);
    }
    // The top of the screens is open enough for the sky to show through in rows.
    if (options.frames)
      UPPER.forEach((panel) => {
        if (!panel.screen) return;
        const [a, b] = panel.screen,
          n = Math.round((b - a) * 40);
        const depth = (s) => {
          const ribs = panel.ribs;
          for (let i = 1; i < ribs.length; i++)
            if (s <= ribs[i][1]) return ribs[i - 1][3] + ((ribs[i][3] - ribs[i - 1][3]) * (s - ribs[i - 1][1])) / (ribs[i][1] - ribs[i - 1][1]);
          return 0;
        };
        for (const y of [32.05, 32.95])
          for (let i = 0; i < n; i++) {
            const s = a + ((b - a) * i) / n,
              S = s + ((b - a) / n) * 0.82;
            quad(out, 'skin', P(s, y, depth(s) + 0.05), P(S, y, depth(S) + 0.05), P(S, y + 0.5, depth(S) + 0.05), P(s, y + 0.5, depth(s) + 0.05), screen);
          }
      });
  });
  roof(out, sides, options);
  for (const entry of approaches) steps(out, options, entry);
}
export const buildMaster = outward((out) => make(out, 'master'), { ground: ['floor'] });
export const buildDistrict = outward((out) => make(out, 'district'), { ground: ['floor'] });
export const buildSkyline = outward((out) => make(out, 'skyline'), { ground: ['floor'] });
export { make };
