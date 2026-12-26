/**
 * La Nouvelle Liberté, Douala: the scrap-metal figure of Joseph-Francis Sumegné on its round
 * plinth. Metres, y 0 at the paving, +Z the way the figure faces. Joints, limb widths, globe and
 * plinth were solved from five open photographs taken around the statue.
 */
import {
  beam,
  beamPath,
  cross,
  loft,
  normalFor,
  normalize,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.72, metallic: 0.05 },
  bright: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.08 },
};
const plinth = rgb('98948a'),
  step = rgb('7d7a72'),
  iron = rgb('3d3e3b'),
  iron2 = rgb('4b4c47'),
  iron3 = rgb('60605a'),
  olive = rgb('4d4e3e'),
  rust = rgb('7a5340'),
  hose = rgb('9a968b'),
  silver = rgb('c6c7c1'),
  white = rgb('e2e1d9'),
  gold = rgb('b0945c'),
  blue = rgb('35608c'),
  red = rgb('a5372c');
const TOP = 2; // plinth height
const add = (a, b, k = 1) => a.map((n, i) => n + b[i] * k);

/** Ring across a limb: w along the limb's visible width, d along its depth. */
function frame(axis) {
  const across = normalize(cross(axis, Math.abs(axis[2]) < 0.95 ? [0, 0, 1] : [0, 1, 0]));
  return [across, cross(axis, across)];
}
function limbRings(points, n) {
  return points.map(({ at, w, d }, i) => {
    const a = points[Math.max(0, i - 1)].at,
      b = points[Math.min(points.length - 1, i + 1)].at;
    const [u, v] = frame(normalize(b.map((x, k) => x - a[k])));
    return Array.from({ length: n }, (_, k) => {
      const t = ((k + 0.5) / n) * Math.PI * 2;
      return add(add(at, u, Math.cos(t) * w), v, Math.sin(t) * d);
    });
  });
}
/** Loft whose rings may turn or lean against each other: every triangle keeps its own flat normal. */
function hide(out, slot, rings, color) {
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
  ];
  const face = (p) => out.addTriangle(slot, 'palette:#ffffff', p, normalFor(...p), uv, color);
  for (let j = 1; j < rings.length; j++) {
    const a = rings[j - 1],
      b = rings[j];
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length;
      face([a[i], a[k], b[k]]);
      face([a[i], b[k], b[i]]);
    }
  }
  for (let i = 1; i + 1 < rings[0].length; i++) {
    face([rings[0][0], rings[0][i + 1], rings[0][i]]);
    face([rings.at(-1)[0], rings.at(-1)[i], rings.at(-1)[i + 1]]);
  }
}
const joint = (x, y, z, w, d = w) => ({ at: [x, y, z], w, d });
const limbs = {
  standing: [
    joint(-0.53, 2.1, 1.3, 0.27, 0.3),
    joint(-0.52, 2.75, 1.22, 0.32, 0.32),
    joint(-0.5, 3.4, 1, 0.4, 0.4),
    joint(-0.43, 4.3, 0.5, 0.42, 0.4),
    joint(-0.42, 5.5, -0.22, 0.46, 0.44),
    joint(-0.45, 6.85, -0.92, 0.5, 0.46),
  ],
  thigh: [
    joint(1.6, 3.98, -0.42, 0.3, 0.32),
    joint(1.45, 4.5, -0.46, 0.44, 0.42),
    joint(1.05, 5.65, -0.7, 0.49, 0.44),
    joint(0.22, 6.95, -0.98, 0.46, 0.46),
  ],
  shin: [
    joint(1.62, 4.3, -0.46, 0.34, 0.3),
    joint(0.7, 4.35, -0.52, 0.45, 0.34),
    joint(-0.1, 4.12, -0.62, 0.32, 0.27),
    joint(-1.35, 3.94, -0.68, 0.19, 0.18),
  ],
  upperRight: [
    joint(-1.35, 9.02, -1.12, 0.42, 0.4),
    joint(-2.15, 8.82, -1.14, 0.38, 0.33),
    joint(-2.9, 8.42, -1.14, 0.33, 0.3),
  ],
  foreRight: [
    joint(-2.9, 8.62, -1.14, 0.3, 0.29),
    joint(-2.5, 7.85, -1.1, 0.32, 0.28),
    joint(-1.72, 7.17, -1.02, 0.17, 0.17),
  ],
  upperLeft: [
    joint(0.05, 9.2, -1.12, 0.4, 0.38),
    joint(0.62, 10.05, -1.05, 0.34, 0.31),
    joint(1.24, 11.22, -0.97, 0.28, 0.27),
  ],
  foreLeft: [
    joint(1.36, 11.12, -0.97, 0.26, 0.26),
    joint(0.55, 11.56, -1, 0.28, 0.25),
    joint(-0.32, 11.92, -1.05, 0.14, 0.14),
  ],
};
/** Torso rings: level, centre x, centre z, half width, half depth, sideways tilt. */
const torso = [
  [6.6, -0.2, -0.95, 0.68, 0.46, 0.2],
  [7.3, -0.36, -0.97, 0.7, 0.46, 0.33],
  [7.78, -0.37, -1, 0.68, 0.46, 0.33],
  [8.35, -0.55, -1.03, 1.02, 0.52, 0.32],
  [8.95, -0.66, -1.06, 1.12, 0.5, 0.34],
  [9.35, -0.75, -1.08, 0.82, 0.42, 0.34],
  [9.62, -0.79, -1.09, 0.34, 0.32, 0.12],
];
const torsoRing = ([y, cx, cz, w, d, tilt], n, grow = 0, lift = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (-2 * Math.PI * (i + 0.5)) / n;
    return [
      cx + Math.cos(a) * (w + grow),
      y + lift + tilt * Math.cos(a) * w,
      cz + Math.sin(a) * (d + grow),
    ];
  });
