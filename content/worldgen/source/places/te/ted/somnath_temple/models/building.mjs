/**
 * Somnath Temple at Prabhas Patan as rebuilt from 1950: the sanctum under its clustered spire, the closed
 * middle hall and the open two-storey front hall, three stepped diamonds in a row, with the Digvijay gate
 * that stands to the north-east.
 *
 * Plan from the mapped outlines. Heights from a camera solved on a photograph against that plan (top of the
 * spire about 45 m, halls about 22 m). X runs east along the axis, Z south; the origin is the middle of the plan.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, pointedArch, quad4, rgb, roundArch, spire, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.6 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.65 },
};
const STONE = rgb('d9b87f'),
  LIGHT = rgb('e8cfa0'),
  WARM = rgb('c49f66'),
  GROOVE = rgb('9d7a49'),
  RECESS = rgb('8d6c40'),
  DARK = rgb('35281a'),
  FLOOR = rgb('ddd6cb'),
  STATUE = rgb('cdbd9c'),
  GOLD = rgb('dfae45'),
  FLAG = rgb('d9331f');
/** Floor, first eave, top of the balcony wall, second eave. */
const F0 = 1.3,
  E1 = 6.9,
  RAIL = 8.6,
  E2 = 11.1;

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

/** Rows of stone bells along the eaves of a stepped roof made by `tiers`. */
function bells(out, slot, ring, at, y0, y1, n, last, step, [r, h], color, upTo = n - 1) {
  for (let i = 0; i < upTo; i++) {
    const s = 1 - ((1 - last) * (i + 0.55)) / n,
      y = y0 + ((y1 - y0) * (i + 0.42)) / n;
    for (const F of faces(scaled(ring, at, s))) {
      const m = Math.max(F.length > step * 0.6 ? 1 : 0, Math.round(F.length / step));
      for (let k = 0; k < m; k++) {
        const [x, , z] = F.P(((k + 0.5) * F.length) / m, 0, 0);
        knob(out, slot, [x, z], y, r, h, 4, color);
      }
    }
  }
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

/** A stepped diamond: porch faces of half-width w at distance R on both axes, joined by n right-angled steps. */
function stepped([x, z], R, w, n) {
  const s = (R - w) / n,
    q = [];
  for (let i = 0; i < n; i++) q.push([R - s * i, w + s * i], [R - s * (i + 1), w + s * i]);
  q.push([w, R]);
  const ring = [];
  for (const [a, b, c, d] of [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]])
    for (const [u, v] of q) ring.push([x + a * u + b * v, z + c * u + d * v]);
  return outwardRing(ring);
}

/** A flat cap over a star-shaped ring, as triangles round its middle: safe where a stepped outline has corners in line. */
function star(out, slot, ring, [x, z], y, color, up = true) {
  const r = outwardRing(ring);
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length];
    if (up) tri(out, slot, [x, y, z], [p[0], y, p[1]], [q[0], y, q[1]], color);
    else tri(out, slot, [x, y, z], [q[0], y, q[1]], [p[0], y, p[1]], color);
  });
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
const pot = (out, at, y, h, d, slot = 'stone', color = LIGHT) => kalash(out, slot, at, y, h, d, color);

/** The spire's own cap: a ribbed stone disc and the gold pot. */
function crownStone(out, at, y, r, d, gold) {
  if (d) turn(out, 'stone', at, [[y - 0.15, r * 0.8], [y + r * 0.12, r * 1.12], [y + r * 0.42, r * 1.12], [y + r * 0.62, r * 0.7], [y + r * 0.86, r * 0.3]].filter((_, i) => d > 1 || i !== 2), pick(d, 4, 6, 8, 16), LIGHT);
  pot(out, at, y + (d ? r * 0.8 : -0.2), gold ? (d ? 3 : 5) : r * (d ? 1.1 : 1.8), Math.min(d, gold ? 3 : 1), gold ? 'gold' : 'stone', gold ? GOLD : LIGHT);
}

