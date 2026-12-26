/**
 * Eden Park, Auckland: New Zealand's national stadium, a bowl of four stands that were built at
 * different times and look it.
 *
 * Metres, +Y up, the playing field at Y = 0, the origin on the centre spot. +X runs along the pitch to
 * the East Stand, +Z looks to the South Stand and -Z to the entrance front on Walters Road. The plan is
 * the mapped one; heights and roof lines were measured in two aerial photographs fitted to that plan.
 *
 * The South Stand (2010) has three tiers under a flat white roof of radial girders, wrapped at the back
 * and round both ends in a film shell. The North Stand is a cream building with hipped grey roofs, two
 * gabled entry towers and a metal stand roof behind them. The East Stand is two open decks in front of a
 * white steel frame with the big screen; the West Stand is an open bank with the ground's name in its seats.
 *
 * Ribs: a stand is a row of plan lines from the field's edge to its back. Every tier, roof and fascia is
 * a strip between neighbouring ribs, so the stands bend round the corners as they do on the ground.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, flat, frame, lathe, patch, pick, quad, quad4, rgb, side, slab, tri } from './wa.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  film: { slot: 'door', graph: 'etfe_film', roughness: 0.42 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const CREAM = rgb('f7f1e2'), GREY = rgb('c9c6c4'), GREYDEEP = rgb('a9a7a8'), BAND = rgb('b7b9c0'), SLATE = rgb('5c6877'),
  METAL = rgb('bac2ca'), METALDEEP = rgb('9ea7b0'), STRIP = rgb('6d696c'), SEAM = rgb('4b4e54'), PLANT = rgb('d5dadd'),
  WHITE = rgb('fbfcfc'), PANEL = rgb('f1f4f6'), LIP = rgb('dcebf8'), SOFFIT = rgb('d3d7da'), FILM = rgb('dbe8f3'), FILMDEEP = rgb('c3d6e8'), FILMLINE = rgb('eef4f9'),
  CONCRETE = rgb('dcd8d0'), SHADE = rgb('a5a3a0'), PAVE = rgb('cfc9bf'),
  SEAT = rgb('bfc6cc'), SEATBACK = rgb('aab2b9'), SEATBLACK = rgb('33363c'), AISLE = rgb('e2dfd8'),
  RIBBON = rgb('34315f'), DARK = rgb('3a3f47'), GLASS = rgb('42505c'), GLASSDEEP = rgb('323c46'), ORANGE = rgb('d8562f'), RED = rgb('cc3034'),
  GRASS = rgb('5f8542'), GRASSLIGHT = rgb('6d934c'), APRON = rgb('5b7f41'), LINE = rgb('fbfbf6');

const O = frame(0, 0, 0);
/** The level of the ground before the entrance front, and heights on that front, drawn out to reach it. */
const GROUND = 4.6;
const up = (y) => 25.5 - (25.5 - y) * 1.306;

// ---------------------------------------------------------------------------------- strips

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const at = ([x, z], y) => [x, y, z];
const lift = (line, y) => line.map((p, i) => at(p, typeof y === 'function' ? y(i) : y));
/** The surface between two rows of points; it faces the field, or away from it when turned. */
function strip(out, slot, lo, hi, color, turn = false) {
  for (let i = 0; i + 1 < lo.length; i++) {
    const c = typeof color === 'function' ? color(i) : color;
    if (turn) patch(out, slot, O, lo[i + 1], lo[i], hi[i], hi[i + 1], c);
    else patch(out, slot, O, lo[i], lo[i + 1], hi[i + 1], hi[i], c);
  }
}
/** A beam between two points, upright, w wide, its height h0 at the start and h1 at the end. */
function beam(out, slot, p, q, w, h0, h1, color, { bottom = true } = {}) {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, n = [(-(q[2] - p[2]) / l) * (w / 2), 0, ((q[0] - p[0]) / l) * (w / 2)];
  const s = (v, k, h) => [v[0] + n[0] * k, v[1] + h, v[2] + n[2] * k];
  quad4(out, slot, s(p, 1, 0), s(q, 1, 0), s(q, 1, h1), s(p, 1, h0), color);
  quad4(out, slot, s(q, -1, 0), s(p, -1, 0), s(p, -1, h0), s(q, -1, h1), color);
  quad4(out, slot, s(p, 1, h0), s(q, 1, h1), s(q, -1, h1), s(p, -1, h0), color);
  quad4(out, slot, s(p, -1, 0), s(p, 1, 0), s(p, 1, h0), s(p, -1, h0), color);
  quad4(out, slot, s(q, 1, 0), s(q, -1, 0), s(q, -1, h1), s(q, 1, h1), color);
  if (bottom) quad4(out, slot, s(p, -1, 0), s(q, -1, 0), s(q, 1, 0), s(p, 1, 0), color);
}
/** A level floor, a fan from its first point, always facing up. */
function floor(out, slot, pts, y, color) {
  const turn = pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) > 0;
  for (let i = 1; i + 1 < pts.length; i++) turn ? tri(out, slot, at(pts[0], y), at(pts[i + 1], y), at(pts[i], y), color) : tri(out, slot, at(pts[0], y), at(pts[i], y), at(pts[i + 1], y), color);
}
/** An upright post. */
const stick = (out, slot, x, z, y0, y1, w, color, d = w) => box(out, slot, frame(x, z, 0), [-w / 2, y0, -d / 2], [w / 2, y1, d / 2], color, { bottom: y0 > 1 });
/** A run of wall that follows a line of points, its face to the right hand of someone walking the line backwards. */
function run(out, slot, line, y0, y1, d, color) {
  for (let i = 0; i + 1 < line.length; i++) { const S = side(O, line[i], line[i + 1]); flat(out, slot, S, 0, S.length, y0, y1, d, color); }
}
function moulding(out, slot, line, y0, y1, d, color) {
  for (let i = 0; i + 1 < line.length; i++) { const S = side(O, line[i], line[i + 1]); slab(out, slot, S, -d * 0.4, S.length + d * 0.4, y0, y1, -0.05, d, color); }
}

// ---------------------------------------------------------------------------------- tiers

/**
 * A tier of seats between the lines A (front) and Bk (back), rising from y0 to y1. Far off it is a slope in
 * the seats' colour with its stairs drawn on; close by every row has its step and its seats.
 */
function tier(out, detail, A, Bk, y0, y1, { turn = false, rows = 20, color = SEAT, name } = {}) {
  const line = (t) => A.map((p, i) => mix(p, Bk[i], t));
  if (detail < 3) {
    strip(out, 'paint', lift(A, y0 + 0.4), lift(Bk, y1 + 0.5), color, turn);
    if (detail === 2)
      for (let i = 0; i + 1 < A.length; i++) {
        const long = Math.hypot(Bk[i + 1][0] - Bk[i][0], Bk[i + 1][1] - Bk[i][1]), n = Math.max(1, Math.round(long / 9));
        for (let k = 0; k < n; k++) {
          const u = (k + 0.5) / n, wa = 0.65 / Math.max(3, Math.hypot(A[i + 1][0] - A[i][0], A[i + 1][1] - A[i][1])), wb = 0.65 / long;
          const p = [mix(A[i], A[i + 1], u - wa), mix(A[i], A[i + 1], u + wa)], q = [mix(Bk[i], Bk[i + 1], u - wb), mix(Bk[i], Bk[i + 1], u + wb)];
          strip(out, 'paint', lift(p, y0 + 0.52), lift(q, y1 + 0.62), AISLE, turn);
        }
      }
    return;
  }
  const rise = (y1 - y0) / (rows - 1);
  for (let r = 0; r < rows; r++) {
    const y = y0 + rise * r, near = line(r / rows), far = line((r + 1) / rows);
    strip(out, 'concrete', lift(near, y), lift(far, y), CONCRETE, turn);
    if (r + 1 < rows) strip(out, 'concrete', lift(far, y), lift(far, y + rise), CONCRETE, turn);
    for (let i = 0; i + 1 < A.length; i++) {
      const long = Math.hypot(Bk[i + 1][0] - Bk[i][0], Bk[i + 1][1] - Bk[i][1]), n = Math.max(1, Math.round(long / 9.5));
      const here = Math.hypot(near[i + 1][0] - near[i][0], near[i + 1][1] - near[i][1]), gap = 0.6 / Math.max(here / n, 2.4);
      for (let k = 0; k < n; k++) {
        const spans = name ? name(i, k, n, r, rows) : [[0, 1, color]];
        for (const [a, b, c] of spans) {
          const u0 = (k + gap + (1 - 2 * gap) * a) / n, u1 = (k + gap + (1 - 2 * gap) * b) / n;
          const row = (t) => { const l = line((r + t) / rows); return [mix(l[i], l[i + 1], u0), mix(l[i], l[i + 1], u1)]; };
          strip(out, 'paint', lift(row(0.36), y + 0.44), lift(row(0.76), y + 0.42), c, turn);
          strip(out, 'paint', lift(row(0.76), y + 0.42), lift(row(0.86), y + 0.86), c === color ? SEATBACK : c, turn);
        }
      }
    }
  }
}
/** A mouth in a tier: orange or red cheeks round a dark way out. */
function mouth(out, A, Bk, i, u, t, y, turn, color, wide = 3.4, deep = 2.6) {
  const p = mix(mix(A[i], A[i + 1], u), mix(Bk[i], Bk[i + 1], u), t), b = mix(Bk[i], Bk[i + 1], u), a = mix(A[i], A[i + 1], u);
  const f = frame(p[0], p[1], y, [a[0] - b[0], a[1] - b[1]]);
  box(out, 'paint', f, [-wide / 2, -1.2, -deep], [-wide / 2 + 0.3, 1.9, 0.4], color);
  box(out, 'paint', f, [wide / 2 - 0.3, -1.2, -deep], [wide / 2, 1.9, 0.4], color);
  box(out, 'paint', f, [-wide / 2 + 0.3, -1.2, -deep], [wide / 2 - 0.3, 1.9, -deep + 0.3], color);
  quad(out, 'paint', f, [-wide / 2 + 0.3, 0.5, 0.2], [wide / 2 - 0.3, 0.5, 0.2], [wide / 2 - 0.3, 1.2, -deep + 0.3], [-wide / 2 + 0.3, 1.2, -deep + 0.3], DARK);
}

