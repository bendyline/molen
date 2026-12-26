/**
 * Romanian Athenaeum. Plan from the mapped outline and rotunda, elevations solved from two open photographs: a six-column
 * Ionic portico of giant order, low wings with a blind pilastered storey under starred grilles, and a round drum with
 * eighteen lyre windows under a shallow ribbed lead dome that carries a wide crown and a small lantern. +Z is the front.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { abox, extrude, facade, fbox, lathe, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { plan } from './plan.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.85 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.76 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.89 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.65, metallic: 0.26 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.57, metallic: 0.21 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.1 },
  accents: { localRef: 'palette:#ffffff', name: 'Architectural insets', slot: 'trim', roughness: 0.87 },
};
const stone = rgb('d3cbb8'), pale = rgb('e6dfce'), cream = rgb('d9cfb9'), shade = rgb('b7ab93'), plinth = rgb('b3ac9d'), stairs = rgb('c6c0b2');
const lead = rgb('6f787c'), leadDark = rgb('525b60'), leadPale = rgb('87908f'), wing = rgb('8f9694');
const pane = rgb('3b4448'), door = rgb('6a4129'), dark = rgb('463c30'), gold = rgb('b48f3f'), figure = rgb('3a3325'), letter = rgb('8d816b');

const AX = 0.8;
const FRONT = 24.3;
const [CX, CZ] = plan.dome.centre;
// Heights in metres above the anchor ground; the portico floor is the reference of the photograph measurements.
const Y = { floor: 2, order: 9, ledge: 9.75, grille: 10.75, wall: 13.7, deck: 15.1, capital: 14.65, cornice: 16.45, eave: 17.6, apex: 22 };
const FOOT = plan.footing;
const TAU = Math.PI * 2;
const pane4 = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** One bay of the wings: a blank panel with a hanging ornament below, a starred grille above. */
function bay(out, F, u, w, L, glazed) {
  if (L === 0) { pane4(out, 'glass', F, u - w * 0.32, u + w * 0.32, Y.grille, Y.grille + 1.75, 0.06, pane); return; }
  const g = w * 0.33;
  pane4(out, 'glass', F, u - g, u + g, Y.grille, Y.grille + 1.8, 0.06, pane);
  if (glazed) pane4(out, 'glass', F, u - 0.65, u + 0.65, 3.4, 7.2, 0.06, pane);
  if (L < 2) return;
  const [cy, r] = [Y.grille + 0.9, 0.9];
  for (let k = 0; k < 4; k++) {
    const a = (Math.PI * k) / 4, [c, s] = [Math.cos(a), Math.sin(a)], reach = k % 2 ? 1.2 : k === 0 ? g : r, t = 0.07;
    const q = (e, f) => F.P(u + c * e - s * f, cy + s * e + c * f, 0.1 + k * 0.032);
    const e = Math.min(reach, k % 2 ? Math.min(g, r) * 1.38 : reach);
    quad4(out, 'trim', q(-e, -t), q(e, -t), q(e, t), q(-e, t), pale);
  }
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (g + 0.09) - 0.09, u + s * (g + 0.09) + 0.09, Y.grille - 0.1, Y.grille + 1.9, 0, 0.2, pale);
  if (glazed) {
    fbox(out, 'trim', F, u - 0.95, u + 0.95, 7.2, 7.5, 0, 0.2, pale, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 0.75 - 0.1, u + s * 0.75 + 0.1, 3.3, 7.2, 0, 0.13, pale);
  } else {
    fbox(out, 'trim', F, u - 0.75, u + 0.75, 7.1, 7.32, 0, 0.24, pale, { bottom: true });
    fbox(out, 'trim', F, u - 0.42, u + 0.42, 6.5, 7.1, 0, 0.13, shade, { bottom: true });
    if (L > 2) fbox(out, 'accents', F, u - 0.07, u + 0.07, 4.6, 5.3, 0, 0.16, dark, { bottom: true });
  }
}
function pilaster(out, F, u, L) {
  if (L === 0) return;
  if (L === 1) { pane4(out, 'trim', F, u - 0.42, u + 0.42, Y.floor, Y.order, 0.14, pale); return; }
  fbox(out, 'trim', F, u - 0.56, u + 0.56, Y.floor, Y.floor + 0.35, 0, 0.5, pale);
  const n = L === 2 ? 4 : 6, at = (k, r, y) => { const a = Math.PI * (1 - k / n); return F.P(u + r * Math.cos(a), y, 0.05 + r * Math.sin(a)); };
  for (const [y0, r0, y1, r1, c] of [[Y.floor + 0.35, 0.42, Y.order - 0.75, 0.37, pale], [Y.order - 0.75, 0.38, Y.order - 0.1, 0.56, shade]])
    for (let k = 0; k < n; k++) quad4(out, 'trim', at(k, r0, y0), at(k + 1, r0, y0), at(k + 1, r1, y1), at(k, r1, y1), c);
  fbox(out, 'trim', F, u - 0.58, u + 0.58, Y.order - 0.1, Y.order + 0.02, 0, 0.6, pale, { bottom: true });
  fbox(out, 'trim', F, u - 0.24, u + 0.24, Y.ledge, Y.wall - 0.9, 0, 0.3, pale);
}

