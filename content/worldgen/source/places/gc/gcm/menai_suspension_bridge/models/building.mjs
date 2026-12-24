/**
 * Menai Suspension Bridge (Pont Y Borth), between Bangor and Anglesey, Wales: Thomas Telford's chain bridge
 * of 1819-1826, with the steel chains and deck of 1938-1941. Two tapering limestone towers 177 m apart, two
 * chains one over the other on each side, a lattice-sided deck, and stone viaducts of three arches on the
 * mainland and four on Anglesey.
 *
 * Frame (footprint.json): origin half way between the towers, +X north-west to Anglesey, +Z north-east, Y
 * above sea level. The road is straight between S0 and S1 and its height is `deck(x)`: a slight crest over
 * the strait that falls to both landings, where the map's own A5 takes over.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  rock: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.08 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const STONE = rgb('b0a48c'),
  STONE_LIGHT = rgb('beb39d'),
  STONE_WARM = rgb('aa9e85'),
  STONE_DARK = rgb('978b76'),
  VAULT = rgb('8a806d'),
  WET = rgb('6b6354'),
  REEF = rgb('5d5748');
const STEEL = rgb('c3cbc7'),
  STEEL_SHADE = rgb('aab3af'),
  CHAIN = rgb('cdd4d0'),
  JOINT = rgb('b6bfbb'),
  SOFFIT = rgb('8f9895');
const ROAD = rgb('5f5e5a'),
  PATH = rgb('83817b'),
  LINE = rgb('e2e0d6');

export const S0 = -156.2,
  S1 = 208.6;
export const TOWER = 88;
const KNOTS = [[S0, 32.1], [-88, 32.8], [0, 33.4], [88, 32.8], [140, 31.6], [170, 30.5], [190, 29.4], [S1, 28.3]];
/** Road height, a smooth curve through the measured heights. */
export function deck(x) {
  const k = KNOTS;
  const slope = (i) => {
    const [a, b] = [k[Math.max(0, i - 1)], k[Math.min(k.length - 1, i + 1)]];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  let i = 1;
  while (i < k.length - 1 && k[i][0] < x) i++;
  const [a, b] = [k[i - 1], k[i]],
    w = b[0] - a[0],
    q = Math.min(1, Math.max(0, (x - a[0]) / w)),
    [m0, m1] = [slope(i - 1) * w, slope(i) * w];
  return a[1] + m0 * q + (3 * (b[1] - a[1]) - 2 * m0 - m1) * q * q + (2 * (a[1] - b[1]) + m0 + m1) * q * q * q;
}

const line = (a, b, step) => {
  const n = Math.max(1, Math.round(Math.abs(b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
const ease = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  fan(out, key, n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...points].reverse() : points, color);
}
/** A flat piece seen from both sides. */
function plate(out, key, points, color) {
  fan(out, key, points, color);
  fan(out, key, [...points].reverse(), color);
}
/** A member along the road: `corners(x)` gives [dy, z] clockwise seen from the mainland with +Z to the
 * right, `looks[i]` the [surface, color] of the side from corner i to the next, or null where it is open. */
function tube(out, xs, corners, looks, ends = false) {
  const rings = xs.map((x) => corners(x).map(([dy, z]) => [x, deck(x) + dy, z]));
  for (let i = 1; i < rings.length; i++)
    looks.forEach((look, k) => {
      if (!look) return;
      const m = (k + 1) % looks.length;
      fan(out, look[0], [rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k]], look[1]);
    });
  if (ends) {
    face(out, looks[0][0], rings[0], [-1, 0, 0], looks[0][1]);
    face(out, looks[0][0], rings.at(-1), [1, 0, 0], looks[0][1]);
  }
}
/** Four-sided tapering block about (X, 0): rows of [y, half length along the road, half width]. */
function block(out, key, X, rows, colors, top) {
  const ring = ([y, a, b]) => [[X - a, y, b], [X + a, y, b], [X + a, y, -b], [X - a, y, -b]];
  for (let i = 1; i < rows.length; i++) loft(out, key, [ring(rows[i - 1]), ring(rows[i])], Array.isArray(colors[0]) ? colors[(i - 1) % colors.length] : colors, { cap: false });
  if (top) face(out, key, ring(rows.at(-1)), [0, 1, 0], top);
}

const nearTower = (x) => Math.abs(Math.abs(x) - TOWER);
/** Outer edge of the footways, which go round the outside of the towers. */
const edge = (x) => 6.5 + 1.5 * (1 - ease(nearTower(x), 5, 8.5));
const KERB = 4.95; // inner edge of the footways
const CHAIN_Z = 4.6;

const STEP = [61, 30, 15, 7.6];
function stations(detail) {
  const marks = [S0, S1, 0, -156.2 + 50, 140, 170, 190];
  for (const t of [-TOWER, TOWER]) for (const d of detail > 1 ? [-8.5, -5, 0, 5, 8.5] : detail === 1 ? [-8.5, -5, 5, 8.5] : [0]) marks.push(t + d);
  const sorted = marks.sort((a, b) => a - b);
  const out = [S0];
  for (let i = 1; i < sorted.length; i++) out.push(...line(sorted[i - 1], sorted[i], STEP[detail]).slice(1));
  return out;
}

function roadway(out, detail) {
  const xs = stations(detail);
  const depth = (x) => (nearTower(x) < 0.01 || Math.abs(x) > TOWER ? 0.7 : 1.15);
  const side = ['steel', STEEL],
    path = ['road', PATH],
    top = ['road', ROAD],
    under = ['steel', SOFFIT];
  if (detail === 0) {
    tube(out, xs, () => [[-1.1, -6.4], [1.1, -6.5], [0, -5], [0, 5], [1.1, 6.5], [-1.1, 6.4]], [side, side, top, side, side, under]);
    return;
  }
  const half = (x) => [[-depth(x), 6.25], [-0.12, edge(x)], [0.14, edge(x)], [0.14, KERB], [0, KERB - 0.05]];
  tube(
    out,
    xs,
    (x) => [...half(x).map(([y, z]) => [y, -z]), ...half(x).reverse()],
    [under, side, path, ['paint', PATH], top, ['paint', PATH], path, side, under, under],
  );
  for (const [x, dir] of [[S0, -1], [S1, 1]]) {
    const y = deck(x);
    face(out, 'stone', [[x, y - 0.7, -6.25], [x, y - 0.02, -6.4], [x, y - 0.02, 6.4], [x, y - 0.7, 6.25]], [dir, 0, 0], STONE);
  }
  // Lattice sides of the suspended deck; open railings along the viaducts.
  const span = (x0, x1) => Math.max(Math.abs(x0), Math.abs(x1)) <= TOWER - 4.99;
  const zAt = (x) => edge(x) - 0.1;
  const upright = (x0, x1, y0, y1, s, color) =>
    plate(out, 'steel', [[x0, deck(x0) + y0, s * zAt(x0)], [x1, deck(x1) + y0, s * zAt(x1)], [x1, deck(x1) + y1, s * zAt(x1)], [x0, deck(x0) + y1, s * zAt(x0)]], color);
  for (const s of [-1, 1]) {
    if (detail === 1) {
      for (let i = 1; i < xs.length; i++) {
        const inSpan = span(xs[i - 1], xs[i]);
        upright(xs[i - 1], xs[i], inSpan ? -1 : 0.14, 1.3, s, inSpan ? STEEL : STEEL_SHADE);
      }
      continue;
    }
    const bar = (range, y0, h, d, color) => {
      if (detail === 2) for (let i = 1; i < range.length; i++) upright(range[i - 1], range[i], y0, y0 + h, s, color);
      else
        tube(out, range, (x) => {
          const z = s * zAt(x);
          return [[y0, z - d], [y0 + h, z - d], [y0 + h, z + d], [y0, z + d]];
        }, Array.from({ length: 4 }, () => ['steel', color]), true);
    };
    const parts = [xs.filter((x) => x <= -TOWER + 5.01), xs.filter((x) => Math.abs(x) <= TOWER - 4.99), xs.filter((x) => x >= TOWER - 5.01)];
    for (const [k, range] of parts.entries()) {
      if (k === 1) {
        bar(range, -1.05, 0.28, 0.12, STEEL);
        bar(range, 0.2, 0.12, 0.06, STEEL);
        bar(range, 1.12, 0.2, 0.12, STEEL);
      } else {
        bar(range, 0.22, 0.09, 0.05, STEEL_SHADE);
        bar(range, 0.68, 0.08, 0.04, STEEL_SHADE);
        bar(range, 1.16, 0.12, 0.07, STEEL);
      }
      const [a, b] = [range[0], range.at(-1)];
      const pace = detail === 3 ? (k === 1 ? 2.45 : 2.1) : 5.4;
      const n = Math.round((b - a) / pace);
      const t = detail === 3 ? 0.055 : 0.1;
      for (let i = 0; i <= n; i++) {
        const x = Math.min(b - 0.08, Math.max(a + 0.08, a + ((b - a) * i) / n)),
          z = s * zAt(x),
          y = deck(x);
        const foot = k === 1 ? -0.95 : 0.12;
        plate(out, 'steel', [[x - t, y + foot, z], [x + t, y + foot, z], [x + t, y + 1.2, z], [x - t, y + 1.2, z]], k === 1 ? STEEL : STEEL_SHADE);
        if (detail === 3) plate(out, 'steel', [[x, y + foot, z - 0.1], [x, y + foot, z + 0.1], [x, y + 1.2, z + 0.1], [x, y + 1.2, z - 0.1]], STEEL_SHADE);
        if (k !== 1 || i === n) continue;
        // Diagonals, crossing in each panel.
        const x1 = Math.min(b - 0.08, a + ((b - a) * (i + 1)) / n),
          z1 = s * zAt(x1),
          y1 = deck(x1),
          w = detail === 3 ? 0.07 : 0.12;
        for (const [p, q] of [[-0.8, 1.15], [1.15, -0.8]]) plate(out, 'steel', [[x, y + p - w, z], [x1, y1 + q - w, z1], [x1, y1 + q + w, z1], [x, y + p + w, z]], STEEL_SHADE);
      }
    }
  }
  if (detail < 2) return;
  // Edge lines and the kerb rail beside the chains.
  const flat = (x0, x1, z, w) => fan(out, 'paint', [[x0, deck(x0) + 0.04, z + w], [x1, deck(x1) + 0.04, z + w], [x1, deck(x1) + 0.04, z - w], [x0, deck(x0) + 0.04, z - w]], LINE);
  const w = detail === 3 ? 0.06 : 0.1;
  for (const s of [-1, 1])
    for (let i = 1; i < xs.length; i++) {
      if (nearTower((xs[i - 1] + xs[i]) / 2) < 5) continue;
      flat(xs[i - 1], xs[i], s * 3.75, w);
    }
  for (let x = -72; x < 72; x += detail === 3 ? 6 : 12) flat(x, x + (detail === 3 ? 2 : 4), 0, w);
  for (let x = 102; x < 200; x += detail === 3 ? 6 : 12) flat(x, x + (detail === 3 ? 2 : 4), 0, w);
}

/** The two chains of one side: heights of the upper one; the lower hangs GAP under it. */
const GAP = 1.15,
  SADDLE = 49.5,
  LOW = 36.9;
const ANCHOR = { '-1': [-163.6, 32.4], 1: [174.5, deck(174.5) + 0.5] };
export function chain(x) {
  const a = Math.abs(x);
  if (a <= TOWER) return LOW + (SADDLE - LOW) * (a / TOWER) ** 2;
  const [end, y] = ANCHOR[x < 0 ? -1 : 1],
    t = (a - TOWER) / (Math.abs(end) - TOWER);
  return SADDLE + (y - SADDLE) * t - 4 * 1.5 * t * (1 - t);
}
/** Where the lower chain reaches its anchorage: a little before the upper one. */
const lower = (x) => chain(x) - GAP;

function chains(out, detail) {
  const link = detail === 3 ? 2.93 : detail === 2 ? 5.87 : detail === 1 ? 11 : 22;
  for (const s of [-1, 1]) {
    const z = s * CHAIN_Z;
    for (const [k, height] of (detail === 0 ? [(x) => chain(x) - 0.5] : [chain, lower]).entries())
      for (const [x0, x1] of [[ANCHOR[-1][0] + (k ? 3.4 : 0), -TOWER], [-TOWER, TOWER], [TOWER, ANCHOR[1][0] - (k ? 4.2 : 0)]]) {
        const xs = line(x0, x1, link);
        const h = [0.75, 0.3, 0.17, 0.15][detail],
          w = [0.45, 0.4, 0.34, 0.3][detail];
        const ring = (x, up) => [[x, height(x) - up, z + w], [x, height(x) - up, z - w], [x, height(x) + up, z - w], [x, height(x) + up, z + w]];
        if (detail < 3) {
          loft(out, 'steel', xs.map((x) => ring(x, h).reverse()), CHAIN, { cap: false });
          continue;
        }
        // Each link is a pack of flat bars: three show, with a block over the pins.
        for (let i = 1; i < xs.length; i++) {
          const [a, b] = [xs[i - 1], xs[i]];
          for (const [z0, z1] of [[-0.32, -0.16], [-0.08, 0.08], [0.16, 0.32]]) {
            const bar = (x) => [[x, height(x) - h, z + z0], [x, height(x) - h, z + z1], [x, height(x) + h, z + z1], [x, height(x) + h, z + z0]];
            loft(out, 'steel', [bar(a), bar(b)], CHAIN, { cap: false });
          }
        }
        for (let i = 1; i < xs.length - 1; i++) {
          const x = xs[i],
            slope = (height(x + 0.4) - height(x - 0.4)) / 0.8;
          const end = (d) => [[-0.39, -0.21], [0.39, -0.21], [0.39, 0.21], [-0.39, 0.21]].map(([a, b]) => [x + d, height(x) + b + d * slope, z + a]);
          loft(out, 'steel', [end(-0.26), end(0.26)], JOINT);
        }
      }
    if (detail === 0) continue;
    // Hangers from both chains to the edge of the road.
    const pace = [0, 11, 5.87, 2.93][detail];
    const r = [0, 0.14, 0.08, 0.045][detail];
    for (const [x0, x1] of [[ANCHOR[-1][0], -TOWER], [-TOWER, TOWER], [TOWER, ANCHOR[1][0]]])
      for (const x of line(x0, x1, pace).slice(1, -1)) {
        const y0 = deck(x) + 0.1,
          y1 = lower(x);
        if (y1 - y0 < 0.9 || nearTower(x) < 3.4) continue;
        if (detail < 3) plate(out, 'steel', [[x - r, y0, z], [x + r, y0, z], [x + r, y1, z], [x - r, y1, z]], STEEL_SHADE);
        else {
          loft(out, 'steel', [y0, y1 + GAP].map((y) => [[x - r, y, z + r * 0.6], [x + r, y, z + r * 0.6], [x, y, z - r]]), STEEL_SHADE, { cap: false });
          abox(out, 'steel', [x - 0.16, y0 - 0.1, z - 0.16], [x + 0.16, y0 + 0.4, z + 0.16], JOINT);
        }
      }
  }
  if (detail < 2) return;
  // Steel portals that hold the chains near the shore, and the railed pits where they go into the ground.
  for (const [X, w] of [[-139, 0.22], [142, 0.22]]) {
    const y = chain(X) - 0.15;
    for (const s of [-1, 1]) abox(out, 'steel', [X - w, deck(X) + 0.05, s * 5.25 - w], [X + w, y + 0.3, s * 5.25 + w], STEEL);
    abox(out, 'steel', [X - w * 0.8, y - 0.15, -5.45], [X + w * 0.8, y + 0.35, 5.45], STEEL);
  }
  for (const dir of [-1, 1]) {
    const [end] = ANCHOR[dir];
    const [a, b] = [end - dir * 6.4, end + dir * 1.2].sort((p, q) => p - q);
    const y = dir < 0 ? 31.95 : deck(end) + 0.1;
    const y0 = dir < 0 ? 31.4 : deck(b) - 0.3;
    for (const s of [-1, 1]) {
      const [z0, z1] = [s * 3.95, s * 5.25].sort((p, q) => p - q);
      abox(out, 'stone', [a, y0, z0], [b, y + 0.3, z1], STONE_DARK);
      for (const z of [z0 + 0.06, z1 - 0.06]) {
        for (const h of [0.75, 1.25]) abox(out, 'steel', [a, y + h, z - 0.05], [b, y + h + 0.1, z + 0.05], STEEL_SHADE);
        if (detail === 3)
          for (const x of line(a + 0.1, b - 0.1, 1.25)) abox(out, 'steel', [x - 0.05, y + 0.25, z - 0.05], [x + 0.05, y + 1.3, z + 0.05], STEEL_SHADE);
      }
      for (const x of [a + 0.06, b - 0.06]) for (const h of [0.75, 1.25]) abox(out, 'steel', [x - 0.05, y + h, z0], [x + 0.05, y + h + 0.1, z1], STEEL_SHADE);
    }
  }
}

/** Points of a round arch in a wall, from its left foot over the crown to its right foot. */
const arc = (c, half, foot, rise, n) => Array.from({ length: n + 1 }, (_, i) => [c - half * Math.cos((Math.PI * i) / n), foot + rise * Math.sin((Math.PI * i) / n)]);

/** A tower: a battered pier up to the road, then the gate with its two narrow carriageways. */
const GATE = 15.2; // height of the masonry over the road
function tower(out, dir, detail) {
  const X = dir * TOWER,
    road = deck(X);
  const y1 = road - 1.1;
  const low = (y) => [y, 7.9 - (2.95 * (y - 1)) / (y1 - 1), 8.6 - (1.6 * (y - 1)) / (y1 - 1)];
  const courses = detail < 2 ? [-6, y1] : [-6, 3.4, 9, 15, 21, 27, y1];
  block(out, 'stone', X, courses.map(low), detail < 2 ? STONE : [WET, STONE_WARM, STONE, STONE_WARM, STONE, STONE_WARM], STONE_DARK);
  if (detail > 1) {
    // Corner buttresses and the plinth.
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const ring = (y, t) => {
          const [, p, q] = low(y);
          const [x0, x1, z0, z1] = [p - 1.9, p + t, q - 2.4, q + t];
          const r = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => [X + a * x, y, b * z]);
          return a * b > 0 ? r.reverse() : r;
        };
        for (const [u, v, color] of [[-6, 3.4, WET], [3.4, 18, STONE], [18, y1, STONE_LIGHT]]) loft(out, 'stone', [ring(u, 0.32), ring(v, 0.32)], color, { cap: false });
      }
    block(out, 'rock', X, [[-6, 8.8, 9.5], [1.9, 8.6, 9.3], [2.5, 8.2, 8.9]], WET, WET);
    // String course under the road.
    block(out, 'stone', X, [[y1 - 0.15, 5.35, 7.4], [y1 + 0.05, 5.7, 7.75], [y1 + 0.75, 5.7, 7.75]], STONE_LIGHT, STONE_LIGHT);
  } else if (detail === 1) block(out, 'stone', X, [[y1 - 0.1, 5.7, 7.75], [y1 + 0.75, 5.7, 7.75]], STONE_LIGHT, STONE_LIGHT);

  // The gate.
  const along = (h) => 3.95 - (1.6 * h) / GATE,
    across = (h) => 6.4 - (0.55 * h) / GATE;
  if (detail === 0) {
    block(out, 'stone', X, [[y1, 4, 6.45], [road + GATE, 2.4, 5.9]], STONE, STONE_LIGHT);
    abox(out, 'steel', [X - 1, road + GATE, -5.2], [X + 1, road + GATE + 1.6, 5.2], STEEL);
    return;
  }
  const P = (e, z, h) => [X + e * along(h), road + h, z];
  const n = detail === 3 ? 10 : detail === 2 ? 6 : 4;
  const bays = [-2.0, 2.0],
    half = 1.38,
    foot = 3.25;
  const NICHE = 7.2,
    nicheFoot = 10.6,
    nicheHalf = 1.12,
    top = GATE - 0.8;
  for (const e of [-1, 1]) {
    const wall = (pts, color = STONE) => face(out, 'stone', pts.map(([z, h]) => P(e, z, h)), [e, 0.1, 0], color);
    const w = across(0),
      wt = across(top);
    const zAt = (h) => across(h);
    // Up to the springing of the gates: the two jambs and the pier between.
    const break1 = 6.2;
    for (const s of [-1, 1]) wall([[s * (2 + half), -0.6], [s * w, -0.6], [s * zAt(foot), foot], [s * (2 + half), foot]]);
    wall([[-2 + half, -0.6], [2 - half, -0.6], [2 - half, foot], [-2 + half, foot]]);
    // Round the arches up to break1.
    for (const c of bays) {
      const p = arc(c, half, foot, half, n);
      for (let i = 1; i < p.length; i++) wall([p[i - 1], p[i], [p[i][0], break1], [p[i - 1][0], break1]]);
    }
    for (const s of [-1, 1]) wall([[s * (2 + half), foot], [s * zAt(foot), foot], [s * zAt(break1), break1], [s * (2 + half), break1]]);
    wall([[-2 + half, foot], [2 - half, foot], [2 - half, break1], [-2 + half, break1]]);
    // The blind arches above.
    if (detail === 1) {
      wall([[-zAt(break1), break1], [zAt(break1), break1], [wt, top], [-wt, top]]);
      for (const c of bays) {
        const p = [[c - nicheHalf, NICHE], [c + nicheHalf, NICHE], ...arc(c, nicheHalf, nicheFoot, nicheHalf, n).reverse()];
        face(out, 'stone', p.map(([z, h]) => { const q = P(e, z, h); return [q[0] + e * 0.06, q[1], q[2]]; }), [e, 0, 0], STONE_DARK);
      }
    } else {
      wall([[-zAt(break1), break1], [zAt(break1), break1], [zAt(NICHE), NICHE], [-zAt(NICHE), NICHE]]);
      for (const s of [-1, 1]) wall([[s * (2 + nicheHalf), NICHE], [s * zAt(NICHE), NICHE], [s * wt, top], [s * (2 + nicheHalf), top]]);
      wall([[-2 + nicheHalf, NICHE], [2 - nicheHalf, NICHE], [2 - nicheHalf, top], [-2 + nicheHalf, top]]);
      for (const c of bays) {
        const p = arc(c, nicheHalf, nicheFoot, nicheHalf, n);
        for (let i = 1; i < p.length; i++) wall([p[i - 1], p[i], [p[i][0], top], [p[i - 1][0], top]]);
        const rim = [[c - nicheHalf, NICHE], ...p, [c + nicheHalf, NICHE]];
        const back = ([z, h]) => {
          const q = P(e, z, h);
          return [q[0] - e * 0.4, q[1], q[2]];
        };
        for (let i = 0; i < rim.length; i++) {
          const [a, b] = [rim[i], rim[(i + 1) % rim.length]];
          const mid = [c - (a[0] + b[0]) / 2, (i === rim.length - 1 ? 1 : 0) + (nicheFoot - (a[1] + b[1]) / 2) * (i > 0 && i < rim.length - 2 ? 1 : 0)];
          face(out, 'stone', [P(e, ...a), P(e, ...b), back(b), back(a)], [0, mid[1], mid[0]], STONE_DARK);
        }
        // The panel, in two pieces.
        face(out, 'stone', [rim[0], rim[1], rim.at(-2), rim.at(-1)].map(back), [e, 0, 0], STONE_DARK);
        face(out, 'stone', p.map(back), [e, 0, 0], STONE_DARK);
        if (detail === 3) {
          // Mouldings over the niche and the gate, and the keystone.
          for (const [r0, h0, w0] of [[nicheHalf, nicheFoot, 0.24], [half, foot, 0.34]]) {
            const a = arc(c, r0, h0, r0, n),
              b = arc(c, r0 + w0, h0, r0 + w0, n);
            const lift = (q) => [q[0] + e * 0.1, q[1], q[2]];
            for (let i = 1; i < a.length; i++) {
              face(out, 'stone', [a[i - 1], a[i], b[i], b[i - 1]].map((q) => lift(P(e, ...q))), [e, 0, 0], STONE_LIGHT);
              face(out, 'stone', [P(e, ...b[i - 1]), P(e, ...b[i]), lift(P(e, ...b[i])), lift(P(e, ...b[i - 1]))], [0, b[i][1] + b[i - 1][1] - 2 * h0, b[i][0] + b[i - 1][0] - 2 * c], STONE_LIGHT);
              face(out, 'stone', [P(e, ...a[i - 1]), P(e, ...a[i]), lift(P(e, ...a[i])), lift(P(e, ...a[i - 1]))], [0, -(a[i][1] + a[i - 1][1] - 2 * h0), -(a[i][0] + a[i - 1][0] - 2 * c)], STONE_LIGHT);
            }
          }
        }
      }
    }
  }
  // Through the gates: walls and vault.
  for (const c of bays) {
    const rim = [[c - half, -0.6], ...arc(c, half, foot, half, n), [c + half, -0.6]];
    for (let i = 1; i < rim.length; i++) {
      const [a, b] = [rim[i - 1], rim[i]];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      face(out, 'stone', [P(-1, ...a), P(-1, ...b), P(1, ...b), P(1, ...a)], [0, i === 1 || i === rim.length - 1 ? 0 : foot - m[1], c - m[0]], i === 1 || i === rim.length - 1 ? STONE_WARM : VAULT);
    }
  }
  // The outer sides.
  for (const s of [-1, 1]) face(out, 'stone', [P(-1, s * across(-0.6), -0.6), P(1, s * across(-0.6), -0.6), P(1, s * across(top), top), P(-1, s * across(top), top)], [0, 0, s], STONE_WARM);
  // Rock-faced quoins.
  if (detail === 3)
    for (const e of [-1, 1])
      for (const s of [-1, 1])
        for (let k = 0; k < 17; k++) {
          const h = 0.3 + k * 0.83,
            [u, v] = [k % 2 ? 1.05 : 0.65, k % 2 ? 0.65 : 1.05];
          const [x, z] = [along(h + 0.36), across(h + 0.36)];
          const [x0, x1] = [X + e * (x - u), X + e * (x + 0.13)].sort((p, q) => p - q),
            [z0, z1] = [s * (z - v), s * (z + 0.13)].sort((p, q) => p - q);
          abox(out, 'rock', [x0, road + h, z0], [x1, road + h + 0.7, z1], k % 2 ? STONE_WARM : STONE);
        }
  // Cornice.
  const [a, b] = [along(top), across(top)];
  if (detail === 1) block(out, 'stone', X, [[road + top, a + 0.45, b + 0.45], [road + GATE, a + 0.45, b + 0.45]], STONE_DARK, STONE_LIGHT);
  else {
    block(out, 'stone', X, [[road + top - 0.02, a, b], [road + top + 0.25, a + 0.45, b + 0.45], [road + GATE - 0.12, a + 0.5, b + 0.5], [road + GATE, a + 0.35, b + 0.35]], [STONE_DARK, STONE, STONE_LIGHT], STONE_LIGHT);
  }
  // Saddles and the light frame between them.
  const y = road + GATE;
  for (const s of [-1, 1]) {
    const z = s * CHAIN_Z;
    abox(out, 'steel', [X - 1.7, y - 0.02, z - 0.6], [X + 1.7, y + 0.5, z + 0.6], JOINT);
    abox(out, 'steel', [X - 0.8, y + 0.5, z - 0.5], [X + 0.8, y + 1.95, z + 0.5], STEEL);
  }
  if (detail === 1) return;
  const r = detail === 3 ? 0.07 : 0.11;
  for (const h of [0.95, 1.65]) abox(out, 'steel', [X - r, y + h - r, -4.1], [X + r, y + h + r, 4.1], STEEL);
  const m = 8;
  for (let i = 0; i < m; i++) {
    const [z0, z1] = [-4.1 + (8.2 * i) / m, -4.1 + (8.2 * (i + 1)) / m];
    const [h0, h1] = i % 2 ? [0.95, 1.65] : [1.65, 0.95];
    plate(out, 'steel', [[X, y + h0 - 0.06, z0], [X, y + h1 - 0.06, z1], [X, y + h1 + 0.06, z1], [X, y + h0 + 0.06, z0]], STEEL);
  }
}

