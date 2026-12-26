/** Estádio 11 de Novembro: the toothed steel shell on its struts, the seats, the track and the pitch. */
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.11, roughness: 0.67 },
  rail: { slot: 'trim', graph: 'metal_painted', metallic: 0.15, roughness: 0.62 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.32 },
  surface: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.84 },
};

/** Outer and inner ring of OSM relation 4559788, paired vertex by vertex, model meters. */
const footprint = [
  { outer: [-63.917, 114.86], inner: [-55, 63.883] },
  { outer: [-81.973, 110.517], inner: [-65.019, 61.475] },
  { outer: [-99.116, 103.391], inner: [-74.815, 57.407] },
  { outer: [-114.946, 93.671], inner: [-83.854, 51.854] },
  { outer: [-129.05, 81.598], inner: [-91.914, 44.949] },
  { outer: [-141.084, 67.457], inner: [-98.793, 36.878] },
  { outer: [-150.757, 51.612], inner: [-104.315, 27.817] },
  { outer: [-157.826, 34.437], inner: [-108.356, 18.009] },
  { outer: [-162.123, 16.381], inner: [-110.816, 7.684] },
  { outer: [-163.537, -2.136], inner: [-111.617, -2.894] },
  { outer: [-162.023, -20.641], inner: [-110.76, -13.461] },
  { outer: [-157.637, -38.686], inner: [-108.256, -23.775] },
  { outer: [-150.479, -55.817], inner: [-104.159, -33.562] },
  { outer: [-140.727, -71.618], inner: [-98.593, -42.589] },
  { outer: [-128.616, -85.704], inner: [-91.669, -50.627] },
  { outer: [-114.456, -97.7], inner: [-83.576, -57.488] },
  { outer: [-98.582, -107.343], inner: [-74.515, -62.997] },
  { outer: [-81.405, -114.381], inner: [-64.696, -67.011] },
  { outer: [-63.327, -118.636], inner: [-54.889, -69.32] },
  { outer: [53.848, -118.438], inner: [49.172, -68.88] },
  { outer: [73.362, -115.183], inner: [58.312, -66.813] },
  { outer: [90.739, -108.223], inner: [68.219, -62.843] },
  { outer: [106.791, -98.591], inner: [77.37, -57.356] },
  { outer: [121.118, -86.55], inner: [85.541, -50.484] },
  { outer: [133.363, -72.388], inner: [92.52, -42.413] },
  { outer: [143.204, -56.466], inner: [98.131, -33.331] },
  { outer: [150.406, -39.191], inner: [102.238, -23.478] },
  { outer: [154.781, -20.993], inner: [104.732, -13.098] },
  { outer: [156.217, -2.322], inner: [105.556, -2.454] },
  { outer: [154.681, 16.326], inner: [104.676, 8.179] },
  { outer: [150.217, 34.503], inner: [102.138, 18.548] },
  { outer: [141.668, 52.624], inner: [97.975, 28.378] },
  { outer: [131.749, 68.491], inner: [92.32, 37.427] },
  { outer: [119.437, 82.598], inner: [85.296, 45.465] },
  { outer: [105.044, 94.573], inner: [77.091, 52.294] },
  { outer: [90.205, 103.237], inner: [67.908, 57.737] },
  { outer: [73.674, 110.989], inner: [57.978, 61.662] },
  { outer: [53.258, 115.905], inner: [48.738, 63.707] },
];

const cream = rgb('cbc7b2');
const creamLit = rgb('d9d0ae');
const red = rgb('b23b48');
const slate = rgb('97948a');
const steel = rgb('474f57');
const dark = rgb('34373b');
const white = rgb('dcdad2');
const pale = rgb('c4c0b4');
const glass = rgb('3c4a50');
const glassLight = rgb('566369');
const seatsRed = rgb('d2413f');
const seatsGold = rgb('c9a63a');
const seatsPale = rgb('d8b678');
const olive = rgb('b89a42');
const track = rgb('9c5846');
const grass = rgb('4e793d');
const turfLine = rgb('d2d6be');
const gray = rgb('89867f');

/** Level of the pitch below the forecourt. */
export const fieldY = -3.7;
/** Center of the mapped pitch (OSM way 302170340) and seats, model meters. */
const CENTER = [-3.9, -2];
/** Underside of the shell, on its struts. */
const SHELL_BASE = 10;
/** Lowest masonry, under the ground of the forecourt. */
const FOOT = -1.3;

/**
 * The shell's section at the middle of a long side: reach from the inner edge (0) to the mapped outer
 * edge (1), height above the forecourt, and the share of a bay the red tooth covers there.
 */
