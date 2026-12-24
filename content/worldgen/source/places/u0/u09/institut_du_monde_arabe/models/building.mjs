/**
 * The Institut du monde arabe, Paris (Jean Nouvel, Architecture-Studio, Pierre Soria and Gilbert Lezenes, 1987): two
 * blades of glass and aluminium beside the Seine. The straight south wing carries 240 metal screens, ten rows of
 * twenty-four, whose shutters open and close like a camera's; the north wing curves with the quay behind fine horizontal
 * louvres; a narrow cleft between them leads to a square inner court, and a concrete core closes the east end.
 *
 * Frame (footprint.json): +X runs southeast along the wings, +Z looks over the paved square to the south, -Z to the
 * river. Plan: the mapped outline; heights: national LiDAR (wings 32.2 and 26.2 m, court floor 11.6 m). The painted
 * calligraphy on the core is a modern work of art and is left out. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
export const surfaces = {
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.45, metallic: 0.35 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.15 },
  marble: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const ALU = rgb('bcc3c6'),
  STEEL = rgb('9aa3a8'),
  PANE = rgb('8fa5b3'),
  NORTH = rgb('4e5d68'),
  HAZE = rgb('576570'),
  LOUVRE = rgb('818c93'),
  MULLION = rgb('66747e'),
  CLEAR = rgb('7f949e'),
  DARK = rgb('2c353b'),
  CONCRETE = rgb('aeada8'),
  ROOF = rgb('a3a7a8'),
  WHITE = rgb('e4e3de');

const SOUTH = [[-43.3, 15], [28.1, 17.1]];
const NORTH_LINE = [[28, -17.9], [13, -18.07], [6.5, -17.8], [-4.4, -16.35], [-11.5, -14.45], [-17.7, -11.6], [-25, -7.2], [-33, -1.9]];
const [TOP, LOW] = [32.2, 26.2];

/** The screen of 240 shutters on the south front. */
function screens(out, detail) {
  const F = wallFace(...SOUTH),
    [cols, rows] = [24, 10],
    [y0, y1] = [3, 31.9],
    w = F.length / cols,
    h = (y1 - y0) / rows;
  flat(out, 'glass', F, 0, F.length, y0, y1, 0.06, PANE);
  const t = detail > 1 ? 0.07 : 0.22;
  const v = (u, d = 0.14) => (detail > 2 ? stud(out, 'metal', F, u - t, u + t, y0, y1, 0.06, d, ALU) : flat(out, 'metal', F, u - t, u + t, y0, y1, d, ALU));
  const l = (y, d = 0.16) => (detail > 2 ? stud(out, 'metal', F, 0, F.length, y - t, y + t, 0.06, d, ALU, { bottom: true }) : flat(out, 'metal', F, 0, F.length, y - t, y + t, d, ALU));
  for (const i of range(cols + 1)) {
    const u = Math.min(F.length - t, Math.max(t, i * w));
    if (detail < 2) v(u);
    else for (const s of [-1, 1]) v(Math.min(F.length - t, Math.max(t, u + s * 0.32)));
  }
  for (const j of range(rows + 1)) {
    const y = y0 + j * h;
    if (detail < 2) l(Math.min(y1 - t, Math.max(y0 + t, y)));
    else for (const s of [-1, 1]) l(Math.min(y1 - t, Math.max(y0 + t, y + s * 0.3)));
  }
  if (!detail) return;
  for (const i of range(cols)) for (const j of range(rows)) {
    const [u, y] = [(i + 0.5) * w, y0 + (j + 0.5) * h],
      q = 0.78,
      dot = (x, z, r, n, d = 0.13) => {
        const p = range(n).map((k) => { const a = (2 * Math.PI * (k + 0.5)) / n; return F.P(u + x + Math.cos(a) * r, y + z + Math.sin(a) * r, d); });
        fan(out, 'glass', p, DARK);
      };
    if (detail < 2) { flat(out, 'glass', F, u - 0.62, u + 0.62, y - 0.62, y + 0.62, 0.12, NORTH); continue; }
    flat(out, 'metal', F, u - q, u + q, y - q, y + q, 0.1, (i * 7 + j * 5) % 11 === 0 ? CLEAR : ALU);
    dot(0, 0, detail > 2 ? 0.24 : 0.32, detail > 2 ? 8 : 6);
    if (detail < 3) { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) dot(a * 0.52, b * 0.52, 0.16, 4); continue; }
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) dot(a * 0.58, b * 0.58, 0.14, 6);
    for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) for (const s of [-1, 1]) dot(a * 0.58 + b * s * 0.2, b * 0.58 + a * s * 0.2, 0.09, 4);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) dot(a * 0.33, b * 0.33, 0.07, 4);
    // The small square lights in the corners of the frame.
    for (const s of [-1, 1]) {
      flat(out, 'metal', F, u + s * 1.04 - 0.05, u + s * 1.04 + 0.05, y - 1.12, y + 1.12, 0.12, STEEL);
      flat(out, 'metal', F, u - 1.09, u + 1.09, y + s * 1.0 - 0.05, y + s * 1.0 + 0.05, 0.12, STEEL);
    }
  }
}

