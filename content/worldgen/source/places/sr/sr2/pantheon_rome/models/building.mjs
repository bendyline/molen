/**
 * The Pantheon in Rome (Santa Maria ad Martyres), built under Trajan and Hadrian, about 114-128: the brick
 * rotunda with its three string courses and its relieving arches, the stepped rings and the shallow lead dome
 * open to the sky at the oculus, the intermediate block with the outline of a second pediment, the portico of
 * sixteen granite columns under Agrippa's inscription, and behind it the brick remains of the Basilica of Neptune.
 *
 * Frame (footprint.json): origin on the rotunda's axis, +Z runs to the front (Piazza della Rotonda, north), +X
 * to the west. Plan from the mapped outline and parts and from Dehio's plan; levels from Desgodetz's measured
 * front, scaled to the mapped widths and checked against the published columns (14.15 m with base and capital)
 * and interior height (43.3 m); the rear block from photographs. y = 0 is the pavement before the steps.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.9 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.75 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8, metallic: 0.05 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
  bronze: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55, metallic: 0.25 },
};

const LOWER = rgb('c2ab97'),
  MIDDLE = rgb('cfb9a4'),
  UPPER = rgb('dccbb7'),
  ARCH = rgb('e2ccb6'),
  WORN = rgb('b39c8a'),
  REAR = rgb('c6aa95'),
  TOOTH = rgb('a38877'),
  TERRACE = rgb('c4bfb5');
const MARBLE = rgb('efe7d6'),
  AGED = rgb('dcd1bc'),
  SHADE = rgb('9c907c'),
  LEAF = rgb('d5c7ab'),
  STEP = rgb('c4bbab'),
  PIER = rgb('c6b8a3');
const GREY = rgb('c4c0b9'),
  PINK = rgb('d0b4a4');
const LEAD = rgb('c2b7a9'),
  RISER = rgb('a79c8f'),
  SEAM = rgb('cdc3b5'),
  STAIR = rgb('cec5b8');
const TILE = rgb('b7a38d');
const VOID = rgb('2a2622'),
  CEILING = rgb('4b4036'),
  GLASS = rgb('4a5258'),
  BRONZE = rgb('5d5a45'),
  LATTICE = rgb('74715f'),
  LETTER = rgb('4a463c');

const R = 27.5; // the rotunda's wall
const HALF = 15.9, // the intermediate block above the portico
  FRONT = 32.5;
const FLOOR = 0.45,
  CAPITALS = 14.6,
  EAVES = 17.4,
  RIDGE = 25.3;
const AXES = [2.35, 6.8, 11.25, 15.7],
  ROW = 46.7;
const PORCH = 16.45, // the entablature's face
  DEPTH = 47.45,
  EDGE = 17.55; // and the cornice's edge
const WALL = 33.7; // the wall behind the portico
const LOW = 12.6,
  HIGH = 21.4,
  TOP = 30.9;
const PITCH = (RIDGE - EAVES) / EDGE;

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const block = (out, slot, x0, z0, x1, z1, y, Y, color) =>
  abox(out, slot, [Math.min(x0, x1), y, Math.min(z0, z1)], [Math.max(x0, x1), Y, Math.max(z0, z1)], color, { bottom: false });
/** A box growing out of a wall: front, ends, top and underside, but no back against the wall. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = true, top = true } = {}) {
  const Q = F.P;
  quad4(out, slot, Q(a, y, d1), Q(b, y, d1), Q(b, Y, d1), Q(a, Y, d1), color);
  quad4(out, slot, Q(a, y, d0), Q(a, y, d1), Q(a, Y, d1), Q(a, Y, d0), color);
  quad4(out, slot, Q(b, y, d1), Q(b, y, d0), Q(b, Y, d0), Q(b, Y, d1), color);
  if (top) quad4(out, slot, Q(a, Y, d1), Q(b, Y, d1), Q(b, Y, d0), Q(a, Y, d0), color);
  if (bottom) quad4(out, slot, Q(a, y, d0), Q(b, y, d0), Q(b, y, d1), Q(a, y, d1), color);
}
const lid = (out, slot, ring, y, color) => fan(out, slot, ring.map(([x, z]) => [x, y, z]), color);
/** The wall facing east (e = 1) or west (e = -1) at x = e * X; `at(z)` is its u. */
const sideOf = (e, X) => ({ ...facade([e * X, 0], [0, -e]), at: (z) => -e * z });

/** Moves a path outward by `d` metres, mitring its corners. */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}

/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const a = rings[k][i],
        b = rings[k][j],
        c = rings[k + 1][j],
        e = rings[k + 1][i];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}

function arch(u, half, low, spring, steps) {
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** A wall panel with an arched hole through it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  flat(out, slot, F, u0, left, y0, y1, d, color);
  flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
/** A wall of revolution with alternating radii: fluting, or the leaves of a capital. */
function starred(out, slot, [cx, cz], layers, sides, color) {
  const at = ([y, r, dip = 0, turn = 0], i) => {
    const a = (i / sides) * 2 * Math.PI,
      q = r - ((i + turn) % 2 ? dip : 0);
    return [cx + q * Math.cos(a), y, cz + q * Math.sin(a)];
  };
  for (let j = 0; j + 1 < layers.length; j++)
    for (let i = 0; i < sides; i++)
      quad4(out, slot, at(layers[j], i), at(layers[j + 1], i), at(layers[j + 1], i + 1), at(layers[j], i + 1), layers[j + 1][4] ?? color);
}

/** The rotunda's wall round bearing `a` (radians from the front towards +X) as a facade: u runs along the wall. */
const skin = (a, r = R) => ({ P: (u, y, d = 0) => [(r + d) * Math.sin(a + u / r), y, (r + d) * Math.cos(a + u / r)] });
const turn = (deg) => (deg * Math.PI) / 180;
const OPEN = Math.asin(HALF / R);
const curve = (n, r = R) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = OPEN + ((2 * Math.PI - 2 * OPEN) * i) / n;
    return [r * Math.sin(a), r * Math.cos(a)];
  });
const sides = (detail) => pick(detail, 16, 26, 40, 64);

/** A band of voussoirs over an arch: `half` is its outer radius, `wide` the length of the bricks. */
function voussoirs(out, F, u, spring, half, wide, n, d, color, { from = 0, to = 1, slot = 'brick' } = {}) {
  const at = (k, r) => {
    const a = Math.PI * (1 - (from + ((to - from) * k) / n));
    return [u + r * Math.cos(a), spring + r * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [at(i, half - wide), at(i + 1, half - wide), at(i + 1, half), at(i, half)];
    quad4(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), F.P(...e, d), i % 2 ? color : color.map((v) => v * 0.965));
  }
}

