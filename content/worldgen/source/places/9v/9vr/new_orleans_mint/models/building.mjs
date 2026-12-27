/**
 * New Orleans Mint, the Old U.S. Mint on Esplanade Avenue (William Strickland, 1835-38; fireproofed by
 * P. G. T. Beauregard in the 1850s): a red stuccoed Greek Revival block with a granite Ionic portico,
 * two long wings that end in gabled pavilions, and iron galleries over the courts behind.
 *
 * Frame (footprint.json): the origin is on the portico's axis, +Z faces Esplanade Avenue and -X the
 * North Peters Street end with its iron gallery. The plan is the mapped one. Ground is y = 0. One
 * recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const RED = rgb('c08176'),
  BAND = rgb('b5766c'),
  DEEP = rgb('a96a5e');
const GRANITE = rgb('b9bbb7'),
  PALE = rgb('c9cbc6'),
  SASH = rgb('e9e7df');
const ROOF = rgb('77827f'),
  EDGE = rgb('665a55'),
  IRON = rgb('33473f'),
  DECK = rgb('8f8b84');
const GLASS = rgb('46525a'),
  DARK = rgb('30383d'),
  DOOR = rgb('d9d6cc');

const FRONT = 13.5,
  BACK = -19.7,
  MAIN = 14.35;
const WING = 11.1,
  REAR = -4.1,
  COURT = -1.7;
const PAV0 = 31.2,
  PAV1 = 43.35,
  PAVZ = -14.9;
const EAVE = 13.35,
  LIP = 0.55;
const GROUND = [1.1, 2.9],
  FIRST = [4.95, 7.3],
  SECOND = [9.5, 11.15];
const PLUS_Z = [1, 0],
  MINUS_Z = [-1, 0],
  PLUS_X = [0, -1],
  MINUS_X = [0, 1];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A sash window with a granite lintel and sill. */
function sash(out, F, u, [y, Y], detail, { w = 1.1, color = GLASS, bars = false } = {}) {
  const h = w / 2;
  if (detail === 0 && Y < 4) return;
  if (detail === 0) return flat(out, 'glass', F, u - h, u + h, y, Y, 0.12, color);
  if (detail === 1) {
    flat(out, 'granite', F, u - h - 0.22, u + h + 0.22, y - 0.15, Y + 0.28, 0.07, PALE);
    flat(out, 'glass', F, u - h, u + h, y, Y, 0.14, color);
    return;
  }
  fbox(out, 'granite', F, u - h - 0.26, u + h + 0.26, Y, Y + 0.28, 0, 0.09, PALE, { bottom: true });
  fbox(out, 'granite', F, u - h - 0.16, u + h + 0.16, y - 0.17, y, 0, 0.13, PALE, { bottom: true });
  flat(out, 'trim', F, u - h, u + h, y, Y, 0.05, SASH);
  const e = 0.1,
    m = (y + Y) / 2;
  if (detail === 2) {
    flat(out, 'glass', F, u - h + e, u + h - e, y + e, m - 0.04, 0.1, color);
    flat(out, 'glass', F, u - h + e, u + h - e, m + 0.04, Y - e, 0.1, color);
    return;
  }
  for (const [a, b] of [
    [y + e, m - 0.04],
    [m + 0.04, Y - e],
  ]) {
    flat(out, 'glass', F, u - h + e, u + h - e, a, b, 0.08, color);
    if (bars) continue;
    for (const v of [-0.16, 0.16]) flat(out, 'trim', F, u + v - 0.017, u + v + 0.017, a, b, 0.105, SASH);
    flat(out, 'trim', F, u - h + e, u + h - e, (a + b) / 2 - 0.017, (a + b) / 2 + 0.017, 0.105, SASH);
  }
  if (bars) for (let i = 0; i < 5; i++) flat(out, 'trim', F, u - 0.4 + i * 0.2 - 0.022, u - 0.4 + i * 0.2 + 0.022, y, Y, 0.12, DARK);
}

