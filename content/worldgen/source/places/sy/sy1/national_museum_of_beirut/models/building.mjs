/**
 * National Museum of Beirut: a flat-topped block of ochre limestone in the Egyptian Revival manner (1930–1937). The front
 * steps forward twice, to a portico of four papyrus columns between square piers. One flat cornice runs round every step
 * under a low attic, and tall windows stand in groups of three in stepped frames.
 *
 * Frame (footprint.json): +Z is the entrance side (north-east), +X north-west. Y = 0 is the pavement at the foot of the
 * steps. The parts below are written with heights over the floor of the portico, FLOOR above it; the terrace in front
 * lies 1.9 m under that floor. The plan is the mapped outline; heights, columns, windows and steps come from cameras
 * fitted together to five photographs at the mapped width.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { TAU, abox, course, fbox, flat, mix, pick, quad4, rgb, shifted, sidesOf, surround, turned, wall, wallFace } from './masonry.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  step: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  iron: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('ccb48b'),
  PALE = rgb('d3bd96'),
  SHADE = rgb('b39b74'),
  ATTIC = rgb('c0a27c'),
  EDGE = rgb('b5a488'),
  STEP = rgb('bba886'),
  ROOF = rgb('a89f90'),
  DARK = rgb('1f2325'),
  IRON = rgb('45484a'),
  POT = rgb('a8613d'),
  GREEN = rgb('56683a');

const FLOOR = 2.75,
  BASE = -4.6,
  SOFFIT = 13.58,
  TOP = 14.3,
  BEAM = 11.55,
  C = 2.31;
// Portico, the wings beside it, the outer wings.
const L = -8.14, R = 12.77, PZ = 24.35, WZ = 20.6, OZ = 14.45, BACK = -11.77;
const PLAN = [[-32.08, OZ], [-22.2, OZ], [-22.2, WZ], [L, WZ], [L, PZ], [R, PZ], [R, WZ], [26, WZ], [26, OZ], [35.42, OZ], [35.42, BACK], [-32.08, BACK]];
const MAIN = PLAN.filter((_, i) => i < 3 || i > 6);
const PIER = 1.84, DEEP = 1.3, HALL = 20;

/** A tall window in a frame that steps back three times, with a plain panel over the glass and a sill under it. */
function tallWindow(out, detail, F, u) {
  const w = 1.72, y0 = -0.5, y1 = 8.45, g = 0.43, s0 = 0.72, s1 = 5.7, d = 0.11;
  if (detail < 2) {
    if (detail > 0) flat(out, 'stone', F, u - w / 2, u + w / 2, y0, y1, 0.03, SHADE);
    return flat(out, 'glass', F, u - g, u + g, s0, s1, 0.06, DARK);
  }
  const n = 3, half = (k) => w / 2 - 0.145 * k, top = (k) => y1 - 0.16 * k;
  for (let k = 0; k < n; k++) {
    const [a, b, t, v] = [half(k), half(k + 1), top(k), top(k + 1)], e = -d * (k + 1), c = mix(STONE, SHADE, 0.25 * k);
    // The step's own face, then the cheeks that lead to it.
    for (const s of [-1, 1]) flat(out, 'stone', F, s < 0 ? u - a : u + b, s < 0 ? u - b : u + a, y0, t, e, c);
    flat(out, 'stone', F, u - b, u + b, v, t, e, c);
    quad4(out, 'stone', F.P(u - a, y0, e + d), F.P(u - a, y0, e), F.P(u - a, t, e), F.P(u - a, t, e + d), SHADE);
    quad4(out, 'stone', F.P(u + a, y0, e), F.P(u + a, y0, e + d), F.P(u + a, t, e + d), F.P(u + a, t, e), SHADE);
    quad4(out, 'stone', F.P(u - a, t, e + d), F.P(u - a, t, e), F.P(u + a, t, e), F.P(u + a, t, e + d), SHADE);
    quad4(out, 'stone', F.P(u - a, y0, e), F.P(u - a, y0, e + d), F.P(u + a, y0, e + d), F.P(u + a, y0, e), PALE);
  }
  const b = half(n), e = -d * n;
  wall(out, detail, 'stone', { P: (x, y, k) => F.P(x, y, k + e) }, [u - b, u + b], y0, top(n), [{ u, y: s0, w: g * 2, h: s1 - s0, depth: 0.2, back: DARK, cheek: SHADE, bars: [4, 9], bar: 0.035, barColor: IRON }], PALE, { barSlot: 'iron' });
  fbox(out, 'trim', F, u - b, u + b, s0 - 0.42, s0, e, e + 0.16, PALE, { bottom: true });
}
/** A plain wall with tall windows at the marks and, above the plinth, small basement windows at `low`. */
function windowWall(out, detail, F, marks, low = []) {
  const holes = detail > 1 ? marks.map((u) => ({ u, y: -0.5, w: 1.72, h: 8.95, depth: 0.001 })) : [];
  wall(out, detail, 'stone', F, [0, F.length], BASE, SOFFIT, [...holes, ...(detail > 1 ? low.map((u) => ({ u, y: -1.66, w: 0.52, h: 0.6, depth: 0.3, back: DARK, cheek: SHADE, bars: [3, 0], bar: 0.03, barColor: IRON })) : [])], STONE, { barSlot: 'iron' });
  for (const u of marks) tallWindow(out, detail, F, u);
}

