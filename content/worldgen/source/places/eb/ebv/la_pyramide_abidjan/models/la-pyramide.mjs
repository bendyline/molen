/**
 * La Pyramide in Abidjan: ten triangular terraces that step back from the south and east streets,
 * each behind a folded sunshade of pale slats, a glazed concrete gallery above them, and a dark
 * louvred crown that overhangs both. The northwest side is upright, and a slab-shaped lift tower
 * with a painted side stands at the west end of the front. Measured in a photograph of 2023.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.64, metallic: 0.18 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.89, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.13 },
};
const CONCRETE = rgb('a39c90');
const TOWER = rgb('aaa294');
const SILL = rgb('8b8378');
const SLAT = rgb('b8a888');
const GAP = rgb('4b4236');
const UNDER = rgb('453d34');
const GLASS = rgb('2c383c');
const BAY = rgb('7d9aa0');
const FRAME = rgb('a8aaa6');
const LOUVRE = rgb('3b3630');
const BLACK = rgb('26282a');
const RED = rgb('b03a3a');
const ROOF = rgb('8f8a80');
/** Colors of the painted tower side from the pavement up. The drawing on it is left out. */
const PAINT = [
  [0, rgb('e8392a')],
  [9, rgb('ee4328')],
  [18, rgb('fb7d2c')],
  [30, rgb('ffae42')],
  [39, rgb('ffd46c')],
  [46, rgb('ffb04a')],
  [51, rgb('fb8038')],
  [57, rgb('ec4a38')],
  [62, rgb('e23c34')],
];
const tint = (c, m) => c.map((v) => v * m);
const lerp = (a, b, t) => a + (b - a) * t;
const DEEP = -7.5;
const TOP = 61.95;
/** Ten terraces: height of the first floor, height of a story, and the step back of each floor. */
const FIRST = 5;
const STORY = 3.65;
const STEP = 1.77;
const FLOORS = 10;
const CROWN = { inset: 11.5, low: 51.3, top: 59.7 };
const GALLERY = { inset: 12.9, sill: 44.6, low: 46.1, top: 48.8, corner: 6.4 };

/** The front runs along the mapped south side: `w` meters west of the tower's east side, `n` meters
 * north of its south side. */
const WEST = [-0.9805791, -0.1961241];
const NORTH = [0.1961241, -0.9805791];
const at = (w, n) => [-5.378 + WEST[0] * w + NORTH[0] * n, 35.633 + WEST[1] * w + NORTH[1] * n];
const FRONT = 7.28;
/** Mapped sides as a point, a direction and the way inward. */
const SOUTH = { p: at(0, FRONT), d: [-WEST[0], -WEST[1]], in: NORTH };
const EAST = { p: [31.189, 26.12], d: [-0.39284, -0.91961], in: [-0.91961, 0.39284] };
const NORTHWEST = { p: [1.162, -35.123], d: [-0.54567, 0.838], in: [0.838, 0.54567] };
function meet(a, s, b, r) {
  const p = [a.p[0] + a.in[0] * s, a.p[1] + a.in[1] * s];
  const q = [b.p[0] + b.in[0] * r, b.p[1] + b.in[1] * r];
  const t = ((q[0] - p[0]) * b.d[1] - (q[1] - p[1]) * b.d[0]) / (a.d[0] * b.d[1] - a.d[1] * b.d[0]);
  return [p[0] + a.d[0] * t, p[1] + a.d[1] * t];
}
const along = (p, d, t) => [p[0] + d[0] * t, p[1] + d[1] * t];
/**
 * Triangular floor with cut corners, drawn in by `s` on the two street sides. Its sides are, in
 * order: south, southeast corner, east, north tip, northwest wall, southwest corner.
 */
