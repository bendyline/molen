/**
 * Rotorua Museum, the Bath House of 1908 in Rotorua's Government Gardens, with the north and south ends that completed its
 * plan in 2008 and 2011: a tall half-timbered centre with its canted bay window over the porch, cross-gabled roof and spired
 * lantern; low ranges with white verandas and dormers on either side; a pair of steep timbered gables to each wing with a
 * railed viewing platform and its four gableted lanterns behind them; ventilators with tiled caps along every ridge; clay
 * tiles, dark timbers and cream panels; two date palms, clipped hedges and the steps up the grass bank.
 *
 * Frame (footprint.json): the front faces +Z (west, over the greens), +X runs south, Y = 0 is the drive before the porch.
 * The plan is the mapped outline; heights are read from the photographs listed in reference-observations.json, scaled to its
 * 105 m length. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.92 },
  tile: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.82 },
  timber: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.78 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.08 },
  leaf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const CREAM = ['e6d6a8', 'e2d1a1', 'e9daae'].map(rgb),
  PLINTH = rgb('e8dcb8'),
  SHADE = rgb('cfbd8c'),
  TIMBER = rgb('4a362d'),
  TIMBER_DARK = rgb('3a2a24'),
  TIMBER_LIT = rgb('58423a'),
  TILE = ['ae5839', 'a85435', 'b35d3d'].map(rgb),
  TILE_DARK = rgb('96482e'),
  WHITE = rgb('e9e6dc'),
  LEAD = rgb('9a9c9b'),
  PANE = ['3b434a', '454e55', '333a41'].map(rgb),
  SMALL = ['b9b48f', '9aa58c', 'b39a86', '8f9fa6'].map(rgb),
  GREEN = rgb('2f5a48'),
  STONE = rgb('9d968a'),
  STEP = rgb('aaa397'),
  HEDGE = ['4b6530', '445d2c', '536e36'].map(rgb),
  BARK = rgb('6f5a45'),
  FROND = ['4f6b35', '5a763b', '445e2f', '66803f'].map(rgb),
  DATE = rgb('b9702f');

const FOOT = -1.6;
const pick = (detail, ...values) => values[detail];
const mix = (a, b, f) => a + (b - a) * f;
const blend = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const minus = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const d = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
  return a.map((v) => v / d);
};
const hash = (...n) => {
  let v = 17;
  for (const x of n) v = (v * 31 + Math.round(x * 7) + 97) % 9973;
  return v;
};

/** A flat patch on a facade, d metres proud. */
const plate = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** A timber on a facade from [u, y] to [u, y]. */
function brace(out, F, [u0, y0], [u1, y1], w, d, color = TIMBER) {
  const L = Math.sqrt((u1 - u0) ** 2 + (y1 - y0) ** 2);
  const [nu, ny] = [((-(y1 - y0) / L) * w) / 2, (((u1 - u0) / L) * w) / 2];
  quad4(out, 'timber', F.P(u0 - nu, y0 - ny, d), F.P(u1 - nu, y1 - ny, d), F.P(u1 + nu, y1 + ny, d), F.P(u0 + nu, y0 + ny, d), color);
}
/** A curved brace: a quarter of an arch from the post at [u, y] out to a rail `rise` above it. */
function curve(out, F, u, y, reach, rise, detail, w = 0.16, d = 0.07) {
  const n = detail === 3 ? 4 : 2;
  const P = (i) => {
    const a = (i / n) * (Math.PI / 2);
    return [u + reach * (1 - Math.cos(a)), y + rise * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) brace(out, F, P(i), P(i + 1), w, d, TIMBER);
}
/** A facade from plan point a to b, outside on its right-hand side as `facade` has it; u from 0 to `length`. */
function side(a, b) {
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  return { ...F, length: Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) };
}

/** A pair of casements in a white frame, `rows` of small colored panes above the tall ones. */
function casement(out, F, u, y0, y1, w, detail, { lights = 2, transom = 0, rows = 0, d = 0.05 } = {}) {
  if (detail < 1) return;
  const [a, b] = [u - w / 2, u + w / 2];
  plate(out, 'timber', F, a - 0.13, b + 0.13, y0 - 0.12, y1 + 0.12, d, TIMBER_DARK);
  const split = transom ? mix(y1, y0, transom) : y1;
  plate(out, 'glass', F, a, b, y0, split, d + 0.05, PANE[hash(u, y0) % 3]);
  if (transom) plate(out, 'glass', F, a, b, split + 0.08, y1, d + 0.05, SMALL[hash(u, y1) % 2]);
  if (detail < 2) return;
  const t = detail === 3 ? 0.045 : 0.06;
  const bar = (u0, u1, v0, v1) => plate(out, 'timber', F, u0, u1, v0, v1, d + 0.09, WHITE);
  for (let i = 0; i <= lights; i++) {
    const x = mix(a, b, i / lights);
    bar(x - t, x + t, y0, y1);
  }
  bar(a, b, y0 - t, y0 + t);
  bar(a, b, y1 - t, y1 + t);
  if (!transom) return;
  bar(a, b, split - 0.02, split + 0.1);
  if (detail < 3) return;
  for (let r = 0; r < rows; r++) {
    const [v0, v1] = [mix(split + 0.08, y1, r / rows), mix(split + 0.08, y1, (r + 1) / rows)];
    if (r) bar(a, b, v0 - 0.07, v0 + 0.07);
    for (let i = 0; i < lights; i++) {
      const [x0, x1] = [mix(a, b, i / lights) + t, mix(a, b, (i + 1) / lights) - t];
      for (const f of [1 / 3, 2 / 3]) {
        plate(out, 'timber', F, mix(x0, x1, f) - 0.018, mix(x0, x1, f) + 0.018, v0, v1, d + 0.075, WHITE);
        plate(out, 'timber', F, x0, x1, mix(v0, v1, f) - 0.018, mix(v0, v1, f) + 0.018, d + 0.075, WHITE);
      }
      // A few panes in color.
      const k = hash(u, r, i) % 4;
      plate(out, 'glass', F, mix(x0, x1, (k % 3) / 3), mix(x0, x1, ((k % 3) + 1) / 3), mix(v0, v1, 1 / 3), mix(v0, v1, 2 / 3), d + 0.06, SMALL[k]);
    }
  }
}

/** Rails and studs over a cream wall. */
function framing(out, F, u0, u1, rails, studs, detail) {
  if (detail < 1) return;
  const w = pick(detail, 0, 0.26, 0.19, 0.16);
  for (const y of rails) plate(out, 'timber', F, u0, u1, y - w / 2, y + w / 2, 0.075, TIMBER);
  for (const [n, y0, y1] of studs) {
    const count = detail === 1 ? Math.max(1, Math.round(n / 3.2)) : n;
    for (let i = 0; i <= count; i++) {
      const u = mix(u0 + w / 2, u1 - w / 2, i / count);
      plate(out, 'timber', F, u - w / 2, u + w / 2, y0, y1, 0.06, TIMBER);
    }
  }
}

/** Wall of a range: cream panels over a smooth plinth that steps out. */
function wallOf(out, F, u0, u1, top, detail, { plinth = 1.7, color = CREAM[0] } = {}) {
  plate(out, 'wall', F, u0, u1, plinth, top, 0, color);
  plate(out, 'wall', F, u0, u1, FOOT, plinth, 0.14, PLINTH);
  quad4(out, 'wall', F.P(u0, plinth, 0.14), F.P(u1, plinth, 0.14), F.P(u1, plinth, 0), F.P(u0, plinth, 0), PLINTH);
}

