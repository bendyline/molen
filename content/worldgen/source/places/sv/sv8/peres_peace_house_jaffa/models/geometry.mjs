/**
 * Peres Center for Peace and Innovation, Jaffa: a long box of pale concrete courses and glass
 * strips set into the slope above the sea, with a blue glass bay hanging over the entrance.
 * -X is the sea end, +X the street end on Kedem Street; the ground rises by 7 m between them.
 */
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  strip: { slot: 'window', graph: 'metal_painted', roughness: 0.4, metallic: 0.12 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.3, metallic: 0.14 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  sign: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84, metallic: 0 },
};

const LENGTH = 48.1;
const WIDTH = 15.3;
const FOOT = -1.6;
const TOP = 18.25;
/** Depth of the recess behind the bay and thickness of the side walls that frame it. */
const RECESS = 1.2;
const CHEEK = 0.85;
const BAY = { reach: 2.6, y0: 5.9, y1: 13.1 };

const courseTones = ['b9ba9f', 'b1b399', 'c0c0a7', 'a9ac94'].map(rgb);
const stripTones = ['7f979c', '6c858d', '8aa1a3', '5f7882'].map(rgb);
const joint = rgb('6f7163');
const slab = rgb('b3ab98');
const blue = ['4f7fa6', '5a89ae', '466f97', '6492b4'].map(rgb);
const dark = rgb('3f5566');
const mullion = rgb('b9c2c4');
const rail = rgb('a9c9d2');
const logo = rgb('2f9edb');
const paving = rgb('b5b1a6');
const membrane = rgb('b0aea6');
const lamp = rgb('55585a');

/** Heights of the strips and courses at the street corner, read from the photograph. */
const EDGES = [
  [18.25, 17.88, 0],
  [17.88, 17.44, 1],
  [17.44, 16.87, 2],
  [16.87, 16.49, 0],
  [16.49, 16.05, 1],
  [16.05, 15.65, 0],
  [15.65, 15.47, 1],
  [15.47, 15.11, 0],
  [15.11, 14.85, 1],
  [14.85, 14.47, 0],
  [14.47, 13.95, 2],
  [13.95, 13.48, 0],
  [13.48, 13.13, 1],
  [13.13, 12.61, 2],
  [12.61, 12.29, 0],
  [12.29, 11.95, 1],
  [11.95, 11.58, 0],
  [11.58, 11.18, 2],
  [11.18, 10.79, 0],
  [10.79, 10.66, 1],
  [10.66, 10.27, 0],
  [10.27, 9.77, 2],
  [9.77, 9.36, 0],
  [9.36, 8.91, 1],
  [8.91, 8.56, 2],
  [8.56, 8.27, 0],
  [8.27, 7.95, 1],
  [7.95, 7.65, 0],
];
/** Below the street corner the order of the courses goes on down to the entrance level. */
function courses() {
  const list = EDGES.slice();
  const start = EDGES.findIndex(([y]) => y === 14.47);
  const step = 14.47 - 7.65;
  for (let turn = 1; turn < 3; turn++)
    for (const [y1, y0, kind] of EDGES.slice(start)) {
      const [a, b] = [y1 - turn * step, Math.max(FOOT, y0 - turn * step)];
      if (a > FOOT + 0.05) list.push([a, b, kind]);
    }
  return list;
}
/** Projection of a glass strip, a slim course and a deep course in front of the wall line. */
const PROUD = [0, 0.1, 0.17];

const V = ([a, b], y) => [a - LENGTH / 2, y, b - WIDTH / 2];

/** Outline of the building from the south cheek of the sea end round to the north cheek. */
const outline = (d) => [
  [RECESS, WIDTH - CHEEK - d],
  [-d, WIDTH - CHEEK - d],
  [-d, WIDTH + d],
  [LENGTH + d, WIDTH + d],
  [LENGTH + d, -d],
  [-d, -d],
  [-d, CHEEK + d],
  [RECESS, CHEEK + d],
];

