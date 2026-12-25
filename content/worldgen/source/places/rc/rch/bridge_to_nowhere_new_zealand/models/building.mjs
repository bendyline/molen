/**
 * Bridge to Nowhere over the Mangapurua Stream, Whanganui National Park, New Zealand (Sandford and Brown for the
 * Public Works Department, 1936): a narrow road deck of reinforced concrete on two arched ribs, with upright posts
 * on the haunches, braced frames at the feet of the arch, walled approaches and a pierced balustrade that curves out
 * at the ends.
 *
 * Frame: origin over the middle of the arch, +X north-east along the deck, +Z south-east; Y = 0 is the stream and
 * the road lies at DECK. The published 130 ft give 13 bays of 10 ft, nine of them over the arch. One recipe draws
 * four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, plate, solid, steps, sweep } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  rail: { slot: 'trim', graph: 'concrete_plain', roughness: 0.92 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
};
const RIB = rgb('9b9892'),
  RIB_LOW = rgb('938e85'),
  POST = rgb('a19e98'),
  STAIN = rgb('958b80'),
  WALL = rgb('918e84'),
  FASCIA = rgb('a3a39e'),
  PANEL = rgb('b3b2ac'),
  TOP = rgb('949590'),
  KERB = rgb('a5a298'),
  ROAD = rgb('afaca2'),
  JOINT = rgb('8b867b'),
  UNDER = rgb('85837c');

const DECK = 36.6,
  BAY = 3.048,
  END = 6.5 * BAY,
  FRAME = 4.5 * BAY,
  HALF = 2.35, // to the outer face of the deck
  LINE = 2.23, // middle of the balustrade
  RIBS = 1.5,
  SKIRT = 0.42; // edge of the deck below the road
const crown = (x) => DECK - 0.12 - 0.345 * Math.pow(x / BAY, 2);

function arch(out, detail) {
  const n = [6, 10, 18, 36][detail],
    foot = 4.62 * BAY;
  for (const q of [-1, 1]) {
    const w = [0.35, 0.28, 0.23, 0.23][detail];
    sweep(out, steps(-foot, foot, (2 * foot) / n), (x) => {
      const slope = (0.69 * x) / (BAY * BAY),
        t = 0.6 + 0.18 * Math.abs(x / foot),
        k = Math.sqrt(1 + slope * slope),
        [y, dx, dy] = [crown(x), (-slope * t) / k, -t / k];
      return [[x, y, q * RIBS - w], [x, y, q * RIBS + w], [x + dx, y + dy, q * RIBS + w], [x + dx, y + dy, q * RIBS - w]];
    }, [['concrete', RIB], ['concrete', RIB], ['concrete', RIB_LOW], ['concrete', RIB]], ['concrete', RIB]);
    for (const s of [-1, 1]) {
      const y = crown(foot);
      solid(out, 'concrete', [plate(s * (foot + 0.55), DECK - 12, q * RIBS, 1.25, 0.65), plate(s * (foot + 0.4), y - 0.75, q * RIBS, 1.1, 0.5), plate(s * (foot + 0.55), y - 0.2, q * RIBS, 0.65, 0.42)], RIB_LOW, { bottom: true });
    }
  }
}

/** A cross piece between the two sides that deepens where it meets them. */
function brace(out, x, y, wx, detail) {
  const a = RIBS - 0.15;
  if (detail < 3) return abox(out, 'concrete', [x - wx, y - 0.42, -a], [x + wx, y, a], STAIN);
  const zs = steps(-a, a, (2 * a) / 8);
  for (let i = 1; i < zs.length; i++) {
    const low = (z) => y - 0.36 - 0.2 * Math.pow(z / a, 2),
      [p, q] = [zs[i - 1], zs[i]];
    quad4(out, 'concrete', [x - wx, low(p), p], [x + wx, low(p), p], [x + wx, low(q), q], [x - wx, low(q), q], STAIN);
    quad4(out, 'concrete', [x + wx, y, p], [x - wx, y, p], [x - wx, y, q], [x + wx, y, q], STAIN);
    for (const s of [-1, 1]) quad4(out, 'concrete', ...(s > 0 ? [[x + wx, low(p), p], [x + wx, y, p], [x + wx, y, q], [x + wx, low(q), q]] : [[x - wx, y, p], [x - wx, low(p), p], [x - wx, low(q), q], [x - wx, y, q]]), STAIN);
  }
}

