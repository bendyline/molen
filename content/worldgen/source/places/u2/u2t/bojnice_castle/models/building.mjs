/**
 * Bojnice Castle, Slovakia: the medieval castle Count Janos Palffy had rebuilt between 1888 and 1910 as a
 * romantic French chateau. On a travertine rock stand two round towers and a curved palace under copper
 * roofs; round it lie an upper court, a north range and gatehouse under red tiles, an east range with two
 * square towers, a south-east wing, the chapel with its fleche, a great hall under glazed tiles, a loggia
 * and the round west bastion with its battlemented curtain.
 *
 * Frame (footprint.json): +X is east, +Z south, Y = 0 the north court. The plan is the mapped outline and
 * building parts; heights were found by fitting two licensed aerial photographs together against that plan
 * (reference-observations.json). One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.7 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.8 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.45 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const OVER = ['trim', 'glass', 'door', 'gold'];

const STONE = rgb('d3c6ab'),
  WEATHERED = rgb('c0b196'),
  WHITE = rgb('e6dfcf'),
  PLASTER = rgb('dccfae'),
  TRIM = rgb('cdc1a8'),
  CAP = rgb('b9ad96'),
  ROCK = rgb('a89e8a'),
  PAVING = rgb('b9ae9a'),
  COPPER = rgb('95aea1'),
  TILE = rgb('b07463'),
  BROWN = rgb('8d7668'),
  GLAZED = rgb('616f60'),
  PALE = rgb('b9bdb0'),
  ORANGE = rgb('bd9254'),
  SLATE = rgb('858a8f'),
  GOLD = rgb('cdb06a'),
  GLASS = rgb('4a5254'),
  WOOD = rgb('6d5545');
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
/** The facade from p to q, outside on the right hand, with its half length. */
const wall = (p, q) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return { F: facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]), h: l / 2 };
};
const area = (r) => r.reduce((a, p, i) => a + p[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * p[1], 0);
const ccw = (r) => (area(r) > 0 ? r.slice().reverse() : r);
/** Facades of a line of points; a closed ring is turned to face outward. */
const line = (pts) => pts.slice(0, -1).map((p, i) => wall(p, pts[i + 1]));
const sides = (ring) => line([...ccw(ring), ccw(ring)[0]]);
/** Facades tangent to a circle. */
const around = ([x, z], r, n, rot = 0) =>
  Array.from({ length: n }, (_, i, a = rot + (i * 2 * Math.PI) / n) => ({ F: facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), h: r * Math.tan(Math.PI / n) }));
/** A ring pushed outward by `d`. */
function grow(ring, d) {
  const r = ccw(ring);
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length],
      n = (u, v, l = Math.hypot(v[0] - u[0], v[1] - u[1])) => [-(v[1] - u[1]) / l, (v[0] - u[0]) / l],
      [s, t] = [n(a, p), n(p, b)],
      m = [s[0] + t[0], s[1] + t[1]],
      k = (2 * d) / Math.max(0.6, m[0] * m[0] + m[1] * m[1]);
    return [p[0] + m[0] * k, p[1] + m[1] * k, p[2]];
  });
}
/** A triangle turned to look up, or outward from `c` where it stands upright. */
function up(out, slot, a, b, c, color, mid) {
  const u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]),
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    l = Math.hypot(...n);
  if (l < 1e-3) return;
  const side = Math.abs(n[1]) > 0.04 * l || !mid ? n[1] : n[0] * ((a[0] + b[0] + c[0]) / 3 - mid[0]) + n[2] * ((a[2] + b[2] + c[2]) / 3 - mid[1]);
  if (side >= 0) tri(out, slot, a, b, c, color);
  else tri(out, slot, b, a, c, color);
}
/** A hipped roof from an eaves ring (points may carry their own height) to a ridge line. */
function roof(out, slot, ring, y, ridge, color, L, over = 0.35) {
  const o = L > 0 ? over : 0,
    r = grow(ring, L > 0 ? o : 0.05).map(([x, z, Y]) => [x, (Y ?? y) - (L > 0 ? o * 0.7 : 0.35), z]), // the far level leaves no gap at the eaves
    mid = [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[2], 0) / r.length],
    near = r.map(([x, , z]) => ridge.map((q) => Math.hypot(q[0] - x, q[2] - z)).reduce((b, d, i, all) => (d < all[b] - 1e-6 ? i : b), 0));
  r.forEach((a, i) => {
    const j = (i + 1) % r.length,
      b = r[j],
      s = near[i],
      t = near[j];
    up(out, slot, a, b, ridge[t], color, mid);
    for (let k = s; k !== t; k += Math.sign(t - s)) up(out, slot, a, ridge[k], ridge[k + Math.sign(t - s)], color, mid);
    if (L > 1) quad4(out, slot, [a[0], a[1] - 0.24, a[2]], [b[0], b[1] - 0.24, b[2]], b, a, color);
  });
  if (L > 1) for (let i = 0; i + 1 < ridge.length; i++) beam(out, slot, ridge[i], ridge[i + 1], 0.24, 0.2, color);
}
/** Battlements along a wall top. */
function merlons(out, F, h, y, d, L, { w = 1.15, gap = 0.85, tall = 1.1, t = 0.5, color = STONE } = {}) {
  if (L < 1) return;
  const k = L === 1 ? 4 : 1,
    n = Math.max(1, Math.round((2 * h) / (w + gap) / k)),
    s = (2 * h) / n;
  for (let i = 0; i < n; i++) {
    const m = -h + (i + 0.5) * s,
      a = (s * w) / (w + gap) / 2;
    fbox(out, 'stone', F, m - a, m + a, y, y + tall, d - t, d, color);
    if (L === 3) fbox(out, 'trim', F, m - a - 0.05, m + a + 0.05, y + tall, y + tall + 0.12, d - t - 0.05, d + 0.05, CAP, { bottom: true });
  }
}
/** A projecting parapet on corbels. */
function machicolation(out, F, h, y0, y1, d, L, color = STONE) {
  if (L < 1) return;
  const low = y0 + (L === 1 ? 0.5 : 0.9);
  fbox(out, 'stone', F, -h - d * 0.4, h + d * 0.4, low, y1, -0.4, d, color, { bottom: true });
  if (L < 2) return;
  const n = Math.max(1, Math.round((2 * h) / (L === 3 ? 1.05 : 2.4))),
    s = (2 * h) / n;
  for (let i = 0; i < n; i++) {
    const m = -h + (i + 0.5) * s;
    fbox(out, 'trim', F, m - 0.2, m + 0.2, y0 + 0.35, low, -0.1, d * 0.9, TRIM, { bottom: true });
    if (L === 3) fbox(out, 'trim', F, m - 0.16, m + 0.16, y0, y0 + 0.35, -0.1, d * 0.45, TRIM, { bottom: true });
  }
}
/** A square-headed window with a stone surround, `cross` for a mullion and transom. */
function pane(out, F, u, y, w, h, L, { cross = false, frame = TRIM, slot = 'glass', color = GLASS } = {}) {
  if (L < 1) return;
  flat(out, slot, F, u - w / 2, u + w / 2, y, y + h, L < 2 ? 0.12 : 0.05, color);
  if (L < 2) return;
  if (L === 2) return fbox(out, 'trim', F, u - w / 2 - 0.15, u + w / 2 + 0.15, y - 0.18, y, -0.02, 0.16, frame, { bottom: true });
  const [a, b] = [u - w / 2, u + w / 2];
  fbox(out, 'trim', F, a - 0.17, a, y, y + h, -0.02, 0.12, frame);
  fbox(out, 'trim', F, b, b + 0.17, y, y + h, -0.02, 0.12, frame);
  fbox(out, 'trim', F, a - 0.17, b + 0.17, y + h, y + h + 0.2, -0.02, 0.14, frame, { bottom: true });
  fbox(out, 'trim', F, a - 0.24, b + 0.24, y - 0.18, y, -0.02, 0.2, frame, { bottom: true });
  if (!cross) return;
  fbox(out, 'trim', F, u - 0.06, u + 0.06, y, y + h, 0.02, 0.1, frame);
  fbox(out, 'trim', F, a, b, y + h * 0.62, y + h * 0.62 + 0.11, 0.02, 0.1, frame, { bottom: true });
}
/** Two small round-headed lights side by side. */
const twin = (out, F, u, y, h, L) => {
  if (L < 1) return;
  if (L === 1) return flat(out, 'glass', F, u - 0.75, u + 0.75, y, y + h, 0.12, GLASS);
  for (const s of [-0.45, 0.45]) win(out, F, u + s, y, 0.58, h, L, { round: true, fw: 0.13, fd: 0.1, steps: L === 3 ? 3 : 2 });
};
/** A chimney with a corbelled head. */
function chimney(out, x, z, y0, y1, w, L, color = STONE) {
  if (L < 1) return;
  abox(out, 'stone', [x - w / 2, y0, z - w / 2], [x + w / 2, y1, z + w / 2], color, { bottom: false });
  if (L > 1) abox(out, 'trim', [x - w / 2 - 0.12, y1 - 0.45, z - w / 2 - 0.12], [x + w / 2 + 0.12, y1 - 0.15, z + w / 2 + 0.12], color);
}
/** A stepped gable: columns falling away from the middle. */
function crow(out, F, h, y0, eave, ridge, L, { n = 6, t = 0.6, color = STONE } = {}) {
  const k = pick(L, 1, 3, n, n),
    s = h / k;
  for (let i = 0; i < k; i++) {
    const Y = ridge + 0.8 - ((ridge - eave) * i) / k;
    fbox(out, 'stone', F, -(i + 1) * s, (i + 1) * s, i === k - 1 ? y0 : Y - (ridge - eave) / k - 0.02, Y, -t, 0, color);
    if (L === 3) for (const m of i ? [-1, 1] : [0]) {
      const c = m * (i + 0.5) * s,
        a = i ? s / 2 : s;
      fbox(out, 'trim', F, c - a - 0.05, c + a + 0.05, Y, Y + 0.14, -t - 0.08, 0.08, CAP, { bottom: true });
    }
  }
}
/** A small pointed hatch on a roof falling `run` metres outward for each metre down. */
function hatch(out, x, y, z, along, run, L, slot = 'copper', color = COPPER, w = 0.6) {
  if (L < 2) return;
  const F = facade([x, z], along),
    h = w * 1.3,
    back = -(h + 0.25) * run;
  fan(out, 'glass', [F.P(-w * 0.8, y, 0.05), F.P(w * 0.8, y, 0.05), F.P(0, y + h * 0.85, 0.05)], GLASS);
  tri(out, slot, F.P(-w, y - 0.1, 0.18), F.P(0, y + h, 0.18), F.P(0, y + h + 0.1, back), color);
  tri(out, slot, F.P(0, y + h, 0.18), F.P(w, y - 0.1, 0.18), F.P(0, y + h + 0.1, back), color);
}
/** A rod with gilded balls and a vane. */
function rod(out, [x, z], y0, Y, r, L) {
  if (L < 1 && r < 0.3) return;
  beam(out, 'copper', [x, y0, z], [x, Y, z], r * (L ? 0.5 : 1), r * (L ? 0.5 : 1), COPPER);
  if (L < 2) return;
  const ball = (y, q) => lathe(out, 'gold', [x, z], [[y - q, 0.04, 0.04], [y - q * 0.5, q * 0.85, q * 0.85], [y + q * 0.5, q * 0.85, q * 0.85], [y + q, 0.04, 0.04]], L === 3 ? 8 : 5, GOLD);
  const h = Y - y0;
  ball(y0 + h * 0.22, r * 1.5);
  ball(y0 + h * 0.62, r);
  if (L < 3) return;
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2,
      at = (q, y) => [x + q * Math.cos(a), y, z + q * Math.sin(a)];
    beam(out, 'gold', at(0, y0 + h * 0.36), at(r * 3, y0 + h * 0.31), 0.07, 0.07, GOLD);
    beam(out, 'gold', at(r * 3, y0 + h * 0.31), at(r * 2.4, y0 + h * 0.39), 0.07, 0.07, GOLD);
  }
}
/** Sloping skin between rings of points [x, z, y], first ring lowest. */
function loft(out, rings, color, closed = true) {
  for (let k = 0; k + 1 < rings.length; k++) {
    const [lo, hi] = [rings[k], rings[k + 1]];
    for (let i = 0; i < lo.length - (closed ? 0 : 1); i++) {
      const j = (i + 1) % lo.length,
        p = ([x, z, y]) => [x, y, z];
      tri(out, 'stone', p(lo[i]), p(lo[j]), p(hi[j]), color);
      tri(out, 'stone', p(lo[i]), p(hi[j]), p(hi[i]), color);
    }
  }
}

