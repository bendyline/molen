/**
 * Palace of the Governors, Palace Avenue, on the north side of the Santa Fe Plaza (begun in 1610, restored to its
 * present look in 1909-1913): one long, low adobe storey behind a portal of sixteen rough wooden posts, closed at both
 * ends by blunt adobe pavilions with an unglazed window each, vigas and wooden water spouts along the whole front.
 * Behind it lie a low metal gable roof and a courtyard between two side wings and a back range.
 *
 * Frame (footprint.json): the origin lies in the middle of the portal's front, on the ground; +X runs along the front
 * to the east-southeast (Washington Avenue) and +Z looks out of the portal to the Plaza. The plan follows the mapped
 * outlines and the orthophoto; posts, openings and heights were solved from photographs on it. y = 0 is the brick
 * floor of the portal. Four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const ADOBE = rgb('ba8e6c'),
  TAN = rgb('b98d66'),
  PLASTER = rgb('ddd5c9'),
  MEMBRANE = rgb('d9d5cb'),
  GRAVEL = rgb('b7a794'),
  STEEL = rgb('8d9398');
const LOG = rgb('5e4537'),
  BEAM = rgb('6e5545'),
  END = rgb('6a5040'),
  GREEN = rgb('35443d'),
  RED = rgb('6a3029'),
  BOARD = rgb('7a5a44'),
  DARK = rgb('2b2623'),
  GLASS = rgb('6c7572'),
  PAVE = rgb('94655a'),
  CURB = rgb('ab877d'),
  STONE = rgb('b9a592'),
  SILL = rgb('d3cfc5'),
  IRON = rgb('8a8c8c');
const FRAME = GREEN;
const OVER = ['trim', 'glass'];

const WALL = -2.6, // the building's front wall
  FACE = 1.4, // front of the parapet over the portal
  W = -31.8, // the portal runs from W to E between the pavilions
  E = 33,
  TOP = 5.15,
  BAY = 4.07;
const POSTS = Array.from({ length: 16 }, (_, i) => E - 0.25 - (15 - i) * BAY);
/** A flat patch on a wall, `d` proud of it. */
function flat(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}

/** A window: a pane from afar, a frame with a middle rail nearby, bars and a sill up close. */
function sash(out, F, u, y, w, h, detail, { frame = FRAME, glass = GLASS, slot = 'trim', nx = 2, ny = 1, edge = 0.14, sill = true, bar = 0.05 } = {}) {
  const a = u - w / 2,
    b = u + w / 2,
    Y = y + h;
  if (detail < 2) return flat(out, 'glass', F, a, b, y, Y, 0.12, glass);
  if (detail === 2) {
    flat(out, slot, F, a - edge, b + edge, y - edge, Y + edge, 0.06, frame);
    return flat(out, 'glass', F, a, b, y, Y, 0.12, glass);
  }
  flat(out, 'glass', F, a, b, y, Y, 0.05, glass);
  fbox(out, slot, F, a - edge, a, y, Y, 0, 0.13, frame);
  fbox(out, slot, F, b, b + edge, y, Y, 0, 0.13, frame);
  fbox(out, slot, F, a - edge, b + edge, Y, Y + edge, 0, 0.15, frame, { bottom: true });
  fbox(out, slot, F, a - edge - (sill ? 0.05 : 0), b + edge + (sill ? 0.05 : 0), y - edge, y, 0, sill ? 0.2 : 0.13, frame, { bottom: true });
  for (let i = 1; i < nx; i++) flat(out, slot, F, a + (w * i) / nx - bar / 2, a + (w * i) / nx + bar / 2, y, Y, 0.1, frame);
  for (let i = 1; i <= ny; i++) flat(out, slot, F, a, b, y + (h * i) / (ny + 1) - bar / 2, y + (h * i) / (ny + 1) + bar / 2, 0.11, frame);
}

/** The curve of an opening's head from left to right as [du, dy] above its springing line. */
function headOf(half, head, rise, n) {
  if (head === 'flat') return [[-half, 0], [half, 0]];
  if (head === 'pointed') return pointedArch(half, rise, Math.max(1, Math.round(n / 2)));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    pts.push([half * Math.cos(a), (rise ?? half) * Math.sin(a)]);
  }
  pts[0] = [-half, 0];
  pts[n] = [half, 0];
  return pts;
}

