/**
 * The Malleco Viaduct at Collipulli, Chile (Victorino Aurelio Lastarria, made by Schneider & Cie of Le Creusot, 1890): a railway bridge of steel
 * lattice girders, five spans of 69.5 m on four towers up to 75.7 m high, strengthened in the 1920s with brackets at the towers and a small
 * tower in each end span; masonry approaches with blind arches at both ends. The steel is painted yellow.
 *
 * Frame (footprint.json, heading 73.76 degrees): +X runs along the line to the north (Collipulli), +Z faces the motorway (east); the origin
 * lies on the axis in the middle of the mapped bridge, 12.5 m north of the middle of the steelwork. Y = 0 lies at 157 m, 3 m over the river's bed, the rails lie at Y = 83. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A balustrade: a solid band from afar; plinth, rail, piers and balusters from nearby. */
function balustrade(out, F, a, b, y, Y, d, detail, { pier = 5, color = PALE, slot = 'trim', step = 0.62, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, a, b, y, y + h * 0.2, d - thick, d, color);
  fbox(out, slot, F, a, b, Y - h * 0.18, Y, d - thick, d + 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / (detail === 3 ? pier : pier * 1.7)));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 2.4));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.28);
    for (let k = 0; k < m; k++) {
      const c = u + 0.3 + (run * (k + 0.5)) / m;
      flat(out, slot, F, c - w, c + w, y + h * 0.18, Y - h * 0.16, d - thick * 0.3, color);
      quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), color);
      if (detail === 3) {
        quad4(out, slot, F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.7), color);
        quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.3), F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.3), color);
      }
    }
  }
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Block letters of plain strokes, set out along a wall between u0 and u1. */
const GLYPHS = {
  A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], B: [[0, 0, 0, 1, 0.7, 1, 0.85, 0.77, 0.7, 0.53, 0, 0.53], [0.7, 0.53, 0.95, 0.27, 0.7, 0, 0, 0]], C: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.15]],
  D: [[0, 0, 0, 1, 0.6, 1, 1, 0.65, 1, 0.35, 0.6, 0, 0, 0]], E: [[0.85, 1, 0, 1, 0, 0, 0.85, 0], [0, 0.52, 0.7, 0.52]], F: [[0.85, 1, 0, 1, 0, 0], [0, 0.52, 0.7, 0.52]], G: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.2, 1, 0.48, 0.6, 0.48]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.52, 1, 0.52]], I: [[0.5, 0, 0.5, 1]], L: [[0, 1, 0, 0, 0.8, 0]], M: [[0, 0, 0, 1, 0.5, 0.35, 1, 1, 1, 0]], N: [[0, 0, 0, 1, 1, 0, 1, 1]], O: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0]],
  P: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48]], R: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48], [0.45, 0.48, 1, 0]], S: [[0.95, 0.87, 0.7, 1, 0.3, 1, 0.03, 0.77, 0.25, 0.55, 0.75, 0.46, 0.97, 0.23, 0.7, 0, 0.3, 0, 0.03, 0.14]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], U: [[0, 1, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.3, 1, 1]], V: [[0, 1, 0.5, 0, 1, 1]], X: [[0, 0, 1, 1], [0, 1, 1, 0]], Y: [[0, 1, 0.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0]],
};

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  timber: { slot: 'roof', graph: 'wood_plain', roughness: 0.95 },
};

const YELLOW = rgb('dcae30'),
  DEEP = rgb('c4972a'),
  STONE = rgb('a69c8b'),
  PALE = rgb('b8ae9d'),
  CONCRETE = rgb('9d978b'),
  BOARD = rgb('6b5f50'),
  RAIL = rgb('8a8580');
export const RAILS = 83;
const TOP = 82.3,
  LOW = 76,
  APEX = 68.8,
  W = 2.25;
/** The viaduct's ends; half the length of the girders; where the steelwork's middle lies: the towers stand as mapped, 12.5 m south. */
export const END = 208.25;
const GIRDER = 173.75;
const MID = -12.5;
const PANEL = 69.5 / 22;
/** The main and the small towers from the middle of the steelwork, with their feet. */
const TOWERS = [[-104.25, 31.7], [-34.75, 7.7], [34.75, -0.3], [104.25, 31.7]];
const SMALL = [[-145.3, 47.4], [145.3, 48.5]];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(...a);
  return a.map((v) => v / l);
};

