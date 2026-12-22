/**
 * The Alphabetic Tower's four browser levels, from its master's dimensions
 * (alphabetic-tower-model.mjs). Everything that makes it is thin: simplified, the frame vanished and
 * the skyline became a solid drum. Here bars get wider and fewer with distance, so that the tower
 * stays open, with its dark core, two letter ribbons and blue globe.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  alphabet,
  glyph,
} from '../../../../../../../../packages/worldgen/scripts/alphabetic-tower-model.mjs';
import { radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  band,
  box,
  face,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
};

const TAU = Math.PI * 2;
const steel = [0.83, 0.86, 0.86],
  dark = [0.25, 0.3, 0.32],
  wire = [0.27, 0.3, 0.31],
  base = [0.61, 0.62, 0.6],
  letter = [0.94, 0.94, 0.89];
const R = 14.94,
  RIBBON = 15.12,
  PHASE = Math.PI / 12,
  TURNS = 1.85;
const at = (a, y, r) => [Math.sin(a) * r, y, Math.cos(a) * r];
const circle = (r, y) => (s) => at(s * TAU, y, r);

const details = [
  {
    bays: 4,
    open: true,
    column: 0.8,
    brace: 0.5,
    ribbon: { steps: 20, bands: [[-1.6, 1.6]] },
    globe: [6, 12],
    round: 12,
  },
  {
    bays: 9,
    column: 0.55,
    brace: 0.3,
    ribbon: {
      steps: 34,
      bands: [
        [-3.05, -2.55],
        [-0.9, 0.9],
        [2.55, 3.05],
      ],
    },
    glyphs: { tolerance: 0.5, edge: false },
    globe: [9, 18],
    round: 24,
  },
  {
    bays: 12,
    column: 0.42,
    brace: 0.2,
    ribbon: { steps: 76, wires: 5 },
    glyphs: { tolerance: 0.16, edge: false },
    globe: [18, 36],
    glazingBars: 0.1,
    round: 48,
    core: 7.6,
  },
  {
    bays: 12,
    column: 0.42,
    brace: 0.18,
    ribbon: { steps: 160, wires: 13, rungs: true },
    glyphs: { tolerance: 0.03 },
    globe: [18, 36],
    glazingBars: 0.08,
    round: 96,
    core: 3.8,
    solid: true,
  },
];

/** A flat bar that both the outside and the inside of the open tower see. */
function bar(out, a, b, width, color) {
  const middle = a.map((value, i) => (value + b[i]) / 2);
  const reach = Math.hypot(middle[0], middle[2]) || 1;
  const n = [middle[0] / reach, 0, middle[2] / reach];
  const d = b.map((value, i) => value - a[i]);
  const across = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]];
  const length = Math.hypot(...across) / (width / 2);
  const side = (p, k) => p.map((value, i) => value + (k * across[i]) / length);
  const points = [side(a, -1), side(a, 1), side(b, 1), side(b, -1)];
  face(out, 'metal', points, color, n);
  face(
    out,
    'metal',
    points,
    color,
    n.map((value) => -value),
  );
}

function frame(out, { bays, column, brace, solid, open }) {
  const member = (a, b, width) =>
    solid ? strut(out, 'metal', a, b, width, width, steel) : bar(out, a, b, width, steel);
  const height = 114.6 / bays;
  for (let i = 0; i < 12; i++) {
    const a = PHASE + (i * TAU) / 12,
      b = a + TAU / 12;
    strut(out, 'metal', at(a, 0.75, R), at(a, 116, R), column, column, steel);
    for (let j = 0; j < bays; j++) {
      const y = 1 + j * height;
      member(at(a, y, R), at(b, y + height, R), brace);
      member(at(b, y, R), at(a, y + height, R), brace);
      if (!open) member(at(a, y, R), at(b, y, R), brace);
    }
  }
}

function core(out, { round, core: rows }) {
  band(out, 'glass', 12, circle(3.65, 0.75), circle(3.65, 112), [0.11, 0.18, 0.2], 'out');
  if (round < 24) return;
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    strut(out, 'metal', at(a, 0.75, 3.7), at(a, 112, 3.7), 0.15, 0.15, dark);
    if (rows)
      for (let y = 2; y < 112; y += rows)
        strut(out, 'metal', at(a, y, 3.71), at(a + TAU / 12, y, 3.71), 0.11, 0.12, steel);
  }
}

