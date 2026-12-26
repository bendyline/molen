/**
 * Grafton Bridge over the Clarence River, New South Wales (Public Works Department, 1932): road over railway in one
 * line of rust-brown Pratt trusses, five fixed spans and a short bascule span with its counterweights, struts and
 * control cabin, footways on both sides, and concrete viaducts that part at the ends: the road bends away on tall
 * portals while the railway runs straight on low arches.
 *
 * Frame: origin in the middle of the trusses, +X south along the bridge, +Z west; Y = 0 is the river. The road lies
 * at ROAD, the rails at RAIL. The opening span of 25.6 m is published and gives the scale for the photographs taken
 * square to the bridge. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, lerp, plate, rope, solid, steps, sweep } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.15 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
  grey: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.2 },
  timber: { slot: 'foundation', graph: 'wood_plain', roughness: 0.93 },
};
const STEEL = rgb('705346'),
  STEEL_LIT = rgb('80604f'),
  STEEL_DARK = rgb('5a473f'),
  UNDER = rgb('4a3e39'),
  WEIGHT = rgb('77706a'),
  CAST = rgb('46413e'),
  PIER = rgb('bda98a'),
  PIER_CAP = rgb('8f8370'),
  PIER_FOOT = rgb('6b6458'),
  STONE = rgb('ada18b'),
  STONE_DARK = rgb('827a6b'),
  BEAM = rgb('c0b7a3'),
  TAR = rgb('5d5e60'),
  LINE = rgb('d9d8d2'),
  KERB = rgb('a39f95'),
  PALE = rgb('a9adac'),
  PLANK = rgb('8d8a83'),
  SLEEPER = rgb('86796a'),
  RAILS = rgb('8a5a3c'),
  PIPE = rgb('c9c7bb'),
  PIPE_2 = rgb('a39a78'),
  CABIN = rgb('dcdcd4'),
  CABIN_LOW = rgb('c28a4a'),
  GLASS = rgb('3b4348'),
  TILE = rgb('7c5c4c'),
  BALLAST = rgb('8d877c');

const ROAD = 18.7,
  RAIL = 10.8,
  PANEL = 8.3, // of the fixed spans
  SPAN = 8 * PANEL,
  LIFT = 25.6,
  GAP = 2.42, // between spans, on the piers
  WIDE = 4.25, // from the middle to the trusses
  LOW = 9,
  HIGH = 19.35,
  END = 184.85,
  JOIN = 206; // where the concrete of the road begins
const SPANS = [0, 1, 2, 3].map((i) => -END + i * (SPAN + GAP));
SPANS.push(END - SPAN);
const LIFT_X = -END + 4 * (SPAN + GAP),
  PIVOT = LIFT_X + LIFT;
const PIERS = [-END, ...[1, 2, 3, 4].map((i) => -END + i * (SPAN + GAP) - GAP / 2), PIVOT + GAP / 2, END];

/** The bend of the road at each end, from the map: [x, z] away from the river. The ends lean a few metres east to the streets the World draws. */
const NORTH = [[-JOIN, 1.6], [-228.1, 8.5], [-246.6, 14], [-257.1, 17.3], [-264.3, 19.5], [-272, 23], [-279.5, 27.3], [-286.5, 32.4], [-371.2, 105.8]];
const SOUTH = [[JOIN, 1], [229.4, 6], [256.6, 11.6]];
const walk = (points, count) => {
  const at = [0];
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const total = at.at(-1),
    spots = steps(0, total, total / count).map((s) => ({ s, x: lerp(points.map((p, i) => [at[i], p[0]]), s), z: lerp(points.map((p, i) => [at[i], p[1]]), s) }));
  return spots.map((p, i) => {
    const [a, b] = [spots[Math.max(0, i - 1)], spots[Math.min(spots.length - 1, i + 1)]],
      l = Math.hypot(b.x - a.x, b.z - a.z);
    return { ...p, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l, total };
  });
};
/** A point `u` to the right of a path, `y` above its road, `f` further along. */
const beside = (p, u, y, f = 0) => [p.x - p.dz * u + p.dx * f, p.y + y, p.z + p.dx * u + p.dz * f];
const along = (out, path, key, color, ring) => sweep(out, path.map((_, i) => i), (i) => ring.map(([u, y]) => beside(path[i], u, y)), Array(ring.length).fill([key, color]), [key, color]);
const rect = (u0, u1, y0, y1) => [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
/** An upright block square to a path, tapering from the bottom to the top. */
const block = (out, p, u, y0, y1, a, b, color, bottom = true) => solid(out, 'concrete', [[y0, a], [y1, b]].map(([y, [f, w]]) => [[-f, -w], [f, -w], [f, w], [-f, w]].map(([df, du]) => beside(p, u + du, y, df))), color, { bottom });

const railZ = (x) => (x < -END ? 1.9 * lerp([[-293, 0], [-END, 1]], x) : 1.9 * lerp([[END, 1], [223, 0]], x));
const railY = (x) => lerp([[-505, 7.2], [-293, RAIL], [223, RAIL]], x);

function pier(out, x, detail) {
  const n = [1, 2, 4, 8][detail];
  const ring = (y, r, nose) => {
    const pts = [];
    for (const s of [1, -1]) for (let i = 0; i <= n; i++) {
      const t = (Math.PI * i) / n;
      pts.push([x + s * r * Math.cos(t), y, s * (nose - r + r * Math.sin(t))]);
    }
    return pts;
  };
  if (detail === 0) return solid(out, 'concrete', [plate(x, -6, 0, 2.2, 6), plate(x, 7.3, 0, 2, 5.8)], PIER);
  solid(out, 'concrete', [ring(-8, 2.75, 7), ring(0.9, 2.75, 7), ring(1.15, 2.35, 6.6)], PIER_FOOT, { bottom: true });
  solid(out, 'concrete', [ring(1, 2.3, 6.55), ring(6.35, 1.95, 6.2)], PIER, { top: false });
  solid(out, 'concrete', detail === 1 ? [ring(6.3, 2.2, 6.45), ring(7.3, 2.2, 6.45)] : [ring(6.3, 2.2, 6.45), ring(7.2, 2.2, 6.45), ring(7.32, 2.05, 6.3)], PIER_CAP, { bottom: true });
  if (detail > 1) for (const q of [-1, 1]) for (const c of Math.abs(x) > END - 1 ? [0] : [-GAP / 2, GAP / 2]) solid(out, 'steel', [plate(x + c, 7.3, q * WIDE, 0.5, 0.6), plate(x + c, 8.5, q * WIDE, 0.28, 0.4)], STEEL_DARK);
}

const slant = (out, a, b, w, h, color, detail, ends = false) => beam(out, 'steel', a, b, w, h, color, { sides: detail === 0 ? 2 : detail === 1 ? 3 : 4, ends });

/** One side of a fixed span: eight panels with the slants falling to the middle. */
function truss(out, x0, z, detail) {
  const X = (i) => x0 + i * PANEL;
  if (detail === 0) {

    slant(out, [X(1), HIGH, z], [X(7), HIGH, z], 0.8, 0.9, STEEL_LIT, 1);
    for (const [a, b] of [[0, 1], [8, 7], [2, 1], [6, 7], [4, 2.5], [4, 5.5]]) slant(out, [X(a), LOW, z], [X(b), HIGH, z], 0.6, 1.05, STEEL, 0);
    return;
  }
  abox(out, 'steel', [x0, 8.45, z - 0.34], [X(8), 9.55, z + 0.34], STEEL);
  abox(out, 'steel', [X(1) - 0.2, 18.95, z - 0.38], [X(7) + 0.2, 19.78, z + 0.38], STEEL_LIT);
  for (const [a, b] of [[0, 1], [8, 7]]) slant(out, [X(a), LOW + 0.2, z], [X(b), HIGH - 0.05, z], 0.66, 0.72, STEEL_LIT, detail, true);
  for (let i = 1; i < 8; i++) {
    if (detail === 1 && i % 2 === 1) continue;
    abox(out, 'steel', [X(i) - 0.22, 9.4, z - 0.25], [X(i) + 0.22, 19, z + 0.25], STEEL_DARK, { bottom: false });
  }
  for (const i of [1, 2, 3]) for (const [a, b] of [[i, i + 1], [8 - i, 7 - i]]) slant(out, [X(a), HIGH - 0.3, z], [X(b), LOW + 0.3, z], detail === 1 ? 0.5 : 0.44, detail === 1 ? 0.6 : 0.46, STEEL, detail);
  if (detail === 3) for (let i = 1; i < 8; i++) for (const s of [-1, 1]) {
    // Gussets at the nodes.
    abox(out, 'steel', [X(i) - 0.65, 9.45, z + s * 0.3 - 0.02], [X(i) + 0.65, 10.2, z + s * 0.3 + 0.02], STEEL);
    abox(out, 'steel', [X(i) - 0.65, 18.35, z + s * 0.3 - 0.02], [X(i) + 0.65, 19, z + s * 0.3 + 0.02], STEEL);
  }
}

/** Beams under both decks and the sway frame between the trusses at one station. */
function frame(out, x, detail, posts) {
  if (posts) for (const q of [-1, 1]) abox(out, 'steel', [x - 0.24, 9.4, q * WIDE - 0.3], [x + 0.24, 18.35, q * WIDE + 0.3], STEEL_DARK);
  if (detail < 2) return;
  abox(out, 'steel', [x - 0.16, 8.75, -WIDE + 0.3], [x + 0.16, 9.75, WIDE - 0.3], UNDER);
  abox(out, 'steel', [x - 0.16, 17.35, -WIDE + 0.2], [x + 0.16, 18.1, WIDE - 0.2], UNDER);
  const w = 0.17,
    o = { sides: detail === 3 ? 4 : 3 };
  beam(out, 'steel', [x, 15.9, -2], [x, 15.9, 2], w, w, STEEL_DARK, o);
  for (const q of [-1, 1]) {
    beam(out, 'steel', [x, 14.2, q * WIDE], [x, 17.5, q * 0.2], w, w, STEEL_DARK, o);
    if (detail === 3) beam(out, 'steel', [x, 15.9, q * 2], [x, 17.4, q * 3.9], w * 0.9, w * 0.9, STEEL_DARK, o);
  }
}

/** A railing of crossed flats between two points. */
function lattice(out, a, b, detail, key = 'steel', color = STEEL) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]),
    n = Math.max(1, Math.round(L / 2.1)),
    at = (t, y) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + y, a[2] + (b[2] - a[2]) * t];
  if (detail < 2) return;
  for (const [y, h] of [[1.2, 0.09], [0.12, 0.07]]) beam(out, key, at(0, y), at(1, y), 0.08, h, color, { ends: true });
  for (let i = 0; i <= n; i++) beam(out, key, at(i / n, -0.05), at(i / n, 1.2), 0.08, 0.09, color, { sides: 3 });
  const m = detail === 3 ? n * 4 : n;
  for (let i = 0; i < m; i++) for (const s of [0, 1]) beam(out, key, at((i + s) / m, 0.14), at((i + 1 - s) / m, 1.17), 0.03, detail === 3 ? 0.05 : 0.07, color, { sides: 2 });
}

