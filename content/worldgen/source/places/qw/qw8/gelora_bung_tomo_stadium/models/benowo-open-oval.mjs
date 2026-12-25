/** Gelora Bung Tomo: two-tier oval bowl, raised red main roof, red side roofs, 21 numbered gate fins. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const WHITE = 'palette:#ffffff';
export const surfaces = {
  shell: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.86 },
  ground: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.93 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.08, roughness: 0.6 },
  steel: { graph: 'metal_painted', slot: 'trim', metallic: 0.12, roughness: 0.58 },
  seats: { localRef: WHITE, name: 'seats', slot: 'trim', metallic: 0, roughness: 0.75 },
  field: {
    localRef: WHITE,
    name: 'turf and track',
    slot: 'foundation',
    metallic: 0,
    roughness: 0.94,
  },
};
const white = rgb('dcdfe2');
const pale = rgb('c6cacd');
const green = rgb('1f6f60');
const greenDark = rgb('1a5a50');
const greenPale = rgb('3a8a78');
const cave = rgb('2a3134');
const red = rgb('a2323c');
const roofRed = rgb('b5594f');
const roofShade = rgb('ab5249');
const under = rgb('85807e');
const lattice = rgb('9a5a54');
const bare = rgb('c9a9a0');
const post = rgb('c9ccca');
const mastTint = rgb('cfc39b');
const gold = rgb('c39a3c');
const concrete = rgb('b7b8b3');
const aisle = rgb('cfd1cd');
const seatGreen = rgb('2f8068');
const seatDeep = rgb('43665a');
const seatYellow = rgb('cfae3d');
const seatBlue = rgb('a3b4c0');
const band = rgb('8fb9c4');
const turf = rgb('5f9440');
const worn = rgb('8b8a55');
const track = rgb('a4493c');
const chalk = rgb('e6e9e0');
const screenTint = rgb('1d2733');

const sub = (a, b) => a.map((v, i) => v - b[i]);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** One flat face, turned toward the given direction. */
function face(out, slot, points, tint, toward) {
  let p = points;
  let n = normalFor(p[0], p[1], p[2]);
  if (dot(n, toward) < 0) {
    p = [...points].reverse();
    n = n.map((v) => -v);
  }
  if (p.length === 4) quad(out, slot, p, n, tint);
  else
    out.addTriangle(
      slot,
      WHITE,
      p,
      n,
      p.map((v) => [v[0] + v[2], v[1]]),
      tint,
    );
}
/** A quad whose corners may leave the plane, as two triangles. */
function bent(out, slot, [a, b, c, d], tint, toward) {
  face(out, slot, [a, b, c], tint, toward);
  face(out, slot, [a, c, d], tint, toward);
}
const both = (out, slot, points, tint, toward) => {
  const back = toward.map((v) => -v);
  face(out, slot, points, tint, toward);
  face(out, slot, points, tint, back);
};
/** Slender bar as three faces around its axis. */
function bar(out, slot, a, b, width, tint) {
  const d = sub(b, a);
  const l = Math.hypot(...d);
  const axis = d.map((v) => v / l);
  const helper = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = [
    axis[1] * helper[2] - axis[2] * helper[1],
    axis[2] * helper[0] - axis[0] * helper[2],
    axis[0] * helper[1] - axis[1] * helper[0],
  ];
  const k = Math.hypot(...u);
  const side = u.map((v) => v / k);
  const up = [
    side[1] * axis[2] - side[2] * axis[1],
    side[2] * axis[0] - side[0] * axis[2],
    side[0] * axis[1] - side[1] * axis[0],
  ];
  const ring = [
    [0, 0.6],
    [-0.52, -0.3],
    [0.52, -0.3],
  ].map(([p, q]) => side.map((v, i) => (v * p + up[i] * q) * width));
  const at = (p, r) => p.map((v, i) => v + r[i]);
  for (let i = 0; i < 3; i++) {
    const [r, s] = [ring[i], ring[(i + 1) % 3]];
    const away = r.map((v, j) => v + s[j]);
    face(out, slot, [at(a, r), at(a, s), at(b, s), at(b, r)], tint, away);
  }
}

// Plan, evened from open map data. s runs along the outer wall from the middle of the main front.
const WALL = { a: 132.3, b: 102.75, p: 2.404 };
const FRONT_ROW = { a: 93.2, b: 57.5, p: 3.2 };
const oval = ({ a, b, p }, t) => {
  const [c, s] = [Math.cos(t), Math.sin(t)];
  return [a * Math.sign(c) * Math.abs(c) ** (2 / p), b * Math.sign(s) * Math.abs(s) ** (2 / p)];
};
const STEPS = 4800;
const lengths = [0];
{
  let last = oval(WALL, Math.PI / 2);
  for (let i = 1; i <= STEPS; i++) {
    const next = oval(WALL, Math.PI / 2 - (2 * Math.PI * i) / STEPS);
    lengths.push(lengths[i - 1] + Math.hypot(next[0] - last[0], next[1] - last[1]));
    last = next;
  }
}
const ROUND = lengths[STEPS];
const HALF = ROUND / 2;
/** Place on the wall: point, outward normal, direction of running s, and the front row beside it. */
function station(s) {
  const v = ((s % ROUND) + ROUND) % ROUND;
  let [lo, hi] = [0, STEPS];
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (lengths[m] <= v) lo = m;
    else hi = m;
  }
  const t =
    Math.PI / 2 - (2 * Math.PI * (lo + (v - lengths[lo]) / (lengths[hi] - lengths[lo]))) / STEPS;
  const [x, z] = oval(WALL, t);
  const g = [
    (Math.sign(x) * Math.abs(x / WALL.a) ** (WALL.p - 1)) / WALL.a,
    (Math.sign(z) * Math.abs(z / WALL.b) ** (WALL.p - 1)) / WALL.b,
  ];
  const k = Math.hypot(...g);
  const n = [g[0] / k, g[1] / k];
  return { p: [x, z], n, d: [n[1], -n[0]], row: oval(FRONT_ROW, t), s: v };
}
const off = (q, o, y) => [q.p[0] + q.n[0] * o, y, q.p[1] + q.n[1] * o];
const bowl = (q, u, y) => {
  const [x, z] = mix(q.row, q.p, u);
  return [x, y, z];
};
/** Box in the frame of a wall station: along the wall, up, and outward. */
function block(out, slot, q, [a0, a1], [y0, y1], [o0, o1], tint, faces = 'fslrtb') {
  const at = (a, y, o) => [q.p[0] + q.d[0] * a + q.n[0] * o, y, q.p[1] + q.d[1] * a + q.n[1] * o];
  const n = [q.n[0], 0, q.n[1]];
  const d = [q.d[0], 0, q.d[1]];
  const neg = (v) => v.map((w) => -w);
  const list = {
    f: [[at(a0, y0, o1), at(a1, y0, o1), at(a1, y1, o1), at(a0, y1, o1)], n],
    b: [[at(a0, y0, o0), at(a1, y0, o0), at(a1, y1, o0), at(a0, y1, o0)], neg(n)],
    r: [[at(a1, y0, o0), at(a1, y0, o1), at(a1, y1, o1), at(a1, y1, o0)], d],
    l: [[at(a0, y0, o0), at(a0, y0, o1), at(a0, y1, o1), at(a0, y1, o0)], neg(d)],
    t: [
      [at(a0, y1, o0), at(a1, y1, o0), at(a1, y1, o1), at(a0, y1, o1)],
      [0, 1, 0],
    ],
    s: [
      [at(a0, y0, o0), at(a1, y0, o0), at(a1, y0, o1), at(a0, y0, o1)],
      [0, -1, 0],
    ],
  };
  for (const key of faces) face(out, slot, list[key][0], tint, list[key][1]);
}

