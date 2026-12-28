/**
 * Tiananmen, the Gate of Heavenly Peace, Beijing: the red battered platform with its five vaulted
 * passages on a white marble plinth, and on it the hall of nine bays by five under two eaves of yellow
 * glazed tile, with its red colonnades, painted beams, carved gables and ridge dragons. With it the two
 * small halls at the back of the platform, the guard houses at its foot, the red viewing stands on both
 * sides, the five marble bridges over the moat and the two huabiao columns before them.
 *
 * Frame (footprint.json): the axis of the gate is x = 0, the front looks to +Z, a degree and a half east
 * of south; Y = 0 is the paved court. Plan and part heights are the mapped ones; bays, storeys and arches
 * are read from the photographs in reference-observations.json. The portrait over the central arch and
 * the two slogans are plain panels. Levels: 0 skyline (its own short function), 1 district, 2 street,
 * 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.5 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.65 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.8 },
  pave: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
};

const TILE = rgb('d5872c'),
  TILE_DEEP = rgb('b87322'),
  RIDGE = rgb('d2872a'),
  RED = rgb('9c4139'),
  STAND = rgb('a4443a'),
  COLUMN = rgb('b23229'),
  DOOR = rgb('8c2c24'),
  LATTICE = rgb('5f231e'),
  GOLD = rgb('d9b45a'),
  BLUE = rgb('56788a'),
  TEAL = rgb('3d6a62'),
  SHADOW = rgb('34504c'),
  MARBLE = rgb('e6e1d5'),
  BAND = rgb('c6c3bc'),
  PAVE = rgb('b9b4a8'),
  GREEN = rgb('4b6338'),
  FLAG = rgb('d4251c'),
  PALE = rgb('efe6d2'),
  DARK = rgb('3a2c28');

const pick = (detail, ...values) => values[detail];
const same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.002;
function patch(out, slot, a, b, c, d, color) {
  if (same(a, b)) return same(c, d) ? undefined : tri(out, slot, a, c, d, color);
  if (same(c, d) || same(a, d)) return tri(out, slot, a, b, c, color);
  if (same(b, c)) return tri(out, slot, a, b, d, color);
  return quad4(out, slot, a, b, c, d, color);
}
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** The four outer walls of a rectangle about (cx, cz), front first, going round by the east. */
const walls = (cx, cz, hx, hz) => [
  { ...facade([cx, cz + hz], [1, 0]), half: hx },
  { ...facade([cx + hx, cz], [0, -1]), half: hz },
  { ...facade([cx, cz - hz], [-1, 0]), half: hx },
  { ...facade([cx - hx, cz], [0, 1]), half: hz },
];

// ---------------------------------------------------------------------------------- roofs

/** How far down a hollow roof has come at s, 0 at the ridge and 1 at the eave. */
const fall = (s, k) => s + k * s * (1 - s);
/** Height of a slope at s, a across it from -1 to 1: the eaves turn up toward the corners. */
const height = (o, s, a) => o.yT - (o.yT - o.yE) * fall(s, o.sag) + o.lift * Math.pow(Math.abs(a), 5) * Math.pow(s, 3);
/** A point of slope k (0 front, 1 east, 2 back, 3 west), across the plan by a, down it by s. */
function slope(o, k, s, a) {
  const X = o.tx + (o.hx - o.tx) * s,
    Z = o.tz + (o.hz - o.tz) * s,
    y = height(o, s, a);
  const p = k === 0 ? [X * a, y, Z] : k === 1 ? [X, y, -Z * a] : k === 2 ? [-X * a, y, -Z] : [-X, y, Z * a];
  return [p[0] + o.cx, p[1], p[2] + o.cz];
}
const spread = (i, n) => {
  const t = (i / n) * 2 - 1;
  return n > 3 ? Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.5)) : t;
};
const grid = (o, k, cols, rows) =>
  Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => slope(o, k, j / rows, spread(i, cols))));
function skin(out, slot, rows, color) {
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i + 1 < rows[j].length; i++)
      patch(out, slot, rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1], rows[j][i], color);
}
/** The tile edge and the painted boards under it, back to the wall head at (wx, wz, wy). */
function eaves(out, edge, k, o, detail, [wx, wz, wy], thick) {
  const low = edge.map(([x, y, z]) => [x, y - thick, z]);
  skin(out, 'tile', [edge, low], TILE_DEEP);
  const back = low.map(([x, , z]) => {
    const u = x - o.cx,
      v = z - o.cz;
    return k % 2
      ? [o.cx + Math.sign(u) * wx, wy, o.cz + Math.max(-wz, Math.min(wz, v))]
      : [o.cx + Math.max(-wx, Math.min(wx, u)), wy, o.cz + Math.sign(v) * wz];
  });
  if (detail < 2) return skin(out, 'paint', [low, back], SHADOW);
  // Rafter ends near the edge, brackets nearer the wall.
  const mid = low.map((p, i) => p.map((v, q) => v + (back[i][q] - v) * 0.42));
  skin(out, 'paint', [low, mid], TEAL);
  skin(out, 'paint', [mid, back], SHADOW);
}
/** A square ridge tile from a to b, `w` wide and `h` high over the line. */
function bar(out, slot, a, b, w, h, color, drop = 0.12) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1,
    n = [(-(b[2] - a[2]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)];
  const q = (p, s, dy) => [p[0] + n[0] * s, p[1] + dy, p[2] + n[1] * s];
  quad4(out, slot, q(a, 1, -drop), q(b, 1, -drop), q(b, 1, h), q(a, 1, h), color);
  quad4(out, slot, q(b, -1, -drop), q(a, -1, -drop), q(a, -1, h), q(b, -1, h), color);
  quad4(out, slot, q(a, 1, h), q(b, 1, h), q(b, -1, h), q(a, -1, h), color);
  quad4(out, slot, q(b, 1, -drop), q(b, -1, -drop), q(b, -1, h), q(b, 1, h), color);
  quad4(out, slot, q(a, -1, -drop), q(a, 1, -drop), q(a, 1, h), q(a, -1, h), color);
}
/** Hip ridges down the four corners, with the row of small beasts near their feet. */
function hips(out, o, detail, w) {
  const n = detail === 3 ? 4 : 2;
  for (let k = 0; k < 4; k++) {
    for (let j = 0; j < n; j++) bar(out, 'tile', slope(o, k, j / n, 1), slope(o, k, (j + 1) / n, 1), w, w * 0.8, RIDGE);
    if (detail < 3) continue;
    for (let i = 0; i < 6; i++) {
      const p = slope(o, k, 0.74 + i * 0.045, 1),
        h = i === 0 ? w * 2.2 : w * 1.25;
      lathe(out, 'tile', [p[0], p[2]], [[p[1] + w * 0.6, w * 0.32, w * 0.32], [p[1] + w * 0.6 + h, 0, 0]], 4, RIDGE);
    }
  }
}
/** Rows of half-round tiles down a slope, as three-cornered ribs. */
function ribs(out, o, k, gap, segments, top = 0) {
  const T = k % 2 ? o.tz : o.tx,
    H = k % 2 ? o.hz : o.hx,
    n = Math.floor((2 * H) / gap);
  for (let i = 0; i <= n; i++) {
    const u = -((n * gap) / 2) + i * gap;
    const s0 = Math.max(top, Math.abs(u) <= T || H - T < 0.01 ? 0 : (Math.abs(u) - T) / (H - T)) + 0.005;
    if (s0 > 0.96) continue;
    const at = (s, du, up) => {
      const p = slope(o, k, s, Math.max(-1, Math.min(1, u / (T + (H - T) * s))));
      p[1] += up;
      if (k === 0) p[0] += du;
      else if (k === 1) p[2] -= du;
      else if (k === 2) p[0] -= du;
      else p[2] += du;
      return p;
    };
    const w = gap * 0.24,
      m = Math.max(1, Math.round(segments * (1 - s0)));
    for (let j = 0; j < m; j++) {
      const a = s0 + ((1 - s0) * j) / m,
        b = s0 + ((1 - s0) * (j + 1)) / m;
      quad4(out, 'tile', at(b, -w, 0), at(b, 0, w * 1.1), at(a, 0, w * 1.1), at(a, -w, 0), TILE);
      quad4(out, 'tile', at(b, 0, w * 1.1), at(b, w, 0), at(a, w, 0), at(a, 0, w * 1.1), TILE);
    }
    tri(out, 'tile', at(1, -w, 0), at(1, w, 0), at(1, 0, w * 1.1), TILE);
  }
}
/** A skirt of roof round a storey: the lower of two eaves. */
function skirt(out, o, detail, wall, { thick = 0.34, gap = 0.62 } = {}) {
  for (let k = 0; k < 4; k++) {
    const g = grid(o, k, pick(detail, 1, 2, 6, 10), pick(detail, 1, 1, 2, 3));
    skin(out, 'tile', g, TILE);
    eaves(out, g.at(-1), k, o, detail, wall, thick);
    if (detail === 3) ribs(out, o, k, gap, 3);
  }
  if (detail > 1) {
    hips(out, o, detail, 0.5);
    for (const F of walls(o.cx, o.cz, o.tx, o.tz)) fbox(out, 'tile', F, -F.half - 0.3, F.half + 0.3, o.yT - 0.12, o.yT + 0.42, 0, 0.36, RIDGE);
  }
}
/**
 * A hip-and-gable roof, its ridge along X: the main slopes run from the ridge to the eave; at the ends a
 * gable stands at gx and a skirt runs out below it.
 */
