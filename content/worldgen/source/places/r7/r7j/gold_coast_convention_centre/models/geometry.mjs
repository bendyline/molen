import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  wall: { graph: 'concrete_panel', slot: 'wall', roughness: 0.87, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.76, metallic: 0.23 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.3 },
  glazing: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.37, metallic: 0.15 },
};
const base = [0.63, 0.63, 0.59];
const pale = [0.86, 0.86, 0.79];
const roof = [0.91, 0.91, 0.85];
const frame = [0.59, 0.64, 0.61];
const tinted = [0.28, 0.4, 0.45];
const darker = [0.32, 0.42, 0.46];
const footprint = [
  [118.83, 23.63],
  [123.41, 23.34],
  [123.61, 11.09],
  [127.05, 10.99],
  [127.1, -22.54],
  [123.96, -22.74],
  [124.14, -35.34],
  [119.57, -35.36],
  [119.47, -44.79],
  [57.05, -45.24],
  [57, -46.89],
  [25.52, -47],
  [25.62, -47.97],
  [-31.88, -47.91],
  [-31.88, -50.66],
  [-41.59, -50.75],
  [-100.34, -51.08],
  [-99.03, -42.02],
  [-108.5, -39.87],
  [-120.66, -36.55],
  [-121.33, -22.94],
  [-124.11, -22.99],
  [-124.11, -17.71],
  [-126.88, -17.72],
  [-126.98, -12.01],
  [-121.29, -12.15],
  [-121.54, 16.96],
  [-127.04, 17.13],
  [-127.1, 22.64],
  [-124.47, 22.54],
  [-124.38, 27.46],
  [-121.6, 27.45],
  [-121.32, 33.55],
  [-120.99, 40.93],
  [-106.27, 45.29],
  [-95.76, 47.47],
  [-86.26, 48.98],
  [-86.28, 50.81],
  [-83.11, 50.86],
  [-78.14, 50.92],
  [-78.06, 49.48],
  [-65.8, 50.35],
  [-54.25, 49.92],
  [-54.16, 51.08],
  [-48.83, 50.98],
  [-45.98, 50.93],
  [-45.94, 49.17],
  [-33.91, 47.22],
  [-22.83, 45.07],
  [-4.89, 40.8],
  [-4.95, 40.1],
  [3.18, 38.74],
  [14.97, 37.61],
  [26.12, 37.24],
  [26.07, 39.08],
  [37.57, 39.21],
  [37.71, 37.98],
  [45, 37.92],
  [45, 39.01],
  [56.86, 38.94],
  [56.91, 36.23],
  [56.9, 35.98],
  [73.57, 36.09],
  [73.64, 39.27],
  [85.07, 39.51],
  [85.12, 38.26],
  [93.51, 38.3],
  [93.51, 39.49],
  [99.85, 39.54],
  [105.34, 39.55],
  [105.4, 37.8],
  [109.63, 37.67],
  [118.57, 37.59],
];

function surface(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}
function horizontal(out, slot, outline, y, tint, top) {
  const indices = earcut(outline.flat(), [], 2);
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices
      .slice(i, i + 3)
      .map((index) => [outline[index][0], y, outline[index][1]]);
    if (normalFor(...points)[1] > 0 !== top) points.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      [0, top ? 1 : -1, 0],
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tint,
    );
  }
}

function shell(out, detail) {
  const outline = detail === 0 ? footprint.filter((_, i) => i % 3 === 0) : footprint;
  const walls = (a, b, low, high, slot, tint) =>
    surface(
      out,
      slot,
      [
        [a[0], low, a[1]],
        [b[0], low, b[1]],
        [b[0], high, b[1]],
        [a[0], high, a[1]],
      ],
      tint,
    );
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i];
    const b = outline[(i + 1) % outline.length];
    walls(a, b, 0, 1.28, 'base', base);
    const front = Math.min(a[1], b[1]) > 26;
    walls(a, b, 1.28, 9.89, front ? 'glazing' : 'wall', front ? tinted : pale);
    walls(a, b, 9.89, 10.61, 'steel', frame);
    if (front && detail > 0) {
      const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail === 2 ? 2.55 : 5.8));
      for (let j = 1; j < count; j++) {
        const x = a[0] + ((b[0] - a[0]) * j) / count;
        const z = a[1] + ((b[1] - a[1]) * j) / count;
        box(out, 'steel', [x - 0.07, 1.28, z - 0.09], [x + 0.07, 9.89, z + 0.09], frame);
      }
      walls([a[0], a[1] + 0.036], [b[0], b[1] + 0.036], 5.34, 5.61, 'steel', frame);
    }
  }
  horizontal(out, 'base', outline, 0, base, false);
  horizontal(out, 'roof', outline, 10.61, pale, true);
}

