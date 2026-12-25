/**
 * The tomb of the Mughal emperor Akbar at Sikandra near Agra, finished in 1613: a cloister of red sandstone 103 m square
 * with a tall marble-inlaid porch in the middle of each side, three storeys of open galleries with rows of domed kiosks,
 * and a court of white marble open to the sky on top. With it stands its South Gate, whose four white minarets on the
 * roof came before those of the Taj Mahal.
 *
 * Plan and storeys after the measured drawings in E. W. Smith's survey (1909) and Fergusson's heights, checked against
 * photographs. X runs along the south front, Z south towards the gate; the origin is the middle of the tomb. Y = 0 is
 * the levelled garden of the tomb; the gate stands on its own ground 5.5 m higher in the World.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, pointedArch, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  red: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.92 },
  marble: { slot: 'roof', graph: 'stone_marble', roughness: 0.6 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.4, metalness: 0.6 },
  pave: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
};
const RED = rgb('b2634b'),
  LINE = rgb('994f3c'),
  SAND = rgb('935546'),
  DEEP = rgb('7a4337'),
  CREAM = rgb('cba878'),
  DADO = rgb('d3cec3'),
  WHITE = rgb('e8e1d4'),
  SHADE = rgb('cfc6b8'),
  STAIN = rgb('a89f92'),
  PINK = rgb('c79a8b'),
  GATE = rgb('b9705a'),
  ROSE = rgb('bd8875'),
  BUFF = rgb('b79f72'),
  SLATE = rgb('5e5648'),
  TILE = rgb('93854f'),
  DARK = rgb('2c1d18'),
  JALI = rgb('9f958a'),
  GOLD = rgb('b8893c'),
  FLAGS = rgb('9b6a58');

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

/** A regular polygon round [x, z]. */
const ngon = ([x, z], r, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = turn - (i / n) * TAU;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });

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

/** A flat cap over a star-shaped ring, as triangles round its middle: safe where a stepped outline has corners in line. */
function star(out, slot, ring, [x, z], y, color, up = true) {
  const r = outwardRing(ring);
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length];
    if (up) tri(out, slot, [x, y, z], [p[0], y, p[1]], [q[0], y, q[1]], color);
    else tri(out, slot, [x, y, z], [q[0], y, q[1]], [p[0], y, p[1]], color);
  });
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

/** Profile rows of a bulbous dome from its neck to its point: radius r at the widest, height h over y. */
const onion = (y, r, h, n, { foot = 0.86, belly = 0.34 } = {}) => {
  const rows = [[y, r * foot]];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const q = t < belly ? foot + (1 - foot) * Math.sin(((t / belly) * Math.PI) / 2) : Math.pow(Math.cos(((t - belly) / (1 - belly)) * (Math.PI / 2)), 0.72);
    rows.push([y + h * t, r * q]);
  }
  rows.push([y + h, r * 0.06]);
  return rows;
};

/** The sides of a niche that narrows inwards: the arch outline `hole` at dA joined to a smaller one `back` at dB. */
function splay(out, slot, F, hole, back, dA, dB, color) {
  for (let i = 0; i + 1 < hole.length; i++)
    quad4(out, slot, F.P(...hole[i], dA), F.P(...back[i], dB), F.P(...back[i + 1], dB), F.P(...hole[i + 1], dA), color);
}

/** A low stone railing round a ring at height y: `h` tall, posts every `step` metres at the finest level. */
function lattice(out, slot, ring, y, h, detail, [panel, post], { step = 2.2, thick = 0.16, skip = () => false } = {}) {
  if (!detail) return;
  for (const F of faces(ring)) {
    if (skip(F)) continue;
    fbox(out, slot, F, 0, F.length, y, y + h * (detail === 3 ? 0.9 : 1), -thick, 0, panel);
    if (detail < 3) continue;
    const m = Math.max(1, Math.round(F.length / step));
    for (let i = 0; i < m; i++) fbox(out, slot, F, (i * F.length) / m - thick * 0.75, (i * F.length) / m + thick * 0.75, y, y + h * 1.15, -thick * 1.4, thick * 0.5, post);
  }
}

const box = (out, slot, x0, y0, z0, x1, y1, z1, color, bottom = false) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
const octagon = (at, apothem) => ngon(at, apothem / Math.cos(Math.PI / 8), 8, Math.PI / 8);
const RUDDY = { slot: 'red', roof: 'marble', post: SAND, eave: DEEP, neck: SAND, dome: WHITE, tip: GOLD, dark: DARK, darkSlot: 'dark' };
const PALE = { slot: 'marble', roof: 'marble', post: WHITE, eave: SHADE, neck: WHITE, dome: WHITE, tip: GOLD, dark: STAIN, darkSlot: 'dark' };
const B = 0.35, // the paved platform
  D1 = 9.14, // floors of the galleries
  D2 = 13.64,
  D3 = 18.26,
  D4 = 22.7,
  H = 51.6; // half the cloister

/** A panel of inlaid stone: a white border round a field with a regular pattern. */
function inlay(out, F, u0, u1, y0, y1, at, d, buff = false) {
  if (d < 3) return flat(out, 'dark', F, u0, u1, y0, y1, at + 0.06, buff ? BUFF : PINK);
  flat(out, 'marble', F, u0, u1, y0, y1, at + 0.05, WHITE);
  flat(out, 'dark', F, u0 + 0.12, u1 - 0.12, y0 + 0.12, y1 - 0.12, at + 0.1, buff ? BUFF : RED);
  const w = u1 - u0 - 0.3,
    h = y1 - y0 - 0.3,
    m = Math.max(1, Math.round(w / 0.74)),
    n = Math.max(1, Math.round(h / 0.74));
  for (let i = 0; i < m; i++)
    for (let j = 0; j < n; j++) {
      const u = u0 + 0.15 + ((i + 0.5) * w) / m,
        y = y0 + 0.15 + ((j + 0.5) * h) / n,
        a = (w / m) * 0.46,
        b = (h / n) * 0.46;
      fan(out, 'dark', [F.P(u - a, y, at + 0.15), F.P(u, y - b, at + 0.15), F.P(u + a, y, at + 0.15), F.P(u, y + b, at + 0.15)], buff ? SLATE : WHITE);
    }
}
/** The two corners beside an arched head, u0..u1 up to y1, in one colour. */
function spandrel(out, slot, F, [u0, u1], [y0, y1], a, steps, d, color) {
  pierced(out, slot, F, [u0, u1], [y0, y1], [arch({ ...a, low: y0 }, steps)], d, color);
}
/** Merlons along a wall top. */
function merlons(out, F, u0, u1, y, h, n, d, color, back = 0.35) {
  const w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w;
    if (d === 3) {
      leaf(out, 'red', F, u, y, w * 0.8, h, -back, 0, color, 2);
      continue;
    }
    const p = (q) => [F.P(u - w * 0.45, y, q), F.P(u + w * 0.45, y, q), F.P(u, y + h, q)],
      a = p(0),
      b = p(-back);
    tri(out, 'red', ...a, color);
    tri(out, 'red', b[1], b[0], b[2], color);
    quad4(out, 'red', a[1], b[1], b[2], a[2], color);
    quad4(out, 'red', b[0], a[0], a[2], b[2], color);
  }
}

