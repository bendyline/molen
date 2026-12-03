import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  sculpture: surface('wall', 'stone_limestone_raw', 0.88),
  mineral: surface('foundation', 'stone_limestone_weathered', 0.97),
};

const tones = palette({
  ivory: 'd5c9b3',
  flesh: 'c2b298',
  ochre: 'ad9579',
  mineral: 'c5baa5',
  chalk: 'dbd2c2',
  wet: '8b8575',
  lichen: '98926f',
  depth: '746b5b',
});

function ellipsoid([cx, cy, cz], [rx, ry, rz]) {
  return [cx, cy, cz, 1 / rx, 1 / ry, 1 / rz, Math.min(rx, ry, rz), null];
}

// Ellipsoids laid on an anatomical axis fuse into one sculpted surface.
function span(a, b, width, depth, pad = 0.18) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2];
  const length = Math.hypot(dx, dy, dz);
  const up = [dx / length, dy / length, dz / length];
  const planar = Math.hypot(dx, dy);
  const side = planar > 0.01 ? [dy / planar, -dx / planar, 0] : [1, 0, 0];
  const front = [
    side[1] * up[2] - side[2] * up[1],
    side[2] * up[0] - side[0] * up[2],
    side[0] * up[1] - side[1] * up[0],
  ];
  const center = a.map((v, i) => (v + b[i]) / 2);
  const body = ellipsoid(center, [width, length * 0.5 + pad, depth]);
  body[7] = [side, up, front];
  return body;
}

function measure(part, x, y, z) {
  const [cx, cy, cz, ix, iy, iz, r, axes] = part;
  const a = x - cx,
    b = y - cy,
    c = z - cz;
  if (!axes) return (Math.sqrt((a * ix) ** 2 + (b * iy) ** 2 + (c * iz) ** 2) - 1) * r;
  const [u, v, w] = axes;
  const px = (a * u[0] + b * u[1] + c * u[2]) * ix;
  const py = (a * v[0] + b * v[1] + c * v[2]) * iy;
  const pz = (a * w[0] + b * w[1] + c * w[2]) * iz;
  return (Math.sqrt(px * px + py * py + pz * pz) - 1) * r;
}

function blend(a, b, r) {
  const h = Math.max(0, r - Math.abs(a - b)) / r;
  return Math.min(a, b) - h * h * r * 0.25;
}

const posture = [
  span([-1.15, 3.3, -0.55], [-0.82, 6.0, -0.58], 2.1, 1.54, 0.88),
  span([-0.83, 5.9, -0.49], [-0.96, 8.1, -0.44], 2.13, 1.77, 1.28),
  span([-2.68, 7.56, -0.47], [1.56, 7.7, 0.44], 1.1, 1.5, 0.67),
  span([-0.89, 7.55, 0.48], [-0.06, 8.61, 1.54], 1.11, 0.94, 0.74),
  span([-0.34, 8.15, 1.83], [0.15, 9.46, 2.34], 0.89, 0.83, 0.55),
  ellipsoid([0.04, 9.35, 2.06], [1.19, 1.25, 1.07]),
  ellipsoid([0.05, 9.37, 2.52], [1.03, 1.02, 0.8]),
  span([0.2, 8.21, 2.07], [0.45, 8.99, 2.6], 0.73, 0.72, 0.47),
  ellipsoid([0.27, 8.68, 2.95], [0.67, 0.88, 0.52]),
  span([-1.13, 3.57, -0.42], [-2.21, 5.4, 2.64], 1.11, 1.05, 0.68),
  ellipsoid([-2.35, 5.45, 2.91], [0.85, 0.95, 1.06]),
  span([-2.4, 5.38, 2.98], [-2.48, 3.45, 3.46], 0.67, 0.76, 0.52),
  span([-2.47, 3.62, 3.53], [-2.42, 1.93, 4.28], 0.5, 0.57, 0.38),
  span([-2.42, 1.97, 4.0], [-2.55, 1.66, 4.84], 0.48, 0.49, 0.44),
  span([0.16, 3.44, -0.57], [2.96, 4.58, 1.2], 1.2, 1.25, 0.66),
  ellipsoid([3.1, 4.4, 1.77], [1.14, 1.04, 1.14]),
  span([3.0, 4.28, 1.85], [4.01, 2.02, 2.79], 0.68, 0.9, 0.55),
  span([-0.94, 7.11, 0.1], [-2.11, 5.73, 1.77], 0.62, 0.77, 0.55),
  span([1.25, 7.91, 0.9], [1.6, 6.18, 2.19], 0.62, 0.75, 0.59),
  span([1.59, 6.27, 2.15], [1.35, 4.46, 3.01], 0.48, 0.57, 0.48),
  span([1.41, 4.66, 2.95], [0.86, 2.63, 4.4], 0.42, 0.47, 0.43),
  span([0.94, 2.81, 4.2], [0.54, 1.91, 4.83], 0.47, 0.45, 0.31),
  ellipsoid([0.58, 2.03, 4.73], [0.55, 0.33, 0.5]),
  span([-0.1, 8.36, 2.73], [-0.36, 6.8, 3.04], 0.82, 0.55, 0.57),
  span([-0.39, 7.07, 2.99], [-0.42, 4.04, 2.44], 0.62, 0.43, 0.46),
  span([-0.68, 6.3, 2.53], [-0.66, 2.67, 2.34], 0.5, 0.45, 0.51),
  span([-1.18, 9.48, 1.2], [-1.18, 6.85, 1.7], 0.37, 0.63, 0.46),
];

