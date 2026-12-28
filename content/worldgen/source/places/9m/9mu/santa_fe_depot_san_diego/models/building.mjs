/**
 * Santa Fe Depot, San Diego (Bakewell and Brown, 1915): the Mission Revival station of the Santa Fe Railway,
 * with a great round-arched porch between two belfries under domes of blue and gold tiles, a long waiting hall
 * with a clerestory, an arcade along the tracks and the former baggage building to the north.
 *
 * Frame: +Z is south, toward Broadway, +X east, toward Kettner Boulevard; the origin lies in the middle of the
 * long roof. Y = 0 is the paving, 5.7 m above sea level. Plan and heights from USGS lidar (2014) and
 * OpenStreetMap. The museum's modern box at the north end is a building of its own and stays the map's.
 */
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
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
  glazed: { slot: 'trim', graph: 'metal_painted', roughness: 0.4 },
};
const OVER = ['glass'];

const WALL = rgb('e9dfca'),
  LOW = rgb('dcd0b8'),
  PALE = rgb('f0e8d6'),
  SHADOW = rgb('b9ad97'),
  TILE = rgb('96624a'),
  RIDGE = rgb('a87257'),
  WOOD = rgb('4a3a30'),
  GLASS = rgb('39424a'),
  SASH = rgb('5d6a62'),
  DARK = rgb('2c2a28'),
  FLOOR = rgb('8d6a5a'),
  FLAT = rgb('cfccc4');
const GOLD = rgb('b59652'),
  INK = rgb('5f5c5c'),
  STONE = rgb('9c7c4c'),
  NAVY = rgb('20246f'),
  LETTER = rgb('ece9e2');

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

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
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

/** A balustrade: a solid band from afar; plinth, rail, piers and balusters from nearby. */
function balustrade(out, F, a, b, y, Y, d, detail, { pier = 5, color = PALE, slot = 'trim', step = 0.62, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, a, b, y, y + h * 0.2, d - thick, d, color);
  fbox(out, slot, F, a, b, Y - h * 0.18, Y, d - thick, d + 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pier));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 1.5));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.3);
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

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

/** A tiled slope from its eave to its ridge, with the row of ridge tiles and the wooden eave seen from nearby. */
function slope(out, F, u0, u1, [d0, y0], [d1, y1], detail) {
  quad4(out, 'tile', F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y1, d1), F.P(u0, y1, d1), TILE);
  if (detail < 1) return;
  quad4(out, 'trim', F.P(u1, y0 - 0.22, d0), F.P(u0, y0 - 0.22, d0), F.P(u0, y1 - 0.22, d1), F.P(u1, y1 - 0.22, d1), WOOD);
  quad4(out, 'trim', F.P(u0, y0 - 0.22, d0), F.P(u1, y0 - 0.22, d0), F.P(u1, y0, d0), F.P(u0, y0, d0), WOOD);
  for (const [u, s] of [[u0, -1], [u1, 1]]) {
    const p = [F.P(u, y0 - 0.22, d0), F.P(u, y0, d0), F.P(u, y1, d1), F.P(u, y1 - 0.22, d1)];
    fan(out, 'trim', s < 0 ? p.reverse() : p, WOOD);
  }
  if (detail < 3) return;
  // The ends of the rafters under the eave.
  const n = Math.round((u1 - u0) / 1.35),
    k = (y1 - y0) / (d1 - d0);
  for (let i = 0; i <= n; i++) {
    const u = u0 + 0.12 + ((u1 - u0 - 0.24) * i) / n;
    const at = (d, dy) => y0 + (d - d0) * k - 0.22 + dy;
    const [a, b] = [d0 - 0.08, d0 - 0.75];
    for (const s of [-0.07, 0.07]) {
      const p = [F.P(u + s, at(a, -0.16), a), F.P(u + s, at(a, 0), a), F.P(u + s, at(b, 0), b), F.P(u + s, at(b, -0.16), b)];
      fan(out, 'trim', s < 0 ? p.reverse() : p, WOOD);
    }
    quad4(out, 'trim', F.P(u - 0.07, at(b, -0.16), b), F.P(u + 0.07, at(b, -0.16), b), F.P(u + 0.07, at(a, -0.16), a), F.P(u - 0.07, at(a, -0.16), a), WOOD);
  }
}
/** The covering tiles along a ridge. */
function ridge(out, a, b, y, detail) {
  if (detail < 2) return;
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  fbox(out, 'tile', F, 0, l, y - 0.12, y + 0.14, -0.17, 0.17, RIDGE);
}
/** A gabled roof along Z between x0 and x1, with the walls' gable ends, over a block from z0 to z1. */
function longRoof(out, [x0, x1, z0, z1], eave, top, ridgeX, detail, { over = 0.7, ends = [0.5, 0.5], gables = true } = {}) {
  const drop = (o, w) => (o * (top - eave)) / w;
  slope(out, west(ridgeX), z0 - ends[0], z1 + ends[1], [ridgeX - x0 + over, eave - drop(over, ridgeX - x0)], [0, top], detail);
  slope(out, east(ridgeX), -z1 - ends[1], -z0 + ends[0], [x1 - ridgeX + over, eave - drop(over, x1 - ridgeX)], [0, top], detail);
  ridge(out, [ridgeX, z0 - ends[0]], [ridgeX, z1 + ends[1]], top, detail);
  if (!gables) return;
  const s = detail < 1 ? 0 : 0.2;
  tri(out, 'wall', [x0, eave - s, z1], [x1, eave - s, z1], [ridgeX, top - s, z1], WALL);
  tri(out, 'wall', [x1, eave - s, z0], [x0, eave - s, z0], [ridgeX, top - s, z0], WALL);
}
/** Small round-headed windows in pairs. */
function pairs(out, F, us, low, detail, { half = 0.45, top = 1.75, gap = 0.72 } = {}) {
  for (const u of us) for (const s of [-1, 1]) light(out, F, { u: u + s * gap, low, half, top: low + top, round: true, frame: 0, bars: [1, 1], sill: false }, detail);
}
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