/** A chhatri on n sides, apothem r: posts, bracketed lintels, a sloping eave, a neck and a dome with its finial. */
function pavilion(out, at, y, { n = 4, r, h, reach, neck, R, H: tall, tip, post, belly = 0.1 }, d, look) {
  const { slot, roof, post: stone, eave, neck: band, dome, tip: metal, dark } = look,
    top = y + h,
    base = top + 0.28 + neck,
    rot = Math.PI / n,
    sq = (a) => ngon(at, a / Math.cos(rot), n, rot);
  if (d < 2) {
    mould(out, 'dark', sq(r * 0.85), [[0, y - 0.05], [0, top]], dark);
    turn(out, roof, at, [[top, (r + reach) / Math.cos(rot)], [base, r * 1.25], [base + tall * 0.6, R * 1.05], [base + tall + tip * 0.7, 0]], n === 4 ? 4 : 6, dome, { rotation: rot });
    return;
  }
  for (const [px, pz] of sq(r - post)) turn(out, slot, [px, pz], d === 3 ? [[y - 0.05, post * 1.9], [y + 0.6, post * 1.35], [y + h * 0.72, post * 1.2]] : [[y - 0.05, post * 1.5], [y + h * 0.72, post * 1.5]], d === 3 ? 4 : 3, stone, { rotation: rot });
  // the lintels with their brackets, outside and in
  for (const F of faces(sq(r))) {
    const L = F.length;
    const cut = d === 3 ? [[0, y + h * 0.66], [L * 0.28, y + h * 0.86], [L * 0.72, y + h * 0.86], [L, y + h * 0.66]] : [[0, y + h * 0.72], [L, y + h * 0.72]];
    for (let i = 0; i + 1 < cut.length; i++) {
      const [a, p] = cut[i],
        [b, q] = cut[i + 1];
      quad4(out, slot, F.P(a, p, 0), F.P(b, q, 0), F.P(b, top, 0), F.P(a, top, 0), stone);
      if (d === 3) quad4(out, slot, F.P(b, q, -0.25), F.P(a, p, -0.25), F.P(a, top, -0.25), F.P(b, top, -0.25), stone);
      if (d === 3) quad4(out, slot, F.P(a, p, -0.25), F.P(b, q, -0.25), F.P(b, q, 0), F.P(a, p, 0), stone);
    }
  }
  // the ceiling, seen from below
  fan(out, 'dark', outwardRing(sq(r)).map(([a, b]) => [a, d === 3 ? top - 0.03 : y + h * 0.72, b]).reverse(), dark);
  mould(out, slot, sq(r), d === 3 ? [[-0.02, top - 0.05], [reach, top - 0.14], [reach, top + 0.04], [0.02, top + 0.3], [0.02, base - 0.1, band], [0.1, base - 0.08, band], [0.1, base, band]] : [[-0.02, top - 0.05], [reach, top - 0.05], [0.04, top + 0.3], [0.04, base, band]], eave, { top: true });
  const m = d === 3 ? (n === 8 ? 16 : 12) : 6;
  turn(out, roof, at, onion(base, R, tall, d === 3 ? 4 : 2, { foot: 0.97, belly }), m, dome);
  if (d === 3) {
    turn(out, roof, at, [[base + tall * 0.9, R * 0.42], [base + tall * 1.04, R * 0.3], [base + tall * 1.15, 0]], 6, look.cap ?? dome);
    const t = base + tall;
    turn(out, 'metal', at, [[t, 0.07], [t + tip * 0.3, 0.17], [t + tip * 0.42, 0.05], [t + tip * 0.54, 0.12], [t + tip, 0]], 5, metal);
  } else turn(out, 'metal', at, [[base + tall * 0.9, 0.16], [base + tall + tip, 0]], 3, metal);
}

/** A stone bracket under an eave: from y on the wall out to `reach` at the top. */
function wedge(out, F, u, y, top, reach) {
  const p = [-0.13, 0.13].map((o) => [F.P(u + o, y, 0), F.P(u + o, top, reach), F.P(u + o, top, 0)]);
  tri(out, 'red', ...p[0], SAND);
  tri(out, 'red', p[1][0], p[1][2], p[1][1], SAND);
  quad4(out, 'red', p[0][0], p[1][0], p[1][1], p[0][1], SAND);
}
/** One side of the ground storey: ten open arches under an eave on brackets, with a railing over it. */
function cloister(out, F, d) {
  const c = H;
  if (d < 2) {
    flat(out, 'red', F, 0, 2 * H, 0, D1, 0, RED);
    fbox(out, 'red', F, 0, 2 * H, D1 - 0.5, D1 + 0.8, -0.3, 0.7, LINE, { bottom: true });
  }
  for (const k of [-1, 1]) {
    const at = [11.5, 19.45, 27.4, 35.35, 43.3].map((o) => ({ u: c + k * o, half: 2.9, low: B + 0.15, spring: 3.7, rise: 2.8, o }));
    if (k < 0) at.reverse();
    if (d < 2) {
      if (d) for (const a of at) pane(out, 'dark', F, arch(a, 1), 0.12, DARK);
      continue;
    }
    const [a, b] = k < 0 ? [2, c - 7.8] : [c + 7.8, 2 * H - 2];
    const holes = at.map((x) => arch(x, d === 3 ? 3 : 2));
    pierced(out, 'red', F, [a, b], [0, D1 - 0.55], holes, 0, RED);
    holes.forEach((h, i) => {
      const x = at[i],
        south = F.normal[1] > 0.5,
        screened = south && (x.o < 12 || (k < 0 && x.o < 20));
      const deep = screened ? -1.6 : -2.6;
      reveal(out, 'dark', F, h, 0, deep, CREAM);
      pane(out, 'dark', F, h, deep, screened ? JALI : DARK);
      // white dado on the jambs
      for (const s of [-1, 1]) {
        const u = x.u + s * (x.half - 0.06);
        const p = [F.P(u, B, deep), F.P(u, B, 0), F.P(u, 2.7, 0), F.P(u, 2.7, deep)];
        quad4(out, 'dark', ...(s < 0 ? p : p.reverse()), DADO);
      }
      if (screened) {
        for (const o of [-1.45, 0, 1.45]) fbox(out, 'marble', F, x.u + o - 0.11, x.u + o + 0.11, B, 5.6, deep, deep + 0.12, WHITE);
        for (const y of [2.6, 4.1]) fbox(out, 'marble', F, x.u - 2.85, x.u + 2.85, y, y + 0.2, deep, deep + 0.12, WHITE);
        flat(out, 'dark', F, x.u - 0.6, x.u + 0.6, B, 2.4, deep + 0.2, DARK);
      } else if (d === 3) {
        // the vaulted bays behind, seen as paler arches in the dark
        const back = arch({ ...x, half: 1.7, spring: 3, rise: 1.5 }, 2);
        pane(out, 'dark', F, back, deep + 0.08, rgb('4a352a'));
      }
      if (d === 3) {
        for (const s of [-1, 1]) flat(out, 'red', F, x.u + s * 3.5 - 0.07, x.u + s * 3.5 + 0.07, B, 7.1, 0.06, LINE);
        flat(out, 'red', F, x.u - 3.57, x.u + 3.57, 7.1, 7.24, 0.06, LINE);
      }
    });
    // eave and railing
    fbox(out, 'red', F, a, b, 0, B + 0.35, 0, 0.45, LINE);
    fbox(out, 'red', F, a - 1, b + 1, D1 - 0.55, D1 - 0.3, -0.3, 1.05, DEEP, { bottom: true });
    fbox(out, 'red', F, a - 1, b + 1, D1 - 0.3, D1, -0.3, 1.15, SAND, { bottom: true });
    fbox(out, 'red', F, a - 1, b + 1, D1, D1 + 0.75, 0.85, 1, SAND);
    if (d === 3) {
      const n = 17;
      for (let i = 0; i < n; i++) {
        const u = a + ((i + 0.5) * (b - a)) / n;
        wedge(out, F, u, D1 - 1.25, D1 - 0.55, 0.85);
      }
      for (let i = 0; i <= 10; i++) {
        const u = a - 0.8 + (i * (b - a + 1.6)) / 10;
        if (i % 2 === 0) fbox(out, 'red', F, u - 0.12, u + 0.12, D1, D1 + 0.95, 0.8, 1.08, DEEP);
        if (i < 10) flat(out, 'dark', F, u + 0.3, u + (b - a + 1.6) / 10 - 0.3, D1 + 0.18, D1 + 0.6, 1.07, DARK);
      }
    }
  }
}

