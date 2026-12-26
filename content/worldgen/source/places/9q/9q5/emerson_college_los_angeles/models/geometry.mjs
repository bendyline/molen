/**
 * Emerson College Los Angeles: a dark metal cube frame of two narrow housing towers under a trussed
 * roof. Folded metal screens line its court. A bulging glass front, a hung glass box and a broad
 * stair stand in the opening toward Sunset Boulevard (+Z, north); Gordon Street is on +X, west.
 * Measures: reference-rights/open-review.md.
 */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.25 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Green gray glazing',
    roughness: 0.28,
    metallic: 0.1,
  },
};
const panel = rgb('808386');
const seam = rgb('4b4e51');
const fin = rgb('5a5d60');
const behind = rgb('26292c');
const post = rgb('8f9396');
const band = rgb('d2d5d9');
const bandSeam = rgb('83878c');
const soffit = rgb('303336');
const truss = rgb('5c6064');
const scale = rgb('8b8f93');
const scaleDark = rgb('3a3d40');
const metal = rgb('66696c');
const shard = rgb('8f9295');
const lightShard = rgb('b7babd');
const concrete = rgb('9c988f');
const paving = rgb('aaa69d');
const roofTint = rgb('8e908e');
const glass = ['5a6b6a', '657775', '515f5f', '5f7170'].map(rgb);
const glassPale = rgb('93a5a3');
const darkGlass = rgb('2d3a3b');
const mullion = rgb('a9b0ae');
const teal = rgb('6fb0a8');

const top = 38.5;
const foot = -1.5;
const west = [17.65, 25.8];
const east = [-24.9, -16.2];
const front = 24.73;
const back = -25;
const bay = 3.05;

function face(out, slot, points, toward, color) {
  const n = normalFor(...points);
  if (!n.every(Number.isFinite) || Math.hypot(...n) < 0.5) return;
  const turned = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0;
  out.addTriangle(
    slot,
    'palette:#ffffff',
    turned ? points.toReversed() : points,
    turned ? n.map((v) => -v) : n,
    [[0, 0], [1, 0], [1, 1]],
    color,
  );
}
function area(a, b, c) {
  const u = b.map((v, i) => v - a[i]);
  const v = c.map((w, i) => w - a[i]);
  return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
}
/** A sheet over a ring of points, turned to the side `toward` points to. */
function sheet(out, slot, ring, toward, color) {
  for (let i = 1; i < ring.length - 1; i++) {
    const points = [ring[0], ring[i], ring[i + 1]];
    if (area(...points) > 0.002) face(out, slot, points, toward, color);
  }
}

/** Horizontal fins before a dark wall, over a band of pale panels. */
function louvredSide(out, tier, side) {
  const x = side > 0 ? 25.8 : -25.6;
  const wall = side > 0 ? 25.1 : -24.9;
  const toward = [side, 0, 0];
  const strip = (slot, at, z0, z1, y0, y1, color, lean = 0) =>
    sheet(out, slot, [[at, y0, z0], [at, y0, z1], [at - side * lean, y1, z1], [at - side * lean, y1, z0]], toward, color);
  strip('frame', wall + side * 0.02, back, front, 11.8, top, behind);
  // Windows glimpsed through the lower fins.
  const bays = 16;
  if (tier >= 2) {
    for (let i = 0; i < bays; i++) {
      const z = front - 0.9 - i * bay;
      for (const y of [12.6, 15.9]) strip('glass', wall + side * 0.08, z - 1.9, z, y, y + 2.2, glassPale);
    }
  }
  const rows = [7, 20, 40, 58][tier];
  const pitch = (top - 11.8) / rows;
  for (let i = 0; i < rows; i++) {
    const y = 11.8 + pitch * i;
    const deep = pitch * 0.62;
    strip('frame', x, back, front, y, y + deep, fin, 0.16);
    if (tier >= 2) sheet(out, 'frame', [[x, y, back], [x, y, front], [wall + side * 0.1, y, front], [wall + side * 0.1, y, back]], [0, -1, 0], behind);
  }
  if (tier) {
    const every = tier === 1 ? 2 : 1;
    for (let i = 0; i <= bays; i += every) {
      const z = front - i * bay;
      const wide = tier === 1 ? 0.12 : 0.05;
      strip('frame', x + side * 0.05, z - wide, z + wide, 11.8, top, post);
    }
  }
  // The pale band with its joints.
  box(out, 'frame', [Math.min(wall - side, x + side * 0.02), 5.5, back + 0.06], [Math.max(wall - side, x + side * 0.02), 11.8, front - 0.03], band);
  if (tier < 2) return;
  const joints = tier === 2 ? 5 : 10;
  for (let i = 1; i < joints; i++) {
    const y = 5.5 + (6.3 * i) / joints;
    strip('frame', x + side * 0.06, back, front - 0.03, y, y + 0.06, bandSeam);
  }
  for (let i = 1; i <= bays; i++) strip('frame', x + side * 0.06, front - i * bay - 0.04, front - i * bay + 0.04, 5.5, 11.8, bandSeam);
}