/** The arcade along the tracks between z0 and z1: arches on square piers, a paved walk and the wall behind it. */
function walk(out, z0, z1, n, detail, { last = [false, false] } = {}) {
  const F = west(-18.6),
    bay = (z1 - z0) / n,
    spring = 2.95,
    half = bay / 2 - 0.5;
  if (detail < 1) {
    flat(out, 'wall', F, z0, z1, -1.2, 5.6, 0, WALL);
    slope(out, west(-13), z0, z1, [6.3, 5.3], [0, 7.9], 0);
    slope(out, east(-13), -z1, -z0, [3.2, 7], [0, 7.9], 0);
    return;
  }
  const arches = spread(z0, z1, n).map((u) => ({ u, half, spring }));
  arcade(out, 'wall', F, z0, z1, -0.3, 5.42, arches, 0, 0.75, [1, 2, 3, 7][detail], WALL, PALE);
  // The inner face of the arcade, seen from the walk and through the arches.
  const B = east(-17.85);
  if (detail > 1) {
    arcade(out, 'wall', B, -z1, -z0, 0.05, 5.4, arches.map((a) => ({ ...a, u: -a.u })).reverse(), 0, 0.01, [1, 2, 3, 7][detail], SHADOW);
    for (let i = 0; i <= n; i++) {
      const u = z0 + bay * i,
        [a, b] = [Math.max(u - 0.62, z0), Math.min(u + 0.62, z1)];
      if (detail === 3) fbox(out, 'trim', F, a, b, spring - 0.12, spring + 0.14, -0.87, 0.12, PALE, { bottom: true });
      fbox(out, 'wall', F, a, b, -0.3, 0.95, -0.02, 0.1, LOW);
    }
  }
  quad4(out, 'tile', [-19, 0.05, z1], [-12.4, 0.05, z1], [-12.4, 0.05, z0], [-19, 0.05, z0], FLOOR);
  fbox(out, 'wall', F, z0, z1, -1.2, 0.05, -6, 0.4, LOW);
  const H = west(-12.6);
  flat(out, 'wall', H, z0, z1, 0.05, 7.6, 0, SHADOW);
  quad4(out, 'trim', [-17.9, 5.4, z0], [-12.6, 5.4, z0], [-12.6, 5.4, z1], [-17.9, 5.4, z1], WOOD);
  if (detail > 1) spread(z0, z1, n).forEach((u, i) => light(out, H, { u, low: i % 3 === 1 ? 0.1 : 1, half: 1.35, top: 4.3, round: true, frame: 0.18, bars: [3, 2], sill: i % 3 !== 1, d: 0.05 }, detail));
  slope(out, west(-13), z0, z1, [6.3, 5.3], [0, 7.9], detail);
  slope(out, east(-13), -z1, -z0, [3.2, 7], [0, 7.9], detail);
  ridge(out, [-13, z0], [-13, z1], 7.9, detail);
  for (const [z, s, open] of [[z0, -1, last[0]], [z1, 1, last[1]]]) {
    if (!open) continue;
    // The arcade's free end: an arch across the walk under its half gable.
    const E = s < 0 ? north(z) : south(z),
      m = s * -15.3;
    const [a, b] = s < 0 ? [10, 18.6] : [-18.6, -10];
    arcade(out, 'wall', E, a, b, -0.3, 5.3, [{ u: m, half: 1.95, spring }], 0, 0.6, [1, 2, 3, 7][detail], WALL, PALE);
    fan(out, 'wall', [E.P(a, 5.3, 0), E.P(b, 5.3, 0), ...(s < 0 ? [E.P(13, 7.7, 0), E.P(10, 6.8, 0)] : [E.P(-10, 6.8, 0), E.P(-13, 7.7, 0)])], WALL);
  }
}

