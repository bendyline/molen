/**
 * Clifden Suspension Bridge over the Waiau River, Southland, New Zealand (Charles Howorth, 1899): a narrow totara
 * deck between lattice trusses of bare timber, hung on steel rods from ropes that run through the heads of four
 * tapering concrete towers, each with a fluted neck and a heavy cornice.
 *
 * Frame: origin over the middle of the span, +X south along the deck, +Z west (upstream is north); Y = 0 is the
 * river, which the elevation tiles hold at the height of its banks; the deck lies at DECK. The span of 111.5 m, the deck of 3.5 m and towers of about 7.5 m are published; other sizes are scaled
 * from photographs by these. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, rgb, roundArch } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, plate, rope, sheet, solid, steps } from './span.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  deck: { slot: 'roof', graph: 'wood_plain', roughness: 0.93 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  wire: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.15 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};
const SHAFT_LOW = rgb('80827d'),
  SHAFT = rgb('8a8c86'),
  SHAFT_TOP = rgb('9b9b92'),
  NECK = rgb('a6a498'),
  CAP = rgb('858680'),
  FOUND = rgb('72746f'),
  LIGHT = rgb('b2a99c'),
  TIMBER = rgb('a0988b'),
  SHADE = rgb('8a8377'),
  KERB = rgb('958e83'),
  PLANK = rgb('858580'),
  SEAM = rgb('6c6c68'),
  ROPE = rgb('76544f'),
  CLAMP = rgb('5f403c'),
  ROD = rgb('80685f'),
  RUST = rgb('8c5b49'),
  HOLE = rgb('2b2c2b');

const DECK = 6.6,
  SPAN = 111.5,
  END = SPAN / 2, // middle of the towers
  COUNT = 73,
  PANEL = SPAN / COUNT,
  TRUSS = 1.93, // from the middle of the deck to the trusses
  RAIL = 1.05,
  FOOT = -0.75,
  TOWER = 3.24,
  TOP = 7.5, // the towers over the deck
  EYE = 6.72; // where the ropes pass through them
const sag = (x) => DECK + 0.12 + (EYE - 0.12) * Math.pow(x / END, 2);
const splay = (x) => 2.42 + (TOWER - 2.42) * Math.pow(x / END, 2);

function tower(out, sx, sz, detail) {
  const x = sx * END,
    z = sz * TOWER,
    base = -0.55,
    ring = (y, r) => plate(x, DECK + y, z, r, r);
  if (detail === 0) {
    solid(out, 'stone', [ring(-DECK - 1, 1.2), ring(base, 1.15), ring(6.58, 0.5)], SHAFT);
    return solid(out, 'stone', [ring(6.5, 0.55), ring(TOP, 0.68)], CAP, { bottom: true });
  }
  solid(out, 'stone', [ring(-DECK - 1, 1.28), ring(base, 1.28)], FOUND, { bottom: true });
  const wide = (y) => 1.15 - (0.63 * (y - base)) / (6.58 - base);
  for (const [a, b, color] of [[base, 1.6, SHAFT_LOW], [1.6, 4.9, SHAFT], [4.9, 6.58, SHAFT_TOP]]) solid(out, 'stone', [ring(a, wide(a)), ring(b, wide(b))], color, { top: false });
  // Neck with flutes, cornice and slab.
  solid(out, 'stone', [ring(6.55, 0.5), ring(7.12, 0.5)], NECK, { top: false, bottom: true });
  if (detail === 1) solid(out, 'stone', [ring(7.05, 0.52), ring(7.28, 0.7), ring(TOP, 0.7)], CAP, { bottom: true });
  else {
    solid(out, 'stone', [ring(7.02, 0.54), ring(7.09, 0.54), ring(7.13, 0.57), ring(7.26, 0.66)], NECK, { bottom: true });
    solid(out, 'stone', [ring(7.26, 0.72), ring(7.44, 0.72), ring(TOP, 0.6)], CAP, { bottom: true });
  }
  if (detail < 2) return;
  for (let side = 0; side < 4; side++) {
    const c = [1, 0, -1, 0][side],
      s = [0, 1, 0, -1][side],
      F = facade([x + c * 0.5, z + s * 0.5], [-s, c]),
      out2 = F.normal[0] * c + F.normal[1] * s;
    const P = (u, y, d) => F.P(u, DECK + y, d * out2);
    const pane = (key, points, color) => {
      const [a, b, e] = points,
        n = (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]);
      fan(out, key, (n * out2 > 0 ? points : [...points].reverse()).map(([u, y, d]) => P(u, y, d)), color);
    };
    if (c !== 0) {
      // The arched mouth of the ropes, with a rim.
      const n = detail === 3 ? 8 : 4,
        arch = roundArch(0.17, n).map(([u, y]) => [u, EYE + 0.08 + y]);
      pane('dark', [[-0.17, EYE - 0.17, 0.05], [0.17, EYE - 0.17, 0.05], ...[...arch].reverse().map(([u, y]) => [u, y, 0.05])], HOLE);
      if (detail === 3) {
        const wider = roundArch(0.23, n).map(([u, y]) => [u, EYE + 0.08 + y]),
          a = [[-0.17, EYE - 0.17], ...arch, [0.17, EYE - 0.17]],
          b = [[-0.23, EYE - 0.17], ...wider, [0.23, EYE - 0.17]];
        for (let i = 1; i < a.length; i++) pane('stone', [[...a[i - 1], 0.07], [...a[i], 0.07], [...b[i], 0.07], [...b[i - 1], 0.07]], SHAFT_TOP);
      }
    }
    if (detail === 3) for (const u of c === 0 ? [-0.36, -0.22, -0.08, 0.08, 0.22, 0.36] : [-0.4, -0.3, 0.3, 0.4]) pane('stone', [[u - 0.028, 6.64, 0.012], [u + 0.028, 6.64, 0.012], [u + 0.028, 6.98, 0.012], [u - 0.028, 6.98, 0.012]], SHAFT_LOW);
  }
}

function ropes(out, detail) {
  const n = [8, 14, 36, 73][detail],
    r = [0.18, 0.15, 0.125, 0.12][detail],
    sides = [3, 3, 5, 6][detail];
  for (const q of [-1, 1]) {
    rope(out, 'wire', steps(-END, END, SPAN / n).map((x) => [x, sag(x), q * splay(x)]), r, sides, ROPE);
    for (const s of [-1, 1]) rope(out, 'wire', [[s * END, DECK + EYE, q * TOWER], [s * (END + 16.5), DECK - 0.5, q * (TOWER + 0.5)]], r, sides, ROPE);
    if (detail === 0) continue;
    const every = [0, 5, 2, 1][detail],
      w = [0, 0.09, 0.05, 0.034][detail];
    for (let k = 1; k < COUNT; k += every) {
      const x = -END + k * PANEL;
      if (Math.abs(x) > END - 1.1) continue;
      const y = sag(x),
        z = q * splay(x),
        side = q * (TRUSS + 0.17);
      if (y > DECK + RAIL + 0.12) beam(out, 'wire', [x, DECK + RAIL - 0.04, side], [x, y, z], w, w, ROD, { sides: 3 });
      if (detail < 3) continue;
      beam(out, 'wire', [x, DECK - 0.5, side], [x, Math.min(y, DECK + RAIL), y > DECK + RAIL ? side : z], w, w, ROD, { sides: 3 });
      const d = ((2 * (EYE - 0.12) * x) / (END * END)) * 0.05;
      beam(out, 'wire', [x - 0.05, y - d, z], [x + 0.05, y + d, z], 0.3, 0.3, CLAMP, { ends: true });
    }
  }
}

function trusses(out, detail) {
  const x1 = END + 0.2;
  for (const q of [-1, 1]) {
    const z = q * TRUSS;
    if (detail === 0) {
      for (const [a, b] of [[FOOT, -0.4], [RAIL - 0.3, RAIL]]) sheet(out, 'timber', [[-x1, DECK + a, z], [x1, DECK + a, z], [x1, DECK + b, z], [-x1, DECK + b, z]], TIMBER);
      for (let i = 0; i < 14; i++) {
        const p = SPAN / 14,
          [a, b] = [-END + i * p, -END + (i + 1) * p];
        beam(out, 'timber', [a, DECK + (i % 2 ? RAIL : FOOT), z], [b, DECK + (i % 2 ? FOOT : RAIL), z], 0.4, 0.55, TIMBER, { sides: 2 });
      }
      continue;
    }
    abox(out, 'timber', [-x1, DECK + RAIL - 0.2, z - 0.14], [x1, DECK + RAIL, z + 0.14], LIGHT);
    abox(out, 'timber', [-x1, DECK + FOOT, z - 0.15], [x1, DECK + FOOT + 0.24, z + 0.15], TIMBER);
    const step = [0, 73 / 18, 1, 1][detail],
      [y0, y1] = [DECK + FOOT + 0.2, DECK + RAIL - 0.17];
    for (let k = 0; k < COUNT - 0.01; k += step) {
      const [a, b] = [-END + k * PANEL, -END + (k + step) * PANEL];
      if (detail < 3) {
        const s = detail === 1 ? 0.38 : 0.16;
        beam(out, 'timber', [a, y1, z + 0.03], [b, y0, z + 0.03], s, s, LIGHT, { sides: 2 });
        beam(out, 'timber', [a, y0, z - 0.03], [b, y1, z - 0.03], s * 0.96, s * 0.96, TIMBER, { sides: 2 });
        continue;
      }
      // Pairs of struts one way, single ones between them the other way.
      for (const o of [-0.1, 0.1]) beam(out, 'timber', [a, y1, z + o], [b, y0, z + o], 0.075, 0.135, LIGHT);
      beam(out, 'timber', [a, y0, z], [b, y1, z], 0.11, 0.135, SHADE);
      if (k) {
        beam(out, 'wire', [a, y0, z], [a, y1, z], 0.035, 0.035, ROD, { sides: 3 });
        // Plates under the nuts of the rods.
        abox(out, 'timber', [a - 0.11, DECK + RAIL - 0.01, z - 0.12], [a + 0.11, DECK + RAIL + 0.045, z + 0.12], SHADE);
        abox(out, 'wire', [a - 0.04, DECK + RAIL + 0.04, z - 0.04], [a + 0.04, DECK + RAIL + 0.1, z + 0.04], RUST, { bottom: false });
      }
      if (k % 4 === 2) for (const y of [RAIL - 0.1, FOOT + 0.12]) for (const s of [-1, 1]) abox(out, 'wire', [a - 0.3, DECK + y - 0.08, z + s * (y > 0 ? 0.145 : 0.155) - 0.012], [a + 0.3, DECK + y + 0.08, z + s * (y > 0 ? 0.145 : 0.155) + 0.012], RUST);
    }
  }
}

function roadway(out, detail) {
  const x1 = END + 1.55;
  if (detail === 0) return abox(out, 'deck', [-x1, DECK - 0.4, -1.8], [x1, DECK, 1.8], PLANK);
  abox(out, 'deck', [-x1, DECK - 0.2, -1.75], [x1, DECK, 1.75], PLANK);
  if (detail === 3) for (let k = -8; k <= 8; k++) fan(out, 'deck', [[-x1, DECK + 0.012, k * 0.2 + 0.014], [x1, DECK + 0.012, k * 0.2 + 0.014], [x1, DECK + 0.012, k * 0.2 - 0.014], [-x1, DECK + 0.012, k * 0.2 - 0.014]], SEAM);
  if (detail > 1) for (const q of [-1, 1]) {
    // Kerbs on blocks.
    abox(out, 'timber', [-END, DECK + 0.12, q * 1.6 - 0.07], [END, DECK + 0.26, q * 1.6 + 0.07], KERB);
    if (detail === 3) for (const x of steps(-END + 0.6, END - 0.6, 2 * PANEL)) abox(out, 'timber', [x - 0.14, DECK - 0.01, q * 1.6 - 0.06], [x + 0.14, DECK + 0.13, q * 1.6 + 0.06], SHADE);
  }
  const every = [0, 73 / 18, 1, 1][detail];
  for (let k = 0; k < COUNT - 0.01; k += every) {
    const x = -END + (k + every / 2) * PANEL,
      w = [0, 0.3, 0.12, 0.11][detail];
    abox(out, 'timber', [x - w, DECK - 0.52, -2.52], [x + w, DECK - 0.19, 2.52], SHADE);
  }
  if (detail < 2) return;
  const step = SPAN / 24;
  for (let k = 0; k < 24; k++) {
    const [a, b] = [-END + k * step, -END + (k + 1) * step],
      y = DECK - 0.6;
    for (const s of detail === 3 ? [-1, 1] : [k % 2 ? 1 : -1]) beam(out, 'timber', [a, y - 0.05 * s, -1.8 * s], [b, y - 0.05 * s, 1.8 * s], 0.15, 0.1, SHADE, { sides: detail === 3 ? 4 : 3 });
  }
}

/** Abutments between the towers and the blocks where the ropes go into the ground. */
function abutments(out, detail) {
  for (const s of [-1, 1]) {
    const box = (x0, y0, z0, x2, y1, z1, color) => abox(out, 'stone', [Math.min(s * x0, s * x2), y0, z0], [Math.max(s * x0, s * x2), y1, z1], color);
    box(END - 0.9, -1, -2.1, END + 1.7, DECK + (detail ? FOOT - 0.01 : -0.4), 2.1, FOUND);
    if (detail > 0) box(END + 0.6, DECK - 1.5, -2.02, END + 1.7, DECK - 0.19, 2.02, FOUND);
    for (const q of [-1, 1]) box(END + 15.4, DECK - 3.5, q * (TOWER + 0.5) - 0.8, END + 18, DECK + 0.25, q * (TOWER + 0.5) + 0.8, SHAFT_LOW);
  }
}

function build(out, detail) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) tower(out, sx, sz, detail);
  ropes(out, detail);
  trusses(out, detail);
  roadway(out, detail);
  abutments(out, detail);
}
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['stone', 'deck', 'timber', 'wire', 'dark'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