/** The metal frame toward Sunset Boulevard. */
function frontFrame(out, tier) {
  const slab = (x0, x1, y0, y1) => box(out, 'frame', [x0, y0, front - 0.8], [x1, y1, front], panel);
  slab(west[0], 25.58, 5.6, top);
  slab(east[0], east[1], 4, top);
  slab(east[1], west[0], 33.1, top);
  if (tier < 2) return;
  const z = front + 0.04;
  const line = (x0, x1, y0, y1) => sheet(out, 'frame', [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, 1], seam);
  const pitch = tier === 2 ? 1.32 : 0.66;
  for (let y = 5.6 + pitch; y < top - 0.2; y += pitch) {
    if (y > 33.1) line(east[0], west[1], y, y + 0.045);
    else {
      line(west[0], west[1], y, y + 0.045);
      if (y > 21) line(east[0], east[1], y, y + 0.045);
    }
  }
  for (const x of [20.4, 23.1]) line(x - 0.03, x + 0.03, 5.6, top);
  for (let x = 14.6; x > east[1]; x -= bay) line(x - 0.03, x + 0.03, 33.1, top);
  for (const x of [-19.1, -22]) line(x - 0.03, x + 0.03, 21, top);
}

function towers(out, tier) {
  // Solid cores; screens and frame stand before them.
  box(out, 'wall', [18.3, 5.45, back + 0.3], [25.05, top - 0.5, front - 0.7], metal);
  box(out, 'wall', [-24.85, foot, back + 0.3], [-16.8, top - 0.5, front - 0.7], metal);
  for (const [x0, x1] of [[17.65, 25.58], [-25.38, -16.2]]) {
    box(out, 'roof', [x0, top - 0.5, back], [x1, top, front - 0.8], roofTint);
    box(out, 'frame', [x0, 5.5, back], [x1, top - 0.5, back + 0.32], panel);
    if (!tier) continue;
    for (let floor = 0; floor < 8; floor++) {
      const y = 9 + floor * 3.5;
      sheet(out, 'glass', [[x0 + 1.1, y, back - 0.04], [x1 - 1.1, y, back - 0.04], [x1 - 1.1, y + 1.8, back - 0.04], [x0 + 1.1, y + 1.8, back - 0.04]], [0, 0, -1], darkGlass);
    }
  }
  // Concrete ground floor and the V of the corner.
  box(out, 'wall', [18.3, foot, back + 0.3], [23.6, 5.5, 19.4], concrete);
  if (tier) {
    beam(out, 'wall', [24.6, foot, 21.8], [24.6, 5.6, 21.5], 1.1, 1.1, concrete);
    beam(out, 'wall', [24.6, foot, 22.3], [24.6, 5.6, 24], 0.9, 0.8, concrete);
  } else box(out, 'wall', [24, foot, 21], [25.2, 5.6, 22.5], concrete);
}

