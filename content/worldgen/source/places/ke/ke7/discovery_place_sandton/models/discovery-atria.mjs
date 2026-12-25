/**
 * 1 Discovery Place: lobes of deep blue glass behind close upright fins. The finned skin rises and
 * falls in a wave along its top and its foot; plain dark glass is set back above and below it.
 */
import {
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  fins: { graph: 'metal_painted', slot: 'trim', metallic: 0.26, roughness: 0.6 },
  podium: { graph: 'stone_travertine', slot: 'foundation', metallic: 0, roughness: 0.86 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.88 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'solar-control curtain wall',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.23,
  },
};

const silver = rgb('d3d6d2');
const edge = rgb('c3c9c8');
const stone = rgb('c4b9a3');
const deck = rgb('8f938c');
const dome = rgb('b9bdb4');
const line = rgb('2b4154');
const skin = ['47698a', '426384', '4d7091', '3d5d7c', '456788'].map(rgb);
const upper = ['2f4f6a', '32536d', '2d4d67'].map(rgb);
const lower = ['26434f', '294754', '24404c', '2b4957'].map(rgb);
const rail = rgb('5f93a3');
const shade = rgb('1f3340');

const roofLevel = 33.65;
const storey = 4;
/* Storeys are counted down from the roof. */
const floors = Array.from({ length: 12 }, (_, i) => roofLevel - 0.6 - i * storey);
const terrace = 1.25;

/*
 * Along the outline, by the number of its corner: the top and the foot of the finned skin. The
 * stretch from 45 to 62 is read from the photograph taken in Katherine Street, the tall prow and
 * the wave beside it; the other fronts repeat its rule, high at every prow and low between them.
 */
const waves = [
  [0, 38.2, -4],
  [1, 37.4, -3.5],
  [2, 33, 0.5],
  [3, 29, 3.6],
  [5, 28.6, 4.4],
  [8, 28.6, 4.4],
  [11, 27.4, 4.2],
  [13, 25.6, 3],
  [15, 27.8, 3.6],
  [17, 28.6, 5.2],
  [20, 28.4, 6.2],
  [22, 29.6, 5.8],
  [24, 33.6, 4.8],
  [26, 35.4, 5.6],
  [27, 34.6, 6.4],
  [28, 28.4, 8.4],
  [30, 25.4, 9.6],
  [32, 25, 8.6],
  [33, 30.2, 3.8],
  [34, 34.4, 0],
  [36, 35.4, -0.6],
  [38, 33.4, 0.6],
  [39, 28.2, 4.4],
  [41, 27.4, 4.6],
  [43, 24.4, 2.2],
  [45, 23.6, 1.6],
  [46, 23.6, 1.6],
  [47, 24.3, 2.6],
  [48, 26.4, 5.7],
  [49, 28, 5.5],
  [50, 28.2, 4.6],
  [51, 27.6, 3.6],
  [53, 28, 4],
  [55, 28.8, 4.6],
  [57, 28.8, 4.6],
  [58, 30.4, 3.2],
  [59, 37, -3.8],
  [60, 38.5, -4],
  [62, 38.5, -4],
];

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const level = (a, b, t) => a + (b - a) * t * t * (3 - 2 * t);

/** Corner heights by the wave table, eased between its rows. */
function heights(at) {
  const n = site.outline.length;
  let i = waves.findLastIndex(([k]) => k <= at);
  if (i < 0) i = 0;
  const a = waves[i];
  const b = waves[i + 1] ?? [n, waves[0][1], waves[0][2]];
  const t = b[0] === a[0] ? 0 : (at - a[0]) / (b[0] - a[0]);
  return [level(a[1], b[1], t), level(a[2], b[2], t)];
}

/** The outline with its heights; near by its corners are cut into smoother curves. */
function outline(detail) {
  const base = site.outline
    .map(([x, z], at) => {
      const { a } = site.panels[at];
      return { x, z, at, foot: a.base - 3.4, ground: a.base + 0.9 };
    })
    // Far away every second corner of the tight curves is enough.
    .filter(({ x, z, at }) => {
      const [u, v] = site.outline[(at + 1) % site.outline.length];
      return detail > 0 || at % 2 === 0 || Math.hypot(u - x, v - z) > 9;
    });
  const n = base.length;
  const points = [];
  for (const [i, a] of base.entries()) {
    const b = base[(i + 1) % n];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const cuts = detail === 2 ? [0.25, 0.75] : [0];
    if (length > (detail === 0 ? 40 : 14)) {
      const parts = Math.ceil(length / (detail === 2 ? 7 : detail === 1 ? 11 : 28));
      const [from, to] = detail === 2 ? [1.5 / length, 1 - 1.5 / length] : [0, 1];
      cuts.length = 0;
      for (let j = 0; j < parts + (detail === 2 ? 1 : 0); j++) cuts.push(from + ((to - from) * j) / parts);
    }
    for (const t of cuts) {
      const at = a.at + ((b.at || site.outline.length) - a.at) * t;
      const mid = (k) => a[k] + (b[k] - a[k]) * t;
      const [top, bottom] = heights(at);
      const ground = mid('ground');
      const stoneTop = Math.max(ground + 0.5, Math.min(terrace, ground + 5));
      points.push({
        x: mid('x'),
        z: mid('z'),
        foot: Math.min(mid('foot'), ground - 3),
        stoneTop,
        bottom: Math.max(bottom, stoneTop + 0.05),
        top,
      });
    }
  }
  for (const [i, p] of points.entries()) {
    const a = points.at(i - 1);
    const b = points[(i + 1) % points.length];
    const [ux, uz] = [b.x - a.x, b.z - a.z];
    const l = Math.hypot(ux, uz);
    // The outline runs clockwise seen from above, so this normal looks out.
    p.n = [uz / l, -ux / l];
  }
  return points;
}
const P = (p, y, d = 0) => [p.x + p.n[0] * d, y, p.z + p.n[1] * d];

