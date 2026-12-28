/**
 * The Palacio de Aguas Corrientes in Buenos Aires (Carlos Nyströmer and Olaf Boye, 1887-1894): a waterworks dressed as a palace, a
 * whole city block of red, cream and grey-green terracotta under slate mansards. Pavilions with iron lanterns stand on the four
 * corners and over the middle of the two avenues' fronts; the two side streets have a porch with a balcony instead.
 *
 * Frame (footprint.json, heading 182.28 degrees): +Z is the front on Avenida Córdoba (north), +X the side of Calle Ayacucho (west);
 * the origin is the middle of the block; Y = 0 is the levelled pavement. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.8 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  zinc: { slot: 'foundation', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const OVER = ['glass'];
const CREAM = rgb('d9c69f'), TAN = rgb('bfa77c'), RED = rgb('a85a41'), BASE = rgb('8d4336'), GREEN = rgb('93a6a0'), MOSS = rgb('5c6a55'), BROWN = rgb('653a29'), TEAL = rgb('3f8d9c'),
  GREY = rgb('8e8672'), GLASS = rgb('2b3338'), SASH = rgb('5a3a2c'), SLATE = rgb('666a6e'), IRON = rgb('35373a'), ZINC = rgb('b9bfc3'), STEP = rgb('a59c8d'), TURF = rgb('6a8358'), RAIL = rgb('35604e'), DARK = rgb('241c18'), WHITE = rgb('e9e6da'), SKY = rgb('7fb2d6'), GOLD = rgb('c79b3e');
const PALE = CREAM;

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

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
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

/** A crocket or a finial's bud: a little octahedron. */
function knob(out, [x, y, z], r, color = PALE, slot = 'trim') {
  lathe(out, slot, [x, z], [[y - r, 0, 0], [y, r, r], [y + r * 1.2, 0, 0]], 4, color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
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

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

const X = 49.35, // the outer line of the corner pavilions
  Z = 50.1,
  CORNER = 10.4,
  WING = 1, // the wings stand back from them
  HALF = 10.5, // half the middle part
  TOP = 19.05;
const SIDES = [
  { F: wallFace([-X, Z], [X, Z]), L: 2 * X, main: true, door: true },
  { F: wallFace([X, Z], [X, -Z]), L: 2 * Z },
  { F: wallFace([X, -Z], [-X, -Z]), L: 2 * X, main: true },
  { F: wallFace([-X, -Z], [-X, Z]), L: 2 * Z },
];
/** The same wall frame moved b out. */
const shift = (F, b) => ({ ...F, P: (u, y, d = 0) => F.P(u, y, d + b) });

const segment = (u, half, low, spring, rise, n) => [...(spring - low > 1e-3 ? [[u - half, low]] : []), ...range(n + 1).map((i) => { const t = Math.PI * (1 - i / n); return [u + half * Math.cos(t), spring + rise * Math.sin(t)]; }), ...(spring - low > 1e-3 ? [[u + half, low]] : [])];
const oval = (u, y, a, b, n) => range(n + 1).map((i) => [u - a * Math.cos((2 * Math.PI * i) / n), y + b * Math.sin((2 * Math.PI * i) / n)]);

/** An arched window in its moulded brown frame. */
function lancet(out, F, u, half, low, spring, rise, detail, { frame = 0.3, bars = [1, 2], glass = GLASS, key = true, d = 0.09, sill = true } = {}) {
  const n = [2, 2, 3, 6][detail],
    o = segment(u, half, low, spring, rise, n);
  pane(out, 'glass', F, o, d, glass);
  if (detail < 2) return;
  const w = segment(u, half + frame, low, spring, rise + frame, n);
  band(out, 'trim', F, o, w, d + 0.12, BROWN);
  if (detail < 3) return;
  reveal(out, 'trim', F, w, w, 0, d + 0.12, BROWN);
  reveal(out, 'trim', F, o, o, d + 0.12, d - 0.03, SASH);
  for (let i = 1; i <= bars[0]; i++) flat(out, 'trim', F, u - half + (2 * half * i) / (bars[0] + 1) - 0.06, u - half + (2 * half * i) / (bars[0] + 1) + 0.06, low, spring + rise * 0.9 * (bars[0] === 1 ? 1 : 0.75), d + 0.05, SASH);
  for (let i = 1; i <= bars[1]; i++) flat(out, 'trim', F, u - half, u + half, low + ((spring - low) * i) / bars[1] - 0.07, low + ((spring - low) * i) / bars[1] + 0.07, d + 0.055, SASH);
  if (key) fbox(out, 'trim', F, u - 0.17, u + 0.17, spring + rise - 0.1, spring + rise + frame + 0.25, 0, d + 0.3, BROWN, { bottom: true });
  if (sill) fbox(out, 'trim', F, u - half - frame - 0.1, u + half + frame + 0.1, low - 0.25, low, 0, d + 0.3, BROWN);
}
/** An oval or round light in a brown ring. */
function bullseye(out, F, u, y, a, b, detail, { frame = 0.28, drop = true, d = 0.09 } = {}) {
  const n = [4, 5, 7, 10][detail],
    o = oval(u, y, a, b, n);
  fan(out, 'glass', o.slice(0, n).reverse().map(([p, q]) => F.P(p, q, d)), GLASS);
  if (detail < 2) return;
  const w = oval(u, y, a + frame, b + frame, n);
  band(out, 'trim', F, o, w, d + 0.13, BROWN);
  if (detail < 3) return;
  reveal(out, 'trim', F, w, w, 0, d + 0.13, BROWN);
  if (drop) gable(out, F, u, a * 0.75, y - b - frame - 0.1, -0.5, d + 0.2, BROWN);
}
/** A blue shield in a gilt and brown surround. */
function shield(out, F, u, y, r, d, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? 7 : 4;
  fan(out, 'trim', oval(u, y, r, r * 1.45, n).slice(0, n).reverse().map(([p, q]) => F.P(p, q, d)), BROWN);
  fan(out, 'trim', oval(u, y, r * 0.62, r * 0.95, n).slice(0, n).reverse().map(([p, q]) => F.P(p, q, d + 0.05)), TEAL);
  if (detail === 3) knob(out, F.P(u, y + r * 1.5, d + 0.05), r * 0.3, GOLD);
}

/** The storeys of a pier: from, to, how far it stands out, colour, and from which level on it is drawn. */
const STOREYS = [
  [-1.2, 1.3, 0.15, BASE], [1.3, 6, 0, RED], [6, 6.3, 0.22, CREAM, 3], [6.3, 8.35, 0, CREAM, 3], [6, 9.05, 0, CREAM, 2, 2], [8.35, 9.05, 0.2, CREAM, 3], [9.05, 9.5, 0.5, CREAM],
  [9.5, 10.9, 0.1, CREAM, 3], [10.9, 16.6, -0.05, CREAM, 3], [16.6, 17, 0.1, CREAM, 3], [17, 18.2, 0, CREAM, 3], [9.5, 18.2, 0, CREAM, 2, 2], [18.2, TOP, 0.85, CREAM],
];
/** Raises a pier with box(y0, y1, grow, colour, underside). */
function pier(box, detail) {
  if (detail === 0) return;
  if (detail === 1) {
    box(-1.2, 6, 0, RED);
    return box(6, TOP, 0.1, CREAM);
  }
  for (const [y, Y, g, c, from = 2, to = 3] of STOREYS) if (detail >= from && detail <= to) box(y, Y, g, c, g > 0.1, g <= 0 || y === 8.35);
  if (detail === 3) for (const y of [2.2, 3.25, 4.3, 5.35]) box(y, y + 0.32, 0.1, CREAM);
  if (detail === 3) for (const y of [12.3, 13.75, 15.2]) box(y, y + 0.14, 0.05, TAN, false, true);
}
/** The panels on the face of a pier w wide standing p out. */
function panels(out, F, u, w, p, detail) {
  if (detail < 2) return;
  const h = w / 2;
  if (detail === 2) for (const y of [2.2, 3.25, 4.3, 5.35]) flat(out, 'wall', F, u - h - 0.1, u + h + 0.1, y, y + 0.32, p + 0.1, CREAM);
  flat(out, 'trim', F, u - h * 0.45, u + h * 0.45, 6.75, 8.05, p + 0.06, MOSS);
  flat(out, 'trim', F, u - h * 0.72, u + h * 0.72, 9.85, 10.55, p + 0.16, RED);
  shield(out, F, u, 17.45, Math.min(0.55, h * 0.5), p + 0.08, detail);
  if (detail < 3) return;
  for (const s of [-1, 1]) {
    const [x, , z] = F.P(u + s * h * 0.78, 0, p + 0.05);
    lathe(out, 'trim', [x, z], [[6.3, 0.17, 0.17], [7.9, 0.12, 0.12], [8.35, 0.15, 0.15]], 5, CREAM, { capTop: false });
  }
  for (const y of [2.72, 4.82]) for (const s of w > 1.9 ? [-1, 0, 1] : [-1, 1]) spike(out, F, u + s * h * (w > 1.9 ? 0.6 : 0.45), y + 0.12, p, 0.16, BASE);
  const [x, , z] = F.P(u, 0, p + 0.05);
  lathe(out, 'trim', [x, z], [[10.9, 0.5, 0.42], [11.35, 0.42, 0.36], [11.6, 0.2, 0.2], [12.15, 0, 0]], 5, GREY, { capTop: false });
}
function spike(out, F, u, y, d, r, color) {
  const c = [[u - r, y - r], [u + r, y - r], [u + r, y + r], [u - r, y + r]];
  for (let i = 0; i < 4; i++) tri(out, 'wall', F.P(...c[i], d), F.P(...c[(i + 1) % 4], d), F.P(u, y, d + r), color);
}
/** A pier on a straight wall: no back, as it stands against it. */
function post(out, F, u, w, detail, p = 0.5) {
  pier((y, Y, g, c, under, bare) => {
    const [a, b, e] = [u - w / 2 - g, u + w / 2 + g, p + g];
    rib(out, 'wall', F, a, b, y, Y, 0, e, c);
    if (!bare) quad4(out, 'wall', F.P(a, Y, e), F.P(b, Y, e), F.P(b, Y, 0), F.P(a, Y, 0), c);
    if (under) quad4(out, 'wall', F.P(a, y, 0), F.P(b, y, 0), F.P(b, y, e), F.P(a, y, e), c);
  }, detail);
  panels(out, F, u, w, p, detail);
}

/** The bare wall in its bands of colour, with its ledges. */
function wall(out, F, u0, u1, detail) {
  const bands = detail ? [[-1.2, 1.3, BASE], [1.3, 8.35, GREEN], [8.35, 10.9, CREAM], [10.9, 16.6, GREEN], [16.6, TOP, CREAM]] : [[-1.2, 6, RED], [6, TOP, CREAM]];
  for (const [y, Y, c] of bands) flat(out, 'wall', F, u0, u1, y, Y, 0, c);
}
function ledges(out, F, u0, u1, detail) {
  if (!detail) return;
  const l = (y, Y, d, c = CREAM) => fbox(out, 'wall', F, u0, u1, y, Y, -0.05, d, c, { bottom: true });
  if (detail === 1) {
    l(9.05, 9.5, 0.6);
    return l(18.2, TOP, 0.9);
  }
  l(1.05, 1.35, 0.2, BASE);
  l(9.05, 9.5, 0.5);
  l(18.6, TOP, 0.95);
  if (detail < 3) return;
  l(8.2, 8.4, 0.15);
  l(10.75, 10.95, 0.16);
  l(16.6, 16.85, 0.18);
  l(18.2, 18.6, 0.45);
  const n = Math.round((u1 - u0) / 1.7);
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    pane(out, 'trim', F, segment(u, 0.5, 8.45, 8.45, 0.48, 4), 0.06, TAN);
  }
}
/** The lower window of a bay. */
const lower = (out, F, u, detail, half = 1.05) => lancet(out, F, u, half, 1.8, 5.9, half * 0.55, detail);
/** The upper field of a bay between two piers, w wide: striped, with an oval light, an arched window or none; the frieze above and red panels below. */
function upper(out, F, u, w, kind, detail) {
  const h = w / 2;
  if (kind === 'oval') bullseye(out, F, u, 14.3, 0.62, 0.85, detail);
  if (kind === 'arch') lancet(out, F, u, 0.62, 11.7, 14.7, 0.62, detail);
  if (detail < 2) return;
  for (const y of detail === 3 ? [11.9, 13.05, 14.2, 15.35] : [12.4, 14.9]) for (const [a, b] of kind ? [[u - h, u - 1.02], [u + 1.02, u + h]] : [[u - h, u + h]]) flat(out, 'wall', F, a, b, y, y + 0.2, 0.05, CREAM);
  const n = Math.max(2, Math.round((w - 0.5) / 1.15));
  for (const s of [-1, 1]) flat(out, 'trim', F, u + s * h * 0.55 - h * 0.36, u + s * h * 0.55 + h * 0.36, 9.8, 10.5, 0.06, RED);
  for (let i = 0; i < n; i++) flat(out, 'trim', F, u - h + ((i + 0.5) * w) / n - 0.24, u - h + ((i + 0.5) * w) / n + 0.24, 17.05, 17.75, 0.06, MOSS);
  for (let i = 1; i < n; i++) {
    const c = u - h + (i * w) / n;
    if (detail === 2) flat(out, 'trim', F, c - 0.13, c + 0.13, 16.9, 17.85, 0.12, RED);
    else {
      rib(out, 'trim', F, c - 0.13, c + 0.13, 16.85, 17.8, 0, 0.24, RED);
      rib(out, 'trim', F, c - 0.2, c + 0.2, 17.8, 18.2, 0, 0.3, CREAM);
    }
  }
  if (detail < 3) return;
  for (const s of [-1, 1]) rib(out, 'wall', F, u + s * (h - 0.17) - 0.13, u + s * (h - 0.17) + 0.13, 10.95, 16.6, 0, 0.12, CREAM);
  if (kind === 'oval') for (const s of [-1, 1]) flat(out, 'wall', F, u + s * 1.15 - 0.22, u + s * 1.15 + 0.22, 14.5, 15.6, 0.1, CREAM);
}

/** Red parapet panels between two piers. */
function parapet(out, F, u0, u1, detail) {
  if (!detail) return;
  fbox(out, 'wall', F, u0, u1, TOP - 0.02, 20.35, -0.45, 0.1, CREAM);
  if (detail < 2) return;
  const n = Math.max(1, Math.round((u1 - u0) / 3));
  for (let i = 0; i < n; i++) flat(out, 'trim', F, u0 + ((u1 - u0) * i) / n + 0.25, u0 + ((u1 - u0) * (i + 1)) / n - 0.25, 19.4, 20.05, 0.16, RED);
  if (detail === 3) fbox(out, 'wall', F, u0, u1, 20.2, 20.4, -0.5, 0.2, CREAM, { bottom: true });
}
/** The block with an urn over a pier. */
function urn(out, F, u, w, detail, h = 20.85, d = 0.3) {
  if (detail < 2) return;
  fbox(out, 'wall', F, u - w / 2, u + w / 2, TOP - 0.02, h, d - w, d, CREAM);
  const [x, , z] = F.P(u, 0, d - w / 2);
  if (detail === 3) {
    fbox(out, 'wall', F, u - w / 2 - 0.14, u + w / 2 + 0.14, h, h + 0.22, d - w - 0.14, d + 0.14, CREAM, { bottom: true });
    flat(out, 'trim', F, u - w * 0.28, u + w * 0.28, TOP + 0.5, h - 0.35, d + 0.05, TAN);
    lathe(out, 'wall', [x, z], [[h + 0.2, 0.2, 0.2], [h + 0.4, 0.42, 0.42], [h + 0.65, 0.4, 0.4], [h + 0.85, 0.16, 0.16], [h + 1.1, 0, 0]], 6, CREAM, { capTop: false });
  } else lathe(out, 'wall', [x, z], [[h - 0.02, 0.45, 0.45], [h + 1, 0, 0]], 4, CREAM, { capTop: false });
}
/** A little house of terracotta standing on the cornice: half its width, its wall's height, its window ('eye' or an arch) and a curved gable. */
function dormer(out, F, u, half, Y, eye, detail, { back = -2.2, d = 0.12, rise = half * 0.55 } = {}) {
  if (!detail) return;
  fbox(out, 'wall', F, u - half, u + half, TOP - 0.02, Y, back, d, CREAM);
  const n = [2, 2, 3, 6][detail],
    o = segment(u, half * 0.86, Y, Y, rise, n);
  fan(out, 'wall', o.slice().reverse().map(([a, y]) => F.P(a, y, d + 0.05)), CREAM);
  fan(out, 'wall', o.map(([a, y]) => F.P(a, y, back)), CREAM);
  for (let i = 0; i + 1 < o.length; i++) quad4(out, 'wall', F.P(...o[i], d + 0.05), F.P(...o[i + 1], d + 0.05), F.P(...o[i + 1], back), F.P(...o[i], back), CREAM);
  if (eye) bullseye(out, F, u, eye, 0.42, 0.42, detail, { frame: 0.24, drop: false, d: d + 0.05 });
  else lancet(out, F, u, half * 0.42, TOP + 0.75, Y - half * 0.42 - 0.75, half * 0.42, detail, { d: d + 0.05, frame: 0.22, bars: [1, 1], sill: false });
  if (detail < 3) return;
  for (const s of [-1, 1]) rib(out, 'wall', F, u + s * half * 0.82 - 0.17, u + s * half * 0.82 + 0.17, TOP, Y, d, d + 0.22, CREAM);
  fbox(out, 'wall', F, u - half - 0.2, u + half + 0.2, Y - 0.25, Y + 0.08, d - 0.6, d + 0.38, CREAM, { bottom: true });
  const w = segment(u, half * 0.86, Y, Y, rise, n),
    v = segment(u, half * 0.86 + 0.24, Y, Y, rise + 0.24, n);
  band(out, 'wall', F, w, v, d + 0.35, CREAM);
  reveal(out, 'wall', F, v, v, d - 0.4, d + 0.35, CREAM);
  reveal(out, 'wall', F, w, w, d + 0.35, d, TAN);
  const [x, , z] = F.P(u, 0, d);
  lathe(out, 'wall', [x, z], [[Y + rise + 0.1, 0.24, 0.24], [Y + rise + 0.45, 0.3, 0.3], [Y + rise + 0.7, 0.1, 0.1], [Y + rise + 1.05, 0, 0]], 6, CREAM, { capTop: false });
}

/** An iron cresting along a line. */
function cresting(out, F, u0, u1, y, h, step, detail) {
  if (detail < 2) return;
  const bar = (a, b, p, q, t) => fbox(out, 'trim', F, a, b, p, q, -t, t, IRON, { bottom: true });
  bar(u0, u1, y + h * 0.62, y + h * 0.72, 0.03);
  if (detail < 3) return flat2(out, F, u0, u1, y, y + h * 0.55);
  bar(u0, u1, y + h * 0.18, y + h * 0.26, 0.03);
  const n = Math.round((u1 - u0) / step);
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    for (const s of [0, 1]) {
      const p = [F.P(u - 0.05, y, 0.045 * (1 - 2 * s)), F.P(u + 0.05, y, 0.045 * (1 - 2 * s)), F.P(u, y + h, 0)];
      s ? tri(out, 'trim', p[1], p[0], p[2], IRON) : tri(out, 'trim', p[0], p[1], p[2], IRON);
    }
  }
}
const flat2 = (out, F, a, b, y, Y) => {
  if (Y - y > 0.6) fbox(out, 'trim', F, a, b, y, y + 0.12, -0.04, 0.04, IRON);
};
const finial = (out, [x, z], y, h, detail) => detail > 1 && lathe(out, 'trim', [x, z], detail === 3 ? [[y, 0.12, 0.12], [y + h * 0.35, 0.05, 0.05], [y + h * 0.42, 0.17, 0.17], [y + h * 0.5, 0.05, 0.05], [y + h, 0, 0]] : [[y, 0.1, 0.1], [y + h, 0, 0]], detail === 3 ? 5 : 4, IRON, { capTop: false });

