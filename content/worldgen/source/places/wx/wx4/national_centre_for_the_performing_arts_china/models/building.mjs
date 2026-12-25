/**
 * The National Centre for the Performing Arts in Beijing (Paul Andreu, 2007), "the Egg": a half superellipsoid of
 * titanium 212.2 m long, 143.64 m wide and 46.285 m high standing in an artificial lake. The titanium parts like a
 * curtain over glass, 100 m wide at the foot of the north side and 45 m of the south side, narrowing to the crown; a
 * slot of glass runs up each end. Rows of panels lie level round the shell, and the glass follows the same rows.
 *
 * Frame (footprint.json): the origin is the middle of the dome, +X east along its length, +Z south. Y = 0 is the
 * lake. The shell is |x/a|^2.2 + |y/c|^2.2 + |z/b|^2.2 = 1, the exponent the mapped outline also fits; the edges of
 * the glass are read off photographs. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
export const surfaces = {
  titanium: { slot: 'wall', graph: 'metal_painted', roughness: 0.42, metallic: 0.35 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
  joint: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.2 },
  kerb: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
};

const PANEL = [rgb('c3c4c3'), rgb('bebfbf'), rgb('c8c8c6'), rgb('bbbdbf')];
const GLASS = rgb('4e6a80'),
  DOORS = rgb('26323c'),
  BAR = rgb('a4b1b9'),
  JOINT = rgb('4b4f52'),
  SEAM = rgb('6b6f72'),
  FAR = rgb('8b8e90'),
  RIM = rgb('d3d4d1'),
  KERB = rgb('66726f'),
  LIP = rgb('9b9d98');

const A = 106.1,
  B = 71.82,
  C = 46.285,
  N = 2.2,
  FOOT = -4;

/** How much of the plan is left at height y. */
const shrink = (y) => Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, y) / C, N)), 1 / N);
/** The point of the shell at height y and plan angle t (0 = +X, 90 degrees = +Z), `d` proud of it. */
function skin(y, t, d = 0) {
  const k = shrink(y),
    c = Math.cos(t),
    s = Math.sin(t),
    bent = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / N);
  const p = [A * k * bent(c), y, B * k * bent(s)];
  if (d === 0) return p;
  const g = [Math.sign(p[0]) * Math.pow(Math.abs(p[0]) / A, N - 1) / A, Math.pow(Math.max(0, y) / C, N - 1) / C, Math.sign(p[2]) * Math.pow(Math.abs(p[2]) / B, N - 1) / B];
  const l = Math.hypot(...g);
  return p.map((v, i) => v + (g[i] / l) * d);
}
/** The plan angle, from the end of the long axis, at which the shell at height y stands `w` from the short axis. */
const angleAtX = (y, w) => Math.acos(Math.min(1, Math.pow(Math.min(1, w / Math.max(0.01, A * shrink(y))), N / 2)));
const angleAtZ = (y, w) => Math.asin(Math.min(1, Math.pow(Math.min(1, w / Math.max(0.01, B * shrink(y))), N / 2)));

/** Half widths of the glass by height, read off the photographs. */
const NORTH = [[0, 48], [5, 46.2], [8.4, 44.2], [15.4, 37.8], [23.2, 27.4], [31.4, 16.9], [36.6, 10.7], [42, 5.2], [C, 0.8]];
const SOUTH = [[0, 22.6], [7, 21.7], [14, 19.7], [21, 17.2], [29, 13.4], [36, 9.2], [41, 6], [44.5, 3], [C, 0.6]];
function along(table, y) {
  if (y <= 0) return table[0][1];
  const i = Math.max(1, table.findIndex(([Y]) => Y >= y));
  const [[a, u], [b, v]] = [table[i - 1], table[i]];
  return u + ((v - u) * (y - a)) / (b - a);
}
const SLOT = 2.75;
/** Tops of the glass slots at the west and east ends. */
const WEST = 37,
  EAST = 24;

