/**
 * Mihrimah Sultan Camii at the landing of Üsküdar, by Sinan, 1548: a high square block under the main dome, three
 * half domes with their small exedrae leaning on its back and sides, small domes over the two back corners, a porch of
 * five domes, and round it a second, lower porch under one wide lead roof that runs out over the fountain. Two minarets.
 *
 * Frame (footprint.json): origin on the axis at the front wall of the hall, +X along the front, +Z the porch and the sea
 * (north-west). Y = 0 is the paving of the court. The plan is Gurlitt's measured plan of 1906; heights and the size of
 * the hall come from cameras fitted together to four photographs, with the bays of the porches as their scale.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { TAU, abox, alem, arcSides, arcade, course, cut, domeRows, facade, fan, fbox, flat, lattice, ngon, outline, pick, quad4, rect, rgb, seams, sector, sectorSeams, shape, sidesOf, slope, surround, tri, turned, voussoirs, wall, wallFace } from './masonry.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  metal: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.36, metallic: 0.6 },
};

const STONE = rgb('b9b3a7'),
  PALE = rgb('cdc6b8'),
  SHADE = rgb('8f897d'),
  LEAD = rgb('868c91'),
  SKIN = rgb('6d747b'), // lead on the drums
  EDGE = rgb('575d63'),
  PLASTER = rgb('d9d4c6'),
  PANE = rgb('77746b'), // a pierced window from afar
  HOLE = rgb('2c2f30'),
  DARK = rgb('23272a'),
  MARBLE = rgb('d3cfc5'),
  RED = rgb('a5695a'),
  WOOD = rgb('6a3029'),
  GOLD = rgb('cfa03a'),
  GREEN = rgb('5f9c88'),
  RIB = rgb('4b8270'),
  PAVE = rgb('b3aea4');

const X = 13.9, // half the hall
  BACK = -22.8,
  C = -8, // the main dome, on the axis
  LOW = 9.5, // eave of the hall's walls
  BAY = 7.96, // eave of the two back corners
  BASE = -2.2,
  S = 0.618, // pitch of the lead roof of the porch
  EAVE = 5.1;

const both = (f) => { f(1); f(-1); };
const span = (s, a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];

/** Openings closed by a pierced plaster screen: cut, then the small dark holes laid on. */
function pierced(out, detail, F, [u0, u1], y0, top, list, { slot = 'stone', color = STONE, d = 0 } = {}) {
  const at = detail > 2 ? PLASTER : PANE;
  if (detail < 1) return flat(out, slot, F, u0, u1, y0, top, d, color);
  wall(out, detail, slot, F, [u0, u1], y0, top, list.map((o) => (o.grille ? { ...o, back: DARK, bars: [3, 5], barColor: SHADE, bar: 0.05, depth: 0.3 } : { ...o, back: at, depth: o.depth ?? 0.22 })), color, { d, cheek: PALE });
  if (detail < 3) return;
  for (const o of list) if (!o.grille) screen(out, F, o, d - (o.depth ?? 0.22) + 0.02);
}
/** Rows of holes inside an arched outline. */
function screen(out, F, o, d) {
  const w = o.w / Math.max(3, Math.round(o.w / 0.24)), n = Math.round(o.w / w), rows = Math.floor(o.h / (w * 0.9)), r = o.w / 2, rise = o.head ? o.w * 0.55 : 0;
  for (let j = 0; j < rows; j++) for (let i = 0; i < n - (j % 2); i++) {
    const u = -r + w * (i + 0.5 + (j % 2) / 2), y = w * 0.9 * (j + 0.55), over = y + w * 0.4 - (o.h - rise);
    if (over > 0 && Math.pow(over / rise, 2) + Math.pow((Math.abs(u) + w * 0.25) / r, 2) > 0.95) continue;
    quad4(out, 'glass', F.P(o.u + u, o.y + y - w * 0.36, d), F.P(o.u + u + w * 0.36, o.y + y, d), F.P(o.u + u, o.y + y + w * 0.36, d), F.P(o.u + u - w * 0.36, o.y + y, d), HOLE);
  }
}
/** A round window laid in a moulded ring. */
function rose(out, detail, F, u, y, r, d = 0) {
  const n = pick(detail, 0, 6, 8, 18), ring = (q) => Array.from({ length: n }, (_, i) => [u + q * Math.sin((i / n) * TAU), y + q * Math.cos((i / n) * TAU)]);
  if (!n) return;
  shape(out, 'glass', F, ring(r), d + 0.02, detail > 2 ? PLASTER : PANE);
  if (detail < 2) return;
  const [a, b] = [ring(r), ring(r + 0.16)];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad4(out, 'trim', F.P(...b[i], d + 0.02), F.P(...a[i], d + 0.09), F.P(...a[j], d + 0.09), F.P(...b[j], d + 0.02), PALE); quad4(out, 'trim', F.P(...a[i], d + 0.09), F.P(...a[i], d), F.P(...a[j], d), F.P(...a[j], d + 0.09), SHADE); }
  if (detail > 2) { const w = 0.25; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const p = w * (i + (Math.abs(j) % 2) / 2), q = w * 0.9 * j; if (Math.hypot(p, q) > r - 0.12) continue; quad4(out, 'glass', F.P(u + p, y + q - w * 0.37, d + 0.04), F.P(u + p + w * 0.37, y + q, d + 0.04), F.P(u + p, y + q + w * 0.37, d + 0.04), F.P(u + p - w * 0.37, y + q, d + 0.04), HOLE); } }
}
/** Stone mould and lead edge at the top of a wall, along an open or closed path. */
function eave(out, detail, path, y, k = 1, closed = false) {
  course(out, 'trim', path, pick(detail, [[0, y - 0.5 * k], [0.3 * k, y - 0.12]], [[0, y - 0.5 * k], [0.3 * k, y - 0.12]], [[0, y - 0.55 * k], [0.14 * k, y - 0.4 * k], [0.32 * k, y - 0.12]], [[0, y - 0.58 * k], [0.09 * k, y - 0.55 * k], [0.11 * k, y - 0.4 * k], [0.2 * k, y - 0.32 * k], [0.22 * k, y - 0.22 * k], [0.32 * k, y - 0.12]]), PALE, { closed });
  if (detail > 0) course(out, 'lead', path, [[0.3 * k, y - 0.12], [0.4 * k, y - 0.12], [0.4 * k, y]], EDGE, { closed });
}

