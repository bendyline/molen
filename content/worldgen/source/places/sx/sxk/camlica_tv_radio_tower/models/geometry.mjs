/** Çamlıca Tower, its white cladding and the landscaped arrival podium. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  cladding: { slot: 'wall', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.26 },
  paving: { slot: 'roof', graph: 'stone_travertine', roughness: 0.82 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.82 },
  glass: {
    slot: 'window',
    localRef: 'palette:#455a70',
    name: 'Recessed blue-gray tower glazing',
    roughness: 0.36,
    metallic: 0.18,
  },
  foyer: {
    slot: 'window',
    localRef: 'palette:#50636d',
    name: 'Charcoal glass podium',
    roughness: 0.38,
    metallic: 0.17,
  },
};
const white = rgb('e1dfd7');
const warm = rgb('d2d0c5');
const seam = rgb('b4b5ad');
const rail = rgb('a5aba8');
const metal = rgb('454b50');
const metalLite = rgb('686e6e');
const grey = rgb('a3a8a7');
const slate = rgb('343f4a');
const darkGlass = rgb('354953');
const blue = ['405262', '4b5d6c', '4a5966', '3b4d58'].map(rgb);
const stone = rgb('bab7aa');

// The strips of the scenic lifts run up opposite sides of the shell, square to the entrance passage:
// one faces +X (northeast), the other -X (southwest). The lower of the two bulges points to +Z, over
// the entrance, the upper one to -Z.
const outX = 1,
  outZ = 0;
const lowX = 0,
  lowZ = 1;

// Outline measured in open photographs: height, then the half widths towards the lower bulge, towards
// the upper one, and along the strips.
const outline = [
  [-0.92, 11.35, 11.35, 11.35],
  [0.4, 11.3, 11.3, 11.3],
  [2.6, 10.4, 10.4, 10.4],
  [4.6, 9.8, 9.8, 9.1],
  [26, 9.8, 9.8, 9.0],
  [36.5, 10.8, 9.9, 9.2],
  [47, 11.9, 9.8, 9.3],
  [52, 12.8, 10, 9.5],
  [57.5, 13.2, 10.7, 9.8],
  [63, 12.9, 11.8, 9.8],
  [68, 12.4, 12.6, 9.8],
  [73, 11.9, 13.2, 9.8],
  [78, 11.4, 13.6, 9.8],
  [84, 10.9, 13.7, 9.8],
  [89, 10.1, 13.2, 9.8],
  [94, 9.9, 12.4, 9.5],
  [99.5, 9.9, 11.3, 9.1],
  [105, 9.8, 10.2, 8.8],
  [115, 9.8, 9.5, 8.6],
  [125.5, 10.5, 9.7, 8.9],
  [131, 11.6, 9.9, 9.2],
  [136, 12.6, 10.1, 9.4],
  [141, 15, 10.5, 10.1],
  [146.5, 17.2, 11, 10.9],
  [151.7, 19.5, 11.7, 11.9],
  [156.7, 20.6, 12.7, 12.7],
  [161.7, 21.2, 14.5, 13.1],
  [167, 20.7, 17, 13.4],
  [172, 18.9, 19, 13.5],
  [177, 18.3, 20.5, 13.6],
  [182, 17, 21.1, 13.4],
  [187, 14.4, 20.9, 13.1],
  [192, 12.6, 20, 11.8],
  [197, 11.5, 18.7, 10.7],
  [202, 10.6, 16.6, 9.6],
  [207, 9.3, 14.4, 8.6],
  [212.4, 8.3, 11.3, 7.6],
  [217.6, 7.6, 9.2, 6.7],
  [222.4, 5.9, 7.4, 6.0],
];
const shellTop = 222.4;
function section(y) {
  const i = outline.findIndex((row) => row[0] >= y);
  if (i === 0) return outline[0];
  if (i < 0) return outline.at(-1);
  const a = outline[i - 1],
    b = outline[i],
    f = (y - a[0]) / (b[0] - a[0]);
  return a.map((n, j) => n + (b[j] - n) * f);
}
/** Point of the shell: angle from the front strip, positive towards the lower bulge. */
function at(y, angle, inset = 0) {
  const [, low, high, deep] = section(y);
  const s = Math.sin(angle),
    u = (deep + inset) * Math.cos(angle),
    v = ((s > 0 ? low : high) + inset) * s;
  return [outX * u + lowX * v, y, outZ * u + lowZ * v];
}
const stripHalf = 1.7;
const stripDepth = 0.32;
const stripAngle = (y, side) => Math.asin(stripHalf / (section(y)[side > 0 ? 1 : 2] + 0.1));

