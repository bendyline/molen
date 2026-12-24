/**
 * Basilica of Our Lady of Peace, Yamoussoukro: a domed church on a stepped Greek cross of giant Doric
 * columns, its long porch opening on a marble plaza between two curved colonnades with four domed
 * pavilions. Pale metal dome with 24 ribs and 24 round lucarnes, gold crown and lantern, cross at 158 m.
 *
 * Frame (footprint.json): origin under the dome, +Z along the axis from the church to the plaza
 * (north-northeast), +X across it. The plan is the mapped one made symmetric about that axis (within
 * 2 m); the heights are the published ones (cross 158 m, dome 60 m high and 90 m wide, church 58 m to
 * the foot of the dome, columns of 26 m and 21 m) and the photographs' proportions.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 *
 * The church stands on its podium 1.7 m above the plaza, the arms on the plaza itself. Every arm is a
 * path (an arc of 66.5 m radius running on straight at both ends): columns, entablature and paving are
 * all placed along it by distance.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  terrace: { slot: 'roof', graph: 'plaster_lime', roughness: 0.95 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.5 },
  dome: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.25 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18 },
};

const list = (text) => text.split(' ').map((c) => rgb(c));
const SAND = rgb('e6cbb0'),
  SAND2 = rgb('dcbfa3'),
  SAND3 = rgb('eed8c0'),
  SHAFTS = list('e8cdb1 e2c5a8 ebd2b8 dfc2a6'),
  WORN = rgb('b7a08c'),
  DIRTY = rgb('9a8675'),
  CEILING = rgb('e8d8c4'),
  PANEL = rgb('e4d3c0'),
  FRAME = rgb('93796a');
const PAVING = rgb('b39a87'),
  MARBLE = rgb('e6dccb'),
  MARBLE2 = rgb('ddcfbb'),
  MARBLE3 = rgb('efe8db'),
  MARBLE4 = rgb('d2c3b0'),
  ROSE = rgb('b58a7f'),
  ROSE2 = rgb('a17b70'),
  GREY = rgb('8d857d'),
  RAY = rgb('b0968a');
const SKIN = list('e2e7e5 dee4e3 e6eae6 dae1e0'),
  RIB = rgb('efece0'),
  SEAM = rgb('a3aba8'),
  SILVER = list('dbe3ea cfd9e2 e2e8ec c6d2dc');
const GOLD = rgb('e3b04c'),
  BRONZE = rgb('b9803a'),
  STEEL = rgb('6f6a68');
const NAVY = rgb('263247'),
  LEAD = rgb('45536b'),
  OCULUS = rgb('6f4043'),
  DARK = rgb('2c2a2c');

/** A repeatable number in [0, 1) for a place in the pattern. */
function chance(a, b, c = 0) {
  let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 13, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (colors, a, b, c) => colors[Math.floor(chance(a, b, c) * colors.length)];
const DEG = Math.PI / 180;

/** The frame of a wall facing angle `a` from `at`: P(u, y, d) with d the distance out from `at`. */
const radial = (a, at = [0, 0]) => facade(at, [Math.sin(a), -Math.cos(a)]);
/** A box in a frame, both its ends open below by default. */
const block = (out, slot, F, u, half, y0, y1, d0, d1, color, bottom = true) =>
  fbox(out, slot, F, u - half, u + half, y0, y1, d0, d1, color, { bottom });
/** An upright slab in a frame: a polygon of [u, y] (counterclockwise seen from outside) between depths. */
function slab(out, slot, F, points, d0, d1, color) {
  fan(out, slot, points.map(([u, y]) => F.P(u, y, d1)), color);
  points.forEach(([u, y], i) => {
    const [v, w] = points[(i + 1) % points.length];
    quad4(out, slot, F.P(u, y, d1), F.P(u, y, d0), F.P(v, w, d0), F.P(v, w, d1), color);
  });
}
/** A raised panel on a wall: its face, its ends and its top; `under` closes it below. */
function relief(out, slot, F, u0, u1, y0, y1, d0, d1, color, under = false) {
  const P = F.P;
  quad4(out, slot, P(u0, y0, d1), P(u1, y0, d1), P(u1, y1, d1), P(u0, y1, d1), color);
  quad4(out, slot, P(u0, y0, d0), P(u0, y0, d1), P(u0, y1, d1), P(u0, y1, d0), color);
  quad4(out, slot, P(u1, y0, d1), P(u1, y0, d0), P(u1, y1, d0), P(u1, y1, d1), color);
  quad4(out, slot, P(u0, y1, d1), P(u1, y1, d1), P(u1, y1, d0), P(u0, y1, d0), color);
  if (under) quad4(out, slot, P(u0, y0, d0), P(u1, y0, d0), P(u1, y0, d1), P(u0, y0, d1), color);
}
/** A body of revolution whose faces are colored one by one. */
function turned(out, slot, [cx, cz], layers, sides, color, { cap = false, rotation = 0 } = {}) {
  const at = ([y, r], i) => {
    const a = rotation + (i / sides) * Math.PI * 2;
    return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  };
  for (let j = 0; j + 1 < layers.length; j++)
    for (let i = 0; i < sides; i++)
      quad4(out, slot, at(layers[j], i), at(layers[j + 1], i), at(layers[j + 1], i + 1), at(layers[j], i + 1), color(i, j));
  if (cap) fan(out, slot, Array.from({ length: sides }, (_, i) => at(layers.at(-1), sides - 1 - i)), color(0, layers.length - 1));
}

// ------------------------------------------------------------------ the plan of the church

/** The stepped cross, outward side to the left of each edge as facade() wants it. */
const QUARTER = [
  [29.7, 58.4],
  [41.1, 58.4],
  [41.1, 42.2],
  [57, 42.2],
  [57, 29.7],
  [76, 29.7],
];
const FRONT = 124,
  REAR = -83.6;
const mirrored = [...QUARTER].reverse();
/** Counterclockwise seen from above with +Z down the page: front left, right side, rear, left side. */
const CROSS = [
  [-29.7, FRONT],
  [29.7, FRONT],
  ...QUARTER,
  ...mirrored.map(([x, z]) => [x, -z]),
  [29.7, REAR],
  [-29.7, REAR],
  ...QUARTER.map(([x, z]) => [-x, -z]),
  ...mirrored.map(([x, z]) => [-x, z]),
].filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 0.01);
const direction = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
/** A ring moved outward by d (its corners mitred). */
function grown(ring, d) {
  return ring.map((p, i) => {
    const [ax, az] = direction(ring.at(i - 1), p),
      [bx, bz] = direction(p, ring[(i + 1) % ring.length]);
    const k = d / (1 + ax * bx + az * bz);
    return [p[0] + (-az - bz) * k, p[1] + (ax + bx) * k];
  });
}
/** Every edge of the cross with its frame, its length, whether its two ends are outer corners, and
 * where columns stand on it. A corner's own column belongs to the edge that starts there. */
