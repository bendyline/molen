import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  column: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  relief: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  plate: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.86 },
};
const crown = ['bcbab1', 'b6b4aa', 'c4c0b3', 'bbb9ae'].map(rgb);
const base = ['aaa99e', 'b0aea3', 'a6a496'].map(rgb);
const sand = ['9f968b', 'aca294', 'a19586', 'a8a094'].map(rgb);
const plate = rgb('aaa79a');
function pylon(out, sx, sz) {
  const sections = [
    [3, 1.78, 2.31],
    [5.03, 1.67, 2.22],
    [11.05, 1.11, 1.64],
    [22.61, 0.84, 1.52],
    [30.62, 0.93, 1.54],
    [33, 0.77, 1.52],
  ];
  function ring(y, w, c) {
    const dx = sx * c,
      dz = sz * c;
    return [
      [dx - w, y, dz + w],
      [dx + w * 0.79, y, dz + w],
      [dx + w, y, dz - w * 0.69],
      [dx - w * 0.84, y, dz - w],
    ];
  }
  for (let k = 0; k + 1 < sections.length; k++) {
    const a = ring(...sections[k]),
      b = ring(...sections[k + 1]);
    for (let i = 0; i < 4; i++) {
      const n = (i + 1) % 4;
      quad4(out, 'column', a[i], a[n], b[n], b[i], crown[(i + k) % 4]);
    }
  }
  quad4(out, 'column', ...ring(...sections.at(-1)), crown[2]);
}
function reliefPanels(out, detail) {
  const profile = [
      [-5, 5],
      [5, 5],
      [5, -5],
      [-5, -5],
    ],
    elevations = [4.18, 5.43];
  for (let j = 0; j < 4; j++) {
    const a = profile[j],
      b = profile[(j + 1) % 4],
      dx = b[0] - a[0],
      dz = b[1] - a[1];
    const point = (u, v, d = 0) => [
      a[0] + dx * u - (dz * d) / 10,
      v,
      a[1] + dz * u + (dx * d) / 10,
    ];
    for (const [lo, hi] of [
      [0.055, 0.46],
      [0.54, 0.945],
    ]) {
      const [y, Y] = elevations,
        z = 0.23;
      quad4(
        out,
        'relief',
        point(lo, y, z),
        point(hi, y, z),
        point(hi, Y, z),
        point(lo, Y, z),
        sand[j % 4],
      );
      if (detail === 'skyline') continue;
      const n = detail === 'master' ? 11 : 6;
      for (let i = 0; i < n; i++) {
        const u = lo + ((hi - lo) * i) / n,
          v = lo + ((hi - lo) * (i + 1)) / n;
        const h = 0.53 + 0.37 * Math.abs(Math.sin(i * 0.6 + j));
        const q = (u + v) * 0.5;
        tri(
          out,
          'relief',
          point(u, y + 0.13, z + 0.018),
          point(v, y + 0.24, z + 0.02),
          point(q, y + h, z + 0.14),
          sand[(j + i) % 4],
        );
      }
    }
  }
}

// Fit every tier to the same mapped envelope. Transform normals by inverse transpose.
function make(target, detail) {
  const scale = [1, 1, 1],
    offset = [-2.63, 0, 2.5];
  function fit(method) {
    return (slot, ref, points, normal, uv, color) => {
      const n = normal.map((v, j) => v / scale[j]),
        length = Math.hypot(...n);
      return target[method](
        slot,
        ref,
        points.map((p) => p.map((v, j) => v * scale[j] + offset[j])),
        n.map((v) => v / length),
        uv,
        color,
      );
    };
  }
  const out = {
    addQuad: fit('addQuad'),
    addTriangle: fit('addTriangle'),
    addConvexPolygon: fit('addConvexPolygon'),
  };

  abox(out, 'base', [-11.3, -1.5, -11.2], [11.3, 3, 11.2], base[1]);
  abox(out, 'base', [-5, 3, -5], [5, 5.7, 5], base[2]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pylon(out, sx, sz);
  const n = detail === 'master' ? 28 : detail === 'district' ? 14 : 8;
  for (let i = 0; i < n; i++) {
    const y = (3 * (i + 1)) / n,
      t = 22.3 - (11.1 * i) / n;
    abox(out, 'base', [-10.78, 0, t - 11.1 / n - 0.03], [10.78, y, t], base[i % 3]);
  }
  reliefPanels(out, detail);
  abox(out, 'plate', [-1.93, 10.7, 3.08], [1.93, 12.3, 3.26], plate);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
