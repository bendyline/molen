/**
 * Alte Nationalgalerie on Berlin's Museum Island: Friedrich August Stüler's and Johann Heinrich Strack's
 * temple for German art (1862–76). A Corinthian temple of red Nebra sandstone, eight columns wide, stands on
 * a windowed podium as high as a house; its long sides carry half columns, its back rounds into an apse. A
 * double flight of open stairs climbs the front to Alexander Calandrelli's bronze rider, Frederick William IV.
 *
 * Frame (footprint.json): origin in the body of the building, +X runs southeast out of the front, +Z is the
 * side toward the Neues Museum. The axis is z = -3.7. Y = 0 is the square, 37.4 m in the World, where the
 * ground lies some 3 m above the true 34.3 m. Plan from the mapped parts and Berlin's true orthophoto, eaves
 * (27.9 m) and ridge (31.7 m) from the LoD2 model, the rest measured in reference-observations.json.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  step: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.65 },
  bronze: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const STONE = rgb('bf977b'),
  STONE_LIGHT = rgb('cfac90'),
  STONE_DARK = rgb('8f6f5b'),
  PODIUM = rgb('b48c72'),
  PODIUM_DARK = rgb('8a6c59'),
  STAIR = rgb('cda687'),
  BAND = rgb('a08d7c'),
  GRANITE = rgb('a29d94'),
  STEP = rgb('96918a'),
  CREAM = rgb('cbb98f'),
  RED = rgb('5e2426'),
  COPPER = rgb('93b9a8'),
  LIGHTS = rgb('d3d3c9'),
  LIGHTS_DARK = rgb('8a9698'),
  BRONZE = rgb('3d564e'),
  FIGURE = rgb('57524a'),
  GLASS = rgb('343c42'),
  FRAME = rgb('4d4640'),
  VOID = rgb('241f1c');

const AX = -3.7, // axis of symmetry
  HALF = 16.4,
  X0 = -47.4, // where the apse begins
  X1 = 17.2, // front edge of the podium
  CELLA = 11.6, // front wall behind the columns
  POD = 13.7,
  CAP = 24.7,
  EAVE = 27.9,
  RIDGE = 31.7,
  DEEP = -11;
const pick = (detail, ...v) => v[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const arch = (u, y, w, h, steps) => [
  [u - w / 2, y],
  [u + w / 2, y],
  ...roundArch(w / 2, steps).reverse().map(([a, b]) => [u + a, y + h - w / 2 + b]),
].filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-4);

/** Apse ring from the south wall round the back to the north wall, r from the apse centre. */
const apse = (r, n) => Array.from({ length: n + 1 }, (_, i) => {
  const a = Math.PI / 2 + (i / n) * Math.PI;
  return [X0 + r * Math.cos(a), AX + r * Math.sin(a)];
});
const APSE = 13.2;
/** Body outline grown by g, stopping at x = front; order matches wallFace facing out. */
const outline = (g, front, n) => [
  ...apse(APSE + g, n).reverse(),
  [X0 - g, AX + APSE + g],
  [X0 - g, AX + HALF + g],
  [front + g, AX + HALF + g],
  [front + g, AX - HALF - g],
  [X0 - g, AX - HALF - g],
  [X0 - g, AX - APSE - g],
].filter((p, i, all) => {
  const q = all[(i + all.length - 1) % all.length];
  return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02;
});

/** Fluted Corinthian column; `half` columns are the same shaft sunk in the wall. */
function column(out, x, z, detail, { r = 0.62, y0 = POD, y1 = CAP } = {}) {
  const n = pick(detail, 4, 5, 9, 18);
  if (detail < 2) return lathe(out, 'stone', [x, z], [[y0, r * 1.1, r * 1.1], [y1, r * 1.05, r * 1.05]], n, STONE_LIGHT, { capBottom: false });
  lathe(out, 'stone', [x, z], [[y0, r * 1.4, r * 1.4], [y0 + 0.35, r * 1.35, r * 1.35], [y0 + 0.6, r, r], [y1 - 1.5, r * 0.86, r * 0.86]], n, STONE_LIGHT, { capBottom: false });
  lathe(out, 'stone', [x, z], [[y1 - 1.55, r * 0.9, r * 0.9], [y1 - 0.35, r * 1.4, r * 1.4], [y1, r * 1.5, r * 1.5]], n, STONE_DARK, { capBottom: true });
}

