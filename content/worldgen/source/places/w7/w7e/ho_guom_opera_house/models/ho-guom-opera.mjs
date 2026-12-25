/** Hồ Gươm Opera: a flat-roofed hall behind a tall porch of flared stone columns under a coved ceiling. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outline, porch, stair } from './plan.mjs';

export const surfaces = {
  stone: { graph: 'plaster_lime', slot: 'wall', roughness: 0.83, metallic: 0 },
  column: { graph: 'concrete_plain', slot: 'wall', roughness: 0.8, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  plaster: { graph: 'stucco', slot: 'trim', roughness: 0.88, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.43, metallic: 0.18 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.14 },
};
const wall = [0.7, 0.668, 0.592],
  column = [0.735, 0.703, 0.62],
  soffit = [0.79, 0.768, 0.71],
  relief = [0.61, 0.588, 0.53],
  fascia = [0.82, 0.803, 0.755],
  base = [0.5, 0.476, 0.42];
const glass = [0.035, 0.05, 0.056],
  steel = [0.42, 0.43, 0.43],
  roofing = [0.47, 0.465, 0.445];
const tint = (rgb, v) => rgb.map((x) => x * v);
const face = (out, slot, v, c) => quad(out, slot, v, normalFor(...v.slice(0, 3)), c);

const { floor, back, body, flat, head, glazed, reach, cornice } = porch;
const half = (z) => 24.4415 + ((24.5083 - 24.4415) * (49.45 - z)) / (49.45 + 9.1677);
const front = outline[3][1];

const triangle = (out, slot, points, normal, color) =>
  out.addTriangle(
    slot,
    'palette:#ffffff',
    normalFor(...points).reduce((sum, v, i) => sum + v * normal[i], 0) > 0
      ? points
      : points.toReversed(),
    normal,
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );

function cap(out, slot, plan, y, sign, color) {
  const indices = earcut(plan.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((k) => [plan[k][0], y, plan[k][1]]);
    triangle(out, slot, points, [0, sign, 0], color);
  }
}

/** Upright faces around a plan listed counter-clockwise from above; `sign` −1 turns them inward. */
function band(out, slot, plan, lo, hi, color, sign = 1) {
  for (const [i, a] of plan.entries()) {
    const b = plan[(i + 1) % plan.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const normal = [(sign * (a[1] - b[1])) / length, 0, (sign * (b[0] - a[0])) / length];
    const points = [
      [a[0], lo, a[1]],
      [b[0], lo, b[1]],
      [b[0], hi, b[1]],
      [a[0], hi, a[1]],
    ];
    quad(out, slot, sign > 0 ? points : points.toReversed(), normal, color);
  }
}

/** The same plan with every side moved inward by `d`. */
function inset(plan, d) {
  return plan.map((p, i) => {
    const sides = [
      [plan.at(i - 1), p],
      [p, plan[(i + 1) % plan.length]],
    ].map(([a, b]) => {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [(b[1] - a[1]) / length, (a[0] - b[0]) / length];
      return [n[0], n[1], n[0] * a[0] + n[1] * a[1] + d];
    });
    const [[a, b, c], [e, f, g]] = sides;
    const det = a * f - b * e;
    return [(c * f - b * g) / det, (a * g - c * e) / det];
  });
}

/** Height of the coved ceiling at a distance `t` (0 at the flat part, 1 over the glass). */
const coveAt = (t) => head + (flat - head) * Math.sqrt(Math.max(0, 1 - t * t));

function shell(out, tier) {
  const plan = outline.toReversed();
  const rear = plan.flatMap((p) => (p[1] > back ? [[Math.sign(p[0]) * half(back), back]] : [p]));
  const [left, right] = [stair.xs[0], stair.xs.at(-1)];
  const at = plan.findIndex((p) => p[1] === front && p[0] < 0);
  const notched = [
    ...plan.slice(0, at + 1),
    [left, front],
    [left, stair.deckZ],
    [right, stair.deckZ],
    [right, front],
    ...plan.slice(at + 1),
  ];
  band(out, 'base', plan, -2.15, -1.18, base);
  cap(out, 'base', plan, -2.15, -1, base);
  cap(out, 'base', plan, -1.18, 1, base);
  band(out, 'base', notched, -1.18, floor, base);
  cap(out, 'base', notched, floor, 1, tint(base, 1.12));
  band(out, 'stone', rear, floor, body, wall);
  if (tier === 'skyline') {
    cap(out, 'base', rear, body, 1, roofing);
    return;
  }
  const inner = inset(rear, 0.45);
  for (const [i, a] of rear.entries()) {
    const j = (i + 1) % rear.length;
    const points = [a, rear[j], inner[j], inner[i]].map(([x, z]) => [x, body, z]);
    quad(out, 'stone', points, [0, 1, 0], tint(wall, 1.1));
  }
  band(out, 'stone', inner, body - 0.9, body, tint(wall, 0.9), -1);
  cap(out, 'base', inner, body - 0.9, 1, roofing);
}

/** The porch roof: a flat slab with a stepped edge and a ceiling that curves down to the glass. */
function canopy(out, tier) {
  const steps = tier === 'master' ? cornice : [[0, flat, cornice.at(-1)[2]]];
  const ring = (d) => [
    [-half(back) + d, back],
    [-24.4415 + d, front - d],
    [24.4415 - d, front - d],
    [half(back) - d, back],
  ];
  for (const [i, [d, lo, hi]] of steps.entries()) {
    const plan = ring(d);
    const next = steps[i + 1];
    for (let k = 0; k < 3; k++) {
      const [a, b] = [plan[k], plan[k + 1]];
      face(
        out,
        'plaster',
        [
          [a[0], lo, a[1]],
          [b[0], lo, b[1]],
          [b[0], hi, b[1]],
          [a[0], hi, a[1]],
        ],
        tint(fascia, i === steps.length - 1 ? 1 : 0.9),
      );
      if (!next) continue;
      const wider = ring(next[0]);
      const points = [a, b, wider[k + 1], wider[k]].map(([x, z]) => [x, hi, z]);
      face(out, 'plaster', points, tint(fascia, 0.7));
    }
  }
  const top = steps.at(-1)[2];
  const lid = [
    [half(back), top, back],
    [-half(back), top, back],
    [-24.4415, top, front],
    [24.4415, top, front],
  ];
  quad(out, 'base', lid, [0, 1, 0], roofing);
  const edge = ring(steps[0][0]);
  const zf = glazed.z + reach,
    xf = glazed.x + reach;
  const well = [
    [-xf, back],
    [-xf, zf],
    [xf, zf],
    [xf, back],
  ];
  for (let k = 0; k < 3; k++) {
    const points = [edge[k + 1], edge[k], well[k], well[k + 1]].map(([x, z]) => [x, flat, z]);
    quad(out, 'plaster', points, [0, -1, 0], soffit);
  }
  const n = tier === 'master' ? 12 : tier === 'district' ? 6 : 3;
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [i, i + 1].map((k) => Math.sin((k * Math.PI) / 2 / n));
    const [y0, y1] = [coveAt(t0), coveAt(t1)];
    const [a, b] = [t0, t1].map((t) => [xf - reach * t, zf - reach * t]);
    const c = tint(soffit, 1 - 0.012 * (i % 2));
    face(
      out,
      'plaster',
      [
        [-a[0], y0, a[1]],
        [-b[0], y1, b[1]],
        [b[0], y1, b[1]],
        [a[0], y0, a[1]],
      ],
      c,
    );
    for (const s of [-1, 1]) {
      const points = [
        [s * a[0], y0, a[1]],
        [s * b[0], y1, b[1]],
        [s * b[0], y1, back],
        [s * a[0], y0, back],
      ];
      face(out, 'plaster', s > 0 ? points : points.toReversed(), tint(c, 0.97));
    }
  }
}

