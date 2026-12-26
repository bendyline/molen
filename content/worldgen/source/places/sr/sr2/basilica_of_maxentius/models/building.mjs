/**
 * The Basilica of Maxentius (Basilica of Constantine), Rome, as it stands: the three great vaulted bays of the north
 * aisle with their coffers, windows and apse, the springers of the lost nave vaults on the piers, the east wall of
 * the nave with its broken slope, the niched wall and the apse foundation at the west, the stubs of the south piers,
 * and the retaining wall towards the Via dei Fori Imperiali behind.
 *
 * Frame (footprint.json): +X runs along the nave to the east-south-east, +Z towards the Forum (south-south-west), the
 * origin is by the front of the middle bay. Y = 0 is the level of the graded ground, the gravel floor of the nave lies at 0.3 on a terrace: the ground falls away
 * from it to the west and south, so walls there run down to -6.5. The plan follows Dehio's survey fitted to the
 * mapped outlines; heights follow the published 24.5 m of the aisle vaults and photographs scaled on the bays.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, outwardRing, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  vault: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.7 },
  ground: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
  green: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const BRICK = rgb('ae9e8d'),
  BRICK2 = rgb('a19180'),
  OLD = rgb('978778'),
  RED = rgb('967c6d'),
  ARCH = rgb('a48c7b'),
  INNER = rgb('938579'),
  VAULT = rgb('877a6d'),
  COFFER = rgb('6a5b50'),
  COFFER2 = rgb('5a4d44'),
  RUBBLE = rgb('948a80'),
  RUBBLE2 = rgb('857a70'),
  TOP = rgb('a59886'),
  GRAVEL = rgb('c4bfb0'),
  GRASS = rgb('7f8a5e'),
  IVY = rgb('5f6f45'),
  MARBLE = rgb('d2cdc4'),
  COPING = rgb('b8ac9b'),
  DOME = rgb('8b7b6d'),
  SHADOW = rgb('4c433c'),
  DARK = rgb('332d28'),
  STEEL = rgb('6f6f6c'),
  SLATE = rgb('62625f');

const pick = (detail, ...values) => values[detail];
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((v, i) => v - b[i]);
/** A polygon turned to look along dir. */
function facing(out, slot, points, dir, color) {
  const n = cross(less(points[1], points[0]), less(points[2], points[0]));
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}
/** A flat top on an outline that may have inward corners, where a fan would reach over them. */
const level = (out, slot, ring, y, color) => out.addCap(slot, 'palette:#ffffff', outwardRing(ring), [], () => y, [0, 1, 0], (p) => p, color);
const dice = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const shade = (c, k) => c.map((v, i) => (i < 3 ? v * k : v));
/** An arched opening's outline: foot, head, foot. */
function arch(u, half, low, spring, steps) {
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A wall panel between u0 and u1 from `low` to a height `top` (a number or a function of u), with an arched hole. */
function panel(out, slot, F, u0, u1, low, top, hole, d, color, extra = []) {
  const T = typeof top === 'function' ? top : () => top,
    head = hole ? hole.slice(1, -1) : [],
    left = hole?.[0][0],
    right = hole?.at(-1)[0];
  const at = (u) => {
    for (let i = 0; i + 1 < head.length; i++)
      if (u <= head[i + 1][0] + 1e-6) {
        const k = (u - head[i][0]) / (head[i + 1][0] - head[i][0] || 1);
        return head[i][1] + (head[i + 1][1] - head[i][1]) * k;
      }
    return head.at(-1)[1];
  };
  const cuts = [u0, u1, ...extra, ...head.map((p) => p[0])]
    .filter((u) => u >= u0 - 1e-6 && u <= u1 + 1e-6)
    .sort((a, b) => a - b)
    .filter((u, i, all) => !i || u - all[i - 1] > 1e-3);
  if (hole && hole[0][1] > low + 0.01) flat(out, slot, F, left, right, low, hole[0][1], d, color);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]],
      m = (a + b) / 2,
      over = hole && m > left && m < right,
      [ya, yb] = over ? [at(a), at(b)] : [low, low];
    if (T(a) - ya < 0.02 && T(b) - yb < 0.02) continue;
    if (T(a) - ya < 0.02 || T(b) - yb < 0.02) {
      tri(out, slot, F.P(a, ya, d), F.P(b, yb, d), T(a) - ya < 0.02 ? F.P(b, T(b), d) : F.P(a, T(a), d), color);
      continue;
    }
    quad4(out, slot, F.P(a, ya, d), F.P(b, yb, d), F.P(b, T(b), d), F.P(a, T(a), d), color);
  }
}
/** The inside faces of a hole between depth d and depth e (deeper), looking into the hole. */
function reveal(out, slot, F, hole, d, e, color, sill = false) {
  const u = (hole[0][0] + hole.at(-1)[0]) / 2,
    y = hole[0][1] + 1;
  const list = sill ? [...hole, hole[0]] : hole;
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i], list[i + 1]],
      p = F.P(...a, d),
      c = F.P(u, Math.max(y, a[1] - 1), (d + e) / 2);
    facing(out, slot, [p, F.P(...b, d), F.P(...b, e), F.P(...a, e)], less(c, p), color);
  }
}
/** A flat arched ring on a wall, thickness w, with its outer edge. */
function ringOn(out, slot, F, u, half, spring, w, steps, d, color, back) {
  const a = roundArch(half, steps),
    b = roundArch(half + w, steps);
  for (let i = 0; i < steps; i++) {
    const q = [a[i], a[i + 1], b[i + 1], b[i]].map(([x, y]) => F.P(u + x, spring + y, d));
    facing(out, slot, q, [F.normal[0], 0, F.normal[1]], fine ? shade(color, i % 2 ? 0.93 : 1.03) : color);
    if (back !== undefined) {
      const m = b[i],
        n = b[i + 1];
      facing(out, slot, [F.P(u + m[0], spring + m[1], back), F.P(u + n[0], spring + n[1], back), F.P(u + n[0], spring + n[1], d), F.P(u + m[0], spring + m[1], d)], [0, 1, 0], color);
    }
  }
}
/** A closed niche: hole, sides and back. */
function niche(out, F, u0, u1, low, top, hole, depth, wall, inside) {
  panel(out, 'brick', F, u0, u1, low, top, hole, 0, wall);
  reveal(out, 'brick', F, hole, 0, -depth, inside, true);
  fan(out, 'brick', hole.map(([u, y]) => F.P(u, y, -depth)).reverse(), inside);
}
/** A broken wall along a line, `t` thick, its top through the given heights. */
function broken(out, slot, a, b, t, y0, tops, color, topColor = RUBBLE) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = [(-(b[1] - a[1]) / l) * (t / 2), ((b[0] - a[0]) / l) * (t / 2)],
    s = tops.length - 1;
  const P = (k, side, y) => [a[0] + ((b[0] - a[0]) * k) / s + n[0] * side, y, a[1] + ((b[1] - a[1]) * k) / s + n[1] * side];
  for (let k = 0; k < s; k++) {
    for (const side of [-1, 1])
      facing(out, slot, [P(k, side, y0), P(k + 1, side, y0), P(k + 1, side, tops[k + 1]), P(k, side, tops[k])], [n[0] * side, 0, n[1] * side], color);
    facing(out, 'rubble', [P(k, -1, tops[k]), P(k + 1, -1, tops[k + 1]), P(k + 1, 1, tops[k + 1]), P(k, 1, tops[k])], [0, 1, 0], topColor);
  }
  for (const [k, sign] of [[0, -1], [s, 1]])
    facing(out, slot, [P(k, -1, y0), P(k, 1, y0), P(k, 1, tops[k]), P(k, -1, tops[k])], [(b[0] - a[0]) * sign, 0, (b[1] - a[1]) * sign], color);
}