/** Two ribbons of open wire mesh wind up the frame and carry the thirty-three letters. */
function ribbons(out, level) {
  const { ribbon, glyphs } = details[level];
  const letters = alphabet();
  const pitch = 6.04 / (ribbon.wires ?? 1);
  const strips =
    ribbon.bands ??
    Array.from({ length: ribbon.wires }, (_, i) => {
      const y = -3.02 + (i + 0.5) * pitch;
      return [y - pitch * 0.17, y + pitch * 0.17];
    });
  for (let strand = 0; strand < 2; strand++) {
    const angle = (t) => PHASE + strand * Math.PI + t * TAU * TURNS;
    const point = (t, rise) => at(angle(t), 4 + t * 102 + rise, RIBBON);
    const sheet = ([low, high], color) => {
      for (const facing of ['out', 'in'])
        band(
          out,
          'metal',
          ribbon.steps,
          (t) => point(t, low),
          (t) => point(t, high),
          color,
          facing,
        );
    };
    for (const strip of strips) sheet(strip, wire);
    if (ribbon.wires) {
      sheet([-3.15, -2.95], dark);
      sheet([2.95, 3.15], dark);
    }
    if (ribbon.rungs)
      for (let i = 0; i < ribbon.steps; i++)
        bar(out, point(i / ribbon.steps, -3), point(i / ribbon.steps, 3), 0.09, wire);
    if (level > 1)
      for (let i = 0; i <= 36; i++) {
        const a = angle(i / 36),
          y = 4 + (i / 36) * 102;
        strut(out, 'metal', at(a, y, R - 0.4), at(a, y, RIBBON - 0.02), 0.12, 0.12, steel);
      }
    const count = strand ? 16 : 17;
    for (let k = 0; k < count; k++) {
      const t = (k + 0.45) / count;
      if (glyphs) {
        glyph(out, letters[strand * 17 + k], angle(t), 4 + t * 102, RIBBON + 0.06, glyphs);
        continue;
      }
      // At a few pixels a letter is a pale mark on its ribbon.
      const mark = (x, y) => at(angle(t) + x / RIBBON, 4 + t * 102 + y, RIBBON + 0.3);
      face(
        out,
        'metal',
        [mark(-1.1, -1.9), mark(1.1, -1.9), mark(1.1, 1.9), mark(-1.1, 1.9)],
        letter,
        at(angle(t), 0, 1),
      );
    }
  }
}

