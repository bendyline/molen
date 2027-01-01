/**
 * Montréal's Olympic Stadium and its leaning tower as they stood in December 2026: the concrete shell of
 * 1976 on its consoles, the new steel technical ring at their tips, the new rigid centre roof raised to its
 * height in November 2026 and hung on 24 cables from the tower, and an open gap between roof and ring where
 * the glass comes in 2027.
 *
 * Frame: +Z runs south along the axis of symmetry (away from the tower), +X east, Y = 0 the esplanade at
 * 32.35 m. The plaza round the tower's foot lies 6 m lower. Shell, consoles, tower flanks and the shells over
 * the swimming centre follow the heights in survey.mjs; the tower's front face was measured in a photograph
 * with a solved camera. `detail`: 1 district, 2 street, 3 closeup; the skyline level has its own function.
 */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  GREEN,
  GREEN_T,
  LINES,
  RIB,
  RIB_T,
  WHITE,
  WHITE_T,
  WING,
  WING_IN,
  WING_OUT,
} from './survey.mjs';

export const surfaces = {
  concrete: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.9 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  panel: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28 },
};

const SHELL = rgb('eceeed'),
  RIBS = rgb('dfe1e0'),
  TOWER = rgb('e6e8e9'),
  FRONT = rgb('e4e6e8'),
  SHADE = rgb('aaacac'),
  BASE = rgb('bab8b1'),
  DARK = rgb('262b30'),
  PANE = rgb('35425a'),
  MULL = rgb('55627a'),
  BAND = rgb('20262b'),
  GREENISH = rgb('85a398'),
  RING = rgb('cfd3d3'),
  ROOF = rgb('f0f0ec'),
  EDGE = rgb('c3c8c9'),
  CABLE = rgb('6d7377'),
  SEAT = rgb('6c86a0'),
  YELLOW = rgb('d6b545'),
  FIELD = rgb('b9ae98'),
  PLANT = rgb('c9b98a');

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const table = (xs, ys, x) => {
  let i = 0;
  while (i < xs.length - 2 && x > xs[i + 1]) i++;
  const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
  return ys[i] + (ys[i + 1] - ys[i]) * t;
};
const flip = ([x, y, z]) => [-x, y, z];
/** Quad drawn on both sides of the axis; corners counterclockwise from outside on the east side. */
const pair = (out, slot, a, b, c, d, color) => {
  quad4(out, slot, a, b, c, d, color);
  quad4(out, slot, flip(d), flip(c), flip(b), flip(a), color);
};
const pairTri = (out, slot, a, b, c, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, flip(c), flip(b), flip(a), color);
};

// ---------------------------------------------------------------- the bowl

const FLOOR = -7,
  LIP = 13,
  PITCH = -12;
/** Consoles all round: east side from the tower to the south end, then the west side back. */
const ROUND = [
  ...LINES.map((_, i) => ({ i, s: 1 })),
  ...LINES.map((_, i) => ({ i: LINES.length - 1 - i, s: -1 })),
];
const at = ({ i, s }, t, y) => {
  const [x, z, X, Z] = LINES[i];
  return [s * (x + (X - x) * t), y, z + (Z - z) * t];
};
const green = (i, t) => table(GREEN_T, GREEN[i], t);
const white = (i, t) => table(WHITE_T, WHITE[i], t);
const rib = (i, t) => table(RIB_T, RIB[i], t);
/** Where the white panels end at the lip over the windows, and where a console comes to its nose. */
const lipAt = LINES.map((_, i) => {
  let t = 0.7;
  while (white(i, t) > LIP && t < 0.95) t += 0.002;
  return t;
});
const noseAt = LINES.map((_, i) => {
  let t = 0.86;
  while (rib(i, t) > 10.6 && t < 1.03) t += 0.002;
  return t;
});
const spanOf = (i) => Math.hypot(LINES[i][2] - LINES[i][0], LINES[i][3] - LINES[i][1]);

/** The wall under the lip: [metres in from the lip, height, slot, colour of the face below this station]. */
const WALL = [
  [-0.7, 13.0, 'concrete', SHELL],
  [-0.7, 12.3, 'concrete', SHADE],
  [0.3, 12.2, 'concrete', SHELL],
  [0.5, 11.1, 'glass', BAND],
  [1.9, 6.6, 'concrete', SHELL],
  [1.0, 6.5, 'concrete', SHELL],
  [1.3, 5.2, 'concrete', SHADE],
  [2.6, 5.0, 'concrete', RIBS],
  [3.7, 2.3, 'glass', DARK],
  [3.8, 1.5, 'concrete', BASE],
  [3.9, FLOOR, 'concrete', BASE],
];

function shell(out, detail) {
  const greens = detail > 2 ? 10 : detail > 1 ? 5 : 2,
    whites = detail > 2 ? 12 : detail > 1 ? 6 : 2;
  const wall =
    detail > 1 ? WALL : [WALL[0], [0.3, 11.1, 'glass', BAND], [1.6, 6.6, 'concrete', SHELL], WALL.at(-1)];
  for (let k = 0; k < ROUND.length - 1; k++) {
    const a = ROUND[k],
      b = ROUND[k + 1];
    const row = (f, slot, color, t0, t1, n, swell) => {
      // A bay is a little fuller in its middle than the straight line from console to console.
      const m = detail > 2 ? 3 : 1;
      const p = (j, u) => {
        const t = (q) => t0[q.i] + ((t1[q.i] - t0[q.i]) * j) / n;
        const A = at(a, t(a), f(a.i, t(a))),
          B = at(b, t(b), f(b.i, t(b)));
        const q = mix(A, B, u);
        q[1] += swell * 4 * u * (1 - u);
        return q;
      };
      for (let j = 0; j < n; j++)
        for (let q = 0; q < m; q++)
          quad4(out, slot, p(j + 1, (q + 1) / m), p(j, (q + 1) / m), p(j, q / m), p(j + 1, q / m), color);
    };
    const all = (v) => LINES.map(() => v);
    row(green, 'panel', GREENISH, all(-0.02), all(0.605), greens, 0.12);
    // The step from the green panels down to the concrete ones, with its white kerb.
    if (detail > 1) {
      const e = (q, t, y) => at(q, t, y);
      const g0 = [a, b].map((q) => e(q, 0.6, green(q.i, 0.6) + 0.14)),
        g1 = [a, b].map((q) => e(q, 0.622, green(q.i, 0.6) + 0.05)),
        g2 = [a, b].map((q) => e(q, 0.622, white(q.i, 0.622) - 0.1));
      quad4(out, 'concrete', g1[1], g0[1], g0[0], g1[0], SHELL);
      quad4(out, 'concrete', g2[1], g1[1], g1[0], g2[0], SHADE);
    }
    row(white, 'concrete', SHELL, all(0.615), lipAt, whites, 0.05);
    const w = (q, [m, y]) => at(q, lipAt[q.i] - m / spanOf(q.i), y);
    const lip = [a, b].map((q) => at(q, lipAt[q.i], LIP));
    quad4(out, 'concrete', w(b, wall[0]), lip[1], lip[0], w(a, wall[0]), SHELL);
    for (let j = 0; j + 1 < wall.length; j++)
      quad4(out, wall[j][2], w(b, wall[j + 1]), w(b, wall[j]), w(a, wall[j]), w(a, wall[j + 1]), wall[j][3]);
    // A few wide panes: the glass is hung without frames.
    if (detail > 2)
      for (let q = 1; q < 6; q++) {
        const p = (u, s) => {
          const v = mix(mix(w(a, wall[3]), w(b, wall[3]), u), mix(w(a, wall[4]), w(b, wall[4]), u), s);
          const n = Math.hypot(v[0], v[2] - 26);
          return [v[0] + (v[0] / n) * 0.07, v[1], v[2] + ((v[2] - 26) / n) * 0.07];
        };
        const u = q / 6,
          d = 0.005;
        quad4(out, 'glass', p(u + d, 0.97), p(u + d, 0.03), p(u - d, 0.03), p(u - d, 0.97), MULL);
      }
  }
}

