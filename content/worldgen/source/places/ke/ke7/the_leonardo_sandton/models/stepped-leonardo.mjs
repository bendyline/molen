/**
 * The Leonardo: one straight shaft of pale stone and dark glass, cut into stacked blocks by
 * recessed storeys whose round columns stand in the open, over a terrain-fitted podium.
 */
import {
  abox,
  facade,
  fan,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { graph: 'stone_travertine', slot: 'wall', metallic: 0, roughness: 0.82 },
  frame: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.84 },
  metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.6 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.89 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'tower glazing',
    slot: 'window',
    metallic: 0.16,
    roughness: 0.25,
  },
};

const stone = rgb('d8c7a8');
const reveal = rgb('b9a88b');
const concrete = rgb('b9b1a2');
const gray = rgb('8d8a82');
const steel = rgb('a9b4b8');
const dark = rgb('2c363b');
const band = rgb('34434d');
const bronze = rgb('4c4440');
const rail = rgb('86a5a4');
const corner = ['5d757c', '68818a', '566d76', '70888f'].map(rgb);
const room = ['2e393f', '3a474c', '333f42', '55605f', '2a3338'].map(rgb);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const average = mix(room[1], stone, 0.3);

/* Read from the photographs: 3.62 m from floor to floor, 2.45 m of it open. */
const storey = 3.62;
const clear = 2.45;
const sill = 1.15;
const podiumTop = 22.59;
const height = (rows) => rows * storey + 1.1;
/* Rows of openings and the foot of every block; the gap below each is about 6 m high. */
const blocks = [
  { rows: 5, y: 27.6, low: true },
  { rows: 11, y: 52.8, fin: true },
  { rows: 11, y: 99.7, pier: true },
  { rows: 9, y: 146.6, pier: true },
  { rows: 7, y: 186.4, pier: true },
];
const inset = 0.45;

/* Openings along one stone panel, metres from its left edge. */
const regular = (at) => [
  [at + 1.4, at + 3.85],
  [at + 5.35, at + 11.85, true],
  [at + 13.35, at + 15.8],
];
const west = {
  glass: [[0, 4], [21.3, 28.56]],
  panels: [{ u: [4, 21.3], open: regular(4.05) }],
};
const westLow = {
  glass: [[0, 3.2], [22.8, 28.56]],
  panels: [{ u: [3.2, 22.8], open: [[4.4, 10.4, true], [11.8, 17.8, true], [19.2, 21.7]] }],
};
const long = {
  glass: [[0, 5.4], [49.4, 54.94]],
  panels: [
    { u: [5.4, 22.8], open: regular(5.45) },
    { u: [32, 49.4], open: regular(32.05) },
  ],
  slot: [22.8, 32],
};
const longLow = {
  glass: [[0, 3.2], [51.74, 54.94]],
  panels: [
    { u: [3.2, 23.4], open: [[4.4, 10.4, true], [11.8, 17.8, true], [19.4, 22]] },
    { u: [23.4, 31.5], open: [] },
    { u: [31.5, 51.74], open: [[32.9, 35.5], [37.1, 43.1, true], [44.5, 50.5, true]] },
  ],
  shade: true,
};

const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const shelf = (out, slot, F, u0, u1, y, back, front, color) =>
  quad4(out, slot, F.P(u0, y, front), F.P(u1, y, front), F.P(u1, y, back), F.P(u0, y, back), color);
const soffit = (out, slot, F, u0, u1, y, back, front, color) =>
  quad4(out, slot, F.P(u0, y, back), F.P(u1, y, back), F.P(u1, y, front), F.P(u0, y, front), color);
const cheek = (out, slot, F, u, y0, y1, from, to, color) =>
  quad4(out, slot, F.P(u, y0, from), F.P(u, y0, to), F.P(u, y1, to), F.P(u, y1, from), color);

