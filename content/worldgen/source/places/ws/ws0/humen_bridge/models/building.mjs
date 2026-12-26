/**
 * Humen Bridge over the Tiger's Mouth of the Pearl River, Guangdong (1997): the suspension bridge over the eastern
 * channel, with a main span of 888 m. Two pale concrete portals, each of two legs that lean together and three beams,
 * stand by an island in the river and at the foot of Weiyuan hill. The deck between them is a flat steel box, 35.6 m
 * wide, on pairs of ropes; beyond the portals the cables run straight to the ground and the road goes on over concrete
 * piers, to the west across the island and to the east into the hillside.
 *
 * Frame: origin at the middle of the main span, +X east to Humen and Weiyuan hill, -X to the island of Shang Hengdang
 * and Nansha, +Z on the southern, seaward side; Y = 0 is the water. The whole crossing is 4.6 km long; this is the
 * eastern 1.45 km of it, from the anchorage on the island to the hillside.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, face, lerp, mirrored, plate, post, rope, sheet, solid, stations, steps, sweep, through } from './span.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  rock: { slot: 'foundation', graph: 'stone', roughness: 0.98 },
  steel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.05 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};
const TOWER = rgb('d5d1c6'),
  BEAM = rgb('cbc7bb'),
  PANEL = rgb('b9b8b2'),
  CONCRETE = rgb('b4ada0'),
  SHADE = rgb('9d978b'),
  ROCK = rgb('6e6355'),
  BOX = rgb('a3a5a3'),
  SOFFIT = rgb('83868a'),
  CABLE = rgb('cfc9c3'),
  ROPE = rgb('c3c0bb'),
  CLAMP = rgb('9b8e88'),
  ASPHALT = rgb('5d5a59'),
  LINE = rgb('ebe9e2'),
  RED = rgb('a2402f'),
  RAIL = rgb('a88f6c'),
  GREEN = rgb('2d6a4c'),
  LAMP = rgb('a7a5a0'),
  SIGN = rgb('2f6d4f');

const T = 444, // towers
  WEST = -794, // last pier on the island
  EAST = 656, // where the road meets the hillside
  BANK = 600; // the deck lies on the ground from here
const SADDLE = 153,
  LOW = SADDLE - 84.6, // cables at midspan: a sag of 1/10.5
  PLANE = 16.5,
  TOP = 156.5;
const road = through([[WEST, 61.6], [-T, 63.8], [-220, 65.7], [0, 66.3], [220, 65.7], [T, 63.8], [540, 61.8], [EAST, 58.8]]);
const EDGE = 17.8, // tips of the steel box
  SIDE = 15.9; // half width of the concrete spans
const half = (x) => (Math.abs(x) < T ? 16.4 : SIDE);
/** Ends of the cables in the ground: x, height, offset. */
const ENDS = [[-792, 29.5, 18.6], [748, 61.5, 17.6]];
/** Middle of a cable: [x, y, |z|]. */
const cable = (x) => {
  if (Math.abs(x) <= T) return [x, LOW + (SADDLE - LOW) * Math.pow(x / T, 2), PLANE];
  const [e, y, z] = ENDS[x < 0 ? 0 : 1],
    t = (x - Math.sign(x) * T) / (e - Math.sign(x) * T);
  return [x, SADDLE + (y - SADDLE) * t - 5 * t * (1 - t), PLANE + (z - PLANE) * t];
};
const WESTERN = steps(-T, WEST, 50).slice(1); // piers over the water and the island
const EASTERN = [511, 560];