let fine = false,
  seed = 1;
/** Patches of odd brickwork and the small holes of the scaffolding, scattered over a wall. */
function wear(out, F, u, U, y, Y, color, patches, holes) {
  if (!fine) return;
  for (let i = 0; i < patches; i++) {
    const s = seed + i,
      w = Math.min(U - u, 1.2 + 2 * dice(s)),
      h = 0.5 + 1.1 * dice(s + 0.7),
      a = u + dice(s + 0.3) * (U - u - w),
      b = y + dice(s + 0.5) * (Y - y - h);
    flat(out, 'brick', F, a, a + w, b, b + h, 0.05, shade(color, 0.84 + 0.24 * dice(s + 0.9)));
  }
  for (let i = 0; i < holes; i++) {
    const s = seed + 50 + i,
      a = u + 0.2 + dice(s + 0.3) * (U - u - 0.6),
      b = y + 0.4 + Math.floor(dice(s + 0.5) * ((Y - y - 0.8) / 1.5)) * 1.5;
    flat(out, 'dark', F, a, a + 0.24, b, b + 0.24, 0.07, DARK);
  }
  seed += patches + holes;
}

const FLOOR = 0.3,
  FRONT = 2.7,
  STEP = 0.9,
  NORTH = -17.5,
  BACK = -19.9,
  ROOF = 27,
  SPRING = 12.65,
  R = 10.85,
  V = 11.45,
  BAYS = [-25, 1.25, 27.5],
  WINDOWS = [-7.1, 0, 7.1],
  LEFT = -38.9,
  RIGHT = 43.5,
  DEEP = -7.4;
const SOUTH = facade([0, FRONT], [1, 0]),
  INSIDE = facade([0, NORTH], [1, 0]),
  OUTSIDE = facade([0, BACK], [-1, 0]);
const top = (u) => ROOF + 0.25 * Math.sin(u * 0.9) + 0.18 * Math.sin(u * 2.3);

/** The south face with its three great arches. */
function front(out, detail) {
  const steps = pick(detail, 5, 12, 18, 24),
    edges = [LEFT, -11.9, 14.4, RIGHT],
    t = detail > 1 ? top : () => ROOF;
  BAYS.forEach((c, i) => {
    const hole = arch(c, R, 0, SPRING, steps);
    panel(out, 'brick', SOUTH, edges[i], edges[i + 1], -0.4, t, hole, 0, BRICK, detail > 1 ? [edges[i] + 2.2, edges[i + 1] - 2.2] : []);
    reveal(out, 'brick', SOUTH, hole, 0, STEP - FRONT, INNER);
    // The step from the front arch to the wider bay behind it.
    {
      const F = facade([0, STEP], [-1, 0]),
        a = roundArch(R, steps),
        b = roundArch(V, steps);
      for (let k = 0; k < steps; k++)
        facing(out, 'brick', [F.P(-c + a[k][0], SPRING + a[k][1], 0), F.P(-c + a[k + 1][0], SPRING + a[k + 1][1], 0), F.P(-c + b[k + 1][0], SPRING + b[k + 1][1], 0), F.P(-c + b[k][0], SPRING + b[k][1], 0)], [0, 0, -1], INNER);
      for (const s of [-1, 1]) flat(out, 'brick', F, ...(s < 0 ? [-c - V, -c - R] : [-c + R, -c + V]), 0, SPRING, 0, INNER);
    }
    if (detail > 1) {
      ringOn(out, 'brick', SOUTH, c, R, SPRING, 1.5, steps, 0.07, ARCH, detail > 2 ? 0 : undefined);
      if (detail > 2) ringOn(out, 'brick', SOUTH, c, R + 0.7, SPRING, 0.12, steps, 0.12, shade(ARCH, 0.86));
    }
  });
  const piers = [[LEFT, -35.95], [-14, -9.7], [12.2, 16.6], [38.45, RIGHT]];
  piers.forEach(([a, b], i) => {
    wear(out, SOUTH, a + 0.1, b - 0.1, 0.5, 20, BRICK, 11, 16);
    if (detail > 1 && i) fbox(out, 'trim', SOUTH, a + 0.2, b - 0.2, 9.3, 9.6, 0, 0.28, rgb('9f978c'), { bottom: true });
  });
  if (detail > 2) BAYS.forEach((c) => wear(out, SOUTH, c - 9, c + 9, 25.3, 26.7, BRICK2, 5, 0));
  if (detail > 2)
    for (const c of BAYS) for (const y of [9.4, 9.75]) beam(out, 'trim', [c - R - 0.6, y, FRONT + 0.16], [c + R + 0.6, y, FRONT + 0.16], 0.1, 0.1, STEEL);
}

/** The barrel vault of a bay with octagonal coffers. */
function vault(out, detail, c) {
  const rows = pick(detail, 5, 12, 12, 12),
    cols = 6,
    P = (a, z, r = V) => [c - r * Math.cos(a), SPRING + r * Math.sin(a), z],
    axis = [c, SPRING, 0],
    at = (k) => (Math.PI * k) / rows,
    Z = (j) => NORTH + ((STEP - NORTH) * j) / cols;
  const lit = (p) => [axis[0] - p[0], axis[1] - p[1], 0];
  for (let k = 0; k < rows; k++) {
    if (detail < 2) facing(out, 'vault', [P(at(k), NORTH), P(at(k + 1), NORTH), P(at(k + 1), STEP), P(at(k), STEP)], lit(P(at(k + 0.5), 0)), VAULT);
    else for (let j = 0; j < cols; j++) coffer(out, P, at(k), at(k + 1), Z(j), Z(j + 1), lit, detail);
  }
  if (detail < 3) return;
  // The small lozenges between the octagons.
  for (let k = 1; k < rows; k++)
    for (let j = 1; j < cols; j++) {
      const q = [[-0.032, 0], [0, -0.38], [0.032, 0], [0, 0.38]].map(([a, z]) => P(at(k) + a, Z(j) + z, V - 0.07));
      facing(out, 'dark', q, lit(P(at(k), 0)), COFFER2);
    }
}
const OCT = [[-1, -0.41], [-0.41, -1], [0.41, -1], [1, -0.41], [1, 0.41], [0.41, 1], [-0.41, 1], [-1, 0.41]];
/** One coffer: the field round it, two steps in and the floor. */
function coffer(out, P, a0, a1, z0, z1, lit, detail) {
  const am = (a0 + a1) / 2,
    zm = (z0 + z1) / 2,
    ha = (a1 - a0) / 2,
    hz = (z1 - z0) / 2,
    look = lit(P(am, zm)),
    ring = (k, deep) => OCT.map(([s, t]) => P(am + s * ha * k, zm + t * hz * k, V + deep));
  const outer = ring(0.86, 0),
    inner = ring(0.86, 0.35),
    second = ring(0.56, 0.35),
    third = ring(0.56, 0.65),
    corner = (s, t) => P(am + s * ha, zm + t * hz);
  const C = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
  // The field: a corner piece and a strip on each side.
  [[0, 1, 0], [2, 3, 1], [4, 5, 2], [6, 7, 3]].forEach(([p, q, k]) => facing(out, 'vault', [outer[p], outer[q], C[k]], look, VAULT));
  [[1, 2, 0, 1], [3, 4, 1, 2], [5, 6, 2, 3], [7, 0, 3, 0]].forEach(([p, q, k, l]) => facing(out, 'vault', [outer[p], outer[q], C[l], C[k]], look, VAULT));
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8,
      to = less(P(am, zm, V + 0.2), outer[i]);
    facing(out, 'vault', [outer[i], outer[j], inner[j], inner[i]], to, COFFER);
    if (detail < 3) continue;
    facing(out, 'vault', [inner[i], inner[j], second[j], second[i]], look, COFFER);
    facing(out, 'vault', [second[i], second[j], third[j], third[i]], to, COFFER2);
  }
  facing(out, 'vault', detail < 3 ? inner : third, look, COFFER2);
}

