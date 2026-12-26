/**
 * Gol Gumbaz at Vijayapura (Bijapur): the tomb of Muhammad Adil Shah of 1656, a plastered cube under one of the
 * largest masonry domes ever built, with a seven-storeyed octagonal tower at each corner; the mosque on the west
 * side of its paved court with a sunken tank between them, two more dry tanks in the garden, and the gatehouse to the south.
 *
 * Plan from the map; heights from the published 198 ft 6 in over the platform and from a camera solved on a frontal
 * photograph of the west face. The local X axis runs along the tomb's south front, Z towards the gatehouse; the
 * origin is the middle of the dome, Y = 0 the lawn and 0.9 the paved platform.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, pointedArch, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  dome: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
  pave: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
};
const PLASTER = rgb('dcc8aa'),
  PANEL = rgb('e6d5ba'),
  EDGE = rgb('c9b090'),
  BASALT = rgb('6e5a4a'),
  EAVE = rgb('57473b'),
  SCREEN = rgb('8b7763'),
  DOME = rgb('958268'),
  LEAF = rgb('a8946f'),
  BROWN = rgb('806a56'),
  PAVE = rgb('9a8a78'),
  TANK = rgb('b59c86'),
  PINK = rgb('c4a890'),
  DARK = rgb('2b221c'),
  GRILLE = rgb('4f4a43');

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

/** A ring of leaves round the foot of a dome. */
function leaves(out, slot, [x, z], r, y, h, n, color, detail, { lean = 0.4, deep = 0.3, wide = 0.86 } = {}) {
  const w = ((TAU * r) / n) * wide;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU,
      c = Math.cos(a),
      s = Math.sin(a);
    const F = facade([x + c * (r - 0.02), z + s * (r - 0.02)], [s, -c]);
    leaf(out, slot, F, 0, y, w, h, -deep, 0, color, detail, { lean, back: false });
  }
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

const W = 23.9, // half the cube
  B = 0.9, // the platform
  T = 26.1; // the towers' middles
const box = (out, slot, x0, y0, z0, x1, y1, z1, color, bottom = false) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
const octagon = (at, apothem) => ngon(at, apothem / Math.cos(Math.PI / 8), 8, Math.PI / 8);
const spike = (out, slot, [x, z], y, h, r, color) => turn(out, slot, [x, z], [[y - 0.1, r], [y + h, 0]], 4, color);

