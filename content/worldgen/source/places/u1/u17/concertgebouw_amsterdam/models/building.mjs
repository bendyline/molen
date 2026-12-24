/**
 * Concertgebouw, Amsterdam: Dolf van Gendt's concert hall of 1888 in brick with cream stone, a temple
 * front of six columns before the great gable of the hall with its golden lyre, four corner pavilions
 * with steep slate roofs and iron cresting, two loggia bays on the northwest side, the oval small hall
 * at the back and, along the southeast side, the glass foyer of 1988 with its copper-coloured eaves.
 *
 * Frame (footprint.json): the front with the portico faces -Z (Museumplein), +X is the side of the glass
 * foyer. Plan and roof heights are the mapped building parts; storeys and bays are read from the
 * photographs listed in reference-observations.json. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.78 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.6 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const OVER = ['trim', 'glass', 'door', 'iron'];

const BRICK = rgb('a27b6f'),
  STONE = rgb('cdc6b7'),
  TRIM = rgb('d9d2c3'),
  RELIEF = rgb('c8c2b5'),
  CAP = rgb('b8b2a4'),
  SLATE = rgb('767d86'),
  ZINC = rgb('8a9297'),
  COPPER = rgb('96705f'),
  GLASS = rgb('4d585e'),
  FOYER = rgb('6f8086'),
  DOOR = rgb('4a3a31'),
  IRON = rgb('55595b'),
  STEEL = rgb('9aa0a2'),
  GOLD = rgb('d3a53c');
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

/** A pyramid with its top cut off. */
function frustum(out, slot, [x, z], [a, b], [c, d], y, Y, color, top = true) {
  const lo = [[x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b]],
    hi = [[x - c, Y, z + d], [x + c, Y, z + d], [x + c, Y, z - d], [x - c, Y, z - d]];
  for (let i = 0; i < 4; i++) quad4(out, slot, lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], color);
  if (top) quad4(out, slot, ...hi, color);
}

/** Pale stone bands round a wall, u0..u1. */
function bands(out, F, u0, u1, ys, L, h = 0.3, color = TRIM) {
  if (L < 1) return;
  for (const y of ys)
    if (L === 3) fbox(out, 'trim', F, u0, u1, y, y + h, -0.05, 0.07, color, { bottom: true });
    else flat(out, 'trim', F, u0, u1, y, y + (L === 1 ? h * 2 : h), 0.12, color);
}

/** Alternating corner stones on both ends of a wall. */
function quoins(out, F, u0, u1, y0, y1, L, { color = STONE, ends = [true, true], size = 0.75 } = {}) {
  if (L < 2) return;
  const n = L === 2 ? 1 : Math.round((y1 - y0) / size),
    h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const w = L === 2 ? 0.75 : i % 2 ? 0.55 : 0.95,
      Y = y0 + (i + (L === 2 ? 1 : 0.88)) * h;
    if (ends[0]) flat(out, 'trim', F, u0, u0 + w, y0 + i * h, Y, 0.08, color);
    if (ends[1]) flat(out, 'trim', F, u1 - w, u1, y0 + i * h, Y, 0.08, color);
  }
}

/** Iron cresting round a flat roof top, finials at its corners. */
function cresting(out, [x, z], [a, b], y, L, tall = 2.6) {
  if (L < 2) return;
  const c = [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]];
  c.forEach((p, i) => {
    const q = c[(i + 1) % 4];
    beam(out, 'iron', [p[0], y + 0.45, p[1]], [q[0], y + 0.45, q[1]], 0.12, L === 3 ? 0.16 : 0.7, IRON);
    beam(out, 'iron', [p[0], y - 0.1, p[1]], [p[0], y + tall, p[1]], 0.14, 0.14, IRON);
    if (L < 3) return;
    bud(out, 'iron', [p[0], y + tall * 0.7, p[1]], 0.28, 0.3, IRON);
    const n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.8));
    for (let j = 1; j < n; j++) bud(out, 'iron', [p[0] + ((q[0] - p[0]) * j) / n, y + 0.45, p[1] + ((q[1] - p[1]) * j) / n], 0.14, 0.5, IRON);
  });
}

/** A standing figure, `h` tall. */
function figure(out, [x, y, z], h, L, color = RELIEF, slot = 'trim') {
  if (L < 2) return;
  lathe(out, slot, [x, z], [[y, h * 0.17, h * 0.17], [y + h * 0.45, h * 0.13, h * 0.13], [y + h * 0.8, h * 0.17, h * 0.12], [y + h * 0.86, h * 0.05, h * 0.05]], L === 3 ? 8 : 5, color, { capTop: true });
  if (L === 3) bud(out, slot, [x, y + h * 0.93, z], h * 0.085, h * 0.1, color);
}

