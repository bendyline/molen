/**
 * Rijksmuseum, Amsterdam: Pierre Cuypers' museum of 1885 in red brick with stone bands, seen on both of
 * its faces. The city front (-Z) has the two tall slate-roofed towers beside the central block with its
 * three great windows and gable, two wings with dormers and the high corner pavilions; the Museumplein
 * side (+Z) has the Night Watch bay with the great arch between two square towers, tiled pictures and
 * glazed roofs. The passage under the building is open from side to side.
 *
 * Frame (footprint.json): the origin lies on the passage between the two glass courts, +X runs along the
 * front (southeast) and +Z to Museumplein. Plan and roof heights are the mapped building parts; storeys
 * and bays are read from the photographs listed in reference-observations.json. One recipe draws four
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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.78 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const OVER = ['trim', 'glass', 'door', 'iron'];

const BRICK = rgb('a67a6b'),
  BRICK_RED = rgb('b36c56'),
  STONE = rgb('c4bdae'),
  TRIM = rgb('dccfb4'),
  RELIEF = rgb('cbbb98'),
  CAP = rgb('b8b2a4'),
  SLATE = rgb('70767d'),
  SLATE_DARK = rgb('5f656c'),
  SKY = rgb('8fb3b4'),
  COURT = rgb('9fb0b2'),
  GLASS = rgb('4a565c'),
  DOOR = rgb('4d3427'),
  DARK = rgb('2f2b29'),
  IRON = rgb('8b8f92'),
  GREEN = rgb('5d7768'),
  GOLD = rgb('caa24a');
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
const side = (s, x) => facade([s * x, 0], [0, -s]); // u = -s * z

/** A pyramid with its top cut off. */
function frustum(out, slot, [x, z], [a, b], [c, d], y, Y, color, top = true) {
  const lo = [[x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b]],
    hi = [[x - c, Y, z + d], [x + c, Y, z + d], [x + c, Y, z - d], [x - c, Y, z - d]];
  for (let i = 0; i < 4; i++) quad4(out, slot, lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], color);
  if (top) quad4(out, slot, ...hi, color);
}

/** Pale stone bands round a wall, u0..u1. */
function bands(out, F, u0, u1, ys, L, h = 0.3) {
  if (L < 1) return;
  for (const y of ys)
    if (L === 3) fbox(out, 'trim', F, u0, u1, y, y + h, -0.05, 0.07, TRIM, { bottom: true });
    else flat(out, 'trim', F, u0, u1, y, y + (L === 1 ? h * 2 : h), 0.12, TRIM);
}

/** Alternating corner stones on both ends of a wall. */
function quoins(out, F, u0, u1, y0, y1, L, color = STONE) {
  if (L < 2) return;
  if (L === 2) {
    flat(out, 'trim', F, u0, u0 + 0.7, y0, y1, 0.1, color);
    flat(out, 'trim', F, u1 - 0.7, u1, y0, y1, 0.1, color);
    return;
  }
  const n = Math.round((y1 - y0) / 0.75),
    h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.55 : 0.95;
    flat(out, 'trim', F, u0, u0 + w, y0 + i * h, y0 + (i + 0.86) * h, 0.08, color);
    flat(out, 'trim', F, u1 - w, u1, y0 + i * h, y0 + (i + 0.86) * h, 0.08, color);
  }
}

/** A stone cross window under a relief in a round arch. */
function cross(out, F, u, y, w, h, L, { head = true, glass = GLASS, split = 0.6 } = {}) {
  const a = w / 2;
  if (L === 0) return;
  flat(out, 'trim', F, u - a - 0.25, u + a + 0.25, y - 0.2, y + h + 0.2, L === 3 ? 0.06 : 0.1, TRIM);
  flat(out, 'glass', F, u - a, u + a, y, y + h, L === 3 ? 0.1 : 0.16, glass);
  if (head && L > 1) {
    const arc = roundArch(a + 0.2, L === 3 ? 8 : 4),
      rise = 0.75;
    fan(out, 'trim', arc.slice().reverse().map(([x, v]) => F.P(u + x, y + h + 0.2 + v * rise, 0.09)), RELIEF);
    if (L === 3) {
      const big = roundArch(a + 0.5, 8);
      for (let i = 0; i + 1 < arc.length; i++)
        quad4(out, 'trim', ...[big[i], arc[i], arc[i + 1], big[i + 1]].map(([x, v]) => F.P(u + x, y + h + 0.2 + v * rise, 0.16)), TRIM);
    }
  }
  if (L < 2) return;
  if (L === 2) {
    flat(out, 'trim', F, u - 0.09, u + 0.09, y, y + h, 0.22, TRIM);
    flat(out, 'trim', F, u - a, u + a, y + h * split - 0.09, y + h * split + 0.09, 0.22, TRIM);
    return;
  }
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * a - 0.12, u + s * a + 0.12, y, y + h, 0.02, 0.24, TRIM);
  fbox(out, 'trim', F, u - 0.08, u + 0.08, y, y + h, 0.08, 0.22, TRIM);
  fbox(out, 'trim', F, u - a, u + a, y + h * split - 0.08, y + h * split + 0.08, 0.08, 0.2, TRIM, { bottom: true });
  fbox(out, 'trim', F, u - a - 0.25, u + a + 0.25, y - 0.28, y, 0, 0.34, STONE, { bottom: true });
  fbox(out, 'trim', F, u - a - 0.25, u + a + 0.25, y + h, y + h + 0.22, 0, 0.28, TRIM, { bottom: true });
}

/** The tall round-headed window of the front, its head filled with three rounds. */
function great(out, F, u, y, w, h, L) {
  const a = w / 2,
    spring = y + h - a;
  win(out, F, u, y, w, h, L, { round: true, fw: 0.5, fd: 0.3, steps: pick(L, 1, 2, 4, 8) });
  if (L < 2) return;
  for (const s of [-1, 0, 1]) {
    const m = u + (s * w) / 6 + (s === 0 ? 0 : 0);
    if (s === 0) continue;
    if (L === 3) fbox(out, 'trim', F, m - 0.12, m + 0.12, y, spring, 0.04, 0.26, TRIM);
    else flat(out, 'trim', F, m - 0.12, m + 0.12, y, spring, 0.18, TRIM);
  }
  for (const t of [0.36, 0.68, 1]) {
    const q = y + (spring - y) * t;
    if (L === 3) fbox(out, 'trim', F, u - a, u + a, q - 0.08, q + 0.08, 0.04, 0.2, TRIM, { bottom: true });
    else if (t === 1) flat(out, 'trim', F, u - a, u + a, q - 0.1, q + 0.1, 0.18, TRIM);
  }
  if (L === 3) for (const [du, dv, r] of [[-w / 3, 0.65, w / 7.5], [w / 3, 0.65, w / 7.5], [0, 0.65, w / 7.5], [0, a * 0.72, w / 6.6]]) {
    const at = (q, i, b = (i * Math.PI) / 6) => F.P(u + du + q * Math.cos(b), spring + dv + q * Math.sin(b), 0.2);
    for (let i = 0; i < 12; i++) quad4(out, 'trim', at(r - 0.13, i), at(r, i), at(r, i + 1), at(r - 0.13, i + 1), TRIM);
  }
}