function floor(s, corner = 1.2, southwest = 5) {
  const [a, b, c] = [meet(SOUTH, s, EAST, s), meet(EAST, s, NORTHWEST, 0), meet(NORTHWEST, 0, SOUTH, s)];
  return [
    along(c, SOUTH.d, southwest),
    along(a, SOUTH.d, -corner),
    along(a, EAST.d, corner),
    along(b, EAST.d, -3),
    along(b, NORTHWEST.d, 3),
    along(c, NORTHWEST.d, -southwest),
  ];
}
const up = (p, y) => [p[0], y, p[1]];
/** Panels from one floor outline up (or in) to another, on the sides named. */
function band(out, slot, low, y0, high, y1, color, sides = [0, 1, 2, 3]) {
  for (const i of sides) {
    const j = (i + 1) % low.length;
    quad4(out, slot, up(low[i], y0), up(low[j], y0), up(high[j], y1), up(high[i], y1), color);
  }
}
const cornerOf = (k) => (k ? 1.2 : 5.2);
const southwestOf = (k) => Math.max(2.5, 8 - 0.6 * k);
const plan = (k, off = 0) => floor(STEP * k + off, cornerOf(k), southwestOf(k));

/** One run of a folded sunshade between two ends, each a point at a given reach `d`. */
function shade(out, y, end0, end1, detail) {
  const fold = [
    [2.6, y + 2.1],
    [1.4, y + 3.4],
    [0, y + 5.1],
  ];
  const line = (t, lift = 0) => {
    const i = t < 1 ? 0 : 1;
    const [[d0, y0], [d1, y1]] = [fold[i], fold[i + 1]];
    const [a, b] = [end0(i), end0(i + 1)];
    const [c, e] = [end1(i), end1(i + 1)];
    const f = t - i;
    const mix = (p, q) => [lerp(p[0], q[0], f), lerp(y0, y1, f) + lift, lerp(p[1], q[1], f)];
    return [mix(a, b), mix(c, e), d0 + (d1 - d0) * f];
  };
  const panel = (t0, t1, lift, slot, color) => {
    const [a, b] = line(t0, lift);
    const [d, c] = line(t1, lift);
    quad4(out, slot, a, b, c, d, color);
  };
  if (detail.far) return panel(0, 1.999, 0, 'metal', tint(SLAT, 0.8));
  panel(0, 0.999, 0, 'metal', detail.fine ? tint(SLAT, 0.62) : tint(SLAT, 0.8));
  panel(1, 1.999, 0, 'metal', detail.fine ? GAP : tint(SLAT, 0.88));
  if (!detail.fine) return;
  // The underside is dark; the slats lie on the outside, closer together below the fold.
  for (const [t0, t1] of [[0, 0.999], [1, 1.999]]) {
    const [a, b] = line(t0, -0.05);
    const [d, c] = line(t1, -0.05);
    quad4(out, 'metal', d, c, b, a, UNDER);
  }
  for (let i = 0; i < 7; i++) panel(i / 7 + 0.01, i / 7 + 0.115, 0.05, 'metal', tint(SLAT, 0.8 + (i % 2) * 0.05));
  for (let i = 0; i < 9; i++) panel(1 + i / 9 + 0.01, 1 + i / 9 + 0.08, 0.05, 'metal', tint(SLAT, 0.98 + (i % 2) * 0.06));
}

