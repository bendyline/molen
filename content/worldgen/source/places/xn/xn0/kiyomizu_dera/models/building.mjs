/**
 * Kiyomizu-dera, Kyoto: the main hall under its great hipped roof of cypress bark, with the open stage
 * on its lattice of keyaki posts over the valley, and the halls that stand along the same terrace: the
 * Nio-mon and Sai-mon gates, the three-storey pagoda, the sutra, founder's and Asakura halls, the
 * Todoroki-mon with its passage, and the Shaka, Amida and Okuno-in halls across the head of the valley.
 *
 * Frame (footprint.json): +Z is the way the stage faces, a little west of south; Y = 0 is the paved
 * terrace at the hall's back, 115.4 m above the sea. Every building has a frame of its own (`frame`) with
 * its front on local +Z, and stands at its own height on the slope. Levels: 0 skyline (its own short
 * function), 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  bark: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.6 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.9 },
  paint: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.65 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const BARK = rgb('74665a'),
  EDGE = rgb('4e4136'),
  TILE = rgb('7b8187'),
  RIDGE = rgb('8d9296'),
  CAP = rgb('5b6066'),
  WOOD = rgb('5c4a3b'),
  DEEP = rgb('3d3128'),
  POST = rgb('66574a'),
  WORN = rgb('8c8276'),
  DECK = rgb('a59480'),
  RAIL = rgb('b9b0a2'),
  RED = rgb('d2492b'),
  BRICKRED = rgb('a93a26'),
  WHITE = rgb('f0eae0'),
  STONE = rgb('b2aa9c'),
  PAVE = rgb('c4beb2'),
  DARK = rgb('2a2420'),
  GREEN = rgb('3f7a63'),
  COPPER = rgb('7fa796'),
  GOLD = rgb('d8a640'),
  BRONZE = rgb('5f7a6c');

const pick = (detail, ...values) => values[detail];

// ---------------------------------------------------------------------------------- frames

/** A place to build: centre (x, z), base height y, and the way its front faces. */
function frame(x, z, y, [fx, fz] = [0, 1]) {
  const l = Math.hypot(fx, fz);
  const Z = [fx / l, fz / l],
    X = [Z[1], -Z[0]];
  const p = (a, h, b) => [x + X[0] * a + Z[0] * b, y + h, z + X[1] * a + Z[1] * b];
  return { p, xz: (a, b) => { const q = p(a, 0, b); return [q[0], q[2]]; }, y };
}
const quad = (out, slot, f, a, b, c, d, color) => quad4(out, slot, f.p(...a), f.p(...b), f.p(...c), f.p(...d), color);
const same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.002;
function patch(out, slot, f, a, b, c, d, color) {
  if (same(a, b)) return same(c, d) ? null : tri(out, slot, f.p(...a), f.p(...c), f.p(...d), color);
  if (same(c, d)) return tri(out, slot, f.p(...a), f.p(...b), f.p(...c), color);
  if (same(a, d)) return tri(out, slot, f.p(...a), f.p(...b), f.p(...c), color);
  if (same(b, c)) return tri(out, slot, f.p(...a), f.p(...b), f.p(...d), color);
  return quad(out, slot, f, a, b, c, d, color);
}
function box(out, slot, f, [x0, y0, z0], [x1, y1, z1], color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  quad(out, slot, f, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color);
  quad(out, slot, f, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], color);
  quad(out, slot, f, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], color);
  quad(out, slot, f, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], color);
  if (top) quad(out, topSlot, f, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], topColor);
  if (bottom) quad(out, slot, f, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color);
}
/** A wall from a to b in a frame, its face to the left of nobody: along +X it looks to +Z. */
function side(f, a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [-t[1], t[0]];
  return { length: L, q: (u, y, d) => [a[0] + t[0] * u + n[0] * d, y, a[1] + t[1] * u + n[1] * d], f };
}
const around = (f, hx, hz) => [side(f, [-hx, hz], [hx, hz]), side(f, [hx, hz], [hx, -hz]), side(f, [hx, -hz], [-hx, -hz]), side(f, [-hx, -hz], [-hx, hz])];
const flat = (out, slot, S, u0, u1, y0, y1, d, color) => quad(out, slot, S.f, S.q(u0, y0, d), S.q(u1, y0, d), S.q(u1, y1, d), S.q(u0, y1, d), color);
function slab(out, slot, S, u0, u1, y0, y1, d0, d1, color, { bottom = true, top = true, ends = true } = {}) {
  flat(out, slot, S, u0, u1, y0, y1, d1, color);
  if (top) quad(out, slot, S.f, S.q(u0, y1, d1), S.q(u1, y1, d1), S.q(u1, y1, d0), S.q(u0, y1, d0), color);
  if (bottom) quad(out, slot, S.f, S.q(u0, y0, d0), S.q(u1, y0, d0), S.q(u1, y0, d1), S.q(u0, y0, d1), color);
  if (!ends) return;
  quad(out, slot, S.f, S.q(u1, y0, d1), S.q(u1, y0, d0), S.q(u1, y1, d0), S.q(u1, y1, d1), color);
  quad(out, slot, S.f, S.q(u0, y0, d0), S.q(u0, y0, d1), S.q(u0, y1, d1), S.q(u0, y1, d0), color);
}
const post = (out, slot, f, x, z, y0, y1, r, n, color) =>
  lathe(out, slot, f.xz(x, z), [[f.y + y0, r, r], [f.y + y1, r, r]], n, color, { capTop: false, rotation: Math.PI / 4 });

// ---------------------------------------------------------------------------------- roofs

/**
 * The hollow curve of a Japanese roof: how far down it has come at s, 0 at the ridge and 1 at the eave.
 * Steep under the ridge, almost level at the eave.
 */
const fall = (s, k) => s + k * s * (1 - s);

/** One slope: rows of points from the top down, each running the way its wall does. */
function skin(out, slot, f, rows, color) {
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i + 1 < rows[j].length; i++) patch(out, slot, f, rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1], rows[j][i], color);
}
/** The thick edge of a roof and its underside, back to the wall. */
function eaves(out, slot, f, edge, inner, thick, edgeColor, under, { rafters = 0, line = null } = {}) {
  const low = edge.map(([x, y, z], i) => {
    const d = [inner[i][0] - x, inner[i][2] - z],
      l = Math.hypot(...d) || 1;
    return [x + (d[0] / l) * thick * 0.45, y - thick, z + (d[1] / l) * thick * 0.45];
  });
  if (line) {
    // A copper gutter along the top of the edge.
    const mid = edge.map(([x, y, z], i) => [x + (low[i][0] - x) * 0.4, y - thick * 0.4, z + (low[i][2] - z) * 0.4]);
    skin(out, 'paint', f, [edge, mid], line);
    skin(out, slot, f, [mid, low], edgeColor);
  } else skin(out, slot, f, [edge, low], edgeColor);
  skin(out, under[0], f, [low, inner], under[1]);
  if (!rafters) return;
  // Rafters: pale-tipped strips just under the boards.
  for (let i = 0; i + 1 < low.length; i++) {
    const L = Math.hypot(low[i + 1][0] - low[i][0], low[i + 1][2] - low[i][2]),
      n = Math.max(1, Math.round(L / rafters));
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.07, a[2] + (b[2] - a[2]) * t];
    for (let m = 0; m < n; m++) {
      const a = (m + 0.28) / n,
        b = (m + 0.72) / n;
      const p = [mix(low[i], low[i + 1], a), mix(low[i], low[i + 1], b), mix(inner[i], inner[i + 1], b), mix(inner[i], inner[i + 1], a)];
      patch(out, under[0], f, p[3], p[2], p[1], p[0], under[2]);
    }
  }
}
/** Rows of points for one side of a roof with a rectangular top and eave; side 0 is the front. */
function slopeRows(k, { hx, hz, tx, tz, yE, yT, sag, lift, still = false }, cols, rows, s0 = 0, s1 = 1) {
  const list = [];
  for (let j = 0; j <= rows; j++) {
    const s = s0 + ((s1 - s0) * j) / rows,
      X = tx + (hx - tx) * s,
      Z = tz + (hz - tz) * s,
      row = [];
    for (let i = 0; i <= cols; i++) {
      // More points toward the corners, where the eave turns up.
      const t = (i / cols) * 2 - 1,
        a = cols > 3 ? Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.35)) : t;
      const low = still && (k === 1 || (k === 0 ? a > 0 : k === 2 && a < 0));
      const y = yT - (yT - yE) * fall(s, sag) + (low ? 0 : lift * Math.pow(a, 4) * Math.pow(s, 3));
      row.push(k === 0 ? [X * a, y, Z] : k === 1 ? [X, y, -Z * a] : k === 2 ? [-X * a, y, -Z] : [-X, y, Z * a]);
    }
    list.push(row);
  }
  return list;
}
const inset = (row, k, wx, wz, y) => row.map(([x, , z]) => (k % 2 ? [Math.sign(x) * wx, y, Math.max(-wz, Math.min(wz, z))] : [Math.max(-wx, Math.min(wx, x)), y, Math.sign(z) * wz]));