/** A gabled porch on a wall: a deep arch under a little tiled roof. */
function porch(out, F, u, { half, spring, eave, top, w, out: d = 0.35 }, detail) {
  const o = arch({ u, half, low: 0, spring, round: true }, [2, 3, 5, 10][detail]);
  if (detail < 1) return;
  pane(out, 'glass', F, o, 0.05, DARK);
  if (detail < 2) return;
  // The porch stands a little before the wall, so the arch is cut into its thickness.
  arcade(out, 'wall', F, u - w, u + w, -0.2, eave, [{ u, half, spring }], d, d - 0.04, [2, 3, 5, 10][detail], WALL, PALE);
  tri(out, 'wall', F.P(u - w, eave, d), F.P(u + w, eave, d), F.P(u, top - 0.3, d), WALL);
  for (const s of [-1, 1]) quad4(out, 'wall', ...(s > 0 ? [F.P(u + w, -0.2, d), F.P(u + w, -0.2, 0), F.P(u + w, eave, 0), F.P(u + w, eave, d)] : [F.P(u - w, -0.2, 0), F.P(u - w, -0.2, d), F.P(u - w, eave, d), F.P(u - w, eave, 0)]), WALL);
  for (const s of [-1, 1]) {
    const e = [u + s * (w + 0.5), eave - (0.5 * (top - eave)) / w];
    rake(out, 'tile', F, e, [u, top], 0.2, 0, d + 0.75, TILE);
    rake(out, 'trim', F, [e[0], e[1] - 0.2], [u, top - 0.2], 0.18, 0, d + 0.62, WOOD);
  }
}

/** A block across the north or south half with its ridge along Z and an arched porch to the street. */
function pavilion(out, [x0, x1], ridgeX, eave, top, detail) {
  const [z0, z1] = [-10, 1];
  abox(out, 'wall', [x0, -1.2, z0], [x1, eave, z1], WALL, { bottom: false });
  longRoof(out, [x0, x1, z0, z1], eave, top, ridgeX, detail, { over: 0.55, ends: [0.3, 0.3] });
  const F = x0 < 0 ? west(x0) : east(x1),
    u = x0 < 0 ? -4.5 : 4.5;
  porch(out, F, u, { half: 2.1, spring: 3.6, eave: 6.4, top: 8.3, w: 3.3 }, detail);
  if (detail < 1) return;
  for (const [G, s] of [[south(z1), 1], [north(z0), -1]]) for (const x of [(x0 + x1) / 2]) light(out, G, { u: s * x, low: eave - 1.9, half: 0.5, top: eave - 0.2, round: true, frame: 0.16, bars: [1, 1] }, detail);
}

/** An irregular octagon: half width a across the arched sides, their half length b. */
const octagon = (x, z, a, b) => [[-b, a], [b, a], [a, b], [a, -b], [b, -a], [-b, -a], [-a, -b], [-a, b]].map(([u, v]) => [x + u, z + v]);
/** A prism or a step between two octagons. */
function stage(out, x, z, [a0, b0], y0, [a1, b1], y1, color, { slot = 'wall', top = true, skip = false } = {}) {
  const [p, q] = [octagon(x, z, a0, b0), octagon(x, z, a1, b1)];
  for (let i = 0; i < 8; i++) {
    if (skip && i % 2 === 0) continue;
    const j = (i + 1) % 8;
    quad4(out, slot, [p[i][0], y0, p[i][1]], [p[j][0], y0, p[j][1]], [q[j][0], y1, q[j][1]], [q[i][0], y1, q[i][1]], color);
  }
  if (top) fan(out, slot, q.map(([u, v]) => [u, y1, v]), color);
}
/** A ledge all round, d out from the octagon. */
const ledge = (out, x, z, [a, b], y, Y, d, color = PALE) => {
  stage(out, x, z, [a + d, b + d * 0.41], y, [a + d, b + d * 0.41], Y, color, { slot: 'trim' });
  fan(out, 'trim', octagon(x, z, a + d, b + d * 0.41).reverse().map(([u, v]) => [u, y, v]), color);
};