function sash(out, F, u, y, w, h, detail, d = 0.1, slot = 'stone') {
  const D = d + (detail < 2 ? 0.05 : 0);
  if (detail === 3) flat(out, slot, F, u - w / 2 - 0.22, u + w / 2 + 0.22, y - 0.2, y + h + 0.25, D - 0.05, STONE_DARK);
  flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, D, GLASS);
  if (detail < 3) return;
  flat(out, 'bronze', F, u - 0.05, u + 0.05, y, y + h, D + 0.05, FRAME);
  for (const k of [0.33, 0.67]) flat(out, 'bronze', F, u - w / 2, u + w / 2, y + h * k - 0.05, y + h * k + 0.05, D + 0.05, FRAME);
}

function figure(out, x, z, y, h, detail, { slot = 'bronze', color = FIGURE, wide = 1 } = {}) {
  const n = pick(detail, 3, 4, 6, 9),
    w = h * wide;
  lathe(out, slot, [x, z], [[y, w * 0.18, w * 0.18], [y + h * 0.45, w * 0.14, w * 0.14], [y + h * 0.74, w * 0.17, w * 0.14], [y + h * 0.82, w * 0.06, w * 0.06]], n, color);
  if (detail > 1) lathe(out, slot, [x, z], [[y + h * 0.8, h * 0.05, h * 0.05], [y + h * 0.9, h * 0.075, h * 0.075], [y + h, h * 0.02, h * 0.02]], n, color);
}

/** A seated figure looking along dir [dx, dz]: robe over the knees, chair, chest and head. */
function seated(out, x, z, y, h, detail, dir, color = FIGURE) {
  if (detail < 2) return figure(out, x, z, y, h, detail, { color, wide: 1.4 });
  const k = Math.hypot(dir[0], dir[1]),
    at = (d, v) => [x + (dir[0] / k) * d * h, y + v * h, z + (dir[1] / k) * d * h],
    n = detail === 3 ? 9 : 6;
  beam(out, 'bronze', at(-0.24, 0.25), at(0.12, 0.25), 0.44 * h, 0.5 * h, color);
  beam(out, 'bronze', at(0.05, 0.42), at(0.38, 0.38), 0.34 * h, 0.2 * h, color);
  beam(out, 'bronze', at(0.26, 0.17), at(0.42, 0.17), 0.36 * h, 0.34 * h, color);
  const [cx, , cz] = at(-0.06, 0),
    [hx, , hz] = at(-0.02, 0);
  lathe(out, 'bronze', [cx, cz], [[y + h * 0.4, h * 0.18, h * 0.18], [y + h * 0.7, h * 0.2, h * 0.2], [y + h * 0.82, h * 0.07, h * 0.07]], n, color);
  lathe(out, 'bronze', [hx, hz], [[y + h * 0.79, h * 0.05, h * 0.05], [y + h * 0.89, h * 0.08, h * 0.08], [y + h, h * 0.02, h * 0.02]], n, color);
}

function podium(out, detail) {
  const n = pick(detail, 6, 8, 18, 30);
  extrude(out, 'base', outline(0, X1, n), DEEP, POD, PODIUM, { topSlot: 'stone', topColor: STONE_DARK });
  const ring = outline(0, X1, n);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]),
      L = F.length;
    if (detail === 0) {
      if (L > 20) for (let k = 0; k < 4; k++) flat(out, 'glass', F, ((k + 0.25) * L) / 4, ((k + 0.75) * L) / 4, 5, 9, 0.12, PODIUM_DARK);
      continue;
    }
    fbox(out, 'stone', F, -0.4, L + 0.4, POD - 0.75, POD, -0.3, 0.5, STONE, { bottom: true });
    fbox(out, 'base', F, -0.15, L + 0.15, DEEP, 3.1, -0.3, 0.22, PODIUM_DARK);
    if (detail === 3) for (let y = 3.7; y < 12.8; y += 0.62) flat(out, 'base', F, 0, L, y, y + 0.06, 0.05, PODIUM_DARK);
    if (L > 20 && Math.abs(F.normal[1]) > 0.9) {
      // Two rows of windows between slits.
      const bays = 14;
      for (let k = 0; k < bays; k++) {
        const u = ((k + 0.5) * L) / bays,
          near = F.normal[1] > 0 ? k : bays - 1 - k;
        if (near > 10) {
          if (detail > 1) flat(out, 'glass', F, u - 0.16, u + 0.16, 6.4, 8, 0.1, VOID);
          continue;
        }
        sash(out, F, u, 5.6, 1.7, 3.6, detail, 0.1, 'base');
        if (detail > 1 && k % 2) flat(out, 'glass', F, u - 0.7, u + 0.7, 1, 2.3, 0.3, GLASS);
      }
    } else if (L < 5 && Math.abs(F.normal[1]) < 0.99 && F.normal[0] < -0.05) {
      if (i % 3 === 1) sash(out, F, L / 2, 5.6, Math.min(1.5, L * 0.6), 3.6, detail, 0.1, 'base');
    }
  }
}