const DEEP = -12; // walls run down into the rock
const W = [-8.4, 5.3], // west round tower
  E = [22.7, -1.8], // east round tower
  B = [-33.4, 19.3]; // west bastion

/** The high castle: two curved wings between the round towers. */
function palace(out, L) {
  const west = [[-12, 10.1], [-11.5, 14.7], [-9.7, 17.5], [-8.2, 19.3], [-3.6, 22.9], [-1.4, 21.3], [2.8, 15.8], [0.9, 13.4], [-1.2, 10.1], [-2.6, 6.8], [-6, 6]],
    east = [[2.2, 21.2], [6.6, 20.4], [10.7, 19.2], [14.5, 17.4], [16.9, 15.4], [19.5, 11.9], [21.1, 8.4], [22.3, 4.3], [22.3, 0], [16.9, -2], [12.1, 4.2], [7.6, 9.8], [2.8, 15.8], [-1.4, 21.3]];
  const thin = (r, keep) => (L ? r : r.filter((_, i) => keep.includes(i)));
  extrude(out, 'stone', thin(west, [0, 1, 3, 4, 6, 9, 10]), 0, 35.5, STONE);
  extrude(out, 'stone', thin(east, [0, 2, 4, 6, 8, 9, 12, 13]), 0, 35.5, STONE);
  roof(out, 'copper', thin(west, [0, 1, 3, 4, 6, 9, 10]), 35.6, [[-3.9, 42.1, 13.7], [-1.1, 42.1, 16.3]], COPPER, L);
  roof(out, 'copper', thin(east, [0, 2, 4, 6, 8, 9, 12, 13]), 35.6, [[5.1, 42.3, 15.6], [9.6, 43, 12.4], [14, 43.3, 8.4], [18.3, 43.4, 3.2]], COPPER, L);
  if (L < 1) return;
  // Battlemented storey on its corbels, windows below it.
  const outer = [...line([[-11.5, 14.7], [-9.7, 17.5], [-8.2, 19.3], [-3.6, 22.9]]), ...line([[2.2, 21.2], [6.6, 20.4], [10.7, 19.2], [14.5, 17.4], [16.9, 15.4], [19.5, 11.9], [21.1, 8.4], [22.3, 4.3]])];
  outer.forEach(({ F, h }, i) => {
    machicolation(out, F, h, 29.6, 35.3, 0.45, L);
    const G = facade(...shift(F, 0.45));
    if (L > 1) for (const u of h > 1.6 ? [-h / 2, h / 2] : [0]) pane(out, G, u, 32.3, 0.5, 0.9, L);
    if (i > 0) for (const y of [25.6, 21.2]) pane(out, F, 0, y, 1.5, 1.9, L, { cross: true });
    if (i > 5 && L > 1) twin(out, F, 0, 15.5, 1.7, L);
  });
  // Court side.
  for (const [p, q, us] of [[[16.9, -2], [12.1, 4.2], [0]], [[12.1, 4.2], [7.6, 9.8], [-1.6, 1.8]], [[7.6, 9.8], [2.8, 15.8], [-1.8, 1.6]], [[0.9, 13.4], [-1.2, 10.1], [0]]]) {
    const { F, h } = wall(p, q);
    machicolation(out, F, h, 30.6, 32.4, 0.2, L);
    for (const u of us) for (const y of [27, 23.6]) pane(out, F, u, y, 0.9, 1.5, L, { cross: y < 25 });
  }
  // The little turret where the wings meet.
  const T = [2.9, 21.3],
    n = pick(L, 6, 8, 10, 16);
  lathe(out, 'stone', T, [[27.6, 0.4, 0.4], [30.4, 2.1, 2.1], [38.3, 2.1, 2.1]], n, STONE);
  if (L > 1) lathe(out, 'trim', T, [[35.2, 2.3, 2.3], [35.6, 2.4, 2.4], [35.9, 2.15, 2.15]], n, TRIM);
  lathe(out, 'copper', T, [[38.2, 2.5, 2.5], [40.6, 1.5, 1.5], [47.4, 0.15, 0.15]], n, COPPER);
  rod(out, T, 47.2, 52, 0.24, L);
  if (L > 1) for (const { F } of around(T, 2.08, 6, 0.4)) pane(out, F, 0, 36.6, 0.45, 0.95, L);
  // Chimneys and hatches.
  for (const [x, z, y0, y1] of [[9, 9.6, 39, 45], [12.8, 6.2, 40.2, 46], [15.4, 1.6, 38, 44.4], [-8, 14.6, 37.6, 42.2], [3.4, 17.6, 38.5, 43.6]]) chimney(out, x, z, y0, y1, 0.95, L);
  hatch(out, -7.4, 38.2, 17.9, [0.77, 0.64], 0.75, L);
  hatch(out, 10.6, 38.2, 17.4, [0.94, -0.34], 0.95, L);
  hatch(out, 16.4, 38.6, 13.2, [0.6, -0.8], 0.9, L);
  hatch(out, 11.6, 38.2, 5.2, [-0.62, 0.78], 0.7, L);
}

