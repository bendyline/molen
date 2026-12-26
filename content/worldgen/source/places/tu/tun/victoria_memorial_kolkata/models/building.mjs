/**
 * The Victoria Memorial in Kolkata, opened in 1921: William Emerson's palace of white Makrana marble. Two ranges 103 m long
 * run along the north and south sides between four domed corner towers; a central block joins them under the great dome,
 * and on the east and west a bowed colonnade closes the open court between the ranges.
 *
 * The plan has a half turn's symmetry, so one half is described and turned round. X runs east along the south front, Z
 * south; the origin is under the dome and Y = 0 is the garden, from which the marble terrace rises 1.8 m. Heights are
 * scaled from frontal photographs on the published total height.
 */
import { loft, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, pointedArch, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55, metalness: 0.4 },
  pave: { slot: 'foundation', graph: 'stone_marble', roughness: 0.85 },
};
const WHITE = rgb('dcd8cf'),
  CLEAN = rgb('e6e3dc'),
  SHADE = rgb('cac5bb'),
  LINE = rgb('b6b1a7'),
  DUSK = rgb('8d8b86'),
  GLASS = rgb('39424a'),
  DARK = rgb('26282b'),
  WOOD = rgb('6d4b38'),
  DECK = rgb('8a8179'),
  FLAGS = rgb('cfcabf'),
  BRONZE = rgb('3d4a44');

const TAU = Math.PI * 2;

/** The value for a detail level: 0 skyline, 1 district, 2 street, 3 closeup. */
const pick = (detail, ...values) => values[detail];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];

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

const scaled = (ring, [x, z], s, t = s) => ring.map(([a, b]) => [x + (a - x) * s, z + (b - z) * t]);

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

/** Straight flight on a facade frame: rises from y0 at distance d1 to y1 at d0, between u0 and u1. */
function stairs(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = -1.2) {
  for (let i = 0; i < n; i++) {
    const y = y0 + ((y1 - y0) * i) / n,
      Y = y0 + ((y1 - y0) * (i + 1)) / n;
    const d = d1 + ((d0 - d1) * i) / n,
      e = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, u0, u1, i ? y : foot, Y, d, color);
    quad4(out, slot, F.P(u0, Y, d), F.P(u1, Y, d), F.P(u1, Y, e), F.P(u0, Y, e), color);
    quad4(out, slot, F.P(u0, foot, e), F.P(u0, foot, d), F.P(u0, Y, d), F.P(u0, Y, e), color);
    quad4(out, slot, F.P(u1, foot, d), F.P(u1, foot, e), F.P(u1, Y, e), F.P(u1, Y, d), color);
  }
}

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

const box = (out, slot, x0, y0, z0, x1, y1, z1, color, bottom = false) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
const X = 51.5, // outer corners of the towers
  Z = 34.75,
  A = 4.5, // half a tower
  E = 47, // end walls of the ranges
  N = 30.2, // long walls
  C = 13, // half the open courts
  K = 15.5, // half the central block
  G = 1.8, // terrace
  TOP = 17.6;
/** Turned with the half of the building it belongs to. */
const way = (k) => (k ? ([x, z]) => [-x, -z] : (p) => p);
const run = (k, a, b) => wallFace(way(k)(a), way(k)(b));
const shift = (F, q) => ({ ...F, P: (u, y, d) => F.P(u, y, d + q) });

/** A window with its frame, sill and glazing bars; `hood` adds a small gable, `round` an arched head. */
function windowed(out, F, u, y0, y1, half, { hood = true, round = false } = {}, d) {
  const a = { u, half, low: y0, spring: round ? y1 - half : y1 - 0.01, rise: half, round: true };
  if (d < 3) {
    if (round) pane(out, 'dark', F, arch(a, 2), 0.07, GLASS);
    else flat(out, 'dark', F, u - half, u + half, y0, y1, 0.07, GLASS);
    if (d === 2 && hood) flat(out, 'marble', F, u - half - 0.3, u + half + 0.3, y1 + 0.15, y1 + 0.5, 0.12, SHADE);
    return;
  }
  if (round) {
    pane(out, 'dark', F, arch(a, 3), 0.05, GLASS);
    archivolt(out, 'marble', F, { ...a, rise: half }, 0.25, 6, 0.14, CLEAN);
    fbox(out, 'marble', F, u - half, u + half, a.spring - 0.08, a.spring + 0.08, 0, 0.13, CLEAN);
  } else flat(out, 'dark', F, u - half, u + half, y0, y1, 0.05, GLASS);
  const t = round ? a.spring : y1;
  for (const s of [-1, 1]) fbox(out, 'marble', F, u + s * (half + 0.12) - 0.12, u + s * (half + 0.12) + 0.12, y0, t, 0, 0.16, CLEAN);
  if (!round) fbox(out, 'marble', F, u - half - 0.24, u + half + 0.24, y1, y1 + 0.24, 0, 0.18, CLEAN);
  fbox(out, 'marble', F, u - half - 0.35, u + half + 0.35, y0 - 0.22, y0, 0, 0.34, SHADE, { bottom: true });
  flat(out, 'marble', F, u - 0.05, u + 0.05, y0, t, 0.11, CLEAN);
  flat(out, 'marble', F, u - half, u + half, (y0 + t) / 2 - 0.05, (y0 + t) / 2 + 0.05, 0.11, CLEAN);
  if (hood && !round) gable(out, F, u, y1 + 0.4, half + 0.5, 0.55, 0.32);
}
/** A low triangular pediment on a wall. */
function gable(out, F, u, y, half, h, d) {
  const p = [F.P(u - half, y, d), F.P(u + half, y, d), F.P(u, y + h, d)],
    q = [F.P(u - half, y, 0), F.P(u + half, y, 0), F.P(u, y + h, 0)];
  tri(out, 'marble', ...p, CLEAN);
  quad4(out, 'marble', p[1], q[1], q[2], p[2], WHITE);
  quad4(out, 'marble', q[0], p[0], p[2], q[2], WHITE);
  quad4(out, 'marble', q[0], q[1], p[1], p[0], SHADE);
}
/** A flat pillar of the upper storey with its foot and capital. */
function pilaster(out, F, u, y0, y1, w, d) {
  if (d < 3) return fbox(out, 'marble', F, u - w / 2, u + w / 2, y0, y1, 0, 0.22, CLEAN);
  fbox(out, 'marble', F, u - w / 2, u + w / 2, y0 + 0.35, y1 - 0.45, 0, 0.22, CLEAN);
  fbox(out, 'marble', F, u - w * 0.66, u + w * 0.66, y0, y0 + 0.35, 0, 0.32, WHITE);
  fbox(out, 'marble', F, u - w * 0.72, u + w * 0.72, y1 - 0.45, y1, 0, 0.36, SHADE, { bottom: true });
}
/** The mouldings of a range along a wall: plinth, string course, bracketed cornice and parapet. */
function dress(out, F, a, b, d, { hi = 0, foot = G } = {}) {
  if (!d) return;
  if (d < 2) {
    fbox(out, 'marble', F, a, b, 15.9 + hi, 16.5 + hi, 0, 0.5, SHADE, { bottom: true });
    return;
  }
  fbox(out, 'marble', F, a, b, foot, foot + 0.8, 0, 0.25, SHADE);
  fbox(out, 'marble', F, a, b, 9.35, 9.75, 0, 0.3, CLEAN, { bottom: true });
  fbox(out, 'marble', F, a, b, 15.2 + hi, 15.65 + hi, 0, 0.15, SHADE);
  fbox(out, 'marble', F, a, b, 15.95 + hi, 16.45 + hi, 0, 0.7, CLEAN, { bottom: true });
  fbox(out, 'marble', F, a, b, TOP - 0.18 + hi, TOP + 0.04 + hi, -0.4, 0.12, CLEAN, { bottom: true });
  if (d < 3) return;
  const n = Math.max(1, Math.round((b - a) / 1.05));
  for (let i = 0; i < n; i++) {
    const u = a + ((i + 0.5) * (b - a)) / n;
    fbox(out, 'marble', F, u - 0.14, u + 0.14, 15.65 + hi, 15.95 + hi, 0, 0.55, SHADE, { bottom: true });
  }
}
/** A plain wall of a range with its parapet's back. */
function wall(out, F, d, { hi = 0, foot = 0.4 } = {}) {
  const L = F.length;
  flat(out, 'marble', F, 0, L, foot, TOP + hi, 0, WHITE);
  if (d > 1) quad4(out, 'marble', F.P(L, 16.8 + hi, -0.4), F.P(0, 16.8 + hi, -0.4), F.P(0, TOP + hi, -0.4), F.P(L, TOP + hi, -0.4), SHADE);
}