/** A square bar from a to b in a frame, for hips and ridges; `w` wide and `h` high over the line. */
function bar(out, slot, f, a, b, w, h, color, drop = 0.15) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1,
    n = [(-(b[2] - a[2]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)];
  const q = (p, s, dy) => [p[0] + n[0] * s, p[1] + dy, p[2] + n[1] * s];
  quad(out, slot, f, q(a, 1, -drop), q(b, 1, -drop), q(b, 1, h), q(a, 1, h), color);
  quad(out, slot, f, q(b, -1, -drop), q(a, -1, -drop), q(a, -1, h), q(b, -1, h), color);
  quad(out, slot, f, q(a, 1, h), q(b, 1, h), q(b, -1, h), q(a, -1, h), color);
  quad(out, slot, f, q(b, 1, -drop), q(b, -1, -drop), q(b, -1, h), q(b, 1, h), color);
  quad(out, slot, f, q(a, -1, -drop), q(a, 1, -drop), q(a, 1, h), q(a, -1, h), color);
}
/** The tiled ridge with its ogre tiles, along local X (or Z). */
function ridge(out, f, half, y, h, w, detail, { z = 0, x = 0, alongZ = false } = {}) {
  const P = (u, v) => (alongZ ? [x, v, z + u] : [x + u, v, z]);
  bar(out, 'tile', f, P(-half, y), P(half, y), w, h, RIDGE, 0.4);
  if (detail < 2) return;
  bar(out, 'tile', f, P(-half - 0.12, y + h), P(half + 0.12, y + h), w + 0.22, 0.14, CAP, 0.02);
  for (const s of [-1, 1]) {
    bar(out, 'tile', f, P(s * (half - 0.05), y), P(s * (half + 0.3), y), w * 1.7, h * 1.12, CAP, 0.35);
    if (detail === 3) bar(out, 'tile', f, P(s * (half - 0.02), y + h * 1.1), P(s * (half + 0.4), y + h * 1.55), w * 0.4, 0.12, CAP, 0.12);
  }
  if (detail === 3) {
    // Paler openwork along the sides.
    const n = Math.round((half * 2) / 1.3);
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) {
        const a = -half + ((i + 0.12) / n) * 2 * half,
          b = -half + ((i + 0.88) / n) * 2 * half,
          e = s * (w / 2 + 0.05);
        const q = (u, v) => (alongZ ? [x - e, v, z + u] : [x + u, v, z + e]);
        const [u, v] = s > 0 ? [a, b] : [b, a];
        quad(out, 'tile', f, q(u, y + h * 0.25), q(v, y + h * 0.25), q(v, y + h * 0.75), q(u, y + h * 0.75), rgb('a9adad'));
      }
  }
}

/** A hipped roof, or a truncated one where another storey stands on it. */
function hipped(out, slot, f, o, detail, { color, under, wall, thick = 0.4, rafters = 0, hips = true, cols, rows }) {
  const C = cols ?? pick(detail, 1, 2, 4, 8),
    R = rows ?? pick(detail, 1, 1, 2, 4);
  for (let k = 0; k < 4; k++) {
    const g = slopeRows(k, o, C, R);
    skin(out, slot, f, g, color);
    eaves(out, slot, f, g.at(-1), inset(g.at(-1), k, wall[0], wall[1], o.yE - thick + wall[2]), thick, EDGE_OF[slot], under, { rafters: detail === 3 ? rafters : 0 });
    if (hips && detail > 1 && slot === 'tile') {
      const steps = detail === 3 ? 3 : 1;
      for (let j = 0; j < steps; j++) {
        const r = slopeRows(k, o, 1, steps).map((row) => row[1]);
        bar(out, 'tile', f, r[j], r[j + 1], 0.42, 0.3, CAP);
      }
    }
  }
}
const EDGE_OF = { bark: EDGE, tile: CAP };

/**
 * A hip-and-gable roof (or, with `gable` 1, a plain gabled one), its ridge along local X. The upper
 * roof ends in a gable at x = ±gx; below it a skirt runs round all four sides. With `still` its +X end dies
 * into a larger roof: the eave keeps level there.
 */
function irimoya(out, slot, f, { hx, hz, yE, yR, gx, gable = 0.55, sag = 0.3, lift = 0.35, verge = 0.5, still = false }, detail, { color, under, wall, thick = 0.4, rafters = 0, face = ['plaster', WHITE], board = EDGE, ornament = GOLD }) {
  const Y = (s) => yR - (yR - yE) * fall(s, sag);
  const C = pick(detail, 1, 1, 4, 8),
    R = pick(detail, 1, 1, 2, 4),
    U = pick(detail, 1, gable >= 1 && hz < 5 ? 1 : 2, 3, 5);
  const plain = gable >= 1,
    gv = gx + verge;
  for (const s of [1, -1]) {
    const up = [];
    for (let j = 0; j <= U; j++) {
      const t = (gable * j) / U,
        z = s * hz * t;
      const n = plain && detail > 1 ? C : 1;
      up.push(Array.from({ length: n + 1 }, (_, i) => {
        const a = (i / n) * 2 - 1;
        return [s * a * gv, Y(t) + (plain ? lift * Math.pow(a, 4) * Math.pow(t, 3) : 0), z];
      }));
    }
    skin(out, slot, f, up, color);
    if (plain) eaves(out, slot, f, up.at(-1), up.at(-1).map(([x]) => [x, yE - thick + wall[2], s * wall[1]]), thick, EDGE_OF[slot], under, { rafters: detail === 3 ? rafters : 0 });
    // The barge boards.
    for (const e of [-1, 1]) {
      const b = up.map((row) => row.find((p) => Math.sign(p[0]) === e && Math.abs(Math.abs(p[0]) - gv) < 0.01));
      for (let j = 0; j + 1 < b.length; j++) {
        const d = [0, -0.55, 0],
          q = (p, k) => [p[0] + e * 0.02 * k, p[1] + (k ? d[1] : 0), p[2]];
        const [m, n] = e * s > 0 ? [b[j + 1], b[j]] : [b[j], b[j + 1]];
        quad(out, slot === 'bark' && board === EDGE ? 'bark' : board === EDGE ? 'wood' : 'paint', f, q(m, 1), q(n, 1), q(n, 0), q(m, 0), board);
      }
    }
  }
  // The gable walls.
  for (const e of [-1, 1]) {
    const pts = [];
    for (let j = 0; j <= U; j++) pts.push([e * (gx - 0.05), Y((gable * j) / U) - 0.12, hz * ((gable * j) / U)]);
    const base = plain ? wall[3] ?? pts.at(-1)[1] : pts.at(-1)[1] - 0.05;
    const half = plain ? wall[1] : hz * gable;
    for (let j = 0; j < U; j++) {
      const [a, b] = [pts[j], pts[j + 1]].map((p) => [p[0], p[1], Math.min(p[2], half)]);
      for (const s of [1, -1]) {
        const A = [a[0], a[1], s * a[2]],
          B = [b[0], Math.max(b[1], base), s * b[2]],
          A0 = [a[0], base, s * a[2]],
          B0 = [b[0], base, s * b[2]];
        if (e * s > 0) patch(out, face[0], f, B0, A0, A, B, face[1]);
        else patch(out, face[0], f, A0, B0, B, A, face[1]);
      }
    }
    if (detail > 1) {
      // A tie beam and the carved pendant under the peak.
      const h = Y(0) - base,
        x = e * (gx + 0.06),
        w = half * 0.62;
      const beam = (v0, v1, ww, slotName, c, dx) => {
        const q = (zz, v) => [x + e * dx, v, zz];
        quad(out, slotName, f, q(e * ww, v0), q(-e * ww, v0), q(-e * ww, v1), q(e * ww, v1), c);
      };
      beam(base + h * 0.12, base + h * 0.22, w, 'wood', DEEP, 0);
      if (detail === 3) beam(base + h * 0.22, base + h * 0.7, 0.14, 'wood', DEEP, 0);
      const g = [e * (gv + 0.06), 0, 0];
      const top = Y(0) - 0.45;
      const [a, b, c, d] = [[g[0], top - 0.75, 0], [g[0], top - 0.3, -e * 0.38], [g[0], top, 0], [g[0], top - 0.3, e * 0.38]];
      quad(out, 'paint', f, a, b, c, d, ornament);
    }
  }
  if (plain) return;
  const o = { hx, hz, tx: gx, tz: hz * gable, yE, yT: Y(gable), sag: sag * (1 - gable), lift, still };
  for (let k = 0; k < 4; k++) {
    // The long sides carry the curve of the roof above on; the ends start at the gable's foot.
    const g = slopeRows(k, o, C, R);
    skin(out, slot, f, g, color);
    if (still && k === 1) continue; // inside the roof it dies into
    eaves(out, slot, f, g.at(-1), inset(g.at(-1), k, wall[0], wall[1], yE - thick + wall[2]), thick, EDGE_OF[slot], under, { rafters: detail === 3 ? rafters : 0 });
    if (detail > 1 && slot === 'tile') {
      const r = slopeRows(k, o, 1, detail === 3 ? 2 : 1).map((row) => row[1]);
      for (let j = 0; j + 1 < r.length; j++) bar(out, 'tile', f, r[j], r[j + 1], 0.42, 0.3, CAP);
    }
  }
  if (detail > 1 && slot === 'tile') for (const e of [-1, 1]) for (const s of [-1, 1]) {
    // The ridges that run down beside the gables.
    const n = detail === 3 ? 3 : 1;
    for (let j = 0; j < n; j++) bar(out, 'tile', f, [e * (gv - 0.5), Y((gable * (j + 0.15)) / n), s * hz * ((gable * (j + 0.15)) / n)], [e * (gv - 0.5), Y((gable * (j + 1)) / n), s * hz * ((gable * (j + 1)) / n)], 0.42, 0.28, CAP);
  }
}

// ---------------------------------------------------------------------------------- small parts