/** One tiled slope between an eaves line a→b (left to right seen from outside) and its ridge line c→d above it. */
function slope(out, a, b, c, d, detail, tone = 0) {
  const n = pick(detail, 1, 1, 4, 16);
  for (let i = 0; i < n; i++) {
    const [f, g] = [i / n, (i + 1) / n];
    quad4(out, 'tile', blend(a, d, f), blend(b, c, f), blend(b, c, g), blend(a, d, g), detail < 2 ? TILE[0] : TILE[hash(i, tone, a[0]) % 3]);
  }
}
/** Crested ridge tiles between two points along X or Z. */
function crest(out, a, b, detail) {
  if (detail < 2) return;
  const alongX = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]);
  const w = 0.14;
  const lo = [Math.min(a[0], b[0]) - (alongX ? 0 : w), a[1] - 0.06, Math.min(a[2], b[2]) - (alongX ? w : 0)];
  const hi = [Math.max(a[0], b[0]) + (alongX ? 0 : w), a[1] + 0.16, Math.max(a[2], b[2]) + (alongX ? w : 0)];
  abox(out, 'tile', lo, hi, TILE_DARK, { bottom: false });
  if (detail < 3) return;
  const L = alongX ? hi[0] - lo[0] : hi[2] - lo[2];
  const n = Math.round(L / 0.95);
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n;
    const p = [mix(a[0], b[0], f), a[1] + 0.16, mix(a[2], b[2], f)];
    const [dx, dz] = alongX ? [0.17, 0] : [0, 0.17];
    const q = [[p[0] - dx, p[1], p[2] - dz], [p[0] + dx, p[1], p[2] + dz], [p[0] + dx, p[1] + 0.2, p[2] + dz], [p[0] - dx, p[1] + 0.2, p[2] - dz]];
    quad4(out, 'tile', ...q, TILE_DARK);
    quad4(out, 'tile', ...q.slice().reverse(), TILE_DARK);
  }
}
/** A closed profile of revolution. */
function turned(out, slot, [cx, cz], rows, sides, color, turn = 0) {
  const P = (row, i) => {
    const a = turn + (i / sides) * 2 * Math.PI;
    return [cx + row[1] * Math.cos(a), row[0], cz + row[1] * Math.sin(a)];
  };
  for (let k = 0; k + 1 < rows.length; k++)
    for (let i = 0; i < sides; i++) {
      const [a, b, c, d] = [P(rows[k], i), P(rows[k], i + 1), P(rows[k + 1], i + 1), P(rows[k + 1], i)];
      const tone = Array.isArray(color[0]) ? color[k % color.length] : color;
      if (rows[k][1] < 1e-6) tri(out, slot, a, d, c, tone);
      else if (rows[k + 1][1] < 1e-6) tri(out, slot, a, d, b, tone);
      else quad4(out, slot, a, d, c, b, tone);
    }
}
/** Dark turned finial. */
function finial(out, [x, y, z], h, detail) {
  if (detail < 1) return;
  if (detail < 3) return turned(out, 'timber', [x, z], [[y - 0.1, 0.13], [y + h, 0]], 4, TIMBER_DARK);
  turned(out, 'timber', [x, z], [[y - 0.15, 0.1], [y + h * 0.35, 0.09], [y + h * 0.42, 0.2], [y + h * 0.55, 0.17], [y + h * 0.7, 0.07], [y + h, 0]], 6, TIMBER_DARK);
}

/**
 * A steep timbered gable on a front F between u0 and u1 (feet at y0, point at y1): cream field, bargeboards standing `over`
 * metres out, posts, curved braces and rails; `win` puts a window in it.
 */
function gable(out, F, u0, u1, y0, y1, detail, { over = 0.5, board = 0.42, rails = [], win, posts = 6, braces = true, foot = 0.35 } = {}) {
  const m = (u0 + u1) / 2;
  tri(out, 'wall', F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(m, y1, 0), CREAM[1]);
  const half = (u1 - u0) / 2;
  const at = (y) => half * (1 - (y - y0) / (y1 - y0));
  // Bargeboards, with their underside against the wall.
  for (const s of [-1, 1]) {
    const e = [m + s * (half + foot), y0 - (foot * (y1 - y0)) / half],
      t = [m, y1];
    const drop = board * 1.35;
    const quad = (d) => [F.P(e[0], e[1] - drop * 0.5, d), F.P(e[0], e[1] + 0.12, d), F.P(t[0], t[1] + 0.12, d), F.P(t[0], t[1] - drop, d)];
    const q = quad(over);
    quad4(out, 'timber', ...(s < 0 ? q.reverse() : q), TIMBER);
    if (detail >= 2) {
      const [p, r] = [quad(over), quad(0)];
      const under = [p[0], p[3], r[3], r[0]];
      quad4(out, 'timber', ...(s < 0 ? under.reverse() : under), TIMBER_DARK);
    }
    if (detail === 3) {
      // Cusped edge of the board.
      const n = Math.max(4, Math.round((y1 - y0) / 0.55));
      for (let i = 0; i < n; i++) {
        const [f, g] = [(i + 0.12) / n, (i + 0.88) / n];
        const [a, b] = [[mix(e[0], t[0], f), mix(e[1] - drop * 0.5, t[1] - drop, f)], [mix(e[0], t[0], g), mix(e[1] - drop * 0.5, t[1] - drop, g)]];
        const c = [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) - 0.26];
        const tr = [F.P(a[0], a[1], over - 0.03), F.P(c[0], c[1], over - 0.03), F.P(b[0], b[1], over - 0.03)];
        tri(out, 'timber', ...(s < 0 ? tr : tr.reverse()), TIMBER);
      }
    }
  }
  if (detail < 1) return;
  const w = pick(detail, 0, 0.24, 0.18, 0.16);
  plate(out, 'timber', F, u0 + 0.1, u1 - 0.1, y0 - 0.1, y0 + 0.22, 0.09, TIMBER_DARK);
  for (const y of rails) plate(out, 'timber', F, m - at(y) + 0.1, m + at(y) - 0.1, y - w / 2, y + w / 2, 0.08, TIMBER);
  const first = rails[0] ?? mix(y0, y1, 0.3);
  for (let i = 1; i < posts; i++) {
    const u = mix(u0, u1, i / posts);
    const top = y0 + (y1 - y0) * (1 - Math.abs(u - m) / half) - board * 1.2;
    if (top > y0 + 0.3) plate(out, 'timber', F, u - w / 2, u + w / 2, y0, top, 0.065, TIMBER);
    if (detail < 2 || !braces) continue;
    const rise = Math.min(first - y0 - 0.1, top - y0 - 0.1);
    if (rise < 0.35) continue;
    const reach = ((u1 - u0) / posts) * 0.85;
    curve(out, F, u, y0 + 0.2, u < m ? reach : -reach, rise - 0.1, detail, w * 0.8);
  }
  if (detail >= 2 && rails.length) {
    const y = rails.at(-1);
    const h = y1 - y - board;
    if (h > 0.7) for (const s of [-1, 1]) curve(out, F, m + s * at(y) * 0.6, y, -s * at(y) * 0.52, h * 0.85, detail, w * 0.8);
  }
  if (win) casement(out, F, m, win[0], win[1], win[2], detail, { lights: win[3] ?? 2, transom: detail === 3 ? 0.4 : 0, rows: 1, d: 0.09 });
}

/** A ventilator on a ridge: tiled base, eight posts under a conical tiled cap, cross finial. */
function ventilator(out, x, y, z, size, detail) {
  const s = size;
  const sides = pick(detail, 4, 4, 6, 8);
  if (detail < 2) {
    turned(out, 'timber', [x, z], [[y - 0.4, 0.62 * s], [y + 1.4 * s, 0.62 * s]], 4, TIMBER, Math.PI / 4);
    turned(out, 'tile', [x, z], [[y + 1.4 * s, 0.95 * s], [y + 3.2 * s, 0]], 4, TILE[0], Math.PI / 4);
    return;
  }
  turned(out, 'tile', [x, z], [[y - 0.95 * s, 1.15 * s], [y + 0.12 * s, 0.82 * s]], sides, TILE[1], Math.PI / 8);
  turned(out, 'timber', [x, z], [[y + 0.1 * s, 0.92 * s], [y + 0.26 * s, 0.92 * s], [y + 0.27 * s, 0]], sides, TIMBER_DARK, Math.PI / 8);
  turned(out, 'timber', [x, z], [[y + 0.2 * s, 0.4 * s], [y + 1.42 * s, 0.4 * s]], pick(detail, 4, 4, 6, 6), TIMBER_DARK);
  if (detail >= 2)
    for (let i = 0; i < 8; i += detail === 3 ? 1 : 2) {
      const a = Math.PI / 8 + (i / 8) * 2 * Math.PI;
      const [px, pz] = [x + 0.72 * s * Math.cos(a), z + 0.72 * s * Math.sin(a)];
      const w = 0.075 * s;
      abox(out, 'timber', [px - w, y + 0.2 * s, pz - w], [px + w, y + 1.36 * s, pz + w], TIMBER, { bottom: false });
    }
  turned(out, 'timber', [x, z], [[y + 1.3 * s, 0.8 * s], [y + 1.42 * s, 1.04 * s]], sides, TIMBER_DARK, Math.PI / 8);
  turned(out, 'tile', [x, z], [[y + 1.42 * s, 1.08 * s], [y + 1.72 * s, 0.74 * s], [y + 2.4 * s, 0.42 * s], [y + 3 * s, 0.16 * s]], sides, TILE, Math.PI / 8);
  turned(out, 'timber', [x, z], [[y + 2.95 * s, 0.19 * s], [y + 3.2 * s, 0.07 * s], [y + 3.75 * s, 0]], 5, TIMBER_DARK);
  if (detail === 3) abox(out, 'timber', [x - 0.03, y + 3.42 * s, z - 0.13 * s], [x + 0.03, y + 3.5 * s, z + 0.13 * s], TIMBER_DARK);
}