const INSET = 1.9;
const EDGES = CROSS.map((a, i) => {
  const b = CROSS[(i + 1) % CROSS.length],
    t = direction(a, b),
    before = direction(CROSS.at(i - 1), a),
    after = direction(b, CROSS[(i + 2) % CROSS.length]);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const outer = (p, q) => p[0] * q[1] - p[1] * q[0] < 0;
  const start = outer(before, t),
    end = outer(t, after),
    long = L > 17;
  const own = [],
    pairs = [];
  own.push(start ? INSET : 2.2);
  if (!end) own.push(L - 2.2);
  if (long && start) pairs.push([INSET, 6.2]);
  if (long && end) pairs.push([L - 6.2, L - INSET]);
  const add = (c) => pairs.push([c - 2.15, c + 2.15]);
  if (start && end) [21.2, L - 21.2].forEach(add);
  else if (L > 60) [1 / 3, 2 / 3].forEach((k) => add(start ? 4.05 + k * (L - 6.25) : L - 4.05 - k * (L - 6.25)));
  else if (L > 22) add(start ? 14.6 : L - 14.6);
  const at = new Set([...own, ...pairs.flat()].map((v) => Math.round(v * 100) / 100));
  if (end) at.delete(Math.round((L - INSET) * 100) / 100);
  return { F: facade(a, t), t, L, start, end, long, pairs, at: [...at] };
});

// ------------------------------------------------------------------ the arms of the plaza

const ARC = { x: 58.7, z: 223.5, r: 66.5, from: -68.5 * DEG, to: 74 * DEG };
const HALF = 6.8,
  WING_A = 41,
  WING_B = 20.5,
  CHAPEL = 7.4,
  ARC_LENGTH = ARC.r * (ARC.to - ARC.from),
  ARM = WING_A + ARC_LENGTH + WING_B;
/** The arm at distance s from its end by the church: point, unit tangent and outward normal. */
function along(side, s) {
  const on = Math.min(Math.max(s - WING_A, 0), ARC_LENGTH),
    over = s - WING_A - on,
    a = ARC.from + on / ARC.r;
  const n = [Math.cos(a), Math.sin(a)],
    t = [-n[1], n[0]];
  return {
    p: [side * (ARC.x + ARC.r * n[0] + over * t[0]), ARC.z + ARC.r * n[1] + over * t[1]],
    t: [side * t[0], t[1]],
    n: [side * n[0], n[1]],
  };
}
/** Frames of the outward and the plaza face of an arm at s; d counts out from its middle line. */
const face = (side, s, out) => {
  const { p, n } = along(side, s);
  return radial(Math.atan2(n[1] * out, n[0] * out), p);
};
/** Distances along an arm between s0 and s1, close enough together to follow the arc. */
function stations(s0, s1, step) {
  const a = Math.max(s0, WING_A),
    b = Math.min(s1, WING_A + ARC_LENGTH),
    list = [s0];
  if (b > a) {
    const n = Math.max(1, Math.round((b - a) / step));
    for (let i = 0; i <= n; i++) list.push(a + ((b - a) * i) / n);
  }
  list.push(s1);
  return list.filter((v, i) => i === 0 || v - list[i - 1] > 0.05);
}
/** The strip of an arm between s0 and s1, from `inner` to `outer` off its middle line, as a ring. */
function strip(side, s0, s1, inner, outer, step) {
  const s = stations(s0, s1, step);
  const at = (v, d) => {
    const { p, n } = along(side, v);
    return [p[0] + n[0] * d, p[1] + n[1] * d];
  };
  return [...s.map((v) => at(v, outer)), ...s.reverse().map((v) => at(v, inner))];
}
/** The three runs between the pavilions, and the middles of their column pairs. */
const A0 = WING_A - CHAPEL,
  A1 = WING_A + CHAPEL,
  B0 = WING_A + ARC_LENGTH - CHAPEL,
  B1 = WING_A + ARC_LENGTH + CHAPEL;
const RUNS = [
  { s0: 0, s1: A0, pairs: [3.7, 16.6, A0 - 3.4] },
  { s0: A1, s1: B0, pairs: Array.from({ length: 10 }, (_, i) => A1 + 3.6 + (i / 9) * (B0 - A1 - 7.2)) },
  { s0: B1, s1: ARM, pairs: [B1 + 3.2, ARM - 3.6] },
];

// ------------------------------------------------------------------ columns

/** A Doric column with its square plinth and abacus set along t; `flutes` shades every other face. */
function column(out, [x, z], t, y0, y1, r, detail, flutes) {
  const F = facade([x, z], t),
    color = pick(SHAFTS, Math.round(x * 3), Math.round(z * 3));
  const base = r * 0.36,
    head = r * 0.62;
  if (detail < 3) {
    // A prism with a flared head; the square blocks are only for the closeup.
    const rotation = Math.atan2(t[1], t[0]) + Math.PI / 2;
    turned(out, 'stone', [x, z], detail === 1 ? [[y0, r], [y1, r * 0.9]] : [[y0 - 0.05, r * 1.06], [y1 - r * 0.7, r * 0.88], [y1 + 0.05, r * 1.3]], detail === 1 ? 3 : 5, (i) => (i % 2 ? SAND2 : color), { rotation });
    return;
  }
  const sides = flutes ? 14 : 10;
  block(out, 'stone', F, 0, r * 1.36, y0 - 0.1, y0 + base, -r * 1.36, r * 1.36, SAND2, false);
  const shade = [color, color.map((v) => v * 0.86)];
  const foot = y0 + base,
    neck = y1 - head;
  const profile = [[foot - 0.05, r * 1.3], [foot + r * 0.3, r * 1.22], [foot + r * 0.42, r], [neck, r * 0.84], [y1 - r * 0.26, r * 1.12]];
  turned(out, 'stone', [x, z], profile, sides, (i, j) => (flutes && j === 2 ? shade[i % 2] : j === 1 ? SAND2 : color));
  block(out, 'stone', F, 0, r * 1.25, y1 - r * 0.27, y1 + 0.1, -r * 1.25, r * 1.25, SAND3);
}

// ------------------------------------------------------------------ the church

const PODIUM = 1.8,
  ARCHITRAVE = 26.6,
  PARAPET = 30.2,
  TOP = 35,
  TERRACE = 33;

/** The podium: the cross with a margin, a half round terrace before each of the three short arms and,
 * round the porch, a wide landing with rounded corners. */
function podium(k, detail) {
  const d = 1.7 + 0.5 * k,
    x = 41.1 + d,
    z = FRONT + 10 + 0.75 * k,
    n = detail > 1 ? 6 : detail ? 3 : 1,
    r = 9 + 0.6 * k;
  const ring = grown(CROSS, d).filter(([, v]) => v < 60 + d);
  // The step corners beside the porch: keep the outer ones, and run the porch side out from them.
  const keep = ring.filter(([a, v]) => !(v > 58.4 + d - 0.01 && Math.abs(a) < 41));
  const arc = (side) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (side > 0 ? 90 - (90 * i) / n : 180 - (90 * i) / n) * DEG;
      return [side * (x - r) + r * Math.cos(a), z - r + r * Math.sin(a)];
    });
  const right = keep.filter(([a, v]) => !(Math.abs(v - 58.4 - d) < 0.01)),
    split = right.findIndex(([a]) => a > 0);
  const round = [4, 4, 6, 12][detail],
    half = 29.7 + d;
  const ordered = [...right.slice(split), ...right.slice(0, split)].flatMap(([a, v], i, all) => {
    // The end edge of an arm turns into a half circle about the middle of that end.
    const [b, w] = all[(i + 1) % all.length],
      end = Math.abs(a) > 76 && a === b ? [Math.sign(a) * 76, 0, a > 0 ? 90 : 270] : v < REAR && v === w ? [0, REAR, 0] : undefined;
    if (!end) return Math.abs(a) > 76 || v < REAR ? [] : [[a, v]];
    return Array.from({ length: round + 1 }, (_, j) => {
      const t = (end[2] - (180 * j) / round) * DEG;
      return [end[0] + half * Math.cos(t), end[1] + half * Math.sin(t)];
    });
  });
  return [...arc(-1), ...arc(1), ...ordered];
}

