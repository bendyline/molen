/**
 * Dohány Street Synagogue, Budapest: the Great Synagogue by Ludwig Förster (1854-1859), Europe's largest,
 * in Moorish style, with the Jewish Museum of 1931 that continues its left wing.
 *
 * Frame (footprint.json): the origin lies on the axis between the towers, +Z looks south-west out of the
 * front into Dohány Street, +X runs south-east. Two square towers with octagonal tops and gilded onion domes
 * flank the front with its rose and portal; a gabled hall runs back to the north-east; two short wings with
 * onion-topped corner turrets come forward to the street and hold the forecourt between them. A limestone
 * arcade follows the garden side of the hall.
 * The walls are yellow brick with red courses. `wall` cuts them into layers at every course, sill, spring and
 * arch step, so courses and openings share one skin. Plan depths and heights come from four photographs solved
 * together against the mapped outline.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, gableRoof, lathe, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  tile: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  lead: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.55, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.1 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.3 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const YELLOW = rgb('d5bb91'),
  RED = rgb('b26e52'),
  MIX = rgb('c9a67e'),
  TILE = rgb('b57055'),
  STAR = rgb('e4d6b8'),
  ROSE = rgb('c5937a'),
  STONE = rgb('bfb299'),
  STONE_DARK = rgb('9d927c'),
  PALE = rgb('d8d0bd'),
  GREY = rgb('a29f96'),
  GREY_DARK = rgb('85827a'),
  SHADE = rgb('6e5347');
const LEAD = rgb('4a4745'),
  LEAD_DARK = rgb('3c3a39'),
  CROWN = rgb('66645f'),
  ROOF = rgb('77706a'),
  GOLD = rgb('cda547'),
  IRON = rgb('3b3d3f'),
  GLASS = rgb('48525a'),
  GLASS_PALE = rgb('98a3a8'),
  DARK = rgb('33291f'),
  SIGN = rgb('6b3f3a'),
  OCHRE = rgb('b99b62');

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A block on a wall, from d0 to d1. */
const block = (out, slot, F, a, b, y, Y, d, color, d0 = 0) => fbox(out, slot, F, a, b, y, Y, d0, d, color, { bottom: true });

const S = (x, z) => facade([x, z], [1, 0]),
  N = (x, z) => facade([x, z], [-1, 0]),
  W = (x, z) => facade([x, z], [0, 1]),
  E = (x, z) => facade([x, z], [0, -1]);

// ---- Outlines ------------------------------------------------------------------------------------------
/** A round-headed outline from its left foot over the crown to its right foot. */
function arch({ u, half, low, spring }, n) {
  const p = [];
  for (let i = 0; i <= 2 * n; i++) {
    const a = Math.PI * (1 - i / (2 * n));
    p.push([u + half * Math.cos(a), spring + half * Math.sin(a)]);
  }
  return low === undefined ? p : [[u - half, low], ...p, [u + half, low]];
}
/** A closed circle, clockwise from the left, its first point repeated. */
const circle = (u, y, r, n, turn = 0) => Array.from({ length: n + 1 }, (_, i) => [u - r * Math.cos((i / n) * Math.PI * 2 + turn), y + r * Math.sin((i / n) * Math.PI * 2 + turn)]);
/** A star of k points. */
const star = (u, y, r, k, q = 0.6) => Array.from({ length: 2 * k + 1 }, (_, i) => [u - r * (i % 2 ? q : 1) * Math.sin((i / k) * Math.PI), y + r * (i % 2 ? q : 1) * Math.cos((i / k) * Math.PI)]).reverse();

/** The face between two outlines of one point count; `colors` alternates along it. */
function between(out, slot, F, a, b, dA, dB, colors) {
  const list = Array.isArray(colors[0]) ? colors : [colors];
  for (let i = 0; i + 1 < a.length; i++) quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), list[i % list.length]);
}
/** A flat face inside an outline that runs clockwise. */
const pane = (out, slot, F, outline, d, color) => fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
const disc = (out, slot, F, u, y, r, n, d, color) => pane(out, slot, F, circle(u, y, r, n).slice(0, -1), d, color);

// ---- Walls ---------------------------------------------------------------------------------------------
/** Bands of ornament run round every wall at these heights, so the red courses stop there. */
const COURSES = [2.95, 3.9, 4.85, 5.8, 6.75, 7.7, 10.4, 11.3, 12.25, 13.2, 14.15, 15.1, 18.1, 19.05, 20];
const UPPER = [23.2, 24.15, 25.1, 26.05, 27, 27.95, 28.9, 29.85];
const REAR = Array.from({ length: 28 }, (_, i) => 1.4 + i * 0.885);

/**
 * A brick wall from u0 to u1 with red courses and openings. Holes are arches {u, half, low, spring} or
 * circles {u, y, r}. `slope` narrows the wall above a height for a gable: [eaves, ridge].
 */
function wall(out, F, u0, u1, y0, y1, detail, { holes = [], courses = COURSES, tall = 0.28, slope, base = YELLOW, steps = 5 } = {}) {
  if (detail === 0) {
    flat(out, 'brick', F, u0, u1, y0, y1, 0, MIX);
    return;
  }
  // From afar the courses melt into one colour.
  if (detail === 1) return wall(out, F, u0, u1, y0, y1, 2, { holes, courses: [], slope, base: base === YELLOW ? MIX : base, steps });
  const red = courses.filter((y) => y > y0 && y + tall < y1).map((y) => [y, y + tall]);
  const cut = new Set([y0, y1, ...red.flat()]);
  const span = holes.map((h) => {
    const low = h.r ? h.y - h.r : h.low,
      top = h.r ? h.y + h.r : h.spring + h.half;
    if (h.r) for (let i = 0; i <= 2 * steps; i++) cut.add(h.y - h.r * Math.cos((i / (2 * steps)) * Math.PI));
    else {
      cut.add(Math.max(low, y0));
      for (let i = 0; i <= steps; i++) cut.add(h.spring + h.half * Math.sin((i / steps) * Math.PI * 0.5));
    }
    const at = (y) => {
      const w = h.r ? Math.sqrt(Math.max(0, h.r ** 2 - (y - h.y) ** 2)) : y <= h.spring ? h.half : Math.sqrt(Math.max(0, h.half ** 2 - (y - h.spring) ** 2));
      return [h.u - w, h.u + w];
    };
    return { low, top, at };
  });
  if (slope) cut.add(slope[0]);
  const lim = (y) => {
    if (!slope || y <= slope[0]) return [u0, u1];
    const t = ((y - slope[0]) / (slope[1] - slope[0])) * ((u1 - u0) / 2);
    return [u0 + t, u1 - t];
  };
  const ys = [...cut].filter((y) => y >= y0 - 1e-6 && y <= y1 + 1e-6).sort((a, b) => a - b);
  const levels = ys.filter((y, i) => i === 0 || y - ys[i - 1] > 1e-4);
  for (let i = 0; i + 1 < levels.length; i++) {
    const [a, b] = [levels[i], levels[i + 1]],
      m = (a + b) / 2;
    const color = red.some(([p, q]) => m > p && m < q) ? RED : base;
    const open = span.filter((h) => h.low < m && h.top > m).map((h) => [h.at(a), h.at(b)]).sort((p, q) => p[0][0] - q[0][0]);
    const [la, lb] = [lim(a), lim(b)];
    const edges = [la[0], lb[0]];
    const put = (p, q, r, s) => {
      const [A, B2, C, D] = [F.P(p, a), F.P(q, a), F.P(r, b), F.P(s, b)];
      if (r - s < 1e-4) tri(out, 'brick', A, B2, C, color);
      else if (q - p < 1e-4) tri(out, 'brick', A, C, D, color);
      else quad4(out, 'brick', A, B2, C, D, color);
    };
    for (const [p, q] of open) {
      put(edges[0], p[0], q[0], edges[1]);
      edges[0] = p[1];
      edges[1] = q[1];
    }
    put(edges[0], la[1], lb[1], edges[1]);
  }
}

