/**
 * Mission San Xavier del Bac, south of Tucson, Arizona (church 1783-1797): the "White Dove of the Desert", a white
 * plastered brick church with two towers, of which only the western one ever got its dome, a brown carved portal between
 * them, a great dome over the crossing and a parapet of waves and finials. Round it lie the convento's wings and
 * courtyards, the north gate, the walled forecourt and the little mortuary chapel.
 *
 * Frame (footprint.json): the origin lies on the church's axis, 16 m behind its front; +Z looks out of the front to
 * the south and +X is east. The church follows the measured drawings of the Historic American Buildings Survey (1940),
 * the wings the mapped plan and photographs. y = 0 is the ground at the doors. Four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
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
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  adobe: { slot: 'foundation', graph: 'stucco', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const WHITE = rgb('e6e0d3'),
  LIME = rgb('ebe5d8'),
  SHADE = rgb('d3ccbd'),
  ROOF = rgb('dad7ce');
const ADOBE = rgb('ba9a80'),
  CLAY = rgb('a57a5f'),
  CARVED = rgb('bb9176'),
  UMBER = rgb('865f4b');
const RED = rgb('973c30'),
  WOOD = rgb('55382a'),
  IRON = rgb('3d3630'),
  DARK = rgb('35302d'),
  GLASS = rgb('3f4346'),
  PAVE = rgb('a77d6a');
const FRAME = LIME;
const OVER = ['trim', 'glass'];

const FZ = 16, // church front
  TX = 6.78, // tower axis
  TZ = 12.55,
  HW = 3.45, // half of a tower's base
  L1 = 4.5, // scrolled string course
  L2 = 9.9; // cornice under the belfries
/** A flat patch on a wall, `d` proud of it. */
function flat(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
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

/** A balustrade along F between u0 and u1: a low strip from afar, rails and balusters nearby. */
function balusters(out, slot, F, u0, u1, y, h, d, detail, color, { gap = 0.42, post = 0.28, posts = true } = {}) {
  const t = 0.12;
  if (detail < 2) return fbox(out, slot, F, u0, u1, y, y + h, d - t, d + t, color);
  fbox(out, slot, F, u0, u1, y + h - 0.16, y + h, d - t, d + t, color, { bottom: true });
  fbox(out, slot, F, u0, u1, y, y + 0.14, d - t, d + t, color, { bottom: true });
  if (posts) for (const u of [u0 + post / 2, u1 - post / 2]) fbox(out, slot, F, u - post / 2, u + post / 2, y - 0.02, y + h + 0.1, d - post / 2, d + post / 2, color);
  const n = Math.max(1, Math.round((u1 - u0) / (detail === 3 ? gap : gap * 1.8))),
    w = detail === 3 ? 0.06 : 0.09;
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    if (detail === 3) {
      flat(out, slot, F, u - w, u + w, y + 0.13, y + h - 0.15, d + 0.04, color);
      quad4(out, slot, F.P(u + w, y + 0.13, d - 0.04), F.P(u - w, y + 0.13, d - 0.04), F.P(u - w, y + h - 0.15, d - 0.04), F.P(u + w, y + h - 0.15, d - 0.04), color);
      quad4(out, slot, F.P(u + w, y + 0.13, d + 0.04), F.P(u + w, y + 0.13, d - 0.04), F.P(u + w, y + h - 0.15, d - 0.04), F.P(u + w, y + h - 0.15, d + 0.04), color);
      quad4(out, slot, F.P(u - w, y + 0.13, d - 0.04), F.P(u - w, y + 0.13, d + 0.04), F.P(u - w, y + h - 0.15, d + 0.04), F.P(u - w, y + h - 0.15, d - 0.04), color);
    } else flat(out, slot, F, u - w, u + w, y + 0.13, y + h - 0.15, d, color);
  }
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

/** A strip along a path whose section is [[out, y], ...], counterclockwise from its lower wall edge. */
function strip(out, slot, path, section, color, { closed = false, ends = true } = {}) {
  const lines = section.map(([d]) => moved(path, d, closed)),
    count = closed ? path.length : path.length - 1;
  const P = (s, i) => [lines[s][i % path.length][0], section[s][1], lines[s][i % path.length][1]];
  for (let i = 0; i < count; i++)
    for (let s = 0; s + 1 < section.length; s++) quad4(out, slot, P(s, i), P(s, i + 1), P(s + 1, i + 1), P(s + 1, i), color);
  if (closed || !ends) return;
  const e = path.length - 1;
  fan(out, slot, section.map((_, s) => P(s, 0)).reverse(), color);
  fan(out, slot, section.map((_, s) => P(s, e)), color);
}

/** An upright disc or part of one on facade F: a prism from d0 out to d1, `from`..`to` in turns counterclockwise from +u. */
function disc(out, slot, F, u, y, r, d0, d1, n, color, { ry = r, from = 0, to = 1 } = {}) {
  const pts = [],
    whole = to - from > 0.999;
  for (let i = 0; i < n + (whole ? 0 : 1); i++) {
    const a = (from + ((to - from) * i) / n) * Math.PI * 2;
    pts.push([u + r * Math.cos(a), y + ry * Math.sin(a)]);
  }
  fan(out, slot, pts.map(([a, b]) => F.P(a, b, d1)), color);
  fan(out, slot, pts.map(([a, b]) => F.P(a, b, d0)).reverse(), color);
  for (let i = 0; i < pts.length; i++) {
    const [p, q] = [pts[i], pts[(i + 1) % pts.length]];
    quad4(out, slot, F.P(...p, d0), F.P(...q, d0), F.P(...q, d1), F.P(...p, d1), color);
  }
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

/** The ring of an octagon with half width H and front faces of half length f. */
const oct = ([x, z], H, f) => outwardRing([[f, H], [H, f], [H, -f], [f, -H], [-f, -H], [-H, -f], [-H, f], [-f, H]].map(([a, b]) => [x + a, z + b]));
const walls = (ring) => ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
const at = (F, d) => ({ ...F, P: (a, y, e = 0) => F.P(a, y, e + d) });
/** A wall face with an arched hole. */
function pierced(out, slot, F, y0, y1, half, foot, spring, n, color, d = 0) {
  const L = F.length,
    u = L / 2;
  flat(out, slot, F, 0, u - half, y0, y1, d, color);
  flat(out, slot, F, u + half, L, y0, y1, d, color);
  flat(out, slot, F, u - half, u + half, y0, foot, d, color);
  const p = headOf(half, 'round', half, n).map(([a, b]) => [u + a, spring + b]);
  for (let i = 0; i + 1 < p.length; i++) quad4(out, slot, F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), color);
}
function reveal(out, slot, F, half, foot, spring, n, depth, color) {
  const u = F.length / 2;
  const p = [[u - half, foot], ...headOf(half, 'round', half, n).map(([a, b]) => [u + a, spring + b]), [u + half, foot]];
  for (let i = 0; i < p.length; i++) {
    const [a, b] = [p[i], p[(i + 1) % p.length]];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6) quad4(out, slot, F.P(...a, -depth), F.P(...b, -depth), F.P(...b, 0), F.P(...a, 0), color);
  }
}
/** A curved wall piece on facade F from [u, low, high] stations. */
function curve(out, slot, F, pts, d0, d1, color, { under = false, back = true } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    quad4(out, slot, F.P(a[0], a[1], d1), F.P(b[0], b[1], d1), F.P(b[0], b[2], d1), F.P(a[0], a[2], d1), color);
    if (back) quad4(out, slot, F.P(b[0], b[1], d0), F.P(a[0], a[1], d0), F.P(a[0], a[2], d0), F.P(b[0], b[2], d0), color);
    quad4(out, slot, F.P(a[0], a[2], d1), F.P(b[0], b[2], d1), F.P(b[0], b[2], d0), F.P(a[0], a[2], d0), color);
    if (under) quad4(out, slot, F.P(b[0], b[1], d1), F.P(a[0], a[1], d1), F.P(a[0], a[1], d0), F.P(b[0], b[1], d0), color);
  }
  const [a, b] = [pts[0], pts[pts.length - 1]];
  if (a[2] - a[1] > 0.02) quad4(out, slot, F.P(a[0], a[1], d0), F.P(a[0], a[1], d1), F.P(a[0], a[2], d1), F.P(a[0], a[2], d0), color);
  if (b[2] - b[1] > 0.02) quad4(out, slot, F.P(b[0], b[1], d1), F.P(b[0], b[1], d0), F.P(b[0], b[2], d0), F.P(b[0], b[2], d1), color);
}
function finial(out, [x, z], y, detail, s = 1, color = LIME) {
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y - 0.1, 0.32 * s, 0.32 * s], [y + 1.5 * s, 0, 0]], detail ? 4 : 3, color, { rotation: Math.PI / 4 });
  if (detail === 2) return lathe(out, 'trim', [x, z], [[y - 0.1, 0.3 * s, 0.3 * s], [y + 0.55 * s, 0.13 * s, 0.13 * s], [y + 0.85 * s, 0.24 * s, 0.24 * s], [y + 1.5 * s, 0, 0]], 4, color, { rotation: Math.PI / 4 });
  abox(out, 'trim', [x - 0.24 * s, y - 0.1, z - 0.24 * s], [x + 0.24 * s, y + 0.42 * s, z + 0.24 * s], color, { bottom: false });
  lathe(out, 'trim', [x, z], [[0.4, 0.33], [0.5, 0.33], [0.6, 0.14], [0.8, 0.24], [0.95, 0.12], [1.05, 0.17], [1.5, 0.02]].map(([a, r]) => [y + a * s, r * s, r * s]), 8, color, { capBottom: true });
}
/** Parapet of hanging waves between finials. */
function waves(out, F, u0, u1, bays, y, detail, { low = 0.25, high = 1, ends = [true, true], s = 1, t = 0.32, slot = 'trim', color = LIME } = {}) {
  const w = (u1 - u0) / bays;
  if (detail === 0) return;
  const k = detail === 3 ? 4 : detail === 2 ? 3 : 1;
  const pts = [];
  for (let b = 0; b < bays; b++) {
    const c = u0 + (b + 0.5) * w;
    const half = detail === 1 ? [[-w / 2, high]] : [[-w / 2, high], [-w / 2 + 0.32, high]];
    for (let i = 1; i < k; i++) half.push([-w / 2 + 0.32 + ((w / 2 - 0.32) * i) / k, low + (high - low) * (1 - i / k) ** 2]);
    const line = [...half, [0, low], ...half.slice().reverse().map(([a, h]) => [-a, h])];
    line.forEach(([a, h], i) => { if (b === 0 || i > 0) pts.push([c + a, y - 0.1, y + h]); });
  }
  curve(out, slot, F, pts, -t, 0, color);
  for (let b = 0; b <= bays; b++) if ((b > 0 || ends[0]) && (b < bays || ends[1])) { const [x, , z] = F.P(u0 + b * w + (b === 0 ? 0.25 : b === bays ? -0.25 : 0), 0, -t / 2); finial(out, [x, z], y + high, detail, s, color); }
}
/** Red painted strip. */
const stripe = (out, F, u, y0, y1, detail) => { if (detail > 0) flat(out, 'trim', F, u - 0.13, u + 0.13, y0, y1, detail === 1 ? 0.12 : 0.05, RED); };
/** A stepped plaster cornice round a ring. */
function cornice(out, ring, y0, y1, d, detail, color = LIME) {
  strip(out, 'trim', ring, detail === 3 ? [[-0.02, y0], [d * 0.35, y0 + 0.08], [d * 0.35, y0 + (y1 - y0) * 0.35], [d * 0.7, y0 + (y1 - y0) * 0.45], [d * 0.7, y0 + (y1 - y0) * 0.7], [d, y0 + (y1 - y0) * 0.8], [d, y1], [-0.3, y1 + 0.02]] : detail === 2 ? [[-0.02, y0], [d * 0.5, y0 + 0.1], [d * 0.5, y0 + (y1 - y0) * 0.5], [d, y0 + (y1 - y0) * 0.65], [d, y1], [-0.3, y1 + 0.02]] : [[-0.02, y0], [d, y1], [-0.3, y1 + 0.02]], color, { closed: true });
}
/** A dark opening with a frame of plaster. */
function hole(out, F, u, y, w, h, detail, { color = GLASS, head = false, bars = true } = {}) {
  if (detail < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.12, color);
  if (head) arched(out, F, u, y, w, h, detail, { glass: color, bars: 0, edge: 0.1, proud: 0.09, sill: false, frame: SHADE });
  else {
    flat(out, 'trim', F, u - w / 2 - 0.09, u + w / 2 + 0.09, y - 0.09, y + h + 0.09, 0.05, SHADE);
    flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.09, color);
    if (detail === 3 && bars) {
      flat(out, 'trim', F, u - 0.03, u + 0.03, y, y + h, 0.12, WOOD);
      flat(out, 'trim', F, u - w / 2, u + w / 2, y + h * 0.5 - 0.03, y + h * 0.5 + 0.03, 0.125, WOOD);
    }
  }
}
/** The plaster palmette over a window of the front. */
function crest(out, F, u, y, w, detail, color = SHADE) {
  if (detail < 3) return;
  for (const [a, b, r] of [[-0.36, 0.12, 0.13], [0.36, 0.12, 0.13], [-0.16, 0.24, 0.15], [0.16, 0.24, 0.15], [0, 0.46, 0.13]]) disc(out, 'trim', F, u + a * w, y + b, r, 0, 0.1, 6, color);
}
function balcony(out, F, u, half, y0, y1, d, detail) {
  if (detail === 0) return flat(out, 'trim', F, u - half, u + half, y0 - 0.2, y1 - 0.2, 0.3, WOOD);
  fbox(out, 'trim', F, u - half, u + half, y0 - 0.1, y0, 0, d, WOOD, { bottom: true });
  if (detail === 1) return fbox(out, 'trim', F, u - half, u + half, y0 - 0.05, y1 - 0.1, d - 0.12, d, WOOD);
  if (detail === 3) for (let i = 0; i < 5; i++) fbox(out, 'trim', F, u - half + 0.14 + (i * (2 * half - 0.28)) / 4 - 0.08, u - half + 0.14 + (i * (2 * half - 0.28)) / 4 + 0.08, y0 - 0.32, y0 - 0.08, 0, d - 0.05, IRON, { bottom: true });
  fbox(out, 'trim', F, u - half, u + half, y1 - 0.08, y1, d - 0.1, d, WOOD, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * half - (s > 0 ? 0.1 : 0), u + s * half + (s > 0 ? 0 : 0.1), y1 - 0.08, y1, 0, d - 0.05, WOOD, { bottom: true });
  const n = detail === 3 ? Math.round(half * 9) : Math.round(half * 4);
  for (let i = 0; i <= n; i++) { const a = u - half + 0.05 + ((2 * half - 0.1) * i) / n; fbox(out, 'trim', F, a - 0.035, a + 0.035, y0 - 0.02, y1 - 0.05, d - 0.09, d - 0.02, WOOD); }
  if (detail === 3) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) fbox(out, 'trim', F, u + s * (half - 0.05) - 0.035, u + s * (half - 0.05) + 0.035, y0 - 0.02, y1 - 0.05, 0.12 + i * 0.25, 0.19 + i * 0.25, WOOD);
}

