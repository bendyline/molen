/**
 * Church of Our Lady (Onze-Lieve-Vrouwekerk), Bruges: the brick church of the 13th to 15th centuries
 * whose tower of 115.6 m stands on the north side of the nave. The tower rises in stepped corner
 * buttresses to a gallery with four red pinnacles and an octagonal brick spire; the grey stone west front
 * has two round turrets; the nave ends in a five-sided choir with flying buttresses over the lead roofs
 * of the ambulatory, between a gabled north aisle and a long gabled range on the south.
 *
 * Frame (footprint.json): +X runs along the church to the choir (east-northeast), +Z to the south side.
 * The plan is the mapped footprint; heights were found by fitting a camera to a licensed drone photograph
 * against the mapped plan and the tower's height (see reference-observations.json). One recipe draws four
 * levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.8 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.62 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const OVER = ['trim', 'glass', 'door', 'iron'];

const BRICK = rgb('b8a894'),
  BRICK_DIM = rgb('a49583'),
  RED = rgb('977062'),
  STONE = rgb('aeaaa0'),
  TRIM = rgb('cbc4b4'),
  CAP = rgb('a9a596'),
  SLATE = rgb('777d81'),
  LEAD = rgb('67717a'),
  GLASS = rgb('4b5356'),
  PALE = rgb('c9c6bb'),
  DOOR = rgb('6b4336'),
  SHUTTER = rgb('97503f'),
  IRON = rgb('4d5052');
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

const MID = 0.3; // axis of nave and choir
const NAVE = { x0: -33.2, x1: 22.4, half: 6, eave: 21.5, ridge: 30 };
const TOWER = { c: [-1.9, -22.9], half: 6.4, top: 70.6 };
const APSE = [[22.4, MID + 6], [24.9, MID + 6], [28.4, MID + 2.5], [28.4, MID - 2.5], [24.9, MID - 6], [22.4, MID - 6]];
const RING = [[22.4, 19.4], [28.6, 18.6], [33.4, 14], [37.2, 9.8], [40.4, 4.2], [40.4, -3.6], [36.8, -9.7], [31, -12.2], [27.6, -14.4], [24.2, -18.4], [22.4, -18.4]];

/** A gabled range along x: walls, slate roof and brick gables at the free ends. */
function range(out, x0, x1, z0, z1, eave, ridge, L, { mid = (z0 + z1) / 2, wall = 'brick', color = BRICK, ends = [true, true], over = 0.35 } = {}) {
  abox(out, wall, [x0, -1.4, z0], [x1, eave, z1], color, { bottom: false });
  const o = L > 0 ? over : 0,
    a = [ends[0] ? x0 - 0 : x0, ends[1] ? x1 : x1];
  for (const [z, s] of [[z0, -1], [z1, 1]]) {
    const k = ((ridge - eave) * o) / Math.abs(z - mid),
      q = [[a[0], eave - k, z + s * o], [a[1], eave - k, z + s * o], [a[1], ridge, mid], [a[0], ridge, mid]];
    quad4(out, 'slate', ...(s > 0 ? q : q.reverse()), SLATE);
  }
  if (ends[0]) tri(out, 'brick', [x0, eave, z0], [x0, eave, z1], [x0, ridge, mid], BRICK);
  if (ends[1]) tri(out, 'brick', [x1, eave, z1], [x1, eave, z0], [x1, ridge, mid], BRICK);
  if (L < 2) return;
  for (const [e, x, s] of [[ends[0], x0, -1], [ends[1], x1, 1]]) {
    if (!e) continue;
    // Coped gable with a cross-flower.
    for (const z of [z0 - 0.3, z1 + 0.3]) beam(out, 'trim', [x - s * 0.1, eave - 0.1, z], [x - s * 0.1, ridge + 0.2, mid], 0.55, 0.45, CAP);
    finial(out, 'trim', [x - s * 0.1, ridge + 0.3, mid], 1.4, [0, 1], L, CAP);
  }
}

/** Slate hatch with a shuttered front on a roof slope. */
function hatch(out, F, u, y, d, L, w = 1.1, h = 1.5) {
  if (L < 2) return;
  const G = facade(...shift(F, d));
  slab(out, 'slate', G, [[u - w / 2, y], [u + w / 2, y], [u + w / 2, y + h], [u, y + h + w * 0.7], [u - w / 2, y + h]], -2.2, 0, SLATE, { back: false });
  flat(out, 'door', G, u - w / 2 + 0.15, u + w / 2 - 0.15, y + 0.2, y + h, 0.05, SHUTTER);
}

