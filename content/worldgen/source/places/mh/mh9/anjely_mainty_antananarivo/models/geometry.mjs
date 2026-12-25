/** War memorial on the islet in Lake Anosy: bank, ring wall, gate, double stair, two-stage base, pillar and gilded Victory. */
import {
  cross,
  loft,
  normalFor,
  normalize,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_basalt_raw', slot: 'wall', roughness: 0.92, metallic: 0 },
  column: { graph: 'stone_granite', slot: 'wall', roughness: 0.88, metallic: 0 },
  step: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  bank: { graph: 'earth_rammed', slot: 'foundation', roughness: 0.97, metallic: 0 },
  gold: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.2 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.05 },
};
const rubble = rgb('9d8778');
const rubbleDark = rgb('86746a');
const pale = rgb('c2ab98');
const paving = rgb('d2b7a5');
const pink = rgb('ab7f73');
const pinkDark = rgb('97695e');
const granite = rgb('a47b6d');
const strip = rgb('bfa58f');
const cap = rgb('8d6d62');
const white = rgb('d9d5ca');
const relief = rgb('cbbfb0');
const grass = rgb('87794f');
const path = rgb('a48772');
const gold = rgb('c2943f');
const goldDark = rgb('8f6a2c');
const dark = rgb('4a4140');

const WHITE = 'palette:#ffffff';
const face = (out, slot, points, tint) =>
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), tint);
const at = (degrees, r, y) => {
  const a = (degrees * Math.PI) / 180;
  return [r * Math.sin(a), y, r * Math.cos(a)];
};
/** Flat polygon in a plane; place maps the two drawing axes to space, facing gives the visible side. */
function flat(out, slot, ring, place, facing, tint) {
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((id) => place(ring[id]));
    const n = normalFor(...p);
    if (n[0] * facing[0] + n[1] * facing[1] + n[2] * facing[2] < 0) p.reverse();
    out.addTriangle(
      slot,
      WHITE,
      p,
      facing,
      p.map((v) => (facing[1] ? [v[0], v[2]] : [v[0] + v[2], v[1]])),
      tint,
    );
  }
}
const ground = (out, slot, ring, y, tint) =>
  flat(out, slot, ring, ([x, z]) => [x, y, z], [0, 1, 0], tint);

/** Stair from its foot, going up along d; w is the half width across, sides closes the flanks. */
function stair(out, foot, d, w, rise, run, steps, tint, sides = [true, true]) {
  const [fx, fy, fz] = foot;
  const l = [d[1], -d[0]];
  const p = (s, t, y) => [fx + d[0] * s + l[0] * t, y, fz + d[1] * s + l[1] * t];
  for (let i = 0; i < steps; i++) {
    const [s0, s1] = [(i * run) / steps, ((i + 1) * run) / steps];
    const [y0, y1] = [fy + (i * rise) / steps, fy + ((i + 1) * rise) / steps];
    face(out, 'step', [p(s0, w, y0), p(s0, -w, y0), p(s0, -w, y1), p(s0, w, y1)], tint);
    face(out, 'step', [p(s0, w, y1), p(s0, -w, y1), p(s1, -w, y1), p(s1, w, y1)], tint);
    if (sides[0])
      face(out, 'wall', [p(s1, w, fy), p(s0, w, fy), p(s0, w, y1), p(s1, w, y1)], rubble);
    if (sides[1])
      face(out, 'wall', [p(s0, -w, fy), p(s1, -w, fy), p(s1, -w, y1), p(s0, -w, y1)], rubble);
  }
}