/** A brick range with its long side on a facade and a slate roof along it. */
function range(out, F, u0, u1, depth, eave, ridge, L, { ends = [false, false], mid = depth / 2, over = 0.45 } = {}) {
  fbox(out, 'brick', F, u0, u1, -1.2, eave, -depth, 0, BRICK);
  const k = (ridge - eave) / mid,
    lo = eave - over * k;
  quad4(out, 'slate', F.P(u0, lo, over), F.P(u1, lo, over), F.P(u1, ridge, -mid), F.P(u0, ridge, -mid), SLATE);
  quad4(out, 'slate', F.P(u1, eave, -depth), F.P(u0, eave, -depth), F.P(u0, ridge, -mid), F.P(u1, ridge, -mid), SLATE);
  if (ends[0]) tri(out, 'brick', F.P(u0, eave, -depth), F.P(u0, eave, 0), F.P(u0, ridge, -mid), BRICK);
  if (ends[1]) tri(out, 'brick', F.P(u1, eave, 0), F.P(u1, eave, -depth), F.P(u1, ridge, -mid), BRICK);
  if (L > 0) fbox(out, 'trim', F, u0, u1, eave - 0.9, eave - 0.1, 0, 0.42, TRIM, { bottom: true });
  if (L > 1) beam(out, 'iron', F.P(u0, ridge + 0.25, -mid), F.P(u1, ridge + 0.25, -mid), 0.12, 0.55, IRON);
  if (L === 3) for (let u = u0 + 0.6; u < u1; u += 0.3 + 1.1) fbox(out, 'trim', F, u, u + 0.3, eave - 1.35, eave - 0.9, 0, 0.3, RELIEF, { bottom: true });
}

/** A strip of roof glazing lying on a slope from eaves to ridge. */
function skylight(out, F, u0, u1, eave, ridge, mid, t0, t1, L, bars = 4) {
  if (L < 1) return;
  const at = (u, t, up) => F.P(u, eave + (ridge - eave) * t + up, -mid * t + up * 0.6);
  quad4(out, 'glass', at(u0, t0, 0.12), at(u1, t0, 0.12), at(u1, t1, 0.12), at(u0, t1, 0.12), SKY);
  if (L < 3) return;
  for (let i = 0; i <= bars; i++) {
    const u = u0 + ((u1 - u0) * i) / bars;
    beam(out, 'iron', at(u, t0, 0.16), at(u, t1, 0.16), 0.12, 0.12, SLATE_DARK);
  }
  for (const t of [t0, (t0 + t1) / 2, t1]) beam(out, 'iron', at(u0, t, 0.16), at(u1, t, 0.16), 0.12, 0.12, SLATE_DARK);
}

/** A stone dormer with a crow-stepped look: pointed gable, window and little roof. */
function dormer(out, F, u, y, w, h, back, L, d = 0.1) {
  if (L < 1) return;
  const a = w / 2,
    top = y + h + a * 1.35;
  if (L === 1) {
    slab(out, 'trim', F, [[u - a, y], [u + a, y], [u + a, y + h], [u, top], [u - a, y + h]], -back, d, TRIM, { back: false, edge: 'slate', edgeColor: SLATE });
    return;
  }
  slab(out, 'trim', F, [[u - a, y], [u + a, y], [u + a, y + h], [u, top], [u - a, y + h]], -0.3, d, TRIM);
  for (const s of [-1, 1]) {
    const p = [F.P(u + s * (a - 0.05), y, -0.25), F.P(u + s * (a - 0.05), y, -back), F.P(u + s * (a - 0.05), y + h, -back), F.P(u + s * (a - 0.05), y + h, -0.25)];
    quad4(out, 'slate', ...(s > 0 ? p : p.reverse()), SLATE_DARK);
    const r = [F.P(u + s * (a + 0.1), y + h - 0.2, -0.2), F.P(u + s * (a + 0.1), y + h - 0.2, -back), F.P(u, top - 0.15, -back - 1), F.P(u, top - 0.15, -0.2)];
    quad4(out, 'slate', ...(s > 0 ? r : r.reverse()), SLATE);
  }
  cross(out, facade(...shift(F, d)), u, y + 0.35, w * 0.58, h - 0.35, L, { head: L === 3, split: 0.62 });
  if (L === 3) bud(out, 'trim', F.P(u, top + 0.3, -0.1), 0.22, 0.45, STONE);
}
const shift = (F, d) => {
  const p = F.P(0, 0, d);
  return [[p[0], p[2]], F.along];
};

/** A small slate vent with striped shutter. */
function vent(out, F, u, y, d, L) {
  if (L < 3) return;
  fbox(out, 'slate', F, u - 0.4, u + 0.4, y, y + 0.9, d - 1.4, d + 0.25, SLATE_DARK);
  flat(out, 'trim', F, u - 0.28, u + 0.28, y + 0.12, y + 0.8, d + 0.3, TRIM);
  const p = F.P(u, 0, d - 0.35);
  pyramid(out, 'slate', [p[0], p[2]], [0.55, 0.55], y + 0.9, y + 1.9, SLATE_DARK);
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
    bud(out, 'iron', [p[0], y + tall * 0.7, p[1]], 0.28, 0.3, GOLD);
    const n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.8));
    for (let j = 1; j < n; j++) bud(out, 'iron', [p[0] + ((q[0] - p[0]) * j) / n, y + 0.45, p[1] + ((q[1] - p[1]) * j) / n], 0.14, 0.5, IRON);
  });
}

const STRIPES = [5.2, 7, 9.2, 12, 14.4, 16.9];

