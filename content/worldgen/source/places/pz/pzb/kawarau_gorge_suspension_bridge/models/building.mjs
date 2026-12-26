/**
 * Kawarau Gorge Suspension Bridge near Queenstown, New Zealand (Harry Higginson, 1880): a timber deck between dark
 * red lattice trusses, hung from wire ropes over four separate tapering pylons of rough schist, 42 m above the river.
 * The platform and the canopy of the bungy jump sit on the south-western side, nearer the eastern end.
 *
 * Frame: origin over the middle of the span, +X south-east along the deck to the visitor centre, +Z south-west;
 * Y = 0 is the river, the deck lies at DECK = 42 as published. The span, 91.4 m, and the taper of the pylons, 2.7 m
 * to 1 m, are published too; other heights are scaled from photographs by the panels of the truss.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, face, plate, rope, sheet, solid, steps } from './span.mjs';

export const surfaces = {
  rock: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  deck: { slot: 'roof', graph: 'wood_plain', roughness: 0.92 },
  timber: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  wire: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55, metallic: 0.2 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const STONES = ['89867f', '797772', '949088', '817e78'].map(rgb),
  CAP = rgb('a39c8c'),
  JOINT = rgb('5f5c57'),
  SCHIST = [rgb('85837c'), rgb('75746f'), rgb('928e85')],
  PAINT = rgb('7f4543'),
  PAINT_SHADE = rgb('693937'),
  SADDLE = rgb('9c4a42'),
  PLANK = rgb('aaa9a2'),
  PLANK_DARK = rgb('96958e'),
  RAW = rgb('8a7f6c'),
  ROPE = rgb('85837e'),
  CLAMP = rgb('6b3a38'),
  ROD = rgb('774443'),
  CANOPY = rgb('8f9a94'),
  PANE = rgb('9aa3a1'),
  BUNGY = rgb('e4e4de'),
  HOLE = rgb('26272a');

const DECK = 42,
  SPAN = 91.4,
  END = SPAN / 2, // middle of the pylons
  PANEL = SPAN / 60,
  CHORD = 2.05, // from the middle of the deck to the trusses
  RAIL = 1.02, // top of the truss over the deck
  FOOT = -0.95, // its underside
  PYLON = 3.55, // from the middle of the deck to the pylons
  HEAD = 5.65; // top of the stone over the deck

/** The ropes: heights over the river and the distance from the middle, drawn in toward the deck at mid span. */
const sag = (x) => DECK + 0.3 + 5.55 * Math.pow(x / END, 2);
const splay = (x) => 2.48 + (PYLON - 2.48) * Math.pow(x / END, 2);

/** Half the width of a pylon at a height over the deck. */
const taper = (y) => 1.35 - (0.85 * (y + 0.95)) / (5.25 + 0.95);

/** A wall of a pylon: courses of rough blocks, each a low pillow before the joints. */
function courses(out, x, z, detail) {
  const rows = 18,
    y0 = -0.95,
    h = (5.25 - y0) / rows;
  for (let i = 0; i < rows; i++) {
    const [a, b] = [y0 + i * h, y0 + (i + 1) * h],
      [ra, rb] = [taper(a), taper(b)];
    for (let side = 0; side < 4; side++) {
      const c = [1, 0, -1, 0][side],
        s = [0, 1, 0, -1][side];
      // u along the wall, d out from the middle of the pylon.
      const at = (u, d, y) => [x + c * d - s * u, DECK + y, z + s * d + c * u];
      const cuts = i % 2 ? [-1, side % 2 ? 0.1 : -0.2, 1] : ra > 1.05 ? [-1, -0.4, 0.45, 1] : [-1, side % 2 ? -0.35 : 0.3, 1];
      for (let k = 1; k < cuts.length; k++) {
        const j = 0.018,
          e = 0.075,
          out0 = 0.055 + 0.012 * ((i * 7 + k * 5 + side * 3) % 4);
        const p = (t, r, inset, lift) => t * r + (t <= cuts[k - 1] ? inset : -inset) * (lift ? 1 : 1);
        const [l, r] = [cuts[k - 1], cuts[k]];
        const foot = [at(p(l, ra, j), ra, a + j), at(p(r, ra, j), ra, a + j), at(p(r, rb, j), rb, b - j), at(p(l, rb, j), rb, b - j)];
        const top = [at(p(l, ra, e), ra + out0, a + e), at(p(r, ra, e), ra + out0, a + e), at(p(r, rb, e), rb + out0, b - e), at(p(l, rb, e), rb + out0, b - e)];
        const color = STONES[(i * 5 + k * 3 + side) % 4];
        fan(out, 'stone', [...top].reverse(), color);
        for (let m = 0; m < 4; m++) {
          const n = (m + 1) % 4;
          fan(out, 'stone', [foot[n], foot[m], top[m], top[n]], color);
        }
      }
    }
  }
}

