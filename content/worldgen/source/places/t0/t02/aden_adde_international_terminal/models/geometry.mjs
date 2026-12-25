/**
 * New terminal of Aden Adde International Airport, Mogadishu, opened in January 2015 and shown as
 * photographed in 2015, 2019 and 2022: a long, flat-topped box of dark grey metal panels with pale joints.
 * On most sides blue glass in three rows with thin beige bars fills the lower two thirds. The
 * southwest end has taller framed fields between broad piers under a raised parapet with the letters
 * VIP, and the wing beside it two tall strips of glass and a blank wall. White letters stand on the
 * middle block, a cabin and four round ventilators on the roof of the wing.
 *
 * Meters. +Z is the side toward the apron, +X runs along it to the right for someone facing it.
 * The origin is the middle of the mapped outline, at the level of the apron.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  panel: { graph: 'metal_painted', slot: 'wall', roughness: 0.58, metallic: 0.15 },
  ledge: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.88, metallic: 0 },
  fine: { graph: 'metal_painted', slot: 'trim', roughness: 0.4, metallic: 0.1 },
};

const grey = [0.115, 0.118, 0.112],
  pier = [0.1, 0.098, 0.09],
  seam = [0.34, 0.33, 0.29],
  bar = [0.3, 0.27, 0.22],
  frame = [0.075, 0.072, 0.066],
  glass = [0.012, 0.034, 0.085],
  doorGlass = [0.03, 0.045, 0.06],
  white = [0.7, 0.72, 0.73],
  stone = [0.7, 0.67, 0.6],
  concrete = [0.5, 0.47, 0.41],
  roofing = [0.6, 0.6, 0.57],
  shade = [0.03, 0.036, 0.045],
  blue = [0.012, 0.05, 0.14],
  leaf = [0.055, 0.045, 0.035],
  cowl = [0.5, 0.55, 0.58],
  letter = [0.82, 0.83, 0.82];

const FLOOR = 0.74,
  GLASS = 7.52,
  TOP = 12.1,
  ROOF = 11.35,
  DEEP = -4.6,
  ROWS = [3.02, 5.25],
  JOINTS = [8.36, 9.83, 11.29],
  // The southwest end and the strips beside it: head of the tall frames, and their rows.
  HEAD = 10.5,
  END_ROWS = [3.2, 5.44, 6.65, 8.58];

/** Corners of the outline, seen from above, turning from the left rear over the apron side. */
const OUTLINE = [
  [-82.8, -40.93],
  [-82.8, 25.03],
  [-33.8, 25.03],
  [-33.8, 40.93],
  [41.2, 40.93],
  [41.2, 21.47],
  [82.8, 21.47],
  [82.8, -40.93],
];
/** Even sides: how many bays and piers, and before which piers the doors stand. */
const SIDES = [
  null,
  null,
  null,
  { bays: 25, piers: 3, doors: [] },
  { bays: 6, piers: 1, doors: [] },
  { bays: 14, piers: 2, doors: [1] },
  { bays: 21, piers: 3, doors: [] },
  { bays: 55, piers: 7, doors: [2, 5] },
];

function face(out, slot, points, normal, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const turn =
    (u[1] * w[2] - u[2] * w[1]) * normal[0] +
    (u[2] * w[0] - u[0] * w[2]) * normal[1] +
    (u[0] * w[1] - u[1] * w[0]) * normal[2];
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    turn > 0 ? points : points.toReversed(),
    normal,
    (p) => (normal[1] ? [p[0], p[2]] : normal[0] ? [p[2], p[1]] : [p[0], p[1]]),
    color,
  );
}

/** Side `i` of the outline: its ends, the direction along it, and the direction away from it. */
function side(i) {
  const a = OUTLINE[i],
    b = OUTLINE[(i + 1) % OUTLINE.length],
    length = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]),
    along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return { a, b, length, along, away: [-along[1], along[0]] };
}

/** The outline moved outward by `d` (inward when negative). */
function ring(d) {
  return OUTLINE.map((p, i) => {
    const before = side((i + OUTLINE.length - 1) % OUTLINE.length).away,
      after = side(i).away;
    return [p[0] + (before[0] + after[0]) * d, p[1] + (before[1] + after[1]) * d];
  });
}

