/** Pale stone museum: four wings round a high drum, one glazed corner, crown ring of piers. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark blue glazing',
    roughness: 0.25,
    metallic: 0.1,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'Entrance portal',
    roughness: 0.5,
    metallic: 0.1,
  },
};
const STONE = [rgb('cdcac3'), rgb('c8c5be'), rgb('d1cec7'), rgb('c4c1ba')],
  JOINT = rgb('8d8a83'),
  CONCRETE = rgb('a3a099'),
  COPING = rgb('6e6c68'),
  DECK = rgb('a9a69f'),
  SOFFIT = rgb('b9b5ac'),
  PALE = rgb('dbd8d0'),
  GLASS = [rgb('2c3b4c'), rgb('344558'), rgb('263442')],
  BAR = rgb('5c6670'),
  FIN = rgb('b9bcba'),
  DARK = rgb('2f3032'),
  METAL = rgb('c4c6c6');

/** Heights in meters over the terrace, read from two fitted photographs. */
const FOOT = -1.5,
  SOFFIT_Y = 2.92,
  WING_Y = 13.68,
  MAIN_Y = 17.72,
  RIDGE_Y = 15.4,
  TIER_Y = 16,
  DRUM_R = 13.66,
  RING_Y = 33.56,
  BEAM_LO = 34.86,
  BEAM_HI = 35.42,
  PIER_Y = 35.79;
/** Plan of one side: s along the side from its axis, d outward from the drum axis. */
const A = [6.39, 29.98],
  B = [15.54, 20.64],
  X = [9.42, 26.89],
  C = [12.16, 27.6],
  D = [25.16, 27.71],
  JOG = [10.62, 28.65],
  STEP = [6.74, 28.78],
  G = [23.4, 25.95];
const GABLE = 20.5,
  EAVE_END = [GABLE - (G[1] - G[0]) / 2, GABLE + (G[1] - G[0]) / 2];
const slope = (A[1] - B[1]) / (B[0] - A[0]);
const LOW_D = 28.1,
  LOW_S = A[0] + (A[1] - LOW_D) / slope;
const COURSE = 0.69,
  PANEL = 1.08;