/** City front, one half: s = 1 is the clock tower side. */
function frontTower(out, s, L) {
  const c = [s * 15.35, -32.3],
    a = 5.35,
    b = 7.3,
    F = north(-39.6),
    u = -c[0],
    EAVE = 34;
  abox(out, 'brick', [c[0] - a, -1.2, c[1] - b], [c[0] + a, EAVE, c[1] + b], BRICK, { bottom: false });
  if (L > 0) {
    abox(out, 'stone', [c[0] - a - 0.12, -1.2, c[1] - b - 0.12], [c[0] + a + 0.12, 2.2, c[1] + b], STONE, { bottom: false });
    abox(out, 'trim', [c[0] - a - 0.3, EAVE - 1.5, c[1] - b - 0.3], [c[0] + a + 0.3, EAVE - 0.6, c[1] + b + 0.3], RELIEF);
    abox(out, 'trim', [c[0] - a - 0.6, EAVE - 0.6, c[1] - b - 0.6], [c[0] + a + 0.6, EAVE, c[1] + b + 0.6], TRIM);
  }
  const outer = side(s, 20.7),
    inner = side(-s, -10);
  const all = [[F, u - a, u + a], [outer, -s * c[1] - b, -s * c[1] + b], [inner, s * c[1] - b, s * c[1] + b]];
  all.forEach(([G, p, q], k) => {
    const low = k === 0 ? 0 : k === 1 ? 19 : 25;
    bands(out, G, p, q, [...(k === 0 ? STRIPES.slice(0, 3) : []), ...[12, 14.4, 16.9, 19.3, 21.7].filter((y) => k === 0 || (k === 1 && y > 19)), 24, 27, 31.4], L);
    quoins(out, G, p, q, Math.max(2.2, low), 32.4, L);
    const m = (p + q) / 2;
    if (L > 0) flat(out, 'trim', G, p + 1, q - 1, 24.4, 26.8, 0.1, RELIEF);
    if (L > 1) for (let i = 0; i <= 5; i++) flat(out, 'trim', G, p + 1 + ((q - p - 2) * i) / 5 - 0.12, p + 1 + ((q - p - 2) * i) / 5 + 0.12, 24.4, 26.8, 0.18, TRIM);
    for (const t of [-3, 0, 3]) cross(out, G, m + t * (k ? 1.15 : 1), 27.4, 1.7, 2.7, L);
  });
  great(out, F, u, 10.9, 5, 11.6, L);
  if (L > 0) {
    cross(out, F, u, 6.6, 2.6, 1.9, L, { head: false });
    flat(out, 'door', F, u - 1.5, u + 1.5, 0.2, 4.6, 0.2, DOOR);
    // Green iron canopy of the entrance.
    fbox(out, 'iron', F, u - 4.4, u + 4.4, 5, 5.45, 0, 3.4, GREEN, { bottom: true });
    if (L > 1) for (const t of [-4.2, 0, 4.2]) beam(out, 'iron', F.P(u + t, 0, 3.2), F.P(u + t, 5.1, 3.2), 0.18, 0.18, GREEN);
  }
  // Roof: a steep skirt, the main hip, a second one and the needle.
  frustum(out, 'slate', c, [a + 0.5, b + 0.5], [4.55, 6.2], EAVE, 37, SLATE);
  frustum(out, 'slate', c, [4.55, 6.2], [2.5, 3.1], 37, 43.4, SLATE);
  if (L > 0) abox(out, 'slate', [c[0] - 2.8, 43.3, c[1] - 3.4], [c[0] + 2.8, 43.7, c[1] + 3.4], SLATE_DARK);
  frustum(out, 'slate', c, [2.35, 2.7], [1.35, 1.45], 43.6, 46.6, SLATE);
  if (L > 0) abox(out, 'slate', [c[0] - 1.6, 46.5, c[1] - 1.7], [c[0] + 1.6, 46.8, c[1] + 1.7], SLATE_DARK);
  frustum(out, 'slate', c, [1.35, 1.35], [0.5, 0.5], 46.7, 49.2, SLATE, false);
  pyramid(out, 'slate', c, [0.5, 0.5], 49.2, 53.4, SLATE_DARK);
  if (L > 1) {
    beam(out, 'iron', [c[0], 52.4, c[1]], [c[0], 56.6, c[1]], 0.14, 0.14, IRON);
    for (const y of [50.6, 52, 53.4]) bud(out, 'iron', [c[0], y, c[1]], 0.42, 0.22, IRON);
    bud(out, 'iron', [c[0], 55.4, c[1]], 0.3, 0.3, GOLD);
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      beam(out, 'iron', [c[0] + dx * 4.6, 36.8, c[1] + dz * 6.2], [c[0] + dx * 4.6, 39.6, c[1] + dz * 6.2], 0.16, 0.16, IRON);
      bud(out, 'iron', [c[0] + dx * 4.6, 39.2, c[1] + dz * 6.2], 0.28, 0.3, IRON);
      if (L === 3) beam(out, 'iron', [c[0] + dx * 2.6, 43.5, c[1] + dz * 3.2], [c[0] + dx * 2.6, 45.2, c[1] + dz * 3.2], 0.12, 0.12, IRON);
    }
  }
  if (L > 0) {
    // Clock and bells on one tower, a hatch on the other.
    const G = north(c[1] - 7),
      w = 1.45;
    slab(out, 'trim', G, [[u - w, 35.2], [u + w, 35.2], [u + w, 39.4], [u, 41.6], [u - w, 39.4]], -2.6, 0, s > 0 ? SLATE_DARK : TRIM, { edge: 'slate', edgeColor: SLATE_DARK });
    if (s > 0) {
      flat(out, 'door', G, u - 1.25, u + 1.25, 36.6, 39.1, 0.1, DARK);
      if (L > 1) {
        for (let i = 0; i < 12; i++) {
          const t = (i * Math.PI) / 6;
          flat(out, 'trim', G, u + Math.sin(t) - 0.1, u + Math.sin(t) + 0.1, 37.85 + Math.cos(t) - 0.1, 37.85 + Math.cos(t) + 0.1, 0.16, GOLD);
        }
        beam(out, 'trim', G.P(u, 37.85, 0.18), G.P(u + 0.5, 38.4, 0.18), 0.12, 0.08, GOLD);
        beam(out, 'trim', G.P(u, 37.85, 0.2), G.P(u - 0.15, 38.75, 0.2), 0.1, 0.08, GOLD);
      }
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const p = [c[0] + dx * 2, c[1] + dz * 2.2];
        abox(out, 'slate', [p[0] - 0.75, 43.6, p[1] - 0.75], [p[0] + 0.75, 46.2, p[1] + 0.75], SLATE_DARK);
        pyramid(out, 'slate', p, [1.05, 1.05], 46.2, 48.4, SLATE);
        if (L > 1) {
          const H = facade([p[0] + dx * 0.75, p[1] + dz * 0.75], [dz, -dx]);
          flat(out, 'door', H, -0.45, 0.45, 44, 45.8, 0.05, DARK);
        }
      }
    } else {
      win(out, G, u, 36, 1.4, 3, L, { round: true, fw: 0.3, pane: 'door', glass: rgb('8c6f5c') });
    }
    if (L === 3) for (const t of [-1.9, 1.9]) vent(out, G, u + t, 40, -1.9, L);
  }
}

