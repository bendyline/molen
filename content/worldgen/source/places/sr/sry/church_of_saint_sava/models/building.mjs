/**
 * The Church of Saint Sava on the Vračar plateau in Belgrade (Aleksandar Deroko, Bogdan Nestorović
 * and Branko Pešić, 1935-2004): a Greek cross 91 m by 78 m under a dome 35 m across, with a
 * half-dome on every arm, four corner towers, eight small towers on the arms and an apse with an
 * ambulatory to the east.
 *
 * Frame (footprint.json): origin under the dome, +X toward the apse (east), -X the main front, +Z
 * south. Y = 0 is the levelled ground; the round paved plateau stands 0.3 m above it and the church
 * floor at FLOOR. Heights are read from the scaled composite section and written as h(metres above
 * the floor). Each arm is built in the frame of its own face of the central cube (`arm`): u along the
 * wall, d out from it. Four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  spire,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.8 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.05 },
  brown: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  gold: { slot: 'door', graph: 'metal_painted', roughness: 0.36, metallic: 0.5 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
};

const MARBLE = rgb('f1eee7'),
  MARBLE_B = rgb('e6e2d8'),
  FRAME = rgb('e0dbcf'),
  COPPER = rgb('84ae9d'),
  COPPER_B = rgb('6c9b8a'),
  RIB = rgb('54796b'),
  BROWN = rgb('6b4c43'),
  GLASS = rgb('463a2c'),
  LATTICE = rgb('a58a52'),
  GOLD = rgb('e6b93f'),
  RAIL = rgb('5f8577'),
  DOOR = rgb('3b2a20'),
  MOSAIC = rgb('c9a552'),
  PAVE = rgb('b8b2a6'),
  PAVE_B = rgb('9d978b'),
  STEP = rgb('cfcbc1'),
  BASE = rgb('c9c6bf'),
  BAND = rgb('4b4a4b');

const FLOOR = 1.3;
const h = (v) => v + FLOOR;
const HX = 25.2;
const HZ = 24.6;
const BLOCK = HX - 8.8;
const EAST = 0;
const lerp = (a, b, t) => a + (b - a) * t;

/** The four faces of the cube: [direction, distance of the face, arm length to its towers' front, porch]. */
const ARMS = [
  { n: [1, 0], half: HX, length: 12.9, porch: 0, wide: 17.1, east: true },
  { n: [0, 1], half: HZ, length: 12.4, porch: 1.9, wide: 17.4 },
  { n: [-1, 0], half: HX, length: 15.3, porch: 2.6, wide: 17.1 },
  { n: [0, -1], half: HZ, length: 12.4, porch: 1.9, wide: 17.4 },
];
const arm = ({ n, half }) => facade([n[0] * half, n[1] * half], [n[1], -n[0]]);
const moved = (F, d) => ({ ...F, P: (u, y, k = 0) => F.P(u, y, k + d) });
/** Point on a circle of radius r centred c out from an arm's wall, at angle t from straight out. */
const polar = (F, c, r, t, y) => F.P(r * Math.sin(t), y, c + r * Math.cos(t));

/**
 * A wall in facade F from u0 to u1, foot y0, top given by top(u), pierced by round-headed recesses
 * [{u, hw, sill, spring, depth, back, backSlot}]; `n` straight pieces an arch, `cuts` extra breaks.
 */
function archWall(out, F, u0, u1, y0, top, arches, n, color, cuts = []) {
  const breaks = new Set([u0, u1, ...cuts.filter((c) => c > u0 && c < u1)]);
  const curve = (a, u) =>
    a.spring + Math.sqrt(Math.max(0, a.hw * a.hw - (u - a.u) * (u - a.u))) * (a.squash ?? 1);
  for (const a of arches)
    for (let i = 0; i <= n; i++) breaks.add(a.u - a.hw * Math.cos((i / n) * Math.PI));
  const us = [...breaks].sort((a, b) => a - b).filter((u, i, l) => !i || u - l[i - 1] > 1e-5);
  const wall = (a, b, ya, yb, ta, tb) =>
    quad4(out, 'marble', F.P(a, ya), F.P(b, yb), F.P(b, tb), F.P(a, ta), color);
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, b] = [us[i], us[i + 1]];
    const mid = (a + b) / 2;
    const hole = arches.find((q) => Math.abs(mid - q.u) < q.hw);
    if (!hole) {
      wall(a, b, y0, y0, top(a), top(b));
      continue;
    }
    wall(a, b, curve(hole, a), curve(hole, b), top(a), top(b));
    if (hole.sill > y0) wall(a, b, y0, y0, hole.sill, hole.sill);
  }
  for (const a of arches) {
    const d = -a.depth;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const u = a.u - a.hw * Math.cos((i / n) * Math.PI);
      pts.push([u, i === 0 || i === n ? a.spring : curve(a, u)]);
    }
    const path = [[a.u - a.hw, a.sill], ...pts, [a.u + a.hw, a.sill]];
    const side = a.side ?? FRAME;
    for (let i = 0; i + 1 < path.length; i++) {
      const [p, q] = [path[i], path[i + 1]];
      quad4(out, 'marble', F.P(p[0], p[1], d), F.P(q[0], q[1], d), F.P(q[0], q[1], 0), F.P(p[0], p[1], 0), side);
    }
    quad4(out, 'marble', F.P(a.u - a.hw, a.sill, 0), F.P(a.u + a.hw, a.sill, 0), F.P(a.u + a.hw, a.sill, d), F.P(a.u - a.hw, a.sill, d), side);
    const back = a.back ?? color,
      slot = a.backSlot ?? 'marble';
    quad4(out, slot, F.P(a.u - a.hw, a.sill, d), F.P(a.u + a.hw, a.sill, d), F.P(a.u + a.hw, a.spring, d), F.P(a.u - a.hw, a.spring, d), back);
    for (let i = 0; i + 1 < pts.length; i++)
      if (i && i + 1 < pts.length)
        tri(out, slot, F.P(pts[0][0], pts[0][1], d), F.P(pts[i + 1][0], pts[i + 1][1], d), F.P(pts[i][0], pts[i][1], d), back);
  }
}

