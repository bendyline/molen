/**
 * Saints Peter and Paul in Lubumbashi, metres, +Z toward the square in the east-northeast. The three
 * photographs were fitted together with the mapped outline; heights count from the pavement.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'brick', roughness: 0.9 },
  steps: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'clay_fired', roughness: 0.86 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.9 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.15 },
};
const brick = rgb('b0705a'),
  shade = rgb('9a5f4b'),
  course = rgb('8a5140'),
  plinth = rgb('857663'),
  tread = rgb('8a5142'),
  pale = rgb('d6cdbd'),
  tile = rgb('996c4e'),
  soffit = rgb('6d4a3c'),
  night = rgb('2b2320'),
  wood = rgb('4b3123'),
  glass = rgb('394246'),
  iron = rgb('54443d');

const O = 24; // the front stands at z = O
const FOOT = -4;
const W = 7.87; // half the width of the nave
const EAVE = 15.3,
  RIDGE = 20.6,
  TIP = 8.43;
const BACK = -50.4;
const A = 8.65; // outer face of the aisles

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

/**
 * Wall u0..u1, y0..y1 with real round-headed openings { u, w, b, t }: spandrels, reveals and, with
 * `pane`, a face at the back of each opening.
 */
function arches(out, F, u0, u1, y0, y1, d, list, color, o = {}) {
  const { seg = 6, reveal = 0.28, pane, slot = 'wall', side = shade } = o;
  const rect = (a, b, c, e) => {
    if (b - a > 1e-3 && e - c > 1e-3)
      quad4(out, slot, F.P(a, c, d), F.P(b, c, d), F.P(b, e, d), F.P(a, e, d), color);
  };
  const inside = (p, q, want) => {
    if (reveal > 0)
      to(out, slot, [F.P(...p, d), F.P(...q, d), F.P(...q, d - reveal), F.P(...p, d - reveal)], want, side);
  };
  const [ax, az] = F.along;
  let at = u0;
  for (const { u, w, b, t } of list) {
    const h = w / 2,
      spring = t - h;
    rect(at, u - h, y0, y1);
    rect(u - h, u + h, y0, b);
    at = u + h;
    const head = roundArch(h, seg).map(([x, y]) => [u + x, spring + y]);
    for (let i = 0; i < seg; i++) {
      const [p, q] = [head[i], head[i + 1]];
      quad4(out, slot, F.P(...p, d), F.P(...q, d), F.P(q[0], y1, d), F.P(p[0], y1, d), color);
      const m = (p[0] + q[0]) / 2 - u;
      inside(p, q, [-ax * m, spring - (p[1] + q[1]) / 2 - 1e-3, -az * m]);
    }
    inside([u - h, b], [u - h, spring], [ax, 0, az]);
    inside([u + h, b], [u + h, spring], [-ax, 0, -az]);
    inside([u - h, b], [u + h, b], [0, 1, 0]);
    if (pane)
      fan(
        out,
        pane.slot,
        [[u - h, b], [u + h, b], ...head.slice().reverse()].map((p) => F.P(...p, d - reveal)),
        pane.color,
      );
  }
  rect(at, u1, y0, y1);
}

/** A raised round molding over an opening. */
function hood(out, F, { u, w, b, t }, d, color, seg = 6, size = 0.16, proud = 0.09) {
  const h = w / 2,
    spring = t - h,
    inner = roundArch(h, seg),
    outer = roundArch(h + size, seg);
  for (let i = 0; i < seg; i++) {
    const p = [inner[i], inner[i + 1], outer[i + 1], outer[i]].map(([x, y]) => [u + x, spring + y]);
    quad4(out, 'trim', ...p.map((q) => F.P(...q, d + proud)), color);
    const [, , r, s] = p;
    quad4(out, 'trim', F.P(...s, d + proud), F.P(...r, d + proud), F.P(...r, d), F.P(...s, d), color);
  }
  if (b !== undefined)
    for (const s of [-1, 1]) {
      const x = u + s * (h + size / 2);
      fbox(out, 'trim', F, x - size / 2, x + size / 2, b, spring, d, d + proud, color);
    }
}

