import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.2 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.16 },
  wall: { slot: 'wall', graph: 'stone_granite', roughness: 0.89 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26, metallic: 0.23 },
};
const dark = ['979f9f', 'a2aaa8', 'acafab', '98a39f'].map(rgb);
const ochre = rgb('a39985');
const silver = rgb('a9aea6');
const stone = rgb('a7a79a');
const glass = rgb('58777d');
const gray = rgb('9ca9a7');
// Four groups on the mapped conference spine, with a pair of roofs in C.
// Leave the channel crossings open beneath the covered links.
const halls = [
  [-433, 68, 42, 19.2, -2],
  [-319, 43, 42, 23.6, -2],
  [-84, 110, 45.4, 27.1, 0],
  [149, 71, 43.3, 21.9, 2],
  [390, 100, 42.0, 23.2, 3],
];
function pagodaRoof(out, detail, z, length, width, height, offset) {
  const nx = detail === 'master' ? 16 : detail === 'district' ? 8 : 4;
  const nz = detail === 'master' ? 14 : detail === 'district' ? 5 : 4;
  const coord = (u, v) => {
    const a = u * 2 - 1,
      b = v * 2 - 1;
    const side = width * (1 - 0.06 * Math.pow(Math.abs(b), 3)) * a;
    const y =
      height -
      2.95 +
      6.7 * (1 - Math.abs(a)) +
      (2.95 * Math.pow(Math.abs(a), 2) + 3.75 * Math.pow(Math.abs(b), 4)) *
        Math.max(Math.abs(a), Math.abs(b));
    return [offset + side, y, z + length * b];
  };
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = coord(i / nx, j / nz),
        b = coord((i + 1) / nx, j / nz),
        c = coord((i + 1) / nx, (j + 1) / nz),
        d = coord(i / nx, (j + 1) / nz);
      tri(out, 'roof', a, d, c, dark[i % 4]);
      tri(out, 'roof', a, c, b, dark[(i + 1) % 4]);
      const under = ([x, y, z]) => [x, y - 0.34, z];
      tri(out, 'roof', under(a), under(c), under(d), dark[0]);
      tri(out, 'roof', under(a), under(b), under(c), dark[1]);
    }
  // Seal the end gables under the upturned standing seam.
  for (const side of [-1, 1]) {
    const edge = side > 0 ? 1 : 0;
    for (let i = 0; i < 4; i++) {
      const at = (t, top) => {
        const [x, y] = coord(0.045 + 0.91 * t, edge);
        return [x, top ? y - 0.15 : height - 0.28, z + side * (length - 5.2)];
      };
      const f = i / 4,
        g = (i + 1) / 4;
      const panel = [at(f, false), at(g, false), at(g, true), at(f, true)];
      quad4(out, 'wall', ...(side > 0 ? panel : panel.reverse()), ochre);
    }
  }
  const roofEdge = ([x, y, z]) => [x, y - 0.34, z];
  for (let j = 0; j < nz; j++)
    for (const i of [0, 1]) {
      const a = coord(i, j / nz),
        b = coord(i, (j + 1) / nz);
      const q = [roofEdge(a), roofEdge(b), b, a];
      if (i === 1) q.reverse();
      quad4(out, 'trim', ...q, gray);
    }
  if (detail === 'master')
    for (let j = 0; j < nz; j++)
      for (let i = 0; i <= nx; i += 3) {
        const a = coord(i / nx, j / nz),
          b = coord(i / nx, (j + 1) / nz);
        beam(out, 'trim', [a[0], a[1] + 0.1, a[2]], [b[0], b[1] + 0.1, b[2]], 0.2, 0.12, gray);
      }
}
function room(out, detail, z, length, width, height, offset) {
  const lx = offset - width + 3.3,
    hx = offset + width - 3.3,
    lz = z - length + 5,
    hz = z + length - 5;
  if (detail === 'skyline') {
    abox(out, 'wall', [lx + 1.5, 4.45, lz], [hx - 1.5, height - 0.14, hz], ochre);
    abox(out, 'glass', [lx, 5.9, lz + 2], [hx, height - 0.33, hz - 2], glass);
    abox(out, 'base', [lx - 0.2, 3.55, lz - 1], [hx + 0.21, 4.72, hz + 1], stone);
    for (const zz of [lz + 10, hz - 10])
      abox(out, 'base', [offset - 2, 0, zz - 0.73], [offset + 2, 4.03, zz + 0.73], stone);
    pagodaRoof(out, detail, z, length, width, height, offset);
    return;
  }

  abox(out, 'wall', [lx + 1.5, 4.45, lz], [hx - 1.5, height - 0.14, hz], ochre);
  abox(out, 'glass', [lx, 5.9, lz + 2], [hx, height - 0.33, hz - 2], glass);
  abox(out, 'trim', [lx - 0.38, 4.58, lz], [hx + 0.43, 5.0, hz], silver);
  abox(out, 'trim', [lx - 0.28, height - 0.44, lz], [hx + 0.34, height, hz], silver);
  for (const side of [-1, 1]) {
    const n = detail === 'master' ? 25 : detail === 'district' ? 9 : 5;
    for (let i = 0; i < n; i++) {
      const zz = lz + 3 + ((hz - lz - 5) * i) / (n - 1),
        x = side < 0 ? lx : hx;
      const dep = side * (i % 3 ? 0.39 : 0.54);
      abox(
        out,
        'trim',
        [x + Math.min(0, dep) - 0.08, 5.04, zz - 0.16],
        [x + Math.max(0, dep) + 0.08, height - 0.14, zz + 0.16],
        gray,
      );
    }
  }
  abox(out, 'base', [lx - 0.2, 3.55, lz - 1], [hx + 0.21, 4.72, hz + 1], stone);
  for (const x of [lx + 3.5, hx - 3.5]) {
    for (const f of [0.1, 0.38, 0.63, 0.88]) {
      const zz = lz + (hz - lz) * f;
      abox(out, 'base', [x - 0.68, 0, zz - 0.73], [x + 0.68, 4.03, zz + 0.73], stone);
    }
  }
  pagodaRoof(out, detail, z, length, width, height, offset);
}
function build(out, detail) {
  for (const h of halls) room(out, detail, ...h);
  for (let i = 0; i < halls.length - 1; i++) {
    const [a, la] = halls[i],
      [b, lb] = halls[i + 1];
    const lo = a + la - 5,
      hi = b - lb + 5;
    if (hi <= lo) continue;
    abox(out, 'base', [-9.4, 4.45, lo], [9.4, 5.29, hi], stone);
    abox(out, 'roof', [-9.6, 10.4, lo], [9.6, 10.68, hi], dark[1]);
    for (const x of [-8.9, 8.9]) {
      if (detail !== 'skyline')
        for (let z = lo + 3; z < hi - 1; z += 8)
          abox(out, 'trim', [x - 0.18, 5.24, z - 0.18], [x + 0.18, 10.51, z + 0.18], silver);
    }
    if (detail !== 'skyline')
      for (const x of [-9.05, 9.05])
        beam(out, 'trim', [x, 6.03, lo], [x, 6.03, hi], 0.27, 0.23, gray);
  }
}
export const buildMaster = layered(outward((out) => build(out, 'master'), { maxTriangles: 16000 }));
export const buildDistrict = layered(
  outward((out) => build(out, 'district'), { maxTriangles: 4000 }),
);
export const buildSkyline = layered(
  outward((out) => build(out, 'skyline'), { maxTriangles: 1000 }),
);
