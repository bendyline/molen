/**
 * The Musee du quai Branly - Jacques Chirac, Paris (Jean Nouvel, 2006): a two-hundred-metre gallery on stilts that bends
 * through its garden like a footbridge. Coloured boxes stand out of the blue-green glass of its river side; red glass
 * behind brown blades faces the Rue de l'Universite; a pink stone terrace and an oval restaurant dome lie on the roof.
 * The planted front of the Branly building, the crescent of the theatre foyer, the narrow Universite building and the
 * high screen along the quay complete the group.
 *
 * Frame (footprint.json): +X runs along the gallery to the east, -Z to the river, +Z to the Rue de l'Universite. Plan:
 * the mapped outline, with the gallery's edges from the national LiDAR, which also gives every height (Y = 0 is the
 * garden at 32 m in that survey). The paintings on the museum's roof and ceilings are works of living or recent artists
 * and are left out. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
export const surfaces = {
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.92 },
  green: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 1 },
};
const BROWN = rgb('4b3a33'),
  RUST = rgb('7a352c'),
  RED = rgb('b0353e'),
  BLADE = rgb('57443b'),
  FOREST = rgb('3f7f86'),
  PINK = rgb('c79c88'),
  EDGE = rgb('86604f'),
  WHITE = rgb('e2e1db'),
  GREY = rgb('8f9191'),
  STONE = rgb('c5c0b2'),
  MINT = rgb('a9c9b4'),
  DARK = rgb('2b3134'),
  BLUE = rgb('56708a'),
  LEAF = rgb('56703d'),
  LEAF2 = rgb('6f8447'),
  STEEL = rgb('6d7376');

const [UNDER, ROOF] = [10.2, 21.2];
const NORTH = [[-62, -7], [-56.6, -8.6], [-39.8, -12.7], [-25, -14.7], [-12, -15.8], [21, -15.2], [54, -13], [88, -8], [119.9, 0.2]];
const SOUTH_EAST = [[117.5, 27.8], [62, 19.3], [40, 15.6], [35, 13.2]];
const SOUTH_WEST = [[37, 10.2], [30, 11.5], [0, 17.6], [-54, 28.2]];
const GALLERY = [...NORTH, ...SOUTH_EAST, ...SOUTH_WEST];

/** A block with wells sunk into its roof. */
function welled(out, slot, outer, wells, Y, floor, color, roofColor, wellColor) {
  extrude(out, slot, outer, -1.2, Y, color, { top: false });
  cap(out, 'roof', outer, Y, roofColor, { holes: wells });
  for (const w of wells) {
    const c = [0, 1].map((k) => w.reduce((s, p) => s + p[k], 0) / w.length);
    w.forEach((p, i) => {
      const q = w[(i + 1) % w.length],
        m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      face(out, 'glass', [[p[0], floor, p[1]], [q[0], floor, q[1]], [q[0], Y, q[1]], [p[0], Y, p[1]]], [c[0] - m[0], 0, c[1] - m[1]], wellColor);
    });
    cap(out, 'glass', w, floor, wellColor);
  }
}