/** Point on the front of the chest, `off` metres before the plates. */
function chest(x, y, off) {
  let k = 1;
  const level = (r) => r[0] + r[5] * (x - r[1]);
  while (k < torso.length - 1 && level(torso[k]) < y) k++;
  const [a, b] = [torso[k - 1], torso[k]];
  const f = Math.max(0, Math.min(1, (y - level(a)) / (level(b) - level(a))));
  const mix = (i) => a[i] + (b[i] - a[i]) * f;
  const s = Math.min(0.92, Math.abs(x - mix(1)) / mix(3));
  return [x, y, mix(2) + mix(4) * Math.sqrt(1 - s * s) + off];
}

/** Short round piece (gear, hub, cap) looking along `axis`. */
function disc(out, slot, at, axis, radius, thick, color, n) {
  const [u, v] = frame(axis);
  const ring = (k) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2;
      return add(add(add(at, axis, k), u, Math.cos(t) * radius), v, Math.sin(t) * radius);
    });
  loft(out, slot, [ring(0), ring(thick)], color);
}
/** Flat piece facing the viewer in front, turned by `deg`. */
function plate(out, slot, [x, y, z], deg, width, height, thick, color) {
  const a = (deg * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a);
  const ring = (k) =>
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [
      x + (c * u * width - s * v * height) / 2,
      y + (s * u * width + c * v * height) / 2,
      z + k,
    ]);
  loft(out, slot, [ring(-thick / 2), ring(thick / 2)], color);
}
const circle = (at, u, v, radius, n) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    return add(add(at, u, Math.cos(t) * radius), v, Math.sin(t) * radius);
  });