function frontCentre(out, L) {
  const Z = -39.1,
    F = north(Z),
    top = 24.4;
  // Above the passage the block is solid; below, only its piers stand.
  abox(out, 'brick', [-10.1, 7.4, Z], [10.1, top, -25], BRICK);
  const G = facade([0, Z], [-1, 0]);
  archWall(out, G, [-10.1, 10.1], 7.4, [[-7.3, 2.7, 5.9], [-2.2, 3.2, 6.2], [2.2, 3.2, 6.2], [7.3, 2.7, 5.9]], 0, 1.4, L, STONE);
  const mid = 7;
  quad4(out, 'slate', F.P(-10.1, top - 0.1, 0.5), F.P(10.1, top - 0.1, 0.5), F.P(10.1, 32, -mid), F.P(-10.1, 32, -mid), SLATE);
  quad4(out, 'slate', F.P(10.1, top, -14.1), F.P(-10.1, top, -14.1), F.P(-10.1, 32, -mid), F.P(10.1, 32, -mid), SLATE);
  if (L > 0) {
    fbox(out, 'trim', F, -10.1, 10.1, top - 0.8, top, 0, 0.5, TRIM, { bottom: true });
    flat(out, 'trim', F, -9.9, 9.9, 7.9, 10.3, 0.14, RELIEF);
    bands(out, F, -9.9, 9.9, [7.45, 10.35, 13.2, 15.8, 18.4, 21], L);
  }
  if (L > 1) {
    beam(out, 'iron', F.P(-10, 32.3, -mid), F.P(10, 32.3, -mid), 0.12, 0.55, IRON);
    for (const u of [-4.7, 4.7]) {
      // The two great shafts with figures beside the middle window.
      fbox(out, 'trim', F, u - 0.55, u + 0.55, 7.4, 18.5, 0, 0.8, STONE);
      const p = F.P(u, 0, 0.45);
      if (L === 3) for (let i = 0; i < 6; i++) fbox(out, 'brick', F, u - 0.57, u + 0.57, 8 + i * 0.9, 8.45 + i * 0.9, 0, 0.83, BRICK_RED);
      figure(out, [p[0], 13.6, p[2] - 0.55], 2, L);
      pinnacle(out, [p[0], p[2]], 0.42, 18.5, 20, 22.4, L, { crockets: 2, color: STONE });
    }
    for (const u of [-7.4, 7.4]) flat(out, 'trim', F, u - 1.3, u + 1.3, 19, 21.4, 0.16, RELIEF);
  }
  great(out, F, 0, 10.9, 4.7, 11.6, L);
  for (const u of [-7.4, 7.4]) cross(out, F, u, 11, 2, 5, L);
  // The gable with its reliefs and the winged Victory.
  slab(out, 'trim', F, [[-4.9, top], [4.9, top], [3.9, 26.6], [0, 32.8], [-3.9, 26.6]], -0.6, 0.25, L > 1 ? RELIEF : TRIM, { edgeColor: TRIM });
  quad4(out, 'slate', F.P(4.4, top + 0.6, -0.3), F.P(4.4, top + 0.6, -6.9), F.P(0, 32.2, -6.9), F.P(0, 32.2, -0.3), SLATE);
  quad4(out, 'slate', F.P(-4.4, top + 0.6, -6.9), F.P(-4.4, top + 0.6, -0.3), F.P(0, 32.2, -0.3), F.P(0, 32.2, -6.9), SLATE);
  if (L > 1) {
    const H = facade(...shift(F, 0.25));
    for (const u of [-1.35, 0, 1.35]) win(out, H, u, 27.4, 0.75, 2.2, L, { round: true, fw: 0.16, steps: 3 });
    for (let i = 0; i < 6; i++) flat(out, 'trim', H, -3.6 + i * 1.44 - 0.1, -3.6 + i * 1.44 + 0.1, 24.6, 26.6, 0.06, TRIM);
    for (const s of [-1, 1]) {
      beam(out, 'trim', F.P(s * 4.1, 26.4, 0.1), F.P(0, 33, 0.1), 0.7, 0.35, TRIM);
      const p = F.P(s * 5, 0, 0);
      pinnacle(out, [p[0], p[2]], 0.35, top, 25.6, 27.6, L, { crockets: 2 });
    }
    abox(out, 'trim', [-0.35, 32.4, Z - 0.35], [0.35, 34, Z + 0.35], TRIM);
    figure(out, [0, 34, Z], 2.6, L, GREEN);
    if (L === 3) for (const s of [-1, 1]) tri(out, 'iron', [0, 35.4, Z], [s * 0.35, 35, Z], [s * 0.9, 37.6, Z + 0.2], GREEN);
  }
  for (const u of [-7, 7]) vent(out, F, u, 26.6, -1.6, L);
}

/** A standing stone figure, `h` tall. */
function figure(out, [x, y, z], h, L, color = RELIEF) {
  if (L < 2) return;
  lathe(out, 'trim', [x, z], [[y, h * 0.17, h * 0.17], [y + h * 0.45, h * 0.13, h * 0.13], [y + h * 0.8, h * 0.17, h * 0.12], [y + h * 0.86, h * 0.05, h * 0.05]], L === 3 ? 8 : 5, color, { capTop: true });
  if (L === 3) bud(out, 'trim', [x, y + h * 0.93, z], h * 0.085, h * 0.1, color);
}

/** A wall standing on piers, with arched ways through it: [centre, width, height]. */
function archWall(out, F, [u0, u1], top, ways, d1, thick, L, color) {
  const d0 = d1 - thick;
  if (L === 0) return fbox(out, 'stone', F, u0, u1, -1.2, top, d0, d1, color);
  const steps = pick(L, 2, 3, 6, 12);
  let u = u0;
  for (const [c, w, h] of ways) {
    fbox(out, 'stone', F, u, c - w / 2, -1.2, top, d0, d1, color);
    const arc = roundArch(w / 2, steps).map(([x, y]) => [c + x, h - w / 2 + y]);
    for (const [d, turn] of [[d1, false], [d0, true]])
      for (let i = 0; i + 1 < arc.length; i++) {
        const q = [F.P(...arc[i], d), F.P(...arc[i + 1], d), F.P(arc[i + 1][0], top, d), F.P(arc[i][0], top, d)];
        quad4(out, 'stone', ...(turn ? q.reverse() : q), color);
      }
    const path = [[c - w / 2, 0], ...arc, [c + w / 2, 0]];
    for (let i = 0; i + 1 < path.length; i++) quad4(out, 'stone', F.P(...path[i], d1), F.P(...path[i], d0), F.P(...path[i + 1], d0), F.P(...path[i + 1], d1), color);
    if (L > 1) {
      const big = roundArch(w / 2 + 0.55, steps).map(([x, y]) => [c + x, h - w / 2 + y]);
      for (let i = 0; i + 1 < arc.length; i++) quad4(out, 'trim', F.P(...big[i], d1 + 0.1), F.P(...arc[i], d1 + 0.1), F.P(...arc[i + 1], d1 + 0.1), F.P(...big[i + 1], d1 + 0.1), TRIM);
    }
    u = c + w / 2;
  }
  fbox(out, 'stone', F, u, u1, -1.2, top, d0, d1, color);
}

function frontWing(out, s, L) {
  const F = north(-33.2),
    from = 20.7,
    to = 49.6,
    [p, q] = s > 0 ? [-to, -from] : [from, to];
  range(out, F, p, q, 18, 18.5, 26, L, { mid: 7 });
  if (L > 0) fbox(out, 'stone', F, p, q, -1.2, 2.2, -1, 0.15, STONE);
  bands(out, F, p, q, L > 1 ? [4.6, 6.4, 8.7, 9.3, 11.4, 13.4, 15.4] : [8.9], L);
  for (let i = 0; i < 5; i++) {
    const u = p + ((q - p) * (i + 0.5)) / 5;
    cross(out, F, u, 2.9, 2.1, 4.1, L);
    cross(out, F, u, 10, 2.1, 4.3, L);
    dormer(out, F, u, 18.5, 2.6, 3, 2.9, L);
    if (L > 1) cross(out, F, u, 0.7, 1, 0.9, 1);
  }
}