/** An octagonal tower on a corner of the cloister with its open red pavilion. */
function tower8(out, at, d) {
  const o = octagon(at, 3.45);
  mould(out, 'red', o, d === 3 ? [[0.35, -1], [0.35, 0.55], [0, 0.7], [0, D1 - 1.1], [0.35, D1 - 0.8, SAND], [1, D1 - 0.35, DEEP], [1, D1, SAND]] : [[0.1, -1], [0, D1 - 1], [1, D1 - 0.35, DEEP], [1, D1, SAND]], RED, { top: true, topColor: FLAGS });
  if (d > 1) lattice(out, 'red', octagon(at, 4.3), D1, 0.75, d, [SAND, DEEP], { step: 1.8, thick: 0.15 });
  pavilion(out, at, D1, { n: 8, r: 2.55, h: 4.1, reach: 1.05, neck: 0.55, R: 2.85, H: 2.45, tip: 1.6, post: 0.2, belly: 0.12 }, d, { ...RUDDY, roof: 'red', dome: rgb('a55340') });
}

/** The great porch of a side: an arched niche framed with inlaid panels, corner shafts and a marble pavilion on its roof. */
function porch(out, F, d) {
  const c = H,
    w = 7.85,
    f = 1.5, // it stands proud of the cloister
    back = -5.2,
    top = 16.75;
  const side = (u, s, y0, y1, a, b, color) => {
    const p = [F.P(u, y0, a), F.P(u, y0, b), F.P(u, y1, b), F.P(u, y1, a)];
    quad4(out, 'red', ...(s > 0 ? p.reverse() : p), color);
  };
  const great = { u: c, half: 4.6, low: B + 0.15, spring: 9.6, rise: 4.3 };
  for (const s of [-1, 1]) {
    side(c + s * w, s, 0, D1, 0, f, RED);
    side(c + s * w, s, D1, top + 0.65, back, f, SAND);
  }
  const G = facade([F.P(c + w, 0, back)[0], F.P(c + w, 0, back)[2]], [-F.along[0], -F.along[1]]);
  flat(out, 'red', G, 0, 2 * w, D1, top + 0.65, 0, SAND);
  lid(out, 'pave', [[c - w, f], [c + w, f], [c + w, back], [c - w, back]].map(([u, q]) => [F.P(u, 0, q)[0], F.P(u, 0, q)[2]]), top, FLAGS);
  // the stepped terraces behind it
  if (d) {
    fbox(out, 'red', F, c - w, c + w, D1 - 0.1, 12.5, back - 3.6, back + 0.1, SAND);
    fbox(out, 'red', F, c - w + 0.3, c + w - 0.3, 12.4, 13.2, back - 3.5, back - 3.3, DEEP);
  }
  if (d < 2) {
    fbox(out, 'red', F, c - w, c + w, 0, 17.4, f - 0.4, f, PINK);
    if (d) {
      flat(out, 'red', F, c - 5.4, c + 5.4, B, 14.8, f + 0.08, SHADE);
    }
    pane(out, 'dark', F, arch(great, d ? 3 : 1), f + 0.16, rgb('7a5038'));
  } else {
    const line = arch(great, d === 3 ? 7 : 4);
    pierced(out, 'red', F, [c - w, c + w], [0, 17.4], [line], f, RED);
    // the niche: straight sides, then canted to a flat back
    const far = line.map(([u, y]) => [c + (u - c) * 0.78, y < 1 ? y : 1 + (y - 1) * 0.9]);
    reveal(out, 'red', F, line, f, f - 1.2, PINK);
    splay(out, 'dark', F, line, far, f - 1.2, -3.3, rgb('b08a62'));
    pane(out, 'dark', F, far, -3.3, CREAM);
    // red stone below the ledge
    for (const [a, b] of [[c - 3.57, c + 3.57]]) fbox(out, 'red', F, a, b, B, 8.2, -3.3, -3.2, SAND);
    for (const s of [-1, 1]) {
      const p = [F.P(c + s * 4.56, B, 0.3), F.P(c + s * 3.55, B, -3.22), F.P(c + s * 3.55, 8.2, -3.22), F.P(c + s * 4.56, 8.2, 0.3)];
      quad4(out, 'red', ...(s > 0 ? p.reverse() : p), SAND);
    }
    const door = { u: c, half: 2.35, low: B + 0.1, spring: 3.3, rise: 2.2 };
    pane(out, 'marble', F, arch(door, 4), -3.1, JALI);
    flat(out, 'dark', F, c - 0.75, c + 0.75, B + 0.1, 2.5, -2.92, DARK);
    if (d === 3) {
      archivolt(out, 'marble', F, door, 0.3, 4, -3.04, WHITE);
      for (const o of [-1.6, -0.8, 0.8, 1.6]) fbox(out, 'marble', F, c + o - 0.08, c + o + 0.08, B + 0.1, 4.4, -3.1, -2.98, WHITE);
      for (const y of [2.6, 3.7]) fbox(out, 'marble', F, c - 2.3, c + 2.3, y, y + 0.16, -3.1, -2.98, WHITE);
      for (const o of [-2.2, 0, 2.2]) pane(out, 'dark', F, arch({ u: c + o, half: 0.75, low: 8.7, spring: 10, rise: 0.9 }, 2), -3.2, rgb('b98f5d'));
    }
    // arabesque round the arch and the panels of the frame
    spandrel(out, 'marble', F, [c - 5, c + 5], [9.3, 14.7], { ...great, half: 4.75, rise: 4.55 }, d === 3 ? 7 : 4, f + 0.07, STAIN);
    if (d === 3) {
      for (const s of [-1, 1]) {
        fbox(out, 'marble', F, c + s * 5.02 - 0.08, c + s * 5.02 + 0.08, B, 14.7, f, f + 0.12, WHITE);
        for (const [u, y, r] of [[4.4, 13.9, 0.32], [3.4, 14.1, 0.28], [4.55, 12.9, 0.26], [2.5, 14.25, 0.22], [3.9, 13.25, 0.2], [4.6, 11.9, 0.16]]) fan(out, 'dark', [F.P(c + s * u - r, y, f + 0.12), F.P(c + s * u, y - r, f + 0.12), F.P(c + s * u + r, y, f + 0.12), F.P(c + s * u, y + r, f + 0.12)], WHITE);
      }
      fbox(out, 'marble', F, c - 5.1, c + 5.1, 14.7, 14.84, f, f + 0.12, WHITE);
    }
    const rows = [[0.5, 2.2, 0], [2.5, 5.2, 0], [5.4, 7.1, 1], [7.4, 10, 0], [10.2, 11.9, 0], [12.2, 14.7, 0]];
    for (const s of [-1, 1]) for (const [y0, y1, q] of rows) inlay(out, F, c + s * 6.35 - 0.9, c + s * 6.35 + 0.9, y0, y1, f, d, q === 1);
    for (let i = 0; i < 7; i++) inlay(out, F, c - 7.25 + i * 2.09, c - 7.25 + i * 2.09 + 1.8, 15, 16.7, f, d, i % 2 === 0);
    // cornice, merlons and corner shafts
    fbox(out, 'red', F, c - w - 0.1, c + w + 0.1, 17.1, 17.42, f - 0.4, f + 0.25, DEEP, { bottom: true });
    merlons(out, { ...F, P: (u, y, q) => F.P(u, y, q + f) }, c - w + 0.4, c + w - 0.4, 17.4, 1.45, d === 3 ? 13 : 8, d, SAND);
    for (const s of [-1, 1]) {
      const q = F.P(c + s * w, 0, f - 0.05);
      turn(out, 'red', [q[0], q[2]], d === 3 ? [[0, 0.5], [0.9, 0.48], [1, 0.33], [8.5, 0.33], [8.6, 0.43], [8.85, 0.43], [8.95, 0.33], [17, 0.33], [17.1, 0.44], [17.4, 0.44], [17.5, 0.28], [19.6, 0.25], [19.75, 0.46], [20.1, 0.48], [20.35, 0.3], [20.7, 0.34], [21.5, 0]] : [[0, 0.42], [17.2, 0.34], [19.6, 0.26], [20.1, 0.48], [21.4, 0]], d === 3 ? 7 : 4, PINK);
    }
  }
  // the marble pavilion: an oblong open hall of three bays under a swelling hipped roof
  const ctr = -2.2,
    ring = (a, b) => [[c - a, ctr + b], [c + a, ctr + b], [c + a, ctr - b], [c - a, ctr - b]].map(([u, q]) => [F.P(u, 0, q)[0], F.P(u, 0, q)[2]]);
  if (d > 1) {
    for (const u of [-3.1, -1.05, 1.05, 3.1])
      for (const v of [-2.05, 0, 2.05]) {
        if (Math.abs(u) < 2 && v === 0) continue;
        const q = F.P(c + u, 0, ctr + v);
        turn(out, 'marble', [q[0], q[2]], d === 3 ? [[top - 0.05, 0.27], [top + 0.7, 0.18], [top + 3.4, 0.17], [top + 4.3, 0.42]] : [[top - 0.05, 0.2], [top + 4.3, 0.22]], d === 3 ? 4 : 3, WHITE);
      }
    star(out, 'dark', ring(3.3, 2.25), [F.P(c, 0, ctr)[0], F.P(c, 0, ctr)[2]], top + 4.2, STAIN, false);
  } else if (d) mould(out, 'dark', ring(3, 1.9), [[0, top - 0.05], [0, top + 4.4]], JALI);
  mould(out, 'marble', ring(3.3, 2.25), d === 3 ? [[0, top + 4.2], [0.9, top + 3.95, SHADE], [0.9, top + 4.13, SHADE], [0.05, top + 4.65], [0.05, top + 5.3], [0.14, top + 5.34], [0.14, top + 5.46], [0.02, top + 5.5]] : [[0, top + 4.2], [0.9, top + 4.1, SHADE], [0.05, top + 4.65], [0.02, top + 5.5]], WHITE, { top: d === 0 });
  if (d) {
    const prof = [[3.3, 2.25, 5.45], [3.22, 2.1, 6.1], [2.95, 1.6, 6.8], [2.5, 0.75, 7.35], [2.35, 0.3, 7.5]];
    const list = (d === 3 ? prof : [prof[0], prof[2], prof[4]]).map(([a, b, y]) => [ring(a, b), top + y]);
    skin(out, 'marble', list, WHITE);
    lid(out, 'marble', list.at(-1)[0], list.at(-1)[1], WHITE);
    if (d > 1) for (const u of [-1.7, 0, 1.7]) { const q = F.P(c + u, 0, ctr); turn(out, 'metal', [q[0], q[2]], d === 3 ? [[7.4, 0.1], [7.7, 0.2], [7.9, 0.06], [8.15, 0.13], [8.9, 0]].map(([y, r]) => [top + y, r]) : [[top + 7.4, 0.15], [top + 8.9, 0]], d === 3 ? 6 : 3, GOLD); }
  }
}