const corner = [
  [0, 0],
  [1, 0],
  [1, 1],
];
function doubleArea(a, b, c) {
  const u = b.map((n, i) => n - a[i]),
    v = c.map((n, i) => n - a[i]);
  return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
}
/** A flat face; corners that fall together are left out and a twisted face becomes two triangles. */
function face(out, key, points, color) {
  const p = points.filter((q, i) => {
    const last = points[(i + points.length - 1) % points.length];
    return Math.hypot(q[0] - last[0], q[1] - last[1], q[2] - last[2]) > 0.004;
  });
  const triangle = (a, b, c) => {
    if (doubleArea(a, b, c) > 2e-4)
      out.addTriangle(key, 'palette:#ffffff', [a, b, c], normalFor(a, b, c), corner, color);
  };
  if (p.length === 3) triangle(...p);
  if (p.length !== 4) return;
  if (doubleArea(p[0], p[1], p[2]) < 2e-4 || doubleArea(p[0], p[2], p[3]) < 2e-4) {
    triangle(p[0], p[1], p[2]);
    triangle(p[0], p[2], p[3]);
    return;
  }
  const n = normalFor(p[0], p[1], p[2]),
    m = normalFor(p[0], p[2], p[3]);
  if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > 0.5) quad(out, key, p, n, color);
  else {
    triangle(p[0], p[1], p[2]);
    triangle(p[0], p[2], p[3]);
  }
}
const panel = (out, key, a, b, c, d, color) => face(out, key, [a, b, c, d], color);

/** One ring of the shell: a side, the recessed strip behind, the other side, the front strip. */
function ring(y, k, lip = 0, slot = stripDepth) {
  const points = [];
  for (const side of [1, -1]) {
    const edge = stripAngle(y, side),
      other = stripAngle(y, -side);
    for (let i = 0; i <= k; i++) {
      const a = edge + ((Math.PI - 2 * edge) * i) / k;
      // The courses stand out most on the lower bulge and die away beside the strips.
      const reach = Math.sin(a) ** 2 * (side > 0 ? 1 : 0.55);
      points.push(at(y, side > 0 ? a : Math.PI + a, 0.04 + lip * reach));
    }
    const back = side > 0 ? Math.PI : Math.PI * 2;
    points.push(at(y, back - edge, -slot), at(y, back + other, -slot));
  }
  return points;
}
const isStrip = (i, k) => i === k + 1 || i === 2 * k + 4;

/** Clear part of a window row on one side, as shares of the angle between the two strips. */
const windowRows = [
  // center height, inner end of the lower-bulge windows, end of the group beside the strip on that
  // side, end of the group beside the strip on the other side, half width of the group in the middle
  // of the upper bulge: degrees, the first three from the strip
  [150, 39, 0, 0, 0],
  [154.5, 29, 0, 26, 10],
  [159, 25, 0, 30, 13],
  [163.5, 24, 7, 33, 16],
  [168, 27, 10, 34, 18],
  [172.5, 33, 13, 33, 20],
  [177, 36, 16, 32, 21],
  [181.5, 41, 18, 36, 24],
  [186, 49, 24, 39, 25],
  [190.5, 67, 31, 39, 27],
  [195, 80, 36, 39, 27],
];
const windowHalf = 1.35;

