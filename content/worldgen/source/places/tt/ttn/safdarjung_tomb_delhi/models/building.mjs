/**
 * The tomb of Safdar Jang in Delhi, built in 1754 for the governor of Awadh: the last of the great Mughal garden tombs.
 * A square tomb of red and buff stone with four engaged corner towers, a tall framed arch in the middle of each side and a
 * swelling dome of white marble stands on an arcaded podium 50 m square with octagonal bastions on its corners.
 *
 * All four sides are drawn alike. X runs along the podium's south side, Z south; the entrance front looks east. The origin
 * is the middle of the tomb and Y = 0 the paved garden round the podium. Heights are scaled from frontal photographs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, lathe, outwardRing, pointedArch, quad4, rgb, roundArch, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  red: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.92 },
  marble: { slot: 'roof', graph: 'stone_marble', roughness: 0.6 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
  pave: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
};
const BUFF = rgb('c09a76'),
  PALE = rgb('cda986'),
  RED = rgb('a65a45'),
  DEEP = rgb('84453a'),
  ROSE = rgb('b57d64'),
  WHITE = rgb('e4dfd5'),
  SHADE = rgb('cfc8bb'),
  HONEY = rgb('d8c19d'),
  OCHRE = rgb('cbab7e'),
  DARK = rgb('2a1f1b'),
  DUSK = rgb('5b4236'),
  FLAGS = rgb('a3786a'),
  STONE = rgb('a9a495');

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

const octagon = (at, apothem) => ngon(at, apothem / Math.cos(Math.PI / 8), 8, Math.PI / 8);
const G = 3.55, // the podium's terrace
  P = 4.65, // the tomb's own plinth
  W = 13.4, // half the tomb between its walls
  T = 13.66, // middle of the corner towers
  Q = 25; // half the podium
const RUDDY = { slot: 'red', roof: 'red', post: RED, eave: DEEP, neck: RED, dome: ROSE, tip: STONE, dark: DARK, cap: HONEY };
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

/** One side of the podium: seventeen arches under a hollow cornice with a low parapet. */
function arcade(out, F, d) {
  const c = F.length / 2,
    f = 0.55,
    at = [-22.8, -20, -17.2, -14.4, -11.6, -8.8, -6, -2.8, 0, 2.8, 6, 8.8, 11.6, 14.4, 17.2, 20, 22.8].map((o) => ({ o, u: c + o, half: 0.9, low: 0.15, spring: 1.45, rise: 1 }));
  if (d < 2) {
    flat(out, 'red', F, 0, F.length, 0, G, 0, BUFF);
    if (d) for (const a of at) pane(out, 'dark', F, arch(a, 1), 0.12, DARK);
    fbox(out, 'red', F, 0, F.length, G - 0.15, 4.25, 0.35, 0.75, RED, { bottom: true });
    return;
  }
  const part = (list, a, b, e) => {
    const holes = list.map((x) => (d === 3 && Math.abs(x.o) < 3 ? cusped(x, 4, 0.12) : arch(x, d === 3 ? 3 : 1)));
    pierced(out, 'red', F, [a, b], [0, 3], holes, e, BUFF);
    holes.forEach((h, i) => {
      const deep = e - (d === 3 ? 1.6 : 0.8),
        steps = Math.abs(list[i].o) === 11.6;
      reveal(out, 'red', F, h, e, deep, PALE);
      pane(out, 'dark', F, h, deep, DARK);
      if (steps && d === 3) for (let k = 0; k < 5; k++) fbox(out, 'red', F, list[i].u - 0.9, list[i].u + 0.9, 0.1, 0.4 + k * 0.3, deep, deep + 1.4 - k * 0.28, ROSE);
    });
    if (d === 3) {
      for (const x of list) {
        for (const s of [-1, 1]) flat(out, 'red', F, x.u + s * 1.18 - 0.05, x.u + s * 1.18 + 0.05, 0.3, 2.65, e + 0.06, PALE);
        flat(out, 'red', F, x.u - 1.23, x.u + 1.23, 2.65, 2.75, e + 0.06, PALE);
      }
      fbox(out, 'red', F, a, b, -0.4, 0.18, e, e + 0.12, ROSE);
    }
    // the hollow cornice and the parapet
    const cove = d === 3 ? [[0, 2.95], [0.12, 3.02], [0.3, 3.25], [0.68, 3.42], [0.78, 3.46], [0.78, 3.62]] : [[0, 2.95], [0.75, 3.45], [0.75, 3.62]];
    for (let i = 0; i + 1 < cove.length; i++) {
      const [p, y] = cove[i],
        [q, Y] = cove[i + 1];
      quad4(out, 'red', F.P(a, y, e + p), F.P(b, y, e + p), F.P(b, Y, e + q), F.P(a, Y, e + q), i > cove.length - 3 ? DEEP : ROSE);
      if (d === 3 && e) for (const [u, s] of [[a, 1], [b, -1]]) {
        const v = [F.P(u, y, 0), F.P(u, y, e + p), F.P(u, Y, e + q), F.P(u, Y, 0)];
        quad4(out, 'red', ...(s > 0 ? v : v.reverse()), ROSE);
      }
    }
    fbox(out, 'red', F, a, b, 3.6, 4.2, e + 0.5, e + 0.68, RED);
    quad4(out, 'pave', F.P(a, 3.62, e + 0.78), F.P(b, 3.62, e + 0.78), F.P(b, 3.62, -0.1), F.P(a, 3.62, -0.1), FLAGS);
    if (d === 3) {
      const n = Math.round((b - a) / 1.65);
      for (let i = 0; i <= n; i++) {
        const u = a + 0.08 + ((b - a - 0.16) * i) / n;
        fbox(out, 'red', F, u - 0.08, u + 0.08, 3.6, 4.3, e + 0.46, e + 0.74, DEEP);
      }
    }
  };
  part(at.filter((x) => x.o < -3), 0, c - 4.5, 0);
  part(at.filter((x) => Math.abs(x.o) < 3), c - 4.5, c + 4.5, f);
  part(at.filter((x) => x.o > 3), c + 4.5, F.length, 0);
  for (const s of [-1, 1]) {
    const v = [F.P(c + s * 4.5, 0, 0), F.P(c + s * 4.5, 0, f), F.P(c + s * 4.5, 3, f), F.P(c + s * 4.5, 3, 0)];
    quad4(out, 'red', ...(s > 0 ? v.reverse() : v), BUFF);
    if (d === 3) {
      const q = F.P(c + s * 4.5, 0, f);
      turn(out, 'red', [q[0], q[2]], [[0, 0.24], [0.4, 0.24], [0.5, 0.14], [2.6, 0.14], [2.75, 0.24], [3.05, 0.26]], 6, ROSE);
    }
  }
}

