/** Sinan Erdem Dome: a spherical shell between two flat sides, six rib ends and curved arrival fronts. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, prism, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { roofOutline } from './alignment.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.73, metallic: 0.25 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.25 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-green arena glazing',
    roughness: 0.35,
    metallic: 0.13,
  },
};
const pale = rgb('c6c5bd');
const panel = rgb('bab9b1');
const base = rgb('5b5d5b');
const metal = rgb('a9aaa4');
const rim = rgb('9fa19c');
const recess = rgb('8f918c');
const shell = rgb('b0b2ad');
const dark = rgb('4b4e53');
const shade = rgb('6d6e6c');
const step = rgb('a5a39b');
const teal = rgb('3f7078');
const tealLite = rgb('4c7d84');
const doorGlass = rgb('2f3a3e');
const mullion = rgb('86a6ab');
const deck = rgb('9a9b96');

// Arrival fronts and nose in the model frame: station along the axis, west line, east line. Taken from
// OSM body parts 325730125 and 325730126, and from the arena way beyond them.
const wallOutline = [
  [-79, -13, 12.8],
  [-74.7, -27.4, 22.5],
  [-69.4, -41.5, 34],
  [-57.3, -49.5, 48],
  [-46.5, -54.7, 53.8],
  [-30.6, -59.5, 57.4],
  [-12, -61.4, 58.6],
  [6, -60.9, 56.7],
  [18.3, -57.9, 53.3],
  [32.2, -52.5, 47.9],
  [38.7, -49.3, 43.7],
  [47, -43, 37.8],
  [54.7, -37.2, 30.5],
  [59.7, -28.3, 25.5],
  [63.5, -27, 18.3],
  [77, -20.3, 9.3],
  [90, -13.8, 0.5],
];
const along = (rows, x, column) => {
  const i = rows.findIndex(([s]) => s >= x);
  if (i <= 0) return rows[i === 0 ? 0 : rows.length - 1][column];
  const a = rows[i - 1],
    b = rows[i];
  return a[column] + ((b[column] - a[column]) * (x - a[0])) / (b[0] - a[0]);
};
const wallZ = (x, side) => along(wallOutline, x, side > 0 ? 2 : 1);
const roofZ = (x, side) => {
  const z = along(roofOutline, x, side > 0 ? 2 : 1);
  return side > 0 ? Math.min(z, wallZ(x, side)) : Math.max(z, wallZ(x, side));
};

// The shell is part of a sphere. Its height and radius follow the upper edge of the flat west side,
// read from the open photograph of the west entrance.
const apex = 39.1;
const shellY = (x, z) => apex - ((x + 9) ** 2 + z * z) / 320;
const rimDepth = 2.6;
const rimLow = (x, side) => shellY(x, roofZ(x, side)) - rimDepth;
/** The bands of the arrival fronts rise to the middle and fall to both ends. */
const fall = (x) => 0.0014 * (x + 8) ** 2;
const floor = 4;
const soffit = 9.6;
const sill = 11.4;
const under = (x, side, y) => Math.min(y, rimLow(x, side) - 0.02);
const levels = {
  glass: (x) => Math.max(15.9 - fall(x), sill),
  pale: (x) => Math.max(17.5 - fall(x), sill + 0.5),
  middle: (x) => levels.pale(x) + 0.42 * (levels.dark(x) - levels.pale(x)),
  dark: (x) => Math.max(21.1 - fall(x), sill + 1),
  strip: (x) => Math.max(21.8 - fall(x), sill + 1.4),
  parapet: (x) => Math.max(23.3 - fall(x), sill + 2),
};