function consoles(out, detail) {
  const steps = detail > 2 ? 16 : detail > 1 ? 8 : 3;
  for (const q of ROUND) {
    const { i, s } = q;
    if (i === 0 && detail < 2) continue;
    const L = spanOf(i),
      nose = noseAt[i],
      lip = lipAt[i];
    const [x, z, X, Z] = LINES[i],
      ax = (s * (X - x)) / L,
      az = (Z - z) / L;
    const P = (t, y, w) => {
      const p = at(q, t, y);
      return [p[0] - az * w, y, p[2] + ax * w];
    };
    // Top edge from the ring to the nose, then the nose back down to a narrow foot.
    const half = (t) => (t < 0.8 ? 1.5 : 1.5 - (0.75 * (t - 0.8)) / (nose - 0.8));
    const top = [];
    for (let j = 0; j <= steps; j++) {
      const t = -0.03 + ((nose + 0.03) * j) / steps;
      top.push([t, Math.max(rib(i, t), 10.6), half(t)]);
    }
    const under = (t) => (t < 0.61 ? green(i, t) : white(i, Math.min(t, lip))) - 0.7;
    for (let j = 0; j < steps; j++) {
      const [t0, y0, w0] = top[j],
        [t1, y1, w1] = top[j + 1];
      quad4(out, 'concrete', P(t0, y0, w0), P(t1, y1, w1), P(t1, y1, -w1), P(t0, y0, -w0), RIBS);
      const b0 = t0 < lip ? under(t0) : 7,
        b1 = t1 < lip ? under(t1) : 7;
      if (t1 > lip - 0.04) continue;
      quad4(out, 'concrete', P(t0, b0, w0), P(t1, b1, w1), P(t1, y1, w1), P(t0, y0, w0), RIBS);
      quad4(out, 'concrete', P(t1, b1, -w1), P(t0, b0, -w0), P(t0, y0, -w0), P(t1, y1, -w1), RIBS);
    }
    // The fin that stands out past the windows, seen from the side.
    const from = top.findIndex(([t]) => t > lip - 0.04) - 1;
    const back = Math.max(0.6, lip - 7 / L);
    const down = [
      [nose - 0.7 / L, 7.2, 0.8],
      [nose - 3.2 / L, 1.5, 1],
      [nose - 4 / L, FLOOR, 1.1],
    ].slice(detail > 1 ? 0 : 1);
    const edge = [...top.slice(from), ...down];
    for (const side of [1, -1]) {
      const ring = edge.map(([t, y, w]) => P(t, y, side * w));
      const inner = [P(back, FLOOR, side * 1.3), P(back, under(back), side * 1.3)];
      const c = P(lip - 2 / L, 6, side * 1.25);
      const loop = [...ring, ...inner];
      for (let j = 0; j < loop.length; j++) {
        const a = loop[j],
          b = loop[(j + 1) % loop.length];
        if (side > 0) tri(out, 'concrete', c, b, a, RIBS);
        else tri(out, 'concrete', c, a, b, RIBS);
      }
      if (detail > 2) {
        // The round vent in the fin's side.
        const v = Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * Math.PI * 2;
          return P(lip + (0.9 + 0.62 * Math.cos(a)) / L, 11.2 + 0.62 * Math.sin(a), side * 1.62);
        });
        fan(out, 'glass', side > 0 ? v.reverse() : v, DARK);
      }
    }
    const face = [top.at(-1), ...down];
    for (let j = 0; j + 1 < face.length; j++) {
      const [t0, y0, w0] = face[j],
        [t1, y1, w1] = face[j + 1];
      quad4(out, 'concrete', P(t1, y1, -w1), P(t0, y0, -w0), P(t0, y0, w0), P(t1, y1, w1), j ? SHADE : RIBS);
    }
  }
}

// ---------------------------------------------------------------- ring and centre roof

/** Tips of all 38 consoles: 34 that stand free and four welded to the tower's south wall. */
const TIPS = [
  ...LINES.map(([x, z], i) => [x, RIB[i][0], z]),
  ...LINES.map(([x, z], i) => [-x, RIB[i][0], z]).reverse(),
];
TIPS.push([-13, 29, -101.5], [13, 29, -101.5]);
/** The ring's plan moved `d` metres inward. */
const inwardRing = (d) =>
  TIPS.map(([x, y, z], i) => {
    const a = TIPS[(i + TIPS.length - 1) % TIPS.length],
      b = TIPS[(i + 1) % TIPS.length];
    const n = (p, q) => {
      const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
      return [-(q[2] - p[2]) / l, (q[0] - p[0]) / l];
    };
    const u = n(a, [x, y, z]),
      v = n([x, y, z], b),
      k = 1 + u[0] * v[0] + u[1] * v[1];
    return [x + ((u[0] + v[0]) * d) / k, y, z + ((u[1] + v[1]) * d) / k];
  });