/** Shallow rings and a star after the bronze-drum reliefs in the ceiling. */
function drum(out, x0, s0, radius, n) {
  const quarter = [];
  let length = 0;
  for (let i = 0; i <= 48; i++) {
    const t = Math.sin((i * Math.PI) / 96);
    const p = [glazed.z + reach - reach * t, coveAt(t)];
    if (i) length += Math.hypot(p[0] - quarter[i - 1][1], p[1] - quarter[i - 1][2]);
    quarter.push([length, ...p]);
  }
  const place = (r, angle) => {
    const x = x0 + r * Math.cos(angle),
      s = s0 + r * Math.sin(angle);
    if (s <= 0) return [x, flat - 0.035, glazed.z + reach - s];
    const i = Math.max(1, quarter.findIndex((q) => q[0] >= s) || 1);
    const [a, b] = [quarter[i - 1], quarter[i]];
    const k = (s - a[0]) / (b[0] - a[0]);
    const n1 = [-(b[2] - a[2]) / (b[0] - a[0]), (b[1] - a[1]) / (b[0] - a[0])];
    return [
      x,
      a[2] + (b[2] - a[2]) * k + n1[1] * 0.035,
      a[1] + (b[1] - a[1]) * k + n1[0] * 0.035,
    ];
  };
  for (const [r0, r1] of [
    [0.34, 0.39],
    [0.62, 0.66],
    [0.8, 0.83],
    [0.95, 1],
  ]) {
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((k) => (k * 2 * Math.PI) / n);
      face(
        out,
        'plaster',
        [
          place(radius * r0, a),
          place(radius * r0, b),
          place(radius * r1, b),
          place(radius * r1, a),
        ],
        relief,
      );
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const points = [
      place(radius * 0.05, a - 0.9),
      place(radius * 0.05, a + 0.9),
      place(radius * 0.3, a),
    ];
    triangle(out, 'plaster', points, normalFor(...points), relief);
  }
}