/** A wall face all around the building, or on the sides in `only`. */
function belt(out, slot, d, y0, y1, color, facing = 1, only = undefined) {
  const r = ring(d);
  r.forEach((p, i) => {
    if (only && !only.includes(i)) return;
    const q = r[(i + 1) % r.length],
      { away } = side(i);
    face(
      out,
      slot,
      [
        [p[0], y0, p[1]],
        [q[0], y0, q[1]],
        [q[0], y1, q[1]],
        [p[0], y1, p[1]],
      ],
      [away[0] * facing, 0, away[1] * facing],
      color,
    );
  });
}

/** A level strip all around the building, between two offsets of the outline. */
function rim(out, slot, d0, d1, y, color, up = 1, only = undefined) {
  const r = ring(d0),
    s = ring(d1);
  r.forEach((p, i) => {
    if (only && !only.includes(i)) return;
    const k = (i + 1) % r.length;
    face(
      out,
      slot,
      [
        [p[0], y, p[1]],
        [r[k][0], y, r[k][1]],
        [s[k][0], y, s[k][1]],
        [s[i][0], y, s[i][1]],
      ],
      [0, up, 0],
      color,
    );
  });
}

/** A block on side `i`: from u0 to u1 along it, from d0 to d1 away from it. */
function block(out, slot, i, [u0, u1], [y0, y1], [d0, d1], color) {
  const { a, along, away } = side(i);
  const at = (u, d) => [a[0] + along[0] * u + away[0] * d, a[1] + along[1] * u + away[1] * d];
  const p = at(u0, d0),
    q = at(u1, d1);
  box(
    out,
    slot,
    [Math.min(p[0], q[0]), y0, Math.min(p[1], q[1])],
    [Math.max(p[0], q[0]), y1, Math.max(p[1], q[1])],
    color,
  );
}

/** A flat mark on side `i`, just in front of it. */
function mark(out, slot, i, [u0, u1], [y0, y1], d, color) {
  const { a, along, away } = side(i);
  const at = (u, y) => [a[0] + along[0] * u + away[0] * d, y, a[1] + along[1] * u + away[1] * d];
  face(out, slot, [at(u0, y0), at(u1, y0), at(u1, y1), at(u0, y1)], [away[0], 0, away[1]], color);
}

function door(out, i, [u0, u1], detail) {
  const middle = (u0 + u1) / 2,
    half = 1.27,
    head = FLOOR + 2.18;
  mark(out, 'fine', i, [middle - half, middle + half], [FLOOR, head], -0.03, doorGlass);
  const posts = detail > 1 ? [-half, -0.64, 0, 0.64, half] : [-half, half];
  const thick = detail > 1 ? 0.045 : 0.1;
  for (const p of posts)
    block(
      out,
      'fine',
      i,
      [middle + p - thick, middle + p + thick],
      [FLOOR, head],
      [-0.08, 0.05],
      white,
    );
  block(
    out,
    'fine',
    i,
    [middle - half - thick, middle + half + thick],
    [head - 0.13, head + 0.03],
    [-0.08, 0.07],
    white,
  );
  // Four risers of the white ledge.
  const rises = detail > 1 ? 3 : 1;
  for (let k = 0; k < rises; k++)
    block(
      out,
      'ledge',
      i,
      [middle - 1.75, middle + 1.75],
      [-0.3, (FLOOR * (rises - k)) / (rises + 1)],
      [0.9, 1.05 + 0.34 * (k + 1)],
      stone,
    );
}

/** Lines on a panel wall between u0 and u1: lying ones at `rows`, standing ones at `posts`. */
function joints(out, i, [u0, u1], rows, posts, [y0, y1]) {
  for (const y of rows) mark(out, 'fine', i, [u0, u1], [y - 0.02, y + 0.02], 0.035, seam);
  for (const u of posts) mark(out, 'fine', i, [u - 0.02, u + 0.02], [y0, y1], 0.035, seam);
}

/** A bar in front of the glass: a real one near by, a flat stripe far away. */
function rod(out, i, u, y, detail) {
  if (detail > 1) block(out, 'fine', i, u, y, [-0.14, 0.01], bar);
  else mark(out, 'fine', i, u, y, -0.04, bar);
}

/**
 * Framed fields of the southwest end, measured from the apron corner: two narrow ones, three wide
 * ones, and two of plain glass at the far end. Each has three bays; piers stand between them.
 */