/** The bands every wall carries, between u = a and b; `top` lifts the main block's cornice a little. */
function bands(out, F, a, b, detail, { top = 0, cornice = true, ends = [0, 0], belts = true } = {}) {
  const [l, r] = ends;
  if (detail === 0) return cornice ? fbox(out, 'stucco', F, a - l * LIP, b + r * LIP, 12.6 + top, EAVE + top, 0, LIP, BAND, { bottom: true }) : undefined;
  if (belts) {
    if (detail === 1) flat(out, 'granite', F, a - l * 0.07, b + r * 0.07, 3.6, 4, 0.07, GRANITE);
    else {
      fbox(out, 'granite', F, a - l * 0.1, b + r * 0.1, 3.6, 4, 0, 0.1, GRANITE, { bottom: true });
      fbox(out, 'stucco', F, a - l * 0.09, b + r * 0.09, 8.32, 8.5, 0, 0.09, BAND, { bottom: true });
      fbox(out, 'granite', F, a - l * 0.16, b + r * 0.16, -1.2, 0.3, 0, 0.16, GRANITE);
    }
  }
  if (!cornice) return;
  if (detail > 1) fbox(out, 'stucco', F, a - l * 0.14, b + r * 0.14, 11.85 + top, 12.05 + top, 0, 0.14, BAND, { bottom: true });
  if (detail > 1) {
    fbox(out, 'stucco', F, a - l * 0.28, b + r * 0.28, 12.62 + top, 12.98 + top, 0, 0.28, BAND, { bottom: true });
    fbox(out, 'stucco', F, a - l * LIP, b + r * LIP, 12.96 + top, EAVE + top, 0, LIP, RED, { bottom: true });
  } else fbox(out, 'stucco', F, a - l * LIP, b + r * LIP, 12.75 + top, EAVE + top, 0, LIP, BAND, { bottom: true });
}

/** A flat granite pier at a corner, as wide as `w`, on the wall F at u. */
function pier(out, F, u, w, detail, top = 0) {
  if (detail === 0) return flat(out, 'granite', F, u - w / 2, u + w / 2, 4, 11.4 + top, 0.12, GRANITE);
  if (detail === 1) return flat(out, 'granite', F, u - w / 2, u + w / 2, 4, 11.4 + top, 0.14, GRANITE);
  fbox(out, 'granite', F, u - w / 2, u + w / 2, 3.98, 11.12 + top, 0, 0.2, GRANITE);
  fbox(out, 'granite', F, u - w / 2 - 0.08, u + w / 2 + 0.08, 11.1 + top, 11.42 + top, 0, 0.3, PALE, { bottom: true });
}

/**
 * A saddle roof whose gable stands on the wall F (ridge above u = 0), `length` deep, with its raking
 * cornice. `far` gives the other end the same treatment.
 */
function saddle(out, F, half, length, y0, rise, detail, { far = null } = {}) {
  const H = half + LIP,
    y1 = y0 + rise,
    band = 0.52,
    back = far ? -length - LIP : -length;
  for (const s of [-1, 1]) {
    const p = [F.P(s * H, y0, LIP), F.P(s * H, y0, back), F.P(0, y1, back), F.P(0, y1, LIP)];
    quad4(out, 'metal', ...(s > 0 ? p : p.reverse()), ROOF);
  }
  for (const G of far ? [F, far] : [F]) {
    const k = rise / H;
    const wallTop = y0 + rise - band - 0.02;
    tri(out, 'stucco', G.P(-half, y0 + LIP * k - band - 0.02, 0), G.P(half, y0 + LIP * k - band - 0.02, 0), G.P(0, wallTop + 0.02, 0), RED);
    for (const s of [-1, 1]) {
      const put = (slot, color, ...p) => quad4(out, slot, ...(s > 0 ? p : p.reverse()), color);
      const mid = band * 0.45;
      const at = (u, drop, d) => G.P(s * u, y0 + (H - u) * k - drop, d);
      put('metal', EDGE, at(H, mid, LIP), at(H, 0, LIP), at(0, 0, LIP), at(0, mid, LIP));
      put('metal', EDGE, at(0, mid, LIP - 0.03), at(0, 0.03, LIP - 0.03), at(H, 0.03, LIP - 0.03), at(H, mid, LIP - 0.03));
      put('stucco', BAND, at(H, mid, LIP), at(0, mid, LIP), at(0, mid, LIP * 0.55), at(H, mid, LIP * 0.55));
      put('stucco', RED, at(H, band, LIP * 0.55), at(H, mid, LIP * 0.55), at(0, mid, LIP * 0.55), at(0, band, LIP * 0.55));
      put('stucco', BAND, at(H, band, LIP * 0.55), at(0, band, LIP * 0.55), at(0, band, 0), at(H, band, 0));
    }
  }
}