function church(out, detail) {
  // Podium and steps.
  const risers = [0, 2, 3, 5][detail];
  if (!detail) {
    const plate = (ring, y) => extrude(out, 'marble', ring, -0.7, y, MARBLE4, { topColor: MARBLE });
    plate([[-43.5, FRONT + 11], [-32.5, REAR], [-19, REAR - 29], [19, REAR - 29], [32.5, REAR], [43.5, FRONT + 11]], PODIUM);
    plate([[-76, -32.5], [76, -32.5], [106, -18], [106, 18], [76, 32.5], [-76, 32.5], [-106, 18], [-106, -18]], PODIUM - 0.1);
  }
  for (let i = 0; i < risers; i++) {
    const k = (4 * i) / (risers - 1);
    extrude(out, 'marble', podium(k, detail), -0.7, PODIUM - (k * 1.5) / 5, i % 2 ? MARBLE2 : MARBLE4, { topColor: i ? MARBLE3 : MARBLE });
  }
  if (detail > 1) {
    // The paved apron on the lawn, then the floors.
    extrude(out, 'marble', podium(6.6, detail), -0.7, 0.28, MARBLE2, {});
    floor(out, detail);
  }

  // The great entablature on the columns.
  extrude(out, 'stone', CROSS, ARCHITRAVE, detail > 1 ? PARAPET : TOP, SAND, { bottom: true, topSlot: 'terrace', topColor: PAVING });
  if (detail > 0) {
    if (detail > 1) {
      extrude(out, 'stone', grown(CROSS, 0.2), PARAPET - 0.35, PARAPET + 0.1, SAND3, { bottom: true, topSlot: 'stone' });
      extrude(out, 'stone', grown(CROSS, -0.35), PARAPET, detail === 3 ? TOP - 0.4 : TOP, SAND2, { holes: [grown(CROSS, -1.4)], top: detail < 3 });
      if (detail === 3) extrude(out, 'stone', grown(CROSS, 0.12), TOP - 0.45, TOP, SAND3, { holes: [grown(CROSS, -1.55)], bottom: true });
      extrude(out, 'terrace', grown(CROSS, -1.2), PARAPET, TERRACE, PAVING);
    }
  }
  for (const [i, e] of EDGES.entries()) {
    if (detail === 0) {
      // A pair of columns is one prism: the four of every end, and two on each side of the porch.
      if (e.start && e.end) e.pairs.forEach(([a, b]) => prism(out, e.F, (a + b) / 2, INSET, PODIUM, ARCHITRAVE));
      else if (e.L > 60) e.pairs.slice(1).forEach(([a, b]) => prism(out, e.F, (a + b) / 2, INSET, PODIUM, ARCHITRAVE));
      continue;
    }
    for (const u of e.at) {
      const p = e.F.P(u, 0, -INSET);
      column(out, [p[0], p[2]], e.t, PODIUM, ARCHITRAVE, 1.4, detail, true);
    }
    if (detail < 2) continue;
    // Blocks of the parapet over the columns, and the raised triangles under them.
    const spans = e.pairs.map(([a, b]) => [Math.max(a - 1.9, 0), Math.min(b + 1.9, e.L)]);
    if (!e.long && e.start) spans.push([0, 4]);
    if (!e.long && e.end) spans.push([e.L - 4, e.L]);
    if (!e.start) spans.push([0.45, 3.6]);
    if (!e.end) spans.push([e.L - 3.6, e.L - 0.45]);
    for (const [a, b] of spans)
      relief(out, 'stone', e.F, a, b, PARAPET + 0.05, TOP - 0.42, -0.4, 0, SAND);
    if (detail < 3) continue;
    for (const [a, b] of e.pairs) slab(out, 'stone', e.F, [[a - 0.5, PARAPET - 0.4], [(a + b) / 2, 28.1], [b + 0.5, PARAPET - 0.4]], -0.1, 0.16, SAND3);
    if (e.start && !e.long) slab(out, 'stone', e.F, [[0.1, 28.2], [3.6, 28.2], [0.1, PARAPET - 0.4]], -0.1, 0.16, SAND3);
    if (e.start && e.end)
      // The low pediment drawn on the end of each arm.
      for (const s of [-1, 1]) {
        const c = e.L / 2,
          bar = [[c + s * 21, PARAPET + 0.2], [c + s * 19, PARAPET + 0.2], [c, 33.55], [c, 34.05]];
        slab(out, 'stone', e.F, s > 0 ? bar.reverse() : bar, -0.4, 0.14, SAND3);
      }
  }
  sanctuary(out, detail);
  if (detail === 3) ceilings(out);
}
/** Two columns seen from afar: a three-sided prism with its broad face outward. */
function prism(out, F, u, inset, y0, y1) {
  const c = [[-2.8, 1 - inset], [2.8, 1 - inset], [0, -1.4 - inset]];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [c[i], c[(i + 1) % 3]];
    quad4(out, 'stone', F.P(u + a[0], y0, a[1]), F.P(u + b[0], y0, b[1]), F.P(u + b[0], y1, b[1]), F.P(u + a[0], y1, a[1]), i ? SAND2 : SAND);
  }
}

/** The marble floors of the porch and the landing round it. */
function floor(out, detail) {
  const y = PODIUM + 0.04;
  const patch = (x0, z0, x1, z1, color, lift = 0) =>
    quad4(out, 'marble', [x0, y + lift, z1], [x1, y + lift, z1], [x1, y + lift, z0], [x0, y + lift, z0], color);
  // Dark red panels with grey borders on the landing.
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const z = 63 + i * 10.6,
        short = i % 2;
      patch(s > 0 ? 32.6 : -39.6, z, s > 0 ? 39.6 : -32.6, z + (short ? 4 : 9.4), GREY);
      patch(s > 0 ? 33.1 : -39.1, z + 0.5, s > 0 ? 39.1 : -33.1, z + (short ? 3.5 : 8.9), short ? ROSE2 : ROSE, 0.03);
    }
  // Red panels in the half round terraces.
  for (const [x, z, a] of [[76, 0, 0], [-76, 0, 180], [0, REAR, 270]])
    for (let i = 0; i < 5; i++) {
      const at = (radius, t, lift) => [x + radius * Math.cos((a + t) * DEG), y + lift, z + radius * Math.sin((a + t) * DEG)],
        [t0, t1] = [-78 + i * 32, -50 + i * 32];
      quad4(out, 'marble', at(9, t1, 0), at(23, t1, 0), at(23, t0, 0), at(9, t0, 0), GREY);
      quad4(out, 'marble', at(9.8, t1 - 1.5, 0.03), at(22.3, t1 - 1.2, 0.03), at(22.3, t0 + 1.2, 0.03), at(9.8, t0 + 1.5, 0.03), i % 2 ? ROSE2 : ROSE);
    }
  if (detail < 3) return;
  // The porch: a grid of rose bands on cream with dark squares at the crossings and in the fields.
  const nx = 10,
    nz = 11,
    pitch = 5.4,
    x0 = -27,
    z0 = 61;
  for (let i = 0; i <= nx; i++) patch(x0 + i * pitch - 0.45, z0, x0 + i * pitch + 0.45, z0 + nz * pitch, ROSE);
  for (let j = 0; j <= nz; j++) patch(x0, z0 + j * pitch - 0.45, x0 + nx * pitch, z0 + j * pitch + 0.45, ROSE, 0.03);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) patch(x0 + i * pitch + 0.45, z0 + j * pitch + 0.45, x0 + (i + 0.5) * pitch, z0 + (j + 0.5) * pitch, GREY);
}