/** A wall between two neighbors, seen from outside; heights may differ and meet at one end. */
function wall(out, slot, a, b, la, lb, ha, hb, d, color) {
  if (ha - la < 0.02 && hb - lb < 0.02) return;
  // From outside b stands to the left of a.
  if (ha - la < 0.02) tri(out, slot, P(b, lb, d), P(a, la, d), P(b, hb, d), color);
  else if (hb - lb < 0.02) tri(out, slot, P(b, lb, d), P(a, la, d), P(a, ha, d), color);
  else {
    tri(out, slot, P(b, lb, d), P(a, la, d), P(a, ha, d), color);
    tri(out, slot, P(b, lb, d), P(a, ha, d), P(b, hb, d), color);
  }
}
/** A sloping strip between two offsets, seen from above (or from below). */
function strip(out, slot, a, b, ya, yb, inner, outer, up, color) {
  const [p, q, r, s] = [P(b, yb, outer), P(a, ya, outer), P(a, ya, inner), P(b, yb, inner)];
  const face = (x, y, z) => (up ? tri(out, slot, x, y, z, color) : tri(out, slot, z, y, x, color));
  face(p, q, r);
  face(p, r, s);
}

const setback = 2.4;
const recess = 1.1;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function building(out, detail) {
  const points = outline(detail);
  const pairs = points.map((p, i) => [p, points[(i + 1) % points.length], i]);
  const ledge = (p) => Math.min(p.top - 1.1, roofLevel);
  for (const [a, b, i] of pairs) {
    const tone = skin[(i * 2 + (i % 3)) % 5];
    if (detail === 0) wall(out, 'glass', a, b, a.bottom, b.bottom, a.top, b.top, 0, mix(tone, silver, 0.16));
    else {
      // Storey by storey, cut by the waves above and below.
      const step = detail === 2 ? 1 : 2;
      const lines = [roofLevel + storey - 0.6, ...floors].filter((_, k) => k % step === 0);
      for (const [k, high] of lines.entries()) {
        const low = high - storey * step;
        const last = k === lines.length - 1;
        const [la, lb] = [a, b].map((p) => clamp(last ? p.bottom : low, p.bottom, p.top));
        const [ha, hb] = [a, b].map((p) => clamp(k === 0 ? p.top : high, p.bottom, p.top));
        wall(out, 'glass', a, b, la, lb, ha, hb, 0, skin[(i * 2 + k * 3 + ((i * k) % 4)) % 5]);
        if (k === 0) continue;
        const [ta, tb] = [a, b].map((p) => high > p.bottom + 0.3 && high < p.top - 0.3);
        if (ta && tb && detail === 2)
          wall(out, 'glass', a, b, high - 0.06, high - 0.06, high + 0.06, high + 0.06, 0.04, line);
      }
    }
    // Pale edge along the wave, the back of the skin and the ledge behind it.
    if (detail) {
      wall(out, 'fins', a, b, a.top - 0.22, b.top - 0.22, a.top + 0.1, b.top + 0.1, 0.36, edge);
      strip(out, 'fins', a, b, a.top + 0.1, b.top + 0.1, -0.12, 0.36, true, edge);
      wall(out, 'fins', a, b, a.bottom - 0.12, b.bottom - 0.12, a.bottom + 0.16, b.bottom + 0.16, 0.36, edge);
    }
    const [ya, yb] = [ledge(a), ledge(b)];
    wall(out, 'glass', b, a, yb, ya, b.top + 0.1, a.top + 0.1, -0.12, upper[0]);
    strip(out, 'roof', a, b, ya, yb, -setback - 0.05, -0.12, true, deck);
    // Set-back top storeys with a clear rail along the roof.
    const rows = detail === 0 ? [[-20, roofLevel]] : [];
    if (detail)
      for (const high of [roofLevel, floors[0] - storey + 0.6, floors[0] - 2 * storey + 0.6])
        rows.push([high - storey, high]);
    for (const [k, [low, high]] of rows.entries())
      wall(
        out,
        'glass',
        a,
        b,
        clamp(low, ya, high),
        clamp(low, yb, high),
        Math.max(high, ya),
        Math.max(high, yb),
        -setback,
        upper[(i + k) % 3],
      );
    if (detail) {
      wall(out, 'glass', a, b, roofLevel, roofLevel, roofLevel + 1.1, roofLevel + 1.1, -setback + 0.1, rail);
      wall(out, 'glass', b, a, roofLevel, roofLevel, roofLevel + 1.1, roofLevel + 1.1, -setback + 0.02, rail);
    }
    // Dark glass drawn back under the skin, on a stone foot that follows the ground.
    strip(out, 'fins', a, b, a.bottom - 0.1, b.bottom - 0.1, -recess - 0.05, 0.36, false, shade);
    const middle = detail === 2 ? [0, 0.5, 1] : [0, 1];
    for (let k = 0; k + 1 < middle.length; k++) {
      const at = (p, t) => p.stoneTop + (p.bottom - p.stoneTop) * t;
      wall(
        out,
        'glass',
        a,
        b,
        at(a, middle[k]),
        at(b, middle[k]),
        at(a, middle[k + 1]),
        at(b, middle[k + 1]),
        -recess,
        lower[(i * 3 + k) % 4],
      );
    }
    strip(out, 'podium', a, b, a.stoneTop, b.stoneTop, -recess - 0.05, 0, true, stone);
    wall(out, 'podium', a, b, a.foot, b.foot, a.stoneTop, b.stoneTop, 0, stone);
  }
  if (detail) fins(out, points, detail);
  roof(out, points, detail);
}