/** A straight steel member from a to b, w wide in the plane square to n and t thick along it; `thin` makes it a three-sided prism. */
function bar(out, a, b, w, t, n, color = YELLOW, thin = false, slot = 'steel') {
  const d = unit(sub(b, a)),
    s = unit(cross(n, d)),
    m = cross(d, s);
  const at = (p, u, v) => p.map((q, i) => q + s[i] * u * (w / 2) + m[i] * v * (t / 2));
  const side = (u, v, U, V) => quad4(out, slot, at(a, u, v), at(b, u, v), at(b, U, V), at(a, U, V), color);
  side(1, 1, -1, 1);
  if (thin) {
    side(-1, 1, 0, -1);
    return side(0, -1, 1, 1);
  }
  side(-1, -1, 1, -1);
  side(1, -1, 1, 1);
  side(-1, 1, -1, -1);
}

const Z = [0, 0, 1],
  X = [1, 0, 0],
  Y = [0, 1, 0];

/** The two lattice girders with the bracing between them. */
function girders(out, detail) {
  const thin = detail < 3;
  const step = [5, 2, 1, 1][detail];
  const n = 110 / step + (110 % step ? 1 : 0);
  const x = (i) => Math.min(GIRDER, -GIRDER + i * step * PANEL);
  const [cw, dw, pw] = [[0.8, 0.6, 0.55, 0.55][detail], [0.55, 0.4, 0.26, 0.24][detail], [0.5, 0.42, 0.34, 0.32][detail]];
  for (const s of detail ? [-1, 1] : [0]) {
    const z = s * W;
    for (const y of [TOP - 0.28, LOW + 0.28]) abox(out, 'steel', [-GIRDER, y - cw / 2, z - (detail ? 0.24 : 2.4)], [GIRDER, y + cw / 2, z + (detail ? 0.24 : 2.4)], YELLOW);
    if (detail > 1) for (const y of [TOP - 0.02, LOW - 0.02]) abox(out, 'steel', [-GIRDER, y - 0.05, z - 0.36], [GIRDER, y + 0.05, z + 0.36], DEEP);
    for (const i of range(n + 1)) {
      if (detail > 1) bar(out, [x(i), LOW + 0.4, z], [x(i), TOP - 0.4, z], pw, 0.36, Z, YELLOW, thin);
      const k = detail > 1 ? 2 : 1;
      if (i + k > n) continue;
      bar(out, [x(i), LOW + 0.4, z + 0.09 * s], [x(i + k), TOP - 0.4, z + 0.09 * s], dw, 0.12, Z, YELLOW, thin);
      bar(out, [x(i), TOP - 0.4, z - 0.09 * s], [x(i + k), LOW + 0.4, z - 0.09 * s], dw, 0.12, Z, YELLOW, thin);
    }
    // The half diagonals of the first and last panel.
    if (detail > 1) for (const e of [-1, 1]) for (const q of [TOP - 0.4, LOW + 0.4]) bar(out, [e * GIRDER, (LOW + TOP) / 2, z], [e * (GIRDER - PANEL), q, z], dw, 0.12, Z, YELLOW, thin);
  }
  if (detail < 2) return;
  const m = detail > 2 ? 1 : 2;
  for (const i of range(n / m)) {
    const [a, b] = [x(i * m), x((i + 1) * m)];
    for (const y of [LOW + 0.05, TOP - 0.55]) {
      bar(out, [a, y, -W], [b, y, W], 0.18, 0.1, Y, DEEP, true);
      if (detail > 2) bar(out, [a, y - 0.02, W], [b, y - 0.02, -W], 0.18, 0.1, Y, DEEP, true);
      bar(out, [a, y, -W], [a, y, W], 0.24, 0.24, Y, DEEP, thin);
    }
    if (detail > 2) {
      bar(out, [a, LOW + 0.3, -W], [a, TOP - 0.6, W], 0.16, 0.1, X, DEEP, true);
      bar(out, [a, TOP - 0.6, -W], [a, LOW + 0.3, W], 0.16, 0.1, X, DEEP, true);
    }
  }
}