function deck(out, detail) {
  const step = [148, 74, 37, 24.67][detail],
    top = ['road', ASPHALT],
    side = ['steel', BOX],
    under = ['steel', SOFFIT];
  // Main span: flat box with sharp edges.
  const main = stations([-T, 0, T], step);
  if (detail === 0) sweep(out, main, (x) => mirrored([[-3.1, 11], [-1, EDGE], [0, 16.4]]).map(([y, u]) => [x, road(x) + y, u]), [side, side, top, side, side, under]);
  else {
    // The edges stop short of the legs of the towers.
    const wide = (x) => (T - Math.abs(x) < 4 ? 16.3 : EDGE);
    const xs = stations([-T, -T + 3.9, -T + 4.1, 0, T - 4.1, T - 3.9, T], step);
    sweep(out, xs, (x) => mirrored([[-3.1, 11], [-1.1, wide(x)], [-0.85, wide(x)], [0, 16.2]]).map(([y, u]) => [x, road(x) + y, u]), [side, side, side, top, side, side, side, under], ['steel', SOFFIT]);
  }
  // Concrete spans on either side: slab over deep girders, then the last piece on the ground.
  const wall = ['concrete', CONCRETE],
    below = ['concrete', SHADE];
  for (const [a, b] of [[WEST, -T], [T, BANK]]) {
    const xs = stations(a < 0 ? [a, ...WESTERN, b] : [a, ...EASTERN, b], detail < 2 ? 200 : 45),
      few = a < 0 ? [WEST, WESTERN[3], -T] : [T, BANK],
      list = detail < 2 ? few : xs;
    sweep(out, list, (x) => mirrored([[-2.6, 13.6], [-0.9, 13.6], [-0.6, SIDE], [0, SIDE]]).map(([y, u]) => [x, road(x) + y, u]), [wall, below, wall, top, wall, below, wall, below], ['concrete', SHADE]);
    if (detail > 1)
      for (const z of [-9.7, -5.8, -1.9, 1.9, 5.8, 9.7])
        for (let i = 1; i < list.length; i++) for (const d of [-0.55, 0.55]) face(out, 'concrete', [[list[i - 1], road(list[i - 1]) - 3.1, z + d], [list[i], road(list[i]) - 3.1, z + d], [list[i], road(list[i]) - 2.55, z + d], [list[i - 1], road(list[i - 1]) - 2.55, z + d]], [0, 0, d], SHADE);
  }
  sweep(out, [BANK, EAST], (x) => mirrored([[-14, SIDE], [0, SIDE]]).map(([y, u]) => [x, road(x) + y, u]), [wall, top, wall, below], ['concrete', SHADE]);
  abox(out, 'concrete', [BANK - 2, 40, -SIDE - 0.4], [BANK + 1.5, road(BANK) - 2.4, SIDE + 0.4], SHADE);
  if (detail === 0) return;
  fittings(out, detail);
}