/** The octagonal bastion on a corner of the podium, open below and a little terrace on top. */
function bastion(out, at, d) {
  const ring = octagon(at, 2.2);
  if (d < 2) {
    mould(out, 'red', ring, [[0, 0], [0, G - 0.4], [0.7, G], [0.7, 4.25, RED]], BUFF, { top: true, topColor: FLAGS });
    return;
  }
  for (const F of faces(ring)) {
    const m = F.P(F.length / 2, 0, 0),
      outside = (Math.abs(m[0]) > Q + 0.3 || Math.abs(m[2]) > Q + 0.3);
    if (!outside) continue;
    const a = { u: F.length / 2, half: 0.55, low: 0.15, spring: 1.55, rise: 0.75 },
      h = d === 3 ? cusped(a, 4, 0.12) : arch(a, 1);
    pierced(out, 'red', F, [0, F.length], [0, 3], [h], 0, BUFF);
    reveal(out, 'red', F, h, 0, -0.5, PALE);
    pane(out, 'dark', F, h, -0.5, DUSK);
    if (d === 3) {
      for (const s of [-1, 1]) flat(out, 'red', F, a.u + s * 0.75 - 0.05, a.u + s * 0.75 + 0.05, 0.3, 2.6, 0.06, PALE);
      fbox(out, 'red', F, 0, F.length, -0.4, 0.18, 0, 0.12, ROSE);
    }
  }
  mould(out, 'red', ring, d === 3 ? [[0, 2.95], [0.12, 3.02], [0.3, 3.25], [0.68, 3.42], [0.78, 3.46, DEEP], [0.78, 3.66, DEEP]] : [[0, 2.95], [0.75, 3.45], [0.75, 3.66, DEEP]], ROSE, { top: true, topColor: FLAGS, topSlot: 'pave' });
  for (const F of faces(octagon(at, 2.88))) {
    fbox(out, 'red', F, 0, F.length, 3.6, 4.2, -0.18, 0, RED);
    if (d === 3) turn(out, 'red', [F.P(0, 0, -0.1)[0], F.P(0, 0, -0.1)[2]], [[3.6, 0.13], [4.3, 0.13], [4.42, 0.16], [4.55, 0]], 4, DEEP);
  }
}

/** A white band framing a bay on three sides, u0..u1 with its top at y1, between thin red lines. */
function frame(out, F, u0, u1, y0, y1, wide, at, d) {
  for (const [a, b, y, Y] of [[u0, u0 + wide, y0, y1], [u1 - wide, u1, y0, y1], [u0 + wide, u1 - wide, y1 - wide, y1]]) flat(out, 'marble', F, a, b, y, Y, at + 0.07, WHITE);
  if (d < 3) return;
  const w = 0.1;
  for (const [a, b, y, Y] of [[u0 - w * 1.6, u0, y0 - 0.15, y1 + w], [u1, u1 + w * 1.6, y0 - 0.15, y1 + w], [u0, u1, y1, y1 + w * 1.6]]) fbox(out, 'red', F, a, b, y, Y, at, at + 0.12, RED);
  const v0 = u0 + wide,
    v1 = u1 - wide,
    t = y1 - wide;
  for (const [a, b, y, Y] of [[v0, v0 + w, y0 - 0.15, t], [v1 - w, v1, y0 - 0.15, t], [v0, v1, t - w, t]]) fbox(out, 'red', F, a, b, y, Y, at, at + 0.12, RED);
}