/** The river side: tilted mullions over printed glass, a dark band above, boxes standing out. */
function riverSide(out, detail) {
  const at = (x) => {
    const i = Math.max(0, NORTH.findIndex((p, k) => k + 1 < NORTH.length && x <= NORTH[k + 1][0]));
    const F = wallFace(NORTH[i + 1], NORTH[i]);
    return [F, F.length * ((NORTH[i + 1][0] - x) / (NORTH[i + 1][0] - NORTH[i][0]))];
  };
  for (let i = 0; i + 1 < NORTH.length; i++) {
    const F = wallFace(NORTH[i + 1], NORTH[i]);
    flat(out, 'glass', F, 0, F.length, 11.2, 17.6, 0.08, FOREST);
    if (!detail) continue;
    if (detail < 2) { flat(out, 'metal', F, 0, F.length, 17.6, 18.1, 0.12, BLADE); continue; }
    for (const y of range(6)) stud(out, 'metal', F, 0, F.length, 17.7 + y * 0.6, 17.9 + y * 0.6, 0, 0.35, BLADE, { bottom: true, ends: false });
    flat(out, 'metal', F, 0, F.length, 13.3, 13.5, 0.16, BROWN);
    const n = Math.max(1, Math.round(F.length / (detail > 2 ? 1.25 : 2.5)));
    for (const k of range(n)) {
      const u = ((k + 0.5) * F.length) / n,
        lean = 1.1;
      quad4(out, 'metal', F.P(Math.max(0, u - lean - 0.09), 11.2, 0.18), F.P(Math.max(0.18, u - lean + 0.09), 11.2, 0.18), F.P(Math.min(F.length, u + lean + 0.09), 17.6, 0.18), F.P(Math.min(F.length - 0.18, u + lean - 0.09), 17.6, 0.18), k % 2 ? STEEL : BROWN);
    }
  }
  const hues = { y: rgb('d3a83a'), o: rgb('c5673b'), r: rgb('96403c'), b: rgb('5d544b'), g: rgb('b0b1ae'), w: rgb('8a7565') };
  for (const [x, w, d, y0, y1, c] of [[-53, 7, 4, 11, 17.6, 'b'], [-41, 8, 3, 10.8, 15, 'o'], [-30.5, 3, 3.4, 11, 17, 'y'], [-22, 4, 2.4, 11.2, 14.4, 'r'], [-11, 3, 3.6, 10.8, 16.4, 'g'], [1, 7, 3, 11, 16.5, 'r'], [13.5, 4, 2.4, 10.8, 14, 'y'], [22, 3, 2.6, 11.2, 14.4, 'b'], [29.5, 5, 3.6, 10.9, 16.4, 'o'], [36.3, 6.4, 6, 10.8, 18.3, 'b'], [43, 3.4, 2.6, 11.4, 14.8, 'r'], [50.4, 5.4, 5, 10.9, 18.5, 'g'], [58, 3, 2.8, 11, 16.7, 'y'], [67, 9.6, 3.6, 11.4, 15.7, 'r'], [77, 4, 2.6, 11, 14.6, 'w'], [83.2, 5, 5.6, 10.8, 15.2, 'o'], [89, 3, 2.6, 11.2, 14.8, 'b'], [96, 4.6, 6, 11, 16.4, 'r'], [104, 3.4, 2.4, 11.2, 14.8, 'y'], [111.6, 4, 7, 11, 19.2, 'y']]) {
    if (!detail && d < 3.5) continue;
    const [F, u] = at(x),
      h = hues[c];
    fbox(out, 'metal', F, u - w / 2, u + w / 2, y0, y1, -0.5, d, h, { bottom: true });
    if (detail > 2) {
      flat(out, 'metal', F, u - w / 2, u + w / 2, y0 + (y1 - y0) * 0.55, y0 + (y1 - y0) * 0.55 + 0.05, d + 0.03, BROWN);
      for (const k of [0.3, 0.68]) flat(out, 'metal', F, u - w / 2 + k * w, u - w / 2 + k * w + 0.05, k < 0.5 ? y0 : y0 + (y1 - y0) * 0.55, k < 0.5 ? y0 + (y1 - y0) * 0.55 : y1, d + 0.03, BROWN);
    }
  }
}

/** The street side: red glass behind brown blades that run on past the corners. */
function streetSide(out, detail) {
  for (const line of [SOUTH_EAST, SOUTH_WEST]) for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i + 1], line[i]),
      L = F.length;
    flat(out, 'glass', F, 0, L, 10.9, 20.5, 0.08, RED);
    if (!detail) continue;
    const n = detail > 1 ? 9 : 4;
    for (const j of range(n)) {
      const y = 11.4 + (j * 8.6) / (n - 1);
      if (detail < 2) flat(out, 'metal', F, 0, L, y - 0.2, y + 0.2, 0.14, BLADE);
      else stud(out, 'metal', F, 0, L, y - 0.09, y + 0.09, 0.05, 0.75, BLADE, { bottom: true });
    }
    const bays = Math.max(1, Math.round(L / 5));
    if (detail > 1) for (const k of range(bays)) fbox(out, 'metal', F, ((k + 0.5) * L) / bays - 0.08, ((k + 0.5) * L) / bays + 0.08, 10.9, 20.4, 0.08, 0.6, BROWN);
    if (detail > 2) for (const k of range(Math.round(L / 3.2))) if (k % 3 !== 1) flat(out, 'glass', F, (k + 0.1) * 3.2, Math.min(L, (k + 0.85) * 3.2), 12.7 + ((k * 5) % 4) * 1.08, 13.6 + ((k * 5) % 4) * 1.08, 0.11, k % 2 ? rgb('c23a42') : RUST);
  }
  const E = wallFace([117.5, 27.8], [119.9, 0.2]);
  flat(out, 'glass', E, 1.5, E.length - 1.5, 11, 20.2, 0.08, RUST);
  if (detail > 1) for (const j of range(9)) stud(out, 'metal', E, 0, E.length, 11.31 + j * 1.075, 11.49 + j * 1.075, 0, 0.75, BLADE, { bottom: true });
}