/** A band following [u, y] points in facade F: `up` above and `down` below the line, from d0 to d1. */
function band(out, slot, F, pts, down, up, d0, d1, color, { ends = true, far = false } = {}) {
  const off = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const at = (i, k, d) => F.P(pts[i][0] + off[i][0] * k, pts[i][1] + off[i][1] * k, d);
  if (far) {
    // From afar a wedge: a sloping face under a flat top, closed against the wall.
    const e = pts.length - 1;
    down += up;
    up = 0;
    for (let i = 0; i < e; i++) {
      quad4(out, slot, at(i, -down, 0), at(i + 1, -down, 0), at(i + 1, up, d1), at(i, up, d1), color);
      quad4(out, slot, at(i, up, d1), at(i + 1, up, d1), at(i + 1, up, 0), at(i, up, 0), color);
    }
    if (!ends) return;
    tri(out, slot, at(0, -down, 0), at(0, up, d1), at(0, up, 0), color);
    tri(out, slot, at(e, -down, 0), at(e, up, 0), at(e, up, d1), color);
    return;
  }
  for (let i = 0; i + 1 < pts.length; i++) {
    const j = i + 1;
    quad4(out, slot, at(i, -down, d1), at(j, -down, d1), at(j, up, d1), at(i, up, d1), color);
    quad4(out, slot, at(i, up, d1), at(j, up, d1), at(j, up, d0), at(i, up, d0), color);
    quad4(out, slot, at(i, -down, d0), at(j, -down, d0), at(j, -down, d1), at(i, -down, d1), color);
  }
  if (!ends) return;
  const e = pts.length - 1;
  quad4(out, slot, at(0, -down, d0), at(0, -down, d1), at(0, up, d1), at(0, up, d0), color);
  quad4(out, slot, at(e, -down, d1), at(e, -down, d0), at(e, up, d0), at(e, up, d1), color);
}

/** A round-headed window on facade F, with its bronze lattice up close. */
function window(out, F, u, y0, w, height, detail, { d = 0, frame = 0.28, bars = 3 } = {}) {
  if (detail < 2) {
    if (detail === 0) height -= w * 0.12;
    const half = w / 2,
      lift = detail === 0 ? 0.3 : 0.16;
    quad4(out, 'glass', F.P(u - half, y0, d + lift), F.P(u + half, y0, d + lift), F.P(u + half, y0 + height - half * 0.6, d + lift), F.P(u - half, y0 + height - half * 0.6, d + lift), GLASS);
    if (detail)
      tri(out, 'glass', F.P(u - half, y0 + height - half * 0.6, d + lift), F.P(u + half, y0 + height - half * 0.6, d + lift), F.P(u, y0 + height, d + lift), GLASS);
    return;
  }
  if (detail === 2) {
    const half = w / 2,
      yc = y0 + height - half,
      q = half * 0.72;
    const at = (k, y) => F.P(u + k, y, d + 0.09);
    quad4(out, 'glass', at(-half, y0), at(half, y0), at(half, yc), at(-half, yc), GLASS);
    quad4(out, 'glass', at(-half, yc), at(half, yc), at(q, yc + q), at(-q, yc + q), GLASS);
    tri(out, 'glass', at(-q, yc + q), at(q, yc + q), at(0, yc + half), GLASS);
    return;
  }
  opening(out, moved(F, d), u, y0, w, height, {
    head: 'round',
    glassSlot: 'glass',
    frameSlot: 'marble',
    glass: GLASS,
    frame: FRAME,
    frameWidth: frame,
    frameDepth: 0.16,
    sill: frame > 0,
    d: 0.07,
  });
  const L = moved(F, d);
  const top = y0 + height - w / 2;
  const strip = (u0, u1, a, b, k) => quad4(out, 'gold', L.P(u0, a, k), L.P(u1, a, k), L.P(u1, b, k), L.P(u0, b, k), LATTICE);
  strip(u - 0.09, u + 0.09, y0, y0 + height - 0.1, 0.13);
  for (let i = 1; i <= bars; i++) {
    const y = lerp(y0, top, i / bars);
    strip(u - w / 2, u + w / 2, y - 0.09, y + 0.09, 0.12);
  }
}