/** A parapet of trefoil merlons, joined at the foot. */
function trefoils(out, F, u0, u1, y, n, d) {
  fbox(out, 'red', F, u0, u1, y, y + 0.3, -0.35, 0, ROSE);
  const w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w,
      one = d === 3 ? [[-0.2, 0.25], [0.2, 0.25], [0.47, 0.5], [0.42, 0.76], [0, 1.15], [-0.42, 0.76], [-0.47, 0.5]] : [[-0.4, 0.25], [0.4, 0.25], [0, 1.15]];
    const p = (q) => one.map(([a, h]) => F.P(u + a * w, y + h, q)),
      a = p(0),
      b = p(-0.3);
    fan(out, 'red', a, ROSE);
    fan(out, 'red', b.slice().reverse(), ROSE);
    if (d === 3) for (let k = 1; k < one.length; k++) quad4(out, 'red', a[k], b[k], b[(k + 1) % one.length], a[(k + 1) % one.length], DEEP);
  }
  if (d === 3) fbox(out, 'red', F, u0, u1, y + 1.13, y + 1.24, -0.32, 0.02, DEEP, { bottom: true });
}

/** A cusped niche with its half-dome and the windows in its back, one storey of a side bay. */
function niche(out, F, u, low, spring, y, upper, d) {
  const a = { u, half: 1.6, low, spring, rise: 1.45 },
    line = d === 3 ? cusped(a, 5, 0.13) : arch(a, 2),
    small = line.map(([p, h]) => [u + (p - u) * 0.62, h < low + 0.05 ? h : low + (h - low) * 0.86]);
  pierced(out, 'red', F, [u - 2.05, u + 2.05], [y[0], y[1]], [line], 0, BUFF);
  splay(out, 'red', F, line, small, 0, -1.35, PALE);
  pane(out, 'red', F, small, -1.35, BUFF);
  const win = { u, half: 0.5, low: spring + 0.02, spring: spring + 0.45, rise: 0.35 };
  pane(out, 'dark', F, arch(win, 2), -1.25, DARK);
  flat(out, 'dark', F, u - 0.5, u + 0.5, upper ? low + 0.5 : low, spring - 0.45, -1.25, DARK);
  if (upper) {
    for (const s of [-1, 1]) {
      const A = F.P(u + s * 1.52, 0, -0.1),
        B = F.P(u + s * 1.06, 0, -1.28),
        S = s < 0 ? wallFace([A[0], A[2]], [B[0], B[2]]) : wallFace([B[0], B[2]], [A[0], A[2]]);
      flat(out, 'dark', S, 0.12, S.length - 0.12, low + 0.5, spring - 0.45, 0.1, DARK);
    }
    if (d === 3) {
      fbox(out, 'red', F, u - 1.6, u + 1.6, low, low + 0.42, -0.3, -0.15, ROSE);
      for (const o of [-1.5, -0.5, 0.5, 1.5]) fbox(out, 'red', F, u + o - 0.06, u + o + 0.06, low, low + 0.55, -0.34, -0.08, ROSE);
    }
  }
  if (d === 3) {
    for (const s of [-1, 1]) {
      const q = F.P(u + s * 1.72, 0, 0);
      turn(out, 'red', [q[0], q[2]], [[low, 0.13], [low + 0.35, 0.13], [low + 0.45, 0.07], [spring - 0.15, 0.07], [spring, 0.14]], 4, ROSE);
    }
    for (const [p, q, h, H] of [[u - 2.05, u - 1.95, low, y[1]], [u + 1.95, u + 2.05, low, y[1]], [u - 1.95, u + 1.95, y[1] - 0.1, y[1]]]) fbox(out, 'red', F, p, q, h, H, 0, 0.08, ROSE);
  }
}