/** A dome in tiles laid as zigzags of blue and gold. */
function dome(out, x, z, r, y, h, detail) {
  const n = [6, 8, 16, 32][detail],
    m = [2, 3, 5, 10][detail];
  const p = (i, j) => {
    const t = (Math.PI / 2) * (j / m) * 0.86,
      a = (2 * Math.PI * i) / n;
    return [x + r * Math.cos(t) * Math.cos(a), y + (h * Math.sin(t)) / Math.sin((Math.PI / 2) * 0.86), z + r * Math.cos(t) * Math.sin(a)];
  };
  const mix = GOLD.map((v, i) => Math.round(v * 0.72 + INK[i] * 0.28));
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
      if (detail < 3) {
        fan(out, 'glazed', [d, c, b, a], detail === 2 ? (j % 2 ? GOLD : mix) : mix);
        continue;
      }
      const flip = i % 2;
      const [lo, hi] = [j % 2 ? INK : GOLD, j % 2 ? GOLD : INK];
      if (flip) {
        fan(out, 'glazed', [c, b, a], lo);
        fan(out, 'glazed', [d, c, a], hi);
      } else {
        fan(out, 'glazed', [d, b, a], lo);
        fan(out, 'glazed', [d, c, b], hi);
      }
    }
}

const TOWER = { a: 3.75, b: 1.95 };
function belfry(out, s, detail) {
  const x = s * 13.9,
    z = 69.2;
  // The square foot, its splayed shoulders and the porch on its outer side.
  const h = 4.65;
  abox(out, 'wall', [x - h, -1.2, z - h], [x + h, detail ? 8.6 : 12.7, z + h], WALL, { bottom: false });
  if (detail > 0) {
    hip(out, 'wall', [x - h, z - h, x + h, z + h], 8.6, [x - h + 0.45, z - h + 0.45, x + h - 0.45, z + h - 0.45], 9.4, PALE);
    const k = h - 0.45;
    abox(out, 'wall', [x - k, 9.3, z - k], [x + k, 12.6, z + k], WALL, { bottom: false });
  }
  const O = s < 0 ? west(x - h) : east(x + h);
  const u = s < 0 ? z : -z;
  porch(out, O, u, { half: 2.3, spring: 3.7, eave: 6.6, top: 8.7, w: 3.7 }, detail);
  if (detail > 0) {
    const S = south(z + h);
    pane(out, 'glass', S, arch({ u: x, half: 1.6, low: 0, spring: 3, round: true }, [2, 3, 5, 10][detail]), 0.06, DARK);
    if (detail > 1) band(out, 'trim', S, arch({ u: x, half: 1.6, low: 0, spring: 3, round: true }, detail === 3 ? 10 : 5), arch({ u: x, half: 1.82, low: 0, spring: 3, round: true }, detail === 3 ? 10 : 5), 0.12, PALE);
  }
  const { a, b } = TOWER,
    base = 12.6;
  if (detail < 1) {
    stage(out, x, z, [a, b], base, [a, b], 17.8, WALL, { slot: 'wall' });
    stage(out, x, z, [2.9, 1.4], 17.8, [2.9, 1.4], 19.8, WALL);
    dome(out, x, z, 2.7, 19.8, 2.5, 0);
    lathe(out, 'glazed', [x, z], [[22.2, 1, 1], [24.4, 1, 1], [26.4, 0, 0]], 4, STONE);
    return;
  }
  // The bell stage: an arch on each main side with the sky behind it, plain walls on the corners.
  stage(out, x, z, [a, b], base, [a, b], 17.4, WALL, { top: false, skip: true });
  stage(out, x, z, [a - 0.5, b - 0.2], base, [a - 0.5, b - 0.2], 17.2, SHADOW, { top: false, skip: true });
  const steps = [1, 3, 5, 10][detail];
  const sides = [facade([x, z + a], [1, 0]), facade([x + a, z], [0, -1]), facade([x, z - a], [-1, 0]), facade([x - a, z], [0, 1])];
  for (const F of sides) {
    arcade(out, 'wall', F, -b, b, base, 17.4, [{ u: 0, half: 1.12, spring: 15.35 }], 0, 0.55, steps, WALL, PALE);
    if (detail < 2) continue;
    band(out, 'trim', F, arch({ u: 0, half: 1.12, low: base + 1, spring: 15.35, round: true }, steps), arch({ u: 0, half: 1.32, low: base + 1, spring: 15.35, round: true }, steps), 0.1, PALE);
    balustrade(out, F, -1.12, 1.12, base + 0.05, base + 0.95, -0.05, detail, { pier: 9, step: 0.36, thick: 0.25 });
    for (const q of [-1, 1]) fbox(out, 'trim', F, q * 1.62 - 0.24, q * 1.62 + 0.24, base, 16.9, -0.02, 0.16, PALE);
  }
  fan(out, 'wall', octagon(x, z, a - 0.02, b - 0.02).reverse().map(([p, q]) => [p, 17.3, q]), SHADOW);
  fan(out, 'wall', octagon(x, z, a, b).map(([p, q]) => [p, base + 0.02, q]), PALE);
  ledge(out, x, z, [a, b], 16.85, 17.15, 0.18);
  ledge(out, x, z, [a, b], 17.4, 17.85, 0.42);
  // The drum, its cornice and the dome.
  stage(out, x, z, [2.95, 1.45], 17.8, [2.95, 1.45], 19.6, WALL);
  ledge(out, x, z, [2.95, 1.45], 19.4, 19.8, 0.22);
  dome(out, x, z, 2.72, 19.75, 2.35, detail);
  lathe(out, 'glazed', [x, z], [[21.95, 1.15, 1.15], [22.2, 1.15, 1.15]], [4, 8, 8, 16][detail], STONE);
  // The lantern: posts round a dark core, a cap in the same tiles and a ball.
  const n = detail > 1 ? 8 : 4;
  lathe(out, 'glazed', [x, z], [[22.2, 0.5, 0.5], [23.9, 0.5, 0.5]], detail > 1 ? 8 : 4, INK, { capTop: false });
  for (let i = 0; i < n && detail > 1; i++) {
    const t = (2 * Math.PI * (i + 0.5)) / n;
    lathe(out, 'glazed', [x + 0.88 * Math.cos(t), z + 0.88 * Math.sin(t)], [[22.2, 0.19, 0.19], [23.85, 0.17, 0.17]], detail === 3 ? 8 : 4, STONE, { capTop: false });
  }
  lathe(out, 'glazed', [x, z], [[23.8, 1.05, 1.05], [23.85, 1.22, 1.22], [24.1, 1.22, 1.22]], [4, 8, 8, 16][detail], STONE, { capBottom: true });
  dome(out, x, z, 1.02, 24.1, 1.35, detail < 2 ? 0 : detail - 1);
  ball(out, 'glazed', [x, 25.95, z], [0.36, 0.4, 0.36], detail > 1 ? 8 : 4, detail > 1 ? 6 : 4, GOLD);
  if (detail < 2) return;
  // Small obelisks: on the corners of the foot and over the piers of the bell stage.
  const spike = (px, pz, y, w, t) => {
    abox(out, 'trim', [px - w, y, pz - w], [px + w, y + t * 0.18, pz + w], PALE);
    hip(out, 'trim', [px - w * 0.72, pz - w * 0.72, px + w * 0.72, pz + w * 0.72], y + t * 0.18, [px - w * 0.42, pz - w * 0.42, px + w * 0.42, pz + w * 0.42], y + t * 0.88, PALE);
    hip(out, 'trim', [px - w * 0.42, pz - w * 0.42, px + w * 0.42, pz + w * 0.42], y + t * 0.88, [px, pz, px, pz], y + t, PALE);
  };
  for (const i of [-1, 1]) for (const j of [-1, 1]) {
    spike(x + i * 3.65, z + j * 3.65, base, 0.5, 2.5);
    for (const [p, q] of [[3.55, 1.8], [1.8, 3.55]]) lathe(out, 'trim', [x + i * p, z + j * q], [[17.85, 0.24, 0.24], [18.15, 0.24, 0.24], [18.2, 0.13, 0.13], [18.45, 0.2, 0.2], [18.95, 0, 0]], detail === 3 ? 8 : 4, PALE);
  }
}