const lerp = (a, b, t) => a + (b - a) * t;
const UV = [
  [0, 0],
  [1, 0],
  [0, 1],
];
function tri(out, slot, p, color, want) {
  let n = normalFor(...p);
  if (!n.every(Number.isFinite)) return;
  if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) {
    p = [p[0], p[2], p[1]];
    n = n.map((v) => -v);
  }
  const u = p[1].map((v, i) => v - p[0][i]),
    w = p[2].map((v, i) => v - p[0][i]);
  const area = Math.hypot(
    u[1] * w[2] - u[2] * w[1],
    u[2] * w[0] - u[0] * w[2],
    u[0] * w[1] - u[1] * w[0],
  );
  if (area > 1e-4) out.addTriangle(slot, 'palette:#ffffff', p, n, UV, color);
}
function quad(out, slot, a, b, c, d, color, want) {
  tri(out, slot, [a, b, c], color, want);
  tri(out, slot, [a, c, d], color, want);
}
/** Horizontal polygon of plan points [x, z]. */
function flat(out, slot, plan, y, color, up = 1) {
  const ids = earcut(plan.flat());
  for (let i = 0; i < ids.length; i += 3)
    tri(
      out,
      slot,
      [0, 1, 2].map((k) => [plan[ids[i + k]][0], y, plan[ids[i + k]][1]]),
      color,
      [0, up, 0],
    );
}
function box(out, slot, [x0, x1], [y0, y1], [z0, z1], color, turn = (p) => p) {
  const p = (x, y, z) => {
    const [a, b] = turn([x, z]);
    return [a, y, b];
  };
  const want = (x, z) => {
    const [a, b] = turn([x, z]),
      [c, d] = turn([0, 0]);
    return [a - c, 0, b - d];
  };
  quad(out, slot, p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), color, want(0, 1));
  quad(out, slot, p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0), color, want(0, -1));
  quad(out, slot, p(x1, y0, z0), p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0), color, want(1, 0));
  quad(out, slot, p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0), color, want(-1, 0));
  quad(out, slot, p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1), color, [0, 1, 0]);
  quad(out, slot, p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1), color, [0, -1, 0]);
}
/** Vertical plane from plan point a to b; `out3` gives points by run, height and distance in front. */
function plane(a, b, want) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  let n = [-u[1], u[0]];
  if (n[0] * want[0] + n[1] * want[1] < 0) n = n.map((v) => -v);
  return {
    length,
    n: [n[0], 0, n[1]],
    at: (r, y, off = 0) => [a[0] + u[0] * r + n[0] * off, y, a[1] + u[1] * r + n[1] * off],
  };
}
function panel(out, slot, f, r0, r1, y0, y1, color, off = 0) {
  if (r1 - r0 < 1e-3 || y1 - y0 < 1e-3) return;
  quad(
    out,
    slot,
    f.at(r0, y0, off),
    f.at(r1, y0, off),
    f.at(r1, y1, off),
    f.at(r0, y1, off),
    color,
    f.n,
  );
}
/** Stone field with its panel joints; `holes` are [run0, run1, y0, y1]. */
function field(out, f, y0, y1, color, joints, holes = [], from = 0, to = f.length) {
  const cuts = [from, to, ...holes.flatMap((h) => [h[0], h[1]])]
    .filter((v) => v >= from && v <= to)
    .sort((p, q) => p - q);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i],
      b = cuts[i + 1],
      mid = (a + b) / 2;
    if (b - a < 1e-3) continue;
    let low = y0;
    const inside = holes.filter((h) => h[0] < mid && h[1] > mid).sort((p, q) => p[2] - q[2]);
    for (const h of [...inside, [0, 0, y1, y1]]) {
      const top = Math.min(h[2], y1);
      if (top > low + 1e-3) {
        panel(out, 'stone', f, a, b, low, top, color);
        if (joints) {
          for (let k = Math.ceil((low + 0.05) / COURSE); k * COURSE < top - 0.05; k++)
            if (k > 0)
              panel(out, 'stone', f, a, b, k * COURSE - 0.018, k * COURSE + 0.018, JOINT, 0.02);
          const count = Math.max(1, Math.round((to - from) / PANEL)),
            step = (to - from) / count;
          for (let k = 1; k < count; k++) {
            const r = from + k * step;
            if (r > a + 0.05 && r < b - 0.05)
              panel(out, 'stone', f, r - 0.018, r + 0.018, Math.max(low, 0), top, JOINT, 0.02);
          }
        }
      }
      low = Math.max(low, h[3]);
    }
  }
}
/** Window set back in a hole: reveals, glass and bars. */
function window(out, f, [r0, r1, y0, y1], columns, depth, level, tone = 0) {
  if (level < 1) {
    panel(out, 'glass', f, r0, r1, y0, y1, GLASS[tone]);
    return;
  }
  for (const [r, s] of [
    [r0, 1],
    [r1, -1],
  ])
    quad(
      out,
      'trim',
      f.at(r, y0),
      f.at(r, y0, -depth),
      f.at(r, y1, -depth),
      f.at(r, y1),
      CONCRETE,
      f.at(s, 0).map((v, i) => v - f.at(0, 0)[i]),
    );
  for (const [y, s] of [
    [y0, 1],
    [y1, -1],
  ])
    quad(
      out,
      'trim',
      f.at(r0, y),
      f.at(r1, y),
      f.at(r1, y, -depth),
      f.at(r0, y, -depth),
      CONCRETE,
      [0, s, 0],
    );
  for (let i = 0; i < columns; i++)
    panel(
      out,
      'glass',
      f,
      lerp(r0, r1, i / columns),
      lerp(r0, r1, (i + 1) / columns),
      y0,
      y1,
      GLASS[(i + tone) % 3],
      -depth,
    );
  if (level > 1)
    for (let i = 1; i < columns; i++) {
      const r = lerp(r0, r1, i / columns);
      panel(out, 'trim', f, r - 0.04, r + 0.04, y0, y1, BAR, -depth + 0.05);
    }
}
/** Narrow glazed prow in the middle of a wing, ending below in a dark point. */
function slit(out, f, mid, y0, level) {
  const w = 0.73,
    top = MAIN_Y + 0.12;
  for (const s of [-1, 1]) {
    const side = f.at(1, 0).map((v, i) => (v - f.at(0, 0)[i]) * s);
    const want = f.n.map((v, i) => v + side[i] * 0.4);
    const rows = level > 1 ? 9 : 1;
    for (let k = 0; k < rows; k++) {
      const a = lerp(y0, top, k / rows),
        b = lerp(y0, top, (k + 1) / rows);
      quad(
        out,
        'glass',
        f.at(mid + s * w, a, 0.03),
        f.at(mid, a, 0.42),
        f.at(mid, b, 0.42),
        f.at(mid + s * w, b, 0.03),
        GLASS[(k + (s > 0 ? 1 : 0)) % 3],
        want,
      );
      if (level > 1 && k)
        quad(
          out,
          'trim',
          f.at(mid + s * w, a - 0.04, 0.06),
          f.at(mid, a - 0.04, 0.45),
          f.at(mid, a + 0.04, 0.45),
          f.at(mid + s * w, a + 0.04, 0.06),
          BAR,
          want,
        );
    }
    tri(
      out,
      'trim',
      [f.at(mid + s * (w + 0.12), y0, 0.02), f.at(mid, y0, 0.45), f.at(mid, y0 - 0.75, 0.02)],
      DARK,
      want.map((v, i) => (i === 1 ? -0.5 : v)),
    );
    tri(
      out,
      'trim',
      [f.at(mid + s * w, top, 0.02), f.at(mid, top, 0.42), f.at(mid, top, 0.02)],
      BAR,
      [0, 1, 0],
    );
    if (level > 1)
      box(
        out,
        'trim',
        [mid + s * w - 0.06, mid + s * w + 0.06],
        [y0, top],
        [-0.02, 0.1],
        BAR,
        ([r, o]) => {
          const p = f.at(r, 0, o);
          return [p[0], p[2]];
        },
      );
  }
  tri(
    out,
    'trim',
    [f.at(mid - w - 0.12, y0, 0.02), f.at(mid + w + 0.12, y0, 0.02), f.at(mid, y0, 0.45)],
    DARK,
    [0, 1, 0],
  );
}
/** Dark capping on a parapet: a thin front, a flat top and a back edge down to the roof. */
function coping(out, f, y, level, from = 0, to = f.length) {
  if (level < 2) return;
  panel(out, 'trim', f, from, to, y - 0.13, y + 0.06, COPING, 0.035);
  for (const [o0, o1, y0, y1, want] of [
    [0.035, -0.3, y + 0.06, y + 0.06, [0, 1, 0]],
    [-0.3, -0.3, y + 0.06, y - 0.03, f.n.map((v) => -v)],
  ])
    quad(
      out,
      'trim',
      f.at(from, y0, o0),
      f.at(to, y0, o0),
      f.at(to, y1, o1),
      f.at(from, y1, o1),
      COPING,
      want,
    );
}