/** An iron lantern of louvres on a roof: middle, half sizes, foot and body height. */
function lantern(out, [cx, cz], hx, hz, y, h, detail) {
  const box = (g, a, b, under = true) => abox(out, 'trim', [cx - hx - g, a, cz - hz - g], [cx + hx + g, b, cz + hz + g], IRON, { bottom: under });
  box(0, y - 0.3, y + h, false);
  box(0.75, y + h, y + h + 0.42);
  box(0.15, y + h + 0.42, y + h + 0.95, false);
  if (detail < 2) return;
  box(0.25, y - 0.1, y + 0.35);
  if (detail > 2) box(0.3, y + h - 0.35, y + h, true);
  const f = [[[cx - hx, cz + hz], [cx + hx, cz + hz]], [[cx + hx, cz + hz], [cx + hx, cz - hz]], [[cx + hx, cz - hz], [cx - hx, cz - hz]], [[cx - hx, cz - hz], [cx - hx, cz + hz]]];
  for (const [a, b] of f) {
    const F = wallFace(a, b),
      n = Math.max(3, Math.round(F.length / 1.35));
    for (let i = 0; i < n; i++) {
      const u = (F.length * (i + 0.5)) / n;
      if (detail === 3) {
        pane(out, 'glass', F, segment(u, 0.36, y + 0.5, y + h - 0.75, 0.3, 4), 0.05, rgb('77756f'));
        rib(out, 'trim', F, u - F.length / n / 2 - 0.11, u - F.length / n / 2 + 0.11, y + 0.35, y + h - 0.35, 0, 0.16, IRON);
      } else flat(out, 'glass', F, u - 0.36, u + 0.36, y + 0.5, y + h - 0.5, 0.06, rgb('77756f'));
    }
    cresting(out, F, 0, F.length, y + h + 0.95, 1.25, 0.6, detail);
  }
  for (const s of [-1, 1]) for (const t of [-1, 1]) finial(out, [cx + s * hx, cz + t * hz], y + h + 0.95, 3, detail);
}