/** A stone panel with rows of openings: deep reveals near by, dark panes in the plane far away. */
function panel(out, F, { u: [a, b], open }, y0, y1, rows, detail, { pier = false, seed = 0 } = {}) {
  const d = -inset;
  if (detail < 2 || open.length === 0) {
    pane(out, 'stone', F, a, b, y0, y1, d, stone);
    for (const [k, [l, r]] of open.entries()) {
      if (detail === 0) {
        pane(out, 'glass', F, l, r, rows[0][0], rows.at(-1)[1], d + 0.09, average);
        continue;
      }
      for (const [i, [low, high]] of rows.entries())
        pane(out, 'glass', F, l, r, low, high, d + 0.06, room[(i * 3 + k * 2 + seed) % 5]);
    }
    return;
  }
  const depth = d - 1.1;
  let left = a;
  for (const [k, [l, r, wide]] of open.entries()) {
    pane(out, 'stone', F, left, l, y0, y1, d, stone);
    cheek(out, 'stone', F, l, y0, y1, d, depth, reveal);
    cheek(out, 'stone', F, r, y0, y1, depth, d, reveal);
    let floor = y0;
    for (const [i, [low, high]] of rows.entries()) {
      pane(out, 'stone', F, l, r, floor, low, d, stone);
      shelf(out, 'stone', F, l, r, low, depth, d, reveal);
      soffit(out, 'stone', F, l, r, high, depth, d, reveal);
      const tone = room[(i * 3 + k * 2 + seed + (i % 3) * k) % 5];
      const mid = (l + r) / 2;
      if (wide && !pier) {
        pane(out, 'glass', F, l, mid, low, high, depth, tone);
        pane(out, 'glass', F, mid, r, low, high, depth, room[(i * 2 + k + seed) % 5]);
      } else pane(out, 'glass', F, l, r, low, high, depth, tone);
      pane(out, 'glass', F, l, r, low, low + 1.02, d - 0.12, rail);
      floor = high;
    }
    pane(out, 'stone', F, l, r, floor, y1, d, stone);
    if (wide && pier) {
      const mid = (l + r) / 2;
      pane(out, 'stone', F, mid - 0.5, mid + 0.5, y0, y1, d - 0.06, stone);
      cheek(out, 'stone', F, mid - 0.5, y0, y1, depth, d - 0.06, reveal);
      cheek(out, 'stone', F, mid + 0.5, y0, y1, d - 0.06, depth, reveal);
    }
    left = r;
  }
  pane(out, 'stone', F, left, b, y0, y1, d, stone);
}

/** The glazed corner bays stand a hand before the stone, with a dark band at every floor. */
function bay(out, F, [a, b], y0, y1, rows, detail, start, seed) {
  const outer = start ? b : a;
  if (detail < 2) pane(out, 'glass', F, a, b, y0, y1, 0, mix(corner[0], band, 0.22));
  else {
    let floor = y0;
    for (const [i, [low, high]] of rows.entries()) {
      pane(out, 'glass', F, a, b, floor, low - 0.35, 0, band);
      pane(out, 'glass', F, a, b, low - 0.35, high + 0.15, 0, corner[(i * 3 + seed) % 4]);
      floor = high + 0.15;
    }
    pane(out, 'glass', F, a, b, floor, y1, 0, band);
    const n = Math.round((b - a) / 1.3);
    for (let i = 1; i < n; i++) {
      const u = a + ((b - a) * i) / n;
      pane(out, 'metal', F, u - 0.04, u + 0.04, y0, y1, 0.05, dark);
    }
  }
  if (detail === 1)
    for (const [low] of rows) pane(out, 'glass', F, a, b, low - 1.15, low - 0.35, 0.05, band);
  soffit(out, 'frame', F, a, b, y0, -inset, 0, gray);
  shelf(out, 'roof', F, a, b, y1, -inset, 0, gray);
  if (start) cheek(out, 'glass', F, outer, y0, y1, 0, -inset, band);
  else cheek(out, 'glass', F, outer, y0, y1, -inset, 0, band);
}