/** Lower and upper edge of the glass at one grid line of a side; nothing where the wall is closed. */
function opening(row, side, column, k, detail) {
  if (column < 0 || column > k) return null;
  const c = Math.min(column, k - column);
  const step = 180 / k;
  const [y, inner, beside, upper, tip] = row;
  const lo = y - windowHalf,
    hi = y + windowHalf;
  if (detail < 2) {
    // Far levels: straight ends on the nearest grid line, no frame beside the strip.
    if (side < 0) {
      if (tip && k / 2 - c <= Math.max(0.5, Math.round(tip / step))) return [lo, hi];
      return upper && c <= Math.max(1, Math.round(upper / step)) ? [lo, hi] : null;
    }
    if (c >= Math.max(1, Math.round(inner / step))) return [lo, hi];
    return null;
  }
  // A white frame stays between the strip and the windows beside it.
  if (c === 0) return null;
  const degrees = (stripAngle(y, side) * 180) / Math.PI + c * (step - 0.8);
  if (side > 0) {
    if (degrees >= inner - step * 0.5) return [degrees < inner + step * 0.5 ? hi - 0.5 : lo, hi];
    return beside && degrees <= beside + step * 0.4 ? [lo, hi] : null;
  }
  const fromTip = 90 - degrees;
  if (tip && fromTip < tip + step * 0.5) return [fromTip > tip - step * 0.5 ? hi - 0.5 : lo, hi];
  if (!upper || degrees > upper + step * 0.5) return null;
  return [lo, degrees > upper - step * 0.5 ? lo + 0.6 : hi];
}

function windowCourse(out, detail, k, row, y0, y1, lip) {
  const slot = detail < 2 ? -0.04 : stripDepth;
  const lower = ring(y0, k, lip, slot),
    upper = ring(y1, k, lip * 0.35, slot);
  const count = lower.length;
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    if (isStrip(i, k)) {
      face(out, 'glass', [lower[i], lower[j], upper[j], upper[i]], slate);
      continue;
    }
    const side = i < k + 3 ? 1 : -1,
      column = side > 0 ? i : i - (k + 3);
    const left = opening(row, side, column, k, detail),
      right = opening(row, side, column + 1, k, detail);
    if (!left || !right) {
      face(out, 'cladding', [lower[i], lower[j], upper[j], upper[i]], white);
      continue;
    }
    const rise = (a, b, y) => a.map((n, q) => n + ((b[q] - n) * (y - y0)) / (y1 - y0));
    const angle = (c, y) => {
      const edge = stripAngle(y, side),
        a = edge + ((Math.PI - 2 * edge) * c) / k;
      return side > 0 ? a : Math.PI + a;
    };
    const p = left.map((y) => rise(lower[i], upper[i], y)),
      q = right.map((y) => rise(lower[j], upper[j], y));
    face(out, 'cladding', [lower[i], lower[j], q[0], p[0]], white);
    face(out, 'cladding', [p[1], q[1], upper[j], upper[i]], white);
    const shade = blue[(column + Math.round(y0)) % 4];
    if (detail < 2) {
      face(out, 'glass', [p[0], q[0], q[1], p[1]], shade);
      continue;
    }
    const deep = -0.45;
    const pp = left.map((y) => at(y, angle(column, y), deep)),
      qq = right.map((y) => at(y, angle(column + 1, y), deep));
    face(out, 'glass', [pp[0], qq[0], qq[1], pp[1]], shade);
    face(out, 'cladding', [p[0], q[0], qq[0], pp[0]], warm);
    face(out, 'cladding', [pp[1], qq[1], q[1], p[1]], seam);
    const open = (c) => opening(row, side, c, k, detail);
    if (!open(column - 1)) face(out, 'cladding', [p[0], pp[0], pp[1], p[1]], warm);
    if (!open(column + 2)) face(out, 'cladding', [qq[0], q[0], q[1], qq[1]], warm);
    if (detail === 3 && column % 3 === 0 && left[1] - left[0] > 2) {
      const glassFront = left.map((y) => at(y, angle(column, y), deep + 0.05));
      beam(out, 'metal', glassFront[0], glassFront[1], 0.08, 0.08, seam);
    }
  }
}