/** A square-headed window in a stone frame; `hood` puts a pediment ('point' | 'arc') or a ledge ('flat') over it. */
function sash(out, F, u, y, w, h, L, { hood = '', split = 0.68, glass = GLASS, fw = 0.25, lights = 2, sill = true, back = 0, color = TRIM } = {}) {
  if (L === 0) return;
  const a = w / 2,
    top = y + h;
  flat(out, 'trim', F, u - a - fw, u + a + fw, y - fw * 0.8, top + fw, back + (L === 3 ? 0.06 : 0.1), color);
  flat(out, 'glass', F, u - a, u + a, y, top, back + (L === 3 ? 0.1 : 0.16), glass);
  if (hood === 'point' && L < 3) fan(out, 'trim', [F.P(u - a - fw * 2, top + fw, back + 0.12), F.P(u + a + fw * 2, top + fw, back + 0.12), F.P(u, top + fw + w * 0.42, back + 0.12)], color);
  if (L < 2) return;
  if (L === 2) {
    if (lights > 1) flat(out, 'trim', F, u - 0.08, u + 0.08, y, top, back + 0.22, color);
    if (split) flat(out, 'trim', F, u - a, u + a, y + h * split - 0.08, y + h * split + 0.08, back + 0.22, color);
    return;
  }
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (a + fw / 2) - fw / 2, u + s * (a + fw / 2) + fw / 2, y, top + fw, back, back + 0.2, color);
  for (let k = 1; k < lights; k++) fbox(out, 'trim', F, u - a + (w * k) / lights - 0.06, u - a + (w * k) / lights + 0.06, y, top, back + 0.06, back + 0.18, color);
  if (split) fbox(out, 'trim', F, u - a, u + a, y + h * split - 0.06, y + h * split + 0.06, back + 0.06, back + 0.17, color, { bottom: true });
  if (sill) fbox(out, 'trim', F, u - a - fw * 1.4, u + a + fw * 1.4, y - 0.28, y, back, back + 0.34, color, { bottom: true });
  if (hood) fbox(out, 'trim', F, u - a - fw * 2, u + a + fw * 2, top + fw, top + fw + 0.22, back, back + 0.42, color, { bottom: true });
  const Y = top + fw + 0.22;
  if (hood === 'point') slab(out, 'trim', F, [[u - a - fw * 2, Y], [u + a + fw * 2, Y], [u, Y + w * 0.4]], back - 0.05, back + 0.34, color, { back: false });
  if (hood === 'arc') slab(out, 'trim', F, [[u - a - fw * 2, Y], [u + a + fw * 2, Y], [u + a * 0.6, Y + w * 0.26], [u, Y + w * 0.34], [u - a * 0.6, Y + w * 0.26]], back - 0.05, back + 0.34, color, { back: false });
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

const HALL = { x0: -11.9, x1: 16.1, z0: -26.5, z1: 19.3, eave: 17.8, ridge: 24.2, mid: 2.1 };
const BLOCK = { x0: -24.5, x1: 28.1, z0: -30.1, z1: 22.6 };
const PORTICO = { mid: 1.95, half: 8.65, z: -34.4 };
const EAVE = 14.5;
const PAVILIONS = [[-20.55, -26.6], [24.35, -26.5], [-20.5, 18.95], [24.4, 19]];

/** Stone bands and quoins, belt and entablature of one stretch of wall. */
function dress(out, F, u0, u1, L, { q = [true, true], d = 0 } = {}) {
  if (L === 0) return;
  const G = d ? facade(...shift(F, d)) : F;
  flat(out, 'stone', G, u0, u1, -0.4, 0.75, L > 1 ? 0.1 : 0.14, STONE);
  bands(out, G, u0, u1, L > 1 ? [1.5, 2.55, 3.4] : [2.4], L, 0.42);
  bands(out, G, u0, u1, L > 1 ? [6.7, 8.6, 10.5] : [8], L, 0.3);
  quoins(out, G, u0, u1, 0.8, 4.1, L, { ends: q, color: TRIM });
  quoins(out, G, u0, u1, 5.4, 12, L, { ends: q, color: TRIM });
  if (L === 1) {
    flat(out, 'trim', G, u0, u1, 4.2, 5.3, 0.2, TRIM);
    fbox(out, 'trim', G, u0, u1, 12.1, EAVE, 0, 0.5, TRIM, { bottom: true });
    return;
  }
  fbox(out, 'trim', G, u0, u1, 4.15, 4.4, -0.05, 0.24, TRIM, { bottom: true });
  flat(out, 'trim', G, u0, u1, 4.4, 5.1, 0.12, STONE);
  fbox(out, 'trim', G, u0, u1, 5.1, 5.4, -0.05, 0.3, TRIM, { bottom: true });
  fbox(out, 'trim', G, u0, u1, 12.1, 12.45, -0.05, 0.22, TRIM, { bottom: true });
  flat(out, 'trim', G, u0, u1, 12.45, 13.6, 0.1, STONE);
  fbox(out, 'trim', G, u0, u1, 13.6, 13.95, -0.05, 0.4, TRIM, { bottom: true });
  fbox(out, 'trim', G, u0 - 0.1, u1 + 0.1, 13.95, EAVE, -0.05, 0.85, TRIM, { bottom: true });
  if (L < 3) return;
  const n = Math.max(2, Math.round((u1 - u0) / 0.75));
  for (let i = 0; i <= n; i++) {
    const m = u0 + 0.12 + ((u1 - u0 - 0.24) * i) / n;
    fbox(out, 'trim', G, m - 0.1, m + 0.1, 13.62, 13.95, 0, 0.68, TRIM, { bottom: true });
  }
}

/** One bay: a small window below, a pedimented one above. */
function bay(out, F, u, L, { hood = 'point', low = 'pair' } = {}) {
  if (low === 'pair') for (const s of L > 1 ? [-1, 1] : [0]) sash(out, F, u + s * 0.95, 0.95, L > 1 ? 1.3 : 3.1, 1.75, L, { split: 0, sill: false, fw: 0.22 });
  if (low === 'one') sash(out, F, u, 0.95, 1.5, 2.6, L, { split: 0.7, sill: false });
  sash(out, F, u, 5.95, 1.75, 3.7, L, { hood });
  if (L === 3) for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 0.9 - 0.18, u + s * 0.9 + 0.18, 5.4, 5.75, 0, 0.36, TRIM, { bottom: true });
  if (L > 1 && hood === 'arc') bud(out, 'trim', F.P(u, 11.2, 0.25), 0.55, 0.55, TRIM);
}

