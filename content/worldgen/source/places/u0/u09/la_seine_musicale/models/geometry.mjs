/** Island concert hall: pale concrete hull, glazed timber egg, turning solar sail and a garden on the roof. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  arms,
  block,
  east,
  eastTop,
  flights,
  garden,
  gardenShares,
  gardenStations,
  pit,
  pivot,
  sail,
  shell,
  shrubs,
  tipFlights,
  walk,
  west,
  westTop,
} from './registered-plan.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  pavers: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.77 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.48, metallic: 0.26 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Timber auditorium glazing and photovoltaic surface',
    roughness: 0.39,
    metallic: 0.31,
  },
};
const white = rgb('dedbd2');
const stone = rgb('d3cfc5');
const dado = rgb('b4b0a7');
const paving = rgb('cbc9c2');
const shade = rgb('2c3a40');
const niche = rgb('7d7468');
const shutter = rgb('b9ac94');
const ribbed = rgb('9fb0ab');
const timber = rgb('cdbb93');
const silver = rgb('d4d8d8');
const rear = rgb('5a656a');
const frame = rgb('23282b');
const screen = rgb('34424b');
const terrace = rgb('575d66');
const planted = rgb('5d7466');
const lawn = ['6e7e50', '728252', '6c7b50', '748253'].map(rgb);
const dry = rgb('8a7f58');
const bush = ['4c5f3a', '56693f'].map(rgb);
const panels = ['4f6e78', '587782', '466571', '608089'].map(rgb);
const bottom = -8.4;
const deck = 6.25;
const promenade = 0.9;
const WEST = [-1, 0, 0];
const EAST = [1, 0, 0];
const NORTH = [0, 0, -1];
const SOUTH = [0, 0, 1];
const UP = [0, 1, 0];

const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const same = (a, b) => Math.hypot(...minus(a, b)) < 1e-4;

/** A quad or a triangle that looks toward `dir`, whatever order its corners come in. */
function face(out, slot, points, dir, color) {
  const p = points.filter((v, i) => !same(v, points[(i + 1) % points.length]));
  if (p.length < 3) return;
  const q = dot(normalFor(p[0], p[1], p[2]), dir) < 0 ? p.toReversed() : p;
  if (q.length === 3) tri(out, slot, ...q, color);
  else quad4(out, slot, ...q, color);
}
/** An upright wall from a to b ([x, z]) between two heights at each end. */
function wall(out, slot, a, b, [a0, a1], [b0, b1], dir, color) {
  face(out, slot, [[a[0], a0, a[1]], [b[0], b0, b[1]], [b[0], b1, b[1]], [a[0], a1, a[1]]], dir, color);
}
/** Outward direction of the wall from a to b of an outline that runs clockwise seen from above. */
const outside = (a, b) => [b[1] - a[1], 0, a[0] - b[0]];
/** A low kerb or parapet over the line a-b, on its inner side. */
function parapet(out, a, b, low, high, thick, color, dir) {
  const n = unit(dir);
  const inner = (p) => [p[0] - n[0] * thick, p[1] - n[2] * thick];
  const [c, d] = [inner(a), inner(b)];
  wall(out, 'wall', a, b, [low[0], high[0]], [low[1], high[1]], dir, color);
  wall(out, 'wall', c, d, [low[0], high[0]], [low[1], high[1]], n.map((v) => -v), color);
  face(out, 'wall', [[a[0], high[0], a[1]], [b[0], high[1], b[1]], [d[0], high[1], d[1]], [c[0], high[0], c[1]]], UP, color);
}

