/**
 * The Baptistery of Saint John, Florence: an octagon of white marble striped and framed in dark green
 * serpentine from Prato (11th to 13th century). A ground storey of panels between pilasters, a storey of
 * blind arches with one window each, a low attic, then a white marble pyramid with its lantern and gilded
 * ball. The square scarsella stands on the west; the doors are on the east (Ghiberti's gilded Gates of
 * Paradise, the marble Baptism of Christ above them), north and south.
 *
 * Frame (footprint.json): the middle of the octagon at the origin, +Z to the cathedral (east), +X to the
 * north. Y = 0 is the paving. The plan is the mapped outline; heights and the pattern were measured in
 * photographs through cameras solved from the octagon's own corners. On each of the eight faces u runs along
 * the wall and d is the distance from the middle. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.8 },
  green: { slot: 'trim', graph: 'stone_marble', roughness: 0.7 },
  slab: { slot: 'roof', graph: 'stone_marble', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.55, metallic: 0.2 },
  gilt: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.36, metallic: 0.35 },
};

const WHITE = rgb('dcd6ca'),
  CREAM = rgb('d6c9b3'),
  TAN = rgb('c9b190'),
  WARM = rgb('d2c0a4'),
  BLUISH = rgb('c5c6c8'),
  AGED = rgb('b9ad99'),
  LEDGE = rgb('8f8472'),
  GREEN = rgb('35443d'),
  DARK = rgb('27332f'),
  SLATE = rgb('5a6470'),
  ROOF = rgb('d3d0ca'),
  VOID = rgb('1b1f22'),
  LEAD = rgb('4d5852'),
  IRON = rgb('2f2c29'),
  BRONZE = rgb('4a4136'),
  DOOR = rgb('2c2723'),
  GOLD = rgb('c69a3c'),
  RUBBED = rgb('dcb45a'),
  PORPHYRY = rgb('4c2d2e'),
  STATUE = rgb('cdbd9f');

const LOW = -1.4;
const T = Math.SQRT2 - 1; // half a side for each metre of apothem
const WALL = 16.5; // apothems: the walls, the arcade before them, the corner piers, the attic
const ARC = 16.95;
const PIER = 17.1;
const ATTIC = 16.25;
const IN = 5.88; // inner edge of the corner piers
const FLOOR = 7.45; // top of the ground storey's cornice
const SPRING = 13.65;
const CORNICE = 17.37;
const EAVE = 24.1;
const PEAK = 36.3; // the lantern's platform
const OVER = ['marble', 'slab', 'green', 'gilt', 'bronze', 'glass'];

/** The eight faces, from the east round by the north; +u is to the right for someone looking at it. */
const FACES = Array.from({ length: 8 }, (_, k) => {
  const a = (k * Math.PI) / 4;
  return Object.assign(facade([0, 0], [Math.cos(a), -Math.sin(a)]), { k, door: k === 0 || k === 2 || k === 6, west: k === 4 });
});
// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((v, i) => v - b[i]);
/** A polygon turned to look along dir. */
function facing(out, slot, points, dir, color) {
  const n = cross(less(points[1], points[0]), less(points[2], points[0]));
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}
/** An arched opening's outline: foot, head, foot. */
function arch(u, half, low, spring, steps, rise = 1) {
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y * rise]), [u + half, low]];
}
/** A wall panel u0..u1, y0..y1 with an arched hole. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1),
    [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-3) quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
/** The inside faces of a hole between two depths. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** A flat band between two outlines, b outside a, with its outer edge. */
function band(out, slot, F, a, b, d, color, back) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), color);
    if (back !== undefined)
      quad4(out, slot, F.P(...b[i], back), F.P(...b[i], d), F.P(...b[i + 1], d), F.P(...b[i + 1], back), color);
  }
}
const pane = (out, slot, F, hole, d, color) => fan(out, slot, hole.map(([u, y]) => F.P(u, y, d)).reverse(), color);

/** A stone figure of height h: robe, shoulders, head and arms. */
function figure(out, slot, x, y, z, h, color, { n = 8, arm = 1, turn = 0, lift = 0.1, wide = 1 } = {}) {
  const r = h * 0.15 * wide;
  if (n < 7) {
    lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.72, r, r * 0.8], [y + h * 0.86, r * 0.4, r * 0.4], [y + h, r * 0.3, r * 0.3]], Math.min(n, 5), color, { rotation: turn });
    return;
  }
  lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.1], [y + h * 0.3, r * 0.95, r * 0.85], [y + h * 0.52, r * 0.74, r * 0.66], [y + h * 0.7, r * 1.02, r * 0.72], [y + h * 0.82, r * 0.7, r * 0.5], [y + h * 0.87, r * 0.3, r * 0.3]], n, color, { rotation: turn });
  sphere(out, slot, [x, y + h * 0.93, z], [h * 0.064, h * 0.075, h * 0.064], color, 6, 4);
  if (!arm) return;
  const c = Math.cos(turn),
    s = Math.sin(turn);
  beam(out, slot, [x + c * r * 0.6, y + h * 0.74, z + s * r * 0.6], [x + c * r * 2, y + h * (0.74 + lift), z + s * r * 2], r * 0.4, r * 0.4, color);
  beam(out, slot, [x - c * r * 0.6, y + h * 0.75, z - s * r * 0.6], [x - c * r * 1.5, y + h * 0.5, z - s * r * 1.5 + r * 0.4], r * 0.4, r * 0.4, color);
}

/** A closed block from eight corners: the four below, then the four above in the same order. */
function brick(out, slot, p, color, bottom = false) {
  const mid = [0, 1, 2].map((i) => p.reduce((t, q) => t + q[i], 0) / 8);
  for (const f of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], ...(bottom ? [[0, 1, 2, 3]] : [])]) {
    const q = f.map((i) => p[i]);
    facing(out, slot, q, [0, 1, 2].map((i) => q.reduce((t, c) => t + c[i], 0) / 4 - mid[i]), color);
  }
}
/** A limb swept along points [x, y, half breadth across z, half depth] in the plane z = side. */
function limb(out, slot, path, n, color, side = 0) {
  const rings = path.map(([x, y, w, d], i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return Array.from({ length: n }, (_, j) => {
      const q = ((j + 0.5) / n) * Math.PI * 2,
        c = Math.cos(q) * d;
      return [x - t[1] * c, y + t[0] * c, side + Math.sin(q) * w];
    });
  });
  const mid = (r) => [0, 1, 2].map((i) => r.reduce((t, p) => t + p[i], 0) / n);
  for (let i = 0; i + 1 < rings.length; i++) {
    const [A, B] = [rings[i], rings[i + 1]],
      m = mid([...A, ...B].slice(0, 2 * n)).map((v) => v / 2);
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n,
        q = [A[j], A[k], B[k], B[j]],
        dir = [0, 1, 2].map((v) => (q[0][v] + q[1][v] + q[2][v] + q[3][v]) / 4 - m[v]);
      facing(out, slot, [q[0], q[1], q[2]], dir, color);
      facing(out, slot, [q[0], q[2], q[3]], dir, color);
    }
  }
  for (const [r, o] of [[rings[0], rings[1]], [rings.at(-1), rings.at(-2)]]) facing(out, slot, r, less(mid(r), mid(o)), color);
}
/** A horse of life size, 1.6 m at the withers, walking along +x; `raised` lifts one foreleg. */
function horse(out, slot, n, color, { raised = 1, rider = false, mane = true } = {}) {
  limb(out, slot, [[-0.8, 1.12, 0.2, 0.26], [-0.55, 1.2, 0.32, 0.36], [-0.1, 1.14, 0.31, 0.34], [0.35, 1.16, 0.3, 0.37], [0.68, 1.26, 0.2, 0.3]], n, color);
  limb(out, slot, [[0.45, 1.25, 0.18, 0.32], [0.82, 1.65, 0.13, 0.23], [0.98, 1.98, 0.1, 0.16]], n, color);
  limb(out, slot, [[0.88, 2.05, 0.1, 0.12], [1.12, 1.96, 0.105, 0.14], [1.48, 1.66, 0.06, 0.08]], n, color);
  const m = Math.max(3, n - 2);
  for (const s of [-1, 1]) {
    limb(out, slot, [[-0.6, 1.15, 0.13, 0.22], [-0.55 - s * 0.05, 0.74, 0.09, 0.12], [-0.76 - s * 0.08, 0.5, 0.055, 0.07], [-0.7 - s * 0.1, 0.08, 0.05, 0.06], [-0.62 - s * 0.1, 0, 0.08, 0.09]], m, color, s * 0.18);
    if (raised && s > 0) limb(out, slot, [[0.5, 1.05, 0.12, 0.17], [0.86, 0.88, 0.07, 0.09], [0.84, 0.5, 0.05, 0.055], [0.72, 0.4, 0.07, 0.07]], m, color, s * 0.17);
    else limb(out, slot, [[0.48, 1.05, 0.12, 0.17], [0.52, 0.56, 0.065, 0.075], [0.5, 0.1, 0.045, 0.05], [0.55, 0, 0.07, 0.08]], m, color, s * 0.17);
    facing(out, slot, [[0.86, 2.12, s * 0.07], [0.96, 2.12, s * 0.03], [0.94, 2.3, s * 0.07]], [0.3, 0, s], color);
  }
  limb(out, slot, [[-0.82, 1.32, 0.05, 0.06], [-1.06, 1.02, 0.09, 0.1], [-1.08, 0.42, 0.05, 0.05]], m, color);
  if (mane) limb(out, slot, [[0.28, 1.56, 0.04, 0.09], [0.62, 1.88, 0.05, 0.12], [0.8, 2.2, 0.04, 0.08]], 4, color);
  if (!rider) return;
  limb(out, slot, [[-0.06, 1.42, 0.24, 0.22], [-0.02, 1.7, 0.19, 0.15], [0, 2, 0.26, 0.17], [0.02, 2.14, 0.09, 0.09]], n, color);
  sphere(out, slot, [0.04, 2.27, 0], [0.12, 0.15, 0.11], color, Math.max(5, n), 4);
  for (const s of [-1, 1]) {
    limb(out, slot, [[0.02, 1.48, 0.1, 0.13], [0.32, 1.2, 0.08, 0.1], [0.16, 0.75, 0.06, 0.07], [0.34, 0.66, 0.05, 0.05]], m, color, s * 0.36);
    limb(out, slot, s > 0 ? [[0, 1.98, 0.08, 0.09], [0.1, 1.7, 0.07, 0.07], [0.42, 1.78, 0.05, 0.05]] : [[0, 1.98, 0.08, 0.09], [0.08, 1.68, 0.07, 0.07], [0.4, 1.6, 0.05, 0.05]], m, color, s * 0.31);
  }
}
// ------------------------------------------------------------------------------ the octagon