/** The great porch: a round arch 17 m wide in a gabled wall, and the waiting hall's front deep inside it. */
function front(out, detail) {
  const F = south(74.4),
    half = 8.1,
    spring = 4.2,
    w = 9.25,
    depth = 8.6;
  const steps = [2, 5, 9, 18][detail];
  // The wall over and beside the arch, in strips up to the slopes of the gable.
  const slopeAt = (u) => 15.2 - 0.4 * Math.abs(u);
  const o = arch({ half, low: -1.2, spring, round: true }, steps);
  const quad = (a, b) => quad4(out, 'wall', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], slopeAt(b[0]), 0), F.P(a[0], slopeAt(a[0]), 0), WALL);
  flat(out, 'wall', F, -w, -half, -1.2, slopeAt(half), 0, WALL);
  flat(out, 'wall', F, half, w, -1.2, slopeAt(half), 0, WALL);
  for (let i = 1; i + 2 < o.length; i++) quad(o[i], o[i + 1]);
  // The arch is as deep as the wall, then the porch goes on between the towers under its open roof.
  reveal(out, 'wall', F, o, o, 0, -1.1, PALE);
  if (detail > 1) band(out, 'trim', F, arch({ half, low: 0, spring, round: true }, steps), arch({ half: half + 0.35, low: 0, spring, round: true }, steps), 0.07, PALE);
  const B = south(74.4 - depth);
  flat(out, 'wall', B, -9.25, 9.25, -0.2, 11.4, 0, SHADOW);
  tri(out, 'wall', B.P(-9.25, 11.4, 0), B.P(9.25, 11.4, 0), B.P(0, 15, 0), SHADOW);
  quad4(out, 'tile', B.P(-9.25, 0.05, depth), B.P(9.25, 0.05, depth), B.P(9.25, 0.05, 0), B.P(-9.25, 0.05, 0), FLOOR);
  // The inner faces of the towers and of the wall over the arch.
  for (const s of [-1, 1]) {
    const G = s < 0 ? east(-9.25) : west(9.25),
      [a, b] = s < 0 ? [-73.3, -65.8] : [65.8, 73.3];
    flat(out, 'wall', G, a, b, -0.2, 11.5, 0, SHADOW);
    if (detail > 1) pane(out, 'glass', G, arch({ u: s * 69.6, half: 1.8, low: 0.06, spring: 3.4, round: true }, detail === 3 ? 10 : 5), 0.05, DARK);
  }
  const I = north(73.3);
  for (let i = 1; i + 2 < o.length; i++) quad4(out, 'wall', I.P(-o[i + 1][0], o[i + 1][1], 0), I.P(-o[i][0], o[i][1], 0), I.P(-o[i][0], slopeAt(o[i][0]) - 0.3, 0), I.P(-o[i + 1][0], slopeAt(o[i + 1][0]) - 0.3, 0), SHADOW);
  if (detail < 1) return;
  // The hall's great window with the railway's cross, and five doors under it.
  const steps2 = [2, 3, 6, 12][detail];
  const arc = (k) => Array.from({ length: steps2 * 2 + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / (steps2 * 2));
    return [k * 6.1 * Math.cos(t), 5.7 + k * 4.7 * Math.sin(t)];
  });
  pane(out, 'glass', B, arc(1), 0.05, GLASS);
  if (detail > 1) {
    band(out, 'trim', B, arc(1), arc(1.06), 0.14, PALE);
    for (const u of [-3.6, -1.35, 1.35, 3.6]) flat(out, 'trim', B, u - 0.13, u + 0.13, 5.7, 5.7 + 4.7 * Math.sqrt(1 - (u / 6.1) ** 2), 0.1, SHADOW);
    ring(out, B, 0, 7.9, 0.82, 0.12, detail === 3 ? 20 : 10, 0.14, LETTER);
    flat(out, 'trim', B, -0.13, 0.13, 7.14, 8.66, 0.12, LETTER);
    flat(out, 'trim', B, -0.76, 0.76, 7.77, 8.03, 0.14, LETTER);
    course(out, B, -6.8, 6.8, 5.25, 5.6, 0.2, PALE);
  }
  for (const u of [-4.8, -2.4, 0, 2.4, 4.8]) light(out, B, { u, low: 0.06, half: 0.95, top: 3.5, round: true, frame: detail === 3 ? 0.16 : 0, bars: [1, 1], sill: false, glass: DARK }, detail);
}