/** A lantern of the viewing platforms: four posts under a cap of four little gables. */
function gabletLantern(out, x, y, z, detail) {
  const h = 1.95,
    s = 0.78;
  if (detail < 2) {
    abox(out, 'timber', [x - 0.55, y, z - 0.55], [x + 0.55, y + h, z + 0.55], TIMBER, { bottom: false });
    turned(out, 'tile', [x, z], [[y + h, 1.25], [y + h + 1.7, 0]], 4, TILE[0], Math.PI / 4);
    return;
  }
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) abox(out, 'timber', [x + a * s - 0.1, y, z + b * s - 0.1], [x + a * s + 0.1, y + h, z + b * s + 0.1], TIMBER, { bottom: false });
  abox(out, 'timber', [x - s - 0.12, y + h - 0.2, z - s - 0.12], [x + s + 0.12, y + h, z + s + 0.12], TIMBER_DARK);
  const peak = y + h + 1.15,
    top = [x, y + h + 1.75, z],
    e = s + 0.2;
  const corners = [[-e, e], [e, e], [e, -e], [-e, -e]].map(([a, b]) => [x + a, y + h, z + b]);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [corners[i], corners[(i + 1) % 4]];
    const m = [(a[0] + b[0]) / 2, peak, (a[2] + b[2]) / 2];
    const n = unit(cross(minus(b, a), [0, 1, 0])).map((v) => v * 0.16);
    const out1 = (p) => p.map((v, k) => v + n[k]);
    tri(out, 'timber', a, b, m, TIMBER);
    // Two slopes of each gablet back to the point.
    tri(out, 'tile', out1(a), out1(m), top, TILE[1]);
    tri(out, 'tile', out1(m), out1(b), top, TILE[2]);
    tri(out, 'tile', a, top, corners[i], TILE[0]);
    if (detail < 2) continue;
    quad4(out, 'timber', a, m, out1(m), out1(a), TIMBER_DARK);
    quad4(out, 'timber', m, b, out1(b), out1(m), TIMBER_DARK);
    if (detail === 3) finial(out, out1(m), 0.42, 2);
  }
  turned(out, 'timber', [x, z], [[top[1] - 0.12, 0.12], [top[1] + 0.35, 0.07], [top[1] + 0.8, 0]], 5, TIMBER_DARK);
}

// ---------------------------------------------------------------- roofs along X
/** A long range with its ridge along X: walls are drawn elsewhere; `ends` closes the gables at x0 and x1. */
function range(out, x0, x1, zBack, zFront, yBack, yFront, yRidge, zRidge, detail, { ends = [true, true], over = 0.55 } = {}) {
  const drop = (z, y) => y - (over * (yRidge - y)) / Math.abs(z - zRidge);
  const [f, b] = [zFront + over, zBack - over];
  const [yf, yb] = [drop(zFront, yFront), drop(zBack, yBack)];
  const [a0, a1] = [x0 - (ends[0] ? 0.5 : 0), x1 + (ends[1] ? 0.5 : 0)];
  slope(out, [a0, yf, f], [a1, yf, f], [a1, yRidge, zRidge], [a0, yRidge, zRidge], detail);
  slope(out, [a1, yb, b], [a0, yb, b], [a0, yRidge, zRidge], [a1, yRidge, zRidge], detail, 1);
  crest(out, [a0, yRidge, zRidge], [a1, yRidge, zRidge], detail);
  if (detail >= 2) {
    // Dark eaves board and soffit.
    quad4(out, 'timber', [a0, yf - 0.24, f - 0.03], [a1, yf - 0.24, f - 0.03], [a1, yf - 0.01, f], [a0, yf - 0.01, f], TIMBER_DARK);
    quad4(out, 'timber', [a1, yf - 0.24, f - 0.03], [a0, yf - 0.24, f - 0.03], [a0, yf - 0.1, zFront - 0.05], [a1, yf - 0.1, zFront - 0.05], TIMBER_DARK);
    quad4(out, 'timber', [a1, yb - 0.24, b + 0.03], [a0, yb - 0.24, b + 0.03], [a0, yb - 0.01, b], [a1, yb - 0.01, b], TIMBER_DARK);
    quad4(out, 'timber', [a0, yb - 0.24, b + 0.03], [a1, yb - 0.24, b + 0.03], [a1, yb - 0.1, zBack + 0.05], [a0, yb - 0.1, zBack + 0.05], TIMBER_DARK);
  }
  for (const [i, x] of [x0, x1].entries()) {
    if (!ends[i]) continue;
    const F = i ? side([x1, zFront], [x1, zBack]) : side([x0, zBack], [x0, zFront]);
    const m = i ? zFront - zRidge : zRidge - zBack;
    const e = i ? [yFront, yBack] : [yBack, yFront];
    // An uneven gable: field, verge boards and studs.
    tri(out, 'wall', F.P(0, e[0], 0), F.P(F.length, e[1], 0), F.P(m, yRidge, 0), CREAM[1]);
    if (e[0] !== e[1]) tri(out, 'wall', F.P(0, Math.min(...e), 0), F.P(F.length, Math.min(...e), 0), e[0] > e[1] ? F.P(0, e[0], 0) : F.P(F.length, e[1], 0), CREAM[1]);
    if (detail < 1) continue;
    for (const [p, q] of [[[-0.5, e[0] - (0.5 * (yRidge - e[0])) / m], [m, yRidge]], [[m, yRidge], [F.length + 0.5, e[1] - (0.5 * (yRidge - e[1])) / (F.length - m)]]]) brace(out, F, p, q, 0.5, 0.5, TIMBER_DARK);
    const n = pick(detail, 0, 5, 9, 11);
    for (let k = 1; k < n; k++) {
      const u = (F.length * k) / n;
      const top = u < m ? mix(e[0], yRidge, u / m) : mix(yRidge, e[1], (u - m) / (F.length - m));
      plate(out, 'timber', F, u - 0.08, u + 0.08, Math.min(...e), top - 0.3, 0.06, TIMBER);
    }
    plate(out, 'timber', F, 0, F.length, Math.min(...e) - 0.1, Math.min(...e) + 0.18, 0.08, TIMBER);
    finial(out, [x + (i ? 0.5 : -0.5), yRidge, zRidge], 1.1, detail);
  }
}

/** A dormer on the front slope: small timbered gable, casements breaking the eaves. */
function dormer(out, x, w, z, y0, y1, zBack, detail) {
  const [h, peak] = [y1 - y0, y1 + w * 0.62];
  const F = facade([x - w / 2, z], [1, 0]);
  if (detail === 0) {
    tri(out, 'timber', F.P(-0.2, y1 - 0.2, 0.3), F.P(w + 0.2, y1 - 0.2, 0.3), F.P(w / 2, peak, 0.3), TIMBER);
  } else {
    fbox(out, 'wall', F, 0, w, y0, y1, detail === 1 ? -0.6 : -2.5, 0, CREAM[0]);
    casement(out, F, w / 2, y0 + 0.12, y0 + h - 0.12, w - 0.36, detail, { lights: w > 1.9 ? 3 : 2, transom: 0.36, rows: 1 });
    gable(out, F, -0.1, w + 0.1, y1, peak, detail, { over: 0.42, board: 0.26, posts: 2, braces: false, foot: 0.32 });
    finial(out, [x, peak, z + 0.42], 0.85, detail);
  }
  const e = 0.42,
    low = y1 - (e * (peak - y1)) / (w / 2 + 0.1);
  const [l, r] = [x - w / 2 - 0.1 - e, x + w / 2 + 0.1 + e];
  quad4(out, 'tile', [l, low, zBack], [l, low, z + 0.45], [x, peak + 0.08, z + 0.45], [x, peak + 0.08, zBack], TILE[2]);
  quad4(out, 'tile', [r, low, z + 0.45], [r, low, zBack], [x, peak + 0.08, zBack], [x, peak + 0.08, z + 0.45], TILE[1]);
}

