/**
 * Saints Peter and Paul Cathedral in the Peter and Paul Fortress, Saint Petersburg, by Domenico
 * Trezzini, 1712-1733 (spire rebuilt 1757-1776 and in metal 1857-1858, 122.5 m), with the Grand
 * Ducal burial vault of 1896-1908 (Grimm, Tomishko, Benois) and the gallery that joins them.
 *
 * Frame (footprint.json): origin under the spire as mapped, +X toward the altar (east), +Z south;
 * Y = 0 is the square in front of the west porch. Heights come from an aerial photograph solved
 * against the mapped plan and the published 122.5 m, checked on two photographs from the ground.
 *
 * Parts: `nave` (hall church, metal roof, east gable, two porches), `tower` (west front with its
 * scrolls, three storeys, the gilded roof with the clocks, two octagons, spire, angel), `drum` (the
 * small dome over the altar), `gallery` (link and chapel dome) and `vault` (burial vault).
 * Four levels: 0 skyline (its own compact `skyline`), 1 district, 2 street, 3 closeup.
 */
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  lime: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.1 },
  slate: { slot: 'roof', graph: 'metal_painted', roughness: 0.7, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.3, metallic: 0.55 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  wood: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const OCHRE = rgb('dfb45f'),
  CREAM = rgb('ecd9a0'),
  PALE = rgb('e4d099'),
  PALE_B = rgb('eee0b8'),
  METAL = rgb('c3c8c9'),
  METAL_B = rgb('a9afb1'),
  GOLD = rgb('e9b83c'),
  GILT = rgb('d2a03f'),
  GREY = rgb('a29d92'),
  GREY_B = rgb('8b867c'),
  WHITE = rgb('d9dcda'),
  SLATE = rgb('50424a'),
  DOME = rgb('5b484c'),
  COPPER = rgb('7d5a50'),
  GLASS = rgb('3f454a'),
  DARK = rgb('2a2725'),
  BAR = rgb('80624a'),
  WOOD = rgb('6d4630'),
  IRON = rgb('3a3b3c'),
  SAINT = rgb('5a5f7a');

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const CZ = -0.25; // the nave's middle line
const T = [0.9, CZ]; // spire
const DRUM = [44.5, CZ];
const V = [93.2, -24.65];
const CHAPEL = [36, -24.5];
const NAVE = outwardRing([[-3.8, -14.9], [51.3, -14.9], [51.3, -10], [59.1, -10], [59.1, 12.1], [51.3, 12.1], [51.3, 14.4], [-3.8, 14.4]]);

/** The vertical face at distance r from (cx, cz) toward angle a; u = 0 at its middle. */
const face = (cx, cz, r, a) => facade([cx + r * Math.cos(a), cz + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A strip standing off a wall: its front and two sides, for far levels. */
function strip(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  pane(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** Ring [[x, z]] (outward order) moved out by d along both neighbouring edges. */
function grow(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]];
    const unit = (q, r) => {
      const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
      return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l];
    };
    const [m, k] = [unit(a, p), unit(p, b)];
    const s = d / (1 + m[0] * k[0] + m[1] * k[1]);
    return [p[0] + (m[0] + k[0]) * s, p[1] + (m[1] + k[1]) * s];
  });
}
/** Stacked rings of [x, y, z] joined by quads, `color(i, j)` for side i of course j. */
function shell(out, slot, rows, color, capTop = false) {
  const of = typeof color === 'function' ? color : () => color;
  for (let j = 0; j + 1 < rows.length; j++) {
    const n = rows[j].length;
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [rows[j][i], rows[j][(i + 1) % n], rows[j + 1][(i + 1) % n], rows[j + 1][i]];
      if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.02) tri(out, slot, a, c, d, of(i, j));
      else quad4(out, slot, a, b, c, d, of(i, j));
    }
  }
  if (capTop) fan(out, slot, rows.at(-1), of(0, rows.length));
}
/** A moulding swept round an outline: rows of [y, reach]; it starts and ends inside the wall. */
const mould = (out, slot, ring, rows, color) =>
  shell(out, slot, rows.map(([y, d]) => grow(ring, d).map(([x, z]) => [x, y, z])), color);
/** Main cornices: frieze edge, corona and a metal weathering. */
function cornice(out, ring, y0, y1, reach, detail, { slot = 'lime', color = CREAM, top = METAL } = {}) {
  if (detail < 2) {
    mould(out, slot, ring, [[y0, -0.3], [y0 + (y1 - y0) * 0.4, reach], [y1, reach], [y1 + 0.05, -0.3]], color);
    return;
  }
  const h = y1 - y0;
  const rows =
    detail === 3
      ? [[y0, -0.3], [y0, 0.14], [y0 + h * 0.28, 0.14], [y0 + h * 0.36, reach * 0.42], [y0 + h * 0.52, reach * 0.42], [y0 + h * 0.6, reach * 0.86], [y0 + h * 0.86, reach * 0.9], [y1 - 0.06, reach]]
      : [[y0, -0.3], [y0 + h * 0.3, 0.2], [y0 + h * 0.58, reach * 0.85], [y1 - 0.06, reach]];
  mould(out, slot, ring, rows, color);
  mould(out, 'metal', ring, [[y1 - 0.06, reach - 0.2], [y1 - 0.06, reach + 0.08], [y1 + 0.02, reach + 0.08], [y1 + 0.24, -0.3]], top);
}

const square = (c, r) => outwardRing([[c[0] - r, c[1] - r], [c[0] + r, c[1] - r], [c[0] + r, c[1] + r], [c[0] - r, c[1] + r]]);
/** Square of half-width a with its corners cut by k. */
const cut = (c, a, k, b = a) =>
  outwardRing([[a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b], [a, k - b]].map(([x, z]) => [c[0] + x, c[1] + z]));
const at = (ring, y) => ring.map(([x, z]) => [x, y, z]);
const ring8 = (c, ap) => cut(c, ap, ap * (1 - Math.tan(Math.PI / 8)));

const archPts = (hw, rise, n) =>
  Array.from({ length: n + 1 }, (_, i) => [-hw * Math.cos((i / n) * Math.PI), rise * Math.sin((i / n) * Math.PI)]);
const lunette = (out, slot, F, u, y, pts, d, color) => {
  for (let i = 1; i + 1 < pts.length; i++)
    tri(out, slot, F.P(u + pts[0][0], y + pts[0][1], d), F.P(u + pts[i + 1][0], y + pts[i + 1][1], d), F.P(u + pts[i][0], y + pts[i][1], d), color);
};
/** Ring between two arches on a face, its outer edge carried back to d0. */
function archivolt(out, slot, F, u, y, inner, outer, d1, d0, color, reveal) {
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, A, B] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    const p = (q, d) => F.P(u + q[0], y + q[1], d);
    quad4(out, slot, p(a, d1), p(b, d1), p(B, d1), p(A, d1), color);
    quad4(out, slot, p(A, d1), p(B, d1), p(B, d0), p(A, d0), color);
    if (reveal !== undefined) quad4(out, slot, p(a, reveal), p(b, reveal), p(b, d1), p(a, d1), color);
  }
}
/** A solid under the curve [[u, y], …] (u rising) down to `base`: both faces, its ends and its upper edge. */
function curtain(out, F, pts, base, d0, d1, [slot, color], [edge, edgeColor], reach = 0) {
  for (const [p, s] of [[pts[0], -1], [pts.at(-1), 1]]) {
    if (p[1] - base < 0.12) continue;
    const q = [F.P(p[0], base, d1), F.P(p[0], base, d0), F.P(p[0], p[1], d0), F.P(p[0], p[1], d1)];
    quad4(out, slot, ...(s > 0 ? q : q.reverse()), color);
  }
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    if (b[0] - a[0] > 1e-6) {
      quad4(out, slot, F.P(a[0], base, d1), F.P(b[0], base, d1), F.P(b[0], b[1], d1), F.P(a[0], a[1], d1), color);
      quad4(out, slot, F.P(b[0], base, d0), F.P(a[0], base, d0), F.P(a[0], a[1], d0), F.P(b[0], b[1], d0), color);
    }
    quad4(out, edge, F.P(a[0], a[1], d1 + reach), F.P(b[0], b[1], d1 + reach), F.P(b[0], b[1], d0 - reach), F.P(a[0], a[1], d0 - reach), edgeColor);
    if (reach)
      for (const [d, s] of [[d1 + reach, 1], [d0 - reach, -1]]) {
        const q = [F.P(a[0], a[1] - 0.35, d), F.P(b[0], b[1] - 0.35, d), F.P(b[0], b[1], d), F.P(a[0], a[1], d)];
        quad4(out, edge, ...(s > 0 ? q : q.reverse()), edgeColor);
        const e = [F.P(a[0], a[1] - 0.35, d - s * reach * 1.4), F.P(b[0], b[1] - 0.35, d - s * reach * 1.4), F.P(b[0], b[1] - 0.35, d), F.P(a[0], a[1] - 0.35, d)];
        quad4(out, edge, ...(s > 0 ? e : e.reverse()), edgeColor);
      }
  }
}

/** A pilaster from y0 to y1 with its base and capital. */
function pilaster(out, F, u, w, y0, y1, d, detail, { base = 1.5, cap = 0.75, color = CREAM, slot = 'lime', grey } = {}) {
  const h = w / 2;
  if (detail < 2) return strip(out, slot, F, u - h, u + h, y0, y1, -0.3, d, color);
  if (detail === 2) {
    strip(out, slot, F, u - h, u + h, y0, y1 - cap, -0.3, d, color);
    fbox(out, slot, F, u - h - 0.16, u + h + 0.16, y1 - cap, y1, -0.3, d + 0.16, grey ?? color, { bottom: true });
    if (base) fbox(out, slot, F, u - h - 0.16, u + h + 0.16, y0, y0 + base, -0.3, d + 0.16, color);
    return;
  }
  fbox(out, slot, F, u - h, u + h, y0, y1 - cap, -0.3, d, color);
  fbox(out, slot, F, u - h - 0.07, u + h + 0.07, y1 - cap, y1 - cap + 0.16, -0.3, d + 0.09, grey ?? color, { bottom: true });
  fbox(out, slot, F, u - h - 0.05, u + h + 0.05, y1 - cap + 0.16, y1 - 0.26, -0.3, d + 0.06, grey ?? color);
  fbox(out, slot, F, u - h - 0.2, u + h + 0.2, y1 - 0.26, y1, -0.3, d + 0.22, grey ?? color, { bottom: true });
  if (!base) return;
  fbox(out, slot, F, u - h - 0.22, u + h + 0.22, y0, y0 + base * 0.62, -0.3, d + 0.24, color);
  fbox(out, slot, F, u - h - 0.12, u + h + 0.12, y0 + base * 0.62, y0 + base, -0.3, d + 0.13, color);
}