/** Flat round-headed pane, for the far levels. */
function flat(out, F, { u, w, b, t }, d, slot, color, seg = 4) {
  const h = w / 2;
  const head = roundArch(h, seg).map(([x, y]) => [u + x, t - h + y]);
  fan(
    out,
    slot,
    [[u - h, b], [u + h, b], ...head.reverse()].map((p) => F.P(...p, d)),
    color,
  );
}

/** Shallow sunk panel: a thin raised frame. */
function panel(out, F, u0, u1, y0, y1, d, color = shade) {
  const s = 0.13,
    p = 0.05;
  fbox(out, 'trim', F, u0, u1, y1 - s, y1, d, d + p, color);
  fbox(out, 'trim', F, u0, u1, y0, y0 + s, d, d + p, color);
  fbox(out, 'trim', F, u0, u0 + s, y0 + s, y1 - s, d, d + p, color);
  fbox(out, 'trim', F, u1 - s, u1, y0 + s, y1 - s, d, d + p, color);
}

function make(out, level) {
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
  const rear = (z) => facade([0, z + O], [-1, 0]);
  /** Side wall: u runs along the wall; at(z) gives u for a depth z. */
  const flank = (s, x) => ({
    ...facade([s * x, O], [0, -s]),
    at: (z) => -s * z,
  });
  const span = (F, za, zb) => [F.at(za), F.at(zb)].sort((p, q) => p - q);
  const plain = (F, u0, u1, y0, y1, d, color, slot = 'wall') =>
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  const seg = level > 1 ? 6 : 4;

  // Forecourt: a wide flight on three sides, a terrace, and a smaller flight to the porch.
  const flight = (n, y0, y1, x, z, run) => {
    for (let i = 0; i < n; i++) {
      const k = (n - 1 - i) * run;
      const top = y0 + ((y1 - y0) * (i + 1)) / n;
      box('steps', -x - k, i ? top - (y1 - y0) / n - 0.02 : FOOT, 0.25, x + k, top, z + k, tread);
    }
  };
  flight(level > 1 ? 6 : level ? 3 : 1, 0, 0.9, 10.7, 8.6, level > 1 ? 0.34 : level ? 0.8 : 0);
  if (level) flight(level > 1 ? 3 : 1, 0.9, 1.4, 6.9, 3.3, 0.36);

  // Front. The corner piers stand at z = 0, the field between them lies 0.15 m deeper.
  const F = front(0),
    P = 6.4,
    D = -0.15;
  for (const s of [-1, 1]) {
    box('base', s * P, FOOT, 0, s * W, 1.6, -3.6, plinth);
    box('wall', s * P, 1.6, 0, s * W, EAVE, -1.8, brick);
  }
  box('base', -P, FOOT, 0.25, P, 1.4, -3.6, plinth);
  const lintel = 5.45;
  // Porch: ceiling, back wall with three doors, side walls.
  const Q = front(-3.6);
  plain(Q, -P, P, 1.4, lintel, 0, shade);
  to(out, 'dark', [[-P, lintel, O - 0.2], [P, lintel, O - 0.2], [P, lintel, O - 3.6], [-P, lintel, O - 3.6]], [0, -1, 0], soffit);
  for (const s of [-1, 1])
    to(out, 'wall', [[s * P, 1.4, O], [s * P, lintel, O], [s * P, lintel, O - 3.6], [s * P, 1.4, O - 3.6]], [-s, 0, 0], shade);
  for (const x of [-4.2, 0, 4.2]) {
    const door = { u: x, w: 2.1, b: 1.4, t: 4.75 };
    flat(out, Q, door, 0.04, 'dark', wood, seg);
    if (level > 1) {
      hood(out, Q, door, 0, course, 6, 0.24, 0.12);
      fbox(out, 'metal', Q, x - 0.04, x + 0.04, 1.4, 3.7, 0.04, 0.09, iron);
    }
  }
  // Two free piers and two half piers, each with a capital and a rough pale base.
  for (const [x0, x1] of [
    [-P, -5.67],
    [-2.72, -1.47],
    [1.47, 2.72],
    [5.67, P],
  ]) {
    box('wall', x0, 1.4, D + 0.02, x1, lintel, -1.25, brick);
    if (level) {
      box('stone', x0 - 0.1, 1.4, D + 0.14, x1 + 0.1, 1.88, -1.37, pale);
      box('trim', x0 - 0.1, 4.95, D + 0.12, x1 + 0.1, 5.13, -1.35, course);
      box('trim', x0 - 0.06, 5.25, D + 0.09, x1 + 0.06, lintel, -1.3, shade);
    }
  }
  box('stone', -5.67, lintel, D + 0.05, 5.67, 5.57, -0.6, pale, { bottom: true });
  const windows = [-5.26, -3.16, -1.05, 1.05, 3.16, 5.26].map((u) => ({ u, w: 0.8, b: 8.5, t: 10.55 }));
  const row = (u0, u1, n, w) =>
    Array.from({ length: n }, (_, i) => ({ u: u0 + ((i + 0.5) * (u1 - u0)) / n, w, b: 12.15, t: 13.7 }));
  /** Blind arcade between two courses. */
  const arcade = (G, u0, u1, n, d) => {
    if (level > 1)
      arches(out, G, u0, u1, 12.15, 14.55, d, row(u0, u1, n, 0.6), brick, {
        seg: 4,
        reveal: 0.24,
        pane: { slot: 'wall', color: shade },
      });
    else {
      plain(G, u0, u1, 12.15, 14.55, d, brick);
      plain(G, u0, u1, 12.2, 13.65, d + 0.02, level ? course : shade, 'trim');
      if (level) {
        const m = Math.round(n / 2);
        for (let i = 0; i <= m; i++) {
          const u = u0 + 0.12 + ((u1 - u0 - 0.24) * i) / m;
          plain(G, u - 0.12, u + 0.12, 12.2, 13.5, d + 0.05, brick);
        }
      }
    }
  };
  plain(F, -P, P, lintel + 0.1, 7.6, D, brick);
  if (level) {
    arches(out, F, -P, P, 7.6, 12.15, D, windows, brick, {
      seg,
      reveal: 0.3,
      pane: { slot: 'window', color: glass },
    });
    if (level > 1) for (const w of windows) hood(out, F, w, D, shade);
    panel(out, F, -5.65, 5.65, 6.3, 7.15, D);
  } else {
    plain(F, -P, P, 7.6, 12.15, D, brick);
    for (const w of windows) flat(out, F, w, D + 0.03, 'window', glass, 2);
  }
  arcade(F, -P, P, 16, D);
  plain(F, -W, W, 14.55, EAVE + 0.55, 0.02, brick);
  to(out, 'trim', [F.P(-P, 14.55, 0.02), F.P(P, 14.55, 0.02), F.P(P, 14.55, D), F.P(-P, 14.55, D)], [0, -1, 0], course);
  if (level > 1) {
    for (const [y, h, p] of [
      [9.95, 0.12, 0.05],
      [14.75, 0.14, 0.1],
    ])
      for (const [a, b] of y < 10
        ? [[-P, -5.9], [-4.6, -3.8], [-2.5, -1.7], [-0.4, 0.4], [1.7, 2.5], [3.8, 4.6], [5.9, P]]
        : [[-W, W]])
        fbox(out, 'trim', F, a, b, y, y + h, D, y < 10 ? D + p : p, course);
  }
  // Courses that run around the block, with a toothed underside near by.
  const belt = (G, u0, u1, y, d, size = 0.3, out2 = 0.14) => {
    fbox(out, 'trim', G, u0, u1, y - size / 2, y + size / 2, d, d + out2, course, { bottom: level > 0 });
    if (level > 1) {
      const n = Math.round((u1 - u0) / 0.75);
      for (let i = 0; i < n; i++) {
        const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
        plain(G, u - 0.13, u + 0.13, y - size / 2 - 0.16, y - size / 2, d + 0.03, course, 'trim');
      }
    }
  };
  belt(F, -W - 0.1, W + 0.1, 7.7, -0.15, 0.3, 0.27);
  belt(F, -W - 0.1, W + 0.1, 12.0, -0.15, 0.28, 0.27);

  // Gable with a sunk triangle.
  const G = front(0.02);
  const outer = [[-W, 15.7], [W, 15.7], [0, RIDGE - 0.1]],
    inner = [[-5.4, 16.05], [5.4, 16.05], [0, 19.35]];
  if (level) {
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      quad4(out, 'wall', G.P(...outer[i], 0), G.P(...outer[j], 0), G.P(...inner[j], 0), G.P(...inner[i], 0), brick);
      to(out, 'trim', [G.P(...inner[i], 0), G.P(...inner[j], 0), G.P(...inner[j], -0.22), G.P(...inner[i], -0.22)], [[0, 1, 0], [-1, -1, 0], [1, -1, 0]][i], course);
    }
    tri(out, 'wall', ...inner.map((p) => G.P(...p, -0.22)), shade);
    belt(F, -W - 0.12, W + 0.12, 15.55, 0, 0.34, 0.24);
  } else tri(out, 'wall', ...outer.map((p) => G.P(...p, 0)), brick);
  tri(out, 'wall', ...outer.map((p) => rear(BACK).P(...p, 0)), brick);
  quad4(out, 'wall', ...[[-W, 1.6], [W, 1.6], [W, 15.7], [-W, 15.7]].map((p) => rear(BACK).P(...p, 0)), brick);

  box('base', -W, FOOT, BACK + 1, W, 1.6, BACK - 0.1, plinth);

  // Roof with its overhang; the slope continues past the walls.
  const zf = O + 0.42,
    zb = O + BACK - 0.35,
    low = RIDGE - 0.612 * TIP,
    t = 0.3;
  for (const s of [-1, 1]) {
    to(out, 'roof', [[0, RIDGE, zf], [s * TIP, low, zf], [s * TIP, low, zb], [0, RIDGE, zb]], [s, 1, 0], tile);
    to(out, 'trim', [[0, RIDGE - t, zf], [s * TIP, low - t, zf], [s * TIP, low - t, zb], [0, RIDGE - t, zb]], [-s, -1, 0], soffit);
    to(out, 'trim', [[s * TIP, low, zf], [s * TIP, low - t, zf], [s * TIP, low - t, zb], [s * TIP, low, zb]], [s, 0, 0], soffit);
    for (const [z, n] of [[zf, 1], [zb, -1]])
      to(out, 'trim', [[0, RIDGE, z], [s * TIP, low, z], [s * TIP, low - t, z], [0, RIDGE - t, z]], [0, 0, n], course);
  }

  // Nave walls: corner pier, blind arcade over the whole length, courses, and under it the aisle.
  for (const s of [-1, 1]) {
    const N = flank(s, W);
    const [n0, n1] = span(N, -1.8, BACK);
    plain(N, n0, n1, 1.6, 12.15, D, brick);
    arcade(N, n0, n1, 60, D);
    plain(N, n0, n1, 14.55, EAVE + 0.3, 0, brick);
    to(out, 'trim', [N.P(n0, 14.55, 0), N.P(n1, 14.55, 0), N.P(n1, 14.55, D), N.P(n0, 14.55, D)], [0, -1, 0], course);
    const [c0, c1] = span(N, 0, BACK);
    if (level) box('wall', s * (W - 0.6), 1.6, BACK + 0.7, s * W, EAVE, BACK, brick);
    belt(N, c0, c1, 12.0, -0.15, 0.28, 0.27);
    if (level) {
      fbox(out, 'trim', N, c0, c1, 14.95, EAVE, 0, 0.26, soffit, { bottom: true });
      const [b0, b1] = span(N, 0, -5.4);
      belt(N, b0, b1, 7.7, -0.15, 0.3, 0.27);
      const [p0, p1] = span(N, -2.05, -5.2);
      panel(out, N, p0, p1, 8.1, 11.5, D);
      if (level > 1) fbox(out, 'trim', N, p0, p1, 9.95, 10.07, D, D + 0.05, course);
    }
    // Aisle, a little proud of the nave, with paired slim windows between flat piers.
    box('wall', s * (W - 0.4), 1.6, -5.5, s * A, 10.8, BACK, brick);
    box('base', s * (W - 0.4), FOOT, 0, s * (W + 0.1), 1.6, -5.5, plinth);
    box('base', s * (W - 0.4), FOOT, -5.4, s * (A + 0.1), 1.6, BACK - 0.1, plinth);
    to(out, 'trim', [[s * (W - 0.2), 11.6, O - 5.4], [s * (A + 0.2), 10.8, O - 5.4], [s * (A + 0.2), 10.8, O + BACK], [s * (W - 0.2), 11.6, O + BACK]], [s, 2, 0], course);
    for (const [z, n] of [[-5.4, 1], [BACK, -1]])
      to(out, 'trim', [[s * (W - 0.2), 11.6, O + z], [s * (A + 0.2), 10.8, O + z], [s * (W - 0.2), 10.8, O + z]], [0, 0, n], course);
    if (level)
      to(out, 'trim', [[s * A, 10.8, O - 5.4], [s * (A + 0.2), 10.8, O - 5.4], [s * (A + 0.2), 10.8, O + BACK], [s * A, 10.8, O + BACK]], [0, -1, 0], course);
    const E = flank(s, A);
    const [e0, e1] = span(E, -5.5, -29.6);
    belt(E, e0, e1, 7.7, 0, 0.28, 0.12);
    for (const z of [-8.2, -14.35, -20.7, -26.9]) {
      for (const k of [-1.05, 1.05]) {
        const w = { u: E.at(z + k), w: 0.66, b: 8.15, t: 10.05 };
        if (level > 1) {
          flat(out, E, w, 0.02, 'window', glass, 4);
          hood(out, E, w, 0, shade, 4, 0.13, 0.12);
        } else if (level) flat(out, E, w, 0.03, 'window', glass, 3);
      }
      if (level) {
        const u = E.at(z - 3.1);
        if (z > -26) fbox(out, 'wall', E, u - 0.45, u + 0.45, 1.6, 10.75, 0, 0.14, brick);
        if (level > 1) panel(out, E, E.at(z) - 2.3, E.at(z) + 2.3, 2.3, 7.1, 0);
      }
    }
    // Chapel under a lean-to roof.
    const X = 13.7,
      z0 = -29.6,
      z1 = -44.6;
    box('base', s * A, FOOT, z0 + 0.1, s * (X + 0.1), 1.6, z1 - 0.1, plinth);
    const wallTop = 7.45,
      top = 10.35;
    const C = flank(s, X);
    const [k0, k1] = span(C, z0, z1);
    plain(C, k0, k1, 1.6, wallTop, 0, brick);
    for (const [z, n] of [[z0, 1], [z1, -1]])
      to(out, 'wall', [[s * A, 1.6, z + O], [s * X, 1.6, z + O], [s * X, wallTop, z + O], [s * A, top, z + O]], [0, 0, n], brick);
    const slope = (top - wallTop) / (X - A),
      xo = X + 0.4,
      yo = wallTop - 0.4 * slope;
    const [ra, rb] = [O + z0 + 0.35, O + z1 - 0.35];
    to(out, 'roof', [[s * A, top + 0.22, ra], [s * xo, yo + 0.22, ra], [s * xo, yo + 0.22, rb], [s * A, top + 0.22, rb]], [s, 1, 0], tile);
    to(out, 'trim', [[s * A, top, ra], [s * xo, yo, ra], [s * xo, yo, rb], [s * A, top, rb]], [-s, -1, 0], soffit);
    to(out, 'trim', [[s * xo, yo, ra], [s * xo, yo + 0.22, ra], [s * xo, yo + 0.22, rb], [s * xo, yo, rb]], [s, 0, 0], soffit);
    for (const [z, n] of [[ra, 1], [rb, -1]])
      to(out, 'trim', [[s * A, top, z], [s * xo, yo, z], [s * xo, yo + 0.22, z], [s * A, top + 0.22, z]], [0, 0, n], soffit);
    if (level) {
      for (const u of [k0, k1 - 1.1]) fbox(out, 'wall', C, u, u + 1.1, 1.6, wallTop - 0.1, 0, 0.13, brick);
      const mid = C.at(-37.1);
      for (const k of [-1.9, 0, 1.9]) {
        const w = { u: mid + k, w: 0.62, b: 3.5, t: 5.5 };
        flat(out, C, w, 0.03, 'window', glass, 4);
        if (level > 1) hood(out, C, w, 0, shade, 4, 0.13, 0.1);
      }
      const K = front(z0);
      const [x0, x1] = [s * (A + 0.55), s * (X - 1.2)].sort((p, q) => p - q);
      panel(out, K, x0, x1, 4.6, 6.5, 0);
      const xm = s * 10.4;
      fan(out, 'window', [[xm - 0.5, 3.1], [xm, 2.55], [xm + 0.5, 3.1], [xm, 3.65]].map((p) => K.P(...p, 0.03)), glass);
      if (level > 1) fbox(out, 'wall', K, s > 0 ? X - 1.1 : -X, s > 0 ? X : -X + 1.1, 1.6, wallTop - 0.1, 0, 0.13, brick);
    }
  }

  // Choir on the mapped outline, plain because no photograph shows it.
  const R = 4.95,
    cz = -58.5;
  box('base', -R - 0.1, FOOT, BACK, R + 0.1, 1.6, cz - 0.1, plinth);
  box('wall', -R, 1.6, BACK, R, 11.6, cz, brick);
  {
    const x = R + 0.4,
      z = O + cz - 0.4,
      zt = O + BACK,
      y = 11.6,
      peak = 14.4,
      zp = O + cz + 4.6;
    for (const s of [-1, 1])
      to(out, 'roof', [[s * x, y, zt], [s * x, y, z], [0, peak, zp], [0, peak, zt]], [s, 2, 0], tile);
    to(out, 'roof', [[-x, y, z], [x, y, z], [0, peak, zp]], [0, 2, -1], tile);
    to(out, 'trim', [[-x, y - 0.02, z], [x, y - 0.02, z], [x, y - 0.02, zt], [-x, y - 0.02, zt]], [0, -1, 0], soffit);
    if (level)
      for (const s of [-1, 1])
        for (const zz of [-52.6, -56.2])
          flat(out, flank(s, R), { u: -s * zz, w: 0.8, b: 6.6, t: 9 }, 0.03, 'window', glass, 4);
  }

  // Tower, left of the front seen from the square.
  const tx = -13.1,
    tz = -3.1,
    H = 2.42;
  box('base', tx - H - 0.12, FOOT, tz + H + 0.12, tx + H + 0.12, 1.6, tz - H - 0.12, plinth);
  const corners = [
    [tx - H, tz + H],
    [tx + H, tz + H],
    [tx + H, tz - H],
    [tx - H, tz - H],
  ].map(([x, z]) => [x, z + O]);
  const stages = [
    { y: 11.85, top: 15.6, w: 0.84, n: 2, step: 0.98, b: 12.15, t: 14.3 },
    { y: 15.6, top: 19, w: 0.68, n: 3, step: 0.84, b: 15.9, t: 17.95 },
    { y: 19, top: 21.4, w: 0.58, n: 4, step: 0.74, b: 19.25, t: 20.95 },
  ];
  const thick = 0.45;
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % 4];
    const T = wallFace(a, b);
    const M = T.length / 2;
    plain(T, 0, T.length, 1.6, 11.85, 0, brick);
    if (level)
      for (const [y0, y1] of [
        [4.7, 6.3],
        [8.7, 10.4],
      ]) {
        const w = { u: M, w: 0.34, b: y0, t: y1 };
        flat(out, T, w, 0.02, 'dark', night, 4);
        if (level > 1) hood(out, T, w, 0, shade, 4, 0.12, 0.08);
      }
    for (const g of stages) {
      const list = Array.from({ length: g.n }, (_, k) => ({
        u: M + (k - (g.n - 1) / 2) * g.step,
        w: g.w,
        b: g.b,
        t: g.t,
      }));
      if (level > 1) {
        arches(out, T, 0, T.length, g.y, g.top, 0, list, brick, { seg: 4, reveal: thick });
        const inner = facade(T.P(T.length, 0, -thick).filter((_, k) => k !== 1), T.along.map((v) => -v));
        arches(
          out,
          inner,
          thick,
          T.length - thick,
          g.y,
          g.top,
          0,
          list.map((w) => ({ ...w, u: T.length - w.u })).reverse(),
          shade,
          { seg: 4, reveal: 0 },
        );
        for (const w of list) hood(out, T, { ...w, b: undefined }, 0, shade, 4, 0.12, 0.08);
        const s0 = list[0].u - g.w / 2 - 0.14,
          s1 = list.at(-1).u + g.w / 2 + 0.14;
        const y = g.t - g.w / 2 - 0.06;
        for (const [p, q] of [
          [0, s0],
          [s1, T.length],
        ])
          fbox(out, 'trim', T, p, q, y - 0.06, y + 0.08, 0, 0.09, course, { bottom: true });
      } else {
        plain(T, 0, T.length, g.y, g.top, 0, brick);
        for (const w of list) flat(out, T, w, 0.03, 'dark', night, level ? 3 : 2);
      }
      fbox(out, 'trim', T, -0.14, T.length + 0.14, g.y - 0.16, g.y + 0.14, 0, 0.16, course, { bottom: true });
      if (level > 1)
        for (let k = 0; k < 9; k++) {
          const u = ((k + 0.5) * T.length) / 9;
          plain(T, u - 0.13, u + 0.13, g.y - 0.32, g.y - 0.16, 0.03, course, 'trim');
        }
    }
    // Flared cornice under the eaves.
    const f = 0.5;
    quad4(out, 'trim', T.P(0, 21.4, 0), T.P(T.length, 21.4, 0), T.P(T.length + f, 22.1, f), T.P(-f, 22.1, f), course);
    quad4(out, 'trim', T.P(-f, 22.1, f), T.P(T.length + f, 22.1, f), T.P(T.length + f, 22.25, f), T.P(-f, 22.25, f), soffit);
    tri(out, 'roof', T.P(-f, 22.25, f), T.P(T.length + f, 22.25, f), [tx, 24, tz + O], tile);
  });
  if (level > 1) {
    for (const y of [11.9, 15.45, 18.85])
      box('dark', tx - H + thick, y - 0.2, tz + H - thick, tx + H - thick, y, tz - H + thick, soffit, { bottom: true });
    box('dark', tx - H + thick, 21.3, tz + H - thick, tx + H - thick, 21.4, tz - H + thick, soffit, { bottom: true });
  }
  if (level) {
    const s = 0.075;
    box('metal', tx - s, 23.8, tz - s, tx + s, 26.4, tz + s, iron);
    box('metal', tx - 0.72, 25.62, tz - s, tx + 0.72, 25.78, tz + s, iron, { bottom: true });
    if (level > 1) {
      for (const [x, y] of [[-0.68, 25.7], [0.68, 25.7], [0, 26.3]])
        box('metal', tx + x - 0.15, y - 0.15, tz - s - 0.02, tx + x + 0.15, y + 0.15, tz + s + 0.02, iron, { bottom: true });
      box('trim', tx - 0.3, 23.7, tz - 0.3, tx + 0.3, 24.1, tz + 0.3, course);
      // Thin cross on the gable, seen in the photograph of 2022.
      const g = 0.25;
      box('metal', -0.05, 20.5, g - 0.05, 0.05, 22.2, g + 0.05, iron);
      box('metal', -0.45, 21.5, g - 0.05, 0.45, 21.6, g + 0.05, iron, { bottom: true });
    }
  }

  // Low link between the nave and the tower: two storeys of paired windows under a terrace.
  const lz = -3.3;
  box('base', -W - 0.05, FOOT, lz + 0.1, tx + H - 0.05, 1.6, -8.2, plinth);
  box('wall', -W, 1.6, lz, tx + H - 0.02, 8.45, -8.2, brick);
  if (level) {
    const L = front(lz),
      m = (-W + tx + H) / 2;
    box('trim', -W, 7.35, lz + 0.12, tx + H, 7.65, lz, course, { bottom: true });
    box('trim', -W, 8.35, lz + 0.1, tx + H, 8.55, lz - 0.3, course, { bottom: true });
    for (const [b, top] of [
      [1.75, 3.6],
      [4.95, 6.6],
    ])
      for (const k of [-0.48, 0.48]) {
        const w = { u: m + k, w: 0.72, b, t: top };
        flat(out, L, w, 0.03, 'window', glass, 4);
        if (level > 1) hood(out, L, { ...w, b: undefined }, 0, shade, 4, 0.12, 0.1);
      }
    if (level > 1)
      for (const b of [1.75, 4.95]) fbox(out, 'stone', L, m - 0.07, m + 0.07, b, b + 1.35, 0.03, 0.16, pale);
  }

  // Baptistery: an eight-sided chapel right of the front, with a small tiled link.
  const bx = 13.8,
    bz = -3.3,
    r = 3.47;
  const oct = (q) =>
    Array.from({ length: 8 }, (_, i) => {
      const w = Math.PI / 8 - (i * Math.PI) / 4,
        k = q / Math.cos(Math.PI / 8);
      return [bx + k * Math.cos(w), O + bz + k * Math.sin(w)];
    });
  const ring = oct(r),
    foot = oct(r + 0.12),
    eaves = oct(r + 0.42);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    const B = wallFace(ring[i], ring[j]);
    const L = B.length;
    const K = wallFace(foot[i], foot[j]);
    plain(K, 0, K.length, FOOT, 1.6, 0, plinth, 'base');
    to(out, 'base', [K.P(0, 1.6, 0), K.P(K.length, 1.6, 0), B.P(L, 1.6, 0), B.P(0, 1.6, 0)], [0, 1, 0], plinth);
    const pair = [-0.47, 0.47].map((k) => ({ u: L / 2 + k, w: 0.68, b: 6.45, t: 7.85 }));
    plain(B, 0, L, 1.6, 6.15, 0, brick);
    if (level > 1) {
      arches(out, B, 0, L, 6.15, 8.4, 0, pair, brick, { seg: 4, reveal: 0.2, pane: { slot: 'window', color: glass } });
      for (const w of pair) hood(out, B, { ...w, b: undefined }, 0, shade, 4, 0.12, 0.08);
      panel(out, B, 0.5, L - 0.5, 2.3, 5.6, 0);
    } else {
      plain(B, 0, L, 6.15, 8.4, 0, brick);
      if (level) for (const w of pair) flat(out, B, w, 0.03, 'window', glass, 2);
      else plain(B, 0.35, L - 0.35, 6.45, 7.75, 0.03, glass, 'window');
    }
    fbox(out, 'trim', B, -0.05, L + 0.05, 6.02, 6.24, 0, 0.12, course, { bottom: true });
    const e = eaves[i],
      g = eaves[j];
    quad4(out, 'trim', B.P(0, 8.4, 0), B.P(L, 8.4, 0), [g[0], 8.72, g[1]], [e[0], 8.72, e[1]], course);
    quad4(out, 'trim', [e[0], 8.72, e[1]], [g[0], 8.72, g[1]], [g[0], 8.86, g[1]], [e[0], 8.86, e[1]], soffit);
    tri(out, 'roof', [e[0], 8.86, e[1]], [g[0], 8.86, g[1]], [bx, 10.9, bz + O], tile);
  }
  box('base', W, FOOT, -1.8, bx - r + 1.2, 1.6, -7, plinth);
  box('wall', W, 1.6, -1.9, bx - r + 1, 5.05, -7, brick);
  to(out, 'roof', [[W, 5.05, O - 1.65], [bx - r + 1, 5.05, O - 1.65], [bx - r + 1, 6.3, O - 5.5], [W, 6.3, O - 5.5]], [0, 2, 1], tile);
  if (level) {
    // Rear slope and ends of the link roof, and the terrace in front of the link.
    const xl = bx - r + 1;
    to(out, 'roof', [[W, 6.3, O - 5.5], [xl, 6.3, O - 5.5], [xl, 5.03, O - 7.1], [W, 5.03, O - 7.1]], [0, 1, -1], tile);
    to(out, 'trim', [[xl, 5.03, O - 1.7], [xl, 6.3, O - 5.5], [xl, 5.03, O - 7.1]], [1, 0, 0], course);
    box('steps', W - 0.1, FOOT, 0.3, xl - 0.1, 0.9, -1.85, tread);
    const L = front(-1.9);
    for (const k of [-0.42, 0.42]) {
      const w = { u: 9.15 + k, w: 0.62, b: 1.8, t: 3.45 };
      flat(out, L, w, 0.03, 'window', glass, 4);
      if (level > 1) hood(out, L, { ...w, b: undefined }, 0, shade, 4, 0.12, 0.08);
    }
  }
}

const over = ['base', 'wall', 'trim', 'stone', 'roof', 'dark', 'window', 'metal'];
export const buildSkyline = layered((out) => make(out, 0), { over });
export const buildDistrict = layered((out) => make(out, 1), { over });
export const buildMaster = layered((out) => make(out, 2), { over });