/** A corner pavilion on two sides of the building: its piers, windows, attic and tower. */
function corner(out, k, detail) {
  const [sx, sz] = [[-1, 1], [1, 1], [1, -1], [-1, -1]][k];
  const box = (y, Y, g, c, under) => {
    const [a, b] = [X - 2.5 - g, X + 0.5 + g],
      [e, f] = [Z - 2.5 - g, Z + 0.5 + g];
    abox(out, 'wall', [sx > 0 ? a : -b, y, sz > 0 ? e : -f], [sx > 0 ? b : -a, Y, sz > 0 ? f : -e], c, { bottom: under });
  };
  if (detail) pier(box, detail);
  const cx = sx * (X - CORNER / 2),
    cz = sz * (Z - CORNER / 2);
  // The attic's corner block with its scrolled ears.
  if (detail > 1) {
    const at = (a, b, y, Y) => abox(out, 'wall', [sx > 0 ? X - b : -X + a, y, sz > 0 ? Z - b : -Z + a], [sx > 0 ? X - a : -X + b, Y, sz > 0 ? Z - a : -Z + b], CREAM, { bottom: true });
    at(-0.3, 1.9, TOP - 0.02, 21.3);
    at(-0.5, 2.1, 21.3, 21.6);
    if (detail === 3) for (const [p, q] of [[0.1, 0.1], [1.5, 0.1], [0.1, 1.5]]) ball(out, 'wall', [sx * (X - p - 0.1), 22, sz * (Z - q - 0.1)], [0.42, 0.5, 0.42], 7, 4, CREAM);
  }
  const slope = detail > 1 ? [[TOP - 0.02, 4.75], [21.5, 4.05], [23.2, 3.65], [25, 3.35]] : [[TOP - 0.02, 4.6], [25, 3.35]];
  for (let i = 0; i + 1 < slope.length; i++) {
    const [y, a] = slope[i],
      [Y, b] = slope[i + 1];
    hip(out, 'slate', [cx - a, cz - a, cx + a, cz + a], y, [cx - b, cz - b, cx + b, cz + b], Y, SLATE, { top: i + 2 === slope.length, topColor: IRON });
  }
  lantern(out, [cx, cz], 3.05, 3.05, 25, 2.5, detail);
}
/** One face of a corner pavilion, from u = 0 at the corner (dir 1) or towards it (dir -1). */
function cornerFace(out, F, u0, dir, detail, door) {
  const at = (v) => u0 + dir * v,
    mid = at(5.6);
  wall(out, F, Math.min(at(0), at(CORNER)), Math.max(at(0), at(CORNER)), detail);
  ledges(out, F, Math.min(at(2.3), at(CORNER - 1.9)), Math.max(at(2.3), at(CORNER - 1.9)), detail);
  post(out, F, at(CORNER - 1.05), 2, detail);
  panels(out, F, at(1.0), 3, 0.5, detail);
  lancet(out, F, mid, 1.2, door ? 1.35 : 1.8, 5.9, 0.7, detail, door ? { glass: DARK, bars: [1, 1], sill: false } : { bars: [2, 1] });
  if (detail) for (const s of [-1, 1]) {
    lancet(out, F, mid + s * 1.12, 0.78, 11.1, 14.5, 0.78, detail, { frame: 0.3, key: false });
    if (detail === 3) gable(out, F, mid + s * 1.12, 0.7, 15.55, 0.95, 0.24, BROWN);
  }
  if (detail > 1) upper(out, F, mid, 5.7, null, 2);
  parapet(out, F, Math.min(at(1.9), at(CORNER - 0.3)), Math.max(at(1.9), at(CORNER - 0.3)), detail);
  dormer(out, F, mid, 1.55, 22.7, 0, detail, { back: -3, rise: 1 });
  urn(out, F, at(CORNER - 1.05), 1.3, detail, 21.2);
}