const dice = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const shade = (c, k) => c.map((v, i) => (i < 3 ? v * k : v));
/** A field of white marble in its own tone. */
const TONES = [WHITE, CREAM, WHITE, BLUISH, WHITE, WARM, CREAM, WHITE];
const tone = (i) => shade(TONES[Math.floor(dice(i) * 7.99)], 0.93 + 0.12 * dice(i + 0.4));

/** Rows of [height, apothem] turned round the octagon. */
const ring = (out, slot, rows, color, capTop = false) =>
  lathe(out, slot, [0, 0], rows.map(([y, a]) => [y, a / Math.cos(Math.PI / 8), a / Math.cos(Math.PI / 8)]), 8, color, { capTop, rotation: Math.PI / 8 });

/** A block round the corner between face k and the next, from `u` on either face, its front at apothem a. */
function corner(out, slot, k, y, Y, a, back, u, color, { top = false, bottom = false, sides = true } = {}) {
  const [F, G] = [FACES[k], FACES[(k + 1) % 8]];
  flat(out, slot, F, u, a * T, y, Y, a, color);
  flat(out, slot, G, -a * T, -u, y, Y, a, color);
  if (sides) {
    quad4(out, slot, F.P(u, y, back), F.P(u, y, a), F.P(u, Y, a), F.P(u, Y, back), color);
    quad4(out, slot, G.P(-u, y, a), G.P(-u, y, back), G.P(-u, Y, back), G.P(-u, Y, a), color);
  }
  for (const [h, dir, on] of [[Y, 1, top], [y, -1, bottom]]) {
    if (!on) continue;
    facing(out, slot, [F.P(u, h, back), F.P(u, h, a), F.P(a * T, h, a), F.P(back * T, h, back)], [0, dir, 0], color);
    facing(out, slot, [G.P(-u, h, back), G.P(-u, h, a), G.P(-a * T, h, a), G.P(-back * T, h, back)], [0, dir, 0], color);
  }
}
/** The axes of the columns on a face, and the two breaks of the entablature over them. */
const axis = (F) => (F.door ? 2.72 : 2.14);
/** A moulding round the building that breaks forward over the piers and columns. */
function belt(out, slot, y, Y, a, color, { pier = 0.52, post = 0.3, wide = 0.46, detail = 3 } = {}) {
  ring(out, slot, [[y, a - 0.2], [y, a], [Y, a], [Y, a - 0.2]], color);
  for (let k = 0; k < 8; k++) corner(out, slot, k, y, Y, a + pier, a - 0.1, IN - 0.04 - (a - WALL) * 0.3, color, { top: true, bottom: true });
  if (detail < 2) return;
  for (const F of FACES) {
    if (F.west) continue;
    if (F.door && wide) fbox(out, slot, F, -axis(F) - wide, axis(F) + wide, y, Y, a - 0.1, a + post + 0.2, color, { bottom: true });
    else for (const s of [-1, 1]) fbox(out, slot, F, s * axis(F) - wide, s * axis(F) + wide, y, Y, a - 0.1, a + post, color, { bottom: true });
  }
}

/** Walls, corner piers in their stripes, cornices, attic wall: everything that goes all round. */
function body(out, detail) {
  if (!detail) {
    ring(out, 'marble', [[LOW, PIER], [6.36, PIER]], WHITE);
    ring(out, 'green', [[6.36, PIER], [6.75, PIER]], GREEN);
    ring(out, 'marble', [[6.75, PIER], [FLOOR, PIER], [FLOOR, ARC], [16.3, ARC]], WHITE);
    ring(out, 'green', [[16.3, ARC], [CORNICE, ARC]], shade(BLUISH, 0.72));
    for (let k = 0; k < 8; k++) for (const [y, Y, a] of [[LOW, 6.36, PIER], [FLOOR, 13.5, ARC]]) corner(out, 'marble', k, y, Y, a + 0.04, WALL, IN, shade(BLUISH, 0.66), { sides: false });
  } else {
    ring(out, 'marble', [[LOW, 17.25], [0.12, 17.25], [0.12, 16.95], [0.5, 16.85], [0.62, WALL], [6.4, WALL]], WHITE);
    if (detail > 1) ring(out, 'marble', [[FLOOR - 0.05, WALL + 0.05], [8.2, WALL + 0.05], [8.2, WALL], [SPRING + 2.7, WALL]], WHITE);
    else ring(out, 'marble', [[FLOOR - 0.05, WALL], [FLOOR - 0.05, ARC], [16.26, ARC]], WHITE);
    for (let k = 0; k < 8; k++) {
      // Dark and white courses in turn, eight dark ones on either storey.
      const color = (i) => shade(GREEN, 0.86 + 0.34 * dice(i + k * 31)),
        pale = (i) => shade(WHITE, 0.95 + 0.08 * dice(i + k * 17));
      const sides = detail > 2;
      if (detail > 1) {
        corner(out, 'marble', k, LOW, 0.24, PIER + 0.14, WALL, IN - 0.1, WHITE, { top: true });
        for (let i = 0; i < 8; i++) {
          const y = i ? 0.16 + i * 0.737 : 0.24;
          corner(out, 'green', k, y, 0.5 + i * 0.737, PIER, WALL, IN, color(i));
          corner(out, 'marble', k, 0.5 + i * 0.737, i < 7 ? 0.897 + i * 0.737 : 6.4, PIER, WALL, IN, pale(i));
        }
        for (let i = 0; i < 8; i++) {
          corner(out, 'marble', k, i ? 7.525 + i * 0.655 : FLOOR - 0.03, 7.86 + i * 0.655, PIER, WALL, IN, pale(i + 9), { sides });
          corner(out, 'green', k, 7.86 + i * 0.655, 8.18 + i * 0.655, PIER, WALL, IN, color(i + 9), { sides });
        }
        if (!sides) corner(out, 'marble', k, FLOOR - 0.03, 12.8, PIER - 0.03, WALL, IN, BLUISH);
        corner(out, 'marble', k, 12.765, 13.3, PIER, WALL, IN, WHITE);
        corner(out, 'green', k, 13.28, 13.4, PIER + 0.08, WALL, IN - 0.06, DARK, { bottom: true });
        corner(out, 'green', k, 13.4, 13.54, PIER + 0.16, WALL, IN - 0.12, DARK, { top: true, bottom: true });
      } else {
        for (const [y, n, step] of [[LOW, 0, 0], [0.5, 3, 1.96], [FLOOR, 3, 1.95]]) {
          if (!n) corner(out, 'marble', k, y, 6.4, PIER, WALL, IN, shade(WHITE, 0.86));
          for (let i = 0; i < n; i++) {
            corner(out, 'green', k, y + i * step, y + (i + 0.45) * step, PIER + 0.03, WALL, IN, GREEN, { sides });
            if (y > 1) corner(out, 'marble', k, y + (i + 0.45) * step, y + (i + 1) * step, PIER + 0.03, WALL, IN, WHITE, { sides });
          }
        }
        corner(out, 'green', k, 13.3, 13.54, PIER + 0.12, WALL, IN - 0.1, DARK, { top: true });
      }
    }
    // Entablature of the ground storey.
    if (detail > 2) {
      belt(out, 'green', 6.36, 6.5, WALL + 0.08, DARK);
      belt(out, 'green', 6.49, 6.62, WALL + 0.14, GREEN);
      belt(out, 'green', 6.61, 6.74, WALL + 0.22, DARK);
      belt(out, 'marble', 6.73, 7.18, WALL + 0.06, WHITE);
      belt(out, 'marble', 7.16, 7.32, WALL + 0.18, AGED);
      belt(out, 'marble', 7.3, FLOOR, WALL + 0.3, WHITE);
    } else {
      belt(out, 'green', 6.36, 6.74, WALL + 0.18, DARK, { detail });
      belt(out, 'marble', 6.72, FLOOR, WALL + 0.24, WHITE, { detail });
    }
    // Entablature over the arches.
    ring(out, 'green', [[16.24, ARC], [16.24, ARC + 0.03], [16.46, ARC + 0.03]], GREEN);
    if (detail > 2) {
      for (let i = 0; i < 3; i++) ring(out, 'marble', [[16.46 + i * 0.22, ARC + 0.03 + i * 0.035], [16.68 + i * 0.22, ARC + 0.03 + i * 0.035], [16.68 + i * 0.22, ARC + 0.065 + i * 0.035]], i % 2 ? BLUISH : WHITE);
      ring(out, 'green', [[17.12, ARC + 0.135], [CORNICE, ARC + 0.135]], GREEN);
    } else {
      ring(out, 'marble', [[16.46, ARC + 0.03], [17.12, ARC + 0.1]], WHITE);
      ring(out, 'green', [[17.12, ARC + 0.1], [CORNICE, ARC + 0.1]], GREEN);
    }
  }
  // The deep cornice, the sloping ledge behind it, and the attic with the cornice at the eaves.
  if (detail > 1) {
    ring(out, 'marble', [[CORNICE, ARC], [CORNICE, 17.18], [17.44, 17.24], [17.44, 17.3], [17.52, 17.34], [17.52, 17.42], [17.62, 17.42]], AGED);
    ring(out, 'slab', [[17.62, 17.42], [18.3, ATTIC + 0.12]], LEDGE);
    ring(out, 'marble', [[18.3, ATTIC + 0.12], [18.56, ATTIC + 0.12], [18.56, ATTIC]], AGED);
    ring(out, 'green', [[18.56, ATTIC], [18.68, ATTIC]], GREEN);
    ring(out, 'marble', [[18.68, ATTIC], [23.32, ATTIC]], WHITE);
    ring(out, 'marble', [[23.3, ATTIC], [23.3, ATTIC + 0.16], [23.42, ATTIC + 0.2], [23.42, ATTIC + 0.34], [23.6, ATTIC + 0.4], [23.6, 16.86], [23.76, 16.92], [23.76, 16.98], [EAVE, 16.98]], AGED);
    ring(out, 'marble', [[23.8, 16.99], [24.06, 16.99]], WHITE);
  } else {
    ring(out, 'marble', [[CORNICE, ARC], [CORNICE, 17.38], [17.62, 17.42]], AGED);
    ring(out, 'slab', [[17.62, 17.42], [18.4, ATTIC]], LEDGE);
    ring(out, 'marble', [[18.4, ATTIC], [22.7, ATTIC]], WHITE);
    if (detail) ring(out, 'marble', [[22.7, ATTIC], [23.3, ATTIC]], shade(BLUISH, 0.7));
    ring(out, 'marble', [[detail ? 23.3 : 22.7, ATTIC], [23.45, 16.9], [EAVE, 16.98]], detail ? AGED : shade(BLUISH, 0.82));
  }
}

