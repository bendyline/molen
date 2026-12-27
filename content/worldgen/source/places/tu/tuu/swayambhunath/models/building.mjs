/**
 * Swayambhunath, the stupa on its wooded hill west of Kathmandu: a whitewashed dome in a ring of prayer wheels and gilded
 * shrines, a gilded cube painted with the eyes of the Buddha, thirteen gilded rings and a crown. With it stand the two
 * white shikharas Pratappur and Anantapur, the gilded Harati temple, the red hall and white chaitya to the south, the vajra
 * at the head of the eastern stairs and the last flight of those stairs.
 *
 * The cube is square to the axes: +X looks down the stairs (compass 113), +Z to compass 203. Y = 0 is the levelled hilltop,
 * F0 the paving. Heights come from a level telephoto picture taken from the south-south-west, scaled on the mapped distance between the
 * stupa and the shikharas.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, lathe, outwardRing, pointedArch, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  gold: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.42, metalness: 0.45 },
  pave: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};
const WHITE = rgb('ebe8df'),
  SHADE = rgb('bfbcb4'),
  SAFFRON = rgb('dcb966'),
  GOLD = rgb('d6a441'),
  PALE = rgb('c99a48'),
  BRONZE = rgb('8f6a35'),
  GAP = rgb('2b241c'),
  IRON = rgb('33373a'),
  GRILLE = rgb('84888a'),
  WHEEL = rgb('7b4627'),
  FLOOR = rgb('8e8a84'),
  RING = rgb('7d7a76'),
  STEP = rgb('847f78'),
  SLATE = rgb('4d4a47'),
  REDWALL = rgb('9c2f2b'),
  BRICK = rgb('86322b'),
  ROOF = rgb('4b5550'),
  CLOTH = rgb('c42a26'),
  YELLOW = rgb('e3b32c'),
  GREEN = rgb('1f7a4a'),
  BLUE = rgb('2a4c9b'),
  INK = rgb('20284f'),
  WOOD = rgb('4a3226'),
  STEEL = rgb('9da2a5');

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

/** A pointed leaf or merlon standing on a facade frame: front `d1`, back `d0`, `lean` metres further out at the tip. */
function leaf(out, slot, F, u, y, w, h, d0, d1, color, detail, { lean = 0, back = true } = {}) {
  const s = detail > 2 ? [[-0.3, 0], [-0.5, 0.42], [-0.34, 0.72], [0, 1], [0.34, 0.72], [0.5, 0.42], [0.3, 0]] : [[-0.42, 0], [-0.42, 0.62], [0, 1], [0.42, 0.62], [0.42, 0]];
  const p = s.map(([a, b]) => [u + a * w, y + b * h, lean * b * b]);
  const f = p.map(([a, b, l]) => F.P(a, b, d1 + l)),
    g = p.map(([a, b, l]) => F.P(a, b, d0 + l));
  const m = detail > 2 ? [[0, 1, 5, 6], [1, 2, 4, 5], [2, 3, 4]] : [[0, 1, 3, 4], [1, 2, 3]];
  for (const q of m) {
    const add = (list) => (list.length === 3 ? tri(out, slot, ...list, color) : quad4(out, slot, ...list, color));
    add(q.map((i) => f[i]).reverse());
    if (back) add(q.map((i) => g[i]));
  }
  for (let i = 0; i + 1 < p.length; i++) quad4(out, slot, f[i], f[i + 1], g[i + 1], g[i], color);
}

const F0 = 0.3; // paving over the levelled hilltop
const rad = (a) => (a * Math.PI) / 180;
/** Polar point: angle 0 looks along +Z and grows towards +X; s metres sideways. */
const at = (a, r, y, s = 0) => [r * Math.sin(rad(a)) + s * Math.cos(rad(a)), F0 + y, r * Math.cos(rad(a)) - s * Math.sin(rad(a))];
const plan = (p) => [p[0], p[2]];
/** A profile of [r, y, color, slot] turned round (x, z): outside when it rises, inside when it falls. */
function revolve(out, slot, profile, n, color, [x, z] = [0, 0], from = 0) {
  const p = (i, r, y) => {
    const a = rad(from + (i * 360) / n);
    return [x + r * Math.sin(a), F0 + y, z + r * Math.cos(a)];
  };
  for (let j = 0; j + 1 < profile.length; j++) {
    const [r, y] = profile[j],
      [R, Y, c = color, s = slot] = profile[j + 1];
    for (let i = 0; i < n; i++) {
      if (r < 1e-3) tri(out, s, p(i, 0, y), p(i + 1, R, Y), p(i, R, Y), c);
      else if (R < 1e-3) tri(out, s, p(i, r, y), p(i + 1, r, y), p(i, 0, Y), c);
      else quad4(out, s, p(i, r, y), p(i + 1, r, y), p(i + 1, R, Y), p(i, R, Y), c);
    }
  }
}
/** A rectangle standing along angle a: radii r0..r1, half as wide as 2h. */
const cell = (a, r0, r1, h) => outwardRing([[r0, -h], [r1, -h], [r1, h], [r0, h]].map(([r, s]) => plan(at(a, r, 0, s))));
/** A rectangle round [x, z] turned by t degrees (counterclockwise from above). */
const box = ([x, z], w, h, t) => {
  const c = Math.cos(rad(t)),
    s = Math.sin(rad(t));
  return outwardRing([[-w, -h], [w, -h], [w, h], [-w, h]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]));
};
const rise = (rows) => rows.map(([d, y, ...more]) => [d, F0 + y, ...more]);