/** The outline of a gallery: square of half-width m whose groups of bays [from, to] on every side stand out to q. */
function jogged(m, q, groups) {
  const south = [];
  for (const [a, b] of groups) south.push([a, m], [a, q], [b, q], [b, m]);
  const ring = [];
  for (let k = 0; k < 4; k++) {
    const t = (k * Math.PI) / 2,
      C = Math.round(Math.cos(t)),
      S = Math.round(Math.sin(t));
    ring.push([-m * C + m * S, m * S + m * C]);
    for (const [x, z] of south) if (Math.abs(x) < m) ring.push([x * C + z * S, -x * S + z * C]);
      else ring.push([Math.sign(x) * m * C + z * S, -Math.sign(x) * m * S + z * C]);
  }
  return ring.filter((p, i) => { const r = ring[(i + 1) % ring.length]; return Math.hypot(p[0] - r[0], p[1] - r[1]) > 0.01; });
}
/** An open gallery of arches on slim piers along a ring, with its deck, eave and railing. */
function gallery(out, ring, y0, y1, d, { bay = 2.42, half = 0.98 } = {}) {
  const spring = y0 + (y1 - y0) * 0.44,
    hi = y1 - 0.75;
  for (const F of faces(ring)) {
    const L = F.length,
      n = Math.max(1, Math.round(L / bay)),
      s = L / n,
      w = Math.min(half, s / 2 - 0.2);
    if (d < 2) {
      flat(out, 'red', F, 0, L, y0, hi, 0, SAND);
      if (d && L > 2) for (let i = 0; i < Math.ceil(n / 2); i++) pane(out, 'dark', F, arch({ u: ((i + 0.5) * L) / Math.ceil(n / 2), half: L / Math.ceil(n / 2) / 2 - 0.5, low: y0 + 0.3, spring, rise: 1.1 }, 1), 0.12, DARK);
      continue;
    }
    const holes = Array.from({ length: n }, (_, i) => arch({ u: (i + 0.5) * s, half: w, low: y0, spring, rise: 0.95 }, d === 3 ? 2 : 1));
    if (d < 3) {
      flat(out, 'red', F, 0, L, y0, hi, 0, SAND);
      if (L > 2.6) for (const h of holes) pane(out, 'dark', F, h, 0.08, DARK);
      continue;
    }
    pierced(out, 'red', F, [0, L], [y0, hi], holes, 0, SAND);
    const deep = -0.4;
    holes.forEach((h, i) => {
      if (d === 3) reveal(out, 'red', F, h, 0, deep, DEEP);
      pane(out, 'dark', F, h, d === 3 ? deep : -0.12, DARK);
    });
    if (d === 3 && L > 2.6)
      for (let i = 0; i <= n; i++) {
        wedge(out, F, i * s, hi - 0.6, hi, 0.65);
      }
  }
  mould(out, 'red', ring, d === 3 ? [[0, hi], [0.95, hi - 0.12, DEEP], [0.95, hi + 0.06, DEEP], [0.35, hi + 0.3], [0.35, y1]] : d === 2 ? [[0, hi], [0.95, hi - 0.05, DEEP], [0.35, hi + 0.3], [0.35, y1]] : [[0, hi], [0.8, hi, DEEP], [0.3, y1]], SAND, { top: true, topColor: FLAGS });
  if (d > 1)
    for (const F of faces(offset(ring, 0.28))) {
      if (d < 3) {
        flat(out, 'red', F, 0, F.length, y1 - 0.02, y1 + 0.72, 0, SAND);
        continue;
      }
      fbox(out, 'red', F, 0, F.length, y1 - 0.02, y1 + 0.72, -0.14, 0, SAND);
      const L2 = F.length,
        n = Math.max(1, Math.round(L2 / 2.42));
      for (let i = 0; i < n; i++) {
        if (L2 > 3 && i % 2 === 0) fbox(out, 'red', F, (i * F.length) / n - 0.1, (i * F.length) / n + 0.1, y1 - 0.02, y1 + 0.95, -0.2, 0.06, DEEP);
        flat(out, 'dark', F, ((i + 0.14) * F.length) / n, ((i + 0.86) * F.length) / n, y1 + 0.18, y1 + 0.58, 0.06, DARK);
      }
    }
}