/** Beams under the roofs of the four arms. */
function ceilings(out) {
  const y0 = ARCHITRAVE - 0.55,
    y1 = ARCHITRAVE + 0.1;
  const beam = (x0, z0, x1, z1) => fbox(out, 'stone', facade([x0, z1], [1, 0]), 0, x1 - x0, y0, y1, z0 - z1, 0, CEILING, { bottom: true });
  for (let i = 0; i < 8; i++) beam(-25.5, 60 + i * 8.6, 25.5, 61 + i * 8.6);
  for (const x of [-26.5, -13.25, 0, 13.25, 25.5]) beam(x, 59.7, x + 1, 121.4);
  for (let i = 0; i < 3; i++) beam(-25.5, -80.8 + i * 8.6, 25.5, -79.8 + i * 8.6);
  for (const x of [-26.5, -13.25, 0, 13.25, 25.5]) beam(x, -81.2, x + 1, -56);
  for (const s of [-1, 1])
    for (const x of [73, 64.4, 55.8]) beam(s > 0 ? x - 1 : -x, -27, s > 0 ? x : 1 - x, 27);
}

/** The round church under the roof: dark stained glass between piers, arched in every other bay. */
function sanctuary(out, detail) {
  if (detail === 0) return void turned(out, 'glass', [0, 0], [[PODIUM, 48.5], [ARCHITRAVE, 48.5]], 8, () => NAVY);
  turned(out, 'glass', [0, 0], [[PODIUM - 0.1, 47.3], [ARCHITRAVE + 0.1, 47.3]], 24, () => NAVY, { rotation: 7.5 * DEG });
  if (detail === 1) return;
  for (let k = 0; k < 24; k++) {
    const P = radial((7.5 + 15 * k) * DEG),
      F = radial(15 * k * DEG),
      arched = k % 2 === 0,
      head = ARCHITRAVE + 0.1;
    relief(out, 'stone', P, -1.35, 1.35, PODIUM - 0.1, head, 46.4, 48.9, SAND2);
    if (detail === 3) block(out, 'stone', P, 0, 1.6, 20.1, 21, 46.4, 49.15, SAND3);
    const wall = (a, b, y0, y1, back = 46.4) => {
      quad4(out, 'stone', F.P(a[0], y0, 47.9), F.P(b[0], y1, 47.9), F.P(b[0], head, 47.9), F.P(a[0], head, 47.9), SAND);
      quad4(out, 'stone', F.P(a[0], y0, back), F.P(b[0], y1, back), F.P(b[0], y1, 47.9), F.P(a[0], y0, 47.9), SAND2);
    };
    if (arched) {
      const n = detail === 3 ? 10 : 4,
        r = 4.7,
        y = 20.9,
        pts = Array.from({ length: n + 1 }, (_, i) => [-r * Math.cos((i / n) * Math.PI), y + r * Math.sin((i / n) * Math.PI)]);
      for (let i = 0; i < n; i++) wall(pts[i], pts[i + 1], pts[i][1], pts[i + 1][1]);
      for (const s of [-1, 1]) {
        const [a, b] = s > 0 ? [r, 5.4] : [-5.4, -r];
        quad4(out, 'stone', F.P(a, PODIUM - 0.1, 47.9), F.P(b, PODIUM - 0.1, 47.9), F.P(b, head, 47.9), F.P(a, head, 47.9), SAND);
        const jamb = [F.P(s * r, PODIUM - 0.1, 47.9), F.P(s * r, PODIUM - 0.1, 46.4), F.P(s * r, y, 46.4), F.P(s * r, y, 47.9)];
        quad4(out, 'stone', ...(s > 0 ? jamb.reverse() : jamb), SAND2);
      }
    } else wall([-5.4], [5.4], 20.4, 20.4);
    if (detail < 3) continue;
    const line = (u0, y0, u1, y1) => quad4(out, 'glass', F.P(u0, y0, 47), F.P(u1, y0, 47), F.P(u1, y1, 47), F.P(u0, y1, 47), LEAD);
    for (const u of [-2.6, 0, 2.6]) line(u - 0.12, PODIUM, u + 0.12, arched ? 24.4 : 20.6);
    for (let y = 5; y < 20.5; y += 3.8) line(-5.2, y, 5.2, y + 0.18);
  }
}

// ------------------------------------------------------------------ drum, dome and lantern

const DOME = 59.6,
  RISE = 61.6,
  DOME_TOP = 119.6,
  R0 = 46.2;
const domeRadius = (y) => R0 * Math.sqrt(Math.max(0, 1 - ((y - DOME) / RISE) ** 2));

