/**
 * The National Archives Building in Washington (John Russell Pope, 1931-1937): a windowless limestone stack standing on a broad
 * temple of 72 Corinthian columns, with a pedimented portico of eight columns and a flight of steps on Constitution Avenue and a
 * shallower one toward Pennsylvania Avenue, colonnades of five columns beside each and of ten on the side streets.
 *
 * Frame (footprint.json): +X east, +Z south; the main front looks south. The building is drawn about its centre at (CX, CZ), nearly
 * the same on both axes; the south portico is 4 m deeper than the north one. Plan and heights are read off the 2014 airborne laser
 * survey, orders and storeys off photographs. The sculpture in the pediments and on the plinths (1935) is left out: their fields and
 * plinths are plain. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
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
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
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
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** A flat ring standing d proud of the wall, with its outer edge. */
function hoop(out, slot, F, u, y, r, h, w, d, n, color, base = 0) {
  const a = ring(u, y, r, h, n),
    b = ring(u, y, r + w, h + w, n);
  a.push(a[0]);
  b.push(b[0]);
  reveal(out, slot, F, b, a, d, d, color);
  reveal(out, slot, F, b, b, base, d, color);
}
/** Draws through a rotation about Y (`turn` degrees, +Z toward +X) and a shift; `flip` mirrors x first. */
function placed(out, { x = 0, y = 0, z = 0, turn = 0, flip = false } = {}) {
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    k = flip ? -1 : 1;
  const n = (v) => [k * v[0] * c + v[2] * s, v[1], -k * v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  const q = (p) => (flip ? [m(p[0]), ...p.slice(1).reverse().map(m)] : p.map(m));
  const t = (uv) => (flip && Array.isArray(uv) ? [uv[0], ...uv.slice(1).reverse()] : uv);
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, q(p), n(v), t(uv), color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, q(p), n(v), t(uv), color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => {
        const w = r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
        return flip ? w.reverse() : w;
      };
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
}
/** A steep gable on a wall face: a field with raking bars, both sides closed, `t` thick. */
function gablet(out, F, u, half, y, Y, d, detail, { color, field = color, slot = 'trim', t = 0.25, w = 0.22 }) {
  const P = F.P,
    q = [[u - half, y], [u + half, y], [u, Y]];
  tri(out, slot, ...q.map(([a, h]) => P(a, h, d)), field);
  tri(out, slot, ...[q[1], q[0], q[2]].map(([a, h]) => P(a, h, d - t)), color);
  quad4(out, slot, P(u - half, y, d - t), P(u - half, y, d), P(u, Y, d), P(u, Y, d - t), color);
  quad4(out, slot, P(u + half, y, d), P(u + half, y, d - t), P(u, Y, d - t), P(u, Y, d), color);
  if (detail < 2) return;
  const k = (w * Math.hypot(half, Y - y)) / (Y - y),
    k2 = (w * Math.hypot(half, Y - y)) / half;
  for (const s of [-1, 1]) face(out, slot, [P(u + s * half, y, d + 0.1), P(u, Y, d + 0.1), P(u, Y - k2, d + 0.1), P(u + s * (half - k), y, d + 0.1)], out3(F), color);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('cbbda8'),
  PALE = rgb('d6cab6'),
  SHADE = rgb('a99b87'),
  BASE = rgb('b9ad9b'),
  DEEP = rgb('857a6a');
const GRAVEL = rgb('b3afa5'),
  GLASS = rgb('39434a'),
  BRONZE = rgb('4a4438'),
  DARK = rgb('2a2926');

const CX = 5,
  CZ = -4.5;
const [POD, TOP, CORN, BLOCK] = [4, 21.1, 24.5, 25.4]; // podium, column tops, cornice, blocking course
const [AX, AZ] = [55.1, 20.9]; // side colonnades: face of the entablature
const [BX, BZ] = [49.9, 31.5]; // plain corner blocks
const [QX, QZ] = [39.3, 36.7]; // front colonnades
const [DX, DS, DN] = [17, 44.8, 40.8]; // porticoes, south and north
const [SX, SZ] = [43, 24.8]; // the stack
const R = 1.05,
  STEP = 4.4;

/** The stepped outline, counterclockwise from above: side arms, corner blocks, fronts, porticoes. */
function outline([ax, az], [bx, bz], [cx, cz], [dx, ds, dn]) {
  return [[-dx, -dn], [-dx, -cz], [-cx, -cz], [-cx, -bz], [-bx, -bz], [-bx, -az], [-ax, -az], [-ax, az], [-bx, az], [-bx, bz], [-cx, bz], [-cx, cz], [-dx, cz], [-dx, ds], [dx, ds], [dx, cz], [cx, cz], [cx, bz], [bx, bz], [bx, az], [ax, az], [ax, -az], [bx, -az], [bx, -bz], [cx, -bz], [cx, -cz], [dx, -cz], [dx, -dn]];
}
const cross = ([ax, az], [bx, bz], [cx, cz]) => [[-cx, -cz], [-cx, -bz], [-bx, -bz], [-bx, -az], [-ax, -az], [-ax, az], [-bx, az], [-bx, bz], [-cx, bz], [-cx, cz], [cx, cz], [cx, bz], [bx, bz], [bx, az], [ax, az], [ax, -az], [bx, -az], [bx, -bz], [cx, -bz], [cx, -cz]];

/** A fluted Corinthian column. */
function shaft(out, x, z, detail) {
  const at = [x, z];
  if (detail < 2) {
    lathe(out, 'stone', at, detail ? [[POD, R, R], [TOP - 1.6, R * 0.86, R * 0.86], [TOP, R * 1.25, R * 1.25]] : [[POD, R, R], [TOP, R, R]], detail ? 5 : 3, PALE, { capTop: false });
    return;
  }
  const n = detail > 2 ? 18 : 8;
  if (detail === 2) {
    lathe(out, 'stone', at, [[POD, R * 1.35, R * 1.35], [POD + 0.6, R * 1.1, R * 1.1], [POD + 0.8, R, R], [TOP - 2.3, R * 0.86, R * 0.86], [TOP - 0.4, R * 1.3, R * 1.3], [TOP, R * 1.3, R * 1.3]], n, PALE, { capTop: false });
    return;
  }
  block(out, 'stone', x - R * 1.4, z - R * 1.4, x + R * 1.4, z + R * 1.4, POD, POD + 0.35, PALE);
  lathe(out, 'stone', at, [[POD + 0.35, R * 1.36, R * 1.36], [POD + 0.6, R * 1.36, R * 1.36], [POD + 0.72, R * 1.12, R * 1.12], [POD + 0.88, R * 1.2, R * 1.2], [POD + 1.05, R * 1.02, R * 1.02]], 14, PALE, { capTop: false });
  // Flutes: faces alternately light and in shade.
  const p = (i, y, r) => [x + r * Math.cos((i * Math.PI) / n), y, z + r * Math.sin((i * Math.PI) / n)];
  const rows = [[POD + 1, R], [POD + 7, R * 0.98], [TOP - 2.2, R * 0.86]];
  for (const i of range(n * 2)) for (const k of [0, 1]) {
    const [[y, r], [Y, q]] = [rows[k], rows[k + 1]];
    const m = ((i + 0.5) * Math.PI) / n;
    face(out, 'stone', [p(i, y, r), p(i + 1, y, r), p(i + 1, Y, q), p(i, Y, q)], [Math.cos(m), 0, Math.sin(m)], i % 2 ? PALE : SHADE);
  }
  // Capital: two rings of leaves, a bell, corner scrolls under a hollow square.
  lathe(out, 'stone', at, [[TOP - 2.25, R * 0.95, R * 0.95], [TOP - 2.1, R * 0.95, R * 0.95], [TOP - 2.05, R * 0.86, R * 0.86], [TOP - 0.35, R * 1.02, R * 1.02]], 10, SHADE, { capTop: false });
  for (const [k, y, Y, q] of [[8, TOP - 2.05, TOP - 1.35, 0], [8, TOP - 1.7, TOP - 0.85, 0.5]]) for (const i of range(k)) {
    const a = ((i + q) * 2 * Math.PI) / k,
      [c, s] = [Math.cos(a), Math.sin(a)];
    const L = (t, r, h) => [x + r * c - t * s, h, z + r * s + t * c];
    face(out, 'stone', [L(-0.3, R * 0.98, y), L(0.3, R * 0.98, y), L(0.2, R * 1.28, Y), L(-0.2, R * 1.28, Y)], [c, 0.1, s], PALE);
    tri(out, 'stone', L(-0.2, R * 1.28, Y), L(0.2, R * 1.28, Y), L(0, R * 1.36, Y - 0.22), PALE);
  }
  for (const i of range(4)) {
    const a = ((i + 0.5) * Math.PI) / 2,
      [c, s] = [Math.cos(a), Math.sin(a)];
    const L = (t, r, h) => [x + r * c - t * s, h, z + r * s + t * c];
    face(out, 'stone', [L(-0.17, R * 1.05, TOP - 1), L(0.17, R * 1.05, TOP - 1), L(0.17, R * 1.62, TOP - 0.35), L(-0.17, R * 1.62, TOP - 0.35)], [c, -0.3, s], PALE);
  }
  block(out, 'stone', x - R * 1.3, z - R * 1.3, x + R * 1.3, z + R * 1.3, TOP - 0.35, TOP, PALE, { bottom: true, top: false });
}

/** A tall bronze window in the shade of a colonnade over a smaller one, `d` proud of the back wall. */
function tall(out, F, u, detail, { low = true } = {}) {
  if (detail < 2) return flat(out, 'glass', F, u - 1, u + 1, low ? 5 : 9, 18.2, 0.14, GLASS);
  if (low) flat(out, 'glass', F, u - 0.85, u + 0.85, 4.9, 7.4, 0.07, GLASS);
  flat(out, 'glass', F, u - 1.05, u + 1.05, 9, 18.2, 0.07, GLASS);
  if (detail < 3) return;
  for (const v of [-1.05, -0.35, 0.35, 1.05]) flat(out, 'bronze', F, u + v - 0.05, u + v + 0.05, 9, 18.2, 0.13, BRONZE);
  for (const i of range(6)) flat(out, 'bronze', F, u - 1.05, u + 1.05, 9 + i * 1.8, 9.12 + i * 1.8, 0.13, BRONZE);
  stud(out, 'stone', F, u - 1.4, u + 1.4, 7.9, 8.6, 0, 0.2, PALE, { bottom: true });
  for (const s of [-1, 1]) stud(out, 'stone', F, u + s * 1.25 - 0.14, u + s * 1.25 + 0.14, 8.6, 18.5, 0, 0.16, PALE, { top: false });
  if (low) flat(out, 'bronze', F, u - 0.05, u + 0.05, 4.9, 7.4, 0.13, BRONZE);
}

/** The small pedimented window in the foot of a corner block. */
function aedicule(out, F, u, detail) {
  if (detail < 2) return flat(out, 'glass', F, u - 0.8, u + 0.8, 5, 8, 0.14, GLASS);
  flat(out, 'glass', F, u - 0.75, u + 0.75, 5, 8, 0.07, GLASS);
  for (const s of [-1, 1]) stud(out, 'stone', F, u + s * 1 - 0.22, u + s * 1 + 0.22, 4.6, 8.4, 0, 0.18, PALE, { top: false });
  stud(out, 'stone', F, u - 1.5, u + 1.5, 8.4, 8.7, 0, 0.45, PALE, { bottom: true });
  if (detail < 3) return tri(out, 'stone', F.P(u - 1.5, 8.7, 0.3), F.P(u + 1.5, 8.7, 0.3), F.P(u, 9.5, 0.3), PALE);
  gablet(out, F, u, 1.5, 8.7, 9.5, 0, detail, { color: PALE, field: SHADE, slot: 'stone', t: 0.4 });
  stud(out, 'stone', F, u - 1.4, u + 1.4, 4.35, 4.6, 0, 0.3, PALE, { bottom: true });
  for (const v of [0]) flat(out, 'bronze', F, u + v - 0.05, u + v + 0.05, 5, 8, 0.13, BRONZE);
}

/** Shallow courses on a plain wall. */
function joints(out, F, a, b, detail, color = SHADE) {
  if (detail < 3) return;
  for (const y of [6.1, 8.1, 10.1, 12.1, 14.1, 16.1, 18.1]) flat(out, 'stone', F, a, b, y - 0.035, y + 0.035, 0.05, color);
}

function temple(out, detail) {
  const S = (d, y, c = STONE) => [d, y, c, 'stone'];
  const full = outline([AX, AZ], [BX, BZ], [QX, QZ], [DX, DS, DN]);
  const W = 3.7; // depth of the galleries behind the columns
  const body = cross([AX - W, AZ], [BX, BZ], [QX, QZ - W]);
  // Podium, walls, entablature.
  const pod = outline([AX + 0.6, AZ + 0.6], [BX + 0.35, BZ + 0.35], [QX + 0.6, QZ + 0.6], [DX + 0.5, DS + 0.6, DN + 0.6]);
  sweep(out, 'stone', pod, detail > 1 ? [S(0.3, -1.5, BASE), S(0.3, 0.6, BASE), S(0, 0.8, BASE), S(0, 3.3, BASE), S(0.12, 3.4, PALE), S(0.12, POD, PALE)] : [S(0, -1.5, BASE), S(0, POD, BASE)], BASE);
  cap(out, 'stone', detail > 1 ? offset(pod, 0.12) : pod, POD, BASE);
  sweep(out, 'stone', body, [S(0, POD - 0.1), S(0, TOP + 0.05)], STONE);
  cap(out, 'stone', full, TOP, SHADE, { down: true, holes: [cross([AX - W - 0.05, AZ - 0.05], [BX - 0.05, BZ - 0.05], [QX - 0.05, QZ - W - 0.05])] });
  sweep(out, 'stone', full, detail > 1
    ? [S(0, TOP), S(0, 21.7), S(0.08, 21.72), S(0.08, 22.3), S(0.28, 22.4, PALE), S(0.28, 22.55, PALE), S(0.02, 22.6), S(0.02, 23.4), S(0.2, 23.45, SHADE), S(0.2, 23.8, SHADE), S(0.95, 23.95, PALE), S(1, 24.25, PALE), S(1.15, CORN, PALE), S(-0.5, CORN + 0.02, PALE)]
    : detail ? [S(0, TOP), S(0, 23.4), S(1.05, 23.9, SHADE), S(1.1, CORN, PALE), S(-0.5, CORN + 0.02, PALE)] : [S(0, TOP), S(0, 23.5), S(1, CORN, PALE), S(-0.5, CORN + 0.02, PALE)], STONE);
  const attic = cross([AX - 0.5, AZ - 0.5], [BX - 0.5, BZ - 0.5], [QX - 0.5, QZ - 0.5]);
  sweep(out, 'stone', attic, [S(0, CORN), S(0, BLOCK, PALE)], PALE);
  cap(out, 'roof', attic, BLOCK, GRAVEL);
  if (detail > 1) sweep(out, 'stone', attic, [S(0, BLOCK), S(-0.02, BLOCK + 0.18, PALE), S(-0.6, BLOCK + 0.2, PALE), S(-0.6, BLOCK, SHADE)], PALE);
  if (detail > 2) {
    // Dentils under the cornice.
    full.forEach((a, i) => {
      const F = wallFace(a, full[(i + 1) % full.length]),
        k = Math.round(F.length / 0.9);
      for (const j of range(k)) flat(out, 'stone', F, ((j + 0.25) * F.length) / k, ((j + 0.75) * F.length) / k, 23.47, 23.76, 0.27, PALE);
    });
  }
}

/** A portico of eight columns with its pediment and the roof running back into the stack. */
function portico(out, s, front, detail) {
  const F = facade([0, s * front], [s, 0]);
  const P = F.P;
  const X = DX + 1.15,
    rise = 6.1,
    d = 1.15,
    back = SZ - front - 0.2;
  for (const i of range(8)) shaft(out, (i - 3.5) * 4.55, s * (front - 1.15), detail);
  if (s > 0) for (const i of detail > 1 ? [0, 1, 6, 7] : []) shaft(out, (i - 3.5) * 4.55, front - 6.6, detail);
  // Tympanum, left plain, and raking cornices.
  tri(out, 'stone', P(-DX, CORN, detail > 1 ? -0.35 : 0), P(DX, CORN, detail > 1 ? -0.35 : 0), P(0, CORN + (rise * DX) / X, detail > 1 ? -0.35 : 0), detail > 1 ? SHADE : STONE);
  for (const t of [-1, 1]) {
    face(out, 'roof', [P(t * X, CORN + 0.03, d), P(0, CORN + rise, d), P(0, CORN + rise, back), P(t * X, CORN + 0.03, back)], [t, 1, 0], GRAVEL);
    const k = rise / X,
      bar = (h, H, e, E, c) => {
        // A bar under the roof edge between `h` and `H` below it, from depth e to E.
        const A = (y, q) => P(t * Math.max(0, X - y / k), CORN, q),
          B = (y, q) => P(0, CORN + rise - y, q);
        face(out, 'stone', [A(h, E), B(h, E), B(H, E), A(H, E)], out3(F), c);
        face(out, 'stone', [A(H, E), B(H, E), B(H, e), A(H, e)], [-t * 0.3, -1, 0], SHADE);
      };
    if (detail < 2) bar(0, 0.9, 0, d, PALE);
    else {
      bar(0, 0.5, 0.3, d, PALE);
      bar(0.5, 0.95, -0.35, 0.3, PALE);
      // Cresting along the slope.
      const n = detail > 2 ? 16 : 7;
      for (const i of range(n)) {
        const q = (i + 0.5) / n,
          [u, y] = [t * X * (1 - q), CORN + rise * q];
        if (detail > 2) face(out, 'stone', [P(u - 0.3, y - 0.12, d - 0.1), P(u + 0.3, y - 0.12, d - 0.1), P(u + 0.18, y + 0.5, d - 0.1), P(u - 0.18, y + 0.5, d - 0.1)], out3(F), PALE);
      }
      stud(out, 'stone', F, t * X - (t > 0 ? 1.7 : 0), t * X + (t > 0 ? 0 : 1.7), CORN + 0.1, CORN + 1, -0.9, d - 0.05, PALE);
      const [x, , z] = P(t * (X - 0.85), 0, 0.2);
      lathe(out, 'stone', [x, z], [[CORN + 1, 0.5, 0.5], [CORN + 1.7, 0.75, 0.75], [CORN + 2.4, 0.6, 0.6], [CORN + 2.9, 0.25, 0.25]], detail > 2 ? 8 : 4, PALE);
    }
  }
  if (detail > 1) {
    const [x, , z] = P(0, 0, 0.5);
    lathe(out, 'stone', [x, z], [[CORN + rise - 0.2, 0.6, 0.4], [CORN + rise + 0.6, 0.5, 0.35], [CORN + rise + 1.2, 0.75, 0.35], [CORN + rise + 1.9, 0.35, 0.25]], detail > 2 ? 8 : 4, PALE);
    if (detail > 2) {
      // The inscription's line and wreaths on the frieze.
      for (const i of range(32)) if (![8, 11, 15, 22, 25].includes(i)) flat(out, 'stone', F, -9.8 + i * 0.62, -9.45 + i * 0.62, 22.75, 23.2, 0.09, DEEP);
      for (const u of [-15.5, -11.6, 11.6, 15.5]) hoop(out, 'stone', F, u, 23, 0.38, 0.38, 0.12, 0.12, 10, PALE);
    }
  }
  // Wall behind the columns.
  const G = facade([0, s * (QZ - 3.7)], [s, 0]);
  if (s > 0) {
    flat(out, 'bronze', G, -3.4, 3.4, POD, 15.5, 0.12, DARK);
    if (detail > 1) {
      for (const t of [-1, 1]) stud(out, 'stone', G, t * 3.95 - 0.55, t * 3.95 + 0.55, POD, 16.2, 0, 0.35, PALE, { top: false });
      stud(out, 'stone', G, -4.8, 4.8, 16.2, 17.2, 0, 0.75, PALE, { bottom: true });
    }
    if (detail > 2) {
      for (const t of [-1, 1]) for (const i of range(6)) flat(out, 'bronze', G, t * 1.7 - 1.35, t * 1.7 + 1.35, POD + 0.5 + i * 1.85, POD + 2 + i * 1.85, 0.2, BRONZE);
      joints(out, G, -DX, -4.5, detail);
      joints(out, G, 4.5, DX, detail);
    }
  } else for (const i of range(7)) tall(out, G, (i - 3) * 4.55, detail);
}

/** The colonnades of the wings and what stands behind them. */
function wings(out, detail) {
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) for (const i of range(5)) shaft(out, t * (QX - 1.5 - i * STEP), s * (QZ - 1.15), detail);
    const G = facade([0, s * (QZ - 3.7)], [s, 0]);
    for (const t of [-1, 1]) for (const i of range(4)) {
      const u = t * (QX - 1.5 - (i + 0.5) * STEP);
      if (s < 0 && i > 0) tall(out, G, u, detail);
      else if (detail > 2) {
        joints(out, G, u - 1.5, u + 1.5, detail);
        stud(out, 'stone', G, u - 1.7, u + 1.7, 8.6, 9.3, 0, 0.12, PALE, { bottom: true });
      }
    }
    // Pilasters behind the columns.
    if (detail > 1) for (const t of [-1, 1]) for (const i of range(5)) stud(out, 'stone', G, t * (QX - 1.5 - i * STEP) - 0.75, t * (QX - 1.5 - i * STEP) + 0.75, POD, TOP - 0.02, 0, 0.3, PALE, { top: false });
    const F = facade([s * AX, 0], [0, -s]),
      E = facade([s * (AX - 3.7), 0], [0, -s]);
    for (const i of range(10)) {
      const [x, , z] = F.P((i - 4.5) * STEP, 0, -1.15);
      shaft(out, x, z, detail);
      if (detail > 1) stud(out, 'stone', E, (i - 4.5) * STEP - 0.75, (i - 4.5) * STEP + 0.75, POD, TOP - 0.02, 0, 0.3, PALE, { top: false });
      if (i < 9) tall(out, E, (i - 4) * STEP, detail);
    }
    if (detail === 0) continue;
    for (const t of [-1, 1]) {
      aedicule(out, facade([t * (QX + 5.4), s * BZ], [s, 0]), 0, detail);
      aedicule(out, facade([s * BX, t * (AZ + 5.3)], [0, -s]), 0, detail);
      joints(out, facade([t * (QX + 5.3), s * BZ], [s, 0]), -5.2, 5.2, detail);
      joints(out, facade([s * BX, t * (AZ + 5.3)], [0, -s]), -5.2, 5.2, detail);
    }
  }
}

