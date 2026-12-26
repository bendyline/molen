/**
 * Makatote Viaduct on the North Island Main Trunk, New Zealand (Peter Seton Hay, J. & A. Anderson, 1905-1908): red
 * steel trusses and plate girders on five braced trestle towers over a wooded gorge, with concrete piers at both ends.
 *
 * Frame: origin in the middle of the mapped viaduct, +X north along the track, +Z east; Y = 0 lies 79 m below the
 * rails, the published height over the river. Published: 262 m long, ten spans, the five trusses 30.5 m each. The
 * girders and the tops of the towers share the rest, 10.95 m each. The batter of the legs and the height of a storey
 * come from one photograph. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, plate, post, rope, solid } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  timber: { slot: 'foundation', graph: 'wood_plain', roughness: 0.95 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
  grey: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7, metallic: 0.2 },
};
const RED = rgb('b5493a'),
  RED_LIT = rgb('c25645'),
  RED_DARK = rgb('953a2f'),
  UNDER = rgb('7a3129'),
  PIER = rgb('6d6a60'),
  PIER_DARK = rgb('53524b'),
  WHITE = rgb('cfccc2'),
  NEW = rgb('8d8c86'),
  CASING = rgb('a4623b'),
  TIMBER = rgb('4b423b'),
  PLANK = rgb('6a625a'),
  RAILS = rgb('6f625a'),
  MAST = rgb('77787a'),
  WIRE = rgb('3c3d3f');

const RAIL = 79,
  TOP = 78.05, // of the girders
  SEAT = 76.2, // of the girders and the heads of the legs
  HIGH = 77.45, // chords of the trusses
  LOW = 73.75,
  HALF = 1.5, // from the middle to girders, trusses and heads of the legs
  BATTER = 1 / 6,
  STOREY = 9.8,
  BAY = 10.95,
  TRUSS = 30.5,
  SOUTH = -127.4,
  NORTH = SOUTH + 7 * BAY + 5 * TRUSS + 3 * BAY;
/** The towers: first leg, depth of the feet below the heads of the legs, depth of the concrete. */
const TOWERS = [[0, 18, 50], [1, 47, 23], [2, 64.7, 5], [3, 49, 17], [4, 29.4, 40]].map(([i, deep, floor]) => ({ x: SOUTH + 3 * BAY + i * (BAY + TRUSS), deep, floor }));
const PIER_9 = SOUTH + 8 * BAY + 5 * TRUSS;
const MASTS = [-104.5, -79, -57, -39, -16, 2, 25, 44, 67, 87, 111, 131];
const reach = (y) => HALF + (SEAT - y) * BATTER;

