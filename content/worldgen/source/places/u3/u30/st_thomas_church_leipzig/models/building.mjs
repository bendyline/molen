/**
 * St. Thomas Church, Leipzig (Bach's church): the late Gothic hall nave under one of the steepest
 * roofs in Germany, white gables with open shoulders and tall corner pinnacles, the neo-Gothic west
 * front of 1886-89, the lower choir with its five-sided apse, the vestries, the pointed stair turret
 * and the tower that turns from a square into a white octagon with a gallery, dome and lantern.
 *
 * Frame (footprint.json): the origin lies where the choir meets the nave, +X runs to the choir and +Z
 * to the south, so the west front faces -X. Plan and main heights are the mapped building parts;
 * heights between them are read from the photographs listed in reference-observations.json. One recipe
 * draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.93 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.8 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const OVER = ['trim', 'glass', 'door'];

const STONE = rgb('c2b69d'),
  STONE_DARK = rgb('a19580'),
  TRIM = rgb('ada088'),
  CAP = rgb('7f8285'),
  WHITE = rgb('ebe7dd'),
  RED = rgb('ad7d6c'),
  SLATE = rgb('7c7f84'),
  SLATE_DARK = rgb('686c71'),
  COPPER = rgb('4f4c47'),
  GLASS = rgb('40474d'),
  LOUVRE = rgb('4a3f35'),
  DOOR = rgb('5d3a26'),
  GOLD = rgb('c9a24a'),
  IRON = rgb('4b4d4f');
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

const NAVE = { x0: -41.9, x1: 0, z0: -13.9, z1: 13.8, eave: 19, ridge: 46, mid: -0.05 };
const BAYS = [0, -5.25, -10.5, -15.75, -20.75, -25.95, -31.1, -36.4, -41.9]; // buttress axes, mapped
const SOUTH = facade([0, NAVE.z1], [1, 0]); // u is x
const NORTH = facade([0, NAVE.z0], [-1, 0]); // u is -x

/** One of the small spired louvres on the slates. */
function louvre(out, [x, y, z], dir, L, s = 1) {
  if (L < 2) return;
  if (L === 3) {
    abox(out, 'slate', [x - 0.45 * s, y - 0.9, z - 0.45 * s], [x + 0.45 * s, y + 0.75 * s, z + 0.45 * s], SLATE_DARK);
    const F = facade([x + dir[0] * 0.45 * s, z + dir[1] * 0.45 * s], [dir[1], -dir[0]]);
    flat(out, 'door', F, -0.26 * s, 0.26 * s, y - 0.1, y + 0.6 * s, 0.05, LOUVRE);
  }
  pyramid(out, 'slate', [x, z], [0.62 * s, 0.62 * s], y + 0.7 * s, y + 2.9 * s, SLATE_DARK);
}

function nave(out, L) {
  const { x0, x1, z0, z1, eave, ridge, mid } = NAVE;
  abox(out, 'stone', [x0, -1.2, z0], [x1, eave, z1], STONE, { bottom: false });
  const e = 0.5,
    low = eave - e * 1.9,
    a = x0 + 0.8,
    b = x1 - 0.8;
  for (const s of [1, -1]) {
    const z = s > 0 ? z1 + e : z0 - e,
      F = facade([0, z], [s, 0]),
      u = s > 0 ? [a, b] : [-b, -a];
    const top = (v) => [s * v, ridge, mid];
    quad4(out, 'slate', F.P(u[0], low, 0), F.P(u[1], low, 0), top(u[1]), top(u[0]), SLATE);
    quad4(out, 'trim', F.P(u[1], low, 0), F.P(u[0], low, 0), F.P(u[0], low, -e), F.P(u[1], low, -e), TRIM);
    const W = s > 0 ? SOUTH : NORTH;
    if (L > 1) fbox(out, 'trim', W, u[0] - 0.8, u[1] + 0.8, eave - 1.5, eave - 0.9, 0, 0.3, TRIM, { bottom: true });
    if (L > 1) fbox(out, 'trim', W, u[0] - 0.8, u[1] + 0.8, 5.2, 5.5, 0, 0.22, TRIM, { bottom: true });
    BAYS.forEach((x, i) => {
      if (i === 0 || i === 8) return;
      if (s > 0 && i === 7) return;
      if (L > 0) buttress(out, W, s * x, 1.15, [[5.3, 1.7], [11.5, 1.45], [16.4, 1.1]], L);
    });
    for (let i = 0; i < 8; i++) {
      const c = (s * (BAYS[i] + BAYS[i + 1])) / 2;
      if (s > 0 && i === 0) continue;
      if (L > 0 || i % 2) win(out, W, c, 6.4, L ? 2.5 : 3.4, 11, L, { lights: 3, rise: 2 });
      if (L < 2 || i === 4) continue;
      for (const t of [-0.62, 0.62]) win(out, W, c + t, 1.4, 0.8, 2.7, L, { fw: 0.2, fd: 0.12, rise: 0.6, steps: 2 });
    }
    if (L < 2) continue;
    const spots = [[-35, 21.6], [-29.8, 21.6], [-24.6, 21.6], [-19.4, 21.6], [-14.2, 21.6], [-9, 21.6], [-30.5, 31.5], [-13.5, 31.5], [-37, 42.6], [-26, 42.6], [-14.5, 42.6], [-4, 42.6]];
    for (const [x, y] of spots) louvre(out, [x, y, mid + s * 13.85 * (1 - (y - eave) / 27)], [0, s], L, y > 22 ? 0.75 : 1);
  }
}