// ---- the stupa ----
const DOME = [[3, 12.2], [4.5, 11.95], [6, 11.25], [7.4, 10.1], [8.6, 8.7], [9.5, 7.2], [10.1, 5.7], [10.45, 4.2], [10.6, 2.8]];
const domeAt = (r) => {
  const i = Math.max(1, DOME.findIndex(([, q]) => q <= r)),
    [y, R] = DOME[i - 1],
    [Y, q] = DOME[i];
  return y + ((Y - y) * (R - r)) / (R - q);
};
function dome(out, d) {
  const n = pick(d, 10, 20, 36, 72);
  const rows = DOME.filter((_, i) => d > 1 || i % 2 === 0).map(([y, r]) => [r, y]);
  if (!d) {
    revolve(out, 'white', [[12.9, -1.4], [12.9, 2.6, SHADE], [12.2, 3], ...rows.slice(1), [0, 10.6]], n, WHITE);
    return;
  }
  revolve(out, 'pave', [[13.4, -0.4], [13.4, 0.55], [12.2, 0.6]], n, SLATE);
  revolve(out, 'white', [[12.2, 0.5], ...rows, [0, 10.6]], n, WHITE);
  // the prayer wheels under their iron eave
  if (d < 3) revolve(out, 'dark', [[12.95, 0.5], [12.95, 1.6, GRILLE], [12.9, 2.75, WHEEL], [13.5, 2.72, IRON], [13.5, 2.9, IRON], [12.1, 3.35, IRON]], n, IRON);
  else {
    revolve(out, 'dark', [[13.1, 0.5], [13.1, 1.62, GRILLE], [12.96, 1.62, IRON], [12.96, 0.5, IRON]], n, GRILLE);
    revolve(out, 'dark', [[12.1, 2.98], [13.5, 2.68], [13.5, 2.86], [12.1, 3.3]], n, IRON);
    for (let i = 0; i < 60; i++) {
      const a = i * 6 + 3,
        p = at(a, 13.1, 0);
      turn(out, 'dark', plan(p), [[F0 + 0.5, 0.045], [F0 + 2.76, 0.045]], 4, IRON);
      for (const e of [-2, 0, 2]) turn(out, 'gold', plan(at(a + 3 + e * 0.95, 12.95, 0)), [[F0 + 1.8, 0.05], [F0 + 1.82, 0.17], [F0 + 2.4, 0.17], [F0 + 2.42, 0.05]], 6, WHEEL);
    }
  }
  // the saffron petals poured over the top
  if (d > 1) {
    const m = d === 3 ? 9 : 5,
      w = 0.17;
    for (let k = 0; k < 16; k++) {
      const line = Array.from({ length: m + 1 }, (_, i) => {
        const t = (i / m) * 2 - 1;
        return [k * 22.5 + t * 11, 5.6 + 2.7 * Math.sqrt(Math.max(0, 1 - t * t))];
      });
      const side = line.map((p, i) => {
        const [a, r] = line[Math.max(0, i - 1)],
          [b, q] = line[Math.min(m, i + 1)],
          du = rad(b - a) * p[1],
          dr = q - r,
          l = Math.hypot(du, dr);
        return [(-dr / l) * w, (du / l) * w];
      });
      for (let i = 0; i < m; i++) {
        const P = (j, e) => {
          const [a, r] = line[j],
            [u, v] = side[j];
          return at(a, r + v * e, domeAt(r + v * e) + 0.1, u * e);
        };
        quad4(out, 'paint', P(i, 1), P(i + 1, 1), P(i + 1, -1), P(i, -1), SAFFRON);
      }
    }
  }
}
/** A gilded shrine set into the dome under a white hood. `big` for the four on the axes and the one beside the eastern one. */
function shrine(out, a, big, d) {
  const h = big ? 1.3 : 0.95,
    k = big ? 1 : 0.78,
    r1 = big ? 14.6 : 14.1;
  const ring = cell(a, d ? 12.25 : 11.6, r1, h),
    mid = plan(at(a, r1 - h - 0.1, 0));
  const top = 3.1 * k;
  if (d < 2) {
    mould(out, 'gold', ring, rise(d ? [[0, -0.4], [0, top], [0.25, top + 0.1], [-0.55 * k, top + 1.2 * k], [-0.8 * k, top + 1.4 * k]] : [[0, -0.4], [0, top], [-0.9, top + 2]]), GOLD, { top: true });
    if (d) turn(out, 'gold', mid, [[F0 + top + 1.3 * k, 0.4], [F0 + top + 2.6 * k, 0]], 4, PALE);
    return;
  }
  mould(out, 'pave', ring, rise([[0.35, -0.4], [0.35, 0.45], [0.05, 0.5]]), SLATE);
  const roof = d === 3
    ? [[0, 0.45], [0, top - 0.35], [0.1, top - 0.3, PALE], [0.1, top - 0.1, PALE], [0.32, top], [0.32, top + 0.13], [-0.12, top + 0.42 * k, PALE], [-0.12, top + 0.5 * k, BRONZE], [0.04, top + 0.55 * k], [0.04, top + 0.68 * k], [-0.36 * k, top + 0.95 * k, PALE], [-0.36 * k, top + 1.03 * k, BRONZE], [-0.24 * k, top + 1.08 * k], [-0.24 * k, top + 1.2 * k], [-0.72 * k, top + 1.5 * k, PALE]]
    : [[0, 0.45], [0, top - 0.1], [0.3, top], [0.3, top + 0.13], [-0.1, top + 0.5 * k, BRONZE], [0.02, top + 0.62 * k], [-0.35 * k, top + 1.05 * k, BRONZE], [-0.7 * k, top + 1.5 * k, PALE]];
  mould(out, 'gold', ring, rise(roof), GOLD, { top: true });
  kalash(out, 'gold', mid, F0 + top + 1.45 * k, 1.25 * k, d, GOLD);
  const p = at(a, r1, 0, -h),
    F = facade(plan(p), [Math.cos(rad(a)), -Math.sin(rad(a))]);
  const door = { u: h, half: 0.42 * k, low: F0 + 0.75, spring: F0 + top * 0.62, rise: 0.02 };
  flat(out, 'dark', F, h - 0.4 * k, h + 0.4 * k, F0 + 0.75, F0 + top * 0.62, 0.07, GAP);
  if (d === 3) {
    for (const s of [-1, 1]) {
      fbox(out, 'gold', F, h + s * 0.52 * k - 0.1, h + s * 0.52 * k + 0.1, F0 + 0.7, F0 + top * 0.66, 0, 0.14, PALE);
      const q = plan(F.P(h + s * (h - 0.16), 0, 0.1));
      turn(out, 'gold', q, [[F0 + 0.5, 0.13], [F0 + top - 0.35, 0.1]], 6, PALE);
      turn(out, 'gold', plan(at(a, r1 - 0.45, 0, s * (h - 0.4))), [[F0 + top + 0.9 * k, 0.16], [F0 + top + 1.25 * k, 0.2], [F0 + top + 1.4 * k, 0.06], [F0 + top + 1.95 * k, 0]], 6, GOLD);
    }
    const o = arch({ ...door, u: h, half: 0.78 * k, low: F0 + top * 0.62, spring: F0 + top * 0.66, rise: 0.62 * k, round: true }, 4);
    pane(out, 'gold', F, o, 0.2, PALE);
    reveal(out, 'gold', F, o, 0.2, 0, BRONZE);
    // three thin struts over the roof, met by a small bud
    if (big) {
      const tip = [mid[0], F0 + 5.95, mid[1]];
      for (const b of [0, 90, 180, 270]) rod(out, 'gold', at(a + b, 0, top + 1.45).map((v, i) => (i === 1 ? v : mid[i / 2] + 0.62 * (i ? Math.cos(rad(a + b)) : Math.sin(rad(a + b))))), tip, 0.045, 0.03, BRONZE);
      turn(out, 'gold', mid, [[tip[1] - 0.05, 0.05], [tip[1] + 0.06, 0.16], [tip[1] + 0.42, 0]], 6, GOLD);
    }
  }
  // the white hood against the dome
  const H = facade(plan(at(a, 12.3, 0, -h * 0.86)), [Math.cos(rad(a)), -Math.sin(rad(a))]);
  const hood = arch({ u: h * 0.86, half: h * 0.86, low: F0 + top + 0.5 * k, spring: F0 + top + 1.1 * k, rise: 0.8 * k, round: true }, d === 3 ? 5 : 3);
  pane(out, 'white', H, hood, 0, WHITE);
  reveal(out, 'white', H, hood, 0, -1.7, WHITE);
}
const S = 3.05; // half the side of the cube
const RINGS = [[15.75, 2.95], [16.6, 3.05], [17.55, 3.1], [18.6, 3.05], [19.65, 2.84], [20.65, 2.48], [21.6, 2.15], [22.42, 1.86], [23.15, 1.62], [23.8, 1.41], [24.35, 1.2], [24.82, 1.02], [25.2, 0.88]];
function cube(out, d) {
  const sq = rect(-S, -S, S, S);
  const cornice = d === 3 ? [[0, 14.15], [0.35, 14.3, PALE], [0.35, 14.62, BRONZE], [0.65, 14.72], [0.65, 15.06], [0.55, 15.1], [0.55, 15.28], [-0.3, 15.32, PALE]] : [[0, 14.2], [0.65, 14.45, PALE], [0.65, 15.2], [-0.3, 15.32]];
  mould(out, 'gold', sq, rise(d ? [[0, 10], ...cornice] : [[0, 10], [0, 14.2], [0.6, 14.4], [0, 15.32]]), GOLD, { top: true });
  if (!d) return mould(out, 'paint', offset(sq, 0.2), rise([[0, 12.95], [0.1, 14.3]]), CLOTH);
  for (const F of faces(sq)) {
    const L = 2 * S,
      m = S;
    // the cloth under the cornice, gathered up in the middle
    const n = pick(d, 0, 2, 6, 12),
      low = (t) => 12.75 + 1.05 * Math.pow(1 - Math.abs(t), 1.4) + (d === 3 ? 0.05 * Math.cos(t * 19) : 0),
      reach = (t) => 0.3 + 0.03 * Math.cos(t * 23);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 - 1,
        b = ((i + 1) / n) * 2 - 1,
        u = (t) => m + t * (S + 0.3);
      const q = (y0, y1, c, e) => quad4(out, 'paint', F.P(u(a), F0 + y0(a), reach(a) + e), F.P(u(b), F0 + y0(b), reach(b) + e), F.P(u(b), F0 + y1, 0.36 + e), F.P(u(a), F0 + y1, 0.36 + e), c);
      if (d < 3) q(low, 14.32, CLOTH, 0);
      else {
        q(low, 14.04, CLOTH, 0);
        q(() => 14.04, 14.17, YELLOW, 0.02);
        q(() => 14.17, 14.32, GREEN, 0.02);
      }
    }
    if (d < 2) {
      for (const s of [-1, 1]) flat(out, 'paint', F, m + s * 0.95 - 0.7, m + s * 0.95 + 0.7, F0 + 12.25, F0 + 12.75, 0.06, INK);
      continue;
    }
    // eyes, brows, the mark between them and the curl below
    const line = (pts, w, c, e = 0.06) => {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [a, y] = pts[i],
          [b, Y] = pts[i + 1],
          l = Math.hypot(b - a, Y - y),
          v = [(-(Y - y) / l) * w, ((b - a) / l) * w];
        const f = [F.P(m + a - v[0], F0 + y - v[1], e), F.P(m + b - v[0], F0 + Y - v[1], e), F.P(m + b + v[0], F0 + Y + v[1], e), F.P(m + a + v[0], F0 + y + v[1], e)];
        quad4(out, 'paint', ...f, c);
      }
    };
    const lens = (c, w, up, down, e, color, k) => {
      const P = (t, v) => F.P(m + c + t * w, F0 + 12.42 + v, e);
      for (let i = 0; i < k; i++) {
        const a = (i / k) * 2 - 1,
          b = ((i + 1) / k) * 2 - 1,
          g = (t) => 1 - t * t;
        quad4(out, 'paint', P(a, -down * g(a) - 0.005), P(b, -down * g(b) - 0.005), P(b, up * g(b) + 0.005), P(a, up * g(a) + 0.005), color);
      }
    };
    const k = d === 3 ? 8 : 4;
    for (const s of [-1, 1]) {
      const c = s * 0.95;
      lens(c, 0.76, 0.34, 0.3, 0.05, WHITE, k);
      lens(c, 0.66, 0.24, 0.21, 0.07, INK, k);
      if (d === 3) {
        lens(c, 0.56, 0.08, 0.16, 0.09, WHITE, k);
        for (const q of [0.2, 0.11]) flat(out, 'paint', F, m + c - q, m + c + q, F0 + 12.3, F0 + 12.42 + (q > 0.15 ? 0.08 : 0.03), q > 0.15 ? 0.11 : 0.13, q > 0.15 ? CLOTH : INK);
        line([[s * 0.24, 12.72], [s * 0.55, 12.97], [s * 1, 13.06], [s * 1.45, 12.9], [s * 1.74, 12.6]].sort((a, b) => a[0] - b[0]), 0.055, INK);
      } else line([[s * 0.24, 12.72], [s * 1, 13.04], [s * 1.74, 12.62]].sort((a, b) => a[0] - b[0]), 0.07, INK);
    }
    if (d === 3) {
      flat(out, 'paint', F, m - 0.13, m + 0.13, F0 + 12.78, F0 + 13.04, 0.07, CLOTH);
      const curl = Array.from({ length: 10 }, (_, i) => {
        const t = i / 9,
          a = -0.5 + t * 7.2,
          r = 0.3 - 0.2 * t;
        return [r * Math.cos(a), 11.72 + r * Math.sin(a)];
      });
      lens2(out, F, m, 11.72, 0.38, WHITE);
      line(curl, 0.05, INK, 0.09);
      line([[0.02, 11.02], [0.02, 11.4]], 0.09, INK, 0.07);
      // courses of the gilded plates
      for (const y of [11.3, 11.95]) for (const [a, b] of [[0.05, m - 1.9], [m + 1.9, L - 0.05]]) flat(out, 'gold', F, a, b, F0 + y, F0 + y + 0.05, 0.05, PALE);
      for (const u of [0.35, L - 0.35]) fbox(out, 'gold', F, u - 0.2, u + 0.2, F0 + 10.5, F0 + 13.9, 0, 0.08, PALE);
    } else line([[-0.25, 11.7], [0, 11.95], [0.25, 11.7], [0.02, 11.45], [0.02, 11.05]], 0.07, INK);
  }
  // corner parasols, leaning outwards
  if (d === 3)
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      rod(out, 'gold', [x * 3.3, F0 + 15.2, z * 3.3], [x * 3.75, F0 + 17, z * 3.75], 0.06, 0.05, BRONZE);
      turn(out, 'gold', [x * 3.75, z * 3.75], [[F0 + 16.8, 0.32], [F0 + 17.05, 0.24], [F0 + 17.15, 0.06], [F0 + 17.6, 0]], 8, BRONZE);
      turn(out, 'gold', [x * 2.75, z * 2.75], [[F0 + 15.2, 0.4], [F0 + 15.6, 0.34], [F0 + 15.7, 0.22], [F0 + 16.5, 0.16], [F0 + 16.9, 0]], 8, GOLD);
    }
}
const lens2 = (out, F, m, y, r, color) => fan(out, 'paint', Array.from({ length: 10 }, (_, i) => F.P(m + r * Math.cos((i / 10) * TAU), F0 + y + r * Math.sin((i / 10) * TAU), 0.05)), color);
function spireRings(out, d) {
  const n = pick(d, 6, 10, 16, 32);
  if (!d) {
    revolve(out, 'gold', [[2.9, 15.2], [3.1, 17.6], [2.5, 20.7], [1.6, 23.2], [0.95, 25.4], [1, 26.1, BRONZE], [1.2, 27, YELLOW], [1.7, 27.2], [1.6, 28.8], [0.7, 29], [0.2, 32], [0, 33.1]], n, GOLD);
    return;
  }
  const list = d === 1 ? RINGS.filter((_, i) => i % 2 === 0) : RINGS;
  const p = [[2.6, 15.25]];
  list.forEach(([y, r], i) => {
    const gap = ((list[i + 1]?.[0] ?? y + 0.4) - y) * 0.29,
      core = Math.max(0.55, r - (d === 1 ? 0.4 : 0.5));
    p.push([core, y - gap, GAP], [r, y - gap * 0.9, BRONZE], ...(d === 3 ? [[r + 0.03, y + gap * 0.1]] : []), [r * 0.985, y + gap, GOLD], [Math.max(0.55, core - 0.12), y + gap * 1.1, BRONZE]);
  });
  p.push([0.8, 25.4, GAP]);
  revolve(out, 'gold', p, n, GOLD);
  if (d > 1) {
    // the ornament running up the rings on each side, and the gilded plates in front of the lowest ones
    const strip = RINGS.slice(d === 3 ? 2 : 3);
    for (const a of [0, 90, 180, 270]) {
      for (let i = 0; i + 1 < strip.length; i += d === 3 ? 1 : 2) {
        const [y, r] = strip[i],
          [Y, R] = strip[Math.min(strip.length - 1, i + (d === 3 ? 1 : 2))],
          w = 0.24 - 0.01 * i,
          W = 0.24 - 0.01 * (i + 1);
        quad4(out, 'gold', at(a, r + 0.09, y, -w), at(a, r + 0.09, y, w), at(a, R + 0.09, Y, W), at(a, R + 0.09, Y, -W), BRONZE);
      }
    }
  }
  for (const F of faces(rect(-3.16, -3.16, 3.16, 3.16))) {
    const u = F.length / 2,
      shape = (w, y1, y2) => [[u - w, F0 + 15.25], [u - w, F0 + y1], [u, F0 + y2], [u + w, F0 + y1], [u + w, F0 + 15.25]];
    const plate = shape(1.8, 16.45, 18.1);
    pane(out, 'gold', F, plate, 0, d === 3 ? PALE : GOLD);
    if (d < 2) continue;
    reveal(out, 'gold', F, plate, 0, -0.3, BRONZE);
    const inner = shape(1.55, 16.4, 17.8);
    for (let i = 1; i + 1 < plate.length - 1; i++) quad4(out, 'gold', F.P(...plate[i], 0.09), F.P(...inner[i], 0.09), F.P(...inner[i + 1], 0.09), F.P(...plate[i + 1], 0.09), GOLD);
    if (d < 3) continue;
    for (const [v, y, h] of [[-1.05, 15.45, 0.72], [-0.36, 15.45, 0.72], [0.36, 15.45, 0.72], [1.05, 15.45, 0.72], [0, 16.4, 0.95]]) {
      leaf(out, 'gold', F, u + v, F0 + y, h * 0.8, h, 0, 0.06, GOLD, 3, { back: false });
      const q = plan(F.P(u + v, 0, 0.1));
      turn(out, 'gold', q, [[F0 + y, h * 0.3], [F0 + y + h * 0.22, h * 0.26], [F0 + y + h * 0.3, h * 0.13], [F0 + y + h * 0.55, h * 0.14], [F0 + y + h * 0.62, h * 0.07], [F0 + y + h * 0.82, 0]], 6, PALE);
    }
    kalash(out, 'gold', plan(F.P(u, 0, -0.15)), F0 + 18, 0.75, 3, GOLD);
  }
  // neck, cloth, crown, inner bell and the four struts that carry the pinnacle
  mould(out, 'gold', rect(-0.98, -0.98, 0.98, 0.98), rise(d === 3 ? [[-0.2, 25.3], [0.12, 25.45], [0.12, 25.6], [-0.08, 25.7], [-0.08, 25.95], [0.12, 26.02], [0.12, 26.15]] : [[-0.1, 25.3], [0.1, 25.45], [0.1, 26.15]]), BRONZE, { top: true });
  revolve(out, 'paint', [[1.05, 26.05], [1.32, 26.3, YELLOW], [1.2, 27.1, YELLOW]], n, YELLOW);
  revolve(out, 'gold', d === 3 ? [[1.1, 27.02], [1.7, 27.05, GAP], [1.75, 27.2, BRONZE], [1.68, 27.85], [1.74, 27.92, PALE], [1.74, 28.02, PALE], [1.6, 28.08, BRONZE], [1.6, 28.7], [1.66, 28.78, PALE], [1.3, 28.9, BRONZE], [0, 28.95, BRONZE]] : [[1.1, 27.02], [1.75, 27.1, GAP], [1.7, 27.95], [1.6, 28.05, BRONZE], [1.62, 28.8], [0, 28.95, BRONZE]], n, GOLD);
  const s = d === 3 ? 12 : 6;
  revolve(out, 'gold', d === 3 ? [[0.62, 28.9], [0.56, 29.15], [0.42, 29.6], [0.26, 29.95], [0.2, 30.2], [0.3, 30.28], [0.3, 30.38], [0.12, 30.5], [0.17, 30.7], [0, 31.35]] : [[0.6, 28.9], [0.24, 30.1], [0.24, 30.4], [0, 31.3]], s, GOLD);
  for (const a of [0, 90, 180, 270]) rod(out, 'gold', at(a, 0.92, 28.85), at(a, 0.16, 31.9), pick(d, 0, 0.09, 0.08, 0.07), pick(d, 0, 0.07, 0.06, 0.05), BRONZE);
  revolve(out, 'gold', d === 3 ? [[0.08, 31.78], [0.4, 31.86], [0.36, 32], [0.16, 32.12], [0.1, 32.3], [0.17, 32.42], [0.07, 32.55], [0, 33.1]] : [[0.1, 31.75], [0.4, 31.9], [0.12, 32.2], [0, 33.1]], s, GOLD);
  if (d === 3) for (const a of [45, 135, 225, 315]) rod(out, 'dark', at(a, 1.1, 25.9), at(a, 4.1, 15.2), 0.03, 0.03, IRON);
}