/** The blue sign on the roof: its letters by strokes in a 1 by 1.4 box. */
const STROKES = {
  S: [[0.92, 1.16], [0.7, 1.36], [0.3, 1.36], [0.08, 1.14], [0.12, 0.9], [0.4, 0.74], [0.7, 0.62], [0.92, 0.44], [0.9, 0.2], [0.68, 0.03], [0.3, 0.03], [0.08, 0.24]],
  a: [[0.14, 0.72], [0.36, 0.86], [0.62, 0.82], [0.72, 0.62], [0.72, 0.03], null, [0.72, 0.44], [0.34, 0.5], [0.12, 0.32], [0.2, 0.08], [0.46, 0.04], [0.72, 0.22]],
  n: [[0.16, 0.86], [0.16, 0.0], null, [0.16, 0.66], [0.42, 0.86], [0.66, 0.78], [0.74, 0.58], [0.74, 0.0]],
  t: [[0.36, 1.18], [0.36, 0.2], [0.5, 0.05], [0.72, 0.1], null, [0.08, 0.84], [0.68, 0.84]],
  F: [[0.2, 1.38], [0.2, 0.0], null, [0.1, 1.34], [0.92, 1.34], [0.92, 1.12], null, [0.2, 0.74], [0.68, 0.74]],
  e: [[0.12, 0.5], [0.78, 0.5], [0.7, 0.76], [0.46, 0.88], [0.2, 0.76], [0.1, 0.46], [0.2, 0.14], [0.46, 0.03], [0.76, 0.16]],
};
/** One stroke of a letter with mitred bends. */
function stroke(out, F, pts, d, w) {
  const side = pts.map((p, i) => {
    const dir = (a, b) => [(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1])];
    const e = i ? dir(pts[i - 1], p) : dir(p, pts[1]),
      f = i + 1 < pts.length ? dir(p, pts[i + 1]) : e;
    const n = [-(e[1] + f[1]), e[0] + f[0]],
      k = w / Math.max(0.55, (n[0] * -e[1] + n[1] * e[0]) / Math.hypot(...n)) / Math.hypot(...n);
    return [n[0] * k, n[1] * k];
  });
  for (let i = 0; i + 1 < pts.length; i++) {
    const at = (j, s) => F.P(pts[j][0] + s * side[j][0], pts[j][1] + s * side[j][1], d);
    fan(out, 'trim', [at(i, -1), at(i + 1, -1), at(i + 1, 1), at(i, 1)], LETTER);
  }
}
function sign(out, detail) {
  const [z0, z1] = [17.4, 40.4],
    [y0, y1] = [16.25, 19.5];
  abox(out, 'glazed', [-0.25, y0, z0], [0.75, y1, z1], NAVY);
  if (detail < 1) return;
  const s = 1.72,
    word = 'Santa Fe';
  const wide = { S: 1.08, a: 0.94, n: 0.98, t: 0.82, ' ': 0.7, F: 1.05, e: 0.9 };
  const total = [...word].reduce((q, c) => q + wide[c], 0) * s * 1.42;
  for (const [F, m] of [[west(-0.25), 1], [east(0.75), -1]]) {
    let u = m * 28.9 - total / 2;
    if (detail === 1) {
      flat(out, 'trim', F, u + 0.6, u + total - 0.6, y0 + 0.95, y0 + 2, 0.12, LETTER);
      continue;
    }
    for (const c of word) {
      const pts = STROKES[c] ?? [];
      let run = [],
        d = 0.1;
      for (const p of [...pts, null]) {
        if (p) run.push([u + p[0] * s * 1.42, y0 + 0.45 + p[1] * s]);
        else {
          if (run.length > 1) stroke(out, F, run, d, 0.21);
          run = [];
          d += 0.04;
        }
      }
      u += wide[c] * s * 1.42;
    }
  }
  if (detail > 1) for (let z = z0 + 0.6; z < z1; z += 2.7) for (const x of [-0.7, 1.2]) abox(out, 'glazed', [x - 0.06, 14.6, z - 0.06], [x + 0.06, y0 + 0.6, z + 0.06], INK);
}