/** A gable of the nave: white field, stone coping, lancets, open shoulders and corner pinnacles. */
function gable(out, x, dir, L) {
  const F = facade([x, NAVE.mid], [0, -dir]), // u runs to the right seen from outside
    west = dir < 0,
    foot = west ? 21 : 13,
    sh = 28,
    w = 9.25;
  const ring = [[-w, foot], [w, foot], [w, sh], [0, NAVE.ridge + 0.7], [-w, sh]];
  slab(out, 'plaster', F, ring, -0.8, 0, WHITE, { edge: 'trim', edgeColor: TRIM });
  // The shoulder over the south-east bay is hidden by the tower.
  for (const s of [-1, 1]) {
    if (!west && s < 0) {
      fbox(out, 'plaster', F, -13.8, -w, foot, sh, -0.8, 0, WHITE);
      continue;
    }
    const at = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    fbox(out, 'plaster', F, ...at(w, 9.7), foot, sh, -0.8, 0, WHITE);
    fbox(out, 'plaster', F, ...at(w, 13.9), foot, 20.4, -0.8, 0, WHITE);
    fbox(out, 'trim', F, ...at(w - 0.3, 13.9), 26.6, sh, -0.9, 0.1, TRIM, { bottom: true });
    for (const [u, v] of [[9.7, 10.75], [11.8, 10.75]]) {
      const p = [[s * u, 23.9], [s * v, 26.6], [s * u, 26.6]];
      const ccw = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) > 0;
      slab(out, 'trim', F, ccw ? p : p.reverse(), -0.8, 0, TRIM);
    }
    // Corner pier and its pinnacle.
    const cz = NAVE.mid - dir * s * 12.95,
      cx = x - dir * 0.9,
      north = cz < 0,
      top = west ? (north ? 43.5 : 39.5) : 40.5;
    abox(out, 'stone', [cx - 1.2, -1.2, cz - 1.15], [cx + 1.2, 28.6, cz + 1.15], STONE_DARK, { bottom: false });
    if (L > 1) for (const y of [11, 19.4, 24.5]) abox(out, 'trim', [cx - 1.35, y, cz - 1.3], [cx + 1.35, y + 0.35, cz + 1.3], TRIM);
    if (L > 0) pyramid(out, 'trim', [cx, cz], [1.35, 1.3], 28.6, 30.4, CAP);
    pinnacle(out, [cx, cz], 0.62, 28.6, west ? 32.5 : 32, top, L, { crockets: 9 });
    if (L === 3) beam(out, 'copper', [cx, 34, cz], [cx, 30.5, NAVE.mid - dir * s * 7.6], 0.08, 0.08, IRON);
  }
  if (L > 1)
    for (const s of [-1, 1]) {
      const a = F.P(s * (w + 0.2), sh + 0.1, -0.4),
        b = F.P(0, NAVE.ridge + 1, -0.4);
      beam(out, 'trim', a, b, 1.05, 0.45, STONE_DARK);
    }
  finial(out, 'trim', F.P(0, NAVE.ridge + 0.9, -0.4), 3, [0, 1], L, STONE_DARK, 0.42);
  if (west) {
    win(out, F, 0, 28.8, 1.7, 9.9, L, { lights: 2, frame: TRIM, fw: 0.5, glass: LOUVRE, pane: 'door' });
    for (const s of [-1, 1]) win(out, F, s * 2.25, 28.8, 1, 5, L, { frame: TRIM, fw: 0.42, glass: LOUVRE, pane: 'door' });
    for (const s of [-1, 1]) win(out, facade([x - 0.02, 0], [0, 1]), s * 9.4, 13.6, 2.3, 6, L, { lights: 3, rise: 1.6 });
  } else {
    win(out, F, 0, 27, 1.9, 11, L, { lights: 2, frame: TRIM, fw: 0.45, glass: LOUVRE, pane: 'door' });
    for (const s of [-1, 1]) win(out, F, s * 2.5, 27, 1.15, 5.4, L, { frame: TRIM, fw: 0.4, glass: LOUVRE, pane: 'door' });
  }
}