/** One face of the cube below the cornice: the great arch with its stone screen between two blind arches. */
function face(out, F, d) {
  const L = 2 * W,
    c = L / 2;
  const great = { u: c, half: 7.5, low: B + 2.1, spring: 8.4, rise: 10.2 };
  if (d < 2) {
    flat(out, 'stone', F, 0, L, B, 27.4, 0, PLASTER);
    pane(out, 'stone', F, arch({ ...great, rise: 9.6 }, 2), 0.15, SCREEN);
    return;
  }
  const s = d === 3 ? 8 : 4;
  const hole = arch(great, s);
  for (const [a, b] of [[0, c - 9.7], [c + 9.7, L]]) flat(out, 'stone', F, a, b, B, 25.7, 0, PLASTER);
  pierced(out, 'stone', F, [c - 9.7, c + 9.7], [B, 23.1], [hole], 0.5, PLASTER);
  for (const [u, k] of [[c - 9.7, 1], [c + 9.7, -1]]) quad4(out, 'stone', ...(k > 0 ? [F.P(u, B, 0), F.P(u, B, 0.5), F.P(u, 23.1, 0.5), F.P(u, 23.1, 0)] : [F.P(u, B, 0.5), F.P(u, B, 0), F.P(u, 23.1, 0), F.P(u, 23.1, 0.5)]), EDGE);
  quad4(out, 'stone', F.P(c - 9.7, 23.1, 0.5), F.P(c + 9.7, 23.1, 0.5), F.P(c + 9.7, 23.1, 0), F.P(c - 9.7, 23.1, 0), EDGE);
  flat(out, 'stone', F, c - 9.7, c + 9.7, 23.1, 25.7, 0, PLASTER);
  reveal(out, 'stone', F, hole, 0.5, -0.9, EDGE);
  pane(out, 'stone', F, hole, -0.9, SCREEN);
  // the screen: door, rows of small windows, bands
  const win = (u, low, w, h) => pane(out, 'dark', F, arch({ u, half: w / 2, low, spring: low + h * 0.72, rise: h * 0.28 }, 1), -0.82, DARK);
  fbox(out, 'stone', F, c - 1.9, c + 1.9, 3, 7.3, -0.9, -0.6, BASALT);
  win(c, 3, 1.3, 2.8);
  for (const k of [-1, 1])
    for (const low of [4.6, 8]) for (const j of d === 3 ? [-1.25, 0, 1.25] : [0]) win(c + k * 4.6 + j, low, d === 3 ? 0.75 : 2.6, 1.6);
  for (const j of d === 3 ? [-1, 0, 1] : [0]) win(c + j, 12.2, d === 3 ? 0.6 : 2, 1.3);
  if (d === 3) {
    for (const [y, w] of [[7.4, 7.3], [10.3, 7.1], [14.6, 4.2]]) fbox(out, 'stone', F, c - w, c + w, y, y + 0.28, -0.9, -0.72, BASALT);
    archivolt(out, 'stone', F, great, 0.45, s, 0.62, EDGE);
    for (const [a, b, y, Y] of [[c - 7.6, c + 7.6, 20.6, 20.9], [c - 7.9, c - 7.6, 15, 20.9], [c + 7.6, c + 7.9, 15, 20.9]]) fbox(out, 'stone', F, a, b, y, Y, 0.5, 0.6, EDGE);
  }
  for (const k of [-1, 1]) {
    const a = { u: c + k * 16.2, half: 4.1, low: 3, spring: 14.6, rise: 3.9 };
    pane(out, 'stone', F, arch(a, d === 3 ? 5 : 2), 0.06, PANEL);
    if (d < 3) continue;
    archivolt(out, 'stone', F, a, 0.35, 5, 0.16, EDGE);
    for (const j of [-1, 1]) fan(out, 'stone', Array.from({ length: 10 }, (_, i) => F.P(a.u + j * 3 + 0.9 * Math.cos((i / 10) * TAU), 18.4 + 0.9 * Math.sin((i / 10) * TAU), 0.1)), SCREEN);
    fbox(out, 'stone', F, a.u - 4, a.u + 4, 20.4, 20.65, 0, 0.12, EDGE);
    fbox(out, 'stone', F, a.u - 4, a.u + 4, 21.9, 22.15, 0, 0.12, EDGE);
  }
}