// ---- the shikharas ----
function shikharaTower(out, c, d) {
  const H = 3,
    fine = pick(d, 0, 0, 2, 3);
  const base = ratha(c, 3.12, fine);
  if (d < 2) mould(out, 'white', box(c, 3.2, 3.2, 0), rise(d ? [[0.5, -1.4], [0.4, 1], [0, 3.4], [0.1, 6.6], [0.1, 7.2, REDWALL], [-0.2, 7.3]] : [[0.4, -1.4], [0, 6.6], [0, 7.2, REDWALL]]), WHITE, { top: true });
  else {
    mould(out, 'pave', box(c, 3.3, 3.3, 0), rise([[0.45, -0.4], [0.45, 0.45], [0.2, 0.5], [0.2, 0.9], [-0.4, 0.95]]), SLATE);
    const p = d === 3
      ? [[0.2, 0.9], [0.2, 1.4], [0.05, 1.55], [0.05, 2.9], [0.22, 3], [0.22, 3.25], [0.02, 3.4], [0.02, 3.7, SHADE], [0.2, 3.8], [0.2, 4], [0, 4.15], [0, 4.45, SHADE], [0.16, 4.55], [0.16, 4.75], [0, 4.85], [0, 5.4], [0.05, 5.42, PALE], [0.05, 5.75, PALE], [0.24, 5.85], [0.24, 6.1], [0.1, 6.15, REDWALL], [0.1, 6.35, REDWALL], [0.02, 6.4], [0.02, 6.85], [0.2, 6.9, REDWALL], [0.2, 7.12, REDWALL], [0, 7.2]]
      : [[0.2, 0.9], [0.05, 1.5], [0.05, 2.9], [0.22, 3.1], [0, 3.45], [0.2, 3.85], [0, 4.2], [0, 5.4], [0.05, 5.42, PALE], [0.05, 5.8, PALE], [0.2, 5.95], [0.05, 6.4], [0.2, 6.85], [0.2, 7.12, REDWALL], [0, 7.2]];
    skin(out, 'white', p.map(([o, y, col]) => [scaled(base, c, 1 + o / 3.12), F0 + y, col]), WHITE);
    lid(out, 'white', scaled(base, c, 1), F0 + 7.2, WHITE);
    for (const F of faces(box(c, 3.12 * 1.07, 3.12 * 1.07, 0))) {
      const u = F.length / 2;
      fbox(out, 'gold', F, u - 0.72, u + 0.72, F0 + 0.9, F0 + 3, 0, 0.12, WOOD);
      flat(out, 'dark', F, u - 0.45, u + 0.45, F0 + 0.95, F0 + 2.6, 0.18, GAP);
    }
  }
  ribbed(out, 'white', c, H, F0 + 7.1, F0 + 17.4, fine, pick(d, 2, 4, 7, 12), [WHITE, SHADE], { neck: 0.72, power: 2.1 });
  const top = ratha(c, H * 0.72, fine);
  const n = pick(d, 6, 8, 12, 24);
  if (!d) return revolve(out, 'white', [[2.3, 17.4], [2.3, 18.1, YELLOW], [0.8, 19.6, WHITE], [0.75, 19.7, GOLD, 'gold'], [0, 22.3, GOLD, 'gold']], 6, WHITE, c);
  skin(out, 'white', [[scaled(top, c, 1.01), F0 + 17.3], [scaled(top, c, 1.1), F0 + 17.42, YELLOW, 'paint'], [scaled(top, c, 1.08), F0 + 17.95, YELLOW, 'paint'], [scaled(top, c, 1.16), F0 + 18, REDWALL, 'paint'], [scaled(top, c, 1.12), F0 + 18.2, REDWALL, 'paint'], [scaled(top, c, 0.8), F0 + 18.25, WHITE]].filter((_, i) => d > 1 || [1, 2, 5].includes(i)), WHITE);
  if (d < 2) revolve(out, 'white', [[2.3, 18.1], [1.5, 19], [0.7, 19.7], [0.75, 19.8, GOLD, 'gold'], [0.3, 20.6, GOLD, 'gold'], [0, 22.3, GOLD, 'gold']], n, WHITE, c);
  else {
    if (d === 3)
      for (let i = 0; i < 16; i++) {
        // the lobes of the bell
        const q = (e, r, y) => [c[0] + r * Math.sin(rad(i * 22.5 + e)), F0 + y, c[1] + r * Math.cos(rad(i * 22.5 + e))];
        const rows = [[2.3, 18.15], [2.12, 18.5], [1.5, 19.05], [0.85, 19.45], [0.72, 19.72]];
        for (let j = 0; j + 1 < rows.length; j++)
          for (const s of [0, 1]) {
            const [r, y] = rows[j],
              [R, Y] = rows[j + 1],
              g = 0.92;
            const P = (e, v, w) => q(e, v * (e === 0 ? 1.03 : g), w);
            quad4(out, 'white', P(s ? 0 : -11.25, r, y), P(s ? 11.25 : 0, r, y), P(s ? 11.25 : 0, R, Y), P(s ? 0 : -11.25, R, Y), j ? WHITE : SHADE);
          }
      }
    else revolve(out, 'white', [[2.3, 18.15, SHADE], [2.1, 18.5], [1.5, 19.05], [0.8, 19.45], [0.72, 19.72]], n, WHITE, c);
    revolve(out, 'gold', d === 3 ? [[0.7, 19.65], [0.88, 19.72], [0.88, 19.86], [0.5, 19.98], [0.78, 20.15], [0.72, 20.35], [0.32, 20.5], [0.55, 20.68], [0.5, 20.84], [0.2, 20.98], [0.34, 21.14], [0.28, 21.3], [0.1, 21.44], [0.16, 21.65], [0, 22.3]] : [[0.75, 19.68], [0.85, 19.85], [0.45, 20], [0.74, 20.2], [0.3, 20.5], [0.5, 20.75], [0.18, 21], [0.3, 21.2], [0, 22.3]], d === 3 ? 14 : 7, GOLD, c);
    // little shrines on the shaft, and the dark slits between the ribs
    for (const F of faces(box(c, 3.0, 3.0, 0))) {
      const u = F.length / 2;
      fbox(out, 'white', F, u - 0.42, u + 0.42, F0 + 7.4, F0 + 8.7, -0.4, 0.22, WHITE);
      flat(out, 'dark', F, u - 0.17, u + 0.17, F0 + 7.6, F0 + 8.4, 0.28, GAP);
      const q = plan(F.P(u, 0, -0.05));
      turn(out, 'paint', q, [[F0 + 8.65, 0.72], [F0 + 8.8, 0.72], [F0 + 9.7, 0]], 4, REDWALL, { rotation: Math.PI / 4 });
      if (d < 3) continue;
      for (const s of [-0.53, 0.53])
        for (let k = 0; k < 6; k++) {
          const t = (k + 0.6) / 6.6,
            w = 1 - 0.28 * Math.pow(t, 2.1),
            y = F0 + 7.1 + 10.3 * t,
            e = -3 + 3 * 0.92 * w + 0.055;
          flat(out, 'dark', F, u + s * 3 * w - 0.07, u + s * 3 * w + 0.07, y, y + 0.28, e, GAP);
        }
    }
  }
}