// ---- Ornament ------------------------------------------------------------------------------------------
/** A strip of star tiles, lying or standing. */
function starStrip(out, F, a, b, y, Y, detail, d = 0.07) {
  if (detail < 2) return;
  flat(out, 'tile', F, a, b, y, Y, detail === 3 ? d : 0.08, TILE);
  if (detail < 3) return;
  const lying = b - a > Y - y,
    long = lying ? b - a : Y - y,
    n = Math.max(1, Math.round(long / 0.62)),
    r = (Math.min(b - a, Y - y) / 2) * 0.8;
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) * long) / n;
    const [u, v] = lying ? [a + t, (y + Y) / 2] : [(a + b) / 2, y + t];
    quad4(out, 'tile', F.P(u, v - r, d + 0.05), F.P(u + r, v, d + 0.05), F.P(u, v + r, d + 0.05), F.P(u - r, v, d + 0.05), STAR);
  }
}
/** Star strips with red lozenges on yellow brick: a strip at foot and head, or at the foot alone under a cornice. */
function ornament(out, F, a, b, y, Y, detail, { head = true } = {}) {
  if (detail === 0 || b - a < 0.3) return;
  if (detail === 1) {
    flat(out, 'tile', F, a, b, y, Y, 0.12, rgb('bf8864'));
    return;
  }
  const s = Math.min(0.34, (Y - y) * 0.28);
  starStrip(out, F, a, b, y, y + s, detail);
  if (head) starStrip(out, F, a, b, Y - s, Y, detail);
  const h = (Y - y - (head ? 2 : 1) * s) / 2 - 0.04,
    m = (y + Y + (head ? 0 : s)) / 2,
    n = Math.max(1, Math.round((b - a) / (detail === 3 ? 1.12 : 1.7))),
    w = Math.min(0.5, ((b - a) / n) * 0.46) * (detail === 3 ? 1 : 1.35);
  for (let i = 0; i < n; i++) {
    const u = a + ((i + 0.5) * (b - a)) / n;
    quad4(out, 'tile', F.P(u, m - h, 0.05), F.P(u + w, m, 0.05), F.P(u, m + h, 0.05), F.P(u - w, m, 0.05), RED);
    if (detail === 3) quad4(out, 'tile', F.P(u, m - h * 0.3, 0.1), F.P(u + w * 0.3, m, 0.1), F.P(u, m + h * 0.3, 0.1), F.P(u - w * 0.3, m, 0.1), STAR);
  }
}
/** Cut-out leaves standing in a row on a parapet. */
function crest(out, F, a, b, y, tall, detail, { step = 0.62, d = 0.3, color = GREY, slab = false } = {}) {
  if (detail === 0 || b - a < 0.4) return;
  if (detail === 1) {
    fbox(out, 'stone', F, a, b, y, y + tall * 0.75, d - 0.2, d, color);
    return;
  }
  const n = Math.max(1, Math.round((b - a) / step)),
    w = (b - a) / n / 2;
  for (let i = 0; i < n; i++) {
    const u = a + (2 * i + 1) * w;
    const o = detail === 3 ? [[u - w * 0.9, y], [u - w * 0.45, y + tall * 0.35], [u - w * 0.8, y + tall * 0.6], [u, y + tall], [u + w * 0.8, y + tall * 0.6], [u + w * 0.45, y + tall * 0.35], [u + w * 0.9, y]] : [[u - w * 0.85, y], [u - w * 0.5, y + tall * 0.8], [u + w * 0.5, y + tall * 0.8], [u + w * 0.85, y]];
    if (detail === 3 && slab) {
      const p = [[u - w * 0.88, y], [u - w * 0.88, y + tall * 0.72], [u - w * 0.45, y + tall], [u + w * 0.45, y + tall], [u + w * 0.88, y + tall * 0.72], [u + w * 0.88, y]];
      pane(out, 'stone', F, p, d, color);
      pane(out, 'stone', { P: (h, v, e) => F.P(2 * u - h, v, e) }, p, d - 0.2, GREY_DARK);
      between(out, 'stone', F, p, p, d - 0.2, d, GREY_DARK);
    } else if (detail === 3) {
      // The leaf is waisted, so it is drawn as foot and head.
      for (const e of [d, d - 0.15]) {
        const q = [[o[0], o[6], o[5], o[1]], [o[1], o[5], o[4], o[2]]];
        for (const r of q) {
          const p = r.map(([s, h]) => F.P(s, h, e));
          quad4(out, 'stone', ...(e === d ? p : p.reverse()), color);
        }
        const t = [o[2], o[4], o[3]].map(([s, h]) => F.P(s, h, e));
        tri(out, 'stone', ...(e === d ? t : t.reverse()), color);
      }
      between(out, 'stone', F, o, o, d - 0.15, d, GREY_DARK);
    } else {
      pane(out, 'stone', F, o, d, color);
      pane(out, 'stone', { P: (s, h, e) => F.P(2 * u - s, h, e) }, o, d - 0.15, GREY_DARK);
    }
  }
}
/** Crowning cornice of a wall. */
function crown(out, F, a, b, y, Y, d, detail, color = GREY) {
  if (detail === 0) return;
  if (detail < 3) block(out, 'stone', F, a, b, y, Y, d, color);
  else {
    block(out, 'stone', F, a, b, y, y + (Y - y) * 0.45, d * 0.6, GREY_DARK);
    block(out, 'stone', F, a, b, y + (Y - y) * 0.45, Y, d, color);
  }
}
/** A row of little brackets carrying arches under a cornice. */
function corbels(out, F, a, b, y, Y, detail, step = 0.62) {
  if (detail < 2) return;
  flat(out, 'tile', F, a, b, y, Y, 0.06, SHADE);
  const n = Math.max(2, Math.round((b - a) / (detail === 3 ? step : step * 2)));
  for (let i = 0; i < n; i++) {
    const u = a + ((i + 0.5) * (b - a)) / n,
      w = ((b - a) / n) * 0.24;
    if (detail === 2) flat(out, 'stone', F, u - w * 1.4, u + w * 1.4, y + 0.1, Y, 0.16, STONE);
    else {
      block(out, 'stone', F, u - w, u + w, y + 0.12, y + (Y - y) * 0.62, 0.3, STONE);
      block(out, 'stone', F, u - w * 1.7, u + w * 1.7, y + (Y - y) * 0.62, Y, 0.44, PALE);
    }
  }
}

/** Reveal, sill and pane of an opening whose hole `wall` has left. */
function reveal(out, F, o, d, stoneColor, glass = 'glass', color = GLASS, slot = 'stone') {
  const rim = o[0][0] === o.at(-1)[0] ? o : [...o, o[0]];
  between(out, slot, F, rim, rim, 0, -d, stoneColor);
  pane(out, glass, F, o, -d, color);
}

/** The terracotta frame of star tiles round an arched opening, with a corded inner moulding. */
function hood(out, F, w, detail, { inner = 0.22, outer = 0.72, foot = w.low } = {}) {
  const n = pick(detail, 1, 2, 3, 5);
  const a = arch({ ...w, low: foot, half: w.half + outer }, n),
    b = arch({ ...w, low: foot, half: w.half + inner }, n),
    c = arch({ ...w, low: foot }, n);
  if (detail === 1) {
    pane(out, 'tile', F, a, 0.12, TILE);
    return;
  }
  if (detail === 2) {
    between(out, 'tile', F, a, b, 0.09, 0.09, TILE);
    between(out, 'stone', F, b, c, 0.09, 0.09, STONE);
    return;
  }
  between(out, 'tile', F, a, a, 0, 0.1, GREY_DARK);
  between(out, 'tile', F, a, b, 0.1, 0.1, TILE);
  between(out, 'stone', F, b, c, 0.16, 0.02, STONE_DARK);
  between(out, 'stone', F, b, b, 0.1, 0.16, STONE_DARK);
  // Stars round the frame.
  const m = w.half + (inner + outer) / 2,
    r = (outer - inner) * 0.38;
  const put = (u, y) => quad4(out, 'tile', F.P(u, y - r, 0.15), F.P(u + r, y, 0.15), F.P(u, y + r, 0.15), F.P(u - r, y, 0.15), STAR);
  const legs = Math.max(0, Math.round((w.spring - foot) / 0.66));
  for (let i = 0; i < legs; i++) for (const s of [-1, 1]) put(w.u + s * m, foot + ((i + 0.5) * (w.spring - foot)) / legs);
  const k = Math.round((Math.PI * m) / 0.66);
  for (let i = 0; i < k; i++) {
    const t = ((i + 0.5) / k) * Math.PI;
    put(w.u + m * Math.cos(t), w.spring + m * Math.sin(t));
  }
}