/** Upper storey: cella walls, half columns, windows, entablature, eaves. */
function temple(out, detail) {
  const n = pick(detail, 6, 10, 20, 30),
    w = 1; // cella wall set back from the podium edge
  extrude(out, 'stone', outline(-w, CELLA + w, n), POD - 0.2, CAP + 0.1, STONE, {});
  const bays = 14,
    x = (k) => X0 + 0.9 + ((CELLA - 0.7 - X0 - 0.9) * k) / bays;
  for (const s of [-1, 1]) {
    const F = facade([0, AX + s * (HALF - w)], [s, 0]);
    for (let k = 0; k <= bays; k++) {
      if (detail === 0) {
        if (k % 2 === 0) flat(out, 'stone', F, s * x(k) - 0.6, s * x(k) + 0.6, POD, CAP, 0.35, STONE_LIGHT);
      } else column(out, x(k), AX + s * (HALF - w + 0.12), detail, { r: 0.6 });
      if (k === bays || detail === 0) continue;
      const u = s * (x(k) + x(k + 1)) / 2;
      sash(out, F, u, 15.6, 1.75, 5.4, detail);
      if (detail > 1) {
        fbox(out, 'stone', F, u - 1.15, u + 1.15, 21.35, 21.75, 0, 0.3, STONE_LIGHT, { bottom: true });
        flat(out, 'stone', F, u - 1.2, u + 1.2, 22.4, 23.8, 0.08, STONE_DARK);
      }
    }
  }
  // Apse: pilasters and windows in every other bay.
  const r = apse(APSE - w, 9).reverse();
  for (let i = 0; i < 9; i++) {
    const F = wallFace(r[i], r[i + 1]),
      m = F.length / 2;
    if (detail > 0) {
      fbox(out, 'stone', F, -0.55, 0.55, POD, CAP, -0.2, 0.75, STONE_LIGHT);
      if (i % 2 === 0) sash(out, F, m, 15.4, 2, 6.6, detail, 0.5);
      else if (detail > 1) flat(out, 'stone', F, m - 1.2, m + 1.2, 15.6, 22, 0.5, STONE_DARK);
    }
  }
  // Architrave, sculpted frieze, cornice.
  const top = outline(-0.35, X1 - 0.35, n);
  extrude(out, 'stone', top, CAP, EAVE - 0.6, STONE, { bottom: true });
  const eaves = outline(0.55, X1, n);
  extrude(out, 'stone', eaves, EAVE - 0.65, EAVE, STONE_LIGHT, { bottom: true, topSlot: 'copper', topColor: COPPER });
  if (detail > 0)
    for (let i = 0; i < top.length; i++) {
      const F = wallFace(top[i], top[(i + 1) % top.length]),
        L = F.length;
      flat(out, 'stone', F, 0, L, 25.75, 26.75, 0.1, detail > 1 ? STONE_DARK : PODIUM_DARK);
      if (detail === 3) for (let k = 0; k < Math.round(L / 0.95); k++) fbox(out, 'stone', F, (k + 0.25) * 0.95, (k + 0.7) * 0.95, 26.85, 27.28, 0, 0.55, STONE_DARK, { bottom: true });
    }
}