function hipGable(out, o, detail, wall, { gx, gable, verge, thick = 0.34, gap = 0.62, ridge = 0.95, carved = true } = {}) {
  const C = pick(detail, 1, 2, 6, 10),
    R = pick(detail, 1, 2, 3, 5);
  // The part of the main slope above the gable's foot keeps its width; below it, it widens to the hips.
  const Y = (s) => o.yT - (o.yT - o.yE) * fall(s, o.sag);
  const at = (k, s, a) => {
    const low = Math.max(0, (s - gable) / (1 - gable));
    const X = low > 0 ? gx + (o.hx - gx) * low : gx + verge;
    const y = Y(s) + (low > 0 ? o.lift * Math.pow(Math.abs(a), 5) * Math.pow(low, 2) : 0);
    const z = o.hz * s;
    return k === 0 ? [o.cx + X * a, y, o.cz + z] : [o.cx - X * a, y, o.cz - z];
  };
  for (const k of [0, 2]) {
    const up = [];
    for (let j = 0; j <= R; j++) up.push([-1, 1].map((a) => at(k, (gable * j) / R - (j === R ? 0.00001 : 0), a)));
    skin(out, 'tile', up, TILE);
    const rows = pick(detail, 1, 1, 2, 3),
      low = [];
    for (let j = 0; j <= rows; j++)
      low.push(Array.from({ length: C + 1 }, (_, i) => {
        const s = gable + ((1 - gable) * j) / rows;
        const p = at(k, Math.max(s, gable + 0.00001), spread(i, C));
        return p;
      }));
    skin(out, 'tile', low, TILE);
    eaves(out, low.at(-1), k, o, detail, wall, thick);
    if (detail === 3) {
      const n = Math.floor((2 * o.hx) / gap);
      for (let i = 0; i <= n; i++) {
        const u = -((n * gap) / 2) + i * gap,
          far = Math.abs(u) > gx + verge - 0.1;
        const s0 = far ? gable + ((1 - gable) * Math.max(0, Math.abs(u) - gx)) / (o.hx - gx) : 0.02;
        if (s0 > 0.965) continue;
        const w = gap * 0.24,
          m = far ? 2 : 5;
        const p = (s, du, up2) => {
          const q = Math.max(0, (s - gable) / (1 - gable)),
            X = q > 0 ? gx + (o.hx - gx) * q : gx + verge;
          const v = at(0, s, Math.max(-1, Math.min(1, u / X)));
          const x = o.cx + u + du,
            y = v[1] + up2,
            z = v[2];
          return k === 0 ? [x, y, z] : [2 * o.cx - x, y, 2 * o.cz - z];
        };
        for (let j = 0; j < m; j++) {
          const a = s0 + ((1 - s0) * j) / m,
            b = s0 + ((1 - s0) * (j + 1)) / m;
          quad4(out, 'tile', p(b, -w, 0), p(b, 0, w * 1.1), p(a, 0, w * 1.1), p(a, -w, 0), TILE);
          quad4(out, 'tile', p(b, 0, w * 1.1), p(b, w, 0), p(a, w, 0), p(a, 0, w * 1.1), TILE);
        }
        tri(out, 'tile', p(1, -w, 0), p(1, w, 0), p(1, 0, w * 1.1), TILE);
      }
    }
  }
  // The skirts under the gables.
  const end = { ...o, tx: gx, tz: o.hz * gable, yT: Y(gable), sag: 0.12 };
  for (const k of [1, 3]) {
    const rows = pick(detail, 1, 1, 2, 3);
    const g = [];
    for (let j = 0; j <= rows; j++)
      g.push(Array.from({ length: C + 1 }, (_, i) => {
        const q = j / rows,
          s = gable + (1 - gable) * q,
          a = spread(i, C),
          X = gx + (o.hx - gx) * q,
          Z = o.hz * s,
          y = Y(s) + o.lift * Math.pow(Math.abs(a), 5) * Math.pow(q, 2);
        return k === 1 ? [o.cx + X, y, o.cz - Z * a] : [o.cx - X, y, o.cz + Z * a];
      }));
    skin(out, 'tile', g, TILE);
    eaves(out, g.at(-1), k, o, detail, wall, thick);
    if (detail === 3) ribs(out, { ...end, lift: o.lift * 0.9 }, k, gap, 2);
  }
  // Gables: a red board, gilded carving within it, tile-capped verges.
  for (const e of [-1, 1]) {
    const x = o.cx + e * (gx + 0.02),
      half = o.hz * gable,
      base = Y(gable) - 0.05;
    const line = (k2, dx, drop) => {
      const list = [];
      for (let j = 0; j <= R; j++) {
        const s = (gable * j) / R;
        list.push([x + e * dx, Y(s) - drop, o.cz + k2 * o.hz * s]);
      }
      return list;
    };
    const L = line(1, 0, 0.1),
      M = line(-1, 0, 0.1);
    for (let j = 0; j < R; j++) {
      const a = L[j],
        b = L[j + 1],
        c = M[j + 1],
        d = M[j];
      if (e > 0) patch(out, 'paint', b, [c[0], c[1], c[2]], d, a, RED);
      else patch(out, 'paint', c, b, a, d, RED);
    }
    if (detail > 0 && carved) {
      const top = o.yT - (o.yT - base) * 0.27,
        w = half * 0.66,
        low = base + (o.yT - base) * 0.07;
      const A = [x + e * 0.16, low, o.cz + e * w],
        B2 = [x + e * 0.16, low, o.cz - e * w],
        T = [x + e * 0.16, top, o.cz];
      tri(out, 'paint', A, B2, T, GOLD);
      if (detail > 1) {
        // Red between the scrolls.
        const n = detail === 3 ? 5 : 3;
        for (let r = 0; r < n; r++)
          for (let i = -(n - r); i <= n - r; i++) {
            if ((i + n - r) % 2) continue;
            const y = low + ((top - low) * (r + 0.45)) / (n + 0.6),
              z = o.cz + (i * w * 0.86) / (n + 0.4),
              q = (top - low) / (n + 0.6) / 2.7;
            const P = (dy, dz) => [x + e * 0.24, y + dy, z - e * dz];
            quad4(out, 'paint', P(-q, 0), P(0, q * 1.1), P(q, 0), P(0, -q * 1.1), DOOR);
          }
      }
    }
    if (detail > 0)
      for (const s of [-1, 1]) {
        // The board under the verge tiles.
        const p = line(s, verge + 0.02, 0),
          t = line(s, verge + 0.02, 0.75);
        for (let j = 0; j < R; j++) {
          const [a, b, c, d] = e * s > 0 ? [t[j + 1], t[j], p[j], p[j + 1]] : [t[j], t[j + 1], p[j + 1], p[j]];
          patch(out, 'paint', a, b, c, d, COLUMN);
        }
        if (detail > 1)
          for (let j = 0; j < R; j++) bar(out, 'tile', [p[j][0] - e * 0.45, p[j][1], p[j][2]], [p[j + 1][0] - e * 0.45, p[j + 1][1], p[j + 1][2]], 0.46, 0.34, RIDGE);
      }
  }
  if (detail > 1) hips(out, { ...o, tx: gx, tz: o.hz * gable, yT: Y(gable), sag: 0.1 }, detail, ridge * 0.5);
  // The main ridge and the dragons at its ends.
  if (detail > 0) {
    const h = ridge,
      X = gx + verge - 0.1;
    bar(out, 'tile', [o.cx - X, o.yT, o.cz], [o.cx + X, o.yT, o.cz], ridge * 0.6, h, RIDGE, 0.35);
    if (detail > 1) bar(out, 'tile', [o.cx - X, o.yT + h, o.cz], [o.cx + X, o.yT + h, o.cz], ridge * 0.75, 0.12, TILE, 0.03);
    for (const e of [-1, 1]) dragon(out, [o.cx + e * (X - ridge * 0.3), o.yT, o.cz], e, ridge * 3.3, detail);
  }
}
/** A ridge-end dragon: jaws on the ridge, a tail curling up and outward. */
function dragon(out, [x, y, z], e, h, detail) {
  const w = h * 0.13;
  const block = (x0, x1, y0, y1, k = 1) =>
    abox(out, 'tile', [Math.min(x + e * x0, x + e * x1), y + y0, z - w * k], [Math.max(x + e * x0, x + e * x1), y + y1, z + w * k], TILE, { bottom: true });
  block(-h * 0.3, h * 0.12, -0.2, h * 0.56);
  if (detail === 1) return block(-h * 0.02, h * 0.2, h * 0.5, h);
  block(-h * 0.16, h * 0.17, h * 0.5, h * 0.78, 0.9);
  block(h * 0.02, h * 0.26, h * 0.74, h, 0.8);
  block(-h * 0.3, -h * 0.16, h * 0.56, h * 0.9, 0.55);
  if (detail === 3) block(-h * 0.42, -h * 0.28, h * 0.05, h * 0.3, 0.7);
}