const TOP = 6.5;
const GATE = 8;
/** Bank of the islet and the ring wall with its pilasters and plaques; the gate lies at +Z. */
function island(out, detail) {
  const turns = [22, 45, 45][detail];
  const wobble = (a) => 0.35 * Math.sin((a * Math.PI) / 60) + 0.25 * Math.sin((a * Math.PI) / 36);
  const ring = (r, y, k) =>
    Array.from({ length: turns }, (_, i) => {
      const a = (i * 360) / turns;
      return at(a, r + k * wobble(a), y);
    });
  const layers = [
    ring(28.9, -1, 1),
    ring(27.2, 0.15, 1),
    ring(24.2, 2.35, 0.5),
    ring(21.7, 2.5, 0),
  ];
  for (let j = 1; j < layers.length; j++)
    for (let i = 0; i < turns; i++) {
      const k = (i + 1) % turns;
      face(
        out,
        'bank',
        [layers[j - 1][i], layers[j - 1][k], layers[j][k], layers[j][i]],
        j === 3 ? path : grass,
      );
    }
  const n = detail ? 43 : 22;
  const angle = (i) => GATE + (i * (360 - 2 * GATE)) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [angle(i), angle(i + 1)];
    const front = Math.abs(180 - (a + b) / 2) > 145;
    const [rim, inner] = [22.02, front ? 21.2 : 21.45];
    face(
      out,
      'wall',
      detail
        ? [at(a, 22.3, 2), at(b, 22.3, 2), at(b, 21.9, TOP), at(a, 21.9, TOP)]
        : [at(a, 22.3, 2), at(b, 22.3, 2), at(b, rim, 6.76), at(a, rim, 6.76)],
      i % 3 ? rubble : rubbleDark,
    );
    const tint = front ? paving : pale;
    if (detail)
      face(
        out,
        'step',
        [at(a, rim, TOP), at(b, rim, TOP), at(b, rim, 6.76), at(a, rim, 6.76)],
        tint,
      );
    face(
      out,
      'step',
      [at(a, rim, 6.76), at(b, rim, 6.76), at(b, inner, 6.76), at(a, inner, 6.76)],
      tint,
    );
    face(
      out,
      'step',
      [at(b, inner, TOP), at(a, inner, TOP), at(a, inner, 6.76), at(b, inner, 6.76)],
      tint,
    );
    if (!detail) continue;
    if (detail === 2)
      face(
        out,
        'step',
        [at(a, 21.86, TOP), at(b, 21.86, TOP), at(b, rim, TOP), at(a, rim, TOP)],
        tint,
      );
    if (i) {
      const w = 0.55;
      const [f0, f1] = [22.62, 22.12];
      const [p, q] = [a - w, a + w];
      face(out, 'wall', [at(p, f0, 2), at(q, f0, 2), at(q, f1, TOP), at(p, f1, TOP)], pale);
      face(out, 'wall', [at(p, 21.8, 2), at(p, f0, 2), at(p, f1, TOP), at(p, 21.8, TOP)], pale);
      face(out, 'wall', [at(q, f0, 2), at(q, 21.8, 2), at(q, 21.8, TOP), at(q, f1, TOP)], pale);
      face(out, 'wall', [at(p, f1, TOP), at(q, f1, TOP), at(q, 21.8, TOP), at(p, 21.8, TOP)], pale);
    }
    const bay = Math.min(i, n - 1 - i);
    if ([4, 6, 7, 9, 10].includes(bay)) {
      const m = (a + b) / 2;
      const panel = (r, y) => [at(m - 2.6, r, y), at(m + 2.6, r, y)];
      const [lo, hi] = [panel(22.17, 3.9), panel(22.05, 5.5)];
      face(out, 'column', [lo[0], lo[1], hi[1], hi[0]], bay % 2 ? granite : dark);
      const back = [panel(22, 3.9), panel(21.9, 5.5)];
      face(out, 'column', [hi[0], hi[1], back[1][1], back[1][0]], granite);
      face(out, 'column', [back[0][0], lo[0], hi[0], back[1][0]], granite);
      face(out, 'column', [lo[1], back[0][1], back[1][1], hi[1]], granite);
    }
  }
  for (const s of [-1, 1]) {
    const e = [
      at(s * GATE, 22.3, 2),
      at(s * GATE, 21.2, 2),
      at(s * GATE, 21.2, 6.76),
      at(s * GATE, 21.9, 6.76),
    ];
    face(out, 'wall', s > 0 ? e : [...e].reverse(), rubble);
  }
}