/** Oval dome of the restaurant: white panels, blue glass toward the terrace. */
function dome(out, detail) {
  const rings = pick(detail, [1, 0.6, 0], [1, 0.85, 0.5, 0], [1, 0.95, 0.8, 0.55, 0.28, 0], [1, 0.97, 0.88, 0.74, 0.56, 0.36, 0.16, 0]),
    n = pick(detail, 10, 16, 28, 40),
    [cx, cz, a, b, t] = [91, 7.8, 21.2, 12.4, 0.13];
  const P = (r, i) => {
    const q = (2 * Math.PI * i) / n,
      [x, z] = [Math.cos(q) * a * r, Math.sin(q) * b * r];
    return [cx + x * Math.cos(t) - z * Math.sin(t), ROOF - 0.1 + 5.1 * Math.sqrt(Math.max(0, 1 - r * r * 0.985)), cz + x * Math.sin(t) + z * Math.cos(t)];
  };
  for (let k = 0; k + 1 < rings.length; k++) for (const i of range(n)) {
    const x = Math.cos((2 * Math.PI * (i + 0.5)) / n) * (rings[k] + rings[k + 1]) / 2,
      blue = x < -0.3 + (((i * 7 + k * 3) % 5) - 2) * 0.06,
      hole = detail > 2 && k > 2 && k < 5 && (i * 3 + k * 5) % 17 === 0,
      pts = rings[k + 1] ? [P(rings[k], i), P(rings[k], i + 1), P(rings[k + 1], i + 1), P(rings[k + 1], i)] : [P(rings[k], i), P(rings[k], i + 1), P(0, 0)];
    face(out, blue || hole ? 'glass' : 'roof', pts, UP, blue ? BLUE : hole ? DARK : WHITE);
  }
  if (detail > 1) sweep(out, 'metal', range(n).map((i) => { const p = P(1.015, i); return [p[0], p[2]]; }), [[0, ROOF], [0.25, ROOF + 0.05], [0.25, ROOF + 0.5], [0, ROOF + 0.6]], BROWN);
}