const FIELDS = [
  [0.74, 7.28],
  [8, 14.54],
  [15.3, 24.6],
  [25.4, 34.9],
  [35.7, 45.1],
  [45.9, 55.4],
  [56.2, 65.2],
];
const VIP = [25, 35.3];

function southwestEnd(out, detail) {
  const i = 0,
    { length } = side(i),
    t = detail > 1 ? 0.05 : 0.1,
    turned = ([a, b]) => [length - b, length - a];
  // The raised piece of parapet with the letters VIP.
  const [v0, v1] = turned(VIP);
  block(out, 'panel', i, [v0, v1], [TOP - 0.3, 13.6], [-0.45, 0.02], grey);
  if (detail) lettering(out, 'VIP', i, length - 31.95, length - 28.45, 11.35, 1.35);
  FIELDS.forEach((field, k) => {
    const pierEnd = k ? FIELDS[k - 1][1] : 0,
      p = turned([pierEnd, field[0]]);
    if (detail) block(out, 'panel', i, p, [FLOOR - 0.08, HEAD], [-0.3, 0], pier);
    else mark(out, 'panel', i, p, [FLOOR - 0.08, HEAD], 0, pier);
    const [u0, u1] = turned(field),
      w = (u1 - u0) / 3,
      plain = k > 4;
    if (plain) mark(out, 'fine', i, [u0, u1], [FLOOR, HEAD], -0.08, glass);
    else {
      mark(out, 'fine', i, [u0, u1], [END_ROWS[2], END_ROWS[3]], -0.08, blue);
      mark(out, 'panel', i, [u0, u1], [END_ROWS[3], HEAD], -0.08, grey);
      mark(out, 'panel', i, [u0, u1], [END_ROWS[0], END_ROWS[1]], -0.08, grey);
      if (detail) block(out, 'panel', i, [u0, u1], [END_ROWS[1], END_ROWS[2]], [-0.3, -0.01], grey);
      else mark(out, 'panel', i, [u0, u1], [END_ROWS[1], END_ROWS[2]], -0.04, grey);
    }
    if (!detail) return;
    for (const y of plain ? END_ROWS : [END_ROWS[0], END_ROWS[3]])
      rod(out, i, [u0, u1], [y - t, y + t], detail);
    for (const n of [1, 2])
      for (const y of plain
        ? [[FLOOR, HEAD]]
        : [
            [FLOOR, END_ROWS[1]],
            [END_ROWS[2], HEAD],
          ])
        rod(out, i, [u0 + n * w - t, u0 + n * w + t], y, detail);
  });
  const last = turned([FIELDS.at(-1)[1], length]);
  if (detail) block(out, 'panel', i, last, [FLOOR - 0.08, HEAD], [-0.3, 0], pier);
  else mark(out, 'panel', i, last, [FLOOR - 0.08, HEAD], 0, pier);
  if (!detail) return;
  const posts = FIELDS.flatMap((field) => {
    const [u0, u1] = turned(field);
    return Array.from({ length: detail > 1 ? 4 : 1 }, (_, n) => u0 + (n * (u1 - u0)) / 3);
  });
  const [r0, r1] = turned([VIP[1], length]),
    [r2, r3] = turned([0, VIP[0]]);
  const flank = (u) => u < v0 || u > v1;
  joints(out, i, [r0, r1], [11.36], posts.filter(flank), [HEAD + 0.05, TOP - 0.02]);
  joints(out, i, [r2, r3], [11.36], [], [HEAD, TOP]);
}