function tower(out, L) {
  const { c, half: h, top } = TOWER,
    faces = [facade([c[0], c[1] - h], [-1, 0]), facade([c[0] + h, c[1]], [0, -1]), facade([c[0], c[1] + h], [1, 0]), facade([c[0] - h, c[1]], [0, 1])];
  abox(out, 'brick', [c[0] - h, -1.4, c[1] - h], [c[0] + h, top, c[1] + h], BRICK, { bottom: false });
  const deep = [2, 3.2, 2.6, 3.1]; // north, east, south, west: what the footprint shows
  faces.forEach((F, f) => {
    const d = deep[f];
    for (const s of [-1, 1]) {
      const u = s * (h - 1.35),
        st = [[28, d], [37, d * 0.84], [47.8, d * 0.66], [57, d * 0.48], [64.5, d * 0.28]];
      buttress(out, F, u, 2.7, L === 0 ? [[46, d * 0.75]] : L === 1 ? st.filter((_, i) => i % 2 === 0) : st, L === 1 ? 2 : L, { slot: 'brick', color: BRICK, cap: CAP, y0: -1.4, back: L === 0 ? 0 : -0.3 });
      if (L === 3) st.forEach(([t, dd], i) => {
        const y = i ? st[i - 1][0] + 1.8 : 13,
          H = facade(...shift(F, dd));
        win(out, H, u, y, 1.3, t - y - 1.2, 2, { pane: 'brick', glass: BRICK_DIM, frame: BRICK, slot: 'brick', fw: 0.14, fd: 0.1, steps: 3 });
        fbox(out, 'trim', F, u - 1.4, u + 1.4, t - 0.25, t, dd - 0.2, dd + 0.14, CAP, { bottom: true });
      });
    }
    if (L === 0) return;
    // Three tall blind bays with the bell openings, set above the first ledge.
    for (const u of [-2.25, 0, 2.25]) {
      win(out, F, u, 29.5, 1.55, 37.3, Math.min(L, 2), { pane: 'brick', glass: BRICK_DIM, frame: BRICK, slot: 'brick', fw: 0.3, fd: 0.22, round: true, steps: 4 });
      if (f !== 0 || u === 0) win(out, F, u, 57, 1.05, 5.8, L, { fw: 0.12, fd: 0.28, base: 0.06, pane: 'glass', frame: BRICK, slot: 'brick', steps: 3 });
      if (L === 3 && (f !== 0 || u === 0)) for (let y = 57.4; y < 61.6; y += 0.62) fbox(out, 'iron', F, u - 0.5, u + 0.5, y, y + 0.14, 0.1, 0.24, IRON, { bottom: true });
      if (L > 1) oculus(out, F, u, 64.8, 0.5, 2, { base: 0.06, fw: 0.14, fd: 0.2, frame: BRICK, slot: 'brick' });
      if (L > 1) for (const [y, w, t] of [[33, 0.6, 1.6], [40.5, 0.5, 0.9], [44.5, 0.6, 1.5], [50.5, 0.5, 0.9]]) if (u === 0 || t < 1) flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + t, L === 3 ? 0.12 : 0.18, GLASS);
      if (L > 1) win(out, F, u, 67.6, 0.8, 1.9, 2, { pane: u ? 'brick' : 'door', glass: u ? BRICK_DIM : SHUTTER, frame: BRICK, slot: 'brick', fw: 0.15, fd: 0.1, round: true, steps: 3 });
    }
    if (L > 1) for (const y of [28, 47.8]) fbox(out, 'trim', F, -3.7, 3.7, y - 0.3, y, -0.05, 0.4, CAP, { bottom: true });
    win(out, F, 0, 12.5, 3, 11, L, { lights: 3, pane: 'brick', glass: BRICK_DIM, frame: TRIM });
    // Openwork parapet.
    fbox(out, 'trim', F, -h - 0.3, h + 0.3, top - 0.3, top + 0.1, -0.4, 0.3, TRIM, { bottom: true });
    if (L < 3) return fbox(out, 'trim', F, -h, h, top + 0.1, top + 1.6, -0.35, 0, TRIM);
    fbox(out, 'trim', F, -h, h, top + 1.35, top + 1.6, -0.35, 0.02, TRIM, { bottom: true });
    for (let i = 0; i < 9; i++) {
      const u = -5 + (10 * i) / 8;
      fbox(out, 'trim', F, u - 0.1, u + 0.1, top + 0.1, top + 1.35, -0.3, -0.05, TRIM);
      if (i < 8) {
        beam(out, 'trim', F.P(u + 0.1, top + 0.15, -0.18), F.P(u + 1.15, top + 1.35, -0.18), 0.12, 0.12, TRIM);
        beam(out, 'trim', F.P(u + 0.1, top + 1.35, -0.18), F.P(u + 1.15, top + 0.15, -0.18), 0.12, 0.12, TRIM);
      }
    }
  });
  // Corner pinnacles in red brick with crocketed stone tops.
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const p = [c[0] + sx * 5.35, c[1] + sz * 5.35],
      n = pick(L, 4, 4, 6, 8);
    lathe(out, 'brick', p, [[top - 0.2, 1.1, 1.1], [77.4, 1, 1]], n, RED, { capTop: false, rotation: Math.PI / n });
    lathe(out, 'trim', p, [[77.4, 1.2, 1.2], [77.9, 0.95, 0.95], [83.6, 0.12, 0.12]], n, CAP, { rotation: Math.PI / n });
    if (L < 2) continue;
    bud(out, 'trim', [p[0], 83.8, p[1]], 0.42, 0.5, CAP);
    if (L === 3) for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) {
      const t = (i + 0.6) / 5.4,
        r = 0.95 * (1 - t) + 0.16,
        a = Math.PI / 8 + (k * Math.PI) / 2;
      bud(out, 'trim', [p[0] + r * Math.cos(a), 77.9 + 5.6 * t, p[1] + r * Math.sin(a)], 0.17, 0.2, CAP);
    }
  }
  // Octagonal spire: brick below its crown, stone above.
  const R = (s) => s / Math.cos(Math.PI / 8),
    turn = { rotation: Math.PI / 8 },
    n = 8;
  lathe(out, 'brick', c, [[top - 0.5, R(4.75), R(4.75)], [95.4, R(2.35), R(2.35)]], n, RED, { ...turn, capTop: false });
  lathe(out, 'trim', c, [[95.4, R(2.75), R(2.75)], [98.4, R(2.75), R(2.75)]], n, CAP, { ...turn, capBottom: true });
  lathe(out, 'trim', c, [[97, R(1.9), R(1.9)], [110, R(0.34), R(0.34)]], n, CAP, turn);
  beam(out, 'iron', [c[0], 109, c[1]], [c[0], 115.6, c[1]], pick(L, 0.5, 0.35, 0.22, 0.18), pick(L, 0.5, 0.35, 0.22, 0.18), IRON);
  if (L < 1) return;
  lathe(out, 'trim', c, [[109.4, 0.45, 0.45], [110, 1, 1], [110.7, 1, 1], [111.4, 0.3, 0.3]], n, CAP, { ...turn, capBottom: true });
  if (L < 2) return;
  beam(out, 'iron', [c[0] - 1.1, 113.7, c[1]], [c[0] + 1.1, 113.7, c[1]], 0.18, 0.18, IRON);
  beam(out, 'iron', [c[0], 113.7, c[1] - 1.1], [c[0], 113.7, c[1] + 1.1], 0.18, 0.18, IRON);
  const at = (y) => (y < 96 ? 4.75 - ((y - 70.1) / 25.3) * 2.4 : 1.9 - ((y - 97) / 13) * 1.56);
  for (const y of L === 3 ? [74, 77.5, 81, 84.5, 88, 91.5, 100.5, 103, 105.5] : [77.5, 84.5, 91.5]) {
    const r = R(at(y)) + 0.07,
      q = R(at(y + 0.35)) + 0.07;
    lathe(out, 'trim', c, [[y, r, r], [y + 0.35, q, q]], n, TRIM, { ...turn, capTop: false });
  }
  for (let k = 0; k < 8; k++) {
    const a = Math.PI / 8 + (k * Math.PI) / 4,
      dir = [Math.cos(a), Math.sin(a)];
    if (L === 3) {
      for (let y = 73; y < 95; y += 1.75) bud(out, 'trim', [c[0] + dir[0] * (R(at(y)) + 0.12), y, c[1] + dir[1] * (R(at(y)) + 0.12)], 0.24, 0.26, TRIM);
      for (let y = 99.4; y < 109.5; y += 1.6) bud(out, 'trim', [c[0] + dir[0] * (R(at(y)) + 0.1), y, c[1] + dir[1] * (R(at(y)) + 0.1)], 0.2, 0.24, TRIM);
      beam(out, 'trim', [c[0] + dir[0] * R(2.75), 95, c[1] + dir[1] * R(2.75)], [c[0] + dir[0] * R(2.75), 99.8, c[1] + dir[1] * R(2.75)], 0.32, 0.32, CAP);
    }
    // Lucarnes low on four sides of the spire.
    if (k % 2 === 0) {
      const b = (k * Math.PI) / 4,
        F = facade([c[0] + Math.cos(b) * (at(80.4) + 0.1), c[1] + Math.sin(b) * (at(80.4) + 0.1)], [Math.sin(b), -Math.cos(b)]);
      fan(out, 'trim', [F.P(0, 77.8, 0.35), F.P(0.75, 79.3, 0.22), F.P(0, 80.9, 0.12), F.P(-0.75, 79.3, 0.22)], TRIM);
      fan(out, 'glass', [F.P(0, 78.4, 0.4), F.P(0.42, 79.3, 0.32), F.P(0, 80.3, 0.24), F.P(-0.42, 79.3, 0.32)], GLASS);
    }
  }
}

