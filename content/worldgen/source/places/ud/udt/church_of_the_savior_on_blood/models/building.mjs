/**
 * The Church of the Savior on Blood (Resurrection of Christ) on the Griboedov Canal in Saint
 * Petersburg, by Alfred Parland, 1883-1907: a brick and enamel church in the manner of
 * seventeenth-century Moscow and Yaroslavl, over the spot where Alexander II was mortally wounded.
 *
 * Frame (footprint.json): origin under the central tent, +X toward the apse (east), -X over the
 * canal, +Z south; Y = 0 is the levelled pavement. Heights come from three photographs solved
 * together against the mapped plan and the published 81 m of the central cross.
 *
 * Parts: a square nave with a keel-arched gable north and south; the central octagon under its tent
 * and swirled onion; four corner onions, each enamelled in its own pattern (`PAINT`); the bell tower
 * standing out into the canal embankment under the great gilded onion; three apses with gilded onions
 * over a low ambulatory; and two tent-roofed porches beside the tower. Rows of kokoshniks (`kok`)
 * step up under every drum. Four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  enamel: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.42 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.32, metallic: 0.55 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
};

const BRICK = rgb('8b5947'),
  BRICK_B = rgb('70463a'),
  STONE = rgb('b9ae9a'),
  STONE_B = rgb('9a8f7c'),
  COPPER = rgb('6f8f7f'),
  COPPER_B = rgb('566f64'),
  GLASS = rgb('3b4852'),
  DARK = rgb('2b2726'),
  GRANITE = rgb('77736f'),
  PANEL = rgb('6a4640'),
  GOLD = rgb('e8b93d'),
  GILT = rgb('d2a243'),
  BLUE = rgb('2b86a8'),
  GREEN = rgb('75953d'),
  WHITE = rgb('ebe9e0'),
  YELLOW = rgb('d39c38'),
  NAVY = rgb('47628f'),
  TILE = rgb('93a3bb'),
  TENT = rgb('667ea3'),
  FIGURE = rgb('6d4f63');

const N = 14.4; // nave wall, north and south
const E = 13.7; // nave wall, east and west
const TOP = 22.9; // top of the main cornice
const DOME = 9.5;
const TOWER = -19.4;
const TOWER_PLAN = outwardRing([[-12.5, -8.5], [-24.8, -8.5], [-27.5, -5.9], [-27.5, 5.9], [-24.8, 8.5], [-12.5, 8.5]]);
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

/** The vertical face at distance r from (cx, cz) toward angle a; u = 0 at its middle. */
const face = (cx, cz, r, a) => facade([cx + r * Math.cos(a), cz + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
const moved = (F, d, u0 = 0) => ({ ...F, P: (u, y, k = 0) => F.P(u + u0, y, k + d) });
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A strip standing off a wall: its front and two sides, for far levels. */
function strip(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  pane(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** Points of an arch over half-width hw, [u, y] from left to right; `keel` draws up its tip. */
const archPts = (hw, rise, n, keel = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const c = -Math.cos((i / n) * Math.PI);
    const s = Math.sin((i / n) * Math.PI);
    return [hw * c, rise * ((1 - keel) * s + keel * Math.pow(1 - Math.abs(c), 1.6))];
  });

/** Ring between two arches on a face, its outer edge carried back to d0. */
function archivolt(out, slot, F, u, y, inner, outer, d1, d0, color, reveal) {
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, A, B] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    const p = (q, d) => F.P(u + q[0], y + q[1], d);
    quad4(out, slot, p(a, d1), p(b, d1), p(B, d1), p(A, d1), color);
    quad4(out, slot, p(A, d1), p(B, d1), p(B, d0), p(A, d0), color);
    if (reveal !== undefined) quad4(out, slot, p(a, reveal), p(b, reveal), p(b, d1), p(a, d1), color);
  }
}
/** A solid arch for the street level: its face, its edge and a panel set on it. */
function plate(out, F, u, y, outer, d, slot, color, frame = STONE) {
  lunette(out, 'stone', F, u, y, outer, d, frame);
  for (let i = 0; i + 1 < outer.length; i++) {
    const p = (q, k) => F.P(u + q[0], y + q[1], k);
    quad4(out, 'stone', p(outer[i], d), p(outer[i + 1], d), p(outer[i + 1], -0.4), p(outer[i], -0.4), frame);
  }
  if (slot) lunette(out, slot, F, u, y, outer.map(([a, b]) => [a * 0.7, b * 0.7]), d + 0.06, color);
}
const lunette = (out, slot, F, u, y, pts, d, color) => {
  for (let i = 1; i + 1 < pts.length; i++)
    tri(out, slot, F.P(u + pts[0][0], y + pts[0][1], d), F.P(u + pts[i + 1][0], y + pts[i + 1][1], d), F.P(u + pts[i][0], y + pts[i][1], d), color);
};

/** A kokoshnik: a small arched gable standing on a ledge, with an icon or a brick field in it. */
function kok(out, F, u, y, hw, detail, { rise = hw * 1.15, keel = 0.25, d1 = 0.2, d0 = -1, field = BRICK_B, icon, color = BRICK, roof = BRICK_B } = {}) {
  const n = detail === 3 ? 8 : 4;
  const outer = archPts(hw, rise, n, keel);
  const [fieldSlot, fieldColor] = icon ? ['enamel', icon] : ['brick', field];
  if (detail < 2) {
    const p = [[-hw, 0], [-hw * 0.6, rise * 0.72], [0, rise], [hw * 0.6, rise * 0.72], [hw, 0]];
    lunette(out, icon ? 'enamel' : 'brick', F, u, y, p, d1, icon ?? color);
    for (let i = 0; i < 4; i++)
      quad4(out, roof === COPPER_B ? 'copper' : 'brick', F.P(u + p[i][0], y + p[i][1], d1), F.P(u + p[i + 1][0], y + p[i + 1][1], d1), F.P(u + p[i + 1][0], y + p[i + 1][1], d0), F.P(u + p[i][0], y + p[i][1], d0), roof || BRICK_B);
    return;
  }
  const inner = outer.map(([a, b]) => [a * 0.68, b * 0.68]);
  if (detail === 2) lunette(out, 'stone', F, u, y, outer, d1, STONE_B);
  for (let i = 0; i < n; i++) {
    const [a, b, A, B] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    const p = (q, d) => F.P(u + q[0], y + q[1], d);
    if (detail === 3) quad4(out, 'stone', p(a, d1), p(b, d1), p(B, d1), p(A, d1), STONE_B);
    if (roof) quad4(out, roof === COPPER_B ? 'copper' : 'brick', p(A, d1), p(B, d1), p(B, d0), p(A, d0), roof);
    if (detail === 3) quad4(out, 'brick', p(a, d1 - 0.22), p(b, d1 - 0.22), p(b, d1), p(a, d1), color);
  }
  lunette(out, fieldSlot, F, u, y, inner, detail === 3 ? d1 - 0.22 : d1 + 0.06, fieldColor);
  if (detail === 3 && icon) {
    // The saint in the icon: a gold halo over dark robes.
    pane(out, 'enamel', F, u - hw * 0.2, u + hw * 0.2, y + rise * 0.02, y + rise * 0.34, d1 - 0.15, FIGURE);
    pane(out, 'gold', F, u - hw * 0.14, u + hw * 0.14, y + rise * 0.34, y + rise * 0.56, d1 - 0.15, GILT);
  }
}

/** A round-headed window with stone jambs; glass stands d proud of the face. */
function light(out, F, u, y0, w, height, detail, { frame = STONE, d = 0.08, bars = true, fw = 0.24 } = {}) {
  const half = w / 2;
  if (detail < 2) return pane(out, 'glass', F, u - half, u + half, y0, y0 + height * 0.94, 0.14, GLASS);
  const n = detail === 3 ? 8 : 4;
  const head = archPts(half, half, n);
  const spring = y0 + height - half;
  pane(out, 'glass', F, u - half, u + half, y0, spring, d, GLASS);
  lunette(out, 'glass', F, u, spring, head, d, GLASS);
  if (detail < 3) return;
  const outer = archPts(half + fw, half + fw, n);
  archivolt(out, 'stone', F, u, spring, head, outer, d + 0.16, 0, frame);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [u - half - fw, u - half] : [u + half, u + half + fw];
    fbox(out, 'stone', F, a, b, y0, spring, 0, d + 0.16, frame);
  }
  fbox(out, 'stone', F, u - half - fw - 0.15, u + half + fw + 0.15, y0 - 0.25, y0, 0, 0.4, frame, { bottom: true });
  if (!bars) return;
  pane(out, 'glass', F, u - 0.05, u + 0.05, y0, y0 + height - 0.1, d + 0.05, DARK);
  for (let i = 1; i <= 3; i++) {
    const y = lerp(y0, spring, i / 3);
    pane(out, 'glass', F, u - half, u + half, y - 0.05, y + 0.05, d + 0.05, DARK);
  }
}

/** A turned stone shaft on a wall, from y0 to y1. */
function shaft(out, F, u, d, y0, y1, r, detail, color = STONE) {
  if (detail < 2) return;
  if (detail === 2) return strip(out, 'stone', F, u - r, u + r, y0, y1, Math.min(-0.3, d - r), d + r, color);
  const [x, , z] = F.P(u, 0, d);
  const m = (y0 + y1) / 2;
  lathe(out, 'stone', [x, z], [[y0, r * 1.5, r * 1.5], [y0 + r * 1.6, r, r], [m - r, r, r], [m, r * 1.5, r * 1.5], [m + r, r, r], [y1 - r * 1.8, r, r], [y1, r * 1.8, r * 1.8]], 6, color, { capTop: true });
}

/** Round or eight-sided moulding: rows [y, r]. */
const ring = (out, slot, c, rows, sides, color, rotation = 0, capTop = false) =>
  lathe(out, slot, c, rows.map(([y, r]) => [y, r, r]), sides, color, { rotation, capTop });

