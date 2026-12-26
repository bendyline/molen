/**
 * Ahmed Adnan Saygun Arts Center. Plan from the mapped outline; heights and parts from two open aerial photographs.
 * +Z faces Mithatpaşa Caddesi, +X is the west side. From the street: a round stair court, a raised promenade with two
 * stone kiosks, a round terrace under an open ring beam, a curved wall with a flat canopy, and the drum of the main hall
 * rising from a second ring, with its stage house and the office wing behind.
 */
import {
  abox,
  extrude,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.92 },
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.88 },
  paving: { graph: 'stone_limestone', slot: 'trim', roughness: 0.9 },
  roof: { graph: 'gravel', slot: 'roof', roughness: 0.95 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.12 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.3, metallic: 0.1 },
};
const wall = rgb('dccbb0');
const light = rgb('e6d8c0');
const paving = rgb('d9c9b0');
const gravel = rgb('b7a894');
const slab = rgb('aba799');
const shade = rgb('6b675d');
const grey = rgb('a5a49b');
const slate = rgb('6f716d');
const pane = rgb('47555a');
const skylight = rgb('b9c2c1');
const leaf = rgb('5f7146');

/** Height of the promenade deck; the street floor under it follows the open terrain. */
const D = 1.5;
const FOOT = -4.1;
const ring = [1.2, -38.65];
const hall = [-3.22, -108.05];
const drum = [-2.6, -107.6];
const deg = Math.PI / 180;
const at = ([cx, cz], r, a) => [cx + r * Math.sin(a), cz + r * Math.cos(a)];
const P = ([x, z], y) => [x, y, z];
const arcPoints = (c, r, a, b, n) =>
  Array.from({ length: n + 1 }, (_, i) => at(c, r, a + ((b - a) * i) / n));

/** Curved solid between two radii. Angles run from +Z towards +X; the ends are closed unless it is a full circle. */
function curved(out, slot, c, r0, r1, y0, y1, a, b, n, color, { inner = true, bottom = true, top = color } = {}) {
  for (let i = 0; i < n; i++) {
    const s = a + ((b - a) * i) / n;
    const t = a + ((b - a) * (i + 1)) / n;
    const [o, O, j, J] = [at(c, r1, s), at(c, r1, t), at(c, r0, s), at(c, r0, t)];
    quad4(out, slot, P(o, y0), P(O, y0), P(O, y1), P(o, y1), color);
    if (inner) quad4(out, slot, P(J, y0), P(j, y0), P(j, y1), P(J, y1), color);
    quad4(out, slot, P(o, y1), P(O, y1), P(J, y1), P(j, y1), top);
    if (bottom) quad4(out, slot, P(O, y0), P(o, y0), P(j, y0), P(J, y0), color);
  }
  if (b - a > 359 * deg) return;
  for (const [angle, side] of [[a, -1], [b, 1]]) {
    const [o, j] = [at(c, r1, angle), at(c, r0, angle)];
    const q = [P(o, y0), P(j, y0), P(j, y1), P(o, y1)];
    if (side > 0) quad4(out, slot, ...q, color);
    else quad4(out, slot, q[1], q[0], q[3], q[2], color);
  }
}
const circle = (c, r, n) => arcPoints(c, r, 0, 360 * deg, n).slice(0, n);
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** A window or door a hand's width in front of its wall. */
function pane4(out, F, u, y, w, h, color = pane, d = 0.05) {
  quad4(out, 'glass', F.P(u - w / 2, y, d), F.P(u + w / 2, y, d), F.P(u + w / 2, y + h, d), F.P(u - w / 2, y + h, d), color);
}