/** Barriers, railings and lane marks. */
function fittings(out, detail) {
  const xs = stations([WEST, -T, 0, T, EAST], [0, 74, 49, 24.67][detail]);
  const strip = (key, u, y0, y1, color, a = WEST, b = EAST) => {
    const list = xs.filter((x) => x >= a - 0.01 && x <= b + 0.01);
    for (let i = 1; i < list.length; i++) sheet(out, key, [[list[i - 1], road(list[i - 1]) + y0, u], [list[i], road(list[i]) + y0, u], [list[i], road(list[i]) + y1, u], [list[i - 1], road(list[i - 1]) + y1, u]], color);
  };
  const solidStrip = (u, w, h, color, a, b) => {
    const list = xs.filter((x) => x >= a - 0.01 && x <= b + 0.01),
      look = ['concrete', color];
    sweep(out, list, (x) => [[x, road(x), u - w], [x, road(x) + h, u - w * 0.6], [x, road(x) + h, u + w * 0.6], [x, road(x), u + w]], [look, look, look, null], look);
  };
  for (const s of [-1, 1]) {
    if (detail === 1) {
      // One rail with about the area of the open railing: a full band turned the whole deck red from afar.
      strip('steel', s * 15.6, 0.8, 1.12, RED, -T, T);
      strip('concrete', s * 15.6, 0, 1.1, CONCRETE, WEST, -T);
      strip('concrete', s * 15.6, 0, 1.1, CONCRETE, T, EAST);
      continue;
    }
    // Concrete parapet with one rail on the approaches, red steel railing on the suspended deck.
    for (const [a, b] of [[WEST, -T], [T, EAST]]) {
      solidStrip(s * 15.5, 0.3, 0.75, CONCRETE, a, b);
      strip('steel', s * 15.5, 1.05, 1.2, RAIL, a, b);
      const pace = detail === 3 ? 3 : 9;
      for (let x = a + 1; x < b; x += pace) sheet(out, 'steel', [[x - 0.12, road(x) + 0.7, s * 15.5], [x + 0.12, road(x) + 0.7, s * 15.5], [x + 0.12, road(x) + 1.1, s * 15.5], [x - 0.12, road(x) + 1.1, s * 15.5]], RAIL);
    }
    for (const y of detail === 3 ? [0.35, 0.7, 1.05] : [0.5, 1.05]) strip('steel', s * 15.5, y, y + (detail === 3 ? 0.1 : 0.16), RED, -T, T);
    for (let x = -T + 1.5, pace = detail === 3 ? 3 : 9; x < T; x += pace) {
      const w = detail === 3 ? 0.09 : 0.16;
      sheet(out, 'steel', [[x - w, road(x), s * 15.5], [x + w, road(x), s * 15.5], [x + w, road(x) + 1.2, s * 15.5], [x - w, road(x) + 1.2, s * 15.5]], RED);
    }
  }
  // The middle: barrier, with green screens against glare on the approaches.
  if (detail === 1) strip('steel', 0, 0.45, 0.85, RED, -T, T);
  else {
    for (const u of [-0.55, 0.55]) {
      for (const y of detail === 3 ? [0.3, 0.68] : [0.45]) strip('steel', u, y, y + (detail === 3 ? 0.13 : 0.22), RED, -T, T);
      for (let x = -T + 1.5, pace = detail === 3 ? 3 : 9; x < T; x += pace) sheet(out, 'steel', [[x - 0.09, road(x), u], [x + 0.09, road(x), u], [x + 0.09, road(x) + 0.9, u], [x - 0.09, road(x) + 0.9, u]], RED);
      solidStrip(u, 0.22, 0.75, CONCRETE, WEST, -T);
      solidStrip(u, 0.22, 0.75, CONCRETE, T, EAST);
    }
    const pace = detail === 3 ? 1.5 : 4.5,
      w = detail === 3 ? 0.35 : 0.9;
    for (const [a, b] of [[WEST, -T], [T, EAST]]) for (let x = a + 1; x < b - 1; x += pace) sheet(out, 'steel', [[x - w, road(x) + 0.5, 0], [x + w, road(x) + 0.5, 0], [x + w, road(x) + 1.65, 0], [x - w, road(x) + 1.65, 0]], GREEN);
  }
  const w = detail === 3 ? 0.08 : detail === 2 ? 0.13 : 0.2;
  const flat = (a, b, z) => fan(out, 'paint', [[a, road(a) + 0.04, z + w], [b, road(b) + 0.04, z + w], [b, road(b) + 0.04, z - w], [a, road(a) + 0.04, z - w]], LINE);
  for (const z of [-12.6, -1.4, 1.4, 12.6]) for (let i = 1; i < xs.length; i++) flat(xs[i - 1], xs[i], z);
  if (detail === 1) return;
  const [dash, gap] = detail === 3 ? [6, 9] : [12, 26];
  for (const z of [-8.85, -5.1, 5.1, 8.85]) for (let i = 1; i < xs.length; i++) for (let x = xs[i - 1] + 0.5; x + dash < xs[i] + 0.1; x += dash + gap) flat(x, x + dash, z);
}