// --------------------------------------------------------------------------------------- the rotunda
function rotunda(out, detail) {
  const n = sides(detail);
  const ring = curve(n);
  const union = [[-HALF, FRONT], [HALF, FRONT], ...ring];
  // Below the portico's eaves only the drum; above them the drum and the intermediate block in one.
  const low = pick(
    detail,
    [[0, -1.2], [0, 17]],
    [[0, -1.2], [0, LOW - 0.3], [0.55, LOW + 0.3, WORN], [0, LOW + 0.5], [0, 17, MIDDLE]],
    [[0.25, -1.2], [0.25, 1.1, WORN], [0, 1.2], [0, LOW - 0.4], [0.55, LOW, WORN], [0.6, LOW + 0.3, AGED], [0, LOW + 0.5], [0, 17, MIDDLE]],
    [[0.25, -1.2], [0.25, 1.1, WORN], [0, 1.2], [0, LOW - 0.55], [0.2, LOW - 0.4, WORN], [0.3, LOW - 0.1, WORN], [0.6, LOW + 0.05, WORN], [0.65, LOW + 0.35, AGED], [0, LOW + 0.55, AGED], [0, 17, MIDDLE]],
  );
  sweep(out, 'brick', ring, low, LOWER, { closed: false });
  const high = pick(
    detail,
    [[0, 17], [0, TOP - 1], [1.2, TOP, UPPER]],
    [[0, 17], [0, HIGH - 0.3], [0.8, HIGH + 0.3, WORN], [0, HIGH + 0.6, AGED], [0, TOP - 1.2, UPPER], [1.2, TOP - 0.5, WORN], [1.2, TOP, AGED]],
    [[0, 17], [0, HIGH - 0.4], [0.2, HIGH - 0.2, WORN], [0.85, HIGH + 0.05, WORN], [0.9, HIGH + 0.4, AGED], [0, HIGH + 0.65, AGED], [0, TOP - 1.35, UPPER], [0.3, TOP - 1, WORN], [1.15, TOP - 0.6, WORN], [1.25, TOP, AGED]],
    [[0, 17], [0, HIGH - 0.55], [0.18, HIGH - 0.45, WORN], [0.22, HIGH + 0.05, WORN], [0.85, HIGH + 0.08, WORN], [0.95, HIGH + 0.42, AGED], [0, HIGH + 0.68, AGED], [0, TOP - 1.45, UPPER], [0.25, TOP - 1.3, WORN], [0.3, TOP - 0.62, WORN], [1.12, TOP - 0.58, WORN], [1.15, TOP - 0.3, AGED], [1.28, TOP, AGED]],
  );
  sweep(out, 'brick', union, high, MIDDLE);
  const edge = high.at(-1)[0];
  const hole = Array.from({ length: n }, (_, i) => [24.55 * Math.sin((-i / n) * 2 * Math.PI), 24.55 * Math.cos((i / n) * 2 * Math.PI)]);
  if (!out.addCap('lead', 'palette:#ffffff', offset(union, edge), [hole], () => TOP, [0, 1, 0], (p) => p, TERRACE)) throw new Error('terrace');
  fan(out, 'brick', ring.map(([x, z]) => [x * (detail > 1 ? 1.009 : 1), -1.2, z * (detail > 1 ? 1.009 : 1)]).reverse(), WORN);
  if (detail < 2) return;
  fabric(out, detail);
}

/** The relieving arches, the small windows, the brackets and the blocked doors of the drum. */
function fabric(out, detail) {
  const close = detail === 3,
    d = close ? 0.07 : 0.13;
  for (let k = 2; k <= 14; k++) {
    const a = turn(k * 22.5),
      F = skin(a);
    const great = k % 2 === 0,
      rear = k >= 6 && k <= 10;
        const half = great ? 4.55 : 2.7,
      wide = great ? 1.05 : 0.8,
      n = close ? (great ? 22 : 14) : great ? 8 : 5;
    const near = k === 2 || k === 14; // the block's corner cuts these arches short
    const h = near ? 4.3 : half;
    voussoirs(out, F, 0, TOP - 1.5 - h, h, wide, n, d, rgb('efe0cd'));
    if (!rear) voussoirs(out, F, 0, HIGH - 0.6 - h, h, wide, n, d, ARCH);
    if (close && great && !rear) voussoirs(out, F, 0, LOW - 0.8 - 3.6, 3.6, 0.9, 16, d, ARCH);
    // The small windows of the upper storey, framed in white stone.
    const w = 0.5,
      y = HIGH + 0.75,
      Y = y + 1.9;
    flat(out, 'dark', F, -w, w, y, Y, close ? 0.1 : 0.16, VOID);
    if (close) {
      for (const e of [-1, 1]) stud(out, 'marble', F, Math.min(e * w, e * (w + 0.22)), Math.max(e * w, e * (w + 0.22)), y, Y, 0, 0.2, MARBLE);
      stud(out, 'marble', F, -w - 0.22, w + 0.22, Y, Y + 0.24, 0, 0.2, MARBLE);
    } else flat(out, 'marble', F, -w - 0.28, w + 0.28, y - 0.1, Y + 0.3, 0.12, MARBLE);
  }
  if (close) {
    // Brackets under the two upper cornices.
    const m = 100;
    for (let i = 0; i <= m; i++) {
      const a = OPEN + 0.03 + ((2 * Math.PI - 2 * OPEN - 0.06) * i) / m,
        F = skin(a);
      const rear = Math.abs(a - Math.PI) < 0.7;
      stud(out, 'marble', F, -0.27, 0.27, TOP - 1.05, TOP - 0.56, 0.2, 1, AGED, { top: false });
      if (!rear || i % 2) stud(out, 'marble', F, -0.24, 0.24, HIGH - 0.38, HIGH + 0.1, 0.1, 0.76, AGED, { top: false });
    }
    const B = facade([0, FRONT], [1, 0]);
    for (let i = 0; i < 24; i++) stud(out, 'marble', B, -14.95 + i * 1.3 - 0.27, -14.95 + i * 1.3 + 0.27, TOP - 1.05, TOP - 0.56, 0.2, 1, AGED, { top: false });
    for (const e of [-1, 1]) {
      const F = sideOf(e, HALF);
      for (let z = 31.6; z > 24; z -= 1.35)
        for (const [y, r] of [[TOP - 1.05, 1], [HIGH - 0.38, 0.76]]) stud(out, 'marble', F, F.at(z) - 0.27, F.at(z) + 0.27, y, y + 0.49, 0.1, r, AGED, { top: false });
      // The block's own small windows.
      for (const [z, y, h] of [[28.6, HIGH + 0.75, 1.9], [25.8, HIGH + 0.9, 1.5], [28.6, 18.4, 1.7]]) {
        const u = F.at(z);
        flat(out, 'dark', F, u - 0.45, u + 0.45, y, y + h, 0.09, VOID);
        for (const q of [-1, 1]) stud(out, 'marble', F, u + Math.min(q * 0.45, q * 0.67), u + Math.max(q * 0.45, q * 0.67), y, y + h, 0, 0.18, MARBLE);
        stud(out, 'marble', F, u - 0.67, u + 0.67, y + h, y + h + 0.22, 0, 0.18, MARBLE);
      }
    }
    // Stumps of the walls that once leaned on the drum's east side, in its sunken yard.
    for (const [deg, h] of [[-100, 3.2], [-91, 2.2], [-83, 3.7], [-74, 1.9]]) fbox(out, 'brick', skin(turn(deg)), -0.55, 0.55, -1.2, h, -0.4, 2.6, WORN);
    // Low doors into the drum's staircases.
    for (const deg of [68, 112, -112]) {
      const F = skin(turn(deg));
      pane(out, 'dark', F, arch(0, 0.75, 0.05, 2.2, 6), 0.32, VOID);
      voussoirs(out, F, 0, 2.2, 1.35, 0.6, 8, 0.3, ARCH);
    }
  }
  // The outline of a second pediment on the block's front, above the portico's roof.
  const B = facade([0, FRONT], [1, 0]);
  for (const e of [-1, 1]) {
    const a = [e * HALF, HIGH + 0.4],
      b = [0, 29.1],
      t = 0.85,
      p = 0.6;
    const q = [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] - t], [a[0], a[1] - t]];
    const face = q.map(([u, y]) => B.P(u, y, p));
    quad4(out, 'marble', ...(e > 0 ? face : face.slice().reverse()), AGED);
    const up = [B.P(...q[0], p), B.P(...q[1], p), B.P(...q[1], 0), B.P(...q[0], 0)],
      down = [B.P(...q[3], 0), B.P(...q[2], 0), B.P(...q[2], p), B.P(...q[3], p)];
    quad4(out, 'marble', ...(e > 0 ? up : up.slice().reverse()), AGED);
    quad4(out, 'marble', ...(e > 0 ? down : down.slice().reverse()), WORN);
    if (close)
      for (let i = 1; i < 12; i++) {
        const k = i / 12,
          u = a[0] * (1 - k),
          y = a[1] + (b[1] - a[1]) * k - t;
        stud(out, 'marble', B, u - 0.25, u + 0.25, y - 0.35, y + 0.12, 0, 0.45, AGED, { top: false });
      }
  }
}