/** The stair court at the street: a low floor, a curved ramp on the west, an open pergola on the east. */
function court(out, L) {
  const c = [2.4, 65.2];
  const n = [8, 20, 32, 44][L];
  const floor = 0.25;
  extrude(out, 'paving', circle(c, 11.3, n), FOOT, floor, paving, { slot: 'paving' });
  // Stair from the court up to the promenade.
  const steps = [1, 4, 9, 9][L];
  for (let i = 0; i < steps; i++) {
    const y = floor + ((D - floor) * (i + 1)) / steps;
    const z = 58.6 - (i * 5.6) / steps;
    abox(out, 'paving', [-3.9, FOOT, 52.9], [4.9, y, z], i % 2 ? light : paving, { bottom: false });
  }
  // Ramp climbing around the west side.
  const parts = [3, 10, 16, 20][L];
  const [a0, a1] = [28 * deg, 158 * deg];
  for (let i = 0; i < parts; i++) {
    const s = a0 + ((a1 - a0) * i) / parts;
    const t = a0 + ((a1 - a0) * (i + 1)) / parts;
    const [y, Y] = [i, i + 1].map((k) => 0.35 + ((D - 0.35) * k) / parts);
    const [o, O, j, J] = [at(c, 11.6, s), at(c, 11.6, t), at(c, 8.7, s), at(c, 8.7, t)];
    quad4(out, 'paving', P(o, y), P(O, Y), P(J, Y), P(j, y), light);
    quad4(out, 'stone', P(o, FOOT), P(O, FOOT), P(O, Y), P(o, y), wall);
    quad4(out, 'stone', P(J, floor), P(j, floor), P(j, y), P(J, Y), wall);
    if (i === 0) quad4(out, 'stone', P(j, floor), P(o, floor), P(o, y), P(j, y), wall);
  }
  // Two or three low steps towards the pavement.
  for (const [k, z] of [[0, 78.6], [1, 77.7], [2, 76.8]])
    if (L > 0 || k === 0)
      abox(out, 'paving', [-1.4, FOOT, 73.5], [8.4, 0.25 - 0.17 * (3 - k) + 0.05, z], k % 2 ? light : paving, { bottom: false });
  if (L === 0) return;
  // Pergola: posts, two curved rails and radial slats.
  const [p0, p1] = [-150 * deg, -38 * deg];
  const m = [0, 7, 14, 18][L];
  for (const r of [8.9, 11.3]) curved(out, 'stone', c, r - 0.16, r + 0.16, 2.7, 3.05, p0, p1, m, light);
  for (let i = 0; i <= 5; i++)
    for (const r of [8.9, 11.3]) {
      const [x, z] = at(c, r, p0 + ((p1 - p0) * (i + 0.15)) / 5.3);
      abox(out, 'stone', [x - 0.15, floor - 0.6, z - 0.15], [x + 0.15, 2.7, z + 0.15], wall, { bottom: false });
    }
  if (L < 2) return;
  for (let i = 0; i <= m; i++) {
    const a = p0 + ((p1 - p0) * (i + 0.2)) / (m + 0.4);
    beam(out, 'stone', P(at(c, 8.4, a), 3.16), P(at(c, 11.8, a), 3.16), 0.2, 0.2, light);
  }
  for (const [a, r] of [[-70 * deg, 6.6], [100 * deg, 6.6]]) {
    const [x, z] = at(c, r, a);
    abox(out, 'paving', [x - 1.7, 0, z - 2.4], [x + 1.7, 0.62, z + 2.4], leaf, { bottom: false });
  }
}

function kiosk(out, x, z, w, d, h, L, doors = 1) {
  const [x0, x1, z0, z1] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2];
  if (L < 2) {
    abox(out, 'stone', [x0, D - 0.1, z0], [x1, D + h, z1], wall, { bottom: false });
    return;
  }
  // Open top: a parapet around a sunken roof.
  extrude(out, 'stone', rect(x0, z0, x1, z1), D - 0.1, D + h, wall, { holes: [rect(x0 + 0.7, z0 + 0.7, x1 - 0.7, z1 - 0.7)], topSlot: 'paving', topColor: light });
  quad4(out, 'roof', [x0 + 0.7, D + h - 0.9, z1 - 0.7], [x1 - 0.7, D + h - 0.9, z1 - 0.7], [x1 - 0.7, D + h - 0.9, z0 + 0.7], [x0 + 0.7, D + h - 0.9, z0 + 0.7], shade);
  const front = wallFace([x0, z1], [x1, z1]);
  if (doors) pane4(out, front, w * 0.3, D, 1, 2.2, rgb('b59b72'));
  const west = wallFace([x1, z1], [x1, z0]);
  pane4(out, west, d * 0.3, D + 0.2, 1.1, 2.1, shade);
}