/** Deep horizontal mouldings of the closed walls, from the ground to the eave. */
function carved(out, ring, at, top, d) {
  const p = pick(
    d,
    [[0, -1.5], [0, top]],
    [[0.6, -1.5], [0.6, 1.2], [0, 1.6], [0, top - 1], [0.8, top - 0.9], [0.1, top]],
    [[0.7, -1.5], [0.7, 0.8], [0.3, 1.1], [0.3, 2.2, WARM], [0.1, 2.6], [0.1, 6.2], [0.45, 6.5], [0, 6.9], [0, top - 1], [0.85, top - 0.85], [0.85, top - 0.65], [0.1, top]],
    [
      [0.8, -1.5], [0.8, 0.5], [0.6, 0.55], [0.6, 1], [0.3, 1.2], [0.3, 1.6, WARM], [0.5, 1.7], [0.5, 2.1], [0.2, 2.3], [0.2, 2.8, WARM], [0.38, 2.9], [0.38, 3.2],
      [0.05, 3.3], [0.05, 6.1], [0.5, 6.35], [0.5, 6.6], [0.15, 6.8], [0.15, 7.3, WARM], [0, 7.35], [0, top - 1.5], [0.25, top - 1.4], [0.25, top - 1.05], [0.9, top - 0.95], [0.9, top - 0.7], [0.1, top],
    ],
  );
  mould(out, 'stone', ring, p, STONE);
  star(out, 'stone', d ? offset(ring, 0.1) : ring, at, top, STONE);
  if (d < 3) return;
  // the figures in their niches, as plain panels between the bands
  for (const F of faces(ring)) {
    if (F.length < 1.3) continue;
    const n = Math.max(1, Math.round(F.length / 1.9));
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * F.length) / n;
      fbox(out, 'stone', F, u - 0.38, u + 0.38, 3.7, 5.8, 0.05, 0.2, LIGHT);
      fbox(out, 'stone', F, u - 0.3, u + 0.3, 7.7, top - 1.7, 0, 0.13, LIGHT);
    }
  }
}

const S = [-18.6, -0.3];
function sanctum(out, d) {
  const ring = stepped(S, 13, 2.9, pick(d, 1, 2, 4, 4));
  carved(out, ring, S, 13, d);
  if (!d) {
    ribbed(out, 'stone', S, 9.6, 12.9, 27, 0, 1, [STONE, GROOVE], { neck: 0.62, power: 1 });
    ribbed(out, 'stone', S, 6.6, 26.9, 41, 0, 1, [STONE, GROOVE], { neck: 0.42, power: 1 });
    crownStone(out, S, 41, 3, 0, true);
    return;
  }
  ribbed(out, 'stone', S, 7.8, 12.9, 41, pick(d, 0, 1, 2, 2), pick(d, 2, 4, 6, 10), [STONE, GROOVE], { neck: 0.38 });
  crownStone(out, S, 41, 2.9, d, true);
  const spire = (x, z, h, top, fine, rows) => {
    ribbed(out, 'stone', [S[0] + x, S[1] + z], h, 12.9, top, d === 3 ? fine : 0, d === 1 ? 2 : rows, [STONE, GROOVE], { neck: 0.4 });
    crownStone(out, [S[0] + x, S[1] + z], top, h * 0.42, d === 3 ? 2 : d === 2 ? 1 : 0, false);
  };
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    spire(a * 4.6, b * 4.6, 4, 33.4, 1, 5);
    spire(a * 7, b * 7, 3.2, 27.6, 1, 4);
    if (d === 1) continue;
    // corner spires in two sizes, stepping round the foot
    for (const s of [-1, 1]) spire(a * 8.3 + b * s * 4, b * 8.3 + a * s * 4, 1.9, 20.6, 1, 3);
    spire((a - b) * 5.2, (a + b) * 5.2, 2.9, 24.6, 1, 4);
    // the balconied window over the middle of each face
    const F = facade([S[0] + a * 13, S[1] + b * 13], [b, -a]);
    fbox(out, 'stone', F, -2, 2, 8.2, 9.4, -0.2, 0.9, LIGHT, { bottom: true });
    fbox(out, 'dark', F, -1.6, 1.6, 9.3, 11.2, -0.2, 0.15, DARK);
    for (const u of [-1.7, 1.7]) fbox(out, 'stone', F, u - 0.2, u + 0.2, 9.3, 11.3, 0.4, 0.8, LIGHT);
    fbox(out, 'stone', F, -2.4, 2.4, 11.2, 11.6, -0.2, 1.3, LIGHT, { bottom: true });
    tiers(out, 'stone', rect(S[0] + a * 11.3 - 2, S[1] + b * 11.3 - 2, S[0] + a * 11.3 + 2, S[1] + b * 11.3 + 2), [S[0] + a * 11.3, S[1] + b * 11.3], 12.9, 15.6, 3, Math.min(d, 2), [LIGHT, STONE, RECESS]);
  }
}