/** Folded metal scales on both long walls of the court. */
function courtScreens(out, tier) {
  // The screens start where the rear panels of the towers end.
  const rear = back + 0.36;
  for (const [x, side] of [[-16.2, 1], [17.65, -1]]) {
    const toward = [side, 0, 0];
    const wall = (y0, y1, z0, z1, d0, d1, color) =>
      sheet(out, 'frame', [[x + side * d0, y0, z0], [x + side * d0, y0, z1], [x + side * d1, y1, z1], [x + side * d1, y1, z0]], toward, color);
    wall(6, top - 0.6, rear, front - 0.8, 0, 0, tier ? scaleDark : metal);
    if (!tier) continue;
    const rows = [0, 9, 15, 26][tier];
    const columns = [0, 1, 16, 32][tier];
    const high = (37.4 - 8) / rows;
    const long = (front - 0.9 - rear) / columns;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const shift = ((c % 2) * high) / 2;
        const y = 8 + r * high + (columns > 1 ? shift : 0);
        if (y + high * 0.7 > 37.6) continue;
        const z = rear + c * long;
        const out0 = c % 2 ? 0.5 : 0.34;
        wall(y, y + high * 0.72, z + 0.03, z + long - 0.03, out0, 0.08, (r + c) % 3 ? scale : metal);
      }
    }
  }
}

/** Deep roof with open trusses between the towers. */
function canopy(out, tier) {
  box(out, 'roof', [east[1], 37.9, 14], [west[0], top, front - 0.8], roofTint);
  sheet(out, 'frame', [[east[1], 37.85, 14], [west[0], 37.85, 14], [west[0], 37.85, front], [east[1], 37.85, front]], [0, -1, 0], soffit);
  const member = (a, b, w = 0.3) => beam(out, 'frame', a, b, w, w, truss);
  const lines = tier < 2 ? [14] : [14, 17.4, 20.8];
  const count = tier < 2 ? 4 : 11;
  const [x0, x1] = [east[1] + 0.1, west[0] - 0.1];
  for (const z of lines) {
    if (tier < 2) {
      box(out, 'frame', [east[1], 33.1, z], [west[0], 37.9, z + 0.4], truss);
      continue;
    }
    member([x0, 33.4, z], [x1, 33.4, z], 0.4);
    member([x0, 37.6, z], [x1, 37.6, z], 0.4);
    for (let i = 0; i < count; i++) {
      const [a, b] = [i, i + 1].map((v) => x0 + ((x1 - x0) * v) / count);
      member([a, i % 2 ? 37.6 : 33.4, z], [b, i % 2 ? 33.4 : 37.6, z], 0.22);
    }
  }
  if (tier < 2) return;
  for (let i = 0; i <= count; i++) {
    const x = x0 + ((x1 - x0) * i) / count;
    member([x, 33.4, 14], [x, 33.4, front - 0.8], 0.24);
  }
  for (let i = 0; i < count; i += 1) {
    const [a, b] = [i, i + 1].map((v) => x0 + ((x1 - x0) * v) / count);
    member([a, 33.4, i % 2 ? 14 : front - 0.8], [b, 33.4, i % 2 ? front - 0.8 : 14], 0.18);
  }
  // The pierced girder behind the roof.
  member([x0, 33.3, 11.5], [x1, 33.3, 11.5], 0.3);
  member([x0, 35.1, 11.5], [x1, 35.1, 11.5], 0.3);
  const cells = tier === 2 ? 14 : 28;
  for (let i = 0; i <= cells; i++) {
    const x = x0 + ((x1 - x0) * i) / cells;
    member([x, 33.3, 11.5], [x, 35.1, 11.5], 0.36);
  }
}