// ---------------------------------------------------------------------------------- the platform

const PLAT = { x0: -56.9, x1: 61, z: 19.4, top: 13.1, deck: 11.9, batter: 0.09 };
const ARCHES = [
  [0, 2.65, 6],
  [-14, 2.2, 5.1],
  [14, 2.2, 5.1],
  [-25, 1.9, 4.45],
  [25, 1.9, 4.45],
];
/** The front or back of the platform, leaning in as it rises. */
function leaning(sign) {
  const P = (u, y, d = 0) => [sign * u, y, sign * (PLAT.z - PLAT.batter * y + d)];
  return { P };
}
function arch(u, half, apex, steps, grow = 0) {
  const r = half + grow,
    spring = apex - half;
  const pts = [[u - r, 0]];
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI * (1 - i / steps);
    pts.push([u + r * Math.cos(a), spring + r * Math.sin(a)]);
  }
  pts.push([u + r, 0]);
  return pts;
}
function platform(out, detail) {
  const { x0, x1, z, top, deck, batter } = PLAT,
    b = batter * top,
    steps = pick(detail, 2, 4, 8, 14),
    foot = -1.2;
  for (const s of [1, -1]) {
    const F = leaning(s);
    const [a, c] = s > 0 ? [x0, x1] : [-x1, -x0];
    const holes = [...ARCHES].sort((p, q) => p[0] - q[0]);
    // Panels between the passages, then the wall over each passage.
    let u = a + b;
    const strip = (p, q) => quad4(out, 'wall', F.P(p, 0), F.P(q, 0), F.P(q, top), F.P(p, top), RED);
    tri(out, 'wall', F.P(a, 0), F.P(a + b, 0), F.P(a + b, top), RED);
    for (const [cu, half, apex] of holes) {
      strip(u, cu - half);
      const o = arch(cu, half, apex, steps);
      for (let i = 1; i + 2 < o.length; i++)
        quad4(out, 'wall', F.P(...o[i]), F.P(...o[i + 1]), F.P(o[i + 1][0], top), F.P(o[i][0], top), RED);
      u = cu + half;
    }
    strip(u, c - b);
    tri(out, 'wall', F.P(c - b, 0), F.P(c, 0), F.P(c - b, top), RED);
    // Foundations.
    let v = a;
    for (const [cu, half] of [...holes, [c, 0]]) {
      flat(out, 'wall', F, v, cu - half, foot, 0, 0, RED);
      v = cu + half;
    }
    dress(out, F, a, c, b, holes, s, detail);
  }
  // Passages, open from front to back.
  for (const [cu, half, apex] of ARCHES) {
    const o = arch(cu, half, apex, steps);
    for (let i = 0; i + 1 < o.length; i++) {
      const [p, q] = [o[i], o[i + 1]];
      const zp = z - batter * p[1],
        zq = z - batter * q[1];
      quad4(out, 'wall', [p[0], p[1], -zp], [q[0], q[1], -zq], [q[0], q[1], zq], [p[0], p[1], zp], i === 0 || i === o.length - 2 ? BAND : PAVE);
    }
    quad4(out, 'pave', [cu - half, 0.02, z], [cu + half, 0.02, z], [cu + half, 0.02, -z], [cu - half, 0.02, -z], PAVE);
    if (detail > 1)
      for (const e of [-1, 1]) {
        // The studded doors, folded back against the walls.
        const x = cu + e * (half - 0.16);
        abox(out, 'paint', [Math.min(x, x + e * 0.13), 0.05, 4], [Math.max(x, x + e * 0.13), apex - half + 0.4, 4 + half * 0.94], DOOR);
      }
  }
  // The ends, east and west.
  for (const e of [-1, 1]) {
    const xe = e > 0 ? x1 : x0,
      P = (w, y, d = 0) => [xe - e * (batter * y - d), y, -e * w];
    const h = (y) => z - batter * y;
    quad4(out, 'wall', P(-h(0), 0), P(h(0), 0), P(h(top), top), P(-h(top), top), RED);
    quad4(out, 'wall', P(-h(0), foot), P(h(0), foot), P(h(0), 0), P(-h(0), 0), RED);
    if (detail > 0) {
      quad4(out, 'marble', P(-h(top - 1.4), top - 1.4, 0.06), P(h(top - 1.4), top - 1.4, 0.06), P(h(top), top, 0.06), P(-h(top), top, 0.06), BAND);
      quad4(out, 'marble', P(-h(0) - 0.3, 0, 0.3), P(h(0) + 0.3, 0, 0.3), P(h(1.3) + 0.3, 1.3, 0.3), P(-h(1.3) - 0.3, 1.3, 0.3), MARBLE);
      quad4(out, 'marble', P(-h(1.3) - 0.3, 1.3, 0.3), P(h(1.3) + 0.3, 1.3, 0.3), P(h(1.3) + 0.3, 1.3, -0.05), P(-h(1.3) - 0.3, 1.3, -0.05), MARBLE);
    }
  }
  // Parapet and deck.
  const inX0 = x0 + b,
    inX1 = x1 - b,
    zt = z - b,
    t = 0.7;
  quad4(out, 'pave', [inX0, deck, zt], [inX1, deck, zt], [inX1, deck, -zt], [inX0, deck, -zt], PAVE);
  for (const [lo, hi] of [
    [[inX0, zt - t], [inX1, zt]],
    [[inX0, -zt], [inX1, -zt + t]],
    [[inX0, -zt], [inX0 + t, zt]],
    [[inX1 - t, -zt], [inX1, zt]],
  ]) {
    abox(out, 'wall', [lo[0], deck - 0.1, lo[1]], [hi[0], top, hi[1]], BAND, { bottom: false });
    if (detail > 0) abox(out, 'tile', [lo[0] - 0.12, top, lo[1] - 0.12], [hi[0] + 0.12, top + 0.28, hi[1] + 0.12], TILE, { bottom: true });
  }
}
/** What stands on the front and back walls: plinth, white moulding, grey band, the panels. */
function dress(out, F, a, c, b, holes, s, detail) {
  const { top } = PLAT;
  if (detail === 0) return;
  const G = (d0) => ({ P: (u, y, d = 0) => F.P(u, y, d0 + d) });
  flat(out, 'marble', G(0.06), a + b * 0.9, c - b * 0.9, top - 1.4, top, 0, BAND);
  if (detail > 1) fbox(out, 'marble', F, a + b * 0.86, c - b * 0.86, top - 1.62, top - 1.38, 0, 0.16, MARBLE, { bottom: true });
  let v = a - 0.3;
  for (const [cu, half] of [...holes, [c + 0.3, 0]]) {
    fbox(out, 'marble', F, v, cu - half, -0.2, 1.3, 0, 0.3, MARBLE);
    if (detail === 3) {
      fbox(out, 'marble', F, v, cu - half, 0, 0.3, 0.3, 0.42, MARBLE);
      fbox(out, 'marble', F, v, cu - half, 1.12, 1.34, 0.3, 0.4, MARBLE, { bottom: true });
    }
    v = cu + half;
  }
  if (s < 0) return;
  // The portrait, without a likeness, and the two slogans, without their characters.
  const frame = (u0, u1, y0, y1, w, d, edge, field) => {
    fbox(out, 'paint', F, u0, u1, y0, y1, 0.03, d, edge, { bottom: true });
    flat(out, 'paint', F, u0 + w, u1 - w, y0 + w, y1 - w, d + 0.06, field);
  };
  frame(-2.55, 2.55, 6.25, 12.55, 0.32, 0.36, GOLD, PALE);
  if (detail > 1) flat(out, 'paint', F, -1.95, 1.95, 6.85, 9.4, 0.48, rgb('c9c1ae'));
  for (const e of [-1, 1]) {
    const m = e * 27.2,
      w = 16.3;
    frame(m - w, m + w, 7.95, 11.05, 0.26, 0.3, PALE, FLAG);
    if (detail < 2) {
      flat(out, 'paint', F, m - w * 0.9, m + w * 0.9, 9.2, 9.8, 0.42, PALE);
      continue;
    }
    for (let i = 0; i < 9; i++) {
      const u = m + (i - 4) * (w * 0.206),
        q = (x0, x1, y0, y1) => flat(out, 'paint', F, u + x0, u + x1, 8.35 + y0, 8.35 + y1, 0.42, PALE);
      // Pale strokes, no more than the look of nine characters.
      q(-0.85, 0.85, 1.55, 1.8);
      q(-0.12, 0.14, 0.1, 2.3);
      if (detail === 3) {
        if (i % 3 !== 1) q(-0.95, 0.95, 0.72, 0.94);
        if (i % 2) q(-0.8, -0.56, 0.1, 1.5);
        if (i % 3 !== 2) q(0.56, 0.8, 0.1, 1.5);
        if (i % 4 === 1) q(-0.7, 0.7, 2.06, 2.26);
      }
    }
  }
}

