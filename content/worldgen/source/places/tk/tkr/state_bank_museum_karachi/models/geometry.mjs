/** Classical bank of pink sandstone: porch of four columns under an attic, colonnaded recesses and two end pavilions. */
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Dark glazing and grilles', roughness: 0.45 },
  wood: { slot: 'door', localRef: 'palette:#ffffff', name: 'Varnished doors', roughness: 0.6 },
};
const wall = rgb('c69d7d');
const inner = rgb('b98e6f');
const light = rgb('d3ac8b');
const pale = rgb('dab697');
const base = rgb('b08a70');
const dark = rgb('3f3a36');
const wood = rgb('6e4128');
const letters = rgb('3a302a');
const roofTone = rgb('a49a8d');

// Heights over the forecourt.
const foot = -4;
const floor = 1.1;
const colTop = 8.15;
const cornice = 10.2;
const parapet = 11.9;
const deck = 11.25;
const attic = 12.45;
const peak = 13.05;
// Lines of the mapped outline, 0.5 m inside its edge: that is how far the cornice stands out.
const west = [16.6, 26.1];
const east = [-26.2, -16.5];
const porch = [-6.35, 5.45];
const wingFront = 15.5;
const recess = 7.1;
const recessWall = 5.9;
const porchFront = 14.7;
const porchWall = 11.1;
const niche = { half: 2.75, depth: 1.2 };
const middle = ([a, b]) => (a + b) / 2;

const sides = {
  right: [
    [26.1, -17.8],
    [26.1, -9.7],
    [29.1, -9.7],
    [29.1, 5.7],
    [26.1, 5.7],
  ],
  left: [
    [-26.2, 5.7],
    [-29.1, 5.7],
    [-29.1, -9.7],
    [-26.2, -9.7],
    [-26.2, -17.8],
  ],
};
/** Outline at the height of the beams; `withPorch` adds the porch to the main house. */
const upper = (withPorch) => [
  ...sides.right,
  [west[1], wingFront],
  [west[0], wingFront],
  [west[0], recess],
  ...(withPorch
    ? [
        [porch[1], recess],
        [porch[1], porchFront],
        [porch[0], porchFront],
        [porch[0], recess],
      ]
    : []),
  [east[1], recess],
  [east[1], wingFront],
  [east[0], wingFront],
  ...sides.left,
];
/** Walls between floor and beams, with the niches of the pavilions and the set-back walls behind the columns. */
const lower = [
  ...sides.right,
  ...nicheRing(west),
  [west[0], recessWall],
  [porch[1], recessWall],
  [porch[1], porchWall],
  [porch[0], porchWall],
  [porch[0], recessWall],
  [east[1], recessWall],
  ...nicheRing(east),
  ...sides.left,
];
function nicheRing(span) {
  const m = middle(span);
  const { half, depth } = niche;
  return [
    [span[1], wingFront],
    [m + half, wingFront],
    [m + half, wingFront - depth],
    [m - half, wingFront - depth],
    [m - half, wingFront],
    [span[0], wingFront],
  ];
}