function porch(out, detail) {
  const gap = (2 * HALF - 1.8) / 7;
  for (let k = 0; k < 8; k++) column(out, X1 - 0.95, AX - HALF + 0.9 + k * gap, detail, { r: detail < 1 ? 0.7 : 0.66 });
  const F = facade([CELLA, AX], [0, -1]);
  // Dark red wall fields over a pale frieze, seen between the columns.
  flat(out, 'stone', F, -HALF + 1.6, HALF - 1.6, 16.9, 23, 0.1, RED);
  if (detail > 0) flat(out, 'stone', F, -HALF + 1.6, HALF - 1.6, 14.7, 16.6, 0.12, CREAM);
  if (detail > 1) {
    for (let k = 1; k < 7; k++) {
      const u = -HALF + 0.9 + k * gap;
      fbox(out, 'stone', F, u - 0.35, u + 0.35, POD, CAP, 0, 0.35, STONE);
    }
    fbox(out, 'stone', F, -1.9, 1.9, POD, 20.5, 0, 0.45, STONE_LIGHT);
    flat(out, 'glass', F, -1.3, 1.3, POD, 19.8, 0.52, VOID);
    // Railing between the columns.
    if (detail === 3)
      for (let k = 0; k < 7; k++) {
        if (k === 3) continue;
        const a = AX - HALF + 0.9 + k * gap;
        for (const y of [POD + 0.25, POD + 1.1]) beam(out, 'bronze', [X1 - 0.9, y, a + 0.8], [X1 - 0.9, y, a + gap - 0.8], 0.07, 0.07, FRAME);
        for (let j = 0; j < 7; j++) beam(out, 'bronze', [X1 - 0.9, POD, a + 0.9 + j * 0.42], [X1 - 0.9, POD + 1.1, a + 0.9 + j * 0.42], 0.05, 0.05, FRAME);
      }
  }
}

