/**
 * Chongqing Grand Theatre at Jiangbeizui: eleven narrow slabs of pale green glass stand side by
 * side on a stone deck, running from the city end to the river end. Each slab is one polygon in
 * side view. Its ends lean out and carry a ladder of green blades before dark glass; three slabs in
 * the middle hang over the doors at both ends, the second slab on either side hangs over a side
 * door, and two stage towers rise out of the middle ones. Dark joints part the slabs.
 *
 * Plan: the mapped outline (registered-plan.mjs). Side views: read from three open photographs
 * whose cameras were fitted to that outline (reference-rights/open-review.md); the north and the
 * south side show the same polygons.
 *
 * Frame: +X north, +Z towards the river point in the east. The deck lies at Y = 32.
 */
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { perimeter, slabCenters, SLAB_WIDTH } from './registered-plan.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.87, metallic: 0 },
  floor: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.08 },
  outerGlass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.45, metallic: 0.05 },
  entryGlass: { slot: 'window', localRef: 'palette:#feffff', roughness: 0.24, metallic: 0.1 },
  glazedRoof: { slot: 'roof', localRef: 'palette:#fdffff', roughness: 0.4, metallic: 0.05 },
};
const jade = ['7ba298', '759b91', '82a89d', '789e95', '7fa59b', '729890'].map(rgb);
const topJade = ['a4bfb6', '9cb8af', 'aac4bb', 'a0bbb3'].map(rgb);
const frame = rgb('86a498');
const blade = rgb('7d9b90');
const joint = rgb('59756d');
const endMean = rgb('566d68');
const clear = rgb('33464b');
const panes = ['2f4147', '384c52', '2a3b41'].map(rgb);
const infill = rgb('3f5452');
const dust = rgb('c3b8a8');
const base = rgb('b6ac9e');
const riverWall = rgb('d9d2c6');
const plaza = 32;

/**
 * The slabs in side view: Y over Z. `top` runs from the river end to the city end over the roof,
 * `foot` back along the ground or along the underside of a part that hangs free.
 */