function shades(out, k, y, detail) {
  const s = STEP * k;
  const reach = [2.6, 1.4, 0];
  const v = reach.map((d) => meet(SOUTH, s - d, EAST, s - d));
  const tip = reach.map((d) => meet(EAST, s - d, NORTHWEST, 0));
  const cut = k ? [2.5, 0.12, 0.12] : [8, 5.4, 3.8];
  const south = (w) => (i) => at(w, FRONT + s - reach[i]);
  const sw = (i) => along(meet(NORTHWEST, 0, SOUTH, s - reach[i]), SOUTH.d, southwestOf(k));
  const corner = (i) => along(v[i], SOUTH.d, -cut[i]);
  shade(out, y, south(0), corner, detail);
  shade(out, y, sw, south(11.7), detail);
  shade(out, y, (i) => along(v[i], EAST.d, cut[i]), (i) => along(tip[i], EAST.d, -3.4), detail);
  // Dark plates carry the sunshade; without them the sky shows between it and the building.
  const [p, q] = [along(v[2], EAST.d, 4), along(tip[2], EAST.d, -3.6)];
  const [r, t] = [along(sw(2), SOUTH.d, 0.4), at(12, FRONT + s)];
  for (const [o, side, f] of [[p, EAST, 0.5], [p, EAST, 1], [r, SOUTH, 0]]) {
    const end = side === EAST ? q : t;
    const foot = [lerp(o[0], end[0], f), lerp(o[1], end[1], f)];
    const at2 = (d, h) => [foot[0] - side.in[0] * d, y + h, foot[1] - side.in[1] * d];
    quad4(out, 'metal', at2(-0.6, 2.1), at2(2.5, 2.1), at2(1.1, 3.65), at2(-0.6, 3.65), UNDER);
    quad4(out, 'metal', at2(-2.35, 3.65), at2(1.1, 3.65), at2(0, 5), at2(-2.35, 5), UNDER);
  }
  // Only the lowest terrace has a sunshade of its own on the cut corner.
  if (!k) {
    const c = (i) => [along(v[i], SOUTH.d, -cut[i]), along(v[i], EAST.d, cut[i])];
    const inner = (f, g) => (i) => {
      const [a, b] = c(i);
      const t = i ? f : g;
      return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    };
    shade(out, y, inner(0.005, 0.12), inner(0.995, 0.88), detail);
  }
}

/** Window posts on one side of a floor. */
function posts(out, a, b, y0, y1, gap) {
  const F = wallFace(a, b);
  const n = Math.max(1, Math.round(F.length / gap));
  for (let j = 0; j <= n; j++) {
    const u = lerp(0.08, F.length - 0.08, j / n);
    quad4(out, 'metal', F.P(u - 0.07, y0, 0.06), F.P(u + 0.07, y0, 0.06), F.P(u + 0.07, y1, 0.06), F.P(u - 0.07, y1, 0.06), FRAME);
  }
}
/** Small openings in the upright northwest wall. */
function holes(out, a, b, y, gap) {
  const F = wallFace(a, b);
  const n = Math.floor((F.length - 3) / gap);
  for (let j = 0; j <= n; j++) {
    const u = F.length / 2 + (j - n / 2) * gap;
    if (u < 1 || u > F.length - 1) continue;
    quad4(out, 'glass', F.P(u - 0.5, y, 0.04), F.P(u + 0.5, y, 0.04), F.P(u + 0.5, y + 1.2, 0.04), F.P(u - 0.5, y + 1.2, 0.04), GLASS);
  }
}

function terraces(out, detail) {
  // The heavy first floor slab over the dark ground story.
  const slab = floor(0, 5.2, 8);
  band(out, 'concrete', slab, FIRST - 0.55, slab, FIRST, SILL);
  extrude(out, 'concrete', slab, FIRST - 0.55, FIRST - 0.05, SILL, { bottom: true, top: false });
  band(out, 'concrete', slab, FIRST, plan(0, 0.6), FIRST, SILL);
  for (let k = 0; k < FLOORS; k++) {
    const y = FIRST + STORY * k;
    const [glass, edge, next] = [plan(k, 0.6), plan(k, 0.3), k < FLOORS - 1 ? plan(k + 1, 0.6) : floor(18, 1.2, 2.5)];
    band(out, 'glass', glass, y, glass, y + 3.1, GLASS);
    band(out, 'concrete', edge, y + 3.1, edge, y + STORY, tint(SILL, 0.96 + (k % 3) * 0.04));
    if (!detail.far) band(out, 'concrete', glass, y + 3.1, edge, y + 3.1, UNDER);
    // Terrace in front of the next floor, and the upright walls on the other sides.
    band(out, 'roof', edge, y + STORY, next, y + STORY, ROOF, [0, 1, 2, 3, 5]);
    band(out, 'concrete', glass, y, glass, y + 3.1, CONCRETE, [4, 5]);
    band(out, 'concrete', edge, y + 3.1, edge, y + STORY, CONCRETE, [4, 5]);
    if (detail.fine) {
      for (const i of [0, 1, 2]) posts(out, glass[i], glass[i + 1], y, y + 3.1, 2.7);
      holes(out, glass[4], glass[5], y + 1.2, 6.4);
    }
    if (k < FLOORS - 1) shades(out, k, y, detail);
  }
  // The last terrace has a plain concrete parapet instead of slats.
  const y = FIRST + STORY * (FLOORS - 1);
  const rail = plan(FLOORS - 1, -0.9);
  const back = plan(FLOORS - 1, -0.7);
  band(out, 'concrete', rail, y + 2.7, rail, y + 4, SILL, [0, 1, 2]);
  band(out, 'concrete', back, y + 4, rail, y + 4, SILL, [0, 1, 2]);
  if (!detail.far) band(out, 'concrete', back, y + 2.7, back, y + 4, UNDER, [0, 1, 2]);
}

