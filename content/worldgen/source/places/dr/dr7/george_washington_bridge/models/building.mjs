/**
 * George Washington Bridge, New York and New Jersey (Othmar Ammann and Cass Gilbert, 1931; lower deck
 * 1962): the 1,067 m main span on two bare steel lattice towers 184 m high, each of two open braced legs
 * joined by a round arch over the upper road and another under the lower one, four cables in two pairs,
 * both decks in one stiffening truss, the concrete anchorage of Manhattan and the abutment in the
 * Palisades.
 *
 * Frame (footprint.json): origin on the Hudson midway between the towers, +X to the Manhattan tower, -X
 * to the New Jersey tower, +Z to the south (downstream), Y above sea level. The model ends at the
 * Palisades cut (WEST) and behind the Manhattan anchorage (EAST); the roads beyond are the map's.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const STEEL = rgb('b3b6b1'),
  STEEL_DARK = rgb('979c99'),
  STEEL_LIGHT = rgb('c0c2bc'),
  CABLE = rgb('bcc1be'),
  UNDER = rgb('7f8482');
const ROAD = rgb('65666a'),
  WALK = rgb('9b9c98'),
  BARRIER = rgb('b7b4ab'),
  LINE = rgb('e6e4da');
const CONCRETE = rgb('b9b2a5'),
  CONCRETE_DARK = rgb('a29a8c'),
  GRANITE = rgb('a7a196');

export const TOWER = 532.2; // towers at x = ±TOWER
export const WEST = -722, EAST = 790; // where the model's road ends
const TOP = 184,
  SADDLE = 179.2,
  SAG = 99.1;
const TRUSS = 16.2,
  DEPTH = 8.8;
const PANEL = (2 * TOWER) / 58;
const LAND = [-703, 706]; // where the cables reach the anchorages
const TRUSS_ENDS = [-701, 705];
/** Top of the upper roadway: level toward the Palisades, falling 3.2 % on the Manhattan side span. */
export const deck = (x) => {
  if (x < -TOWER) return 75.5 + (0.5 * (-TOWER - x)) / 190;
  if (x > TOWER) return 73.5 - 0.032 * (x - TOWER);
  return 74.5 - x / TOWER + 2.2 * (1 - (x / TOWER) ** 2);
};
export const lowerDeck = (x) => deck(x) - DEPTH;
/** Middle of the cables over x. */
const cable = (x) => {
  if (Math.abs(x) <= TOWER) return SADDLE - SAG * (1 - (x / TOWER) ** 2);
  const land = LAND[x < 0 ? 0 : 1],
    t = (Math.abs(x) - TOWER) / (Math.abs(land) - TOWER);
  return SADDLE + (deck(land) + 1.6 - SADDLE) * t - 4 * 2.6 * t * (1 - t);
};