/** The gallery, its stilts and its roof. */
function gallery(out, detail) {
  extrude(out, 'metal', GALLERY, UNDER, ROOF, BROWN, { topSlot: 'roof', topColor: PINK, bottom: true, bottomColor: RUST });
  extrude(out, 'metal', GALLERY.map(([x, z]) => [27 + (x - 27) * 0.985, 5 + (z - 5) * 0.86]), UNDER - 0.9, UNDER + 0.1, RUST, { bottom: true, top: false });
  if (detail) {
    sweep(out, 'metal', GALLERY, [[0, UNDER - 0.1], [0.12, UNDER - 0.1], [0.12, 11], [0, 11.02]], RUST);
    sweep(out, 'metal', GALLERY, [[0, 20.4], [0.2, 20.5], [0.2, ROOF + 0.35], [-0.5, ROOF + 0.35], [-0.5, ROOF]], BLADE);
  }
  riverSide(out, detail);
  streetSide(out, detail);
  // Raised west end; its painted roof is left plain.
  const west = [[-62, -3], [-33, -8], [-25.5, 15], [-54.5, 24.6]];
  extrude(out, 'metal', west, ROOF - 0.2, 25.2, BROWN, { topSlot: 'roof', topColor: WHITE });
  if (detail) sweep(out, 'metal', west, [[0, 24.6], [0.25, 24.7], [0.25, 25.6], [-0.35, 25.6], [-0.35, 25.2]], GREY);
  if (detail > 1) {
    const E = wallFace(west[2], west[1]);
    flat(out, 'glass', E, 0.8, E.length - 0.8, ROOF + 0.4, 24.4, 0.05, DARK);
    for (const i of range(12)) flat(out, 'metal', E, 1.2 + i * 2, 1.35 + i * 2, ROOF + 0.4, 24.4, 0.1, GREY);
  }
  // Below the deck: entrance hall, round store of instruments, piers and steel stilts.
  extrude(out, detail ? 'glass' : 'metal', [[-58, 0], [-32, -5], [-27, 12], [-51, 21]], -1.2, UNDER, DARK, { top: false });
  lathe(out, 'glass', [-14, 1.5], [[-1.2, 8, 8], [UNDER, 8, 8]], pick(detail, 6, 10, 20, 32), rgb('55605f'));
  extrude(out, 'concrete', [[99, 5], [112, 6.4], [110.6, 20], [97.6, 17.5]], -1.2, UNDER, BROWN, { top: false });
  lathe(out, 'metal', [58, 1], [[-1.2, 5.2, 3.4], [UNDER, 5.2, 3.4]], pick(detail, 6, 10, 18, 28), rgb('5a4438'));
  if (detail) {
    for (const [i, [x, z]] of [[8, -10], [8, 9], [22, -11], [21, 6], [35, -10], [34, 4], [46, -8.5], [44, 9.6], [68, -7], [70, 13], [82, -5], [82, 15], [92, -3.4], [92, 17], [30, -3], [76, 4]].entries()) {
      const r = i % 3 ? 0.5 : 0.75;
      lathe(out, 'metal', [x, z], [[-1.2, r, r], [UNDER, r, r]], pick(detail, 4, 4, 8, 14), i % 4 === 2 ? WHITE : RUST);
    }
    // Ledge and stair wall at the east end.
    extrude(out, 'concrete', [[117.2, 27.4], [119.6, 0.6], [123, 0.9], [120.6, 27.8]], -1.2, 9.4, EDGE);
  }
  dome(out, detail);
  if (!detail) return;
  // Roof: rim path, slot, plant.
  const boxOn = (x0, z0, x1, z1, h, c) => block(out, 'metal', x0, z0, x1, z1, ROOF - 0.1, ROOF + h, c);
  boxOn(-14, 6, -9, 12, 2.6, RUST);
  boxOn(21, -9, 28, -6.4, 1.6, RUST);
  if (detail < 2) return;
  const rim = offset(GALLERY, -1.7);
  for (let i = 0; i < GALLERY.length; i++) {
    const [a, b, c, d] = [GALLERY[i], GALLERY[(i + 1) % GALLERY.length], rim[(i + 1) % GALLERY.length], rim[i]];
    face(out, 'roof', [a, b, c, d].map(([x, z]) => [x, ROOF + 0.03, z]), UP, EDGE);
  }
  const strip = (x0, z0, x1, z1, w, c, y = 0.05) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      [ux, uz] = [(-(z1 - z0) / L) * w, ((x1 - x0) / L) * w];
    face(out, 'roof', [[x0 - ux, ROOF + y, z0 - uz], [x1 - ux, ROOF + y, z1 - uz], [x1 + ux, ROOF + y, z1 + uz], [x0 + ux, ROOF + y, z0 + uz]], UP, c);
  };
  strip(-9, -5, 25, 0, 0.35, BROWN);
  strip(47.5, -9, 45.5, 3, 0.35, BROWN);
  if (detail < 3) return;
  // Crazy paving of the terrace, drawn as a wandering net of joints.
  const node = (i, j) => [-20 + i * 6.6 + (((i * 5 + j * 11) % 7) - 3) * 0.6, -11 + j * 4.6 + (((i * 7 + j * 3) % 5) - 2) * 0.7 + (i > 3 && j > 3 ? -2 : 0)];
  const inside = ([x, z]) => z < 15.2 - x * 0.18 && z > -12.6 && x < 55;
  for (const i of range(12)) for (const j of range(6)) {
    const p = node(i, j);
    for (const q of [node(i + 1, j), node(i, j + 1)]) if (inside(p) && inside(q)) strip(...p, ...q, 0.06, EDGE, 0.02);
  }
  for (const i of range(16)) {
    const [x, z] = [58 + (i % 5) * 2.6, -5 + Math.floor(i / 5) * 4 + (i % 2)];
    block(out, 'metal', x - 0.5, z - 0.5, x + 0.5, z + 0.5, ROOF + 0.65, ROOF + 0.75, i % 3 ? BROWN : WHITE, { bottom: true });
    abox(out, 'metal', [x - 0.06, ROOF, z - 0.06], [x + 0.06, ROOF + 0.7, z + 0.06], STEEL);
  }
}

