/**
 * Kashi Vishwanath Temple at Varanasi: the gold-plated spire and dome and the stone spire of the temple of
 * 1780 in a row, the arcaded court of 2021 round them, and the parts of the new precinct that open
 * photographs show: the Ganga gate, the raised forecourt with its old shrines, the river gate and its steps.
 *
 * Plan of the court from the map; the temple's proportions from the measured elevation published in 1891,
 * scaled on the 15.5 m height of the spire. X runs east to the Ganges, Z south; the origin is the temple's dome,
 * Y = 0 the court. The forecourt stands 2.4 m higher and the river steps go down to 24 m below.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, pointedArch, quad4, rgb, roundArch, spire, tower, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.6 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.65 },
};
const STONE = rgb('cba58d'),
  LIGHT = rgb('dcbda8'),
  OLD = rgb('bba08b'),
  OLDL = rgb('cfb7a3'),
  WHITE = rgb('dcd6cc'),
  GROOVE = rgb('8b7262'),
  WARM = rgb('b58f78'),
  PAVE = rgb('e2ded6'),
  PLAZA = rgb('cdbba9'),
  STEP = rgb('b09c8a'),
  DARK = rgb('30251f'),
  GOLD = rgb('e2b03c'),
  DEEP = rgb('a87820');

const TAU = Math.PI * 2;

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

/** A many-lobed arch: the pointed outline with shallow scallops cut into it. */
const cusped = ({ u = 0, half, low, spring, rise = half }, lobes, deep = 0.1) => {
  const line = pointedArch(half, rise, lobes);
  const head = [];
  for (let i = 0; i < line.length; i++) {
    const [a, y] = line[i];
    head.push([u + a, spring + y]);
    if (i + 1 === line.length) break;
    const [b, Y] = line[i + 1];
    const m = [(a + b) / 2, (y + Y) / 2],
      l = Math.hypot(b - a, Y - y) || 1;
    head.push([u + m[0] - ((Y - y) / l) * half * deep, spring + m[1] + ((b - a) / l) * half * deep]);
  }
  return [[u - half, low], ...head, [u + half, low]];
};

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

/** A Nagara spire read by its upright ribs: the stepped plan narrowing in a curve, with darker reveals between the ribs. */
function ribbed(out, slot, at, h, y0, y1, fine, rows, [stone, groove], { neck = 0.36, power = 1.7 } = {}) {
  const plan = ratha(at, h, fine),
    n = plan.length;
  const long = Math.max(...plan.map((p, i) => Math.hypot(p[0] - plan[(i + 1) % n][0], p[1] - plan[(i + 1) % n][1])));
  const at2 = (t) => scaled(plan, at, 1 - (1 - neck) * Math.pow(t, power));
  const list = Array.from({ length: rows + 1 }, (_, j) => [at2(j / rows), y0 + ((y1 - y0) * j) / rows]);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        [r, y] = list[j],
        [R, Y] = list[j + 1];
      const wide = Math.hypot(plan[i][0] - plan[k][0], plan[i][1] - plan[k][1]) > long * 0.21;
      quad4(out, slot, [r[i][0], y, r[i][1]], [r[k][0], y, r[k][1]], [R[k][0], Y, R[k][1]], [R[i][0], Y, R[i][1]], wide || fine < 1 ? stone : groove);
    }
  lid(out, slot, list[rows][0], y1, stone);
}

/** Banded masonry walls round a ring, from below ground to a sloping cornice: `courses` are the heights of the projecting mouldings. */
function bands(out, slot, ring, y0, y1, courses, detail, [wall, light], { out: reach = 0.6, base = 0.5 } = {}) {
  const p = [[detail ? base : 0, y0]];
  if (detail) p.push([base, courses[0] - 0.12], [0, courses[0] + 0.12]);
  if (detail > 1)
    for (const y of courses.slice(1)) p.push([0, y - 0.16], [reach * 0.35, y - 0.1, light], [reach * 0.35, y + 0.08, light], [0, y + 0.14, light]);
  if (detail) p.push([0, y1 - 0.45], [reach, y1 - 0.36, light], ...(detail > 1 ? [[reach, y1 - 0.2, light]] : []), [0.05, y1, light]);
  else p.push([0, y1]);
  mould(out, slot, ring, p, wall);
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

/** Shiva's trident on a staff: a tall middle prong and four curved outer ones, so that three show from every side; `drum` adds the hourglass drum under it. */
function trident(out, slot, [x, z], y, h, r, detail, color, drum = false) {
  const w = pick(detail, 0.2, 0.16, 0.11, 0.075) * Math.max(0.75, r / 0.85);
  rod(out, slot, [x, y, z], [x, y + h * 0.7, z], w, w * 1.15, color);
  rod(out, slot, [x, y + h * 0.7, z], [x, y + h, z], w * 1.15, 0, color);
  for (const [a, b] of detail ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0]]) {
    const P = (t, v) => [x + a * r * t, y + h * v, z + b * r * t];
    if (detail < 2) {
      rod(out, slot, P(0, 0.12), P(0.92, 0.42), w, w, color);
      rod(out, slot, P(0.92, 0.36), P(1, 0.95), w, 0, color);
      continue;
    }
    rod(out, slot, P(0, 0.16), P(0.6, 0.2), w, w, color);
    rod(out, slot, P(0.56, 0.17), P(0.95, 0.42), w, w, color);
    rod(out, slot, P(0.94, 0.38), P(0.88, 0.7), w, w, color);
    rod(out, slot, P(0.88, 0.66), P(1.08, 0.95), w * 1.1, 0, color);
  }
  if (drum && detail > 1) turn(out, slot, [x, z], [[y - 0.62, 0], [y - 0.6, r * 0.42], [y - 0.36, 0.09], [y - 0.1, r * 0.42], [y - 0.08, 0]], detail === 3 ? 8 : 5, color);
}