/** Long body with the wings: every wall carries the same order; the portico hides the middle of the front. */
function body(out, L) {
  const ring = outwardRing([plan.body[0], plan.body[2], [24.55, FRONT], [-24.25, FRONT]]);
  extrude(out, 'base', ring, FOOT, Y.floor, plinth, { top: false });
  extrude(out, 'wall', ring, Y.floor, Y.deck, stone, { topSlot: 'roof', topColor: wing });
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4], F = wallFace(a, b), n = F.length, front = Math.min(a[1], b[1]) > 20;
    const ledge = (y0, y1, d, color, spans = [[-d, n + d]]) => { for (const [u0, u1] of spans) fbox(out, 'trim', F, u0, u1, y0, y1, 0, d, color, { bottom: L > 1 }); };
    ledge(Y.wall + 0.45, Y.deck, 0.55, pale);
    if (L > 0) {
      const gaps = front ? [[-0.4, 10.6], [n - 10.6, n + 0.4]] : [[-0.4, n + 0.4]];
      ledge(Y.order, Y.ledge, 0.42, pale, gaps);
      if (L > 1) { ledge(Y.wall - 0.9, Y.wall - 0.7, 0.18, pale, gaps); ledge(FOOT, Y.floor - 0.15, 0.25, plinth, gaps); ledge(Y.floor - 0.15, Y.floor, 0.32, pale, gaps); }
    }
    const runs = front ? [[0.45, 10.2, 3], [n - 10.2, n - 0.45, 3]] : [[0.45, n - 0.45, Math.round(n / 3.9)]];
    for (const [u0, u1, count] of runs) for (let k = 0; k <= count; k++) {
      const u = u0 + ((u1 - u0) * k) / count;
      pilaster(out, F, u, L);
      if (k < count && (L > 0 || k % 2 === 0 || front)) bay(out, F, u + (u1 - u0) / count / 2, (u1 - u0) / count, L, !front && k % 2 === 1);
    }
    // Tall window in the recess between wing and portico.
    if (front && L > 0) for (const u of [11.55, n - 11.55]) pane4(out, 'glass', F, u - 0.6, u + 0.6, 4.3, 12.6, 0.06, pane);
  });
  // Low hipped lights over the wings and the half-round roof of the rear hall.
  const hips = [[-19, 14, 4.2, 5.4], [20, 14, 4, 5.4]];
  for (const [x, z, w, d] of hips) {
    const c = [[x - w, 15.2, z + d], [x + w, 15.2, z + d], [x + w, 15.2, z - d], [x - w, 15.2, z - d]], t = [x, 18, z];
    for (let k = 0; k < 4; k++) tri(out, 'roof', c[k], c[(k + 1) % 4], t, k % 2 ? leadPale : wing);
  }
  const apse = outwardRing(plan.rear.filter((_, k) => (L === 0 ? k % 3 === 0 : k !== 1 && k !== 6)));
  extrude(out, 'wall', apse, Y.deck, 16.1, cream, { top: false });
  const top = [1.6, 17.6, -13.6];
  apse.forEach(([x, z], k) => { const [X, Z] = apse[(k + 1) % apse.length]; tri(out, 'roof', [x, 16.1, z], [X, 16.1, Z], top, k % 2 ? wing : leadPale); });
}