// ---------------------------------------------------------------------------------- the South Stand

/** Ribs from west to east: the field's edge, the roof's front, its truss, the shell's crest, the back at the ground. */
const SOUTH = [
  [[-66.5, 43.6], [-86, 49.8], [-104.5, 60], [-115, 62.8], [-121, 64.2]],
  [[-64.5, 45], [-81, 55.5], [-101, 73], [-110, 76], [-115.8, 75.8]],
  [[-61.5, 46.3], [-74, 61], [-92.5, 84], [-98, 87.6], [-103, 89.8]],
  [[-57.5, 47.4], [-63.5, 64.4], [-78, 92], [-80.2, 98.6], [-83.2, 102.2]],
  [[-51, 48.3], [-49.5, 67.4], [-57, 97.4], [-58.2, 104.4], [-59.2, 108.4]],
  [[-34, 48.7], [-32.5, 68.4], [-36, 98.6], [-36.6, 105.4], [-37.2, 109.4]],
  [[-11.5, 48.7], [-11, 68.8], [-12.4, 99], [-12.7, 105.8], [-13, 109.5]],
  [[12, 48.7], [11.5, 68.8], [12.4, 98.6], [12.7, 105.6], [13, 109.2]],
  [[34, 48.6], [32.5, 68.2], [36, 97], [37, 104], [38, 108.8]],
  [[55, 48.2], [50.5, 67.2], [58, 95.2], [60, 102.2], [61.5, 107.6]],
  [[60.5, 48.6], [63.5, 64], [76.5, 89.4], [79.4, 97.6], [81.8, 102.2]],
  [[64.4, 47.6], [74, 58.6], [90.5, 80], [95.4, 87.6], [98.6, 91]],
  [[67.6, 46.2], [80.4, 51.6], [100.4, 69], [108.8, 76.6], [111.6, 78.4]],
  [[69.5, 44.6], [84.2, 46.8], [103.6, 59.6], [113.6, 61.6], [118.4, 63.2]],
];
const thin = (list, detail) => (detail > 0 ? list : list.filter((_, i) => [0, 2, 4, 9, 11, 13].includes(i)));

function south(out, detail) {
  const R = thin(SOUTH, detail), n = R.length;
  const line = (k) => R.map((r) => r[k]), A = line(0), Bk = line(4), F = line(1), T = line(2), C = line(3);
  const t = (v) => A.map((p, i) => mix(p, Bk[i], v));
  const field = { turn: true };
  // Lower tier: it stops at the way down to the field in the south-east corner, where the east stand's takes over.
  const cut = detail > 0 ? 10 : 4;
  tier(out, detail, A.slice(0, cut), t(0.41).slice(0, cut), 1.3, 7.3, { ...field, rows: 27 });
  if (detail > 0) strip(out, 'paint', lift(A.slice(0, cut), 0), lift(A.slice(0, cut), 1.9), DARK, true);
  if (detail > 0) strip(out, 'concrete', lift(t(0.41), -0.5), lift(t(0.41), 8.6), SHADE, true);
  // The middle tier on its dark ribbon.
  const y2 = 14.4, y3 = 27;
  if (detail > 0) strip(out, 'concrete', lift(t(0.37), 8.2), lift(t(0.42), 8.2), SHADE);
  strip(out, 'paint', lift(t(0.37), 8.2), lift(t(0.37), 9.7), RIBBON, true);
  tier(out, detail, t(0.375), t(0.55), 9, y2, { ...field, rows: 12 });
  // The lounges behind glass, and white wall with ways out beyond them.
  const glazed = (i) => (Math.abs((A[i][0] + A[i + 1][0]) / 2) < 40 ? GLASS : CONCRETE);
  for (let i = 0; i + 1 < n; i++) {
    const g = glazed(i) === GLASS;
    strip(out, g ? 'glass' : 'concrete', lift(t(0.55).slice(i, i + 2), y2), lift(t(0.55).slice(i, i + 2), 18.4), glazed(i), true);
    if (g && detail > 1) {
      strip(out, 'paint', lift(t(0.546).slice(i, i + 2), 16.2), lift(t(0.546).slice(i, i + 2), 16.75), WHITE, true);
      if (detail > 2) for (let k = 0; k < 6; k++) { const p = mix(t(0.548)[i], t(0.548)[i + 1], (k + 0.5) / 6); stick(out, 'paint', p[0], p[1], y2, 18.3, 0.3, WHITE); }
    }
  }
  // The upper tier, its ribbon and its underside.
  if (detail > 0) strip(out, 'concrete', lift(t(0.52), 18.2), lift(t(0.56), 18.2), SHADE);
  strip(out, 'paint', lift(t(0.52), 18.2), lift(t(0.52), 19.7), RIBBON, true);
  tier(out, detail, t(0.525), t(0.76), 19, y3, { ...field, rows: 17 });
  if (detail > 1) {
    for (let i = 0; i + 1 < n; i++) {
      mouth(out, t(0.525), t(0.76), i, 0.5, 0.42, 19 + 8 * 0.42, true, ORANGE);
      if (Math.abs((A[i][0] + A[i + 1][0]) / 2) > 34) mouth(out, t(0.375), t(0.55), i, 0.5, 0.62, 9 + 5.4 * 0.62, true, ORANGE, 3);
    }
    // The players' way out under the middle of the stand.
    const f = frame(0.4, 50.2, 0, [0, -1]);
    box(out, 'paint', f, [-2.6, 0, -8], [-2.1, 3.4, 0.4], WHITE);
    box(out, 'paint', f, [2.1, 0, -8], [2.6, 3.4, 0.4], WHITE);
    box(out, 'paint', f, [-2.1, 2.7, -8], [2.1, 3.4, 0.4], WHITE, { bottom: true });
    quad(out, 'paint', f, [-2.1, 0, 0.1], [2.1, 0, 0.1], [2.1, 2.7, 0.1], [-2.1, 2.7, 0.1], DARK);
  }
  // Behind the seats: the light gap under the roof and the concrete body down to the ground.
  if (detail > 0) strip(out, 'concrete', lift(t(0.76), y3), lift(t(0.8), y3), CONCRETE, true);
  strip(out, 'film', lift(t(detail > 0 ? 0.8 : 0.76), y3), lift(t(detail > 0 ? 0.8 : 0.76), 30.2), FILM, true);
  const core = t(0.93);
  strip(out, 'concrete', lift(core, -1.5), lift(core, 7.5), SHADE);
  if (detail > 1)
    for (let i = 0; i + 1 < n; i++)
      for (let k = 0; k < 4; k++) {
        const p = mix(core[i], core[i + 1], (k + 0.5) / 4), a = Bk[i], b = Bk[i + 1], f = frame(p[0], p[1], 0, [-(b[1] - a[1]), b[0] - a[0]]);
        box(out, 'concrete', f, [-0.9, -1.5, -0.05], [0.9, 7.2, 0.5], CONCRETE, { top: false });
      }
  // The side of the lower tier beside the way down to the field.
  if (detail > 0) { const a = A[cut - 1], b = t(0.41)[cut - 1]; quad4(out, 'concrete', at(b, -0.5), at(a, -0.5), at(a, 2.2), at(b, 8.3), CONCRETE); }
  // The two ends: walls that follow the seats, and the film's wings.
  for (const [i, flip] of [[0, false], [n - 1, true]]) {
    const p = (v, y) => at(mix(A[i], Bk[i], v), y), face = (slot, pts, color) => { for (let k = 1; k + 1 < pts.length; k++) { const [a, b, c] = [pts[0], pts[k], pts[k + 1]]; flip ? tri(out, slot, a, c, b, color) : tri(out, slot, a, b, c, color); } };
    if (i === 0) face('paint', [p(0, 0), p(0.41, 0), p(0.41, 8.2), p(0, 2.4)], DARK);
    else face('concrete', [p(0.38, 0), p(0.41, 0), p(0.41, 8.2), p(0.38, 8.2)], SHADE);
    face('concrete', [p(0.37, 8.2), p(0.55, 8.2), p(0.55, y2 + 1.4), p(0.37, 10.2)], CONCRETE);
    face('concrete', [p(0.41, -1.5), p(0.93, -1.5), p(0.93, 8.2), p(0.41, 8.2)], SHADE);
    face('concrete', [p(0.55, 8.2), p(0.93, 8.2), p(0.93, 18.2), p(0.55, 18.2)], CONCRETE);
    face('concrete', [p(0.52, 18.2), p(0.8, 18.2), p(0.8, y3 + 1.3), p(0.76, y3 + 1.3), p(0.52, 20.2)], CONCRETE);
  }
  // The roof: a flat deck of white panels between girders that rise to the truss.
  const top = lift(F, 31.7), back = lift(T, 30.6), under = lift(F, 30.9), underback = lift(T, 29.6);
  strip(out, 'roof', top, back, PANEL, true);
  strip(out, 'roof', underback, under, SOFFIT, true);
  strip(out, 'paint', under, top, LIP, true);
  if (detail > 1) {
    // The lit front edge.
    const G = F.map((p, i) => mix(p, T[i], -0.035));
    strip(out, 'paint', lift(G, 31.1), lift(G, 32.1), LIP, true);
    strip(out, 'paint', lift(G, 32.1), lift(F.map((p, i) => mix(p, T[i], 0.05)), 32.1), WHITE, true);
    strip(out, 'paint', lift(F.map((p, i) => mix(p, T[i], 0.05)), 31.55), lift(F.map((p, i) => mix(p, T[i], 0.05)), 32.1), WHITE);
    strip(out, 'paint', lift(F, 31.1), lift(G, 31.1), SOFFIT);
  }
  const W = T.map((p, i) => mix(p, C[i], 0.12));
  for (const i of [0, n - 1]) {
    const e = [at(F[i], 30.9), at(T[i], 29.6), at(T[i], 32), at(F[i], 31.7)];
    i ? quad4(out, 'paint', e[1], e[0], e[3], e[2], WHITE) : quad4(out, 'paint', e[0], e[1], e[2], e[3], WHITE);
  }
  if (detail > 0)
    for (let i = 0; i < n; i++) beam(out, 'paint', at(mix(F[i], T[i], 0.04), 31.4), at(W[i], 30.4), detail > 1 ? 0.6 : 0.9, 0.45, 2.7, WHITE, { bottom: false });
  // The film shell: over the truss, round the back, down to a few metres above the ground.
  const low = (i) => (i % 2 ? 5.4 : 4.4);
  const profile = (r, i) => {
    const [, , T0, C0, B0] = r, o = mix(C0, B0, 1.12);
    return [at(mix(T0, C0, 0.1), 32.6), at(mix(T0, C0, 0.62), 33.5), at(C0, 33.4), at(mix(C0, B0, 0.6), 31.8), at(B0, 28), at(o, 21), at(o, 14), at(mix(C0, B0, 0.92), low(i))];
  };
  const fall = R.map(profile);
  const keep = detail > 1 ? [0, 1, 2, 3, 4, 5, 6, 7] : detail === 1 ? [0, 2, 4, 6, 7] : [0, 2, 4, 7];
  for (let i = 0; i + 1 < n; i++) {
    const a = keep.map((k) => fall[i][k]), b = keep.map((k) => fall[i + 1][k]);
    const shade = (j) => (j < keep.length * 0.45 ? FILM : FILMDEEP);
    if (detail < 3) { for (let j = 0; j + 1 < a.length; j++) patch(out, 'film', O, a[j + 1], b[j + 1], b[j], a[j], shade(j)); continue; }
    // Close by each field of film is blown up a little between its ribs.
    const l = Math.hypot(b[4][0] - a[4][0], b[4][2] - a[4][2]), nrm = [-(b[4][2] - a[4][2]) / l, (b[4][0] - a[4][0]) / l];
    const swell = [0.25, 0.5, 0.65, 0.75, 0.8, 0.85, 0.85, 0.3];
    const m = a.map((p, j) => { const q = mix(p, b[j], 0.5), h = j < 4 ? 0.5 : 0; return [q[0] + nrm[0] * swell[j] * (j < 3 ? 0.4 : 1), q[1] + h * swell[j], q[2] + nrm[1] * swell[j] * (j < 3 ? 0.4 : 1)]; });
    for (let j = 0; j + 1 < a.length; j++) { patch(out, 'film', O, a[j + 1], m[j + 1], m[j], a[j], shade(j)); patch(out, 'film', O, m[j + 1], b[j + 1], b[j], m[j], shade(j)); }
    for (const j of [3, 4, 5, 6]) { const e = [nrm[0] * 0.1, 0.05, nrm[1] * 0.1], o = (p) => p.map((v, k) => v + e[k]); rod(out, 'paint', o(a[j]), o(m[j]), 0.2, FILMLINE); rod(out, 'paint', o(m[j]), o(b[j]), 0.2, FILMLINE); }
  }
  // The cap where the shell meets the truss, seen from the pitch side.
  if (detail > 0) strip(out, 'paint', fall.map((r, i) => at([r[0][0], r[0][2]], 30.4)), fall.map((r) => r[0]), WHITE, true);
  // Its ribs.
  if (detail > 1)
    for (let i = 0; i < n; i++)
      for (let j = 0; j + 1 < 8; j++) {
        const p = fall[i][j], q = fall[i][j + 1], c = mix(A[i], T[i], 0.5), l = Math.hypot(p[0] - c[0], p[2] - c[1]), o = [((p[0] - c[0]) / l) * 0.2, 0.18, ((p[2] - c[1]) / l) * 0.2];
        rod(out, 'paint', p.map((v, k) => v + o[k] * 0.4), q.map((v, k) => v + o[k] * 0.4), 0.55, WHITE);
      }
  // The wings of film that close the two ends.
  for (const [i, flip] of [[0, false], [n - 1, true]]) {
    const [, , T0, C0, B0] = R[i], out2 = (v) => { const d = mix(A[i], B0, 1), l = Math.hypot(d[0] - A[i][0], d[1] - A[i][1]), s = flip ? 1 : -1; return [v[0] + (s * 0.3 * (d[1] - A[i][1])) / l, v[1] - (s * 0.3 * (d[0] - A[i][0])) / l]; };
    const inner = out2(mix(T0, C0, 0.05)), edge = keep.filter((k) => k > 1).map((k) => { const p = fall[i][k], q = out2([p[0], p[2]]); return at(q, p[1]); });
    for (let k = 0; k + 1 < edge.length; k++) {
      const rest = (y) => Math.min(31.4, Math.max(12, y)), lo = at(inner, rest(edge[k + 1][1])), hi = at(inner, rest(edge[k][1]));
      flip ? patch(out, 'film', O, edge[k + 1], lo, hi, edge[k], FILM) : patch(out, 'film', O, lo, edge[k + 1], edge[k], hi, FILM);
    }
  }
}
/** A square rod between any two points. */
function rod(out, slot, p, q, w, color) {
  const d = q.map((v, k) => v - p[k]), l = Math.hypot(...d);
  if (l < 0.05) return;
  const z = d.map((v) => v / l), u0 = Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const k = Math.hypot(...a); return a.map((v) => v / k); };
  const x = unit(cross(u0, z)), y = cross(z, x), c = (o, i, j) => o.map((v, k) => v + (x[k] * i + y[k] * j) * (w / 2));
  for (const [i, j, k, m] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) quad4(out, slot, c(p, i, j), c(q, i, j), c(q, k, m), c(p, k, m), color);
}