// ---- the Harati temple: two gilded roofs ----
function harati(out, d) {
  const c = [-22, -4.5],
    t = 9.2;
  const sq = (h) => box(c, h, h, t);
  if (d) mould(out, 'pave', sq(3.35), rise([[0, -0.4], [0, 0.3], [-0.35, 0.32], [-0.35, 0.6]]), SLATE, { top: true });
  mould(out, d < 2 ? 'gold' : 'paint', sq(2.1), rise([[0, d ? 0.5 : -1.4], [0, 3.9]]), WOOD);
  mould(out, d < 2 ? 'gold' : 'paint', sq(1.45), rise([[0, 5.2], [0, 6.8]]), WOOD);
  const roof = (h, y, r, Y, tier) => {
    const e = sq(h);
    if (d < 2) return skin(out, 'gold', [[sq(h - 0.6), F0 + y - 0.1], [e, F0 + y, BRONZE], [sq(r), F0 + Y]], GOLD);
    skin(out, 'gold', [[sq(h - 1.2), F0 + y + 0.45], [sq(h - 0.04), F0 + y - 0.16, WOOD], [e, F0 + y - 0.14, BRONZE], [e, F0 + y + 0.1, PALE], [sq((h + r) / 2 - 0.1), F0 + y + (Y - y) * 0.42, GOLD], [sq(r), F0 + Y, GOLD]], GOLD);
    if (d < 3) return;
    for (const F of faces(e)) {
      const L = F.length,
        G = (u, k) => {
          const s = [h, (h + r) / 2 - 0.1, r][k],
            y2 = [y + 0.1, y + (Y - y) * 0.42, Y][k];
          return F.P(L / 2 + (u - 0.5) * 2 * s, F0 + y2 + 0.05, s - h);
        };
      // the seams of the gilded sheets
      const m = tier ? 8 : 11;
      for (let i = 0; i <= m; i++) {
        const u = 0.02 + (0.96 * i) / m;
        for (const k of [0, 1]) {
          const a = G(u - 0.007, k),
            b = G(u + 0.007, k),
            q = G(u + 0.007, k + 1),
            p = G(u - 0.007, k + 1);
          quad4(out, 'gold', a, b, q, p, PALE);
        }
      }
      // red cloth under the eave and the carved struts
      flat(out, 'paint', F, 0.12, L - 0.12, F0 + y - 0.5, F0 + y - 0.1, -0.1, CLOTH);
      const b = tier ? 1.45 : 2.1;
      for (const v of [-0.85, -0.3, 0.3, 0.85]) rod(out, 'paint', F.P(L / 2 + v * b, F0 + y - 0.95, b - h + 0.02), F.P(L / 2 + v * b * 1.25, F0 + y + 0.05, b - h + (h - b) * 0.62), 0.07, 0.07, BRONZE);
    }
    for (const [x, z] of e) turn(out, 'gold', [x, z], [[F0 + y + 0.02, 0.12], [F0 + y + 0.4, 0.1], [F0 + y + 0.65, 0]], 4, GOLD);
  };
  roof(3.75, 3.7, 1.55, 5.45, 0);
  roof(2.7, 6.65, 0.3, 8.8, 1);
  if (d) kalash(out, 'gold', c, F0 + 8.7, 1.75, d, GOLD);
  else turn(out, 'gold', c, [[F0 + 8.5, 0.35], [F0 + 10.4, 0]], 4, GOLD);
  if (d < 2) return;
  for (const F of faces(sq(2.1))) {
    const u = F.length / 2;
    fbox(out, 'gold', F, u - 0.95, u + 0.95, F0 + 0.55, F0 + 2.9, 0, 0.1, PALE);
    flat(out, 'dark', F, u - 0.55, u + 0.55, F0 + 0.62, F0 + 2.4, 0.16, GAP);
  }
}