/** Raised promenade: slabs on columns over the car park, with light wells cut beside the walkway. */
function promenade(out, L) {
  const wells = L === 0 ? [] : [rect(-10.2, 6.4, -5, 14.6), rect(4.9, 6.4, 10.1, 14.6), rect(-10.2, 28, -5, 33.2), rect(4.9, 28, 10.1, 33.2)];
  const outline = [[-6.98, -11], [6.93, -11], [6.79, 0], [15.21, 0], [15.21, 36.4], [5.4, 36.4], [5.3, 53.4], [-4.3, 53.4], [-4, 36.4], [-15.91, 36.4], [-15.91, 0], [-7, 0]];
  extrude(out, 'base', outline, D - 0.7, D, slab, { holes: wells, bottom: true, topSlot: 'paving', topColor: paving });
  // The shaded car park: a recessed core carries the slab down to the ground.
  for (const [x0, z0, x1, z1] of [[-4.6, -11, 4.5, 53], [-13.2, 15.6, -4.6, 27], [4.5, 15.6, 12.6, 27]])
    abox(out, 'base', [x0, FOOT, z0], [x1, D - 0.7, z1], shade, { bottom: false });
  if (L > 0)
    for (const x of [-15.4, 14.7])
      for (const z of [0.6, 9.4, 18.2, 27, 35.8])
        abox(out, 'base', [x - 0.25, FOOT, z - 0.25], [x + 0.25, D - 0.7, z + 0.25], slab, { bottom: false });
  kiosk(out, -11.2, 22, 6.2, 7, 6.2, L);
  kiosk(out, 9.9, 22, 6.2, 7, 6.2, L);
  if (L < 2) return;
  // Railings along the deck and the wells.
  const rail = (a, b) => {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4));
    beam(out, 'metal', P(a, D + 1.05), P(b, D + 1.05), 0.08, 0.08, grey);
    if (L > 2) beam(out, 'metal', P(a, D + 0.55), P(b, D + 0.55), 0.05, 0.05, grey);
    for (let i = 0; i <= n; i++) {
      const [x, z] = [0, 1].map((k) => a[k] + ((b[k] - a[k]) * i) / n);
      abox(out, 'metal', [x - 0.04, D - 0.02, z - 0.04], [x + 0.04, D + 1.05, z + 0.04], grey, { bottom: false });
    }
  };
  rail([-15.7, 0.3], [-15.7, 36.2]);
  rail([-15.7, 36.2], [-4.3, 36.2]);
  rail([-4.2, 36.4], [-4.2, 53]);
  rail([15, 0.3], [15, 36.2]);
  rail([5.6, 36.2], [15, 36.2]);
  rail([5.1, 36.4], [5.1, 53]);
  for (const w of wells) for (let i = 0; i < 4; i++) rail(w[i], w[(i + 1) % 4]);
}

/** Round terrace under the open ring beam. */
function terrace(out, L) {
  const n = [14, 28, 50, 75][L];
  const well = rect(-5.6, -26.6, 1.8, -21.4);
  extrude(out, 'base', circle(ring, 28.9, n), D - 0.7, D, slab, { bottom: true, holes: L > 1 ? [well] : [], topSlot: 'paving', topColor: paving });
  if (L > 1) extrude(out, 'base', rect(-5.8, -26.8, 2, -21.2), FOOT, D - 1.6, shade);
  extrude(out, 'base', circle(ring, 23.5, L === 0 ? 8 : 24), FOOT, D - 0.7, shade, { top: false });
  // Ring beam, solid along the canal side, on square posts elsewhere.
  const [top, low] = [D + 4.5, D + 3.35];
  const [from, to] = [-122 * deg, 124 * deg];
  curved(out, 'stone', ring, 27.95, 29.1, low, top, from, to, [11, 28, 50, 75][L], wall, { top: light, bottom: L > 0 });
  curved(out, 'stone', ring, 28.1, 28.95, D, low, from, -56 * deg, [2, 6, 12, 18][L], wall, { bottom: false });
  if (L === 0) {
    for (const a of [-34, 34, 78, 113]) {
      const [x, z] = at(ring, 28.5, a * deg);
      abox(out, 'stone', [x - 0.6, D, z - 0.6], [x + 0.6, low, z + 0.6], wall, { bottom: false });
    }
  } else {
    const N = 25;
    for (let i = 0; i < N; i++) {
      const a = -180 + ((i + 0.5) * 360) / N;
      const angle = a * deg;
      if (a > -56 && a < 123 && Math.abs(a) > 6)
        curved(out, 'stone', ring, 28.1, 28.95, D, low, angle - 0.75 * deg, angle + 0.75 * deg, 1, wall, { bottom: false });
      const [x, z] = at(ring, 28.3, angle);
      abox(out, 'base', [x - 0.24, FOOT, z - 0.24], [x + 0.24, D - 0.7, z + 0.24], slab, { bottom: false });
    }
  }
  kiosk(out, -9.6, -24, 7, 6, 4.4, L, 0);
  kiosk(out, 11, -24, 7, 6, 4.4, L, 0);
}