function pavilion(out, [x, z], faces, L) {
  const r = 4.05;
  abox(out, 'brick', [x - r, -1.2, z - r], [x + r, EAVE, z + r], BRICK, { bottom: false });
  for (const F of faces) {
    const at = shift(F, 0)[0],
      along = F.along,
      G = facade([along[0] ? x : at[0], along[1] ? z : at[1]], along);
    dress(out, G, -r, r, L);
    bay(out, G, 0, L);
  }
  // Steep slate roof in two bends with a flat, crested top.
  const c = [x, z];
  if (L > 0) abox(out, 'trim', [x - r - 0.1, EAVE - 0.1, z - r - 0.1], [x + r + 0.1, EAVE + 0.55, z + r + 0.1], TRIM);
  frustum(out, 'slate', c, [3.55, 3.55], [2.35, 2.35], EAVE + (L > 0 ? 0.55 : 0), 18.2, SLATE, false);
  frustum(out, 'slate', c, [2.35, 2.35], [1.85, 1.85], 18.2, 20.6, SLATE, L === 0);
  if (L > 0) abox(out, 'trim', [x - 2.15, 20.5, z - 2.15], [x + 2.15, 21.1, z + 2.15], TRIM);
  cresting(out, c, [1.85, 1.85], 21.1, L, 3.2);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (L === 0) continue;
    const F = facade([x + dx * 3.4, z + dz * 3.4], [dz, -dx]),
      w = 1.05,
      y = EAVE + 0.5;
    slab(out, 'trim', F, [[-w, y], [w, y], [w, 17.6], [0, 18.6], [-w, 17.6]], -1.7, 0, TRIM, { back: false, edge: L > 1 ? 'trim' : 'slate' });
    if (L < 2) continue;
    win(out, F, 0, y + 0.25, 1, 2.1, L, { round: true, fw: 0.14, fd: 0.1, pane: 'trim', glass: RELIEF, steps: L === 3 ? 4 : 2 });
    fbox(out, 'trim', F, -w - 0.25, w + 0.25, 17.4, 17.65, -1.2, 0.25, TRIM, { bottom: true });
    if (L === 3) slab(out, 'trim', F, [[-w - 0.25, 17.65], [w + 0.25, 17.65], [0, 18.75]], -1, 0.22, TRIM);
    if (L === 3) for (const s of [-1, 1]) slab(out, 'trim', F, s > 0 ? [[w, y], [w + 0.7, y], [w, y + 1.5]] : [[-w - 0.7, y], [-w, y], [-w, y + 1.5]], -0.35, -0.05, TRIM);
  }
  if (L < 2) return;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const p = [x + sx * 3.7, z + sz * 3.7];
    abox(out, 'trim', [p[0] - 0.38, EAVE + 0.5, p[1] - 0.38], [p[0] + 0.38, EAVE + 1.5, p[1] + 0.38], TRIM);
    lathe(out, 'trim', p, [[EAVE + 1.5, 0.2, 0.2], [EAVE + 1.9, 0.4, 0.4], [EAVE + 2.35, 0.34, 0.34], [EAVE + 2.6, 0.12, 0.12], [EAVE + 2.95, 0.05, 0.05]], L === 3 ? 8 : 5, TRIM);
  }
}

/** A column with base, slender shaft and leafy capital, or a flat pilaster. */
function column(out, [x, z], y0, y1, r, L) {
  const sides = pick(L, 4, 5, 8, 14);
  if (L < 2) return lathe(out, 'trim', [x, z], [[y0, r, r], [y1, r * 0.9, r * 0.9]], sides, TRIM, { capTop: false });
  abox(out, 'trim', [x - r * 1.45, y0, z - r * 1.45], [x + r * 1.45, y0 + 0.3, z + r * 1.45], TRIM);
  const c = y1 - 1.05;
  lathe(out, 'trim', [x, z], [[y0 + 0.3, r * 1.25, r * 1.25], [y0 + 0.55, r * 1.2, r * 1.2], [y0 + 0.62, r, r], [y0 + (c - y0) * 0.5, r * 0.96, r * 0.96], [c, r * 0.84, r * 0.84], [c + 0.1, r * 0.98, r * 0.98], [c + 0.5, r * 1.02, r * 1.02], [y1 - 0.2, r * 1.4, r * 1.4]], sides, TRIM, { capTop: false });
  abox(out, 'trim', [x - r * 1.4, y1 - 0.2, z - r * 1.4], [x + r * 1.4, y1, z + r * 1.4], TRIM);
  if (L < 3) return;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    bud(out, 'trim', [x + Math.cos(a) * r * 1.12, c + (i % 2 ? 0.35 : 0.6), z + Math.sin(a) * r * 1.12], 0.13, 0.26, RELIEF);
  }
}