function drum(out, detail) {
  const sides = detail === 3 ? 48 : detail ? 24 : 12,
    rotation = detail === 3 ? 0 : 7.5 * DEG;
  if (detail === 0) {
    turned(out, 'stone', [0, 0], [[TOP - 0.5, 48], [DOME, 48]], sides, () => SAND2, { rotation });
    return;
  }
  if (detail < 3) {
    // Fewer mouldings; the paired columns stand as slim piers.
    turned(out, 'stone', [0, 0], [[detail > 1 ? TERRACE - 0.2 : TOP - 0.2, 49.6], [40.5, 49.3], [40.5, 46.2], [54.2, 46.2], [54.2, 47.3], [56.1, 47.6], [59, 47.9], [DOME, 47.9], [DOME, 45.4]].filter((_, j) => detail > 1 || (j !== 5 && j !== 6)), 24,
      (i, j) => (j === 0 ? SAND2 : j === 2 ? WORN : j > 5 ? DIRTY : SAND), { rotation });
    for (let k = 0; k < 24; k++) {
      const F = radial(15 * k * DEG),
        P = radial((7.5 + 15 * k) * DEG);
      const pane = (slot, u, y0, y1, d, color) => quad4(out, slot, F.P(-u, y0, d), F.P(u, y0, d), F.P(u, y1, d), F.P(-u, y1, d), color);
      if (detail === 1) relief(out, 'stone', P, -1.75, 1.75, 40.4, 59.2, 45, 48.9, SAND);
      else {
        for (const u of [-1.5, 0.4]) relief(out, 'stone', P, u, u + 1.1, 40.4, 54, 45.8, 48.4, SHAFTS[k % 4]);
        relief(out, 'stone', P, -2.2, 2.2, 53.6, 55.9, 45.8, 49.2, SAND, true);
        relief(out, 'stone', P, -1.8, 1.8, 55.8, 59.3, 46.8, 48.4, SAND2);
      }
      if (k % 2) pane('stone', 3.4, 41.8, 53, 46, detail === 1 ? PANEL : FRAME);
      if (k % 2 && detail === 2) pane('stone', 3.05, 42.4, 52.5, 46.2, PANEL);
      if (k % 2) continue;
      pane('glass', 3.5, 40.9, 53.7, 46, NAVY);
      if (detail < 2) continue;
      const ring = (r) => [[r, 41], ...[0, 60, 120, 180].map((a) => [r * Math.cos(a * DEG), 49.2 + r * Math.sin(a * DEG)]), [-r, 41]],
        [a, b] = [ring(2.5), ring(1.9)];
      for (let i = 0; i + 1 < a.length; i++) quad4(out, 'stone', F.P(...b[i + 1], 46.2), F.P(...b[i], 46.2), F.P(...a[i], 46.2), F.P(...a[i + 1], 46.2), SAND3);
    }
    return;
  }
  const foot = TERRACE - 0.2;
  turned(out, 'stone', [0, 0], [[foot, 49.3], [39.9, 49.3], [40.5, 48.7], [40.5, 45.8], [54, 45.8], [54, 46.8], [56, 46.8], [56.2, 47.4], [58.9, 47.4], [59.1, 47.8], [DOME, 47.8], [DOME, 45.4]], sides,
    (i, j) => (j === 0 ? SAND2 : j === 3 ? WORN : j > 8 ? DIRTY : SAND), { rotation });
  for (let k = 0; k < 24; k++) {
    const F = radial(15 * k * DEG),
      P = radial((7.5 + 15 * k) * DEG);
    // Paired columns against a pier, with their own piece of entablature.
    block(out, 'stone', P, 0, 1.8, 40.4, 54.1, 45, 46.7, SAND2, false);
    block(out, 'stone', P, 0, 1.9, 40.4, 41.2, 46.6, 48.5, SAND, false);
    for (const s of [-1, 1]) {
      const p = P.P(s * 0.95, 0, 47.55);
      turned(out, 'stone', [p[0], p[2]], [[41.1, 0.78], [41.7, 0.6], [52.4, 0.52], [53.5, 0.82]], 8, (i) => SHAFTS[i % 2]);
    }
    block(out, 'stone', P, 0, 1.95, 53.4, 55.1, 46, 48.7, SAND);
    block(out, 'stone', P, 0, 2.45, 55, 55.9, 46, 49.3, WORN);
    block(out, 'stone', P, 0, 1.8, 55.8, 59.3, 46.5, 48.15, SAND2, false);
    if (k % 2 === 0) {
      fbox(out, 'glass', F, -3.55, 3.55, 40.9, 53.8, 45, 46.05, NAVY);
      const n = 8,
        ring = (r) => [[r, 41], ...Array.from({ length: n + 1 }, (_, i) => [r * Math.cos((i / n) * Math.PI), 49.2 + r * Math.sin((i / n) * Math.PI)]), [-r, 41]],
        [a, b] = [ring(2.45), ring(1.95)];
      for (let i = 0; i + 1 < a.length; i++) {
        quad4(out, 'stone', F.P(...b[i + 1], 46.4), F.P(...b[i], 46.4), F.P(...a[i], 46.4), F.P(...a[i + 1], 46.4), SAND3);
        quad4(out, 'stone', F.P(...a[i], 46.4), F.P(...a[i], 46), F.P(...a[i + 1], 46), F.P(...a[i + 1], 46.4), SAND);
        quad4(out, 'stone', F.P(...b[i + 1], 46.4), F.P(...b[i + 1], 46), F.P(...b[i], 46), F.P(...b[i], 46.4), SAND);
      }
      for (const [u0, y0, u1, y1] of [[-0.75, 41, -0.6, 50.9], [0.6, 41, 0.75, 50.9], [-1.95, 43.4, 1.95, 43.55], [-1.95, 45.8, 1.95, 45.95], [-1.95, 48.2, 1.95, 48.35]])
        quad4(out, 'glass', F.P(u0, y0, 46.09), F.P(u1, y0, 46.09), F.P(u1, y1, 46.09), F.P(u0, y1, 46.09), LEAD);
    } else {
      fbox(out, 'stone', F, -3.5, 3.5, 41.7, 53, 45, 46, FRAME, { bottom: true });
      fbox(out, 'stone', F, -3.15, 3.15, 42.4, 52.6, 45, 46.14, PANEL, { bottom: true });
    }
  }
}

/** A round lucarne standing off the skin of the dome at height y. */
function lucarne(out, a, y, detail) {
  const r = domeRadius(y),
    slope = Math.atan2((R0 * R0 * (y - DOME)) / (RISE * RISE), r),
    f = slope * 0.55;
  const N = [Math.cos(a) * Math.cos(f), Math.sin(f), Math.sin(a) * Math.cos(f)],
    U = [Math.sin(a), 0, -Math.cos(a)],
    V = [-Math.cos(a) * Math.sin(f), Math.cos(f), -Math.sin(a) * Math.sin(f)];
  const C = [r * Math.cos(a), y, r * Math.sin(a)];
  const at = (u, v, w) => [0, 1, 2].map((i) => C[i] + U[i] * u + V[i] * v + N[i] * w);
  const n = detail === 3 ? 9 : 5,
    ring = (q, w) => Array.from({ length: n }, (_, i) => at(q * Math.cos((i / n) * 2 * Math.PI), q * Math.sin((i / n) * 2 * Math.PI), w));
  const front = ring(1.95, 1.15),
    back = ring(2.05, -2.2),
    lip = ring(1.25, 1.15),
    deep = ring(1.2, 0.75);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, 'dome', front[i], back[i], back[j], front[j], SKIN[3]);
    quad4(out, 'dome', lip[i], front[i], front[j], lip[j], RIB);
    if (detail === 3) quad4(out, 'dome', deep[i], lip[i], lip[j], deep[j], SEAM);
  }
  fan(out, 'glass', detail === 3 ? deep : lip, NAVY);
}

