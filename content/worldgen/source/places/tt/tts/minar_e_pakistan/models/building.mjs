/**
 * Minar-e-Pakistan in Lahore, finished in 1968 to the design of Nasreddin Murat-Khan: a 62 m tower of ten white ribs that
 * spring from ten arched legs through a flower of ten petals, with two galleries and a steel dome. It stands on a red stone
 * star, a round terrace between two sunken crescent pools (one green, one red) and two rough stone platforms.
 *
 * Everything is described in polar form round the tower: angle 0 looks along +Z to the south corner of the platform and
 * grows towards +X (east). Y = 0 is the lawn. Radii come from a picture taken straight down, heights from a frontal one
 * scaled on the published 62 m.
 */
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, lathe, outwardRing, pointedArch, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  white: { slot: 'wall', graph: 'stone_marble', roughness: 0.75 },
  shell: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9 },
  pave: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
  steel: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.4, metalness: 0.5 },
};
const WHITE = rgb('e6e1d6'),
  BEIGE = rgb('d2c4ae'),
  UNDER = rgb('c6b8a2'),
  KERB = rgb('bdb2a0'),
  RUBBLE = rgb('a0958a'),
  LOWER = rgb('a39a92'),
  UPPER = rgb('958a84'),
  DISC = rgb('8b867a'),
  RED = rgb('9a7a72'),
  ROSE = rgb('a58a86'),
  WINE = rgb('8f7480'),
  GREEN = rgb('8c957c'),
  TEAL = rgb('6f9088'),
  NIGHT = rgb('2f383c'),
  GAP = rgb('353433'),
  STAIR = rgb('b9ac98'),
  VAULT = rgb('6e5038'),
  STEEL = rgb('6f7371'),
  RIB = rgb('b8bcb8'),
  DOOR = rgb('7c3a34'),
  FLAG = rgb('1f5a3a');

const TAU = Math.PI * 2;

/** The value for a detail level: 0 skyline, 1 district, 2 street, 3 closeup. */
const pick = (detail, ...values) => values[detail];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A regular polygon round [x, z]. */
const ngon = ([x, z], r, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = turn - (i / n) * TAU;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });

/** A ring moved outward by d with mitred corners; negative d moves it in. */
function offset(ring, d) {
  const r = outwardRing(ring);
  if (d === 0) return r;
  const n = r.length;
  const side = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return r.map((p, i) => {
    const m = side(r[(i + n - 1) % n], p),
      k = side(p, r[(i + 1) % n]);
    const s = d / (1 + m[0] * k[0] + m[1] * k[1]);
    return [p[0] + (m[0] + k[0]) * s, p[1] + (m[1] + k[1]) * s];
  });
}

/** The walls between matching rings at rising heights: rows of [ring, y, color, slot]. */
function skin(out, slot, rows, color) {
  for (let j = 0; j + 1 < rows.length; j++) {
    const [r, y] = rows[j],
      [R, Y, c = color, s = slot] = rows[j + 1];
    for (let i = 0; i < r.length; i++) {
      const k = (i + 1) % r.length;
      quad4(out, s, [r[i][0], y, r[i][1]], [r[k][0], y, r[k][1]], [R[k][0], Y, R[k][1]], [R[i][0], Y, R[i][1]], c);
    }
  }
}

/** A flat top over any ring, facing up. */
function lid(out, slot, ring, y, color) {
  if (
    !out.addCap(slot, 'palette:#ffffff', outwardRing(ring), [], () => y, [0, 1, 0], (p) => p, color)
  )
    throw new Error('lid: cap failed');
}

/** A moulding run round a ring: profile of [offset, y, color, slot], closed by a lid on request. */
function mould(out, slot, ring, profile, color, { top = false, topColor = color, topSlot = slot } = {}) {
  const rows = profile.map(([d, y, c, s]) => [offset(ring, d), y, c, s]);
  skin(out, slot, rows, color);
  if (top) lid(out, topSlot, rows.at(-1)[0], rows.at(-1)[1], topColor);
}

/** The facade of every side of a ring, with its length. */
const faces = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
const arch = ({ u = 0, half, low, spring, rise = half, round = false }, steps) => [
  [u - half, low],
  ...(round ? roundArch(half, steps * 2) : pointedArch(half, rise, steps)).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];

/** A wall panel u0..u1, y0..y1 with arched holes standing side by side in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], holes, d, color) {
  let from = u0;
  for (const hole of holes) {
    const inner = hole.slice(1, -1);
    const [left, low] = hole[0],
      right = hole.at(-1)[0];
    if (left > from + 0.005) flat(out, slot, F, from, left, y0, y1, d, color);
    if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
    for (let i = 0; i + 1 < inner.length; i++) {
      const [a, y] = inner[i],
        [b, Y] = inner[i + 1];
      if (b - a < 1e-4) continue;
      quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
    }
    from = right;
  }
  if (u1 > from + 0.005) flat(out, slot, F, from, u1, y0, y1, d, color);
}

/** The reveal of an arch: front edge at dA, back at dB. */
function reveal(out, slot, F, hole, dA, dB, color) {
  for (let i = 0; i + 1 < hole.length; i++)
    quad4(out, slot, F.P(...hole[i], dA), F.P(...hole[i], dB), F.P(...hole[i + 1], dB), F.P(...hole[i + 1], dA), color);
}