const hullStations = [-97.5, -71.7, -42, -13, -6, 0, 6, 12, 18, 24, 34.3, 65, 94.5, 112.5];
/** The long outer walls with their parapet, the lower promenade and the front below the auditorium. */
function hull(out, detail) {
  const stations = detail ? hullStations : [-97.5, -42, -13, 0, 12, 24, 65, 112.5];
  for (const [side, top, dir] of [[west, westTop, WEST], [east, eastTop, EAST]])
    for (let i = 1; i < stations.length; i++) {
      const [z, nz] = [stations[i - 1], stations[i]];
      const [a, b] = [[side(z), z], [side(nz), nz]];
      wall(out, 'wall', a, b, [bottom, top(z)], [bottom, top(nz)], dir, side === west ? white : stone);
      parapet(out, a, b, [top(z), top(nz)], [top(z) + 0.95, top(nz) + 0.95], 0.4, white, dir);
    }
  // Promenade toward the tip of the island and the two flights down to it.
  const low = [-155.2, -124, -97.5];
  for (let i = 1; i < low.length; i++) {
    const [z, nz] = [low[i - 1], low[i]];
    for (const [side, dir] of [[west, WEST], [east, EAST]]) {
      wall(out, 'wall', [side(z), z], [side(nz), nz], [bottom, promenade], [bottom, promenade], dir, stone);
      parapet(out, [side(z), z], [side(nz), nz], [promenade, promenade], [promenade + 0.5, promenade + 0.5], 0.35, white, dir);
    }
    face(out, 'pavers', [[west(z), promenade, z], [west(nz), promenade, nz], [east(nz), promenade, nz], [east(z), promenade, z]], UP, paving);
  }
  const [tw, te] = [west(-155.2), east(-155.2)];
  steps(out, tipFlights, () => [tw + 0.4, te - 0.4], [4, 10, 22, 34][detail], NORTH);
  for (const [x, dir] of [[tw, WEST], [te, EAST]]) {
    const s = x === tw ? 1 : -1;
    for (let i = 1; i < tipFlights.length; i++) {
      const [[z, y], [nz, ny]] = [tipFlights[i - 1], tipFlights[i]];
      parapet(out, [x, z], [x, nz], [bottom, bottom], [y + 0.5, ny + 0.5], 0.4 * Math.abs(s), white, dir);
    }
  }
  const f = -97.5;
  const [fw, fe] = [west(f), east(f)];
  wall(out, 'wall', [fw, f], [fe, f], [promenade, deck], [promenade, deck], NORTH, white);
  parapet(out, [fw, f], [fe, f], [deck, deck], [deck + 0.4, deck + 0.4], 0.4, white, NORTH);
  if (!detail) {
    wall(out, 'glass', [fw + 1, f - 0.08], [fe - 1, f - 0.08], [2, 5.4], [2, 5.4], NORTH, shade);
    return;
  }
  // Ribbed glass on the west half, a deep gallery on the east half.
  wall(out, 'glass', [fw + 0.4, f - 0.07], [-15.6, f - 0.07], [2.4, 6.2], [2.4, 6.2], NORTH, ribbed);
  wall(out, 'glass', [-15, f - 0.07], [fe - 0.6, f - 0.07], [2.6, 5.4], [2.6, 5.4], NORTH, shade);
  wall(out, 'glass', [fw + 0.4, f - 0.07], [fe - 0.6, f - 0.07], [promenade, 2.1], [promenade, 2.1], NORTH, shade);
  if (detail > 1)
    for (let i = 0; i <= (detail > 2 ? 14 : 8); i++) {
      const x = fw + 0.4 + (i / (detail > 2 ? 14 : 8)) * (-16 - fw);
      beam(out, 'metal', [x, 2.4, f - 0.12], [x, 6.2, f - 0.12], 0.12, 0.12, silver);
    }
}

/** Steps along Z between two side lines; `flight` lists stations and heights, `sides` gives the x range. */
function steps(out, flight, sides, count, dir) {
  const run = flight.slice(1).reduce((sum, [, y], i) => sum + Math.abs(y - flight[i][1]), 0);
  for (let i = 1; i < flight.length; i++) {
    const [[z, y], [nz, ny]] = [flight[i - 1], flight[i]];
    const n = y === ny ? 1 : Math.max(1, Math.round((count * Math.abs(y - ny)) / run));
    for (let j = 0; j < n; j++) {
      const [s, e] = [z + ((nz - z) * j) / n, z + ((nz - z) * (j + 1)) / n];
      const t = y + ((ny - y) * (y === ny ? 0 : j + 1)) / n;
      const above = y + ((ny - y) * j) / n;
      const [[a, b], [c, d]] = [sides(s), sides(e)];
      face(out, 'pavers', [[a, t, s], [b, t, s], [d, t, e], [c, t, e]], UP, j % 2 ? white : paving);
      if (above !== t) wall(out, 'pavers', [a, s], [b, s], [t, above], [t, above], dir, white);
    }
  }
}