/** The height of a bay's end wall, tucked a little into the vault above it. */
const under = (c) => (u) => SPRING + 0.12 + Math.sqrt(Math.max(0, V * V - (u - c) ** 2));
/** A dark blind opening for the farthest level. */
const blind = (out, F, u, half, y, spring) =>
  fan(out, 'dark', [F.P(u - half, y, 0.14), F.P(u + half, y, 0.14), F.P(u + half, spring, 0.14), F.P(u, spring + half, 0.14), F.P(u - half, spring, 0.14)], SHADOW);
/** The north wall from far away. */
function northPlain(out) {
  flat(out, 'brick', OUTSIDE, -RIGHT, 43, DEEP, ROOF, 0, OLD);
  for (const c of BAYS) {
    const k = [-1, -0.6, 0, 0.6, 1].map((s) => INSIDE.P(c + s * V, SPRING + V * Math.sqrt(1 - s * s), 0));
    fan(out, 'brick', [INSIDE.P(c - V, 0, 0), INSIDE.P(c + V, 0, 0), ...k.reverse()], INNER);
    if (c === BAYS[1]) continue;
    for (const w of WINDOWS) {
      blind(out, INSIDE, c + w, 2.4, 11.7, 17.4);
      blind(out, OUTSIDE, -c - w, 2.4, 11.7, 17.4);
      if (c < 0) blind(out, INSIDE, c + w, 2.7, 0.2, 6.4);
      if (c < 0) blind(out, OUTSIDE, -c - w, 2.7, 0.2, 6.4);
    }
  }
}
/** The north wall with two rows of windows, inside and outside. */
function northWall(out, detail) {
  if (!detail) return northPlain(out);
  const steps = pick(detail, 2, 5, 8, 12),
    MID = 10.7;
  BAYS.forEach((c, b) => {
    const lunette = under(c),
      kinks = Array.from({ length: 13 }, (_, k) => c - V * Math.cos((Math.PI * k) / 12));
    if (b === 1) return;
    WINDOWS.forEach((w, i) => {
      const u0 = i ? c + w - 3.55 : c - V,
        u1 = i < 2 ? c + w + 3.55 : c + V,
        low = arch(c + w, 2.7, 0, 6.4, steps),
        high = arch(c + w, 2.42, 11.7, 17.4, steps),
        closed = b === 2 && i !== 1,
        extra = kinks;
      panel(out, 'brick', INSIDE, u0, u1, 0, MID, low, 0, INNER);
      panel(out, 'brick', INSIDE, u0, u1, MID, lunette, high, 0, INNER, extra);
      if (closed) {
        reveal(out, 'brick', INSIDE, low, 0, -0.8, INNER);
        fan(out, 'brick', low.map(([u, y]) => INSIDE.P(u, y, -0.8)).reverse(), shade(INNER, 0.9));
      } else reveal(out, 'brick', INSIDE, low, 0, BACK - NORTH, INNER);
      reveal(out, 'brick', INSIDE, high, 0, BACK - NORTH, INNER, true);
      // Outside.
      const U0 = i ? c + w - 3.55 : b ? 14.4 : -43,
        U1 = i < 2 ? c + w + 3.55 : b ? RIGHT : -11.9,
        turn = (hole) => hole.map(([u, y]) => [-u, y]).reverse();
      panel(out, 'brick', OUTSIDE, -U1, -U0, b ? -2 : DEEP, MID, closed ? undefined : turn(low), 0, OLD);
      panel(out, 'brick', OUTSIDE, -U1, -U0, MID, ROOF, turn(high), 0, OLD);
      if (detail > 2) {
        ringOn(out, 'brick', OUTSIDE, -c - w, 2.42, 17.4, 1.05, steps, 0.06, ARCH);
        if (!closed && !b) ringOn(out, 'brick', OUTSIDE, -c - w, 2.7, 6.4, 1, steps, 0.06, ARCH);
      }
    });
    wear(out, OUTSIDE, -c - 13, -c + 13, 21.5, 26.5, OLD, 14, 0);
    for (const w of WINDOWS) wear(out, INSIDE, c + w - 3, c + w + 3, 8.4 + 0.9, 10.2, INNER, 0, 4);
    wear(out, OUTSIDE, b ? -RIGHT + 0.3 : 35.6, b ? -37.4 : 42.6, 6, 26, OLD, 10, 18);
    if (detail > 1) fbox(out, 'brick', INSIDE, c - V + 0.1, c + V - 0.1, MID - 0.35, MID + 0.15, 0, 0.22, shade(INNER, 0.92), { bottom: true });
  });
  // The middle bay opens into the apse, whose drum hides most of the wall outside.
  const c = BAYS[1],
    hole = arch(c, 9.15, 0, SPRING, pick(detail, 4, 6, 10, 18)),
    lunette = under(c);
  panel(out, 'brick', INSIDE, c - V, c + V, 0, lunette, hole, 0, INNER, Array.from({ length: 13 }, (_, k) => c - V * Math.cos((Math.PI * k) / 12)));
  reveal(out, 'brick', INSIDE, hole, 0, -0.95, INNER);
  flat(out, 'brick', OUTSIDE, -14.4, 11.9, 17, ROOF, 0, OLD);
  flat(out, 'brick', OUTSIDE, -14.4, -c - 10, -2, 17, 0, OLD);
  flat(out, 'brick', OUTSIDE, -c + 10, 11.9, DEEP, 17, 0, OLD);
}