/** A segmental pediment bowing up over a tower's cornice. */
function bow(out, F, u, y, half, h, d, deep) {
  const n = d === 3 ? 8 : 4,
    p = Array.from({ length: n + 1 }, (_, i) => { const t = -1 + (2 * i) / n; return [u + half * t, y + h * (1 - t * t)]; });
  for (let i = 0; i < n; i++) {
    quad4(out, 'marble', F.P(p[i][0], y - 0.02, deep), F.P(p[i + 1][0], y - 0.02, deep), F.P(...p[i + 1], deep), F.P(...p[i], deep), WHITE);
    quad4(out, 'marble', F.P(...p[i], deep), F.P(...p[i + 1], deep), F.P(...p[i + 1], -0.6), F.P(...p[i], -0.6), CLEAN);
    if (d === 3) {
      quad4(out, 'marble', F.P(p[i][0], p[i][1] - 0.28, deep + 0.22), F.P(p[i + 1][0], p[i + 1][1] - 0.28, deep + 0.22), F.P(p[i + 1][0], p[i + 1][1] + 0.1, deep + 0.22), F.P(p[i][0], p[i][1] + 0.1, deep + 0.22), CLEAN);
      quad4(out, 'marble', F.P(p[i][0], p[i][1] + 0.1, deep + 0.22), F.P(p[i + 1][0], p[i + 1][1] + 0.1, deep + 0.22), F.P(p[i + 1][0], p[i + 1][1] + 0.1, deep - 0.4), F.P(p[i][0], p[i][1] + 0.1, deep - 0.4), CLEAN);
      quad4(out, 'marble', F.P(p[i][0], p[i][1] - 0.28, deep), F.P(p[i + 1][0], p[i + 1][1] - 0.28, deep), F.P(p[i + 1][0], p[i + 1][1] - 0.28, deep + 0.22), F.P(p[i][0], p[i][1] - 0.28, deep + 0.22), SHADE);
    }
  }
}
/** A stone urn or finial on a corner. */
const urn = (out, at, y, h, d, color = CLEAN) =>
  turn(out, 'marble', at, d === 3 ? [[y, h * 0.2], [y + h * 0.14, h * 0.2], [y + h * 0.2, h * 0.1], [y + h * 0.42, h * 0.27], [y + h * 0.6, h * 0.22], [y + h * 0.7, h * 0.08], [y + h, 0]] : [[y, h * 0.18], [y + h * 0.45, h * 0.27], [y + h, 0]], d === 3 ? 6 : 4, color);
/** A dome of ringed marble with a small lantern and its spike. */
function cap(out, at, y, r, h, tip, d) {
  const n = pick(d, 5, 7, 10, 16),
    prof = [[0, 0.93], [0.22, 1], [0.45, 0.95], [0.66, 0.79], [0.84, 0.54], [0.96, 0.27]];
  turn(out, 'marble', at, prof.filter((_, i) => d > 1 || i % 2 === 1 || !i).map(([t, q]) => [y + h * t, r * q]).concat([[y + h, 0.02]]), n, CLEAN);
  if (d === 0) return turn(out, 'marble', at, [[y + h * 0.9, r * 0.3], [y + h + tip, 0]], 4, WHITE);
  const t = y + h * 0.94;
  turn(out, 'marble', at, d === 3 ? [[t, r * 0.26], [t + tip * 0.08, r * 0.3], [t + tip * 0.12, r * 0.2], [t + tip * 0.36, r * 0.19], [t + tip * 0.4, r * 0.29], [t + tip * 0.52, r * 0.22], [t + tip * 0.6, r * 0.07], [t + tip * 0.68, r * 0.1], [t + tip, 0]] : [[t, r * 0.28], [t + tip * 0.4, r * 0.24], [t + tip * 0.6, r * 0.08], [t + tip, 0]], d === 3 ? 8 : 5, WHITE);
}