/** One outer wall of the hall, `m` the place of its middle on F; `ends` how far the high part and the back corners go. */
function flank(out, detail, F, m, sides) {
  if (detail < 1) {
    fbox(out, 'stone', F, m - 1.75, m + 1.75, LOW - 0.1, 12.4, -1.7, 0.05, STONE);
    fbox(out, 'stone', F, m - 3.2, m + 3.2, LOW - 0.1, 11.1, -1.6, 0.02, STONE);
    for (const { s, far, corner } of sides) { flat(out, 'stone', F, ...span(s, 0, far).map((v) => v + m), BASE, LOW, 0, STONE); if (corner) flat(out, 'stone', F, ...span(s, far, corner).map((v) => v + m), BASE, BAY, 0, STONE); }
    return;
  }
  const o = 0.25, seg = (a, b, top, list, roof = true) => {
    pierced(out, detail, F, [m + a, m + b], BASE, top, list);
    if (!roof) return;
    if (detail > 1) { fbox(out, 'trim', F, m + a, m + b, top - 0.45, top - 0.1, 0, 0.24, PALE, { bottom: true }); fbox(out, 'lead', F, m + a - o * (Math.abs(a) < Math.abs(b) ? 0 : 1), m + b + o * (Math.abs(b) < Math.abs(a) ? 0 : 1), top - 0.1, top, -1.75, 0.36, LEAD, { bottom: true }); }
    else fbox(out, 'lead', F, m + a, m + b, top - 0.15, top, -1.75, 0.3, LEAD, { bottom: true });
  };
  const body = (a, b, y0, y1) => fbox(out, 'stone', F, m + a, m + b, y0, y1, -1.7, -0.01, STONE);
  // The middle: two tall windows, one over the other, under a gable that steps down on both sides.
  seg(-1.75, 1.75, 12.15, [{ u: m, y: 8.65, w: 1.02, h: 2.35, head: 'point' }, { u: m, y: 5.3, w: 1.06, h: 2.75, head: 'point' }]);
  body(-1.75, 1.75, LOW - 0.1, 12.05);
  const top = [F.P(m, 12.75, -0.75), F.P(m - 2.02, 12.15, 0.36), F.P(m + 2.02, 12.15, 0.36), F.P(m + 2.02, 12.15, -1.75), F.P(m - 2.02, 12.15, -1.75)];
  for (const [a, b] of [[1, 2], [2, 3], [3, 4], [4, 1]]) tri(out, 'lead', top[a], top[b], top[0], LEAD);
  if (detail > 1) { surround(out, F, { u: m, y: 8.5, w: 1.55, h: 2.95 }, 0, { slot: 'trim', w: 0.14, d: 0.07, color: PALE }); surround(out, F, { u: m, y: 5.1, w: 1.55, h: 3.1 }, 0, { slot: 'trim', w: 0.14, d: 0.07, color: PALE }); }
  for (const { s, far, corner } of sides) {
    seg(...span(s, 1.75, 3.2), 11.1, []);
    body(...span(s, 1.75, 3.2), LOW - 0.1, 11);
    // A bay with a barred window under a lunette and a round window over them.
    const bay = (u, top) => {
      const k = top - LOW;
      if (detail > 1) { surround(out, F, { u, y: 0.95, w: 1.5, h: 2.75 }, 0, { slot: 'trim', w: 0.24, d: 0.08, color: rgb('c2b1a7'), foot: true }); surround(out, F, { u, y: 0.75, w: 2.4, h: 4.65 }, 0, { slot: 'trim', w: 0.16, d: 0.1, color: PALE }); }
      rose(out, detail, F, u, 6.75 + k * 0.5, 0.6);
      return [{ u, y: 1, w: 1.45, h: 2.6, grille: true }, { u, y: 3.95, w: 1.65, h: 0.95, head: 'point' }];
    };
    seg(...span(s, 3.2, far), LOW, corner ? bay(m + s * 4.65, LOW) : bay(m + s * 3.95, LOW), false);
    if (corner) {
      pierced(out, detail, F, span(s, far, corner).map((v) => v + m), BASE, BAY, bay(m + s * (far + 3.55), BAY));
      fbox(out, 'stone', F, ...span(s, far - 1.1, far + 0.5).map((v) => v + m), BASE, LOW + 0.45, -1.4, 0.3, STONE);
      if (detail > 0) fbox(out, 'lead', F, ...span(s, far - 1.3, far + 0.7).map((v) => v + m), LOW + 0.45, LOW + 0.6, -1.5, 0.45, LEAD, { bottom: true });
    }
  }
}

function hall(out, detail) {
  // Side walls and the wall to Mecca.
  flank(out, detail, facade([X, 0], [0, -1]), 8, [{ s: 1, far: 7.4, corner: 14.8 }, { s: -1, far: 5.3 }]);
  flank(out, detail, facade([-X, 0], [0, 1]), -8, [{ s: -1, far: 7.4, corner: 14.8 }, { s: 1, far: 5.3 }]);
  flank(out, detail, facade([0, BACK], [-1, 0]), 0, [{ s: 1, far: 7.4, corner: X }, { s: -1, far: 7.4, corner: X }]);
  if (detail > 0) eave(out, detail, [[X, -2.7], [X, -15.2]], LOW, 0.9);
  if (detail > 0) eave(out, detail, [[-X, -15.2], [-X, -2.7]], LOW, 0.9);
  if (detail > 0) eave(out, detail, [[7.4, BACK], [-7.4, BACK]], LOW, 0.9);
  both((s) => { const p = [[s * X, -15.4], [s * X, BACK], [s * 7.4, BACK]]; if (detail > 0) eave(out, detail, s > 0 ? p : p.reverse(), BAY, 0.9); });
  // Lead over the lower parts, sloping up to the drums.
  const deck = (x0, x1, z0, z1, y) => quad4(out, 'lead', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], LEAD);
  deck(-X - 0.3, X + 0.3, -15.4, 0, LOW);
  deck(-7.4, 7.4, BACK - 0.3, -15.4, LOW);
  both((s) => {
    const G = s > 0 ? facade([7.4, 0], [0, -1]) : facade([-7.4, 0], [0, 1]), H = facade([0, -15.4], [-1, 0]);
    flat(out, 'stone', G, s > 0 ? 15.4 : BACK, s > 0 ? -BACK : -15.4, BAY - 0.4, LOW, 0, STONE);
    flat(out, 'stone', H, ...span(-s, 7.4, X), BAY - 0.4, LOW, 0, STONE);
    // Corner bay: a lead roof up to an eight-sided drum with a small dome.
    const c = [s * 10.35, -18.85], a = 2.65;
    slope(out, 'lead', cut(c, 3.85, 0.02, 4.2), BAY, octo(c, a), 8.75, LEAD);
    const drum = octo(c, a);
    sidesOf(drum).forEach((D) => flat(out, 'stone', D, 0, D.length, 8.4, 10.2, 0, STONE));
    if (detail > 1) sidesOf(drum).forEach((D) => { const o = { u: D.length / 2, y: 8.95, w: 0.62, h: 0.95, head: 'round' }; shape(out, 'glass', D, outline(o, 4), 0.03, detail > 2 ? PLASTER : PANE); if (detail > 2) { screen(out, D, o, 0.045); surround(out, D, o, 4, { w: 0.09, d: 0.07, color: PALE }); } });
    small(out, detail, c, drum, 10.2, 2.2, 1.5, 24);
  });
}
/** An octagon with its sides square to the walls, starting as cut() does. */
const octo = (c, a) => cut(c, a, a * (1 - Math.tan(Math.PI / 8)));