const STAGE = [[37.4, 69.2], [32.1, 93.1], [6.3, 89.8], [0, 72.1]]; // the taller tower, five slabs wide
const PROFILES = {
  low: {
    top: [[54, 50.6], [-4.8, 62.4], [-36.4, 37.3]],
    foot: [[-35.9, 32], [46.6, 32]],
  },
  second: {
    top: [[82.9, 50.4], [-34, 74.5], [-65.5, 67.1]],
    foot: [[-77, 45.3], [-43.4, 37.5], [-36, 37.5], [-36, 32], [76.1, 32]],
  },
  third: {
    top: [[95.6, 55.9], [52.4, 67.8], [14, 57.7], [-33.8, 74.3], [-118, 53.5]],
    foot: [[-111.9, 32], [86.4, 32]],
  },
  fourth: {
    top: [[103, 53], ...STAGE, [-24, 67.6], [-46.6, 71.7], [-126.1, 51.8]],
    foot: [[-120.3, 32], [94.5, 32]],
  },
  middle: {
    top: [[106.8, 54.1], ...STAGE, [-18, 69], [-33.6, 73.5], [-37.6, 82.2], [-64.2, 78.8], [-77.1, 65], [-100.2, 59.7], [-130.7, 55.7]],
    foot: [[-125.4, 40], [-108, 40], [-108, 32], [87, 32], [87, 38.5], [100.8, 38.5]],
  },
};
// From north to south.
const ORDER = ['low', 'second', 'third', 'fourth', 'middle', 'middle', 'middle', 'fourth', 'third', 'second', 'low'];
/** Groups of narrow upright windows: slab, side, first and last edge, sill, head, count. */
const WINDOWS = [
  [0, 1, 45, 39.5, 40.9, 44.5, 3],
  [0, 1, 31.8, 23.7, 46.9, 50.6, 4],
  [0, 1, 16.3, 10.4, 52.9, 56.5, 3],
  [0, 1, 6.3, -2.2, 52.8, 56.5, 4],
  [0, 1, 12, 6.3, 39, 42.7, 3],
  [0, 1, 40.3, 34.6, 32.4, 36.6, 3],
  [0, 1, -10.3, -20.9, 32.4, 34.9, 5],
  [1, 1, 72.1, 66.6, 38.6, 46.3, 3],
  [1, 1, 67.4, 64, 32.4, 34.6, 2],
  [1, 1, -21.2, -29.8, 52.9, 56.6, 4],
  [1, 1, -36.4, -39.3, 53, 58.7, 2],
  [1, 1, -43.9, -54.8, 53, 58.7, 5],
  [1, 1, -58.9, -64.6, 53, 58.7, 3],
  [2, 1, -84.8, -88.1, 47, 55, 2],
  [2, 1, -94.8, -101, 39.1, 47, 3],
  [2, 1, -79.4, -88.3, 33.4, 38.8, 4],
  [8, -1, -84.4, -87.6, 47.4, 55.2, 2],
  [8, -1, -94.3, -100.8, 39.4, 47.4, 3],
  [8, -1, -79.1, -87.8, 32.4, 39.7, 4],
  [8, -1, -60.1, -69.9, 32.4, 35.9, 4],
  [9, -1, -53.8, -62.5, 47.2, 54.9, 4],
  [9, -1, 72.6, 66.7, 39.3, 47.1, 3],
  [9, -1, 67.5, 64.4, 32.4, 35.6, 2],
];
// Side stairs centred on the transverse line through the OSM theatre outline centroid (z -8.25).
const northStair = { axis: 'x', x: 75.7, z: -8.25, width: 27.5, run: 22, low: 28.72, high: plaza };
const southStair = {
  axis: 'x', x: -68, z: -8.25, width: 28.01, run: 15.7, low: 26.65, high: plaza, sign: -1,
};
const DETAIL = {
  closeup: { column: 3.2, course: 3.4, joints: true, blades: 2.05, deep: true, windows: true, cross: 3 },
  street: { column: 9, course: 6.8, joints: false, blades: 2.05, deep: false, windows: true, cross: 1 },
  district: { column: 400, course: 400, joints: false, blades: 4.6, deep: false, windows: false, cross: 1 },
  skyline: { column: 400, course: 400, joints: false, blades: 0, deep: false, windows: false, cross: 1 },
};

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const shade = (color, k) => color.map((ch) => ch * k);
const point = ([x, z], y) => [x, y, z];
function patch(out, slot, [a, b, c, d], color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}
/** A flat convex face that looks towards `out_`; slivers are left out. */
function face(out, slot, points, look, color) {
  const n = [0, 0, 0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]);
    n[1] += (p[2] - q[2]) * (p[0] + q[0]);
    n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  });
  const ring = n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0 ? points.toReversed() : points;
  for (let i = 2; i < ring.length; i++) {
    const [a, b, c] = [ring[0], ring[i - 1], ring[i]];
    const [u, v] = [b.map((k, j) => k - a[j]), c.map((k, j) => k - a[j])];
    if (Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) > 4e-3) tri(out, slot, a, b, c, color);
  }
}

function deck(out, detail) {
  const pierFeet = [23.4, 0.2, 0.0, 14.6, 24.4, 26.3];
  const terrace = perimeter.flatMap((corner, edge) => {
    const paneled = edge >= 1 && edge <= 3;
    const start = { corner, foot: pierFeet[edge], paneled };
    const stair = { 0: northStair, 3: southStair }[edge];
    if (!stair) return [start];
    const next = (edge + 1) % perimeter.length;
    const [endX, endZ] = perimeter[next];
    const half = (stair.width / 2) * Math.sign(endZ - corner[1]);
    const mouth = (z) => {
      const t = (z - corner[1]) / (endZ - corner[1]);
      return {
        corner: [corner[0] + (endX - corner[0]) * t, z],
        foot: pierFeet[edge] + (pierFeet[next] - pierFeet[edge]) * t,
        paneled: false,
      };
    };
    const a = mouth(stair.z - half);
    const b = mouth(stair.z + half);
    return [
      start,
      a,
      { ...a, corner: [stair.x, a.corner[1]] },
      { ...b, corner: [stair.x, b.corner[1]] },
      { ...b, paneled },
    ];
  });
  const outer = terrace.map(({ corner }) => point(corner, plaza));
  const footer = terrace.map(({ corner, foot }) => point(corner, foot));
  for (const [i, a] of outer.entries()) {
    const j = (i + 1) % outer.length;
    const b = outer[j];
    const p = footer[i];
    const q = footer[j];
    const floor = [p, a, b, q];
    patch(out, 'stone', floor, shade(riverWall, i % 3 === 0 ? 0.97 : 1.03));
    if (detail === 'skyline') continue;
    if (terrace[i].paneled) {
      const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const count = Math.ceil(length / (detail === 'closeup' ? 5.05 : 7.8));
      const along = (f, y) => {
        const v = lerp(a, b, f);
        const r = Math.hypot(v[0], v[2]);
        return [v[0] + (0.09 * v[0]) / r, v[1] - y, v[2] + (0.09 * v[2]) / r];
      };
      for (let bay = 0; bay < count; bay++) {
        const l = (bay + 0.26) / count,
          r = (bay + 0.73) / count;
        patch(
          out,
          'entryGlass',
          [along(l, 4.95), along(l, 1.48), along(r, 1.48), along(r, 4.95)],
          shade(clear, 0.92 + (bay % 4) * 0.025),
        );
      }
      if (detail === 'closeup')
        beam(out, 'edge', lerp(a, p, 0.16), lerp(b, q, 0.16), 0.064, 0.098, base);
    }
  }
  const indices = earcut(terrace.flatMap(({ corner }) => corner));
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((index) => outer[index]);
    tri(out, 'stone', a, ...(normalFor(a, b, c)[1] > 0 ? [b, c] : [c, b]), dust);
  }
}