/** Front of the southwest wing: two tall strips of glass, a low one, and a blank wall with doors. */
function wingFront(out, detail) {
  const i = 1,
    { length } = side(i),
    t = detail > 1 ? 0.05 : 0.1,
    strips = [
      [1, 7.2],
      [7.8, 14.2],
    ],
    low = [14.9, 32.1];
  const wall = (u, y0, y1) => {
    if (detail) block(out, 'panel', i, u, [y0, y1], [-0.3, 0], grey);
    else mark(out, 'panel', i, u, [y0, y1], 0, grey);
  };
  const base = FLOOR - 0.08;
  wall([0, 1], base, HEAD);
  wall([7.2, 7.8], base, HEAD);
  wall([14.2, 14.9], base, HEAD);
  wall([14.9, 32.1], GLASS, HEAD);
  wall([32.1, length], base, HEAD);
  // Two service doors in deep dark frames, on a landing with a rail.
  for (const [u0, u1] of [
    [36.3, 40.7],
    [44.7, 47.9],
  ]) {
    block(out, 'fine', i, [u0, u1], [FLOOR, 4.1], [-0.05, 0.28], frame);
    mark(out, 'fine', i, [u0 + 0.45, u1 - 0.45], [FLOOR, 3.6], 0.32, leaf);
  }
  block(out, 'ledge', i, [30.4, length - 0.4], [DEEP + 1, FLOOR - 0.02], [-0.2, 1.7], stone);
  if (!detail) return;
  for (const [u0, u1] of strips) {
    const w = (u1 - u0) / 3;
    mark(out, 'fine', i, [u0, u1], [END_ROWS[3], HEAD], -0.08, blue);
    for (const y of [3.22, 5.41, 6.65, END_ROWS[3]]) rod(out, i, [u0, u1], [y - t, y + t], detail);
    for (const n of [1, 2]) rod(out, i, [u0 + n * w - t, u0 + n * w + t], [FLOOR, HEAD], detail);
  }
  const w = (low[1] - low[0]) / 6;
  for (const y of [3.22, 5.41]) rod(out, i, low, [y - t, y + t], detail);
  for (let n = 1; n < 6; n++)
    rod(out, i, [low[0] + n * w - t, low[0] + n * w + t], [FLOOR, GLASS], detail);
  const posts = Array.from({ length: 11 }, (_, k) => 15.6 + k * 3.06);
  joints(out, i, [14.4, length], [JOINTS[0], JOINTS[1]], detail > 1 ? posts : [], [GLASS, TOP]);
  joints(out, i, [0, length], [JOINTS[2]], [], [HEAD, TOP]);
  if (detail > 1) {
    joints(out, i, [32.1, 36.2], [3.22, 5.41], [33.1, 34.2, 35.2], [FLOOR, GLASS]);
    joints(
      out,
      i,
      [36.2, length],
      [5.41],
      [37.3, 38.5, 39.7, 41, 42, 43.1, 44.2, 45.4, 46.6, 47.8],
      [4.2, GLASS],
    );
    const steel = [0.4, 0.42, 0.43];
    for (let u = 30.6; u < 43.4; u += 2.1)
      block(out, 'fine', i, [u - 0.03, u + 0.03], [FLOOR - 0.04, FLOOR + 1], [1.55, 1.61], steel);
    for (const y of [0.5, 0.98])
      block(
        out,
        'fine',
        i,
        [30.55, 43.25],
        [FLOOR + y - 0.025, FLOOR + y + 0.025],
        [1.56, 1.6],
        steel,
      );
  }
}

/** Side of the middle block next to the wing: a blank wall over six bays, and no doors. */
function recess(out, detail) {
  const i = 2,
    { length } = side(i),
    t = detail > 1 ? 0.05 : 0.1,
    end = 14.95,
    posts = [2.17, 4.8, 7.46, 10.12, 12.74];
  if (detail) block(out, 'panel', i, [end, length], [FLOOR - 0.08, GLASS], [-0.3, 0], grey);
  else mark(out, 'panel', i, [end, length], [FLOOR - 0.08, GLASS], 0, grey);
  mark(out, 'fine', i, [0.1, end], [ROWS[1], GLASS], -0.08, shade);
  if (!detail) return;
  for (const y of ROWS) rod(out, i, [0.15, end], [y - t, y + t], detail);
  for (const u of posts) rod(out, i, [u - t, u + t], [FLOOR, GLASS], detail);
  joints(out, i, [0, length], JOINTS, detail > 1 ? posts : [], [GLASS + 0.05, TOP - 0.02]);
}

/** The cabin at the south corner of the roof and the four round ventilators behind it. */
function roofCabin(out, detail) {
  const [x0, x1, z0, z1] = [-81.5, -77.6, 21.1, 23.95];
  box(out, 'panel', [x0, ROOF - 0.05, z0], [x1, 14, z1], grey);
  box(out, 'panel', [x0 - 0.12, 13.95, z0 - 1.05], [x1 + 0.12, 14.62, z1 + 0.12], pier);
  if (!detail) return;
  box(out, 'fine', [x0 - 0.05, 12.5, z0 + 0.45], [x0 + 0.1, 13.9, z1 - 0.4], shade);
  box(out, 'fine', [x0 + 0.35, 12.3, z1 - 0.1], [x1 - 0.2, 13.8, z1 + 0.05], blue);
  const steps = detail > 1 ? 7 : 4;
  for (const z of [14.75, 16.6, 18.45]) ventilator(out, z, steps);
  ventilator(out, 20.05, steps);
}