const SECTION = [
  [0.955, 10, 0],
  [0.99, 14.2, 0.27],
  [1, 17.8, 0.5],
  [0.975, 22, 0.7],
  [0.92, 26, 0.86],
  [0.82, 30, 0.94],
  [0.66, 33.7, 0.96],
  [0.46, 36.6, 0.92],
  [0.24, 38.6, 0.7],
  [0.07, 39.6, 0.38],
  [0, 39.9, 0],
];
/** Where the dark ring tube crosses the teeth. */
const CREASE = [0.75, 31.8];

const mix = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);
const lerp = (a, b, t) => a + (b - a) * t;
const tint = (color, factor) => color.map((value) => value * factor);
const unitUv = [
  [0, 0],
  [1, 0],
  [0, 1],
];

/** A quad (or triangle) turned to look along `toward`. */
function face(out, slot, points, color, toward) {
  const normal = normalFor(...points.slice(0, 3));
  const away = normal[0] * toward[0] + normal[1] * toward[1] + normal[2] * toward[2] < 0;
  const ordered = away ? points.toReversed() : points;
  const facing = away ? normalFor(...ordered.slice(0, 3)) : normal;
  if (points.length === 3) out.addTriangle(slot, 'palette:#ffffff', ordered, facing, unitUv, color);
  else quad(out, slot, ordered, facing, color);
}

// ---- Shell ------------------------------------------------------------------------------------

/** Ribs from vertex `from` to vertex `to`, evenly spaced along the mapped outer edge. */
function stations(from, to, bays) {
  const pairs = [];
  for (let i = from; ; i = (i + 1) % footprint.length) {
    pairs.push(footprint[i]);
    if (i === to) break;
  }
  const reach = [0];
  for (let i = 1; i < pairs.length; i++) {
    const dx = pairs[i].outer[0] - pairs[i - 1].outer[0];
    const dz = pairs[i].outer[1] - pairs[i - 1].outer[1];
    reach.push(reach[i - 1] + Math.sqrt(dx * dx + dz * dz));
  }
  return Array.from({ length: bays }, (_, bay) => {
    const at = (reach.at(-1) * bay) / bays;
    let i = 1;
    while (reach[i] < at) i++;
    const t = (at - reach[i - 1]) / (reach[i] - reach[i - 1]);
    return {
      outer: mix(pairs[i - 1].outer, pairs[i].outer, t),
      inner: mix(pairs[i - 1].inner, pairs[i].inner, t),
    };
  });
}

/** Nine toothed bays on each long side, twelve louvered bays round each end. */
function shellRibs(endBays) {
  const ribs = [];
  const add = (toothed, list) => {
    for (const rib of list) ribs.push({ ...rib, toothed });
  };
  add(false, stations(2, 16, endBays));
  add(true, stations(16, 17, 1));
  add(true, stations(17, 20, 7));
  add(true, stations(20, 21, 1));
  add(false, stations(21, 35, endBays));
  add(true, stations(35, 36, 1));
  add(true, stations(36, 1, 7));
  add(true, stations(1, 2, 1));
  return ribs;
}

/** A point of the shell between two ribs; the crown sinks towards the two ends. */
function shellPoint(a, b, along, [reach, height], inward = 0) {
  const [x, z] = mix(mix(a.inner, b.inner, along), mix(a.outer, b.outer, along), reach - inward / 50);
  const end = Math.min(1, Math.abs(x - CENTER[0]) / 150);
  const crown = 1 - 0.2 * end * Math.sqrt(end);
  const y = height > SHELL_BASE ? SHELL_BASE + (height - SHELL_BASE) * crown : height;
  return [x, y - inward * 0.6, z];
}