/** The five bays of a wing. */
function wing(out, F, u0, u1, detail) {
  const n = 5,
    w = (u1 - u0) / n;
  wall(out, F, u0, u1, detail);
  ledges(out, F, u0, u1, detail);
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w,
      eye = i % 2 === 0;
    if (detail) lower(out, F, u, detail);
    if (detail) upper(out, F, u, w - 1.75, eye ? 'oval' : 'arch', detail);
    if (eye && detail > 1) dormer(out, F, u, 0.95, 21.5, 20.45, detail);
    if (i) {
      post(out, F, u0 + i * w, 1.7, detail);
      urn(out, F, u0 + i * w, 1.15, detail);
    }
  }
  parapet(out, F, u0, u1, detail);
}

/** The middle of the avenue fronts: an attic storey, a coat of arms and a domed roof with a wide lantern. */
function centre(out, F, u, detail, door) {
  wall(out, F, u - HALF, u + HALF, detail);
  ledges(out, F, u - HALF, u + HALF, detail);
  for (const s of [-1, 1]) {
    post(out, F, u + s * 9, 2.7, detail, 0.6);
    post(out, F, u + s * 3.75, 2.1, detail, 0.6);
    const m = u + s * 6.35;
    if (!detail) continue;
    lancet(out, F, m, 0.85, 1.9, 5.6, 0.2, detail, { glass: door ? BROWN : GLASS });
    lancet(out, F, m, 0.8, 11, 14, 0.06, detail, { frame: 0.26, bars: [1, 2], key: false });
    bullseye(out, F, m, 15.75, 0.62, 0.62, detail, { drop: false });
    if (detail > 1) gable(out, F, m, 1.35, 6.3, 0.7, 0.32, BROWN);
    if (detail > 1) flat(out, 'trim', F, m - 0.95, m + 0.95, 9.8, 10.5, 0.06, RED);
  }
  lancet(out, F, u, 1.55, door ? 1.35 : 1.8, 5.7, 1.1, detail, { frame: 0.45, glass: door ? DARK : GLASS, bars: door ? [0, 0] : [2, 1], sill: !door });
  lancet(out, F, u, 1.85, 10.7, 14.7, 1.85, detail, { frame: 0.55, bars: [2, 2] });
  if (detail > 1) gable(out, F, u, 2.3, 9.5, 1.15, 0.75, CREAM);
  // The attic.
  const A = 22.9;
  fbox(out, 'wall', F, u - HALF, u + HALF, TOP - 0.02, A, -5.6, 0.05, CREAM);
  if (detail) {
    fbox(out, 'wall', F, u - HALF - 0.1, u + HALF + 0.1, A - 0.35, A, -5.8, 0.4, CREAM, { bottom: true });
    for (const s of [-1, 1]) {
      const m = u + s * 6.35;
      for (const t of [-1, 1]) lancet(out, F, m + t * 0.68, 0.46, 19.75, 21.3, 0.46, detail, { frame: 0.18, bars: [0, 1], key: false, sill: false, d: 0.14 });
      if (detail > 1) for (const [v, w, d] of [[9, 2.5, 0.55], [3.5, 1.5, 0.45]]) rib(out, 'wall', F, u + s * v - w / 2, u + s * v + w / 2, TOP, A - 0.35, 0.05, d, CREAM);
      if (detail > 2) for (const [v, w] of [[9, 0.8], [3.5, 0.4]]) flat(out, 'trim', F, u + s * v - w, u + s * v + w, 19.7, 22, v > 5 ? 0.61 : 0.51, TAN);
      for (const d of [-0.9, -4.6]) {
        const a = u + s * 9;
        fbox(out, 'wall', F, a - 0.95, a + 0.95, A, 25.2, d - 0.95, d + 0.95, CREAM);
        if (detail > 1) {
          fbox(out, 'wall', F, a - 1.2, a + 1.2, 25.2, 25.5, d - 1.2, d + 1.2, CREAM, { bottom: true });
          fbox(out, 'wall', F, a - 0.6, a + 0.6, 25.5, 26.5, d - 0.6, d + 0.6, CREAM);
          fbox(out, 'wall', F, a - 0.75, a + 0.75, 26.5, 26.7, d - 0.75, d + 0.75, CREAM, { bottom: true });
        }
      }
      if (detail > 1) {
        const a = u + s * 3.5;
        fbox(out, 'wall', F, a - 0.7, a + 0.7, A, 24.4, -1, 0.3, CREAM);
        const [x, , z] = F.P(a, 0, -0.35);
        lathe(out, 'wall', [x, z], [[24.4, 0.25, 0.25], [24.7, 0.5, 0.5], [25, 0.45, 0.45], [25.5, 0, 0]], detail === 3 ? 7 : 4, CREAM, { capTop: false });
      }
    }
    lancet(out, F, u, 0.66, 19.7, 21.3, 0.66, detail, { frame: 0.26, d: 0.14, sill: false });
    // The coat of arms under a curved gable.
    fbox(out, 'wall', F, u - 1.95, u + 1.95, A, 26.4, -1.4, 0.25, CREAM);
    const n = detail === 3 ? 8 : 4,
      o = segment(u, 1.9, 26.4, 26.4, 1.3, n);
    fan(out, 'wall', o.slice().reverse().map(([a, y]) => F.P(a, y, 0.3)), CREAM);
    fan(out, 'wall', o.map(([a, y]) => F.P(a, y, -1.4)), CREAM);
    for (let i = 0; i + 1 < o.length; i++) quad4(out, 'wall', F.P(...o[i], 0.3), F.P(...o[i + 1], 0.3), F.P(...o[i + 1], -1.4), F.P(...o[i], -1.4), CREAM);
    if (detail > 1) {
      fbox(out, 'wall', F, u - 2.25, u + 2.25, 26.2, 26.55, -0.6, 0.65, CREAM, { bottom: true });
      for (const s of [-1, 1]) rib(out, 'wall', F, u + s * 1.6 - 0.28, u + s * 1.6 + 0.28, A, 26.2, 0.25, 0.5, CREAM);
      const m = detail === 3 ? 12 : 6;
      const disc = (r, d, c) => fan(out, 'trim', oval(u, 24.55, r, r * 1.15, m).slice(0, m).reverse().map(([a, y]) => F.P(a, y, d)), c);
      disc(1.12, 0.31, rgb('5d7a4a'));
      disc(0.86, 0.37, WHITE);
      disc(0.68, 0.43, TEAL);
      flat(out, 'trim', F, u - 0.55, u + 0.55, 23.85, 24.5, 0.49, WHITE);
      if (detail === 3) {
        const v = segment(u, 2.2, 26.4, 26.4, 1.6, n);
        band(out, 'wall', F, o, v, 0.6, CREAM);
        reveal(out, 'wall', F, v, v, -0.3, 0.6, CREAM);
        const [x, , z] = F.P(u, 0, 0.2);
        lathe(out, 'wall', [x, z], [[27.9, 0.3, 0.3], [28.3, 0.38, 0.38], [28.6, 0.12, 0.12], [29.1, 0, 0]], 7, CREAM, { capTop: false });
      }
    }
  }
  // The domed roof.
  const [cx, , cz] = F.P(u, 0, -6.4),
    s = F.normal[1];
  const slope = detail > 1 ? [[TOP, 8.7, 5.9], [22, 8.45, 5.65], [24, 7.85, 5.15], [25.8, 6.85, 4.45], [27.4, 5.5, 3.65]] : [[TOP, 8.7, 5.9], [24, 7.85, 5.15], [27.4, 5.5, 3.65]];
  for (let i = 0; i + 1 < slope.length; i++) {
    const [y, a, b] = slope[i],
      [Y, e, f] = slope[i + 1];
    hip(out, 'slate', [cx - a, cz - b, cx + a, cz + b], y, [cx - e, cz - f, cx + e, cz + f], Y, SLATE, { top: i + 2 === slope.length, topColor: IRON });
  }
  lantern(out, [cx, cz], 5.1, 3.3, 27.4, 2.6, detail);
  if (detail > 1 && s > 0) {
    lathe(out, 'trim', [cx, cz + 2.6], [[30.9, 0.09, 0.09], [38.5, 0, 0]], 5, WHITE, { capTop: true });
    for (const [y, c] of [[36.2, SKY], [36.9, WHITE], [37.6, SKY]]) for (const q of [0, 1]) {
      const p = [[cx, y, cz + 2.6], [cx - 3.4, y - 0.25, cz + 2.9], [cx - 3.4, y + 0.45, cz + 2.9], [cx, y + 0.7, cz + 2.6]];
      quad4(out, 'trim', ...(q ? p : p.slice().reverse()), c);
    }
  }
}