// ---------------------------------------------------------------------------------- the North Stand

/** Ribs from west to east: the field's edge, the roof's front, its back, the ridge of the hipped roofs, their eaves. */
const NORTH = [
  [[-61.6, -38.9], [-65.2, -43.4], [-79.6, -61], [-89, -66.2], [-100.4, -69.8]],
  [[-57.6, -43.6], [-57.6, -50.6], [-72, -70], [-80.6, -76.4], [-91, -80]],
  [[-53, -47.4], [-49, -56.2], [-61, -77.6], [-67.4, -84.8], [-79.6, -89.2]],
  [[-41.5, -49.4], [-39.6, -60], [-46.5, -83.2], [-50, -92.4], [-61, -102]],
  [[-29, -50], [-30.4, -62], [-31, -88.6], [-27, -96], [-34.6, -105.4]],
  [[0, -50.3], [0, -62.8], [0, -90.2], [0, -96.2], [0, -105.4]],
  [[29, -50.3], [31, -62.6], [32.6, -90.4], [27, -96.2], [32.5, -105.4]],
  [[41, -51], [42, -61], [47, -88.6], [49, -94.8], [59.4, -105.6]],
  [[51, -53], [53, -59.5], [60.2, -81.2], [65.4, -90.2], [74.2, -99.4]],
];

