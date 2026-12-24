/**
 * Zagreb Cathedral as it stands in 2026: the Gothic hall church that Hermann Bolle restored after the
 * earthquake of 1880, without its two spires. The earthquake of 22 March 2020 broke the south spire; both
 * towers were then taken down from about 105 to 75 metres, and each stands in a steel scaffold some 100
 * metres high, hung with printed netting in front of the belfries. The towers are to be rebuilt after 2026.
 *
 * Frame (footprint.json): +X runs along the church from the west front to the choir (east by south), +Z to
 * the south side. The plan is the mapped outline and parts; heights were found by fitting cameras to five
 * licensed photographs together, held to the published 108.4 metres of the spires (reference-observations.json).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.7 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  net: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const OVER = ['trim', 'glass', 'door'];

const STONE = rgb('cdc2a6'),
  OLD = rgb('b3a58b'),
  TRIM = rgb('dcd4c1'),
  CAP = TRIM,
  RELIEF = rgb('c9bea6'),
  COPPER = rgb('97b4a5'),
  SEAM = rgb('6e8d7f'),
  STEEL = rgb('7f8487'),
  DECK = rgb('77766f'),
  NET = rgb('9d9190'),
  NETPALE = rgb('aca09e'),
  NETDARK = rgb('6c6064'),
  GOLD = rgb('d2bd8a'),
  GLASS = rgb('3f454a'),
  DOOR = rgb('4b3d33');
const pick = (L, ...values) => values[L];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A window laid on a wall: a pane, nearer by its raised surround, mullions and a little tracery. */
function win(out, F, u, y0, w, h, L, o = {}) {
  const { lights = 1, round = false, frame = TRIM, slot = 'trim', fw = 0.28, fd = 0.16, base = 0, pane = 'glass' } = o;
  const glass = o.glass ?? GLASS,
    half = w / 2,
    rise = round ? half : (o.rise ?? half * 1.35),
    spring = y0 + h - rise,
    steps = o.steps ?? pick(L, 1, 1, 2, 4);
  const outline = (a, r, low) => {
    const head = round ? roundArch(a, steps * 2) : pointedArch(a, r, steps);
    return [[u - a, low], ...head.map(([x, y]) => [u + x, spring + y]), [u + a, low]];
  };
  const inner = outline(half, rise, y0),
    pd = base + pick(L, 0.12, 0.12, 0.05, 0.04);
  fan(out, pane, inner.slice().reverse().map(([a, y]) => F.P(a, y, pd)), glass);
  if (L < 2) return;
  const outer = outline(half + fw, rise + fw * 1.25, y0),
    front = base + fd;
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, b, c, d] = [outer[i], inner[i], inner[i + 1], outer[i + 1]];
    quad4(out, slot, F.P(...a, front), F.P(...b, front), F.P(...c, front), F.P(...d, front), frame);
    if (L < 3) continue;
    quad4(out, slot, F.P(...a, base - 0.02), F.P(...a, front), F.P(...d, front), F.P(...d, base - 0.02), frame);
    quad4(out, slot, F.P(...b, front), F.P(...b, pd), F.P(...c, pd), F.P(...c, front), frame);
  }
  const wl = w / lights;
  for (let k = 1; k < lights; k++) {
    const m = u - half + k * wl;
    if (L === 3) fbox(out, slot, F, m - 0.07, m + 0.07, y0, spring + (lights === 2 ? rise * 0.25 : 0), pd, front - 0.03, frame);
    else flat(out, slot, F, m - 0.09, m + 0.09, y0, spring, base + 0.12, frame);
  }
  if (L < 3) return;
  fbox(out, slot, F, u - half - fw, u + half + fw, y0 - 0.22, y0, base - 0.02, front + 0.08, frame, { bottom: true });
  if (lights < 2 || round) return;
  const q = front - 0.06;
  for (let k = 0; k < lights; k++) {
    const c = u - half + (k + 0.5) * wl,
      a = pointedArch(wl / 2, wl * 0.75, 2),
      b = pointedArch(wl / 2 - 0.1, wl * 0.75 - 0.14, 2);
    for (let i = 0; i + 1 < a.length; i++)
      quad4(out, slot, ...[a[i], b[i], b[i + 1], a[i + 1]].map(([x, y]) => F.P(c + x, spring + y - 0.1, q)), frame);
  }
  const r = half * 0.42,
    cy = spring + rise * 0.5;
  for (let i = 0; i < 8; i++) {
    const at = (j, s) => F.P(u + s * Math.cos((j * Math.PI) / 4), cy + s * Math.sin((j * Math.PI) / 4), q);
    quad4(out, slot, at(i, r - 0.11), at(i, r), at(i + 1, r), at(i + 1, r - 0.11), frame);
  }
}

/** A buttress in stages [[top, depth], …], each with a sloped set-off, the last running out at the wall. */
function buttress(out, F, u, w, stages, L, { slot = 'stone', color = STONE, cap = CAP, capSlot = 'trim', y0 = -1.2, back = -0.3 } = {}) {
  const list = L === 1 ? [stages.at(-1)] : stages,
    a = u - w / 2,
    b = u + w / 2;
  let y = y0;
  list.forEach(([top, d], i) => {
    const next = list[i + 1]?.[1] ?? back,
      Y = top + Math.max(0, d - Math.max(next, 0)) * 1.2;
    flat(out, slot, F, a, b, y, top, d, color);
    quad4(out, capSlot, F.P(a, top, d), F.P(b, top, d), F.P(b, Y, next), F.P(a, Y, next), cap);
    for (const s of [0, 1]) {
      const v = s ? b : a,
        side = [F.P(v, y, back), F.P(v, y, d), F.P(v, top, d)];
      if (next > back) side.push(F.P(v, Y, next));
      side.push(F.P(v, Y, back));
      fan(out, slot, s ? side.reverse() : side, color);
    }
    y = Y;
  });
}

/** A four-sided pyramid on an oblong base. */
function pyramid(out, slot, [x, z], [a, b], y, Y, color) {
  const p = [[x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b]];
  for (let i = 0; i < 4; i++) tri(out, slot, p[i], p[(i + 1) % 4], [x, Y, z], color);
}

/** A little eight-faced bud: crockets and finials. */
function bud(out, slot, [x, y, z], r, h, color) {
  const p = [[x, y, z + r], [x + r, y, z], [x, y, z - r], [x - r, y, z]];
  for (let i = 0; i < 4; i++) {
    tri(out, slot, p[i], p[(i + 1) % 4], [x, y + h, z], color);
    tri(out, slot, p[(i + 1) % 4], p[i], [x, y - h, z], color);
  }
}

/** A square pinnacle: shaft to y1, crocketed spirelet to y2, cross-flower on top. */
function pinnacle(out, [x, z], r, y0, y1, y2, L, { slot = 'trim', color = TRIM, crockets = 5 } = {}) {
  abox(out, slot, [x - r, y0, z - r], [x + r, y1, z + r], color, { bottom: false });
  if (L === 3) {
    abox(out, slot, [x - r - 0.12, y1 - 0.25, z - r - 0.12], [x + r + 0.12, y1, z + r + 0.12], color);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const F = facade([x + dx * (r + 0.1), z + dz * (r + 0.1)], [dz, -dx]);
      fan(out, slot, [F.P(-r, y1, 0), F.P(r, y1, 0), F.P(0, y1 + r * 2.4, 0)], color);
    }
  }
  pyramid(out, slot, [x, z], [r * 0.82, r * 0.82], y1, y2, color);
  if (L < 3) return;
  for (let i = 1; i <= crockets; i++) {
    const t = i / (crockets + 1),
      e = r * 0.82 * (1 - t) + 0.05,
      y = y1 + (y2 - y1) * t;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) bud(out, slot, [x + sx * e, y, z + sz * e], 0.09 + r * 0.09, 0.16 + r * 0.08, color);
  }
  bud(out, slot, [x, y2 - 0.1, z], r * 0.42, r * 0.4, color);
}