/** The outline filled in: glass, a screen or the darkness of a doorway. */
const pane = (out, slot, F, hole, d, color) =>
  fan(
    out,
    slot,
    hole
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** A flat moulding round an arch, `wide` metres broad and `d` proud of the wall. */
function archivolt(out, slot, F, a, wide, steps, d, color) {
  const inner = arch(a, steps),
    outer = arch({ ...a, half: a.half + wide, rise: (a.rise ?? a.half) + wide * 1.15 }, steps);
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** A turned body: lathe with one radius per layer. */
const turn = (out, slot, at, layers, sides, color, options) =>
  lathe(
    out,
    slot,
    at,
    layers.map(([y, r]) => [y, r, r]),
    sides,
    color,
    options,
  );

/** A flat cap over a star-shaped ring, as triangles round its middle: safe where a stepped outline has corners in line. */
function star(out, slot, ring, [x, z], y, color, up = true) {
  const r = outwardRing(ring);
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length];
    if (up) tri(out, slot, [x, y, z], [p[0], y, p[1]], [q[0], y, q[1]], color);
    else tri(out, slot, [x, y, z], [q[0], y, q[1]], [p[0], y, p[1]], color);
  });
}

/** A thin four-sided bar from p to q, half as thick as a at p and b at q. */
function rod(out, slot, p, q, a, b, color) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    l = Math.hypot(...d);
  const u = d.map((v) => v / l);
  const s = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const cross = (m, n) => [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]];
  const v = cross(u, s),
    k = Math.hypot(...v),
    e = v.map((t) => t / k),
    f = cross(u, e);
  const at = (o, w, i) => [0, 1, 2].map((j) => o[j] + w * ([1, 0, -1, 0][i % 4] * e[j] + [0, 1, 0, -1][i % 4] * f[j]));
  for (let i = 0; i < 4; i++) {
    if (b < 0.004) tri(out, slot, at(p, a, i), at(p, a, i + 1), q, color);
    else quad4(out, slot, at(p, a, i), at(p, a, i + 1), at(q, b, i + 1), at(q, b, i), color);
  }
}

const LOW = 0.3, // paved walk
  D = 2.3, // lower platform
  C = 3.6, // upper platform
  A = 5.5, // round terrace
  S = 6; // the star, foot of the tower
const FAR = -1.2;
const rad = (a) => (a * Math.PI) / 180;
const at = (a, r, y, s = 0) => [r * Math.sin(rad(a)) + s * Math.cos(rad(a)), y, r * Math.cos(rad(a)) - s * Math.sin(rad(a))];
const ringOf = (angles, r) => angles.map((a) => at(a, typeof r === 'function' ? r(a) : r, 0)).map(([x, , z]) => [x, z]);
const round = (n, from = 0) => Array.from({ length: n }, (_, i) => from + (i * 360) / n);
/** The flat ring between two matching outlines, facing up. */
function annulus(out, slot, inner, outer, y, color, skip = () => false) {
  for (let i = 0; i < inner.length; i++) {
    const k = (i + 1) % inner.length;
    if (skip(i)) continue;
    const p = ([x, z]) => [x, y, z];
    quad4(out, slot, p(inner[i]), p(outer[i]), p(outer[k]), p(inner[k]), color);
  }
}
/** A profile of [r, y, color] turned round the axis: outside when it rises, inside when it falls. */
function revolve(out, slot, profile, n, color, from = 0) {
  const turns = round(n, from);
  for (let j = 0; j + 1 < profile.length; j++) {
    const [r, y] = profile[j],
      [R, Y, c = color] = profile[j + 1];
    turns.forEach((a, i) => {
      const b = from + ((i + 1) * 360) / n;
      if (r < 1e-3) tri(out, slot, at(a, 0, y), at(b, R, Y), at(a, R, Y), c);
      else if (R < 1e-3) tri(out, slot, at(a, r, y), at(b, r, y), at(a, 0, Y), c);
      else quad4(out, slot, at(a, r, y), at(b, r, y), at(b, R, Y), at(a, R, Y), c);
    });
  }
}
/** A flat rib standing in the plane of angle a: matching outer and inner curves of [r, y, half width]. */
function fin(out, slot, a, outer, inner, color, { back = true, cap = false } = {}) {
  for (let i = 0; i + 1 < outer.length; i++) {
    const [r, y, w] = outer[i],
      [R, Y, W] = outer[i + 1],
      [q, h] = inner[i],
      [Q, H] = inner[i + 1];
    quad4(out, slot, at(a, r, y, -w), at(a, r, y, w), at(a, R, Y, W), at(a, R, Y, -W), color);
    quad4(out, slot, at(a, r, y, w), at(a, q, h, w), at(a, Q, H, W), at(a, R, Y, W), color);
    quad4(out, slot, at(a, q, h, -w), at(a, r, y, -w), at(a, R, Y, -W), at(a, Q, H, -W), color);
    if (back) quad4(out, slot, at(a, q, h, w), at(a, q, h, -w), at(a, Q, H, -W), at(a, Q, H, W), color);
  }
  if (cap) {
    const [r, y, w] = outer.at(-1),
      [q, h] = inner.at(-1);
    quad4(out, slot, at(a, r, y, -w), at(a, r, y, w), at(a, q, h, w), at(a, q, h, -w), color);
  }
}
/** A block lying along angle a: radii r0..r1, sideways s0..s1. */
function block(out, slot, a, r0, r1, s0, s1, y0, y1, color, top = color) {
  const q = (r, y, s) => at(a, r, y, s);
  quad4(out, slot, q(r1, y0, s0), q(r1, y0, s1), q(r1, y1, s1), q(r1, y1, s0), color);
  quad4(out, slot, q(r0, y0, s1), q(r0, y0, s0), q(r0, y1, s0), q(r0, y1, s1), color);
  quad4(out, slot, q(r1, y0, s1), q(r0, y0, s1), q(r0, y1, s1), q(r1, y1, s1), color);
  quad4(out, slot, q(r0, y0, s0), q(r1, y0, s0), q(r1, y1, s0), q(r0, y1, s0), color);
  quad4(out, slot, q(r0, y1, s0), q(r1, y1, s0), q(r1, y1, s1), q(r0, y1, s1), top);
}