/** The deep bracketed cornice, the gallery of small arches over it and the crested parapet. */
function crown(out, F, d) {
  const L = 2 * W,
    c = L / 2;
  if (d > 1) {
    const n = d === 3 ? 30 : 14;
    for (let i = 0; i < n; i++) {
      const u = 4 + ((i + 0.5) * (L - 8)) / n,
        w = d === 3 ? 0.2 : 0.32;
      if (d === 3) fbox(out, 'stone', F, u - w, u + w, 23.1, 24.4, 0, 1.2, EAVE, { bottom: true });
      fbox(out, 'stone', F, u - w, u + w, 24.3, 25.5, 0, 2.7, EAVE, { bottom: true });
    }
  }
  const m = d === 3 ? 20 : d === 2 ? 20 : 10;
  const holes = Array.from({ length: m }, (_, i) => arch({ u: 4.4 + ((i + 0.5) * (L - 8.8)) / m, half: d === 1 ? 1.1 : 0.55, low: 27.7, spring: 28.9, rise: 0.65 }, d === 3 ? 2 : 1));
  if (d === 3) {
    pierced(out, 'stone', F, [0, L], [27.3, 30.5], holes, 0, PLASTER);
    for (const h of holes) {
      reveal(out, 'stone', F, h, 0, -0.6, EDGE);
      pane(out, 'dark', F, h, -0.6, DARK);
    }
  } else {
    flat(out, 'stone', F, 0, L, 27.3, 30.5, 0, PLASTER);
    for (const h of holes) pane(out, 'dark', F, h, 0.12, DARK);
  }
  if (d < 2) return;
  fbox(out, 'stone', F, c - 9.6, c + 9.6, 32.5, 33.9, -0.6, 0, SCREEN);
  const k = d === 3 ? 5 : 3;
  for (const s of [-1, 1])
    for (let i = 0; i < k; i++) leaf(out, 'stone', F, c + s * (10.9 + ((i + 0.5) * 9.4) / k), 32.55, d === 3 ? 1.6 : 2.4, 1.95, -0.5, -0.1, EDGE, d);
  for (const u of [c - 9.6, c + 9.6, c - 20.6, c + 20.6]) {
    const [x, , z] = F.P(u, 0, -0.35);
    box(out, 'stone', x - 0.75, 32.4, z - 0.75, x + 0.75, 36.8, z + 0.75, BROWN);
    const slab = rect(x - 0.75, z - 0.75, x + 0.75, z + 0.75);
    mould(out, 'stone', slab, d === 3 ? [[0, 36.4], [0.55, 36.9], [0.55, 37.15], [-0.1, 37.7]] : [[0, 36.4], [0.55, 37], [-0.1, 37.7]], EAVE, { top: true });
    turn(out, 'dome', [x, z], d === 3 ? [[37.6, 0.62], [38.1, 0.62], [38.2, 0.5], [38.6, 0.78], [39.2, 0.8], [39.8, 0.5], [40.3, 0.1], [41.3, 0]] : [[37.6, 0.6], [39.1, 0.8], [40.3, 0.12], [41, 0]], d === 3 ? 10 : 5, DOME);
  }
}

/** A corner tower: seven storeys of open arches under dark eaves, a drum with turrets, a bulbous dome. */
function cornerTower(out, at, d) {
  const [x, z] = at,
    inward = [-Math.sign(x), -Math.sign(z)];
  const plan = octagon(at, 4);
  const lips = [7.1, 11.7, 16.2, 20.7, 25.3, 30, 34.6];
  mould(out, 'stone', plan, d > 1 ? [[0.35, -1.2], [0.35, B + 1.9], [0, B + 2.15]] : [[0, -1.2], [0, B + 2.15]], BASALT);
  const sides = faces(plan);
  let floor = B + 2.1;
  for (const lip of lips) {
    const top = lip + 0.95,
      wall = top - 0.7;
    for (const F of sides) {
      const o = F.P(0, 0, 0),
        p = F.P(0, 0, 1),
        n = [p[0] - o[0], p[2] - o[2]];
      const hidden = n[0] * inward[0] + n[1] * inward[1] > 1.2;
      if (hidden) {
        flat(out, 'stone', F, 0, F.length, floor, wall, 0, PLASTER);
        continue;
      }
      const u = F.length / 2;
      const a = { u, half: 0.85, low: floor + 0.45, spring: floor + 2.1, rise: 0.95 };
      if (d === 3) {
        const h = arch(a, 3);
        pierced(out, 'stone', F, [0, F.length], [floor, wall], [h], 0, PLASTER);
        reveal(out, 'stone', F, h, 0, -1.3, EDGE);
        pane(out, 'dark', F, h, -1.3, DARK);
        for (const [y, w] of [[floor + 3.35, 1.15]]) fbox(out, 'stone', F, u - w, u + w, y, y + 0.12, 0, 0.08, EDGE);
      } else {
        flat(out, 'stone', F, 0, F.length, floor, wall, 0, PLASTER);
        if (d === 2 || lip % 1 === 0 || lips.indexOf(lip) % 2 === 0) pane(out, 'dark', F, arch(d === 1 ? { ...a, half: 1 } : a, 1), 0.12, DARK);
      }
    }
    mould(out, 'stone', plan, d === 3 ? [[0, wall - 0.35], [0.45, wall - 0.15], [1.35, lip], [1.35, lip + 0.22], [0.05, top]] : d === 2 ? [[0, wall], [1.35, lip], [1.35, lip + 0.22], [0.05, top]] : [[0, wall], [1.35, lip + 0.1], [0, top]], EAVE);
    floor = top;
  }
  const drum = octagon(at, 3.15);
  lid(out, 'stone', plan, 35.5, EAVE);
  mould(out, 'stone', drum, d === 3 ? [[0.5, 35.4], [0.5, 36.4], [0.1, 36.5], [0, 38.2], [0.45, 38.4], [0.45, 38.75], [0, 39.1], [0, 39.8]] : [[0.2, 35.4], [0, 38.3], [0.4, 38.6], [0, 39.8]], BASALT, { top: true });
  if (d > 1)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + Math.PI / 8,
        p = [x + 4 * Math.cos(a), z + 4 * Math.sin(a)];
      turn(out, 'stone', p, d === 3 ? [[35.4, 0.32], [38, 0.24], [38.1, 0.42], [38.35, 0.24], [38.8, 0.4], [39.3, 0.3], [40.4, 0]] : [[35.4, 0.3], [38.8, 0.32], [40.2, 0]], d === 3 ? 6 : 4, EAVE);
    }
  const n = pick(d, 6, 8, 12, 24);
  turn(out, 'dome', at, onion(39.7, 3.1, 5.4, pick(d, 2, 3, 5, 9), { foot: 0.92, belly: 0.4 }), n, DOME);
  if (d > 1) leaves(out, 'dome', at, 2.85, 39.7, 1.7, d === 3 ? 24 : 12, LEAF, d, { lean: 0.32, deep: 0.35 });
  if (d) spike(out, 'dome', at, 45, 1.4, 0.12, EAVE);
}