function globe(out, { globe: [rows, sides], glazingBars }) {
  const node = (j, i, grow = 0) => {
    const lat = -Math.PI / 2 + (j / rows) * Math.PI,
      a = ((i + (j % 2) / 2) * TAU) / sides;
    const flat = Math.cos(lat) * (14.94 + grow);
    return [Math.sin(a) * flat, 115.1 + Math.sin(lat) * (14.9 + grow), Math.cos(a) * flat];
  };
  const pane = (points, color) => {
    const n = [0, 1, 2].map((axis) => points.reduce((sum, p) => sum + p[axis], 0) / 3);
    n[1] -= 115.1;
    const length = Math.hypot(...n);
    const [u, v] = [1, 2].map((k) => points[k].map((value, axis) => value - points[0][axis]));
    const turns =
      (u[1] * v[2] - u[2] * v[1]) * n[0] +
      (u[2] * v[0] - u[0] * v[2]) * n[1] +
      (u[0] * v[1] - u[1] * v[0]) * n[2];
    const corners = turns < 0 ? [points[0], points[2], points[1]] : points;
    const [p, q, r] = corners;
    const [e, f] = [q, r].map((c) => c.map((value, axis) => value - p[axis]));
    const flat = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    const size = Math.hypot(...flat);
    if (size < 1e-9 || length < 1e-9) return;
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      corners,
      flat.map((value) => value / size),
      corners.map((c) => [c[0], c[1]]),
      color,
    );
  };
  const glazingBar = (a, b) => {
    const [p, q] = [a, b].map(([j, i]) => node(j, i, 0.05));
    const n = p.map((value, axis) => (value + q[axis]) / 2 - (axis === 1 ? 115.1 : 0));
    const d = q.map((value, axis) => value - p[axis]);
    const across = [
      d[1] * n[2] - d[2] * n[1],
      d[2] * n[0] - d[0] * n[2],
      d[0] * n[1] - d[1] * n[0],
    ];
    const length = Math.hypot(...across) / (glazingBars / 2);
    const side = (c, k) => c.map((value, axis) => value + (k * across[axis]) / length);
    face(out, 'metal', [side(p, -1), side(p, 1), side(q, 1), side(q, -1)], steel, n);
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < sides; i++) {
      // The upper row leans half a pane on, so the two triangles between rows swap their diagonal.
      const shift = j % 2;
      const tone = (i * 7 + j * 3) % 9;
      const color = [0.2 + tone * 0.015, 0.37 + tone * 0.012, 0.46 + tone * 0.014];
      const above = i + shift;
      if (j > 0) pane([node(j, i), node(j, i + 1), node(j + 1, above)], color);
      if (j < rows - 1) pane([node(j, i), node(j + 1, above), node(j + 1, above - 1)], color);
      if (!glazingBars) continue;
      if (j > 0) glazingBar([j, i], [j, i + 1]);
      glazingBar([j, i], [j + 1, above]);
      if (j < rows - 1) glazingBar([j, i], [j + 1, above - 1]);
    }
}

function balcony(out, { round, solid }) {
  const ring = (r0, r1, y, facing) =>
    band(out, 'metal', round, circle(r0, y), circle(r1, y), dark, facing);
  ring(11.6, 15.17, 105.05, 'up');
  ring(11.6, 15.17, 104.65, 'down');
  band(out, 'metal', round, circle(15.17, 104.65), circle(15.17, 105.05), dark, 'out');
  if (round < 24) return;
  for (const facing of ['out', 'in'])
    band(out, 'metal', round, circle(15.1, 106.05), circle(15.1, 106.18), steel, facing);
  if (round < 48) return;
  for (let i = 0; i < round; i++) {
    const a = (i * TAU) / round;
    if (solid) strut(out, 'metal', at(a, 105.05, 15.1), at(a, 106.1, 15.1), 0.04, 0.04, steel);
    else bar(out, at(a, 105.05, 15.1), at(a, 106.1, 15.1), 0.05, steel);
  }
}

function foot(out, level) {
  const ring = (y) => radialRing(y, 15.35, 15.35, 12, [0, 0], PHASE);
  const [low, high] = [ring(0), ring(0.75)];
  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12;
    const points = [low[i], low[j], high[j], high[i]];
    face(out, 'concrete', points, base, [low[i][0] + low[j][0], 0, low[i][2] + low[j][2]]);
  }
  for (let i = 0; i < 12; i += 2)
    face(
      out,
      'concrete',
      [[0, 0.75, 0], high[i], high[i + 1], high[(i + 2) % 12]],
      base,
      [0, 1, 0],
    );
  if (level < 2) return;
  for (let i = 0; i < 12; i++) {
    const [x, , z] = at(PHASE + (i * TAU) / 12, 0, R);
    box(out, 'concrete', [x - 0.65, 0.74, z - 0.65], [x + 0.65, 1.14, z + 0.65], base);
  }
  box(out, 'metal', [-2, 0.75, 3.6], [2, 3.7, 3.86], steel);
  for (const x of [-1.82, 0.05])
    box(out, 'glass', [x, 0.92, 3.87], [x + 1.77, 3.48, 3.91], [0.12, 0.2, 0.23]);
  for (let i = 0; i < 5; i++)
    box(
      out,
      'concrete',
      [-3.2, i * 0.15, 4.4 + i * 0.38],
      [3.2, (i + 1) * 0.15, 4.78 + i * 0.38],
      base,
    );
}

function build(out, level) {
  const detail = details[level];
  foot(out, level);
  frame(out, detail);
  core(out, detail);
  ribbons(out, level);
  globe(out, detail);
  balcony(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 });