const box = (out, slot, x0, y0, z0, x1, y1, z1, color, bottom = false) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
const ends = (z0, z1) => [Math.min(z0, z1), Math.max(z0, z1)];

/** A stacked finial of ribbed discs and a pot, as every spire here ends. */
function finial(out, slot, at, y, h, d, color) {
  const r = h * 0.2;
  const rows = [[y - 0.05, r * 1.25], [y + h * 0.08, r * 1.5], [y + h * 0.16, r * 1.2], [y + h * 0.22, r * 0.75], [y + h * 0.3, r * 1.05], [y + h * 0.38, r * 0.62], [y + h * 0.46, r * 0.82], [y + h * 0.54, r * 0.45], [y + h * 0.62, r * 0.58], [y + h * 0.7, r * 0.25], [y + h, 0]];
  turn(out, slot, at, d === 3 ? rows : d === 2 ? rows.filter((_, i) => [0, 1, 3, 4, 7, 10].includes(i)) : [rows[0], rows[4], rows[10]], pick(d, 4, 4, 6, 10), color);
}

/** A temple body and its spire: banded walls, a cluster of small spires, the curved tower, the finial. */
function shrine(out, d, at, h, [y0, body, neck, top], [wall, light], { skin: slot = 'stone', tones = [OLDL, GROOVE], doors = [], minis = true, foot = -1.2 } = {}) {
  const ring = ratha(at, h, d === 3 ? 2 : Math.min(d, 1));
  const span = body - y0;
  bands(out, 'stone', ring, foot, body, (d === 3 ? [0.12, 0.27, 0.43, 0.66, 0.78] : [0.14, 0.43, 0.7]).map((t) => y0 + span * t), d, [wall, light], { out: h * 0.17, base: h * 0.1 });
  lid(out, 'stone', d ? offset(ring, 0.05) : ring, body, light);
  ribbed(out, slot, at, h * 0.92, body - 0.05, neck, d === 3 ? 2 : d === 2 ? 1 : 0, pick(d, 2, 3, 5, 9), tones, { neck: 0.3, power: 2.3 });
  if (d) finial(out, slot, at, neck - 0.05, top - neck + 0.05, d, tones[0]);
  else turn(out, slot, at, [[neck - 0.05, h * 0.36], [top, 0]], 4, tones[0]);
  if (minis && d > 1) {
    const rise = neck - body;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const spires = [[a * h * 0.52, b * h * 0.52, h * 0.44, 0.68], [a * h * 0.78, b * h * 0.78, h * 0.3, 0.42]];
      if (d === 3) for (const s of [-1, 1]) spires.push([a * h * 0.76 + b * s * h * 0.5, b * h * 0.76 + a * s * h * 0.5, h * 0.24, 0.3], [(a - b) * h * 0.56 + 0 * s, (a + b) * h * 0.56, h * 0.26, 0.5]);
      for (const [x, z, r, t] of spires.slice(0, d === 3 ? 5 : 2)) {
        const p = [at[0] + x, at[1] + z],
          y = body + rise * t;
        ribbed(out, slot, p, r, body - 0.05, y, d === 3 ? 1 : 0, d === 3 ? 4 : 2, tones, { neck: 0.34, power: 2.2 });
        turn(out, slot, p, [[y - 0.03, r * 0.5], [y + r * 0.35, r * 0.5], [y + r * 0.6, r * 0.22], [y + r * 1.5, 0]].filter((_, i) => d === 3 || i % 2 === 0 || i === 3), d === 3 ? 6 : 4, tones[0]);
      }
    }
  }
  for (const [a, b] of doors) {
    const F = facade([at[0] + a * h, at[1] + b * h], [b, -a]);
    const w = h * 0.2;
    const hole = arch({ half: w, low: y0 + 0.4, spring: y0 + span * 0.36, rise: w * 1.2 }, pick(d, 1, 1, 2, 4));
    if (d) pane(out, 'dark', F, hole, h * 0.12, DARK);
    if (d > 1) {
      archivolt(out, 'stone', F, { half: w, low: y0 + 0.4, spring: y0 + span * 0.36, rise: w * 1.2 }, 0.16, d === 3 ? 4 : 2, h * 0.12 + 0.08, light);
      // the little balcony under the spire
      fbox(out, 'stone', F, -w, w, body - span * 0.24, body - span * 0.2, -0.1, h * 0.26, light, { bottom: true });
      fbox(out, 'dark', F, -w * 0.62, w * 0.62, body - span * 0.2, body - span * 0.09, -0.1, h * 0.1, DARK);
    }
  }
}