function portico(out, L) {
  const { mid, half, z } = PORTICO,
    F = facade([mid, z], [-1, 0]),
    set = 1.75, // the loggia wall behind the columns
    steps = pick(L, 1, 2, 5, 8);
  abox(out, 'stone', [mid - half, -1.2, z], [mid + half, 5.2, BLOCK.z0], STONE, { bottom: false });
  abox(out, 'stone', [mid - half + 0.05, 5.1, z + set], [mid + half - 0.05, 16, BLOCK.z0 + 0.5], STONE, { bottom: false });
  const G = facade(...shift(F, -set));
  // Ground floor: rusticated stone, three arched doors under an iron canopy.
  if (L > 1) for (let y = 0.9; y < 4.1; y += 0.62) flat(out, 'trim', F, -half, half, y, y + 0.09, 0.05, CAP);
  for (const u of [-3.85, 0, 3.85]) {
    if (L > 0) win(out, F, u, 0.15, 2.3, 3.6, L, { round: true, fw: 0.35, fd: 0.18, pane: 'door', glass: DOOR, steps, lights: L > 1 ? 2 : 1 });
    if (L === 3) fbox(out, 'trim', F, u - 1.15, u + 1.15, 2.5, 2.66, 0.04, 0.16, TRIM, { bottom: true });
  }
  if (L > 0) {
    fbox(out, 'trim', F, -half - 0.1, half + 0.1, 4.4, 5.25, -0.05, 0.3, TRIM, { bottom: true });
    fbox(out, 'iron', F, -5.9, 5.9, 4.05, 4.3, 0, 2.7, IRON, { bottom: true });
  }
  if (L > 1) for (const u of [-5.6, -1.95, 1.95, 5.6]) beam(out, 'iron', F.P(u, 2.9, 0.1), F.P(u, 4.05, 2.2), 0.14, 0.14, IRON);
  if (L > 1) for (const s of [-1, 1]) flat(out, 'door', F, s * 7.35 - 0.55, s * 7.35 + 0.55, 1.3, 3.1, 0.12, COPPER);
  // Six columns on tall pedestals.
  for (const u of L === 0 ? [-8, -1.95, 1.95, 8] : [-8, -5.8, -1.95, 1.95, 5.8, 8]) {
    const p = F.P(u, 0, -0.62);
    fbox(out, 'trim', F, u - 0.62, u + 0.62, 5.2, 6.55, -1.24, 0, TRIM);
    column(out, [p[0], p[2]], 6.55, 13.5, 0.46, L);
    if (L > 1) flat(out, 'trim', G, u - 0.5, u + 0.5, 5.2, 13.5, 0.12, TRIM);
  }
  if (L > 1) for (const [a, b] of [[-5.2, -2.55], [-1.35, 1.35], [2.55, 5.2]]) rail(out, F, a, b, 5.25, 1.05, -0.4, L, { piers: 9, step: 0.36 });
  if (L > 0) for (const u of [-3.85, 0, 3.85]) {
    win(out, G, u, 6, 1.9, 4.5, L, { round: true, fw: 0.3, fd: 0.2, steps, lights: 2 });
    if (L > 1) flat(out, 'glass', G, u - 0.85, u + 0.85, 11.6, 12.7, 0.1, GLASS);
    if (L === 3) {
      fbox(out, 'trim', G, u - 0.95, u + 0.95, 9.4, 9.58, 0.04, 0.2, TRIM, { bottom: true });
      fbox(out, 'trim', G, u - 1.05, u + 1.05, 11.35, 11.6, 0, 0.2, TRIM, { bottom: true });
      for (const s of [-0.28, 0.28]) flat(out, 'trim', G, u + s - 0.05, u + s + 0.05, 11.6, 12.7, 0.15, TRIM);
      bud(out, 'trim', G.P(u, 10.9, 0.2), 0.42, 0.36, RELIEF);
    }
  }
  if (L > 1) for (const s of [-1, 1]) win(out, G, s * 6.9, 6.9, 1, 3.4, L, { round: true, fw: 0.18, pane: 'trim', glass: RELIEF, steps: 4 });
  // Entablature with the name, and the pediment with its crowd of figures.
  abox(out, 'trim', [mid - half - 0.05, 13.5, z - 0.05], [mid + half + 0.05, 15.3, z + 2.2], STONE);
  abox(out, 'trim', [mid - half - 0.65, 15.3, z - 0.75], [mid + half + 0.65, 16, BLOCK.z0 + 0.6], TRIM);
  const w = half + 0.65,
    Y = 21.6;
  fan(out, 'trim', [F.P(-w + 0.9, 16, -0.1), F.P(w - 0.9, 16, -0.1), F.P(0, Y - 0.75, -0.1)], RELIEF);
  const back = HALL.z0 - z;
  for (const s of [-1, 1]) {
    const q = [F.P(s * w, 16, 0.75), F.P(0, Y, 0.75), F.P(0, Y, -back - 0.2), F.P(s * w, 16, -back - 0.2)];
    quad4(out, 'metal', ...(s < 0 ? q : q.reverse()), ZINC);
    const p = [F.P(s * w, 16, 0.75), F.P(s * (w - 1.7), 16, 0.75), F.P(0, Y - 0.95, 0.75), F.P(0, Y, 0.75)];
    quad4(out, 'trim', ...(s < 0 ? p : p.reverse()), TRIM);
    const e = [F.P(s * (w - 1.7), 16, 0.75), F.P(s * (w - 1.7), 16, -0.1), F.P(0, Y - 0.95, -0.1), F.P(0, Y - 0.95, 0.75)];
    quad4(out, 'trim', ...(s < 0 ? e : e.reverse()), TRIM);
    // Side of the portico's upper storey.
    const S = s > 0 ? east(mid + half) : west(mid - half),
      m = -s * (z + 3.1);
    if (L > 1) win(out, S, m, 6, 1.6, 4.5, L, { round: true, fw: 0.28, steps: 4, lights: 2 });
    if (L > 1) flat(out, 'glass', S, m - 0.7, m + 0.7, 11.6, 12.7, 0.12, GLASS);
    if (L > 0) fbox(out, 'trim', S, -s * z - (s > 0 ? 4.3 : 0), -s * z + (s > 0 ? 0 : 4.3), 4.4, 5.25, -0.05, 0.3, TRIM, { bottom: true });
  }
  if (L < 2) return;
  const tall = [1.2, 1.7, 2, 2.5, 2.9, 3.4, 2.9, 2.5, 2, 1.7, 1.2];
  tall.forEach((h, i) => {
    const u = (i - 5) * 1.12,
      p = F.P(u, 0, 0.18);
    figure(out, [p[0], 16 + (i === 5 ? 0.5 : 0), p[2]], Math.min(h, (Y - 1 - 16) * (1 - Math.abs(u) / w) - 0.15), L, TRIM);
  });
  if (L === 3) {
    for (let i = 0; i < 25; i++) {
      const u = -half + (2 * half * i) / 24;
      fbox(out, 'trim', F, u - 0.12, u + 0.12, 14.95, 15.3, 0, 0.55, TRIM, { bottom: true });
    }
    // CONCERT-GEBOUW in gilded letters: strokes by letter.
    const letters = 'CONCERT-GEBOUW',
      s = 0.62,
      x0 = (-letters.length * s) / 2;
    [...letters].forEach((ch, i) => {
      const a = x0 + i * s + 0.09,
        b = a + 0.4,
        [y, Q] = [14, 14.62],
        bar = (p, q, r, t) => flat(out, 'iron', F, p, q, r, t, 0.1, GOLD),
        v = (p) => bar(p, p + 0.09, y, Q),
        h = (r, p = a, q = b) => bar(p, q, r - 0.045, r + 0.045);
      if (ch === '-') return h((y + Q) / 2);
      if (ch !== 'T') v(a);
      if ('ONUWB'.includes(ch)) v(b - 0.09);
      if ('COERTGB'.includes(ch)) h(Q - 0.045);
      if ('COEGBUW'.includes(ch)) h(y + 0.045);
      if ('ERB'.includes(ch)) h((y + Q) / 2);
      if (ch === 'T' || ch === 'W') v((a + b) / 2 - 0.045);
      if (ch === 'R') beam(out, 'iron', F.P(a + 0.15, 14.3, 0.1), F.P(b, y, 0.1), 0.08, 0.04, GOLD);
      if (ch === 'N') beam(out, 'iron', F.P(a, Q, 0.1), F.P(b, y, 0.1), 0.08, 0.04, GOLD);
      if (ch === 'G') bar(b - 0.09, b, y, 14.3);
    });
  }
}