/** One tower: base, bell stage with its flying scrolls, open octagon, and on the west one the dome. */
function tower(out, s, detail) {
  const c = [s * TX, TZ],
    box = outwardRing(rect(c[0] - HW, c[0] + HW, TZ - HW, TZ + HW)),
    F = walls(box),
    S = F.find((f) => f.normal[1] > 0.9),
    O = F.find((f) => f.normal[0] * s > 0.9),
    B = F.find((f) => f.normal[1] < -0.9);
  extrude(out, 'wall', box, -1.6, L2 - 0.1, WHITE, { topSlot: 'roof', topColor: ROOF });
  cornice(out, box, 9.1, L2, 0.24, detail);
  // Front: string course ending in a scroll, windows and balcony.
  const u = (x) => x - (c[0] - HW);
  const X = (x) => u(s * x);
  if (detail > 0) {
    const a = Math.min(X(4.3), X(TX + HW + 0.05)),
      b = Math.max(X(4.3), X(TX + HW + 0.05));
    if (detail === 1) fbox(out, 'trim', S, a, b, 4, L1, -0.1, 0.18, LIME);
    else {
      fbox(out, 'trim', S, a, b, 4.2, L1, -0.1, 0.22, LIME, { bottom: true });
      fbox(out, 'trim', S, a, b, 3.75, 4, -0.1, 0.13, LIME, { bottom: true });
      disc(out, 'trim', S, X(9.55), 5, 0.72, 0, 0.24, detail === 3 ? 20 : 10, LIME);
      disc(out, 'trim', S, X(9.55), 5.02, 0.44, 0.2, 0.33, detail === 3 ? 14 : 8, SHADE);
      if (detail === 3) disc(out, 'trim', S, X(9.52), 5.03, 0.2, 0.3, 0.42, 10, LIME);
    }
    if (detail > 1) fbox(out, 'wall', S, a, b, -1.6, 0.85, -0.1, 0.12, WHITE);
  }
  hole(out, S, X(6.85), 1.45, 0.8, 1.55, detail);
  hole(out, S, X(6.85), 4.85, 0.82, 1.75, detail, { color: WOOD });
  hole(out, S, X(9.12), 5.62, 0.66, 1, detail);
  if (detail > 1) {
    crest(out, S, X(6.85), 3.1, 0.9, detail, SHADE);
    crest(out, S, X(6.85), 6.7, 0.9, detail, SHADE);
    crest(out, S, X(9.12), 6.72, 0.75, detail, SHADE);
  }
  balcony(out, S, X(6.85), 1.26, 4.85, 5.85, 0.95, detail);
  for (const f of [O, B]) for (const v of [0.45, f.length - 0.45]) stripe(out, f, v, f === O ? -0.2 : 6.6, 9, detail);
  if (detail > 1) hole(out, O, O.length / 2, 6.1, 0.55, 0.9, detail);

  // Bell stage: an octagon between four corner piers.
  const H2 = 2.4,
    f2 = 1.5,
    H3 = 2.22,
    f3 = 1.28;
  const two = oct(c, H2, f2),
    three = oct(c, H3, f3);
  extrude(out, 'wall', two, L2 - 0.2, 14.85, WHITE, { topSlot: 'trim', topColor: LIME });
  if (detail > 0) cornice(out, two, 14.1, 14.85, 0.2, detail);
  for (const G of walls(two)) {
    if (G.length < 2.5) continue;
    if (detail < 2) { if (detail === 1) arched(out, G, G.length / 2, 10.6, 1.45, 2.25, 1, { glass: DARK }); else flat(out, 'glass', G, G.length / 2 - 0.7, G.length / 2 + 0.7, 10.2, 12.7, 0.12, DARK); continue; }
    const m = G.length / 2;
    arched(out, G, m, L2, 1.45, 2.95, detail, { glass: DARK, bars: 0, edge: 0.05, sill: false, frame: SHADE });
    for (const e of [-1, 1]) {
      fbox(out, 'trim', G, m + e * 0.98 - 0.26, m + e * 0.98 + 0.26, 11.9, 12.15, -0.1, 0.24, LIME, { bottom: true });
      fbox(out, 'trim', G, m + e * 0.98 - 0.18, m + e * 0.98 + 0.18, 11.65, 11.92, -0.1, 0.15, LIME, { bottom: true });
    }
    if (detail === 3 && G.normal[1] > 0.9)
      for (const e of [-0.32, 0.32]) {
        const [x, , z] = G.P(m + e, 0, 0.3);
        lathe(out, 'trim', [x, z], [[11.35, 0.24, 0.24], [11.5, 0.18, 0.18], [11.75, 0.13, 0.13], [11.85, 0.03, 0.03]], 8, rgb('6b6350'), { capBottom: true });
      }
    if (detail === 3) fbox(out, 'trim', G, m - 0.72, m + 0.72, 11.9, 12.02, 0.06, 0.2, WOOD, { bottom: true });
  }
  const pier = 2.86;
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const [x, z] = [c[0] + a * pier, c[1] + b * pier],
        r = 0.56;
      abox(out, 'wall', [x - r, L2 - 0.1, z - r], [x + r, 12.95, z + r], WHITE, { bottom: false });
      if (detail > 1) for (const [k, y0, y1] of detail === 3 ? [[0.1, 12.2, 12.45], [0.2, 12.42, 12.72], [0.3, 12.7, 12.98]] : [[0.12, 12.25, 12.65], [0.28, 12.62, 12.98]]) abox(out, 'trim', [x - r - k, y0, z - r - k], [x + r + k, y1, z + r + k], LIME);
      if (detail === 0) continue;
      // The flying scroll from the pier to the octagon, on the diagonal.
      const D = facade([c[0], c[1]], [a / Math.SQRT2, b / Math.SQRT2]);
      const line = detail > 1 ? [[2.5, 13.9, 14.75], [2.75, 13.95, 15], [3.05, 13.85, 15.05], [3.3, 13.55, 14.8], [3.5, 13.1, 14.3], [3.8, 12.9, 13.85], [4.05, 12.9, 13.75], [4.1, 12.9, 13.4], [4.5, 12.9, 13.35], [4.55, 12.9, 13.05]] : [[2.5, 13.6, 14.9], [3.2, 13.4, 14.9], [3.8, 12.9, 13.9], [4.5, 12.9, 13.1]];
      curve(out, 'trim', D, line, -0.42, 0.42, LIME, { under: detail > 1 });
      if (detail > 1) for (const [d0, d1] of detail === 3 ? [[-0.52, -0.3], [0.3, 0.52]] : [[-0.5, 0.5]]) disc(out, 'trim', D, 2.98, 14.68, 0.34, d0, d1, detail === 3 ? 12 : 8, LIME);
    }
  if (detail > 1)
    for (const f of F) {
      if (f.normal[0] * s < -0.9) continue;
      balusters(out, 'trim', f, 1.1, 2 * HW - 1.1, L2, 0.95, -0.3, detail, LIME, { posts: false, gap: 0.34 });
    }

  // Open octagon.
  const T = 0.42,
    inner = oct(c, H3 - T, f3 - T * 0.41);
  const top = 19.6;
  if (detail < 2) {
    extrude(out, 'wall', three, 14.7, top - 0.1, WHITE, { topSlot: 'roof', topColor: ROOF });
    for (const G of walls(three)) if (detail) arched(out, G, G.length / 2, 14.9, Math.min(0.9, G.length - 0.7), 2.8, 1, { glass: DARK }); else if (G.length > 2) flat(out, 'glass', G, G.length / 2 - 0.45, G.length / 2 + 0.45, 14.9, 17.6, 0.12, DARK);
  } else {
    const n = detail === 3 ? 10 : 6;
    walls(three).forEach((G) => {
      const half = G.length > 2 ? 0.43 : 0.3;
      pierced(out, 'wall', G, 14.8, 18.95, half, 14.95, 17.7 - half, n, WHITE);
      reveal(out, 'wall', G, half, 14.95, 17.7 - half, n, T, SHADE);
      if (s < 0) balusters(out, 'trim', G, G.length / 2 - half, G.length / 2 + half, 14.93, 0.75, -0.2, detail, LIME, { posts: false, gap: 0.27 });
    });
    // Inside faces look at each other across the open lantern.
    walls(inner.slice().reverse()).forEach((G) => {
      const half = G.length > 1.5 ? 0.43 : 0.3;
      pierced(out, 'wall', G, 14.8, s < 0 ? 18.95 : top - 0.15, half, 14.95, 17.7 - half, n, SHADE);
    });
    fan(out, 'roof', inner.map(([x, z]) => [x, 14.9, z]), ROOF);
    if (s < 0) fan(out, 'wall', inner.map(([x, z]) => [x, 18.9, z]).reverse(), SHADE);
  }
  if (detail > 0) cornice(out, three, 18.8, top, 0.24, detail);
  if (s > 0) {
    if (detail > 1) for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; quad4(out, 'trim', [three[i][0], top, three[i][1]], [three[j][0], top, three[j][1]], [inner[j][0], top - 0.1, inner[j][1]], [inner[i][0], top - 0.1, inner[i][1]], SHADE); }
    return;
  }
  // Dome and lantern of the finished tower.
  const n = [8, 12, 16, 28][detail],
    rows = [2, 3, 5, 7][detail];
  lathe(out, 'wall', c, Array.from({ length: rows + 1 }, (_, i) => { const a = (i / rows) * Math.PI * 0.44; return [top - 0.1 + 2 * Math.sin(a), 1.92 * Math.cos(a), 1.92 * Math.cos(a)]; }), n, LIME, { capTop: false });
  const o = { rotation: Math.PI / 8 };
  lathe(out, 'trim', c, [[21.3, 0.85, 0.85], [21.52, 0.75, 0.75]], 8, LIME, o);
  lathe(out, 'wall', c, [[21.45, 0.58, 0.58], [23.05, 0.56, 0.56]], 8, WHITE, o);
  if (detail > 0) lathe(out, 'trim', c, detail > 1 ? [[22.85, 0.6, 0.6], [23, 0.72, 0.72], [23.15, 0.72, 0.72], [23.25, 0.86, 0.86], [23.42, 0.86, 0.86]] : [[22.95, 0.6, 0.6], [23.4, 0.85, 0.85]], 8, LIME, { ...o, capBottom: true });
  lathe(out, 'trim', c, [[23.35, 0.58, 0.58], [23.7, 0.46, 0.46], [23.93, 0.08, 0.08]], detail > 1 ? 12 : 6, LIME);
  if (detail > 1) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = 0.57 * Math.cos(Math.PI / 8); const G = facade([c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]); arched(out, G, 0, 21.6, 0.24, 1.15, detail, { glass: DARK, edge: 0, bars: 0 }); }
  cross(out, c, 23.85, 0.85, detail);
}
function cross(out, [x, z], y, h, detail) {
  if (detail === 0) return;
  const t = detail === 1 ? 0.07 : 0.035;
  abox(out, 'trim', [x - t, y, z - t], [x + t, y + h, z + t], IRON);
  abox(out, 'trim', [x - h * 0.3, y + h * 0.58, z - t], [x + h * 0.3, y + h * 0.58 + 2 * t, z + t], IRON);
}

