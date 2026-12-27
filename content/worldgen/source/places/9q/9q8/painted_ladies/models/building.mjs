/**
 * The Painted Ladies ("Postcard Row"), 710 to 722 Steiner Street, San Francisco: six Queen Anne houses built by
 * Matthew Kavanaugh between 1892 and 1896, one design in six paints stepping up the hill, each with a stair and porch at one
 * side, a two-storey bay at the other and a gable to the street, and his own house of 1892 with its turret at the corner.
 *
 * Frame: +Z is the front on Steiner Street and Alamo Square (west), +X uphill (south), -X down to Grove Street.
 * Y = 0 is 64.0 m above sea level; the sidewalk climbs from 2 m under it at the corner to 2.4 m over it at number 710.
 * Plan and roof heights from USGS lidar (2023) and OpenStreetMap; the fronts from photographs.
 */
export const surfaces = {
  wall: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.85 },
  shingle: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  step: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const OVER = ['glass'];

const PALE = rgb('e6e2d6'),
  SASH = rgb('d9d6cc'),
  GLASS = rgb('56636c'),
  DARK = rgb('2b2a29'),
  STEP = rgb('b1aba0'),
  BRICK = rgb('8d5a4a'),
  STEEL = rgb('8f9496'),
  GOLD = rgb('c29a45'),
  MAROON = rgb('7c3a3a'),
  OAK = rgb('6e4a33');

const south = (z) => facade([0, z], [1, 0]),
  north = (z) => facade([0, z], [-1, 0]),
  east = (x) => facade([x, 0], [0, -1]),
  west = (x) => facade([x, 0], [0, 1]);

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

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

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

/** A window or door: flat- or round-headed, framed, with a sash of glazing bars and an optional cornice or pediment over it. */
function light(out, F, { u, low, half, top, round, frame = 0.24, bars = [1, 2], head, glass = GLASS, trim = PALE, bar = SASH, sill = true, d = 0.05, key }, detail) {
  const steps = [1, 2, 3, 6][detail];
  const at = (h, extra, foot = 0) => (round ? arch({ u, half: h, low: low - foot, spring: top - half, round }, steps) : [[u - h, low - foot], [u - h, top + extra], [u + h, top + extra], [u + h, low - foot]]);
  const o = at(half, 0);
  pane(out, 'glass', F, o, d, glass);
  if (detail < 2) return;
  if (frame) {
    const w = at(half + frame, frame);
    band(out, 'trim', F, o, w, d + 0.14, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, w, w, 0, d + 0.14, trim);
      reveal(out, 'trim', F, o, o, d + 0.14, d, trim);
    }
  }
  if (sill) course(out, F, u - half - frame - 0.06, u + half + frame + 0.06, low - 0.24, low, d + 0.24, trim);
  const [nx, ny] = bars,
    t = detail === 3 ? 0.07 : 0.09;
  const crown = round ? top - half : top;
  for (let i = 1; i <= nx; i++) {
    const m = u - half + (2 * half * i) / (nx + 1);
    const rise = round ? Math.sqrt(Math.max(0, half * half - (m - u) * (m - u))) : 0;
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * 0.97, d + 0.04, bar);
  }
  for (let i = 1; i <= ny; i++) {
    const y = low + ((crown - low) * i) / (ny + (round ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.06, bar);
  }
  if (key) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.05, top + frame + 0.22, 0, d + 0.28, trim, { bottom: true });
  if (!head) return;
  const w = half + frame + 0.18,
    y = top + frame + 0.12;
  course(out, F, u - w, u + w, y, y + 0.2, 0.42, trim);
  if (head === 'pediment') gable(out, F, u, w, y + 0.2, w * 0.42, 0.42, trim);
  if (head === 'curve') {
    const p = Array.from({ length: 7 }, (_, i) => [u - w + (2 * w * i) / 6, y + 0.2 + w * 0.36 * Math.sin((i / 6) * Math.PI)]);
    for (let i = 0; i < 6; i++) {
      quad4(out, 'trim', F.P(p[i][0], y + 0.19, 0.36), F.P(p[i + 1][0], y + 0.19, 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i], 0.36), trim);
      quad4(out, 'trim', F.P(...p[i], 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i + 1], 0), F.P(...p[i], 0), trim);
    }
  }
}

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A pediment standing on a cornice: a tympanum set back and two raking cornices with blocks under them. */
function pediment(out, F, u, w, y, rise, { d = 0, out: o = 1, back = -1, h = 0.8, color = PALE, field = color, blocks = 0, slot = 'trim' }, detail) {
  gable(out, F, u, w - o * 0.4, y, rise * (1 - (o * 0.4) / w), d, field, slot, back);
  for (const s of [-1, 1]) {
    const k = rise / w;
    rake(out, slot, F, [u + s * w, y], [u, y + rise], h, back, d + o, color);
    if (detail > 1) rake(out, slot, F, [u + s * (w - h / k * 0.6), y], [u, y + rise - h * 0.6], h * 0.62, d - 0.05, d + o * 0.45, color);
    if (detail < 3 || !blocks) continue;
    const n = Math.round(w / blocks);
    for (let i = 1; i < n; i++) {
      const c = w - ((w - 0.2) * (i + 0.3)) / n;
      rake(out, slot, F, [u + s * (c + blocks * 0.2), y + rise - k * (c + blocks * 0.2) - 0.26], [u + s * (c - blocks * 0.2), y + rise - k * (c - blocks * 0.2) - 0.26], 0.3, d, d + o * 0.85, color);
    }
  }
}

/** A wall with round-headed openings through it: its face, the soffits, and nothing behind. */
function arcade(out, slot, F, u0, u1, y0, y1, arches, d, depth, steps, color, inside = color) {
  let at = u0;
  for (const { u, half, spring } of arches) {
    flat(out, slot, F, at, u - half, y0, y1, d, color);
    const p = arch({ u, half, low: y0, spring, round: true }, steps);
    for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][0] - p[i][0] > 1e-6) quad4(out, slot, F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), color);
    reveal(out, slot, F, p, p, d, d - depth, inside);
    at = u + half;
  }
  flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
const xz = ([x, , z]) => [x, z];
/** The same facade moved out by d. */
const shift = (F, d) => facade(xz(F.P(0, 0, d)), F.along);

/**
 * The six sisters: x the ridge, half the half width, eave and ridge heights, the sidewalk before the stair, and m = -1
 * where the stair is at the right. The paints are body, trim, accent (panels), boards of the gable, stair and roof.
 */