/** Small brackets round a drum. */
function dentils(out, c, r, y0, y1, count, detail, color = STONE_B) {
  if (detail < 3) return;
  const w = ((TAU * r) / count) * 0.27;
  for (let i = 0; i < count; i++) {
    const F = face(c[0], c[1], r, (i / count) * TAU);
    pane(out, 'stone', F, -w, w, y0, y1, 0.16, color);
    quad4(out, 'stone', F.P(-w, y0, 0), F.P(w, y0, 0), F.P(w, y0, 0.16), F.P(-w, y0, 0.16), color);
    quad4(out, 'stone', F.P(-w, y0, 0), F.P(-w, y0, 0.16), F.P(-w, y1, 0.16), F.P(-w, y1, 0), color);
    quad4(out, 'stone', F.P(w, y0, 0.16), F.P(w, y0, 0), F.P(w, y1, 0), F.P(w, y1, 0.16), color);
  }
}

const ONION = [[0, 0.7], [0.07, 0.81], [0.17, 0.92], [0.3, 0.985], [0.42, 1], [0.55, 0.96], [0.67, 0.85], [0.78, 0.66], [0.88, 0.43], [0.95, 0.3], [1, 0.24]];

/**
 * How each onion is covered: a cell's colour and whether it is a raised pyramid (closeup), for cell i
 * of COLUMNS round and j up. The four follow the photographs: slanting rows, a chequer of pyramids,
 * flat crosses among pyramids, and lobes parted by strips of diamonds.
 */
const COLUMNS = 20;
const PAINT = {
  southwest: (i, j) => {
    const k = (i + j) % 5;
    return k === 0 ? [WHITE, 1] : k === 1 ? [GREEN, 1] : [BLUE, 0];
  },
  southeast: (i, j) => [[WHITE, 1], [BLUE, 1], [YELLOW, 1], [GREEN, 1]][(i + 2 * j) % 4],
  northeast: (i, j) => {
    const [a, b] = [i % 5, (j + 1) % 4];
    if (a > 0 && a < 4 && b > 0 && b < 3) return [(Math.floor(i / 5) + Math.floor((j + 1) / 4)) % 2 ? YELLOW : BLUE, 0];
    return [(i + j) % 2 ? GREEN : WHITE, 1];
  },
  northwest: (i, j) => {
    const k = i % 10;
    if (k === 0 || k === 5) return [j % 2 ? WHITE : YELLOW, 1];
    if (j % 2 && (k === 1 || k === 6 || k === 4 || k === 9)) return [WHITE, 1];
    return [k < 5 ? BLUE : GREEN, 0];
  },
};

/** An onion dome from y0 to its neck at y1, greatest radius R, with ball and three-barred cross. */
function onion(out, c, y0, y1, R, ball, top, detail, paint) {
  const at = (t) => {
    const k = ONION.findIndex(([a], i) => i + 1 < ONION.length && t <= ONION[i + 1][0] + 1e-9);
    const [a, b] = [ONION[k], ONION[k + 1]];
    return R * lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
  };
  const point = (a, t, lift = 0) => {
    const r = at(t) + lift;
    return [c[0] + r * Math.cos(a), lerp(y0, y1, t), c[1] + r * Math.sin(a)];
  };
  if (paint === 'swirl') {
    // Twelve fat stripes, white, blue and green, winding a third of the way round.
    const rows = [0, 0.12, 0.25, 0.4, 0.52, 0.63, 0.74, 0.85, 1].filter((_, i) => detail > 1 || i % 2 === 0);
    const cut = detail === 3 ? 3 : 1;
    for (let s = 0; s < 12; s++)
      for (let k = 0; k < cut; k++)
        for (let j = 0; j + 1 < rows.length; j++) {
          const q = (kk, jj) => point(((s + kk / cut) / 12) * TAU + rows[jj] * 2.2, rows[jj], kk > 0 && kk < cut ? 0.05 * R * Math.min(1, (at(rows[jj]) / R) * 1.2) : 0);
          quad4(out, 'enamel', q(k, j + 1), q(k + 1, j + 1), q(k + 1, j), q(k, j), [WHITE, BLUE, GREEN][s % 3]);
        }
  } else if (paint) {
    const pick = PAINT[paint];
    const rows = [[], [0, 0.24, 0.54, 0.8, 1], [0, 0.16, 0.33, 0.5, 0.67, 0.84, 1], [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.69, 0.77, 0.86, 1]][detail];
    const step = detail > 1 ? 1 : 2;
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i < COLUMNS; i += step) {
        const [a, b] = [(i / COLUMNS) * TAU, ((i + step) / COLUMNS) * TAU];
        const last = j + 2 >= rows.length;
        const [color, raised] = last ? [YELLOW, 0] : pick(step === 2 && paint.startsWith('south') ? i / 2 : i, j);
        const q = [point(a, rows[j + 1]), point(b, rows[j + 1]), point(b, rows[j]), point(a, rows[j])];
        if (detail < 3 || !raised) {
          quad4(out, 'enamel', ...q, color);
          continue;
        }
        const tip = point((a + b) / 2, (rows[j] + rows[j + 1]) / 2, 0.075 * R * Math.min(1, (at(rows[j]) / R) * 1.3));
        for (let k = 0; k < 4; k++) tri(out, 'enamel', q[k], q[(k + 1) % 4], tip, color);
      }
  } else {
    const rows = [[], [0, 3, 6, 8, 10], R > 3 ? [0, 2, 3, 5, 6, 7, 8, 10] : [0, 2, 4, 6, 8, 10], ONION.map((_, i) => i)][detail].map((i) => ONION[i]);
    lathe(out, 'gold', c, rows.map(([t, r]) => [lerp(y0, y1, t), r * R, r * R]), R > 3 ? [0, 10, 18, 32][detail] : [0, 7, 10, 24][detail], GOLD, { capTop: false });
  }
  const b = R > 4 ? 0.62 : R > 2.5 ? 0.55 : 0.4;
  if (detail === 3) {
    ring(out, 'gold', c, [[y1 - 0.15, R * 0.29], [lerp(y1, ball, 0.3), R * 0.15], [ball - b * 0.7, b * 0.4]], 12, GOLD);
    sphere(out, 'gold', [c[0], ball, c[1]], [b, b, b], GOLD, 10, 6);
  } else if (detail === 2) ring(out, 'gold', c, [[y1 - 0.15, R * 0.3], [lerp(y1, ball, 0.3), R * 0.15], [ball - b * 0.7, b * 0.4], [ball, b], [ball + b, 0.1]], 6, GOLD);
  else ring(out, 'gold', c, [[y1 - 0.2, R * 0.31], [lerp(y1, ball, 0.4), R * 0.14], [ball + b, b * 0.5]], 5, GOLD, 0, true);
  const [t, h] = [detail > 1 ? 0.11 : 0.17, top - ball];
  if (detail < 2) {
    ring(out, 'gold', c, [[ball, t * 1.4], [top, t * 1.4]], 3, GOLD, 0, true);
    const [y, w] = [ball + h * 0.68, h * 0.22];
    for (const q of [-1, 1]) quad4(out, 'gold', [c[0] + q * t, y - t, c[1] + q * w], [c[0] + q * t, y - t, c[1] - q * w], [c[0] + q * t, y + t, c[1] - q * w], [c[0] + q * t, y + t, c[1] + q * w], GOLD);
    return;
  }
  const bar = (y, w, k = t) => abox(out, 'gold', [c[0] - k, y - k, c[1] - w], [c[0] + k, y + k, c[1] + w], GOLD);
  abox(out, 'gold', [c[0] - t, ball + b * 0.8, c[1] - t], [c[0] + t, top, c[1] + t], GOLD);
  bar(ball + h * 0.72, h * 0.21);
  bar(ball + h * 0.42, h * 0.11, 0.09);
  if (detail === 3) bar(ball + h * 0.86, h * 0.1, 0.09);
}