/** A glazed face between two upright edges, with rows and columns of mullions. */
function glazed(out, tier, [a0, a1], [b0, b1], columns, rows, toward, pale = 0) {
  const p = (u, v, lift = 0) =>
    [0, 1, 2].map((i) => {
      const low = a0[i] + (b0[i] - a0[i]) * u;
      const high = a1[i] + (b1[i] - a1[i]) * u;
      return low + (high - low) * v + toward[i] * lift;
    });
  if (tier < 2) {
    sheet(out, 'glass', [p(0, 0), p(1, 0), p(1, 1), p(0, 1)], toward, glass[0]);
    if (tier) for (let j = 1; j < rows; j++) sheet(out, 'frame', [p(0, j / rows - 0.012, 0.06), p(1, j / rows - 0.012, 0.06), p(1, j / rows + 0.012, 0.06), p(0, j / rows + 0.012, 0.06)], toward, mullion);
    return;
  }
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const color = pale && j === rows - pale && i % 2 ? glassPale : glass[(i * 3 + j) % 4];
      sheet(out, 'glass', [p(i / columns, j / rows), p((i + 1) / columns, j / rows), p((i + 1) / columns, (j + 1) / rows), p(i / columns, (j + 1) / rows)], toward, color);
    }
  }
  const w = 0.045;
  const across = Math.hypot(b0[0] - a0[0], b0[2] - a0[2]);
  const up = Math.max(a1[1] - a0[1], b1[1] - b0[1]);
  for (let i = 0; i <= columns; i++) {
    const [l, r] = [Math.max(0, i / columns - w / across), Math.min(1, i / columns + w / across)];
    sheet(out, 'frame', [p(l, 0, 0.05), p(r, 0, 0.05), p(r, 1, 0.05), p(l, 1, 0.05)], toward, mullion);
  }
  for (let j = 0; j <= rows; j++) {
    const [l, h] = [Math.max(0, j / rows - 0.09 / up), Math.min(1, j / rows + 0.09 / up)];
    sheet(out, 'frame', [p(0, l, 0.09), p(1, l, 0.09), p(1, h, 0.09), p(0, h, 0.09)], toward, mullion);
  }
}