function temple(out, d) {
  const N = [0, -4.9],
    S = [0, 4.9];
  shrine(out, d, N, 2.4, [0, 6.6, 12.7, 15.5], [OLD, OLDL], { skin: 'gold', tones: [GOLD, DEEP], doors: [[1, 0], [-1, 0], [0, -1]] });
  shrine(out, d, S, 2.4, [0, 6.6, 12.7, 15.4], [OLD, OLDL], { doors: [[1, 0], [-1, 0], [0, 1]] });
  // the middle bay: porch on four pillars to each side under the ribbed gold dome
  box(out, 'stone', -2.5, -1.2, -2.7, 2.5, 0.6, 2.7, OLD);
  box(out, d ? 'dark' : 'stone', -1.5, 0.5, -2.6, 1.5, 3.8, 2.6, DARK);
  const bay = rect(-2.4, -2.55, 2.4, 2.55);
  if (d) {
    if (!out.addCap('stone', 'palette:#ffffff', outwardRing(bay), [], () => 3.65, [0, -1, 0], (p) => p, GROOVE)) throw new Error('soffit');
    mould(out, 'stone', bay, d > 1 ? [[0, 3.65], [0, 3.95], [0.6, 3.95], [0.6, 4.1], [0.05, 4.35], [0.05, 5.05], [0.12, 5.1], [0.12, 5.25]] : [[0, 3.65], [0.55, 3.95], [0, 4.4], [0, 5.25]], OLDL, { top: true });
    for (const x of [-2.1, 2.1])
      for (const z of [-2.15, -0.95, 0.95, 2.15])
        turn(out, 'stone', [x, z], d === 3 ? [[0.55, 0.26], [1, 0.26], [1.1, 0.19], [2.9, 0.17], [3.1, 0.24], [3.7, 0.34]] : [[0.55, 0.22], [3.7, 0.28]], d === 3 ? 8 : 4, OLDL, { rotation: Math.PI / 8 });
  } else mould(out, 'stone', bay, [[0, 3.6], [0.1, 5.25]], OLDL, { top: true });
  const n = pick(d, 6, 10, 16, 28);
  const dome = [[5.2, 2.05], [5.7, 2.05], [5.75, 2.2], [6.05, 2.2], [6.15, 2.05], [6.6, 2.42], [7.2, 2.46], [7.8, 2.2], [8.35, 1.66], [8.8, 0.98], [8.85, 1.12], [9.05, 1.05], [9.35, 0.55], [9.7, 0.3]];
  const rows = d === 3 ? dome : d === 2 ? dome.filter((_, i) => i !== 2 && i !== 3 && i !== 11) : [dome[0], dome[5], dome[7], dome[9], dome[13]];
  if (d < 3) turn(out, 'gold', [0, 0], rows, n, GOLD);
  else {
    // sixteen gores: every other upright strip is set back a little and toned down
    const point = ([y, r], i) => {
      const a = (i / n) * TAU,
        q = r * (y > 6.1 && y < 8.75 && i % 2 ? 0.955 : 1);
      return [q * Math.cos(a), y, q * Math.sin(a)];
    };
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i < n; i++) quad4(out, 'gold', point(rows[j], i + 1), point(rows[j], i), point(rows[j + 1], i), point(rows[j + 1], i + 1), GOLD);
  }
  finial(out, 'gold', [0, 0], 9.45, 2.25, Math.min(d, 2), GOLD);
  // the gold flag and the trident on the gold spire
  if (d) {
    const w = d === 3 ? 0.04 : 0.07;
    abox(out, 'gold', [0.3 - w, 13.4, -4.9 - w], [0.3 + w, 16.4, -4.9 + w], GOLD);
    trident(out, 'gold', [0.3, -4.9], 16.3, 1.35, 0.6, d, GOLD);
    const f = [[0.3, 16.1, -4.9], [0.3, 15.2, -4.9], [1.8, 15.2, -4.6]];
    tri(out, 'gold', f[0], f[1], f[2], GOLD);
    tri(out, 'gold', f[0], f[2], f[1], GOLD);
  }
}