/** Two storeys of the long sides between and on their four pilasters. */
function longSide(out, F, detail) {
  // Granite foot, pale ground storey and its moulding.
  fbox(out, 'granite', F, -14, 14, -1.2, 2.5, -1, 0.35, GRANITE);
  fbox(out, 'stone', F, -13.9, 13.9, 2.5, 5.05, -1, 0.22, STONE_B);
  fbox(out, 'stone', F, -14.1, 14.1, 5.05, 5.45, -1, 0.6, STONE, { bottom: true });
  const bays = [-9.2, -2.7, 2.7, 9.2];
  if (detail > 1)
    for (const u of bays) {
      // Blind arches with the red granite tablets.
      const n = detail === 3 ? 8 : 4;
      if (detail < 3) plate(out, F, u, 2.6, archPts(1.6, 1.6, n), 0.42, 'granite', PANEL);
      else {
        archivolt(out, 'stone', F, u, 2.6, archPts(1.15, 1.15, n), archPts(1.6, 1.6, n), 0.42, 0.2, STONE);
        lunette(out, 'granite', F, u, 2.6, archPts(1.15, 1.15, n), 0.3, PANEL);
      }
      pane(out, 'granite', F, u - 1.1, u + 1.1, 0.7, 2.5, 0.42, PANEL);
      if (detail === 3) for (let i = 0; i < 4; i++) pane(out, 'gold', F, u - 0.75, u + 0.75, 1.15 + i * 0.3, 1.25 + i * 0.3, 0.48, GILT);
    }
  // Pilasters with a framed tile in every panel.
  for (const u of [-12.45, -6, 6, 12.45]) {
    const w = Math.abs(u) > 7 ? 1.35 : 1.2;
    fbox(out, 'brick', F, u - w, u + w, -1.2, 20.3, -0.5, 1.05, BRICK_B);
    fbox(out, 'granite', F, u - w - 0.1, u + w + 0.1, -1.2, 2.5, -0.5, 1.2, GRANITE);
    fbox(out, 'stone', F, u - w - 0.12, u + w + 0.12, 2.5, 5.45, -0.5, 1.2, STONE_B, { bottom: true });
    if (detail > 1) {
      for (const y of [6.3, 8, 9.7, 11.4, 13.9, 15.5, 17.1, 18.7]) {
        if (detail === 3) {
          pane(out, 'brick', F, u - 0.62, u + 0.62, y - 0.62, y + 0.62, 1.12, PANEL);
          pane(out, 'enamel', F, u - 0.3, u + 0.3, y - 0.3, y + 0.3, 1.2, y % 2 < 1 ? NAVY : COPPER);
          pane(out, 'enamel', F, u - 0.13, u + 0.13, y - 0.13, y + 0.13, 1.26, WHITE);
        } else pane(out, 'enamel', F, u - 0.4, u + 0.4, y - 0.4, y + 0.4, 1.2, NAVY);
      }
      fbox(out, 'stone', F, u - w - 0.2, u + w + 0.2, 12.35, 12.95, -0.4, 1.4, STONE, { bottom: true });
      fbox(out, 'stone', F, u - w - 0.2, u + w + 0.2, 19.5, 20.3, -0.4, 1.35, STONE, { bottom: true });
      if (detail === 3)
        for (const s of [-1, 1]) {
          shaft(out, F, u + s * (w - 0.12), 1.12, 5.5, 12.3, 0.16, 3);
          shaft(out, F, u + s * (w - 0.12), 1.12, 13, 19.5, 0.16, 3);
        }
    }
  }
  // Windows: hooded below, garlanded above.
  const windows = [-9.2, -2.55, 0, 2.55, 9.2];
  for (const u of windows) {
    light(out, F, u, 6.9, 1.3, 3.2, detail);
    light(out, F, u, 15, 1.25, 2.8, detail);
    if (detail < 2) continue;
    const n = detail === 3 ? 10 : 5;
    const hood = archPts(1.3, 2.2, n, 0.42);
    if (detail < 3) plate(out, F, u, 11, hood, 0.3);
    else {
      archivolt(out, 'stone', F, u, 11, hood.map(([a, b]) => [a * 0.74, b * 0.7]), hood, 0.32, 0, STONE, 0.05);
      lunette(out, 'stone', F, u, 11, hood.map(([a, b]) => [a * 0.74, b * 0.7]), 0.08, STONE_B);
    }
    if (detail === 3) {
      fbox(out, 'stone', F, u - 1.35, u + 1.35, 10.6, 11.05, 0, 0.42, STONE, { bottom: true });
      fbox(out, 'stone', F, u - 1.25, u + 1.25, 6.05, 6.5, 0, 0.45, STONE, { bottom: true });
      for (const s of [-1, 1]) {
        shaft(out, F, u + s * 1.08, 0.2, 6.5, 10.6, 0.15, 3);
        shaft(out, F, u + s * 1.05, 0.2, 14.6, 18.3, 0.14, 3);
        kok(out, F, u + s * 0.62, 18.6, 0.6, 2, { d1: 0.35, d0: 0, color: STONE, roof: false, field: STONE_B, rise: 1.1, keel: 0.4 });
      }
      fbox(out, 'stone', F, u - 1.3, u + 1.3, 18.25, 18.65, 0, 0.42, STONE, { bottom: true });
      fbox(out, 'stone', F, u - 1.25, u + 1.25, 14.2, 14.6, 0, 0.42, STONE, { bottom: true });
      for (let i = 0; i < 5; i++) {
        pane(out, 'enamel', F, u - 1.1 + i * 0.5, u - 0.85 + i * 0.5, 13.65, 13.95, 0.09, i % 2 ? YELLOW : NAVY);
        pane(out, 'enamel', F, u - 1.1 + i * 0.5, u - 0.85 + i * 0.5, 5.65, 5.9, 0.09, i % 2 ? YELLOW : NAVY);
      }
    }
  }
  cornice(out, F, -14.1, 14.1, 0.9, detail);
}

/** The corbelled main cornice along a face, top at TOP, edged with green copper. */
function cornice(out, F, u0, u1, reach, detail, top = TOP) {
  if (detail < 2) return fbox(out, 'brick', F, u0 - 0.6, u1 + 0.6, top - 2.4, top, -1, reach + 0.6, BRICK_B, { bottom: true });
  fbox(out, 'brick', F, u0, u1, top - 2.6, top - 1.7, -1, reach * 0.35, BRICK, { bottom: true });
  fbox(out, 'brick', F, u0 - 0.2, u1 + 0.2, top - 1.7, top - 0.8, -1, reach * 0.7, BRICK_B, { bottom: true });
  fbox(out, 'stone', F, u0 - 0.6, u1 + 0.6, top - 0.8, top - 0.3, -1, reach + 0.55, STONE_B, { bottom: true });
  fbox(out, 'copper', F, u0 - 0.75, u1 + 0.75, top - 0.3, top, -1, reach + 0.7, COPPER, { bottom: true });
  if (detail < 3) return;
  const n = Math.round((u1 - u0) / 0.75);
  for (let i = 0; i < n; i++) {
    const u = lerp(u0, u1, (i + 0.5) / n);
    pane(out, 'stone', F, u - 0.19, u + 0.19, top - 1.55, top - 0.95, reach * 0.7 + 0.08, STONE);
    pane(out, 'stone', F, u - 0.24, u + 0.24, top - 2.4, top - 1.9, reach * 0.35 + 0.08, STONE_B);
  }
}

/** The great keel-arched gable of a long side with its mosaic, and the vault behind it. */
function gable(out, F, detail, { mosaic = true, hw = 6.7, apex = 7.2, depth = 9 } = {}) {
  const y = TOP;
  const n = [4, 8, 12, 22][detail];
  const outer = archPts(hw, apex, n, 0.22);
  const scale = (k, m = k) => outer.map(([a, b]) => [a * k, b * m]);
  for (let i = 0; i < n; i++) {
    const p = (q, d) => F.P(q[0], y + q[1], d);
    quad4(out, 'copper', p(outer[i], 0.7), p(outer[i + 1], 0.7), p(outer[i + 1], -depth), p(outer[i], -depth), COPPER);
  }
  if (detail < 2 || !mosaic) {
    lunette(out, 'brick', F, 0, y, outer, 0.7, BRICK);
    if (mosaic && detail) lunette(out, 'enamel', F, 0, y + 0.4, scale(0.64, 0.56), 0.86, NAVY);
    return;
  }
  archivolt(out, 'stone', F, 0, y, scale(0.92), scale(1.025), 0.95, 0.3, STONE);
  archivolt(out, 'brick', F, 0, y, scale(0.72, 0.7), scale(0.94), 0.78, 0.4, BRICK, detail === 3 ? 0.35 : undefined);
  archivolt(out, 'stone', F, 0, y + 0.2, scale(0.64, 0.6), scale(0.72, 0.68), 0.6, 0.2, STONE);
  const M = scale(0.65, 0.61);
  lunette(out, 'enamel', F, 0, y + 0.2, M, 0.45, NAVY);
  if (detail === 3) {
    // Bricks set in the ring.
    for (let i = 1; i < 22; i++) {
      const a = -Math.cos((i / 22) * Math.PI);
      const [cu, cy] = [a * hw * 0.83, y + apex * 0.82 * (0.78 * Math.sin((i / 22) * Math.PI) + 0.22 * Math.pow(1 - Math.abs(a), 1.6))];
      pane(out, 'stone', F, cu - 0.26, cu + 0.26, cy - 0.26, cy + 0.26, 0.86, i % 2 ? STONE : BRICK_B);
    }
  }
  // Christ in a gold glory between angels.
  pane(out, 'gold', F, -1.05, 1.05, y + 0.5, y + 3.5, 0.52, GILT);
  pane(out, 'enamel', F, -0.5, 0.5, y + 0.6, y + 2.5, 0.58, FIGURE);
  pane(out, 'gold', F, -0.3, 0.3, y + 2.5, y + 3.1, 0.58, GOLD);
  for (const s of [-1, 1]) {
    const [a, b] = [s * 2.7, s * 1.7].sort((p, q) => p - q);
    pane(out, 'enamel', F, a, b, y + 0.5, y + 1.9, 0.52, BRICK);
    pane(out, 'gold', F, a + 0.3, b - 0.3, y + 1.9, y + 2.4, 0.52, GILT);
  }
  fbox(out, 'stone', F, -hw * 0.66, hw * 0.66, y, y + 0.35, 0, 0.9, STONE);
}

/** One of the four corner domes: two tiers of kokoshniks, an arcaded drum and an enamelled onion. */
function cornerDome(out, sx, sz, paint, detail) {
  const c = [sx * DOME, sz * DOME];
  const sides = [0, 8, 12, 16][detail];
  abox(out, 'brick', [c[0] - 3.9, TOP - 0.3, c[1] - 3.9], [c[0] + 3.9, TOP + 1.4, c[1] + 3.9], BRICK, { bottom: false });
  ring(out, 'brick', c, detail > 1 ? [[TOP + 1.3, 3.7], [25.4, 3.6], [25.55, 2.55]] : [[TOP + 1.3, 4.9], [26.6, 2.6]], 8, BRICK_B, Math.PI / 8);
  for (let i = 0; i < 4; i++) {
    const F = face(c[0], c[1], 3.95, (i * Math.PI) / 2);
    for (const u of detail > 1 ? [-1.95, 1.95] : [0]) kok(out, F, u, TOP, detail > 1 ? 1.7 : 3, detail, { icon: detail > 1 || i % 2 ? BLUE : NAVY, d0: -1.6 });
  }
  if (detail > 1)
    for (let i = 0; i < 8; i++) kok(out, face(c[0], c[1], 3.15, ((i + 0.5) / 8) * TAU), 0, 25.4, 1.2, detail, { icon: BLUE, d0: -1 });
  ring(out, 'brick', c, [[25, 2.6], [31.3, 2.6]], sides, BRICK, 0);
  if (detail > 1) ring(out, 'stone', c, [[27, 2.95], [27.35, 2.95], [27.4, 2.6]], sides, STONE);
  const bays = 8;
  for (let i = 0; i < bays; i++) {
    const F = face(c[0], c[1], 2.55, (i / bays) * TAU);
    light(out, F, 0, 28, 0.72, 2.3, Math.min(detail, 2), { d: 0.12 });
    if (detail < 3) continue;
    archivolt(out, 'stone', F, 0, 29.9, archPts(0.62, 0.62, 6), archPts(1.02, 1.0, 6), 0.42, 0, WHITE);
    const G = face(c[0], c[1], 2.72, ((i + 0.5) / bays) * TAU);
    shaft(out, G, 0, 0.1, 27.4, 29.9, 0.17, 3, WHITE);
  }
  if (detail === 2) ring(out, 'stone', c, [[30.4, 2.65], [30.5, 2.85], [31.2, 2.85], [31.25, 2.6]], sides, WHITE);
  if (detail < 2) ring(out, 'stone', c, [[31.2, 2.6], [32.3, 3.2], [33, 2.5]], sides, STONE_B);
  else {
    ring(out, 'brick', c, [[31.2, 2.6], [31.3, 2.9], [32.2, 2.95]], sides, BRICK_B);
    ring(out, 'stone', c, [[32.2, 2.95], [32.4, 3.25], [32.9, 3.3], [33, 2.5]], sides, STONE_B);
  }
  dentils(out, c, 2.93, 31.45, 32.1, 20, detail);
  onion(out, c, 33, 42.4, 3.82, 45, 50.5, detail, paint);
}