const STROKES = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]], H: [[0.05, 0, 0.05, 1], [0.95, 0, 0.95, 1], [0.05, 0.5, 0.95, 0.5]],
  E: [[0.1, 0, 0.1, 1], [0.1, 1, 0.9, 1], [0.1, 0.5, 0.75, 0.5], [0.1, 0, 0.9, 0]], N: [[0.05, 0, 0.05, 1], [0.05, 1, 0.95, 0], [0.95, 0, 0.95, 1]],
  U: [[0.08, 1, 0.08, 0.25], [0.08, 0.25, 0.35, 0], [0.35, 0, 0.65, 0], [0.65, 0, 0.92, 0.25], [0.92, 0.25, 0.92, 1]], L: [[0.1, 0, 0.1, 1], [0.1, 0, 0.9, 0]],
  R: [[0.1, 0, 0.1, 1], [0.1, 1, 0.8, 0.9], [0.8, 0.9, 0.8, 0.6], [0.8, 0.6, 0.1, 0.5], [0.4, 0.5, 0.95, 0]],
  O: [[0.3, 0, 0, 0.3], [0, 0.3, 0, 0.7], [0, 0.7, 0.3, 1], [0.3, 1, 0.7, 1], [0.7, 1, 1, 0.7], [1, 0.7, 1, 0.3], [1, 0.3, 0.7, 0], [0.7, 0, 0.3, 0]], M: [[0, 0, 0.1, 1], [0.1, 1, 0.5, 0.2], [0.5, 0.2, 0.9, 1], [0.9, 1, 1, 0]],
};
function inscription(out, F, u, y, h, text) {
  const pitch = 0.86, w = 0.56, t = 0.055;
  [...text].forEach((c, i) => {
    const x = u + (i - (text.length - 1) / 2) * pitch - w / 2;
    (STROKES[c] ?? []).forEach(([a, b, c2, d], j) => {
      const p = [x + a * w, y + b * h], q = [x + c2 * w, y + d * h], len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [nx, ny] = [(-(q[1] - p[1]) / len) * t, ((q[0] - p[0]) / len) * t], off = 0.09 + (j % 4) * 0.031;
      quad4(out, 'accents', F.P(p[0] - nx, p[1] - ny, off), F.P(q[0] - nx, q[1] - ny, off), F.P(q[0] + nx, q[1] + ny, off), F.P(p[0] + nx, p[1] + ny, off), letter);
    });
  });
}