// Rib arms: station, side, outer end, height of the outer end. Outlines from OSM roof parts.
const ribs = [
  { x: 21.6, side: -1, end: -60.8, top: 22.7, pier: true },
  { x: -14.9, side: -1, end: -58.8, top: 27.1 },
  { x: -49.6, side: -1, end: -56.8, top: 22.7, pier: true },
  { x: 25.9, side: 1, end: 54.5, top: 22.7, pier: true },
  { x: -10.6, side: 1, end: 56.5, top: 27.1 },
  { x: -45.2, side: 1, end: 58.6, top: 22.7, pier: true },
];
// The open photograph shows the west porch. The east porch repeats it between the ribs on that side.
const shift = (side) => (side > 0 ? 4.5 : 0);
const porch = [-41.4, 11.4];
const columns = [-41.2, -36, -30.9, -25.6, -8.9, -2.5, 3.6, 11.2];
const solid = [-19.6, -12.6];
const flights = [
  [-41.2, -36],
  [-30.9, -25.6],
  [-8.9, -2.5],
  [3.6, 11.2],
];
const porchDepth = 4;
// Ground in front of the stairs, meters from the model base: open terrain at the four flights.
const toes = { '-1': [1.2, 1.0, 0.1, -0.5], 1: [-1.75, -1.8, -1.85, -1.85] };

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
    if (doubleArea(a, b, c) > 2e-3)
      out.addTriangle(key, 'palette:#ffffff', [a, b, c], normalFor(a, b, c), corner, color);
  };
  if (p.length === 3) triangle(...p);
  if (p.length !== 4) return;
  const n = normalFor(p[0], p[1], p[2]),
    m = normalFor(p[0], p[2], p[3]);
  const flat =
    doubleArea(p[0], p[1], p[2]) > 2e-3 &&
    doubleArea(p[0], p[2], p[3]) > 2e-3 &&
    n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > 0.9995;
  if (flat) quad(out, key, p, n, color);
  else {
    triangle(p[0], p[1], p[2]);
    triangle(p[0], p[2], p[3]);
  }
}
/** A closed block between a lower and an upper outline with the same number of corners. */
function block(out, key, low, high, color, { bottom = true } = {}) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    face(out, key, [low[i], low[j], high[j], high[i]], color);
  }
  face(out, key, high, color);
  if (bottom) face(out, key, [...low].reverse(), color);
}

/** A thin sheet in front of a wall, seen from its own side; points run to the north, then up. */
const sheet = (out, key, points, side, color) =>
  face(out, key, side < 0 ? [...points].reverse() : points, color);

/** Stations along the axis, shared by both fronts and the shell so that their edges meet. */
const spacing = [
  [-79, -57.3, -49.6, -26, -4, 21.6, 38.7, 60, 77, 90],
  [-79, -69.4, -57.3, -49.6, -26, -12, 0, 21.6, 32.2, 47, 60, 77, 90],
  [-79, -74.7, -69.4, -63, -57.3, -49.6, -45.2, -31, -24, -18, -12, -6, 0, 6, 21.6, 25.9, 32.2, 38.7, 47, 54.7, 60, 63.5, 70, 77, 90],
  [-79, -74.7, -69.4, -66, -63, -60, -57.3, -53, -49.6, -45.2, -33.5, -30.6, -27, -24, -21, -18, -15, -12, -9, -6, -3, 0, 3, 6, 9, 13.5, 18.3, 21.6, 25.9, 29, 32.2, 35.5, 38.7, 43, 47, 51, 54.7, 57, 60, 63.5, 67, 70, 73.5, 77, 83, 90],
];
const axis = (detail) =>
  [...spacing[detail], ...(detail ? porch.flatMap((x) => [x, x + shift(1)]) : [])].sort((a, b) => a - b);
/** The same stations on one side; both edges of its porch come twice, outside and inside. */
function stations(detail, side) {
  const [south, north] = porch.map((x) => x + shift(side));
  return axis(detail).flatMap((x) => {
    const inside = detail > 0 && x > south && x < north;
    if (!detail || (x !== south && x !== north)) return [{ x, inside }];
    const pair = [
      { x, inside: false },
      { x, inside: true },
    ];
    return x === south ? pair : pair.reverse();
  });
}

