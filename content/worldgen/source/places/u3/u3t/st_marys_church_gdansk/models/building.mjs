/**
 * St. Mary's Church, Gdansk: the great Brick Gothic hall church of 1343 to 1502. A massive west tower under
 * twin tiled roofs, three naves of equal height under parallel roofs, a three-aisled transept nearly as long
 * as the nave, and seven slender turrets, five of them with copper spires, at the corners of nave, transept
 * and choir. Pinnacled gables close the ends of the roofs; copper fleches stand on the crossing and the nave.
 *
 * Frame (footprint.json): +X runs along the church from the tower to the choir (east by south), +Z to the
 * south side. The plan is the mapped outline and parts; heights were found by fitting cameras to three
 * licensed photographs together against that plan (reference-observations.json).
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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.68 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.4 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const OVER = ['trim', 'glass', 'door', 'gold'];

const BRICK = rgb('9f7361'),
  DARKER = rgb('8b6355'),
  STONE = BRICK,
  TRIM = rgb('d8d2c5'),
  CAP = TRIM,
  FRIEZE = rgb('b5ab97'),
  TILE = rgb('ad6a55'),
  COPPER = rgb('93b3a2'),
  AGED = rgb('84705f'),
  GOLD = rgb('d2b45e'),
  MULLION = rgb('a18c7e'),
  GLASS = rgb('4d5355'),
  DOOR = rgb('5d4a40');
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
const Y0 = -1.2,
  CORNICE = 28.3, // white line round the whole church
  AX = -4.75; // axis of nave and choir
const TURN = { rotation: Math.PI / 8 };
const R8 = (s) => s / Math.cos(Math.PI / 8);

/** The facade from p to q, outside on the right hand, with its half length. */
const wall = (p, q) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return { F: facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]), h: l / 2 };
};
const line = (pts) => pts.slice(0, -1).map((p, i) => wall(p, pts[i + 1]));

// The outer wall, counterclockwise seen from above, from the south-west corner of the south aisle.
const SHELL = [[-40.3, 16.1], [1, 16.1], [1, 28.4], [35, 28.4], [36, 26.9], [36.1, 12.8], [49.5, 12.8], [51.6, 11.2], [51.7, -20.4], [50.8, -21.4], [35.8, -21.4], [35.8, -30.2], [28.1, -30.3], [28.1, -36.2], [27, -37.4], [2.4, -37.6], [0.8, -36.1], [0.7, -24.9], [-39.3, -24.9], [-40.6, -23.6]];

/** A brick prism of roof along x or z with closed ends. */
function gabled(out, dir, c, a0, a1, half, eave, ridge, L, color = TILE) {
  const P = dir === 'x' ? (a, s, y) => [a, y, c + s] : (a, s, y) => [c - s, y, a];
  quad4(out, 'tile', P(a0, half, eave), P(a1, half, eave), P(a1, 0, ridge), P(a0, 0, ridge), color);
  quad4(out, 'tile', P(a1, -half, eave), P(a0, -half, eave), P(a0, 0, ridge), P(a1, 0, ridge), color);
  tri(out, 'brick', P(a0, -half, eave), P(a0, half, eave), P(a0, 0, ridge), BRICK);
  tri(out, 'brick', P(a1, half, eave), P(a1, -half, eave), P(a1, 0, ridge), BRICK);
  if (L > 1) beam(out, 'tile', P(a0, 0, ridge + 0.04), P(a1, 0, ridge + 0.04), 0.3, 0.24, color);
}

/** Pointed windows with stone frame and slim brick mullions. */
const lancet = (out, F, u, y0, w, top, L, lights = 3, o = {}) => {
  win(out, F, u, y0, w, top - y0, L, { lights, rise: w * 0.95, frame: MULLION, fw: 0.2, fd: 0.12, steps: pick(L, 1, 2, 3, 6), ...o });
  if (L === 3) for (let y = y0 + 1.6; y < top - w; y += 1.6) flat(out, 'trim', F, u - w / 2, u + w / 2, y, y + 0.07, 0.075, MULLION);
};
/** A tall window in a deep brick recess with a square white frame above it. */
function framed(out, F, u, y0, w, top, L, lights = 4) {
  lancet(out, F, u, y0, w, top, L, lights, { frame: DARKER, slot: 'brick', fw: 0.75, fd: 0.24 });
  if (L < 2) return;
  const a = w / 2 + 1.05,
    y1 = Math.min(top + 1.5, CORNICE - 0.5);
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * a - 0.09, u + s * a + 0.09, y0, y1, -0.02, 0.12, TRIM);
  fbox(out, 'trim', F, u - a - 0.09, u + a + 0.09, y1, y1 + 0.18, -0.02, 0.13, TRIM, { bottom: true });
}