const BASE = -1.2;
const RIM = 26.3;
const TOP = 27.8;
// Gate fins measured in three calibrated photographs; the back ones are spaced evenly.
const GATES = [64.1, 102.2, 139.5, 166.5, 194, 220.1, 252.7, 285.3, 318, 350.6, HALF];
const gates = [
  ...GATES.map((s, i) => [s, 21 - i]),
  ...GATES.slice(0, -1).map((s, i) => [-s, i + 1]),
];
const BLOCK = 40.4;

/** Bays of the wall between neighbouring fins, in running order, each with its cuts. */
function bays(detail) {
  const right = GATES.slice(0, -1).map((s, i) => [s, GATES[i + 1]]);
  const list = [...right, ...right.map(([a, b]) => [ROUND - b, ROUND - a]).reverse()];
  return list.map(([a, b]) => {
    const at = (f) => a + (b - a) * f;
    const long = b - a > 35;
    const cuts = !detail
      ? [0, 1]
      : detail === 1
        ? [0, 0.22, 0.78, 1]
        : long
          ? [0, 0.21, 0.5, 0.79, 1]
          : [0, 0.22, 0.78, 1];
    return cuts.map(at);
  });
}
function stops(detail) {
  const g = GATES[0];
  const front = detail ? [-42, 0, 42] : [0];
  const all = [-g, ...front, ...bays(detail).flatMap((c) => c.slice(0, -1))].map(
    (s) => (s + ROUND) % ROUND,
  );
  return [...new Set(all)].sort((a, b) => a - b);
}

const tone = (q, upper) => {
  const [x, z] = q.p;
  const end = Math.abs(x) > 60;
  if (end && Math.abs(z) < 27) return seatBlue;
  if (end && Math.abs(z) < 78) return seatYellow;
  return upper ? seatDeep : seatGreen;
};
const LOWER = { u: [0.015, 0.45], y: [2.7, 9.4] };
const UPPER = { u: [0.45, 0.94], y: [13.2, RIM] };
function stands(out, detail) {
  const ring = stops(detail).map(station);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const mid = station(a.s + ((b.s - a.s + ROUND) % ROUND) / 2);
    const inward = [-mid.n[0], 0, -mid.n[1]];
    const wall = (u, y0, y1, tint, slot = 'shell') =>
      face(
        out,
        slot,
        [bowl(a, u, y0), bowl(b, u, y0), bowl(b, u, y1), bowl(a, u, y1)],
        tint,
        inward,
      );
    const deck = (u0, u1, y0, y1, tint, slot = 'shell') =>
      bent(
        out,
        slot,
        [bowl(a, u0, y0), bowl(b, u0, y0), bowl(b, u1, y1), bowl(a, u1, y1)],
        tint,
        [0, 1, 0],
      );
    wall(0, BASE, 3.5, pale);

    for (const [tier, rows] of [
      [LOWER, [1, 1, 4][detail]],
      [UPPER, [1, 1, 5][detail]],
    ]) {
      const tint = tone(mid, tier === UPPER);
      for (let k = 0; k < rows; k++) {
        const u = (f) => tier.u[0] + ((tier.u[1] - tier.u[0]) * f) / rows;
        const y = (f) => tier.y[0] + ((tier.y[1] - tier.y[0]) * f) / rows;
        const shadeOf = (f) => tint.map((v) => v * f);
        if (rows === 1) deck(u(0), tier === UPPER ? 1 : u(1), y(0), y(1), tint, 'seats');
        else {
          wall(u(k), y(k), y(k + 1), shadeOf(k % 2 ? 0.8 : 0.9), 'seats');
          deck(u(k), u(k + 1), y(k + 1), y(k + 1), shadeOf(k % 2 ? 1 : 1.12), 'seats');
        }
      }
    }
    // gallery between the tiers and the balcony of the upper tier
    const front = LOWER.u[1] - (detail === 2 ? 0.012 : 0);
    if (detail) {
      wall(LOWER.u[1], LOWER.y[1], detail === 2 ? 14.1 : 12, cave);
      wall(front, 12, detail === 2 ? 14.1 : UPPER.y[0], band);
      if (detail === 2) deck(front, UPPER.u[0], 14.1, 14.1, concrete);
    } else wall(LOWER.u[1], LOWER.y[1], UPPER.y[0], cave);
    // walkway behind the last row and the parapet
    const back = detail === 2 ? -0.4 : -0.02;
    const [ia, ib] = [off(a, back, 0), off(b, back, 0)];
    const lift = (p, y) => [p[0], y, p[2]];
    if (detail === 2) {
      bent(
        out,
        'shell',
        [bowl(a, UPPER.u[1], RIM), bowl(b, UPPER.u[1], RIM), lift(ib, RIM), lift(ia, RIM)],
        concrete,
        [0, 1, 0],
      );
      face(
        out,
        'shell',
        [lift(ia, TOP), lift(ib, TOP), off(b, 0, TOP), off(a, 0, TOP)],
        pale,
        [0, 1, 0],
      );
    }
    face(out, 'shell', [lift(ia, RIM), lift(ib, RIM), lift(ib, TOP), lift(ia, TOP)], pale, inward);
  });
  if (!detail) return;
  // stairs between the blocks of seats and the entrances through the rows
  const count = detail === 2 ? 56 : 24;
  for (let i = 0; i < count; i++) {
    const q = station((ROUND * (i + 0.5)) / count);
    for (const tier of [LOWER, UPPER]) {
      const rows = detail === 2 ? (tier === LOWER ? 4 : 5) : 0;
      const lift = rows ? (tier.y[1] - tier.y[0]) / rows : 0.2;
      const put = (u, y, w) => {
        const p = bowl(q, u, y);
        return [p[0] + q.d[0] * w, y, p[2] + q.d[1] * w];
      };
      const [u0, u1] = [tier.u[0], tier.u[1] - (rows ? (tier.u[1] - tier.u[0]) / rows : 0)];
      const [y0, y1] = [tier.y[0] + lift + 0.06, tier.y[1] + 0.06 + (rows ? 0 : 0.2)];
      face(
        out,
        'shell',
        [put(u0, y0, -0.7), put(u0, y0, 0.7), put(u1, y1, 0.7), put(u1, y1, -0.7)],
        aisle,
        [0, 1, 0],
      );
      if (detail < 2 || i % 2) continue;
      const u = tier.u[0] + 0.12;
      const y = tier.y[0] + ((tier.y[1] - tier.y[0]) * 0.12) / (tier.u[1] - tier.u[0]);
      const h = { p: bowl(q, u, 0).filter((_, k) => k !== 1), n: q.n, d: q.d };
      block(out, 'shell', h, [-1.9, 1.9], [y - 0.5, y + 3.1], [0, 5.2], concrete, 'blrt');
      block(out, 'shell', h, [-1.2, 1.2], [y, y + 2.4], [-0.08, 0], cave, 'b');
    }
  }
}