/** The apse of the middle bay: niched wall and conch inside, drum and dome outside. */
function apse(out, detail) {
  const c = BAYS[1],
    z0 = -18.4,
    n = pick(detail, 6, 8, 9, 9),
    r = 9.15,
    at = (k) => (Math.PI * k) / n,
    P = (a, q, y) => [c - q * Math.cos(a), y, z0 - q * Math.sin(a)];
  for (let k = 0; k < n; k++) {
    const a = P(at(k), r, 0),
      b = P(at(k + 1), r, 0),
      F = wallFace([a[0], a[2]], [b[0], b[2]]),
      l = Math.hypot(a[0] - b[0], a[2] - b[2]),
      inward = [c - (a[0] + b[0]) / 2, 0, z0 - (a[2] + b[2]) / 2];
    if (detail < 2) {
      facing(out, 'brick', [P(at(k), r, 0), P(at(k + 1), r, 0), P(at(k + 1), r, SPRING), P(at(k), r, SPRING)], inward, INNER);
    } else {
      const I = F.normal[0] * inward[0] + F.normal[1] * inward[2] > 0 ? F : wallFace([b[0], b[2]], [a[0], a[2]]);
      const m = l / 2,
        middle = k === (n - 1) / 2;
      const rows = middle ? [[0.8, 5.6, 1.15, 8.2]] : [[1.3, 4.1, 0.95], [5.1, 7.9, 0.95]];
      let low = 0;
      for (const [y, spring, half, end] of rows) {
        const Y = end ?? (y < 2 ? 4.6 : 8.6),
          h = middle ? arch(m, half, y, spring, detail > 2 ? 8 : 4) : [[m - half, y], [m - half, spring], [m + half, spring], [m + half, y]];
        if (detail > 2) niche(out, I, 0, l, low, Y, h, 0.55, INNER, shade(INNER, 0.78));
        else {
          flat(out, 'brick', I, 0, l, low, Y, 0, INNER);
          fan(out, 'dark', h.map(([u, v]) => I.P(u, v, 0.08)).reverse(), SHADOW);
        }
        low = Y;
      }
      flat(out, 'brick', I, 0, l, low, SPRING, 0, INNER);
      if (detail > 2) fbox(out, 'brick', I, 0, l, 8.6, 8.95, 0, 0.25, shade(INNER, 0.9), { bottom: true });
    }
  }
  const bands = pick(detail, 2, 3, 5, 9),
    m = pick(detail, 6, 8, 12, 18),
    Q = (i, k, R0, Y0, H) => {
      const e = (Math.PI / 2) * (i / bands);
      return P((Math.PI * k) / m, R0 * Math.cos(e), Y0 + H * Math.sin(e));
    };
  for (let i = 0; i < bands; i++)
    for (let k = 0; k < m; k++) {
      const inside = [Q(i, k, r, SPRING, r), Q(i, k + 1, r, SPRING, r), Q(i + 1, k + 1, r, SPRING, r), Q(i + 1, k, r, SPRING, r)],
        shell = [Q(i, k, 10.4, 17.4, 7), Q(i, k + 1, 10.4, 17.4, 7), Q(i + 1, k + 1, 10.4, 17.4, 7), Q(i + 1, k, 10.4, 17.4, 7)];
      const last = i === bands - 1,
        mid = Q(i + 0.5, k + 0.5, r, SPRING, r),
        look = [c - mid[0], SPRING - mid[1], z0 - mid[2]];
      facing(out, 'vault', last ? inside.slice(0, 3) : inside, look, VAULT);
      facing(out, 'rubble', last ? shell.slice(0, 3) : shell, look.map((v) => -v), DOME);
    }
  for (let k = 0; k < m; k++) {
    const a = (Math.PI * k) / m,
      b = (Math.PI * (k + 1)) / m,
      o = P((a + b) / 2, 1, 0),
      dir = [o[0] - c, 0, o[2] - z0];
    facing(out, 'brick', [P(a, 10.6, -3.5), P(b, 10.6, -3.5), P(b, 10.6, 16.7), P(a, 10.6, 16.7)], dir, OLD);
    if (!detail) continue;
    facing(out, 'brick', [P(a, 11, 16.7), P(b, 11, 16.7), P(b, 11, 17.4), P(a, 11, 17.4)], dir, shade(OLD, 0.88));
    facing(out, 'brick', [P(a, 11, 17.4), P(b, 11, 17.4), P(b, 10.3, 17.5), P(a, 10.3, 17.5)], [0, 1, 0], shade(OLD, 0.88));
    facing(out, 'brick', [P(a, 10.6, 16.7), P(b, 10.6, 16.7), P(b, 11, 16.7), P(a, 11, 16.7)], [0, -1, 0], shade(OLD, 0.8));
    if (detail > 2)
      for (const s of [0.2, 0.7]) {
        const p = P(a + (b - a) * s, 10.95, 0),
          q = P(a + (b - a) * (s + 0.12), 10.95, 0);
        const F = wallFace([p[0], p[2]], [q[0], q[2]]);
        const l = Math.hypot(p[0] - q[0], p[2] - q[2]);
        fbox(out, 'brick', F.normal[0] * dir[0] + F.normal[1] * dir[2] > 0 ? F : wallFace([q[0], q[2]], [p[0], p[2]]), 0, l, 16.2, 16.72, -0.4, 0, shade(OLD, 0.95), { bottom: true });
      }
  }
}

/** The cross walls between the bays, with their arched passages and niches. */
function crossWalls(out, detail) {
  if (!detail) {
    for (const [x, s] of [[BAYS[0] + V, 1], [BAYS[1] + V, 1], [BAYS[2] + V, 1], [BAYS[0] - V, -1], [BAYS[1] - V, -1], [BAYS[2] - V, -1]]) {
      const F = facade([x, 0], [0, s]);
      flat(out, 'brick', F, s > 0 ? NORTH : -STEP, s > 0 ? STEP : -NORTH, 0, SPRING, 0, INNER);
    }
    return flat(out, 'brick', facade([RIGHT, 0], [0, -1]), -FRONT, -BACK, -0.4, ROOF, 0, BRICK2);
  }
  const steps = pick(detail, 2, 5, 8, 14),
    walls = [
      [BAYS[0] + V, BAYS[1] - V, true, 0],
      [BAYS[1] + V, BAYS[2] - V, true, 0],
      [BAYS[2] + V, RIGHT, true, 1],
      [LEFT, BAYS[0] - V, false, -1],
    ];
  for (const [x0, x1, open, end] of walls) {
    const faces = [];
    if (end >= 0) faces.push([facade([x0, 0], [0, 1]), 1]);
    if (end <= 0) faces.push([facade([x1, 0], [0, -1]), -1]);
    faces.forEach(([F, s], i) => {
      const spans = (s > 0 ? [[NORTH, -12.9], [-12.9, -3.7], [-3.7, STEP]] : [[-STEP, 3.7], [3.7, 12.9], [12.9, -NORTH]]),
        inside = shade(INNER, 0.85);
      spans.forEach(([a, b], j) => {
        const m = (a + b) / 2;
        if (j === 1 && open) {
          const hole = arch(m, 4.1, 0, 5.4, steps);
          panel(out, 'brick', F, a, b, 0, SPRING, hole, 0, INNER);
          if (!i) reveal(out, 'brick', F, hole, 0, x0 - x1, INNER);
          if (detail > 2) ringOn(out, 'brick', F, m, 4.1, 5.4, 0.9, steps, 0.06, shade(ARCH, 0.88));
        } else {
          const hole = j === 1 ? arch(m, 1.5, 1.4, 5, detail > 2 ? 8 : 4) : arch(m, 0.9, 2.4, 4.6, detail > 2 ? 8 : 4);
          if (detail > 2) {
            niche(out, F, a, b, 0, SPRING, hole, 0.6, INNER, inside);
            wear(out, F, a + 0.2, b - 0.2, 6.2, 12.4, INNER, 5, 10);
          }
          else {
            flat(out, 'brick', F, a, b, 0, SPRING, 0, INNER);
            if (detail === 2) fan(out, 'dark', hole.map(([u, y]) => F.P(u, y, 0.08)).reverse(), SHADOW);
          }
        }
      });
    });
  }
  // The outer face of the east pier, towards the narthex.
  const E = facade([RIGHT, 0], [0, -1]),
    hole = arch(8.3, 4.1, 0, 5.4, steps);
  panel(out, 'brick', E, -FRONT, 4.1, -0.4, ROOF, undefined, 0, BRICK2);
  panel(out, 'brick', E, 4.1, 12.5, -0.4, ROOF, hole, 0, BRICK2);
  panel(out, 'brick', E, 12.5, -BACK, -0.4, ROOF, undefined, 0, BRICK2);
  wear(out, E, -2.5, 19.5, 10, 26, BRICK2, 14, 24);
}