/** The recessed strip in the middle of a long front, with balconies and, on one block, the fin. */
function balconies(out, F, [a, b], y0, y1, rows, detail, fin) {
  const back = -2.4;
  if (detail === 0) {
    pane(out, 'glass', F, a, b, y0, y1, -inset, mix(room[0], band, 0.5));
  } else {
    cheek(out, 'stone', F, a, y0, y1, -inset, back, reveal);
    cheek(out, 'stone', F, b, y0, y1, back, -inset, reveal);
    pane(out, 'glass', F, a, b, y0, y1, back, room[0]);
    for (const [i, [low]] of rows.entries()) {
      const y = low - 0.02;
      if (i === 0) {
        // The lowest slab closes the strip down to the foot of the block.
        pane(out, 'stone', F, a, b, y0, y, -inset, stone);
        shelf(out, 'frame', F, a, b, y, back, -inset, concrete);
        if (detail === 2) pane(out, 'glass', F, a, b, y, y + 1.05, -0.78, rail);
        continue;
      }
      pane(out, 'frame', F, a, b, y - 0.4, y, -0.7, concrete);
      if (detail === 1) continue;
      shelf(out, 'frame', F, a, b, y, back, -0.7, concrete);
      soffit(out, 'frame', F, a, b, y - 0.4, back, -0.7, gray);
      pane(out, 'glass', F, a, b, y, y + 1.05, -0.78, rail);
    }
    if (detail === 2)
      for (const u of [a + 2.6, b - 2.6]) {
        pane(out, 'stone', F, u - 0.55, u + 0.55, y0, y1, back + 0.3, reveal);
      }
    soffit(out, 'stone', F, a, b, y1 - 0.45, back, -inset, reveal);
    pane(out, 'stone', F, a, b, y1 - 0.45, y1, -inset, stone);
  }
  if (!fin) return;
  const mid = (a + b) / 2;
  pane(out, 'metal', F, mid - 0.35, mid + 0.35, y0, y1, 0.9, steel);
  cheek(out, 'metal', F, mid - 0.35, y0, y1, back, 0.9, steel);
  cheek(out, 'metal', F, mid + 0.35, y0, y1, 0.9, back, steel);
  if (detail === 0) return;
  soffit(out, 'metal', F, mid - 0.35, mid + 0.35, y0, back, 0.9, steel);
  shelf(out, 'metal', F, mid - 0.35, mid + 0.35, y1, back, 0.9, steel);
}

const [frontLeft, backLeft, backRight, frontRight] = site.shaft;
const fronts = [
  wallFace(frontLeft, frontRight),
  wallFace(frontRight, backRight),
  wallFace(backRight, backLeft),
  wallFace(backLeft, frontLeft),
];

/** The shaft's outline drawn in by d metres, as x/z points in the order of `fronts`. */
function ring(d) {
  const at = (F, u) => {
    const [x, , z] = F.P(u, 0, -d);
    return [x, z];
  };
  return fronts.map((F) => at(F, d));
}
const flat = (out, slot, points, y, up, color) => {
  const p = points.map(([x, z]) => [x, y, z]);
  fan(out, slot, up ? p : [...p].reverse(), color);
};

/** A recessed storey: dark walls set back behind round columns, closed above and below. */
function gap(out, y0, y1, detail, open = false) {
  const inner = ring(3.2);
  for (const [k, p] of inner.entries()) {
    const F = wallFace(p, inner[(k + 1) % 4]);
    if (detail < 2) {
      pane(out, 'glass', F, 0, F.length, y0, y1, 0, mix(room[0], bronze, 0.3));
    } else {
      const n = k % 2 ? 5 : 9;
      for (let i = 0; i < n; i++) {
        const [a, b] = [(F.length * i) / n, (F.length * (i + 1)) / n];
        const solid = !open && i % 3 === 1;
        pane(out, 'glass', F, a, b, y0, y1, 0, solid ? bronze : room[(i * 2 + k) % 5]);
      }
      pane(out, 'metal', F, 0, F.length, (y0 + y1) / 2 - 0.2, (y0 + y1) / 2 + 0.2, 0.05, dark);
    }
    const G = fronts[k];
    const posts = [0, k % 2 ? 3 : 4, k % 2 ? 4 : 7][detail];
    for (let i = 0; i < posts; i++) {
      const u = 1.9 + ((G.length - 3.8) * i) / posts;
      const at = (a, r) => G.P(u + r * Math.cos(a), 0, -1.9 + r * Math.sin(a));
      const sides = detail === 2 ? 6 : 4;
      for (let s = 0; s < sides; s++) {
        const [a0, a1] = [s, s + 1].map((t) => ((t + 0.5) / sides) * Math.PI * 2);
        const [p0, p1] = [at(a0, 0.58), at(a1, 0.58)];
        quad4(
          out,
          'frame',
          [p1[0], y0, p1[2]],
          [p0[0], y0, p0[2]],
          [p0[0], y1, p0[2]],
          [p1[0], y1, p1[2]],
          concrete,
        );
      }
    }
    if (detail === 2 && y0 > podiumTop + 1)
      pane(out, 'glass', G, 0.3, G.length - 0.3, y0, y0 + 1.1, -0.3, rail);
  }
}