/** Clerestory, roof, west front and turrets of the nave, and the five-sided choir. */
function nave(out, L) {
  const { x0, x1, half, eave, ridge } = NAVE,
    S = south(MID + half),
    N = north(MID - half);
  abox(out, 'brick', [x0, -1.4, MID - half], [x1, eave, MID + half], BRICK, { bottom: false });
  extrude(out, 'brick', APSE.slice().reverse(), -1.4, eave, BRICK);
  const apex = [22.4, ridge, MID],
    o = L > 0 ? 0.55 : 0,
    lo = eave - 0.4 * (o ? 1 : 0);
  for (const s of [-1, 1]) {
    const q = [[x0, lo, MID + s * (half + o)], [x1, lo, MID + s * (half + o)], apex, [x0, ridge, MID]];
    quad4(out, 'slate', ...(s > 0 ? q : q.reverse()), SLATE);
  }
  const k = 1 + o / half,
    g = APSE.map(([x, z]) => [22.4 + (x - 22.4) * k, lo, MID + (z - MID) * k]);
  for (let i = 0; i + 1 < g.length; i++) tri(out, 'slate', g[i], g[i + 1], apex, SLATE);
  if (L > 0) for (const F of [S, N]) {
    const a = F === S ? x0 : -x1,
      b = F === S ? x1 : -x0;
    fbox(out, 'trim', F, a, b, eave - 0.75, eave - 0.1, -0.05, 0.4, TRIM, { bottom: true });
    if (L === 3) for (let u = a + 0.5; u < b - 0.4; u += 0.95) win(out, F, u + 0.3, eave - 1.55, 0.5, 0.75, 1, { round: true, pane: 'brick', glass: BRICK_DIM, steps: 2 });
  }
  // Ten bays of clerestory windows, a flying buttress between each two.
  const bay = (x1 - x0 - 0.6) / 10;
  for (let i = 0; i < 10; i++) {
    const x = x0 + 0.6 + (i + 0.5) * bay;
    for (const [F, u] of [[S, x], [N, -x]]) {
      if (F === N && x > -9 && x < 6) continue; // the tower stands here
      if (L > 0) win(out, F, u, 14.8, 2.4, 5.2, L, { lights: 2, frame: BRICK, slot: 'brick' });
    }
  }
  for (let i = 1; i <= 10; i++) {
    const x = x0 + 0.6 + i * bay;
    flyer(out, [x, MID + half], [0, 1], 6.6, L);
    if (x < -9 || x > 10) flyer(out, [x, MID - half], [0, -1], 6.4, L);
  }
  for (let i = 1; i + 1 < APSE.length; i++) {
    const [x, z] = APSE[i],
      a = [x - 22.4, z - MID],
      r = Math.hypot(...a),
      dir = [a[0] / r, a[1] / r];
    flyer(out, [x, z], dir, 11.6, L, { pier: 15.6 });
  }
  for (let i = 0; i + 1 < APSE.length; i++) {
    const F = wallFace(APSE[i], APSE[i + 1]);
    if (L > 0) fbox(out, 'trim', F, -0.1, F.length + 0.1, eave - 0.75, eave - 0.1, -0.05, 0.4, TRIM, { bottom: true });
    if (L > 0 && F.length > 3) win(out, F, F.length / 2, 14.8, 3, 5.3, L, { lights: 3, frame: TRIM });
    if (L > 1) for (const u of [0.25, F.length - 0.25]) flat(out, 'trim', F, u - 0.25, u + 0.25, 13, eave - 0.8, 0.12, TRIM);
  }
  if (L > 1) beam(out, 'trim', [x0, ridge + 0.1, MID], [22.4, ridge + 0.1, MID], 0.3, 0.22, CAP);
  finial(out, 'iron', [22.4, ridge, MID], 3.2, [0, 1], L, IRON, 0.14);
  hatch(out, S, 6, 25.2, -2.9, L);
  if (L > 1) {
    const F = facade([26.2, MID + 1.6], [0.383, -0.924]);
    slab(out, 'slate', F, [[-0.9, 23.2], [0.9, 23.2], [0.9, 25], [0, 26.3], [-0.9, 25]], -2.6, 0.2, SLATE, { back: false });
    flat(out, 'door', F, -0.6, 0.6, 23.5, 25, 0.25, SHUTTER);
  }
}