/** Openings of the west wall: first and last station, sill, head, kind. Placed from a photograph across the river. */
const westOpenings = [
  [-96.5, -58, -3, 0.6, niche], [-93, -76.5, -3, 0.2, shutter, 1], [-69.5, -61, -2.8, -0.4, stone, 1],
  [-87, -72, 2.4, 4.4, shade], [-51, -48, -1.3, 0.5, dado], [-43, -30, -3, -1, shade],
  [-9, 18, 0.8, 3.5, shade], [4, 20, -3, -1, shade], [15.2, 20.9, 8.2, 9.6, shade], [24.5, 30.2, 12.8, 14.3, shade],
  [32.6, 43.4, 12.8, 14.1, shade], [30.2, 47.8, 7.5, 9.8, shade], [35.3, 46.9, 16.1, 17.3, ribbed],
  [25.1, 29.6, 1.6, 3.3, shade], [38, 48.2, 1.6, 3.2, shade], [24.8, 36.9, -3, -0.2, shade],
  [94.4, 108.3, 15.8, 17, shade], [93, 118, -0.8, 3.7, shade], [124.6, 146.8, 0.3, 5.7, shade],
];
function openings(out, detail) {
  if (!detail) {
    for (const [side, dir, low, high] of [[west, WEST, 1.2, 3.8], [east, EAST, 1, 4.4]]) {
      const s = dir[0] * 0.1;
      const [a, b] = side === west ? [-94, -60] : [-28, 108];
      wall(out, 'glass', [side(a) + s, a], [side(b) + s, b], [low, high], [low, high], dir, shade);
    }
    return;
  }
  for (const [z, nz, low, high, color, layer = 0] of westOpenings) {
    if (detail < 2 && (nz - z < 10 || layer)) continue;
    // Follow the slight bends of the wall.
    const cuts = [z, ...hullStations.filter((s) => s > z + 0.5 && s < nz - 0.5), nz];
    for (let i = 1; i < cuts.length; i++) {
      const d = 0.06 + layer * 0.05;
      const [p, q] = [[west(cuts[i - 1]) - d, cuts[i - 1]], [west(cuts[i]) - d, cuts[i]]];
      wall(out, color === shade || color === ribbed ? 'glass' : 'wall', p, q, [low, high], [low, high], WEST, color);
    }
    if (detail < 2 || layer || color !== shade) continue;
    const n = Math.max(1, Math.round((nz - z) / (detail > 2 ? 1.6 : 3.2)));
    for (let i = 0; i <= n; i++) {
      const s = z + ((nz - z) * i) / n;
      beam(out, 'metal', [west(s) - 0.1, low, s], [west(s) - 0.1, high, s], 0.1, 0.1, silver);
    }
  }
  // Grey band at the foot of the west wall.
  for (const [z, nz] of [[-58, -42], [-42, -13], [-13, 4]])
    if (detail > 1) wall(out, 'wall', [west(z) - 0.03, z], [west(nz) - 0.03, nz], [-4.3, -0.7], [-4.3, -0.7], WEST, dado);
  // Glazed side of the inner street along the upper quay.
  const bay = [0, 12, 6, 3][detail];
  for (let z = -28; z < 108 - 0.1; z += bay) {
    const nz = Math.min(108, z + bay);
    wall(out, 'glass', [east(z) + 0.07, z + 0.12 * bay], [east(nz) + 0.07, nz - 0.06 * bay], [0.9, 4.4], [0.9, 4.4], EAST, shade);
  }
}

const round = (radius, degrees) => {
  const a = (degrees * Math.PI) / 180;
  return [pivot[0] + radius * Math.cos(a), pivot[1] + radius * Math.sin(a)];
};
/** Where a ray from the pivot leaves the round pit's lawn: the wall top or the first straight row of the garden. */
function lawnEnd(degrees) {
  const [ux, uz] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  const end = gardenStations[7];
  let [low, high] = [pit, 90];
  const inside = (r) => {
    const [x, z] = [pivot[0] + ux * r, pivot[1] + uz * r];
    return z < end && x > west(z) + 0.4 && x < east(z) - 0.4;
  };
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (inside(mid)) low = mid;
    else high = mid;
  }
  return low;
}
/** Points between the corners of a closed line, on a curve through all of them. */
const smoothLoop = (line, n) =>
  line.flatMap((b, i) => {
    const m = line.length;
    const [a, c, d] = [line[(i + m - 1) % m], line[(i + 1) % m], line[(i + 2) % m]];
    return Array.from({ length: n }, (_, k) => {
      const t = k / n;
      return b.map(
        (v, j) =>
          v +
          0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j]))),
      );
    });
  });
const at = (x, z, lift = 0) => [x, garden(x, z) + lift, z];