/** Height of the upper or lower edge of a slab at z; both edges are functions of z. */
function edges(profile) {
  const { top, foot } = PROFILES[profile];
  // The lower edge runs from the city end to the river end, with both leaning ends in it or above.
  const [river, city] = [top[0], top.at(-1)];
  const low = [...foot].toReversed(); // river to city
  const upper = [...top],
    lower = [...low];
  if (low[0][0] > river[0]) upper.unshift(low[0]);
  else lower.unshift(river);
  if (low.at(-1)[0] < city[0]) upper.push(low.at(-1));
  else lower.push(city);
  const at = (line, side) => (z) => {
    let best = side > 0 ? -Infinity : Infinity;
    for (let i = 1; i < line.length; i++) {
      const [[a, p], [b, q]] = [line[i - 1], line[i]];
      if (z > a + 1e-9 || z < b - 1e-9) continue;
      const y = Math.abs(a - b) < 1e-9 ? (side > 0 ? Math.max(p, q) : Math.min(p, q)) : p + ((q - p) * (a - z)) / (a - b);
      best = side > 0 ? Math.max(best, y) : Math.min(best, y);
    }
    return best;
  };
  return { upper, lower, high: at(upper, 1), low: at(lower, -1), z0: upper.at(-1)[0], z1: upper[0][0] };
}
const SHAPES = Object.fromEntries(Object.keys(PROFILES).map((name) => [name, edges(name)]));

/** Cut a convex polygon of [z, y] at a height and keep the part above (way 1) or below (way -1). */
function cut(poly, y, way) {
  const out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const [d, e] = [(p[1] - y) * way, (q[1] - y) * way];
    if (d >= 0) out.push(p);
    if (d > 0 !== e > 0 && Math.abs(d - e) > 1e-9) out.push([p[0] + ((q[0] - p[0]) * d) / (d - e), y]);
  });
  return out;
}