/** One stone column: smooth drum, fluted shaft, collar and, where it shows, the flared head. */
function post(out, tier, x, z, flared) {
  const c = [x, z];
  const top = flared ? flat : flat - 0.8;
  const shade = 1 - 0.02 * (Math.abs(Math.round(x * 3)) % 3);
  if (tier === 'skyline') {
    const rings = [radialRing(floor, 0.55, 0.55, 4, c), radialRing(top, 0.5, 0.5, 4, c)];
    loft(out, 'column', rings, column, { cap: false });
    return;
  }
  const master = tier === 'master';
  const sides = master ? 24 : 8;
  const fluted = (y, r) =>
    radialRing(y, r, r, sides, c).map(([px, py, pz], i) => {
      const k = master && i % 2 ? 0.93 : 1;
      return [x + (px - x) * k, py, z + (pz - z) * k];
    });
  const smooth = (y, r) => radialRing(y, r, r, master ? 16 : 8, c);
  const drumTop = floor + 2.94,
    collar = floor + 15.76;
  const ring = (rings, tone, options) =>
    loft(out, 'column', rings, tint(column, tone * shade), { cap: false, ...options });
  ring([smooth(floor, 0.57), smooth(drumTop, 0.54)], 0.97);
  ring([smooth(drumTop, 0.58), smooth(drumTop + 0.16, 0.58)], 1.04, { cap: true });
  ring([fluted(drumTop + 0.16, 0.5), fluted(flared ? collar : top, 0.42)], 1);
  if (!flared) return;
  ring([smooth(collar, 0.45), smooth(collar + 0.38, 0.45)], 1.04, { cap: true });
  const flare = [
    [0.38, 0.41],
    [1.05, 0.48],
    [1.6, 0.64],
    [1.87, 0.84],
  ];
  ring(
    (master ? flare : [flare[0], flare[2], flare[3]]).map(([y, r]) =>
      fluted(Math.min(flat, collar + y), r),
    ),
    1,
  );
}

function colonnade(out, tier) {
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) post(out, tier, s * (4.5 + 3.05 * k), 46.07, true);
    if (tier === 'skyline') continue;
    for (let k = 0; k < 5; k++) post(out, tier, s * (4.5 + 3.05 * k), 42, false);
    for (const z of [37.5, 32]) post(out, tier, s * 18.3, z, false);
  }
}