function pavilion(out, s, L) {
  const c = [s * 58.35, -25],
    a = 8.85,
    b = 9.85,
    EAVE = 25;
  abox(out, 'brick', [c[0] - a, -1.2, c[1] - b], [c[0] + a, EAVE, c[1] + b], BRICK, { bottom: false });
  if (L > 0) {
    abox(out, 'stone', [c[0] - a - 0.15, -1.2, c[1] - b - 0.15], [c[0] + a + 0.15, 2.2, c[1] + b + 0.15], STONE, { bottom: false });
    abox(out, 'trim', [c[0] - a - 0.45, EAVE - 0.8, c[1] - b - 0.45], [c[0] + a + 0.45, EAVE, c[1] + b + 0.45], TRIM);
  }
  frustum(out, 'slate', c, [a + 0.45, b + 0.45], [3.6, 4.2], EAVE, 35, SLATE);
  cresting(out, c, [3.6, 4.2], 35, L, 3.4);
  const walls = [
    [north(c[1] - b), -c[0], a, 1],
    [side(s, Math.abs(c[0]) + a), -s * c[1], b, 1],
    [south(c[1] + b), c[0], a, 0],
    [side(-s, -(Math.abs(c[0]) - a)), s * c[1], b, 0],
  ];
  walls.forEach(([F, m, w, shown], k) => {
    bands(out, F, m - w, m + w, shown ? (L > 1 ? [4.6, 6.4, 8.7, 9.3, 11.4, 13.4, 15.7, 16.3, 18.2, 20, 22.6] : [8.9, 16]) : [20, 22.6], L);
    quoins(out, F, m - w, m + w, shown ? 2.2 : 19.5, EAVE - 0.8, L);
    for (const t of [-5.4, 0, 5.4]) {
      if (shown) {
        cross(out, F, m + t, 2.9, 2.1, 4.1, L);
        cross(out, F, m + t, 9.9, 2.1, 4.2, L);
        cross(out, F, m + t, 17, 2.1, 4, L);
        if (L > 1) cross(out, F, m + t, 0.7, 1, 0.9, 1);
      }
      if (shown || k === 2) dormer(out, F, m + t, EAVE, 2.4, 2.8, 2.6, L);
    }
    if (L === 3 && shown) for (const t of [-2.7, 2.7]) vent(out, F, m + t, 29.5, -3.1, L);
  });
}

/** The long sides of the museum: arched windows below, tiled pictures above, roof lights. */
function sideWing(out, s, L) {
  const F = side(s, 62.3),
    [p, q] = s > 0 ? [-24.3, 15.2] : [-15.2, 24.3];
  range(out, F, p, q, 12.6, 19, 27, L);
  tiled(out, F, p, q, 6, 19, 27, 6.3, L);
}

function tiled(out, F, p, q, n, eave, ridge, mid, L) {
  if (L > 0) fbox(out, 'stone', F, p, q, -1.2, 2.2, -1, 0.15, STONE);
  bands(out, F, p, q, L > 1 ? [4.6, 6.6, 8.9, 9.5, 15.9] : [9.1, 15.8], L);
  const w = (q - p) / n;
  for (let i = 0; i < n; i++) {
    const u = p + w * (i + 0.5);
    cross(out, F, u, 3, Math.min(2.4, w * 0.45), 4.3, L);
    if (L > 0) {
      const a = Math.min(2.3, w * 0.36);
      if (L === 3) flat(out, 'trim', F, u - a - 0.22, u + a + 0.22, 10.4, 15.4, 0.06, TRIM);
      flat(out, 'trim', F, u - a, u + a, 10.6, 15.2, 0.1, rgb('c2ab86'));
      if (L === 3) {
        // The tile pictures, as standing groups in browns.
        for (let k = 0; k < 5; k++) flat(out, 'trim', F, u - a + 0.25 + k * a * 0.38, u - a + 0.25 + k * a * 0.38 + a * 0.24, 11, 12.9 + ((k * 7) % 5) * 0.28, 0.15, [rgb('9b8562'), rgb('b39a72'), rgb('8b7a60')][k % 3]);
      }
    }
    skylight(out, F, u - w * 0.42, u + w * 0.42, eave, ridge, mid, 0.24, 0.66, L);
  }
}

function southWing(out, s, L) {
  const F = south(25.4),
    // from the wall of the middle block on, so that no slot stays open between them
    [p, q] = s > 0 ? [20.7, 49.8] : [-49.8, -20.7];
  range(out, F, p, q, 10.4, 19, 27, L);
  tiled(out, F, p, q, 5, 19, 27, 5.2, L);
  if (L === 0) return;
  // The roof runs on to the ridge of the side wing, where the two slopes meet in valleys.
  const [u0, u1] = s > 0 ? [q, 55.9] : [-55.9, p];
  quad4(out, 'slate', F.P(u0, 19, 0), F.P(u1, 19, 0), F.P(u1, 27, -5.2), F.P(u0, 27, -5.2), SLATE);
  quad4(out, 'slate', F.P(u1, 19, -10.4), F.P(u0, 19, -10.4), F.P(u0, 27, -5.2), F.P(u1, 27, -5.2), SLATE);
}

function squareTower(out, [x, z], a, b, L, base = 0) {
  const EAVE = 32,
    TOP = 40.5;
  abox(out, 'brick', [x - a, -1.2, z - b], [x + a, EAVE, z + b], BRICK, { bottom: false });
  if (L > 0) {
    abox(out, 'stone', [x - a - 0.1, -1.2, z - b - 0.1], [x + a + 0.1, 2.2, z + b + 0.1], STONE, { bottom: false });
    abox(out, 'trim', [x - a - 0.3, 30.2, z - b - 0.3], [x + a + 0.3, EAVE - 0.4, z + b + 0.3], RELIEF);
  }
  abox(out, 'slate', [x - a - 0.6, EAVE - 0.45, z - b - 0.6], [x + a + 0.6, EAVE + 0.05, z + b + 0.6], CAP);
  frustum(out, 'slate', [x, z], [a + 0.35, b + 0.35], [1.5, 1.7], EAVE, TOP, SLATE);
  cresting(out, [x, z], [1.5, 1.7], TOP, L, 3.6);
  const walls = [[south(z + b), x, a], [north(z - b), -x, a], [facade([x + a, 0], [0, -1]), -z, b], [facade([x - a, 0], [0, 1]), z, b]];
  walls.forEach(([F, m, w], k) => {
    const open = k !== 1;
    bands(out, F, m - w, m + w, [...(open && base === 0 ? [4.6, 6.6, 8.9, 11.5, 13.6] : []), 16.2, 22.6].filter((y) => k !== 1 || y > 22), L);
    quoins(out, F, m - w, m + w, k === 1 ? 27 : 2.2, 22.6, L);
    for (const t of [-1.75, 0, 1.75]) {
      if (L > 0) flat(out, 'door', F, m + t - 0.36, m + t + 0.36, 25.2, 28.6, 0.12, L === 1 ? DARK : GLASS);
      if (L > 1) flat(out, 'trim', F, m + t - 0.36, m + t + 0.36, 25.2, 26.9, 0.18, rgb('d9b9ae'));
      if (L === 3) {
        for (let i = 0; i < 4; i++) flat(out, 'door', F, m + t - 0.36, m + t + 0.36, 25.3 + i * 0.42, 25.5 + i * 0.42, 0.23, rgb('8f3a30'));
        flat(out, 'trim', F, m + t - 0.36, m + t + 0.36, 26.9, 27.1, 0.24, TRIM);
      }
    }
    if (L === 3) {
      for (const t of [-2.6, -0.88, 0.88, 2.6]) fbox(out, 'brick', F, m + t - 0.16, m + t + 0.16, 23, 30.2, 0, 0.22, BRICK);
    }
    if (open && k === 0) {
      cross(out, F, m, 17, 2.9, 4, L, { split: 0.35 });
      if (L > 1) for (const y of [6, 11.2]) for (let i = 0; i < 3; i++) flat(out, 'glass', F, m - 0.9 + i * 0.6, m - 0.45 + i * 0.6, y - i * 0.35, y + 1.7 - i * 0.35, 0.12, GLASS);
    }
  });
}