/** A gable of brick strips, each ending in a small capped pinnacle. */
function stripGable(out, F, u, half, apex, L, { n = 7, base = CORNICE, extra = 1.3, t = 0.9, cross = true } = {}) {
  const foot = base + 1.6,
    rake = (x) => foot + (apex - foot) * (1 - Math.abs(x) / half);
  slab(out, 'brick', F, [[u - half, base], [u + half, base], [u + half, foot], [u, apex], [u - half, foot]], -t, 0.02, BRICK);
  if (L < 1) return;
  const m = pick(L, 0, 3, n, n);
  for (let i = 0; i <= m; i++) {
    const x = -half + 0.35 + (i * (2 * half - 0.7)) / m,
      Y = rake(x) + extra * (i % 2 ? 0.75 : 1),
      w = L === 1 ? 0.45 : 0.26;
    fbox(out, 'brick', F, u + x - w, u + x + w, base + 0.1, Y, -0.3, 0.3, BRICK);
    const p = F.P(u + x, 0, 0);
    pyramid(out, 'tile', [p[0], p[2]], [w + 0.12, w + 0.12], Y, Y + 1.15, TILE);
  }
  if (L > 1) for (let i = 0; i < n; i++) { // openings between the strips
    const x = -half + 0.35 + ((i + 0.5) * (2 * half - 0.7)) / n,
      w = Math.min(0.62, ((2 * half) / n) * 0.42);
    for (const [y, h] of [[base + 0.9, 1.5], [base + 3.5, 1.7], [base + 6.3, 1.8]]) if (y + h < rake(x) - 0.4) win(out, F, u + x, y, w, h, 2, { frame: DARKER, slot: 'brick', fw: 0.09, fd: 0.09, rise: w * 0.8, steps: L === 3 ? 2 : 1 });
  }
  if (!cross) return;
  const p = F.P(u, 0, 0),
    top = apex + extra + 1.05;
  if (L > 1) {
    lathe(out, 'copper', [p[0], p[2]], [[top - 0.3, 0.12, 0.12], [top + 0.05, 0.38, 0.38], [top + 0.45, 0.3, 0.3], [top + 0.8, 0.04, 0.04]], 8, COPPER);
    finial(out, 'gold', [p[0], top + 0.8, p[2]], 1.4, F.along, L, GOLD, 0.1);
  }
}

/** Rod, ball and vane at the tip of a spire. */
function tip(out, [x, z], y0, yb, Y, L) {
  beam(out, 'copper', [x, y0, z], [x, Y, z], pick(L, 0.3, 0.2, 0.13, 0.13), pick(L, 0.3, 0.2, 0.13, 0.13), COPPER);
  if (L < 2) return;
  lathe(out, 'gold', [x, z], [[yb - 0.35, 0.05, 0.05], [yb - 0.18, 0.3, 0.3], [yb + 0.18, 0.3, 0.3], [yb + 0.35, 0.05, 0.05]], L === 3 ? 8 : 5, GOLD);
  if (L === 3) {
    fbox(out, 'gold', facade([x, z], [1, 0]), 0.08, 1, Y - 1.3, Y - 0.8, -0.03, 0.03, GOLD, { bottom: true });
    beam(out, 'gold', [x - 0.35, Y - 0.35, z], [x + 0.35, Y - 0.35, z], 0.07, 0.07, GOLD);
  }
}