/** The stack: plain walls, medallions, a crested cornice and the attic with its sunken plant yard. */
function stack(out, detail) {
  const S = (d, y, c = STONE) => [d, y, c, 'stone'];
  const ring4 = rect(-SX, -SZ, SX, SZ);
  sweep(out, 'stone', ring4, detail > 1
    ? [S(1.1, BLOCK), S(1.1, 26.3, PALE), S(0.55, 26.35, PALE), S(0.55, 27, PALE), S(0, 27.05, PALE), S(0, 33.1), S(0.18, 33.15, PALE), S(0.18, 33.4, PALE), S(0, 33.45), S(0, 37.5), S(0.35, 37.6, SHADE), S(0.35, 38, SHADE), S(1.1, 38.25, PALE), S(1.25, 39.3, PALE), S(1, 39.4, PALE), S(1, 39.9, PALE), S(-0.6, 40.2, PALE)]
    : [S(0, BLOCK), S(0, 37.6), S(1.2, 38.3, SHADE), S(1.2, 39.9, PALE), S(-0.6, 40.2, PALE)], STONE);
  cap(out, 'stone', offset(ring4, -0.6), 40.2, SHADE);
  // Attic.
  const box = rect(-39, -21.3, 39, 21.3);
  sweep(out, 'stone', box, detail > 1 ? [S(0.35, 40.15), S(0.35, 41.2, PALE), S(0, 41.3), S(0, 45.2), S(0.35, 45.35, PALE), S(0.45, 45.8, PALE), S(-0.9, 45.85, PALE), S(-0.9, 47.4, PALE)] : [S(0, 40.15), S(0, 45.8, PALE), S(-0.7, 45.85, PALE), S(-0.7, 47.4)], STONE);
  const top = offset(box, detail > 1 ? -0.9 : -0.7);
  if (detail === 0) return cap(out, 'roof', top, 47.4, GRAVEL);
  const [x0, z0, x1, z1] = [-36.6, -18.6, -21.6, 0.2];
  cap(out, 'roof', top, 47.4, GRAVEL, { holes: [rect(x0, z0, x1, z1)] });
  for (const [F, h] of [[facade([(x0 + x1) / 2, z0], [1, 0]), (x1 - x0) / 2], [facade([(x0 + x1) / 2, z1], [-1, 0]), (x1 - x0) / 2], [facade([x0, (z0 + z1) / 2], [0, -1]), (z1 - z0) / 2], [facade([x1, (z0 + z1) / 2], [0, 1]), (z1 - z0) / 2]]) flat(out, 'stone', F, -h, h, 41, 47.4, 0, SHADE);
  face(out, 'roof', [[x0, 41, z0], [x0, 41, z1], [x1, 41, z1], [x1, 41, z0]], UP, DEEP);
  block(out, 'bronze', -32.6, -16.2, -25.2, -2.6, 41, 43.6, GRAVEL);
  if (detail < 2) return;
  for (const [x, z, w, h] of [[-7, 1, 1.1, 1], [27.6, -1, 1.1, 1], [-1.6, -7.6, 1.6, 0.8], [4.2, -7.6, 1.6, 0.8], [-1.6, 6.8, 1.6, 0.8], [4.2, 6.8, 1.6, 0.8]]) block(out, 'bronze', x - w, z - w, x + w, z + w, 47.4, 47.4 + h, GRAVEL);
  for (const [F, half, axes] of [[facade([0, SZ], [1, 0]), SX, [-36.2, -18, 18, 36.2]], [facade([0, -SZ], [-1, 0]), SX, [-36.2, -18, 18, 36.2]], [facade([SX, 0], [0, -1]), SZ, [-17.5, 17.5]], [facade([-SX, 0], [0, 1]), SZ, [-17.5, 17.5]]]) {
    // Medallions: a raised ring round a plain field.
    for (const u of axes) {
      hoop(out, 'stone', F, u, 35.3, 1.15, 1.15, 0.2, 0.25, detail > 2 ? 20 : 10, PALE);
      pane(out, 'stone', F, ring(u, 35.3, 0.95, 0.95, detail > 2 ? 20 : 10), 0.08, SHADE);
    }
    // Cresting: shells along the cornice.
    const n = Math.round((half * 2) / 6);
    for (const i of range(n + 1)) {
      const u = -half + (i * half * 2) / n,
        w = i % n ? 0.45 : 0.75,
        h = i % n ? 0.75 : 1.4;
      face(out, 'stone', [F.P(u - w, 39.85, 1), F.P(u + w, 39.85, 1), F.P(u + w * 0.75, 39.9 + h, 1.02), F.P(u - w * 0.75, 39.9 + h, 1.02)], out3(F), PALE);
      face(out, 'stone', [F.P(u - w, 39.85, 0.8), F.P(u + w, 39.85, 0.8), F.P(u + w * 0.75, 39.9 + h, 0.98), F.P(u - w * 0.75, 39.9 + h, 0.98)], out3(F, -1), SHADE);
    }
    if (detail > 2) {
      const m = Math.round((half * 2) / 1.2);
      for (const i of range(m)) flat(out, 'stone', F, -half + ((i + 0.2) * half * 2) / m, -half + ((i + 0.8) * half * 2) / m, 39.45, 39.85, 1.08, SHADE);
      const k = Math.round((half * 2) / 0.8);
      for (const i of range(k)) flat(out, 'stone', F, -half + ((i + 0.25) * half * 2) / k, -half + ((i + 0.75) * half * 2) / k, 37.65, 37.95, 0.42, PALE);
      for (const y of [28.5, 30, 31.5]) flat(out, 'stone', F, -half, half, y - 0.035, y + 0.035, 0.05, SHADE);
    }
  }
}