function shell(out, detail, k) {
  const slot = detail < 2 ? -0.04 : stripDepth;
  const around = (y, lip = 0) => ring(y, k, lip, slot);
  const skin = (lower, upper, color) => {
    for (let i = 0; i < lower.length; i++) {
      const j = (i + 1) % lower.length;
      const strip = isStrip(i, k);
      face(
        out,
        strip ? 'glass' : 'cladding',
        [lower[i], lower[j], upper[j], upper[i]],
        strip ? slate : color,
      );
    }
  };
  // Plain stretches keep the measured heights; courses with a lip are stepped like the panels.
  const plain =
    detail === 0
      ? [4.6, 26, 57.5, 84, 105, 125.5, 147.75]
      : detail === 1
        ? [0.4, 2.6, 4.6, 26, 36.5, 47, 57.5, 68, 78, 89, 99.5, 115, 125.5, 136, 141, 147.75]
        : null;
  let previous = around(-0.92);
  if (plain) {
    for (const y of plain) {
      const next = around(y);
      skin(previous, next, white);
      previous = next;
    }
  } else {
    const course = (y0, y1, count, lip) => {
      for (let i = 0; i < count; i++) {
        const a = y0 + ((y1 - y0) * i) / count,
          b = y0 + ((y1 - y0) * (i + 1)) / count;
        const foot = around(a, lip),
          head = around(b);
        skin(previous, foot, seam);
        skin(foot, head, white);
        previous = head;
      }
    };
    for (const y of [0.4, 2.6, 4.6, 15, 26]) {
      const next = around(y);
      skin(previous, next, white);
      previous = next;
    }
    course(26, 50, 9, 0.5);
    for (const y of [52, 57.5, 63, 68, 73, 78, 84, 89, 94, 99.5, 105]) {
      const next = around(y);
      skin(previous, next, white);
      previous = next;
    }
    course(105, 147.75, 13, 0.6);
  }
  if (detail === 0) {
    // Two window rows are drawn as one from afar, which keeps the light and dark stripes.
    const far = [
      [151.9, 25, 0, 0, 0],
      [161, 25, 0, 33, 18],
      [170, 30, 0, 33, 18],
      [179, 36, 0, 33, 18],
      [190, 60, 0, 40, 18],
    ];
    const edges = [147.75, 156.4, 165.5, 174.5, 184, 197.25];
    far.forEach((row, i) => windowCourse(out, 0, k, row, edges[i], edges[i + 1], 0));
  } else
    windowRows.forEach((row, i) => {
      const y0 = 147.75 + i * 4.5,
        foot = around(y0, detail > 1 ? 0.55 : 0),
        top = around(y0 + 4.5, detail > 1 ? 0.55 * 0.35 : 0);
      if (detail > 1) skin(previous, foot, seam);
      windowCourse(out, detail, k, row, y0, y0 + 4.5, detail > 1 ? 0.55 : 0);
      previous = top;
    });
  const cone = detail === 0 ? [207, shellTop] : [202, 207, 212.4, 217.6, shellTop];
  let foot = around(197.25);
  if (detail > 1) skin(previous, foot, seam);
  for (const [i, y] of cone.entries()) {
    const head = around(y);
    // The top courses are darker in the photograph.
    skin(foot, head, detail && i > 2 ? grey : white);
    foot = head;
    if (detail > 1 && i < cone.length - 1) {
      foot = around(y, -0.24);
      skin(head, foot, seam);
    }
  }
  const lid = foot.map((p) => [p[0] * 0.44, shellTop + 0.5, p[2] * 0.44]);
  for (let i = 0; i < foot.length; i++) {
    const j = (i + 1) % foot.length;
    face(out, 'cladding', [foot[i], foot[j], lid[j], lid[i]], grey);
  }
}