const NINE = [-11.8, -9.7, -6.5, -3.6, 3.6, 6.5, 9.7, 11.8];

function mainBlock(out, detail) {
  const top = 0.3,
    y0 = EAVE + top;
  abox(out, 'stucco', [-MAIN, -1.2, BACK], [MAIN, y0 - 0.05, FRONT], RED, { bottom: false });
  const F = facade([0, FRONT], PLUS_Z),
    G = facade([0, BACK], MINUS_Z);
  bands(out, F, -MAIN, MAIN, detail, { top, ends: [1, 1] });
  bands(out, G, -MAIN, MAIN, detail, { top, ends: [1, 1] });
  saddle(out, F, MAIN, FRONT - BACK, y0, 4.55, detail, { far: G });
  for (const u of NINE) {
    if (Math.abs(u) > 8.6 || detail > 1) sash(out, F, u, FIRST, detail);
    sash(out, F, u, SECOND, detail);
    if (Math.abs(u) > 8.6) sash(out, F, u, GROUND, detail, { bars: true });
  }
  sash(out, F, 0, SECOND, detail);
  for (let i = -3; i <= 3; i++)
    for (const row of [GROUND, FIRST, SECOND]) sash(out, G, i * 3.45, row, detail, { bars: row === GROUND });
  for (const s of [-1, 1]) {
    for (const W of [F, G]) pier(out, W, s * (MAIN - 0.6), 1.2, detail, 0.2);
    const E = facade([s * MAIN, 0], s > 0 ? PLUS_X : MINUS_X);
    const at = (z) => -s * z;
    const side = (z0, z1, opt) => bands(out, E, Math.min(at(z0), at(z1)), Math.max(at(z0), at(z1)), detail, { top, ...opt });
    side(BACK, REAR);
    side(WING, FRONT);
    if (detail > 0) fbox(out, 'stucco', E, Math.min(at(REAR), at(WING)), Math.max(at(REAR), at(WING)), 13 + top, y0, 0, LIP, RED, { bottom: true });
    if (detail > 0) pier(out, E, at(BACK + 0.6), 1.2, detail, 0.2);
    if (detail > 0) pier(out, E, at(FRONT - 0.6), 1.2, detail, 0.2);
    for (const z of [-17.2, -14.6, -11.6, -8.6, -5.9])
      for (const row of [GROUND, FIRST, SECOND]) if (detail > 0) sash(out, E, at(z), row, detail, { bars: row === GROUND });
    if (detail === 0) for (const row of [FIRST, SECOND]) flat(out, 'glass', E, at(-12) - 5, at(-12) + 5, row[0] + 0.3, row[1] - 0.3, 0.12, GLASS);
  }
  // The attic window: a small pedimented granite frame.
  const y = 15.2;
  if (detail > 0) {
    flat(out, 'granite', F, -1.05, 1.05, y - 0.15, y + 1.35, 0.1, PALE);
    flat(out, 'glass', F, -0.55, 0.55, y, y + 1.15, 0.17, GLASS);
  }
  if (detail > 1) {
    fbox(out, 'granite', F, -1.3, 1.3, y + 1.33, y + 1.5, 0, 0.28, PALE, { bottom: true });
    tri(out, 'granite', F.P(-1.3, y + 1.5, 0.28), F.P(1.3, y + 1.5, 0.28), F.P(0, y + 1.98, 0.28), PALE);
    for (const s of [-1, 1]) {
      const p = [F.P(s * 1.3, y + 1.5, 0.28), F.P(s * 1.3, y + 1.5, 0), F.P(0, y + 1.98, 0), F.P(0, y + 1.98, 0.28)];
      quad4(out, 'granite', ...(s > 0 ? p : p.reverse()), PALE);
    }
    lathe(out, 'trim', [0, FRONT + 1.25], [[12.6, 0.09, 0.09], [25, 0.05, 0.05]], 6, SASH);
  }
  if (detail > 0) {
    for (const [x, z] of [[3.8, -4.1], [-3.8, -4.1], [-9.2, 8]]) {
      const base = y0 + (MAIN + LIP - Math.abs(x)) * 0.305 - 0.4;
      abox(out, 'stucco', [x - 0.6, base, z - 0.45], [x + 0.6, base + 2.2, z + 0.45], DEEP, { bottom: false });
    }
    if (detail > 1)
      for (const [x, z] of [[6.1, 1.2], [-5.6, 0.8]]) {
        const base = y0 + (MAIN + LIP - Math.abs(x)) * 0.305;
        abox(out, 'granite', [x - 0.7, base - 0.6, z - 2], [x + 0.7, base + 0.55, z + 2], PALE, { bottom: false });
      }
  }
}