/** The great hall rising through the middle: brick gables, cream clerestory, zinc roof, lyre. */
function hall(out, L) {
  const { x0, x1, z0, z1, eave, ridge, mid } = HALL,
    F = facade([mid, z0], [-1, 0]),
    w = 15.4,
    over = L > 0 ? 1.1 : 0,
    k = (ridge - eave) / w;
  abox(out, 'brick', [x0, 13, z0], [x1, eave, z1], BRICK, { bottom: false });
  for (const [G, d] of [[F, 0], [facade([mid, z1], [1, 0]), 0]]) fan(out, 'brick', [G.P(-14, eave, d), G.P(14, eave, d), G.P(14, eave + (w - 14) * k - 0.3, d), G.P(0, ridge - 0.3, d), G.P(-14, eave + (w - 14) * k - 0.3, d)], BRICK);
  for (const s of [-1, 1]) {
    const q = [[mid + s * w, eave, z0 - over], [mid, ridge, z0 - over], [mid, ridge, z1 + over], [mid + s * w, eave, z1 + over]];
    quad4(out, 'metal', ...(s > 0 ? q : q.reverse()), ZINC);
    const S = s > 0 ? east(x1) : west(x0),
      [a, b] = s > 0 ? [-z1, -z0] : [z0, z1];
    if (L > 0) {
      flat(out, 'trim', S, a, b, 14.6, eave - 0.1, 0.12, TRIM);
      for (const f of [[z0, over], [z1, -over]]) {
        // Broad cream verges along both gables.
        const [zz, o] = f,
          e = zz - o;
        const v = [[mid + s * w, eave - 0.75, e], [mid + s * w, eave + 0.1, e], [mid, ridge + 0.1, e], [mid, ridge - 0.75, e]];
        quad4(out, 'trim', ...(s > 0 === o > 0 ? v.reverse() : v), TRIM);
        const u = [[mid + s * w, eave - 0.75, e], [mid, ridge - 0.75, e], [mid, ridge - 0.75, zz], [mid + s * w, eave - 0.75, zz]];
        quad4(out, 'trim', ...(s > 0 === o > 0 ? u.reverse() : u), TRIM);
      }
      fbox(out, 'trim', S, a, b, eave - 0.45, eave, 0, 1.25, TRIM, { bottom: true });
    }
    if (L > 1) for (let i = 0; i < 10; i++) flat(out, 'trim', S, a + 1.1 + i * 4.55, a + 3.9 + i * 4.55, 15.3, 16.9, 0.18, RELIEF);
    if (L === 3) for (let i = 1; i < 40; i++) {
      // Standing seams of the zinc roof.
      const zz = z0 + ((z1 - z0) * i) / 40;
      beam(out, 'metal', [mid + s * w, eave + 0.04, zz], [mid, ridge + 0.04, zz], 0.07, 0.07, ZINC);
    }
    // Ventilators riding on the slopes.
    if (L > 0) for (const zz of s < 0 ? [-6, 12] : [12]) {
      const x = mid + s * 6.4;
      abox(out, 'trim', [x - 1, 20.5, zz - 1.4], [x + 1, 23.6, zz + 1.4], TRIM);
      abox(out, 'metal', [x - 1.3, 23.6, zz - 1.7], [x + 1.3, 23.9, zz + 1.7], ZINC);
      if (L > 1) for (const q of [-0.65, 0.65]) flat(out, 'door', facade([x + s, zz], [0, -s]), q - 0.4, q + 0.4, 22, 23.2, 0.06, IRON);
    }
  }
  if (L > 1) beam(out, 'metal', [mid, ridge + 0.1, z0 - over], [mid, ridge + 0.1, z1 + over], 0.4, 0.2, ZINC);
  // The lyre.
  const zz = z0 - 0.4;
  abox(out, 'metal', [mid - 0.75, ridge - 0.5, zz - 0.6], [mid + 0.75, ridge + 0.55, zz + 0.6], ZINC);
  if (L === 0) return abox(out, 'iron', [mid - 0.9, ridge + 0.5, zz - 0.2], [mid + 0.9, ridge + 3.4, zz + 0.2], GOLD);
  const y = ridge + 0.55,
    d = 0.34;
  abox(out, 'iron', [mid - 0.55, y, zz - 0.3], [mid + 0.55, y + 0.4, zz + 0.3], GOLD);
  const path = [[0.2, 0.35], [0.95, 0.85], [1.15, 1.5], [0.8, 2.1], [0.95, 2.7], [1.3, 2.95]].slice(L === 1 ? 0 : 0);
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < path.length; i++) beam(out, 'iron', [mid + s * path[i][0], y + path[i][1], zz], [mid + s * path[i + 1][0], y + path[i + 1][1], zz], d, d, GOLD);
    if (L > 1) bud(out, 'iron', [mid + s * 1.1, y + 3, zz], 0.3, 0.34, GOLD);
  }
  beam(out, 'iron', [mid - 1, y + 2.35, zz], [mid + 1, y + 2.35, zz], 0.2, 0.2, GOLD);
  if (L > 1) for (const s of [-0.3, 0, 0.3]) beam(out, 'iron', [mid + s, y + 0.7, zz], [mid + s, y + 3.1, zz], 0.08, 0.08, GOLD);
  if (L > 1) bud(out, 'iron', [mid, y + 3.2, zz], 0.4, 0.5, GOLD);
}