function north(out, detail) {
  const R = detail > 0 ? NORTH : NORTH.filter((_, i) => i !== 1 && i !== 5), n = R.length, line = (k) => R.map((r) => r[k]);
  const A = line(0), F = line(1), J = line(2), D = line(3), E = line(4), t = (v) => A.map((p, i) => mix(p, J[i], v));
  tier(out, detail, A, t(0.66), 1.3, detail > 0 ? 11.4 : 12.6, { rows: 28 });
  if (detail > 0) strip(out, 'paint', lift(A, 0), lift(A, 1.9), DARK);
  if (detail > 0) strip(out, 'concrete', lift(t(0.66), 10), lift(t(0.66), 13.2), SHADE);
  if (detail > 0) strip(out, 'concrete', lift(t(0.56), 13.1), lift(t(0.67), 13.1), SHADE, true);
  strip(out, 'paint', lift(t(0.56), 13.1), lift(t(0.56), 14.7), RIBBON);
  tier(out, detail, t(0.565), t(0.9), 14, 21, { rows: 15 });
  strip(out, 'glass', lift(t(0.9), 21), lift(t(0.9), 28.2), GLASSDEEP);
  if (detail > 1) for (const y of [23.6, 26]) { strip(out, 'paint', lift(t(0.885), y), lift(t(0.885), y + 0.8), PANEL); strip(out, 'paint', lift(t(0.885), y + 0.8), lift(t(0.905), y + 0.8), PANEL); }
  // The metal roof over the seats, in fields with dark joints, and the lights along its edge.
  strip(out, 'roof', lift(F, 28.3), lift(J, 30.2), METAL);
  strip(out, 'roof', lift(J, 28.4), lift(F, 27.3), SOFFIT);
  strip(out, 'paint', lift(F, 27.3), lift(F, 28.3), METALDEEP);
  if (detail > 0) strip(out, 'paint', lift(J, 29), lift(J, 30.2), METALDEEP, true);
  if (detail > 0) for (let i = 1; i + 1 < n; i++) if (i !== 5 || detail > 1) beam(out, 'paint', at(F[i], 28.25), at(J[i], 30.15), detail > 1 ? 0.45 : 0.8, 0.16, 0.16, SEAM, { bottom: false });
  const L = F.map((p, i) => mix(p, J[i], -0.075)), L2 = F.map((p, i) => mix(p, J[i], -0.03));
  if (detail > 0) {
    strip(out, 'paint', lift(L, 28.2), lift(L, 29), PLANT);
    strip(out, 'paint', lift(L, 29), lift(L2, 29), PLANT);
    strip(out, 'paint', lift(L2, 28.2), lift(L, 28.2), SHADE);
    strip(out, 'paint', lift(L2, 28.2), lift(L2, 29), PLANT, true);
  }
  if (detail > 1)
    for (let i = 0; i + 1 < n; i++) {
      const long = Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]), k = Math.round(long / (detail > 2 ? 1.7 : 6.5));
      for (let j = 0; j < k; j++) {
        const p = mix(L[i], L[i + 1], (j + 0.5) / k), f = frame(p[0], p[1], 0, [-(L[i + 1][1] - L[i][1]), L[i + 1][0] - L[i][0]]), w = (long / k) * 0.36;
        box(out, 'paint', f, [-w, 29.35, -0.35], [w, 30.35, 0.15], PLANT, { bottom: true });
        if (detail > 2) box(out, 'paint', f, [-0.12, 28.9, -0.3], [0.12, 29.4, -0.05], METALDEEP, { top: false });
      }
      if (i) beam(out, 'paint', at(mix(F[i], J[i], -0.05), 28.35), at(mix(F[i], J[i], 0.1), 28.6), 1.1, 0.7, 0.7, PLANT, { bottom: false });
    }
  // The dark service strip and the hipped roofs down to the eaves.
  const eave = E.map((p, i) => mix(D[i], p, 1.09));
  strip(out, 'concrete', lift(J, detail > 0 ? 29 : 30.2), lift(D, detail > 0 ? 29.2 : 29.9), STRIP);
  if (detail > 0) strip(out, 'paint', lift(D, 29.2), lift(D, 29.9), METALDEEP);
  strip(out, 'roof', lift(D, 29.9), lift(eave, 25.75), METAL);
  if (detail > 0) strip(out, 'roof', lift(eave, 25.2), lift(E, 25.2), BAND);
  strip(out, 'paint', lift(eave, 25.2), lift(eave, 25.75), WHITE, true);
  if (detail > 1) {
    for (let i = 0; i < n; i++) if (i !== 5) beam(out, 'paint', at(eave[i], 25.75), at(D[i], 29.9), 0.4, 0.14, 0.14, PANEL, { bottom: false });
    for (const [x, z, w, d, h] of [[55, -84, 7, 2.2, 2.2], [50, -90.6, 6, 1.6, 1.5], [21, -93.4, 3.6, 1.4, 1.3], [8, -92.4, 4.4, 1.6, 1], [-8, -93.6, 3, 1.4, 1.2], [-24, -92.4, 3.4, 1.4, 1], [-53, -84, 6.4, 3, 2.2], [-70, -73.5, 5.4, 2.2, 1.6]]) {
      const f = frame(x, z, 29, [x * 0.55, 60]);
      box(out, 'paint', f, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], PLANT);
    }
  }
  // The two ends under the roof.
  for (const [i, turn] of [[0, false], [n - 1, true]]) {
    const s = turn ? 1 : -1, l = Math.hypot(J[i][0] - A[i][0], J[i][1] - A[i][1]), off = [(-s * (J[i][1] - A[i][1]) * 0.35) / l, (s * (J[i][0] - A[i][0]) * 0.35) / l], clear = (p) => [p[0] + off[0], p[1] + off[1]];
    const w = clear(F[i]), wall = [w, clear(J[i]), D[i], E[i]], tops = [27.9, 29.9, 29.7, 25.4];
    for (let k = 0; k < 3; k++) {
      const a = wall[k], b = wall[k + 1], q = [at(a, -1.5), at(b, -1.5), at(b, tops[k + 1]), at(a, tops[k])];
      turn ? quad4(out, 'wall', q[0], q[1], q[2], q[3], k ? CREAM : BAND) : quad4(out, 'wall', q[1], q[0], q[3], q[2], k ? CREAM : BAND);
    }
    const e = clear(A[i]), p = [at(e, -0.5), at(w, -0.5), at(w, 6.5), at(e, 2.4)];
    turn ? quad4(out, 'concrete', p[0], p[1], p[2], p[3], CONCRETE) : quad4(out, 'concrete', p[1], p[0], p[3], p[2], CONCRETE);
  }
}

// ---------------------------------------------------------------------------------- the entrance front

/** The front's line, from east to west, so that its walls look out over the forecourt. */
const FRONT_EAST = [[74.2, -99.4], [59.6, -105.4], [53.6, -105.4]];
const FRONT_MID = [[32.5, -107.6], [-34.6, -107.6]];
const FRONT_WEST = [[-53.6, -105.4], [-61, -102.2], [-79.6, -89.4], [-91, -80.2], [-100.4, -69.8]];

function windowPair(out, S, u, detail) {
  for (const [y0, y1] of [[22.4, 24.5], [18.4, 20.5]]) pane(out, S, u, up(y0), up(y1), 1.6, detail);
}
/** A window with its bars. */
function pane(out, S, u, y0, y1, w, detail, cols = 2, rowsOf = 1) {
  flat(out, 'glass', S, u - w / 2, u + w / 2, y0, y1, 0.08, GLASS);
  if (detail < 3) return;
  for (let k = 1; k < cols; k++) flat(out, 'paint', S, u - w / 2 + (w * k) / cols - 0.06, u - w / 2 + (w * k) / cols + 0.06, y0, y1, 0.14, METALDEEP);
  for (let k = 1; k <= rowsOf; k++) flat(out, 'paint', S, u - w / 2, u + w / 2, y0 + ((y1 - y0) * k) / (rowsOf + 1) - 0.06, y0 + ((y1 - y0) * k) / (rowsOf + 1) + 0.06, 0.14, METALDEEP);
}
/** The curved wings beside the front: base, bands, a row of high windows between piers. */
function wing(out, detail, line, skip = 0) {
  const base = up(15.7);
  run(out, 'wall', line, -1.5, base, 0, GREY);
  run(out, 'wall', line, base, 25.4, 0, CREAM);
  if (detail < 1) return;
  moulding(out, 'wall', line, base, base + 0.9, 0.3, BAND);
  moulding(out, 'wall', line, 24.5, 25.3, 0.5, WHITE);
  if (detail < 2) return;
  moulding(out, 'wall', line, up(19.4), up(19.4) + 0.8, 0.22, BAND);
  for (let i = skip; i + 1 < line.length; i++) {
    const S = side(O, line[i], line[i + 1]), n = Math.max(1, Math.round(S.length / 7.2)), w = S.length / n;
    for (let k = 0; k < n; k++) {
      for (const d of [-1.6, 0, 1.6]) if (w > 5) pane(out, S, (k + 0.5) * w + d * 1.05, up(22.6), up(24.3), 1.15, detail);
      slab(out, 'wall', S, k * w - 0.45, k * w + 0.45, -1.5, 24.5, -0.05, 0.42, CREAM, { bottom: false });
    }
  }
}