function dome(out, detail) {
  const rows = [3, 6, 8, 18][detail],
    sides = [12, 24, 48, 72][detail];
  const top = Math.asin((DOME_TOP - DOME) / RISE);
  const profile = Array.from({ length: rows + 1 }, (_, i) => {
    const y = DOME + RISE * Math.sin((top * i) / rows);
    return [i ? y : DOME - 0.1, i || detail ? domeRadius(y) : 48];
  });
  turned(out, 'dome', [0, 0], profile, sides, detail > 1 ? (i, j) => pick(SKIN, Math.floor(i / 3), j) : (i, j) => SKIN[(i + j) % 2], { rotation: 7.5 * DEG, cap: true });
  if (detail > 1) {
    // Ribs over the columns of the drum: a pale face between two shaded sides.
    const n = detail === 3 ? 10 : 5;
    for (let k = 0; k < 24; k++) {
      const P = radial((7.5 + 15 * k) * DEG);
      for (let i = 0; i < n; i++) {
        const [p, q] = [i, i + 1].map((v) => {
          const y = DOME + RISE * Math.sin((top * v) / n),
            r = domeRadius(y),
            m = Math.atan2((R0 * R0 * (y - DOME)) / (RISE * RISE), r),
            lift = (h) => [y + h * Math.sin(m), r + h * Math.cos(m)];
          return { w: 0.62 * Math.sqrt(r / R0) + 0.06, o: lift(detail === 3 ? 0.55 : 0.75), b: lift(-0.5) };
        });
        if (detail < 3) {
          // A ridge, its one side in the light and its other in shade, as the seams read from afar.
          quad4(out, 'dome', P.P(-p.w * 1.3, ...p.b), P.P(0, ...p.o), P.P(0, ...q.o), P.P(-q.w * 1.3, ...q.b), RIB);
          quad4(out, 'dome', P.P(0, ...p.o), P.P(p.w * 1.3, ...p.b), P.P(q.w * 1.3, ...q.b), P.P(0, ...q.o), SEAM);
          continue;
        }
        quad4(out, 'dome', P.P(-p.w, ...p.o), P.P(p.w, ...p.o), P.P(q.w, ...q.o), P.P(-q.w, ...q.o), RIB);
        for (const s of [-1, 1]) {
          const c = [P.P(s * p.w, ...p.o), P.P(s * p.w * 1.3, ...p.b), P.P(s * q.w * 1.3, ...q.b), P.P(s * q.w, ...q.o)];
          quad4(out, 'dome', ...(s > 0 ? c : c.reverse()), SEAM);
        }
      }
    }
  }
  if (detail > 1)
    for (let k = 0; k < 12; k++) {
      lucarne(out, 30 * k * DEG, 79.6, detail);
      lucarne(out, 30 * k * DEG, 101.2, detail);
    }
  // The gold crown, the open lantern, its ball and the cross.
  const swag = (y, R, a, b, lobes) => {
    const n = detail === 3 ? lobes * 2 : 12,
      m = detail === 3 ? 6 : 4;
    const pts = Array.from({ length: m + 1 }, (_, j) => {
      const t = (-100 + (200 * j) / m) * DEG;
      return [y + b * Math.sin(t), R + a * Math.cos(t), Math.cos(t)];
    });
    const at = (j, i) => {
      const [h, r, c] = pts[j],
        q = r + (detail === 3 && i % 2 ? -0.32 * Math.max(0, c + 0.3) : 0),
        w = (i / n) * Math.PI * 2;
      return [q * Math.cos(w), h, q * Math.sin(w)];
    };
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) quad4(out, 'gold', at(j, i), at(j + 1, i), at(j + 1, i + 1), at(j, i + 1), detail === 3 && (i + 1) % n % 2 ? GOLD : i % 2 ? BRONZE : GOLD);
  };
  if (detail === 0) {
    turned(out, 'gold', [0, 0], [[118, 9.3], [124, 9], [128, 3.4]], 6, () => BRONZE, { cap: true });
    turned(out, 'gold', [0, 0], [[127, 2.4], [135, 3], [140.5, 4], [146, 0.6]], 5, () => GOLD, { cap: true });
  } else {
    if (detail > 1) {
      swag(121.9, 7.3, 2.1, 2.5, 22);
      swag(126, 5.4, 1.75, 1.75, 18);
      lathe(out, 'gold', [0, 0], [[119, 7.6], [127.3, 5.6]], detail === 3 ? 12 : 8, BRONZE);
    } else turned(out, 'gold', [0, 0], [[118.5, 8.8], [122.2, 9.4], [124.8, 6.6], [126.2, 7.1], [127.6, 5]], 8, (i, j) => (j % 2 ? BRONZE : GOLD), { cap: true });
    const n = detail === 1 ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const w = (i / n) * Math.PI * 2 + 0.2,
        p = [2.65 * Math.cos(w), 2.65 * Math.sin(w)];
      turned(out, 'gold', p, [[127.2, 0.42], [135.1, 0.36]], detail === 3 ? 6 : 3, () => STEEL);
      if (detail === 3) turned(out, 'gold', p, [[134, 0.42], [134.9, 0.66], [135.1, 0.66]], 6, () => GOLD);
    }
    const ball = detail === 3
      ? [[134.8, 0.1], [134.8, 3.3], [135.5, 3.45], [137, 3.15], [138.2, 3.55], [140.4, 3.8], [142.4, 3.35], [144, 2.1], [145, 0.95], [145.5, 0.6], [146.1, 1], [146.9, 1.05], [147.6, 0.55], [148.4, 0.4]]
      : [[134.8, 0.1], [134.8, 3.3], [140.4, 3.8], [144, 2.1], [148.4, 0.4]];
    turned(out, 'gold', [0, 0], ball, [0, 6, 8, 14][detail], (i, j) => (j < 3 ? BRONZE : GOLD));
  }
  cross(out, facade([0, 0], [1, 0]), detail ? 148 : 145.5, 158, 2, 0.34, detail);
}

/** A gold cross with trefoil ends. */
function cross(out, F, y0, y1, half, w, detail) {
  const arm = y1 - (y1 - y0) * 0.27;
  block(out, 'gold', F, 0, w, y0, y1, -w, w, BRONZE, false);
  fbox(out, 'gold', F, -half, half, arm - w, arm + w, -w * 0.9, w * 0.9, BRONZE, { bottom: true });
  if (detail < 3) return;
  for (const [u, y] of [[half, arm], [-half, arm], [0, y1 - w]]) block(out, 'gold', F, u, u ? w * 0.7 : w * 1.9, y - (u ? w * 1.9 : w * 0.7), y + (u ? w * 1.9 : w * 0.7), -w * 1.1, w * 1.1, GOLD);
}

// ------------------------------------------------------------------ the arms and their pavilions

const FLOOR = 0.42,
  ARM_TOP = 27.6,
  ARM_BEAM = 21.4,
  ARM_BAND = 23.9;