/** An arched opening: pane, surround, and bars; `h` is the whole height with its head. */
function arched(out, F, u, y, w, h, detail, { head = 'round', rise, frame = FRAME, glass = GLASS, slot = 'trim', edge = 0.2, proud = 0.16, bars = 2, fanBars = 0, pane = 'glass', sill = true } = {}) {
  const half = w / 2,
    r = rise ?? half,
    n = [3, 4, 8, 12][detail],
    s = y + h - r;
  const pts = headOf(half, head, r, n).map(([a, b]) => [u + a, s + b]);
  const ring = [[u - half, y], [u + half, y], ...pts.slice().reverse()].filter((p, i, all) => { const q = all[(i || all.length) - 1]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-6; });
  fan(out, pane, ring.map(([a, b]) => F.P(a, b, detail < 2 ? 0.12 : 0.05)), glass);
  if (detail < 2 || edge <= 0) return;
  const k = (half + edge) / half,
    q = (r + edge) / r;
  const wide = pts.map(([a, b]) => [u + (a - u) * k, s + (b - s) * q]);
  const inn = [[u - half, y], ...pts, [u + half, y]],
    outer = [[u - half - edge, y], ...wide, [u + half + edge, y]];
  for (let i = 0; i + 1 < inn.length; i++) {
    const [a, b, c, e] = [outer[i], inn[i], inn[i + 1], outer[i + 1]];
    if (Math.hypot(b[0] - c[0], b[1] - c[1]) < 1e-6) continue;
    quad4(out, slot, F.P(...a, proud), F.P(...b, proud), F.P(...c, proud), F.P(...e, proud), frame);
    if (detail === 3) {
      quad4(out, slot, F.P(...e, 0), F.P(...a, 0), F.P(...a, proud), F.P(...e, proud), frame);
      quad4(out, slot, F.P(...b, 0), F.P(...c, 0), F.P(...c, proud), F.P(...b, proud), frame);
    }
  }
  if (sill) fbox(out, slot, F, u - half - edge, u + half + edge, y - edge * 0.8, y, 0, proud + 0.05, frame, { bottom: true });
  const t = detail === 3 ? 0.05 : 0.08;
  for (let i = 1; i <= bars; i++) {
    const a = u - half + (w * i) / (bars + 1);
    flat(out, slot, F, a - t, a + t, y, s, 0.1, frame);
  }
  if (bars > 0 && head !== 'flat') flat(out, slot, F, u - half, u + half, s - t, s + t, 0.11, frame);
  if (detail === 3)
    for (let i = 1; i <= fanBars; i++) {
      const a = Math.PI - (i / (fanBars + 1)) * Math.PI,
        [c, e] = [Math.cos(a), Math.sin(a)],
        [p, m] = [e * 0.035, c * 0.035];
      const at = (z, side) => F.P(u + c * half * z + side * p, s + e * r * z - side * m, 0.1);
      quad4(out, slot, at(0.2, 1), at(0.97, 1), at(0.97, -1), at(0.2, -1), frame);
    }
}

/** A hipped roof over an eaves rectangle; an end in `gables` stays upright (its triangle in `endSlot`). */
function hip(out, slot, [x0, x1, z0, z1], y0, y1, color, { gables = [false, false], endSlot = slot, endColor = color, setback } = {}) {
  const alongX = x1 - x0 >= z1 - z0;
  const w = alongX ? z1 - z0 : x1 - x0,
    l = alongX ? x1 - x0 : z1 - z0,
    s = Math.min(setback ?? w / 2, l / 2 - 0.01);
  const at = (u, v, y) => (alongX ? [x0 + u, y, z0 + v] : [x0 + v, y, z0 + u]);
  const put = (sl, c, ...p) => {
    const q = alongX ? p.slice().reverse() : p;
    if (q.length === 3) tri(out, sl, ...q, c);
    else quad4(out, sl, ...q, c);
  };
  const a = gables[0] ? 0 : s,
    b = l - (gables[1] ? 0 : s);
  put(slot, color, at(0, w, y0), at(a, w / 2, y1), at(b, w / 2, y1), at(l, w, y0));
  put(slot, color, at(l, 0, y0), at(b, w / 2, y1), at(a, w / 2, y1), at(0, 0, y0));
  put(gables[0] ? endSlot : slot, gables[0] ? endColor : color, at(0, 0, y0), at(a, w / 2, y1), at(0, w, y0));
  put(gables[1] ? endSlot : slot, gables[1] ? endColor : color, at(l, w, y0), at(b, w / 2, y1), at(l, 0, y0));
}