/** Many-paned window: glass d proud of the face, bars and a frame. */
function bars(out, F, u, w, y0, y1, d, cols, rows, color = BAR) {
  for (let i = 1; i < cols; i++) {
    const x = u - w / 2 + (w * i) / cols;
    pane(out, 'glass', F, x - 0.05, x + 0.05, y0, y1, d + 0.05, color);
  }
  for (let i = 1; i < rows; i++) {
    const y = lerp(y0, y1, i / rows);
    pane(out, 'glass', F, u - w / 2, u + w / 2, y - 0.05, y + 0.05, d + 0.05, color);
  }
}
/** The tall nave windows with their garlanded hoods. */
function tallWindow(out, F, u, y0, y1, w, detail, { frame = CREAM, hood = 'garland', cols = 4, rows = 8, slot = 'lime' } = {}) {
  const h = w / 2;
  if (detail < 2) return pane(out, 'glass', F, u - h, u + h, y0, y1, 0.14, GLASS);
  pane(out, 'glass', F, u - h, u + h, y0, y1, 0.08, GLASS);
  if (detail === 2) {
    strip(out, slot, F, u - h - 0.4, u + h + 0.4, y1 + 0.02, y1 + 0.95, -0.1, 0.35, frame);
    for (const s of [-1, 1]) strip(out, slot, F, u + s * (h + 0.21) - 0.2, u + s * (h + 0.21) + 0.2, y0 - 0.3, y1 + 0.02, -0.1, 0.24, frame);
    return;
  }
  bars(out, F, u, w, y0, y1, 0.08, cols, rows);
  for (const s of [-1, 1]) fbox(out, slot, F, u + s * (h + 0.21) - 0.21, u + s * (h + 0.21) + 0.21, y0 - 0.3, y1 + 0.35, -0.1, 0.24, frame);
  fbox(out, slot, F, u - h, u + h, y1, y1 + 0.35, -0.1, 0.24, frame, { bottom: true });
  fbox(out, slot, F, u - h - 0.55, u + h + 0.55, y0 - 0.6, y0 - 0.28, -0.1, 0.4, frame, { bottom: true });
  fbox(out, slot, F, u - h - 0.6, u + h + 0.6, y1 + 0.55, y1 + 0.85, -0.1, 0.5, frame, { bottom: true });
  if (hood === 'garland') {
    // Scrolled crest with a cherub's head in the middle.
    const crest = [[-h - 0.4, 0], [-h * 0.75, 0.42], [-h * 0.42, 0.3], [-0.34, 0.85], [0.34, 0.85], [h * 0.42, 0.3], [h * 0.75, 0.42], [h + 0.4, 0]];
    curtain(out, F, crest.map(([a, b]) => [u + a, y1 + 0.85 + b]), y1 + 0.84, -0.1, 0.34, [slot, frame], [slot, frame]);
  } else if (hood === 'segment') {
    archivolt(out, slot, F, u, y1 + 0.85, archPts(h + 0.15, 0.35, 6), archPts(h + 0.6, 0.75, 6), 0.5, -0.1, METAL_B, 0.05);
  }
}
/** A round-headed window or opening. */
function archWindow(out, F, u, y0, w, height, detail, { frame = CREAM, color = GLASS, fw = 0.34, grid = true, slot = 'lime', sill = true } = {}) {
  const half = w / 2;
  if (detail < 2) return pane(out, 'glass', F, u - half, u + half, y0, y0 + height * 0.94, 0.14, color);
  const n = detail === 3 ? 10 : 4;
  const head = archPts(half, half, n);
  const spring = y0 + height - half;
  pane(out, 'glass', F, u - half, u + half, y0, spring, 0.08, color);
  lunette(out, 'glass', F, u, spring, head, 0.08, color);
  if (detail < 3) return;
  archivolt(out, slot, F, u, spring, head, archPts(half + fw, half + fw, n), 0.24, -0.1, frame);
  for (const s of [-1, 1]) fbox(out, slot, F, u + s * (half + fw / 2) - fw / 2, u + s * (half + fw / 2) + fw / 2, y0, spring, -0.1, 0.24, frame);
  if (sill) fbox(out, slot, F, u - half - fw - 0.15, u + half + fw + 0.15, y0 - 0.3, y0, -0.1, 0.42, frame, { bottom: true });
  if (grid) bars(out, F, u, w, y0, spring, 0.08, 4, Math.max(3, Math.round((spring - y0) / 0.65)), BAR);
}
/** A pilastered frame round a tower window with a pediment on it. */
function aedicule(out, F, u, w, y0, y1, detail, top, { grey } = {}) {
  const h = w / 2;
  if (detail < 2) return;
  for (const s of [-1, 1]) pilaster(out, F, u + s * h, 0.62, y0, y1, 0.34, detail, { base: 0, cap: 0.5, grey });
  if (detail === 2) {
    strip(out, 'lime', F, u - h - 0.5, u + h + 0.5, y1, y1 + 0.55, -0.2, 0.6, CREAM);
    if (top === 'triangle') lunette(out, 'lime', F, u, y1 + 0.55, [[-h - 0.6, 0], [0, 1.4], [h + 0.6, 0]], 0.55, CREAM);
    return;
  }
  if (top === 'broken') {
    for (const s of [-1, 1]) fbox(out, 'lime', F, u + s * h - 0.65, u + s * h + 0.65, y1, y1 + 0.5, -0.2, 0.66, CREAM, { bottom: true });
    archivolt(out, 'lime', F, u, y1 + 0.1, archPts(h - 0.35, 0.75, 8), archPts(h + 0.1, 1.25, 8), 0.5, -0.1, CREAM, 0);
    return;
  }
  fbox(out, 'lime', F, u - h - 0.5, u + h + 0.5, y1, y1 + 0.5, -0.2, 0.55, CREAM, { bottom: true });
  if (top === 'triangle') {
    const p = [[-h - 0.75, 0], [0, 1.5], [h + 0.75, 0]];
    curtain(out, F, p.map(([a, b]) => [u + a, y1 + 0.52 + b]), y1 + 0.5, -0.2, 0.4, ['stucco', OCHRE], ['lime', CREAM], 0.3);
  } else fbox(out, 'metal', F, u - h - 0.7, u + h + 0.7, y1 + 0.5, y1 + 0.72, -0.2, 0.85, METAL, { bottom: true });
}

/** Turned gold urn or knob standing on y. */
function finial(out, c, y, h, r, detail, color = GOLD, slot = 'gold') {
  if (detail < 2) return;
  const rows = [[0, 0.5], [0.16, 0.42], [0.24, 0.9], [0.5, 1], [0.68, 0.5], [0.76, 0.6], [1, 0.05]];
  lathe(out, slot, c, rows.filter((_, i) => detail === 3 || i % 2 === 0).map(([t, k]) => [y + t * h, k * r, k * r]), detail === 3 ? 8 : 5, color);
}
/** Ball and four-armed cross; the arms run along z. */
function cross(out, c, ball, r, top, detail, arm = 0.2) {
  if (detail === 3) sphere(out, 'gold', [c[0], ball, c[1]], [r, r, r], GOLD, 12, 8);
  else lathe(out, 'gold', c, [[ball - r, r * 0.4, r * 0.4], [ball, r, r], [ball + r, r * 0.3, r * 0.3]], detail > 1 ? 7 : 5, GOLD);
  const t = detail > 1 ? 0.12 : 0.17;
  const F = face(c[0], c[1], 0, 0);
  const h = top - ball;
  fbox(out, 'gold', F, -t, t, ball + r * 0.7, top, -t, t, GOLD);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-h * arm * 1.4, -t] : [t, h * arm * 1.4];
    fbox(out, 'gold', F, a, b, ball + h * 0.66 - t, ball + h * 0.66 + t, -t, t, GOLD, { bottom: true });
  }
}
const BULB = [[0, 0.72], [0.08, 0.86], [0.2, 0.97], [0.32, 1], [0.45, 0.93], [0.58, 0.74], [0.7, 0.5], [0.82, 0.3], [1, 0.16]];
const onion = (out, c, y0, y1, r, detail) =>
  lathe(out, 'gold', c, BULB.filter((_, i) => detail === 3 || i % 2 === 0).map(([t, k]) => [lerp(y0, y1, t), r * k, r * k]), [6, 8, 12, 24][detail], GOLD);