/** The central octagon with its eight tall windows, tent and swirled onion. */
function tent(out, detail) {
  const rot = Math.PI / 8;
  const oct = (a) => a / Math.cos(rot);
  ring(out, 'brick', [0, 0], [[TOP - 0.2, oct(7.5)], [30.8, oct(7.5)]], 8, BRICK_B, rot);
  ring(out, 'copper', [0, 0], detail > 1 ? [[30.6, oct(7.6)], [30.7, oct(8.3)], [31, oct(8.3)], [33.6, oct(5.9)]] : [[30.8, oct(7.5)], [31, oct(8.3)], [33.6, oct(5.9)]], 8, COPPER, rot);
  ring(out, 'brick', [0, 0], [[33, oct(5.9)], [43.2, oct(5.9)]], 8, BRICK, rot);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const F = face(0, 0, 5.9, a);
    light(out, F, 0, 34.2, 2, 5.6, detail, { fw: 0.3 });
    if (detail > 1) {
      const n = detail === 3 ? 10 : 6;
      const hood = archPts(2.35, 3, n, 0.3);
      archivolt(out, 'stone', F, 0, 39.7, hood.map(([p, q]) => [p * 0.8, q * 0.76]), hood, 0.7, 0, STONE, detail === 3 ? 0.1 : 0);
      if (detail === 3) archivolt(out, 'brick', F, 0, 39.7, hood.map(([p, q]) => [p * 0.62, q * 0.56]), hood.map(([p, q]) => [p * 0.8, q * 0.76]), 0.4, 0.1, BRICK_B);
      for (const s of [-1, 1]) {
        fbox(out, 'brick', F, s * 1.95 - 0.38, s * 1.95 + 0.38, 33, 39.3, -0.2, 0.55, BRICK_B);
        fbox(out, 'stone', F, s * 1.95 - 0.5, s * 1.95 + 0.5, 39.2, 39.8, -0.2, 0.75, STONE, { bottom: true });
        if (detail === 3) for (const y of [34.4, 35.8, 37.2, 38.5]) pane(out, 'enamel', F, s * 1.95 - 0.22, s * 1.95 + 0.22, y - 0.22, y + 0.22, 0.62, COPPER);
      }
      // Column on every corner of the octagon.
      const G = face(0, 0, oct(5.9), a + rot);
      shaft(out, G, 0, 0.05, 33, 39.3, 0.3, detail);
      if (detail === 3) for (let k = 0; k < 7; k++) pane(out, 'stone', F, -2.1 + k * 0.7 - 0.2, -2.1 + k * 0.7 + 0.2, 42.7, 43.1, 0.12, STONE_B);
    }
    kok(out, face(0, 0, 5.75, a), 0, detail > 1 ? 44.1 : 43.95, 2.05, detail, { d0: -1.8, rise: 2.1, icon: detail > 1 ? NAVY : undefined });
    if (detail > 1) kok(out, face(0, 0, 5.75, a + rot), 0, 44.1, 1.1, detail, { d0: -1.6, rise: 1.5 });
  }
  if (detail > 1) {
    ring(out, 'brick', [0, 0], [[43, oct(5.95)], [43.3, oct(6.3)], [43.7, oct(6.35)]], 8, BRICK_B, rot);
    ring(out, 'stone', [0, 0], [[43.7, oct(6.35)], [43.8, oct(6.6)], [44.15, oct(6.6)], [44.2, oct(5.1)]], 8, STONE_B, rot);
  } else ring(out, 'stone', [0, 0], [[43.2, oct(5.9)], [43.9, oct(6.5)], [44.1, oct(5.2)]], 8, STONE_B, rot);
  // The tent: glazed tiles in stripes, pale ribs on its edges.
  const base = [44.1, 5.2],
    tip = [60.6, 1.45];
  const at = (t, a, lift = 0) => {
    const r = oct(lerp(base[1], tip[1], t)) + lift;
    return [r * Math.cos(a), lerp(base[0], tip[0], t), r * Math.sin(a)];
  };
  const rows = [0, 1, 9, 22][detail];
  for (let i = 0; i < 8; i++) {
    const [a, b] = [(i / 8) * TAU + rot, ((i + 1) / 8) * TAU + rot];
    for (let j = 0; j < rows; j++) {
      const [s, t] = [j / rows, (j + 1) / rows];
      if (detail < 3) {
        quad4(out, 'enamel', at(t, a), at(t, b), at(s, b), at(s, a), detail === 1 ? TENT : [NAVY, TILE][j % 2]);
        continue;
      }
      const [p, q, P, Q] = [at(s, a), at(s, b), at(t, a), at(t, b)];
      const mix = (u, v, k) => u.map((x, m) => lerp(x, v[m], k));
      for (let k = 0; k < 3; k++)
        quad4(out, 'enamel', mix(P, Q, k / 3), mix(P, Q, (k + 1) / 3), mix(p, q, (k + 1) / 3), mix(p, q, k / 3), (j + k) % 2 ? TILE : NAVY);
    }
    const [p, q] = [at(0, a, 0.06), at(1, a, 0.06)];
    const w = 0.2;
    const [cx, cz] = [-Math.sin(a) * w, Math.cos(a) * w];
    if (detail > 1)
      quad4(out, 'enamel', [q[0] - cx, q[1], q[2] - cz], [q[0] + cx, q[1], q[2] + cz], [p[0] + cx, p[1], p[2] + cz], [p[0] - cx, p[1], p[2] - cz], YELLOW);
    // Dormers with columns and keel gables standing on the tent.
    if (detail > 1) {
      const F = face(0, 0, 4.65, (i / 8) * TAU);
      fbox(out, 'brick', F, -1.2, 1.2, 46, 50.9, -1.9, 0, BRICK, { bottom: false });
      light(out, F, 0, 47.6, 0.8, 2.9, Math.min(detail, 2), { d: 0.1 });
      kok(out, F, 0, 50.9, 1.2, detail, { d1: detail === 3 ? 0.25 : 0.03, d0: -2.6, rise: 1.9, keel: 0.4 });
      for (const s of [-1, 1]) shaft(out, F, s * 0.78, 0.1, 47.2, 50.8, 0.15, detail);
      if (detail === 3) fbox(out, 'stone', F, -1.1, 1.1, 46.7, 47.2, -0.6, 0.3, STONE, { bottom: true });
    }
  }
  // Lantern.
  const m = [0, 8, 10, 16][detail];
  if (detail > 1) ring(out, 'stone', [0, 0], [[60.2, 1.5], [60.5, 2.3], [61.2, 2.3], [61.4, 1.5]], m, STONE_B);
  ring(out, 'brick', [0, 0], [[60, 1.5], [65, 1.5]], m, BRICK);
  ring(out, 'stone', [0, 0], detail === 3 ? [[64.7, 1.5], [65, 1.9], [65.6, 2], [65.8, 2.35], [66.2, 2.35], [66.25, 1.85]] : [[64.8, 1.5], [66, 2.35], [66.2, 1.85]], m, STONE_B);
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      light(out, face(0, 0, 1.48, (i / 8) * TAU), 0, 61.9, 0.55, 2.3, 2, { d: 0.1 });
      shaft(out, face(0, 0, 1.55, ((i + 0.5) / 8) * TAU), 0, 0.05, detail === 3 ? 61.4 : 61.2, detail === 3 ? 64.8 : 65.2, 0.13, detail);
    }
  dentils(out, [0, 0], 1.95, 65.05, 65.6, 14, detail);
  onion(out, [0, 0], 66.2, 71.8, 2.85, 75, 81, detail, 'swirl');
}