/** A gabled entry tower with its canted bay of glass, its dark foot, the lantern behind and the gates beside it. */
function tower(out, detail, x) {
  const f = frame(x, -105.4, 0, [0, -1]);
  const plan = detail > 0 ? [[-6.3, 0], [-6.3, 1.6], [-3.4, 4.6], [3.4, 4.6], [6.3, 1.6], [6.3, 0]] : [[-6.3, 0], [-4.8, 4.2], [4.8, 4.2], [6.3, 0]], foot = up(15.5), glass0 = up(18.1), glass1 = up(24.1);
  for (let i = 0; i + 1 < plan.length; i++) {
    const S = side(f, plan[i], plan[i + 1]);
    flat(out, 'wall', S, 0, S.length, foot, 25.4, 0, CREAM);
    flat(out, 'paint', S, 0, S.length, -1.5, foot, 0.12, SLATE);
    if (detail < 1) continue;
    slab(out, 'wall', S, -0.1, S.length + 0.1, foot, foot + 0.6, -0.05, 0.35, BAND);
    slab(out, 'wall', S, -0.1, S.length + 0.1, up(17.6), up(17.6) + 0.55, -0.05, 0.3, BAND);
    if (i === 2) {
      pane(out, S, S.length / 2, glass0, glass1, 4.3, detail, 5, 5);
      if (detail > 1) { flat(out, 'glass', S, S.length / 2 - 2.1, S.length / 2 + 2.1, GROUND, up(14.6), 0.3, GLASSDEEP); }
      if (detail > 2) {
        for (let k = 0; k <= 4; k++) flat(out, 'paint', S, S.length / 2 - 2.1 + k * 1.05 - 0.07, S.length / 2 - 2.1 + k * 1.05 + 0.07, GROUND, up(14.6), 0.37, METALDEEP);
        for (const y of [GROUND + 2.6, GROUND + 4.6]) flat(out, 'paint', S, S.length / 2 - 2.1, S.length / 2 + 2.1, y, y + 0.16, 0.37, METALDEEP);
      }
    } else if (i === 1 || i === 3) {
      pane(out, S, S.length / 2, glass0, glass1, 2, detail, 2, 5);
      if (detail > 1) flat(out, 'glass', S, S.length / 2 - 1, S.length / 2 + 1, GROUND + 0.8, up(14.6), 0.3, GLASSDEEP);
    }
  }
  // The gabled roof: two slopes, the gable's face with its timbering, a flat underside.
  const h = 8.1, y0 = 25.5, y1 = 28.8, z0 = -8, z1 = 5.7;
  const roof = (a, b, c, d, color) => quad(out, 'roof', f, a, b, c, d, color);
  roof([-h, y0 + 0.3, z1], [0, y1 + 0.3, z1], [0, y1 + 0.3, z0], [-h, y0 + 0.3, z0], METAL);
  roof([0, y1 + 0.3, z1], [h, y0 + 0.3, z1], [h, y0 + 0.3, z0], [0, y1 + 0.3, z0], METAL);
  tri(out, 'wall', f.p(-h, y0 - 0.1, z1 - 0.7), f.p(h, y0 - 0.1, z1 - 0.7), f.p(0, y1, z1 - 0.7), CREAM);
  quad(out, 'wall', f, [-h, y0 - 0.1, z0], [h, y0 - 0.1, z0], [h, y0 - 0.1, z1], [-h, y0 - 0.1, z1], WHITE);
  if (detail > 0) for (const s of [-1, 1]) {
    const a = [s * h, y0 - 0.3, z1], b = [0, y1 - 0.4, z1], c = [0, y1 + 0.3, z1], d = [s * h, y0 + 0.3, z1];
    s < 0 ? quad(out, 'paint', f, a, b, c, d, WHITE) : quad(out, 'paint', f, b, a, d, c, WHITE);
    s < 0 ? quad(out, 'paint', f, [-h, y0 - 0.3, z0], [-h, y0 - 0.3, z1], [-h, y0 + 0.3, z1], [-h, y0 + 0.3, z0], WHITE) : quad(out, 'paint', f, [h, y0 - 0.3, z1], [h, y0 - 0.3, z0], [h, y0 + 0.3, z0], [h, y0 + 0.3, z1], WHITE);
  }
  if (detail > 2) {
    const g = z1 - 0.62;
    box(out, 'paint', f, [-h + 0.4, y0 - 0.1, g - 0.1], [h - 0.4, y0 + 0.25, g + 0.18], WHITE, { bottom: true });
    box(out, 'paint', f, [-0.18, y0, g - 0.1], [0.18, y1 - 0.2, g + 0.2], WHITE);
    for (const s of [-1, 1]) rod(out, 'paint', f.p(s * 3.4, y0 + 1.75, g + 0.05), f.p(0, y0 + 0.3, g + 0.05), 0.28, WHITE);
  }
  // The lantern box.
  if (detail > 0) {
    const s = x < 0 ? 0.6 : -2.4, o = [-4.6 + s, 26, -7.2], e = [4.6 + s, 29.9, 1.2];
    box(out, 'roof', f, o, e, METAL, { top: false });
    quad(out, 'concrete', f, [o[0], 29.75, e[2]], [e[0], 29.75, e[2]], [e[0], 29.75, o[2]], [o[0], 29.75, o[2]], STRIP);
  }
  // The gates: a lean-to roof over a grey grille on each side.
  if (detail > 1)
    for (const s of [-1, 1]) {
      const a = s < 0 ? -12.6 : 6.4, b = s < 0 ? -6.4 : 12.6, gate = GROUND + 5;
      quad(out, 'roof', f, [a, up(14.2), 4], [b, up(14.2), 4], [b, up(16.3), -0.2], [a, up(16.3), -0.2], METAL);
      quad(out, 'paint', f, [a, up(14.2) - 0.5, 4], [b, up(14.2) - 0.5, 4], [b, up(14.2), 4], [a, up(14.2), 4], WHITE);
      quad(out, 'paint', f, [a, up(14.2) - 0.5, -0.2], [b, up(14.2) - 0.5, -0.2], [b, up(14.2) - 0.5, 4], [a, up(14.2) - 0.5, 4], SHADE);
      quad(out, 'paint', f, [a + 0.2, gate, 3.5], [b - 0.2, gate, 3.5], [b - 0.2, up(14.2) - 0.5, 3.5], [a + 0.2, up(14.2) - 0.5, 3.5], SLATE);
      quad(out, 'paint', f, [a + 0.2, -1, 2.6], [b - 0.2, -1, 2.6], [b - 0.2, gate, 2.6], [a + 0.2, gate, 2.6], DARK);
      const o = s < 0 ? a + 0.2 : b - 0.2;
      s < 0 ? quad(out, 'paint', f, [o, -1, -0.2], [o, -1, 3.4], [o, up(14.2) - 0.5, 3.4], [o, up(15.9), -0.2], GREYDEEP) : quad(out, 'paint', f, [o, -1, 3.4], [o, -1, -0.2], [o, up(15.9), -0.2], [o, up(14.2) - 0.5, 3.4], GREYDEEP);
      for (let k = 0; k <= (detail > 2 ? 8 : 3); k++) { const u = a + 0.4 + ((b - a - 0.8) * k) / (detail > 2 ? 8 : 3); box(out, 'paint', f, [u - 0.14, -1, 3.1], [u + 0.14, gate, 3.4], GREYDEEP, { top: false }); }
    }
}

function front(out, detail) {
  const base = up(15.7), S = side(O, FRONT_MID[0], FRONT_MID[1]), L = S.length, c = 33.1, mid = (d) => c + d;
  wing(out, detail, FRONT_EAST);
  wing(out, detail, FRONT_WEST, 1);
  // The recesses between the towers and the middle block.
  for (const line of [[[53.6, -105.4], [32.5, -105.4], [32.5, -107.6]], [[-34.6, -107.6], [-34.6, -105.4], [-53.6, -105.4]]]) { run(out, 'wall', line, -1.5, base, 0, GREY); run(out, 'wall', line, base, 25.4, 0, CREAM); }
  run(out, 'wall', FRONT_MID, -1.5, base, 0, GREY);
  run(out, 'wall', FRONT_MID, base, 24.6, 0, CREAM);
  slab(out, 'wall', S, -0.6, L + 0.6, 24.6, 25.9, -2.6, 0.8, WHITE);
  if (detail > 0) slab(out, 'wall', S, -0.2, L + 0.2, base, base + 1, -0.05, 0.4, BAND);
  if (detail > 1) {
    slab(out, 'wall', S, -0.2, L + 0.2, up(17.5), up(17.5) + 0.5, -0.05, 0.3, BAND);
    slab(out, 'wall', S, 0, mid(-7.8), up(21.1), up(21.1) + 0.7, -0.05, 0.12, BAND);
    slab(out, 'wall', S, mid(7.8), L, up(21.1), up(21.1) + 0.7, -0.05, 0.12, BAND);
    for (const s of [-1, 1]) {
      for (const d of [8.3, 11, 14.7, 17.4, 21.1, 23.8, 28.9]) windowPair(out, S, mid(s * d), detail);
      for (const d of [6.9, 12.8, 19.3, 26, 32.2]) slab(out, 'wall', S, mid(s * d) - 0.75, mid(s * d) + 0.75, -1.5, base, -0.05, 0.35, GREYDEEP, { bottom: false });
      for (const d of [9.65, 16.05, 22.45]) slab(out, 'wall', S, mid(s * d) - 0.4, mid(s * d) + 0.4, up(17.9), 24.6, -0.05, 0.16, CREAM);
    }
  }
  // The raised middle: a low gable over an arched window between two tall ones.
  const g = (u, y, d) => S.q(mid(u), y, d);
  const face = [[-7.8, 24.6], [7.8, 24.6], [7.8, 27.9], [5.4, 27.9], [0, 29.6], [-5.4, 27.9], [-7.8, 27.9]];
  for (let k = 1; k + 1 < face.length; k++) tri(out, 'wall', g(...face[0], 0.9), g(...face[k], 0.9), g(...face[k + 1], 0.9), CREAM);
  const ridgeZ = 9;
  const gable = [[-7.8, 28.1], [-5.4, 28.1], [0, 29.9], [5.4, 28.1], [7.8, 28.1]];
  for (let k = 0; k + 1 < gable.length; k++) {
    const [a, b] = [gable[k], gable[k + 1]];
    quad(out, 'roof', O, g(...a, 1.3), g(...b, 1.3), g(b[0], b[1], -ridgeZ), g(a[0], a[1], -ridgeZ), METAL);
    if (detail < 1) continue;
    quad(out, 'paint', O, g(a[0], a[1] - 0.5, 1.3), g(b[0], b[1] - 0.5, 1.3), g(...b, 1.3), g(...a, 1.3), WHITE);
    quad(out, 'paint', O, g(a[0], a[1] - 0.5, 0.85), g(b[0], b[1] - 0.5, 0.85), g(b[0], b[1] - 0.5, 1.3), g(a[0], a[1] - 0.5, 1.3), WHITE);
  }
  for (const s of [-1, 1]) { const a = g(s * 7.8, 24.6, 0.9), b = g(s * 7.8, 24.6, -ridgeZ), hi = [g(s * 7.8, 28.1, -ridgeZ), g(s * 7.8, 28.1, 0.9)]; s > 0 ? quad(out, 'wall', O, a, b, hi[0], hi[1], CREAM) : quad(out, 'wall', O, b, a, hi[1], hi[0], CREAM); }
  if (detail > 0) {
    const y0 = up(19.1), y1 = up(23);
    slab(out, 'wall', S, mid(-7.4), mid(-5.2), base, 24.6, -0.05, 0.9, CREAM, { bottom: false });
    slab(out, 'wall', S, mid(5.2), mid(7.4), base, 24.6, -0.05, 0.9, CREAM, { bottom: false });
    for (const s of [-1, 1]) pane(out, S, mid(s * 3.9), y0, up(23.6), 1.7, detail, 2, 5);
    pane(out, S, mid(0), y0, y1, 4.6, detail, 5, 4);
    const n = pick(detail, 0, 4, 6, 10);
    for (let k = 0; k < n; k++) { const p = (j) => { const a = Math.PI * (1 - j / n); return S.q(mid(Math.cos(a) * 2.3), y1 + Math.sin(a) * 1.8, 0.08); }; tri(out, 'glass', S.q(mid(0), y1, 0.08), p(k + 1), p(k), GLASS); }
  }
  tower(out, detail, 46);
  tower(out, detail, -46.6);
}