/** A plank balustrade along a line of points: three rails, posts, bronze-capped newels at the ends. */
function railing(out, f, pts, y, detail, { color = RAIL, slot = 'wood', h = 1, caps = true, gap = 1.9 } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const S = side(f, pts[i], pts[i + 1]),
      L = S.length;
    if (detail === 1) {
      flat(out, slot, S, 0, L, y, y + h, 0, color);
      continue;
    }
    for (const v of detail === 3 ? [0.28, 0.6, 0.94] : [0.36, 0.86]) slab(out, slot, S, 0, L, y + v * h - (detail === 3 ? 0.06 : 0.1), y + v * h + (detail === 3 ? 0.05 : 0.1), -0.06, 0.06, color, { bottom: detail === 3, ends: detail === 3 });
    const n = Math.max(1, Math.round(L / (detail === 3 ? gap : gap * 3)));
    for (let j = i ? 0 : 0; j <= n; j++) {
      const u = (L * j) / n,
        end = j === 0 || j === n;
      if (j === n && i + 2 < pts.length) continue;
      const w = end ? 0.14 : 0.07;
      slab(out, slot, S, u - w, u + w, y, y + h * (end ? 1.12 : 0.9), -w, w, color, { bottom: false });
      if (end && caps && detail === 3) {
        const q = S.q(u, 0, 0);
        lathe(out, 'paint', f.xz(q[0], q[2]), [[f.y + y + h * 1.1, 0.13, 0.13], [f.y + y + h * 1.2, 0.19, 0.19], [f.y + y + h * 1.32, 0.15, 0.15], [f.y + y + h * 1.46, 0, 0]], 6, BRONZE);
      }
    }
  }
}
/** A flared belt of brackets between the wall head and the eave boards. */
function brackets(out, f, hx, hz, y0, y1, reach, detail, { color = BRICKRED, slot = 'paint', step = 1.6, under = null } = {}) {
  const rows = [[], []];
  const S = around(f, hx, hz),
    T = around(f, hx + reach, hz + reach);
  S.forEach((s, k) => {
    quad(out, slot, f, s.q(0, y0, 0), s.q(s.length, y0, 0), T[k].q(T[k].length, y1, 0), T[k].q(0, y1, 0), under ?? color);
    if (detail < 3) return;
    const n = Math.max(1, Math.round(s.length / step));
    for (let i = 0; i <= n; i++) {
      const u = (s.length * i) / n;
      slab(out, slot, s, u - 0.16, u + 0.16, y0 + (y1 - y0) * 0.1, y0 + (y1 - y0) * 0.45, 0, reach * 0.55, color, { top: false });
      slab(out, slot, s, u - 0.45, u + 0.45, y0 + (y1 - y0) * 0.45, y0 + (y1 - y0) * 0.75, reach * 0.3, reach * 0.8, color, { top: false });
    }
  });
  return rows;
}
/** A timber wall in bays: posts, head and sill beams, and in each bay a panel. */
function bays(out, S, u0, u1, n, y0, y1, detail, { post: pc = RED, slot = 'paint', panel = () => ['plaster', WHITE], width = 0.32, head = true, lattice = true } = {}) {
  const w = (u1 - u0) / n;
  if (detail === 1) {
    const [ps, c] = panel(0, n);
    if (ps && c !== WHITE) flat(out, ps, S, u0 + 0.2, u1 - 0.2, y0 + 0.2, y1 - 0.4, 0.1, c);
    if (head) flat(out, slot, S, u0, u1, y1 - 0.5, y1, 0.12, pc);
    if (c === WHITE) flat(out, slot, S, u0, u1, y0, y0 + 0.5, 0.12, pc);
    return;
  }
  for (let i = 0; i < n; i++) {
    const [ps, c, kind] = panel(i, n);
    if (ps) flat(out, ps, S, u0 + w * i, u0 + w * (i + 1), y0, y1, 0.02, c);
    if (kind === 'white' && detail > 1) {
      for (const v of detail === 3 ? [0.33, 0.66] : [0.5]) flat(out, slot, S, u0 + w * i, u0 + w * (i + 1), y0 + (y1 - y0) * v - 0.12, y0 + (y1 - y0) * v + 0.12, 0.07, pc);
    }
    if (kind === 'lattice' && detail === 3 && lattice) {
      flat(out, 'plaster', S, u0 + w * i, u0 + w * (i + 1), y0 + (y1 - y0) * 0.76, y1, 0.05, WHITE);
      flat(out, slot, S, u0 + w * i, u0 + w * (i + 1), y0 + (y1 - y0) * 0.72, y0 + (y1 - y0) * 0.78, 0.08, pc);
      for (let j = 1; j < 5; j++) flat(out, 'wood', S, u0 + w * (i + j / 5) - 0.04, u0 + w * (i + j / 5) + 0.04, y0, y0 + (y1 - y0) * 0.72, 0.06, GREEN);
    } else if (kind === 'lattice' && detail === 2) flat(out, 'plaster', S, u0 + w * i, u0 + w * (i + 1), y0 + (y1 - y0) * 0.76, y1, 0.07, WHITE);
  }
  if (detail === 2) for (let i = 0; i <= n; i++) flat(out, slot, S, u0 + w * i - width / 2, u0 + w * i + width / 2, y0, y1, 0.13, pc);
  else for (let i = 0; i <= n; i++) slab(out, slot, S, u0 + w * i - width / 2, u0 + w * i + width / 2, y0, y1, 0, width * 0.55, pc, { bottom: false, top: false });
  if (head) {
    slab(out, slot, S, u0 - 0.1, u1 + 0.1, y1 - 0.34, y1, 0, 0.24, pc, { bottom: detail === 3, top: false, ends: detail > 1 });
    if (detail > 1) slab(out, slot, S, u0 - 0.1, u1 + 0.1, y0, y0 + 0.26, 0, 0.24, pc, { bottom: false, ends: false });
  }
}

// ---------------------------------------------------------------------------------- the main hall

/** Ground under the hall, metres from Y = 0, from the lidar survey: rows z = 0, 10, 20, 30; columns x = -20 to 20. */
const GROUND = [
  [-0.6, -0.2, 0, 0, -0.6],
  [-4.4, -2.2, -3.6, -3.4, -8.2],
  [-11.8, -11, -12.8, -12.9, -12.8],
  [-17.6, -17.2, -17.1, -16.6, -16.6],
];
function ground(x, z) {
  const u = Math.max(0, Math.min(3.999, (x + 20) / 10)),
    v = Math.max(0, Math.min(2.999, z / 10)),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j;
  return (GROUND[j][i] * (1 - a) + GROUND[j][i + 1] * a) * (1 - b) + (GROUND[j + 1][i] * (1 - a) + GROUND[j + 1][i + 1] * a) * b;
}

const HALL = frame(1.6, 0, 0),
  FLOOR = 0.75,
  BAY = 3;
const col = (i) => (i - 5.5) * BAY; // twelve posts across
const row = (j) => -15.7 + j * BAY; // rows from the back wall, 14 in all with the stage

function hallRoof(out, detail) {
  const f = HALL,
    zr = -2.2,
    yr = 17.5,
    half = 8.6;
  const smooth = (t) => { const s = Math.max(0, Math.min(1, t)); return s * s * (3 - 2 * s); };
  // The long front eave: high at the corners, then sweeping out and down between the wings.
  const W = 16.8,
    front = pick(detail, [-W, -7.4, 7.4, W], [-W, -12.4, -7.4, 7.4, 12.4, W], [-W, -13, -10, -7.2, 7.2, 10, 13, W], [-W, -15, -13.2, -11.8, -10.4, -9, -7.4, -3.7, 0, 3.7, 7.4, 9, 10.4, 11.8, 13.2, 15, W]);
  const sag = 0.26;
  const eave = (x) => {
    const m = 1 - smooth((Math.abs(x) - 7.6) / 5.4);
    return [x, 9.25 + 0.5 * Math.pow(Math.abs(x) / W, 5) - m * 2.75, 10.9 + m * 3];
  };
  const R = pick(detail, 1, 2, 3, 7);
  const under = ['wood', DEEP, POST];
  const rowsOf = (edge, top) => {
    const g = [];
    for (let j = 0; j <= R; j++) {
      const s = j / R;
      g.push(edge.map((e, i) => { const t = top[i]; return [t[0] + (e[0] - t[0]) * s, t[1] - (t[1] - e[1]) * fall(s, sag), t[2] + (e[2] - t[2]) * s]; }));
    }
    return g;
  };
  const thick = 0.55;
  const S = front.map(eave);
  const g0 = rowsOf(S, S.map(([x]) => [(x / W) * half, yr, zr]));
  skin(out, 'bark', f, g0, BARK);
  eaves(out, 'bark', f, S, S.map(([x, y]) => [Math.max(-13.6, Math.min(13.6, x)), y - 0.35, 8.4]), thick, EDGE, under, { rafters: detail === 3 ? 0.62 : 0, line: detail > 1 ? COPPER : null });
  const C = pick(detail, 1, 2, 4, 8);
  const lineOf = (n, a, b, y) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, y + 0.5 * Math.pow(Math.abs(t * 2 - 1), 5), a[1] + (b[1] - a[1]) * t]; });
  for (const [a, b, top, clamp] of [
    [[W, 10.9], [W, -15.9], () => [half, yr, zr], (p) => [13.5, 8.9, Math.max(-12.7, Math.min(8.3, p[2]))]],
    [[W, -15.9], [-W, -15.9], (p) => [(p[0] / W) * half, yr, zr], (p) => [Math.max(-13.5, Math.min(13.5, p[0])), 8.9, -12.7]],
    [[-W, -15.9], [-W, 10.9], () => [-half, yr, zr], (p) => [-13.5, 8.9, Math.max(-12.7, Math.min(8.3, p[2]))]],
  ]) {
    const edge = lineOf(C, a, b, 9.25);
    skin(out, 'bark', f, rowsOf(edge, edge.map(top)), BARK);
    eaves(out, 'bark', f, edge, edge.map(clamp), thick, EDGE, under, { rafters: detail === 3 ? 0.62 : 0 });
  }
  ridge(out, f, half + 0.2, yr - 0.1, 0.85, 0.75, detail, { z: zr });
}