/** Move every side of a right-angled outline outward by d. */
function grow(ring, d) {
  const n = ring.length;
  const area = ring.reduce((a, p, i) => a + p[0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * p[1], 0);
  const s = area > 0 ? 1 : -1;
  const side = (i) => {
    const [a, b] = [ring[(i + n) % n], ring[(i + 1 + n) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(s * (b[1] - a[1])) / l, (-s * (b[0] - a[0])) / l];
  };
  return ring.map((p, i) => {
    const [m, k] = [side(i - 1), side(i)];
    return [p[0] + d * (Math.abs(m[0]) > 0.5 ? m[0] : k[0]), p[1] + d * (Math.abs(m[1]) > 0.5 ? m[1] : k[1])];
  });
}

function column(out, [x, z], r, y0, level) {
  const n = [5, 8, 12, 20][level];
  const h = colTop - y0;
  const cap = 0.62;
  const shaft =
    level > 1
      ? [
          [y0 + 0.24, r * 1.3],
          [y0 + 0.42, r * 1.3],
          [y0 + 0.5, r * 1.08],
          [y0 + h * 0.35, r * 1.03],
          [y0 + h * 0.7, r * 0.94],
          [colTop - cap, r * 0.84],
          [colTop - cap + 0.08, r * 0.95],
          [colTop - cap + 0.14, r * 0.86],
          [colTop - 0.34, r * 0.9],
          [colTop - 0.2, r * 1.22],
        ]
      : [
          [y0, r * 1.05],
          [colTop - 0.2, r * 0.9],
        ];
  lathe(out, 'trim', [x, z], shaft.map(([y, q]) => [y, q, q]), n, light, { capTop: false });
  const slab = r * 1.34;
  if (level > 1) abox(out, 'trim', [x - slab, y0, z - slab], [x + slab, y0 + 0.24, z + slab], base, { bottom: false });
  if (level) abox(out, 'trim', [x - slab, colTop - 0.2, z - slab], [x + slab, colTop + 0.02, z + slab], pale);
}

/** Window with a grille above it, as between all the columns. */
function windows(out, F, u, width, level, { door = false, sill = 2.3 } = {}) {
  if (!level) {
    fbox(out, door ? 'wood' : 'glass', F, u - width / 2, u + width / 2, door ? floor : sill, 5.4, 0, 0.05, door ? wood : dark);
    return;
  }
  const h = width / 2;
  const pane = (slot, y0, y1, d, color, grow = 0) => {
    const [a, b] = [u - h - grow, u + h + grow];
    quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
  };
  const low = door ? floor : sill;
  if (level > 1) {
    fbox(out, 'trim', F, u - h - 0.3, u - h, low, 5.7, 0, 0.16, light);
    fbox(out, 'trim', F, u + h, u + h + 0.3, low, 5.7, 0, 0.16, light);
    fbox(out, 'trim', F, u - h - 0.3, u + h + 0.3, 5.4, 5.8, 0, 0.17, light);
    fbox(out, 'trim', F, u - h - 0.5, u + h + 0.5, 5.8, 6.02, 0, 0.36, pale, { bottom: true });
    if (!door) fbox(out, 'trim', F, u - h - 0.4, u + h + 0.4, sill - 0.22, sill, 0, 0.28, pale, { bottom: true });
  }
  if (door) {
    pane('wood', floor, 4.5, 0.05, wood);
    pane('glass', 4.5, 5.4, 0.05, dark);
    if (level > 2) {
      for (const v of [-h, 0, h]) fbox(out, 'wood', F, u + v - 0.06, u + v + 0.06, floor, 5.4, 0.05, 0.13, rgb('5a3320'));
      for (const y of [1.5, 3, 4.5]) fbox(out, 'wood', F, u - h, u + h, y - 0.08, y + 0.08, 0.05, 0.12, rgb('5a3320'));
    }
  } else {
    pane('glass', sill, 5.4, 0.05, dark);
    if (level > 2) {
      fbox(out, 'trim', F, u - 0.05, u + 0.05, sill, 5.4, 0.05, 0.12, base);
      fbox(out, 'trim', F, u - h, u + h, 4.3, 4.42, 0.05, 0.12, base);
    }
  }
  pane('glass', 6.75, 7.65, 0.04, dark, 0.1);
  if (level > 2)
    for (const v of [-0.33, 0, 0.33]) fbox(out, 'trim', F, u + v * width - 0.04, u + v * width + 0.04, 6.75, 7.65, 0.04, 0.1, inner);
}
const pier = (out, F, u, w, level, d = 0.16) => {
  fbox(out, 'stone', F, u - w / 2, u + w / 2, floor, colTop, 0, d, light);
  if (level > 1) {
    fbox(out, 'trim', F, u - w / 2 - 0.08, u + w / 2 + 0.08, colTop - 0.3, colTop, 0, d + 0.1, pale, { bottom: true });
    fbox(out, 'trim', F, u - w / 2 - 0.08, u + w / 2 + 0.08, floor, floor + 0.4, 0, d + 0.1, base);
  }
};

/** Beams, frieze with round bosses, tooth course and cornice round the whole house. */
function beams(out, level) {
  const ring = upper(true);
  extrude(out, 'trim', ring, colTop, cornice - 0.55, light, { top: false, bottom: true });
  if (level > 1) extrude(out, 'trim', grow(ring, 0.1), colTop + 0.62, colTop + 0.78, pale, { bottom: true });
  if (level) extrude(out, 'trim', grow(ring, 0.22), cornice - 0.6, cornice - 0.38, pale, { bottom: true });
  extrude(out, 'trim', grow(ring, 0.5), cornice - 0.38, cornice, pale, { bottom: true });
  if (level < 2) return;
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[(i + 1) % ring.length], ring[i]);
    const teeth = level > 2 ? Math.floor(F.length / 0.42) : 0;
    for (let k = 0; k <= teeth; k++) {
      const u = (F.length * (k + 0.5)) / (teeth + 1);
      fbox(out, 'trim', F, u - 0.1, u + 0.1, cornice - 0.78, cornice - 0.6, 0, 0.14, pale, { bottom: true });
    }
    const n = Math.max(1, Math.round(F.length / 1.9));
    for (let k = 0; k < n; k++) boss(out, F, (F.length * (k + 0.5)) / n, 9.1, 0.24, level);
  }
}
function boss(out, F, u, y, r, level, d = 0.07) {
  const n = level > 2 ? 10 : 6;
  const p = (k, q, e) => F.P(u + q * Math.cos((k / n) * 2 * Math.PI), y + q * Math.sin((k / n) * 2 * Math.PI), e);
  fan(out, 'trim', Array.from({ length: n }, (_, k) => p(k, r * 0.8, d)), pale);
  for (let k = 0; k < n; k++) quad4(out, 'trim', p(k, r, 0), p(k + 1, r, 0), p(k + 1, r * 0.8, d), p(k, r * 0.8, d), inner);
}