/** A corner tower 9 m square: two plain storeys, an attic with round windows under bowed pediments and an open belfry with a dome. */
function cornerTower(out, at, d) {
  const [x, z] = at,
    plan = rect(x - A, z - A, x + A, z + A);
  if (!d) {
    mould(out, 'marble', plan, [[0, 0.4], [0, 22.3]], WHITE, { top: true });
    turn(out, 'marble', at, [[22.2, 4.4], [24.4, 3.4], [29, 3.4], [29.4, 4], [32, 3], [34, 0.8], [36.9, 0]], 4, CLEAN, { rotation: Math.PI / 4 });
    return;
  }
  mould(out, 'marble', plan, d === 1 ? [[0.25, 0.4], [0.25, 2.6], [0, 2.7], [0, 21.4], [0.5, 21.7], [0, 22]] : [[0.3, 0.4], [0.3, 2.5], [0, 2.7], [0, 9.9, WHITE], [0.28, 10, CLEAN], [0.28, 10.3, CLEAN], [0, 10.4], [0, 17], [0.22, 17.1, CLEAN], [0.22, 17.45, CLEAN], [0, 17.5], [0, 21.1], [0.55, 21.45, CLEAN], [0.55, 21.75, CLEAN], [0.05, 21.9]], WHITE, { top: true, topColor: SHADE });
  for (const F of faces(plan)) {
    const c = A,
      long = Math.abs(F.normal[1]) > 0.5,
      outside = long ? F.normal[1] * z > 0 : F.normal[0] * x > 0;
    bow(out, F, c, 21.7, 3.4, 1.5, d, 0.3);
    if (d === 1) {
      flat(out, 'dark', F, c - 0.8, c + 0.8, 11.8, 14.2, 0.1, GLASS);
      if (outside) flat(out, 'dark', F, c - 1.1, c + 1.1, 3, 6.6, 0.35, WOOD);
      continue;
    }
    windowed(out, F, c, 11.85, 14.2, 0.72, {}, d);
    // the round window of the attic
    fan(out, 'marble', Array.from({ length: d === 3 ? 12 : 8 }, (_, i) => { const t = -(i / (d === 3 ? 12 : 8)) * TAU; return F.P(c + 0.95 * Math.cos(t), 19.1 + 0.95 * Math.sin(t), 0.09); }).reverse(), CLEAN);
    fan(out, 'dark', Array.from({ length: d === 3 ? 12 : 6 }, (_, i) => { const t = -(i / (d === 3 ? 12 : 6)) * TAU; return F.P(c + 0.62 * Math.cos(t), 19.1 + 0.62 * Math.sin(t), 0.16); }).reverse(), DARK);
    if (outside && long) {
      const a = { u: c, half: 1.15, low: 2.75, spring: 5.5, rise: 1.15, round: true };
      pane(out, 'dark', F, arch(a, d === 3 ? 3 : 2), 0.08, WOOD);
      fbox(out, 'marble', F, c - 2.4, c + 2.4, 7.6, 7.95, 0, 0.5, CLEAN, { bottom: true });
      if (d === 3) {
        archivolt(out, 'marble', F, a, 0.3, 6, 0.14, CLEAN);
        for (const s of [-1, 1]) fbox(out, 'marble', F, c + s * 1.95 - 0.25, c + s * 1.95 + 0.25, 2.7, 7.6, 0, 0.3, SHADE);
        gable(out, F, c, 7.95, 2.1, 0.9, 0.4);
        fbox(out, 'pave', F, c - 2.2, c + 2.2, G - 0.1, 2.3, 0.3, 1.5, FLAGS);
        fbox(out, 'pave', F, c - 2.5, c + 2.5, G - 0.1, 2.05, 0.3, 2.1, FLAGS);
      }
    } else windowed(out, F, c, 4, 6.7, 0.72, { hood: false }, d);
  }
  // the belfry with its corner urns
  mould(out, 'marble', rect(x - 3.6, z - 3.6, x + 3.6, z + 3.6), [[0, 21.8], [0, 23.6], [0.12, 23.7, CLEAN], [0.12, 23.95, CLEAN], [0, 24]], WHITE, { top: true, topColor: SHADE });
  for (const a of [-1, 1]) for (const b of [-1, 1]) urn(out, [x + a * 3.75, z + b * 3.75], 23.95, d > 1 ? 2.8 : 2.4, d);
  const r = 2.55,
    y0 = 23.9,
    y1 = 28.6,
    q = 0.75;
  const bell = [[-r + q, r], [r - q, r], [r, r - q], [r, -r + q], [r - q, -r], [-r + q, -r], [-r, -r + q], [-r, r - q]].map(([a, b]) => [x + a, z + b]);
  for (const F of faces(bell)) {
    if (F.length < 2 || d === 1) {
      flat(out, 'marble', F, 0, F.length, y0, y1, 0, WHITE);
      if (F.length > 2) pane(out, 'dark', F, arch({ u: F.length / 2, half: 0.95, low: 24.6, spring: 26.7, rise: 0.95 }, 1), 0.1, DUSK);
      continue;
    }
    const m = F.length / 2,
      a = { u: m, half: 0.98, low: 24.7, spring: 26.6, rise: 0.98, round: true },
      h = arch(a, d === 3 ? 3 : 2);
    pierced(out, 'marble', F, [0, F.length], [y0, y1], [h], 0, WHITE);
    reveal(out, 'marble', F, h, 0, -0.55, SHADE);
    const [p, , w] = F.P(F.length, 0, -0.55),
      B = facade([p, w], [-F.along[0], -F.along[1]]);
    pierced(out, 'marble', B, [0, F.length], [24.65, 28.3], [h], 0, SHADE);
    if (d === 3) fbox(out, 'marble', F, m - 1.2, m + 1.2, 24.55, 24.75, 0, 0.12, CLEAN);
  }
  if (d > 1) {
    star(out, 'marble', scaled(bell, at, 0.8), at, 24.7, SHADE);
    star(out, 'dark', scaled(bell, at, 0.82), at, 28.25, DUSK, false);
    for (const [a, b] of [[r + 0.05, r - 0.85], [r - 0.85, r + 0.05]]) for (const i of [-1, 1]) for (const j of [-1, 1]) turn(out, 'marble', [x + i * a, z + j * b], d === 3 ? [[y0, 0.34], [y0 + 0.4, 0.34], [y0 + 0.45, 0.25], [y1 - 0.5, 0.22], [y1 - 0.05, 0.36]] : [[y0, 0.27], [y1, 0.25]], d === 3 ? 8 : 4, CLEAN);
  }
  mould(out, 'marble', bell, d > 1 ? [[0, 28.55], [0.4, 28.6, SHADE], [0.4, 28.95, WHITE], [0.95, 29.1, SHADE], [0.95, 29.35, CLEAN], [0.35, 29.55], [0.25, 30.05]] : [[0, 28.6], [0.9, 29], [0.9, 29.3], [0.25, 30.05]], WHITE, { top: true });
  if (d === 3) for (const a of [-1, 1]) for (const b of [-1, 1]) urn(out, [x + a * 2.45, z + b * 2.45], 29.4, 1, 2);
  cap(out, at, 30, 2.95, 3.6, 3.5, d);
}

/** Bay rhythm of a long front between a tower and the porch, u measured from the middle: pillars, upper windows, lower windows. */
const PILLARS = [16.4, 20.3, 22.6, 25.9, 28.9, 32.3, 34.6, 38.4],
  UPPER = [18.4, 24.2, 27.4, 30.6, 36.4];