// ---- the red halls and the white chaitya to the south ----
function hall(out, c, w, h, t, eave, ridge, storeys, d) {
  const ring = box(c, w, h, t);
  mould(out, 'paint', ring, rise([[0, d ? -0.4 : -1.4], [0, eave]]), REDWALL);
  const e = offset(ring, 0.75),
    long = w > h,
    top = box(c, long ? w - h + 0.25 : 0.25, long ? 0.25 : h - w + 0.25, t);
  skin(out, 'paint', d ? [[ring, F0 + eave - 0.05], [e, F0 + eave - 0.12, WOOD], [e, F0 + eave + 0.08, ROOF], [top, F0 + ridge, ROOF]] : [[ring, F0 + eave - 0.1], [e, F0 + eave, ROOF], [top, F0 + ridge, ROOF]], ROOF);
  lid(out, 'paint', top, F0 + ridge, ROOF);
  if (!d) return;
  if (d > 1) mould(out, 'pave', ring, rise([[0.12, -0.4], [0.12, 0.35], [0, 0.4]]), SLATE);
  const each = eave / storeys;
  for (const F of faces(ring)) {
    const n = Math.max(1, Math.round(F.length / 2.7));
    for (let s = 0; s < storeys; s++) {
      if (d > 1 && s) fbox(out, 'paint', F, 0, F.length, F0 + each * s - 0.12, F0 + each * s + 0.08, 0, 0.12, BRICK, { bottom: true });
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * F.length) / n,
          y = F0 + each * s + (s ? 0.95 : 1.15);
        if (d < 3) {
          flat(out, 'dark', F, u - 0.5, u + 0.5, y, y + 1.05, 0.07, WOOD);
          continue;
        }
        fbox(out, 'paint', F, u - 0.55, u + 0.55, y - 0.08, y + 1.13, 0, 0.09, WOOD);
        flat(out, 'dark', F, u - 0.42, u + 0.42, y + 0.05, y + 1, 0.14, GAP);
        for (const k of [-0.21, 0, 0.21]) flat(out, 'paint', F, u + k - 0.035, u + k + 0.035, y + 0.05, y + 1, 0.19, BRONZE);
        for (const k of [0.3, 0.55, 0.8]) flat(out, 'paint', F, u - 0.42, u + 0.42, y + k - 0.035, y + k + 0.035, 0.24, BRONZE);
      }
    }
    if (d === 3) {
      fbox(out, 'paint', F, 0, F.length, F0 + eave - 0.5, F0 + eave - 0.12, 0, 0.1, BRICK, { bottom: true });
      // seams of the metal roof
      const G = faces(e).find((q) => q.along[0] * F.along[0] + q.along[1] * F.along[1] > 0.99);
      if (G) {
        const m = Math.round(G.length / 0.9),
          run = Math.min(w, h) + 0.5,
          lean = Math.abs(G.length - 2 * (h + 0.75)) < 0.01 && long;
        for (let i = 1; i < m; i++) {
          const u = (i * G.length) / m,
            edge = Math.min(u, G.length - u),
            k = Math.min(1, edge / run);
          if (lean && edge > run) continue;
          rod(out, 'paint', G.P(u, F0 + eave + 0.12, -0.05), G.P(u, F0 + eave + 0.12 + (ridge - eave - 0.1) * k, -run * k), 0.04, 0.03, SLATE);
        }
      }
    }
  }
}
function whiteChaitya(out, d) {
  const c = [-8, 22.6],
    t = 13;
  if (d < 2) {
    mould(out, 'white', box(c, 2.25, 2.25, t), rise([[0, d ? -0.4 : -1.4], [0, 1.4], [-1.1, 5.3]]), WHITE, { top: true });
    turn(out, 'white', c, [[F0 + 5.2, 0.8], [F0 + 6.1, 0.65], [F0 + 6.3, 0.3], [F0 + 8.4, 0]], 5, WHITE);
    return;
  }
  const p = [[0.25, -0.4], [0.25, 0.45], [0, 0.55]];
  for (let i = 0; i < 4; i++) {
    const y = 0.55 + i * 1.18,
      o = -0.36 * i;
    p.push([o, y + 0.78], ...(d === 3 ? [[o + 0.18, y + 0.84], [o + 0.18, y + 0.96]] : [[o + 0.15, y + 0.9]]), [o - 0.3, y + 1.14], [o - 0.36, y + 1.18]);
  }
  mould(out, 'white', box(c, 2.25, 2.25, t), rise(p), WHITE, { top: true });
  for (let i = 0; i < 4; i++)
    for (const F of faces(box(c, 2.25 - 0.36 * i, 2.25 - 0.36 * i, t)))
      for (let k = 0, n = 3 - Math.floor(i / 2); k < n; k++) {
        const u = ((k + 0.5) * F.length) / n,
          y = F0 + 0.55 + i * 1.18;
        const o = arch({ u, half: 0.19, low: y + 0.14, spring: y + 0.42, rise: 0.25 }, d === 3 ? 3 : 1);
        pane(out, 'dark', F, o, 0.06, GAP);
        if (d === 3) archivolt(out, 'white', F, { u, half: 0.19, low: y + 0.14, spring: y + 0.42, rise: 0.25 }, 0.09, 3, 0.1, WHITE);
      }
  revolve(out, 'white', [[0.95, 5.2], [0.95, 5.4], [0.82, 5.5], [0.86, 5.9], [0.6, 6.25], [0.32, 6.35]], d === 3 ? 16 : 8, WHITE, c);
  mould(out, 'white', box(c, 0.36, 0.36, t), rise([[0, 6.25], [0, 6.65], [0.1, 6.7], [0.1, 6.8]]), WHITE, { top: true });
  revolve(out, 'gold', d === 3 ? [[0.34, 6.75], [0.3, 7], [0.22, 7.4], [0.12, 7.8], [0.24, 7.86], [0.2, 7.98], [0.06, 8.1], [0, 8.6]] : [[0.32, 6.75], [0.14, 7.8], [0.22, 7.9], [0, 8.6]], d === 3 ? 10 : 6, GOLD, c);
}
/** A votive chaitya of dark stone: stepped square foot, bell and thirteen-ringed point. */
function votive(out, [x, z, h], d) {
  const w = h * 0.31,
    sq = box([x, z], w, w, 0);
  if (d === 1) return mould(out, 'pave', sq, rise([[0, -0.3], [0, h * 0.3], [-w * 0.55, h * 0.6], [-w * 0.98, h]]), SLATE);
  mould(out, 'pave', sq, rise(d === 3 ? [[0, -0.3], [0, h * 0.13], [-w * 0.22, h * 0.15], [-w * 0.22, h * 0.36], [-w * 0.05, h * 0.39], [-w * 0.05, h * 0.43], [-w * 0.42, h * 0.5]] : [[0, -0.3], [0, h * 0.14], [-w * 0.22, h * 0.16], [-w * 0.22, h * 0.4], [-w * 0.45, h * 0.5]]), SLATE, { top: true });
  revolve(out, 'pave', d === 3 ? [[w * 0.56, h * 0.48], [w * 0.5, h * 0.53], [w * 0.46, h * 0.66], [w * 0.3, h * 0.71], [w * 0.17, h * 0.73], [w * 0.2, h * 0.78], [w * 0.14, h * 0.9], [w * 0.16, h * 0.92], [0, h]] : [[w * 0.55, h * 0.48], [w * 0.46, h * 0.66], [w * 0.2, h * 0.73], [0, h]], d === 3 ? 10 : 5, SLATE, [x, z]);
}
const VOTIVES = [[-23.5, -16.5, 2.9], [-20.2, -17.2, 2.2], [-17.2, -16, 3], [-13.8, -17, 2.4], [-10.8, -16.4, 2.8], [-7.4, -17.4, 2], [-24, -12.4, 2.2], [-20.4, -13, 2.7], [-3.4, -17.6, 2.5], [2.2, -17.3, 2], [-23.8, 3.4, 2.4], [-21, 6.4, 2.8], [-20.4, 10.6, 2.1], [-17.6, 14, 2.6], [-14.2, 17.4, 2.2], [-18.6, 17, 2.4], [18.1, 4.8, 1.9], [18.1, 8.2, 2.2]];