// ---------------------------------------------------------------- the parts of the house
/** Wing with two gables to the front, viewing platform behind them. `s` is -1 for the north wing, 1 for the south one. */
function wing(out, s, detail) {
  const X = (x) => s * x;
  const span = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))];
  const front = 13.2;
  const gables = [[23.4, 30.3], [33.4, 40.45]];
  const [lowG, highG] = [6.6, 11.9];
  // Cross wings: walls, gables and roofs running back to the main ridge.
  for (const [i, pair] of gables.entries()) {
    const [x0, x1] = span(...pair);
    const F = facade([x0, front], [1, 0]);
    const w = x1 - x0,
      m = w / 2;
    wallOf(out, F, 0, w, lowG, detail);
    framing(out, F, 0, w, [1.8, 5.55, 6.35], [[8, 1.8, lowG]], detail);
    if (detail >= 2) framing(out, F, 0, w, [4.55], [], detail);
    for (const u of [m - 1.72, m + 1.72]) casement(out, F, u, 1.95, 5.5, 1.35, detail, { transom: 0.52, rows: 2 });
    gable(out, F, 0, w, lowG, highG, detail, { rails: [8, 9.35], win: [8.08, 9.05, 1.35], posts: 7, over: 0.62, board: 0.5 });
    // Sides of the cross wing.
    const L = side([x0, 3], [x0, front]),
      E = side([x1, front], [x1, 3]);
    for (const G of [L, E]) {
      wallOf(out, G, 0, G.length, lowG, detail);
      framing(out, G, 0, G.length, [1.8, 5.55, 6.35], [[9, 1.8, lowG]], detail);
      for (const f of detail >= 2 ? [0.3, 0.68] : [0.5]) casement(out, G, G.length * f, 1.95, 5.5, 1.3, detail, { transom: 0.52, rows: 2 });
    }
    const cx = (x0 + x1) / 2,
      over = 0.6,
      zf = front + 0.62,
      zb = -4;
    const drop = lowG - (over * (highG - lowG)) / m;
    slope(out, [x0 - over, drop, zb], [x0 - over, drop, zf], [cx, highG + 0.12, zf], [cx, highG + 0.12, zb], detail, i);
    slope(out, [x1 + over, drop, zf], [x1 + over, drop, zb], [cx, highG + 0.12, zb], [cx, highG + 0.12, zf], detail, i + 1);
    crest(out, [cx, highG + 0.12, zf], [cx, highG + 0.12, 0], detail);
    ventilator(out, cx, highG + 0.1, 6.4, 0.95, detail);
    finial(out, [cx, highG + 0.1, zf], 1.1, detail);
    // Gablets low on the inner slopes.
    if (detail >= 2) for (const e of [-1, 1]) finial(out, [cx + e * 3.1, 8.6, 9.4], 0.8, detail);
  }
  // Entrance between the gables: tiled hood, green door, a band of small windows.
  const [d0, d1] = span(30.3, 33.4);
  const D = facade([d0, front - 1.1], [1, 0]);
  const dw = d1 - d0;
  plate(out, 'timber', D, 0, dw, FOOT, 7.1, 0, TIMBER_DARK);
  if (detail >= 1) {
    plate(out, 'timber', D, 0.55, dw - 0.55, 0.25, 2.75, 0.06, GREEN);
    if (detail >= 2) {
      for (const u of [0.28, dw - 0.28]) plate(out, 'glass', D, u - 0.2, u + 0.2, 0.6, 2.7, 0.06, SMALL[0]);
      for (const u of [0.95, dw / 2 - 0.2, dw / 2 + 0.2, dw - 0.95]) plate(out, 'glass', D, u - 0.14, u + 0.14, 1.3, 2.5, 0.1, PANE[1]);
    }
    const hood = [D.P(-0.1, 3.05, 1.3), D.P(dw + 0.1, 3.05, 1.3), D.P(dw + 0.1, 3.85, 0), D.P(-0.1, 3.85, 0)];
    quad4(out, 'tile', ...hood, TILE[2]);
    quad4(out, 'timber', D.P(-0.1, 3.05, 0), D.P(dw + 0.1, 3.05, 0), D.P(dw + 0.1, 3.05, 1.3), D.P(-0.1, 3.05, 1.3), TIMBER_DARK);
    casement(out, D, dw / 2, 4.15, 4.95, dw - 0.5, detail, { lights: 5, d: 0.04 });
    plate(out, 'wall', D, 0.2, dw - 0.2, 5.6, 6.3, 0.05, CREAM[0]);
    for (let i = 0; i < 3; i++) abox(out, 'wall', [d0 + 0.2 - i * 0.12, FOOT, front - 1.1], [d1 - 0.2 + i * 0.12, 0.45 - i * 0.18, front - 0.1 + i * 0.36], STEP, { bottom: false });
  }
  // The main roof runs on between the two gables down to the entrance.
  slope(out, [d0 - 0.4, 7, front - 0.75], [d1 + 0.4, 7, front - 0.75], [d1 + 0.4, 9.75, 0.4], [d0 - 0.4, 9.75, 0.4], detail, 2);
  if (detail >= 1) plate(out, 'timber', D, -0.1, dw + 0.1, 6.7, 7.02, 0.36, TIMBER_DARK);
  // Main range of the wing with its platform.
  const [w0, w1] = span(20.4, 43.4);
  range(out, w0, w1, -9.6, 5, 6.7, 6.6, 11.55, -2.2, detail, { ends: [s < 0, s > 0] });
  const pc = X(31.9),
    [pz0, pz1] = [-6.4, 1.6];
  const half = 4.7;
  turned4(out, [pc, (pz0 + pz1) / 2], [half + 1.7, (pz1 - pz0) / 2 + 1.7], [half, (pz1 - pz0) / 2], 10.3, 12.1, 'tile', TILE[0]);
  abox(out, 'timber', [pc - half - 0.12, 12.05, pz0 - 0.12], [pc + half + 0.12, 12.35, pz1 + 0.12], TIMBER_DARK, { bottom: false });
  quad4(out, 'wall', [pc - half, 12.4, pz1], [pc + half, 12.4, pz1], [pc + half, 12.4, pz0], [pc - half, 12.4, pz0], LEAD);
  if (detail >= 1) {
    const ring = [[pc - half, pz0], [pc - half, pz1], [pc + half, pz1], [pc + half, pz0]];
    for (let i = 0; i < 4; i++) {
      const F = side(ring[i], ring[(i + 1) % 4]);
      for (const y of detail === 1 ? [13.35] : [12.55, 13.4]) fbox(out, 'timber', F, 0, F.length, y - 0.07, y + 0.07, -0.08, 0.06, TIMBER, { bottom: true });
      if (detail < 2) continue;
      const n = Math.round(F.length / pick(detail, 1, 1, 0.62, 0.3));
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) / n) * F.length;
        plate(out, 'timber', F, u - 0.05, u + 0.05, 12.6, 13.35, 0.02, TIMBER);
        quad4(out, 'timber', F.P(u + 0.05, 12.6, -0.02), F.P(u - 0.05, 12.6, -0.02), F.P(u - 0.05, 13.35, -0.02), F.P(u + 0.05, 13.35, -0.02), TIMBER_DARK);
      }
    }
  }
  for (const [x, z] of [[pc - half + 0.7, pz1 - 0.7], [pc + half - 0.7, pz1 - 0.7], [pc - half + 0.7, pz0 + 0.7], [pc + half - 0.7, pz0 + 0.7]]) gabletLantern(out, x, 12.35, z, detail);
}
/** A sloped collar between two rectangles about one center. */
function turned4(out, [cx, cz], [a, b], [c, d], y0, y1, slot, color) {
  const low = [[cx - a, cz + b], [cx + a, cz + b], [cx + a, cz - b], [cx - a, cz - b]],
    high = [[cx - c, cz + d], [cx + c, cz + d], [cx + c, cz - d], [cx - c, cz - d]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, [low[i][0], y0, low[i][1]], [low[j][0], y0, low[j][1]], [high[j][0], y1, high[j][1]], [high[i][0], y1, high[i][1]], color);
  }
}

/** The ends of 2008 and 2011: a taller range with a dormer over a side entrance. */
function endBlock(out, s, detail) {
  const span = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
  const [x0, x1] = span(40.4, 52.65);
  const F = facade([x0, 3.1], [1, 0]);
  const w = x1 - x0;
  const top = 7;
  wallOf(out, F, 0, w, top, detail);
  framing(out, F, 0, w, [1.8, 3.95, 5.75, 6.7], [[13, 1.8, top]], detail);
  const u = (x) => (s < 0 ? x + 52.65 : x - 40.4) * 1;
  const at = (x) => u(s * x);
  for (const x of [50.2, 43]) {
    casement(out, F, at(x), 1.95, 3.7, 1.25, detail);
    casement(out, F, at(x), 4.85, 6.6, 1.2, detail, { transom: 0.98, rows: 2 });
  }
  // Side door with its hood and steps.
  const m = at(46.6);
  if (detail >= 1) {
    plate(out, 'timber', F, m - 1.3, m + 1.3, 0.3, 3, 0.1, WHITE);
    plate(out, 'timber', F, m - 0.85, m + 0.85, 0.3, 2.75, 0.14, GREEN);
    const hood = [F.P(m - 1.65, 3.1, 1.1), F.P(m + 1.65, 3.1, 1.1), F.P(m + 1.65, 3.85, 0), F.P(m - 1.65, 3.85, 0)];
    quad4(out, 'tile', ...hood, TILE[2]);
    quad4(out, 'timber', F.P(m - 1.65, 3.1, 0), F.P(m + 1.65, 3.1, 0), F.P(m + 1.65, 3.1, 1.1), F.P(m - 1.65, 3.1, 1.1), TIMBER_DARK);
    const c = F.P(m, 0, 0)[0];
    for (let i = 0; i < 6; i++) abox(out, 'wall', [c - 1.3, FOOT, 3.1], [c + 1.3, 0.3 - i * 0.17, 3.9 + i * 0.32], STEP, { bottom: false });
  }
  dormer(out, s * 46.6, 1.45, 3.35, 6.2, 8.05, -0.6, detail);
  range(out, x0, x1, -8.4, 3.1, 7, 7, 11.4, -2.65, detail, { ends: [s < 0, s > 0] });
  ventilator(out, s * 45.9, 11.4, -2.65, 1, detail);
  ventilator(out, s * 42.6, 9.6, -11.4, 0.82, detail);
  // End wall towards the gardens.
  const E = s > 0 ? side([52.65, 3.1], [52.65, -14.8]) : side([-52.65, -14.8], [-52.65, 3.1]);
  wallOf(out, E, 0, E.length, 7, detail);
  framing(out, E, 0, E.length, [1.8, 3.95, 5.75, 6.85], [[17, 1.8, 6.9]], detail);
  for (const f of detail >= 2 ? [0.12, 0.3, 0.52, 0.72, 0.9] : [0.2, 0.75]) {
    casement(out, E, E.length * f, 1.95, 3.7, 1.25, detail);
    casement(out, E, E.length * f, 4.3, 5.6, 1.2, detail, { transom: 0.98, rows: 1 });
  }
}