function facade(out, detail) {
  const strip = (s0, s1, zones) => {
    const [a, b] = [station(s0), station(s1)];
    const n = [a.n[0] + b.n[0], 0, a.n[1] + b.n[1]];
    for (const [y0, y1, tint, slot = 'shell', o = 0] of zones)
      face(out, slot, [off(a, o, y0), off(b, o, y0), off(b, o, y1), off(a, o, y1)], tint, n);
  };
  const plain = [
    [BASE, 26.1, white],
    [26.1, TOP, green],
  ];
  for (const cuts of bays(detail)) {
    if (!detail) {
      const at = (f) => cuts[0] + (cuts[1] - cuts[0]) * f;
      strip(cuts[0], cuts[1], [
        [BASE, 7.5, white],
        [7.5, 18.3, greenDark],
        [18.3, TOP, green],
      ]);
      for (const [f, g] of [
        [0, 0.24],
        [0.76, 1],
      ])
        strip(at(f), at(g), [[7.5, 26.1, white, 'shell', 0.75]]);
      continue;
    }
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [s0, s1] = [cuts[i], cuts[i + 1]];
      if (i === 0 || i === cuts.length - 2) {
        strip(s0, s1, plain);
        continue;
      }
      strip(s0, s1, [
        [BASE, 0, white],
        [0, 3.1, cave],
        [3.1, 7.5, white],
        [7.5, 18.3, cave],
        [18.3, TOP, green],
      ]);
      const q = station((s0 + s1) / 2);
      const sag = Math.hypot(
        ...[0, 1].map((k) => q.p[k] - (station(s0).p[k] + station(s1).p[k]) / 2),
      );
      const w = (s1 - s0) / 2;
      if (detail === 1) {
        for (const y of [8.6, 12, 15.4])
          block(out, 'shell', q, [-w + 0.4, w - 0.4], [y, y + 2], [-sag, 0.45], greenPale, 'f');
        continue;
      }
      // three rows of staggered boxes in front of the open floors
      const columns = Math.round(w / 2);
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < columns; c++) {
          const x = -w + ((c + (r % 2 ? 0.62 : 0.3)) * 2 * w) / columns;
          const y = 7.9 + r * 3.5;
          block(
            out,
            'shell',
            q,
            [x, x + 1.7],
            [y, y + 2.6],
            [-sag, 0.8],
            (r + c) % 2 ? greenPale : green,
            'flrt',
          );
        }
      for (const y of [7.4, 10.9, 14.4, 17.9])
        block(out, 'shell', q, [-w, w], [y, y + 0.4], [-sag, 0.35], greenDark, 'ft');
      for (const x of i === 1 && cuts.length === 4 ? [-w / 3, w / 3] : [i === 1 ? w / 3 : -w / 3])
        block(out, 'shell', q, [x - 0.12, x + 0.12], [18.4, 26], [-sag, 0.12], white, 'flr');
      for (const x of [-w * 0.62, w * 0.62])
        block(out, 'shell', q, [x - 0.35, x + 0.35], [BASE, 3.1], [-sag, 0.3], white, 'flr');
    }
  }
  // between the main block and gates 1 and 21: a white wall with a dark window
  const g = GATES[0];
  for (const m of [1, -1]) {
    const cut = [36, 52, g].map((s) => (m > 0 ? s : ROUND - s));
    strip(...[cut[0], cut[1]].sort((a, b) => a - b), plain);
    strip(...[cut[1], cut[2]].sort((a, b) => a - b), [
      [BASE, 7.5, white],
      [7.5, 18.3, detail ? white : greenDark],
      [18.3, TOP, green],
    ]);
    if (!detail) continue;
    const q = station(m > 0 ? 50 : ROUND - 50);
    const f = detail === 2 ? 'flrts' : 'flrt';
    block(out, 'shell', q, [-5.6, 5.6], [3.2, 26.9], [-3, 1.5], white, f);
    block(out, 'shell', q, [-1.6, 1.6], [15.5, 25.2], [1.5, 1.56], greenDark, 'f');
    block(out, 'shell', q, [-5, 5], [0, 3], [0, 0.12], cave, 'f');
    if (detail === 2) block(out, 'shell', q, [-0.4, 0.4], [BASE, 3.2], [0, 1.4], white, 'flr');
  }
}