/** Car parts welded to the limbs: the same pieces each time, from a small fixed number sequence. */
function scrap(out, points, count, seed, size = 1, front = 2) {
  let s = seed;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const colors = [iron2, iron3, iron, olive, iron, rust, iron2, iron, iron2, iron3, iron, hose];
  for (let i = 0; i < count; i++) {
    const t = ((i + 0.3 + 0.4 * next()) / count) * (points.length - 1),
      k = Math.min(points.length - 2, Math.floor(t)),
      f = t - k;
    const a = points[k],
      b = points[k + 1];
    const axis = normalize(b.at.map((n, j) => n - a.at[j]));
    const [u, v] = frame(axis);
    const turn = i * 2.4 + next();
    const w = a.w + (b.w - a.w) * f,
      d = a.d + (b.d - a.d) * f;
    const centre = a.at.map((n, j) => n + (b.at[j] - n) * f);
    const skin = add(add(centre, u, Math.cos(turn) * w), v, Math.sin(turn) * d);
    const face = normalize(add(u.map((n) => (n * Math.cos(turn)) / w), v, Math.sin(turn) / d));
    if (face[2] > front) continue;
    const side = cross(face, axis);
    const color = colors[Math.floor(next() * colors.length)];
    const long = (0.16 + 0.2 * next()) * size,
      kind = next();
    if (kind < 0.22) {
      disc(out, 'steel', add(skin, face, -0.05), face, (0.08 + 0.08 * next()) * size, 0.12, color, 7);
    } else {
      const lean = add(axis, side, (next() - 0.5) * (kind < 0.6 ? 0.7 : 2.4));
      const dir = normalize(lean),
        mid = add(skin, face, 0.03 * next() - 0.005);
      beam(
        out,
        'steel',
        add(mid, dir, -long),
        add(mid, dir, long),
        (kind < 0.6 ? 0.2 : 0.08) * size,
        (kind < 0.6 ? 0.1 : 0.08) * size,
        color,
      );
    }
  }
}

function pedestal(out, detail) {
  const n = [10, 20, 32, 40][detail];
  loft(out, 'base', [radialRing(-0.8, 2.8, 2.8, n), radialRing(0.2, 2.8, 2.8, n)], step);
  loft(out, 'base', [radialRing(0.1, 2.12, 2.12, n), radialRing(TOP, 2.08, 2.08, n)], plinth);
  // the light pillar with its stacked masks that carries the bent knee
  const x = 0.55,
    z = -0.47;
  loft(
    out,
    'bright',
    [radialRing(TOP - 0.05, 0.23, 0.23, 8, [x, z], 0.39), radialRing(3.95, 0.22, 0.22, 8, [x, z], 0.39)],
    silver,
  );
  if (detail < 2) return;
  for (const y of [2.5, 3.4]) {
    for (const s of [-1, 1])
      beam(out, 'steel', [x + s * 0.04, y + 0.2, z + 0.24], [x + s * 0.16, y + 0.24, z + 0.22], 0.05, 0.05, iron);
    beam(out, 'steel', [x, y + 0.18, z + 0.25], [x, y - 0.05, z + 0.25], 0.06, 0.07, iron2);
    beam(out, 'steel', [x - 0.12, y - 0.2, z + 0.23], [x + 0.12, y - 0.2, z + 0.23], 0.05, 0.05, iron);
    beamPath(out, 'steel', circle([x, y + 0.45, z], [1, 0, 0], [0, 0, 1], 0.24, 8), 0.05, 0.05, iron, true);
  }
}