/** The torn west face, where the outer half of the wall has come away. */
function westFace(out, detail) {
  const line = [[-43, BACK], [-43.2, -17], [-41.5, -12.5], [-39.9, -3], [LEFT, FRONT]],
    rows = pick(detail, 1, 2, 6, 15),
    per = pick(detail, 1, 1, 2, 5),
    pts = [];
  line.forEach((p, i) => {
    const q = line[i + 1];
    if (!q) return pts.push(p);
    for (let k = 0; k < per; k++) pts.push([p[0] + ((q[0] - p[0]) * k) / per, p[1] + ((q[1] - p[1]) * k) / per]);
  });
  const grid = pts.map(([x, z], i) =>
    Array.from({ length: rows + 1 }, (_, j) => {
      const edge = i === 0 || i === pts.length - 1 || j === 0 || j === rows;
      const y = DEEP + ((ROOF - DEEP) * j) / rows;
      return [x + (edge || detail < 2 ? 0 : -0.08 - 0.5 * dice(i * 13.7 + j * 7.3)), y, z];
    }),
  );
  for (let i = 0; i + 1 < pts.length; i++)
    for (let j = 0; j < rows; j++) {
      const smooth = j >= rows - 3 && i > pts.length - 9,
        tone = shade(smooth ? BRICK2 : j % 3 ? RUBBLE : RUBBLE2, 0.9 + 0.18 * dice(i * 3 + j * 11));
      facing(out, smooth ? 'brick' : 'rubble', [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1]], [-1, 0, 0], tone);
      facing(out, smooth ? 'brick' : 'rubble', [grid[i][j], grid[i + 1][j + 1], grid[i][j + 1]], [-1, 0, 0], tone);
    }
}