/** A stepped roof of stone bells over the diamond's long sides, on an attic with a gabled panel to each axis. */
function bellRoof(out, at, R, y0, y1, y2, d) {
  const w = 2.7;
  const ring = outwardRing([[R, -w], [R, w], [w, R], [-w, R], [-R, w], [-R, -w], [-w, -R], [w, -R]].map(([x, z]) => [at[0] + x, at[1] + z]));
  if (!d) {
    mould(out, 'stone', ring, [[0, y0 - 0.2], [0, y1]], STONE);
    tiers(out, 'stone', ring, at, y1, y2 + 0.8, 1, 0, [LIGHT, STONE, RECESS], { last: 0.05 });
    return;
  }
  mould(out, 'stone', ring, d === 1 ? [[0, y0 - 0.2], [0, y1]] : [[0.3, y0 - 0.2], [0.3, y0 + 0.5], [0, y0 + 0.7], [0, y1 - 1.2], [0.35, y1 - 1], [0.35, y1 - 0.6], [0.1, y1 - 0.4], [0.1, y1]], STONE);
  const n = pick(d, 1, 3, 6, 8);
  tiers(out, 'stone', ring, at, y1, y2, n, d, [LIGHT, STONE, RECESS], { last: 0.1 });
  if (d === 3) bells(out, 'stone', ring, at, y1, y2, n, 0.1, 1.25, [0.44, 0.95], LIGHT, n);
  if (d === 2) bells(out, 'stone', ring, at, y1, y2, n, 0.1, 2.6, [0.55, 1], LIGHT, n - 1);
  crownStone(out, at, y2 - 0.1, 0.9, Math.min(d, 2), false);
  if (d < 2) return;
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const F = facade([at[0] + a * R, at[1] + b * R], [b, -a]);
    fbox(out, 'stone', F, -2.5, 2.5, y0 - 0.2, y1 - 0.3, -1, 0.7, STONE);
    fbox(out, 'dark', F, -0.75, 0.75, y0 + 0.4, y1 - 1.1, 0.5, 0.78, DARK);
    fbox(out, 'stone', F, -3, 3, y1 - 0.4, y1, -1, 1.2, LIGHT, { bottom: true });
    for (const [h, u] of d === 3 ? [[1, 2.2], [1.9, 1.6], [2.8, 0.9]] : [[2, 1.8]]) fbox(out, 'stone', F, -u, u, y1 - 0.1, y1 + h, -1.4, 0.5 - h * 0.12, STATUE);
  }
}

const pillar = (out, at, y0, y1, r, d) =>
  turn(
    out,
    'stone',
    at,
    d === 3
      ? [[y0 - 0.1, r * 1.35], [y0 + 0.9, r * 1.35], [y0 + 1.1, r], [(y0 + y1) / 2, r * 0.92], [y1 - 0.9, r * 0.95], [y1 - 0.6, r * 1.3], [y1 - 0.35, r * 1.15], [y1 + 0.05, r * 1.7]]
      : [[y0 - 0.1, r * 1.2], [y1 - 0.8, r], [y1 + 0.05, r * 1.6]],
    d === 3 ? 8 : 4,
    LIGHT,
    { rotation: Math.PI / (d === 3 ? 8 : 4) },
  );