/** The skirt roof round the back and sides, the two wings that reach out beside the stage, the west porch. */
function hallSkirts(out, detail) {
  const f = HALL;
  const under = ['wood', DEEP, POST];
  const HX = 18.7,
    ZN = -17.4,
    yT = 8,
    yE = 5.75;
  const C = pick(detail, 1, 1, 3, 6),
    R = pick(detail, 1, 1, 1, 3);
  const strip = (a, b, ta, tb, wa, wb, lifts) => {
    const g = [];
    for (let j = 0; j <= R; j++) {
      const s = j / R;
      g.push(Array.from({ length: C + 1 }, (_, i) => {
        const t = i / C,
          e = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
          q = [ta[0] + (tb[0] - ta[0]) * t, ta[1] + (tb[1] - ta[1]) * t];
        const l = (lifts[0] * Math.pow(Math.max(0, 1 - 2 * t), 4) + lifts[1] * Math.pow(Math.max(0, 2 * t - 1), 4)) * 0.4;
        return [q[0] + (e[0] - q[0]) * s, yT - (yT - yE) * fall(s, 0.15) + l * Math.pow(s, 3), q[1] + (e[1] - q[1]) * s];
      }));
    }
    skin(out, 'bark', f, g, BARK);
    eaves(out, 'bark', f, g.at(-1), Array.from({ length: C + 1 }, (_, i) => { const t = i / C; return [wa[0] + (wb[0] - wa[0]) * t, yE - 0.15, wa[1] + (wb[1] - wa[1]) * t]; }), 0.4, EDGE, under, { rafters: detail === 3 ? 0.7 : 0 });
  };
  strip([HX - 0.05, 2.2], [HX, ZN], [13.5, 2.2], [13.5, -12.7], [16.5, 2.2], [16.5, -15.7], [0, 1]);
  strip([HX, ZN], [-HX, ZN], [13.5, -12.7], [-13.5, -12.7], [16.5, -15.7], [-16.5, -15.7], [1, 1]);
  strip([-HX, ZN], [0.05 - HX, 2.2], [-13.5, -12.7], [-13.5, 2.2], [-16.5, -15.7], [-16.5, 2.2], [1, 0]);
  // The wings: hip-and-gable roofs with the gable over the valley, dying into the great roof behind.
  for (const s of [-1, 1]) {
    const w = frame(1.6 + s * 12.45, 9.2, 0, [1, 0]); // local +X runs back into the hall
    irimoya(out, 'bark', w, { hx: 10, hz: 6.25, yE: 5.75, yR: 10.4, gx: 7.3, gable: 0.5, sag: 0.34, lift: 0.4, verge: 0.45, still: true }, detail, { color: BARK, under, wall: [7.7, 4.1, 0.3], thick: 0.42, rafters: 0.7, face: ['wood', DEEP] });
    ridge(out, w, 7.9, 10.35, 0.5, 0.45, detail);
  }
  // The west porch.
  const p = frame(-17.6, 4.05, 0, [0, 1]);
  irimoya(out, 'bark', p, { hx: 5.8, hz: 6.3, yE: 4.9, yR: 8.3, gx: 3.6, gable: 0.5, sag: 0.34, lift: 0.35, verge: 0.4, still: true }, detail, { color: BARK, under, wall: [4.4, 4.6, 0.3], thick: 0.4, rafters: 0.7, face: ['wood', DEEP] });
  ridge(out, p, 3.9, 8.25, 0.45, 0.42, detail);
}

function hallBody(out, detail) {
  const f = HALL,
    F = FLOOR;
  // The closed back half on its stone footing, and the dark sanctuary behind the open front.
  box(out, 'stone', f, [-16.9, -1.4, -16.1], [16.9, F - 0.1, 2], STONE);
  box(out, 'wood', f, [-16.5, F - 0.2, -15.7], [16.5, 5.9, -3.7], WOOD, { top: false });
  box(out, 'wood', f, [-13.5, F - 0.2, -12.7], [13.5, 9, 5.3], DEEP, { top: false });
  // The open floor: front aisle, wings and stage.
  const floorColor = DECK;
  box(out, 'wood', f, [-17, F - 0.4, -3.8], [17, F, 11.5], floorColor, { bottom: true });
  for (const s of [-1, 1]) box(out, 'wood', f, [Math.min(s * 7.6, s * 17), F - 0.42, 11.4], [Math.max(s * 7.6, s * 17), F + 0.02, 18.2], floorColor, { bottom: true });
  box(out, 'wood', f, [-7.9, F - 0.55, 11.4], [7.9, F - 0.12, 24.3], floorColor, { bottom: true });
  // Porch floor and steps on the west.
  const p = frame(-17.6, 4.05, 0);
  box(out, 'stone', p, [-4.9, -2.4, -5], [5, F - 0.1, 5], STONE);
  for (const [x, z] of [[-4.4, -4.6], [-4.4, -1.5], [-4.4, 1.5], [-4.4, 4.6], [-1.4, 4.6], [1.6, 4.6]]) post(out, 'wood', p, x, z, F - 0.1, 5, 0.26, pick(detail, 4, 4, 6, 8), POST);
  if (detail > 1) {
    // The panelled back and sides, and the bracketed wall between the two roofs.
    const panel = (i) => (i % 3 === 1 ? ['dark', DARK] : ['wood', i % 2 ? WOOD : DEEP]);
    const [, E, N, W] = around(f, 16.5, 15.7);
    bays(out, N, 0, 33, 11, F, 5.6, detail, { post: POST, slot: 'wood', panel, width: 0.4 });
    bays(out, E, 19.4, 31.4, 4, F, 5.6, detail, { post: POST, slot: 'wood', panel, width: 0.4 });
    bays(out, W, 0, 12, 4, F, 5.6, detail, { post: POST, slot: 'wood', panel, width: 0.4 });
    for (const S of [side(f, [13.5, 8.3], [13.5, -12.7]), side(f, [13.5, -12.7], [-13.5, -12.7]), side(f, [-13.5, -12.7], [-13.5, 8.3])]) {
      flat(out, 'plaster', S, 0.3, S.length - 0.3, 7.95, 8.35, 0.05, WHITE);
      const n = Math.round(S.length / BAY);
      for (let i = 0; i <= n; i++) {
        const u = (S.length * i) / n;
        slab(out, 'wood', S, u - 0.22, u + 0.22, 7.6, 8.5, 0, 0.3, POST, { top: false });
        if (detail === 3) {
          slab(out, 'wood', S, u - 0.75, u + 0.75, 8.35, 8.65, 0.1, 0.7, WORN, { top: false });
          slab(out, 'wood', S, u - 0.2, u + 0.2, 8.2, 8.75, 0.5, 1.5, WORN, { top: false });
        }
      }
    }
    // Hanging lattice shutters and lanterns' worth of light on the sanctuary front.
    const D = side(f, [-13.5, 5.3], [13.5, 5.3]);
    for (let i = 0; i < 9; i++) {
      flat(out, 'dark', D, i * 3 + 0.35, i * 3 + 2.65, F, 3.6, 0.06, DARK);
      flat(out, 'wood', D, i * 3 + 0.35, i * 3 + 2.65, 3.7, 4.7, 0.09, WORN);
      if (detail === 3) for (const u of [0.95, 1.5, 2.05]) flat(out, 'wood', D, i * 3 + u - 0.05, i * 3 + u + 0.05, F, 3.6, 0.1, POST);
    }
  }
}

/** The posts, above the floor and below it, with the crossing beams that hold them. */
function hallFrame(out, detail) {
  const f = HALL,
    F = FLOOR,
    n = pick(detail, 4, 4, 5, 8);
  const legs = [];
  // Above: the rows of the front aisle, the sides and the wings.
  for (let i = 0; i < 12; i++)
    for (let j = 4; j < 12; j++) {
      const x = col(i),
        z = row(j),
        outer = i === 0 || i === 11,
        wing = i <= 3 || i >= 8;
      const stands = (j >= 5 && outer) || j === 9 || (j === 8 && detail > 1) || (j >= 10 && wing);
      if (stands && (detail > 1 || i % 2 === (i > 5 ? 1 : 0) || outer)) post(out, 'wood', f, x, z, F - 0.1, j < 10 && !outer ? 7 : 5.6, 0.29, n, POST);
      if (j >= 7 && (j <= 9 || wing)) legs.push([x, z]);
    }
  for (let i = 3; i <= 8; i++) for (const j of [10, 11, 12, 13]) legs.push([col(i), row(j)]);
  // Beams over the heads of the posts.
  if (detail > 1) {
    for (const [a, b] of [[[-16.5, 17.3], [-7.5, 17.3]], [[7.5, 17.3], [16.5, 17.3]], [[16.5, 17.3], [16.5, -3.7]], [[-16.5, -3.7], [-16.5, 17.3]], [[-7.5, 17.3], [-7.5, 11.3]], [[7.5, 11.3], [7.5, 17.3]]]) {
      const S = side(f, a, b);
      slab(out, 'wood', S, 0, S.length, 4.85, 5.3, -0.18, 0.18, WOOD);
      if (detail === 3) slab(out, 'wood', S, 0, S.length, 4.35, 4.6, -0.12, 0.12, WOOD);
    }
    const S = side(f, [-7.5, 11.3], [7.5, 11.3]);
    slab(out, 'wood', S, 0, S.length, 5.3, 5.85, -0.2, 0.2, WOOD);
  }
  // Below.
  const front = (z) => z > 22;
  for (const [x, z] of legs) {
    const g = ground(x + 1.6, z) - 1.8;
    if (g > F - 2.2) continue;
    if (detail === 1 && !(front(z) || (Math.abs(x) > 16 && z > 13) || (z > 16.5 && z < 18 && Math.abs(x) > 7) || (Math.abs(Math.abs(x) - 7.5) < 0.1 && z > 13))) continue;
    post(out, 'wood', f, x, z, g, F - 0.5, front(z) ? 0.4 : 0.34, front(z) ? pick(detail, 4, 4, 6, 10) : n, front(z) ? WORN : POST);
  }
  const levels = detail === 1 ? [-1.6, -4.4, -7.2, -10] : [-1.1, -3.1, -5.1, -7.1, -9.1, -11.1];
  const nuki = (a, b, y, worn) => {
    const S = side(f, a, b);
    slab(out, 'wood', S, -0.75, S.length + 0.75, y - (detail === 1 ? 0.3 : 0.24), y + (detail === 1 ? 0.3 : 0.2), -0.13, 0.13, worn ? WORN : WOOD, { bottom: detail === 3, ends: detail > 1 });
    // The little board roof that keeps the rain off.
    if (worn && detail === 3) slab(out, 'wood', S, -0.85, S.length + 0.85, y + 0.16, y + 0.29, -0.34, 0.34, RAIL);
  };
  for (const y of levels) {
    const rowsX = [[13, -7.5, 7.5], [12, -7.5, 7.5], [11, -16.5, 16.5], [10, -16.5, 16.5], [9, -16.5, 16.5], [8, -16.5, 16.5]];
    for (const [j, a, b] of rowsX) {
      if (detail === 1 && j !== 13 && j !== 11) continue;
      if (detail === 2 && j === 8) continue;
      if (y < ground(1.6, row(j)) + 0.3) continue;
      nuki([a, row(j)], [b, row(j)], y, j === 13 || j === 11);
    }
    for (let i = 0; i < 12; i++) {
      const stage = i >= 3 && i <= 8,
        z1 = stage ? row(13) : row(11);
      if (detail === 1 && ![0, 3, 8, 11].includes(i)) continue;
      if (detail === 2 && ![0, 3, 5, 6, 8, 11].includes(i)) continue;
      // Start where the bank meets the beam.
      let j = 7;
      while (j < 13 && ground(col(i) + 1.6, row(j)) > y - 0.6) j++;
      if (row(j) >= z1 - 1) continue;
      const S = [i < 6 ? [col(i), row(j)] : [col(i), z1], i < 6 ? [col(i), z1] : [col(i), row(j)]];
      nuki(S[0], S[1], y + (detail === 1 ? 0.6 : 0.42), i === 3 || i === 8 || i === 0 || i === 11);
    }
  }
  // Joists under the stage's edge.
  if (detail === 3) for (let i = 3; i <= 8; i++) box(out, 'wood', f, [col(i) - 0.2, F - 1, 11.5], [col(i) + 0.2, F - 0.55, 24.5], WORN, { bottom: true, top: false });
  railing(out, f, [[-7.7, 18.3], [-7.7, 24.1], [7.7, 24.1], [7.7, 18.3]], F - 0.12, detail);
  for (const s of [-1, 1]) {
    const pts = [[-7.7, 18.05], [-16.85, 18.05], [-16.85, -3.6]];
    railing(out, f, s < 0 ? pts.slice().reverse() : pts.map(([x, z]) => [-x, z]), F, detail);
  }
}