/** Glass and stone tracery of a two- or three-light window: columns, round heads, circles and a sill. */
function tracery(out, F, w, lights, detail) {
  const { u, half, low, spring } = w,
    top = spring + half,
    n = pick(detail, 1, 2, 3, 5);
  if (detail < 3) {
    pane(out, 'glass', F, arch(w, n), pick(detail, 0.14, 0.24, 0.06), GLASS);
    if (detail < 2) return;
    for (let i = 1; i < lights; i++) {
      const c = u - half + (2 * half * i) / lights;
      flat(out, 'stone', F, c - 0.09, c + 0.09, low, spring, 0.16, PALE);
    }
    flat(out, 'stone', F, u - half, u + half, low, low + 0.8, 0.14, STONE);
    flat(out, 'stone', F, u - half, u + half, spring - 0.35, spring - 0.1, 0.15, PALE);
    return;
  }
  reveal(out, F, arch(w, n), 0.55, STONE);
  const d = -0.3,
    sill = low + 0.95,
    r = half / lights,
    foot = spring - 0.25 - r * 0.2;
  // Balustrade panel under the lights.
  flat(out, 'stone', F, u - half, u + half, low, sill, d + 0.02, PALE);
  for (let i = 0; i < lights; i++) disc(out, 'glass', F, u - half + r * (2 * i + 1), (low + sill) / 2, 0.26, 6, d + 0.08, GLASS);
  // Columns.
  for (let i = 0; i <= lights; i++) {
    const c = Math.max(u - half + 0.1, Math.min(u + half - 0.1, u - half + 2 * r * i));
    block(out, 'stone', F, c - 0.08, c + 0.08, sill, foot, d + 0.1, PALE, -0.42);
    block(out, 'stone', F, c - 0.13, c + 0.13, foot - 0.28, foot, d + 0.17, PALE, -0.42);
    block(out, 'stone', F, c - 0.13, c + 0.13, sill, sill + 0.16, d + 0.17, PALE, -0.42);
  }
  // Heads of the lights, and circles in the crown.
  for (let i = 0; i < lights; i++) {
    const c = u - half + r * (2 * i + 1);
    const a = arch({ u: c, half: r, spring: foot }, 3),
      b = arch({ u: c, half: r - 0.14, spring: foot }, 3);
    between(out, 'stone', F, a, b, d, d, PALE);
  }
  const y = foot + r,
    big = Math.min((top - y) * 0.42, half * 0.42);
  const ring = (cu, cy, cr) => {
    between(out, 'stone', F, circle(cu, cy, cr, 10), circle(cu, cy, cr - 0.12, 10), d + 0.02, d + 0.02, PALE);
    between(out, 'stone', F, star(cu, cy, cr - 0.1, 6, 0.55), star(cu, cy, (cr - 0.1) * 0.66, 6, 0.55), d, d, PALE);
  };
  ring(u, top - big - 0.06, big);
  for (const s of [-1, 1]) between(out, 'stone', F, circle(u + s * (big + (half - big) * 0.42), y + big * 0.62, (half - big) * 0.44, 8), circle(u + s * (big + (half - big) * 0.42), y + big * 0.62, (half - big) * 0.44 - 0.1, 8), d + 0.02, d + 0.02, PALE);
  // Leaded grille.
  for (let i = 0; i < lights; i++) {
    const c = u - half + r * (2 * i + 1);
    flat(out, 'glass', F, c - 0.05, c + 0.05, sill, foot + r * 0.7, -0.5, GLASS_PALE);
    for (let v = sill + 0.45; v < foot; v += 0.5) flat(out, 'glass', F, c - r + 0.1, c + r - 0.1, v - 0.04, v + 0.04, -0.5, GLASS_PALE);
  }
}
/** A large window with everything round it; `holes` receives its opening. */
function bigWindow(out, F, w, lights, detail, frill) {
  hood(out, F, w, detail, frill);
  tracery(out, F, w, lights, detail);
  if (detail >= 2) block(out, 'stone', F, w.u - w.half - 0.8, w.u + w.half + 0.8, w.low - 0.25, w.low, 0.36, STONE_DARK);
}
/** A small round-headed window; `steps` as in the wall that leaves its hole. */
function small(out, F, w, detail, { frame = true, color = GLASS, flowers = false, steps = 5 } = {}) {
  const n = pick(detail, 1, 1, 2, 3);
  if (detail < 3) {
    if (frame && detail === 2) between(out, 'tile', F, arch({ ...w, low: undefined, half: w.half + 0.28 }, n), arch({ ...w, low: undefined }, n), 0.08, 0.08, RED);
    pane(out, 'glass', F, arch(w, n), pick(detail, 0.14, 0.12, 0.08), color);
    return;
  }
  reveal(out, F, arch(w, steps), 0.35, YELLOW, 'glass', color, 'brick');
  if (frame) {
    between(out, 'tile', F, arch({ ...w, low: undefined, half: w.half + 0.3 }, n), arch({ ...w, low: undefined, half: w.half + 0.02 }, n), 0.08, 0.08, RED);
    between(out, 'tile', F, arch({ ...w, low: undefined, half: w.half + 0.3 }, n), arch({ ...w, low: undefined, half: w.half + 0.3 }, n), 0, 0.08, RED);
  }
  if (flowers) for (let y = w.low + w.half; y < w.spring + w.half * 0.5; y += w.half * 1.7) pane(out, 'tile', F, star(w.u, y, w.half * 0.72, 6, 0.4).slice(0, -1), -0.28, STAR);
}
/** A ground-floor arch: tile frame, deep reveal, dark inside. */
function gate(out, F, w, detail, { depth = 0.9, frame = 0.62, surround = PALE, inside = DARK } = {}) {
  const n = pick(detail, 1, 2, 3, 5);
  const o = arch(w, n);
  if (detail < 3) {
    if (frame) pane(out, 'tile', F, arch({ ...w, half: w.half + frame }, n), pick(detail, 0.1, 0.12, 0.08), TILE);
    if (detail === 2) between(out, 'stone', F, arch({ ...w, half: w.half + 0.25 }, n), o, 0.14, 0.14, surround);
    pane(out, 'door', F, o, pick(detail, 0.2, 0.24, 0.16), inside);
    return;
  }
  if (frame) hood(out, F, w, detail, { inner: 0.24, outer: frame });
  const rim = [...o, o[0]];
  between(out, 'stone', F, rim, rim, 0.02, -depth, surround);
  pane(out, 'door', F, o, -depth, inside);
}

/** A pumpkin dome of n gores: profile [y, r], then its urn and spike. */
function onion(out, [x, z], profile, gores, urn, detail, color = LEAD) {
  if (detail < 3) {
    const keep = detail === 2 ? profile : profile.filter((_, i) => i % 2 === 0 || i === profile.length - 1);
    lathe(out, 'lead', [x, z], keep.map(([y, r]) => [y, r, r]), pick(detail, 5, 8, gores > 12 ? 14 : 8), color, { capBottom: true });
  } else {
    const at = (i, [y, r]) => {
      const a = (i / (2 * gores)) * Math.PI * 2,
        q = i % 2 ? r : r * 0.955;
      return [x + q * Math.cos(a), y, z + q * Math.sin(a)];
    };
    for (let j = 0; j + 1 < profile.length; j++) for (let i = 0; i < 2 * gores; i++) quad4(out, 'lead', at(i, profile[j]), at(i, profile[j + 1]), at(i + 1, profile[j + 1]), at(i + 1, profile[j]), color);
    fan(out, 'lead', Array.from({ length: 2 * gores }, (_, i) => at(2 * gores - i, profile.at(-1))), color);
  }
  if (detail > 0) lathe(out, 'lead', [x, z], (detail === 1 ? [urn[0], urn[4], urn.at(-1)] : urn).map(([y, r]) => [y, r, r]), pick(detail, 4, 4, gores > 12 ? 6 : 4, 10), LEAD_DARK, { capBottom: true });
}
const profileRadius = (profile, y) => {
  const j = Math.max(1, profile.findIndex((p) => p[0] >= y));
  const [a, b] = [profile[j - 1], profile[j]];
  return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
};

// ---- Towers --------------------------------------------------------------------------------------------
const TOP = 22.5, // cornice of the front
  WING = 17.6; // brickwork of the wings
const BIG = [[35.5, 1.25], [36.2, 1.8], [37, 2.24], [37.9, 2.51], [38.8, 2.6], [39.7, 2.52], [40.6, 2.22], [41.4, 1.66], [42, 0.95], [42.28, 0.42]];
const BIG_URN = [[42.2, 0.4], [42.42, 0.2], [42.6, 0.46], [42.85, 0.6], [43.35, 0.64], [43.37, 0.13], [43.9, 0.07], [45.7, 0.03]];
const LITTLE = [[18.05, 0.42], [18.45, 0.68], [18.9, 0.84], [19.35, 0.85], [19.75, 0.68], [20.03, 0.4], [20.15, 0.2]];
const LITTLE_URN = [[20.1, 0.2], [20.24, 0.11], [20.34, 0.26], [20.48, 0.34], [20.76, 0.36], [20.78, 0.08], [21.8, 0.03]];

const octagon = ([cx, cz], flats) => Array.from({ length: 8 }, (_, i) => {
  const a = Math.PI * (0.625 - i / 4),
    r = flats / 2 / Math.cos(Math.PI / 8);
  return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
});
const ringFaces = (ring) => ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));