function block(out, detail) {
  const sides = sidesOf(PLAN), three = (u, s = 2.38) => [u - s, u, u + s], cellar = (u) => [-3.15, -1.9, -0.65, 0.65, 1.9, 3.15].map((v) => u + v);
  windowWall(out, detail, sides[0], []);
  windowWall(out, detail, sides[1], []);
  const wl = C - 17 + 22.2, wr = C + 17 - R;
  windowWall(out, detail, sides[2], three(wl), cellar(wl - 0.35));
  windowWall(out, detail, sides[6], three(wr), cellar(wr + 0.35));
  windowWall(out, detail, sides[7], []);
  windowWall(out, detail, sides[8], []);
  // Ends and back: no photograph shows them; the same windows stand in groups, with two pairs at the stair in the middle.
  windowWall(out, detail, sides[9], three(sides[9].length / 2));
  windowWall(out, detail, sides[11], three(sides[11].length / 2));
  const m = 35.42 - C;
  windowWall(out, detail, sides[10], [...three(m - 24), ...three(m - 12), m - 4.6, m - 3.1 + 0.4, m + 3.1 - 0.4, m + 4.6, ...three(m + 12), ...three(m + 24)]);
  // One cornice round every step of the plan, its soffit hollowed, and the gutter behind it up to the attic.
  course(out, 'trim', PLAN, pick(detail, [[0, SOFFIT], [0.78, 14.02], [0.78, TOP], [-1.3, TOP]], [[0, SOFFIT], [0.78, 14.02], [0.78, TOP], [-1.3, TOP]], [[0, SOFFIT], [0.25, 13.86], [0.78, 14.02], [0.78, TOP], [-1.3, TOP]], [[0, SOFFIT], [0.08, 13.74], [0.28, 13.9], [0.76, 14], [0.78, 14.02], [0.78, TOP], [-1.3, TOP]]), EDGE);
  const attic = shifted(MAIN, -1.3, true);
  course(out, 'stone', attic, detail > 1 ? [[0, TOP], [0, 15.9], [0.06, 15.9], [0.06, 16.02], [-0.35, 16.02], [-0.35, 15.6]] : [[0, TOP], [0, 16.02]], ATTIC);
  const lid = detail > 1 ? 15.6 : 16.02, x = [-30.78, -20.9, 24.7, 34.12], z = [OZ - 1.3, WZ - 1.3, BACK + 1.3];
  quad4(out, 'roof', [x[0], lid, z[0]], [x[3], lid, z[0]], [x[3], lid, z[2]], [x[0], lid, z[2]], ROOF);
  quad4(out, 'roof', [x[1], lid, z[1]], [x[2], lid, z[1]], [x[2], lid, z[0]], [x[1], lid, z[0]], ROOF);
  // Higher attic over the portico.
  abox(out, 'stone', [L + 1.3, TOP - 0.02, 16], [R - 1.3, 16.6, PZ - 1.3], ATTIC, { bottom: false });
  if (detail > 1) abox(out, 'trim', [L + 1.24, 16.5, 15.94], [R - 1.24, 16.64, PZ - 1.24], EDGE);
}