/** The bell tower: chamfered body with the coats of arms, kokoshnik tiers, open belfry, arcade, gold onion. */
function bellTower(out, detail) {
  const c = [TOWER, 0];
  const rot = Math.PI / 8;
  const body = TOWER_PLAN;
  const grow = (k) => body.map(([x, z]) => [x < -20 ? x - k : x, z + Math.sign(z) * k]);
  extrude(out, 'granite', grow(0.5), -2.6, 2.5, GRANITE);
  extrude(out, 'stone', grow(0.35), 2.5, 5.2, STONE_B, { bottom: false });
  extrude(out, 'brick', body, 5.2, TOP - 0.4, BRICK);
  if (detail > 1) {
    extrude(out, 'stone', grow(0.6), 5.1, 5.5, STONE, { bottom: true });
    for (const y of [8.2, 19]) extrude(out, 'stone', grow(0.22), y, y + 0.45, STONE_B, { bottom: true });
    extrude(out, 'brick', grow(0.45), 20.4, 21.6, BRICK_B, { bottom: true });
  }
  extrude(out, 'stone', grow(0.95), 21.2, 22.4, STONE_B, { bottom: true });
  extrude(out, 'copper', grow(1.1), 22.4, TOP - 0.1, COPPER, { bottom: true });
  for (let i = 0; i < body.length; i++) {
    const F0 = wallFace(body[i], body[(i + 1) % body.length]);
    if (F0.length > 16.9) continue; // the side against the nave
    const F = moved(F0, 0, F0.length / 2);
    const hw = F0.length / 2;
    const front = F.normal[0] < -0.9;
    if (front) {
      // Toward the canal: the Crucifixion under a deep arch, with the gilded canopy below it.
      const n = detail === 3 ? 12 : detail === 2 ? 8 : 4;
      const arch = archPts(2.9, 2.9, n);
      lunette(out, 'enamel', F, 0, 14.6, arch, 0.14, NAVY);
      pane(out, 'enamel', F, -2.9, 2.9, 8, 14.6, 0.14, NAVY);
      pane(out, 'gold', F, -0.25, 0.25, 9, 16.2, 0.22, GILT);
      pane(out, 'gold', F, -1.7, 1.7, 13.4, 13.9, 0.22, GILT);
      if (detail > 1) {
        archivolt(out, 'stone', F, 0, 14.6, arch, archPts(3.6, 3.6, n), 0.6, 0, STONE, 0.05);
        for (const s of [-1, 1]) shaft(out, F, s * 3.25, 0.32, 6, 14.6, 0.34, detail);
        pane(out, 'enamel', F, -0.4, 0.4, 10.5, 14.3, 0.3, WHITE);
        const m = archPts(2.6, 2, 8);
        for (let k = 0; k < 8; k++) {
          const p = (q, d, w = 1) => F.P(q[0] * w, 4.6 + q[1], d);
          quad4(out, 'gold', p(m[k], 1.9), p(m[k + 1], 1.9), p(m[k + 1], 0), p(m[k], 0), GOLD);
          quad4(out, 'gold', p(m[k], 0), p(m[k + 1], 0), p(m[k + 1], 1.9), p(m[k], 1.9), GILT);
        }
      }
      continue;
    }
    // Rows of enamelled coats of arms in a brick grid.
    if (detail === 1) {
      pane(out, 'enamel', F, -hw * 0.72, hw * 0.72, 10, 18, 0.14, PANEL);
      continue;
    }
    const cols = Math.max(2, Math.floor((hw * 2 - 1.2) / 1.25));
    const colors = [GILT, NAVY, rgb('9c3b32'), WHITE, COPPER];
    for (let r = 0; r < 8; r++)
      for (let k = 0; k < cols; k++) {
        const u = (k - (cols - 1) / 2) * 1.25,
          y = 9.4 + r * 1.2;
        if (detail === 3) pane(out, 'brick', F, u - 0.46, u + 0.46, y - 0.46, y + 0.46, 0.08, BRICK_B);
        else if ((r + k) % 2) continue;
        pane(out, 'enamel', F, u - 0.27, u + 0.27, y - 0.3, y + 0.3, 0.15, colors[(r * 2 + k * 3) % 5]);
      }
  }
  // Stepped kokoshniks.
  ring(out, 'brick', c, detail > 1 ? [[TOP - 0.2, 8.4], [TOP + 0.05, 6.9], [24.6, 6.8], [24.75, 5.9], [27.5, 5.9]] : [[TOP - 0.2, 8.4], [27.5, 6]], [0, 8, 12, 16][detail], BRICK_B, rot);
  const tiers = detail > 1 ? [[7.55, TOP - 0.1, 1.5, 14, 0], [6.65, 24.6, 1.35, 14, 0.5]] : [[7.5, TOP - 0.1, 2.6, 8, 0]];
  for (const [r, y, w, count, shift] of tiers)
    for (let i = 0; i < count; i++) {
      const a = ((i + shift) / count) * TAU;
      const [x] = [c[0] + r * Math.cos(a)];
      if (x > -13) continue;
      kok(out, face(c[0], c[1], r, a), 0, y, w, detail, { icon: i % 2 ? BLUE : NAVY, d0: -1.4 });
    }
  // The belfry: eight piers, arches between them, keel hoods over.
  const apothem = 5.75;
  const oct = (a) => a / Math.cos(rot);
  ring(out, 'brick', c, [[26.8, oct(6)], [29.3, oct(6)]], 8, BRICK, rot, detail < 2);
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const F = face(c[0], c[1], 6.02, (i / 8) * TAU);
      for (const s of [-1, 1]) {
        const p = (u, y, d) => F.P(s * u, y, d);
        for (const [a, b] of [[[1.6, 27], [0.9, 29.1]], [[0.9, 29.1], [0.2, 27]]])
          quad4(out, 'copper', p(a[0], a[1], 0.32), p(b[0], b[1], 0.32), p(b[0], b[1], 0.02), p(a[0], a[1], 0.02), COPPER);
      }
    }
  if (detail > 1) ring(out, 'stone', c, [[29.2, oct(6)], [29.3, oct(6.3)], [29.7, oct(6.3)]], 8, STONE_B, rot, true);
  if (detail < 2) {
    // From afar the arches are eight dark bays between their piers.
    ring(out, 'brick', c, [[29, 4.4], [34.4, 4.4], [34.4, oct(apothem)], [37.4, oct(apothem)]], 8, BRICK, rot);
    for (let i = 0; i < 8; i++) {
      pane(out, 'glass', face(c[0], c[1], 4.4 * Math.cos(rot), (i / 8) * TAU), -1.5, 1.5, 29.4, 34.3, 0.12, DARK);
      strip(out, 'brick', face(c[0], c[1], oct(apothem), (i / 8) * TAU + rot), -0.85, 0.85, 29.2, 34.5, -2.4, 0.05, BRICK);
    }
  }
  const n = detail === 3 ? 8 : 4;
  for (let i = 0; detail > 1 && i < 8; i++) {
    const a = (i / 8) * TAU;
    const F = face(c[0], c[1], apothem, a);
    const half = apothem * Math.tan(rot);
    // Pier on the corner.
    const G = face(c[0], c[1], oct(apothem), a + rot);
    fbox(out, 'brick', G, -0.85, 0.85, 29.6, 34.2, -1.5, 0.05, BRICK);
    if (detail > 2) for (const s of [-1, 1]) shaft(out, G, s * 0.62, 0.12, 29.7, 33.4, 0.34, detail, BRICK);
    fbox(out, 'stone', G, -1.1, 1.1, 33.3, 34.1, -1.6, 0.6, STONE_B, { bottom: true });
    // Spandrel over the arch, closed behind.
    const opening = archPts(1.45, 1.45, n);
    const top = 37.4;
    for (const [d, sign] of [[0, 1], [-1.2, -1]])
      for (let k = 0; k < n; k++) {
        const [p, q] = [opening[k], opening[k + 1]];
        const quad = [F.P(p[0], 33.9 + p[1], d), F.P(q[0], 33.9 + q[1], d), F.P(q[0], top, d), F.P(p[0], top, d)];
        quad4(out, 'brick', ...(sign > 0 ? quad : quad.reverse()), BRICK);
        if (sign > 0) quad4(out, 'brick', F.P(p[0], 33.9 + p[1], -1.2), F.P(q[0], 33.9 + q[1], -1.2), F.P(q[0], 33.9 + q[1], 0), F.P(p[0], 33.9 + p[1], 0), BRICK_B);
      }
    for (const s of [-1, 1]) {
      const [u0, u1] = s < 0 ? [-half, -1.45] : [1.45, half];
      fbox(out, 'brick', F, u0, u1, 33.9, top, -1.2, 0, BRICK, { bottom: true });
    }
    const hood = archPts(2.25, 3.1, detail === 3 ? 10 : 6, 0.24);
    archivolt(out, 'stone', F, 0, 33.9, hood.map(([p, q]) => [p * 0.72, q * 0.56]), hood, 0.5, -0.1, STONE_B, detail === 3 ? 0.05 : -0.1);
    if (detail === 3) archivolt(out, 'stone', F, 0, 33.9, hood.map(([p, q]) => [p * 0.86, q * 0.82]), hood, 0.66, 0.4, STONE);
  }
  ring(out, 'copper', c, [[37.4, oct(apothem)], [38.6, 4.05]], 8, COPPER_B, rot);
  if (detail > 1) ring(out, 'brick', c, [[36.6, 4.6], [36.61, 0.05]], 8, DARK, rot); // ceiling
  if (detail > 1) {
    for (let i = 0; i < 12; i++) kok(out, face(c[0], c[1], 4.9, (i / 12) * TAU), 0, 37.45, 1.2, detail, { d0: -0.7, icon: detail === 3 && i % 2 ? COPPER : undefined });
    // Bells.
    for (const [dx, dz, r, y] of [[0, 0, 1.5, 32], [2.4, 1.6, 0.85, 33], [-2.3, -1.7, 0.85, 33], [1.6, -2.4, 0.7, 33.3]])
      lathe(out, 'gold', [c[0] + dx, c[1] + dz], [[y, r, r], [y + r * 0.5, r * 0.72, r * 0.72], [y + r * 1.5, r * 0.55, r * 0.55], [y + r * 1.8, 0.12, 0.12]], detail === 3 ? 12 : 6, rgb('7d6a45'), { capBottom: true });
  }
  // The blind arcade under the great dome, gold letters, flared cornice.
  const s = [0, 10, 16, 32][detail];
  if (detail < 2) {
    ring(out, 'brick', c, [[37.5, 4.05], [42.3, 4.05], [44, 4.5]], s, BRICK);
    ring(out, 'stone', c, [[44, 4.5], [44.7, 4.95], [45, 3.1]], s, STONE_B);
  } else {
    ring(out, 'brick', c, [[37.5, 4.05], [42.3, 4.05]], s, BRICK_B);
    ring(out, 'stone', c, [[38.6, 4.05], [38.7, 4.45], [39, 4.45], [39.05, 4.05]], s, STONE);
    for (let i = 0; i < 16; i++) {
      const F = face(c[0], c[1], 4.05, ((i + 0.5) / 16) * TAU);
      if (detail === 3) {
        light(out, F, 0, 39.4, 0.72, 2.3, 2, { d: 0.12 });
        archivolt(out, 'stone', F, 0, 41.3, archPts(0.44, 0.44, 5), archPts(0.78, 0.78, 5), 0.42, 0, STONE);
      } else pane(out, 'glass', F, -0.4, 0.4, 39.4, 41.6, 0.04, GLASS);
      shaft(out, face(c[0], c[1], 4.05, (i / 16) * TAU), 0, 0.22, 39, detail === 3 ? 41.4 : 42.1, 0.2, detail);
    }
    ring(out, 'stone', c, [[42.1, 4.05], [42.2, 4.4], [42.45, 4.42]], s, STONE_B);
    ring(out, 'gold', c, [[42.45, 4.42], [43.15, 4.42]], s, GILT);
    ring(out, 'brick', c, [[43.15, 4.42], [44, 4.5]], s, BRICK_B);
    ring(out, 'stone', c, [[44, 4.5], [44.2, 4.8], [44.9, 4.95], [45, 3.1]], s, STONE_B);
  }
  dentils(out, c, 4.46, 43.3, 43.95, 32, detail);
  onion(out, c, 45, 54.2, 4.75, 57.5, 63, detail);
}