function octagonTop(out, c, detail) {
  if (detail === 0) {
    lathe(out, 'brick', c, [[TOP - 0.1, 2.54, 2.54], [34.2, 2.54, 2.54]], 8, MIX, { capTop: false, rotation: Math.PI / 8 });
    lathe(out, 'stone', c, [[34.2, 2.54, 2.54], [35.6, 3.05, 3.05]], 8, GREY, { rotation: Math.PI / 8 });
    lathe(out, 'tile', c, [[31, 2.66, 2.66], [33.7, 2.66, 2.66]], 8, PALE, { rotation: Math.PI / 8, capBottom: true });
    lathe(out, 'gold', c, [[39.2, 2.78, 2.78], [40.3, 2.6, 2.6]], 8, GOLD, { capBottom: true });
    onion(out, c, [[35.5, 1.3], [36.4, 2], [37.6, 2.5], [38.8, 2.62], [40.1, 2.45], [41.2, 1.8], [42, 0.8], [43.2, 0.6], [44.8, 0.08]], 8, BIG_URN, 0);
    return;
  }
  const faces = ringFaces(octagon(c, 4.7));
  faces.forEach((F, i) => {
    const L = F.length,
      m = L / 2,
      light = { u: m, half: 0.42, low: 25, spring: 29.15 };
    wall(out, F, 0, L, TOP - 0.1, 34, detail, { courses: UPPER, holes: detail === 3 ? [light] : [], steps: 3 });
    // Pierced lancet.
    if (detail === 3) {
      reveal(out, F, arch(light, 3), 0.4, STONE);
      for (let k = 0; k < 6; k++) between(out, 'stone', F, circle(m, 25.45 + k * 0.74, 0.41, 6), circle(m, 25.45 + k * 0.74, 0.25, 6), -0.2, -0.2, PALE);
      const w = { ...light, low: 27.6 };
      between(out, 'tile', F, arch({ ...w, half: 0.8 }, 3), arch({ ...w, half: 0.56 }, 3), 0.09, 0.09, STONE_DARK);
      between(out, 'tile', F, arch({ ...w, half: 0.8 }, 3), arch({ ...w, half: 0.8 }, 3), 0, 0.09, STONE_DARK);
      block(out, 'stone', F, m - 0.58, m + 0.58, 24.8, 25, 0.22, STONE_DARK);
    } else {
      if (detail === 2) pane(out, 'tile', F, arch({ ...light, low: 25, half: 0.62 }, 2), 0.07, STONE);
      pane(out, 'glass', F, arch(light, detail), 0.14, GLASS);
    }
    // Clock stage: clocks to the four quarters, stars between them.
    starStrip(out, F, 0.03, L - 0.03, 30.75, 31.05, detail);
    flat(out, 'stone', F, 0, L, 31.05, 33.65, detail === 1 ? 0.12 : 0.08, PALE);
    starStrip(out, F, 0.03, L - 0.03, 33.65, 33.95, detail);
    const y = 32.35,
      clock = i % 2 === 0,
      k = pick(detail, 6, 6, 8, 12);
    if (detail === 3) between(out, 'stone', F, circle(m, y, 0.9, k), circle(m, y, 0.74, k), 0.16, 0.16, STONE_DARK);
    disc(out, clock ? 'tile' : 'glass', F, m, y, detail === 3 ? 0.76 : 0.8, k, detail === 1 ? 0.24 : 0.14, clock ? rgb('b9c3c8') : GLASS);
    if (detail === 3) {
      if (clock) {
        for (let h = 0; h < 12; h++) {
          const a = (h / 12) * Math.PI * 2,
            [s, q] = [Math.sin(a), Math.cos(a)];
          const p = (r, w) => F.P(m + s * r + q * w, y + q * r - s * w, 0.19);
          quad4(out, 'iron', p(0.5, -0.045), p(0.5, 0.045), p(0.68, 0.045), p(0.68, -0.045), IRON);
        }
        flat(out, 'iron', F, m - 0.04, m + 0.04, y, y + 0.58, 0.2, IRON);
        quad4(out, 'iron', F.P(m - 0.04, y - 0.05, 0.2), F.P(m + 0.02, y - 0.05, 0.2), F.P(m + 0.3, y + 0.24, 0.2), F.P(m + 0.24, y + 0.3, 0.2), IRON);
      } else between(out, 'stone', F, star(m, y, 0.74, 6, 0.58), star(m, y, 0.5, 6, 0.58), 0.2, 0.2, PALE);
      for (const [s, t] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) disc(out, 'glass', F, m + s * 0.75, y + t * 1.02, 0.13, 5, 0.14, GLASS);
    }
    corbels(out, F, 0, L, 34, 34.9, detail, 0.49);
  });
  // Cornice and crest.
  const out1 = octagon(c, 5.3),
    out2 = octagon(c, 5.8);
  if (detail === 1) lathe(out, 'stone', c, [[34, 2.55, 2.55], [34.9, 2.95, 2.95], [35.55, 3.1, 3.1]], 8, GREY, { rotation: Math.PI / 8 });
  else {
    lathe(out, 'stone', c, [[34.85, 2.2, 2.2], [34.86, 2.88, 2.88], [35.15, 2.92, 2.92], [35.2, 3.12, 3.12], [35.55, 3.14, 3.14]], 8, GREY, { rotation: Math.PI / 8 });
    ringFaces(detail === 3 ? out2 : out1).forEach((F) => crest(out, F, 0.05, F.length - 0.05, 35.52, 0.62, detail, { step: detail === 3 ? 0.58 : 1.1, d: 0, color: CROWN }));
  }
  onion(out, c, BIG, 16, BIG_URN, detail);
  // Gilded belt with scalloped edges.
  const n = pick(detail, 0, 8, 14, 32),
    lift = pick(detail, 0, 0.1, 0.1, 0.05);
  const at = (i, y) => {
    const a = (i / n) * Math.PI * 2,
      r = profileRadius(BIG, y) * (detail === 3 && i % 2 === 0 && Number.isInteger(i) ? 0.965 : 1) + lift;
    return [c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) {
    quad4(out, 'gold', at(i, 39.35), at(i, 40.15), at(i + 1, 40.15), at(i + 1, 39.35), GOLD);
    if (detail < 3 || i % 2 === 0) continue;
    // Leaves above and below, one to a gore, over its ridge.
    for (const [y, tip] of [[40.15, 40.62], [39.35, 38.85]]) {
      const p = [at(i - 1 + 0.35, y), at(i, tip), at(i + 0.65, y)];
      tri(out, 'gold', ...(tip > y ? p : p.reverse()), GOLD);
    }
  }
}

/** Steps filling the corners between a square tower and its octagon. */
function cornerSteps(out, [cx, cz], detail) {
  if (detail < 2) return;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]])
    for (let k = 0; k < (detail === 3 ? 3 : 1); k++) {
      const a = 2.66 - k * 0.2,
        b = 0.86 + k * 0.2,
        y0 = TOP + k * 0.22,
        y1 = detail === 3 ? y0 + 0.22 : TOP + 0.6;
      const p = [[a, b], [a, a], [b, a]].map(([x, z]) => [cx + sx * x, cz + sz * z]);
      const ring = sx * sz > 0 ? [p[2], p[1], p[0]] : p;
      for (let i = 0; i < 2; i++) quad4(out, 'stone', [ring[i][0], y0, ring[i][1]], [ring[i + 1][0], y0, ring[i + 1][1]], [ring[i + 1][0], y1, ring[i + 1][1]], [ring[i][0], y1, ring[i][1]], STONE_DARK);
      tri(out, 'stone', ...ring.map(([x, z]) => [x, y1, z]), GREY);
    }
}

/** An engaged corner turret with its little onion dome. */
function turret(out, c, detail) {
  if (detail === 0) {
    lathe(out, 'brick', c, [[-1.2, 0.95, 0.95], [18.2, 1.05, 1.05]], 4, MIX, { rotation: Math.PI / 4 });
    lathe(out, 'lead', c, [[18.1, 0.5, 0.5], [19.1, 0.95, 0.95], [20.1, 0.45, 0.45], [21, 0.1, 0.1]], 4, LEAD);
    return;
  }
  const flats = 1.8;
  ringFaces(octagon(c, flats)).forEach((F) => {
    const L = F.length;
    if (detail === 1) {
      flat(out, 'brick', F, 0, L, -1.2, 17.4, 0, MIX);
      return;
    }
    wall(out, F, 0, L, 1.1, 17.4, detail, { courses: detail === 3 ? COURSES : COURSES.filter((_, i) => i % 3 === 1), tall: detail === 3 ? 0.28 : 0.5 });
    for (const [y, Y] of [[1.15, 2.4], [8.6, 9.9], [15.9, 16.9]]) {
      if (detail === 2) flat(out, 'tile', F, 0, L, y, Y, 0.08, rgb('bf8864'));
      else {
        starStrip(out, F, 0, L, y, y + 0.34, 3);
        starStrip(out, F, 0, L, Y - 0.34, Y, 3);
        const m = (y + Y) / 2;
        quad4(out, 'tile', F.P(L / 2, m - 0.28, 0.05), F.P(L / 2 + 0.3, m, 0.05), F.P(L / 2, m + 0.28, 0.05), F.P(L / 2 - 0.3, m, 0.05), RED);
      }
    }
  });
  const q = (y, r) => [y, r, r],
    turn = { rotation: Math.PI / 8 };
  if (detail > 1) lathe(out, 'stone', c, [q(-1.2, 1.14), q(0.8, 1.14), q(1.1, 1)], 8, PALE, turn);
  lathe(out, 'stone', c, detail === 3 ? [q(17.35, 0.98), q(17.6, 1.1), q(17.75, 1.22), q(18.1, 1.25)] : [q(17.35, 0.98), q(17.8, 1.25), q(18.1, 1.25)], 8, GREY, turn);
  if (detail > 1) ringFaces(octagon(c, 2.2)).forEach((F) => crest(out, F, 0.03, F.length - 0.03, 18.08, 0.55, detail, { step: detail === 3 ? 0.46 : 0.9, d: 0, color: CROWN }));
  onion(out, c, LITTLE, 10, LITTLE_URN, detail);
}

// ---- The front -----------------------------------------------------------------------------------------
const TOWER = 2.685,
  AX = 8.485; // half width of a tower and its distance from the axis
const SILL = [8.75, 10.05],
  UPPER_BAND = [16.3, 17.35],
  TOP_BAND = [20.15, 21.45];

/** A square panel with a pierced star roundel. */
function roundel(out, F, u, y, half, detail) {
  if (detail === 1) {
    disc(out, 'glass', F, u, y, half * 0.68, 6, 0.12, GLASS);
    return;
  }
  flat(out, 'stone', F, u - half, u + half, y - half, y + half, 0.08, STONE);
  const n = detail === 3 ? 12 : 8;
  if (detail === 3) between(out, 'stone', F, circle(u, y, half * 0.86, n), circle(u, y, half * 0.68, n), 0.17, 0.12, PALE);
  disc(out, 'glass', F, u, y, half * 0.69, n, 0.13, GLASS);
  if (detail < 3) return;
  between(out, 'stone', F, star(u, y, half * 0.66, 8, 0.6), star(u, y, half * 0.44, 8, 0.6), 0.18, 0.18, PALE);
  for (const [s, t] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) disc(out, 'glass', F, u + s * half * 0.8, y + t * half * 0.8, half * 0.12, 5, 0.13, STONE_DARK);
}