const carved = [
  span([0.35, 9.06, 3.22], [0.54, 8.56, 3.61], 0.19, 0.24, 0.13),
  ellipsoid([0.54, 8.55, 3.6], [0.22, 0.2, 0.28]),
  ellipsoid([0.08, 8.59, 3.3], [0.29, 0.39, 0.28]),
  ellipsoid([0.75, 8.67, 3.13], [0.22, 0.47, 0.42]),
  span([-0.36, 9.15, 3.05], [0.28, 9.17, 3.32], 0.14, 0.15, 0.12),
  span([0.56, 9.15, 3.3], [0.96, 9.11, 2.94], 0.15, 0.14, 0.13),
  span([0.1, 8.32, 3.28], [0.55, 8.31, 3.35], 0.16, 0.18, 0.17),
  span([0.36, 8.31, 3.33], [-0.14, 7.79, 3.23], 0.24, 0.31, 0.4),
  span([0.54, 8.36, 3.34], [0.79, 7.68, 3.1], 0.2, 0.29, 0.31),
  span([-0.09, 9.94, 2.46], [-0.62, 8.24, 3.02], 0.32, 0.49, 0.52),
  span([0.76, 9.99, 2.51], [1.15, 8.75, 2.74], 0.32, 0.42, 0.46),
  span([0.91, 9.5, 3.04], [1.24, 8.95, 3.24], 0.22, 0.26, 0.25),
  span([-0.58, 9.68, 2.58], [-0.91, 8.72, 3.01], 0.21, 0.27, 0.43),
  span([-0.18, 9.88, 2.91], [-0.35, 9.13, 3.3], 0.16, 0.26, 0.27),
  span([0.69, 9.88, 2.93], [0.87, 9.33, 3.4], 0.21, 0.26, 0.36),
  span([-0.48, 9.8, 2.09], [-0.58, 7.51, 2.86], 0.24, 0.33, 0.44),
  span([0.81, 2.1, 4.78], [1.05, 1.81, 5.17], 0.13, 0.16, 0.11),
  span([0.55, 2.07, 4.84], [0.67, 1.69, 5.23], 0.13, 0.13, 0.13),
  span([0.3, 2.04, 4.76], [0.25, 1.69, 5.11], 0.13, 0.13, 0.11),
  span([-0.51, 7.56, 3.15], [-0.31, 5.54, 3.03], 0.16, 0.2, 0.29),
  span([-0.16, 7.38, 3.3], [-0.08, 5.05, 2.94], 0.2, 0.24, 0.34),
  span([0.3, 7.78, 3.34], [0.44, 6.11, 3.06], 0.17, 0.19, 0.32),
  span([0.4, 6.87, 3.0], [0.26, 4.96, 2.75], 0.19, 0.24, 0.37),
];
const hollows = [
  ellipsoid([0.18, 8.96, 3.48], [0.19, 0.083, 0.13]),
  ellipsoid([0.69, 8.97, 3.42], [0.15, 0.078, 0.135]),
  ellipsoid([0.48, 8.29, 3.55], [0.25, 0.071, 0.105]),
];

