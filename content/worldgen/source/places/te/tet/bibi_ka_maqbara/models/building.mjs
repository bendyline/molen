/**
 * Bibi Ka Maqbara at Aurangabad: the tomb of Dilras Banu Begum, wife of Aurangzeb, of about 1660, a smaller and taller
 * cousin of the Taj Mahal. The white tomb with its marble dome stands between four minarets on an arcaded terrace, with
 * a low mosque on the terrace's west side and a walled walk with a fountain channel leading to it from the south.
 *
 * Plan from the map; heights from a frontal telephoto picture whose distance follows from the mapped spacing of the four
 * minarets. X runs along the south front, Z towards the gatehouse; the origin is the middle of the dome, Y = 0 the
 * garden and 5.2 the terrace.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, pointedArch, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  marble: { slot: 'roof', graph: 'stone_marble', roughness: 0.6 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.4, metalness: 0.6 },
  pave: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
};
const WHITE = rgb('e9e0d0'),
  SHADE = rgb('d6cab5'),
  RELIEF = rgb('dfd3bf'),
  STAIN = rgb('9c9182'),
  MARBLE = rgb('ebe4d8'),
  RED = rgb('6b4036'),
  BASALT = rgb('4c4039'),
  GOLD = rgb('b8893c'),
  DARK = rgb('2a211c'),
  JALI = rgb('9d9486'),
  FLAGS = rgb('8f6a60'),
  CHANNEL = rgb('a49a90'),
  SCREEN = rgb('c9a08a'),
  EARTH = rgb('8b8455'),
  WATER = rgb('5b6a58');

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

/** A small bell or merlon: a four- or six-sided bud. */
const knob = (out, slot, at, y, r, h, sides, color, waist = false) =>
  turn(out, slot, at, waist ? [[y - 0.05, r], [y + h * 0.5, r * 0.85], [y + h, 0]] : [[y - 0.05, r * 1.15], [y + h, 0]], sides, color, {
    rotation: Math.PI / sides,
  });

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

/**
 * A chhatri: an open pavilion of n sides and apothem r standing at height y. Its posts carry arched panels up to y + h, a sloping
 * eave, a neck and a dome of radius R and height H with a finial of height tip. `look` is {slot, roof (slot), post, eave, neck, dome, tip, dark, darkSlot}.
 */
function kiosk(out, at, y, { n = 8, r, h, reach = 0.5, neck = 0.6, R, H, tip = 1, turn: rot = Math.PI / n, post = 0.16, foot = 0.9, belly = 0.34 }, d, look) {
  const { slot, roof = slot, post: stone, eave = stone, neck: ring = stone, dome, tip: metal, dark, darkSlot = slot } = look;
  const plan = ngon(at, r / Math.cos(Math.PI / n), n, rot),
    top = y + h;
  if (d < 2) mould(out, darkSlot, scaled(plan, at, 0.86), [[0, y - 0.05], [0, top]], dark);
  else {
    for (const F of faces(plan)) {
      const L = F.length,
        a = { u: L / 2, half: L / 2 - post * 1.3, low: y + h * 0.62, spring: y + h * 0.66, rise: h * 0.2 };
      const q = F.P(0, 0, -post);
      turn(out, slot, [q[0], q[2]], d === 3 ? [[y - 0.05, post * 1.5], [y + h * 0.12, post * 1.4], [y + h * 0.14, post], [y + h * 0.58, post * 0.9], [y + h * 0.66, post * 1.5]] : [[y - 0.05, post * 1.1], [y + h * 0.7, post * 1.1]], d === 3 ? 6 : 4, stone);
      if (d === 2) {
        fbox(out, slot, F, 0, L, y + h * 0.7, top, -post * 1.6, 0, stone, { bottom: true });
        continue;
      }
      const hole = arch(a, 3),
        G = facade([F.P(L, 0, -post * 2)[0], F.P(L, 0, -post * 2)[2]], [-F.along[0], -F.along[1]]);
      pierced(out, slot, F, [0, L], [y + h * 0.62, top], [hole], 0, stone);
      pierced(out, slot, G, [0, L], [y + h * 0.62, top], [hole], 0, stone);
      reveal(out, slot, F, hole, 0, -post * 2, stone);
      for (const [p, q2] of [[0, L / 2 - a.half], [L / 2 + a.half, L]]) quad4(out, slot, F.P(p, a.low, -post * 2), F.P(q2, a.low, -post * 2), F.P(q2, a.low, 0), F.P(p, a.low, 0), stone);
    }
  }
  if (d > 1) star(out, slot, plan, at, top - 0.02, dark, false);
  mould(out, slot, plan, d === 3 ? [[-0.02, top - 0.05], [reach, top - 0.16 * Math.min(1, reach)], [reach, top + 0.05], [0.03, top + 0.32]] : d === 2 ? [[-0.02, top - 0.05], [reach, top - 0.02], [0.03, top + 0.32]] : [[-0.1, top - 0.05], [reach, top], [0, top + 0.32]], eave, { top: true });
  const s = n === 4 ? 1.18 : 1.04,
    base = top + 0.28 + neck;
  turn(out, slot, at, d === 3 ? [[top + 0.2, r * s * 0.94], [base - 0.16, r * s * 0.94], [base - 0.12, r * s], [base, r * s]] : [[top + 0.2, r * s * 0.96], [base, r * s * 0.96]], pick(d, 5, 6, 8, 16), ring);
  turn(out, roof, at, onion(base, R, H, pick(d, 2, 3, 5, 9), { foot, belly }), pick(d, 5, 6, 8, 16), dome);
  if (d) finial(out, slot, at, base + H, tip, d, metal);
}