/** A drum of arched bays under a copper dome whose eave rises over every arch. */
function wavyDome(out, F, spec, detail) {
  const { c, r, foot, sill, win, spring, lo, hi, over, profile, hw, cap } = spec;
  // From afar the drum has half as many sides.
  const far = detail === 0;
  const bays = far ? Math.ceil(spec.bays / 2) : spec.bays;
  const step = (spec.step * spec.bays) / bays;
  const from = spec.from;
  const seg = [1, 2, 4, 6][detail];
  const dive = detail > 1 ? 0.32 : 0;
  const wave = (k) => (seg === 1 ? 0 : -(hi - lo) * Math.pow(Math.abs((2 * k) / seg - 1), 2));
  for (let b = 0; b < bays; b++) {
    const t0 = from + b * step,
      t1 = t0 + step;
    const W = wallFace(
      [polar(F, c, r, t0, 0)[0], polar(F, c, r, t0, 0)[2]],
      [polar(F, c, r, t1, 0)[0], polar(F, c, r, t1, 0)[2]],
    );
    const w = W.length;
    const glazed = far ? spec.main || (b > 0 && b < bays - 1) : !(spec.blind ?? []).includes(b);
    if (detail < 2 || !glazed)
      quad4(out, 'marble', W.P(0, foot), W.P(w, foot), W.P(w, hi - 0.2), W.P(0, hi - 0.2), MARBLE);
    else
      archWall(
        out, W, 0, w, foot,
        (u) => Math.max(lerp(lo, hi, 1 - Math.pow(Math.abs((2 * u) / w - 1), 2)) - 0.25, spring + 0.2),
        [{ u: w / 2, hw, sill: sill - 0.15, spring, depth: dive }],
        detail === 3 ? 8 : 3, MARBLE,
      );
    if (glazed)
      window(out, W, w / 2, sill, win[0] * (detail ? 1 : 1.6), win[1], detail, { d: -dive, frame: 0 });
    if (detail === 3)
      // A slim shaft with a capital on every pier.
      for (const u of [0.42, w - 0.42]) {
        fbox(out, 'marble', W, u - 0.17, u + 0.17, foot + 0.1, spring - 0.2, 0, 0.26, MARBLE);
        fbox(out, 'marble', W, u - 0.28, u + 0.28, spring - 0.2, spring + 0.2, 0, 0.36, FRAME, { bottom: true });
      }
  }
  // The wavy eave.
  const total = bays * seg;
  const at = (k) => from + (k / seg) * step;
  const y = (k) => wave(k % seg === 0 && k ? 0 : k % seg);
  const section =
    detail === 3
      ? [[-0.05, -1.0], [0.3, -0.95], [0.35, -0.55], [over - 0.15, -0.45], [over, -0.05], [over - 0.5, 0.16]]
      : detail === 2
        ? [[-0.05, -0.95], [over, -0.45], [over - 0.4, 0.14]]
        : [[-0.05, -0.9], [over, 0.05]];
  for (let k = 0; k < total; k++)
    for (let i = 0; i + 1 < section.length; i++) {
      const p = (kk, [dr, dy]) => polar(F, c, r + dr, at(kk), hi + dy + y(kk));
      quad4(out, 'brown', p(k, section[i]), p(k + 1, section[i]), p(k + 1, section[i + 1]), p(k, section[i + 1]), BROWN);
    }
  // The shell: profile rows [radius, height, share of the wave].
  const end = profile.length - 1;
  const pick = [[0, end - 4, end], spec.main ? [0, 3, 6, 8, end] : [0, 3, 6, end], spec.main ? [0, 1, 2, 4, 6, 8, end] : [0, 1, 3, 5, 7, end], null][detail];
  const rim = section.at(-1);
  const rows = profile.filter((_, i) => !pick || pick.includes(i) || i === end);
  rows[0] = [r + rim[0], hi + rim[1], 1];
  const point = (kk, [pr, py, share = 0]) => polar(F, c, pr, at(kk), py + share * y(kk));
  for (let k = 0; k < total; k++)
    for (let i = 0; i + 1 < rows.length; i++) {
      const [p, q] = [rows[i], rows[i + 1]];
      if (q[0] < 1e-6) tri(out, 'copper', point(k, p), point(k + 1, p), point(k, q), COPPER);
      else quad4(out, 'copper', point(k, p), point(k + 1, p), point(k + 1, q), point(k, q), COPPER);
    }
  if (detail > 1)
    // Raised double ribs over the piers.
    for (let b = spec.main ? 0 : 1; b < bays; b++)
      for (const side of detail === 3 ? [-1, 1] : [0]) {
        const wide = detail === 3 ? 0.13 : 0.22,
          rise = detail === 3 ? 0.13 : 0.12;
        for (let i = 1; i + 1 < rows.length; i++) {
          if (rows[i + 1][0] < r * 0.2) break;
          const edge = (row, s, lift) => {
            const a = from + b * step + (side * 0.32 * Math.min(1, row[0] / r + 0.25) + s * wide) / row[0];
            return polar(F, c, row[0] + lift, a, row[1] - (row[2] ?? 0) * (hi - lo) * 0.8 + lift * 0.6);
          };
          const [p, q] = [rows[i], rows[i + 1]];
          quad4(out, 'copper', edge(p, -1, rise), edge(p, 1, rise), edge(q, 1, rise), edge(q, -1, rise), RIB);
          if (detail < 3) continue;
          quad4(out, 'copper', edge(p, -1, -0.02), edge(p, -1, rise), edge(q, -1, rise), edge(q, -1, -0.02), RIB);
          quad4(out, 'copper', edge(p, 1, rise), edge(p, 1, -0.02), edge(q, 1, -0.02), edge(q, 1, rise), RIB);
        }
      }
  if (cap) lathe(out, 'copper', [0, 0], cap, detail > 1 ? 16 : 8, RIB, { capTop: true });
}

/** A gilded cross on a ball: arms along Z, so it is broadside to the main front. */
function cross(out, [x, z], y0, height, span, t, detail, ball = 0) {
  if (ball) sphere(out, 'gold', [x, y0 + ball * 0.9, z], [ball, ball, ball], GOLD, ...(ball > 0.6 ? [[6, 4], [6, 4], [10, 6], [16, 8]][detail] : [8, 5]));
  const b = y0 + ball * 1.7;
  const mid = lerp(b, y0 + height, 0.62);
  abox(out, 'gold', [x - t / 2, b - 0.2, z - t / 2], [x + t / 2, y0 + height, z + t / 2], GOLD);
  abox(out, 'gold', [x - t / 2, mid - t / 2, z - span / 2], [x + t / 2, mid + t / 2, z + span / 2], GOLD);
  if (detail < 3) return;
  // The small bars that thicken the crossing.
  const k = span * 0.17,
    e = t * 0.62;
  for (const s of [-1, 1])
    for (const v of [-1, 1])
      abox(out, 'gold', [x - e / 2, mid + v * k * 0.95 - e, z + s * k - e / 2], [x + e / 2, mid + v * k * 0.95 + e, z + s * k + e / 2], GOLD);
}

/** The small domed turret that ends a tower: eight-sided drum, brown eave and copper cap. */
function domelet(out, [x, z], y, drum, r, top, crossTop, detail, wall = MARBLE) {
  const sides = detail === 1 ? 6 : 8;
  const rot = Math.PI / sides;
  if (detail === 0) return spire(out, 'copper', [x, z], r * 1.15, 6, y + drum * 0.6, top - y - drum * 0.6, COPPER);
  lathe(out, 'marble', [x, z], [[y - 0.3, r * 0.94, r * 0.94], [y + drum, r * 0.94, r * 0.94]], sides, wall, { rotation: rot, capTop: false });
  const e = y + drum;
  if (detail === 1)
    lathe(out, 'brown', [x, z], [[e - 0.1, r * 0.95, r * 0.95], [e + 0.42, r * 1.16, r * 1.16]], sides, BROWN, { rotation: rot, capTop: false });
  else
    lathe(out, 'brown', [x, z], [[e - 0.05, r * 0.95, r * 0.95], [e + 0.1, r * 1.13, r * 1.13], [e + 0.42, r * 1.16, r * 1.16]], sides, BROWN, { rotation: rot, capTop: true });
  const g = e + (detail ? 0.42 : 0),
    H = top - g;
  const rows = [[g, r * (detail < 3 ? 1.16 : 1.14)], [g + H * 0.12, r * 0.98], [g + H * 0.42, r * 0.84], [g + H * 0.7, r * 0.6], [g + H * 0.9, r * 0.33], [g + H, 0]];
  const pick = detail > 2 ? rows : detail > 1 ? [rows[0], rows[1], rows[3], rows[5]] : [rows[0], rows[2], rows[5]];
  lathe(out, 'copper', [x, z], pick.map(([a, b]) => [a, b, b]), detail === 3 ? 16 : sides, COPPER, { rotation: detail === 3 ? rot / 2 : rot, capTop: false });
  if (detail > 1) cross(out, [x, z], top - 0.15, crossTop - top + 0.15, (crossTop - top) * 0.62, Math.max(0.2, (crossTop - top) * 0.09), detail, detail > 2 ? (crossTop - top) * 0.1 : 0);
}