function westPorch(out, L) {
  const F = facade([-48.5, -0.3], [0, 1]),
    h = 5.2;
  abox(out, 'stone', [-48.5, -1.2, -5.5], [-41.9, 18.6, 4.9], STONE, { bottom: false });
  slab(out, 'stone', F, [[-h, 18.6], [h, 18.6], [0, 27.4]], -0.8, 0.05, STONE, { edge: 'trim', edgeColor: TRIM });
  for (const s of [-1, 1]) {
    const G = facade([-48.5, -0.3], [0, 1]),
      p = [G.P(s * (h + 0.3), 18.3, -0.7), G.P(0, 26.9, -0.7), G.P(0, 26.9, -6.8), G.P(s * (h + 0.3), 18.3, -6.8)];
    quad4(out, 'slate' , ...(s > 0 ? p.slice().reverse() : p), SLATE);
  }
  if (L > 0)
    for (const s of [-1, 1]) {
      buttress(out, F, s * 4.75, 1.3, [[7, 1.7], [13, 1.3], [17.4, 0.9]], L, { cap: CAP });
      pinnacle(out, [-48.6, -0.3 + s * 4.9], 0.42, 18, 20.6, 25.4, L, { crockets: 6 });
    }
  // Red sandstone gallery and blind arcade over the portal.
  if (L > 0) {
    fbox(out, 'trim', F, -4, 4, 17, 18.7, 0, 0.32, RED, { bottom: true });
    fbox(out, 'trim', F, -4, 4, 9.2, 15.8, 0, 0.12, rgb('bb9a7c'));
  }
  if (L > 1) {
    for (let i = 0; i < 12; i++) {
      const u = -3.7 + (i * 7.4) / 11;
      if (L === 3) bud(out, 'stone', F.P(u, 17.85, 0.34), 0.24, 0.5, STONE);
      flat(out, 'trim', F, u - 0.07, u + 0.07, 13.8, 15.6, 0.2, RED);
    }
    fbox(out, 'trim', F, -4, 4, 15.7, 16.1, 0, 0.4, TRIM, { bottom: true });
  }
  // Rose of the gable.
  oculus(out, F, 0, 21.6, 1.35, L, { base: 0.05, fw: 0.4, fd: 0.22, bars: 3, glass: rgb('6b3f38') });
  if (L > 1) {
    for (const s of [-1, 1]) {
      beam(out, 'trim', F.P(s * (h + 0.25), 18.5, -0.35), F.P(0, 27.7, -0.35), 0.95, 0.4, STONE_DARK);
      if (L === 3) for (let i = 1; i < 9; i++) bud(out, 'trim', F.P(s * (h + 0.25) * (1 - i / 9), 18.8 + (9.2 * i) / 9, -0.2), 0.26, 0.34, STONE_DARK);
    }
    pinnacle(out, [-48.1, -0.3], 0.4, 26.8, 29, 31.2, L, { crockets: 2 });
  }
  portal(out, F, 0, 6.2, 13.6, 1.5, L);
  // Steps.
  for (let i = 0; i < (L > 1 ? 4 : 1); i++) abox(out, 'stone', [-52.4 + i * 0.7, -1.2, -7 + i * 0.5], [-48.4, 0.2 + i * 0.2, 6.4 - i * 0.5], STONE_DARK, { bottom: false });
  // Stair turrets either side and the low bays of the front.
  for (const z of [-6.3, 5.7]) {
    const r = octagon([-45.7, z], 1.45);
    extrude(out, 'stone', r, -1.2, 13.4, STONE, { top: false });
    r.forEach((p, i) => tri(out, 'slate', [p[0], 13.4, p[1]], [r[(i + 1) % 8][0], 13.4, r[(i + 1) % 8][1]], [-45.7, 16, z], SLATE_DARK));
  }
  for (const [a, b] of [[-13.9, -5.4], [4.8, 13.4]]) {
    abox(out, 'stone', [-44.5, -1.2, a], [-41.8, 7.6, b], STONE, { bottom: false });
    const G = facade([-44.5, 0], [0, 1]);
    quad4(out, 'slate', G.P(a, 7.6, 0.25), G.P(b, 7.6, 0.25), G.P(b, 9.4, -2.65), G.P(a, 9.4, -2.65), SLATE);
    fan(out, 'stone', [[-44.5, 7.6, b], [-41.85, 7.6, b], [-41.85, 9.3, b]], STONE);
    fan(out, 'stone', [[-41.85, 7.6, a], [-44.5, 7.6, a], [-41.85, 9.3, a]], STONE);
    if (L > 1) for (const t of [0.35, 0.7]) win(out, G, a + (b - a) * t, 2.4, 1.3, 3.6, L, { lights: 2 });
  }
}