// ------------------------------------------------------------------------------ the ground storey

/** A capital with two rows of leaves on a flat pilaster, y to Y. */
function capital(out, detail, F, u, y, Y, half, d, D, color, slot = 'marble') {
  const h = Y - y;
  fbox(out, slot, F, u - half * 0.96, u + half * 0.96, y, Y - h * 0.16, d, D, color, { bottom: true });
  fbox(out, slot, F, u - half * 1.3, u + half * 1.3, Y - h * 0.18, Y, d, D + half * 0.36, color, { bottom: true });
  if (detail < 3) return;
  for (const [n, a, b, q] of [[3, 0.02, 0.4, 0.16], [2, 0.3, 0.68, 0.24]])
    for (let i = 0; i < n; i++) {
      const c = u + half * ((2 * (i + 0.5)) / n - 1),
        w = (half * 0.72) / n;
      quad4(out, slot, F.P(c - w, y + h * a, D + 0.01), F.P(c + w, y + h * a, D + 0.01), F.P(c + w, y + h * b, D + half * q), F.P(c - w, y + h * b, D + half * q), shade(color, 1.06));
      quad4(out, slot, F.P(c - w, y + h * b, D + half * q), F.P(c + w, y + h * b, D + half * q), F.P(c + w, y + h * (b + 0.05), D), F.P(c - w, y + h * (b + 0.05), D), shade(color, 0.9));
    }
  for (const s of [-1, 1]) beam(out, slot, F.P(u + s * half * 0.7, y + h * 0.55, D + 0.02), F.P(u + s * half * 1.22, Y - h * 0.26, D + half * 0.3), half * 0.3, half * 0.3, color);
}
/** White fields in a green frame: u..U, y..Y, n fields. */
function fields(out, F, u, U, y, Y, n, d, seed, { rim = 0.17, bar = 0.17 } = {}) {
  flat(out, 'green', F, u, U, y, Y, d, shade(GREEN, 0.9 + 0.2 * dice(seed + 5)));
  const w = (U - u - 2 * rim - (n - 1) * bar) / n;
  for (let i = 0; i < n; i++) flat(out, 'marble', F, u + rim + i * (w + bar), u + rim + i * (w + bar) + w, y + rim, Y - rim, d + 0.025, tone(seed + i * 3.3));
}

function ground(out, detail, F) {
  if (F.west) return;
  const at = axis(F);
  if (F.door) return entrance(out, detail, F, at);
  const bays = [[-IN, -at - 0.42], [-at + 0.42, at - 0.42], [at + 0.42, IN]];
  bays.forEach(([u, U], i) => {
    const s = F.k * 40 + i * 9;
    if (!detail) {
      flat(out, 'green', F, u + 0.1, U - 0.1, 1.3, 6.2, PIER + 0.03, GREEN);
      flat(out, 'marble', F, u + 0.36, U - 0.36, 1.6, 4.2, PIER + 0.06, CREAM);
      flat(out, 'marble', F, u + 0.36, U - 0.36, 4.6, 5.95, PIER + 0.06, WHITE);
      return;
    }
    fields(out, F, u + 0.05, U - 0.05, 1.3, 4.35, 2, WALL + 0.03, s);
    fields(out, F, u + 0.05, U - 0.05, 4.49, 6.16, 3, WALL + 0.03, s + 4);
    if (detail > 1) flat(out, 'green', F, u, U, 0.72, 0.8, WALL + 0.03, GREEN);
  });
  if (!detail) return;
  for (const s of [-1, 1]) {
    const c = s * at;
    if (detail < 2) {
      fbox(out, 'green', F, c - 0.38, c + 0.38, 0.9, 5.65, WALL - 0.05, WALL + 0.26, GREEN);
      fbox(out, 'marble', F, c - 0.44, c + 0.44, 5.65, 6.4, WALL - 0.05, WALL + 0.32, CREAM);
      continue;
    }
    fbox(out, 'marble', F, c - 0.48, c + 0.48, 0.4, 0.74, WALL - 0.05, WALL + 0.44, WHITE);
    fbox(out, 'marble', F, c - 0.43, c + 0.43, 0.72, 0.95, WALL - 0.05, WALL + 0.36, WHITE);
    // Drums of darker and lighter serpentine.
    const n = detail > 2 ? 9 : 2;
    for (let i = 0; i < n; i++) fbox(out, 'green', F, c - 0.38, c + 0.38, 0.93 + (4.72 * i) / n, 0.93 + (4.72 * (i + 1)) / n, WALL - 0.05, WALL + 0.26, shade(GREEN, 0.84 + 0.44 * dice(i + F.k * 7 + s)));
    capital(out, detail, F, c, 5.65, 6.38, 0.38, WALL - 0.05, WALL + 0.28, CREAM);
  }
}