function shaft(out, detail) {
  for (const [n, block] of blocks.entries()) {
    const y0 = block.y;
    const y1 = y0 + height(block.rows);
    const rows = Array.from({ length: block.rows }, (_, i) => [
      y0 + sill + i * storey,
      y0 + sill + i * storey + clear,
    ]);
    gap(out, n === 0 ? podiumTop : blocks[n - 1].y + height(blocks[n - 1].rows), y0, detail, !n);
    for (const [k, F] of fronts.entries()) {
      const plan = block.low ? (k % 2 ? westLow : longLow) : k % 2 ? west : long;
      // The mapped sides differ by some centimetres: stretch the measured widths to fit.
      const s = F.length / (k % 2 ? 28.56 : 54.94);
      const G = { ...F, P: (u, y, d) => F.P(u * s, y, d) };
      for (const [i, bays] of plan.glass.entries())
        bay(out, G, bays, y0, y1, rows, detail, i === 0, n + k);
      for (const [i, p] of plan.panels.entries())
        panel(out, G, p, y0, y1, rows, detail, { pier: block.pier, seed: n + k + i * 3 });
      if (plan.slot) balconies(out, G, plan.slot, y0, y1, rows, detail, block.fin);
      if (plan.shade) {
        pane(out, 'glass', G, 22.7, 32.4, y0 + 0.5, y0 + 3 * storey + 0.6, 0.02, band);
        pane(out, 'glass', G, 24.4, 30.7, y0 + 3 * storey + 0.6, y1 - 0.7, 0.02, corner[2]);
      }
    }
    flat(out, 'frame', ring(inset), y0, false, gray);
    flat(out, 'roof', ring(inset), y1, true, gray);
  }
  // Finished top not seen in an open photograph: the published three-storey penthouse, set back
  // under a plant screen.
  const last = blocks.at(-1);
  const y = last.y + height(last.rows);
  for (const [d, low, high, slot, color] of [
    [3.4, y, 223.9, 'glass', room[1]],
    [8.2, 223.9, 227.9, 'metal', gray],
  ]) {
    const r = ring(d);
    for (const [k, p] of r.entries()) {
      const F = wallFace(p, r[(k + 1) % 4]);
      pane(out, slot, F, 0, F.length, low, high, 0, color);
      if (slot !== 'glass') continue;
      pane(out, 'stone', F, 0, F.length, high - 0.9, high, 0.12, stone);
      if (detail === 0) continue;
      for (const v of [low + storey, low + 2 * storey])
        pane(out, 'stone', F, 0, F.length, v - 0.4, v + 0.4, 0.12, stone);
      const posts = (k % 2 ? 2 : 4) * detail;
      for (let i = 0; i <= posts; i++) {
        const u = 0.5 + ((F.length - 1) * i) / posts;
        pane(out, 'stone', F, u - 0.5, u + 0.5, low, high, 0.16, stone);
      }
    }
    flat(out, 'roof', r, high, true, gray);
  }
}

/** Stone podium: storeys of deep, wide windows between piers, above the falling ground. */
function podium(out, detail) {
  const foot = -2.6;
  const [nw, ne, se, sw] = site.footprint;
  const sides = [
    [sw, se, () => 0],
    [se, ne, (t) => 0.2 + 2.6 * t],
    [ne, nw, (t) => 2.6 + 1.4 * t],
    [nw, sw, (t) => (t < 0.6 ? 6.6 : 6.6 - 13 * (t - 0.6))],
  ];
  const levels = [[0.9, 4.4], [5.6, 8.9], [10.1, 13.4], [14.6, 17.7], [18.9, 21.4]];
  for (const [k, [a, b, ground]] of sides.entries()) {
    const F = wallFace(a, b);
    const pieces = k === 0 ? [[0, 15.1], [15.1, 39.1], [39.1, F.length]] : [[0, F.length]];
    for (const [i, [from, to]] of pieces.entries()) {
      const lobby = k === 0 && i === 1;
      const count = Math.max(1, Math.round((to - from) / (detail === 2 ? 6.2 : 15)));
      const step = (to - from) / count;
      for (let j = 0; j < count; j++) {
        const [l, r] = [from + j * step, from + (j + 1) * step];
        const high = Math.max(ground(l / F.length), ground(r / F.length));
        const rows = levels.filter(([low]) => low > high + 0.7 && (!lobby || low > 18));
        const y0 = lobby ? 17.9 : foot;
        if (detail === 0 || rows.length === 0) pane(out, 'stone', F, l, r, y0, podiumTop, 0, stone);
        else {
          const G = { ...F, P: (u, y, d) => F.P(u, y, d + inset) };
          panel(out, G, { u: [l, r], open: [[l + 0.75, r - 0.75]] }, y0, podiumTop, rows, detail, {
            seed: j + k,
          });
        }
        if (detail === 0)
          pane(out, 'glass', F, l + 1, r - 1, Math.max(high + 1, lobby ? 18.9 : 5.6), 21.4, 0.09, average);
      }
    }
  }
  flat(out, 'roof', [sw, se, ne, nw], podiumTop, true, gray);
}