/** Heights of the rows: equal steps along the short section, from the lake to the crown. */
function rows(n) {
  const M = 600,
    len = [0],
    ys = range(M + 1).map((i) => C * Math.sin((i / M) * (Math.PI / 2)));
  for (const i of range(M)) len.push(len[i] + Math.hypot(ys[i + 1] - ys[i], B * (shrink(ys[i + 1]) - shrink(ys[i]))));
  return range(n + 1).map((k) => {
    const s = (len[M] * k) / n;
    const i = Math.min(M - 1, Math.max(0, len.findIndex((v) => v >= s) - 1));
    return k === n ? C : ys[i] + ((ys[i + 1] - ys[i]) * (s - len[i])) / (len[i + 1] - len[i]);
  });
}

function shell(out, detail) {
  const ys = rows(pick(detail, 8, 12, 23, 46)),
    ti = pick(detail, 6, 8, 13, 26),
    cols = { north: pick(detail, 6, 8, 16, 32), south: pick(detail, 4, 4, 8, 16) };
  // Eight sectors round the plan, clockwise from the east slot: each keeps its columns on every row.
  const H = Math.PI / 2;
  const sectors = [
    { n: 1, kind: 'east', from: (y) => -angleAtZ(y, SLOT), to: (y) => angleAtZ(y, SLOT) },
    { n: ti, kind: 'ti', from: (y) => angleAtZ(y, SLOT), to: (y) => angleAtX(y, along(SOUTH, y)) },
    { n: cols.south, kind: 'glass', from: (y) => angleAtX(y, along(SOUTH, y)), to: (y) => 2 * H - angleAtX(y, along(SOUTH, y)) },
    { n: ti, kind: 'ti', from: (y) => 2 * H - angleAtX(y, along(SOUTH, y)), to: (y) => 2 * H - angleAtZ(y, SLOT) },
    { n: 1, kind: 'west', from: (y) => 2 * H - angleAtZ(y, SLOT), to: (y) => 2 * H + angleAtZ(y, SLOT) },
    { n: ti, kind: 'ti', from: (y) => 2 * H + angleAtZ(y, SLOT), to: (y) => 2 * H + angleAtX(y, along(NORTH, y)) },
    { n: cols.north, kind: 'glass', from: (y) => 2 * H + angleAtX(y, along(NORTH, y)), to: (y) => 4 * H - angleAtX(y, along(NORTH, y)) },
    { n: ti, kind: 'ti', from: (y) => 4 * H - angleAtX(y, along(NORTH, y)), to: (y) => 4 * H - angleAtZ(y, SLOT) },
  ];
  const last = ys.length - 2; // the crown is closed by one cap
  let seed = 7;
  const quad = (slot, y, Y, a, b, c, e, d, color) => {
    const p = [skin(y, a, d), skin(y, b, d), skin(Y, e, d), skin(Y, c, d)];
    const m = skin((y + Y) / 2, (a + b + c + e) / 4, 1),
      o = skin((y + Y) / 2, (a + b + c + e) / 4);
    const dir = m.map((v, i) => v - o[i]);
    face(out, slot, [p[0], p[1], p[2]], dir, color);
    face(out, slot, [p[0], p[2], p[3]], dir, color);
  };
  for (const s of sectors) {
    const isGlass = (k) => s.kind === 'glass' || (s.kind === 'west' && ys[k + 1] <= WEST) || (s.kind === 'east' && ys[k + 1] <= EAST);
    const at = (y, i) => s.from(y) + ((s.to(y) - s.from(y)) * i) / s.n;
    for (const k of range(last)) {
      const [y, Y] = [ys[k], ys[k + 1]],
        glass = isGlass(k);
      for (const i of range(s.n)) {
        seed = (seed * 31 + 11) % 9973;
        const color = glass ? (k === 0 && detail > 1 ? DOORS : GLASS) : PANEL[detail > 1 ? seed % 4 : 0];
        quad(glass ? 'glass' : 'titanium', y, Y, at(y, i), at(y, i + 1), at(Y, i), at(Y, i + 1), 0, color);
        // The dark joint over each row.
        if (detail > 0 && k < last - 1) {
          const w = pick(detail, 0, 0.5, 0.34, 0.15) * Math.min(1, (Y - y) / (ys[1] - ys[0]));
          quad('joint', Y - w, Y, at(Y - w, i), at(Y - w, i + 1), at(Y, i), at(Y, i + 1), pick(detail, 0, 0.16, 0.12, 0.07), glass ? JOINT : pick(detail, JOINT, FAR, SEAM, JOINT));
        }
      }
      // Bars up the glass.
      if (detail > 1 && s.kind === 'glass' && k < last - 2) {
        const w = detail === 2 ? 0.17 : 0.1;
        for (const i of range(s.n - 1)) {
          const arc = (v) => w / (A * shrink(v) + 0.01);
          quad('joint', y, Y, at(y, i + 1) - arc(y), at(y, i + 1) + arc(y), at(Y, i + 1) - arc(Y), at(Y, i + 1) + arc(Y), 0.05, BAR);
        }
      }
      // The bright edge of the titanium along the glass.
      if (detail > 0 && s.kind === 'glass')
        for (const [e, q] of [[s.from, -1], [s.to, 1]]) {
          const arc = (v) => (q * pick(detail, 0, 0.9, 0.6, 0.45)) / (A * Math.max(0.12, shrink(v)));
          quad('joint', y, Y, e(y), e(y) + arc(y), e(Y), e(Y) + arc(Y), pick(detail, 0, 0.25, 0.2, 0.16), RIM);
        }
      if (detail > 1 && glass && s.kind !== 'glass')
        for (const [e, q] of [[s.from, -1], [s.to, 1]]) quad('joint', y, Y, e(y), e(y) + (q * 0.3) / B, e(Y), e(Y) + (q * 0.3) / B, 0.12, RIM);
    }
    // The crown: a shallow fan over the last two rows.
    const y = ys[last];
    const top = [0, C, 0];
    for (const i of range(s.n)) {
      if (detail < 2 || s.n < 9 || i % 2 === 0) {
        const j = detail < 2 || s.n < 9 ? i + 1 : i + 2;
        face(out, s.kind === 'glass' ? 'glass' : 'titanium', [skin(y, at(y, i)), skin(y, at(y, Math.min(j, s.n))), top], UP, s.kind === 'glass' ? GLASS : PANEL[0]);
      }
    }
    // Down through the lake to its floor.
    for (const i of range(s.n)) {
      const [p, q] = [skin(0, at(0, i)), skin(0, at(0, i + 1))];
      face(out, 'kerb', [[p[0], FOOT, p[2]], [q[0], FOOT, q[2]], q, p], [p[0] + q[0], 0, (p[2] + q[2]) * 2], KERB);
    }
  }
}

/** The rim at the foot: a low wet ledge as wide as the mapped basin leaves round the shell. */
function ledge(out, detail) {
  const n = pick(detail, 36, 48, 72, 120);
  const ring = (d) => range(n).map((i) => {
    const t = (-2 * Math.PI * i) / n;
    const p = skin(0, t, d);
    return [p[0], p[2]];
  });
  const outer = outwardRing(ring(6.2)),
    inner = outwardRing(ring(0.02));
  sweep(out, 'kerb', outer, [[0, FOOT], [0, 0.18]], KERB);
  cap(out, 'kerb', outer, 0.18, KERB, { holes: [inner.slice().reverse()] });
  if (detail < 2) return;
  const lip = outwardRing(ring(0.9));
  sweep(out, 'kerb', lip, [[0, 0.17], [0, 0.42]], LIP);
  cap(out, 'kerb', lip, 0.42, LIP, { holes: [inner.slice().reverse()] });
}

function build(out, detail) {
  shell(out, detail);
  ledge(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['titanium', 'glass', 'joint', 'kerb'] });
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