function shell(out, detail) {
  const ribs = shellRibs(detail.endBays);
  const section = detail.section.map((index) => SECTION[index]);
  const lining = detail.lining.map((index) => SECTION[index]);
  const thick = 0.35;
  ribs.forEach((a, index) => {
    const b = ribs[(index + 1) % ribs.length];
    const middle = shellPoint(a, b, 0.5, SECTION[2]);
    const outside = [middle[0] - CENTER[0], 60, middle[2] - CENTER[1]];
    const sheet = (points, color, inside = false) =>
      face(out, 'roof', points, color, inside ? outside.map((value) => -value) : outside);
    const cell = (l, r, low, high, color, inward = 0) =>
      sheet(
        [
          shellPoint(a, b, l[0], low, inward),
          shellPoint(a, b, r[0], low, inward),
          shellPoint(a, b, r[1], high, inward),
          shellPoint(a, b, l[1], high, inward),
        ],
        color,
        inward > 0,
      );
    /** One course of a toothed bay: cream, red, cream. */
    const toothed = (low, high, inward) => {
      const [creamTone, redTone] = inward ? [creamLit, dark] : [cream, red];
      const [w0, w1] = [low[2], high[2]];
      if (detail.far && (inward || Math.min(w0, w1) > 0.8)) {
        cell([0, 0], [1, 1], low, high, redTone, inward);
        return;
      }
      if (w0 === 0) {
        sheet(
          [
            shellPoint(a, b, 0.5, low, inward),
            shellPoint(a, b, 0.5 + w1 / 2, high, inward),
            shellPoint(a, b, 0.5 - w1 / 2, high, inward),
          ],
          redTone,
          inward > 0,
        );
      } else cell([0.5 - w0 / 2, 0.5 - w1 / 2], [0.5 + w0 / 2, 0.5 + w1 / 2], low, high, redTone, inward);
      cell([0, 0], [0.5 - w0 / 2, 0.5 - w1 / 2], low, high, creamTone, inward);
      cell([0.5 + w0 / 2, 0.5 + w1 / 2], [1, 1], low, high, creamTone, inward);
    };
    const louvers = (low, high, color) => {
      for (let slat = 0; slat < detail.slats; slat++) {
        const from = mix(low, high, slat / detail.slats);
        const to = mix(low, high, (slat + 0.64) / detail.slats);
        cell([0, 0], [1, 1], from, to, color);
        cell([0, 0], [1, 1], from, to, tint(color, 0.7), 0.08);
      }
    };
    const courses = (levels, inward) => {
      for (let band = 0; band + 1 < levels.length; band++) {
        const [low, high] = [levels[band], levels[band + 1]];
        const rim = low[0] < 0.1;
        const color = rim ? pale : slate;
        if (a.toothed && !rim) toothed(low, high, inward);
        else if (detail.slats) {
          if (!inward) louvers(low, high, color);
        } else cell([0, 0], [1, 1], low, high, inward ? tint(color, 0.7) : color, inward);
      }
    };
    courses(section, 0);
    courses(lining, thick);
    if (!detail.far && (a.toothed || !detail.slats)) {
      const low = section[0];
      face(
        out,
        'roof',
        [
          shellPoint(a, b, 0, low),
          shellPoint(a, b, 1, low),
          shellPoint(a, b, 1, low, thick),
          shellPoint(a, b, 0, low, thick),
        ],
        cream,
        [0, -1, 0],
      );
    }
    if (!detail.slats) {
      const top = section.at(-1);
      face(
        out,
        'roof',
        [
          shellPoint(a, b, 0, top),
          shellPoint(a, b, 1, top),
          shellPoint(a, b, 1, top, thick),
          shellPoint(a, b, 0, top, thick),
        ],
        pale,
        [-outside[0], 0, -outside[2]],
      );
    }
    frame(out, detail, a, b);
  });
}