/** An eight-sided corner turret with white bands, windows and its roof. */
function turret(out, c, r, foot, eave, L, { spire = null, cone = null, crown = false, base = CORNICE - 0.2 } = {}) {
  const n = pick(L, 6, 8, 8, 8);
  lathe(out, 'brick', c, [[base, R8(r), R8(r)], [eave, R8(r), R8(r)]], n, BRICK, TURN);
  if (L > 1) for (const y of [foot + 2.4, foot + (eave - foot) * 0.5, eave - 3.1]) lathe(out, 'trim', c, [[y, R8(r + 0.1), R8(r + 0.1)], [y + 0.22, R8(r + 0.1), R8(r + 0.1)]], 8, TRIM, { ...TURN, capTop: true, capBottom: true });
  if (L > 1) for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      F = facade([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    win(out, F, 0, eave - 2.3, 0.6, 1.6, L === 3 ? 3 : 2, { frame: TRIM, pane: i % 2 ? 'trim' : 'glass', glass: i % 2 ? FRIEZE : GLASS, fw: 0.1, fd: 0.07, steps: 2 });
    if (L === 3 && i % 2 === 0) for (const y of [foot + 3.4, foot + (eave - foot) * 0.5 + 1]) flat(out, 'glass', F, -0.12, 0.12, y, y + 1.1, 0.04, GLASS);
    if (crown) { // small copper gables round the foot of the spire
      const G = facade([c[0] + (r + 0.32) * Math.cos(a), c[1] + (r + 0.32) * Math.sin(a)], [Math.sin(a), -Math.cos(a)]),
        w = (r + 0.32) * Math.tan(Math.PI / 8);
      slab(out, 'copper', G, [[-w * 0.92, eave - 0.1], [w * 0.92, eave - 0.1], [0, eave + 2.1]], -0.35, 0, COPPER);
      if (L === 3) bud(out, 'gold', G.P(0, eave + 2.3, -0.1), 0.14, 0.2, GOLD);
    }
  }
  if (spire) {
    const [top, ball, Y] = spire;
    if (L > 0) lathe(out, 'copper', c, [[eave - 0.15, R8(r + 0.35), R8(r + 0.35)], [eave + 1.6, R8(r * 0.86), R8(r * 0.86)], [top, 0.12, 0.12]], n, COPPER, { ...TURN, capBottom: true });
    else lathe(out, 'copper', c, [[eave - 0.1, R8(r + 0.2), R8(r + 0.2)], [top, 0.12, 0.12]], n, COPPER, TURN);
    if (L > 0) tip(out, c, top - 0.3, ball, Y, L);
    if (L === 3) for (let k = 0; k < 8; k++) { // standing seams at the corners
      const a = Math.PI / 8 + (k * Math.PI) / 4,
        q = R8(r * 0.86);
      beam(out, 'copper', [c[0] + q * Math.cos(a), eave + 1.6, c[1] + q * Math.sin(a)], [c[0] + 0.12 * Math.cos(a), top, c[1] + 0.12 * Math.sin(a)], 0.1, 0.1, COPPER);
    }
  }
  if (cone) {
    const [top, Y] = cone;
    lathe(out, 'tile', c, [[eave - 0.15, R8(r + 0.4), R8(r + 0.4)], [top - 0.9, 0.42, 0.42]], n, TILE, { ...TURN, capBottom: L > 0 });
    if (L > 0) lathe(out, 'copper', c, [[top - 1, 0.55, 0.55], [top + 0.4, 0.06, 0.06]], pick(L, 4, 5, 8, 8), COPPER);
    if (L > 1) tip(out, c, top, top + 1.1, Y, L);
  }
}

/** Walls of naves, transept and choir with their windows and parapets. */
function body(out, L) {
  extrude(out, 'brick', SHELL, Y0, CORNICE, BRICK, { bottom: false });
  // Plain wall above the white line round the east side.
  extrude(out, 'brick', [[25.6, 27.9], [35, 27.9], [35.9, 26.8], [36, 12.7], [51.3, 12.7], [51.3, -21.3], [35.7, -21.3], [35.7, -30.1], [25.6, -30.1]], CORNICE - 0.2, 30.5, BRICK);
  if (L < 1) return;
  const edges = line([...SHELL, SHELL[0]]);
  edges.forEach(({ F, h }, i) => {
    if (i === SHELL.length - 1) return; // behind the tower
    if (L > 1) {
      fbox(out, 'trim', F, -h, h, CORNICE - 0.32, CORNICE + 0.03, -0.05, 0.2, TRIM, { bottom: true });
      fbox(out, 'trim', F, -h, h, 1.5, 1.75, -0.05, 0.18, TRIM);
      fbox(out, 'brick', F, -h, h, Y0, 1.5, -0.05, 0.14, DARKER);
    } else if (h > 3) flat(out, 'trim', F, -h, h, CORNICE - 0.6, CORNICE, 0.12, TRIM);
  });
  // Arcaded and battlemented parapets of the naves.
  for (const [F, a, b] of [[south(16.1), -36, 1], [north(-24.9), -0.7, 35.4], [west(0.95), 17, 25], [west(0.75), -34.4, -25]]) {
    fbox(out, 'brick', F, a, b, CORNICE, 30.1, -0.5, 0, BRICK);
    const n = Math.round((b - a) / pick(L, 0, 4.2, 1.3, 1.3)),
      s = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const m = a + (i + 0.5) * s;
      fbox(out, 'brick', F, m - s * 0.3, m + s * 0.3, 30.1, 30.95, -0.5, 0, BRICK);
      if (L === 3) {
        fbox(out, 'tile', F, m - s * 0.3 - 0.05, m + s * 0.3 + 0.05, 30.95, 31.1, -0.55, 0.05, TILE);
        win(out, F, m, 28.6, 0.6, 1.3, 1, { pane: 'brick', glass: DARKER, rise: 0.4 });
      }
    }
  }
  const S = south(16.1),
    Nn = north(-24.9),
    foot = 6.2;
  for (const x of [-26.6, -20, -13.3, -6.6, -0.9]) lancet(out, S, x, foot, 2.6, 23.2, L);
  framed(out, S, -33.2, foot + 0.6, 3.6, 24.2, L);
  for (const x of [-25.7, -19, -12.3, -5.6]) lancet(out, Nn, -x, foot, 2.8, 24.6, L);
  framed(out, Nn, 33.6, foot, 3.8, 25.6, L);
  // Transept ends: a tall window in its frame over the portal, one either side.
  const Ts = south(28.4),
    Tn = north(-37.55);
  framed(out, Ts, 17.8, 6.6, 4.5, 25.7, L, 5);
  for (const x of [8, 27.6]) lancet(out, Ts, x, 5.4, 3, 23.9, L, 4);
  framed(out, Tn, -18.1, 6, 3.9, 25.9, L, 5);
  lancet(out, Tn, -8.6, 5.4, 3.1, 24.9, L, 4);
  lancet(out, north(-30.25), -32, 5.4, 2.6, 23.9, L);
  // Sides of the transept, choir.
  for (const z of [20.8]) lancet(out, west(1), z, foot, 2.4, 23.4, L);
  lancet(out, west(0.75), -30.6, foot, 2.4, 23.9, L);
  for (const z of [22.8, 16.6]) lancet(out, east(36.05), -z, 5, 2.6, 23.6, L);
  const Cs = south(12.8),
    Cn = north(-21.4);
  for (const x of [39.6, 45.6]) lancet(out, Cs, x, 5, 2.6, 23.6, L);
  for (const x of [39.8, 45.6]) lancet(out, Cn, -x, 5, 2.6, 23.6, L);
  const Ce = east(51.65);
  lancet(out, Ce, -6.4, 5, 3, 24, L, 4);
  framed(out, Ce, 4.75, 6.4, 4.4, 25.6, L, 5);
  lancet(out, Ce, 15.2, 5, 3, 24, L, 4);
  // Doors.
  for (const [F, u, w, h] of [[Ts, 17.8, 3, 5], [Tn, -18.1, 2.8, 4.8], [Ce, 4.75, 2.6, 4.6], [S, -33.2, 2.2, 4.4], [Nn, 33.6, 2.2, 4.4]]) win(out, F, u, 0, w, h, L, { pane: 'door', glass: DOOR, frame: DARKER, slot: 'brick', fw: 0.45, fd: 0.24, lights: L === 3 ? 2 : 1 });
  // Rainwater pipes and slits.
  if (L === 3) for (const [F, us] of [[Ts, [12.9, 22.9]], [Tn, [-13, -23]], [Ce, [-1.4, 10.4]]]) for (const u of us) fbox(out, 'copper', F, u - 0.09, u + 0.09, 0, CORNICE - 0.4, 0, 0.2, AGED);
  if (L === 3) { // sundial
    fbox(out, 'trim', Ts, 2.6, 5.2, 11.4, 13.6, 0, 0.08, FRIEZE, { bottom: true });
    beam(out, 'gold', Ts.P(3.9, 13.2, 0.08), Ts.P(3.9, 12, 0.7), 0.05, 0.05, GOLD);
  }
  // Low porches in the south-west corner and beside the choir.
  extrude(out, 'brick', [[-10.4, 16], [-4.2, 16], [-4.2, 18.9], [-10.4, 18.9]], Y0, 6.4, BRICK);
  const P = south(18.92);
  slab(out, 'brick', P, [[-10.4, 6.3], [-4.2, 6.3], [-7.3, 9.4]], -0.5, 0.02, BRICK);
  gabled(out, 'z', -7.3, 16, 18.5, 3.2, 6.3, 9, L);
  win(out, P, -7.3, 0, 1.8, 3.6, L, { pane: 'door', glass: DOOR, frame: TRIM });
  extrude(out, 'brick', [[-4.2, 16], [1.1, 16], [1.1, 23.7], [-4.2, 23.7]], Y0, 5, BRICK);
  const q = [[-4.4, 4.9, 16], [-4.4, 4.9, 24], [1.05, 7.4, 24], [1.05, 7.4, 16]];
  quad4(out, 'copper', ...q, AGED);
  tri(out, 'brick', [-4.2, 5, 23.7], [1.05, 5, 23.7], [1.05, 7.3, 23.7], BRICK);
  extrude(out, 'brick', [[35.7, -21.3], [35.7, -30.1], [36.7, -29.3], [39.8, -27.2], [41.9, -24.2], [42.6, -21.3]], Y0, 7, BRICK, { topSlot: 'tile', topColor: TILE });
}