/** The middle of the side streets: three windows over a splayed porch with a balcony. */
function porch(out, F, u, detail) {
  wall(out, F, u - HALF, u + HALF, detail);
  ledges(out, F, u - HALF, u + HALF, detail);
  parapet(out, F, u - HALF, u + HALF, detail);
  for (const s of [-1, 1]) {
    post(out, F, u + s * HALF, 1.7, detail);
    urn(out, F, u + s * HALF, 1.15, detail);
    post(out, F, u + s * 4, 2, detail);
    if (!detail) continue;
    lancet(out, F, u + s * 7.4, 0.8, 11.1, 14.4, 0.8, detail);
    if (detail > 1) {
      upper(out, F, u + s * 7.4, 4, null, 2);
      urn(out, F, u + s * 4, 1.5, detail, 22);
      dormer(out, F, u + s * 7.4, 0.95, 21.5, 20.45, detail);
    }
  }
  if (detail) lancet(out, F, u, 1.75, 11, 14.8, 1.75, detail, { frame: 0.5, bars: [2, 2] });
  dormer(out, F, u, 2.3, 23.2, 0, detail, { back: -4, rise: 1.4 });
  const plan = (g) => [[-7.4 - g, -0.2], [-7.4 - g, 1 + g * 0.4], [-4.1 - g * 0.4, 3.9 + g], [4.1 + g * 0.4, 3.9 + g], [7.4 + g, 1 + g * 0.4], [7.4 + g, -0.2]].map(([a, d]) => { const p = F.P(u + a, 0, d); return [p[0], p[2]]; });
  const block = (y, Y, g, c, under = true) => extrude(out, 'wall', outwardRing(plan(g)), y, Y, c, { bottom: under });
  block(-1.2, 1.3, 0.2, BASE, false);
  block(1.3, 6, 0, RED, false);
  block(6, 9.05, 0.05, CREAM);
  block(9.05, 9.5, 0.5, CREAM);
  if (!detail) return;
  const p = plan(0);
  for (let i = 1; i < 4; i++) {
    let G = wallFace(p[i], p[i + 1]);
    if (G.normal[0] * F.normal[0] + G.normal[1] * F.normal[1] < 0) G = wallFace(p[i + 1], p[i]);
    const m = G.length / 2;
    if (i === 2) lancet(out, G, m, 1.75, 0.3, 4.6, 1.6, detail, { frame: 0.45, glass: DARK, bars: [0, 0], sill: false });
    else flat(out, 'glass', G, m - 0.95, m + 0.95, 1.35, 5.3, 0.06, DARK);
    if (detail < 2) continue;
    const run = i === 2 ? [[0.1, m - 2.35], [m + 2.35, G.length - 0.1]] : [[0.1, m - 1.05], [m + 1.05, G.length - 0.1]];
    for (const [a, b] of run) for (const y of [2.2, 3.25, 4.3, 5.35]) detail === 3 ? fbox(out, 'wall', G, a, b, y, y + 0.32, 0, 0.12, CREAM, { bottom: true }) : flat(out, 'wall', G, a, b, y, y + 0.32, 0.1, CREAM);
    if (i !== 2) shield(out, G, m, 7.6, 0.62, 0.12, detail);
    if (detail === 3) {
      fbox(out, 'wall', G, 0, G.length, 6, 6.25, 0, 0.25, CREAM, { bottom: true });
      const n = Math.round(G.length / 0.95);
      for (let j = 0; j < n; j++) pane(out, 'trim', G, segment((G.length * (j + 0.5)) / n, 0.3, 8.45, 8.62, 0.3, 4), 0.11, TAN);
      for (const v of [0.45, G.length - 0.45]) flat(out, 'trim', G, v - 0.28, v + 0.28, 6.8, 8, 0.11, MOSS);
    }
    balustrade(out, G, 0, G.length, 9.48, 10.75, 0.25, detail, { color: CREAM, slot: 'wall', pier: 4, thick: 0.36 });
  }
  if (detail > 1) for (const s of [-1, 1]) {
    const [x, , z] = F.P(u + s * 4.1, 0, 3.8);
    abox(out, 'wall', [x - 0.55, 9.48, z - 0.55], [x + 0.55, 11.1, z + 0.55], CREAM);
    lathe(out, 'wall', [x, z], [[11.1, 0.3, 0.3], [11.4, 0.45, 0.45], [11.8, 0.3, 0.3], [12.3, 0, 0]], detail === 3 ? 7 : 4, CREAM, { capTop: false });
  }
}