/** A convex outline [u, y], counterclockwise seen from outside, as a slab between two depths. */
function slab(out, slot, F, ring, d0, d1, color, { back = true, edge = slot, edgeColor = color } = {}) {
  fan(out, slot, ring.map(([u, y]) => F.P(u, y, d1)), color);
  if (back) fan(out, slot, ring.slice().reverse().map(([u, y]) => F.P(u, y, d0)), color);
  ring.forEach(([u, y], i) => {
    const [v, Y] = ring[(i + 1) % ring.length];
    quad4(out, edge, F.P(u, y, d1), F.P(u, y, d0), F.P(v, Y, d0), F.P(v, Y, d1), edgeColor);
  });
}

/** Slopes from an eaves line up to a single point or, for the long sides, a ridge. */
const slopeTo = (out, slot, ring, y, apex, color) =>
  ring.slice(0, -1).forEach((p, i) => tri(out, slot, [p[0], y, p[1]], [ring[i + 1][0], y, ring[i + 1][1]], apex, color));

/** An octagon with its sides square to the axes, `r` from centre to side, for wallFace(). */
const octagon = ([x, z], r) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI / 8 + (i * Math.PI) / 4,
      R = r / Math.cos(Math.PI / 8);
    return [x + R * Math.cos(a), z - R * Math.sin(a)];
  });

/** A cross standing on a point, its arms along `dir`. */
function finial(out, slot, [x, y, z], h, dir, L, color, w = 0.16) {
  if (L < 2) return;
  beam(out, slot, [x, y - 0.3, z], [x, y + h, z], w, w, color);
  const a = h * 0.27;
  beam(out, slot, [x - dir[0] * a, y + h * 0.66, z - dir[1] * a], [x + dir[0] * a, y + h * 0.66, z + dir[1] * a], w, w, color);
}

/** A round window: pane, raised ring and, close up, crossing bars. */
function oculus(out, F, u, y, r, L, { frame = TRIM, slot = 'trim', fw = 0.25, fd = 0.16, base = 0, pane = 'glass', bars = 0, glass = GLASS } = {}) {
  const n = pick(L, 6, 8, 10, 20),
    ring = (q, d) => Array.from({ length: n }, (_, i, a = (i / n) * 2 * Math.PI) => F.P(u + q * Math.cos(a), y + q * Math.sin(a), d)),
    pd = base + pick(L, 0.12, 0.12, 0.05, 0.04);
  fan(out, pane, ring(r, pd), glass);
  if (L < 2) return;
  const A = ring(r + fw, base + fd),
    B = ring(r, base + fd),
    A0 = ring(r + fw, base - 0.02),
    B0 = ring(r, pd);
  A.forEach((p, i) => {
    const j = (i + 1) % n;
    quad4(out, slot, p, A[j], B[j], B[i], frame);
    if (L < 3) return;
    quad4(out, slot, A0[i], A0[j], A[j], p, frame);
    quad4(out, slot, B[i], B[j], B0[j], B0[i], frame);
  });
  for (let k = 0; k < bars; k++) {
    const a = (k * Math.PI) / bars,
      c = r * Math.cos(a),
      s = r * Math.sin(a);
    if (L === 3) beam(out, slot, F.P(u - c, y - s, base + 0.1), F.P(u + c, y + s, base + 0.1), 0.1 + r * 0.03, 0.12, frame);
  }
}

const north = (z) => facade([0, z], [-1, 0]); // u = -x
const south = (z) => facade([0, z], [1, 0]); // u = x
const west = (x) => facade([x, 0], [0, 1]); // u = z
const east = (x) => facade([x, 0], [0, -1]); // u = -z
const shift = (F, d) => {
  const p = F.P(0, 0, d);
  return [[p[0], p[2]], F.along];
};

/** A standing figure, `h` tall. */
function figure(out, [x, y, z], h, L, color = RELIEF, slot = 'trim') {
  if (L < 2) return;
  lathe(out, slot, [x, z], [[y, h * 0.17, h * 0.17], [y + h * 0.45, h * 0.13, h * 0.13], [y + h * 0.8, h * 0.17, h * 0.12], [y + h * 0.86, h * 0.05, h * 0.05]], L === 3 ? 8 : 5, color, { capTop: true });
  if (L === 3) bud(out, slot, [x, y + h * 0.93, z], h * 0.085, h * 0.1, color);
}

/** A stone balustrade standing on a wall top: piers, handrail and, close up, its balusters. */
function rail(out, F, u0, u1, y, h, d, L, { step = 0.42, piers = 4, color = TRIM, thick = 0.3 } = {}) {
  if (L < 2) {
    if (L === 1) fbox(out, 'trim', F, u0, u1, y, y + h, d - thick, d, color);
    return;
  }
  const n = Math.max(1, Math.round((u1 - u0) / piers)),
    w = (u1 - u0) / n;
  for (let i = 0; i <= n; i++) {
    const m = Math.min(Math.max(u0 + i * w, u0 + 0.22), u1 - 0.22);
    fbox(out, 'trim', F, m - 0.22, m + 0.22, y, y + h, d - thick - 0.04, d + 0.04, color);
  }
  if (L === 2) return fbox(out, 'trim', F, u0, u1, y, y + h * 0.92, d - thick * 0.8, d - thick * 0.2, color);
  fbox(out, 'trim', F, u0, u1, y + h - 0.16, y + h, d - thick, d, color, { bottom: true });
  const k = Math.round((u1 - u0) / step);
  for (let i = 1; i < k; i++) {
    const m = u0 + ((u1 - u0) * i) / k;
    fbox(out, 'trim', F, m - 0.08, m + 0.08, y, y + h - 0.16, d - thick / 2 - 0.08, d - thick / 2 + 0.08, color);
  }
}
const Y0 = -1.2,
  AX = -8.45, // axis of the church
  TOP = 36.9; // foot of the gallery round the tower block
const TURN = { rotation: Math.PI / 8 };
const R8 = (s) => s / Math.cos(Math.PI / 8);

const wall = (p, q) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return { F: facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]), h: l / 2 };
};
/** Two roof planes meeting in a ridge along z. */
function cross(out, x, half, z0, z1, eave, ridge, color) {
  quad4(out, 'copper', [x + half, eave, z1], [x + half, eave, z0], [x, ridge, z0], [x, ridge, z1], color);
  quad4(out, 'copper', [x - half, eave, z0], [x - half, eave, z1], [x, ridge, z1], [x, ridge, z0], color);
}
/** A small stone spire on a buttress. */
const spirelet = (out, c, r, y0, y1, y2, L, color = TRIM) => {
  if (L > 1) pinnacle(out, c, r, y0, y1, y2, L, { crockets: 3, color });
  else if (L === 1) pyramid(out, 'trim', c, [r, r], y0, y2, color);
};
/** A saint on a bracket under a canopy. */
function saint(out, F, u, y, L) {
  if (L < 2) return;
  const p = F.P(u, y, 0.55);
  pyramid(out, 'trim', [p[0], p[2]], [0.5, 0.5], y, y - 1.1, TRIM);
  figure(out, p, 2.5, L);
  spirelet(out, [p[0], p[2]], 0.42, y + 2.9, y + 3.5, y + 5.6, L);
}