// ---------------------------------------------------------------------------------- the gates

/** The Nio-mon: two storeys, three bays, one roof of bark over a railed gallery. */
function nioMon(out, detail) {
  const f = frame(-137.4, -89.8, -11.1, [-0.838, -0.546]);
  box(out, 'stone', f, [-7.6, -3, -4.6], [7.6, 0.9, 4.6], PAVE);
  if (detail > 1) {
    const n = 7;
    for (let i = 0; i < n; i++) box(out, 'stone', f, [-2.6, -3, 4.5], [2.6, 0.9 - ((i + 1) * 1.9) / n, 4.6 + ((i + 1) * 3) / n], PAVE);
    railing(out, f, [[-2.8, 4.4], [-7.4, 4.4], [-7.4, -4.4], [-2.8, -4.4]].reverse(), 0.9, detail, { slot: 'stone', color: STONE, caps: false, h: 0.9 });
    railing(out, f, [[2.8, 4.4], [7.4, 4.4], [7.4, -4.4], [2.8, -4.4]], 0.9, detail, { slot: 'stone', color: STONE, caps: false, h: 0.9 });
  }
  const X = 4.9,
    Z = 2.6;
  // Lower storey: the two guardians' rooms either side of the way through.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-X, -1.75] : [1.75, X];
    box(out, 'plaster', f, [a, 0.8, -Z], [b, 5.4, Z], WHITE, { top: false });
    const S = [side(f, [a, Z], [b, Z]), side(f, [b, -Z], [a, -Z])];
    for (const q of S) bays(out, q, 0, b - a, 1, 0.9, 5, detail, { panel: () => ['dark', DARK, 'lattice'], width: 0.5 });
    const O = s < 0 ? side(f, [-X, -Z], [-X, Z]) : side(f, [X, Z], [X, -Z]);
    bays(out, O, 0, 2 * Z, 2, 0.9, 5, detail, { panel: () => ['plaster', WHITE, 'white'], width: 0.5 });
    if (detail > 1) {
      const I = s < 0 ? side(f, [-1.75, Z], [-1.75, -Z]) : side(f, [1.75, -Z], [1.75, Z]);
      bays(out, I, 0, 2 * Z, 2, 0.9, 5, detail, { panel: () => ['wood', BRICKRED], width: 0.5, head: false });
    }
  }
  box(out, 'paint', f, [-X - 0.05, 4.4, -Z - 0.05], [X + 0.05, 5.5, Z + 0.05], RED, { bottom: true });
  if (detail > 1) for (const S of [side(f, [-X, Z], [X, Z]), side(f, [X, -Z], [-X, -Z])]) flat(out, 'plaster', S, 0.4, 2 * X - 0.4, 4.75, 5.1, 0.12, WHITE);
  // The gallery.
  brackets(out, f, X, Z, 5.2, 6, 1.1, detail, { step: 1.6 });
  box(out, 'paint', f, [-6.3, 5.95, -4], [6.3, 6.15, 4], RED, { bottom: true });
  railing(out, f, [[-6.2, 3.9], [6.2, 3.9], [6.2, -3.9], [-6.2, -3.9], [-6.2, 3.9]], 6.15, detail, { color: RED, slot: 'paint', h: 0.75, caps: false, gap: 1.5 });
  // The upper storey.
  const x = 4.5,
    z = 2.3;
  box(out, 'plaster', f, [-x, 6.1, -z], [x, 9, z], WHITE, { top: false });
  const upper = (i, n) => (n === 3 ? (i === 1 ? ['paint', BRICKRED] : ['dark', rgb('2f6b55')]) : ['plaster', WHITE]);
  around(f, x, z).forEach((S, k) => bays(out, S, 0, S.length, k % 2 ? 2 : 3, 6.15, 8.4, detail, { panel: upper, width: 0.4 }));
  brackets(out, f, x, z, 8.3, 9.5, 1.9, detail, { step: 1.5 });
  irimoya(out, 'bark', f, { hx: 7.9, hz: 5.9, yE: 9.5, yR: 14.2, gx: 5.1, gable: 0.5, sag: 0.36, lift: 0.75, verge: 0.6 }, detail, { color: BARK, under: ['paint', BRICKRED, RED], wall: [x + 1.8, z + 1.8, 0.3], thick: 0.42, rafters: 0.5, face: ['plaster', WHITE], board: RED });
  ridge(out, f, 5.8, 14.15, 0.5, 0.45, detail);
  if (detail > 1) {
    // The name board under the front eave.
    const S = side(f, [-x, z], [x, z]);
    slab(out, 'dark', S, x - 0.6, x + 0.6, 7.7, 9.4, 1.7, 1.85, GREEN);
    flat(out, 'plaster', S, x - 0.36, x + 0.36, 7.95, 9.15, 1.92, WHITE);
  }
}

/** The Sai-mon: an open gate house on red posts, its bark roof flowing down over the front steps. */
function saiMon(out, detail) {
  const f = frame(-116.2, -52.7, -3.9, [-0.88, -0.474]);
  box(out, 'stone', f, [-6.6, -4.5, -4.6], [6.6, 0.5, 6.6], STONE, { topColor: PAVE });
  const X = 4.2,
    Z = 2.4;
  box(out, 'paint', f, [-5.2, 0.4, -3.3], [5.2, 1.3, 3.4], BRICKRED);
  railing(out, f, [[-1.7, 3.3], [-5.1, 3.3], [-5.1, -3.2], [-1.7, -3.2]].reverse(), 1.3, detail, { color: RED, slot: 'paint', h: 0.8, caps: detail === 3, gap: 1.5 });
  railing(out, f, [[1.7, 3.3], [5.1, 3.3], [5.1, -3.2], [1.7, -3.2]], 1.3, detail, { color: RED, slot: 'paint', h: 0.8, caps: detail === 3, gap: 1.5 });
  if (detail > 1) for (let i = 0; i < 4; i++) box(out, 'stone', f, [-1.7, 0.3, 3.3], [1.7, 1.3 - (i + 1) * 0.2, 3.7 + i * 0.4], PAVE);
  const n = pick(detail, 4, 4, 6, 8);
  for (const x of [-X, -1.5, 1.5, X]) for (const z of [-Z, 0, Z]) if (z || detail > 1) post(out, 'paint', f, x, z, 1.2, 4.9, 0.2, n, RED);
  // Side walls and the middle partition with its doors.
  for (const s of [-1, 1]) {
    const S = s < 0 ? side(f, [-X, -Z], [-X, Z]) : side(f, [X, Z], [X, -Z]);
    box(out, 'plaster', f, [s * X - 0.08, 1.3, -Z], [s * X + 0.08, 4.9, Z], WHITE, { top: false });
    bays(out, S, 0, 2 * Z, 2, 1.3, 4.9, detail, { panel: () => ['plaster', WHITE, 'white'], width: 0.3 });
    const [a, b] = s < 0 ? [-X, -1.5] : [1.5, X];
    box(out, 'paint', f, [a, 1.3, -0.08], [b, 4.9, 0.08], BRICKRED, { top: false });
  }
  for (const z of [-Z, Z]) box(out, 'paint', f, [-X - 0.2, 4.45, z - 0.16], [X + 0.2, 4.9, z + 0.16], RED, { bottom: true });
  box(out, 'plaster', f, [-X + 0.1, 4.85, -Z + 0.1], [X - 0.1, 5.7, Z - 0.1], WHITE, { bottom: true });
  brackets(out, f, X, Z, 4.85, 5.5, 1, detail, { step: 1.4 });
  irimoya(out, 'bark', f, { hx: 6.5, hz: 5.1, yE: 5.3, yR: 8.9, gx: 5.7, gable: 1, sag: 0.4, lift: 0.5, verge: 0.75 }, detail, { color: BARK, under: ['paint', BRICKRED, RED], wall: [X, Z, 0.4, 5.6], thick: 0.4, rafters: 0.5, face: ['plaster', WHITE], board: RED });
  ridge(out, f, 6.3, 8.85, 0.45, 0.42, detail);
  // The front roof carried on over the steps, on two square painted posts.
  const C = pick(detail, 1, 1, 4, 8);
  const lip = (z, y, c) => Array.from({ length: C + 1 }, (_, i) => { const a = (i / C) * 2 - 1; return [a * 4.1, y - c * 0.35 * a * a + 0.1 * Math.pow(a, 4), z]; });
  const g = [lip(3.5, 6.16, 0), lip(5.6, 5.42, 0.3), lip(7.3, 5.05, 0.2)];
  skin(out, 'bark', f, detail === 1 ? [g[0], g[2]] : g, BARK);
  eaves(out, 'bark', f, g[2], lip(4.3, 5.2, 0), 0.36, EDGE, ['paint', BRICKRED, RED], { rafters: detail === 3 ? 0.5 : 0 });
  for (const s of [-1, 1]) {
    const e = g.map((r) => r[s < 0 ? 0 : C]);
    const q = (p) => [p[0], p[1] - 0.4, p[2]];
    for (const [a, b] of detail === 1 ? [[e[0], e[2]]] : [[e[0], e[1]], [e[1], e[2]]]) {
      if (s > 0) quad(out, 'bark', f, q(b), q(a), a, b, EDGE);
      else quad(out, 'bark', f, q(a), q(b), b, a, EDGE);
    }
    box(out, 'paint', f, [s * 1.9 - 0.18, 0.4, 5.9], [s * 1.9 + 0.18, 4.6, 6.26], detail === 3 ? BRICKRED : RED);
  }
  box(out, 'paint', f, [-2.4, 4.1, 5.95], [2.4, 4.5, 6.2], RED, { bottom: true });
}