/** The great dome: drum, ring of leaves, the hemisphere of 21.95 m radius, the pole at its top. */
function dome(out, d) {
  const R = 21.95,
    C = 39.45;
  const n = pick(d, 16, 24, 40, 72),
    m = pick(d, 4, 5, 8, 14);
  const rows = [[32.4, 21.5], [36.2, 21.55]];
  if (d > 1) rows.push([37.6, 21.8]);
  for (let i = 0; i < m; i++) {
    const a = (i / m) * (Math.PI / 2);
    rows.push([C + R * Math.sin(a), R * Math.cos(a)]);
  }
  rows.push([C + R - 0.02, 1.2], [C + R + 0.45, 0.9], [C + R + 0.5, 0]);
  turn(out, 'dome', [0, 0], d ? rows : rows.filter((_, i) => i !== 1), n, DOME);
  if (d > 1) leaves(out, 'dome', [0, 0], 21.6, 35.4, 3.2, d === 3 ? 84 : 42, LEAF, d, { lean: 0.75, deep: 0.5 });
  if (d) spike(out, 'dome', [0, 0], C + R, 2.6, 0.16, EAVE);
}

function tomb(out, d) {
  const cube = rect(-W, -W, W, W);
  const sides = faces(cube);
  mould(out, 'stone', cube, d > 1 ? [[0.35, -1.2], [0.35, B + 1.9], [0, B + 2.15]] : [[0.3, -1.2], [0.3, B + 2.1]], BASALT);
  for (const F of sides) {
    face(out, F, d);
    crown(out, F, d);
  }
  mould(out, 'stone', cube, d === 3 ? [[0, 25.5], [3.4, 24.6], [3.4, 25.1], [2.6, 25.7], [0.3, 27.2], [0, 27.35]] : d === 2 ? [[0, 25.5], [3.4, 24.7], [3.4, 25.1], [0, 27.35]] : [[0, 25], [3.4, 25], [0, 27.35]], EAVE);
  mould(out, 'stone', cube, d === 3 ? [[0, 30.5], [0.35, 30.55], [0.35, 30.9], [0, 31.05], [0, 31.9], [0.3, 32], [0.3, 32.5], [0, 32.6]] : [[0, 30.5], [0, 32.6]], EDGE, { top: true, topColor: SCREEN });
  dome(out, d);
  for (const x of [-T, T]) for (const z of [-T, T]) cornerTower(out, [x, z], d);
}