/** The west front: the tower block up to its gallery, the porch, the rose, the windows and the gable. */
function front(out, L) {
  const [x0, x1, z0, z1] = [-35.2, -23.3, -25.7, 8.8];
  abox(out, 'stone', [x0, Y0, z0], [x1, TOP, z1], STONE, { bottom: false });
  const W = facade([x0, AX], [0, 1]), // u = z from the axis
    Ss = south(z1),
    Nn = north(z0),
    h = (z1 - z0) / 2;
  const sides = [[W, -h, h], [Ss, x0, x1], [Nn, -x1, -x0]];
  for (const [F, a, b] of sides) {
    if (L === 1) flat(out, 'trim', F, a, b, TOP - 0.9, TOP + 1, 0.14, TRIM);
    if (L < 2) continue;
    for (const y of [14.1, 24.2]) fbox(out, 'trim', F, a, b, y - 0.2, y + 0.2, -0.05, 0.28, TRIM, { bottom: true });
    fbox(out, 'trim', F, a - 0.4, b + 0.4, TOP - 0.75, TOP, -0.05, 0.5, TRIM, { bottom: true });
    rail(out, F, a - 0.35, b + 0.35, TOP, 1.6, 0.42, L, { step: 0.5, piers: 5.6 });
    if (L === 3) for (const y of [13.55, 23.65, 35.8]) { // rows of small hanging arches under the strings
      const n = Math.round((b - a) / 1.15);
      for (let i = 0; i < n; i++) {
        const u = a + ((i + 0.5) * (b - a)) / n;
        if (F === W && y < 14 && Math.abs(u) < 5.9) continue;
        fan(out, 'trim', [F.P(u - 0.34, y + 0.35, 0.1), F.P(u, y - 0.3, 0.1), F.P(u + 0.34, y + 0.35, 0.1)], TRIM);
      }
    }
  }
  if (L < 1) { // the gable as a plain wall before the roof
    slab(out, 'stone', facade([-34.4, AX], [0, 1]), [[-3.6, TOP - 0.1], [3.6, TOP - 0.1], [3.6, 42.6], [0, 50.2], [-3.6, 42.6]], -1.4, 0, TRIM);
    return;
  }
  // Corner buttresses in stages, a small spire on every set-off.
  for (const s of [-1, 1]) for (const [F, u] of [[W, s * (h - 1.15)], [s > 0 ? Ss : Nn, s > 0 ? x0 + 1.15 : -x0 - 1.15], [s > 0 ? Ss : Nn, s > 0 ? x1 - 1.2 : -x1 + 1.2]]) {
    const stages = [[4.6, 2.5], [9.6, 2.2], [15.1, 1.85], [24.4, 1.3], [33.6, 0.75]];
    buttress(out, F, u, 2.3, stages, L, { back: 0 });
    if (L < 2) continue;
    for (const [i, y] of [[2, 15.1], [3, 24.4], [4, 33.6]]) {
      const p = F.P(u, y, stages[i][1] - 0.42);
      spirelet(out, [p[0], p[2]], 0.4, y - 0.2, y + 1.6, y + 4.3, L);
    }
    if (L === 3) for (const [i, y] of stages.entries()) for (const k of [-0.45, 0.45]) flat(out, 'trim', F, u + k - 0.28, u + k + 0.28, (stages[i - 1]?.[0] ?? 0) + 1.6, y[0] - 0.7, y[1] + 0.03, TRIM);
  }
  // Pilaster strips of the middle bay and of the towers.
  if (L > 1) for (const s of [-1, 1]) for (const [u, a, b] of [[6.5, 14.3, TOP - 0.7], [11.6, 24.4, 28], [15, 14.3, TOP - 0.7]]) fbox(out, 'stone', W, s * u - 0.32, s * u + 0.32, a, b, -0.05, 0.16, STONE);
  // Three tall windows, the rose under its hood, the narrow lights of the towers.
  for (const u of [-3.3, 0, 3.3]) win(out, W, u, 25, 2, 8.8, L, { lights: 2, frame: TRIM, fw: 0.42, fd: 0.24 });
  oculus(out, W, 0, 18.9, 2.75, L, { fw: 0.75, fd: 0.24 });
  if (L > 1) for (let k = 0; k < 7; k++) { // the rose: six lobes round one
    const a = (k * Math.PI) / 3,
      q = k === 6 ? 0 : 1.75;
    const F = facade(...shift(W, 0.05));
    oculus(out, F, q * Math.cos(a), 18.9 + q * Math.sin(a), 0.68, 2, { fw: 0.17, fd: 0.1 });
  }
  if (L > 1) { // hood over the rose
    const n = pick(L, 0, 0, 8, 16),
      at = (r, i, d) => W.P(r * Math.cos((i / n) * Math.PI), 19.1 + r * Math.sin((i / n) * Math.PI), d);
    for (let i = 0; i < n; i++) {
      quad4(out, 'trim', at(4.45, i, 0.35), at(4.45, i + 1, 0.35), at(4.05, i + 1, 0.35), at(4.05, i, 0.35), TRIM);
      quad4(out, 'trim', at(4.45, i, 0), at(4.45, i + 1, 0), at(4.45, i + 1, 0.35), at(4.45, i, 0.35), TRIM);
      quad4(out, 'trim', at(4.05, i + 1, 0), at(4.05, i, 0), at(4.05, i, 0.35), at(4.05, i + 1, 0.35), TRIM);
    }
  }
  for (const s of [-1, 1]) for (const u of [11, 12.5]) win(out, W, s * u, s < 0 ? 28.9 : 30, 0.6, s < 0 ? 4.7 : 3.6, L, { fw: 0.14, fd: 0.1, frame: STONE });
  if (L > 1) {
    for (const [u, y, w, t] of [[11, 26.9, 0.6, 1.4], [12.5, 26.9, 0.6, 1.4], [-13.2, 20.4, 0.45, 1], [-13.4, 17, 0.45, 1], [11.4, 20.2, 0.45, 1.8], [11.5, 17.4, 0.45, 1.6], [-13.4, 7.9, 0.7, 1.3], [-9.3, 5.2, 0.75, 1.5], [-8.6, 8.4, 0.9, 1.6]]) {
      flat(out, 'glass', W, u - w / 2, u + w / 2, y, y + t, 0.05, GLASS);
      if (L === 3) fbox(out, 'trim', W, u - w / 2 - 0.12, u + w / 2 + 0.12, y - 0.16, y, -0.02, 0.14, TRIM, { bottom: true });
    }
    win(out, W, -13.2, 9.8, 0.75, 1.9, L, { fw: 0.16, fd: 0.12 });
    win(out, W, 11.7, 9.6, 1.1, 3, L, { fw: 0.2, fd: 0.14 });
    oculus(out, W, 11.6, 5.2, 0.5, L, { fw: 0.3, fd: 0.12 });
    for (const u of [-11.2, 11.6]) {
      fbox(out, 'trim', W, u - 0.95, u + 0.95, -0.2, 3.3, -0.02, 0.16, TRIM, { bottom: true });
      flat(out, 'door', W, u - 0.62, u + 0.62, 0, 2.8, 0.2, DOOR);
      fan(out, 'trim', [W.P(u - 1.2, 3.3, 0.18), W.P(u + 1.2, 3.3, 0.18), W.P(u, 4, 0.18)], TRIM);
    }
    if (L === 3) { // balcony on the north tower
      fbox(out, 'trim', W, -9.6, -7.6, 6.9, 7.2, -0.02, 0.9, TRIM, { bottom: true });
      rail(out, W, -9.6, -7.6, 7.2, 1, 0.9, 3, { step: 0.4, piers: 2, thick: 0.16 });
    }
    for (const s of [-1, 1]) for (const y of [26.9, 16.6]) saint(out, W, s * 6.5, y, L);
  }
  porch(out, W, L);
  gable(out, L);
}