/** Curved stone wall with the glazed lobby and the canopy in front, and the low block behind it. */
function entrance(out, L) {
  const c = [0.4, -30.9];
  const R = 32.6;
  const half = 46 * deg;
  const n = [5, 14, 24, 36][L];
  const back = (a) => 180 * deg - a;
  const top = D + 13.2;
  const roof = D + 11.7;
  curved(out, 'stone', c, R, R + 0.9, FOOT, top, back(half), back(-half), n, wall, { bottom: false, top: light });
  // Low block: its front follows the wall.
  const front = arcPoints(c, R + 0.85, back(half), back(-half), n);
  const [west, east] = [front[0], front.at(-1)];
  extrude(out, 'stone', [...front, [east[0] - 0.05, -60.1], [-28.85, -60.1], [-28.9, -79.7], [24.3, -79.7], [24.3, -60.1], [west[0] + 0.05, -60.1]], FOOT, roof, wall, { topSlot: 'roof', topColor: gravel });
  extrude(out, 'stone', [[-21, -79.5], [16.1, -79.5], [16.1, -86], [-21, -86]], FOOT, roof - 1.2, wall, { topSlot: 'roof', topColor: gravel });
  // Louvred roof light above the foyer.
  abox(out, 'metal', [-13.6, roof - 0.1, -75.4], [13.2, roof + 0.5, -70.2], skylight, { bottom: false });
  if (L > 1) for (let i = 0; i <= 11; i++) abox(out, 'metal', [-13.6 + i * 2.43 - 0.09, roof + 0.4, -75.5], [-13.6 + i * 2.43 + 0.09, roof + 0.62, -70.1], grey, { bottom: false });
  // Openings at both ends of the wall, in two rows.
  if (L > 0)
    for (const side of [-1, 1])
      for (const a of [41.5, 36.5])
        for (const [y, h] of [[0, 3.4], [4.6, 3.2]]) {
          const [p, q] = [a + 1.05, a - 1.05].map((v) => at(c, R - 0.05, back(side * v * deg)));
          const [l, r] = side > 0 ? [q, p] : [p, q];
          const F = wallFace(r, l);
          quad4(out, 'glass', F.P(0, D + y, 0), F.P(F.length, D + y, 0), F.P(F.length, D + y + h, 0), F.P(0, D + y + h, 0), slate);
        }
  // Lobby front: a lower wall that bulges towards the terrace, with glazed doors in the middle.
  const lobby = [0.4, -76];
  const m = [4, 8, 16, 22][L];
  const w = 40 * deg;
  curved(out, 'stone', lobby, L === 0 ? 14 : 9, 19.4, D, D + 4.6, -w, w, m, wall, { inner: false, bottom: false, top: gravel });
  const doors = L === 0 ? 1 : 6;
  for (let i = 0; i < doors; i++) {
    const [a, b] = [i, i + 1].map((k) => at(lobby, 19.46, (-17 + (34 * k) / doors) * deg));
    const F = wallFace(a, b);
    pane4(out, F, F.length / 2, D, F.length * (L === 0 ? 1 : 0.94), 3.3);
  }
  if (L > 0)
    for (const a of [-33, -25, 25, 33]) {
      const F = wallFace(at(lobby, 19.44, (a - 2.4) * deg), at(lobby, 19.44, (a + 2.4) * deg));
      pane4(out, F, F.length / 2, D + 1.1, F.length, 1.5);
    }
  // Canopy: a flat metal slab, straight in front and following the wall behind, hung from two round columns.
  const back2 = arcPoints(c, R - 1.6, back(31 * deg), back(-31 * deg), [5, 8, 14, 20][L]);
  const y = D + 6.6;
  extrude(out, 'metal', [[-18.4, -50.6], [19.2, -50.6], ...back2], y, y + 0.75, grey, { bottom: true, topColor: slate });
  const sides = [6, 10, 16, 20][L];
  for (const x of [-11.2, 12]) {
    if (L === 0) abox(out, 'metal', [x - 0.55, D, -54.1], [x + 0.55, D + 11.8, -53.1], grey, { bottom: false });
    else tube(out, 'metal', [x, D - 0.05, -53.6], [x, D + 11.8, -53.6], 0.62, grey, sides);
    if (L > 1)
      for (const [dx, dz] of [[-6.4, 2.4], [6.4, 2.4], [-5, -5.6], [5, -5.6]])
        beam(out, 'metal', [x, D + 11.4, -53.6], [x + dx, y + 0.72, -53.6 + dz], 0.07, 0.07, grey);
  }
}