/** The stone viaducts. Openings by |x|: 16 m arches on piers 3.3 m thick at the springing. */
const HALF = 5.9, // of the masonry
  IMPOST = 20.4;
const OPENINGS = { '-1': [[95, 111], [114.3, 130.3], [133.6, 149.6]], 1: [[95, 111], [114.3, 130.3], [133.6, 149.6], [152.9, 168.9]] };
function viaduct(out, dir, detail) {
  const openings = OPENINGS[dir],
    end = dir < 0 ? -S0 : S1;
  const cope = (a) => deck(dir * a) - (detail === 0 ? 1 : 1.35);
  const n = [4, 8, 12, 20][detail];
  const Q = (a, y, z) => [dir * a, y, z];
  const crown = (c) => deck(dir * c) - 3.7 - IMPOST;
  const spread = (y) => (1.15 * Math.max(0, IMPOST - y)) / IMPOST; // batter of the piers along the road
  const wide = (y) => (0.95 * Math.max(0, IMPOST - y)) / IMPOST; // and across it
  openings.forEach(([a0, a1]) => {
    const c = (a0 + a1) / 2,
      r = (a1 - a0) / 2;
    const p = arc(c, r, IMPOST, crown(c), n);
    for (let i = 1; i < p.length; i++) {
      const [u, v] = [p[i - 1], p[i]];
      for (const s of [-1, 1]) face(out, 'stone', [Q(...u, s * HALF), Q(...v, s * HALF), Q(v[0], cope(v[0]), s * HALF), Q(u[0], cope(u[0]), s * HALF)], [0, 0, s], STONE);
      face(out, 'stone', [Q(...u, -HALF), Q(...v, -HALF), Q(...v, HALF), Q(...u, HALF)], [dir * (c - (u[0] + v[0]) / 2), IMPOST - (u[1] + v[1]) / 2, 0], VAULT);
      if (detail > 1) {
        // The ring of cut stones.
        const w = 0.85;
        const o = (q) => {
          const d = Math.hypot(q[0] - c, q[1] - IMPOST);
          return [q[0] + ((q[0] - c) * w) / d, q[1] + ((q[1] - IMPOST) * w) / d];
        };
        const [uo, vo] = [o(u), o(v)];
        for (const s of [-1, 1]) {
          const z = s * (HALF + 0.09);
          face(out, 'stone', [Q(...u, z), Q(...v, z), Q(...vo, z), Q(...uo, z)], [0, 0, s], i % 2 ? STONE_LIGHT : STONE);
          if (detail === 3) {
            face(out, 'stone', [Q(...uo, z), Q(...vo, z), Q(...vo, s * HALF), Q(...uo, s * HALF)], [dir * (uo[0] + vo[0] - 2 * c), uo[1] + vo[1] - 2 * IMPOST, 0], STONE_LIGHT);
            face(out, 'stone', [Q(...u, z), Q(...v, z), Q(...v, s * HALF), Q(...u, s * HALF)], [dir * (2 * c - u[0] - v[0]), 2 * IMPOST - u[1] - v[1], 0], STONE_DARK);
          }
        }
      }
    }
  });
  // Solid pieces between and beyond the openings: [from, to].
  const solids = [[92.5, 95, 0], ...openings.slice(1).map(([a], i) => [openings[i][1], a, 2]), [openings.at(-1)[1], end, 1]];
  for (const [a0, a1, kind] of solids) {
    const last = kind === 1;
    const cuts = last && detail > 0 ? line(a0, a1, 12) : [a0, a1];
    for (let i = 1; i < cuts.length; i++)
      for (const s of [-1, 1]) face(out, 'stone', [Q(cuts[i - 1], IMPOST, s * HALF), Q(cuts[i], IMPOST, s * HALF), Q(cuts[i], cope(cuts[i]), s * HALF), Q(cuts[i - 1], cope(cuts[i - 1]), s * HALF)], [0, 0, s], STONE);
    const rows = detail < 2 ? [-5, IMPOST] : [-5, 2.6, 8.5, 14.5, IMPOST];
    if (kind === 0) continue;
    const ring = (y) => {
      const e0 = a0 - spread(y),
        e1 = last ? a1 : a1 + spread(y),
        b = HALF + wide(y);
      const q = [Q(e0, y, b), Q(e1, y, b), Q(e1, y, -b), Q(e0, y, -b)];
      return dir > 0 ? q : q.reverse();
    };
    for (let i = 1; i < rows.length; i++) loft(out, 'stone', [ring(rows[i - 1]), ring(rows[i])], detail > 1 && i === 1 ? WET : i % 2 ? STONE : STONE_WARM, { cap: false });
    if (last) face(out, 'stone', [Q(a1, IMPOST, -HALF), Q(a1, IMPOST, HALF), Q(a1, cope(a1), HALF), Q(a1, cope(a1), -HALF)], [dir, 0, 0], STONE);
    if (detail > 1) {
      // Impost band.
      const [x0, x1] = [dir * (a0 - 0.25), dir * (last ? a0 + 1.6 : a1 + 0.25)].sort((p, q) => p - q);
      abox(out, 'stone', [x0, IMPOST - 0.55, -HALF - 0.28], [x1, IMPOST + 0.05, HALF + 0.28], STONE_LIGHT);
      if (!last) {
        // Plinth at the water.
        const m = (a0 + a1) / 2;
        block(out, 'rock', dir * m, [[-5, 3.35, 7.35], [2.2, 3.2, 7.2], [2.5, 2.9, 6.95]], WET, WET);
      } else
        // Flat buttresses on the abutment.
        for (const d of dir < 0 ? [3.6] : [3, 7.4])
          for (const s of [-1, 1]) {
            const [x2, x3] = [dir * (a0 + d), dir * (a0 + d + 2)].sort((p, q) => p - q);
            const top = Math.min(cope(a0 + d), cope(a0 + d + 2));
            abox(out, 'stone', [x2, -5, s > 0 ? HALF - 0.1 : -HALF - 0.95], [x3, top, s > 0 ? HALF + 0.95 : -HALF + 0.1], STONE_LIGHT);
          }
    }
  }
  if (detail === 0) return;
  // The cornice under the footways, on dentils.
  const xs = line(92.4, end, detail === 3 ? 7.7 : 19);
  for (let i = 1; i < xs.length; i++)
    for (const s of [-1, 1]) {
      const [a, b] = [xs[i - 1], xs[i]];
      const row = (z, dy) => [Q(a, deck(dir * a) + dy, s * z), Q(b, deck(dir * b) + dy, s * z)];
      const [p, q, t] = [row(HALF, -1.4), row(HALF + 0.42, -1.05), row(HALF + 0.42, -0.5)];
      face(out, 'stone', [p[0], p[1], q[1], q[0]], [0, -1, s], STONE_DARK);
      face(out, 'stone', [q[0], q[1], t[1], t[0]], [0, 0, s], STONE_LIGHT);
      const u = row(HALF - 0.1, -0.5);
      face(out, 'stone', [t[0], t[1], u[1], u[0]], [0, 1, 0], STONE_LIGHT);
    }
  if (detail === 3)
    for (let a = 93.4; a < end - 1; a += 1.25)
      for (const s of [-1, 1]) {
        const y = deck(dir * a);
        abox(out, 'stone', [dir * a - 0.2, y - 1.62, s > 0 ? HALF - 0.05 : -HALF - 0.3], [dir * a + 0.2, y - 1.2, s > 0 ? HALF + 0.3 : -HALF + 0.05], STONE_LIGHT);
      }
}