function lamp(out, x, z, y, inward, detail) {
  if (detail < 2) return;
  beam(out, 'grey', [x, y, z], [x, y + 8, z], 0.13, 0.13, PALE, { sides: detail === 3 ? 4 : 3 });
  beam(out, 'grey', [x, y + 7.95, z], [x, y + 8.4, z + inward * 1.5], 0.08, 0.08, PALE, { sides: 3 });
  abox(out, 'grey', [x - 0.12, y + 8.33, z + inward * 1.75 - 0.32], [x + 0.12, y + 8.46, z + inward * 1.75 + 0.32], PALE);
}

function trusses(out, detail) {
  for (const x0 of SPANS) {
    for (const q of [-1, 1]) truss(out, x0, q * WIDE, detail);
    if (detail) for (let i = 0; i <= 8; i++) if (detail > 1 || i % 8 === 0) frame(out, x0 + i * PANEL, detail, i % 8 === 0);
    if (detail > 1) for (let i = 0; i < 8; i++) for (const s of [-1, 1]) if (detail === 3 || (i % 2 === 0) === s > 0) beam(out, 'steel', [x0 + i * PANEL, 8.65, -s * WIDE], [x0 + (i + 1) * PANEL, 8.65, s * WIDE], 0.22, 0.12, STEEL_DARK, { sides: 3 });
  }
}

