/**
 * The Ram Mandir at Ayodhya as completed in November 2025: the pink sandstone temple on its high podium,
 * the bridge to the west and the arcaded enclosure with its ring of small spired temples.
 *
 * Plan from the mapped podium, enclosure and roof circles; heights read from official photographs of
 * 25 November 2025, scaled on the published 161 ft (49 m) to the top of the spire. X runs east down the
 * entrance stairs, Z south; the origin is the centre of the main spire.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, fbox, lathe, outwardRing, pointedArch, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  pale: { slot: 'roof', graph: 'stone_limestone', roughness: 0.9 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.65 },
};
const STONE = rgb('dcbba6'),
  WARM = rgb('cfa992'),
  LIGHT = rgb('e8cfbd'),
  GROOVE = rgb('a98672'),
  EAVE = rgb('e2d5ca'),
  SLOPE = rgb('d6c4b6'),
  RECESS = rgb('b08f7d'),
  FLOOR = rgb('ddd6cd'),
  PAVE = rgb('d3cdc4'),
  DARK = rgb('3b2f2a'),
  LATTICE = rgb('8f7a45'),
  GOLD = rgb('e0ab3a'),
  SAFFRON = rgb('e2571e');
/** Podium top, temple floor and the tops of the three storeys, metres over the court. */
const PODIUM = 5,
  Y = [5.9, 12, 18.1, 24.2];
const PALE = { eaveSlot: 'pale', eave: EAVE, wall: STONE, trim: LIGHT, dark: DARK, back: 'dark' };

/** The value for a detail level: 0 skyline, 1 district, 2 street, 3 closeup. */
const pick = (detail, ...values) => values[detail];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];

/** A ring moved outward by d with mitred corners; negative d moves it in. */
function offset(ring, d) {
  const r = outwardRing(ring);
  if (d === 0) return r;
  const n = r.length;
  const side = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return r.map((p, i) => {
    const m = side(r[(i + n - 1) % n], p),
      k = side(p, r[(i + 1) % n]);
    const s = d / (1 + m[0] * k[0] + m[1] * k[1]);
    return [p[0] + (m[0] + k[0]) * s, p[1] + (m[1] + k[1]) * s];
  });
}

/** The walls between matching rings at rising heights: rows of [ring, y, color, slot]. */
function skin(out, slot, rows, color) {
  for (let j = 0; j + 1 < rows.length; j++) {
    const [r, y] = rows[j],
      [R, Y, c = color, s = slot] = rows[j + 1];
    for (let i = 0; i < r.length; i++) {
      const k = (i + 1) % r.length;
      quad4(out, s, [r[i][0], y, r[i][1]], [r[k][0], y, r[k][1]], [R[k][0], Y, R[k][1]], [R[i][0], Y, R[i][1]], c);
    }
  }
}

/** A flat top over any ring, facing up. */
function lid(out, slot, ring, y, color) {
  if (
    !out.addCap(slot, 'palette:#ffffff', outwardRing(ring), [], () => y, [0, 1, 0], (p) => p, color)
  )
    throw new Error('lid: cap failed');
}

/** A moulding run round a ring: profile of [offset, y, color, slot], closed by a lid on request. */
function mould(out, slot, ring, profile, color, { top = false, topColor = color, topSlot = slot } = {}) {
  const rows = profile.map(([d, y, c, s]) => [offset(ring, d), y, c, s]);
  skin(out, slot, rows, color);
  if (top) lid(out, topSlot, rows.at(-1)[0], rows.at(-1)[1], topColor);
}

const scaled = (ring, [x, z], s, t = s) => ring.map(([a, b]) => [x + (a - x) * s, z + (b - z) * t]);

/** The facade of every side of a ring, with its length. */
const faces = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
const arch = ({ u = 0, half, low, spring, rise = half, round = false }, steps) => [
  [u - half, low],
  ...(round ? roundArch(half, steps * 2) : pointedArch(half, rise, steps)).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];

/** A wall panel u0..u1, y0..y1 with arched holes standing side by side in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], holes, d, color) {
  let from = u0;
  for (const hole of holes) {
    const inner = hole.slice(1, -1);
    const [left, low] = hole[0],
      right = hole.at(-1)[0];
    if (left > from + 0.005) flat(out, slot, F, from, left, y0, y1, d, color);
    if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
    for (let i = 0; i + 1 < inner.length; i++) {
      const [a, y] = inner[i],
        [b, Y] = inner[i + 1];
      if (b - a < 1e-4) continue;
      quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
    }
    from = right;
  }
  if (u1 > from + 0.005) flat(out, slot, F, from, u1, y0, y1, d, color);
}

/** The reveal of an arch: front edge at dA, back at dB. */
function reveal(out, slot, F, hole, dA, dB, color) {
  for (let i = 0; i + 1 < hole.length; i++)
    quad4(out, slot, F.P(...hole[i], dA), F.P(...hole[i], dB), F.P(...hole[i + 1], dB), F.P(...hole[i + 1], dA), color);
}