// ---- the platforms ----
const EAST = 55, // the two straight sides that meet in the south corner
  WEST = -39.5,
  TIP = (EAST + WEST) / 2;
const wedge = (r) => (a) => (a > WEST && a < EAST ? r / Math.cos(rad(a > TIP ? EAST - a : a - WEST)) : r);
const upper = (a) => (Math.abs(a) < 29 ? Math.min(38 / Math.cos(rad(29 - Math.abs(a))), 40.6 / Math.cos(rad(a))) : 38);
const BRIDGES = [-72, 0, 72];
const WIDE = [-144, -72, 72, 144].map((a) => ({ a, half: 14, r: 46.9, end: 50.1 })); // steps to the lower platform
const NARROW = [{ a: 180, half: 11, r: 36.2, end: 39 }, ...[-85, -59, 59, 85].map((a) => ({ a, half: 1.9, r: 35.8, end: 38.3 }))];
const within = (list, a) => list.find((f) => Math.abs(((a - f.a + 540) % 360) - 180) < f.half);
const lowEdge = (steps) => (a) => (steps && within(WIDE, a) ? within(WIDE, a).r : wedge(48.75)(a));
const highEdge = (steps) => (a) => (steps && within(NARROW, a) ? within(NARROW, a).r : upper(a));
/** Angles for the platform outlines: an even round plus every corner and both ends of every flight. */
function turnsFor(d) {
  const list = round(pick(d, 14, 24, 40, 72), d ? -180 : -178).filter((a) => a < 180);
  const fixed = [EAST, WEST, TIP];
  if (d) fixed.push(29, -29, 16, -16);
  if (d > 1) for (const f of [...WIDE, ...NARROW]) for (const e of [-f.half - 0.03, -f.half + 0.03, f.half - 0.03, f.half + 0.03]) fixed.push(((f.a + e + 540) % 360) - 180);
  const out = [...fixed];
  for (const a of list) if (!fixed.some((b) => Math.abs(a - b) < pick(d, 9, 5, 2.2, 1.2))) out.push(a);
  return out.sort((a, b) => a - b);
}
function flight(out, { a, half, r, end }, y0, y1, n, d, color) {
  const m = Math.max(1, Math.round((half * 2) / pick(d, 0, 0, 14, 5)));
  const turns = Array.from({ length: m + 1 }, (_, i) => a - half + (half * 2 * i) / m);
  const step = (end - r) / n,
    rise = (y1 - y0) / n;
  for (let i = 0; i < m; i++)
    for (let k = 0; k < n; k++) {
      const R = end - step * k,
        q = k === n - 1 ? r : R - step,
        [b, c] = [turns[i], turns[i + 1]],
        y = y0 + rise * k;
      quad4(out, 'pave', at(b, R, y - (k ? 0 : 0.5)), at(c, R, y - (k ? 0 : 0.5)), at(c, R, y + rise), at(b, R, y + rise), RUBBLE);
      quad4(out, 'pave', at(b, q, y + rise), at(b, R, y + rise), at(c, R, y + rise), at(c, q, y + rise), color);
    }
  for (const s of [-1, 1]) block(out, 'pave', a + s * (half + 0.15), r - 0.1, end + 0.25, -0.22, 0.22, y0 - 0.5, y1 + 0.16, KERB);
}
function platforms(out, d) {
  const turns = turnsFor(d),
    steps = d > 1;
  const walk = ringOf(turns, wedge(54)),
    low = ringOf(turns, lowEdge(steps)),
    high = ringOf(turns, highEdge(steps));
  const walls = (ring, y0, y1, color) => skin(out, 'pave', [[ring, y0], [ring, y1]], color);
  walls(walk, FAR, LOW, KERB);
  annulus(out, 'pave', low, walk, LOW, LOWER);
  walls(low, LOW - 0.1, D, RUBBLE);
  annulus(out, 'pave', high, low, D, UPPER);
  walls(high, D - 0.1, C, RUBBLE);
  if (!d) {
    annulus(out, 'pave', ringOf(turns, 24.4), high, C, LOWER);
    const r = ringOf(round(10), 24.4);
    walls(r, C - 0.1, A, TEAL);
    lid(out, 'pave', r, A, DISC);
    return;
  }
  annulus(out, 'pave', ringOf(turns, 31.9), high, C, LOWER);
  // the pools: the red one round the whole terrace, the green one raised in it and set off to the north
  const n = pick(d, 0, 20, 36, 72),
    m = round(n),
    shift = ([x, z]) => [x, z - 3.85];
  const terrace = ringOf(m, 24.4),
    pool = ringOf(m, 27.5).map(shift),
    inside = ringOf(m, 31.45),
    rim = ringOf(m, 31.9);
  annulus(out, 'pave', terrace, inside, 2.5, ROSE);
  skin(out, 'pave', [[pool, 2.4], [pool, 3.75]], WINE);
  lid(out, 'pave', pool, 3.75, GREEN);
  skin(out, 'pave', [[terrace, 2.4], [terrace, A]], TEAL);
  lid(out, 'pave', terrace, A, DISC);
  const open = (i) => {
    const a = (m[i] + 180 / n) % 360;
    return BRIDGES.some((b) => Math.abs(((a - b + 540) % 360) - 180) < 5);
  };
  skin(out, 'pave', [[rim, C - 0.1], [rim, A - 0.15]], RUBBLE);
  skin(out, 'pave', [[inside, 2.4], [inside, A - 0.15]].reverse(), WINE);
  annulus(out, 'pave', inside, rim, A - 0.15, KERB);
  if (d > 1) {
    const lip = ringOf(m, 24),
      y = A + 0.22;
    annulus(out, 'pave', lip, terrace, y, KERB, open);
    for (let i = 0; i < n; i++) {
      if (open(i)) continue;
      const k = (i + 1) % n,
        p = ([x, z], h) => [x, h, z];
      quad4(out, 'pave', p(terrace[i], A - 0.05), p(terrace[k], A - 0.05), p(terrace[k], y), p(terrace[i], y), KERB);
      quad4(out, 'pave', p(lip[k], A - 0.05), p(lip[i], A - 0.05), p(lip[i], y), p(lip[k], y), KERB);
    }
  }
  for (const a of BRIDGES) {
    block(out, 'pave', a, 24.2, 33.2, -2.6, 2.6, 2.4, A + 0.01, RUBBLE, DISC);
    if (d < 2) continue;
    for (const s of [-1, 1]) block(out, 'pave', a, 24.1, 32, s * 2.45 - 0.2, s * 2.45 + 0.2, A - 0.05, A + 0.22, KERB);
    block(out, 'pave', a, 33.2, 33.65, -4.5, 4.5, C - 0.1, A + 0.55, KERB);
    for (const s of [-1, 1])
      for (let k = 0, q = pick(d, 0, 0, 3, 6); k < q; k++) block(out, 'pave', a, 32, 33.2, s > 0 ? 2.6 : -2.6 - (1.8 * (q - k)) / q, s > 0 ? 2.6 + (1.8 * (q - k)) / q : -2.6, C - 0.1, C + ((A - C) * (k + 1)) / (q + 1), RUBBLE, KERB);
  }
  if (steps) {
    for (const f of WIDE) flight(out, f, LOW, D, d === 3 ? 8 : 4, d, LOWER);
    for (const f of NARROW) flight(out, f, D, C, d === 3 ? 5 : 3, d, LOWER);
  }
  corner(out, d);
  starFloor(out, d);
}
/** The raised quarter round in the south corner, with its flagpoles. */
function corner(out, d) {
  const K = at(TIP, wedge(48.75)(TIP) - 0.01, 0);
  const n = pick(d, 0, 4, 6, 14),
    y = D + 1.4;
  // the two straight sides run back from the corner towards the round
  const side = (a) => [Math.cos(rad(a)), -Math.sin(rad(a))];
  const e = side(EAST),
    w = side(WEST).map((v) => -v);
  const arc = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * Math.PI * 0.5,
      u = Math.cos(t),
      v = Math.sin(t);
    return [K[0] + 17.5 * (e[0] * u + w[0] * v), K[2] + 17.5 * (e[1] * u + w[1] * v)];
  });
  const ring = outwardRing([[K[0], K[2]], ...arc]);
  mould(out, 'pave', ring, d > 1 ? [[0, LOW - 0.1], [0, y - 0.2], [0.08, y - 0.18, KERB], [0.08, y + 0.3, KERB], [-0.35, y + 0.3, KERB], [-0.35, y, KERB]] : [[0, LOW - 0.1], [0, y]], RUBBLE, { top: true, topColor: LOWER });
  if (d < 2) return;
  for (const [i, p] of [[1, arc[1]], [2, arc[n - 1]]]) {
    const q = [p[0] * 1.03, p[1] * 1.03];
    turn(out, 'steel', q, [[y - 0.1, 0.12], [y + 13, 0.06], [y + 13.2, 0]], d === 3 ? 6 : 4, RIB);
    if (i === 1) continue;
    for (const [a, b, c] of [[0.08, 0.7, WHITE], [0.7, 2.8, FLAG]])
      quad4(out, 'dark', [q[0] + a, y + 11, q[1]], [q[0] + b, y + 11, q[1] + 0.02], [q[0] + b, y + 12.8, q[1] + 0.02], [q[0] + a, y + 12.8, q[1]], c);
  }
  // a round bed at the end of the eastern steps
  const bed = at(EAST - 0.6, 47.2, 0);
  turn(out, 'pave', [bed[0], bed[2]], [[D - 0.1, 1.6], [D + 0.6, 1.6], [D + 0.6, 1.3], [D + 0.45, 1.3], [D + 0.45, 0]], d === 3 ? 16 : 8, RUBBLE);
}
const TIPS = [36, 108, 180, 252, 324];
function starFloor(out, d) {
  const ring = TIPS.flatMap((a) => [at(a, 24, 0), at(a + 36, 13.6, 0)]).map(([x, , z]) => [x, z]);
  skin(out, 'pave', [[ring, A - 0.05], [ring, S]], KERB);
  star(out, 'pave', ring, [0, 0], S, RED);
  if (d < 2) return;
  if (d === 3)
    for (const a of TIPS)
      for (const s of [-1, 1]) {
        const p = at(a + 36, 13.6, 0),
          q = at(a + 36 + s * 36, 24, 0),
          l = Math.hypot(q[0] - p[0], q[2] - p[2]),
          t = [(q[0] - p[0]) / l, (q[2] - p[2]) / l];
        const F = s > 0 ? facade([p[0], p[2]], t) : facade([p[0] + t[0] * 4.6, p[2] + t[1] * 4.6], [-t[0], -t[1]]);
        for (const k of [1, 2]) fbox(out, 'pave', F, 0, 4.6, A - 0.05, S - 0.17 * k, 0, 0.36 * k, KERB);
      }
  // the polished floor under the flower
  revolve(out, 'dark', [[10.25, S - 0.05], [10.25, S + 0.05], [0, S + 0.05]], d === 3 ? 40 : 20, NIGHT);
  if (d === 3) {
    revolve(out, 'white', [[10.4, S - 0.05], [10.4, S + 0.09], [10.05, S + 0.09]], 40, WHITE);
    for (let i = 0; i < 10; i++) {
      const strip = (a, r, b, R) => {
        const p = at(a, r, S + 0.08),
          q = at(b, R, S + 0.08),
          l = Math.hypot(q[0] - p[0], q[2] - p[2]),
          n = [(-(q[2] - p[2]) / l) * 0.07, ((q[0] - p[0]) / l) * 0.07];
        quad4(out, 'white', [p[0] - n[0], p[1], p[2] - n[1]], [p[0] + n[0], p[1], p[2] + n[1]], [q[0] + n[0], q[1], q[2] + n[1]], [q[0] - n[0], q[1], q[2] - n[1]], WHITE);
      };
      strip(TURN + 36 * i + 18, 3, TURN + 36 * i + 54, 10.05);
      strip(TURN + 36 * i + 18, 3, TURN + 36 * i - 18, 10.05);
    }
  }
}

