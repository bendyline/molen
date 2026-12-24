/**
 * Church of Our Lady before Tyn, Prague: the Gothic church of the 14th to 16th centuries behind the houses
 * of the Old Town Square. Two towers of 80 m carry slate spires, each with four oriels round it and four
 * turrets at the corners of its gallery; between them stands a dark gable with a gilded Madonna over the
 * tall west window. Behind follow a high nave under a red tiled roof with a copper ridge lantern, lower
 * aisles, a polygonal choir and, on the north side, the canopied portal of the Parler workshop.
 *
 * Frame (footprint.json): +X runs along the church from the west front to the choir (east-northeast), +Z to
 * the south side. The plan is the mapped footprint; heights were found by fitting cameras to licensed
 * photographs against the mapped plan and the towers' published height of 80 m (reference-observations.json).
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
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.8 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.62 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.4 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const OVER = ['trim', 'glass', 'door', 'gold'];

const STONE = rgb('c0b69f'),
  AGED = rgb('a69d8a'),
  TRIM = rgb('9b9382'),
  CAP = rgb('8f8878'),
  DARK = rgb('7d776b'),
  RELIEF = rgb('a08c72'),
  SLATE = rgb('70777d'),
  TILE = rgb('b5765f'),
  COPPER = rgb('8ea297'),
  GOLD = rgb('d9b65c'),
  GLASS = rgb('4b5356'),
  LOUVRE = rgb('7d6353'),
  DOOR = rgb('74584b');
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
const MID = -0.5; // axis of nave and choir
const NAVE = { x0: -24.4, x1: 25.4, half: 5.8, eave: 31.2, ridge: 41.8, hip: 23.9 };
const TOWERS = [
  { c: [-20.5, -10.85], a: [4.9, 4.45], arms: false },
  { c: [-20.5, 9.45], a: [4.9, 4.75], arms: true },
];
const APSE = [[25.4, 5.3], [28.9, 4.4], [31, -0.25], [28.9, -5], [25.4, -6.3]];
const DECK = 34.6, // floor behind the west balustrade
  TOP = 49.2; // floor of the tower galleries
const R8 = (s) => s / Math.cos(Math.PI / 8);
const TURN = { rotation: Math.PI / 8 };

/** Pierced parapet: handrail and crossed bars between piers. */
function parapet(out, F, u0, u1, y, h, d, L, color = TRIM) {
  if (L < 3) {
    if (L > 0) fbox(out, 'trim', F, u0, u1, y, y + h, d - 0.3, d, color);
    return;
  }
  fbox(out, 'trim', F, u0, u1, y, y + 0.2, d - 0.3, d, color);
  fbox(out, 'trim', F, u0, u1, y + h - 0.2, y + h, d - 0.32, d + 0.02, color, { bottom: true });
  const n = Math.max(1, Math.round((u1 - u0) / 0.95)),
    w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const a = u0 + i * w;
    beam(out, 'trim', F.P(a, y + 0.15, d - 0.15), F.P(a + w, y + h - 0.15, d - 0.15), 0.14, 0.14, color);
    beam(out, 'trim', F.P(a, y + h - 0.15, d - 0.15), F.P(a + w, y + 0.15, d - 0.15), 0.14, 0.14, color);
    if (i) fbox(out, 'trim', F, a - 0.06, a + 0.06, y + 0.2, y + h - 0.2, d - 0.24, d - 0.06, color);
  }
}

/** Rod, gilded ball and star on a spirelet. */
function star(out, [x, z], y0, yb, Y, r, L) {
  beam(out, 'metal', [x, y0, z], [x, Y, z], r * 0.55, r * 0.55, COPPER);
  if (L < 1) return;
  if (L > 1) lathe(out, 'gold', [x, z], [[yb - r, 0.05, 0.05], [yb - r * 0.55, r * 0.85, r * 0.85], [yb + r * 0.55, r * 0.85, r * 0.85], [yb + r, 0.05, 0.05]], L === 3 ? 8 : 5, GOLD);
  else abox(out, 'gold', [x - r, yb - r, z - r], [x + r, yb + r, z + r], GOLD);
  if (L < 3) return;
  const s = r * 0.95;
  for (const [dy, dz] of [[0, 1], [0.7, 0.7], [0.7, -0.7]]) beam(out, 'gold', [x, Y - dy * s, z - dz * s], [x, Y + dy * s, z + dz * s], 0.08, 0.08, GOLD);
}