/** A gabled portal with a deep arch, tympanum and two door leaves. */
function portal(out, F, u, w, top, depth, L, { door = 2.8 } = {}) {
  const q = w / 2,
    arch = top * 0.62;
  if (L === 0) return;
  fbox(out, 'trim', F, u - q, u + q, -1.2, arch * 0.62, -0.1, depth, TRIM);
  slab(out, 'trim', F, [[u - q, arch * 0.62], [u + q, arch * 0.62], [u, top]], -0.1, depth, TRIM);
  win(out, F, u, 0.4, door * 1.35, arch, L, { base: depth, pane: 'door', glass: rgb('6d5140'), frame: STONE, fw: 0.5, fd: 0.22, rise: door * 0.95 });
  if (L < 2) return;
  flat(out, 'door', F, u - door / 2, u + door / 2, 0.4, arch * 0.56, depth + 0.1, DOOR);
  if (L < 3) return;
  fbox(out, 'trim', F, u - 0.12, u + 0.12, 0.4, arch * 0.56, depth, depth + 0.2, TRIM);
  fbox(out, 'trim', F, u - door * 0.62, u + door * 0.62, arch * 0.56, arch * 0.6, depth, depth + 0.24, TRIM, { bottom: true });
  for (const s of [-1, 1]) {
    pinnacle(out, F.P(u + s * q, 0, depth - 0.25).filter((_, i) => i !== 1), 0.28, 0, arch * 0.8, top * 0.92, L, { crockets: 4 });
    beam(out, 'trim', F.P(u + s * q, arch * 0.62, depth), F.P(u, top + 0.1, depth), 0.3, 0.3, STONE_DARK);
    for (let i = 1; i < 6; i++) bud(out, 'trim', F.P(u + s * q * (1 - i / 6), arch * 0.62 + ((top - arch * 0.62) * i) / 6 + 0.15, depth), 0.2, 0.26, STONE_DARK);
  }
  finial(out, 'trim', F.P(u, top, depth - 0.1), 1.6, F.along, L, STONE_DARK, 0.2);
}

function sidePorch(out, s, L) {
  const F = s > 0 ? facade([0, 17.8], [1, 0]) : facade([0, -17.9], [-1, 0]),
    c = -s * 23.2;
  fbox(out, 'stone', F, c - 3, c + 3, -1.2, 4.6, -4.2, 0, STONE);
  if (L > 0) fbox(out, 'trim', F, c - 3.1, c + 3.1, 4.6, 5.6, -4.2, 0.1, RED, { bottom: true });
  portal(out, F, c, 3.4, 8.6, 0.5, L, { door: 1.8 });
  if (L > 1) for (const t of [-2.8, 2.8]) pinnacle(out, F.P(c + t, 0, -0.2).filter((_, i) => i !== 1), 0.36, 0, 6.6, s > 0 ? 9.6 : 12.4, L, { crockets: 5 });
}

