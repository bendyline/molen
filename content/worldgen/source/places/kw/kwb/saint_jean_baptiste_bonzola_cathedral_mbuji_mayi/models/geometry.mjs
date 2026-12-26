/**
 * Bonzola Cathedral in Mbuji-Mayi, metres, +Z out of the entrance front. The front, the tower, the
 * turret and the right-hand side follow one photograph whose camera was fitted; heights count from
 * the ground at the corner of the porch block. The rear follows the mapped outline only.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'brick', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'brick', roughness: 0.92 },
  coping: { slot: 'trim', graph: 'concrete_plain', roughness: 0.8 },
  steps: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.8, metallic: 0.08 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.9 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const brick = rgb('86674f'),
  shade = rgb('6d5241'),
  course = rgb('775a45'),
  yellow = rgb('d09a3e'),
  cream = rgb('dcb872'),
  stone = rgb('a5866a'),
  tread = rgb('94714f'),
  sheet = rgb('57504a'),
  eaves = rgb('3f3934'),
  night = rgb('231f1d'),
  wood = rgb('3d2c22'),
  glass = rgb('343b3f'),
  iron = rgb('38332f');

const O = 24; // the front of the porch block stands at z = O
const FOOT = -4;
const N = 4.37, // half the nave
  A = 7.57, // outer face of the aisles
  GZ = -3.35, // plane of the gable
  EAVE = 10.7,
  RIDGE = 13.1,
  // The sheets lie a little above the wall tops, or the two flicker where they touch.
  LIFT = 0.04;
const T0 = -33.3,
  T1 = -45.1,
  END = -55.3,
  TX = 12.55;
const PIERS = [-11.35, -17.35, -23.3, -29.25];
const HALF = 2.66,
  DEEP = 2.85,
  TOWER = [-6.54, -2.4];

/** A face turned toward `want`, whatever the order of its corners. */
function to(out, slot, p, want, color) {
  const u = p[1].map((v, i) => v - p[0][i]),
    v = p[2].map((w, i) => w - p[0][i]);
  const n =
    want[0] * (u[1] * v[2] - u[2] * v[1]) +
    want[1] * (u[2] * v[0] - u[0] * v[2]) +
    want[2] * (u[0] * v[1] - u[1] * v[0]);
  const q = n < 0 ? p.slice().reverse() : p;
  if (q.length === 3) tri(out, slot, ...q, color);
  else quad4(out, slot, ...q, color);
}

/** Wall u0..u1, y0..y1 with rectangular openings { a, b, y, t } side by side, reveals and a back face. */
function holes(out, F, u0, u1, y0, y1, d, list, color, o = {}) {
  const { reveal = 0.25, pane = { slot: 'window', color: glass }, slot = 'wall', side = shade } = o;
  const rect = (a, b, c, e, depth = d, s = slot, tone = color) => {
    if (b - a > 1e-3 && e - c > 1e-3)
      quad4(out, s, F.P(a, c, depth), F.P(b, c, depth), F.P(b, e, depth), F.P(a, e, depth), tone);
  };
  // Wall between two openings, with corners at the height of theirs so that no light shows at the joint.
  const strip = (a, b, left, right) => {
    if (b - a < 1e-3) return;
    const heights = (w) => [y0, ...(w ? [w.y, w.t].filter((y) => y > y0 + 1e-3 && y < y1 - 1e-3) : []), y1];
    const [l, r] = [heights(left), heights(right)];
    for (let i = 0, j = 0; i + 1 < l.length || j + 1 < r.length; ) {
      const [p, q] = [F.P(a, l[i], d), F.P(b, r[j], d)];
      if (j + 1 < r.length && (i + 1 >= l.length || r[j + 1] <= l[i + 1])) tri(out, slot, p, q, F.P(b, r[++j], d), color);
      else tri(out, slot, p, q, F.P(a, l[++i], d), color);
    }
  };
  const [ax, az] = F.along;
  let at = u0,
    before;
  for (const w of list.slice().sort((p, q) => p.a - q.a)) {
    const { a, b, y, t } = w;
    strip(at, a, before, w);
    before = w;
    rect(a, b, y0, y);
    rect(a, b, t, y1);
    const inside = (p, q, want) =>
      to(out, slot, [F.P(...p, d), F.P(...q, d), F.P(...q, d - reveal), F.P(...p, d - reveal)], want, side);
    inside([a, y], [a, t], [ax, 0, az]);
    inside([b, y], [b, t], [-ax, 0, -az]);
    inside([a, y], [b, y], [0, 1, 0]);
    inside([a, t], [b, t], [0, -1, 0]);
    rect(a, b, y, t, d - reveal, pane.slot, pane.color);
    at = b;
  }
  strip(at, u1, before);
}

