import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const [cx, cz] = site.center;
const stone = 'stone',
  granite = 'granite',
  marble = 'marble';
export const surfaces = {
  stone: surface('foundation', 'stone_limestone_weathered', 0.95),
  granite: surface('trim', 'stone_granite', 0.89),
  marble: surface('wall', 'stone_marble', 0.77),
};

const c = palette({
  rim: 'a99f8d',
  coping: 'b9af9c',
  gray: 'a19a90',
  graniteDark: '807b75',
  graniteLight: 'b2a99d',
  carrara: 'd8d5c9',
  high: 'e2dfd2',
  moss: 'a8a791',
  warm: 'c7bcaa',
  wet: '898b80',
});
const tint = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const p = (r, h, a) => [cx + r * Math.cos(a), h, cz + r * Math.sin(a)];
const nominalTop = 6.16;

function turn(out, slot, profile, count, palette) {
  for (let band = 0; band < profile.length - 1; band++) {
    const [r, y] = profile[band],
      [R, Y] = profile[band + 1];
    for (let i = 0; i < count; i++) {
      const a = (2 * Math.PI * i) / count,
        b = (2 * Math.PI * (i + 1)) / count;
      const middle = (a + b) * 0.5,
        normal = [(Y - y) * Math.cos(middle), r - R, (Y - y) * Math.sin(middle)];
      const corners = [p(r, y, a), p(r, y, b), p(R, Y, b), p(R, Y, a)];
      const tone = tint(
        palette[band % palette.length],
        c.warm,
        0.062 * (0.5 + 0.5 * Math.cos(i * 2.11 + band * 2.1)),
      );
      face(
        out,
        slot,
        r === 0 ? corners.slice(1) : R === 0 ? corners.slice(0, 3) : corners,
        normal,
        tone,
      );
    }
  }
}

function poolRim(out, lod) {
  const rim = lod === 0 ? site.outline.filter((_, i) => i % 2 === 0) : site.outline;
  const center = ([x, z], y, scale) => [cx + (x - cx) * scale, y, cz + (z - cz) * scale];
  for (const [i, a] of rim.entries()) {
    const b = rim[(i + 1) % rim.length];
    const outward = [a[0] + b[0] - 2 * cx, 0, a[1] + b[1] - 2 * cz];
    const rock = i % 4 === 0 ? c.rim : c.coping;
    face(
      out,
      stone,
      [center(a, -0.21, 1), center(b, -0.21, 1), center(b, 0.75, 1), center(a, 0.75, 1)],
      outward,
      rock,
    );
    face(
      out,
      stone,
      [
        center(a, 0.72, 0.952),
        center(b, 0.72, 0.952),
        center(b, -0.17, 0.952),
        center(a, -0.17, 0.952),
      ],
      outward.map((v) => -v),
      c.rim,
    );
    face(
      out,
      stone,
      [center(a, 0.75, 1), center(b, 0.75, 1), center(b, 0.72, 0.952), center(a, 0.72, 0.952)],
      up,
      c.coping,
    );
    if (lod > 1) {
      const narrow = (corner, other) => [
        mix(corner[0], other[0], 0.003),
        mix(corner[1], other[1], 0.003),
      ];
      const edge = narrow(a, b);
      face(
        out,
        stone,
        [
          center(a, 0.15, 1.001),
          center(edge, 0.15, 1.001),
          center(edge, 0.747, 1.001),
          center(a, 0.747, 1.001),
        ],
        outward,
        c.gray,
      );
    }
  }
}