// ------------------------------------------------------------------------------------------ the dome
const RIM = 5.2,
  EYE = 4.45;
function dome(out, detail) {
  const n = pick(detail, 16, 28, 48, 72);
  const rot = { capTop: false, rotation: Math.PI / n };
  if (detail === 0) {
    lathe(out, 'lead', [0, 0], [[TOP - 0.3, 24.7, 24.7], [33.4, 24.7, 24.7], [39, 17.8, 17.8], [42.9, 12, 12], [45.4, EYE, EYE]], n, LEAD, rot);
    fan(out, 'dark', lathed(EYE + 0.35, 45.2, 16), VOID);
    return;
  }
  lathe(out, 'brick', [0, 0], detail === 1 ? [[TOP - 0.3, 24.7, 24.7], [33.4, 24.7, 24.7]] : [[TOP - 0.3, 24.7, 24.7], [32.9, 24.7, 24.7], [33, 24.95, 24.95], [33.35, 24.95, 24.95]], n, MIDDLE, rot);
  // Seven steps of brick and mortar under lead, each a riser and a tread.
  const steps = pick(detail, 0, 4, 7, 7);
  const rows = [];
  let r = detail === 1 ? 24.7 : 24.95;
  for (let i = 0; i < steps; i++) {
    const inner = 23.65 - (5.8 * i) / (steps - 1),
      y = 33.35 + (5.65 * i) / steps,
      Y = 33.35 + (5.65 * (i + 1)) / steps;
    rows.push([[y, r, r], [y + 0.02, inner, inner], [Y, inner - 0.05, inner - 0.05]]);
    r = inner - 0.05;
  }
  for (const [a, b, c] of rows) {
    lathe(out, 'lead', [0, 0], [a, b], n, SEAM, rot);
    lathe(out, 'lead', [0, 0], [b, c], n, RISER, rot);
  }
  // The shallow cap: a sphere of 26.5 m, from the last step to the rim of the eye.
  const cap = (q) => 19.2 + Math.sqrt(26.5 ** 2 - q * q);
  const radii = pick(detail, [], [r, 13, 9, RIM], [r, 15.4, 12.8, 10, 7.4, RIM], [r, 16, 14, 11.8, 9.6, 7.4, RIM]);
  lathe(out, 'lead', [0, 0], radii.map((q, i) => [i ? cap(q) : 39, q, q]), n, LEAD, rot);
  const y = cap(RIM);
  lathe(out, 'bronze', [0, 0], [[y - 0.05, RIM, RIM], [y + 0.4, RIM, RIM], [y + 0.4, EYE, EYE], [y - 2, EYE, EYE]], detail === 1 ? 16 : pick(detail, 0, 0, 24, 36), LATTICE, { capTop: false });
  fan(out, 'dark', lathed(EYE + 0.2, y - (detail === 1 ? 0.2 : 1.9), detail === 1 ? 16 : 24), VOID);
  if (detail < 2) return;
  // Raised seams between the lead sheets, and two flights of steps up to the eye on the south.
  const strip = (a, w, path, lift, color) => {
    for (let i = 0; i + 1 < path.length; i++) {
      const [q, h] = path[i],
        [Q, H] = path[i + 1];
      const at = (rr, yy, u) => [rr * Math.sin(a) + u * Math.cos(a), yy + lift, rr * Math.cos(a) - u * Math.sin(a)];
      quad4(out, 'lead', at(q, h, -w), at(q, h, w), at(Q, H, w), at(Q, H, -w), color);
    }
  };
  const curveUp = radii.map((q, i) => [q, i ? cap(q) : 39]);
  if (detail === 3) for (let i = 0; i < 36; i++) strip(turn(i * 10 + 5), 0.11, curveUp, 0.09, i % 3 ? SEAM : STAIR);
  for (const deg of [143, 217]) {
    const a = turn(deg);
    strip(a, 0.55, curveUp, detail === 3 ? 0.17 : 0.2, STAIR);
    strip(a, 0.7, [[24.9, 33.5], [23.4, 34.6], [18.2, 39.35], [17.4, 39.5]], detail === 3 ? 0.35 : 0.5, STAIR);
  }
}
const lathed = (r, y, n) => Array.from({ length: n }, (_, i) => [r * Math.sin((i / n) * 2 * Math.PI), y, r * Math.cos((i / n) * 2 * Math.PI)]);

