/**
 * Depot Boijmans Van Beuningen, Rotterdam: a mirrored bowl, 40 m wide on the ground and 60 m at the
 * roof, with a birch wood on top. The sides rise almost straight and turn in quickly near the ground.
 * +Z is the main entrance (13 degrees east of north). Meters; y = 0 is the paving. The outline is
 * OpenStreetMap way 496290580; the profile, windows and trees were measured on three open photographs.
 */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  box,
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  mirror: {
    localRef: 'palette:#ffffff',
    name: 'Mirror panels with painted reflections',
    slot: 'wall',
    roughness: 0.2,
    metallic: 0.4,
  },
  joint: { graph: 'metal_painted', slot: 'trim', roughness: 0.78, metallic: 0.09 },
  foot: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.91, metallic: 0 },
  lobby: {
    localRef: 'palette:#ffffff',
    name: 'Windows and entrance glass',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.07,
  },
  foliage: {
    localRef: 'palette:#ffffff',
    name: 'Roof birches',
    slot: 'roof',
    roughness: 0.95,
    metallic: 0,
  },
  bark: { graph: 'wood_vertical', slot: 'trim', roughness: 0.85, metallic: 0 },
};

const DEG = Math.PI / 180;
/** Compass bearing of +Z. */
const FRONT = 13;
const TOP = 39.5;
const TERRACE = 38.3;
const DOOR = 2.9;

const joint = [0.3, 0.33, 0.36],
  steel = [0.66, 0.69, 0.71],
  concrete = [0.59, 0.56, 0.52],
  paving = [0.6, 0.59, 0.56],
  roofPale = [0.74, 0.75, 0.75],
  dark = [0.1, 0.12, 0.14],
  pane = [0.26, 0.34, 0.45],
  paneFrame = [0.52, 0.58, 0.66],
  rail = [0.62, 0.72, 0.78],
  birch = [0.72, 0.7, 0.62],
  white = [0.93, 0.93, 0.92];
const greens = [
  [0.27, 0.39, 0.16],
  [0.33, 0.45, 0.2],
  [0.24, 0.35, 0.16],
];