const arcPts = (u, hw, spring, rise, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * 2 - 1;
    return [u + hw * t, spring + rise * (1 - t * t)];
  });

/** A tower at a corner of the cube, above its roof: four arched gables, groined roof, attic, domelet. */
function cornerTower(out, sx, sz, detail) {
  const x0 = sx * (BLOCK - 0.1),
    x1 = sx * HX,
    z0 = sz * (HZ - 8.8),
    z1 = sz * HZ;
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  const ring = outwardRing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  if (detail === 0) {
    extrude(out, 'marble', ring, -1.2, h(37.6), MARBLE, { topSlot: 'copper', topColor: COPPER_B });
    tower(out, 'marble', [cx, cz], 4.4, 4, h(37.5), h(40.4), MARBLE, { rotation: Math.PI / 4 });
    return domelet(out, [cx, cz], h(39.6), 1.2, 3.75, h(43.9), h(47.3), 0);
  }
  const [lift, over] = detail > 1 ? [0.3, 0.3] : [0, 0];
  const n = [2, 2, 4, 8][detail];
  for (let i = 0; i < 4; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 4]);
    const w = F.length,
      m = w / 2;
    const gable = [[0, h(36.5)], ...arcPts(m, m - 0.75, h(36.5), 2.3, n), [w, h(36.5)]];
    const top = (u) => {
      for (let k = 0; k + 1 < gable.length; k++)
        if (u <= gable[k + 1][0] + 1e-6) return lerp(gable[k][1], gable[k + 1][1], (u - gable[k][0]) / (gable[k + 1][0] - gable[k][0] || 1));
      return h(36.5);
    };
    const outer = Math.abs(F.P(m, 0, 0)[0]) > HX - 0.1 || Math.abs(F.P(m, 0, 0)[2]) > HZ - 0.1;
    const y0 = outer ? -1.2 : h(32.5);
    const cuts = gable.map((p) => p[0]);
    archWall(out, F, 0, w, y0, top, [], n, MARBLE, cuts);
    window(out, F, m, h(31.1), 2.9, 5.0, detail, { frame: 0.45, bars: 4 });
    if (outer || detail > 2) band(out, 'brown', F, gable, 0.1, 0.42, -0.2, 0.5, BROWN, { far: detail < 2 });
    if (detail === 3) band(out, 'brown', F, gable, 0.4, -0.1, -0.1, 0.22, BROWN, { ends: false });
    // Half of a barrel behind each gable; two and two they make the groined roof.
    for (let k = 0; k + 1 < gable.length; k++) {
      const [a, b] = [gable[k], gable[k + 1]];
      quad4(out, 'copper', F.P(a[0], a[1] + lift, over), F.P(b[0], b[1] + lift, over), F.P(b[0], b[1] + lift, -m), F.P(a[0], a[1] + lift, -m), COPPER_B);
    }
    if (!outer) continue;
    // Slit windows and the string course on the two outer faces.
    if (detail) {
      const u = m;
      if (detail === 3) {
        window(out, F, u, h(12.7), 1.05, 14, 3, { frame: 0.3, bars: 10 });
        window(out, F, u, h(7.3), 1.05, 4.9, 3, { frame: 0.3, bars: 3 });
      } else window(out, F, u, h(7.3), 1.05, 19.4, detail);
      band(out, 'brown', F, [[-0.4, h(28.5)], [w + 0.4, h(28.5)]], 0.15, 0.25, -0.2, 0.42, BROWN, { far: detail < 2 });
    }
  }
  lathe(out, 'marble', [cx, cz], [[h(37), 3.7, 3.7], [h(39.2), 3.7, 3.7]], 8, MARBLE_B, { rotation: Math.PI / 8, capTop: false });
  domelet(out, [cx, cz], h(39.2), 1.2, 3.75, h(43.9), h(47.3), detail);
}

/** The great arch on a face of the cube and the vault behind it. */
function greatArch(out, F, detail) {
  const [lift, over] = detail > 1 ? [0.35, 0.3] : [0, 0];
  const n = [3, 5, 8, 20][detail];
  const line = [[-BLOCK, h(33.2)], ...arcPts(0, 13.2, h(33.2), 6.9, n), [BLOCK, h(33.2)]];
  const top = (u) => {
    for (let k = 0; k + 1 < line.length; k++)
      if (u <= line[k + 1][0] + 1e-6) return lerp(line[k][1], line[k + 1][1], (u - line[k][0]) / (line[k + 1][0] - line[k][0] || 1));
    return h(33.2);
  };
  archWall(out, F, -BLOCK, BLOCK, h(8), top, [], n, MARBLE, line.map((p) => p[0]));
  for (let k = 0; k + 1 < line.length; k++) {
    const [a, b] = [line[k], line[k + 1]];
    quad4(out, 'copper', F.P(a[0], a[1] + lift, over), F.P(b[0], b[1] + lift, over), F.P(b[0], b[1] + lift, -9), F.P(a[0], a[1] + lift, -9), COPPER_B);
  }
  if (detail) band(out, 'brown', F, line, 0.2, 0.5, -0.2, 0.75, BROWN, { far: detail < 2 });
  if (detail === 3) band(out, 'brown', F, line, 0.65, -0.2, -0.1, 0.35, BROWN, { ends: false });
  if (detail)
    for (const s of [-1, 1])
      band(out, 'brown', F, s < 0 ? [[-BLOCK, h(28.5)], [-12.4, h(28.5)]] : [[12.4, h(28.5)], [BLOCK, h(28.5)]], 0.15, 0.25, -0.2, 0.42, BROWN, { ends: false, far: detail < 2 });
}

