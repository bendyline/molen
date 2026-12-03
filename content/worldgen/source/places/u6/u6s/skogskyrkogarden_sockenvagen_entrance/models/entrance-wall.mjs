import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  cope: { slot: 'roof', graph: 'stone_granite', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.9 },
};
const colors = {
  mortar: rgb('746e63'),
  cape: rgb('a39a8b'),
  block: rgb('aa9e8e'),
  shade: rgb('817666'),
  metal: rgb('586354'),
  bronze: rgb('746758'),
  dark: rgb('453f38'),
};
const profile = [0, 0.356, 0.773, 1.153, 1.592, 2.004, 2.443];
const range = (p, q, t) => p + (q - p) * t;
const tone = (c, z) => c.map((v) => v * z);
const grit = (i, j) =>
  0.54 + 0.23 * Math.sin(i * 3.219 + j * 0.821) + 0.2 * Math.sin(i * 1.711 - j * 2.628);

function wallGeometry(out, side, detail) {
  const { nodes, grade, courses, wallHeight } = side;
  const normal = (a, b) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    return [-dz / length, dx / length];
  };
  const position = (d) => {
    const i = Math.min(
      grade.length - 2,
      Math.max(
        0,
        grade.findLastIndex((p) => p[2] <= d),
      ),
    );
    const a = grade[i],
      b = grade[i + 1],
      t = (d - a[2]) / (b[2] - a[2]);
    return [range(a[0], b[0], t), range(a[1], b[1], t), range(a[3], b[3], t)];
  };
  const frame = (a, b) => {
    const n = normal(a, b),
      normals = [n, n];
    const joints = [a, b];
    const alongIndex = nodes.indexOf(a);
    if (alongIndex > 0) normals[0] = normal(nodes[alongIndex - 1], a);
    if (alongIndex < nodes.length - 2) normals[1] = normal(b, nodes[alongIndex + 2]);
    const offsets = normals.map((m) => {
      const v = [n[0] + m[0], n[1] + m[1]],
        d = v[0] * n[0] + v[1] * n[1];
      return v.map((x) => x / d);
    });
    return (distance, y, depth) => {
      const [x, z, h] = position(distance);
      const index = joints.findIndex((p) => Math.abs(p[2] - distance) < 1e-5);
      const m = index < 0 ? n : offsets[index];
      return [x + m[0] * depth, h + y, z + m[1] * depth];
    };
  };
  for (const [k, a] of nodes.slice(0, -1).entries()) {
    const b = nodes[k + 1],
      A = a[2],
      B = b[2],
      span = B - A;
    const p = frame(a, b),
      thickness = 0.51,
      height = wallHeight - 0.04;
    const slices = grade.map((x) => x[2]).filter((x) => x > A + 0.002 && x < B - 0.002);
    const path = [A, ...slices, B];
    const rim = detail === 0 ? [A, B] : path;
    for (const [i, left] of rim.slice(0, -1).entries()) {
      const right = rim[i + 1],
        width = thickness - 0.047;
      quad4(
        out,
        'granite',
        p(left, -0.53, width),
        p(right, -0.53, width),
        p(right, height, width),
        p(left, height, width),
        colors.mortar,
      );
      quad4(
        out,
        'granite',
        p(right, -0.53, -width),
        p(left, -0.53, -width),
        p(left, height, -width),
        p(right, height, -width),
        colors.mortar,
      );
      const cape = tone(colors.cape, 0.91 + grit(i, k) * 0.11);
      quad4(
        out,
        'cope',
        p(left, height, -thickness),
        p(left, height, thickness),
        p(right, height, thickness),
        p(right, height, -thickness),
        cape,
      );
      quad4(
        out,
        'cope',
        p(left, height - 0.075, thickness),
        p(right, height - 0.075, thickness),
        p(right, height, thickness),
        p(left, height, thickness),
        cape,
      );
      quad4(
        out,
        'cope',
        p(right, height - 0.075, -thickness),
        p(left, height - 0.075, -thickness),
        p(left, height, -thickness),
        p(right, height, -thickness),
        cape,
      );
      if (i === 0 && k === 0)
        quad4(
          out,
          'granite',
          p(left, -0.53, -width),
          p(left, -0.53, width),
          p(left, height, width),
          p(left, height, -width),
          colors.block,
        );
      if (i === rim.length - 2 && k === nodes.length - 2)
        quad4(
          out,
          'granite',
          p(right, -0.53, width),
          p(right, -0.53, -width),
          p(right, height, -width),
          p(right, height, width),
          colors.block,
        );
    }
    if (detail === 0) continue;
    for (let row = 0; row < (detail === 1 ? 3 : courses); row++) {
      const lo = profile[detail === 1 ? row * 2 : row];
      const hi = profile[detail === 1 ? row * 2 + 2 : row + 1];
      const step = detail === 1 ? 2.6 : detail === 2 ? 1.14 : 0.94;
      let start = A,
        index = 0;
      while (start < B - 0.005) {
        const end = Math.min(B, start + step * (0.73 + 0.55 * grit(index, row + k)));
        const l = start + 0.009,
          r = end - 0.009;
        if (r > l) {
          const color = tone(colors.block, 0.86 + 0.22 * grit(index + 7 * row, k));
          for (const sign of [-1, 1]) {
            const width = sign * (thickness - 0.029 + 0.015 * grit(row, index + k));
            const forward = sign === 1;
            const patch = [
              p(l, lo + 0.021, width),
              p(r, lo + 0.021, width),
              p(r, hi - 0.029, width),
              p(l, hi - 0.029, width),
            ];
            if (!forward) patch.reverse();
            if (detail < 3) quad4(out, 'granite', ...patch, color);
            else {
              const raised = p(
                range(l, r, 0.42 + grit(row, index) * 0.17),
                (lo + hi) * 0.5,
                width + sign * 0.015,
              );
              for (const [j, vertex] of patch.entries())
                tri(
                  out,
                  'granite',
                  vertex,
                  patch[(j + 1) % 4],
                  raised,
                  tone(color, 0.966 + 0.06 * grit(j, index)),
                );
            }
          }
        }
        start = end;
        index++;
      }
    }
    if (k === 1 && side === site.east) {
      const d = range(A, B, 0.57),
        [x, z, y] = position(d);
      const ahead = position(d + 1);
      const F = facade([x, z], [ahead[0] - x, ahead[1] - z]);
      const y0 = y + 0.015;
      fbox(out, 'granite', F, -1.03, 1.03, y0 + 0.04, y0 + 2.13, 0.47, 0.565, colors.shade);
      fbox(out, 'bronze', F, -0.72, 0.71, y0 + 0.07, y0 + 1.93, 0.565, 0.593, colors.dark);
      for (const [i, offset] of [-0.565, -0.181, 0.191, 0.551].entries()) {
        fbox(
          out,
          'bronze',
          F,
          offset - 0.039,
          offset + 0.039,
          y0 + 0.11,
          y0 + 1.925,
          0.588,
          0.652,
          tone(colors.bronze, 0.87 + i * 0.057),
        );
      }
      fbox(out, 'cope', F, -0.84, 0.84, y0 + 1.955, y0 + 2.12, 0.54, 0.65, colors.cape);
    }
  }
}