/** One wing: a deep block with a flat front, two slanting flanks and a slit in the middle. */
function wing(out, turn, entrance, level) {
  const p = (s, d) => turn([s, d]),
    seams = level > 2;
  const front = plane(p(-A[0], A[1]), p(A[0], A[1]), p(0, 1)),
    mid = A[0],
    low = entrance ? 7 : SOFFIT_Y;
  const slot = [mid - 0.73, mid + 0.73, entrance ? 8.6 : 4.55, MAIN_Y];
  field(out, front, low, MAIN_Y, STONE[0], seams, [slot]);
  slit(out, front, mid, slot[2], level);
  coping(out, front, MAIN_Y, level, 0, mid - 0.73);
  coping(out, front, MAIN_Y, level, mid + 0.73);
  for (const s of [-1, 1]) {
    const q = (v) => p(v[0] * s, v[1]);
    const flank = plane(q(A), q(B), p(s, 1)),
      reach = Math.hypot(X[0] - A[0], X[1] - A[1]);
    const toLow = Math.hypot(LOW_S - A[0], LOW_D - A[1]);
    if (entrance) field(out, flank, WING_Y - 0.3, MAIN_Y, STONE[1], seams);
    else {
      field(out, flank, SOFFIT_Y, MAIN_Y, STONE[1], seams, [], 0, toLow);
      field(out, flank, FOOT, MAIN_Y, STONE[1], seams, [], toLow, reach);
      field(out, flank, WING_Y - 0.3, MAIN_Y, STONE[1], seams, [], reach);
    }
    coping(out, flank, MAIN_Y, level);
    // end wall, running back to the drum
    const end = plane(q(B), q([6.4, 11.5]), p(s, -1));
    field(out, end, WING_Y - 0.3, MAIN_Y, STONE[2], false);
    coping(out, end, MAIN_Y, level);
  }
  flat(
    out,
    'roof',
    [[-6.4, 11.5], [-B[0], B[1]], [-A[0], A[1]], A, B, [6.4, 11.5]].map((v) => p(...v)),
    MAIN_Y,
    DECK,
  );
  if (!entrance) {
    // recessed ground floor under the front
    flat(
      out,
      'base',
      [[-LOW_S, LOW_D], [-A[0], A[1]], A, [LOW_S, LOW_D]].map((v) => p(...v)),
      SOFFIT_Y,
      SOFFIT,
      -1,
    );
    const wall = plane(p(-LOW_S, LOW_D), p(LOW_S, LOW_D), p(0, 1)),
      c = LOW_S;
    const holes = [
      [c - 5.1, c - 0.12, 0.95, 2.24],
      [c + 0.12, c + 5.1, 0.95, 2.24],
    ];
    field(out, wall, FOOT, SOFFIT_Y, STONE[2], seams, holes);
    for (const h of holes) window(out, wall, h, level > 1 ? 6 : 1, 0.18, level);
  } else if (level > 1)
    for (const [s, top] of [
      [-2.05, 21.9],
      [0, 23.1],
      [2.05, 21.9],
    ])
      box(out, 'trim', [s - 0.05, s + 0.05], [MAIN_Y, top], [29.45, 29.55], METAL, turn);
}
/** Entrance storey, a wide low box in front of the wing that carries the louvred window band. */
function entrance(out, level) {
  const x0 = -STEP[0],
    x1 = 15.6,
    z = STEP[1],
    y0 = 2.2,
    y1 = 7;
  const f = plane([x0, z], [x1, z], [0, 1]),
    band = [0, f.length, 4.97, 6.72],
    open = [0, 7.9, FOOT, 2.48],
    portal = [9.6, 15.2, FOOT, 2.45];
  field(out, f, FOOT, y1, STONE[3], level > 2, [band, open, portal]);
  // louvres
  panel(out, 'glass', f, 0, f.length, band[2], band[3], GLASS[2], -0.25);
  if (level > 0) {
    const n = level > 1 ? 56 : 28;
    for (let i = 0; i < n; i++) {
      const r = ((i + 0.5) * f.length) / n;
      quad(
        out,
        'trim',
        f.at(r - 0.05, band[2], 0),
        f.at(r + 0.05, band[2], -0.12),
        f.at(r + 0.05, band[3], -0.12),
        f.at(r - 0.05, band[3], 0),
        FIN,
        [1, 0, 1],
      );
      quad(
        out,
        'trim',
        f.at(r - 0.05, band[2], 0),
        f.at(r + 0.05, band[2], -0.12),
        f.at(r + 0.05, band[3], -0.12),
        f.at(r - 0.05, band[3], 0),
        FIN,
        [-1, 0, -1],
      );
    }
  }
  for (const [y, s] of [
    [band[2], 1],
    [band[3], -1],
  ])
    quad(
      out,
      'trim',
      f.at(0, y),
      f.at(f.length, y),
      f.at(f.length, y, -0.25),
      f.at(0, y, -0.25),
      CONCRETE,
      [0, s, 0],
    );
  if (level > 0)
    box(out, 'trim', [x0 - 0.02, x1 + 0.05], [band[2] - 0.16, band[2]], [z - 0.05, z + 0.1], PALE);
  for (const [r, m] of [
    [0, 1],
    [f.length, -1],
  ])
    quad(
      out,
      'trim',
      f.at(r, band[2]),
      f.at(r, band[2], -0.25),
      f.at(r, band[3], -0.25),
      f.at(r, band[3]),
      CONCRETE,
      [m, 0, 0],
    );
  // right end and top of the box
  const end = plane([x1, z], [x1, C[1]], [1, 0]);
  field(out, end, FOOT, y1, STONE[1], false);
  flat(
    out,
    'roof',
    [
      [x0, z],
      [x1, z],
      [x1, C[1] - 0.1],
      [A[0], C[1] - 0.1],
      [x0, C[1] - 0.1],
    ],
    y1,
    DECK,
  );
  flat(
    out,
    'base',
    [
      [-A[0], z],
      [-A[0], A[1]],
      [A[0], A[1]],
      [A[0], z],
    ],
    y1,
    SOFFIT,
    -1,
  );
  // open porch below: fascia, soffit, fin walls and the dark doors behind
  const a = [-C[0], C[1]],
    b = [x0, z],
    c = [x0 + open[1], z],
    back = 24.6;
  flat(out, 'base', [a, b, c, [c[0], back], [a[0], back]], y0, PALE, -1);
  const lip = plane(a, b, [-1, 4]);
  panel(out, 'trim', lip, 0, lip.length, y0, 2.48, PALE, 0.04);
  panel(out, 'trim', f, 0, open[1], y0, 2.48, PALE, 0.04);
  const doors = plane([a[0], back], [c[0], back], [0, 1]);
  window(out, doors, [0, doors.length, 0, y0], level > 1 ? 10 : 1, 0.02, Math.min(level, 1));
  panel(out, 'base', doors, 0, doors.length, FOOT, 0, CONCRETE);
  flat(out, 'base', [a, b, c, [c[0], back], [a[0], back]], 0.03, CONCRETE);
  for (const [x, w] of [
    [a[0], [1, 0]],
    [c[0], [-1, 0]],
  ])
    panel(
      out,
      'stone',
      plane([x, back], [x, x < 0 ? C[1] : z], w),
      0,
      x < 0 ? C[1] - back : z - back,
      FOOT,
      y0,
      PALE,
    );
  for (const [x, front] of [
    [-9.4, 28.05],
    [0.95, 28.7],
  ])
    if (level > 0 && x < c[0])
      box(out, 'base', [x - 0.16, x + 0.16], [FOOT, y0], [25.6, front], PALE);
  const g = plane([x0 + portal[0], z], [x0 + portal[1], z], [0, 1]);
  window(out, g, [0, g.length, 0, portal[3]], level > 1 ? 4 : 1, 0.7, Math.min(level, 1), 2);
  panel(out, 'base', g, 0, g.length, FOOT, 0, CONCRETE, -0.02);
  if (level > 0) box(out, 'door', [4.1, 8.6], [2.62, 4.56], [z, z + 0.12], DARK);
}
/** Half of a corner block along one side; `s` mirrors it across the side's axis. */
function cornerSide(out, turn, s, isFront, level) {
  const p = (v) => turn([v[0] * s, v[1]]),
    seams = level > 2,
    tone = isFront ? 3 : 0;
  const want = p([0, 1]);
  const face = plane(p(C), p(D), want);
  field(out, face, FOOT, WING_Y, STONE[tone], seams);
  coping(out, face, WING_Y, level);
  const inner = isFront ? STEP : JOG,
    jog = plane(p(C), p(inner), want);
  const left = isFront && s < 0;
  const hole = isFront ? [0, jog.length, 4.97, 6.72] : [0.12, jog.length - 0.1, 0.8, 2.4];
  // the porch opens under the left facet of the entrance side
  field(out, jog, left ? 2.48 : FOOT, WING_Y, STONE[2], seams, [hole]);
  window(out, jog, hole, isFront ? 3 : 2, 0.16, level, 1);
  coping(out, jog, WING_Y, level);
  const back = plane(p(inner), p(isFront ? A : X), p([isFront ? 1 : -1, 0]));
  field(out, back, isFront ? 6.9 : FOOT, WING_Y, STONE[1], seams);
  coping(out, back, WING_Y, level);
}
/** Corner k: chamfered block with a stone tier, or the glazed corner with its ridge roof. */
function corner(out, turn, frontA, frontB, glazed, level) {
  // sides: the first has its positive end here, the second (a quarter turn on) its negative end
  const one = ([s, d]) => turn([s, d]),
    two = ([s, d]) => turn([d, s]);
  const D1 = one(D),
    D2 = two(D),
    G1 = one(G),
    G2 = two(G),
    dir = turn([1, 1]),
    E = turn([26.14, 26.14]);
  const seams = level > 2;
  const inner1 = frontA ? [STEP, A] : [JOG, X],
    inner2 = frontB ? [STEP, A] : [JOG, X];
  const deck = [
    ...[inner2[1], inner2[0], C, D].map(two),
    ...(glazed ? [G2, two(EAVE_END), one(EAVE_END), G1] : []),
    ...[D, C, inner1[0], inner1[1]].map(one),
    one(B),
    one([6.4, 11.5]),
    two([6.4, 11.5]),
    two(B),
  ];
  flat(out, 'roof', deck, WING_Y - 0.02, DECK);
  if (!glazed) {
    const cut = plane(D1, D2, dir);
    field(out, cut, FOOT, WING_Y, STONE[1], seams);
    coping(out, cut, WING_Y, level);
    const tier = [
      [18.8, 26.1],
      [26.1, 26.1],
      [26.1, 18.8],
      [23.6, 15.8],
      [20.7, 18.5],
      [18.5, 20.7],
      [15.8, 23.6],
    ];
    // the tier keeps back from the cut corner
    tier.splice(1, 1, [24.4, 26.1], [26.1, 24.4]);
    tier.forEach((v, i) => {
      const w = tier[(i + 1) % tier.length],
        m = [(v[0] + w[0]) / 2 - 21.8, (v[1] + w[1]) / 2 - 21.8];
      const o = turn([0, 0]),
        wall = plane(
          turn(v),
          turn(w),
          turn(m).map((q, k) => q - o[k]),
        );
      field(out, wall, WING_Y - 0.1, TIER_Y, STONE[(i + 1) % 4], seams);
      coping(out, wall, TIER_Y, level);
    });
    flat(out, 'roof', tier.map(turn), TIER_Y, DECK);
    return;
  }
  const EAVE = WING_Y;
  for (const [dp, g, other, w] of [
    [D1, G1, one, turn([1, -1])],
    [D2, G2, two, turn([-1, 1])],
  ]) {
    // return of the stone corner, then the glass prow
    field(out, plane(dp, g, w), FOOT, WING_Y, STONE[2], seams);
    coping(out, plane(dp, g, w), WING_Y, level);
    const f = plane(g, E, dir),
      rows = level > 1 ? 10 : level > 0 ? 5 : 1,
      columns = level > 1 ? 2 : 1;
    panel(out, 'base', f, 0, f.length, FOOT, 0.1, CONCRETE);
    for (let c = 0; c < columns; c++)
      for (let k = 0; k < rows; k++) {
        const cut = [0, 0.32, 1],
          r0 = columns > 1 ? cut[c] * f.length : 0,
          r1 = columns > 1 ? cut[c + 1] * f.length : f.length;
        panel(
          out,
          'glass',
          f,
          r0,
          r1,
          lerp(0.1, EAVE, k / rows),
          lerp(0.1, EAVE, (k + 1) / rows),
          GLASS[(k + c) % 3],
        );
      }
    tri(
      out,
      'glass',
      [f.at(0, EAVE), f.at(f.length, EAVE), f.at(f.length, RIDGE_Y)],
      GLASS[1],
      f.n,
    );
    if (level > 1) {
      for (let k = 0; k <= rows; k++) {
        const y = lerp(0.1, EAVE, k / rows);
        panel(out, 'trim', f, 0, f.length, y - 0.05, y + 0.05, BAR, 0.05);
      }
      for (const r of [0.06, 0.32 * f.length, f.length - 0.07])
        panel(out, 'trim', f, r - 0.06, r + 0.06, 0.1, EAVE, BAR, 0.06);
      quad(
        out,
        'trim',
        f.at(0, EAVE - 0.06, 0.06),
        f.at(f.length, RIDGE_Y - 0.06, 0.06),
        f.at(f.length, RIDGE_Y + 0.1, 0.06),
        f.at(0, EAVE + 0.1, 0.06),
        BAR,
        f.n,
      );
    }
    // glazed roof slope and its gable against the drum side
    const end = other(EAVE_END),
      top = turn([GABLE, GABLE]);
    const g3 = [g[0], EAVE, g[1]],
      e3 = [E[0], RIDGE_Y, E[1]],
      gb = [end[0], EAVE, end[1]],
      eb = [top[0], RIDGE_Y, top[1]],
      wantUp = [-w[0], 2, -w[1]];
    const strips = level > 1 ? 6 : 1;
    for (let k = 0; k < strips; k++) {
      const m = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
      quad(
        out,
        'glass',
        m(g3, gb, k / strips),
        m(g3, gb, (k + 1) / strips),
        m(e3, eb, (k + 1) / strips),
        m(e3, eb, k / strips),
        GLASS[k % 3],
        wantUp,
      );
    }
    tri(out, 'glass', [gb, eb, [top[0], EAVE, top[1]]], GLASS[2], [-dir[0], 0, -dir[1]]);
    // two sloping stone roofs rise from the parapet beside the glass ridge
    for (const [s0, s1, dIn, top] of [
      [15.8, 18.8, 23.4, 16.05],
      [19.9, 21.1, 24.2, 15.35],
    ]) {
      const dOut = 27.45;
      const q = (s, d, y) => {
        const v = other([s, d]);
        return [v[0], y, v[1]];
      };
      const o = turn([0, 0]),
        ax = other([1, 0]).map((v, i) => v - o[i]),
        az = other([0, 1]).map((v, i) => v - o[i]);
      const flatTo = dIn - (top > 16 ? 1.7 : 0.5);
      quad(
        out,
        'roof',
        q(s0, dOut, WING_Y),
        q(s1, dOut, WING_Y),
        q(s1, dIn, top),
        q(s0, dIn, top),
        STONE[2],
        [az[0], 2, az[1]],
      );
      quad(
        out,
        'roof',
        q(s0, dIn, top),
        q(s1, dIn, top),
        q(s1, flatTo, top),
        q(s0, flatTo, top),
        DECK,
        [0, 1, 0],
      );
      quad(
        out,
        'stone',
        q(s0, flatTo, WING_Y - 0.1),
        q(s1, flatTo, WING_Y - 0.1),
        q(s1, flatTo, top),
        q(s0, flatTo, top),
        STONE[1],
        [-az[0], 0, -az[1]],
      );
      for (const [s, m] of [
        [s0, -1],
        [s1, 1],
      ]) {
        const wantS = [ax[0] * m, 0, ax[1] * m];
        tri(out, 'stone', [q(s, dOut, WING_Y), q(s, dIn, WING_Y), q(s, dIn, top)], STONE[1], wantS);
        quad(
          out,
          'stone',
          q(s, dIn, WING_Y - 0.1),
          q(s, flatTo, WING_Y - 0.1),
          q(s, flatTo, top),
          q(s, dIn, top),
          STONE[1],
          wantS,
        );
      }
    }
  }
}