const LADIES = [
  { x: -12.8, half: 3.35, E: 8.3, R: 11.7, g: -1.1, m: -1, porch: 'arch', rail: 'lattice', body: rgb('c9c0b4'), trim: rgb('e8e4d9'), accent: rgb('8f8c9a'), board: rgb('e8e4d9'), stair: rgb('b5b0a6'), roof: rgb('45474c'), door: rgb('8a8279'), treads: STEP },
  { x: -6.35, half: 3.4, E: 9.05, R: 12.45, g: -0.5, m: 1, porch: 'spindles', rail: 'lattice', body: rgb('9a998a'), trim: rgb('dcd8c9'), accent: rgb('a9a797'), board: rgb('dcd8c9'), stair: rgb('a5a297'), roof: rgb('404247'), door: rgb('59544c'), treads: STEP },
  { x: 0.6, half: 3.4, E: 9.8, R: 13.2, g: 0.15, m: 1, porch: 'arch', rail: 'solid', body: rgb('dcc78c'), trim: rgb('ebe5d5'), accent: rgb('9a3434'), board: rgb('ebe5d5'), stair: rgb('8a2f2d'), roof: rgb('857d76'), door: rgb('e2ddd2'), treads: rgb('cfcabf') },
  { x: 7.65, half: 3.4, E: 10.3, R: 13.7, g: 0.85, m: 1, porch: 'spindles', rail: 'balusters', body: rgb('d9dae0'), trim: rgb('e6e5e6'), accent: rgb('9aa2cb'), board: rgb('b9bfdc'), stair: rgb('a5b4d6'), roof: rgb('5a4540'), door: OAK, treads: rgb('a88668') },
  { x: 14.7, half: 3.4, E: 10.85, R: 14.25, g: 1.5, m: 1, porch: 'arch', rail: 'balusters', body: rgb('a9c6d3'), trim: rgb('e2e7ea'), accent: rgb('63749a'), board: rgb('a6b2d4'), stair: rgb('a4cbdc'), roof: rgb('3f4248'), door: rgb('6d8996'), treads: rgb('cfcdc8') },
  { x: 22.05, half: 3.55, E: 11.15, R: 14.75, g: 2.15, m: 1, porch: 'spindles', rail: 'roof', body: rgb('9c8f7e'), trim: rgb('ebe8e0'), accent: rgb('9c8f7e'), board: rgb('ebe8e0'), stair: rgb('968b80'), roof: rgb('48494d'), door: rgb('a89782'), treads: rgb('a9a298') },
];
const FRONT = 4.5,
  BACK = -10.6,
  OUT = 0.9;

/** Boxes and panels placed by the house's own u, which runs the other way in the mirrored house. */
const span = (h, a, b) => (h.m > 0 ? [a, b] : [-b, -a]);
const bx = (out, slot, h, F, a, b, y, Y, d, D, color, options) => fbox(out, slot, F, ...span(h, a, b), y, Y, d, D, color, options);
const panel = (out, slot, h, F, a, b, y, Y, d, color) => flat(out, slot, F, ...span(h, a, b), y, Y, d, color);

/** A solid between u0 and u1 whose top follows [d, y] points out from the wall. */
function ramp(out, slot, F, u0, u1, tops, foot, color, topColor = color) {
  for (let i = 0; i + 1 < tops.length; i++) {
    const [[a, p], [b, q]] = [tops[i], tops[i + 1]];
    quad4(out, slot, F.P(u1, foot, b), F.P(u1, foot, a), F.P(u1, p, a), F.P(u1, q, b), color);
    quad4(out, slot, F.P(u0, foot, a), F.P(u0, foot, b), F.P(u0, q, b), F.P(u0, p, a), color);
    quad4(out, 'trim', F.P(u0, q, b), F.P(u1, q, b), F.P(u1, p, a), F.P(u0, p, a), topColor);
  }
  const [d, y] = tops[tops.length - 1];
  flat(out, slot, F, u0, u1, foot, y, d, color);
}
/** A pierced corner bracket: a quarter with a hollow edge, hung under y from the corner at u toward s. */
function bracket(out, F, u, s, y, r, d0, d1, color, detail) {
  const n = detail > 2 ? 5 : 2;
  const arc = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI * 0.5;
    return [u + s * r * (1 - Math.sin(a)), y - r * (1 - Math.cos(a))];
  });
  const front = [[u, y], ...arc].map((p) => F.P(...p, d1)),
    back = [[u, y], ...arc].map((p) => F.P(...p, d0));
  fan(out, 'trim', s > 0 ? front.reverse() : front, color);
  fan(out, 'trim', s > 0 ? back : back.reverse(), color);
  for (let i = 0; i < n; i++) {
    const v = [F.P(...arc[i], d0), F.P(...arc[i], d1), F.P(...arc[i + 1], d1), F.P(...arc[i + 1], d0)];
    quad4(out, 'trim', ...(s > 0 ? v.reverse() : v), color);
  }
}
/** A turned finial standing on y, or hanging under it with a negative height. */
function finial(out, at, y, h, r, color, detail) {
  if (detail < 2) return;
  const rows = [[0, 0.6], [0.18, 0.45], [0.3, 0.95], [0.42, 0.4], [0.72, 0.8], [0.9, 0.55], [1, 0.1]].filter((_, i) => detail > 2 || i % 2 === 0).map(([k, w]) => [y + h * k, r * w, r * w]);
  lathe(out, 'trim', at, h < 0 ? rows.reverse() : rows, detail > 2 ? 8 : 4, color, { capBottom: h < 0 });
}
/** A roof of two slopes along z over a gable, with the wedge of wall under its far end. */
function saddle(out, x, w, y, Y, z0, z1, color, thick) {
  for (const s of [-1, 1]) {
    const v = [[x, Y, z1], [x + s * w, y, z1], [x + s * w, y, z0], [x, Y, z0]];
    quad4(out, 'shingle', ...(s > 0 ? v : v.reverse()), color);
    if (!thick) continue;
    const e = [[x + s * w, y - 0.16, z1], [x + s * w, y - 0.16, z0], [x + s * w, y, z0], [x + s * w, y, z1]];
    quad4(out, 'shingle', ...(s > 0 ? e : e.reverse()), color);
  }
}