const TANKS = [
  // [x0, z0, x1, z1, rim, ledge, floor, width of the ledge]
  [-79, -13.6, -56.5, 9.6, B, 0.2, -0.65, 3.2],
  [56.4, -13.6, 79.4, 9.5, 0.35, -0.3, -1.15, 3.2],
  [-7.5, 44.1, 2.9, 53.6, 0.35, 0, -1.2, 0],
];
/** A dry sunken tank: plastered walls from its rim down to a ledge, a low kerb and the floor. */
function tank(out, [x0, z0, x1, z1, rim, ledge, floor, w], d) {
  const wall = (r, y, Y, color) => {
    // seen from inside
    const [a, b, c, e] = r;
    for (const [F, l] of [[facade([a, b], [1, 0]), c - a], [facade([c, e], [-1, 0]), c - a], [facade([a, e], [0, -1]), e - b], [facade([c, b], [0, 1]), e - b]]) flat(out, 'pave', F, 0, l, y, Y, 0, color);
  };
  wall([x0, z0, x1, z1], ledge, rim, TANK);
  if (w) {
    for (const r of [[x0, z0, x1, z0 + w], [x0, z1 - w, x1, z1], [x0, z0 + w, x0 + w, z1 - w], [x1 - w, z0 + w, x1, z1 - w]]) lid(out, 'pave', rect(...r), ledge, TANK);
    const i = [x0 + w, z0 + w, x1 - w, z1 - w];
    wall(i, floor, ledge, EDGE);
    lid(out, 'pave', rect(...i), floor, PINK);
  } else lid(out, 'pave', rect(x0, z0, x1, z1), floor, SCREEN);
  if (d > 1 && w) {
    const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
    box(out, 'stone', x - 0.95, floor - 0.1, z - 0.95, x + 0.95, floor + 0.45, z + 0.95, BASALT);
    box(out, 'stone', x - 0.4, floor + 0.4, z - 0.4, x + 0.4, floor + 1.9, z + 0.4, SCREEN);
  }
}
/** The paved platform, the court to the mosque and the sunken tanks. */
function platform(out, d) {
  const E = 38;
  const slab = (x0, z0, x1, z1, y = B) => box(out, 'pave', x0, -1.4, z0, x1, y, z1, PAVE);
  slab(-E, -E, E, E);
  const [a, b, c, e] = TANKS[0];
  slab(-94, -23, -E, b);
  slab(-94, e, -E, 21);
  slab(-94, b, a, e);
  slab(c, b, -E, e);
  // stone rims of the two tanks in the garden
  for (const [x0, z0, x1, z1, y] of TANKS.slice(1)) for (const r of [[x0 - 1.6, z0 - 1.6, x1 + 1.6, z0], [x0 - 1.6, z1, x1 + 1.6, z1 + 1.6], [x0 - 1.6, z0, x0, z1], [x1, z0, x1 + 1.6, z1]]) slab(...r, y);
  for (const t of TANKS) tank(out, t, d);
  if (d > 1) for (const [F, u] of [[facade([-9, E], [1, 0]), 18], [facade([9, -E], [-1, 0]), 18], [facade([E, 9], [0, -1]), 18]]) stairs(out, 'pave', F, 0, u, 0, B, 0, 1.6, 4, PAVE);
}