/** One face of a tower's square shaft, L wide. */
function towerFace(out, F, L, detail, { front = true } = {}) {
  const c = L / 2;
  const light = { u: c, half: 1, low: 9.05, spring: 13.1 },
    slit = { u: c, half: 0.5, low: 2.75, spring: 5.65 };
  wall(out, F, 0, L, front ? 1.1 : 0, TOP - 0.55, detail, { holes: front && detail === 3 ? [light, slit] : [] });
  if (detail === 0) {
    if (front) flat(out, 'glass', F, c - 1, c + 1, 9.1, 14, 0.14, GLASS);
    return;
  }
  if (front) {
    bigWindow(out, F, light, 2, detail);
    if (detail > 1) {
      hood(out, F, slit, detail, { inner: 0.08, outer: 0.36 });
      small(out, F, slit, detail, { frame: false });
      block(out, 'stone', F, c - 0.95, c + 0.95, 2.6, 2.76, 0.25, STONE_DARK);
    } else small(out, F, slit, detail);
    for (const [a, b] of [[0, c - 1.75], [c + 1.75, L]]) ornament(out, F, a, b, ...SILL, detail);
    roundel(out, F, c, 18.75, 0.92, detail);
    if (detail > 1)
      for (const s of [-1, 1]) {
        const u = c + s * 1.8;
        quad4(out, 'tile', F.P(u, 17.95, 0.07), F.P(u + 0.62, 18.75, 0.07), F.P(u, 19.55, 0.07), F.P(u - 0.62, 18.75, 0.07), RED);
        if (detail === 3) quad4(out, 'tile', F.P(u, 18.45, 0.12), F.P(u + 0.25, 18.75, 0.12), F.P(u, 19.05, 0.12), F.P(u - 0.25, 18.75, 0.12), STAR);
      }
    if (detail > 1) ornament(out, F, 0, L, 1.2, 2.5, detail);
  } else ornament(out, F, 0, L, ...SILL, detail);
  ornament(out, F, 0, L, ...UPPER_BAND, detail);
  ornament(out, F, 0, L, ...TOP_BAND, detail);
}

function front(out, detail) {
  const zf = 15,
    zc = 13.6,
    x0 = AX - TOWER,
    x1 = AX + TOWER;
  if (detail === 0) {
    abox(out, 'brick', [-x1, -1.2, 5.7], [x1, TOP, zf - 0.7], MIX, { bottom: false });
    for (const s of [-1, 1]) octagonTop(out, [s * AX, zf - TOWER], 0);
    const F = S(-x1, zf - 0.7);
    disc(out, 'tile', F, x1, 13.5, 2.9, 8, 0.12, TILE);
    disc(out, 'glass', F, x1, 13.5, 2.15, 8, 0.24, GLASS_PALE);
    pane(out, 'door', F, arch({ u: x1, half: 1.8, low: 0, spring: 5.4 }, 2), 0.14, DARK);
    for (const s of [-1, 1]) flat(out, 'glass', F, x1 + s * AX - 1, x1 + s * AX + 1, 9.1, 14, 0.14, GLASS);
    return;
  }
  for (const s of [-1, 1]) {
    const a = s * AX - TOWER,
      b = s * AX + TOWER;
    towerFace(out, S(a, zf), TOWER * 2, detail);
    // The inner return beside the middle bay, and the outer flank above the wings.
    const inner = s < 0 ? E(b, zf) : W(a, zc);
    wall(out, inner, 0, zf - zc, 1.1, TOP - 0.55, detail);
    for (const y of [SILL, UPPER_BAND, TOP_BAND]) ornament(out, inner, 0, zf - zc, ...y, detail);
    const flank = s < 0 ? W(a, 5.9) : E(b, zf);
    wall(out, flank, 0, zf - 5.9, -1.2, TOP - 0.55, detail);
    ornament(out, flank, 0, zf - 5.9, ...TOP_BAND, detail);
    if (detail > 1) for (const [F, l] of [[S(a, zf), 2 * TOWER], [inner, zf - zc]]) block(out, 'stone', F, 0, l, -1.2, 1.1, 0.14, PALE, -0.05);
    // Cornice slab, octagon and dome.
    abox(out, 'stone', [a - 0.32, TOP - 0.55, zf - 2 * TOWER - 0.32], [b + 0.32, TOP, zf + 0.32], GREY);
    cornerSteps(out, [s * AX, zf - TOWER], detail);
    octagonTop(out, [s * AX, zf - TOWER], detail);
  }
  // Middle bay.
  const F = S(-x0, zc),
    L = 2 * x0,
    c = x0;
  const door = { u: c, half: 1.8, low: 0.55, spring: 5.4 },
    rose = { u: c, y: 13.5, r: 2.15 };
  wall(out, F, 0, L, 0, 21.9, detail, { holes: detail === 3 ? [door, rose] : [], courses: COURSES.filter((y) => y < 18) });
  if (detail > 1) for (const [a, b] of [[0, c - 3.3], [c + 3.3, L]]) block(out, 'stone', F, a, b, -1.2, 1.1, 0.14, PALE, -0.05);
  const strips = [0.03, c - 3.62, c + 3.27, L - 0.38];
  if (detail > 1)
    for (const u of strips) starStrip(out, F, u, u + 0.35, 1.1, 20.75, detail, 0.09);
  const gaps = [[0.38, c - 3.62], [c - 3.27, c + 3.27], [c + 3.62, L - 0.38]];
  gaps.forEach(([a, b], i) => {
    if (i !== 1) ornament(out, F, a, b, 8.85, 10.05, detail);
    else if (detail > 1) {
      flat(out, 'tile', F, a, b, 9.05, 9.95, 0.09, SIGN);
      // The gilt line of Exodus 25:8, read from the right, as strokes.
      if (detail === 3) {
        const words = [5, 2, 4, 6, 5];
        let u = b - 0.3;
        words.forEach((k, w) => {
          for (let j = 0; j < k; j++) {
            const wide = 0.12 + 0.05 * ((j * 3 + w) % 3);
            flat(out, 'gold', F, u - wide, u, 9.62, 9.73, 0.15, GOLD);
            flat(out, 'gold', F, u - 0.07, u, (j + w) % 4 === 1 ? 9.45 : 9.28, 9.62, 0.15, GOLD);
            u -= wide + 0.075;
          }
          u -= 0.17;
        });
      }
    }
    ornament(out, F, a, b, 16.95, 18.05, detail);
  });
  if (detail > 1) starStrip(out, F, 0.38, L - 0.38, 20.45, 20.75, detail);
  for (const u of [-4.58, -2.1, 0, 2.1, 4.58]) roundel(out, F, c + u, 19.3, u && Math.abs(u) > 4 ? 0.86 : 0.98, detail);
  rosette(out, F, rose, detail);
  portal(out, F, door, detail);
  // Parapet: brackets, cornice and leaves.
  corbels(out, F, 0, L, 20.8, 21.9, detail);
  block(out, 'stone', F, 0, L, 21.9, TOP, 0.6, GREY, -0.5);
  crest(out, F, 0.1, L - 0.1, TOP, 0.95, detail, { step: 0.64, d: 0.45, slab: true });
  abox(out, 'roof', [-x1 + 0.05, 20.5, 5.7], [x1 - 0.05, 21.95, zc - 0.05], ROOF, { bottom: false });
}

function rosette(out, F, { u, y, r }, detail) {
  if (detail === 1) {
    disc(out, 'tile', F, u, y, 2.9, 10, 0.12, TILE);
    disc(out, 'glass', F, u, y, 2.15, 10, 0.24, GLASS_PALE);
    return;
  }
  const n = detail === 3 ? 20 : 12,
    d = 0.1;
  between(out, 'tile', F, circle(u, y, 2.92, n), circle(u, y, 2.45, n), d, d, TILE);
  between(out, 'stone', F, circle(u, y, 2.45, n), circle(u, y, r, n), detail === 3 ? 0.2 : d, detail === 3 ? 0 : d, STONE_DARK);
  for (const [s, t] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const [cu, cy] = [u + s * 3.05, y + t * 3.05];
    between(out, 'tile', F, circle(cu, cy, 0.52, detail === 3 ? 10 : 6), circle(cu, cy, 0.22, detail === 3 ? 10 : 6), 0.16, 0.16, TILE);
  }
  if (detail === 2) {
    disc(out, 'glass', F, u, y, r, n, 0.12, GLASS);
    between(out, 'stone', F, star(u, y, 1.95, 6, 0.6), star(u, y, 1.5, 6, 0.6), 0.18, 0.18, PALE);
    return;
  }
  between(out, 'tile', F, circle(u, y, 2.92, n), circle(u, y, 2.92, n), 0, d, GREY_DARK);
  between(out, 'stone', F, circle(u, y, 2.45, n), circle(u, y, 2.45, n), d, 0.2, STONE_DARK);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2,
      [cu, cy] = [u + 2.69 * Math.cos(a), y + 2.69 * Math.sin(a)],
      q = 0.17;
    quad4(out, 'tile', F.P(cu, cy - q, 0.15), F.P(cu + q, cy, 0.15), F.P(cu, cy + q, 0.15), F.P(cu - q, cy, 0.15), STAR);
  }
  // The scanline wall and this rim share the circle's steps.
  const o = Array.from({ length: 21 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    return [u - r * Math.sin(a), y - r * Math.cos(a)];
  });
  between(out, 'stone', F, o, o, 0, -0.5, STONE);
  pane(out, 'glass', F, o.slice(0, -1), -0.5, GLASS_PALE);
  // Twelve-pointed star lattice.
  const pt = (k, q) => [u + q * Math.sin((k / 12) * Math.PI * 2), y + q * Math.cos((k / 12) * Math.PI * 2)];
  const bar = (a, b, w, e) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      nx = (-(b[1] - a[1]) / l) * w,
      ny = ((b[0] - a[0]) / l) * w;
    const p = [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]].map(([s, t]) => F.P(s, t, e));
    quad4(out, 'stone', ...p, PALE);
  };
  for (let k = 0; k < 12; k++) {
    bar(pt(k, 2.1), pt(k + 5, 2.1), 0.055, -0.3 + (k % 3) * 0.02);
    bar(pt(k, 2.1), pt(k + 3, 2.1), 0.05, -0.24 + (k % 3) * 0.02);
  }
  between(out, 'stone', F, circle(u, y, 2.15, 20), circle(u, y, 1.98, 20), -0.16, -0.16, STONE);
  pane(out, 'stone', F, star(u, y, 0.42, 6, 0.55).slice(0, -1), -0.15, PALE);
}