/** A range of the arcaded court: arches to the court, small niches outside, a sloping eave, bell-shaped crest. */
function range(out, d, [x0, z0, x1, z1], open) {
  const ring = rect(x0, z0, x1, z1);
  const dir = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] }[open];
  const holes = (F) => {
    const o = F.P(0, 0, 0),
      p = F.P(0, 0, 1);
    if (Math.round(p[0] - o[0]) !== dir[0] || Math.round(p[2] - o[2]) !== dir[1]) return [];
    const n = Math.max(1, Math.round(F.length / pick(d, 9, 7.2, 3.6, 3.6)));
    const bay = F.length / n;
    return Array.from({ length: n }, (_, i) => ({ u: (i + 0.5) * bay, half: bay * 0.36, low: 0.45, spring: 2.2, rise: 1.2, deep: 1.5 }));
  };
  box(out, 'stone', x0, -2.6, z0, x1, 0.2, z1, WARM);
  storey(out, 'stone', ring, 0.05, 5.1, d === 2 ? 2 : d, d ? holes : () => [], { wall: STONE, eave: LIGHT, dark: DARK, back: 'dark', reach: 0.8, drop: 1.25, steps: pick(d, 1, 1, 1, 3) }, { top: true, topColor: PLAZA });
  // shallow niches along the outer wall
  if (d > 1)
    for (const F of faces(ring)) {
      const o = F.P(0, 0, 0),
        p = F.P(0, 0, 1);
      if (F.length < 20 || Math.round(p[0] - o[0]) !== -dir[0] || Math.round(p[2] - o[2]) !== -dir[1]) continue;
      const n = Math.round(F.length / 5);
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * F.length) / n;
        fbox(out, 'stone', F, u - 2.1, u - 1.75, 0.4, 3.7, 0, 0.16, LIGHT);
        if (d === 3) pane(out, 'stone', F, arch({ u: u + 0.4, half: 0.95, low: 0.9, spring: 2.3, rise: 0.8 }, 4), 0.06, WARM);
        if (d === 3) archivolt(out, 'stone', F, { u: u + 0.4, half: 0.95, low: 0.9, spring: 2.3, rise: 0.8 }, 0.18, 4, 0.12, LIGHT);
      }
    }
  if (d === 3)
    for (const F of faces(ring)) {
      if (F.length < 6) continue;
      const n = Math.round(F.length / 3.6);
      for (let i = 0; i < n; i++) {
        const [x, , z] = F.P(((i + 0.5) * F.length) / n, 0, -0.5);
        knob(out, 'stone', [x, z], 5.05, 0.55, 0.9, 4, LIGHT);
      }
    }
}

/** A gate of the court: two square towers, a deep cusped arch between turned pillars, three small stepped crowns. */
function gate(out, d, [x, z], [a, b], big) {
  const F = facade([x, z], [b, -a]);
  const [w, deep, eave] = big ? [4.6, 3.1, 7.2] : [3.4, 2.9, 6];
  const L = 2 * w;
  const plan = [F.P(-w, 0, -deep), F.P(w, 0, -deep), F.P(w, 0, deep), F.P(-w, 0, deep)].map((p) => [p[0], p[2]]);
  const hole = { u: w, half: big ? 1.6 : 1.3, low: 0.12, spring: eave * 0.42, rise: eave * 0.23, deep };
  storey(out, 'stone', plan, 0.05, eave, d, (G) => {
    const o = G.P(0, 0, 0),
      p = G.P(0, 0, 1);
    return Math.abs((p[0] - o[0]) * a + (p[2] - o[2]) * b) > 0.9 && Math.abs(G.length - L) < 0.1 ? [hole] : [];
  }, { wall: LIGHT, eave: LIGHT, trim: STONE, dark: DARK, back: 'dark', reach: 0.8, drop: 1.15, deep, steps: pick(d, 1, 2, 3, 6) }, { top: true, topColor: PLAZA });
  box(out, 'stone', Math.min(...plan.map((p) => p[0])), -2.6, Math.min(...plan.map((p) => p[1])), Math.max(...plan.map((p) => p[0])), 0.1, Math.max(...plan.map((p) => p[1])), WARM);
  for (const u of [-w + 1.05, 0, w - 1.05]) {
    const p = F.P(u, 0, 0),
      h = u ? 1 : 0.7;
    tiers(out, 'stone', rect(p[0] - h - Math.abs(a) * 0.8, p[2] - h - Math.abs(b) * 0.8, p[0] + h + Math.abs(a) * 0.8, p[2] + h + Math.abs(b) * 0.8), [p[0], p[2]], eave - 0.02, eave + (u ? 1.15 : 0.85), pick(d, 1, 1, 2, 4), Math.min(d, 2), [LIGHT, STONE, WARM], { last: 0.2 });
    if (d > 1) kalash(out, 'stone', [p[0], p[2]], eave + (u ? 1.1 : 0.8), 0.6, 1, LIGHT);
  }
  if (d < 2) return;
  for (const s of [-1, 1]) {
    const G = s > 0 ? F : { P: (u, y, e) => F.P(-u, y, -e) };
    for (const u of [-w + 0.95, w - 0.95]) {
      fbox(out, 'stone', G, u - 0.85, u + 0.85, 0.05, 0.9, deep, deep + 0.25, STONE);
      fbox(out, 'dark', G, u - 0.4, u + 0.4, 1.6, 2.9, deep, deep + 0.1, WARM);
      fbox(out, 'stone', G, u - 0.7, u + 0.7, 3.1, 3.35, deep, deep + 0.45, LIGHT, { bottom: true });
      fbox(out, 'stone', G, u - 0.6, u + 0.6, 4.3, 4.5, deep, deep + 0.4, LIGHT, { bottom: true });
    }
    for (const u of [-hole.half - 0.42, hole.half + 0.42]) {
      const p = G.P(u, 0, deep + 0.18);
      turn(out, 'stone', [p[0], p[2]], d === 3 ? [[0.05, 0.36], [0.8, 0.36], [0.95, 0.26], [eave * 0.5, 0.25], [eave * 0.56, 0.36], [eave * 0.6, 0.27], [eave * 0.8, 0.4]] : [[0.05, 0.34], [eave * 0.8, 0.3]], d === 3 ? 8 : 4, LIGHT);
    }
  }
}