function pylon(out, sx, sz, detail) {
  const x = sx * END,
    z = sz * PYLON,
    ring = (y, r) => plate(x, DECK + y, z, r, r);
  if (detail === 0) return solid(out, 'stone', [ring(-4, 1.45), ring(HEAD + 0.4, 0.6)], STONES[0], { bottom: true });
  // Plinth down into the rock.
  solid(out, 'stone', [ring(-4, 1.55), ring(-0.95, 1.55)], STONES[1], { bottom: true });
  solid(out, 'stone', [ring(-0.95, taper(-0.95)), ring(5.25, taper(5.25))], detail === 3 ? JOINT : STONES[0], { top: false });
  if (detail === 2)
    for (let i = 0; i < 6; i++) {
      const [a, b] = [-0.95 + i * 1.034, -0.95 + (i + 0.5) * 1.034];
      solid(out, 'stone', [ring(a, taper(a) + 0.04), ring(b, taper(b) + 0.04)], STONES[i % 2 ? 1 : 2], { bottom: true });
    }
  if (detail === 3) courses(out, x, z, detail);
  // Hollow moulding, slab and the iron housing of the saddle.
  solid(out, 'stone', detail === 1 ? [ring(5.05, 0.6), ring(5.4, 0.74), ring(HEAD, 0.74)] : [ring(5.05, 0.56), ring(5.22, 0.57), ring(5.34, 0.62), ring(5.42, 0.76), ring(HEAD, 0.76)], CAP, { bottom: true });
  solid(out, 'timber', [plate(x, DECK + HEAD, z, 0.6, 0.5), plate(x, DECK + HEAD + 0.22, z, 0.6, 0.5), plate(x, DECK + HEAD + 0.46, z, 0.24, 0.3)], SADDLE);
}

/** Ropes, clamps, hangers and backstays. */
function ropes(out, detail) {
  const n = [8, 14, 30, 60][detail],
    r = [0.17, 0.15, 0.125, 0.12][detail],
    sides = [3, 3, 5, 6][detail];
  for (const q of [-1, 1]) {
    const line = steps(-END, END, SPAN / n).map((x) => [x, sag(x) + (Math.abs(x) > END - 0.01 ? 0 : 0), q * splay(x)]);
    rope(out, 'wire', line, r, sides, ROPE);
    // To tunnels in the rock behind the western pylons, to shafts in the ground behind the eastern ones.
    rope(out, 'wire', [[-END, sag(END), q * PYLON], [-END - 6.6, DECK + 2, q * 4.1]], r, sides, ROPE);
    rope(out, 'wire', [[END, sag(END), q * PYLON], [END + 19.5, DECK + 0.1, q * 4.4]], r, sides, ROPE);
    if (detail === 0) continue;
    const every = [0, 4, 2, 1][detail];
    for (let k = 1; k < 60; k += every) {
      const x = -END + k * PANEL;
      if (Math.abs(x) > END - 1.3) continue;
      const y = sag(x),
        z = q * splay(x),
        w = [0, 0.09, 0.055, 0.035][detail];
      if (y > DECK + RAIL + 0.1) beam(out, 'timber', [x, DECK + RAIL - 0.05, q * (CHORD + 0.17)], [x, y, z], w, w, ROD, { sides: 3 });
      if (detail < 3) continue;
      beam(out, 'timber', [x, DECK - 0.6, q * (CHORD + 0.17)], [x, Math.min(y, DECK + RAIL), q * (y > DECK + RAIL ? CHORD + 0.17 : splay(x))], w, w, ROD, { sides: 3 });
      const d = (12 * x) / (END * END) * 0.93; // slope of the rope
      beam(out, 'timber', [x - 0.05, y - 0.05 * d, z], [x + 0.05, y + 0.05 * d, z], 0.31, 0.31, CLAMP, { ends: true });
    }
  }
}