function portal(out, F, w, detail) {
  const { u } = w,
    n = pick(detail, 1, 2, 4, 5);
  if (detail === 1) {
    flat(out, 'stone', F, u - 3.25, u + 3.25, 0.4, 8.65, 0.12, STONE);
    pane(out, 'tile', F, arch({ ...w, half: 2.95 }, 3), 0.24, ROSE);
    pane(out, 'door', F, arch(w, 3), 0.36, DARK);
    return;
  }
  // Carved plate with its round arch cut out: jambs, then the head filled up to a square.
  const o = arch({ ...w, half: 2.95 }, n),
    d = 0.16;
  const top = 8.65,
    lid = o.map(([x, y], i) => (i === 0 || i === o.length - 1 ? [x < u ? u - 3.25 : u + 3.25, y] : [i === 1 ? u - 3.25 : i === o.length - 2 ? u + 3.25 : x, i === 1 || i === o.length - 2 ? w.spring : top]));
  between(out, 'stone', F, lid, o, d, d, STONE_DARK);
  block(out, 'stone', F, u - 3.4, u + 3.4, top, top + 0.22, 0.3, GREY_DARK);
  for (const s of [-1, 1]) block(out, 'stone', F, u + s * 3.32 - 0.1, u + s * 3.32 + 0.1, 0.5, top, 0.26, GREY_DARK);
  // Voussoirs, carved stone and red brick by turns.
  const k = detail === 3 ? 11 : 9;
  const ringAt = (half) => {
    const p = [[u - half, w.low]];
    for (const y of [2.2, 3.8]) p.push([u - half, y]);
    for (let i = 0; i <= k; i++) p.push([u - half * Math.cos((i / k) * Math.PI), w.spring + half * Math.sin((i / k) * Math.PI)]);
    for (const y of [3.8, 2.2]) p.push([u + half, y]);
    p.push([u + half, w.low]);
    return p;
  };
  const a = ringAt(2.75),
    b = ringAt(2);
  between(out, 'tile', F, a, b, 0.24, 0.24, [ROSE, STONE]);
  between(out, 'stone', F, ringAt(2.96), a, 0.3, 0.24, PALE);
  if (detail === 2) {
    between(out, 'stone', F, b, ringAt(1.8), 0.24, 0.24, PALE);
    pane(out, 'door', F, arch(w, n), 0.18, DARK);
    return;
  }
  between(out, 'stone', F, b, ringAt(1.8), 0.24, 0.02, PALE);
  const r = arch(w, 5);
  between(out, 'stone', F, r, r, 0.02, -2.4, STONE);
  // Inside the porch: a star rose over a cusped door.
  pane(out, 'brick', F, r, -2.4, rgb('a88f6b'));
  between(out, 'stone', F, circle(u, 5.55, 1, 12), circle(u, 5.55, 0.8, 12), -2.3, -2.3, PALE);
  disc(out, 'glass', F, u, 5.55, 0.8, 12, -2.32, GLASS);
  between(out, 'stone', F, star(u, 5.55, 0.8, 6, 0.6), star(u, 5.55, 0.55, 6, 0.6), -2.26, -2.26, PALE);
  const leaf = arch({ u, half: 1.05, low: 0.55, spring: 3.1 }, 3);
  between(out, 'stone', F, arch({ u, half: 1.35, low: 0.55, spring: 3.1 }, 3), leaf, -2.3, -2.3, PALE);
  pane(out, 'door', F, leaf, -2.34, DARK);
  flat(out, 'door', F, u - 0.04, u + 0.04, 0.55, 4, -2.28, OCHRE);
  abox(out, 'stone', [-1.8, -1.2, 11.2], [1.8, 0.55, 13.7], GREY);
  // Steps.
  for (let i = 0; i < 3; i++) fbox(out, 'stone', F, u - 3.2 - i * 0.35, u + 3.2 + i * 0.35, -1.2, 0.55 - i * 0.17, 0.2, 0.75 + i * 0.36, STONE);
}

// ---- Wings and museum ----------------------------------------------------------------------------------
/** The storeyed wall shared by the wings and the museum: bands, big windows over arches, cornice, leaves. */
function wingWall(out, F, L, detail, { windows = [], gates = [], half = 1.2, gateHalf = 1.3, lights = 3, plain = false, trim = [0, 0] } = {}) {
  const ws = windows.map((u) => ({ u, half, low: 8.85, spring: 13.95 - half })),
    gs = gates.map((u) => ({ u, half: gateHalf, low: 0, spring: 5.2 - gateHalf }));
  // Windows on the courts are drawn a level simpler.
  const carved = detail === 3 && !plain,
    look = plain ? detail - 1 : detail;
  wall(out, F, 0, L, 0, WING, detail, { holes: carved ? [...ws, ...gs] : [], courses: COURSES.filter((y) => y < 15.5) });
  if (detail === 0) {
    for (const w of ws) flat(out, 'glass', F, w.u - half, w.u + half, 9, 13.6, 0.14, GLASS);
    return;
  }
  const frill = half > 1.05 ? { inner: 0.36, outer: 0.92 } : { inner: 0.2, outer: 0.6 };
  for (const w of ws) bigWindow(out, F, w, lights, look, frill);
  const frame = Math.min(0.62, gates.length > 1 ? (gates[1] - gates[0]) / 2 - gateHalf - 0.02 : 0.62);
  for (const w of gs) gate(out, F, w, detail, { frame });
  // The bands stop at the window frames.
  const cuts = ws.flatMap((w) => [w.u - half - frill.outer - 0.03, w.u + half + frill.outer + 0.03]);
  const marks = [0, ...cuts, L];
  for (let i = 0; i < marks.length; i += 2) ornament(out, F, marks[i], marks[i + 1], 8.6, 9.9, detail);
  if (!plain) ornament(out, F, 0, L, 16, 17.42, detail, { head: false });
  if (detail > 1) {
    const feet = gs.flatMap((w) => [w.u - gateHalf - (detail === 3 ? 0 : 0.25), w.u + gateHalf + (detail === 3 ? 0 : 0.25)]);
    const base = [0, ...feet, L];
    for (let i = 0; i < base.length; i += 2) if (base[i + 1] - base[i] > 0.05) block(out, 'stone', F, base[i], base[i + 1], -1.2, 1.05, 0.12, PALE, -0.05);
  }
  crown(out, F, -trim[0], L + trim[1], WING - 0.15, 18.1, 0.4, detail);
  crest(out, F, 0.05, L - 0.05, 18.1, 0.62, detail, { step: plain ? 0.9 : 0.62, slab: plain, color: GREY_DARK });
}