/** The low buildings before the wings: the community hub with its eight-sided skylight, and the small one to the east. */
function low(out, detail) {
  const eave = up(14.6);
  const W = [[-60.4, -106.6], [-94.8, -105.8], [-95.2, -75.6], [-100.2, -70]], back = [[-60.4, -101.8], [-79.2, -88.8], [-90.6, -79.6], [-99.9, -69.4]];
  run(out, 'wall', W, -1.5, eave, 0, GREY);
  const hi = back.map((p) => at(p, eave + 2.4)), lo = W.map((p) => at(p, eave));
  for (const [a, b, c] of [[lo[1], lo[0], hi[0]], [lo[1], hi[0], hi[1]], [lo[1], hi[1], hi[2]], [lo[2], lo[1], hi[2]], [lo[3], lo[2], hi[2]], [lo[3], hi[2], hi[3]]]) tri(out, 'roof', a, c, b, METAL);
  quad4(out, 'wall', at(back[0], -1.5), at(W[0], -1.5), at(W[0], eave), at(back[0], eave + 2.4), GREY);
  const E = [[72.4, -101.6], [72.4, -107.2], [59.2, -107.2]], eb = [[71.6, -100], [66, -102.2], [59.6, -104.8]], ey = up(14.3);
  run(out, 'wall', E, -1.5, ey, 0, GREY);
  for (let i = 0; i < 2; i++) { const [a, b, c, d] = [at(E[i], ey), at(E[i + 1], ey), at(eb[i + 1], ey + 1.4), at(eb[i], ey + 1.4)]; tri(out, 'roof', a, b, d, METAL); tri(out, 'roof', b, c, d, METAL); }
  if (detail < 1) return;
  moulding(out, 'wall', W, eave - 0.5, eave + 0.25, 0.4, WHITE);
  moulding(out, 'wall', E, ey - 0.5, ey + 0.25, 0.35, WHITE);
  // The skylight.
  lathe(out, 'wall', [-79.6, -92.6], [[eave - 0.5, 6.6, 6.6], [eave + 4, 6.6, 6.6]], 8, METALDEEP, { capTop: false, rotation: Math.PI / 8 });
  lathe(out, 'concrete', [-79.6, -92.6], [[eave + 3.4, 6, 6], [eave + 3.6, 6, 6]], 8, STRIP, { rotation: Math.PI / 8 });
  if (detail < 2) return;
  const S = side(O, W[0], W[1]);
  for (const u of [8.4, 21.4, 33.4]) slab(out, 'wall', S, u - 0.9, u + 0.9, -1.5, eave - 0.5, -0.05, 0.4, GREYDEEP, { bottom: false });
  for (const [a, b] of [[10.2, 19.6], [23, 32]]) {
    flat(out, 'glass', S, a, b, GROUND, GROUND + 3.4, 0.12, GLASSDEEP);
    slab(out, 'paint', S, a - 0.3, b + 0.3, GROUND + 3.4, GROUND + 4.6, -0.05, 0.4, SLATE);
    if (detail > 2) for (let k = 0; k <= 6; k++) flat(out, 'paint', S, a + ((b - a) * k) / 6 - 0.08, a + ((b - a) * k) / 6 + 0.08, GROUND, GROUND + 3.4, 0.2, METALDEEP);
  }
  for (let k = 0; k < 6; k++) flat(out, 'glass', S, 1.4 + k * 1.05, 2 + k * 1.05, GROUND + 2.4, GROUND + 3.1, 0.12, GLASSDEEP);
  if (detail > 2) for (const [x, z] of [[-76.4, -94.6], [-76.4, -91.4], [-79.6, -95.6], [-79.6, -92.4], [-79.6, -89.2], [-82.8, -93.8], [-82.8, -90.6]]) box(out, 'paint', frame(x, z, 0), [-1.35, eave + 3.5, -1.35], [1.35, eave + 3.9, 1.35], GREYDEEP);
}

// ---------------------------------------------------------------------------------- the north-east corner

/** From east to west, the high curved wall on the street corner. */
const CORNER = [[100.4, -67.4], [94.7, -75.4], [84, -87], [73, -95.6]];

function corner(out, detail) {
  const wallTop = 15.4, pier = 20.4, deck = 9.6;
  run(out, 'wall', CORNER, -1.5, wallTop, 0, CREAM);
  for (let i = 0; i + 1 < CORNER.length; i++) { const S = side(O, CORNER[i], CORNER[i + 1]); quad(out, 'wall', O, S.q(0, wallTop, 0), S.q(S.length, wallTop, 0), S.q(S.length, wallTop, -0.6), S.q(0, wallTop, -0.6), WHITE); quad(out, 'wall', O, S.q(S.length, deck, -0.6), S.q(0, deck, -0.6), S.q(0, wallTop, -0.6), S.q(S.length, wallTop, -0.6), CREAM); }
  // The terrace behind it, level with the forecourt of the real ground.
  const inner = [[86.8, -47], [85.2, -54.6], [73.4, -62.2], [60.2, -70.2]], outer = [[104, -44.5], [98.6, -60.5], [84, -86.4], [66.4, -89.6]];
  strip(out, 'concrete', lift(inner, deck), lift(outer, deck), PAVE, true);
  // The clad tower at its end, open at the top.
  const T = [[106.4, -58.4], [100.4, -67.4], [92.8, -62.4], [98.8, -53.4]], top = 22.4;
  for (let i = 0; i < 4; i++) {
    const S = side(O, T[i], T[(i + 1) % 4]);
    flat(out, 'wall', S, 0, S.length, -1.5, top, 0, GREY);
    if (detail > 1) for (let k = 0; k < 6; k++) slab(out, 'paint', S, (S.length * (k + 0.2)) / 6, (S.length * (k + 0.72)) / 6, 7, top + 0.3, -0.05, 0.3, PANEL);
    if (detail < 1) continue;
    quad(out, 'paint', O, S.q(S.length, top - 3, -0.4), S.q(0, top - 3, -0.4), S.q(0, top, -0.4), S.q(S.length, top, -0.4), ORANGE);
    quad(out, 'wall', O, S.q(0, top, 0), S.q(S.length, top, 0), S.q(S.length, top, -0.4), S.q(0, top, -0.4), GREY);
  }
  quad4(out, 'concrete', ...[3, 2, 1, 0].map((i) => at(T[i], detail > 0 ? top - 3 : top)), detail > 0 ? SHADE : GREYDEEP);
  if (detail < 1) return;
  for (const y of [4.6, 9.6, 13.2]) if (detail > 1 || y > 9 && y < 10) moulding(out, 'wall', CORNER, y, y + 0.7, 0.25, BAND);
  for (let i = 0; i + 1 < CORNER.length; i++) {
    const S = side(O, CORNER[i], CORNER[i + 1]), n = pick(detail, 1, 1, Math.round(S.length / 5.2), Math.round(S.length / 5.2));
    for (let k = 0; k <= n; k++) if (k < n || i === CORNER.length - 2) { const u = (S.length * k) / n; slab(out, 'wall', S, u - 0.8, u + 0.8, -1.5, pier, -0.9, 0.6, CREAM, { bottom: false }); if (detail > 1) quad(out, 'wall', O, S.q(u + 0.8, wallTop, -0.9), S.q(u - 0.8, wallTop, -0.9), S.q(u - 0.8, pier, -0.9), S.q(u + 0.8, pier, -0.9), CREAM); }
    if (detail > 1) for (let k = 0; k < n; k++) {
      const a = (S.length * k) / n + 0.8, b = (S.length * (k + 1)) / n - 0.8;
      flat(out, 'glass', S, a, b, wallTop, 19, -0.2, GLASS);
      quad(out, 'glass', O, S.q(b, wallTop, -0.25), S.q(a, wallTop, -0.25), S.q(a, 19, -0.25), S.q(b, 19, -0.25), GLASS);
      slab(out, 'paint', S, a, b, 19, 19.4, -0.4, -0.05, WHITE);
      if (i > 0 && k % 2 === 0) flat(out, 'glass', S, a + 0.2, b - 0.2, 6.2, 8.8, 0.06, SHADE);
    }
  }
}

// ---------------------------------------------------------------------------------- the East Stand