/** The Museumplein centre: the block between the towers and the bay with the great arch. */
function southCentre(out, L) {
  const F = south(30.5);
  abox(out, 'brick', [-20.7, 7.4, 15], [20.7, 24, 25.4], BRICK);
  abox(out, 'brick', [-14.4, 7.4, 25.3], [14.4, 24, 30.5], BRICK);
  for (const s of [-1, 1]) {
    const x = [Math.min(s * 9.9, s * 20.7), Math.max(s * 9.9, s * 20.7)];
    abox(out, 'brick', [x[0], -1.2, 15], [x[1], 7.5, 25.4], BRICK, { bottom: false });
    abox(out, 'brick', [Math.min(s * 9.9, s * 14.4), -1.2, 25.3], [Math.max(s * 9.9, s * 14.4), 7.5, 30.5], BRICK, { bottom: false });
  }
  const mid = 8;
  quad4(out, 'slate', F.P(-14.6, 23.7, 0.4), F.P(14.6, 23.7, 0.4), F.P(14.6, 32, -mid), F.P(-14.6, 32, -mid), SLATE);
  for (const s of [-1, 1]) {
    const f = [F.P(s * 14.5, 29.35, -5.2), F.P(s * 20.8, 29.35, -5.2), F.P(s * 20.8, 32, -mid), F.P(s * 14.5, 32, -mid)];
    quad4(out, 'slate', ...(s > 0 ? f : f.reverse()), SLATE);
    const e = [F.P(s * 20.7, 24, -5), F.P(s * 20.7, 24, -15.5), F.P(s * 20.7, 32, -mid), F.P(s * 20.7, 29.4, -5)];
    fan(out, 'brick', s > 0 ? e : e.reverse(), BRICK);
  }
  quad4(out, 'slate', F.P(20.8, 24, -15.5), F.P(-20.8, 24, -15.5), F.P(-20.8, 32, -mid), F.P(20.8, 32, -mid), SLATE);
  skylight(out, F, -4.2, 4.2, 24, 32, mid, 0.18, 0.66, L, 8);
  if (L > 0) fbox(out, 'trim', F, -14.4, 14.4, 23, 23.8, 0, 0.45, TRIM, { bottom: true });
  if (L > 1) {
    beam(out, 'iron', F.P(-20.5, 32.3, -mid), F.P(20.5, 32.3, -mid), 0.12, 0.55, IRON);
    for (const u of [-12.4, 12.4]) {
      for (const [y, h] of [[2.8, 3], [8, 2.6], [12.5, 2.6]]) cross(out, F, u, y, 1.1, h, L, { head: false });
      for (const t of [-0.75, 0.75]) win(out, F, u + t, 17.4, 0.9, 4, L, { round: true, fw: 0.18, steps: pick(L, 1, 1, 2, 4) });
    }
    for (const u of [-9, -6, 6, 9]) vent(out, F, u, 26, -2.4, L);
  }
  // The bay.
  const Z = 41.1,
    G = south(Z),
    TOPB = 17.6;
  archWall(out, G, [-10.6, 10.6], 10.6, [[-7.4, 2.9, 5.9], [0, 8.4, 9.8], [7.4, 2.9, 5.9]], 0, 1.6, L, STONE);
  for (const s of [-1, 1]) abox(out, 'brick', [s > 0 ? 9.4 : -10.6, -1.2, 30.3], [s > 0 ? 10.6 : -9.4, 10.6, 39.6], BRICK, { bottom: false });
  abox(out, 'brick', [-10.6, 10.5, 30.3], [10.6, TOPB - 0.6, Z], BRICK_RED);
  if (L > 0) {
    fbox(out, 'trim', G, -10.8, 10.8, 10.5, 11, 0, 0.3, TRIM, { bottom: true });
    fbox(out, 'trim', G, -10.8, 10.8, TOPB - 0.9, TOPB - 0.4, -10.7, 0.3, TRIM, { bottom: true });
    for (const s of [-1, 1]) {
      win(out, G, s * 7.4, 11.4, 2.9, 4.6, L, { round: true, fw: 0.35, pane: 'trim', glass: RELIEF, steps: pick(L, 1, 2, 4, 6) });
      flat(out, 'trim', G, s * 7.4 - 1.5, s * 7.4 + 1.5, 7.4, 8.9, 0.12, RELIEF);
      // Corner and inner piers of alternating brick and stone.
      for (const u of [4.9, 10]) fbox(out, L > 1 ? 'trim' : 'stone', G, s * u - 0.65, s * u + 0.65, 6.5, TOPB + (u > 9 ? 0.6 : 0.2), 0, 0.45, STONE);
      for (const u of [4.9, 10]) {
        if (L === 3) for (let i = 0; i < 8; i++) flat(out, 'brick', G, s * u - 0.4 + (i % 2) * 0.12, s * u + 0.4 - (i % 2) * 0.12, 7.4 + i * 1.2, 8.1 + i * 1.2, 0.5, BRICK_RED);
        figure(out, G.P(s * u, TOPB + (u > 9 ? 0.6 : 0.2), 0), 2.5, L);
      }
      const p = G.P(s * 4.9, 0, 0.3);
      if (L > 1) figure(out, [p[0], 5.2, p[2] + 0.35], 2.1, L);
      if (L > 1) pinnacle(out, [p[0], p[2]], 0.4, 7.4, 9, 10.9, L, { crockets: 2, color: STONE });
      if (L > 1) for (const q of [4.2]) pinnacle(out, [s * q, 30.8], 0.45, 23, 25.4, 28.2, L, { crockets: 2 });
    }
    abox(out, 'slate', [-10.2, TOPB - 0.6, 30.5], [10.2, TOPB - 0.25, Z - 0.6], SLATE_DARK);
    // Middle field over the arch.
    flat(out, 'trim', G, -4, 4, 11.4, 16.4, 0.1, rgb('d9cdb0'));
    flat(out, 'brick', G, -3.4, 3.4, 11.9, 15.9, 0.16, BRICK_RED);
    for (const [a, b] of [[-4.2, 4.2], [-9.3, -5.6], [5.6, 9.3]]) {
      if (L > 1) beam(out, 'trim', G.P(a, TOPB + 0.55, 0), G.P(b, TOPB + 0.55, 0), 0.3, 0.2, TRIM);
      if (L === 3) for (let u = a + 0.3; u < b; u += 0.6) fbox(out, 'trim', G, u - 0.09, u + 0.09, TOPB - 0.4, TOPB + 0.5, -0.1, 0.1, TRIM);
    }
  }
}