function ionic(out, x, z, L) {
  const c = [x, z];
  if (L === 0) { abox(out, 'trim', [x - 0.62, Y.floor, z - 0.62], [x + 0.62, Y.capital, z + 0.62], pale, { bottom: false }); return; }
  const n = [0, 8, 14, 20][L];
  lathe(out, 'trim', c, [[Y.floor, 0.98, 0.98], [Y.floor + 0.3, 0.96, 0.96], [Y.floor + 0.45, 0.74, 0.74], [Y.capital - 1, 0.6, 0.6], [Y.capital - 0.55, 0.72, 0.72]], n, pale, { capTop: false });
  if (L > 2) for (let k = 0; k < n; k++) {
    // Flutes: a shaded strip on every second facet.
    const a0 = (TAU * (k + 0.28)) / n, a1 = (TAU * (k + 0.72)) / n, q = (a, r, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
    quad4(out, 'trim', q(a1, 0.765, Y.floor + 0.5), q(a0, 0.765, Y.floor + 0.5), q(a0, 0.632, Y.capital - 1.05), q(a1, 0.632, Y.capital - 1.05), cream);
  }
  // Capital: cushion with a scroll on both sides, front and back.
  abox(out, 'trim', [x - 0.95, Y.capital - 0.42, z - 0.72], [x + 0.95, Y.capital, z + 0.72], pale);
  const m = L === 1 ? 6 : 10;
  for (const s of [-1, 1]) for (const f of [-1, 1]) {
    const o = [x + s * 0.8, Y.capital - 0.62], r = 0.42, zf = z + f * 0.78;
    for (let k = 0; k < m; k++) {
      const p = (j, rr = r) => [o[0] + rr * Math.cos((TAU * j) / m), o[1] + rr * Math.sin((TAU * j) / m)];
      const [a, b] = f > 0 ? [p(k), p(k + 1)] : [p(k + 1), p(k)];
      tri(out, 'trim', [o[0], o[1], zf], [a[0], a[1], zf], [b[0], b[1], zf], pale);
      if (f > 0) quad4(out, 'trim', [p(k + 1)[0], p(k + 1)[1], zf], [p(k)[0], p(k)[1], zf], [p(k)[0], p(k)[1], z - 0.78], [p(k + 1)[0], p(k + 1)[1], z - 0.78], cream);
      if (L > 1) { const [i, j] = f > 0 ? [p(k, 0.2), p(k + 1, 0.2)] : [p(k + 1, 0.2), p(k, 0.2)]; tri(out, 'accents', [o[0], o[1], zf + f * 0.035], [i[0], i[1], zf + f * 0.035], [j[0], j[1], zf + f * 0.035], shade); }
    }
  }
}

function portico(out, L) {
  const [half, zf] = [11.2, 30.45], step = 4.24;
  const F = facade([AX - half, zf], [1, 0]);
  // Stairs around the three open sides.
  const steps = [2, 4, 9, 9][L];
  for (let k = 0; k <= steps; k++) {
    const g = (2.7 * k) / steps, y = Y.floor - (1.9 * k) / steps;
    abox(out, 'base', [AX - 12 - g, FOOT, 22], [AX + 12 + g, y, 31 + g], k % 2 ? stairs : pale, { bottom: false });
  }
  const zc = 29.6;
  for (let k = 0; k < 6; k++) ionic(out, AX + (k - 2.5) * step, zc, L);
  for (const s of [-1, 1]) ionic(out, AX + s * 2.5 * step, 25.55, Math.min(L, 2));
  // Entablature as a hollow frame would show its ceiling; dentils under the cornice.
  abox(out, 'trim', [AX - half, Y.capital, FRONT - 0.3], [AX + half, Y.cornice, zf], pale);
  abox(out, 'trim', [AX - half - 0.35, Y.cornice, FRONT - 0.3], [AX + half + 0.35, Y.cornice + 0.45, zf + 0.35], cream);
  abox(out, 'trim', [AX - 12.1, Y.cornice + 0.45, FRONT - 0.3], [AX + 12.1, Y.eave, zf + 0.95], pale);
  if (L > 0) fbox(out, 'trim', F, -0.12, 2 * half + 0.12, Y.capital + 0.62, Y.capital + 0.74, 0, 0.12, shade);
  if (L > 1) {
    for (let k = 0; k < 44; k++) { const u = 0.1 + (k * (2 * half - 0.2)) / 44; fbox(out, 'trim', F, u, u + 0.26, Y.cornice + 0.08, Y.cornice + 0.45, 0.3, 0.6, pale, { bottom: true }); }
    fbox(out, 'trim', F, half - 6.4, half + 6.4, Y.capital + 0.86, Y.cornice - 0.08, 0, 0.05, cream);
    inscription(out, F, half, Y.capital + 1, 0.55, 'ATHENEUL ROMAN');
  }
  // Pediment with raking cornice, plain field, griffins and palmette.
  const z1 = zf + 0.95, z0 = FRONT - 6, w = 12.1, [l, r, t] = [[AX - w, Y.eave], [AX + w, Y.eave], [AX, Y.apex]];
  const at = ([x, y], z, dy = 0) => [x, y + dy, z];
  tri(out, 'trim', at(l, zf + 0.05), at(r, zf + 0.05), at([AX, Y.apex - 0.2], zf + 0.05), cream);
  const under = (p) => (p === t ? -0.75 : -0.02);
  for (const [a, b] of [[l, t], [t, r]]) {
    quad4(out, 'trim', at(a, z1, under(a)), at(b, z1, under(b)), at(b, z1, 0.3), at(a, z1, 0.3), pale);
    if (L > 0) quad4(out, 'trim', at(a, zf, under(a)), at(b, zf, under(b)), at(b, z1, under(b)), at(a, z1, under(a)), shade);
    quad4(out, 'roof', at(a, z1, 0.3), at(b, z1, 0.3), at(b, z0, 0.3), at(a, z0, 0.3), wing);
    if (L > 0) { const e = a === l ? l : r, s = a === l ? 1 : -1, q = [at(e, z1, -0.02), at(e, z0, -0.02), at(e, z0, 0.3), at(e, z1, 0.3)]; quad4(out, 'trim', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), pale); }
  }
  if (L > 1) {
    for (const s of [-1, 1]) { const x = AX + s * 11.2; lathe(out, 'metal', [x, zf + 0.2], [[Y.eave + 0.3, 0.6, 0.4], [Y.eave + 0.9, 0.55, 0.4], [Y.eave + 1.4, 0.3, 0.3], [Y.eave + 1.9, 0.38, 0.3], [Y.eave + 2.2, 0.05, 0.05]], 7, lead, { capTop: false }); }
    const c = [AX, Y.apex + 0.25, zf + 0.6]; for (let k = 0; k < 8; k++) { const p = (j) => { const a = (Math.PI * j) / 8, m = j % 2 ? 1.3 : 1.15; return [c[0] + m * Math.cos(a), c[1] + m * Math.sin(a), c[2]]; }; tri(out, 'metal', c, p(k), p(k + 1), k % 2 ? lead : leadPale); tri(out, 'metal', [c[0], c[1], c[2] - 0.1], [...p(k + 1).slice(0, 2), c[2] - 0.1], [...p(k).slice(0, 2), c[2] - 0.1], lead); }
  }
  // Wall behind the columns: three doors, five gold medallions under the ceiling.
  const W = facade([AX, FRONT], [1, 0]);
  if (L > 0) fbox(out, 'trim', W, -10, 10, Y.ledge + 0.1, Y.ledge + 0.5, 0, 0.25, pale);
  for (const u of [-step, 0, step]) {
    pane4(out, 'accents', W, u - 1.15, u + 1.15, Y.floor, 8.4, 0.07, door);
    if (L === 0) continue;
    pane4(out, 'glass', W, u - 0.95, u + 0.95, 6.9, 8.2, 0.12, pane);
    for (const s of [-0.52, 0.52]) pane4(out, 'glass', W, u + s - 0.36, u + s + 0.36, 3.6, 6.4, 0.12, pane);
    if (L > 1) { for (const s of [-1.35, 1.35]) fbox(out, 'trim', W, u + s - 0.2, u + s + 0.2, Y.floor, 8.4, 0, 0.2, cream); fbox(out, 'trim', W, u - 1.6, u + 1.6, 8.4, 8.8, 0, 0.35, pale, { bottom: true }); }
  }
  const n = [6, 8, 16, 20][L];
  for (let k = -2; k <= 2; k++) {
    const disc = (rad, d, slot, color, dy = 0) => { for (let j = 0; j < n; j++) { const p = (i) => W.P(k * step + rad * Math.cos((TAU * i) / n), 12.1 + dy + rad * Math.sin((TAU * i) / n), d); tri(out, slot, W.P(k * step, 12.1 + dy, d), p(j), p(j + 1), color); } };
    if (L > 0) disc(1.25, 0.06, 'accents', shade);
    disc(1, 0.11, 'accents', gold);
    if (L > 1) { disc(0.34, 0.16, 'accents', figure, 0.25); pane4(out, 'accents', W, k * step - 0.5, k * step + 0.5, 11.3, 12.05, 0.15, figure); }
  }
}