/** The recessed lobby on Maude Street with its steps, set out on the falling pavement. */
function lobby(out, detail) {
  const wall = 41.170767;
  const back = 36.4;
  const top = 17.9;
  const rise = detail === 0 ? 2 : detail === 1 ? 3 : 5;
  const at = (row, j) => row.first + ((row.landing - row.first) * j) / (rise - 1);
  for (const [i, a] of site.steps.slice(0, -1).entries()) {
    const b = site.steps[i + 1];
    for (let j = 0; j < rise; j++) {
      const front = a.front + ((wall - a.front) * j) / rise;
      const rear = a.front + ((wall - a.front) * (j + 1)) / rise;
      const left = [a.x, at(a, j), front];
      const right = [b.x, at(b, j), front];
      quad4(out, 'frame', left, right, [b.x, at(b, j), rear], [a.x, at(a, j), rear], concrete);
      const low = (row) => (j === 0 ? row.base - 1.2 : at(row, j - 1));
      quad4(out, 'frame', [a.x, low(a), front], [b.x, low(b), front], right, left, concrete);
    }
    quad4(
      out,
      'frame',
      [a.x, a.landing, wall],
      [b.x, b.landing, wall],
      [b.x, b.landing, back],
      [a.x, a.landing, back],
      concrete,
    );
    const F = facade([a.x, back], [1, 0]);
    const width = b.x - a.x;
    const n = detail === 2 ? Math.round(width / 2) : detail === 1 ? 2 : 1;
    for (let j = 0; j < n; j++) {
      const [u0, u1] = [(width * j) / n, (width * (j + 1)) / n];
      const y = Math.min(a.landing, b.landing);
      pane(out, 'glass', F, u0, u1, y, top, 0, corner[(j * 3 + i) % 4]);
      if (detail === 2)
        for (const v of [5.4, 9.6, 13.8])
          pane(out, 'metal', F, u0, u1, v - 0.1, v + 0.1, 0.06, dark);
      if (detail) abox(out, 'metal', [a.x + u0 - 0.07, y, back], [a.x + u0 + 0.07, top, back + 0.18], dark);
    }
  }
  const [first, , end] = site.steps;
  // Side walls of the recess and of the steps, and its ceiling.
  for (const [row, sign] of [
    [first, 1],
    [end, -1],
  ]) {
    const G = facade([row.x, sign > 0 ? wall : back], [0, -sign]);
    pane(out, 'stone', G, 0, wall - back, row.landing - 1, top, 0, reveal);
    const side = facade([row.x, sign > 0 ? wall : row.front], [0, sign]);
    for (let j = 0; j < rise; j++) {
      const near = ((row.front - wall) * (rise - j)) / rise;
      const far = ((row.front - wall) * (rise - j - 1)) / rise;
      const [u0, u1] = sign > 0 ? [far, near] : [row.front - wall - near, row.front - wall - far];
      pane(out, 'frame', side, u0, u1, row.base - 1.2, at(row, j), 0, concrete);
    }
  }
  quad4(
    out,
    'frame',
    [first.x, top, back],
    [end.x, top, back],
    [end.x, top, wall],
    [first.x, top, wall],
    concrete,
  );
  if (detail === 0) return;
  for (const x of [-4, 0, 4, 8, 12])
    abox(out, 'stone', [x - 0.4, 0.8, 39.9], [x + 0.4, top, 40.7], stone);
  abox(out, 'metal', [0.6, 1, back + 0.1], [7.4, 4.9, back + 0.5], dark);
  const F = facade([0.6, back + 0.5], [1, 0]);
  for (let i = 0; i < 4; i++)
    pane(out, 'glass', F, 0.2 + i * 1.62, 1.74 + i * 1.62, 1.1, 4.6, 0.04, corner[i]);
}

function build(out, detail) {
  podium(out, detail);
  lobby(out, detail);
  shaft(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