/** The two-storey wing along Kettner Boulevard. */
function wing(out, detail) {
  const [z0, z1] = [1, 64.6],
    F = east(18.5);
  abox(out, 'wall', [9.4, -1.2, z0], [18.5, 7.9, z1], WALL, { bottom: false });
  slope(out, east(13.8), -z1, -z0, [5.5, 7.6], [0, 9.7], detail);
  slope(out, west(13.8), z0, z1, [4.3, 8.4], [0, 9.7], detail);
  ridge(out, [13.8, z0], [13.8, z1], 9.7, detail);
  if (detail < 1) return;
  const n = 20;
  spread(-z1, -z0, n).forEach((u, i) => {
    light(out, F, { u, low: 5.1, half: 0.55, top: 6.9, frame: 0, bars: [0, 1], sill: detail === 3 }, detail);
    if (i % 5 === 2) light(out, F, { u, low: 0.1, half: 1.1, top: 3.5, round: true, frame: 0.18, bars: [1, 1], sill: false, glass: DARK }, detail);
    else light(out, F, { u, low: 1.2, half: 0.62, top: 3.3, frame: 0, bars: [1, 1], sill: detail === 3 }, detail);
  });
  course(out, F, -z1, -z0, 4.2, 4.42, 0.1, PALE);
}