/** The faces where one part of a front stands out from the next. */
function returns(out, F, u, d0, d1, dir, detail) {
  const bands = detail ? [[-1.2, 1.3, BASE], [1.3, 8.35, GREEN], [8.35, 10.9, CREAM], [10.9, 16.6, GREEN], [16.6, TOP, CREAM]] : [[-1.2, 6, RED], [6, TOP, CREAM]];
  for (const [y, Y, c] of bands) dir > 0 ? quad4(out, 'wall', F.P(u, y, d1), F.P(u, y, d0), F.P(u, Y, d0), F.P(u, Y, d1), c) : quad4(out, 'wall', F.P(u, y, d0), F.P(u, y, d1), F.P(u, Y, d1), F.P(u, Y, d0), c);
}

function front(out, { F, L, main, door }, detail) {
  const m = L / 2,
    back = shift(F, -WING),
    out1 = main ? 1.3 : -WING,
    fore = main ? shift(F, out1) : back;
  cornerFace(out, F, 0, 1, detail, door);
  cornerFace(out, F, L, -1, detail, door);
  returns(out, F, CORNER, -WING, 0, 1, detail);
  returns(out, F, L - CORNER, -WING, 0, -1, detail);
  wing(out, back, CORNER, m - HALF, detail);
  wing(out, back, m + HALF, L - CORNER, detail);
  if (!main) return porch(out, back, m, detail);
  returns(out, F, m - HALF, -WING, out1, -1, detail);
  returns(out, F, m + HALF, -WING, out1, 1, detail);
  centre(out, fore, m, detail, door);
}