function roof(out, detail) {
  const e = HALF + 0.6,
    front = X1 + 0.6,
    back = X0 - 0.6,
    A = [front, EAVE, AX + e],
    B = [front, EAVE, AX - e],
    G = [front, RIDGE + 0.2, AX],
    H = [back + 6, RIDGE + 0.2, AX];
  quad4(out, 'copper', [back, EAVE, AX + e], A, G, H, COPPER);
  quad4(out, 'copper', B, [back, EAVE, AX - e], H, G, COPPER);
  // Back: hips onto a half cone over the apse.
  const n = pick(detail, 6, 8, 18, 30),
    ring = apse(APSE + 0.6, n);
  const rim = [[back, AX + e], ...ring, [back, AX - e]];
  for (let i = 0; i + 1 < rim.length; i++) tri(out, 'copper', [rim[i + 1][0], EAVE, rim[i + 1][1]], [rim[i][0], EAVE, rim[i][1]], H, COPPER);
  // Pediment: sculpted field in a raking cornice.
  const F = facade([front, AX], [0, -1]);
  tri(out, 'stone', F.P(-e, EAVE, -0.1), F.P(e, EAVE, -0.1), F.P(0, RIDGE + 0.2, -0.1), STONE_LIGHT);
  if (detail > 0) {
    tri(out, 'stone', F.P(-e + 3.4, EAVE + 0.15, 0.02), F.P(e - 3.4, EAVE + 0.15, 0.02), F.P(0, RIDGE - 0.75, 0.02), STONE_DARK);
    for (const s of [-1, 1]) {
      const p = (k, dy, d) => F.P(s * e * (1 - k), EAVE + (RIDGE + 0.2 - EAVE) * k + dy, d);
      const q = (...v) => quad4(out, 'stone', ...(s > 0 ? v : v.reverse()), STONE);
      q(p(0, -0.1, 0.45), p(0, 0.5, 0.45), p(1, 0.5, 0.45), p(1, -0.1, 0.45));
      q(p(1, -0.1, -0.15), p(0, -0.1, -0.15), p(0, -0.1, 0.45), p(1, -0.1, 0.45));
      const t = [p(0, 0.5, 0.45), p(0, 0.5, -0.6), p(1, 0.5, -0.6), p(1, 0.5, 0.45)];
      quad4(out, 'copper', ...(s > 0 ? t : t.reverse()), COPPER);
      const b = [p(0, 0.5, -0.6), p(0, 0, -0.6), p(1, 0, -0.6), p(1, 0.5, -0.6)];
      quad4(out, 'copper', ...(s > 0 ? b : b.reverse()), COPPER);
    }
    if (detail === 3)
      for (let k = 0; k < 13; k++) {
        const u = (k - 6) * 1.75,
          h = 3.1 * (1 - Math.abs(u) / 15.5);
        const [x, , z] = F.P(u, 0, 0.05);
        lathe(out, 'stone', [x, z], [[EAVE + 0.15, 0.55, 0.22], [EAVE + 0.15 + h * 0.6, 0.45, 0.24], [EAVE + 0.15 + h * 0.85, 0.16, 0.16]], 6, STONE_LIGHT);
      }
  }
  // Glazed fields let into both slopes.
  const slope = (x, z, up) => [x, EAVE + ((RIDGE + 0.2 - EAVE) * (e - Math.abs(z - AX))) / e + up, z];
  for (const [a, b] of [[-45, -29], [-26.6, -3.4], [-0.6, 11]])
    for (const s of [-1, 1]) {
      const near = AX + s * 0.5,
        far = AX + s * 13.6,
        a2 = Math.max(a, back + 6.5);
      const q = [slope(a, far, 0.1), slope(b, far, 0.1), slope(b, near, 0.1), slope(a2, near, 0.1)];
      quad4(out, 'glass', ...(s > 0 ? q : q.reverse()), LIGHTS);
      if (detail === 3)
        for (let k = 1; k < 7; k++) {
          const z = AX + s * (0.5 + (13.1 * k) / 7);
          beam(out, 'copper', slope(Math.max(a, a2 - (a2 - a) * (k / 7)), z, 0.14), slope(b, z, 0.14), 0.22, 0.1, LIGHTS_DARK);
        }
    }
  if (detail > 1) {
    // Rooflights over the apse.
    for (const a of [2.1, 2.62, 3.14, 3.66, 4.18]) {
      const p = (r, t, y) => [X0 + r * Math.cos(t), y, AX + r * Math.sin(t)];
      const y = (r) => EAVE + ((RIDGE - EAVE) * (APSE + 0.6 - r)) / 18.2 + 0.25;
      quad4(out, 'glass', p(11, a + 0.2, y(11)), p(11, a - 0.2, y(11)), p(6.5, a - 0.17, y(6.5)), p(6.5, a + 0.17, y(6.5)), LIGHTS);
    }
  }
  if (detail > 0) {
    // Corner eagles and the group of the Arts on the front gable.
    for (const s of [-1, 1])
      for (const x of [front - 0.9, X0 + 0.6]) {
        const z = AX + s * (HALF - 0.6);
        abox(out, 'copper', [x - 0.9, EAVE - 0.1, z - 0.9], [x + 0.9, EAVE + 0.7, z + 0.9], COPPER);
        figure(out, x, z, EAVE + 0.65, 1.9, detail, { wide: 1.9 });
      }
    abox(out, 'copper', [front - 1.7, RIDGE - 0.6, AX - 1.4], [front - 0.1, RIDGE + 0.9, AX + 1.4], COPPER);
    for (const z of [-0.85, 0, 0.85]) figure(out, front - 0.9, AX + z, RIDGE + 0.85, z ? 2.5 : 2.8, detail);
    if (detail > 1) beam(out, 'bronze', [6, RIDGE, AX], [6, RIDGE + 6.5, AX], 0.14, 0.14, rgb('d6d3c8'));
  }
}