/** Strokes of the four characters of the name, on a unit square: [u0, v0, u1, v1] from the lower left. */
const NAME = [
  [[0.5, 1, 0.5, 0.8], [0.5, 0.92, 0.8, 0.92], [0.15, 0.78, 0.9, 0.78], [0.15, 0.78, 0.05, 0.1], [0.9, 0.78, 0.86, 0.66], [0.3, 0.62, 0.75, 0.62], [0.5, 0.74, 0.5, 0.5], [0.5, 0.48, 0.78, 0.48], [0.35, 0.38, 0.72, 0.38], [0.38, 0.38, 0.22, 0], [0.68, 0.38, 0.68, 0.05], [0.68, 0.05, 0.95, 0.05]],
  [[0.08, 1, 0.08, 0], [0.92, 1, 0.92, 0], [0.08, 1, 0.42, 1], [0.58, 1, 0.92, 1], [0.42, 1, 0.42, 0.58], [0.58, 1, 0.58, 0.58], [0.08, 0.79, 0.42, 0.79], [0.58, 0.79, 0.92, 0.79], [0.08, 0.58, 0.42, 0.58], [0.58, 0.58, 0.92, 0.58]],
  [[0.05, 0.68, 0.95, 0.68], [0.5, 1, 0.48, 0.62], [0.48, 0.62, 0.08, 0], [0.5, 0.62, 0.95, 0]],
  [[0.02, 0.7, 0.38, 0.7], [0.2, 1, 0.2, 0], [0.2, 0.66, 0.02, 0.32], [0.2, 0.66, 0.36, 0.42], [0.5, 0.94, 0.9, 1], [0.42, 0.82, 0.98, 0.82], [0.7, 0.96, 0.44, 0.58], [0.7, 0.82, 0.98, 0.58], [0.58, 0.68, 0.82, 0.68], [0.58, 0.56, 0.82, 0.56], [0.46, 0.44, 0.46, 0], [0.46, 0.44, 0.94, 0.44], [0.94, 0.44, 0.94, 0], [0.58, 0.3, 0.82, 0.3], [0.58, 0.12, 0.82, 0.12]],
];