/** The mosque at the west side of the court: five arches to the east, two slender minarets, a leafed dome. */
function mosque(out, d) {
  const [x0, z0, x1, z1] = [-115, -19.9, -96, 16.3],
    zc = -1.8,
    y = 2.1;
  box(out, 'pave', x0 - 1.5, -1.2, z0 - 1.5, x1 + 4.6, 1.5, z1 + 1.5, PAVE);
  const ring = rect(x0, z0, x1, z1);
  mould(out, 'stone', ring, d > 1 ? [[0.2, 0.5], [0.2, y], [0, y + 0.1], [0, 11]] : [[0, 0.5], [0, 11]], BROWN);
  const F = facade([x1, z1], [0, -1]);
  const L = z1 - z0,
    c = L / 2;
  const bays = [[c, 3.2, 3.4], [c - 7.3, 2.6, 2.9], [c + 7.3, 2.6, 2.9], [c - 13.6, 2.5, 2.8], [c + 13.6, 2.5, 2.8]];
  for (const [u, half, rise] of bays) {
    const a = { u, half, low: y, spring: 6.2, rise };
    if (d < 2) {
      pane(out, 'dark', F, arch(a, 1), 0.15, GRILLE);
      continue;
    }
    const h = arch(a, d === 3 ? 5 : 2),
      w = half + 0.75;
    pierced(out, 'stone', F, [u - w, u + w], [y, 10.9], [h], 0.35, PLASTER);
    reveal(out, 'stone', F, h, 0.35, 0.05, EDGE);
    pane(out, 'dark', F, h, 0.05, GRILLE);
    if (d === 3) archivolt(out, 'stone', F, a, 0.25, 5, 0.45, EDGE);
  }
  mould(out, 'stone', ring, d === 3 ? [[0, 10.9], [0.4, 11], [0.4, 12.3], [1.7, 12.7], [1.7, 13], [0.1, 13.6], [0.1, 14.5]] : d === 2 ? [[0, 10.9], [0.4, 12.3], [1.7, 12.8], [0.1, 13.6], [0.1, 14.5]] : [[0, 11], [1.5, 12.8], [0, 14.4]], EAVE, { top: true, topColor: SCREEN });
  if (d === 3)
    for (let i = 0; i < 24; i++) {
      const u = 1 + ((i + 0.5) * (L - 2)) / 24;
      fbox(out, 'stone', F, u - 0.14, u + 0.14, 11.4, 12.5, 0.4, 1.3, EAVE, { bottom: true });
    }
  for (const z of [z0 + 0.4, z1 - 0.4]) {
    const rows = [[0.4, 1.25], [2.4, 1.25], [2.6, 1.02], [6, 1], [6.1, 1.2], [6.4, 1.2], [6.5, 1], [10.6, 0.98], [10.8, 1.25], [11.2, 1.25], [11.3, 1], [15.2, 0.98], [15.4, 1.3], [15.8, 1.3], [15.9, 0.85], [19, 0.82], [19.1, 1.2], [19.5, 1.2], [19.6, 0.72], [22, 0.7], [22.2, 1.05], [22.5, 0.7], [23.2, 1.12], [24, 1.05], [24.7, 0.6], [25.1, 0.12], [26.2, 0]];
    turn(out, 'stone', [x1 - 0.2, z], d === 3 ? rows : d === 2 ? rows.filter((_, i) => [0, 7, 11, 12, 14, 15, 16, 18, 19, 22, 24, 26].includes(i)) : [rows[0], rows[11], rows[15], rows[22], rows[26]], pick(d, 4, 5, 6, 12), d > 1 ? BASALT : BROWN);
  }
  const at = [-105.5, zc];
  const s = rect(at[0] - 6.4, at[1] - 6.4, at[0] + 6.4, at[1] + 6.4);
  mould(out, 'stone', s, [[0, 14.3], [0, 17.2]], PLASTER, { top: true, topColor: EDGE });
  if (d > 1)
    for (const G of faces(s)) {
      const n = d === 3 ? 7 : 4;
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * 12.8) / n;
        pane(out, 'dark', G, arch({ u, half: d === 3 ? 0.55 : 1, low: 14.6, spring: 15.6, rise: 0.6 }, 1), 0.1, DARK);
        leaf(out, 'stone', G, u, 17.15, d === 3 ? 1.25 : 2.2, 1.3, -0.3, 0, EDGE, 2);
      }
      const [x, , z] = G.P(0, 0, 0);
      turn(out, 'stone', [x, z], [[14.3, 0.45], [18.6, 0.38], [18.8, 0.6], [19.6, 0.45], [20.6, 0]], d === 3 ? 6 : 4, LEAF);
    }
  turn(out, 'dome', at, [[17, 4.7], ...onion(18, 5.35, 7, pick(d, 2, 3, 5, 9), { foot: 0.9, belly: 0.36 })], pick(d, 8, 8, 16, 28), d > 1 ? SCREEN : SCREEN);
  if (d > 1) leaves(out, 'dome', at, 4.85, 17.2, 1.9, d === 3 ? 32 : 14, LEAF, d, { lean: 0.35, deep: 0.4 });
  if (d) spike(out, 'dome', at, 24.9, 1.5, 0.12, EAVE);
}