function head(out, detail) {
  const c = [-0.81, 10.62, -1.08];
  sphere(out, 'steel', c, [0.46, 0.5, 0.42], iron, [5, 8, 12, 16][detail], [3, 5, 6, 8][detail]);
  const n = [8, 14, 20, 28][detail];
  disc(out, 'steel', [c[0], c[1], -0.98], [0, 0, 1], 0.56, 0.36, iron, n);
  disc(out, 'bright', [c[0], c[1], -0.64], [0, 0, 1], 0.47, 0.06, white, n);
  if (detail > 0) {
    const z = -0.56;
    const at = (x, y) => [c[0] + x, c[1] + y, z];
    plate(out, 'bright', at(-0.13, 0.31), 12, 0.42, 0.15, 0.05, red);
    plate(out, 'bright', at(-0.3, -0.12), -18, 0.17, 0.22, 0.05, red);
    for (const s of [-1, 1]) {
      beam(out, 'steel', at(s * 0.08, 0.16), at(s * 0.33, 0.2), 0.06, 0.06, iron);
      if (detail > 1) beam(out, 'steel', at(s * 0.12, 0.05), at(s * 0.26, 0.05), 0.05, 0.05, iron);
    }
    beam(out, 'steel', at(0, 0.13), at(0, -0.1), 0.08, 0.1, iron3);
    const mouth = [-0.22, -0.11, 0, 0.11, 0.22].map((x) => at(x, -0.29 + 2.2 * x * x));
    beamPath(out, 'steel', mouth, 0.07, 0.05, iron);
  }
  // spokes of the steering wheels round the clock face
  for (const deg of detail ? [32, 90, 148, 180, 212, 328, 0] : [32, 148]) {
    const t = (deg * Math.PI) / 180,
      far = deg % 180 ? 0.84 : 0.7;
    const p = (r, z) => [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r, z];
    beam(out, 'steel', p(0.5, -0.85), p(far, -0.7), 0.11, 0.11, iron3);
  }
  if (detail > 1) {
    beamPath(out, 'steel', circle([c[0], c[1], -0.8], [1, 0, 0], [0, 1, 0], 0.67, 18), 0.04, 0.04, iron2, true);
    scrap(out, [joint(c[0], 10.3, -1.2, 0.4, 0.36), joint(c[0], 10.95, -1.2, 0.36, 0.34)], detail > 2 ? 26 : 12, 77, 0.8);
  }
  const k = [8, 12, 16, 20][detail];
  loft(out, 'steel', [radialRing(9.4, 0.36, 0.34, k, [-0.79, -1.09]), radialRing(10.3, 0.3, 0.3, k, [-0.8, -1.09])], iron2);
  loft(out, 'bright', [radialRing(9.78, 0.38, 0.36, k, [-0.79, -1.09]), radialRing(10.1, 0.38, 0.36, k, [-0.79, -1.09])], silver);
}

function globe(out, detail) {
  const c = [-0.82, 13.1, -1.1],
    r = 0.88;
  beam(out, 'steel', [c[0], 11, c[2]], [c[0], 13.98, c[2]], 0.13, 0.13, iron3);
  const n = [8, 12, 20, 26][detail],
    wire = [0.09, 0.07, 0.055, 0.05][detail];
  for (const [lift, radius] of [[0, 1], [0.42, 0.9], [-0.42, 0.9], [0.8, 0.58], [-0.8, 0.58]].slice(0, [1, 3, 5, 5][detail]))
    beamPath(out, 'steel', circle([c[0], c[1] + lift * r, c[2]], [1, 0, 0], [0, 0, 1], radius * r, n), wire, wire, iron2, true);
  const spokes = [2, 2, 4, 4][detail];
  for (let i = 0; i < spokes; i++) {
    const a = (Math.PI * (i + 0.25)) / spokes;
    beamPath(out, 'steel', circle(c, [Math.cos(a), 0, Math.sin(a)], [0, 1, 0], r, n), wire, wire, iron2, true);
  }
}