/** Gallery floor and louvred crown, both reaching out over the last terraces. */
function head(out, detail) {
  const floorY = FIRST + STORY * FLOORS;
  const core = floor(18, 1.2, 2.5);
  band(out, 'glass', core, floorY, core, CROWN.low, tint(GLASS, 0.8));
  const shape = (s, corner = GALLERY.corner) => {
    const r = floor(s, corner, 2.5);
    r[0] = at(-2.6, FRONT + s);
    return r;
  };
  const [glass, sill, inner] = [shape(GALLERY.inset), shape(GALLERY.inset + 1.3), shape(18, 2.5)];
  band(out, 'glass', glass, GALLERY.low, glass, GALLERY.top, tint(GLASS, 1.25), [0, 2]);
  band(out, 'concrete', glass, GALLERY.low, glass, GALLERY.top, CONCRETE, [1, 3]);
  band(out, 'concrete', sill, GALLERY.sill, glass, GALLERY.low, CONCRETE);
  band(out, 'concrete', inner, GALLERY.sill, sill, GALLERY.sill, UNDER);
  const crown = floor(CROWN.inset, 0.5, 2.5);
  const soffit = floor(GALLERY.inset, GALLERY.corner, 2.5);
  band(out, 'metal', soffit, GALLERY.top, crown, CROWN.low, tint(LOUVRE, 0.8));
  band(out, 'metal', crown, CROWN.low, crown, CROWN.top, LOUVRE);
  // Upright concrete wall of the northwest side, from the last terrace to the roof.
  const low = [...soffit.slice(0, 4), core[4], soffit[5]];
  band(out, 'concrete', low, floorY, low, GALLERY.sill, CONCRETE, [4, 5]);
  band(out, 'concrete', soffit, GALLERY.sill, soffit, GALLERY.top, CONCRETE, [4, 5]);
  band(out, 'concrete', soffit, GALLERY.top, crown, CROWN.low, CONCRETE, [4, 5]);
  band(out, 'concrete', crown, CROWN.low, crown, CROWN.top, CONCRETE, [4, 5]);
  extrude(out, 'roof', crown, CROWN.top - 0.4, CROWN.top, ROOF);
  // West of the tower a plain wall closes the open floor under the crown.
  const w0 = at(11.7, FRONT + GALLERY.inset);
  const w1 = soffit[0];
  quad4(out, 'concrete', up(w1, floorY), up(w0, floorY), up(w0, GALLERY.top), up(w1, GALLERY.top), CONCRETE);
  const under = (a, b, p, q) => quad4(out, 'concrete', up(a, floorY), up(b, floorY), up(p, floorY), up(q, floorY), UNDER);
  under(core[5], core[0], w1, soffit[5]);
  under(core[0], at(11.7, FRONT + 18), w0, w1);
  if (detail.far) return;
  // Pale upright bars over the louvres.
  const bar = (F, u, d = 0.16) =>
    fbox(out, 'metal', F, u - 0.07, u + 0.07, CROWN.low + 0.5, CROWN.top + 0.15, 0, d, FRAME);
  const S = wallFace(at(0, FRONT + CROWN.inset), crown[1]);
  for (const u of [2.6, 5.8, 9.2, 12.7, 16, S.length - 0.9, S.length - 0.15]) bar(S, u);
  const E = wallFace(crown[2], crown[3]);
  const m = Math.round(E.length / 3.3);
  for (let j = 0; j <= m; j++) bar(E, lerp(0.15, E.length - 0.15, j / m));
  if (!detail.fine) return;
  for (const i of [0, 1, 2, 3]) {
    const F = wallFace(crown[i], crown[(i + 1) % 6]);
    for (let j = 0; j < 14; j++) {
      const y = CROWN.low + 0.1 + j * 0.6;
      quad4(out, 'metal', F.P(0, y, 0.05), F.P(F.length, y, 0.05), F.P(F.length, y + 0.3, 0.05), F.P(0, y + 0.3, 0.05), tint(LOUVRE, 0.68));
    }
  }
  for (const i of [0, 2]) {
    posts(out, glass[i], glass[i + 1], GALLERY.low, GALLERY.top, 3.2);
    // Slots in the sloping underside of the gallery.
    const [F, G] = [wallFace(sill[i], sill[i + 1]), wallFace(glass[i], glass[i + 1])];
    const n = Math.round(F.length / 3);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      const p = (v, f, d) => {
        const [a, b] = [F.P(lerp(0, F.length, t) + v, GALLERY.sill, d), G.P(lerp(0, G.length, t) + v, GALLERY.low, d)];
        return a.map((q, x) => lerp(q, b[x], f));
      };
      quad4(out, 'glass', p(-0.2, 0.15, 0.04), p(0.2, 0.15, 0.04), p(0.2, 0.75, 0.04), p(-0.2, 0.75, 0.04), BLACK);
    }
  }
}