/** The two great round towers. */
function towers(out, L) {
  const n = pick(L, 6, 10, 16, 28),
    t8 = { rotation: Math.PI / 8 };
  // West: a drum, an eight-sided top storey and a flared eight-sided roof.
  if (L > 0) lathe(out, 'stone', W, L < 2 ? [[2, 6, 6], [36, 6, 6]] : [[2, 6.3, 6.3], [18.6, 6.25, 6.25], [19, 6, 6], [34.4, 6, 6], [34.7, 6.35, 6.35], [35.2, 6.35, 6.35], [35.9, 6.75, 6.75], [36.5, 6.75, 6.75], [37, 6.1, 6.1]], n, STONE);
  lathe(out, 'stone', W, [[L ? 36 : 2, 6.1, 6.1], [41.8, 6.1, 6.1]], 8, STONE, t8);
  lathe(out, 'copper', W, [[41.5, 7.35, 7.35], [43.4, 5.6, 5.6], [54.3, 0.85, 0.85], [55.8, 0.7, 0.7]].slice(0, L ? 4 : 3), 8, COPPER, t8);
  if (L > 1) {
    lathe(out, 'copper', W, [[41.2, 7.3, 7.3], [41.5, 7.35, 7.35]], 8, COPPER, { ...t8, capBottom: true, capTop: false });
    lathe(out, 'copper', W, [[55.6, 0.75, 0.75], [56.1, 1.05, 1.05], [56.6, 0.55, 0.55], [57.6, 0.15, 0.15]], 8, COPPER, t8);
    for (const { F } of around(W, 6.1 * Math.cos(Math.PI / 8), 8)) {
      pane(out, F, 0, 38.2, 0.6, 1.7, L);
      if (L === 3) fbox(out, 'trim', F, -2.3, 2.3, 41, 41.3, -0.05, 0.14, TRIM, { bottom: true });
    }
  }
  rod(out, W, L > 1 ? 57.2 : 55.6, 65.6, 0.4, L);
  if (L > 0) for (const [a, ys] of [[2.3, [32.4, 26.6, 21.4, 14]], [3.6, [32.4, 24.2, 17.4]], [-1.6, [30.4, 25.4]]]) {
    const F = facade([W[0] + 6 * Math.cos(a), W[1] + 6 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    for (const y of ys) twin(out, y < 18.6 ? facade(...shift(F, 0.26)) : F, 0, y, 1.6, L);
  }
  // East: corbelled gallery under a copper skirt, a narrower drum and a cone.
  lathe(out, 'stone', E, [[-1, 6, 6], [31, 6, 6]], n, STONE);
  if (L > 0) lathe(out, 'stone', E, [[30.6, 6, 6], [30.8, 6.4, 6.4], [34.6, 6.4, 6.4]], n, STONE);
  lathe(out, 'copper', E, [[34.3, 6.95, 6.95], [36.9, 4.4, 4.4]], n, COPPER);
  lathe(out, 'stone', E, [[35, 4.4, 4.4], [41.2, 4.4, 4.4]], n, STONE);
  lathe(out, 'copper', E, [[40.9, 5.1, 5.1], [43, 3.7, 3.7], [51.6, 0.7, 0.7], [53.2, 0.4, 0.4]].slice(0, L ? 4 : 3), n, COPPER);
  rod(out, E, 53, 64.9, 0.38, L);
  if (L < 1) return;
  if (L > 1) {
    lathe(out, 'copper', E, [[34.05, 6.9, 6.9], [34.3, 6.95, 6.95]], n, COPPER, { capBottom: true, capTop: false });
    lathe(out, 'copper', E, [[40.65, 5.05, 5.05], [40.9, 5.1, 5.1]], n, COPPER, { capBottom: true, capTop: false });
    for (const { F } of around(E, 5.95, L === 3 ? 36 : 18)) fbox(out, 'trim', F, -0.2, 0.2, 29.4, 30.8, -0.1, 0.45, TRIM, { bottom: true });
    for (const { F } of around(E, 4.34, 8, 0.2)) pane(out, F, 0, 38.4, 0.5, 1.2, L);
    for (const { F } of around(E, 6.36, 10, 0.1)) pane(out, F, 0, 32.4, 0.5, 0.9, L);
  }
  for (const [a, ys] of [[-1.2, [26.4, 18.8, 11]], [-2, [22.4, 15]], [-0.45, [24.4, 14.4]]]) {
    const F = facade([E[0] + 5.97 * Math.cos(a), E[1] + 5.97 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    for (const y of ys) twin(out, F, 0, y, 1.6, L);
  }
  chimney(out, E[0] - 3.6, E[1] + 2.4, 36, 43.8, 1.1, L);
}

/** Upper court with its battlemented wall, and the bare travertine it stands on. */
function upperCourt(out, L) {
  const outer = [[22.4, -7.7], [11.4, -12.2], [-2.5, -8.3], [-7.6, -0.8]];
  extrude(out, 'stone', [...outer, [-9, 6], [-2.6, 6.8], [2.8, 15.8], [17, -1], [20, -3]], 2, 22, WEATHERED, { topSlot: 'trim', topColor: PAVING });
  for (const { F, h } of line(outer)) {
    if (L > 0) fbox(out, 'stone', F, -h, h, 21, 23.2, -0.6, 0.02, STONE);
    merlons(out, F, h, 23.2, 0.02, L, { tall: 1 });
    if (L > 1) fbox(out, 'trim', F, -h, h, 21.4, 21.7, -0.1, 0.14, TRIM, { bottom: true });
  }
  if (L === 3) for (const [F, us] of [[wall(outer[1], outer[2]).F, [-4, 1.5]], [wall(outer[0], outer[1]).F, [-1, 3.5]]]) for (const u of us) pane(out, F, u, 16.4, 0.6, 1.1, L);
  const foot = [[29.5, -9.5, -0.3], [24, -14.5, -0.3], [17, -19.4, -0.3], [9, -21, -0.3], [0.5, -18.6, -0.3], [-7, -14.5, -0.3], [-14.4, -8.6, -0.3], [-17.6, 0, -0.3], [-17.5, 8, -0.3], [-15.4, 14, -0.3]],
    step = [[27.6, -6, 4.4], [22.8, -11, 6], [16, -16.4, 5.2], [8.6, -17.2, 7], [1.4, -15.6, 4.8], [-5.2, -12.4, 7.4], [-11.6, -7.4, 5.4], [-15.2, -0.4, 7], [-15.4, 7, 5.6], [-13.6, 12.6, 7]],
    top = [[25.6, -4.4, 7.4], [21.4, -7.2, 9.6], [14, -11.2, 9.8], [9, -11.4, 10.4], [2, -9.4, 9.4], [-2.2, -7.8, 10], [-6.6, -2.4, 9.4], [-10.6, 0.4, 10.6], [-13, 5, 9.8], [-11.8, 10.4, 10.4]];
  if (L > 1) {
    const mid = step.map(([x, z, y], i) => [x + (foot[i][0] - x) * 0.45 * (i % 2), z + (foot[i][1] - z) * 0.45 * (i % 2), y - 1.6 - (i % 3) * 0.7]);
    loft(out, [foot, mid, step, top], ROCK, false);
  } else loft(out, L ? [foot, step, top] : [foot, top], ROCK, false);
}

/** North range, gate tower and gatehouse, plastered under red tiles. */
function north_(out, L) {
  const N1 = [[17.6, -33], [-10.6, -33.1], [-10.3, -25.9], [17.6, -26]];
  // The east end stands as far out as its roof.
  extrude(out, 'stone', [[20, -33], ...N1.slice(1, 3), [20, -26]], -5, 12.8, PLASTER);
  roof(out, 'tile', [[20, -33], ...N1.slice(1, 3), [20, -26]], 12.8, [[-10.4, 18.2, -29.5], [20, 18.2, -29.5]], TILE, L);
  const G = [[-10.3, -25.9], [-10.6, -33.1], [-20.1, -32.4], [-19.8, -25.8]];
  extrude(out, 'stone', G, -5, 14.7, WHITE);
  roof(out, 'tile', G, 14.7, [[-15.2, 21.7, -29.3]], TILE, L, 0.6);
  rod(out, [-15.2, -29.3], 21.5, 23.6, 0.22, L);
  const H = [[-10.6, -33.1], [-12.4, -44.4], [-22, -42.6], [-20.1, -32.4]];
  extrude(out, 'stone', H, -5, 7.6, WHITE);
  const a = [-17.09, 15, -42.91],
    b = [-15.3, 15, -32.7];
  // The roof ends behind the front, so that the white gable stands free before it.
  roof(out, 'tile', [H[0], [-12.29, -43.81], [-21.89, -42.01], H[3]], 7.6, [b, a], TILE, L, 0.45);
  const { F, h } = wall(H[1], H[2]);
  if (L < 1) return;
  // The gate front: white gable, coping of tiles, coat of arms, red doors.
  slab(out, 'stone', F, [[-h - 0.5, 7.3], [h + 0.5, 7.3], [0, 15.5]], -0.4, 0.04, WHITE);
  win(out, F, 0, 0, 2.9, 3.9, L, { round: true, pane: 'door', glass: rgb('54443b'), fw: 0.4, fd: 0.24, frame: CAP });
  if (L > 1) {
    fbox(out, 'tile', F, -h - 0.2, h + 0.2, 7.2, 7.5, -0.1, 0.45, TILE, { bottom: true });
    pane(out, F, 0, 9.4, 0.8, 1.2, L);
    for (const u of [-3, 3]) pane(out, F, u, 5, 0.8, 1.1, L);
    slab(out, 'trim', F, [[-0.55, 4.9], [0, 4.4], [0.55, 4.9], [0.55, 6], [-0.55, 6]], 0, 0.16, CAP, { back: false });
  }
  for (const [p, q, us] of [[H[2], H[3], [-3, 0.4, 3.4]], [H[0], H[1], [-3, 2.4]]]) for (const u of us) pane(out, wall(p, q).F, u, 4.2, 0.8, 1.1, L);
  chimney(out, -18.4, -37, 11, 15.4, 0.9, L, WHITE);
  // Windows of the range.
  const nF = north(-33.05),
    sF = south(-25.94);
  for (const u of [-14, -9.6, -5.2, -0.8, 3.6, 8]) {
    pane(out, nF, u, 8.6, 1, 1.7, L, { cross: true });
    if (L > 1 && u > -14) pane(out, nF, u + 2.2, 4.6, 0.8, 1, L);
  }
  for (const u of [-7.6, -3.4, 0.8, 5, 9.2, 13.4]) for (const [y, h2] of [[9.4, 1.5], [5.2, 1.7], [1.2, 1.6]]) if (y > 2 || Math.abs(u - 0.8) > 1) pane(out, sF, u, y, 1, h2, L, { cross: L === 3 && y > 2 && y < 6 });
  if (L > 1) {
    // Court portal with its little gable.
    pane(out, sF, 0.8, 0, 1.5, 2.7, L, { slot: 'door', color: WOOD });
    slab(out, 'trim', sF, [[-0.5, 3.1], [2.1, 3.1], [0.8, 4]], -0.02, 0.3, TRIM, { back: false });
    for (const u of [-0.35, 1.95]) fbox(out, 'trim', sF, u - 0.16, u + 0.16, 0, 3.1, -0.02, 0.24, TRIM);
    for (const F2 of [nF, sF]) fbox(out, 'trim', F2, F2 === nF ? -17.6 : -10.3, F2 === nF ? 10.6 : 17.6, 12, 12.35, -0.05, 0.2, TRIM, { bottom: true });
    for (const [p, q, us] of [[G[2], G[3], [0]], [G[3], G[0], [-2.4, 2.4]], [G[1], G[2], [0]]]) for (const u of us) pane(out, wall(p, q).F, u, 11, 0.9, 1.2, L);
    pane(out, wall(G[3], G[0]).F, 0, 0, 3, 3.6, L, { slot: 'door', color: WOOD });
  }
  for (const x of [13, 6.2, -0.8]) chimney(out, x, -31.4, 13.6, 18.4, 1, L, WHITE);
  for (const x of [-7, -2.6, 2.6, 8.6, 13.4]) {
    hatch(out, x, 15.1, -26.9 + 0.35, [1, 0], 0.65, L, 'tile', TILE);
    hatch(out, x + 1.6, 15.1, -32.1 - 0.35, [-1, 0], 0.65, L, 'tile', TILE);
  }
}

/** Towers and range on the east side. */
function east_(out, L) {
  // North-east tower under a red tent roof.
  const T = [[17.6, -33], [19.1, -43.2], [26.2, -45.5], [30.6, -39.2], [27.6, -31.4]],
    base = grow(T, 0.7);
  extrude(out, 'stone', T, DEEP, 21.7, STONE);
  if (L > 0) loft(out, [base.map(([x, z]) => [x, z, DEEP]), ccw(T).map(([x, z]) => [x, z, 3])], STONE);
  sides(T).forEach(({ F, h }) => {
    machicolation(out, F, h, 15.8, 21.5, 0.4, L);
    pane(out, F, 0, 11, 1.2, 1.9, L, { cross: true });
    if (L > 1) {
      pane(out, F, -1.2, 5.6, 0.7, 1.1, L);
      pane(out, facade(...shift(F, 0.4)), 0, 18.6, 0.6, 0.9, L);
    }
  });
  roof(out, 'tile', grow(T, L ? 0.3 : 0), 21.8, [[23.8, 30.7, -38.4]], TILE, L, 0.5);
  if (L > 1) sides(grow(T, 0.85)).forEach(({ F, h }) => fbox(out, 'copper', F, -h, h, 21.2, 21.5, -0.6, 0.05, COPPER, { bottom: true }));
  rod(out, [23.8, -38.4], 30.4, 33, 0.24, L);
  chimney(out, 25.6, -35.4, 22, 26.6, 0.8, L);
  // East range: brown lean-to roof between a corbelled eave and a battlemented inner parapet.
  const o = [[49.1, 0.5], [29.2, -33.8]],
    i = [[26.4, -26], [41.8, 0.5]],
    R = [...o, [27.6, -31.4], ...i];
  extrude(out, 'stone', R, DEEP, 13.9, STONE);
  const at = (p, y, d, n) => [p[0] + n[0] * d, y, p[1] + n[1] * d],
    n1 = [0.865, -0.502];
  const lo = [at(o[0], 13.9, 0.5, n1), at(o[1], 13.9, 0.5, n1)],
    hi = [[27, 17, -27.2], [42.4, 17, 0.5]];
  up(out, 'tile', lo[0], lo[1], hi[0], BROWN);
  up(out, 'tile', lo[0], hi[0], hi[1], BROWN);
  const Ei = wall(i[0], i[1]),
    Eo = wall(o[0], o[1]);
  fbox(out, 'stone', Ei.F, -Ei.h, Ei.h, 13, 17.1, -0.9, 0, STONE);
  merlons(out, Ei.F, Ei.h, 17.1, 0, L, { w: 1.5, gap: 0.7, tall: 0.8, t: 0.7 });
  if (L > 0) {
    machicolation(out, Eo.F, Eo.h, 12, 13.7, 0.4, L);
    if (L > 1) flat(out, 'copper', Eo.F, -Eo.h, Eo.h, 13.5, 13.9, 0.52, COPPER);
    for (let k = 0; k < 8; k++) {
      const u = -Eo.h + 3 + (k * (2 * Eo.h - 5)) / 7;
      for (const y of [8.6, 4.4]) if ((k + (y > 6 ? 0 : 1)) % 2 || L > 1) pane(out, Eo.F, u, y, 1, 1.6, L, { cross: true });
      if (L > 1 && k % 2) pane(out, Eo.F, u + 1.4, 0.4, 0.7, 1.1, L);
      if (k < 7) for (const y of [10.4, 6.2, 1.6]) if (L > 1 || y === 6.2) pane(out, Ei.F, -Ei.h + 3 + k * 3.9, y, 1, 1.5, L);
    }
    chimney(out, 40.4, -10.8, 14, 17.6, 0.7, L);
  }
  // The square battlemented tower.
  const Q = [[41.8, 0.5], [49.1, 0.5], [49.2, 9.3], [41.8, 9.2]];
  extrude(out, 'stone', Q, DEEP, 25, STONE);
  if (L > 0) loft(out, [grow(Q, 0.8).map(([x, z]) => [x, z, DEEP]), ccw(Q).map(([x, z]) => [x, z, 2])], STONE);
  const mid = [45.5, 4.9];
  pyramid(out, 'copper', mid, [3.5, 4.2], 25.05, 26.8, COPPER);
  
  sides(Q).forEach(({ F, h }) => {
    machicolation(out, F, h, 21.8, 26, 0.5, L);
    merlons(out, F, h + 0.5, 26, 0.5, L, { w: 1.1, gap: 0.8 });
    win(out, F, 0.6, 16.4, 0.8, 1.9, L, { fw: 0.2 });
    pane(out, F, -1.4, 11, 0.8, 1.3, L);
    if (L > 1) pane(out, F, 1.2, 5.4, 0.8, 1.3, L);
  });
  // Wing between the square tower and the high castle.
  const C = [[41.8, 9.2], [41.8, 0.5], [27, 1.4], [21.1, 8.4]];
  extrude(out, 'stone', C, 0, 19, STONE);
  const c = [[41.8, 21.4, 9.1], [21.6, 21.4, 8.5], [22.6, 22.6, 5.2], [41.8, 22.6, 5.4]];
  extrude(out, 'stone', [[41.8, 9.2], [41.8, 5.3], [22.6, 5], [21.1, 8.4]], 18.5, 21.4, STONE);
  up(out, 'copper', [c[0][0], 21.3, 9.6], [c[1][0], 21.3, 8.9], c[2], COPPER);
  up(out, 'copper', [c[0][0], 21.3, 9.6], c[2], c[3], COPPER);
  const Cn = wall([41.8, 0.5], [28.7, 0.4]),
    Cs = wall([21.1, 8.4], [41.8, 9.2]),
    Cr = wall([41.8, 5.3], [22.6, 5]);
  flat(out, 'stone', Cr.F, -Cr.h, Cr.h, 21, 22.6, 0, STONE);
  if (L > 0) fbox(out, 'stone', Cn.F, -Cn.h, Cn.h, 18.6, 19.8, -0.5, 0.02, STONE);
  merlons(out, Cn.F, Cn.h, 19.8, 0.02, L);
  if (L > 0) for (const u of [-4, 0, 4]) for (const y of [13.6, 8.4]) pane(out, Cn.F, u, y, 0.9, 1.5, L);
  if (L > 0) for (const u of [-6.6, -4.6, 0.6]) for (const y of [15.4, 11.4]) pane(out, Cs.F, u, y, 1, 1.6, L, { cross: true });
}

/** The south-east wing with its tall copper roof, and the inner gate building. */
function southEast(out, L) {
  const R = [[46.3, 9.3], [33.3, 9.3], [23.4, 24.8], [27.6, 32.3], [20.1, 36.9], [23.2, 42.2], [33.8, 35.3]];
  extrude(out, 'stone', R, DEEP, 16.6, STONE);
  const ridge = [[39.2, 26.3, 9.6], [34.6, 26.3, 19], [31.2, 26.3, 26.5], [27.6, 22.6, 34.6]];
  roof(out, 'copper', [[46.3, 9.3], [33.8, 9.3, 21.4], [28.4, 17.4, 20], [23.8, 24.8, 17.4], [27.6, 32.3, 17.2], [20.3, 36.9], [23.2, 42.2], [33.8, 35.3]], 16.9, ridge, COPPER, L, 0.45);
  // Upright end wall to the north, stepped wall along the inner court.
  const Fn = wall([46.3, 9.32], [33.3, 9.32]);
  slab(out, 'stone', Fn.F, [[-Fn.h, 16], [Fn.h, 16], [Fn.h, 21.4], [0.7, 26.3], [-0.7, 26.3], [-Fn.h, 16.9]], -0.3, 0.02, STONE);
  const Fw = wall([33.3, 9.3], [23.4, 24.8]),
    n = pick(L, 2, 4, 7, 7);
  for (let i = 0; i < n; i++) {
    const s = (2 * Fw.h) / n,
      Y = 23 - (5 * i) / (n - 1);
    fbox(out, 'stone', Fw.F, -Fw.h + i * s, -Fw.h + (i + 1) * s, 14, Y, -0.6, 0, STONE);
    if (L === 3) fbox(out, 'trim', Fw.F, -Fw.h + i * s - 0.04, -Fw.h + (i + 1) * s + 0.04, Y, Y + 0.14, -0.68, 0.08, CAP, { bottom: true });
  }
  if (L > 0) for (const u of [-6, -2.4, 1.4, 5.2]) for (const y of [13.4, 9]) pane(out, Fw.F, u, y, 1, 1.6, L, { cross: true });
  chimney(out, 33.6, 9.9, 18, 27.4, 1, L);
  for (const [x, z, y0, y1] of [[24.2, 24.4, 16, 21.4], [36.2, 14.6, 24, 29], [33.6, 20.4, 24, 28.6], [30.4, 17.6, 21, 25.4], [28.6, 23.4, 21, 25.6], [29.6, 28.8, 24, 28], [31.4, 31.6, 22, 27], [37.4, 20.6, 22, 27.6], [35.2, 26, 22, 27.4]]) chimney(out, x, z, y0, y1, 0.85, L);
  if (L < 1) return;
  // Outer fronts: corbelled eave, cross windows, two gabled wall dormers, the great window of the south front.
  const Fe = wall([33.8, 35.3], [46.3, 9.3]),
    Fs = wall([23.2, 42.2], [33.8, 35.3]);
  for (const { F, h } of [Fe, Fs]) {
    machicolation(out, F, h, 12, 13.4, 0.35, L);
    fbox(out, 'stone', F, -h, h, 13.2, 16.7, -0.2, 0.35, STONE, { bottom: true });
    if (L > 1) fbox(out, 'trim', F, -h, h, 16.2, 16.6, -0.1, 0.5, TRIM, { bottom: true });
  }
  for (const u of [-11.4, -7.2, -3, 1.2, 5.4, 9.4]) {
    pane(out, Fe.F, u, 8.2, 1.5, 2.2, L, { cross: true });
    if (L > 1) pane(out, Fe.F, u + 1.6, 3, 0.8, 1.2, L);
  }
  for (const [F, u] of [[Fe.F, 0.6], [Fs.F, 3.4]]) {
    slab(out, 'stone', facade(...shift(F, 0.55)), [[u - 1.5, 13.4], [u + 1.5, 13.4], [u + 1.5, 18.6], [u, 21.4], [u - 1.5, 18.6]], -1.6, 0, STONE);
    pane(out, facade(...shift(F, 0.55)), u, 14.8, 1.2, 2.4, L, { cross: true });
    if (L > 1) {
      const p = F.P(u, 0, 0.1);
      pinnacle(out, [p[0], p[2]], 0.18, 21, 21.7, 23.2, L, { crockets: 2 });
      for (const s of [-1, 1]) {
        const q = F.P(u + s * 1.5, 0, 0.3);
        pinnacle(out, [q[0], q[2]], 0.2, 14, 18.8, 20.4, L, { crockets: 2 });
      }
    }
  }
  flat(out, 'glass', Fs.F, -3.2, 1.2, 8, 10.6, L < 2 ? 0.12 : 0.05, GLASS);
  if (L > 1) {
    for (let k = 0; k <= 4; k++) fbox(out, 'trim', Fs.F, -3.27 + k * 1.1, -3.13 + k * 1.1, 8, 10.6, -0.02, 0.14, TRIM);
    for (const y of [7.8, 9.5, 10.6]) fbox(out, 'trim', Fs.F, -3.4, 1.4, y, y + 0.16, -0.02, 0.17, TRIM, { bottom: true });
    pane(out, Fs.F, 3.6, 8.2, 1.4, 2.2, L, { cross: true });
  }
  for (const [x, y, z, a] of [[32.6, 21.6, 14.2, [0.54, -0.84]], [28.4, 20.6, 21, [0.54, -0.84]]]) hatch(out, x, y, z, a.map((v) => -v), 1, L);
}

/** The gate building toward the south court. */
function gate(out, L) {
  const G = [[15.7, 29.2], [20.1, 36.9], [27.8, 32.4], [23.4, 24.8]];
  extrude(out, 'stone', G, DEEP, 16.9, STONE);
  roof(out, 'copper', G, 17, [[19.4, 20.5, 29.4], [23.6, 20.5, 32.6]].map(([x, y, z]) => [x + 0.2, y, z]), COPPER, L, 0.5);
  if (L < 1) return;
  const { F, h } = wall(G[0], G[1]);
  machicolation(out, F, h, 13.2, 16.7, 0.4, L);
  win(out, F, 0.6, 3, 3, 3.9, L, { round: true, pane: 'door', glass: WOOD, fw: 0.45, fd: 0.22 });
  for (const u of [0.6, 3.6]) twin(out, F, u, 9.4, 1.8, L);
  twin(out, F, -2.8, 9.4, 1.6, L);
}

/** Chapel with its balustraded parapet, slate roof and fleche, and the low wing beside it. */
function chapel(out, L) {
  const C = [[22.3, 42.8], [12.3, 49.3], [23, 61.7], [30.7, 52.5]],
    ends = [[16.4, 22.9, 45.9], [24.4, 22.9, 54.6]];
  extrude(out, 'stone', C, DEEP, 14.4, STONE);
  roof(out, 'slate', grow(C, L ? -0.5 : 0), 14.7, ends, SLATE, L, 0);
  // Upright gable to the north-west.
  const [Fnw, Fsw, Fse, Fne] = [wall(C[0], C[1]), wall(C[1], C[2]), wall(C[2], C[3]), wall(C[3], C[0])];
  slab(out, 'stone', Fnw.F, [[-Fnw.h, 14], [Fnw.h, 14], [Fnw.h, 15.4], [0.5, 23.6], [-0.5, 23.6], [-Fnw.h, 15.4]], -0.6, 0.02, STONE);
  if (L > 0) for (const { F, h } of [Fsw, Fse, Fne]) {
    fbox(out, 'stone', F, -h, h, 13.9, 14.5, -0.6, 0.3, STONE, { bottom: true });
    rail(out, F, -h, h, 14.5, 1.1, 0.25, L, { step: 0.5, piers: 4.2, color: STONE });
    if (L > 1) {
      fbox(out, 'trim', F, -h, h, 13.55, 13.9, -0.05, 0.18, TRIM, { bottom: true });
      fbox(out, 'trim', F, -h, h, 2.6, 2.9, -0.05, 0.16, TRIM, { bottom: true });
    }
  }
  if (L > 0) for (const [x, z] of grow(C, 0)) pinnacle(out, [x, z], 0.36, 14, 16.6, 18.4, L, { color: STONE, crockets: 3 });
  // Windows: paired lights on the sides, the tall traceried window to the south-east.
  if (L > 0) win(out, Fse.F, 0.4, 4, 3.3, 7.8, L, { lights: 4, fw: 0.45, fd: 0.24, steps: pick(L, 1, 2, 3, 6) });
  if (L > 0) for (const u of [-1.8, 2.8, 6.2]) win(out, Fsw.F, u, 5, 1.35, 5.2, L, { lights: 2, fw: 0.32, fd: 0.2 });
  if (L > 0) for (const u of [-3.8, 0.4]) win(out, Fne.F, u, 5, 1.35, 5.2, L, { lights: 2, fw: 0.32, fd: 0.2 });
  if (L > 1) {
    oculus(out, Fnw.F, 0, 18.6, 0.8, L, {});
    for (const [F, us] of [[Fsw.F, [-1.8, 2.8, 6.2]], [Fse.F, [-3.4, 4]]]) for (const u of us) pane(out, F, u, 0.6, 0.7, 1, L);
  }
  // Fleche.
  const f = [20.3, 50.2],
    n = pick(L, 4, 6, 8, 8);
  lathe(out, 'copper', f, [[20.8, 1, 1], [24.4, 0.85, 0.85]], n, COPPER);
  lathe(out, 'copper', f, [[24.3, 1.05, 1.05], [26.8, 0.62, 0.62], [33.4, 0.08, 0.08]], n, COPPER);
  rod(out, f, 33.2, 36, 0.16, L);
  if (L > 1) for (const { F } of around(f, 0.86, 4, Math.PI / 4)) win(out, F, 0, 22.8, 0.5, 1.5, 2, { fw: 0.08, fd: 0.08, slot: 'copper', frame: COPPER, steps: 2 });
  if (L === 3) for (const { F } of around(f, 0.95, 4)) {
    const p = F.P(0, 0, 0.12);
    pinnacle(out, [p[0], p[2]], 0.12, 22.4, 25, 26.6, 2, { slot: 'copper', color: COPPER });
  }
  // Low wing on the court side, its west end three-sided.
  const S = [[23.2, 42.2], [20.1, 36.9], [1.4, 47.7], [5.1, 53.6], [12.3, 49.3]];
  extrude(out, 'stone', S, DEEP, 10.4, STONE);
  roof(out, 'copper', S, 10.6, [[22.4, 14, 42], [12, 14, 48.7], [8, 13, 49.6]], COPPER, L, 0.45);
  if (L > 0) {
    const s1 = wall([1.4, 47.7], [5.1, 53.6]),
      s2 = wall([5.1, 53.6], [12.3, 49.3]),
      s3 = wall([20.1, 36.9], [1.4, 47.7]);
    for (const [w2, us] of [[s1, [-1.6, 1.8]], [s2, [-1.6]], [s3, [-7, -2.6, 1.8, 6.4]]]) for (const u of us) {
      win(out, w2.F, u, 6.6, 1, 1.9, L, { round: true, fw: 0.22, fd: 0.14 });
      if (w2 !== s3) pane(out, w2.F, u, 2, 1.1, 1.4, L, { cross: true });
    }
    pane(out, s3.F, 4.2, 3, 1.2, 2.3, L, { slot: 'door', color: WOOD });
  }
  // Round terrace at the foot of the chapel.
  const t = [28.4, 59],
    m = pick(L, 6, 8, 16, 24);
  lathe(out, 'stone', t, [[DEEP, 6.6, 6.6], [2.2, 5.3, 5.3]], m, WEATHERED);
  if (L > 0) {
    for (const { F, h } of around(t, 5.1, m)) fbox(out, 'stone', F, -h - 0.05, h + 0.05, 2.1, 3.1, -0.4, 0.05, WEATHERED);
    lathe(out, 'copper', t, [[2.2, 2.4, 2.4], [2.9, 2, 2], [3.6, 0.3, 0.3]], pick(L, 6, 8, 12, 16), COPPER);
  }
}

/** Great hall under glazed tiles, its terraces, the loggia and the corner turret. */
function hall(out, L) {
  const K = [[13.4, 23.6], [10.7, 19.2], [2.2, 21.2], [-3.6, 22.9], [-8.2, 19.3], [-28.9, 30.6], [-21.9, 42.2], [-20.7, 43.3], [-8, 36], [10.8, 25.1]];
  extrude(out, 'stone', K, DEEP, 15, STONE, { topSlot: 'trim', topColor: PAVING });
  extrude(out, 'stone', [[-8.2, 19.3], [-11.5, 14.7], [-27, 21.5], [-32.4, 25.3], [-28.9, 30.6]], DEEP, 14.6, STONE, { topSlot: 'door', topColor: rgb('a08c76') });
  const H = [[-8.1, 20.2], [-27.2, 31.3], [-20.7, 41.9], [-1.8, 30.8]],
    ridge = [[-5.2, 27.6, 25.5], [-17.6, 27.6, 32.9]];
  extrude(out, 'stone', H, 14, 17, STONE);
  roof(out, 'tile', H, 17, ridge, GLAZED, L, 0.25);
  const Fe = wall(H[3], H[0]);
  crow(out, facade(...shift(Fe.F, 0.3)), Fe.h, 14, 17, 27.6, L);
  // Pale hip and the orange pattern along the ridge.
  const lift = ([x, y, z]) => [x, y + 0.1, z],
    mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    a = [-27.5, 16.85, 31.3],
    b = [-20.7, 16.85, 42.2],
    top = ridge[1];
  const off = (p) => [p[0] - 0.1, p[1] + 0.05, p[2] + 0.06];
  up(out, 'tile', off(a), off(b), off(mix(mix(a, b, 0.5), top, 0.62)), PALE);
  if (L > 0) for (const e of [[-1.8, 17, 30.8], [-8.1, 17, 20.2]]) {
    const w = e[2] > 25 ? [-20.7, 17, 41.9] : [-27.2, 17, 31.3],
      P = lift(ridge[0]),
      Q = lift(ridge[1]),
      down = (s, t) => lift(mix(mix(ridge[0], ridge[1], s), mix(e, w, s), t)),
      k = pick(L, 1, 1, 6, 12);
    up(out, 'tile', P, Q, down(1, 0.1), ORANGE);
    up(out, 'tile', P, down(1, 0.1), down(0, 0.1), ORANGE);
    if (L > 1) for (let i = 0; i < k; i++) up(out, 'tile', down(i / k, 0.1), down((i + 1) / k, 0.1), down((i + 0.5) / k, 0.24), ORANGE);
  }
  if (L > 0) chimney(out, -24.6, 27.6, 14, 21.4, 0.9, L);
  if (L > 0) chimney(out, -12.6, 21.4, 14, 22.6, 0.9, L);
  // Battlements over the south court and the west front.
  for (const [p, q] of [[[-20.7, 43.3], [-8, 36]], [[-8, 36], [10.8, 25.1]], [[-28.9, 30.6], [-21.9, 42.2]], [[-32.4, 25.3], [-28.9, 30.6]], [[10.8, 25.1], [13.4, 23.6]]]) {
    const { F, h } = wall(p, q);
    if (L > 0) fbox(out, 'stone', F, -h, h, 14.8, 15.7, -0.5, 0.05, STONE);
    merlons(out, F, h, 15.7, 0.05, L);
    if (L > 1) fbox(out, 'trim', F, -h, h, 14.3, 14.6, -0.1, 0.16, TRIM, { bottom: true });
  }
  const Fs = wall([-20.7, 43.3], [-8, 36]).F,
    Ft = wall([-8, 36], [10.8, 25.1]).F;
  if (L > 0) {
    for (const u of [-5, -1.4, 2.2, 5.8]) for (const y of [11, 6.6]) pane(out, Fs, u, y, 1.1, 1.7, L, { cross: true });
    for (const u of [-8, -4.4, -0.8, 2.8]) pane(out, Ft, u, 11, 1.1, 1.7, L, { cross: true });
    win(out, Ft, 8, 3, 2.4, 3.6, L, { round: true, pane: 'door', glass: WOOD, fw: 0.35 });
  }
  // Loggia: a solid storey, wooden posts and a copper lean-to against the hall block.
  const o = [[-35.3, 25.3], [-28.2, 36.4]],
    Fo = wall(o[0], o[1]);
  extrude(out, 'stone', [[-32.4, 25.3], o[0], o[1], [-25.2, 36.6], [-28.9, 30.6]], DEEP, 5.2, STONE, { topSlot: 'door', topColor: rgb('a08c76') });
  const e0 = Fo.F.P(-Fo.h, 9.4, 0.5),
    e1 = Fo.F.P(Fo.h, 9.4, 0.5),
    b0 = Fo.F.P(-Fo.h, 12, -2.6),
    b1 = Fo.F.P(Fo.h, 12, -2.6);
  quad4(out, 'copper', e0, e1, b1, b0, COPPER);
  if (L > 1) quad4(out, 'copper', ...[b0, b1, e1, e0].map(([x, y, z]) => [x, y - 0.12, z]), COPPER);
  if (L > 0) {
    const m = pick(L, 0, 3, 6, 6);
    for (let k = 0; k <= m; k++) fbox(out, 'door', Fo.F, -Fo.h + 0.1 + (k * (2 * Fo.h - 0.4)) / m, -Fo.h + 0.3 + (k * (2 * Fo.h - 0.4)) / m, 5.2, 9.4, -0.3, -0.1, WOOD);
    fbox(out, 'door', Fo.F, -Fo.h, Fo.h, 5.2, 6.2, -0.24, -0.16, WOOD);
    if (L > 1) fbox(out, 'door', Fo.F, -Fo.h, Fo.h, 9.1, 9.35, -0.32, -0.08, WOOD, { bottom: true });
    for (let k = 0; k < 5; k++) twin(out, Fo.F, -Fo.h + 1.5 + k * 2.6, 1.6, 1.5, L);
    const Fb = wall([-32.4, 25.3], [-28.9, 30.6]).F;
    for (const u of [-1.6, 1.6]) pane(out, Fb, u, 12.6, 1, 1.4, L);
  }
  // Corner turret.
  if (L < 1) return extrude(out, 'stone', [[-19.8, 41.5], [-19.8, 49.5], [5.1, 53.6], [22, 38], [10, 24]], DEEP, 3, WEATHERED);
  const T = [[-28.2, 36.4], [-26.8, 38.6], [-21.9, 43.4], [-18.7, 42.4], [-19.8, 40], [-25.2, 34.6]];
  extrude(out, 'stone', T, DEEP, 12.6, STONE);
  if (L > 0) roof(out, 'tile', grow(T, -0.7), 12.8, [[-23.4, 14.6, 39.6]], GLAZED, L, 0);
  for (const { F, h } of line([T[0], T[1], T[2], T[3]])) {
    if (L > 0) fbox(out, 'stone', F, -h, h, 12.2, 13.4, -0.45, 0.12, STONE, { bottom: true });
    merlons(out, F, h, 13.4, 0.12, L);
    if (h > 1.6) for (const y of [8.8, 3.6]) pane(out, F, 0, y, 1.3, 1.8, L, { cross: true });
  }
  // Rock and retaining wall under the south court, and its floor.
  const D = [[-19.8, 41.5], [-22.7, 44.1], [-19.8, 49.5], [-7.8, 52.4], [2.1, 52.9], [5.1, 53.6], [10, 50], [22, 38], [18, 26], [10, 24]];
  extrude(out, 'stone', D, DEEP, 3, WEATHERED, { topSlot: 'trim', topColor: PAVING });
  for (const { F, h } of line([D[1], D[2], D[3], D[4], D[5]])) rail(out, F, -h, h, 3, 1, 0.05, L, { step: 0.55, piers: 3.4, color: CAP });
  if (L < 1) return;
  const f = [[-24.4, 44.6], [-21, 51.4], [-8.2, 54.4], [2, 55], [11, 57.4], [21.6, 64.2]],
    r0 = f.map(([x, z], i) => [x - 0.6 + (i % 2) * 0.8, z + 1.4 - (i % 3) * 0.5, DEEP]),
    r1 = f.map(([x, z], i) => [x + (i % 2) * 0.5, z - 0.2 - (i % 3) * 0.5, -3.4 + (i % 2)]),
    r2 = [[-22, 43.8], [-19.4, 48.8], [-7.6, 51.8], [2, 52.2], [11, 52], [21.8, 60.4]].map(([x, z], i) => [x, z, -0.6 + (i % 3) * 0.5]);
  loft(out, [r0, r1, r2], ROCK, false);
}

/** West bastion, curtain wall and the floor of the north court. */
function westSide(out, L) {
  const n = pick(L, 6, 9, 16, 28);
  lathe(out, 'stone', B, L ? [[DEEP, 6.7, 6.7], [-2, 5.8, 5.8], [15, 5.8, 5.8]] : [[DEEP, 6, 6], [17.8, 6, 6]], n, STONE);
  if (L > 0) lathe(out, 'stone', B, [[14.3, 5.8, 5.8], [14.6, 6.25, 6.25], [17.8, 6.25, 6.25]], n, STONE);
  lathe(out, 'copper', B, [[17.5, 6.8, 6.8], [19.7, 4.3, 4.3]], n, COPPER);
  lathe(out, 'stone', B, [[18, 4.2, 4.2], [22.6, 4.2, 4.2]], n, STONE);
  lathe(out, 'tile', B, [[22.4, 4.6, 4.6], [25.6, 3.2, 3.2], [28.4, 1.3, 1.3], [30, 0.1, 0.1]].filter((_, k) => L || k % 3 === 0), n, GLAZED);
  rod(out, B, 29.8, 32, 0.2, L);
  if (L > 1) {
    lathe(out, 'copper', B, [[17.25, 6.75, 6.75], [17.5, 6.8, 6.8]], n, COPPER, { capBottom: true, capTop: false });
    lathe(out, 'tile', B, [[22.2, 4.55, 4.55], [22.4, 4.6, 4.6]], n, GLAZED, { capBottom: true, capTop: false });
    for (const { F } of around(B, 5.75, L === 3 ? 34 : 17)) fbox(out, 'trim', F, -0.2, 0.2, 13.2, 14.6, -0.1, 0.44, TRIM, { bottom: true });
    for (const { F } of around(B, 4.15, 8, 0.2)) pane(out, F, 0, 20.4, 0.5, 1, L);
  }
  // Stepped wall and chimney standing against the drum.
  const g = facade([B[0] + 3.4, B[1] + 1], [-0.35, -0.94]);
  if (L > 0) [[0, 27.6], [1, 26.2], [2, 24.8], [3, 23.2]].slice(L < 2 ? 2 : 0).forEach(([k, Y]) => fbox(out, 'stone', g, -1 - k * 0.8, 1 + k * 0.8, 19, Y, -0.55 + k * 0.01, 0.55 - k * 0.01, STONE));
  chimney(out, B[0] + 3.2, B[1] + 1.6, 26, 29.6, 0.8, L);
  if (L > 0) for (const a of [1.75, 2.35, 2.95, 3.6]) {
    const F = facade([B[0] + 5.78 * Math.cos(a), B[1] + 5.78 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    for (const y of [10, 5.4]) pane(out, F, 0, y, 1.1, 1.6, L, { cross: true });
  }
  // Curtain with its wall walk and small corbelled turrets.
  const o = [[-20.1, -32.4], [-27.2, -27.3], [-37.4, 15.1]],
    i = [[-28.2, 13.1], [-23.2, -6.9], [-19.7, -18.3], [-19.8, -25.8]];
  extrude(out, 'stone', [...o, ...i], DEEP, 6.5, STONE, { topSlot: 'trim', topColor: PAVING });
  for (const { F, h } of line(o)) {
    if (L > 0) fbox(out, 'stone', F, -h, h, 6.2, 7.6, -0.6, 0.05, STONE);
    merlons(out, F, h, 7.6, 0.05, L, { w: 1.3, gap: 0.9 });
  }
  if (L > 0) for (const { F, h } of line(i)) fbox(out, 'stone', F, -h, h, 6.2, 7.5, -0.35, 0.02, STONE);
  if (L > 0) {
    const { F, h } = wall(o[1], o[2]);
    for (let k = 0; k < 5; k++) {
      const p = F.P(-h + 6 + k * 8, 0, 0.05);
      lathe(out, 'stone', [p[0], p[2]], (L < 2 ? [[2, 0.9, 0.9], [5.4, 1.05, 1.05]] : [[1.4, 0.2, 0.2], [3, 1.05, 1.05], [5.4, 1.05, 1.05]]), pick(L, 0, 4, 10, 14), STONE);
      lathe(out, 'trim', [p[0], p[2]], [[5.3, 1.25, 1.25], [6.5, 0.1, 0.1]], pick(L, 0, 4, 10, 14), CAP);
      if (L > 1) pane(out, facade(...shift(F, 1.1)), -h + 6 + k * 8, 3.8, 0.35, 0.9, 2);
    }
    if (L > 1) for (const { F: G, h: k } of line(i.slice(0, 3))) for (const u of [-k / 2, k / 2]) win(out, G, u, 0, 2.4, 3.4, L, { round: true, pane: 'door', glass: WOOD, fw: 0.3 });
  }
  // Court floor between the ranges, with the small yard beside the north-east tower.
  extrude(out, 'trim', [...i.slice().reverse(), [-27, 21.5], [-11.5, 14.7], [28, 2], [41.8, 0.6], [26.4, -26], [27.7, -31.5], [18.4, -33], [18.4, -26]], DEEP + 3, 0.06, PAVING);
  // Little court between the high castle and the south-east wing.
  extrude(out, 'trim', [[10.7, 19], [13.4, 23.6], [16, 29.4], [24, 25], [33.4, 9.3], [21, 8.3]], DEEP, 6, PAVING);
}

function model(out, L) {
  palace(out, L);
  towers(out, L);
  upperCourt(out, L);
  north_(out, L);
  east_(out, L);
  southEast(out, L);
  gate(out, L);
  chapel(out, L);
  hall(out, L);
  westSide(out, L);
}

const draw = (L) => (out) => model(out, L);
export const raw = { skyline: draw(0), district: draw(1), street: draw(2), closeup: draw(3) };
const over = [...new Set(OVER)];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