function longFront(out, k, d) {
  const F = run(k, [-E, N], [E, N]),
    c = E;
  wall(out, F, d);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [E - X + 2 * A - 0.05, c - 13.3] : [c + 13.3, E + X - 2 * A + 0.05];
    dress(out, F, a, b, d);
    if (d < 2) {
      if (d) for (const u of [19.5, 27.4, 35.3]) flat(out, 'dark', F, c + s * u - 1.6, c + s * u + 1.6, 10.7, 13.4, 0.12, DUSK);
      continue;
    }
    for (const u of PILLARS) pilaster(out, F, c + s * u, 9.75, 15.2, 0.75, d);
    for (const u of UPPER) windowed(out, F, c + s * u, 10.65, 13.35, 0.72, {}, d);
    windowed(out, F, c + s * 27.4, 3.6, 6.7, 0.85, {}, d);
    // the attic over the middle bays stands a little forward
    fbox(out, 'marble', F, c + s * 27.4 - 6.4, c + s * 27.4 + 6.4, 16.45, TOP + 0.02, 0, 0.3, WHITE);
    if (d === 3) for (const u of PILLARS) fbox(out, 'marble', F, c + s * u - 0.45, c + s * u + 0.45, 16.45, TOP - 0.18, 0, Math.abs(u - 27.4) < 6 ? 0.42 : 0.16, CLEAN);
    // glazed roof lantern
    const at = way(k)([s * 29.5, 21.8]);
    turn(out, 'metal', at, [[16.7, 2.9], [19.3, 2.9], [19.35, 3.15], [19.6, 3.15], [20.1, 0]], d === 3 ? 16 : 8, WOOD);
    if (d === 3) for (const H of faces(ngon(at, 2.9, 16))) if (H.length) pane(out, 'dark', H, arch({ u: H.length / 2, half: 0.4, low: 17.2, spring: 18.5, rise: 0.4, round: true }, 1), 0.07, GLASS);
  }
}

/** A seated group of figures, much simplified: a draped mass, a head and shoulders and two smaller figures beside it. */
function group(out, [x, z], y, h, d, turned) {
  const c = Math.cos(turned),
    s = Math.sin(turned),
    at = (a) => [x + a * c, z + a * s];
  turn(out, 'marble', [x, z], d === 3 ? [[y, h * 0.42], [y + h * 0.4, h * 0.34], [y + h * 0.62, h * 0.2], [y + h * 0.78, h * 0.22], [y + h * 0.84, h * 0.08], [y + h * 0.93, h * 0.1], [y + h, 0]] : [[y, h * 0.4], [y + h * 0.7, h * 0.22], [y + h, 0]], d === 3 ? 7 : 4, SHADE);
  if (d === 3) for (const a of [-0.42, 0.42]) turn(out, 'marble', at(a * h), [[y, h * 0.24], [y + h * 0.3, h * 0.2], [y + h * 0.45, h * 0.12], [y + h * 0.5, h * 0.05], [y + h * 0.58, h * 0.08], [y + h * 0.66, 0]], 6, SHADE);
}

/** The entrance pavilion in the middle of a long front, with its great arch, attic and sculpture. */
function porch(out, k, d) {
  const F = run(k, [-13.3, Z], [13.3, Z]),
    c = 13.3,
    hi = 1,
    m = 7,
    f = 3;
  const top = TOP + hi;
  if (d < 2) {
    fbox(out, 'marble', F, 0, 2 * c, 0.4, top, N - Z - 0.2, 0, WHITE);
    fbox(out, 'marble', F, c - m, c + m, 0.4, 19, -2, f, CLEAN);
    fbox(out, 'marble', F, c - m - 0.5, c + m + 0.5, 19, 19.7, -8, f + 0.8, SHADE, { bottom: true });
    fbox(out, 'marble', F, c - 6.6, c + 6.6, 19.6, 22.3, -8, f - 0.8, WHITE);
    pane(out, 'dark', F, arch({ u: c, half: 4.05, low: 2, spring: 11.1, rise: 4.05, round: true }, d ? 2 : 1), f + 0.15, DARK);
    if (d) {
      for (const s of [-1, 1]) for (const [y, Y] of [[3.6, 8], [10.8, 14.6]]) flat(out, 'dark', F, c + s * 10.1 - 1.1, c + s * 10.1 + 1.1, y, Y, 0.12, GLASS);
      for (const u of [-4.6, 0, 4.6]) { const q = F.P(c + u, 0, f - 2.6); group(out, [q[0], q[2]], 22.2, u ? 2.4 : 3.2, d, 0); }
    }
    return;
  }
  // side bays
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [0, c - m] : [c + m, 2 * c],
      u = c + s * 10.15,
      S = s < 0 ? run(k, [-13.3, N], [-13.3, Z]) : run(k, [13.3, Z], [13.3, N]);
    flat(out, 'marble', F, a, b, 0.4, top, 0, WHITE);
    flat(out, 'marble', S, 0, S.length, 0.4, top, 0, WHITE);
    dress(out, F, a, b, d, { hi });
    dress(out, S, 0, S.length, d, { hi });
    for (const o of [-2.45, 2.45]) {
      pilaster(out, F, u + o, 9.75, 15.2 + hi, 0.6, d);
      pilaster(out, F, u + o, 2.6, 9.35, 0.6, d);
    }
    windowed(out, F, u, 11.1, 14.7, 0.95, { round: true, hood: false }, d);
    fbox(out, 'marble', F, u - 1.6, u + 1.6, 10.1, 10.95, 0.1, 0.75, SHADE, { bottom: true });
    windowed(out, F, u, 3.5, 7.6, 1.25, {}, d);
    if (d === 3) for (const o of [-1.95, 1.95]) { const q = F.P(u + o, 0, 0.3); turn(out, 'marble', [q[0], q[2]], [[2.6, 0.3], [2.9, 0.22], [7.5, 0.19], [7.8, 0.3]], 6, CLEAN); }
  }
  lid(out, 'roof', [[0, 0], [2 * c, 0], [2 * c, N - Z - 0.3], [0, N - Z - 0.3]].map(([u, q]) => { const p = F.P(u, 0, q); return [p[0], p[2]]; }), top - 0.7, DECK);
  // the frontispiece with its deep arch
  const S = shift(F, f),
    arc = { u: c, half: 4.05, low: 2.1, spring: 11.1, rise: 4.05, round: true },
    line = arch(arc, d === 3 ? 7 : 4),
    y1 = 18.6;
  pierced(out, 'marble', S, [c - m, c + m], [0.4, y1], [line], 0, WHITE);
  for (const s of [-1, 1]) {
    const v = [F.P(c + s * m, 0.4, -0.2), F.P(c + s * m, 0.4, f), F.P(c + s * m, y1, f), F.P(c + s * m, y1, -0.2)];
    quad4(out, 'marble', ...(s > 0 ? v.reverse() : v), WHITE);
    fbox(out, 'marble', S, c + s * 5.75 - 0.95, c + s * 5.75 + 0.95, 2.6, 17.4, 0, 0.35, CLEAN);
    fbox(out, 'marble', S, c + s * 5.75 - 1.15, c + s * 5.75 + 1.15, 0.4, 2.7, 0, 0.55, SHADE);
    if (d === 3) {
      fbox(out, 'marble', S, c + s * 5.75 - 1.1, c + s * 5.75 + 1.1, 10.7, 11.1, 0, 0.48, SHADE, { bottom: true });
      fbox(out, 'marble', S, c + s * 5.75 - 0.6, c + s * 5.75 + 0.6, 17.5, 18.9, 0, 0.95, SHADE, { bottom: true });
    }
  }
  reveal(out, 'marble', S, line, 0, -5.5, SHADE);
  pane(out, 'marble', S, line, -5.5, DUSK);
  if (d === 3) archivolt(out, 'marble', S, arc, 0.75, 14, 0.2, CLEAN);
  else archivolt(out, 'marble', S, arc, 0.75, 4, 0.12, CLEAN);
  // inner wall: a half-round window over a balcony and three doors
  pane(out, 'dark', S, arch({ u: c, half: 3, low: 11, spring: 11.05, rise: 3, round: true }, d === 3 ? 5 : 3), -5.35, GLASS);
  fbox(out, 'marble', S, c - 4.05, c + 4.05, 9.1, 10.9, -5.5, -4.7, WHITE, { bottom: true });
  for (const [o, w, h] of [[0, 1.2, 5.5], [-2.8, 0.75, 5], [2.8, 0.75, 5]]) pane(out, 'dark', S, arch({ u: c + o, half: w, low: 2.2, spring: h, rise: w, round: true }, d === 3 ? 3 : 1), -5.35, DARK);
  if (d === 3) {
    for (const o of [-1.7, 1.7]) { const q = S.P(c + o, 0, -5.05); turn(out, 'marble', [q[0], q[2]], [[2.1, 0.35], [2.5, 0.27], [8.6, 0.23], [9.1, 0.38]], 7, CLEAN); }
    for (const o of [-1.5, 0, 1.5]) fbox(out, 'marble', S, c + o - 0.07, c + o + 0.07, 11, 13.6 + (o ? -0.2 : 0.4), -5.35, -5.2, CLEAN);
  }
  // cornice, relief and attic
  const roof = [[c - m, f], [c + m, f], [c + m, -7.5], [c - m, -7.5]].map(([u, q]) => { const p = F.P(u, 0, q); return [p[0], p[2]]; });
  mould(out, 'marble', roof, d === 3 ? [[0, 18.5], [0.35, 18.7, SHADE], [0.35, 18.95], [1.05, 19.15, SHADE], [1.05, 19.5, CLEAN], [0.2, 19.75], [-0.35, 19.8]] : [[0, 18.5], [1.05, 19.1, SHADE], [1.05, 19.5, CLEAN], [-0.35, 19.8]], WHITE);
  mould(out, 'marble', offset(roof, -0.4), d === 3 ? [[0, 19.7], [0, 21.7], [0.18, 21.8, CLEAN], [0.18, 22.1, CLEAN], [0.02, 22.2]] : [[0, 19.7], [0.1, 22.2]], WHITE, { top: true, topColor: SHADE });
  mould(out, 'marble', offset(roof, 0), [[0, 16.8], [0, 18.6]], WHITE);
  for (const u of [-5, 0, 5]) {
    const q = F.P(c + u, 0, f - 1.7);
    if (!u) fbox(out, 'marble', F, c - 1.5, c + 1.5, 22.1, 22.7, f - 3, f - 0.5, WHITE);
    group(out, [q[0], q[2]], u ? 22.1 : 22.6, u ? 2.4 : 3, d, 0);
  }
  if (d === 3) {
    // the arms over the arch
    for (const o of [-0.85, 0.85]) fan(out, 'marble', [[-0.7, 0], [0.7, 0], [0.5, 1], [-0.2, 1.35]].map(([a, b]) => S.P(c + o + a * Math.sign(o), 16.5 + b, 0.2)).slice()[o < 0 ? 'reverse' : 'slice'](), SHADE);
    fan(out, 'marble', [[-0.42, 0.1], [0, -0.35], [0.42, 0.1], [0.42, 1.3], [-0.42, 1.3]].map(([a, b]) => S.P(c + a, 16.6 + b, 0.3)), CLEAN);
  }
}