/** A papyrus column: a shaft of eight stems tied at two thirds, a swelling bud, a square block. */
function column(out, detail, x, z) {
  const color = PALE, seg = pick(detail, 5, 6, 8, 24), step = 3;
  const rows = [[0, 0.69, 0.13], [0.35, 0.75, 0.13], [6.36, 0.675, 0.13], [6.42, 0.685, 0], [8.75, 0.62, 0], [8.95, 0.68, 0], [9.12, 0.78, 0.02], [9.35, 0.8, 0.05], [9.7, 0.77, 0.08], [10.98, 0.63, 0.13]];
  if (detail < 3) turned(out, 'stone', [x, z], pick(detail, [[0, 0.74], [8.8, 0.62], [9.3, 0.8], [10.98, 0.63]], [[0, 0.74], [8.8, 0.62], [9.3, 0.8], [10.98, 0.63]], rows.map(([y, r]) => [y, r])), seg, color);
  else {
    const P = ([y, r, a], i) => { const t = (i / seg) * TAU, k = r * (i % step ? 1 : 1 - a); return [x + k * Math.sin(t), y, z + k * Math.cos(t)]; };
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < seg; i++) quad4(out, 'stone', P(rows[j], i), P(rows[j], i + 1), P(rows[j + 1], i + 1), P(rows[j + 1], i), i % step === 1 ? color : mix(color, SHADE, 0.18));
  }
  abox(out, 'stone', [x - 0.76, 10.96, z - 0.76], [x + 0.76, BEAM + 0.01, z + 0.74], color);
}

function portico(out, detail) {
  // Frieze on three sides and the square piers at the corners.
  abox(out, 'stone', [L, BEAM, PZ - DEEP], [R, SOFFIT + 0.02, PZ], STONE);
  for (const [a, b] of [[L, L + PIER], [R - PIER, R]]) {
    abox(out, 'stone', [a, BEAM, WZ], [b, SOFFIT + 0.02, PZ - DEEP], STONE);
    abox(out, 'stone', [a, BASE, PZ - DEEP], [b, BEAM, PZ], STONE, { bottom: false });
  }
  // Hall front at the back of the portico, with three doors and two windows.
  const F = wallFace([L, HALL], [R, HALL]), at = (o) => C - L + o;
  for (const [e, s] of [[L, 1], [R, -1]]) quad4(out, 'stone', ...(s > 0 ? [[e, 0, WZ], [e, 0, HALL], [e, BEAM + 0.6, HALL], [e, BEAM + 0.6, WZ]] : [[e, 0, HALL], [e, 0, WZ], [e, BEAM + 0.6, WZ], [e, BEAM + 0.6, HALL]]), SHADE);
  const doors = [-4.1, 0, 4.1].map((o) => ({ u: at(o), y: 0, w: 2.1, h: 5.6, depth: 0.7, back: DARK, cheek: SHADE, bars: [5, 6], bar: 0.05, barColor: IRON })), panes = [-8, 8].map((o) => ({ u: at(o), y: 0.35, w: 1.05, h: 5.25, depth: 0.4, back: DARK, cheek: SHADE, bars: [4, 9], bar: 0.035, barColor: IRON }));
  wall(out, detail, 'stone', F, [0, F.length], 0, BEAM + 0.6, [...doors, ...panes], STONE, { barSlot: 'iron' });
  if (detail > 0) for (const y of [7.62, 8.62]) fbox(out, 'trim', F, at(-6.5), at(6.5), y - 0.12, y + 0.12, 0, y > 8 ? 0.42 : 0.28, PALE, { bottom: true });
  if (detail > 1) {
    fbox(out, 'stone', F, at(-6.35), at(6.35), 7.7, 8.5, 0, 0.16, PALE);
    for (const o of doors) { surround(out, F, o, 0, { slot: 'stone', w: 0.42, d: 0.14, color: PALE }); if (detail > 2) { surround(out, F, o, 0, { slot: 'stone', w: 0.18, d: 0.24, color: PALE }); fbox(out, 'iron', F, o.u - 1.05, o.u + 1.05, 2.72, 2.92, -0.68, -0.58, IRON, { bottom: true }); } }
    for (const [u, s] of [[0, 1], [F.length, -1]]) for (let k = 0; k < 3; k++) { const a = u + s * 0.32 * k, b = u + s * 0.32 * (k + 1); fbox(out, 'stone', F, Math.min(a, b), Math.max(a, b), 0, BEAM + 0.6, 0, 0.45 - 0.15 * k, mix(STONE, SHADE, 0.2 * k)); }
  }
  // Ceiling, with beams from the columns to the wall.
  quad4(out, 'stone', [L, BEAM + 0.6, HALL], [R, BEAM + 0.6, HALL], [R, BEAM + 0.6, PZ - DEEP], [L, BEAM + 0.6, PZ - DEEP], SHADE);
  const s = 3.82;
  for (const k of [-1.5, -0.5, 0.5, 1.5]) {
    if (detail > 1) abox(out, 'stone', [C + k * s - 0.6, BEAM + 0.05, HALL], [C + k * s + 0.6, BEAM + 0.62, PZ - DEEP], STONE);
    column(out, detail, C + k * s, PZ - 0.78);
  }
}