function tower(out, L) {
  const C = [5.35, 9.15],
    a = 5.3,
    b = 5.55;
  abox(out, 'stone', [C[0] - a, -1.2, C[1] - b], [C[0] + a, 20.6, C[1] + b], STONE, { bottom: false });
  abox(out, 'plaster', [C[0] - a + 0.25, 20.6, C[1] - b + 0.25], [C[0] + a - 0.25, 29.4, C[1] + b - 0.25], WHITE, { bottom: false });
  abox(out, 'trim', [C[0] - a, 29.4, C[1] - b], [C[0] + a, 30.9, C[1] + b], RED);
  if (L > 0) abox(out, 'trim', [C[0] - a - 0.12, 20.3, C[1] - b - 0.12], [C[0] + a + 0.12, 20.8, C[1] + b + 0.12], TRIM);
  if (L > 1) {
    abox(out, 'slate', [C[0] - a - 0.35, 30.9, C[1] - b - 0.35], [C[0] + a + 0.35, 31.15, C[1] + b + 0.35], SLATE_DARK);
    for (const y of [5.3, 13]) abox(out, 'trim', [C[0] - a - 0.18, y, C[1] - b - 0.18], [C[0] + a + 0.18, y + 0.35, C[1] + b + 0.18], TRIM);
  }
  pyramid(out, 'slate', C, [a + 0.35, b + 0.35], 31, 38, SLATE_DARK);
  const S = facade([C[0], C[1] + b], [1, 0]),
    E = facade([C[0] + a, C[1]], [0, -1]),
    Wt = facade([C[0] - a, C[1]], [0, 1]),
    No = facade([C[0], C[1] - b], [-1, 0]);
  for (const F of [S, E, Wt, No]) {
    win(out, F, 0, 21.9, 1.7, 4.4, L, { base: -0.25, frame: RED, fw: 0.34, glass: LOUVRE, pane: 'door' });
    if (L === 3) {
      for (let i = 0; i < 14; i++) for (const s of [-1, 1]) {
        const q = (F === S || F === No ? a : b) - 0.25,
          l = i % 2 ? 0.55 : 0.95;
        flat(out, 'trim', F, ...(s > 0 ? [q - l, q] : [-q, -q + l]), 20.85 + i * 0.61, 21.42 + i * 0.61, -0.17, TRIM);
      }
      for (let i = 0; i < 11; i++) flat(out, 'plaster', F, -4.9 + i * 0.94, -4.5 + i * 0.94, 29.7, 30.3, 0.06, WHITE);
    }
  }
  if (L > 1) {
    for (const s of [-0.75, 0.75]) win(out, S, s, 13.9, 0.8, 2.6, L, { frame: TRIM });
    portal(out, S, 0, 3.4, 7.6, 0.4, L, { door: 1.8 });
  }
  const R = 4.6,
    ring = octagon(C, R);
  extrude(out, 'plaster', ring, 31, 48.6, WHITE, { top: false });
  ring.forEach((p, i) => {
    const F = wallFace(p, ring[(i + 1) % 8]),
      m = F.length / 2,
      square = i % 2 === 1; // sides facing along the axes
    if (L > 0) {
      const strip = (u, w, y, Y) => (L === 3 ? fbox(out, 'trim', F, u - w, u + w, y, Y, 0, 0.12, RED) : flat(out, 'trim', F, u - w, u + w, y, Y, 0.12, RED));
      for (const u of [0.24, F.length - 0.24]) strip(u, 0.2, 32.5, 47.2);
      if (!square && L > 1) strip(m, 0.16, 40.2, 47.2);
    }
    if (square) {
      win(out, F, m, 33.6, 1.25, 3.3, L, { frame: RED, fw: 0.26, glass: LOUVRE, pane: 'door' });
      if (L > 0) flat(out, 'door', F, m - 0.5, m + 0.5, 41, 43.1, 0.12, LOUVRE);
      if (L > 1) oculus(out, F, m, 45.4, 0.42, L, { frame: RED, fw: 0.18, glass: LOUVRE, pane: 'door' });
      if (L === 3) for (const s of [-1, 1]) fbox(out, 'trim', F, m + s * 0.62 - 0.13, m + s * 0.62 + 0.13, 40.9, 43.3, 0, 0.16, RED);
    }
    if (L > 1) {
      // Round arches under the gallery.
      const n = square ? 1 : 2,
        w = (F.length - 0.5) / n;
      for (let k = 0; k < n; k++) {
        const c = 0.25 + w * (k + 0.5),
          hi = square ? 0.72 : 1,
          A = roundArch(w / 2, L === 3 ? 8 : 4),
          B = roundArch(w / 2 - 0.24, L === 3 ? 8 : 4);
        for (let j = 0; j + 1 < A.length; j++)
          quad4(out, 'trim', ...[A[j], B[j], B[j + 1], A[j + 1]].map(([x, y]) => F.P(c + x, 47 + y * hi, 0.14)), RED);
      }
    }
    // Upper storey, set back behind the gallery.
    if (L > 0 && square) {
      const G = wallFace(up[i], up[(i + 1) % 8]);
      slab(out, 'trim', G, [[-0.35, 53.4], [G.length + 0.35, 53.4], [G.length / 2, 54.9]], -0.3, 0.55, L > 1 ? RED : COPPER, { edge: 'copper', edgeColor: COPPER });
    }
    if (L > 1) {
      const G = wallFace(up[i], up[(i + 1) % 8]),
        c = G.length / 2;
      for (const [y, h] of [[50.5, 1.5], [54.6, 0.7]]) {
        if (square && y > 54) continue;
        flat(out, 'door', G, c - 0.45, c + 0.45, y, y + h, 0.06, LOUVRE);
      }
    }
  });
  if (L > 0) lathe(out, 'copper', C, [[39.5, 4.95, 4.95], [39.95, 4.6, 4.6]].map(([y, r]) => [y, r / Math.cos(Math.PI / 8), r / Math.cos(Math.PI / 8)]), 8, COPPER, { capBottom: true, rotation: Math.PI / 8 });
  const k = 1 / Math.cos(Math.PI / 8);
  lathe(out, 'copper', C, [[48.2, 4.6 * k, 4.6 * k], [48.9, 5.3 * k, 5.3 * k], [49.5, 5.55 * k, 5.55 * k]], 8, COPPER, { rotation: Math.PI / 8 });
  extrude(out, 'plaster', up, 49.4, 55.7, WHITE, { top: false });
  if (L > 0) lathe(out, 'trim', C, [[52.4, 4.05 * k, 4.05 * k], [52.8, 4.5 * k, 4.5 * k], [53.4, 4.7 * k, 4.7 * k]], 8, RED, { rotation: Math.PI / 8 });
  if (L > 1) {
    const rail = octagon(C, 5.4);
    rail.forEach((p, i) => {
      const q = rail[(i + 1) % 8];
      beam(out, 'copper', [p[0], 50.7, p[1]], [q[0], 50.7, q[1]], 0.12, 0.1, IRON);
      beam(out, 'copper', [p[0], 49.5, p[1]], [p[0], 51.3, p[1]], 0.16, 0.16, IRON);
      if (L === 3) {
        bud(out, 'trim', [p[0], 51.45, p[1]], 0.2, 0.24, GOLD);
        for (let j = 1; j < 9; j++) {
          const t = j / 9,
            x = p[0] + (q[0] - p[0]) * t,
            z = p[1] + (q[1] - p[1]) * t;
          beam(out, 'copper', [x, 49.5, z], [x, 50.7, z], 0.07, 0.07, IRON);
        }
      }
    });
  }
  const dome = [[55.5, 4.45], [55.9, 4.4], [57, 4.15], [58.1, 3.6], [59, 2.75], [59.6, 1.75]];
  lathe(out, 'copper', C, (L < 2 ? [dome[0], dome[2], dome[4], dome[5]] : dome).map(([y, r]) => [y, r, r]), pick(L, 8, 10, 16, 32), COPPER);
  if (L === 3)
    for (let i = 0; i < 16; i++) {
      const c = Math.cos((i * Math.PI) / 8),
        s = Math.sin((i * Math.PI) / 8);
      for (let j = 1; j + 1 < dome.length; j++) beam(out, 'copper', [C[0] + c * dome[j][1], dome[j][0], C[1] + s * dome[j][1]], [C[0] + c * dome[j + 1][1], dome[j + 1][0], C[1] + s * dome[j + 1][1]], 0.14, 0.12, rgb('5d5a54'));
    }
  lathe(out, 'copper', C, [[59.4, 1.75, 1.75], [60.6, 1.6, 1.6]], 8, COPPER, { rotation: Math.PI / 8 });
  if (L < 2) lathe(out, 'copper', C, [[60.6, 1.35, 1.35], [63.6, 1.35, 1.35]], 8, rgb('3d3b38'), { rotation: Math.PI / 8 });
  else
    for (let i = 0; i < 8; i++) {
      const t = Math.PI / 8 + (i * Math.PI) / 4;
      beam(out, 'copper', [C[0] + 1.38 * Math.cos(t), 60.5, C[1] + 1.38 * Math.sin(t)], [C[0] + 1.38 * Math.cos(t), 63.7, C[1] + 1.38 * Math.sin(t)], 0.34, 0.34, COPPER);
    }
  lathe(out, 'copper', C, [[63.3, 1.55, 1.55], [63.7, 2.1, 2.1], [64.1, 1.95, 1.95], [65, 1.15, 1.15], [65.9, 0.6, 0.6], [67.4, 0.12, 0.12]], 8, COPPER, { capBottom: true, rotation: Math.PI / 8 });
  if (L > 0) bud(out, 'trim', [C[0], 67.8, C[1]], 0.45, 0.45, GOLD);
  if (L > 1) beam(out, 'copper', [C[0], 67.2, C[1]], [C[0], 71, C[1]], 0.12, 0.12, IRON);
}
const up = octagon([5.35, 9.15], 4.05);