/** Eave, skirt and small dome over a drum path. */
function small(out, detail, c, path, y, r, h, ribs) {
  if (detail > 0) eave(out, detail, path, y + 0.02, 0.8, true);
  const rows = domeRows('round', y + 0.22, r, h, pick(detail, 2, 3, 4, 7)), n = pick(detail, 8, 8, 16, 32), k = path.length;
  const per = Math.max(1, Math.round(n / k)), pts = [];
  path.forEach((p, i) => { const q = path[(i + 1) % k]; for (let j = 0; j < per; j++) pts.push([p[0] + ((q[0] - p[0]) * j) / per, p[1] + ((q[1] - p[1]) * j) / per]); });
  const out1 = pts.map(([x, z]) => { const l = Math.hypot(x - c[0], z - c[1]); return [c[0] + ((x - c[0]) * (l + 0.3)) / l, c[1] + ((z - c[1]) * (l + 0.3)) / l]; });
  slope(out, 'lead', out1, y + 0.02, pts.map(([x, z]) => { const l = Math.hypot(x - c[0], z - c[1]); return [c[0] + ((x - c[0]) * r) / l, c[1] + ((z - c[1]) * r) / l]; }), y + 0.24, LEAD);
  turned(out, 'lead', c, rows, n, LEAD);
  if (detail > 2) seams(out, 'lead', c, rows, ribs, 0.035, 0.05, SKIN);
}

/** A half dome on its lead-clad drum with two exedrae; `turn` is the way it looks, from +Z towards +X. */
function halfDome(out, detail, c, turn) {
  const n = pick(detail, 4, 9, 14, 24), [a0, a1] = [turn - Math.PI / 2 - 0.2, turn + Math.PI / 2 + 0.2], r = 5.6;
  const at = (q, t) => [c[0] + q * Math.sin(turn + t), c[1] + q * Math.cos(turn + t)];
  // The drum.
  if (detail < 2) sector(out, 'lead', c, [[LOW - 0.1, 5.85], [13.3, 5.7]], a0, a1, n, SKIN);
  else {
    sector(out, 'lead', c, [[LOW - 0.1, 5.85], [13.05, 5.7]], a0, a1, n, SKIN);
    for (const t of [-1.25, -0.42, 0.42, 1.25]) {
      const [p, q] = [at(5.86, t), [Math.cos(turn + t), -Math.sin(turn + t)]], F = facade(p, q), o = { u: 0, y: 11.5, w: 0.86, h: 1.3, head: 'round' };
      shape(out, 'glass', F, outline(o, pick(detail, 0, 0, 3, 6)), 0.02, detail > 2 ? PLASTER : PANE);
      if (detail > 2) surround(out, F, o, 6, { slot: 'lead', w: 0.14, d: 0.12, color: SKIN, base: -0.3 });
      if (detail > 2) screen(out, F, o, 0.035);
    }
    if (detail > 2) sectorSeams(out, 'lead', c, [[LOW + 0.5, 5.84], [13.05, 5.7]], a0, a1, 26, 0.035, 0.05, EDGE);
  }
  if (detail > 0) sector(out, 'trim', c, detail > 1 ? [[13, 5.68], [13.15, 5.85], [13.36, 5.98]] : [[13.2, 5.7], [13.36, 5.98]], a0, a1, n, PALE);
  if (detail > 0) sector(out, 'lead', c, [[13.36, 5.95], [13.36, 6.2], [13.46, 6.2]], a0, a1, n, EDGE);
  // The shell: a curved skirt, then the quarter of a sphere.
  const shell = domeRows('round', 13.85, r, 3.15, pick(detail, 2, 4, 6, 11));
  const rows = [[13.46, 6.2], ...(detail > 1 ? [[13.55, 5.95], [13.68, 5.72]] : []), ...shell];
  const b0 = turn - Math.PI / 2 - 0.36, b1 = turn + Math.PI / 2 + 0.36;
  sector(out, 'lead', c, rows, b0, b1, n + (detail && 4), LEAD);
  if (detail > 2) sectorSeams(out, 'lead', c, rows, b0 + 0.36, b1 - 0.36, 24, 0.04, 0.06, SKIN);
  // Exedrae.
  for (const s of [-1, 1]) {
    const e = [c[0] + 4.2 * Math.sin(turn) + s * 4.4 * Math.cos(turn), c[1] + 4.2 * Math.cos(turn) - s * 4.4 * Math.sin(turn)], m = turn + s * 0.78, [p0, p1] = [m - 2, m + 2], k = pick(detail, 3, 6, 9, 18);
    sector(out, 'stone', e, [[LOW - 0.1, 2.25], [11.1, 2.25]], p0, p1, k, STONE);
    if (detail > 1) sector(out, 'lead', e, [[LOW, 3.1], [LOW + 0.45, 2.28]], p0, p1, k, LEAD);
    if (detail > 0) sector(out, 'trim', e, [[10.95, 2.25], [11.2, 2.45]], p0, p1, k, PALE);
    const low = [...(detail > 0 ? [[11.2, 2.42], [11.2, 2.6]] : []), [11.3, 2.6], ...(detail > 0 ? [[11.55, 1.85], [11.8, 1.1]] : []), [12, 0]];
    sector(out, 'lead', e, low, p0, p1, k, LEAD);
    if (detail > 2) sectorSeams(out, 'lead', e, low.slice(2), p0, p1, 16, 0.03, 0.045, SKIN);
    if (detail > 1) for (const t of [-1.05, 0, 1.05]) {
      const F = facade([e[0] + 2.27 * Math.sin(m + t), e[1] + 2.27 * Math.cos(m + t)], [Math.cos(m + t), -Math.sin(m + t)]), o = { u: 0, y: 10.05, w: 0.6, h: 0.85, head: 'round' };
      shape(out, 'glass', F, outline(o, 4), 0.02, detail > 2 ? PLASTER : PANE);
      if (detail > 2) { screen(out, F, o, 0.035); surround(out, F, o, 4, { w: 0.09, d: 0.07, color: PALE, base: -0.12 }); }
    }
  }
}