/** Columns, the door in its dark frame, and the panels beside it. */
function entrance(out, detail, F, at) {
  const east = F.k === 0,
    W = detail ? WALL : PIER;
  for (const s of [-1, 1]) {
    // Beside the door: a tall slab, a framed panel, an inlaid field over it.
    const [a, b] = [s * 3.95, s * IN].sort((p, q) => p - q);
    flat(out, 'green', F, a, b, 1.3, 4.3, W + 0.03, GREEN);
    flat(out, 'marble', F, a + 0.34, b - 0.34, 1.6, 3.98, W + 0.055, TAN);
    if (!detail) continue;
    if (detail < 2) flat(out, 'marble', F, a + 0.1, b - 0.1, 4.6, 6.2, WALL + 0.03, BLUISH);
    else inlay(out, detail, F, a, b, s, east);
    const c = F.P(s * at, 0, WALL + 0.42),
      shaft = east ? WHITE : shade(GREEN, 1.5),
      head = east ? shade(GREEN, 1.6) : CREAM;
    if (detail < 2) {
      lathe(out, east ? 'marble' : 'green', [c[0], c[2]], [[0, 0.32, 0.32], [5.68, 0.27, 0.27]], 5, shaft, { capTop: false });
      lathe(out, 'marble', [c[0], c[2]], [[5.66, 0.29, 0.29], [6.4, 0.42, 0.42]], 5, head, { capTop: false });
      continue;
    }
    const n = detail > 2 ? 14 : 7;
    lathe(out, 'marble', [c[0], c[2]], (detail > 2 ? [[LOW, 0.5], [0.34, 0.5], [0.34, 0.44], [0.5, 0.44], [0.56, 0.36]] : [[LOW, 0.5], [0.4, 0.46]]).map(([y, r]) => [y, r, r]), n, WHITE);
    lathe(out, east ? 'marble' : 'green', [c[0], c[2]], (detail > 2 ? [[0.54, 0.31], [5.62, 0.27], [5.62, 0.31], [5.7, 0.31]] : [[0.38, 0.31], [5.7, 0.27]]).map(([y, r]) => [y, r, r]), n, shaft, { capTop: false });
    const leafy = east ? 'green' : 'marble';
    lathe(out, leafy, [c[0], c[2]], (detail > 2 ? [[5.7, 0.27], [5.95, 0.3], [6.02, 0.36], [6.03, 0.29], [6.24, 0.4]] : [[5.7, 0.28], [6.24, 0.4]]).map(([y, r]) => [y, r, r]), n, head, { capTop: false });
    const m = F.P(s * at, 0, WALL + 0.42);
    fbox(out, leafy, F, s * at - 0.42, s * at + 0.42, 6.24, 6.38, WALL, WALL + 0.84, head, { bottom: true });
    if (detail > 2)
      for (let i = 0; i < 8; i++) {
        const q = (i / 8) * Math.PI * 2,
          P = (r, y) => [m[0] + r * Math.cos(q), y, m[2] + r * Math.sin(q)];
        beam(out, leafy, P(0.28, 5.74 + (i % 2) * 0.2), P(0.38, 5.95 + (i % 2) * 0.22), 0.13, 0.05, shade(head, 1.1));
      }
  }
  // The door: dark mouldings stepping in to two leaves.
  const slot = 'bronze';
  if (detail < 2) {
    flat(out, slot, F, -2.05, 2.05, 0.25, 6.3, W + 0.06, DOOR);
    flat(out, east ? 'gilt' : slot, F, -1.45, 1.45, 0.35, 5.32, W + 0.09, east ? GOLD : BRONZE);
    return;
  }
  fbox(out, 'marble', F, -2.34, 2.34, LOW, 0.3, WALL, WALL + 1.05, WHITE);
  frameUp(out, 'marble', F, 2.05, 2.24, 0.3, 6.3, 6.3, WALL, WALL + 0.24, CREAM);
  frameUp(out, slot, F, 1.62, 2.05, 0.3, 5.56, 6.02, WALL, WALL + 0.34, DOOR);
  frameUp(out, slot, F, 1.48, 1.64, 0.3, 5.34, 5.58, WALL, WALL + 0.2, IRON);
  fbox(out, slot, F, -2.16, 2.16, 6, 6.18, WALL, WALL + 0.44, DOOR, { bottom: true });
  fbox(out, slot, F, -2.32, 2.32, 6.16, 6.34, WALL, WALL + 0.58, DOOR, { bottom: true });
  flat(out, slot, F, -1.5, 1.5, 0.3, 5.36, WALL + 0.08, IRON);
  if (detail > 2)
    // Leaves and fruit along the frame.
    for (let i = 0; i < 34; i++) {
      const [u, y] = i < 12 ? [-1.84, 0.6 + i * 0.42] : i < 24 ? [1.84, 0.6 + (i - 12) * 0.42] : [-1.55 + (i - 24) * 0.344, 5.79];
      sphere(out, slot, F.P(u + 0.05 * Math.sin(i * 2.3), y, WALL + 0.34), [0.09, 0.12, 0.09], BRONZE, 5, 3);
    }
  leaves(out, detail, F, east);
  if (!east) return;
  // Two shafts of porphyry, a gift from Pisa, stand chained to the corner piers.
  for (const [u, Y] of [[-5.5, 6.2], [5.5, 5.15]]) {
    const p = F.P(u, 0, WALL + 0.42),
      rows = [[0, 0.37], [0.3, 0.37]];
    for (let i = 1; i < (detail > 2 ? 7 : 3); i++) {
      const y = 0.3 + ((Y - 0.3) * i) / (detail > 2 ? 7 : 3);
      rows.push([y - 0.05, 0.33], [y - 0.05, 0.36], [y + 0.05, 0.36], [y + 0.05, 0.33]);
    }
    lathe(out, 'bronze', [p[0], p[2]], [...rows, [Y, 0.33]].map(([y, r]) => [y, r, r]), detail > 2 ? 12 : 8, PORPHYRY);
  }
}
/** Two uprights and a lintel. */
function frameUp(out, slot, F, u, U, y, Y0, Y, d, D, color) {
  for (const s of [-1, 1]) fbox(out, slot, F, Math.min(s * u, s * U), Math.max(s * u, s * U), y, Y0, d, D, color);
  if (Y > Y0) fbox(out, slot, F, -U, U, Y0, Y, d, D, color, { bottom: true });
}
/** Ghiberti's ten gilded panels, or the twenty-eight quatrefoils of the older doors. */
function leaves(out, detail, F, east) {
  const D = WALL + 0.08;
  for (const s of [-1, 1]) {
    const m = s * 0.74;
    if (east) {
      fbox(out, 'bronze', F, m - 0.7, m + 0.7, 0.36, 5.3, D, D + 0.05, IRON);
      for (let i = 0; i < 5; i++) {
        const y = 0.52 + i * 0.94;
        flat(out, 'gilt', F, m - 0.4, m + 0.4, y, y + 0.8, D + 0.07, i % 2 ? GOLD : RUBBED);
        for (const q of [-1, 1]) flat(out, 'gilt', F, m + q * 0.565 - 0.075, m + q * 0.565 + 0.075, y + 0.02, y + 0.78, D + 0.07, GOLD);
        if (detail < 3) continue;
        // Figures before trees, rocks and porches in low relief.
        for (let j = 0; j < 9; j++) {
          const r = j + i * 11 + s * 50,
            u = m - 0.33 + (0.66 * j) / 8,
            h = 0.2 + 0.16 * dice(r);
          fbox(out, 'gilt', F, u - 0.03, u + 0.035, y + 0.05 + 0.1 * dice(r + 0.2), y + 0.05 + h, D + 0.06, D + 0.1 + 0.05 * dice(r + 0.6), shade(RUBBED, 0.72 + 0.36 * dice(r + 0.8)));
        }
        if (i % 2) for (let j = 0; j < 4; j++) sphere(out, 'gilt', F.P(m - 0.27 + j * 0.18, y + 0.56 + 0.08 * dice(j + i), D + 0.07), [0.1, 0.08, 0.04], shade(GOLD, 0.8), 6, 3);
        else for (let j = 0; j < 3; j++) fbox(out, 'gilt', F, m - 0.3 + j * 0.22, m - 0.14 + j * 0.22, y + 0.42, y + 0.7, D + 0.06, D + 0.1, shade(GOLD, 0.82), { bottom: true });
        for (const q of [-1, 1]) {
          sphere(out, 'gilt', F.P(m + q * 0.565, y + 0.86, D + 0.07), [0.07, 0.07, 0.05], RUBBED, 6, 3);
          fbox(out, 'gilt', F, m + q * 0.565 - 0.03, m + q * 0.565 + 0.03, y + 0.16, y + 0.6, D + 0.06, D + 0.11, RUBBED);
        }
      }
      continue;
    }
    fbox(out, 'bronze', F, m - 0.7, m + 0.7, 0.36, 5.3, D, D + 0.05, DOOR);
    for (let i = 0; i < 7; i++)
      for (const q of [-1, 1]) {
        const y = 0.46 + i * 0.69,
          c = m + q * 0.34;
        flat(out, 'bronze', F, c - 0.28, c + 0.28, y, y + 0.58, D + 0.07, shade(BRONZE, 0.86 + 0.2 * dice(i + q)));
        if (detail < 3) continue;
        for (const [a, b] of [[0, 0.14], [0.14, 0], [0, -0.14], [-0.14, 0]]) fbox(out, 'bronze', F, c + a - 0.09, c + a + 0.09, y + 0.2 + b, y + 0.38 + b, D + 0.06, D + 0.1, shade(BRONZE, 1.16), { bottom: true });
        for (let j = 0; j < 3; j++) fbox(out, 'gilt', F, c - 0.12 + j * 0.09, c - 0.07 + j * 0.09, y + 0.16, y + 0.32 + 0.09 * dice(j + i * 3), D + 0.09, D + 0.13, shade(GOLD, 0.62));
      }
  }
}
/** Lozenges, rounds and squares of green, white and porphyry beside the doors. */
function inlay(out, detail, F, a, b, s, east) {
  const d = WALL + 0.03,
    lozenge = (u, y, r, color, slot = 'green') => fan(out, slot, [F.P(u, y - r, d), F.P(u + r, y, d), F.P(u, y + r, d), F.P(u - r, y, d)], color);
  if (east) {
    const m = (a + b) / 2 - s * 0.1;
    if (s < 0) for (const [u, v] of [[0, 0.24], [0.24, 0], [0, -0.24], [-0.24, 0], [0, 0]]) lozenge(m + u, 5.88 + v, 0.09, u && !v ? GREEN : PORPHYRY, u && !v ? 'green' : 'bronze');
    else {
      flat(out, 'green', F, a + 0.05, b - 0.1, 5.72, 6.12, d, GREEN);
      for (let i = 0; i < 4; i++) fan(out, 'marble', [[0, -0.2], [0.21, 0], [0, 0.2], [-0.21, 0]].map(([u, v]) => F.P(a + 0.28 + i * 0.44 + u, 5.92 + v, d + 0.025)), WHITE);
    }
    for (const u of [-0.27, 0.27]) for (const y of [4.72, 5.26]) flat(out, 'green', F, m + u - 0.23, m + u + 0.23, y - 0.23, y + 0.23, d, GREEN);
    const disc = (r, e, color, slot) => fan(out, slot, Array.from({ length: detail > 2 ? 14 : 8 }, (_, i) => F.P(m + r * Math.cos((i / (detail > 2 ? 14 : 8)) * Math.PI * 2), 4.99 + r * Math.sin((i / (detail > 2 ? 14 : 8)) * Math.PI * 2), d + e)), color);
    disc(0.35, 0.025, WHITE, 'marble');
    disc(0.18, 0.05, PORPHYRY, 'bronze');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) flat(out, 'green', F, m + s * 0.72 + j * 0.2 - 0.2, m + s * 0.72 + j * 0.2, 4.5 + i * 0.36, 4.86 + i * 0.36, d, GREEN);
    return;
  }
  // North and south: a field of small checks in a line of green.
  flat(out, 'green', F, a + 0.06, b - 0.06, 4.52, 6.2, d, GREEN);
  flat(out, 'marble', F, a + 0.13, b - 0.13, 4.59, 6.13, d + 0.025, WHITE);
  const [n, m] = detail > 2 ? [8, 7] : [4, 4];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      if ((i + j) % 2) continue;
      const u = a + 0.2 + ((b - a - 0.4) * (i + 0.5)) / n,
        y = 4.66 + (1.4 * (j + 0.5)) / m,
        r = 0.42 * Math.min((b - a - 0.4) / n, 1.4 / m);
      fan(out, 'green', [F.P(u, y - r, d + 0.05), F.P(u + r, y, d + 0.05), F.P(u, y + r, d + 0.05), F.P(u - r, y, d + 0.05)], GREEN);
    }
}

// ------------------------------------------------------------------------------ the arcade

/** The arches of a face: [middle, half opening, rise, height of the centre, kind of window]. */
const arches = (F) =>
  F.door
    ? [[-4.52, 1.42, 1, 13.93, 'round'], [0, 2.32, 0.94, SPRING, 'great'], [4.52, 1.42, 1, 13.93, 'round']]
    : [[-4.21, 1.68, 1, SPRING, 'gable'], [0, 1.72, 1, SPRING, 'round'], [4.21, 1.68, 1, SPRING, 'gable']];

function arcade(out, detail, F) {
  const n = pick(detail, 4, 6, 8, 20),
    list = arches(F),
    at = axis(F);
  list.forEach(([u, r, rise, y, kind], i) => {
    const R = F.door ? (i === 1 ? 2.72 : 1.8) : i === 1 ? 2.13 : 2.06,
      M = r + (R - r) * 0.42;
    const O = (q) => arch(u, q, F.west ? 13.2 : 8.22, y, n, rise);
    if (detail < 2) {
      // From afar the bays lie flat in the wall.
      const Q = arch(u, R - 0.1, F.west ? 13.2 : 8.3, y, n, rise),
        q = arch(u, r, F.west ? 13.4 : detail ? 10.9 : 8.6, y, n, rise),
        d = ARC + 0.03;
      if (!F.west || detail) pane(out, 'green', F, Q, d, GREEN);
      pane(out, 'marble', F, q, d + 0.03, i % 2 ? CREAM : WHITE);
      if (F.west) return;
      if (detail) {
        for (let j = 0; j < 3; j++) flat(out, 'marble', F, u + (r - 0.16) * ((2 * j) / 3 - 1) + 0.1, u + (r - 0.16) * ((2 * j + 2) / 3 - 1) - 0.1, 8.5, 10.3, d + 0.03, tone(F.k * 11 + i * 3 + j));
        flat(out, 'green', F, u - r, u + r, 13.6, 13.76, d + 0.05, GREEN);
        flat(out, 'marble', F, u - 0.66, u + 0.66, 11.05, 13.3, d + 0.055, CREAM);
        if (kind !== 'round') tri(out, kind === 'great' ? 'marble' : 'green', F.P(u - 0.92, 13.5, d + 0.09), F.P(u + 0.92, 13.5, d + 0.09), F.P(u, 14.3, d + 0.09), kind === 'great' ? CREAM : GREEN);
      }
      flat(out, 'glass', F, u - 0.4, u + 0.4, 11.45, 13.3, d + 0.085, VOID);
      return;
    }
    // The wall over the arch, its soffit, and the green band round it.
    const left = i ? (i === 1 ? -at : at) : -ARC * T,
      right = i < 2 ? (i ? at : -at) : ARC * T;
    pierced(out, 'marble', F, [left, right], [SPRING, 16.24], arch(u, r, SPRING, y, n, rise), ARC, WHITE);
    const soffit = arch(u, r, SPRING, y, n, rise);
    reveal(out, 'marble', F, soffit, soffit, ARC, WALL, CREAM);
    band(out, 'green', F, arch(u, M, SPRING, y, n, rise), arch(u, R, SPRING, y, n, rise), ARC + 0.03, GREEN);
    if (detail > 2) band(out, 'marble', F, arch(u, r, SPRING, y, n, rise), arch(u, r + 0.1, SPRING, y, n, rise), ARC + 0.03, CREAM);
    // Behind it: the bay edged in green, the lines across the lunette.
    band(out, 'green', F, O(r - 0.16), O(r), WALL + 0.03, GREEN);
    const chord = (h) => (h <= y ? r : r * Math.sqrt(Math.max(0, 1 - ((h - y) / (r * rise)) ** 2))) - 0.1,
      line = (h, w = 0.15) => flat(out, 'green', F, u - chord(h + w), u + chord(h + w), h, h + w, WALL + 0.035, GREEN),
      post = (c, h, H) => flat(out, 'green', F, c - 0.06, c + 0.06, h, H, WALL + 0.035, GREEN);
    const step = kind === 'great' ? 0.86 : 0.78;
    for (const h of [13.92, 13.92 + step]) line(h);
    post(u, 13.92, y + r * rise - 0.1);
    for (const s of [-1, 1]) post(u + s * r * (kind === 'great' ? 0.5 : 0.72), 13.92 + (kind === 'great' ? step : 0), kind === 'great' ? y + r * rise * 0.84 : 13.92 + step);
    // Tinted slabs between the lines.
    for (const s of [-1, 1]) flat(out, 'marble', F, s < 0 ? u - r * 0.7 : u + 0.08, s < 0 ? u - 0.08 : u + r * 0.7, 14.07, 13.92 + step, WALL + 0.02, tone(F.k * 5 + i + s));
    if (F.west) return;
    line(12.98);
    line(10.62, 0.22);
    line(10.85, 0.06);
    // Large slabs beside the window.
    for (const s of [-1, 1]) {
      const [a, b] = [u + s * 0.95, u + s * (r - 0.16)].sort((p, q) => p - q);
      if (b - a > 0.2) flat(out, 'marble', F, a, b, 11.06, 12.98, WALL + 0.02, tone(F.k * 7 + i * 2 + s));
    }
    minis(out, detail, F, u, r - 0.16, i);
    window(out, detail, F, u, kind);
  });
  if (!detail) return;
  if (!F.west) for (const s of [-1, 1]) shaft(out, detail, F, s * at);
  // Triangles over the columns and at the corners, and the green line down the corner strips.
  const D = ARC + 0.03,
    wedge = (p, q, slot, color, e) => facing(out, slot, p.map(([u, y]) => F.P(u, y, D + e)), [F.normal[0], 0, F.normal[1]], q ? shade(color, q) : color);
  for (const s of [-1, 1]) {
    const c = s * (F.door ? at + 0.12 : at);
    wedge([[c - 1.02, 15.94], [c, 14.76], [c + 1.02, 15.94]], 0, 'green', GREEN, 0);
    if (detail > 1) wedge([[c - 0.62, 15.78], [c, 15.06], [c + 0.62, 15.78]], 0, 'marble', WHITE, 0.025);
    const e = s * 6.28;
    wedge([[e, 15.94], [e - s * 1.16, 15.94], [e, 14.86]], 0, 'green', GREEN, 0);
    if (detail > 1) wedge([[e - s * 0.14, 15.8], [e - s * 0.8, 15.8], [e - s * 0.14, 15.18]], 0, 'marble', WHITE, 0.025);
    if (detail > 1) flat(out, 'green', F, s * 6.48 - 0.07, s * 6.48 + 0.07, 13.54, 16.26, D, GREEN);
    if (detail > 2)
      // A palmette in each triangle.
      for (const [u, y, k] of [[c, 15.36, 1], [e - s * 0.36, 15.62, 0.6]]) for (const [a, b] of [[-0.14, 0.2], [0, 0.26], [0.14, 0.2]]) wedge([[u, y], [u + (a - 0.05) * k, y + b * k], [u + (a + 0.05) * k, y + b * k]], 0, 'green', DARK, 0.05);
  }
}