/** A round sheet-metal hood with its dark mouth turned toward the apron. */
function ventilator(out, z, steps) {
  const [x0, x1] = [-81.2, -79.8],
    r = 0.9,
    y = 12,
    at = (k) => {
      const a = Math.PI * (0.4 + (0.72 * k) / steps);
      return [y + r * Math.sin(a), z + r * Math.cos(a)];
    };
  const profile = [[ROOF - 0.05, z + 0.62], ...Array.from({ length: steps + 1 }, (_, k) => at(k))];
  profile.push([ROOF - 0.05, profile.at(-1)[1]]);
  const middle = [y - 0.2, z];
  profile.forEach((p, k) => {
    const q = profile[(k + 1) % profile.length];
    if (k === profile.length - 1) return;
    let normal = [0, q[1] - p[1], p[0] - q[0]];
    const length = Math.hypot(normal[1], normal[2]);
    normal = normal.map((v) => v / length);
    if (normal[1] * (p[0] - middle[0]) + normal[2] * (p[1] - middle[1]) < 0)
      normal = normal.map((v) => -v);
    const mouth = k === 0;
    const turned = [
      [x0, p[0], p[1]],
      [x1, p[0], p[1]],
      [x1, q[0], q[1]],
      [x0, q[0], q[1]],
    ];
    face(out, mouth ? 'fine' : 'panel', turned, normal, mouth ? frame : cowl);
  });
  for (const x of [x0, x1])
    face(
      out,
      'panel',
      profile.map(([h, d]) => [x, h, d]),
      [x === x0 ? -1 : 1, 0, 0],
      cowl,
    );
}

/** Raised letters on side `i` as runs of a five by seven raster. */
const FONT = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  I: [14, 4, 4, 4, 4, 4, 14],
  L: [16, 16, 16, 16, 16, 16, 31],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  R: [30, 17, 17, 30, 20, 18, 17],
  T: [31, 4, 4, 4, 4, 4, 4],
  V: [17, 17, 17, 17, 17, 10, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
};
function lettering(out, text, i, u0, u1, y0, height) {
  const unit = (u1 - u0) / (text.length * 6 - 1),
    rise = height / 7;
  [...text].forEach((sign, n) => {
    (FONT[sign] ?? []).forEach((row, r) => {
      for (let c = 0; c < 5; c++) {
        if (!(row & (16 >> c))) continue;
        let last = c;
        while (last < 4 && row & (16 >> (last + 1))) last++;
        const y = y0 + rise * (6 - r);
        const span = [u0 + unit * (n * 6 + c), u0 + unit * (n * 6 + last + 1)];
        mark(out, 'fine', i, span, [y, y + rise], 0.12, letter);
        c = last;
      }
    });
  });
}