/** The west porch: a deep stepped portal between piers, under a gable with Christ and two saints. */
function porch(out, W, L) {
  const D = 2.7,
    [a, b] = [5.9, 3.45]; // half width outside, and of the outermost arch
  const F = facade(...shift(W, D)),
    arch = (r, y0, top, n) => { const p = pointedArch(r, top, n); return p.map(([x, y]) => [x, y0 + y]); };
  const n = pick(L, 2, 2, 4, 8);
  // Front of the porch, left and right of the arch and above it.
  const head = arch(b, 4.3, 5.2, n);
  quad4(out, 'stone', F.P(-a, Y0, 0), F.P(-b, Y0, 0), F.P(-b, 10.6, 0), F.P(-a, 10.6, 0), STONE);
  quad4(out, 'stone', F.P(b, Y0, 0), F.P(a, Y0, 0), F.P(a, 10.6, 0), F.P(b, 10.6, 0), STONE);
  for (let i = 0; i + 1 < head.length; i++) quad4(out, 'stone', F.P(head[i][0], head[i][1], 0), F.P(head[i + 1][0], head[i + 1][1], 0), F.P(head[i + 1][0], 10.6, 0), F.P(head[i][0], 10.6, 0), STONE);
  for (const s of [-1, 1]) { // cheeks
    const G = s > 0 ? facade(F.P(a, 0, -D / 2).filter((_, i) => i !== 1), [1, 0]) : facade(F.P(-a, 0, -D / 2).filter((_, i) => i !== 1), [-1, 0]);
    flat(out, 'stone', G, -D / 2 - 0.1, D / 2 + 0.1, Y0, 10.6, 0, STONE);
  }
  // The recess: orders stepping back to the door.
  const k = pick(L, 1, 1, 3, 5);
  let prev = { r: b, y: 4.3, top: 5.2, d: 0 };
  for (let i = 1; i <= k; i++) {
    const t = i / k,
      cur = { r: b - 1.55 * t, y: 4.3, top: 5.2 - 1.9 * t, d: -(D - 0.1) * t };
    const A = [[-prev.r, Y0], ...arch(prev.r, prev.y, prev.top, n), [prev.r, Y0]],
      C = [[-prev.r, Y0], ...arch(prev.r, prev.y, prev.top, n), [prev.r, Y0]],
      E = [[-cur.r, Y0], ...arch(cur.r, cur.y, cur.top, n), [cur.r, Y0]];
    for (let j = 0; j + 1 < A.length; j++) {
      // soffit from prev.d to cur.d, then the face of the next order
      quad4(out, 'stone', F.P(...A[j], prev.d), F.P(...A[j], cur.d), F.P(...A[j + 1], cur.d), F.P(...A[j + 1], prev.d), i % 2 ? STONE : TRIM);
      if (i < k) quad4(out, 'trim', F.P(...C[j], cur.d), F.P(...E[j], cur.d), F.P(...E[j + 1], cur.d), F.P(...C[j + 1], cur.d), TRIM);
      else quad4(out, 'trim', F.P(...C[j], cur.d), F.P(...E[j], cur.d), F.P(...E[j + 1], cur.d), F.P(...C[j + 1], cur.d), RELIEF);
    }
    prev = cur;
  }
  const back = prev.d,
    r = prev.r;
  flat(out, 'door', F, -r, r, Y0, 3.7, back, DOOR);
  fan(out, 'trim', [[-r, 3.7], [r, 3.7], ...arch(r, prev.y, prev.top, n).reverse()].map(([x, y]) => F.P(x, y, back)), RELIEF);
  if (L === 3) {
    fbox(out, 'trim', F, -r, r, 3.6, 3.95, back, back + 0.14, TRIM, { bottom: true });
    fbox(out, 'door', F, -0.06, 0.06, 0, 3.6, back, back + 0.08, rgb('2f2723'));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { // saints in the jambs
      const p = F.P(s * (b - 0.12 - i * 0.36), 2.4, -0.45 - i * 0.55);
      figure(out, p, 1.7, L);
    }
    for (const s of [-1, 1]) fan(out, 'trim', [F.P(s * 0.9 - 0.5, 4.2, back + 0.08), F.P(s * 0.9 + 0.5, 4.2, back + 0.08), F.P(s * 0.45, 6, back + 0.08)], TRIM);
  }
  // Cornice, gable, roof.
  if (L > 1) fbox(out, 'trim', F, -a - 0.15, a + 0.15, 9.95, 10.6, -0.4, 0.28, TRIM, { bottom: true });
  const g = 4.6,
    apex = 17.3;
  slab(out, 'stone', F, [[-g, 10.6], [g, 10.6], [0, apex]], -0.8, 0.02, TRIM);
  quad4(out, 'copper', F.P(0, apex - 0.3, -0.7), F.P(g, 10.6, -0.7), F.P(g, 10.6, -D), F.P(0, apex - 0.3, -D), COPPER);
  quad4(out, 'copper', F.P(-g, 10.6, -0.7), F.P(0, apex - 0.3, -0.7), F.P(0, apex - 0.3, -D), F.P(-g, 10.6, -D), COPPER);
  quad4(out, 'stone', F.P(-a, 10.6, 0), F.P(a, 10.6, 0), F.P(a, 10.6, -D), F.P(-a, 10.6, -D), STONE);
  for (const s of [-1, 1]) for (const [u, y, t] of [[5.35, 12.6, 16.4], [4.35, 11.8, 14.4]]) {
    const p = F.P(s * u, 0, 0.15);
    spirelet(out, [p[0], p[2]], 0.36, L === 1 ? 10.6 : Y0, y, t, L);
  }
  if (L < 2) return;
  const p = F.P(0, 0, -0.35);
  finial(out, 'trim', [p[0], apex, p[2]], 1.4, F.along, L, TRIM, 0.2);
  win(out, F, 0, 10.9, 2.1, 4, L, { pane: 'trim', glass: RELIEF, fw: 0.3, fd: 0.2 });
  figure(out, F.P(0, 11.3, 0.3), 2.5, L, TRIM);
  for (const s of [-1, 1]) figure(out, F.P(s * 0.75, 11.1, 0.25), 1.7, L, TRIM);
  if (L === 3) for (const s of [-1, 1]) {
    win(out, F, s * 2.55, 10.9, 1.2, 1.5, 2, { pane: 'trim', glass: RELIEF, fw: 0.16, fd: 0.12 });
    for (let i = 1; i < 9; i++) { // crockets
      const t = i / 9,
        q = F.P(s * g * (1 - t), 10.6 + (apex - 10.6) * t, 0);
      bud(out, 'trim', [q[0], q[1] + 0.12, q[2]], 0.17, 0.2, TRIM);
    }
  }
}

/** The gable between the towers, with the Virgin on gold mosaic. */
function gable(out, L) {
  const F = facade([-35.1, AX], [0, 1]);
  slab(out, 'stone', F, [[-3.55, TOP - 0.1], [3.55, TOP - 0.1], [3.55, 42.6], [0, 50.4], [-3.55, 42.6]], -1.6, 0.02, TRIM);
  for (const s of [-1, 1]) slab(out, 'stone', F, [[s > 0 ? 3.4 : -5.4, TOP - 0.1], [s > 0 ? 5.4 : -3.4, TOP - 0.1], ...(s > 0 ? [[5.4, 39.8], [3.4, 42.4]] : [[-3.4, 42.4], [-5.4, 39.8]])], -1.4, -0.1, TRIM);
  if (L < 2) return;
  const p = F.P(0, 0, -0.8);
  finial(out, 'trim', [p[0], 50.4, p[2]], 2.6, F.along, L, TRIM, 0.3);
  win(out, F, 0, 41.2, 4.2, 5.4, L, { pane: 'trim', glass: GOLD, fw: 0.4, fd: 0.3 });
  figure(out, F.P(0, 41.1, 0.35), 3.9, L, TRIM);
  for (const s of [-1, 1]) figure(out, F.P(s * 1.35, 41.1, 0.3), 2.5, L, TRIM);
  for (const u of [-1.9, 0, 1.9]) fan(out, 'trim', [F.P(u - 0.5, 39.9, 0.12), F.P(u, 38.9, 0.12), F.P(u + 0.5, 39.9, 0.12), F.P(u + 0.5, 40.4, 0.12), F.P(u - 0.5, 40.4, 0.12)], RELIEF); // arms
  flat(out, 'door', F, -0.45, 0.45, TOP, 38.4, 0.06, DOOR);
  fbox(out, 'trim', F, -2.6, 2.6, 40.6, 41.1, 0, 0.6, TRIM, { bottom: true });
  for (const s of [-1, 1]) {
    const q = F.P(s * 3.55, 0, -0.3);
    spirelet(out, [q[0], q[2]], 0.34, TOP, 43.4, 45.8, L);
    if (L < 3) continue;
    win(out, F, s * 4.4, 38.2, 1, 2.2, 2, { pane: 'trim', glass: RELIEF, base: -0.1, fw: 0.14, fd: 0.1 });
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      bud(out, 'trim', F.P(s * 3.55 * (1 - t), 42.6 + 7.8 * t + 0.12, -0.3), 0.18, 0.22, TRIM);
    }
    for (const u of [0, s * 1.7]) oculus(out, F, u, 39.6, 0.42, 2, { pane: 'trim', glass: RELIEF, fw: 0.12, fd: 0.14 });
  }
}