/** Half silhouette of the carved portal: [x, height]. */
const EDGE = [[0, 11.15], [0.42, 11.3], [0.52, 11.8], [0.85, 12.4], [1.3, 12.58], [1.85, 12.35], [2.35, 11.7], [2.72, 10.9], [3.1, 10.15], [3.6, 9.65], [4.1, 9.2], [4.38, 8.55]];
function portal(out, detail) {
  const F = wallFace([-4.4, FZ], [4.4, FZ]),
    m = 4.4;
  const half = detail === 0 ? [EDGE[0], EDGE[3], EDGE[5], EDGE[8], EDGE[11]] : detail === 1 ? EDGE.filter((_, i) => ![2, 4, 6, 9].includes(i)) : EDGE;
  const line = [...half.slice(1).reverse().map(([x, y]) => [m - x, y]), ...half.map(([x, y]) => [m + x, y])];
  const pts = line.map(([u, y]) => [u, -1.6, y]);
  curve(out, 'adobe', F, pts, -0.7, 0.42, CARVED);
  if (detail === 0) {
    flat(out, 'glass', F, m - 1, m + 1, 0, 3, 0.55, WOOD);
    return balcony(out, at(F, 0.42), m, 1.65, 4.95, 5.95, 0.9, 0);
  }
  const G = at(F, 0.42);
  // Raised rim along the whole outline.
  if (detail > 1)
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      const inn = (k) => { const p = line[Math.max(0, k - 1)], q = line[Math.min(line.length - 1, k + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [line[k][0] + ((q[1] - p[1]) / l) * 0.3, line[k][1] - ((q[0] - p[0]) / l) * 0.3]; };
      const [c, d] = [inn(i), inn(i + 1)];
      quad4(out, 'trim', G.P(...a, 0.16), G.P(...c, 0.16), G.P(...d, 0.16), G.P(...b, 0.16), CLAY);
      quad4(out, 'trim', G.P(...c, 0.16), G.P(...c, 0), G.P(...d, 0), G.P(...d, 0.16), CLAY);
      quad4(out, 'trim', G.P(...a, 0), G.P(...a, 0.16), G.P(...b, 0.16), G.P(...b, 0), CLAY);
    }
  for (const s of [-1, 1]) fbox(out, 'trim', G, m + s * 4.24 - 0.15, m + s * 4.24 + 0.15, -1.6, 8.6, -0.1, 0.16, CLAY);
  // Two storeys of pilasters under entablatures.
  const cols = [3.55, 1.95];
  for (const [y0, y1] of [[3.75, 4.55], [7.5, 8.25]]) {
    fbox(out, 'trim', G, m - 4.05, m + 4.05, y0 + 0.2, y1 - 0.18, -0.1, 0.2, CLAY, { bottom: true });
    fbox(out, 'trim', G, m - 4.05, m + 4.05, y1 - 0.2, y1, -0.1, 0.32, CARVED, { bottom: true });
    if (detail > 1) for (const x of cols) for (const s of [-1, 1]) fbox(out, 'trim', G, m + s * x - 0.36, m + s * x + 0.36, y0, y1 + 0.02, 0, 0.5, CLAY, { bottom: true });
  }
  for (const x of cols)
    for (const s of [-1, 1])
      for (const [y0, y1] of x < 2 ? [[0.75, 3.8], [4.55, 7.55], [8.25, 10.9]] : [[0.75, 3.8], [4.55, 7.55]]) {
        const u = m + s * x;
        if (detail === 1) { fbox(out, 'trim', G, u - 0.25, u + 0.25, y0, y1, -0.1, 0.32, CLAY); continue; }
        const h = y1 - y0,
          [px, , pz] = G.P(u, 0, 0.2);
        lathe(out, 'trim', [px, pz], (detail === 3 ? [[0, 0.3], [0.1, 0.3], [0.12, 0.2], [0.2, 0.18], [0.36, 0.3], [0.4, 0.19], [0.5, 0.29], [0.54, 0.18], [0.64, 0.29], [0.68, 0.18], [0.8, 0.28], [0.86, 0.2], [0.94, 0.31], [1, 0.31]] : [[0, 0.3], [0.18, 0.18], [0.4, 0.3], [0.6, 0.18], [1, 0.3]]).map(([k, r]) => [y0 + h * k, r, r]), detail === 3 ? 8 : 5, CARVED, { rotation: Math.PI / 8 });
      }
  if (detail > 1) for (const s of [-1, 1]) {
    fbox(out, 'trim', G, m + s * 2.75 - 1.2, m + s * 2.75 + 1.2, -1.6, 0.78, 0, 0.45, CARVED);
    // Scrolls that end the gable, statues in their niches, broken cornice.
    disc(out, 'trim', G, m + s * 3.48, 8.95, 0.62, 0, 0.3, detail === 3 ? 20 : 10, CLAY);
    disc(out, 'trim', G, m + s * 3.5, 8.95, 0.36, 0.28, 0.42, detail === 3 ? 14 : 8, CARVED);
    if (detail === 3) disc(out, 'trim', G, m + s * 3.48, 8.95, 0.15, 0.4, 0.52, 8, CLAY);
    for (const y of [1.7, 5.35]) {
      const u = m + s * 2.75;
      arched(out, G, u, y, 0.56, 1.25, detail, { glass: UMBER, pane: 'trim', bars: 0, edge: 0.09, proud: 0.14, sill: false, frame: CLAY });
      fbox(out, 'trim', G, u - 0.36, u + 0.36, y - 0.32, y, 0, 0.34, CLAY, { bottom: true });
      for (const e of [-1, 1]) tri(out, 'trim', ...[G.P(u, y + 1.72, 0.2), G.P(u + e * 0.5, y + 1.02, 0.12), G.P(u, y + 1.36, 0.24)][e > 0 ? 'slice' : 'reverse'](), CLAY);
      if (detail === 3) {
        const [x, , z] = G.P(u, 0, 0.2);
        lathe(out, 'trim', [x, z], [[y, 0.18, 0.13], [y + 0.55, 0.13, 0.1], [y + 0.78, 0.17, 0.11], [y + 0.88, 0.06, 0.06], [y + 1, 0.09, 0.09], [y + 1.1, 0.03, 0.03]], 7, rgb('c9a67c'));
        for (const e of [-1, 1]) disc(out, 'trim', G, u + e * 0.27, y + 1.72, 0.13, 0, 0.14, 7, CARVED);
      }
    }
  }
  // Relief in the gable and over the door.
  if (detail === 3) {
    const curl = (u, y, r, s, from) => {
      for (let i = 0; i < 6; i++) {
        const [a, b] = [i, i + 1].map((j) => (from + (j / 6) * 0.72 * s) * Math.PI * 2);
        const p = (v, q) => G.P(u + q * Math.cos(v), y + q * Math.sin(v), 0.09);
        const q = [p(a, r - 0.045), p(a, r + 0.045), p(b, r + 0.045), p(b, r - 0.045)];
        quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), CLAY);
      }
      disc(out, 'trim', G, u, y, r * 0.35, 0, 0.12, 6, CLAY);
    };
    for (const s of [-1, 1]) {
      for (const [x, y, r, f] of [[0.62, 8.75, 0.2, 0.1], [1.3, 8.85, 0.24, 0.4], [0.75, 9.35, 0.22, 0.7], [1.35, 9.5, 0.22, 0.2], [0.7, 9.95, 0.18, 0.5], [1.38, 10.15, 0.2, 0.9], [0.62, 11.05, 0.16, 0.3], [1.35, 11.35, 0.24, 0.6], [0.95, 11.75, 0.18, 0.1], [2.55, 8.75, 0.22, 0.3], [2.5, 9.35, 0.22, 0.8], [2.45, 9.95, 0.16, 0.2]]) curl(m + s * x, y, r, s, f);
      disc(out, 'trim', G, m + s * 1.02, 10.62, 0.32, 0, 0.16, 14, CLAY);
      for (const [x, y, r, f] of [[1.45, 3.35, 0.17, 0.2], [0.95, 3.55, 0.13, 0.6], [1.55, 2.75, 0.12, 0.9], [0.45, 3.68, 0.1, 0.4]]) curl(m + s * x, y, r, s, f);
      for (const y of [2.95, 6.75]) for (const e of [-0.24, 0.24]) curl(m + s * 2.75 + e, y + 0.62, 0.12, s * Math.sign(e), 0.3);
    }
  }
  if (detail > 1) {
    fbox(out, 'trim', G, m - 0.42, m + 0.42, 8.7, 10.5, 0, 0.12, CLAY, { bottom: true });
    fbox(out, 'trim', G, m - 0.3, m + 0.3, 8.85, 10.35, 0.1, 0.2, CARVED, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'trim', G, m + s * 1.95 - 0.4, m + s * 1.95 + 0.4, 10.75, 11, 0, 0.5, CLAY, { bottom: true });
    const [x, , z] = G.P(m, 0, -0.15);
    lathe(out, 'trim', [x, z], [[11, 0.24, 0.24], [11.9, 0.16, 0.16], [12.05, 0.05, 0.05]], detail === 3 ? 8 : 5, CARVED);
    // Shell over the middle window.
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.08 + (0.84 * i) / 6); disc(out, 'trim', G, m + 0.42 * Math.cos(a), 7.2 + 0.24 * Math.sin(a), 0.13, 0, 0.2, 6, CARVED); }
  }
  // Door, window, balcony.
  if (detail === 1) arched(out, G, m, 0, 2.1, 3.2, 1, { glass: WOOD });
  else {
    arched(out, at(G, 0.02), m, 0, 2.05, 3.2, detail, { glass: WOOD, pane: 'trim', bars: 1, edge: 0.42, proud: 0.26, sill: false, frame: CARVED });
    if (detail === 3) {
      arched(out, G, m, 0, 2.95, 3.65, detail, { glass: CARVED, pane: 'trim', bars: 0, edge: 0.12, proud: 0.12, sill: false, frame: CLAY });
      for (const s of [-1, 1]) for (const [a, b] of [[0.15, 1], [1.1, 2]]) flat(out, 'trim', G, m + s * 0.5 - 0.36, m + s * 0.5 + 0.36, a, b, 0.13, rgb('6b4836'));
      disc(out, 'trim', G, m, 3.45, 0.22, 0.1, 0.36, 8, CLAY);
    }
  }
  hole(out, G, m, 4.95, 1.05, 2.05, detail, { color: detail > 1 ? rgb('5b7078') : WOOD });
  balcony(out, G, m, 1.65, 4.95, 5.95, 1.05, detail);
}