/** A plate girder on both sides of the track; `slope` lowers its ends beside a truss. */
function girder(out, x0, x1, slope, detail) {
  const [a, b] = slope,
    ring = (z) => [[x0, SEAT, z], [x1, SEAT, z], [x1, b ? TOP - 0.75 : TOP, z], ...(b ? [[x1 - 2.2, TOP, z]] : []), ...(a ? [[x0 + 2.2, TOP, z]] : []), [x0, a ? TOP - 0.75 : TOP, z]];
  if (detail === 0) return abox(out, 'steel', [x0, SEAT, -HALF - 0.2], [x1, TOP, HALF + 0.2], RED);
  for (const q of [-1, 1]) {
    const t = detail === 3 ? 0.05 : 0.17,
      z = q * HALF;
    solid(out, 'steel', [ring(z - t), ring(z + t)], RED, { bottom: true });
    if (detail < 2) continue;
    abox(out, 'steel', [x0, SEAT - 0.03, z - 0.24], [x1, SEAT + 0.06, z + 0.24], RED_LIT);
    abox(out, 'steel', [x0 + (a ? 2.2 : 0), TOP - 0.04, z - 0.24], [x1 - (b ? 2.2 : 0), TOP + 0.05, z + 0.24], RED_LIT);
    for (const [on, u, v] of [[a, x0, x0 + 2.2], [b, x1, x1 - 2.2]]) if (on) beam(out, 'steel', [u, TOP - 0.75, z], [v, TOP, z], 0.48, 0.09, RED_LIT, { ends: true });
    if (detail === 3) for (let i = 0; i <= 10; i++) {
      const x = Math.min(x1 - 0.05, Math.max(x0 + 0.05, x0 + (i * (x1 - x0)) / 10)),
        low = (a && i < 2) || (b && i > 8);
      abox(out, 'steel', [x - 0.04, SEAT + 0.05, z - 0.18], [x + 0.04, low ? TOP - 0.75 + (i % 10 ? 0.35 : 0) : TOP - 0.03, z + 0.18], RED);
    }
  }
  if (detail > 1) for (let i = 0; i < 4; i++) {
    const [u, v] = [x0 + (i * (x1 - x0)) / 4, x0 + ((i + 1) * (x1 - x0)) / 4];
    beam(out, 'steel', [i % 2 ? u : v, SEAT + 0.15, -HALF], [i % 2 ? v : u, SEAT + 0.15, HALF], 0.14, 0.1, UNDER, { sides: 3 });
    beam(out, 'steel', [u + 0.1, SEAT + 0.2, -HALF], [u + 0.1, TOP - 0.2, HALF], 0.1, 0.1, UNDER, { sides: 3 });
  }
}

/** A deck truss of eight panels: slants fall to the middle, the lower chord ends one panel short. */
function truss(out, x0, detail) {
  const p = TRUSS / 8,
    X = (i) => x0 + i * p,
    thin = { sides: detail === 0 ? 2 : detail === 1 ? 3 : 4 };
  for (const q of [-1, 1]) {
    const z = q * HALF;
    if (detail === 0) {
      beam(out, 'steel', [x0, HIGH, z], [X(8), HIGH, z], 0.5, 0.7, RED_LIT, { sides: 3 });
      beam(out, 'steel', [X(1), LOW, z], [X(7), LOW, z], 0.5, 0.6, RED_LIT, { sides: 3 });
      for (const [a, b] of [[0, 1], [2, 3], [6, 5], [8, 7]]) beam(out, 'steel', [X(a), HIGH, z], [X(b), LOW, z], 0.4, 0.8, RED, thin);
      continue;
    }
    abox(out, 'steel', [x0, HIGH - 0.22, z - 0.24], [X(8), HIGH + 0.22, z + 0.24], RED_LIT);
    abox(out, 'steel', [X(1) - 0.25, LOW - 0.2, z - 0.22], [X(7) + 0.25, LOW + 0.2, z + 0.22], RED_LIT);
    for (const [a, b] of [[0, 1], [8, 7]]) beam(out, 'steel', [X(a), HIGH - 0.1, z], [X(b), LOW, z], 0.42, 0.42, RED, { ...thin, ends: detail > 1 });
    for (let i = 1; i < 8; i++) {
      if (detail === 1 && i % 2 === 0 && i !== 4) continue;
      if (detail < 3) abox(out, 'steel', [X(i) - 0.14, LOW + 0.18, z - 0.17], [X(i) + 0.14, HIGH - 0.2, z + 0.17], RED_DARK, { bottom: false });
      else {
        for (const s of [-1, 1]) abox(out, 'steel', [X(i) - 0.15, LOW + 0.18, z + s * 0.15 - 0.03], [X(i) + 0.15, HIGH - 0.2, z + s * 0.15 + 0.03], RED_DARK, { bottom: false });
        for (let k = 0; k < 6; k++) beam(out, 'steel', [X(i), LOW + 0.3 + k * 0.52, z - 0.15 * (k % 2 ? -1 : 1)], [X(i), LOW + 0.82 + k * 0.52, z + 0.15 * (k % 2 ? -1 : 1)], 0.1, 0.03, RED_DARK, { sides: 2 });
      }
    }
    for (const i of [1, 2, 3]) for (const [a, b] of [[i, i + 1], [8 - i, 7 - i]]) {
      if (detail === 3) for (const s of [-1, 1]) beam(out, 'steel', [X(a), HIGH - 0.2, z + s * 0.17], [X(b), LOW + 0.2, z + s * 0.17], 0.05, 0.26, RED);
      else beam(out, 'steel', [X(a), HIGH - 0.2, z], [X(b), LOW + 0.2, z], 0.26, 0.28, RED, thin);
    }
    if (detail === 3) for (let i = 1; i < 8; i++) for (const s of [-1, 1]) {
      abox(out, 'steel', [X(i) - 0.45, LOW + 0.1, z + s * 0.24 - 0.02], [X(i) + 0.45, LOW + 0.6, z + s * 0.24 + 0.02], RED);
      abox(out, 'steel', [X(i) - 0.45, HIGH - 0.6, z + s * 0.25 - 0.02], [X(i) + 0.45, HIGH - 0.1, z + s * 0.25 + 0.02], RED);
    }
  }
  if (detail < 2) return;
  for (let i = 1; i < 8; i++) {
    for (const y of [LOW, HIGH]) abox(out, 'steel', [X(i) - 0.08, y - 0.1, -HALF + 0.2], [X(i) + 0.08, y + 0.1, HALF - 0.2], UNDER);
    beam(out, 'steel', [X(i), LOW, -HALF], [X(i), HIGH, HALF], 0.1, 0.1, UNDER, { sides: 3 });
    if (detail === 3) beam(out, 'steel', [X(i), LOW, HALF], [X(i), HIGH, -HALF], 0.1, 0.1, UNDER, { sides: 3 });
    if (i < 7) beam(out, 'steel', [X(i), LOW, i % 2 ? -HALF : HALF], [X(i + 1), LOW, i % 2 ? HALF : -HALF], 0.12, 0.08, UNDER, { sides: 3 });
  }
  // The walkway for inspection between the trusses.
  if (detail === 3) {
    abox(out, 'timber', [X(1), LOW + 0.3, -0.4], [X(7), LOW + 0.36, 0.4], PLANK);
    for (const q of [-1, 1]) for (const y of [0.85, 1.35]) beam(out, 'grey', [X(1), LOW + y, q * 0.45], [X(7), LOW + y, q * 0.45], 0.05, 0.05, WHITE, { sides: 3 });
  }
}