/** The buildings at the west end, joined to the old houses of the Avenue de La Bourdonnais. */
function westGroup(out, detail) {
  const fingers = [[-85.8, 1.9], [-77.9, -0.4], [-62, -4.4], [-54.5, 24.6], [-54, 28], [-69.4, 29], [-70.7, 25.5], [-76.3, 27.6], [-77.4, 24.4], [-74.5, 23.4], [-76.7, 16.3], [-79.5, 17.4], [-82, 12], [-79, 10.9], [-80.6, 6.2], [-83.7, 7.2]];
  welled(out, 'concrete', fingers, detail ? [[[-76, 3], [-63.4, -0.6], [-62, 4.2], [-74.6, 7.8]], [[-73.4, 12], [-60.8, 8.4], [-58.8, 15.2], [-71.4, 18.8]], [[-69.6, 21.6], [-58, 18.3], [-57.2, 21.2], [-68.8, 24.5]]] : [], 25.1, 13, STONE, GREY, MINT);
  welled(out, 'concrete', [[-92.9, -18.2], [-61.7, -25.6], [-58.7, -17.4], [-70.4, -12.4], [-86.2, -10.3], [-87.7, -14.4], [-90.9, -13.2]], detail ? [[[-85, -17.2], [-66, -21.7], [-65, -18.6], [-84, -14.1]]] : [], 24.6, 13, STONE, GREY, MINT);
  // Branly building: plants on the front to the quay.
  const quay = [[-53.8, -38.3], [-59.5, -41.8], [-62.6, -43], [-76.3, -41.6], [-87.5, -38.4], [-98.7, -34.6]],
    plan = [...quay, [-96.4, -28], [-94, -22], [-84, -26]];
  extrude(out, 'green', plan, -1.2, 20.6, LEAF, { topSlot: 'roof', topColor: GREY });
  extrude(out, 'metal', [[-94, -35], [-72.5, -39], [-71.3, -34], [-92, -27.8]], 20.4, 23.6, GREY, { topSlot: 'roof', topColor: GREY });
  for (let i = 0; i + 1 < quay.length; i++) {
    const F = wallFace(quay[i], quay[i + 1]);
    if (!detail || F.length < 4) continue;
    const n = Math.max(1, Math.round(F.length / 4.4));
    for (const k of range(n)) for (const j of range(4)) {
      const u = ((k + 0.5) * F.length) / n,
        y = 0.6 + j * 5;
      if (detail < 2) { flat(out, 'glass', F, u - 1.2, u + 1.2, y, y + 3.6, 0.05, DARK); continue; }
      stud(out, 'metal', F, u - 1.35, u + 1.35, y - 0.12, y + 3.9, 0, 0.18, BROWN, { bottom: true });
      for (const [a, b] of [[-1.22, -0.05], [0.05, 1.22]]) for (const h of [0, 1.92]) flat(out, 'glass', F, u + a, u + b, y + h, y + h + 1.8, 0.21, rgb('5f7886'));
    }
    if (detail > 2) for (const k of range(Math.round(F.length * 3.2))) {
      const u = 0.4 + (((k * 0.6180339) % 1) * (F.length - 0.8)),
        y = 0.5 + ((k * 0.754877) % 1) * 19.4,
        r = 0.45 + (k % 4) * 0.14,
        d = 0.24 + (k % 3) * 0.06;
      const at = (((u / F.length) * n) % 1) - 0.5;
      if (Math.abs(at) < 0.34 && (y - 0.6) % 5 < 4.3) continue;
      fan(out, 'green', range(5).map((q) => F.P(u + Math.cos(q * 1.2566 + k) * r, y + Math.sin(q * 1.2566 + k) * r * 0.8, d)), k % 2 ? LEAF2 : rgb('47602f'));
    }
  }
  // Universite building: long concrete block, rows of windows.
  const uni = [[-57.4, 41.6], [-8.4, 48.2], [-8.4, 56], [-62.7, 56.5], [-67, 43.8]];
  extrude(out, 'concrete', uni, -1.2, 21.1, STONE, { topSlot: 'roof', topColor: GREY });
  extrude(out, 'concrete', [[-57.4, 41.8], [-54, 42.4], [-53.6, 56.2], [-62.6, 56.3], [-66.6, 44]], 20.9, 23.7, STONE, { topSlot: 'roof', topColor: GREY });
  if (detail) for (const [F, n] of [[wallFace(uni[3], uni[2]), 18], [wallFace(uni[1], uni[0]), 16], [wallFace(uni[2], uni[1]), 2]]) for (const j of range(6)) {
    const y = 1 + j * 3.4;
    if (detail < 2) { flat(out, 'glass', F, 0.8, F.length - 0.8, y, y + 1.8, 0.05, DARK); continue; }
    for (const k of range(n)) {
      const w = F.length / n,
        u = (k + 0.5) * w;
      flat(out, 'glass', F, u - w * 0.36, u + w * 0.36, y, y + 2, 0.05, rgb('5b6a72'));
      if (detail > 2) { stud(out, 'metal', F, u - w * 0.4, u + w * 0.4, y - 0.12, y, 0, 0.2, WHITE, { bottom: true }); flat(out, 'metal', F, u - 0.05, u + 0.05, y, y + 2, 0.09, WHITE); }
    }
  }
  // Crescent of the theatre foyer.
  const bow = [[-1.8, 20.8], [-7.7, 28.7], [-12.4, 32.8], [-20.2, 37], [-25.6, 38.2], [-31.7, 38.6], [-36.7, 36.8], [-41.9, 31.6], [-46, 24.6]];
  extrude(out, 'glass', [...bow, [-30, 16], [-8, 14]], -1.2, 8.3, DARK, { top: false });
  extrude(out, 'metal', [...bow, [-30, 20], [-8, 16.6]], 7.6, 8.8, WHITE, { topSlot: 'roof', topColor: GREY, bottom: true });
  if (detail) {
    sweep(out, 'metal', bow, [[0, 7.4], [0.9, 7.6], [0.9, 9.1], [-1.2, 9.3], [-1.2, 8.8]], WHITE, { closed: false });
    for (const [x, z, w, d] of [[-27, 26, 2, 7], [-15, 23.6, 5, 2]]) block(out, 'metal', x - w, z - d / 2, x + w, z + d / 2, 8.7, 10.6, RUST);
    extrude(out, 'metal', [[-62.4, 29.6], [-58.6, 28.6], [-55.6, 41.9], [-59.4, 42.4]], 11, 14.4, RUST, { bottom: true });
  }
  if (detail > 1) for (let i = 0; i + 1 < bow.length; i++) {
    const F = wallFace(bow[i + 1], bow[i]);
    for (const k of range(3)) flat(out, 'metal', F, ((k + 0.5) * F.length) / 3 - 0.06, ((k + 0.5) * F.length) / 3 + 0.06, 0, 7.5, 0.06, STEEL);
  }
}