/** Shell-shaped ornament standing on the attic. */
function shell(out, x, y, z, r, level) {
  const n = level > 2 ? 9 : 5;
  const p = (k, q, dz) => {
    const a = Math.PI * (1.04 - (1.08 * k) / n);
    return [x + q * Math.cos(a) * 0.82, y + 0.25 + q * Math.sin(a) * 1.1, z + dz];
  };
  abox(out, 'trim', [x - r * 0.75, y - 0.3, z - 0.2], [x + r * 0.75, y + 0.25, z + 0.2], pale, { bottom: false });
  for (let k = 0; k < n; k++) {
    const mid = p(k + 0.5, r * 1.06, 0.03);
    const [a, b] = [p(k, r * 0.94, 0.12), p(k + 1, r * 0.94, 0.12)];
    const [c, d] = [p(k, r * 0.94, -0.12), p(k + 1, r * 0.94, -0.12)];
    const [front, back] = [
      [x, y + 0.25, z + 0.2],
      [x, y + 0.25, z - 0.2],
    ];
    tri(out, 'trim', front, mid, a, k % 2 ? light : pale);
    tri(out, 'trim', front, b, mid, k % 2 ? inner : light);
    tri(out, 'trim', back, c, d, light);
    tri(out, 'trim', a, mid, c, pale);
    tri(out, 'trim', mid, d, c, pale);
    tri(out, 'trim', mid, b, d, pale);
  }
}