function east(out, detail) {
  // The lower deck turns both corners: ribs from the south round to the north.
  const all = [[[60.5, 48.6], [67.6, 68.2]], [[64.2, 46], [75.6, 63]], [[66.2, 41.6], [83.2, 55.6]], [[67.1, 37], [88.4, 45.6]], [[67.3, 18], [89.6, 20]], [[67.3, 0], [89.6, 0]], [[67.2, -18], [89.6, -20]], [[66.9, -37], [88.4, -44]], [[64.6, -43.4], [85, -54.4]], [[58.6, -49.4], [73.4, -62.2]], [[52.6, -54.4], [60, -70.2]]];
  const E = detail > 0 ? all : [0, 2, 3, 7, 9, 10].map((i) => all[i]);
  const A = E.map((r) => r[0]), Bk = E.map((r) => r[1]), n = E.length;
  tier(out, detail, A, Bk, 1.3, 9, { turn: true, rows: 24 });
  if (detail > 0) strip(out, 'paint', lift(A, 0), lift(A, 1.9), DARK, true);
  for (const [i, flip] of [[0, false], [n - 1, true]]) { const q = [at(A[i], 0), at(Bk[i], 0), at(Bk[i], 10), at(A[i], 2.3)]; flip ? quad4(out, 'concrete', q[1], q[0], q[3], q[2], CONCRETE) : quad4(out, 'concrete', q[0], q[1], q[2], q[3], CONCRETE); }
  if (detail > 0) strip(out, 'concrete', lift(Bk, -0.5), lift(Bk, 9.9), SHADE);
  // The upper deck, a raking tray on its own.
  const zs = pick(detail, [38, -38.4], [38, -38.4], [38, 19, 0, -19.2, -38.4], [38, 19, 0, -19.2, -38.4]);
  const lo = zs.map((z) => [88.4, z]), hi = zs.map((z) => [105.6, z]), top = 18.6;
  tier(out, detail, lo.map((p) => [88.9, p[1]]), hi, 9.6, top, { turn: true, rows: 20 });
  strip(out, 'paint', lift(lo, 8.4), lift(lo, 10.4), DARK, true);
  strip(out, 'paint', lift(lo, 10.4), lift(lo.map((p) => [88.9, p[1]]), 10.4), DARK, true);
  strip(out, 'paint', lift(hi, 14), lift(hi, top + 1.6), GREYDEEP);
  strip(out, 'paint', lift(hi.map((p) => [105.2, p[1]]), top), lift(hi.map((p) => [105.2, p[1]]), top + 1.6), GREYDEEP, true);
  strip(out, 'paint', lift(hi.map((p) => [105.2, p[1]]), top + 1.6), lift(hi, top + 1.6), GREYDEEP, true);
  strip(out, 'concrete', lift(lo, 8.4), lift(hi, 14), SHADE);
  for (const s of [-1, 1]) { const z = s > 0 ? 38 : -38.4, q = [[88.4, 8.4, z], [105.6, 14, z], [105.6, top + 1.6, z], [88.4, 10.4, z]]; s > 0 ? quad4(out, 'paint', ...q, DARK) : quad4(out, 'paint', q[1], q[0], q[3], q[2], DARK); }
  if (detail > 0) for (const z of [30, 15, 0, -15, -30]) { const y = 9.6 + (top - 9.6) * 0.52; box(out, 'paint', frame(97.6, z, y), [-0.5, -0.8, -1.9], [0.5, 1.7, 1.9], RED); if (detail > 1) box(out, 'paint', frame(99.2, z, y), [-1.2, -0.8, -1.9], [1.4, 1.3, 1.9], CONCRETE, { topColor: DARK }); }
  if (detail > 1) for (const z of [34, 20.5, 7, -7, -20.5, -34]) box(out, 'concrete', frame(98, z, 0), [-0.6, 6.8, -0.5], [0.6, 11.3, 0.5], CONCRETE, { top: false });
  // The podium: a raised walk with a dark wall to Cricket Avenue.
  const far = detail > 0 ? () => true : (_, i) => [0, 2, 5, 6, 8].includes(i);
  const P = [[116.4, 62.2], [118.4, 57], [118.8, 49], [117, 43], [117.4, 34], [116.6, -2], [115.8, -39.4], [111.4, -48.6], [106.4, -58.4]].filter(far), deck = 7.2;
  run(out, 'concrete', P, -1.5, 5.4, -0.5, STRIP);
  run(out, 'concrete', P, 5.4, detail > 0 ? 8.3 : deck, 0, SHADE);
  const inn = [[97, 60], [92, 56], [90, 49], [89, 43], [89.4, 34], [89.4, -2], [88.4, -42], [92, -48], [98.8, -53.4]].filter(far);
  strip(out, 'concrete', lift(inn, deck), lift(P, deck), PAVE, true);
  for (let i = 0; detail > 0 && i + 1 < P.length; i++) {
    const S = side(O, P[i], P[i + 1]);
    quad(out, 'concrete', O, S.q(0, 8.3, 0), S.q(S.length, 8.3, 0), S.q(S.length, 8.3, -0.4), S.q(0, 8.3, -0.4), SHADE);
    quad(out, 'concrete', O, S.q(S.length, deck, -0.4), S.q(0, deck, -0.4), S.q(0, 8.3, -0.4), S.q(S.length, 8.3, -0.4), SHADE);
    quad(out, 'concrete', O, S.q(0, 5.4, -0.5), S.q(S.length, 5.4, -0.5), S.q(S.length, 5.4, 0), S.q(0, 5.4, 0), SHADE);
    if (detail > 1) { slab(out, 'paint', S, 0, S.length, 6.6, 6.95, -0.05, 0.25, METAL); const k = Math.max(1, Math.round(S.length / 6)); for (let j = 0; j < k; j++) slab(out, 'concrete', S, (S.length * (j + 0.5)) / k - 0.35, (S.length * (j + 0.5)) / k + 0.35, -1.5, 5.4, -0.55, -0.1, SHADE, { bottom: false, top: false }); }
  }
  if (detail > 0) floor(out, 'concrete', [[75.6, 63], [83.2, 55.6], [88.4, 45.6], [97, 54], [92, 62], [80, 69]], 8.1, PAVE);
  quad4(out, 'concrete', at([104, 60.2], -1.5), at(P[0], -1.5), at(P[0], deck), at([104, 60.2], deck), SHADE);
  // The white frame, and the big screen that hangs in it.
  const X = [[103.4, 58], [105.4, 48], [107.2, 36], [107.4, 24], [107.6, 12], [107.6, 0], [107.6, -12], [107.4, -24], [107, -36], [104.6, -46], [101, -52.6]], y0 = deck, y1 = 18.6;
  const F = detail > 1 ? X : X.filter((_, i) => i % 2 === 0);
  if (detail > 0) {
    const w = pick(detail, 0, 0.7, 0.45, 0.36), levels = pick(detail, [], [y1], [10.4, 14.5, y1], [10.4, 12.4, 14.5, 16.5, y1]);
    const inBox = (a, b) => a[1] < 25 && a[1] > -23 && b[1] < 25 && b[1] > -23;
    for (let i = 0; i + 1 < F.length; i++) {
      const [a, b] = [F[i], F[i + 1]], hidden = inBox(a, b), m = detail > 2 ? 3 : detail > 1 ? 2 : 1;
      for (const y of levels) if (!hidden || y < 11) rod(out, 'paint', at(a, y), at(b, y), w, WHITE);
      for (let k = 0; k < m; k++) { const p = mix(a, b, k / m), q = mix(a, b, (k + 1) / m); stick(out, 'paint', p[0], p[1], y0, hidden ? 11 : y1 + 0.2, w, WHITE); if (detail > 2) { const c = mix(p, q, 0.5); rod(out, 'paint', at(p, y0), at(c, 10.4), 0.26, METAL); rod(out, 'paint', at(c, 10.4), at(q, y0), 0.26, METAL); } }
    }
  }
  const s = frame(108.6, 1.4, 0);
  box(out, 'paint', s, [-1, 10.8, -21.6], [1.1, 24.6, 21.6], SLATE, { bottom: true });
  if (detail > 0) quad(out, 'glass', s, [-1.12, 15.4, -21], [-1.12, 15.4, 21], [-1.12, 24.1, 21], [-1.12, 24.1, -21], DARK);
  if (detail > 2) { for (let k = 1; k < 9; k++) box(out, 'paint', s, [1.1, 10.8, -21.6 + k * 4.8 - 0.08], [1.2, 24.6, -21.6 + k * 4.8 + 0.08], GREYDEEP); }
  // The red screen in the south-east corner, turned to the middle of the field.
  const r = frame(101.4, 49.6, 0, [-0.9, -0.44]);
  box(out, 'paint', r, [-5.6, 11.4, -2.4], [5.6, 22.2, 0], RED, { bottom: true });
  if (detail > 0) quad(out, 'glass', r, [-4.6, 13, 0.12], [4.6, 13, 0.12], [4.6, 21, 0.12], [-4.6, 21, 0.12], DARK);
  if (detail > 1) for (const x of [-3.4, 3.4]) box(out, 'paint', r, [x - 0.4, deck, -1.7], [x + 0.4, 11.4, -0.9], WHITE, { top: false });
}

// ---------------------------------------------------------------------------------- the West Stand

/** Letters of the ground's name in five by seven blocks of seats. */
const GLYPHS = { E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'], N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'], P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'], A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'], K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'] };
const NAME = [['E', 36], ['D', 28.4], ['E', 20.6], ['N', 12.8], ['P', -8.6], ['A', -16.6], ['R', -24.6], ['K', -32.6]];

