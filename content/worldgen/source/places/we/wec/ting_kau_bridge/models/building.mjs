/**
 * Ting Kau Bridge, Hong Kong (Schlaich Bergermann and Partner, 1998): a cable-stayed bridge of four spans on three
 * masts, 127 + 448 + 475 + 127 m. Each mast is a single slim leg that stands in the slot between two separate decks and
 * is held sideways like the mast of a yacht: transverse cables run from its head to steel arms under the decks and back
 * to its foot. The middle mast is steadied lengthwise by cables from its top to the feet of the other two. The cables
 * anchor in yellow steel housings at the mast heads; the edge girders of the decks are yellow too.
 *
 * Frame: origin at the middle mast (on a small island in the Rambler Channel), +X along the bridge to Tsing Yi, -X to
 * Ting Kau, +Z on the south-western side; Y = 0 is sea level.
 * Spans and heights are published; widths are scaled from photographs.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, plate, post, rope, sheet, solid, stations, steps, sweep, through } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  dark: { slot: 'foundation', graph: 'metal_painted', roughness: 0.8 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  steel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.5, metallic: 0.1 },
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const CONCRETE = rgb('c0bcb0'),
  SHADE = rgb('aeaa9f'),
  BASE = rgb('b7b1a2'),
  YELLOW = rgb('e9b512'),
  SOFFIT = rgb('54595b'),
  WHITE = rgb('e6e8e7'),
  CABLE = rgb('dfe3e3'),
  ASPHALT = rgb('54565a'),
  LINE = rgb('ecece6'),
  LAMP = rgb('b4babb'),
  BLACK = rgb('26292b'),
  GREEN = rgb('1f7a62');

const WEST = -575,
  EAST = 602;
/**
 * The masts: station, top, half sizes along x and z of the lower shaft and of the shaft under the decks, half length of
 * the slim part over them (at the decks, under the housings), housing (half length, height), foot, shelf and stays on
 * either side. Seen from the side a mast is about 8 m wide from foot to head; seen along the road it steps in twice.
 */
const MASTS = [
  { x: -448, top: 173.3, low: [4.3, 7.6], mid: [4, 5.9], mast: [3.8, 3.5], cap: [2.45, 22.5], foot: -8, ledge: 43, back: [], fore: [] },
  { x: 0, top: 201.5, low: [5.1, 8.9], mid: [4.8, 7], mast: [4.6, 3.9], cap: [2.7, 31.5], foot: -8, ledge: 41, back: [], fore: [] },
  { x: 475, top: 163.3, low: [4.5, 6.4], mid: [4.1, 5.4], mast: [3.8, 3.5], cap: [2.45, 25], foot: -8, ledge: 41, back: [], fore: [] },
];
const [TING, MID, YI] = MASTS;
const every = (n, step) => Array.from({ length: n }, (_, i) => (i + 1) * step);
// 14 + 14, 18 + 18 and 16 + 16 stays in each of the four planes: the published 384 in all.
TING.back = [...every(7, 13.5), 102, 107, 111, 115, 118.5, 121.5, 124.5];
TING.fore = every(14, 13.5);
MID.back = every(18, 13.5);
MID.fore = every(18, 13.9);
YI.back = every(16, 13.5);
YI.fore = [...every(6, 13.5), 88, 94, 99, 104, 108, 112, 115.5, 119, 122, 125];

const road = through([[WEST, 76.6], [-448, 75.2], [0, 70], [475, 64], [EAST, 59.6]]);
const IN = 3.25, // slot between the decks, half
  OUT = 22; // outer edges
const HZ = 3, // half width of the slim masts
  BOX = 1.4, // how far the housings stand out from them
  CABLES = HZ + 0.8, // where the stays leave the housings
  ARM = 27; // tips of the transverse arms
const under = (x) => road(x) - 1.9;