/** Half the width of the bowl at each height, from the silhouettes. */
const PROFILE = [
  [-0.9, 19.6],
  [0, 20],
  [1.4, 21.8],
  [DOOR, 23.3],
  [5, 24.9],
  [7.9, 26.5],
  [13.3, 28.3],
  [21.6, 29.4],
  [29, 29.95],
  [TOP, 29.9],
];
function radius(y) {
  for (let i = 1; i < PROFILE.length; i++) {
    const [y1, r1] = PROFILE[i];
    if (y > y1 + 1e-9 && i < PROFILE.length - 1) continue;
    const [y0, r0] = PROFILE[i - 1];
    return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return 30;
}
/** Angle from +Z toward +X of a compass bearing. */
const bearing = (degrees) => (FRONT - degrees) * DEG;
function on(angle, y, proud = 0) {
  const r = radius(y) + proud;
  return [r * Math.sin(angle), y, r * Math.cos(angle)];
}
const circle = (r, y, count) =>
  Array.from({ length: count }, (_, i) => {
    const a = (2 * Math.PI * i) / count;
    return [r * Math.sin(a), y, r * Math.cos(a)];
  });
function q(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * Math.max(0, Math.min(1, t)));
/** A repeatable value from 0 to 1 for a panel. */
function chance(i, j = 0) {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** What the mirror shows at a height: open sky above, the city at mid height, the park's paving below. */
function reflected(column, y, columns) {
  const turn = column / columns;
  const wave = 0.5 + 0.5 * Math.sin(turn * 2 * Math.PI * 5 + 0.7);
  const tint = 0.97 + 0.06 * chance(column, Math.round(y * 3));
  const ground = mix([0.56, 0.56, 0.55], [0.66, 0.66, 0.64], y / 9);
  const park = mix([0.36, 0.41, 0.31], [0.33, 0.37, 0.41], (y - 11) / 7);
  const color =
    y > 19
      ? mix([0.74, 0.81, 0.88], [0.42, 0.55, 0.72], (y - 19) / 20)
      : mix(ground, park, (y - 8.5 - 2.5 * wave - chance(column, 9)) / 3);
  return color.map((value) => value * tint);
}

function shell(out, tier) {
  const columns = [20, 48, 128][tier];
  const rows = [
    [0, DOOR, 7.9, 13.3, 19, TOP],
    [0, 1.4, DOOR, 5, 7.9, 10.6, 13.3, 16, 19, 25, 32, TOP],
    [0, 1.4, DOOR, 4.4, 6, 7.9, 9.7, 11.5, 13.3, 15, 16.8, 19, 21.6, 24.5, 28, 32, 36, TOP],
  ][tier];
  const step = (2 * Math.PI) / columns;
  const doorColumns = [0, 1, 3][tier];
  for (let i = 0; i < columns; i++) {
    const a0 = i * step,
      a1 = a0 + step;
    const entrance = i < doorColumns || i >= columns - doorColumns;
    for (let j = 1; j < rows.length; j++) {
      const [y0, y1] = [rows[j - 1], rows[j]];
      if (entrance && y1 <= DOOR) continue;
      q(out, 'mirror', [on(a0, y0), on(a1, y0), on(a1, y1), on(a0, y1)], reflected(i, (y0 + y1) / 2, columns));
    }
    // The skyline of the city, upside up and stretched by the curve, stands against the mirrored sky.
    const tall = chance(i, 4);
    const high = tall > 0.9 ? 5 + 4 * chance(i, 5) : 0.7 + 3.6 * tall * tall;
    const peak = 19 + (tier === 0 ? 1 + 2.5 * tall : tier === 1 ? 0.6 * high : high);
    const inset = tier === 2 ? 0.12 : 0;
    const mid = Math.min(peak, 21.6);
    const shade = mix([0.33, 0.37, 0.43], [0.46, 0.5, 0.56], chance(i, 6));
    const [b0, b1] = [a0 + step * inset, a1 - step * inset];
    q(out, 'mirror', [on(b0, 18.8, 0.03), on(b1, 18.8, 0.03), on(b1, mid, 0.03), on(b0, mid, 0.03)], shade);
    if (peak > mid)
      q(out, 'mirror', [on(b0, mid, 0.03), on(b1, mid, 0.03), on(b1, peak, 0.03), on(b0, peak, 0.03)], shade);
  }
  loft(out, 'foot', [circle(19.6, -0.9, columns / (tier === 2 ? 2 : 1)), circle(20, 0.02, columns / (tier === 2 ? 2 : 1))], concrete);
}

/** A plate on the shell: `along` metres from the middle, positive to the right as seen from outside. */
function plate(out, slot, angle, along0, along1, y0, y1, proud, color, parts = 1) {
  const scale = radius((y0 + y1) / 2);
  for (let i = 0; i < parts; i++) {
    const a0 = angle + (along0 + ((along1 - along0) * i) / parts) / scale;
    const a1 = angle + (along0 + ((along1 - along0) * (i + 1)) / parts) / scale;
    q(out, slot, [on(a0, y0, proud), on(a1, y0, proud), on(a1, y1, proud), on(a0, y1, proud)], color);
  }
}

function joints(out, tier) {
  const columns = tier === 2 ? 64 : 48;
  const half = tier === 2 ? 0.035 : 0.05;
  const levels = tier === 2 ? [0, 1.4, DOOR, 5, 7.9, 13.3, 21.6, 29, TOP] : [DOOR, 7.9, 13.3, 21.6, TOP];
  for (let i = 0; i < columns; i++) {
    const a = (2 * Math.PI * i) / columns;
    for (let j = 1; j < levels.length; j++) {
      const [y0, y1] = [levels[j - 1], levels[j]];
      if (y1 <= DOOR && Math.min(i, columns - i) < 2) continue;
      const [d0, d1] = [half / radius(y0), half / radius(y1)];
      q(
        out,
        'joint',
        [on(a - d0, y0, 0.065), on(a + d0, y0, 0.065), on(a + d1, y1, 0.065), on(a - d1, y1, 0.065)],
        joint,
      );
    }
  }
  // A ring's 64 straight pieces must clear the 128 of the shell.
  const [rings, proud] = tier === 2 ? [19, 0.1] : [6, 0.06];
  for (let j = 1; j <= rings; j++) {
    const y = DOOR + ((TOP - DOOR) * j) / (rings + 1);
    for (let i = 0; i < columns; i++) {
      const [a0, a1] = [(2 * Math.PI * i) / columns, (2 * Math.PI * (i + 1)) / columns];
      q(
        out,
        'joint',
        [on(a0, y - half, proud), on(a1, y - half, proud), on(a1, y + half, proud), on(a0, y + half, proud)],
        joint,
      );
    }
  }
}

/** Compass bearing, foot, width and height of each window that a photograph shows. */
const WINDOWS = [
  [200.6, 32.6, 5, 4.6],
  [164.7, 32.6, 5, 4.6],
  [128.3, 32.6, 5, 4.6],
  [149.2, 22.6, 8.4, 4.1],
  [74, 32.4, 5, 4.6],
  [62, 26.8, 5, 4.6],
  [85.5, 27, 5, 4.6],
  [326, 27, 5, 4.6],
  [307, 25, 8.7, 4.8],
  [284, 13.4, 4.5, 4.2],
  [260, 30.8, 5, 4.6],
];
function windows(out, tier) {
  for (const [direction, foot, width, tall] of WINDOWS) {
    const a = bearing(direction);
    const parts = tier === 1 ? 2 : 3;
    plate(out, 'joint', a, -width / 2 - 0.12, width / 2 + 0.12, foot - 0.12, foot + tall + 0.12, 0.13, paneFrame, parts);
    const rows = tier === 2 ? 2 : 1;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < parts; c++) {
        const gap = 0.07;
        plate(
          out,
          'lobby',
          a,
          -width / 2 + (width * c) / parts + gap,
          -width / 2 + (width * (c + 1)) / parts - gap,
          foot + (tall * r) / rows + gap,
          foot + (tall * (r + 1)) / rows - gap,
          0.16,
          pane,
        );
      }
  }
}

/** Strokes of the sign over the door, each letter 0.36 m wide: left, right, foot, head. */
const LETTERS = [
  [[0, 0.09, 0, 0.62], [0.09, 0.3, 0, 0.09], [0.09, 0.3, 0.53, 0.62], [0.27, 0.36, 0.07, 0.55]],
  [[0, 0.09, 0, 0.62], [0.09, 0.36, 0, 0.09], [0.09, 0.3, 0.265, 0.355], [0.09, 0.36, 0.53, 0.62]],
  [[0, 0.09, 0, 0.62], [0.09, 0.32, 0.23, 0.32], [0.09, 0.32, 0.53, 0.62], [0.27, 0.36, 0.3, 0.55]],
  [[0, 0.09, 0.05, 0.57], [0.05, 0.31, 0, 0.09], [0.05, 0.31, 0.53, 0.62], [0.27, 0.36, 0.05, 0.57]],
  [[0.135, 0.225, 0, 0.53], [0, 0.36, 0.53, 0.62]],
];
function entrance(out, tier) {
  // The panels over the door swing open; behind them stands an upright glass front.
  const half = ((2 * Math.PI) / [20, 48, 128][tier]) * [0, 1, 3][tier];
  const z = 19.6;
  const [x0, x1] = [radius(0) * Math.sin(half), radius(DOOR) * Math.sin(half)];
  const outer = [0, 1.4, DOOR].map((y) => on(half, y));
  box(out, 'lobby', [-x1, 0, z - 0.3], [x1, DOOR, z], dark);
  for (const side of [-1, 1]) {
    for (let i = 1; i < outer.length; i++) {
      const [p, r] = [outer[i - 1], outer[i]];
      const wall = [
        [side * p[0], p[1], z],
        [side * p[0], p[1], p[2]],
        [side * r[0], r[1], r[2]],
        [side * r[0], r[1], z],
      ];
      q(out, 'joint', side > 0 ? wall : wall.slice().reverse(), steel);
    }
  }
  const lip = [on(-half, DOOR), on(0, DOOR), on(half, DOOR)];
  for (const [p, r] of [
    [lip[0], lip[1]],
    [lip[1], lip[2]],
  ])
    q(out, 'joint', [[p[0], DOOR, z], [r[0], DOOR, z], r, p], steel);
  q(out, 'foot', [[-x1, 0.03, z], [-x0, 0.03, 21.2], [x0, 0.03, 21.2], [x1, 0.03, z]], paving);
  if (tier < 2) return;
  box(out, 'joint', [-0.95, 0.03, z], [0.95, 2.45, z + 0.12], white);
  for (const x of [-2.05, -1, 1, 2.05]) box(out, 'joint', [x - 0.05, 0.03, z], [x + 0.05, DOOR, z + 0.16], steel);
  for (const side of [-1, 1]) {
    const x = side * 2.45;
    box(out, 'joint', [x - 0.07, 0.1, 21.4], [x + 0.07, 2.5, 23.9], steel);
    box(out, 'lobby', [x - 0.11, 0.3, 21.6], [x + 0.11, 2.3, 23.7], pane);
  }
  plate(out, 'lobby', 0, -2.15, 2.15, DOOR + 0.02, 4.05, 0.1, dark, 2);
  LETTERS.forEach((strokes, i) => {
    for (const [l, r, y0, y1] of strokes)
      plate(out, 'joint', 0, 0.12 + i * 0.4 + l, 0.12 + i * 0.4 + r, 3.12 + y0 * 1.1, 3.12 + y1 * 1.1, 0.14, white);
  });
}

/** The rooms on the roof follow a grid turned 20.5 degrees; `u` runs east, `v` south, in metres. */
function pavilion(out, tier) {
  const turn = 20.5 * DEG;
  const place = (u, v) => {
    const [east, south] = [u * Math.cos(turn) + v * Math.sin(turn), -u * Math.sin(turn) + v * Math.cos(turn)];
    const r = Math.hypot(east, south);
    const a = bearing(Math.atan2(east, -south) / DEG);
    return [r * Math.sin(a), r * Math.cos(a)];
  };
  const block = (u0, v0, u1, v1, y0, y1, slot, color) => {
    const corners = [place(u0, v0), place(u1, v0), place(u1, v1), place(u0, v1)];
    prism(out, slot, corners, y0, y1, color, 'roof');
  };
  // One long hall north to south, crossed by a lower arm; both carry solar panels on the open map.
  block(-6.4, -22, 4.4, 19.8, TERRACE, 43.4, 'joint', roofPale);
  block(-21.9, -4.9, -6.4, 7.9, TERRACE, 42.6, 'joint', roofPale);
  block(4.4, -4.9, 19.1, 7.9, TERRACE, 42.6, 'joint', roofPale);
  if (!tier) return;
  block(-3.7, -20.5, 1.7, 18.6, 43.4, 43.9, 'lobby', [0.55, 0.66, 0.72]);
  for (const [u0, v0, u1, v1, y] of [
    [-5.9, -21.5, -3.9, -5.7, 43.4],
    [1.9, -21.5, 3.9, -5.7, 43.4],
    [-5.4, 6.6, -3.9, 19.2, 43.4],
    [1.9, 6.6, 3.9, 19.2, 43.4],
    [-21.5, -1.6, -18.3, 7.5, 42.6],
    [6.2, 4.4, 15.4, 7.6, 42.6],
    [15.7, -4.6, 18.9, 2.2, 42.6],
  ])
    block(u0, v0, u1, v1, y, y + 0.18, 'lobby', [0.09, 0.11, 0.17]);
  // Glass front of the restaurant and hall, one band set proud of the walls.
  for (const [u0, v0, u1, v1] of [
    [-6.5, -22.1, 4.5, 19.9],
    [-22, -5, 19.2, 8],
  ])
    block(u0, v0, u1, v1, TERRACE + 0.5, TERRACE + 3.1, 'lobby', [0.3, 0.38, 0.42]);
}

/** Middle of each clump of trees, compass bearing. */
const CLUMPS = [24, 1, 346, 330, 312, 290, 268, 246, 226, 208, 190, 171, 152, 134, 114, 92, 74, 56];
function trees(out, tier) {
  const each = [1, 2, 4][tier];
  const sides = [4, 4, 6][tier];
  CLUMPS.forEach((direction, k) => {
    for (let i = 0; i < each; i++) {
      const spread = each === 1 ? 0 : (i / (each - 1) - 0.5) * 13;
      const a = bearing(direction + spread + 3 * (chance(k, i) - 0.5));
      const r = 26.6 - (i % 2) * 2.6 - 0.8 * chance(k, i + 20);
      const [x, z] = [r * Math.sin(a), r * Math.cos(a)];
      const head = TERRACE + 7 + 2.8 * chance(k, i + 40);
      const wide = (tier === 0 ? 2.5 : 1.5) + 0.5 * chance(k, i + 60);
      const foot = TERRACE + 1.9;
      const ringAt = (y, w, twist) =>
        Array.from({ length: sides }, (_, s) => {
          const b = (2 * Math.PI * (s + twist)) / sides;
          const ragged = w * (0.82 + 0.36 * chance(k * 7 + i, s + Math.round(y * 5)));
          return [x + ragged * Math.sin(b), y, z + ragged * Math.cos(b)];
        });
      const tall = head - foot;
      const color = greens[(k + i) % 3].map((value) => value * (0.9 + 0.2 * chance(k, i + 80)));
      const layers = [
        [0, 0.45, 0],
        [0.24, 1, 0.12],
        [0.52, 0.86, 0.24],
        [0.8, 0.5, 0.36],
        [1, 0.1, 0.48],
      ].filter((_, n) => tier === 2 || n === 0 || n === 1 || n === 4);
      loft(out, 'foliage', layers.map(([t, w, twist]) => ringAt(foot + tall * t, wide * w, twist)), color);
      if (tier) tube(out, 'bark', [x, TERRACE, z], [x, foot + 0.6, z], 0.11, birch, 3);
    }
  });
}

function crown(out, tier) {
  const count = [20, 48, 64][tier];
  // Paved terrace, the inside of the parapet and the glass railing above the mirrors.
  loft(out, 'roof', [circle(29.6, TERRACE - 0.3, count), circle(29.6, TERRACE, count)], paving);
  const lip = circle(29.94, TOP, count),
    inner = circle(29.6, TOP, count),
    low = circle(29.6, TERRACE, count);
  const [glassFoot, glassHead] = [circle(29.75, TOP, count), circle(29.75, TOP + 1.1, count)];
  for (let i = 0; i < count; i++) {
    const n = (i + 1) % count;
    q(out, 'joint', [lip[i], lip[n], inner[n], inner[i]], steel);
    if (tier) q(out, 'joint', [low[n], low[i], inner[i], inner[n]], steel);
    q(out, 'lobby', [glassFoot[i], glassFoot[n], glassHead[n], glassHead[i]], rail);
    if (tier === 2) {
      const post = glassHead[i];
      tube(out, 'joint', [post[0] * 1.002, TOP, post[2] * 1.002], [post[0] * 1.002, TOP + 1.2, post[2] * 1.002], 0.04, steel, 3);
    }
  }
}

function depot(out, tier) {
  shell(out, tier);
  if (tier) joints(out, tier);
  if (tier) entrance(out, tier);
  if (tier) windows(out, tier);
  crown(out, tier);
  pavilion(out, tier);
  trees(out, tier);
}

export const buildMaster = outward((out) => depot(out, 2), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => depot(out, 1), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => depot(out, 0), { maxTriangles: 1000 });