// The fold between two leaves of the cladding: height and meters from the middle of the strip.
const fold = [
  [4.8, 6.8],
  [26, 6.8],
  [50, 6.8],
  [75, 6.85],
  [100, 6.9],
  [115, 7.3],
  [130, 7.8],
  [143, 6.9],
  [155, 6],
  [170, 5.2],
  [180, 6.5],
  [197, 8.3],
  [207, 7.9],
  [214, 7.5],
];
function details(out, detail, k) {
  const arcs = [
    [1, 0],
    [-1, Math.PI],
  ];
  const angles = (y, side, count) => {
    const edge = stripAngle(y, side) + 0.02;
    return Array.from({ length: count + 1 }, (_, i) => edge + ((Math.PI - 2 * edge) * i) / count);
  };
  // Service galleries: a deck round each side of the shell, open at the strips, with a rail.
  for (const y of [56, 61, 66, 75.5, 80.5, 85.5]) {
    if (detail === 1 && (y === 61 || y === 80.5)) continue;
    for (const [side, base] of arcs) {
      const a = angles(y, side, detail === 1 ? 6 : k);
      const edge = (inset, h) => a.map((v) => at(y, base + v, inset).map((n, i) => (i === 1 ? h : n)));
      const rims = [edge(-0.1, y - 0.5), edge(1.45, y - 0.3), edge(1.45, y + 0.1), edge(-0.1, y + 0.1)];
      for (let r = 1; r < rims.length; r++)
        for (let i = 0; i < a.length - 1; i++)
          face(out, 'metal', [rims[r - 1][i], rims[r - 1][i + 1], rims[r][i + 1], rims[r][i]], rail);
      for (const i of [0, a.length - 1]) face(out, 'metal', rims.map((r) => r[i]), rail);
      if (detail === 1) continue;
      const stride = detail === 3 ? 1 : 2;
      for (const h of detail === 3 ? [0.65, 1.2] : [1.15])
        for (let i = 0; i < a.length - 1; i += stride) {
          const p = edge(1.38, y + h)[i],
            q = edge(1.38, y + h)[Math.min(i + stride, a.length - 1)];
          beam(out, 'metal', p, q, 0.07, 0.07, metalLite);
        }
      for (let i = 0; i < a.length; i += stride) {
        const p = edge(1.38, y)[i];
        beam(out, 'metal', p, [p[0], y + 1.2, p[2]], 0.07, 0.07, metalLite);
      }
    }
  }
  if (detail < 2) return;
  for (const base of [0, Math.PI]) {
    // Cross bars of the lift strips.
    for (let y = 5.5; y < 220; y += 4.5) {
      const p = at(y, base + stripAngle(y, 1), -stripDepth + 0.05),
        q = at(y, base - stripAngle(y, 1), -stripDepth + 0.05);
      beam(out, 'metal', p, q, 0.1, 0.1, metalLite);
    }
    const side = base ? -1 : 1;
    const line = [];
    for (let i = 1; i < fold.length; i++) {
      const [y0, m0] = fold[i - 1],
        [y1, m1] = fold[i];
      const parts = Math.max(1, Math.round((y1 - y0) / 4.5));
      for (let j = i === 1 ? 0 : 1; j <= parts; j++) {
        const y = y0 + ((y1 - y0) * j) / parts;
        line.push([y, Math.asin((m0 + ((m1 - m0) * j) / parts) / section(y)[1])]);
      }
    }
    for (let i = 1; i < line.length; i++) {
      // The window rows cover the fold.
      if (line[i][0] > 147 && line[i - 1][0] < 197) continue;
      const p = [];
      for (const [y, a] of [line[i - 1], line[i]])
        for (const d of [-0.012, 0.012]) p.push(at(y, base + side * (a + d), 0.36));
      face(out, 'metal', [p[0], p[1], p[3], p[2]], seam);
    }
  }
}