/** The white marble court on top: walls of pierced screens, a cloister inside and four small pavilions. */
function court(out, d) {
  const M = 13.35,
    plan = rect(-M, -M, M, M),
    y0 = D4 + 0.05,
    hi = 26.7,
    top = 28;
  const n = 10,
    s = (2 * M) / n;
  for (const F of faces(plan)) {
    flat(out, 'marble', F, 0, 2 * M, y0 - 0.1, hi + 0.2, 0, WHITE);
    if (d === 1) for (let i = 0; i < 5; i++) pane(out, 'dark', F, arch({ u: (i + 0.5) * 2 * s, half: 1.9, low: y0 + 0.6, spring: y0 + 2.2, rise: 1.1 }, 1), 0.12, JALI);
    if (d < 2) continue;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * s,
        a = { u, half: 0.95, low: y0 + 0.75, spring: y0 + 2.45, rise: 0.95 };
      pane(out, 'dark', F, arch(a, d === 3 ? 3 : 1), 0.07, JALI);
      if (d < 3) continue;
      archivolt(out, 'marble', F, a, 0.13, 3, 0.14, WHITE);
      for (const o of [-0.34, 0.34]) flat(out, 'marble', F, u + o - 0.05, u + o + 0.05, a.low, a.spring + 0.6, 0.12, WHITE);
      for (const y of [1.45, 2.4]) flat(out, 'marble', F, u - 0.95, u + 0.95, y0 + y, y0 + y + 0.1, 0.12, WHITE);
      if (i % 3 === 1) flat(out, 'dark', F, u - 0.26, u + 0.26, y0 + 0.95, y0 + 1.42, 0.17, DARK);
      for (const o of [0, s]) if (o === 0 || i === n - 1) fbox(out, 'marble', F, i * s + o - 0.14, i * s + o + 0.14, y0, hi, 0, 0.12, SHADE);
      fbox(out, 'marble', F, i * s - 0.09, i * s + 0.09, hi - 0.5, hi, 0, 0.7, SHADE, { bottom: true });
    }
  }
  mould(out, 'marble', plan, d === 3 ? [[0, hi], [1.2, hi - 0.15, SHADE], [1.2, hi + 0.03, SHADE], [0.1, hi + 0.35], [0.1, top - 0.35], [0.2, top - 0.3], [0.2, top - 0.05], [0.05, top]] : [[0, hi], [1.2, hi - 0.05, SHADE], [0.1, hi + 0.35], [0.05, top]], WHITE);
  // roof of the cloister, its inner face and the open floor with the cenotaph
  const I = 10.65;
  for (const [a, b, c, e] of [[-M, I, M, M], [-M, -M, M, -I], [-M, -I, -I, I], [I, -I, M, I]]) lid(out, 'marble', rect(a - (a === -M ? 0.05 : 0), b - (b === -M ? 0.05 : 0), c + (c === M ? 0.05 : 0), e + (e === M ? 0.05 : 0)), top - 0.02, SHADE);
  const inner = rect(-I, -I, I, I);
  for (const F of faces(inner)) {
    const G = facade([F.P(2 * I, 0, 0)[0], F.P(2 * I, 0, 0)[2]], [-F.along[0], -F.along[1]]);
    flat(out, 'marble', G, 0, 2 * I, y0 - 0.1, top - 0.02, 0, WHITE);
    if (d > 1) for (let i = 0; i < 8; i++) pane(out, 'dark', G, arch({ u: ((i + 0.5) * 2 * I) / 8, half: 1.02, low: y0 + 0.1, spring: y0 + 2.2, rise: 0.95 }, d === 3 ? 2 : 1), 0.08, STAIN);
  }
  lid(out, 'marble', inner, y0, SHADE);
  if (d > 1) {
    box(out, 'marble', -5.8, y0 - 0.05, -5.8, 5.8, y0 + 0.45, 5.8, WHITE);
    box(out, 'marble', -0.6, y0 + 0.4, -1.1, 0.6, y0 + 1.7, 1.1, SHADE);
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const at = [x * 12, z * 12];
      if (d > 1) box(out, 'marble', at[0] - 1.35, top - 0.05, at[1] - 1.35, at[0] + 1.35, top + 0.28, at[1] + 1.35, SHADE);
      pavilion(out, at, top + 0.2, { r: 1.15, h: 2.85, reach: 0.75, neck: 0.75, R: 1.28, H: 1.15, tip: 1.6, post: 0.13, belly: 0.1 }, d, PALE);
    }
}

function tomb(out, d) {
  // the paved platform round it
  mould(out, 'pave', rect(-76.1, -78.1, 75.1, 73.1), [[0, -1.2], [0, B]], FLAGS, { top: true });
  if (d > 1) for (const F of faces(rect(-54.6, -54.6, 54.6, 54.6))) fbox(out, 'pave', F, 0, F.length, 0.2, B + 0.14, -2, 0, SAND);
  const plan = rect(-H, -H, H, H);
  for (const F of faces(plan)) {
    cloister(out, F, d);
    porch(out, F, d);
  }
  lid(out, 'pave', plan, D1, FLAGS);
  for (const x of [-1, 1]) for (const z of [-1, 1]) tower8(out, [x * 49.6, z * 49.6], d);
  const one = [[-27.7, -24.7], [-15.1, -12.1], [-4, 4], [12.1, 15.1], [24.7, 27.7]],
    two = [[-16.4, -13.4], [-3.9, 3.9], [13.4, 16.4]];
  gallery(out, d > 1 ? jogged(27.7, 30.2, one) : rect(-29.4, -29.4, 29.4, 29.4), D1, D2, d);
  gallery(out, d > 1 ? jogged(16.4, 18.7, two) : rect(-17.4, -17.4, 17.4, 17.4), D2, D3, d);
  gallery(out, rect(-13.4, -13.4, 13.4, 13.4), D3, D4, d, { bay: 2.44 });
  court(out, d);
  for (let k = 0; k < 4; k++) {
    const t = (k * Math.PI) / 2,
      C = Math.round(Math.cos(t)),
      S = Math.round(Math.sin(t)),
      put = (x, z) => [x * C + z * S, -x * S + z * C];
    const low = { r: 1.25, h: 3.95, reach: 0.8, neck: 0.85, R: 1.45, H: 1.5, tip: 1.65, post: 0.15, belly: 0.14 };
    for (const x of [-26.2, -13.6, 0, 13.6, 26.2]) {
      const pyramid = x === 0;
      if (d > 1 || Math.abs(x) !== 13.6) pavilion(out, put(x, 28.95), D2 + 0.05, pyramid ? { ...low, R: 1.5, H: 1.35, belly: 0 } : low, d, RUDDY);
    }
    const high = { r: 1.2, h: 3.6, reach: 0.75, neck: 0.75, R: 1.4, H: 1.4, tip: 1.5, post: 0.15, belly: 0.14 };
    for (const x of [-14.9, 0, 14.9]) pavilion(out, put(x, 17.45), D3 + 0.05, high, d, { ...RUDDY, dome: x && k % 2 ? TILE : WHITE });
  }
}