const ORANGE = rgb('b5651f');
const BLUE = rgb('1f3468');
/** Strokes of the letters in a unit box, x to the right and y up. */
const GLYPHS = {
  A: [0, 0, 0.5, 1, 0.5, 1, 1, 0, 0.2, 0.36, 0.8, 0.36],
  B: [0, 0, 0, 1, 0, 1, 0.8, 0.8, 0.8, 0.8, 0, 0.53, 0, 0.53, 0.95, 0.27, 0.95, 0.27, 0, 0],
  C: [1, 0.9, 0.3, 1, 0.3, 1, 0, 0.5, 0, 0.5, 0.3, 0, 0.3, 0, 1, 0.1],
  D: [0, 0, 0, 1, 0, 1, 0.7, 0.85, 0.7, 0.85, 1, 0.5, 1, 0.5, 0.7, 0.15, 0.7, 0.15, 0, 0],
  E: [0, 0, 0, 1, 0, 1, 0.9, 1, 0, 0.52, 0.8, 0.52, 0, 0, 0.9, 0],
  F: [0, 0, 0, 1, 0, 1, 0.9, 1, 0, 0.52, 0.8, 0.52],
  G: [
    1, 0.9, 0.3, 1, 0.3, 1, 0, 0.5, 0, 0.5, 0.3, 0, 0.3, 0, 1, 0.1, 1, 0.1, 1, 0.45, 1, 0.45, 0.6,
    0.45,
  ],
  H: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0.5, 1, 0.5],
  I: [0.5, 0, 0.5, 1],
  L: [0, 1, 0, 0, 0, 0, 0.85, 0],
  M: [0, 0, 0.1, 1, 0.1, 1, 0.5, 0.2, 0.5, 0.2, 0.9, 1, 0.9, 1, 1, 0],
  N: [0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1],
  O: [0.5, 1, 0, 0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5, 1, 0.5, 0.5, 1],
  P: [0, 0, 0, 1, 0, 1, 0.9, 0.78, 0.9, 0.78, 0, 0.48],
  R: [0, 0, 0, 1, 0, 1, 0.9, 0.78, 0.9, 0.78, 0, 0.5, 0.3, 0.55, 1, 0],
  S: [0.95, 0.9, 0.3, 1, 0.3, 1, 0.1, 0.72, 0.1, 0.72, 0.9, 0.3, 0.9, 0.3, 0.6, 0, 0.6, 0, 0, 0.1],
  T: [0.5, 0, 0.5, 1, 0, 1, 1, 1],
  U: [0, 1, 0, 0.3, 0, 0.3, 0.5, 0, 0.5, 0, 1, 0.3, 1, 0.3, 1, 1],
  X: [0, 0, 1, 1, 0, 1, 1, 0],
  Y: [0, 1, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0],
  "'": [0.5, 1, 0.4, 0.75],
  '=': [0.1, 0.35, 0.9, 0.35, 0.1, 0.65, 0.9, 0.65],
};
function carve(out, word, y, width, height, z, tint) {
  const cell = width / word.length;
  for (let i = 0; i < word.length; i++) {
    const g = GLYPHS[word[i]] ?? [];
    for (let k = 0; k < g.length; k += 4) {
      const [a, b] = [
        [-width / 2 + (i + 0.14 + 0.72 * g[k]) * cell, y + g[k + 1] * height],
        [-width / 2 + (i + 0.14 + 0.72 * g[k + 2]) * cell, y + g[k + 3] * height],
      ];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [nx, ny] = [((a[1] - b[1]) / d) * 0.025, ((b[0] - a[0]) / d) * 0.025];
      face(
        out,
        'metal',
        [
          [a[0] - nx, a[1] - ny, z],
          [b[0] - nx, b[1] - ny, z],
          [b[0] + nx, b[1] + ny, z],
          [a[0] + nx, a[1] + ny, z],
        ],
        tint,
      );
    }
  }
}