function bascule(out, detail) {
  const step = LIFT / 4,
    X = (i) => PIVOT - i * step,
    top = 17.9;
  for (const q of [-1, 1]) {
    const z = q * WIDE;
    slant(out, [X(0), LOW, z], [X(4), LOW, z], 0.68, 1.1, STEEL, Math.max(1, detail));
    slant(out, [X(1) + 0.3, top, z], [X(4), top, z], 0.7, 0.7, STEEL_LIT, Math.max(1, detail));
    for (const [a, b] of [[0, 1], [2, 1], [2, 3], [4, 3]]) slant(out, [X(a), LOW + 0.2, z], [X(b), top, z], 0.5, detail ? 0.6 : 0.9, STEEL, detail);
    if (detail > 0) for (const i of detail === 1 ? [2, 4] : [1, 2, 3, 4]) abox(out, 'steel', [X(i) - 0.2, 9.4, z - 0.24], [X(i) + 0.2, 17.7, z + 0.24], STEEL_DARK, { bottom: false });
    // Counterweight beside the first panel of the next span, the quadrant over the pier and the struts.
    const [z0, z1] = [q * 4.75, q * 6.35].sort((a, b) => a - b),
      zm = q * 5.1;
    abox(out, 'concrete', [PIVOT + 2.3, 13.2, z0], [PIVOT + 9.2, 17.9, z1], WEIGHT);
    if (detail === 0) continue;
    solid(out, 'steel', [zm - 0.45, zm + 0.45].map((v) => [[PIVOT - 0.9, 14.2, v], [PIVOT + 2.6, 13.6, v], [PIVOT + 2.9, 17.8, v], [PIVOT + 1.2, 18, v], [PIVOT - 0.7, 16.6, v]]), CAST, { bottom: true });
    slant(out, [PIVOT + 0.4, 14.2, zm], [X(1) + 1.6, 9.9, z], 0.5, 0.7, CAST, detail);
    slant(out, [PIVOT + 1.2, 9.5, zm], [PIVOT + 1.2, 14, zm], 0.5, 0.7, CAST, detail);
    slant(out, [PIVOT + 13.2, 21.5, zm], [X(1) + 0.4, 18.1, zm], 0.4, 0.62, STEEL_DARK, detail, true);
    slant(out, [PIVOT + 1.6, 20.6, zm], [X(1) + 0.2, 17.9, zm], 0.36, 0.6, STEEL_DARK, detail, true);
    slant(out, [PIVOT + 1.7, 20.6, zm], [PIVOT + 6.4, 18, zm], 0.36, 0.6, STEEL_DARK, detail, true);
    slant(out, [PIVOT + 1.6, 20.4, zm], [PIVOT + 1.6, 17.6, zm], 0.36, 0.5, STEEL_DARK, detail, true);
    if (detail < 2) continue;
    abox(out, 'steel', [PIVOT + 2.2, 14.6, z0 - 0.03], [PIVOT + 9.3, 14.85, z1 + 0.03], STEEL_DARK);
    // Gears at the head of the strut.
    for (const [cx, cy, r] of [[PIVOT + 13.6, 21.6, 0.85], [PIVOT + 13.9, 20.1, 0.55]]) {
      const n = detail === 3 ? 14 : 8;
      for (let i = 0; i < n; i++) {
        const [a, b] = [i, i + 1].map((k) => (2 * Math.PI * k) / n);
        beam(out, 'steel', [cx + r * Math.cos(a), cy + r * Math.sin(a), zm], [cx + r * Math.cos(b), cy + r * Math.sin(b), zm], 0.28, 0.16, CAST, { sides: 4 });
      }
      for (const a of [0.4, 0.4 + Math.PI / 2]) beam(out, 'steel', [cx - r * Math.cos(a), cy - r * Math.sin(a), zm], [cx + r * Math.cos(a), cy + r * Math.sin(a), zm], 0.12, 0.14, CAST);
    }
    abox(out, 'steel', [PIVOT + 12.3, 18.4, zm - 0.5], [PIVOT + 15.2, 19.5, zm + 0.5], CAST);
  }
  if (detail > 1) for (const i of [1, 2, 3, 4]) {
    abox(out, 'steel', [X(i) - 0.16, 8.75, -WIDE + 0.3], [X(i) + 0.16, 9.75, WIDE - 0.3], UNDER);
    abox(out, 'steel', [X(i) - 0.16, 17.1, -WIDE + 0.2], [X(i) + 0.16, 18, WIDE - 0.2], UNDER);
  }
  // The cabin of the operator on brackets west of the road.
  const x0 = PIVOT + 11.4,
    x1 = x0 + 4.4,
    [z0, z1] = [5.4, 9];
  if (detail === 0) return abox(out, 'grey', [x0, 19.4, z0], [x1, 23.3, z1], CABIN);
  abox(out, 'grey', [x0, 19.4, z0], [x1, 20.6, z1], CABIN_LOW);
  abox(out, 'grey', [x0, 20.6, z0], [x1, 22.7, z1], CABIN);
  solid(out, 'grey', [plate((x0 + x1) / 2, 22.65, (z0 + z1) / 2, 2.8, 2.4), plate((x0 + x1) / 2, 22.8, (z0 + z1) / 2, 2.8, 2.4), plate((x0 + x1) / 2, 23.9, (z0 + z1) / 2, 0.9, 0.2)], TILE, { bottom: true });
  abox(out, 'steel', [x0 - 0.5, 19.15, WIDE], [x1 + 0.5, 19.42, z1 + 0.5], STEEL_DARK);
  for (const x of [x0 + 0.4, x1 - 0.4]) slant(out, [x, 15, WIDE], [x, 19.2, z1 - 0.2], 0.25, 0.25, STEEL_DARK, detail);
  if (detail < 2) return;
  for (const [a, b] of [[x0 + 0.35, x0 + 1.95], [x0 + 2.45, x0 + 4.05]]) for (const z of [z0, z1]) abox(out, 'grey', [a, 21, z - 0.04], [b, 22.2, z + 0.04], GLASS);
  for (const [a, b] of [[z0 + 0.4, z0 + 1.6], [z0 + 2, z0 + 3.2]]) for (const x of [x0, x1]) abox(out, 'grey', [x - 0.04, 21, a], [x + 0.04, 22.2, b], GLASS);
  beam(out, 'grey', [x0 - 0.7, 18, 5.2], [x0 - 0.7, 27, 5.2], 0.18, 0.18, CAST);
  for (const q of [-1, 1]) solid(out, 'grey', [plate(x0 - 0.7 + q * 0.5, 24.8, 5.2, 0.2, 0.25), plate(x0 - 0.7 + q * 0.5, 25.4, 5.2, 0.42, 0.4), plate(x0 - 0.7 + q * 0.5, 26.2, 5.2, 0.25, 0.25)], CAST, { bottom: true });
}