/** The lattice trusses, which are the parapets as well. */
function trusses(out, detail) {
  const x1 = END + 0.35;
  for (const q of [-1, 1]) {
    const z = q * CHORD;
    if (detail === 0) {
      for (const [a, b] of [[FOOT, -0.55], [RAIL - 0.35, RAIL]]) sheet(out, 'timber', [[-x1, DECK + a, z], [x1, DECK + a, z], [x1, DECK + b, z], [-x1, DECK + b, z]], PAINT);
      for (let i = 0; i < 12; i++) {
        const p = SPAN / 12,
          [a, b] = [-END + i * p, -END + (i + 1) * p];
        beam(out, 'timber', [a, DECK + (i % 2 ? RAIL : FOOT), z], [b, DECK + (i % 2 ? FOOT : RAIL), z], 0.4, 0.55, PAINT, { sides: 2 });
      }
      continue;
    }
    abox(out, 'timber', [-x1, DECK + RAIL - 0.3, z - 0.14], [x1, DECK + RAIL, z + 0.14], PAINT);
    abox(out, 'timber', [-x1, DECK + FOOT, z - 0.16], [x1, DECK + FOOT + 0.32, z + 0.16], PAINT);
    const step = [0, 4, 1, 1][detail],
      [y0, y1] = [DECK + FOOT + 0.28, DECK + RAIL - 0.26];
    for (let k = 0; k < 60; k += step) {
      const [a, b] = [-END + k * PANEL, -END + (k + step) * PANEL];
      const how = { sides: detail === 3 ? 4 : 2 },
        s = [0, 0.4, 0.17, 0.15][detail],
        o = detail === 3 ? 0.065 : 0.03;
      beam(out, 'timber', [a, y0, z + o], [b, y1, z + o], detail === 3 ? 0.12 : s, s, PAINT, how);
      beam(out, 'timber', [a, y1, z - o], [b, y0, z - o], detail === 3 ? 0.12 : s, s, detail === 3 ? PAINT_SHADE : PAINT, how);
      if (detail === 3 && k) beam(out, 'timber', [a, y0, z], [a, y1, z], 0.04, 0.04, ROD, { sides: 3 });
    }
    // Posts at the ends, beside the pylons.
    for (const s of [-1, 1]) abox(out, 'timber', [Math.min(s * x1, s * (x1 + 0.28)), DECK + FOOT, z - 0.17], [Math.max(s * x1, s * (x1 + 0.28)), DECK + RAIL + 0.03, z + 0.17], PAINT_SHADE);
    if (detail === 3) for (let k = 2; k < 60; k += 5) for (const y of [RAIL - 0.17, FOOT + 0.16]) abox(out, 'timber', [-END + k * PANEL - 0.35, DECK + y - 0.12, z - 0.18], [-END + k * PANEL + 0.35, DECK + y + 0.12, z + 0.18], PAINT_SHADE);
  }
}

function roadway(out, detail) {
  const x1 = END + 0.6;
  if (detail === 0) return abox(out, 'deck', [-x1, DECK - 0.5, -1.95], [x1, DECK, 1.95], PLANK);
  abox(out, 'deck', [-x1, DECK - 0.24, -1.8], [x1, DECK, 1.8], PLANK);
  if (detail === 3) {
    // Joints between the runs of planks, and the kerbs.
    for (let k = -8; k <= 8; k++) fan(out, 'deck', [[-x1, DECK + 0.012, k * 0.2 + 0.012], [x1, DECK + 0.012, k * 0.2 + 0.012], [x1, DECK + 0.012, k * 0.2 - 0.012], [-x1, DECK + 0.012, k * 0.2 - 0.012]], PLANK_DARK);
  }
  if (detail > 1) for (const q of [-1, 1]) abox(out, 'deck', [-x1, DECK - 0.05, q * 1.72 - 0.09], [x1, DECK + 0.12, q * 1.72 + 0.09], PLANK_DARK);
  // Cross beams on the lower chords, in the middle of every panel, their ends outside the trusses.
  const every = [0, 4, 1, 1][detail];
  for (let k = 0; k < 60; k += every) {
    const x = -END + (k + every / 2) * PANEL,
      w = [0, 0.3, 0.12, 0.11][detail];
    abox(out, 'timber', [x - w, DECK - 0.61, -2.72], [x + w, DECK - 0.23, 2.72], PAINT_SHADE);
  }
  if (detail < 2) return;
  // Wind bracing under the cross beams.
  const step = 3 * PANEL;
  for (let k = 0; k < 20; k++) {
    const [a, b] = [-END + k * step, -END + (k + 1) * step],
      y = DECK - 0.72;
    for (const s of detail === 3 ? [-1, 1] : [k % 2 ? 1 : -1]) beam(out, 'deck', [a, y - 0.05 * s, -1.9 * s], [b, y - 0.05 * s, 1.9 * s], 0.16, 0.12, RAW, { sides: detail === 3 ? 4 : 3 });
  }
}

