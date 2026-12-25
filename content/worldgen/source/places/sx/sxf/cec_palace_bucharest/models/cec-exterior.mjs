/**
 * CEC Palace. Plan and ground samples from the mapped outline and building parts, elevations solved from three open
 * photographs: a two-storey stone block with a round-headed portal arch that rises above the cornice, four square corner
 * pavilions with pediments and ribbed lead domes, two round halls, and the tall chamfered glass dome with its lantern.
 */
import { ShapeUtils, Vector2 } from 'three';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { abox, fbox, lathe, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outer, walls } from './retained-plan.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  footing: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  ornament: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.69, metallic: 0.18 },
  ribs: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.36, metallic: 0.29 },
};
const stone = rgb('c4ac88'), pale = rgb('d2bd9b'), shade = rgb('a8916e'), base = rgb('b09a7a'), carve = rgb('93805f'), relief = rgb('a08a68');
const lead = rgb('8d959a'), leadDark = rgb('767f85'), rib = rgb('a6adb0'), wing = rgb('a9b6c0'), pavLead = rgb('9c9c96'), pavRib = rgb('b9bbb8');
const pane = rgb('3d4a52'), domeGlass = rgb('4a6070'), frame = rgb('5a4a3c'), door = rgb('3b322a'), dial = rgb('dfe3e0'), iron = rgb('3c4347');

// Heights in metres above the anchor ground.
const Y = { floor: 1.9, string: 6.5, order: 7.35, frieze: 12.95, cornice: 13.6, deck: 14.5, rail: 15.35 };
const AX = 0.3;
const p = (u, y, z) => [AX + u, y, z];

const normalOf = (F) => { const a = F.P(0, 0, 0), b = F.P(0, 0, 1); return [b[0] - a[0], b[2] - a[2]]; };
/** Outline moved outward by d with mitred corners. */
const ringAt = (d) => outer.map((c, i) => {
  const a = outer.at(i - 1), b = outer[(i + 1) % outer.length];
  const n1 = normalOf(wallFace(a, c)), n2 = normalOf(wallFace(c, b));
  const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
  return [c[0] + (n1[0] + n2[0]) * k, c[1] + (n1[1] + n2[1]) * k];
});
const portalEdge = (i) => i >= 6 && i <= 12;