function wall(out, slot, p, q, y0, y1, color) {
  quad4(out, slot, V(p, y0), V(q, y0), V(q, y1), V(p, y1), color);
}

/** Level strip between the outlines at two offsets, facing up or down. */
function ledge(out, slot, d0, d1, y, up, color) {
  const [inner, outer] = [outline(d0), outline(d1)];
  for (let i = 0; i + 1 < inner.length; i++) {
    const ring = [V(outer[i], y), V(outer[i + 1], y), V(inner[i + 1], y), V(inner[i], y)];
    if (!up) ring.reverse();
    quad4(out, slot, ...ring, color);
  }
}

function skin(out, detail) {
  const list = detail ? courses() : merged();
  list.forEach(([y1, y0, kind], row) => {
    const d = PROUD[kind];
    const line = outline(d);
    const slot = kind ? 'concrete' : 'strip';
    const tones = kind ? courseTones : stripTones;
    for (let i = 0; i + 1 < line.length; i++) {
      const [p, q] = [line[i], line[i + 1]];
      const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const bays = detail === 2 ? Math.max(1, Math.round(long / (kind ? 6.9 : 5.3))) : 1;
      const shift = detail === 2 && bays > 1 ? ((row * 5) % 7) / 7 - 0.5 : 0;
      const at = (k) => {
        const t = k <= 0 ? 0 : k >= bays ? 1 : (k + shift * 0.6) / bays;
        return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      };
      for (let k = 0; k < bays; k++) {
        const tone = tones[(row * 3 + k * 5 + i + ((row * k) % 3)) % tones.length];
        wall(out, slot, at(k), at(k + 1), y0, y1, tone);
        if (detail !== 2 || !k) continue;
        const c = at(k);
        const [ax, az] = [(q[0] - p[0]) / long, (q[1] - p[1]) / long];
        const off = ([x, z], s) => [x + ax * s - az * 0.035, z + az * s + ax * 0.035];
        wall(out, 'frame', off(c, -0.035), off(c, 0.035), y0, y1, joint);
      }
    }
    if (kind) {
      ledge(out, 'concrete', 0, d, y1, true, courseTones[2]);
      ledge(out, 'concrete', 0, d, y0, false, joint);
    }
  });
}

/** Wider bands for the far view, with the same share of glass. */
function merged() {
  const list = [];
  for (let y = TOP, k = 0; y > FOOT + 0.1; k++) {
    const next = Math.max(FOOT, y - (k % 2 ? 1.25 : 0.85));
    list.push([y, next, k % 2 ? 2 : 0]);
    y = next;
  }
  return list;
}

function box(out, slot, a0, a1, b0, b1, y0, y1, color, options) {
  abox(out, slot, V([a0, b0], y0), V([a1, b1], y1), color, options);
}

function roof(out, detail) {
  ledge(out, 'concrete', -0.32, 0, TOP, true, courseTones[2]);
  const inner = outline(-0.32);
  for (let i = 0; i + 1 < inner.length; i++)
    wall(out, 'concrete', inner[i + 1], inner[i], 17.7, TOP, courseTones[1]);
  quad4(
    out,
    'roof',
    V([0.2, WIDTH - 0.2], 17.72),
    V([LENGTH - 0.2, WIDTH - 0.2], 17.72),
    V([LENGTH - 0.2, 0.2], 17.72),
    V([0.2, 0.2], 17.72),
    membrane,
  );
  // Concrete canopy over the terrace on the bay.
  box(out, 'concrete', -0.15, RECESS + 0.6, CHEEK - 0.1, WIDTH - CHEEK + 0.1, 17.5, 18.02, slab);
  // Plant is not visible in the photographs; two low generic boxes.
  box(out, 'roof', 16, 23, 4.8, 9.2, 17.7, 18.9, courseTones[3], { bottom: false });
  box(out, 'roof', 31, 36, 5.4, 10, 17.7, 18.7, courseTones[3], { bottom: false });
  if (detail === 2)
    for (const b of [1.6, 2.6, 3.6, 11.7, 12.7, 13.7]) {
      box(out, 'frame', -0.1, 0.2, b - 0.2, b + 0.2, 18, 18.5, lamp, { bottom: false });
    }
}