const GX = -5.6,
  GZ = 334.2,
  G0 = 5.5; // the gate's own ground
/** A minaret of white marble on the gate's roof: a fluted stage, two plain ones, three balconies and an open kiosk. */
function minaret(out, at, d) {
  const g = G0,
    n = pick(d, 5, 5, 8, 16);
  const T = (rows, slot = 'marble', color = WHITE) => turn(out, slot, at, rows.map(([y, r]) => [g + y, r]), n, color);
  if (d === 3) {
    const flute = (r, y) => [Array.from({ length: 32 }, (_, i) => { const a = -(i / 32) * TAU, q = i % 2 ? r : r - 0.11; return [at[0] + q * Math.cos(a), at[1] + q * Math.sin(a)]; }), g + y];
    skin(out, 'marble', [flute(1.78, 17.6), flute(1.72, 25.2)], WHITE);
    T([[25.15, 1.76], [25.3, 1.8], [25.35, 1.68], [26.3, 1.66], [26.98, 2.02], [27.25, 2.06], [27.3, 1.34]]);
    T([[27.2, 1.34], [32.2, 1.24], [32.3, 1.36], [32.55, 1.32], [33.05, 1.92], [33.3, 1.98], [33.32, 1.16]]);
    T([[33.25, 1.16], [37.4, 1.06], [37.5, 1.17], [37.75, 1.13], [38.3, 1.66], [38.55, 1.72], [38.56, 0.2]]);
    for (const [y, r, R, m] of [[26.35, 1.62, 2, 14], [32.35, 1.28, 1.9, 12], [37.65, 1.08, 1.65, 10]])
      for (let i = 0; i < m; i++) {
        const a = (i / m) * TAU,
          v = [Math.cos(a), Math.sin(a)],
          F = facade([at[0] + v[0] * r, at[1] + v[1] * r], [v[1], -v[0]]);
        const p = [-0.11, 0.11].map((o) => [F.P(o, g + y - 0.35, -0.05), F.P(o, g + y + 0.68, R - r), F.P(o, g + y + 0.68, -0.05)]);
        tri(out, 'marble', ...p[0], STAIN);
        tri(out, 'marble', p[1][0], p[1][2], p[1][1], STAIN);
        quad4(out, 'marble', p[0][0], p[1][0], p[1][1], p[0][1], STAIN);
      }
  } else if (d === 2) T([[17.6, 1.76], [25.2, 1.72], [26.4, 1.66], [27.05, 2.06], [27.3, 2.04], [27.32, 1.34], [32.5, 1.24], [33.05, 1.95], [33.3, 1.95], [33.32, 1.16], [37.8, 1.08], [38.3, 1.7], [38.55, 1.7], [38.56, 0.2]]);
  else return T([[17.6, 1.76], [26.4, 1.68], [27.2, 2.05], [27.3, 1.34], [33.2, 1.8], [33.3, 1.16], [38.5, 1.6], [38.56, 0.9], [40.7, 0.9], [40.8, 1.6], [41.6, 1], [43, 0]]);
  pavilion(out, at, g + 38.5, { n: 8, r: 1.02, h: 2.2, reach: 0.62, neck: 0.25, R: 1, H: 1.05, tip: 1, post: 0.12, belly: 0.16 }, d, { ...PALE, tip: SLATE });
}