function basins(out, lod) {
  const count = [10, 18, 36, 56][lod];
  poolRim(out, lod);
  const detailed = [
    [1.43, -0.24],
    [1.43, 0.34],
    [1.63, 0.34],
    [1.63, 0.67],
    [1.54, 0.72],
    [1.36, 0.83],
    [1.13, 0.96],
    [1.02, 1.13],
    [0.82, 1.31],
    [0.77, 1.44],
    [0.65, 1.64],
    [0.65, 1.8],
    [0.86, 2.06],
    [0.98, 2.17],
  ];
  const reduced = [
    [1.43, -0.24],
    [1.43, 0.45],
    [1.64, 0.63],
    [1.12, 0.97],
    [0.69, 1.48],
    [0.7, 1.84],
    [0.98, 2.17],
  ];
  turn(out, granite, lod === 0 ? reduced : detailed, count, [
    c.gray,
    c.graniteLight,
    c.gray,
    c.graniteDark,
  ]);
  const bowl = [
    [0.85, 2.1],
    [1.25, 2.18],
    [2.22, 2.39],
    [3.12, 2.69],
    [3.59, 2.95],
    [3.68, 3.04],
    [3.68, 3.18],
    [3.63, 3.27],
    [3.48, 3.3],
    [3.37, 3.19],
    [3.15, 3.04],
    [2.73, 2.94],
    [2.09, 2.82],
    [0.45, 2.76],
  ];
  const skim = [
    [0.85, 2.1],
    [2.22, 2.39],
    [3.44, 2.91],
    [3.69, 3.03],
    [3.65, 3.28],
    [3.44, 3.31],
    [3.15, 3.04],
    [0.45, 2.76],
  ];
  turn(out, granite, lod === 0 ? skim : bowl, count, [
    c.graniteDark,
    c.gray,
    c.gray,
    c.graniteLight,
    c.gray,
  ]);
  const column = [
    [1.14, 2.76],
    [1.18, 2.98],
    [1.06, 3.1],
    [0.69, 3.32],
    [0.69, 4.13],
    [0.6, 4.33],
    [0.64, 5.33],
    [0.84, 5.57],
    [0.82, 5.72],
    [0.52, 5.91],
    [0.73, 6.05],
    [0.73, 6.15],
    [0, 6.15],
  ];
  turn(
    out,
    marble,
    lod === 0 ? column.filter((_, i) => i % 2 === 0) : column,
    lod === 0 ? 10 : Math.min(count, 32),
    [c.carrara, c.warm, c.carrara],
  );
}

function ellipse([x, y, z], [rx, ry, rz]) {
  return [x, y, z, 1 / rx, 1 / ry, 1 / rz, Math.min(rx, ry, rz), null];
}
function span(a, b, width, depth, pad) {
  const d = b.map((v, i) => v - a[i]),
    length = Math.hypot(...d),
    u = d.map((v) => v / length);
  const flat = Math.hypot(d[0], d[1]),
    v = flat > 0.001 ? [d[1] / flat, -d[0] / flat, 0] : [1, 0, 0];
  const w = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]];
  const part = ellipse(
    a.map((x, i) => mix(x, b[i], 0.5)),
    [width, length * 0.5 + pad, depth],
  );
  part[7] = [v, u, w];
  return part;
}
function distance([cx, cy, cz, ix, iy, iz, r, basis], x, y, z) {
  const a = x - cx,
    b = y - cy,
    c = z - cz;
  if (!basis) return (Math.hypot(a * ix, b * iy, c * iz) - 1) * r;
  const [u, v, w] = basis;
  return (
    (Math.hypot(
      (a * u[0] + b * u[1] + c * u[2]) * ix,
      (a * v[0] + b * v[1] + c * v[2]) * iy,
      (a * w[0] + b * w[1] + c * w[2]) * iz,
    ) -
      1) *
    r
  );
}
function union(a, b, r) {
  const h = Math.max(0, r - Math.abs(a - b)) / r;
  return Math.min(a, b) - h * h * r * 0.25;
}