/** The mansard round the block, the metal roof inside it and the light well. */
function roofs(out, detail) {
  const R = (i, y) => [[-X + i, y, Z - i], [X - i, y, Z - i], [X - i, y, -Z + i], [-X + i, y, -Z + i]];
  const ring = (a, b, slot, color) => {
    for (let i = 0; i < 4; i++) quad4(out, slot, a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], color);
  };
  ring(R(-0.05, TOP - 0.03), R(1.9, TOP - 0.03), 'wall', TAN);
  // the underside, closing the walls below the ground
  const G = R(-1.4, -1.2);
  quad4(out, 'wall', G[3], G[2], G[1], G[0], BASE);
  ring(R(1.9, TOP - 0.03), R(4.4, 24.1), 'slate', SLATE);
  if (detail > 1) {
    const f = R(4.4, 24.1);
    f.forEach((p, i) => {
      const q = f[(i + 1) % 4],
        F = wallFace([p[0], p[2]], [q[0], q[2]]);
      fbox(out, 'trim', F, 0, F.length, 23.95, 24.2, -0.15, 0.15, IRON, { bottom: true });
      cresting(out, F, 5, F.length - 5, 24.2, 0.85, 1.1, detail);
    });
  }
  const well = [[1.55 - 8.2, 2 + 7.7], [1.55 + 8.2, 2 + 7.7], [1.55 + 8.2, 2 - 7.7], [1.55 - 8.2, 2 - 7.7]];
  const ridge = R(24, 26.4);
  ring(R(4.4, 24.1), ridge, 'zinc', ZINC);
  ring(ridge, well.map(([x, z]) => [x, 24.6, z]), 'zinc', ZINC);
  // The well: its four walls, seen from above, and its floor.
  well.forEach((p, i) => {
    const q = well[(i + 1) % 4],
      F = wallFace(q, p);
    flat(out, 'wall', F, 0, F.length, 1, 24.6, 0, TAN);
    if (detail > 1) for (const y of [4, 9.5, 15]) for (let j = 0; j < 4; j++) flat(out, 'glass', F, F.length * (j + 0.3) / 4, F.length * (j + 0.7) / 4, y, y + 3, 0.06, GLASS);
  });
  quad4(out, 'wall', ...well.map(([x, z]) => [x, 1, z]), GREY);
  if (detail < 3) return;
  // Standing seams.
  const o = R(4.4, 24.1);
  for (let i = 0; i < 4; i++) for (let j = 2; j < 15; j++) {
    const t = j / 16,
      mix = (a, b) => a.map((v, k) => v + (b[k] - v) * t),
      a = mix(o[i], o[(i + 1) % 4]),
      b = mix(ridge[i], ridge[(i + 1) % 4]),
      F = SIDES[i].F,
      [ax, az] = F.along;
    quad4(out, 'zinc', [a[0] - ax * 0.12, a[1] + 0.07, a[2] - az * 0.12], [a[0] + ax * 0.12, a[1] + 0.07, a[2] + az * 0.12], [b[0] + ax * 0.12, b[1] + 0.07, b[2] + az * 0.12], [b[0] - ax * 0.12, b[1] + 0.07, b[2] - az * 0.12], rgb('9aa1a6'));
  }
}