/** Faces of a pane wall that looks to the sea: s runs from north to south, d out to the west. */
function seaPane(out, slot, a, s0, s1, y0, y1, color) {
  quad4(out, slot, V([a, s0], y0), V([a, s1], y0), V([a, s1], y1), V([a, s0], y1), color);
}

function bay(out, detail) {
  const [b0, b1] = [CHEEK + 0.05, WIDTH - CHEEK - 0.05];
  const front = -BAY.reach;
  const { y0, y1 } = BAY;
  const height = y1 - y0;
  box(out, 'concrete', front, RECESS, b0, b1, y0 - 0.32, y0, slab);
  box(out, 'concrete', front, RECESS, b0, b1, y1 - 0.12, y1, slab, { bottom: false });
  const columns = 5;
  const w = (b1 - b0) / columns;
  const rows = [
    [0.25, 0.5, 0.75],
    [0.4, 0.55, 0.88],
    [0.24, 0.7],
    [0.38, 0.87],
    [0.25, 0.5, 0.75],
  ];
  const side = (b, y, h, d, a0, a1, slot, color) => {
    const south = b > WIDTH / 2;
    const z = b + (south ? d : -d);
    const [p, q] = south ? [a0, a1] : [a1, a0];
    wall(out, slot, [p, z], [q, z], y, y + h, color);
  };
  for (let c = 0; c < columns; c++) {
    const [s0, s1] = [b0 + c * w, b0 + (c + 1) * w];
    const cuts = detail === 2 ? [0, ...rows[c], 1] : [0, 1];
    for (let r = 0; r + 1 < cuts.length; r++) {
      const [ya, yb] = [y1 - cuts[r + 1] * height, y1 - cuts[r] * height];
      seaPane(out, 'glass', front, s0, s1, ya, yb, blue[(c * 3 + r * 2) % blue.length]);
      if (detail && r) seaPane(out, 'frame', front - 0.05, s0, s1, yb - 0.05, yb + 0.05, mullion);
    }
    if (detail && c) seaPane(out, 'frame', front - 0.08, s0 - 0.06, s0 + 0.06, y0, y1, mullion);
  }
  for (const b of [b0, b1])
    for (let r = 0; r < (detail === 2 ? 4 : 1); r++) {
      const h = detail === 2 ? height / 4 : height;
      side(b, y0 + r * h, h, 0, front, RECESS, 'glass', blue[(r + (b > 7 ? 1 : 3)) % blue.length]);
      if (detail === 2 && r) side(b, y0 + r * h - 0.05, 0.1, 0.05, front, 0, 'frame', mullion);
    }
  if (detail)
    for (const y of [y0 - 0.02, y1 - 0.08])
      seaPane(out, 'frame', front - 0.1, b0, b1, y, y + 0.12, mullion);
  // Glass railing of the terrace on the bay.
  if (detail) {
    box(out, 'glass', front, front + 0.05, b0, b1, y1, y1 + 1.1, rail, { bottom: false });
    for (const b of [b0, b1 - 0.05])
      box(out, 'glass', front + 0.06, -0.2, b, b + 0.05, y1, y1 + 1.1, rail, { bottom: false });
  }
  // Glazed wall behind the terrace and below the bay.
  const [g0, g1] = [CHEEK, WIDTH - CHEEK];
  seaPane(out, 'glass', RECESS, g0, g1, y1, 17.5, detail ? blue[2] : dark);
  seaPane(out, 'glass', RECESS, g0, g1, FOOT, y0 - 0.3, dark);
  if (!detail) return;
  const span = (g1 - g0) / 5;
  const line = (s, half, ya, yb, d) =>
    seaPane(out, 'frame', RECESS - d, s - half, s + half, ya, yb, mullion);
  for (let c = 1; c < 5; c++) {
    line(g0 + c * span, 0.06, y1, 17.5, 0.08);
    line(g0 + c * span, 0.06, 0, y0 - 0.32, 0.08);
  }
  line((g0 + g1) / 2, (g1 - g0) / 2, 15.3, 15.4, 0.05);
  if (detail < 2) return;
  const cross = [
    [4.9, 2.4],
    [4, 2.9],
    [4.9, 2.9],
    [4.1, 2.2],
    [4.9, 2.9],
  ];
  cross.forEach((heights, c) => {
    for (const y of heights) line(g0 + (c + 0.5) * span, span / 2, y - 0.05, y + 0.05, 0.05);
    for (const y of heights)
      seaPane(
        out,
        'glass',
        RECESS - 0.035,
        g0 + c * span + 0.1,
        g0 + (c + 1) * span - 0.1,
        y + 0.1,
        Math.min(y + 0.9, 5.4),
        blue[(c + 1) % 4],
      );
  });
  // Two pairs of doors.
  for (const c of [1, 2])
    for (let k = 0; k <= 2; k++) line(g0 + (c + 0.12 + k * 0.38) * span, 0.05, 0, 2.6, 0.1);
}