// ---- the vajra at the head of the stairs ----
function vajra(out, d) {
  const c = [16.9, -0.6];
  revolve(out, 'pave', d === 3 ? [[1.55, -0.3], [1.55, 0.2], [1.35, 0.3], [1.35, 0.75], [1.5, 0.85], [1.5, 1], [1.38, 1.05]] : [[1.5, -0.3], [1.45, 1.05]], d === 3 ? 24 : 12, SLATE, c);
  revolve(out, 'gold', [[1.4, 1], [1.4, 1.14], [0, 1.18]], d === 3 ? 24 : 12, BRONZE, c);
  const y = F0 + 1.72,
    n = d === 3 ? 10 : 6;
  // turned round a level axis along Z
  const body = [[0, 0.26], [0.12, 0.3], [0.24, 0.24], [0.34, 0.2], [0.42, 0.34], [0.58, 0.38], [0.72, 0.26], [0.8, 0.16], [1.5, 0.1], [1.72, 0]];
  const P = (s, u, r, a) => [c[0] + r * Math.cos(a) * s, y + r * Math.sin(a), c[1] + s * u];
  for (const s of [-1, 1]) {
    const rows = d === 3 ? body : body.filter((_, i) => i % 3 === 0);
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 1) / n) * TAU,
          [u, r] = rows[j],
          [U, R] = rows[j + 1];
        if (R < 1e-3) tri(out, 'gold', P(s, u, r, a), P(s, u, r, b), P(s, U, 0, a), GOLD);
        else quad4(out, 'gold', P(s, u, r, a), P(s, u, r, b), P(s, U, R, b), P(s, U, R, a), GOLD);
      }
    for (const a of [0.25, 0.75, 1.25, 1.75].map((v) => v * Math.PI)) {
      const arm = d === 3 ? [[0.66, 0.2], [0.78, 0.46], [1.02, 0.58], [1.28, 0.5], [1.48, 0.3], [1.6, 0.12]] : [[0.66, 0.2], [0.95, 0.56], [1.35, 0.46], [1.6, 0.12]];
      for (let i = 0; i + 1 < arm.length; i++) rod(out, 'gold', P(s, ...arm[i], a), P(s, ...arm[i + 1], a), 0.075, 0.07, GOLD);
    }
  }
}