/** Northwest side: two loggia bays and five windows between them. */
function loggia(out, z0, z1, L) {
  const X = BLOCK.x0,
    F = west(X - 2.3),
    m = (z0 + z1) / 2;
  abox(out, 'stone', [X - 2.3, -1.2, z0], [X + 0.1, 10.2, z1], STONE, { bottom: false });
  if (L < 1) return;
  if (L > 1) for (let y = 0.9; y < 4.1; y += 0.62) flat(out, 'trim', F, z0, z1, y, y + 0.09, 0.05, CAP);
  win(out, F, m, 0.2, 2.6, 3.6, L, { round: true, fw: 0.35, pane: 'door', glass: DOOR, steps: pick(L, 1, 2, 4, 7), lights: 2 });
  fbox(out, 'trim', F, z0 - 0.1, z1 + 0.1, 4.3, 5.2, 0, 0.3, TRIM, { bottom: true });
  fbox(out, 'trim', F, z0 - 0.1, z1 + 0.1, 9.5, 10.2, 0, 0.45, TRIM, { bottom: true });
  for (let i = 0; i < 4; i++) {
    const w = (z1 - z0 - 1) / 4;
    sash(out, F, z0 + 0.5 + (i + 0.5) * w, 5.9, w - 0.55, 3.1, L, { split: 0.7, lights: 1, sill: false });
  }
  for (const [G, u] of [[north(z0), -(X - 1.15)], [south(z1), X - 1.15]]) {
    fbox(out, 'trim', G, u - 1.15, u + 1.15, 9.5, 10.2, 0, 0.45, TRIM, { bottom: true });
    fbox(out, 'trim', G, u - 1.15, u + 1.15, 4.3, 5.2, 0, 0.3, TRIM, { bottom: true });
    sash(out, G, u, 5.9, 1.2, 3.1, L, { split: 0.7, lights: 1, sill: false });
    rail(out, G, u - 1.15, u + 1.15, 10.2, 0.9, 0.05, L, { piers: 9 });
  }
  rail(out, F, z0, z1, 10.2, 0.9, 0.05, L);
}