/** One long side of a slab at x, in columns and courses; what the neighbor hides stays plain. */
function flank(out, name, x, way, neighbor, options, seed) {
  const s = SHAPES[name],
    n = neighbor && SHAPES[neighbor];
  const stops = new Set([...s.upper, ...s.lower].map((p) => p[0]));
  for (let z = s.z0; z < s.z1; z += options.column) stops.add(z);
  const zs = [...stops].sort((a, b) => a - b).filter((z, i, all) => i === 0 || z - all[i - 1] > 1e-6);
  const look = [way, 0, 0];
  const put = (poly, color) => poly.length > 2 && face(out, 'outerGlass', poly.map(([z, y]) => [x, y, z]), look, color);
  // Just inside a column, so that a step in the outline belongs to the right column.
  const e = 1e-7;
  for (let i = 1; i < zs.length; i++) {
    const [a, b] = [zs[i - 1], zs[i]];
    if (b - a < 1e-3) continue;
    const [la, lb, ha, hb] = [s.low(a + e), s.low(b - e), s.high(a + e), s.high(b - e)];
    const column = [[a, la], [b, lb], [b, hb], [a, ha]];
    let parts = [column];
    if (options.course > 100) {
      put(column, jade[(i + seed) % jade.length]);
      continue;
    }
    if (n && a > n.z0 && b < n.z1) {
      const floor = Math.max(n.low(a + e), n.low(b - e)) + 1.5,
        ceiling = Math.min(n.high(a + e), n.high(b - e)) - 3;
      if (ceiling - floor > 3 && ceiling > Math.min(la, lb) && floor < Math.max(ha, hb)) {
        put(cut(cut(column, floor, 1), ceiling, -1), joint);
        parts = [cut(column, floor, -1), cut(column, ceiling, 1)];
      }
    }
    for (const part of parts) {
      if (part.length < 3) continue;
      const [lo, hi] = [Math.min(...part.map((p) => p[1])), Math.max(...part.map((p) => p[1]))];
      for (let j = Math.floor((lo - plaza) / options.course); plaza + j * options.course < hi - 0.01; j++) {
        const y0 = plaza + j * options.course,
          y1 = y0 + options.course;
        const color = shade(jade[(i * 5 + j * 3 + seed) % jade.length], 1);
        const line = options.joints && j > 0 ? 0.16 : 0;
        if (line) put(cut(cut(part, y0, 1), y0 + line, -1), joint);
        put(cut(cut(part, y0 + line, 1), y1, -1), color);
      }
    }
  }
}

/** The ladder of blades at an end: from the lower to the upper point of a leaning edge. */
function ladder(out, x0, x1, low, high, way, options) {
  const length = Math.hypot(high[0] - low[0], high[1] - low[1]);
  const up = [(high[0] - low[0]) / length, (high[1] - low[1]) / length];
  const normal = [up[1] * way, -up[0] * way]; // z, y
  const P = (x, v, d) => [x, low[1] + up[1] * v + normal[1] * d, low[0] + up[0] * v + normal[0] * d];
  const look = [0, normal[1], normal[0]];
  const rect = (slot, a, b, v, V, d, color) => face(out, slot, [P(a, v, d), P(b, v, d), P(b, V, d), P(a, V, d)], look, color);
  if (!options.blades || length < 4) {
    rect(options.blades ? 'entryGlass' : 'outerGlass', x0, x1, 0, length, 0, options.blades ? clear : endMean);
    return;
  }
  const rim = 0.8,
    deep = 0.95;
  const [a, b, v, V] = [x0 + rim, x1 - rim, 0.75, length - 0.95];
  rect('edge', x0, a, 0, length, 0, frame);
  rect('edge', b, x1, 0, length, 0, frame);
  rect('edge', a, b, 0, v, 0, frame);
  rect('edge', a, b, V, length, 0, frame);
  // The recess and the dark glass at its back.
  face(out, 'edge', [P(a, v, 0), P(a, V, 0), P(a, V, -deep), P(a, v, -deep)], [1, 0, 0], blade);
  face(out, 'edge', [P(b, v, 0), P(b, V, 0), P(b, V, -deep), P(b, v, -deep)], [-1, 0, 0], blade);
  face(out, 'edge', [P(a, v, 0), P(b, v, 0), P(b, v, -deep), P(a, v, -deep)], [0, up[1], up[0]], blade);
  face(out, 'edge', [P(a, V, 0), P(b, V, 0), P(b, V, -deep), P(a, V, -deep)], [0, -up[1], -up[0]], blade);
  const n = Math.max(1, Math.round((V - v) / options.blades)),
    step = (V - v) / n;
  for (let k = 0; k < n; k++) rect('entryGlass', a, b, v + k * step, v + (k + 1) * step, -deep, panes[(k * 2 + n) % 3]);
  for (let k = 1; k < n; k++) {
    const m = v + k * step,
      h = 0.21 * step;
    rect('edge', a, b, m - h, m + h, -0.08, blade);
    if (options.blades > 3) continue;
    face(out, 'edge', [P(a, m - h, -0.08), P(b, m - h, -0.08), P(b, m - h, -0.6), P(a, m - h, -0.6)], [0, -up[1], -up[0]], shade(blade, 0.8));
    face(out, 'edge', [P(a, m + h, -0.08), P(b, m + h, -0.08), P(b, m + h, -0.6), P(a, m + h, -0.6)], [0, up[1], up[0]], blade);
  }
}