// The planted leg, tilted hips, coupled shoulders and gathered drapery retain the standing pose.
function ocean(lod) {
  const planted = [0.26, 0.15, -0.06],
    knee = [0.24, 1.01, -0.11],
    hip = [0.16, 1.95, -0.026];
  const free = [-0.39, 0.32, 0.24],
    bend = [-0.48, 1.13, 0.37],
    waist = [-0.12, 2.24, 0.02];
  const neck = [-0.29, 3.07, 0.04],
    head = [-0.32, 3.4, 0.044];
  const pieces = [
    ellipse([0.22, 0.1, 0.076], [0.167, 0.12, 0.29]),
    ellipse([-0.39, 0.18, 0.29], [0.16, 0.13, 0.26]),
    span(planted, knee, 0.14, 0.135, 0.09),
    span(knee, hip, 0.222, 0.195, 0.17),
    span(free, bend, 0.127, 0.142, 0.085),
    span(bend, [-0.26, 1.94, 0.118], 0.205, 0.182, 0.17),
    span([0.18, 1.89, -0.085], [-0.22, 1.93, 0.09], 0.25, 0.224, 0.14),
    span(hip, waist, 0.303, 0.196, 0.22),
    span(waist, [-0.22, 2.86, 0.056], 0.355, 0.217, 0.21),
    span([-0.62, 2.88, 0.04], [0.247, 2.9, 0.05], 0.2, 0.195, 0.127),
    span([-0.21, 2.92, 0.05], neck, 0.125, 0.131, 0.12),
    ellipse(head, [0.228, 0.276, 0.218]),
    ellipse([-0.391, 3.34, 0.196], [0.124, 0.155, 0.099]),
    ellipse([-0.52, 3.423, 0.141], [0.116, 0.086, 0.076]),
    span([-0.6, 2.89, 0.05], [-0.61, 2.44, 0.253], 0.12, 0.128, 0.11),
    span([-0.62, 2.46, 0.245], [-0.84, 2.13, 0.29], 0.097, 0.107, 0.095),
    ellipse([-0.85, 2.1, 0.27], [0.107, 0.139, 0.1]),
    span([0.27, 2.86, 0.04], [0.39, 2.39, -0.06], 0.119, 0.128, 0.114),
    span([0.39, 2.42, -0.06], [0.51, 1.98, 0.114], 0.09, 0.105, 0.089),
    ellipse([0.51, 1.96, 0.119], [0.104, 0.14, 0.101]),
    span([-0.91, 2.14, 0.278], [-0.812, 1.72, 0.3], 0.151, 0.143, 0.11),
    span([-0.81, 1.72, 0.3], [-0.633, 1.46, 0.29], 0.131, 0.143, 0.12),
    span([-0.6, 1.56, 0.275], [-0.72, 1.08, 0.163], 0.114, 0.125, 0.13),
    span([-0.72, 1.08, 0.163], [-0.91, 0.49, 0.017], 0.104, 0.116, 0.16),
    span([-0.91, 0.49, 0.012], [-0.58, 0.15, 0.13], 0.191, 0.124, 0.215),
    ellipse([-0.25, 0.038, 0.034], [0.65, 0.128, 0.41]),
  ];
  if (lod === 0)
    pieces.push(
      span([-0.55, 0.32, 0.22], [-0.36, 1.96, 0.11], 0.25, 0.24, 0.18),
      span([0.22, 0.17, -0.03], [0.2, 1.96, -0.04], 0.24, 0.2, 0.17),
    );
  if (lod >= 2)
    pieces.push(
      ellipse([-0.23, 2.63, 0.23], [0.181, 0.216, 0.071]),
      ellipse([0.097, 2.66, 0.223], [0.138, 0.186, 0.076]),
      ellipse([-0.435, 3.235, 0.182], [0.117, 0.138, 0.107]),
      ellipse([-0.22, 3.594, 0.02], [0.148, 0.119, 0.162]),
      ellipse([-0.407, 3.594, 0.081], [0.131, 0.122, 0.147]),
      ellipse([-0.217, 3.422, -0.082], [0.177, 0.15, 0.172]),
    );
  return pieces;
}