const PIT = { x: 8.7, front: 19.85, back: 17.8, floor: 3.05, wall: 3.4, pass: 1.2 };
function terrace(out, detail) {
  const n = detail ? 43 : 22;
  const angles = Array.from({ length: n + 1 }, (_, i) => GATE + (i * (360 - 2 * GATE)) / n);
  const edge = Math.sqrt(21.3 ** 2 - PIT.back ** 2);
  const arc = (from, to, r = 21.3) =>
    angles
      .filter((a) => a > from && a < to)
      .map((a) => at(a, r, 0))
      .map(([x, , z]) => [x, z]);
  const limit = (Math.asin(edge / 21.3) * 180) / Math.PI;
  ground(
    out,
    'bank',
    [[edge, PIT.back], ...arc(limit + 0.5, 359.5 - limit, 21.55), [-edge, PIT.back]],
    TOP,
    grass,
  );
  for (const s of [1, -1])
    ground(
      out,
      'step',
      [
        [PIT.pass, PIT.front],
        [PIT.pass, 20.95],
        [2.97, 20.95],
        ...arc(GATE - 0.1, limit - 0.5),
        [edge, PIT.back],
        [PIT.x, PIT.back],
        [PIT.x, PIT.front],
      ].map(([x, z]) => [s * x, z]),
      TOP,
      paving,
    );
  if (detail) {
    const [a, b] = [6.7, 8.3];
    for (const s of [1, -1]) {
      const strips = [
        [s * a, -10.6, s * b, 12.2],
        [-a, -10.6, a, -9.2],
      ];
      for (const [x0, z0, x1, z1] of s > 0 ? strips : strips.slice(0, 1))
        box(
          out,
          'step',
          [Math.min(x0, x1), TOP - 0.05, z0],
          [Math.max(x0, x1), TOP + 0.05, z1],
          path,
        );
    }
  }
}

/** Sunken court behind the gate: inscription wall in the middle, one flight up to each side. */
function court(out, detail) {
  const { x, front, back, floor, wall, pass } = PIT;
  ground(
    out,
    'step',
    [
      [-wall, back],
      [wall, back],
      [wall, front],
      [-wall, front],
    ],
    floor,
    path,
  );
  box(out, 'step', [-pass, 2, front], [pass, floor, 22.95], path);
  const steps = [3, 12, 20][detail];
  const m = (front + back) / 2;
  const h = (front - back) / 2;
  for (const s of [1, -1]) {
    stair(out, [s * wall, floor, m], [s, 0], h, TOP - floor, x - wall, steps, pale, [false, false]);
    const outer = [
      [s * pass, floor, front],
      [s * x, floor, front],
      [s * x, TOP, front],
      [s * pass, TOP, front],
    ];
    face(out, 'wall', s > 0 ? [...outer].reverse() : outer, rubble);
    const side = [
      [s * pass, floor, front],
      [s * pass, floor, 21],
      [s * pass, TOP, 21],
      [s * pass, TOP, front],
    ];
    face(out, 'wall', s > 0 ? side : [...side].reverse(), rubble);
    const lower = [
      [s * wall, floor, back],
      [s * x, floor, back],
      [s * x, TOP, back],
      [s * wall, TOP, back],
    ];
    face(out, 'wall', s > 0 ? lower : [...lower].reverse(), rubble);
    const [a, b] = s > 0 ? [wall, x] : [-x, -wall];
    box(out, 'wall', [a, TOP - 0.1, back - 0.4], [b, 6.95, back], rubble);
    if (!detail) continue;
    box(out, 'step', [a - 0.05, 6.95, back - 0.45], [b + 0.05, 7.07, back + 0.05], pale);
    box(
      out,
      'wall',
      [s * x - 0.3, TOP - 0.1, back - 0.55],
      [s * x + 0.3, 7.45, back + 0.05],
      rubbleDark,
    );
    box(out, 'step', [s * x - 0.38, 7.45, back - 0.63], [s * x + 0.38, 7.62, back + 0.13], pale);
    box(
      out,
      'step',
      [s > 0 ? pass : -x, TOP - 0.05, front],
      [s > 0 ? x : -pass, TOP + 0.22, front + 0.3],
      pale,
    );
  }
  box(out, 'wall', [-wall, floor - 0.1, back - 0.45], [wall, 7.3, back], rubble);
  if (!detail) return;
  box(out, 'step', [-wall - 0.1, 7.3, back - 0.55], [wall + 0.1, 7.52, back + 0.1], pale);
  for (const [y0, y1, tint] of [
    [5.35, 6.95, strip],
    [3.75, 5, strip],
  ])
    box(out, 'step', [-3.2, y0, back], [3.2, y1, back + 0.05], tint);
  if (detail < 2) return;
  // six carved lines: French in orange, Malagasy in blue
  for (const [word, y, w, h, tint] of [
    ['AUX SOLDATS', 6.48, 3.9, 0.36, ORANGE],
    ['FRANCAIS=MALGACHES', 5.96, 6, 0.36, ORANGE],
    ['MORTS POUR LA FRANCE', 5.44, 6, 0.36, ORANGE],
    ["TSANGAMBATON' NY MIARAMILA", 4.62, 6, 0.28, BLUE],
    ['FRANTSAY SY MALAGASY', 4.22, 5.9, 0.28, BLUE],
    ["MATY HO AN'I FRANTSA", 3.82, 5.9, 0.28, BLUE],
  ])
    carve(out, word, y, w, h, back + 0.085, tint);
}