// ---------------------------------------------------------------------------------- the pagoda

function pagoda(out, detail) {
  const f = frame(-99.2, -42.3, -3.1, [-0.476, 0.88]);
  box(out, 'stone', f, [-4.9, -2.5, -4.9], [4.9, 0.8, 4.9], STONE);
  box(out, 'paint', f, [-4.2, 0.7, -4.2], [4.2, 1.35, 4.2], BRICKRED, { bottom: false });
  if (detail > 1) railing(out, f, [[-4.1, 4.1], [4.1, 4.1], [4.1, -4.1], [-4.1, -4.1], [-4.1, 4.1]], 1.35, detail, { color: RED, slot: 'paint', h: 0.7, caps: false, gap: 1.6 });
  const T = [
    { h: 2.75, y0: 1.3, y1: 4.3, yE: 5.35, e: 6.45 },
    { h: 2.45, y0: 7.3, y1: 9.5, yE: 10.6, e: 6.3 },
    { h: 2.2, y0: 12.5, y1: 14.8, yE: 15.9, e: 6.15 },
  ];
  T.forEach(({ h, y0, y1, yE, e }, i) => {
    box(out, 'plaster', f, [-h, y0 - 0.6, -h], [h, yE, h], WHITE, { top: false });
    if (i) {
      box(out, 'paint', f, [-h - 1.35, y0 - 0.3, -h - 1.35], [h + 1.35, y0, h + 1.35], RED, { bottom: detail > 1 });
      const r = h + 1.28;
      railing(out, f, [[-r, r], [r, r], [r, -r], [-r, -r], [-r, r]], y0, detail, { color: RED, slot: 'paint', h: 0.72, caps: false, gap: 1.3 });
    }
    for (const S of around(f, h, h)) bays(out, S, 0, S.length, 3, y0, y1, detail, { panel: (k) => (k === 1 ? ['paint', BRICKRED] : ['dark', GREEN]), width: 0.34 });
    brackets(out, f, h, h, y1 - 0.1, yE + 0.05, 2, detail, { step: (2 * h) / 3 });
    const last = i === 2;
    hipped(out, 'tile', f, { hx: e, hz: e, tx: last ? 0.55 : T[i + 1].h + 0.7, tz: last ? 0.55 : T[i + 1].h + 0.7, yE, yT: last ? 20.6 : T[i + 1].y0 - 0.25, sag: last ? 0.36 : 0.18, lift: 0.62 }, detail, { color: TILE, under: ['paint', BRICKRED, RED], wall: [h + 1.9, h + 1.9, 0.28], thick: 0.34, rafters: 0.5 });
  });
  // The spire: box, bowl, nine rings, water-flame and jewels.
  const c = f.xz(0, 0),
    Y = (v) => f.y + v;
  box(out, 'paint', f, [-0.8, 20.4, -0.8], [0.8, 21.2, 0.8], BRONZE, { bottom: true });
  const n = pick(detail, 4, 4, 6, 10);
  if (detail === 1) {
    lathe(out, 'paint', c, [[Y(21.1), 0.5, 0.5], [Y(28), 0.36, 0.36], [Y(31), 0, 0]], 4, BRONZE);
    return;
  }
  lathe(out, 'paint', c, [[Y(21.2), 0.62, 0.62], [Y(21.6), 0.5, 0.5], [Y(21.9), 0.16, 0.16]], n, BRONZE);
  lathe(out, 'paint', c, [[Y(21.6), 0.11, 0.11], [Y(30.3), 0.07, 0.07]], detail === 3 ? 6 : 4, BRONZE, { capTop: false });
  const rings = detail === 3 ? 9 : 5;
  for (let i = 0; i < rings; i++) {
    const y = 22.2 + (i * 5) / (rings - 1),
      r = 0.52 - (0.14 * i) / rings,
      t = detail === 3 ? 0.13 : 0.24;
    lathe(out, 'paint', c, [[Y(y - t), 0.12, 0.12], [Y(y), r, r], [Y(y + t), 0.12, 0.12]], n, BRONZE);
  }
  for (const a of [0, 1]) {
    const w = 0.34;
    const p = (u, v) => (a ? [u, v, 0] : [0, v, u]);
    quad(out, 'paint', f, p(-w, 28.6), p(0, 27.9), p(w, 28.6), p(0, 29.5), BRONZE);
  }
  lathe(out, 'paint', c, [[Y(29.8), 0.05, 0.05], [Y(30.1), 0.24, 0.24], [Y(30.4), 0.1, 0.1], [Y(30.6), 0.2, 0.2], [Y(31), 0, 0]], n, GOLD);
}

// ---------------------------------------------------------------------------------- the other halls

/** A hall of n bays by m on a railed floor, painted or plain, under a tiled or bark roof. */
function hall(out, f, { X, Z, nx, nz, floor = 0.9, wall = 4.6, hx, hz, yE, yR, gx, roof = 'tile', red = true, hip = false, gable = 0.5, base = 1.6, veranda = 1.3, lift = 0.45 }, detail) {
  const P = red ? RED : POST,
    slot = red ? 'paint' : 'wood',
    B = red ? BRICKRED : WOOD;
  box(out, 'stone', f, [-X - veranda + 0.3, -base, -Z - veranda + 0.3], [X + veranda - 0.3, floor - 0.25, Z + veranda - 0.3], STONE);
  if (veranda > 0.8) {
    box(out, slot, f, [-X - veranda, floor - 0.3, -Z - veranda], [X + veranda, floor, Z + veranda], B, { bottom: detail > 1 });
    if (detail > 1) {
      const a = X + veranda - 0.1,
        b = Z + veranda - 0.1,
        gate = (2 * X) / nx / 2 + 0.3;
      railing(out, f, [[gate, b], [a, b], [a, -b], [-a, -b], [-a, b], [-gate, b]], floor, detail, { color: P, slot, h: 0.75, caps: false, gap: 2 });
      for (let i = 0; i < 3; i++) box(out, 'stone', f, [-gate, -base, b], [gate, floor - (floor * (i + 1)) / 4, b + 0.4 * (i + 1)], PAVE);
    }
  }
  box(out, red ? 'plaster' : 'wood', f, [-X, floor - 0.1, -Z], [X, yE + 0.2, Z], red ? WHITE : WOOD, { top: false });
  around(f, X, Z).forEach((S, k) => {
    const n = k % 2 ? nz : nx;
    bays(out, S, 0, S.length, n, floor, wall, detail, { post: P, slot, panel: (i) => (k === 0 || (k % 2 && i % 2 === 0) ? ['dark', DARK, 'lattice'] : [red ? 'plaster' : 'wood', red ? WHITE : DEEP, red ? 'white' : '']), width: 0.34 });
    if (detail > 1 && yE - wall > 0.9) flat(out, 'plaster', S, 0.2, S.length - 0.2, wall + 0.1, wall + 0.55, 0.06, WHITE);
  });
  const reach = Math.min(1.3, hx - X - 0.6);
  brackets(out, f, X, Z, Math.max(wall, yE - 0.95), yE, reach, detail, { slot, color: B, step: (2 * X) / nx });
  const look = { color: roof === 'bark' ? BARK : TILE, under: [slot, red ? BRICKRED : DEEP, red ? RED : POST], wall: [X + reach, Z + reach, 0.25], thick: roof === 'bark' ? 0.42 : 0.32, rafters: 0.6, face: red ? ['plaster', WHITE] : ['wood', DEEP], board: red ? RED : EDGE };
  if (hip) {
    const h = hx - hz * 0.95;
    hipped(out, roof, f, { hx, hz, tx: Math.max(h, gx), tz: 0.001, yE, yT: yR, sag: 0.3, lift }, detail, look);
    ridge(out, f, Math.max(h, gx) + 0.1, yR - 0.1, 0.65, 0.55, detail);
  } else {
    irimoya(out, roof, f, { hx, hz, yE, yR, gx, gable, sag: 0.32, lift }, detail, look);
    ridge(out, f, gx + 0.5, yR - 0.08, 0.55, 0.45, detail);
  }
}