/** The gallery storeys over a ring: floor, pillars at every corner, carved balcony wall, upper pillars, two eaves. */
function galleries(out, ring, mid, d, inner, { posts = ring, base = true } = {}) {
  if (base) mould(out, 'stone', ring, d > 1 ? [[0.9, -1.5], [0.9, 0.3], [0.6, 0.4], [0.6, 0.8], [0.3, 0.9], [0.3, F0]] : [[0.5, -1.5], [0.5, F0]], WARM);
  if (base) star(out, 'marble', offset(ring, d > 1 ? 0.3 : 0.5), mid, F0, FLOOR);
  mould(out, 'dark', inner, [[0, F0 - 0.1], [0, E2 - 0.4]], DARK);
  const under = (r, y) => star(out, 'stone', r, mid, y, RECESS, false);
  under(ring, E1 - 0.7);
  mould(out, 'stone', ring, d > 1 ? [[0, E1 - 0.7], [0, E1 - 0.45], [1, E1 - 0.55], [1, E1 - 0.3], [0.1, E1 + 0.1], [0.1, E1 + 0.4], [0.3, E1 + 0.5], [0.3, RAIL]] : [[0, E1 - 0.7], [0.9, E1 - 0.5], [0.2, E1], [0.2, RAIL]], LIGHT);
  if (d > 1) mould(out, 'stone', ring, [[0.3, RAIL], [0, RAIL], [0, RAIL - 0.6]], LIGHT);
  else star(out, 'dark', offset(ring, 0.2), mid, RAIL, DARK);
  if (d > 1) star(out, 'stone', ring, mid, RAIL - 0.6, RECESS);
  under(ring, E2 - 0.7);
  mould(out, 'stone', ring, d > 1 ? [[0, E2 - 0.7], [0, E2 - 0.4], [1.05, E2 - 0.5], [1.05, E2 - 0.2], [0.1, E2 + 0.25], [0.1, E2 + 0.7]] : [[0, E2 - 0.7], [0.9, E2 - 0.5], [0, E2 + 0.6]], LIGHT);
  star(out, 'stone', d > 1 ? offset(ring, 0.1) : ring, mid, E2 + (d > 1 ? 0.7 : 0.6), STONE);
  if (d < 1) return;
  for (const at of posts) {
    pillar(out, at, F0, E1 - 0.7, 0.52, d);
    if (d > 1) turn(out, 'stone', at, [[RAIL - 0.65, 0.5], [E2 - 1.3, 0.44], [E2 - 0.65, 0.7]], 4, LIGHT, { rotation: Math.PI / 4 });
  }
  if (d === 3)
    for (const F of faces(ring)) {
      const m = Math.max(1, Math.round(F.length / 1.1));
      for (let i = 0; i < m; i++) fbox(out, 'stone', F, ((i + 0.5) * F.length) / m - 0.36, ((i + 0.5) * F.length) / m + 0.36, E1 + 0.65, RAIL - 0.25, 0.3, 0.38, STONE);
    }
}
const inset = (ring, d) => offset(ring, -d);

/** A small crown of bells over a porch. */
function porchCrown(out, at, h, y, d) {
  const r = rect(at[0] - h, at[1] - h, at[0] + h, at[1] + h);
  tiers(out, 'stone', r, at, y, y + 2.6, d === 3 ? 4 : d === 2 ? 2 : 1, d === 3 ? 2 : d - 1, [LIGHT, STONE, RECESS], { last: 0.15 });
  if (d === 3) bells(out, 'stone', r, at, y, y + 2.6, 4, 0.15, 1.15, [0.36, 0.8], LIGHT, 3);
  if (d > 1) pot(out, at, y + 2.5, 1.2, 1);
}