/** A path moved `d` outward (to the right of its direction seen from above), with mitred corners. */
function moved(path, d, closed = false) {
  const n = path.length,
    normal = (a, b) => wallFace(a, b).normal;
  return path.map((p, i) => {
    const before = i > 0 || closed ? normal(path[(i + n - 1) % n], p) : null,
      after = i < n - 1 || closed ? normal(p, path[(i + 1) % n]) : null;
    const a = before ?? after,
      b = after ?? before,
      k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

const rect = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

/** A small gable leaning on a wall. */
function gablet(out, F, u, w, y0, y1, d0, d1, color = TRIM, slot = 'trim') {
  const a = [F.P(u - w / 2, y0, d1), F.P(u + w / 2, y0, d1), F.P(u, y1, d1)],
    b = [F.P(u - w / 2, y0, d0), F.P(u + w / 2, y0, d0), F.P(u, y1, d0)];
  tri(out, slot, ...a, color);
  quad4(out, slot, a[1], b[1], b[2], a[2], color);
  quad4(out, slot, b[0], a[0], a[2], b[2], color);
  quad4(out, slot, b[0], b[1], a[1], a[0], color);
}

/** A ring with rounded corners that can be drawn in or out: soft(...)(d) lies `d` outside it. */
const soft = (ring, r, n) => (d = 0) => rounded(d ? moved(outwardRing(ring), d, true) : ring, Math.max(0.04, r + d), n);

/** A ring with its corners cut or curved in n steps. */
function rounded(ring, r, n) {
  if (!n) return outwardRing(ring);
  const out = [];
  ring.forEach((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length];
    const to = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r, l * 0.4) / l; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    const [s, e] = [to(a), to(b)];
    for (let j = 0; j <= n; j++) { const t = j / n, m = 1 - t; out.push([m * m * s[0] + 2 * m * t * p[0] + t * t * e[0], m * m * s[1] + 2 * m * t * p[1] + t * t * e[1]]); }
  });
  return outwardRing(out);
}

/** A mass of adobe: the ring drawn in or out at each [height, offset], closed on top (and below where seen). */
function mass(out, slot, ring, levels, color, { cap = slot, capColor = color, under = null } = {}) {
  const R = levels.map(([y, d]) => ring(d).map(([x, z]) => [x, y, z])),
    n = R[0].length;
  for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < n; k++) quad4(out, slot, R[i][k], R[i][(k + 1) % n], R[i + 1][(k + 1) % n], R[i + 1][k], color);
  fan(out, cap, R[R.length - 1], capColor);
  if (under) fan(out, slot, R[0].slice().reverse(), under);
}

/** A facade centred on [x, z] that looks along the normal. */
const face = (x, z, nx, nz) => facade([x, z], [nz, -nx]);

/** A round log lying along z, its sawn end at z1. */
function log(out, x, y, r, z0, z1, n, color = LOG) {
  if (n < 5) return fbox(out, 'trim', face(x, 0, 0, 1), -r * 0.88, r * 0.88, y - r * 0.88, y + r * 0.88, z0, z1, color, { bottom: true });
  const at = (i, z) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), z];
  for (let i = 0; i < n; i++) quad4(out, 'trim', at(i, z1), at(i, z0), at(i + 1, z0), at(i + 1, z1), color);
  fan(out, 'trim', Array.from({ length: n }, (_, i) => at(i, z1)), END);
}
/** A water spout cut from half a log, and its slot in the parapet. */
function spout(out, x, y, front, detail) {
  const F = face(x, 0, 0, 1);
  if (detail === 2) return fbox(out, 'trim', F, -0.17, 0.17, y - 0.17, y + 0.17, front - 0.2, front + 1.05, LOG, { bottom: true });
  fbox(out, 'trim', F, -0.15, 0.15, y - 0.17, y - 0.06, front - 0.2, front + 1.05, LOG, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'trim', F, s > 0 ? 0.08 : -0.18, s > 0 ? 0.18 : -0.08, y - 0.12, y + 0.15, front - 0.2, front + 1.05, LOG, { bottom: true });
  arched(out, at(F, front), 0, y + 0.16, 0.2, 0.38, detail, { glass: DARK, edge: 0, sill: false });
}
const at = (F, d) => ({ ...F, P: (a, y, e = 0) => F.P(a, y, e + d) });