/** Rounded plan of a shaft with n corners; four give a plain rectangle. */
const oval = (x, y, hx, hz, n) => {
  if (n === 4) return plate(x, y, 0, hx, hz);
  return Array.from({ length: n }, (_, i) => {
    const w = (2 * Math.PI * (i + 0.5)) / n,
      c = Math.cos(w),
      s = Math.sin(w);
    return [x + hx * Math.sign(c) * Math.pow(Math.abs(c), 0.62), y, hz * Math.sign(s) * Math.pow(Math.abs(s), 0.62)];
  });
};

function decks(out, detail) {
  const xs = detail === 0 ? [WEST, -224, 0, 237, 475, EAST] : stations([WEST, -448, 0, 475, EAST], [0, 75, 40, 27][detail]);
  const yellow = ['steel', YELLOW],
    soffit = ['dark', SOFFIT],
    top = ['road', ASPHALT];
  for (const q of [-1, 1]) {
    const [a, b] = q < 0 ? [-OUT, -IN] : [IN, OUT];
    if (detail < 2) sweep(out, xs, (x) => [[x, under(x), a], [x, road(x), a], [x, road(x), b], [x, under(x), b]], [yellow, top, yellow, soffit], ['steel', YELLOW]);
    else {
      // Edge girders with a sill on top; the soffit lies back between them.
      const w = 0.55;
      sweep(
        out,
        xs,
        (x) => {
          const y = road(x);
          return [[x, y - 1.9, a], [x, y + 0.18, a], [x, y + 0.18, a + w], [x, y, a + w], [x, y, b - w], [x, y + 0.18, b - w], [x, y + 0.18, b], [x, y - 1.9, b], [x, y - 1.9, b - w], [x, y - 0.6, b - w], [x, y - 0.6, a + w], [x, y - 1.9, a + w]];
        },
        [yellow, yellow, yellow, top, yellow, yellow, yellow, yellow, soffit, soffit, soffit, yellow],
      );
      for (const x of [WEST, EAST]) {
        const y = road(x);
        sheet(out, 'steel', [[x, y - 1.9, a], [x, y - 1.9, b], [x, y + 0.01, b], [x, y + 0.01, a]], YELLOW);
      }
      // Cross girders under each deck.
      const pace = detail === 3 ? 4.5 : 27;
      for (let x = WEST + pace; x < EAST - 1; x += pace) {
        const y = road(x);
        sheet(out, 'dark', [[x, y - 1.7, a + w], [x, y - 1.7, b - w], [x, y - 0.55, b - w], [x, y - 0.55, a + w]], SOFFIT);
      }
    }
  }
  if (detail === 0) return;
  // Beams that tie the decks together over the slot.
  const pace = detail === 1 ? 40.5 : 13.5;
  for (let x = WEST + 6; x < EAST - 2; x += pace) {
    if (MASTS.some((m) => Math.abs(m.x - x) < 6)) continue;
    const y = road(x);
    abox(out, 'steel', [x - 0.3, y - 1.7, -IN - 0.05], [x + 0.3, y - 0.3, IN + 0.05], YELLOW, { bottom: true });
  }
  if (detail === 1) {
    for (const z of [-OUT + 0.2, -IN - 0.2, IN + 0.2, OUT - 0.2]) for (let i = 1; i < xs.length; i++) sheet(out, 'steel', [[xs[i - 1], road(xs[i - 1]), z], [xs[i], road(xs[i]), z], [xs[i], road(xs[i]) + 1, z], [xs[i - 1], road(xs[i - 1]) + 1, z]], WHITE);
    return;
  }
  // Barriers: stout white posts with lighter ones between and wires through them.
  for (const [z, d] of [[-OUT, 1], [-IN, -1], [IN, 1], [OUT, -1]]) {
    const u = z + d * 0.28,
      long = (y0, h) => {
        for (let i = 1; i < xs.length; i++) sheet(out, 'steel', [[xs[i - 1], road(xs[i - 1]) + y0, u], [xs[i], road(xs[i]) + y0, u], [xs[i], road(xs[i]) + y0 + h, u], [xs[i - 1], road(xs[i - 1]) + y0 + h, u]], WHITE);
      };
    for (const y of detail === 3 ? [0.4, 0.62, 0.84, 1.06, 1.28] : [0.5, 1.05]) long(y, detail === 3 ? 0.05 : 0.12);
    const gap = detail === 3 ? 9 : 13.5;
    for (let x = WEST + 1; x < EAST; x += gap) {
      if (detail === 2) {
        sheet(out, 'steel', [[x - 0.25, road(x) + 0.16, u], [x + 0.25, road(x) + 0.16, u], [x + 0.25, road(x) + 1.6, u], [x - 0.25, road(x) + 1.6, u]], WHITE);
        continue;
      }
      abox(out, 'steel', [x - 0.22, road(x) + 0.16, u - 0.14], [x + 0.22, road(x) + 1.6, u + 0.14], WHITE);
        for (const e of [2.25, 4.5, 6.75]) {
          if (x + e < EAST) sheet(out, 'steel', [[x + e - 0.05, road(x + e) + 0.16, u], [x + e + 0.05, road(x + e) + 0.16, u], [x + e + 0.05, road(x + e) + 1.4, u], [x + e - 0.05, road(x + e) + 1.4, u]], WHITE);
        }
    }
  }
  // Three lanes and a hard shoulder on each deck.
  const w = detail === 3 ? 0.08 : 0.13;
  const flat = (a, b, z) => fan(out, 'paint', [[a, road(a) + 0.03, z + w], [b, road(b) + 0.03, z + w], [b, road(b) + 0.03, z - w], [a, road(a) + 0.03, z - w]], LINE);
  const [dash, gap] = detail === 3 ? [3, 9] : [9, 27];
  for (const q of [-1, 1]) {
    for (const z of [4.3, 15.4]) for (let i = 1; i < xs.length; i++) flat(xs[i - 1], xs[i], q * z);
    for (const z of [8, 11.7]) for (let i = 1; i < xs.length; i++) for (let x = xs[i - 1] + 0.5; x + dash < xs[i]; x += dash + gap) flat(x, x + dash, q * z);
  }
}