/** One tower above and below the west balustrade, with gallery and spire. */
function tower(out, { c, a: [hx, hz], arms }, L) {
  const [x, z] = c,
    faces = [
      [facade([x - hx, z], [0, 1]), hz, 'w'],
      [facade([x, z + hz], [1, 0]), hx, 's'],
      [facade([x + hx, z], [0, -1]), hz, 'e'],
      [facade([x, z - hz], [-1, 0]), hx, 'n'],
    ];
  abox(out, 'stone', [x - hx, -1.2, z - hz], [x + hx, TOP, z + hz], STONE, { bottom: false });
  for (const [F, h, side] of faces) {
    if (L < 1) continue;
    // Belfry opening with wooden louvres.
    win(out, F, 0, 39.3, 1.7, 6.1, L, { pane: 'door', glass: LOUVRE, frame: TRIM, fw: 0.6, fd: 0.24, rise: 1.15 });
    fbox(out, 'trim', F, -h - 0.45, h + 0.45, TOP - 0.55, TOP + 0.02, -0.3, 0.5, DARK, { bottom: true });
    if (L > 1) {
      fbox(out, 'trim', F, -h - 0.2, h + 0.2, TOP - 1, TOP - 0.55, -0.3, 0.24, TRIM, { bottom: true });
      for (const y of [38.4, 27.9, 18.7]) if (y > 30 || side !== 'w') fbox(out, 'trim', F, -h - 0.12, h + 0.12, y - 0.3, y, -0.05, 0.13, TRIM, { bottom: true });
      // Dark quoins of larger blocks.
      if (L === 3) for (const s of [-1, 1]) for (let y = 35.8, i = 0; y < 47.6; y += 0.62, i++) {
        if (y > 37.8 && y < 38.5) continue;
        const w = i % 2 ? 0.65 : 1.15;
        fbox(out, 'trim', F, s > 0 ? h - w : -h + 0.03, s > 0 ? h - 0.03 : -h + w, y, y + 0.56, -0.05, 0.05, AGED);
      }
    }
    if (side === 'w') {
      win(out, F, side === 'w' && arms ? 0 : 0.2, 35.9, 0.9, 1.7, L, { fw: 0.3, frame: TRIM });
      if (L > 1 && !arms) {
        fbox(out, 'trim', F, -2.35, -1.75, 41.3, 44.2, -0.05, 0.6, DARK, { bottom: true }); // the little garderobe
        fan(out, 'trim', [F.P(-2.4, 44.2, 0.65), F.P(-1.7, 44.2, 0.65), F.P(-1.7, 44.7, 0), F.P(-2.4, 44.7, 0)], DARK);
      }
      if (L > 1 && arms) [-2.8, -1.45, 0, 1.45, 2.8].forEach((u, i) => {
        const w = i === 2 ? 0.52 : 0.4;
        slab(out, 'trim', F, [[u - w, 46.95], [u, 46.55], [u + w, 46.95], [u + w, 47.95], [u - w, 47.95]], 0, 0.2, DARK, { back: false });
      });
    }
    parapet(out, F, -h + 0.3, h - 0.3, TOP, 1.15, 0.42, L, DARK);
  }
  // Corner turrets of the gallery.
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const p = [x + sx * (hx + 0.05), z + sz * (hz + 0.05)],
      n = pick(L, 4, 6, 8, 8);
    if (L > 0) lathe(out, 'trim', p, [[46.6, 0.12, 0.12], [48.2, 0.92, 0.92], [51.5, 0.88, 0.88], [51.8, 1.08, 1.08]], n, DARK, TURN);
    lathe(out, 'slate', p, L ? [[51.8, 1.1, 1.1], [57, 0.1, 0.1]] : [[TOP, 1, 1], [58.6, 0.1, 0.1]], n, SLATE, TURN);
    if (L > 0) star(out, p, 56.8, 59.2, 60.3, 0.3, L);
    if (L < 2) continue;
    for (let i = 0; i < 8; i += L === 3 ? 1 : 2) {
      const b = (i * Math.PI) / 4,
        r = 0.9 * Math.cos(Math.PI / 8) + 0.02,
        G = facade([p[0] + r * Math.cos(b), p[1] + r * Math.sin(b)], [Math.sin(b), -Math.cos(b)]);
      flat(out, 'glass', G, -0.17, 0.17, 50.2, 51.35, 0.04, GLASS);
      if (L === 3) flat(out, 'trim', G, -0.22, 0.22, 48.6, 49.8, 0.05, TRIM);
    }
    // Covered bridge from turret to spire, and a gargoyle.
    const q = [x + sx * 2.35, z + sz * 2.35],
      m = [p[0] - sx * 0.6, p[1] - sz * 0.6];
    beam(out, 'slate', [m[0], 51.75, m[1]], [q[0], 51.75, q[1]], 0.85, 0.75, SLATE);
    if (L === 3) beam(out, 'trim', [p[0] + sx * 0.4, 48.75, p[1] + sz * 0.4], [p[0] + sx * 1.5, 48.95, p[1] + sz * 1.5], 0.28, 0.32, DARK);
  }
  // Eight-sided slate spire on a flared foot.
  const n = 8;
  lathe(out, 'slate', c, [[TOP + 0.05, R8(4.05), R8(4.05)], [51.1, R8(3.05), R8(3.05)], [72.2, R8(0.33), R8(0.33)]], n, SLATE, TURN);
  lathe(out, 'metal', c, [[72.2, 0.38, 0.38], [77, 0.12, 0.12]], pick(L, 4, 5, 6, 8), COPPER, TURN);
  star(out, c, 76.8, 77.5, 80, 0.5, L);
  if (L < 1) return;
  for (let k = 0; k < 4; k++) {
    const b = (k * Math.PI) / 2,
      p = [x + 2.72 * Math.cos(b), z + 2.72 * Math.sin(b)],
      m = pick(L, 4, 5, 6, 8);
    lathe(out, 'slate', p, L === 1 ? [[56, 0.1, 0.1], [57.5, 0.72, 0.72], [59.7, 0.72, 0.72], [65, 0.08, 0.08]] : [[55.8, 0.1, 0.1], [57.1, 0.4, 0.4], [57.5, 0.74, 0.74], [59.65, 0.72, 0.72], [59.7, 0.92, 0.92], [65, 0.09, 0.09]], m, SLATE, TURN);
    star(out, p, 64.8, 67.2, 68.4, 0.27, L);
    if (L < 2) continue;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        r = 0.73 * Math.cos(Math.PI / 8) + 0.02;
      if (Math.cos(a - b) < -0.3) continue;
      flat(out, 'glass', facade([p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), -0.13, 0.13, 58.35, 59.35, 0.05, GLASS);
    }
  }
}