function mast(out, detail) {
  const n = detail ? 10 : 5;
  const shape = (y, w) => radialRing(y, w, w, n);
  const profile = [
    [shellTop - 1, 2.6],
    [250, 2.2],
    [290, 1.8],
    [320, 1.6],
    [345.6, 1.4],
    [347.4, 1.1],
    [349.4, 0.55],
    [368, 0.4],
    [369, 0.3],
  ];
  loft(
    out,
    'metal',
    (detail ? profile : profile.filter((_, i) => i !== 1 && i !== 3 && i !== 5)).map(([y, w]) =>
      shape(y, w),
    ),
    metal,
  );
  // Working platforms with a railing on short brackets.
  const platforms = [
    [246, 4],
    [271, 3.7],
    [295, 3.5],
    [318, 3.1],
    [345.6, 3],
  ];
  for (const [y, r] of detail ? platforms : platforms.filter((_, i) => i % 2 === 0))
    loft(
      out,
      'metal',
      detail
        ? [shape(y - 1, r * 0.55), shape(y, r), shape(y + 0.35, r), shape(y + 0.36, r * 0.5)]
        : [shape(y - 1.2, r * 0.5), shape(y, r), shape(y + 1.2, r * 0.5)],
      metalLite,
      { cap: false },
    );
  if (!detail) return;
  // The aerial is banded light and dark in the photograph.
  for (const y of [351, 355.4, 359.8, 364.2])
    loft(out, 'metal', [shape(y, 0.6), shape(y + 2.2, 0.55)], white);
  if (detail < 2) return;
  for (const [y, r] of platforms) {
    loft(out, 'metal', [shape(y + 1.35, r - 0.02), shape(y + 1.45, r - 0.02)], rail, { cap: false });
    for (const p of shape(y + 0.3, r - 0.05))
      beam(out, 'metal', p, [p[0], y + 1.4, p[2]], 0.08, 0.08, rail);
  }
  // Cable ladders and antenna panels break the outline of the lattice tube.
  for (let i = 0; i < 4; i++) {
    const a = 1.08 + (i * Math.PI) / 2,
      spot = (y, r) => [Math.cos(a) * r, y, Math.sin(a) * r];
    beam(out, 'metal', spot(231, 3.7), spot(244, 3.7), 0.7, 0.16, metalLite);
    for (const y of [233, 242]) beam(out, 'metal', spot(y, 2.2), spot(y, 3.7), 0.12, 0.12, metalLite);
    beam(out, 'metal', spot(326, 2.5), spot(343.6, 2.5), 0.35, 0.16, metalLite);
    for (const y of [328, 341]) beam(out, 'metal', spot(y, 1.3), spot(y, 2.5), 0.12, 0.12, metalLite);
  }
}