/** The bulging glass front, from the east corner to its peak, with the folded metal beside it. */
function glassFront(out, tier) {
  const plan = [
    [-25.75, 25.4, 21.6],
    [-20.4, 26.3, 22.1],
    [-15.2, 26.9, 22.5],
    [-7.8, 26.8, 23.1],
  ];
  const low = 4.4;
  const lean = (z) => z - 0.8;
  for (let i = 0; i < plan.length - 1; i++) {
    const [[x0, z0, y0], [x1, z1, y1]] = [plan[i], plan[i + 1]];
    const n = [z0 - z1, 0, x1 - x0];
    const size = Math.hypot(...n);
    const last = i === plan.length - 2;
    const bottom = last ? -1.2 : x1;
    glazed(out, tier, [[x0, low, lean(z0)], [x0, y0, z0]], [[bottom, low, lean(last ? 26.9 : z1)], [x1, y1, z1]], last ? 6 : 4, 6, n.map((v) => v / size), 3);
    sheet(out, 'roof', [[x0, y0, z0], [x1, y1, z1], [x1, y1 - 0.4, 14], [x0, y0 - 0.4, 14]], [0, 1, 0], roofTint);
    sheet(out, 'frame', [[x0, low, lean(z0)], [bottom, low, lean(z1)], [bottom, low, 20], [x0, low, 20]], [0, -1, 0], soffit);
    // Dark glazing of the ground floor.
    sheet(out, 'glass', [[x0, foot, 24.4], [bottom, foot, 24.4], [bottom, low, 24.4], [x0, low, 24.4]], [0, 0, 1], darkGlass);
  }
  sheet(out, 'glass', [[-25.75, low, 24.6], [-25.75, low, 20], [-25.75, 21.3, 20], [-25.75, 21.6, 25.4]], [-1, 0, 0], glass[2]);
  sheet(out, 'wall', [[-25.75, foot, 24.4], [-25.75, foot, 20], [-25.75, low, 20], [-25.75, low, 24.6]], [-1, 0, 0], concrete);
  sheet(out, 'frame', [[-25.75, foot, 20], [-24.8, foot, 20], [-24.8, 21.3, 20], [-25.75, 21.3, 20]], [0, 0, -1], metal);
  // The upright metal fold that ends the glass.
  sheet(out, 'frame', [[-7.8, 23.1, 26.8], [-1.2, 4.4, 26.1], [-2.4, 4.4, 17], [-8.4, 22.7, 17]], [1, 0.3, 0], shard);
  if (tier) {
    sheet(out, 'frame', [[-7.7, 23.2, 26.9], [-3.3, 11.9, 26.6], [-2.9, 12, 26.3], [-6.4, 22.2, 24.6]], [0.8, 0.2, 0.6], panel);
    sheet(out, 'frame', [[-3.3, 11.9, 26.5], [-0.9, 16.6, 23.4], [-3.8, 17.4, 23.4]], [0.2, 0.2, 1], lightShard);
  }
  // The glass wedge below the falling edge of the terrace.
  const [head, tail] = [[-3.4, 11.9], [19.6, 1.9]];
  const slope = (x) => head[1] + ((tail[1] - head[1]) * (x - head[0])) / (tail[0] - head[0]);
  const spans = [2, 4, 8, 14][tier];
  for (let i = 0; i < spans; i++) {
    const [a, b] = [i, i + 1].map((v) => head[0] + ((tail[0] - head[0]) * v) / spans);
    const under = (x) => (x < 9 ? 0.2 : 0.2 + ((x - 9) * 0.6) / 10.6);
    sheet(out, 'glass', [[a, under(a), 26], [b, under(b), 26], [b, slope(b), 26.5], [a, slope(a), 26.5]], [0, 0, 1], glass[i % 4]);
    if (tier >= 2) sheet(out, 'frame', [[a - 0.04, under(a), 26.05], [a + 0.04, under(a), 26.05], [a + 0.04, slope(a), 26.55], [a - 0.04, slope(a), 26.55]], [0, 0, 1], mullion);
  }
  sheet(out, 'frame', [[head[0], foot, 21], [head[0], foot, 26.1], [head[0], head[1], 26.4], [head[0], head[1], 21]], [-1, 0, 0], metal);
  beam(out, 'frame', [...head, 26.4], [...tail, 26.4], 0.34, 0.42, shard);
  sheet(out, 'frame', [[head[0], foot, 26.1], [tail[0], foot, 26.1], [tail[0], 1.1, 26.1], [head[0], 0.3, 26.1]], [0, 0, 1], concrete);
}

/** The classroom volume in the court, with the glass box that hangs over the terrace. */
function classrooms(out, tier) {
  const prism = (plan, low, high, color, lid) => {
    let turn = 0;
    for (let i = 0; i < plan.length; i++) {
      const [[a, b], [c, d]] = [plan[i], plan[(i + 1) % plan.length]];
      turn += a * d - c * b;
    }
    const s = turn > 0 ? 1 : -1;
    for (let i = 0; i < plan.length; i++) {
      const j = (i + 1) % plan.length;
      const [a, b] = [plan[i], plan[j]];
      if (i === 0 && lid === 'hung') continue;
      sheet(out, 'frame', [[a[0], low(a), a[1]], [b[0], low(b), b[1]], [b[0], high(b), b[1]], [a[0], high(a), a[1]]], [(b[1] - a[1]) * s, 0, (a[0] - b[0]) * s], color);
    }
    sheet(out, 'roof', plan.map((p) => [p[0], high(p), p[1]]), [0, 1, 0], roofTint);
    sheet(out, 'frame', plan.map((p) => [p[0], low(p), p[1]]), [0, -1, 0], soffit);
  };
  const hung = [[-4.7, 23.9], [3.6, 20.8], [7.6, 15.5], [8.4, 2], [-11.5, 2], [-11.5, 20]];
  prism(hung, () => 17, () => 26, metal, 'hung');
  glazed(out, tier, [[-4.7, 17, 23.9], [-4.7, 26, 23.9]], [[3.6, 17, 20.8], [3.6, 26, 20.8]], 6, 3, [0.35, 0, 0.94]);
  prism([[-15.8, 13.5], [9.5, 12], [9.5, -14], [-15.8, -14]], () => 5.9, () => 17.2, metal);
  prism([[-9, 3], [6, 3], [4, -12], [-7, -12]], () => 17, () => 22.5, metal);
  if (!tier) return;
  for (const y of [9.4, 13]) sheet(out, 'glass', [[-13, y, -14.05], [7, y, -14.05], [7, y + 2, -14.05], [-13, y + 2, -14.05]], [0, 0, -1], darkGlass);
}