/** What is left of a tower above the gallery, 75 m high, inside its scaffold. s = 1 south, -1 north. */
function tower(out, s, L) {
  const cz = AX + s * 11.45,
    c = [-29.4, cz],
    h = 5.2;
  if (L === 0) abox(out, 'stone', [c[0] - h, TOP - 0.1, cz - h], [c[0] + h, 43.1, cz + h], STONE, { bottom: false });
  if (L > 0) {
    abox(out, 'stone', [c[0] - h, TOP - 0.1, cz - h], [c[0] + h, 57, cz + h], STONE, { bottom: false });
    lathe(out, 'stone', c, [[56.9, R8(4.5), R8(4.5)], [71, R8(4.4), R8(4.4)], [75, R8(3.6), R8(3.6)]], 8, STONE, { ...TURN, capTop: true });
    const F = facade([c[0] - h, cz], [0, 1]);
    for (const u of L === 1 ? [0] : [-0.75, 0.75]) win(out, F, u, 42.8, L === 1 ? 2.6 : 1.15, 12.6, L, { frame: TRIM, fw: 0.25, fd: 0.2 });
    if (L > 1) for (const k of [-1, 1]) fbox(out, 'trim', F, k * 2.15 - 0.22, k * 2.15 + 0.22, 40, 57, 0, 0.35, TRIM);
  }
  scaffold(out, s, c, L);
}

/** The steel scaffold round a tower with its decks, brackets, hoist and printed netting. */
function scaffold(out, s, [cx, cz], L) {
  const [x0, x1] = [-39.6, -19.4],
    inner = [2.9, 4, 5.2], // distance from the axis of the church, tier by tier
    outer = 20.1,
    tiers = [[68.2, 79.6], [79.6, 89.6], [89.6, 99.6]];
  const Z = (i) => [AX + s * inner[i], AX + s * outer].sort((a, b) => a - b);
  const [n0, n1] = Z(0);
  if (L === 0) {
    abox(out, 'net', [x0, 43, n0], [x1, 68.2, n1], NET, { bottom: true });
    tiers.forEach(([y, Y], i) => abox(out, 'steel', [x0 + i * 0.8, y, Z(i)[0]], [x1 - i * 0.8, Y, Z(i)[1]], STEEL, { bottom: false }));
    return;
  }
  const t = pick(L, 0, 0.34, 0.15, 0.1),
    bar = (p, q, w = t) => beam(out, 'steel', p, q, w, w, STEEL);
  tiers.forEach(([y, Y], i) => {
    const [z0, z1] = Z(i),
      [a, b] = [x0 + i * 0.8, x1 - i * 0.8],
      m = pick(L, 0, 3, 5, 8),
      rows = Math.round((Y - y) / pick(L, 0, 5, 2, 2));
    const line = (n, f) => { for (let k = 0; k <= n; k++) f(k / n); };
    line(m, (k) => { // standards
      const x = a + (b - a) * k,
        z = z0 + (z1 - z0) * k;
      for (const q of [z0, z1]) bar([x, y, q], [x, Y + 0.6, q]);
      if (k > 0 && k < 1) for (const q of [a, b]) bar([q, y, z], [q, Y + 0.6, z]);
    });
    for (let r = 1; r <= rows; r++) { // ledgers and decks
      const v = y + ((Y - y) * r) / rows;
      for (const q of [z0, z1]) bar([a, v, q], [b, v, q]);
      for (const q of [a, b]) bar([q, v, z0], [q, v, z1]);
      if (L === 1) {
        abox(out, 'steel', [a + 1.6, v - 2.4, z0 + 1.6], [b - 1.6, v - 2.2, z1 - 1.6], DECK, { bottom: true });
        continue;
      }
      deck(out, [a + 1.5, b - 1.5, z0 + 1.4, z1 - 1.4], [cx, cz], Math.max(1.6, 3.6 - (v - 72) * 0.07), v - 0.3, L);
    }
    if (L < 2) return;
    // Braces: zigzag over the outside; closer in a second row of standards and ledgers.
    const bays = pick(L, 0, 0, 2, 4),
      lifts = pick(L, 0, 0, 2, 5);
    for (let r = 0; r < lifts; r++) for (let k = 0; k < bays; k++) {
      const [v, V] = [y + ((Y - y) * r) / lifts, y + ((Y - y) * (r + 1)) / lifts],
        [g, G] = (r + k) % 2 ? [k, k + 1] : [k + 1, k];
      const X = (e) => a + ((b - a) * e) / bays,
        Q = (e) => z0 + ((z1 - z0) * e) / bays;
      for (const q of [z0, z1]) bar([X(g), v, q], [X(G), V, q], t * 0.8);
      for (const q of [a, b]) bar([q, v, Q(g)], [q, V, Q(G)], t * 0.8);
    }
    if (L === 3) {
      line(5, (k) => {
        const x = a + 1.5 + (b - a - 3) * k,
          z = z0 + 1.4 + (z1 - z0 - 2.8) * k;
        for (const q of [z0 + 1.4, z1 - 1.4]) bar([x, y, q], [x, Y, q]);
        if (k > 0 && k < 1) for (const q of [a + 1.5, b - 1.5]) bar([q, y, z], [q, Y, z]);
      });
      for (let r = 0; r < rows * 2; r++) {
        const v = y + ((Y - y) * (r + 0.5)) / (rows * 2);
        for (const q of [z0, z1]) bar([a, v, q], [b, v, q], t * 0.7);
        for (const q of [a, b]) bar([q, v, z0], [q, v, z1], t * 0.7);
      }
    }
  });
  // Working platform with rails at the top.
  const top = 99.6;
  if (L > 1) {
    abox(out, 'steel', [cx - 3, top + 2, cz - 3], [cx + 3, top + 2.15, cz + 3], DECK);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bar([cx + sx * 3, top - 0.4, cz + sz * 3], [cx + sx * 3, top + 3.2, cz + sz * 3]);
    for (const y of [2.7, 3.2]) for (const k of [-1, 1]) {
      bar([cx - 3, top + y, cz + k * 3], [cx + 3, top + y, cz + k * 3]);
      bar([cx + k * 3, top + y, cz - 3], [cx + k * 3, top + y, cz + 3]);
    }
  }
  netting(out, s, [x0, x1, n0, n1], L);
  // Bearing truss under the scaffold and the struts back to the tower.
  const B = 41,
    sideF = [[west(x0), n0, n1], [s > 0 ? south(n1) : north(n0), ...(s > 0 ? [x0, x1] : [-x1, -x0])], [s > 0 ? north(n0) : south(n1), ...(s > 0 ? [-x1, -x0] : [x0, x1])]];
  abox(out, 'steel', [x0 + 0.2, 42.7, n0 + 0.2], [x1 - 0.2, 42.95, n1 - 0.2], DECK, { bottom: true });
  for (const [F, a, b] of sideF) {
    for (const y of [B, 43]) bar(F.P(a, y, 0), F.P(b, y, 0), t * 1.8);
    if (L < 2) continue;
    const n = pick(L, 0, 0, 6, 9),
      w = (b - a) / n;
    for (let i = 0; i < n; i++) {
      bar(F.P(a + i * w, i % 2 ? 43 : B, 0), F.P(a + (i + 1) * w, i % 2 ? B : 43, 0), t * 1.5);
      bar(F.P(a + (i + 0.5) * w, B, 0), F.P(a + (i + 0.5) * w, 38.4, -(F.along[0] ? 2.8 : 4.4)), t * 1.5);
    }
    // Open lattice where the netting is cut short.
    if (F === sideF[0][0]) {
      const [p, q] = s > 0 ? [n0, cz - 1.9] : [cz + 1.9, n1];
      for (const y of [45, 47]) bar(F.P(p, y, 0), F.P(q, y, 0));
      for (let i = 0; i <= 4; i++) bar(F.P(p + ((q - p) * i) / 4, 43, 0), F.P(p + ((q - p) * i) / 4, 47.2, 0));
      if (L === 3) for (let i = 0; i < 4; i++) for (const y of [43, 45]) bar(F.P(p + ((q - p) * (i + (y > 44 ? 1 : 0))) / 4, y, 0), F.P(p + ((q - p) * (i + (y > 44 ? 0 : 1))) / 4, y + 2, 0));
      for (let y = 57.5; y < 62; y += 2) bar(F.P(cz - 1.9, y, -0.1), F.P(cz + 1.9, y, -0.1), t * 1.4);
    }
  }
  // Hoist mast beside the scaffold.
  const mz = AX + s * 21.6,
    mx = -33;
  if (L === 1) bar([mx, 0, mz], [mx, 101.5, mz], 0.5);
  else {
    for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [0.35, 0.35], [-0.35, 0.35]]) bar([mx + dx, Y0, mz + dz], [mx + dx, 101.5, mz + dz], 0.09);
    const n = pick(L, 0, 0, 17, 50);
    for (let i = 0; i < n; i++) {
      const [v, V] = [(i * 101) / n, ((i + 1) * 101) / n];
      bar([mx - 0.35, v, mz + s * 0.35], [mx + 0.35, V, mz + s * 0.35], 0.07);
      if (L === 3) bar([mx - 0.35, V, mz - 0.35], [mx - 0.35, v, mz + 0.35], 0.07);
    }
    for (let y = 44; y < 99; y += pick(L, 0, 0, 18, 9)) bar([mx, y, mz], [mx, y, AX + s * outer], 0.1);
  }
}