/** A flying buttress from a wall point outwards, to a pier with a weathered top. */
function flyer(out, [x, z], dir, reach, L, { pier = 13.6, from = 18 } = {}) {
  if (L === 0) return;
  const F = facade([x, z], [dir[1], -dir[0]]), // normal = dir
    w = 0.42;
  fbox(out, 'brick', F, -0.5, 0.5, 9, pier, reach - 1.1, reach + 0.6, BRICK);
  if (L > 1) slab(out, 'trim', facade([x + dir[0] * (reach - 0.25), z + dir[1] * (reach - 0.25)], dir), [[-1, pier], [1, pier], [0, pier + 1.1]], -0.6, 0.6, CAP);
  const end = pier - 0.3,
    P = (d, y, s) => F.P(s * w, y, d),
    n = pick(L, 1, 1, 3, 6),
    top = (t) => [t * (reach - 0.6), from + (end - from) * t],
    low = (t) => [t * (reach - 0.6), from - 2.6 + (end - from + 1.7) * t + 0.9 * Math.sin(Math.PI * t)];
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n],
      [p, q, r, s] = [low(a), low(b), top(b), top(a)];
    for (const [m, flip] of [[1, false], [-1, true]]) {
      const v = [P(...p, m), P(...q, m), P(...r, m), P(...s, m)];
      quad4(out, 'brick', ...(flip ? v : v.reverse()), BRICK_DIM);
    }
    quad4(out, 'brick', P(...p, 1), P(...p, -1), P(...q, -1), P(...q, 1), BRICK_DIM);
  }
  const [s, r] = [top(0), top(1)];
  quad4(out, 'trim', P(s[0], s[1], -1), P(s[0], s[1], 1), P(r[0], r[1], 1), P(r[0], r[1], -1), CAP);
}