/** The low range between centre and wing: veranda, dormers, ventilators on its ridge. */
function link(out, s, detail) {
  const [x0, x1] = s < 0 ? [-23.4, -8.3] : [8.3, 23.4];
  const back = 4.4,
    eaves = 5.75;
  const F = facade([x0, back], [1, 0]);
  wallOf(out, F, 0, x1 - x0, eaves, detail, { plinth: 1.55, color: SHADE });
  framing(out, F, 0, x1 - x0, [1.6, 4.1, 5.5], [[17, 4.1, eaves]], detail);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * (x1 - x0);
    if (i === 2) {
      if (detail >= 1) plate(out, 'timber', F, u - 1.35, u + 1.35, 0.2, 3.7, 0.05, TIMBER_DARK);
      casement(out, F, u, 0.35, 3.55, 2.3, detail, { lights: 3, transom: 0.3, rows: 1, d: 0.08 });
    } else casement(out, F, u, 1.75, 3.5, 1.75, detail, { lights: 2 });
  }
  // Veranda roof, beam and white posts with their pierced brackets.
  const [zf, yb, yf] = [7.45, 4.25, 3.95];
  const roof = [[x0, yf, zf + 0.35], [x1, yf, zf + 0.35], [x1, yb, back], [x0, yb, back]];
  quad4(out, 'wall', ...roof, rgb('b9b6ab'));
  quad4(out, 'wall', [x1, yf - 0.1, zf + 0.35], [x0, yf - 0.1, zf + 0.35], [x0, yb - 0.1, back], [x1, yb - 0.1, back], SHADE);
  quad4(out, 'timber', [x0, yf - 0.28, zf + 0.36], [x1, yf - 0.28, zf + 0.36], [x1, yf + 0.02, zf + 0.36], [x0, yf + 0.02, zf + 0.36], TIMBER);
  if (detail >= 1) {
    const P = facade([x0, zf], [1, 0]);
    plate(out, 'timber', P, 0, x1 - x0, 3.45, 3.68, 0.02, WHITE);
    const posts = detail === 1 ? 4 : 6;
    for (let i = 0; i <= posts; i++) {
      const u = mix(0.3, x1 - x0 - 0.3, i / posts);
      const [px, , pz] = P.P(u, 0, 0);
      abox(out, 'timber', [px - 0.07, -0.1, pz - 0.07], [px + 0.07, 3.5, pz + 0.07], WHITE, { bottom: false });
      if (detail < 2) continue;
      for (const e of [-1, 1]) {
        if ((i === 0 && e < 0) || (i === posts && e > 0)) continue;
        const t = [P.P(u, 2.55, 0.05), P.P(u + e * 0.85, 3.45, 0.05), P.P(u, 3.45, 0.05)];
        tri(out, 'timber', ...(e > 0 ? t : t.reverse()), WHITE);
        const r = [P.P(u, 2.55, -0.05), P.P(u + e * 0.85, 3.45, -0.05), P.P(u, 3.45, -0.05)];
        tri(out, 'timber', ...(e > 0 ? r.reverse() : r), WHITE);
      }
      abox(out, 'timber', [px - 0.11, -0.1, pz - 0.11], [px + 0.11, 0.9, pz + 0.11], WHITE, { bottom: false });
    }
    abox(out, 'wall', [x0, FOOT, back], [x1, 0.12, zf + 0.3], STEP, { bottom: false });
  }
  range(out, x0, x1, -8, back, 5.75, eaves, 10.4, -1.8, detail, { ends: [false, false] });
  for (const [x, w] of [[10.4, 1.5], [15, 2.3], [19.6, 1.5]]) dormer(out, s * x, w, back + 0.35, 4.75, 6.65, 0.6, detail);
  ventilator(out, s * 14.8, 10.4, -1.8, 0.92, detail);
  ventilator(out, s * 17, 9.6, -9.8, 0.72, detail);
}