/** The square block, the drum with its flying buttresses and the main dome. */
function middle(out, detail) {
  const w = 7, z1 = 0, z0 = -15.9, top = 17.45;
  // Lower piers of the block, then the block with the front's blind arch.
  const low = rect(-7.8, -16.6, 7.8, 0);
  sidesOf(low).forEach((F, i) => { if (i === 0) pierced(out, detail, F, [0, F.length], LOW - 0.6, 13.35, [-3.25, 0, 3.25].map((u) => ({ u: 7.8 + u, y: u ? 11.4 : 10, w: 0.95, h: u ? 1.75 : 2.2, head: 'point' }))); else flat(out, 'stone', F, 0, F.length, LOW - 0.1, 13.35, 0, STONE); });
  slope(out, 'lead', rect(-8.1, -16.9, 8.1, 0.16), 13.35, rect(-w, z0, w, z1 - 0.12), 13.6, LEAD);
  if (detail > 0) course(out, 'trim', low, [[0, 13.1], [0.14, 13.2], [0.14, 13.36]], PALE);
  const sides = sidesOf(rect(-w, z0, w, z1 - 0.1));
  sides.forEach((F, i) => {
    if (i === 0) {
      pierced(out, detail, F, [0, F.length], 13.3, top, [{ u: w, y: 13.75, w: 0.98, h: 2, head: 'point' }]);
      for (const u of [-2.2, 2.2]) rose(out, detail, F, w + u, 14.25, 0.55);
      if (detail > 1) { // mouldings: a flat frame and the arch in it
        const n = pick(detail, 0, 0, 10, 18), P = (t, q) => [w - 5.5 * q * Math.cos(t), 13.3 + 3.45 * q * Math.sin(t)];
        for (let k = 0; k < n; k++) { const [a, b] = [(k / n) * Math.PI, ((k + 1) / n) * Math.PI]; quad4(out, 'trim', F.P(...P(a, 1), 0.02), F.P(...P(b, 1), 0.02), F.P(...P(b, 1.02), 0.08), F.P(...P(a, 1.02), 0.08), SHADE); quad4(out, 'trim', F.P(...P(a, 1.02), 0.08), F.P(...P(b, 1.02), 0.08), F.P(...P(b, 1.035), 0), F.P(...P(a, 1.035), 0), PALE); }
        for (const s of [-1, 1]) fbox(out, 'trim', F, w + s * 5.75 - 0.06, w + s * 5.75 + 0.06, 13.6, top - 0.75, 0, 0.07, PALE);
        fbox(out, 'trim', F, w - 5.8, w + 5.8, top - 0.85, top - 0.7, 0, 0.09, PALE, { bottom: true });
      }
    } else {
      // The great arch that frames a half dome: a dark lead roll on the wall.
      flat(out, 'stone', F, 0, F.length, 13.3, top, 0, STONE);
      const m = F.length / 2, n = pick(detail, 0, 6, 12, 20), P = (t, q) => [m - 5.6 * q * Math.cos(t), 13.55 + 3.6 * q * Math.sin(t)];
      for (let k = 0; k < n; k++) { const [a, b] = [(k / n) * Math.PI, ((k + 1) / n) * Math.PI]; quad4(out, 'lead', F.P(...P(a, 0.93), 0.3), F.P(...P(b, 0.93), 0.3), F.P(...P(b, 1.02), 0.3), F.P(...P(a, 1.02), 0.3), SKIN); if (detail > 0) quad4(out, 'lead', F.P(...P(a, 1.02), 0.3), F.P(...P(b, 1.02), 0.3), F.P(...P(b, 1.02), 0), F.P(...P(a, 1.02), 0), EDGE); }
    }
  });
  if (detail > 2) { const F = sides[3]; fbox(out, 'glass', F, 14.2, 14.7, 13.9, 15, -0.02, 0.03, DARK); }
  eave(out, detail, rect(-w, z0, w, z1 - 0.1), top, 0.9, true);
  slope(out, 'lead', rect(-w - 0.36, z0 - 0.36, w + 0.36, z1 + 0.26), top, rect(-5.2, C - 5.2, 5.2, C + 5.2), top + 0.3, LEAD);
  // Drum: sixteen sides, a window in every one, lead pilasters between.
  const c = [0, C], drum = ngon(c, 6.3, detail ? 16 : 10), y0 = top + 0.05, y1 = 19.6;
  sidesOf(drum).forEach((F) => {
    if (detail < 2) return flat(out, 'lead', F, 0, F.length, y0, y1, 0, SKIN);
    pierced(out, detail, F, [0, F.length], y0, y1, [{ u: F.length / 2, y: 17.85, w: 0.92, h: 1.3, head: 'round' }], { slot: 'lead', color: SKIN });
    fbox(out, 'lead', F, -0.42, 0.42, y0, y1, -0.3, 0.14, SKIN);
  });
  course(out, 'trim', drum, detail > 1 ? [[0, y1 - 0.4], [0.2, y1 - 0.34], [0.24, y1 - 0.2], [0.42, y1 - 0.1]] : [[0, y1 - 0.4], [0.42, y1 - 0.1]], PALE);
  if (detail > 0) course(out, 'lead', drum, [[0.35, y1 - 0.1], [0.58, y1 - 0.1], [0.58, y1 + 0.02]], EDGE);
  // Flying buttresses, two at each corner.
  for (let q = 0; q < 4; q++) for (const e of [-1, 1]) {
    const t = Math.PI / 4 + (q * Math.PI) / 2 + e * 0.2, F = facade(c, [Math.sin(t), Math.cos(t)]), G = facade(c, [-Math.sin(t), -Math.cos(t)]), a = 6.2, b = 8.35, h = 0.42, o0 = 7.55, ya = 19.35, yb = 18.75;
    if (detail < 1) continue;
    const m = pick(detail, 0, 1, 4, 7), under = Array.from({ length: m + 1 }, (_, i) => { const v = (i / Math.max(1, m)) * (Math.PI / 2); return [a + (o0 - a) * Math.sin(v), 18.75 - 1.1 * (1 - Math.cos(v))]; });
    const side = (H, k) => { const at = (u, y) => H.P(k * u, y, h); const face = (...p) => (k > 0 ? p : p.slice().reverse()); quad4(out, 'lead', ...face(at(o0, y0), at(b, y0), at(b, yb), at(o0, ya + ((yb - ya) * (o0 - a)) / (b - a))), SKIN); for (let i = 0; i < m; i++) { const [p, r] = [under[i], under[i + 1]], up = (u) => ya + ((yb - ya) * (u - a)) / (b - a); quad4(out, 'lead', ...face(at(p[0], Math.max(p[1], 0)), at(r[0], r[1]), at(r[0], up(r[0])), at(p[0], up(p[0]))), SKIN); } };
    side(F, 1); side(G, -1);
    const P = (u, y, d) => F.P(u, y, d);
    quad4(out, 'lead', P(b, y0, h), P(b, y0, -h), P(b, yb, -h), P(b, yb, h), SKIN);
    quad4(out, 'lead', P(a, ya, h + 0.06), P(b + 0.08, yb, h + 0.06), P(b + 0.08, yb, -h - 0.06), P(a, ya, -h - 0.06), LEAD);
    quad4(out, 'lead', P(o0, y0, -h), P(o0, y0, h), P(o0, 18.75 - 1.1, h), P(o0, 18.75 - 1.1, -h), EDGE);
    for (let i = 0; i < m; i++) { const [p, r] = [under[i], under[i + 1]]; quad4(out, 'lead', P(p[0], p[1], -h), P(r[0], r[1], -h), P(r[0], r[1], h), P(p[0], p[1], h), EDGE); }
  }
  // Dome.
  const n = pick(detail, 10, 16, 28, 48), rows = [[y1 + 0.02, 7], ...(detail > 1 ? [[y1 + 0.12, 6.5], [y1 + 0.28, 6.15]] : []), ...domeRows('round', y1 + 0.42, 6, 4.05, pick(detail, 3, 5, 7, 12))];
  turned(out, 'lead', c, rows, n, LEAD);
  if (detail > 2) seams(out, 'lead', c, rows, 48, 0.045, 0.07, SKIN);
  turned(out, 'metal', c, detail > 1 ? [[23.95, 0.62], [24.15, 0.68], [24.45, 0.62], [24.68, 0.36], [24.78, 0.12]] : [[23.95, 0.62], [24.75, 0]], pick(detail, 5, 6, 10, 16), GOLD);
  if (detail > 0) alem(out, detail, c, 24.7, 2, GOLD);
}