/** A strut of a tower: a lattice girder up close, a solid one further off. */
function strut(out, a, b, detail) {
  if (detail < 2) return beam(out, 'steel', a, b, 0.4, detail ? 0.8 : 1.1, RED_LIT, { sides: detail ? 4 : 2 });
  const up = (p, y) => [p[0], p[1] + y, p[2]],
    n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / (detail === 3 ? 0.9 : 2.2))),
    at = (t, y) => up([0, 1, 2].map((m) => a[m] + (b[m] - a[m]) * t), y);
  for (const y of [-0.38, 0.38]) beam(out, 'steel', up(a, y), up(b, y), 0.34, 0.13, RED_LIT, { sides: 4 });
  for (let i = 0; i < n; i++) for (const s of [0, 1]) beam(out, 'steel', at((i + s) / n, -0.36), at((i + 1 - s) / n, 0.36), 0.05, detail === 3 ? 0.1 : 0.16, RED, { sides: 2 });
}

function tower(out, t, detail) {
  const { x, deep, floor } = t,
    X = [x, x + BAY],
    foot = SEAT - deep,
    at = (i, q, y) => [X[i], y, q * reach(y)],
    levels = [];
  for (let y = SEAT - STOREY; y > foot + 2.5; y -= STOREY) levels.push(y);
  for (const i of [0, 1]) for (const q of [-1, 1]) {
    if (detail < 3) beam(out, 'steel', at(i, q, SEAT), at(i, q, foot), 0.52, 0.56, RED, { sides: detail === 0 ? 3 : 4 });
    else {
      for (const s of [-1, 1]) beam(out, 'steel', [X[i] + s * 0.2, SEAT, q * HALF], [X[i] + s * 0.2, foot, q * reach(foot)], 0.12, 0.56, RED);
      const n = Math.round(deep / 1.45);
      for (let k = 0; k <= n; k++) {
        const y = SEAT - 0.4 - (k * (deep - 0.8)) / n;
        beam(out, 'steel', at(i, q, y + 0.24), at(i, q, y - 0.24), 0.34, 0.6, RED_LIT, { ends: true });
      }
    }
    // Feet on concrete.
    const z = q * reach(foot);
    const head = foot - (t === TOWERS[3] && i === 0 ? 2.72 : 0);
    if (detail > 0) solid(out, 'concrete', [plate(X[i], floor, z, 2.3, 2.3), plate(X[i], head, z, 1.35, 1.35)], PIER_DARK, { bottom: true });
    if (detail > 1) abox(out, 'steel', [X[i] - 0.6, foot - 0.02, z - 0.6], [X[i] + 0.6, foot + 0.16, z + 0.6], RED_DARK);
  }
  if (detail === 0) {
    for (const i of [0, 1]) for (const q of [-1, 1]) solid(out, 'concrete', [plate(X[i], floor, q * reach(foot), 2.3, 2.3), plate(X[i], foot, q * reach(foot), 1.4, 1.4)], PIER_DARK, { top: false });
    levels.splice(0, levels.length, ...levels.filter((_, k) => k % 2 === 0));
  }
  for (const y of levels) {
    for (const q of [-1, 1]) strut(out, at(0, q, y), at(1, q, y), detail);
    for (const i of [0, 1]) strut(out, at(i, -1, y), at(i, 1, y), detail);
    if (detail === 3) {
      beam(out, 'steel', [x + BAY / 2, y, -reach(y)], [x + BAY / 2, y, reach(y)], 0.16, 0.2, RED_DARK, { sides: 3 });
      for (const q of [-1, 1]) beam(out, 'steel', at(0, q, y), [x + BAY, y, -q * reach(y)], 0.07, 0.07, RED_DARK, { sides: 3 });
    }
  }
  if (detail === 0) return;
  // Crossed rods, in pairs on the long faces; a small strut halfway up the top storey across the track.
  const marks = [SEAT - 0.2, ...levels, foot + 0.3];
  for (let k = 1; k < marks.length; k++) {
    const [a, b] = [marks[k - 1], marks[k]],
      w = detail === 1 ? 0.16 : 0.09;
    if (detail === 1 && k > 2) break;
    for (const q of [-1, 1]) for (const s of [0, 1]) for (const d of detail === 3 ? [-0.14, 0.14] : [0]) beam(out, 'steel', [X[s], a - 0.3, q * reach(a) + d], [X[1 - s], b + 0.3, q * reach(b) + d], w, w, RED_DARK, { sides: detail === 1 ? 2 : 3 });
    if (detail > 1) for (const i of [0, 1]) for (const q of [-1, 1]) {
      const mid = (a + b) / 2;
      if (k > 1) beam(out, 'steel', at(i, q, a - 0.3), at(i, -q, b + 0.3), w, w * 1.6, RED_DARK, { sides: 3 });
      else for (const [u, v] of [[a, mid + 0.2], [mid - 0.2, b + 0.3]]) beam(out, 'steel', at(i, q, u), at(i, -q, v), w, w * 1.6, RED_DARK, { sides: 3 });
      if (k === 1 && q > 0) beam(out, 'steel', at(i, -1, mid), at(i, 1, mid), 0.2, 0.5, RED_LIT);
    }
  }
}