function gardenRoof(out, detail) {
  // Terrace round the auditorium.
  const flat = [-97.5, -71.7, -42, pivot[1]];
  for (let i = 1; i < flat.length; i++) {
    const [z, nz] = [flat[i - 1], flat[i]];
    face(out, 'pavers', [[west(z), deck, z], [west(nz), deck, nz], [east(nz), deck, nz], [east(z), deck, z]], UP, paving);
  }
  const n = [10, 18, 30, 44][detail];
  // The straight ends of the lawn wall; the round part runs between them.
  const [first, end] = [[east(-20.4) - 0.2, -20.4], [west(-13.5) + 0.2, -13.5]];
  const [from, to] = [first, end].map(([x, z]) => (Math.atan2(z - pivot[1], x - pivot[0]) * 180) / Math.PI);
  const corners = [[west(gardenStations[7]) + 0.4, gardenStations[7]], [east(gardenStations[7]) - 0.4, gardenStations[7]]]
    .map(([x, z]) => (Math.atan2(z - pivot[1], x - pivot[0]) * 180) / Math.PI);
  const angles = [...Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n), ...corners].sort((a, b) => a - b);
  const center = [pivot[0], deck, pivot[1]];
  const rim = angles.map((a) => { const [x, z] = round(pit, a); return [x, deck, z]; });
  const start = [east(pivot[1]), deck, pivot[1]];
  const last = [west(pivot[1]), deck, pivot[1]];
  const hem = [start, [first[0], deck, first[1]], ...rim, [end[0], deck, end[1]], last];
  for (let i = 1; i < hem.length; i++) face(out, 'pavers', [center, hem[i - 1], hem[i]], UP, paving);
  const rings = [1, 2, 3, 4][detail];
  for (let i = 1; i < angles.length; i++) {
    const [a, b] = [angles[i - 1], angles[i]];
    if (b - a < 0.05) continue;
    const [ea, eb] = [lawnEnd(a), lawnEnd(b)];
    const [p, q] = [round(pit, a), round(pit, b)];
    const lift = 0.35;
    wall(out, 'wall', p, q, [deck, garden(...p) + lift], [deck, garden(...q) + lift], [pivot[0] - p[0], 0, pivot[1] - p[1]], white);
    const [p1, q1] = [round(Math.min(ea, pit + 1.1), a), round(Math.min(eb, pit + 1.1), b)];
    face(out, 'pavers', [[p[0], garden(...p) + lift, p[1]], [q[0], garden(...q) + lift, q[1]], [q1[0], garden(...q1) + 0.12, q1[1]], [p1[0], garden(...p1) + 0.12, p1[1]]], UP, white);
    for (let j = 0; j < rings; j++) {
      const r = (e, k) => pit + ((e - pit) * k) / rings;
      const c = [[ea, j, a], [eb, j, b], [eb, j + 1, b], [ea, j + 1, a]].map(([e, k, g]) => at(...round(r(e, k), g)));
      face(out, 'roof', c.slice(0, 3), UP, lawn[(i + j) % 4]);
      face(out, 'roof', [c[0], c[2], c[3]], UP, lawn[(i + j) % 4]);
    }
  }
  // The hill and the level lawns, row by row from wall to wall.
  const rows = gardenStations.slice(7);
  const kept = detail > 1 ? rows : detail ? [22, 33, 48, 64, 79, 91, 112.5] : [22, 40, 64, 91, 112.5];
  const shares = detail > 1 ? gardenShares : detail ? [0, 0.06, 0.2, 0.4, 0.6, 0.8, 1] : [0, 0.13, 0.3, 0.7, 1];
  for (let i = 1; i < kept.length; i++)
    for (let k = 1; k < shares.length; k++) {
      const p = (z, s) => at(west(z) + 0.4 + (east(z) - west(z) - 0.8) * s, z);
      const [a, b, c, d] = [p(kept[i - 1], shares[k - 1]), p(kept[i - 1], shares[k]), p(kept[i], shares[k]), p(kept[i], shares[k - 1])];
      const color = detail > 1 && kept[i] > 80 && kept[i] < 92 && k > 2 && k < 7 ? dry : lawn[(i + k) % 4];
      face(out, 'roof', [a, b, c], UP, color);
      face(out, 'roof', [a, c, d], UP, color);
    }
  if (!detail) return;
  // The walk round the hill lies on its own shelf.
  const line = detail > 1 ? smoothLoop(walk, detail) : walk.filter((_, i) => i % 2 === 0);
  const m = line.length;
  const side = line.map(([x, z], i) => {
    const [a, b] = [line[(i + m - 1) % m], line[(i + 1) % m]];
    const t = unit([b[0] - a[0], 0, b[1] - a[1]]);
    return [[x + t[2] * 1.6, z - t[0] * 1.6], [x - t[2] * 1.6, z + t[0] * 1.6]];
  });
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % m;
    const y = (k, p) => Math.max(line[k][2], garden(...p)) + 0.22;
    const [[a, b], [c, d]] = [side[i], side[j]];
    const top = [a, c, d, b].map((p, k) => [p[0], y(k === 0 || k === 3 ? i : j, p), p[1]]);
    face(out, 'pavers', top.slice(0, 3), UP, white);
    face(out, 'pavers', [top[0], top[2], top[3]], UP, white);
    wall(out, 'wall', a, c, [garden(...a) - 0.3, top[0][1]], [garden(...c) - 0.3, top[1][1]], [a[0] - b[0], 0, a[1] - b[1]], stone);
    wall(out, 'wall', b, d, [garden(...b) - 0.3, top[3][1]], [garden(...d) - 0.3, top[2][1]], [b[0] - a[0], 0, b[1] - a[1]], stone);
  }
  if (detail < 2) return;
  const spot = Array.from({ length: 12 }, (_, i) => [-24.5 + 3 * Math.cos((i * Math.PI) / 6), 56.5 + 3 * Math.sin((i * Math.PI) / 6)]);
  for (let i = 0; i < 12; i++) face(out, 'pavers', [at(-24.5, 56.5, 0.25), at(...spot[i], 0.2), at(...spot[(i + 1) % 12], 0.2)], UP, white);
  for (const [k, [x, z, h]] of shrubs.entries()) {
    const sides = detail > 2 ? 7 : 5;
    const ring = (r, y, turn) => Array.from({ length: sides }, (_, i) => {
      const a = ((i + turn) * 2 * Math.PI) / sides;
      return [x + r * Math.cos(a), garden(x, z) + y, z + r * Math.sin(a)];
    });
    const levels = [ring(h * 0.32, -0.1, 0), ring(h * 0.5, h * 0.42, 0.5), ring(h * 0.28, h * 0.85, 0)];
    const middle = [x, garden(x, z) + h * 0.4, z];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      for (const [a, b] of [[levels[0], levels[1]], [levels[1], levels[2]]]) {
        face(out, 'roof', [a[i], a[j], b[i]], minus(b[i], middle), bush[(i + k) % 2]);
        face(out, 'roof', [a[j], b[j], b[i]], minus(b[i], middle), bush[(i + k + 1) % 2]);
      }
      face(out, 'roof', [levels[2][i], levels[2][j], [x, garden(x, z) + h, z]], UP, bush[k % 2]);
    }
  }
}