/** One front of the tomb between its corner towers. */
function front(out, F, d) {
  const c = F.length / 2,
    f = 0.9,
    half = 5.15,
    top = 18.6;
  const S = { ...F, P: (u, y, q) => F.P(u, y, q + f) };
  const great = { u: c, half: 2.95, low: P, spring: 12.9, rise: 2.9 };
  if (d < 2) {
    flat(out, 'red', F, 0, F.length, 0, 18.4, 0, BUFF);
    fbox(out, 'red', F, c - half, c + half, G, 20.1, -1.2, f, BUFF);
    fbox(out, 'marble', F, c - half, c + half, 20.1, 20.35, -1.2, f + 0.05, WHITE);
    if (!d) return pane(out, 'dark', F, arch(great, 1), f + 0.3, DUSK);
    fbox(out, 'red', F, c - half + 0.3, c + half - 0.3, 20.35, 22.6, -0.6, f - 0.3, RED);
    pane(out, 'marble', F, arch({ u: c, half: 4.3, low: 6, spring: 16.7, rise: 0.6 }, 1), f + 0.1, SHADE);
    pane(out, 'red', F, arch({ u: c, half: 3.85, low: 5.9, spring: 16.3, rise: 0.5 }, 1), f + 0.2, BUFF);
    pane(out, 'dark', F, arch(great, 2), f + 0.32, DUSK);
    for (const s of [-1, 1]) {
      const u = c + s * 8.86;
      for (const [y, a, b] of [[5, 8, 1.4], [11.4, 13.6, 1.4]]) {
        flat(out, 'marble', F, u - 2.6, u + 2.6, y + 1, y + 5.4, 0.1, SHADE);
        flat(out, 'red', F, u - 2.2, u + 2.2, y + 0.9, y + 4.95, 0.2, BUFF);
        pane(out, 'dark', F, arch({ u, half: 1.6, low: y, spring: a, rise: b }, 1), 0.3, DUSK);
      }
    }
    fbox(out, 'red', F, 0, F.length, 18.1, 18.5, -0.3, 0.1, RED);
    return;
  }
  // the side bays, two storeys of niches in white frames
  for (const s of [-1, 1]) {
    const u = c + s * 8.86,
      [a, b] = s < 0 ? [0, c - half] : [c + half, F.length];
    for (const [low, spring, y0, y1, upper] of [[4.75, 8, P, 9.95, false], [11.25, 13.7, 11.25, 15.85, true]]) {
      niche(out, F, u, low, spring, [y0, y1], upper, d);
      const hi = upper ? 17.5 : 11.25,
        lo = upper ? 11.25 : P;
      flat(out, 'red', F, a, u - 2.05, lo, hi, 0, BUFF);
      flat(out, 'red', F, u + 2.05, b, lo, hi, 0, BUFF);
      flat(out, 'red', F, u - 2.05, u + 2.05, y1, hi, 0, BUFF);
      frame(out, F, u - 2.75, u + 2.75, upper ? 12.5 : 6, upper ? 16.4 : 10.5, 0.42, 0, d);
    }
    fbox(out, 'red', F, a, b, 10.95, 11.2, -0.1, 0.12, d === 3 ? PALE : ROSE);
    fbox(out, 'red', F, a, b, 16.8, 17.35, 0, 0.08, RED);
    fbox(out, 'marble', F, a, b, 17.35, 17.55, -0.4, 0.2, WHITE, { bottom: true });
    trefoils(out, F, a, b, 17.55, d === 3 ? 9 : 6, d);
  }
  // the frontispiece
  const line = d === 3 ? cusped(great, 9, 0.1) : arch(great, 4);
  pierced(out, 'red', F, [c - half, c + half], [P, top], [line], f, BUFF);
  for (const s of [-1, 1]) {
    const v = [F.P(c + s * half, P, -0.1), F.P(c + s * half, P, f), F.P(c + s * half, top, f), F.P(c + s * half, top, -0.1)];
    quad4(out, 'red', ...(s > 0 ? v.reverse() : v), RED);
  }
  const small = line.map(([p, y]) => [c + (p - c) * 0.58, y < P + 0.05 ? y : P + (y - P) * 0.93]);
  splay(out, 'red', F, line, small, f, -1.9, PALE);
  pane(out, 'red', F, small, -1.9, BUFF);
  const door = { u: c, half: 1.15, low: P, spring: 7.3, rise: 1.1 },
    up = { u: c, half: 0.75, low: 11.2, spring: 12.4, rise: 0.75 };
  pane(out, 'dark', F, d === 3 ? cusped(door, 4, 0.12) : arch(door, 2), -1.78, DARK);
  pane(out, 'dark', F, arch(up, 3), -1.78, DARK);
  for (const s of [-1, 1]) {
    const A = F.P(c + s * 2.95, 0, f),
      B = F.P(c + s * 1.71, 0, -1.9),
      K = s < 0 ? wallFace([A[0], A[2]], [B[0], B[2]]) : wallFace([B[0], B[2]], [A[0], A[2]]),
      m = K.length / 2;
    pane(out, 'dark', K, arch({ u: m, half: 0.6, low: 11.25, spring: 12.25, rise: 0.55 }, 2), 0.1, DARK);
    if (d === 3) {
      pane(out, 'dark', K, arch({ u: m, half: 0.5, low: P + 0.3, spring: 6.4, rise: 0.5 }, 2), 0.08, DUSK);
      fbox(out, 'red', K, 0, K.length, 9.45, 9.6, 0, 0.1, ROSE);
    }
  }
  // the little balcony, the thin mouldings and the white field over the arch
  fbox(out, 'red', F, c - 1.2, c + 1.2, 10.75, 11.55, -1.9, -1.35, PALE, { bottom: true });
  if (d === 3) {
    fbox(out, 'red', F, c - 0.95, c + 0.95, 10.35, 10.75, -1.9, -1.55, ROSE, { bottom: true });
    fbox(out, 'red', F, c - 1.71, c + 1.71, 9.45, 9.6, -1.9, -1.8, ROSE);
    archivolt(out, 'marble', F, door, 0.22, 4, -1.72, WHITE);
    archivolt(out, 'red', F, up, 0.2, 3, -1.74, PALE);
  }
  pierced(out, 'marble', F, [c - 3.4, c + 3.4], [12.9, 16.35], [arch({ ...great, half: 3.12, low: 12.9, rise: 3.15 }, d === 3 ? 8 : 4)], f + 0.07, WHITE);
  if (d === 3) {
    archivolt(out, 'red', F, great, 0.2, 8, f + 0.14, ROSE);
    fan(out, 'red', [[-0.22, 16], [0, 15.75], [0.22, 16], [0.24, 16.3], [0, 16.6], [-0.24, 16.3]].map(([u, y]) => F.P(c + u, y, f + 0.16)), RED);
    for (const s of [-1, 1]) {
      const q = F.P(c + s * 3.08, 0, f);
      turn(out, 'red', [q[0], q[2]], [[P, 0.17], [P + 0.6, 0.17], [P + 0.7, 0.09], [12.6, 0.09], [12.95, 0.2]], 5, ROSE);
    }
    for (const [a, b, y, Y] of [[c - 3.55, c - 3.4, P, 16.5], [c + 3.4, c + 3.55, P, 16.5], [c - 3.4, c + 3.4, 16.35, 16.5]]) fbox(out, 'red', F, a, b, y, Y, f, f + 0.12, RED);
  }
  frame(out, F, c - 4.35, c + 4.35, 6, 17.3, 0.42, f, d);
  // the screen on top: a course of bell-shaped openings, a gallery of nine arches and nine small domes
  const back = -0.6,
    n = 9,
    w = (2 * half - 1) / n,
    x0 = c - half + 0.5;
  fbox(out, 'red', F, c - half, c + half, 17.6, top, f, f + 0.05, RED);
  fbox(out, 'marble', F, c - half - 0.1, c + half + 0.1, top, top + 0.18, back - 0.1, f + 0.15, WHITE, { bottom: true });
  fbox(out, 'red', F, c - half, c + half, top + 0.18, 19.95, back + 0.15, f - 0.1, RED);
  fbox(out, 'marble', F, c - half, c + half, 19.95, 20.15, back, f + 0.05, WHITE, { bottom: true });
  const spring = 21.15,
    holes = Array.from({ length: n }, (_, i) => {
      const a = { u: x0 + (i + 0.5) * w, half: w / 2 - 0.13, low: 20.15, spring, rise: 0.42 };
      return d === 3 ? cusped(a, 3, 0.14) : arch(a, 1);
    });
  const R = facade([F.P(2 * c, 0, back + 0.35)[0], F.P(2 * c, 0, back + 0.35)[2]], [-F.along[0], -F.along[1]]);
  pierced(out, 'red', F, [c - half, c + half], [20.15, 21.9], holes, f - 0.25, RED);
  pierced(out, 'red', R, [c - half, c + half], [20.15, 21.9], holes, 0, RED);
  for (const h of holes) reveal(out, 'red', F, h, f - 0.25, back + 0.35, DEEP);
  fbox(out, 'red', F, c - half + 0.1, c + half - 0.1, 21.88, 22, back - 0.05, f + 0.15, DEEP, { bottom: true });
  for (let i = 0; i < n; i++) {
    const u = x0 + (i + 0.5) * w;
    if (d === 3) {
      const b = (q) => [[-0.4, 19.05], [0, 18.9], [0.4, 19.05], [0.2, 19.2], [0.14, 19.5], [-0.14, 19.5], [-0.2, 19.2]].map(([a, y]) => F.P(u + a, y, q));
      fan(out, 'dark', b(f - 0.03), DARK);
    } else flat(out, 'dark', F, u - 0.28, u + 0.28, 18.95, 19.45, f - 0.03, DARK);
    const q = F.P(u, 0, 0.02);
    if (d === 3) fbox(out, 'red', F, u - 0.44, u + 0.44, 21.98, 22.3, -0.42, 0.46, RED);
    turn(out, 'marble', [q[0], q[2]], d === 3 ? [[22.25, 0.36], [22.45, 0.46], [22.7, 0.42], [22.92, 0.2], [23.02, 0.1], [23.2, 0.09], [23.5, 0]] : [[21.95, 0.4], [22.45, 0.46], [23, 0.1], [23.4, 0]], d === 3 ? 8 : 4, i % 3 === 1 ? WHITE : HONEY);
  }
  for (const s of [-1, 1]) {
    // the raking wall that holds the screen
    const A = F.P(c + s * (half - 0.3), 0, back + 0.4),
      B = F.P(c + s * (half - 0.3), 0, back - 2.6);
    const K = s < 0 ? wallFace([B[0], B[2]], [A[0], A[2]]) : wallFace([A[0], A[2]], [B[0], B[2]]),
      L = K.length,
      hi = s < 0 ? [18, 21.6] : [21.6, 18];
    for (const [q, r] of [[0, 1], [-0.35, -1]]) {
      const v = [K.P(0, 17, q), K.P(L, 17, q), K.P(L, hi[1], q), K.P(0, hi[0], q)];
      quad4(out, 'red', ...(r > 0 ? v : v.reverse()), RED);
    }
    quad4(out, 'red', K.P(0, hi[0], 0), K.P(L, hi[1], 0), K.P(L, hi[1], -0.35), K.P(0, hi[0], -0.35), DEEP);
    // corner shaft with its tiny kiosk
    const q = F.P(c + s * half, 0, f - 0.05),
      at = [q[0], q[2]];
    turn(out, 'red', at, d === 3 ? [[P, 0.62], [P + 0.7, 0.42], [P + 0.8, 0.36], [11.05, 0.36], [11.1, 0.44], [11.3, 0.44], [11.35, 0.35], [17.6, 0.35], [17.7, 0.46], [17.9, 0.46], [18, 0.35], [18.6, 0.35], [18.65, 0.48], [18.85, 0.48], [18.95, 0.4], [20.1, 0.36], [22.9, 0.34], [23.1, 0.36], [23.75, 0.72], [23.9, 0.74], [23.92, 0.4]] : [[P, 0.5], [11, 0.38], [18.7, 0.42], [22.9, 0.34], [23.8, 0.72], [23.9, 0.4]], d === 3 ? 8 : 4, ROSE);
    if (d === 3) {
      for (const [y0, y1] of [[P + 0.85, P + 1.8], [19, 20.05]]) turn(out, 'marble', at, [[y0, 0.45], [y1 - 0.2, 0.45], [y1, 0.36]], 8, WHITE);
      turn(out, 'dark', at, [[23.9, 0.3], [24.6, 0.3]], 8, DARK);
      for (let i = 0; i < 6; i++) {
        const t = (i / 6) * TAU;
        turn(out, 'red', [at[0] + 0.4 * Math.cos(t), at[1] + 0.4 * Math.sin(t)], [[23.9, 0.09], [24.6, 0.09]], 3, ROSE);
      }
      turn(out, 'red', at, [[24.55, 0.42], [24.6, 0.72], [24.68, 0.72], [24.75, 0.42]], 8, DEEP);
      turn(out, 'marble', at, [[24.72, 0.42], [24.95, 0.42], [25.2, 0.28], [25.35, 0.1], [25.5, 0.13], [25.95, 0]], 8, SHADE);
    } else {
      turn(out, 'red', at, [[23.9, 0.38], [24.6, 0.38]], 4, DUSK);
      turn(out, 'marble', at, [[24.6, 0.6], [25.1, 0.4], [25.9, 0]], 4, SHADE);
    }
  }
}