function sides(out, L) {
  const { x0, x1, z0, z1 } = BLOCK;
  abox(out, 'brick', [x0, -1.2, z0], [x1, EAVE, z1], BRICK, { bottom: false });
  const N = north(z0),
    W = west(x0),
    E = east(x1),
    S = south(z1);
  for (const [a, b, m] of [[-16.5, -10.6, -13.35], [6.7, 16.5, 11.9]]) {
    dress(out, N, m < 0 ? -20.3 : a, m < 0 ? -10.6 : b, L, { q: [false, false] });
  }
  for (const u of [-14.9, 11.1]) bay(out, N, u, L, { hood: 'arc', low: 'one' });
  dress(out, W, -22.5, 14.9, L, { q: [false, false] });
  for (let i = 0; i < 5; i++) bay(out, W, -12.9 + i * 4.35, L, { hood: i % 2 ? 'point' : 'arc', low: 'one' });
  loggia(out, -23.5, -15.4, L);
  loggia(out, 6.9, 15, L);
  dress(out, E, -15, 22.5, L, { q: [false, false] });
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-16.4, -13.3] : [17.7, 20.6];
    dress(out, S, a, b, L, { q: [false, false] });
  }
  if (L > 0) {
    rail(out, N, 6.7, 16.5, EAVE, 0.95, 0.35, L);
    rail(out, N, -20.3, -10.6, EAVE, 0.95, 0.35, L);
    rail(out, W, -22.5, 14.9, EAVE, 0.95, 0.35, L);
    rail(out, E, -15, 22.5, EAVE, 0.95, 0.35, L);
  }
  abox(out, 'metal', [x0 + 0.4, EAVE - 0.4, z0 + 0.4], [x1 - 0.4, EAVE + 0.15, z1 - 0.2], ZINC, { bottom: false });
}

const RING = [[17.7, 33.9], [15.5, 39.4], [11.6, 44.3], [4.9, 46.6], [-1.3, 46.7], [-7.8, 44.1], [-12.1, 39.8], [-13.3, 33.9]];
const OVAL = [[12.8, 33.8], [11.8, 37.2], [9, 40.8], [4.8, 42.3], [-0.7, 42.6], [-5.6, 40.6], [-8, 37.4], [-8.8, 33.9], [-7.7, 30.4], [-5.3, 27.3], [-1.3, 25.4], [4.8, 25.4], [8.8, 27.1], [12, 30.4]];

/** The small hall: a round-backed foyer, the oval hall above it, slate mansard and cupola. */
function small(out, L) {
  const cx = 2,
    cz = 34;
  abox(out, 'brick', [-13.3, -1.2, 22], [17.7, 13.6, 33.9], BRICK, { bottom: false });
  abox(out, 'metal', [-13.5, 13.5, 22], [17.9, 14, 34], ZINC);
  const back = [...RING, [-13.3, 30], [17.7, 30]].reverse();
  extrude(out, 'brick', back, -1.2, 10.6, BRICK, { topSlot: 'metal', topColor: ZINC });
  for (let i = 0; i + 1 < RING.length; i++) {
    const F = wallFace(RING[i + 1], RING[i]);
    if (L > 0) {
      flat(out, 'stone', F, 0, F.length, -0.4, 0.75, 0.12, STONE);
      if (L > 1) bands(out, F, 0, F.length, [2.5, 6.5, 8.3], L, 0.42);
      fbox(out, 'trim', F, 0, F.length, 4.3, 5.1, -0.05, 0.25, TRIM, { bottom: true });
      fbox(out, 'trim', F, 0, F.length, 9.8, 10.7, -0.05, 0.5, TRIM, { bottom: true });
      sash(out, F, F.length / 2, 5.7, 1.6, 3.2, L, { hood: 'flat' });
      sash(out, F, F.length / 2, 1.1, 1.6, 2.2, L, { sill: false, split: 0 });
    }
    // Lean-to over the ring, up to the oval wall.
    const a = OVAL[i],
      b = OVAL[i + 1];
    const [p, q] = [RING[i], RING[i + 1]];
    tri(out, 'metal', [p[0], 10.7, p[1]], [q[0], 10.7, q[1]], [b[0], 13, b[1]], ZINC);
    tri(out, 'metal', [p[0], 10.7, p[1]], [b[0], 13, b[1]], [a[0], 13, a[1]], ZINC);
  }
  if (L > 0) {
    const W = west(-13.3);
    dress(out, W, 23, 33.8, L, { q: [false, false] });
    for (const z of [25.6, 30.4]) bay(out, W, z, L, { hood: 'flat', low: 'one' });
  }
  const scale = (k, y) => OVAL.map(([x, z]) => [cx + (x - cx) * k, y, cz + (z - cz) * k]);
  extrude(out, 'stone', OVAL.slice().reverse(), 9, 17.4, TRIM, { top: false });
  const rings = [scale(L > 0 ? 1.06 : 1, 17.4), scale(0.82, 21.4), scale(0.2, 23.4)];
  const slots = [['slate', SLATE], ['metal', ZINC]];
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < OVAL.length; i++) {
      const n = (i + 1) % OVAL.length;
      tri(out, slots[j][0], rings[j][i], rings[j][n], rings[j + 1][n], slots[j][1]);
      tri(out, slots[j][0], rings[j][i], rings[j + 1][n], rings[j + 1][i], slots[j][1]);
    }
  fan(out, 'metal', rings[2], ZINC);
  if (L < 1) return;
  for (let i = 0; i < OVAL.length; i++) {
    const F = wallFace(OVAL[(i + 1) % OVAL.length], OVAL[i]);
    fbox(out, 'trim', F, -0.1, F.length + 0.1, 16.8, 17.45, -0.05, 0.5, TRIM, { bottom: true });
    if (L > 1) win(out, F, F.length / 2, 13.9, 1.5, 2.4, L, { round: true, fw: 0.22, steps: 3 });
  }
  if (L < 2) return;
  lathe(out, 'trim', [cx, cz], [[23, 1.3, 1.3], [24.6, 1.2, 1.2], [24.8, 1.5, 1.5], [25.6, 0.6, 0.6], [26.6, 0.12, 0.12]], L === 3 ? 12 : 8, TRIM);
  beam(out, 'iron', [cx, 26.4, cz], [cx, 28.4, cz], 0.12, 0.12, GOLD);
  bud(out, 'iron', [cx, 27.4, cz], 0.35, 0.35, GOLD);
}