/** End wall of a range, the wall towards the court, and the court's side of the central block. */
function sides(out, k, d) {
  const bays = (F, pil, up, low) => {
    if (d < 2) {
      if (d) for (const u of up) flat(out, 'dark', F, u - 0.9, u + 0.9, 10.7, 13.4, 0.12, GLASS);
      return;
    }
    for (const u of pil) pilaster(out, F, u, 9.75, 15.2, 0.75, d);
    for (const u of up) windowed(out, F, u, 10.8, 13.8, 0.8, {}, d);
    for (const u of low) windowed(out, F, u, 3.6, 6.8, 0.8, {}, d);
  };
  // east end of the south range and, turned, the west end of the north one; then the other two ends
  for (const [a, b] of [[[E, N], [E, C]], [[-E, C], [-E, N]]]) {
    const F = run(k, a, b),
      east = a[0] > 0,
      [p, q] = east ? [N - Z + 2 * A, F.length] : [0, F.length - (N - Z + 2 * A)];
    wall(out, F, d);
    dress(out, F, p, q, d);
    bays(F, [], [(p + q) / 2], [(p + q) / 2]);
    if (d > 1) for (const u of [p + 1.2, q - 1.2]) fbox(out, 'marble', F, u - 0.9, u + 0.9, 2.6, TOP, 0, 0.3, CLEAN);
  }
  for (const [a, b] of [[[E, C], [K, C]], [[-K, C], [-E, C]]]) {
    const F = run(k, a, b),
      L = F.length,
      inner = (t) => (a[0] > 0 ? L - t : t);
    wall(out, F, d);
    dress(out, F, 0, L, d);
    bays(F, [3.5, 9, 13.5, 19, 23.5].map(inner), [6.2, 16.2, 26.5].map(inner), [6.2, 16.2].map(inner));
  }
  // the central block looks into the court through an arched door under a wide gable
  const F = run(k, [K, C], [K, -C]),
    c = C;
  wall(out, F, d);
  dress(out, F, 0, 2 * C, d);
  const a = { u: c, half: 2, low: 2.3, spring: 5.2, rise: 2, round: true };
  if (d < 2) {
    if (d) pane(out, 'dark', F, arch({ ...a, half: 2.6, rise: 2.6 }, 1), 0.12, GLASS);
    return;
  }
  pane(out, 'dark', F, arch(a, d === 3 ? 5 : 3), 0.08, DARK);
  bays(F, [2, 7.5, 18.5, 24], [4.7, c, 21.3], [4.7, 21.3]);
  if (d === 3) {
    archivolt(out, 'marble', F, a, 0.55, 10, 0.2, CLEAN);
    gable(out, F, c, 8.1, 4.4, 1.2, 0.35);
    for (const s of [-1, 1]) fbox(out, 'marble', F, c + s * 3.5 - 0.4, c + s * 3.5 + 0.4, 2.3, 8.1, 0, 0.3, CLEAN);
  }
}