/** The three apses, the ambulatory round them and their gilded onions. */
function apses(out, detail) {
  const deg = Math.PI / 180;
  const arc = (cx, cz, r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => {
    const a = lerp(from, to, i / n) * deg;
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  });
  /** Part of a turned wall between two angles: rows [y, r]. */
  const sweep = (slot, cx, cz, rows, from, to, n, color) => {
    for (let k = 0; k + 1 < rows.length; k++) {
      const [A, B] = [arc(cx, cz, rows[k][1], from, to, n), arc(cx, cz, rows[k + 1][1], from, to, n)];
      for (let i = 0; i < n; i++)
        quad4(out, slot, [A[i + 1][0], rows[k][0], A[i + 1][1]], [A[i][0], rows[k][0], A[i][1]], [B[i][0], rows[k + 1][0], B[i][1]], [B[i + 1][0], rows[k + 1][0], B[i + 1][1]], color);
    }
  };
  const S = [0, 8, 12, 28][detail];
  const half = [0, 6, 10, 20][detail]; // sides of half a turn
  // Ambulatory: granite, pale arcade, copper lean-to.
  const [ax, ar] = [20, 10.1];
  sweep('granite', ax, 0, [[-1.2, ar + 0.15], [2.5, ar + 0.15]], -108, 108, S, GRANITE);
  sweep('stone', ax, 0, detail > 1 ? [[2.5, ar], [4.7, ar], [4.8, ar + 0.45], [5.2, ar + 0.5]] : [[2.5, ar + 0.15], [5.2, ar + 0.5]], -108, 108, S, STONE_B);
  sweep('copper', ax, 0, [[5.2, ar + 0.5], [8.1, 6.4], [8.35, 4.6]], -108, 108, S, COPPER);
  if (detail > 1)
    for (let i = -4; i <= 4; i++) {
      const F = face(ax, 0, ar, i * 20 * deg);
      const n = detail === 3 ? 8 : 4;
      if (i === 0) {
        light(out, F, 0, 0.35, 1.5, 3.4, 2, { d: 0.3 });
        archivolt(out, 'copper', F, 0, 3, archPts(0.85, 1, n, 0.3), archPts(1.3, 1.6, n, 0.4), 0.7, -0.3, COPPER_B, 0.1);
        continue;
      }
      const [slot, color] = i % 2 ? ['granite', PANEL] : ['glass', GLASS];
      if (detail < 3) plate(out, F, 0, 2.6, archPts(1.45, 1.45, n), 0.32, slot, color);
      else {
        archivolt(out, 'stone', F, 0, 2.6, archPts(1.0, 1.0, n), archPts(1.45, 1.45, n), 0.32, 0, STONE);
        lunette(out, slot, F, 0, 2.6, archPts(1, 1, n), 0.2, color);
      }
      pane(out, slot, F, -0.95, 0.95, 0.9, 2.5, 0.34, color);
      if (detail === 3 && i % 2) for (let k = 0; k < 4; k++) pane(out, 'gold', F, -0.6, 0.6, 1.2 + k * 0.28, 1.29 + k * 0.28, 0.4, GILT);
    }
  // The tall middle apse.
  const [mx, mr] = [18.2, 6.8];
  if (detail < 2) {
    sweep('brick', mx, 0, [[7, mr], [18, mr]], -90, 90, half, BRICK);
    sweep('stone', mx, 0, [[18, mr], [19.5, mr + 0.7]], -90, 90, half, STONE_B);
  } else {
    sweep('brick', mx, 0, [[7, mr], [17.6, mr]], -90, 90, half, BRICK);
    sweep('brick', mx, 0, [[17.6, mr], [17.8, mr + 0.3], [18.7, mr + 0.35]], -90, 90, half, BRICK_B);
    sweep('stone', mx, 0, [[18.7, mr + 0.35], [18.9, mr + 0.7], [19.5, mr + 0.7]], -90, 90, half, STONE_B);
  }
  sweep('copper', mx, 0, [[19.5, mr + 0.7], [22, 4.6], [25.9, 0.06]], -90, 270, half * 2, COPPER);
  abox(out, 'brick', [13, 7, -mr], [mx, 19.5, mr], BRICK);
  for (const a of [-72, -36, 0, 36, 72]) {
    const F = face(mx, 0, mr * Math.cos((90 / half) * deg), a * deg);
    light(out, F, 0, 9, 1.5, 5.3, detail, { fw: 0.28 });
    if (detail < 2) continue;
    const n = 6;
    // A pair of arches under a pointed gable over every window.
    for (const s of [-1, 1]) {
      if (detail === 3) archivolt(out, 'stone', F, s * 1, 15.2, archPts(0.72, 0.72, n), archPts(1.05, 1.05, n), 0.45, 0, STONE, 0);
      const p = (u, y, d) => F.P(s * u, y, d);
      quad4(out, 'stone', p(1.75, 16.05, 0.5), p(0, 17.7, 0.5), p(0, 17.1, 0.5), p(1.45, 15.75, 0.5), STONE);
      quad4(out, 'stone', p(1.75, 16.05, 0.5), p(1.75, 16.05, 0), p(0, 17.7, 0), p(0, 17.7, 0.5), STONE);
      if (detail === 3) quad4(out, 'stone', p(1.45, 15.75, 0.5), p(0, 17.1, 0.5), p(0, 17.1, 0), p(1.45, 15.75, 0), STONE);
    }
  }
  if (detail > 1) {
    for (const a of [-90, -54, -18, 18, 54, 90]) {
      const F = face(mx, 0, mr, a * deg);
      shaft(out, F, 0, 0.15, 7.6, 14.6, 0.3, detail);
      fbox(out, 'stone', F, -0.5, 0.5, 14.5, 15.3, -0.1, 0.55, STONE, { bottom: true });
    }
    // Icons along the top; the middle one taller.
    for (const a of [-84, -56, -28, 28, 56, 84]) kok(out, face(mx, 0, 6.4, a * deg), 0, 19.5, 1.4, detail, { icon: GILT, d0: -1.6 });
    const F = face(mx, 0, 6.7, 0);
    fbox(out, 'brick', F, -1.6, 1.6, 19.3, 21.6, -2, 0.1, BRICK);
    kok(out, F, 0, 21.4, 1.75, detail, { icon: GILT, d0: -3, rise: 2.4, keel: 0.4, d1: 0.35 });
    pane(out, 'enamel', F, -0.75, 0.75, 19.8, 22.6, 0.42, GILT);
    pane(out, 'enamel', F, -0.4, 0.4, 19.8, 22, 0.5, FIGURE);
    if (detail === 3)
      for (let i = 0; i < 28; i++) pane(out, 'stone', face(mx, 0, mr + 0.35, (-92 + i * 6.8) * deg), -0.2, 0.2, 17.95, 18.5, 0.08, STONE);
  } else for (const a of [-56, 0, 56]) kok(out, face(mx, 0, 6.4, a * deg), 0, 19.4, 2, 1, { icon: GILT, d0: -1.6 });
  // Its drum and onion.
  const c = [21, 0];
  const g = [0, 7, 10, 12][detail];
  if (detail > 1) ring(out, 'brick', c, [[20.5, 2.7], [24, 2.5], [26.8, 1.75]], 8, BRICK, Math.PI / 8);
  ring(out, 'brick', c, [[detail > 1 ? 26 : 21, 1.55], [30.9, 1.55]], g, BRICK);
  ring(out, 'stone', c, detail > 2 ? [[30.6, 1.55], [30.8, 1.95], [31.5, 2.05], [32.1, 2.1], [32.2, 1.45]] : [[30.8, 1.55], [32, 2.1], [32.2, 1.45]], g, STONE_B);
  if (detail > 1) for (let i = 0; i < 8; i++) shaft(out, face(c[0], c[1], 1.55, (i / 8) * TAU), 0, 0.1, detail === 3 ? 27 : 26.2, detail === 3 ? 30.7 : 31.4, 0.2, detail);
  dentils(out, c, 1.97, 30.95, 31.45, 12, detail);
  onion(out, c, 32.2, 37.2, 2.28, 39.8, 45, detail);
  for (const s of [-1, 1]) {
    // Side apses, tiled half-domes and small onions.
    const [sx, sz] = [16.4, s * 9.7];
    const [from, to] = s > 0 ? [-95, 130] : [-130, 95];
    const n = [0, 5, 10, 15][detail];
    sweep('granite', sx, sz, [[-1.2, 4.1], [2.5, 4.1]], from, to, n, GRANITE);
    if (detail < 2) {
      sweep('stone', sx, sz, [[2.5, 4.1], [5.2, 4.3], [5.7, 3.65]], from, to, n, STONE_B);
      sweep('brick', sx, sz, [[5.7, 3.65], [11.5, 3.65]], from, to, n, BRICK);
      sweep('stone', sx, sz, [[11.5, 3.65], [12.8, 4.2]], from, to, n, STONE_B);
      sweep('enamel', sx, sz, [[12.8, 4.2], [15.3, 1.1]], from, from + 360, n * 1.6, NAVY);
    } else {
      sweep('stone', sx, sz, [[2.5, 4.1], [4.8, 4.1], [4.9, 4.5], [5.3, 4.5], [5.7, 3.65]], from, to, n, STONE_B);
      sweep('brick', sx, sz, [[5.7, 3.65], [11.4, 3.65]], from, to, n, BRICK);
      sweep('stone', sx, sz, detail > 2 ? [[11.4, 3.65], [11.6, 3.95], [12.2, 4], [12.5, 4.25], [12.8, 4.2]] : [[11.4, 3.65], [12, 4], [12.8, 4.2]], from, to, n, STONE_B);
      const rows = detail > 2 ? [[12.8, 4.2], [13.6, 3.85], [14.4, 3.1], [15, 2.1], [15.3, 1.1]] : [[12.8, 4.2], [14.3, 3.2], [15.3, 1.1]];
      rows.slice(0, -1).forEach((row, i) => sweep('enamel', sx, sz, [row, rows[i + 1]], from, from + 360, n * 1.6, i % 2 ? COPPER : NAVY));
    }
    for (const a of [s * 5, s * 50, s * 95]) {
      const F = face(sx, sz, 3.6, a * deg);
      light(out, F, 0, 6.9, 0.85, 3, detail);
      if (detail < 2) continue;
      const m = detail === 3 ? 6 : 3;
      if (detail < 3) plate(out, F, 0, 9.4, archPts(1.15, 1.6, 4, 0.35), 0.35, 'glass', GLASS);
      else archivolt(out, 'stone', F, 0, 9.4, archPts(0.8, 1, m, 0.2), archPts(1.15, 1.6, m, 0.35), 0.4, 0, STONE);
      for (const q of [-1, 1]) shaft(out, F, q * 1.05, 0.15, 5.7, 9.3, 0.19, detail);
      if (detail < 3) plate(out, face(sx, sz, 4.1, a * deg), 0, 2.6, archPts(1.15, 1.15, m), 0.25, 'granite', PANEL);
      else archivolt(out, 'stone', face(sx, sz, 4.1, a * deg), 0, 2.6, archPts(0.8, 0.8, m), archPts(1.15, 1.15, m), 0.3, 0, STONE);
      pane(out, 'granite', face(sx, sz, 4.1, a * deg), -0.75, 0.75, 0.9, 2.5, 0.25, PANEL);
    }
    const q = [16.2, sz];
    const k = [0, 6, 8, 12][detail];
    if (detail > 2) ring(out, 'stone', q, [[14.8, 1.9], [15.4, 1.6], [15.5, 1.12]], k, STONE);
    ring(out, 'brick', q, [[15, 1.12], [18.6, 1.12]], k, BRICK);
    ring(out, 'stone', q, detail > 1 ? [[18.6, 1.12], [18.8, 1.5], [19.3, 1.5], [19.4, 1]] : [[18.6, 1.12], [19.2, 1.5], [19.4, 1]], k, STONE_B);
    onion(out, q, 19.4, 23.2, 1.7, 25.2, 29.4, detail);
  }
}