/** The glass hall set back under the ceiling, with its slim joints and the steel door canopy. */
function hall(out, tier) {
  const { x: w, z } = glazed;
  const bays = tier === 'skyline' ? 1 : 16;
  const step = (2 * w) / bays;
  for (let i = 0; i < bays; i++) {
    const x = -w + i * step;
    const points = [
      [x, floor, z],
      [x + step, floor, z],
      [x + step, head, z],
      [x, head, z],
    ];
    quad(out, 'glazing', points, [0, 0, 1], tint(glass, 0.9 + ((i * 5) % 7) * 0.05));
  }
  for (const s of [-1, 1]) {
    const points = [
      [s * w, floor, z],
      [s * w, floor, back],
      [s * w, head, back],
      [s * w, head, z],
    ];
    quad(out, 'glazing', s > 0 ? points : points.toReversed(), [s, 0, 0], glass);
  }
  if (tier === 'skyline') return;
  box(out, 'plaster', [-w - 0.08, head - 0.22, z - 0.2], [w + 0.08, head, z + 0.08], fascia);
  for (const s of [-1, 1]) {
    const [a, b] = [s * w - 0.08, s * w + 0.08];
    box(out, 'plaster', [a, head - 0.22, back], [b, head, z - 0.2], fascia);
  }
  box(out, 'trim', [-4.05, floor + 3.7, z - 0.2], [4.05, floor + 4.48, z + 0.75], steel);
  if (tier !== 'master') return;
  for (let i = 0; i <= bays; i++) {
    const x = -w + i * step;
    box(out, 'trim', [x - 0.03, floor, z - 0.05], [x + 0.03, head - 0.22, z + 0.05], steel);
  }
  for (const y of [floor + 3.05, floor + 6.1])
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-w, -4.05] : [4.05, w];
      box(out, 'trim', [a, y - 0.02, z - 0.05], [b, y + 0.02, z + 0.04], tint(steel, 0.7));
    }
  for (const s of [-1, 1])
    for (const d of [37.5, 34.5, 31.5]) {
      const [a, b] = [s * w - 0.05, s * w + 0.05];
      box(out, 'trim', [a, floor, d - 0.03], [b, head - 0.22, d + 0.03], steel);
    }
}

function approach(out, tier) {
  const risers = tier === 'skyline' ? 2 : 5;
  const { xs, deckZ, edgeZ, toes } = stair;
  for (let row = 0; row < risers; row++) {
    const [z0, z1] = [row, row + 1].map((k) => deckZ + ((edgeZ - deckZ) * k) / risers);
    for (let i = 0; i < xs.length - 1; i++) {
      const [left, right] = [xs[i], xs[i + 1]];
      const t = row / (risers - 1);
      const [yL, yR] = [toes[i], toes[i + 1]].map((toe) => floor + (toe - floor) * t);
      const tone = tint(base, 1.04 + (row % 2) * 0.06);
      face(
        out,
        'base',
        [
          [left, yL, z1],
          [right, yR, z1],
          [right, yR, z0],
          [left, yL, z0],
        ],
        tone,
      );
      face(
        out,
        'base',
        [
          [left, -1.18, z1],
          [right, -1.18, z1],
          [right, yR, z1],
          [left, yL, z1],
        ],
        tint(tone, 0.86),
      );
    }
  }
}

function opera(out, tier) {
  shell(out, tier);
  canopy(out, tier);
  hall(out, tier);
  colonnade(out, tier);
  approach(out, tier);
  if (tier !== 'master') return;
  drum(out, 0, 2.6, 3.9, 40);
  for (const s of [-1, 1]) drum(out, s * 9.075, -3.8, 1.1, 24);
}
export const buildMaster = (out) => opera(out, 'master');
export const buildDistrict = (out) => opera(out, 'district');
export const buildSkyline = (out) => opera(out, 'skyline');