/** The cruciform church behind the front, its roofs, domes and parapets. */
function church(out, detail) {
  const N = 4.2,
    A = 10.05,
    T1 = -1.8,
    T0 = -10.1,
    E = -16.07,
    top = 9.75;
  const ring = outwardRing([[N, 9.2], [N, T1], [A, T1], [A, T0], [N, T0], [N, E], [-N, E], [-N, T0], [-A, T0], [-A, T1], [-N, T1], [-N, 9.2]]);
  extrude(out, 'wall', ring, -1.6, detail ? top : 10.2, WHITE, { topSlot: 'roof', topColor: ROOF });
  abox(out, 'wall', [-3.5, -1.6, 9], [3.5, 10.2, FZ - 0.4], WHITE, { topSlot: 'roof', bottom: false });
  const edge = ring.map((p, i) => [p, ring[(i + 1) % ring.length]]).filter(([a, b]) => !(a[1] > 9 && b[1] > 9));
  for (const [a, b] of edge) {
    const F = wallFace(a, b),
      L = F.length;
    if (detail > 1) fbox(out, 'trim', F, -0.1, L + 0.1, 9.2, 9.45, -0.1, 0.12, LIME, { bottom: true });
    if (detail > 0) fbox(out, 'trim', F, -0.18, L + 0.18, 9.43, 9.75, -0.1, 0.24, LIME, { bottom: true });
    waves(out, F, 0, L, L > 9 ? 3 : 2, top, detail, { ends: [Math.abs(a[0]) > 5 || a[1] < -15, Math.abs(b[0]) > 5 || b[1] < -15] });
    const side = Math.abs(F.normal[0]) > 0.9;
    if (L > 9) {
      for (const k of [0.36, 0.82]) stripe(out, F, k * L, 6.5, 9.1, detail);
      for (const k of [0.2, 0.62]) hole(out, F, k * L, 6.8, 0.7, 1.1, detail);
    } else if (side && L > 8) for (const v of [0.5, L - 0.5]) stripe(out, F, v, a[0] > 0 ? 4.6 : -0.2, 9.1, detail);
  }
  // Low domed roofs on the arms.
  const m = (T0 + T1) / 2;
  if (detail > 0)
    for (const [x, z, a, b] of [[7.2, m, 2.4, 3.2], [-7.2, m, 2.4, 3.2], [0, -13, 3.2, 2.4], [0, 0.7, 3.1, 2.1], [0, 5.6, 3.1, 2.1]]) lathe(out, 'roof', [x, z], detail > 1 ? [[top - 0.05, a, b], [10.4, a * 0.82, b * 0.82], [10.85, a * 0.5, b * 0.5], [11.05, a * 0.08, b * 0.08]] : [[top - 0.05, a, b], [11, a * 0.3, b * 0.3]], detail > 1 ? 14 : 8, ROOF);
  // Great dome.
  const drum = oct([0, m], 3.98, 1.65);
  extrude(out, 'wall', drum, top - 0.2, 12.98, WHITE, { topSlot: 'trim', topColor: LIME });
  if (detail > 0) cornice(out, drum, 12.45, 12.98, 0.18, detail);
  if (detail > 1) for (const F of walls(drum)) if (F.length > 3) hole(out, F, F.length / 2, 11.2, 0.6, 0.9, detail, { head: true });
  const n = [12, 16, 28, 44][detail],
    rows = [3, 4, 7, 10][detail];
  lathe(out, 'wall', [0, m], Array.from({ length: rows + 1 }, (_, i) => { const a = (i / rows) * Math.PI * 0.485; return [12.9 + 3.85 * Math.sin(a), 3.7 * Math.cos(a), 3.7 * Math.cos(a)]; }), n, LIME);
  if (detail > 1) lathe(out, 'trim', [0, m], [[16.65, 0.42, 0.42], [16.9, 0.36, 0.36]], 10, LIME);
  cross(out, [0, m], 16.8, 1.5, detail);
  // Low rooms east of the nave and the domed sacristy.
  abox(out, 'wall', [N - 0.1, -1.6, T1 - 0.1], [10.1, 6.3, 9.2], WHITE, { topSlot: 'roof', bottom: false });
  abox(out, 'wall', [N - 0.1, -1.6, E + 0.05], [10.1, 6.3, T0 + 0.1], WHITE, { topSlot: 'roof', bottom: false });
  if (detail > 0) {
    for (const z of [1.2, 6]) lathe(out, 'roof', [7.1, z], [[6.25, 2.5, 2.1], [6.9, 1.7, 1.4], [7.1, 0.2, 0.2]], detail > 1 ? 12 : 7, ROOF);
    lathe(out, 'roof', [7.1, -13.05], [[6.25, 2.6, 2.6], [7.1, 2, 2], [7.7, 0.9, 0.9], [7.8, 0.3, 0.3]], detail > 1 ? 14 : 8, ROOF);
    lathe(out, 'trim', [7.1, -13.05], [[7.6, 0.4, 0.4], [8.6, 0.36, 0.36], [8.7, 0.48, 0.48], [8.85, 0.48, 0.48], [9.2, 0.05, 0.05]], detail > 1 ? 8 : 5, LIME);
  }
}