function make(out, level) {
  const near = level > 1;
  const box = (slot, x0, y0, z0, x1, y1, z1, color, more) =>
    abox(
      out,
      slot,
      [Math.min(x0, x1), y0, Math.min(z0, z1) + O],
      [Math.max(x0, x1), y1, Math.max(z0, z1) + O],
      color,
      { bottom: false, ...more },
    );
  const front = (z) => facade([0, z + O], [1, 0]);
  /** Side wall facing s: u = -s z. */
  const flank = (s, x) => facade([s * x, O], [0, -s]);
  const span = (s, za, zb) => [-s * za, -s * zb].sort((p, q) => p - q);
  const plain = (F, u0, u1, y0, y1, d, color, slot = 'wall') =>
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  /** Wall with openings: cut near by, drawn as dark panes farther away. */
  const wall = (F, u0, u1, y0, y1, d, list, color, o = {}) => {
    if (near) return holes(out, F, u0, u1, y0, y1, d, list, color, o);
    plain(F, u0, u1, y0, y1, d, color, o.slot);
    const p = o.pane ?? { slot: 'window', color: glass };
    for (const w of list) plain(F, w.a, w.b, w.y, w.t, d + 0.04, p.color, p.slot);
  };
  /** Convex outline in x and y (x counted outward on side s), drawn from z0 to z1. */
  const slab = (slot, s, poly, z0, z1, color, skip = []) => {
    const [za, zb] = [Math.max(z0, z1) + O, Math.min(z0, z1) + O];
    const mx = poly.reduce((v, p) => v + p[0], 0) / poly.length,
      my = poly.reduce((v, p) => v + p[1], 0) / poly.length;
    for (const [z, n] of [[za, 1], [zb, -1]])
      for (let i = 1; i + 1 < poly.length; i++)
        to(out, slot, [poly[0], poly[i], poly[i + 1]].map(([x, y]) => [s * x, y, z]), [0, 0, n], color);
    poly.forEach((p, i) => {
      if (skip.includes(i)) return;
      const q = poly[(i + 1) % poly.length];
      let n = [q[1] - p[1], p[0] - q[0]];
      if (n[0] * ((p[0] + q[0]) / 2 - mx) + n[1] * ((p[1] + q[1]) / 2 - my) < 0) n = n.map((v) => -v);
      to(out, slot, [[s * p[0], p[1], za], [s * q[0], q[1], za], [s * q[0], q[1], zb], [s * p[0], p[1], zb]], [s * n[0], n[1], 0], color);
    });
  };

  // Steps in flat curves around the portal: five up to the door, a landing, two more to the ground.
  const curves = [
    [0.85, -2.5, 4.9, 1.7],
    [0.72, -2, 6.3, 2.1],
    [0.59, -1.6, 6.8, 2.45],
    [0.46, -1.3, 7, 2.85],
    [0.33, -0.8, 9, 6],
    [0.165, -0.8, 9.2, 6.35],
  ];
  for (const [y, x, a, b] of near ? curves : level ? [curves[0], curves[2], curves[4]] : [curves[0], curves[4]]) {
    const n = near ? 16 : level ? 10 : 6;
    const edge = Array.from({ length: n + 1 }, (_, i) => {
      const q = (i * Math.PI) / n;
      return [x - a * Math.cos(q), O + b * Math.sin(q)];
    });
    for (let i = 0; i < n; i++) {
      const [p, q] = [edge[i], edge[i + 1]];
      tri(out, 'steps', [x, y, O], [p[0], y, p[1]], [q[0], y, q[1]], tread);
      quad4(out, 'steps', [p[0], FOOT, p[1]], [q[0], FOOT, q[1]], [q[0], y, q[1]], [p[0], y, p[1]], tread);
    }
    to(out, 'steps', [[x - a, FOOT, O], [x + a, FOOT, O], [x + a, y, O], [x - a, y, O]], [0, 0, -1], tread);
  }

  // Porch block at the right-hand corner: openings on both free sides, a band and a stepped parapet.
  const C = { x0: 1.8, x1: 7.86, z: -6.33, top: 4.65 };
  const F = front(0),
    R = flank(1, C.x1);
  const three = (sum, sign) =>
    [[1.21, 1.92], [2.34, 3.19], [3.6, 4.32]].map(([p, q]) => {
      const [a, b] = [sum + sign * p, sum + sign * q].sort((v, w) => v - w);
      return { a, b, y: 3.42, t: 4.35 };
    });
  const open = { reveal: 0.45, pane: { slot: 'dark', color: night } };
  box('base', C.x0, FOOT, -0.02, C.x1 - 0.02, 0.05, C.z, shade);
  wall(F, C.x0, C.x1, 0, C.top, 0, three(C.x1, -1), course, open);
  wall(R, 0, -C.z, 0, C.top, 0, three(0, 1), course, open);
  to(out, 'wall', [[C.x0, 0, O], [C.x0, C.top, O], [C.x0, C.top, O + GZ], [C.x0, 0, O + GZ]], [-1, 0, 0], shade);
  to(out, 'wall', [[A, 0, O + C.z], [C.x1, 0, O + C.z], [C.x1, C.top, O + C.z], [A, C.top, O + C.z]], [0, 0, -1], shade);
  box('coping', C.x0 - 0.05, C.top, 0.16, C.x1 + 0.16, C.top + 0.2, C.z - 0.1, yellow, { bottom: true });
  box('wall', 6.35, C.top + 0.2, -0.03, C.x1 - 0.03, 5.78, -1.5, course);
  box('wall', 2.75, C.top + 0.2, -0.1, 4.3, 5.62, -0.6, course);
  box('wall', C.x1 - 0.6, C.top + 0.2, -3.5, C.x1 - 0.1, 5.62, -5, course);
  box('wall', 4.25, C.top + 0.2, 0.05, 6.1, 6.25, -0.9, brick);
  box('wall', C.x1 - 0.9, C.top + 0.2, -1.75, C.x1 + 0.05, 6.25, -3.6, brick);
  if (level) {
    box('coping', 6.3, 5.78, 0.03, C.x1 + 0.03, 5.92, -1.56, yellow);
    box('coping', 2.7, 5.62, -0.04, 4.25, 5.76, -0.66, yellow);
    box('coping', C.x1 - 0.66, 5.62, -3.6, C.x1 - 0.04, 5.76, -5.06, yellow);
    // Sill, two ribs below it and the courses of upright bricks.
    for (const [G, u0, u1] of [[F, 3.1, 6.8], [R, 1.06, 4.76]]) {
      fbox(out, 'coping', G, u0, u1, 3.2, 3.4, 0, 0.14, yellow, { bottom: true });
      if (near)
        for (const k of [1.2, 2.45]) fbox(out, 'trim', G, u0 + k - 0.12, u0 + k + 0.12, 2.45, 3.2, 0, 0.1, brick);
    }
    fbox(out, 'trim', F, C.x0, C.x1 + 0.05, 1.98, 2.4, 0, 0.05, brick);
    fbox(out, 'trim', R, -0.05, -C.z, 1.98, 2.4, 0, 0.05, brick);
  }
  if (near) {
    box('coping', C.x1 - 0.7, 5.92, 0.04, C.x1 + 0.04, 6.04, -0.75, yellow);
    for (const [G, u] of [[F, 6.95], [F, 3], [R, 0.92], [R, 4.9]])
      plain(G, u - 0.06, u + 0.06, 3.7, C.top, 0.03, night, 'dark');
  }

  box('steps', -3.9, FOOT, -0.01, C.x0 + 0.02, 0.848, -2.4, tread);

  // Portal: a yellow vault over nested brick arches, between the tower and the porch block.
  const PZ = -0.39;
  const inner = [[2.2, 0.85], [2.22, 3], [1.96, 3.88], [1.49, 4.73], [0.85, 5.3], [0, 5.64]];
  const outer = [[3.88, 0.85], [3.88, 4.5], [2.62, 4.55], [1.9, 5.42], [0.95, 6.12], [0, 6.4]];
  const fine = level ? [0, 1, 2, 3, 4, 5] : [0, 1, 3, 5];
  const ring = (z, P, Q, color, slot = 'wall') => {
    for (const s of [-1, 1])
      for (let i = 1; i < fine.length; i++) {
        const [a, b] = [fine[i - 1], fine[i]];
        to(out, slot, [P[a], P[b], Q[b], Q[a]].map(([x, y]) => [s * x, y, O + z]), [0, 0, 1], color);
      }
  };
  /** Faces between two depths along a profile; up > 0 looks outward, otherwise into the opening. */
  const sleeve = (P, z0, z1, up, color, slot, from = 1) => {
    for (const s of [-1, 1])
      for (let i = from; i < fine.length; i++) {
        const [p, q] = [P[fine[i - 1]], P[fine[i]]];
        const n = [s * (q[1] - p[1]) * up, (p[0] - q[0]) * up, 0];
        to(out, slot, [[s * p[0], p[1], O + z0], [s * q[0], q[1], O + z0], [s * q[0], q[1], O + z1], [s * p[0], p[1], O + z1]], n, color);
      }
  };
  const order = (k) => inner.map(([x, y], i) => [(x * (2.2 - 0.27 * k)) / 2.2, i ? y - 0.27 * k * (0.4 + 0.12 * i) : y]);
  ring(PZ, inner, outer, brick);
  const orders = near ? 3 : level ? 1 : 0;
  let z = PZ;
  for (let k = 0; k < orders; k++) {
    sleeve(order(k), z, z - 0.32, -1, shade, 'wall');
    z -= 0.32;
    ring(z, order(k + 1), order(k), k % 2 ? course : brick);
  }
  const last = order(orders),
    deep = level ? z - 0.7 : PZ + 0.02;
  if (level) sleeve(last, z, deep, -1, shade, 'wall');
  for (const s of [-1, 1])
    for (let i = 1; i < fine.length; i++) {
      const [p, q] = [last[fine[i - 1]], last[fine[i]]];
      to(out, 'dark', [[0, p[1], O + deep], [s * p[0], p[1], O + deep], [s * q[0], q[1], O + deep], ...(i + 1 < fine.length ? [[0, q[1], O + deep]] : [])], [0, 0, 1], p[1] < 3 ? wood : night);
    }
  // The vault runs back to the gable; a thin lip marks its edge.
  const vault = outer.slice(2),
    skin = vault.map(([x, y], i) => [x * 1.05, y + 0.06 + 0.02 * i]);
  for (const s of [-1, 1]) {
    for (let i = 1; i < vault.length; i++) {
      const [p, q, a, b] = [vault[i - 1], vault[i], skin[i - 1], skin[i]];
      const n = [s * (q[1] - p[1]), p[0] - q[0], 0];
      to(out, 'coping', [[s * a[0], a[1], O + PZ + 0.1], [s * b[0], b[1], O + PZ + 0.1], [s * b[0], b[1], O + GZ], [s * a[0], a[1], O + GZ]], n, yellow);
      if (level)
        to(out, 'coping', [[s * p[0], p[1], O + PZ + 0.1], [s * q[0], q[1], O + PZ + 0.1], [s * b[0], b[1], O + PZ + 0.1], [s * a[0], a[1], O + PZ + 0.1]], [0, 0, 1], yellow);
      if (near)
        to(out, 'coping', [[s * p[0], p[1], O + PZ + 0.1], [s * q[0], q[1], O + PZ + 0.1], [s * q[0], q[1], O + PZ], [s * p[0], p[1], O + PZ]], n.map((v) => -v), yellow);
    }
  }
  box('coping', -3.88, 4.5, PZ + 0.1, -2.6, 4.66, GZ, yellow, { bottom: true });
  box('coping', 2.6, 4.5, PZ - 0.2, 3.2, 4.64, GZ, yellow);

  // Gable wall with a brick cross in relief and four tall windows.
  const G = front(GZ);
  const tall = [[-2.56, -2.14, 9.6], [-1.55, -1.1, 10.75], [1.1, 1.55, 10.75], [2.14, 2.56, 9.6]].map(([a, b, t]) => ({ a, b, y: 7, t }));
  wall(G, -N, N, 4.6, 10.85, 0, tall, brick, { reveal: 0.3 });
  to(out, 'wall', [[-N, 10.85], [N, 10.85], [1.82, 12.25], [-1.82, 12.25]].map((p) => G.P(...p, 0)), [0, 0, 1], brick);
  if (near)
    for (const { a, b, t } of tall) {
      const s = 0.16;
      fbox(out, 'trim', G, a - 0.24, a - 0.24 + s, 7, t + 0.24, 0, 0.09, shade);
      fbox(out, 'trim', G, b + 0.24 - s, b + 0.24, 7, t + 0.24, 0, 0.09, shade);
      fbox(out, 'trim', G, a - 0.24 + s, b + 0.24 - s, t + 0.08, t + 0.24, 0, 0.09, shade, { bottom: true });
    }
  box('wall', -0.55, 6.2, GZ + 0.2, 0.55, 14.4, GZ - 0.4, brick, { bottom: true });
  box('wall', -1.82, 11.95, GZ + 0.26, 1.82, 13.23, GZ - 0.5, brick, { bottom: true });
  for (const s of [-1, 1]) {
    // Yellow coping down the slope, with a raised block at its upper end.
    slab('coping', s, [[1.82, 12.2], [N + 0.25, 10.78], [N + 0.25, 11.08], [1.82, 12.5]], GZ + 0.16, GZ - 0.6, yellow);
    box('wall', s * 0.62, 13.23, GZ - 0.02, s * 1.35, 13.75, GZ - 0.45, shade);
    if (level) {
      box('coping', s * 1.84, 12.3, GZ + 0.12, s * 2.35, 12.78, GZ - 0.65, yellow);
      fbox(out, 'coping', G, s > 0 ? 0.68 : -1.04, s > 0 ? 1.04 : -0.68, 11.42, 11.78, 0, 0.08, cream);
      box('coping', s * 0.6, 13.75, GZ - 0.04, s * 1.05, 13.95, GZ - 0.42, yellow);
    }
    if (near)
      for (const [x, y, d] of [[0.47, 14.24, 0.2], [1.74, 13.07, 0.26], [1.74, 11.96, 0.26]])
        fbox(out, 'coping', G, s * x - 0.08, s * x + 0.08, y, y + 0.16, d, d + 0.03, yellow);
  }

  // Turret over the porch block: two deep slots on each side and a stepped top.
  const U = { x0: 4.41, x1: 7.62, z0: -3.3, z1: -6.5 };
  const mid = [(U.x0 + U.x1) / 2, (U.z0 + U.z1) / 2];
  const low = C.top + 0.2;
  for (const [H, m, slots] of [
    [front(U.z0), mid[0], true],
    [flank(1, U.x1), -mid[1], true],
    [facade([0, U.z1 + O], [-1, 0]), -mid[0], false],
    [flank(-1, -U.x0), mid[1], false],
  ]) {
    const w = (U.x1 - U.x0) / 2;
    const cut = slots ? [-0.44, 0.44].map((k) => ({ a: m + k - 0.15, b: m + k + 0.15, y: 6.9, t: 12.1 })) : [];
    wall(H, m - w, m + w, low, 12.35, 0, cut, brick, { reveal: 0.3, pane: { slot: 'dark', color: night } });
  }
  quad4(out, 'wall', [U.x0, 12.35, U.z0 + O], [U.x1, 12.35, U.z0 + O], [U.x1, 12.35, U.z1 + O], [U.x0, 12.35, U.z1 + O], course);
  const heap = [[1.3, 12.9], [0.95, 13.25], [0.55, 13.7]];
  for (const [r, y] of level ? heap : [heap[1]]) box('wall', mid[0] - r, 12.35, mid[1] - r, mid[0] + r, y, mid[1] + r, r === 0.95 ? course : brick);
  if (level) {
    const y = 13.7,
      r = 0.4;
    const ringOf = [[-r, r], [r, r], [r, -r], [-r, -r]].map(([x, k]) => [mid[0] + x, y, mid[1] + k + O]);
    for (let i = 0; i < 4; i++) tri(out, 'coping', ringOf[i], ringOf[(i + 1) % 4], [mid[0], 14.5, mid[1] + O], yellow);
  }

  // Tower.
  const [cx, cz] = TOWER;
  const E = 0.12,
    neck = 19.7,
    head = 23.6;
  box('base', cx - HALF - 0.06, FOOT, cz - DEEP - 0.06, cx + HALF + 0.02, 0.85, cz + DEEP + 0.06, shade);
  const sides = [
    facade([cx, cz + DEEP + O], [1, 0]),
    facade([cx + HALF, cz + O], [0, -1]),
    facade([cx, cz - DEEP + O], [-1, 0]),
    facade([cx - HALF, cz + O], [0, 1]),
  ];
  sides.forEach((H, i) => {
    const half = i % 2 ? DEEP : HALF;
    const grooves = [-1.28, 1.28].map((u) => ({ a: u - 0.12, b: u + 0.12, y: 4.1, t: 17 }));
    wall(H, -half, half, 0.85, neck, 0, level ? grooves : [], brick, { reveal: 0.14, pane: { slot: 'trim', color: night } });
    to(out, 'wall', [H.P(-half, neck, 0), H.P(half, neck, 0), H.P(half - E, neck, -E), H.P(-half + E, neck, -E)], [0, 1, 0], course);
    const w = half - E;
    plain(H, -w, w, neck, head, -E, brick);
    // Bell openings: dark bands that turn the corner behind projecting slabs.
    for (const s of [-1, 1]) {
      const [a, b] = [s * 1.15, s * (w + (near ? 0 : 0.02))].sort((p, q) => p - q);
      if (near) {
        plain(H, a, b, 20.7, 22.55, -E + 0.03, night, 'dark');
        for (let k = 0; k < 5; k++) {
          const y = 20.62 + k * 0.45;
          fbox(out, 'trim', H, s > 0 ? a : a - 0.13, s > 0 ? b + 0.13 : b, y, y + 0.17, -E, 0.05, course, { bottom: true });
        }
      } else if (level)
        for (let k = 0; k < 4; k++) plain(H, a, b, 20.78 + k * 0.45, 21.06 + k * 0.45, -E + 0.05, night, 'dark');
      else plain(H, a, b, 20.7, 22.55, -E + 0.05, night, 'dark');
      if (near) for (const y of [17.05, 17.6, 18.15]) fbox(out, 'trim', H, s * 1.28 - 0.36, s * 1.28 + 0.36, y, y + 0.2, 0, 0.3, stone, { bottom: true });
      else if (level) fbox(out, 'trim', H, s * 1.28 - 0.36, s * 1.28 + 0.36, 17.05, 18.35, 0, 0.18, course, { bottom: true });
    }
    // Central bay on a corbel, with a square opening and a framed relief.
    fbox(out, 'wall', H, -0.9, 0.9, 19.2, 23.35, -E, 0.35, brick, { bottom: true });
    if (level) {
      fbox(out, 'trim', H, -0.65, 0.65, 18.85, 19.2, 0, 0.2, shade, { bottom: true });
      plain(H, -0.42, 0.42, 20.75, 21.5, 0.38, night, 'dark');
      fbox(out, 'trim', H, -0.3, 0.3, 4.1, 18.85, 0, 0.09, course);
    }
    if (near) {
      for (const [a, b, c, d] of [[-0.55, 0.55, 22.95, 23.1], [-0.55, 0.55, 22, 22.15], [-0.55, -0.4, 22.15, 22.95], [0.4, 0.55, 22.15, 22.95]])
        fbox(out, 'trim', H, a, b, c, d, 0.35, 0.43, course, { bottom: true });
      plain(H, -0.25, 0.25, 22.3, 22.8, 0.37, night, 'dark');
      for (const y of [12, 15.15]) for (const s of [-1, 1]) plain(H, s * 0.44 - 0.09, s * 0.44 + 0.09, y, y + 0.65, 0.03, night, 'dark');
      fbox(out, 'trim', H, -half, half, 1.98, 2.3, 0, 0.05, course);
      if (i === 0 || i === 3) {
        for (const s of [-1, 1]) plain(H, s * 0.66 - 0.27, s * 0.66 + 0.27, 3.42, 4.05, 0.03, night, 'dark');
        fbox(out, 'trim', H, -1.35, 1.35, 3.2, 3.36, 0, 0.12, course, { bottom: true });
      }
    }
  });
  {
    const r = HALF + 0.2,
      e = DEEP + 0.2;
    box('trim', cx - r, head, cz - e, cx + r, head + 0.3, cz + e, eaves, { bottom: true });
    const p = [[-r, e], [r, e], [r, -e], [-r, -e]].map(([x, k]) => [cx + x, head + 0.3, cz + k + O]);
    for (let i = 0; i < 4; i++) tri(out, 'roof', p[i], p[(i + 1) % 4], [cx, 27.2, cz + O], sheet);
    const t = level ? 0.05 : 0.09;
    box('dark', cx - t, 27, cz - t, cx + t, 30.4, cz + t, iron);
    box('dark', cx - 0.62, 29.2, cz - t, cx + 0.62, 29.2 + 2 * t, cz + t, iron, { bottom: true });
  }

  // Nave, aisles and stepped buttresses; the left side repeats the right one.
  const slope = (RIDGE - EAVE) / N;
  const xe = N + 0.35,
    ye = EAVE - 0.35 * slope + LIFT,
    top = RIDGE + LIFT;
  for (const s of [-1, 1]) {
    const K = flank(s, N),
      L = flank(s, A);
    const start = s > 0 ? C.z : cz - DEEP;
    const bays = [[start, PIERS[0]], ...PIERS.slice(1).map((p, i) => [PIERS[i], p]), [PIERS[3], T0]];
    const slits = bays.flatMap(([za, zb], i) => {
      if (i === 4) return [];
      const c = (za + zb) / 2 + (i ? 0 : 0.35);
      return [0.62, -0.62].map((k) => ({ a: -s * (c + k) - 0.42, b: -s * (c + k) + 0.42, y: 7.1, t: 9.7 }));
    });
    const [k0, k1] = span(s, GZ, T0);
    if (level) wall(K, k0, k1, 4.6, EAVE, 0, slits, shade, { reveal: 0.25, side: eaves });
    else plain(K, k0, k1, 4.6, EAVE, 0, shade);
    if (level)
      for (const { a, b } of slits) {
        const m = (a + b) / 2,
          d = near ? -0.2 : 0.05;
        fbox(out, 'coping', K, m - 0.1, m + 0.1, 7.1, 9.1, d, d + 0.16, yellow);
        if (near) for (const y of [7.55, 8.45]) fbox(out, 'coping', K, m - 0.36, m + 0.36, y, y + 0.1, d + 0.02, d + 0.24, yellow, { bottom: true });
      }
    fbox(out, 'trim', K, ...span(s, GZ - 0.6, T0), 9.95, EAVE - 0.18, 0, level ? 0.2 : 0.12, eaves, { bottom: level > 0 });
    // Aisle wall: a recessed side door behind the porch block, then four small windows in each bay.
    const small = bays.flatMap(([za, zb], i) => {
      if (i === 0 && s > 0) return [{ a: 6.75, b: 9.35, y: 0, t: 4.05, door: true }];
      const c = (za + zb) / 2,
        n = i && i < 4 ? 4 : 2;
      return Array.from({ length: n }, (_, j) => -s * c + (j - (n - 1) / 2) * 1.25).map((u) => ({ a: u - 0.36, b: u + 0.36, y: 3.32, t: 4.25 }));
    });
    const [a0, a1] = span(s, start, T0);
    const lights = small.filter((w) => !w.door);
    if (s > 0) {
      const cutAt = -PIERS[0];
      holes(out, L, a0, cutAt, 0, C.top, 0, small.filter((w) => w.door), course, { reveal: 0.6, pane: { slot: 'dark', color: wood } });
      wall(L, cutAt, a1, 0, C.top, 0, level ? lights : [], course, { pane: { slot: 'dark', color: night } });
    } else wall(L, a0, a1, 0, C.top, 0, level ? lights : [], course, { pane: { slot: 'dark', color: night } });
    fbox(out, 'base', L, a0, a1, FOOT, 0.02, -1, 0.03, shade);
    fbox(out, 'coping', L, a0, a1, 4.44, C.top + 0.02, 0, 0.14, yellow, { bottom: true });
    if (level)
      bays.forEach(([za, zb], i) => {
        if (i === 0 && s > 0) return;
        const c = -s * ((za + zb) / 2),
          h = i && i < 4 ? 2.45 : 1.2;
        fbox(out, 'coping', L, c - h, c + h, 3.12, 3.3, 0, 0.12, yellow, { bottom: true });
      });
    to(out, 'roof', [[s * (A + 0.02), C.top + 0.02, O + start], [s * N, 6.1, O + start], [s * N, 6.1, O + T0], [s * (A + 0.02), C.top + 0.02, O + T0]], [s, 2, 0], sheet);
    if (s < 0) to(out, 'wall', [[-A, 0, O + start], [-N, 0, O + start], [-N, 6.1, O + start], [-A, C.top, O + start]], [0, 0, 1], course);
    for (const p of PIERS) {
      const [z0, z1] = [p + 0.33, p - 0.33];
      slab('wall', s, [[A - 0.05, FOOT], [8.4, FOOT], [8.4, 0], [7.95, C.top], [A - 0.05, C.top]], z0, z1, course, [0, 4]);
      if (level) {
        slab('wall', s, [[N - 0.02, 4.5], [7.75, 4.5], [7.2, 5.05], [5.15, 7.55], [N - 0.02, 7.55]], z0, z1, course, [0, 3, 4]);
        slab('wall', s, [[N - 0.02, 7.55], [5.15, 7.55], [5.15, 8.42], [N + 0.1, 9.05], [N - 0.02, 9.05]], z0, z1, course, [0, 4]);
      } else slab('wall', s, [[N - 0.02, 4.5], [7.75, 4.5], [5.4, 8], [N - 0.02, 9]], z0, z1, course, [0, 3]);
      if (level) {
        slab('coping', s, [[6.95, C.top], [8.05, C.top], [8.05, 4.84], [7.12, 5.36], [6.95, 5.2]], p + 0.43, p - 0.43, yellow);
        slab('coping', s, [[4.6, 8.4], [5.36, 8.4], [5.36, 8.58], [4.6, 9.05]], p + 0.43, p - 0.43, yellow);
        slab('trim', s, [[N, 9.0], [4.62, 9.0], [N + 0.16, 10.4], [N, 10.4]], z0, z1, brick, [0]);
      }
      box('wall', s * (N - 0.15), 10, z0, s * (N + 0.42), 11.75, z1, course);
      if (level) box('wall', s * (N - 0.05), 11.75, z0 - 0.08, s * (N + 0.32), 12.1, z1 + 0.08, brick);
    }
    // Roof half.
    const [zf, zb] = [O + GZ - 0.05, O + END - 0.35];
    to(out, 'roof', [[0, top, zf], [s * xe, ye, zf], [s * xe, ye, zb], [0, top, zb]], [s, 2, 0], sheet);
    to(out, 'trim', [[s * xe, ye, zf], [s * xe, ye - 0.2, zf], [s * xe, ye - 0.2, zb], [s * xe, ye, zb]], [s, 0, 0], eaves);
    to(out, 'trim', [[s * xe, ye - 0.2, zf], [s * N, ye - 0.2, zf], [s * N, ye - 0.2, zb], [s * xe, ye - 0.2, zb]], [0, -1, 0], eaves);

    // Transept and choir on the mapped outline, plain because no open photograph shows them.
    const X = flank(s, TX),
      zm = (T0 + T1) / 2;
    const [x0, x1] = span(s, T0, T1);
    const c = -s * zm;
    const arm = [-1.5, 0, 1.5].map((k) => ({ a: c + k - 0.28, b: c + k + 0.28, y: 4.2, t: k ? 8.4 : 9.4 }));
    wall(X, x0, x1, 0, EAVE, 0, level ? arm : [], brick);
    tri(out, 'wall', X.P(x0, EAVE, 0), X.P(x1, EAVE, 0), X.P(c, RIDGE, 0), brick);
    for (const [zz, n] of [[T0, 1], [T1, -1]]) {
      const H = facade([0, zz + O], [n, 0]);
      const [u0, u1] = [n * s * N, n * s * TX].sort((p, q) => p - q);
      const m = (n * s * (A + TX)) / 2;
      wall(H, u0, u1, 0, EAVE, 0, level ? [{ a: m - 0.4, b: m + 0.4, y: 4.2, t: 8.4 }] : [], brick);
      const zo = O + zz + n * 0.35,
        yo = EAVE - (0.35 * (RIDGE - EAVE)) / ((T0 - T1) / 2) + LIFT;
      to(out, 'roof', [[0, top, O + zm], [s * (TX - 0.02), top, O + zm], [s * (TX - 0.02), yo, zo], [0, yo, zo]], [0, 2, n], sheet);
      to(out, 'trim', [[s * N, yo, zo], [s * TX, yo, zo], [s * TX, yo - 0.2, zo], [s * N, yo - 0.2, zo]], [0, 0, n], eaves);
      to(out, 'trim', [[s * N, yo - 0.2, zo], [s * TX, yo - 0.2, zo], [s * TX, yo - 0.2, O + zz], [s * N, yo - 0.2, O + zz]], [0, -1, 0], eaves);
      // Coping on the gable of the arm.
      const [g0, g1] = [[zz + n * 0.35, yo], [zm, top]];
      const [xa, xb] = [s * (TX - 0.35), s * (TX + 0.12)];
      for (const [x, d] of [[xa, -s], [xb, s]])
        to(out, 'coping', [[x, g0[1] - 0.1, O + g0[0]], [x, g1[1] - 0.1, O + g1[0]], [x, g1[1] + 0.25, O + g1[0]], [x, g0[1] + 0.25, O + g0[0]]], [d, 0, 0], yellow);
      to(out, 'coping', [[xa, g0[1] + 0.25, O + g0[0]], [xa, g1[1] + 0.25, O + g1[0]], [xb, g1[1] + 0.25, O + g1[0]], [xb, g0[1] + 0.25, O + g0[0]]], [0, 2, n], yellow);
      to(out, 'coping', [[xa, g0[1] - 0.1, O + g0[0]], [xb, g0[1] - 0.1, O + g0[0]], [xb, g0[1] + 0.25, O + g0[0]], [xa, g0[1] + 0.25, O + g0[0]]], [0, 0, n], yellow);
      to(out, 'coping', [[s * TX, g0[1] - 0.1, O + g0[0]], [xb, g0[1] - 0.1, O + g0[0]], [xb, g1[1] - 0.1, O + g1[0]], [s * TX, g1[1] - 0.1, O + g1[0]]], [0, -2, -n], yellow);
    }
    box('base', s * (N - 0.5), FOOT, T0 + 0.03, s * (TX + 0.03), 0.02, T1 - 0.03, shade);
    // Choir with its aisles.
    const B = 7.1;
    const [b0, b1] = span(s, T1, END);
    const Kb = flank(s, N),
      Lb = flank(s, B);
    const cc = -s * ((T1 + END) / 2);
    wall(Kb, b0, b1, 5, EAVE, 0, level ? [-2.4, 2.4].map((k) => ({ a: cc + k - 0.42, b: cc + k + 0.42, y: 7.1, t: 9.7 })) : [], shade);
    wall(Lb, b0, b1, 0, C.top, 0, level ? [-2.4, 2.4].map((k) => ({ a: cc + k - 0.36, b: cc + k + 0.36, y: 3.55, t: 4.3 })) : [], course);
    fbox(out, 'coping', Lb, b0, b1, 4.44, C.top + 0.02, 0, 0.14, yellow, { bottom: true });
    to(out, 'roof', [[s * (B + 0.02), C.top + 0.02, O + T1], [s * N, 5.95, O + T1], [s * N, 5.95, O + END], [s * (B + 0.02), C.top + 0.02, O + END]], [s, 2, 0], sheet);
    to(out, 'wall', [[s * N, 0, O + END], [s * B, 0, O + END], [s * B, C.top, O + END], [s * N, 5.95, O + END]], [0, 0, -1], course);
    box('base', s * 0.0, FOOT, T1, s * (B + 0.03), 0.02, END - 0.03, shade);
  }
  const Z = facade([0, END + O], [-1, 0]);
  plain(Z, -N, N, 0, EAVE, 0, brick);
  tri(out, 'wall', Z.P(-N, EAVE, 0), Z.P(N, EAVE, 0), Z.P(0, RIDGE, 0), brick);
  for (const s of [-1, 1]) {
    const zb = O + END - 0.35;
    to(out, 'trim', [[0, top, zb], [s * xe, ye, zb], [s * xe, ye - 0.2, zb], [0, top - 0.2, zb]], [0, 0, -1], eaves);
    to(out, 'trim', [[0, top - 0.2, zb], [s * xe, ye - 0.2, zb], [s * xe, ye - 0.2, O + END], [0, top - 0.2, O + END]], [0, -1, 0], eaves);
  }
}

const over = ['base', 'wall', 'trim', 'coping', 'steps', 'roof', 'dark', 'window'];
export const buildSkyline = layered((out) => make(out, 0), { over });
export const buildDistrict = layered((out) => make(out, 1), { over });
export const buildMaster = layered((out) => make(out, 2), { over });
