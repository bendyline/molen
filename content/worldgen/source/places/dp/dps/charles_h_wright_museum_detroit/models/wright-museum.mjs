/** The Wright's circular entrance rotunda, shallow glazed dome and stone galleries. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.87, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.17 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'rotunda blue-green glass',
    slot: 'window',
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [0.48, 0.67, 0.7, 0.77],
    roughness: 0.26,
    metallic: 0.08,
  },
  dome: {
    localRef: 'palette:#fefefe',
    name: 'dome glazing',
    slot: 'roof',
    doubleSided: true,
    roughness: 0.24,
    metallic: 0.12,
  },
};
const stone = [0.71, 0.69, 0.633];
const pale = [0.759, 0.735, 0.676];
const ash = [0.58, 0.565, 0.522];
const shadow = [0.446, 0.493, 0.475];
const dark = [0.39, 0.53, 0.56];
const light = [0.53, 0.668, 0.697];
const ref = 'palette:#ffffff';
const center = [-17, 12];
const radius = 22.9;
const tau = 2 * Math.PI;
function point(angle, r, y) {
  return [center[0] + r * Math.cos(angle), y, center[1] + r * Math.sin(angle)];
}
function face(out, slot, p, c) {
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), c);
}
function triangle(out, slot, p, c) {
  out.addTriangle(
    slot,
    ref,
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    c,
  );
}
function slab(out, slot, x0, z0, x1, z1, y0, y1, c) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], c);
}
function shellBand(out, slot, a, b, r, lo, hi, c) {
  face(out, slot, [point(b, r, lo), point(a, r, lo), point(a, r, hi), point(b, r, hi)], c);
}
function rotunda(out, level) {
  const sides = level === 'master' ? 52 : level === 'district' ? 30 : 16;
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      b = ((i + 1) * tau) / sides;
    const t = (a + b) / 2;
    const front = Math.abs(t - Math.PI / 2) < 0.49;
    shellBand(out, 'base', a, b, radius + 0.21, 0, 0.52, ash);
    shellBand(out, front ? 'glass' : 'stone', a, b, radius, 0.51, 8.34, front ? light : stone);
    shellBand(out, 'stone', a, b, radius + 0.13, 8.29, 8.76, pale);
    shellBand(out, 'stone', a, b, radius, 8.71, 13.21, stone);
    shellBand(out, 'glass', a, b, radius - 0.72, 13.2, 15.9, dark);
    shellBand(out, 'stone', a, b, radius - 0.45, 15.88, 16.36, pale);
    if (level !== 'skyline') {
      const head = point(a, radius - 0.65, 15.9);
      tubePath(out, 'frame', [point(a, radius - 0.65, 13.22), head], 0.051, shadow, 4);
      if (front)
        tubePath(
          out,
          'frame',
          [point(a, radius + 0.03, 0.51), point(a, radius + 0.03, 8.32)],
          0.068,
          shadow,
          4,
        );
    }
  }
  const steps = level === 'master' ? 9 : level === 'district' ? 6 : 4;
  const r0 = radius - 0.63;
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      b = ((i + 1) * tau) / sides;
    for (let j = 0; j < steps; j++) {
      const u = j / steps,
        v = (j + 1) / steps;
      const r1 = r0 * (1 - u * 0.965),
        r2 = r0 * (1 - v * 0.965);
      const floor = (y) => 16.34 + 7.6 * Math.sin((y * Math.PI) / 2);
      const color = light.map((k) => k * (0.87 + (i % 5) * 0.044));
      face(
        out,
        'dome',
        [
          point(b, r1, floor(u)),
          point(a, r1, floor(u)),
          point(a, r2, floor(v)),
          point(b, r2, floor(v)),
        ],
        color,
      );
    }
    triangle(
      out,
      'dome',
      [point(b, r0 * 0.035, 23.94), point(a, r0 * 0.035, 23.94), point(0, 0, 23.98)],
      light,
    );
    if (level !== 'skyline' && i % (level === 'master' ? 2 : 3) === 0) {
      const rib = Array.from({ length: steps + 1 }, (_, j) =>
        point(
          a,
          r0 * (1 - (j / steps) * 0.965),
          16.41 + 7.6 * Math.sin(((j / steps) * Math.PI) / 2),
        ),
      );
      tubePath(out, 'frame', rib, 0.058, shadow, 4);
    }
  }
}
function wing(out, level, rect, y) {
  const [x0, z0, x1, z1] = rect;
  slab(out, 'base', x0 - 0.22, z0 - 0.23, x1 + 0.24, z1 + 0.23, 0, 0.52, ash);
  slab(out, 'stone', ...rect, 0.52, y, stone);
  slab(out, 'stone', x0 - 0.13, z0 - 0.14, x1 + 0.13, z1 + 0.14, y - 0.48, y + 0.19, pale);
  slab(
    out,
    'roof',
    x0 + 0.17,
    z0 + 0.17,
    x1 - 0.17,
    z1 - 0.16,
    y + 0.19,
    y + 0.23,
    [0.43, 0.46, 0.44],
  );
  const bays = level === 'master' ? 11 : level === 'district' ? 6 : 3;
  const points = [
    [x0 - 0.019, z0 - 0.018],
    [x1 + 0.019, z0 - 0.018],
    [x1 + 0.019, z1 + 0.018],
    [x0 - 0.019, z1 + 0.018],
  ];
  for (let i = 0; i < 4; i++) {
    const a = points[i],
      b = points[(i + 1) % 4];
    const at = (t, h) => [a[0] + (b[0] - a[0]) * t, h, a[1] + (b[1] - a[1]) * t];
    for (let index = 1; index < bays - 1; index++) {
      const s = (index + 0.16) / bays,
        e = (index + 0.75) / bays;
      if (i === 0 || i === 2)
        face(out, 'glass', [at(e, 4.32), at(s, 4.32), at(s, 7.3), at(e, 7.3)], dark);
      if (level !== 'skyline')
        face(
          out,
          'stone',
          [at(e, y - 2.24), at(s, y - 2.24), at(s, y - 1.95), at(e, y - 1.95)],
          pale,
        );
    }
  }
}
function approach(out, level) {
  slab(out, 'base', -27.1, 32.45, -6.87, 39.25, 0, 0.4, ash);
  slab(out, 'glass', -24.65, 32.61, -9.37, 35.28, 0.42, 4.65, light);
  slab(out, 'frame', -26.03, 32.4, -7.93, 36.85, 4.58, 4.87, shadow);
  for (const x of [-25.4, -8.49])
    slab(out, 'frame', x - 0.11, 36.0, x + 0.11, 36.22, 0.4, 4.64, shadow);
  if (level !== 'skyline')
    for (const x of [-23.13, -20.11, -17.05, -14.03, -11.0])
      slab(out, 'frame', x - 0.045, 35.26, x + 0.045, 35.36, 0.46, 4.63, shadow);
}
function wright(out, level) {
  wing(out, level, [-31, -48, 40, -5.1], 11.55);
  wing(out, level, [1.87, -20.5, 56.4, 30.55], 10.63);
  rotunda(out, level);
  approach(out, level);
}
export const buildMaster = (out) => wright(out, 'master');
export const buildDistrict = (out) => wright(out, 'district');
export const buildSkyline = (out) => wright(out, 'skyline');
