/** Skolkovo Hypercube: white and glazed storeys with walkways, inside a cube of steel mesh with solar panels. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  slab: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.55, metallic: 0.08 },
  frame: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.52, metallic: 0.24 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9, metallic: 0 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'grey-blue office glazing',
    roughness: 0.26,
    metallic: 0.18,
  },
  photovoltaic: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'blue-black solar panels',
    roughness: 0.36,
    metallic: 0.2,
  },
  veil: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'stainless steel mesh',
    roughness: 0.62,
    metallic: 0.15,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.3],
    doubleSided: true,
  },
  print: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dark print on the mesh',
    roughness: 0.7,
    metallic: 0.05,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.62],
    doubleSided: true,
  },
  dichroic: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dichroic glass',
    roughness: 0.24,
    metallic: 0.2,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.86],
    doubleSided: true,
  },
};

const white = [rgb('d6d9d3'), rgb('d0d3cd'), rgb('dbddd7')];
const joint = rgb('eceae3');
const pane = [rgb('4d5b63'), rgb('5a6a72'), rgb('445159')];
const skyPane = [rgb('3f7fae'), rgb('4a8bb8'), rgb('3874a3')];
const dark = rgb('2b3136');
const concrete = rgb('a9a79f');
const steel = rgb('7d8182');
const mesh = rgb('8f8c84');
const trace = rgb('3a3f42');
const plant = rgb('d7d8d4');
const membrane = rgb('9a9b98');
const solar = [rgb('1a2130'), rgb('202939'), rgb('161c29')];
const colors = {
  red: rgb('d9583f'),
  orange: rgb('e08a4c'),
  crimson: rgb('b04546'),
  violet: rgb('6a63bd'),
  blue: rgb('3f63c4'),
  cyan: rgb('38bfd2'),
  teal: rgb('2f8f8c'),
  green: rgb('6fa36a'),
  lime: rgb('a9b76a'),
  yellow: rgb('e0cf3e'),
  olive: rgb('8f9450'),
};

const MASTER = 3;
const DISTRICT = 2;
const SKYLINE = 1;

// Mapped outline of the mesh (OpenStreetMap way 226770789) and the published height of the building.
const half = [30.797 / 2, 31.299 / 2];
const top = 31.57;
const stairHead = 32.76;
const mast = 34.1;
const foot = -0.95;
const depth = 1.65; // walkway between the mesh and the walls
// Upper faces of the walkways, read in the view from the south; the last one is the roof.
const levels = [0.12, 3.68, 7.93, 12.15, 16.33, 20.57, 24.82, 29.05];
const slabThickness = 0.3;

// Each side counts u from its left end, seen from outside, in meters from the middle.
const sides = {
  south: { reach: half[0], at: (u, y, d) => [u, y, half[1] - d] },
  east: { reach: half[1], at: (u, y, d) => [half[0] - d, y, -u] },
  north: { reach: half[0], at: (u, y, d) => [-u, y, -half[1] + d] },
  west: { reach: half[1], at: (u, y, d) => [-half[0] + d, y, u] },
};

function pane4(out, slot, side, u0, u1, y0, y1, d, tint) {
  const q = [side.at(u0, y0, d), side.at(u1, y0, d), side.at(u1, y1, d), side.at(u0, y1, d)];
  quad(out, slot, q, normalFor(...q.slice(0, 3)), tint);
}

function block(out, slot, side, u0, u1, y0, y1, d0, d1, tint) {
  const a = side.at(u0, y0, d0);
  const b = side.at(u1, y1, d1);
  const low = a.map((v, i) => Math.min(v, b[i]));
  const high = a.map((v, i) => Math.max(v, b[i]));
  box(out, slot, low, high, tint);
}

// Wall of an upper storey: widths as shares of the length, G glass, W white panels, D glass with a door.
const officeFront = [
  ['W', 0.06], ['G', 0.068], ['W', 0.055], ['G', 0.131], ['W', 0.038], ['G', 0.129],
  ['W', 0.069], ['G', 0.174], ['W', 0.133], ['G', 0.075], ['W', 0.068],
];
const entranceFront = [
  ['W', 0.17], ['D', 0.066], ['W', 0.034], ['G', 0.135], ['W', 0.033], ['G', 0.135],
  ['W', 0.033], ['G', 0.135], ['W', 0.033], ['D', 0.056], ['W', 0.17],
];
const upper = {
  south: officeFront,
  north: [...officeFront].reverse(),
  west: entranceFront,
  east: entranceFront,
};

function storeyWall(out, side, name, floor, detail) {
  const y0 = levels[floor];
  const y1 = levels[floor + 1] - slabThickness;
  const inner = side.reach - depth;
  const bright = name === 'west' && floor === 6;
  let from = -inner;
  for (const [n, [kind, share]] of upper[name].entries()) {
    const to = n === upper[name].length - 1 ? inner : from + share * 2 * inner;
    const width = to - from;
    if (kind === 'W') {
      const parts = detail === MASTER ? Math.max(1, Math.round(width / 1.15)) : 1;
      for (let i = 0; i < parts; i++)
        pane4(out, 'panel', side, from + (width * i) / parts, from + (width * (i + 1)) / parts, y0, y1, depth, white[(i + n + floor) % 3]);
    } else {
      const parts = detail === MASTER ? Math.max(1, Math.round(width / 1.05)) : 1;
      const tints = bright ? skyPane : pane;
      for (let i = 0; i < parts; i++)
        pane4(out, 'glazing', side, from + (width * i) / parts, from + (width * (i + 1)) / parts, y0, y1, depth, tints[(i + n * 2 + floor) % 3]);
      if (detail === MASTER) {
        for (let i = 0; i <= parts; i++) {
          const u = from + (width * i) / parts;
          pane4(out, 'frame', side, u - 0.035, u + 0.035, y0, y1, depth - 0.045, joint);
        }
        if (kind === 'D') {
          const door = n < 5 ? to - 0.95 : from + 0.1;
          for (const [a, b, low, high] of [
            [door, door + 0.13, y0, y0 + 2.5],
            [door + 0.75, door + 0.88, y0, y0 + 2.5],
            [door + 0.13, door + 0.75, y0 + 2.36, y0 + 2.5],
          ])
            pane4(out, 'frame', side, a, b, low, high, depth - 0.08, joint);
        }
      }
    }
    from = to;
  }
}

// Ground floor: [kind, share] on the wall line, as above. M is a main entrance with a glass porch,
// E a door in a white frame, P a plain white door.
const lobby = {
  south: [['G', 0.205], ['E', 0.04], ['G', 0.062], ['P', 0.033], ['G', 0.131], ['W', 0.076], ['G', 0.153], ['W', 0.3]],
  west: [['W', 0.19], ['G', 0.03], ['W', 0.03], ['G', 0.14], ['W', 0.04], ['M', 0.14], ['G', 0.15], ['W', 0.03], ['E', 0.09], ['W', 0.16]],
  east: [['W', 0.264], ['G', 0.146], ['W', 0.029], ['M', 0.154], ['G', 0.171], ['W', 0.036], ['E', 0.039], ['W', 0.161]],
  north: [['W', 0.25], ['G', 0.12], ['W', 0.2], ['G', 0.12], ['W', 0.04], ['G', 0.1], ['E', 0.09], ['W', 0.08]],
};
// Dichroic screens at the corners, on the line of the mesh: [from, to] in meters from the left end,
// then the panes. A pane of two colors turns from the first at the top to the second at the foot.
const screens = {
  south: [
    [0, 6.6, ['orange violet', 'red blue', 'orange violet', 'red crimson', 'orange crimson']],
    [21.6, 30.797, ['yellow olive', 'yellow violet', 'orange blue', 'yellow blue', 'red violet', 'orange olive', 'yellow blue']],
  ],
  east: [
    [0, 6.25, ['orange blue', 'orange blue', 'yellow blue', 'yellow violet', 'yellow olive']],
    [25.15, 31.299, ['cyan blue', 'cyan teal', 'green violet', 'lime violet', 'green blue']],
  ],
  west: [
    [0, 6.1, ['red crimson', 'cyan', 'cyan', 'cyan teal', 'teal']],
    [26, 31.299, ['cyan', 'cyan', 'cyan blue', 'blue violet']],
  ],
  north: [
    [0, 22, ['violet', 'blue violet', 'violet', 'blue', 'green', 'green lime', 'teal', 'teal', 'cyan teal', 'teal', 'green', 'lime green', 'green', 'green', 'lime green', 'green', 'lime']],
    [29, 30.797, ['blue', 'cyan blue']],
  ],
};

function groundFloor(out, side, name, detail) {
  const [y0, y1] = [levels[0], levels[1] - slabThickness];
  const inner = side.reach - depth;
  let from = -inner;
  for (const [n, [kind, share]] of lobby[name].entries()) {
    const to = n === lobby[name].length - 1 ? inner : from + share * 2 * inner;
    if (kind === 'W' || kind === 'P') {
      pane4(out, 'panel', side, from, to, y0, y1, depth, white[n % 3]);
      if (kind === 'P' && detail === MASTER) pane4(out, 'frame', side, from + 0.08, to - 0.08, y0, y0 + 2.2, depth - 0.05, joint);
    } else {
      const parts = detail === MASTER ? Math.max(1, Math.round((to - from) / 1.1)) : 1;
      for (let i = 0; i < parts; i++)
        pane4(out, 'glazing', side, from + ((to - from) * i) / parts, from + ((to - from) * (i + 1)) / parts, y0, y1, depth, kind === 'G' ? pane[(i + n) % 3] : dark);
      if (detail === MASTER)
        for (let i = 0; i <= parts; i++) {
          const u = from + ((to - from) * i) / parts;
          pane4(out, 'frame', side, u - 0.04, u + 0.04, y0, y1, depth - 0.045, joint);
        }
      if (detail > SKYLINE && kind !== 'G') {
        const main = kind === 'M';
        const reach = main ? 0.35 : depth - 0.12;
        const [a, b] = main ? [from, to] : [from + 0.1, to - 0.1];
        const high = y0 + (main ? 2.75 : 2.45);
        // White door frames; the main entrances have a glass porch out to the line of the mesh.
        if (main) block(out, 'glazing', side, a + 0.05, b - 0.05, y0, high + 0.1, reach + 0.05, depth + 0.02, pane[2]);
        const posts = main && detail === MASTER ? [0, 0.32, 0.68, 1] : [0, 1];
        for (const share of posts) {
          const u = a + (b - a - 0.14) * share;
          block(out, 'panel', side, u, u + 0.14, y0, high, reach, reach + 0.14, joint);
        }
        block(out, 'panel', side, a, b, high, high + 0.2, reach, main ? depth + 0.02 : reach + 0.14, joint);
      }
    }
    from = to;
  }
  for (const [a, b, order] of screens[name]) {
    const parts = detail === SKYLINE ? 1 : detail === DISTRICT ? Math.ceil(order.length / 2) : order.length;
    for (let i = 0; i < parts; i++) {
      const u0 = a - side.reach + ((b - a) * i) / parts;
      const u1 = a - side.reach + ((b - a) * (i + 1)) / parts;
      const [upper, lower = upper] = order[Math.floor(((i + 0.5) * order.length) / parts)].split(' ');
      const [warm, cool] = [colors[upper], colors[lower]];
      if (upper === lower || detail === SKYLINE) {
        pane4(out, 'dichroic', side, u0, u1, y0, y1, 0.06, warm);
        continue;
      }
      const between = warm.map((v, k) => (v + cool[k]) / 2);
      const cuts = [y0, y0 + (y1 - y0) * 0.42, y0 + (y1 - y0) * 0.66, y1];
      for (const [k, color] of [cool, between, warm].entries())
        pane4(out, 'dichroic', side, u0, u1, cuts[k], cuts[k + 1], 0.06, color);
    }
    if (detail === SKYLINE) continue;
    // The screen turns back to the wall at its free end.
    const u = (a === 0 ? b : a) - side.reach;
    const q = [side.at(u, y0, 0.06), side.at(u, y0, depth), side.at(u, y1, depth), side.at(u, y1, 0.06)];
    quad(out, 'dichroic', q, normalFor(...q.slice(0, 3)), colors.teal);
  }
}

// Openings in the mesh: the terrace of the top storey on the west and the former media screen on the south.
const openings = {
  west: { from: -9.85, to: 9.95, low: levels[6], high: levels[7] },
  south: { from: -7.15, to: -1.85, low: levels[2], high: levels[3] },
};

function veil(out, side, name, detail) {
  const low = levels[1] - slabThickness;
  const high = name === 'south' ? levels[6] - 0.05 : top;
  const hole = openings[name];
  const field = (u0, u1, y0, y1) => pane4(out, 'veil', side, u0, u1, y0, y1, 0.05, mesh);
  if (hole && detail > SKYLINE) {
    field(-side.reach, hole.from, low, high);
    field(hole.to, side.reach, low, high);
    field(hole.from, hole.to, low, hole.low);
    field(hole.from, hole.to, hole.high, high);
  } else field(-side.reach, side.reach, low, high);
  // Hangers of the mesh and the rails at its top.
  const bays = detail === MASTER ? 11 : detail === DISTRICT ? 5 : 2;
  const r = detail === MASTER ? 0.045 : 0.07;
  for (let i = 0; i < bays; i++) {
    const u = -side.reach + 0.1 + ((2 * side.reach - 0.2) * i) / bays;
    block(out, 'frame', side, u - r, u + r, low, top, 0.08, 0.08 + 2 * r, steel);
  }
  for (const y of detail === MASTER ? [top - 0.09, top - 0.75] : [top - 0.12])
    block(out, 'frame', side, -side.reach + 0.02, side.reach - 0.12, y, y + 0.09, 0.07, 0.17, steel);
  if (detail === SKYLINE) return;
  // Horizontal slats before the lowest walkway, one guard rail along the others.
  const slats = detail === MASTER ? 10 : 3;
  const slat = detail === MASTER ? 0.075 : 0.2;
  for (let i = 0; i < slats; i++) {
    const y = levels[1] + 0.1 + (i * 1.6) / slats;
    pane4(out, 'frame', side, -side.reach + 0.1, side.reach - 0.1, y, y + slat, 0.19, steel);
    pane4(out, 'frame', { at: (u, v, d) => side.at(-u, v, d) }, -side.reach + 0.1, side.reach - 0.1, y, y + slat, 0.22, steel);
  }
  for (let floor = 2; floor < 7; floor++)
    block(out, 'frame', side, -side.reach + 0.12, side.reach - 0.12, levels[floor] + 1.06, levels[floor] + 1.12, 0.1, 0.15, steel);
}

function solarPanels(out, detail) {
  const side = sides.south;
  const [low, high] = [levels[6] + 0.02, top - 0.02];
  if (detail === SKYLINE) {
    pane4(out, 'photovoltaic', side, -side.reach, side.reach, low, high, 0.02, solar[0]);
    pane4(out, 'photovoltaic', { at: (u, y, d) => side.at(-u, y, d) }, -side.reach, side.reach, levels[7], high, 0.1, solar[1]);
    return;
  }
  const columns = detail === MASTER ? 22 : 11;
  const rows = [[0, 0.2], [0.245, 0.46], [0.5, 0.715], [0.775, 1]];
  const pitch = (2 * side.reach) / columns;
  for (const [j, [a, b]] of rows.entries())
    for (let i = 0; i < columns; i++) {
      const u = -side.reach + pitch * i;
      const margin = detail === MASTER ? 0.15 : 0.12;
      block(out, 'photovoltaic', side, u + margin, u + pitch - margin, low + (high - low) * a, low + (high - low) * b, 0, 0.05, solar[(i * 2 + j) % 3]);
    }
}

// Dark lines like the tracks of a circuit board, printed on the mesh of the east side.
const tracks = [
  [[-14.6, 15.2], [-11.6, 15.2], [-10.4, 14], [-6.2, 14]],
  [[-14.2, 13.3], [-12.2, 13.3], [-11, 12.4], [-7.4, 12.4], [-6.4, 13.2], [-2.6, 13.2]],
  [[-13.4, 11.2], [-9.6, 11.2], [-8.6, 10.2], [-3.4, 10.2], [-2.2, 11.4], [2.4, 11.4]],
  [[-12.4, 9.4], [-8, 9.4], [-6.8, 8.3], [-1.2, 8.3], [0, 9.4], [5.2, 9.4]],
  [[-4.6, 14.6], [-1, 14.6], [0.4, 13.2], [5.6, 13.2], [6.8, 14.4], [10.8, 14.4]],
  [[-1.2, 12.3], [3.8, 12.3], [5, 11.2], [10, 11.2], [11.4, 12.4], [14.6, 12.4]],
  [[1.2, 7.3], [6.4, 7.3], [7.6, 8.4], [12.2, 8.4], [13.2, 9.4], [15, 9.4]],
  [[4.4, 10.2], [8.2, 10.2], [9.4, 9.4], [11.8, 9.4]],
  [[3.2, 5.6], [8.6, 5.6], [9.8, 6.8], [14.8, 6.8]],
  [[7.4, 13], [9.4, 13], [10.4, 13.6], [14.4, 13.6]],
];

function circuit(out) {
  const side = sides.east;
  const lift = -1.5;
  for (const [n, path] of tracks.entries())
    for (let i = 1; i < path.length; i++) {
      const w = [0.3, 0.24, 0.17][n % 3];
      const [a, b] = [path[i - 1], path[i]].map(([u, y]) => [u, y + lift]);
      const q = [side.at(a[0], a[1] - w, 0), side.at(b[0], b[1] - w, 0), side.at(b[0], b[1] + w, 0), side.at(a[0], a[1] + w, 0)];
      quad(out, 'print', q, normalFor(...q.slice(0, 3)), trace);
    }
}

function ladders(out) {
  for (const [name, u] of [['west', -10.3], ['east', 10.3]]) {
    const side = sides[name];
    for (let floor = 1; floor < 7; floor++) {
      const [y0, y1] = [levels[floor], levels[floor + 1] - slabThickness];
      for (const s of [-0.3, 0.3]) block(out, 'frame', side, u + s - 0.03, u + s + 0.03, y0, y1, 0.5, 0.56, steel);
      for (let i = 1; i < 9; i++) {
        const y = y0 + ((y1 - y0) * i) / 9;
        pane4(out, 'frame', side, u - 0.27, u + 0.27, y - 0.03, y + 0.03, 0.53, steel);
      }
    }
  }
}

function floodlights(out) {
  const side = sides.south;
  const { from, to, low, high } = openings.south;
  for (const [a, b, y] of [[from, to, low + 0.06], [from, to, high - 0.62]])
    block(out, 'frame', side, a, b, y, y + 0.1, 0, 0.08, steel);
  for (const u of [from + 2, from + 4.7]) {
    block(out, 'frame', side, u - 0.04, u + 0.04, high - 0.5, high - 0.42, -1.1, 0, steel);
    block(out, 'panel', side, u - 0.32, u + 0.32, high - 0.62, high - 0.2, -1.35, -0.95, plant);
  }
}

function roofPlant(out, detail) {
  const y = levels[7];
  box(out, 'panel', [-3.4, y, -3.2], [3.4, stairHead, 3.6], plant);
  const units = [[-12.6, -10.4, -11.4, -4], [-12.4, -2.6, -9.6, 8.6], [-12.6, 10, -11, 13.4], [5, -12.2, 12.4, -9.8]];
  for (const [x0, z0, x1, z1] of detail === SKYLINE ? units.slice(1, 2) : units)
    box(out, 'panel', [x0, y, z0], [x1, y + 1.95, z1], plant);
  if (detail === SKYLINE) return;
  for (let i = 0; i < 6; i++) {
    const x = -8.4 + i * 2.5;
    box(out, 'panel', [x, y, -13.4], [x + 1.1, y + 1.5, -12.6], plant);
  }
  // Solar panels on the roof, in rows that face south.
  for (let i = 0; i < 4; i++) {
    const z = 6 + i * 2;
    const q = [[4.6, y + 0.15, z + 1.1], [12.8, y + 0.15, z + 1.1], [12.8, y + 0.65, z], [4.6, y + 0.65, z]];
    const back = [...q].reverse();
    quad(out, 'photovoltaic', q, normalFor(...q.slice(0, 3)), solar[i % 3]);
    quad(out, 'photovoltaic', back, normalFor(...back.slice(0, 3)), solar[1]);
  }
  // Radio masts on the corners and along the top of the mesh.
  const masts = [[14.9, 15.1, mast], [14.9, 11.6, mast - 0.2], [14.9, -15.1, mast - 0.4], [-14.9, -15.1, mast - 0.3], [-14.9, 15.1, mast - 0.9], [14.9, -10.6, mast - 0.6]];
  for (const [x, z, high] of masts) {
    box(out, 'frame', [x - 0.05, top - 1.6, z - 0.05], [x + 0.05, high, z + 0.05], steel);
    if (detail === MASTER) box(out, 'panel', [x - 0.14, high - 1.7, z - 0.14], [x + 0.14, high - 0.25, z + 0.14], plant);
  }
}

function hypercube(out, detail) {
  box(out, 'base', [-half[0], foot, -half[1]], [half[0], levels[0], half[1]], concrete);
  for (let floor = 1; floor < levels.length; floor++)
    box(
      out,
      floor === 7 ? 'roof' : 'slab',
      [-half[0] + 0.1, levels[floor] - slabThickness, -half[1] + 0.1],
      [half[0] - 0.1, levels[floor], half[1] - 0.1],
      floor === 7 ? membrane : concrete,
    );
  for (const [name, side] of Object.entries(sides)) {
    groundFloor(out, side, name, detail);
    for (let floor = 1; floor < 7; floor++) storeyWall(out, side, name, floor, detail);
    veil(out, side, name, detail);
  }
  solarPanels(out, detail);
  roofPlant(out, detail);
  if (detail === SKYLINE) return;
  circuit(out);
  if (detail < MASTER) return;
  ladders(out);
  floodlights(out);
}
export const buildModel = (out) => hypercube(out, MASTER);
export const buildDistrict = (out) => hypercube(out, DISTRICT);
export const buildSkyline = (out) => hypercube(out, SKYLINE);