const MID = -0.55; // choir axis
const APSE = [[0, 4.3], [27.7, 4.3], [30.65, 1.3], [30.65, -2.4], [27.7, -5.4], [0, -5.4]];

function choir(out, L) {
  extrude(out, 'stone', APSE, -1.2, 13.4, STONE);
  if (L > 0) extrude(out, 'trim', [[-0.5, 4.65], [27.85, 4.65], [31, 1.45], [31, -2.55], [27.85, -5.75], [-0.5, -5.75]], 12.9, 13.45, TRIM, { bottom: true });
  const e = APSE.map(([x, z]) => [x + (x > 1 ? 0.5 : -0.6), z + Math.sign(z - MID) * (Math.abs(z - MID) > 3 ? 0.5 : 0.25)]);
  const apex = [23.4, 24, MID];
  const P = (p, y) => [p[0], y, p[1]];
  quad4(out, 'slate', P(e[0], 13.3), P([apex[0], e[1][1]], 13.3), apex, [-0.6, 24, MID], SLATE);
  quad4(out, 'slate', P([apex[0], e[4][1]], 13.3), P(e[5], 13.3), [-0.6, 24, MID], apex, SLATE);
  slopeTo(out, 'slate', [[apex[0], e[1][1]], e[1], e[2], e[3], e[4], [apex[0], e[4][1]]], 13.3, apex, SLATE);
  finial(out, 'copper', [apex[0], 24, MID], 3.6, [0, 1], L, IRON, 0.14);
  const ring = APSE.slice(1, 5);
  for (let i = 0; i < 3; i++) {
    const F = wallFace(ring[i], ring[i + 1]);
    win(out, F, F.length / 2, 4.2, 2.1, 8.2, L, { lights: 3, rise: 1.8 });
    if (L > 1) fbox(out, 'trim', F, 0.3, F.length - 0.3, 3.5, 3.8, 0, 0.2, TRIM, { bottom: true });
  }
  if (L > 0)
    ring.forEach(([x, z], i) => {
      const a = [(3 * Math.PI) / 8, Math.PI / 8, -Math.PI / 8, (-3 * Math.PI) / 8][i],
        n = [Math.cos(a), Math.sin(a)],
        F = facade([x, z], [n[1], -n[0]]);
      buttress(out, F, 0, 1.05, [[4, 2.1], [8.6, 1.8], [11.6, 1.2]], L, { back: -0.6 });
    });
  for (const s of [-1, 1]) for (const x of [12.5, 20.5]) louvre(out, [x, 15.6, MID + s * 4.1], [0, s], L, 1.05);
  louvre(out, [28.2, 15.6, MID], [1, 0], L, 0.9);
}