/** The west front below and between the towers. */
function front(out, L) {
  const F = west(-25.4);
  abox(out, 'stone', [-25.4, -1.2, -6.6], [-15.6, DECK, 4.9], STONE, { bottom: false });
  const piers = [[-14.1, 2.2, 1.75], [-7.25, 1.7, 1.75], [5.2, 1.5, 2.1], [13.35, 1.75, 2.2]];
  for (const [u, w, d] of piers) {
    fbox(out, 'stone', F, u - w / 2, u + w / 2, -1.2, DECK, -0.3, d, STONE);
    if (L > 1) {
      fbox(out, 'trim', F, u - w / 2 - 0.18, u + w / 2 + 0.18, DECK - 1, DECK - 0.45, -0.2, d + 0.18, TRIM, { bottom: true });
      for (const y of [18.7, 27.5]) fbox(out, 'trim', F, u - w / 2 - 0.1, u + w / 2 + 0.1, y - 0.25, y, -0.05, d + 0.12, TRIM, { bottom: true });
    }
    if (L > 0) {
      fbox(out, 'trim', F, u - w / 2 - 0.42, u + w / 2 + 0.42, DECK - 0.45, DECK, -0.2, d + 0.42, DARK, { bottom: true });
      parapet(out, F, u - w / 2 - 0.4, u + w / 2 + 0.4, DECK, 1.05, d + 0.4, L);
    }
    if (L > 1) for (const s of [-1, 1]) {
      const G = facade(F.P(u + s * (w / 2 + 0.1), 0, d / 2).filter((_, i) => i !== 1), [s, 0]); // the side returns
      parapet(out, G, -d / 2 - 0.1, d / 2 + 0.1, DECK, 1.05, 0.3, L);
    }
  }
  if (L > 0) {
    const gaps = [[-15.4, -15.2], [-13, -8.1], [-6.4, 4.45], [5.95, 12.45]];
    for (const [a, b] of gaps.slice(1)) {
      fbox(out, 'trim', F, a - 0.1, b + 0.1, DECK - 0.45, DECK, -0.2, 0.62, DARK, { bottom: true });
      parapet(out, F, a + 0.4, b - 0.4, DECK, 1.05, 0.6, L);
      if (L > 1) fbox(out, 'trim', F, a, b, DECK - 1, DECK - 0.45, -0.1, 0.3, TRIM, { bottom: true });
    }
    // West window between the towers.
    win(out, F, -0.95, 11.5, 4.8, 20, L, { lights: 6, rise: 3.5, fw: 0.62, fd: 0.34, frame: TRIM, steps: pick(L, 1, 2, 4, 7) });
    if (L === 3) {
      const at = (r, k, u = -0.95, y = 28.9) => F.P(u + r * Math.cos((k * Math.PI) / 8), y + r * Math.sin((k * Math.PI) / 8), 0.24);
      for (const [u, y, q] of [[-0.95, 29.2, 0.95], [-2.2, 27.1, 0.7], [0.3, 27.1, 0.7]]) for (let k = 0; k < 16; k++) quad4(out, 'trim', at(q - 0.13, k, u, y), at(q, k, u, y), at(q, k + 1, u, y), at(q - 0.13, k + 1, u, y), TRIM);
    }
    if (L > 1) {
      for (const [u, y, w, h] of [[-10.6, 24.8, 1.15, 3], [-10.3, 21.5, 0.7, 1.7], [8.9, 29.9, 0.65, 1.7]]) win(out, F, u, y, w, h, L, { fw: 0.35, frame: TRIM });
      flat(out, 'glass', F, -10.8, -10.1, 13.2, 15.2, 0.12, GLASS);
      for (const [a, b, ys] of [[-13, -8.1, [18.7, 28.1]], [5.95, 12.45, [28.3]]]) for (const y of ys) fbox(out, 'trim', F, a, b, y - 0.25, y, -0.05, 0.14, TRIM, { bottom: true });
      flat(out, 'door', F, -2.4, 0.5, 0, 5.2, 0.14, DOOR); // the way in through the school house
    }
  }
  // Canopied niches on the two middle piers, a tall crocketed pinnacle over each.
  if (L > 0) for (const [u, d] of [[-7.25, 1.75], [5.2, 2.1]]) {
    pinnacle(out, F.P(u, 0, 0.75).filter((_, i) => i !== 1), 0.42, DECK, 37.6, 41.7, L, { color: DARK, crockets: 7 });
    if (L < 2) continue;
    fbox(out, 'trim', F, u - 0.85, u + 0.85, 26.9, 29.6, d - 0.1, d + 0.45, DARK, { bottom: true });
    if (L === 3) {
      win(out, facade(...shift(F, d + 0.45)), u, 27.3, 0.8, 2.1, 2, { pane: 'trim', glass: CAP, frame: DARK, fw: 0.12, fd: 0.1 });
      for (const s of [-0.8, 0, 0.8]) pinnacle(out, F.P(u + s, 0, d + 0.3).filter((_, i) => i !== 1), s ? 0.13 : 0.2, 29.6, s ? 30.2 : 30.6, s ? 31.3 : 32, 2, { color: DARK });
    } else pyramid(out, 'trim', F.P(u, 0, d + 0.2).filter((_, i) => i !== 1), [0.7, 0.3], 29.6, 31.6, DARK);
  }
  // Dark gable between the towers.
  const G = west(-24.7),
    ax = -0.85;
  slab(out, 'trim', G, [[ax - 4.6, DECK], [ax + 4.6, DECK], [ax + 4.6, 36.4], [ax + 0.42, 48.7], [ax - 0.42, 48.7], [ax - 4.6, 36.4]], -0.8, 0, DARK);
  if (L < 1) return;
  // Gilded Madonna in a halo.
  const halo = (rx, ry, d, n) => Array.from({ length: n }, (_, i) => G.P(ax + rx * Math.cos((i * 2 * Math.PI) / n), 43.3 + ry * Math.sin((i * 2 * Math.PI) / n), d));
  fan(out, 'gold', halo(1.15, 1.5, 0.22, pick(L, 6, 6, 8, 16)), GOLD);
  if (L === 3) for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14;
    beam(out, 'gold', G.P(ax + 1.05 * Math.cos(a), 43.3 + 1.4 * Math.sin(a), 0.2), G.P(ax + 1.3 * Math.cos(a), 43.3 + 1.72 * Math.sin(a), 0.2), 0.08, 0.08, GOLD);
  }
  if (L > 1) figure(out, G.P(ax, 42.1, 0.3), 2.3, L, GOLD, 'gold');
  // Patriarchal cross on the top.
  const arm = (y, w) => beam(out, 'trim', G.P(ax - w, y, -0.4), G.P(ax + w, y, -0.4), 0.2, 0.22, DARK);
  beam(out, 'trim', G.P(ax, 48.4, -0.4), G.P(ax, 52, -0.4), pick(L, 0.3, 0.3, 0.24, 0.24), 0.24, DARK);
  arm(50.8, 1.35);
  if (L < 2) return;
  for (const s of [-1, 1]) beam(out, 'trim', G.P(ax + s * 0.75, 50.1, -0.4), G.P(ax + s * 0.75, 51.6, -0.4), 0.18, 0.18, DARK);
  // Crocketed pinnacles stepping up both flanks.
  for (const s of [-1, 1]) for (const [u, y0, y1, y2] of [[4.45, DECK, 40.4, 43.2], [3.35, 38.6, 43, 45.7], [2.2, 42, 45, 47.4], [1.1, 45.2, 47, 49.2]])
    pinnacle(out, G.P(ax + s * u, 0, -0.35).filter((_, i) => i !== 1), 0.22, y0, y1, y2, L, { color: DARK, crockets: 4 });
  if (L < 3) return;
  // Blind tracery with shields, and the chalice in its niche.
  for (const u of [-3.1, -1.6, 1.6, 3.1]) {
    win(out, G, ax + u, 37.2, 1.15, 2.9 - (Math.abs(u) > 2 ? 0.5 : 0), 2, { pane: 'trim', glass: TRIM, frame: CAP, fw: 0.12, fd: 0.16, steps: 3 });
    slab(out, 'trim', facade(...shift(G, 0.04)), [[ax + u - 0.4, 37.6], [ax + u, 37.1], [ax + u + 0.4, 37.6], [ax + u + 0.4, 38.3], [ax + u - 0.4, 38.3]], 0, 0.2, CAP, { back: false });
  }
  win(out, G, ax, 38.6, 1, 2.6, 3, { pane: 'trim', glass: CAP, frame: DARK, fw: 0.2, fd: 0.3 });
  const chalice = G.P(ax, 0, 0.25);
  lathe(out, 'gold', [chalice[0], chalice[2]], [[38.7, 0.26, 0.26], [38.85, 0.08, 0.08], [39.2, 0.08, 0.08], [39.5, 0.28, 0.28], [39.85, 0.3, 0.3]], 8, GOLD);
}