/** The arcaded court round the temple, with its marble floor, gates and two smaller shrines. */
const COURT = [-32, -26.2, 42.8, 15.8];
function court(out, d) {
  const [x0, z0, x1, z1] = COURT,
    k = 4.6;
  box(out, 'marble', x0 + 0.3, -2.4, z0 + 0.3, x1 - 0.3, 0.3, z1 - 0.3, PAVE);
  range(out, d, [x0, z0, x1, z0 + k], 's');
  range(out, d, [x0, z1 - k, x1, z1], 'n');
  range(out, d, [x0, z0 + k, x0 + k, z1 - k], 'e');
  range(out, d, [x1 - k, z0 + k, x1, z1 - k], 'w');
  gate(out, d, [x1 - k / 2 + 0.3, -5.2], [1, 0], true);
  gate(out, d, [x0 + k / 2, -5.2], [-1, 0], false);
  gate(out, d, [3, z0 + k / 2], [0, -1], false);
  gate(out, d, [3, z1 - k / 2], [0, 1], false);
  // the stone shrine with its pillared porch, and the small white one
  shrine(out, d, [16, -15.4], 2.4, [0, 4.6, 8.9, 10.4], [OLD, OLDL], { doors: [[1, 0]], minis: d > 2 });
  box(out, 'stone', 10.8, -1, -17.2, 14, 0.7, -13.6, OLD);
  if (d > 1) for (const [x, z] of [[11.2, -16.8], [11.2, -14], [13.2, -16.8], [13.2, -14]]) turn(out, 'stone', [x, z], [[0.6, 0.24], [3.1, 0.22]], d === 3 ? 6 : 4, OLDL);
  box(out, 'stone', 10.4, 3, -17.6, 14, 3.4, -13.2, OLDL, true);
  tiers(out, 'stone', rect(10.8, -17.2, 14, -13.6), [12.4, -15.4], 3.4, 4.7, pick(d, 1, 1, 2, 3), Math.min(d, 2), [OLDL, OLD, GROOVE]);
  if (d < 2) box(out, 'dark', 11.2, 0.6, -16.8, 14, 3.1, -14, DARK);
  shrine(out, Math.min(d, 2), [15, -8.6], 1.25, [0, 2.3, 5, 6.1], [WHITE, WHITE], { tones: [WHITE, OLDL], minis: false });
}