const DIGITS = {
  1: [0.5, 0, 0.5, 1],
  2: [0, 1, 1, 1, 1, 1, 1, 0.5, 1, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0, 0, 1, 0],
  3: [0, 1, 1, 1, 1, 1, 1, 0, 0, 0.5, 1, 0.5, 0, 0, 1, 0],
  4: [0, 1, 0, 0.45, 0, 0.45, 1, 0.45, 0.75, 1, 0.75, 0],
  5: [1, 1, 0, 1, 0, 1, 0, 0.5, 0, 0.5, 1, 0.5, 1, 0.5, 1, 0, 1, 0, 0, 0],
  6: [1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0.5, 1, 0.5, 0, 0.5],
  7: [0, 1, 1, 1, 1, 1, 0.4, 0],
  8: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0.5, 1, 0.5, 0, 1, 1, 1],
  9: [0, 0, 1, 0, 1, 0, 1, 1, 0, 0.5, 1, 0.5, 0, 1, 1, 1, 0, 0.5, 0, 1],
  0: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1],
  S: [1, 1, 0, 1, 0, 1, 0, 0.5, 0, 0.5, 1, 0.5, 1, 0.5, 1, 0, 1, 0, 0, 0],
  T: [0.5, 0, 0.5, 1, 0, 1, 1, 1],
  A: [0, 0, 0.5, 1, 0.5, 1, 1, 0, 0.2, 0.36, 0.8, 0.36],
  D: [0, 0, 0, 1, 0, 1, 1, 0.75, 1, 0.75, 1, 0.25, 1, 0.25, 0, 0],
  I: [0.5, 0, 0.5, 1],
  O: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1],
  N: [0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1],
  B: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0.5, 1, 0.5, 0, 1, 1, 1],
  U: [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1],
  G: [1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0.45, 1, 0.45, 0.55, 0.45],
  M: [0, 0, 0, 1, 0, 1, 0.5, 0.4, 0.5, 0.4, 1, 1, 1, 1, 1, 0],
};
/** Flat strokes of one word on a plane given by its middle, reading direction and normal. */
function word(out, text, middle, right, normal, size, tint, weight = 0.16) {
  const [cell, height] = size;
  [...text].forEach((letter, i) => {
    const g = DIGITS[letter] ?? [];
    for (let k = 0; k < g.length; k += 4) {
      const place = (x, y) => [(i - text.length / 2 + 0.15 + 0.7 * x) * cell, (y - 0.5) * height];
      const [a, b] = [place(g[k], g[k + 1]), place(g[k + 2], g[k + 3])];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [ex, ey] = [((b[0] - a[0]) / l) * weight * 0.5, ((b[1] - a[1]) / l) * weight * 0.5];
      const at = (x, y) => [middle[0] + right[0] * x, middle[1] + y, middle[2] + right[2] * x];
      face(
        out,
        'steel',
        [
          at(a[0] - ex + ey, a[1] - ey - ex),
          at(b[0] + ex + ey, b[1] + ey - ex),
          at(b[0] + ex - ey, b[1] + ey + ex),
          at(a[0] - ex - ey, a[1] - ey + ex),
        ],
        tint,
        normal,
      );
    }
  });
}

function fins(out, detail) {
  for (const [s, number] of gates) {
    const q = station(s);
    const [o0, top, foot] = [-0.3, 9.4, 12.1];
    const cap = 24.8;
    const high = 30.4;
    const reach = (y) => foot + ((top - foot) * (y - BASE)) / (high - BASE);
    const w = 0.8;
    const at = (a, y, o) => [q.p[0] + q.d[0] * a + q.n[0] * o, y, q.p[1] + q.d[1] * a + q.n[1] * o];
    const n = [q.n[0], 0, q.n[1]];
    const levels = detail === 2 ? [BASE, 5.3, 11.8, 18.3, cap, high] : [BASE, cap, high];
    for (let i = 0; i + 1 < levels.length; i++) {
      const [y0, y1] = [levels[i], levels[i + 1]];
      const crown = y0 === cap;
      const tint = crown ? white : i % 2 ? greenDark : green;
      const k = crown ? w + 0.12 : w;
      const e = crown ? 0.15 : 0;
      for (const m of [1, -1])
        face(
          out,
          'shell',
          [
            at(m * k, y0, o0),
            at(m * k, y0, reach(y0) + e),
            at(m * k, y1, reach(y1) + e),
            at(m * k, y1, o0),
          ],
          tint,
          [q.d[0] * m, 0, q.d[1] * m],
        );
      if (detail || !crown) {
        const y2 = detail ? y1 : high;
        face(
          out,
          'shell',
          [
            at(-k, y0, reach(y0) + e),
            at(k, y0, reach(y0) + e),
            at(k, y2, reach(y2) + e),
            at(-k, y2, reach(y2) + e),
          ],
          tint,
          n,
        );
      }
      if (crown && detail)
        face(
          out,
          'shell',
          [at(-k, y0, o0), at(k, y0, o0), at(k, y0, reach(y0) + e), at(-k, y0, reach(y0) + e)],
          tint,
          [0, -1, 0],
        );
    }
    const k = w + 0.12;
    const e = top + 0.15;
    face(
      out,
      'shell',
      [at(-k, high, o0), at(k, high, o0), at(k, high, e), at(-k, high, e)],
      white,
      [0, 1, 0],
    );
    if (detail)
      face(
        out,
        'shell',
        [at(-k, TOP, o0), at(k, TOP, o0), at(k, high, o0), at(-k, high, o0)],
        white,
        [-n[0], 0, -n[2]],
      );
    if (!detail) continue;
    // stair towers on both sides under a red slab
    for (const m of [1, -1]) {
      const span = (a, b) => (m > 0 ? [a, b] : [-b, -a]);
      const far = m > 0 ? 'fr' : 'fl';
      block(out, 'shell', q, span(w, 5.4), [5, 20.4], [0, 5.4], cave, far);
      block(
        out,
        'shell',
        q,
        span(w, 6),
        [20.4, 21.5],
        [0, 6.4],
        red,
        detail === 2 ? `${far}ts` : `${far}t`,
      );
      block(out, 'shell', q, span(w, 6), [BASE, 5.6], [0, 6.2], white, `${far}t`);
      if (detail === 2)
        for (const y of [8.8, 12.6, 16.4])
          block(out, 'shell', q, span(w, 5.46), [y, y + 0.9], [0, 5.46], red, far);
      if (detail === 2)
        word(
          out,
          String(number),
          at(m * (w + 0.18), 27.6, 5),
          [m * q.n[0] * -1, 0, m * q.n[1] * -1],
          [q.d[0] * m, 0, q.d[1] * m],
          [1.7, 2.6],
          gold,
          0.5,
        );
    }
  }
}