/** Ribs, ring tubes and the struts the shell stands on. */
function frame(out, detail, a, b) {
  const at = (along, point, inward = 0) => shellPoint(a, b, along, point, inward);
  const next = b.toothed;
  if (detail.ribs === 'ribbon') {
    const wide = 0.022;
    const levels = detail.section.map((index) => SECTION[index]);
    const [x, , z] = at(0, SECTION[2]);
    for (let band = 0; band + 1 < levels.length; band++)
      face(
        out,
        'rail',
        [
          at(0, levels[band], -0.22),
          at(wide * 2, levels[band], -0.22),
          at(wide * 2, levels[band + 1], -0.22),
          at(0, levels[band + 1], -0.22),
        ],
        steel,
        [x - CENTER[0], 60, z - CENTER[1]],
      );
  }
  if (detail.ribs === 'tube')
    beamPath(
      out,
      'rail',
      detail.section.map((index) => at(0, SECTION[index], -0.12)),
      0.95,
      0.6,
      steel,
    );
  if (!detail.struts) return;
  const foot = (reach) => {
    const [x, , z] = at(0, [reach, SHELL_BASE]);
    return [x, FOOT, z];
  };
  const wide = detail.ribs === 'tube' ? 0.72 : 0.9;
  beam(out, 'rail', foot(1.03), at(0, [0.955, SHELL_BASE - 0.1]), wide, wide, steel);
  if (detail.struts > 1)
    beam(out, 'rail', foot(1.0), at(0, [0.87, SHELL_BASE + 0.5]), wide, wide, steel);
  if (detail.struts < 3) return;
  const [px, , pz] = at(0, [1.015, SHELL_BASE]);
  box(out, 'base', [px - 1.5, FOOT, pz - 1.5], [px + 1.5, 0.35, pz + 1.5], gray);
  // The straight columns between the glazed hall and the ribs.
  beam(out, 'rail', foot(0.72), at(0, [0.72, 32.2], 0.6), 0.6, 0.6, dark);
  const ring = (reach, height, size, color) =>
    beam(out, 'rail', at(0, [reach, height]), at(1, [reach, height]), size, size, color);
  ring(0.952, SHELL_BASE - 0.45, 0.62, steel);
  ring(0.962, 7.1, 0.42, steel);
  for (const [height, reach] of [
    [5.4, 0.985],
    [3.3, 1],
  ])
    ring(reach, height, 0.16, slate);
  for (let i = 0; i < 4; i++) {
    const [low, high] = [(i + 0.5) / 4, (i + (i % 2)) / 4];
    beam(
      out,
      'rail',
      at(low, [0.962, 7.3]),
      at(high, [0.953, SHELL_BASE - 0.75]),
      0.2,
      0.2,
      steel,
    );
  }
  const tube = (point, size, color, inward) =>
    beam(out, 'rail', at(0, point, inward), at(1, point, inward), size, size, color);
  tube(SECTION.at(-1), 0.5, pale, 0);
  if (a.toothed) tube(CREASE, 0.32, steel, -0.1);
  // The lighting catwalk under the inner edge.
  tube([0.1, 38.2], 0.55, dark, 0.6);
  if (!next && !a.toothed && detail.slats) tube([0.5, 35.3], 0.4, dark, 0.6);
}

// ---- Seats and field --------------------------------------------------------------------------

/** Half the straight side of the running track. */
const STRAIGHT = 42.195;
/** Seat blocks: nine along each side, seven round each end. */
const SIDE_BLOCKS = 9;
const END_BLOCKS = 7;

/** Position along an oval as [straight 0..1 or -1, quarter angle]; the same for every ring. */
function ovalStops() {
  const [c, extent] = [60, 104];
  const steps = 400;
  const half = [];
  // One quarter, from the middle of the +z side to the +x end, measured on a middle ring.
  let length = 0;
  let before = [0, c];
  for (let i = 1; i <= steps; i++) {
    const s = i / steps;
    const [x, z] = quarter(s, c, extent);
    length += Math.sqrt((x - before[0]) ** 2 + (z - before[1]) ** 2);
    half.push(length);
    before = [x, z];
  }
  const find = (distance) => {
    let i = 0;
    while (i < steps - 1 && half[i] < distance) i++;
    const low = i ? half[i - 1] : 0;
    return (i + (distance - low) / (half[i] - low)) / steps;
  };
  const block = length / (SIDE_BLOCKS / 2 + END_BLOCKS / 2);
  return { find, block };
}

/** Quarter of an oval ring with cap radius c and half length `extent`. */
function quarter(s, c, extent) {
  const turn = 0.4;
  if (s <= turn) return [(STRAIGHT * s) / turn, c];
  const angle = ((s - turn) / (1 - turn)) * (Math.PI / 2);
  return [STRAIGHT + (extent - STRAIGHT) * Math.sin(angle), c * Math.cos(angle)];
}

const stops = ovalStops();

/** The point `blocks` seat blocks round from the middle of the +z side, on a ring. */
function ringPoint(blocks, [y, c, extent]) {
  const total = 2 * (SIDE_BLOCKS + END_BLOCKS);
  const position = ((blocks % total) + total) % total;
  const half = total / 2;
  const mirrored = position > half ? total - position : position;
  const quarterBlocks = half / 2;
  const back = mirrored > quarterBlocks;
  const from = back ? half - mirrored : mirrored;
  const [x, z] = quarter(from === 0 ? 0 : stops.find(from * stops.block), c, extent);
  return [CENTER[0] + (position > half ? -x : x), y, CENTER[1] + (back ? -z : z)];
}

const toCenter = (point, up = 0) => [CENTER[0] - point[0], up, CENTER[1] - point[2]];

/** A band between two rings, looking to the middle, up, or out. */
function band(out, slot, low, high, cuts, color, look) {
  for (let i = 0; i < cuts.length; i++) {
    const a = cuts[i];
    const b = i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + 2 * (SIDE_BLOCKS + END_BLOCKS);
    const points = [ringPoint(a, low), ringPoint(b, low), ringPoint(b, high), ringPoint(a, high)];
    const inward = toCenter(points[0]);
    face(
      out,
      slot,
      points,
      typeof color === 'function' ? color((a + b) / 2) : color,
      look === 'in' ? inward : look === 'up' ? [0, 1, 0] : inward.map((value) => -value),
    );
  }
}