function envelope(out, detail) {
  const middle = (x) => x > -50 && x < 26;
  for (const side of [-1, 1]) {
    const list = stations(detail, side);
    // Steps of the wall from the ground to the rim: height, distance behind the front line.
    const course = ({ x, inside }) => {
      const nose = x >= 60;
      const deep = inside ? porchDepth : 0,
        g = detail && !nose ? 0.16 : 0;
      const y = (n) => (nose ? under(x, side, n) : n);
      const behind = Math.abs(wallZ(x, side) - roofZ(x, side));
      const lip = nose ? 0 : Math.min(0.7, behind),
        flat = nose ? 0 : behind + 1.1;
      const top = y(levels.parapet(x));
      const low = rimLow(x, side);
      return [
        [-4.2, 0],
        [y(floor), 0],
        [y(floor), deep],
        [y(soffit), deep],
        [y(soffit), 0],
        [y(sill), 0],
        [y(sill), g],
        [y(levels.glass(x)), g],
        [y(levels.glass(x)), 0],
        [y(levels.pale(x)), 0],
        [y(levels.middle(x)), 0],
        [y(levels.dark(x)), 0],
        [y(levels.dark(x)), g],
        [y(levels.strip(x)), g],
        [y(levels.strip(x)), 0],
        [top, 0],
        [top, lip],
        [top - (nose ? 0 : 0.6), flat],
        [low, flat],
        [low, behind],
        [low + rimDepth, behind],
      ].map(([h, d]) => [x, h, wallZ(x, side) - side * d]);
    };
    const paint = (row, a, b) => {
      const x = (a.x + b.x) / 2,
        nose = x > 60,
        inner = middle(x);
      return [
        ['concrete', inner ? base : pale],
        ['concrete', step],
        a.inside && b.inside ? ['glass', doorGlass] : ['concrete', pale],
        ['concrete', shade],
        ['concrete', pale],
        ['concrete', panel],
        nose || x < -68 ? ['concrete', pale] : ['glass', teal],
        ['concrete', panel],
        ['concrete', nose ? pale : panel],
        ['trim', nose ? pale : dark],
        ['trim', nose || !inner ? pale : dark],
        ['trim', dark],
        nose ? ['concrete', pale] : ['glass', tealLite],
        ['trim', metal],
        ['trim', nose ? pale : metal],
        ['trim', metal],
        ['roof', deck],
        ['roof', recess],
        ['roof', shade],
        ['roof', rim],
      ][row];
    };
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1],
        b = list[i];
      const p = course(a),
        q = course(b);
      for (let r = 1; r < p.length; r++) {
        // Side walls of the porch belong to the pale wall.
        const [key, tint] =
          a.x === b.x ? ['concrete', pale] : paint(r - 1, a, b);
        face(out, key, [p[r - 1], q[r - 1], q[r], p[r]], tint);
      }
    }
  }
  // Closed south end below the shell, and the tip of the nose.
  for (const x of [-79, 90]) {
    const w = wallZ(x, -1),
      e = wallZ(x, 1),
      rw = roofZ(x, -1),
      re = roofZ(x, 1);
    const cut = [4, 6, 8, 12][detail];
    const foot = (t) => [x, -4.2, w + (e - w) * t];
    for (let i = 0; i < cut; i++) {
      const z0 = rw + ((re - rw) * i) / cut,
        z1 = rw + ((re - rw) * (i + 1)) / cut;
      face(out, 'concrete', [foot(i / cut), foot((i + 1) / cut), [x, shellY(x, z1) - rimDepth, z1], [x, shellY(x, z0) - rimDepth, z0]], pale);
      face(out, 'roof', [[x, shellY(x, z0) - rimDepth, z0], [x, shellY(x, z1) - rimDepth, z1], [x, shellY(x, z1), z1], [x, shellY(x, z0), z0]], rim);
    }
  }
}