/** The tall centre. */
function centre(out, detail) {
  const half = 8.36,
    front = 7.35,
    back = -21.9,
    eaves = 11.5,
    ridge = 20.75;
  const F = facade([-half, front], [1, 0]);
  const w = 2 * half;
  // Front: smooth ground floor, two floors of timbering, latticed bands.
  wallOf(out, F, 0, w, eaves + 1.2, detail);
  const latticed = (G, u0, u1, y0, y1, cells) => {
    if (detail < 2) {
      if (detail === 1) plate(out, 'timber', G, u0, u1, y0, y1, 0.05, rgb('8c7658'));
      return;
    }
    const n = Math.max(1, Math.round((u1 - u0) / cells)),
      m = Math.max(1, Math.round((y1 - y0) / cells));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const [a, b, c, d] = [mix(u0, u1, i / n), mix(u0, u1, (i + 1) / n), mix(y0, y1, j / m), mix(y0, y1, (j + 1) / m)];
        brace(out, G, [a, c], [b, d], 0.15, 0.06);
        brace(out, G, [a, d], [b, c], 0.15, 0.07);
      }
    for (let j = 0; j <= m; j++) plate(out, 'timber', G, u0, u1, mix(y0, y1, j / m) - 0.07, mix(y0, y1, j / m) + 0.07, 0.08, TIMBER);
    for (let i = 0; i <= n; i++) plate(out, 'timber', G, mix(u0, u1, i / n) - 0.07, mix(u0, u1, i / n) + 0.07, y0, y1, 0.08, TIMBER);
  };
  const flank = (G, u0, u1) => {
    latticed(G, u0, u1, 4.3, 5.75, 0.76);
    latticed(G, u0, u1, 9.5, 11, 0.76);
    framing(out, G, u0, u1, [5.8, 7.9, 9.45, 11.1], [[5, 5.8, 9.5]], detail);
    casement(out, G, (u0 + u1) / 2, 5.95, 9.3, 1.35, detail, { transom: 0.47, rows: 2, d: 0.09 });
  };
  flank(F, 0.15, 4.1);
  flank(F, w - 4.1, w - 0.15);
  framing(out, F, 0, w, [1.7, 4.2], [], detail);
  for (const u of [1.9, w - 1.9]) casement(out, F, u, 1.8, 3.6, 1.9, detail);
  // Canted bay over the porch.
  bay(out, front, detail);
  // Main gable to the west, plain-timbered gable to the east.
  const G = { ...F, P: (u, y, d) => F.P(u, y, d + 0.45) };
  plate(out, 'wall', G, -0.2, w + 0.2, eaves - 0.2, eaves + 1.15, 0, CREAM[0]);
  quad4(out, 'timber', G.P(-0.2, eaves - 0.2, -0.45), G.P(w + 0.2, eaves - 0.2, -0.45), G.P(w + 0.2, eaves - 0.2, 0), G.P(-0.2, eaves - 0.2, 0), TIMBER_DARK);
  gable(out, G, -0.2, w + 0.2, eaves + 0.6, ridge, detail, { over: 0.95, board: 0.75, rails: [13.55, 16.75], win: [14.15, 16.3, 3.9, 4], posts: 14, foot: 0.55 });
  if (detail >= 1) {
    plate(out, 'timber', G, 0, w, 12, 12.6, 0.2, TIMBER_DARK);
    plate(out, 'timber', G, 0, w, 11.25, 11.45, 0.1, TIMBER);
    if (detail >= 2) for (let i = 0; i <= 8; i++) fbox(out, 'timber', F, mix(0.1, w - 0.1, i / 8) - 0.12, mix(0.1, w - 0.1, i / 8) + 0.12, 10.95, 11.35, 0, 0.6, TIMBER, { bottom: true });
  }
  finial(out, [0, ridge + 0.1, front + 1.3], 1.7, detail);
  const R = facade([half, back], [-1, 0]);
  wallOf(out, R, 0, w, eaves + 0.7, detail, { plinth: 0.9 });
  framing(out, R, 0, w, [1, 4.1, 5.8, 8, 9.5, 11.1], [[14, 1, eaves + 0.6]], detail);
  for (const u of [2.6, 6.4, w - 6.4, w - 2.6]) {
    casement(out, R, u, 5.95, 9.3, 1.5, detail, { transom: 0.45, rows: 2, d: 0.09 });
    casement(out, R, u, 1.6, 3.7, 1.5, detail, { d: 0.09 });
  }
  gable(out, R, 0, w, eaves + 0.6, ridge, detail, { over: 0.7, board: 0.6, rails: [13.55, 16.6], win: [14.1, 16.1, 2.9, 3], posts: 12, foot: 0.5 });
  finial(out, [0, ridge + 0.1, back - 0.7], 1.4, detail);
  // Side walls above the ranges.
  for (const s of [-1, 1]) {
    const S = s > 0 ? side([half, front], [half, back]) : side([-half, back], [-half, front]);
    plate(out, 'wall', S, 0, S.length, FOOT, eaves + 0.6, 0, CREAM[1]);
    framing(out, S, 0, S.length, [9.5, 11.1], [[20, 5.8, eaves]], detail);
    const u = s > 0 ? 3 : S.length - 3;
    if (detail >= 2) casement(out, S, u, 9.6, 10.9, 1.4, detail);
    // Cross gable over the hall.
    const zc = -5.4,
      hw = 5.2;
    const C = s > 0 ? side([half + 0.55, zc + hw], [half + 0.55, zc - hw]) : side([-half - 0.55, zc - hw], [-half - 0.55, zc + hw]);
    plate(out, 'wall', C, 0, C.length, eaves - 1.4, eaves + 0.6, 0, CREAM[0]);
    for (const e of [0, 1]) {
      const [p, q] = e ? [C.P(C.length, 0, 0), C.P(C.length, 0, -0.55)] : [C.P(0, 0, -0.55), C.P(0, 0, 0)];
      quad4(out, 'wall', [p[0], eaves - 1.4, p[2]], [q[0], eaves - 1.4, q[2]], [q[0], eaves + 0.6, q[2]], [p[0], eaves + 0.6, p[2]], CREAM[1]);
    }
    gable(out, C, 0, C.length, eaves + 0.6, 17.9, detail, { over: 0.6, board: 0.5, rails: [13.6], win: [13.75, 15.2, 1.9, 2], posts: 8, foot: 0.45 });
    finial(out, [s * (half + 1.15), 17.95, zc], 1.4, detail);
    const x1 = s * (half + 1.15);
    const low = eaves + 0.6 - 0.5;
    const pts = [[x1, low, zc + hw + 0.45], [s * 2.2, low, zc + hw + 0.45], [s * 0, 18, zc], [x1, 18, zc]];
    const other = [[s * 2.2, low, zc - hw - 0.45], [x1, low, zc - hw - 0.45], [x1, 18, zc], [s * 0, 18, zc]];
    if (s > 0) {
      slope(out, pts[1], pts[0], pts[3], pts[2], detail);
      slope(out, other[1], other[0], other[3], other[2], detail, 1);
    } else {
      slope(out, pts[0], pts[1], pts[2], pts[3], detail);
      slope(out, other[0], other[1], other[2], other[3], detail, 1);
    }
    crest(out, [x1, 18, zc], [s * 2.4, 18, zc], detail);
  }
  // Main roof.
  const over = 0.75,
    low = eaves + 0.6 - (over * (ridge - eaves - 0.6)) / half;
  const [zf, zb] = [front + 1.4, back - 0.7];
  slope(out, [-half - over, low, zb], [-half - over, low, zf], [0, ridge + 0.12, zf], [0, ridge + 0.12, zb], detail);
  slope(out, [half + over, low, zf], [half + over, low, zb], [0, ridge + 0.12, zb], [0, ridge + 0.12, zf], detail, 1);
  crest(out, [0, ridge + 0.12, zf], [0, ridge + 0.12, zb], detail);
  if (detail >= 2)
    for (const s of [-1, 1]) {
      const x = s * (half + over);
      const q = [[x, low - 0.25, zb], [x, low - 0.25, zf], [x, low, zf], [x, low, zb]];
      quad4(out, 'timber', ...(s > 0 ? q.reverse() : q), TIMBER_DARK);
      const p = [[s * half, low - 0.1, zb], [s * half, low - 0.1, zf], [x, low - 0.25, zf], [x, low - 0.25, zb]];
      quad4(out, 'timber', ...(s > 0 ? p : p.reverse()), TIMBER_DARK);
    }
  spire(out, detail);
}

/** The canted bay: two rows of small panes over tall lights, crowned by a pierced parapet, on the porch. */
function bay(out, front, detail) {
  const plan = [[-3.9, front], [-2.75, front + 1.5], [2.75, front + 1.5], [3.9, front]];
  for (let i = 0; i < 3; i++) {
    const F = side(plan[i], plan[i + 1]);
    const L = F.length;
    plate(out, 'timber', F, 0, L, 4.3, 11.6, 0, TIMBER_DARK);
    const lights = i === 1 ? 5 : 2;
    casement(out, F, L / 2, 5.45, 9.35, L - 0.35, detail, { lights, transom: 0.36, rows: 2, d: 0.02 });
    if (detail < 1) continue;
    // Cream stubs over the panes and in the parapet.
    const n = i === 1 ? 10 : 4;
    for (const [y0, y1] of [[9.6, 10.05], [10.55, 11.05]]) for (let k = 0; k < (detail === 1 ? Math.ceil(n / 2) : n); k++) {
      const m = detail === 1 ? Math.ceil(n / 2) : n;
      plate(out, 'wall', F, mix(0.1, L - 0.1, (k + 0.15) / m), mix(0.1, L - 0.1, (k + 0.85) / m), y0, y1, 0.05, CREAM[2]);
    }
    if (detail < 2) continue;
    fbox(out, 'timber', F, -0.1, L + 0.1, 10.2, 10.42, 0, 0.32, TIMBER, { bottom: true });
    fbox(out, 'timber', F, -0.1, L + 0.1, 11.2, 11.4, -0.1, 0.25, TIMBER, { bottom: true });
  }
  const top = plan.map(([x, z]) => [x, 11.4, z]);
  quad4(out, 'timber', top[0], top[1], top[2], top[3], TIMBER_DARK);
  // Balcony round its foot, on the porch's brackets and columns.
  const deck = [[-5.2, front], [-4.6, front + 2.3], [-3.2, front + 3.1], [3.2, front + 3.1], [4.6, front + 2.3], [5.2, front]];
  extrude(out, 'timber', deck, 3.85, 4.35, TIMBER, { bottom: true });
  for (let i = 0; i + 1 < deck.length; i++) {
    const F = side(deck[i], deck[i + 1]);
    if (detail < 1) continue;
    fbox(out, 'timber', F, 0, F.length, 5.2, 5.38, -0.12, 0.05, TIMBER_DARK, { bottom: true });
    const n = Math.max(2, Math.round(F.length / pick(detail, 1, 3.2, 0.9, 0.48)));
    for (let k = 0; k <= n; k++) {
      const u = mix(0.05, F.length - 0.05, k / n);
      fbox(out, 'timber', F, u - 0.055, u + 0.055, 4.35, 5.2, -0.1, 0, TIMBER);
    }
  }
  if (detail < 1) {
    abox(out, 'timber', [-4.4, FOOT, front], [4.4, 3.85, front + 2.2], TIMBER_DARK, { bottom: false });
    return;
  }
  const columns = [[-4.5, front + 2.1], [-2.1, front + 2.75], [2.1, front + 2.75], [4.5, front + 2.1]];
  for (const c of columns) {
    turned(out, 'timber', c, [[FOOT, 0.42], [0.55, 0.42], [0.75, 0.24], [3.1, 0.2], [3.3, 0.36], [3.9, 0.36]], pick(detail, 4, 4, 6, 10), TIMBER);
  }
  const F = facade([-3.6, front], [1, 0]);
  plate(out, 'timber', F, 0.4, 6.8, 0.1, 3.8, 0.06, TIMBER_DARK);
  plate(out, 'timber', F, 2.35, 4.85, 0.15, 2.55, 0.1, GREEN);
  casement(out, F, 3.6, 2.75, 3.7, 4.6, detail, { lights: 7, d: 0.1 });
  if (detail >= 2) for (const u of [1.7, 5.5]) casement(out, F, u, 0.4, 2.55, 0.7, detail, { lights: 1, d: 0.1 });
  if (detail >= 2) for (const u of [2.95, 4.25]) plate(out, 'glass', F, u - 0.4, u + 0.4, 0.9, 2.4, 0.14, PANE[0]);
}