const lifted = (ring, dy) => ring.map(([x, y, z]) => [x, y + dy, z]);

function technicalRing(out, detail) {
  const o = inwardRing(-0.6),
    i = inwardRing(8.6);
  const m = inwardRing(4);
  const loops = [
    [lifted(i, -0.4), SHADE],
    [lifted(o, -2.6), SHADE],
    [lifted(o, 1.0), RING],
    [lifted(m, 2.5), RING],
    [lifted(i, 3.0), RING],
    [lifted(i, -0.4), EDGE],
  ];
  for (let j = 0; j + 1 < loops.length; j++)
    for (let k = 0; k < TIPS.length; k++) {
      const n = (k + 1) % TIPS.length,
        A = loops[j][0],
        B = loops[j + 1][0];
      quad4(out, 'steel', A[n], A[k], B[k], B[n], loops[j + 1][1]);
    }
  // Behind the ring the bowl is roofed as far as the wall of the tower.
  const wall = (x) => [x, 29.2, cornerZ(29.2) + 0.2];
  const eaves = [
    [-25.4, 29.6, -95.8],
    [-13, 29.4, -101.7],
    [13, 29.4, -101.7],
    [25.4, 29.6, -95.8],
  ];
  const back = [-36, -13, 13, 36].map(wall);
  for (let k = 0; k < 3; k++)
    quad4(out, 'panel', eaves[k], eaves[k + 1], back[k + 1], back[k], GREENISH);
  if (detail > 1)
    for (let k = 0; k < TIPS.length; k++) {
      // Joints between the 38 sections.
      const line = (p, q, w) => beam(out, 'steel', p, q, w, 0.16, EDGE);
      line(loops[2][0][k], loops[3][0][k], 0.35);
      line(loops[3][0][k], loops[4][0][k], 0.35);
      if (detail > 2) line(loops[1][0][k], loops[2][0][k], 0.35);
    }
}

const ROOF_C = 6.5,
  ROOF_A = 44,
  ROOF_B = 75;
/** Height of the centre roof's edge: it follows the ring, which climbs from the tower to the south. */
const roofEdge = (z) => 41.4 + ((z - ROOF_C) / ROOF_B) * 4;
const roofPoint = (r, a, y = 0) => {
  const x = ROOF_A * r * Math.sin(a),
    z = ROOF_C + ROOF_B * r * Math.cos(a);
  return [x, roofEdge(z) + 6.6 * (1 - r * r) + y, z];
};

function centreRoof(out, detail) {
  const n = detail > 2 ? 108 : detail > 1 ? 48 : 24,
    rings = detail > 2 ? [1, 0.9, 0.76, 0.6, 0.42, 0.22] : detail > 1 ? [1, 0.82, 0.58, 0.3] : [1, 0.6];
  const p = (r, k, y) => roofPoint(r, (k / n) * Math.PI * 2, y);
  for (let k = 0; k < n; k++) {
    for (let j = 0; j + 1 < rings.length; j++)
      quad4(out, 'steel', p(rings[j], k), p(rings[j], k + 1), p(rings[j + 1], k + 1), p(rings[j + 1], k), ROOF);
    tri(out, 'steel', p(rings.at(-1), k), p(rings.at(-1), k + 1), p(0, 0), ROOF);
    // Edge: a white cap, the steel fascia set back under it, and the closed underside of the trusses.
    const e = (r, y, q) => {
      const v = p(r, q);
      return [v[0], roofEdge(v[2]) + y, v[2]];
    };
    const drop = [
      [1, 0, ROOF],
      [1, -0.8, EDGE],
      [0.985, -0.85, EDGE],
      [0.965, -3, SHADE],
      [0.5, -3.6, SHADE],
    ];
    for (let j = 0; j + 1 < drop.length; j++) {
      const [r0, y0, c] = drop[j],
        [r1, y1] = drop[j + 1];
      quad4(out, 'steel', e(r1, y1, k), e(r1, y1, k + 1), e(r0, y0, k + 1), e(r0, y0, k), c);
    }
    const c = [0, roofEdge(ROOF_C) - 3.8, ROOF_C];
    tri(out, 'steel', c, e(0.5, -3.6, k + 1), e(0.5, -3.6, k), SHADE);
  }
  if (detail > 1) {
    // Welded seams of the membrane over the main trusses: two rings and the ribs between them.
    const rr = detail > 2 ? 24 : 12;
    for (let k = 0; k < rr; k++) {
      const a = ((k + 0.5) / rr) * Math.PI * 2;
      const pts = [0.24, 0.45, 0.65, 0.83, 0.985].map((r) => roofPoint(r, a, 0.02));
      for (let j = 0; j + 1 < pts.length; j++) beam(out, 'steel', pts[j], pts[j + 1], 0.4, 0.14, EDGE);
    }
  }
}

/** Twelve lifting points a side, in two rows. */
const LUGS = [
  [11, 0.86],
  [11, 0.56],
  [11, 0.24],
  [11, -0.1],
  [11, -0.44],
  [11, -0.76],
  [29, 0.6],
  [30, 0.36],
  [31, 0.12],
  [31, -0.14],
  [30, -0.4],
  [28, -0.64],
];

function cables(out, detail) {
  if (detail < 1) return;
  const w = detail > 2 ? 0.26 : detail > 1 ? 0.34 : 0.5;
  LUGS.forEach(([x, v], k) => {
    if (detail === 1 && k % 2) return;
    const z = ROOF_C + ROOF_B * v,
      r = Math.hypot(x / ROOF_A, v),
      y = roofEdge(z) + 6.6 * (1 - r * r);
    for (const s of [1, -1]) {
      const a = [s * (1.2 + (x > 20 ? 5.5 : 0) + (k % 6) * 0.55), 132.6 - (k % 6) * 0.5, -63.6 + (k % 6) * 0.2];
      beam(out, 'steel', a, [s * x, y + 0.7, z], w, w, CABLE);
      if (detail > 1)
        abox(out, 'steel', [s * x - 0.8, y - 0.3, z - 0.8], [s * x + 0.8, y + 0.9, z + 0.8], EDGE, { bottom: false });
    }
  });
}

// ---------------------------------------------------------------- inside the bowl

/** Ovals of the inside: [half width, half length, middle, height, colour of the face up to the next one]. */
const oval = ([a, b, c, y], k, n) => {
  const t = (k / n) * Math.PI * 2;
  return [a * Math.sin(t), y, c + b * Math.cos(t)];
};
export const PIT = [79, 115, 17];