/** A glazed wall ruled by mullions and floors. */
function curtain(out, F, a, b, y0, y1, detail, { floor = 3.25, bay = 1.6, glass = CLEAR, d = 0.05, slot = 'glass' } = {}) {
  flat(out, slot, F, a, b, y0, y1, d, glass);
  const floors = Math.max(1, Math.round((y1 - y0) / floor));
  for (const j of range(floors + 1)) {
    const y = y0 + ((y1 - y0) * j) / floors;
    flat(out, 'metal', F, a, b, Math.max(y0, y - 0.18), Math.min(y1, y + 0.18), d + 0.12, ALU);
  }
  if (!detail) return;
  const n = Math.max(1, Math.round((b - a) / (detail > 1 ? bay : bay * 2.5)));
  for (const i of range(n + 1)) {
    const u = Math.min(b - 0.06, Math.max(a + 0.06, a + ((b - a) * i) / n));
    flat(out, 'metal', F, u - (detail > 1 ? 0.06 : 0.1), u + (detail > 1 ? 0.06 : 0.1), y0, y1, d + 0.09, STEEL);
  }
}

/**
 * The river front: louvres and mullions drawn as a few wide bands close to the glass in tone. At their real spacing
 * (under a metre) they beat against the pixels and shimmer from a hundred metres away.
 */
function riverFront(out, F, y0, y1, detail) {
  const [floors, l] = [6, F.length];
  flat(out, 'glass', F, 0, l, y0, y1, 0.05, pick(detail, HAZE, HAZE, NORTH, NORTH));
  if (!detail) return;
  const per = pick(detail, 1, 1, 2, 3),
    h = (y1 - y0) / floors / per;
  for (const j of range(floors * per + 1)) {
    const y = y0 + j * h,
      t = j % per ? 0.15 : 0.2;
    if (detail < 2) flat(out, 'metal', F, 0, l, Math.max(y0, y - t), Math.min(y1, y + t), 0.16, LOUVRE);
    else stud(out, 'metal', F, 0, l, Math.max(y0, y - t), Math.min(y1, y + t), 0.05, 0.3, LOUVRE, { bottom: j > 0, ends: false });
  }
  if (detail < 2) return;
  const n = Math.max(1, Math.round(l / (detail > 2 ? 3.4 : 6.8)));
  for (const i of range(n)) flat(out, 'metal', F, i * (l / n) + 0.02, i * (l / n) + 0.26, y0, y1, 0.14, MULLION);
}

/** Gangways and braces across the narrow west end. */
function gangways(out, F, a, b, y0, step, n, detail) {
  if (!detail) return;
  for (const j of range(n)) {
    const y = y0 + j * step;
    if (detail < 2) { stud(out, 'metal', F, a, b, y - 0.15, y + 0.15, 0, 1, STEEL, { bottom: true }); continue; }
    fbox(out, 'metal', F, a, b, y - 0.06, y, 0, 1, STEEL, { bottom: true });
    for (const h of [0.55, 1.05]) fbox(out, 'metal', F, a, b, y + h, y + h + 0.06, 0.94, 1, ALU, { bottom: true });
    const k = detail > 2 ? 6 : 3;
    for (const i of range(k + 1)) {
      const u = a + 0.05 + ((b - a - 0.1) * i) / k;
      beam(out, 'metal', F.P(u, y - 0.9, 0.05), F.P(u, y + 1.1, 0.97), 0.07, 0.07, STEEL);
      if (detail > 2 && i < k) beam(out, 'metal', F.P(u, y, 0.97), F.P(u + (b - a - 0.1) / k, y + 1.05, 0.97), 0.045, 0.045, ALU);
    }
  }
}