/** Cuts of the ring, `side` to a side block and `end` to an end block. */
function blockCuts(side, end) {
  const cuts = [];
  const add = (from, blocks, parts) => {
    for (let i = 0; i < blocks * parts; i++) cuts.push(from + i / parts);
  };
  add(-SIDE_BLOCKS / 2, SIDE_BLOCKS, side);
  add(SIDE_BLOCKS / 2, END_BLOCKS, end);
  add(SIDE_BLOCKS / 2 + END_BLOCKS, SIDE_BLOCKS, side);
  add(SIDE_BLOCKS / 2 + END_BLOCKS + SIDE_BLOCKS, END_BLOCKS, end);
  return cuts;
}

const isSide = (blocks) => {
  const half = SIDE_BLOCKS + END_BLOCKS;
  const within = (((blocks + SIDE_BLOCKS / 2) % half) + half) % half;
  return within < SIDE_BLOCKS;
};

const LOWER = { front: [-1.7, 51, 93.5], back: [5, 70.5, 112.5] };
const UPPER = { front: [13.3, 72, 114.5], back: [27.1, 95, 134] };
/** The upper tier's back is highest at the sides and sinks to the ends. */
const upperBack = (blocks) => {
  const [x] = ringPoint(blocks, UPPER.back);
  const share = (x - CENTER[0]) / UPPER.back[2];
  return UPPER.back[0] - 6.4 * share * share;
};

/** Rows of one tier; `split` draws the gold wedges of the lower tier's side blocks. */
function tier(out, detail, { front, back }, rows, upper) {
  const ring = (blocks, t) => {
    const top = upper ? [upperBack(blocks), back[1], back[2]] : back;
    return mix(front, top, t);
  };
  const block = (from, parts, colors) => {
    for (let row = 0; row < rows; row++) {
      const [t0, t1] = [row / rows, (row + 1) / rows];
      const cuts0 = parts(t0);
      const cuts1 = parts(t1);
      for (let i = 0; i + 1 < cuts0.length; i++) {
        const color = colors[i];
        const at = (blocks, t, level = t) => {
          const [, c, extent] = ring(blocks, t);
          return ringPoint(blocks, [ring(blocks, level)[0], c, extent]);
        };
        const [a, b] = [from + cuts0[i], from + cuts0[i + 1]];
        const [d, c] = [from + cuts1[i], from + cuts1[i + 1]];
        if (detail.steps) {
          const riser = [at(a, t0), at(b, t0), at(b, t0, t1), at(a, t0, t1)];
          face(out, 'surface', riser, tint(color, 0.8), toCenter(riser[0]));
          face(out, 'surface', [at(a, t0, t1), at(b, t0, t1), at(c, t1), at(d, t1)], color, [0, 1, 0]);
        } else face(out, 'surface', [at(a, t0), at(b, t0), at(c, t1), at(d, t1)], color, [0, 1, 0]);
      }
    }
  };
  const total = 2 * (SIDE_BLOCKS + END_BLOCKS);
  const aisle = detail.aisles ? 0.04 : 0;
  for (let index = 0; index < total; index++) {
    const from = index - SIDE_BLOCKS / 2;
    const side = isSide(from + 0.5);
    if (side && !upper) {
      const wedge = (t) => 0.13 + 0.17 * t;
      if (aisle)
        block(
          from,
          (t) => [0, aisle, 0.5 - wedge(t), 0.5 - aisle / 2, 0.5 + aisle / 2, 0.5 + wedge(t), 1],
          [white, seatsRed, seatsGold, white, seatsGold, seatsRed],
        );
      else
        block(from, (t) => [0, 0.5 - wedge(t), 0.5 + wedge(t), 1], [seatsRed, seatsGold, seatsRed]);
      continue;
    }
    const color = side ? olive : seatsPale;
    if (aisle) block(from, () => [0, aisle, 0.52, 1], [white, color, color]);
    else if (detail.steps || detail.halves) block(from, () => [0, 0.5, 1], [color, color]);
    else block(from, () => [0, 1], [color]);
  }
}