/** Tall white and green block of the main entrance in the middle of the front. */
function entrance(out, detail) {
  const q = { p: [0, 100], n: [0, 1], d: [1, 0] };
  const put = (x, y, z, tint, faces = 'flrt', slot = 'shell') =>
    block(out, slot, q, x, y, z, tint, faces);
  const mirror = (x) => [x, [-x[1], -x[0]]];
  if (!detail) {
    put([-BLOCK, BLOCK], [BASE, 29.9], [0, 6], white, 'fblrt');
    for (const x of mirror([31.8, 34.9])) put(x, [BASE, 35.2], [0.2, 7.6], greenDark, 'fblrt');
    put([-5.3, 5.3], [9, 36.8], [0.4, 7.8], pale, 'fblrt');
    for (const x of mirror([6, 21])) put(x, [5, 26], [6, 6.1], cave, 'f');
    return;
  }
  put([-BLOCK + 0.4, BLOCK - 0.4], [BASE, 30], [-1.5, 3.2], cave, 'flrtb');
  for (const x of mirror([34.9, BLOCK])) {
    put(x, [BASE, 30.6], [0, 6], white, 'fblrt');
    if (detail === 2)
      for (const y of [6.5, 10.8, 15, 19.2, 23.4])
        put([x[0] + 0.7, x[1] - 0.7], [y, y + 0.7], [6, 6.05], pale, 'f');
    put([x[0] + 0.7, x[1] - 0.7], [0, 5.4], [6, 6.05], cave, 'f');
  }
  for (const x of mirror([31.5, 34.9])) put(x, [BASE, 35.2], [-1, 7.6], greenDark, 'fblrts');
  const floors = [13, 17.2, 21.4, 25.6];
  for (const x of mirror([22, 31.5])) {
    for (const y of floors)
      put(x, [y - 0.4, y + 3], [3.2, 5.6], (y * 10) % 4 ? white : pale, 'fts');
    put(x, [29.2, 31.8], [2, 5.6], greenDark, 'fbts');
    put([x[0] + 1, x[1] - 4.5], [BASE, 11.6], [3.2, 4.4], greenDark, 'flrt');
  }
  for (const x of mirror([20.7, 22])) put(x, [BASE, 31.8], [2, 6.4], white, 'fblrt');
  for (const x of mirror([15, 20.7]))
    for (const y of [5, 9.2, ...floors])
      put(x, [y, y + 3.1], [3.2, 5.4], y === 9.2 ? pale : white, 'fts');
  for (const x of mirror([5.3, 20.7]))
    for (const y of [4.4, 8.6, 12.8, 17, 21.2, 25.4, 29.4])
      put(x, [y, y + 0.5], [3.2, 6.2], white, detail === 2 ? 'fts' : 'ft');
  if (detail === 2)
    for (const x of mirror([10.6, 11.4])) put(x, [BASE, 29.4], [3.2, 4], greenPale, 'flr');
  // middle tower with the name
  put([-5.3, 5.3], [9.6, 32.2], [2, 7.8], pale, 'flrsb');
  put([-5.5, 5.5], [32.2, 36.8], [2, 8], greenDark, 'fblrts');
  if (detail === 2) {
    put([-1.1, 1.1], [33.3, 35.7], [8, 8.06], gold, 'f');
    put([-0.6, 0.6], [33.8, 35.2], [8.06, 8.12], green, 'f');
    word(out, 'STADION', [0, 31, 107.86], [1, 0, 0], [0, 0, 1], [1.3, 1.3], greenDark, 0.24);
    word(out, 'BUNG TOMO', [0, 28.6, 107.86], [1, 0, 0], [0, 0, 1], [1.12, 2], greenDark, 0.3);
  }
  // canopy over the drive
  put([-11.4, 11.4], [8, 9.2], [3.2, 17], white, 'flrts');
  for (const x of [-10, -5.6, 5.6, 10])
    put([x - 0.45, x + 0.45], [BASE, 8], [15, 15.9], white, 'fblr');
}