/** Pedimented gate in the ring wall, open to the causeway. */
function gate(out, detail) {
  const [z0, z1] = [20.95, 22.85];
  const arcs = [2, 5, 10][detail];
  const arch = Array.from({ length: arcs + 1 }, (_, i) => {
    const a = (i * Math.PI) / arcs;
    return [1.2 * Math.cos(a), 4.75 + Math.sin(a)];
  });
  const outline = [
    [1.2, 2],
    [3.1, 2],
    [3.1, 6.95],
    [0, 7.75],
    [-3.1, 6.95],
    [-3.1, 2],
    [-1.2, 2],
  ];
  const opening = [...arch].reverse();
  const ring = [...outline, ...opening];
  flat(out, 'wall', ring, ([x, y]) => [x, y, z1], [0, 0, 1], rubble);
  flat(out, 'wall', ring, ([x, y]) => [x, y, z0], [0, 0, -1], rubble);
  const strips = (points, slot, tint) => {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      face(
        out,
        slot,
        [
          [...a, z1],
          [...a, z0],
          [...b, z0],
          [...b, z1],
        ].map(([x, y, z]) => [x, y, z]),
        tint,
      );
    }
  };
  strips(outline.slice(1, 3), 'wall', rubble);
  strips(outline.slice(4, 6), 'wall', rubble);
  strips([[-1.2, 2], ...opening, [1.2, 2]], 'wall', rubbleDark);
  for (const s of [1, -1]) {
    const roof = (x, y, z) => [s * x, y, z];
    const [a, b] = [z0 - 0.2, z1 + 0.25];
    const over = [roof(3.45, 6.86, b), roof(3.45, 6.86, a), roof(0, 7.75, a), roof(0, 7.75, b)];
    const up = over.map(([x, y, z]) => [x, y + 0.24, z]);
    const flip = (p) => (s > 0 ? p : [...p].reverse());
    face(out, 'step', flip(up), paving);
    face(out, 'step', flip([over[3], over[2], over[1], over[0]]), pale);
    face(out, 'step', flip([over[0], up[0], up[3], over[3]].reverse()), pale);
    face(out, 'step', flip([over[1], over[2], up[2], up[1]].reverse()), pale);
    face(out, 'step', flip([over[0], over[1], up[1], up[0]]), pale);
    if (!detail) continue;
    const [x0, x1] = s > 0 ? [1.6, 2.8] : [-2.8, -1.6];
    box(out, 'step', [x0, 2, z1], [x1, 6.1, z1 + 0.16], relief);
    if (detail === 2) {
      // standing soldier in low relief on each side
      const c = (x0 + x1) / 2;
      box(out, 'step', [c - 0.24, 2.7, z1 + 0.16], [c + 0.24, 3.9, z1 + 0.26], strip);
      box(out, 'step', [c - 0.32, 3.9, z1 + 0.16], [c + 0.32, 4.85, z1 + 0.3], strip);
      sphere(out, 'step', [c, 5.12, z1 + 0.2], [0.2, 0.25, 0.14], strip, 8, 5);
    }
  }
}