/** Main hall: the ring building, the raised drum, the stage house and the office wing at the back. */
function mainHall(out, L) {
  const n = [14, 28, 48, 72][L];
  const full = [0, 360 * deg];
  const top = D + 11.3;
  const wallTop = L === 0 ? D + 9.95 : D + 9;
  curved(out, 'stone', hall, 26, 29.3, FOOT, wallTop, ...full, n, wall, { inner: false, bottom: false, top: gravel });
  extrude(out, 'roof', circle(hall, 26.2, n), wallTop - 0.2, D + (L === 0 ? 10.2 : 9.7), gravel, { top: true });
  curved(out, 'stone', hall, 28.7, 30.1, top - 1.35, top, ...full, n, wall, { top: light });
  if (L > 0)
    for (let i = 0; i < 24; i++) {
      const a = (i + 0.5) * 15 * deg;
      curved(out, 'stone', hall, 28.75, 29.25, wallTop - 0.05, top - 1.3, a - 0.8 * deg, a + 0.8 * deg, 1, wall, { bottom: false });
    }
  // Middle roof between the entrance block and the stage house.
  const mid = D + 12;
  extrude(out, 'stone', [[-19, -132], [13.8, -132], [13.8, -84.2], [8, -82.6], [-2.6, -81.9], [-13.2, -82.6], [-19, -84.2]], D + 8, mid, wall, { topSlot: 'roof', topColor: gravel });
  // Drum with a low parapet.
  const [r, crown] = [15.9, D + 24.9];
  const s = [16, 32, 56, 80][L];
  curved(out, 'stone', drum, r - 0.55, r, mid - 0.2, crown, ...full, s, wall, { bottom: false, top: light });
  extrude(out, 'roof', circle(drum, r - 0.5, s), crown - 1.4, crown - 0.75, gravel);
  // Stage house.
  extrude(out, 'stone', rect(-15.4, -132.3, 9.6, -112), mid - 2.4, D + 18.3, wall, { holes: [], topSlot: 'roof', topColor: gravel });
  if (L > 0) {
    // Foyer glazing and small windows between the block and the office wing.
    const step = 360 / n;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * step + 180) % 360 - 180;
      const F = wallFace(at(hall, 29.3, (a - step / 2) * deg), at(hall, 29.3, (a + step / 2) * deg));
      const m = Math.abs(a);
      if (m > 32 && m < 74) {
        const x = (a > 0 ? a - 32 : a + 74) % 21;
        if (x < 15) pane4(out, F, F.length / 2, D + 0.1, F.length * 0.93, 8.3);
      } else if (m >= 74 && m < 128 && (L < 2 || i % 2 === 0)) for (const y of [0.8, 5]) pane4(out, F, F.length / 2, D + y, 1.15, 1.3);
    }
    // Sun-shade slats between the ring and the middle roof.
    const gap = L === 1 ? 2.9 : 1.25;
    for (const [z0, z1] of [[-128, -118], [-114, -108], [-97, -88]])
      for (let z = z0; z <= z1; z += gap) {
        const reach = Math.sqrt(28.8 ** 2 - (z - hall[1]) ** 2);
        for (const [x0, x1] of [[hall[0] - reach, -20.6], [15.4, hall[0] + reach]])
          if (x1 - x0 > 1.5) {
            const [u, v] = x0 < -10 ? [x0, Math.min(x1, x0 + 9.5)] : [Math.max(x0, x1 - 9.5), x1];
            abox(out, 'stone', [u, top - 0.55, z - 0.2], [v, top - 0.2, z + 0.2], light);
          }
      }
  }
}