function inside(out, detail) {
  const n = detail > 2 ? 84 : detail > 1 ? 40 : 14;
  const rows = [];
  const tier = (from, to, count, color) => {
    for (let j = 0; j < count; j++) {
      const a = mix(from, to, j / count),
        b = mix(from, to, (j + 1) / count);
      rows.push([a, color], [[a[0], a[1], a[2], b[3]], color]);
    }
  };
  const many = detail > 2 ? 14 : detail > 1 ? 4 : 1;
  rows.push([[50, 84, 14, PITCH], YELLOW]);
  tier([50, 84, 14, PITCH + 3], [78, 114, 17, 0.4], many, SEAT);
  if (detail > 1) {
    rows.push([[78, 114, 17, 0.4], BASE], [[82, 118, 17, 0.4], SHADE], [[82, 118, 17, 6], BASE]);
    rows.push([[77, 113, 17, 6], BASE], [[77, 113, 17, 7], BASE]);
  } else rows.push([[80, 116, 17, 0.4], SHADE]);
  tier([77.4, 113.4, 17, 7], [104, 138, 20, 20], many, SEAT);
  if (detail > 1) rows.push([[104, 138, 20, 20], SHADE], [[104, 138, 20, 22], SHADE]);
  for (let k = 0; k < n; k++) {
    const south = Math.cos(((k + 0.5) / n) * Math.PI * 2) > 0.45;
    for (let j = 0; j + 1 < rows.length; j++) {
      const c = rows[j][1] === SEAT && south ? YELLOW : rows[j][1];
      const [a, b] = [rows[j][0], rows[j + 1][0]];
      const slot = rows[j][1] === SEAT ? 'panel' : 'concrete';
      quad4(out, slot, oval(a, k, n), oval(a, k + 1, n), oval(b, k + 1, n), oval(b, k, n), c);
    }
    tri(out, 'concrete', oval(rows[0][0], k + 1, n), oval(rows[0][0], k, n), [0, PITCH, 14], FIELD);
  }
  // The underside of the shell, from behind the upper seats to the ring.
  const low = inwardRing(7.5);
  for (let k = 0; k < LINES.length * 2 - 1; k++) {
    const q = ROUND[k],
      r = ROUND[k + 1];
    const back = (v) => at(v, 0.62, white(v.i, 0.62) - 3.6),
      tip = (j) => [low[j][0], low[j][1] - 1.2, low[j][2]];
    const m = (v) => at(v, 0.25, green(v.i, 0.25) - 3.2);
    quad4(out, 'concrete', m(q), m(r), back(r), back(q), SHADE);
    quad4(out, 'concrete', tip(k), tip(k + 1), m(r), m(q), SHADE);
  }
}

// ---------------------------------------------------------------- the tower

/** Front corner of the east flank: height, x, z (photograph with a solved camera, checked on the survey). */
const CORNER = [
  [20, 44, -116.5],
  [30, 36.5, -113.5],
  [42, 29.6, -108],
  [55, 23.2, -101.8],
  [68, 18.2, -96.6],
  [82, 14.6, -90.8],
  [95, 12.8, -85.2],
  [102, 12.3, -82],
  [108.5, 12.1, -78.2],
  [122, 13, -68.8],
  [135, 16.2, -58.4],
  [148, 19.5, -48.8],
  [158.5, 22.6, -40.5],
];
/** Edge of the spine beside the funicular's groove: height, z. */
const SPINE = [
  [1.4, -307],
  [4.5, -286],
  [7.8, -272],
  [11.5, -260],
  [14.8, -247],
  [20, -232],
  [26.2, -214],
  [31.5, -202],
  [37.8, -190],
  [43.8, -178],
  [50.9, -166],
  [60.5, -154],
  [69.9, -142],
  [79.7, -130],
  [92.7, -118],
  [105, -107],
  [114.7, -100],
  [122.4, -94],
  [133, -88],
  [145, -84.5],
  [158.5, -82],
];
const col = (T, k) => T.map((r) => r[k]);
const cornerX = (y) => table(col(CORNER, 0), col(CORNER, 1), y),
  cornerZ = (y) => table(col(CORNER, 0), col(CORNER, 2), y),
  spineZ = (y) => table(col(SPINE, 0), col(SPINE, 1), y);
const TOP = 158.5,
  RIDGE = 3.6,
  GROOVE = 2.8;
/** Where the broad flank meets the narrower band along the front corner: height, offset from the corner. */
const KNEE = [
  [20, -4.6, -10.5],
  [40, -1.8, -11],
  [60, -1, -11],
  [80, -1.3, -10],
  [100, -1.4, -8.5],
  [120, -2, -7.5],
  [140, -2.2, -7],
  [158.5, -2.7, -6.5],
];
/**
 * A point on the east flank: u = 0 at the spine, 1 at the knee, 2 at the front corner. Low down the broad
 * part is hollow.
 */
const flank = (y, u, d = 0) => {
  const c = [cornerX(y), cornerZ(y)],
    k = [c[0] + table(col(KNEE, 0), col(KNEE, 1), y), c[1] + table(col(KNEE, 0), col(KNEE, 2), y)];
  const [a, b] = u > 1 ? [k, c] : [[RIDGE, spineZ(y)], k],
    t = u > 1 ? u - 1 : u;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  const h = u < 1 && y < 40 ? 6 * Math.pow((40 - y) / 20, 1.5) * 4 * u * (1 - u) : 0;
  return [a[0] + (b[0] - a[0]) * t + n[0] * (d - h), y, a[1] + (b[1] - a[1]) * t + n[1] * (d - h)];
};
const front = (y, u, d = 0) => [cornerX(y) * u, y, cornerZ(y) + d];
/** The dark glazed sail in the flank, by height: where it starts and ends. */
const sail = (y) => [table([20, 78, 96], [0.42, 0.42, 0.64], y), 1];

/** Stations along the flank at 20 m, shared by the foot below and the first rows above. */
const CURVE = [0, 0.14, 0.28, 0.42, 0.64, 0.83, 1, 2];