/** Two-stage base like a highland tomb: rubble below, panelled stone above, stairs in the front notch. */
function base(out, detail) {
  const LOW = 8.65;
  const HIGH = 11.6;
  box(out, 'wall', [-6, TOP - 0.2, -9], [6, LOW, 10.45], rubble);
  box(out, 'wall', [-2.65, TOP - 0.2, 10.45], [2.65, LOW, 13.65], rubble);
  if (detail) box(out, 'step', [-2.75, LOW, 10.4], [2.75, LOW + 0.12, 13.75], paving);
  const steps = [2, 7, 11][detail];
  for (const s of [1, -1])
    stair(out, [s * 4.25, TOP, 12.95], [0, -1], 1.6, LOW - TOP, 2.5, steps, pale, [s < 0, s > 0]);
  if (detail) box(out, 'step', [-6.05, LOW - 0.02, 8.75], [6.05, LOW + 0.06, 10.5], paving);
  const inner = 2.95;
  const depth = 1.2;
  box(out, 'column', [-5.75, LOW, -8.75], [5.75, HIGH, depth], pinkDark);
  for (const s of [1, -1]) {
    const [a, b] = s > 0 ? [inner, 5.75] : [-5.75, -inner];
    box(out, 'column', [a, LOW, depth], [b, HIGH, 8.75], pinkDark);
    box(
      out,
      'step',
      [a - (s < 0 ? 0.1 : 0), HIGH, depth],
      [b + (s > 0 ? 0.1 : 0), HIGH + 0.14, 8.85],
      paving,
    );
    if (!detail) continue;
    const c = (a + b) / 2;
    box(out, 'column', [c - 1.2, LOW + 0.5, 8.75], [c + 1.2, HIGH - 0.2, 8.83], pink);
    box(out, 'step', [c - 0.5, 9.75, 8.83], [c + 0.5, 10.7, 8.9], white);
    const bays = 7;
    const w = 17.5 / bays;
    for (let i = 0; i < bays; i++) {
      const z = -8.75 + i * w;
      const [x0, x1] = s > 0 ? [5.75, 5.85] : [-5.85, -5.75];
      box(out, 'column', [x0, LOW + 0.12, z + 0.13], [x1, HIGH - 0.08, z + w - 0.13], pink);
      if (detail === 2) {
        const [k0, k1] = s > 0 ? [5.75, 5.97] : [-5.97, -5.75];
        box(
          out,
          'step',
          [k0, LOW + 0.05, z + w - 0.13],
          [k1, LOW + 0.4, z + w + (i < bays - 1 ? 0.13 : 0)],
          pale,
        );
      }
    }
  }
  box(out, 'step', [-5.85, HIGH, -8.85], [5.85, HIGH + 0.14, depth], paving);
  if (detail)
    for (let i = 0; i < 4; i++)
      box(
        out,
        'column',
        [-5.6 + i * 2.875, LOW + 0.12, -8.85],
        [-3.03 + i * 2.875, HIGH - 0.08, -8.75],
        pink,
      );
  stair(out, [0, LOW, 8.4], [0, -1], inner, HIGH + 0.14 - LOW, 7.2, [3, 9, 18][detail], pinkDark, [
    false,
    false,
  ]);
}