function posts(out, detail) {
  const under = DECK - SKIRT + 0.02,
    foot = crown(4.62 * BAY);
  for (const s of [-1, 1]) {
    for (const q of [-1, 1]) {
      for (const n of detail === 0 ? [2.5, 3.5] : [1.5, 2.5, 3.5]) {
        const x = s * n * BAY;
        abox(out, 'concrete', [x - 0.18, crown(x) - 0.25, q * RIBS - 0.2], [x + 0.18, under, q * RIBS + 0.2], POST, { bottom: false });
      }
      // The frame over the foot of the arch and, a hand's breadth behind it, the one that carries the approach.
      if (detail < 2) abox(out, 'concrete', [Math.min(s * (FRAME - 0.18), s * (FRAME + 0.72)), foot - 0.6, q * RIBS - 0.21], [Math.max(s * (FRAME - 0.18), s * (FRAME + 0.72)), under, q * RIBS + 0.21], POST);
      else
        for (const [c, low] of [[0, foot - 0.6], [0.52, foot - 0.8]]) {
          const x = s * (FRAME + c);
          abox(out, 'concrete', [x - 0.19, low, q * RIBS - 0.21], [x + 0.19, under, q * RIBS + 0.21], POST);
        }
      if (detail > 1)
        for (const n of [0.5, 1.5, 2.5, 3.5, 4.5]) for (const c of n === 4.5 ? [0, 0.52] : [0]) beam(out, 'concrete', [s * (n * BAY + c), DECK - 1.02, q * (RIBS + 0.12)], [s * (n * BAY + c), DECK - SKIRT + 0.03, q * (HALF - 0.1)], 0.24, 0.2, POST, { sides: detail === 3 ? 4 : 3 });
    }
    if (detail === 0) continue;
    for (const c of detail === 1 ? [0.2] : [0, 0.52]) for (const d of [2.3, 5]) brace(out, s * (FRAME + c), DECK - d, 0.17, detail);
    brace(out, s * 2.86 * BAY, crown(2.86 * BAY) - 0.12, 0.2, detail);
    brace(out, s * (4.62 * BAY + 0.3), foot - 0.35, 0.3, 1);
    if (detail > 1) for (const n of [0.5, 1.5, 2.5, 3.5]) abox(out, 'concrete', [s * n * BAY - 0.16, DECK - 0.85, -RIBS + 0.1], [s * n * BAY + 0.16, DECK - 0.3, RIBS - 0.1], UNDER);
  }
}

function approaches(out, detail) {
  for (const s of [-1, 1]) {
    const box = (key, x0, y0, z0, x1, y1, z1, color, options) => abox(out, key, [Math.min(s * x0, s * x1), y0, z0], [Math.max(s * x0, s * x1), y1, z1], color, options);
    box('concrete', FRAME + 1.5, DECK - 7, -2.05, END, DECK - SKIRT + 0.02, 2.05, WALL);
    if (detail < 2) continue;
    // Marks of the boards on the walls.
    if (detail === 3) for (const q of [-1, 1]) for (let y = DECK - 6.6; y < DECK - 0.7; y += 0.62) box('concrete', FRAME + 1.49, y, q * 2.05 - 0.008, END + 0.01, y + 0.022, q * 2.05 + 0.008, UNDER);
  }
}

function deck(out, detail) {
  abox(out, 'concrete', [-END, DECK - SKIRT, -HALF], [END, DECK - 0.03, HALF], FASCIA);
  abox(out, 'road', [-END, DECK - 0.1, -1.95], [END, DECK, 1.95], ROAD, { bottom: false });
  if (detail < 2) return;
  for (const q of [-1, 1]) abox(out, 'road', [-END, DECK - 0.04, q * 1.98 - 0.17], [END, DECK + 0.15, q * 1.98 + 0.17], KERB, { bottom: false });
  if (detail === 3) for (let k = -2; k <= 2; k++) abox(out, 'road', [k * 3 * BAY - 0.012, DECK - 0.02, -1.8], [k * 3 * BAY + 0.012, DECK + 0.006, 1.8], JOINT, { bottom: false });
}