/** Double open stair: outward flights in front, inward flights behind them, one straight flight to the porch. */
function stairs(out, detail) {
  const IN = 5.8, // half width of the forecourt between the flights
    LAND = 15.8, // where the outer landings begin
    OUT = 20.4,
    XF = 36.6,
    XM = 30.4,
    XB = 24.1,
    Y1 = 3.6,
    Y2 = 6.9;
  const side = (s) => {
    const z = (v) => AX + s * v;
    const slab = (x0, x1, a, b, ya, yb, wall) => {
      // Solid wedge under a flight from a (height ya) to b (height yb).
      const v = (x, k, y) => [x, y, z(k)];
      const face = (...q) => quad4(out, wall, ...(s > 0 ? q : q.reverse()), STAIR);
      face(v(x1, b, DEEP / 3), v(x1, a, DEEP / 3), v(x1, a, ya), v(x1, b, yb));
      face(v(x0, a, DEEP / 3), v(x0, b, DEEP / 3), v(x0, b, yb), v(x0, a, ya));
      face(v(x1, a, DEEP / 3), v(x0, a, DEEP / 3), v(x0, a, ya), v(x1, a, ya));
      face(v(x0, b, DEEP / 3), v(x1, b, DEEP / 3), v(x1, b, yb), v(x0, b, yb));
      const n = pick(detail, 1, 1, 8, 24);
      if (n === 1) return quad4(out, 'step', ...(s > 0 ? [v(x0, a, ya), v(x0, b, yb), v(x1, b, yb), v(x1, a, ya)] : [v(x1, a, ya), v(x1, b, yb), v(x0, b, yb), v(x0, a, ya)]), STEP);
      for (let i = 0; i < n; i++) {
        const k0 = a + ((b - a) * i) / n,
          k1 = a + ((b - a) * (i + 1)) / n,
          y = ya + ((yb - ya) * (i + 1)) / n,
          p = ya + ((yb - ya) * i) / n;
        const q = [v(x0, k0, y), v(x0, k1, y), v(x1, k1, y), v(x1, k0, y)],
          rise = [v(x1, k0, p - 0.05), v(x0, k0, p - 0.05), v(x0, k0, y), v(x1, k0, y)];
        const turn = s * Math.sign(b - a) > 0;
        quad4(out, 'step', ...(turn ? q : q.slice().reverse()), STEP);
        quad4(out, 'step', ...(turn ? rise : rise.slice().reverse()), GRANITE);
      }
    };
    slab(XM, XF - 0.5, IN, LAND, 0.15, Y1, 'base');
    slab(XB + 0.5, XM, LAND, IN + 0.4, Y1, Y2, 'base');
    const zz = [z(LAND - 0.05), z(OUT)].sort((p, q) => p - q);
    abox(out, 'base', [XB, DEEP, zz[0]], [XF, Y1, zz[1]], STAIR, { bottom: false });
    if (detail > 0) {
      abox(out, 'step', [XB - 0.15, DEEP, zz[0] - (s < 0 ? 0.15 : 0)], [XF + 0.15, 0.55, zz[1] + (s > 0 ? 0.15 : 0)], GRANITE, { bottom: false });
      if (detail > 1) for (let k = 0; k < 5; k++) flat(out, 'glass', facade([30.35, z(OUT)], [s, 0]), -4.6 + k * 2.3, -4.35 + k * 2.3, 1.9, 2.7, 0.08, VOID);
    }
    // Parapets: scrollwork bands between capped piers with urns.
    const rail = (p, q, w = 0.5) => {
      const h = 1.15;
      beam(out, 'stone', [p[0], p[1] + h / 2, z(p[2])], [q[0], q[1] + h / 2, z(q[2])], w, h, BAND);
      if (detail > 1) beam(out, 'stone', [p[0], p[1] + h, z(p[2])], [q[0], q[1] + h, z(q[2])], w + 0.24, 0.16, STONE_LIGHT);
    };
    const pier = (x, k, y, urn = true, w = 0.55) => {
      abox(out, 'stone', [x - w, y - 0.3, z(k) - w], [x + w, y + 1.5, z(k) + w], BAND, { bottom: true });
      if (urn && detail > 1) lathe(out, 'bronze', [x, z(k)], [[y + 1.45, 0.2, 0.2], [y + 1.75, 0.14, 0.14], [y + 1.95, 0.5, 0.5], [y + 2.15, 0.62, 0.62]], detail === 3 ? 12 : 7, FRAME);
    };
    if (detail > 0) {
      const f = XF - 0.3;
      rail([f, 0.2, IN + 0.6], [f, Y1, LAND]);
      rail([f, Y1, LAND], [f, Y1, OUT - 0.3]);
      rail([f, Y1, OUT - 0.3], [XB + 0.3, Y1, OUT - 0.3]);
      rail([XB + 0.3, Y1, OUT - 0.3], [XB + 0.3, Y1, LAND]);
      rail([XB + 0.3, Y1, LAND], [XB + 0.3, Y2, IN + 1]);
      rail([XM, Y1, LAND], [XM, Y2, IN + 0.7]);
      for (const [x, k, y] of [[f, LAND, Y1], [f, OUT - 0.3, Y1], [XB + 0.3, OUT - 0.3, Y1], [XB + 0.3, LAND, Y1], [XM, LAND, Y1], [XM, IN + 0.7, Y2]]) pier(x, k, y);
      // Seated masters at the foot, reliefs of teaching at the top.
      abox(out, 'base', [XF - 1.9, DEEP / 3, z(IN) - 1.1], [XF + 0.5, 2.2, z(IN) + 1.1], STAIR, { bottom: false });
      if (detail > 1) seated(out, XF - 0.8, z(IN), 2.15, 3.1, detail, [1, 0], rgb('5a5148'));
    }
  };
  side(-1);
  side(1);
  // Middle block with the carriage arch and the upper flight.
  const H = IN + 0.4;
  abox(out, 'base', [X1 - 0.1, DEEP, AX - H], [XM, Y2, AX + H], STAIR, { bottom: false });
  const F = facade([XM, AX], [0, -1]);
  if (detail > 0) {
    fbox(out, 'stone', F, -2.7, 2.7, DEEP / 3, Y2 + 0.05, 0, 0.35, STONE_LIGHT);
    fbox(out, 'stone', F, -H, H, Y2 - 0.35, Y2, 0, 0.45, STONE_LIGHT, { bottom: true });
    if (detail > 1) fan(out, 'stone', arch(0, 0, 4.1, 6.6, pick(detail, 0, 0, 7, 14)).map(([u, y]) => F.P(u, y, 0.41)), BAND);
  }
  fan(out, 'glass', arch(0, 0, 3.2, 6.1, pick(detail, 2, 3, 7, 14)).map(([u, y]) => F.P(u, y, detail ? 0.48 : 0.12)), VOID);
  // Straight flight up to the porch.
  const n = pick(detail, 1, 1, 9, 26),
    xa = 24.4,
    xb = X1 + 0.5,
    w = 4.4;
  for (let i = 0; i < n; i++) {
    const x0 = xa + ((xb - xa) * i) / n,
      x1 = xa + ((xb - xa) * (i + 1)) / n,
      y = Y2 + ((POD - Y2) * (i + 1)) / n;
    if (n === 1) {
      quad4(out, 'step', [xa, Y2, AX + w], [xa, Y2, AX - w], [xb, POD, AX - w], [xb, POD, AX + w], STEP);
      break;
    }
    abox(out, 'step', [x1 - 0.02, y - (POD - Y2) / n - 0.3, AX - w], [x0, y, AX + w], i % 2 ? STEP : GRANITE, { bottom: false });
  }
  for (const s of [-1, 1]) {
    const z = AX + s * (w + 0.35);
    const q = [[xb, Y2, z], [xa, Y2, z], [xa, Y2 + 1, z], [xb, POD + 0.9, z]];
    for (const [d, flip] of [[0.35, false], [-0.35, true]]) {
      const v = q.map(([a, b, c]) => [a, b, c + d]);
      quad4(out, 'stone', ...(flip ? v : v.slice().reverse()), BAND);
    }
    quad4(out, 'stone', [xa, Y2 + 1, z + 0.35], [xa, Y2 + 1, z - 0.35], [xb, POD + 0.9, z - 0.35], [xb, POD + 0.9, z + 0.35], STONE_LIGHT);
    quad4(out, 'stone', [xa, Y2, z + 0.35], [xa, Y2, z - 0.35], [xa, Y2 + 1, z - 0.35], [xa, Y2 + 1, z + 0.35], BAND);
    if (detail > 1) {
      abox(out, 'stone', [20.1, Y2, z - 0.7], [21.5, 12, z + 0.7], BAND);
      seated(out, 20.8, z, 11.95, 2.3, detail, [1, 0], rgb('8c7a66'));
    }
  }
  rider(out, detail, Y2);
}