/** Forecourt between the arms, the stair up to the garden and the block with the big screen. */
function landward(out, detail) {
  for (const [k, arm] of arms.entries()) {
    const [a, b, c, d] = arm;
    const [outer, inner] = k ? [[b, c], [a, d]] : [[a, d], [b, c]];
    const [o, i] = k ? [EAST, WEST] : [WEST, EAST];
    const top = (p) => [p[0], 18, p[1]];
    for (const [[p, q], dir] of [[outer, o], [inner, i], [[c, d], SOUTH]]) {
      wall(out, 'wall', p, q, [bottom, 18], [bottom, 18], dir, white);
      if (detail) parapet(out, p, q, [18, 18], [18.95, 18.95], 0.4, white, dir);
    }
    face(out, 'roof', [top(a), top(b), top(c), top(d)], UP, lawn[1]);
  }
  // Back wall of the forecourt east of the block.
  const back = 112.5;
  wall(out, 'wall', [18, back], [33.5, back], [bottom, 18.6], [bottom, 18.6], SOUTH, white);
  wall(out, 'glass', [21.6, back + 0.08], [33, back + 0.08], [0.1, 8.6], [0.1, 8.6], SOUTH, shade);
  // Paving of the forecourt; the stair's side wall and the arms close it at the sides.
  const right = (z) => (z < 127.2 ? -25.9 + ((z - 112.5) / 14.7) * 3 : -22.9 + ((z - 127.2) / 24.8) * 4.4);
  const court = [[-22.9, 126], [21, 116.6], [21, back], [33.5, back], [39.7, 148], [-18.9, 152]];
  const y = 0.1;
  const lay = (...p) => face(out, 'pavers', p.map(([x, z]) => [x, y, z]), UP, paving);
  lay(court[0], court[1], court[4], court[5]);
  lay(court[1], court[2], court[3], court[4]);
  wall(out, 'wall', court[4], court[5], [-3, y], [-3, y], SOUTH, paving);
  const left = (z) => -41.5 + ((z - 112.5) / 42.5) * 7.3;
  steps(out, flights, (z) => [left(z), right(z)], [8, 18, 40, 62][detail], SOUTH);
  for (let i = 1; i < flights.length; i++) {
    const [[z, h], [nz, nh]] = [flights[i - 1], flights[i]];
    parapet(out, [right(z), z], [right(nz), nz], [-3, -3], [h + 0.9, nh + 0.9], 0.35, white, EAST);
  }
  wall(out, 'wall', [left(153.5), 153.5], [right(153.5), 153.5], [-5.2, 0.02], [-5.2, 0.02], SOUTH, white);
  // Block: two solid ends, a sunk terrace between them, and the frame of the screen in front.
  const [a, b, c, d] = block;
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const high = 23.45;
  const low = 20.6;
  const roof = (p, h, color, slot = 'roof') => face(out, slot, p.map(([x, z]) => [x, h, z]), UP, color);
  const [w1, w2] = [mix(a, b, 0.235), mix(d, c, 0.235)];
  const [e1, e2] = [mix(a, b, 0.775), mix(d, c, 0.775)];
  wall(out, 'wall', a, b, [17, high], [17, high], NORTH, white);
  wall(out, 'wall', a, d, [bottom, high], [bottom, high], WEST, white);
  wall(out, 'wall', b, c, [bottom, high], [bottom, high], EAST, white);
  wall(out, 'wall', d, c, [bottom, high], [bottom, high], SOUTH, white);
  roof([a, w1, w2, d], high, planted);
  roof([e1, b, c, e2], high, planted);
  roof([w1, e1, e2, w2], low, terrace, 'pavers');
  wall(out, 'wall', w1, w2, [low, high], [low, high], EAST, white);
  wall(out, 'wall', e1, e2, [low, high], [low, high], WEST, white);
  const [n1, n2, s1, s2] = [mix(w1, w2, 0.03), mix(e1, e2, 0.03), mix(w1, w2, 0.97), mix(e1, e2, 0.97)];
  wall(out, 'wall', n1, n2, [low, high], [low, high], SOUTH, white);
  wall(out, 'wall', s1, s2, [low, high], [low, high], NORTH, white);
  roof([w1, e1, n2, n1], high, white, 'wall');
  roof([s1, s2, e2, w2], high, white, 'wall');
  // The screen fills the front over the glazed foyer.
  const front = unit(outside(c, d));
  const shift = (p, s) => [p[0] + front[0] * s, p[1] + front[2] * s];
  const [f, g] = [shift(d, 0.75), shift(c, 0.75)];
  const [s0, s3] = [5.2, 23.6];
  wall(out, 'metal', f, g, [s0, s3], [s0, s3], front, frame);
  wall(out, 'metal', d, f, [s0, s3], [s0, s3], WEST, frame);
  wall(out, 'metal', c, g, [s0, s3], [s0, s3], EAST, frame);
  for (const [h, dir] of [[s3, UP], [s0, [0, -1, 0]]])
    face(out, 'metal', [d, c, g, f].map(([x, z]) => [x, h, z]), dir, frame);
  const [i0, i1] = [mix(shift(d, 0.81), shift(c, 0.81), 0.012), mix(shift(d, 0.81), shift(c, 0.81), 0.988)];
  wall(out, 'glass', i0, i1, [s0 + 0.5, s3 - 0.5], [s0 + 0.5, s3 - 0.5], front, screen);
  const [k0, k1] = [mix(shift(d, 0.07), shift(c, 0.07), 0.1), mix(shift(d, 0.07), shift(c, 0.07), 0.94)];
  wall(out, 'glass', k0, k1, [0.1, 5.1], [0.1, 5.1], front, shade);
  if (!detail) return;
  const panes = [0, 8, 16, 24][detail];
  for (let i = 0; i <= panes; i++) {
    const p = shift(mix(k0, k1, i / panes), 0.05);
    beam(out, 'metal', [p[0], 0.1, p[1]], [p[0], 5.1, p[1]], 0.14, 0.14, silver);
  }
  if (detail > 1) {
    for (const t of [0.33, 0.66]) {
      const p = shift(mix(i0, i1, t), 0.03);
      beam(out, 'metal', [p[0], s0 + 0.5, p[1]], [p[0], s3 - 0.5, p[1]], 0.07, 0.07, frame);
    }
    for (let i = 0; i <= 6; i++) {
      const x = 21.6 + (11.4 * i) / 6;
      beam(out, 'metal', [x, 0.1, back + 0.12], [x, 8.6, back + 0.12], 0.14, 0.12, silver);
    }
  }
}