function slab(out, index, options) {
  const name = ORDER[index];
  const { top, foot } = PROFILES[name];
  const [x0, x1] = [slabCenters[index] - SLAB_WIDTH / 2, slabCenters[index] + SLAB_WIDTH / 2];
  flank(out, name, x1, 1, ORDER[index - 1], options, index);
  flank(out, name, x0, -1, ORDER[index + 1], options, index + 2);
  // Roof: glass between two pale edge strips.
  const strip = 0.7;
  for (let i = 1; i < top.length; i++) {
    const [[a, p], [b, q]] = [top[i - 1], top[i]];
    const look = [0, a - b, 0].map((v, k) => (k === 1 ? v : 0));
    const at = (x, t) => [x, p + (q - p) * t, a + (b - a) * t];
    if (options.course > 100) {
      face(out, 'glazedRoof', [at(x0, 0), at(x1, 0), at(x1, 1), at(x0, 1)], [0, 1, 0], topJade[(i + index) % 4]);
      continue;
    }
    face(out, 'edge', [at(x0, 0), at(x0 + strip, 0), at(x0 + strip, 1), at(x0, 1)], [0, look[1], 0], frame);
    face(out, 'edge', [at(x1 - strip, 0), at(x1, 0), at(x1, 1), at(x1 - strip, 1)], [0, look[1], 0], frame);
    const n = Math.max(1, Math.round(Math.hypot(b - a, q - p) / options.column));
    for (let k = 0; k < n; k++)
      for (let c = 0; c < options.cross; c++) {
        const [l, r] = [c, c + 1].map((v) => x0 + strip + ((x1 - x0 - 2 * strip) * v) / options.cross);
        face(out, 'glazedRoof', [at(l, k / n), at(r, k / n), at(r, (k + 1) / n), at(l, (k + 1) / n)], [0, 1, 0], topJade[(k * 3 + c + i + index) % 4]);
      }
  }
  // Undersides of the parts that hang free, and the glass that stands back below them.
  for (let i = 1; i < foot.length; i++) {
    const [[a, p], [b, q]] = [foot[i - 1], foot[i]];
    if (p === plaza && q === plaza) continue;
    const ring = [[x0, p, a], [x1, p, a], [x1, q, b], [x0, q, b]];
    if (a === b) face(out, 'entryGlass', ring, [0, 0, a < 0 ? -1 : 1], clear);
    else face(out, 'outerGlass', ring, [0, -1, 0], shade(jade[3], 0.86));
  }
  ladder(out, x0, x1, foot.at(-1), top[0], 1, options);
  ladder(out, x0, x1, foot[0], top.at(-1), -1, options);
}

/** Dark glass in the joint between two slabs, a step below both roofs and behind both ends. */
function between(out, index, options) {
  const [a, b] = [SHAPES[ORDER[index]], SHAPES[ORDER[index + 1]]];
  const x1 = slabCenters[index] - SLAB_WIDTH / 2,
    x0 = slabCenters[index + 1] + SLAB_WIDTH / 2;
  // Beside a slab that hangs free the joint begins at the glass of the hall below it.
  const hall = ORDER[index] === 'middle' || ORDER[index + 1] === 'middle';
  const side = ORDER[index] === 'second' || ORDER[index + 1] === 'second';
  const [z0, z1] = hall ? [-108, 87] : [side ? -36 : Math.max(a.z0, b.z0) + 11, Math.min(a.z1, b.z1) - 11];
  const zs = [...new Set([z0, z1, ...a.upper.map((p) => p[0]), ...b.upper.map((p) => p[0])])]
    .filter((z) => z >= z0 && z <= z1)
    .sort((p, q) => p - q);
  const y = (z) => Math.min(a.high(z), b.high(z)) - 1;
  for (let i = 1; i < zs.length; i++) {
    const [p, q] = [zs[i - 1], zs[i]];
    if (q - p < 0.01) continue;
    face(out, 'outerGlass', [[x0, y(p), p], [x1, y(p), p], [x1, y(q), q], [x0, y(q), q]], [0, 1, 0], infill);
  }
  for (const [z, way] of [[z0, -1], [z1, 1]])
    face(out, options.blades ? 'entryGlass' : 'outerGlass', [[x0, plaza, z], [x1, plaza, z], [x1, y(z), z], [x0, y(z), z]], [0, 0, way], options.blades ? panes[1] : infill);
}