/** The slim masts between the decks, wider shafts below them, and the yellow housings of the cables. */
function masts(out, detail) {
  const n = [4, 8, 12, 20][detail];
  for (const m of MASTS) {
    const { x, top, low, mid, mast, cap, foot, ledge } = m,
      seat = under(x) - 0.6,
      head = top - 1.6,
      hem = head - cap[1];
    // Lower shaft with a shelf where the transverse cables come down, then the shaft under the decks.
    solid(out, 'concrete', [oval(x, foot, ...low, n), oval(x, ledge, ...low, n)], BASE);
    solid(out, 'concrete', [oval(x, ledge - 0.4, ...mid, n), oval(x, seat, ...mid, n)], CONCRETE);
    // Mast: it draws in a little towards the housings.
    solid(out, 'concrete', [[seat, mast[0]], [hem, mast[1]], [top, mast[1]]].map(([y, hx]) => oval(x, y, hx, HZ, n)), CONCRETE);
    // Housings on both broad faces: tall boxes with the upper corners cut off.
    for (const q of [-1, 1]) {
      const [a, b] = [q * (HZ - 0.4), q * (HZ + BOX)],
        h = cap[0];
      if (detail < 2) {
        abox(out, 'steel', [x - h, hem, Math.min(a, b)], [x + h, head, Math.max(a, b)], YELLOW, { bottom: true });
        continue;
      }
      const rim = [[-h, hem], [h, hem], [h, head - 1.5], [h - 1.3, head], [1.3 - h, head], [-h, head - 1.5]];
      fan(out, 'steel', (q > 0 ? rim : [...rim].reverse()).map(([u, y]) => [x + u, y, b]), YELLOW);
      for (let i = 0; i < rim.length; i++) {
        const [s, t] = [rim[i], rim[(i + 1) % rim.length]],
          side = [[x + s[0], s[1], a], [x + t[0], t[1], a], [x + t[0], t[1], b], [x + s[0], s[1], b]];
        sheet(out, 'steel', q > 0 ? side : side.reverse(), YELLOW);
      }
      // Rows of anchorages along the edges.
      if (detail === 2) {
        for (const s of [-1, 1]) abox(out, 'dark', [x + s * h - 0.15, hem + 0.8, q * CABLES - 0.3], [x + s * h + 0.15, head - 1.6, q * CABLES + 0.3], BLACK);
        continue;
      }
      const count = Math.max(m.back.length, m.fore.length);
      for (const s of [-1, 1])
        for (let i = 0; i < count; i++) {
          const y = hem + 1.2 + ((cap[1] - 3.2) * i) / (count - 1),
            u = x + s * h;
          abox(out, 'dark', [Math.min(u, u + s * 0.25), y - 0.35, q * CABLES - 0.4], [Math.max(u, u + s * 0.25), y + 0.35, q * CABLES + 0.4], SOFFIT, { bottom: true });
        }
    }
    if (detail > 0) post(out, 'steel', [x, 0], top, top + 7, 0.12, 3, LAMP);
    if (detail < 2) continue;
    // Railing round the top, and the ladder doors on the shaft.
    const ring = oval(x, top, mast[1] - 0.2, HZ - 0.2, 12);
    for (let i = 0; i < 12; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % 12]];
      for (const y of [0.55, 1.1]) beam(out, 'steel', [a[0], top + y, a[2]], [b[0], top + y, b[2]], 0.06, 0.06, LAMP, { sides: 3 });
      post(out, 'steel', [a[0], a[2]], top, top + 1.1, 0.04, 3, LAMP);
    }
  }
  // Tsing Yi: the round-ended concrete platform the mast stands on, at the water.
  solid(out, 'concrete', [oval(YI.x + 6, -8, 24, 20, n), oval(YI.x + 6, 9.6, 24, 20, n)], BASE);
  if (detail > 1) {
    const ring = oval(YI.x + 6, 9.6, 23.8, 19.8, n);
    for (let i = 0; i < n; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % n]];
      sheet(out, 'steel', [a, b, [b[0], 10.7, b[2]], [a[0], 10.7, a[2]]].map((p, k) => (k < 2 ? [p[0], 10.6, p[2]] : p)), LAMP);
      const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 3));
      for (let k = 0; k < count; k++) post(out, 'steel', [a[0] + ((b[0] - a[0]) * k) / count, a[2] + ((b[2] - a[2]) * k) / count], 9.6, 10.7, 0.05, 3, LAMP);
    }
  }
  // The middle mast's foot stands in a low plinth on its island.
  solid(out, 'concrete', [oval(0, -8, 9, 11, n), oval(0, 2.4, 9, 11, n)], SHADE);
}