function lamp(out, a, b, side, detail) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const nx = (-dz / length) * side,
    nz = (dx / length) * side;
  const x = range(a[0], b[0], 0.26),
    z = range(a[1], b[1], 0.26),
    h = range(a[3], b[3], 0.26);
  const P = (run, y) => [x + nx * run, h + y, z + nz * run];
  const points = [
    P(0.31, 2.08),
    P(0.31, 5.62),
    P(0.36, 5.9),
    P(0.55, 6.05),
    P(0.84, 6.06),
    P(1.26, 5.9),
  ];
  for (let i = 0; i < points.length - 1; i++)
    beam(out, 'metal', points[i], points[i + 1], 0.064, 0.064, colors.metal);
  const F = facade([points[5][0], points[5][2]], [dx, dz]);
  fbox(
    out,
    'bronze',
    F,
    -0.125,
    0.125,
    h + 5.706,
    h + 5.915,
    -0.205,
    0.06,
    tone(colors.bronze, 1.08),
  );
  if (detail === 3)
    fbox(out, 'metal', F, -0.137, 0.137, h + 5.91, h + 5.955, -0.25, 0.071, colors.metal);
}

function build(out, detail) {
  wallGeometry(out, site.west, detail);
  wallGeometry(out, site.east, detail);
  if (detail > 0) {
    lamp(out, site.east.nodes[1], site.east.nodes[2], 1, detail);
    lamp(out, site.west.nodes[1], site.west.nodes[2], -1, detail);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