/** The spreading foot below 20 m: top edge, mid height and base of the east side, north to south. */
const SKIRT = [
  [[3.6, 1.4, -307], [5, 0, -307.6], [6.6, -1.6, -308.2]],
  [[3.6, 4.5, -286], [5.2, 1.6, -286], [7.2, -2.4, -286]],
  [[3.6, 7.8, -272], [5.4, 3, -272], [7.8, -3.4, -272]],
  [[3.6, 11.5, -260], [5.7, 5, -260], [8.8, -4.6, -259]],
  [[3.6, 14.8, -247], [6.3, 6.5, -247], [9.8, -5.8, -246]],
  [[3.6, 20, -232], [7.6, 8, -234], [11.4, FLOOR, -233]],
  [flank(20, 0.14), [9.6, 8, -216], [15.5, FLOOR, -217]],
  [flank(20, 0.28), [15.6, 8, -200], [23, FLOOR, -202]],
  [flank(20, 0.42), [22.6, 8, -180], [32, FLOOR, -182]],
  [flank(20, 0.64), [30.8, 8, -160], [40.5, FLOOR, -162]],
  [flank(20, 0.83), [39.4, 8, -140], [49, FLOOR, -143]],
  [flank(20, 1), [46, 8, -129], [55, FLOOR, -132]],
  [flank(20, 2), [51.5, 8, -120.5], [60, FLOOR, -125.5]],
];

function towerBody(out, detail) {
  // Foot and skirt.
  for (let k = 0; k + 1 < SKIRT.length; k++)
    for (let j = 0; j < 2; j++)
      pair(out, 'concrete', SKIRT[k][j + 1], SKIRT[k + 1][j + 1], SKIRT[k + 1][j], SKIRT[k][j], TOWER);
  for (let k = 0; k < 5; k++) {
    const [a, b] = [SKIRT[k][0], SKIRT[k + 1][0]];
    quad4(out, 'concrete', flip(a), a, b, flip(b), TOWER);
    // Underside of the hovering end, over the entrance hall.
    const [c, d] = [SKIRT[k][2], SKIRT[k + 1][2]];
    quad4(out, 'concrete', c, flip(c), flip(d), d, SHADE);
  }
  const [t, m, b] = SKIRT[0];
  quad4(out, 'concrete', m, flip(m), flip(t), t, TOWER);
  quad4(out, 'glass', b, flip(b), flip(m), m, DARK);
  // The glazed hall under it.
  const hall = [
    [5.4, -305.5],
    [6.4, -272],
    [9, -240],
  ];
  for (let k = 0; k < 2; k++) {
    const [x0, z0] = hall[k],
      [x1, z1] = hall[k + 1];
    pair(out, 'glass', [x0, FLOOR, z0], [x1, FLOOR, z1], [x1, k ? -5.4 : -3.2, z1], [x0, k ? -3.2 : -1.5, z0], DARK);
  }
  quad4(out, 'glass', [5.4, FLOOR, -305.5], [-5.4, FLOOR, -305.5], [-5.4, -1.5, -305.5], [5.4, -1.5, -305.5], DARK);

  // Flanks above the skirt.
  const ys =
    detail > 2
      ? [20, 23, 26, 29, 32, 36, 40, 45, 50, 55, 60, 65, 70, 76, 82, 88, 92, 96, 100, 105, 110, 116, 122, 128, 134, 140, 146, 152, TOP]
      : detail > 1
        ? [20, 25, 32, 40, 50, 60, 70, 82, 96, 105, 115, 125, 135, 146, TOP]
        : [20, 40, 50, 70, 96, 115, 135, TOP];
  for (let k = 0; k + 1 < ys.length; k++) {
    const [y0, y1] = [ys[k], ys[k + 1]];
    // Low down, where the flank is hollow, every row has the skirt's own stations, so that no slit opens.
    const glazed = y1 <= 96;
    const us = (y) => {
      const f = sail(y)[0];
      if (y0 < 40) return CURVE;
      if (!glazed) return detail > 1 ? [0, 0.42, 0.7, 1, 2] : [0, 0.6, 1, 2];
      return detail > 1 ? [0, f, (f + 1) / 2, 1, 2] : [0, f, 1, 2];
    };
    const [u0, u1] = [us(y0), us(y1)];
    const first = y0 < 40 ? 3 : 1;
    for (let j = 0; j + 1 < u0.length; j++) {
      const pane = glazed && j >= first && j < u0.length - 2;
      pair(out, pane ? 'glass' : 'concrete', flank(y0, u0[j]), flank(y0, u0[j + 1]), flank(y1, u1[j + 1]), flank(y1, u1[j]), pane ? PANE : TOWER);
    }
  }
  // Floors behind the glass of the sail, and the lit frame round it.
  if (detail > 1) {
    const step = detail > 2 ? 4.2 : 8.4;
    for (let y = 24.2; y < 95; y += step) {
      const [f, g] = sail(y);
      const mid = (f + g) / 2;
      for (const [a, b] of y < 40 ? [[0.424, 0.64], [0.64, 0.83], [0.83, 0.996]] : [[f + 0.004, mid], [mid, g - 0.004]])
        pair(out, 'glass', flank(y, a, 0.09), flank(y, b, 0.09), flank(y + 0.45, b, 0.09), flank(y + 0.45, a, 0.09), MULL);
    }
  }

  // The front face, band by band.
  const face = (y0, y1, us, colors) => {
    for (let j = 0; j + 1 < us.length; j++) {
      const c = colors[j];
      if (!c) continue;
      quad4(out, c === PANE ? 'glass' : 'concrete', front(y0, us[j]), front(y0, us[j + 1]), front(y1, us[j + 1]), front(y1, us[j]), c);
    }
  };
  const cut = (a, b) => [a, ...ys.filter((y) => y > a && y < b), b];
  const span = (a, b, us, colors) => {
    const c = cut(a, b);
    for (let k = 0; k + 1 < c.length; k++) face(c[k], c[k + 1], us, colors);
  };
  const F = FRONT;
  span(20, 50, [-1, 0, 1], [F, F]);
  span(50, 95, [-1, -0.75, -0.34, 0.34, 0.75, 1], [F, PANE, F, PANE, F]);
  span(95, 109, [-1, 0, 1], [F, F]);
  span(109, 138, [-1, -0.72, 0.72, 1], [F, null, F]);
  span(138, TOP, [-1, 0, 1], [F, F]);
  // Front of the skirt, down behind the stands.
  quad4(out, 'concrete', [-51.5, 8, -120.5], [51.5, 8, -120.5], [44, 20, -116.5], [-44, 20, -116.5], F);
  quad4(out, 'concrete', [-60, FLOOR, -125.5], [60, FLOOR, -125.5], [51.5, 8, -120.5], [-51.5, 8, -120.5], F);
  if (detail > 1)
    for (let y = 54; y < 94; y += detail > 2 ? 4.2 : 8.4)
      for (const [a, b] of [[-0.745, -0.345], [0.345, 0.745]])
        quad4(out, 'glass', front(y, a, 0.1), front(y, b, 0.1), front(y + 0.45, b, 0.1), front(y + 0.45, a, 0.1), MULL);

  if (detail > 1) {
    // The joint where the concrete of 1976 ends and the head added in 1987 begins.
    quad4(out, 'concrete', front(97, -1, 0.06), front(97, 1, 0.06), front(97.4, 1, 0.06), front(97.4, -1, 0.06), SHADE);
    for (const [a, b] of [[0, 1], [1, 2]]) pair(out, 'concrete', flank(97, a, 0.06), flank(97, b, 0.06), flank(97.4, b, 0.06), flank(97.4, a, 0.06), SHADE);
  }
  niche(out, detail, cut(109, 138));

  // Windows of the observatory and the small ones low down and in the flanks.
  const slot = (y0, y1, x0, x1) => {
    const p = (x, y) => [x, y, cornerZ(y) + 0.12];
    quad4(out, 'glass', p(x0, y0), p(x1, y0), p(x1, y1), p(x0, y1), DARK);
  };
  for (const c of [-9.4, 0, 9.4]) {
    slot(153.4, 155.2, c - 3.7, c + 3.7);
    const w = 3.3,
      r = detail > 1 ? 1.1 : 0;
    const p = ([x, y]) => [c * 0.9 + x, y, cornerZ(y) + 0.12];
    const ring = r
      ? [[-w + r, 145.4], [w - r, 145.4], [w, 145.4 + r], [w, 150 - r], [w - r, 150], [-w + r, 150], [-w, 150 - r], [-w, 145.4 + r]]
      : [[-w, 145.4], [w, 145.4], [w, 150], [-w, 150]];
    fan(out, 'glass', ring.map(p), DARK);
  }
  if (detail > 1) {
    slot(26.4, 29, -27, -14);
    slot(26.4, 29, 14, 27);
    for (const [y, a, b] of [[154, 0.7, 0.99], [150.4, 0.74, 0.99], [146.8, 0.78, 0.99]])
      pair(out, 'glass', flank(y, a, 0.12), flank(y, b, 0.12), flank(y + 1.5, b, 0.12), flank(y + 1.5, a, 0.12), DARK);
  }

  spine(out, detail, ys);
  crown(out, detail);
}