/** A corner tower: two shafts set with white panels, two bracketed balconies and an open red kiosk. */
function minar(out, at, d) {
  const n = pick(d, 5, 6, 8, 12),
    rot = Math.PI / n,
    k = 1 / Math.cos(rot),
    t = (rows, color = RED, slot = 'red') => turn(out, slot, at, rows.map(([y, r]) => [y, r * k]), n, color, { rotation: rot });
  if (d < 2) {
    t(d ? [[G, 1.9], [6.2, 1.44], [11, 1.44], [12.3, 2.05], [12.7, 2.05], [12.75, 1.4], [17.6, 1.4], [19, 2], [19.3, 2]] : [[G, 1.7], [11, 1.44], [12.5, 2.05], [12.75, 1.4], [17.6, 1.4], [19.2, 2]], ROSE);
    turn(out, 'dark', at, [[19.2, 1.1], [21.5, 1.1]], d ? 4 : 3, DUSK);
    turn(out, 'red', at, d ? [[21.4, 1.9], [21.9, 1.4], [23.2, 1.2], [23.9, 0.4], [25, 0]] : [[21.4, 1.9], [23, 1.3], [24.8, 0]], n, ROSE);
    return;
  }
  t(d === 3 ? [[G, 1.95], [4.5, 1.95], [4.6, 1.78], [4.85, 1.76], [4.95, 1.86], [5.05, 1.74], [5.5, 1.5], [5.95, 1.42]] : [[G, 1.95], [4.6, 1.85], [5.95, 1.42]], ROSE);
  t([[5.9, 1.52], [6.15, 1.54], [6.3, 1.44]], d === 3 ? SHADE : ROSE, 'marble');
  t([[6.25, 1.42], [11.05, 1.42]], BUFF);
  t([[11, 1.5], [11.15, 1.5]], SHADE, 'marble');
  t(d === 3 ? [[11.12, 1.42], [11.5, 1.5], [12, 1.75], [12.25, 1.98]] : [[11.12, 1.42], [12.25, 1.98]], RED);
  t([[12.2, 2.02], [12.36, 2.06]], WHITE, 'marble');
  t([[12.34, 2], [12.42, 2], [12.43, 1.3]], RED);
  t([[12.4, 1.4], [17.4, 1.36]], BUFF);
  t([[17.35, 1.46], [17.55, 1.46]], WHITE, 'marble');
  t(d === 3 ? [[17.5, 1.38], [18, 1.45], [18.5, 1.68], [18.75, 1.96]] : [[17.5, 1.38], [18.75, 1.96]], RED);
  t([[18.72, 2], [18.88, 2.04]], WHITE, 'marble');
  t([[18.86, 1.98], [18.95, 1.98], [18.96, 0.1]], RED);
  for (const [y, r] of [[12.4, 1.96], [18.93, 1.94]])
    for (const F of faces(ngon(at, r * k, n, rot))) {
      const L = F.length;
      fbox(out, 'red', F, 0, L, y, y + 0.58, -0.1, 0, d === 3 ? DEEP : RED);
      if (d === 3) {
        fbox(out, 'red', F, -0.06, 0.06, y, y + 0.7, -0.16, 0.05, RED);
        flat(out, 'red', F, 0.12, L - 0.12, y + 0.14, y + 0.46, 0.06, ROSE);
      }
    }
  // white panels with a red flower in them, on the sides that show
  const small = [6.72, 7.98, 9.32, 10.66, 14.2, 15.66, 17],
    tall = [7.32, 8.65, 9.99, 13.5, 14.92, 16.32];
  for (const F of faces(ngon(at, 1.4 * k, n, rot))) {
    const [nx, nz] = F.normal,
      X = Math.sign(at[0]),
      Z = Math.sign(at[1]);
    if (nx * X < -0.3 && nz * Z < 0.6) continue;
    if (nz * Z < -0.3 && nx * X < 0.6) continue;
    const m = F.length / 2,
      door = Math.abs(nx * X) > 0.95 || Math.abs(nz * Z) > 0.95,
      w = 0.27;
    if (d === 2) {
      for (const [y, Y] of [[6.6, 10.9], [13, 17.1]]) for (let i = 0; i < 4; i++) flat(out, 'marble', F, m - 0.34, m + 0.34, y + ((Y - y) * i) / 4 + 0.12, y + ((Y - y) * (i + 1)) / 4 - 0.12, 0.08, i % 2 ? SHADE : WHITE);
      if (door) pane(out, 'dark', F, arch({ u: m, half: 0.4, low: 12.45, spring: 13.7, rise: 0.4 }, 1), 0.2, DARK);
      continue;
    }
    for (const y of small) if (!door || y < 12 || y > 15) {
      flat(out, 'marble', F, m - w, m + w, y - 0.2, y + 0.2, 0.08, WHITE);
      fan(out, 'dark', [[-0.13, 0], [0, -0.13], [0.13, 0], [0, 0.13]].map(([a, b]) => F.P(m + a, y + b, 0.13)), RED);
    }
    for (const y of tall) if (!door || y < 12 || y > 14.95) {
      flat(out, 'marble', F, m - w, m + w, y - 0.44, y + 0.44, 0.08, WHITE);
      fan(out, 'dark', [[-0.15, -0.2], [0, -0.34], [0.15, -0.2], [0.15, 0.2], [0, 0.34], [-0.15, 0.2]].map(([a, b]) => F.P(m + a, y + b, 0.13)), RED);
    }
    if (door) {
      flat(out, 'marble', F, 0.02, F.length - 0.02, 12.45, 14.95, 0.08, WHITE);
      pane(out, 'dark', F, arch({ u: m, half: 0.31, low: 12.5, spring: 13.9, rise: 0.4 }, 2), 0.14, DARK);
    }
  }
  pavilion(out, at, 18.95, { n: 8, r: 1.28, h: 2.15, reach: 0.5, neck: 0.35, R: 1.28, H: 1.55, tip: 1.05, post: 0.13, belly: 0.03 }, d, RUDDY);
}