/** The reef the Anglesey tower stands on, Ynys y Moch. */
function reef(out, detail) {
  if (detail === 0) return;
  const n = detail === 3 ? 18 : 10;
  const ring = (y, k) =>
    Array.from({ length: n }, (_, i) => {
      const w = (2 * Math.PI * i) / n,
        m = 1 + 0.13 * Math.sin(3 * w + 1) + 0.09 * Math.cos(5 * w);
      return [90 + 21 * k * m * Math.cos(w), y + (k < 0.9 ? 0.25 * Math.sin(4 * w) : 0), -1 - 17 * k * m * Math.sin(w)];
    });
  loft(out, 'rock', [ring(-5, 1.25), ring(0.9, 1), ring(2.1, 0.72)], REEF, { cap: false });
  const lid = ring(2.1, 0.72);
  for (let i = 0; i < n; i++) face(out, 'rock', [lid[i], lid[(i + 1) % n], [90, 2.4, 0]], [0, 1, 0], REEF);
}

function build(out, detail) {
  roadway(out, detail);
  chains(out, detail);
  for (const dir of [-1, 1]) {
    tower(out, dir, detail);
    viaduct(out, dir, detail);
  }
  reef(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['rock', 'stone', 'steel', 'road', 'paint'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
/** A point of the road: x along it, u across, dy over it. */
export const at = (x, u = 0, dy = 0) => [x, deck(x) + dy, u];
