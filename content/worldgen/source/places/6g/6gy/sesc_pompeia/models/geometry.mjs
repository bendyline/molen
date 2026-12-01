/** Lina Bo Bardi's sports towers, crossed walkways and retained Pompeia factory sheds. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.92, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.56, metallic: 0.12 },
  window: {
    slot: 'window',
    localRef: 'palette:#45423c',
    name: 'deep irregular window shade',
    roughness: 0.61,
    metallic: 0,
  },
};
const concrete = [0.57, 0.54, 0.49];
const sides = [0.46, 0.44, 0.4];
const red = [0.59, 0.18, 0.14];
const dark = [0.11, 0.1, 0.095];
const brick = [0.52, 0.31, 0.22];
const roofing = [0.48, 0.27, 0.2];
const uv = [
  [0, 0],
  [1, 0],
  [0.5, 1],
];

function panel(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function outlinePanel(out, place, w, h, twist) {
  const perimeter = [
    [0, 0],
    [w / 2, 0],
    [w, 0],
    [w, h / 2],
    [w, h],
    [w / 2, h],
    [0, h],
    [0, h / 2],
  ];
  const center = [w * (0.47 + twist * 0.035), h * (0.53 - twist * 0.064)];
  const offsets = [
    [-0.25, -0.19],
    [-0.035, -0.23],
    [0.24, -0.15],
    [0.25, 0.045],
    [0.205, 0.21],
    [0.02, 0.255],
    [-0.205, 0.17],
    [-0.27, -0.015],
  ];
  const cut = offsets.map(([x, y], i) => [
    center[0] + w * (x + (i % 2) * twist * 0.029),
    center[1] + h * (y + ((i % 3) - 1) * twist * 0.024),
  ]);
  for (let k = 0; k < perimeter.length; k++) {
    const next = (k + 1) % perimeter.length;
    const outer = place(...cut[k], 0.005);
    const nextOuter = place(...cut[next], 0.005);
    const rim = place(...cut[k], -0.72);
    const nextRim = place(...cut[next], -0.72);
    panel(
      out,
      'wall',
      [place(...perimeter[k], 0), place(...perimeter[next], 0), nextOuter, outer],
      concrete,
    );
    panel(out, 'wall', [outer, nextOuter, nextRim, rim], sides);
    const smaller = cut[k].map((v, j) => center[j] + (v - center[j]) * 0.78);
    const nextSmaller = cut[next].map((v, j) => center[j] + (v - center[j]) * 0.78);
    const inner = place(...smaller, -0.79);
    const nextInner = place(...nextSmaller, -0.79);
    panel(out, 'steel', [rim, nextRim, nextInner, inner], red);
    const triangle = [place(...center, -0.795), inner, nextInner];
    out.addTriangle('window', '', triangle, normalFor(...triangle), uv, dark);
  }
}

function block(out, extents, detail, service = false) {
  const [x0, x1, z0, z1, top] = extents;
  if (detail === 'skyline') {
    box(out, 'wall', [x0, 0, z0], [x1, top, z1], concrete);
    return;
  }
  box(out, 'base', [x0, 0, z0], [x1, 9, z1], concrete);
  box(out, 'wall', [x0, top - 4, z0], [x1, top, z1], concrete);
  const floors = service ? 5 : 4;
  const h = (top - 13) / floors;
  const faceFrames = [
    { w: x1 - x0, point: (u, y, d) => [x0 + u, y, z1 + d] },
    { w: z1 - z0, point: (u, y, d) => [x1 + d, y, z1 - u] },
    { w: x1 - x0, point: (u, y, d) => [x1 - u, y, z0 - d] },
    { w: z1 - z0, point: (u, y, d) => [x0 - d, y, z0 + u] },
  ];
  for (const [side, frame] of faceFrames.entries()) {
    const count = service ? 2 : detail === 'master' ? 4 : 3;
    const w = frame.w / count;
    for (let j = 0; j < floors; j++)
      for (let i = 0; i < count; i++) {
        const place = (u, v, d) => frame.point(u + i * w, 9 + j * h + v, d);
        const hasWindow = service
          ? (side === 0 || side === 2) && i === j % 2
          : (i + 2 * j + side) % 4 !== 3;
        if (hasWindow) outlinePanel(out, place, w, h, (((i * 7 + j * 3 + side) % 5) - 2) / 2);
        else
          panel(
            out,
            'wall',
            [place(0, 0, 0), place(w, 0, 0), place(w, h, 0), place(0, h, 0)],
            concrete,
          );
      }
  }
}

function walkways(out, detail) {
  for (let floor = 0; floor < 4; floor++)
    for (const side of [-1, 1]) {
      const y = 13.15 + floor * 8.55;
      const za = side * (4.2 + floor * 0.55);
      const zb = side * (7.4 - floor * 0.71) + ((floor + 1) % 2) * 2.2;
      const a = [-11.9, y + 0.35, za],
        b = [10.0, y, zb];
      beam(out, 'wall', a, b, 3.1, 0.76, concrete);
      if (detail === 'skyline') continue;
      for (const edge of [-1, 1]) {
        const z = edge * 1.46;
        beam(
          out,
          'wall',
          [a[0], a[1] + 0.77, a[2] + z],
          [b[0], b[1] + 0.77, b[2] + z],
          0.22,
          1.05,
          concrete,
        );
        if (detail === 'master')
          beam(
            out,
            'steel',
            [a[0], a[1] + 1.35, a[2] + z],
            [b[0], b[1] + 1.35, b[2] + z],
            0.09,
            0.085,
            red,
          );
      }
    }
}

function tank(out, detail) {
  const count = detail === 'master' ? 32 : detail === 'district' ? 22 : 12;
  const c = [-34, -18];
  const profile = [
    [0, 3.4],
    [1.3, 3.4],
    [1.75, 2.51],
    [55.3, 2.51],
    [55.6, 3.07],
    [68.4, 3.07],
    [69.2, 3.24],
    [70, 3.11],
  ];
  loft(
    out,
    'wall',
    profile.map(([y, r]) => radialRing(y, r, r, count, c)),
    concrete,
  );
  if (detail === 'master')
    for (const y of [56.9, 59.4, 61.9, 64.4, 66.9])
      loft(
        out,
        'wall',
        [radialRing(y, 3.095, 3.095, count, c), radialRing(y + 0.11, 3.095, 3.095, count, c)],
        sides,
        { cap: false },
      );
}

function shed(out, x, z, width, length, detail) {
  const x1 = x + width,
    z1 = z + length,
    mid = x + width * 0.5;
  box(out, 'brick', [x, 0, z], [x1, 5.75, z1], brick);
  const left = [
    [x - 0.27, 5.5, z - 0.17],
    [x - 0.27, 5.5, z1 + 0.17],
    [mid, 8.12, z1 + 0.17],
    [mid, 8.12, z - 0.17],
  ];
  const right = [
    [mid, 8.12, z - 0.17],
    [mid, 8.12, z1 + 0.17],
    [x1 + 0.27, 5.5, z1 + 0.17],
    [x1 + 0.27, 5.5, z - 0.17],
  ];
  panel(out, 'roof', left, roofing);
  panel(out, 'roof', right, roofing);
  const gable = [
    [x, 5.72, z1],
    [x1, 5.72, z1],
    [mid, 8.1, z1],
  ];
  const back = [
    [x1, 5.72, z],
    [x, 5.72, z],
    [mid, 8.1, z],
  ];
  for (const p of [gable, back]) out.addTriangle('brick', '', p, normalFor(...p), uv, brick);
  if (detail === 'skyline') return;
  const repeats = detail === 'master' ? 8 : 5;
  for (let i = 0; i < repeats; i++) {
    const start = z + 2 + (i * (length - 4)) / repeats;
    box(out, 'window', [x1 + 0.016, 1.24, start], [x1 + 0.06, 4.43, start + 1.62], dark);
    if (detail === 'master')
      box(out, 'steel', [x1 + 0.061, 2.9, start], [x1 + 0.09, 3.01, start + 1.62], red);
  }
  box(out, 'window', [mid - 1.6, 0, z1], [mid + 1.6, 4.17, z1 + 0.047], dark);
}

function campus(out, detail) {
  box(out, 'base', [-39, 0, -26], [38, 0.27, 72], [0.49, 0.46, 0.42]);
  block(out, [9.8, 35.3, -15.3, 16.7, 47.2], detail);
  block(out, [-26, -11.8, -13.3, 13.9, 43.5], detail, true);
  walkways(out, detail);
  tank(out, detail);
  shed(out, -29, 19.2, 12.4, 48, detail);
  shed(out, -14, 25, 13.5, 43, detail);
  shed(out, 3.5, 20.5, 13.5, 47, detail);
  shed(out, 19.2, 23.4, 12.9, 42, detail);
}

export const buildModel = (out) => campus(out, 'master');
export const buildDistrict = (out) => campus(out, 'district');
export const buildSkyline = (out) => campus(out, 'skyline');