/** The bay's plan, and one storey's face of it as facades from left to right. */
const BAY = [[-0.6, 0], [0.02, 0.84], [2.08, 0.84], [2.92, 0]];
function faces(h, F) {
  const p = BAY.map(([u, d]) => xz(F.P(h.m * u, 0, d)));
  if (h.m < 0) p.reverse();
  return [0, 1, 2].map((i) => wallFace(p[i], p[i + 1]));
}
function bay(out, h, F, detail) {
  const { E } = h;
  const [low, top] = [E - 7.1, E - 0.68];
  const list = faces(h, F);
  list.forEach((B, i) => {
    const l = B.length,
      c = l / 2,
      mid = i === 1;
    flat(out, 'trim', B, 0, l, low, top, 0, h.trim);
    // The two windows, each with a coloured pane over the middle one.
    const half = mid ? 0.66 : Math.min(0.32, l * 0.3);
    for (const [sill, head] of [[E - 2.95, E - 0.86], [E - 6.42, E - 4.42]]) {
      light(out, B, { u: c, low: sill, half, top: head, frame: detail > 2 ? 0.1 : 0, bars: [0, 1], sill: false, trim: h.trim, bar: h.trim, d: 0.05 }, detail);
      if (mid && detail > 1 && h.x !== LADIES[1].x) flat(out, 'trim', B, c - half, c + half, head - 0.42, head - 0.06, 0.12, h.x > 20 ? rgb('5d4140') : rgb('5a5a68'));
    }
    if (detail < 1) return;
    course(out, B, -0.05, l + 0.05, E - 3.92, E - 3.66, 0.16, h.trim);
    if (detail < 2) return flat(out, 'trim', B, 0.12, l - 0.12, E - 3.5, E - 3.18, 0.05, h.accent);
    course(out, B, -0.03, l + 0.03, E - 3.12, E - 2.98, 0.09, h.trim);
    course(out, B, -0.03, l + 0.03, E - 6.6, E - 6.44, 0.09, h.trim);
    course(out, B, -0.04, l + 0.04, E - 7.14, E - 7, 0.12, h.trim);
    // Panels under the sills and over the lower windows.
    for (const [y, Y] of [[E - 3.56, E - 3.2], [E - 6.94, E - 6.66], [E - 4.28, E - 4.02]]) {
      if (h.rail === 'solid' && y > E - 4 && detail > 2) {
        for (const u of spread(0.1, l - 0.1, mid ? 7 : 3)) flat(out, 'trim', B, u - 0.07, u + 0.07, y + 0.06, Y - 0.06, 0.05, h.accent);
        continue;
      }
      if (detail > 2) {
        fbox(out, 'trim', B, 0.1, l - 0.1, y, Y, 0, 0.05, h.accent, { bottom: true });
        flat(out, 'trim', B, 0.17, l - 0.17, y + 0.07, Y - 0.07, 0.09, h.rail === 'roof' ? h.trim : h.body);
      } else flat(out, 'trim', B, 0.12, l - 0.12, y, Y, 0.05, h.accent);
    }
    // Posts between the windows, with small caps.
    if (detail > 2 && mid)
      for (const s of [0.08, l - 0.08])
        for (const [y, Y] of [[E - 2.98, E - 0.7], [E - 6.44, E - 4.36]]) {
          fbox(out, 'trim', B, s - 0.08, s + 0.08, y, Y, 0, 0.13, h.trim);
          fbox(out, 'trim', B, s - 0.13, s + 0.13, Y - 0.2, Y, 0, 0.18, h.rail === 'roof' ? GOLD : h.trim, { bottom: true });
        }
  });
  // The hollow foot of the bay over the garage.
  const small = [[-0.35, 0], [0.2, 0.42], [1.9, 0.42], [2.65, 0]];
  const at = (p, y) => p.map(([u, d]) => F.P(h.m * u, y, d));
  const [a, b] = [at(BAY, low), at(small, low - 0.42)];
  for (let i = 0; i < 3; i++) {
    const v = [b[i], b[i + 1], a[i + 1], a[i]];
    quad4(out, 'trim', ...(h.m > 0 ? v : v.reverse()), h.trim);
  }
  fan(out, 'trim', h.m > 0 ? [...b].reverse() : b, h.trim);
}

/** The gable over the street: a cornice, raking boards, a framed window between two panels, and the turned finials. */
function crown(out, h, F, detail) {
  const { E, R, half } = h,
    w = half + 0.12;
  const G = shift(F, OUT);
  bx(out, 'trim', h, F, -w + 0.05, w - 0.05, E - 0.72, E, 0, OUT, h.trim, { bottom: true });
  if (detail < 1) {
    tri(out, 'trim', G.P(-w, E, 0), G.P(w, E, 0), G.P(0, R, 0), h.trim);
    flat(out, 'glass', G, -0.42, 0.42, E + 0.6, E + 1.55, 0.06, GLASS);
    return;
  }
  bx(out, 'trim', h, F, -w - 0.08, w + 0.08, E - 0.12, E + 0.06, 0, OUT + 0.18, h.trim, { bottom: true });
  gable(out, G, 0, half - 0.05, E + 0.06, R - E - 0.12, -0.04, h.rail === 'roof' ? h.trim : h.body, 'trim', -OUT);
  for (const s of [-1, 1]) {
    rake(out, 'trim', G, [s * (w + 0.05), E + 0.02], [0, R - 0.36], 0.42, -0.08, 0.12, h.trim);
    if (detail > 1) rake(out, 'trim', G, [s * (w - 0.42), E + 0.08], [0, R - 0.76], 0.36, -0.06, 0.05, h.board);
  }
  // The window of the attic.
  const pair = h.x > 12;
  if (pair) for (const s of [-1, 1]) light(out, G, { u: s * 0.27, low: E + 0.62, half: 0.2, top: E + 1.62, frame: detail > 2 ? 0.07 : 0, bars: [0, 1], sill: false, trim: h.trim, bar: h.trim, d: 0.06 }, detail);
  else light(out, G, { u: 0, low: E + 0.62, half: 0.34, top: E + 1.42, frame: detail > 2 ? 0.1 : 0, bars: [0, 1], sill: false, trim: h.trim, bar: h.trim, d: 0.06 }, detail);
  if (detail < 2) return;
  const W = pair ? 0.72 : 0.62;
  for (const s of [-1, 1]) fbox(out, 'trim', G, s * W - 0.07, s * W + 0.07, E + 0.5, E + 1.62, -0.04, 0.13, h.trim);
  fbox(out, 'trim', G, -W - 0.12, W + 0.12, E + 1.6, E + 1.74, -0.04, 0.18, h.trim, { bottom: true });
  fbox(out, 'trim', G, -W - 0.1, W + 0.1, E + 0.38, E + 0.52, -0.04, 0.15, h.trim, { bottom: true });
  if (h.rail === 'roof') {
    // Number 710: a small skirt roof, a fan of gilded rays, and a field of studs.
    const y = E + 0.08;
    quad4(out, 'trim', G.P(-half + 0.15, y, 0.1), G.P(half - 0.15, y, 0.1), G.P(half - 0.55, y + 0.36, -0.02), G.P(-half + 0.55, y + 0.36, -0.02), h.trim);
    pane(out, 'trim', G, arch({ u: 0, half: 0.44, low: E + 1.76, spring: E + 1.78, round: true }, detail > 2 ? 8 : 4), 0.1, GOLD);
    if (detail > 2)
      for (const s of [-1, 1])
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 5; j++) {
            const [u, v] = [0.95 + i * 0.27, E + 0.62 + j * 0.27];
            if (u + (v - E) > R - E - 0.72) continue;
            fbox(out, 'trim', G, s * u - 0.085, s * u + 0.085, v - 0.085, v + 0.085, -0.04, 0.02, j % 2 === i % 2 ? h.body : rgb('6f655a'), { bottom: true });
          }
  } else
    for (const s of [-1, 1]) {
      const v = [[s * 0.8, E + 0.5], [s * 2.05, E + 0.5], [s * 0.8, E + 1.72]];
      for (const [k, d, color] of detail > 2 ? [[0, 0.02, h.trim], [0.09, 0.06, h.accent]] : [[0, 0.03, h.accent]]) {
        const p = [[v[0][0] + s * k, v[0][1] + k], [v[1][0] - s * k * 2.4, v[1][1] + k], [v[2][0] + s * k, v[2][1] - k * 2.4]].map((q) => G.P(...q, d));
        fan(out, 'trim', s > 0 ? p : p.reverse(), color);
      }
    }
  // Peak piece, pendant and finials.
  const front = xz(G.P(0, 0, 0.02));
  if (h.rail !== 'roof') {
    fbox(out, 'trim', G, -0.1, 0.1, R - 1.15, R + 0.12, -0.04, 0.17, h.trim, { bottom: true });
    finial(out, front, R + 0.08, 1.05, 0.12, h.trim, detail);
    for (const s of [-1, 1]) {
      fbox(out, 'trim', G, s * (w + 0.02) - 0.13, s * (w + 0.02) + 0.13, E - 0.66, E + 0.5, -0.24, 0.2, h.trim, { bottom: true });
      finial(out, xz(G.P(s * (w + 0.02), 0, -0.02)), E + 0.5, 0.52, 0.09, h.trim, detail);
    }
  }
  if (detail < 3) return;
  for (const u of spread(-w, w, 22)) fbox(out, 'trim', G, u - 0.06, u + 0.06, E - 0.27, E - 0.12, 0, 0.12, h.trim, { bottom: true });
  flat(out, 'trim', G, -w + 0.25, w - 0.25, E - 0.58, E - 0.34, 0.05, h.rail === 'roof' ? h.trim : h.body);
  for (const u of spread(-w + 0.3, w - 0.3, 13)) fbox(out, 'trim', G, u - 0.09, u + 0.09, E - 0.52, E - 0.4, 0, 0.09, h.trim, { bottom: true });
}