/** The bungy platform: a cage outside the truss, a launching board below the deck, a canopy over both. */
function bungy(out, detail) {
  const [x0, x1] = [18.2, 24.6],
    z0 = CHORD + 0.16,
    z1 = 3.55;
  if (detail === 0) return abox(out, 'timber', [x0, DECK - 0.7, z0 - 0.4], [x1, DECK + 2.2, z1], PAINT_SHADE);
  // Canopy: a sloping sheet on posts.
  const roof = [[x0 - 0.3, 2.15, 0.6], [x1 + 0.3, 2.45, 0.6], [x1 + 0.3, 2.2, z1 + 0.1], [x0 - 0.3, 1.9, z1 + 0.1]].map(([x, y, z]) => [x, DECK + y, z]);
  solid(out, 'wire', [roof, roof.map(([x, y, z]) => [x, y + 0.1, z])], CANOPY, { bottom: true });
  if (detail === 1) return abox(out, 'timber', [x0, DECK - 0.75, z0], [x1, DECK + 0.75, z1], PAINT_SHADE);
  const post = (x, z, y0, y1, w = 0.09) => beam(out, 'wire', [x, DECK + y0, z], [x, DECK + y1, z], w, w, ROPE, { sides: detail === 3 ? 4 : 3 });
  for (const x of [x0, (x0 + x1) / 2, x1]) {
    post(x, 1.0, 0, 2.2);
    post(x, z1 - 0.05, -0.4, 2);
  }
  // Two bays with clear screens and the open one between them, where the jumpers stand lower.
  const bays = [[x0, x0 + 1.9], [x1 - 2.9, x1]],
    y = DECK - 0.42;
  for (const [a, b] of bays) {
    abox(out, 'timber', [a, y - 0.42, z0], [b, y, z1], PAINT_SHADE);
    const screen = (p, q) => sheet(out, 'glass', [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + 1.25, q[1]], [p[0], y + 1.25, p[1]]], PANE);
    screen([a, z1 - 0.03], [b, z1 - 0.03]);
    screen([a + 0.02, z0], [a + 0.02, z1 - 0.03]);
    screen([b - 0.02, z0], [b - 0.02, z1 - 0.03]);
    for (const h of [0, 1.25]) beam(out, 'timber', [a, y + h, z1], [b, y + h, z1], 0.07, 0.07, PAINT, { ends: true });
  }
  const [a, b] = [bays[0][1], bays[1][0]];
  abox(out, 'timber', [a, y - 0.55, z0], [b, y - 0.42, z1 + 0.35], PAINT);
  abox(out, 'wire', [a + 0.15, y - 0.44, z1 - 0.2], [a + 0.75, y - 0.36, z1 + 0.6], BUNGY);
  for (const x of [a, b]) beam(out, 'timber', [x, y - 0.5, z1 + 0.3], [x, y + 0.7, z0 + 0.2], 0.09, 0.09, PAINT);
  // Loops of bungy cord hanging under the cage.
  const loops = detail === 3 ? [[x0 + 0.1, 0.5, 6.4], [a + 0.4, 1.5, 8.6], [x1 - 0.4, 0.5, 7.6]] : [[a + 0.4, 1.5, 8.6]];
  for (const [x, w, drop] of loops) {
    const turn = steps(-1, 1, detail === 3 ? 0.125 : 0.25).map((t) => [x + (w * (t + 1)) / 2, DECK - 0.2 - drop * (1 - Math.pow(t, 6)), z1 + 0.12]);
    rope(out, 'wire', turn, detail === 3 ? 0.045 : 0.07, 3, BUNGY);
  }
}