/** One great front of the gate, 41.9 m long: a pishtaq with a deep niche, two storeys of balconies on each side. */
function gateFront(out, F, d) {
  const c = F.length / 2,
    g = G0,
    w = 9.6,
    f = 0.5,
    L = F.length;
  const great = { u: c, half: 6.7, low: g + 0.9, spring: g + 12.9, rise: 5.75 };
  // the middle block over the wings
  const top = g + 22;
  for (const s of [-1, 1]) {
    const p = [F.P(c + s * w, g, -7.2), F.P(c + s * w, g, f), F.P(c + s * w, top, f), F.P(c + s * w, top, -7.2)];
    quad4(out, 'red', ...(s > 0 ? p.reverse() : p), GATE);
  }
  const back = facade([F.P(c + w, 0, -7.2)[0], F.P(c + w, 0, -7.2)[2]], [-F.along[0], -F.along[1]]);
  flat(out, 'red', back, 0, 2 * w, g + 17, top, 0, GATE);
  const roof = [[c - w, f], [c + w, f], [c + w, -7.2], [c - w, -7.2]].map(([u, q]) => [F.P(u, 0, q)[0], F.P(u, 0, q)[2]]);
  mould(out, 'red', roof, d > 1 ? [[0, top - 0.05], [0.4, top + 0.1, DEEP], [0.4, top + 0.35, SAND], [0, top + 0.4]] : [[0, top - 0.05], [0.4, top + 0.1, DEEP], [0, top + 0.4]], RED, { top: true, topColor: FLAGS });
  if (d > 1) {
    merlons(out, { ...F, P: (u, y, q) => F.P(u, y, q + f) }, c - w, c + w, top + 0.38, 1.05, d === 3 ? 19 : 10, d, SAND);
    for (const s of [-1, 1]) {
      const p = F.P(c + s * w, 0, s > 0 ? f : -7.2),
        S = facade([p[0], p[2]], s > 0 ? [-F.normal[0], -F.normal[1]] : [F.normal[0], F.normal[1]]);
      merlons(out, S, 0, 7.7, top + 0.38, 1.05, d === 3 ? 7 : 4, d, SAND);
    }
  }
  for (const s of [-1, 1]) {
    const q = F.P(c + s * 7.6, 0, f - 2.6);
    pavilion(out, [q[0], q[2]], top + 0.38, { r: 1.5, h: 2.25, reach: 0.95, neck: 0.75, R: 1.75, H: 1.55, tip: 1.3, post: 0.2, belly: 0.02 }, d, { ...RUDDY, roof: 'red', dome: rgb('ab6a55') });
  }
  if (d < 2) {
    flat(out, 'red', F, 0, L, g, g + 17.8, 0, ROSE);
    fbox(out, 'red', F, c - w, c + w, g, top, f - 0.4, f, ROSE);
    pane(out, 'dark', F, arch(great, d ? 3 : 1), f + 0.14, rgb('a5705a'));
    if (!d) return;
    pane(out, 'dark', F, arch({ u: c, half: 2, low: g + 8.4, spring: g + 11.6, rise: 2.1 }, 1), f + 0.28, DARK);
    pane(out, 'dark', F, arch({ u: c, half: 1.6, low: g + 0.9, spring: g + 4.4, rise: 1.4 }, 1), f + 0.28, DARK);
    for (const s of [-1, 1]) for (const y of [0, 7.1]) pane(out, 'dark', F, arch({ u: c + s * 13.45, half: 3.1, low: g + 1.3 + y, spring: g + 5.3 + y, rise: 2.35 }, 1), 0.14, rgb('6a3427'));
    return;
  }
  // wings with their two storeys of deep balconies
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [0, c - w] : [c + w, L],
      u = c + s * 13.45;
    const bays = [
      { u, half: 3.1, low: g + 1.3, spring: g + 5.4, rise: 2.35 },
      { u, half: 3.1, low: g + 8.35, spring: g + 12.35, rise: 2.35 },
    ];
    bays.forEach((x, i) => {
      const [lo, hi] = i ? [g + 8.1, g + 17.2] : [g, g + 8.1];
      const line = arch(x, d === 3 ? 5 : 3);
      pierced(out, 'red', F, [a, b], [lo, hi], [line], 0, GATE);
      const small = line.map(([p, y]) => [u + (p - u) * 0.66, y < x.low + 0.1 ? y : x.low + (y - x.low) * 0.9]);
      splay(out, 'red', F, line, small, 0, -2.6, SAND);
      pane(out, 'red', F, small, -2.6, rgb('9c4c39'));
      flat(out, 'dark', F, u - 0.55, u + 0.55, x.low, x.low + 1.9, -2.5, DARK);
      if (d === 3) {
        spandrel(out, 'marble', F, [u - 3.5, u + 3.5], [x.spring - 0.2, x.spring + 2.75], { ...x, half: 3.2, rise: 2.5 }, 5, 0.06, PINK);
        for (const o of [-1.35, 1.35]) pane(out, 'dark', F, arch({ u: u + o, half: 0.45, low: x.low + 0.1, spring: x.low + 1.5, rise: 0.4 }, 1), -2.52, DEEP);
        fbox(out, 'red', F, u - 1.9, u + 1.9, x.low + 2.35, x.low + 2.5, -2.6, -2.46, DEEP);
        for (const o of [-1, 1]) pane(out, 'dark', F, arch({ u: u + o * 0.95, half: 0.5, low: x.low + 2.7, spring: x.low + 3.9, rise: 0.5 }, 1), -2.52, DEEP);
      }
      if (i) fbox(out, 'marble', F, u - 3.05, u + 3.05, x.low, x.low + 0.75, -0.3, -0.12, PINK);
    });
    // columns of inlaid panels
    for (const [o, e] of [[18.25, 0], [8.55, f]])
      for (const [y0, y1, q] of [[1.7, 4.4, 0], [4.6, 6, 1], [6.2, 8.8, 0], [9, 10.4, 1], [10.7, 13.6, 0], [13.9, 15.4, 1]]) inlay(out, F, c + s * o - 0.75, c + s * o + 0.75, g + y0, g + y1, e, d, q === 1);
    fbox(out, 'marble', F, a + 0.1, b - 0.1, g + 15.75, g + 16, 0, 0.09, WHITE);
    if (d === 3) {
      for (const o of [17.2, 19.35]) fbox(out, 'marble', F, c + s * o - 0.1, c + s * o + 0.1, g + 1.7, g + 15.75, 0, 0.09, WHITE);
      for (let i = 0; i < 6; i++) {
        const v = a + ((i + 0.5) * (b - a)) / 6;
        fan(out, 'marble', [F.P(v - 0.75, g + 16.6, 0.07), F.P(v, g + 16.25, 0.07), F.P(v + 0.75, g + 16.6, 0.07), F.P(v, g + 16.95, 0.07)], PINK);
      }
    }
  }
  // white dado
  for (const [a, b, q] of [[0, c - w, 0], [c - w, c - 7, f], [c + 7, c + w, f], [c + w, L, 0]]) flat(out, 'marble', F, a + 0.1, b - 0.1, g + 0.35, g + 1.2, q + 0.07, PINK);
  // the great niche
  const line = arch(great, d === 3 ? 8 : 4);
  pierced(out, 'red', F, [c - w, c + w], [g, top], [line], f, GATE);
  const small = line.map(([p, y]) => [c + (p - c) * 0.76, y < g + 1 ? y : g + 1 + (y - g - 1) * 0.91]);
  splay(out, 'marble', F, line, small, f, -5.2, PINK);
  pane(out, 'red', F, small, -5.2, rgb('b26a55'));
  // its back wall: door below, open arch above
  const up = { u: c, half: 1.95, low: g + 8.5, spring: g + 11.6, rise: 2.2 },
    door = { u: c, half: 1.55, low: g + 0.9, spring: g + 4.7, rise: 1.6 };
  if (d === 3) {
    for (const s of [-1, 1]) inlay(out, { ...F, P: (u, y, q) => F.P(u, y, q - 5.2) }, c + s * 3.75 - 1, c + s * 3.75 + 1, g + 1.6, g + 11.9, 0, d);
    fbox(out, 'marble', F, c - 2.5, c + 2.5, g + 7.1, g + 7.7, -5.2, -5.02, WHITE);
    archivolt(out, 'marble', F, up, 0.4, 4, -5.08, WHITE);
    archivolt(out, 'marble', F, door, 0.45, 4, -5.08, WHITE);
    for (const s of [-1, 1]) for (const [a, b] of [[g + 0.9, g + 7.1], [g + 7.7, g + 11.6]]) fbox(out, 'marble', F, c + s * 2.42 - 0.08, c + s * 2.42 + 0.08, a, b, -5.2, -5.08, WHITE);
  }
  pane(out, 'dark', F, arch(up, d === 3 ? 4 : 2), -5.02, DARK);
  pane(out, 'dark', F, arch(door, d === 3 ? 4 : 2), -5.02, SAND);
  flat(out, 'dark', F, c - 1.1, c + 1.1, g + 0.9, g + 3.9, -4.92, DARK);
  fbox(out, 'marble', F, c - 1.95, c + 1.95, g + 8.45, g + 9.2, -5, -4.85, SHADE);
  // arabesque, frame and the panels beside the arch
  spandrel(out, 'marble', F, [c - 7.4, c + 7.4], [g + 12.6, g + 19.4], { ...great, half: 6.85, rise: 6 }, d === 3 ? 8 : 4, f + 0.07, STAIN);
  if (d === 3) {
    for (const s of [-1, 1]) {
      fbox(out, 'marble', F, c + s * 7.5 - 0.1, c + s * 7.5 + 0.1, g + 0.9, g + 19.4, f, f + 0.11, WHITE);
      fbox(out, 'marble', F, c + s * 9.2 - 0.09, c + s * 9.2 + 0.09, g + 0.9, g + 20.6, f, f + 0.11, WHITE);
      for (const [u, y, r] of [[6.4, 18.5, 0.5], [5, 18.8, 0.38], [6.6, 17, 0.4], [3.8, 19, 0.28], [5.7, 17.6, 0.32], [6.7, 15.7, 0.3], [6.95, 14.5, 0.2]]) fan(out, 'dark', [F.P(c + s * u - r, g + y, f + 0.12), F.P(c + s * u, g + y - r, f + 0.12), F.P(c + s * u + r, g + y, f + 0.12), F.P(c + s * u, g + y + r, f + 0.12)], WHITE);
    }
    for (const y of [19.4, 20.6]) fbox(out, 'marble', F, c - 9.2, c + 9.2, g + y, g + y + 0.16, f, f + 0.11, WHITE);
    for (let i = 0; i < 9; i++) {
      const v = c - 8 + i * 2;
      fan(out, 'marble', [F.P(v - 0.8, g + 21.25, f + 0.07), F.P(v, g + 20.9, f + 0.07), F.P(v + 0.8, g + 21.25, f + 0.07), F.P(v, g + 21.6, f + 0.07)], PINK);
    }
  }
  fbox(out, 'pave', F, c - 8.5, c + 8.5, g - 0.2, g + 0.6, f, f + 1.4, SAND);
  if (d === 3) fbox(out, 'pave', F, c - 5, c + 5, g - 0.2, g + 0.3, f + 1.3, f + 2, SAND);
}