/** The raised forecourt between the Ganga gate and the river: paving, a veranda range, a gallery and two old temples. */
const UP = 2.4;
function forecourt(out, d) {
  box(out, 'marble', 42.6, -2, -13, 55, 0.3, 2.6, PLAZA);
  const E = facade([57.4, -5.2], [0, 1]);
  stairs(out, 'marble', E, -6, 6, 0.28, UP + 0.33, 0, 5.2, pick(d, 1, 3, 7, 16), PLAZA, -2);
  box(out, 'stone', 57, -3, -51, 141, UP + 0.35, 30.4, PLAZA);
  // two-storey range with a pillared veranda along the north side
  const R = rect(60, -50, 134, -40);
  const wall = { wall: STONE, eave: LIGHT, dark: DARK, back: 'dark', reach: 1, drop: 0.75, steps: pick(d, 1, 1, 1, 3) };
  const openings = (y, h) => (F) => (F.length > 20 && F.P(0, 0, 1)[2] > F.P(0, 0, 0)[2] ? Array.from({ length: d === 1 ? 7 : 15 }, (_, i) => ({ u: ((i + 0.5) * F.length) / (d === 1 ? 7 : 15), half: d === 1 ? 3.4 : 1.8, low: y + 0.25, spring: y + h, rise: 0.05, deep: 2.6, steps: 1 })) : []);
  storey(out, 'stone', R, UP + 0.3, 7, d, d ? openings(UP + 0.3, 3) : () => [], wall);
  storey(out, 'stone', R, 7, 11.4, d, d ? openings(7, 2.9) : () => [], wall, { top: true, topColor: PLAZA });
  // the plain gallery block and a low hall on the south side
  mould(out, 'stone', rect(92, 19.6, 134, 30), d > 1 ? [[0, UP], [0, 9.4], [0.15, 9.45], [0.15, 9.8]] : [[0, UP], [0, 9.8]], LIGHT, { top: true, topColor: PLAZA });
  storey(out, 'stone', rect(60, 21, 86, 30), UP + 0.3, 7, d, d ? (F) => (F.length > 20 && F.P(0, 0, 1)[2] < F.P(0, 0, 0)[2] ? row(F, 5, 1.2, UP + 0.5, 4.3) : []) : () => [], wall, { top: true, topColor: PLAZA });
  // the temple with three spires, and the single-spired one near the river end
  const T = [76, 7];
  bands(out, 'stone', rect(T[0] - 3.4, T[1] - 5.6, T[0] + 3.4, T[1] + 5.6), UP, UP + 4.4, [UP + 0.8, UP + 1.7, UP + 3.3], d, [OLD, OLDL], { out: 0.5, base: 0.4 });
  lid(out, 'stone', offset(rect(T[0] - 3.4, T[1] - 5.6, T[0] + 3.4, T[1] + 5.6), d ? 0.05 : 0), UP + 4.4, OLDL);
  for (const [z, h, neck, top] of [[0, 2.5, 11.6, 13.4], [-3.9, 1.65, 8.6, 9.8], [3.9, 1.65, 8.6, 9.8]]) {
    ribbed(out, 'stone', [T[0], T[1] + z], h, UP + 4.35, UP + neck, d === 3 ? 2 : d === 2 ? 1 : 0, pick(d, 2, 3, 4, 7), [OLDL, GROOVE], { neck: 0.36, power: 2.1 });
    finial(out, 'stone', [T[0], T[1] + z], UP + neck - 0.05, top - neck, Math.min(d, 2), OLDL);
  }
  if (d) {
    const F = facade([T[0] + 3.4, T[1]], [0, -1]);
    fbox(out, 'dark', F, -0.7, 0.7, UP + 0.5, UP + 2.9, 0, 0.16, DARK);
    for (const u of [-3.7, 3.7]) fbox(out, 'dark', F, u - 0.45, u + 0.45, UP + 2, UP + 2.9, 0, 0.12, DARK);
  }
  shrine(out, d, [127, 5], 2.6, [UP + 0.3, UP + 5, UP + 11.4, UP + 13.4], [OLD, OLDL], { doors: [[-1, 0]], foot: UP - 0.5 });
}
const row = (F, n, half, low, spring) => Array.from({ length: n }, (_, i) => ({ u: ((i + 0.5) * F.length) / n, half, low, spring, rise: half, deep: 1.2 }));