/** A pillared porch against a wall: F at the wall, half-width w, depth. */
function porch(out, F, w, depth, detail) {
  fbox(out, 'stone', F, -w - 0.7, w + 0.7, -1.2, 0.18, -0.4, depth + 0.7, GREY_B);
  fbox(out, 'stone', F, -w - 0.35, w + 0.35, 0.18, 0.36, -0.4, depth + 0.35, GREY);
  const spots = [];
  for (const s of [-1, 1]) spots.push([s * (w - 0.55), depth - 0.6], [s * (w - 1.9), depth - 0.6], [s * (w - 0.55), depth * 0.5], [s * (w - 0.55), 0.35]);
  for (const [u, d] of spots) {
    if (detail < 2 && d < depth - 1) continue;
    const [x, , z] = F.P(u, 0, d);
    const rows = detail === 3 ? [[0.3, 0.55], [0.6, 0.55], [0.75, 0.43], [3, 0.42], [6.3, 0.35], [6.45, 0.45], [6.6, 0.45], [6.65, 0.56], [6.95, 0.56]] : [[0.3, 0.45], [6.95, 0.38]];
    lathe(out, 'lime', [x, z], rows.map(([y, r]) => [y, r, r]), detail === 3 ? 14 : detail === 2 ? 7 : 4, CREAM, { capTop: false });
  }
  if (detail > 1) fbox(out, 'wood', F, -1.05, 1.05, 0.36, 4.1, -0.2, 0.12, WOOD);
  fbox(out, 'lime', F, -w, w, 6.9, 7.75, -0.3, depth, CREAM, { bottom: true });
  fbox(out, 'metal', F, -w - 0.45, w + 0.45, 7.75, 8.1, -0.3, depth + 0.45, METAL, { bottom: true });
  // Hipped roof whose short ridge runs into the wall.
  const [a, b, c, d] = [F.P(-w + 0.4, 8.05, -0.3), F.P(-w + 0.4, 8.05, depth - 0.4), F.P(w - 0.4, 8.05, depth - 0.4), F.P(w - 0.4, 8.05, -0.3)];
  const [r0, r1] = [F.P(0, 10.6, -0.3), F.P(0, 10.6, depth * 0.45)];
  quad4(out, 'metal', a, b, r1, r0, METAL);
  tri(out, 'metal', b, c, r1, METAL);
  quad4(out, 'metal', c, d, r0, r1, METAL);
  if (detail < 3) return;
  // Iron railing on the edge.
  const g = 0.09;
  const rail = (u0, u1, d0, d1) => {
    fbox(out, 'wood', F, u0, u1, 8.95, 9.1, d0, d1, IRON, { bottom: true });
    fbox(out, 'wood', F, u0, u1, 8.3, 8.42, d0, d1, IRON, { bottom: true });
  };
  rail(-w - 0.1, w + 0.1, depth, depth + 2 * g);
  for (const s of [-1, 1]) rail(...(s < 0 ? [-w - 0.1, -w + 0.08] : [w - 0.08, w + 0.1]), 0, depth);
  for (let i = 0; i <= 12; i++) fbox(out, 'wood', F, lerp(-w, w, i / 12) - 0.07, lerp(-w, w, i / 12) + 0.07, 8.08, 8.96, depth + 0.02, depth + 0.16, IRON);
  for (const s of [-1, 1]) for (let i = 1; i < 6; i++) fbox(out, 'wood', F, s * w - 0.07, s * w + 0.07, 8.08, 8.96, (depth * i) / 6 - 0.07, (depth * i) / 6 + 0.07, IRON);
}

/** Hall church: walls, the long roof, the east gable and both porches. */
function nave(out, detail) {
  extrude(out, 'stucco', NAVE, -1.2, 17.3, OCHRE, { top: false });
  mould(out, 'lime', NAVE, detail === 3 ? [[-1.2, 0.3], [0.7, 0.3], [0.95, 0.16], [1, -0.3]] : [[-1.2, 0.24], [0.9, 0.24], [0.95, -0.3]], CREAM);
  if (detail > 1) mould(out, 'lime', NAVE, detail === 3 ? [[12.45, -0.3], [12.45, 0.12], [12.75, 0.12], [12.8, 0.26], [13, 0.26], [13.05, -0.3]] : [[12.45, -0.3], [12.6, 0.24], [13, 0.24], [13.05, -0.3]], CREAM);
  cornice(out, NAVE, 13.7, 15, 1.1, detail);
  if (detail > 1) mould(out, 'metal', NAVE, [[16.95, -0.3], [16.95, 0.4], [17.2, 0.45], [17.36, -0.35]], METAL);

  // Roof: one long gable, narrower over the altar bay.
  const roof = (z0, z1, x0, x1, base) => {
    const slope = (z) => 24.6 - (Math.abs(z - CZ) / 14.85) * 7.35;
    const p = [[z1, base], [z1, slope(z1)], [CZ, 24.6], [z0, slope(z0)], [z0, base]];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [p[i], p[i + 1]];
      const flat = i === 1 || i === 2;
      quad4(out, flat ? 'metal' : 'stucco', [x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]], flat ? METAL : OCHRE);
    }
    for (const [x, s] of [[x0, -1], [x1, 1]]) {
      const f = p.map(([z, y]) => [x, y, z]);
      fan(out, 'stucco', s > 0 ? f.reverse() : f, OCHRE);
    }
  };
  roof(-15.1, 14.6, -3.5, 51.45, 17.1);
  roof(-9.9, 12, 51.2, 58.6, 16.6);

  // East gable: a scrolled baroque sheet over the altar wall.
  const E = facade([59.1, 1.05], [0, -1]);
  const half = [[11, 17.4], [11, 18.9], [10.6, 19.7], [9.9, 20], [9.1, 19.7], [8.5, 19.9], [7.9, 20.6], [7.5, 21.8], [7.3, 23.3], [6.9, 24], [6.3, 24.3], [5.2, 24.4], [4.7, 25.5], [3.7, 26.6], [2.2, 27.4], [0, 27.7]];
  const pick = detail === 3 ? half : [half[0], half[1], half[3], half[4], half[7], half[10], half[12], half[14], half[15]];
  const curve = [...pick.map(([u, y]) => [-u, y]), ...pick.slice(0, -1).reverse()];
  curtain(out, E, curve, 16.8, -1.25, -0.05, ['stucco', OCHRE], ['metal', METAL], detail === 3 ? 0.22 : 0);
  if (detail > 1) {
    fbox(out, 'lime', E, -6.6, 6.6, 23.7, 24.25, -0.3, 0.55, CREAM, { bottom: true });
    for (const s of [-1, 1]) pilaster(out, E, s * 5.4, 1.4, 17.6, 23.7, 0.3, detail, { base: 0.8 });
    archWindow(out, E, 0, 18.2, 3.4, 5, detail, { color: rgb('b3a27e'), grid: false });
    if (detail === 3) {
      // The painted apostle: robe, cloak and halo.
      const paint = (pts, d, slot, color) => fan(out, slot, pts.map(([u, y]) => E.P(u, y, d)), color);
      paint([[-0.85, 18.3], [0.85, 18.3], [0.6, 21.1], [0.3, 21.4], [-0.3, 21.4], [-0.6, 21.1]], 0.14, 'glass', SAINT);
      paint([[-0.85, 18.3], [0.1, 18.3], [0.45, 21], [-0.3, 21.4], [-0.6, 21.1]], 0.2, 'glass', rgb('8a4b42'));
      paint(Array.from({ length: 10 }, (_, k) => [0.5 * Math.cos((k / 10) * TAU), 21.75 + 0.5 * Math.sin((k / 10) * TAU)]), 0.14, 'gold', GOLD);
      paint(Array.from({ length: 8 }, (_, k) => [0.24 * Math.cos((k / 8) * TAU), 21.7 + 0.3 * Math.sin((k / 8) * TAU)]), 0.2, 'glass', rgb('9a7355'));
    }
    archivolt(out, 'lime', E, 0, 24.5, archPts(3.2, 1.7, detail === 3 ? 10 : 5), archPts(3.9, 2.4, detail === 3 ? 10 : 5), 0.2, -0.2, CREAM);
  }

  // Altar wall.
  for (const u of [-9.9, -6.3, 6.3, 9.9]) pilaster(out, E, u, 1.9, 0.7, 12.5, 0.45, detail);
  if (detail > 1) {
    for (const s of [-1, 1]) archWindow(out, E, s * 8.1, 2, 1.3, 5.4, detail, { color: OCHRE, grid: false });
    tallWindow(out, E, 0, 6.4, 10.4, 2.4, detail, { rows: 5 });
    fbox(out, 'lime', E, -2.4, 2.4, -1.2, 4.6, -0.3, 0.5, CREAM);
    fbox(out, 'wood', E, -1.1, 1.1, 0, 3.4, 0.3, 0.58, WOOD);
  }

  // Long sides: a window in every bay between single and paired pilasters.
  const S = facade([0, 14.4], [1, 0]);
  const N = facade([0, -14.9], [-1, 0]);
  const piers = [[-2.75, 2], [5.9, 2.2], [14.6, 2], [22.95, 2.2], [31.4, 1.8], [39.9, 2], [48.7, 2.4], [50.6, 1.3]];
  const paired = [1, 3];
  for (const [F, s] of [[S, 1], [N, -1]]) {
    piers.forEach(([u, w], i) => {
      if (detail === 3 && paired.includes(i)) {
        for (const k of [-1, 1]) pilaster(out, F, s * u + k * 0.68, 1.05, 0.7, 12.5, 0.45, 3);
      } else pilaster(out, F, s * u, w, 0.7, 12.5, 0.45, detail);
      if (detail === 3) {
        fbox(out, 'lime', F, s * u - w / 2 - 0.2, s * u + w / 2 + 0.2, 13, 13.75, -0.2, 0.3, CREAM, { bottom: true });
        fbox(out, 'lime', F, s * u - w / 2, s * u + w / 2, 15.15, 16.95, -0.2, 0.2, CREAM);
      }
    });
    for (const u of [1.6, 10.35, 18.75, 27.25, 44.4]) tallWindow(out, F, s * u, 3.1, 9.1, 2.1, detail);
  }
  const SE = facade([0, 12.1], [1, 0]);
  tallWindow(out, SE, 53.4, 3.1, 9.1, 2.1, detail);
  pilaster(out, SE, 57.3, 2.6, 0.7, 12.5, 0.45, detail);
  const NE = facade([0, -10], [-1, 0]);
  tallWindow(out, NE, -53.4, 3.1, 9.1, 2.1, detail);
  pilaster(out, NE, -57.3, 2.6, 0.7, 12.5, 0.45, detail);

  porch(out, facade([36, 14.4], [1, 0]), 4.5, 5, detail);
  porch(out, facade([-3.8, 0.2], [0, 1]), 3.75, 4.3, detail);
  if (detail < 2) return;
  // Posts with urns along the eaves.
  for (const x of [0.5, 14, 27.5, 47])
    for (const z of [13.2, -13.7]) {
      const F = facade([x, z + 0.35], [1, 0]);
      fbox(out, 'stucco', F, -0.35, 0.35, 17.2, 19.4, -0.7, 0, OCHRE);
      if (detail === 3) {
        fbox(out, 'metal', F, -0.45, 0.45, 19.4, 19.55, -0.8, 0.1, METAL, { bottom: true });
        finial(out, [x, z], 19.5, 1.5, 0.28, 3, GREY, 'stone');
      }
    }
  if (detail < 3) return;
  // Small roof hoods.
  for (const x of [8, 21, 34])
    for (const [z, s] of [[8.2, 1], [-8.7, -1]]) {
      const F = facade([x, z], [s, 0]);
      const y = 24.6 - (Math.abs(z - CZ) / 14.85) * 7.35;
      const [a, b, c, d] = [F.P(-0.45, y - 0.1, 0.2), F.P(0.45, y - 0.1, 0.2), F.P(0, y + 0.95, 0.1), F.P(0, y + 0.85, -1.3)];
      tri(out, 'metal', a, b, c, DARK);
      tri(out, 'metal', c, d, a, METAL_B);
      tri(out, 'metal', b, d, c, METAL_B);
    }
}