/** Turned rails and spindles between two depths-less points, or the pierced panels of the lower houses. */
function railing(out, h, F, u0, u1, y, Y, kind, detail) {
  bx(out, 'trim', h, F, u0, u1, Y - 0.1, Y, -0.07, 0.07, h.trim, { bottom: true });
  if (detail < 2) return panel(out, 'trim', h, F, u0, u1, y, Y - 0.1, 0, h.trim);
  bx(out, 'trim', h, F, u0, u1, y, y + 0.09, -0.06, 0.06, h.trim, { bottom: true });
  const n = Math.round((u1 - u0) / (detail > 2 ? 0.17 : 0.4));
  for (const u of spread(u0, u1, n)) bx(out, 'trim', h, F, u - 0.035, u + 0.035, y + 0.08, Y - 0.08, -0.035, 0.035, h.trim);
  if (kind === 'lattice') bx(out, 'trim', h, F, u0, u1, (y + Y) / 2 - 0.05, (y + Y) / 2 + 0.05, -0.05, 0.05, h.trim, { bottom: true });
}

/** The porch and the balcony over it, the door, the stair, and the recessed window with its brackets. */
function entrance(out, h, F, detail) {
  const { E, g, half } = h,
    P = E - 6.85,
    G = shift(F, OUT);
  const [a, b] = [-half + 0.02, -0.62];
  // Base, floor and roof of the porch.
  bx(out, 'wall', h, F, a, b, g - 1.4, P, 0, OUT, h.stair, { bottom: false });
  bx(out, 'trim', h, F, a - 0.06, b + 0.1, E - 3.9, E - 3.62, 0, OUT + 0.14, h.trim, { bottom: true });
  bx(out, 'trim', h, F, a, b, E - 4.36, E - 3.9, OUT - 0.2, OUT, h.trim, { bottom: true });
  // The door and its fanlight.
  const D = h.m * -2.25;
  light(out, F, { u: D, low: P, half: 0.52, top: P + 2.15, frame: detail > 1 ? 0.13 : 0, bars: [0, 0], sill: false, glass: h.door, trim: h.trim, d: 0.05 }, detail);
  if (detail > 0) panel(out, 'glass', h, F, -2.77, -1.73, P + 2.24, P + 2.55, 0.06, GLASS);
  if (detail > 2) {
    flat(out, 'glass', F, D - 0.3, D + 0.3, P + 1.05, P + 1.95, 0.1, GLASS);
    for (const s of [-1, 1]) fbox(out, 'trim', F, D + s * 0.24 - 0.17, D + s * 0.24 + 0.17, P + 0.2, P + 0.85, 0, 0.1, h.trim, { bottom: true });
    panel(out, 'glass', h, F, -3.2, -2.98, P + 0.9, P + 2.1, 0.05, GLASS);
  }
  // Columns on their blocks.
  const posts = [a + 0.16, -1.36, b - 0.06];
  posts.forEach((u, i) => {
    if (detail < 1 && i) return;
    const at = xz(G.P(h.m * u, 0, -0.13));
    if (detail < 2) return bx(out, 'trim', h, G, u - 0.09, u + 0.09, P, E - 4.3, -0.22, -0.04, h.trim);
    bx(out, 'trim', h, G, u - 0.16, u + 0.16, P, P + 0.85, -0.29, 0.03, h.trim);
    lathe(out, 'trim', at, detail > 2 ? [[P + 0.85, 0.13, 0.13], [P + 0.95, 0.09, 0.09], [E - 5.1, 0.085, 0.085], [E - 5, 0.13, 0.13], [E - 4.85, 0.15, 0.15]] : [[P + 0.85, 0.1, 0.1], [E - 4.85, 0.1, 0.1]], detail > 2 ? 10 : 5, h.trim);
    if (h.rail === 'roof' && detail > 2) lathe(out, 'trim', at, [[E - 5.12, 0.1, 0.1], [E - 4.9, 0.17, 0.17], [E - 4.8, 0.17, 0.17]], 8, GOLD);
    bx(out, 'trim', h, G, u - 0.15, u + 0.15, E - 4.86, E - 4.3, -0.28, 0.02, h.trim);
  });
  const S = shift(F, OUT);
  if (h.porch === 'arch') {
    if (detail > 0) {
      const list = [{ u: -2.24, half: 0.74, spring: E - 5.22 }, { u: -0.98, half: 0.24, spring: E - 4.72 }];
      for (const [u0, u1, o] of [[a + 0.1, -1.36, list[0]], [-1.36, b, list[1]]]) {
        const [p, q] = span(h, u0, u1);
        arcade(out, 'trim', S, p, q, o.spring, E - 4.3, [{ u: h.m * o.u, half: o.half, spring: o.spring }], -0.02, 0.16, [2, 3, 5, 10][detail], h.trim);
      }
      if (detail > 2) for (const u of [-2.95, -1.55]) bx(out, 'trim', h, S, u - 0.1, u + 0.1, E - 4.62, E - 4.42, -0.02, 0.05, h.accent, { bottom: true });
    }
  } else if (detail > 0) {
    railing(out, h, shift(F, OUT - 0.1), a + 0.3, b - 0.1, E - 4.78, E - 4.32, h.rail === 'roof' ? 'balusters' : 'lattice', detail);
  }
  // Balustrade beside the steps, and the stair between two solid cheeks.
  const [s0, s1] = [-3.1, -1.45];
  if (detail > 1) railing(out, h, shift(F, OUT - 0.12), -1.3, b - 0.1, P + 0.05, P + 0.85, 'balusters', detail);
  const [l, r] = span(h, s0, s1);
  const far = 3.55;
  if (detail < 2) ramp(out, 'step', F, l, r, [[OUT, P], [far, g + 0.1]], g - 1.4, h.treads);
  else flight(out, 'step', F, l, r, g + 0.05, P, OUT, far, detail > 2 ? 11 : 6, h.treads, g - 1.4);
  if (detail < 1) return;
  for (const u of [l, r]) {
    ramp(out, 'step', F, u - 0.12, u + 0.12, [[OUT, P + 0.42], [OUT + 0.3, P + 0.42], [far - 0.35, g + 0.5], [far + 0.05, g + 0.5]], g - 1.4, h.stair);
    if (detail > 1) fbox(out, 'step', F, u - 0.17, u + 0.17, g - 1.4, g + 0.82, far - 0.1, far + 0.26, h.stair);
    if (detail < 3) continue;
    // Iron handrails.
    const [p, q] = [F.P(u, P + 1.05, OUT + 0.2), F.P(u, g + 1.15, far)];
    for (const [k, t] of [[0.025, 0], [-0.025, 1]]) {
      const v = [[p[0] + k, p[1], p[2]], [q[0] + k, q[1], q[2]], [q[0] + k, q[1] + 0.05, q[2]], [p[0] + k, p[1] + 0.05, p[2]]];
      quad4(out, 'trim', ...(t ? v : v.reverse()), DARK);
    }
    for (const [d, y] of [[OUT + 0.25, P + 0.4], [far - 0.1, g + 0.5]]) fbox(out, 'trim', F, u - 0.025, u + 0.025, y, y + 0.68, d - 0.025, d + 0.025, DARK);
  }
  // Over the porch: balcony, solid parapet, or the little gabled roof of number 710.
  const deck = E - 3.62;
  if (h.rail === 'solid') bx(out, 'trim', h, F, a, b + 0.05, deck, deck + 0.34, 0, OUT, h.trim);
  else if (h.rail === 'roof') {
    gable(out, G, -2.45, 0.95, deck, 0.72, 0.1, h.trim, 'trim', -0.7);
    if (detail > 2) for (const [u, y] of [[-2.8, 0.14], [-2.62, 0.14], [-2.28, 0.14], [-2.1, 0.14], [-2.62, 0.32], [-2.28, 0.32]]) fbox(out, 'trim', G, u - 0.06, u + 0.06, deck + y, deck + y + 0.12, 0.05, 0.15, h.body, { bottom: true });
  } else {
    railing(out, h, shift(F, OUT - 0.06), a + 0.1, b + 0.05, deck, deck + 0.62, h.rail, detail);
    if (detail > 1)
      for (const u of [a + 0.08, -1.95]) {
        bx(out, 'trim', h, F, u - 0.1, u + 0.1, deck, deck + 0.7, OUT - 0.17, OUT + 0.05, h.trim);
        finial(out, xz(F.P(h.m * u, 0, OUT - 0.06)), deck + 0.7, 0.26, 0.1, h.trim, detail);
      }
  }
  // The recessed window, with fretwork and brackets hanging before it.
  light(out, F, { u: h.m * -2.05, low: E - 2.98, half: 0.44, top: E - 0.95, frame: detail > 1 ? 0.13 : 0, bars: [0, 1], sill: detail > 1, trim: h.trim, bar: h.trim, d: 0.05 }, detail);
  if (detail < 2) return;
  railing(out, h, shift(F, OUT - 0.08), h.rail === 'roof' ? a + 0.2 : -2.8, h.rail === 'roof' ? -0.05 : -1.3, h.rail === 'roof' ? E - 1.22 : E - 1.06, E - 0.7, h.rail === 'roof' ? 'balusters' : 'lattice', detail);
  if (h.rail === 'roof') {
    const at = xz(F.P(a + 0.12, 0, OUT - 0.12));
    lathe(out, 'trim', at, [[deck, 0.13, 0.13], [deck + 0.6, 0.12, 0.12], [deck + 0.65, 0.09, 0.09], [E - 1.45, 0.09, 0.09], [E - 1.3, 0.14, 0.14]], detail > 2 ? 10 : 5, h.trim);
    lathe(out, 'trim', at, [[E - 1.32, 0.12, 0.12], [E - 1.12, 0.17, 0.17]], 6, GOLD);
    bx(out, 'trim', h, F, a, a + 0.24, E - 1.12, E - 0.7, OUT - 0.24, OUT, h.trim);
  } else {
    for (const [u, s] of [[-half + 0.06, 1], [-2.82, -1], [-1.28, 1], [0.02, -1]]) bracket(out, F, h.m * u, h.m * s, E - 0.7, Math.abs(u) < 0.1 || s > 0 ? 0.42 : 0.3, OUT - 0.14, OUT - 0.02, h.trim, detail);
    for (const u of [-half + 0.1, -2.8, -1.3]) finial(out, xz(F.P(h.m * u, 0, OUT - 0.08)), E - 1.02, -0.34, 0.08, h.trim, detail);
  }
}