/** A gilded spike over a dome: beads of falling size and a long point. */
function finial(out, slot, at, y, h, detail, color) {
  if (detail < 2) return turn(out, slot, at, [[y - 0.1, h * 0.06], [y + h, 0]], 4, color);
  if (detail === 2) return turn(out, slot, at, [[y - 0.1, h * 0.04], [y + h * 0.2, h * 0.1], [y + h * 0.34, h * 0.03], [y + h, 0]], 5, color);
  const b = (c, r) => [[y + h * (c - r * 0.85), h * 0.016], [y + h * (c - r * 0.45), h * r * 0.86], [y + h * c, h * r], [y + h * (c + r * 0.45), h * r * 0.86], [y + h * (c + r * 0.85), h * 0.016]];
  turn(out, slot, at, [[y - 0.08, h * 0.05], [y + h * 0.05, h * 0.035], [y + h * 0.09, h * 0.016], ...b(0.21, 0.09), ...b(0.42, 0.06), [y + h * 0.53, h * 0.018], [y + h * 0.6, h * 0.045], [y + h, 0]], 8, color);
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

const P = 5.2, // the terrace
  E = 27.6, // half the terrace; the minarets stand on its corners
  W = 10.95; // the tomb's walls
const box = (out, slot, x0, y0, z0, x1, y1, z1, color, bottom = false) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
const octagon = (at, apothem) => ngon(at, apothem / Math.cos(Math.PI / 8), 8, Math.PI / 8);
const LOOK = { slot: 'plaster', roof: 'marble', post: WHITE, eave: STAIN, neck: SHADE, dome: MARBLE, tip: GOLD, dark: DARK, darkSlot: 'dark' };

/** One front of the tomb: the tall middle with its cusped arch between two storeys of niches. */
function front(out, F, d) {
  const c = W,
    w = 5.87,
    y0 = P;
  const great = { u: c, half: 4, low: y0 + 0.6, spring: y0 + 8, rise: 4.85 };
  if (d < 2) {
    flat(out, 'plaster', F, 0, 2 * W, P, P + 12.2, 0, WHITE);
    fbox(out, 'plaster', F, c - w, c + w, P, P + 15.9, -3, 0.45, WHITE);
    pane(out, 'plaster', F, arch({ ...great, rise: 4.5 }, 2), 0.6, SHADE);
    if (d) {
      pane(out, 'dark', F, arch({ u: c, half: 1.2, low: P + 0.6, spring: P + 3.2, rise: 1.4 }, 1), 0.75, JALI);
      for (const k of [-1, 1]) for (const y of [0.6, 5.8]) pane(out, 'dark', F, arch({ u: c + k * 7.88, half: 0.8, low: P + y, spring: P + y + 1.9, rise: 0.5 }, 1), 0.12, STAIN);
    }
    return;
  }
  // side bays
  for (const k of [-1, 1]) {
    const u = c + k * 7.88,
      a = k < 0 ? 0 : c + w,
      b = k < 0 ? c - w : 2 * W;
    const holes = [
      { u, half: 1.37, low: y0 + 0.6, spring: y0 + 3.3, rise: 1.4 },
      { u, half: 1.37, low: y0 + 5.75, spring: y0 + 8.15, rise: 1.4 },
    ];
    for (const [i, h] of holes.entries()) {
      const [lo, hi] = i ? [y0 + 5.2, y0 + 11.2] : [y0, y0 + 5.2];
      const line = d === 3 ? cusped(h, 5, 0.07) : arch(h, 2);
      pierced(out, 'plaster', F, [a, b], [lo, hi], [line], 0, WHITE);
      reveal(out, 'plaster', F, line, 0, -1, SHADE);
      pane(out, 'plaster', F, line, -1, RELIEF);
      const door = i ? [h.low, y0 + 7.45] : [h.low, y0 + 2.75];
      if (d === 3) fbox(out, 'plaster', F, u - 0.85, u + 0.85, door[0], door[1] + 0.12, -1, -0.93, WHITE);
      flat(out, 'dark', F, u - 0.72, u + 0.72, door[0], door[1], -0.88, DARK);
      if (i) fbox(out, 'dark', F, u - 1.37, u + 1.37, h.low, h.low + 0.62, -0.22, 0.06, RED);
      if (d === 3) {
        // the raised frame round each niche
        const t = h.spring + h.rise + 0.5;
        fbox(out, 'plaster', F, u - 1.8, u + 1.8, t, t + 0.16, 0, 0.09, SHADE);
        for (const s of [-1, 1]) fbox(out, 'plaster', F, u + s * 1.72 - 0.08, u + s * 1.72 + 0.08, h.low, t, 0, 0.09, SHADE);
      }
    }
    // cornice and carved parapet
    fbox(out, 'plaster', F, a, b, y0 + 11.15, y0 + 11.4, 0, 0.32, STAIN, { bottom: true });
    fbox(out, 'plaster', F, a, b, y0 + 11.4, y0 + 12.2, -0.35, 0.02, WHITE);
    if (d === 3)
      for (let i = 0; i < 5; i++) {
        const v = a + ((i + 0.5) * (b - a)) / 5,
          r = 0.3;
        fan(out, 'plaster', [F.P(v - r, y0 + 11.8, 0.08), F.P(v, y0 + 11.52, 0.08), F.P(v + r, y0 + 11.8, 0.08), F.P(v, y0 + 12.08, 0.08)], STAIN);
      }
  }
  // the tall middle
  const D = 0.45,
    H = y0 + 15.2;
  const line = d === 3 ? cusped(great, 10, 0.045) : arch(great, 4);
  pierced(out, 'plaster', F, [c - w, c + w], [P, H], [line], D, WHITE);
  for (const [u, a, b] of [[c - w, -W + 5.8, D], [c + w, D, -W + 5.8]]) {
    quad4(out, 'plaster', F.P(u, P, Math.min(a, b) < -1 && a < b ? 0 : D), F.P(u, P, a < b ? D : 0), F.P(u, P + 11.2, a < b ? D : 0), F.P(u, P + 11.2, a < b ? 0 : D), SHADE);
    quad4(out, 'plaster', F.P(u, P + 11.2, a), F.P(u, P + 11.2, b), F.P(u, H, b), F.P(u, H, a), WHITE);
  }
  // the niche narrows to a flat back with the door
  const small = line.map(([u, y]) => [c + (u - c) * 0.62, y < y0 + 0.7 ? y : y0 + 0.6 + (y - y0 - 0.6) * 0.84]);
  splay(out, 'plaster', F, line, small, D, -2.9, SHADE);
  pane(out, 'plaster', F, small, -2.9, RELIEF);
  const door = { u: c, half: 1.15, low: y0 + 0.6, spring: y0 + 3.4, rise: 1.4 };
  pane(out, 'dark', F, arch(door, d === 3 ? 4 : 2), -2.78, JALI);
  flat(out, 'dark', F, c - 0.62, c + 0.62, y0 + 0.6, y0 + 2.6, -2.68, DARK);
  pane(out, 'dark', F, arch({ u: c, half: 0.4, low: y0 + 6, spring: y0 + 7.2, rise: 0.45 }, 1), -2.78, JALI);
  if (d === 3) {
    archivolt(out, 'plaster', F, door, 0.25, 4, -2.72, WHITE);
    fbox(out, 'plaster', F, c - 2.45, c + 2.45, y0 + 7.95, y0 + 8.12, -2.9, -2.76, WHITE);
    fbox(out, 'plaster', F, c - 2.45, c + 2.45, y0 + 5.2, y0 + 5.32, -2.9, -2.76, WHITE);
    for (const k of [-2, -1, 1, 2]) for (const y of [0.8, 5.6]) flat(out, 'plaster', F, c + k * 0.5 * 2 + (k > 0 ? 0.45 : -0.45) - 0.32, c + k + (k > 0 ? 0.45 : -0.45) + 0.32, y0 + y, y0 + y + (y > 3 ? 2 : 3.6), -2.82, SHADE);
    // carved frame of the arch
    for (const [a, b, y, Y] of [[c - 4.55, c + 4.55, 13.15, 13.35], [c - 4.55, c - 4.35, 0.7, 13.15], [c + 4.35, c + 4.55, 0.7, 13.15]]) fbox(out, 'plaster', F, a, b, y0 + y, y0 + Y, D, D + 0.09, SHADE);
  }
  // cornice and merlons
  fbox(out, 'plaster', F, c - w - 0.2, c + w + 0.2, H, H + 0.28, -0.4, D + 0.32, STAIN, { bottom: true });
  const n = d === 3 ? 15 : 9;
  for (let i = 0; i < n; i++) leaf(out, 'plaster', F, c - w + 0.35 + ((i + 0.5) * (2 * w - 0.7)) / n, H + 0.26, d === 3 ? 0.72 : 1.15, 1.1, D - 0.4, D - 0.1, WHITE, d);
  // slender shafts at its edges
  for (const k of [-1, 1]) {
    const q = F.P(c + k * w, 0, D),
      s = (r) => r.map(([y, a]) => [P + y, a]);
    turn(out, 'plaster', [q[0], q[2]], s(d === 3 ? [[0.5, 0.36], [1.5, 0.34], [1.6, 0.22], [5, 0.22], [5.05, 0.3], [5.2, 0.3], [5.25, 0.22], [8, 0.22], [8.05, 0.3], [8.2, 0.3], [8.25, 0.22], [15.3, 0.21], [15.6, 0.32], [15.8, 0.19], [18.1, 0.16], [18.2, 0.28], [18.5, 0.28], [18.7, 0.12], [19.4, 0]] : [[0.5, 0.3], [2, 0.22], [18.2, 0.2], [18.4, 0.28], [19.4, 0]]), d === 3 ? 8 : 4, WHITE);
  }
}

/** A square tower on a corner of the tomb, turning into a slim shaft with a dark kiosk. */
function cornerTower(out, at, d) {
  const h = 0.76,
    sq = rect(at[0] - h, at[1] - h, at[0] + h, at[1] + h);
  mould(out, 'plaster', sq, d === 3 ? [[0.62, P - 0.1], [0.62, P + 0.45], [0.5, P + 0.6], [0.45, P + 0.95], [0.12, P + 1.75], [0.24, P + 1.85], [0.24, P + 2], [0, P + 2.1], [0, P + 11.15], [0.32, P + 11.2], [0.32, P + 11.4], [0.03, P + 11.45], [0.03, P + 12.2]] : d === 2 ? [[0.55, P - 0.1], [0.55, P + 0.7], [0, P + 2], [0, P + 11.2], [0.3, P + 11.3], [0, P + 11.5], [0, P + 12.2]] : [[0.2, P - 0.1], [0, P + 12.2]], WHITE, { top: true });
  if (d === 3)
    for (const F of faces(sq)) {
      const n = 7;
      // climbing lozenges
      for (let i = 0; i < n; i++) {
        const y = P + 2.4 + i * 1.22;
        fan(out, 'plaster', [F.P(h - 0.42, y + 0.61, 0.06), F.P(h, y, 0.06), F.P(h + 0.42, y + 0.61, 0.06), F.P(h, y + 1.22, 0.06)], RELIEF);
      }
    }
  const o = octagon(at, 0.62);
  mould(out, 'plaster', o, d === 3 ? [[0.1, P + 12.1], [0.05, P + 13.2], [0, P + 13.6], [-0.04, P + 18], [0.1, P + 18.1], [0.1, P + 18.35], [0, P + 18.5], [0.12, P + 18.9], [0.5, P + 19.5], [0.5, P + 19.75]] : d === 2 ? [[0.08, P + 12.1], [0, P + 13.4], [0, P + 18.6], [0.5, P + 19.5], [0.5, P + 19.75]] : [[0, P + 12], [0, P + 18.6], [0.5, P + 19.7]], WHITE, { top: true });
  kiosk(out, at, P + 19.75, { n: 4, r: 0.74, h: 1.9, reach: 0.34, neck: 0.75, R: 0.86, H: 0.95, tip: 1.3, post: 0.11, foot: 0.98, belly: 0.2 }, d, { ...LOOK, slot: 'dark', post: BASALT, eave: BASALT, neck: BASALT, tip: GOLD });
}

/** The marble dome on its moulded drum, with the ring of petals under the finial. */
function dome(out, d) {
  const y = (list) => list.map(([a, r]) => [P + a, r]);
  const n = pick(d, 10, 16, 28, 56);
  turn(out, 'plaster', [0, 0], y(d === 3 ? [[15.2, 5.75], [18.4, 5.75], [18.45, 5.95], [18.7, 5.95], [18.75, 5.8], [18.95, 6.05], [19.25, 6.05], [19.3, 5.85], [19.7, 5.85], [19.75, 5.98], [19.95, 5.98], [20, 5.85], [20.2, 5.85]] : [[15.2, 5.75], [18.6, 5.75], [19, 6.05], [20.2, 5.85]]), n, SHADE);
  const rows = [[20.15, 5.85], [20.5, 6.2], [21.1, 6.52], [21.8, 6.65], [22.7, 6.55], [23.6, 6.22], [24.5, 5.68], [25.4, 4.95], [26.2, 4.15], [26.9, 3.35], [27.15, 2.9]];
  turn(out, 'marble', [0, 0], y(d === 3 ? rows : rows.filter((_, i) => (d === 2 ? i % 2 === 0 : i === 0 || i === 3 || i === 6 || i === 10))), n, MARBLE);
  if (d > 1) {
    const m = d === 3 ? 28 : 14;
    turn(out, 'marble', [0, 0], y(d === 3 ? [[26.85, 3.2], [27.1, 3.55], [27.35, 3.45], [28.1, 2.05], [28.7, 1.05], [29.2, 0.45], [29.3, 0]] : [[26.9, 3.3], [27.3, 3.4], [28.2, 1.8], [29.2, 0.4], [29.3, 0]]), m, WHITE);
    if (d === 3)
      for (let i = 0; i < 28; i++) {
        const a = ((i + 0.5) / 28) * TAU;
        knob(out, 'marble', [3.52 * Math.cos(a), 3.52 * Math.sin(a)], P + 27, 0.24, 0.5, 4, MARBLE);
      }
  } else turn(out, 'marble', [0, 0], y([[27, 3.4], [29.2, 0.4], [29.3, 0]]), 8, WHITE);
  if (d) finial(out, 'metal', [0, 0], P + 29.2, 6.5, d, GOLD);
}

function tomb(out, d) {
  const plan = rect(-W, -W, W, W);
  mould(out, 'plaster', plan, d === 3 ? [[0.95, P - 0.1], [0.95, P + 0.3], [0.75, P + 0.36], [0.75, P + 0.6]] : [[0.8, P - 0.1], [0.8, P + 0.6]], SHADE, { top: true });
  for (const F of faces(plan)) front(out, F, d);
  // flat roof of the corners, higher roof of the cross behind the four fronts
  lid(out, 'plaster', plan, P + 11.9, STAIN);
  const w = 5.8,
    H = P + 15.3;
  lid(out, 'plaster', [[-w, W], [w, W], [w, w], [W, w], [W, -w], [w, -w], [w, -W], [-w, -W], [-w, -w], [-W, -w], [-W, w], [-w, w]], H, STAIN);
  if (d < 2)
    for (const F of faces([[-w, W], [w, W], [w, w], [W, w], [W, -w], [w, -w], [w, -W], [-w, -W], [-w, -w], [-W, -w], [-W, w], [-w, w]])) flat(out, 'plaster', F, 0, F.length, P + 11.8, H, 0, WHITE);
  dome(out, d);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      cornerTower(out, [x * 10.65, z * 10.65], d);
      kiosk(out, [x * 7.95, z * 7.95], P + 12, { r: 2.02, h: 4.05, reach: 0.45, neck: 1.35, R: 2.34, H: 3.5, tip: 2, post: 0.19, foot: 0.86, belly: 0.3 }, d, LOOK);
    }
}