function paint(y) {
  const i = PAINT.findIndex(([h]) => h > y);
  const [[h0, a], [h1, b]] = [PAINT[i - 1], PAINT[i]];
  return a.map((v, n) => lerp(v, b[n], (y - h0) / (h1 - h0)));
}
/** Slab-shaped lift tower at the west end of the front, with its lower part behind it. */
function tower(out, detail) {
  const F = wallFace(at(11.7, 0), at(0, 0));
  fbox(out, 'concrete', F, 0, 11.7, DEEP, TOP, -16.6, 0, TOWER);
  fbox(out, 'concrete', F, 0, 11.7, DEEP, 59.4, -24, -16.6, TOWER);
  // Stair with small windows in the corner between tower and terraces.
  fbox(out, 'concrete', F, 11.7, 15, 24, CROWN.low, -24, -18.6, tint(TOWER, 0.9));
  const E = wallFace(at(0, 0), at(0, 24));
  const step = detail.far ? 9.9 : detail.fine ? 1.65 : 3.3;
  const painted = (n1, y, y1) =>
    quad4(out, 'concrete', E.P(0, y, 0.05), E.P(n1, y, 0.05), E.P(n1, y1, 0.05), E.P(0, y1, 0.05), paint((y + y1) / 2));
  for (let y = 0; y < 59.3; y += step) painted(19, y, Math.min(59.4, y + step));
  painted(16.6, 59.4, TOP);
  if (detail.far) return;
  const pane = (G, u, y, w, h, d) =>
    quad4(out, 'glass', G.P(u - w / 2, y, d), G.P(u + w / 2, y, d), G.P(u + w / 2, y + h, d), G.P(u - w / 2, y + h, d), GLASS);
  for (const [n, y] of [[5, 47], [5, 43], [5, 35.6], [14.2, 42.9], [16.4, 43.6], [16.4, 39], [16.4, 32.2]]) pane(E, n, y, 1, 1.2, 0.09);
  for (let k = 0; k < 15; k++) {
    const y = 6.5 + k * 3.65;
    pane(F, 2, y, 0.55, 2, 0.04);
    pane(F, 3.7, y - 1.2, 0.55, 2, 0.04);
    if (k > 5 && k < 12) pane(F, 13.3, y + 0.4, 1, 1.1, -18.56);
  }
  if (!detail.fine) return;
  const W = wallFace(at(11.7, 24), at(11.7, 0));
  for (let k = 1; k < 17; k++) {
    const y = k * 3.65;
    for (const [G, l, d] of [[F, 11.7, 0.03], [W, 24, 0.03], [E, 16.6, 0.08]])
      if (y < 59) quad4(out, 'concrete', G.P(0, y - 0.03, d), G.P(l, y - 0.03, d), G.P(l, y + 0.03, d), G.P(0, y + 0.03, d), G === E ? tint(paint(y), 0.72) : tint(TOWER, 0.72));
    if (k > 1 && k < 16) pane(W, 6, y + 1, 1, 1.2, 0.04);
  }
}
/** Mapped rectangle on the northwest side: taken for a second stair. */
function stair(out, detail) {
  const F = wallFace([-18.162, -16.691], [-22.919, -9.258]);
  fbox(out, 'concrete', F, 0, F.length, DEEP, CROWN.low, -6.4, 0, TOWER);
  if (detail.far) return;
  for (let k = 0; k < 12; k++) {
    const [a, y] = [F.length / 2, 6.4 + k * STORY];
    quad4(out, 'glass', F.P(a - 0.6, y, 0.04), F.P(a + 0.6, y, 0.04), F.P(a + 0.6, y + 1.4, 0.04), F.P(a - 0.6, y + 1.4, 0.04), GLASS);
  }
}