function bowl(out, detail) {
  const cuts = detail.coarse ?? blockCuts(1, detail.halves || detail.aisles ? 2 : 1);
  // White wall between the track's edge and the first row.
  const [, frontC, frontX] = LOWER.front;
  band(out, 'concrete', [fieldY, frontC, frontX], LOWER.front, cuts, white, 'in');
  const backWall = [LOWER.back[1] + 2.4, LOWER.back[2] + 2.4];
  if (detail.coarse) {
    const seat = (sideColor) => (blocks) => (isSide(blocks) ? sideColor : seatsPale);
    band(out, 'surface', LOWER.front, LOWER.back, cuts, seat(seatsRed), 'up');
    const top = cuts.map((blocks) => [upperBack(blocks), UPPER.back[1], UPPER.back[2]]);
    cuts.forEach((a, i) => {
      const last = i + 1 === cuts.length;
      const b = last ? cuts[0] + 2 * (SIDE_BLOCKS + END_BLOCKS) : cuts[i + 1];
      face(
        out,
        'surface',
        [
          ringPoint(a, UPPER.front),
          ringPoint(b, UPPER.front),
          ringPoint(b, top[last ? 0 : i + 1]),
          ringPoint(a, top[i]),
        ],
        isSide((a + b) / 2) ? olive : seatsPale,
        [0, 1, 0],
      );
    });
  } else {
    tier(out, detail, LOWER, detail.lowRows, false);
    tier(out, detail, UPPER, detail.highRows, true);
  }
  // Between the tiers: glazed boxes behind white balconies at the sides, a pale wall at the ends.
  const wall = (y) => [y, ...backWall];
  // The walk behind the last row lies a little below it: its coarser ring cuts across the seats.
  const walk = LOWER.back[0] - 0.06;
  band(out, 'concrete', [walk, LOWER.back[1], LOWER.back[2]], wall(walk), cuts, pale, 'up');
  const boxes = (blocks) => (isSide(blocks) ? glass : pale);
  const lip = 12.1;
  if (detail.balconies) {
    band(out, 'glass', wall(walk), wall(7.6), cuts, boxes, 'in');
    band(out, 'glass', wall(8.6), wall(lip), cuts, boxes, 'in');
    const edge = [backWall[0] - 1.7, backWall[1] - 1.7];
    band(out, 'concrete', [7.6, ...edge], [8.6, ...edge], cuts, white, 'in');
    band(out, 'concrete', [8.6, ...edge], wall(8.6), cuts, white, 'up');
    ringSoffit(out, [7.6, ...edge], wall(7.6), cuts);
  } else band(out, 'glass', wall(walk), wall(lip), cuts, boxes, 'in');
  band(out, 'concrete', [lip, UPPER.front[1], UPPER.front[2]], UPPER.front, cuts, white, 'in');
  ringSoffit(out, [lip, UPPER.front[1], UPPER.front[2]], wall(lip), cuts);
  // The hall round the stands: two glazed storeys under a pale wall.
  const outside = (y, off = 0) => [y, UPPER.back[1] + 0.6 + off, UPPER.back[2] + 0.6 + off];
  const panes = detail.panes ? blockCuts(detail.panes, detail.panes) : cuts;
  const pane = detail.panes
    ? (blocks) => (Math.round(blocks * detail.panes * 2 - 1) % 4 === 0 ? glassLight : glass)
    : glass;
  if (detail.balconies) {
    band(out, 'glass', outside(FOOT), outside(4.7), panes, pane, 'out');
    band(out, 'glass', outside(5.5), outside(10.2), panes, pane, 'out');
    band(out, 'concrete', outside(4.7, 0.25), outside(5.5, 0.25), cuts, pale, 'out');
    band(out, 'concrete', outside(5.5), outside(5.5, 0.25), cuts, pale, 'up');
    ringSoffit(out, outside(4.7), outside(4.7, 0.25), cuts);
  } else band(out, 'glass', outside(FOOT), outside(10.2), cuts, glass, 'out');
  cuts.forEach((a, i) => {
    const b = i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + 2 * (SIDE_BLOCKS + END_BLOCKS);
    const parapet = 1.1;
    const at = (blocks, y, off) => ringPoint(blocks, [y, UPPER.back[1] + off, UPPER.back[2] + off]);
    const [ya, yb] = [upperBack(a), upperBack(b)];
    const inward = toCenter(at(a, 0, 0));
    face(
      out,
      'concrete',
      [at(a, 10.2, 0.6), at(b, 10.2, 0.6), at(b, yb + parapet, 0.6), at(a, ya + parapet, 0.6)],
      pale,
      inward.map((value) => -value),
    );
    face(
      out,
      'concrete',
      [at(a, ya + parapet, 0), at(b, yb + parapet, 0), at(b, yb + parapet, 0.6), at(a, ya + parapet, 0.6)],
      pale,
      [0, 1, 0],
    );
    face(
      out,
      'concrete',
      [at(a, ya, 0), at(b, yb, 0), at(b, yb + parapet, 0), at(a, ya + parapet, 0)],
      pale,
      inward,
    );
  });
  if (!detail.vomitories) return;
  const total = 2 * (SIDE_BLOCKS + END_BLOCKS);
  for (let index = 0; index < total; index++) {
    const blocks = index - SIDE_BLOCKS / 2 + 0.02;
    portal(out, blocks, mix(LOWER.front, LOWER.back, 0.74), 2.9);
    portal(out, blocks, mix(UPPER.front, [upperBack(blocks), UPPER.back[1], UPPER.back[2]], 0.16), 2.9);
  }
  // Score boards over the seats of the two ends, commentary boxes at the back of the two sides.
  for (const sign of [-1, 1]) {
    const x = CENTER[0] + sign * (UPPER.back[2] - 0.6);
    const [x0, x1] = [x - 0.9, x + 0.9];
    box(out, 'surface', [x0, 22.6, CENTER[1] - 10.5], [x1, 27.8, CENTER[1] + 10.5], dark);
    const z = CENTER[1] + sign * (UPPER.back[1] - 3.2);
    box(out, 'concrete', [CENTER[0] - 6.2, 24.4, z - 2.4], [CENTER[0] + 6.2, 28.9, z + 2.4], white);
    const pitchSide = z - sign * 2.4;
    const depth = [pitchSide - sign * 0.06, pitchSide + sign * 0.3].sort((a, b) => a - b);
    for (const at of [-2.8, 2.8])
      box(
        out,
        'glass',
        [CENTER[0] + at - 2.1, 26.4, depth[0]],
        [CENTER[0] + at + 2.1, 28, depth[1]],
        glass,
      );
  }
}