/** The deep opening under the head of the tower, where the cables come out. */
function niche(out, detail, ys) {
  const depth = 11,
    U = 0.72;
  const wall = rgb('cccecf'),
    dim = rgb('8d8c87');
  const inner = (y, s) => [cornerX(y) * U * 0.86 * s, y, cornerZ(y) - depth];
  for (let k = 0; k + 1 < ys.length; k++) {
    const [a, b] = [ys[k], ys[k + 1]];
    quad4(out, 'concrete', inner(a, -1), inner(a, 1), inner(b, 1), inner(b, -1), wall);
    pair(out, 'concrete', inner(a, 1), front(a, U), front(b, U), inner(b, 1), wall);
  }
  const [lo, hi] = [ys[0], ys.at(-1)];
  quad4(out, 'concrete', front(lo, -U), front(lo, U), inner(lo, 1), inner(lo, -1), wall);
  quad4(out, 'concrete', inner(hi, -1), inner(hi, 1), front(hi, U), front(hi, -U), dim);
  if (detail < 2) return;
  // Rounded corners of the opening.
  const r = 2.6,
    steps = detail > 2 ? 4 : 2;
  for (const [y0, sy] of [[lo, 1], [hi, -1]])
    for (const s of [1, -1]) {
      const arc = Array.from({ length: steps + 1 }, (_, k) => {
        const a = (k / steps) * (Math.PI / 2),
          y = y0 + sy * r * (1 - Math.cos(a)),
          x = cornerX(y) * U - r * (1 - Math.sin(a));
        return [s * x, y, cornerZ(y)];
      });
      const c = [s * cornerX(y0) * U, y0, cornerZ(y0)];
      for (let k = 0; k < steps; k++) {
        const [p, q] = [arc[k], arc[k + 1]];
        if (s * sy > 0) tri(out, 'concrete', c, q, p, FRONT);
        else tri(out, 'concrete', c, p, q, FRONT);
      }
    }
  // The steel boxes that hold the cables.
  const box = rgb('4c5257');
  for (const s of [-1, 1])
    abox(out, 'steel', s > 0 ? [0.8, 130.4, -67.5] : [-10.4, 130.4, -67.5], s > 0 ? [10.4, 134.4, -63] : [-0.8, 134.4, -63], box);
}

/** The tower's back: the groove the funicular climbs in, its track and its cabin at the lower station. */
function spine(out, detail, ys) {
  const deep = (y) => (y > 126 ? 7 : 4.6),
    G = GROOVE;
  const start = 31.5;
  const plain = [20, start];
  quad4(out, 'concrete', [-RIDGE, 20, spineZ(20)], [-RIDGE, start, spineZ(start)], [RIDGE, start, spineZ(start)], [RIDGE, 20, spineZ(20)], TOWER);
  const levels = [start, ...ys.filter((y) => y > start + 1 && y < 152), 152];
  const sill = [G, start, spineZ(start) + deep(start)];
  quad4(out, 'concrete', flip(sill), sill, [G, start, spineZ(start)], [-G, start, spineZ(start)], TOWER);
  for (let k = 0; k + 1 < levels.length; k++) {
    const [a, b] = [levels[k], levels[k + 1]];
    const za = spineZ(a),
      zb = spineZ(b);
    pair(out, 'concrete', [G, a, za], [RIDGE, a, za], [RIDGE, b, zb], [G, b, zb], TOWER);
    const da = za + deep(a),
      db = zb + deep(b);
    pair(out, 'concrete', [G, a, da], [G, a, za], [G, b, zb], [G, b, db], a > 124 ? SHADE : TOWER);
    const dark = a > 124;
    quad4(out, dark ? 'glass' : 'concrete', [G, a, da], [G, b, db], [-G, b, db], [-G, a, da], dark ? DARK : SHADE);
    if (detail > 1 && !dark)
      for (const s of [-1, 1]) beam(out, 'steel', [s * 1.3, a, da - 0.25], [s * 1.3, b, db - 0.25], 0.45, 0.4, CABLE);
  }
  quad4(out, 'concrete', [-RIDGE, 152, spineZ(152)], [-RIDGE, TOP, -82], [RIDGE, TOP, -82], [RIDGE, 152, spineZ(152)], TOWER);
  quad4(out, 'concrete', [G, 152, spineZ(152) + 7], [-G, 152, spineZ(152) + 7], [-G, 152, spineZ(152)], [G, 152, spineZ(152)], SHADE);
  if (detail > 1) {
    const z = spineZ(36);
    abox(out, 'steel', [-2.4, 33.4, z - 2.2], [2.4, 39, z + 4.4], ROOF);
    abox(out, 'glass', [-2.5, 35.3, z - 2.32], [2.5, 37.7, z + 3], DARK);
  }
  void plain;
}