/** The beam of 2007 that carries two feet of the fourth tower past their old footings to steel-cased piles. */
function underpinning(out, detail) {
  if (detail === 0) return;
  const { x, deep, floor } = TOWERS[3],
    y = SEAT - deep;
  solid(out, 'concrete', [[-15.5, 0.9, 1.6], [-10, 1.1, 2.7], [10, 1.1, 2.7], [15.5, 0.9, 1.6]].map(([z, w, h]) => [[x - w, y - 0.02 - h, z], [x + w, y - 0.02 - h, z], [x + w, y - 0.02, z], [x - w, y - 0.02, z]]), NEW, { bottom: true });
  for (const z of [-14, 14]) post(out, 'grey', [x, z], floor, y - 1.7, 0.95, detail === 3 ? 14 : 8, CASING);
}

/** A concrete pier: half thickness and half width at the bottom and the top. */
function pier(out, x, y0, [a0, b0], [a1, b1], detail, { cap = 0, white = 0 } = {}) {
  const top = SEAT - cap;
  solid(out, 'concrete', [plate(x, y0, 0, a0, b0), plate(x, top, 0, a1, b1)], PIER, { bottom: true });
  if (cap && detail > 0) solid(out, 'concrete', [plate(x, top - 0.6, 0, a1 + 0.05, b1 + 0.05), plate(x, top, 0, a1 + 0.35, b1 + 0.45), plate(x, SEAT, 0, a1 + 0.35, b1 + 0.45)], PIER_DARK, { bottom: true });
  if (white && detail > 1) {
    const g = (y) => [a0, b0].map((v, i) => v + (([a1, b1][i] - v) * (y - y0)) / (top - y0) + 0.03);
    solid(out, 'concrete', [plate(x, y0, 0, ...g(y0)), plate(x, white, 0, ...g(white))], WHITE);
  }
}