/** A minaret: a tapering octagon in three stages with two balconies and an open kiosk. */
function minaret(out, at, d) {
  const o = octagon(at, 2.37),
    y = (list) => list.map(([r, a, c]) => [r, P + a, c]);
  if (d === 3) {
    mould(out, 'plaster', o, y([[0.13, -0.1], [0.13, 6.2], [0.26, 6.28], [0.26, 6.45], [0.02, 6.55], [-0.03, 11.1], [0.12, 11.16, SHADE], [0.12, 11.36, SHADE], [-0.03, 11.45], [-0.01, 11.75], [0.12, 12.05, SHADE], [0.5, 12.4, SHADE], [0.86, 12.6, SHADE], [0.86, 12.85, STAIN]]), WHITE, { top: true, topColor: FLAGS });
    mould(out, 'plaster', o, y([[-0.1, 12.8], [-0.2, 17.65], [0.02, 17.75, SHADE], [0.02, 17.95, SHADE], [-0.2, 18.05], [-0.3, 22.25], [-0.14, 22.32, SHADE], [-0.14, 22.5, SHADE], [-0.3, 22.6], [-0.28, 22.85], [-0.12, 23.15, SHADE], [0.22, 23.65, SHADE], [0.46, 23.9, SHADE], [0.46, 24.25, STAIN]]), WHITE, { top: true, topColor: FLAGS });
  } else if (d === 2) {
    mould(out, 'plaster', o, y([[0.1, -0.1], [0.1, 6.2], [0.24, 6.4], [0, 6.6], [-0.03, 11.7], [0.86, 12.55, SHADE], [0.86, 12.85, STAIN]]), WHITE, { top: true, topColor: FLAGS });
    mould(out, 'plaster', o, y([[-0.1, 12.8], [-0.2, 17.6], [0, 17.85, SHADE], [-0.2, 18.1], [-0.3, 22.8], [0.46, 23.9, SHADE], [0.46, 24.25, STAIN]]), WHITE, { top: true, topColor: FLAGS });
  } else mould(out, 'plaster', o, y([[0.1, -0.1], [-0.02, 11.7], [0.86, 12.6, SHADE], [0.86, 13.4, BASALT], [-0.1, 13.42, BASALT], [-0.3, 22.8], [0.46, 23.9, SHADE], [0.46, 24.9, BASALT]]), WHITE, { top: true, topColor: FLAGS });
  if (d > 1) {
    lattice(out, 'dark', octagon(at, 3.18), P + 12.83, 0.72, d, [RED, BASALT], { step: 1.3, thick: 0.12 });
    lattice(out, 'dark', octagon(at, 2.78), P + 24.22, 0.72, d, [RED, BASALT], { step: 1.15, thick: 0.12 });
    const F = faces(o)[0];
    for (const f of faces(o).filter((_, i) => i % 2 === 0)) for (const a of [9.4, 15.6, 20.6]) flat(out, 'dark', f, F.length / 2 - 0.14, F.length / 2 + 0.14, P + a, P + a + 0.5, a > 14 ? -0.08 : 0.08, DARK);
    pane(out, 'dark', faces(o)[1], arch({ u: F.length / 2, half: 0.42, low: P + 0.1, spring: P + 1.7, rise: 0.3 }, 1), 0.2, DARK);
  }
  kiosk(out, at, P + 24.25, { r: 1.84, h: 3.35, reach: 0.7, neck: 1.15, R: 1.88, H: 2.85, tip: 2.3, post: 0.17, foot: 0.93, belly: 0.3 }, d, { ...LOOK, tip: BASALT });
}