/** West front and bell tower up to the angel. */
function tower(out, detail) {
  const W = facade([-3.8, CZ], [0, 1]);
  // Ground storey of the front.
  for (const s of [-1, 1]) {
    for (const [u, w] of [[13.5, 1.9], [8.2, 1.9], [5.4, 1.6]]) {
      pilaster(out, W, s * u, w, 0.7, 12.5, 0.5, detail);
      if (detail === 3) fbox(out, 'lime', W, s * u - w / 2 - 0.2, s * u + w / 2 + 0.2, 13, 13.75, -0.2, 0.34, CREAM, { bottom: true });
    }
    if (detail > 1) archWindow(out, W, s * 10.85, 2.1, 1.7, 5.6, detail, { color: OCHRE, grid: false, fw: 0.22 });
  }
  if (detail > 1) {
    // Attic with the curved moulding over the middle.
    const n = detail === 3 ? 6 : 2;
    const swell = [];
    for (let i = 0; i <= n; i++) swell.push([-6 + (2.6 * i) / n, 15.9 + 1.5 * Math.sin((i / n) * Math.PI * 0.5)]);
    const line = [...swell, ...swell.map(([u, y]) => [-u, y]).reverse()];
    curtain(out, W, line, 15.1, -0.3, 0.5, ['lime', CREAM], ['metal', METAL], detail === 3 ? 0.18 : 0);
  }

  // First storey: a screen as wide as five bays, with its scrolls.
  const [y1, y2] = [17.2, 28.2];
  const screen = outwardRing([[-4.4, CZ - 9.1], [-2.2, CZ - 9.1], [-2.2, CZ + 9.1], [-4.4, CZ + 9.1]]);
  extrude(out, 'stucco', screen, 14.95, 26, OCHRE, { top: false });
  extrude(out, 'stucco', square(T, 5.15), 16.5, 26, OCHRE, { top: false });
  const F1 = facade([-4.4, CZ], [0, 1]);
  const scroll = (u0, foot, pts) => pts.map(([a, b]) => [u0 + a, foot + b]);
  const low = [[0, 7.4], [0.35, 5.6], [0.9, 4.3], [1.6, 3.6], [2.3, 3.35], [3, 3.25], [3.5, 2.85], [3.8, 2.1], [3.8, 0]];
  const high = [[0, 8.2], [0.25, 6.4], [0.7, 4.9], [1.3, 3.8], [2, 3.2], [2.7, 3], [3.2, 2.5], [3.5, 1.8], [3.5, 0]];
  const sparse = (p) => (detail === 3 ? p : p.filter((_, i) => i % 2 === 0));
  for (const [r, foot, pts, depth] of [[9.1, y1, low, 1.9], [5.2, y2, high, 1.7]])
    for (const s of [-1, 1]) {
      const base = foot === y1 ? 14.95 : foot - 0.25;
      const p = scroll(r - 0.15, foot, sparse(pts)).map(([u, y], i, all) => (i + 1 < all.length ? [s * u, y] : [s * all[i - 1][0], base]));
      curtain(out, F1, s > 0 ? p : p.reverse(), base, -depth, -0.1, ['stucco', OCHRE], ['metal', METAL], detail === 3 ? 0.14 : 0);
    }
  for (const s of [-1, 1]) for (const u of [8.15, 4.7]) pilaster(out, F1, s * u, 1.45, y1 + 0.3, 26, 0.4, detail, { base: 0.8, cap: 0.9 });
  archWindow(out, F1, 0, 17.8, 2.5, 5, detail);
  aedicule(out, F1, 0, 4, 17.5, 23.9, detail, 'triangle');
  // The cornice runs round both the screen and the tower behind it.
  const both = outwardRing([[-4.4, CZ - 9.1], [-2.2, CZ - 9.1], [-2.2, CZ - 5.15], [6.05, CZ - 5.15], [6.05, CZ + 5.15], [-2.2, CZ + 5.15], [-2.2, CZ + 9.1], [-4.4, CZ + 9.1]]);
  extrude(out, 'lime', both, 25.8, y2, CREAM, { top: true, topSlot: 'metal', topColor: METAL });
  cornice(out, both, 26.6, y2, 0.85, detail);

  // Second and third storeys, alike on their four sides.
  const storey = (r, y0, capY, top, reach, window, frame) => {
    extrude(out, 'stucco', square(T, r), y0 - 0.3, top - 0.2, OCHRE, { top: false });
    for (let i = 0; i < 4; i++) {
      const F = face(T[0], T[1], r, (i / 4) * TAU);
      for (const s of [-1, 1]) {
        const u = s * (r - 0.75);
        pilaster(out, F, u, 1.2, y0, capY, 0.36, detail, { base: 0.7, cap: 0.95 });
        if (detail === 3) pilaster(out, F, u - s * 0.45, 1.5, y0, capY, 0.18, 3, { base: 0.7, cap: 0.95 });
      }
      window(F);
      frame(F);
    }
    cornice(out, square(T, r), capY, top, reach, detail);
  };
  storey(5.15, y2, 38.1, 40.9, 0.95, (F) => archWindow(out, F, 0, 30, 2.1, 4.9, detail), (F) => aedicule(out, F, 0, 3.6, 28.9, 35.2, detail, 'flat'));
  extrude(out, 'stucco', square(T, 5), 40.6, 43.4, OCHRE, { top: false });
  if (detail > 1) cornice(out, square(T, 5), 42.8, 43.4, 0.35, 2);
  storey(4.75, 43.3, 49.7, 51.2, 0.95, (F) => archWindow(out, F, 0, 43.6, 2.1, 4, detail, { color: DARK, grid: false }), (F) => aedicule(out, F, 0, 3.5, 43.4, 47.8, detail, 'broken'));

  // Gilded roof turning from square to octagon, with the four clocks.
  const bell = [[51.1, 5.75, 0.7], [51.9, 5.3, 0.9], [52.8, 4.9, 1.1], [53.9, 4.65, 1.35], [55.1, 4.4, 1.6], [56.2, 4.05, 1.8], [57.2, 3.55, 1.85], [58.2, 3.05, 1.75]].filter((_, i) => detail === 3 || [0, 2, 4, 6, 7].includes(i));
  shell(out, 'gold', bell.map(([y, a, k]) => at(cut(T, a, k), y)), (i) => (i % 2 ? GILT : GOLD));
  for (let i = 0; i < 4; i++) {
    const F = face(T[0], T[1], 5.35, (i / 4) * TAU);
    if (detail < 2) {
      pane(out, 'stone', F, -1.6, 1.6, 51.4, 55.6, 0, GREY);
      pane(out, 'glass', F, -1, 1, 52.7, 54.8, 0.12, DARK);
      quad4(out, 'gold', F.P(-1.6, 55.6, 0), F.P(1.6, 55.6, 0), F.P(1.6, 55.6, -1.3), F.P(-1.6, 55.6, -1.3), GOLD);
      continue;
    }
    const plate = [[-1.95, 52.3], [-1.6, 53], [-1.5, 54.6], [-1.2, 55.5], [-0.6, 56], [0, 56.15], [0.6, 56], [1.2, 55.5], [1.5, 54.6], [1.6, 53], [1.95, 52.3]];
    curtain(out, F, detail === 3 ? plate : plate.filter((_, k) => k % 2 === 0), 51.15, -1.7, 0, ['stone', GREY], ['gold', GOLD], detail === 3 ? 0.16 : 0);
    const dial = Array.from({ length: detail === 3 ? 20 : 8 }, (_, k, n = detail === 3 ? 20 : 8) => [1.12 * Math.cos((k / n) * TAU), 1.12 * Math.sin((k / n) * TAU)]);
    fan(out, 'glass', dial.map(([a, b]) => F.P(a, 53.9 + b, 0.08)), DARK);
    if (detail === 3) {
      for (let k = 0; k < 20; k++) {
        const [a, b] = [dial[k], dial[(k + 1) % 20]];
        const p = ([x, y], q, d) => F.P(x * q, 53.9 + y * q, d);
        quad4(out, 'stone', p(a, 1, 0.2), p(a, 1.2, 0.2), p(b, 1.2, 0.2), p(b, 1, 0.2), GREY_B);
        quad4(out, 'stone', p(a, 1.2, 0.2), p(a, 1.2, -0.1), p(b, 1.2, -0.1), p(b, 1.2, 0.2), GREY_B);
      }
      for (let k = 0; k < 12; k++) {
        const t = (k / 12) * TAU;
        const [a, b] = [0.88 * Math.cos(t), 53.9 + 0.88 * Math.sin(t)];
        pane(out, 'gold', F, a - 0.08, a + 0.08, b - 0.1, b + 0.1, 0.14, GOLD);
      }
      quad4(out, 'gold', F.P(-0.06, 53.8, 0.15), F.P(0.06, 53.8, 0.15), F.P(0.06, 54.7, 0.15), F.P(-0.06, 54.7, 0.15), GOLD);
      quad4(out, 'gold', F.P(-0.1, 53.84, 0.16), F.P(-0.04, 53.96, 0.16), F.P(-0.55, 53.62, 0.16), F.P(-0.6, 53.52, 0.16), GOLD);
    }
  }
  if (detail > 1)
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      // Carved heads on the corners.
      const c = [T[0] + sx * 5.35, T[1] + sz * 5.35];
      if (detail === 3) sphere(out, 'stone', [c[0], 52.1, c[1]], [0.62, 0.85, 0.62], GREY, 8, 6);
      else lathe(out, 'stone', c, [[51.2, 0.6, 0.6], [52.7, 0.4, 0.4]], 4, GREY);
    }

  // Belfry octagon in grey stone with its bells.
  const [b0, b1] = [58, 64.2];
  extrude(out, 'stone', ring8(T, 3.2), b0 - 0.5, 59.5, GREY, { topColor: GREY_B });
  if (detail < 3) extrude(out, 'stone', ring8(T, 3), 59.2, b1, GREY, { top: false });
  for (let i = 0; i < 8; i++) {
    const F = face(T[0], T[1], 3, (i / 8) * TAU);
    if (detail < 3) {
      pane(out, 'glass', F, -0.62, 0.62, 59.75, 62.6, 0.13, DARK);
      if (detail === 2) strip(out, 'stone', F, -1.35, -0.85, 59.4, 63.3, -0.2, 0.25, GREY_B);
      continue;
    }
    const s = 3 * Math.tan(Math.PI / 8);
    for (const k of [-1, 1]) {
      fbox(out, 'stone', F, ...(k < 0 ? [-s, -0.62] : [0.62, s]), 59.3, 63.9, -0.55, 0, GREY);
      fbox(out, 'stone', F, ...(k < 0 ? [-s - 0.1, -s + 0.42] : [s - 0.42, s + 0.1]), 59.3, 63.4, -0.2, 0.22, GREY_B);
    }
    const arc = archPts(0.62, 0.62, 8);
    for (let j = 0; j < 8; j++) {
      const [a, b] = [arc[j], arc[j + 1]];
      quad4(out, 'stone', F.P(a[0], 62 + a[1], 0), F.P(b[0], 62 + b[1], 0), F.P(b[0], 63.9, 0), F.P(a[0], 63.9, 0), GREY);
      quad4(out, 'stone', F.P(b[0], 62 + b[1], -0.55), F.P(a[0], 62 + a[1], -0.55), F.P(a[0], 63.9, -0.55), F.P(b[0], 63.9, -0.55), GREY);
      quad4(out, 'stone', F.P(a[0], 62 + a[1], -0.55), F.P(b[0], 62 + b[1], -0.55), F.P(b[0], 62 + b[1], 0), F.P(a[0], 62 + a[1], 0), GREY_B);
    }
    archivolt(out, 'stone', F, 0, 62, arc, archPts(0.84, 0.84, 8), 0.12, -0.05, GREY_B);
    const [x, , z] = F.P(0, 0, -1);
    lathe(out, 'gold', [x, z], [[60.7, 0.55, 0.55], [60.85, 0.48, 0.48], [61.3, 0.32, 0.32], [61.6, 0.26, 0.26], [61.75, 0.08, 0.08], [63.8, 0.06, 0.06]], 10, rgb('6b5a3a'), { capBottom: true });
  }
  if (detail === 3) {
    extrude(out, 'stone', ring8(T, 0.9), 59.3, 63.9, DARK, { top: false });
    extrude(out, 'stone', ring8(T, 3), 63.6, 64.4, GREY, { bottom: true });
  }
  cornice(out, ring8(T, 3), 63.4, b1, 0.6, detail, { slot: 'stone', color: GREY, top: GREY_B });
  // Gilded cap, pale lantern and the spire.
  const cap = [[64.1, 3.65], [64.8, 3.3], [65.8, 3.05], [67.2, 2.8], [68.3, 2.5], [69.1, 2.05], [69.7, 1.6]].filter((_, i) => detail === 3 || i % 2 === 0);
  shell(out, 'gold', cap.map(([y, a]) => at(ring8(T, a), y)), (i) => (i % 2 ? GILT : GOLD));
  extrude(out, 'lime', ring8(T, 1.7), 69.3, 74.1, WHITE, { top: false });
  if (detail > 1) mould(out, 'lime', ring8(T, 1.7), [[69.4, -0.2], [69.4, 0.22], [70.3, 0.22], [70.4, -0.2]], WHITE);
  for (let i = 0; i < 8; i++) archWindow(out, face(T[0], T[1], 1.7, (i / 8) * TAU), 0, 70.7, 0.7, 2.2, detail === 3 ? 2 : detail, { color: DARK });
  cornice(out, ring8(T, 1.7), 73.4, 74.2, 0.4, detail === 3 ? 2 : detail, { color: WHITE });
  shell(out, 'gold', [[74, 2.15], [74.5, 2.05], [75.1, 1.78], [95, 1.05], [114.7, 0.32]].map(([y, a]) => at(ring8(T, a), y)), (i) => (i % 2 ? GILT : GOLD), true);
  if (detail === 3) mould(out, 'gold', ring8(T, 1.8), [[74.3, -0.2], [74.3, 0.36], [74.55, 0.36], [74.6, -0.2]], GILT);

  // Ball, cross and the angel that turns with the wind.
  if (detail === 3) sphere(out, 'gold', [T[0], 115.35, T[1]], [0.85, 0.85, 0.85], GOLD, 16, 10);
  else lathe(out, 'gold', T, [[114.6, 0.4, 0.4], [115.35, 0.85, 0.85], [116.1, 0.4, 0.4]], detail > 1 ? 8 : 5, GOLD);
  const A = facade(T, [0, 1]);
  const t = detail === 3 ? 0.13 : 0.18;
  fbox(out, 'gold', A, -t, t, 115.9, 122.5, -t, t, GOLD);
  for (const s of [-1, 1]) fbox(out, 'gold', A, ...(s < 0 ? [-1.25, -t] : [t, 1.25]), 120.8, 120.8 + 2 * t, -t, t, GOLD, { bottom: true });
  if (detail < 2) {
    lathe(out, 'gold', [T[0] + 0.45, T[1]], [[116.2, 0.55, 0.5], [118.4, 0.5, 0.5], [119.4, 0.2, 0.2]], 4, GOLD);
    return;
  }
  const n = detail === 3 ? [12, 8] : [6, 4];
  lathe(out, 'gold', [T[0] + 0.5, T[1]], [[116.1, 0.62, 0.5], [117, 0.5, 0.42], [117.8, 0.36, 0.34], [118.6, 0.42, 0.42], [119, 0.12, 0.12]], n[0], GOLD, { capBottom: true });
  sphere(out, 'gold', [T[0] + 0.42, 119.3, T[1]], [0.26, 0.32, 0.26], GOLD, ...n);
  for (const s of [-1, 1]) {
    // Wings swept back from the shoulders.
    const root = [T[0] + 0.75, 118.5, T[1] + s * 0.25];
    const p = [root, [T[0] + 1.35, 120.1, T[1] + s * 1.2], [T[0] + 1.95, 120.2, T[1] + s * 1.85], [T[0] + 2.05, 119.2, T[1] + s * 1.75], [T[0] + 1.35, 117.9, T[1] + s * 0.85]];
    const q = p.map(([x, y, z]) => [x + 0.14, y - 0.05, z - s * 0.12]);
    const ends = s > 0 ? [p, [q[0], ...q.slice(1).reverse()]] : [[p[0], ...p.slice(1).reverse()], q];
    for (const f of ends) for (const k of [1, 2, 3]) tri(out, 'gold', f[0], f[k], f[k + 1], GOLD);
    for (let k = 0; k < 5; k++) {
      const m = (k + 1) % 5;
      const f = [p[k], p[m], q[m], q[k]];
      quad4(out, 'gold', ...(s > 0 ? f.reverse() : f), GOLD);
    }
  }
}