const MUSEUM = { x0: -43.6, x1: -17.6, z0: 6.3, z1: 24.9, bar: 18.4, side: -35.6 };
function wings(out, detail) {
  const { x0, x1, z0, z1, bar, side } = MUSEUM;
  const lid = (a, b) => abox(out, 'roof', [a[0], WING - 0.4, a[1]], [b[0], WING + 0.05, b[1]], ROOF, { bottom: false });
  if (detail === 0) {
    const box = (a, b) => abox(out, 'brick', [a[0], -1.2, a[1]], [b[0], 18.4, b[1]], MIX, { bottom: false });
    // Flat roofs, a hand above the walls.
    for (const [a, b] of [[[x0, bar], [x1, z1]], [[x0, z0], [side, bar]], [[x1, 5.7], [-11.1, 26.07]], [[11.1, 9], [17.6, 23]]]) abox(out, 'roof', [a[0] + 0.4, 18.2, a[1] + 0.4], [b[0] - 0.4, 18.55, b[1] - 0.4], ROOF, { bottom: false });
    box([x0, bar], [x1, z1]);
    box([x0, z0], [side, bar]);
    box([x1, 5.7], [-11.1, 26.07]);
    box([11.1, 9], [17.6, 23]);
    const F = S(x0, z1);
    for (const u of [5.3, 13.4, 21.5]) {
      flat(out, 'glass', F, u - 1.3, u + 1.3, 9, 13.6, 0.14, GLASS);
      flat(out, 'door', F, u - 3, u + 3, 0, 4.8, 0.14, DARK);
    }
    for (const [G, u] of [[S(x1, 26.07), 3.2], [S(11.1, 23), 3.25], [W(x0, z0), 4.7], [W(x0, z0), 13.9]]) flat(out, 'glass', G, u - 1.3, u + 1.3, 9, 13.6, 0.14, GLASS);
  } else {
    // Museum: street front, side to the square, back, and the two walls of its court.
    wingWall(out, S(x0, z1), x1 - x0, detail, { windows: [5.3, 13.4, 21.5], gates: Array.from({ length: 7 }, (_, i) => 4.7 + i * 3.2), gateHalf: 1.15 });
    wingWall(out, W(x0, z0), z1 - z0, detail, { windows: [4.7, 13.9], gates: [2.9, 7.15, 11.4, 15.65], gateHalf: 1.35 });
    const plain = { plain: true, half: 0.9, lights: 2 };
    wingWall(out, N(side, z0), side - x0, detail, { ...plain, windows: [4] });
    wingWall(out, E(side, bar), bar - z0, detail, { ...plain, windows: [3, 9] });
    wingWall(out, N(x1, bar), x1 - side, detail, { ...plain, windows: [3, 9, 15] });
    // Left wing: front, both returns, back.
    wingWall(out, S(x1, 26.07), 6.43, detail, { windows: [3.2], gates: [3.2] });
    wingWall(out, W(x1, z1), 26.07 - z1, detail);
    wingWall(out, W(x1, 5.9), bar - 5.9, detail, { ...plain, windows: [6] });
    wingWall(out, E(-11.17, 26.07), 26.07 - 15, detail, { windows: [5.6], gates: [5.6], half: 1.1, lights: 3, trim: [0, -0.4] });
    wingWall(out, N(-13.1, 5.9), 4.5, detail, plain);
    // Right wing.
    wingWall(out, S(11.17, 23), 6.43, detail, { windows: [3.2], gates: [3.2] });
    wingWall(out, W(11.17, 15), 8, detail, { windows: [4], gates: [4], half: 1.1, lights: 3, trim: [-0.4, 0] });
    wingWall(out, E(17.6, 23), 14, detail, { ...plain, windows: [4, 10] });
    wingWall(out, N(17.6, 9), 6.43, detail, plain);
    lid([x0, bar - 0.01], [x1, z1]);
    lid([x0, z0], [side, bar - 0.01]);
    lid([x1, 5.9], [-11.17, 26.07]);
    lid([11.17, 9], [17.6, 23]);
  }
  for (const c of [[x0 + 0.15, z1 - 0.15], [x0 + 0.15, z0 + 0.15], [x1 + 0.1, 25.95], [-11.3, 25.95], [11.3, 22.88], [17.45, 22.88]]) turret(out, c, detail);
}

// ---- Hall ----------------------------------------------------------------------------------------------
/** Openings of the rear gable from its axis: five stepped windows, columns of four at the sides. */
const STEPPED = [[0, 19.3], [1.77, 18.3], [-1.77, 18.3], [3.55, 17.35], [-3.55, 17.35]].map(([u, y]) => ({ u: 13.1 + u, half: 0.44, low: y, spring: y + 1.55 })),
  SIDES = [-1, 1].flatMap((s) => [3.35, 7.15, 10.85, 14.55].map((y) => ({ u: 13.1 + s * 8.85, half: 0.46, low: y, spring: y + 1.65 })));
const HALL = { x: 13.1, z0: -48.2, z1: 5.9, eaves: 20.1, ridge: 26.4 };
function hall(out, detail) {
  const { x, z0, z1, eaves, ridge } = HALL,
    L = z1 - z0;
  gableRoof(out, 'roof', [0, z0 + 0.35], [0, z1 - 0.35], 2 * x, eaves, ridge - 0.25, ROOF, { overhang: 0.02 });
  const gableAt = (F, side, y0) => {
    const holes = detail === 3 && side === 'rear' ? [...STEPPED, ...SIDES, { u: x, y: 12.13, r: 1.55 }] : [];
    if (detail === 0) {
      quad4(out, 'brick', F.P(0, y0), F.P(2 * x, y0), F.P(2 * x, eaves), F.P(0, eaves), MIX);
      tri(out, 'brick', F.P(0, eaves), F.P(2 * x, eaves), F.P(x, ridge), MIX);
    } else wall(out, F, 0, 2 * x, y0, ridge, detail, { holes, slope: [eaves, ridge], courses: REAR, tall: 0.24, steps: 3 });
    // Coping.
    if (detail > 0)
      for (const s of [0, 1]) {
        const a = [s ? 2 * x + 0.2 : -0.2, eaves - 0.1],
          b = [x, ridge];
        const p = (q, dy, d) => F.P(q[0], q[1] + dy, d);
        const [m, k] = s ? [b, a] : [a, b];
        const e0 = -0.45,
          e1 = 0.35;
        quad4(out, 'stone', p(m, 0, e1), p(k, 0, e1), p(k, 0.45, e1), p(m, 0.45, e1), GREY);
        quad4(out, 'stone', p(m, 0.45, e1), p(k, 0.45, e1), p(k, 0.45, e0), p(m, 0.45, e0), GREY);
        quad4(out, 'stone', p(k, -0.35, e0), p(m, -0.35, e0), p(m, 0.45, e0), p(k, 0.45, e0), GREY);
        quad4(out, 'stone', p(k, 0, e1), p(m, 0, e1), p(m, -0.35, e0), p(k, -0.35, e0), GREY);
        const end = [p(a, -0.35, e0), p(a, 0, e1), p(a, 0.45, e1), p(a, 0.45, e0)];
        quad4(out, 'stone', ...(s ? end.reverse() : end), GREY);
      }
  };
  // Rear.
  const R = N(x, z0);
  gableAt(R, 'rear', -1.2);
  if (detail > 0) {
    const c = x;
    if (detail > 1) for (const [a, b] of [[0, 2.45], [c - 6.76, c - 5.44], [c + 5.44, c + 6.76], [2 * x - 2.45, 2 * x]]) block(out, 'brick', R, a, b, -1.2, Math.min(a, 2 * x - b) < 1 ? 17.6 : 20.4, 0.22, YELLOW);
    STEPPED.forEach((w, i) => small(out, R, w, detail, { flowers: i < 3, steps: 3 }));
    for (const w of SIDES) small(out, R, w, detail, { flowers: true, steps: 3 });
    sideRose(out, R, c, 12.13, 1.55, detail);
    if (detail > 1) {
      // Brackets climb the gable in two runs, with small star openings over them.
      const m = detail === 3 ? 36 : 16;
      for (let i = 0; i < m; i++) {
        const q = ((i + 0.5) / m - 0.5) * 21.8,
          v = Math.abs(q),
          h = v < 5.4 ? 23.1 - v * 0.49 : 20.45 - (v - 5.4) * 0.49,
          w = detail === 3 ? 0.16 : 0.26;
        block(out, 'brick', R, c + q - w, c + q + w, h - 0.4, h + 0.12, 0.2, SHADE);
      }
      for (const [q, y] of [[0, 24.2], [1.8, 23.3], [3.5, 22.4], [5.2, 21.5], [7, 20.6], [8.8, 19.7], [10.6, 18.75]]) for (const s of q ? [-1, 1] : [1]) disc(out, 'glass', R, c + s * q, y, 0.26, 6, 0.08, DARK);
    }
    // Low vestry against the foot of the gable.
    const V = N(9.2, z0 - 2.5);
    const ws = [2.3, 5.45, 12.95, 16.1].map((u) => ({ u, half: 0.55, low: 1.5, spring: 3.35 })),
      door = { u: 9.2, half: 0.85, low: 0.1, spring: 2.6 };
    wall(out, V, 0, 18.4, -1.2, 5.55, detail, { holes: detail === 3 ? [...ws, door] : [], steps: 5 });
    for (const w of ws) small(out, V, w, detail);
    small(out, V, door, detail, { color: DARK });
    for (const G of [W(-9.2, z0 - 2.5), E(9.2, z0)]) wall(out, G, 0, 2.5, -1.2, 5.55, detail);
    abox(out, 'roof', [-9.4, 5.55, z0 - 2.75], [9.4, 5.8, z0], ROOF);
  }
  // Front gable over the porch roof, with the tablets of the law on its peak.
  const T = S(-x, z1);
  gableAt(T, 'front', 15);
  // Its foot beside the right tower, where the wing stands clear.
  flat(out, 'brick', T, x + 11.17, 2 * x, -1.2, 15, 0, MIX);
  const Z = z1 - 0.3;
  abox(out, 'stone', [-1.25, ridge - 0.7, Z - 0.35], [1.25, ridge + 0.45, Z + 0.35], GREY);
  if (detail < 2) abox(out, 'stone', [-1.05, ridge + 0.45, Z - 0.22], [1.05, ridge + 2.5, Z + 0.22], PALE, { bottom: false });
  else {
    const K = facade([0, Z + 0.24], [1, 0]),
      Kb = facade([0, Z - 0.24], [-1, 0]);
    for (const s of [-1, 1]) {
      const o = arch({ u: s * 0.54, half: 0.52, low: ridge + 0.45, spring: ridge + 2.03 }, detail === 3 ? 4 : 2);
      const back = arch({ u: -s * 0.54, half: 0.52, low: ridge + 0.45, spring: ridge + 2.03 }, detail === 3 ? 4 : 2);
      pane(out, 'stone', K, o, 0, PALE);
      pane(out, 'stone', Kb, back, 0, PALE);
      between(out, 'stone', K, o, o, -0.48, 0, GREY);
      const inner = arch({ u: s * 0.54, half: 0.36, low: ridge + 0.65, spring: ridge + 1.98 }, 2);
      pane(out, 'tile', K, inner, 0.05, SIGN);
      if (detail === 3) for (let i = 0; i < 5; i++) flat(out, 'gold', K, s * 0.54 - 0.26, s * 0.54 + 0.26, ridge + 0.76 + i * 0.27, ridge + 0.87 + i * 0.27, 0.1, GOLD);
    }
  }
  // Long sides: rows of paired windows under roses.
  const rows = detail === 3 ? REAR : REAR.filter((_, i) => i % 2);
  for (const s of [-1, 1]) {
    const F = s < 0 ? W(-x, z0) : E(x, z1);
    if (detail === 0) {
      flat(out, 'brick', F, 0, L, -1.2, eaves, 0, MIX);
      continue;
    }
    const n = 9,
      a0 = 3,
      step = (L - 2 * a0) / n;
    const pairs = [],
      little = [],
      roses = [];
    for (let i = 0; i < n; i++) {
      const c = a0 + (i + 0.5) * step;
      for (const t of [-1, 1]) {
        pairs.push({ u: c + t * 0.72, half: 0.5, low: 11.2, spring: 13.6 });
        little.push({ u: c + t * 0.72, half: 0.45, low: 8.6, spring: 9.7 });
      }
      if (i % 2) roses.push(c);
    }
    wall(out, F, a0, L - a0, -1.2, eaves, detail, { holes: detail === 3 ? [...pairs, ...little, ...roses.map((u) => ({ u, y: 16.35, r: 1.1 }))] : [], courses: rows, tall: 0.24, steps: 3 });
    for (const [a, b] of [[0, a0], [L - a0, L]]) wall(out, F, a, b, -1.2, eaves, detail, { courses: rows, tall: 0.24 });
    if (detail > 1) block(out, 'stone', F, 0, L, -1.2, 0.9, 0.12, PALE, -0.05);
    for (const w of pairs) small(out, F, w, detail, { flowers: true, steps: 3 });
    if (detail > 1) for (const w of little) small(out, F, w, detail, { flowers: detail === 3, steps: 3 });
    for (const u of roses) sideRose(out, F, u, 16.35, 1.1, detail);
    if (detail > 1) {
      corbels(out, F, a0, L - a0, 18.35, 19.15, 2, detail === 3 ? 0.36 : 0.9);
      block(out, 'brick', F, a0, L - a0, 19.15, eaves - 0.3, 0.2, YELLOW);
    }
    block(out, 'stone', F, 0, L, eaves - 0.35, eaves + 0.05, 0.42, GREY);
  }
}
/** The plainer rose of the hall: brick ring, flowers of glass. */
function sideRose(out, F, u, y, r, detail) {
  const n = pick(detail, 6, 8, 10, 12),
    m = r * 1.62;
  if (detail === 1) {
    disc(out, 'tile', F, u, y, m, n, 0.12, OCHRE);
    disc(out, 'glass', F, u, y, r, n, 0.24, GLASS);
    return;
  }
  between(out, 'tile', F, circle(u, y, m, n), circle(u, y, m * 0.9, n), 0.1, 0.1, STONE);
  between(out, 'tile', F, circle(u, y, m * 0.9, n), circle(u, y, r, n), 0.07, 0.07, OCHRE);
  if (detail === 2) {
    disc(out, 'glass', F, u, y, r, n, 0.09, GLASS);
    return;
  }
  between(out, 'tile', F, circle(u, y, m, n), circle(u, y, m, n), 0, 0.1, STONE);
  const o = Array.from({ length: 13 }, (_, i) => [u - r * Math.sin((i / 12) * Math.PI * 2), y - r * Math.cos((i / 12) * Math.PI * 2)]);
  between(out, 'brick', F, o, o, 0.07, -0.4, YELLOW);
  pane(out, 'glass', F, o.slice(0, -1), -0.4, GLASS);
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * Math.PI * 2,
      q = i === 6 ? 0 : r * 0.62;
    pane(out, 'tile', F, star(u + q * Math.cos(a), y + q * Math.sin(a), r * 0.3, 6, 0.42).slice(0, -1), -0.32, STAR);
  }
}