function roofShell(out, detail) {
  const xs = axis(detail);
  const parts = [4, 6, 8, 12][detail];
  const at = (x, t) => {
    const z = roofZ(x, -1) + (roofZ(x, 1) - roofZ(x, -1)) * t;
    return [x, shellY(x, z), z];
  };
  for (let i = 1; i < xs.length; i++)
    for (let j = 0; j < parts; j++)
      face(
        out,
        'roof',
        [at(xs[i - 1], j / parts), at(xs[i - 1], (j + 1) / parts), at(xs[i], (j + 1) / parts), at(xs[i], j / parts)],
        shell,
      );
}

function ribEnd(out, detail, { x, side, end, top, pier }) {
  const inner = roofZ(x, side) - side * 1.5;
  const low = pier ? 17 : 20;
  const w = 3.17;
  const lift = shellY(x, inner) - 0.7;
  const outline = (outerY, innerY) => [
    [x - w, outerY, end],
    [x + w, outerY, end],
    [x + w, innerY, inner],
    [x - w, innerY, inner],
  ];
  block(out, 'trim', outline(low, 19.4), outline(top, lift), metal);
  if (detail > 1)
    // Upright joints of the sheet metal on the end of the arm.
    for (let i = 1; i < (detail === 3 ? 12 : 6); i++) {
      const u = x - w + (2 * w * i) / (detail === 3 ? 12 : 6);
      box(out, 'trim', [u - 0.04, pier ? 17 : 23.2, Math.min(end, end + side * 0.05)], [u + 0.04, top - 0.25, Math.max(end, end + side * 0.05)], rim);
    }
  if (!pier) return;
  const front = end + side * 0.3,
    back = wallZ(x, side) - side * 3;
  const slab = (x0, x1, y0, y1, grow, tint) =>
    box(
      out,
      'concrete',
      [x0 - grow, y0, Math.min(front + side * grow, back)],
      [x1 + grow, y1, Math.max(front + side * grow, back)],
      tint,
    );
  // Two shafts with a groove between them, each with a corbelled head.
  slab(x - 3.85, x + 3.85, -4.2, detail ? 14 : 17, detail ? -0.45 : 0, panel);
  if (!detail) return;
  slab(x - 1.3, x + 1.3, 13.9, 17.05, -0.45, panel);
  for (const s of [-1, 1]) {
    const a = s < 0 ? x - 3.9 : x + 1.15,
      b = a + 2.75;
    slab(a, b, -4.2, 14.02, 0, pale);
    slab(a, b, 13.98, 16.05, 0.05, shade);
    slab(a, b, 16, 17.02, 0.5, pale);
    if (detail < 2) continue;
    for (const y of [14.05, 14.6, 15.15]) slab(a, b, y, y + 0.32, 0.4, pale);
    if (detail === 3)
      for (let i = 0; i < 5; i++) {
        const u = a + 0.15 + i * 0.55;
        box(out, 'concrete', [u, 15.55, Math.min(front, front + side * 0.42)], [u + 0.26, 16.02, Math.max(front, front + side * 0.42)], pale);
      }
  }
}