function portico(out, detail) {
  const z1 = 15.85,
    W = 8.65,
    zc = z1 - 0.62,
    top = 10.85,
    floor = 3.95;
  const F = facade([0, z1], PLUS_Z);
  abox(out, 'stucco', [-W, -1.2, FRONT - 0.2], [W, 3.6, z1], RED, { bottom: false });
  abox(out, 'granite', [-W - 0.12, 3.58, FRONT - 0.2], [W + 0.12, floor, z1 + 0.12], GRANITE, { bottom: true });
  if (detail > 1) abox(out, 'granite', [-W - 0.12, -1.2, FRONT - 0.1], [W + 0.12, 0.3, z1 + 0.12], GRANITE, { bottom: false });
  abox(out, 'granite', [-W + 0.1, top, FRONT - 0.2], [W - 0.1, 11.45, z1 - 0.1], PALE, { bottom: true });
  abox(out, 'stucco', [-W + 0.15, 11.43, FRONT - 0.2], [W - 0.15, 12.5, z1 - 0.15], RED, { bottom: false });
  if (detail > 1) abox(out, 'stucco', [-W - 0.1, 12.42, FRONT - 0.2], [W + 0.1, 12.62, z1 + 0.12], BAND, { bottom: true });
  abox(out, 'stucco', [-W - 0.3, detail > 1 ? 12.6 : 12.45, FRONT - 0.2], [W + 0.3, 12.95, z1 + 0.32], BAND, { bottom: true });
  for (const x of [-7.95, -4.65, -1.55, 1.55, 4.65, 7.95]) {
    const square = Math.abs(x) > 6;
    if (square || detail === 0) {
      const r = square ? 0.55 : 0.45;
      abox(out, 'granite', [x - r, floor - 0.02, zc - r], [x + r, top + 0.05, zc + r], PALE, { bottom: false });
      if (detail > 1) {
        abox(out, 'granite', [x - 0.64, floor - 0.02, zc - 0.6], [x + 0.64, floor + 0.3, zc + 0.6], PALE, { bottom: false });
        abox(out, 'granite', [x - 0.68, top - 0.42, zc - 0.6], [x + 0.68, top + 0.02, zc + 0.6], PALE, { bottom: true });
      }
      continue;
    }
    const n = detail === 3 ? 18 : detail === 2 ? 12 : 6;
    lathe(
      out,
      'granite',
      [x, zc],
      detail === 3
        ? [
            [floor - 0.02, 0.6, 0.6],
            [floor + 0.12, 0.6, 0.6],
            [floor + 0.2, 0.52, 0.52],
            [floor + 0.3, 0.56, 0.56],
            [floor + 0.36, 0.48, 0.48],
            [6.2, 0.475, 0.475],
            [top - 0.5, 0.4, 0.4],
            [top - 0.44, 0.45, 0.45],
          ]
        : [
            [floor - 0.02, 0.5, 0.5],
            [top - 0.44, 0.4, 0.4],
          ],
      n,
      PALE,
    );
    abox(out, 'granite', [x - 0.5, top - 0.16, zc - 0.46], [x + 0.5, top + 0.03, zc + 0.46], PALE, { bottom: true });
    if (detail > 1) {
      // Ionic capital: a bolster with a scroll at each side.
      abox(out, 'granite', [x - 0.42, top - 0.46, zc - 0.42], [x + 0.42, top - 0.14, zc + 0.42], PALE, { bottom: true });
      const m = detail === 3 ? 10 : 6;
      for (const s of [-1, 1]) {
        const c = [x + s * 0.42, top - 0.42],
          r = 0.24;
        const ring = Array.from({ length: m }, (_, i) => [c[0] + r * Math.cos((i / m) * 2 * Math.PI), c[1] + r * Math.sin((i / m) * 2 * Math.PI)]);
        const f = zc + 0.45,
          b = zc - 0.45;
        for (let i = 0; i < m; i++) {
          const p = ring[i],
            q = ring[(i + 1) % m];
          quad4(out, 'granite', [p[0], p[1], f], [p[0], p[1], b], [q[0], q[1], b], [q[0], q[1], f], PALE);
          tri(out, 'granite', [c[0], c[1], f + 0.03], [p[0], p[1], f], [q[0], q[1], f], PALE);
          tri(out, 'granite', [c[0], c[1], b - 0.03], [q[0], q[1], b], [p[0], p[1], b], PALE);
        }
      }
    }
  }
  if (detail === 0) return;
  // Iron railing between the columns, and at the sides.
  const rail = (R, a, b) => {
    fbox(out, 'trim', R, a, b, floor + 1.02, floor + 1.12, -0.05, 0.05, IRON, { bottom: true });
    if (detail === 1) return;
    fbox(out, 'trim', R, a, b, floor + 0.12, floor + 0.2, -0.04, 0.04, IRON, { bottom: true });
    const n = Math.max(2, Math.round((b - a) / (detail === 3 ? 0.3 : 0.75)));
    for (let i = 1; i < n; i++) {
      const u = a + ((b - a) * i) / n;
      fbox(out, 'trim', R, u - 0.02, u + 0.02, floor + 0.18, floor + 1.04, -0.02, 0.02, IRON);
    }
  };
  const R = facade([0, zc + 0.1], PLUS_Z);
  for (const [a, b] of [[-7.4, -5.12], [-4.18, -2.02], [-1.08, 1.08], [2.02, 4.18], [5.12, 7.4]]) rail(R, a, b);
  // The two doors, one over the other.
  const door = (D, y, Y, w, g) => {
    if (detail < 2) {
      flat(out, 'granite', D, -w - g, w + g, y, Y + 0.45, 0.07, PALE);
      flat(out, 'glass', D, -w, w, y, Y, 0.14, DARK);
      return;
    }
    flat(out, 'glass', D, -w, w, y, Y, 0.06, DARK);
    for (const s of [-1, 1]) {
      fbox(out, 'granite', D, s * (w + g / 2) - g / 2, s * (w + g / 2) + g / 2, y, Y + 0.05, 0, 0.18, PALE);
      flat(out, 'trim', D, s * (w - 0.09) - 0.09, s * (w - 0.09) + 0.09, y, Y, 0.11, DOOR);
    }
    fbox(out, 'granite', D, -w - g - 0.06, w + g + 0.06, Y, Y + 0.42, 0, 0.24, PALE, { bottom: true });
    fbox(out, 'trim', D, -w, w, Y - 0.62, Y - 0.52, 0.04, 0.12, DOOR, { bottom: true });
  };
  door(F, 0.1, 2.9, 0.98, 0.42);
  door(facade([0, FRONT], PLUS_Z), floor, 7.35, 0.95, 0.35);
  if (detail > 1) fbox(out, 'granite', facade([0, FRONT], PLUS_Z), -1.5, 1.5, 7.75, 8.1, 0, 0.36, PALE, { bottom: true });
  // Side stairs from the forecourt to the portico floor.
  for (const s of [-1, 1]) {
    const run = 4.4,
      n = detail === 3 ? 20 : detail === 2 ? 8 : 1,
      z0 = FRONT - 0.1,
      z2 = 14.85;
    const x = (t) => s * (W + 0.1 + run * t);
    if (n === 1) {
      const p = [[x(0), floor, z2], [x(1), 0, z2], [x(1), 0, z0], [x(0), floor, z0]];
      quad4(out, 'granite', ...(s > 0 ? p : p.reverse()), GRANITE);
      const q = [[x(0), -1, z2], [x(1), -1, z2], [x(1), 0, z2], [x(0), floor, z2]];
      quad4(out, 'stucco', ...(s > 0 ? q : q.reverse()), RED);
      continue;
    }
    for (let i = 0; i < n; i++) {
      const a = x(i / n),
        b = x((i + 1) / n);
      abox(out, 'granite', [Math.min(a, b), -1, z0], [Math.max(a, b), floor * (1 - (i + 1) / (n + 1)), z2 - 0.25], GRANITE, { bottom: false });
    }
    // The cheek of the stair, level at half height as it is built.
    abox(out, 'stucco', [Math.min(x(0), x(0.62)), -1.2, z2 - 0.3], [Math.max(x(0), x(0.62)), 2, z2], RED, { bottom: false });
    abox(out, 'granite', [Math.min(x(0), x(0.64)), 1.98, z2 - 0.36], [Math.max(x(0), x(0.64)), 2.3, z2 + 0.08], GRANITE, { bottom: true });
  }
}