/** Stays in four planes, both edges of both decks; the transverse stays with their arms; the long steadying cables. */
function cables(out, detail) {
  const draw = (a, b, r, sides) => {
    if (detail < 2) beam(out, 'steel', a, b, 0, 2 * r, CABLE, { sides: 2 });
    else beam(out, 'steel', a, b, 2 * r, 2 * r, CABLE, { sides });
  };
  const planes = detail === 0 ? [-OUT + 0.3, OUT - 0.3] : [-OUT + 0.3, -IN - 0.3, IN + 0.3, OUT - 0.3];
  for (const m of MASTS) {
    const hem = m.top - 1.6 - m.cap[1];
    for (const [s, list] of [[-1, m.back], [1, m.fore]])
      for (const [i, d] of list.entries()) {
        const last = i === list.length - 1;
        if (detail === 0 && !(last || i % 4 === 1)) continue;
        if (detail === 1 && !(last || i % 2 === 0)) continue;
        const y = hem + 1.2 + ((m.cap[1] - 3.2) * i) / (list.length - 1),
          x = m.x + s * d;
        for (const z of planes) {
          draw([m.x + s * (m.cap[0] + 0.1), y, Math.sign(z) * CABLES], [x, road(x) + 0.3, z], [0.24, 0.16, 0.11, 0.09][detail], 3);
          if (detail < 3) continue;
          // Yellow bracket at the deck and the thicker sleeve over it.
          const inner = z - Math.sign(z) * (Math.abs(z) > 10 ? -0.25 : 0.25);
          abox(out, 'steel', [x - 0.9, road(x) + 0.1, inner - 0.2], [x + 0.9, road(x) + 0.75, inner + 0.2], YELLOW);
          const t = 5 / Math.hypot(d, y - road(x)),
            p = [x, road(x) + 0.3, z],
            e = [m.x + s * m.cap[0], y, Math.sign(z) * CABLES];
          beam(out, 'steel', p, p.map((v, k) => v + (e[k] - v) * t), 0.32, 0.32, WHITE, { sides: 4, ends: true });
        }
      }
    // Transverse stays: head, arm tip, shelf of the shaft.
    const y = road(m.x) - 2.6,
      along = detail === 0 ? [0] : detail === 1 ? [-0.8, 0.8] : [-1.2, -0.4, 0.4, 1.2];
    for (const q of [-1, 1]) {
      for (const u of along) {
        draw([m.x + u * 0.8, hem + 0.1, q * CABLES], [m.x + u, y, q * ARM], [0.32, 0.22, 0.13, 0.11][detail], 4);
        draw([m.x + u, y, q * ARM], [m.x + u * 0.8, m.ledge + 0.4, q * (m.mid[1] + 0.3)], [0.32, 0.22, 0.13, 0.11][detail], 4);
      }
      const wide = detail === 0 ? 1.2 : 0.9;
      if (detail === 0) {
        beam(out, 'steel', [m.x, y, q * (m.mid[1] - 0.5)], [m.x, y, q * ARM], wide, wide, WHITE, { sides: 2 });
        continue;
      }
      for (const u of detail === 1 ? [0] : [-1.5, 1.5]) beam(out, 'steel', [m.x + u, y, q * (m.mid[1] - 0.6)], [m.x + u * 0.8, y, q * (ARM - 0.2)], wide * 0.8, wide, WHITE);
      if (detail < 2) continue;
      abox(out, 'steel', [m.x - 1.8, y - 0.7, q * ARM - 0.6], [m.x + 1.8, y + 0.7, q * ARM + 0.6], WHITE, { bottom: true });
      for (const z of [12, 18]) beam(out, 'steel', [m.x - 1.5, y, q * z], [m.x + 1.5, y, q * z], 0.4, 0.4, WHITE);
      // Bearings of the decks on the shaft.
      for (const u of [-2.6, 2.6]) abox(out, 'dark', [m.x + u - 0.7, under(m.x) - 0.7, q * 3.6 - 0.7], [m.x + u + 0.7, under(m.x) + 0.01, q * 3.6 + 0.7], BLACK);
    }
  }
  // From the top of the middle mast to the feet of its neighbours, sagging a little.
  for (const m of [TING, YI]) {
    const s = Math.sign(m.x),
      a = [s * 3.7, MID.top - 1.2],
      b = [m.x - s * 4.5, road(m.x) + 0.6];
    const xs = steps(0, 1, [0.25, 0.25, 0.125, 0.0625][detail]);
    const line = (z, w) => xs.map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 40 * t * (1 - t) + w, z * (0.8 + 0.2 * t)]);
    for (const q of [-1, 1]) {
      if (detail === 0) {
        const p = line(q * 2.6, 0);
        for (let i = 1; i < p.length; i++) beam(out, 'steel', p[i - 1], p[i], 0, 0.8, CABLE, { sides: 2 });
        continue;
      }
      for (const [dz, dy] of detail === 1 ? [[0, 0]] : [[-0.35, -0.3], [0.35, 0.3]]) rope(out, 'steel', line(q * 2.35 + dz, dy), [0, 0.28, 0.17, 0.15][detail], detail === 3 ? 5 : 3, CABLE);
    }
  }
}