/** The passage that joins a porch to the side wall of the tower. */
function porchLink(out, s, detail) {
  const z = [s * 8.3, s * 12.3].sort((a, b) => a - b);
  const span = (slot, reach, y0, y1, color, options) =>
    abox(out, slot, [-20.2 - reach, y0, z[0]], [-20.2 + reach, y1, z[1]], color, options);
  span('stone', 3.7, -1.6, 8.25, STONE_B, { bottom: false });
  span('copper', 4, 8.25, 9.1, COPPER);
  if (detail === 0) return;
  span('granite', 3.85, -1.6, 2.4, GRANITE, { bottom: false });
  if (detail > 1) span('brick', 3.8, 5.2, 7.6, BRICK);
}

/** A tent-roofed porch beside the tower: square block, two gabled arcades with glazed tile roofs. */
function porch(out, s, detail) {
  const [cx, cz] = [-20.2, s * 16.2];
  const h = 4.1;
  porchLink(out, s, detail);
  abox(out, 'stone', [cx - h, -1.6, cz - h], [cx + h, 8.2, cz + h], STONE_B, { bottom: false });
  abox(out, 'granite', [cx - h - 0.15, -1.6, cz - h - 0.15], [cx + h + 0.15, 2.4, cz + h + 0.15], GRANITE, { bottom: false });
    abox(out, 'stone', [cx - h - 0.35, 8.2, cz - h - 0.35], [cx + h + 0.35, 8.8, cz + h + 0.35], STONE);
    if (detail > 1) abox(out, 'brick', [cx - h - 0.1, 5.2, cz - h - 0.1], [cx + h + 0.1, 7.6, cz + h + 0.1], BRICK);
  ring(out, 'copper', [cx, cz], [[8.7, 6.2], [11.45, 2.9]], 4, COPPER, Math.PI / 4, true);
  for (let i = 0; i < 4; i++) kok(out, face(cx, cz, h - 0.2, (i * Math.PI) / 2), 0, 8.8, 2.3, detail, { icon: BLUE, d0: -2.6, rise: 2.3, roof: COPPER_B });
  ring(out, 'brick', [cx, cz], [[10, 1.75], [12.9, 1.75]], 8, BRICK, Math.PI / 8);
  if (detail > 2) for (let i = 0; i < 8; i++) kok(out, face(cx, cz, 1.7, (i / 8) * TAU), 0, 11.4, 0.72, detail, { icon: NAVY, d0: -0.7, d1: 0.15 });
  // Spire in blue, white and yellow scales, an eagle on it.
  const rows = [0, 1, 4, 8][detail];
  for (let j = 0; j < rows; j++) {
    const at = (t) => [lerp(12.9, 17.7, t), lerp(1.75, 0.12, t)];
    ring(out, 'enamel', [cx, cz], [at(j / rows), at((j + 1) / rows)], 8, [NAVY, WHITE, YELLOW, WHITE][j % 4], Math.PI / 8, j === rows - 1);
  }
  if (detail > 1) {
    ring(out, 'gold', [cx, cz], [[17.5, 0.25], [18.2, 0.2]], 6, GOLD);
    for (const q of [-1, 1]) tri(out, 'gold', [cx, 18.1, cz], [cx, 19.4, cz + q * 0.75], [cx, 19.3, cz], GOLD);
    for (const q of [-1, 1]) tri(out, 'gold', [cx, 18.1, cz], [cx, 19.3, cz], [cx, 19.4, cz + q * 0.75], GOLD);
  }
  // Gabled arcades toward the street and toward the canal.
  for (const [a, reach] of [[(s * Math.PI) / 2, 3.2], [Math.PI, 3]]) {
    const F = face(cx, cz, h, a);
    const w = 2.75;
    const [eave, ridge] = [5.3, 8.6];
    const arch = archPts(1.55, 1.55, detail === 3 ? 10 : 5);
    if (detail < 2) {
      fbox(out, 'stone', F, -w, w, -1.6, eave, 0, reach, STONE_B);
      pane(out, 'glass', F, -1.5, 1.5, 0.3, 4.2, reach + 0.15, DARK);
    } else {
      // Two squat piers in front, the arch between them.
      for (const q of [-1, 1]) {
        fbox(out, 'granite', F, q * 2.15 - 0.6, q * 2.15 + 0.6, -1.6, 1, reach - 1.2, reach, GRANITE);
        const [x, , z] = F.P(q * 2.15, 0, reach - 0.6);
        lathe(out, 'stone', [x, z], [[1, 0.42, 0.42], [1.7, 0.62, 0.62], [2.4, 0.42, 0.42], [2.7, 0.62, 0.62]], detail === 3 ? 10 : 6, STONE, { capTop: true });
        fbox(out, 'stone', F, q * 2.15 - 0.6, q * 2.15 + 0.6, 2.7, eave, 0, reach, STONE, { bottom: true });
      }
      for (let i = 0; i + 1 < arch.length; i++) {
        const [p, q] = [arch[i], arch[i + 1]];
        quad4(out, 'stone', F.P(p[0], 2.7 + p[1], reach), F.P(q[0], 2.7 + q[1], reach), F.P(q[0], eave, reach), F.P(p[0], eave, reach), STONE);
        quad4(out, 'stone', F.P(p[0], 2.7 + p[1], 0), F.P(q[0], 2.7 + q[1], 0), F.P(q[0], 2.7 + q[1], reach), F.P(p[0], 2.7 + p[1], reach), STONE_B);
      }
      light(out, F, 0, 0.3, 2.2, 3.6, 2, { d: 0.25 });
      fbox(out, 'granite', F, -w, w, -1.6, 0.3, 0, reach + 0.6, GRANITE);
      if (detail === 3) archivolt(out, 'stone', F, 0, 2.7, arch, archPts(2, 2, 10), reach + 0.14, reach - 0.1, WHITE);
    }
    tri(out, 'brick', F.P(-w, eave, reach), F.P(w, eave, reach), F.P(0, ridge - 0.25, reach), PANEL);
    if (detail > 1) {
      pane(out, 'enamel', F, -0.9, 0.9, eave + 0.3, eave + 1.7, reach + 0.08, NAVY);
      pane(out, 'gold', F, -0.3, 0.3, eave + 0.4, eave + 1.5, reach + 0.14, GILT);
    }
    const [cu, cr] = [[0, 1, 3, 7][detail], [0, 1, 2, 6][detail]];
    for (const q of [-1, 1])
      for (let i = 0; i < cu; i++)
        for (let j = 0; j < cr; j++) {
          const p = (m, k) => {
            const t = k / cr;
            return F.P(q * lerp(w + 0.45, 0, t), lerp(eave - 0.35, ridge, t), lerp(-0.4, reach + 0.5, m / cu));
          };
          const tile = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
          // Both slopes look up: the one on the other side of the ridge runs the other way round.
          const [e, g] = [1, 2].map((k) => tile[k].map((v, axis) => v - tile[0][axis]));
          if (e[2] * g[0] - e[0] * g[2] < 0) tile.reverse();
          quad4(out, 'enamel', ...tile, [YELLOW, GREEN, WHITE, NAVY][(i + j * 2) % 4]);
        }
    // The underside of the eaves, from the tiles back to the wall.
    if (detail > 1)
      for (const q of [-1, 1]) {
        const y = eave - 0.35;
        const under = [F.P(q * w, y, 0), F.P(q * (w + 0.45), y, 0), F.P(q * (w + 0.45), y, reach + 0.5), F.P(q * w, y, reach + 0.5)];
        const [e, g] = [1, 2].map((k) => under[k].map((v, axis) => v - under[0][axis]));
        if (e[2] * g[0] - e[0] * g[2] > 0) under.reverse();
        quad4(out, 'stone', ...under, STONE_B);
      }
    if (detail < 2) continue;
    // Gilt fretwork on the verge and the ridge.
    for (const q of [-1, 1]) {
      const p = (u, y, d) => F.P(q * u, y, d);
      quad4(out, 'gold', p(w + 0.5, eave - 0.75, reach + 0.55), p(0, ridge - 0.4, reach + 0.55), p(0, ridge + 0.1, reach + 0.55), p(w + 0.5, eave - 0.3, reach + 0.55), GILT);
      quad4(out, 'gold', p(w + 0.5, eave - 0.75, reach + 0.5), p(w + 0.5, eave - 0.3, reach + 0.5), p(0, ridge + 0.1, reach + 0.5), p(0, ridge - 0.4, reach + 0.5), GILT);
    }
    fbox(out, 'gold', F, -0.08, 0.08, ridge - 0.05, ridge + 0.6, 0.4, reach + 0.5, GILT);
  }
}