function porchFront(out, detail, side) {
  const s = shift(side);
  const z = (x) => wallZ(x, side);
  const span = (a, b) => [Math.min(a, b), Math.max(a, b)];
  const slab = (key, x0, x1, y0, y1, near, far, tint) => {
    const [za, zb] = span(z((x0 + x1) / 2) - side * near, z((x0 + x1) / 2) - side * far);
    box(out, key, [x0, y0, za], [x1, y1, zb], tint);
  };
  // Closed wall in the middle of the porch.
  {
    const [a, b] = solid.map((x) => x + s);
    const row = (y, d) => [a, b].map((x) => [x, y, z(x) - side * d]);
    const ringAt = (y) => [...row(y, 0.05), ...row(y, porchDepth + 0.2).reverse()];
    block(out, 'concrete', ringAt(floor - 0.05), ringAt(soffit + 0.05), panel);
  }
  if (detail)
    for (const c of columns) {
      slab('concrete', c + s - 0.55, c + s + 0.55, floor - 0.05, 6.5, 0.05, 1.15, base);
      slab('concrete', c + s - 0.5, c + s + 0.5, 6.45, soffit + 0.05, 0.1, 1.1, pale);
    }
  // Glazed bays between the porch and the piers.
  const piers = ribs.filter((r) => r.pier && r.side === side).map((r) => r.x).sort((a, b) => a - b);
  for (const [a, b] of [
    [piers[0] + 3.95, porch[0] + s - 0.4],
    [porch[1] + s + 0.4, piers[1] - 3.95],
  ]) {
    const p = (x, y) => [x, y, z(x) + side * 0.14];
    const n = detail > 1 ? 4 : detail ? 2 : 1;
    const x = (i) => a + ((b - a) * i) / n;
    for (let i = 0; i <= n; i++) {
      if (i < n)
        sheet(out, 'glass', [p(x(i), 1.7), p(x(i + 1), 1.7), p(x(i + 1), soffit - 0.1), p(x(i), soffit - 0.1)], side, teal);
      if (detail > 1) beam(out, 'trim', p(x(i), 1.6), p(x(i), soffit - 0.05), 0.1, 0.14, mullion);
    }
  }
  const steps = [1, 5, 11, 22][detail];
  flights.forEach(([x0, x1], i) => {
    const a = x0 + s + 0.5,
      b = x1 + s - 0.5;
    const toe = toes[side][i],
      run = 1.75 * (floor - toe);
    const line = (d, y) => [a, b].map((x) => [x, y, z(x) + side * d]);
    if (!detail) {
      const [p, q] = line(0, floor),
        [r, t] = line(run, toe - 0.4);
      face(out, 'concrete', [p, q, t, r], step);
      for (const x of [a, b]) face(out, 'concrete', [[x, floor, z(x)], [x, toe - 0.4, z(x) + side * run], [x, -4.2, z(x)]], step);
      return;
    }
    for (let j = 0; j < steps; j++) {
      const y0 = j ? toe + ((floor - toe) * j) / steps : toe - 0.8,
        y1 = toe + ((floor - toe) * (j + 1)) / steps;
      const d0 = run * (1 - j / steps),
        d1 = run * (1 - (j + 1) / steps);
      const [p, q] = line(d0, y0),
        [r, t] = line(d0, y1),
        [u, v] = line(d1, y1);
      face(out, 'concrete', [p, q, t, r], step);
      face(out, 'concrete', [r, t, v, u], step);
    }
    for (const [x, w] of [
      [a, -0.42],
      [b, 0.42],
    ]) {
      const e = (d, y) => [
        [x, y, z(x) + side * d],
        [x + w, y, z(x) + side * d],
      ];
      const low = [...e(-0.1, -3.4), ...e(run + 0.3, -3.4).reverse()],
        high = [...e(-0.1, floor + 1), ...e(run + 0.3, toe + 0.95).reverse()];
      block(out, 'concrete', low, high, base, { bottom: false });
    }
  });
  if (detail < 2) return;
  // Railing of the terrace between the flights, and the joints of the glazing.
  const rail = (x0, x1) => {
    for (const y of [floor + 0.55, floor + 1.05])
      beam(out, 'trim', [x0, y, z(x0) - side * 0.25], [x1, y, z(x1) - side * 0.25], 0.06, 0.06, metal);
  };
  rail(-36 + s, -30.9 + s);
  rail(-2.5 + s, 3.6 + s);
  const count = detail === 3 ? 74 : 36;
  for (let i = 0; i <= count; i++) {
    const x = -65 + s * 0.5 + ((118 + s * 0.5) * i) / count;
    if (piers.some((q) => Math.abs(q - x) < 4)) continue;
    const top = under(x, side, levels.glass(x));
    if (top - sill > 0.6)
      beam(out, 'trim', [x, sill, z(x) - side * 0.12], [x, top, z(x) - side * 0.12], 0.09, 0.12, mullion);
    if (detail === 3 && i % 2 === 0)
      beam(out, 'trim', [x, levels.dark(x), z(x) - side * 0.12], [x, levels.strip(x), z(x) - side * 0.12], 0.09, 0.12, mullion);
  }
  const back = detail === 3 ? 34 : 17;
  for (let i = 1; i < back; i++) {
    const x = porch[0] + s + ((porch[1] - porch[0]) * i) / back;
    if (x > solid[0] + s - 0.3 && x < solid[1] + s + 0.3) continue;
    beam(out, 'trim', [x, floor, z(x) - side * (porchDepth - 0.05)], [x, soffit, z(x) - side * (porchDepth - 0.05)], 0.12, 0.12, metal);
  }
}