// --------------------------------------------------------------------------------------- the portico
/** One of the sixteen monoliths: an Attic base, a plain granite shaft and a Corinthian capital. */
function monolith(out, [x, z], detail, color) {
  const r = 0.74,
    y = FLOOR,
    Y = CAPITALS,
    h = 1.72;
  if (detail === 0) return lathe(out, 'granite', [x, z], [[0, 0.82, 0.82], [Y + 0.1, 0.8, 0.8]], 4, color, { capTop: false, rotation: Math.PI / 4 });
  if (detail === 1) {
    lathe(out, 'granite', [x, z], [[y - 0.05, 0.85, 0.85], [Y - h, 0.7, 0.7]], 6, color, { capTop: false });
    return lathe(out, 'marble', [x, z], [[Y - h, 0.75, 0.75], [Y + 0.05, 1.05, 1.05]], 4, LEAF, { capTop: false, rotation: Math.PI / 4 });
  }
  if (detail === 2) {
    lathe(out, 'marble', [x, z], [[y - 0.05, 1.05, 1.05], [y + 0.45, 1.02, 1.02], [y + 0.95, 0.76, 0.76]], 8, MARBLE, { capTop: false });
    lathe(out, 'granite', [x, z], [[y + 0.95, r, r], [Y - h, 0.65, 0.65]], 8, color, { capTop: false });
    return lathe(out, 'marble', [x, z], [[Y - h, 0.7, 0.7], [Y - h * 0.5, 0.86, 0.86], [Y - 0.2, 1.12, 1.12], [Y + 0.05, 1.12, 1.12]], 8, LEAF, { capTop: false });
  }
  const m = 16;
  block(out, 'marble', x - 1.03, z - 1.03, x + 1.03, z + 1.03, y - 0.03, y + 0.3, MARBLE);
  lathe(out, 'marble', [x, z], [[y + 0.28, 1.0, 1.0], [y + 0.4, 1.03, 1.03], [y + 0.52, 0.98, 0.98], [y + 0.62, 0.86, 0.86], [y + 0.74, 0.86, 0.86], [y + 0.82, 0.91, 0.91], [y + 0.92, 0.86, 0.86], [y + 1, 0.76, 0.76]], m, MARBLE, { capTop: false });
  lathe(out, 'granite', [x, z], [[y + 1, r, r], [y + 5, r * 0.985, r * 0.985], [Y - h - 0.1, 0.645, 0.645], [Y - h, 0.7, 0.7]], m, color, { capTop: false });
  const at = Y - h;
  starred(out, 'marble', [x, z], [[at - 0.02, 0.7, 0], [at + 0.45, 0.84, 0.1], [at + 0.54, 0.97, 0.2, 0, LEAF], [at + 0.68, 0.8, 0.05, 0], [at + 0.95, 0.9, 0.12, 1], [at + 1.06, 1.04, 0.22, 1, LEAF], [at + 1.2, 0.84, 0.04, 1]], m, AGED);
  // The bell opens to the four corner scrolls under the hollow-sided abacus.
  lathe(out, 'marble', [x, z], [[at + 1.1, 0.78, 0.78], [at + 1.5, 1.32, 1.32]], 4, LEAF, { capTop: false, rotation: Math.PI / 4 });
  abox(out, 'marble', [x - 1.02, at + 1.48, z - 1.02], [x + 1.02, Y + 0.02, z + 1.02], MARBLE);
}

const GLYPHS = {
  M: [0.95, [[[0.08, 0], [0.2, 1]], [[0.2, 1], [0.475, 0.1]], [[0.475, 0.1], [0.75, 1]], [[0.75, 1], [0.87, 0]]]],
  A: [0.82, [[[0.05, 0], [0.41, 1]], [[0.41, 1], [0.77, 0]], [[0.2, 0.36], [0.62, 0.36]]]],
  G: [0.88, [[[0.78, 0.84], [0.6, 0.97], [0.38, 0.97], [0.14, 0.75], [0.08, 0.5], [0.14, 0.25], [0.38, 0.03], [0.62, 0.03], [0.78, 0.14]], [[0.78, 0.02], [0.78, 0.46]]]],
  R: [0.74, [[[0.12, 0], [0.12, 1]], [[0.12, 0.96], [0.46, 0.94], [0.6, 0.75], [0.46, 0.54], [0.12, 0.5]], [[0.36, 0.52], [0.7, 0]]]],
  I: [0.28, [[[0.14, 0], [0.14, 1]]]],
  P: [0.66, [[[0.12, 0], [0.12, 1]], [[0.12, 0.96], [0.44, 0.94], [0.58, 0.72], [0.44, 0.5], [0.12, 0.46]]]],
  L: [0.6, [[[0.12, 0], [0.12, 1]], [[0.12, 0.05], [0.56, 0.05]]]],
  F: [0.6, [[[0.12, 0], [0.12, 1]], [[0.12, 0.95], [0.56, 0.95]], [[0.12, 0.53], [0.5, 0.53]]]],
  C: [0.84, [[[0.78, 0.84], [0.6, 0.97], [0.38, 0.97], [0.14, 0.75], [0.08, 0.5], [0.14, 0.25], [0.38, 0.03], [0.6, 0.03], [0.78, 0.16]]]],
  O: [0.96, [[[0.48, 0.97], [0.2, 0.84], [0.08, 0.5], [0.2, 0.16], [0.48, 0.03], [0.76, 0.16], [0.88, 0.5], [0.76, 0.84], [0.48, 0.97]]]],
  S: [0.6, [[[0.52, 0.86], [0.32, 0.97], [0.12, 0.8], [0.2, 0.6], [0.42, 0.44], [0.52, 0.24], [0.34, 0.03], [0.08, 0.14]]]],
  T: [0.7, [[[0.35, 0], [0.35, 1]], [[0.04, 0.95], [0.66, 0.95]]]],
  E: [0.6, [[[0.12, 0], [0.12, 1]], [[0.12, 0.95], [0.56, 0.95]], [[0.12, 0.53], [0.5, 0.53]], [[0.12, 0.05], [0.56, 0.05]]]],
  V: [0.82, [[[0.05, 1], [0.41, 0]], [[0.41, 0], [0.77, 1]]]],
  '.': [0.34, [[[0.11, 0.5], [0.23, 0.5]]]],
};
/** Agrippa's inscription, in bronze letters `h` metres high, centred on u = 0. */
function inscription(out, F, text, y, h, d, span) {
  const gap = 0.1;
  const width = [...text].reduce((s, c) => s + GLYPHS[c][0] + gap, -gap);
  const k = span / width,
    t = 0.066 * h;
  let u = -span / 2;
  for (const c of text) {
    const [w, strokes] = GLYPHS[c];
    for (const line of strokes)
      for (let i = 0; i + 1 < line.length; i++) {
        const a = [u + line[i][0] * k, y + line[i][1] * h],
          b = [u + line[i + 1][0] * k, y + line[i + 1][1] * h];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = [(-(b[1] - a[1]) / L) * t, ((b[0] - a[0]) / L) * t];
        quad4(out, 'bronze', F.P(a[0] - n[0], a[1] - n[1], d), F.P(b[0] - n[0], b[1] - n[1], d), F.P(b[0] + n[0], b[1] + n[1], d), F.P(a[0] + n[0], a[1] + n[1], d), LETTER);
      }
    u += (w + gap) * k;
  }
}