function river(i, lod) {
  const tilt = [-1, 0.75, 0.58][i],
    shift = [0.03, 0.14, -0.07][i];
  const y = 1.1 + shift;
  const pieces = [
    span([-0.37, 0.21, -0.17], [-0.18, -0.48, -0.37], 0.235, 0.26, 0.18),
    span([-0.19, -0.48, -0.37], [0.08, -1.16, -0.45], 0.172, 0.184, 0.17),
    span([0.4, 0.18, -0.095], [0.25, -0.46, -0.31], 0.213, 0.219, 0.13),
    span([0.23, -0.44, -0.29], [0.03, -0.96, -0.51], 0.132, 0.17, 0.12),
    ellipse([0.02, -1.07, -0.48], [0.34, 0.2, 0.24]),
    span([-0.48, 0.17, 0.27], [0.55, 0.29, -0.035], 0.33, 0.37, 0.21),
    span([-0.32, 0.35, -0.21], [0.25, y, -0.12], 0.33, 0.276, 0.18),
    span([-0.05, 0.79, -0.16], [0.5, y + 0.08, -0.11], 0.18, 0.219, 0.18),
    span([0.27, y, -0.11], [0.43, y + 0.24, 0.025], 0.13, 0.122, 0.125),
    ellipse([0.43 + tilt * 0.11, y + 0.39, 0.014], [0.205, 0.23, 0.178]),
    ellipse([0.425 + tilt * 0.11, y + 0.36, 0.151], [0.16, 0.17, 0.113]),
    span([-0.3, 0.48, 0.04], [-0.68, 0.62, 0.4], 0.204, 0.214, 0.22),
    span([-0.68, 0.62, 0.4], [-0.94, 0.24, 0.6], 0.139, 0.14, 0.22),
    ellipse([-0.97, 0.17, 0.65], [0.14, 0.115, 0.21]),
    span([-0.19, 0.27, 0.14], [-0.51, 0.18, 0.67], 0.184, 0.173, 0.21),
    span([0.47, y, -0.08], [0.7, 0.65, 0.05], 0.143, 0.131, 0.14),
    span([0.7, 0.66, 0.05], [0.8, 0.38, 0.33], 0.113, 0.116, 0.12),
    span([-0.06, y - 0.11, -0.22], [-0.24, 0.86, 0.4], 0.13, 0.135, 0.14),
    span([-0.26, 0.85, 0.4], [-0.59, 0.57, 0.39], 0.112, 0.124, 0.08),
    ellipse([0.91, 0.24, 0.49], [0.34, 0.245, 0.245]),
    ellipse([1.15, 0.2, 0.58], [0.155, 0.149, 0.165]),
    ellipse([0.06, 0.13, 0.05], [1.09, 0.22, 0.47]),
  ];
  if (lod >= 2)
    pieces.push(
      ellipse([0.44 + tilt * 0.11, y + 0.29, 0.19], [0.128, 0.12, 0.1]),
      ellipse([0.34 + tilt * 0.11, y + 0.55, 0.035], [0.148, 0.093, 0.155]),
      ellipse([0.51 + tilt * 0.11, y + 0.5, 0.02], [0.115, 0.103, 0.145]),
      span([-0.57, 0.47, 0.48], [-0.31, 0.18, 0.76], 0.105, 0.128, 0.14),
      span([-0.38, 0.4, 0.38], [-0.19, 0.17, 0.66], 0.09, 0.105, 0.13),
      span([-0.36, 0.13, -0.018], [-0.19, -0.75, -0.29], 0.084, 0.095, 0.14),
      span([0.34, 0.14, 0.044], [0.22, -0.64, -0.18], 0.074, 0.096, 0.13),
      span([0.18, -0.23, -0.047], [0.08, -0.88, -0.32], 0.101, 0.098, 0.12),
    );
  return pieces;
}