function northSide(out, L) {
  // Chapel between nave and vestry, ridge running north.
  abox(out, 'stone', [-0.4, -1.2, -13.8], [10, 13.4, -5], STONE, { bottom: false });
  const N0 = facade([5, -13.85], [-1, 0]);
  slab(out, 'stone', N0, [[-5, 13.3], [5, 13.3], [0, 21.6]], -0.7, 0, STONE);
  for (const s of [-1, 1]) {
    const p = [N0.P(s * 5.35, 12.75, 0.05), N0.P(0, 21.6, 0.05), N0.P(0, 21.6, -12), N0.P(s * 5.35, 12.75, -12)];
    quad4(out, 'slate', ...(s > 0 ? p : p.slice().reverse()), SLATE);
  }
  if (L > 1) {
    win(out, N0, 2.9, 1.2, 1.9, 4.6, L, { pane: 'door', glass: LOUVRE });
    fbox(out, 'trim', N0, -5, 5, 12.7, 13.2, 0, 0.3, TRIM, { bottom: true });
    louvre(out, [9, 15.4, -10], [1, 0], L, 1);
  }
  const T = [8, -13],
    r = octagon(T, 1.95);
  extrude(out, 'stone', r, -1.2, 12.6, STONE, { top: false });
  if (L > 0) lathe(out, 'trim', T, [[12.1, 2.15, 2.15], [12.7, 2.4, 2.4]], 8, TRIM, { rotation: Math.PI / 8, capBottom: true });
  lathe(out, 'slate', T, [[12.6, 2.4, 2.4], [22, 0.05, 0.05]], 8, SLATE_DARK, { rotation: Math.PI / 8 });
  if (L > 1) {
    beam(out, 'copper', [T[0], 21.5, T[1]], [T[0], 25, T[1]], 0.1, 0.1, IRON);
    bud(out, 'trim', [T[0], 22.4, T[1]], 0.25, 0.25, GOLD);
    r.forEach((p, i) => {
      const F = wallFace(p, r[(i + 1) % 8]);
      win(out, F, F.length / 2, 9.4, 0.55, 1.9, L, { steps: 2, fw: 0.15 });
    });
  }
  // White vestry: two storeys under a hipped roof, and its lower wing.
  const box = (x0, x1, z0, z1, y) => abox(out, 'plaster', [x0, -1.2, z0], [x1, y, z1], WHITE, { bottom: false });
  box(18.1, 24.1, -13.9, -5.3, 9);
  if (L > 0) abox(out, 'trim', [17.8, 8.6, -14.2], [24.4, 9.1, -5.2], TRIM);
  pyramid(out, 'slate', [21.1, -9.6], [3.6, 4.9], 9, 13.2, SLATE);
  box(10, 18.1, -11.4, -5.3, 8.4);
  const V = facade([14, -11.4], [-1, 0]);
  quad4(out, 'slate', V.P(-4.2, 8.2, 0.4), V.P(4, 8.2, 0.4), V.P(4, 12.6, -6.05), V.P(-4.2, 12.6, -6.05), SLATE);
  fan(out, 'plaster', [V.P(4, 8.2, 0), V.P(4, 8.2, -6), V.P(4, 12.5, -6)], WHITE);
  if (L > 0) for (const u of [-2, 2.1]) pyramid(out, 'slate', V.P(u, 0, -1.4).filter((_, i) => i !== 1), [1.7, 1.7], 8.3, 11.9, SLATE_DARK);
  box(10, 18.1, -13, -11.3, 4.7);
  quad4(out, 'slate', V.P(-4.1, 4.6, 1.85), V.P(4, 4.6, 1.85), V.P(4, 6.2, -0.05), V.P(-4.1, 6.2, -0.05), SLATE);
  fan(out, 'plaster', [V.P(4, 4.6, 1.6), V.P(4, 4.6, 0), V.P(4, 6.1, 0)], WHITE);
  if (L < 2) return;
  const A = facade([21.1, -13.9], [-1, 0]),
    E = facade([24.1, -9.6], [0, -1]),
    o = { frame: TRIM, fw: 0.26, fd: 0.12, rise: 0.75, steps: pick(L, 1, 1, 1, 3) };
  for (const F of [A, E]) {
    for (const s of [-0.5, 0.5]) win(out, F, s, 5.6, 0.75, 2.3, L, o);
    if (F === E) for (const s of [-1.6, -0.6]) win(out, F, s + 2.4, 1, 0.8, 2.9, L, o);
    for (const s of [-1, 1]) flat(out, 'trim', F, s * (F === A ? 3 : 4.3) - (s > 0 ? 0.5 : 0), s * (F === A ? 3 : 4.3) + (s > 0 ? 0 : 0.5), 0, 8.6, 0.08, TRIM);
  }
  win(out, A, 0, 0.2, 1.7, 4.2, L, { pane: 'door', glass: DOOR, frame: TRIM, fw: 0.4 });
  for (const s of [-1, 1]) win(out, A, s * 1.9, 0.9, 0.5, 2.9, L, { frame: RED, fw: 0.16, steps: 2 });
  for (const u of [-2, 2.1]) {
    for (const s of [-0.55, 0.55]) {
      win(out, V, u + s, 6.4, 0.7, 1.6, L, { ...o, base: 0 });
      win(out, facade([14, -13], [-1, 0]), u + s, 1, 0.85, 3, L, o);
    }
  }
}