const F0 = facade([0, DEPTH], [1, 0]);
function portico(out, detail) {
  const U = (x, z, back = 20.5) => [[-x, back], [-x, z], [x, z], [x, back]];
  // The floor on its steps.
  sweep(out, 'marble', U(17.1, 48.3), detail < 2 ? [[0, -1.2], [0, FLOOR]] : [[0.7, -1.2], [0.7, 0.15], [0.35, 0.15], [0.35, 0.3], [0, 0.3], [0, FLOOR]], STEP, { closed: false });
  lid(out, 'marble', [[-17.1, 48.3], [17.1, 48.3], [17.1, 20.5], [-17.1, 20.5]], FLOOR, STEP);
  const s = detail < 2 ? 0 : 0.7;
  lid(out, 'marble', [[-17.1 - s, 20.5], [17.1 + s, 20.5], [17.1 + s, 48.3 + s], [-17.1 - s, 48.3 + s]], -1.2, STEP);
  // Columns: eight across the front, grey but for the east corner, and two rows of four, rose, behind.
  for (const e of [-1, 1]) {
    for (const x of AXES) monolith(out, [e * x, ROW], detail, e < 0 && x === 15.7 ? PINK : GREY);
    if (detail) for (const x of [6.8, 15.7]) for (const z of [42.2, 37.7]) monolith(out, [e * x, z], detail, PINK);
  }
  // The entablature, round the portico and back along the block to the drum.
  const path = U(PORCH, DEPTH);
  const order = pick(
    detail,
    [[0, CAPITALS], [0, 16.6], [1.1, EAVES], [-0.05, EAVES]],
    [[0, CAPITALS], [0, 16.6], [1.1, 16.9, SHADE], [1.1, EAVES], [-0.05, EAVES]],
    [[0, CAPITALS], [0, 15.4], [0.12, 15.6], [0, 15.62], [0, 16.5], [0.2, 16.75, SHADE], [0.95, 16.85, SHADE], [1.1, EAVES], [-0.05, EAVES]],
    [[0, CAPITALS], [0, 14.95], [0.05, 14.97], [0.05, 15.4], [0.16, 15.48], [0.16, 15.62], [0.02, 15.64], [0.02, 16.5], [0.14, 16.56], [0.18, 16.78], [0.3, 16.82, SHADE], [0.98, 16.94, SHADE], [0.98, 17.12], [1.1, 17.3], [1.1, EAVES], [-0.05, EAVES]],
  );
  sweep(out, 'marble', path, order, MARBLE, { closed: false });
  const inner = [[-PORCH + 1.5, 32.6], [-PORCH + 1.5, DEPTH - 1.5], [PORCH - 1.5, DEPTH - 1.5], [PORCH - 1.5, 32.6]];
  const outer = [[-PORCH, 32.6], [-PORCH, DEPTH], [PORCH, DEPTH], [PORCH, 32.6]];
  for (let i = 0; i < 3; i++) {
    const [a, b, c, e] = [outer[i], outer[i + 1], inner[i + 1], inner[i]].map(([x, z]) => [x, CAPITALS, z]);
    if (detail) quad4(out, 'marble', a, e, c, b, AGED);
    if (detail) quad4(out, 'marble', c, e, [e[0], 16.25, e[2]], [c[0], 16.25, c[2]], SHADE);
  }
  lid(out, 'dark', [[-PORCH + 1.4, 26.5], [PORCH - 1.4, 26.5], [PORCH - 1.4, DEPTH - 1.4], [-PORCH + 1.4, DEPTH - 1.4]], 16.2, CEILING);
  if (detail > 1)
    for (const e of [-1, 1]) {
      // The inner colonnades carry beams to the wall; above them the bronze trusses are long gone.
      fbox(out, 'marble', sideOf(1, e * 6.8 + 0.65), -DEPTH + 1.4, -32.6, CAPITALS, 16.3, -1.3, 0, AGED, { bottom: true });
      if (detail === 3) for (const z of [37.7, 42.2]) fbox(out, 'dark', facade([0, z + 0.25], [1, 0]), e > 0 ? 7.4 : -15, e > 0 ? 15 : -7.4, 15.7, 16.3, -0.5, 0, rgb('6b5540'), { bottom: true });
    }
  gable(out, detail);
  behind(out, detail);
}

/** The pediment, its raking cornices with their brackets, and the tiled roof. */
function gable(out, detail) {
  const p = 1.1,
    drop = detail ? 0.95 : 0.6;
  const x = EDGE - (drop - 0.02) / PITCH; // where the raking cornice leaves the level one
  const Q = F0.P;
  const top = RIDGE - drop;
  tri(out, 'marble', Q(-x, EAVES, 0.02), Q(x, EAVES, 0.02), Q(0, top, 0.02), detail ? AGED : MARBLE);
  for (const e of [-1, 1]) {
    const put = (slot, pts, color) => quad4(out, slot, ...(e < 0 ? pts : pts.slice().reverse()), color);
    if (detail < 2) {
      put('marble', [Q(e * EDGE, EAVES, p), Q(e * x, EAVES, p), Q(0, top, p), Q(0, RIDGE, p)], MARBLE);
      put('marble', [Q(e * x, EAVES, p), Q(e * x, EAVES, 0), Q(0, top, 0), Q(0, top, p)], SHADE);
    } else {
      // Gutter, soffit and bed mould, each a run up the slope.
      const at = (k, d) => {
        const X = EDGE - k / PITCH;
        return [Q(e * X, EAVES, d), Q(0, RIDGE - k, d)];
      };
      const runs = [[0, p, 0.32, p, MARBLE], [0.32, p, 0.36, 0.98, SHADE], [0.36, 0.98, 0.54, 0.95, MARBLE], [0.54, 0.95, 0.6, 0.3, SHADE], [0.6, 0.3, 0.92, 0.02, AGED]];
      for (const [k0, d0, k1, d1, color] of runs) {
        const [a, b] = at(k0, d0),
          [c, f] = at(k1, d1);
        put('marble', [a, c, f, b], color);
      }
    }
    // The tiles run back over the block's shoulders to the drum.
    put('tile', [Q(e * EDGE, EAVES, p), Q(0, RIDGE, p), [0, RIDGE, FRONT - 0.1], [e * EDGE, EAVES, FRONT - 0.1]], TILE);
    const X = HALF - 0.1,
      y = EAVES + (EDGE - X) * PITCH;
    put('tile', [[e * EDGE, EAVES, FRONT - 0.1], [e * X, y, FRONT - 0.1], [e * X, y, 19.5], [e * EDGE, EAVES, 19.5]], TILE);
  }
  if (detail < 2) return;
  if (detail === 3) {
    fbox(out, 'tile', facade([0, DEPTH + p], [1, 0]), -0.28, 0.28, RIDGE - 0.12, RIDGE + 0.2, -(DEPTH + p - FRONT), 0.02, TILE);
    // Courses of cover tiles down the slopes.
    for (const e of [-1, 1])
      for (let i = 0; i < 26; i++) {
        const z = 48.2 - i * 0.6;
        const pts = [[e * (EDGE - 0.1), EAVES + 0.13, z], [e * 0.2, RIDGE + 0.03, z], [e * 0.2, RIDGE + 0.03, z - 0.2], [e * (EDGE - 0.1), EAVES + 0.13, z - 0.2]];
        quad4(out, 'tile', ...(e < 0 ? pts : pts.reverse()), i % 3 ? rgb('c4b09a') : rgb('a8947f'));
      }
    // Brackets under the level and the raking cornices.
    const bracket = (F, u, y, d0, d1, h = 0.26) => stud(out, 'marble', F, u - 0.17, u + 0.17, y - h, y + 0.03, d0, d1, MARBLE, { top: false });
    for (let i = 0; i < 40; i++) bracket(F0, -16.38 + i * 0.84, 16.9, 0.2, 0.88);
    for (const e of [-1, 1]) {
      const F = sideOf(e, PORCH);
      for (let z = 47; z > 23; z -= 0.86) bracket(F, F.at(z), 16.9, 0.2, 0.88);
      for (let i = 0; i < 19; i++) {
        const u = 15 - i * 0.8;
        bracket(F0, e * u, RIDGE - 0.6 - u * PITCH, 0.1, 0.82, 0.3);
      }
    }
    // The holes that held a bronze emblem.
    for (let i = 0; i < 44; i++) {
      const a = i * 2.39996,
        q = Math.sqrt((i + 0.5) / 44);
      const u = q * 11.5 * Math.cos(a),
        y = EAVES + 0.35 + (0.5 + 0.5 * q * Math.sin(a)) * Math.max(0, top - 0.9 - Math.abs(u) * PITCH - EAVES);
      flat(out, 'dark', F0, u - 0.09, u + 0.09, y, y + 0.18, 0.06, rgb('8b7f6b'));
    }
    // Joints of the pediment's marble blocks.
    for (let y = EAVES + 1.15; y < top - 0.6; y += 1.15) {
      const w = (top - y) / PITCH - 0.3;
      flat(out, 'marble', F0, -w, w, y, y + 0.06, 0.05, rgb('c9bea9'));
    }
  }
  inscription(out, F0, 'M.AGRIPPA.L.F.COS.TERTIVM.FECIT', 15.72, 0.7, detail === 3 ? 0.07 : 0.14, 20.6);
}