/** The grey stone west front between its turrets. */
function west_(out, L) {
  const X = NAVE.x0,
    F = west(X);
  // Stone skin with the steep gable.
  slab(out, 'stone', F, [[MID - 6, -1.4], [MID + 6, -1.4], [MID + 6, 21.6], [MID, 30.6], [MID - 6, 21.6]], -0.8, 0.9, STONE);
  const G = facade(...shift(F, 0.9));
  if (L > 0) {
    // Twin doorway under one deep arch, arcade, three tall lancets, lancets of the gable.
    win(out, G, MID, 0, 6.2, 9.4, L, { frame: TRIM, fw: 0.7, fd: 0.35, pane: 'stone', glass: STONE });
    for (const s of L > 1 ? [-1, 1] : []) win(out, G, MID + s * 1.5, 0, 2.2, 4.8, L, { base: 0.06, pane: 'door', glass: DOOR, frame: STONE, slot: 'stone', fw: 0.3, fd: 0.2 });
    if (L > 1) for (let i = -4; i <= 4; i++) win(out, G, MID + i * 0.95, 10.8, 0.65, 2.2, 2, { pane: 'stone', glass: rgb('8b8880'), frame: TRIM, fw: 0.12, fd: 0.14, steps: 2 });
    for (const s of [-1, 0, 1]) win(out, G, MID + s * 2.6, 14.2, 1.7, s ? 6.6 : 7.6, L, { frame: TRIM, fw: 0.3 });
    if (L > 1) for (const s of [-1, 0, 1]) win(out, G, MID + s * 1.6, 23, 0.95, s ? 2.2 : 3.6, L, { frame: TRIM, fw: 0.18, pane: 'stone', glass: rgb('8b8880') });
    if (L > 1) for (const y of [10.2, 13.6, 22]) fbox(out, 'trim', G, MID - 4, MID + 4, y, y + 0.25, -0.05, 0.22, TRIM, { bottom: true });
  }
  for (const s of [-1, 1]) {
    if (L > 1) beam(out, 'trim', [X - 0.05, 21.4, MID + s * 6.1], [X - 0.05, 30.8, MID], 1.9, 0.4, CAP);
    const p = [X - 1.5, MID + s * 5.3],
      n = pick(L, 6, 8, 10, 16);
    lathe(out, 'stone', p, [[-1.4, 1.95, 1.95], [9.8, 1.95, 1.95], [10.2, 1.75, 1.75], [22.4, 1.7, 1.7]], n, STONE, { capTop: false });
    lathe(out, 'stone', p, [[22.4, 1.9, 1.9], [27.6, 1.9, 1.9]], n, STONE, { capTop: false, capBottom: true });
    lathe(out, 'trim', p, [[27.6, 2.2, 2.2], [28.1, 1.95, 1.95], [34.2, 0.12, 0.12]], n, CAP, { capBottom: true });
    if (L < 2) continue;
    bud(out, 'trim', [p[0], 34.3, p[1]], 0.35, 0.45, CAP);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8,
        H = facade([p[0] + Math.cos(a) * 1.86, p[1] + Math.sin(a) * 1.86], [Math.sin(a), -Math.cos(a)]);
      win(out, H, 0, 23.3, 0.7, 3.4, 2, { base: 0.02, fw: 0.14, fd: 0.18, frame: TRIM, steps: 2 });
    }
    if (L === 3) for (const y of [10, 16.5, 22.2, 27.4]) lathe(out, 'trim', p, [[y, 2.02, 2.02], [y + 0.25, 2.02, 2.02]], n, TRIM, { capBottom: true });
  }
}