function terminal(out, detail) {
  // Foundation and ledge, floor to roof.
  belt(out, 'ledge', 0.3, -0.35, FLOOR - 0.05, stone);
  belt(out, 'ledge', 0.22, DEEP, -0.3, concrete);
  rim(out, 'ledge', 0.3, -0.35, FLOOR - 0.05, stone);
  const even = [2, 3, 4, 5, 6, 7];
  belt(out, 'fine', -0.12, FLOOR - 0.1, GLASS + 0.1, glass, 1, even);
  belt(out, 'fine', -0.12, FLOOR - 0.1, HEAD + 0.1, shade, 1, [0]);
  belt(out, 'fine', -0.12, FLOOR - 0.1, HEAD + 0.1, glass, 1, [1]);
  // The panel wall with its flat parapet.
  belt(out, 'panel', 0, GLASS, TOP, grey, 1, even);
  belt(out, 'panel', 0, HEAD, TOP, grey, 1, [0, 1]);
  rim(out, 'panel', 0, -0.2, GLASS, frame, -1, even);
  rim(out, 'panel', 0, -0.2, HEAD, frame, -1, [0, 1]);
  rim(out, 'panel', 0, -0.45, TOP, grey);
  if (detail) belt(out, 'panel', -0.45, ROOF - 0.05, TOP, grey, -1);
  const [x0, x1, x2, x3] = [-82.8, -33.8, 41.2, 82.8],
    e = 0.4;
  const y = detail ? ROOF : TOP - 0.02;
  for (const [a, b, c, d] of [
    [x0 + e, x3 - e, -40.93 + e, 21.47 - e],
    [x0 + e, x2 - e, 21.47 - e, 25.03 - e],
    [x1 + e, x2 - e, 25.03 - e, 40.93 - e],
  ])
    face(
      out,
      'roof',
      [
        [a, y, c],
        [b, y, c],
        [b, y, d],
        [a, y, d],
      ],
      [0, 1, 0],
      roofing,
    );

  southwestEnd(out, detail);
  wingFront(out, detail);
  recess(out, detail);
  roofCabin(out, detail);
  if (detail) lettering(out, 'ADEN ABDULLE INTERNATIONAL AIRPORT', 3, 23.6, 49.9, 8.42, 1.12);

  SIDES.forEach((plan, i) => {
    if (!plan) return;
    const { bays, piers, doors } = plan,
      { length } = side(i),
      w = length / bays;
    const pierAt = Array.from({ length: piers + 1 }, (_, k) => Math.round((k * bays) / piers));
    // Broad piers, flush with the wall above; half ones close the corners.
    pierAt.forEach((k) => {
      const u = k * w;
      const from = k === 0 ? 0 : u - 0.5,
        to = k === bays ? length : u + 0.5;
      if (detail) block(out, 'panel', i, [from, to], [FLOOR - 0.08, GLASS], [-0.3, 0], pier);
      else mark(out, 'panel', i, [from, to], [FLOOR - 0.08, GLASS], 0, pier);
    });
    if (doors.length) {
      const reach = [pierAt[doors[0]] * w - 4.6 * w, pierAt[doors.at(-1)] * w + 4.6 * w];
      block(out, 'ledge', i, reach, [DEEP + 1, FLOOR - 0.02], [-0.2, 1.05], stone);
    }
    // Bars of the glass: standing ones on every bay, lying ones in three rows.
    const step = detail > 1 ? 1 : 2;
    if (detail)
      for (let k = step; k < bays; k += step)
        if (!pierAt.includes(k)) {
          const t = detail > 1 ? 0.055 : 0.12;
          if (detail > 1)
            block(out, 'fine', i, [k * w - t, k * w + t], [FLOOR, GLASS], [-0.14, 0.01], bar);
          else mark(out, 'fine', i, [k * w - t, k * w + t], [FLOOR, GLASS], -0.05, bar);
        }
    for (let k = 0; k < piers; k++) {
      const span = [pierAt[k] * w + 0.5, pierAt[k + 1] * w - 0.5];
      for (const row of ROWS)
        if (detail > 1) block(out, 'fine', i, span, [row - 0.05, row + 0.05], [-0.14, 0], bar);
        else mark(out, 'fine', i, span, [row - 0.11, row + 0.11], -0.04, bar);
      if (detail) block(out, 'fine', i, span, [FLOOR - 0.06, FLOOR + 0.12], [-0.2, 0.02], frame);
    }
    // Pale joints between the panels.
    if (detail) {
      for (const joint of JOINTS)
        mark(out, 'fine', i, [0, length], [joint - 0.02, joint + 0.02], 0.035, seam);
      const every = detail > 1 ? 1 : 4;
      for (let k = every; k < bays; k += every)
        mark(out, 'fine', i, [k * w - 0.02, k * w + 0.02], [GLASS + 0.05, TOP - 0.02], 0.035, seam);
      // Two double doors on each side of a pier, as beside the photographed one.
      for (const p of doors)
        for (const bay of [-4, -2, 1, 3]) {
          const k = pierAt[p] + bay;
          door(out, i, [k * w, (k + 1) * w], detail);
        }
    }
  });
}

const order = { over: ['foundation', 'wall', 'roof', 'trim'] };
export const buildSkyline = layered(
  outward((out) => terminal(out, 0), { maxTriangles: 1000 }),
  order,
);
export const buildDistrict = layered(
  outward((out) => terminal(out, 1), { maxTriangles: 4000 }),
  order,
);
export const buildMaster = layered(
  outward((out) => terminal(out, 2), { maxTriangles: 16000 }),
  order,
);