/** Roof of the tower: parapet, plant and masts. */
function crown(out, detail) {
  const c = [cornerX(TOP), cornerZ(TOP)];
  const plan = [
    [-RIDGE, -82],
    [-c[0], c[1]],
    [c[0], c[1]],
    [RIDGE, -82],
  ];
  fan(out, 'concrete', plan.map(([x, z]) => [x, TOP, z]), SHADE);
  if (detail < 2) {
    abox(out, 'steel', [-7, TOP - 0.2, -72], [7, TOP + 3.2, -58], PLANT, { bottom: false });
    return;
  }
  for (let k = 0; k < 3; k++) {
    const a = plan[k],
      b = plan[k + 1];
    beam(out, 'concrete', [a[0] * 0.99, TOP + 0.45, a[1]], [b[0] * 0.99, TOP + 0.45, b[1]], 0.4, 1.1, TOWER);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (detail > 2)
      for (let q = 1; q < l / 3.4; q++) {
        const p = mix(a, b, (q * 3.4) / l);
        beam(out, 'steel', [p[0], TOP + 0.9, p[1]], [p[0] * 1.03, TOP + 2.2, p[1] + 0.4], 0.16, 0.16, EDGE);
        abox(out, 'steel', [p[0] * 1.03 - 0.3, TOP + 2.1, p[1] + 0.1], [p[0] * 1.03 + 0.3, TOP + 2.6, p[1] + 0.7], ROOF);
      }
  }
  abox(out, 'steel', [-3.5, TOP - 0.2, -81.5], [3.5, TOP + 3.6, -76], ROOF, { bottom: false });
  abox(out, 'steel', [-8, TOP - 0.2, -72], [7, TOP + 2.6, -60], PLANT, { bottom: false });
  abox(out, 'steel', [-5, TOP + 2.5, -69], [5, TOP + 3.9, -62], rgb('b9a77a'), { bottom: false });
  for (const [x, z, h] of [[-3, -80, 12], [3.2, -78.5, 9], [-4, -74.4, 7]])
    beam(out, 'steel', [x, TOP, z], [x, TOP + h, z], 0.3, 0.3, CABLE);
}

// ---------------------------------------------------------------- the shells over the swimming centre

function wings(out, detail) {
  const pick = (n, step) => Array.from({ length: Math.floor((n - 1) / step) + 1 }, (_, i) => i * step);
  const I = pick(WING.length, detail > 2 ? 1 : detail > 1 ? 2 : 8),
    J = pick(9, detail > 2 ? 1 : detail > 1 ? 2 : 4);
  const p = (i, j) => {
    const w = j / 8,
      a = WING_IN[i],
      b = WING_OUT[i];
    return [a[0] + (b[0] - a[0]) * w, WING[i][j] + (j === 0 ? 0.6 : 0), a[1] + (b[1] - a[1]) * w];
  };
  for (let a = 0; a + 1 < I.length; a++)
    for (let b = 0; b + 1 < J.length; b++)
      pair(out, 'concrete', p(I[a], J[b]), p(I[a], J[b + 1]), p(I[a + 1], J[b + 1]), p(I[a + 1], J[b]), SHELL);
  // Edge beam, its soffit and the glass wall set back under it.
  const mid = [40, -186];
  const inset = (i, m, y) => {
    const q = WING_OUT[i],
      l = Math.hypot(mid[0] - q[0], mid[1] - q[1]);
    return [q[0] + ((mid[0] - q[0]) * m) / l, y, q[1] + ((mid[1] - q[1]) * m) / l];
  };
  for (let a = 0; a + 1 < I.length; a++) {
    const i = I[a],
      k = I[a + 1];
    const y = (v) => WING[v][8],
      lo = (v) => Math.max(y(v) - 2, FLOOR + 0.2);
    const e = (v, m, h) => inset(v, m, h);
    pair(out, 'concrete', e(i, -0.5, lo(i)), e(k, -0.5, lo(k)), e(k, 0, y(k)), e(i, 0, y(i)), SHELL);
    pair(out, 'concrete', e(i, 7, lo(i) + 0.3), e(k, 7, lo(k) + 0.3), e(k, -0.5, lo(k)), e(i, -0.5, lo(i)), SHADE);
    pair(out, 'glass', e(i, 6.8, FLOOR), e(k, 6.8, FLOOR), e(k, 6.8, lo(k) + 0.6), e(i, 6.8, lo(i) + 0.6), DARK);
  }
  if (detail < 2) return;
  // The row of lens-shaped skylights along the tower.
  const n = detail > 2 ? 17 : 9;
  const surf = (z, w, d) => {
    let i = 0;
    while (i < WING.length - 2 && WING_IN[i + 1][1] + (WING_OUT[i + 1][1] - WING_IN[i + 1][1]) * w < z) i++;
    const zi = (q) => WING_IN[q][1] + (WING_OUT[q][1] - WING_IN[q][1]) * w;
    const t = Math.max(0, Math.min(1, (z - zi(i)) / (zi(i + 1) - zi(i))));
    const v = (q) => {
      const j = Math.min(7, Math.floor(w * 8)),
        f = w * 8 - j;
      return [
        WING_IN[q][0] + (WING_OUT[q][0] - WING_IN[q][0]) * w,
        WING[q][j] + (WING[q][j + 1] - WING[q][j]) * f + d,
        zi(q),
      ];
    };
    return mix(v(i), v(i + 1), t);
  };
  for (let k = 0; k < n; k++) {
    const z = -226 + (74 * k) / (n - 1),
      half = (74 / (n - 1)) * 0.4,
      grow = Math.sin((Math.PI * (k + 1.2)) / (n + 1.4));
    const w0 = 0.09,
      w1 = 0.14 + 0.2 * grow;
    const m = (w0 + w1) / 2;
    const L = [
      surf(z, w0, 0.35),
      surf(z - half, m, 0.35),
      surf(z, w1, 0.35),
      surf(z + half, m, 0.35),
    ];
    tri(out, 'glass', L[0], L[3], L[2], PANE);
    tri(out, 'glass', L[0], L[2], L[1], PANE);
    tri(out, 'glass', flip(L[2]), flip(L[3]), flip(L[0]), PANE);
    tri(out, 'glass', flip(L[1]), flip(L[2]), flip(L[0]), PANE);
  }
}