/** The brackets at a main tower: seven panels to each side, down to a point in front of the tower's leg. */
function brackets(out, [c], detail) {
  const L = 7 * PANEL;
  const chord = (k) => LOW - ((LOW - APEX) * (7 - k)) / 7;
  const thin = detail < 2;
  for (const e of [-1, 1]) {
    for (const s of [-1, 1]) {
      const z = s * (W + 0.05);
      bar(out, [c, APEX, z], [c + e * L, LOW, z], detail ? 0.55 : 0.8, 0.5, Z, YELLOW, detail < 1);
      if (detail < 1) continue;
      for (const k of range(7)) {
        if (detail < 2 && k % 2 === 0) continue;
        const u = c + e * k * PANEL;
        if (k) bar(out, [u, chord(k), z], [u, LOW, z], 0.24, 0.2, Z, YELLOW, thin);
        if (k < 6 && detail > 1) bar(out, [u + e * PANEL * 0.5, chord(k + 0.5), z], [u + e * PANEL, LOW, z], 0.24, 0.2, Z, YELLOW, thin);
        if (k < 6 && detail > 2) bar(out, [u + e * PANEL * 0.5, chord(k + 0.5), z], [u, LOW, z], 0.2, 0.16, Z, YELLOW, thin);
      }
    }
    if (detail > 2) for (const k of range(7)) {
      const [a, b] = [c + e * k * PANEL, c + e * (k + 1) * PANEL];
      const [y, Y1] = [chord(k), chord(k + 1)];
      bar(out, [a, y, -W], [b, Y1, W], 0.18, 0.1, Y, DEEP, true);
      bar(out, [a, y, W], [b, Y1, -W], 0.18, 0.1, Y, DEEP, true);
      if (k) bar(out, [a, y, -W], [a, y, W], 0.26, 0.22, Y, DEEP, true);
    }
  }
}

/** One face of a tower between two levels: a strut above and crossed diagonals. */
function tier(out, [p, q, P, Q], n, [w, strut], thin, half) {
  bar(out, p, q, strut, 0.24, n, YELLOW, thin);
  bar(out, p, Q, w, 0.12, n, YELLOW, true);
  bar(out, q, P, w, 0.12, n, YELLOW, true);
  if (half) {
    const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
    bar(out, mid(p, P), mid(q, Q), w, 0.12, n, YELLOW, true);
  }
}

/** A steel tower: four leaning legs, a middle post in each wide face, rings and crossed bracing, on a block of masonry. */
function tower(out, c, top, foot, [ax, az], [bx, bz], count, detail, leg) {
  const at = (sx, sz, y) => [c + sx * (ax + bx * (top - y)), y, sz * (az + bz * (top - y))];
  const rings = [Math.max(1, Math.round(count / 5)), Math.max(1, Math.round(count / 3)), Math.round(count / 1.6), count][detail];
  // Rings stand closer together towards the top, as on the drawing.
  const y = (i) => top - (top - foot) * ((i / rings) * (0.88 + (0.12 * i) / rings));
  const w = [0.5, 0.34, 0.22, 0.2][detail];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [a, b] = [at(sx, sz, top), at(sx, sz, foot)];
      bar(out, a, b, leg * (detail ? 1 : 1.4), leg * (detail ? 1 : 1.4), Z, YELLOW, detail < 1);
    }
  if (detail > 1) for (const s of [-1, 1]) {
    bar(out, [c, top, s * az], [c, foot, s * (az + bz * (top - foot))], 0.34, 0.24, Z, YELLOW, false);
    bar(out, [c + s * ax, top, 0], [c + s * (ax + bx * (top - foot)), foot, 0], 0.34, 0.24, X, YELLOW, false);
  }
  for (const i of range(rings)) {
    const [u, v] = [y(i), y(i + 1)];
    for (const s of [-1, 1]) {
      if (detail < 1) {
        bar(out, at(-1, s, u), at(1, s, v), w, 0.1, Z, YELLOW, true);
        bar(out, at(1, s, u), at(-1, s, v), w, 0.1, Z, YELLOW, true);
        continue;
      }
      tier(out, [at(-1, s, u), at(1, s, u), at(-1, s, v), at(1, s, v)], Z, [w, 0.3], detail < 3, detail > 2);
      tier(out, [at(s, -1, u), at(s, 1, u), at(s, -1, v), at(s, 1, v)], X, [w, detail ? 0.3 : 0.5], detail < 3, detail > 2);
    }
    if (detail > 2 && i) bar(out, at(-1, -1, u), at(1, 1, u), 0.16, 0.12, Y, DEEP, true);
  }
  const [hx, hz] = [ax + bx * (top - foot) + 0.9, az + bz * (top - foot) + 0.9];
  abox(out, 'stone', [c - hx, foot - 14, -hz], [c + hx, foot - (detail ? 0.5 : 0), hz], STONE, { bottom: false });
  if (detail) abox(out, 'stone', [c - hx - 0.15, foot - 0.5, -hz - 0.15], [c + hx + 0.15, foot, hz + 0.15], PALE);
}