/** The unfinished gatehouse with its round corner shafts and low dome. */
function gatehouse(out, d) {
  const [x0, z0, x1, z1] = [-12.5, 126.3, 12.9, 149.4],
    c = (x0 + x1) / 2;
  box(out, 'pave', x0 - 2, -1.6, z0 - 3.5, x1 + 2, 0.5, z1 + 3.5, PAVE);
  const ring = rect(x0 + 0.8, z0 + 0.8, x1 - 0.8, z1 - 0.8);
  mould(out, 'stone', ring, d > 1 ? [[0.2, 0.3], [0.2, 1.4], [0, 1.5], [0, 12.1]] : [[0, 0.3], [0, 12.1]], BROWN);
  mould(out, 'stone', ring, d === 3 ? [[0, 11.4], [0.25, 11.5], [1.4, 12.5], [1.4, 12.8], [0, 13.3], [0, 13.6]] : [[0, 11.6], [1.4, 12.6], [0, 13.6]], EAVE, { top: true, topColor: SCREEN });
  faces(ring).forEach((F) => {
    const o = F.P(0, 0, 0),
      p = F.P(0, 0, 1);
    const front = Math.abs(p[2] - o[2]) > 0.9;
    const m = F.length / 2;
    if (front) fbox(out, 'stone', F, m - 3.3, m + 3.3, 0.3, 13, -0.2, 0.8, BROWN);
    const list = front
      ? [[m, 1.45, 0.6, 4.1, 0.8], [m, 1.45, 8, 9.9, 0.8], ...[-8, -4.9, 4.9, 8].flatMap((u) => [[m + u, 1.1, 1.5, 3.7, 0], [m + u, 1.1, 7.6, 8.9, 0]])]
      : [-7, 0, 7].flatMap((u) => [[m + u, 1.3, 1.5, 3.9, 0], [m + u, 1.3, 7.6, 9, 0]]);
    if (d)
      for (const [u, half, low, spring, at] of d === 1 ? list.filter((_, i) => i % 2 === 0 || front) : list) {
        const a = { u, half, low, spring, rise: half * 0.95 };
        pane(out, 'dark', F, arch(a, d === 3 ? 4 : 1), at + 0.1, low > 6 ? rgb('a3814f') : GRILLE);
        if (d === 3) archivolt(out, 'stone', F, a, 0.28, 4, at + 0.16, EDGE);
      }
    if (d === 3) {
      fbox(out, 'stone', F, 0, F.length, 6.5, 6.8, 0, 0.18, SCREEN);
      if (front) for (const u of [m - 3.2, m + 3.2]) turn(out, 'stone', [F.P(u, 0, 0.8)[0], F.P(u, 0, 0.8)[2]], [[0.3, 0.5], [1.6, 0.32], [12.2, 0.32], [13, 0.6]], 6, BROWN);
    }
  });
  if (d)
    for (const x of [x0 + 1, x1 - 1])
      for (const z of [z0 + 1, z1 - 1])
        turn(out, 'stone', [x, z], d === 3 ? [[0.3, 1.5], [1.8, 1.5], [2.1, 1.3], [2.6, 1.35], [3.2, 0.95], [6.6, 0.9], [6.8, 1.15], [7.4, 1.15], [7.6, 0.9], [11, 0.9], [11.8, 1.2], [12.9, 1.3], [13.2, 0]] : [[0.3, 1.4], [3, 0.95], [11, 0.9], [12.9, 1.3], [13.2, 0]], pick(d, 4, 5, 8, 12), BROWN);
  turn(out, 'dome', [c, (z0 + z1) / 2], [[13.4, 4.9], [14, 4.8], [15, 4], [15.8, 2.6], [16.2, 1], [16.4, 0]].filter((_, i) => d > 1 || i % 2 === 0 || i === 5), pick(d, 6, 8, 12, 20), DOME);
}