function halls(out, detail) {
  // The sutra hall, the founder's hall (Tamura-do) and the Asakura hall along the terrace.
  hall(out, frame(-79.25, -35, -2.4, [-0.455, 0.891]), { X: 8.2, Z: 5.2, nx: 5, nz: 4, hx: 10.8, hz: 7.6, yE: 6, yR: 11.2, gx: 7.2, veranda: 1.1 }, detail);
  hall(out, frame(-57.2, -22.2, -1.6, [-0.425, 0.905]), { X: 4, Z: 4.2, nx: 3, nz: 3, hx: 6.35, hz: 6.6, yE: 5.6, yR: 10, gx: 3.8 }, detail);
  hall(out, frame(-35.5, -13.6, -0.4, [-0.103, 0.995]), { X: 7.7, Z: 5, nx: 5, nz: 4, hx: 10.2, hz: 7.4, yE: 5.9, yR: 11, gx: 6.6, red: false }, detail);
  // Zuigu-do and its annex, facing the way up from the gate.
  hall(out, frame(-78.6, -56, -5, [-0.95, -0.32]), { X: 6.6, Z: 4.8, nx: 5, nz: 4, hx: 8.9, hz: 7, yE: 6, yR: 11.2, gx: 5.6, red: false, base: 2.6 }, detail);
  hall(out, frame(-66, -50.4, -4, [-0.33, 0.944]), { X: 4.4, Z: 3.6, nx: 3, nz: 2, hx: 5.8, hz: 4.9, yE: 4.4, yR: 7.6, gx: 3.6, red: false, base: 3, veranda: 0.6, wall: 3.6, floor: 0.6 }, Math.min(detail, 2));
  // Across the head of the valley.
  hall(out, frame(58.2, -0.6, 0.7, [-0.98, -0.2]), { X: 4.8, Z: 4.2, nx: 3, nz: 3, hx: 7.35, hz: 6.75, yE: 5.2, yR: 10.2, gx: 1.6, roof: 'bark', hip: true, red: false, base: 2.6 }, detail);
  hall(out, frame(52.2, 17.4, 0.7, [-0.977, -0.215]), { X: 5.6, Z: 5, nx: 5, nz: 4, hx: 8.1, hz: 7.4, yE: 5.4, yR: 10.6, gx: 5, base: 2.6 }, detail);
  // Okuno-in, with a stage of its own.
  const o = frame(49, 37.3, 1.1, [-0.975, -0.226]);
  hall(out, o, { X: 7, Z: 4.4, nx: 5, nz: 3, hx: 9.6, hz: 7.1, yE: 5.5, yR: 11.2, gx: 3.2, roof: 'bark', hip: true, red: false, base: 3, veranda: 0.6, floor: 0.4 }, detail);
  box(out, 'wood', o, [-9.4, 0, 3.4], [9.4, 0.38, 10.8], DECK, { bottom: true });
  railing(out, o, [[-9.2, 3.6], [-9.2, 10.6], [9.2, 10.6], [9.2, 3.6]], 0.38, detail);
  const deep = (z) => (z > 9 ? -13.2 : z > 6 ? -10 : -6.5);
  for (const x of [-8.6, -5.2, -1.7, 1.7, 5.2, 8.6]) for (const z of [10, 7, 4]) if (z === 10 || detail > 1) post(out, 'wood', o, x, z, deep(z), 0.1, 0.27, pick(detail, 4, 4, 5, 8), z === 10 ? WORN : POST);
  for (const y of detail === 1 ? [-2, -5] : [-1.3, -3.6, -5.9, -8.2]) {
    slab(out, 'wood', side(o, [-8.6, 10], [8.6, 10]), -0.6, 17.8, y - 0.2, y + 0.2, -0.12, 0.12, WORN, { bottom: detail === 3 });
    if (detail > 1 && y > -7) for (const x of [-8.6, -1.7, 1.7, 8.6]) box(out, 'wood', o, [x - 0.12, y + 0.3, 4], [x + 0.12, y + 0.65, 10.6], WORN, { bottom: true });
  }
  // Todoroki-mon, its ridge across the way through, and the passage from it to the main hall.
  const t = frame(-48.4, -1.3, -0.8, [-0.998, -0.06]);
  box(out, 'stone', t, [-4.4, -4, -3.6], [4.4, 0.25, 3.6], PAVE);
  for (const x of [-3.6, -1.35, 1.35, 3.6]) for (const z of [-2.4, 0, 2.4]) if (z || detail > 1) post(out, 'wood', t, x, z, 0.1, 4.2, 0.23, pick(detail, 4, 4, 6, 8), POST);
  for (const s of [-1, 1]) {
    box(out, 'wood', t, [s * 3.6 - 0.1, 0.25, -2.4], [s * 3.6 + 0.1, 4.3, 2.4], WOOD, { top: false });
    box(out, 'wood', t, [Math.min(s * 1.35, s * 3.6), 0.25, -0.1], [Math.max(s * 1.35, s * 3.6), 4.3, 0.1], DEEP, { top: false });
  }
  box(out, 'wood', t, [-3.8, 3.9, -2.6], [3.8, 4.7, 2.6], WOOD, { bottom: true });
  irimoya(out, 'tile', t, { hx: 5, hz: 4.35, yE: 4.4, yR: 7.7, gx: 4.4, gable: 1, sag: 0.34, lift: 0.4, verge: 0.6 }, detail, { color: TILE, under: ['wood', DEEP, POST], wall: [3.7, 2.6, 0.4, 4.6], thick: 0.3, rafters: 0.6, face: ['wood', DEEP] });
  ridge(out, t, 4.9, 7.65, 0.5, 0.45, detail);
  const c = frame(-33.6, 0.2, -0.5, [-0.09, 0.996]);
  box(out, 'stone', c, [-10.2, -4, -2.6], [10.6, 0.25, 2.6], PAVE);
  for (let i = 0; i <= 6; i++) for (const z of [-2.1, 2.1]) if (detail > 1 || i % 2 === 0) post(out, 'wood', c, -9.6 + i * 3.2, z, 0.1, 3.7, 0.18, pick(detail, 4, 4, 5, 6), POST);
  for (const z of [-2.1, 2.1]) box(out, 'wood', c, [-9.8, 3.2, z - 0.14], [9.8, 3.6, z + 0.14], WOOD, { bottom: true });
  irimoya(out, 'tile', c, { hx: 10.4, hz: 3.3, yE: 3.6, yR: 6.1, gx: 10.2, gable: 1, sag: 0.2, lift: 0.1, verge: 0.3 }, detail, { color: TILE, under: ['wood', DEEP, POST], wall: [10, 2.1, 0.4, 3.6], thick: 0.28, rafters: 0.8, face: ['wood', DEEP] });
  ridge(out, c, 10.4, 6.05, 0.4, 0.4, Math.min(detail, 2));
  // The bell tower: six posts, no walls, the bell inside.
  const b = frame(-111.8, -74.4, -6.1, [-0.57, 0.82]);
  box(out, 'stone', b, [-3.6, -3, -3.2], [3.6, 0.7, 3.2], STONE);
  for (const x of [-2.4, 0, 2.4]) for (const z of [-1.9, 1.9]) post(out, 'paint', b, x, z, 0.6, 4.6, 0.22, pick(detail, 4, 4, 6, 8), RED);
  box(out, 'paint', b, [-2.6, 3.9, -2.1], [2.6, 4.7, 2.1], RED, { bottom: true });
  if (detail > 1) lathe(out, 'paint', b.xz(0, 0), [[b.y + 1.7, 0.72, 0.72], [b.y + 2.7, 0.62, 0.62], [b.y + 3.4, 0.5, 0.5], [b.y + 3.6, 0, 0]], detail === 3 ? 12 : 6, BRONZE, { capBottom: true });
  irimoya(out, 'tile', b, { hx: 4.6, hz: 4.5, yE: 4.9, yR: 8.2, gx: 3.9, gable: 1, sag: 0.34, lift: 0.5, verge: 0.65 }, detail, { color: TILE, under: ['paint', BRICKRED, RED], wall: [2.6, 2.1, 0.4, 4.7], thick: 0.32, rafters: 0.6, face: ['plaster', WHITE], board: RED });
  ridge(out, b, 4.5, 8.15, 0.5, 0.45, detail);
}