/** Steps between red pedestals with lamps. */
function steps(out, F, u, half, d0, d1, detail) {
  flight(out, 'wall', F, u - half, u + half, -1.2, 1.35, d0, d1, detail === 3 ? 8 : 3, STEP, -1.2);
  for (const s of [-1, 1]) {
    const c = u + s * (half + 0.6);
    fbox(out, 'wall', F, c - 0.6, c + 0.6, -1.2, 1.6, d0, d1 - 1.6, BASE);
    fbox(out, 'wall', F, c - 0.6, c + 0.6, -1.2, 0.95, d1 - 1.6, d1 + 0.2, BASE);
    const [x, , z] = F.P(c, 0, d1 - 2.4);
    if (detail < 3) continue;
    lathe(out, 'trim', [x, z], [[1.6, 0.35, 0.35], [2.1, 0.2, 0.2], [2.3, 0.14, 0.14], [4.6, 0.1, 0.1], [4.8, 0.2, 0.2], [5, 0.06, 0.06]], 8, BROWN);
    for (const [a, y] of [[-0.55, 4.9], [0.55, 4.9], [0, 5.45]]) {
      const q = F.P(c + a, y, d1 - 2.4);
      ball(out, 'trim', q, [0.27, 0.27, 0.27], 8, 5, WHITE);
      if (a) fbox(out, 'trim', F, Math.min(c, c + a), Math.max(c, c + a), y - 0.32, y - 0.24, d1 - 2.44, d1 - 2.36, BROWN, { bottom: true });
    }
  }
}

/** The garden strip behind its railing on pillars. */
function garden(out, detail) {
  const [gx, gz] = [X + 5.6, Z + 6.6],
    sz = Z + 5.3;
  const ring = [[-gx, gz], [gx, gz], [gx, -sz], [-gx, -sz]];
  if (detail) {
    abox(out, 'wall', [-gx, -1.2, Z - 2], [gx, 0.32, gz], TURF, { bottom: false });
    abox(out, 'wall', [-gx, -1.2, -sz], [gx, 0.32, -Z + 2], TURF, { bottom: false });
    for (const s of [-1, 1]) abox(out, 'wall', [s > 0 ? X - 2 : -gx, -1.2, -Z + 2], [s > 0 ? gx : -X + 2, 0.32, Z - 2], TURF, { bottom: false });
  } else return;
  ring.forEach((p, i) => {
    const F = wallFace(p, ring[(i + 1) % 4]),
      L = F.length,
      gates = i % 2 ? [[L / 2 + (i === 1 ? 0.65 : -0.65), 4.2]] : i === 0 ? [[5.6 + 5.6, 2.2], [L / 2, 5], [L - 11.2, 2.2]] : [[L / 2, 3]];
    let at = 0;
    const runs = [];
    for (const [c, h] of gates) {
      runs.push([at, c - h]);
      at = c + h;
      if (detail > 1) fbox(out, 'wall', F, c - h, c + h, -1.2, 0.38, -(i % 2 ? 3 : i ? 5 : 2.2), 0.02, STEP);
    }
    runs.push([at, L]);
    for (const [a, b] of runs) {
      fbox(out, 'wall', F, a, b, -1.2, 0.75, -0.4, 0.05, CREAM);
      if (detail < 2) {
        fbox(out, 'trim', F, a, b, 0.75, 1.85, -0.2, -0.15, RAIL);
        continue;
      }
      for (const y of [0.95, 1.65]) fbox(out, 'trim', F, a, b, y, y + 0.07, -0.21, -0.14, RAIL, { bottom: detail > 2 });
      const n = Math.max(1, Math.round((b - a) / (detail === 3 ? 4.8 : 9)));
      for (let j = 0; j <= n; j++) {
        const u = a + 0.3 + ((b - a - 0.6) * j) / n,
          end = j === 0 || j === n;
        fbox(out, 'wall', F, u - 0.3, u + 0.3, 0.2, end ? 2.3 : 2, -0.48, 0.12, CREAM);
        if (detail === 3) {
          fbox(out, 'wall', F, u - 0.4, u + 0.4, end ? 2.3 : 2, end ? 2.5 : 2.2, -0.58, 0.22, CREAM, { bottom: true });
          const [x, , z] = F.P(u, 0, -0.18);
          if (end) lathe(out, 'wall', [x, z], [[2.5, 0.22, 0.22], [2.75, 0.32, 0.32], [3.1, 0.14, 0.14], [3.5, 0, 0]], 6, CREAM, { capTop: false });
          if (j < n) {
            const w = (b - a - 0.6) / n - 0.6,
              k = Math.round(w / 0.95);
            for (let q = 1; q < k; q++) {
              const c = u + 0.3 + (w * q) / k;
              flat(out, 'trim', F, c - 0.03, c + 0.03, 0.75, 1.95, -0.15, RAIL);
              quad4(out, 'trim', F.P(c + 0.03, 0.75, -0.2), F.P(c - 0.03, 0.75, -0.2), F.P(c - 0.03, 1.95, -0.2), F.P(c + 0.03, 1.95, -0.2), RAIL);
            }
          }
        }
      }
    }
  });
}

function build(out, detail) {
  for (const s of SIDES) front(out, s, detail);
  for (let k = 0; k < 4; k++) corner(out, k, detail);
  roofs(out, detail);
  garden(out, detail);
  if (detail < 2) return;
  const F = SIDES[0].F;
  steps(out, F, X, 1.7, 1.9, 5.4, detail);
  for (const u of [5.6, 2 * X - 5.6]) steps(out, F, u, 1.4, 0.35, 4, detail);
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