function wing(out, s, detail) {
  const x0 = s * (MAIN - 0.1),
    x1 = s * PAV0,
    lo = Math.min(x0, x1),
    hi = Math.max(x0, x1);
  const F = facade([0, WING], PLUS_Z),
    G = facade([0, COURT], MINUS_Z);
  abox(out, 'stucco', [lo, -1.2, COURT], [hi, 12.4, WING], RED, { bottom: false });
  abox(out, 'stucco', [lo, 11.9, REAR], [hi, EAVE - 0.05, WING], RED, { bottom: true });
  // The whole front, pavilion included, is one wall.
  const a = s > 0 ? MAIN : -PAV1,
    b = s > 0 ? PAV1 : -MAIN;
  bands(out, F, a, b, detail, { ends: s > 0 ? [0, 1] : [1, 0] });
  const first = PAV1 - 3;
  const columns = [first, ...Array.from({ length: 8 }, (_, i) => PAV1 - 7.4 - i * 2.8)];
  for (const x of columns) for (const row of [GROUND, FIRST, SECOND]) sash(out, F, s * x, row, detail, { bars: row === GROUND });
  // Roof: the ridge runs along the wing, buried in the main block and the pavilion.
  const E = facade([s * PAV0, (WING + REAR) / 2], s > 0 ? PLUS_X : MINUS_X);
  const H = (WING - REAR) / 2 + LIP,
    y1 = EAVE + 2.35,
    inner = -(PAV0 - 8.2);
  for (const e of [-1, 1]) {
    const p = [E.P(e * H, EAVE, 0), E.P(e * H, EAVE, -(PAV0 - MAIN - 0.2)), E.P(0, y1, inner), E.P(0, y1, 0)];
    quad4(out, 'metal', ...(e > 0 ? p : p.reverse()), ROOF);
  }
  const rear = facade([0, REAR], MINUS_Z);
  const ra = s > 0 ? -PAV0 : MAIN,
    rb = s > 0 ? -MAIN : PAV0;
  if (detail > 1) {
    fbox(out, 'stucco', rear, ra, rb, 12.62, 12.98, 0, 0.28, BAND, { bottom: true });
    fbox(out, 'stucco', rear, ra, rb, 12.96, EAVE, 0, LIP, RED, { bottom: true });
  } else fbox(out, 'stucco', rear, ra, rb, 12.75, EAVE, 0, LIP, BAND, { bottom: true });
  // Two iron galleries over the court.
  const n = 5,
    step = (rb - ra) / n;
  for (const y of [3.95, 8.35]) {
    abox(out, 'stucco', [lo, y - 0.3, REAR + 0.05], [hi, y - 0.05, COURT + 0.1], BAND, { bottom: true });
    if (detail === 0) continue;
    abox(out, 'trim', [lo, y - 0.06, REAR], [hi, y, COURT + 0.1], DECK, { bottom: true });
    for (let i = 0; i < n; i++) {
      const u0 = ra + step * i + 0.09,
        u1 = ra + step * (i + 1) - 0.09;
      fbox(out, 'trim', rear, u0, u1, y + 0.98, y + 1.07, -0.16, -0.08, IRON, { bottom: true });
      if (detail < 2) continue;
      fbox(out, 'trim', rear, u0, u1, y + 0.12, y + 0.18, -0.15, -0.09, IRON, { bottom: true });
      const k = detail === 3 ? 7 : 3;
      for (let j = 0; j < k; j++)
        for (const e of detail === 3 ? [-1, 1] : [0]) {
          const c = u0 + ((u1 - u0) * (j + 0.5)) / k,
            q = (e * (u1 - u0)) / k / 2.2;
          for (const d of [-0.1, -0.14]) {
            const p = [rear.P(c - q - 0.025, y + 0.17, d), rear.P(c - q + 0.025, y + 0.17, d), rear.P(c + q + 0.025, y + 0.99, d), rear.P(c + q - 0.025, y + 0.99, d)];
            quad4(out, 'trim', ...(d > -0.12 ? p : p.reverse()), IRON);
          }
        }
    }
  }
  for (let i = 0; i <= n && detail > 0; i++) {
    const u = Math.min(rb - 0.1, Math.max(ra + 0.1, ra + step * i));
    fbox(out, 'trim', rear, u - 0.09, u + 0.09, -0.3, 11.95, -0.22, -0.04, IRON);
    if (detail === 3) for (const y of [3.65, 8.05, 11.9]) fbox(out, 'trim', rear, u - 0.16, u + 0.16, y - 0.22, y, -0.26, 0, IRON, { bottom: true });
  }
  for (let i = 0; i < n && detail > 0; i++)
    for (const [y, Y] of [[0.15, 2.75], [4.05, 7.2], [8.45, 11.1]]) sash(out, G, ra + step * (i + 0.5), [y, Y], detail, { w: 1.25, color: i % 2 ? GLASS : rgb('6d6f69') });
  if (detail > 1) bands(out, G, ra, rb, 2, { cornice: false, belts: false });
}