/** Nave and choir: clerestory, tiled roof, lantern. */
function nave(out, L) {
  const { x0, x1, half, eave, ridge, hip } = NAVE;
  abox(out, 'stone', [x0, -1.2, MID - half], [x1, eave, MID + half], STONE, { bottom: false });
  extrude(out, 'stone', APSE.slice().reverse(), -1.2, eave, STONE);
  const o = L > 0 ? 0.5 : 0,
    lo = eave - (o ? 0.35 : 0),
    apex = [hip, ridge, MID],
    tip = [x0, ridge, MID],
    g = [[x1, 5.3], ...APSE.slice(1, 4), [x1, -6.3]].map(([x, z]) => [x + (x - 20) * (o / 9), lo, MID + (z - MID) * (1 + o / 5.8)]);
  tri(out, 'tile', [x0, lo, MID + half + o], [x1, lo, MID + half + o], apex, TILE);
  tri(out, 'tile', [x0, lo, MID + half + o], apex, tip, TILE);
  tri(out, 'tile', [x1, lo, MID - half - o], [x0, lo, MID - half - o], tip, TILE);
  tri(out, 'tile', [x1, lo, MID - half - o], tip, apex, TILE);
  g[0] = [x1, lo, MID + half + o];
  g[4] = [x1, lo, MID - half - o];
  for (let i = 0; i < 4; i++) tri(out, 'tile', g[i], g[i + 1], apex, TILE);
  if (L > 1) for (let i = 0; i < 4; i++) {
    beam(out, 'metal', [g[i][0], lo - 0.02, g[i][2]], [g[i + 1][0], lo - 0.02, g[i + 1][2]], 0.3, 0.22, COPPER);
    if (i) beam(out, 'tile', g[i], apex, 0.26, 0.26, TILE);
  }
  if (L > 1) beam(out, 'tile', [x0, ridge + 0.05, MID], [hip, ridge + 0.05, MID], 0.3, 0.26, TILE);
  // Clerestory bays.
  if (L > 0) for (const [F, s] of [[south(MID + half), 1], [north(MID - half), -1]]) {
    if (L > 1) fbox(out, 'metal', F, s > 0 ? -15.6 : -x1, s > 0 ? x1 : 15.6, eave - 0.5, eave - 0.1, -0.05, 0.42, COPPER, { bottom: true });
    for (const x of [-12.6, -5.9, 1, 7.8, 14.7, 21.4]) win(out, F, s * x, x > 20 ? 12 : 20.8, 2.3, x > 20 ? 17.4 : 8.6, L, { lights: 3, frame: AGED, fw: 0.4, fd: 0.2 });
    for (const x of [-9.2, -2.4, 4.4, 11.2, 18.1, 24.7]) buttress(out, F, s * x, 1, L > 1 ? [[24.8, 1.5], [29.6, 1.15]] : [[29.4, 1.2]], L, { color: AGED, y0: x > 20 ? -1.2 : 19 });
  }
  // Windows and buttresses of the choir.
  if (L > 0) {
    for (let i = 0; i < 4; i++) {
      const [p, q] = [APSE[i], APSE[i + 1]],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        F = facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
      win(out, F, 0, 8.5, i % 3 ? 2.2 : 1.5, 20.4, L, { lights: i % 3 ? 3 : 2, frame: AGED, fw: 0.42, fd: 0.2 });
    }
    for (const [x, z, a] of [[31, -0.25, 0], [28.9, 4.4, 0.72], [28.9, -5, -0.62]]) {
      const F = facade([x, z], [Math.sin(a), -Math.cos(a)]);
      buttress(out, F, 0, 1.45, L > 1 ? [[14, 2.1], [23, 1.7], [28.6, 1.2]] : [[28, 1.7]], L, { color: AGED, y0: -1.2, back: -0.6 });
    }
  }
  // Copper lantern on the ridge.
  const p = [13.3, MID],
    n = pick(L, 4, 6, 8, 8);
  lathe(out, 'metal', p, [[ridge - 1.6, 1.05, 1.05], [43, 0.98, 0.98], [45.2, 0.9, 0.9], [45.4, 1.3, 1.3], [45.9, 0.75, 0.75], [46.8, 1.3, 1.3], [47.6, 0.9, 0.9], [48.4, 0.3, 0.3], [49, 0.36, 0.36], [51.6, 0.08, 0.08]].filter((_, i) => L > 1 || [0, 3, 5, 7, 9].includes(i)), n, COPPER, TURN);
  if (L > 0) star(out, p, 51.4, 51.8, 53, 0.32, L);
  if (L > 1) for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      r = 0.95 * Math.cos(Math.PI / 8) + 0.02;
    win(out, facade([p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), 0, 43.2, 0.42, 1.7, 2, { round: true, fw: 0.09, fd: 0.07, frame: COPPER, slot: 'metal', steps: 2 });
  }
  // Little tiled roof hatches in two rows.
  if (L > 1) for (const s of [-1, 1]) for (const [y, xs] of [[33.2, [-13, -9, -4.5, 0, 4.5, 9, 13.5, 18.5]], [38, [-13, -7, -1, 5, 17.5]]]) for (const x of xs) hatch(out, [x, y, s], L);
}