/** The great dome of white marble and honey-coloured stone, its lotus cap and the stone finial. */
function dome(out, d) {
  const at = [0, 0],
    n = pick(d, 10, 14, 24, 40);
  const rows = [[23.2, 6.05], [23.8, 6.3], [24.9, 6.78], [26, 7], [27, 7.05], [28, 6.92], [29, 6.52], [30, 5.75], [30.8, 4.85], [31.6, 3.8]];
  const use = rows.filter((_, i) => d === 3 || i === rows.length - 1 || i % pick(d, 4, 3, 2, 1) === 0);
  turn(out, 'red', at, [[17, 6.9], [21.6, 6.9], [22, 6.7]], n, d ? RED : ROSE);
  turn(out, 'marble', at, [[21.95, 6.6], [22.25, 6.75], [22.6, 6.6], [22.7, 6.2], [23.25, 6.05]], n, WHITE);
  for (let j = 0; j + 1 < use.length; j++) {
    const [y, r] = use[j],
      [Y, R] = use[j + 1];
    for (let i = 0; i < n; i++) {
      const a = -(i / n) * TAU,
        b = -((i + 1) / n) * TAU,
        v = (((i * 7919 + j * 104729) % 97) / 97) * 0.55 + (y - 23) / 9;
      const color = d < 2 ? (y < 27 ? WHITE : HONEY) : v < 0.5 ? WHITE : v < 0.72 ? SHADE : v < 1.12 ? HONEY : d === 3 ? OCHRE : HONEY;
      quad4(out, 'marble', [r * Math.cos(a), y, r * Math.sin(a)], [r * Math.cos(b), y, r * Math.sin(b)], [R * Math.cos(b), Y, R * Math.sin(b)], [R * Math.cos(a), Y, R * Math.sin(a)], color);
    }
  }
  const cap = [[31.35, 4.12], [31.5, 4.1], [32.1, 2.98], [32.95, 2.12], [33.8, 1.38], [34.8, 0.66]];
  if (d === 3) {
    const petal = (r) => Array.from({ length: 48 }, (_, i) => { const a = -(i / 48) * TAU, q = i % 2 ? r : r * 0.965; return [q * Math.cos(a), q * Math.sin(a)]; });
    skin(out, 'marble', [[petal(3.7), 31.45], ...cap.map(([y, r]) => [petal(r), y])], SHADE);
  } else turn(out, 'marble', at, d ? [cap[0], cap[2], cap[4], cap[5]] : [cap[0], cap[3], cap[5]], n, SHADE);
  turn(out, 'marble', at, d === 3 ? [[34.7, 0.68], [35, 0.5], [35.05, 0.44], [35.2, 0.42], [35.4, 0.26], [35.6, 0.44], [35.95, 0.46], [36.2, 0.26], [36.35, 0.24], [36.5, 0.37], [36.65, 0.36], [36.75, 0.2], [36.9, 0.28], [37, 0.2], [38.6, 0]] : [[34.7, 0.66], [35.4, 0.3], [35.8, 0.48], [36.7, 0.26], [38.6, 0]], pick(d, 4, 4, 6, 10), SHADE);
}