/** The bowed colonnade that closes a court: two rows of columns, entablature, balustrade and the curved floor before it. */
function colonnade(out, k, d) {
  const sag = 4.2,
    R = (C * C + sag * sag) / (2 * sag),
    cx = E - 0.7 - Math.sqrt(R * R - C * C),
    most = Math.asin(C / R);
  const at = (r, t) => way(k)([cx + r * Math.cos(t), r * Math.sin(t)]);
  const n = pick(d, 3, 4, 8, 16);
  const strip = (r0, r1) => {
    const ts = Array.from({ length: n + 1 }, (_, i) => most - (2 * most * i) / n);
    return [...ts.map((t) => at(r1, t)), ...ts.reverse().map((t) => at(r0, t))];
  };
  const T = (r, y, t) => { const [x, z] = at(r, t); return [x, y, z]; };
  const each = (fn) => { for (let i = 0; i < n; i++) fn(most - (2 * most * i) / n, most - (2 * most * (i + 1)) / n); };
  const band = (r0, r1, y0, y1, color, top = color) => each((p, q) => {
    quad4(out, 'marble', T(r1, y0, p), T(r1, y0, q), T(r1, y1, q), T(r1, y1, p), color);
    quad4(out, 'marble', T(r0, y0, q), T(r0, y0, p), T(r0, y1, p), T(r0, y1, q), color);
    quad4(out, 'marble', T(r1, y1, p), T(r1, y1, q), T(r0, y1, q), T(r0, y1, p), top);
    quad4(out, 'marble', T(r0, y0, p), T(r0, y0, q), T(r1, y0, q), T(r1, y0, p), SHADE);
  });
  const inn = R - 4.2;
  band(inn, R + 0.55, 8.75, 9.95, WHITE, DECK);
  if (d < 2) {
    each((p, q) => quad4(out, 'dark', T(R - 0.4, 2, p), T(R - 0.4, 2, q), T(R - 0.4, 8.8, q), T(R - 0.4, 8.8, p), DUSK));
    each((p, q) => quad4(out, 'dark', T(R - 1, 2, q), T(R - 1, 2, p), T(R - 1, 8.8, p), T(R - 1, 8.8, q), DUSK));
    if (d) for (let i = 0; i < 8; i++) turn(out, 'marble', at(R, most * (-0.9 + (1.8 * i) / 7)), [[2, 0.6], [8.8, 0.5]], 3, CLEAN);
    return;
  }
  band(R - 0.6, R + 0.95, 9.6, 9.9, CLEAN);
  band(R + 0.05, R + 0.35, 9.85, 11.1, d === 3 ? SHADE : WHITE, CLEAN);
  if (d === 3) {
    band(R - 0.05, R + 0.48, 11.05, 11.25, CLEAN);
    for (let i = 0; i <= 13; i++) {
      const t = most * 0.99 * (-1 + (2 * i) / 13),
        [x, z] = at(R + 0.2, t),
        [vx, vz] = way(k)([Math.cos(t), Math.sin(t)]);
      const F = facade([x + vx * 0.28, z + vz * 0.28], [vz, -vx]);
      fbox(out, 'marble', F, -0.35, 0.35, 9.85, 11.2, -0.56, 0, CLEAN);
    }
  }
  const spots = [1.5, 2.65, 4.8, 6.7, 8.5, 10.1, 11.5, 12.7];
  for (const s of [-1, 1])
    for (const [i, v] of spots.entries()) {
      const t = s * Math.asin(v / R);
      const rows = d === 3 ? [[2.3, 0.62], [2.6, 0.62], [2.65, 0.5], [5, 0.48], [8.25, 0.4], [8.35, 0.5], [8.55, 0.62], [8.76, 0.62]] : [[2.3, 0.52], [8.76, 0.45]];
      turn(out, 'marble', at(R, t), rows, d === 3 ? 10 : 5, CLEAN);
      if (i % 2 === 1) turn(out, 'marble', at(inn + 0.55, t), [[2.3, 0.5], [8.76, 0.42]], d === 3 ? 7 : 4, SHADE);
    }
  // the floor and its steps, bowed like the colonnade
  const floor = [...strip(R - 10, R + 1.1).slice(0, n + 1), way(k)([K, -C]), way(k)([K, C])];
  mould(out, 'pave', floor, [[0, G - 0.2], [0, 2.3]], FLAGS, { top: true });
  each((p, q) => {
    for (const [r, y] of [[1.6, 2.13], [2.1, 1.96]]) {
      quad4(out, 'pave', T(R + r, G - 0.1, p), T(R + r, G - 0.1, q), T(R + r, y, q), T(R + r, y, p), FLAGS);
      quad4(out, 'pave', T(R + r, y, p), T(R + r, y, q), T(R + r - 0.6, y, q), T(R + r - 0.6, y, p), FLAGS);
    }
  });
}

/** One of the four eight-sided turrets round the dome. */
function turret(out, at, d) {
  const rot = Math.PI / 8,
    ring = (a) => ngon(at, a / Math.cos(rot), 8, rot),
    y0 = 20.9,
    y1 = 25;
  if (!d) return turn(out, 'marble', at, [[17, 2.5], [25, 2.5], [25.5, 2.9], [28, 1.7], [30.6, 0]], 4, CLEAN);
  if (d < 2) {
    mould(out, 'marble', ring(2.2), [[0, 17], [0, y1]], WHITE);
    turn(out, 'marble', at, [[24.9, 2.9], [25.5, 2.9], [26.3, 2.35], [28, 1.6], [28.8, 0.5], [30.8, 0]], 7, CLEAN);
    return;
  }
  mould(out, 'marble', ring(2.35), [[0, 17], [0, y0 - 0.3], [0.15, y0 - 0.2, CLEAN], [0.15, y0]], WHITE, { top: true, topColor: SHADE });
  for (const F of faces(ring(2.1))) {
    const u = F.length / 2;
    flat(out, 'marble', F, 0, F.length, y0, y1, 0, WHITE);
    pane(out, 'dark', F, arch({ u, half: 0.5, low: y0 + 0.75, spring: 23.6, rise: 0.5, round: true }, d === 3 ? 2 : 1), 0.08, DUSK);
    const q = F.P(0, 0, 0.12);
    turn(out, 'marble', [q[0], q[2]], [[y0, 0.24], [y1, 0.2]], d === 3 ? 6 : 3, CLEAN);
    if (d === 3) fbox(out, 'marble', F, 0.25, F.length - 0.25, y0 + 0.05, y0 + 0.75, 0, 0.18, SHADE);
  }
  mould(out, 'marble', ring(2.1), [[0.1, 24.9], [0.3, 25], [0.3, 25.25], [0.85, 25.4, SHADE], [0.85, 25.65, CLEAN], [0.2, 25.85], [0.2, 26.35]], WHITE, { top: true });
  if (d === 3) for (const F of faces(ring(2.75))) { const q = F.P(0, 0, 0); urn(out, [q[0], q[2]], 25.6, 0.8, 2); }
  cap(out, at, 26.3, 2.35, 2.6, 2.6, d);
}

/** A flat solid standing on a ray from the dome's axis: profile of [radius, y]. */
function fin(out, slot, angle, wide, profile, color) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    P = ([r, y], o) => [r * c - o * s, y, r * s + o * c];
  const a = profile.map((p) => P(p, wide / 2)),
    b = profile.map((p) => P(p, -wide / 2));
  const n = profile.length / 2; // the profile runs down the outside and back up the inside
  for (let i = 0; i + 1 < n; i++) {
    const j = profile.length - 1 - i;
    quad4(out, slot, a[i], a[j], a[j - 1], a[i + 1], WHITE);
    quad4(out, slot, b[i + 1], b[j - 1], b[j], b[i], WHITE);
  }
  for (let i = 0; i + 1 < n; i++) quad4(out, slot, a[i], a[i + 1], b[i + 1], b[i], color);
}