/** A window of the front wall: green frame with a low pointed head, twelve panes. */
function window(out, F, u, detail, { w = 1.05, y = 0.78, h = 2 } = {}) {
  sash(out, F, u, y, w, h, detail, { nx: 3, ny: 3, edge: 0.13, bar: 0.045 });
  if (detail === 3) gablet(out, F, u, w + 0.42, y + h + 0.14, y + h + 0.34, 0, 0.17, GREEN);
}
/** A tall door in a green case under a cornice. */
function door(out, F, u, w, h, detail, { open = false } = {}) {
  if (detail < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, 0, h, 0.12, open ? DARK : GREEN);
  fbox(out, 'trim', F, u - w / 2 - 0.16, u + w / 2 + 0.16, 0, h + 0.1, 0, 0.1, GREEN);
  if (open) flat(out, 'glass', F, u - w / 2, u + w / 2, 0.02, h - 0.05, 0.16, DARK);
  else {
    flat(out, 'glass', F, u - w / 2 + 0.08, u + w / 2 - 0.08, h - 0.55, h - 0.12, 0.16, GLASS);
    if (detail === 3) {
      for (const s of [-1, 1]) for (const [a, b] of [[0.15, 0.95], [1.1, 2.3]]) fbox(out, 'trim', F, u + s * w * 0.25 - w * 0.18, u + s * w * 0.25 + w * 0.18, a, b, 0.1, 0.15, rgb('2c3933'));
      for (let i = 1; i < 6; i++) flat(out, 'trim', F, u - w / 2 + (w * i) / 6 - 0.02, u - w / 2 + (w * i) / 6 + 0.02, h - 0.55, h - 0.12, 0.2, GREEN);
    }
  }
  fbox(out, 'trim', F, u - w / 2 - 0.24, u + w / 2 + 0.24, h + 0.08, h + 0.2, 0, 0.2, GREEN, { bottom: true });
  if (detail === 3) fbox(out, 'trim', F, u - w / 2 - 0.32, u + w / 2 + 0.32, h + 0.19, h + 0.27, 0, 0.28, GREEN, { bottom: true });
}
const board = (out, F, u, w, y, h, detail, color = BOARD) => detail > 1 && fbox(out, 'trim', F, u - w / 2, u + w / 2, y, y + h, 0, 0.06, color, { bottom: true });

/** A flat-roofed adobe block with a soft parapet. */
function block(out, [x0, x1, z0, z1], top, detail, { y0 = -1.3, deck = 0.45, thick = 0.45, r = 0.3, roof = GRAVEL, under = null } = {}) {
  const lip = detail === 0 ? [[top, 0]] : detail === 1 ? [[top, 0], [top, -thick], [top - deck, -thick]] : [[top - 0.16, 0], [top, -0.12], [top, -thick + 0.1], [top - deck, -thick]];
  mass(out, 'wall', soft(rect(x0, x1, z0, z1), r, [0, 0, 1, 3][detail]), [[y0, 0.03], ...lip], ADOBE, { cap: 'trim', capColor: roof, under });
}