// ---------------------------------------------------------------------------------- the hall

const FLOOR = 12.6;
const BAYS = [-28.25, -22.25, -16.25, -10.25, -4.25, 4.25, 10.25, 16.25, 22.25, 28.25];
const HALL = { x: 28.25, z: 13.6, wall: 9.2 };
const LOWER = { cx: 0, cz: 0, hx: 32.3, hz: 17.7, tx: 26.2, tz: 10.2, yE: 19.95, yT: 23, sag: 0.22, lift: 1.15 };
const UPPER = { cx: 0, cz: 0, hx: 28.9, hz: 13, yE: 25.25, yT: 32.35, sag: 0.34, lift: 1.05 };

/** The painted beams and the brackets over them, round a storey. */
function beams(out, hx, hz, y0, y1, y2, detail, stations) {
  for (const [k, F] of walls(0, 0, hx, hz).entries()) {
    const h = F.half;
    fbox(out, 'paint', F, -h - 0.3, h + 0.3, y0, y1, -0.35, 0.32, BLUE, { bottom: true });
    if (detail === 0) continue;
    flat(out, 'paint', F, -h - 0.3, h + 0.3, y1, y2, 0.12, SHADOW);
    if (detail < 2) continue;
    // Gilded panels between the posts.
    const at = k % 2 ? [-hz, -hz * 0.6, -hz * 0.2, hz * 0.2, hz * 0.6, hz] : stations;
    for (let i = 0; i + 1 < at.length; i++) {
      const a = at[i] + 0.55,
        b = at[i + 1] - 0.55,
        m = (a + b) / 2,
        w = (b - a) * 0.24;
      flat(out, 'paint', F, a, b, y0 + (y1 - y0) * 0.2, y1 - (y1 - y0) * 0.2, 0.38, TEAL);
      flat(out, 'paint', F, m - w, m + w, y0 + (y1 - y0) * 0.28, y1 - (y1 - y0) * 0.28, 0.44, GOLD);
    }
    const n = Math.round((2 * h) / (detail === 3 ? 1.5 : 3));
    for (let i = 0; i <= n; i++) {
      const u = -h + (2 * h * i) / n;
      if (detail === 2) flat(out, 'paint', F, u - 0.35, u + 0.35, y1 + 0.1, y2, 0.24, BLUE);
      else {
        fbox(out, 'paint', F, u - 0.18, u + 0.18, y1, y1 + (y2 - y1) * 0.5, 0.12, 0.75, GOLD, { bottom: true });
        fbox(out, 'paint', F, u - 0.48, u + 0.48, y1 + (y2 - y1) * 0.5, y2, 0.12, 1.15, BLUE, { bottom: true });
      }
    }
  }
}
function lattice(out, F, detail) {
  const y0 = FLOOR,
    y1 = 17.6;
  for (let i = 0; i + 1 < BAYS.length; i++) {
    const a = BAYS[i] + 0.4,
      b = BAYS[i + 1] - 0.4;
    flat(out, 'paint', F, a, b, y0, y1, 0.06, COLUMN);
    const middle = i >= 3 && i <= 5;
    const n = 4,
      w = (b - a) / n;
    for (let j = 0; j < n; j++) {
      const u0 = a + w * j + 0.12,
        u1 = a + w * (j + 1) - 0.12;
      if (middle && (j === 1 || j === 2)) {
        flat(out, 'paint', F, u0 - 0.12, u1 + 0.12, y0, y1 - 1.1, 0.12, DARK);
        continue;
      }
      flat(out, 'paint', F, u0, u1, y0 + 1.75, y1 - 1.1, 0.12, LATTICE);
      if (detail === 3) {
        for (let q = 1; q < 4; q++) flat(out, 'paint', F, u0 + ((u1 - u0) * q) / 4 - 0.035, u0 + ((u1 - u0) * q) / 4 + 0.035, y0 + 1.75, y1 - 1.1, 0.18, COLUMN);
        for (let q = 1; q < 6; q++) flat(out, 'paint', F, u0, u1, y0 + 1.75 + (2.15 * q) / 6 - 0.035, y0 + 1.75 + (2.15 * q) / 6 + 0.035, 0.19, COLUMN);
        flat(out, 'paint', F, u0 + 0.1, u1 - 0.1, y0 + 0.35, y0 + 1.3, 0.12, GOLD);
        flat(out, 'paint', F, u0 + 0.18, u1 - 0.18, y0 + 0.43, y0 + 1.22, 0.16, DOOR);
      }
      flat(out, 'paint', F, u0, u1, y1 - 0.85, y1 - 0.15, 0.12, LATTICE);
    }
  }
}
function hall(out, detail) {
  const { x, z, wall } = HALL;
  // The marble terrace, with its balustrade.
  abox(out, 'marble', [-31.2, PLAT.deck - 0.1, -15.9], [31.2, FLOOR, 15.9], MARBLE, { bottom: false });
  if (detail > 0)
    for (const F of walls(0, 0, 31, 15.7)) balustrade(out, F.P(-F.half, 0, 0), F.P(F.half, 0, 0), () => FLOOR, detail, 2.1, 1);
  if (detail > 1) abox(out, 'pave', [-55, PLAT.deck - 0.1, 16.2], [55, FLOOR + 0.85, 17.2], GREEN, { bottom: false });
  // Red walls behind the colonnades.
  abox(out, 'paint', [-x, FLOOR - 0.2, -wall], [x, 19.4, wall], COLUMN, { bottom: false });
  for (const e of [-1, 1]) {
    const F = facade([e * (x + 0.05), 0], [0, -e]);
    flat(out, 'wall', F, -wall, wall, FLOOR, 18, 0.03, RED);
  }
  if (detail > 0) for (const s of [1, -1]) lattice(out, facade([0, s * wall], [s, 0]), detail);
  // Colonnades front and back; the end bays stand open.
  if (detail > 0)
    for (const s of [1, -1])
      for (const u of BAYS) {
        lathe(out, 'paint', [u, s * z], [[FLOOR, 0.42, 0.42], [18, 0.42, 0.42]], pick(detail, 4, 4, 6, 12), COLUMN, { capTop: false, rotation: Math.PI / 4 });
        if (detail === 3) {
          lathe(out, 'marble', [u, s * z], [[FLOOR, 0.68, 0.68], [FLOOR + 0.16, 0.62, 0.62]], 10, MARBLE);
          // Carved brackets where a post meets the beam.
          const F = facade([u, s * z], [s, 0]);
          for (const e of [-1, 1]) {
            if (Math.abs(u + e * s) > x) continue;
            const p = [F.P(e * 0.4, 17.55, 0.1), F.P(e * 1.5, 17.55, 0.1), F.P(e * 0.4, 16.75, 0.1)];
            tri(out, 'paint', ...(e > 0 ? [p[2], p[1], p[0]] : [p[0], p[1], p[2]]), GOLD);
          }
        }
      }
  beams(out, x, z, 17.5, 18.7, 19.65, detail, BAYS);
  skirt(out, LOWER, detail, [x + 0.12, z + 0.12, 19.6]);
  // The storey between the eaves.
  abox(out, 'paint', [-26.2, 19.4, -10.2], [26.2, 25, 10.2], TEAL, { bottom: false });
  beams(out, 26.2, 10.2, 23.05, 24, 24.9, detail, BAYS.map((u) => u * 0.927));
  hipGable(out, UPPER, detail, [26.32, 10.32, 24.85], { gx: 23.7, gable: 0.6, verge: 0.9 });
  if (detail > 0) {
    // The round emblem, plain.
    const F = facade([0, 10.2], [1, 0]),
      disc = (r, d, n) => Array.from({ length: n }, (_, i) => F.P(r * Math.cos((i / n) * 2 * Math.PI), 24 + r * Math.sin((i / n) * 2 * Math.PI), d));
    const n = pick(detail, 6, 8, 12, 20);
    fan(out, 'paint', disc(1.25, 1.45, n), GOLD);
    fan(out, 'paint', disc(0.98, 1.52, n), FLAG);
    lathe2(out, disc(1.25, 1.45, n), disc(1.25, 0.2, n), GOLD);
  }
}
/** The rim between two matching rings. */
function lathe2(out, front, back, color) {
  for (let i = 0; i < front.length; i++) {
    const k = (i + 1) % front.length;
    quad4(out, 'paint', front[k], front[i], back[i], back[k], color);
  }
}