const M = [-3.4, -0.4];
function middleHall(out, d) {
  const ring = stepped(M, 14.4, 4.2, pick(d, 1, 2, 4, 4));
  carved(out, ring, M, 11.6, d);
  bellRoof(out, M, 12.2, 11.6, 14.6, 21.4, d);
  for (const s of [-1, 1]) {
    // two-storey porch and its marble steps
    const porch = rect(M[0] - 3.9, Math.min(s * 13.6, s * 18.2) + M[1], M[0] + 3.9, Math.max(s * 13.6, s * 18.2) + M[1]);
    if (!d) {
      box(out, 'stone', porch[0][0], -1.5, Math.min(porch[0][1], porch[2][1]), porch[1][0], 12, Math.max(porch[0][1], porch[2][1]), WARM);
      continue;
    }
    const posts = [[-3.4, 17.7], [-1.35, 17.7], [1.35, 17.7], [3.4, 17.7], [-3.4, 15], [3.4, 15]].filter((_, i) => d > 1 || i % 3 === 0).map(([x, z]) => [M[0] + x, M[1] + s * z]);
    galleries(out, porch, [M[0], M[1] + s * 16], d, rect(M[0] - 3, Math.min(s * 13.6, s * 15.4) + M[1], M[0] + 3, Math.max(s * 13.6, s * 15.4) + M[1]), { posts });
    porchCrown(out, [M[0], M[1] + s * 15.6], 2.6, E2 + 0.6, d);
    steps(out, [M[0], M[1] + s * 18.2], [s, 0], 2.4, d);
  }
}
const steps = (out, at, along, half, d) => {
  const F = facade(at, along);
  stairs(out, 'marble', F, -half, half, 0.1, F0 - 0.05, 0.85, 3.4, pick(d, 1, 1, 4, 8), FLOOR);
  if (d > 1) for (const s of [-1, 1]) fbox(out, 'marble', F, s * (half + 0.45) - 0.45, s * (half + 0.45) + 0.45, -1.2, F0 - 0.1, 0.85, 3, FLOOR);
};

const H = [16.9, 0];
function frontHall(out, d) {
  const n = pick(d, 1, 2, 4, 4);
  const ring = stepped(H, 14.7, 2.8, n);
  if (!d) {
    mould(out, 'dark', ring, [[-1, -1.5], [-1, E1 - 0.6]], DARK);
    mould(out, 'stone', ring, [[0, E1 - 0.6], [0.4, E2 + 0.4]], LIGHT);
    star(out, 'stone', offset(ring, 0.4), H, E2 + 0.4, STONE);
  } else {
    const posts = inset(ring, 0.65);
    const west = (at) => at[0] > H[0] - 11;
    galleries(out, ring, H, d, stepped(H, 10.4, 2.6, d > 1 ? 3 : 1), { posts: d === 1 ? posts.filter((p, i) => west(p) && i % 2 === 0) : posts.filter(west) });
  }
  bellRoof(out, H, 11, E2 + 0.6, 15.2, 20.6, d);
  if (!d) return;
  for (const [a, b] of [[1, 0], [0, 1], [0, -1]]) {
    porchCrown(out, [H[0] + a * 12.8, H[1] + b * 12.8], 2.4, E2 + 0.6, d);
    steps(out, [H[0] + a * 14.7, H[1] + b * 14.7], [b, -a], 2.4, d);
    if (d > 1) {
      // the painted relief group on the balcony over each entrance
      const F = facade([H[0] + a * 15, H[1] + b * 15], [b, -a]);
      fbox(out, 'marble', F, -1.7, 1.7, E1 + 0.4, 8.7, 0, 0.3, STATUE);
      fbox(out, 'marble', F, -0.9, 0.9, 8.6, 9.5, -0.05, 0.3, STATUE);
    }
  }
  if (d > 1)
    for (const [a, b] of [[1, 1], [1, -1]]) porchCrown(out, [H[0] + a * 8, H[1] + b * 8], 1.3, E2 + 0.6, 2);
}