/** The arcaded terrace with its bastions, railing and basins. */
function terrace(out, d) {
  const plan = rect(-E, -E, E, E);
  lid(out, 'pave', plan, P, FLAGS);
  const sides = faces(plan);
  if (d < 2) mould(out, 'plaster', plan, [[0, -1.2], [0, P]], SHADE);
  sides.forEach((F) => {
    const L = F.length,
      c = L / 2,
      n = 19,
      q = 2.58;
    const south = F.normal[1] > 0.5;
    const at = Array.from({ length: n }, (_, i) => ({ i, u: c + (i - 9) * q, half: 0.98, low: 0.35, spring: 2.55, rise: 0.98 }));
    // on the garden front most arches are blind; the other sides are open arcades
    const open = (i) => !south || [3, 4, 14, 15, 16].includes(i);
    if (d < 2) {
      if (d) for (const a of at.filter(({ i }) => i % 2 === 0)) pane(out, 'dark', F, arch({ ...a, half: 1.15 }, 1), 0.12, south && !open(a.i) ? STAIN : DARK);
      return;
    }
    const holes = at.map((a) => (d === 3 && south ? cusped(a, 4, 0.09) : arch(a, d === 3 ? 3 : 1)));
    pierced(out, 'plaster', F, [0, L], [-1.2, P - 0.75], holes, 0, WHITE);
    holes.forEach((h, i) => {
      const deep = open(i) ? -1.1 : -0.35;
      if (d === 3 || open(i)) reveal(out, 'plaster', F, h, 0, deep, SHADE);
      pane(out, open(i) ? 'dark' : 'plaster', F, h, d === 3 || open(i) ? deep : -0.35, open(i) ? DARK : RELIEF);
      if (d === 2 && !open(i)) reveal(out, 'plaster', F, h, 0, -0.35, SHADE);
      if (south && [6, 9, 12].includes(i)) fbox(out, 'dark', F, at[i].u - 0.55, at[i].u + 0.55, 0.35, 2.5, deep, deep + 0.1, RED);
      if (d === 3) {
        fbox(out, 'plaster', F, at[i].u + q / 2 - 0.09, at[i].u + q / 2 + 0.09, 0.2, P - 0.8, 0, 0.1, SHADE);
        fbox(out, 'plaster', F, at[i].u - 0.9, at[i].u + 0.9, P - 1.42, P - 1.34, 0, 0.07, SHADE);
      }
    });
    for (const [y, Y, o] of [[P - 0.75, P - 0.55, 0.12], [P - 0.55, P - 0.32, 0.36], [P - 0.32, P, 0.42]]) fbox(out, y > P - 0.4 ? 'dark' : 'plaster', F, 0, L, y, Y, -0.3, o, y > P - 0.4 ? RED : SHADE, { bottom: true });
  });
  // bastions under the minarets
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const at = [x * 27.5, z * 27.5];
      mould(out, 'plaster', octagon(at, 3.1), d > 1 ? [[0.25, -1.2], [0.25, 0.5], [0, 0.6], [0, P - 1.1], [0.62, P - 0.4, SHADE], [0.66, P + 0.02, RED]] : [[0, -1.2], [0, P - 1], [0.62, P + 0.02, SHADE]], WHITE, { top: true, topColor: FLAGS, topSlot: 'pave' });
      if (d > 1) lattice(out, 'dark', octagon(at, 3.68), P, 0.62, d, [RED, BASALT], { step: 1.5, thick: 0.14, skip: (F) => F.normal[0] * x + F.normal[1] * z < 0.1 || d < 3 && F.normal[0] * x + F.normal[1] * z < 0.5 });
    }
  if (d > 1)
    for (const F of sides) {
      fbox(out, 'dark', F, 3.4, F.length - 3.4, P - 0.02, P + 0.58, -0.05, 0.12, RED);
      if (d === 3) for (let i = 0; i <= 22; i++) fbox(out, 'dark', F, 3.4 + (i * (F.length - 6.8)) / 22 - 0.12, 3.4 + (i * (F.length - 6.8)) / 22 + 0.12, P - 0.02, P + 0.7, -0.1, 0.2, BASALT);
    }
  if (d > 1)
    for (const [x, z] of [[0, 19.5], [0, -19.5], [19.5, 0]]) {
      box(out, 'marble', x - 1.9, P - 0.1, z - 1.9, x + 1.9, P + 0.38, z + 1.9, WHITE);
      box(out, 'dark', x - 1.5, P, z - 1.5, x + 1.5, P + 0.44, z + 1.5, WATER);
    }
}