/** The skyline level: the same masses as closed turned solids. */
function skyline(out) {
  // Rows [y, apothem]; a last row of radius 0 closes in a point.
  const turned = (slot, c, rows, sides, color, rotation = Math.PI / sides) => {
    const wide = rows.map(([y, r]) => [y, r / Math.cos(Math.PI / sides)]);
    const pointed = rows.at(-1)[1] === 0;
    const body = pointed ? wide.slice(0, -1) : wide;
    if (body.length > 1) lathe(out, slot, c, body.map(([y, r]) => [y, r, r]), sides, color, { rotation, capTop: false });
    if (!pointed) return;
    const [y, r] = body.at(-1);
    const at = (q) => [c[0] + r * Math.cos(rotation + (q / sides) * TAU), y, c[1] + r * Math.sin(rotation + (q / sides) * TAU)];
    for (let q = 0; q < sides; q++) tri(out, slot, at(q + 1), at(q), [c[0], wide.at(-1)[0], c[1]], color);
  };
  const bulb = (c, y0, y1, R, tip, slot, color, sides = 6) =>
    turned(slot, c, [[y0, R * 0.72], [lerp(y0, y1, 0.42), R], [lerp(y0, y1, 0.74), R * 0.7], [tip, 0]], sides, color);
  abox(out, 'brick', [-E, -1.2, -N], [E, TOP - 0.2, N], BRICK, { bottom: false });
  abox(out, 'copper', [-E - 0.7, TOP - 1.7, -N - 1.4], [E + 0.7, TOP + 0.05, N + 1.4], COPPER);
  for (const s of [-1, 1]) {
    const F = facade([0, s * N], [s, 0]);
    fbox(out, 'granite', F, -13.9, 13.9, -1.2, 5, -0.5, 0.4, STONE_B);
    for (const u of [-12.4, -6, 6, 12.4]) fbox(out, 'brick', F, u - 1.4, u + 1.4, 5, TOP - 1.7, -0.5, 1.1, BRICK_B);
    pane(out, 'glass', F, -3.3, 3.3, 7, 18, 0.2, PANEL);
    gable(out, F, 0);
    porchLink(out, s, 0);
    const [cx, cz] = [-20.2, s * 16.2];
    abox(out, 'stone', [cx - 4.1, -1.6, cz - 4.1], [cx + 4.1, 8.4, cz + 4.1], STONE_B, { bottom: false });
    turned('copper', [cx, cz], [[8.4, 4.1], [12.4, 0]], 4, COPPER);
    turned('enamel', [cx, cz], [[11.2, 1.9], [18.4, 0]], 4, WHITE);
    for (const [a, reach] of [[(s * Math.PI) / 2, 3.2], [Math.PI, 3]]) {
      const G = face(cx, cz, 4.1, a);
      fbox(out, 'stone', G, -2.75, 2.75, -1.6, 5.3, 0, reach, STONE_B);
      tri(out, 'stone', G.P(-2.75, 5.3, reach), G.P(2.75, 5.3, reach), G.P(0, 8.4, reach), PANEL);
      quad4(out, 'enamel', G.P(-2.75, 5.3, reach), G.P(0, 8.4, reach), G.P(0, 8.4, -0.4), G.P(-2.75, 5.3, -0.4), GREEN);
      quad4(out, 'enamel', G.P(2.75, 5.3, -0.4), G.P(0, 8.4, -0.4), G.P(0, 8.4, reach), G.P(2.75, 5.3, reach), GREEN);
    }
  }
  for (const [x, z, color] of [[-1, 1, BLUE], [1, 1, GREEN], [1, -1, WHITE], [-1, -1, GREEN]]) {
    const c = [x * DOME, z * DOME];
    turned('brick', c, [[TOP - 0.2, 4], [27, 2.7], [33, 2.81]], 6, BRICK);
    bulb(c, 33, 42.8, 3.9, 45.5, 'enamel', color);
  }
  turned('brick', [0, 0], [[TOP - 0.2, 7.6], [31, 7.9], [33, 6], [43.9, 6.2]], 8, BRICK);
  turned('enamel', [0, 0], [[43.9, 6.2], [60.4, 1.75], [61, 0]], 8, TENT);
  turned('brick', [0, 0], [[60, 1.6], [66.2, 2.16]], 6, BRICK);
  bulb([0, 0], 66.2, 72, 3, 76, 'enamel', BLUE);
  const c = [TOWER, 0];
  extrude(out, 'brick', TOWER_PLAN, -2.6, TOP - 1.4, BRICK);
  extrude(out, 'copper', TOWER_PLAN.map(([x, z]) => [x < -20 ? x - 0.9 : x, z + Math.sign(z) * 0.9]), TOP - 1.4, TOP - 0.1, COPPER, { bottom: true });
  turned('brick', c, [[TOP - 0.2, 7.6], [29.4, 6], [36.6, 6], [38.5, 4.2], [45, 3.46]], 8, BRICK);
  bulb(c, 45, 54.8, 4.8, 58.5, 'gold', GOLD, 8);
  turned('stone', [20, 0], [[-1.2, 10.2], [5.2, 10.4]], 10, STONE_B);
  turned('copper', [20, 0], [[5.2, 10.4], [8.1, 6.4]], 10, COPPER);
  turned('brick', [18.2, 0], [[7, 6.8], [19.4, 7.2]], 8, BRICK);
  turned('copper', [18.2, 0], [[19.4, 7.2], [26, 0]], 8, COPPER);
  turned('brick', [21, 0], [[22, 1.6], [32.2, 1.69]], 5, BRICK);
  bulb([21, 0], 32.2, 37.6, 2.35, 40.5, 'gold', GOLD, 5);
  for (const s of [-1, 1]) {
    turned('brick', [16.4, s * 9.7], [[-1.2, 4], [12.8, 4]], 6, BRICK);
    turned('enamel', [16.4, s * 9.7], [[12.8, 4], [15.8, 0]], 6, NAVY);
    turned('gold', [16.2, s * 9.7], [[14.6, 1.2], [21.8, 1.75], [25.4, 0]], 5, GOLD);
  }
}

function build(out, detail) {
  if (detail === 0) return skyline(out);
  // Nave.
  abox(out, 'brick', [-E, -1.2, -N], [E, TOP - 0.2, N], BRICK, { bottom: false });
  const south = facade([0, N], [1, 0]),
    north = facade([0, -N], [-1, 0]);
  longSide(out, south, detail);
  longSide(out, north, detail);
  for (const s of [-1, 1]) {
    const F = facade([s * E, 0], [0, -s]);
    for (const q of [-1, 1]) {
      const [u0, u1] = q < 0 ? [-N, -7.4] : [7.4, N];
      cornice(out, F, u0, u1, 0.9, detail);
      const u = q * 13.3;
      fbox(out, 'brick', F, u - 1.35, u + 1.35, -1.2, 20.3, -0.5, 1.05, BRICK_B);
      if (detail > 1) {
        for (const y of [13.9, 15.5, 17.1, 18.7]) {
          if (detail === 3) pane(out, 'brick', F, u - 0.62, u + 0.62, y - 0.62, y + 0.62, 1.12, PANEL);
          pane(out, 'enamel', F, u - 0.3, u + 0.3, y - 0.3, y + 0.3, 1.2, NAVY);
        }
        fbox(out, 'stone', F, u - 1.55, u + 1.55, 19.5, 20.3, -0.4, 1.35, STONE, { bottom: true });
      }
    }
  }
  gable(out, south, detail);
  gable(out, north, detail);
  abox(out, 'copper', [-E - 0.6, TOP - 0.3, -N - 0.6], [E + 0.6, TOP + 0.05, N + 0.6], COPPER, { bottom: false });
  cornerDome(out, -1, 1, 'southwest', detail);
  cornerDome(out, 1, 1, 'southeast', detail);
  cornerDome(out, 1, -1, 'northeast', detail);
  cornerDome(out, -1, -1, 'northwest', detail);
  tent(out, detail);
  bellTower(out, detail);
  apses(out, detail);
  porch(out, 1, detail);
  porch(out, -1, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['granite', 'brick', 'copper', 'stone', 'glass', 'enamel', 'gold'],
  });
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