const EAVE = 5;
const END = 145;
const EDGE = [
  [41, 64.5],
  [65.7, 58.9],
  [85.2, 50.8],
  [100.8, 41.7],
  [109.9, 35.3],
];
/** Point at a share of the length of a polyline. */
function along(line, f) {
  const d = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  let rest = f * d.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < d.length - 1 && rest > d[i]) rest -= d[i++];
  return mix(line[i], line[i + 1], Math.min(1, rest / d[i]));
}
const eaveHeight = (s) => {
  const v = Math.min(s, ROUND - s);
  return v > END
    ? 33.6 + 0.9 * Math.min(1, (v - (HALF * 1 - END)) / 70)
    : 34.5 - (0.9 * (v - 48)) / (END - 48);
};
const slab = 0.45;
/** The three low roofs as rows of pairs [eave, inner edge]. */
function wings(detail) {
  const flip = (line) => line.map(([x, z]) => [-x, z]).reverse();
  const back = EDGE.map(([x, z]) => [x, -z]).reverse();
  const side = (n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const s = 48 + ((END - 48) * i) / n;
      const [x, z] = along(EDGE, i / n);
      return { s, eave: off(station(s), EAVE, eaveHeight(s)), edge: [x, 37.7, z], q: station(s) };
    });
  const right = side([4, 7, 11][detail]);
  const left = right
    .map((k) => ({
      s: ROUND - k.s,
      eave: [-k.eave[0], k.eave[1], k.eave[2]],
      edge: [-k.edge[0], k.edge[1], k.edge[2]],
      q: station(ROUND - k.s),
    }))
    .reverse();
  const n = [8, 15, 28][detail];
  const line = [...back, [0, -66.5], ...flip(back)];
  const from = HALF - END;
  const rear = Array.from({ length: n + 1 }, (_, i) => {
    const s = from + ((ROUND - 2 * from) * i) / n;
    const [x, z] = along(line, i / n);
    return { s, eave: off(station(s), EAVE, eaveHeight(s)), edge: [x, 37.7, z], q: station(s) };
  });
  return [right, left, rear];
}
const down = (p, d) => [p[0], p[1] - d, p[2]];
function sheet(out, rows, detail) {
  for (let i = 0; i + 1 < rows.length; i++) {
    const [a, b] = [rows[i], rows[i + 1]];
    const tint = i % 2 ? roofShade : roofRed;
    bent(out, 'roof', [a.eave, b.eave, b.edge, a.edge], tint, [0, 1, 0]);
    bent(
      out,
      'roof',
      detail
        ? [a.eave, b.eave, b.edge, a.edge].map((p) => down(p, slab))
        : [down(a.eave, slab), down(b.eave, slab), b.edge, a.edge],
      under,
      [0, -1, 0],
    );
    const away = [a.eave[0] - a.edge[0], 0, a.eave[2] - a.edge[2]];
    face(out, 'roof', [down(a.eave, slab), down(b.eave, slab), b.eave, a.eave], roofShade, away);
    if (detail)
      face(
        out,
        'roof',
        [down(a.edge, slab), down(b.edge, slab), b.edge, a.edge],
        pale,
        away.map((v) => -v),
      );
  }
  for (const [e, f] of [
    [rows[0], rows[1]],
    [rows.at(-1), rows.at(-2)],
  ])
    face(out, 'roof', [down(e.eave, slab), down(e.edge, slab), e.edge, e.eave], roofShade, [
      e.eave[0] - f.eave[0],
      0,
      e.eave[2] - f.eave[2],
    ]);
}
/** Flat lattice girder between a top line and a lower line, seen from both sides. */
function girder(out, a0, a1, b0, b1, n, tint, width, toward) {
  const strip = (p, q) => {
    const d = sub(q, p);
    const l = Math.hypot(...d);
    const up = [
      (toward[1] * d[2] - toward[2] * d[1]) / l,
      (toward[2] * d[0] - toward[0] * d[2]) / l,
      (toward[0] * d[1] - toward[1] * d[0]) / l,
    ].map((v) => (v * width) / 2);
    const plus = (v, k) => v.map((w, i) => w + up[i] * k);
    both(out, 'steel', [plus(p, -1), plus(q, -1), plus(q, 1), plus(p, 1)], tint, toward);
  };
  strip(b0, b1);
  for (let i = 0; i < n; i++) {
    const at = (l0, l1, k) => mix(l0, l1, k / n);
    if (i % 2) strip(at(a0, a1, i), at(b0, b1, i + 1));
    else strip(at(b0, b1, i), at(a0, a1, i + 1));
  }
  return strip;
}
/** Concrete column that widens to its head. */
function column(out, q, y0, y1) {
  const at = (a, y, o) => [q.p[0] + q.d[0] * a + q.n[0] * o, y, q.p[1] + q.d[1] * a + q.n[1] * o];
  const ring = (w, y) => [
    at(-w, y, -1.1 - w),
    at(w, y, -1.1 - w),
    at(w, y, -1.1 + w),
    at(-w, y, -1.1 + w),
  ];
  const [low, high] = [ring(0.45, y0), ring(0.95, y1)];
  const n = [q.n[0], 0, q.n[1]];
  const d = [q.d[0], 0, q.d[1]];
  const sides = [n.map((v) => -v), d, n, d.map((v) => -v)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'shell', [low[i], low[j], high[j], high[i]], post, sides[i]);
  }
}
function mast(out, x, z, y0, y1) {
  const q = { p: [x, z], n: [0, 1], d: [1, 0] };
  block(out, 'steel', q, [-0.24, 0.24], [y0, y1], [-0.24, 0.24], mastTint, 'fblr');
}
function roofs(out, detail) {
  const [right, left, rear] = wings(detail);
  for (const rows of [right, left, rear]) sheet(out, rows, detail);
  // raised roof over the main stand, joined to the low roofs by sloping panels
  const [h0, h1, z0, z1] = [38.3, 46.3, 108.6, 64.7];
  const n = [1, 2, 6][detail];
  for (let i = 0; i < n; i++) {
    const x = (k) => -BLOCK + (2 * BLOCK * k) / n;
    const [a, b] = [x(i), x(i + 1)];
    const top = [
      [a, h0, z0],
      [b, h0, z0],
      [b, h1, z1],
      [a, h1, z1],
    ];
    face(out, 'roof', top, i % 2 ? roofShade : roofRed, [0, 1, 0]);
    face(
      out,
      'roof',
      top.map((p) => down(p, 0.6)),
      under,
      [0, -1, 0],
    );
    face(out, 'roof', [down(top[0], 0.6), down(top[1], 0.6), top[1], top[0]], roofShade, [0, 0, 1]);
    face(out, 'roof', [down(top[3], 0.6), down(top[2], 0.6), top[2], top[3]], pale, [0, 0, -1]);
  }
  for (const [m, joint] of [
    [1, right[0]],
    [-1, left.at(-1)],
  ]) {
    const [p, q] = [
      [m * BLOCK, h0, z0],
      [m * BLOCK, h1, z1],
    ];
    face(out, 'roof', [down(p, 0.6), down(q, 0.6), q, p], pale, [m, 0, 0]);
    const panel = [down(p, 0.6), down(q, 0.6), joint.edge, joint.eave];
    bent(out, 'roof', panel, rgb('9c4a43'), [m, 0.6, 0]);
    bent(
      out,
      'roof',
      panel.map((v) => [v[0], v[1] - 0.3, v[2]]),
      under,
      [-m, -0.6, 0],
    );
    face(out, 'roof', [down(p, 0.6), joint.eave, down(joint.eave, slab)], roofShade, [0, 0, 1]);
  }
  if (!detail) {
    for (const x of [-30, -10, 10, 30])
      block(
        out,
        'shell',
        { p: [x, 101.6], n: [0, 1], d: [1, 0] },
        [-1, 1],
        [RIM, 38.4],
        [-1, 1],
        post,
        'fblr',
      );
    for (const rows of [right, left, rear])
      rows.forEach((k, i) => {
        if (i % 2 === 0) block(out, 'shell', k.q, [-1, 1], [RIM, 34.2], [-2, 0], post, 'fb');
      });
    return;
  }
  // columns, cantilever girders and the zigzag along the eave
  for (const rows of [right, left, rear]) {
    rows.forEach((k, i) => {
      if (detail === 1 && i % 2) return;
      const foot = off(k.q, -1.1, 31.2);
      column(out, k.q, RIM, 31.2);
      if (detail < 2) return;
      const f = 6.1 / Math.hypot(k.eave[0] - k.edge[0], k.eave[2] - k.edge[2]);
      const low = (p, d) => down(p, slab + d);
      const toward = [k.q.d[0], 0, k.q.d[1]];
      const start = mix(k.eave, k.edge, f);
      const strip = girder(
        out,
        low(start, 0.05),
        low(k.edge, 0.05),
        foot,
        low(k.edge, 1),
        3,
        lattice,
        0.34,
        toward,
      );
      strip(foot, low(k.eave, 0.1));
      const next = rows[i + 1];
      if (!next) return;
      const m = off(station(k.s + (next.s - k.s) / 2), 1.5, 34.4);
      const n2 = [k.q.n[0], 0, k.q.n[1]];
      const d = [0, 1].map((j) => [k, next][j]);
      for (const e of d) {
        const base = off(e.q, -0.6, 31.4);
        const v = sub(m, base);
        const l = Math.hypot(...v);
        const up = [
          (n2[1] * v[2] - n2[2] * v[1]) / l,
          (n2[2] * v[0] - n2[0] * v[2]) / l,
          (n2[0] * v[1] - n2[1] * v[0]) / l,
        ].map((w) => w * 0.16);
        both(
          out,
          'steel',
          [
            base.map((w, j) => w - up[j]),
            m.map((w, j) => w - up[j]),
            m.map((w, j) => w + up[j]),
            base.map((w, j) => w + up[j]),
          ],
          lattice,
          n2,
        );
      }
    });
  }
  const main = [-39, -33, -27, -21, -15, -5, 5, 15, 21, 27, 33, 39];
  main.forEach((x, i) => {
    const q = { p: [x, 103], n: [0, 1], d: [1, 0] };
    const roof = (z) => h0 + ((h1 - h0) * (z0 - z)) / (z0 - z1) - 0.65;
    if (detail === 2 || i % 3 === 1) column(out, q, RIM, 36.2);
    if (detail === 2) {
      const strip = girder(
        out,
        [x, roof(102), 102],
        [x, roof(66), 66],
        [x, 36.2, 101.9],
        [x, roof(66) - 1.2, 66],
        5,
        lattice,
        0.36,
        [1, 0, 0],
      );
      strip([x, 36.2, 101.9], [x, h0 - 0.75, 107.8]);
      if (i) {
        const last = main[i - 1];
        const m = (last + x) / 2;
        for (const e of [last, x])
          both(
            out,
            'steel',
            [
              [e - 0.16, 36.3, 103.4],
              [e + 0.16, 36.3, 103.4],
              [m + 0.16, roof(105.6), 105.6],
              [m - 0.16, roof(105.6), 105.6],
            ],
            lattice,
            [0, 0.2, 1],
          );
      }
    }
    if (detail === 2 || i % 2) mast(out, x, 98, roof(98), 47.4);
  });
  // pairs of masts over the low roofs
  const pairs = [69, 104.5];
  for (let i = 0; i < 7; i++) pairs.push(HALF - 108 + 36 * i);
  for (const s of [...pairs, ROUND - 69, ROUND - 104.5])
    for (const d of detail === 2 ? [-4.4, 4.4] : [0]) {
      const p = off(station(s + d), -1.5, 0);
      mast(out, p[0], p[2], 34.6, 43.2);
    }
}
/** Uncovered roof girders that run on from the low roofs around both ends. */
function skeleton(out, detail) {
  if (!detail) return;
  const middle = HALF / 2;
  const list = detail === 2 ? [0.4, 10, 19.5, 29] : [0.4, 29];
  for (const turn of [0, 1])
    for (const m of [1, -1]) {
      const rows = list.map((d, i) => {
        const s0 = m > 0 ? END + d : HALF - END - d;
        const q = station(turn ? ROUND - s0 : s0);
        const f = d / 29;
        const high = 33.6 + 3.4 * (1 - 0.5 * f);
        const depth = 23 - 8 * f;
        return {
          q,
          i,
          out0: off(q, 3.4 - f, 33.4),
          top: off(q, -depth, high),
          low: off(q, -depth + 0.6, high - 1.5),
          foot: off(q, -1.1, 31.2),
        };
      });
      rows.forEach((k, i) => {
        const toward = [k.q.d[0], 0, k.q.d[1]];
        column(out, k.q, RIM, 31.2);
        const head = mix(k.out0, k.top, 0.18);
        const strip = girder(
          out,
          head,
          k.top,
          k.foot,
          k.low,
          detail === 2 ? 3 : 2,
          bare,
          0.4,
          toward,
        );
        strip(k.out0, k.top);
        strip(k.foot, k.out0);
        const next = rows[i + 1];
        if (!next) return;
        const tie = (a, b) => (detail === 2 ? bar(out, 'steel', a, b, 0.32, bare) : undefined);
        tie(k.out0, next.out0);
        tie(k.top, next.top);
        tie(k.low, next.low);
        const h = (r, f) => mix(r.out0, r.top, f);
        tie(h(k, 0.5), h(next, 0.5));
        tie(k.out0, h(next, 0.5));
        tie(h(k, 0.5), next.top);
        if (detail === 1) {
          const up = [k.out0, next.out0, next.top, k.top];
          const thin = (a, b) =>
            both(out, 'steel', [a, b, [b[0], b[1] + 0.6, b[2]], [a[0], a[1] + 0.6, a[2]]], bare, [
              k.q.n[0],
              0,
              k.q.n[1],
            ]);
          thin(up[0], up[1]);
          thin(up[3], up[2]);
        }
      });
    }
}