/** The low mosque along the terrace's west side: jali windows on its ends, cusped arches to the tomb, two small kiosks. */
function mosque(out, d) {
  const ring = [[-27.4, 20.3], [-20.2, 20.3], [-20.2, 11.5], [-17.4, 11.5], [-17.4, -11.5], [-20.2, -11.5], [-20.2, -20.8], [-27.4, -20.8]];
  if (d) mould(out, 'plaster', ring, [[0.25, P - 0.1], [0.25, P + 0.8]], SHADE, { top: true });
  const y0 = P + 0.8;
  const holesFor = (F) => {
    const c = F.length / 2,
      n = F.normal;
    if (n[0] < -0.5) return [];
    const a = (u, half, spring, fill) => ({ u, half, low: y0 + 0.1, spring: P + spring, rise: half * 1.05, fill });
    if (Math.abs(n[1]) > 0.5) return F.length > 5 ? [a(c - 1.75, 1.15, 3.1, JALI), a(c + 1.75, 1.15, 3.1, JALI)] : [a(c, 0.85, 2.9)];
    if (F.length > 15) return [-2, -1, 0, 1, 2].map((i) => a(c + i * 4.1, 1.45, 2.9));
    return [-1, 0, 1].map((i) => a(c + i * 2.75, 1.1, 3));
  };
  for (const F of faces(ring)) {
    const list = d ? holesFor(F) : [];
    if (d < 2 || !list.length) {
      flat(out, 'plaster', F, 0, F.length, d ? y0 : P - 0.1, P + 5.7, 0, WHITE);
      for (const a of list) pane(out, 'dark', F, arch({ ...a, half: a.half * 1.05 }, 1), 0.12, a.fill ?? DARK);
      continue;
    }
    const holes = list.map((a) => (d === 3 ? cusped(a, 4, 0.09) : arch(a, 2)));
    pierced(out, 'plaster', F, [0, F.length], [y0, P + 5.7], holes, 0, WHITE);
    holes.forEach((h, i) => {
      const deep = list[i].fill ? -0.25 : -1.6;
      reveal(out, 'plaster', F, h, 0, deep, SHADE);
      pane(out, 'dark', F, h, deep, list[i].fill ?? DARK);
      if (d === 3 && list[i].fill) for (const [a, b, y, Y] of [[-0.62, -0.5, 0, 2.6], [0.5, 0.62, 0, 2.6], [-1.12, 1.12, 1.5, 1.62]]) fbox(out, 'plaster', F, list[i].u + a, list[i].u + b, y0 + 0.1 + y, y0 + 0.1 + Y, deep, deep + 0.12, WHITE);
    });
  }
  mould(out, 'plaster', ring, d === 3 ? [[0, P + 5.65], [1.05, P + 5.45, STAIN], [1.05, P + 5.6, STAIN], [0.05, P + 6.05, STAIN], [0.05, P + 6.7], [0.12, P + 6.72, STAIN], [0.12, P + 6.85, STAIN]] : [[0, P + 5.65], [1.05, P + 5.5, STAIN], [0.05, P + 6.05, STAIN], [0.05, P + 6.85]], WHITE, { top: true, topColor: STAIN });
  if (!d) return;
  for (const z of [-10.4, 10.4]) {
    const at = [-18.6, z],
      s = rect(at[0] - 1, at[1] - 1, at[0] + 1, at[1] + 1);
    mould(out, 'plaster', s, d > 1 ? [[0, P + 6.7], [0, P + 7.1], [0.35, P + 7.3, STAIN], [0.35, P + 7.45, STAIN]] : [[0, P + 6.7], [0.2, P + 7.45]], SHADE, { top: true });
    kiosk(out, at, P + 7.45, { n: 4, r: 0.8, h: 2.35, reach: 0.5, neck: 0.35, R: 0.98, H: 1.3, tip: 0.8, post: 0.13, foot: 0.95 }, d, { ...LOOK, dome: SHADE, tip: BASALT });
  }
  if (d > 1)
    for (const [x, z] of [[-20.4, 20.1], [-27.2, 20.1], [-20.4, -20.6], [-27.2, -20.6], [-17.6, 11.3], [-17.6, -11.3], [-17.6, 3.6], [-17.6, -3.6], [-27.2, 6.7], [-27.2, -6.7]])
      if (Math.abs(z) < 11 || Math.abs(z) > 12) turn(out, 'plaster', [x, z], [[P + 6.7, 0.24], [P + 8.2, 0.2], [P + 8.3, 0.32], [P + 8.8, 0]], d === 3 ? 6 : 4, SHADE);
}