/** A half-dome over a niche whose plan is `at(i, y, radius)`; its rim follows an arch of twice `rows` steps. */
function conch(out, at, m, rows, half, spring, color) {
  const level = (j) => [spring + half * Math.sin((j / rows) * (Math.PI / 2)), half * Math.cos((j / rows) * (Math.PI / 2))];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < m; i++) {
      const [y, q] = level(j),
        [Y, k] = level(j + 1);
      if (j + 1 === rows) tri(out, 'brick', at(i, y, q), at(i + 1, y, q), at(0, Y, 0), color);
      else quad4(out, 'brick', at(i, y, q), at(i + 1, y, q), at(i + 1, Y, k), at(i, Y, k), color);
    }
}

/** The wall behind the columns: two great niches, the bronze door in its recess, and the block's marble sides. */
function behind(out, detail) {
  const W = facade([0, WALL], [1, 0]);
  const y1 = 16.3;
  if (detail < 2) {
    for (const e of [-1, 1]) {
      const [a, b] = e < 0 ? [-PORCH, -5.4] : [5.4, PORCH];
      flat(out, 'marble', W, a, b, 0, y1, 0, PIER);
      if (detail) pane(out, 'dark', W, arch(e * 11.25, 2.9, FLOOR, 10.2, 3), 0.12, VOID);
      const F = sideOf(e, PORCH);
      const [u0, u1] = [F.at(e > 0 ? WALL : 20.5), F.at(e > 0 ? 20.5 : WALL)];
      flat(out, 'marble', F, u0, u1, 0, CAPITALS + 0.1, 0, MARBLE);
    }
    flat(out, 'dark', W, -5.5, 5.5, 0, y1, detail ? -5 : -0.5, VOID);
    if (detail) {
      for (const e of [-1, 1]) {
        const F = sideOf(-e, -5.4);
        const us = [F.at(WALL), F.at(28.6)].sort((p, q) => p - q);
        flat(out, 'marble', F, us[0], us[1], 0, y1, 0, PIER);
      }
      flat(out, 'bronze', W, -2.3, 2.3, FLOOR, 7.6, -4.85, BRONZE);
    }
    return;
  }
  const n = detail === 3 ? 12 : 6;
  for (const e of [-1, 1]) {
    const c = e * 11.25,
      half = 2.9,
      spring = 10.2;
    const hole = arch(c, half, FLOOR + 0.02, spring, n);
    pierced(out, 'marble', W, e < 0 ? [-PORCH, -5.4] : [5.4, PORCH], [FLOOR, y1], hole, 0, PIER);
    // The apse of the niche and its half-dome.
    const m = detail === 3 ? 8 : 4;
    const at = (i, y, q = half) => {
      const a = Math.PI * (1 - i / m);
      return [c + q * Math.cos(a), y, WALL - q * Math.sin(a)];
    };
    for (let i = 0; i < m; i++) quad4(out, 'brick', at(i, FLOOR), at(i + 1, FLOOR), at(i + 1, spring), at(i, spring), WORN);
    conch(out, at, m, n / 2, half, spring, WORN);
    // Pilasters framing the niche, and panels of carved garlands beside the door.
    for (const x of [6.8, 15.65]) {
      stud(out, 'marble', W, e * x - 0.72, e * x + 0.72, FLOOR - 0.05, CAPITALS - 1.6, 0, 0.35, MARBLE, { top: false, bottom: false });
      stud(out, 'marble', W, e * x - 0.85, e * x + 0.85, CAPITALS - 1.6, CAPITALS + 0.1, 0, 0.5, LEAF);
      stud(out, 'marble', W, e * x - 0.9, e * x + 0.9, FLOOR - 0.05, FLOOR + 0.8, 0, 0.55, MARBLE, { bottom: false });
    }
    // The recess's side walls.
    const F = sideOf(-e, -5.4);
    const us = [F.at(WALL), F.at(27)].sort((p, q) => p - q);
    flat(out, 'marble', F, us[0], us[1], FLOOR, y1, 0, PIER);
    for (const z of [32.8, 28.4]) {
      stud(out, 'marble', F, F.at(z) - 0.65, F.at(z) + 0.65, FLOOR - 0.05, 12.9, 0, 0.3, MARBLE, { bottom: false });
      stud(out, 'marble', F, F.at(z) - 0.75, F.at(z) + 0.75, 12.9, CAPITALS, 0, 0.42, LEAF);
    }
    if (detail === 3)
      for (const [y, h] of [[1.6, 2.4], [5, 2], [8, 3.4]]) stud(out, 'marble', F, F.at(30.6) - 0.95, F.at(30.6) + 0.95, y, y + h, 0, 0.14, AGED);
  }
  flank(out, detail);
  // The doorway: the bronze doors between bronze pilasters, a grille above, a marble frame round all.
  const D = facade([0, 27], [1, 0]);
  flat(out, 'marble', D, -5.45, 5.45, FLOOR, y1, 0, PIER);
  const w = 3,
    H = 12;
  stud(out, 'marble', D, -w - 0.9, -w, FLOOR, H + 0.9, 0, 0.45, MARBLE, { bottom: false });
  stud(out, 'marble', D, w, w + 0.9, FLOOR, H + 0.9, 0, 0.45, MARBLE, { bottom: false });
  stud(out, 'marble', D, -w, w, H, H + 0.9, 0, 0.45, MARBLE, { bottom: true });
  stud(out, 'marble', D, -w - 1.3, w + 1.3, H + 0.9, H + 1.4, 0, 0.8, MARBLE);
  flat(out, 'bronze', D, -w, w, 8.4, H, 0.12, VOID);
  flat(out, 'bronze', D, -w, w, FLOOR, 8.4, 0.14, BRONZE);
  if (detail < 3) return;
  for (const e of [-1, 1]) {
    stud(out, 'bronze', D, e < 0 ? -w : w - 0.55, e < 0 ? -w + 0.55 : w, FLOOR, 8.2, 0.1, 0.32, LATTICE);
    for (const [y, h] of [[0.9, 1.6], [2.8, 2.3], [5.4, 2.3]]) stud(out, 'bronze', D, e < 0 ? -2.2 : 0.25, e < 0 ? -0.25 : 2.2, y, y + h, 0.1, 0.24, LATTICE);
  }
  stud(out, 'bronze', D, -w, w, 8.2, 8.7, 0.1, 0.4, LATTICE);
  for (let i = 1; i < 10; i++) flat(out, 'bronze', D, -w + i * 0.6 - 0.07, -w + i * 0.6 + 0.07, 8.7, H, 0.2, LATTICE);
  for (let i = 1; i < 5; i++) flat(out, 'bronze', D, -w, w, 8.7 + i * 0.66 - 0.07, 8.7 + i * 0.66 + 0.07, 0.24, LATTICE);
}