/** One portal: s = -1 by the island, 1 under the hill. */
const LEG = [[-8, 22, 3.6, 3.1], [63, 19.7, 3.1, 2.9], [141, 16.9, 2.75, 2.8]];
const legAt = (y, k) => lerp(LEG.map((r) => [r[0], r[k]]), y);
function towers(out, detail) {
  for (const s of [-1, 1]) {
    const x = s * T;
    for (const q of [-1, 1]) {
      const ring = (y, more = 0) => plate(x, y, q * legAt(y, 1), legAt(y, 2) + more, legAt(y, 3));
      solid(out, 'concrete', [ring(-8), ring(63), ring(141)], TOWER, { top: false });
      // Head of the leg, wider along the bridge, where the cable passes over its saddle.
      const head = (y, hx) => plate(x, y, q * 16.6, hx, 2.95);
      solid(out, 'concrete', [head(139.5, 2.85), head(144.5, 4.15), head(TOP - 1.2, 4.15), plate(x, TOP, q * 16.6, 3.4, 2.6)], TOWER, { bottom: true });
      // Pile cap at the water.
      const cap = (y, k) => [[-1, 0.55], [-0.6, 1], [0.6, 1], [1, 0.55], [1, -0.55], [0.6, -1], [-0.6, -1], [-1, -0.55]].map(([a, b]) => [x + a * 9 * k, y, q * 21.8 + b * 7.6 * k]);
      if (detail === 0) solid(out, 'concrete', [plate(x, -8, q * 21.8, 8.5, 7), plate(x, 3.2, q * 21.8, 8.5, 7)], SHADE);
      else solid(out, 'concrete', [cap(-8, 1), cap(3.2, 1)], SHADE);
      if (detail === 0) continue;
      // Collars round the leg at the deck and at the beams, and the mast with its star of rods.
      const y0 = road(x) - 1.4;
      solid(out, 'concrete', [plate(x, y0, q * legAt(y0, 1), legAt(y0, 2) + 0.7, legAt(y0, 3) + 0.7), plate(x, y0 + 0.5, q * legAt(y0, 1), legAt(y0, 2) + 0.7, legAt(y0, 3) + 0.7)], BEAM, { bottom: true });
      const foot = plate(x, TOP, q * 16.6, 1.7, 1.7),
        neck = plate(x, TOP + 7.5, q * 16.6, 0.28, 0.28);
      if (detail === 1) {
        solid(out, 'steel', [foot, neck], LAMP);
        continue;
      }
      for (let i = 0; i < 4; i++) {
        const k = (i + 1) % 4,
          mid = (p, r, t) => p.map((v, m) => v + (r[m] - v) * t);
        beam(out, 'steel', foot[i], neck[i], 0.14, 0.14, LAMP, { sides: 3 });
        for (const [t, r] of [[0.02, 0.35], [0.35, 0.65], [0.65, 0.95]]) beam(out, 'steel', mid(foot[i], neck[i], t), mid(foot[k], neck[k], r), 0.08, 0.08, LAMP, { sides: 3 });
      }
      post(out, 'steel', [x, q * 16.6], TOP + 7.4, TOP + 12.5, 0.09, 3, LAMP);
      const rods = detail === 3 ? 9 : 5;
      for (let i = 0; i < rods; i++) {
        const w = (Math.PI * 2 * i) / rods;
        beam(out, 'steel', [x, TOP + 12.3, q * 16.6], [x + 1.6 * Math.cos(w), TOP + 13.6, q * 16.6 + 1.6 * Math.sin(w)], 0.05, 0.05, LAMP, { sides: 3 });
      }
    }
    // Beams: under the deck, half way up, and at the top with the name of the bridge.
    const tie = (y0, y1, hx, color) => {
      const z = (y) => legAt(y, 1) - legAt(y, 3) + 0.4;
      solid(out, 'concrete', [plate(x, y0, 0, hx, z(y0)), plate(x, y1, 0, hx, z(y1))], color, { bottom: true });
    };
    tie(road(x) - 11.6, road(x) - 3.2, 2.7, BEAM);
    tie(108.6, 113.6, 2.4, TOWER);
    tie(141.4, 148.3, 2.45, TOWER);
    if (detail > 1) {
      const fx = x + s * 2.51;
      for (let i = 0; i < 4; i++) {
        // Panels run from the left as seen by someone who drives on to the bridge.
        const z0 = s * (10.6 - i * 5.1);
        face(out, 'paint', [[fx, 142.3, z0], [fx, 142.3, z0 - s * 4.6], [fx, 147.5, z0 - s * 4.6], [fx, 147.5, z0]], [s, 0, 0], PANEL);
        for (const [a, b, c, d] of NAME[i]) {
          const p = [z0 - s * (0.5 + 3.6 * a), 142.8 + 4.2 * b],
            r = [z0 - s * (0.5 + 3.6 * c), 142.8 + 4.2 * d],
            l = Math.hypot(r[0] - p[0], r[1] - p[1]),
            n = [(-(r[1] - p[1]) / l) * 0.2, ((r[0] - p[0]) / l) * 0.2],
            gx = fx + s * 0.05;
          face(out, 'paint', [[gx, p[1] + n[1], p[0] + n[0]], [gx, r[1] + n[1], r[0] + n[0]], [gx, r[1] - n[1], r[0] - n[0]], [gx, p[1] - n[1], p[0] - n[0]]], [s, 0, 0], RED);
        }
      }
      for (const [y, z] of [[148.3, 13.4], [113.6, 14.9]]) for (const d of [-2.25, 2.25]) {
        for (const h of [0.55, 1.1]) beam(out, 'steel', [x + d, y + h, -z], [x + d, y + h, z], 0.07, 0.07, LAMP, { sides: 3 });
        for (const u of steps(-z, z, detail === 3 ? 2.5 : 6)) post(out, 'steel', [x + d, u], y, y + 1.1, 0.05, 3, LAMP);
      }
    }
  }
  // Rocks heaped round the feet by the island, longer behind the northern one.
  if (detail > 0) {
    const heap = (x0, x1, z, w) => {
      const n = 9,
        ring = (y, k) => Array.from({ length: n }, (_, i) => {
          const a = (2 * Math.PI * i) / n,
            r = 0.86 + 0.14 * Math.cos(i * 2.4);
          return [(x0 + x1) / 2 + Math.cos(a) * r * k * ((x1 - x0) / 2), y, z + Math.sin(a) * r * k * w];
        });
      solid(out, 'rock', [ring(-6, 1.15), ring(0.4, 1), ring(2.1, 0.8)], ROCK);
    };
    heap(-T - 46, -T + 13, -21.8, 13);
    heap(-T - 14, -T + 13, 21.8, 12);
  }
}