/** The outline filled in: glass, a screen or the darkness of a doorway. */
const pane = (out, slot, F, hole, d, color) =>
  fan(
    out,
    slot,
    hole
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** A flat moulding round an arch, `wide` metres broad and `d` proud of the wall. */
function archivolt(out, slot, F, a, wide, steps, d, color) {
  const inner = arch(a, steps),
    outer = arch({ ...a, half: a.half + wide, rise: (a.rise ?? a.half) + wide * 1.15 }, steps);
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** A turned body: lathe with one radius per layer. */
const turn = (out, slot, at, layers, sides, color, options) =>
  lathe(
    out,
    slot,
    at,
    layers.map(([y, r]) => [y, r, r]),
    sides,
    color,
    options,
  );

/** A pot finial of height h: ring, vase, neck and bud. */
function kalash(out, slot, at, y, h, detail, color) {
  const w = h * 0.3;
  if (detail < 2) return turn(out, slot, at, [[y - 0.1, w * 0.5], [y + h * 0.35, w], [y + h, 0]], 4, color);
  const rows = [
    [y - 0.1, w * 0.7],
    [y + h * 0.12, w * 0.72],
    [y + h * 0.16, w * 0.42],
    [y + h * 0.3, w],
    [y + h * 0.42, w * 0.96],
    [y + h * 0.54, w * 0.36],
    [y + h * 0.62, w * 0.52],
    [y + h * 0.7, w * 0.3],
    [y + h, 0],
  ];
  turn(out, slot, at, detail === 3 ? rows : rows.filter((_, i) => i % 2 === 0 || i === 3), detail === 3 ? 10 : 6, color);
}

/** The stepped plan of a Nagara spire: half-width 1 at the middle offsets, 0.84 at the corners. */
function ratha([x, z], h, detail) {
  const side =
    detail < 1
      ? [[-0.86, 0.86], [-0.45, 0.98], [0.45, 0.98]]
      : detail < 2
      ? [[-0.86, 0.86], [-0.4, 0.86], [-0.4, 1], [0.4, 1], [0.4, 0.86]]
      : [[-0.84, 0.84], [-0.66, 0.84], [-0.66, 0.92], [-0.34, 0.92], [-0.34, 1], [0.34, 1], [0.34, 0.92], [0.66, 0.92], [0.66, 0.84]];
  const ring = [];
  for (const [ux, uz, nx, nz] of [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]])
    for (const [u, d] of side) ring.push([x + h * (ux * u + nx * d), z + h * (uz * u + nz * d)]);
  return ring;
}

/**
 * A curved Nagara spire on the stepped plan: rows of courses with a groove under each, narrowing to
 * `neck` of its foot. Colors are [course, groove].
 */
function shikhara(out, slot, at, h, y0, y1, detail, [stone, groove], { neck = 0.36, power = 1.6, rows = pick(detail, 3, 5, 9, 20), fine = detail } = {}) {
  const plan = ratha(at, h, fine);
  const wide = (t) => 1 - (1 - neck) * Math.pow(t, power);
  const at2 = (t) => y0 + (y1 - y0) * t;
  const list = [[plan, y0]];
  for (let i = 0; i < rows; i++) {
    const a = i / rows,
      b = (i + 1) / rows;
    if (detail > 1) {
      list.push([scaled(plan, at, wide(a + 0.72 / rows)), at2(a + 0.72 / rows), stone]);
      list.push([scaled(plan, at, wide(b) * 0.975), at2(a + 0.8 / rows), groove]);
      list.push([scaled(plan, at, wide(b)), at2(b), groove]);
    } else list.push([scaled(plan, at, wide(b)), at2(b), stone]);
  }
  skin(out, slot, list, stone);
  lid(out, slot, list.at(-1)[0], y1, stone);
}

/**
 * A stepped pyramid roof over a ring: `n` sloping eaves with a dark recess under each, closing to
 * `last` of the plan. Returns the ring under the crown.
 */
function tiers(out, slot, ring, at, y0, y1, n, detail, [eave, slope, recess], { last = 0.14 } = {}) {
  const h = (y1 - y0) / n;
  const size = (i) => 1 - ((1 - last) * i) / n;
  const list = [[scaled(ring, at, size(0)), y0]];
  for (let i = 0; i < n; i++) {
    const s = size(i),
      t = size(i + 1),
      y = y0 + h * i;
    if (detail === 0) {
      list.push([scaled(ring, at, t), y + h, slope]);
      continue;
    }
    list.push([scaled(ring, at, s), y + h * 0.3, eave]);
    if (detail === 3) {
      list.push([scaled(ring, at, t * 0.955), y + h * 0.66, slope]);
      list.push([scaled(ring, at, t * 0.955), y + h * 0.98, recess]);
      list.push([scaled(ring, at, t), y + h, recess]);
    } else {
      list.push([scaled(ring, at, t), y + h * 0.7, slope]);
      list.push([scaled(ring, at, t), y + h, recess]);
    }
  }
  skin(out, slot, list, slope);
  lid(out, slot, list.at(-1)[0], y1, slope);
}

/** A small bell or merlon: a four- or six-sided bud. */
const knob = (out, slot, at, y, r, h, sides, color, waist = false) =>
  turn(out, slot, at, waist ? [[y - 0.05, r], [y + h * 0.5, r * 0.85], [y + h, 0]] : [[y - 0.05, r * 1.15], [y + h, 0]], sides, color, {
    rotation: Math.PI / sides,
  });

/** Straight flight on a facade frame: rises from y0 at distance d1 to y1 at d0, between u0 and u1. */
function stairs(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = -1.2) {
  for (let i = 0; i < n; i++) {
    const y = y0 + ((y1 - y0) * i) / n,
      Y = y0 + ((y1 - y0) * (i + 1)) / n;
    const d = d1 + ((d0 - d1) * i) / n,
      e = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, u0, u1, i ? y : foot, Y, d, color);
    quad4(out, slot, F.P(u0, Y, d), F.P(u1, Y, d), F.P(u1, Y, e), F.P(u0, Y, e), color);
    quad4(out, slot, F.P(u0, foot, e), F.P(u0, foot, d), F.P(u0, Y, d), F.P(u0, Y, e), color);
    quad4(out, slot, F.P(u1, foot, d), F.P(u1, foot, e), F.P(u1, Y, e), F.P(u1, Y, d), color);
  }
}

/**
 * One storey over a ring: a base course, the wall with arched openings where `holesFor(F)` puts them, and a
 * sloping stone eave. `look` is {wall, eave, trim, dark, back (slot of the panes), reach, deep, base}.
 */