function officeWing(out, L) {
  const roof = D + 9.9;
  const low = D + 5.2;
  const z0 = -151.4;
  // Main volume with a recessed upper terrace, and one lower wing on either side.
  extrude(out, 'stone', [[-14.2, z0], [-9.4, z0], [-9.4, z0 + 7.4], [13.4, z0 + 7.4], [13.4, z0], [18.8, z0], [18.8, -121], [-14.2, -121]], FOOT, roof, wall, { topSlot: 'roof', topColor: gravel });
  abox(out, 'stone', [-9.4, FOOT, z0], [13.4, low, z0 + 7.5], wall, { bottom: false });
  extrude(out, 'stone', [[-23.55, -152.6], [-14.2, -152.4], [-14.2, -122], [-23.9, -122]], FOOT, low, wall, { topSlot: 'roof', topColor: gravel });
  extrude(out, 'stone', [[18.8, -151.2], [23.95, -151], [22.95, -122.6], [18.8, -122.6]], FOOT, low, wall, { topSlot: 'roof', topColor: gravel });
  extrude(out, 'stone', [[18.8, -146], [22.6, -146], [22.6, -134], [18.8, -134]], low - 0.1, low + 3.6, wall, { topSlot: 'roof', topColor: gravel });
  // Metal edge of the terrace and the bowed stone bay below it.
  abox(out, 'metal', [-9.7, low - 0.5, z0 - 0.75], [13.7, low + 0.75, z0 + 0.1], slate);
  const bay = [2, z0 + 9.6];
  if (L > 0) curved(out, 'stone', bay, 4, 12.2, FOOT, low - 1.6, 180 * deg - 33 * deg, 180 * deg + 33 * deg, [3, 6, 10, 14][L], light, { inner: false, bottom: false });
  if (L === 0) return;
  const south = (x0, x1, z) => wallFace([x1, z], [x0, z]);
  const rear = south(-14.2, 18.8, z0);
  const terraceBack = south(-9.4, 13.4, z0 + 7.4);
  for (const u of [2, 5.8, 9.6, 13.4, 17.2, 21]) pane4(out, terraceBack, u, low + 0.3, 2.3, 2.7);
  for (const y of [-1.4, 2.1])
    for (const u of [1.4, 4.1, 7.4, 10.2, 24.4, 27.2, 29.6, 31.7]) pane4(out, rear, u, D + y, 1.1, 1.15);
  for (const u of [1.6, 4.2, 29.8, 31.7]) pane4(out, rear, u, D + 6.6, 1.1, 1.3);
  for (const F of [south(18.8, 23.95, -151.1), south(-23.55, -14.2, -152.5)]) for (const u of [1.4, 3.9]) for (const y of [-1.4, 2.1]) pane4(out, F, u, D + y, 1.1, 1.15, pane, 0.16);
  for (const [a, b] of [[[22.95, -122.6], [23.95, -151]], [[-23.55, -152.6], [-23.9, -122]]]) {
    const F = wallFace(b, a);
    const G = F.normal[0] * (a[0] > 0 ? 1 : -1) > 0 ? F : wallFace(a, b);
    for (let u = 3; u < G.length - 1; u += 3.7) for (const y of [-1.4, 2.1]) pane4(out, G, u, D + y, 1.1, 1.15);
  }
  // Pergola over the terrace: fins from the back wall to a front beam on posts.
  const beams = L === 1 ? 6 : 10;
  abox(out, 'stone', [-9.4, roof - 0.75, z0 + 0.1], [13.4, roof - 0.15, z0 + 0.75], light);
  for (let i = 0; i < beams; i++) {
    const x = -9.4 + (22.8 * (i + 0.5)) / beams;
    abox(out, 'stone', [x - 0.22, roof - 0.7, z0 + 0.7], [x + 0.22, roof - 0.1, z0 + 7.45], light);
  }
  for (const x of [-5.4, -0.8, 3.8, 8.4]) abox(out, 'stone', [x - 0.35, low - 0.05, z0 + 0.15], [x + 0.35, roof - 0.7, z0 + 0.7], light, { bottom: false });
  const bowWindows = L === 1 ? 2 : 4;
  for (let i = 0; i < bowWindows; i++) {
    const a = 180 + (i - (bowWindows - 1) / 2) * 13;
    const F = wallFace(at(bay, 12.26, (a - 3) * deg), at(bay, 12.26, (a + 3) * deg));
    pane4(out, F, F.length / 2, D - 0.9, F.length, 1.1);
  }
}

function build(out, L) {
  court(out, L);
  promenade(out, L);
  terrace(out, L);
  entrance(out, L);
  mainHall(out, L);
  officeWing(out, L);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