/** One bay of the balustrade between posts: a wall with 13 narrow slots with round heads under a heavy rail. */
function bay(out, x0, x1, z, detail) {
  abox(out, 'concrete', [x0, DECK - 0.05, z - 0.1], [x1, DECK + 0.24, z + 0.1], FASCIA);
  if (detail < 3) return abox(out, 'rail', [x0, DECK + 0.23, z - 0.05], [x1, DECK + 0.9, z + 0.05], PANEL);
  const count = 13,
    step = (x1 - x0) / count,
    gap = step * 0.24;
  abox(out, 'rail', [x0, DECK + 0.78, z - 0.05], [x1, DECK + 0.91, z + 0.05], PANEL);
  for (let i = 0; i <= count; i++) {
    const a = i === 0 ? x0 : x0 + (i - 0.5) * step + gap,
      b = i === count ? x1 : x0 + (i + 0.5) * step - gap;
    abox(out, 'rail', [a, DECK + 0.23, z - 0.05], [b, DECK + 0.79, z + 0.05], PANEL);
    if (i === count) continue;
    for (const s of [-1, 1]) {
      const y = DECK + 0.785,
        f = z + s * 0.05,
        mid = (b + b + 2 * gap) / 2;
      for (const [u, v] of [[b, b + gap * 0.55], [b + 2 * gap, b + 2 * gap - gap * 0.55]]) {
        const p = [[u, y, f], [u, y - 0.055, f], [v, y - 0.018, f], [v + (mid - v) * 0.5, y, f]];
        quad4(out, 'rail', ...((u < mid) === s > 0 ? p : [...p].reverse()), PANEL);
      }
    }
  }
}

function balustrade(out, detail) {
  for (const q of [-1, 1]) {
    const z = q * LINE;
    if (detail < 2) {
      abox(out, 'rail', [-END, DECK - 0.05, z - 0.09], [END, DECK + 0.9, z + 0.09], PANEL, { bottom: false });
      abox(out, 'rail', [-END, DECK + 0.88, z - 0.13], [END, DECK + 1.06, z + 0.13], TOP);
    } else {
      for (let i = 0; i < 13; i++) {
        const a = -END + i * BAY + 0.1,
          b = a + BAY - 0.2;
        bay(out, a, b, z, detail);
        abox(out, 'rail', [a, DECK + 0.89, z - 0.12], [b, DECK + 1.05, z + 0.12], TOP);
      }
      for (let i = 0; i <= 13; i++) {
        const pair = i === 2 || i === 11 ? [-0.2, 0.2] : [0];
        for (const c of pair) {
          const x = -END + i * BAY + c;
          abox(out, 'rail', [x - 0.17, DECK - SKIRT + 0.1, z - 0.17], [x + 0.17, DECK + 1.08, z + 0.17], FASCIA);
          solid(out, 'rail', [plate(x, DECK + 1.08, z, 0.2, 0.2), plate(x, DECK + 1.12, z, 0.2, 0.2), plate(x, DECK + 1.18, z, 0.06, 0.06)], TOP, { bottom: true });
        }
      }
    }
    // The ends curve out from the road.
    for (const s of [-1, 1]) {
      const r = 2.7,
        n = [2, 3, 6, 12][detail],
        angles = steps(0, 1.3, 1.3 / n),
        ring = (half, y0, y1) => (t) => [[-half, y0], [half, y0], [half, y1], [-half, y1]].map(([o, y]) => [s * (END + Math.sin(t) * (r - o)), y, q * (LINE + r - Math.cos(t) * (r - o))]);
      sweep(out, angles, ring(0.1, DECK - 1.4, DECK + 0.9), Array(4).fill(['rail', PANEL]), ['rail', PANEL]);
      sweep(out, angles, ring(0.13, DECK + 0.88, DECK + 1.06), Array(4).fill(['rail', TOP]), ['rail', TOP]);
    }
  }
}

function build(out, detail) {
  arch(out, detail);
  posts(out, detail);
  approaches(out, detail);
  deck(out, detail);
  balustrade(out, detail);
}
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['concrete', 'road', 'rail'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