function storey(out, slot, ring, y0, y1, detail, holesFor, look, { top = false, topColor } = {}) {
  const { wall, eave, trim = eave, dark, back = slot, reach = 1, deep = 0.8, drop = 1.2, eaveSlot = slot, steps = pick(detail, 1, 1, 2, 3) } = look;
  const lo = y0 + (detail > 2 ? 0.55 : 0),
    hi = y1 - drop;
  if (detail > 2) mould(out, slot, ring, [[0.28, y0 - 0.05], [0.28, y0 + 0.36], [0, lo]], trim);
  for (const F of faces(ring)) {
    const every = detail ? holesFor(F) : [];
    // shallow windows are only drawn as panes from farther off
    const shallow = detail === 2 ? every.filter((a) => (a.deep ?? deep) < 0.8) : [];
    for (const a of shallow) pane(out, back, F, arch(a, 1), 0.1, a.fill ?? dark);
    const list = every.filter((a) => !shallow.includes(a));
    const holes = list.map((a) => arch(a, a.steps ?? steps));
    if (detail < 2 || !holes.length) {
      flat(out, slot, F, 0, F.length, lo, hi, 0, wall);
      for (const h of holes) pane(out, back, F, h, 0.12, dark);
      continue;
    }
    pierced(out, slot, F, [0, F.length], [lo, hi], holes, 0, wall);
    holes.forEach((h, i) => {
      const d = list[i].deep ?? deep;
      reveal(out, slot, F, h, 0, -d, trim);
      pane(out, back, F, h, -d, list[i].fill ?? dark);
      if (detail === 3) archivolt(out, slot, F, list[i], 0.22, list[i].steps ?? steps, 0.07, trim);
    });
  }
  const rows = detail === 0
    ? [[0, hi], [reach * 0.7, hi + 0.1], [0.1, y1]]
    : detail < 3
      ? [[0, hi], [reach, hi], [reach, hi + 0.22], [0.12, y1]].filter((_, i) => detail === 2 || i !== 2)
      : [[0, hi], [0.2, hi + 0.02], [0.2, hi + 0.25], [reach, hi + 0.1], [reach, hi + 0.32], [0.12, y1 - 0.25], [0.12, y1]];
  mould(out, eaveSlot, ring, rows, eave, { top, topColor });
}

/** A thin four-sided bar from p to q, half as thick as a at p and b at q. */
function rod(out, slot, p, q, a, b, color) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    l = Math.hypot(...d);
  const u = d.map((v) => v / l);
  const s = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const cross = (m, n) => [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]];
  const v = cross(u, s),
    k = Math.hypot(...v),
    e = v.map((t) => t / k),
    f = cross(u, e);
  const at = (o, w, i) => [0, 1, 2].map((j) => o[j] + w * ([1, 0, -1, 0][i % 4] * e[j] + [0, 1, 0, -1][i % 4] * f[j]));
  for (let i = 0; i < 4; i++) {
    if (b < 0.004) tri(out, slot, at(p, a, i), at(p, a, i + 1), q, color);
    else quad4(out, slot, at(p, a, i), at(p, a, i + 1), at(q, b, i + 1), at(q, b, i), color);
  }
}