/** The block's flanks under the entablature: worn marble between fluted pilasters. */
function flank(out, detail) {
  for (const e of [-1, 1]) {
    const F = sideOf(e, PORCH);
    const [a, b] = [F.at(WALL), F.at(20.5)].sort((p, q) => p - q);
    flat(out, 'marble', F, a, b, FLOOR - 0.05, CAPITALS + 0.05, 0, AGED);
    for (const z of [33, 26.4]) {
      const u = F.at(z),
        lo = z === 33 && e > 0 ? u - 0.7 : u - 0.7;
      stud(out, 'marble', F, lo, lo + 1.4, FLOOR, CAPITALS - 1.65, 0, 0.22, MARBLE, { bottom: false });
      stud(out, 'marble', F, lo - 0.12, lo + 1.52, CAPITALS - 1.65, CAPITALS + 0.02, 0, 0.36, LEAF);
      stud(out, 'marble', F, lo - 0.14, lo + 1.54, FLOOR, FLOOR + 0.8, 0, 0.36, MARBLE, { bottom: false });
      if (detail === 3) for (let i = 0; i < 5; i++) flat(out, 'marble', F, lo + 0.14 + i * 0.25, lo + 0.26 + i * 0.25, FLOOR + 1, CAPITALS - 1.75, 0.26, SHADE);
    }
    if (detail < 3) continue;
    for (const [y, h, c] of [[1.4, 3.2, PIER], [5.2, 1.5, MARBLE], [7.3, 3.4, PIER], [11.2, 1.2, MARBLE]]) stud(out, 'marble', F, F.at(29.7) - 2.3, F.at(29.7) + 2.3, y, y + h, 0, 0.1, c);
  }
}

// ----------------------------------------------------------------------------------- behind the rotunda
const BACK = -33.3,
  OUT = 24.4,
  IN = 17.5;
const slope = (z) => 15 + ((z + 13) / (BACK + 13)) * 3.6; // the leaning tops of the two side walls
function remains(out, detail) {
  const ledge = 12,
    set = -30,
    crown = 17.5;
  const B = facade([0, BACK], [-1, 0]),
    U = facade([0, set], [-1, 0]);
  for (const e of [-1, 1]) {
    const F = sideOf(e, OUT);
    const wall = (G, za, zb, y, color) => {
      const [p, q] = [za, zb].sort((m, n) => G.at(m) - G.at(n));
      quad4(out, 'brick', G.P(G.at(p), y, 0), G.P(G.at(q), y, 0), G.P(G.at(q), slope(q), 0), G.P(G.at(p), slope(p), 0), color);
    };
    wall(F, BACK, -11.5, -1.2, REAR);
    if (detail) wall({ ...facade([e * IN, 0], [0, e]), at: (z) => e * z }, BACK, -20.5, ledge - 0.1, REAR);
    const [a, b] = e < 0 ? [IN, OUT] : [-OUT, -IN];
    flat(out, 'brick', B, a, b, -1.2, slope(BACK), 0, REAR);
    // Its sloping top.
    const top = [[e * IN, slope(-20.5), -20.5], [e * OUT, slope(-11.5), -11.5], [e * OUT, slope(BACK), BACK], [e * IN, slope(BACK), BACK]];
    quad4(out, 'brick', ...(e > 0 ? [top[0], top[1], top[2], top[3]] : [top[1], top[0], top[3], top[2]]), WORN);
    if (detail > 1) side(out, F, e, detail);
  }
  flat(out, 'brick', U, -IN, IN, ledge - 0.1, crown, 0, REAR);
  lid(out, 'brick', [[-IN, -20.5], [IN, -20.5], [IN, set], [-IN, set]], crown, WORN);
  lid(out, 'brick', [[-IN, set + 0.1], [IN, set + 0.1], [IN, BACK], [-IN, BACK]], ledge, WORN);
  lid(out, 'brick', [[-OUT, BACK], [OUT, BACK], [OUT, -11.5], [-OUT, -11.5]], -1.2, WORN);
  const n = pick(detail, 2, 4, 7, 12);
  const windows = [[0, 3.5], [-9.4, 2.7], [9.4, 2.7]];
  if (detail)
    for (const [u, r] of windows) {
      pane(out, 'dark', U, arch(u, r, ledge + 0.3, ledge + 0.4, n), detail === 3 ? 0.06 : 0.14, GLASS);
      if (detail > 1) voussoirs(out, U, u, ledge + 0.4, r + 0.55, 0.55, n + 2, detail === 3 ? 0.14 : 0.2, ARCH);
      if (detail === 3) for (let k = -2; k <= 2; k++) flat(out, 'bronze', U, u + (k * r) / 3 - 0.06, u + (k * r) / 3 + 0.06, ledge + 0.35, ledge + 0.4 + Math.sqrt(r * r - ((k * r) / 3) ** 2) - 0.06, 0.12, LATTICE);
    }
  if (detail < 2) {
    flat(out, 'brick', B, -IN, IN, -1.2, ledge, 0, REAR);
    if (detail) pane(out, 'dark', B, arch(0, 4.1, 0.1, 5.2, 4), 0.14, VOID);
    return;
  }
  // The great niche of the basilica's end wall, with smaller ones on both sides.
  const spring = 5.2,
    half = 4.1,
    m = detail === 3 ? 12 : 6;
  pierced(out, 'brick', B, [-5.2, 5.2], [-1.2, ledge], arch(0, half, 0.1, spring, m), 0, REAR);
  const at = (i, y, q = half) => {
    const a = Math.PI * (1 - i / m);
    return B.P(q * Math.cos(a), y, -q * Math.sin(a) * 0.72);
  };
  lid(out, 'brick', Array.from({ length: m + 1 }, (_, i) => at(i, 0)).map(([x, , z]) => [x, z]), 0.1, WORN);
  for (let i = 0; i < m; i++) {
    quad4(out, 'brick', at(i, 0.1), at(i + 1, 0.1), at(i + 1, spring), at(i, spring), TOOTH);
  }
  conch(out, at, m, m / 2, half, spring, TOOTH);
  voussoirs(out, B, 0, spring, half + 1, 1, detail === 3 ? 24 : 9, detail === 3 ? 0.07 : 0.13, ARCH);
  for (const e of [-1, 1]) {
    flat(out, 'brick', B, e < 0 ? -IN : 5.2, e < 0 ? -5.2 : IN, -1.2, ledge, 0, REAR);
    const d = detail === 3 ? 0.06 : 0.13;
    flat(out, 'dark', B, e * 7.9 - 0.65, e * 7.9 + 0.65, 1.6, 4.9, d, TOOTH);
    pane(out, 'dark', B, arch(e * 10.4, 0.85, 1.5, 4.3, detail === 3 ? 8 : 4), d, TOOTH);
    flat(out, 'dark', B, e * 13.8 - 1.35, e * 13.8 + 1.35, 1.4, 5.8, d, TOOTH);
    if (detail === 3) {
      voussoirs(out, B, e * 10.4, 4.3, 1.45, 0.6, 9, 0.07, ARCH);
      voussoirs(out, B, e * 13.8, 6.4, 2.1, 0.7, 12, 0.07, ARCH);
      flat(out, 'brick', B, e * 13.8 - 1.5, e * 13.8 + 1.5, 5.8, 6.4, 0.09, ARCH);
      // Toothed brickwork where the basilica's side walls were broken off.
      for (let y = 0.8; y < slope(BACK) - 0.6; y += 0.7) stud(out, 'brick', B, e < 0 ? -20.4 : 18.2, e < 0 ? -18.2 : 20.4, y, y + 0.34, 0, 0.34, TOOTH);
      for (let y = ledge + 0.3; y < crown - 0.3; y += 0.7) stud(out, 'brick', U, e < 0 ? -15.4 : 13.4, e < 0 ? -13.4 : 15.4, y, y + 0.34, 0, 0.4, TOOTH);
    }
    // Pieces of the marble frieze and cornice still in place.
    stud(out, 'marble', B, e * 6.7 - 2.1, e * 6.7 + 2.1, 10.2, 11.3, 0, e < 0 ? 1.5 : 0.35, MARBLE);
    stud(out, 'marble', B, e * 6.4 - 1.8, e * 6.4 + 1.8, 11.3, ledge + 0.15, 0, e < 0 ? 2.1 : 0.9, AGED);
    stud(out, 'marble', B, e * 13.6 - 1.5, e * 13.6 + 1.5, 10.6, 11.7, 0, 0.35, AGED);
    // The brick stubs above, between the drum's rear windows.
    fbox(out, 'brick', skin(Math.PI), e * 3 - 0.9, e * 3 + 0.9, HIGH + 1.2, HIGH + 4.6, -0.2, 0.9, WORN, { bottom: true });
  }
  // One fluted column stands; its twin on the east is a stump.
  const col = (u, Y, whole) => {
    const [x, , z] = B.P(u, 0, 0.95);
    const s = detail === 3 ? 20 : 8;
    lathe(out, 'marble', [x, z], [[-0.1, 0.95, 0.95], [0.35, 0.92, 0.92], [0.7, 0.68, 0.68]], detail === 3 ? 12 : 8, MARBLE, { capTop: false });
    if (detail === 3) starred(out, 'marble', [x, z], [[0.65, 0.66, 0.07], [whole ? Y - 1.5 : Y, whole ? 0.57 : 0.62, 0.07]], s, MARBLE);
    else lathe(out, 'marble', [x, z], [[0.65, 0.66, 0.66], [whole ? Y - 1.5 : Y, 0.58, 0.58]], s, MARBLE, { capTop: false });
    if (whole) {
      lathe(out, 'marble', [x, z], [[Y - 1.5, 0.62, 0.62], [Y - 0.75, 0.78, 0.78], [Y - 0.2, 1, 1], [Y, 1, 1]], detail === 3 ? 12 : 8, LEAF);
    } else lid(out, 'marble', Array.from({ length: 8 }, (_, i) => [x + 0.6 * Math.sin((i / 8) * 2 * Math.PI), z + 0.6 * Math.cos((i / 8) * 2 * Math.PI)]), Y, AGED);
  };
  col(-5.9, 10.25, true);
  col(5.9, 4.4, false);
}