/** One plank deck with the round hole left for the spire. */
function deck(out, [x0, x1, z0, z1], [cx, cz], r, y, L) {
  const n = L === 3 ? 12 : 8,
    H = Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * (i + 0.5)) / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; }),
    hit = ([x, z]) => { // the same bearing on the edge of the deck
      const dx = x - cx,
        dz = z - cz,
        k = Math.min(dx > 0 ? (x1 - cx) / dx : (x0 - cx) / dx, dz > 0 ? (z1 - cz) / dz : (z0 - cz) / dz);
      return [cx + dx * k, cz + dz * k];
    };
  for (let i = 0; i < n; i++) {
    const [a, b] = [H[i], H[(i + 1) % n]],
      [A, B] = [hit(a), hit(b)],
      ring = [a, A];
    if (Math.abs(A[0] - B[0]) > 0.01 && Math.abs(A[1] - B[1]) > 0.01) ring.push([a[0] + b[0] > 2 * cx ? x1 : x0, a[1] + b[1] > 2 * cz ? z1 : z0]);
    ring.push(B, b);
    fan(out, 'steel', ring.map(([x, z]) => [x, y, z]).reverse(), DECK);
    fan(out, 'steel', ring.map(([x, z]) => [x, y - 0.12, z]), DECK);
  }
}

/** Printed netting: the belfry it hides, drawn on it. */
function netting(out, s, [x0, x1, z0, z1], L) {
  const F = west(x0),
    top = 68.2,
    c = (z0 + z1) / 2,
    w = 1.9,
    cutL = s > 0 ? 47.2 : 43,
    cutR = s > 0 ? 43 : 47.2;
  const T = 0.06;
  // West side in two hangings with an opening before the belfry window.
  fbox(out, 'net', F, z0, c - w, cutL, 62.4, -T, 0, NET, { bottom: true });
  fbox(out, 'net', F, c + w, z1, cutR, 62.4, -T, 0, NET, { bottom: true });
  fbox(out, 'net', F, z0, z1, 62.4, top, -T, 0, NET, { bottom: true });
  for (const [G, a, b] of [[south(z1), x0, x1], [north(z0), -x1, -x0], [east(x1), -z1, -z0]]) fbox(out, 'net', G, a, b, 43, top, -T, 0, NET, { bottom: true });
  if (L < 1) return;
  const sides = [[F, c], [south(z1), (x0 + x1) / 2], [north(z0), -(x0 + x1) / 2], [east(x1), -c]];
  sides.forEach(([G, m], i) => {
    for (const k of [-1, 1]) { // pale strips of the printed tower, its shadows, its gabled corner openings
      const low = i ? 43.2 : k < 0 ? cutL + 0.1 : cutR + 0.1;
      flat(out, 'net', G, m + k * 3.65 - 1.6, m + k * 3.65 + 1.6, low, 58.4, 0.03, NETPALE);
      if (L > 1) flat(out, 'net', G, m + k * 3.1 - 0.62, m + k * 3.1 + 0.62, low + 1.2, 55.2, 0.055, NETDARK);
      flat(out, 'net', G, m + k * 3.65 - 1.75, m + k * 3.65 + 1.75, 58.4, 60.2, 0.04, rgb('a08f8a'));
      if (L < 2) continue;
      fan(out, 'net', [G.P(m + k * 3.65 - 1.5, 60.2, 0.03), G.P(m + k * 3.65 + 1.5, 60.2, 0.03), G.P(m + k * 3.65 + 1.5, 64.6, 0.03), G.P(m + k * 3.65, 67.6, 0.03), G.P(m + k * 3.65 - 1.5, 64.6, 0.03)], NETPALE);
      win(out, G, m + k * 3.65, 60.4, 1.3, 4.4, 1, { pane: 'net', glass: NETDARK });
      if (L === 3) {
        for (const e of [-1, 1]) flat(out, 'net', G, m + k * 3.65 + e * 1.62 - 0.08, m + k * 3.65 + e * 1.62 + 0.08, low, 67.5, 0.05, rgb('c9bcb6'));
        for (let j = 0; j < 8; j++) flat(out, 'net', G, m + k * 3.65 - 1.55 + j * 0.42, m + k * 3.65 - 1.4 + j * 0.42, 59, 60, 0.06, NETDARK);
        for (let j = 0; j < 3; j++) fan(out, 'net', [G.P(m + k * 3.65 - 1.2 + j * 1.05, 57.8, 0.06), G.P(m + k * 3.65 - 0.85 + j * 1.05, 57, 0.06), G.P(m + k * 3.65 - 0.5 + j * 1.05, 57.8, 0.06)], NETDARK);
      }
    }
    if (i) { // the belfry window printed where the other sides are not open
      flat(out, 'net', G, m - 1.3, m + 1.3, 44.5, 56, 0.03, NETDARK);
    }
    if (L < 2) return;
    oculus(out, G, m, 65.7, 1.75, L, { pane: 'net', glass: NETDARK, slot: 'net', frame: NETPALE, fw: 0.14, fd: 0.08 });
    if (L === 3) for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6,
        q = (r) => G.P(m + r * Math.cos(a), 65.7 + r * Math.sin(a), 0.09);
      beam(out, 'net', q(1.2), q(1.6), 0.13, 0.03, rgb('bba878'));
    }
    if (L === 3) { // cords along the hems
      const [a, b] = i === 0 ? [z0, z1] : i === 3 ? [-z1, -z0] : i === 1 ? [x0, x1] : [-x1, -x0];
      flat(out, 'net', G, a, b, 62.3, 62.45, 0.07, NETDARK);
    }
  });
}