// Canopy edge plan points: each snapped to the nearest mapped OSM path (footways 1087066092 and
// 1087066087, steps 1087066090, service way 1025699994) and expressed in the frame whose +Z points at
// the covered OSM entrance passage 1087066094. Heights and floor levels are unchanged.
const ribbon = [
  [-72.7, -7.1, 1.28, 0.52],
  [-57.7, -3, 2.36, 0.78],
  [-39.6, 3.6, 3.34, 0.53],
  [-26.1, 9.3, 3.85, 0.18],
  [-13.8, 19.7, 4.05, -0.62],
  [-3, 28.6, 4.4, -1.43],
  [4.6, 34.2, 4.32, -1.61],
  [10.5, 28.4, 4.0, -1.64],
  [17.7, 21.4, 3.59, -1.73],
  [22.6, 16.6, 3.11, -1.89],
  [27, 9.6, 2.99, -1.72],
  [25.4, -7.8, 3.08, -0.53],
  [24.1, -21.6, 3.59, 0.72],
  [19.9, -35.9, 4.04, 1.55],
  [12.8, -45.4, 4.53, 2.34],
];
function podium(out, detail) {
  const inset = ([x, z, y], d, drop = 0) => {
    const n = Math.hypot(x, z);
    return [x - (x * d) / n, y - drop, z - (z * d) / n];
  };
  for (let i = 1; i < ribbon.length; i++) {
    const p = ribbon[i - 1],
      q = ribbon[i];
    const a = inset(p, 0),
      b = inset(q, 0),
      u = inset(p, 4.25),
      v = inset(q, 4.25);
    const aa = inset(p, 0.19, 0.81),
      bb = inset(q, 0.19, 0.81);
    panel(out, 'paving', a, b, v, u, white);
    panel(out, 'cladding', aa, bb, b, a, white);
    if (i >= 3 && i <= 12) {
      const floorP = p[3],
        floorQ = q[3];
      const pa = inset(p, 0.58, p[2] - floorP),
        pb = inset(q, 0.58, q[2] - floorQ);
      const topP = inset(p, 0.51, 0.8),
        topQ = inset(q, 0.51, 0.8);
      panel(out, 'foyer', pa, pb, topQ, topP, darkGlass);
      const plinthP = [pa[0], floorP - 0.72, pa[2]],
        plinthQ = [pb[0], floorQ - 0.72, pb[2]];
      panel(out, 'concrete', plinthP, plinthQ, pb, pa, stone);
      const innerP = inset(p, 5.61, 0.92),
        innerQ = inset(q, 5.61, 0.92);
      panel(
        out,
        'concrete',
        innerP,
        innerQ,
        [innerQ[0], floorQ - 0.5, innerQ[2]],
        [innerP[0], floorP - 0.5, innerP[2]],
        seam,
      );
      panel(out, 'concrete', aa, bb, innerQ, innerP, warm);
      if (detail)
        for (let j = 0; j < 3; j++) {
          const t = j / 3,
            mix = (a, b) => a.map((x, k) => x + (b[k] - x) * t);
          beam(out, 'metal', mix(pa, pb), mix(topP, topQ), 0.06, 0.07, metal);
        }
      if (detail >= 2 && i === 5) {
        const doors = [0.48, 0.57, 0.66, 0.75].map((t) => [
          pa[0] + (pb[0] - pa[0]) * t,
          pa[1] + (pb[1] - pa[1]) * t,
          pa[2] + (pb[2] - pa[2]) * t + 0.07,
        ]);
        const header = doors.map(([x, y, z]) => [x, y + 2.64, z]);
        for (let j = 0; j < doors.length; j++)
          beam(out, 'metal', doors[j], header[j], 0.067, 0.075, rail);
        beam(out, 'metal', header[0], header.at(-1), 0.078, 0.087, rail);
      }
    }
  }
  if (!detail) return;
  // Supports keep their segment, fraction and offset along the canopy edge.
  for (const [x, z, roofHeight, foot] of [
    [-51.2, -0.6, 2.38, 1.46],
    [-30.4, 7.2, 3.56, 0.12],
    [25.1, 10.3, 2.94, -1.98],
    [20.5, -33, 4.0, 1.48],
  ]) {
    box(
      out,
      'metal',
      [x - 0.21, foot, z - 0.21],
      [x + 0.21, roofHeight - 0.77, z + 0.21],
      metalLite,
    );
  }
}

function tower(out, detail) {
  // Parts of each side of the shell between the two strips.
  const k = [5, 10, 14, 24][detail];
  shell(out, detail, k);
  if (detail) details(out, detail, k);
  mast(out, detail);
  podium(out, detail);
}
export const buildSkyline = outward((out) => tower(out, 0), { ground: ['paving'], grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => tower(out, 1), { ground: ['paving'], grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => tower(out, 2), { ground: ['paving'], grade: -3 });
export const buildCloseup = outward((out) => tower(out, 3), { ground: ['paving'], grade: -3 });