function pavilion(out, s, detail) {
  const lo = Math.min(s * PAV0, s * PAV1),
    hi = Math.max(s * PAV0, s * PAV1);
  const zc = (WING + PAVZ) / 2,
    half = (WING - PAVZ) / 2;
  abox(out, 'stucco', [lo, -1.2, PAVZ], [hi, EAVE - 0.05, WING], RED, { bottom: false });
  const E = facade([s * PAV1, zc], s > 0 ? PLUS_X : MINUS_X),
    I = facade([s * PAV0, zc], s > 0 ? MINUS_X : PLUS_X),
    G = facade([0, PAVZ], MINUS_Z);
  saddle(out, E, half, PAV1 - PAV0, EAVE, 4.1, detail, { far: I });
  bands(out, E, -half, half, detail, { ends: [1, 1] });
  const ga = s > 0 ? -PAV1 : PAV0,
    gb = s > 0 ? -PAV0 : PAV1;
  bands(out, G, ga, gb, detail, { ends: [1, 1] });
  // The inner end shows only behind the wing.
  const cut = REAR - zc; // z offset of the wing's rear from the pavilion's middle
  const iu = (z) => (s > 0 ? z : -z);
  const p = iu(-half),
    q = iu(cut);
  bands(out, I, Math.min(p, q), Math.max(p, q), detail, { ends: p < q ? [1, 0] : [0, 1] });
  for (const e of [-1, 1]) pier(out, E, e * (half - 0.7), 1.4, detail);
  pier(out, facade([0, WING], PLUS_Z), s * (PAV1 - 0.6), 1.2, detail);
  pier(out, G, s > 0 ? -PAV1 + 0.6 : PAV1 - 0.6, 1.2, detail);
  const gallery = s < 0;
  for (const i of [-2, -1, 0, 1, 2]) {
    const u = i * 4.7;
    for (const row of [GROUND, FIRST, SECOND]) {
      if (!gallery && i > 0 && row !== GROUND) continue;
      if (gallery && row === FIRST) sash(out, E, u, [4.15, 7.35], detail, { w: i === 0 ? 1.5 : 1.15 });
      else sash(out, E, u, row, detail, { w: gallery && i === 0 && row === SECOND ? 1.8 : 1.1, bars: row === GROUND });
    }
    if (!gallery && i > 0) {
      if (detail > 1) fbox(out, 'granite', E, u - 0.75, u + 0.75, 4.2, 11.2, 0, 0.09, PALE, { bottom: true });
      flat(out, 'glass', E, u - 0.5, u + 0.5, 4.5, 10.9, 0.14, GLASS);
    }
  }
  for (const z of [-12.6, -8.2]) for (const row of [FIRST, SECOND]) if (detail > 0) sash(out, I, iu(z - zc), row, detail);
  const x = s * 37.8,
    z = 4.4,
    base = EAVE + (half + LIP - Math.abs(z - zc)) * 0.3 - 0.4;
  if (detail > 0 && s > 0) abox(out, 'stucco', [x - 0.6, base, z - 0.5], [x + 0.6, base + 2.6, z + 0.5], DEEP, { bottom: false });
  if (!gallery) return;
  // The cast iron gallery over North Peters Street.
  const L = 11.7,
    D = 2.75;
  const mid = -2.45; // the gallery's middle along z
  const K = facade([s * PAV1, mid], MINUS_X);
  fbox(out, 'trim', K, -L, L, 3.7, 3.95, 0, D, SASH, { bottom: true });
  const slope = (d) => 8.75 - (d / D) * 0.55;
  quad4(out, 'metal', K.P(-L - 0.2, slope(D + 0.2), D + 0.2), K.P(L + 0.2, slope(D + 0.2), D + 0.2), K.P(L + 0.2, slope(0), 0), K.P(-L - 0.2, slope(0), 0), ROOF);
  if (detail > 0) {
    quad4(out, 'trim', K.P(-L - 0.2, slope(0) - 0.14, 0), K.P(L + 0.2, slope(0) - 0.14, 0), K.P(L + 0.2, slope(D + 0.2) - 0.14, D + 0.2), K.P(-L - 0.2, slope(D + 0.2) - 0.14, D + 0.2), SASH);
    quad4(out, 'trim', K.P(-L - 0.2, slope(D + 0.2) - 0.14, D + 0.2), K.P(L + 0.2, slope(D + 0.2) - 0.14, D + 0.2), K.P(L + 0.2, slope(D + 0.2), D + 0.2), K.P(-L - 0.2, slope(D + 0.2), D + 0.2), SASH);
    for (const e of [-1, 1]) {
      const u = e * (L + 0.2);
      const f = [K.P(u, slope(D + 0.2) - 0.14, D + 0.2), K.P(u, slope(0) - 0.14, 0), K.P(u, slope(0), 0), K.P(u, slope(D + 0.2), D + 0.2)];
      quad4(out, 'trim', ...(e > 0 ? f : f.reverse()), SASH);
    }
  }
  const n = 6;
  for (let i = 0; i <= n; i++) {
    const u = -L + 0.1 + ((2 * L - 0.2) * i) / n;
    if (detail < 2) {
      fbox(out, 'trim', K, u - 0.12, u + 0.12, 3.9, slope(D) - 0.1, D - 0.24, D, IRON);
      continue;
    }
    for (const e of [-0.14, 0.14]) fbox(out, 'trim', K, u + e - 0.035, u + e + 0.035, 3.9, slope(D) - 0.1, D - 0.14, D - 0.07, IRON);
    const m = detail === 3 ? 6 : 3;
    for (let j = 0; j < m; j++) fbox(out, 'trim', K, u - 0.12, u + 0.12, 4.4 + (j * 3.6) / m, 4.5 + (j * 3.6) / m, D - 0.13, D - 0.08, IRON, { bottom: true });
    // Brackets that spring from the post to the canopy beam.
    if (i < n)
      for (const [c, e] of [[u + 0.17, 1], [u + (2 * L - 0.2) / n - 0.17, -1]]) {
        for (const d of [D - 0.08, D - 0.13]) {
          const t = [K.P(c, 7, d), K.P(c + e * 1.05, 8.02, d), K.P(c, 8.02, d)];
          tri(out, 'trim', ...((e > 0) === d > D - 0.1 ? t : t.reverse()), IRON);
        }
      }
  }
  if (detail > 1) fbox(out, 'trim', K, -L, L, 8, 8.14, D - 0.15, D - 0.06, IRON, { bottom: true });
  const rail = (R, a, b) => {
    fbox(out, 'trim', R, a, b, 4.98, 5.06, -0.14, -0.06, IRON, { bottom: true });
    if (detail < 2) return;
    fbox(out, 'trim', R, a, b, 4.08, 4.15, -0.13, -0.07, IRON, { bottom: true });
    const k = Math.round((b - a) / (detail === 3 ? 0.45 : 0.95));
    for (let j = 0; j < k; j++) {
      const c = a + ((b - a) * (j + 0.5)) / k;
      fbox(out, 'trim', R, c - 0.035, c + 0.035, 4.13, 5, -0.12, -0.08, IRON);
    }
  };
  if (detail > 0) {
    rail(facade([s * (PAV1 + D), mid], MINUS_X), -L, L);
    rail(facade([s * (PAV1 + D / 2), mid - L + 0.1], MINUS_Z), -D / 2, D / 2 - 0.1);
    rail(facade([s * (PAV1 + D / 2), mid + L - 0.1], PLUS_Z), -D / 2 + 0.1, D / 2);
  }
  // Brackets under the gallery floor.
  if (detail > 1)
    for (let i = 0; i <= n; i++) {
      const u = -L + 0.2 + ((2 * L - 0.4) * i) / n;
      fbox(out, 'trim', K, u - 0.06, u + 0.06, 3.35, 3.72, 0, 1.6, IRON, { bottom: true });
    }
}

function build(out, detail) {
  mainBlock(out, detail);
  portico(out, detail);
  for (const s of [-1, 1]) {
    wing(out, s, detail);
    pavilion(out, s, detail);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stucco', 'granite', 'metal', 'trim', 'glass'] });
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