const LETTERS = {
  L: [[0, 0, 0, 1], [0, 0, 0.6, 0]],
  A: [[0, 0, 0.4, 1], [0.4, 1, 0.8, 0], [0.2, 0.35, 0.6, 0.35]],
  P: [[0, 0, 0, 1], [0, 1, 0.65, 1], [0.65, 1, 0.65, 0.5], [0, 0.5, 0.65, 0.5]],
  Y: [[0, 1, 0.4, 0.5], [0.8, 1, 0.4, 0.5], [0.4, 0.5, 0.4, 0]],
  R: [[0, 0, 0, 1], [0, 1, 0.65, 1], [0.65, 1, 0.65, 0.5], [0, 0.5, 0.65, 0.5], [0.3, 0.5, 0.7, 0]],
  M: [[0, 0, 0, 1], [0, 1, 0.4, 0.4], [0.4, 0.4, 0.8, 1], [0.8, 1, 0.8, 0]],
  I: [[0.3, 0, 0.3, 1]],
  D: [[0, 0, 0, 1], [0, 1, 0.6, 0.85], [0.6, 0.85, 0.6, 0.15], [0.6, 0.15, 0, 0]],
  E: [[0, 0, 0, 1], [0, 1, 0.6, 1], [0, 0.5, 0.5, 0.5], [0, 0, 0.6, 0]],
};