function decks(out, detail) {
  // Road on top of the trusses.
  abox(out, 'road', [-JOIN, ROAD - 0.35, -3.85], [JOIN, ROAD, 3.85], TAR);
  if (detail === 0) {
    abox(out, 'steel', [-END - 1, 8.6, -4.6], [END + 1, 9.9, 4.6], STEEL);
    return abox(out, 'timber', [-END - 1, 9.95, -6.6], [END + 1, RAIL - 0.3, 6.6], PLANK);
  }
  for (const q of [-1, 1]) {
    abox(out, 'steel', [-JOIN, ROAD - 0.95, q * 3.82 - 0.09], [JOIN, ROAD + 0.12, q * 3.82 + 0.09], STEEL_DARK);
    if (detail > 2) for (const z of [1.25, 2.6]) abox(out, 'steel', [-JOIN, ROAD - 0.85, q * z - 0.12], [JOIN, ROAD - 0.34, q * z + 0.12], UNDER);
    // Footway on brackets, with grey railings.
    const [z0, z1] = [q * 4.75, q * 6.6].sort((a, b) => a - b);
    abox(out, 'timber', [-END - 1.5, RAIL - 0.55, z0], [END + 1.5, RAIL - 0.42, z1], PLANK);
    abox(out, 'grey', [-END - 1.5, RAIL - 0.72, q * 6.66 - 0.06], [END + 1.5, RAIL - 0.36, q * 6.66 + 0.06], PALE);
    for (const [z, on] of [[6.62, true], [4.8, detail === 3]]) {
      if (!on) continue;
      for (const y of [0.72, 0.2]) if (detail > 1 || y > 0.5) beam(out, 'grey', [-END - 1.5, RAIL + y, q * z], [END + 1.5, RAIL + y, q * z], detail === 1 ? 0.16 : 0.07, detail === 1 ? 0.16 : 0.07, PALE, { sides: 4, ends: true });
      const n = [0, 22, 60, 178][detail];
      for (let i = 0; i <= n; i++) beam(out, 'grey', [-END - 1.5 + (i * (2 * END + 3)) / n, RAIL - 0.42, q * z], [-END - 1.5 + (i * (2 * END + 3)) / n, RAIL + 0.72, q * z], detail === 1 ? 0.12 : 0.06, detail === 1 ? 0.2 : 0.06, PALE, { sides: detail === 1 ? 2 : 3 });
    }
    if (detail > 1) {
      const n = detail === 3 ? 88 : 44;
      for (let i = 0; i <= n; i++) {
        const x = -END + (i * 2 * END) / n;
        beam(out, 'steel', [x, 8.7, q * 4.5], [x, RAIL - 0.6, q * 6.5], 0.13, 0.13, STEEL_DARK, { sides: 3 });
        if (detail === 3) abox(out, 'steel', [x - 0.07, RAIL - 0.78, z0], [x + 0.07, RAIL - 0.55, z1], STEEL_DARK);
      }
    }
  }
  // Railway in the western half of the lower deck, water mains in the eastern.
  const T = 1.9,
    x1 = END + 1;
  if (detail < 3) abox(out, 'timber', [-x1, RAIL - 0.42, T - 1.2], [x1, RAIL - 0.17, T + 1.2], SLEEPER);
  else for (let x = -x1 + 0.4; x < x1; x += 0.75) abox(out, 'timber', [x - 0.13, RAIL - 0.42, T - 1.25], [x + 0.13, RAIL - 0.17, T + 1.25], SLEEPER);
  for (const z of detail === 1 ? [0] : [T - 0.95, T + 0.95, -1, -2.6]) abox(out, 'steel', [-x1, 9.55, z - (detail === 1 ? 3.6 : 0.16)], [x1, RAIL - 0.42, z + (detail === 1 ? 3.6 : 0.16)], UNDER);
  if (detail > 1) {
    for (const z of [T - 0.75, T + 0.75, ...(detail === 3 ? [T - 0.45, T + 0.45] : [])]) abox(out, 'grey', [-x1, RAIL - 0.18, z - 0.04], [x1, RAIL, z + 0.04], RAILS);
    rope(out, 'grey', [[-x1, RAIL + 0.15, -1.35], [x1, RAIL + 0.15, -1.35]], 0.34, detail === 3 ? 8 : 5, PIPE_2);
    rope(out, 'grey', [[-x1, RAIL + 0.15, -2.45], [x1, RAIL + 0.15, -2.45]], 0.36, detail === 3 ? 8 : 5, PIPE);
  }
  // Railings where no truss stands beside the road, refuges on the piers, lamps.
  const breaks = [-JOIN, ...SPANS.flatMap((x) => [x + PANEL, x + 7 * PANEL]), JOIN];
  for (let i = 0; i < breaks.length; i += 2) for (const q of [-1, 1]) {
    lattice(out, [breaks[i], ROAD, q * 3.95], [breaks[i + 1], ROAD, q * 3.95], detail);
    if (detail === 1) abox(out, 'steel', [breaks[i], ROAD + 1, q * 3.95 - 0.08], [breaks[i + 1], ROAD + 1.25, q * 3.95 + 0.08], STEEL);
  }
  if (detail > 1) for (const x of PIERS.slice(1, -2)) for (const q of [-1, 1]) {
    const [z0, z1] = [q * 3.9, q * 5.1].sort((a, b) => a - b);
    abox(out, 'concrete', [x - 1.5, ROAD - 0.35, z0], [x + 1.5, ROAD + 0.02, z1], BEAM);
    lattice(out, [x - 1.4, ROAD, q * 5], [x + 1.4, ROAD, q * 5], detail);
  }
  for (let i = 0; i < 12; i++) lamp(out, -END + 14 + i * 31, i % 2 ? 4 : -4, ROAD, i % 2 ? -1 : 1, detail);
  if (detail === 3) {
    for (let x = -JOIN + 2; x < JOIN - 4; x += 9) fan(out, 'road', [[x, ROAD + 0.012, 0.06], [x + 3, ROAD + 0.012, 0.06], [x + 3, ROAD + 0.012, -0.06], [x, ROAD + 0.012, -0.06]], LINE);
    for (const q of [-1, 1]) abox(out, 'concrete', [-JOIN, ROAD - 0.02, q * 3.6 - 0.15], [JOIN, ROAD + 0.16, q * 3.6 + 0.15], KERB);
  }
}