/** Pier pair at the Ting Kau end, abutment in the hillside at Tsing Yi. */
function ends(out, detail) {
  const x = WEST + 1.6,
    y = under(WEST);
  for (const q of [-1, 1]) {
    solid(out, 'concrete', [plate(x, -4, q * 12, 1.9, 3.6), plate(x, y - 7, q * 12, 1.7, 3.2)], CONCRETE, { top: false });
    solid(out, 'concrete', [plate(x, y - 7, q * 12, 1.7, 3.2), plate(x, y - 4.4, q * 12, 2.4, 6.6), plate(x, y - (detail > 1 ? 1.1 : 0), q * 12, 2.4, 6.6)], CONCRETE);
    if (detail > 1) for (const u of [-5, 5]) abox(out, 'steel', [x - 1, y - 1.2, q * 12 + u - 0.9], [x + 1, y + 0.02, q * 12 + u + 0.9], YELLOW);
  }
  abox(out, 'concrete', [EAST - 3.4, 40, -OUT - 0.6], [EAST, under(EAST) + 0.01, OUT + 0.6], SHADE);
  if (detail > 1) for (const q of [-1, 1]) abox(out, 'concrete', [EAST - 3.4, 42, q > 0 ? OUT + 0.05 : -OUT - 0.6], [EAST + 0.2, road(EAST) + 0.9, q > 0 ? OUT + 0.6 : -OUT - 0.05], SHADE);
}