/** The glazed egg: three families of timber strips, none of which meet all in one point. */
function auditorium(out, detail) {
  const [n, m] = [[14, 9], [22, 11], [42, 15], [42, 15]][detail];
  const { center, half, turn, middle, rise, power } = shell;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const [q0, q1] = [0.17, 2.16];
  const place = (q, a) => {
    const r = Math.sin(q) ** power;
    const [u, v] = [half[0] * r * Math.cos(a), half[1] * r * Math.sin(a)];
    return [center[0] + u * c + v * s, middle + rise * Math.cos(q), center[1] - u * s + v * c];
  };
  const normal = ([x, y, z]) => {
    const [dx, dz] = [x - center[0], z - center[1]];
    const [u, v] = [(dx * c - dz * s) / half[0] ** 2, (dx * s + dz * c) / half[1] ** 2];
    return unit([u * c + v * s, (y - middle) / rise ** 2, -u * s + v * c]);
  };
  const row = (i) => q0 + ((q1 - q0) * i) / m;
  const node = (i, j) => place(row(i), (2 * Math.PI * (j + (i % 2) / 2)) / n);
  const tone = (y, i, j) => {
    const k = (i + j * 3) % 3;
    if (y > 33) return [rgb('6d7c82'), rgb('7c898d'), rgb('63727a')][k];
    if (y > 25) return [rgb('3d5068'), rgb('475c76'), rgb('35475d')][k];
    if (y > 17.6) return [rgb('5a7389'), rgb('4e667d'), rgb('667f93')][k];
    if (y > 14) return [rgb('a79d6b'), rgb('b3a978'), rgb('9a905f')][k];
    return [rgb('4d4733'), rgb('574f38'), rgb('443f2f')][k];
  };
  const pane = (a, b, d, i, j) => {
    const mid = a.map((v, k) => (v + b[k] + d[k]) / 3);
    // Far away the timber strips are gone, so the glass takes a share of their color.
    const own = tone(mid[1], i, j);
    const color = detail ? own : own.map((v, k) => v * 0.68 + timber[k] * 0.32);
    face(out, 'glass', [a, b, d], normal(mid), color);
  };
  const top = [center[0], middle + rise, center[1]];
  for (let j = 0; j < n; j++) pane(top, node(0, j), node(0, j + 1), 0, j);
  for (let i = 0; i < m; i++)
    for (let j = 0; j < n; j++) {
      const o = i % 2;
      pane(node(i, j), node(i, j + 1), node(i + 1, j + o), i, j);
      pane(node(i, j + 1 - o), node(i + 1, j), node(i + 1, j + 1), i, j + 1);
    }
  if (!detail) return;
  const width = [0, 0.5, 0.38, 0.31][detail];
  const strip = (a, b) => {
    const [na, nb] = [normal(a), normal(b)];
    const d = minus(b, a);
    const [sa, sb] = [unit(cross(d, na)), unit(cross(d, nb))];
    const lift = detail > 1 ? 0.2 : 0.12;
    const corner = (p, k, w, h, t) => along(along(p, k, h), w, (t * width) / 2);
    const [a0, a1, b0, b1] = [corner(a, na, sa, lift, -1), corner(a, na, sa, lift, 1), corner(b, nb, sb, lift, -1), corner(b, nb, sb, lift, 1)];
    face(out, 'wood', [a0, b0, b1, a1], na, timber);
    if (detail < 3) return;
    for (const [p, q, t] of [[a0, b0, -1], [a1, b1, 1]])
      face(out, 'wood', [p, q, along(q, nb, -lift), along(p, na, -lift)], sa.map((v) => v * t), timber);
  };
  for (let i = 0; i < m; i++)
    for (let j = 0; j < n; j++) {
      const o = i % 2;
      strip(node(i, j), node(i + 1, j + o - 1 + (o ? 0 : 0)));
      strip(node(i, j), node(i + 1, j + o));
      const q = (row(i) + row(i + 1)) / 2;
      strip(place(q, (2 * Math.PI * (j + 0.25)) / n), place(q, (2 * Math.PI * (j + 1.25)) / n));
    }
}