/** Podium, terrace and the broad stair up from the corner. */
function ground(out, tier) {
  box(out, 'wall', [-16.3, foot, -26.95], [17.4, 6, 21], concrete);
  box(out, 'wall', [-25.75, foot, -26.95], [16.4, 5.4, -24.6], concrete);
  sheet(out, 'glass', [[4, 0, 21.05], [17.3, 0, 21.05], [17.3, 5.2, 21.05], [4, 5.2, 21.05]], [0, 0, 1], darkGlass);
  box(out, 'wall', [-7, 5.5, 21], [12, 6, 26.1], paving);
  const [x0, x1] = [24.6, 12];
  const [z0, z1] = [23.4, 26.1];
  const steps = [1, 5, 16, 34][tier];
  if (!tier) sheet(out, 'wall', [[x0, 0, z0], [x0, 0, z1], [x1, 6, z1], [x1, 6, z0]], [0.4, 1, 0], paving);
  for (let i = 0; tier && i < steps; i++) {
    const [a, b] = [i, i + 1].map((v) => x0 + ((x1 - x0) * v) / steps);
    const [low, y] = [(6 * i) / steps, (6 * (i + 1)) / steps];
    sheet(out, 'wall', [[a, low, z0], [a, low, z1], [a, y, z1], [a, y, z0]], [1, 0, 0], concrete);
    sheet(out, 'wall', [[a, y, z0], [a, y, z1], [b, y, z1], [b, y, z0]], [0, 1, 0], paving);
  }
  for (const [z, s] of [[z0, -1], [z1, 1]]) sheet(out, 'wall', [[x0, foot, z], [x1, foot, z], [x1, 6, z], [x0, 0, z]], [0, 0, s], concrete);
  sheet(out, 'wall', [[x0, foot, z0], [x0, foot, z1], [x0, 0, z1], [x0, 0, z0]], [1, 0, 0], concrete);
  if (!tier) return;
  // Glass balustrades beside the stair and along the terrace.
  for (const s of [1, -1]) {
    const z = z0 - 0.1 + s * 0.04;
    sheet(out, 'glass', [[x0 + 0.5, -0.1, z], [x1, 5.9, z], [x1, 7.2, z], [x0 + 0.5, 1.2, z]], [0, 0, s], teal);
    sheet(out, 'glass', [[4, 6, 21 + s * 0.04], [17.4, 6, 21 + s * 0.04], [17.4, 7.2, 21 + s * 0.04], [4, 7.2, 21 + s * 0.04]], [0, 0, s], teal);
  }
}

function build(out, tier) {
  ground(out, tier);
  towers(out, tier);
  louvredSide(out, tier, 1);
  louvredSide(out, tier, -1);
  frontFrame(out, tier);
  courtScreens(out, tier);
  canopy(out, tier);
  glassFront(out, tier);
  classrooms(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