/** Posts, struts and rails of the twelve-metre glass screen on the quay. */
function quayScreen(out, detail) {
  if (!detail) return;
  const line = [[-53, -46], [-40, -51], [-22, -54.6], [-5, -57.3], [18, -58.8], [40, -59.2], [68, -59], [95, -58], [110, -55.6], [120, -53], [131, -49.6]];
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i + 1], line[i]),
      n = Math.max(1, Math.round(F.length / (detail > 1 ? 6 : 12)));
    for (const k of range(n)) {
      const u = (k * F.length) / n;
      fbox(out, 'metal', F, u - 0.12, u + 0.12, -1.2, 12, -0.2, 0.05, STEEL);
      if (detail > 1) beam(out, 'metal', F.P(u, -0.5, -3.4), F.P(u, 8, -0.2), 0.16, 0.16, STEEL);
    }
    for (const y of detail > 1 ? [0.4, 3.3, 6.2, 9.1, 11.9] : [6, 11.8]) fbox(out, 'metal', F, 0, F.length, y - 0.06, y + 0.06, -0.12, 0, STEEL, { bottom: true });
  }
}

function build(out, detail) {
  gallery(out, detail);
  westGroup(out, detail);
  quayScreen(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['concrete', 'green', 'metal', 'roof', 'glass'] });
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