function dress(out, detail) {
  const n = [8, 12, 16, 20][detail];
  // belt of silver tread strip between two hoses
  const belt = [7.28, -0.36, -0.97, 0.7, 0.46, 0.33];
  hide(out, 'bright', [torsoRing(belt, n, 0.06, -0.17), torsoRing(belt, n, 0.06, 0.17)], silver);
  if (detail > 0) {
    for (const lift of [-0.2, 0.2])
      beamPath(out, 'steel', torsoRing(belt, n, 0.08, lift), 0.1, 0.1, rust, true);
  }
  // hanging cloth of tread strip and rubber mats
  plate(out, 'bright', [-0.24, 6.72, -0.3], 11, 0.46, 0.68, 0.08, silver);
  if (detail > 0) {
    plate(out, 'steel', [-0.24, 6.72, -0.25], 11, 0.03, 0.66, 0.04, iron);
    plate(out, 'steel', [-0.76, 6.35, -0.42], -5, 0.3, 1.15, 0.08, iron2);
    plate(out, 'steel', [0.2, 6.9, -0.4], 18, 0.24, 0.5, 0.08, iron3);
  }
  // chest collar: a hose, a row of round caps and two square plates
  const collar = [
    [-1.72, 9.0], [-1.6, 8.62], [-1.36, 8.34], [-1.05, 8.17], [-0.7, 8.12], [-0.36, 8.22],
    [-0.06, 8.46], [0.14, 8.8], [0.24, 9.2], [0.24, 9.5],
  ];
  const line = detail ? collar : collar.filter((_, i) => i % 3 === 0);
  beamPath(out, 'steel', line.map(([x, y]) => chest(x, y, 0.07)), 0.1, 0.1, rust);
  const inner = ([x, y], k) => [-0.76 + (x + 0.76) * k, 9.2 + (y - 9.2) * k];
  if (detail === 0)
    beamPath(out, 'bright', line.map((p) => chest(...inner(p, 0.82), 0.08)), 0.2, 0.06, silver);
  else {
    for (let i = 0; i < collar.length - 1; i++) {
      const per = detail > 1 ? 3 : 1;
      for (let j = 0; j < per; j++) {
        const f = j / per,
          p = collar[i].map((v, k) => v + (collar[i + 1][k] - v) * f);
        disc(out, 'bright', chest(...inner(p, 0.86), 0.02), [0, 0, 1], per > 1 ? 0.075 : 0.13, 0.1, silver, per > 1 ? 8 : 6);
      }
    }
    for (const [x, y] of [[-1.28, 8.92], [-0.1, 9.28]]) {
      const at = chest(x, y, 0.05);
      plate(out, 'bright', at, 16, 0.32, 0.32, 0.1, white);
      plate(out, 'bright', add(at, [0, 0, 0.05]), 16, 0.2, 0.2, 0.06, gold);
      plate(out, 'steel', add(at, [0, 0, 0.08]), 16, 0.09, 0.09, 0.06, iron);
    }
    disc(out, 'bright', chest(-0.7, 8.62, 0.02), [0, 0, 1], 0.16, 0.14, hose, 10);
    for (const s of [-1, 1])
      plate(out, 'bright', chest(-0.7 + s * 0.34, 8.66 + s * 0.12, 0.05), 16 - s * 38, 0.2, 0.36, 0.1, silver);
  }
  // front of an old set in its pale frame, above the belt
  const [px, py, pz] = chest(-0.42, 7.84, 0.06);
  plate(out, 'bright', [px, py, pz], 14, 0.42, 0.46, 0.12, white);
  if (detail > 0) plate(out, 'steel', [px - 0.02, py + 0.06, pz + 0.05], 14, 0.27, 0.24, 0.08, iron);
  // tyre on its stub at the left hip
  beam(out, 'steel', [0.2, 7.72, -0.92], [0.6, 7.68, -0.92], 0.16, 0.16, iron2);
  beamPath(out, 'steel', circle([0.79, 7.66, -0.92], [1, 0, 0], [0, 1, 0], 0.19, [5, 8, 14, 14][detail]), 0.1, 0.1, iron, true);
  if (detail > 0) {
    // pale panel and pipes on the back
    beam(out, 'bright', [-0.3, 6.55, -1.5], [-0.36, 7.3, -1.52], 0.5, 0.08, hose);
    beamPath(out, 'steel', [[-1.3, 9, -1.62], [-0.9, 8.7, -1.66], [-0.3, 8.75, -1.66], [0.2, 9.2, -1.6]], 0.1, 0.1, hose);
  }
}

function hands(out, detail) {
  const n = [4, 8, 10, 12][detail];
  sphere(out, 'steel', [-1.5, 7.08, -0.98], [0.25, 0.22, 0.22], iron, n, [2, 4, 5, 6][detail]);
  // open hand laid against the pole
  hide(out, 'steel', limbRings([joint(-0.25, 11.9, -1.05, 0.15, 0.16), joint(-0.72, 11.98, -1.02, 0.12, 0.24), joint(-1.15, 11.94, -1, 0.07, 0.16)], 6), iron2);
  if (detail > 0) {
    beam(out, 'bright', [-1.98, 7.4, -1.05], [-1.78, 7.22, -1.03], 0.42, 0.42, silver);
    beam(out, 'bright', [-0.05, 11.81, -1.03], [-0.26, 11.9, -1.04], 0.36, 0.36, silver);
    beam(out, 'steel', [-1.05, 11.93, -0.95], [-1.13, 11.7, -0.93], 0.1, 0.1, iron);
    beam(out, 'steel', [-1.4, 7.24, -0.86], [-1.2, 7.3, -0.8], 0.08, 0.08, iron2);
  }
}