function build(out, d) {
  // the podium
  const plan = rect(-Q, -Q, Q, Q);
  mould(out, 'pave', rect(-29.6, -29.6, 29.6, 29.6), [[0, -1.2], [0, 0.32]], FLAGS, { top: true });
  if (!d) {
    mould(out, 'red', plan, [[0, 0], [0.4, 4.1]], BUFF, { top: true, topColor: FLAGS });
    for (const F of faces(plan)) for (let i = 0; i < 6; i++) flat(out, 'dark', F, 3 + i * 7.6, 9 + i * 7.6, 0.3, 2.3, 0.35, DUSK);
  } else {
    for (const F of faces(plan)) arcade(out, F, d);
    lid(out, 'pave', plan, G + 0.05, FLAGS);
  }
  if (d) for (const x of [-1, 1]) for (const z of [-1, 1]) bastion(out, [x * 26, z * 26], d);
  // the tomb on its low plinth
  if (d > 1) {
    const s = W + 0.35,
      e = 5.75,
      o = W + 1.35;
    const ring = [[-s, s], [-e, s], [-e, o], [e, o], [e, s], [s, s], [s, e], [o, e], [o, -e], [s, -e], [s, -s], [e, -s], [e, -o], [-e, -o], [-e, -s], [-s, -s], [-s, -e], [-o, -e], [-o, e], [-s, e]];
    mould(out, 'red', ring, d === 3 ? [[0.15, G - 0.3], [0.15, G + 0.2], [0, G + 0.28], [0, P - 0.3], [0.16, P - 0.2], [0.16, P + 0.02]] : [[0, G - 0.3], [0, P - 0.2], [0.16, P - 0.1], [0.16, P + 0.02]], PALE, { top: true, topColor: BUFF });
    for (const s of [-1, 1]) {
      const F = s > 0 ? facade([o + 0.16, 2], [0, -1]) : facade([-o - 0.16, -2], [0, 1]);
      stairs(out, 'pave', F, 0.2, 3.8, G, P - 0.1, 0, 1.5, d === 3 ? 4 : 2, RED, G - 0.1);
    }
  }
  const walls = rect(-W, -W, W, W);
  for (const F of faces(walls)) front(out, F, d);
  lid(out, 'pave', walls, d > 1 ? 17.4 : 18.3, FLAGS);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    minar(out, [x * T, z * T], d);
    // small red domes on the roof beside the towers
    if (d > 1) {
      const at = [x * 10.6, z * 10.6];
      turn(out, 'red', at, d === 3 ? [[17.3, 1.3], [18.7, 1.3], [18.75, 1.45], [18.9, 1.45], [18.95, 1.2], [19.5, 1.26], [20.1, 1.1], [20.6, 0.66]] : [[17.3, 1.3], [18.9, 1.35], [20, 1.15], [20.6, 0.66]], d === 3 ? 12 : 6, ROSE);
      turn(out, 'marble', at, d === 3 ? [[20.5, 0.8], [20.55, 0.8], [21, 0.4], [21.4, 0.14], [21.6, 0.24], [21.8, 0.1], [22.6, 0]] : [[20.5, 0.78], [21.4, 0.15], [22.5, 0]], d === 3 ? 8 : 4, HONEY);
    }
  }
  dome(out, d);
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