/** The Angel of Victory in dark bronze: a striding figure on a ball, wings lifted behind and a trumpet at the raised right hand. */
function angel(out, y, d) {
  const at = [0, 0];
  if (d < 2) {
    turn(out, 'metal', at, [[y - 0.2, 0.5], [y + 2, 0.55], [y + 4, 0]], 3, BRONZE);
    if (d) for (const s of [-1, 1]) rod(out, 'metal', [0, y + 2.4, 0], [s * 1.1, y + 4.6, 0.7], 0.35, 0, BRONZE);
    return;
  }
  const n = d === 3 ? 8 : 5;
  turn(out, 'metal', at, [[y - 0.1, 0.25], [y + 0.25, 0.42], [y + 0.55, 0.2]], n, BRONZE);
  loft(out, 'metal', [[0.42, 0.3, 0, 0], [0.62, 0.55, 0.05, 1.2], [0.36, 0.3, 0, 2], [0.46, 0.34, -0.05, 2.75], [0.16, 0.16, -0.08, 3.05]].map(([a, b, z, h]) => Array.from({ length: n }, (_, i) => { const t = -(i / n) * TAU; return [a * Math.cos(t), y + 0.45 + h, z + b * Math.sin(t)]; })), BRONZE, true);
  sphere(out, 'metal', [0, y + 3.72, -0.08], 0.25, d === 3 ? [8, 5] : [5, 3], BRONZE);
  for (const s of [-1, 1]) {
    // a wing: a bent blade swept up and back
    const p = [[0.1, 2.9, 0.3], [0.55, 3.9, 0.75], [1.25, 5.2, 1.15], [1.3, 4.1, 1.2], [0.95, 2.9, 1], [0.35, 2, 0.55]].map(([x, h, z]) => [s * x, y + h, z]);
    fan(out, 'metal', p, BRONZE);
    fan(out, 'metal', p.map(([a, b, c]) => [a, b, c + 0.1]).reverse(), BRONZE);
  }
  rod(out, 'metal', [-0.38, y + 3.05, -0.1], [-0.5, y + 4.2, -0.45], 0.12, 0.09, BRONZE);
  rod(out, 'metal', [-0.25, y + 3.8, -0.3], [-0.75, y + 4.75, -0.75], 0.05, 0.16, BRONZE);
  rod(out, 'metal', [0.4, y + 3.05, -0.1], [0.72, y + 2.1, -0.35], 0.12, 0.08, BRONZE);
}