/** The shallow trusses under the road between the last pier and the concrete. */
function shallow(out, s, detail) {
  const [a, b] = [s * (END + 0.4), s * (JOIN - 0.4)],
    n = [2, 3, 6, 6][detail],
    X = (i) => a + ((b - a) * i) / n,
    [y0, y1] = [13.9, 17.75];
  for (const q of [-1, 1]) {
    const z = q * 3.5;
    for (const [y, h] of [[y0, 0.45], [y1, 0.45]]) slant(out, [a, y, z], [b, y, z], 0.45, h, STEEL, Math.max(1, detail), detail > 0);
    for (let i = 0; i < n; i++) slant(out, [X(i), i % 2 ? y0 : y1, z], [X(i + 1), i % 2 ? y1 : y0, z], 0.3, detail > 1 ? 0.34 : 0.6, STEEL, detail);
    if (detail > 1) for (let i = 0; i <= n; i++) slant(out, [X(i), y0, z], [X(i), y1, z], 0.28, 0.28, STEEL_DARK, detail === 3 ? 3 : 1);
  }
  if (detail > 1) for (let i = 0; i <= n; i++) {
    beam(out, 'steel', [X(i), y0, -3.5], [X(i), y1, 3.5], 0.16, 0.16, STEEL_DARK, { sides: 3 });
    beam(out, 'steel', [X(i), y0, 3.5], [X(i), y1, -3.5], 0.15, 0.15, STEEL_DARK, { sides: 3 });
  }
}