function ringSoffit(out, near, far, cuts) {
  for (let i = 0; i < cuts.length; i++) {
    const a = cuts[i];
    const b = i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + 2 * (SIDE_BLOCKS + END_BLOCKS);
    face(
      out,
      'concrete',
      [ringPoint(a, near), ringPoint(b, near), ringPoint(b, far), ringPoint(a, far)],
      pale,
      [0, -1, 0],
    );
  }
}

/** The white housing of an entrance to the seats, its dark opening to the pitch. */
function portal(out, blocks, ring, height) {
  const middle = ringPoint(blocks, ring);
  const [dx, , dz] = toCenter(middle);
  const [l, r] = [ringPoint(blocks - 0.11, ring), ringPoint(blocks + 0.11, ring)];
  const length = Math.sqrt(dx * dx + dz * dz);
  const [ix, iz] = [dx / length, dz / length];
  const shift = ([x, , z], back, y) => [x - ix * back, y, z - iz * back];
  const [low, top] = [ring[0] - 0.6, ring[0] + height];
  const deep = 6.5;
  const inward = [ix, 0, iz];
  face(
    out,
    'concrete',
    [shift(l, 0, low), shift(r, 0, low), shift(r, 0, top), shift(l, 0, top)],
    white,
    inward,
  );
  const [a, b] = [mix(l, r, 0.2), mix(l, r, 0.8)];
  face(
    out,
    'glass',
    [shift(a, -0.06, low), shift(b, -0.06, low), shift(b, -0.06, top - 0.7), shift(a, -0.06, top - 0.7)],
    dark,
    inward,
  );
  face(
    out,
    'concrete',
    [shift(l, 0, top), shift(r, 0, top), shift(r, deep, top), shift(l, deep, top)],
    white,
    [0, 1, 0],
  );
  for (const [near, far] of [
    [l, r],
    [r, l],
  ])
    face(
      out,
      'concrete',
      [shift(near, 0, low), shift(near, deep, low), shift(near, deep, top), shift(near, 0, top)],
      white,
      [near[0] - far[0], 0, near[2] - far[2]],
    );
}