/** The three-arched porch: deep recesses with doors, gold mosaics over them and columns between. */
function porch(out, F, front, detail) {
  const P = moved(F, front);
  const half = 11.2;
  const gable = (u) => lerp(h(21.8), h(16.2), Math.abs(u) / half);
  const arches = [
    { u: -6.3, hw: 2.55, sill: 0, spring: h(8.3), depth: 1.7 },
    { u: 0, hw: 3.4, sill: 0, spring: h(9.0), depth: 1.7 },
    { u: 6.3, hw: 2.55, sill: 0, spring: h(8.3), depth: 1.7 },
  ].map((a) => ({ ...a, side: FRAME, back: MARBLE_B }));
  if (detail < 2) {
    archWall(out, P, -half, half, -1.2, gable, [], 2, MARBLE, [0]);
    for (const a of detail ? arches : []) {
      const w = a.hw * 2;
      window(out, P, a.u, 0.4, w, a.spring + a.hw - 0.4, detail);
    }
  } else {
    const n = detail === 3 ? 12 : 6;
    archWall(out, P, -half, half, -1.2, gable, arches, n, MARBLE, [0]);
    const B = moved(P, -1.7);
    for (const a of arches) {
      // Door leaf, lintel and the mosaic in the arch head.
      fbox(out, 'glass', B, a.u - a.hw * 0.62, a.u + a.hw * 0.62, FLOOR, h(5.4), 0, 0.12, DOOR);
      const m = a.hw - 0.45;
      const pts = Array.from({ length: n + 1 }, (_, i) => [a.u - m * Math.cos((i / n) * Math.PI), a.spring + m * Math.sin((i / n) * Math.PI)]);
      const foot = h(6.5);
      quad4(out, 'gold', B.P(a.u - m, foot, 0.1), B.P(a.u + m, foot, 0.1), B.P(a.u + m, a.spring, 0.1), B.P(a.u - m, a.spring, 0.1), MOSAIC);
      for (let i = 1; i + 1 <= n - 0; i++)
        tri(out, 'gold', B.P(...pts[0], 0.1), B.P(...pts[i + 1], 0.1), B.P(...pts[i], 0.1), MOSAIC);
      if (detail === 3) {
        fbox(out, 'marble', B, a.u - a.hw, a.u + a.hw, h(5.5), h(6.5), 0, 0.3, FRAME, { bottom: true });
        // A robed figure in the mosaic, as a darker shape with a halo.
        const f = m * 0.36;
        fbox(out, 'brown', B, a.u - f, a.u + f, foot + 0.15, a.spring + m * 0.1, 0.1, 0.18, rgb('7c4a3a'));
        fbox(out, 'gold', B, a.u - f * 0.75, a.u + f * 0.75, a.spring + m * 0.1, a.spring + m * 0.62, 0.1, 0.18, rgb('e8cf86'));
        fbox(out, 'marble', B, a.u - 0.1, a.u + 0.1, FLOOR, h(5.4), 0.12, 0.2, rgb('54402f'));
      }
      // Carved archivolt.
      const ring = Array.from({ length: n + 1 }, (_, i) => [a.u - (a.hw + 0.05) * Math.cos((i / n) * Math.PI), a.spring + (a.hw + 0.05) * Math.sin((i / n) * Math.PI)]);
      band(out, 'marble', P, ring, 0, 0.8, 0, a.u ? 0.32 : 0.42, FRAME);
      if (detail === 3) band(out, 'marble', P, ring, 0.02, 0.24, 0.1, a.u ? 0.46 : 0.56, MARBLE);
    }
    // Columns: free-standing between the arches, engaged at the sides.
    for (const u of [-9.35, -3.6, 3.6, 9.35]) {
      const [x, , z] = P.P(u, 0, -0.35);
      const s = detail === 3 ? 12 : 6;
      if (detail === 2) lathe(out, 'marble', [x, z], [[FLOOR, 0.6, 0.6], [h(6.9), 0.5, 0.5], [h(8.35), 0.95, 0.95]], 6, MARBLE_B, { capTop: true });
      else lathe(out, 'marble', [x, z], [[FLOOR, 0.72, 0.72], [h(0.5), 0.72, 0.72], [h(0.7), 0.5, 0.5], [h(6.9), 0.46, 0.46], [h(7.1), 0.6, 0.6], [h(8.1), 0.9, 0.9], [h(8.35), 0.9, 0.9]], s, MARBLE_B, { capTop: true });
    }
    // Rose window.
    const w = 2.0,
      s = detail === 3 ? 20 : 10;
    const O = (r, i, d) => P.P(r * Math.cos((i / s) * 2 * Math.PI), h(16) + r * Math.sin((i / s) * 2 * Math.PI), d);
    for (let i = 0; i < s; i++) {
      tri(out, 'glass', P.P(0, h(16), 0.07), O(w * 0.8, i, 0.07), O(w * 0.8, i + 1, 0.07), GLASS);
      quad4(out, 'marble', O(w * 0.8, i, 0.16), O(w, i, 0.16), O(w, i + 1, 0.16), O(w * 0.8, i + 1, 0.16), FRAME);
      quad4(out, 'marble', O(w, i, 0.16), O(w, i, 0), O(w, i + 1, 0), O(w, i + 1, 0.16), FRAME);
    }
    if (detail === 3)
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        const [cu, cy] = [Math.cos(a), Math.sin(a)];
        const q = (r, k) => P.P(r * cu - k * cy, h(16) + r * cy + k * cu, 0.14);
        quad4(out, 'gold', q(-1.58, -0.09), q(1.58, -0.09), q(1.58, 0.09), q(-1.58, 0.09), LATTICE);
      }
  }
  if (detail) band(out, 'brown', P, [[-half - 0.3, gable(half)], [0, h(21.85)], [half + 0.3, gable(half)]], 0.12, 0.3, -0.3, 0.5, BROWN, { far: detail < 2 });
  // Sides and the copper roof running back to the half-dome.
  const k = detail > 1 ? 0.2 : 0;
  for (const s of [-1, 1]) {
    quad4(out, 'marble', P.P(s * half, -1.2), P.P(s * half, h(16.2)), F.P(s * half, h(16.2), front - 8), F.P(s * half, -1.2, front - 8), MARBLE_B);
    quad4(out, 'copper', P.P(0, h(21.8) + k, k * 2), P.P(s * (half + k), h(16.2) + k * 0.75, k * 2), F.P(s * (half + k), h(16.2) + k * 0.75, 5), F.P(0, h(21.8) + k, 5), COPPER);
  }
}