/** The parallel roofs and the gables at their ends. */
function roofs(out, L) {
  const E = 29.2;
  gabled(out, 'x', -17.05, -39.4, 8, 6.75, E, 38.1, L);
  gabled(out, 'x', AX, -35.6, 17.6, 5.75, 30.2, 40, L);
  gabled(out, 'x', 7.65, -39.4, 8, 6.75, E, 38.1, L);
  gabled(out, 'z', 17.6, -36.9, 27.8, 7.7, 29.6, 40.4, L);
  gabled(out, 'z', 5.7, 1, 27.8, 4.6, E, 36.8, L);
  gabled(out, 'z', 5.7, -36.9, -10.6, 4.6, E, 36.8, L);
  const o = L > 0 ? 0.45 : 0.05,
    f = L > 0 ? 0.5 : 0.1;
  gabled(out, 'z', 30.5, 0.6, 27.6, 5.4 + o, 30.5 - f, 37.6, L);
  gabled(out, 'z', 30.5, -29.8, -9.8, 5.2 + o, 30.5 - f, 37.6, L);
  gabled(out, 'x', 6.3, 26, 51, 6.4 + o, 30.5 - f, 38, L);
  gabled(out, 'x', -15.4, 26, 51, 5.9 + o, 30.5 - f, 38, L);
  gabled(out, 'x', AX, 17.6, 51, 5.2, 31, 40, L);
  // Gables.
  const Ts = south(28.3),
    Tn = north(-37.5),
    Ce = east(51.6);
  stripGable(out, Ts, 5.9, 4.4, 37.2, L, { n: 5 });
  stripGable(out, Ts, 17.6, 7.4, 41.4, L, { n: 9 });
  stripGable(out, Ts, 29.6, 4.6, 38.6, L, { n: 6 });
  stripGable(out, Tn, -17.6, 7.4, 41.6, L, { n: 9 });
  stripGable(out, Tn, -6.6, 3.8, 37.4, L, { n: 5 });
  stripGable(out, north(-30.2), -31.4, 4.2, 38, L, { n: 5 });
  stripGable(out, Ce, -5.2, 5.2, 38.4, L, { n: 6 });
  stripGable(out, Ce, 4.75, 5, 41, L, { n: 7 });
  stripGable(out, Ce, 14.4, 4.9, 38.4, L, { n: 6 });
  // West gables of the side naves, stepped along the slope.
  for (const [z, half] of [[7.65, 6.9], [-17.05, 6.9]]) {
    const F = west(-40.2);
    slab(out, 'brick', F, [[z - half, CORNICE - 0.1], [z + half, CORNICE - 0.1], [z + half, 30], [z, 38.9], [z - half, 30]], -0.9, 0, BRICK);
    if (L > 1) for (const s of [-1, 1]) for (const t of [0.25, 0.5, 0.75]) {
      const u = z + s * half * t,
        y = 38.9 - 8.9 * t;
      if (Math.abs(u - AX) < 7.8) continue; // behind the tower
      fbox(out, 'brick', F, u - 0.35, u + 0.35, y - 0.6, y + 0.9, -0.95, 0.06, BRICK);
      fbox(out, 'tile', F, u - 0.42, u + 0.42, y + 0.9, y + 1.05, -1, 0.12, TILE);
    }
  }
  if (L < 1) return;
  // Clock on the north gable.
  const G = facade([0, -37.9], [-1, 0]),
    n = pick(L, 0, 8, 16, 32),
    at = (r, k, d) => G.P(-17.6 + r * Math.cos((k * 2 * Math.PI) / n), 36.6 + r * Math.sin((k * 2 * Math.PI) / n), d);
  const ring = (r, d) => Array.from({ length: n }, (_, k) => at(r, k, d));
  if (L > 1) lathe3(out, ring, 2.55, n);
  fan(out, 'gold', ring(2.55, 0.32), GOLD);
  if (L > 1) {
    fan(out, 'trim', ring(2.3, 0.36), rgb('5f676c'));
    fan(out, 'trim', ring(1.5, 0.4), rgb('a9b0b2'));
    for (let k = 0; k < 12 && L === 3; k++) {
      const a = (k * Math.PI) / 6;
      beam(out, 'gold', G.P(-17.6 + 1.65 * Math.cos(a), 36.6 + 1.65 * Math.sin(a), 0.42), G.P(-17.6 + 2.15 * Math.cos(a), 36.6 + 2.15 * Math.sin(a), 0.42), 0.14, 0.05, GOLD);
    }
    beam(out, 'gold', G.P(-17.6, 36.6, 0.46), G.P(-16.4, 37.5, 0.46), 0.13, 0.05, GOLD);
    beam(out, 'gold', G.P(-17.6, 36.6, 0.46), G.P(-17.9, 38.6, 0.46), 0.1, 0.05, GOLD);
  }
  // Crossing fleche with its open gallery, and the small one on the nave.
  const c = [17.5, AX],
    m = pick(L, 0, 6, 8, 8);
  lathe(out, 'copper', c, [[38, 1.75, 1.75], [45.6, 1.45, 1.45]], m, AGED, TURN);
  if (L > 1) {
    lathe(out, 'copper', c, [[45.5, 1.9, 1.9], [45.8, 1.9, 1.9]], m, AGED, { ...TURN, capBottom: true });
    lathe(out, 'copper', c, [[45.7, 0.9, 0.9], [48.3, 0.9, 0.9]], m, AGED, TURN);
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k * Math.PI) / 4,
        p = [c[0] + 1.6 * Math.cos(a), c[1] + 1.6 * Math.sin(a)];
      beam(out, 'copper', [p[0], 45.7, p[1]], [p[0], 48.3, p[1]], 0.2, 0.2, AGED);
    }
  } else lathe(out, 'copper', c, [[45.6, 1.45, 1.45], [48.3, 1.45, 1.45]], m, AGED, TURN);
  lathe(out, 'copper', c, [[48.1, 1.95, 1.95], [50, 1.35, 1.35], [63.2, 0.1, 0.1]], m, COPPER, { ...TURN, capBottom: true });
  tip(out, c, 63, 66.4, 69.4, L);
  const s = [-2.6, AX];
  lathe(out, 'copper', s, [[38.4, 0.95, 0.95], [43.6, 0.85, 0.85]], m, AGED, TURN);
  lathe(out, 'copper', s, [[43.4, 1.15, 1.15], [44.6, 0.75, 0.75], [54.2, 0.08, 0.08]], m, AGED, { ...TURN, capBottom: true });
  tip(out, s, 54, 55, 56.4, L);
  if (L < 2) return;
  for (const [x, y, z, d] of [[-30, 32.6, 7.65, 1], [-12, 32.6, 7.65, 1], [-26, 32.6, -17.05, -1], [-8, 32.6, -17.05, -1], [41, 32.8, 6.3, 1], [45, 32.8, -15.4, -1]]) { // hatches
    const run = 0.76,
      w = 0.55,
      F = facade([x, z + d * (38.1 - y) * run], [d, 0]);
    fan(out, 'glass', [F.P(-w, y + 0.05, 0.05), F.P(w, y + 0.05, 0.05), F.P(0, y + 0.85, 0.05)], GLASS);
    tri(out, 'tile', F.P(-w - 0.12, y - 0.1, 0.2), F.P(0, y + 1, 0.2), F.P(0, y + 1.1, -1.35 * run), TILE);
    tri(out, 'tile', F.P(0, y + 1, 0.2), F.P(w + 0.12, y - 0.1, 0.2), F.P(0, y + 1.1, -1.35 * run), TILE);
  }
}