function rotunda(out, L) {
  const c = [CX, CZ], bays = 18, n = [18, 18, 36, 54][L], R = 14.6;
  const rot = Math.PI / 2 + Math.PI / 18;
  const turn = (slot, rows, color, options = {}) => lathe(out, slot, c, rows.map(([y, r]) => [y, r, r]), n, color, { capTop: false, rotation: rot, ...options });
  const on = (a, y, r) => [CX + r * Math.sin(a), y, CZ + r * Math.cos(a)];
  turn('wall', [[Y.deck, R], [25.4, R]], stone);
  turn('trim', L === 0 ? [[25.4, R], [26.4, 15.5], [27, 15.5]] : [[25.2, R + 0.12], [25.75, R + 0.12], [25.8, R + 0.35], [26.3, R + 0.4], [26.45, 15.5], [27, 15.5]], pale);
  turn('trim', [[27, 15.5], [27.05, 14.5]], cream);
  if (L > 1) turn('trim', [[19.9, R + 0.02], [19.95, R + 0.3], [20.4, R + 0.3], [20.45, R + 0.02]], pale);
  // Attic band and shallow dome.
  turn('metal', [[27.05, 14.5], [28.1, 14.3]], leadDark);
  const S = L === 0 ? [[28.1, 14.3], [30.9, 11.3], [34, 5]] : [[28.1, 14.3], [29.3, 13.4], [30.9, 11.3], [32.4, 8.7], [34, 5]];
  for (let j = 0; j + 1 < S.length; j++) turn('roof', [S[j], S[j + 1]], j % 2 ? lead : lead);
  if (L > 0) for (let k = 0; k < bays; k++) {
    const a = (TAU * (k + 0.5)) / bays, w = 0.5;
    const rib = (y0, r0, y1, r1, g, color, k0 = w, k1 = w) => quad4(out, 'metal', on(a - k0 / r0, y0 + g, r0 + g * 0.4), on(a + k0 / r0, y0 + g, r0 + g * 0.4), on(a + k1 / r1, y1 + g, r1 + g * 0.4), on(a - k1 / r1, y1 + g, r1 + g * 0.4), color);
    for (let j = 0; j + 1 < S.length; j++) rib(...S[j], ...S[j + 1], 0.18, leadPale, 0.5 - j * 0.06, 0.44 - j * 0.06);
    if (L > 1) {
      // Pedestal with palmette above each pilaster.
      const F = wallFace([on(a - 0.045, 0, 14.75)[0], on(a - 0.045, 0, 14.75)[2]], [on(a + 0.045, 0, 14.75)[0], on(a + 0.045, 0, 14.75)[2]]);
      fbox(out, 'metal', F, 0, F.length, 27, 28.7, -0.8, 0.1, leadPale);
    }
  }
  for (let k = 0; k < bays; k++) {
    const mid = (TAU * k) / bays, a = mid + Math.PI / bays;
    if (L > 0) {
      const F = wallFace([on(a - 0.05, 0, R)[0], on(a - 0.05, 0, R)[2]], [on(a + 0.05, 0, R)[0], on(a + 0.05, 0, R)[2]]);
      if (L === 1) pane4(out, 'trim', F, 0, F.length, 20, 25.3, 0.2, pale);
      else {
        fbox(out, 'trim', F, 0, F.length, 20.4, 24.4, -0.1, 0.32, pale); fbox(out, 'trim', F, -0.12, F.length + 0.12, 24.4, 25.2, -0.1, 0.46, shade, { bottom: true });
        fbox(out, 'trim', F, -0.1, F.length + 0.1, 25.2, 26.45, 0, 0.62, pale, { bottom: true });
      }
    }
    // Lyre window: wreath, dark glass and the instrument.
    const h = Math.cos(Math.PI / bays) * R, G = wallFace([on(mid - 0.12, 0, h / Math.cos(0.12))[0], on(mid - 0.12, 0, h / Math.cos(0.12))[2]], [on(mid + 0.12, 0, h / Math.cos(0.12))[0], on(mid + 0.12, 0, h / Math.cos(0.12))[2]]);
    const u0 = G.length / 2, m = [6, 8, 14, 20][L], y0 = 22.9;
    const disc = (rad, d, slot, color) => { for (let j = 0; j < m; j++) { const p = (i) => G.P(u0 + rad * Math.cos((TAU * i) / m), y0 + rad * Math.sin((TAU * i) / m), d); tri(out, slot, G.P(u0, y0, d), p(j), p(j + 1), color); } };
    const lift = L < 2 ? 0.07 : 0.14;
    if (L > 0) disc(1.5, lift, 'trim', pale);
    if (L > 1) disc(1.32, lift + 0.05, 'metal', leadPale);
    disc(1.12, lift + 0.1, 'glass', pane);
    if (L > 1) {
      for (const s of [-1, 1]) for (const [x0, a0, x1, a1] of [[0.12, -0.75, 0.55, -0.2], [0.55, -0.2, 0.3, 0.35], [0.3, 0.35, 0.48, 0.72]]) {
        const p = (x, y) => G.P(u0 + s * x, y0 + y, lift + 0.15), q = [p(x0 - 0.07, a0), p(x0 + 0.07, a0), p(x1 + 0.07, a1), p(x1 - 0.07, a1)];
        quad4(out, 'metal', ...(s > 0 ? q : q.toReversed()), leadPale);
      }
      pane4(out, 'metal', G, u0 - 0.42, u0 + 0.42, y0 + 0.42, y0 + 0.54, lift + 0.18, leadPale); pane4(out, 'metal', G, u0 - 0.3, u0 + 0.3, y0 - 0.85, y0 - 0.68, lift + 0.18, leadPale);
      if (L > 2) for (const x of [-0.18, 0, 0.18]) pane4(out, 'metal', G, u0 + x - 0.02, u0 + x + 0.02, y0 - 0.7, y0 + 0.45, lift + 0.13, leadPale);
    }
  }
  // Crown, sculpted cone and lantern.
  const m = [9, 18, 36, 36][L], spin = (slot, rows, color, sides = m) => lathe(out, slot, c, rows.map(([y, r]) => [y, r, r]), sides, color, { capTop: false });
  if (L === 0) spin('metal', [[33.8, 4.7], [35.4, 5.3], [35.7, 4.4], [37.6, 1.7], [39.3, 0.5], [41.4, 0]], leadDark);
  else {
    spin('metal', [[33.8, 4.7], [34.3, 4.75], [34.4, 5.05], [34.9, 5.05], [35, 5.3], [35.4, 5.35], [35.6, 4.6]], leadDark);
    spin('metal', [[35.6, 4.6], [36.1, 3.6], [36.9, 2.6], [37.2, 1.9]], lead);
    if (L > 1) for (let k = 0; k < 18; k++) { const a = (TAU * k) / 18, F = wallFace([on(a - 0.05, 0, 5.1)[0], on(a - 0.05, 0, 5.1)[2]], [on(a + 0.05, 0, 5.1)[0], on(a + 0.05, 0, 5.1)[2]]); fbox(out, 'metal', F, 0, F.length, 35.3, 36, -0.35, 0.2, lead); }
    spin('metal', [[37.1, 1.5], [37.5, 2], [38, 1.75], [38.4, 0.9], [38.6, 0.75]], lead, L === 1 ? 8 : 10);
    if (L > 1) for (let k = 0; k < 8; k++) { const a = (TAU * k) / 8; lathe(out, 'metal', [CX + 1.75 * Math.sin(a), CZ + 1.75 * Math.cos(a)], [[36.8, 0.3, 0.3], [37.6, 0.42, 0.42], [38.3, 0.12, 0.12]], 5, leadPale, { capTop: false }); }
    spin('glass', [[38.6, 0.45], [39.6, 0.45]], pane, 8); spin('metal', [[39.6, 0.62], [39.8, 0.6], [40.2, 0.16], [41.4, 0]], leadDark, 8);
  }
}