const Z = -2.95;
const square = (y, w, chamfer) => {
  if (!chamfer)
    return [
      [w, w],
      [w, -w],
      [-w, -w],
      [-w, w],
    ].map(([x, z]) => [x, y, Z + z]);
  const c = Math.min(chamfer, w * 0.45);
  return [
    [w - c, w],
    [w, w - c],
    [w, -w + c],
    [w - c, -w],
    [-w + c, -w],
    [-w, -w + c],
    [-w, w - c],
    [-w + c, w],
  ].map(([x, z]) => [x, y, Z + z]);
};
function pillar(out, detail) {
  box(out, 'step', [-2.6, 11.6, Z - 2.6], [2.6, 12.05, Z + 2.6], pale);
  const k = detail ? 1 : 0;
  const plinth = [
    [12.05, 2.05, 0.12],
    [14, 1.98, 0.12],
    [14.1, 2.12, 0.12],
    [14.4, 2.12, 0.12],
    [14.62, 1.72, 0.3],
  ];
  const crown = [
    [25.65, 1.42, 0.25],
    [25.95, 1.62, 0.25],
    [26.35, 1.62, 0.25],
    [26.6, 1.1, 0.2],
  ];
  const rings = (list) =>
    list.filter((_, i) => detail || i !== 2).map(([y, w, c]) => square(y, w, c * k));
  loft(out, 'column', rings(plinth), strip);
  loft(out, 'column', [square(14.62, 1.55, 0.42 * k), square(24.35, 1.27, 0.36 * k)], granite, {
    cap: false,
  });
  if (detail) {
    // pale coursed strip up the middle of each side
    const half = (y) => 1.55 - ((y - 14.62) / 9.73) * 0.28;
    const courses = detail === 2 ? 9 : 1;
    for (let k = 0; k < 4; k++) {
      const turn = ([x, y, z]) =>
        [
          [x, y, z],
          [z, y, -x],
          [-x, y, -z],
          [-z, y, x],
        ][k];
      const place = (x, y, z) => {
        const p = turn([x, y, z]);
        return [p[0], p[1], p[2] + Z];
      };
      for (let i = 0; i < courses; i++) {
        const y0 = 14.62 + (i * 9.73) / courses + (i ? 0.05 : 0);
        const y1 = 14.62 + ((i + 1) * 9.73) / courses;
        const [a, b] = [half(y0) + 0.06, half(y1) + 0.06];
        const w = 0.62;
        face(
          out,
          'step',
          [place(-w, y0, a), place(w, y0, a), place(w, y1, b), place(-w, y1, b)],
          strip,
        );
        face(
          out,
          'step',
          [place(w, y0, a), place(w, y0, a - 0.08), place(w, y1, b - 0.08), place(w, y1, b)],
          strip,
        );
        face(
          out,
          'step',
          [place(-w, y0, a - 0.08), place(-w, y0, a), place(-w, y1, b), place(-w, y1, b - 0.08)],
          strip,
        );
        face(
          out,
          'step',
          [place(-w, y1, b), place(w, y1, b), place(w, y1, b - 0.08), place(-w, y1, b - 0.08)],
          strip,
        );
      }
      if (detail === 2)
        for (const s of [-1, 1]) {
          const x = s * 0.86;
          box(
            out,
            'metal',
            place(x, 17.2, half(17.2)).map((v, j) => v - [0.05, 0, 0.05][j]),
            place(x, 23.2, half(17.2)).map((v, j) => v + [0.05, 0, 0.05][j]),
            white,
          );
        }
    }
  }
  loft(out, 'step', [square(24.35, 1.4, 0.3 * k), square(25.65, 1.4, 0.3 * k)], white);
  loft(out, 'column', rings(crown), cap);
}