/** The leaning side walls: arches bricked into them, a few windows and a door. */
function side(out, F, e, detail) {
  const close = detail === 3,
    d = close ? 0.07 : 0.13;
  const hole = (z, w, y, h) => {
    const u = F.at(z);
    flat(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, d + 0.02, VOID);
  };
  const ring = (z, spring, r, wide, k = 14) => voussoirs(out, F, F.at(z), spring, r, wide, close ? k : 7, d, ARCH);
  if (e < 0) {
    hole(-23.6, 1.3, 9.2, 3);
    ring(-23.6, 9.6, 3.6, 1);
    hole(-16.6, 1.2, 5.6, 3.6);
    ring(-16.6, 7.6, 2.5, 0.8);
    ring(-26.4, 1.2, 3.4, 0.9);
    pane(out, 'bronze', F, arch(F.at(-26.4), 0.95, 0.1, 2.7, close ? 8 : 4), d + 0.02, rgb('56604f'));
  } else {
    pane(out, 'dark', F, [[-1.6, 11.6], [-1.6, 12.9], [-0.8, 13.3], [0.8, 13.3], [1.6, 12.9], [1.6, 11.6]].map(([u, y]) => [u + F.at(-24), y]), d + 0.02, VOID);
    ring(-24, 10.2, 4.3, 1);
    ring(-16.8, 8.8, 2.7, 0.8);
    ring(-24, 1.2, 4, 0.9);
    pane(out, 'dark', F, arch(F.at(-24), 1.7, 0.1, 1.2, close ? 8 : 4), d + 0.02, VOID);
    ring(-16.8, 1, 2.9, 0.8);
  }
  if (!close) return;
  stud(out, 'bronze', F, F.at(-29.3) - 0.11, F.at(-29.3) + 0.11, -0.5, slope(-29.3) - 0.3, 0, 0.22, VOID);
  // The stone coping of the leaning top.
  const [p, q] = [BACK - 0.1, -12.2].sort((m, n) => F.at(m) - F.at(n));
  const P = (z, dy, k) => F.P(F.at(z), slope(z) + dy, k);
  quad4(out, 'brick', P(p, -0.3, 0.25), P(q, -0.3, 0.25), P(q, 0.12, 0.25), P(p, 0.12, 0.25), AGED);
  quad4(out, 'brick', P(p, 0.12, 0.25), P(q, 0.12, 0.25), P(q, 0.12, -0.8), P(p, 0.12, -0.8), AGED);
  quad4(out, 'brick', P(p, -0.3, 0), P(q, -0.3, 0), P(q, -0.3, 0.25), P(p, -0.3, 0.25), WORN);
}

export const parts = { rotunda, dome, portico, remains };
function pantheon(out, detail) {
  for (const part of Object.values(parts)) part(out, detail);
}

export const raw = {
  skyline: (out) => pantheon(out, 0),
  district: (out) => pantheon(out, 1),
  street: (out) => pantheon(out, 2),
  closeup: (out) => pantheon(out, 3),
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'marble', 'granite', 'lead', 'tile', 'dark', 'bronze'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