/** A tiled hatch, dark under its lid, on the nave roof. */
function hatch(out, [x, y, s], L) {
  const { half, eave, ridge } = NAVE,
    k = half / (ridge - eave),
    z = MID + s * (ridge - y) * k,
    F = facade([x, z + s * 0.03], [s, 0]),
    w = 0.6,
    h = 0.55,
    back = -(h + 0.35) * k;
  fan(out, 'glass', [F.P(-w, y, 0.02), F.P(w, y, 0.02), F.P(0, y + h, 0.02)], GLASS);
  tri(out, 'tile', F.P(-w - 0.1, y - 0.05, 0.12), F.P(0, y + h + 0.08, 0.12), F.P(0, y + h + 0.35, back - 0.05), TILE);
  tri(out, 'tile', F.P(0, y + h + 0.08, 0.12), F.P(w + 0.1, y - 0.05, 0.12), F.P(0, y + h + 0.35, back - 0.05), TILE);
}

/** Aisles with their pent roofs, chapels and the north portal. */
function aisles(out, L) {
  const eave = 18,
    top = 23.2,
    N = [[-15.6, -6.3], [-15.6, -15.6], [23.6, -15.6], [25.7, -12.4], [25.7, -6.3]],
    S = [[25.4, 5.3], [25.4, 11.4], [23.4, 14.2], [-15.6, 14.2], [-15.6, 5.3]];
  extrude(out, 'stone', N, -1.2, eave, STONE);
  extrude(out, 'stone', S, -1.2, eave, STONE);
  const o = L > 0 ? 0.35 : 0,
    lo = eave - o * 0.6;
  // Pent roofs, hipped at the east end.
  for (const [s, wall, zo, xe, xc, zc] of [[-1, MID - 5.8, -15.65, 25.7, 23.6, -12.4], [1, MID + 5.8, 14.2, 25.4, 23.4, 11.4]]) {
    const A = [-15.6, top, wall],
      C = [19.4, top, wall],
      a = [-15.6, lo, zo + s * o],
      b = [xc, lo, zo + s * o],
      c = [xe + o, lo, zc],
      d = [xe + o, lo, wall];
    const T = (p, q, r) => (s > 0 ? tri(out, 'tile', p, q, r, TILE) : tri(out, 'tile', q, p, r, TILE));
    T(a, b, C);
    T(a, C, A);
    T(b, c, C);
    T(c, d, C);
    if (L > 1) for (const p of [b, c]) beam(out, 'tile', p, C, 0.24, 0.24, TILE);
  }
  if (L < 1) return;
  const F = north(-15.62),
    G = south(14.2),
    cap = (H, u, d, y) => { // gabled head of a buttress
      if (L > 1) slab(out, 'trim', facade(...shift(H, d - 0.55)), [[u - 0.75, y], [u + 0.75, y], [u, y + 1.1]], -0.7, 0.6, CAP);
    };
  for (const [H, s, xs, d] of [[F, -1, [-17.4, -9.95, -1.8, 5.6, 12.6, 19.9], 1.8], [G, 1, [-17.3, -9.8, -2.4, 5.1, 11.2, 22.3], 2.1]]) {
    for (const x of xs) {
      const y = x < -15 ? 30.7 : 15.6;
      buttress(out, H, s * x, 1.4, x < -15 ? [[12, d], [22, d - 0.12], [30.7, d - 0.24]] : L > 1 ? [[8, d], [y, d - 0.3]] : [[y, d - 0.2]], L, { color: AGED, y0: -1.2 });
      if (x > -15) cap(H, s * x, d - 0.3, y);
    }
    if (L > 1) {
      fbox(out, 'trim', H, s > 0 ? -15.6 : -23.6, s > 0 ? 23.4 : 15.6, eave - 0.55, eave - 0.1, -0.05, 0.3, TRIM, { bottom: true });
      fbox(out, 'trim', H, s > 0 ? -15.6 : -23.6, s > 0 ? 23.4 : 15.6, 5.6, 5.9, -0.05, 0.16, TRIM, { bottom: true });
    }
  }
  // Corner buttresses of the towers on the west ends.
  for (const [H, s] of [[F, -1], [G, 1]]) buttress(out, H, s * -24.5, 1.6, [[12, 2.2], [22, 2.08], [30.7, 1.96]].slice(L > 1 ? 0 : 2), L, { color: AGED, y0: -1.2 });
  for (const x of [-13.7, -5.9, 9.1, 16.2]) win(out, F, -x, 6.6, 3, 10, L, { lights: 4, frame: AGED, fw: 0.4, fd: 0.2 });
  for (const x of [-13.6, -6.1, 1.3, 8.2]) win(out, G, x, 6.6, 2.8, 10, L, { lights: 3, frame: AGED, fw: 0.4, fd: 0.2 });
  // East windows of the aisles.
  for (const [x, z, a, w] of [[25.72, -9.3, 0, 1.4], [24.66, -14.05, -1, 1.3], [25.42, 8.4, 0, 1.4], [24.4, 12.8, 0.95, 1.2]]) win(out, facade([x, z], [Math.sin(a), -Math.cos(a)]), 0, 8, w, 8.4, L, { lights: 2, frame: AGED, fw: 0.3, fd: 0.18 });
  // South-east chapel.
  abox(out, 'stone', [11.5, -1.2, 14.2], [19.7, 12.6, 21.8], STONE, { bottom: false });
  const e = [[11.2, 12.4, 14.2], [11.2, 12.4, 22.1], [20, 12.4, 22.1], [20, 12.4, 14.2]],
    r = [[14.2, 16.9, 14.2], [14.6, 16.9, 18.8], [16.6, 16.9, 18.8], [17, 16.9, 14.2]];
  for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) {
    tri(out, 'tile', e[i], e[j], r[j], TILE);
    tri(out, 'tile', e[i], r[j], r[i], TILE);
  }
  fan(out, 'tile', [r[0], r[1], r[2], r[3]], TILE);
  for (const [H, us] of [[south(21.8), [13.6, 17.6]], [west(11.5), [18]], [east(19.7), [-18]]]) for (const u of us) win(out, H, u, 5, 1.3, 5.6, L, { lights: 2, frame: AGED, fw: 0.26 });
  if (L > 1) for (const x of [-12, -7.5, -3, 1.5, 6, 10.5, 15]) { // hatches on the north aisle
    const k = (top - eave) / 9.3,
      H = north(-13.4),
      y = eave + 2.25 * k;
    fan(out, 'glass', [H.P(-x - 0.45, y + 0.1, 0.02), H.P(-x + 0.45, y + 0.1, 0.02), H.P(-x, y + 0.75, 0.02)], GLASS);
    tri(out, 'tile', H.P(-x - 0.6, y, 0.1), H.P(-x, y + 0.85, 0.1), H.P(-x, y + 0.95, -1.8), TILE);
    tri(out, 'tile', H.P(-x, y + 0.85, 0.1), H.P(-x + 0.6, y, 0.1), H.P(-x, y + 0.95, -1.8), TILE);
  }
  portal(out, facade([1.9, -15.62], [-1, 0]), L);
}