/** Inner aisles beside the nave: low walls at the west, lead roofs bay by bay. */
function aisles(out, L) {
  const { x0, x1 } = NAVE,
    bay = (x1 - x0 - 0.6) / 10;
  for (const s of [-1, 1]) {
    const inner = MID + s * 6,
      outer = MID + s * 12.6,
      [a, b] = [Math.min(inner, outer), Math.max(inner, outer)];
    abox(out, 'brick', [x0, -1.4, a], [x1, 11.6, b], BRICK, { bottom: false });
    for (let i = 0; i < (L > 1 ? 10 : 1); i++) {
      const u = L > 1 ? x0 + 0.6 + i * bay : x0,
        v = L > 1 ? u + bay : x1,
        m = (u + v) / 2;
      if (L < 2) {
        const q = [[u, 11.6, outer], [v, 11.6, outer], [v, 13.6, inner], [u, 13.6, inner]];
        quad4(out, 'metal', ...(s > 0 ? q : q.reverse()), LEAD);
        continue;
      }
      const q = [[u, 11.7, b], [m, 13.5, b], [m, 13.5, a], [u, 11.7, a]],
        r = [[m, 13.5, b], [v, 11.7, b], [v, 11.7, a], [m, 13.5, a]];
      quad4(out, 'metal', ...q, LEAD);
      quad4(out, 'metal', ...r, LEAD);
      tri(out, 'brick', [u, 11.7, b], [v, 11.7, b], [m, 13.5, b], BRICK);
      tri(out, 'brick', [v, 11.7, a], [u, 11.7, a], [m, 13.5, a], BRICK);
    }
    const F = west(x0);
    const mid = (inner + outer) / 2;
    slab(out, 'stone', F, [[a, -1.4], [b, -1.4], [b, s > 0 ? 12.4 : 15.6], [a, s > 0 ? 15.6 : 12.4]], -0.5, 0.25, STONE);
    if (L > 0) win(out, facade(...shift(F, 0.25)), mid + s * 0.9, 4, 2.4, 6.2, L, { lights: 2 });
  }
}

/** Gabled north aisle, its grey stone front on the street. */
function northAisle(out, L) {
  const [x0, x1, z0, z1] = [-39.4, -8.2, -26, -12.6],
    mid = -19.3;
  range(out, x0, x1, z0, z1, 12, 19.6, L, { ends: [true, false], mid });
  const F = west(x0),
    N = north(z0);
  if (L > 0) {
    flat(out, 'stone', F, z0, z1, -1.4, 11.9, 0.14, STONE);
    const G = facade(...shift(F, 0.14));
    win(out, G, mid, 0, 3, 5.6, L, { frame: TRIM, fw: 0.45, pane: 'trim', glass: PALE });
    win(out, G, mid, 7, 2.6, 4, L, { frame: TRIM, pane: 'stone', glass: rgb('8b8880') });
    for (const s of [-1.5, 1.5]) win(out, G, mid + s, 13.6, 0.95, 1.9, L, { round: true, frame: BRICK, slot: 'brick', pane: 'door', glass: SHUTTER });
    if (L > 1) {
      fbox(out, 'trim', G, z0, z1, 11.7, 12, -0.05, 0.25, TRIM, { bottom: true });
      flat(out, 'glass', G, mid + 4.4, mid + 5, 3.4, 4.8, 0.06, GLASS);
    }
    for (const u of [37.1, 30.3, 24.3]) buttress(out, N, u, 1.4, [[6, 1], [10.6, 0.55]], L, { slot: 'brick', color: BRICK, cap: TRIM });
    for (const u of [33.7, 27.3, 21.2]) win(out, N, u, 3, 3.4, 8, L, { lights: 3, frame: TRIM });
    if (L > 1) fbox(out, 'trim', N, 8.2, 39.4, 11.5, 11.85, -0.05, 0.3, TRIM, { bottom: true });
  }
  hatch(out, N, 30, 14.2, -2.6, L);
  // Porch between aisle and tower.
  abox(out, 'stone', [-18.9, -1.4, -28], [-11.3, 9.4, -25.9], STONE);
  if (L > 0) win(out, north(-28), 15.1, 0, 3.6, 6.6, L, { frame: TRIM, fw: 0.5, pane: 'door', glass: DOOR, lights: L > 1 ? 2 : 1 });
}

/** Two-door porch against the foot of the tower. */
function paradise(out, L) {
  abox(out, 'stone', [-7.2, -1.4, -34.3], [3.2, 9.6, -29.2], STONE, { bottom: false });
  if (L < 1) return;
  const F = north(-34.3);
  for (const u of [4.45, -0.45]) {
    win(out, F, u, 0, 3.4, 7.2, L, { frame: TRIM, fw: 0.45, fd: 0.24, pane: 'door', glass: DOOR, lights: 2 });
    if (L > 1) slab(out, 'trim', F, [[u - 2.3, 6.8], [u + 2.3, 6.8], [u, 11.4]], -0.3, 0.05, STONE);
  }
  if (L > 1) for (const u of [7, 2, -3]) pinnacle(out, [-u, -34.3], 0.42, -1.4, 9.4, 12.4, L, { crockets: 3, color: TRIM });
  if (L > 1) rail(out, F, -3.2, 7.2, 9.6, 1, 0.05, L, { color: TRIM, piers: 5 });
}