/** The hall church east of the towers, its choir and the sacristy on the north side. */
function church(out, L) {
  const EAVE = 25.6,
    RIDGE = 44,
    zs = 10.4,
    zn = -27.1,
    ns = -0.4,
    nn = -17.6; // walls of the middle nave in the choir
  const APSE = [[7, ns], [33, ns], [37.6, ns], [43.1, -5.9], [43.1, -12.5], [37.7, nn], [33, nn], [7, nn]];
  extrude(out, 'stone', [[-23.4, zs], [7.1, zs], [6.3, zn], [-23.4, zn]], Y0, 24.9, OLD, { bottom: false });
  extrude(out, 'stone', APSE, Y0, EAVE, OLD, { bottom: false });
  // Main roof with the hip over the apse.
  const o = L > 0 ? 0.5 : 0.1,
    e = EAVE - 0.05,
    end = [31.8, RIDGE, -9],
    R = [[-34, e, ns + o], [33.2, e, ns + o], [37.8, e, ns + o], [43.1 + o, e, -5.7], [43.1 + o, e, -12.7], [37.9, e, nn - o], [33.2, e, nn - o], [-34, e, nn - o]],
    w = [-34, RIDGE, -9];

  quad4(out, 'copper', R[0], [31.8, e, ns + o], end, w, COPPER);
  quad4(out, 'copper', [31.8, e, nn - o], R[7], w, end, COPPER);
  const hip = [[31.8, e, ns + o], R[2], R[3], R[4], R[5], [31.8, e, nn - o]];
  for (let i = 0; i + 1 < hip.length; i++) tri(out, 'copper', hip[i], hip[i + 1], end, COPPER);
  if (L > 1) extrude(out, 'copper', [[7, ns + o], [37.8, ns + o], [43.6, -5.7], [43.6, -12.7], [37.9, nn - o], [7, nn - o]], e - 0.3, e, SEAM, { top: false, bottom: true });
  const slope = (z0) => (y) => z0 + (-9 - z0) * ((y - e) / (RIDGE - e)); // z on a roof plane at height y
  const zS = slope(ns + o),
    zN = slope(nn - o);
  if (L > 1) {
    beam(out, 'copper', w, end, 0.34, 0.3, SEAM);
    const n = pick(L, 0, 0, 8, 13);
    for (let i = 0; i <= n; i++) { // ribs of the copper sheeting
      const x = -21 + (52.6 * i) / n;
      for (const [z, y0] of [[zS, x < 7 ? 33 : e], [zN, x < 6 ? 33 : e]]) beam(out, 'copper', [x, y0 + 0.08, z(y0)], [x, RIDGE, -9], 0.2, 0.24, SEAM);
    }
    for (const p of hip.slice(1, 5)) beam(out, 'copper', p, end, 0.2, 0.2, SEAM);
    if (L === 3) for (const [z, d] of [[zS, 1], [zN, -1]]) for (const [y, list] of [[39.6, [-16, -8, 0, 8, 16, 24]], [34.6, [-13, 4.6, 11, 19, 27]], [30.4, [10, 22]]]) for (const x of list) { // hatches
      const F = facade([x, z(y)], [d, 0]);
      fan(out, 'glass', [F.P(-0.45, y + 0.05, 0.42), F.P(0.45, y + 0.05, 0.42), F.P(0, y + 1, 0.42)], GLASS);
      tri(out, 'copper', F.P(-0.6, y - 0.1, 0.5), F.P(0, y + 1.15, 0.5), F.P(0, y + 1.2, -0.55), SEAM);
      tri(out, 'copper', F.P(0, y + 1.15, 0.5), F.P(0.6, y - 0.1, 0.5), F.P(0, y + 1.2, -0.55), SEAM);
    }
    finial(out, 'steel', [end[0], RIDGE, end[2]], 3, [0, 1], L, DECK, 0.12);
  }
  // Aisles of the nave: four gables a side, each with its own roof, tall windows, stepped buttresses.
  for (const [F, z, sg, xs, piers, proj] of [
    [south(zs), zs, 1, [-18.6, -11.5, -4.2, 3.4], [-22.2, -15.1, -7.9, -0.4, 7.05], 3.2],
    [north(zn), zn, -1, [-19.3, -12, -4.5, 2.6], [-22.9, -15.7, -8.2, -0.9], 2.1]]) {
    for (const x of xs) {
      const u = sg * x,
        half = 3.72;
      if (sg > 0) cross(out, x, half, zS(24.9), z - 0.05, 24.9, 32.6, COPPER);
      else cross(out, x, half, z + 0.05, zN(24.9), 24.9, 32.6, COPPER);
          slab(out, 'stone', F, [[u - half, 24.5], [u + half, 24.5], [u + 3.05, 26.2], [u, 32.95], [u - 3.05, 26.2]], -0.7, 0.03, OLD);
      if (L < 1) continue;
      win(out, F, u, 7.6, 2.3, 12.7, L, { lights: 2, frame: RELIEF, fw: 0.42, fd: 0.2, steps: pick(L, 1, 2, 3, 5) });
      if (L < 2) continue;
      win(out, F, u, 26.1, 0.75, 4, L, { frame: RELIEF, fw: 0.2, fd: 0.14 });
      fbox(out, 'trim', F, u - half, u + half, 24.4, 24.75, -0.05, 0.25, RELIEF, { bottom: true });
      const p = F.P(u, 0, -0.3);
      finial(out, 'trim', [p[0], 32.9, p[2]], 1.2, F.along, L, RELIEF, 0.18);
      if (L === 3) for (const s of [-1, 1]) {
        oculus(out, F, u + s * 1.5, 26.6, 0.36, 2, { fw: 0.1, fd: 0.1, frame: RELIEF });
        for (let k = 1; k < 7; k++) bud(out, 'trim', F.P(u + s * 3.05 * (1 - k / 7), 26.2 + (6.75 * k) / 7 + 0.1, -0.1), 0.15, 0.18, RELIEF);
      }
    }
    for (const x of piers) if (L > 0) {
      buttress(out, F, sg * x, 1.8, [[9.2, proj], [16.5, proj * 0.78], [25.2, proj * 0.52]], L, { color: OLD, cap: RELIEF, back: -0.6 });
      const p = F.P(sg * x, 0, proj * 0.26);
      spirelet(out, [p[0], p[2]], 0.62, 25, 27.6, 31, L, RELIEF);
    }
  }
  choir(out, L, { APSE, EAVE, ns, nn });
}