/** The small dome over the altar. */
function drum(out, detail) {
  const c = DRUM;
  const r8 = ring8(c, 5.05);
  const round = (rows, slot, color, sides = [8, 12, 16, 32][detail]) => lathe(out, slot, c, rows.map(([y, r]) => [y, r, r]), sides, color, { capTop: false, rotation: TAU / 16 });
  extrude(out, 'stucco', r8, 17.5, 33, OCHRE, { top: false });
  if (detail > 1) mould(out, 'lime', r8, [[24.4, -0.3], [24.5, 0.32], [24.8, 0.32], [24.9, -0.3]], CREAM);
  for (let i = 0; i < 8; i++) {
    const F = face(c[0], c[1], 5.05, (i / 8) * TAU);
    const s = 5.05 * Math.tan(Math.PI / 8);
    if (detail > 1) for (const k of [-1, 1]) pilaster(out, F, k * (s - 0.3), 0.7, 24.9, 31.4, 0.24, detail, { base: 0, cap: 0.6 });
    if (detail === 3) for (const k of [-1, 1]) fbox(out, 'lime', F, k * (s - 0.3) - 0.4, k * (s - 0.3) + 0.4, 18, 24.4, -0.2, 0.2, CREAM);
    tallWindow(out, F, 0, 25.7, 29.8, 1.9, detail, { hood: 'segment', rows: 6 });
  }
  const cor = detail === 3 ? [[31.3, 4.8], [31.4, 5.75], [31.9, 5.75], [32, 6], [32.6, 6.05], [32.7, 6.45], [33.1, 6.5]] : detail === 2 ? [[31.3, 4.8], [31.9, 5.75], [32.7, 6.4], [33.1, 6.5]] : [[31.3, 4.8], [32.7, 6.5], [33.1, 6.5]];
  round(cor, 'lime', CREAM);
  // Metal dome over a flared skirt.
  const rows = [[33.1, 6.7], [33.35, 6.7], [33.9, 6.1], [34.7, 5.55], [35.8, 5.3], [36.8, 5], [37.8, 4.45], [38.7, 3.65], [39.5, 2.65], [40.1, 1.5]];
  round([[33.05, 6.2], ...rows].filter((_, i) => detail === 3 || i % 2 === 0 || i === 10), 'metal', METAL);
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const F = face(c[0], c[1], 5.75, (i / 8) * TAU + TAU / 16);
      const top = [[-0.95, 36.3], [-0.6, 36.95], [0, 37.2], [0.6, 36.95], [0.95, 36.3]];
      curtain(out, F, detail === 3 ? top : top.filter((_, k) => k % 2 === 0), 33.9, -1.6, 0, ['lime', CREAM], ['metal', METAL], detail === 3 ? 0.14 : 0);
      const n = detail === 3 ? 14 : 6;
      fan(out, 'glass', Array.from({ length: n }, (_, k) => F.P(0.6 * Math.cos((k / n) * TAU), 35.5 + 0.6 * Math.sin((k / n) * TAU), 0.07)), DARK);
      finial(out, F.P(0, 0, -0.5).filter((_, k) => k !== 1), 37, 1, 0.24, detail);
      if (detail < 3) continue;
      // Gilded drops down the ribs.
      const R = face(c[0], c[1], 0, (i / 8) * TAU);
      for (const [y, r] of [[36.5, 5.05], [37.5, 4.55], [38.4, 3.85], [39.2, 2.95]]) {
        const [x, , z] = R.P(0, 0, r);
        sphere(out, 'gold', [x, y, z], [0.24, 0.42, 0.24], GOLD, 6, 5);
      }
    }
  // Stone lantern and gilded onion.
  extrude(out, 'stone', ring8(c, 1.55), 39.6, 43.4, GREY, { top: false });
  for (let i = 0; i < 8; i++) archWindow(out, face(c[0], c[1], 1.55, (i / 8) * TAU), 0, 40.7, 0.62, 2, detail === 3 ? 2 : detail, { color: DARK });
  if (detail > 1) mould(out, 'stone', ring8(c, 1.55), [[42.9, -0.2], [43.1, 0.35], [43.45, 0.35], [43.5, -0.5]], GREY_B);
  onion(out, c, 43.3, 47.6, 1.95, detail);
  cross(out, c, 47.9, 0.42, 51, detail);
}