/** A long member with one cross-section [y, z][] (above `line(x)`) through the stations `xs`. */
function sweep(out, slot, xs, line, section, color, cap = true) {
  loft(
    out,
    slot,
    xs.map((x) => section.map(([y, z]) => [x, line(x) + y, z])),
    color,
    { cap },
  );
}
const rect = (y0, y1, z0, z1) => [
  [y0, z0],
  [y1, z0],
  [y1, z1],
  [y0, z1],
];
const stations = (a, b, step) => {
  const n = Math.max(1, Math.round((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
const minus = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
};
/** An open-ended bar between two points: `w` wide in the plane of `side`, `d` deep across it. */
function strut(out, a, b, w, d, color, sides = 4, side = [1, 0, 0]) {
  const axis = unit(minus(b, a));
  const across = unit(cross(axis, side)),
    up = cross(axis, across);
  const section = sides === 3 ? [[-w / 2, -d / 2], [w / 2, -d / 2], [0, d / 2]] : [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  loft(out, 'steel', [a, b].map((p) => section.map(([u, v]) => p.map((c, i) => c + across[i] * u + up[i] * v))), color, { cap: false });
}
/** The same in the plane z = const, the usual case of the trusses. */
const bar = (out, a, b, z, w, d, color, sides = 3) => strut(out, [...a, z], [...b, z], w, d, color, sides, [0, 0, z < 0 ? -1 : 1]);

function decks(out, detail) {
  const half = detail < 2 ? 17.6 : 18,
    thick = detail < 2 ? 1.4 : 0.8;
  for (const [line, w] of [
    [deck, half],
    [lowerDeck, detail < 2 ? 16.8 : 15.6],
  ]) {
    const step = [266, 5 * PANEL, 4 * PANEL, 2 * PANEL][detail];
    const xs = [...stations(TRUSS_ENDS[0], -TOWER, step), ...stations(-TOWER, TOWER, step).slice(1), ...stations(TOWER, TRUSS_ENDS[1], step).slice(1)];
    sweep(out, 'road', xs, line, rect(-thick, 0, -w, w), ROAD);
  }
  // The New Jersey end runs on into the cut through the Palisades.
  sweep(out, 'road', [WEST, TRUSS_ENDS[0] + 1.5], deck, rect(-1.5, -0.02, -17.2, 17.2), ROAD);
  if (detail === 0) return;
  if (detail > 1)
    for (const s of [1, -1]) {
      const z = s * TRUSS;
      const chord = [...stations(TRUSS_ENDS[0], -TOWER, 4 * PANEL), ...stations(-TOWER, TOWER, (detail === 2 ? 4 : 2) * PANEL).slice(1), ...stations(TOWER, TRUSS_ENDS[1], 4 * PANEL).slice(1)];
      sweep(out, 'steel', chord, deck, rect(-1.7, 0.1, z - 0.55, z + 0.55), STEEL);
      sweep(out, 'steel', chord, lowerDeck, rect(-1.4, 0.12, z - 0.55, z + 0.55), STEEL);
    }
  const wide = detail === 1 ? 3 : 1,
    step = PANEL * wide;
  for (let i = -Math.floor(-TRUSS_ENDS[0] / step); (i + 1) * step < TRUSS_ENDS[1]; i++) {
    const x0 = i * step,
      x1 = x0 + step,
      mid = (x0 + x1) / 2;
    if (x0 < TRUSS_ENDS[0]) continue;
    for (const s of [1, -1]) {
      const z = s * TRUSS,
        w = [0, 1.4, 1, 0.9][detail],
        d = [0, 0.7, 0.6, 0.6][detail],
        n = detail === 3 ? 4 : 3;
      bar(out, [x0, deck(x0) - 1.1], [mid, lowerDeck(mid) - 0.6], z, w, d, STEEL_LIGHT, n);
      bar(out, [mid, lowerDeck(mid) - 0.6], [x1, deck(x1) - 1.1], z, w, d, STEEL_LIGHT, n);
      if (detail >= 2) bar(out, [x0, lowerDeck(x0) - 0.6], [x0, deck(x0) - 1.1], z, 0.6, 0.45, STEEL);
      if (detail === 3) {
        bar(out, [mid, lowerDeck(mid) - 0.6], [mid, deck(mid) - 1.1], z, 0.5, 0.4, STEEL);
        abox(out, 'steel', [mid - 1.7, lowerDeck(mid) - 1, z - 0.62], [mid + 1.7, lowerDeck(mid) + 1.2, z + 0.62], STEEL);
        abox(out, 'steel', [x0 - 1.7, deck(x0) - 2.8, z - 0.61], [x0 + 1.7, deck(x0) - 1, z + 0.61], STEEL);
      }
    }
    if (detail === 3)
      for (const x of [x0, mid]) {
        abox(out, 'steel', [x - 0.3, deck(x) - 2.1, -TRUSS + 0.3], [x + 0.3, deck(x) - 0.75, TRUSS - 0.3], UNDER);
        abox(out, 'steel', [x - 0.3, lowerDeck(x) - 2.2, -TRUSS + 0.3], [x + 0.3, lowerDeck(x) - 0.75, TRUSS - 0.3], UNDER);
      }
  }
  if (detail < 2) return;
  // Curb rails, median, and the outer rail of the walks.
  const wall = stations(TRUSS_ENDS[0] + 0.6, TRUSS_ENDS[1] - 0.6, (detail === 3 ? 2 : 4) * PANEL);
  sweep(out, 'concrete', wall, deck, rect(-0.1, 0.85, -0.28, 0.28), BARRIER);
  for (const s of [1, -1]) {
    sweep(out, 'steel', wall, deck, rect(-0.1, 0.95, s * 13.7 - 0.2, s * 13.7 + 0.2), STEEL_DARK);
    if (detail < 3) continue;
    sweep(out, 'road', wall, deck, rect(-0.1, 0.16, s * 15.9 - 2.02, s * 15.9 + 2.02), WALK);
    sweep(out, 'steel', wall, deck, rect(1.15, 1.32, s * 17.8 - 0.07, s * 17.8 + 0.07), STEEL_DARK);
    sweep(out, 'steel', wall, deck, rect(0.55, 0.66, s * 17.8 - 0.05, s * 17.8 + 0.05), STEEL_DARK);
    sweep(out, 'steel', wall, lowerDeck, rect(-0.1, 0.95, s * 14.6 - 0.2, s * 14.6 + 0.2), STEEL_DARK);
  }
  if (detail < 3) return;
  const quad = (x0, x1, z, w) =>
    quad4(out, 'paint', [x0, deck(x0) + 0.05, z + w], [x1, deck(x1) + 0.05, z + w], [x1, deck(x1) + 0.05, z - w], [x0, deck(x0) + 0.05, z - w], LINE);
  for (let i = 0; i + 1 < wall.length; i++) for (const z of [-13.1, -0.7, 0.7, 13.1]) quad(wall[i], wall[i + 1], z, 0.1);
  for (let x = wall[0] + 4; x < wall.at(-1) - 5; x += PANEL) for (const z of [-10, -6.9, -3.8, 3.8, 6.9, 10]) quad(x, x + 4.5, z, 0.1);
  // Lamp standards inside the walks.
  for (let i = -18; i <= 18; i++) {
    const x = (i + 0.5) * 2 * PANEL;
    if (Math.abs(Math.abs(x) - TOWER) < 14) continue;
    for (const s of [1, -1]) {
      const y = deck(x),
        z = s * 14.2;
      abox(out, 'steel', [x - 0.11, y - 0.4, z - 0.11], [x + 0.11, y + 10, z + 0.11], STEEL_DARK);
      abox(out, 'steel', [x - 0.09, y + 9.8, Math.min(z, z - s * 2.8)], [x + 0.09, y + 10, Math.max(z, z - s * 2.8)], STEEL_DARK);
      abox(out, 'steel', [x - 0.2, y + 9.62, z - s * 3.1 - 0.45], [x + 0.2, y + 9.92, z - s * 3.1 + 0.45], STEEL_DARK);
    }
  }
}

function cables(out, detail) {
  const r = [1.4, 1, 0.62, 0.5][detail],
    sides = [4, 4, 5, 8][detail];
  const zs = detail < 2 ? [16.2] : [14.8, 17.6];
  const ring = Array.from({ length: sides }, (_, k) => {
    const a = (2 * Math.PI * (k + 0.5)) / sides;
    return [r * Math.sin(a), r * Math.cos(a) * (detail < 2 ? 1.3 : 1)];
  });
  const main = stations(-TOWER - 0.6, TOWER + 0.6, [152, 90, 2 * PANEL, PANEL][detail]);
  const step = [200, 90, 2 * PANEL, PANEL][detail];
  for (const s of [1, -1])
    for (const z of zs) {
      const section = ring.map(([y, v]) => [y, s * z + v]);
      sweep(out, 'steel', main, cable, section, CABLE);
      sweep(out, 'steel', stations(TOWER - 0.6, LAND[1] + 3, step), cable, section, CABLE);
      sweep(out, 'steel', stations(LAND[0] - 3, -TOWER + 0.6, step), cable, section, CABLE);
    }
  if (detail === 0) return;
  const wide = detail === 1 ? 2 : 1;
  for (let i = -36; i <= 37; i += 1) {
    const x = i * PANEL * wide;
    if (x < LAND[0] + 14 || x > LAND[1] - 12 || Math.abs(Math.abs(x) - TOWER) < 9) continue;
    const y0 = deck(x) - 0.5,
      y1 = cable(x);
    if (y1 - y0 < 2) continue;
    const w = [0, 0.62, 0.34, 0.15][detail];
    for (const s of [1, -1])
      for (const z of zs) {
        if (detail < 3) {
          bar(out, [x, y0], [x, y1], s * z, w, w, CABLE);
          continue;
        }
        for (const o of [-0.35, 0.35]) bar(out, [x + o, y0], [x + o, y1], s * z, w, w, CABLE);
        bar(out, [x - 0.6, cable(x - 0.6)], [x + 0.6, cable(x + 0.6)], s * z, 1.26, 1.26, CABLE, 4);
      }
  }
}
function handRopes(out) {
  const xs = stations(-TOWER + 8, TOWER - 8, 3 * PANEL);
  for (const s of [1, -1])
    for (const z of [14.8, 17.6])
      for (const o of [-0.42, 0.42])
        for (let i = 0; i + 1 < xs.length; i++)
          bar(out, [xs[i], cable(xs[i]) + 1.4], [xs[i + 1], cable(xs[i + 1]) + 1.4], s * z + o, 0.07, 0.07, CABLE);
}

const FOOT = 4.5,
  CROWN = 176; // the legs' lattice runs from the pier to the box girders at the top
const INNER = 14.4;
const outer = (y) => 30.5 - (3.5 * (y - FOOT)) / (TOP - FOOT);
const depth = (y) => 10.4 - (3.2 * (y - FOOT)) / (TOP - FOOT);

function leg(out, cx, s, detail) {
  const rows = [2, 3, 9, 15][detail];
  const t = [2.6, 2.1, 1.8, 1.7][detail],
    w = [2, 1.5, 1.1, 0.95][detail],
    n = detail === 3 ? 4 : 3;
  const at = (e, far, y) => [cx + e * depth(y), y, s * (far ? outer(y) : INNER)];
  // The four posts.
  for (const e of [1, -1])
    for (const far of [0, 1]) {
      const h = t / 2;
      const ring = (y) => {
        const [x, , z] = at(e, far, y);
        const p = [[x - h, y, z - h], [x - h, y, z + h], [x + h, y, z + h], [x + h, y, z - h]];
        return p;
      };
      loft(out, 'steel', [ring(FOOT - 0.6), ring(TOP - 0.5)], STEEL);
    }
  const y = Array.from({ length: rows + 1 }, (_, k) => FOOT + 1.2 + ((CROWN - FOOT - 1.2) * k) / rows);
  for (let k = 0; k <= rows; k++) {
    // The faces of the leg: toward each end of the bridge, and toward and away from the road.
    const faces = [
      [at(1, 0, y[k]), at(1, 1, y[k]), [1, 0, 0], (q) => [at(1, 0, q), at(1, 1, q)]],
      [at(-1, 0, y[k]), at(-1, 1, y[k]), [1, 0, 0], (q) => [at(-1, 0, q), at(-1, 1, q)]],
      [at(1, 0, y[k]), at(-1, 0, y[k]), [0, 0, 1], (q) => [at(1, 0, q), at(-1, 0, q)]],
      [at(1, 1, y[k]), at(-1, 1, y[k]), [0, 0, 1], (q) => [at(1, 1, q), at(-1, 1, q)]],
    ];
    faces.forEach(([a, b, side, line], f) => {
      if (detail >= 2) strut(out, a, b, w * 1.05, w * 0.8, STEEL, n, side);
      if (k === rows) return;
      const [c, d] = line(y[k + 1]);
      if (detail === 0) {
        if (f < 2) strut(out, k % 2 ? a : b, k % 2 ? d : c, w, w, STEEL_DARK, n, side);
        return;
      }
      strut(out, a, d, w, w * 0.7, STEEL_LIGHT, n, side);
      strut(out, b, c, w, w * 0.66, STEEL_LIGHT, n, side);
      if (detail === 3) {
        // Plate where the diagonals cross.
        const m = a.map((v, i) => (v + b[i] + c[i] + d[i]) / 4);
        const e = f < 2 ? [0.42, 1.15, 1.15] : [1.15, 1.15, 0.42];
        abox(out, 'steel', m.map((v, i) => v - e[i]), m.map((v, i) => v + e[i]), STEEL);
      }
    });
    if (detail === 3 && k > 0) {
      // Diaphragm across the leg.
      strut(out, at(1, 0, y[k]), at(-1, 1, y[k]), 0.7, 0.6, STEEL_DARK, 4, [0, 1, 0]);
      strut(out, at(-1, 0, y[k]), at(1, 1, y[k]), 0.7, 0.56, STEEL_DARK, 4, [0, 1, 0]);
    }
  }
}

/** The bracing between the legs over an arch: rim, chord above it, and crossed bays up to `top`. */
function archway(out, cx, spring, chord, rows, detail) {
  const R = INNER;
  const steps = [2, 6, 10, 20][detail];
  const n = detail === 3 ? 4 : 3;
  const w = [2.2, 1.7, 1.3, 1.1][detail];
  const planes = [1, -1];
  const pt = (k) => {
    const a = (Math.PI * k) / steps;
    return [spring + R * Math.sin(a), -R * Math.cos(a)];
  };
  for (const e of planes) {
    const X = (y) => cx + e * depth(y);
    const P = (y, z) => [X(y), y, z];
    // Rim of the arch.
    for (let k = 0; k < steps; k++) {
      const [ya, za] = pt(k),
        [yb, zb] = pt(k + 1);
      strut(out, P(ya + w * 0.4, za), P(yb + w * 0.4, zb), w * 1.25, w * 1.1, STEEL, n);
    }
    const levels = [chord, ...rows];
    levels.forEach((y) => {
      if (detail > 0 || y === levels.at(-1)) strut(out, P(y, -R), P(y, R), w * 1.2, w, STEEL, n);
    });
    if (detail === 0) continue;
    // Spandrels: posts and diagonals from the rim to the chord.
    for (const s of [1, -1]) {
      strut(out, P(chord, s * R), P(spring + R * Math.sin(Math.PI / 4), s * R * Math.SQRT1_2), w * 0.9, w * 0.7, STEEL_LIGHT, n);
      if (detail < 2) continue;
      for (const q of detail === 3 ? [0.35, 0.68] : [0.6]) strut(out, P(chord, s * R * q), P(spring + R * Math.sqrt(1 - q * q), s * R * q), w * 0.7, w * 0.6, STEEL_LIGHT, n);
    }
    // Crossed bays.
    const bays = detail === 1 ? 2 : 3;
    for (let i = 0; i + 1 < levels.length; i++)
      for (let b = 0; b < bays; b++) {
        const z0 = -R + (2 * R * b) / bays,
          z1 = z0 + (2 * R) / bays;
        strut(out, P(levels[i], z0), P(levels[i + 1], z1), w * 0.8, w * 0.7, STEEL_LIGHT, n);
        strut(out, P(levels[i], z1), P(levels[i + 1], z0), w * 0.8, w * 0.66, STEEL_LIGHT, n);
        if (b > 0 && detail > 1) strut(out, P(levels[i], z0), P(levels[i + 1], z0), w * 0.8, w * 0.74, STEEL, n);
      }
  }
  if (detail < 2) return;
  // Ribs of the vault between the two planes, and ties at the chord.
  for (let k = 1; k < steps; k++) {
    const [y, z] = pt(k);
    strut(out, [cx + depth(y), y + 0.5, z], [cx - depth(y), y + 0.5, z], 0.6, 0.7, STEEL_DARK, n, [0, 0, 1]);
  }
  for (const y of [chord, ...rows]) for (const z of [-R / 3, R / 3]) strut(out, [cx + depth(y), y, z], [cx - depth(y), y, z], 0.8, 0.7, STEEL_DARK, n, [0, 0, 1]);
}

function crown(out, cx, detail) {
  const z = outer(TOP) + 0.9,
    x = depth(TOP) + 0.95;
  if (detail === 0) {
    abox(out, 'steel', [cx - x, CROWN, -z], [cx + x, TOP, z], STEEL);
    return;
  }
  abox(out, 'steel', [cx - x, CROWN - 0.7, -z], [cx + x, CROWN + 0.9, z], STEEL);
  abox(out, 'steel', [cx - x - 0.3, TOP - 1.7, -z - 0.3], [cx + x + 0.3, TOP, z + 0.3], STEEL_LIGHT);
  const n = [0, 4, 13, 17][detail];
  for (const e of [1, -1]) {
    for (let k = 0; k < n; k++) {
      const c = -z + 0.8 + ((2 * z - 1.6) * k) / (n - 1);
      abox(out, 'steel', [cx + e * (x - 0.45) - 0.4, CROWN + 0.5, c - 0.42], [cx + e * (x - 0.45) + 0.4, TOP - 1.2, c + 0.42], STEEL);
    }
    if (detail > 1) abox(out, 'steel', [cx + e * (x - 0.45) - 0.3, 179.7, -z + 0.2], [cx + e * (x - 0.45) + 0.3, 180.5, z - 0.2], STEEL_DARK);
  }
  if (detail < 3) return;
  // Saddle hoods, roof rail and aviation lights.
  for (const s of [1, -1]) {
    for (const c of [14.8, 17.6]) abox(out, 'steel', [cx - x + 0.6, SADDLE - 1.6, s * c - 0.9], [cx + x - 0.6, SADDLE + 1.5, s * c + 0.9], STEEL_DARK);
    for (const e of [1, -1]) abox(out, 'steel', [cx + e * 5 - 0.12, TOP - 0.2, s * 24 - 0.12], [cx + e * 5 + 0.12, TOP + 3.2, s * 24 + 0.12], STEEL_DARK);
    abox(out, 'steel', [cx - x, TOP + 1, s * (z - 0.1) - 0.06], [cx + x, TOP + 1.14, s * (z - 0.1) + 0.06], STEEL_DARK);
  }
}

function tower(out, side, detail) {
  const cx = side * TOWER;
  for (const s of [1, -1]) leg(out, cx, s, detail);
  archway(out, cx, 128.6, 146.4, detail === 1 ? [161, CROWN] : [156.2, 166, CROWN], detail);
  const under = lowerDeck(cx) - 2.8;
  if (detail > 0) archway(out, cx, 32.4, 49.6, [under], detail);
  crown(out, cx, detail);
  if (detail >= 2)
    // The walks widen round the legs.
    for (const s of [1, -1]) {
      const y = deck(cx);
      abox(out, 'road', [cx - 13, y - 0.5, Math.min(s * 17.4, s * 25)], [cx + 13, y + 0.1, Math.max(s * 17.4, s * 25)], WALK);
      if (detail === 3) abox(out, 'steel', [cx - 13, y - 0.3, Math.min(s * 24.9, s * 25.1)], [cx + 13, y + 1.2, Math.max(s * 24.9, s * 25.1)], STEEL_DARK);
    }
  // Granite-faced pier, in the river on the New Jersey side and on the shore in Manhattan.
  const base = side < 0 ? -18 : -5;
  const plan = (x, z) => [[-x, -z], [x, -z], [x, z], [-x, z]].map(([a, b]) => [cx + a, b]);
  extrude(out, 'granite', plan(13.9, 36.3), base, detail > 1 ? FOOT - 0.9 : FOOT, GRANITE);
  for (const s of detail > 1 ? [1, -1] : []) {
    const pad = [[-12.6, 11.6], [12.6, 11.6], [12.6, 33.4], [-12.6, 33.4]].map(([a, b]) => [cx + a, s * b]);
    extrude(out, 'granite', s > 0 ? pad : pad.reverse(), base + 1, FOOT + 0.7, GRANITE);
  }
  if (detail === 3) extrude(out, 'granite', plan(14.4, 36.8), base + 0.5, 1.4, GRANITE);
}

/** Manhattan's anchorage: a concrete block under the spreading roads, with the lower road's mouths. */
function manhattan(out, detail) {
  const front = 703.5,
    base = 22;
  const y = (x) => deck(x) - 0.9;
  const prism = (slot, x0, x1, z0, z1, b, drop, color) => {
    const p = [[x0, b], [x0, deck(x0) + drop], [x1, deck(x1) + drop], [x1, b]];
    loft(out, slot, [z0, z1].map((z) => p.map(([a, c]) => [a, c, z])), color);
  };
  const top = y(front) - deck(front);
  prism('concrete', front, 717, -23.2, 23.2, base, top, CONCRETE);
  prism('concrete', 716, EAST, -27.7, 27.7, base + 1, top, CONCRETE);
  // The road spreads over the block.
  sweep(out, 'road', [TRUSS_ENDS[1] - 3.6, 718], deck, rect(-1.6, -0.03, -21.5, 21.5), ROAD);
  sweep(out, 'road', [716.5, EAST + 0.6], deck, rect(-1.55, -0.03, -26.4, 26.4), ROAD);
  if (detail < 1) return;
  // Mouths of the lower road.
  for (const s of [1, -1]) abox(out, 'steel', [front - 0.35, lowerDeck(front), Math.min(s * 1.2, s * 13.6)], [front + 1, lowerDeck(front) + 5.6, Math.max(s * 1.2, s * 13.6)], rgb('3c3f41'));
  if (detail < 2) return;
  for (const s of [1, -1]) {
    // Parapets, and buttress strips on the long walls.
    prism('concrete', front - 0.5, 717.5, Math.min(s * 22.6, s * 23.7), Math.max(s * 22.6, s * 23.7), deck(717) - 3, 1.15, CONCRETE_DARK);
    prism('concrete', 715.6, EAST + 0.4, Math.min(s * 27.1, s * 28.2), Math.max(s * 27.1, s * 28.2), deck(EAST) - 3, 1.15, CONCRETE_DARK);
    for (let k = 0; k < 7; k++) {
      const x = 718 + k * 11.2;
      prism('concrete', x, x + 1.8, Math.min(s * 27, s * 28.15), Math.max(s * 27, s * 28.15), base + 1.5, -1.4, CONCRETE_DARK);
    }
    // Cable housings at the front.
    prism('concrete', front - 1.5, 722, Math.min(s * 13.95, s * 18.9), Math.max(s * 13.95, s * 18.9), deck(722) - 6, 3.4, CONCRETE);
  }
  if (detail < 3) return;
  sweep(out, 'concrete', [718, EAST], deck, rect(-0.1, 0.85, -0.28, 0.28), BARRIER);
}

/** The abutment in the cliff and the cable housings beside the road of the Palisades cut. */
function newJersey(out, detail) {
  const prism = (x0, x1, z0, z1, b, h0, h1, color) => {
    const p = [[x0, b], [x0, deck(x0) + h0], [x1, deck(x1) + h1], [x1, b]];
    loft(out, 'concrete', [z0, z1].map((z) => p.map(([a, c]) => [a, c, z])), color);
  };
  prism(WEST + 0.4, TRUSS_ENDS[0] + 1, -18.6, 18.6, 44, -0.9, -0.9, CONCRETE_DARK);
  for (const s of [1, -1]) {
    prism(WEST - 6, LAND[0] + 2, Math.min(s * 13.95, s * 21), Math.max(s * 13.95, s * 21), 45, 2.2, 3.6, CONCRETE);
    if (detail > 1) prism(WEST - 6.4, LAND[0] + 2.4, Math.min(s * 13.7, s * 21.3), Math.max(s * 13.7, s * 21.3), deck(WEST) + 1.2, 2.7, 4.1, CONCRETE_DARK);
  }
}

function build(out, detail) {
  decks(out, detail);
  cables(out, detail);
  if (detail === 3) handRopes(out);
  for (const s of [-1, 1]) tower(out, s, detail);
  manhattan(out, detail);
  newJersey(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['steel', 'concrete', 'granite', 'road', 'paint'],
  });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