/** Side chapels of the choir under lean-to roofs, the apse, the two stair turrets, the sacristy. */
function choir(out, L, { EAVE, ns, nn }) {
  const S = [[7, ns], [7.05, 10], [26.3, 10], [29.8, 6.4], [30.6, 1.6], [30.6, ns]],
    N = [[7, nn], [30.2, nn], [30.1, -20], [29.6, -23.6], [26.6, -27.2], [6.3, -27.2]];
  extrude(out, 'stone', [S[0], S[5], S[4], S[3], S[2], S[1]].reverse(), Y0, 17.5, OLD, { bottom: false });
  extrude(out, 'stone', N.slice().reverse(), Y0, 17.5, OLD, { bottom: false });
  const e = 17.4,
    t = 24.4,
    o = L > 0 ? 0.35 : 0.05;
  // Lean-to roofs, hipped round the end.
  const A = [25.6, t, ns + 0.02],
    A0 = [7, t, ns + 0.02],
    B = [24.8, t, nn - 0.02],
    B0 = [6.6, t, nn - 0.02];
  quad4(out, 'copper', [7, e, 10 + o], [25.6, e, 10 + o], A, A0, COPPER);
  for (const [p, q] of [[[25.6, e, 10 + o], [26.45, e, 10 + o]], [[26.45, e, 10 + o], [29.8 + o, e, 6.5]], [[29.8 + o, e, 6.5], [30.6 + o, e, 1.5]], [[30.6 + o, e, 1.5], [30.6 + o, e, ns]]]) tri(out, 'copper', p, q, A, COPPER);
  quad4(out, 'copper', [24.8, e, -27.2 - o], [6.6, e, -27.2 - o], B0, B, COPPER);
  for (const [p, q] of [[[30.2 + o, e, nn], [30.1 + o, e, -20]], [[30.1 + o, e, -20], [29.6 + o, e, -23.7]], [[29.6 + o, e, -23.7], [26.6, e, -27.2 - o]], [[26.6, e, -27.2 - o], [24.8, e, -27.2 - o]]]) tri(out, 'copper', p, q, B, COPPER);
  fan(out, 'stone', [[7, 17.4, 10.02], [7, 24.4, ns], [7, 17.4, ns]].reverse(), OLD);
  annex(out, L);
  if (L < 1) return;
  // Windows of the side chapels and of the apse.
  const south1 = south(10),
    face = (p, q) => wall(p, q).F;
  for (const x of [12, 21.5]) win(out, south1, x, 4.8, 2.9, 10.6, L, { lights: 3, frame: RELIEF, fw: 0.45, fd: 0.2 });
  win(out, face(S[2], S[3]), 0, 4.8, 2.3, 10, L, { lights: 2, frame: RELIEF, fw: 0.4, fd: 0.2 });
  win(out, face(S[3], S[4]), 0, 4.8, 2.3, 10, L, { lights: 2, frame: RELIEF, fw: 0.4, fd: 0.2 });
  for (const [p, q] of [[N[3], N[4]].reverse(), [N[2], N[3]].reverse()]) win(out, face(p, q), 0, 6, 1.9, 8.8, L, { lights: 2, frame: RELIEF, fw: 0.4, fd: 0.2 });
  const P = [[33, ns], [37.6, ns], [43.1, -5.9], [43.1, -12.5], [37.7, nn], [33, nn]];
  for (let i = 0; i + 1 < P.length; i++) {
    const { F, h } = wall(P[i], P[i + 1]);
    win(out, F, 0, 5.4, 2.1, 11.6, L, { lights: 2, frame: RELIEF, fw: 0.42, fd: 0.2 });
    oculus(out, F, 0, 21.4, 1.05, L, { fw: 0.35, frame: RELIEF });
    if (L > 1) { // openwork parapet
      fbox(out, 'trim', F, -h, h, EAVE - 0.35, EAVE + 0.1, -0.1, 0.62, RELIEF, { bottom: true });
      rail(out, F, -h, h, EAVE + 0.1, 1.1, 0.6, L, { step: 0.55, piers: 4, color: RELIEF, thick: 0.2 });
      fbox(out, 'trim', F, -h, h, 4.4, 4.75, -0.05, 0.22, RELIEF, { bottom: true });
    }
  }
  // Buttresses standing out from the corners.
  const radial = (p, a, stages, y1, y2) => {
    const l = Math.hypot(...a),
      F = facade(p, [-a[1] / l, a[0] / l]);
    // the facade's outside is to the right of its direction
    buttress(out, F, 0, 1.8, stages, L, { color: OLD, cap: RELIEF, back: -0.6 });
    const q = F.P(0, 0, stages.at(-1)[1] * 0.45);
    spirelet(out, [q[0], q[2]], 0.6, stages.at(-1)[0], y1, y2, L, RELIEF);
  };
  const T = [[8.5, 2.2], [16.5, 1.8], [24, 1.3]];
  radial([37.6, ns], [0.42, 1], T, 28.6, 32.2);
  radial([43.1, -5.9], [1, 0.42], T, 28.6, 32.2);
  radial([43.1, -12.5], [1, -0.42], T, 28.6, 32.2);
  radial([37.7, nn], [0.42, -1], T, 28.6, 32.2);
  const U = [[7.5, 2.1], [16.8, 1.3]];
  radial([16.9, 10], [0, 1], U, 19, 22);
  radial([26.3, 10], [0.45, 1], U, 19, 22);
  radial([29.8, 6.4], [1, 0.5], U, 19, 22);
  radial([26.7, -27.2], [0.7, -1], U, 19, 22);
  // Stair turrets where the choir begins.
  for (const c of [[31.6, 0.9], [31.7, -18.9]]) {
    const n = pick(L, 6, 6, 8, 8);
    lathe(out, 'stone', c, [[Y0, 1.65, 1.65], [20, 1.65, 1.65], [20.4, 1.45, 1.45], [30, 1.45, 1.45]], n, OLD);
    lathe(out, 'trim', c, [[29.9, 1.75, 1.75], [30.4, 1.3, 1.3], [36.5, 0.08, 0.08]], n, RELIEF, { capBottom: L > 1 });
    if (L < 2) continue;
    for (let k = 0; k < 8; k++) {
      const a = (k + 0.5) * (Math.PI / 4),
        r = 1.45 * Math.cos(Math.PI / 8),
        F = facade([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      win(out, F, 0, 25.6, 0.55, 3.6, 2, { fw: 0.12, fd: 0.1, frame: RELIEF, steps: 1 });
      if (L === 3) fan(out, 'trim', [F.P(-0.55, 29.9, 0.3), F.P(0.55, 29.9, 0.3), F.P(0, 31.9, 0.2)], RELIEF);
    }
  }
}

/** The sacristy and treasury along the north side, with the round room at their east end. */
function annex(out, L) {
  const [x0, x1, z0, z1] = [5.6, 26.3, -35.8, -27.2],
    e = 10,
    r = 15,
    m = (z0 + z1) / 2,
    o = L > 0 ? 0.35 : 0;
  abox(out, 'stone', [x0, Y0, z0], [x1, e, z1 + 0.1], OLD, { bottom: false });
  quad4(out, 'copper', [x1 + o, e - 0.1, z0 - o], [x0 - o, e - 0.1, z0 - o], [x0 - o, r, m], [x1 + o, r, m], COPPER);
  quad4(out, 'copper', [x0 - o, e, z1], [x1 + o, e, z1], [x1 + o, r, m], [x0 - o, r, m], COPPER);
  tri(out, 'stone', [x0, e - 0.1, z0], [x0, e - 0.1, z1], [x0, r, m], OLD);
  tri(out, 'stone', [x1, e - 0.1, z1], [x1, e - 0.1, z0], [x1, r, m], OLD);
  // Lower range and its polygonal end under a pointed roof.
  const c = [35.2, -30.9],
    n = pick(L, 6, 8, 8, 8);
  abox(out, 'stone', [x1 - 0.1, Y0, -34.7], [35.2, 7.6, -27.2], OLD, { bottom: false });
  quad4(out, 'copper', [35.2, 7.5, -34.7 - o], [x1, 7.5, -34.7 - o], [x1, 11.4, -30.9], [35.2, 11.4, -30.9], COPPER);
  quad4(out, 'copper', [x1, 7.5, -27.2 + o], [35.2, 7.5, -27.2 + o], [35.2, 11.4, -30.9], [x1, 11.4, -30.9], COPPER);
  lathe(out, 'stone', c, [[Y0, R8(3.8), R8(3.8)], [7.8, R8(3.8), R8(3.8)]], n, OLD, TURN);
  lathe(out, 'copper', c, [[7.7, R8(4.15), R8(4.15)], [13, 0.12, 0.12]], n, COPPER, { ...TURN, capBottom: true });
  if (L < 1) return;
  const F = north(z0);
  for (const x of [9, 13.6, 18.2, 22.8]) win(out, F, -x, 3.2, 1.4, 4.6, L, { lights: 2, frame: RELIEF, fw: 0.25, fd: 0.14 });
  if (L < 2) return;
  for (const x of [6.8, 11.3, 15.9, 20.5, 25]) buttress(out, F, -x, 1, [[4, 1], [8.6, 0.6]], L, { color: OLD, cap: RELIEF, back: 0 });
  for (let k = -2; k <= 1; k++) {
    const a = (k * Math.PI) / 4,
      G = facade([c[0] + 3.8 * Math.cos(a), c[1] + 3.8 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    oculus(out, G, 0, 5, 0.75, L, { fw: 0.24, fd: 0.14, frame: RELIEF });
  }
  if (L === 3) finial(out, 'steel', [c[0], 13, c[1]], 1.2, [0, 1], L, DECK, 0.1);
}

function model(out, L) {
  front(out, L);
  for (const s of [1, -1]) tower(out, s, L);
  church(out, L);
}

const draw = (L) => (out) => model(out, L);
export const raw = { skyline: draw(0), district: draw(1), street: draw(2), closeup: draw(3) };
const over = [...new Set(OVER)];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