function deck(out, detail) {
  const [x0, x1] = [SOUTH, NORTH];
  if (detail < 2) {
    abox(out, 'timber', [x0, TOP, -2.55], [x1, RAIL - 0.25, 2.55], TIMBER);
    if (detail) for (const q of [-1, 1]) beam(out, 'steel', [x0, RAIL + 0.4, q * 2.55], [x1, RAIL + 0.4, q * 2.55], 0.14, 0.2, RED, { ends: true });
    return;
  }
  for (const q of [-1, 1]) {
    abox(out, 'timber', [x0, TOP + 0.05, q * HALF - 0.17], [x1, RAIL - 0.42, q * HALF + 0.17], TIMBER);
    abox(out, 'timber', [x0, RAIL - 0.42, q * 2 - 0.55], [x1, RAIL - 0.34, q * 2 + 0.55], PLANK);
    abox(out, 'grey', [x0, RAIL - 0.16, q * 0.57 - 0.04], [x1, RAIL, q * 0.57 + 0.04], RAILS);
    if (detail === 3) abox(out, 'grey', [x0, RAIL - 0.16, q * 0.38 - 0.03], [x1, RAIL - 0.02, q * 0.38 + 0.03], RAILS);
    for (const y of [0.18, 0.68]) beam(out, 'steel', [x0, RAIL + y, q * 2.55], [x1, RAIL + y, q * 2.55], 0.06, 0.07, RED, { ends: true });
    const n = detail === 3 ? 96 : 64;
    for (let i = 0; i <= n; i++) {
      const x = x0 + 0.1 + (i * (x1 - x0 - 0.2)) / n;
      beam(out, 'steel', [x, RAIL - 0.75, q * 2.55], [x, RAIL + 0.7, q * 2.55], 0.08, 0.08, RED, { sides: 3 });
      // The brackets of the walkway, darker blocks under its edge.
      if (detail === 3) solid(out, 'steel', [x - 0.09, x + 0.09].map((v) => [[v, TOP + 0.02, q * 1.55], [v, RAIL - 0.72, q * 2.62], [v, RAIL - 0.42, q * 2.62], [v, RAIL - 0.42, q * 1.55]]), UNDER, { bottom: true });
      else beam(out, 'steel', [x, RAIL - 0.56, q * 1.6], [x, RAIL - 0.56, q * 2.6], 0.16, 0.26, UNDER, { sides: 3 });
    }
  }
  if (detail === 3) for (let x = x0 + 0.3; x < x1; x += 0.62) abox(out, 'timber', [x - 0.11, RAIL - 0.42, -1.4], [x + 0.11, RAIL - 0.16, 1.4], TIMBER);
  else abox(out, 'timber', [x0, RAIL - 0.42, -1.4], [x1, RAIL - 0.18, 1.4], TIMBER);
}