// ---- the hilltop: paving, parapet, stairs ----
const COURT = [[-26.5, -19.5], [9, -18.6], [11.5, -17.2], [19.6, -17.4], [19.6, 22.8], [10.4, 25.6], [7, 27.2], [-3, 28.4], [-7, 26.6], [-12, 22.5], [-17.5, 20.5], [-22, 12.5], [-26.5, 6]];
const STAIR = [19.6, -4.9],
  ANGLE = 10.9,
  // Leave the southern kerb clear of the small building beside the upper flight.
  HALF = 1.35,
  RUN = 24.2,
  FALL = 13.7;
const DOWN = [Math.cos(rad(ANGLE)), -Math.sin(rad(ANGLE))];
const SF = () => facade([STAIR[0] - DOWN[1] * HALF, STAIR[1] + DOWN[0] * HALF], [DOWN[1], -DOWN[0]]);
function zigzag(out, a, b, y0, y1, d) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const F = wallFace(a, b);
  if (d < 2) {
    fbox(out, 'paint', F, 0, l, y0, y1 + 0.3, -0.32, 0.08, BRICK);
    return;
  }
  fbox(out, 'paint', F, 0, l, y0, y1 - 0.14, -0.32, 0.08, BRICK);
  fbox(out, 'white', F, -0.04, l + 0.04, y1 - 0.14, y1, -0.38, 0.14, WHITE, { bottom: true });
  const n = Math.max(1, Math.round(l / (d === 3 ? 0.95 : 1.9))),
    w = l / n;
  for (let i = 0; i < n; i++) {
    const [p, q, m] = [i * w + 0.03, (i + 1) * w - 0.03, (i + 0.5) * w],
      h = y1 + 0.48;
    tri(out, 'white', F.P(p, y1, 0.03), F.P(q, y1, 0.03), F.P(m, h, 0.03), WHITE);
    tri(out, 'white', F.P(q, y1, -0.27), F.P(p, y1, -0.27), F.P(m, h, -0.27), WHITE);
    quad4(out, 'white', F.P(p, y1, -0.27), F.P(p, y1, 0.03), F.P(m, h, 0.03), F.P(m, h, -0.27), WHITE);
    quad4(out, 'white', F.P(q, y1, 0.03), F.P(q, y1, -0.27), F.P(m, h, -0.27), F.P(m, h, 0.03), WHITE);
  }
}
function court(out, d) {
  mould(out, 'pave', COURT, [[0, -1.2], [0, F0]], FLOOR, { top: true });
  if (d > 1) {
    // the way round the stupa
    const n = d === 3 ? 72 : 36;
    revolve(out, 'pave', [[13.3, 0.05], [15.9, 0.05], [15.9, -0.05]].reverse(), n, RING);
  }
  if (d) {
    const gap = HALF + 0.75;
    for (const [a, b] of [[[7, 27.2], [10.4, 25.6]], [[10.4, 25.6], [19.6, 22.8]], [[19.6, 22.8], [19.6, STAIR[1] + gap + 0.5]], [[19.6, STAIR[1] - gap], [19.6, -17.4]]]) zigzag(out, a, b, -1.2, F0 + 0.95, d);
  }
  const F = SF(),
    // Keep each riser shallower than the clearance to the graded slope.
    n = pick(d, 3, 44, 44, 66),
    w = HALF * 2;
  const Y = (k) => F0 - (FALL * k) / n,
    D = (k) => (RUN * k) / n;
  if (!d) {
    quad4(out, 'pave', F.P(0, F0 - FALL, RUN), F.P(w, F0 - FALL, RUN), F.P(w, F0, 0), F.P(0, F0, 0), STEP);
    for (const s of [0, 1]) quad4(out, 'pave', ...[F.P(s * w, F0 - FALL - 1.5, RUN), F.P(s * w, -1.5, 0), F.P(s * w, F0, 0), F.P(s * w, F0 - FALL, RUN)].slice(0)[s ? 'slice' : 'reverse'](), STEP);
    return;
  }
  for (let k = 0; k < n; k++) {
    quad4(out, 'pave', F.P(0, Y(k + 1), D(k + 1)), F.P(w, Y(k + 1), D(k + 1)), F.P(w, Y(k + 1), D(k)), F.P(0, Y(k + 1), D(k)), STEP);
    flat(out, 'pave', F, 0, w, Y(k + 1), Y(k), D(k), RING);
  }
  flat(out, 'pave', F, 0, w, F0 - FALL - 1.2, F0 - FALL, RUN, RING);
  // sloping kerbs
  for (const [a, b] of [[-0.4, 0.02], [w - 0.02, w + 0.4]]) {
    const p = (u, y, e) => F.P(u, F0 - (FALL * e) / RUN + y, e),
      hi = 0.32,
      lo = -2.25;
    quad4(out, 'pave', p(a, hi, RUN + 0.2), p(b, hi, RUN + 0.2), p(b, hi, 0), p(a, hi, 0), FLOOR);
    quad4(out, 'pave', p(a, lo, 0), p(a, lo, RUN + 0.2), p(a, hi, RUN + 0.2), p(a, hi, 0), STEP);
    quad4(out, 'pave', p(b, lo, RUN + 0.2), p(b, lo, 0), p(b, hi, 0), p(b, hi, RUN + 0.2), STEP);
    quad4(out, 'pave', p(a, lo, RUN + 0.2), p(b, lo, RUN + 0.2), p(b, hi, RUN + 0.2), p(a, hi, RUN + 0.2), STEP);
  }
  // red walls with white zigzags beside the last steps
  for (const [a, b] of [[-1.5, -0.4], [w + 0.4, w + 1.5]]) {
    fbox(out, 'paint', F, a, b, -4.4, F0 + 1.1, -0.6, 4.6, BRICK);
    if (d < 2) continue;
    fbox(out, 'white', F, a - 0.06, b + 0.06, F0 + 1.1, F0 + 1.26, -0.66, 4.66, WHITE, { bottom: true });
    const [p, q] = [F.P(a, 0, 4.6), F.P(b, 0, 4.6)];
    zigzagTop(out, F, a, b, F0 + 1.26, d, p, q);
  }
  if (d < 3) return;
  const rail = (u, h, r) => {
    const p = (e, y) => F.P(u, F0 - (FALL * e) / RUN + y, e);
    rod(out, 'dark', p(0.3, h), p(RUN, h), r, r, STEEL);
    rod(out, 'dark', p(0.3, h * 0.55), p(RUN, h * 0.55), r * 0.7, r * 0.7, STEEL);
    for (let e = 0.3; e <= RUN; e += 2.39) rod(out, 'dark', p(e, -0.3), p(e, h), r, r, STEEL);
  };
  rail(w / 2 - 0.22, 0.95, 0.045);
  rail(w / 2 + 0.22, 0.95, 0.045);
  for (const u of [-0.2, w + 0.2]) rail(u, 1.15, 0.045);
}
/** Zigzag merlons along the two faces of a stair wall. */
function zigzagTop(out, F, a, b, y, d) {
  const n = d === 3 ? 5 : 3,
    w = 5.2 / n;
  for (let i = 0; i < n; i++) {
    const [p, q, m] = [-0.6 + i * w + 0.03, -0.6 + (i + 1) * w - 0.03, -0.6 + (i + 0.5) * w],
      h = y + 0.5;
    tri(out, 'white', F.P(b, y, q), F.P(b, y, p), F.P(b, h, m), WHITE);
    tri(out, 'white', F.P(a, y, p), F.P(a, y, q), F.P(a, h, m), WHITE);
    quad4(out, 'white', F.P(a, y, q), F.P(b, y, q), F.P(b, h, m), F.P(a, h, m), WHITE);
    quad4(out, 'white', F.P(b, y, p), F.P(a, y, p), F.P(a, h, m), F.P(b, h, m), WHITE);
  }
}