/** Steps on three sides of the portico, the terrace before the wings, and the lower flight to the pavement. */
function steps(out, detail) {
  const n = pick(detail, 2, 4, 12, 12), rise = 1.9 / n, run = 3.72 / n, wallZ = WZ - 0.05;
  for (let i = 0; i < n; i++) {
    const e = 0.2 + (i + (n < 12 ? 0.5 : 0)) * run, y = -i * rise, p = i ? e - run : -2.5;
    const [x0, x1, z] = [L - e, R + e, PZ + e], [a0, a1, b] = [L - p, R + p, PZ + p];
    quad4(out, 'step', [x0, y - rise, z], [x1, y - rise, z], [x1, y, z], [x0, y, z], SHADE);
    quad4(out, 'step', [x1, y - rise, z], [x1, y - rise, wallZ], [x1, y, wallZ], [x1, y, z], SHADE);
    quad4(out, 'step', [x0, y - rise, wallZ], [x0, y - rise, z], [x0, y, z], [x0, y, wallZ], SHADE);
    quad4(out, 'step', [a0, y, b], [x0, y, z], [x1, y, z], [a1, y, b], STEP);
    quad4(out, 'step', [a1, y, wallZ], [a1, y, b], [x1, y, z], [x1, y, wallZ], STEP);
    quad4(out, 'step', [x0, y, wallZ], [x0, y, z], [a0, y, b], [a0, y, wallZ], STEP);
  }
  quad4(out, 'step', [L, 0.01, HALL - 0.05], [L, 0.01, PZ + 0.1], [R, 0.01, PZ + 0.1], [R, 0.01, HALL - 0.05], STEP);
  const [x0, x1, z0] = [-22.2, 26, 30.6], m = pick(detail, 1, 1, 5, 5), h = 0.85 / 5, t = 0.36;
  quad4(out, 'step', [x0, -1.9, wallZ], [x0, -1.9, z0], [x1, -1.9, z0], [x1, -1.9, wallZ], STEP);
  for (let i = 0; i < m; i++) {
    const z = z0 + i * t, y = -1.9 - i * h, low = i === m - 1 ? BASE : y - h;
    quad4(out, 'step', [x0, low, z], [x1, low, z], [x1, y, z], [x0, y, z], SHADE);
    if (i < m - 1) quad4(out, 'step', [x0, y - h, z], [x0, y - h, z + t], [x1, y - h, z + t], [x1, y - h, z], STEP);
  }
  const ze = z0 + (m - 1) * t;
  for (const [x, s] of [[x0, -1], [x1, 1]]) quad4(out, 'step', ...(s > 0 ? [[x, BASE, ze], [x, BASE, wallZ], [x, -1.9, wallZ], [x, -1.9, z0]] : [[x, BASE, wallZ], [x, BASE, ze], [x, -1.9, z0], [x, -1.9, wallZ]]), SHADE);
  if (detail > 0) for (const o of [-15.75, -9.45, -3.15, 3.15, 9.45, 15.75]) {
    abox(out, 'trim', [C + o - 0.66, BASE, z0 - 0.3], [C + o + 0.66, -1.72, ze + 0.25], PALE, { bottom: false });
    if (detail > 1 && Math.abs(o) < 12) { const c = [C + o, z0 + 0.65], k = pick(detail, 5, 5, 7, 12); turned(out, 'iron', c, [[-1.72, 0.32], [-1.4, 0.55], [-1.22, 0.62]], k, POT); turned(out, 'iron', c, [[-1.22, 0.62], [-1.0, 0.55], [-0.85, 0]], k, GREEN); }
  }
}

/** The same triangles h higher. */
const raised = (out, h) => {
  const up = (points) => points.map(([x, y, z]) => [x, y + h, z]);
  return { addTriangle: (slot, ref, p, ...rest) => out.addTriangle(slot, ref, up(p), ...rest), addQuad: (slot, ref, p, ...rest) => out.addQuad(slot, ref, up(p), ...rest), addConvexPolygon: (slot, ref, p, ...rest) => out.addConvexPolygon(slot, ref, up(p), ...rest) };
};
function build(target, detail) {
  const out = raised(target, FLOOR);
  block(out, detail);
  portico(out, detail);
  steps(out, detail);
}
const over = ['roof', 'step', 'stone', 'trim', 'glass', 'iron'];
export const buildSkyline = layered(outward((out) => build(out, 0), { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward((out) => build(out, 1), { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward((out) => build(out, 2), { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward((out) => build(out, 3), { maxTriangles: 64000 }), { over });