/** The porch of five domes and the wall behind it. */
function porch(out, detail) {
  const F = facade([0, 0], [1, 0]), Z = 5.4;
  // The hall's front wall: barred windows, small doors, the portal niche.
  const bars = [-10.2, -4.1, 4.1, 10.2].map((u) => ({ u, y: 1.6, w: 1.45, h: 2.5, grille: true }));
  wall(out, detail, 'stone', F, [-11.6, 11.6], BASE, 9.9, [...bars.map((o) => ({ ...o, back: DARK, bars: [4, 7], barColor: SHADE, bar: 0.05, depth: 0.35 })), { u: 0, y: 1, w: 2.5, h: 5.6, head: 'point', depth: 1, back: rgb('8a8579'), backSlot: 'marble', cheek: MARBLE }], STONE);
  if (detail > 1) {
    for (const o of bars) surround(out, F, o, 0, { w: 0.24, d: 0.08, color: PALE, foot: true });
    surround(out, F, { u: 0, y: 1, w: 3.2, h: 6.6 }, 0, { slot: 'marble', w: 0.3, d: 0.14, color: MARBLE });
    fbox(out, 'paint', F, -0.95, 0.95, 1, 3.7, -0.98, -0.85, rgb('22453a'));
    fbox(out, 'metal', F, -0.75, 0.75, 4, 4.75, -0.98, -0.9, GOLD);
  }
  // Floor of the porch, higher at both sides of the way in.
  both((s) => abox(out, 'marble', [Math.min(s * 2.6, s * 14.5), BASE, 0], [Math.max(s * 2.6, s * 14.5), 1, Z + 0.35], MARBLE, { bottom: false }));
  if (detail > 0) {
    const n = pick(detail, 0, 4, 6, 12), posts = [-14.1, -8.45, -2.85, 2.85, 8.45, 14.1];
    for (const x of posts) column(out, detail, [x, Z], Math.abs(x) < 3 ? 0.95 : 1, 4.6, 0.36, n);
    both((s) => column(out, detail, [s * 14.1, 2.5], 1, 4.6, 0.34, n));
    const A = facade([0, Z + 0.3], [1, 0]), opt = { color: STONE, inner: SHADE, t: 0.6, gap: 0.7, rise: 0.56, bands: [RED, PALE] };
    arcade(out, detail, 'stone', A, posts, 4.6, 9.9, opt);
    both((s) => arcade(out, detail, 'stone', s > 0 ? facade([14.4, 0], [0, -1]) : facade([-14.4, 0], [0, 1]), s > 0 ? [-Z, -2.5, 0] : [0, 2.5, Z], 4.6, 9.9, { ...opt, rise: 0.5 }));
    // Vaults behind the arches stay dark.
    quad4(out, 'paint', [-14, 8.6, 0.05], [14, 8.6, 0.05], [14, 8.6, Z - 0.35], [-14, 8.6, Z - 0.35], SHADE);
  } else flat(out, 'stone', facade([0, Z + 0.3], [1, 0]), -14.4, 14.4, 6, 9.9, 0, STONE);
  const path = [[-14.4, 0], [-14.4, Z + 0.3], [14.4, Z + 0.3], [14.4, 0]];
  eave(out, detail, path, 10.1, 0.8);
  quad4(out, 'lead', [-14.7, 10.1, Z + 0.6], [14.7, 10.1, Z + 0.6], [14.7, 10.1, 0], [-14.7, 10.1, 0], LEAD);
  for (const x of [-11.25, -5.62, 5.62, 11.25]) {
    const c = [x, 2.75], rows = [[10.1, 2.72], ...(detail > 1 ? [[10.2, 2.5]] : []), ...domeRows('round', 10.35, 2.35, 1.55, pick(detail, 2, 3, 4, 8))];
    turned(out, 'lead', c, detail ? rows : rows.slice(1), pick(detail, 5, 10, 14, 32), LEAD);
    if (detail > 2) seams(out, 'lead', c, rows, 24, 0.035, 0.05, SKIN);
    if (detail > 1) alem(out, detail, c, 11.85, 0.95, GOLD);
  }
  // The end of the porch's roof over the lower roof of the hall.
  both((s) => flat(out, 'stone', facade([0, 0], [-1, 0]), ...span(s, 7.8, 14.4), 9.4, 10.1, 0, STONE));
  // The raised square vault over the way in.
  const mid = rect(-2.95, 0.1, 2.95, 5.95);
  course(out, 'lead', mid, [[0, 9.9], [0, 10.95]], SKIN);
  if (detail > 0) course(out, 'trim', mid, [[0, 10.75], [0.22, 10.98]], PALE);
  const v = [[11.05, 3.25], [11.2, 2.9], [11.6, 2.45], [12.05, 1.95], [12.4, 1.25], [12.6, 0.02]], use = pick(detail, [0, 3, 5], [0, 2, 4, 5], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5]).map((i) => v[i]);
  if (detail > 0) course(out, 'lead', rect(-3.25, -0.2, 3.25, 6.25), [[-0.15, 10.96], [0, 10.96], [0, 11.05]], EDGE);
  for (let i = 0; i + 1 < use.length; i++) { const R = (a) => rect(-a, 3.03 - a, a, 3.03 + a); slope(out, 'lead', R(use[i][1]), use[i][0], R(use[i + 1][1]), use[i + 1][0], LEAD); }
}