/** A flat-roofed wing with its parapet. */
function wing(out, x0, x1, z0, z1, h, detail, { roof = h - 0.35 } = {}) {
  const r = outwardRing(rect(x0, x1, z0, z1));
  if (detail === 0) return extrude(out, 'wall', r, -1.6, h, WHITE, { topSlot: 'roof', topColor: ROOF });
  extrude(out, 'wall', r, -1.6, h, WHITE, { top: false });
  const q = moved(r, -0.35, true);
  fan(out, 'roof', q.map(([x, z]) => [x, roof, z]), ROOF);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'trim', [r[i][0], h, r[i][1]], [r[j][0], h, r[j][1]], [q[j][0], h, q[j][1]], [q[i][0], h, q[i][1]], LIME);
    quad4(out, 'wall', [q[j][0], roof, q[j][1]], [q[i][0], roof, q[i][1]], [q[i][0], h, q[i][1]], [q[j][0], h, q[j][1]], WHITE);
  }
  if (detail > 1) strip(out, 'trim', r, [[-0.02, h - 0.42], [0.1, h - 0.36], [0.1, h - 0.22], [-0.02, h - 0.18]], LIME, { closed: true });
}
/** Arcade openings along a wall. */
function arcade(out, F, u0, u1, n, w, h, y, detail, { gate = false } = {}) {
  if (detail === 0) return;
  for (let i = 0; i < n; i++) arched(out, F, u0 + ((u1 - u0) * (i + 0.5)) / n, y, w, h - y, detail === 3 ? 3 : 1, { glass: gate ? DARK : rgb('5d554c'), bars: 0, edge: 0.08, proud: 0.05, sill: false, frame: SHADE });
}
function convento(out, detail) {
  // South wing beside the church, in two strips.
  wing(out, 10.1, 46.2, 7.6, 14.1, 5.4, detail);
  wing(out, 10.1, 46.2, 4.9, 7.9, 4.9, detail);
  const S = wallFace([10.1, 14.1], [46.2, 14.1]);
  [2.2, 6.4, 10.6, 14.2, 17.8, 23.2, 28, 33.2].forEach((u, i) => (i === 2 || i === 7 ? hole(out, S, u, 0.1, 1.1, 2.3, detail, { color: WOOD }) : hole(out, S, u, 1, 1, 1.6, detail)));
  for (const u of [4.3, 12.4, 20.5, 25.6, 30.6, 35.4]) stripe(out, S, u, -0.2, 4.6, detail);
  arcade(out, wallFace([35.3, 4.9], [14.2, 4.9]), 0.4, 20.6, 6, 2.4, 3.3, 0, detail);
  // Gallery along the church.
  wing(out, 9.9, 14.2, -16.2, 5, 4.3, detail);
  arcade(out, wallFace([14.2, 5], [14.2, -16.2]), 0.6, 20.8, 6, 2.45, 3.3, 0, detail);
  // East wing: flat part, low gabled part, the shop's projection.
  wing(out, 35.2, 45.6, -16.9, 7.5, 4.9, detail);
  wing(out, 45.4, 56.4, -16.1, -2.7, 4.4, detail);
  const Q = wallFace([56.4, -2.7], [56.4, -16.1]);
  if (detail > 0) for (const u of [3.5, 5.6, 10.6]) hole(out, Q, u, 1.1, 1.1, 1.5, detail);
  for (const u of [2, 7, 12]) stripe(out, Q, u, 0.2, 3.2, detail);
  const D = wallFace([45.6, 7.5], [45.6, -2.7]);
  hole(out, D, 6.6, 0, 2.2, 2.6, detail, { color: DARK });
  if (detail > 0) hole(out, D, 2.2, 1, 1, 1.5, detail);
  arcade(out, wallFace([35.2, -16.9], [35.2, 4.9]), 0.4, 21.4, 6, 2.4, 3.3, 0, detail);
  const e = 3.7,
    R = 5.1,
    xr = 38.8;
  for (const [a, b, z, rev] of [[35.2, 45.6, -16.8, false], [35.2, 45.6, -46.4, true]]) {
    const p = [[a, -1.6, z], [b, -1.6, z], [b, e, z], [xr, R, z], [a, e, z]];
    fan(out, 'wall', rev ? p.reverse() : p, WHITE);
  }
  quad4(out, 'wall', [45.6, -1.6, -16.8], [45.6, -1.6, -46.4], [45.6, e, -46.4], [45.6, e, -16.8], WHITE);
  quad4(out, 'wall', [35.2, -1.6, -46.4], [35.2, -1.6, -16.8], [35.2, e, -16.8], [35.2, e, -46.4], WHITE);
  quad4(out, 'roof', [46, e - 0.05, -16.8], [46, e - 0.05, -46.8], [xr, R + 0.05, -46.8], [xr, R + 0.05, -16.8], ROOF);
  quad4(out, 'roof', [34.9, e - 0.05, -46.8], [34.9, e - 0.05, -16.8], [xr, R + 0.05, -16.8], [xr, R + 0.05, -46.8], ROOF);
  const V = wallFace([45.6, -16.8], [45.6, -46.4]);
  if (detail > 0)   [2.5, 5.5, 7.8, 11, 14, 17, 20.5, 24, 27.2].forEach((u, i) => (i === 2 ? hole(out, V, u, 0, 1, 2.2, detail, { color: WOOD }) : hole(out, V, u, 1, 0.9, 1.6, detail)));
  if (detail > 1) [4, 9, 14, 19, 24].forEach((u) => hole(out, wallFace([35.2, -46.4], [35.2, -16.8]), u, 0.9, 1, 1.5, detail));
  // Wall with the wavy parapet between the two courts, and the west court's wings.
  wing(out, 8.4, 14.2, -46.2, -16.1, 4.5, detail);
  const W = wallFace([14.2, -16.3], [14.2, -46.2]);
  if (detail > 0) {
    waves(out, W, 0.2, 13, 4, 4.5, detail, { s: 0.7, high: 0.85, low: 0.15, ends: [true, false], t: 0.4 });
    waves(out, W, 16.8, W.length - 0.2, 4, 4.5, detail, { s: 0.7, high: 0.85, low: 0.15, ends: [false, true], t: 0.4 });
    curve(out, 'trim', W, [[13, 4.4, 5.35], [13.3, 4.4, 5.7], [13.6, 4.4, 6.4], [14.2, 4.4, 6.85], [14.9, 4.4, 7], [15.6, 4.4, 6.85], [16.2, 4.4, 6.4], [16.5, 4.4, 5.7], [16.8, 4.4, 5.35]], -0.4, 0, LIME);
    if (detail > 1) for (const d of [0]) arched(out, W, 14.9, 5.2, 0.45, 0.95, detail, { glass: DARK, bars: 0, edge: 0.08, sill: false, proud: 0.08 + d, frame: SHADE });
    for (const [u, w, y, h] of [[14.9, 3.8, 0, 3.9], [10.8, 2.4, 0.9, 3.6], [19, 2.4, 0.9, 3.6], [7.2, 2.4, 0.9, 3.6], [22.6, 2.4, 0.9, 3.6]]) arched(out, W, u, y, w, h - y, detail === 3 ? 3 : 1, { glass: rgb('5d554c'), bars: 0, edge: 0.1, proud: 0.06, sill: false, frame: SHADE });
  }
  wing(out, -28, 8.6, -46.2, -33.6, 4.2, detail);
  wing(out, -26.9, -15.8, -33.8, -14.7, 4.2, detail);
  if (detail > 0) {
    const K = wallFace([-26.9, -33.8], [-26.9, -14.7]);
    for (const u of [2.5, 6, 10, 14, 17]) hole(out, K, u, 1.1, 1, 1.4, detail);
    const M = wallFace([8.6, -46.2], [-28, -46.2]);
    for (const u of [3, 8, 13, 18, 24, 29, 33.5]) hole(out, M, u, 1.2, 1, 1.2, detail);
    for (const u of [3, 7, 12, 16]) hole(out, wallFace([-15.8, -14.7], [-15.8, -33.8]), u, 0.9, 1, 1.5, detail);
    for (const u of [4, 9, 14, 20]) hole(out, wallFace([-15.8, -33.6], [8.6, -33.6]), u, 0.9, 1, 1.5, detail);
  }
}
/** The curved wall with its row of arches that closes the inner patio to the north. */
function northGate(out, detail) {
  const z = -46,
    x = 23.5;
  const S = [[0, 9.2], [1, 9], [2, 8.5], [2.8, 7.7], [3.1, 7.4], [4.3, 7.3], [5.6, 6.5], [7.2, 6], [8.4, 5.4], [9.6, 4.9], [11.9, 4.7]];
  const half = detail === 0 ? [S[0], S[2], S[5], S[8], S[10]] : detail === 1 ? S.filter((_, i) => i % 2 === 0) : S;
  const top = (v) => { const a = Math.abs(v); for (let i = 0; i + 1 < half.length; i++) if (a <= half[i + 1][0]) return half[i][1] + ((half[i + 1][1] - half[i][1]) * (a - half[i][0])) / (half[i + 1][0] - half[i][0]); return half[half.length - 1][1]; };
  const F = wallFace([x - 11.8, z + 0.4], [x + 11.8, z + 0.4]),
    B = wallFace([x + 11.8, z - 0.4], [x - 11.8, z - 0.4]);
  const holes = [[0, 1.85, 5.2, 0], [3.7, 1.15, 4.1, 0], [-3.7, 1.15, 4.1, 0], [6.9, 1.2, 4.1, 1.2], [-6.9, 1.2, 4.1, 1.2], [10, 1.15, 4, 1.2], [-10, 1.15, 4, 1.2]].sort((a, b) => a[0] - b[0]);
  const pts = [...half.slice(1).reverse().map(([a, y]) => [11.8 - a, y]), ...half.map(([a, y]) => [11.8 + a, y])].filter(([u]) => u >= 0 && u <= 23.6);
  if (detail < 2) {
    curve(out, 'wall', F, [[0, -1.6, top(11.8)], ...pts.filter(([u]) => u > 0.01 && u < 23.59).map(([u, y]) => [u, -1.6, y]), [23.6, -1.6, top(11.8)]], -0.8, 0, WHITE);
    if (detail) for (const G of [F, B]) for (const [a, w, h, y] of holes) arched(out, G, 11.8 + a, y, 2 * w, h - y, 1, { glass: rgb('8a8374') });
    return;
  }
  // Open arches: solid piers and spandrels between them, cut at every change of the outline.
  const n = detail === 3 ? 12 : 8;
  let u = 0;
  const solid = (a, b, low) => { const cuts = [a, ...pts.map((p) => p[0]).filter((v) => v > a + 0.02 && v < b - 0.02), b]; curve(out, 'wall', F, cuts.map((v) => [v, typeof low === 'function' ? low(v) : low, top(v - 11.8)]), -0.8, 0, WHITE); };
  for (const [a, w, h, y] of holes) {
    const c = 11.8 + a;
    solid(u, c - w, -1.6);
    const arch = headOf(w, 'round', w, n).map(([p, q]) => [c + p, h - w + q]);
    const cuts = [...new Set([...arch.map((p) => p[0]), ...pts.map((p) => p[0]).filter((v) => v > c - w + 0.05 && v < c + w - 0.05)].map((v) => Math.round(v * 1e4) / 1e4))].sort((p, q) => p - q);
    const low = (v) => { const k = Math.min(1, Math.abs(v - c) / w); return h - w + w * Math.sqrt(Math.max(0, 1 - k * k)); };
    curve(out, 'wall', F, cuts.map((v) => [v, low(v), top(v - 11.8)]), -0.8, 0, WHITE, { under: true });
    if (y > 0) curve(out, 'wall', F, [[c - w - 0.02, -1.6, y], [c + w + 0.02, -1.6, y]], -0.8, 0, WHITE);
    u = c + w;
  }
  solid(u, 23.6, -1.6);
  for (const G of [F, B]) arched(out, G, 11.8, 6.6, 0.6, 1.2, detail, { glass: DARK, bars: 0, edge: 0.1, proud: 0.1, sill: false, frame: SHADE });
  if (detail === 3) for (let i = 0; i <= 14; i++) fbox(out, 'trim', F, 11.8 - 1.8 + i * 0.257 - 0.03, 11.8 - 1.8 + i * 0.257 + 0.03, 0, 1.5, -0.45, -0.39, IRON);
  for (const s of [-1, 1]) finial(out, [x + s * 11.4, z], 4.7, detail, 0.7);
  cross(out, [x, z], 9.15, 1.1, detail);
}
/** Forecourt wall with its row of ovals, the stepped garden gate and the mortuary chapel. */
function forecourt(out, detail) {
  const z = 24.8;
  if (detail === 0) return chapel(out, detail);
  abox(out, 'trim', [-10.6, -1.2, 15.5], [10.6, 0.04, z - 0.2], PAVE, { bottom: false });
  abox(out, 'trim', [-1.9, -1.2, z - 0.3], [1.9, 0.04, z + 5], PAVE, { bottom: false });
  const run = (a, b) => {
    const F = wallFace([a, z + 0.17], [b, z + 0.17]);
    if (detail === 1) return fbox(out, 'adobe', F, 0, b - a, -1.2, 1.7, -0.34, 0, ADOBE);
    fbox(out, 'adobe', F, 0, b - a, -1.2, 0.8, -0.34, 0, ADOBE);
    fbox(out, 'trim', F, -0.03, b - a + 0.03, 1.55, 1.72, -0.4, 0.06, CARVED, { bottom: true });
    fbox(out, 'trim', F, -0.03, b - a + 0.03, 0.74, 0.86, -0.38, 0.04, CARVED, { bottom: true });
    const n = Math.max(2, Math.round((b - a) / (detail === 3 ? 0.62 : 1.24)));
    // Little posts whose curved sides leave ovals between them.
    for (let i = 0; i <= n; i++) {
      const u = ((b - a) * i) / n,
        w = detail === 3 ? 0.21 : 0.36,
        t = 0.09;
      const prof = [[w, 0.85], [t, 1.2], [w, 1.56]];
      for (const [G, v] of [[F, u], [wallFace([b, z - 0.17], [a, z - 0.17]), b - a - u]])
        for (let k = 0; k < 2; k++) quad4(out, 'trim', G.P(v - prof[k][0], prof[k][1], -0.05), G.P(v + prof[k][0], prof[k][1], -0.05), G.P(v + prof[k + 1][0], prof[k + 1][1], -0.05), G.P(v - prof[k + 1][0], prof[k + 1][1], -0.05), ADOBE);
      if (detail === 3)
        for (let k = 0; k < 2; k++) {
          const [p, q] = [prof[k], prof[k + 1]];
          quad4(out, 'trim', F.P(u + p[0], p[1], -0.05), F.P(u + p[0], p[1], -0.29), F.P(u + q[0], q[1], -0.29), F.P(u + q[0], q[1], -0.05), ADOBE);
          quad4(out, 'trim', F.P(u - p[0], p[1], -0.29), F.P(u - p[0], p[1], -0.05), F.P(u - q[0], q[1], -0.05), F.P(u - q[0], q[1], -0.29), ADOBE);
        }
    }
  };
  run(-8.8, -2.2);
  run(2.2, 20);
  run(20.8, 33);
  run(33.8, 46);
  for (const x of [-2.2, 2.2, 20.4, 33.4, 46.3]) {
    abox(out, 'adobe', [x - 0.35, -1.2, z - 0.35], [x + 0.35, 2.3, z + 0.35], CARVED, { bottom: false });
    if (detail > 1) lathe(out, 'trim', [x, z], [[2.25, 0.55, 0.55], [2.4, 0.55, 0.55], [2.75, 0.14, 0.14]], 4, ADOBE, { rotation: Math.PI / 4, capBottom: true });
    if (detail === 3) lathe(out, 'trim', [x, z], [[2.7, 0.1, 0.1], [2.8, 0.16, 0.16], [3.1, 0.2, 0.2], [3.3, 0.03, 0.03]], 6, IRON);
  }
  // Stepped gate into the garden, and the garden's plain walls.
  const F = wallFace([-13.2, z + 0.25], [-8.7, z + 0.25]);
  const y = (u) => [2.7, 3.15, 3.6, 4.05, 4.4][Math.min(4, Math.floor((2.25 - Math.abs(u - 2.25)) / 0.42))];
  const steps5 = [0, 0.42, 0.84, 1.26, 1.68];
  if (detail === 1) {
    fbox(out, 'adobe', F, 0, 4.5, -1.2, 2.9, -0.5, 0, ADOBE);
    fbox(out, 'adobe', F, 1.1, 3.4, 2.8, 4.2, -0.5, 0, ADOBE);
    arched(out, F, 2.25, 0, 2.5, 3.1, 1, { glass: rgb('6f6354') });
  } else {
    steps5.forEach((a, i) => {
      const [h, base] = [y(a + 0.05), y(a - 0.37)];
      if (i === 0) for (const [p, q] of [[0, 1], [3.5, 4.5]]) fbox(out, 'adobe', F, p, q, -1.2, 2.7, -0.5, 0, ADOBE);
      else fbox(out, 'adobe', F, a, 4.5 - a, base - 0.05, h, -0.5, 0, ADOBE);
    });
    const p = headOf(1.25, 'round', 1.25, detail === 3 ? 12 : 8).map(([a, b]) => [2.25 + a, 1.75 + b]);
    curve(out, 'adobe', F, p.map(([a, b]) => [a, b, 3.12]), -0.5, 0, ADOBE, { under: true });
    fbox(out, 'adobe', F, 0.98, 3.52, 2.68, 3.15, -0.48, -0.02, ADOBE);
    cross(out, [-10.95, z], 4.35, 0.7, detail);
  }
  for (const [x0, z0, x1, z1] of [[-33.6, z - 0.2, -13, z + 0.2], [-10.8, 16.6, -10.4, 24.8], [-33.6, 13.6, -10.4, 14]]) abox(out, 'adobe', [x0, -1.2, z0], [x1, 2.1, z1], ADOBE, { bottom: false });
  abox(out, 'trim', [-33.6, -1.2, 18.1], [-10.5, 0.04, 19.4], PAVE, { bottom: false });
  chapel(out, detail);
}
function chapel(out, detail) {
  const [x0, x1, z0, z1] = [-39.8, -33.5, 15.6, 21.9],
    h = 5.2;
  const E = wallFace([x1, z1], [x1, z0]),
    m = E.length / 2;
  wing(out, x0, x1, z0, z1, h, detail);
  lathe(out, 'wall', [-36.9, 18.75], [[4.7, 2.3, 2.3], [5.9, 1.9, 1.9], [6.7, 1, 1], [6.95, 0.1, 0.1]], [6, 10, 16, 24][detail], LIME);
  if (detail > 0) strip(out, 'trim', outwardRing(rect(x0, x1, z0, z1)), [[-0.02, h - 0.3], [0.18, h - 0.2], [0.18, h], [-0.02, h + 0.02]], LIME, { closed: true });
  // Bell gable over the east front.
  fbox(out, 'wall', E, m - 1.35, m + 1.35, h - 0.1, h + 1.6, -0.75, 0, WHITE);
  fbox(out, 'wall', E, m - 0.75, m + 0.75, h + 1.5, h + (detail < 2 ? 3.3 : 2.75), -0.75, 0, WHITE);
  if (detail > 1) {
    disc(out, 'wall', E, m, h + 2.72, 0.75, -0.75, 0, detail === 3 ? 20 : 12, WHITE);
    fbox(out, 'trim', E, m - 1.45, m + 1.45, h + 1.5, h + 1.66, -0.82, 0.08, LIME, { bottom: true });
    const back = wallFace([x1 - 0.75, z0], [x1 - 0.75, z1]);
    for (const [u, y] of [[-0.62, h + 0.15], [0.62, h + 0.15], [0, h + 1.75]])
      for (const G of [E, back]) {
        arched(out, G, m + u, y, 0.72, 1.12, detail, { glass: rgb('8f9aa3'), bars: 0, edge: 0.05, proud: 0.07, sill: false, frame: SHADE });
        if (detail === 3) { const [x, , z] = G.P(m + u, 0, 0.02); lathe(out, 'trim', [x, z], [[y + 0.35, 0.24, 0.24], [y + 0.5, 0.18, 0.18], [y + 0.75, 0.12, 0.12], [y + 0.82, 0.03, 0.03]], 8, IRON, { capBottom: true }); }
      }
    for (const u of [0.35, 5.95]) { const [x, , z] = E.P(u, 0, -0.3); finial(out, [x, z], h, detail, 0.55); }
  }
  cross(out, [x1 - 0.35, 18.75], h + 3.35, 1, detail);
  if (detail === 0) return;
  arched(out, E, m, 0, 1.6, 2.6, detail, { glass: DARK, bars: detail === 3 ? 3 : 0, edge: 0.12, sill: false, frame: LIME });
  if (detail > 1) for (const s of [-1, 1]) { fbox(out, 'trim', E, m + s * 1.75 - 0.4, m + s * 1.75 + 0.4, 1.3, 2.1, 0, 0.14, RED); gablet(out, E, m + s * 1.75, 0.95, 2.05, 2.5, 0, 0.16, RED); flat(out, 'glass', E, m + s * 1.75 - 0.24, m + s * 1.75 + 0.24, 1.45, 1.98, 0.17, DARK); }
}
function build(out, detail) {
  church(out, detail);
  tower(out, -1, detail);
  tower(out, 1, detail);
  portal(out, detail);
  convento(out, detail);
  northGate(out, detail);
  forecourt(out, detail);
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