/** Rim of the clock. */
function lathe3(out, ring, r, n) {
  const A = ring(r, -0.05),
    B = ring(r, 0.32);
  for (let k = 0; k < n; k++) quad4(out, 'gold', A[k], A[(k + 1) % n], B[(k + 1) % n], B[k], GOLD);
}

/** The west tower. */
function tower(out, L) {
  const [x0, x1, z0, z1] = [-49.7, -35.4, -12.4, 2.9],
    c = [(x0 + x1) / 2, (z0 + z1) / 2],
    hx = (x1 - x0) / 2,
    hz = (z1 - z0) / 2,
    FR = 66.5,
    EAVE = 69.6,
    bands = [CORNICE, 44.8, 55];
  abox(out, 'brick', [x0, Y0, z0], [x1, FR, z1], BRICK, { bottom: false });
  abox(out, 'trim', [x0, FR, z0], [x1, EAVE, z1], FRIEZE, { bottom: false });
  const faces = [[facade([x0, c[1]], [0, 1]), hz, 'w'], [facade([c[0], z1], [1, 0]), hx, 's'], [facade([x1, c[1]], [0, -1]), hz, 'e'], [facade([c[0], z0], [-1, 0]), hx, 'n']];
  for (const [F, h, side] of faces) {
    // Buttresses, stepped back at every white string.
    if (L > 0) for (const s of [-1, 1]) {
      const u = s * (h - 1.6),
        list = [[bands[0], 3.6], [bands[1], 3.1], [bands[2], 2.3], [65.2, 1.4]];
      let y = side === 'e' ? 36 : Y0;
      if (L === 1) {
        if (side !== 'e') buttress(out, F, u, 2, [[64, 2.4]], 1, { slot: 'brick', color: BRICK, cap: TRIM, y0: y });
        continue;
      }
      list.forEach(([Y, d], i) => {
        if (side === 'e' && i < 1) return;
        const e = side === 'e' ? Math.min(d, 0.9 - i * 0.12) : d,
          next = side === 'e' ? e - 0.12 : list[i + 1]?.[1] ?? 0;
        fbox(out, 'brick', F, u - 1, u + 1, y, Y, -0.3, e, BRICK);
        quad4(out, 'trim', F.P(u - 1.06, Y - 0.15, e + 0.08), F.P(u + 1.06, Y - 0.15, e + 0.08), F.P(u + 1.06, Y + (e - next) * 1.1, next), F.P(u - 1.06, Y + (e - next) * 1.1, next), TRIM);
        if (e - next > 0.3) for (const k of [-1, 1]) {
          const p = [F.P(u + k, Y, e), F.P(u + k, Y + (e - next) * 1.1, next), F.P(u + k, Y, next)];
          fan(out, 'brick', k > 0 ? p.slice().reverse() : p, BRICK);
        }
        y = Y;
      });
    }
    if (L > 0) for (const y of side === 'e' ? bands.slice(1) : bands) {
      if (L === 1) flat(out, 'trim', F, -h, h, y - 0.3, y + 0.3, 0.12, TRIM);
      else fbox(out, 'trim', F, -h - 0.15, h + 0.15, y - 0.2, y + 0.25, -0.05, 0.22, TRIM, { bottom: true });
    }
    if (L < 1) continue;
    for (const s of [-1, 1]) {
      const u = s * 2.45;
      for (const y of [45.7, 56.6]) {
        const tall = y > 50 ? 6.6 : 6.2;
        if (L === 1) {
          win(out, F, u, y, 3.1, tall + 1.6, 1, { glass: GLASS });
          continue;
        }
        win(out, F, u, y - 0.3, 3.5, 9.1, L, { pane: 'brick', glass: DARKER, frame: BRICK, slot: 'brick', fw: 0.16, fd: 0.14, steps: L === 3 ? 6 : 3 });
        for (const k of [-0.8, 0.8]) {
          const G = facade(...shift(F, 0.05));
          win(out, G, u + k, y, 1.02, tall, 2, { frame: DARKER, slot: 'brick', fw: 0.14, fd: 0.1, steps: 3 });
          win(out, facade(...shift(F, 0.1)), u + k, y + tall - 1.7, 1.02, 1.7, 1, { pane: 'trim', glass: TRIM, steps: 3, rise: 0.69 }); // white head
          if (L === 3) fbox(out, 'brick', G, u + k - 0.07, u + k + 0.07, y, y + tall - 1.7, 0, 0.14, DARKER);
        }
        oculus(out, F, u, y + tall + 0.85, 0.55, 2, { pane: 'trim', glass: TRIM, frame: DARKER, slot: 'brick', fw: 0.12, base: 0.06 });
      }
      if (side !== 'e' && L > 1) {
        win(out, F, u, 35.4, 2.6, 7.8, L, { pane: 'brick', glass: DARKER, frame: BRICK, slot: 'brick', fw: 0.14, fd: 0.12, steps: L === 3 ? 5 : 2 });
        for (const k of [-0.55, 0.55]) win(out, facade(...shift(F, 0.08)), u + k, 40.3, 0.8, 1.5, 1, { pane: 'trim', glass: TRIM, steps: 2 });
        win(out, facade(...shift(F, 0.06)), u, 35.6, 1.25, 3.2, 2, { frame: DARKER, slot: 'brick', fw: 0.12, fd: 0.08, steps: 3 });
        fbox(out, 'trim', F, u - 1.4, u + 1.4, 35.05, 35.3, -0.05, 0.2, TRIM, { bottom: true });
      }
    }
    if (L > 1) {
      oculus(out, F, 0, 64.6, 0.62, 2, { frame: DARKER, slot: 'brick', fw: 0.12 });
      if (L === 3) for (let k = -5; k <= 5; k++) if (Math.abs(k) < h - 1) for (const [y, q] of [[67.5, 0], [68.5, 0.5]]) { // diamonds of the frieze
        const m = (k + q) * 1.25;
        if (Math.abs(m) < h - 0.6) quad4(out, 'trim', F.P(m - 0.42, y, 0.04), F.P(m, y - 0.42, 0.04), F.P(m + 0.42, y, 0.04), F.P(m, y + 0.42, 0.04), rgb('97907f'));
      }
      fbox(out, 'trim', F, -h - 0.12, h + 0.12, FR - 0.15, FR + 0.15, -0.05, 0.16, TRIM, { bottom: true });
    }
  }
  // One hipped roof with a deep V cut lengthwise out of its ridge.
  const o = L > 0 ? 0.75 : 0,
    e = EAVE - (L > 0 ? 0.3 : 0.05),
    [za, zb, xa, xb] = [c[1] - hz - o, c[1] + hz + o, x0 - o, x1 + o],
    [pa, pb, qa, qb] = [c[1] - 4, c[1] + 4, x0 + 3.2, x1 - 3.2],
    v = 72.3,
    k = (v - e) / (77 - e),
    [va, vb] = [xa + (qa - xa) * k, xb - (xb - qb) * k],
    M = c[1];
  quad4(out, 'tile', [xa, e, zb], [xb, e, zb], [qb, 77, pb], [qa, 77, pb], TILE);
  quad4(out, 'tile', [xb, e, za], [xa, e, za], [qa, 77, pa], [qb, 77, pa], TILE);
  for (const f of [[[xb, e, zb], [xb, e, za], [vb, v, M]], [[xb, e, zb], [vb, v, M], [qb, 77, pb]], [[xb, e, za], [qb, 77, pa], [vb, v, M]], [[xa, e, za], [xa, e, zb], [va, v, M]], [[xa, e, za], [va, v, M], [qa, 77, pa]], [[xa, e, zb], [qa, 77, pb], [va, v, M]]]) tri(out, 'tile', ...f, TILE);
  quad4(out, 'tile', [vb, v, M], [va, v, M], [qa, 77, pb], [qb, 77, pb], TILE);
  quad4(out, 'tile', [va, v, M], [vb, v, M], [qb, 77, pa], [qa, 77, pa], TILE);
  if (L > 1) for (const [z, y] of [[pa, za], [pb, zb]]) {
    for (const [u, w] of [[[qa, 77, z], [qb, 77, z]], [[xa, e, y], [qa, 77, z]], [[xb, e, y], [qb, 77, z]]]) beam(out, 'tile', u, w, 0.32, 0.28, TILE);
    for (const x of [qa, qb]) {
      beam(out, 'copper', [x, 77, z], [x, 79.2, z], 0.08, 0.08, AGED);
      if (L === 3) fbox(out, 'copper', facade([x, z], [1, 0]), 0, 0.7, 78.6, 79.1, -0.02, 0.02, AGED, { bottom: true });
    }
  }
  if (L > 1) extrude(out, 'tile', [[x0 - o, c[1] - hz - o], [x1 + o, c[1] - hz - o], [x1 + o, c[1] + hz + o], [x0 - o, c[1] + hz + o]], e - 0.25, e, TILE, { top: false, bottom: true });
  // Look-out platform between the ridges, and its cross.
  if (L > 0) {
    beam(out, 'copper', [c[0], 72, c[1]], [c[0], 81.9, c[1]], 0.16, 0.16, AGED);
    beam(out, 'copper', [c[0] - 0.9, 80.3, c[1]], [c[0] + 0.9, 80.3, c[1]], 0.12, 0.12, AGED);
  }
  if (L > 1) {
    abox(out, 'copper', [c[0] - 2.6, 75.9, c[1] - 2], [c[0] + 2.6, 76.1, c[1] + 2], AGED);
    for (const s of [-1, 1]) for (const t of [-1, 1]) beam(out, 'copper', [c[0] + s * 2.4, 73.2, c[1] + t * 1.6], [c[0] + s * 2.4, 76, c[1] + t * 1.6], 0.14, 0.14, AGED);
    for (const [F, h] of [[facade([c[0], c[1] + 2], [1, 0]), 2.6], [facade([c[0], c[1] - 2], [-1, 0]), 2.6], [facade([c[0] + 2.6, c[1]], [0, -1]), 2], [facade([c[0] - 2.6, c[1]], [0, 1]), 2]]) {
      beam(out, 'copper', F.P(-h, 77.2, 0), F.P(h, 77.2, 0), 0.07, 0.07, AGED);
      for (let k = 0; k <= 4; k++) beam(out, 'copper', F.P(-h + (k * h) / 2, 76, 0), F.P(-h + (k * h) / 2, 77.2, 0), 0.06, 0.06, AGED);
    }
  }
  // West portal and the window over it.
  const F = facade([x0, c[1]], [0, 1]);
  if (L > 0) {
    lancet(out, F, 0, 8.2, 3.9, 19.2, L, 4, { frame: DARKER, slot: 'brick', fw: 0.7, fd: 0.24 });
    win(out, F, 0, 0, 3.4, 6.6, L, { pane: 'door', glass: DOOR, frame: DARKER, slot: 'brick', fw: 0.55, fd: 0.26, lights: 2 });
    if (L > 1) {
      for (const s of [-1, 1]) fbox(out, 'brick', F, s * 3.2 - 0.13, s * 3.2 + 0.13, 5, 21, -0.02, 0.2, DARKER);
      fbox(out, 'brick', F, -3.33, 3.33, 21, 21.3, -0.02, 0.22, DARKER, { bottom: true });
      for (const s of [-1, 1]) oculus(out, F, s * 1.5, 7.3, 0.4, 2, { pane: 'trim', glass: TRIM, frame: DARKER, slot: 'brick', fw: 0.1 });
      flat(out, 'glass', F, -0.35, 0.35, 25, 27.2, 0.05, GLASS);
    }
  }
  // Lower chapels on both sides under pent roofs, battlemented, with white blind arches.
  for (const s of [-1, 1]) {
    const zi = s > 0 ? z1 : z0,
      zo = s > 0 ? 9.25 : -18,
      xa = -51.6,
      xb = -40.2,
      G = s > 0 ? south(zo) : north(zo),
      W = west(xa),
      lo = Math.min(zi, zo),
      hi = Math.max(zi, zo),
      mid = (u) => (s > 0 ? u : -u);
    abox(out, 'brick', [xa, Y0, lo], [xb, 20.2, hi], BRICK, { bottom: false });
    const v = [[xa, 19.9, zo - s * 0.4], [xb, 19.9, zo - s * 0.4], [xb, 25, zi], [xa, 25, zi]];
    quad4(out, 'tile', ...(s > 0 ? v : v.slice().reverse()), TILE);
    const t = [[xa, 20, zo], [xa, 25, zi], [xa, 20, zi]];
    fan(out, 'brick', s > 0 ? t.slice().reverse() : t, BRICK);
    if (L < 1) continue;
    const ends = [mid(xa), mid(xb)].sort((a, b) => a - b);
    for (const [H, a, b] of [[G, ends[0], ends[1]], [W, lo + (s > 0 ? 0 : 0), hi]]) {
      fbox(out, 'brick', H, a, b, 19.8, 20.9, -0.45, 0.02, BRICK);
      const n = Math.round((b - a) / (L === 1 ? 3.6 : 1.25)),
        d = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const m = a + (i + 0.5) * d;
        fbox(out, 'brick', H, m - d * 0.3, m + d * 0.3, 20.9, 21.7, -0.45, 0.02, BRICK);
        if (L > 1) win(out, H, m, 17.4, 0.72, 1.7, 1, { pane: 'trim', glass: TRIM, rise: 0.4, steps: 2 });
      }
      if (L > 1) fbox(out, 'trim', H, a, b, CORNICE > 0 ? 12.4 : 0, 12.7, -0.05, 0.16, TRIM, { bottom: true });
    }
    lancet(out, G, (ends[0] + ends[1]) / 2, 4.5, 2.2, 11, L, 2);
  }
}