function windows(out) {
  for (const [index, way, first, last, sill, head, count] of WINDOWS) {
    const x = slabCenters[index] + way * (SLAB_WIDTH / 2 + 0.05);
    const step = count > 1 ? (first - last - 0.75) / (count - 1) : 0;
    for (let i = 0; i < count; i++) {
      const z = first - i * step;
      face(out, 'entryGlass', [[x, sill, z], [x, sill, z - 0.75], [x, head, z - 0.75], [x, head, z]], [way, 0, 0], panes[i % 3]);
    }
  }
}

/** The doors below the three hanging slabs: a glass hall set back, with three framed porches. */
function entry(out, options, way) {
  const wall = way > 0 ? 87 : -108,
    tip = way > 0 ? 95.5 : -118.5;
  const [x0, x1] = [slabCenters[6] - SLAB_WIDTH / 2, slabCenters[4] + SLAB_WIDTH / 2];
  if (!options.blades) return;
  for (const index of [4, 5, 6]) {
    const x = slabCenters[index];
    const [near, far] = [wall + way * 0.1, tip];
    const box = (slot, a, b, y0, y1, z0, z1, color) => abox(out, slot, [a, y0, Math.min(z0, z1)], [b, y1, Math.max(z0, z1)], color, { bottom: y0 > plaza });
    box('edge', x - 3.6, x - 2.7, plaza, plaza + 5.4, near, far, frame);
    box('edge', x + 2.7, x + 3.6, plaza, plaza + 5.4, near, far, frame);
    box('edge', x - 3.6, x + 3.6, plaza + 5.4, plaza + 6.3, near, far, frame);
    face(out, 'entryGlass', [[x - 2.7, plaza, far - way * 1.2], [x + 2.7, plaza, far - way * 1.2], [x + 2.7, plaza + 5.4, far - way * 1.2], [x - 2.7, plaza + 5.4, far - way * 1.2]], [0, 0, way], panes[index % 3]);
  }
  if (options.deep)
    for (let i = 1; i < 14; i++) {
      const x = x0 + ((x1 - x0) * i) / 14;
      beam(out, 'edge', [x, plaza, wall + way * 0.08], [x, way > 0 ? 38.5 : 40, wall + way * 0.08], 0.12, 0.16, joint);
    }
}

function stair(out, detail, { x, z, width, run, low, high, axis, sign = 1 }) {
  const count =
    detail === 'skyline' ? 3 : detail === 'district' ? 8 : detail === 'street' ? 16 : 31;
  for (let i = 0; i < count; i++) {
    const a = (run * i) / count,
      b = (run * (i + 1)) / count;
    const h = high - ((high - low) * i) / count;
    if (axis === 'x') {
      const x0 = x + Math.min(a * sign, b * sign),
        x1 = x + Math.max(a * sign, b * sign);
      abox(
        out,
        'floor',
        [x0, Math.max(0, low - 11.1), z - width / 2],
        [x1, h, z + width / 2],
        dust,
      );
    } else {
      const z0 = z + Math.min(a * sign, b * sign),
        z1 = z + Math.max(a * sign, b * sign);
      abox(
        out,
        'floor',
        [x - width / 2, Math.max(0, low - 11.1), z0],
        [x + width / 2, h, z1],
        dust,
      );
    }
  }
}

function build(out, detail) {
  const options = DETAIL[detail];
  deck(out, detail);
  ORDER.forEach((_, index) => {
    slab(out, index, options);
    if (index + 1 < ORDER.length) between(out, index, options);
  });
  if (options.windows) windows(out);
  for (const way of [-1, 1]) entry(out, options, way);
  stair(out, detail, northStair);
  stair(out, detail, southStair);
  stair(out, detail, {
    axis: 'z',
    x: -8.93,
    z: -133.7,
    width: 31.4,
    run: 12.0,
    low: 34.05,
    high: 32.01,
    sign: -1,
  });
}
export const buildSkyline = outward((out) => build(out, 'skyline'), { grade: plaza });
export const buildDistrict = outward((out) => build(out, 'district'), { grade: plaza });
export const buildStreet = outward((out) => build(out, 'street'), { grade: plaza });
export const buildCloseup = outward((out) => build(out, 'closeup'), { grade: plaza, maxTriangles: 64000 });