const both = (half) => [...half, ...half.map(([x, z]) => [x, -z]).reverse()];
const arc = (r, from, to, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
/** The two halves of an outline that starts on the axis, without doubling that first point. */
const apse = (half) => [...half, ...half.slice(1).map(([x, z]) => [x, -z]).reverse()];

/** Bells along the eaves of a stepped roof. */
function roofBells(out, ring, at, y0, y1, n, last, step) {
  for (let i = 0; i < n; i++) {
    const s = 1 - ((1 - last) * (i + 0.55)) / n,
      y = y0 + ((y1 - y0) * (i + 0.42)) / n;
    for (const F of faces(scaled(ring, at, s))) {
      const m = Math.max(1, Math.round(F.length / step));
      for (let k = 0; k < m; k++) {
        const [x, , z] = F.P(((k + 0.5) * F.length) / m, 0, 0);
        knob(out, 'stone', [x, z], y, 0.42, 0.95, 4, LIGHT);
      }
    }
  }
}
/** A stepped pyramid roof with its ribbed cap and pot finial. */
function pyramid(out, ring, at, y0, y1, n, detail, big = true) {
  if (!big && detail < 3) {
    tiers(out, 'pale', ring, at, y0, y1, detail === 2 ? Math.min(n, 3) - 1 : 1, detail === 2 ? 2 : 0, [EAVE, SLOPE, RECESS], { last: 0.12 });
    if (detail === 2) knob(out, 'stone', at, y1 - 0.1, 0.6, 2, 4, LIGHT, true);
    return;
  }
  tiers(out, 'pale', ring, at, y0, y1, detail ? n : 1, detail, [EAVE, SLOPE, RECESS], { last: 0.12 });
  if (detail === 3) roofBells(out, ring, at, y0, y1, n - 1, 0.12, big ? 2.1 : 1.7);
  const r = big ? 1.7 : 0.75;
  if (detail) turn(out, 'stone', at, [[y1 - 0.2, r], [y1 + r * 0.3, r * 1.05], [y1 + r * 0.75, r * 0.7], [y1 + r, 0]], pick(detail, 4, 4, 8, 14), LIGHT);
  kalash(out, big ? 'gold' : 'stone', at, y1 + (detail ? r * 0.9 : 0), big ? 2.6 : 1.5, Math.min(detail, big ? 3 : 1), big ? GOLD : LIGHT);
}
/** A small crown over a wing or porch. */
const crown = (out, x0, z0, x1, z1, y, h, n, detail) =>
  pyramid(out, rect(x0, z0, x1, z1), [(x0 + x1) / 2, (z0 + z1) / 2], y, y + h, n, detail, false);

const row = (F, n, half, low, spring, rise, extra = {}) =>
  Array.from({ length: n }, (_, i) => ({ u: ((i + 0.5) * F.length) / n, half, low, spring, rise, ...extra }));
/** One wide arch on a short wall, three on a longer one. */
const porchArches = (y) => (F) =>
  F.length < 3 || F.P(0, 0, 1)[2] * Math.sign(F.P(0, 0, 0)[2]) < Math.abs(F.P(0, 0, 0)[2]) - 0.5 ? [] : row(F, F.length > 14 ? 3 : 1, Math.min(1.9, F.length * 0.32), y + 0.1, y + 2.4, 1.6, { deep: 1.4 });

function podium(out, d) {
  const ring = apse([...arc(20.8, 180, 104, pick(d, 2, 4, 6, 9)), [-5, 32], [-0.5, 32], [-0.5, 40.6], [33.5, 40.6], [33.5, 35.8], [47.5, 35.8], [47.5, 28.6], [59.3, 28.6], [59.3, 21.4], [75.8, 21.4], [75.8, 17.9], [89.4, 17.9]]);
  const foot = -3;
  const profile = pick(
    d,
    [[0, foot], [0, PODIUM]],
    [[0, foot], [0, 4.3], [0.4, 4.4], [0.4, PODIUM + 0.9]],
    [[0.6, foot], [0.6, 0.7], [0, 1.2], [0, 3.9], [0.45, 4.4], [0.45, 4.75], [0.1, PODIUM]],
    [[0.8, foot], [0.8, 0.45], [0.55, 0.5], [0.55, 0.85], [0.25, 1.05], [0.25, 1.3], [0, 1.4], [0, 3.8], [0.2, 3.9], [0.2, 4.1], [0.5, 4.4], [0.5, 4.75], [0.1, PODIUM]],
  );
  mould(out, 'stone', ring, profile, STONE);
  lid(out, 'pale', offset(ring, d > 1 ? 0.1 : 0.4), d > 1 ? PODIUM : PODIUM + 0.9, FLOOR);
  if (!d) return;
  for (const F of faces(ring)) {
    if (F.length < 1.5) continue;
    const front = F.length > 30 && F.P(0, 0, 0)[0] > 89 && F.P(F.length, 0, 0)[0] > 89;
    const runs = front ? [[0, F.length / 2 - 8], [F.length / 2 + 8, F.length]] : [[0, F.length]];
    if (d > 1) for (const [a, b] of runs) fbox(out, 'stone', F, a, b, PODIUM - 0.05, 6.05, -0.45, -0.1, LIGHT);
    if (d < 3) continue;
    for (const [a, b] of runs) {
      const n = Math.round((b - a) / 3.4);
      for (let i = 0; i < n; i++) {
        const u = a + ((i + 0.5) * (b - a)) / n;
        fbox(out, 'stone', F, u - 1.25, u + 1.25, 1.75, 3.45, 0, 0.09, i % 2 ? WARM : LIGHT);
        fbox(out, 'stone', F, u - 1.15, u + 1.15, 5.25, 5.85, -0.1, -0.02, WARM);
      }
    }
  }
  // the grand stairs to the east, between stone walls with crouching beasts
  const E = facade([89.4, 0], [0, -1]);
  stairs(out, 'pale', E, -7.4, 7.4, 0.3, PODIUM, 0, 8.4, pick(d, 1, 4, 11, 32), FLOOR, -3);
  for (const s of [-1, 1]) {
    const u = s * 8.1;
    if (d === 1) {
      fbox(out, 'stone', E, u - 0.75, u + 0.75, -3, 3.4, 0, 7, STONE);
      continue;
    }
    fbox(out, 'stone', E, u - 0.75, u + 0.75, -3, 5.3, 0, 3.2, STONE);
    fbox(out, 'stone', E, u - 0.75, u + 0.75, -3, 3.4, 3.2, 6.4, STONE);
    fbox(out, 'stone', E, u - 0.75, u + 0.75, -3, 1.6, 6.4, 9.4, STONE);
    if (d > 2)
      for (const [e, y] of [[1.8, 5.3], [5, 3.4], [8, 1.6]]) {
        fbox(out, 'stone', E, u - 0.42, u + 0.42, y - 0.05, y + 0.8, e - 0.9, e + 0.6, LIGHT);
        fbox(out, 'stone', E, u - 0.34, u + 0.34, y + 0.7, y + 1.55, e + 0.15, e + 0.85, LIGHT);
      }
  }
  for (const s of [-1, 1]) {
    const S = facade([59.3, s * 25], [0, -1]);
    stairs(out, 'pale', S, -2.6, 2.6, 0.3, PODIUM, 0, 9.4, pick(d, 1, 1, 9, 28), FLOOR, -3);
    for (const k of [-1, 1]) fbox(out, 'stone', S, k * 2.95 - 0.35, k * 2.95 + 0.35, -3, 2.6, 0, 8.6, STONE);
  }
}

function sanctum(out, d) {
  const n = pick(d, 2, 3, 4, 4);
  const ring = apse([...arc(14, 180, 90, n), [37, 14]]);
  if (d > 1) mould(out, 'stone', ring, [[0.9, PODIUM - 0.2], [0.9, 5.6], [0.4, 5.75], [0.4, Y[0]]], LIGHT, { top: true, topSlot: 'pale', topColor: FLOOR });
  for (let i = 0; i < 3; i++) {
    const y = Y[i];
    const windows = (F) =>
      d === 1
        ? F.length < 9 ? [{ u: F.length / 2, half: 1.1, low: y + 1.35, spring: y + 3, rise: 1.15, fill: LATTICE }] : []
      : F.length < 7
        ? [
            { u: F.length * 0.32, half: 0.95, low: y + 1.35, spring: y + 2.9, rise: 1.15, fill: LATTICE, deep: 0.35 },
            { u: F.length * 0.76, half: 0.62, low: y + 1.35, spring: y + 3.1, rise: 0.85, fill: LATTICE, deep: 0.35 },
          ]
        : row(F, 5, 0.7, y + 1.5, y + 2.9, 0.9, { deep: 0.5 });
    storey(out, 'stone', ring, y, Y[i + 1], d, d ? windows : () => [], { ...PALE, reach: 1.05 }, { top: i === 2, topColor: FLOOR });
  }
  // the parapet: a stone rail with upright buds
  if (d > 1) mould(out, 'stone', ring, [[-0.1, Y[3] - 0.05], [-0.1, Y[3] + 0.85], [-0.55, Y[3] + 0.85], [-0.55, Y[3] - 0.05]], LIGHT);
  if (d > 1)
    for (const F of faces(ring)) {
      const m = Math.round(F.length / pick(d, 9, 9, 4, 1.8));
      for (let k = 0; k < m; k++) {
        const [x, , z] = F.P(((k + 0.5) * F.length) / m, 0, -0.32);
        knob(out, 'stone', [x, z], Y[3] + 0.8, 0.34, 0.85, 4, LIGHT);
      }
    }
}

function transept(out, d, s) {
  const r = (x0, a, x1, b) => rect(x0, Math.min(s * a, s * b), x1, Math.max(s * a, s * b));
  const base = (ring) => mould(out, 'stone', ring, [[0.6, PODIUM - 0.2], [0.6, 5.6], [0.3, Y[0]]], LIGHT, { top: true, topSlot: 'pale', topColor: FLOOR });
  const upper = r(7.5, 10, 29.5, 24);
  storey(out, 'stone', upper, Y[0], Y[1], d, () => [], PALE);
  storey(out, 'stone', upper, Y[1], Y[2], d, (F) => {
      if (F.length < 16) return row(F, 2, 0.55, Y[1] + 1.4, Y[1] + 2.5, 0.7, { deep: 0.5 });
      return [
        { u: 4.2, half: 0.55, low: Y[1] + 1.4, spring: Y[1] + 2.5, rise: 0.7, deep: 0.5 },
        { u: 11, half: 2.7, low: Y[1] + 0.7, spring: Y[1] + 2.7, rise: 1.9, deep: 1.6 },
        { u: 17.8, half: 0.55, low: Y[1] + 1.4, spring: Y[1] + 2.5, rise: 0.7, deep: 0.5 },
      ];
    }, PALE, { top: true, topColor: FLOOR });
  const parts = [r(9.5, 22, 27.5, 27.2), r(14.1, 22, 22.9, 30.2), r(1.6, 12, 7.6, 18.6), r(29.4, 12, 35.4, 18.6)];
  parts.forEach((ring) => {
    if (d > 1) base(ring);
    storey(out, 'stone', ring, Y[0], Y[1], d, porchArches(Y[0]), PALE, { top: true, topColor: FLOOR });
  });
  crown(out, 8.5, Math.min(s * 13, s * 23.4), 28.5, Math.max(s * 13, s * 23.4), Y[2], 6.2, 6, d);
  if (!d) return;
  for (const [x0, a, x1, b, h] of [[15, 25.6, 22, 29.8, 3], [9.9, 24.2, 13.6, 27, 2.2], [23.4, 24.2, 27.1, 27, 2.2], [1.9, 14.2, 7.2, 18.3, 3], [29.8, 14.2, 35.1, 18.3, 3]])
    crown(out, x0, Math.min(s * a, s * b), x1, Math.max(s * a, s * b), Y[1], h, 3, d);
  // corner crowns on the roof beside the great pyramid
  for (const x of [3.5, 33]) crown(out, x - 2.2, Math.min(s * 9, s * 13.2), x + 2.2, Math.max(s * 9, s * 13.2), Y[3], 2.6, 3, d);
}

function halls(out, d) {
  const floor = (ring) => d > 1 && mould(out, 'stone', ring, [[0.6, PODIUM - 0.2], [0.6, 5.6], [0.3, Y[0]]], LIGHT, { top: true, topSlot: 'pale', topColor: FLOOR });
  const core = rect(36, -10.5, 63, 10.5);
  floor(core);
  storey(out, 'stone', core, Y[0], Y[1], d, (F) => (F.length > 25 ? [3.6, 23.6].map((u) => ({ u, half: 1.4, low: Y[0] + 0.1, spring: Y[0] + 2.6, rise: 1.4, deep: 1.4 })) : []), PALE);
  storey(out, 'stone', core, Y[1], Y[2], d, (F) => row(F, F.length > 25 ? 6 : 4, 0.6, Y[1] + 1.4, Y[1] + 2.6, 0.75, { deep: 0.5 }), PALE, { top: true, topColor: FLOOR });
  for (const s of [-1, 1]) {
    const porch = rect(43, Math.min(s * 9, s * 14.4), 57, Math.max(s * 9, s * 14.4));
    floor(porch);
    storey(out, 'stone', porch, Y[0], Y[1], d, (F) => (F.length > 10 ? row(F, 3, 1.6, Y[0] + 0.1, Y[0] + 2.4, 1.6, { deep: 1.4 }) : row(F, 1, 1.2, Y[0] + 0.1, Y[0] + 2.4, 1.4, { deep: 1.4 })), PALE, { top: true, topColor: FLOOR });
    storey(out, 'stone', rect(44.6, Math.min(s * 9, s * 13), 55.4, Math.max(s * 9, s * 13)), Y[1], Y[2], d, (F) => (F.length > 10 ? [{ u: F.length / 2, half: 2.2, low: Y[1] + 0.7, spring: Y[1] + 2.6, rise: 1.7, deep: 1.4 }] : []), PALE, { top: true, topColor: FLOOR });
    if (d) crown(out, 45.6, Math.min(s * 8.6, s * 12.4), 54.4, Math.max(s * 8.6, s * 12.4), Y[2], 3, 3, d);
  }
  // the front hall: an open pillared storey stepping in to the entrance
  const plan = both([[61, 8.4], [82, 8.4], [82, 5.6], [86.2, 5.6], [86.2, 3.1], [88.6, 3.1]].reverse()).reverse();
  floor(plan);
  if (d === 0) abox(out, 'stone', [61, Y[0], -7.8], [86, Y[1] - 1, 7.8], WARM);
  else {
    abox(out, 'dark', [62, Y[0] - 0.1, -4.4], [79.5, Y[1] - 0.6, 4.4], DARK);
    const posts = [];
    for (const s of [-1, 1]) {
      for (const x of d === 1 ? [66, 74, 81] : [63.6, 67.2, 70.8, 74.4, 78, 81.2]) posts.push([x, s * 7.5]);
      posts.push([85.4, s * 4.8], [87.8, s * 2.3]);
      if (d > 1) posts.push([82, s * 2.3], [81.2, s * 4.9]);
    }
    for (const at of posts) {
      if (d === 1) turn(out, 'stone', at, [[Y[0] - 0.1, 0.62], [Y[1] - 1.1, 0.62]], 4, STONE, { rotation: Math.PI / 4 });
      else
        turn(out, 'stone', at, d === 3
          ? [[Y[0] - 0.1, 0.86], [6.7, 0.86], [6.85, 0.6], [8.6, 0.56], [8.75, 0.7], [9.1, 0.7], [9.25, 0.5], [9.9, 0.52], [10.3, 0.9], [10.95, 0.95]]
          : [[Y[0] - 0.1, 0.85], [6.8, 0.6], [10.95, 0.85]], pick(d, 4, 4, 4, 8), STONE, { rotation: Math.PI / 8 });
    }
  }
  // its entablature, soffit and eave
  mould(out, 'stone', plan, [[-0.15, 10.7], [-0.15, 11.1]], LIGHT);
  if (!out.addCap('stone', 'palette:#ffffff', offset(plan, -0.15), [], () => 10.7, [0, -1, 0], (p) => p, RECESS)) throw new Error('soffit');
  mould(out, 'pale', plan, d ? [[-0.15, 11.05], [1.1, 10.9], [1.1, 11.15], [0.1, 11.85], [0.1, Y[1]]] : [[-0.15, 11.05], [0.8, 11.1], [0.1, Y[1]]], EAVE, { top: true, topColor: FLOOR });
  if (d) {
    crown(out, 82.4, -2.6, 88.2, 2.6, Y[1], 2.6, 3, d);
    for (const s of [-1, 1]) {
      crown(out, 78.6, Math.min(s * 4.6, s * 8), 82, Math.max(s * 4.6, s * 8), Y[1], 2.2, 3, d);
      crown(out, 62.6, Math.min(s * 5, s * 8.2), 66.4, Math.max(s * 5, s * 8.2), Y[1], 2.2, 3, d);
    }
  }
  const n = pick(d, 1, 3, 6, 8);
  pyramid(out, rect(9, -11.4, 35, 11.4), [22, 0], Y[3], 31.8, n, d);
  pyramid(out, rect(38.6, -9.4, 61.4, 9.4), [50, 0], Y[2], 26, n, d);
  pyramid(out, rect(63.4, -7.4, 82.4, 7.4), [73, 0], Y[1], 19.6, n, d);
}

function spireMain(out, d) {
  mould(out, 'stone', ratha([0, 0], 8.3, Math.min(d, 2)), [[0, Y[3] - 0.1], [0, 24.9], [-0.5, 25], [-0.5, 25.7]], LIGHT, { top: true });
  shikhara(out, 'stone', [0, 0], 7, 25.6, 45, d, [STONE, GROOVE], { neck: 0.37, fine: pick(d, 0, 1, 1, 2), rows: pick(d, 2, 3, 7, 16) });
  if (d > 1) {
    for (const [x, z] of [[6, 0], [-6, 0], [0, 6], [0, -6]])
      shikhara(out, 'stone', [x, z], 2.1, 25.6, 34.5, d === 3 ? 3 : 1, [LIGHT, GROOVE], { fine: d === 3 ? 1 : 0, rows: pick(d, 1, 1, 2, 5) });
    if (d > 2)
      for (const x of [5.4, -5.4]) for (const z of [5.4, -5.4]) shikhara(out, 'stone', [x, z], 1.6, 25.6, 31.6, d, [LIGHT, GROOVE], { fine: 1, rows: 3 });
    const n = pick(d, 4, 8, 12, 24);
    turn(out, 'gold', [0, 0], [[44.7, 2.5], [44.85, 3.05], [45.5, 3.05], [45.8, 2.3], [46.3, 2.2], [46.9, 0.9]], n, GOLD);
  }
  kalash(out, 'gold', [0, 0], d > 1 ? 46.8 : 45, d > 1 ? 2.3 : 4.1, d, GOLD);
  // the flagstaff raised in 2025 with the saffron flag
  const w = pick(d, 0.28, 0.22, 0.17, 0.14);
  abox(out, 'gold', [-1.9 - w, 43.2, 0.6 - w], [-1.9 + w, 57.6, 0.6 + w], GOLD);
  // the flat board at the very top that the bells hang from
  if (d > 1) abox(out, 'gold', [-2.5, 57.35, -0.35], [-1.3, 57.65, 1.55], GOLD, { bottom: true });
  if (d === 3) for (const x of [-2.35, -1.45]) for (const z of [-0.2, 0.2, 1, 1.4]) rod(out, 'gold', [x, 56.45, z], [x, 57.4, z], 0.07, 0.03, GOLD);
  const f = [[-1.9, 56.6, 0.6], [-1.9, 53.2, 0.6], [-8.4, 54.4, 1.4]];
  tri(out, 'dark', f[0], f[1], f[2], SAFFRON);
  tri(out, 'dark', f[0], f[2], f[1], SAFFRON);
}

/** The bridge from the sanctum to the west range: arcade, open gallery and roof. */
function bridge(out, d) {
  const x0 = -48,
    x1 = -12.5;
  const [a, b] = [-3, 6];
  abox(out, 'stone', [x0, -3, a], [x1, Y[0], b], WARM);
  if (d) abox(out, 'stone', [x0, 4.9, a - 0.3], [x1, 5.4, b + 0.3], LIGHT);
  const bays = 8;
  const y = Y[0];
  for (const F of [facade([x0, b], [1, 0]), facade([x1, a], [-1, 0])]) {
    const L = x1 - x0;
    const holes = row({ length: L }, bays, 1.55, y, y + 2.6, 1.6);
    if (d < 2) {
      flat(out, 'stone', F, 0, L, y, 12, 0, STONE);
      if (d) for (const h of holes) pane(out, 'dark', F, arch(h, 1), 0.12, DARK);
    } else {
      const s = pick(d, 1, 1, 2, 3);
      const hs = holes.map((h) => arch(h, s));
      pierced(out, 'stone', F, [0, L], [y, 12], hs, 0, STONE);
      for (const h of hs) reveal(out, 'stone', F, h, 0, -0.9, LIGHT);
      pierced(out, 'stone', { P: (u, v, e) => F.P(L - u, v, -0.9 - e) }, [0, L], [y, 12], holes.map((h) => arch({ ...h, u: L - h.u }, s)), 0, WARM);
    }
  }
  if (d > 1) abox(out, 'stone', [x0, 11.4, a + 0.5], [x1, 11.95, b - 0.5], WARM);
  mould(out, 'pale', rect(x0 - 0.1, a, x1, b), [[0, 11.9], [0.7, 11.9], [0.7, 12.1], [0, 12.4]], EAVE);
  abox(out, 'stone', [x0, 12.2, a + 0.05], [x1, 13.3, b - 0.05], LIGHT);
  for (let i = 0; d > 1 && i <= bays; i++) {
    const x = x0 + 0.5 + ((x1 - x0 - 1) * i) / bays;
    for (const z of [a + 0.45, b - 0.45]) abox(out, 'stone', [x - 0.36, 13.2, z - 0.36], [x + 0.36, 16.9, z + 0.36], STONE, { bottom: false });
  }
  if (d < 2) abox(out, 'dark', [x0, 13.2, a + 1.2], [x1, 16.9, b - 1.2], DARK);
  abox(out, 'pale', [x0, 16.8, a - 0.7], [x1, 17.1, b + 0.7], EAVE);
  abox(out, 'stone', [x0, 17, a], [x1, 18, b], LIGHT);
  const house = rect(-55, -5.4, -47, 8.4);
  storey(out, 'stone', house, 0, Y[1], d, () => [], PALE);
  storey(out, 'stone', house, Y[1], 18.4, d, (F) => row(F, 2, 0.9, Y[1] + 1.2, Y[1] + 2.8, 1), PALE, { top: true, topColor: FLOOR });
}

/** The arcaded ranges round the court: [x0, z0, x1, z1, the side that opens to the court]. */
const RANGES = [
  [-66.4, -91.8, -50, 97, 'e'],
  [-50.4, -91.8, 8.4, -79, 's'],
  [7.8, -85.4, 122.4, -79, 's'],
  [122.2, -91, 139, -60.4, 'w'],
  [129.4, -61, 135.6, -7.6, 'w'],
  [129.4, 6.9, 134.8, 71, 'w'],
  [122.6, 70.6, 139, 99, 'w'],
  [-50.4, 78.2, 122.8, 93.2, 'n'],
];
/** The small temples: a spire over the range and, where the plan bulges, a stepped-roofed hall beside it: [x, z, half, top, hall]. */
const TEMPLES = [
  [-56.8, -83.4, 3.9, 20.5, [-49.6, -90, -36, -79.6]],
  [13.8, -85.6, 3.9, 20.5, [20.2, -101.4, 29.6, -79.6]],
  [131.4, -81.6, 3.1, 18.5, [123.4, -76, 137, -61.6]],
  [131.9, 85.8, 3.1, 18.5, [124, 71.6, 138, 82]],
  [16.6, 85.8, 3.9, 20.5, [23.8, 79, 32, 111]],
  [-56.7, 87.7, 3.9, 20.5, [-49.6, 79, -36, 93]],
  [94.6, 84.3, 3.9, 20.5, [83.4, 90, 99.6, 112.6]],
  [-23.8, -88, 3.9, 19, null],
  [-17.8, 88.5, 3.9, 19, null],
  [133.4, -0.7, 3.9, 19, null],
];
const TOP = 7.6;
function enclosure(out, d) {
  const SIDE = { s: [0, 1], e: [1, 0], n: [0, -1], w: [-1, 0] };
  for (const [x0, z0, x1, z1, open] of RANGES) {
    const ring = rect(x0, z0, x1, z1);
    for (const F of faces(ring)) {
      const o = F.P(0, 0, 0),
        p = F.P(0, 0, 1);
      const [nx, nz] = [Math.round(p[0] - o[0]), Math.round(p[2] - o[2])];
      const isOpen = nx === SIDE[open][0] && nz === SIDE[open][1];
      const L = F.length;
      if (d > 1) flat(out, 'stone', F, 0, L, -5, 0.9, isOpen ? 0.25 : 0, WARM);
      if (d > 1 && isOpen) quad4(out, 'stone', F.P(0, 0.9, 0.25), F.P(L, 0.9, 0.25), F.P(L, 0.9, 0), F.P(0, 0.9, 0), LIGHT);
      const bay = pick(d, 99, 19, 4.7, 4.7);
      const n = Math.round(L / bay);
      const holes = isOpen && d ? row(F, n, bay * 0.36, 0.9, 3.5, 1.7) : [];
      const list = holes.map((h) => arch(h, pick(d, 1, 1, 1, 3)));
      if (d < 3 || !isOpen) {
        flat(out, 'stone', F, 0, L, d > 1 ? 0.9 : -5, 6.6, 0, STONE);
        for (const h of list) pane(out, 'dark', F, h, 0.12, DARK);
        if (d === 3 && !isOpen)
          for (let i = 0; i < n; i += 2) fbox(out, 'stone', F, ((i + 0.5) * L) / n - 1.5, ((i + 0.5) * L) / n + 1.5, 1.7, 5.4, 0, 0.1, LIGHT);
      } else {
        pierced(out, 'stone', F, [0, L], [0.9, 6.6], list, 0, STONE);
        for (const h of list) {
          reveal(out, 'stone', F, h, 0, -2.2, LIGHT);
          pane(out, 'dark', F, h, -2.2, DARK);
        }
      }
      if (d === 3 && isOpen) {
        const m = Math.round(L / 2.35);
        for (let k = 0; k < m; k++) {
          const [x, , z] = F.P(((k + 0.5) * L) / m, 0, -0.35);
          knob(out, 'stone', [x, z], 8.2, 0.36, 0.8, 4, LIGHT);
        }
      }
    }
    mould(out, 'pale', ring, d > 1 ? [[0, 6.6], [0.9, 6.55], [0.9, 6.8], [0.05, 7.4], [0.05, TOP]] : [[0, 6.6], [0.8, 6.6], [0.05, TOP]], EAVE, { top: true, topColor: PAVE });
    if (d > 1) mould(out, 'stone', ring, [[0, TOP - 0.1], [0, 8.3], [-0.6, 8.3], [-0.6, TOP - 0.1]], LIGHT);
  }
  for (const [x, z, h, top, hall] of TEMPLES) {
    const foot = rect(x - h - 0.9, z - h - 0.9, x + h + 0.9, z + h + 0.9);
    mould(out, 'stone', foot, d > 2 ? [[0, -5], [0, 9], [0.7, 9.05], [0.7, 9.3], [0, 9.8]] : [[0, -5], [0, 9.8]], LIGHT, { top: true });
    if (d > 1) shikhara(out, 'stone', [x, z], h, 9.7, top, d === 3 ? 3 : 1, [STONE, GROOVE], { neck: 0.4, fine: d === 3 ? 1 : 0, rows: d === 3 ? 4 : 3 });
    else {
      turn(out, 'stone', [x, z], [[9.7, h * 1.2], [(9.7 + top) / 2, h * 0.98], [top, h * 0.45]], 4, STONE, { rotation: Math.PI / 4 });
    }
    kalash(out, 'gold', [x, z], top - 0.1, 2, d === 3 ? 2 : 1, GOLD);
    if (!hall) continue;
    const ring = rect(...hall);
    storey(out, 'stone', ring, -5, 11.4, Math.min(d, 1), (F) => row(F, Math.max(1, Math.round(F.length / 6)), 1.1, 8, 9.2, 0.8), PALE, { top: true, topColor: FLOOR });
    const at = [(hall[0] + hall[2]) / 2, (hall[1] + hall[3]) / 2];
    const s = Math.min(hall[2] - hall[0], hall[3] - hall[1]) / 2 - 0.6;
    pyramid(out, rect(at[0] - s, at[1] - s, at[0] + s, at[1] + s), at, 11.4, 16.2, pick(d, 1, 2, 4, 5), Math.min(d, 2), false);
  }
  // the east gate on the axis of the stairs
  storey(out, 'stone', rect(128.6, -7.7, 139.6, 7.2), -5, 10.2, d, (F) => (F.length > 12 ? [{ u: F.length / 2, half: 2.2, low: 0.5, spring: 4.4, rise: 2, deep: 2 }] : []), PALE, { top: true, topColor: FLOOR });
}

/** The whole precinct in a few hundred triangles. */
function far(out) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
  box('pale', -51, -1, -80, 130, 0.35, 79, PAVE);
  extrude(out, 'stone', apse([[-20.8, 0], [-13, 16], [-0.5, 32], [-0.5, 40.6], [33.5, 40.6], [47.5, 28.6], [59.3, 21.4], [89.4, 17.9]]), -3, 5.9, STONE, { topSlot: 'pale', topColor: FLOOR });
  extrude(out, 'stone', apse([[-14.6, 0], [-10, 10.4], [0, 14.6], [37, 14.6]]), 5, Y[3], STONE, { topSlot: 'pale', topColor: FLOOR });
  box('stone', 89, -3, -8.5, 98, 3, 8.5, FLOOR);
  for (const s of [-1, 1]) {
    const b = (x0, a, x1, e, y) => box('stone', x0, 5, Math.min(s * a, s * e), x1, y, Math.max(s * a, s * e), STONE);
    b(7, 10, 30, 24.6, Y[2]);
    b(9.5, 22, 27.5, 28.6, Y[1]);
    b(1.6, 12, 35.4, 18.8, Y[1]);
    tiers(out, 'pale', rect(8, Math.min(s * 12.6, s * 24), 29, Math.max(s * 12.6, s * 24)), [18.5, s * 18.3], Y[2], 24.6, 1, 0, [EAVE, SLOPE, RECESS]);
  }
  box('stone', 36, 5, -11, 63, Y[2], 11, STONE);
  box('stone', 43, 5, -14.4, 57, 14.5, 14.4, STONE);
  box('stone', 61, 5.8, -8, 87, 11, 8, WARM);
  box('pale', 61, 11, -9, 88.4, Y[1], 9, EAVE);
  tiers(out, 'pale', rect(9, -12, 35, 12), [22, 0], Y[3], 33.4, 1, 0, [EAVE, SLOPE, RECESS], { last: 0.05 });
  tiers(out, 'pale', rect(38, -10, 62, 10), [50, 0], Y[2], 27.4, 1, 0, [EAVE, SLOPE, RECESS], { last: 0.05 });
  tiers(out, 'pale', rect(63, -8, 84, 8), [73, 0], Y[1], 21, 1, 0, [EAVE, SLOPE, RECESS], { last: 0.05 });
  shikhara(out, 'stone', [0, 0], 7.3, Y[3], 45, 0, [STONE, GROOVE], { neck: 0.37, fine: 0, rows: 3 });
  turn(out, 'gold', [0, 0], [[44.8, 3], [46.4, 2.3], [49, 0]], 6, GOLD);
  abox(out, 'gold', [-2.2, 43, 0.3], [-1.6, 57.6, 0.9], GOLD);
  const f = [[-1.9, 56.6, 0.6], [-1.9, 53.2, 0.6], [-8.4, 54.4, 1.4]];
  tri(out, 'dark', f[0], f[1], f[2], SAFFRON);
  tri(out, 'dark', f[0], f[2], f[1], SAFFRON);
  box('stone', -50, -3, -3, -12.5, 18, 6, STONE);
  for (const [x0, z0, x1, z1] of RANGES) {
    box('stone', x0, -5, z0, x1, 6.7, z1, STONE);
    box('pale', x0 - 0.6, 6.7, z0 - 0.6, x1 + 0.6, 8, z1 + 0.6, EAVE);
  }
  for (const [x, z, h, top, hall] of TEMPLES) {
    turn(out, 'stone', [x, z], [[-5, h * 1.5], [9.7, h * 1.35], [(9.7 + top) / 2, h * 1.05], [top + 1, h * 0.3]], 4, STONE, { rotation: Math.PI / 4 });
    if (hall) turn(out, 'stone', [(hall[0] + hall[2]) / 2, (hall[1] + hall[3]) / 2], [[-5, 7], [11.4, 7], [17, 0]], 4, LIGHT, { rotation: Math.PI / 4 });
  }
}

function build(out, d) {
  if (d === 0) return far(out);
  abox(out, 'pale', [-51, -1.6, -80], [130, 0.35, 79], PAVE);
  podium(out, d);
  sanctum(out, d);
  transept(out, d, 1);
  transept(out, d, -1);
  halls(out, d);
  spireMain(out, d);
  bridge(out, d);
  enclosure(out, d);
}
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['stone', 'pale', 'dark', 'gold'];
export { raw };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