/** The open lantern on the main ridge under its broad-eaved tiled spire. */
function spire(out, detail) {
  const [x, z] = [0, -5.4];
  const sides = pick(detail, 5, 6, 8, 8);
  const turn = Math.PI / 8;
  turned(out, 'tile', [x, z], [[16.8, 2.9], [19.6, 2.15], [21.6, 1.86]], sides, TILE, turn);
  turned(out, 'timber', [x, z], [[21.55, 2.12], [21.95, 2.12], [21.96, 0]], sides, TIMBER_DARK, turn);
  if (detail < 2) turned(out, 'timber', [x, z], [[21.9, 1.4], [25.2, 1.4]], sides, TIMBER, turn);
  else {
    turned(out, 'timber', [x, z], [[21.9, 0.62], [25.2, 0.62]], 6, TIMBER_DARK);
    for (let i = 0; i < 8; i++) {
      const [a, b] = [turn + (i / 8) * 2 * Math.PI, turn + ((i + 1) / 8) * 2 * Math.PI];
      const P = (t, r) => [x + r * Math.cos(t), z + r * Math.sin(t)];
      const [p, q] = [P(a, 1.62), P(b, 1.62)];
      abox(out, 'timber', [p[0] - 0.13, 21.9, p[1] - 0.13], [p[0] + 0.13, 25.3, p[1] + 0.13], TIMBER, { bottom: false });
      const F = side(q, p);
      for (const [y, h] of [[23, 0.14], [24.35, 0.16], [25.05, 0.3]]) fbox(out, 'timber', F, 0, F.length, y, y + h, -0.12, 0.02, TIMBER_LIT, { bottom: true });
      if (detail < 3) continue;
      brace(out, F, [0.1, 22], [F.length - 0.1, 23], 0.1, 0.02);
      brace(out, F, [0.1, 23], [F.length - 0.1, 22], 0.1, 0.03);
      plate(out, 'timber', F, F.length / 2 - 0.06, F.length / 2 + 0.06, 23, 25.1, 0, TIMBER);
    }
  }
  turned(out, 'timber', [x, z], [[25.1, 1.5], [25.35, 2.3], [25.5, 2.4]], sides, TIMBER_DARK, turn);
  turned(out, 'tile', [x, z], [[25.5, 2.45], [26.5, 1.45], [28, 1.02], [30.4, 0.46], [31.2, 0.28]], sides, TILE, turn);
  turned(out, 'timber', [x, z], [[31.1, 0.34], [31.6, 0.2], [32.6, 0.07], [32.7, 0.2], [32.95, 0.2], [33.2, 0]], pick(detail, 4, 5, 6, 8), TIMBER_DARK);
  if (detail < 1) return;
  // Four gablets on the eaves.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 2 * Math.PI;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const P = (r, t, y) => [x + r * c - t * s, y, z + r * s + t * c];
    const face = [P(2.45, 0.85, 25.35), P(2.45, -0.85, 25.35), P(2.45, 0, 27)];
    tri(out, 'timber', ...face, TIMBER);
    tri(out, 'tile', P(2.55, 0.95, 25.35), P(2.55, 0, 27.15), P(0.95, 0, 27.15), TILE[2]);
    tri(out, 'tile', P(2.55, 0, 27.15), P(2.55, -0.95, 25.35), P(0.95, 0, 27.15), TILE[1]);
  }
}

/** The back of the house: the eastern ranges, their timbered walls, and the roofs that join them to the front. */
function rear(out, detail) {
  for (const s of [-1, 1]) {
    const span = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    const [x0, x1] = span(20.2, 43.4);
    const R = facade([x1, -23.7], [-1, 0]);
    const w = x1 - x0;
    wallOf(out, R, 0, w, 6.6, detail, { plinth: 0.9 });
    framing(out, R, 0, w, [1, 3.95, 5.6, 6.4], [[22, 1, 6.6]], detail);
    const n = detail === 1 ? 4 : 8;
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * w;
      casement(out, R, u, 1.4, 3.6, 1.5, detail);
      if (detail >= 2) casement(out, R, u, 4.15, 5.4, 1.3, detail, { transom: 0.98, rows: 1 });
    }
    for (const [a, b] of [[[x0, -23.7], [x0, -9.4]], [[x1, -9.4], [x1, -23.7]]]) {
      const G = side(a, b);
      wallOf(out, G, 0, G.length, 6.6, detail, { plinth: 0.9 });
      framing(out, G, 0, G.length, [1, 3.95, 5.6, 6.4], [[13, 1, 6.6]], detail);
      for (const f of [0.25, 0.75]) casement(out, G, G.length * f, 1.4, 3.6, 1.5, detail);
    }
    range(out, x0, x1, -23.7, -10, 6.6, 6.6, 11, -16.8, detail);
    for (const x of [25.5, 31.8, 38.1]) ventilator(out, s * x, 11, -16.8, 0.92, detail);
    // Low roofs behind the end block and the link range.
    const [e0, e1] = span(43.2, 52.65);
    const E = facade([e1, -14.8], [-1, 0]);
    wallOf(out, E, 0, e1 - e0, 5.6, detail, { plinth: 0.9 });
    framing(out, E, 0, e1 - e0, [1, 3.95, 5.4], [[9, 1, 5.6]], detail);
    for (const f of [0.25, 0.7]) casement(out, E, (e1 - e0) * f, 1.4, 3.6, 1.4, detail);
    range(out, e0, e1, -14.8, -8, 5.6, 6, 9.6, -11.4, detail, { ends: [s < 0, s > 0] });
    const [l0, l1] = span(8.36, 20.3);
    const L = facade([l1, -18.45], [-1, 0]);
    wallOf(out, L, 0, l1 - l0, 5.2, detail, { plinth: 0.9 });
    framing(out, L, 0, l1 - l0, [1, 3.95, 5], [[12, 1, 5.2]], detail);
    for (const f of [0.18, 0.5, 0.82]) casement(out, L, (l1 - l0) * f, 1.4, 3.6, 1.7, detail);
    range(out, l0, l1, -18.45, -7.4, 5.2, 5.6, 9.6, -12.6, detail, { ends: [false, false] });
    // Lead flats in the valleys between the ranges.
    quad4(out, 'wall', [x0, 6.6, -9], [x1, 6.6, -9], [x1, 6.6, -10.6], [x0, 6.6, -10.6], LEAD);
    quad4(out, 'wall', [l0, 5.7, -7.2], [l1, 5.7, -7.2], [l1, 5.7, -8.4], [l0, 5.7, -8.4], LEAD);
  }
}