function towers(out, detail) {
  for (const t of TOWERS) {
    tower(out, t[0], 75.2, t[1], [1.55, 2.3], [0.0476, 0.0688], Math.round((75.2 - t[1]) / 6.6), detail, 0.62);
    // The bearing under the girders, with its narrow gangway.
    if (detail) abox(out, 'steel', [t[0] - 1.9, 75, -2.9], [t[0] + 1.9, 75.55, 2.9], DEEP);
    if (detail > 0) for (const s of [-1, 1]) abox(out, 'steel', [t[0] - 0.45, 75.5, s * W - 0.4], [t[0] + 0.45, 76, s * W + 0.4], DEEP);
    if (detail > 1) for (const s of [-1, 1]) {
      const F = facade([t[0], s * 3.4], [s, 0]);
      fbox(out, 'steel', F, -2.4, 2.4, 74.9, 75, -0.6, 0, DEEP, { bottom: true });
      for (const y of [75.5, 76]) bar(out, F.P(-2.4, y), F.P(2.4, y), 0.06, 0.06, Z, YELLOW, false);
      for (const i of range(4)) bar(out, F.P(-2.4 + i * 1.6, 75), F.P(-2.4 + i * 1.6, 76), 0.06, 0.06, Z, YELLOW, false);
    }
    brackets(out, t, detail);
  }
  for (const [c, foot] of SMALL) {
    tower(out, c, 75.3, foot, [1.5, 2.6], [0.045, 0.05], 4, detail, 0.5);
    if (detail) abox(out, 'steel', [c - 1.9, 75.2, -3.1], [c + 1.9, 75.95, 3.1], DEEP);
  }
}

/** The open deck: sleepers, two rails, boards beside them, and the railings. */
function deck(out, detail) {
  const g = 0.838;
  const [a, b] = [MID - GIRDER, MID + GIRDER];
  abox(out, 'timber', [a, TOP + 0.02, -2.95], [b, 82.72, 2.95], BOARD);
  if (detail < 1) return;
  for (const s of [-1, 1]) {
    abox(out, 'steel', [-END, 82.8, s * g - 0.05], [END, RAILS, s * g + 0.05], RAIL, { bottom: false });
    if (detail > 1) abox(out, 'timber', [a, 82.7, s * 2.35 - 0.6], [b, 82.82, s * 2.35 + 0.6], rgb('857a69'), { bottom: false });
  }
  const step = detail > 2 ? 0.66 : 1.98;
  if (detail > 1) for (const i of range(Math.floor((2 * END) / step))) {
    const x = -END + 0.3 + i * step;
    quad4(out, 'timber', [x - 0.13, 82.835, 1.35], [x + 0.13, 82.835, 1.35], [x + 0.13, 82.835, -1.35], [x - 0.13, 82.835, -1.35], rgb('4d443a'));
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const z = s * 2.9;
    for (const y of [83.3, 83.85]) bar(out, [a, y, z], [b, y, z], 0.07, 0.07, Z, YELLOW, detail < 3);
    const n = detail > 2 ? 220 : 110;
    for (const i of range(n + 1)) bar(out, [a + ((b - a) * i) / n, 82.7, z], [a + ((b - a) * i) / n, 83.85, z], 0.07, 0.07, Z, YELLOW, true);
  }
}

/** The lattice frames that carry the contact wire, one over every tower and one at each end of the girders. */
function frames(out, detail) {
  if (detail < 1) return;
  for (const x of [-GIRDER - 1, ...TOWERS.map(([c]) => c), GIRDER + 1]) {
    const [y, Y1, z] = [82.6, 90, 2.75];
    const d = 0.38;
    if (detail < 3) {
      for (const s of [-1, 1]) bar(out, [x, y, s * z], [x, Y1, s * z], d, d, Z, YELLOW, false);
      bar(out, [x, Y1 - 0.2, -z], [x, Y1 - 0.2, z], d, d, X, YELLOW, false);
      continue;
    }
    for (const s of [-1, 1]) {
      for (const e of [-1, 1]) bar(out, [x + (e * d) / 2, y, s * z], [x + (e * d) / 2, Y1, s * z], 0.09, 0.22, Z, YELLOW, false);
      for (const i of range(9)) bar(out, [x - (i % 2 ? -d : d) / 2, y + i * 0.82, s * z], [x + (i % 2 ? -d : d) / 2, y + (i + 1) * 0.82, s * z], 0.07, 0.05, Z, YELLOW, true);
    }
    for (const h of [Y1 - 0.4, Y1]) bar(out, [x, h, -z - 0.1], [x, h, z + 0.1], 0.09, 0.3, X, YELLOW, false);
    for (const i of range(10)) {
      const u = -z + i * 0.55;
      bar(out, [x, i % 2 ? Y1 : Y1 - 0.4, u], [x, i % 2 ? Y1 - 0.4 : Y1, u + 0.55], 0.06, 0.05, X, YELLOW, true);
    }
    bar(out, [x, Y1 - 1.5, -z], [x, Y1 - 1.9, 0.1], 0.06, 0.06, X, RAIL, false);
  }
}