function mainHall(out, detail) {
  abox(out, 'wall', [-38.7, -1.3, -17.7], [39, 4.9, WALL], ADOBE, { bottom: false });
  hip(out, 'metal', [-38.2, 38.5, -17.95, -2.75], 4.88, 5.7, STEEL, { gables: [true, true], endSlot: 'wall', endColor: ADOBE });
  // Low end parapets.
  for (const [a, b] of [[-38.8, -38.15], [38.45, 39.1]]) abox(out, 'wall', [a, -1.3, -17.8], [b, 5.35, WALL - 0.05], ADOBE, { bottom: false });
  if (detail === 0) return;
  abox(out, 'metal', [-38.2, 4.72, -18], [38.5, 4.9, -17.5], STEEL);
  // Chimneys and hatches.
  for (const [x, z, w, d, h] of [[-33.9, -7.6, 1.3, 1.1, 6.35], [-23.4, -6.1, 0.9, 0.8, 6.05], [-20.4, -7.2, 0.8, 0.8, 6.25], [-8, -7.3, 1.1, 0.9, 6.35], [-5.6, -8.9, 0.8, 0.8, 6.45], [-6, -5.3, 1.1, 0.8, 5.95], [9.7, -13, 1.3, 1.1, 6.15], [15.8, -7.4, 1, 1.4, 6.25], [23, -7.3, 1, 0.9, 6.25], [25, -9.4, 0.8, 0.7, 6.45], [24.7, -3.6, 1.2, 0.9, 5.45]]) abox(out, 'wall', [x - w / 2, 4.9, z - d / 2], [x + w / 2, h, z + d / 2], ADOBE, { bottom: false });
  // The front wall under the portal: white plaster over a tan base.
  const F = face(0, WALL, 0, 1);
  const parts = detail > 1 ? 0.02 : 0.1;
  flat(out, 'wall', F, -38.2, 38.5, 0.75, 4, parts, PLASTER);
  flat(out, 'wall', F, -38.2, 38.5, -0.05, 0.75, parts + 0.02, TAN);
  const G = at(F, 0.02);
  door(out, G, -27.9, 2, 2.95, detail);
  door(out, G, -15, 2.1, 3, detail, { open: true });
  door(out, G, 17.6, 1.9, 2.95, detail, { open: true });
  door(out, G, 24.5, 2.2, 3, detail, { open: true });
  for (const u of [-31, -24.2, -19.5, -8.7, -1.4, 6.6, 8.8, 10.6, 14.9, 21, 28.6, -34.6, 36]) window(out, G, u, detail);
  board(out, G, -12.4, 1.2, 0.75, 1.7, detail);
  board(out, G, 1.55, 0.75, 1, 1.2, detail);
  board(out, G, 4.6, 0.65, 1, 1.2, detail);
  board(out, G, 12.6, 1.2, 0.85, 1.5, detail);
  // Main entrance: a pale door between dark red pilasters.
  if (detail < 2) flat(out, 'glass', G, 2.2, 3.8, 0, 3.1, 0.12, RED);
  else {
    fbox(out, 'trim', G, 1.98, 4.02, 0, 3.25, 0, 0.12, RED);
    fbox(out, 'trim', G, 2.36, 3.64, 0, 2.85, 0.1, 0.16, SILL);
    flat(out, 'glass', G, 2.5, 2.94, 0.95, 2.2, 0.21, GLASS);
    flat(out, 'glass', G, 3.06, 3.5, 0.95, 2.2, 0.21, GLASS);
    if (detail === 3) for (const u of [2.61, 2.72, 2.83, 3.17, 3.28, 3.39]) flat(out, 'trim', G, u - 0.012, u + 0.012, 0.95, 2.2, 0.24, SILL);
    fbox(out, 'trim', G, 1.9, 4.1, 3.22, 3.34, 0, 0.2, RED, { bottom: true });
  }
  // Courtyard side.
  if (detail > 1) {
    const B = face(0, -17.7, 0, -1);
    for (const x of [-27, -21, -9, -3, 9, 15, 21]) sash(out, B, -x, 0.9, 1.1, 1.6, detail, { nx: 2, ny: 2, edge: 0.1 });
    for (const x of [-15, 3]) door(out, B, -x, 1.2, 2.4, detail);
  }
}