function arm(out, side, detail) {
  const step = [33, 17, 9, 5][detail];
  if (detail < 2) {
    extrude(out, 'stone', strip(side, 0, ARM, -HALF, HALF, step), ARM_BEAM, ARM_TOP, SAND, { bottom: true, topSlot: 'terrace', topColor: PAVING });
  } else {
    extrude(out, 'stone', strip(side, 0, ARM, -HALF, HALF, step), ARM_BEAM, ARM_BAND, SAND, { bottom: true, topSlot: 'terrace', topColor: PAVING });
    for (const { s0, s1 } of RUNS) {
      extrude(out, 'stone', strip(side, s0 + 0.2, s1 - 0.2, 0.2 - HALF, HALF - 0.2, step), ARM_BAND - 0.05, detail === 3 ? ARM_TOP - 0.3 : ARM_TOP, SAND2, { holes: [strip(side, s0 + 1.1, s1 - 1.1, 1.1 - HALF, HALF - 1.1, step)], top: detail < 3 });
      if (detail === 3) extrude(out, 'stone', strip(side, s0 - 0.1, s1 + 0.1, -HALF - 0.1, HALF + 0.1, step), ARM_TOP - 0.4, ARM_TOP, WORN, { holes: [strip(side, s0 + 1.25, s1 - 1.25, 1.25 - HALF, HALF - 1.25, step)], bottom: true });
      extrude(out, 'terrace', strip(side, s0 + 0.9, s1 - 0.9, 0.9 - HALF, HALF - 0.9, step), ARM_BAND - 0.02, ARM_BAND + 1, PAVING);
    }
  }
  for (const { s0, s1, pairs } of RUNS)
    for (const [i, c] of pairs.entries()) {
      if (detail === 0) {
        // Every other pair of the arc, the end pair and the next of each wing.
        if (s1 - s0 > 60 ? i % 2 === 0 || i === 9 : s0 > 0 ? i === 0 : i === 2) continue;
        for (const o of [1, -1]) prism(out, face(side, c, o), 0, (s1 - s0 > 60 ? 3.3 : 1.6) - HALF, 0, ARM_BEAM + 0.2);
        continue;
      }
      for (const v of [c - 2.1, c + 2.1]) {
        const { p, n, t } = along(side, v);
        for (const d of [HALF - 1.6, 1.6 - HALF]) column(out, [p[0] + n[0] * d, p[1] + n[1] * d], t, FLOOR, ARM_BEAM, 1.1, detail, false);
      }
      if (detail < 2) continue;
      const beside = Math.abs(c - A0) < 6 || Math.abs(c - A1) < 6 || Math.abs(c - B0) < 6 || Math.abs(c - B1) < 6,
        end = c < 5 || c > ARM - 5;
      for (const o of [1, -1]) {
        const F = face(side, c, o),
          h = end ? 3.45 : 3.1;
        // The blocks beside a pavilion stand taller and further out than the others.
        relief(out, 'stone', F, -h, h, beside ? ARM_BEAM + 0.05 : ARM_BAND + 0.1, beside ? ARM_TOP + 0.35 : ARM_TOP - 0.42, HALF - (beside ? 1.3 : 0.6), HALF + (beside ? 0.6 : 0.04), SAND, beside);
        if (detail === 3 && !beside) block(out, 'stone', F, 0, h + 0.1, ARM_BAND - 0.25, ARM_BAND + 0.15, HALF - 0.4, HALF + 0.16, SAND3);
      }
    }
  if (detail === 3) {
    // The pediment drawn on each end, and beams across the ceiling.
    for (const [s, dir] of [[0, -1], [ARM, 1]]) {
      const { p, t } = along(side, s),
        F = radial(Math.atan2(t[1] * dir, t[0] * dir), p);
      for (const q of [-1, 1]) {
        const bar = [[q * 5.6, 23.3], [q * 4.6, 23.3], [0, 25.1], [0, 25.6]];
        slab(out, 'stone', F, q > 0 ? bar.reverse() : bar, -0.4, 0.2, SAND3);
      }
    }
    for (const { s0, s1, pairs } of RUNS)
      for (let i = 0; i + 1 < pairs.length; i++)
        for (const k of [0.33, 0.67]) {
          const F = face(side, pairs[i] + (pairs[i + 1] - pairs[i]) * k, 1);
          fbox(out, 'stone', F, -0.45, 0.45, ARM_BEAM - 0.45, ARM_BEAM + 0.1, 1.2 - HALF, HALF - 1.2, CEILING, { bottom: true });
        }
  }
  for (const s of [WING_A, WING_A + ARC_LENGTH]) pavilion(out, side, s, detail);
}

const PAVILION_DOME = [[31.7, 8.5], [34.2, 8.4], [36.6, 7.85], [38.9, 6.7], [40.9, 5.1], [42.4, 3.2], [43.4, 1.3]];