/** A cloister-vault dome on a square of half-width `a`: brown slate, gilded ribs. */
function vaultDome(out, c, profile, k, detail, ribs) {
  const rows = profile.map(([y, a]) => at(cut(c, a, a * k), y));
  shell(out, 'slate', rows, (i) => (i % 2 ? SLATE : DOME), true);
  if (!ribs) return;
  for (let i = 0; i < 4; i++) {
    const F = face(c[0], c[1], 0, (i / 4) * TAU);
    for (const s of [-1, 1])
      for (let j = 0; j + 1 < profile.length; j++) {
        const [[ya, a], [yb, b]] = [profile[j], profile[j + 1]];
        const [w, lift] = [ribs.w / 2, ribs.lift];
        const p = (y, r, e, d) => F.P(s * r * ribs.at + e * w, y + d * 0.6, r + d);
        quad4(out, 'gold', p(ya, a, -1, lift), p(ya, a, 1, lift), p(yb, b, 1, lift), p(yb, b, -1, lift), GILT);
        if (detail < 3) continue;
        quad4(out, 'gold', p(ya, a, -1, -0.2), p(ya, a, -1, lift), p(yb, b, -1, lift), p(yb, b, -1, -0.2), GILT);
        quad4(out, 'gold', p(ya, a, 1, lift), p(ya, a, 1, -0.2), p(yb, b, 1, -0.2), p(yb, b, 1, lift), GILT);
      }
  }
}

/** The gallery along the north side and the grey stone chapel front with its little dome. */
function gallery(out, detail) {
  const body = outwardRing([[42.7, -20.5], [42.7, -14.95], [40, -14.95], [40, -34.1], [52.2, -34], [65.7, -34.5], [65.7, -26.6], [76, -26.6], [76, -20.5]]);
  extrude(out, 'stucco', body, -1.2, 8, PALE, { topSlot: 'metal', topColor: METAL });
  cornice(out, body, 6.9, 7.8, 0.5, detail, { color: PALE_B });
  const front = outwardRing([[31.8, -34.1], [40.3, -34.1], [40.3, -14.95], [31.8, -14.95]]);
  extrude(out, 'stone', front, -1.2, 9.2, GREY, { topSlot: 'metal', topColor: METAL_B });
  if (detail > 1) mould(out, 'stone', front, [[8, -0.3], [8.2, 0.45], [8.6, 0.5], [8.65, -0.3]], GREY_B);
  const W = facade([31.8, CHAPEL[1]], [0, 1]);
  // Parapet over the gallery and the pedimented door in the grey front.
  if (detail > 1) {
    for (const s of [-1, 1]) fbox(out, 'stone', W, ...(s < 0 ? [-9.6, -3.6] : [3.6, 9.5]), 8.6, 9.8, -0.5, 0.12, GREY);
    fbox(out, 'stone', W, -3.6, 3.6, -1.2, 8.7, -0.5, 0.55, GREY);
    const p = [[-4, 8.7], [0, 10.5], [4, 8.7]];
    curtain(out, W, p, 8.65, -0.5, 0.75, ['stone', GREY], ['metal', METAL_B], detail === 3 ? 0.18 : 0);
    fbox(out, 'stone', W, -4, 4, 8.1, 8.7, -0.4, 0.95, GREY_B, { bottom: true });
    for (const s of [-1, 1]) {
      const [x, , z] = W.P(s * 2.7, 0, 0.85);
      lathe(out, 'stone', [x, z], [[-1.2, 0.5, 0.5], [0.8, 0.5, 0.5], [0.85, 0.4, 0.4], [7.5, 0.34, 0.34], [7.6, 0.5, 0.5], [8.15, 0.5, 0.5]], detail === 3 ? 14 : 7, GREY, { capTop: false });
      archWindow(out, W, s * 6.6, 2.1, 1.7, 4.4, detail, { frame: GREY_B, slot: 'stone' });
    }
    archWindow(out, { ...W, P: (u, y, d = 0) => W.P(u, y, d + 0.55) }, 0, 0.3, 2.1, 6, detail, { color: WOOD, frame: GREY_B, slot: 'stone', grid: false, sill: false });
  }
  const c = CHAPEL;
  extrude(out, 'stone', square(c, 3.9), 8.8, 10, GREY, { topColor: GREY_B });
  vaultDome(out, c, [[9.9, 3.7], [10.8, 3.6], [11.8, 3.15], [12.7, 2.35], [13.3, 1.4], [13.6, 0.5]].filter((_, i) => detail === 3 || i % 2 === 0 || i === 5), 0.32, detail);
  if (detail > 1) {
    // Gilded corners, band and oval lights.
    for (let i = 0; i < 4; i++) {
      const F = face(c[0], c[1], 0, (i / 4) * TAU + TAU / 8);
      const rows = [[9.95, 4.7], [10.8, 4.45], [11.8, 3.85], [12.7, 2.85], [13.35, 1.65]];
      for (let j = 0; j + 1 < rows.length; j++) {
        const [[ya, a], [yb, b]] = [rows[j], rows[j + 1]];
        strip(out, 'gold', { ...F, P: (u, y, d = 0) => F.P(u, y === 0 ? ya : yb, d + (y === 0 ? a : b)) }, -0.5, 0.5, 0, 1, -0.5, 0, GOLD);
      }
      const G = face(c[0], c[1], 3.62, (i / 4) * TAU);
      fbox(out, 'gold', G, -3.3, 3.3, 10.75, 11, -0.5, 0.16, GOLD, { bottom: true });
      const n = detail === 3 ? 14 : 6;
      const oval = (q) => Array.from({ length: n }, (_, k) => [q * 0.95 * Math.cos((k / n) * TAU), q * 0.62 * Math.sin((k / n) * TAU)]);
      fan(out, 'gold', oval(1.25).map(([a, b]) => G.P(a, 11 + b, 0.24)), GOLD);
      fan(out, 'glass', oval(1).map(([a, b]) => G.P(a, 11 + b, 0.32)), GLASS);
      if (detail === 3)
        for (let k = 0; k < n; k++) {
          const [a, b] = [oval(1.25)[k], oval(1.25)[(k + 1) % n]];
          quad4(out, 'gold', G.P(a[0], 11 + a[1], 0.24), G.P(a[0], 11 + a[1], -0.6), G.P(b[0], 11 + b[1], -0.6), G.P(b[0], 11 + b[1], 0.24), GOLD);
        }
    }
    cross(out, c, 13.75, 0.35, 15.6, detail, 0.3);
  }
  if (detail < 3) return;
  // Windows of the gallery on the court and the garden.
  const S = facade([0, -20.5], [1, 0]);
  for (let x = 45.2; x < 74; x += 3.6) tallWindow(out, S, x, 2.4, 5.4, 1.2, 3, { frame: PALE_B, hood: 'none', rows: 4, cols: 2 });
  const N = facade([0, -34.05], [-1, 0]);
  for (let x = 43; x < 52; x += 3.6) tallWindow(out, N, -x, 2.4, 5.4, 1.2, 3, { frame: PALE_B, hood: 'none', rows: 4, cols: 2 });
}