/** The river gate at the head of the ghat, and the broad steps down to the Ganges. */
const G = { x: 254, z: -16, y: -5.4 };
function river(out, d) {
  const { x, z, y } = G;
  box(out, 'stone', x - 14, y - 6, z - 19, x + 8, y + 0.35, z + 19, PLAZA);
  // the paved way down from the forecourt, in long shallow steps between low walls
  const W = facade([141, z], [0, -1]);
  stairs(out, 'marble', W, -9, 9, y + 0.32, UP + 0.35, 0, 99.2, pick(d, 4, 6, 14, 28), PLAZA, y - 4);
  if (d > 1)
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const xa = 141 + i * 14.1,
          top = UP + 1.3 - (i * (UP + 0.03 - y)) / 7;
        box(out, 'stone', xa, top - 4.6, z + s * 9.35 - 0.35, xa + 14, top, z + s * 9.35 + 0.35, LIGHT);
      }
  const F = facade([x + 8, z], [0, -1]);
  stairs(out, 'marble', F, -17, 17, y - 17.6, y + 0.3, 0, 74, pick(d, 5, 12, 30, 72), STEP, y - 21);
  const tower = (zc, w, deep, top, crown) => {
    const ring = rect(x - deep, zc - w, x + deep, zc + w);
    const a = { u: w, half: w * 0.52, low: y + 0.45, spring: y + (top - y) * 0.48, rise: w * 0.6, deep };
    box(out, 'stone', x - deep, y - 2, zc - w, x + deep, y + 0.5, zc + w, WARM);
    storey(out, 'stone', ring, y + 0.35, top, d, (H) => {
      const o = H.P(0, 0, 0),
        p = H.P(0, 0, 1);
      return Math.abs(p[0] - o[0]) > 0.9 ? [a] : [];
    }, { wall: LIGHT, eave: STONE, trim: LIGHT, dark: DARK, back: 'dark', reach: 0.95, drop: 1.1, deep, steps: pick(d, 1, 2, 3, 6) }, { top: true, topColor: STONE });
    const r = Math.min(w, deep) * 0.78;
    turn(out, 'stone', [x, zc], [[top - 0.1, r], [top + r * 0.35, r * 1.05], [top + r * 0.75, r * 0.8], [top + r * 1.05, r * 0.4], [top + r * 1.2, 0.12]].filter((_, i) => d > 1 || i % 2 === 0), pick(d, 6, 8, 12, 20), crown);
    kalash(out, 'gold', [x, zc], top + r * 1.12, 1.1, Math.min(d, 1), GOLD);
  };
  tower(z, 3.6, 3.2, y + 9.4, STONE);
  for (const s of [-1, 1]) tower(z + s * 6.6, 2.9, 2.6, y + 6.4, STONE);
  // the tall lift block beside the steps and the temple mast
  mould(out, 'stone', rect(x + 34, z + 17.6, x + 41, z + 23), [[0, y - 22], [0, y + 3.2], [0.12, y + 3.25], [0.12, y + 3.6]], LIGHT, { top: true });
  if (d) turn(out, 'stone', [x + 45, z + 15.4], [[y - 16, 0.35], [y + 7, 0.3], [y + 7.2, 0.6], [y + 8, 0.1]], pick(d, 4, 4, 6, 8), STONE);
}

/** The whole precinct in plain blocks, for the farthest view. */
function far(out) {
  const spire = ([x, z], h, y0, body, neck, top, wall, slot, color, n = 8) => {
    box(out, 'stone', x - h * 0.94, y0, z - h * 0.94, x + h * 0.94, body, z + h * 0.94, wall);
    turn(out, slot, [x, z], [[body, h], [body + (neck - body) * 0.45, h * 0.86], [neck, h * 0.36], [top, 0]], n, color, { rotation: Math.PI / n });
  };
  spire([0, -4.9], 2.4, -1.2, 6.6, 12.7, 16, OLD, 'gold', GOLD);
  spire([0, 4.9], 2.4, -1.2, 6.6, 12.7, 15.4, OLD, 'stone', OLDL);
  box(out, 'stone', -2.5, -1.2, -2.8, 2.5, 5.25, 2.8, GROOVE);
  turn(out, 'gold', [0, 0], [[5.2, 2.05], [6.8, 2.35], [8.2, 1.7], [9.4, 0.5], [11.7, 0]], 8, GOLD);
  spire([16, -15.4], 2.4, -1, 4.6, 8.9, 10.4, OLD, 'stone', OLDL, 6);
  box(out, 'stone', 10.8, -1, -17.2, 14, 4, -13.6, OLD);
  const [x0, z0, x1, z1] = COURT,
    k = 4.6;
  box(out, 'marble', x0 + 1, -2, z0 + 1, x1 - 1, 0.3, z1 - 1, PAVE);
  for (const r of [[x0, z0, x1, z0 + k], [x0, z1 - k, x1, z1], [x0, z0 + k, x0 + k, z1 - k], [x1 - k, z0 + k, x1, z1 - k]]) {
    box(out, 'stone', r[0], -2.6, r[1], r[2], 5.1, r[3], STONE);
  }
  // the shaded arches as one dark band a side
  box(out, 'dark', x0 + k - 0.2, 0.6, z0 + k, x0 + k + 0.15, 3.2, z1 - k, WARM);
  box(out, 'dark', x0 + k, 0.6, z0 + k - 0.2, x1 - k, 3.2, z0 + k + 0.15, WARM);
  for (const [x, z, a, b, e] of [[x1 - 2, -5.2, 3.1, 4.6, 7.2], [x0 + 2.3, -5.2, 2.9, 3.4, 6], [3, z0 + 2.3, 3.4, 2.9, 6], [3, z1 - 2.3, 3.4, 2.9, 6]]) {
    box(out, 'stone', x - a, -2, z - b, x + a, e, z + b, LIGHT);
    turn(out, 'stone', [x, z], [[e, 1.8], [e + 1.5, 0]], 4, LIGHT, { rotation: Math.PI / 4 });
  }
  box(out, 'marble', 42.6, -2, -13, 57.2, 0.3, 2.6, PLAZA);
  box(out, 'stone', 57, -3, -51, 141, UP + 0.35, 30.4, PLAZA);
  box(out, 'stone', 60, UP, -50, 134, 11.4, -41, STONE);
  box(out, 'stone', 92, UP, 19.6, 134, 9.8, 30, LIGHT);
  box(out, 'stone', 60, UP, 21, 86, 7, 30, STONE);
  box(out, 'stone', 72.6, UP, 1.4, 79.4, UP + 4.4, 12.6, OLD);
  for (const [z, h, n, t] of [[7, 2.5, 11.6, 13.4], [3.1, 1.65, 8.6, 9.8], [10.9, 1.65, 8.6, 9.8]]) turn(out, 'stone', [76, z], [[UP + 4.35, h], [UP + 8, h * 0.8], [UP + n, h * 0.35], [UP + t, 0]].filter((_, i) => h > 2 || i !== 1), 6, OLDL);
  spire([127, 5], 2.6, UP - 0.5, UP + 5, UP + 11.4, UP + 13.4, OLD, 'stone', OLDL, 6);
  const { x, z, y } = G;
  box(out, 'stone', x - 14, y - 6, z - 19, x + 8, y + 0.35, z + 19, PLAZA);
  for (let i = 0; i < 3; i++) box(out, 'marble', 141 + i * 33, y - 5, z - 9, 174 + i * 33, UP + 0.2 - (i + 0.6) * 2.4, z + 9, PLAZA);
  for (let i = 0; i < 4; i++) box(out, 'marble', x + 8 + i * 18.5, y - 21, z - 17, x + 8 + (i + 1) * 18.5, y + 0.3 - (i + 0.6) * 4.4, z + 17, STEP);
  for (const [zc, w, a, top] of [[z, 3.6, 3.2, y + 9.4], [z - 6.6, 2.9, 2.6, y + 6.4], [z + 6.6, 2.9, 2.6, y + 6.4]]) {
    box(out, 'stone', x - a, y, zc - w, x + a, top, zc + w, LIGHT);
    turn(out, 'stone', [x, zc], [[top, w * 0.8], [top + w * 0.6, w * 0.6], [top + w, 0]], 6, STONE);
  }
  box(out, 'stone', x + 34, y - 22, z + 17.6, x + 41, y + 3.6, z + 23, LIGHT);
}