/** A marble balustrade along a line in plan, at the height y(t) of its foot. */
function balustrade(out, a, b, y, detail, gap, h, { segments = 1 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const at = (t) => [a[0] + (b[0] - a[0]) * t, y(t), a[2] + (b[2] - a[2]) * t];
  const n = Math.max(1, Math.round(L / gap)),
    run = detail === 3 ? Math.max(segments, 1) * (segments > 1 ? 2 : 1) : segments;
  for (let i = 0; i < run; i++) {
    const p = at(i / run),
      q = at((i + 1) / run);
    if (detail === 1) {
      bar(out, 'marble', p, q, 0.3, h * 0.85, MARBLE, 0.1);
      continue;
    }
    bar(out, 'marble', p, q, 0.24, h * 0.52, MARBLE, 0.1);
    bar(out, 'marble', [p[0], p[1] + h * 0.68, p[2]], [q[0], q[1] + h * 0.68, q[2]], 0.2, h * 0.16, MARBLE, 0);
  }
  if (detail < 2) return;
  const posts = detail === 3 ? n : Math.ceil(n / 2);
  for (let i = 0; i <= posts; i++) {
    const p = at(i / posts),
      r = 0.17;
    if (detail === 2) lathe(out, 'marble', [p[0], p[2]], [[p[1] - 0.1, r * 1.2, r * 1.2], [p[1] + h * 1.45, r, r]], 4, MARBLE, { rotation: Math.PI / 4 });
    else
      lathe(out, 'marble', [p[0], p[2]], [[p[1] - 0.1, r, r], [p[1] + h, r, r], [p[1] + h * 1.06, r * 0.7, r * 0.7], [p[1] + h * 1.12, r * 1.1, r * 1.1], [p[1] + h * 1.42, r * 0.9, r * 0.9], [p[1] + h * 1.5, 0, 0]], 6, MARBLE);
  }
}

/** The small halls at the back corners of the platform. */
function sideHalls(out, detail) {
  for (const cx of [-42.5, 45.9]) {
    const o = { cx, cz: -11.6, hx: 7.9, hz: 5, yE: 15.5, yT: 18.6, sag: 0.25, lift: 0.4 };
    abox(out, 'paint', [cx - 6.7, PLAT.deck - 0.1, -15.2], [cx + 6.7, 15.6, -8], COLUMN, { bottom: false });
    if (detail > 0) {
      const F = facade([cx, -8], [1, 0]);
      for (let i = 0; i < 3; i++) {
        flat(out, 'paint', F, (i - 1) * 4.3 - 1.8, (i - 1) * 4.3 + 1.8, PLAT.deck, 14.7, 0.08, LATTICE);
        if (detail === 3) for (let q = 1; q < 6; q++) flat(out, 'paint', F, (i - 1) * 4.3 - 1.8 + q * 0.6 - 0.05, (i - 1) * 4.3 - 1.8 + q * 0.6 + 0.05, PLAT.deck, 14.7, 0.14, COLUMN);
      }
      for (const G of walls(cx, -11.6, 6.7, 3.6)) flat(out, 'paint', G, -G.half, G.half, 14.75, 15.4, 0.12, TEAL);
    }
    hipGable(out, o, detail, [6.7, 3.6, 15.35], { gx: 5.9, gable: 0.55, verge: 0.5, thick: 0.24, gap: 0.5, ridge: 0.5, carved: detail > 1 });
  }
}
/** The guard houses that stand against the foot of the wall. */
function guardHouses(out, detail) {
  for (const [cx, cz] of [
    [-36.2, 23.6],
    [33.95, 23.06],
  ]) {
    const o = { cx, cz, hx: 5.9, hz: 3.7, yE: 3.35, yT: 5.6, sag: 0.2, lift: 0.18 };
    abox(out, 'wall', [cx - 5, -1.2, cz - 2.8], [cx + 5, 3.4, cz + 2.8], RED);
    const F = facade([cx, cz + 2.8], [1, 0]);
    if (detail > 0) {
      for (let i = 0; i < 3; i++) flat(out, 'paint', F, (i - 1) * 3.2 - 1.3, (i - 1) * 3.2 + 1.3, 0.1, 2.75, 0.08, i === 1 ? DARK : LATTICE);
      flat(out, 'paint', F, -5, 5, 2.85, 3.3, 0.1, TEAL);
    }
    hipGable(out, o, detail, [5, 2.8, 3.2], { gx: 4.3, gable: 0.55, verge: 0.4, thick: 0.2, gap: 0.45, ridge: 0.36, carved: false });
  }
}

// ---------------------------------------------------------------------------------- stands, bridges, columns, flags

/** The mapped outlines of the two viewing stands: their front and back lines from the gate outward. */
const STANDS = [
  { front: [[-49.4, 45.1], [-116.7, 44.4], [-143.9, 41.2]], back: [[-49.1, 32.1], [-116.6, 31.5], [-143.2, 28.4]] },
  { front: [[45.3, 42], [113.8, 42.6], [140.9, 38.7]], back: [[45.8, 30.6], [114.1, 29.8], [140.6, 25.9]] },
];
function stands(out, detail) {
  const rows = pick(detail, 1, 4, 7, 11);
  for (const { front, back } of STANDS) {
    const flip = front[1][0] < front[0][0];
    const at = (i, f, y, slide = 0) => {
      const k = i < 1 ? 0 : 1,
        t = i - k;
      const mix = (l) => [l[k][0] + (l[k + 1][0] - l[k][0]) * t, l[k][1] + (l[k + 1][1] - l[k][1]) * t];
      const a = mix(front),
        b = mix(back);
      return [a[0] + (b[0] - a[0]) * f + slide, y, a[1] + (b[1] - a[1]) * f];
    };
    const face = (p, q, r, s, slot, color) => (flip ? quad4(out, slot, q, p, s, r, color) : quad4(out, slot, p, q, r, s, color));
    for (const i of [0, 1]) {
      const j = i + 0.99999;
      const seg = (f0, y0, f1, y1, slot = 'wall', color = STAND) => face(at(i, f0, y0), at(j, f0, y0), at(j, f1, y1), at(i, f1, y1), slot, color);
      // Front wall, its foot set back, and the parapet's back.
      seg(0.05, -1.2, 0.05, 1.5);
      if (detail > 1) seg(0.05, 1.5, 0, 1.5);
      seg(detail > 1 ? 0 : 0.05, 1.5, 0, 2.9);
      seg(0, 2.9, 0.035, 2.9);
      seg(0.035, 2.9, 0.036, 2.1);
      // Tiers.
      const f0 = 0.1,
        f1 = 0.93,
        y0 = 2.1,
        y1 = 5.3;
      seg(0.036, 2.1, f0, 2.1, 'pave', PAVE);
      if (rows === 1) seg(f0, y0, f1, y1);
      else
        for (let r = 0; r < rows; r++) {
          const a = f0 + ((f1 - f0) * r) / rows,
            b = f0 + ((f1 - f0) * (r + 1)) / rows,
            y = y0 + ((y1 - y0) * r) / rows,
            Y = y0 + ((y1 - y0) * (r + 1)) / rows;
          seg(a, y, a, Y);
          seg(a, Y, b, Y, 'wall', rgb('b2574a'));
        }
      seg(f1, y1, f1 + 0.001, y1 + 0.95);
      seg(f1 + 0.001, y1 + 0.95, 1, y1 + 0.95);
      const m = [at(i, 1, -1.2), at(j, 1, -1.2), at(j, 1, y1 + 0.95), at(i, 1, y1 + 0.95)];
      face(m[1], m[0], m[3], m[2], 'wall', STAND);
    }
    // Closed ends, and the sloping walls between the blocks of steps.
    const prof = [[0.05, -1.2], [0, 1.5], [0, 2.9], [0.1, 2.9], [0.93, 6.25], [1, 6.25], [1, -1.2]];
    const cheek = (i, thick) => {
      const w = flip ? -thick : thick;
      const A = prof.map(([f, y]) => at(i, f, y)),
        B = A.map(([x, y, z]) => [x + w, y, z]);
      const ring = flip ? [...B].reverse() : B;
      fan(out, 'wall', flip ? [...A] : [...A].reverse(), STAND);
      fan(out, 'wall', flip ? [...ring] : ring, STAND);
      for (let q = 0; q + 1 < A.length; q++) {
        if (flip) quad4(out, 'wall', B[q], A[q], A[q + 1], B[q + 1], STAND);
        else quad4(out, 'wall', A[q], B[q], B[q + 1], A[q + 1], STAND);
      }
    };
    const cuts = detail === 0 ? [0, 1.993] : detail === 1 ? [0, 0.5, 1, 1.985] : [0, 0.2, 0.4, 0.6, 0.8, 1, 1.5, 1.985];
    for (const i of cuts) cheek(i, 0.45);
  }
}

/** Where the five bridges cross the moat: x, half width, the mapped ends. */
const BRIDGES = [
  [-1.6, 4.7, 42.6, 83.6],
  [-15, 3.7, 45.4, 80.6],
  [12.3, 3.7, 45.4, 80.6],
  [-26.3, 3.1, 46, 80.6],
  [23.4, 3.1, 45.4, 78.6],
];
function bridges(out, detail) {
  // Carry the side walls below the eastern channel bed on both elevation grids.
  const n = pick(detail, 2, 4, 8, 14);
  for (const [x, w, z0, z1] of BRIDGES) {
    const rise = w > 4 ? 1.5 : 1.25;
    const y = (t) => 0.34 + rise * (1 - (2 * t - 1) * (2 * t - 1));
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n],
        za = z0 + (z1 - z0) * a,
        zb = z0 + (z1 - z0) * b;
      quad4(out, 'pave', [x - w, y(b), zb], [x + w, y(b), zb], [x + w, y(a), za], [x - w, y(a), za], PAVE);
      quad4(out, 'marble', [x - w, -5, za], [x - w, -5, zb], [x - w, y(b), zb], [x - w, y(a), za], MARBLE);
      quad4(out, 'marble', [x + w, -5, zb], [x + w, -5, za], [x + w, y(a), za], [x + w, y(b), zb], MARBLE);
    }
    quad4(out, 'marble', [x - w, -5, z1], [x + w, -5, z1], [x + w, y(1), z1], [x - w, y(1), z1], MARBLE);
    quad4(out, 'marble', [x + w, -5, z0], [x - w, -5, z0], [x - w, y(0), z0], [x + w, y(0), z0], MARBLE);
    if (detail === 0) continue;
    for (const s of [-1, 1])
      balustrade(out, [x + s * (w - 0.22), 0, z0 + 0.2], [x + s * (w - 0.22), 0, z1 - 0.2], y, detail, 1.75, 1.05, { segments: pick(detail, 1, 4, 6, 7) });
    if (detail < 2) continue;
    // Dark vaults over the water.
    const zm = (z0 + z1) / 2;
    for (const s of [-1, 1]) {
      const F = facade([x + s * w, zm], [0, -s]);
      for (const [u, r] of [
        [0, 2.5],
        [-5.4, 2.1],
        [5.4, 2.1],
      ]) {
        const o = arch(u, r, r, detail === 3 ? 10 : 6).slice(1, -1).reverse();
        fan(out, 'pave', [[u - r, -4], [u + r, -4], ...o.map(([p, q]) => [p, q - 1.9])].map(([p, q]) => F.P(p, q, 0.06)), DARK);
      }
    }
  }
}
/** A huabiao: a marble shaft with a cloud board through it, a dish and a beast on top. */
function huabiao(out, detail) {
  for (const x of [-47.4, 47.4]) {
    const z = 78.4,
      n = pick(detail, 4, 6, 8, 12);
    abox(out, 'marble', [x - 1.9, -1.2, z - 1.9], [x + 1.9, 0.55, z + 1.9], MARBLE, { bottom: false });
    lathe(out, 'marble', [x, z], [[0.5, 0.95, 0.95], [1.5, 0.85, 0.85], [1.52, 0.56, 0.56], [8.3, 0.47, 0.47], [8.32, 0.95, 0.95], [8.75, 1.05, 1.05], [8.77, 0.45, 0.45], [9.5, 0.4, 0.4], [9.6, 0, 0]], n, MARBLE, { rotation: Math.PI / n });
    const wing = [[0.4, 6.35], [1.5, 6.55], [2.35, 7.2], [2.5, 7.75], [1.9, 7.6], [1.2, 7.35], [0.4, 7.3]],
      short = [[-0.4, 6.4], [-0.4, 7.25], [-1.1, 7.3], [-1.35, 6.95], [-1.1, 6.45]];
    const inward = x < 0 ? 1 : -1;
    for (const [shape, k] of [[wing, inward], [short, inward]]) {
      const pts = shape.map(([u, y]) => [x + k * u, y]);
      const area = pts.reduce((a, p, i) => a + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1], 0);
      const ring = area > 0 ? pts : [...pts].reverse();
      const A = ring.map(([u, y]) => [u, y, z + 0.16]),
        B = ring.map(([u, y]) => [u, y, z - 0.16]);
      ears(out, A, MARBLE);
      ears(out, [...B].reverse(), MARBLE);
      for (let i = 0; i < A.length; i++) {
        const j = (i + 1) % A.length;
        quad4(out, 'marble', A[j], A[i], B[i], B[j], MARBLE);
      }
    }
    if (detail > 1) for (const F of walls(x, z, 1.75, 1.75)) balustrade(out, F.P(-F.half, 0, 0), F.P(F.half, 0, 0), () => 0.55, detail === 3 ? 3 : 1, 1.75, 0.95);
  }
}
/** A flat outline that is convex but for one hollow: cut from its first point. */
function ears(out, ring, color) {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const left = ring.slice(),
    sign = Math.sign(ring.reduce((s, p, i) => s + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1], 0));
  for (let guard = 0; left.length > 3 && guard < 60; guard++) {
    for (let i = 0; i < left.length; i++) {
      const a = left[(i + left.length - 1) % left.length],
        b = left[i],
        c = left[(i + 1) % left.length];
      if (cross(a, b, c) * sign <= 1e-6) continue;
      if (left.some((p) => p !== a && p !== b && p !== c && cross(a, b, p) * sign >= 0 && cross(b, c, p) * sign >= 0 && cross(c, a, p) * sign >= 0)) continue;
      tri(out, 'marble', a, b, c, color);
      left.splice(i, 1);
      break;
    }
  }
  tri(out, 'marble', ...left, color);
}
/** Four red flags on each side of the hall. */
function flags(out, detail) {
  for (const e of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const x = 2 + e * (38.5 + i * 4.4),
        z = 15.6,
        top = 21;
      lathe(out, 'paint', [x, z], [[PLAT.deck, 0.11, 0.11], [top, 0.09, 0.09]], detail === 3 ? 6 : 3, PALE);
      const n = detail === 3 ? 4 : 2;
      const p = (t, y, d) => [x + 0.1 + t * 2.7, y - t * 0.9, z + 0.28 * Math.sin(t * 6 + i) + d];
      for (let j = 0; j < n; j++)
        for (const s of [1, -1]) {
          const [a, b] = s > 0 ? [j / n, (j + 1) / n] : [(j + 1) / n, j / n];
          quad4(out, 'paint', p(a, top - 2.3, s * 0.03), p(b, top - 2.3, s * 0.03), p(b, top - 0.3, s * 0.03), p(a, top - 0.3, s * 0.03), FLAG);
        }
    }
}