/** The way through: pale walls with the courts' windows, a ceiling on ribs and a row of piers. */
function passage(out, L) {
  abox(out, 'brick', [-10, 7.4, -25.2], [10, 19, 15.2], BRICK);
  for (const s of L ? [-1, 1] : []) {
    const x = s > 0 ? [9.3, 10] : [-10, -9.3];
    abox(out, 'brick', [x[0], -1.2, -38], [x[1], 7.5, 30.6], BRICK, { bottom: false });
    if (L > 1) {
      const F = side(-s, -9.3);
      for (let i = 0; i < 7; i++) win(out, F, -14.4 + i * 4.8 + 0, 0.9, 3.4, 5.4, L, { round: true, fw: 0.25, glass: rgb('8b9ea0'), steps: pick(L, 1, 1, 3, 5), lights: 3 });
    }
    if (L > 0) for (let z = -36; z < 30; z += L > 1 ? 4.8 : 14.4) abox(out, 'stone', [s * 4.6 - 0.45, -1.2, z - 0.45], [s * 4.6 + 0.45, 7.5, z + 0.45], STONE, { bottom: false });
  }
  if (L > 1) for (let z = -36; z < 30; z += 4.8) abox(out, 'trim', [-9.4, 6.9, z - 0.3], [9.4, 7.45, z + 0.3], TRIM);
  // Gallery of Honour: ridge along the passage.
  for (const s of [-1, 1]) {
    const F = side(s, 10);
    const p = s > 0 ? [-15.2, 25.2] : [-25.2, 15.2];
    quad4(out, 'slate', F.P(p[0], 18.8, 0.3), F.P(p[1], 18.8, 0.3), F.P(p[1], 27, -10), F.P(p[0], 27, -10), SLATE);
    skylight(out, F, p[0] + 3, p[1] - 3, 19, 27, 10, 0.35, 0.85, L, 12);
  }
}

function courts(out, s, L) {
  const [a, b] = s > 0 ? [9.9, 49.8] : [-49.8, -9.9],
    F = south(15.2);
  // Glass roofs hipped at both ends over the two courts.
  const y = 19.4,
    Y = 25.5,
    P = (x, h, z) => [x, h, z],
    r = 9;
  quad4(out, 'glass', P(a, y, 15.3), P(b, y, 15.3), P(b - r, Y, 0), P(a + r, Y, 0), COURT);
  quad4(out, 'glass', P(b, y, -15.3), P(a, y, -15.3), P(a + r, Y, 0), P(b - r, Y, 0), COURT);
  tri(out, 'glass', P(b, y, 15.3), P(b, y, -15.3), P(b - r, Y, 0), COURT);
  tri(out, 'glass', P(a, y, -15.3), P(a, y, 15.3), P(a + r, Y, 0), COURT);
  if (L < 2) return;
  const n = L === 3 ? 12 : 5;
  for (let i = 1; i < n; i++) {
    const x = a + ((b - a) * i) / n,
      t = Math.min(1, Math.min(x - a, b - x) / r);
    for (const z of [15.3, -15.3]) beam(out, 'iron', [x, y + 0.1, z], [x, y + (Y - y) * t + 0.1, z * (1 - t)], 0.16, 0.14, IRON);
  }
  beam(out, 'iron', [a + r, Y + 0.1, 0], [b - r, Y + 0.1, 0], 0.25, 0.25, IRON);
  return F;
}

/** Library wing on the west, gabled end on the east. */
function southEnds(out, L) {
  squareTower(out, [64.9, 28.2], 3.5, 3.9, L);
  squareTower(out, [-65.3, 27.7], 3.45, 3.6, L);
  for (const s of [-1, 1]) squareTower(out, [s * 17.6, 27.7], 3.4, 3.55, L);
  // East: a house with its crow gable to the south.
  const E = south(32);
  fbox(out, 'brick', E, 49.5, 61.5, -1.2, 24, -7.9, 0, BRICK);
  gabled(out, E, 55.5, 6, 24, 31.5, 8, L);
  bands(out, E, 49.5, 61.5, [4.6, 6.6, 8.9, 11.5, 13.6, 16.2, 19, 22], L);
  quoins(out, E, 49.5, 61.5, 2.2, 23.4, L);
  for (const u of [52.7, 58.3]) {
    cross(out, E, u, 3, 1.9, 4.4, L);
    cross(out, E, u, 10, 1.9, 4, L);
    cross(out, E, u, 17, 1.9, 3.4, L);
  }
  if (L > 1) for (const u of [54.4, 56.6]) win(out, E, u, 25, 1, 2.6, L, { round: true, fw: 0.2, steps: pick(L, 1, 1, 2, 4) });
  // West: the library, ridge to the south, three gables to the garden.
  const W = side(-1, 67.7),
    y = 21.5;
  fbox(out, 'brick', W, 31.2, 48.7, -1.2, y, -17.9, 0, BRICK);
  fbox(out, 'brick', side(-1, 62), 24, 31.3, -1.2, 19, -12.2, 0, BRICK);
  const top = 29.5,
    mid = 8.95;
  quad4(out, 'slate', W.P(31.2, y - 0.3, 0.3), W.P(48.7, y - 0.3, 0.3), W.P(48.7, top, -mid), W.P(31.2, top, -mid), SLATE);
  quad4(out, 'slate', W.P(48.7, y - 0.3, -18.2), W.P(24, y - 0.3, -18.2), W.P(24, top, -mid), W.P(48.7, top, -mid), SLATE);
  quad4(out, 'slate', W.P(24, y, -5), W.P(31.3, y, -5), W.P(31.3, top, -mid), W.P(24, top, -mid), SLATE);
  gabled(out, south(48.7), -58.75, 8.95, y, 30, 0.4, L);
  for (const u of [24, 31.2]) tri(out, 'brick', W.P(u, y - 0.3, u > 30 ? 0.2 : -5), W.P(u, top, -mid), W.P(u, y - 0.3, -18.2), BRICK);
  if (L > 0) {
    fbox(out, 'stone', W, 31.2, 48.8, -1.2, 3.2, -1, 0.15, STONE);
    fbox(out, 'trim', W, 31.2, 48.8, y - 0.7, y - 0.1, 0, 0.35, TRIM, { bottom: true });
  }
  bands(out, W, 31.2, 48.7, L > 1 ? [5.5, 8, 10.7, 12.8, 14.8, 16.8, 19] : [10.7], L);
  quoins(out, W, 31.2, 48.7, 3.2, y - 0.7, L);
  for (const u of [34.4, 40, 45.6]) {
    cross(out, W, u, 4.4, 2.7, 4.2, L);
    cross(out, W, u, 11.9, 1.9, 5.6, L, { head: false, split: 0.5 });
    gabled(out, W, u, 2.6, y, 27, 6, L);
    if (L > 1) for (const t of [-0.6, 0.6]) win(out, W, u + t, y + 0.6, 0.75, 2.1, L, { round: true, fw: 0.15, steps: pick(L, 1, 1, 2, 3) });
  }
  const Q = south(48.7);
  bands(out, Q, -67.7, -49.8, L > 1 ? [5.5, 8, 10.7, 12.8, 14.8, 16.8, 19] : [10.7], L);
  quoins(out, Q, -67.7, -49.8, 3.2, y - 0.7, L);
  for (const u of [-64, -58.75, -53.5]) {
    cross(out, Q, u, 4.4, 2.4, 4.2, L);
    cross(out, Q, u, 11.9, 1.9, 5.6, L, { head: false, split: 0.5 });
  }
  if (L > 0) cross(out, Q, -58.75, 22.6, 2.2, 3, L);
  const I = side(1, -49.8);
  bands(out, I, -48.7, -26, L > 1 ? [5.5, 8, 10.7, 12.8, 14.8, 16.8, 19] : [10.7], L);
  for (const z of [44.8, 39.2, 33.6]) {
    cross(out, I, -z, 4.4, 2.4, 4.2, L);
    cross(out, I, -z, 11.9, 1.9, 5.6, L, { head: false, split: 0.5 });
  }
  // Asian Pavilion of 2013 in the garden pond: angled walls of pale stone and glass.
  const A = [[-42.9, 43.7], [-40.3, 33.1], [-31.3, 30], [-27.4, 36.7], [-29.4, 38.2], [-27.9, 43.4], [-30, 43.9], [-30.8, 48.1], [-39.8, 48.2]];
  extrude(out, 'stone', A, -1.2, 6.8, rgb('d8d2c4'), { topColor: IRON });
  if (L > 0) flat(out, 'glass', wallFace([-39.8, 48.2], [-30.8, 48.1]), 0.6, 8.4, 0.3, 4.4, 0.12, GLASS);
}