/** Steps up to a porch on three sides. */
function steps(out, F, front, detail) {
  const n = detail === 3 ? 7 : detail === 2 ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const y = lerp(0.3, FLOOR, (i + 1) / n),
      k = (n - 1 - i) * (2.3 / n);
    fbox(out, 'paving', F, -8.5 - k, 8.5 + k, -0.4, y, front - 2, front + 2.6 + k, STEP);
  }
}

/** A tower on the front corner of an arm, from the ground to its domelet. */
function smallTower(out, F, s, wide, length, detail) {
  const u0 = s < 0 ? -wide : 10.8,
    u1 = s < 0 ? -10.8 : wide;
  const d0 = length - 6.4;
  const cu = (u0 + u1) / 2;
  fbox(out, 'marble', F, u0, u1, detail ? -1.2 : 0.3, h(20.3), d0, length, MARBLE);
  if (detail === 0) {
    const [x, , z] = F.P(cu, 0, length - 3.2);
    return spire(out, 'copper', [x, z], 3.6, 4, h(20.3), 3.6, COPPER, { rotation: Math.PI / 4 });
  }
  const corner = [F.P(u0, 0, d0), F.P(u1, 0, d0), F.P(u1, 0, length), F.P(u0, 0, length)].map((p) => [p[0], p[2]]);
  const ring = outwardRing(corner);
  const eave = (o) => {
    const c = F.P(cu, 0, length - 3.2);
    return ring.map(([x, z]) => [x + Math.sign(x - c[0]) * o, z + Math.sign(z - c[2]) * o]);
  };
  if (detail) extrude(out, 'brown', eave(0.38), h(20.2), h(20.65), BROWN, { bottom: detail > 1 });
  const c = F.P(cu, 0, length - 3.2);
  domelet(out, [c[0], c[2]], h(20.6), 1.15, 2.6, h(24.3), h(26.4), detail);
  // Twin lights in one arch above, a slit below: on the front and on the flank.
  const faces = [
    [moved(F, length), cu],
    [wallFace(...(s > 0 ? [corner[2], corner[1]] : [corner[0], corner[3]])), 3.2],
  ];
  for (const [G, u] of detail ? faces : []) {
    if (detail === 1) {
      window(out, G, u, h(14.5), 2.2, 4, 1);
      continue;
    }
    for (const k of [-0.75, 0.75]) window(out, G, u + k, h(14.6), 0.95, 3.3, detail, { frame: 0.16, bars: 2 });
    if (detail === 3) {
      const ringPts = [[-1.75, h(14.2)], ...Array.from({ length: 11 }, (_, i) => [-1.75 * Math.cos((i / 10) * Math.PI), h(17.6) + 1.75 * Math.sin((i / 10) * Math.PI)]), [1.75, h(14.2)]].map(([a, y]) => [u + a, y]);
      band(out, 'marble', G, ringPts, 0, 0.3, 0, 0.2, FRAME);
      fbox(out, 'marble', G, u - 2.1, u + 2.1, h(13.95), h(14.25), 0, 0.3, FRAME, { bottom: true });
    }
    window(out, G, u, h(3), 0.7, 2.4, detail, { frame: 0.22, bars: 2 });
  }
}

/** Everything an arm has in common: flanks, core, half-dome, front towers. */
function armBody(out, side, detail) {
  const F = arm(side);
  const { length, wide } = side;
  const inner = length - 6.2;
  for (const s of [-1, 1]) {
    // The lower aisle between the front tower and the cube, with its lean-to roof.
    const q = (u, y, d) => F.P(s * u, y, d);
    quad4(out, 'marble', q(wide - 0.3, -1.2, -0.2), q(wide - 0.3, -1.2, inner), q(wide - 0.3, h(16.7), inner), q(wide - 0.3, h(16.7), -0.2), MARBLE_B);
    quad4(out, 'copper', q(wide - (detail > 1 ? 0 : 0.3), h(detail > 1 ? 16.75 : 16.7), -0.2), q(wide - (detail > 1 ? 0 : 0.3), h(detail > 1 ? 16.75 : 16.7), inner + 0.2), q(11.5, h(18.6), inner + 0.2), q(11.5, h(18.6), -0.2), COPPER_B);
    if (detail) {
      const e = wallFace([q(wide - 0.3, 0, inner)[0], q(wide - 0.3, 0, inner)[2]], [q(wide - 0.3, 0, 0)[0], q(wide - 0.3, 0, 0)[2]]);
      const E = s > 0 ? e : wallFace([q(wide - 0.3, 0, 0)[0], q(wide - 0.3, 0, 0)[2]], [q(wide - 0.3, 0, inner)[0], q(wide - 0.3, 0, inner)[2]]);
      band(out, 'brown', E, [[0, h(16.6)], [E.length, h(16.6)]], 0.15, 0.2, -0.3, 0.4, BROWN, { ends: false, far: detail < 2 });
    }
    smallTower(out, F, s, wide, length, detail);
  }
  // Core under the half-dome: straight cheeks, then the round base with its copper ledge.
  fbox(out, 'marble', F, -13.2, 13.2, h(9), h(21), -0.3, side.east ? length - 1.2 : inner + 1.5, MARBLE_B);
  if (detail) fbox(out, 'copper', F, -13.4, 13.4, h(20.9), h(21.25), -0.3, side.east ? length - 1.1 : inner + 1.7, COPPER_B);
  const n = [0, 6, 12, 20][detail];
  const t = (i) => -Math.PI / 2 + (i / n) * Math.PI;
  for (let i = 0; i < n; i++) {
    const p = (r, k, y) => polar(F, -0.4, r, t(k), y);
    quad4(out, 'marble', p(13, i, h(17)), p(13, i + 1, h(17)), p(13, i + 1, h(23.2)), p(13, i, h(23.2)), MARBLE);
    quad4(out, 'copper', p(13.3, i, h(23.1)), p(13.3, i + 1, h(23.1)), p(12, i + 1, h(23.6)), p(12, i, h(23.6)), COPPER_B);
    if (detail > 1)
      quad4(out, 'copper', p(13, i, h(22.85)), p(13, i + 1, h(22.85)), p(13.3, i + 1, h(23.1)), p(13.3, i, h(23.1)), COPPER_B);
  }
  wavyDome(
    out,
    F,
    {
      c: -1.3,
      r: 12.25,
      from: (-101.25 * Math.PI) / 180,
      step: Math.PI / 8,
      bays: 9,
      blind: [0, 8],
      foot: h(detail ? 23.3 : 20.5),
      sill: h(24.0),
      win: [1.5, 3.7],
      hw: 1.35,
      spring: h(26.75),
      lo: h(28.35),
      hi: h(29.4),
      over: 0.75,
      profile: [
        [12.85, h(29.55), 1], [12.1, h(30), 0.6], [11.5, h(30.8), 0.2], [10.7, h(32.3)], [9.3, h(34.1)],
        [7.4, h(35.9)], [5, h(37.3)], [2.5, h(38.15)], [0, h(38.5)],
      ],
    },
    detail,
  );
}