/** The bent viaducts of the road: girders and panelled parapets on tall portals. */
function roadway(out, points, spans, height, floor, detail) {
  const every = detail === 0 ? 2 : 1,
    bents = walk(points, spans).map((p) => ({ ...p, y: height(p.s / p.total) })),
    path = bents.filter((_, i) => i % every === 0 || i === bents.length - 1);
  if (detail === 0) sweep(out, bents, (p) => rect(-3.95, 3.95, -1.95, 0.4).map(([u, y]) => beside(p, u, y)), [['concrete', STONE], ['concrete', STONE], ['road', TAR], ['concrete', STONE]], ['concrete', STONE]);
  else {
    along(out, path, 'road', TAR, rect(-3.5, 3.5, -0.5, 0));
    along(out, path, 'concrete', BEAM, rect(-3.45, 3.45, -1.95, -0.7));
    if (detail > 1) along(out, path, 'concrete', STONE, rect(-3.9, 3.9, -0.95, -0.45));
    for (const q of [-1, 1]) {
      along(out, path, 'concrete', STONE, rect(q * 3.78 - 0.14, q * 3.78 + 0.14, detail > 1 ? -0.6 : -0.95, 0.95));
      if (detail > 1) along(out, path, 'concrete', STONE_DARK, rect(q * 3.78 - 0.19, q * 3.78 + 0.19, 0.93, 1.08));
    }
  }
  path.forEach((p, i) => {
    const deep = detail > 1;
    if (i === path.length - 1) return block(out, p, 0, floor - p.y, -0.6, [0.8, 3.8], [0.8, 3.8], STONE, deep);
    if (detail === 0) return i ? block(out, p, 0, floor - p.y, -1.9, [0.7, 2.9], [0.5, 3.4], STONE, deep) : undefined;
    for (const q of [-1, 1]) block(out, p, q * 2.85, floor - p.y, -2.9, [0.85, 0.85], [0.52, 0.72], STONE, deep);
    block(out, p, 0, -3, -1.93, [0.52, 3.57], [0.56, 3.62], STONE);
    if (detail < 2) return;
    block(out, p, 0, -2.55, -1.92, [0.68, 3.75], [0.68, 3.75], BEAM);
    for (const q of [-1, 1]) {
      block(out, p, q * 3.83, -2.4, 1.18, [0.42, 0.2], [0.42, 0.2], STONE);
      // Haunches that round the head of the opening.
      const n = detail === 3 ? 5 : 2;
      for (let k = 0; k < n; k++) {
        const [t0, t1] = [k / n, (k + 1) / n].map((t) => (t * Math.PI) / 2),
          at = (t) => [q * 2.15 * Math.cos(t), -4.6 + 1.5 * Math.sin(t)],
          [a, b] = [at(t0), at(t1)];
        for (const f of [-0.5, 0.5]) {
          const pts = [beside(p, a[0], a[1], f), beside(p, b[0], b[1], f), beside(p, b[0], -2.95, f), beside(p, a[0], -2.95, f)];
          fan(out, 'concrete', q * f > 0 ? pts : [...pts].reverse(), STONE);
        }
        const under = [beside(p, a[0], a[1], -0.5), beside(p, a[0], a[1], 0.5), beside(p, b[0], b[1], 0.5), beside(p, b[0], b[1], -0.5)];
        fan(out, 'concrete', q > 0 ? under : [...under].reverse(), STONE_DARK);
      }
    }
  });
  if (detail < 3) return;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    for (const q of [-1, 1]) for (let k = 0; k < 4; k++) {
      const [t0, t1] = [0.06 + k * 0.225, 0.06 + k * 0.225 + 0.18],
        at = (t, y) => [0, 1, 2].map((m) => beside(a, q * 3.93, y)[m] * (1 - t) + beside(b, q * 3.93, y)[m] * t),
        pts = [at(t0, 0.1), at(t1, 0.1), at(t1, 0.75), at(t0, 0.75)];
      fan(out, 'concrete', q > 0 ? pts : [...pts].reverse(), STONE_DARK);
    }
  }
  if (path.length > 5) for (let i = 2; i < path.length; i += 3) lamp(out, path[i].x, path[i].z, path[i].y, 0, detail);
}

