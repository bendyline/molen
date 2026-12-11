import { face, mix } from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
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
function meshOrganic(out, slot, pieces, transform, origin, extent, step, smoothing, ridges, tintAt, recesses = []) {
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
        for (const part of pieces) f = union(f, distance(part, a, b, d), smoothing);
        for (const recess of recesses) f = Math.max(f,-distance(recess,a,b,d));
        if (ridges > 0 && Math.abs(f) < 0.37)
          f += ridges * Math.sin(a * 13.9 + b * 7.3) * Math.sin(d * 14.2 - b * 12.1);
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
          const color = tintAt(a);
          face(out, slot, [world[0], world[1], world[2]], normal, color);
          face(out, slot, [world[0], world[2], world[3]], normal, color);
        }
      }
}


export { ellipse, span, meshOrganic };