/** Piers of the concrete spans, and the anchorages. */
function piers(out, detail) {
  const bent = (x, foot) => {
    const y = road(x) - 2.6;
    for (const z of [-8, 8]) {
      if (detail === 0) sheet(out, 'concrete', [[x, foot, z - 2], [x, foot, z + 2], [x, y, z + 2], [x, y, z - 2]], CONCRETE);
      if (detail === 0) sheet(out, 'concrete', [[x - 1.2, foot, z], [x + 1.2, foot, z], [x + 1.2, y, z], [x - 1.2, y, z]], CONCRETE);
      else solid(out, 'concrete', [plate(x, foot, z, 1.25, 1.9), plate(x, y - 1.2, z, 1.25, 1.9)], CONCRETE, { top: false });
    }
    if (detail === 0) return;
    solid(out, 'concrete', [plate(x, y - 2.2, 0, 1.4, 10.4), plate(x, y - 1.1, 0, 1.4, 13.4), plate(x, y + 0.02, 0, 1.4, 13.4)], CONCRETE, { bottom: true });
    if (foot < -4 && detail > 1) solid(out, 'concrete', [plate(x, foot, 0, 3.4, 12), plate(x, 1.6, 0, 3.4, 12)], SHADE);
  };
  for (const x of WESTERN) bent(x, x > -735 ? -8 : -4);
  for (const x of EASTERN) bent(x, x < 520 ? -4 : 12);
  // On the island: a tall block on each side of the piers, its front sloping up to where the cable goes in.
  const [w, e] = ENDS;
  for (const q of [-1, 1]) {
    const [a, b] = [q * 13.8, q * 27],
      prism = (pts, x) => pts.map(([dx, y]) => [x + dx, y]);
    const outline = prism([[14, -5], [14, 13], [3, 33.5], [-30, 36.5], [-34, 36.5], [-34, -5]], w[0]);
    const flat = (z) => outline.map(([x, y]) => [x, y, z]);
    solid(out, 'concrete', [flat(Math.min(a, b)), flat(Math.max(a, b))], TOWER, { bottom: true });
    if (detail > 1) abox(out, 'concrete', [w[0] - 1, w[1] - 2.4, q * w[2] - 2.2], [w[0] + 7, w[1] + 2.2, q * w[2] + 2.2], BEAM, { bottom: true });
    // In the hillside only the collar of the anchorage shows beside the road.
    abox(out, 'concrete', [e[0] - 3, 46, q * e[2] - 3], [e[0] + 14, 63.8, q * e[2] + 3], CONCRETE);
  }
}