/** The gate on the west street: a plain sandstone wall with a tall door bay and an eight-sided lantern. */
function west(out, d) {
  const y = -3.3,
    x = -53,
    z = -9;
  mould(out, 'stone', rect(x - 5, z - 21, x + 5, z + 21), d > 1 ? [[0.12, y - 2.5], [0.12, y + 3.9], [0, y + 3.95], [0, y + 8.6], [0.14, y + 8.65], [0.14, y + 9.1]] : [[0, y - 2.5], [0, y + 9.1]], STONE, { top: true, topColor: PLAZA });
  mould(out, 'stone', rect(x - 5.9, z - 9, x + 4, z + 9), d > 1 ? [[0, y - 2.5], [0, y + 9.4], [0.14, y + 9.45], [0.14, y + 9.9]] : [[0, y - 2.5], [0, y + 9.9]], LIGHT, { top: true, topColor: PLAZA });
  turn(out, 'stone', [x, z], [[y + 9.8, 3.4], [y + 11, 3.4], [y + 11, 4], [y + 11.9, 3.5], [y + 12.8, 3.2], [y + 13.1, 3.3], [y + 13.4, 0]].filter((_, i) => d > 1 || i % 2 === 0), 8, LIGHT, { rotation: Math.PI / 8 });
  if (!d) return;
  const F = facade([x - 5.9, z], [0, 1]);
  const door = { half: 2.4, low: y + 0.1, spring: y + 3.9, rise: 2.5 };
  pane(out, 'dark', F, d === 3 ? cusped(door, 6) : arch(door, d), 0.12, WARM);
  if (d === 3) archivolt(out, 'stone', F, { ...door, half: 2.55, rise: 2.65 }, 0.35, 6, 0.22, LIGHT);
  if (d > 1)
    for (const s of [-1, 1])
      for (const low of [0.9, 5]) pane(out, 'dark', F, arch({ u: s * 6.2, half: 1.1, low: y + low, spring: y + low + 2.2, rise: 1 }, 2), 0.1, WARM);
}

function build(out, d) {
  west(out, d);
  if (!d) return far(out);
  temple(out, d);
  court(out, d);
  forecourt(out, d);
  river(out, d);
}
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['stone', 'marble', 'dark', 'gold'];
export { raw };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