function portal(out, detail) {
  // Roof, and the tall adobe parapet that carries the vigas.
  const F = face(0, 0, 0, 1);
  if (detail === 0) {
    fbox(out, 'wall', F, W - 0.2, E + 0.2, 3.7, TOP, WALL - 0.1, FACE, ADOBE, { bottom: true });
    abox(out, 'trim', [W, TOP - 0.1, WALL + 0.1], [E, TOP + 0.12, FACE - 0.6], MEMBRANE, { bottom: false });
    flat(out, 'wall', face(0, WALL, 0, 1), W, E, 0.75, 3.7, 0.12, PLASTER);
    for (let i = 0; i < 16; i += 1) abox(out, 'trim', [POSTS[i] - 0.18, -0.2, 0.8], [POSTS[i] + 0.18, 3.75, 1.16], LOG, { bottom: false });
    return;
  }
  abox(out, 'trim', [W - 0.3, 3.95, WALL], [E + 0.3, 4.5, 1], DARK, { bottom: true });
  abox(out, 'trim', [W - 0.3, 4.45, WALL], [E + 0.3, 4.6, 0.95], MEMBRANE, { bottom: false });
  const ring = rect(W - 0.15, E + 0.15, 0.92, FACE);
  mass(out, 'wall', soft(ring, 0, 0), detail === 1 ? [[3.86, 0], [TOP, 0]] : [[3.86, 0], [TOP - 0.16, 0], [TOP - 0.04, -0.06], [TOP, -0.15]], ADOBE, { under: ADOBE });
  fbox(out, 'trim', F, W, E, 3.6, 3.88, 0.84, 1.14, BEAM, { bottom: true });
  const n = detail === 3 ? 8 : 4;
  POSTS.forEach((x, i) => {
    const z = 0.99;
    if (detail === 1) return abox(out, 'trim', [x - 0.18, -0.2, z - 0.18], [x + 0.18, 3.65, z + 0.18], LOG, { bottom: false });
    const s = 1 + 0.08 * Math.sin(i * 5.3);
    lathe(out, 'trim', [x, z], [[-0.02, 0.2 * s, 0.2 * s], [1.6, 0.185 * s, 0.185 * s], [3.34, 0.17, 0.17]], detail === 3 ? 10 : 6, LOG, { capTop: false });
    if (detail === 3) abox(out, 'trim', [x - 0.27, -0.1, z - 0.27], [x + 0.27, 0.03, z + 0.27], STONE, { bottom: false });
    // Carved bracket.
    const tiers = detail === 3 ? [[0.78, 3.5, 3.62], [0.62, 3.42, 3.52], [0.5, 3.36, 3.44], [0.3, 3.28, 3.38]] : [[0.78, 3.47, 3.62], [0.45, 3.3, 3.49]];
    const right = i === 15 ? 0.2 : 9;
    for (const [w, a, b] of tiers) fbox(out, 'trim', face(x, 0, 0, 1), -w, Math.min(w, right), a, b, z - 0.14, z + 0.14, BEAM, { bottom: true });
    if (detail > 1) spout(out, i === 15 ? x - 0.1 : x, 4.1, FACE, detail);
  });
  if (detail < 2) return;
  const logs = [];
  for (let i = 0; i < 15; i++) for (let k = 1; k <= 4; k++) logs.push(POSTS[i] + (BAY * k) / 5);
  for (let k = 1; k <= 3; k++) logs.push(W + ((POSTS[0] - W) * k) / 4);
  logs.forEach((x, i) => {
    log(out, x, 4.07 + 0.02 * Math.sin(i * 3.1), 0.135 + 0.012 * Math.sin(i * 7.7), FACE - 0.15, FACE + 0.6 + 0.08 * Math.sin(i * 2.3), n);
    if (detail === 3) fbox(out, 'trim', face(x, 0, 0, 1), -0.11, 0.11, 3.76, 3.97, WALL, 0.86, BEAM, { bottom: true });
  });
}