/** The Philips Wing to the southwest: low brick halls with roof lights, and its stair turret. */
function philipsWing(out, L) {
  const E = facade([-44.8, 0], [0, -1]); // u = -z
  range(out, E, -79.6, -52.8, 9.6, 9.8, 15.4, L);
  slab(out, 'slate', south(79.6), [[-54.3, 9.7], [-44.9, 9.7], [-49.6, 15.3]], -0.4, 0.05, SLATE);
  slab(out, 'slate', south(53.2), [[-54.3, 9.7], [-44.9, 9.7], [-49.6, 15.3]], -0.4, 0.05, SLATE);
  bands(out, E, -79.6, -52.8, L > 1 ? [2, 3.6, 6, 7.4] : [6], L);
  for (let i = 0; i < 5; i++) {
    const u = -76.9 + i * 5.35;
    cross(out, E, u, 2.2, 1.9, 3.6, L);
    skylight(out, E, u - 2.2, u + 2.2, 9.8, 15.4, 4.8, 0.2, 0.75, L);
  }
  const Q = south(79.6);
  for (const u of [-52, -47.2]) cross(out, Q, u, 2.2, 1.9, 3.6, L);
  if (L === 0) return;
  const W = side(-1, 69);
  for (const z of [57.2, 65.6]) range(out, south(z + 8.4), -69 + (z < 60 ? 5 : 0), -54.2, 8.4, 9.4, 13.6, L, { ends: [true, true] });
  for (const u of [67.7, 71.8]) cross(out, W, u, 2.2, 1.7, 3.6, L);
  for (const u of [-65, -60, -56]) cross(out, south(74), u, 2.2, 1.7, 3.6, L);
  lathe(out, 'brick', [-58.5, 78], [[-1.2, 1.9, 1.9], [10.5, 1.9, 1.9]], pick(L, 6, 8, 10, 16), BRICK);
  lathe(out, 'slate', [-58.5, 78], [[10.4, 2.2, 2.2], [14.5, 0.05, 0.05]], pick(L, 6, 8, 10, 16), SLATE, { capBottom: true });
  abox(out, 'brick', [-60.4, -1.2, 73.8], [-54.2, 4.5, 77], BRICK, { bottom: false });
  abox(out, 'brick', [-53.1, -1.2, 48.5], [-46, 6, 53.4], BRICK, { bottom: false });
}

/** A gable end on a facade with stone coping, and the roof behind it. */
function gabled(out, F, u, a, eave, top, depth, L) {
  slab(out, 'brick', F, [[u - a, eave - 0.05], [u + a, eave - 0.05], [u, top]], -0.5, 0.05, BRICK, { edge: 'trim', edgeColor: TRIM });
  if (depth > 1) {
    quad4(out, 'slate', F.P(u + a, eave - 0.1, -0.4), F.P(u + a, eave - 0.1, -depth), F.P(u, top - 0.4, -depth), F.P(u, top - 0.4, -0.4), SLATE);
    quad4(out, 'slate', F.P(u - a, eave - 0.1, -depth), F.P(u - a, eave - 0.1, -0.4), F.P(u, top - 0.4, -0.4), F.P(u, top - 0.4, -depth), SLATE);
  }
  if (depth > 1) tri(out, 'brick', F.P(u + a, eave - 0.1, -depth), F.P(u - a, eave - 0.1, -depth), F.P(u, top - 0.4, -depth), BRICK);
  if (L < 2) return;
  for (const s of [-1, 1]) beam(out, 'trim', F.P(u + s * a, eave, -0.15), F.P(u, top + 0.15, -0.15), 0.7, 0.3, TRIM);
  bud(out, 'trim', F.P(u, top + 0.7, -0.15), 0.3, 0.7, STONE);
}

function model(out, L) {
  passage(out, L);
  frontCentre(out, L);
  southCentre(out, L);
  southEnds(out, L);
  philipsWing(out, L);
  for (const s of [-1, 1]) {
    frontTower(out, s, L);
    // House behind each front tower, its ridge to the courts.
    abox(out, 'brick', [s > 0 ? 10 : -20.7, -1.2, -25.1], [s > 0 ? 20.7 : -10, 27, -15.2], BRICK, { bottom: false });
    const F = south(-15.2),
      m = s * 15.35;
    slab(out, 'slate', F, [[m - 5.4, 27], [m + 5.4, 27], [m, 33.6]], -10, 0, SLATE);
    frontWing(out, s, L);
    pavilion(out, s, L);
    sideWing(out, s, L);
    southWing(out, s, L);
    courts(out, s, L);
  }
}

const draw = (L) => (out) => model(out, L);
export const raw = { skyline: draw(0), district: draw(1), street: draw(2), closeup: draw(3) };
const over = [...new Set(OVER)];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