/** Everything over the roof of the central block: square base, turrets, drum with its columns, attic, dome and lantern. */
function middle(out, d) {
  const o = [0, 0],
    n = pick(d, 9, 14, 24, 40);
  mould(out, 'marble', rect(-C, -C, C, C), d > 1 ? [[0, 16.5], [0, 19.6], [0.2, 19.7, CLEAN], [0.2, 20, CLEAN], [-0.6, 20.1], [-0.6, 22.9], [-0.4, 23, CLEAN], [-0.4, 23.4, CLEAN], [-0.7, 23.5]] : [[0, 16.5], [-0.5, 23.5]], WHITE, { top: true, topColor: SHADE });
  for (const a of [-1, 1]) for (const b of [-1, 1]) turret(out, [a * 13, b * 13], d);
  turn(out, 'marble', o, d > 1 ? [[23.4, 11.9], [25.9, 11.9], [26, 12.1], [26.4, 12.1], [26.5, 11.4], [26.6, 9.4]] : [[23.4, 11.9], [26.5, 11.6], [26.6, d ? 9.4 : 10.6]], n, WHITE);
  turn(out, 'marble', o, [[26.5, d ? 9.4 : 10.6], [33.2, d ? 9.4 : 10.6]], n, d ? SHADE : WHITE);
  if (d) {
    // columns in pairs, windows and niches between them
    const m = 16;
    for (let i = 0; i < m; i++) {
      const t = ((i + 0.5) / m) * TAU,
        diag = Math.abs(Math.sin(2 * t)) > 0.95 && d > 1;
      if (d === 1) {
        if (i % 2 === 0) turn(out, 'marble', [10.5 * Math.cos(t), 10.5 * Math.sin(t)], [[26.5, 0.6], [33.2, 0.6]], 3, CLEAN);
        continue;
      }
      for (const w of [-0.062, 0.062]) turn(out, 'marble', [10.55 * Math.cos(t + w), 10.55 * Math.sin(t + w)], d === 3 ? [[26.5, 0.5], [26.85, 0.5], [26.95, 0.38], [32.3, 0.33], [32.45, 0.4], [33.2, 0.55]] : [[26.5, 0.42], [33.2, 0.4]], d === 3 ? 8 : 4, diag ? WHITE : CLEAN);
      const v = (i / m) * TAU,
        c = Math.cos(v),
        s = Math.sin(v),
        F = facade([9.36 * c, 9.36 * s], [s, -c]);
      if (i % 2 === 0) {
        pane(out, 'dark', F, arch({ u: 0, half: 0.75, low: 27.6, spring: 30.5, rise: 0.75, round: true }, d === 3 ? 3 : 2), 0.16, GLASS);
        if (d === 3) archivolt(out, 'marble', F, { u: 0, half: 0.75, low: 27.3, spring: 30.5, rise: 0.75, round: true }, 0.25, 6, 0.24, CLEAN);
      } else {
        pane(out, 'marble', F, arch({ u: 0, half: 0.6, low: 27.6, spring: 30, rise: 0.6, round: true }, 2), 0.14, DUSK);
        if (d === 3) turn(out, 'marble', [9.75 * c, 9.75 * s], [[27.2, 0.34], [28.6, 0.24], [29.4, 0.3], [29.6, 0.1], [29.85, 0.14], [30, 0]], 6, CLEAN);
      }
    }
    // the scrolled buttresses towards the turrets
    if (d > 1) for (let i = 0; i < 4; i++) fin(out, 'marble', Math.PI / 4 + (i * Math.PI) / 2, 1.9, d === 3 ? [[11.2, 32.6], [11.6, 30.6], [12.4, 29.1], [13.6, 28.4], [14.9, 28.3], [15.5, 27.5], [15.3, 26.2], [15, 22.5], [10.4, 22.5], [10.4, 26.2], [10.4, 27.5], [10.4, 28.3], [10.4, 28.4], [10.4, 29.1], [10.4, 30.6], [10.4, 32.6]] : [[11.2, 32.6], [12.4, 29.1], [15.2, 28], [15, 22.5], [10.4, 22.5], [10.4, 28], [10.4, 29.1], [10.4, 32.6]], CLEAN);
  }
  turn(out, 'marble', o, d === 3 ? [[33, 9.4], [33.1, 11.1], [33.7, 11.15], [33.8, 11.75], [34.2, 11.85], [34.3, 11.6], [34.4, 11.2]] : d ? [[33, 9.4], [33.1, 11.1], [33.9, 11.8], [34.35, 11.4]] : [[33, 10.6], [33.8, 11.8], [35.4, 11]], n, CLEAN);
  turn(out, 'marble', o, d > 1 ? [[34.3, 11.2], [35.2, 11.2], [35.25, 11.35], [35.45, 11.35], [35.5, 10.95], [35.51, 10], [35.6, 9.9], [37.6, 9.4], [38.1, 9.3], [38.3, 9]] : d ? [[34.3, 11.2], [35.4, 11.2], [35.5, 9.9], [38.3, 9.1]] : [[35.4, 11], [38.3, 9.1]], n, WHITE);
  if (d === 3) for (let i = 0; i < 24; i++) {
    const t = ((i + 0.5) / 24) * TAU,
      c = Math.cos(t),
      s = Math.sin(t),
      F = facade([11.3 * c, 11.3 * s], [s, -c]);
    fbox(out, 'marble', F, -0.3, 0.3, 34.3, 35.5, -0.4, 0.14, CLEAN);
    if (i % 3 === 0) {
      const v = (i / 24) * TAU,
        H = facade([9.72 * Math.cos(v), 9.72 * Math.sin(v)], [Math.sin(v), -Math.cos(v)]);
      fan(out, 'dark', Array.from({ length: 8 }, (_, j) => H.P(0.55 * Math.cos((j / 8) * TAU), 36.6 + 0.6 * Math.sin((j / 8) * TAU), 0.25)), GLASS);
    } else fin(out, 'marble', (i / 24) * TAU, 0.45, [[9.9, 38], [10.5, 37.3], [10.9, 36], [10.9, 35.4], [9.3, 35.4], [9.3, 36], [9.3, 37.3], [9.3, 38]], CLEAN);
  }
  // the dome in ringed courses
  const prof = Array.from({ length: pick(d, 4, 5, 8, 14) + 1 }, (_, i, a) => {
    const t = i / pick(d, 4, 5, 8, 14),
      h = Math.sin(t * 1.33);
    return [38.2 + 7.55 * h * 1.03, 9 * Math.cos(t * 1.33)];
  });
  if (d === 3) for (let i = 0; i + 1 < prof.length; i++) turn(out, 'marble', o, [[prof[i][0], prof[i][1]], [prof[i + 1][0] - 0.06, prof[i + 1][1] + 0.05], [prof[i + 1][0], prof[i + 1][1]]], n, i % 2 ? CLEAN : WHITE);
  else turn(out, 'marble', o, prof, n, CLEAN);
  // the lantern
  const y = 45.5;
  turn(out, 'marble', o, d > 1 ? [[y - 0.1, 2.5], [y + 0.25, 2.5], [y + 0.3, 2.25], [y + 1.1, 2.2], [y + 1.15, 2.32], [y + 1.3, 2.32], [y + 1.31, 1.1]] : [[y - 0.1, 2.4], [y + 1.2, 2.2], [y + 1.21, 1.6]], pick(d, 5, 6, 12, 16), WHITE);
  turn(out, d > 1 ? 'dark' : 'marble', o, [[y + 1.2, d > 1 ? 0.95 : 1.55], [y + 4, d > 1 ? 0.95 : 1.55]], d > 1 ? 8 : 5, DUSK);
  if (d > 1) for (let i = 0; i < 8; i++) {
    const t = ((i + 0.5) / 8) * TAU,
      F = facade([1.5 * Math.cos(t), 1.5 * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);
    fbox(out, 'marble', F, -0.24, 0.24, y + 1.25, y + 4, -0.5, 0.1, CLEAN);
    if (d === 3) urn(out, [2.25 * Math.cos(t), 2.25 * Math.sin(t)], y + 1.25, 0.9, 2);
  }
  turn(out, 'marble', o, d > 1 ? [[y + 3.7, 1], [y + 3.75, 1.65], [y + 4.05, 1.7], [y + 4.15, 2.05], [y + 4.35, 2.05], [y + 4.45, 1.6], [y + 5, 1.5], [y + 5.6, 1.05], [y + 6, 0.45], [y + 6.2, 0.4]] : [[y + 3.7, 1.5], [y + 4.2, 2.05], [y + 4.5, 1.6], [y + 6.2, 0.3]], pick(d, 5, 6, 12, 16), CLEAN);
  angel(out, y + 6.1, d);
}

/** The marble terrace with its corners cut and the flights of steps before the two porches. */
function terrace(out, d) {
  const x = 58,
    z = 40.6,
    q = 4.5;
  const ring = [[-x + q, z], [x - q, z], [x, z - q], [x, -z + q], [x - q, -z], [-x + q, -z], [-x, -z + q], [-x, z - q]];
  mould(out, 'pave', ring, d > 1 ? [[0.25, -1.2], [0.25, 0.35], [0, 0.45], [0, G - 0.3], [0.14, G - 0.25, CLEAN], [0.14, G, CLEAN]] : [[0, -1.2], [0, G]], WHITE, { top: true, topColor: FLAGS });
  if (d) for (const k of [0, 1]) {
    const F = run(k, [-x, z], [x, z]);
    if (d === 1) fbox(out, 'pave', F, x - 9, x + 9, -0.6, 0.9, 0, 2, FLAGS);
    else stairs(out, 'pave', F, x - 8.5, x + 8.5, 0, G, 0.1, 3.6, d === 3 ? 9 : 4, FLAGS, -0.6);
    if (d > 1) for (const s of [-1, 1]) {
      fbox(out, 'marble', F, x + s * 9.6 - 1.1, x + s * 9.6 + 1.1, -0.8, 2.1, -0.4, 3.9, WHITE);
      if (d === 3) fbox(out, 'marble', F, x + s * 9.6 - 1.25, x + s * 9.6 + 1.25, 2.05, 2.35, -0.5, 4.05, CLEAN, { bottom: true });
    }
    // steps up to the arch
    fbox(out, 'pave', run(k, [-13.3, Z], [13.3, Z]), 13.3 - 5.2, 13.3 + 5.2, G - 0.1, 2.1, -2.5, 4.2, FLAGS);
  }
}

function build(out, d) {
  terrace(out, d);
  for (const k of [0, 1]) {
    const t = way(k);
    longFront(out, k, d);
    porch(out, k, d);
    sides(out, k, d);
    colonnade(out, k, d);
    for (const s of [-1, 1]) cornerTower(out, t([s * (X - A), Z - A]), d);
    lid(out, 'roof', [[-E, N], [E, N], [E, C], [-E, C]].map(t), d > 1 ? 16.85 : TOP, DECK);
  }
  lid(out, 'roof', rect(-K, -C, K, C), d > 1 ? 16.85 : TOP, DECK);
  middle(out, d);
}
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['marble', 'dark', 'metal', 'pave'];
export { raw };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