// ---- the tower ----
const TURN = 21; // angle of the first rib
const RIBS = Array.from({ length: 10 }, (_, i) => TURN + 36 * i);
/** Outline of the legs and the flower: [height over the star, radius]. */
const SEAM = [[0, 11.8], [0.45, 10.6], [1.1, 9.35], [2.5, 7.8], [3.4, 7.05], [4.4, 6.45], [5.2, 6.2], [6.1, 6.25], [7, 6.75], [7.6, 7.65], [8, 8.7], [8.2, 9.35]];
/** Outer edge of the ten ribs above the flower. */
const EDGE = [[8.55, 9.2], [8.7, 7.7], [8.95, 6.2], [9.3, 5.15], [9.9, 4.5], [11, 4.12], [14.9, 3.7], [19, 3.2], [24.7, 2.84], [31.4, 2.55], [38.7, 2.42]];
const BACK = [[8.1, 9], [8.1, 7.4], [8.1, 5.6], [8.1, 4.2], [9.2, 3.5], [11, 3.25], [14.9, 2.95], [19, 2.55], [24.7, 2.25], [31.4, 2], [38.7, 1.88]];
const along = (table, h) => {
  const i = Math.max(1, table.findIndex(([y]) => y >= h)),
    [a, r] = table[i - 1],
    [b, q] = table[i < 1 ? table.length - 1 : i];
  return r + ((q - r) * (h - a)) / (b - a);
};
function flower(out, d) {
  const half = 0.7; // part of a bay that the arch takes up
  const m = pick(d, 0, 2, 4, 8);
  const across = [-1, ...Array.from({ length: m + 1 }, (_, i) => half * ((2 * i) / m - 1)), 1];
  const rows = d === 3 ? [4.4, 5.2, 6.1, 7, 7.6, 8, 8.2] : d === 2 ? [4.4, 5.6, 7, 7.7, 8.2] : [4.4, 6.1, 8.2];
  const swell = (h) => (h < 6 ? -0.18 : 0.75 * Math.pow((h - 6) / 2.2, 1.5)),
    lift = (h) => (h < 6 ? 0 : 0.6 * Math.pow((h - 6) / 2.2, 2));
  const P = (a, h, v, back = 0, up = 0) => at(a + v * 18, along(SEAM, h) + swell(h) * (1 - v * v) - back, S + h + lift(h) * (1 - v * v) + up);
  const head = (v) => (Math.abs(v) >= half ? 3 : 3 + 1.25 * Math.sqrt(1 - (v / half) ** 2));
  for (const a of RIBS.map((r) => r + 18))
    for (let i = 0; i + 1 < across.length; i++) {
      const v = across[i],
        w = across[i + 1];
      quad4(out, 'shell', P(a, head(v), v), P(a, head(w), w), P(a, 4.4, w), P(a, 4.4, v), BEIGE);
      for (let j = 0; j + 1 < rows.length; j++) quad4(out, 'shell', P(a, rows[j], v), P(a, rows[j], w), P(a, rows[j + 1], w), P(a, rows[j + 1], v), rows[j] >= 7 ? UNDER : BEIGE);
      // the lip and the hollow upper side
      const top = [[0, 0.16], [1.3, -0.12], [3.4, -0.5]];
      quad4(out, 'shell', P(a, 8.2, v), P(a, 8.2, w), P(a, 8.2, w, 0, 0.16), P(a, 8.2, v, 0, 0.16), WHITE);
      for (let k = 0; k + 1 < (d > 1 ? 3 : 2); k++) {
        const [b, y] = top[k],
          [c, z] = top[d > 1 ? k + 1 : 2];
        quad4(out, 'shell', P(a, 8.2, v, c, z), P(a, 8.2, v, b, y), P(a, 8.2, w, b, y), P(a, 8.2, w, c, z), BEIGE);
      }
      const e = along(SEAM, 8.2) - 3.4;
      quad4(out, 'shell', at(a + v * 18, 1.6, S + 7.75), P(a, 8.2, v, 3.4, -0.5), P(a, 8.2, w, 3.4, -0.5), at(a + w * 18, 1.6, S + 7.75), e ? BEIGE : UNDER);
      if (d < 2) continue;
      if (Math.abs(v + w) < 2 * half) quad4(out, 'white', P(a, head(v), v), P(a, head(v), v, 0.55), P(a, head(w), w, 0.55), P(a, head(w), w), WHITE);
      quad4(out, 'shell', P(a, head(w), w, 0.55), P(a, head(v), v, 0.55), P(a, 4.4, v, 0.55), P(a, 4.4, w, 0.55), VAULT);
    }
  // the legs: a broad beige back that grows into the arches, with a white edge running up the seam
  const foot = d === 3 ? [0.5, 1.1, 2.5, 3.05] : d === 2 ? [0.5, 1.6, 3.05] : [0.5, 3.05];
  for (const a of RIBS) {
    const skirt = (r, w) => [[11.8 + r, S - 0.1, w], [11.8 + r, S + 0.3, w]];
    const under = foot.map((h) => [along(SEAM, h) - 0.75 - 0.3 / (h + 0.4), S + h]);
    fin(out, 'shell', a, [...skirt(0, 0.4), ...foot.map((h) => [along(SEAM, h), S + h, 0.42 + 0.085 * h])], [[9.4, S - 0.1], [9.4, S + 0.2], ...under], d > 1 ? BEIGE : WHITE);
    if (d < 2) continue;
    const edge = [...skirt(0.07, 0.42), ...[...foot.slice(0, -1), 4.2].map((h) => [along(SEAM, h) + 0.07, S + h + 0.05, Math.max(0.11, 0.4 - 0.1 * h)])];
    fin(out, 'white', a, edge, edge.map(([r, y]) => [r - 0.3, y - 0.12]), WHITE, { back: false });
    const line = (d === 3 ? [4.2, 5.2, 6.1, 7, 7.6, 8, 8.2] : [4.2, 5.6, 7, 7.7, 8.2]).map((h) => [along(SEAM, h) + 0.1, S + h, 0.11]);
    fin(out, 'white', a, line, line.map(([r, y]) => [r - 0.3, y]), WHITE, { back: false });
  }
  // the vault over the drum in the middle
  if (d > 1) {
    revolve(out, 'shell', [[1.7, S + 3.1], [2.6, S + 4.5], [4, S + 5], [5.85, S + 4.3]], d === 3 ? 30 : 10, VAULT, TURN + 18);
    revolve(out, 'white', [[2.2, S], [1.95, S + 3.2], [1.6, S + 3.25]], d === 3 ? 20 : 10, WHITE);
    const F = facade(at(18, 2.24, 0).filter((_, i) => i !== 1), [Math.cos(rad(18)), -Math.sin(rad(18))]);
    if (d === 3) {
      fbox(out, 'white', F, -0.62, 0.62, S + 0.05, S + 2.3, -0.3, 0.02, KERB);
      flat(out, 'dark', F, -0.45, 0.45, S + 0.06, S + 2.15, 0.08, DOOR);
    }
  } else revolve(out, 'dark', [[2.2, S], [1.95, S + 4.4]], 6, GAP);
}
function shaft(out, d) {
  const every = d === 3 ? EDGE.map((_, i) => i) : d === 2 ? [0, 2, 4, 6, 8, 10] : [0, 3, 6, 8, 10];
  const wide = (h) => 0.35 - 0.0027 * h;
  const gallery = (r, y, base) => {
    const n = pick(d, 0, 10, 20, 40);
    revolve(out, 'shell', d > 1 ? [[1.5, y], [r - 0.35, y + 0.1, UNDER], [r - 0.2, y + 0.25], [r, y + 1.32], [r, y + 1.45, WHITE], [r - 0.2, y + 1.45, WHITE], [r - 0.3, y + 0.6], [base, y + 0.6]] : [[base, y - 0.4], [r - 0.2, y], [r, y + 1.45], [base, y + 1.45]], n, BEIGE);
  };
  for (const a of RIBS) {
    const o = every.map((i) => [EDGE[i][1], S + EDGE[i][0], wide(EDGE[i][0])]),
      b = every.map((i) => [BACK[i][1], S + BACK[i][0]]);
    fin(out, 'white', a, [...o, [2.42, S + 41.4, 0.24]], [...b, [1.88, S + 41.4]], WHITE, { back: d === 3 });
    if (d > 1) {
      const k = d === 3 ? [[38.6, 2.52], [39.7, 2.62], [40.5, 2.88], [41.1, 3.26], [41.6, 3.52], [42.1, 3.62]] : [[38.6, 2.5], [40.3, 2.8], [41.3, 3.4], [42.1, 3.6]];
      fin(out, 'white', a, k.map(([h, r]) => [r, S + h, 0.21]), k.map(([h, r]) => [Math.min(r - 0.15, 2.4 + Math.max(0, h - 41.2) * 1.2), S + h]), WHITE, { back: false, cap: true });
      fin(out, 'white', a, [[2.2, S + 41.9, 0.21], [2.12, S + 49, 0.2], [2.5, S + 49.5, 0.2], [2.62, S + 50.1, 0.2]], [[1.75, S + 41.9], [1.7, S + 49], [1.7, S + 49.5], [2.3, S + 50.1]], WHITE, { back: d === 3, cap: true });
    } else fin(out, 'white', a, [[2.2, S + 41.9, 0.24], [2.12, S + 49.5, 0.24]], [[1.6, S + 41.9], [1.6, S + 49.5]], WHITE, { back: false });
  }
  // the dark core with its winding stair
  const n = pick(d, 0, 8, 12, 24);
  revolve(out, 'dark', [[1.85, S + 7.7], [1.6, S + 24.7], [1.55, S + 41.4]], n, GAP);
  revolve(out, 'dark', [[1.5, S + 41.9], [1.5, S + 49.4]], n, GAP);
  if (d === 3) {
    const part = 24;
    for (let i = 0; i < 13.6 * part; i++) {
      const h = 9 + (i / part) * 2.9;
      if (h > 41 && h < 42.4) continue;
      const r = (h < 41 ? along([[7.7, 1.85], [24.7, 1.6], [41.4, 1.55]], h) : 1.5) + 0.05,
        a = -(i * 360) / part,
        b = a - 360 / part,
        H = h + 2.9 / part;
      if (H > 49) break;
      quad4(out, 'shell', at(b, r, S + H), at(a, r, S + h), at(a, r, S + h + 0.42), at(b, r, S + H + 0.42), STAIR);
    }
    for (const a of RIBS)
      for (const s of [-0.62, 0.62]) {
        const q = (h, r) => [r, S + h, 0.13];
        const p = [q(8, 2.35), q(19, 1.98), q(24.7, 1.86)];
        fin(out, 'white', a + (s * 18) / 1.6, p, p.map(([r, y]) => [r - 0.3, y]), WHITE, { back: false });
      }
  }
  // parapets and thin floors between the ribs
  const hoop = (h, H, reach, color) => {
    const r = along(EDGE, h) + reach,
      R = along(EDGE, H) + reach;
    revolve(out, 'shell', d === 3 ? [[r - 0.7, S + h], [r, S + h], [R, S + H], [R - 0.7, S + H], [r - 0.7, S + h]] : [[r, S + h], [R, S + H]], pick(d, 0, 10, 20, 40), color, TURN);
  };
  hoop(10, 11, -0.1, BEIGE);
  hoop(17.9, 19.1, -0.08, BEIGE);
  if (d > 1) {
    for (const h of [13.95, 24.7, 31.4]) hoop(h, h + 0.32, -0.12, STAIR);
    for (const h of [44.8, 46.9]) revolve(out, 'shell', [[1.4, S + h], [2, S + h], [2, S + h + 0.26], [1.4, S + h + 0.26]], pick(d, 0, 0, 10, 30), STAIR);
  }
  gallery(3.54, S + 41.3, 1.4);
  gallery(2.55, S + 49.45, 1.2);
  crown(out, d);
}
/** The lantern of six arches, the ribbed steel dome and its rod. */
function crown(out, d) {
  const n = pick(d, 4, 6, 6, 6),
    ring = ngon([0, 0], 1.62, n, 0.2),
    y0 = S + 50.9,
    y1 = S + 57.7;
  const roofed = (profile, k, color) => revolve(out, 'steel', profile, k, color);
  if (d < 2) {
    mould(out, 'white', ring, [[0, y0 - 0.5], [-0.12, y1]], WHITE);
    if (d) for (const F of faces(offset(ring, -0.05))) flat(out, 'dark', F, F.length * 0.28, F.length * 0.72, y0 + 0.3, y1 - 0.9, 0.09, GAP);
    roofed([[1.42, y1 - 0.05], [1.3, y1 + 1.2], [0.8, y1 + 2.3], [0, y1 + (d ? 2.9 : 4.2)]], pick(d, 5, 8), STEEL);
    return;
  }
  for (const F of faces(ring)) {
    const u = F.length / 2,
      a = { u, half: 0.47, low: y0 + 0.15, spring: y1 - 0.95, rise: 0.47, round: true },
      hole = arch(a, d === 3 ? 4 : 2);
    pierced(out, 'white', F, [0, F.length], [y0 - 0.4, y1], [hole], 0, WHITE);
    reveal(out, 'white', F, hole, 0, -0.3, WHITE);
    pane(out, 'dark', F, hole, -0.3, GAP);
    fbox(out, 'white', F, u - 0.47, u + 0.47, y0 + 3.3, y0 + 3.95, -0.3, -0.12, WHITE, { bottom: true });
    if (d === 3) {
      for (const s of [-1, 1]) fbox(out, 'white', F, u + s * 0.33 - 0.14, u + s * 0.33 + 0.14, y0 + 3.9, a.spring + 0.3, -0.3, -0.12, WHITE);
      archivolt(out, 'white', F, a, 0.1, 5, 0.05, WHITE);
    }
  }
  mould(out, 'white', ring, [[0, y1 - 0.01], [0.04, y1 + 0.05], [-0.25, y1 + 0.12]], WHITE, { top: true });
  const k = d === 3 ? 24 : 10;
  roofed([[1.28, y1], [1.28, y1 + 0.62], [1.36, y1 + 0.64], [1.36, y1 + 0.74], [1.3, y1 + 0.76]], k, RIB);
  const dome = [[1.3, 0.76], [1.33, 1.1], [1.26, 1.55], [1.06, 1.98], [0.72, 2.35], [0.3, 2.58], [0, 2.66]].map(([r, h]) => [r, y1 + h]);
  roofed(d === 3 ? dome : dome.filter((_, i) => i % 2 === 0), k, STEEL);
  if (d === 3)
    for (let i = 0; i < 14; i++) fin(out, 'steel', (i * 360) / 14, dome.slice(0, 6).map(([r, y]) => [r + 0.05, y + 0.02, 0.035]), dome.slice(0, 6).map(([r, y]) => [r - 0.05, y]), RIB, { back: false });
  turn(out, 'steel', [0, 0], [[y1 + 2.5, 0.1], [y1 + 2.95, 0.05], [y1 + 4.3, 0.02], [y1 + 4.35, 0]], d === 3 ? 8 : 4, STEEL);
  if (d === 3) for (const h of [2.95, 3.4]) sphere(out, 'steel', [0, y1 + h, 0], [0.13, 0.13, 0.13], RIB, 8, 6);
}
/** From far off: a ribbed column with light and dark strips. */
function far(out) {
  const rows = [[8.4, 4.6], [14.9, 3.7], [24.7, 2.84], [41.4, 2.42]];
  for (let j = 0; j + 1 < rows.length; j++)
    RIBS.forEach((a, i) => {
      if (i % 2) return;
      const [h, r] = rows[j],
        [H, R] = rows[j + 1];
      quad4(out, 'white', at(a - 20, r, S + h), at(a + 20, r, S + h), at(a + 20, R, S + H), at(a - 20, R, S + H), WHITE);
      quad4(out, 'dark', at(a + 20, r, S + h), at(a + 52, r, S + h), at(a + 52, R, S + H), at(a + 20, R, S + H), GAP);
    });
  revolve(out, 'shell', [[9.6, S - 0.1], [6.4, S + 4.4], [6.3, S + 6.1], [9.7, S + 8.4], [0, S + 8.6]], 10, BEIGE, TURN);
  revolve(out, 'shell', [[2.3, S + 41], [3.54, S + 41.4], [3.54, S + 42.7], [2.2, S + 42.8], [2.1, S + 49.3], [2.55, S + 49.6], [2.55, S + 50.9], [1, S + 50.9]], 6, BEIGE);
  crown(out, 0);
}
/** The iron fence round the walk. */
function fence(out) {
  const line = wedge(53.7);
  const turns = [...round(84, -180), EAST, WEST, TIP].sort((a, b) => a - b);
  turns.forEach((a, i) => {
    const b = turns[(i + 1) % turns.length],
      p = at(a, line(a), 0),
      q = at(b, line(b), 0);
    block(out, 'dark', a, line(a) - 0.05, line(a) + 0.05, -0.05, 0.05, LOW - 0.1, LOW + 1.7, GAP);
    if ([33, 105, 177, 249].some((g) => Math.abs(((a - (180 - g - 3) + 540) % 360) - 180) < 4)) return;
    for (const h of [0.35, 1.45]) rod(out, 'dark', [p[0], LOW + h, p[2]], [q[0], LOW + h, q[2]], 0.035, 0.035, GAP);
  });
}
function build(out, d) {
  platforms(out, d);
  if (!d) return far(out);
  flower(out, d);
  shaft(out, d);
  if (d === 3) fence(out);
}
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['white', 'shell', 'dark', 'steel', 'pave'];
export { raw };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