/** The old baggage building north of the patio, now a museum. */
function baggage(out, detail) {
  const [z0, z1] = [-57.6, -6.4];
  abox(out, 'wall', [-9.7, -1.2, z0], [10.6, 8.1, z1], WALL, { bottom: false });
  longRoof(out, [-9.7, 10.4, z0, z1], 8.1, 12, 0.3, detail, { over: 0.55, ends: [0.2, 0.4] });
  abox(out, 'wall', [10.5, -1.2, z0], [18.1, 4.7, -10], WALL, { bottom: false });
  slope(out, east(11.3), 10, -z0, [7.5, 4.45], [0, 6.9], detail);
  for (const [z, G] of [[z0, north(z0)], [-10, south(-10)]]) {
    const s = z === z0 ? -1 : 1;
    const p = [G.P(s * 11.3, 4.7, 0), G.P(s * 18.1, 4.7, 0), G.P(s * 11.3, 6.75, 0)];
    fan(out, 'wall', s > 0 ? p : p.reverse(), WALL);
  }
  flat(out, 'wall', west(11.3), z0, -10, 4.7, 6.8, 0, WALL);
  if (detail < 1) return;
  pairs(out, west(-9.7), spread(z0 + 1, -11, 6), 6, detail, { top: 1.55 });
  const F = east(18.1);
  spread(10, -z0, 9).forEach((u) => light(out, F, { u, low: 0.1, half: 1.5, top: 3.7, round: true, frame: 0.18, bars: [2, 1], sill: false }, detail));
  const G = south(z1);
  dialWindow(out, G, 0.3, 9.4, 0.75, detail);
  for (const u of [-3.6, 0.3, 4.2]) light(out, G, { u, low: 0.1, half: 1.2, top: 4.2, round: true, frame: 0.18, bars: [1, 2], sill: false }, detail);
}
/** A round window. */
function dialWindow(out, F, u, y, r, detail) {
  const n = [6, 8, 12, 24][detail];
  fan(out, 'glass', Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 6.28318), y + r * Math.sin((i / n) * 6.28318), 0.05)), GLASS);
  if (detail > 1) ring(out, F, u, y, r + 0.12, 0.16, n, 0.24, PALE);
}

function hall(out, detail) {
  const [z0, z1] = [11.4, 65.8];
  flat(out, 'wall', west(-9.4), z0, z1, 5, 11.5, 0, WALL);
  flat(out, 'wall', east(9.4), -z1, -z0, 5, 11.5, 0, WALL);
  const N = north(z0);
  flat(out, 'wall', N, -9.4, 9.4, 5, 11.5, 0, WALL);
  // One roof from the patio to the front, over the hall and the porch.
  longRoof(out, [-9.4, 9.6, z0, 74.4], 11.6, 15.4, 0.1, detail, { over: 0.75, ends: [0.4, 0.6], gables: false });
  tri(out, 'wall', N.P(-9.4, 11.4, 0), N.P(9.4, 11.4, 0), N.P(-0.1, 15.2, 0), WALL);
  if (detail < 1) return;
  pairs(out, west(-9.4), spread(z0 + 1, z1 - 1, 7), 8.8, detail);
  pairs(out, east(9.4), spread(-z1 + 1, -z0 - 1, 7), 9.2, detail, { top: 1.5 });
  dialWindow(out, N, 0, 12.6, 0.9, detail);
}
/** The low flat roofs between the hall and the patio. */
function link(out, detail) {
  abox(out, 'wall', [-12.4, -1.2, -1.8], [9.5, 6.4, 11.5], WALL, { bottom: false });
  abox(out, 'wall', [-6.8, 6.3, 0.6], [2, 7.6, 11.5], FLAT, { bottom: false });
  if (detail < 1) return;
  const F = north(-1.8);
  for (const u of [-5.4, -2, 1.4, 4.8]) light(out, F, { u, low: 0.1, half: 1.15, top: 3.9, round: true, frame: 0.16, bars: [1, 2], sill: false }, detail);
}

function build(out, detail) {
  hall(out, detail);
  link(out, detail);
  front(out, detail);
  for (const s of [-1, 1]) belfry(out, s, detail);
  wing(out, detail);
  baggage(out, detail);
  walk(out, 1, 64.6, 13, detail);
  walk(out, -74.8, -10, 13, detail, { last: [true, false] });
  pavilion(out, [-18.9, -7.2], -12.9, 9.7, 12, detail);
  pavilion(out, [7, 18.8], 13.3, 10.7, 13, detail);
  sign(out, detail);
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