/** The north portal: a deep round arch between two buttresses, with the Passion relief over the doors. */
function portal(out, F, L) {
  win(out, F, 0, 11.9, 3, 4.7, L, { round: true, frame: AGED, fw: 0.4, fd: 0.2, lights: 2 });
  if (L < 2) return flat(out, 'door', F, -1.3, 1.3, 0, 5, 0.14, DOOR);
  const arch = (r, y, n = L === 3 ? 12 : 6) => roundArch(r, n).map(([u, v]) => [u, y + v]);
  // Splayed orders from the front of the porch to the wall.
  const steps = [[3, 1.5], [2.7, 1.1], [2.35, 0.75], [2, 0.4]].filter((_, i) => L === 3 || i % 2 === 0),
    base = 7.8;
  steps.forEach(([r, d], i) => {
    const A = [[-r - 0.35, -0.6], ...arch(r + 0.35, base), [r + 0.35, -0.6]],
      Q = [[-r, -0.6], ...arch(r, base), [r, -0.6]],
      color = i % 2 ? AGED : TRIM;
    for (let k = 0; k + 1 < A.length; k++) {
      quad4(out, 'trim', F.P(...A[k], d), F.P(...Q[k], d), F.P(...Q[k + 1], d), F.P(...A[k + 1], d), color);
      quad4(out, 'trim', F.P(...Q[k], d), F.P(...Q[k], 0), F.P(...Q[k + 1], 0), F.P(...Q[k + 1], d), color);
      if (!i) quad4(out, 'trim', F.P(...A[k], 0), F.P(...A[k], d), F.P(...A[k + 1], d), F.P(...A[k + 1], 0), color);
    }
  });
  slab(out, 'trim', F, [[-1.7, 6.6], [1.7, 6.6], [1.7, 7.9], ...arch(1.7, 7.9, 6).slice(1, -1).reverse(), [-1.7, 7.9]], 0, 0.22, RELIEF, { back: false });
  win(out, F, 0, -0.2, 2.5, 6, L, { pane: 'door', glass: DOOR, frame: TRIM, fw: 0.3, fd: 0.3, lights: 2 });
  if (L < 3) return;
  bud(out, 'trim', F.P(0, base + 3.7, 1.4), 0.35, 0.5, DARK);
  // Canopies, figures of the relief and cusps of the outer arch.
  for (const u of [-1.05, -0.35, 0.35, 1.05]) figure(out, F.P(u, 6.7, 0.32), 1.5 + (Math.abs(u) < 0.5 ? 0.7 : 0), 3, RELIEF);
  for (let i = 1; i < 16; i++) {
    const a = (i * Math.PI) / 16;
    bud(out, 'trim', F.P(2.9 * Math.cos(a), base + 2.9 * Math.sin(a), 1.45), 0.13, 0.16, TRIM);
    bud(out, 'trim', F.P(3.42 * Math.cos(a), base + 3.42 * Math.sin(a), 1.45), 0.13, 0.16, DARK);
  }
  for (const s of [-1, 1]) for (const [r, d] of [[2.5, 0.95], [2.85, 1.35]]) {
    const p = F.P(s * r, 0, d);
    lathe(out, 'trim', [p[0], p[2]], [[5.6, 0.12, 0.12], [6.1, 0.26, 0.26], [7, 0.2, 0.2], [7.6, 0.05, 0.05]], 6, DARK);
  }
}

function model(out, L) {
  front(out, L);
  for (const t of TOWERS) tower(out, t, L);
  nave(out, L);
  aisles(out, L);
}

const draw = (L) => (out) => model(out, L);
export const raw = { skyline: draw(0), district: draw(1), street: draw(2), closeup: draw(3) };
const over = [...new Set(OVER)];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