function model(out, L) {
  tower(out, L);
  body(out, L);
  roofs(out, L);
  const S = [64.2, 65.9, 68.3];
  turret(out, [34.1, 26.5], 1.95, CORNICE, 41.2, L, { spire: S, crown: L > 1 });
  turret(out, [3, 26.5], 1.95, CORNICE, 41.4, L, { spire: S });
  turret(out, [49.6, 10.7], 1.85, CORNICE, 40.8, L, { spire: [57.6, 61, 63.2], crown: L > 1 });
  turret(out, [49.6, -19.3], 1.85, CORNICE, 40.8, L, { spire: [57.6, 61, 63.2], crown: L > 1 });
  turret(out, [-37.9, 13.8], 1.6, CORNICE, 39.6, L, { spire: [58, 60.2, 62.2] });
  turret(out, [25.6, -35], 1.95, CORNICE, 42.3, L, { cone: [46.9, 49.4] });
  turret(out, [3.4, -35.3], 1.95, CORNICE, 42.3, L, { cone: [46.9, 49.4] });
  turret(out, [-37.4, -22.5], 1.95, CORNICE, 40.6, L, { cone: [47, 49.4] });
}

const draw = (L) => (out) => model(out, L);
export const raw = { skyline: draw(0), district: draw(1), street: draw(2), closeup: draw(3) };
const over = [...new Set(OVER)];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