function base(out, detail) {
  const roof = FIRST - 0.6;
  const ring = outwardRing(site.outline);
  const streetSide = ring.findIndex((p, i) => {
    const q = ring[(i + 1) % ring.length];
    return p[0] + q[0] > 30 && Math.hypot(q[0] - p[0], q[1] - p[1]) > 60;
  });
  extrude(out, 'base', ring, roof - 0.9, roof, CONCRETE, { bottom: true, topSlot: 'roof', topColor: ROOF });
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const L = F.length;
    // A dark wall down to the lowest pavement, and a glazed bay that stands out above it.
    quad4(out, 'base', F.P(0, DEEP, -0.02), F.P(L, DEEP, -0.02), F.P(L, roof - 0.9, -0.02), F.P(0, roof - 0.9, -0.02), BLACK);
    // The glazed bay belongs to the falling east street; the front is closed with dark panels.
    if (i !== streetSide) continue;
    const [u0, u1] = [0.5, L - 0.5];
    quad4(out, 'glass', F.P(u0, 0.9, 0.55), F.P(u1, 0.9, 0.55), F.P(u1, 3.1, 0.55), F.P(u0, 3.1, 0.55), BAY);
    if (detail.far) continue;
    quad4(out, 'metal', F.P(u0, -0.1, 0), F.P(u1, -0.1, 0), F.P(u1, 0.9, 0.55), F.P(u0, 0.9, 0.55), tint(BLACK, 1.3));
    for (const [u, s] of [[u0, 1], [u1, -1]]) {
      const q = [F.P(u, 0.9, 0), F.P(u, 0.9, 0.55), F.P(u, 3.1, 0.55), F.P(u, 3.1, 0)];
      quad4(out, 'metal', ...(s > 0 ? q : q.reverse()), FRAME);
    }
    quad4(out, 'metal', F.P(u0, 3.1, 0.55), F.P(u1, 3.1, 0.55), F.P(u1, 3.1, 0), F.P(u0, 3.1, 0), FRAME);
    const n = Math.round((u1 - u0) / (detail.fine ? 1.6 : 4.8));
    for (let j = 0; j <= n; j++) {
      const u = lerp(u0 + 0.05, u1 - 0.05, j / n);
      quad4(out, 'metal', F.P(u - 0.05, 0.9, 0.6), F.P(u + 0.05, 0.9, 0.6), F.P(u + 0.05, 3.1, 0.6), F.P(u - 0.05, 3.1, 0.6), FRAME);
    }
    if (detail.fine) for (const y of [0.95, 2.45, 3.05]) quad4(out, 'metal', F.P(u0, y - 0.05, 0.64), F.P(u1, y - 0.05, 0.64), F.P(u1, y + 0.05, 0.64), F.P(u0, y + 0.05, 0.64), FRAME);
  }
  if (detail.far) return;
  // The entrance on the south side: a black canopy with the name in red letters, steps and doors.
  const F = wallFace([-3.892, 28.498], [26.432, 34.147]);
  const [a, b] = [0.1, 12.3];
  fbox(out, 'metal', F, a, b, 2.9, 4.1, 0, 3.4, BLACK, { bottom: true });
  fbox(out, 'metal', F, b, 25.5, 2.9, 4.1, 0, 0.35, tint(BLACK, 1.15), { bottom: true });
  fbox(out, 'metal', F, a + 0.4, b - 0.4, DEEP, 2.9, 0, 0.7, tint(BLACK, 0.8));
  for (let j = 0; j < 4; j++) {
    const u = a + 1.4 + j * 1.9;
    quad4(out, 'glass', F.P(u, 0.35, 0.76), F.P(u + 1.7, 0.35, 0.76), F.P(u + 1.7, 2.7, 0.76), F.P(u, 2.7, 0.76), GLASS);
  }
  for (let j = 0; j < 5; j++) fbox(out, 'base', F, a, b, DEEP, 0.35 - j * 0.3, 0.7, 2.6 + j * 0.42, tint(CONCRETE, 1.06 - (j % 2) * 0.08));
  if (!detail.fine) return;
  const text = 'LA PYRAMIDE';
  const height = 0.86;
  const step = (b - a - 0.9) / text.length;
  [...text].forEach((letter, i) => {
    for (const [j, [x0, h0, x1, h1]] of (LETTERS[letter] ?? []).entries()) {
      const p = [a + 0.55 + i * step + x0 * step * 0.92, 3.08 + h0 * height];
      const q = [a + 0.55 + i * step + x1 * step * 0.92, 3.08 + h1 * height];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [nx, ny] = [(-(q[1] - p[1]) / len) * 0.09, ((q[0] - p[0]) / len) * 0.09];
      const d = 3.44 + j * 0.01;
      quad4(out, 'metal', F.P(p[0] - nx, p[1] - ny, d), F.P(q[0] - nx, q[1] - ny, d), F.P(q[0] + nx, q[1] + ny, d), F.P(p[0] + nx, p[1] + ny, d), RED);
    }
  });
}

function pyramide(out, detail) {
  base(out, detail);
  terraces(out, detail);
  head(out, detail);
  tower(out, detail);
  stair(out, detail);
}
const level = (detail, options) =>
  layered(outward((out) => pyramide(out, detail), { grade: -5, ...options }), { over: ['concrete', 'base', 'metal', 'glass'] });
export const buildMaster = level({ fine: true });
export const buildDistrict = level({}, { maxTriangles: 4000 });
export const buildSkyline = level({ far: true }, { maxTriangles: 1000 });