// ---- lines of prayer flags from the crown ----
const LINES = [[13.4, -11.6, 14.5], [14.6, 12.6, 14.5], [0.9, 24.4, 8.2], [-8, 22.4, 6.6], [-21.4, -4.6, 8.6], [-6.4, -18.4, 4.6], [6.8, -18, 4.6], [-25.6, 4.2, 4.6]];
function flags(out, d) {
  const colors = [BLUE, WHITE, CLOTH, GREEN, YELLOW];
  LINES.forEach(([x, z, y], l) => {
    if (y === 4.6 && d > 1) turn(out, 'dark', [x, z], [[F0 - 0.05, 0.07], [F0 + 4.75, 0.05]], 5, IRON);
    const r = Math.hypot(x, z),
      a = [(x / r) * 1.1, 26, (z / r) * 1.1],
      len = Math.hypot(x - a[0], 26 - y, z - a[2]);
    const P = (t, down = 0) => [a[0] + (x - a[0]) * t, F0 + 26 + (y - 26) * t - 1.5 * 4 * t * (1 - t) * 0.6 - down, a[2] + (z - a[2]) * t];
    const n = Math.round(len / pick(d, 0, 4, 1.35, 0.52));
    const s = d === 3 ? 6 : 0;
    for (let i = 0; i < s; i++) rod(out, 'dark', P(i / s), P((i + 1) / s), 0.014, 0.014, IRON);
    const side = [-z / r, x / r];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.12) / n,
        T = (i + 0.88) / n,
        h = pick(d, 0, 0.3, 0.34, 0.36),
        e = d === 3 ? 0.07 * Math.sin(i * 2.4 + l) : 0;
      const [p, q, b, c] = [P(t), P(T), P(T, h), P(t, h)];
      b[0] += side[0] * e;
      b[2] += side[1] * e;
      c[0] += side[0] * e;
      c[2] += side[1] * e;
      quad4(out, 'paint', c, b, q, p, colors[(i + l) % 5]);
    }
  });
}
const TARAS = [45, 135, 225, 315];
function build(out, d) {
  court(out, d);
  dome(out, d);
  cube(out, d);
  spireRings(out, d);
  for (const a of [0, 90, 180, 270]) shrine(out, a, true, d);
  if (d) {
    shrine(out, 76, d === 3, d);
    for (const a of TARAS) shrine(out, a, false, d);
    flags(out, d);
    for (const v of VOTIVES) votive(out, v, d);
  }
  if (d > 1) vajra(out, d);
  shikharaTower(out, [14.64, -12.7], d);
  shikharaTower(out, [16.06 - 0.3, 14.1], d);
  harati(out, d);
  hall(out, [0.9, 24.5], 4.3, 2.6, 13.6, 6.6, 8.3, 2, d);
  if (d) hall(out, [12.9, 21.8], 3.4, 1.9, 14.6, 3.7, 5.4, 1, d);
  whiteChaitya(out, d);
}
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['white', 'gold', 'paint', 'dark', 'pave'];
export { raw };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