/** The whole group in plain blocks, for the farthest view. */
function far(out) {
  box(out, 'stone', -W, -1.2, -W, W, 32.6, W, PLASTER);
  mould(out, 'stone', rect(-W, -W, W, W), [[0, 24.6], [3.2, 25], [0, 27.2]], EAVE);
  for (const F of faces(rect(-W, -W, W, W))) pane(out, 'stone', F, arch({ u: W, half: 7.4, low: 2, spring: 8.6, rise: 9.6 }, 1), 0.3, SCREEN);
  dome(out, 0);
  for (const x of [-T, T])
    for (const z of [-T, T]) {
      mould(out, 'stone', octagon([x, z], 4.4), [[0, -1.2], [0, 35.4], [-1.2, 35.6], [-1.2, 39.8]], EDGE);
      turn(out, 'dome', [x, z], [[39.7, 2.9], [42, 3.1], [44, 1.9], [46, 0]], 6, DOME);
    }
  box(out, 'pave', -38, -1.2, -38, 38, B, 38, PAVE);
  const [a, b, c, e] = TANKS[0];
  for (const r of [[-94, -23, -38, b], [-94, e, -38, 21], [-94, b, a, e], [c, b, -38, e]]) box(out, 'pave', r[0], -1.4, r[1], r[2], B, r[3], PAVE);
  for (const [x0, z0, x1, z1, y] of TANKS.slice(1)) for (const r of [[x0 - 1.6, z0 - 1.6, x1 + 1.6, z0], [x0 - 1.6, z1, x1 + 1.6, z1 + 1.6], [x0 - 1.6, z0, x0, z1], [x1, z0, x1 + 1.6, z1]]) box(out, 'pave', r[0], -1.4, r[1], r[2], y, r[3], PAVE);
  for (const t of TANKS) tank(out, [...t.slice(0, 5), 0, t[6], 0], 0);
  box(out, 'stone', -115, -1.2, -19.9, -96, 14.2, 16.3, BROWN);
  box(out, 'dark', -96, 2, -17.6, -95.8, 9, 14, GRILLE);
  for (const z of [-19.5, 15.9]) turn(out, 'stone', [-96.2, z], [[-1, 1.1], [15, 1.1], [24, 0.9], [26, 0]], 4, BASALT);
  turn(out, 'dome', [-105.5, -1.8], [[14, 5.2], [20, 5.4], [23.5, 3.2], [25.4, 0]], 8, SCREEN);
  box(out, 'stone', -12.5, -1.6, 126.3, 12.9, 13.4, 149.4, BROWN);
  turn(out, 'dome', [0.2, 137.8], [[13.3, 4.9], [15.4, 3.4], [16.4, 0]], 6, DOME);
}

function build(out, d) {
  if (!d) return far(out);
  tomb(out, d);
  platform(out, d);
  mosque(out, d);
  gatehouse(out, d);
}
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['stone', 'dome', 'dark', 'pave'];
export { raw };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