/** Grand Ducal burial vault. */
function vault(out, detail) {
  // Lower storey: the hall, a projecting middle to the west and the altar bay to the east.
  const low = outwardRing([[78.2, -14.7], [107.6, -14.7], [109.7, -16.8], [109.7, -32.5], [107.6, -34.6], [78.2, -34.6], [78.2, -30.6], [75.5, -30.6], [75.5, -18.7], [78.2, -18.7]]);
  extrude(out, 'stucco', low, -1.2, 12, PALE, { topSlot: 'metal', topColor: METAL });
  mould(out, 'stone', low, detail > 1 ? [[-1.2, 0.35], [1.5, 0.35], [1.75, 0.2], [1.8, -0.3]] : [[-1.2, 0.3], [1.7, 0.3], [1.75, -0.3]], GREY);
  if (detail > 1) mould(out, 'lime', low, [[9.7, -0.3], [9.75, 0.16], [10, 0.16], [10.05, -0.3]], PALE_B);
  cornice(out, low, 10.9, 12, 0.75, detail, { color: PALE_B });
  if (detail > 1) {
    const rail = grow(low, -0.45);
    extrude(out, 'lime', rail, 11.9, 12.95, PALE_B, { holes: [grow(low, -0.95)] });
    if (detail === 3) mould(out, 'metal', rail, [[12.85, -0.25], [12.85, 0.12], [13.05, 0.12], [13.1, -0.25]], METAL);
  }
  const front = (F, w, open = true) => {
    // A segmental pediment on two columns over a tall arched window and a door; the gallery runs into
    // the west one, which has neither.
    if (detail < 2) {
      const p = [[-w, 12], [-w * 0.6, 13.6], [0, 14.2], [w * 0.6, 13.6], [w, 12]];
      fbox(out, 'stucco', F, -w, w, -1.2, 12.05, -0.6, 0.7, PALE);
      curtain(out, F, p, 11.9, -2, 0.75, ['stucco', PALE], ['metal', METAL]);
      if (open) pane(out, 'glass', F, -1.2, 1.2, 3.6, 9, 0.84, GLASS);
      return;
    }
    const reach = open ? 1.5 : 0.4;
    fbox(out, 'stucco', F, -w + 0.3, w - 0.3, -1.2, 11, -0.6, open ? 0.5 : 0.25, PALE);
    const G = { ...F, P: (u, y, d = 0) => F.P(u, y, d + 0.5) };
    if (open) {
      archWindow(out, G, 0, 3.6, 2.4, 5.4, detail, { frame: PALE_B });
      fbox(out, 'wood', G, -0.85, 0.85, 0, 2.6, -0.2, 0.12, WOOD);
    }
    for (const s of open ? [-1, 1] : []) {
      const [x, , z] = F.P(s * 3, 0, 1.15);
      fbox(out, 'stone', F, s * 3 - 0.75, s * 3 + 0.75, -1.2, 2.2, -0.3, 1.85, GREY);
      lathe(out, 'stone', [x, z], [[2.1, 0.62, 0.62], [2.5, 0.62, 0.62], [2.6, 0.5, 0.5], [9.4, 0.42, 0.42], [9.5, 0.6, 0.6], [10.1, 0.62, 0.62]], detail === 3 ? 16 : 7, GREY, { capTop: false });
      fbox(out, 'lime', F, s * 3 - 0.85, s * 3 + 0.85, 10, 11.9, -0.3, 1.95, PALE_B, { bottom: true });
    }
    const n = detail === 3 ? 12 : 6;
    const arc = archPts(w, 2.3, n);
    curtain(out, F, arc.map(([u, y]) => [u, 11.9 + y]), 11.85, -2, reach, ['stucco', PALE], ['metal', METAL], detail === 3 ? 0.4 : 0);
    if (detail === 3) {
      archivolt(out, 'lime', F, 0, 11.9, archPts(w - 0.75, 1.65, n), archPts(w - 0.1, 2.2, n), reach + 0.22, reach - 0.1, PALE_B);
      if (!open) return archWindow(out, { ...F, P: (u, y, d = 0) => F.P(u, y, d + 0.4) }, 0, 12.05, 1.6, 1.4, 2);
      const disc = (r, d, slot, color) => fan(out, slot, Array.from({ length: 16 }, (_, k) => F.P(r * Math.cos((k / 16) * TAU), 10.9 + r * Math.sin((k / 16) * TAU), d)), color);
      disc(1.05, 0.62, 'gold', GILT);
      disc(0.85, 0.7, 'glass', SAINT);
    }
  };
  const S = facade([V[0], -14.7], [1, 0]);
  const E = facade([109.7, V[1]], [0, -1]);
  const W = facade([75.5, V[1]], [0, 1]);
  const N = facade([V[0], -34.6], [-1, 0]);
  front(S, 4.2);
  front(E, 4.2);
  front(W, 4.2, false);
  // Windows and pilasters beside the fronts.
  const bay = (F, u) => tallWindow(out, F, u, 3, 6.6, 1.5, detail, { frame: PALE_B, hood: 'segment', rows: 6, cols: 3 });
  for (const [F, s] of [[S, 1], [N, -1]]) {
    for (const u of [-11.2, -6.6, 6.6, 11.2]) bay(F, s * u);
    if (detail > 1) for (const u of [-14.2, -13, -8.9, -4.9, 4.9, 8.9, 13]) pilaster(out, F, s * u, 0.95, 1.7, 9.75, 0.26, detail, { base: 0, cap: 0.5, color: PALE_B, grey: METAL_B });
  }
  bay(N, 0);
  if (detail > 1) for (const s of [-1, 1]) for (const u of [5.2, 7.2]) pilaster(out, E, s * u, 0.95, 1.7, 9.75, 0.26, detail, { base: 0, cap: 0.5, color: PALE_B, grey: METAL_B });

  // Upper storey, its attic and the corner urns.
  const up = cut(V, 9.5, 2.1);
  extrude(out, 'stucco', up, 11.7, 18.3, PALE, { topSlot: 'metal', topColor: COPPER });
  cornice(out, up, 16.1, 17.1, 0.6, detail, { color: PALE_B });
  if (detail > 1) {
    mould(out, 'lime', up, [[17.9, -0.2], [17.95, 0.2], [18.3, 0.25], [18.4, -0.4]], PALE_B);
    for (let i = 0; i < 4; i++) {
      const F = face(V[0], V[1], 9.5, (i / 4) * TAU);
      for (const u of [-6.8, -5.4, -2.6, 2.6, 5.4, 6.8]) pilaster(out, F, u, 0.8, 12.6, 16.2, 0.24, detail, { base: 0, cap: 0.45, color: PALE_B, grey: METAL_B });
      if (detail === 3)
        for (const u of [-4, 0, 4]) {
          fbox(out, 'lime', F, u - 0.95, u + 0.95, 15.3, 15.6, -0.1, 0.3, METAL_B, { bottom: true });
          fbox(out, 'lime', F, u - 0.85, u + 0.85, 13.3, 15.1, -0.1, 0.12, PALE_B, { bottom: true });
        }
      const D = face(V[0], V[1], 12.7, (i / 4) * TAU + TAU / 8);
      const [x, , z] = D.P(0, 0, 0);
      fbox(out, 'lime', D, -0.55, 0.55, 11.9, 12.9, -0.55, 0.55, PALE_B);
      finial(out, [x, z], 12.85, 2.1, 0.62, detail, GREY, 'stone');
    }
  }
  // Slate dome with four stone lucarnes.
  const prof = [[18.2, 9.55], [19.4, 9.45], [20.7, 9.1], [22, 8.45], [23.3, 7.5], [24.5, 6.25], [25.5, 4.9], [26.4, 3.2]].filter((_, i) => detail === 3 || i % 2 === 0 || i === 7);
  if (detail > 1) mould(out, 'slate', cut(V, 9.55, 2.1), [[18.15, -0.4], [18.15, 0.45], [18.5, 0.4], [18.9, -0.25]], COPPER);
  vaultDome(out, V, prof, 0.24, detail, { at: 0.33, w: 0.62, lift: detail === 3 ? 0.16 : 0.2 });
  for (let i = 0; i < 4; i++) {
    const F = face(V[0], V[1], 9.55, (i / 4) * TAU);
    const top = [[-1.75, 23.3], [0, 24.4], [1.75, 23.3]];
    fbox(out, 'stone', F, -1.45, 1.45, 19.3, 23.35, -2.6, 0, GREY, { bottom: true });
    curtain(out, F, top, 23.2, -4.2, 0.12, ['stone', GREY], ['slate', COPPER], detail === 3 ? 0.16 : 0);
    if (detail < 2) {
      pane(out, 'glass', F, -0.75, 0.75, 20.3, 22.7, 0.13, GLASS);
      continue;
    }
    const n = detail === 3 ? 18 : 8;
    const oval = (q) => Array.from({ length: n }, (_, k) => [q * 0.82 * Math.cos((k / n) * TAU), 21.5 + q * 1.15 * Math.sin((k / n) * TAU)]);
    fan(out, 'glass', oval(1).map(([a, b]) => F.P(a, b, 0.08)), GLASS);
    if (detail < 3) continue;
    const [p, q] = [oval(1), oval(1.32).map(([a, b]) => [a, b])];
    for (let k = 0; k < n; k++) {
      const m = (k + 1) % n;
      quad4(out, 'stone', F.P(...p[k], 0.24), F.P(...q[k], 0.24), F.P(...q[m], 0.24), F.P(...p[m], 0.24), GREY_B);
      quad4(out, 'stone', F.P(...q[k], 0.24), F.P(...q[k], -0.1), F.P(...q[m], -0.1), F.P(...q[m], 0.24), GREY_B);
    }
    pane(out, 'glass', F, -0.05, 0.05, 20.4, 22.6, 0.13, METAL_B);
    pane(out, 'glass', F, -0.8, 0.8, 21.45, 21.55, 0.13, METAL_B);
  }
  // Plinth, lantern, gilded cap, neck and onion.
  extrude(out, 'slate', square(V, 3.65), 25.7, 27.2, COPPER);
  if (detail > 1) mould(out, 'gold', square(V, 3.65), [[26.5, -0.2], [26.55, 0.16], [27, 0.16], [27.05, -0.2]], GILT);
  if (detail > 1) for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) finial(out, [V[0] + sx * 3.15, V[1] + sz * 3.15], 27.1, 2, 0.45, detail);
  const lantern = cut(V, 2.75, 1.05);
  extrude(out, 'stucco', lantern, 26.9, 32.2, PALE, { top: false });
  for (let i = 0; i < 4; i++) {
    const F = face(V[0], V[1], 2.75, (i / 4) * TAU);
    archWindow(out, F, 0, 28.3, 1.4, 3.2, detail === 3 ? 3 : detail, { frame: PALE_B, fw: 0.2 });
    if (detail > 1) for (const s of [-1, 1]) pilaster(out, F, s * 1.35, 0.5, 27.2, 31.6, 0.28, detail, { base: 0, cap: 0.5, color: PALE_B, grey: METAL_B });
    if (detail === 3) archivolt(out, 'lime', F, 0, 32.2, archPts(1.15, 0.45, 8), archPts(1.65, 0.95, 8), 0.6, -0.4, METAL_B, -0.2);
  }
  cornice(out, lantern, 31.6, 32.4, 0.5, detail, { color: PALE_B });
  const dome = [[32.3, 2.95], [32.8, 2.9], [33.6, 2.85], [34.5, 2.55], [35.3, 2.05], [36, 1.4], [36.5, 1.15]].filter((_, i) => detail === 3 || i % 2 === 0);
  shell(out, 'gold', dome.map(([y, a]) => at(cut(V, a, a * 0.42), y)), (i) => (i % 2 ? GILT : GOLD));
  if (detail > 1)
    for (let i = 0; i < 4; i++) {
      const F = face(V[0], V[1], 3, (i / 4) * TAU);
      const n = detail === 3 ? 14 : 6;
      const disc = (r) => Array.from({ length: n }, (_, k) => [r * Math.cos((k / n) * TAU), 34 + r * Math.sin((k / n) * TAU)]);
      const [p, q] = [disc(0.5), disc(0.78)];
      fan(out, 'glass', p.map((v) => F.P(...v, 0.1)), DARK);
      for (let k = 0; k < n; k++) {
        const m = (k + 1) % n;
        quad4(out, 'gold', F.P(...p[k], 0.14), F.P(...q[k], 0.14), F.P(...q[m], 0.14), F.P(...p[m], 0.14), GOLD);
        quad4(out, 'gold', F.P(...q[k], 0.14), F.P(...q[k], -0.8), F.P(...q[m], -0.8), F.P(...q[m], 0.14), GOLD);
      }
    }
  lathe(out, 'gold', V, (detail > 1 ? [[36.3, 1.3], [36.9, 0.95], [37.8, 0.85], [38, 1.15], [38.5, 1.2]] : [[36.3, 1.2], [38.5, 1]]).map(([y, r]) => [y, r, r]), detail === 3 ? 16 : 7, GOLD, { capTop: false });
  onion(out, V, 38.3, 42.9, 1.7, detail);
  cross(out, V, 43.3, 0.48, 46.6, detail);
}