/** One of the six houses. */
function lady(out, h, detail) {
  const { x, half, E, R, g } = h;
  const F = facade([x, FRONT], [1, 0]);
  const foot = g - 1.4,
    [l, r] = [x - half, x + half],
    deep = Math.min(g, -5.4 + (x + 24) * 0.115) - 0.5;
  // Walls: the body behind, stepping down the hill at the back.
  flat(out, 'wall', west(l), BACK, FRONT, deep, E, 0, h.body);
  flat(out, 'wall', east(r), -FRONT, -BACK, deep, E, 0, h.body);
  fan(out, 'wall', [[r, deep, BACK], [l, deep, BACK], [l, E, BACK], [x, R - 0.1, BACK], [r, E, BACK]], h.body);
  flat(out, 'wall', F, -half, half, foot, E, 0, h.body);
  // Roofs: the front one, and the one behind a little higher and wider toward the hill.
  if (detail < 1) saddle(out, x, half + 0.14, E, R, BACK - 0.15, FRONT + OUT + 0.02, h.roof, false);
  else {
    saddle(out, x, half + 0.16, E - 0.02, R, -2.2, FRONT + OUT + 0.06, h.roof, true);
    saddle(out, x + 0.28, half + 0.36, E - 0.02, R + 0.24, BACK - 0.15, -1.6, h.roof, true);
    fan(out, 'shingle', [[x - half, E, -1.62], [x + half + 0.5, E, -1.62], [x + 0.28, R + 0.2, -1.62]], h.roof);
    fan(out, 'wall', [[x + half + 0.5, E - 0.02, BACK - 0.05], [x - half, E - 0.02, BACK - 0.05], [x + 0.28, R + 0.2, BACK - 0.05]], h.body);
    course(out, west(l), BACK, FRONT, E - 0.26, E - 0.06, 0.13, h.trim);
    course(out, east(r), -FRONT, -BACK, E - 0.26, E - 0.06, 0.13, h.trim);
  }
  crown(out, h, F, detail);
  bay(out, h, F, detail);
  entrance(out, h, F, detail);
  // Garage under the bay.
  const Y = Math.min(E - 7.62, g + 2.15);
  panel(out, 'trim', h, F, 0.02, 2.4, g - 0.2, Y, 0.06, h.x > 20 ? rgb('8a7f70') : h.trim);
  if (detail > 1) {
    for (const [u0, u1, y, w] of [[-0.12, 0.04, g - 0.6, Y + 0.12], [2.38, 2.54, g - 0.6, Y + 0.12], [-0.12, 2.54, Y, Y + 0.14]]) bx(out, 'trim', h, F, u0, u1, y, w, 0, 0.13, h.trim, { bottom: true });
    for (const k of [0.33, 0.66]) panel(out, 'trim', h, F, 0.05, 2.37, g + (Y - g) * k - 0.03, g + (Y - g) * k + 0.03, 0.11, h.body);
    for (const u of detail > 2 ? [0.62, 1.21, 1.8] : [1.21]) panel(out, 'glass', h, F, u - 0.24, u + 0.24, g + (Y - g) * 0.7, g + (Y - g) * 0.92, 0.12, GLASS);
    // Corner boards.
    for (const u of [-half, half]) bx(out, 'trim', h, F, u - (u > 0 ? 0.2 : 0.02), u + (u > 0 ? 0.02 : 0.2), g - 0.6, E - 0.7, -0.05, 0.07, h.trim);
    // The corner of the gable is carried by a long bracket.
    bracket(out, F, h.m * (half + 0.02), -h.m, E - 0.7, 0.42, OUT - 0.14, OUT - 0.02, h.trim, detail);
  }
  if (detail < 1) return;
  // The windows at the back.
  const B = north(BACK);
  for (const u of [-1.7, 1.7]) for (const y of [E - 2.9, E - 6.2]) light(out, B, { u: u - x, low: y, half: 0.5, top: y + 1.8, frame: 0.12, bars: [0, 1], sill: true, trim: h.trim, bar: h.trim, d: 0.05 }, detail);
}