function southSide(out, L) {
  abox(out, 'plaster', [10.6, -1.2, 4], [24.4, 8.6, 11.6], WHITE, { bottom: false });
  const S = facade([0, 11.6], [1, 0]);
  if (L > 0) fbox(out, 'trim', S, 10.6, 24.7, 8.2, 8.7, -7, 0.3, TRIM, { bottom: true });
  quad4(out, 'slate', S.P(10.6, 8.6, 0.45), S.P(24.8, 8.6, 0.45), S.P(24.8, 12.9, -7.3), S.P(10.6, 12.9, -7.3), SLATE);
  fan(out, 'plaster', [S.P(24.4, 8.6, 0), S.P(24.4, 8.6, -7.2), S.P(24.4, 12.7, -7.2)], WHITE);
  if (L > 0) for (const x of [14.6, 19.9]) buttress(out, S, x, 1, [[4, 1.4], [7, 1]], L);
  if (L < 2) return;
  for (const u of [-2, 1.4]) for (const y of [1, 5.4]) win(out, facade([24.4, 8.2], [0, -1]), u, y, 1, 2.8, L, { fw: 0.26, fd: 0.12, steps: pick(L, 1, 1, 1, 3) });
  for (const x of [12.7, 17.2, 22.2]) {
    for (const s of [-0.6, 0.6]) {
      win(out, S, x + s, 1, 0.85, 3, L, { fw: 0.26, fd: 0.12, steps: pick(L, 1, 1, 1, 3) });
      win(out, S, x + s, 5.4, 0.8, 2.3, L, { fw: 0.26, fd: 0.12, steps: pick(L, 1, 1, 1, 3) });
    }
    pyramid(out, 'slate', [x, 9.6], [1.7, 1.6], 8.7, 12.4, SLATE_DARK);
  }
}

function model(out, L) {
  nave(out, L);
  gable(out, NAVE.x0, -1, L);
  gable(out, NAVE.x1, 1, L);
  if (L > 0) {
    westPorch(out, L);
    for (const s of [-1, 1]) sidePorch(out, s, L);
  } else {
    abox(out, 'stone', [-48.5, -1.2, -5.5], [-41.9, 18.6, 4.9], STONE, { bottom: false });
    const F = facade([-48.5, -0.3], [0, 1]);
    slab(out, 'stone', F, [[-5.2, 18.6], [5.2, 18.6], [0, 27.4]], -6.7, 0, SLATE);
  }
  tower(out, L);
  choir(out, L);
  northSide(out, L);
  southSide(out, L);
}

const draw = (L) => (out) => model(out, L);
export const raw = { skyline: draw(0), district: draw(1), street: draw(2), closeup: draw(3) };
const over = [...new Set(OVER)];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