/** The lawn below the bank, by distance from the house: the graded ground of terrain/site-grades.json (`rotorua-museum-terrace`). */
const lawn = (z) => {
  const rows = [[22.6, -1.35], [45, -1.25], [70, -0.7], [86, 0.1]];
  for (let i = 0; i + 1 < rows.length; i++) if (z <= rows[i + 1][0]) return mix(rows[i][1], rows[i + 1][1], Math.max(0, (z - rows[i][0]) / (rows[i + 1][0] - rows[i][0])));
  return rows.at(-1)[1];
};
/** What belongs to the front: steps up the bank, hedges, the two date palms, cabbage trees and the lamps by the path. */
function garden(out, detail) {
  // Flight up the bank between its stone cheeks.
  const [zTop, zFoot, drop] = [19.4, 22.6, 1.35];
  const n = pick(detail, 1, 3, 8, 8);
  for (let i = 0; i < n; i++) abox(out, 'wall', [-2.1, -2.6, zTop], [2.1, -(drop * i) / n + 0.02, mix(zTop, zFoot, (i + 1) / n)], STEP, { bottom: false });
  if (detail < 1) return;
  for (const s of [-1, 1]) {
    abox(out, 'wall', [s * 2.45 - 0.35, -2.6, zTop - 0.4], [s * 2.45 + 0.35, 0.42, zTop + 1.2], STONE, { bottom: false });
    abox(out, 'wall', [s * 2.45 - 0.35, -2.6, zTop + 1.2], [s * 2.45 + 0.35, -0.5, zFoot + 0.7], STONE, { bottom: false });
  }
  // Clipped hedges: along the front, and down both sides of the path.
  const hedge = (x0, x1, z0, z1, y0, y1) => {
    const alongX = x1 - x0 > z1 - z0;
    const L = alongX ? x1 - x0 : z1 - z0;
    const m = detail === 1 ? 1 : Math.max(1, Math.round(L / 6));
    for (let i = 0; i < m; i++) {
      const [f, g] = [i / m, (i + 1) / m];
      const y = y1 + (hash(i, x0) % 3) * 0.015;
      abox(out, 'leaf', alongX ? [mix(x0, x1, f), y0, z0] : [x0, y0, mix(z0, z1, f)], alongX ? [mix(x0, x1, g), y, z1] : [x1, y, mix(z0, z1, g)], HEDGE[(i + (x0 > 0 ? 1 : 0)) % 3], { bottom: false });
    }
  };
  for (const s of [-1, 1]) {
    const a = (x0, x1) => (s < 0 ? [-x1, -x0] : [x0, x1]);
    hedge(...a(5.6, 22.6), 8.7, 9.6, -0.6, 0.62);
    hedge(...a(23.6, 30.2), 14.5, 15.3, -0.8, 0.55);
    hedge(...a(33.6, 40.6), 14.5, 15.3, -0.8, 0.55);
    // Beside the path the hedge steps up with the lawn.
    const runs = pick(detail, 1, 3, 9, 9);
    for (let i = 0; i < runs; i++) {
      const [z0, z1] = [mix(24, 78, i / runs), mix(24, 78, (i + 1) / runs)];
      hedge(...a(2.5, 3.3), z0, z1, lawn(z0) - 0.8, lawn((z0 + z1) / 2) + 0.62);
    }
    if (detail >= 2) for (const x of [24.6, 28.9, 34.8, 39.6, 48.8]) shrub(out, [s * x, x > 41 ? 4.6 : 14, 0], 0.55 + (hash(x) % 4) * 0.12, detail);
  }
  palm(out, [-7.6, 17.4], 10.6, detail, 3);
  palm(out, [19.6, 17.4], 9.6, detail, 8);
  for (const [x, z, h] of [[-21.4, 10.4, 3.6], [21.8, 10.6, 3.2], [-52, 6.4, 3]]) cabbageTree(out, [x, z], h, detail);
  if (detail < 2) return;
  for (const [x, z, y] of [[-4.4, 18.6, 0], [4.4, 18.6, 0], [-3.9, 40, lawn(40) - 0.05], [3.9, 40, lawn(40) - 0.05], [-3.9, 62, lawn(62) - 0.05], [3.9, 62, lawn(62) - 0.05]]) lamp(out, [x, z], y, detail);
  // The bowlers' white shelters and benches at the edge of the north green.
  for (const x of [-34, -15.5]) shelter(out, [x, 25.6], lawn(25.6), detail);
  for (const x of [-27, -10]) bench(out, [x, 25.2], lawn(25.2), detail);
}
/** A bowlers' shelter: three boarded sides and a lean-to roof, open to the green. */
function shelter(out, [x, z], y, detail) {
  const [w, d] = [1.25, 0.5];
  abox(out, 'wall', [x - w, y - 0.5, z - d], [x + w, y + 1.75, z - d + 0.08], WHITE, { bottom: false });
  for (const s of [-1, 1]) abox(out, 'wall', [x + s * w - 0.05, y - 0.5, z - d + 0.08], [x + s * w + 0.05, y + 1.8, z + d], WHITE, { bottom: false });
  abox(out, 'wall', [x - w - 0.15, y + 1.8, z - d - 0.12], [x + w + 0.15, y + 1.9, z + d + 0.2], LEAD);
  if (detail === 3) abox(out, 'timber', [x - w + 0.05, y + 0.4, z - d + 0.08], [x + w - 0.05, y + 0.48, z + 0.1], WHITE);
}
/** A slatted park bench. */
function bench(out, [x, z], y, detail) {
  abox(out, 'timber', [x - 1.2, y + 0.4, z - 0.25], [x + 1.2, y + 0.47, z + 0.25], TIMBER_LIT);
  abox(out, 'timber', [x - 1.2, y + 0.55, z - 0.33], [x + 1.2, y + 0.95, z - 0.27], TIMBER_LIT);
  if (detail === 3) for (const s of [-1, 1]) abox(out, 'timber', [x + s - 0.05, y - 0.3, z - 0.3], [x + s + 0.05, y + 0.55, z + 0.2], TIMBER_DARK, { bottom: false });
}
/** A low rounded shrub. */
function shrub(out, [x, z, y], r, detail) {
  turned(out, 'leaf', [x, z], [[y - 0.4, r * 0.8], [y + r * 0.6, r], [y + r * 1.25, r * 0.7], [y + r * 1.5, 0]], detail === 3 ? 7 : 5, HEDGE);
}
/** A Canary Island date palm: stout ringed trunk, a full round head of drooping fronds. */
function palm(out, [x, z], height, detail, seed) {
  turned(out, 'leaf', [x, z], [[-1.2, 0.95], [0.5, 0.75], [1.4, 0.56], [height * 0.6, 0.5], [height - 0.7, 0.55], [height, 0.72], [height + 0.4, 0.5]], pick(detail, 4, 5, 7, 9), BARK);
  if (detail < 2) {
    // From afar a round head of drooping fronds.
    turned(out, 'leaf', [x, z], [[height - 1.6, 0.9], [height - 1.2, 3.1], [height + 0.4, 3.5], [height + 1.9, 2.2], [height + 2.7, 0]], pick(detail, 5, 8), FROND);
    return;
  }
  const fronds = pick(detail, 0, 0, 40, 84),
    parts = pick(detail, 0, 0, 2, 5);
  for (let i = 0; i < fronds; i++) {
    const a = i * 2.39996 + seed;
    const tier = i / fronds;
    const up = mix(1.25, -0.55, tier) + ((hash(i, seed) % 10) - 5) * 0.012;
    const L = mix(3.7, 4.6, (hash(i, seed, 5) % 10) / 10);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const spine = Array.from({ length: parts + 1 }, (_, k) => {
      const f = k / parts;
      const bend = up - f * mix(1.1, 1.5, tier);
      const r = f * L * mix(0.62, 0.98, tier < 0.35 ? tier * 2.8 : 1);
      return [x + c * r, height + 0.35 + Math.sin(up) * f * L * 0.75 - f * f * L * 0.42 + bend * 0, z + s * r];
    });
    const color = FROND[hash(i, seed, 9) % 4];
    for (let k = 0; k < parts; k++) {
      const wide = (f) => Math.max(0.05, 0.62 * Math.sin(Math.PI * Math.min(1, 0.18 + f * 0.82)));
      const [w0, w1] = [wide(k / parts), wide((k + 1) / parts)];
      // Each blade is folded along its spine.
      for (const e of [-1, 1]) {
        const P = (p, w, drop) => [p[0] - s * w * e, p[1] - drop, p[2] + c * w * e];
        const q = [spine[k], spine[k + 1], P(spine[k + 1], w1, w1 * 0.55), P(spine[k], w0, w0 * 0.55)];
        const face = e > 0 ? q : q.slice().reverse();
        quad4(out, 'leaf', ...face, color);
        quad4(out, 'leaf', ...face.slice().reverse(), FROND[2]);
      }
    }
  }
  if (detail >= 2) for (let i = 0; i < 6; i++) turned(out, 'leaf', [x + 0.7 * Math.cos(i), z + 0.7 * Math.sin(i)], [[height - 0.6, 0], [height - 0.1, 0.32], [height + 0.4, 0]], 5, DATE);
}
/** A cabbage tree: a few stems with tufts of sword leaves. */
function cabbageTree(out, [x, z], h, detail) {
  if (detail < 2) return;
  const heads = [[0, 0, h], [0.9, 0.4, h * 0.82], [-0.7, 0.6, h * 0.74], [0.2, -0.8, h * 0.88]].slice(0, pick(detail, 1, 2, 3, 4));
  for (const [i, [dx, dz, y]] of heads.entries()) {
    turned(out, 'leaf', [x + dx * 0.6, z + dz * 0.6], [[-1, 0.13], [y, 0.1]], 4, BARK);
    const n = pick(detail, 5, 7, 12, 22);
    for (let k = 0; k < n; k++) {
      const a = k * 2.39996 + i,
        up = mix(1.2, -0.5, k / n);
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const p = [x + dx * 0.6, y, z + dz * 0.6],
        q = [p[0] + c * Math.cos(up) * 1.05, y + Math.sin(up) * 1.05, p[2] + s * Math.cos(up) * 1.05];
      const w = 0.09;
      const t = [[p[0] - s * w, p[1], p[2] + c * w], [p[0] + s * w, p[1], p[2] - c * w], q];
      tri(out, 'leaf', ...t, FROND[k % 4]);
      tri(out, 'leaf', ...t.slice().reverse(), FROND[2]);
    }
  }
}
/** A green lamp standard with a pair of lanterns. */
function lamp(out, [x, z], y, detail) {
  turned(out, 'timber', [x, z], [[y - 1, 0.17], [y + 0.9, 0.15], [y + 1, 0.075], [y + 3.9, 0.06]], detail === 3 ? 6 : 4, GREEN);
  if (detail === 3) abox(out, 'timber', [x - 0.55, y + 3.75, z - 0.035], [x + 0.55, y + 3.83, z + 0.035], GREEN);
  for (const dx of [-0.55, 0.55]) {
    turned(out, 'glass', [x + dx, z], [[y + 3.85, 0.1], [y + 4.35, 0.21]], 4, SMALL[3], Math.PI / 4);
    turned(out, 'timber', [x + dx, z], [[y + 4.35, 0.26], [y + 4.62, 0.05], [y + 4.75, 0]], 4, GREEN, Math.PI / 4);
  }
}

function build(out, detail) {
  for (const s of [-1, 1]) {
    link(out, s, detail);
    wing(out, s, detail);
    endBlock(out, s, detail);
  }
  centre(out, detail);
  rear(out, detail);
  garden(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['wall', 'tile', 'timber', 'glass', 'leaf'] });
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