/** The apse: the low ambulatory with six domelets and the taller sanctuary under its own half-dome. */
function apse(out, detail) {
  const F = arm(ARMS[EAST]);
  const c = 35.5 - HX;
  const deg = Math.PI / 180;
  const n = [4, 7, 14, 28][detail];
  const t = (i) => (-92 + (184 * i) / n) * deg;
  const p = (r, i, y) => polar(F, c, r, t(i), y);
  for (let i = 0; i < n; i++) {
    quad4(out, 'marble', p(12, i, -1.2), p(12, i + 1, -1.2), p(12, i + 1, h(9.2)), p(12, i, h(9.2)), MARBLE);
    quad4(out, 'copper', p(12.2, i, h(9.55)), p(12.2, i + 1, h(9.55)), p(6.8, i + 1, h(10.9)), p(6.8, i, h(10.9)), COPPER_B);
    if (!detail) continue;
    quad4(out, 'brown', p(11.95, i, h(8.85)), p(11.95, i + 1, h(8.85)), p(12.4, i + 1, h(9.15)), p(12.4, i, h(9.15)), BROWN);
    quad4(out, 'brown', p(12.4, i, h(9.15)), p(12.4, i + 1, h(9.15)), p(12.4, i + 1, h(9.6)), p(12.4, i, h(9.6)), BROWN);
    quad4(out, 'brown', p(12.4, i, h(9.6)), p(12.4, i + 1, h(9.6)), p(11.9, i + 1, h(9.62)), p(11.9, i, h(9.62)), BROWN);
  }
  const flat = (r, a, w) => {
    const [A, B] = [-1, 1].map((s) => polar(F, c, r, a * deg + (s * w) / 2 / r, 0));
    return wallFace([A[0], A[2]], [B[0], B[2]]);
  };
  if (detail)
    for (const a of [-54, -18, 18, 54]) {
      const G = flat(12.05, a, 3.2);
      window(out, G, G.length / 2, h(2.2), 1.05, 5, detail, { d: 0.02, frame: 0.25, bars: 4 });
      if (detail < 3) continue;
      const m = G.length / 2;
      const arch = [[m - 1.5, h(1.4)], ...Array.from({ length: 13 }, (_, i) => [m - 1.5 * Math.cos((i / 12) * Math.PI), h(6.5) + 1.5 * Math.sin((i / 12) * Math.PI)]), [m + 1.5, h(1.4)]];
      band(out, 'marble', G, arch, 0, 0.42, -0.1, 0.26, FRAME);
    }
  if (detail > 1)
    for (const a of [-68, -41, -13.6, 13.6, 41, 68]) {
      const [x, , z] = polar(F, c, 9.9, a * deg, 0);
      lathe(out, 'copper', [x, z], [[h(9.7), 1.6, 1.6], [h(10.5), 1.5, 1.5], [h(11.1), 1.15, 1.15], [h(11.5), 0.6, 0.6], [h(11.65), 0, 0]], detail === 3 ? 12 : 6, COPPER, { capTop: false });
      if (detail === 3) cross(out, [x, z], h(11.6), 1.3, 0.75, 0.18, 2);
    }
  wavyDome(
    out,
    F,
    {
      c: c - 0.3,
      r: 7.9,
      from: -80 * deg,
      step: 40 * deg,
      bays: 4,
      foot: h(9.5),
      sill: h(11.6),
      win: [1.7, 5.6],
      hw: 1.55,
      spring: h(15.6),
      lo: h(18.6),
      hi: h(20.1),
      over: 0.7,
      profile: [[8.5, h(20.25), 1], [7.8, h(20.75), 0.6], [7.2, h(21.4), 0.2], [6.2, h(22.4)], [4.8, h(23.3)], [3, h(24)], [1.4, h(24.35)], [0, h(24.5)]],
    },
    detail,
  );
}

/** Plinth following the outer walls: pale stone with the dark band on it. */
const PLINTH = (() => {
  const w = 17.1,
    s = 17.4;
  const ew = 40.5,
    ee = 38.1,
    n = 37;
  return [
    [-ew, -w], [-HX, -w], [-HX, -HZ], [-s, -HZ], [-s, -n], [s, -n], [s, -HZ], [HX, -HZ], [HX, -w], [ee, -w],
    [ee, w], [HX, w], [HX, HZ], [s, HZ], [s, n], [-s, n], [-s, HZ], [-HX, HZ], [-HX, w], [-ew, w],
  ];
})();