// Strokes of the letters in a cell of 1 by 1.
const strokes = {
  S: [[1, 0.9, 0.5, 1], [0.5, 1, 0, 0.78], [0, 0.78, 1, 0.26], [1, 0.26, 0.5, 0], [0.5, 0, 0, 0.1]],
  T: [[0, 1, 1, 1], [0.5, 0, 0.5, 1]],
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]],
  E: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.52, 0.75, 0.52], [0, 0, 0.9, 0]],
  B: [[0, 0, 0, 1], [0, 1, 0.8, 0.9], [0.8, 0.9, 0.8, 0.6], [0.8, 0.6, 0, 0.52], [0.8, 0.5, 0.95, 0.25], [0.95, 0.25, 0.8, 0], [0.8, 0, 0, 0]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
  K: [[0, 0, 0, 1], [0.95, 1, 0, 0.45], [0.25, 0.6, 1, 0]],
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.2], [0.5, 0.2, 1, 1], [1, 1, 1, 0]],
  U: [[0, 1, 0, 0.2], [0, 0.2, 0.5, 0], [0.5, 0, 1, 0.2], [1, 0.2, 1, 1]],
};
function lettering(out, F, text, u0, y0, h, pitch) {
  [...text].forEach((c, i) => {
    for (const [a, b, d, e] of strokes[c] ?? []) {
      const w = pitch * 0.68;
      const [p, q] = [
        [u0 + i * pitch + a * w, y0 + b * h],
        [u0 + i * pitch + d * w, y0 + e * h],
      ];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [s, t] = [(-(q[1] - p[1]) / l) * 0.05, ((q[0] - p[0]) / l) * 0.05];
      quad4(out, 'glass', F.P(p[0] - s, p[1] - t, 0.05), F.P(q[0] - s, q[1] - t, 0.05), F.P(q[0] + s, q[1] + t, 0.05), F.P(p[0] + s, p[1] + t, 0.05), letters);
    }
  });
}

function atticBlock(out, level) {
  const [x0, x1] = [porch[0] + 0.45, porch[1] - 0.45];
  const [z0, z1] = [5.6, porchFront - 0.45];
  const m = middle(porch);
  const F = facade([m, z1], [1, 0]);
  const half = (x1 - x0) / 2;
  const step = (d, y0, y1, color) => abox(out, 'trim', [x0 - d, y0, z0], [x1 + d, y1, z1 + d], color, { bottom: d > 0 });
  step(0, cornice, attic - 0.25, light);
  if (level) step(0.12, cornice, cornice + 0.3, pale);
  step(0.22, attic - 0.25, attic, pale);
  // Low gable: front and back faces with two shallow slopes behind them.
  const [a, b] = [half + 0.22, z1 + 0.22];
  const e = attic + 0.22;
  for (const [z, s] of [
    [b, 1],
    [z0, -1],
  ]) {
    const p = [[m - a, attic, z], [m + a, attic, z], [m + a, e, z], [m, peak, z], [m - a, e, z]];
    fan(out, 'trim', s > 0 ? p : p.reverse(), light);
  }
  for (const s of [-1, 1]) {
    const p = [[m + s * a, e, b], [m + s * a, e, z0], [m, peak, z0], [m, peak, b]];
    quad4(out, 'roof', ...(s > 0 ? p : p.reverse()), roofTone);
    const q = [[m + s * a, attic, b], [m + s * a, attic, z0], [m + s * a, e, z0], [m + s * a, e, b]];
    quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), light);
  }
  if (level) {
    shell(out, m, peak - 0.05, b - 0.3, 1.05, level);
    for (const s of [-1, 1]) shell(out, m + s * (a - 0.55), e + 0.1, b - 0.3, 0.85, level);
  }
  if (level < 2) {
    if (level) fbox(out, 'trim', F, -half + 0.6, half - 0.6, 10.95, 11.85, 0, 0.05, inner);
    return;
  }
  fbox(out, 'trim', F, -half + 0.45, half - 0.45, 10.75, 11.95, 0, 0.04, inner);
  lettering(out, F, 'STATE BANK MUSEUM', -4.65, 11.02, 0.66, 0.56);
  for (let k = -5; k <= 5; k++) boss(out, F, k * 0.98, 12.07, 0.1, level, 0.05);
}