/** Round stair turrets between portico and drum. */
function turrets(out, L) {
  for (const x of [CX - 10.3, CX + 10.3]) {
    const c = [x, 20.3], n = [8, 12, 20, 28][L], r = 4.2, row = (y, q) => [y, q, q];
    lathe(out, 'wall', c, [row(Y.deck, r), row(18.6, r)], n, stone, { capTop: false });
    lathe(out, 'trim', c, L === 0 ? [row(18.6, r + 0.3), row(19.2, r + 0.3)] : [row(18.6, r), row(18.75, r + 0.4), row(19.2, r + 0.4)], n, pale, { capTop: false });
    lathe(out, 'roof', c, [row(19.2, r + (L === 0 ? 0.3 : 0.4)), row(20.1, 0.02)], n, lead);
    if (L > 1) for (let k = 0; k < 12; k++) {
      const a = (TAU * k) / 12, p = (e, q) => [x + q * Math.sin(a + e), c[1] + q * Math.cos(a + e)], F = wallFace(p(-0.09, r + 0.05), p(0.09, r + 0.05));
      pane4(out, 'glass', F, 0, F.length, 16.9, 18.1, 0.03, pane);
    }
  }
}

function build(out, L) {
  body(out, L);
  portico(out, L);
  turrets(out, L);
  rotunda(out, L);
}
const make = (L) => layered((out) => build(out, L));
export const buildSkyline = make(0);
export const buildDistrict = make(1);
export const buildStreet = make(2);
export const buildCloseup = make(3);