function field(out, detail) {
  const cuts = detail.coarse ?? blockCuts(1, detail.trackCuts ?? 1);
  const ring = (radius, y = fieldY) => [y, radius, radius + STRAIGHT];
  const inner = ring(36.66);
  cuts.forEach((a, i) => {
    const b = i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + 2 * (SIDE_BLOCKS + END_BLOCKS);
    face(
      out,
      'surface',
      [[CENTER[0], fieldY, CENTER[1]], ringPoint(a, inner), ringPoint(b, inner)],
      detail.fieldLines ? track : grass,
      [0, 1, 0],
    );
  });
  band(out, 'surface', inner, ring(detail.far ? LOWER.front[1] : 46.9), cuts, track, 'up');
  if (detail.far) return;
  band(out, 'base', ring(46.9), [fieldY, LOWER.front[1], LOWER.front[2]], cuts, gray, 'up');
  if (!detail.fieldLines) return;
  const [cx, cz] = CENTER;
  const flat = (x0, z0, x1, z1, y, color) =>
    face(
      out,
      'surface',
      [
        [cx + x0, y, cz + z0],
        [cx + x1, y, cz + z0],
        [cx + x1, y, cz + z1],
        [cx + x0, y, cz + z1],
      ],
      color,
      [0, 1, 0],
    );
  // The grass is as large as the mapped pitch, the marked field inside it as published.
  flat(-54, -35.2, 54, 35.2, fieldY + 0.05, grass);
  const y = fieldY + 0.1;
  const line = 0.06;
  for (const z of [-34, 34]) flat(-52.5, z - line, 52.5, z + line, y, turfLine);
  for (const x of [-52.5, 0, 52.5]) flat(x - line, -34 + line, x + line, 34 - line, y, turfLine);
  for (const sign of [-1, 1])
    for (const [deep, half] of [
      [16.5, 20.16],
      [5.5, 9.16],
    ]) {
      const [x0, x1] = [sign * (52.5 - line), sign * (52.5 - deep)].sort((a, b) => a - b);
      for (const z of [-half, half]) flat(x0, z - line, x1, z + line, y, turfLine);
      const x = sign * (52.5 - deep);
      flat(x - line, -half + line, x + line, half - line, y, turfLine);
    }
  const sides = detail.circle;
  const circle = (radius, i) => [
    cx + radius * Math.cos((i * Math.PI * 2) / sides),
    // Over the halfway line, which runs through it.
    y + 0.04,
    cz + radius * Math.sin((i * Math.PI * 2) / sides),
  ];
  for (let i = 0; i < sides; i++) {
    face(
      out,
      'surface',
      [circle(9.09, i), circle(9.09, i + 1), circle(9.21, i + 1), circle(9.21, i)],
      turfLine,
      [0, 1, 0],
    );
  }
  for (let lane = 0; lane <= 8; lane += detail.trackLanes) {
    const radius = 36.8 + 1.22 * lane;
    band(out, 'surface', ring(radius, y), ring(radius + 0.07, y), cuts, turfLine, 'up');
  }
  if (!detail.goals) return;
  for (const sign of [-1, 1]) {
    const x = cx + sign * 52.5;
    const post = (from, to) => beam(out, 'surface', from, to, 0.12, 0.12, turfLine);
    for (const z of [-3.66, 3.66]) post([x, fieldY, cz + z], [x, fieldY + 2.38, cz + z]);
    post([x, fieldY + 2.44, cz - 3.72], [x, fieldY + 2.44, cz + 3.72]);
  }
}

function build(out, detail) {
  field(out, detail);
  bowl(out, detail);
  shell(out, detail);
}

export const buildSkyline = (out) =>
  build(out, {
    endBays: 6,
    section: [0, 2, 4, 7, 9],
    lining: [0, 4, 9],
    far: true,
    slats: 0,
    coarse: [-4.5, -1.5, 1.5, 4.5, 6.25, 8, 9.75, 11.5, 14.5, 17.5, 20.5, 22.25, 24, 25.75],
  });
export const buildDistrict = (out) =>
  build(out, {
    endBays: 12,
    section: [0, 1, 2, 3, 4, 6, 8, 9, 10],
    lining: [0, 4, 9],
    slats: 0,
    ribs: 'ribbon',
    struts: 1,
    lowRows: 2,
    highRows: 1,
  });
export const buildStreet = (out) =>
  build(out, {
    endBays: 12,
    section: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    lining: [0, 2, 4, 6, 7, 8, 9],
    slats: 2,
    ribs: 'tube',
    struts: 2,
    lowRows: 4,
    highRows: 3,
    halves: true,
    balconies: true,
    fieldLines: true,
    trackCuts: 2,
    trackLanes: 4,
    circle: 24,
  });
export const buildCloseup = (out) =>
  build(out, {
    endBays: 12,
    section: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    lining: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    slats: 4,
    ribs: 'tube',
    struts: 3,
    lowRows: 15,
    highRows: 14,
    steps: true,
    aisles: true,
    balconies: true,
    panes: 6,
    vomitories: true,
    fieldLines: true,
    trackCuts: 4,
    trackLanes: 1,
    circle: 48,
    goals: true,
  });