/** The battered stone wall that holds the terrace over the valley, with its stone fence. */
const WALK = 4.2; // the paved walk behind the coping
function terrace(out, detail) {
  const f = frame(0, 0, 0);
  // [x, z, top, foot]
  const runs = [
    [[-128.4, -48.2, -3.7, -13], [-125.9, -42.8, -3.7, -14.5], [-99.4, -25.2, -3.3, -13.5], [-81, -14.4, -2.7, -12], [-57.1, 3.6, -1.7, -13.5], [-43.7, 4.8, -0.9, -13], [-25.3, 7, -0.5, -12.5], [-20.6, 7.2, -0.4, -12]],
  ];
  for (const run of runs) {
    for (let i = 0; i + 1 < run.length; i++) {
      const [a, b] = [run[i], run[i + 1]];
      const out2 = (p, k) => {
        const q = run[Math.max(0, k - 1)],
          r = run[Math.min(run.length - 1, k + 1)],
          l = Math.hypot(r[0] - q[0], r[1] - q[1]);
        return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l];
      };
      const na = out2(a, i),
        nb = out2(b, i + 1);
      const p = (v, n, d, y) => [v[0] + n[0] * d, y, v[1] + n[1] * d];
      const mid = (v) => v[2] + (v[3] - v[2]) * 0.45;
      if (detail === 1) quad(out, 'stone', f, p(a, na, 2.6, a[3]), p(b, nb, 2.6, b[3]), p(b, nb, 0, b[2] + 0.2), p(a, na, 0, a[2] + 0.2), STONE);
      else {
        quad(out, 'stone', f, p(a, na, 2.8, a[3]), p(b, nb, 2.8, b[3]), p(b, nb, 0.8, mid(b)), p(a, na, 0.8, mid(a)), STONE);
        quad(out, 'stone', f, p(a, na, 0.8, mid(a)), p(b, nb, 0.8, mid(b)), p(b, nb, 0, b[2] + 0.2), p(a, na, 0, a[2] + 0.2), STONE);
      }
      // The coping, and the way it stands on the terrace behind.
      quad(out, 'stone', f, p(a, na, 0, a[2] + 0.2), p(b, nb, 0, b[2] + 0.2), p(b, nb, -WALK, b[2] + 0.2), p(a, na, -WALK, a[2] + 0.2), PAVE);
      quad(out, 'stone', f, p(b, nb, -WALK, b[2] - 4.5), p(a, na, -WALK, a[2] - 4.5), p(a, na, -WALK, a[2] + 0.2), p(b, nb, -WALK, b[2] + 0.2), STONE);
      if (i === 0) {
        const foot = detail === 1 ? 2.6 : 2.8;
        tri(out, 'stone', f.p(...p(a, na, 0, a[3])), f.p(...p(a, na, foot, a[3])), f.p(...p(a, na, 0, a[2] + 0.2)), STONE);
        quad(out, 'stone', f, p(a, na, -WALK, a[3]), p(a, na, 0, a[3]), p(a, na, 0, a[2] + 0.2), p(a, na, -WALK, a[2] + 0.2), STONE);
      }
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const at = (t, d, y) => { const n = [na[0] + (nb[0] - na[0]) * t, na[1] + (nb[1] - na[1]) * t]; return [a[0] + (b[0] - a[0]) * t + n[0] * d, a[2] + (b[2] - a[2]) * t + 0.2 + y, a[1] + (b[1] - a[1]) * t + n[1] * d]; };
      const beam = (y0, y1, w) => {
        for (const [d, k] of [[-0.3 + w, 1], [-0.3 - w, -1]]) {
          const q = [at(0, d, y0), at(1, d, y0), at(1, d, y1), at(0, d, y1)];
          if (k > 0) quad(out, 'stone', f, ...q, PAVE);
          else quad(out, 'stone', f, q[1], q[0], q[3], q[2], PAVE);
        }
        quad(out, 'stone', f, at(0, -0.3 + w, y1), at(1, -0.3 + w, y1), at(1, -0.3 - w, y1), at(0, -0.3 - w, y1), PAVE);
      };
      if (detail === 1) continue;
      beam(0.72, 0.9, 0.1);
      if (detail === 3) beam(0.25, 0.4, 0.08);
      const n = Math.max(1, Math.round(L / (detail === 3 ? 1.5 : 4.5)));
      for (let j = 0; j < n; j++) {
        const c = at(j / n, -0.3, 0);
        lathe(out, 'stone', [c[0], c[2]], [[c[1] - 0.05, 0.2, 0.2], [c[1] + 1.05, 0.18, 0.18]], 4, PAVE);
      }
    }
  }
}

/** Stone stairs up the slope, between the points of a line [x, z, y]; `n` steps to each stretch. */
function stairs(out, line, width, n, detail) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      up = b[2] - a[2];
    // Local +Z looks back down the stairs; z = 0 at the top of the stretch.
    const f = frame(b[0], b[1], b[2] + 0.35, [a[0] - b[0], a[1] - b[1]]),
      w = width / 2;
    if (detail < 3) {
      quad(out, 'stone', f, [-w, -up, l], [w, -up, l], [w, 0, 0], [-w, 0, 0], PAVE);
      if (detail === 1) continue;
      quad(out, 'stone', f, [w, -up, l], [w, -up - 1.5, l], [w, -1.5, 0], [w, 0, 0], STONE);
      quad(out, 'stone', f, [-w, -up - 1.5, l], [-w, -up, l], [-w, 0, 0], [-w, -1.5, 0], STONE);
      continue;
    }
    for (let j = 0; j < n; j++) {
      const z1 = (l * (j + 1)) / n,
        z0 = (l * j) / n,
        y = (-up * j) / n;
      quad(out, 'stone', f, [-w, y - up / n - 0.05, z1], [w, y - up / n - 0.05, z1], [w, y, z1], [-w, y, z1], STONE);
      quad(out, 'stone', f, [-w, y, z1], [w, y, z1], [w, y, z0], [-w, y, z0], PAVE);
      quad(out, 'stone', f, [w, y - 1.6, z1], [w, y - 1.6, z0], [w, y, z0], [w, y, z1], STONE);
      quad(out, 'stone', f, [-w, y - 1.6, z0], [-w, y - 1.6, z1], [-w, y, z1], [-w, y, z0], STONE);
    }
  }
}
function paths(out, detail) {
  // From the Nio-mon up past the bell tower, to the Sai-mon, and from the hall's back down to the waterfall.
  stairs(out, [[-133, -79.2, -10.8], [-128, -76, -10.1], [-123, -72.7, -8.1], [-118, -69.5, -6.8], [-113, -66.2, -5.6], [-108, -63, -4.8]], 6, 6, detail);
  stairs(out, [[-134, -62, -10.7], [-130.2, -60, -9.6], [-126.3, -58, -7.3], [-122.5, -56, -5.4]], 6, 7, detail);
  stairs(out, [[21.1, 33.3, -16.6], [23.5, 27.7, -15.1], [25.9, 22.1, -13.4], [28.3, 16.5, -11], [30.8, 10.8, -7.7], [33.2, 5.2, -4.9], [35.6, -0.4, -2.9], [38, -6, -1]], 4, 7, detail);
}

function build(out, detail) {
  paths(out, detail);
  hallRoof(out, detail);
  hallSkirts(out, detail);
  hallBody(out, detail);
  hallFrame(out, detail);
  nioMon(out, detail);
  saiMon(out, detail);
  pagoda(out, detail);
  halls(out, detail);
  terrace(out, detail);
}

/** From kilometres away: the brown roof over its dark stage, the red pagoda and gates, the grey roofs. */
function skyline(out) {
  hallRoof(out, 0);
  const f = HALL;
  box(out, 'wood', f, [-16.5, -1.4, -15.7], [16.5, 6, 8.5], DEEP);
  box(out, 'wood', f, [-16.5, -12, 8.4], [16.5, 5.2, 17.4], DEEP);
  box(out, 'wood', f, [-7.9, -14, 11], [7.9, 1.6, 24.3], WORN);
  for (const s of [-1, 1]) {
    const w = frame(1.6 + s * 12.45, 9.2, 0);
    quad(out, 'bark', w, [6.2, 5.6, 10], [6.2, 5.6, -6], [0, 10.6, -6], [0, 10.6, 7.5], BARK);
    quad(out, 'bark', w, [-6.2, 5.6, -6], [-6.2, 5.6, 10], [0, 10.6, 7.5], [0, 10.6, -6], BARK);
    tri(out, 'bark', w.p(-6.2, 5.6, 10), w.p(6.2, 5.6, 10), w.p(0, 10.6, 7.5), BARK);
  }
  const top = (g, slot, hx, hz, y0, yE, yR, r, wall, color, X = hx - 2.2, Z = hz - 2.2) => {
    box(out, wall === RED ? 'paint' : 'wood', g, [-X, y0, -Z], [X, yE, Z], wall, { top: false });
    for (let k = 0; k < 4; k++) skin(out, slot, g, slopeRows(k, { hx, hz, tx: r, tz: 0, yE, yT: yR, sag: 0, lift: 0 }, 1, 1), color);
  };
  const p = frame(-99.2, -42.3, -3.1, [-0.476, 0.88]);
  top(p, 'tile', 6.5, 6.5, -2, 5.2, 9.5, 0, RED, TILE, 3.2, 3.2);
  top(p, 'tile', 6.3, 6.3, 5.4, 10.4, 14.8, 0, RED, TILE, 2.9, 2.9);
  top(p, 'tile', 6.2, 6.2, 11, 15.8, 21.4, 0, RED, TILE, 2.7, 2.7);
  lathe(out, 'paint', p.xz(0, 0), [[p.y + 20.5, 0.7, 0.7], [p.y + 31, 0, 0]], 3, BRONZE);
  top(frame(-137.4, -89.8, -11.1, [-0.838, -0.546]), 'bark', 7.9, 5.9, -2, 9.3, 14.5, 5.4, RED, BARK, 5.2, 3);
  top(frame(-116.2, -52.7, -3.9, [-0.88, -0.474]), 'bark', 6.5, 5.6, -3, 5, 9, 5.6, RED, BARK);
  top(frame(-79.25, -35, -2.4, [-0.455, 0.891]), 'tile', 10.8, 7.6, -1.5, 5.8, 11.4, 7.4, RED, TILE);
  top(frame(-57.2, -22.2, -1.6, [-0.425, 0.905]), 'tile', 6.4, 6.6, -1.5, 5.5, 10.2, 3.9, RED, TILE);
  top(frame(-35.5, -13.6, -0.4, [-0.103, 0.995]), 'tile', 10.2, 7.4, -1.5, 5.8, 11.2, 6.8, WOOD, TILE);
  top(frame(-78.6, -56, -5, [-0.95, -0.32]), 'tile', 8.9, 7, -2, 5.8, 11.4, 5.8, WOOD, TILE);
  top(frame(58.2, -0.6, 0.7, [-0.98, -0.2]), 'bark', 7.4, 6.8, -2, 5, 10.6, 1.6, WOOD, BARK);
  top(frame(52.2, 17.4, 0.7, [-0.977, -0.215]), 'tile', 8.1, 7.4, -2, 5.3, 10.8, 5.2, RED, TILE);
  top(frame(49, 37.3, 1.1, [-0.975, -0.226]), 'bark', 9.6, 8.4, -9, 5.3, 11.6, 3.2, WOOD, BARK);
  top(frame(-48.4, -1.3, -0.8, [-0.998, -0.06]), 'tile', 5, 4.4, -2, 4.3, 7.8, 4.6, WOOD, TILE);
  top(frame(-33.6, 0.2, -0.5, [-0.09, 0.996]), 'tile', 10.4, 3.3, -2, 3.5, 6.3, 10.2, WOOD, TILE, 9.6, 2);
  terrace(out, 1);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['bark', 'tile', 'stone', 'wood', 'plaster', 'paint', 'dark'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