function gate(out, d) {
  const g = G0,
    X = 20.95,
    Z = 15.2,
    q = 1,
    at = ([x, z]) => [GX + x, GZ + z];
  const ring = [[-X + q, Z], [X - q, Z], [X, Z - q], [X, -Z + q], [X - q, -Z], [-X + q, -Z], [-X, -Z + q], [-X, Z - q]].map(at);
  mould(out, 'pave', offset(ring, 0.9), [[0, -1.2 + g], [0, g + 0.3]], FLAGS, { top: true });
  for (const F of faces(ring)) {
    if (Math.abs(F.normal[1]) > 0.9) {
      gateFront(out, F, d);
      continue;
    }
    flat(out, 'red', F, 0, F.length, g, g + 17.2, 0, d < 2 ? ROSE : GATE);
    if (d < 2) {
      if (d && F.length > 3) for (const o of [-8.6, 0, 8.6]) for (const y of [0, 7.1]) pane(out, 'dark', F, arch({ u: F.length / 2 + o, half: 2.8, low: g + 1.3 + y, spring: g + 5.2 + y, rise: 2.2 }, 1), 0.12, SAND);
      continue;
    }
    if (F.length < 3) for (const [a, b, k] of [[1.7, 4.4, 0], [4.6, 6, 1], [6.2, 8.8, 0], [9, 10.4, 1], [10.7, 13.6, 0], [13.9, 15.4, 1]]) inlay(out, F, 0.25, F.length - 0.25, g + a, g + b, 0, d, k === 1);
    else {
      for (const o of [-8.6, 0, 8.6])
        for (const y of [0, 7.1]) {
          const x = { u: F.length / 2 + o, half: 2.8, low: g + 1.3 + y, spring: g + 5.2 + y, rise: 2.2 };
          pane(out, 'red', F, arch(x, 3), 0.07, SAND);
          if (d === 3) archivolt(out, 'marble', F, x, 0.22, 3, 0.1, PINK);
        }
      for (const o of [-13.2, -4.3, 4.3, 13.2]) for (const [a, b, k] of [[1.7, 6, 0], [6.2, 8.8, 1], [9, 15.4, 0]]) inlay(out, F, F.length / 2 + o - 0.7, F.length / 2 + o + 0.7, g + a, g + b, 0, d === 3 && Math.abs(o) > 5 ? 2 : d, k === 1);
      fbox(out, 'marble', F, 0.1, F.length - 0.1, g + 15.75, g + 16, 0, 0.09, WHITE);
    }
  }
  mould(out, 'red', ring, d > 1 ? [[0, g + 17.15], [0.35, g + 17.35, DEEP], [0.35, g + 17.6, SAND], [0, g + 17.7]] : [[0, g + 17.15], [0.35, g + 17.4, DEEP], [0, g + 17.7]], RED, { top: true, topColor: FLAGS });
  if (d > 1)
    for (const F of faces(ring)) {
      if (F.length < 3) continue;
      const L = F.length,
        front = Math.abs(F.normal[1]) > 0.9,
        spans = front ? [[0, L / 2 - 9.7], [L / 2 + 9.7, L]] : [[0, L]];
      for (const [a, b] of spans) merlons(out, F, a, b, g + 17.68, 1.1, Math.round((b - a) / (d === 2 ? 2 : 1.05)), d, SAND);
    }
  for (const x of [-1, 1]) for (const z of [-1, 1]) minaret(out, at([x * 18.65, z * 12.95]), d);
}

/** Both buildings in plain blocks, for the farthest view. */
function far(out) {
  box(out, 'pave', -76.1, -1.2, -78.1, 75.1, B, 73.1, FLAGS);
  box(out, 'red', -H, 0, -H, H, D1 + 0.6, H, RED);
  for (const F of faces(rect(-H, -H, H, H))) {
    for (const s of [-1, 1]) for (const o of [11.5, 19.45, 27.4, 35.35, 43.3]) flat(out, 'dark', F, H + s * o - 2.4, H + s * o + 2.4, 0.5, 5.6, 0.12, DARK);
    fbox(out, 'red', F, H - 7.85, H + 7.85, 0, 18, -5.2, 1.5, ROSE);
    pane(out, 'dark', F, arch({ u: H, half: 4.6, low: 0.5, spring: 9.6, rise: 4.3 }, 1), 1.65, rgb('8a5c40'));
    fbox(out, 'marble', F, H - 3.6, H + 3.6, 18, 23.6, -4.4, 0, WHITE);
  }
  for (const [h, a, b] of [[28.6, D1, D2], [17.4, D2, D3], [14, D3, D4]]) box(out, 'red', -h, a, -h, h, b + 0.5, h, SAND);
  box(out, 'marble', -13.9, D4, -13.9, 13.9, 28, 13.9, WHITE);
  const spike = (slot, x, z, y, h, r, color) => turn(out, slot, [x, z], [[y, r], [y + h * 0.6, r * 0.9], [y + h, 0]], 4, color, { rotation: Math.PI / 4 });
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      turn(out, 'red', [x * 49.6, z * 49.6], [[0, 3.8], [D1, 4.2], [D1 + 5, 3.2], [D1 + 8.4, 0]], 5, RED);
      spike('marble', x * 12, z * 12, 28, 6.4, 1.6, WHITE);
      spike('red', x * 27.8, z * 27.8, D2, 7.5, 2.8, SAND);
      spike('red', x * 16.2, z * 16.2, D3, 7, 2.4, SAND);
    }
  const g = G0;
  box(out, 'red', GX - 20.95, g - 1.2, GZ - 15.2, GX + 20.95, g + 18.4, GZ + 15.2, ROSE);
  for (const s of [-1, 1]) {
    const F = s > 0 ? facade([GX - 9.6, GZ + 15.7], [1, 0]) : facade([GX + 9.6, GZ - 15.7], [-1, 0]);
    fbox(out, 'red', F, 0, 19.2, g, g + 23, -7.7, 0, ROSE);
    pane(out, 'dark', F, arch({ u: 9.6, half: 6.7, low: g + 0.9, spring: g + 12.9, rise: 5.75 }, 1), 0.2, rgb('8f5a47'));
    for (const o of [-13.45, 13.45]) for (const y of [1.3, 8.4]) flat(out, 'dark', F, 9.6 + o - 2.6, 9.6 + o + 2.6, g + y, g + y + 5.6, -0.35, rgb('6a3427'));
    for (const x of [-7.6, 7.6]) spike('red', GX + x, GZ + s * 13, g + 23, 5, 2.2, SAND);
    for (const x of [-18.65, 18.65]) turn(out, 'marble', [GX + x, GZ + s * 12.95], [[17.6, 1.8], [26.9, 2], [27.3, 1.45], [33.1, 1.6], [38.4, 1.4], [41.2, 1.4], [43.2, 0]].map(([y, r]) => [g + y, r]), 5, WHITE);
  }
}

function build(out, d) {
  if (!d) return far(out);
  tomb(out, d);
  gate(out, d);
}
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['red', 'marble', 'dark', 'metal', 'pave'];
export { raw };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