/** Blue waves and three lines of lettering near the street end of the north side. */
function sign(out, detail) {
  const [a0, a1] = [37.1, 46];
  const d = -0.3;
  const face = (p0, p1, q0, q1) =>
    // Seen from the north, a grows to the left.
    quad4(
      out,
      'sign',
      V([p1[0], d], p1[1]),
      V([p0[0], d], p0[1]),
      V([q0[0], d], q0[1]),
      V([q1[0], d], q1[1]),
      logo,
    );
  const at = (t) => a0 + (a1 - a0) * t;
  if (!detail) {
    face([a0, 15.4], [a1, 15.4], [a0, 16.7], [a1, 16.7]);
    return;
  }
  const wave = (t, phase, size) => Math.sin(t * 7 + phase) * size;
  const steps = detail === 2 ? 12 : 5;
  const bands = [
    [(t) => 16.72 - 0.1 * t, (t) => 16.28 + wave(t, 0.4, 0.1)],
    [(t) => 16.2 + wave(t, 0.4, 0.1), (t) => 15.85 + wave(t, 1.5, 0.13)],
    [(t) => 15.78 + wave(t, 1.5, 0.13), (t) => 15.45 + wave(t, 2.4, 0.1)],
    [(t) => 15.28 + wave(t, 2.8, 0.09), (t) => 15.14 + wave(t, 3.4, 0.05)],
  ];
  for (const [top, low] of bands)
    for (let k = 0; k < steps; k++) {
      const [s, t] = [k / steps, (k + 1) / steps];
      face([at(s), low(s)], [at(t), low(t)], [at(s), top(s)], [at(t), top(t)]);
    }
  if (detail < 2) return;
  for (const [y, h] of [
    [14.45, 0.34],
    [13.85, 0.28],
  ])
    for (let k = 0; k < 33; k++) {
      if (k === 10 || k === 11 || k === 21 || k === 22 || k === 16) continue;
      const a = a0 + 0.15 + k * 0.265;
      face(
        [a, y],
        [a + 0.17, y],
        [a, y + h * (k % 3 ? 0.75 : 1)],
        [a + 0.17, y + h * (k % 3 ? 0.75 : 1)],
      );
    }
}

function build(out, detail) {
  skin(out, detail);
  roof(out, detail);
  bay(out, detail);
  sign(out, detail);
  box(out, 'concrete', -6.5, RECESS - 0.1, -0.6, WIDTH + 0.6, FOOT, 0, paving, { bottom: false });
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