/** The adobe pavilion at one end of the portal, open inside, with an unglazed window to the street. */
function pavilion(out, s, detail) {
  const X = (x) => (s < 0 ? x : -x); // drawn for the west end
  const box = (x0, x1, z0, z1, y0, y1, color = ADOBE, o = {}) => abox(out, 'wall', [Math.min(x0, x1), y0, z0], [Math.max(x0, x1), y1, z1], color, { bottom: false, ...o });
  const [out0, in0] = s < 0 ? [-38.8, W] : [39.1, E],
    dir = Math.sign(in0 - out0);
  const front = 1.75,
    top = 5.5,
    t = 0.55;
  const [a, b] = [out0 + dir * 2.15, in0 - dir * 1.5]; // window
  const F = face(0, front, 0, 1);
  const [u0, u1] = [Math.min(a, b), Math.max(a, b)];
  const [x0, x1] = [Math.min(out0, in0), Math.max(out0, in0)];
  if (detail === 0) {
    block(out, [x0, x1, WALL - 0.1, front], top, 0);
    return flat(out, 'glass', F, u0, u1, 1.2, 2.9, 0.12, DARK);
  }
  const n = [0, 0, 1, 3][detail],
    r = 0.3;
  const ringAt = (p, q, z0, z1) => soft(rect(p, q, z0, z1), 0, 0);
  // Front wall in four pieces round the window; the outer edges are rounded like the block above.
  const arc = (x, side) => Array.from({ length: n + 1 }, (_, i) => { const e = n ? i / n : 0, m = 1 - e; return side > 0 ? [x - (n ? m * m * r : 0), front - (n ? e * e * r : 0)] : [x + (n ? e * e * r : 0), front - (n ? m * m * r : 0)]; });
  const wall = (p, q, y0, y1, left, right, o = {}) => mass(out, 'wall', soft([...(left ? arc(p, -1) : [[p, front]]), ...(right ? arc(q, 1) : [[q, front]]), [q, front - t], [p, front - t]], 0, 0), [[y0, 0], [y1, 0]], ADOBE, o);
  wall(x0, x1, -1.3, 1.12, true, true);
  wall(x0, u0, 1, 2.96, true, false);
  wall(u1, x1, 1, 2.96, false, true);
  wall(x0, x1, 2.9, 3.8, true, true, { under: ADOBE });
  // Outer side wall and the short return beside the portal.
  box(out0, out0 + dir * t, WALL - 0.1, front - r, -1.3, 3.8);
  box(in0 - dir * t, in0, 0.62, front - r, -1.3, 3.8);
  block(out, [x0, x1, WALL - 0.15, front], top, detail, { y0: 3.7, deck: 0.7, thick: 0.5, roof: MEMBRANE, under: DARK });
  if (detail < 2) return;
  fbox(out, 'trim', F, u0 - 0.12, u1 + 0.12, 2.88, 3.22, -0.3, 0.05, BEAM, { bottom: true });
  fbox(out, 'trim', F, u0 - 0.06, u1 + 0.06, 1.02, 1.2, -t - 0.05, 0.08, SILL, { bottom: true });
  const m = detail === 3 ? 8 : 4;
  for (let i = 0; i < 7; i++) {
    const x = x0 + 0.85 + ((x1 - x0 - 1.7) * i) / 6;
    if (i === 0 || i === 6) spout(out, x, 4.3, front, detail);
    else log(out, x, 4.27, 0.145, front - 0.1, front + 0.72, m);
  }
  // River cobbles along the foot.
  if (detail === 3) {
    fbox(out, 'trim', F, x0, x1, -0.5, 0.05, -0.1, 0.4, STONE);
    for (let i = 0; i < 20; i++) {
      const u = x0 + 0.2 + ((x1 - x0 - 0.4) * (i + 0.5)) / 20,
        h = Math.abs(Math.sin(i * 12.9) * 43.7) % 1;
      fbox(out, 'trim', F, u - 0.13 - h * 0.03, u + 0.13, 0, 0.1 + h * 0.09, 0.05, 0.28 + h * 0.1, i % 3 ? rgb('a8937f') : rgb('c0ad9b'));
    }
  }
}