const bedrock = [
  ellipsoid([-0.33, -0.36, -0.45], [6.85, 2.42, 6.75]),
  ellipsoid([-0.7, 0.68, 1.5], [4.48, 1.66, 4.52]),
  ellipsoid([-3.85, 0.12, 2.23], [3.94, 1.62, 3.67]),
  ellipsoid([4.27, 0.06, 1.26], [3.53, 1.67, 4.39]),
  ellipsoid([-6.65, -0.84, 3.35], [2.38, 1.87, 2.32]),
  ellipsoid([5.84, -0.7, 3.52], [2.42, 2.05, 2.47]),
  ellipsoid([-1.05, -1.54, 4.55], [4.54, 1.26, 2.98]),
  ellipsoid([1.95, -1.41, 4.84], [3.25, 1.45, 2.63]),
  ellipsoid([-1.74, 2.15, -2.16], [3.45, 1.85, 3.13]),
  ellipsoid([2.63, 1.81, -1.49], [2.92, 1.82, 3.33]),
  ellipsoid([-4.2, 1.05, 4.04], [1.38, 1.38, 1.91]),
  ellipsoid([3.78, 1.13, 3.67], [1.75, 1.43, 1.95]),
  ellipsoid([0.56, 1.18, 4.93], [0.97, 0.99, 1.14]),
  ellipsoid([0.61, 0.44, 5.81], [0.82, 0.47, 1.01]),
  ellipsoid([-0.01, 1.28, 5.42], [0.34, 0.27, 0.52]),
  ellipsoid([1.12, 1.22, 5.18], [0.38, 0.32, 0.51]),
  ellipsoid([-2.95, -2.27, 6.6], [2.34, 0.75, 1.62]),
  ellipsoid([1.77, -2.18, 6.83], [2.24, 0.88, 1.6]),
];
const cave = [
  ellipsoid([-0.54, -0.08, 5.81], [0.83, 0.93, 1.72]),
  ellipsoid([-0.53, -0.08, 6.71], [0.9, 1.08, 1.55]),
  ellipsoid([0.62, 0.51, 6.29], [0.46, 0.205, 0.66]),
];
const rockSill = ellipsoid([-0.54, -1.04, 5.96], [1.48, 0.47, 1.54]);

function field(level, x, y, z, appearance = false) {
  let person = 100;
  if (y > 1.05 && x > -5.5 && x < 5.8 && z > -3.9) {
    for (const part of posture) person = blend(person, measure(part, x, y, z), 0.42);
    if (level >= 1 && y > 1.5 && person < 1.08) {
      for (const part of carved) person = blend(person, measure(part, x, y, z), 0.108);
      if (level >= 2)
        for (const hollow of hollows) person = Math.max(person, -measure(hollow, x, y, z));
    }
    const growth = y > 9.4 || (x < 0.42 && x > -0.98 && y > 3.2 && y < 8.5 && z > 2.34);
    const coarse = Math.sin(x * 11 + z * 7) * Math.sin(y * 4.2 - z * 4);
    const chips = Math.sin(x * 20.7 - y * 4.4) * Math.sin(z * 14 + y * 6);
    person -=
      (growth ? 0.128 : 0.03) * coarse + (level >= 2 ? (growth ? 0.064 : 0.015) * chips : 0);
  }
  let rock = 100;
  if (y < 5.9) {
    for (const part of bedrock) rock = blend(rock, measure(part, x, y, z), 0.37);
    const ridge = Math.sin(x * 2.87 + z * 0.84) * Math.sin(z * 1.77 + y * 4.94);
    const breakface =
      Math.cos(x * 5.71 - y * 10.3) * Math.sin(z * 3.84 + x * 0.63) * Math.sin(y * 7.9 + z * 2.27);
    rock -= 0.17 * ridge + (level >= 1 ? 0.09 * breakface : 0);
    for (const opening of cave) rock = Math.max(rock, -measure(opening, x, y, z));
    rock = blend(rock, measure(rockSill, x, y, z) - 0.06 * breakface, 0.09);
  }
  const value = blend(person, rock, 0.23);
  if (!appearance) return value;
  return { value, rock: rock < person };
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
const edges = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
  [0, 2],
  [1, 3],
  [4, 6],
  [5, 7],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];
const sides = [
  [0, 1, 0],
  [0, 0, 1],
  [1, 0, 0],
];
const tint = (a, b, t) => a.map((c, i) => mix(c, b[i], t));