/** The straight viaducts of the railway. */
function railway(out, detail) {
  const box = (x0, x1, u, y0, y1, color, key = 'concrete') => {
    const [a, b] = [railY(x0), railY(x1)];
    solid(out, key, [[x0, a], [x1, b]].map(([x, y]) => [[x, y + y0, -u], [x, y + y1, -u], [x, y + y1, u], [x, y + y0, u]]), color, { bottom: true });
  };
  const wall = (x, half, u, floor, color = STONE) => abox(out, 'concrete', [x - half, floor, -u], [x + half, railY(x) - 1, u], color, { bottom: detail > 1 });
  const strip = (x0, x1, count, depth, half, u, floor, detailStep) => {
    const n = Math.max(1, Math.round(count / detailStep)),
      w = (x1 - x0) / n;
    box(x0, x1, 4.1, -depth, -0.35, BEAM);
    for (let i = 0; i < n; i++) wall(x0 + i * w + (i === 0 ? half : 0), half, u, floor);
  };
  const rare = detail === 0 ? 5 : detail === 1 ? 2 : 1;
  strip(-292, -END - 0.5, 8, 1.75, 0.75, 3.4, -1, rare);
  strip(-505, -353, 20, 1.3, 0.4, 3.9, -1, rare);
  strip(END + 1.5, 223, 3, 1.75, 0.9, 4.05, 1, detail === 0 ? 3 : 1);
  wall(222, 1, 4.1, 0);
  // Four arches, the southernmost over Kent Street.
  const n = [2, 4, 8, 14][detail];
  for (let k = 0; k < 4; k++) {
    const [x0, x1] = [-353 + k * 15.25, -353 + (k + 1) * 15.25],
      mid = (x0 + x1) / 2,
      r = 6.75,
      deckY = railY(mid),
      spring = deckY - 4.6,
      at = (i) => [mid - r * Math.cos((Math.PI * i) / n), spring + 3.35 * Math.sin((Math.PI * i) / n)];
    for (let i = 0; i < n; i++) {
      const [a, b] = [at(i), at(i + 1)];
      quad4(out, 'concrete', [a[0], a[1], 4.1], [b[0], b[1], 4.1], [b[0], deckY - 0.3, 4.1], [a[0], deckY - 0.3, 4.1], STONE);
      quad4(out, 'concrete', [b[0], b[1], -4.1], [a[0], a[1], -4.1], [a[0], deckY - 0.3, -4.1], [b[0], deckY - 0.3, -4.1], STONE);
      quad4(out, 'concrete', [a[0], a[1], -4.1], [b[0], b[1], -4.1], [b[0], b[1], 4.1], [a[0], a[1], 4.1], BEAM);
    }
    for (const x of k === 3 ? [x0, x1] : [x0]) abox(out, 'concrete', [x - 0.875, -1, -4.1], [x + 0.875, deckY - 0.3, 4.1], STONE);
    if (detail > 1) for (const x of k === 3 ? [x0, x1] : [x0]) {
      abox(out, 'concrete', [x - 0.5, -1, -4.35], [x + 0.5, deckY + 1.05, 4.35], STONE);
      abox(out, 'concrete', [x - 1.2, -1, -4.6], [x + 1.2, 6.4, 4.6], STONE_DARK);
    }
  }
  box(-353, -292, 4.1, -0.5, -0.35, STONE);
  for (const q of [-1, 1]) {
    const parapet = (x0, x1, y1) => solid(out, 'concrete', [x0, x1].map((x) => rect(q * 3.95 - 0.16, q * 3.95 + 0.16, railY(x) - 0.6, railY(x) + y1).map(([z, y]) => [x, y, z])), STONE_DARK, { bottom: true });
    if (detail > 0) parapet(-353, -292, 0.95);
    if (detail > 1) for (const [a, b] of [[-505, -353], [-292, -END - 0.5], [END + 1.5, 223]]) parapet(a, b, 0.25);
  }
  if (detail === 0) return;
  for (const [a, b] of [[-505, -293], [-293, -END - 1], [END + 1, 223]]) {
    const stations = steps(a, b, detail === 3 ? 18 : 40),
      ring = (u0, u1, y0, y1) => (x) => rect(u0, u1, y0, y1).map(([u, y]) => [x, railY(x) + y, railZ(x) + u]);
    box(a, b, 3.5, -0.5, -0.2, BALLAST);
    if (detail > 1) for (const u of [-0.75, 0.75]) sweep(out, stations, ring(u - 0.05, u + 0.05, -0.22, 0), Array(4).fill(['grey', RAILS]), ['grey', RAILS]);
    if (detail === 3) for (let x = a + 0.5; x < b; x += 0.75) abox(out, 'timber', [x - 0.13, railY(x) - 0.3, railZ(x) - 1.25], [x + 0.13, railY(x) - 0.16, railZ(x) + 1.25], SLEEPER);
  }
}

function build(out, detail) {
  for (const x of PIERS) pier(out, x, detail);
  trusses(out, detail);
  bascule(out, detail);
  decks(out, detail);
  for (const s of [-1, 1]) shallow(out, s, detail);
  roadway(out, NORTH, 14, (t) => lerp([[0, ROAD], [0.1, ROAD - 0.35], [1, 9.6]], t), 1, detail);
  roadway(out, SOUTH, 4, (t) => lerp([[0, ROAD], [1, 16.6]], t), 3, detail);
  railway(out, detail);
}
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['concrete', 'timber', 'road', 'steel', 'grey'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