/** Three-cornered solar sail: a shell of revolution round the pivot, carried by a space frame on its hollow side. */
function solarSail(out, detail) {
  const rows = detail > 1 ? sail : detail ? sail.filter((_, i) => i % 2 === 0) : sail.filter((_, i) => i % 4 === 0);
  const n = [4, 8, 16, 24][detail];
  const m = rows.length;
  const point = (i, u, inward = 0) => {
    const [r, y, from, to] = rows[i];
    const [a, b] = [rows[Math.max(0, i - 1)], rows[Math.min(m - 1, i + 1)]];
    const t = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nr, ny] = [(a[1] - b[1]) / t, (b[0] - a[0]) / t];
    const [x, z] = round(Math.max(0.2, r - nr * inward), from + (to - from) * u);
    return [x, y - ny * inward, z];
  };
  const hollow = [pivot[0], 14, pivot[1]];
  for (let i = 1; i < m; i++)
    for (let j = 0; j < n; j++) {
      const corners = (d) => [point(i - 1, j / n, d), point(i - 1, (j + 1) / n, d), point(i, (j + 1) / n, d), point(i, j / n, d)];
      const front = corners(0);
      const out0 = minus(front[2], hollow);
      const color = panels[(i * 3 + j) % 4];
      face(out, 'glass', front.slice(0, 3), out0, color);
      face(out, 'glass', [front[0], front[2], front[3]], out0, color);
      const back = corners(0.22);
      face(out, 'metal', back.slice(0, 3), out0.map((v) => -v), rear);
      face(out, 'metal', [back[0], back[2], back[3]], out0.map((v) => -v), rear);
    }
  // Closed edges.
  for (const u of [0, 1])
    for (let i = 1; i < m; i++) {
      const [a, b] = [point(i - 1, u, -0.08), point(i, u, -0.08)];
      const dir = minus(point(i, u), point(i, 0.5));
      face(out, 'metal', [a, b, point(i, u, 0.35), point(i - 1, u, 0.35)], dir, silver);
    }
  for (let j = 0; j < n; j++)
    face(out, 'metal', [point(m - 1, j / n, -0.08), point(m - 1, (j + 1) / n, -0.08), point(m - 1, (j + 1) / n, 0.35), point(m - 1, j / n, 0.35)], [0, -1, 0], silver);
  if (!detail) return;
  const depth = (i) => 0.6 + 2 * Math.sin((Math.PI * (i + 1)) / (m + 1));
  const bar = [0, 0.4, 0.26, 0.22][detail];
  const ribs = [0, 3, 5, 8][detail];
  for (let k = 0; k <= ribs; k++) {
    const u = k / ribs;
    for (let i = 1; i < m; i++) {
      beam(out, 'metal', point(i - 1, u, depth(i - 1)), point(i, u, depth(i)), bar, bar, silver);
      beam(out, 'metal', i % 2 ? point(i - 1, u, 0.25) : point(i - 1, u, depth(i - 1)), i % 2 ? point(i, u, depth(i)) : point(i, u, 0.25), bar * 0.7, bar * 0.7, silver);
      if (detail > 2 && k < ribs && i % 2 === 0)
        beam(out, 'metal', point(i, u, depth(i)), point(i, (k + 1) / ribs, depth(i)), bar * 0.8, bar * 0.8, silver);
      if (detail > 2 && k < ribs && i % 4 === 1)
        beam(out, 'metal', point(i, u, depth(i)), point(Math.min(m - 1, i + 2), (k + 1) / ribs, depth(Math.min(m - 1, i + 2))), bar * 0.7, bar * 0.7, silver);
    }
  }
  // Raking legs on the rail.
  for (const u of detail > 1 ? [0.12, 0.38, 0.64, 0.88] : [0.2, 0.8]) {
    const a = rows[m - 1][2] + (rows[m - 1][3] - rows[m - 1][2]) * u;
    const [x, z] = round(23.6, a);
    for (const s of [-0.05, 0.05]) beam(out, 'metal', [x, deck, z], point(m - 3, u + s, 0.4), 0.5, 0.5, silver);
  }
  if (detail < 2) return;
  const arc = detail > 2 ? 40 : 24;
  for (let i = 0; i < arc; i++) {
    const [a, b] = [10 + (150 * i) / arc, 10 + (150 * (i + 1)) / arc];
    const [p, q] = [round(24.6, a), round(24.6, b)];
    beam(out, 'pavers', [p[0], deck + 0.2, p[1]], [q[0], deck + 0.2, q[1]], 1, 0.45, white);
  }
}

function venue(out, detail) {
  hull(out, detail);
  openings(out, detail);
  gardenRoof(out, detail);
  landward(out, detail);
  auditorium(out, detail);
  solarSail(out, detail);
}
export const buildSkyline = outward((out) => venue(out, 0), { grade: bottom, maxTriangles: 1000 });
export const buildDistrict = outward((out) => venue(out, 1), { grade: bottom, maxTriangles: 4000 });
export const buildStreet = outward((out) => venue(out, 2), { grade: bottom, maxTriangles: 16000 });
export const buildCloseup = outward((out) => venue(out, 3), { grade: bottom });