const FRONT_FACE = 7.2;
function pavilion(out, side, s, detail) {
  const { p, n } = along(side, s),
    turn = Math.atan2(n[1], n[0]),
    rotation = turn + 22.5 * DEG,
    c = 1 / Math.cos(22.5 * DEG);
  if (detail === 0) {
    turned(out, 'stone', p, [[0, 7.6], [31.2, 8.7]], 5, (i) => (i % 2 ? SAND2 : SAND), { rotation });
    turned(out, 'dome', p, [[31.2, 8.7], [38.9, 6.7], [43.4, 1.3]], 5, (i) => SILVER[i % 2], { rotation, cap: true });
    lathe(out, 'gold', p, [[43.2, 1.3, 1.3], [51, 0, 0]], 3, BRONZE);
    return;
  }
  turned(out, 'stone', p, [[FLOOR - 0.2, FRONT_FACE * c], [ARM_BEAM + 0.7, FRONT_FACE * c]], 8, (i) => (i % 2 ? SAND2 : SAND), { rotation, cap: true });
  if (detail === 1) turned(out, 'stone', p, [[ARM_TOP - 0.2, 7.3], [31.2, 7.3], [31.8, 8.5]], 8, () => DIRTY, { rotation });
  else turned(out, 'stone', p, [[ARM_BAND - 0.2, 8.1], [31.8, 8.1]], 8, () => DIRTY, { rotation });
  {
    if (detail > 1) turned(out, 'stone', p, [[31.1, 8.05], [31.3, 8.85], [31.85, 8.85], [31.85, 8]], 8, () => WORN, { rotation });
    // Eight curved panels in courses of bright metal between pale ribs.
    const courses = [0, 2, 5, 12][detail];
    const smooth = Array.from({ length: courses + 1 }, (_, i) => {
      const v = (i / courses) * (PAVILION_DOME.length - 1),
        j = Math.min(Math.floor(v), PAVILION_DOME.length - 2),
        f = v - j;
      return PAVILION_DOME[j].map((q, k) => q + (PAVILION_DOME[j + 1][k] - q) * f);
    });
    turned(out, 'dome', p, smooth, 8, (i, j) => pick(SILVER, i, j, Math.round(s)), { rotation, cap: true });
    if (detail > 1)
      for (let i = 0; i < 8; i++) {
        const P = radial(rotation + (i * Math.PI) / 4, p),
          use = detail === 3 ? PAVILION_DOME : PAVILION_DOME.filter((_, j) => j % 2 === 0);
        for (let j = 0; j + 1 < use.length; j++) {
          const [[y0, r0], [y1, r1]] = [use[j], use[j + 1]],
            w = [0.42 * (0.4 + r0 / 14), 0.42 * (0.4 + r1 / 14)];
          quad4(out, 'dome', P.P(-w[0], y0, r0 + 0.16), P.P(w[0], y0, r0 + 0.16), P.P(w[1], y1 + 0.1, r1 + 0.16), P.P(-w[1], y1 + 0.1, r1 + 0.16), RIB);
          if (detail === 3)
            for (const q of [-1, 1]) {
              const e = [P.P(q * w[0], y0, r0 + 0.16), P.P(q * w[0] * 1.5, y0, r0 - 0.5), P.P(q * w[1] * 1.5, y1, r1 - 0.5), P.P(q * w[1], y1 + 0.1, r1 + 0.16)];
              quad4(out, 'dome', ...(q > 0 ? e : e.reverse()), SEAM);
            }
        }
      }
  }
  const k = [0, 4, 6, 10][detail];
  turned(out, 'gold', p, detail === 3 ? [[43.2, 1.5], [43.6, 1.45], [43.8, 0.5], [44, 0.75], [44.5, 1.15], [45.2, 1.15], [45.8, 0.7], [46, 0.2]] : [[43.2, 1.3], [44.8, 1.2], [46, 0.2]], k, () => GOLD);
  cross(out, facade(p, [side * -n[1], side * n[0]]), 45.6, 51, 1.45, 0.2, detail);
  if (detail < 2) return;
  for (let i = 0; i < 8; i++) {
    const F = radial(turn + (i * Math.PI) / 4, p);
    // Round red windows in the drum.
    const m = detail === 3 ? 10 : 6,
      ring = (r, d) => Array.from({ length: m }, (_, j) => F.P(r * Math.cos((j / m) * 2 * Math.PI), 28.6 + r * Math.sin((j / m) * 2 * Math.PI), d));
    if (detail === 3) {
      const [a, b, e] = [ring(1.65, 7.4), ring(1.55, 7.8), ring(1.2, 7.72)];
      for (let j = 0; j < m; j++) {
        const l = (j + 1) % m;
        quad4(out, 'stone', b[j], a[j], a[l], b[l], SAND2);
        quad4(out, 'stone', e[j], b[j], b[l], e[l], SAND);
      }
      fan(out, 'glass', e, OCULUS);
      const P = radial(turn + ((i + 0.5) * Math.PI) / 4, p);
      block(out, 'stone', P, 0, 0.85, ARM_BAND, 31.2, 7.2, 8.22, WORN, false);
    } else fan(out, 'glass', ring(1.4, 7.56), OCULUS);
  }
  for (const o of [1, -1]) {
    // Front and back: the low gable, side strips, and the passage in its white frame.
    const F = face(side, s, o),
      d = FRONT_FACE,
      g = HALF + 0.95;
    slab(out, 'stone', F, [[-CHAPEL + 0.2, ARM_BAND - 0.1], [CHAPEL - 0.2, ARM_BAND - 0.1], [CHAPEL - 0.2, ARM_BAND + 0.5], [0, ARM_BAND + 2.6], [0.2 - CHAPEL, ARM_BAND + 0.5]], HALF - 1.1, g, SAND);
    if (detail === 3) {
      for (const q of [-1, 1]) block(out, 'stone', F, q * 2.45, 0.45, FLOOR, ARM_BEAM + 0.1, d - 0.4, d + 0.22, SAND3, false);
      const bar = [[-CHAPEL + 0.2, ARM_BAND + 0.5], [0, ARM_BAND + 2.6], [CHAPEL - 0.2, ARM_BAND + 0.5], [CHAPEL - 0.2, ARM_BAND + 0.9], [0, ARM_BAND + 3], [0.2 - CHAPEL, ARM_BAND + 0.9]];
      slab(out, 'stone', F, [bar[0], bar[1], bar[4], bar[5]], HALF - 1.2, g + 0.2, WORN);
      slab(out, 'stone', F, [bar[1], bar[2], bar[3], bar[4]], HALF - 1.2, g + 0.2, WORN);
      for (const q of [-1, 1]) block(out, 'marble', F, q * 1.65, 0.24, FLOOR, 7.6, d - 0.2, d + 0.3, MARBLE3, false);
      slab(out, 'marble', F, [[-2.1, 7.5], [2.1, 7.5], [2.1, 7.95], [0, 9.1], [-2.1, 7.95]], d - 0.2, d + 0.36, MARBLE3);
    }
    quad4(out, 'glass', F.P(-1.45, FLOOR, d + 0.05), F.P(1.45, FLOOR, d + 0.05), F.P(1.45, 7.55, d + 0.05), F.P(-1.45, 7.55, d + 0.05), DARK);
  }
}

// ------------------------------------------------------------------ the plaza

function plaza(out, detail) {
  const step = [60, 24, 9, 6][detail],
    y = 0.3;
  const edge = (side) => stations(3, ARM + 1, step).map((s) => {
    const { p, n } = along(side, s);
    return [p[0] + n[0] * (HALF + 2.4), p[1] + n[1] * (HALF + 2.4)];
  });
  const ring = [[-51, 61], [51, 61], [51, 137], ...edge(1), ...(detail > 1 ? [[34, 314], [12, 321], [-12, 321], [-34, 314]] : [[12, 321], [-12, 321]]), ...edge(-1).reverse(), [-51, 137]];
  extrude(out, 'marble', ring, -0.7, y, MARBLE4, { topColor: MARBLE });
  if (detail < 2) return;
  // The floor under the arms, a step up, in warmer marble.
  for (const side of [-1, 1]) extrude(out, 'marble', strip(side, -1.2, ARM + 0.8, -HALF - 1.2, HALF + 1.2, step), 0, FLOOR, MARBLE2, {});
  const c = [0, 223.5],
    at = (r, a, h) => [c[0] + r * Math.cos(a), y + h, c[1] + r * Math.sin(a)];
  const band = (r0, r1, a0, a1, color, h) => quad4(out, 'marble', at(r0, a1, h), at(r1, a1, h), at(r1, a0, h), at(r0, a0, h), color);
  // The pattern in the middle: rays between two rings, a pale heart and a wide pale ring round it all.
  const n = detail === 3 ? 48 : 24,
    d = (Math.PI * 2) / n;
  for (let i = 0; i < n; i++) {
    const a = i * d;
    band(43.5, 45, a, a + d, GREY, 0.04);
    band(23, 42, a + d * 0.14, a + d * 0.86, i % 2 ? RAY : MARBLE4, 0.04);
    band(20.4, 21.8, a, a + d, GREY, 0.04);
    if (detail === 3) band(10, 18.6, a + d * 0.2, a + d * 0.8, i % 2 ? MARBLE2 : MARBLE4, 0.04);
  }
  fan(out, 'marble', Array.from({ length: 16 }, (_, i) => at(8, (-i / 16) * Math.PI * 2, 0.05)), MARBLE3);
  // A thin ring and joints out to the colonnades.
  for (let i = 0; i < 48 && detail === 3; i++) band(63, 64, (i * Math.PI) / 24, ((i + 1) * Math.PI) / 24, MARBLE4, 0.04);
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) * Math.PI) / 8,
      far = Math.abs(Math.sin(a)) > 0.5 ? 78 : 100;
    quad4(out, 'marble', at(45, a + 0.012, 0.04), at(far, a + 0.005, 0.04), at(far, a - 0.005, 0.04), at(45, a - 0.012, 0.04), MARBLE4);
  }
  // Bands along the axis, as the marble avenue goes on to the north.
  for (const x of [-9, 9])
    for (const [z0, z1] of [[139, 176], [271, 318]])
      quad4(out, 'marble', [x - 1.3, y + 0.04, z1], [x + 1.3, y + 0.04, z1], [x + 1.3, y + 0.04, z0], [x - 1.3, y + 0.04, z0], MARBLE4);
}

function build(out, detail) {
  plaza(out, detail);
  church(out, detail);
  drum(out, detail);
  dome(out, detail);
  for (const side of [-1, 1]) arm(out, side, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'marble', 'terrace', 'dome', 'gold', 'glass'] });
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