/** Three small round-headed panels under a window. */
function minis(out, detail, F, u, half, bay) {
  const w = (half * 2) / 3,
    D = WALL + 0.03,
    R = w / 2 - 0.01,
    r = R - 0.13,
    n = detail > 2 ? 10 : 4;
  flat(out, 'green', F, u - half, u + half, 8.24, 10.02, D, GREEN);
  for (let i = 0; i < 3; i++) {
    const c = u - half + w * (i + 0.5);
    pane(out, 'green', F, arch(c, R, 10.0, 10.02, n), D, GREEN);
    pane(out, 'marble', F, arch(c, r, 8.46, 10.02, n), D + 0.025, tone(F.k * 11 + bay * 3 + i + 0.5));
    // A few of the panels were pierced for light later.
    if (detail > 2 && F.k === 0 && bay !== 1 && i === (bay ? 2 : 0)) flat(out, 'glass', F, c - 0.2, c + 0.2, 9.4, 9.76, D + 0.05, VOID);
  }
}

/** A column of the arcade: a white shaft between two green strips, dark capital, white impost. */
function shaft(out, detail, F, u) {
  if (detail < 2) {
    flat(out, 'marble', F, u - 0.2, u + 0.2, FLOOR, 13.66, ARC + 0.08, WHITE);
    flat(out, 'green', F, u - 0.36, u + 0.36, 12.5, 13.3, ARC + 0.11, DARK);
    return;
  }
  fbox(out, 'marble', F, u - 0.38, u + 0.38, FLOOR - 0.02, detail > 2 ? 7.95 : 8.24, WALL, detail > 2 ? 17.14 : 17.08, WHITE);
  if (detail > 2) fbox(out, 'marble', F, u - 0.33, u + 0.33, 7.93, 8.24, WALL, 17.02, CREAM);
  fbox(out, 'green', F, u - 0.42, u + 0.42, 8.22, 12.5, WALL - 0.02, WALL + 0.22, GREEN);
  if (detail > 2) {
    const hex = [[-0.21, WALL + 0.2], [-0.21, WALL + 0.33], [-0.1, ARC], [0.1, ARC], [0.21, WALL + 0.33], [0.21, WALL + 0.2]];
    const face = (y) => hex.map(([a, d]) => F.P(u + a, y, d));
    const [A, B] = [face(8.22), face(12.52)];
    for (let i = 0; i + 1 < hex.length; i++) quad4(out, 'marble', A[i], A[i + 1], B[i + 1], B[i], WHITE);
  } else fbox(out, 'marble', F, u - 0.2, u + 0.2, 8.22, 12.52, WALL + 0.1, ARC, WHITE);
  capital(out, detail, F, u, 12.5, 13.22, 0.34, WALL, ARC - 0.03, DARK, 'green');
  if (detail > 2) fbox(out, 'marble', F, u - 0.36, u + 0.36, 13.2, 13.46, WALL, ARC + 0.02, WHITE);
  fbox(out, 'marble', F, u - 0.44, u + 0.44, detail > 2 ? 13.44 : 13.2, 13.68, WALL, ARC + 0.1, CREAM, { bottom: true });
}

function window(out, detail, F, u, kind) {
  const n = detail > 2 ? 12 : 5;
  if (kind === 'round') {
    const y = 11.45,
      s = 13.02;
    if (detail > 2) {
      pane(out, 'green', F, arch(u, 0.86, 12.9, s, n), WALL + 0.05, GREEN);
      band(out, 'marble', F, arch(u, 0.42, y, s, n), arch(u, 0.68, y, s, n), WALL + 0.16, CREAM, WALL);
      const h = arch(u, 0.42, y, s, n);
      reveal(out, 'marble', F, h, h, WALL + 0.16, WALL + 0.05, AGED);
      for (const q of [-1, 1]) {
        fbox(out, 'green', F, u + q * 0.76 - 0.08, u + q * 0.76 + 0.08, y, 12.86, WALL, WALL + 0.16, GREEN);
        fbox(out, 'marble', F, u + q * 0.76 - 0.11, u + q * 0.76 + 0.11, 12.84, 13.02, WALL, WALL + 0.2, CREAM, { bottom: true });
      }
      fbox(out, 'marble', F, u - 0.92, u + 0.92, 11.24, y, WALL, WALL + 0.2, GREEN);
      fbox(out, 'marble', F, u - 0.98, u + 0.98, 10.96, 11.26, WALL, WALL + 0.26, CREAM, { bottom: true });
    } else {
      pane(out, 'green', F, arch(u, 0.86, y, s, n), WALL + 0.05, GREEN);
      pane(out, 'marble', F, arch(u, 0.66, y, s, n), WALL + 0.08, CREAM);
      fbox(out, 'marble', F, u - 0.95, u + 0.95, 11, y, WALL, WALL + 0.24, CREAM, { bottom: true });
    }
    pane(out, 'glass', F, arch(u, 0.42, y, s, n), detail > 2 ? WALL + 0.07 : WALL + 0.11, VOID);
    return;
  }
  const great = kind === 'great',
    w = great ? 0.4 : 0.34,
    [y, Y] = great ? [11.32, 13.24] : [11.52, 13.16],
    head = great ? 14.12 : 13.72,
    top = great ? 14.86 : 14.3,
    wide = great ? 1.06 : 0.92,
    dark = great ? CREAM : GREEN,
    slot = great ? 'marble' : 'green';
  if (detail < 3 && !great) {
    flat(out, 'green', F, u - w - 0.4, u + w + 0.4, y, Y + 0.3, WALL + 0.05, GREEN);
    flat(out, 'marble', F, u - w - 0.2, u + w + 0.2, y, Y + 0.2, WALL + 0.08, CREAM);
    flat(out, 'glass', F, u - w, u + w, y, Y, WALL + 0.11, VOID);
    fbox(out, slot, F, u - wide, u + wide, head - 0.26, head, WALL, WALL + 0.3, dark, { bottom: true });
    tri(out, slot, F.P(u - wide, head, WALL + 0.22), F.P(u + wide, head, WALL + 0.22), F.P(u, top, WALL + 0.22), dark);
    tri(out, 'marble', F.P(u - wide * 0.6, head + 0.06, WALL + 0.25), F.P(u + wide * 0.6, head + 0.06, WALL + 0.25), F.P(u, top - 0.16, WALL + 0.25), WHITE);
    fbox(out, 'marble', F, u - wide, u + wide, y - 0.4, y, WALL, WALL + 0.26, CREAM, { bottom: true });
    return;
  }
  if (great) flat(out, 'marble', F, u - 1.12, u + 1.12, 11, 14.5, WALL + 0.05, SLATE);
  const N = [F.normal[0], 0, F.normal[1]];
  // Frame, jambs and glass.
  for (const s of [-1, 1]) {
    const [a, b] = [u + s * w, u + s * (w + 0.18)].sort((p, q) => p - q);
    fbox(out, 'marble', F, a, b, y, Y, WALL, WALL + 0.2, CREAM);
  }
  fbox(out, 'marble', F, u - w - 0.18, u + w + 0.18, Y, Y + 0.18, WALL, WALL + 0.2, CREAM, { bottom: true });
  flat(out, 'glass', F, u - w, u + w, y, Y, WALL + 0.07, VOID);
  if (detail > 2) flat(out, 'bronze', F, u - w, u + w, (y + Y) / 2 - 0.02, (y + Y) / 2 + 0.02, WALL + 0.09, IRON);
  // Small columns, lintel and gable.
  const c = great ? 0.74 : 0.66,
    r = great ? 0.11 : 0.08;
  for (const s of [-1, 1]) {
    if (great && detail > 2) {
      const p = F.P(u + s * c, 0, WALL + 0.28);
      lathe(out, 'marble', [p[0], p[2]], [[y, r * 1.4, r * 1.4], [y + 0.1, r * 1.4, r * 1.4], [y + 0.14, r, r], [13.36, r * 0.9, r * 0.9]], 9, rgb('c4a48f'), { capTop: false });
      lathe(out, 'green', [p[0], p[2]], [[13.34, r * 0.95, r * 0.95], [13.6, r * 1.7, r * 1.7]], 8, DARK);
    } else fbox(out, slot, F, u + s * c - r, u + s * c + r, y, great ? 13.6 : Y + 0.18, WALL, WALL + (great ? 0.36 : 0.16), great ? rgb('c4a48f') : GREEN);
  }
  fbox(out, great ? 'marble' : 'green', F, u - wide * 0.86, u + wide * 0.86, great ? 13.58 : Y + 0.18, head - 0.1, WALL, WALL + (great ? 0.4 : 0.2), great ? CREAM : GREEN, { bottom: true });
  const d = WALL + (great ? 0.5 : 0.36);
  fbox(out, slot, F, u - wide, u + wide, head - 0.12, head, WALL, d, dark, { bottom: true });
  facing(out, 'marble', [F.P(u - wide + 0.12, head, d - 0.1), F.P(u + wide - 0.12, head, d - 0.1), F.P(u, top - 0.08, d - 0.1)], N, WHITE);
  for (const s of [-1, 1]) {
    // Raking mouldings.
    const A = [u + s * wide, head],
      B = [u, top],
      q = 0.13;
    brick(out, slot, [F.P(A[0], A[1], WALL), F.P(A[0], A[1], d), F.P(B[0], B[1] - q, d), F.P(B[0], B[1] - q, WALL), F.P(A[0], A[1] + q, WALL), F.P(A[0], A[1] + q, d), F.P(B[0], B[1], d), F.P(B[0], B[1], WALL)], dark, true);
  }
  fbox(out, 'marble', F, u - wide, u + wide, y - 0.2, y, WALL, WALL + (great ? 0.62 : 0.3), CREAM, { bottom: true });
  fbox(out, great ? 'marble' : 'green', F, u - wide * 0.86, u + wide * 0.86, y - 0.42, y - 0.18, WALL, WALL + (great ? 0.5 : 0.22), great ? BLUISH : GREEN, { bottom: true });
  if (great) porch(out, detail, F, u);
}