/** A marble column on a square base with a carved capital. */
function column(out, detail, c, y0, y1, r, n = pick(detail, 0, 4, 6, 12)) {
  if (!n) return;
  if (detail < 2) return turned(out, 'marble', c, [[y0, r], [y1, r]], n, MARBLE);
  abox(out, 'marble', [c[0] - r * 1.35, y0, c[1] - r * 1.35], [c[0] + r * 1.35, y0 + 0.18, c[1] + r * 1.35], MARBLE, { bottom: false });
  turned(out, 'marble', c, [[y0 + 0.18, r * 1.25], [y0 + 0.36, r * 1.2], [y0 + 0.42, r], [y1 - 0.62, r * 0.87], [y1 - 0.6, r], [y1 - 0.52, r], [y1 - 0.5, r * 0.9]], n, MARBLE);
  turned(out, 'marble', c, [[y1 - 0.5, r * 0.9], [y1 - 0.12, r * 1.4]], detail > 2 ? 16 : 6, PALE);
  abox(out, 'marble', [c[0] - r * 1.3, y1 - 0.14, c[1] - r * 1.3], [c[0] + r * 1.3, y1, c[1] + r * 1.3], PALE);
}

/** The wide outer porch: arcades on slim columns under one lead roof, with an arm over the fountain. */
function gallery(out, detail) {
  const ex = 21.5, ez = 12.9, ix = 14.45, iz = 5.75, top = EAVE + S * (ez - iz), wing = -8.7, back = -2.8, H = (d) => EAVE + S * d;
  const V = (x, z) => [x, H(Math.min(ex - Math.abs(x), ez - z, x > 0 ? z - wing : z - back)), z];
  const K = 5.35, ky = 5.3, kz = 21.95, ridge = ky + S * K, join = ez - (ridge - EAVE) / S, meet = ez - (ky - EAVE) / S;
  const faces = [
    [[-ex, EAVE, ez], [-K, EAVE, ez], [-K, ky, meet], [-ix, top, iz]], // front, left of the arm
    [[-K, ky, meet], [0, ridge, join], [0, top, iz], [-ix, top, iz]],
    [[K, EAVE, ez], [ex, EAVE, ez], [ix, top, iz], [K, ky, meet]],
    [[0, ridge, join], [K, ky, meet], [ix, top, iz], [0, top, iz]],
    [[ex, EAVE, ez], [ex, EAVE, wing], V(ix, wing + ex - ix), [ix, top, iz]],
    [[-ex, EAVE, back], [-ex, EAVE, ez], [-ix, top, iz], V(-ix, back + ex - ix)],
    [[ex, EAVE, wing], [X, EAVE, wing], [X, H(ex - ix), wing + ex - ix], V(ix, wing + ex - ix)],
    [[-X, EAVE, back], [-ex, EAVE, back], V(-ix, back + ex - ix), [-X, H(ex - ix), back + ex - ix]],
    [[-K, ky, kz], [K, ky, kz], [0, ridge, kz - K]],
    [[K, ky, kz], [K, ky, meet], [0, ridge, join], [0, ridge, kz - K]],
    [[-K, ky, meet], [-K, ky, kz], [0, ridge, kz - K], [0, ridge, join]],
  ];
  for (const f of faces) fan(out, 'lead', f, LEAD);
  // Board edge and the painted ceiling under it.
  const edge = [[-X, back], [-ex, back], [-ex, ez], [-K, ez]], right = [[K, ez], [ex, ez], [ex, wing], [X, wing]], arm = [[-K, meet], [-K, kz], [K, kz], [K, meet]];
  for (const [p, y] of [[edge, EAVE], [right, EAVE], [arm, ky]]) course(out, 'lead', p, [[0, y - 0.24], [0, y]], EDGE, { closed: false });
  if (detail < 2) { for (const [a, b, c, e, y] of [[-ex, ex, meet, ez, 0], [-K, K, ez, kz, 0.2], [-ex, -ix, back, ez, 0], [ix, ex, wing, ez, 0], [-ix, ix, iz, ez, 0]]) quad4(out, 'paint', [a, EAVE - 0.24 + y, c], [b, EAVE - 0.24 + y, c], [b, EAVE - 0.24 + y, e], [a, EAVE - 0.24 + y, e], WOOD); }
  else for (const f of faces) fan(out, 'paint', f.slice().reverse().map(([x, y, z]) => [x, y - 0.24, z]), WOOD);
  if (detail > 2) seamsOf(out, faces);
  // Floors.
  abox(out, 'marble', [-20.4, BASE, -0.4], [20.4, 0.5, 11.6], PAVE, { bottom: false });
  abox(out, 'marble', [X - 0.2, BASE, -7.5], [20.4, 0.5, -0.4], PAVE, { bottom: false });
  if (detail > 1) both((s) => abox(out, 'marble', [Math.min(s * 2.4, s * 5.6), BASE, 11.6], [Math.max(s * 2.4, s * 5.6), 0.25, 12], MARBLE, { bottom: false }));
  abox(out, 'marble', [-5.1, BASE, 11.6], [5.1, 0.06, 22], PAVE, { bottom: false });
  if (detail < 1) { for (const x of [-19.7, 19.7]) abox(out, 'marble', [x - 0.3, 0.4, 10.65], [x + 0.3, EAVE - 0.2, 11.25], MARBLE, { bottom: false }); both((s) => abox(out, 'marble', [s * 3.35 - 0.25, 0, 19.9], [s * 3.35 + 0.25, ky, 20.4], MARBLE, { bottom: false })); flat(out, 'stone', facade([0, 0.02], [1, 0]), -14, 14, 0.4, 6, 0, SHADE); return; }
  // Piers.
  const pier = (x0, x1, z0, z1, y1 = 5.5) => { abox(out, 'stone', [x0, 0.4, z0], [x1, y1, z1], STONE, { bottom: false }); if (detail > 1) abox(out, 'trim', [x0 - 0.07, 3.85, z0 - 0.07], [x1 + 0.07, 4.05, z1 + 0.07], PALE); };
  both((s) => {
    const q = (a, b) => span(s, a, b);
    pier(...q(17.7, 20.1), 10.6, 11.35, 5.95); pier(...q(19.4, 20.1), 8.7, 11.35, 5.9);
    pier(...q(2.95, 3.95), 10.5, 11.5, 6);
    pier(...q(19.2, 20.1), -0.75, 0.2, 5.9);
    for (const x of [7.1, 10.7, 14.27]) column(out, detail, [s * x, 10.95], 0.5, 4.02, 0.24);
    for (const z of [5.26, 2.5]) column(out, detail, [s * 19.75, z], 0.5, 4.02, 0.24);
    for (const z of [15.6, 20.2]) column(out, detail, [s * 3.35, z], 0.06, 4.05, 0.25);
  });
  column(out, detail, [0, 20.2], 0.06, 4.05, 0.25);
  column(out, detail, [19.75, -3.8], 0.5, 4.02, 0.24); column(out, detail, [19.75, -6.8], 0.5, 4.02, 0.24); column(out, detail, [16.9, -6.8], 0.5, 4.02, 0.24);
  // Arcades on them, in red and white.
  const opt = { color: PALE, inner: PALE, t: 0.5, gap: 0.42, rise: 0.5, bands: [RED, PALE] }, front = facade([0, 11.2], [1, 0]), y = 4.02, hi = H(ez - 11.2) - 0.3;
  arcade(out, detail, 'stone', front, [-17.6, -14.27, -10.7, -7.1, -3.8], y, hi, opt);
  arcade(out, detail, 'stone', front, [3.8, 7.1, 10.7, 14.27, 17.6], y, hi, opt);
  const R = facade([20, 0], [0, -1]), Lf = facade([-20, 0], [0, 1]);
  arcade(out, detail, 'stone', R, [-8.9, -5.26, -2.5, 0], y, hi - 0.15, opt);
  arcade(out, detail, 'stone', R, [0.5, 3.8, 6.8], y, hi - 0.15, opt);
  arcade(out, detail, 'stone', Lf, [0, 2.5, 5.26, 8.9], y, hi - 0.15, opt);
  arcade(out, detail, 'stone', facade([0, -7.05], [-1, 0]), [-19.75, -16.9, -X], y, hi - 0.15, opt);
  flat(out, 'stone', facade([0, -0.4], [-1, 0]), X, 20, 0.4, 5.95, 0, STONE);
  flat(out, 'stone', facade([0, -0.38], [1, 0]), -20, -X, 0.4, 5.95, 0, SHADE);
  // The arm.
  const hk = ky + S * (kz - 20.45) - 0.3;
  arcade(out, detail, 'stone', facade([0, 20.45], [1, 0]), [-3.35, 0, 3.35], 4.05, hk, opt);
  arcade(out, detail, 'stone', facade([3.6, 0], [0, -1]), [-20.2, -15.6, -11.4], 4.05, hk + 0.1, opt);
  arcade(out, detail, 'stone', facade([-3.6, 0], [0, 1]), [11.4, 15.6, 20.2], 4.05, hk + 0.1, opt);
}
/** Standing seams down each roof face, 1.15 m apart. */
function seamsOf(out, faces) {
  for (const f of faces) {
    const [a, b] = f, L = Math.hypot(b[0] - a[0], b[2] - a[2]), e = [(b[0] - a[0]) / L, (b[2] - a[2]) / L], up = [e[1], -e[0]];
    if (Math.abs(a[1] - b[1]) > 1e-3) continue;
    const uv = f.map(([x, , z]) => [(x - a[0]) * e[0] + (z - a[2]) * e[1], (x - a[0]) * up[0] + (z - a[2]) * up[1]]);
    const lo = Math.min(...uv.map((p) => p[0])), hi = Math.max(...uv.map((p) => p[0]));
    for (let u = lo + 0.6; u < hi - 0.3; u += 1.15) {
      const v = []; uv.forEach((p, i) => { const q = uv[(i + 1) % uv.length]; if (p[0] <= u !== q[0] <= u) v.push(p[1] + ((q[1] - p[1]) * (u - p[0])) / (q[0] - p[0])); });
      if (v.length < 2) continue;
      const [v0, v1] = [Math.min(...v), Math.max(...v)]; if (v1 - v0 < 0.4) continue;
      const P = (uu, vv) => [a[0] + e[0] * uu + up[0] * vv, a[1] + S * vv + 0.05, a[2] + e[1] * uu + up[1] * vv];
      quad4(out, 'lead', P(u - 0.035, v0), P(u + 0.035, v0), P(u + 0.035, v1), P(u - 0.035, v1), SKIN);
    }
  }
}