/** Dormers, chimneys, flues, rear porches, and the windows that look over the lower roofs. */
function extras(out, detail) {
  const [, B, , , , A] = LADIES;
  for (const [h, x0, x1, z0, z1, Y] of [[B, -9.5, -7.3, -4.8, -0.4, 11.1], [A, 18.9, 21.3, -5, 0, 13.7]]) {
    abox(out, 'wall', [x0, h.E, z0], [x1, Y - 0.15, z1], h.body);
    abox(out, 'shingle', [x0 - 0.15, Y - 0.16, z0 - 0.15], [x1, Y, z1 + 0.15], h.roof, { bottom: true });
    if (detail > 1) for (const z of [z0 + 1.2, z1 - 1.2]) light(out, west(x0), { u: z, low: h.E + 0.75, half: 0.5, top: Y - 0.3, frame: 0.1, bars: [1, 0], sill: false, trim: h.trim, bar: h.trim, d: 0.05 }, detail);
  }
  // Lower wings on the yard side.
  for (const [i, x0, x1, z0, Y] of [[1, -9.6, -6.3, -13.2, 6.3], [2, -0.2, 2.5, -11.4, 9.2], [3, 4.9, 7.8, -13, 6.6], [3, 7.8, 11, -12, 10.1], [4, 11.6, 15.4, -13, 7.1], [5, 18.6, 21.6, -12.6, 11.6]]) {
    const h = LADIES[i];
    abox(out, 'wall', [x0, h.g - 4, z0], [x1, Y - 0.12, BACK + 0.1], h.body, { bottom: false });
    abox(out, 'trim', [x0 - 0.1, Y - 0.14, z0 - 0.1], [x1 + 0.1, Y, BACK], h.trim, { bottom: true });
    if (detail > 1) light(out, north(z0), { u: -(x0 + x1) / 2, low: Y - 2.3, half: 0.6, top: Y - 0.7, frame: 0.12, bars: [1, 0], sill: true, trim: h.trim, bar: h.trim, d: 0.05 }, detail);
  }
  for (const [x, z, y, Y, w] of [[-10.3, 1.4, 8.6, 11.2, 0.36], [-3.5, 1.4, 9.2, 10.4, 0.22], [3.5, 1.5, 10, 12.2, 0.25], [10.6, 1.4, 10.4, 12.6, 0.24], [17.7, 1.6, 11, 12.7, 0.26], [24.7, 1.4, 11.3, 13, 0.3]]) {
    const brick = w > 0.25;
    abox(out, 'trim', [x - w, y - 0.4, z - w], [x + w, Y, z + w], brick ? BRICK : STEEL);
    if (detail < 2) continue;
    abox(out, 'trim', [x - w - 0.07, Y - 0.24, z - w - 0.07], [x + w + 0.07, Y - 0.08, z + w + 0.07], brick ? BRICK : STEEL, { bottom: true });
    if (x > 17) lathe(out, 'trim', [x, z], [[Y - 0.05, 0.13, 0.13], [Y + 3, 0.13, 0.13], [Y + 3.1, 0.22, 0.22], [Y + 3.3, 0.05, 0.05]], detail > 2 ? 10 : 6, STEEL);
  }
  if (detail < 2) return;
  // Number 710 stands free on its uphill side.
  const W = east(A.x + A.half);
  for (const [z, half] of [[-0.6, 0.45], [-4.5, 0.6], [-8.2, 0.45]]) for (const y of [A.E - 2.9, A.E - 6.3]) light(out, W, { u: -z, low: y, half, top: y + 1.85, frame: 0.12, bars: [0, 1], sill: true, trim: A.trim, bar: A.trim, d: 0.05 }, detail);
}