/** A projecting course around the whole block, open where the portal stands. */
function course(out, slot, y0, y1, d, color, under = true, top = true) {
  const R = ringAt(d);
  outer.forEach((a, i) => {
    if (portalEdge(i)) return;
    const b = outer[(i + 1) % outer.length], A = R[i], B = R[(i + 1) % R.length];
    quad4(out, slot, [A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], color);
    if (top) quad4(out, slot, [A[0], y1, A[1]], [B[0], y1, B[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
    if (under) quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [B[0], y0, B[1]], [A[0], y0, A[1]], color);
  });
}
const pane4 = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

function window(out, F, u, w, y0, y1, L, upper) {
  pane4(out, 'glass', F, u - w / 2, u + w / 2, y0, y1, 0.05, pane);
  if (L === 0) return;
  const j = 0.2;
  if (L > 1) {
    for (const s of [-1, 1]) fbox(out, 'ornament', F, u + (s * (w + j)) / 2 - j / 2, u + (s * (w + j)) / 2 + j / 2, y0, y1, 0, 0.14, pale);
    fbox(out, 'ornament', F, u - w / 2 - j, u + w / 2 + j, y1, y1 + 0.24, 0, 0.16, pale);
    fbox(out, 'ornament', F, u - w / 2 - 0.3, u + w / 2 + 0.3, y0 - 0.2, y0, 0, 0.24, pale, { bottom: true });
    pane4(out, 'ribs', F, u - 0.05, u + 0.05, y0, y1, 0.09, frame);
    pane4(out, 'ribs', F, u - w / 2, u + w / 2, y0 + (y1 - y0) * 0.66, y0 + (y1 - y0) * 0.66 + 0.1, 0.12, frame);
    if (upper) fbox(out, 'ornament', F, u - 0.42, u + 0.42, y1 + 0.24, y1 + 0.85, 0, 0.22, carve);
  } else pane4(out, 'ornament', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y1, y1 + 0.3, 0.09, pale);
}

/** Engaged column of the upper storey. */
function halfColumn(out, F, u, L) {
  if (L === 0) return;
  if (L === 1) { pane4(out, 'ornament', F, u - 0.34, u + 0.34, Y.order, Y.frieze, 0.12, pale); return; }
  fbox(out, 'ornament', F, u - 0.46, u + 0.46, Y.order - 0.4, Y.order + 0.3, 0, 0.46, pale);
  const n = L === 2 ? 4 : 6;
  const at = (k, r, y) => { const a = Math.PI * (1 - k / n); return F.P(u + r * Math.cos(a), y, 0.06 + r * Math.sin(a)); };
  for (const [y0, r0, y1, r1, c] of [[Y.order + 0.3, 0.34, Y.frieze - 0.5, 0.3, pale], [Y.frieze - 0.5, 0.3, Y.frieze - 0.1, 0.44, shade]])
    for (let k = 0; k < n; k++) quad4(out, 'ornament', at(k, r0, y0), at(k + 1, r0, y0), at(k + 1, r1, y1), at(k, r1, y1), c);
  fbox(out, 'ornament', F, u - 0.45, u + 0.45, Y.frieze - 0.1, Y.frieze + 0.02, 0, 0.5, pale, { bottom: true });
}

const bays = { 0: [[0, 21.15, 6]], 1: [], 3: [[0, 8.69, 1]], 2: [[0, 8.87, 1]], 5: [[0, 12.2, 3]], 13: [[0, 13.28, 3]], 15: [[0, 8.88, 1]], 16: [[0, 8.9, 1]],
  18: [[0, 21.4, 6], [21.4, 30.6, 1]], 19: [[0, 8.8, 1]], 21: [[0, 14.2, 3]], 23: [[0, 6.3, 2]], 25: [[0, 3.07, 1]], 27: [[0, 5.7, 2]], 29: [[0, 13.7, 3]], 31: [[0, 8.84, 1]], 32: [[0, 8.7, 1]] };

function facades(out, L) {
  for (const { i, samples } of walls) {
    if (portalEdge(i)) continue;
    const F = wallFace(outer[i], outer[(i + 1) % outer.length]);
    // The forecourt is level at the anchor ground; the foot only goes deeper where the open terrain falls away.
    const n = F.length, low = Math.min(0, ...samples.map((s) => s.grade)) - 0.8, plinth = 1.1;
    if (L > 0) pane4(out, 'footing', F, 0, n, low, plinth, 0, base);
    pane4(out, 'stone', F, 0, n, L > 0 ? plinth : low, Y.deck, 0, stone);
    if (L > 0) pane4(out, 'stone', F, 0, n, Y.deck, Y.rail - 0.15, 0, stone);
    for (const [u0, u1, count] of bays[i] ?? []) {
      const step = (u1 - u0) / count, pavilion = count === 1 && u1 - u0 > 5;
      const grade = (u) => samples.reduce((a, b) => (Math.abs(a.u - u) < Math.abs(b.u - u) ? a : b)).grade;
      for (let k = 0; k < count; k++) {
        const u = u0 + step * (k + 0.5);
        window(out, F, u, 1.35, 7.9, 11.4, L, true);
        if (L > 0) window(out, F, u, 1.65, 1.75, 5.4, L, false);
        if (L > 1 && grade(u) < -2) window(out, F, u, 1.2, Math.max(-1.3, grade(u) + 0.7), 0.1, 1, false);
        if (!pavilion && k > 0) halfColumn(out, F, u0 + step * k, L);
      }
      if (pavilion) {
        for (const s of [-1.75, 1.75]) halfColumn(out, F, (u0 + u1) / 2 + s, L);
        if (L > 0) for (const u of [u0 + 0.75, u1 - 0.75]) fbox(out, 'ornament', F, u - 0.6, u + 0.6, Y.order - 0.4, Y.frieze, 0, 0.18, pale);
      } else if (count > 1) for (const u of [u0 + 0.42, u1 - 0.42]) halfColumn(out, F, u, L);
    }
    // Coursed stone below the string course.
    if (L > 1 && n > 5) for (let y = Math.max(plinth + 0.5, 1.7); y < 6.2; y += 0.62) {
      const gaps = (bays[i] ?? []).flatMap(([a, b, c]) => Array.from({ length: c }, (_, k) => a + ((b - a) * (k + 0.5)) / c)).map((u) => [u - 1.1, u + 1.1]);
      let from = 0;
      for (const [a, b] of [...gaps, [n, n]]) { if (a - from > 0.05) pane4(out, 'ornament', F, from, a, y, y + 0.07, 0.035, shade); from = b; }
    }
  }
  if (L > 0) course(out, 'ornament', Y.string - 0.35, Y.string + 0.3, 0.26, pale, L > 1);
  if (L > 1) course(out, 'ornament', Y.frieze - 0.02, Y.frieze + 0.14, 0.3, pale);
  course(out, 'ornament', Y.cornice, Y.deck, L > 0 ? 0.62 : 0.3, pale, L > 0, L > 0);
  if (L > 0) {
    // Coping and inner side of the parapet over the roof.
    const R = L > 1 ? ringAt(-0.3) : outer, top = L > 1 ? Y.rail : Y.rail - 0.15;
    outer.forEach((a, i) => {
      if (portalEdge(i)) return;
      const k = (i + 1) % outer.length, b = outer[k], A = R[i], B = R[k];
      if (L > 1) quad4(out, 'ornament', [a[0], top, a[1]], [b[0], top, b[1]], [B[0], top, B[1]], [A[0], top, A[1]], pale);
      quad4(out, 'stone', [B[0], Y.deck, B[1]], [A[0], Y.deck, A[1]], [A[0], top, A[1]], [B[0], top, B[1]], stone);
    });
  }
  if (L > 1) {
    course(out, 'ornament', Y.rail - 0.18, Y.rail, 0.1, pale, false);
    for (const [i, list] of Object.entries(bays)) for (const [u0, u1, count] of list) if (count > 1) {
      const F = wallFace(outer[i], outer[(+i + 1) % outer.length]);
      for (let k = 0; k <= count; k++) {
        const u = Math.min(u1 - 0.42, Math.max(u0 + 0.42, u0 + ((u1 - u0) * k) / count));
        fbox(out, 'ornament', F, u - 0.34, u + 0.34, Y.deck, Y.rail + 0.32, -0.5, 0.16, pale);
      }
    }
  }
}

function mainRoof(out, L) {
  // Flat deck over the block without the portal, whose arch stays open to the front.
  // At the far level it also covers the cornice, which has no top of its own there.
  const plan = (L > 0 ? outer : ringAt(0.3)).filter((_, i) => i < 7 || i > 12);
  for (const t of ShapeUtils.triangulateShape(plan.map(([x, z]) => new Vector2(x, z)), [])) {
    const [a, b, c] = t.map((i) => [plan[i][0], Y.deck + 0.02, plan[i][1]]);
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    tri(out, 'roof', a, up ? b : c, up ? c : b, lead);
  }
  const a = [-27.6, -34.3, 29.4, 1.3], b = [-20.5, -27.5, 22.2, -4.4], [y0, y1] = [Y.deck + 0.15, 16.7];
  const A = [[a[0], y0, a[3]], [a[2], y0, a[3]], [a[2], y0, a[1]], [a[0], y0, a[1]]], B = [[b[0], y1, b[3]], [b[2], y1, b[3]], [b[2], y1, b[1]], [b[0], y1, b[1]]];
  for (let i = 0; i < 4; i++) quad4(out, 'roof', A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], wing);
  quad4(out, 'roof', ...B, lead);
  // Rear centre: a raised hall with a low hipped roof, by the proportion of the mapped parts.
  abox(out, 'stone', [-6.9, Y.deck, -36.2], [8, 18.7, -29.4], stone, { bottom: false });
  if (L > 0) abox(out, 'ornament', [-7.4, 18.7, -36.7], [8.5, 19.3, -28.9], pale);
  const h = [[-7.2, 19.3, -29.1], [8.3, 19.3, -29.1], [8.3, 19.3, -36.5], [-7.2, 19.3, -36.5]], r = [[-3.6, 20.9, -32.8], [4.7, 20.9, -32.8]];
  quad4(out, 'roof', h[0], h[1], r[1], r[0], lead); tri(out, 'roof', h[1], h[2], r[1], lead);
  quad4(out, 'roof', h[2], h[3], r[0], r[1], lead); tri(out, 'roof', h[3], h[0], r[0], lead);
}

/** Domed roof over a polygon plan: `profile` lists [height, scale]; `paint(face, column, row)` gives slot and color. */
function shell(out, [cx, cz], plan, profile, columns, paint) {
  const at = (i, u, [y, s], grow = 0) => {
    const a = plan[i], b = plan[(i + 1) % plan.length], k = s + grow;
    return [cx + (a[0] + (b[0] - a[0]) * u) * k, y, cz + (a[1] + (b[1] - a[1]) * u) * k];
  };
  plan.forEach((_, i) => {
    const cuts = columns(i);
    for (let r = 0; r + 1 < profile.length; r++) for (let c = 0; c + 1 < cuts.length; c++) {
      const [slot, color, grow = 0] = paint(i, c, r);
      const g = grow / Math.hypot(...plan[i]);
      quad4(out, slot, at(i, cuts[c], profile[r], g), at(i, cuts[c + 1], profile[r], g), at(i, cuts[c + 1], profile[r + 1], g), at(i, cuts[c], profile[r + 1], g), color);
    }
  });
  return at;
}
const prism = (out, slot, center, plan, layers, color, cap = true) => {
  shell(out, center, plan, layers, () => [0, 1], () => [slot, color]);
  if (!cap) return;
  const [y, s] = layers.at(-1), P = plan.map(([x, z]) => [center[0] + x * s, y, center[1] + z * s]);
  for (let i = 1; i + 1 < P.length; i++) tri(out, slot, P[0], P[i], P[i + 1], color);
};
const square = (w, d = w) => [[-w, d], [w, d], [w, -d], [-w, -d]];
const chamfered = (w, c) => [[-c, w], [c, w], [w, c], [w, -c], [c, -w], [-c, -w], [-w, -c], [-w, c]];

function pavilion(out, cx, cz, faces, L) {
  const w = 3.86, P = square(w), c = [cx, cz];
  prism(out, 'stone', c, P, [[Y.deck, 1], [L === 0 ? 18.2 : 17.55, 1]], stone, false);
  prism(out, 'ornament', c, P, L === 0 ? [[17.55, 1.1], [18.25, 1.04]] : [[17.55, 1], [17.75, 1.09], [18.25, 1.12]], pale, L > 0);
  // Pediments over the outer fronts.
  for (const [i, half] of faces) {
    const F = wallFace(outer[i], outer[(i + 1) % outer.length]);
    const m = i === 18 ? 26 : F.length / 2, d = 0.45, top = 16.6, y0 = Y.deck;
    const a = F.P(m - half, y0, d), b = F.P(m + half, y0, d), t = F.P(m, top, d), back = (q) => { const n = normalOf(F); return [q[0] - n[0] * 1.6, q[1], q[2] - n[1] * 1.6]; };
    tri(out, 'ornament', a, b, t, L > 0 ? shade : pale);
    if (L === 0) tri(out, 'ornament', b, a, t, pale);
    if (L > 0) { quad4(out, 'roof', b, back(b), back(t), t, wing); quad4(out, 'roof', back(a), a, t, back(t), wing); }
    if (L > 0) {
      const e = 0.42, o = d + 0.28;
      const rake = (u0, u1, yA, yB) => {
        const q = [F.P(u0, yA - e, o), F.P(u1, yB - e, o), F.P(u1, yB, o), F.P(u0, yA, o)], r = [F.P(u0, yA - e, d), F.P(u1, yB - e, d), F.P(u1, yB, d - 0.1), F.P(u0, yA, d - 0.1)];
        quad4(out, 'ornament', ...q, pale); quad4(out, 'ornament', q[3], q[2], r[2], r[3], pale); quad4(out, 'ornament', r[0], r[1], q[1], q[0], pale);
        // Its back over the roof behind and the end at the eaves.
        quad4(out, 'ornament', r[1], r[0], r[3], r[2], pale);
        if (L > 1) quad4(out, 'ornament', ...(u0 < m ? [r[0], q[0], q[3], r[3]] : [q[1], r[1], r[2], q[2]]), pale);
      };
      rake(m - half - 0.25, m, y0 + 0.36, top + 0.42); rake(m, m + half + 0.25, top + 0.42, y0 + 0.36);
      if (L > 1) {
        const n = 10, disc = (r, o2, slot, color) => { for (let k = 0; k < n; k++) { const f = (j) => F.P(m + r * Math.cos((2 * Math.PI * j) / n), y0 + 0.85 + r * Math.sin((2 * Math.PI * j) / n), o2); tri(out, slot, F.P(m, y0 + 0.85, o2), f(k), f(k + 1), color); } };
        disc(0.68, d + 0.06, 'ornament', pale); disc(0.4, d + 0.12, 'glass', pane);
      }
    }
  }
  const S = L === 0 ? [[18.25, 1.04], [20.9, 0.9], [22.9, 0.56], [23.9, 0.24]] : [[18.25, 1.04], [18.7, 1.035], [20, 0.985], [21.3, 0.86], [22.3, 0.7], [23.1, 0.5], [23.9, 0.24]];
  const at = shell(out, c, P, S, () => (L < 2 ? [0, 1] : [0, 0.1, 0.42, 0.58, 0.9, 1]), (_i, k) => (L < 2 ? ['roof', pavLead] : k === 0 || k === 4 ? ['ribs', pavRib] : k === 2 ? ['ribs', pavRib] : ['roof', pavLead]));
  if (L === 3) for (let i = 0; i < 4; i++) for (let r = 1; r < S.length - 2; r++) for (const u of [0.23, 0.77]) {
    quad4(out, 'ribs', at(i, u - 0.012, S[r], 0.012), at(i, u + 0.012, S[r], 0.012), at(i, u + 0.012, S[r + 1], 0.012), at(i, u - 0.012, S[r + 1], 0.012), leadDark);
  }
  // Lantern collar, bulb and finial.
  if (L === 0) { prism(out, 'ribs', c, square(1.2), [[23.8, 0.95], [29.2, 0.05]], lead, false); return; }
  prism(out, 'ribs', c, square(1.3), [[23.7, 0.9], [24.1, 1.3], [24.35, 1.3], [25.3, 0.5]], lead);
  lathe(out, 'ribs', c, [[25.2, 0.62, 0.62], [25.9, 0.8, 0.8], [26.9, 0.72, 0.72], [27.5, 0.3, 0.3], [27.9, 0.16, 0.16], [28.3, 0.3, 0.3], [28.7, 0.12, 0.12], [29.2, 0, 0]], L === 1 ? 5 : 8, lead, { capTop: false });
}

function roundHall(out, cx, cz, L) {
  const n = [7, 14, 24, 36][L], R = 10, c = [cx, cz], ring = (r, y) => [y, r, r];
  if (L === 0) { lathe(out, 'stone', c, [ring(R, Y.deck), ring(R, 23.3)], n, stone, { capTop: false }); lathe(out, 'roof', c, [ring(R, 23.3), ring(5, 25)], n, lead); return; }
  lathe(out, 'stone', c, [ring(R, Y.deck), ring(R, 22.6)], n, stone, { capTop: false });
  lathe(out, 'ornament', c, [ring(R, 22.6), ring(R + 0.45, 22.8), ring(R + 0.45, 23.3), ring(R - 0.5, 23.4)], n, pale, { capTop: false });
  lathe(out, 'roof', c, [ring(R - 0.5, 23.4), ring(5.6, 24.2)], n, lead, { capTop: false });
  lathe(out, 'glass', c, [ring(5.6, 24.2), ring(5.4, 24.9), ring(3, 25.6)], n, domeGlass, { capTop: true });
  if (L < 2) return;
  const wallAt = (a, da, y0, y1, r, slot, color) => { const q = (b, y) => [cx + r * Math.sin(b), y, cz + r * Math.cos(b)]; quad4(out, slot, q(a - da, y0), q(a + da, y0), q(a + da, y1), q(a - da, y1), color); };
  const m = 22;
  for (let k = 0; k < m; k++) {
    const a = (2 * Math.PI * k) / m, h = Math.PI / m;
    wallAt(a, 0.035, 17, 22.6, R + 0.2, 'ornament', pale);
    // Sides of the pilaster strip, back to the wall.
    for (const s of [-1, 1]) {
      const q = (r, y) => [cx + r * Math.sin(a + s * 0.035), y, cz + r * Math.cos(a + s * 0.035)], [i, o] = s < 0 ? [R - 0.1, R + 0.2] : [R + 0.2, R - 0.1];
      quad4(out, 'ornament', q(i, 17), q(o, 17), q(o, 22.6), q(i, 22.6), pale);
    }
    if (k % 2) for (const s of [-0.04, 0.04]) wallAt(a + h + s, 0.028, 19.7, 21.5, R + 0.12, 'glass', pane);
  }
}

function centralDome(out, L) {
  const c = [-0.45, -16.36], P = chamfered(7.95, 4.25);
  // Square attic with obelisks, chamfered drum with a deep bracketed cornice.
  abox(out, 'stone', [-9, Y.deck, -25], [8.2, 23.4, -7.7], stone, { bottom: false });
  abox(out, 'ornament', [-9.5, 23.4, -25.5], [8.7, 24.3, -7.2], pale, { bottom: L > 0 });
  prism(out, 'stone', c, P, [[24.2, 0.94], [27.3, 0.94]], pale, false);
  if (L > 1) P.forEach((a, i) => {
    const b = P[(i + 1) % 8], q = ([x, z]) => [c[0] + x * 0.94, c[1] + z * 0.94], F = wallFace(q(a), q(b)), n = Math.round(F.length / 0.95);
    for (let k = 0; k < n; k++) { const u = (F.length * (k + 0.5)) / n; fbox(out, 'ornament', F, u - 0.2, u + 0.2, 27.1, 28, 0, 0.62, shade, { bottom: true }); }
  });
  prism(out, 'ornament', c, P, L === 0 ? [[27.3, 0.94], [28.7, 1.09]] : [[27.3, 0.94], [28, 1.03], [28.05, 1.07], [28.7, 1.09]], pale);
  if (L > 0) for (const [x, z] of [[-8.1, -8.6], [7.3, -8.6], [-8.1, -24.1], [7.3, -24.1]]) {
    prism(out, 'ornament', [x, z], square(0.75), [[24.3, 1], [25.7, 1]], pale); prism(out, 'ornament', [x, z], square(0.62), [[25.7, 1], [29.2, 0.45], [29.8, 0.04]], shade, false);
  }
  const S = L === 0 ? [[28.7, 1.02], [33.4, 0.925], [37, 0.7], [39.6, 0.31]]
    : L === 1 ? [[28.7, 1.02], [30.1, 1], [33.4, 0.93], [36, 0.79], [38.1, 0.57], [39.6, 0.31]]
    : [[28.7, 1.02], [30.1, 1], [32.2, 0.965], [34, 0.9], [35.6, 0.815], [36.9, 0.71], [38.1, 0.57], [39, 0.43], [39.6, 0.31]];
  const cuts = (i) => (L < 2 ? (i % 2 ? [0, 1] : [0, 0.12, 0.88, 1]) : i % 2 ? [0, 0.17, 0.83, 1] : [0, 0.08, 0.15, 0.85, 0.92, 1]);
  const last = S.length - 2;
  const at = shell(out, c, P, S, cuts, (i, k, r) => {
    const edge = k === 0 || k === cuts(i).length - 2;
    if (edge) return ['ribs', rib];
    if (i % 2 === 0 && (L < 2 || k === 2) && r > (L === 0 ? -1 : 0) && r < last) return ['glass', domeGlass];
    return ['roof', i % 2 ? leadDark : lead];
  });
  if (L > 1) for (let i = 0; i < 8; i++) for (let r = 0; r <= last; r++) {
    const bar = (u, w, g, col) => quad4(out, 'ribs', at(i, u - w, S[r], g), at(i, u + w, S[r], g), at(i, u + w, S[r + 1], g), at(i, u - w, S[r + 1], g), col);
    if (i % 2 === 0) {
      for (const u of [0.325, 0.5, 0.675]) if (r > 0 && r < last) bar(u, 0.014, 0.012, rib);
      if (L > 2 && r > 0 && r < last) for (const u of [0.24, 0.41, 0.59, 0.76]) bar(u, 0.005, 0.009, rib);
    } else if (r === 1 || r === 5) bar(0.5, 0.12, 0.012, rib);
  }
  // Cresting along the foot, glazing bars across.
  if (L > 1) {
    prism(out, 'ribs', c, P, [[28.7, 1.05], [29.35, 1.05], [29.35, 1.01]], leadDark, false);
    for (let i = 0; i < 8; i += 2) for (const [y, k] of [S[2], S[3], S[5]]) {
      const s = [y, k], lo = [y - 0.07, s[1]], hi = [y + 0.07, s[1]];
      quad4(out, 'ribs', at(i, 0.15, lo, 0.014), at(i, 0.85, lo, 0.014), at(i, 0.85, hi, 0.01), at(i, 0.15, hi, 0.01), rib);
    }
  }
  const Q = chamfered(2.45, 1.45);
  prism(out, 'ribs', c, Q, L === 0 ? [[39.4, 1], [42.2, 1.12]] : [[39.4, 1.1], [39.9, 1.1], [40, 0.98], [41.6, 0.98], [41.8, 1.2], [42.3, 1.22]], lead);
  if (L > 0) for (let i = 0; i < 8; i += 2) {
    const a = Q[i], b = Q[i + 1], q = ([x, z]) => [c[0] + x * 0.98, c[1] + z * 0.98], F = wallFace(q(a), q(b)), m = F.length / 2;
    pane4(out, 'glass', F, m - 0.75, m + 0.75, 40.3, 41.35, 0.05, domeGlass);
    if (L > 1) for (const s of [-1.2, 1.2]) fbox(out, 'ribs', F, m + s - 0.25, m + s + 0.25, 39.9, 42.9, -0.1, 0.3, lead);
  }
  shell(out, c, chamfered(2.2, 1.2), L === 0 ? [[42.2, 1], [45.4, 0.15]] : [[42.3, 1], [43.4, 0.93], [44.4, 0.68], [45, 0.36], [45.4, 0.16]], () => [0, 1], (i) => (i % 2 ? ['ribs', rib] : ['glass', domeGlass]));
  lathe(out, 'ribs', c, L === 0 ? [[45.3, 0.45, 0.45], [47.2, 0.14, 0.14], [50, 0, 0]] : [[45.3, 0.42, 0.42], [46, 0.62, 0.62], [46.7, 0.3, 0.3], [47.2, 0.12, 0.12], [50, 0, 0]], L === 0 ? 3 : 6, leadDark, { capTop: false });
}

function portal(out, L) {
  const [low, zWall, zFront, zNiche, r, R, spring] = [-0.9, 5.6, 7.2, 4.2, 4.4, 6.3, 16];
  const face = (slot, u0, u1, y0, y1, z, color) => quad4(out, slot, p(u0, y0, z), p(u1, y0, z), p(u1, y1, z), p(u0, y1, z), color);
  const both = (fn) => { for (const s of [-1, 1]) fn(s, (a, b) => (s < 0 ? [-b, -a] : [a, b])); };
  const block = (slot, [u0, u1], y0, y1, z0, z1, color, bottom = false) => abox(out, slot, p(u0, y0, z0), p(u1, y1, z1), color, { bottom });
  both((s, span) => {
    block('stone', span(4.4, 8.2), low, 13.9, 1.6, zWall, stone);
    // Closes the joint between the portal and the wing wall, just behind the wall plane.
    if (L > 0) block('stone', span(8.1, 8.75), low, Y.deck + 0.6, 1.4, 2.2, stone);
    if (L === 0) block('footing', span(4.35, 8.3), low, 4.8, 5, 7.6, base);
    else { block('footing', span(4.35, 8.3), low, 3.3, 5, 7.75, base); block('ornament', span(4.5, 8.15), 3.3, 4.8, 5, 7.5, pale); }
    block('stone', span(4.4, 8.2), 13.9, 15.65, 1.6, zFront, pale, true);
    block('ornament', span(6.1, 8.95), 15.65, 16.55, 0.9, 7.85, pale, true);
    if (L > 0) block('stone', span(5.9, 8.1), 16.55, 17.6, 1.2, 5.6, stone);
    block('ornament', span(6.55, 8), 16.55, 18.6, 5.2, 7.3, pale);
    const urn = p(s * 7.28, 0, 6.3);
    if (L === 0) block('ornament', span(6.8, 7.75), 18.6, 21, 5.8, 6.8, shade);
    else lathe(out, 'ornament', [urn[0], urn[2]], [[18.6, 0.45, 0.45], [18.9, 0.3, 0.3], [19.3, 0.8, 0.8], [19.9, 0.72, 0.72], [20.2, 0.35, 0.35], [20.7, 0.42, 0.42], [21.3, 0.05, 0.05]], L === 1 ? 6 : 10, shade, { capTop: false });
    for (const u of [5.12, 6.73]) {
      const at = [AX + s * u, 6.6], n = [4, 8, 12, 18][L];
      if (L === 0) { prism(out, 'ornament', at, square(0.45), [[4.8, 1], [13.9, 1]], pale, false); continue; }
      lathe(out, 'ornament', at, [[4.8, 0.66, 0.66], [5.15, 0.64, 0.64], [5.3, 0.54, 0.54], [7.9, 0.53, 0.53]], n, pale, { capTop: false });
      lathe(out, 'ornament', at, [[7.9, 0.5, 0.5], [12.75, 0.43, 0.43]], n, stone, { capTop: false });
      lathe(out, 'ornament', at, [[12.75, 0.5, 0.5], [13.2, 0.6, 0.6], [13.7, 0.78, 0.78]], n, shade, { capTop: false });
      abox(out, 'ornament', [at[0] - 0.74, 13.68, at[1] - 0.74], [at[0] + 0.74, 13.92, at[1] + 0.74], pale);
    }
    // Splayed jamb with its coursed joints; the opening narrows from 4.4 to 3.7.
    const rows = L < 2 ? 1 : 15, h = (spring - Y.floor) / rows;
    for (let k = 0; k < rows; k++) for (const [a, b, col] of L < 2 ? [[0, 1, stone]] : [[0, 0.86, pale], [0.86, 1, carve]]) {
      const [y0, y1] = [Y.floor + h * (k + a), Y.floor + h * (k + b)];
      const q = [p(s * r, y0, zWall), p(s * 3.7, y0, zNiche), p(s * 3.7, y1, zNiche), p(s * r, y1, zWall)];
      quad4(out, 'stone', ...(s < 0 ? q : [q[1], q[0], q[3], q[2]]), col);
    }
    for (const [y0, y1, z] of L < 2 ? [[13.9, spring, zFront + 0.15]] : [[13.9, 15.65, zFront], [15.65, spring, zFront + 0.15]]) {
      const q = [p(s * r, y0, z), p(s * r, y0, zWall), p(s * r, y1, zWall), p(s * r, y1, z)];
      quad4(out, 'stone', ...(s < 0 ? q : [q[1], q[0], q[3], q[2]]), pale);
    }
    face('stone', ...span(r, R - 0.2), 15.65, spring, zFront + 0.15, pale);
  });
  // Arch: plain archivolt, moulded outer ring, coffered soffit, barrel roof behind.
  const n = [6, 14, 22, 30][L];
  const arc = (rad, k, z) => { const a = Math.PI * (1 - k / n); return p(rad * Math.cos(a), spring + rad * Math.sin(a), z); };
  const [za, zb] = [zFront + 0.15, zFront + 0.6];
  for (let k = 0; k < n; k++) {
    const ring = (r0, r1, z, slot, col) => quad4(out, slot, arc(r0, k, z), arc(r0, k + 1, z), arc(r1, k + 1, z), arc(r1, k, z), col);
    ring(r, 5.65, za, 'stone', pale);
    ring(5.65, R, L === 0 ? za : zb, 'ornament', L > 1 && k % 2 ? shade : stone);
    if (L > 0) quad4(out, 'ornament', arc(5.65, k, za), arc(5.65, k + 1, za), arc(5.65, k + 1, zb), arc(5.65, k, zb), carve);
    const soffit = (r0, z0, r1, z1, col) => quad4(out, 'stone', arc(r1, k, z1), arc(r1, k + 1, z1), arc(r0, k + 1, z0), arc(r0, k, z0), col);
    if (L < 2) soffit(r, za, 3.7, zNiche, shade);
    else { soffit(r, za, 4.2, 6.3, pale); soffit(4.2, 6.3, 3.95, 5.2, k % 2 ? carve : pale); soffit(3.95, 5.2, 3.7, zNiche, k % 2 ? shade : pale); }
    quad4(out, 'ornament', arc(R, k + 1, za - 0.5), arc(R, k, za - 0.5), arc(R, k, L === 0 ? za : zb), arc(R, k + 1, L === 0 ? za : zb), pale);
    if (L > 1) quad4(out, 'ornament', arc(R - 0.12, k + 1, za - 0.5), arc(R - 0.12, k, za - 0.5), arc(R, k, za - 0.5), arc(R, k + 1, za - 0.5), pale);
    // The far levels carry the barrel at the height of the arch, without the step between them.
    const roofR = L > 1 ? R - 0.12 : R;
    quad4(out, 'roof', arc(roofR, k + 1, -7.6), arc(roofR, k, -7.6), arc(roofR, k, za - 0.5), arc(roofR, k + 1, za - 0.5), wing);
    tri(out, 'ornament', p(0, spring, zNiche), arc(3.7, k + 1, zNiche), arc(3.7, k, zNiche), L > 1 && k % 2 ? relief : shade);
  }
  for (const s of [-1, 1]) {
    const x = s * (R - 0.12), q = [p(x, Y.deck, s < 0 ? -7.6 : 6.8), p(x, Y.deck, s < 0 ? 6.8 : -7.6), p(x, spring, s < 0 ? 6.8 : -7.6), p(x, spring, s < 0 ? -7.6 : 6.8)];
    quad4(out, 'stone', ...q, stone);
  }
  // Wall inside the arch: door, balcony, three tall windows and the clock.
  face('stone', -3.7, 3.7, Y.floor, spring, zNiche, stone);
  const on = (slot, u0, u1, y0, y1, d, color, bottom = false) => block(slot, [u0, u1], y0, y1, zNiche, zNiche + d, color, bottom);
  face('glass', -1.2, 1.2, Y.floor, 5.95, zNiche + 0.06, door);
  face('glass', -1.05, 1.05, 8.45, 12.1, zNiche + 0.06, pane);
  for (const u of [-2.62, 2.62]) { face('glass', u - 0.5, u + 0.5, 8.45, 12.1, zNiche + 0.06, pane); if (L > 0) face('glass', u - 0.38, u + 0.38, 3.5, 5.75, zNiche + 0.06, pane); }
  if (L > 0) {
    on('ornament', -3.7, 3.7, 12.6, 13.5, 0.34, pale, true);
    on('ornament', -3.7, 3.7, 6.4, 7, 0.24, pale, true);
    on('ornament', -2.3, 2.3, 7, 7.28, 1.15, pale, true);
    face('ribs', -2.25, 2.25, 7.28, 8.25, zNiche + 1.1, iron);
    for (const s of [-1, 1]) quad4(out, 'ribs', ...(s < 0 ? [p(-2.25, 7.28, zNiche), p(-2.25, 7.28, zNiche + 1.1), p(-2.25, 8.25, zNiche + 1.1), p(-2.25, 8.25, zNiche)] : [p(2.25, 7.28, zNiche + 1.1), p(2.25, 7.28, zNiche), p(2.25, 8.25, zNiche), p(2.25, 8.25, zNiche + 1.1)]), iron);
  }
  const m = [5, 12, 16, 20][L], disc = (rad, z, slot, col) => { for (let k = 0; k < m; k++) { const f = (j) => p(rad * Math.cos((2 * Math.PI * j) / m), 16.15 + rad * Math.sin((2 * Math.PI * j) / m), z); tri(out, slot, p(0, 16.15, z), f(k), f(k + 1), col); } };
  if (L > 0) disc(1.05, zNiche + 0.12, 'ornament', pale);
  disc(L > 0 ? 0.74 : 1, zNiche + 0.2, 'ornament', dial);
  if (L > 1) {
    for (const [u, y] of [[0.05, 16.4], [0.25, 16.12]]) face('ribs', u - (y > 16.2 ? 0.05 : 0.27), u + (y > 16.2 ? 0.05 : 0.27), y - (y > 16.2 ? 0.27 : 0.05), y + (y > 16.2 ? 0.27 : 0.05), zNiche + 0.25, iron);
    for (const s of [-1, 1]) {
      // Broken pediment, seated figure, jamb columns, door frame and glazing bars.
      const [a, b] = [[s * 2.7, 13.5], [s * 0.75, 14.6]], q = (e, z, dy) => p(e[0], e[1] + dy, z), [i, j] = s < 0 ? [a, b] : [b, a];
      quad4(out, 'ornament', q(i, zNiche + 0.5, 0), q(j, zNiche + 0.5, 0), q(j, zNiche + 0.5, 0.32), q(i, zNiche + 0.5, 0.32), pale);
      quad4(out, 'ornament', q(i, zNiche + 0.5, 0.32), q(j, zNiche + 0.5, 0.32), q(j, zNiche, 0.32), q(i, zNiche, 0.32), pale);
      lathe(out, 'ornament', [AX + s * 1.62, zNiche + 0.3], [[14.1, 0.55, 0.3], [14.8, 0.62, 0.4], [15.5, 0.38, 0.32], [16.1, 0.3, 0.25], [16.3, 0.2, 0.2], [16.55, 0.24, 0.24], [16.8, 0.05, 0.05]], 8, base, { capTop: false });
      lathe(out, 'ornament', [AX + s * 2.6, zNiche + 0.2], [[13.9, 0.5, 0.25], [14.5, 0.6, 0.35], [15.3, 0.45, 0.3], [16.2, 0.1, 0.1]], 7, carve, { capTop: false });
      lathe(out, 'ornament', [AX + s * 1.62, zNiche + 0.24], [[7.3, 0.4, 0.4], [7.7, 0.3, 0.3], [12.2, 0.26, 0.26], [12.6, 0.4, 0.4]], L === 2 ? 8 : 12, pale, { capTop: false });
      on('ornament', s * 1.45 - 0.25, s * 1.45 + 0.25, Y.floor, 6.4, 0.3, pale);
      on('ornament', s * 2.62 - 0.62, s * 2.62 + 0.62, 12.1, 12.35, 0.16, pale);
      face('ribs', s * 2.62 - 0.05, s * 2.62 + 0.05, 8.45, 12.1, zNiche + 0.1, frame);
      face('ribs', s * 0.4 - 0.05, s * 0.4 + 0.05, 8.45, 12.1, zNiche + 0.1, frame);
      for (let k = 0; k < 5; k++) face('ribs', s * (0.2 + k * 0.45) - 0.035, s * (0.2 + k * 0.45) + 0.035, 7.3, 8.2, zNiche + 1.14, rib);
    }
    on('ornament', -1.7, 1.7, 5.95, 6.4, 0.36, carve);
    face('ribs', -1.05, 1.05, 10.9, 11, zNiche + 0.13, frame);
    face('ribs', -1.2, 1.2, 4.9, 5, zNiche + 0.12, frame); face('ribs', -0.04, 0.04, Y.floor, 4.9, zNiche + 0.12, frame);
    block('ornament', [-0.55, 0.55], 18.5, 19.8, zNiche, zNiche + 0.7, carve, true);
  }
  // Stairs between the column pedestals.
  const steps = [2, 5, 10, 10][L];
  block('stone', [-4.4, 4.4], low, Y.floor, zNiche - 0.1, 5.7, pale);
  for (let k = 1; k <= steps; k++) block('stone', [-4.4, 4.4], low, Y.floor - (1.75 * k) / steps, 5.6, 5.7 + (3.5 * k) / steps, k % 2 ? stone : pale);
}

function build(out, L) {
  facades(out, L);
  mainRoof(out, L);
  portal(out, L);
  centralDome(out, L);
  roundHall(out, -9.7, -16.8, L);
  roundHall(out, 11.55, -16.5, L);
  pavilion(out, -24.8, -1.6, [[2, 4.35], [3, 4.3]], L);
  pavilion(out, 26.4, -1.5, [[15, 4.4], [16, 4.4]], L);
  pavilion(out, 26.6, -31.8, [[18, 4.4], [19, 4.35]], L);
  pavilion(out, -25, -31.5, [[31, 4.35], [32, 4.3]], L);
}
const make = (L) => layered((out) => build(out, L));
export const buildSkyline = make(0);
export const buildDistrict = make(1);
export const buildStreet = make(2);
export const buildMaster = make(3);