/** The long south range, its cross gable and the low chapels stepping down to the east. */
function southSide(out, L) {
  range(out, -34.1, 10.8, 12.9, 23.8, 12.1, 19.8, L, { mid: 18.2 });
  const S = south(23.8);
  const X = [-21.2, -34.1];
  // Cross gable at the southwest corner.
  abox(out, 'brick', [X[1], -1.4, 23], [X[0], 12.1, 25.9], BRICK, { bottom: false });
  const g = (X[0] + X[1]) / 2;
  tri(out, 'brick', [X[1], 12.1, 25.9], [X[0], 12.1, 25.9], [g, 17.2, 25.9], BRICK);
  for (const s of [-1, 1]) {
    const x = g + s * 6.45,
      q = [[x, 12.1, 25.95], [x, 12.1, 20], [g, 17.2, 20], [g, 17.2, 25.95]];
    quad4(out, 'slate', ...(s > 0 ? q : q.reverse()), SLATE);
    if (L > 1) beam(out, 'trim', [x, 12, 25.8], [g, 17.4, 25.8], 0.4, 0.5, CAP);
  }
  if (L > 0) {
    const T = south(25.9);
    win(out, T, g, 3, 3.2, 8.4, L, { lights: 3, pane: 'glass', glass: PALE });
    for (const u of [X[1] + 0.6, X[0] - 0.6]) buttress(out, T, u, 1.1, [[9.6, 0.7]], L, { slot: 'brick', color: BRICK, cap: TRIM });
    for (let i = 0; i < 6; i++) {
      const x = -18.6 + i * 5.2;
      win(out, S, x, x > 0 ? 6.2 : 3, 2.8, x > 0 ? 5 : 8.2, L, { lights: 3, glass: PALE });
      if (i < 5 && x < -1) buttress(out, S, x + 2.6, 1, [[9.8, 0.7]], L, { slot: 'brick', color: BRICK, cap: TRIM });
    }
    if (L > 1) fbox(out, 'trim', S, -21.2, 10.8, 11.55, 11.9, -0.05, 0.3, TRIM, { bottom: true });
    const W = west(-34.1);
    win(out, W, 18.2, 3, 3.6, 8.8, L, { lights: 3 });
    if (L > 1) win(out, W, 18.2, 14.2, 1.2, 2.6, L, { pane: 'door', glass: SHUTTER });
    abox(out, 'brick', [10.2, 15, 16.6], [11.2, 21, 17.9], BRICK);
  }
  hatch(out, S, -13, 13.6, -1.9, L, 1.5, 1.7);
  range(out, 10.8, 17.6, 13.5, 23.8, 9.6, 16.2, L, { ends: [false, true] });
  range(out, 17.6, 24, 15.2, 23.6, 8, 13, L, { ends: [false, true] });
  if (L > 0) {
    win(out, south(23.8), 14.2, 2.4, 2.6, 6, L, { lights: 2 });
    win(out, south(23.6), 20.8, 2, 2.4, 5, L, { lights: 2 });
    win(out, east(24), -20.4, 2, 2, 5.4, L, { lights: 2 });
    if (L > 1) win(out, east(24), -19.4, 9.2, 0.8, 1.5, 2, { pane: 'door', glass: SHUTTER });
    if (L > 1) win(out, east(17.6), -18.6, 12.8, 0.8, 1.6, 2, { pane: 'door', glass: SHUTTER });
  }
  hatch(out, south(23.8), 14.2, 11.2, -1.8, L);
  // Low sacristy buildings.
  range(out, 0.2, 9.4, 28, 34, 5, 9.4, L);
  if (L > 1) oculus(out, east(9.4), -31, 6.4, 0.7, L, { bars: 2 });
  abox(out, 'brick', [1.6, -1.4, 23.6], [21.9, 4.4, 28.2], BRICK, { bottom: false });
  abox(out, 'brick', [9.2, -1.4, 28], [18.9, 3.9, 33], BRICK, { bottom: false });
  abox(out, 'metal', [1.5, 4.3, 23.6], [22, 4.65, 28.3], LEAD);
  abox(out, 'metal', [9.2, 3.8, 28.1], [19, 4.15, 33.1], LEAD);
  if (L > 1) {
    for (const x of [11.5, 15]) sash(out, south(33), x, 1, 1, 1.8, L, { sill: false });
    for (const x of [2.6, 6.6]) sash(out, south(34), x, 1.1, 1, 2, L, { sill: false });
    for (const z of [25.8]) sash(out, east(21.9), -z, 1, 1.1, 2, L, { sill: false });
  }
}