/** The whole group from afar, of closed plain solids. */
function skyline(out) {
  const box = (slot, ring, y0, y1, color, o) => extrude(out, slot, ring, y0, y1, color, o);
  const lip = (ring, y0, y1, d, color = CREAM, slot = 'lime') => mould(out, slot, ring, [[y0, -0.3], [y1, d], [y1 + 0.05, -0.3]], color);
  const windows = (F, us, y0, y1, w) => us.forEach((u) => pane(out, 'glass', F, u - w / 2, u + w / 2, y0, y1, 0.16, GLASS));
  // Nave with its roof and east gable.
  box('stucco', NAVE, -1.2, 17.3, OCHRE, { topSlot: 'metal', topColor: METAL });
  lip(NAVE, 13.4, 15, 1.1);
  const slope = (z) => 24.6 - (Math.abs(z - CZ) / 14.7) * 7.4;
  for (const [x0, x1, z0, z1] of [[-3.7, 51.2, -14.8, 14.3], [51.1, 58.6, -9.95, 12.05]]) {
    const p = [[z1, 17], [z1, slope(z1)], [CZ, 24.6], [z0, slope(z0)], [z0, 17]];
    for (let i = 0; i < 4; i++) {
      const flat = i === 1 || i === 2;
      if (flat || x0 > 0) quad4(out, flat ? 'metal' : 'stucco', [x0, p[i][1], p[i][0]], [x1, p[i][1], p[i][0]], [x1, p[i + 1][1], p[i + 1][0]], [x0, p[i + 1][1], p[i + 1][0]], flat ? METAL : OCHRE);
    }
    const end = (x) => p.slice(1, 4).map(([z, y]) => [x, y, z]);
    if (x0 < 0) tri(out, 'stucco', ...end(x1).reverse(), OCHRE);
    if (x0 < 0) tri(out, 'stucco', ...end(x0), OCHRE);
  }
  curtain(out, facade([59.1, 1.05], [0, -1]), [[-11, 16.8], [-11, 19.4], [-7, 21.5], [-3.6, 27.1], [3.6, 27.1], [7, 21.5], [11, 19.4], [11, 16.8]], 16.8, -1.25, -0.05, ['stucco', OCHRE], ['metal', METAL]);
  const S = facade([0, 14.4], [1, 0]);
  windows(S, [1.6, 10.35, 18.75, 27.25, 44.4], 3.1, 9.1, 2.3);
  windows(facade([0, -14.9], [-1, 0]), [-1.6, -14.5, -27.25], 3.1, 9.1, 2.6);
  for (const u of [-2.6, 5.9, 14.6, 22.95, 31.4, 39.9, 49.4]) pane(out, 'lime', S, u - 1, u + 1, 0.7, 13.6, 0.12, CREAM);
  const W = facade([-3.8, CZ], [0, 1]);
  for (const u of [-13.3, -7.2, 7.2, 13.3]) pane(out, 'lime', W, u - 1, u + 1, 0.7, 13.6, 0.12, CREAM);
  for (const [F, w, d] of [[facade([36, 14.4], [1, 0]), 4.5, 5], [facade([-3.8, 0.2], [0, 1]), 3.75, 4.3]]) fbox(out, 'metal', F, -w, w, 6.9, 8.6, -0.3, d, METAL, { bottom: true });
  // West screen, tower and spire.
  const screen = outwardRing([[-4.4, CZ - 9.1], [-2.2, CZ - 9.1], [-2.2, CZ + 9.1], [-4.4, CZ + 9.1]]);
  box('stucco', screen, 14.9, 28.2, OCHRE, { topSlot: 'metal', topColor: METAL });
  const F1 = facade([-4.4, CZ], [0, 1]);
  for (const [r, y, w, h] of [[9.1, 17, 3.8, 7.4], [5.1, 28, 3.5, 8.2]])
    for (const s of [-1, 1]) {
      const q = [[r - 0.2, y + h], [r + w, y + h * 0.3], [r + w, y - 2.1]].map(([u, v]) => [s * u, v]);
      curtain(out, F1, s > 0 ? q : q.reverse(), y - 2.1, -1.8, -0.1, ['stucco', OCHRE], ['metal', METAL]);
    }
  box('stucco', square(T, 5.15), 16.5, 40.9, OCHRE, { topSlot: 'metal', topColor: METAL });
  box('stucco', square(T, 4.75), 40.6, 51.2, OCHRE, { top: false });
  lip(square(T, 5.15), 26.6, 28.2, 0.7);
  lip(square(T, 5.15), 38.4, 40.9, 0.9);
  lip(square(T, 4.75), 49.7, 51.2, 0.95);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU;
    windows(face(T[0], T[1], 5.15, a), [0], 30, 34.7, 2.2);
    windows(face(T[0], T[1], 4.75, a), [0], 43.8, 47.4, 2.2);
    const F = face(T[0], T[1], 5.1, a);
    fbox(out, 'stone', F, -1.5, 1.5, 51.3, 55.8, -1.4, 0.1, GREY);
    pane(out, 'glass', F, -1, 1, 52.8, 54.9, 0.24, DARK);
  }
  shell(out, 'gold', [[51.05, 5.45, 0.8], [54.4, 4.55, 1.4], [58.2, 3, 1.75]].map(([y, a, k]) => at(cut(T, a, k), y)), GOLD);
  box('stone', ring8(T, 3.1), 57.6, 64.4, GREY);
  for (let i = 0; i < 8; i += 1) windows(face(T[0], T[1], 3.1, (i / 8) * TAU), [0], 59.8, 62.6, 1.3);
  shell(out, 'gold', [[64.35, 3.05], [67.2, 2.8], [69.8, 1.5]].map(([y, a]) => at(ring8(T, a), y)), GOLD);
  box('lime', ring8(T, 1.75), 69, 74.3, WHITE);
  lathe(out, 'gold', T, [[74.2, 1.6, 1.6], [74.5, 2.05, 2.05], [114.9, 0.3, 0.3]], 6, GOLD);
  lathe(out, 'gold', T, [[114.6, 0.25, 0.25], [115.35, 1.05, 1.05], [116.4, 0.6, 0.5], [122.5, 0.2, 0.2]], 4, GOLD);
  // Altar dome.
  const D = DRUM;
  box('stucco', ring8(D, 5.05), 17.5, 32.2, OCHRE, { top: false });
  for (let i = 0; i < 8; i++) windows(face(D[0], D[1], 5.05, (i / 8) * TAU), [0], 25.7, 29.8, 2);
  lathe(out, 'metal', D, [[31.4, 4.9, 4.9], [32.8, 6.6, 6.6], [36.6, 5.1, 5.1], [40.1, 1.5, 1.5]], 8, METAL, { rotation: TAU / 16 });
  lathe(out, 'stone', D, [[39.4, 1.8, 1.8], [43.5, 1.8, 1.8]], 6, GREY);
  lathe(out, 'gold', D, [[43.2, 1.3, 1.3], [44.8, 1.95, 1.95], [47.4, 0.3, 0.3], [51, 0.14, 0.14]], 5, GOLD);
  // Gallery, chapel dome and burial vault.
  box('stucco', outwardRing([[40, -34.2], [65.7, -34.2], [65.7, -26.6], [77, -26.6], [77, -20.5], [40, -20.5]]), -1.2, 8, PALE, { topSlot: 'metal', topColor: METAL });
  box('stone', outwardRing([[31.8, -34.1], [42.7, -34.1], [42.7, -14.95], [31.8, -14.95]]), -1.2, 9.6, GREY, { topSlot: 'metal', topColor: METAL_B });
  shell(out, 'slate', [[9.5, 3.7], [11.8, 3.1], [13.6, 0.6]].map(([y, a]) => at(square(CHAPEL, a), y)), SLATE, true);
  const low = outwardRing([[76.5, -14.7], [109.7, -14.7], [109.7, -34.6], [76.5, -34.6]]);
  box('stucco', low, -1.2, 12.9, PALE, { topSlot: 'metal', topColor: METAL });
  lip(low, 10.6, 12, 0.7, PALE_B);
  const fronts = [facade([V[0], -14.7], [1, 0]), facade([109.7, V[1]], [0, -1])];
  for (const F of fronts) {
    fbox(out, 'stucco', F, -4, 4, -1.2, 13.8, -2, 1.2, PALE);
    windows({ ...F, P: (u, y, d) => F.P(u, y, d + 1.2) }, [0], 3.6, 9, 2.4);
  }
  box('stucco', cut(V, 9.7, 2.1), 12.6, 18.4, PALE);
  const dome = [[18.3, 9.6], [22, 8.45], [24.8, 5.9], [26.6, 3.4]];
  shell(out, 'slate', dome.map(([y, a]) => at(cut(V, a, a * 0.24), y)), (i) => (i % 2 ? SLATE : DOME), true);
  for (let i = 0; i < 4; i++) {
    const F = face(V[0], V[1], 0, (i / 4) * TAU);
    fbox(out, 'stone', F, -1.5, 1.5, 19.6, 23.6, 6, 9.6, GREY);
  }
  box('stucco', cut(V, 2.9, 1.05), 26.2, 32.4, PALE);
  for (let i = 0; i < 4; i++) windows(face(V[0], V[1], 2.9, (i / 4) * TAU), [0], 28.3, 31.3, 1.5);
  shell(out, 'gold', [[32.35, 2.85], [34.3, 2.6], [36.6, 1]].map(([y, a]) => at(cut(V, a, a * 0.42), y)), GOLD, true);
  lathe(out, 'gold', V, [[36.3, 0.9, 0.9], [39.9, 1.75, 1.75], [42.8, 0.35, 0.35], [46.6, 0.15, 0.15]], 5, GOLD);
}

function build(out, detail) {
  nave(out, detail);
  tower(out, detail);
  drum(out, detail);
  gallery(out, detail);
  vault(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['stucco', 'metal', 'slate', 'lime', 'stone', 'gold', 'glass', 'wood'],
  });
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