/** Below a great window: two columns on the ledge over the door; on the east the Baptism between them. */
function porch(out, detail, F, u) {
  const D = WALL + 0.62;
  fbox(out, 'marble', F, u - 1.02, u + 1.02, 10.56, 10.92, WALL, D + 0.06, CREAM, { bottom: true });
  for (const s of [-1, 1]) {
    const p = F.P(u + s * 0.76, 0, D - 0.16);
    fbox(out, 'marble', F, u + s * 0.76 - 0.22, u + s * 0.76 + 0.22, FLOOR - 0.02, 8.02, D - 0.4, D + 0.08, CREAM);
    lathe(out, 'marble', [p[0], p[2]], [[8, 0.17, 0.17], [8.14, 0.17, 0.17], [8.16, 0.13, 0.13], [10.18, 0.115, 0.115], [10.2, 0.13, 0.13], [10.58, 0.22, 0.22]], detail > 2 ? 10 : 6, F.k ? CREAM : rgb('c9b6a2'), { capTop: false });
  }
  if (F.k) return;
  const n = detail > 2 ? 9 : 7,
    A = Math.PI / 2; // facing east
  const stand = (x) => F.P(x, 0, D + 0.12);
  for (const x of [-1.62, 0.02, 1.36]) lathe(out, 'marble', [stand(x)[0], stand(x)[2]], [[FLOOR - 0.02, 0.4, 0.4], [7.72, 0.38, 0.38]], detail > 2 ? 12 : 8, CREAM);
  // The angel with folded hands, Christ, and the Baptist raising the bowl.
  for (const [x, h, wide] of [[-1.62, 2.26, 1.06], [0.02, 2.3, 0.78], [1.36, 2.36, 1.08]]) {
    const p = stand(x);
    figure(out, 'marble', p[0], 7.7, p[2], h, STATUE, { n, arm: 0, turn: 0, wide });
    if (detail < 3) continue;
    for (const s of [-1, 1]) if (x < 1) beam(out, 'marble', F.P(x + s * 0.27, 7.7 + h * 0.76, D + 0.14), F.P(x + s * 0.05 + 0.03, 7.7 + h * 0.66, D + 0.42), 0.13, 0.13, STATUE);
    for (let i = 0; i < 6; i++) beam(out, 'marble', F.P(x - 0.24 + i * 0.09, 7.74, D + 0.36), F.P(x - 0.15 + i * 0.06, 7.7 + h * (0.36 + 0.03 * (i % 3)), D + 0.3), 0.06, 0.08, i % 2 ? shade(STATUE, 0.86) : STATUE);
  }
  if (detail < 3) return;
  // Wings: three rows of feathers, each plate over the next.
  for (const s of [-1, 1])
    for (const [a, b, c, e, k] of [[0.62, 9.1, 0.36, 8.42, 0.84], [0.68, 9.42, 0.5, 8.86, 0.92], [0.6, 9.82, 0.66, 9.24, 1]]) {
      const plate = (d) => [[0.12, 9.5], [a, b + 0.1], [c, e], [0.12, 8.9]].map(([u, y]) => F.P(-1.62 + s * u, y, d));
      brick(out, 'marble', [...plate(D - 0.2 + k * 0.06), ...plate(D - 0.13 + k * 0.06)], shade(STATUE, k), true);
    }
  beam(out, 'marble', F.P(1.12, 9.48, D + 0.2), F.P(0.55, 9.86, D + 0.24), 0.14, 0.14, STATUE);
  beam(out, 'marble', F.P(0.56, 9.84, D + 0.24), F.P(0.2, 10.12, D + 0.22), 0.11, 0.11, STATUE);
  sphere(out, 'marble', F.P(0.12, 10.14, D + 0.22), [0.13, 0.06, 0.13], CREAM, 8, 4);
  beam(out, 'marble', F.P(1.6, 9.42, D + 0.2), F.P(1.78, 8.9, D + 0.36), 0.13, 0.13, STATUE);
  beam(out, 'bronze', F.P(1.5, 7.8, D + 0.44), F.P(1.98, 9.66, D + 0.4), 0.035, 0.035, IRON);
  beam(out, 'bronze', F.P(1.78, 9.46, D + 0.4), F.P(2.08, 9.36, D + 0.4), 0.035, 0.035, IRON);
}

// ------------------------------------------------------------------------------ attic, roof, lantern

function attic(out, detail, F) {
  for (const i of [-1, 0, 1]) {
    const u = i * 4.06,
      w = 1.72;
    if (!detail) {
      flat(out, 'green', F, u - w, u + w, 18.95, 22.55, ATTIC + 0.03, GREEN);
      flat(out, 'marble', F, u - w + 0.34, u + w - 0.34, 19.3, 22.2, ATTIC + 0.07, CREAM);
      continue;
    }
    const D = ATTIC + 0.03;
    if (detail > 1) {
      flat(out, 'green', F, u - w, u + w, 18.94, 22.56, D, GREEN);
      flat(out, 'marble', F, u - w + 0.15, u + w - 0.15, 19.09, 22.41, D + 0.02, WHITE);
      fields(out, F, u - w + 0.24, u + w - 0.24, 19.18, 22.32, 3, D + 0.04, F.k * 13 + i * 3, { rim: 0.11, bar: 0.19 });
    } else fields(out, F, u - w, u + w, 18.94, 22.56, 3, D, F.k * 13 + i * 3, { rim: 0.3, bar: 0.24 });
    if (detail < 2) continue;
    const hole = F.k % 2 ? arch(u, 0.12, 19.6, 19.94, 5) : [[u - 0.12, 19.6], [u - 0.12, 20.04], [u + 0.12, 20.04], [u + 0.12, 19.6]];
    pane(out, 'glass', F, hole, D + 0.09, VOID);
  }
  if (!detail) return;
  const posts = [-2.03, 2.03, -6.3, 6.3];
  for (const u of detail > 1 ? posts : posts.slice(0, 2)) {
    const w = Math.abs(u) > 3 ? 0.26 : 0.23;
    fbox(out, 'marble', F, u - w, u + w, 18.6, detail > 1 ? 22.3 : 22.7, ATTIC - 0.04, ATTIC + 0.12, CREAM);
    if (detail < 2) continue;
    if (detail < 3) {
      fbox(out, 'marble', F, u - w - 0.07, u + w + 0.07, 22.28, 22.74, ATTIC - 0.04, ATTIC + 0.2, shade(CREAM, 0.94), { bottom: true });
      continue;
    }
    fbox(out, 'marble', F, u - w - 0.05, u + w + 0.05, 18.6, 18.82, ATTIC - 0.04, ATTIC + 0.17, CREAM);
    capital(out, detail, F, u, 22.16, 22.72, w, ATTIC, ATTIC + 0.13, CREAM);
    for (let i = 0; i < 5; i++) flat(out, 'marble', F, u - w + 0.05 + i * 0.09, u - w + 0.085 + i * 0.09, 18.9, 22.12, ATTIC + 0.14, AGED);
  }
  if (detail < 2) return;
  // The inlaid frieze, its pattern different from face to face, and the crosses along the eaves.
  const n = detail > 2 ? 28 : 12,
    half = ATTIC * T - 0.12,
    p = (2 * half) / n,
    D = ATTIC + 0.03,
    lozenge = (u, y, a, b, d, slot, color) => fan(out, slot, [F.P(u, y - b, d), F.P(u + a, y, d), F.P(u, y + b, d), F.P(u - a, y, d)], color);
  fbox(out, 'marble', F, -half, half, 22.72, 22.84, ATTIC - 0.04, ATTIC + 0.09, CREAM, { bottom: true });
  flat(out, 'green', F, -half, half, 22.86, 23.26, D, GREEN);
  for (let i = 0; i < n; i++) {
    const u = -half + p * (i + 0.5);
    lozenge(u, 23.06, p * 0.46, 0.19, D + 0.025, 'marble', WHITE);
    if (detail > 2 && F.k % 2 === 0) lozenge(u, 23.06, p * 0.22, 0.09, D + 0.05, 'green', GREEN);
  }
  const m = detail > 2 ? 40 : 14,
    e = 16.98 * T - 0.1;
  for (let i = 0; i < m; i++) lozenge(-e + (2 * e * (i + 0.5)) / m, 23.93, detail > 2 ? 0.11 : 0.18, 0.11, 17.02, 'green', GREEN);
  if (detail < 3) return;
  const teeth = (y, Y, a, d, step, w) => {
    const h = a * T - 0.05,
      c = Math.floor((2 * h) / step);
    for (let i = 0; i < c; i++) {
      const u = -h + (2 * h * (i + 0.5)) / c;
      fbox(out, 'marble', F, u - w, u + w, y, Y, a, d, CREAM, { bottom: true });
    }
  };
  teeth(23.46, 23.6, ATTIC + 0.3, ATTIC + 0.52, 0.42, 0.1);
  teeth(17.28, 17.44, 17.08, 17.3, 0.46, 0.12);
}