function limb(out, stations, sides, tint) {
  const rings = stations.map(([center, rx, rz], i) => {
    const a = stations[Math.max(0, i - 1)][0];
    const b = stations[Math.min(stations.length - 1, i + 1)][0];
    const axis = normalize(b.map((v, j) => v - a[j]));
    const across = normalize(cross(axis, [0, 0, 1]));
    const deep = cross(axis, across);
    return Array.from({ length: sides }, (_, k) => {
      const t = (2 * Math.PI * k) / sides;
      return center.map(
        (v, j) =>
          v + rx * Math.cos(t) * across[j] + (rz ?? rx) * Math.sin(t) * deep[j] + (j === 2 ? Z : 0),
      );
    });
  });
  loft(out, 'gold', rings, tint);
}
/** Gilded Victory in a long robe, both wings and the right arm raised. */
function victory(out, detail) {
  const n = [5, 8, 14][detail];
  const keep = (list, few) => (detail ? list : few.map((i) => list[i]));
  const foot = [
    [[0, 26.55, 0], 1.02],
    [[0, 27, 0], 0.98],
    [[0, 27.45, 0], 0.72],
    [[0, 27.7, 0], 0.5],
  ];
  limb(out, keep(foot, [0, 1, 3]), n, goldDark);
  const robe = [
    [[0, 27.6, 0.02], 0.62, 0.55],
    [[0.03, 28.6, 0.05], 0.55, 0.5],
    [[0.04, 29.7, 0.04], 0.56, 0.47],
    [[0.02, 30.35, 0], 0.41, 0.35],
    [[0, 31, 0.03], 0.55, 0.42],
    [[0, 31.45, 0], 0.5, 0.34],
    [[0, 31.75, 0], 0.17, 0.16],
    [[0, 31.98, 0.02], 0.15, 0.15],
  ];
  limb(out, keep(robe, [0, 3, 5, 6, 7]), n, gold);
  sphere(out, 'gold', [0, 32.28, Z + 0.04], [0.27, 0.36, 0.3], gold, n, [3, 5, 9][detail]);
  const arm = [
    [[-0.42, 31.4, 0], 0.2],
    [[-0.78, 32.1, 0.2], 0.15],
    [[-0.74, 33.2, 0.32], 0.11],
    [[-0.7, 33.65, 0.34], 0.12],
  ];
  limb(out, keep(arm, [0, 1, 3]), detail ? Math.max(5, n - 6) : 4, gold);
  if (detail)
    limb(
      out,
      [
        [[0.42, 31.38, 0], 0.19],
        [[0.82, 30.75, 0.22], 0.14],
        [[0.68, 30.3, 0.55], 0.11],
      ],
      Math.max(5, n - 6),
      gold,
    );
  // laurel wreath in the raised hand
  const [turns, sides] = [
    [6, 3],
    [8, 4],
    [16, 6],
  ][detail];
  loft(
    out,
    'gold',
    Array.from({ length: turns + 1 }, (_, i) => {
      const a = (-2 * Math.PI * i) / turns;
      return Array.from({ length: sides }, (_, j) => {
        const t = (2 * Math.PI * j) / sides;
        const r = 0.62 + 0.11 * Math.cos(t);
        return [r * Math.cos(a) - 0.68, r * Math.sin(a) + 34.35, 0.11 * Math.sin(t) + Z + 0.36];
      });
    }),
    gold,
    { cap: false },
  );
  for (const s of [1, -1]) {
    // wing: leading edge up from the shoulder, feather tips stepping down on the outside
    const tips = [
      [0.22, 30.6],
      [0.62, 30.35],
      [0.9, 31.0],
      [1.08, 31.9],
      [1.17, 32.9],
      [1.16, 33.9],
      [0.98, 34.9],
      [0.72, 34.1],
      [0.5, 33.0],
      [0.3, 31.9],
    ]
      .filter((_, i) => detail || i % 2 === 0)
      .map(([x, y]) => [s * x, y]);
    const z = (y) => Z - 0.42 - (y - 30.6) * 0.075;
    flat(out, 'gold', tips, ([x, y]) => [x, y, z(y) + 0.09], [0, 0.0748, 0.9972], gold);
    flat(out, 'gold', tips, ([x, y]) => [x, y, z(y) - 0.09], [0, -0.0748, -0.9972], goldDark);
    for (let i = 0; i < tips.length; i++) {
      const [a, b] = [tips[i], tips[(i + 1) % tips.length]];
      const p = [
        [...a, z(a[1]) + 0.09],
        [...a, z(a[1]) - 0.09],
        [...b, z(b[1]) - 0.09],
        [...b, z(b[1]) + 0.09],
      ];
      face(out, 'gold', s > 0 ? p : [...p].reverse(), goldDark);
    }
    if (detail === 2)
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        limb(
          out,
          [
            [[s * (0.3 + 0.35 * t), 31.2 + 2.6 * t, z(31.2 + 2.6 * t) - Z + 0.1], 0.05],
            [[s * (0.86 + 0.2 * t), 30.85 + 3.1 * t, z(30.85 + 3.1 * t) - Z + 0.1], 0.03],
          ],
          4,
          goldDark,
        );
      }
  }
}
function memorial(out, detail) {
  island(out, detail);
  terrace(out, detail);
  court(out, detail);
  gate(out, detail);
  base(out, detail);
  pillar(out, detail);
  victory(out, detail);
}
export const buildSkyline = (out) => memorial(out, 0);
export const buildDistrict = (out) => memorial(out, 1);
export const buildMaster = (out) => memorial(out, 2);