/** The gate: three bays under three stepped pyramids, deep mouldings, bay windows and a tall arch. */
function gate(out, d) {
  const [x0, x1, z0, z1] = [38.2, 53.4, -51.4, -32.8];
  if (!d) {
    box(out, 'stone', x0, -1.2, z0, x1, 14.6, z1, STONE);
    for (const z of [-48.4, -42.1, -35.8]) tiers(out, 'stone', rect(42.4, z - 3.1, 53.4, z + 3.1), [47.9, z], 14.6, 19, 1, 0, [LIGHT, STONE, RECESS], { last: 0.05 });
    box(out, 'stone', 34, -1.2, -48.6, 59.4, 6.6, -33.2, WARM);
    return;
  }
  const wing = rect(34, -48.6, 59.4, -33.4),
    body = rect(x0, z0, x1, z1);
  mould(out, 'stone', wing, d > 1 ? [[0.3, -1.2], [0.3, 0.9], [0, 1.1], [0, 5.6], [0.6, 5.7], [0.6, 6], [0, 6.6]] : [[0, -1.2], [0, 5.6], [0.5, 5.7], [0, 6.6]], WARM, { top: true });
  mould(out, 'stone', body, d > 1 ? [[0.35, -1.2], [0.35, 1], [0, 1.2], [0, 6.3], [0.5, 6.5], [0.5, 6.8], [0, 7.2], [0, 8.2], [0.25, 8.3], [0.25, 8.7], [0, 8.8], [0, 13.2], [0.9, 13.3], [0.9, 13.6], [0.1, 14.3]] : [[0, -1.2], [0, 13.2], [0.8, 13.3], [0.1, 14.3]], STONE, { top: true });
  for (const [z, y] of [[-48.4, 18.2], [-42.1, 19.2], [-35.8, 18.2]]) {
    const b = [z - 2.9, z + 2.9];
    if (d > 1) box(out, 'stone', 40, 14.2, b[0] + 0.3, 52.6, 14.9, b[1] - 0.3, STONE);
    for (const x of d > 1 ? [43.4, 49.4] : [47.9]) {
      const h = d > 1 ? 3 : 5;
      tiers(out, 'stone', rect(x - h, b[0], x + h, b[1]), [x, z], d > 1 ? 14.8 : 14.2, y, pick(d, 1, 1, 4, 7), d, [LIGHT, STONE, RECESS], { last: 0.12 });
      pot(out, [x, z], y - 0.1, 1.2, d === 3 ? 2 : 1);
    }
  }
  for (const [x, a] of [[x1, -1], [x0, 1]]) {
    const F = facade([x, -42.1], [0, a]);
    for (const u of [-6.2, 0, 6.2]) {
      const big = u === 0;
      if (d > 1) {
        fbox(out, 'stone', F, u - 1.3, u + 1.3, 8.9, 9.7, 0, 1, LIGHT, { bottom: true });
        fbox(out, 'stone', F, u - 1.6, u + 1.6, 11.5, 11.8, 0, 1.3, LIGHT, { bottom: true });
        for (const s of [-1.1, 1.1]) fbox(out, 'stone', F, u + s - 0.14, u + s + 0.14, 9.6, 11.6, 0.55, 0.85, LIGHT);
      }
      fbox(out, 'dark', F, u - 0.85, u + 0.85, 9.5, 11.5, 0, 0.14, DARK);
      void big;
    }
  }
  for (const [x, a] of [[59.4, -1], [34, 1]]) {
    const F = facade([x, -41], [0, a]);
    const hole = arch({ half: 2, low: 0.15, spring: 3, rise: 1.8 }, pick(d, 1, 1, 3, 5));
    const off = d > 1 ? 0.35 : 0.12;
    pane(out, 'dark', F, hole, off, DARK);
    if (d > 1) archivolt(out, 'stone', F, { half: 2, low: 0.15, spring: 3, rise: 1.8 }, 0.45, d === 3 ? 5 : 3, off + 0.12, LIGHT);
    for (const u of [-5, 5]) fbox(out, 'dark', F, u - 0.8, u + 0.8, 1.4, 4, 0, 0.14, DARK);
  }
}

function build(out, d) {
  sanctum(out, d);
  middleHall(out, d);
  frontHall(out, d);
  gate(out, d);
  // flagstaff beside the pot, with the long red flag
  const w = pick(d, 0.3, 0.24, 0.17, 0.14),
    x = S[0] - 2.1,
    z = S[1] - 0.6;
  abox(out, 'gold', [x - w, 38.5, z - w], [x + w, 51.5, z + w], GOLD);
  trident(out, 'gold', [x, z], 51.3, 2.1, 0.85, d, GOLD, true);
  // the flat board the bells hang from, small against the trident above it
  if (d === 3) {
    abox(out, 'gold', [x - 0.7, 49.5, z - 0.5], [x + 0.7, 49.72, z + 0.5], GOLD, { bottom: true });
    for (const s of [-0.55, 0.55]) for (const t of [-0.36, 0.36]) rod(out, 'gold', [x + s, 48.7, z + t], [x + s, 49.55, z + t], 0.07, 0.03, GOLD);
  }
  const f = [[x, 49.1, z], [x, 45.9, z], [x - 7, 46.9, z + 1]];
  tri(out, 'dark', f[0], f[1], f[2], FLAG);
  tri(out, 'dark', f[0], f[2], f[1], FLAG);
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