/** Steps, their cheek blocks and plinths, the wall round the dry moat, the doors toward Pennsylvania Avenue. */
function ground(out, detail) {
  const F = facade([0, DS + 0.7], [1, 0]);
  stairs(out, 'stone', F, -15, 15, -0.6, POD, 0, 12.6, pick(detail, 1, 3, 10, 26), PALE);
  for (const s of [-1, 1]) {
    stud(out, 'stone', F, s * 17 - 2, s * 17 + 2, -1.5, POD + 0.3, -0.6, 5.6, BASE);
    stud(out, 'stone', F, s * 17 - 2, s * 17 + 2, -1.5, 1.6, 5.6, 11.4, BASE);
    if (detail > 1) {
      stud(out, 'stone', F, s * 17 - 2.15, s * 17 + 2.15, POD - 0.1, POD + 0.3, -0.6, 5.75, PALE, { bottom: true });
      // Plinths of the two seated figures, left empty.
      for (const [w, y, Y, q] of [[2.3, -1, 0.7, 0], [2, 0.7, 2.6, 0.3], [2.2, 2.6, 3, 0.1]]) block(out, 'stone', s * 26 - w, DS + 8 - w - 0.6 + q, s * 26 + w, DS + 8 + w + 0.6 - q, y, Y, PALE, { bottom: y > 2 });
      // Lamps on the cheek blocks.
      const [x, , z] = F.P(s * 17, 0, 4);
      lathe(out, 'bronze', [x, z], [[POD + 0.3, 0.4, 0.4], [POD + 0.7, 0.18, 0.18], [POD + 2.6, 0.12, 0.12], [POD + 2.8, 0.3, 0.3], [POD + 3.3, 0.34, 0.34], [POD + 3.6, 0.1, 0.1]], detail > 2 ? 8 : 4, BRONZE);
    }
  }
  if (detail === 0) return;
  // The wall round the dry moat: south, east and west.
  const wall = (points) => {
    sweep(out, 'stone', points, [[0, -1.5, BASE, 'stone'], [0, 2.5, BASE, 'stone'], [0.12, 2.52, PALE, 'stone'], [0.12, 2.8, PALE, 'stone'], [-0.6, 2.82, PALE, 'stone'], [-0.6, 0.05, SHADE, 'stone']], BASE, { closed: false });
  };
  for (const s of [-1, 1]) {
    const run = [[-19, QZ + 6], [-BX + 5, QZ + 6], [-BX + 5, BZ + 6.6], [-AX - 6, BZ + 6.6], [-AX - 6, -AZ - 4], [-BX - 0.3, -AZ - 4]].map(([x, z]) => [x * -s, z]);
    wall(s < 0 ? run.reverse() : run);
  }
  // Street doors under the north portico.
  const N = facade([0, -DN - 0.6], [-1, 0]);
  for (const u of [-9.1, 0, 9.1]) {
    flat(out, 'glass', N, u - 1.2, u + 1.2, 0.1, 2.9, 0.34, DARK);
    if (detail > 2) for (const v of [-1.2, 0, 1.2]) flat(out, 'bronze', N, u + v - 0.06, u + v + 0.06, 0.1, 2.9, 0.4, BRONZE);
  }
}

function build(raw, detail) {
  const out = placed(raw, { x: CX, z: CZ });
  temple(out, detail);
  portico(out, 1, DS, detail);
  portico(out, -1, DN, detail);
  wings(out, detail);
  stack(out, detail);
  ground(out, detail);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'bronze', 'glass'] });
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