/** The pyramid of marble slabs with ribs over its edges. */
function roof(out, detail) {
  const foot = 17,
    head = 2.15,
    a = (t) => foot + (head - foot) * t,
    y = (t) => EAVE + (PEAK - EAVE) * t;
  if (detail > 1) ring(out, 'slab', [[EAVE, 16.98], [EAVE, 17.06], [EAVE + 0.06, 17.06]], AGED);
  if (detail < 2) ring(out, 'slab', [[EAVE, 16.98], [PEAK, head]], ROOF);
  else {
    const rows = detail > 2 ? 24 : 9;
    for (const F of FACES)
      for (let j = 0; j < rows; j++) {
        const [t, s] = [j / rows, (j + 1) / rows],
          [A, B] = [a(t), a(s)],
          n = Math.max(1, Math.round((2 * A * T) / (detail > 2 ? 1.45 : 3.4)));
        for (let i = 0; i < n; i++) {
          const q = i / n,
            r = (i + 1) / n,
            k = dice(i * 3.1 + j * 17.3 + F.k * 91.7),
            // Newer slabs are whiter, old ones grey or the colour of straw.
            color = shade(k > 0.94 ? AGED : k > 0.86 ? BLUISH : k > 0.8 ? CREAM : ROOF, 0.93 + 0.1 * dice(i + j * 7.7 + F.k));
          quad4(out, 'slab', F.P(A * T * (2 * q - 1), y(t), A), F.P(A * T * (2 * r - 1), y(t), A), F.P(B * T * (2 * r - 1), y(s), B), F.P(B * T * (2 * q - 1), y(s), B), color);
        }
      }
    ring(out, 'slab', [[EAVE + 0.06, 17.06], [EAVE + 0.06, 16.9]], AGED);
  }
  if (detail)
    for (let k = 0; k < 8; k++) {
      const F = FACES[k];
      beam(out, 'slab', F.P(foot * T, EAVE + 0.03, foot), F.P(head * T, PEAK + 0.02, head), detail > 1 ? 0.36 : 0.5, detail > 1 ? 0.14 : 0.2, shade(ROOF, 0.9));
    }
}

function lantern(out, detail) {
  const n = 8,
    turn = Math.PI / 8,
    eight = (slot, rows, color, capTop = false) => lathe(out, slot, [0, 0], rows.map(([y, r]) => [y, r, r]), n, color, { capTop, rotation: turn });
  if (detail < 1) {
    const six = (slot, rows, color) => lathe(out, slot, [0, 0], rows.map(([y, r]) => [y, r, r]), 6, color, { capTop: false, rotation: turn });
    lathe(out, 'slab', [0, 0], [[PEAK - 0.1, 2.3, 2.3], [PEAK, 2.3, 2.3]], 8, ROOF, { rotation: turn });
    six('glass', [[PEAK, 1.25], [39.3, 1.25]], shade(BLUISH, 0.7));
    six('marble', [[39.3, 1.25], [39.5, 1.6], [39.98, 1.6], [42.8, 0.14]], ROOF);
    lathe(out, 'gilt', [0, 0], [[42.8, 0.14, 0.14], [43.45, 0.46, 0.46], [44, 0, 0]], 4, GOLD);
    return;
  }
  ring(out, 'slab', [[PEAK - 0.12, 2.1], [PEAK - 0.12, 2.3], [PEAK + 0.12, 2.3]], WHITE, true);
  const y = PEAK + 0.12;
  // Glass of small rounds in lead between eight columns.
  eight('glass', [[y, 1.06], [39.35, 1.06]], LEAD);
  if (detail > 2)
    for (let k = 0; k < 8; k++) {
      const F = FACES[k],
        d = 1.06 * Math.cos(turn) + 0.012;
      for (let j = 0; j < 9; j++) for (let i = -1; i < 2; i++) flat(out, 'glass', F, i * 0.22 - 0.075, i * 0.22 + 0.075, y + 0.12 + j * 0.32, y + 0.34 + j * 0.32, d + 0.012, shade(LEAD, 1.25 + 0.7 * dice(i + j * 3 + k * 9)));
    }
  for (let k = 0; k < 8; k++) {
    const q = ((k + 0.5) / 8) * Math.PI * 2,
      [x, z] = [1.2 * Math.cos(q), 1.2 * Math.sin(q)];
    if (detail < 2) beam(out, 'marble', [x, y, z], [x, 39.4, z], 0.24, 0.24, WHITE);
    else {
      lathe(out, 'marble', [x, z], (detail > 2 ? [[y, 0.18], [y + 0.16, 0.18], [y + 0.2, 0.12], [38.95, 0.11], [38.97, 0.14], [39.36, 0.21]] : [[y, 0.15], [38.95, 0.12], [39.36, 0.21]]).map(([h, r]) => [h, r, r]), detail > 2 ? 8 : 5, WHITE, { capTop: false });
    }
  }
  eight('marble', detail > 1 ? [[39.34, 1], [39.34, 1.34], [39.58, 1.36], [39.6, 1.46], [39.78, 1.56], [39.8, 1.64], [39.98, 1.66]] : [[39.34, 1], [39.4, 1.4], [39.98, 1.66]], CREAM);
  const m = detail > 2 ? 16 : 8,
    cone = (rows, slot, color, capTop) => lathe(out, slot, [0, 0], rows.map(([h, r]) => [h, r, r]), m, color, { capTop, rotation: turn });
  cone(detail > 1 ? [[39.98, 1.66], [40.02, 1.42], [41.5, 0.68], [41.5, 0.74], [41.58, 0.74], [41.6, 0.64], [42.5, 0.2]] : [[39.98, 1.66], [40.02, 1.42], [42.5, 0.2]], 'slab', ROOF, true);
  cone(detail > 1 ? [[42.46, 0.2], [42.5, 0.24], [42.66, 0.24], [42.68, 0.15], [42.8, 0.11]] : [[42.46, 0.22], [42.8, 0.11]], 'green', rgb('5f8272'), true);
  if (detail > 2) for (let i = 0; i < 8; i++) {
    const q = ((i + 0.5) / 8) * Math.PI * 2,
      P = (r, h) => [r * Math.cos(q), h, r * Math.sin(q)];
    beam(out, 'slab', P(1.42, 40.03), P(0.2, 42.48), 0.07, 0.05, shade(ROOF, 0.84));
  }
  lathe(out, 'gilt', [0, 0], [[42.78, 0.1, 0.1], [43.1, 0.09, 0.09]], 6, GOLD);
  sphere(out, 'gilt', [0, 43.46, 0], [0.43, 0.44, 0.43], GOLD, pick(detail, 5, 6, 8, 14), pick(detail, 3, 4, 5, 9));
  beam(out, 'gilt', [0, 43.86, 0], [0, 44.75, 0], 0.08, 0.08, GOLD);
  beam(out, 'gilt', [-0.26, 44.42, 0], [0.26, 44.42, 0], 0.08, 0.08, GOLD);
  if (detail < 2) return;
  // The railing round the platform.
  const R = 2.42;
  for (let k = 0; k < 8; k++) {
    const p = (i, h) => [R * Math.cos((i + 0.5) * (Math.PI / 4)), h, R * Math.sin((i + 0.5) * (Math.PI / 4))];
    beam(out, 'bronze', p(k, PEAK - 0.1), p(k, y + 0.95), 0.05, 0.05, IRON);
    beam(out, 'bronze', p(k, y + 0.93), p(k + 1, y + 0.93), 0.045, 0.045, IRON);
  }
}

// ------------------------------------------------------------------------------ the scarsella