/** The masonry approaches: a pier under the girders' end, blind arches (one to the south, three to the north), a cornice and a balustrade on each side. */
function approaches(out, detail) {
  const [w, y0, y1] = [3.35, 52, 82.3];
  for (const e of [-1, 1]) {
    const start = GIRDER + e * MID;
    const long = END - start;
    const box = (a, b, lo, hi, h, slot = 'stone', color = STONE) => abox(out, slot, [Math.min(e * a, e * b), lo, -h], [Math.max(e * a, e * b), hi, h], color, { bottom: false });
    box(start + 0.02, start + 4.65, y0, y1, 3.9);
    box(start - 1.7, start + 0.02, y0, 75.2, 3.9);
    if (detail > 0) box(start - 2, start + 0.02, 74.7, 75.3, 4.2, 'stone', PALE);
    box(start + 4.65, END, y0, y1, w);
    // Ballast between the walls, level with the sleepers.
    box(start, END - 0.04, y1 - 0.05, 82.82, 2.95, 'timber', rgb('8c857a'));
    const half = (long - 4.7) / 2;
    const count = Math.floor((2 * half) / 13.3);
    for (const s of [-1, 1]) {
      const F = facade([e * (END - half), s * w], [s, 0]);
      if (detail < 1) {
        fbox(out, 'stone', F, -half, half, y1 - 0.1, 83.95, -0.4, 0.15, PALE);
        continue;
      }
      course(out, F, -half, half, 81.9, 82.35, 0.4, PALE, 'stone');
      if (detail < 2) fbox(out, 'stone', F, -half, half, y1, 83.9, -0.3, 0.1, PALE);
      else balustrade(out, F, -half, half, y1, 83.9, 0.1, detail, { pier: 6, color: PALE, slot: 'stone', step: 0.55, thick: 0.4 });
      for (const o of range(count).map((i) => (i - (count - 1) / 2) * 13.6)) {
        const A = arch({ u: o, half: 5.8, low: y0, spring: 74.2, round: true }, [2, 5, 8, 14][detail]);
        const A2 = arch({ u: o, half: 6.5, low: y0, spring: 74.2, round: true }, [2, 5, 8, 14][detail]);
        pane(out, 'stone', F, A, 0.04, CONCRETE);
        if (detail) band(out, 'stone', F, A, A2, 0.24, PALE);
        if (detail > 1) {
          reveal(out, 'stone', F, A2, A2, 0, 0.24, PALE);
          reveal(out, 'stone', F, A, A, 0.24, 0.04, PALE);
        }
      }
      // The pier's own parapet block.
      const G = facade([e * (start + 2.35), s * 3.9], [s, 0]);
      fbox(out, 'stone', G, -2.35, 2.35, y1 - 0.02, 84.2, -0.75, 0.12, PALE);
    }
  }
}

/** The steelwork, drawn about its own middle and set where the towers are mapped. */
function steelwork(out, detail) {
  const move = (name) => (slot, ref, points, ...rest) => out[name](slot, ref, points.map(([x, y, z]) => [x + MID, y, z]), ...rest);
  const moved = { addTriangle: move('addTriangle'), addQuad: move('addQuad'), addConvexPolygon: move('addConvexPolygon') };
  for (const f of [girders, towers, frames]) f(moved, detail);
}

function build(out, detail) {
  steelwork(out, detail);
  deck(out, detail);
  approaches(out, detail);
}

export const parts = { steelwork, deck, approaches };
const skyline = (out) => build(out, 0);

const OVER = ['steel', 'timber', 'stone'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