function surfaceNets(out, level) {
  const step = [1.45, 0.78, 0.4, 0.207, 0.164][level];
  const origin = [-10.7, -3.8, -8.3];
  const nx = Math.ceil(21.4 / step),
    ny = Math.ceil(15.65 / step),
    nz = Math.ceil(17.25 / step);
  const row = nx + 1,
    layer = row * (ny + 1);
  const scalar = new Float32Array(layer * (nz + 1));
  const offset = (x, y, z) => x + row * y + layer * z;
  for (let iz = 0; iz <= nz; iz++)
    for (let iy = 0; iy <= ny; iy++)
      for (let ix = 0; ix <= nx; ix++) {
        const x = origin[0] + ix * step,
          y = origin[1] + iy * step,
          z = origin[2] + iz * step;
        scalar[offset(ix, iy, iz)] = field(level, x, y, z);
      }
  // A displaced single sample can otherwise leave a detached fleck beside the crown.
  for (let iz = 1; iz < nz; iz++)
    for (let iy = 1; iy < ny; iy++)
      for (let ix = 1; ix < nx; ix++) {
        const at = offset(ix, iy, iz);
        if (
          scalar[at] < 0 &&
          [1, -1, row, -row, layer, -layer].every((delta) => scalar[at + delta] >= 0)
        )
          scalar[at] = -scalar[at];
      }
  const vertex = new Array(nx * ny * nz);
  const cell = (x, y, z) => x + nx * (y + ny * z);
  const delta = corners.map(([ix, iy, iz]) => offset(ix, iy, iz));
  for (let iz = 0; iz < nz; iz++)
    for (let iy = 0; iy < ny; iy++)
      for (let ix = 0; ix < nx; ix++) {
        const start = offset(ix, iy, iz),
          d0 = scalar[start];
        const values = delta.map((d) => scalar[start + d]);
        if (values.every((d) => d < 0 === d0 < 0)) continue;
        const ranges = [0, 0, 0];
        let count = 0;
        for (const [a, b] of edges) {
          const value = values[a],
            other = values[b];
          if (value < 0 === other < 0) continue;
          const t = value / (value - other);
          for (let axis = 0; axis < 3; axis++)
            ranges[axis] += mix(corners[a][axis], corners[b][axis], t);
          count++;
        }
        vertex[cell(ix, iy, iz)] = ranges.map(
          (v, i) => origin[i] + ([ix, iy, iz][i] + v / count) * step,
        );
      }
  const emit = (p, axis, d) => {
    if (p.some((v) => !v)) return;
    const [x, y, z] = p[0].map((v, i) => (v + p[1][i] + p[2][i] + p[3][i]) / 4);
    const { rock } = field(level, x, y, z, true);
    let shade, slot;
    const grain = 0.5 + 0.5 * Math.sin(x * 3.12 + z * 4.72) * Math.sin(y * 6.1 + z * 1.79);
    if (rock) {
      const age =
        0.5 + 0.5 * Math.sin(x * 0.82 + z * 1.25 + y * 0.64) * Math.cos(x * 0.9 - y * 1.39);
      const toe = Math.max(0, Math.min(1, (0.75 - y) * 0.48));
      const grotto = z < 6.5 && z > 4.2 && y < 0.5 && x > -1.5 && x < 0.33;
      const base = grotto ? tones.depth : tint(tones.mineral, tones.chalk, grain * 0.6);
      shade = tint(base, age > 0.61 ? tones.lichen : tones.wet, toe * (age > 0.61 ? 0.72 : 0.4));
      slot = 'mineral';
    } else {
      const scalp = y > 9.25 + 0.27 * Math.sin(x * 3.6 + z * 1.28) + 0.14 * Math.sin(z * 2.32);
      const beard =
        x < 0.52 + 0.12 * Math.sin(y * 4.1) && x > -1.05 && z > 2.33 && y < 8.56 && y > 3.6;
      shade =
        scalp || beard
          ? tint(tones.ochre, tones.chalk, 0.32 + grain * 0.54)
          : tint(tones.flesh, tones.ivory, 0.14 + grain * 0.44);
      const socket =
        z > 2.88 && y > 8.76 && y < 9.14
          ? Math.max(
              0,
              1 -
                Math.min(
                  Math.hypot((x - 0.18) / 0.3, (y - 8.97) / 0.14),
                  Math.hypot((x - 0.69) / 0.28, (y - 8.975) / 0.14),
                ),
            )
          : 0;
      shade = tint(shade, tones.depth, socket * 0.56);
      slot = 'sculpture';
    }
    const dir = [0, 0, 0];
    dir[axis] = d < 0 ? 1 : -1;
    face(out, slot, [p[0], p[1], p[2]], dir, shade);
    face(out, slot, [p[0], p[2], p[3]], dir, shade);
  };
  const stride = [1, row, layer];
  for (let z = 1; z < nz; z++)
    for (let y = 1; y < ny; y++)
      for (let x = 1; x < nx; x++) {
        const at = offset(x, y, z),
          d = scalar[at];
        for (let axis = 0; axis < 3; axis++) {
          if (d < 0 === scalar[at + stride[axis]] < 0) continue;
          const start = [x, y, z],
            u = sides[axis],
            v = sides[(axis + 1) % 3];
          const get = (a, b) => vertex[cell(...start.map((q, i) => q - a * u[i] - b * v[i]))];
          emit([get(0, 0), get(1, 0), get(1, 1), get(0, 1)], axis, d);
        }
      }
}

export const buildSkyline = (out) => surfaceNets(out, 0);
export const buildDistrict = (out) => surfaceNets(out, 1);
export const buildStreet = (out) => surfaceNets(out, 2);
export const buildCloseup = (out) => surfaceNets(out, 3);
export const buildMaster = (out) => surfaceNets(out, 4);