// ---------------------------------------------------------------- levels

function skyline(out) {
  const pick = [0, 2, 4, 6, 8, 10, 12, 14, 16];
  const round = [...pick.map((i) => ({ i, s: 1 })), ...pick.map((i) => ({ i, s: -1 })).reverse()];
  const steps = [
    [(i) => lipAt[i] - 0.05, () => FLOOR, BASE, 'concrete'],
    [(i) => lipAt[i] - 0.02, () => 6, BAND, 'glass'],
    [(i) => lipAt[i], () => LIP, SHELL, 'concrete'],
    [() => 0.62, (i) => white(i, 0.62), GREENISH, 'panel'],
    [() => 0.3, (i) => green(i, 0.3), GREENISH, 'panel'],
    [() => 0, (i) => rib(i, 0) + 1, RING, 'steel'],
    [() => -0.14, (i) => rib(i, 0) + 2.6, RING, 'steel'],
  ];
  for (let k = 0; k + 1 < round.length; k++) {
    const a = round[k],
      b = round[k + 1];
    for (let j = 0; j + 1 < steps.length; j++) {
      const p = (q, m) => at(q, steps[m][0](q.i), steps[m][1](q.i));
      quad4(out, steps[j][3], p(b, j), p(b, j + 1), p(a, j + 1), p(a, j), steps[j][2]);
    }
  }
  const n = 18;
  for (let k = 0; k < n; k++) {
    const p = (r, q, y) => roofPoint(r, (q / n) * Math.PI * 2, y);
    quad4(out, 'steel', p(1, k, -3), p(1, k + 1, -3), p(1, k + 1), p(1, k), EDGE);
    tri(out, 'steel', p(1, k), p(1, k + 1), p(0, 0), ROOF);
    // Something dark under the gap: the bowl.
    const o = (r, y) => oval([92 * r, 126 * r, 18, y], k, n),
      o1 = (r, y) => oval([92 * r, 126 * r, 18, y], k + 1, n);
    tri(out, 'concrete', o1(1, 14), o(1, 14), [0, -4, 14], SHADE);
  }
  const coarse = [0, 3, 5, 8, 11, 12];
  for (let k = 0; k + 1 < coarse.length; k++) {
    const [a, b] = [SKIRT[coarse[k]], SKIRT[coarse[k + 1]]];
    pair(out, 'concrete', a[2], b[2], b[0], a[0], TOWER);
    if (k < 2) quad4(out, 'concrete', flip(a[0]), a[0], b[0], flip(b[0]), TOWER);
  }
  quad4(out, 'concrete', SKIRT[0][2], flip(SKIRT[0][2]), flip(SKIRT[0][0]), SKIRT[0][0], SHADE);
  const ys = [20, 50, 95, 109, 122, 138, TOP];
  for (let k = 0; k + 1 < ys.length; k++) {
    const [y0, y1] = [ys[k], ys[k + 1]];
    if (y1 <= 95) {
      const [f0, g0] = sail(y0),
        [f1, g1] = sail(y1);
      const u0 = [0, f0, 1, 2],
        u1 = [0, f1, 1, 2];
      void g0;
      void g1;
      for (let j = 0; j < 3; j++)
        pair(out, j === 1 ? 'glass' : 'concrete', flank(y0, u0[j]), flank(y0, u0[j + 1]), flank(y1, u1[j + 1]), flank(y1, u1[j]), j === 1 ? PANE : TOWER);
    } else pair(out, 'concrete', flank(y0, 0), flank(y0, 2), flank(y1, 2), flank(y1, 0), TOWER);
    quad4(out, 'concrete', [-RIDGE, y0, spineZ(y0)], [-RIDGE, y1, spineZ(y1)], [RIDGE, y1, spineZ(y1)], [RIDGE, y0, spineZ(y0)], TOWER);
    const us = y0 === 50 ? [-1, -0.75, -0.34, 0.34, 0.75, 1] : y0 === 109 || y0 === 122 ? [-1, -0.72, 0.72, 1] : [-1, 1];
    for (let j = 0; j + 1 < us.length; j++) {
      const dark = us.length === 6 ? j === 1 || j === 3 : us.length === 4 && j === 1;
      quad4(out, dark ? 'glass' : 'concrete', front(y0, us[j]), front(y0, us[j + 1]), front(y1, us[j + 1]), front(y1, us[j]), dark ? (us.length === 4 ? DARK : PANE) : FRONT);
    }
  }
  quad4(out, 'concrete', [-60, FLOOR, -125.5], [60, FLOOR, -125.5], [44, 20, -116.5], [-44, 20, -116.5], FRONT);
  const c = [cornerX(TOP), cornerZ(TOP)];
  fan(out, 'concrete', [[-RIDGE, TOP, -82], [-c[0], TOP, c[1]], [c[0], TOP, c[1]], [RIDGE, TOP, -82]], SHADE);
  // Swimming centre: each shell in a few faces.
  const I = [0, 8, 14, 20, 26, 32];
  for (let a = 0; a + 1 < I.length; a++) {
    const p = (i, j) => {
      const w = j / 8;
      return [WING_IN[i][0] + (WING_OUT[i][0] - WING_IN[i][0]) * w, WING[i][j], WING_IN[i][1] + (WING_OUT[i][1] - WING_IN[i][1]) * w];
    };
    pair(out, 'concrete', p(I[a], 0), p(I[a], 8), p(I[a + 1], 8), p(I[a + 1], 0), SHELL);
    const g = (i) => [WING_OUT[i][0], FLOOR, WING_OUT[i][1]];
    pair(out, 'glass', g(I[a]), g(I[a + 1]), p(I[a + 1], 8), p(I[a], 8), DARK);
  }
}

function build(out, detail) {
  shell(out, detail);
  consoles(out, detail);
  technicalRing(out, detail);
  centreRoof(out, detail);
  inside(out, detail);
  towerBody(out, detail);
  wings(out, detail);
  cables(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles, bowl: true, grade: FLOOR }), {
    over: ['concrete', 'steel', 'panel', 'glass'],
  });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
void loft;