function west(out, detail) {
  const zs = [43.8, -44], X = (x) => zs.map((z) => [x, z]);
  const y0 = 8, y1 = 14.2, x0 = -76, x1 = -96.6;
  // The lower bank and the dark level behind it.
  tier(out, detail, X(-71.4), X(-78.6), 1.2, 3.8, { rows: 8 });
  strip(out, 'paint', lift(X(-71.4), 0), lift(X(-71.4), 1.8), DARK);
  strip(out, 'glass', lift(X(-79.4), 3.6), lift(X(-79.4), 7), GLASSDEEP);
  // The upper deck.
  strip(out, 'paint', lift(X(-75.6), 6.6), lift(X(-75.6), 8.9), PANEL);
  strip(out, 'paint', lift(X(-75.6), 8.9), lift(X(x0), 8.9), PANEL);
  strip(out, 'concrete', lift(X(-80), 6.6), lift(X(-75.6), 6.6), SHADE);
  const rows = 24, pitch = 1.42;
  const spans = (i, k, n, r) => {
    const zAt = (u) => 43.8 - 87.8 * u, line = Math.floor(((rows - 3 - r) / 18) * 7), cells = [];
    const a = zAt(k / n), b = zAt((k + 1) / n);
    if (line >= 0 && line < 7) for (const [c, z] of NAME) for (let q = 0; q < 5; q++) { if (GLYPHS[c][line][q] !== '1') continue; const z0 = z + pitch * (2.5 - q), z1 = z0 - pitch; const s = Math.max(0, (a - z0) / (a - b)), e = Math.min(1, (a - z1) / (a - b)); if (e > s + 0.02) { const last = cells[cells.length - 1]; if (last && Math.abs(last[1] - s) < 0.03) last[1] = e; else cells.push([s, e]); } }
    const list = []; let u = 0;
    for (const [s, e] of cells) { if (s > u + 0.02) list.push([u, s, SEAT]); list.push([s, e, SEATBLACK]); u = e; }
    if (u < 0.98) list.push([u, 1, SEAT]);
    return list;
  };
  tier(out, detail, X(x0), X(x1), y0, y1, { rows, name: spans });
  if (detail === 2 || detail === 1) {
    // The name from farther off: strokes laid on the slope.
    const P = (z, v, h) => [x0 + (x1 - x0) * (0.12 + 0.75 * v), y0 + 0.4 + (y1 + 0.1 - y0) * (0.12 + 0.75 * v) + h, z];
    if (detail)
      for (const [c, z] of NAME)
        for (let r = 0; r < 7; r++) {
          let q = 0;
          while (q < 5) {
            if (GLYPHS[c][r][q] !== '1') { q++; continue; }
            let e = q; while (e + 1 < 5 && GLYPHS[c][r][e + 1] === '1') e++;
            let d = r; if (q === e) { if (r && GLYPHS[c][r - 1][q] === '1' && !(GLYPHS[c][r - 1][q + 1] === '1' || GLYPHS[c][r - 1][q - 1] === '1')) { q = e + 1; continue; } while (d + 1 < 7 && GLYPHS[c][d + 1][q] === '1' && GLYPHS[c][d + 1][q + 1] !== '1' && GLYPHS[c][d + 1][q - 1] !== '1') d++; }
            const a = z + pitch * (2.5 - q), b = z + pitch * (2.5 - e - 1), v1 = 1 - r / 7, v0 = 1 - (d + 1) / 7;
            quad4(out, 'paint', P(a, v0, 0.24), P(b, v0, 0.24), P(b, v1, 0.24), P(a, v1, 0.24), SEATBLACK);
            q = e + 1;
          }
        }
  }
  if (detail > 1) for (const z of [32.4, 24.6, 16.8, 4, -4.4, -12.6, -20.6, -28.6]) box(out, 'paint', frame(-87.4, z, y0 + 3.7), [-1.7, -0.6, -0.8], [0.5, 1.3, 0.8], WHITE, { topColor: SHADE });
  // Its back to the cricket ground, its ends, and the rail along the top.
  const back = X(-97.2);
  strip(out, 'concrete', lift(back, -1.5), lift(back, y1 + 1.4), GREYDEEP, true);
  strip(out, 'concrete', lift(X(x1), y1), lift(X(x1), y1 + 1.4), GREYDEEP);
  strip(out, 'concrete', lift(X(x1), y1 + 1.4), lift(back, y1 + 1.4), CONCRETE);
  for (const s of [0, 1]) {
    const z = zs[s], poly = [[[-71.4, -1, z], [-78.6, -1, z], [-78.6, 4.8, z], [-71.4, 2.1, z]], [[-79.4, -1.5, z], [-97.2, -1.5, z], [-97.2, y1 + 1.4, z], [-79.4, 9.8, z]], [[-75.6, 6.6, z], [-79.4, 6.6, z], [-79.4, 9.8, z], [-75.6, 8.9, z]]];
    for (const q of poly) s ? quad4(out, 'concrete', ...q, CONCRETE) : quad4(out, 'concrete', q[1], q[0], q[3], q[2], CONCRETE);
  }
  if (detail > 1) {
    slab(out, 'paint', side(O, [-97.2, -44], [-97.2, 43.8]), 0, 87.8, y1 + 1.4, y1 + 2.3, -0.25, -0.1, SHADE, { bottom: false });
    const S = side(O, [-97.2, -44], [-97.2, 43.8]);
    for (let k = 0; k < 11; k++) slab(out, 'concrete', S, 3.4 + k * 8 - 0.35, 3.4 + k * 8 + 0.35, -1.5, y1 + 0.8, -0.05, 0.45, SHADE, { bottom: false });
  }
}

// ---------------------------------------------------------------------------------- the field

function field(out, detail) {
  // Grass out to the seats; concrete in the gaps between the stands.
  const rim = [[69, 40], [66, 45], [61, 49.6], [55, 49.4], [34, 49.8], [-34, 49.8], [-51, 49.4], [-61, 47.2], [-67.5, 44.4], [-72.6, 40], [-72.6, -38], [-67.4, -40], [-61.8, -44.6], [-53, -48.6], [-41, -50.6], [-29, -51.2], [29, -51.5], [41, -52.2], [52, -55], [59, -50.4], [65.4, -44], [68.2, -37.2]];
  const n = rim.length;
  if (detail < 1) quad4(out, 'paint', [-73, 0, 50], [69, 0, 50], [69, 0, -52], [-73, 0, -52], GRASS);
  else for (let i = 0; i < n; i++) tri(out, 'paint', [0, 0, 0], at(rim[i], 0), at(rim[(i + 1) % n], 0), APRON);
  if (detail > 0) {
    const m = pick(detail, 0, 6, 12, 12), hx = 60, hz = 41;
    for (let k = 0; k < m; k++) { const a = -hx + (2 * hx * k) / m, b = a + (2 * hx) / m; quad4(out, 'paint', [a, 0.12, hz], [b, 0.12, hz], [b, 0.12, -hz], [a, 0.12, -hz], k % 2 ? GRASS : GRASSLIGHT); }
    for (const [a, b] of [[[-hx, hz], [hx, hz]], [[hx, hz], [hx, -hz]], [[hx, -hz], [-hx, -hz]], [[-hx, -hz], [-hx, hz]]]) { const S = side(O, a, b); flat(out, 'paint', S, 0, S.length, -0.05, 0.12, 0, GRASS); }
  }
  if (detail > 0) {
    const w = pick(detail, 0, 0.3, 0.24, 0.16), y = detail > 1 ? 0.2 : 0.3;
    const mark = (xa, za, xb, zb) => quad4(out, 'paint', [xa, y, zb], [xb, y, zb], [xb, y, za], [xa, y, za], LINE);
    // Rugby union: 100 m between the try lines, 70 m between the touchlines, in-goals of 8.5 m.
    const X = 50, Z = 35, D = 58.5;
    for (const s of [-1, 1]) {
      mark(-D - w, s * Z - w, D + w, s * Z + w);
      for (const x of [D, X, X - 22]) mark(s * x - w, -Z + w, s * x + w, Z - w);
      if (detail < 2) continue;
      // Broken lines: 10 m from halfway, 5 m and 15 m from touch, and the marks 5 m from the try line.
      for (const z of [-31.5, -25, -15, -8, 0, 8, 15, 25, 31.5]) { const h = Math.abs(z) > 30 ? 1 : 2.5; mark(s * 10 - w, z - h, s * 10 + w, z + h); }
      for (const z of [-30, -20, 20, 30]) for (const x of [5, 15, 23, 33, 41]) { const a = s * x; mark(a - 2.5, z - w, a + 2.5, z + w); }
      if (detail > 2) for (const z of [-30, -20, -2.8, 2.8, 20, 30]) mark(s * 45 - w, z - 0.5, s * 45 + w, z + 0.5);
    }
    mark(-w, -Z + w, w, Z - w);
  }
  // The posts on the try lines, 5.6 m apart with the bar at 3 m, in their pads.
  if (detail > 0) for (const x of [-50, 50]) {
    const r = pick(detail, 0, 0.16, 0.12, 0.1);
    for (const z of [-2.8, 2.8]) {
      const f = frame(x, z, 0.1);
      if (detail > 2) { lathe(out, 'paint', [x, z], [[0.1, r, r], [3, r, r], [15.6, 0.07, 0.07], [15.65, 0, 0]], 8, WHITE); box(out, 'paint', f, [-0.38, 0, -0.38], [0.38, 2.2, 0.38], WHITE, { bottom: false }); }
      else box(out, 'paint', f, [-r, 0, -r], [r, 15.5, r], WHITE, { bottom: false });
    }
    box(out, 'paint', frame(x, 0, 0), [-0.07, 2.95, -2.8 + r * 0.7], [0.07, 3.09, 2.8 - r * 0.7], WHITE, { bottom: true });
  }
  // Paving under the gaps at the corners.
  const pave = (...p) => floor(out, 'concrete', p, 0.02, PAVE);
  pave([53, 49], [53, 78], [74, 78], [70, 62], [62, 48.4]);
  pave([-97, 43.8], [-97, 53], [-66.4, 43.8], [-72.4, 40]);
  pave([-100, -44.4], [-72.4, -38], [-66, -40], [-82, -62]);
}

function build(out, detail) {
  field(out, detail);
  south(out, detail);
  north(out, detail);
  front(out, detail);
  low(out, detail);
  corner(out, detail);
  east(out, detail);
  west(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'wall', 'glass', 'paint', 'roof', 'film'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