// Low corner wings and the south end, from the arena way. The walls stand up to the height of the
// closed panels; the open mesh screens above them are left out.
const wings = [
  { top: 12.3, plan: [[36, -47], [32.2, -52.42], [61.86, -54.16], [50.14, -40.69], [47, -38]] },
  { top: 12.3, plan: [[36, 42], [37.3, 44.45], [66.35, 43.46], [53.6, 31.33], [50, 31]] },
  { top: 15.4, plan: [[-66, -29.3], [-66, -42.5], [-67.9, -52.2], [-76.7, -41.7], [-83.4, -29.3]] },
  { top: 15.4, plan: [[-66, -29.3], [-83.4, -29.3], [-88.05, -16.7], [-90.35, -2.4], [-90.2, 6.4], [-88.6, 16.2], [-85.4, 26.4], [-66, 26.4]] },
  { top: 15.4, plan: [[-66, 26.4], [-85.4, 26.4], [-80.85, 35.5], [-74.55, 43.3], [-66, 43.3]] },
  { top: 15.4, plan: [[-54, 43.3], [-74.55, 43.3], [-79.5, 49.8], [-55.6, 49.05]] },
];
function lowWings(out, detail) {
  for (const { top, plan } of wings) {
    prism(out, 'concrete', detail || plan.length < 8 ? plan : plan.filter((_, i) => i % 3 !== 2), -4.2, top, pale);
  }
  if (detail < 2) return;
  // Two arched windows beside the south pier and the small square ones of the north wing.
  for (const c of [-55.5, -61.3]) {
    const p = (x, y) => [x, y, wallZ(x, -1) - 0.08];
    const n = detail === 3 ? 10 : 6;
    const arcs = Array.from({ length: n + 1 }, (_, i) => p(c - 1.7 * Math.cos((Math.PI * i) / n), 6 + 1.7 * Math.sin((Math.PI * i) / n)));
    sheet(out, 'glass', [p(c - 1.7, 2.4), p(c + 1.7, 2.4), p(c + 1.7, 6), p(c - 1.7, 6)], -1, teal);
    for (let i = 1; i < n; i++) face(out, 'glass', [arcs[0], arcs[i], arcs[i + 1]], teal);
  }
  for (let i = 0; i < 6; i++) {
    const x = 37.5 + i * 4,
      z = -52.42 - ((x - 32.2) * 1.74) / 29.66 - 0.07;
    sheet(out, 'glass', [[x, 7.3, z], [x + 0.9, 7.3, z - 0.053], [x + 0.9, 8.2, z - 0.053], [x, 8.2, z]], -1, doorGlass);
  }
}

function buildArena(out, detail) {
  envelope(out, detail);
  roofShell(out, detail);
  for (const item of ribs) ribEnd(out, detail, item);
  porchFront(out, detail, 1);
  porchFront(out, detail, -1);
  lowWings(out, detail);
}
export const buildSkyline = outward((out) => buildArena(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildArena(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => buildArena(out, 2), { grade: -2, maxTriangles: 16000 });
export const buildCloseup = outward((out) => buildArena(out, 3), { grade: -2 });