/** Round tower with its paired windows, small slits and a crown of short piers. */
function drum(out, level) {
  const n = level > 0 ? 60 : 20,
    TAU = Math.PI * 2,
    stepA = TAU / n;
  const at = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  const patch = (slot, a, b, r, y0, y1, color, inside = false) =>
    quad(
      out,
      slot,
      at(a, r, y0),
      at(b, r, y0),
      at(b, r, y1),
      at(a, r, y1),
      color,
      at((a + b) / 2, inside ? -1 : 1, 0),
    );
  const low = WING_Y - 0.1,
    deg = Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const a = i * stepA,
      b = a + stepA,
      m = Math.round((i * 360) / n),
      axis = m % 90 === 0 || m % 90 === 84;
    const windowHere = level > 0 && axis;
    const parts = windowHere
      ? [
          [low, 28.75],
          [30.95, RING_Y],
        ]
      : [[low, RING_Y]];
    for (const [y0, y1] of parts) {
      patch('stone', a, b, DRUM_R, y0, y1, STONE[level > 1 ? (i * 7) % 2 : 0]);
      if (level > 2)
        for (let k = Math.ceil((y0 + 0.05) / COURSE); k * COURSE < y1 - 0.05; k++)
          if (k * COURSE > MAIN_Y - 4)
            patch('stone', a, b, DRUM_R + 0.02, k * COURSE - 0.018, k * COURSE + 0.018, JOINT);
    }
    if (windowHere) {
      patch('glass', a, b, DRUM_R - 0.22, 28.75, 30.95, GLASS[0]);
      if (level > 1)
        for (const [y, s] of [
          [28.75, 1],
          [30.95, -1],
        ])
          quad(
            out,
            'trim',
            at(a, DRUM_R, y),
            at(b, DRUM_R, y),
            at(b, DRUM_R - 0.22, y),
            at(a, DRUM_R - 0.22, y),
            CONCRETE,
            [0, s, 0],
          );
    }
    if (level > 2)
      for (const t of [0, 0.5])
        patch(
          'stone',
          a + stepA * t - 0.0013,
          a + stepA * t + 0.0013,
          DRUM_R + 0.02,
          MAIN_Y - 4,
          windowHere ? 28.75 : RING_Y,
          JOINT,
        );
    // crown: wall top, open bays, ring beam
    const crown = DRUM_R - 0.02,
      inner = DRUM_R - 0.42;
    quad(
      out,
      'trim',
      at(a, DRUM_R, RING_Y),
      at(b, DRUM_R, RING_Y),
      at(b, inner, RING_Y),
      at(a, inner, RING_Y),
      CONCRETE,
      [0, 1, 0],
    );
    patch('stone', a, b, inner, 31.9, RING_Y, STONE[3], true);
    const closed = (m >= 12 && m < 36) || (m >= 324 && m < 348);
    const beamLow = closed ? RING_Y : BEAM_LO;
    patch(closed ? 'stone' : 'trim', a, b, crown, beamLow, BEAM_HI, closed ? STONE[3] : CONCRETE);
    patch(closed ? 'stone' : 'trim', a, b, inner, beamLow, BEAM_HI, CONCRETE, true);
    for (const [y, s] of closed
      ? [[BEAM_HI, 1]]
      : [
          [BEAM_LO, -1],
          [BEAM_HI, 1],
        ])
      quad(
        out,
        'trim',
        at(a, crown, y),
        at(b, crown, y),
        at(b, inner, y),
        at(a, inner, y),
        CONCRETE,
        [0, s, 0],
      );
    if (level > 0) {
      const w = 0.13,
        long = m % 90 === 0 || m % 90 === 6 || m % 90 === 84,
        y0 = long ? 28.7 : 33.05,
        r0 = inner - 0.03,
        r1 = DRUM_R + 0.36;
      const pier = (s, r, y) => {
        const c = at(a, r, y);
        return [c[0] + Math.cos(a) * s, y, c[2] - Math.sin(a) * s];
      };
      const front = at(a, 1, 0),
        side = [Math.cos(a), 0, -Math.sin(a)];
      quad(
        out,
        'trim',
        pier(-w, r1, y0),
        pier(w, r1, y0),
        pier(w, r1, PIER_Y),
        pier(-w, r1, PIER_Y),
        CONCRETE,
        front,
      );
      for (const s of [-1, 1]) {
        quad(
          out,
          'trim',
          pier(w * s, DRUM_R - (long ? 0.24 : 0.05), y0),
          pier(w * s, r1, y0),
          pier(w * s, r1, PIER_Y),
          pier(w * s, DRUM_R - (long ? 0.24 : 0.05), PIER_Y),
          CONCRETE,
          side.map((v) => v * s),
        );
        if (level > 1)
          quad(
            out,
            'trim',
            pier(w * s, r0, RING_Y),
            pier(w * s, DRUM_R - 0.05, RING_Y),
            pier(w * s, DRUM_R - 0.05, PIER_Y),
            pier(w * s, r0, PIER_Y),
            CONCRETE,
            side.map((v) => v * s),
          );
      }
      quad(
        out,
        'trim',
        pier(-w, r0, PIER_Y),
        pier(w, r0, PIER_Y),
        pier(w, r1, PIER_Y),
        pier(-w, r1, PIER_Y),
        CONCRETE,
        [0, 1, 0],
      );
      if (level > 1) {
        quad(
          out,
          'trim',
          pier(-w, r0, RING_Y),
          pier(w, r0, RING_Y),
          pier(w, r0, PIER_Y),
          pier(-w, r0, PIER_Y),
          CONCRETE,
          front.map((v) => -v),
        );
        quad(
          out,
          'trim',
          pier(-w, DRUM_R - 0.05, y0),
          pier(w, DRUM_R - 0.05, y0),
          pier(w, r1, y0),
          pier(-w, r1, y0),
          CONCRETE,
          [0, -1, 0],
        );
      }
    }
  }
  flat(
    out,
    'roof',
    Array.from({ length: n }, (_, i) => {
      const q = at(i * stepA, DRUM_R - 0.42, 0);
      return [q[0], q[2]];
    }),
    31.9,
    DECK,
  );
  if (level > 1)
    for (let q = 0; q < 4; q++)
      for (const t of [-6, 0, 6, 42, 48])
        patch(
          'glass',
          (q * 90 + t) * deg - 0.007,
          (q * 90 + t) * deg + 0.007,
          DRUM_R + 0.03,
          21.42,
          23.05,
          DARK,
        );
  if (level > 0) {
    // lattice mast on the drum roof, drawn as a slim square post
    box(out, 'trim', [-7.2, -6.9], [31.9, 41.5], [9, 9.3], METAL);
  }
}

function build(out, level) {
  const turns = [
    ([s, d]) => [s, d],
    ([s, d]) => [d, -s],
    ([s, d]) => [-s, -d],
    ([s, d]) => [-d, s],
  ];
  // sides in turn: entrance (+z), then +x, -z and -x
  turns.forEach((turn, k) => {
    wing(out, turn, k === 0, level);
    for (const s of [-1, 1]) cornerSide(out, turn, s, k === 0, level);
    // corner between this side and the next: at [+s, d] of this side; the glazed one is at (-x, +z)
    corner(out, turn, k === 0, k === 3, k === 3, level);
  });
  entrance(out, level);
  drum(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildModel = (out) => build(out, 3);