/** Rough schist: a stand-in for the rock face with the two tunnels of the western ropes. */
function crag(out, x, z, hx, hz, top, seed, detail) {
  const n = [5, 6, 9, 13][detail],
    levels = detail === 3 ? [-4, 0.3, 1.8, 3.2, top] : [-4, 1.6, top];
  const ring = (y, i) =>
    Array.from({ length: n }, (_, k) => {
      const w = (2 * Math.PI * k) / n,
        t = (y + 4) / (top + 4),
        m = (1.12 - 0.42 * t * t) * (1 + 0.11 * Math.sin(3 * w + seed + i * 1.7) + 0.07 * Math.cos(5 * w + 2 * seed + i));
      return [x + hx * m * Math.cos(w) * 1.15, DECK + y + (i === levels.length - 1 ? 0.35 * Math.sin(2 * w + seed) : 0), z + hz * m * Math.sin(w) * 1.15];
    });
  const rings = levels.map(ring);
  for (let j = 1; j < rings.length; j++)
    for (let k = 0; k < n; k++) {
      const m = (k + 1) % n,
        [a, b, c, d] = [rings[j - 1][k], rings[j - 1][m], rings[j][m], rings[j][k]],
        out3 = [(a[0] + b[0]) / 2 - x, 0.4, (a[2] + b[2]) / 2 - z],
        color = SCHIST[(j * 2 + k) % 3];
      face(out, 'rock', [a, b, c], out3, color);
      face(out, 'rock', [a, c, d], out3, color);
    }
  const lid = rings.at(-1);
  for (let k = 0; k < n; k++) face(out, 'rock', [lid[k], lid[(k + 1) % n], [x, DECK + top + 0.3, z]], [0, 1, 0], SCHIST[k % 3]);
}

function anchors(out, detail) {
  for (const q of [-1, 1]) {
    const z = q * 4.1,
      x = -END - 6.2;
    crag(out, x - 4.4, q * 5.9, 3.1, 3.3, q > 0 ? 4.1 : 5, q > 0 ? 1.3 : 4.2, detail);
    if (detail > 0) {
      // Masonry round the mouth of the tunnel.
      for (const [z0, z1, y0, y1] of [[-0.95, -0.5, -2, 2.6], [0.5, 0.95, -2, 2.6], [-0.95, 0.95, 2.6, 3.1]]) abox(out, 'stone', [x - 2.4, DECK + y0, z + z0], [x + 0.3, DECK + y1, z + z1], CAP);
      face(out, 'glass', [[x - 0.6, DECK - 0.4, z - 0.5], [x - 0.6, DECK - 0.4, z + 0.5], [x - 0.6, DECK + 2.6, z + 0.5], [x - 0.6, DECK + 2.6, z - 0.5]], [1, 0, 0], HOLE);
      abox(out, 'stone', [x - 2.4, DECK - 2, z - 0.5], [x + 0.3, DECK + 0.15, z + 0.5], STONES[1]);
    }
    abox(out, 'stone', [END + 18.6, DECK - 2, q * 4.4 - 0.9], [END + 21, DECK + 0.35, q * 4.4 + 0.9], STONES[3]);
  }
  // Stone sills under the ends of the deck.
  for (const s of [-1, 1]) abox(out, 'stone', [Math.min(s * (END - 0.7), s * (END + 1.5)), DECK - 4, -2.3], [Math.max(s * (END - 0.7), s * (END + 1.5)), DECK - (detail ? 0.96 : 0.5), 2.3], STONES[1]);
}

function build(out, detail) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pylon(out, sx, sz, detail);
  ropes(out, detail);
  trusses(out, detail);
  roadway(out, detail);
  bungy(out, detail);
  anchors(out, detail);
}
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail], grade: 0 }), { over: ['rock', 'stone', 'deck', 'timber', 'wire', 'glass'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