// ---------------------------------------------------------------------------------- levels

function build(out, detail) {
  platform(out, detail);
  hall(out, detail);
  sideHalls(out, detail);
  guardHouses(out, detail);
  stands(out, detail);
  bridges(out, detail);
  huabiao(out, detail);
  if (detail > 1) flags(out, detail);
}
/** From afar: the red block, the two roofs, the stands. */
function skyline(out) {
  const { x0, x1, z, top, batter } = PLAT,
    b = batter * top;
  const P = (x, y, w) => [x, y, w];
  const ring = (y, i) => [P(x0 + i, y, z - i), P(x1 - i, y, z - i), P(x1 - i, y, -z + i), P(x0 + i, y, -z + i)];
  const lo = ring(-1.2, 0),
    hi = ring(top - 1.3, b * 0.9),
    cap = ring(top + 0.2, b);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    quad4(out, 'wall', lo[i], lo[k], hi[k], hi[i], RED);
    quad4(out, 'marble', hi[i], hi[k], cap[k], cap[i], BAND);
  }
  quad4(out, 'pave', ...cap, PAVE);
  for (const s of [1, -1]) {
    const F = leaning(s);
    for (const [u, half, apex] of ARCHES) flat(out, 'paint', F, u - half, u + half, 0, apex - half * 0.3, 0.12, DARK);
  }
  const F = leaning(1);
  flat(out, 'paint', F, -2.5, 2.5, 6.3, 12.5, 0.4, PALE);
  for (const e of [-1, 1]) flat(out, 'paint', F, e * 27.2 - 16.3, e * 27.2 + 16.3, 7.95, 11.05, 0.4, FLAG);
  abox(out, 'paint', [-HALL.x, top, -HALL.wall], [HALL.x, 19.4, HALL.wall], DOOR, { bottom: false });
  for (const s of [1, -1]) for (const u of BAYS) abox(out, 'paint', [u - 0.45, top, s * HALL.z - 0.4], [u + 0.45, 18.6, s * HALL.z + 0.4], COLUMN, { bottom: false });
  skirt(out, LOWER, 0, [HALL.x, HALL.z, 19.3]);
  abox(out, 'paint', [-26.2, 19.4, -10.2], [26.2, 25, 10.2], TEAL, { bottom: false });
  hipGable(out, UPPER, 1, [26.2, 10.2, 24.6], { gx: 23.7, gable: 0.6, verge: 0.9 });
  sideHalls(out, 0);
  stands(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['wall', 'pave', 'marble', 'tile', 'paint'] });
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