/** The walled walk from the gatehouse: paved ways, the fountain channel, flower beds and the tank. */
function walk(out, d) {
  const [a, b, w] = [27.55, 201.6, 9.7];
  box(out, 'pave', -w, -1.4, a, w, 0.35, b, FLAGS);
  const strip = (x0, x1, y, color, z0 = a + 1.5, z1 = 186) => box(out, 'pave', x0, 0.2, z0, x1, y, z1, color);
  strip(-1.1, 1.1, 0.42, CHANNEL, 36, 185);
  for (const k of [-1, 1]) {
    if (d) strip(Math.min(k * 4.3, k * 5.9), Math.max(k * 4.3, k * 5.9), 0.44, EARTH);
    if (d > 1) strip(Math.min(k * 1.1, k * 1.35), Math.max(k * 1.1, k * 1.35), 0.52, FLAGS, 36, 185);
  }
  // tank with a stone rim
  box(out, 'dark', -3.6, 0.2, 194, 3.6, 0.42, 198.4, WATER);
  if (d > 1) for (const [x0, z0, x1, z1] of [[-4, 193.6, 4, 194], [-4, 198.4, 4, 198.8], [-4, 194, -3.6, 198.4], [3.6, 194, 4, 198.4]]) box(out, 'pave', x0, 0.2, z0, x1, 0.6, z1, CHANNEL);
  if (!d) return;
  for (const x of [-w + 0.12, w - 0.12]) {
    box(out, 'plaster', x - 0.14, 0.2, a + 0.4, x + 0.14, 2.05, 189, SCREEN);
    if (d < 3) continue;
    const n = 64;
    for (let i = 0; i <= n; i++) {
      const z = a + 1 + (i * (189 - a - 1.2)) / n;
      box(out, 'plaster', x - 0.22, 0.2, z - 0.16, x + 0.22, 2.15, z + 0.16, SCREEN);
      knob(out, 'plaster', [x, z], 2.1, 0.17, 0.4, 4, STAIN);
      if (i < n) for (const s of [-1, 1]) flat(out, 'dark', facade([x + s * 0.14, z + 1.28 + s * -0.85], [0, s]), 0, 1.7, 0.75, 1.75, 0.06, STAIN);
    }
  }
  if (d > 1) for (let i = 0, n = d === 3 ? 35 : 12; i < n; i++) turn(out, 'marble', [0, 38 + (i * 145) / (n - 1)], d === 3 ? [[0.35, 0.38], [0.6, 0.3], [0.8, 0.16], [1, 0.2], [1.05, 0]] : [[0.35, 0.42], [1.05, 0]], d === 3 ? 6 : 4, WHITE);
}