const corners = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1],
];
const edges = corners.flatMap((corner, i) =>
  corners.flatMap((other, j) =>
    j > i && corner.reduce((n, v, k) => n + Math.abs(v - other[k]), 0) === 1 ? [[i, j]] : [],
  ),
);
const sides = [
  [0, 1, 0],
  [0, 0, 1],
  [1, 0, 0],
];
function meshFigure(out, pieces, transform, origin, extent, step, lod, porous) {
  const [nx, ny, nz] = extent.map((v) => Math.ceil(v / step));
  const row = nx + 1,
    layer = row * (ny + 1),
    get = (x, y, z) => x + row * y + layer * z;
  const scalar = new Float32Array(layer * (nz + 1));
  for (let z = 0; z <= nz; z++)
    for (let y = 0; y <= ny; y++)
      for (let x = 0; x <= nx; x++) {
        const [a, b, d] = [x, y, z].map((v, i) => origin[i] + v * step);
        let f = 10;
        for (const part of pieces) f = union(f, distance(part, a, b, d), porous ? 0.071 : 0.068);
        if (lod > 1 && Math.abs(f) < 0.13)
          f += Math.sin(a * 14.1 + b * 8.2) * Math.sin(d * 16.2 - b * 13.1) * 0.009;
        scalar[get(x, y, z)] = f;
      }
  for (let z = 1; z < nz; z++)
    for (let y = 1; y < ny; y++)
      for (let x = 1; x < nx; x++) {
        const at = get(x, y, z);
        if (
          scalar[at] < 0 &&
          [1, -1, row, -row, layer, -layer].every((delta) => scalar[at + delta] >= 0)
        )
          scalar[at] = -scalar[at];
      }
  const point = new Array(nx * ny * nz),
    cell = (x, y, z) => x + nx * (y + ny * z);
  const offsets = corners.map(([x, y, z]) => get(x, y, z));
  for (let z = 0; z < nz; z++)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++) {
        const k = get(x, y, z),
          lower = scalar[k] < 0,
          values = offsets.map((i) => scalar[k + i]);
        if (values.every((v) => v < 0 === lower)) continue;
        const sum = [0, 0, 0];
        let count = 0;
        for (const [a, b] of edges) {
          if (values[a] < 0 === values[b] < 0) continue;
          const t = values[a] / (values[a] - values[b]);
          for (let i = 0; i < 3; i++) sum[i] += mix(corners[a][i], corners[b][i], t);
          count++;
        }
        point[cell(x, y, z)] = sum.map((v, i) => origin[i] + ([x, y, z][i] + v / count) * step);
      }
  const stride = [1, row, layer];
  for (let z = 1; z < nz; z++)
    for (let y = 1; y < ny; y++)
      for (let x = 1; x < nx; x++) {
        const k = get(x, y, z),
          d = scalar[k];
        for (let axis = 0; axis < 3; axis++) {
          if (d < 0 === scalar[k + stride[axis]] < 0) continue;
          const u = sides[axis],
            v = sides[(axis + 1) % 3];
          const corner = (a, b) => point[cell(...[x, y, z].map((t, i) => t - a * u[i] - b * v[i]))];
          const quad = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
          if (quad.some((p) => !p)) continue;
          const a = quad[0],
            oriented = [0, 0, 0];
          oriented[axis] = d < 0 ? 1 : -1;
          const world = quad.map(transform),
            origin = transform([0, 0, 0]),
            tip = transform(oriented);
          const normal = tip.map((v, i) => v - origin[i]);
          const pattern =
            0.5 + 0.5 * Math.sin(a[0] * 4.51 + a[1] * 2.4) * Math.cos(a[2] * 3.45 - a[1] * 2.2);
          const residue = porous && a[1] < 0.5 ? Math.max(0, (0.5 - a[1]) * 0.6) : 0;
          const color = tint(
            tint(c.carrara, c.high, pattern * 0.54),
            residue > 0 ? c.moss : c.warm,
            residue + 0.11 * pattern,
          );
          face(out, marble, [world[0], world[1], world[2]], normal, color);
          face(out, marble, [world[0], world[2], world[3]], normal, color);
        }
      }
}

function build(out, lod) {
  basins(out, lod);
  const figureStep = [0.35, 0.196, 0.098, 0.048][lod],
    riverStep = [0.45, 0.243, 0.111, 0.051][lod];
  const C = Math.cos(-0.67),
    S = Math.sin(-0.67);
  meshFigure(
    out,
    ocean(lod),
    ([x, y, z]) => [cx + x * C + z * S, nominalTop + y, cz - x * S + z * C],
    [-1.28, -0.3, -0.57],
    [2.04, 4.35, 1.36],
    figureStep,
    lod,
    false,
  );
  for (let i = 0; i < 3; i++) {
    const angle = (2 * Math.PI * i) / 3 + 0.15,
      C = Math.cos(angle),
      S = Math.sin(angle);
    const transform = ([x, y, z]) => [
      cx + x * C + (z + 1.17) * S,
      4.28 + y,
      cz - x * S + (z + 1.17) * C,
    ];
    meshFigure(
      out,
      river(i, lod),
      transform,
      [-1.3, -1.45, -0.83],
      [2.8, 3.48, 1.94],
      riverStep,
      lod,
      true,
    );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