const SAGE = rgb('949c86'),
  CREAM = rgb('dfd7bd'),
  MOSS = rgb('8a917c'),
  SLATE = rgb('5f5a55');
/** The builder's own house on the corner of Grove Street. */
function corner(out, detail) {
  const EAVE = 8.7,
    DECK = 4.62,
    FLOOR = -0.25,
    foot = -6.4;
  const plan = [[-26.2, 3.75], [-18.35, 3.75], [-18.35, -1.2], [-17.1, -1.2], [-17.1, -11], [-20.2, -11], [-20.2, -13.2], [-26.2, -13.2]];
  plan.forEach((a, i) => {
    const F = wallFace(a, plan[(i + 1) % plan.length]),
      l = F.length;
    flat(out, 'wall', F, 0, l, foot, DECK, 0, SAGE);
    flat(out, 'shingle', F, 0, l, DECK, EAVE, 0, MOSS);
    if (detail < 1) return;
    course(out, F, 0, l, DECK - 0.3, DECK, 0.2, CREAM);
    course(out, F, 0, l, EAVE - 0.72, EAVE - 0.18, 0.06, MAROON);
    course(out, F, -0.1, l + 0.1, EAVE - 0.2, EAVE + 0.02, 0.36, CREAM);
    if (detail < 2) return;
    course(out, F, 0, l, EAVE - 0.8, EAVE - 0.7, 0.1, CREAM);
    for (const u of [0.1, l - 0.1]) fbox(out, 'trim', F, u - 0.12, u + 0.12, foot + 3, EAVE - 0.75, -0.02, 0.07, CREAM);
    // The running scroll of the frieze.
    if (detail > 2 && (i === 0 || i === plan.length - 1)) for (const u of spread(0.2, l - 0.2, Math.round(l / 0.42))) fbox(out, 'trim', F, u - 0.13, u + 0.13, EAVE - 0.6, EAVE - 0.32, 0, 0.11, CREAM, { bottom: true });
  });
  // Roofs: a hip along the house, the cross gables toward Grove Street, and the wing behind.
  hip(out, 'shingle', [-26.5, -11.2, -16.85, 4.08], EAVE - 0.02, [-21.75, -9.6, -21.75, 0.1], 12.55, SLATE, { top: false });
  const cross = (z, w0, w1, Y, x1, z0y) => {
    const x0 = -26.45;
    quad4(out, 'shingle', [x0, z0y, z + w1], [x1, z0y, z + w1], [x1, Y, z], [x0, Y, z], SLATE);
    quad4(out, 'shingle', [x1, z0y - 0.1, z - w0], [x0, z0y - 0.1, z - w0], [x0, Y, z], [x1, Y, z], SLATE);
    fan(out, 'shingle', [[-26.22, z0y - 0.1, z - w0], [-26.22, z0y - 0.1, z + w1], [-26.22, Y - 0.08, z]], MOSS);
    if (detail < 2) return;
    const G = west(-26.3);
    rake(out, 'trim', G, [z - w0, z0y - 0.24], [z, Y - 0.24], 0.24, 0, 0.2, CREAM);
    rake(out, 'trim', G, [z + w1, z0y - 0.24], [z, Y - 0.24], 0.24, 0, 0.2, CREAM);
    light(out, G, { u: z, low: z0y + 0.6, half: 0.4, top: z0y + 1.7, frame: 0.12, bars: [0, 1], sill: true, trim: CREAM, bar: CREAM, d: 0.12 }, detail);
  };
  cross(-9.35, 4.15, 3.1, 11.65, -20, EAVE);
  cross(-1.75, 2.75, 2.75, 11.75, -22, EAVE + 0.1);
  fan(out, 'shingle', [[-20.2, EAVE - 0.4, -11], [-20.2, EAVE - 0.4, -13.4], [-20.2, 11.6, -9.4]], MOSS);
  // The turret, an angled bay below a tall cone.
  const c = [-20.05, 3.15],
    n = 8,
    turn = Math.PI / 8,
    r = 1.95;
  lathe(out, 'shingle', c, [[DECK - 0.1, r, r], [EAVE - 0.7, r, r]], n, MOSS, { rotation: turn });
  lathe(out, 'wall', c, [[foot + 2, r, r], [DECK, r, r]], n, SAGE, { rotation: turn });
  lathe(out, 'trim', c, [[EAVE - 0.74, r + 0.04, r + 0.04], [EAVE - 0.16, r + 0.04, r + 0.04]], n, MAROON, { rotation: turn });
  lathe(out, 'trim', c, [[EAVE - 0.18, r + 0.34, r + 0.34], [EAVE + 0.04, r + 0.38, r + 0.38]], n, CREAM, { rotation: turn, capBottom: true });
  lathe(out, 'shingle', c, detail > 1 ? [[EAVE + 0.02, r + 0.4, r + 0.4], [9.6, 1.62, 1.62], [12.35, 0.06, 0.06]] : [[EAVE, r + 0.4, r + 0.4], [12.35, 0.05, 0.05]], n, SLATE, { rotation: turn });
  finial(out, c, 12.2, 1.5, 0.15, CREAM, detail);
  if (detail > 0) lathe(out, 'trim', c, [[DECK - 0.32, r + 0.2, r + 0.2], [DECK, r + 0.24, r + 0.24], [DECK + 0.14, r + 0.03, r + 0.03]], n, CREAM, { rotation: turn, capBottom: true });
  const edge = (k) => {
    const a = turn + (k * 6.28318) / n;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  };
  // Three faces look at the street: from left to right they are 2, 1 and 0.
  for (const k of [2, 1, 0]) {
    const F = wallFace(edge(k + 1), edge(k)),
      u = F.length / 2;
    light(out, F, { u, low: DECK + 0.72, half: 0.48, top: EAVE - 1, frame: detail > 1 ? 0.12 : 0, bars: [0, 1], sill: detail > 1, trim: CREAM, bar: CREAM, d: 0.05 }, detail);
    light(out, F, { u, low: FLOOR + 0.9, half: 0.48, top: DECK - 1.2, frame: detail > 1 ? 0.12 : 0, bars: [0, 1], sill: detail > 1, trim: CREAM, bar: CREAM, d: 0.05 }, detail);
    if (detail < 2) continue;
    fbox(out, 'trim', F, 0.05, F.length - 0.05, DECK - 0.86, DECK - 0.36, 0, 0.06, MAROON, { bottom: true });
    if (detail > 2) {
      swag(out, F, u, DECK - 0.42, 0.55);
      for (const v of spread(0.1, F.length - 0.1, 4)) fbox(out, 'trim', F, v - 0.12, v + 0.12, EAVE - 0.6, EAVE - 0.32, 0, 0.11, CREAM, { bottom: true });
    }
    for (const v of [0.08, F.length - 0.08]) fbox(out, 'trim', F, v - 0.09, v + 0.09, DECK + 0.15, EAVE - 0.74, 0, 0.09, CREAM);
    if (k === 1) gable(out, F, u, 0.85, DECK + 0.02, 0.5, 0.32, CREAM);
  }
  porch(out, DECK, FLOOR, detail);
  // Windows of the front and of the Grove Street side.
  const S = south(3.75),
    N = west(-26.2);
  const w = (F, u, low, half, top) => light(out, F, { u, low, half, top, frame: detail > 1 ? 0.13 : 0, bars: [0, 1], sill: detail > 1, trim: CREAM, bar: CREAM, d: 0.05 }, detail);
  w(S, -24.4, DECK + 0.75, 0.48, EAVE - 0.95);
  if (detail < 1) return;
  for (const z of [1.6, -1.8, -4.6, -11.9]) {
    w(N, z, DECK + 0.85, 0.48, EAVE - 0.95);
    w(N, z, FLOOR + 0.9, 0.48, DECK - 1.1);
  }
  for (const u of [21.6, 24.8]) for (const [y, Y] of [[DECK + 0.85, EAVE - 0.95], [FLOOR + 0.9, DECK - 1.1]]) w(north(-13.2), u, y, 0.5, Y);
  // The flat bay on Grove Street and the chimneys.
  fbox(out, 'wall', N, -10.6, -7.8, foot, DECK - 0.1, 0, 0.6, SAGE);
  fbox(out, 'shingle', N, -10.6, -7.8, DECK - 0.1, EAVE - 0.5, 0, 0.6, MOSS);
  course(out, N, -10.75, -7.65, EAVE - 0.55, EAVE - 0.3, 0.78, CREAM);
  course(out, N, -10.7, -7.7, DECK - 0.3, DECK, 0.74, CREAM);
  for (const u of [-9.9, -8.5]) for (const [y, Y] of [[DECK + 0.85, EAVE - 0.95], [FLOOR + 0.9, DECK - 1.1]]) w(shift(N, 0.6), u, y, 0.42, Y);
  for (const [x, z, Y] of [[-18.75, 0.85, 11.1], [-20.7, -9.7, 13.1]]) {
    abox(out, 'trim', [x - 0.42, 8.6, z - 0.42], [x + 0.42, Y - 0.3, z + 0.42], BRICK);
    abox(out, 'trim', [x - 0.5, Y - 0.32, z - 0.5], [x + 0.5, Y, z + 0.5], DARK, { bottom: true });
  }
}
/** A garland hung between two points. */
function swag(out, F, u, y, w) {
  const p = Array.from({ length: 7 }, (_, i) => [u - w + (w * i) / 3, y - 0.24 * Math.sin((i / 6) * Math.PI)]);
  for (let i = 0; i < 6; i++) strip(out, 'trim', F, p[i], p[i + 1], 0.12, 0.1, CREAM);
}
/** The corner house's glazed porch with its balcony, the red door beside it, and the steps. */
function porch(out, DECK, FLOOR, detail) {
  const F = south(3.75),
    G = shift(F, 1.45);
  const [a, b] = [-25.7, -23.5];
  fbox(out, 'wall', F, a, b, -4.2, FLOOR + 0.75, 0, 1.45, SAGE, { bottom: false });
  fbox(out, 'trim', F, a - 0.12, b + 0.12, DECK - 0.36, DECK - 0.02, 0, 1.6, CREAM, { bottom: true });
  fbox(out, 'trim', F, a, b, FLOOR + 0.75, DECK - 0.36, 0, 1.4, CREAM);
  flat(out, 'glass', G, a + 0.22, b - 0.22, FLOOR + 0.95, DECK - 1.15, 0.02, GLASS);
  flat(out, 'glass', F, -23.35, -22.45, FLOOR, FLOOR + 2.2, 0.06, MAROON);
  if (detail < 1) return;
  for (const [H, u0, u1] of [[west(a), 3.95, 4.95], [east(b), -4.95, -3.95]]) flat(out, 'glass', H, u0, u1, FLOOR + 0.95, DECK - 1.15, 0.05, GLASS);
  flight(out, 'step', F, -23.4, -22.2, -1.75, FLOOR, 0.02, 2.4, detail > 1 ? 6 : 3, STEP, -3.6);
  const rail = { m: 1, trim: CREAM };
  railing(out, rail, shift(F, 1.38), a, b, DECK, DECK + 0.75, 'balusters', detail);
  for (const H of [west(a + 0.07), east(b - 0.07)]) railing(out, rail, H, ...(H.along[1] > 0 ? [3.8, 5.1] : [-5.1, -3.8]), DECK, DECK + 0.75, 'balusters', detail);
  gable(out, G, -24.6, 0.75, DECK - 0.02, 0.5, 0.2, CREAM);
  if (detail < 2) return;
  fbox(out, 'trim', G, a, b, DECK - 0.9, DECK - 0.4, -0.1, 0.02, MAROON, { bottom: true });
  for (const u of [a + 0.1, b - 0.1]) {
    fbox(out, 'trim', G, u - 0.12, u + 0.12, FLOOR + 0.75, DECK - 0.36, -0.2, 0.08, CREAM);
    fbox(out, 'trim', G, u - 0.11, u + 0.11, DECK, DECK + 0.84, -0.18, 0.04, CREAM);
    finial(out, xz(G.P(u, 0, -0.07)), DECK + 0.84, 0.3, 0.11, CREAM, detail);
  }
  fbox(out, 'trim', F, -23.48, -23.3, FLOOR, FLOOR + 2.4, 0, 0.16, CREAM);
  fbox(out, 'trim', F, -22.5, -22.32, FLOOR, FLOOR + 2.4, 0, 0.16, CREAM);
  fbox(out, 'trim', F, -23.48, -22.32, FLOOR + 2.2, FLOOR + 2.42, 0, 0.2, CREAM, { bottom: true });
  fbox(out, 'trim', G, a + 0.25, b - 0.25, FLOOR + 0.12, FLOOR + 0.55, -0.02, 0.06, CREAM, { bottom: true });
  if (detail < 3) return;
  swag(out, G, -25.05, DECK - 0.46, 0.5);
  swag(out, G, -24.1, DECK - 0.46, 0.5);
  flat(out, 'glass', F, -23.12, -22.68, FLOOR + 1.1, FLOOR + 2, 0.11, GLASS);
}

function build(out, detail) {
  corner(out, detail);
  for (const h of LADIES) lady(out, h, detail);
  if (detail > 0) extras(out, detail);
}
const skyline = (out) => build(out, 0);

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