/** The group in plain blocks, for the farthest view. */
function far(out) {
  box(out, 'plaster', -E, -1.2, -E, E, P, E, SHADE);
  box(out, 'pave', -E + 0.6, P - 0.1, -E + 0.6, E - 0.6, P + 0.3, E - 0.6, FLAGS);
  box(out, 'plaster', -11.3, P, -11.3, 11.3, P + 12, 11.3, WHITE);
  box(out, 'plaster', -5.87, P, -11.4, 5.87, P + 16, 11.4, WHITE);
  box(out, 'plaster', -11.4, P, -5.87, 11.4, P + 16, 5.87, WHITE);
  for (const F of faces(rect(-11.4, -11.4, 11.4, 11.4))) pane(out, 'plaster', F, arch({ u: 11.4, half: 4, low: P + 0.5, spring: P + 8, rise: 4.6 }, 1), 0.2, STAIN);
  turn(out, 'marble', [0, 0], [[15.5, 5.8], [20, 5.9], [21.8, 6.65], [24.5, 5.7], [27, 3.2], [29.2, 0.5], [35.7, 0]].map(([y, r]) => [P + y, r]), 12, MARBLE);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      turn(out, 'marble', [x * 7.95, z * 7.95], [[11.8, 2.1], [16.5, 2.2], [19, 2.35], [21.4, 0.3], [23, 0]].map(([y, r]) => [P + y, r]), 5, SHADE);
      turn(out, 'plaster', [x * 10.65, z * 10.65], [[0, 0.95], [19, 0.8], [22.5, 1], [24, 0]].map(([y, r]) => [P + y, r]), 4, SHADE);
      const at = [x * 27.5, z * 27.5];
      turn(out, 'plaster', at, [[-6.4, 3.3], [-0.6, 3.3], [0, 3.6], [0.1, 2.55], [11.8, 2.5], [12.8, 3.4], [13.4, 2.45], [23, 2.25], [24, 3], [25, 1.9], [29.8, 1.95], [32, 0]].map(([y, r]) => [P + y, r]), 6, WHITE);
    }
  box(out, 'plaster', -27.4, P, -20.8, -20.2, P + 6.6, 20.3, SHADE);
  box(out, 'plaster', -20.4, P, -11.5, -17.4, P + 6.7, 11.5, SHADE);
  walk(out, 0);
}

function build(out, d) {
  if (!d) return far(out);
  tomb(out, d);
  terrace(out, d);
  for (const x of [-1, 1]) for (const z of [-1, 1]) minaret(out, [x * 27.5, z * 27.5], d);
  mosque(out, d);
  walk(out, d);
}
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['plaster', 'marble', 'dark', 'metal', 'pave'];
export { raw };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