/** Lamp posts along the slot, and gantries with signs. */
function furniture(out, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? 6 : 3;
  for (let x = WEST + 20; x < EAST - 5; x += 36)
    for (const q of [-1, 1]) {
      const z = q * (IN + 0.75),
        y = road(x);
      if (MASTS.some((m) => Math.abs(m.x - x) < 4)) continue;
      post(out, 'steel', [x, z], y, y + 11.5, 0.11, n, LAMP, { r1: 0.07 });
      beam(out, 'steel', [x, y + 11.4, z], [x, y + 11.6, z + q * 2.2], 0.08, 0.08, LAMP, { sides: 3 });
      beam(out, 'steel', [x, y + 11.6, z + q * 2], [x, y + 11.6, z + q * 2.9], 0.34, 0.16, LAMP, { ends: true });
    }
  for (const [x, q, sign] of [[-436, 1, BLACK], [14, 1, BLACK], [488, 1, BLACK], [-462, -1, BLACK], [-14, -1, BLACK], [461, -1, BLACK], [70, -1, GREEN], [-380, -1, GREEN], [430, 1, GREEN]]) {
    const y = road(x);
    for (const z of [IN + 0.9, OUT - 0.9]) beam(out, 'steel', [x, y, q * z], [x, y + 7, q * z], 0.4, 0.4, SOFFIT, { ends: true });
    for (const h of [6.1, 6.9]) beam(out, 'steel', [x, y + h, q * (IN + 0.9)], [x, y + h, q * (OUT - 0.9)], 0.25, 0.25, SOFFIT);
    const [a, b] = sign === GREEN ? [6, 12] : [6, 16];
    abox(out, 'paint', [x - 0.25, y + 5.6, q > 0 ? a : -b], [x + 0.25, y + 8.4, q > 0 ? b : -a], sign, { bottom: true });
  }
}

function build(out, detail) {
  masts(out, detail);
  ends(out, detail);
  decks(out, detail);
  cables(out, detail);
  furniture(out, detail);
}
/** For the placement record and its checks. */
export const frame = { WEST, EAST, OUT, road, MASTS };
export const parts = { masts, ends, decks, cables, furniture };
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['dark', 'concrete', 'steel', 'road', 'paint'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