/** Glass foyer of 1988: a glazed ground floor behind round columns, a glass gallery, copper eaves. */
function foyer(out, L) {
  const plan = [[28.1, -26.9], [31.5, -26.9], [31.7, 21.1], [37.1, 31.4], [42.9, 42.5], [28.2, 49.6], [28.1, 43.1], [28.1, 22]];
  const grow = [[28.1, -27.4], [32.6, -27.4], [32.8, 20.9], [38, 31], [44.6, 42.8], [28.2, 50.4], [28.1, 43.1], [28.1, 22]];
  const inner = [[28.1, -26], [30.4, -26], [30.6, 21.6], [35.9, 32], [40.8, 41.9], [28.2, 48], [28.1, 43.1], [28.1, 22]];
  const wide = (ring) => ring.slice().reverse();
  extrude(out, 'glass', wide(inner), -1.2, 4.6, FOYER, { top: false });
  extrude(out, 'glass', wide(plan), 4.6, 8.1, FOYER, { top: false });
  if (L === 0) extrude(out, 'metal', wide(grow), 8, 8.9, COPPER);
  else {
    extrude(out, 'metal', wide(grow), 4.2, 4.95, COPPER, { bottom: true });
    extrude(out, 'metal', wide(grow), 8, 8.75, COPPER, { bottom: true });
  }
  // Glazed slope from the eaves up to the old wall.
  quad4(out, 'glass', [32.2, 8.8, 20.9], [32, 8.8, -22.6], [28.2, 11.2, -22.6], [28.2, 11.2, 20.9], FOYER);
  tri(out, 'glass', [28.2, 8.8, -22.6], [28.2, 11.2, -22.6], [32, 8.8, -22.6], FOYER);
  tri(out, 'glass', [28.2, 8.8, 20.9], [32.2, 8.8, 20.9], [28.2, 11.2, 20.9], FOYER);
  // Grey plant and stage block behind the hall.
  abox(out, 'metal', [17.7, -1.2, 22.4], [28.2, 14.2, 34], STEEL, { bottom: false });
  abox(out, 'metal', [17.1, -1.2, 33.9], [28.1, 9.2, 43], STEEL, { bottom: false });
  if (L < 2) return;
  for (let i = 1; i < 6; i++) {
    const F = wallFace(plan[i], plan[i - 1]);
    if (i === 6) continue;
    const n = Math.max(2, Math.round(F.length / (L === 3 ? 1.55 : 3.1)));
    for (let k = 0; k <= n; k++) {
      const u = (F.length * k) / n;
      if (L === 3) fbox(out, 'iron', F, u - 0.05, u + 0.05, 4.95, 8, 0, 0.12, IRON);
      else flat(out, 'iron', F, u - 0.07, u + 0.07, 4.95, 8, 0.08, IRON);
    }
    if (L === 3) fbox(out, 'iron', F, 0, F.length, 6.1, 6.2, 0, 0.12, IRON, { bottom: true });
    const G = wallFace(inner[i], inner[i - 1]),
      m = Math.max(1, Math.round(G.length / 3.1));
    for (let k = 0; k <= m; k++) flat(out, 'iron', G, Math.min(Math.max((G.length * k) / m, 0.06), G.length - 0.06) - 0.06, Math.min(Math.max((G.length * k) / m, 0.06), G.length - 0.06) + 0.06, 0, 4.2, 0.08, IRON);
    flat(out, 'iron', G, 0, G.length, 2.5, 2.62, 0.09, IRON);
  }
  for (const p of [[31.2, -20], [31.2, -12], [31.3, -4], [31.3, 4], [31.4, 12], [31.5, 20], [36.3, 31.4], [41.4, 42], [35, 45.2]]) lathe(out, 'iron', p, [[-1.2, 0.4, 0.4], [4.3, 0.4, 0.4]], L === 3 ? 10 : 6, STEEL, { capTop: false });
  if (L === 3) {
    for (let i = 0; i <= 28; i++) {
      const z = -22.6 + (43.5 * i) / 28;
      beam(out, 'iron', [32.1, 8.84, z], [28.2, 11.24, z], 0.08, 0.08, IRON);
    }
    for (let y = 10; y < 14; y += 0.5) for (const F of [east(28.2)]) flat(out, 'iron', F, -33.8, -23.2, y, y + 0.12, 0.05, IRON);
  }
}

function model(out, L) {
  sides(out, L);
  const N = north(-30.65),
    S = south(23),
    W = west(-24.62),
    E = east(28.42);
  pavilion(out, PAVILIONS[0], [N, W], L);
  pavilion(out, PAVILIONS[1], L > 1 ? [N, E] : [N, E], L);
  pavilion(out, PAVILIONS[2], [S, W], L);
  pavilion(out, PAVILIONS[3], [E], L);
  portico(out, L);
  hall(out, L);
  small(out, L);
  foyer(out, L);
}

const draw = (L) => (out) => model(out, L);
export const raw = { skyline: draw(0), district: draw(1), street: draw(2), closeup: draw(3) };
const over = [...new Set(OVER)];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