/** The square choir on the west: two blind arches with lozenge windows, one on each side, a low gable. */
function scarsella(out, detail) {
  const half = 6.45,
    D = 20.75,
    F = FACES[4],
    back = 16.9,
    sides = [facade([half, 0], [0, -1]), facade([-half, 0], [0, 1])]; // north, south
  const side = (S, e) => (z) => (e ? -z : z); // u on a side wall for a point z metres west
  if (!detail) {
    fbox(out, 'marble', F, -half, half, LOW, 12.5, back, D, WHITE);
    for (const s of [-1, 1]) {
      const c = s * 2.9;
      flat(out, 'green', F, c - 2.3, c + 2.3, 1.4, 7.2, D + 0.03, GREEN);
      flat(out, 'marble', F, c - 1.95, c + 1.95, 1.7, 6.9, D + 0.07, CREAM);
      pane(out, 'green', F, arch(c, 2.6, 8.2, 8.35, 5), D + 0.03, GREEN);
      pane(out, 'marble', F, arch(c, 2.2, 8.3, 8.35, 5), D + 0.07, WHITE);
      flat(out, 'marble', F, Math.min(s * 5.4, s * half), Math.max(s * 5.4, s * half), 0.5, 11.2, D + 0.03, shade(BLUISH, 0.66));
    }
  } else {
    fbox(out, 'marble', F, -half - 0.14, half + 0.14, LOW, 0.3, back, D + 0.22, WHITE);
    fbox(out, 'marble', F, -half - 0.06, half + 0.06, 0.28, 0.6, back, D + 0.1, WHITE);
    fbox(out, 'marble', F, -half + 0.12, half - 0.12, 0.5, 12.6, back, D - 0.18, WHITE);
    for (const s of [-1, 1]) front(out, detail, F, s * 2.88, D - 0.18, s);
    for (const S of [0, 1]) flank(out, detail, sides[S], side(sides[S], S), half - 0.12);
    // Corner piers in stripes.
    for (const s of [-1, 1])
      for (const [y0, rows, step] of detail > 1 ? [[0.6, 9, 0.75], [8.3, 4, 0.74]] : [[0.6, 3, 2.26], [8.3, 2, 1.47]]) {
        const [a, b] = [s * 5.32, s * half].sort((p, q) => p - q);
        for (let i = 0; i < rows; i++) {
          fbox(out, 'green', F, a, b, y0 + i * step, y0 + (i + 0.48) * step, 19.6, D, shade(GREEN, 0.86 + 0.3 * dice(i + s * 5)));
          fbox(out, 'marble', F, a, b, y0 + (i + 0.48) * step, y0 + (i + 1) * step, 19.6, D, WHITE);
        }
      }
    // The string at the arches' feet.
    const round = (slot, y, Y, p, color) => fbox(out, slot, F, -half - p, half + p, y, Y, back, D + p, color, { bottom: true });
    if (detail > 1) {
      round('marble', 7.35, 7.62, 0.03, WHITE);
      round('marble', 7.6, 7.92, 0.16, CREAM);
      round('marble', 7.9, 8.1, 0.05, WHITE);
      round('green', 8.08, 8.32, 0.12, GREEN);
    } else round('green', 7.4, 8.3, 0.06, shade(BLUISH, 0.8));
    // Entablature: green line, white, the plaited frieze, cornice.
    round('green', 11.22, 11.4, 0.03, GREEN);
    round('marble', 11.38, 11.68, 0.06, WHITE);
    round('marble', 11.66, 12.24, 0.1, detail > 1 ? CREAM : BLUISH);
    round('marble', 12.22, 12.4, 0.28, CREAM);
    round('marble', 12.38, 12.6, 0.44, AGED);
    if (detail > 2) {
      for (let i = 0; i < 44; i++) {
        const u = -half + 0.1 + i * 0.292;
        for (const q of [0, 1]) flat(out, 'green', F, u + q * 0.146, u + q * 0.146 + 0.08, q ? 11.96 : 11.74, q ? 12.16 : 11.94, D + 0.125, GREEN);
      }
      for (const [S, e] of [[sides[0], 0], [sides[1], 1]]) for (let i = 0; i < 12; i++) for (const q of [0, 1]) {
        const u = side(S, e)(17.3 + i * 0.29 + q * 0.146);
        flat(out, 'green', S, u - 0.04, u + 0.04, q ? 11.96 : 11.74, q ? 12.16 : 11.94, 0.125, GREEN);
      }
      // The round eye between the arches, and lions' heads under the corners of the gable.
      const O = (r) => Array.from({ length: 15 }, (_, i) => [-r * Math.cos((i / 14) * Math.PI * 2), 11.5 + r * Math.sin((i / 14) * Math.PI * 2)]);
      band(out, 'marble', F, O(0.2), O(0.36), D + 0.24, WHITE, D);
      pane(out, 'glass', F, O(0.2).slice(1), D + 0.2, VOID);
      for (const s of [-1, 1]) {
        sphere(out, 'marble', F.P(s * (half + 0.12), 12.1, D + 0.16), [0.3, 0.32, 0.3], CREAM, 8, 6);
        fbox(out, 'marble', F, s * (half + 0.1) - 0.2, s * (half + 0.1) + 0.2, 11.42, 11.86, D - 0.1, D + 0.34, CREAM, { bottom: true });
      }
    }
  }
  // Gable and roof: marble slabs from a low ridge.
  const E = half + 0.75,
    y = 12.62,
    Y = 14.6,
    Q = D + 0.7,
    h = (u) => Y - ((Y - y) * Math.abs(u)) / E,
    N = [F.normal[0], 0, F.normal[1]];
  const courses = detail > 1 ? 4 : 1;
  for (let i = 0; i < courses; i++) {
    const [a, b] = [y + ((Y - y) * i) / courses, y + ((Y - y) * (i + 1)) / courses],
      w = (v) => (E * (Y - v)) / (Y - y);
    facing(out, i % 2 ? 'green' : 'marble', i + 1 < courses ? [F.P(-w(a), a, D + 0.05), F.P(w(a), a, D + 0.05), F.P(w(b), b, D + 0.05), F.P(-w(b), b, D + 0.05)] : [F.P(-w(a), a, D + 0.05), F.P(w(a), a, D + 0.05), F.P(0, Y, D + 0.05)], N, i % 2 ? GREEN : detail > 1 ? WHITE : BLUISH);
  }
  for (const s of [-1, 1]) {
    const t = 0.16;
    brick(out, 'slab', [F.P(s * E, y - 0.02, back - 0.6), F.P(s * E, y - 0.02, Q), F.P(0, Y - 0.02, Q), F.P(0, Y - 0.02, back - 0.6), F.P(s * E, y + t, back - 0.6), F.P(s * E, y + t, Q), F.P(0, Y + t, Q), F.P(0, Y + t, back - 0.6)], ROOF, true);
    if (detail < 3) continue;
    for (let i = 0; i < 26; i++) {
      const u = s * (0.3 + dice(i + s) * (E - 1.6)),
        U = u + s * (0.6 + 0.6 * dice(i + 0.5)),
        z = 17.2 + dice(i + 0.2) * 3,
        q = z + 0.8 + 0.3 * dice(i + 0.8);
      facing(out, 'slab', [F.P(u, h(u) + t + 0.02, z), F.P(U, h(U) + t + 0.02, z), F.P(U, h(U) + t + 0.02, q), F.P(u, h(u) + t + 0.02, q)], [0, 1, 0], shade(i % 5 ? ROOF : AGED, 0.92 + 0.12 * dice(i + 0.1)));
    }
  }
}
/** One bay of the west front, its middle at u, on the plane d. */
function front(out, detail, F, u, d, s) {
  const D = d + 0.03,
    R = 2.44,
    n = pick(detail, 5, 6, 10, 22);
  fields(out, F, u - R, u + R, 1.42, 4.06, 3, D, 200 + s, { rim: 0.2, bar: 0.22 });
  fields(out, F, u - R, u + R, 4.2, 6.36, 4, D, 210 + s, { rim: 0.2, bar: 0.2 });
  if (detail) fields(out, F, u - R, u + R, 6.34, 7.38, 3, D, 220 + s, { rim: 0.14, bar: 0.16 });
  // The arch stands out before the lunette.
  const [a, b] = [s < 0 ? -5.4 : 0, s < 0 ? 0 : 5.4],
    hole = arch(u, 2.3, 8.3, 8.36, n);
  if (detail < 2) {
    pane(out, 'green', F, arch(u, 2.76, 8.3, 8.36, n), d + 0.2, GREEN);
    pane(out, 'marble', F, arch(u, 2.42, 8.3, 8.36, n), d + 0.23, WHITE);
    fan(out, 'glass', [F.P(u, 8.45, d + 0.26), F.P(u + 0.62, 9.12, d + 0.26), F.P(u, 9.75, d + 0.26), F.P(u - 0.62, 9.12, d + 0.26)], VOID);
    if (s > 0) fbox(out, 'marble', F, -0.36, 0.36, 0.55, 7.42, d - 0.02, d + 0.18, WHITE);
    return;
  }
  pierced(out, 'marble', F, [a, b], [8.3, 11.24], hole, d + 0.18, WHITE);
  reveal(out, 'marble', F, hole, hole, d + 0.18, d, CREAM);
  band(out, 'green', F, arch(u, 2.5, 8.3, 8.36, n), arch(u, 2.76, 8.3, 8.36, n), d + 0.21, GREEN);
  if (s > 0) {
    // The pilaster between the two bays.
    fbox(out, 'marble', F, -0.36, 0.36, 0.55, 6.7, d - 0.02, d + 0.18, WHITE);
    fbox(out, 'marble', F, -0.44, 0.44, 0.55, 0.95, d - 0.02, d + 0.26, WHITE);
    capital(out, detail, F, 0, 6.68, 7.37, 0.34, d - 0.02, d + 0.2, shade(GREEN, 1.7), 'green');
  }
  const y = 9.12,
    X = (r) => [[u, y - r], [u - r, y], [u, y + r], [u + r, y], [u, y - r]],
    piece = (p, slot, color, e) => facing(out, slot, p.map(([x, h]) => F.P(x, h, D + e)), [F.normal[0], 0, F.normal[1]], color);
  // Around the lozenge window: a green square with corners of white, bars to the arch.
  for (const e of [-1, 1]) flat(out, 'green', F, u + e * 1.5 - 0.07, u + e * 1.5 + 0.07, 8.32, 10, D, GREEN);
  flat(out, 'green', F, u - 1.6, u + 1.6, 9.94, 10.08, D, GREEN);
  flat(out, 'green', F, u - 0.07, u + 0.07, 10, 10.62, D, GREEN);
  for (const e of [-1, 1]) flat(out, 'green', F, u + e * 0.93 - 0.1, u + e * 0.93 + 0.1, 8.32, 10, D, GREEN);
  for (const e of [-1, 1]) piece([[u + e * 0.83, 9.94], [u + e * 0.83, 9.3], [u + e * 0.2, 9.94]], 'green', GREEN, 0);
  band(out, 'marble', F, X(0.62), X(0.84), D + 0.12, WHITE, D - 0.02);
  pane(out, 'glass', F, X(0.62).slice(1), D + 0.06, VOID);
  if (detail > 2)
    for (const e of [-1, 1]) {
      const c = e * s > 0 ? 5.1 : 0.55; // triangles over the pilaster and beside the corner pier
      piece(e * s > 0 ? [[s * c, 11.05], [s * (c - 0.95), 11.05], [s * c, 10.1]] : [[0.02 * s, 11.05], [s * 1, 11.05], [0.02 * s, 9.9]], 'green', GREEN, 0.18);
    }
}
/** A side of the scarsella: one narrow bay between its corner pier and the octagon. */
function flank(out, detail, S, at, d) {
  const u = at(18.42),
    D = 0;
  const w = 0.98;
  fields(out, S, u - w, u + w, 1.42, 4.06, 2, D - 0.09, 230, { rim: 0.15, bar: 0.15 });
  fields(out, S, u - w, u + w, 4.2, 7.3, 2, D - 0.09, 236, { rim: 0.15, bar: 0.15 });
  const n = detail > 1 ? 12 : 6;
  pane(out, 'green', S, arch(u, 1.02, 8.3, 9.62, n), D - 0.09, GREEN);
  pane(out, 'marble', S, arch(u, 0.76, 8.44, 9.62, n), D - 0.065, WHITE);
  if (detail < 2) return;
  flat(out, 'green', S, u - 0.76, u + 0.76, 9.5, 9.62, D - 0.04, GREEN);
  flat(out, 'green', S, u - 0.05, u + 0.05, 9.62, 10.34, D - 0.04, GREEN);
}

const model = (out, detail) => {
  body(out, detail);
  for (const F of FACES) {
    ground(out, detail, F);
    arcade(out, detail, F);
    attic(out, detail, F);
  }
  roof(out, detail);
  lantern(out, detail);
  scarsella(out, detail);
};

export const raw = {
  skyline: (out) => model(out, 0),
  district: (out) => model(out, 1),
  street: (out) => model(out, 2),
  closeup: (out) => model(out, 3),
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