/** Main cables, their clamps and hand ropes, and pairs of hangers. */
function cables(out, detail) {
  const sides = [3, 4, 6, 8][detail],
    r = [0.75, 0.55, 0.42, 0.42][detail];
  const line = (a, b, step, q, dy = 0, dz = 0) => steps(a, b, step).map((x) => cable(x)).map(([x, y, z]) => [x, y + dy, q * z + dz]);
  for (const q of [-1, 1]) {
    const step = [111, 55, 32, 22][detail];
    if (detail === 0) {
      for (const [a, b] of [[ENDS[0][0], -T], [-T, T], [T, ENDS[1][0]]]) {
        const p = line(a, b, b - a > 400 ? step : 400, q);
        for (let i = 1; i < p.length; i++) beam(out, 'steel', p[i - 1], p[i], 0, 1.5, CABLE, { sides: 2 });
      }
    } else for (const [a, b] of [[ENDS[0][0], -T], [-T, T], [T, ENDS[1][0]]]) rope(out, 'steel', line(a, b, b - a > 400 ? step : 60, q), r, sides, CABLE);
    if (detail > 1)
      for (const [a, b] of [[ENDS[0][0] + 30, -T], [-T, T], [T, ENDS[1][0] - 20]])
        for (const dz of [-0.45, 0.45]) {
          const p = line(a, b, b - a > 400 ? step * 1.5 : 90, q, 1.3, dz);
          for (let i = 1; i < p.length; i++) beam(out, 'steel', p[i - 1], p[i], 0, detail === 3 ? 0.05 : 0.09, LAMP, { sides: 2 });
        }
    // Hangers every 12 m, two ropes each.
    const pace = [74, 24, 12, 12][detail];
    for (let x = -T + (detail === 0 ? 74 : 12); x < T - 1; x += pace) {
      const [, y] = cable(x),
        foot = road(x) - 0.7,
        z = q * PLANE;
      if (detail < 2) sheet(out, 'steel', [[x - 0.22, foot, z], [x + 0.22, foot, z], [x + 0.22, y, z], [x - 0.22, y, z]], ROPE);
      else
        for (const d of [-0.3, 0.3]) {
          if (detail === 2) sheet(out, 'steel', [[x + d - 0.06, foot, z], [x + d + 0.06, foot, z], [x + d + 0.06, y, z], [x + d - 0.06, y, z]], ROPE);
          else post(out, 'steel', [x + d, z], foot, y, 0.055, 3, ROPE);
        }
      if (detail < 3) continue;
      const e = 0.5,
        at = (d) => {
          const [cx, cy] = cable(x + d);
          return [cx, cy, z];
        };
      rope(out, 'steel', [at(-e), at(e)], 0.5, 6, CLAMP);
      for (const dz of [-0.45, 0.45]) beam(out, 'steel', [x, y, z + dz], [x, y + 1.3, z + dz], 0.06, 0.06, LAMP, { sides: 3 });
    }
    if (detail === 3)
      for (const [a, b] of [[ENDS[0][0] + 30, -T - 12], [T + 12, ENDS[1][0] - 20]])
        for (const x of steps(a, b, 24)) {
          const [, y, z] = cable(x);
          rope(out, 'steel', [cable(x - 0.5), cable(x + 0.5)].map((p) => [p[0], p[1], q * p[2]]), 0.5, 6, CLAMP);
          for (const dz of [-0.45, 0.45]) beam(out, 'steel', [x, y, q * z + dz], [x, y + 1.3, q * z + dz], 0.06, 0.06, LAMP, { sides: 3 });
        }
  }
}

/** Lamps along both edges and a sign gantry before the eastern portal. */
function furniture(out, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? 6 : 3;
  for (let x = WEST + 18; x < EAST; x += 37)
    for (const q of [-1, 1]) {
      if (Math.abs(Math.abs(x) - T) < 6) continue;
      const y = road(x),
        z = q * (half(x) - 0.75);
      post(out, 'steel', [x, z], y + 0.3, y + 11, 0.11, n, LAMP, { r1: 0.07 });
      beam(out, 'steel', [x, y + 10.9, z], [x, y + 11.1, z - q * 1.8], 0.09, 0.09, LAMP, { sides: 3 });
      beam(out, 'steel', [x, y + 11.1, z - q * 1.6], [x, y + 11.1, z - q * 2.5], 0.34, 0.16, LAMP, { ends: true });
    }
  const x = 610,
    y = road(x);
  for (const z of [0.9, 15.1]) beam(out, 'steel', [x, y, z], [x, y + 7.6, z], 0.35, 0.35, SOFFIT, { ends: true });
  for (const h of [6.4, 7.4]) beam(out, 'steel', [x, y + h, 0.9], [x, y + h, 15.1], 0.22, 0.22, SOFFIT);
  for (const [a, b] of [[1.6, 5.4], [6, 9.6], [10.2, 14.4]]) abox(out, 'paint', [x + 0.2, y + 5.5, a], [x + 0.35, y + 8.4, b], SIGN, { bottom: true });
}

function build(out, detail) {
  towers(out, detail);
  piers(out, detail);
  deck(out, detail);
  cables(out, detail);
  furniture(out, detail);
}
/** For the placement record and its checks. */
export const frame = { T, WEST, EAST, SIDE, half, road, ENDS };
export const parts = { towers, piers, deck, cables, furniture };
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['rock', 'concrete', 'steel', 'road', 'paint'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