function field(out, detail) {
  const n = [14, 26, 56][detail];
  const ring = (a, b, p) =>
    Array.from({ length: n }, (_, i) => oval({ a, b, p }, (-2 * Math.PI * (i + 0.5)) / n));
  const at = ([x, z], y) => [x, y, z];
  // reaches one meter under the stands, so no slit stays along their front wall
  const inside = ring(FRONT_ROW.a + 1, FRONT_ROW.b + 1, FRONT_ROW.p);
  const plate = (points, y, tint, slot = 'field') => {
    const ids = earcut(points.flat());
    for (let i = 0; i < ids.length; i += 3)
      face(
        out,
        slot,
        ids.slice(i, i + 3).map((id) => at(points[id], y)),
        tint,
        [0, 1, 0],
      );
  };
  plate(inside, 0.02, worn);
  // running track: visible at both ends, laid over with turf beside the pitch
  const lane = (r, x0) => {
    const k = [4, 8, 18][detail];
    return Array.from({ length: k + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (Math.PI * i) / k;
      return [x0 + r * Math.cos(a), r * Math.sin(a)];
    });
  };
  for (const m of [1, -1]) {
    const [i, o] = [lane(36.3, 43.3), lane(46.4, 43.3)];
    for (let k = 0; k + 1 < i.length; k++)
      face(
        out,
        'field',
        [i[k], i[k + 1], o[k + 1], o[k]].map(([x, z]) => at([m * x, z], 0.08)),
        track,
        [0, 1, 0],
      );
    if (detail === 2)
      for (const r of [38.8, 41.3, 43.8]) {
        const [a, b] = [lane(r - 0.09, 43.3), lane(r + 0.09, 43.3)];
        for (let k = 0; k + 1 < a.length; k++)
          face(
            out,
            'field',
            [a[k], a[k + 1], b[k + 1], b[k]].map(([x, z]) => at([m * x, z], 0.13)),
            chalk,
            [0, 1, 0],
          );
      }
  }
  const stripes = [2, 4, 12][detail];
  for (let i = 0; i < stripes; i++) {
    const x = (k) => -55 + (110 * k) / stripes;
    face(
      out,
      'field',
      [
        [x(i), 0.17, -48.5],
        [x(i + 1), 0.17, -48.5],
        [x(i + 1), 0.17, 48.5],
        [x(i), 0.17, 48.5],
      ],
      i % 2 ? turf : turf.map((v) => v * 0.88),
      [0, 1, 0],
    );
  }
  if (!detail) return;
  const line = (x0, z0, x1, z1) =>
    face(
      out,
      'field',
      [
        [x0, 0.22, z0],
        [x1, 0.22, z0],
        [x1, 0.22, z1],
        [x0, 0.22, z1],
      ],
      chalk,
      [0, 1, 0],
    );
  const w = 0.14;
  for (const z of [-34, 34]) line(-52.5, z - w, 52.5, z + w);
  for (const x of [-52.5, 0, 52.5]) line(x - w, -34, x + w, 34);
  if (detail < 2) return;
  for (const m of [1, -1])
    for (const [d, h] of [
      [16.5, 20.16],
      [5.5, 9.16],
    ]) {
      const x = m * (52.5 - d);
      line(x - w, -h, x + w, h);
      for (const z of [-h, h]) line(Math.min(x, m * 52.5), z - w, Math.max(x, m * 52.5), z + w);
    }
  for (let i = 0; i < 20; i++) {
    const p = (k, r) => [r * Math.cos((k * Math.PI) / 10), 0.22, -r * Math.sin((k * Math.PI) / 10)];
    face(out, 'field', [p(i, 9), p(i + 1, 9), p(i + 1, 9.3), p(i, 9.3)], chalk, [0, 1, 0]);
  }
  for (const m of [1, -1])
    for (const z of [-3.66, 3.66])
      bar(out, 'steel', [m * 52.6, 0.2, z], [m * 52.6, 2.6, z], 0.18, white);
  for (const m of [1, -1])
    bar(out, 'steel', [m * 52.6, 2.6, -3.7], [m * 52.6, 2.6, 3.7], 0.18, white);
}
/** Video screen on its frame over the end opposite to the pitch's far goal. */
function screen(out, detail) {
  const q = { p: [-126, 2.5], n: [-1, 0], d: [0, 1] };
  block(out, 'steel', q, [-7.4, 7.4], [31.4, 38.4], [-1, 1], screenTint, 'fblrts');
  if (!detail) return;
  block(out, 'steel', q, [-6.8, 6.8], [32, 37.8], [-1.08, -1], rgb('3c5f86'), 'b');
  for (const a of [-5.5, 5.5])
    block(out, 'steel', q, [a - 0.35, a + 0.35], [RIM, 31.4], [-0.5, 0.5], post, 'fblr');
}
function build(out, detail) {
  field(out, detail);
  stands(out, detail);
  facade(out, detail);
  fins(out, detail);
  entrance(out, detail);
  roofs(out, detail);
  skeleton(out, detail);
  screen(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