function minaret(out, detail, x) {
  const z = -1.4, c = [x, z], n = pick(detail, 5, 8, 10, 16);
  abox(out, 'stone', [x - 1.45, BASE, z - 1.45], [x + 1.45, 8.85, z + 1.45], STONE, { bottom: false });
  if (detail > 1) course(out, 'trim', rect(x - 1.45, z - 1.45, x + 1.45, z + 1.45), [[0, 8.5], [0.1, 8.55], [0.1, 8.8], [0, 8.86]], PALE);
  // Eight-sided foot drawn in to the round shaft.
  if (detail < 1) {
    turned(out, 'stone', c, [[8.85, 1.8], [12.1, 1.18], [23.2, 1.12], [25.2, 1.66], [26.3, 1.66], [26.3, 0.95], [30.25, 0.93]], 6, STONE);
    return turned(out, 'lead', c, [[30.22, 1.05], [38.25, 0]], 6, LEAD);
  }
  const foot = cut(c, 1.42, 0.06), ring = octo(c, 1.36);
  slope(out, 'stone', foot, 8.85, ring, 9.7, STONE);
  slope(out, 'stone', ring, 9.7, octo(c, 1.14), 12.1, STONE);
  const put = (slot, rows, color, m = n) => turned(out, slot, c, rows, m, color, { rotation: Math.PI / 8 });
  if (detail > 1) put('trim', [[12.05, 1.16], [12.12, 1.3], [12.3, 1.3], [12.38, 1.13]], PALE);
  put('stone', [[12.05, 1.15], [23.2, 1.09]], STONE);
  if (detail > 1) put('trim', [[22, 1.1], [22.05, 1.2], [22.2, 1.2], [22.25, 1.09]], PALE);
  // Balcony on tiers of stalactites.
  put('stone', detail > 1 ? [[23.2, 1.09], [23.45, 1.22], [23.75, 1.22], [23.8, 1.36], [24.15, 1.36], [24.2, 1.48], [24.55, 1.48], [24.6, 1.58], [25.1, 1.6], [25.15, 1.68], [25.3, 1.68]] : [[23.2, 1.09], [25.2, 1.66]], STONE);
  put('trim', [[25.3, 1.62], [26.2, 1.62], [26.25, 1.68], [26.35, 1.68], [26.35, 1.5], [25.35, 1.5], [25.35, 0.9]].slice(0, detail > 1 ? 7 : 2), PALE);
  if (detail < 2) put('trim', [[26.2, 1.62], [26.2, 0.9]], PALE);
  if (detail > 2) {
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + Math.PI / 8, F = facade([x + 1.6 * Math.cos(a), z + 1.6 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]); fbox(out, 'trim', F, -0.06, 0.06, 25.3, 26.4, -0.02, 0.07, PALE); const m = a + Math.PI / 16, G = facade([x + 1.62 * Math.cos(Math.PI / 16) * Math.cos(m), z + 1.62 * Math.cos(Math.PI / 16) * Math.sin(m)], [Math.sin(m), -Math.cos(m)]); lattice(out, 'glass', G, -0.22, 0.22, 25.4, 26.1, 0.012, 3, 4, SHADE); }
    for (let k = 0; k < 3; k++) for (let i = 0; i < 16; i++) { const a = ((i + (k % 2) / 2) / 16) * TAU, r = [1.22, 1.36, 1.48][k], F = facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]); fbox(out, 'stone', F, -0.08, 0.08, 23.5 + k * 0.4, 23.8 + k * 0.4, -0.05, 0.12, SHADE, { bottom: true }); }
  }
  put('stone', [[25.35, 0.91], [30.25, 0.88]], STONE);
  if (detail > 1) fbox(out, 'glass', facade([x, z + 0.9], [1, 0]), -0.28, 0.28, 25.4, 27, -0.1, 0.03, DARK);
  if (detail > 1) put('trim', [[30.05, 0.88], [30.25, 1]], PALE);
  put('lead', [[30.22, 0.86], [30.22, 1.02], [30.35, 1], [36.75, 0.1]], LEAD, pick(detail, 5, 8, 10, 16));
  if (detail > 2) for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * TAU, F = facade(c, [Math.sin(a), -Math.cos(a)]); quad4(out, 'lead', F.P(-0.03, 30.36, 1.03), F.P(0.03, 30.36, 1.03), F.P(0.008, 36.7, 0.13), F.P(-0.008, 36.7, 0.13), SKIN); }
  alem(out, detail, c, 36.7, 1.55, GOLD);
}