/** Side wings and the range behind the courtyard. */
function court(out, detail) {
  block(out, [-39.5, -32.2, -30.2, -17.4], 4.75, detail);
  block(out, [28.2, 40.2, -33.4, -17.4], 4.85, detail, { roof: MEMBRANE });
  block(out, [27.6, 41, -38.1, -32.6], 5.4, detail, { roof: MEMBRANE });
  block(out, [-38.3, 3.1, -38.2, -32.7], 4.75, detail, { roof: MEMBRANE });
  block(out, [2.8, 12.2, -36.7, -32.7], 4.45, detail, { roof: MEMBRANE });
  block(out, [11.9, 28, -38.2, -32.6], 4.9, detail, { roof: MEMBRANE });
  if (detail === 0) return;
  // Gate from Lincoln Avenue.
  const G = face(-38.9, -31.5, -1, 0);
  fbox(out, 'wall', G, -1.5, 1.6, -1.3, 3.1, -0.45, 0, ADOBE);
  flat(out, 'trim', G, -1.05, 1.05, 0, 2.5, 0.06, LOG);
  if (detail === 3) for (const u of [-0.7, -0.35, 0, 0.35, 0.7]) flat(out, 'trim', G, u - 0.015, u + 0.015, 0.02, 2.48, 0.1, DARK);
  // Plain deep windows under wooden lintels.
  const holes = [
    [face(-39.5, 0, -1, 0), [-27.5, -23.5, -19.8], 1],
    [face(40.2, 0, 1, 0), [30.5, 27, 23, 19.5], 1],
    [face(-32.2, 0, 1, 0), [27.5, 21.5], 1],
    [face(28.2, 0, -1, 0), [-29, -21.5], 1],
    [face(0, -32.7, 0, 1), [-35.5, -27, -21, -11, -5, 0.5], 1],
    [face(0, -32.6, 0, 1), [16, 20, 24], 1],
  ];
  for (const [F, us] of holes)
    for (const u of us) {
      sash(out, F, u, 1, 1, 1.35, detail, { nx: 2, ny: 1, edge: 0.09, frame: SILL });
      if (detail > 1) fbox(out, 'trim', F, u - 0.85, u + 0.85, 2.48, 2.72, -0.1, 0.12, BEAM, { bottom: true });
    }
  for (const x of [-16, 6.5]) door(out, face(0, -32.7, 0, 1), x, 1.2, 2.3, detail);
}

function flags(out, detail) {
  if (detail < 2) return;
  const F = face(0, -1.9, 0, 1);
  [[1.9, 9.8], [3.3, 9.8], [4.8, 9.4]].forEach(([x, h], i) => {
    lathe(out, 'trim', [x, -1.9], [[4.4, 0.07, 0.07], [h, 0.035, 0.035]], detail === 3 ? 8 : 4, IRON);
    if (i === 1) return;
    const [a, b, y0, y1] = [x + 0.06, x + 1.5, h - 1.05, h - 0.12];
    fbox(out, 'trim', F, a, b, y0, y1, -0.02, 0.02, i ? rgb('e0ad2f') : rgb('b9423f'), { bottom: true });
    const B = face(0, -1.9, 0, -1);
    for (const [G, k] of [[F, 1], [B, -1]]) {
      const put = (u0, u1, y2, y3, d, c) => flat(out, 'trim', G, Math.min(k * u0, k * u1), Math.max(k * u0, k * u1), y2, y3, d, c);
      if (i) { put(x + 0.55, x + 1.01, y0 + 0.43, y0 + 0.5, 0.05, RED); put(x + 0.75, x + 0.81, y0 + 0.23, y0 + 0.7, 0.055, RED); }
      else { for (let j = 0; j < 3; j++) put(a, b, y0 + 0.13 + j * 0.27, y0 + 0.26 + j * 0.27, 0.05, rgb('e0dcd4')); put(a, a + 0.6, y1 - 0.5, y1, 0.09, rgb('39466a')); }
    }
  });
}

function build(out, detail) {
  // Brick floor of the portal with its curb.
  abox(out, 'trim', [-39.3, -1.1, WALL - 0.3], [39.6, 0, 2.3], PAVE, { bottom: false });
  if (detail > 1) abox(out, 'trim', [-39.3, -1.1, 2.28], [39.6, 0.02, 2.5], CURB, { bottom: false });
  mainHall(out, detail);
  portal(out, detail);
  pavilion(out, -1, detail);
  pavilion(out, 1, detail);
  court(out, detail);
  flags(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const LAYERS = { over: OVER };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), LAYERS);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), LAYERS);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), LAYERS);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), LAYERS);