/** Limestone arcade along the garden, with the link towards the Heroes' Temple at its far end. */
function arcade(out, detail) {
  const x0 = -16.1,
    x1 = -13.1,
    z0 = -38.3,
    z1 = 5.9,
    far = -46.2,
    x2 = -18.5,
    top = 7.2;
  if (detail === 0) {
    abox(out, 'stone', [x0, -1.2, far], [x1, top + 0.6, z1], PALE, { bottom: false });
    return;
  }
  const run = (F, L, arches, half, spring) => {
    const holes = arches.map((u) => ({ u, half, low: 0, spring }));
    // The same scanline wall in one stone colour, dressed as limestone.
    const paint = { addTriangle: (_s, ...r) => out.addTriangle('stone', ...r), addQuad: (_s, ...r) => out.addQuad('stone', ...r), addConvexPolygon: (_s, ...r) => out.addConvexPolygon('stone', ...r) };
    wall(paint, F, 0, L, holes.length && detail > 1 ? 0 : -1.2, top, detail, { holes: detail > 1 ? holes : [], courses: [], base: PALE, steps: detail === 3 ? 5 : 3 });
    for (const w of holes) {
      const n = pick(detail, 1, 2, 3, 5),
        o = arch(w, n);
      if (detail === 1) pane(out, 'door', F, o, 0.12, OCHRE);
      else {
        between(out, 'stone', F, o, o, 0, -0.7, PALE);
        pane(out, 'door', F, o, -0.7 - (detail === 3 ? 1.6 : 0), OCHRE);
        if (detail === 3) {
          between(out, 'door', F, o, o, -0.7, -2.3, OCHRE);
          between(out, 'stone', F, arch({ ...w, low: undefined, half: half + 0.24 }, n), arch({ ...w, low: undefined }, n), 0.07, 0.07, STONE);
        }
      }
    }
    // The foot of every pier, from one opening to the next, carried down into the ground.
    const feet = [0, ...holes.flatMap((w) => [w.u - half, w.u + half]), L];
    if (detail > 1) for (let i = 0; i < feet.length; i += 2) block(out, 'stone', F, feet[i], feet[i + 1], -1.2, 0.5, 0.1, STONE, -0.05);
    if (detail > 1) block(out, 'stone', F, 0, L, top - 0.5, top - 0.25, 0.12, STONE);
    crown(out, F, 0, L, top - 0.1, top + 0.15, 0.25, detail, PALE);
    crest(out, F, 0.1, L - 0.1, top + 0.15, 0.75, detail, { step: 0.85, d: 0.1, color: PALE });
  };
  const L = z1 - z0;
  run(W(x0, z0), L, Array.from({ length: 11 }, (_, i) => ((i + 0.5) * L) / 11), 1.4, 3.7);
  run(W(x2, far), z0 - far, [3.95], 1.5, 3.4);
  run(N(x1, far), x1 - x2, [2.7], 1.5, 3.4);
  run(S(x2, z0), x0 - x2, [], 1, 3);
  abox(out, 'roof', [x0 + 0.05, top - 0.3, z0], [x1, top, z1], ROOF, { bottom: false });
  abox(out, 'roof', [x2 + 0.05, top - 0.3, far + 0.05], [x1, top, z0], ROOF, { bottom: false });
}

/** The paved forecourt and the iron fence across it from wing to wing. */
function fence(out, detail) {
  if (detail === 0) return;
  const F = wallFace([-10.2, 24.6], [10.3, 22]),
    L = F.length,
    n = 8;
  fbox(out, 'stone', F, 0, L, -1.2, 0.42, -0.2, 0.2, PALE);
  // Paving of the court behind it.
  fan(out, 'stone', [[-11.17, 13.6], [-11.17, 24.6], [-10.2, 24.6], [10.3, 22], [11.17, 22], [11.17, 13.6]].map(([x, z]) => [x, 0.3, z]), GREY);
  if (detail < 2) return;
  for (const y of [0.6, 2.2]) fbox(out, 'iron', F, 0, L, y, y + 0.13, -0.065, 0.065, IRON, { bottom: true });
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * L;
    fbox(out, 'iron', F, u - 0.09, u + 0.09, 0.42, 2.85, -0.09, 0.09, IRON);
    if (i === n || detail < 3) continue;
    for (let k = 1; k < 7; k++) fbox(out, 'iron', F, u + (k * L) / n / 7 - 0.06, u + (k * L) / n / 7 + 0.06, 0.42, 2.6, -0.06, 0.06, IRON);
  }
}

function draw(out, detail) {
  front(out, detail);
  wings(out, detail);
  hall(out, detail);
  arcade(out, detail);
  fence(out, detail);
}

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['tile', 'glass', 'gold', 'iron', 'stone', 'door'] });
export const raw = {
  skyline: (out) => draw(out, 0),
  district: (out) => draw(out, 1),
  street: (out) => draw(out, 2),
  closeup: (out) => draw(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