/** The fountain for ablutions: a marble drum with taps, a ribbed green dome. */
function fountain(out, detail) {
  const c = [0, 16.1], n = pick(detail, 5, 8, 16, 16), dome = [[1.75, 1.98], [2.25, 2.02], [2.8, 1.75], [3.3, 1.2], [3.6, 0.7], [3.95, 0.25], [4.15, 0.08]];
  turned(out, 'marble', c, [[-0.3, 1.9], [1.75, 1.9]], n, MARBLE, { rotation: Math.PI / n });
  turned(out, 'paint', c, detail < 2 ? dome.filter((_, i) => i % 2 === 0) : dome, detail < 2 ? n : pick(detail, 0, 0, 16, 32), GREEN);
  if (detail < 2) return;
  course(out, 'marble', ngon(c, 1.87, 16), [[0, 1.62], [0.12, 1.66], [0.12, 1.78], [0, 1.8]], MARBLE);
  alem(out, detail, c, 4.05, 0.75, GOLD);
  course(out, 'marble', ngon(c, 2.5, 16), [[0, -0.3], [0, 0.18], [-0.62, 0.18]], MARBLE);
  if (detail < 3) return;
  seams(out, 'paint', c, dome, 16, 0.05, 0.06, RIB);
  sidesOf(ngon(c, 1.875, 16)).forEach((F, i) => { lattice(out, 'glass', F, 0.12, F.length - 0.12, 1.05, 1.55, 0.03, 4, 3, SHADE); if (i % 2 === 0) { abox(out, 'marble', [c[0] + 2.95 * Math.sin((i / 16) * TAU) - 0.18, -0.2, c[1] + 2.95 * Math.cos((i / 16) * TAU) - 0.18], [c[0] + 2.95 * Math.sin((i / 16) * TAU) + 0.18, 0.42, c[1] + 2.95 * Math.cos((i / 16) * TAU) + 0.18], MARBLE, { bottom: false }); } });
}

/** The front wall of the terrace with its street fountain and blind arches. */
function terrace(out, detail) {
  const F = facade([0, 25], [1, 0]), foot = -4.2, top = 0.95;
  const arches = [-10.3, 2, 5.5, 13].map((u) => ({ u, y: -3.4, w: 2.1, h: 3.3, head: 'point', depth: 0.3, back: SHADE, backSlot: 'stone' }));
  if (detail < 1) return abox(out, 'stone', [-24.4, foot, 24.4], [24.4, top, 25], STONE, { bottom: false });
  wall(out, detail, 'stone', F, [-24.4, 24.4], foot, top, detail > 1 ? arches : [], STONE);
  abox(out, 'stone', [-24.4, foot, 24.4], [24.4, top, detail > 1 ? 24.62 : 24.9], STONE, { bottom: false });
  fbox(out, 'trim', F, -24.5, 24.5, top - 0.02, top + 0.16, -0.68, 0.08, PALE, { bottom: true });
  fbox(out, 'marble', F, -6.1, -2.2, foot, 1.35, 0.02, 0.35, MARBLE);
  for (const x of [-24.4, 23.8]) abox(out, 'stone', [x, foot, 6], [x + 0.6, top, 24.5], STONE, { bottom: false });
  if (detail < 2) return;
  const G = facade([-4.15, 25.35], [1, 0]);
  shape(out, 'marble', G, outline({ u: 0, y: -3.2, w: 2.1, h: 2.9, head: 'point' }, 6), 0.02, SHADE);
  surround(out, G, { u: 0, y: -3.2, w: 2.1, h: 2.9, head: 'point' }, 6, { slot: 'marble', w: 0.2, d: 0.08, color: MARBLE });
  flat(out, 'metal', G, -1.3, 1.3, 0.15, 0.85, 0.02, GOLD);
}

function build(out, detail) {
  hall(out, detail);
  middle(out, detail);
  halfDome(out, detail, [5.2, C], Math.PI / 2);
  halfDome(out, detail, [-5.2, C], -Math.PI / 2);
  halfDome(out, detail, [0, -14.1], Math.PI);
  porch(out, detail);
  gallery(out, detail);
  both((s) => minaret(out, detail, s * 12.9));
  fountain(out, detail);
  terrace(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['marble', 'stone', 'trim', 'glass', 'lead', 'paint', 'metal'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