function build(out, detail) {
  // The round plateau.
  const n = [12, 18, 40, 72][detail];
  const disc = (r) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * 2 * Math.PI), r * Math.sin((i / n) * 2 * Math.PI)]);
  extrude(out, 'paving', disc(57.5), -1.2, 0.3, PAVE);
  if (detail > 1) {
    for (const [a, b] of [[55.9, 57.45], [51.4, 52.2]]) {
      const [A, B] = [disc(a), disc(b)];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        quad4(out, 'paving', [A[i][0], 0.36, A[i][1]], [A[j][0], 0.36, A[j][1]], [B[j][0], 0.36, B[j][1]], [B[i][0], 0.36, B[i][1]], PAVE_B);
      }
    }
    const ring = outwardRing(PLINTH);
    ring.forEach((p, i) => {
      const G = wallFace(p, ring[(i + 1) % ring.length]);
      if (G.length > 30) return; // the fronts, behind their porches and the apse
      if (detail > 2) fbox(out, 'marble', G, -0.14, G.length + 0.14, -0.2, 0.95, -0.2, 0.14, BASE);
      fbox(out, 'brown', G, -0.17, G.length + 0.17, 0.95, 1.3, -0.2, 0.17, BAND);
    });
    for (const side of ARMS) {
      const F = moved(arm(side), side.length);
      for (const s of [-1, 1]) {
        const [a, b] = s < 0 ? [-side.wide, -11.2] : [11.2, side.wide];
        if (detail > 2) fbox(out, 'marble', F, a - 0.14, b + 0.14, -0.2, 0.95, -0.2, 0.14, BASE);
        fbox(out, 'brown', F, a - 0.17, b + 0.17, 0.95, 1.3, -0.2, 0.17, BAND);
      }
      if (side.east) continue;
      const G = moved(F, side.porch);
      for (const s of [-1, 1]) {
        const [a, b] = s < 0 ? [-11.2, -9.9] : [9.9, 11.2];
        if (detail > 2) fbox(out, 'marble', G, a - 0.14, b + 0.14, -0.2, 0.95, -2, 0.14, BASE);
        fbox(out, 'brown', G, a - 0.17, b + 0.17, 0.95, 1.3, -2, 0.17, BAND);
      }
    }
  }

  // Flat roof of the cube behind the arches, the four corner towers and the stepped blocks beside them.
  abox(out, 'copper', [-HX + 0.5, h(32.4), -HZ + 0.5], [HX - 0.5, h(33.3), HZ - 0.5], COPPER_B, { bottom: false });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      cornerTower(out, sx, sz, detail);
      if (detail) {
        const x = [sx * 9, sx * 16].sort((a, b) => a - b),
          z = [sz * 9, sz * 15.6].sort((a, b) => a - b);
        abox(out, 'marble', [x[0], h(33), z[0]], [x[1], h(38.6), z[1]], MARBLE_B, { bottom: false });
        abox(out, 'copper', [x[0] - 0.2, h(38.6), z[0] - 0.2], [x[1] + 0.2, h(38.9), z[1] + 0.2], COPPER_B, { bottom: false });
      }
    }
  for (const side of ARMS) {
    const F = arm(side);
    greatArch(out, F, detail);
    armBody(out, side, detail);
    if (side.east) continue;
    porch(out, F, side.length + side.porch, detail);
    if (detail) steps(out, F, side.length + side.porch, detail);
  }
  apse(out, detail);

  // The eight-sided base of the great drum, with its gallery and green railing.
  const oct = 19.6 / Math.cos(Math.PI / 8);
  lathe(out, 'marble', [0, 0], [[h(33), oct, oct], [h(44.2), oct, oct]], 8, MARBLE, { rotation: Math.PI / 8, capTop: true });
  if (detail) {
    lathe(out, 'marble', [0, 0], [[h(43.75), oct, oct], [h(43.9), oct + 0.25, oct + 0.25], [h(44.25), oct + 0.25, oct + 0.25]], 8, FRAME, { rotation: Math.PI / 8, capTop: true });
  }
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const a = [0, 1].map((k) => Math.PI / 8 + ((i + 1 - k) * Math.PI) / 4).map((v) => [oct * Math.cos(v), oct * Math.sin(v)]);
      const G = wallFace(...a);
      const rail = (y, t) => fbox(out, 'copper', G, 0, G.length, y - t, y + t, -0.18, 0, RAIL, { bottom: true });
      rail(h(45.35), 0.09);
      if (detail === 3) {
        rail(h(44.75), 0.05);
        for (let k = 0; k < 12; k++) fbox(out, 'copper', G, (k / 12) * G.length - 0.09, (k / 12) * G.length + 0.09, h(44.2), h(45.3), -0.18, 0, RAIL);
        if (i % 2) window(out, G, G.length / 2, h(40.9), 0.8, 1.7, 3, { frame: 0.2, bars: 1 });
      }
    }
  wavyDome(
    out,
    facade([0, 0], [1, 0]),
    {
      main: true,
      c: 0,
      r: 17.95,
      from: -Math.PI / 24,
      step: Math.PI / 12,
      bays: 24,
      foot: h(44),
      sill: h(45),
      win: [1.5, 4.7],
      hw: 1.35,
      spring: h(48.7),
      lo: h(50.45),
      hi: h(51.6),
      over: 0.85,
      profile: [
        [18.7, h(51.75), 1], [17.7, h(52.3), 0.6], [17, h(53.2), 0.2], [16.4, h(55)], [15.25, h(57.9)], [13.8, h(60.3)],
        [11.9, h(62.4)], [9.6, h(64.2)], [6.9, h(65.6)], [4, h(66.5)], [2, h(66.8)],
      ],
      cap: [[h(66.6), 2.3, 2.3], [h(67), 2.3, 2.3], [h(67.2), 1.3, 1.3], [h(67.8), 0.7, 0.7]],
    },
    detail,
  );
  cross(out, [0, 0], h(67.65), 10.05, 4.9, 0.62, detail, detail ? 0.98 : 0);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['paving', 'copper', 'brown', 'marble', 'glass', 'gold'],
  });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