function steps(out, level) {
  const n = [2, 3, 7, 7][level];
  for (let i = 0; i < n; i++) {
    const d = 0.35 + ((n - 1 - i) * 2.1) / Math.max(1, n - 1);
    abox(
      out,
      'trim',
      [porch[0] - d, i ? (floor * i) / n : foot, porchWall - 2],
      [porch[1] + d, (floor * (i + 1)) / n, porchFront + 0.2 + d],
      i % 2 ? pale : light,
      { bottom: false },
    );
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  // Base course, walls and beams.
  const plinth = upper(false);
  extrude(out, 'stone', grow(plinth, 0.18), foot, floor, base);
  extrude(out, 'stone', lower, floor, colTop, wall, { top: false });
  steps(out, level);
  beams(out, level);
  // Parapet with the flat roof behind it.
  const main = upper(false);
  extrude(out, 'stone', grow(main, -0.12), cornice, parapet - 0.22, wall, { top: false });
  extrude(out, 'trim', grow(main, 0.02), parapet - 0.22, parapet, pale, { holes: [grow(main, -0.75)], bottom: true });
  insideWalls(out, grow(main, -0.75), deck, parapet - 0.22);
  out.addCap('roof', 'palette:#ffffff', ringFor(grow(main, -0.75)), [], () => deck, [0, 1, 0], (p) => p, roofTone);
  atticBlock(out, level);

  // Porch: four columns before four piers, three doors.
  const m = middle(porch);
  const door = facade([m, porchWall], [1, 0]);
  const pitch = 3.55;
  for (const k of [-1.5, -0.5, 0.5, 1.5]) {
    column(out, [m + k * pitch, porchFront - 0.66], 0.6, floor, level);
    if (level) pier(out, door, k * pitch, 1.05, level, 0.24);
  }
  for (const k of [-1, 0, 1]) windows(out, door, k * pitch, 1.6, level, { door: true });

  // Colonnades in the two recesses.
  for (const [a, b] of [
    [porch[1], west[0]],
    [east[1], porch[0]],
  ]) {
    const F = facade([a, recessWall], [1, 0]);
    const w = b - a;
    for (const k of [1, 2, 3]) if (level) column(out, [a + (w * k) / 4, recess - 0.55], 0.44, floor, level);
    for (const k of [0, 1, 2, 3]) windows(out, F, (w * (k + 0.5)) / 4, 1.35, level);
  }

  // Pavilions: two columns between corner piers, pilasters on the inner side.
  for (const [span, s] of [
    [west, -1],
    [east, 1],
  ]) {
    const c = middle(span);
    const F = facade([c, wingFront - niche.depth], [1, 0]);
    const bay = (2 * niche.half) / 3;
    for (const k of [-0.5, 0.5]) column(out, [c + k * bay, wingFront - 0.55], 0.44, floor, level);
    for (const k of [-1, 0, 1]) windows(out, F, k * bay, 1.05, level);
    const x = s < 0 ? span[0] : span[1];
    const flank = s < 0 ? wallFace([x, recessWall], [x, wingFront]) : wallFace([x, wingFront], [x, recessWall]);
    const u = (z) => (s < 0 ? z - recessWall : wingFront - z);
    if (level) for (const z of [9, 13.6]) pier(out, flank, u(z), 1, level);
    windows(out, flank, u(11.3), 1.35, level);
  }

  // Sides and back were not seen: the same bays go round.
  const rows = [
    [[26.1, 5.7], [26.1, wingFront], 2],
    [[29.1, -9.7], [29.1, 5.7], 4],
    [[26.1, -17.8], [26.1, -9.7], 2],
    [[-26.2, -17.8], [26.1, -17.8], 13],
    [[-26.2, -9.7], [-26.2, -17.8], 2],
    [[-29.1, 5.7], [-29.1, -9.7], 4],
    [[-26.2, wingFront], [-26.2, 5.7], 2],
  ];
  for (const [a, b, n] of rows) {
    const G = wallFace(a, b);
    const outward = Math.abs(G.normal[0]) > 0.5 ? Math.sign(a[0]) === Math.sign(G.normal[0]) : G.normal[1] < 0;
    const F = outward ? G : wallFace(b, a);
    for (let k = 0; k < n; k++) {
      if (level || k % 2 === 0) windows(out, F, (F.length * (k + 0.5)) / n, 1.35, level);
      if (level && k) pier(out, F, (F.length * k) / n, 0.9, level);
    }
  }
}
const ringFor = (ring) => {
  const n = ring.length;
  const area = ring.reduce((a, p, i) => a + p[0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * p[1], 0);
  return area > 0 ? ring.slice().reverse() : ring;
};
function insideWalls(out, ring, y0, y1) {
  const r = ringFor(ring).slice().reverse();
  for (let i = 0; i < r.length; i++) {
    const [a, b] = [r[i], r[(i + 1) % r.length]];
    quad4(out, 'stone', [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], inner);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