function arena(out, detail) {
  const segments = [14, 26, 42][detail];
  const curve = (angle, scale, y) => [
    -68.3 + 51.5 * scale * Math.cos(angle),
    y + 1.2 * Math.sin(angle) * scale,
    -4.2 + 41.4 * scale * Math.sin(angle),
  ];
  const rounded = [
    [0.987, 10.49],
    [0.987, 14.64],
    [0.96, 17.21],
    [0.86, 20.44],
    [0.72, 22.17],
    [0.56, 23.14],
    [0.29, 23.63],
    [0.08, 23.84],
  ];
  const select =
    detail === 0 ? rounded.filter((_, i) => i % 2 === 0 || i === rounded.length - 1) : rounded;
  const rings = select.map(([scale, y]) =>
    Array.from({ length: segments }, (_, i) => curve((-2 * Math.PI * i) / segments, scale, y)),
  );
  loft(out, 'roof', rings, roof);
  const cuts = [9, 20, 33][detail];
  for (let i = 0; i < cuts; i++) {
    const a = 0.17 + ((Math.PI - 0.34) * i) / cuts;
    const b = 0.17 + ((Math.PI - 0.34) * (i + 1)) / cuts;
    const u = (t, outer) => [
      -68.3 + (outer ? 56.2 : 48.3) * Math.cos(t),
      16.38 + 4.61 * Math.sin(t) + (outer ? -0.86 : 0),
      -0.64 + (outer ? 47.2 : 35.64) * Math.sin(t),
    ];
    const strip = [u(a, true), u(b, true), u(b, false), u(a, false)];
    if (normalFor(...strip.slice(0, 3))[1] < 0) strip.reverse();
    surface(out, 'roof', strip, [0.9, 0.88, 0.83]);
    const down = (p) => [p[0], p[1] - 0.764, p[2]];
    surface(out, 'steel', [u(b, true), u(a, true), down(u(a, true)), down(u(b, true))], frame);
    if (detail > 0 && i % 2 === 1) {
      const tip = down(u(a, true));
      beam(out, 'steel', [tip[0], 10.62, Math.min(44.8, tip[2])], tip, 0.27, 0.25, frame);
    }
  }
}

function exhibit(out, detail) {
  const panels = [4, 8, 14][detail];
  for (const [x0, x1, z0, z1, ridge] of [
    [-11, 38, -43.1, 29.4, 18.42],
    [38, 122, -43.4, 28.58, 21.3],
  ]) {
    const at = (x, t) => [x, 11.41 + (ridge - 11.41) * Math.sin(t * Math.PI), z0 + (z1 - z0) * t];
    for (let i = 0; i < panels; i++) {
      const a = i / panels,
        b = (i + 1) / panels;
      const p = [at(x0, a), at(x1, a), at(x1, b), at(x0, b)];
      surface(out, 'roof', p.reverse(), i % 2 ? roof : [0.86, 0.88, 0.85]);
      const e1 = at(x0, a),
        e2 = at(x0, b),
        f1 = at(x1, a),
        f2 = at(x1, b);
      surface(out, 'wall', [e1, e2, [x0, 10.61, e2[2]], [x0, 10.61, e1[2]]], pale);
      surface(out, 'wall', [f2, f1, [x1, 10.61, f1[2]], [x1, 10.61, f2[2]]], pale);
      if (detail === 2) {
        const x = x0 + (x1 - x0) * 0.48;
        beam(out, 'steel', at(x, a), at(x, b), 0.095, 0.08, frame);
      }
    }
    box(out, 'steel', [x0, 10.35, z1 - 0.23], [x1, 11.45, z1 + 0.23], frame);
  }
}

function lobby(out, detail) {
  box(out, 'base', [-14.8, 0, 41.26], [44.3, 1.33, 48.39], base);
  box(out, 'glazing', [-14.8, 1.33, 41.26], [44.3, 7.44, 47.91], darker);
  box(out, 'roof', [-17.9, 7.44, 37.85], [47.1, 8.02, 49.72], pale);
  if (detail) {
    for (let x = -14.9; x <= 44.9; x += detail === 2 ? 3.44 : 6.88) {
      beam(out, 'steel', [x, 1.34, 48.47], [x - 0.64, 7.44, 48.47], 0.16, 0.29, frame);
    }
  }
}

function centre(out, detail) {
  shell(out, detail);
  arena(out, detail);
  exhibit(out, detail);
  lobby(out, detail);
}

export const buildSkyline = outward((out) => centre(out, 0));
export const buildDistrict = outward((out) => centre(out, 1));
export const buildMaster = outward((out) => centre(out, 2));