/** The masts of the overhead line on the western side. */
function masts(out, detail) {
  if (detail === 0) return;
  for (const x of MASTS) {
    beam(out, 'grey', [x, RAIL - 1.6, -2.95], [x, RAIL + 7, -2.95], 0.26, 0.26, MAST, { sides: detail === 1 ? 3 : 4, ends: detail > 1 });
    if (detail < 2) continue;
    abox(out, 'steel', [x - 0.12, RAIL - 1, -2.85], [x + 0.12, RAIL - 0.8, -1.6], UNDER);
    beam(out, 'grey', [x, RAIL + 5.9, -2.95], [x, RAIL + 6.4, -0.1], 0.07, 0.07, WIRE, { sides: 3 });
    beam(out, 'grey', [x, RAIL + 5, -2.95], [x, RAIL + 6.4, -0.1], 0.07, 0.07, WIRE, { sides: 3 });
    beam(out, 'grey', [x, RAIL + 5, -2.95], [x, RAIL + 5.1, 0], 0.06, 0.06, WIRE, { sides: 3 });
  }
  if (detail < 3) return;
  const line = [SOUTH, ...MASTS, NORTH];
  rope(out, 'grey', line.map((x) => [x, RAIL + 5, 0]), 0.025, 3, WIRE);
  const sag = line.flatMap((x, i) => (i ? [[(x + line[i - 1]) / 2, RAIL + 5.75, 0], [x, RAIL + 6.3, 0]] : [[x, RAIL + 6.3, 0]]));
  rope(out, 'grey', sag, 0.025, 3, WIRE);
}

function build(out, detail) {
  // Southern end: the abutment and two piers on either side of the highway.
  abox(out, 'concrete', [SOUTH - 3, 62, -2.7], [SOUTH, SEAT, 2.7], PIER, { bottom: true });
  if (detail) abox(out, 'concrete', [SOUTH - 3, SEAT, -2.7], [SOUTH - 0.4, RAIL - 0.45, 2.7], PIER_DARK, { bottom: true });
  pier(out, SOUTH + BAY, 60, [1.25, 2.5], [0.95, 2.1], detail, { white: 70 });
  pier(out, SOUTH + 2 * BAY, 57, [1.05, 2.2], [0.7, 1.75], detail, { cap: 1.5, white: 70 });
  for (let i = 0; i < 3; i++) girder(out, SOUTH + i * BAY, SOUTH + (i + 1) * BAY, [false, false], detail);
  TOWERS.forEach((t, i) => {
    tower(out, t, detail);
    girder(out, t.x, t.x + BAY, [i > 0, true], detail);
    truss(out, t.x + BAY, detail);
  });
  underpinning(out, detail);
  // Northern end.
  pier(out, PIER_9, 52, [1.6, 3], [1.1, 2.2], detail, { cap: 1.5 });
  pier(out, PIER_9 + BAY, 56, [1.3, 2.6], [0.95, 2.1], detail);
  for (const i of [0, 1]) girder(out, PIER_9 + i * BAY, PIER_9 + (i + 1) * BAY, [i === 0, false], detail);
  abox(out, 'concrete', [NORTH, 58, -2.7], [NORTH + 3, SEAT, 2.7], PIER, { bottom: true });
  if (detail) abox(out, 'concrete', [NORTH + 0.4, SEAT, -2.7], [NORTH + 3, RAIL - 0.45, 2.7], PIER_DARK, { bottom: true });
  deck(out, detail);
  masts(out, detail);
}
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['concrete', 'timber', 'steel', 'grey'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