/** Calandrelli's bronze of 1886: the king on horseback over four seated virtues. */
function rider(out, detail, y0) {
  const x = 28.2;
  const at = (dx, y, dz) => [x + dx, y, AX + dz];
  abox(out, 'bronze', [x - 2.4, y0 - 0.1, AX - 2.5], [x + 2.4, y0 + 1.5, AX + 2.5], rgb('5d4b42'));
  abox(out, 'bronze', [x - 1.9, y0 + 1.4, AX - 1.05], [x + 1.9, y0 + 4.5, AX + 1.05], rgb('5d4b42'));
  if (detail === 0) {
    abox(out, 'bronze', [x - 1.5, y0 + 4.4, AX - 0.45], [x + 1.6, y0 + 8, AX + 0.45], BRONZE);
    return;
  }
  abox(out, 'bronze', [x - 2.1, y0 + 4.2, AX - 1.25], [x + 2.1, y0 + 4.6, AX + 1.25], BRONZE);
  const y = y0 + 4.6,
    n = pick(detail, 0, 5, 8, 14);
  // Barrel, neck, head, legs, tail.
  const limb = (a, b, w, h) => beam(out, 'bronze', at(...a), at(...b), w, h, BRONZE);
  const loop = (cx, cy, r, h) => Array.from({ length: n }, (_, i) => at(cx, cy + h * Math.sin((i / n) * Math.PI * 2), r * Math.cos((i / n) * Math.PI * 2)));
  const rings = [loop(-1.35, y + 2.05, 0.22, 0.3), loop(-0.9, y + 2.05, 0.5, 0.58), loop(0, y + 1.95, 0.46, 0.55), loop(0.85, y + 2.1, 0.46, 0.62), loop(1.25, y + 2.25, 0.2, 0.3)];
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < n; k++) quad4(out, 'bronze', rings[i][k], rings[i][(k + 1) % n], rings[i + 1][(k + 1) % n], rings[i + 1][k], BRONZE);
  fan(out, 'bronze', rings[0].slice().reverse(), BRONZE);
  fan(out, 'bronze', rings.at(-1), BRONZE);
  limb([0.9, y + 2.2, 0], [1.55, y + 3.35, 0], 0.42, 0.62);
  limb([1.4, y + 3.35, 0], [2.1, y + 2.9, 0], 0.32, 0.38);
  for (const [a, b, c, dz] of [[-1, -1.25, -1.0, 0.26], [-0.9, -0.75, -0.7, -0.26], [0.85, 0.95, 0.85, 0.26]]) {
    limb([a, y + 1.8, dz], [b, y + 0.95, dz], 0.26, 0.3);
    limb([b, y + 1, dz], [c, y, dz], 0.18, 0.2);
  }
  limb([0.95, y + 1.8, -0.26], [1.6, y + 1.45, -0.26], 0.24, 0.26);
  limb([1.6, y + 1.5, -0.26], [1.45, y + 0.75, -0.26], 0.16, 0.18);
  limb([-1.3, y + 2.3, 0], [-1.75, y + 0.9, 0], 0.22, 0.26);
  // The king, cloak and legs.
  lathe(out, 'bronze', [x - 0.05, AX], [[y + 2.3, 0.5, 0.52], [y + 3.1, 0.32, 0.4], [y + 3.6, 0.34, 0.46], [y + 3.8, 0.12, 0.12]], n, BRONZE);
  lathe(out, 'bronze', [x - 0.03, AX], [[y + 3.75, 0.13, 0.13], [y + 4, 0.2, 0.2], [y + 4.3, 0.05, 0.05]], n, BRONZE);
  if (detail > 1) for (const s of [-1, 1]) {
    limb([0.05, y + 2.6, s * 0.45], [0.45, y + 1.6, s * 0.55], 0.24, 0.26);
    limb([0.45, y + 1.65, s * 0.55], [0.3, y + 0.95, s * 0.55], 0.18, 0.2);
    for (const dx of [-1.5, 1.5]) seated(out, x + dx, AX + s * 1.75, y0 + 1.45, 2.4, detail, [dx, s * 1.2], BRONZE);
  }
}

function build(out, detail) {
  podium(out, detail);
  temple(out, detail);
  porch(out, detail);
  roof(out, detail);
  stairs(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['step', 'base', 'stone', 'copper', 'bronze', 'glass'] });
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