/** The flat roof with its railing, and the springers of the nave vaults on the piers. */
function crown(out, detail) {
  level(out, 'rubble', [[LEFT, FRONT], [RIGHT, FRONT], [RIGHT, BACK], [-43, BACK], [-43.2, -17], [-41.5, -12.5], [-39.9, -3]], ROOF, TOP);
  if (detail > 1) {
    const loop = [[-38.2, 1.9], [42.8, 1.9], [42.8, -19.2], [-42.3, -19.2], [-38.2, 1.9]];
    for (let i = 0; i + 1 < loop.length; i++) {
      const [a, b] = [loop[i], loop[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.round(l / (detail > 2 ? 2.6 : 5.5));
      for (const y of detail > 2 ? [27.75, 28.2] : [28.2]) beam(out, 'trim', [a[0], y, a[1]], [b[0], y, b[1]], 0.1, 0.1, STEEL);
      for (let k = 0; k < n; k++) {
        const x = a[0] + ((b[0] - a[0]) * k) / n,
          z = a[1] + ((b[1] - a[1]) * k) / n;
        beam(out, 'trim', [x, 26.95, z], [x, 28.2, z], 0.1, 0.1, STEEL);
      }
    }
  }
  const fins = [
    { x: [-13.6, -10.4], line: [[-11, 26.9], [-7.5, 29], [-4.2, 31], [-0.4, 32.6], [2.7, 33.2]], hole: [-3.6, -0.6, 29] },
    { x: [12.5, 16.5], line: [[-10.5, 26.9], [-8, 28.3], [-5, 30], [-2.6, 31.2], [-0.5, 31.6], [1.8, 31.4]], hole: [-4, -1.2, 28.6] },
    { x: [38.5, 43.4], line: [[-10, 26.9], [-7.5, 29.4], [-5, 31.2], [-2, 32], [2.9, 31.9]], hole: [-4.6, -1.6, 28.8] },
  ];
  fins.forEach(({ x: [a, b], line, hole }, i) => {
    const front = line.at(-1)[0],
      height = (z) => {
        for (let k = 0; k + 1 < line.length; k++)
          if (z <= line[k + 1][0] + 1e-6) return line[k][1] + ((line[k + 1][1] - line[k][1]) * (z - line[k][0])) / (line[k + 1][0] - line[k][0]);
        return line.at(-1)[1];
      },
      steps = pick(detail, 0, 0, 5, 10),
      r = (hole[1] - hole[0]) / 2,
      mid = (hole[0] + hole[1]) / 2,
      gap = steps ? arch(mid, r, 26.9, hole[2] - 0.6, steps) : undefined,
      cuts = line.slice(1, -1).map((p) => p[0]);
    const W = facade([a, 0], [0, 1]),
      E = facade([b, 0], [0, -1]),
      back = line[0][0];
    panel(out, 'brick', W, back, front, 26.9, height, gap, 0, BRICK2, detail ? cuts : []);
    panel(out, 'brick', E, -front, -back, 26.9, (u) => height(-u), gap?.map(([u, y]) => [-u, y]).reverse(), 0, BRICK2, detail ? cuts.map((u) => -u) : []);
    if (gap) reveal(out, 'brick', W, gap, 0, a - b, INNER);
    const zs = [back, ...(detail ? cuts : []), front];
    for (let k = 0; k + 1 < zs.length; k++) facing(out, 'rubble', [[a, height(zs[k]), zs[k]], [b, height(zs[k]), zs[k]], [b, height(zs[k + 1]), zs[k + 1]], [a, height(zs[k + 1]), zs[k + 1]]], [0, 1, 0], RUBBLE);
    if (i) facing(out, 'brick', [[a, 26.9, front], [b, 26.9, front], [b, height(front), front], [a, height(front), front]], [0, 0, 1], BRICK2);
  });
  // The western springer still leans out over the nave.
  const ring = (y, h, z, x = -12) => [[x - h, y, z], [x + h, y, z], [x + h, y, 1.6], [x - h, y, 1.6]];
  const rings = [ring(22.9, 1.3, 2.75), ring(23.9, 1.35, 3.6), ring(27.5, 1.35, 3.75), ring(29.9, 1.65, 4.3), ring(31.9, 2.1, 5.3), ring(32.3, 2.2, 5.5), ring(33.3, 1.95, 5.1)];
  loft(out, 'brick', detail ? rings : [rings[0], rings[1], rings[2], rings[5], rings[6]], BRICK, { cap: true });
  if (detail > 1) {
    box(out, 'marble', [-14.3, 32, 1.4], [-9.7, 32.35, 5.65], COPING, true);
    // Tufts on the heads.
    for (const [x, y, z, s] of [[-12.8, 33.3, 3.4, 0.7], [-11.2, 33.2, 1, 0.55], [14.6, 31.6, -1, 0.5], [40.4, 32, 0.5, 0.7], [42, 32, -2, 0.55]]) sphere(out, 'green', [x, y, z], [s, s * 0.6, s], IVY, pick(detail, 4, 4, 5, 7), pick(detail, 3, 3, 3, 4));
  }
}

/** The marble blocks of the great entablature still bonded into the piers. */
function blocks(out, detail) {
  if (!detail) return;
  const F = SOUTH;
  const put = (u0, u1, y0, y1, d, color = MARBLE) => fbox(out, 'marble', F, u0, u1, y0, y1, 0, d, color, { bottom: true });
  put(-14.1, -9.8, 21.7, 22.6, 1.5);
  put(-13.4, -10.5, 21, 21.75, 1.1);
  put(-12.9, -11, 17.1, 19.3, 0.9);
  put(12.9, 15.4, 20.2, 21.1, 1);
  put(13.2, 14.9, 18.2, 19.9, 0.8);
  put(38.7, 43, 21.6, 22.9, 1.7);
  put(39.1, 42.6, 20.2, 21.65, 1.25);
  put(39.6, 42.1, 18.8, 20.25, 0.8);
  if (detail < 2) return;
  // Broken corners, the scar on the middle pier, steel plates.
  put(-14.4, -13.2, 21.95, 22.35, 1.9, COPING);
  put(-10.6, -9.6, 21.8, 22.2, 1.85, COPING);
  put(42.2, 43.3, 21.9, 22.6, 2, COPING);
  for (const [u, y, w, h, d] of [[12.7, 21.3, 3.6, 2.2, 0.22], [13.1, 23.3, 2.8, 1.9, 0.32], [12.8, 25, 3.3, 1.8, 0.2]]) fbox(out, 'rubble', F, u, u + w, y, y + h, 0, d, RUBBLE2, { bottom: true });
  for (const c of [-12, 14.1, 40.9]) fbox(out, 'dark', F, c - 1, c + 1, 16.1, 16.7, 0, 0.18, SLATE, { bottom: true });
}

/** The east wall of the nave: three arches below, two above, and the long broken slope. */
function eastWall(out, detail) {
  const steps = pick(detail, 1, 5, 8, 14),
    W = facade([42.3, 0], [0, 1]),
    line = [[FRONT, 26.2], [9, 26], [13.4, 26.5], [16.2, 26], [17.4, 22.8], [19.6, 21.6], [23, 20.4], [28.5, 15.4], [31.4, 12.2]],
    height = (z) => {
      for (let k = 0; k + 1 < line.length; k++)
        if (z <= line[k + 1][0] + 1e-6) return line[k][1] + ((line[k + 1][1] - line[k][1]) * (z - line[k][0])) / (line[k + 1][0] - line[k][0]);
      return line.at(-1)[1];
    },
    E = facade([44.3, 0], [0, -1]),
    turn = (hole) => hole.map(([u, y]) => [-u, y]).reverse(),
    cuts = line.map((p) => p[0]);
  const lower = [[8.4, FRONT, 12.2], [16, 12.2, 19.8], [23.7, 19.8, 31.4]],
    upper = [[8.4, FRONT, 12.2], [15.3, 12.2, 31.4]];
  for (const [c, a, b] of lower) {
    if (!detail) {
      flat(out, 'brick', W, a, b, -0.4, 10.8, 0, BRICK2);
      flat(out, 'brick', E, -b, -a, -1.2, 10.8, 0, OLD);
      blind(out, W, c, 2.45, 0, 6.6);
      blind(out, E, -c, 2.45, 0, 6.6);
      continue;
    }
    const hole = arch(c, 2.45, 0, 6.6, steps);
    panel(out, 'brick', W, a, b, -0.4, 10.8, hole, 0, BRICK2);
    panel(out, 'brick', E, -b, -a, -1.2, 10.8, turn(hole), 0, OLD);
    reveal(out, 'brick', W, hole, 0, -2, INNER);
    if (detail > 2) for (const [F, u] of [[W, c], [E, -c]]) ringOn(out, 'brick', F, u, 2.45, 6.6, 1.1, steps, 0.06, ARCH);
  }
  for (const [c, a, b] of upper) {
    if (!detail) {
      panel(out, 'brick', W, a, b, 10.8, height, undefined, 0, BRICK2, [13.4, 17.4, 23, 28.5]);
      panel(out, 'brick', E, -b, -a, 10.8, (u) => height(-u), undefined, 0, OLD, [-13.4, -17.4, -23, -28.5]);
      blind(out, W, c, 2, 12.4, 18);
      blind(out, E, -c, 2, 12.4, 18);
      continue;
    }
    const hole = arch(c, 2, 12.4, 18, steps);
    panel(out, 'brick', W, a, b, 10.8, height, hole, 0, BRICK2, cuts);
    panel(out, 'brick', E, -b, -a, 10.8, (u) => height(-u), turn(hole), 0, OLD, cuts.map((u) => -u));
    reveal(out, 'brick', W, hole, 0, -2, INNER, true);
    if (detail > 2) for (const [F, u] of [[W, c], [E, -c]]) ringOn(out, 'brick', F, u, 2, 18, 1, steps, 0.06, ARCH);
  }
  for (let k = 0; k + 1 < line.length; k++) {
    const [z, y] = line[k],
      [z1, y1] = line[k + 1];
    facing(out, 'rubble', [[42.3, y, z], [44.3, y, z], [44.3, y1, z1], [42.3, y1, z1]], [0, 1, 0], RUBBLE);
  }
  facing(out, 'brick', [[42.3, -0.4, 31.4], [44.3, -0.4, 31.4], [44.3, 12.2, 31.4], [42.3, 12.2, 31.4]], [0, 0, 1], BRICK2);
  wear(out, W, FRONT + 0.3, 30, 0.5, 15, BRICK2, 14, 40);
  wear(out, E, -26, -FRONT, 1, 20, OLD, 12, 30);
  // The south-east pier's stump and the low walls of the narthex.
  broken(out, 'brick', [39.4, 32.4], [44, 32.4], 7.4, -1.2, detail > 1 ? [4.4, 5, 3.9, 4.3, 3.2] : [4.6, 3.8], BRICK2);
  if (!detail) return;
  broken(out, 'brick', [44, -18.6], [52.3, -18.6], 1.8, -1.2, detail > 1 ? [7.5, 6.2, 5.9, 4, 4.4, 3.1] : [6.8, 3.6], OLD);
  broken(out, 'brick', [51.4, -17.6], [51.4, 0.7], 1.8, -1.2, detail > 1 ? [3.1, 2.6, 3.8, 3.3, 1.8, 2.4, 1.6] : [3.2, 1.9], OLD);
}

/** The west end: the niched wall, the foundation of the great apse and the stumps round it. */
function westEnd(out, detail) {
  const F = facade([-36.9, 0], [0, -1]),
    tops = [[24.4, 14.2], [27, 15], [31, 14.8], [35, 13.9], [38.5, 13.3], [42, 13.5], [44.2, 12.9], [46.4, 11.6]],
    height = (z) => {
      for (let k = 0; k + 1 < tops.length; k++)
        if (z <= tops[k + 1][0] + 1e-6) return tops[k][1] + ((tops[k + 1][1] - tops[k][1]) * (z - tops[k][0])) / (tops[k + 1][0] - tops[k][0]);
      return tops.at(-1)[1];
    },
    use = pick(detail, [0, 7], [0, 2, 4, 7], [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7]).map((i) => tops[i]),
    cuts = use.map((p) => -p[0]);
  const parts = [[-46.4, -40.2, 43.2, 1.05, 5.6, true], [-40.2, -34.5, 37.6, 1.1, 6.6, false], [-34.5, -24.4, 31.2, 1.25, 5.6, true]];
  for (const [a, b, z, half, spring, round] of parts) {
    const hole = round ? arch(-z, half, 2.7, spring, detail > 2 ? 8 : 4) : [[-z - half, 2.7], [-z - half, spring], [-z + half, spring], [-z + half, 2.7]];
    if (detail > 2) {
      panel(out, 'brick', F, a, b, -0.4, 8, hole, 0, OLD);
      reveal(out, 'brick', F, hole, 0, -0.8, INNER, true);
      fan(out, 'brick', hole.map(([u, y]) => F.P(u, y, -0.8)).reverse(), shade(INNER, 0.86));
    } else {
      flat(out, 'brick', F, a, b, -0.4, 8, 0, OLD);
      if (detail > 1) fan(out, 'dark', hole.map(([u, y]) => F.P(u, y, 0.08)).reverse(), SHADOW);
    }
  }
  panel(out, 'brick', F, -46.4, -24.4, 8, (u) => height(-u), undefined, 0, OLD, cuts);
  wear(out, F, -46, -25, 7.5, 11.5, OLD, 9, 26);
  const X = -40.4,
    W = facade([X, 0], [0, 1]);
  panel(out, 'brick', W, 24.4, 46.4, DEEP, height, undefined, 0, OLD, use.map((p) => p[0]));
  wear(out, W, 25, 46, -4, 11.5, OLD, 12, 20);
  for (const z of [24.4, 46.4]) facing(out, 'brick', [[X, DEEP, z], [-36.9, DEEP, z], [-36.9, height(z), z], [X, height(z), z]], [0, 0, z < 30 ? -1 : 1], OLD);
  for (let k = 0; k + 1 < use.length; k++) facing(out, 'rubble', [[X, use[k][1], use[k][0]], [-36.9, use[k][1], use[k][0]], [-36.9, use[k + 1][1], use[k + 1][0]], [X, use[k + 1][1], use[k + 1][0]]], [0, 1, 0], RUBBLE);
  if (detail > 1) for (const [z, s] of [[25.5, 1], [28.5, 1.3], [32, 1], [36, 0.8], [42.5, 0.9]]) sphere(out, 'green', [-38.6, height(z) + 0.05, z], [s * 0.9, s * 0.5, s * 1.3], IVY, detail > 2 ? 7 : 5, detail > 2 ? 4 : 3);
  // The apse, now little more than its foundation.
  const c = [-41.4, 16.9],
    n = pick(detail, 5, 7, 12, 20),
    at = (k) => {
      const a = Math.PI / 2 + (Math.PI * k) / n;
      return [Math.cos(a), Math.sin(a)];
    },
    edge = (k) => 0.9 + (detail > 1 ? 0.75 * dice(k * 3.1 + 2) : 0.3);
  for (let k = 0; k < n; k++) {
    const [p, q] = [at(k), at(k + 1)],
      P = (d, r, y) => [c[0] + d[0] * r, y, c[1] + d[1] * r],
      out2 = [p[0] + q[0], 0, p[1] + q[1]];
    facing(out, 'brick', [P(p, 8.6, DEEP), P(q, 8.6, DEEP), P(q, 8.6, edge(k + 1)), P(p, 8.6, edge(k))], out2, OLD);
    facing(out, 'brick', [P(p, 7.2, 0), P(q, 7.2, 0), P(q, 7.2, edge(k + 1)), P(p, 7.2, edge(k))], out2.map((v) => -v), INNER);
    facing(out, 'rubble', [P(p, 8.6, edge(k)), P(q, 8.6, edge(k + 1)), P(q, 7.2, edge(k + 1)), P(p, 7.2, edge(k))], [0, 1, 0], RUBBLE);
    facing(out, 'ground', [P(p, 7.2, FLOOR), P(q, 7.2, FLOOR), [c[0], FLOOR, c[1]]], [0, 1, 0], GRAVEL);
  }
  // Stumps: the torn west wall by the aisle, the link to the apse, the south wall.
  broken(out, 'brick', [-41.4, 3.8], [-36.6, 3.8], 2.2, DEEP, detail > 1 ? [6, 8.5, 10.5, 13.5, 16.5] : [6.5, 15.5], BRICK2);
  broken(out, 'brick', [-40.8, 4.9], [-40.8, 9.2], 1.2, DEEP, detail > 1 ? [5.6, 3.2, 1.9, 1.1] : [4.5, 1.3], BRICK2);
  broken(out, 'brick', [-52, 47.4], [-35, 47.4], 3.2, DEEP, detail > 1 ? [1.4, 3, 4.4, 5.2, 5, 5.6, 4.4, 2.2, 0.9] : [2, 5.2, 1.2], BRICK2);
  if (detail > 1) broken(out, 'rubble', [-35.6, 37], [-35.6, 44.5], 2.4, -0.4, [0.8, 1.7, 1.3, 1.9, 1.2, 0.6], RUBBLE2);
}

/** The floor of the nave, the south edge and the stumps of the south piers. */
function terrace(out, detail) {
  const floor = [[-41.2, 49.4], [42.4, 49.4], [42.4, 30], [50.6, 30], [50.6, -19.7], [10.2, -19.7], [10.2, -27.2], [-7.7, -27.2], [-7.7, -19.7], [-37, -19.7], [-37, -0.1], [-41.2, -0.1]];
  extrude(out, 'brick', outwardRing(floor), DEEP, FLOOR, OLD, { topSlot: 'ground', topColor: GRAVEL });
  if (detail > 1) {
    box(out, 'green', [-34, -0.2, 3.6], [38, FLOOR + 0.08, 7.4], GRASS);
    box(out, 'green', [-30, -0.2, 14], [-4, FLOOR + 0.08, 17], shade(GRASS, 1.06));
    box(out, 'green', [20, -0.2, 11], [40, FLOOR + 0.08, 14.5], GRASS);
    // The brick face of the terrace towards the Sacred Way.
    fbox(out, 'brick', SOUTH, -35, 42.4, DEEP, 0.5, 46.1, 46.75, OLD);
  } else fbox(out, 'brick', SOUTH, -35, 42.4, DEEP, 0.1, 46.4, 46.75, OLD);
  // Stumps of the piers and what lies about.
  const rough = [
    [-12.1, 32.6, 2.3, 3, -0.4, 4.4, BRICK2],
    [14.6, 32.4, 2.2, 3, -0.4, 7.4, BRICK2],
    [-12.1, 46.6, 3, 3, DEEP, 1.5, OLD],
    [14.8, 46.6, 3.3, 2.8, DEEP, 1.7, OLD],
    [41.8, 45, 1.9, 1.9, DEEP, 1.6, OLD],
  ];
  const lump = (x, z, a, b, y, Y, color, i, n) => {
    const rows = detail > 1 ? [0, 0.3, 0.62, 0.86, 1] : [0, 0.8, 1];
    loft(
      out,
      'brick',
      rows.map((t, j) =>
        Array.from({ length: n }, (_, k) => {
          const e = (-2 * Math.PI * (k + 0.5)) / n,
            sq = Math.min(1 / Math.max(Math.abs(Math.cos(e)), 1e-6), 1 / Math.max(Math.abs(Math.sin(e)), 1e-6), 1.32),
            w = (t < 0.7 ? 1 : t < 0.9 ? 0.96 : 0.8) * (1 - (detail > 1 ? 0.07 * dice(i * 17 + j * 5 + k) : 0));
          return [x + a * sq * w * Math.cos(e), y + (Y - y) * t + (j === rows.length - 1 && detail > 1 ? 0.5 * (dice(i + k * 3) - 0.5) : 0), z + b * sq * w * Math.sin(e)];
        }),
      ),
      color,
      { cap: true },
    );
  };
  rough.forEach(([x, z, a, b, y, Y, color], i) => lump(x, z, a, b, y, Y, color, i, pick(detail, 4, 4, 8, 12)));
  if (!detail) return;
  // Fallen pieces of the nave vault and the stumps along the southern edge.
  [[34, -2.5, 1.6, 1.2, -0.3, 4.2], [31, 4.6, 1.4, 1, -0.3, 1.4], [27.5, 20, 2.6, 1.5, -0.3, 1.8]].forEach(([x, z, a, b, y, Y], i) => lump(x, z, a, b, y, Y, RUBBLE, i + 9, detail > 1 ? 7 : 4));
  for (const x of [-3, 4.6, 33]) box(out, 'brick', [x - 0.8, DEEP, 47.6], [x + 0.8, 2.9, 49.2], BRICK2);
  if (detail < 2) return;
  const posts = detail > 2 ? 26 : 13;
  for (let k = 0; k <= posts; k++) {
    const x = -34 + (72 * k) / posts;
    beam(out, 'trim', [x, 0.3, 8], [x, 1.4, 8], 0.12, 0.12, STEEL);
  }
  for (const y of detail > 2 ? [0.9, 1.35] : [1.35]) beam(out, 'trim', [-34, y, 8], [38, y, 8], 0.1, 0.1, STEEL);
}

/** The retaining wall of the 1930s round the apse and along the Via dei Fori Imperiali. */
function retaining(out, detail) {
  const H = 9.4;
  // Long wall towards the road.
  const N = wallFace([64.1, -27.1], [17.1, -25.6]),
    l = Math.hypot(47, 1.5);
  const block = outwardRing([[17.1, -25.6], [64.1, -27.1], [63.9, -21.7], [15.3, -21.6]]);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [block[i], block[(i + 1) % 4]];
    if (!detail && i === 1) continue;
    const F = wallFace(a, b);
    flat(out, 'brick', F, 0, Math.hypot(a[0] - b[0], a[1] - b[1]), -4, H, 0, OLD);
  }
  fan(out, 'green', block.map(([x, z]) => [x, H, z]).reverse(), shade(GRASS, 0.9));
  if (detail) {
    fbox(out, 'brick', N, -0.3, l + 0.2, -4, 3.9, 0, 0.35, RED);
    fbox(out, 'marble', N, -0.35, l + 0.25, 3.9, 4.25, 0, 0.5, COPING, { bottom: true });
  }
  if (detail > 1) {
    fbox(out, 'rubble', N, 0, l, H - 0.35, H + 0.1, -0.5, 0.12, RUBBLE, { bottom: true });
    // The four marble maps of the empire, as plain dark panels.
    for (const x of [46.5, 38, 29.5, 21]) {
      const u = 64.1 - x;
      fbox(out, 'marble', N, u - 2.6, u + 2.6, -1.1, 3.4, 0.35, 0.5, COPING, { bottom: true });
      flat(out, 'dark', N, u - 2.35, u + 2.35, -0.75, 3.2, 0.56, SLATE);
    }
    if (detail > 2) {
      wear(out, N, 1, l - 1, 4.5, 8.8, OLD, 16, 40);
      for (let k = 0; k < 9; k++) sphere(out, 'green', [20 + k * 5, H + 0.2, -23.6 - (k % 3) * 0.7], [2, 0.8, 1.5], shade(IVY, 0.9 + 0.06 * (k % 4)), 7, 4);
    }
  }
  // The eastern part, with arched recesses towards the narthex.
  const W = facade([60, 0], [0, 1]);
  const recess = [-17.5, -11.5, -5.5, 0],
    ends = [-21.65, -14.5, -8.5, -2.6, 2.8];
  recess.forEach((z, i) => {
    const hole = arch(z, i === 3 ? 1.5 : 2, 0.2, i === 3 ? 4.4 : 4.6, detail > 2 ? 10 : 5);
    if (detail > 1) {
      panel(out, 'brick', W, ends[i], ends[i + 1], -1.5, 8.6, hole, 0, OLD);
      reveal(out, 'brick', W, hole, 0, -1.2, INNER, true);
      fan(out, 'brick', hole.map(([u, y]) => W.P(u, y, -1.2)).reverse(), shade(INNER, 0.85));
    } else flat(out, 'brick', W, ends[i], ends[i + 1], -1.5, 8.6, 0, OLD);
  });
  const east = [[60, 2.8], [62.1, 2.7], [62.3, -0.1], [65.9, -2.4], [66.6, -16.2], [63.9, -17.4], [63.9, -21.7], [60, -21.65]];
  for (let i = 0; i + 2 < east.length; i++) {
    const [a, b] = [east[i], east[i + 1]];
    facing(out, 'brick', [[a[0], -1.5, a[1]], [b[0], -1.5, b[1]], [b[0], 8.6, b[1]], [a[0], 8.6, a[1]]], [-(b[1] - a[1]), 0, b[0] - a[0]], OLD);
  }
  level(out, 'green', east, 8.6, shade(GRASS, 0.92));
  if (detail > 2) for (let k = 0; k < 5; k++) sphere(out, 'green', [62.4 + (k % 2), 8.7, -18 + k * 4], [1.6, 0.8, 1.9], shade(IVY, 0.9 + 0.05 * k), 7, 4);
  if (!detail) return;
  // Three cross walls with an arch each, between the narthex and the eastern wall.
  for (const [z, t] of [[-9, 1.2], [-12.6, 1.1], [-15.5, 1]]) {
    const A = facade([0, z + t / 2], [1, 0]),
      hole = arch(56.2, 2.2, -0.4, 3.4, pick(detail, 0, 4, 6, 10)),
      Z = facade([0, z - t / 2], [-1, 0]);
    panel(out, 'brick', A, 52.3, 60, -1.2, 6.9, hole, 0, OLD);
    panel(out, 'brick', Z, -60, -52.3, -1.2, 6.9, hole.map(([u, y]) => [-u, y]).reverse(), 0, OLD);
    reveal(out, 'brick', A, hole, 0, -t, INNER);
    facing(out, 'green', [[52.3, 6.9, z - t / 2], [60, 6.9, z - t / 2], [60, 6.9, z + t / 2], [52.3, 6.9, z + t / 2]], [0, 1, 0], shade(GRASS, 0.9));
    facing(out, 'brick', [[52.3, -1.2, z - t / 2], [52.3, -1.2, z + t / 2], [52.3, 6.9, z + t / 2], [52.3, 6.9, z - t / 2]], [-1, 0, 0], OLD);
  }
  // The low ring round the apse.
  const c = [0.4, -18.4],
    n = pick(detail, 0, 6, 10, 16),
    ringAt = (k) => {
      const a = Math.PI * (0.03 + (0.9 * k) / n);
      return [Math.cos(a), -Math.sin(a)];
    },
    high = (k) => 4.6 - (4.2 * k) / n + (detail > 1 ? 0.5 * dice(k * 5.3) : 0);
  for (let k = 0; k < n; k++) {
    const [p, q] = [ringAt(k), ringAt(k + 1)],
      P = (d, r, y) => [c[0] + d[0] * r, y, c[1] + d[1] * r],
      dir = [p[0] + q[0], 0, p[1] + q[1]];
    facing(out, 'brick', [P(p, 15.9, -4), P(q, 15.9, -4), P(q, 15.9, high(k + 1)), P(p, 15.9, high(k))], dir, RED);
    facing(out, 'brick', [P(p, 13.2, -3), P(q, 13.2, -3), P(q, 13.2, high(k + 1)), P(p, 13.2, high(k))], dir.map((v) => -v), OLD);
    facing(out, 'rubble', [P(p, 15.9, high(k)), P(q, 15.9, high(k + 1)), P(q, 13.2, high(k + 1)), P(p, 13.2, high(k))], [0, 1, 0], RUBBLE);
    if (k === n - 1) facing(out, 'brick', [P(q, 13.2, -4), P(q, 15.9, -4), P(q, 15.9, high(n)), P(q, 13.2, high(n))], [-1, 0, 0], OLD);
  }
}

function build(out, detail) {
  fine = detail > 2;
  seed = 1;
  front(out, detail);
  for (const c of BAYS) vault(out, detail, c);
  northWall(out, detail);
  apse(out, detail);
  crossWalls(out, detail);
  westFace(out, detail);
  crown(out, detail);
  blocks(out, detail);
  eastWall(out, detail);
  westEnd(out, detail);
  terrace(out, detail);
  retaining(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'vault', 'rubble', 'ground', 'marble', 'trim', 'green', 'dark'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