function build(out, detail) {
  const flatTop = { topSlot: 'zinc', topColor: ROOF };
  // South wing, over a set-back ground floor.
  extrude(out, 'metal', [SOUTH[0], SOUTH[1], [28.1, 8.8], [7, 8.8], [7, 1.9], [-43, 1.8]], detail > 1 ? 3 : -1.2, TOP, ALU, { ...flatTop, bottom: detail > 1 });
  if (detail > 1) {
    extrude(out, 'glass', [[-41.8, 13.4], [28.1, 15.5], [28.1, 8.8], [7, 8.8], [7, 1.9], [-41.8, 1.9]], -1.2, 3.05, DARK, { top: false });
    const B = wallFace([-41.8, 13.4], [28, 15.5]);
    for (const i of range(23)) flat(out, 'metal', B, 1.5 + i * 3.05, 1.62 + i * 3.05, 0, 3, 0.05, STEEL);
    for (const i of range(12)) lathe(out, 'metal', [-42.4 + i * 6.4, 14.5 + i * 6.4 * 0.0296], [[-1.2, 0.28, 0.28], [3.05, 0.28, 0.28]], detail > 2 ? 10 : 6, WHITE);
  } else if (detail) flat(out, 'glass', wallFace(...SOUTH), 0, 71.4, 0, 2.9, 0.06, DARK);
  screens(out, detail);
  // East core of concrete, from the river to the square.
  block(out, 'concrete', 28, -18.05, 34.4, 17.6, -1.2, 31.6, CONCRETE, { topSlot: 'zinc', topColor: ROOF });
  // North wing: the curve along the quay, the ring round the court, the upper storey set back.
  extrude(out, 'metal', [[-33, -1.9], [7, -1.6], [7, -6.5], [22.5, -6.5], [22.5, 8.9], [28.2, 8.9], ...NORTH_LINE], -1.2, LOW, NORTH, flatTop);
  block(out, 'metal', -3, -2, 7.2, 2, -1.2, 27, STEEL, flatTop);
  block(out, 'marble', 6.8, -6.8, 22.8, 9, -1.2, 11.6, WHITE, { topColor: WHITE });
  block(out, 'metal', 3, -14.4, 28.2, -6.5, LOW, 31.7, STEEL, flatTop);
  block(out, 'metal', 22.5, -6.6, 28.2, 9, LOW, 31.7, STEEL, flatTop);
  block(out, 'metal', 3, -6.6, 7, 1.95, LOW, 31.7, STEEL, { ...flatTop, bottom: true });
  for (let i = 0; i + 1 < NORTH_LINE.length; i++) {
    const F = wallFace(NORTH_LINE[i], NORTH_LINE[i + 1]);
    riverFront(out, F, 3.2, LOW, detail);
    if (detail) flat(out, 'glass', F, 0, F.length, 0, 3, 0.05, DARK);
    // The screen stands up past the terrace.
    if (detail) {
      quad4(out, 'metal', F.P(0, LOW, 0.05), F.P(F.length, LOW, 0.05), F.P(F.length, LOW + 1.1, 0.05), F.P(0, LOW + 1.1, 0.05), NORTH);
      quad4(out, 'metal', F.P(F.length, LOW, -0.1), F.P(0, LOW, -0.1), F.P(0, LOW + 1.1, -0.1), F.P(F.length, LOW + 1.1, -0.1), NORTH);
      quad4(out, 'metal', F.P(0, LOW + 1.1, 0.05), F.P(F.length, LOW + 1.1, 0.05), F.P(F.length, LOW + 1.1, -0.1), F.P(0, LOW + 1.1, -0.1), ALU);
    }
  }
  // West end, the cleft and the upper storey.
  const W = facade([-43.15, 1.8], [0, 1]);
  curtain(out, W, 0.2, 13, 0.2, TOP - 0.4, detail, { glass: CLEAR, bay: 2.1 });
  gangways(out, W, 0.2, 13, 3.6, 3.25, 9, detail);
  const cleft = [[wallFace([3, 1.8], [-43, 1.8]), 8, 45.8, 0.3, TOP - 0.4, CLEAR], [wallFace([-33, -1.9], [-3, -1.68]), 0.3, 29.8, 0.3, LOW, CLEAR], [wallFace([3, -14.4], [3, 2]), 0, 14.4, LOW + 0.6, 31.4, CLEAR], [wallFace([28, -14.4], [3, -14.4]), 0, 25, LOW + 0.6, 31.4, CLEAR]];
  for (const [F, a, b, y0, y1, glass] of cleft) curtain(out, F, a, b, y0, y1, detail, { glass });
  curtain(out, facade([0, -1.75], [1, 0]), -3, 3, LOW + 1, 31.4, 0, { glass: CLEAR });
  // Court walls of thin marble panes.
  if (detail) for (const [F, L] of [[wallFace([7, -6.5], [22.5, -6.5]), 15.5], [wallFace([22.5, 8.8], [7, 8.8]), 15.5], [wallFace([22.5, -6.5], [22.5, 8.8]), 15.3], [wallFace([7, 8.8], [7, -6.5]), 15.3]])
    curtain(out, F, 0, L, 11.6, 31.4, detail, { glass: WHITE, slot: 'marble', bay: 1.3, floor: 1.65 });
  // Core: joints, a slot of windows, the river-side ladder.
  if (detail) {
    const [E, R] = [facade([34.4, 0], [0, -1]), facade([31.2, -18.05], [-1, 0])];
    for (const j of range(8)) for (const [F, a, b] of [[E, -17.6, 18.05], [R, -3.2, 3.2]]) flat(out, 'concrete', F, a, b, 3.5 + j * 3.9, 3.62 + j * 3.9, 0.03, STEEL);
    flat(out, 'glass', R, -2.6, -1.9, 28, 30.6, 0.05, DARK);
    if (detail > 1) for (const u of range(6)) flat(out, 'concrete', E, -15 + u * 6, -14.9 + u * 6, 0, 31.6, 0.03, STEEL);
  }
  // Roof plant, ribs and masts.
  if (!detail) return;
  for (const [x0, z0, x1, z1, y] of [[8.5, 10.3, 12, 14, 33.6], [13.5, 10.2, 17, 13.4, 33.2], [18.5, 10.4, 25.5, 14.4, 33.9], [-31, 5, -25, 7, 32.9], [-5, 3.4, -3, 10, 32.6]]) block(out, 'metal', x0, z0, x1, z1, TOP - 0.1, y, x0 === -5 ? WHITE : STEEL);
  for (const [x, z] of [[29.4, 8], [32, -6], [33, -14], [29.6, -2]]) abox(out, 'metal', [x - 0.06, 31.5, z - 0.06], [x + 0.06, 36, z + 0.06], STEEL);
  if (detail < 2) return;
  for (const i of range(detail > 2 ? 24 : 12)) {
    const x = -41 + i * (detail > 2 ? 2 : 4);
    abox(out, 'metal', [x, TOP - 0.05, 2.3], [x + 0.12, TOP + 0.15, 13.6], STEEL);
  }
  const S2 = wallFace(...SOUTH);
  fbox(out, 'metal', S2, 0, S2.length, TOP + 0.75, TOP + 0.85, -0.45, -0.35, STEEL, { bottom: true });
  for (const i of range(24)) fbox(out, 'metal', S2, 0.2 + i * 3.08, 0.3 + i * 3.08, TOP - 0.05, TOP + 0.8, -0.45, -0.35, STEEL);
  // Tables and awnings of the terrace.
  if (detail > 2) for (const [x, z] of [[-13, -11], [-8, -12.4], [-3.4, -10.4], [0.6, -13], [0.4, -9]]) {
    block(out, 'marble', x - 1.6, z - 1.6, x + 1.6, z + 1.6, LOW + 2.4, LOW + 2.6, WHITE, { bottom: true });
    abox(out, 'metal', [x - 0.05, LOW, z - 0.05], [x + 0.05, LOW + 2.45, z + 0.05], STEEL);
  }
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['metal', 'concrete', 'marble', 'zinc', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