/** Ambulatory round the choir: buttressed walls, tall windows, lead roof up to the choir wall. */
function ambulatory(out, L) {
  extrude(out, 'brick', RING.slice().reverse(), -1.4, 11, BRICK);
  // The roof climbs from the ring to the choir wall.
  const up = (i) => [APSE[i][0], 14.4, APSE[i][1]];
  const join = [0, 0, 1, 1, 2, 3, 4, 4, 4, 5, 5];
  for (let i = 0; i + 1 < RING.length; i++) {
    const p = [RING[i][0], 11, RING[i][1]],
      q = [RING[i + 1][0], 11, RING[i + 1][1]],
      [a, b] = [join[i], join[i + 1]];
    tri(out, 'metal', p, q, up(b), LEAD);
    if (a !== b) tri(out, 'metal', p, up(b), up(a), LEAD);
    const F = wallFace(RING[i], RING[i + 1]);
    if (L < 1) continue;
    fbox(out, 'trim', F, -0.1, F.length + 0.1, 10.5, 11.1, -0.05, 0.35, TRIM, { bottom: true });
    flat(out, 'trim', F, 0, F.length, 2.6, 2.9, 0.12, TRIM);
    const n = F.length > 7 ? 2 : 1;
    if (F.length > 2.5) for (let k = 0; k < n; k++) win(out, F, (F.length * (k + 0.5)) / n, 3.4, Math.min(2.6, F.length / n - 1.4), 6.4, L, { lights: 2 });
  }
  if (L < 1) return;
  // Radial buttresses at the corners.
  for (let i = 1; i + 1 < RING.length; i++) {
    const [x, z] = RING[i],
      a = [x - 22.4, z - MID],
      r = Math.hypot(...a),
      F = facade([x, z], [a[1] / r, -a[0] / r]);
    buttress(out, F, 0, 1.15, [[7, 1.5], [11.4, 0.9]], L, { slot: 'stone', color: TRIM, cap: CAP, back: -0.6 });
    if (L > 1) pinnacle(out, [x + (a[0] / r) * 0.1, z + (a[1] / r) * 0.1], 0.42, 11, 13.2, 15.2, L, { crockets: 2, color: TRIM });
  }
}

/** Chapel in the angle of tower and choir, under a steep hipped roof. */
function northChapel(out, L) {
  const c = [12.3, -18.6];
  abox(out, 'brick', [4.4, -1.4, -25], [16.7, 9.6, -12], BRICK, { bottom: false });
  abox(out, 'brick', [16.6, -1.4, -18.5], [22.6, 9, -12], BRICK, { bottom: false });
  abox(out, 'metal', [16.6, 8.9, -18.6], [22.6, 9.4, -12], LEAD);
  pyramid(out, 'slate', c, [4.8, 6.9], 9.5, 18.6, SLATE);
  if (L < 1) return;
  const N = north(-25);
  for (const u of [-9.9, -14.4]) win(out, N, u, 3, 2.2, 5.8, L, { lights: 2 });
  win(out, north(-18.5), -19.6, 3, 2.4, 5.2, L, { lights: 2 });
  win(out, east(16.7), 21.7, 3, 2.4, 5.8, L, { lights: 2 });
  for (const u of [-7.8, -12.2, -16.2]) buttress(out, N, u, 0.9, [[8, 0.7]], L, { slot: 'brick', color: BRICK, cap: TRIM });
  if (L > 1) fbox(out, 'trim', N, -16.7, -7.7, 9.1, 9.5, -0.05, 0.3, TRIM, { bottom: true });
  finial(out, 'iron', [c[0], 18.5, c[1]], 1.6, [0, 1], L, IRON, 0.12);
}

/** Low lead roofs that close the gaps beside the tower and before the southeast chapels. */
function links(out) {
  for (const [x0, z0, x1, z1, top] of [[-8.4, -16.3, 4.5, -12.2, 11.4], [10.7, 12.5, 22.6, 15.3, 8]]) {
    abox(out, 'brick', [x0, -1.4, z0], [x1, top, z1], BRICK, { bottom: false });
    abox(out, 'metal', [x0, top - 0.05, z0], [x1, top + 0.3, z1], LEAD);
  }
}

function model(out, L) {
  links(out);
  tower(out, L);
  nave(out, L);
  west_(out, L);
  aisles(out, L);
  northAisle(out, L);
  paradise(out, L);
  southSide(out, L);
  ambulatory(out, L);
  northChapel(out, L);
}

const draw = (L) => (out) => model(out, L);
export const raw = { skyline: draw(0), district: draw(1), street: draw(2), closeup: draw(3) };
const over = [...new Set(OVER)];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