function feet(out, detail) {
  // standing foot, its toe at the edge of the plinth
  const y = TOP - 0.04;
  const sole = (h, w, back, tip) =>
    [[-w, back], [-w, 1.7], [-w * 0.6, tip], [w * 0.6, tip], [w, 1.7], [w, back]].map(([x, z]) => [-0.55 + x, h, z]);
  hide(out, 'steel', [sole(y, 0.32, 0.92, 2.04), sole(y + 0.24, 0.3, 0.94, 1.98), sole(y + 0.42, 0.2, 1, 1.6)], iron2);
  // raised foot, sole outward, wider than its ankle
  hide(out, 'steel', limbRings([joint(-1.25, 3.95, -0.68, 0.18, 0.18), joint(-1.8, 3.92, -0.7, 0.26, 0.2), joint(-2.42, 3.9, -0.7, 0.36, 0.17)], 6), iron2);
  if (detail === 0) return;
  beamPath(out, 'bright', [[-0.9, 2.16, 1.5], [-0.82, 2.2, 2.02], [-0.55, 2.2, 2.12], [-0.28, 2.2, 2.02], [-0.2, 2.16, 1.5]], 0.13, 0.13, hose);
  for (const h of [4.12, 3.92, 3.7]) beam(out, 'steel', [-1.9, h, -0.6], [-2.52, h + (h - 3.92) * 0.7, -0.6], 0.14, 0.18, iron3);
  // hoses and straps round the lower leg
  for (const [h, z, r] of [[3.62, 0.9, 0.47], [3.2, 1.07, 0.44], [2.42, 1.27, 0.35]])
    beamPath(out, 'steel', circle([-0.5, h, z], [1, 0.12, 0], [0, 0.45, 1], r, detail > 1 ? 14 : 8), 0.1, 0.1, h === 3.2 ? rust : hose, true);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    beam(out, 'bright', [-0.5 + s * 0.3, 3.5, 1.3], [-0.5 - s * 0.05, 2.5, 1.6], 0.07, 0.05, silver);
    beam(out, 'bright', [-0.5 + s * 0.22, 2.55, 1.52], [-0.5 + s * 0.2, 3.45, 1.36], 0.06, 0.05, silver);
  }
}

function build(out, detail) {
  pedestal(out, detail);
  const n = [4, 6, 8, 10][detail];
  for (const points of Object.values(limbs)) hide(out, 'steel', limbRings(points, n), iron);
  hide(out, 'steel', torso.map((r) => torsoRing(r, [6, 10, 14, 18][detail])), iron);
  head(out, detail);
  globe(out, detail);
  dress(out, detail);
  hands(out, detail);
  feet(out, detail);
  if (detail === 0) return;
  const much = [0, 0.2, 1, 2][detail],
    size = [0, 1.6, 1.1, 1][detail];
  const amount = { standing: 78, thigh: 52, shin: 44, upperRight: 34, foreRight: 30, upperLeft: 36, foreLeft: 30 };
  for (const [i, [name, points]] of Object.entries(limbs).entries())
    scrap(out, points, Math.round(amount[name] * much), 5038 + 911 * i, size);
  const body = torso.slice(0, 6).map(([y, cx, cz, w, d]) => joint(cx, y, cz, w, d));
  scrap(out, body, Math.round(110 * much), 9001, size, 0.15);
  if (detail < 2) return;
  // a few pieces that stand out in the photographs
  disc(out, 'bright', [0.92, 10.45, -0.78], [0.2, 0.1, 0.97], 0.12, 0.1, blue, 10);
  for (const [x, y] of [[0.95, 5.95], [1.16, 5.55]]) disc(out, 'bright', [x, y, -0.3], [0, 0, 1], 0.17, 0.09, silver, 12);
  disc(out, 'steel', [1.6, 4.35, -0.16], [0, 0, 1], 0.26, 0.1, iron3, 14);
  plate(out, 'bright', [0.6, 4.62, -0.16], 6, 0.34, 0.2, 0.1, red);
  beamPath(out, 'steel', circle([0.18, 4.35, -0.2], [0.25, 0, 0.97], [0, 1, 0], 0.4, 14), 0.12, 0.16, iron, true);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