/** Close upright fins, evenly spaced along the curve. */
function fins(out, points, detail) {
  const spacing = detail === 2 ? 1.5 : 3;
  let left = spacing / 2;
  for (const [i, a] of points.entries()) {
    const b = points[(i + 1) % points.length];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const u = [(b.x - a.x) / length, (b.z - a.z) / length];
    const n = [u[1], -u[0]];
    for (; left < length; left += spacing) {
      const t = left / length;
      const [low, high] = [a.bottom + (b.bottom - a.bottom) * t, a.top + (b.top - a.top) * t];
      const w = detail === 2 ? 0.055 : 0.14;
      const at = (s, d, y) => [a.x + u[0] * (left + s) + n[0] * d, y, a.z + u[1] * (left + s) + n[1] * d];
      const d = detail === 2 ? 0.34 : 0.1;
      quad4(out, 'fins', at(w, d, low), at(-w, d, low), at(-w, d, high), at(w, d, high), silver);
      if (detail < 2) continue;
      quad4(out, 'fins', at(w, 0, low), at(w, d, low), at(w, d, high), at(w, 0, high), silver);
      quad4(out, 'fins', at(-w, d, low), at(-w, 0, low), at(-w, 0, high), at(-w, d, high), silver);
    }
    left -= length;
  }
}

/** Flat roof with the two atrium lights: a pale rim and a low vault of glass. */
function roof(out, points, detail) {
  const inner = points.map((p) => [p.x - p.n[0] * setback, p.z - p.n[1] * setback]);
  const flat = [() => roofLevel, [0, 1, 0], (p) => p, deck];
  if (!withFootprintCaps(out).addCap('roof', '', outwardRing(inner), [], ...flat))
    throw new Error('The roof outline cannot be filled');
  for (const { ring, center } of site.skylights) {
    const every = detail === 2 ? 2 : 4;
    const rim = ring.filter((_, i) => i % every === 0).map(([x, , z]) => [x, z]);
    const area = rim.reduce((sum, [x, z], i) => {
      const [u, v] = rim[(i + 1) % rim.length];
      return sum + x * v - u * z;
    }, 0);
    const r = area > 0 ? rim : [...rim].reverse();
    const at = (p, s, y) => [center[0] + (p[0] - center[0]) * s, y, center[2] + (p[1] - center[2]) * s];
    const layers = [
      [1.04, 0, 'fins', dome],
      [1, 1.7, 'fins', dome],
      [0.8, 3, 'glass', rail],
      [0.45, 3.7, 'glass', rail],
    ];
    for (const [i, p] of r.entries()) {
      const q = r[(i + 1) % r.length];
      for (let k = 0; k + 1 < layers.length; k++) {
        const [s0, y0, slot, color] = layers[k + 0];
        const [s1, y1, , nextColor] = layers[k + 1];
        const [y, z] = [roofLevel + y0, roofLevel + y1];
        const c = k === 0 ? color : mix(nextColor, upper[i % 3], 0.35);
        quad4(out, k === 0 ? slot : 'glass', at(q, s0, y), at(p, s0, y), at(p, s1, z), at(q, s1, z), c);
      }
    }
    fan(out, 'glass', [...r].reverse().map((p) => at(p, 0.45, roofLevel + 3.7)), rail);
  }
}

export const buildSkyline = (out) => building(out, 0);
export const buildDistrict = (out) => building(out, 1);
export const buildMaster = (out) => building(out, 2);
