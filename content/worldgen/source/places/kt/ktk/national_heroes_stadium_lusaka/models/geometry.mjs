import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  field: {
    slot: 'foundation',
    localRef: 'palette:#6a864c',
    name: 'Field and track',
    roughness: 0.93,
  },
  glass: { slot: 'window', localRef: 'palette:#476575', name: 'Gallery glazing', roughness: 0.43 },
};
const concrete = rgb('9c9e91'),
  pale = rgb('d1d2c6'),
  shadow = rgb('72796f'),
  dark = rgb('535e5d');
const verge = rgb('6b864e'),
  line = rgb('c5cdb3'),
  track = rgb('577ea4');
const red = rgb('a85246'),
  blue = rgb('5f7d9b'),
  gold = rgb('c39447');
function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points), color);
}
function field(out, n, detail) {
  loft(out, 'concrete', [radialRing(-12.4, 116, 136, n), radialRing(0.02, 116, 136, n)], shadow);
  loft(out, 'field', [radialRing(0.04, 59, 87, n), radialRing(0.11, 59, 87, n)], track);
  loft(out, 'field', [radialRing(0.14, 48, 75, n), radialRing(0.18, 48, 75, n)], verge);
  if (!detail) return;
  const stripes = detail > 1 ? 8 : 3;
  for (let i = 0; i < stripes; i++)
    beamPath(
      out,
      'field',
      radialRing(0.20, 49.5 + (i * 8) / stripes, 76 + (i * 9) / stripes, n),
      0.18,
      0.028,
      line,
      true,
    );
  const pitchX = 32.33;
  const pitchZ = 51.95;
  box(out, 'field', [-pitchX, 0.19, -pitchZ], [pitchX, 0.23, pitchZ], verge);
  beamPath(
    out,
    'field',
    [
      [-pitchX, 0.285, -pitchZ],
      [pitchX, 0.285, -pitchZ],
      [pitchX, 0.285, pitchZ],
      [-pitchX, 0.285, pitchZ],
    ],
    0.245,
    0.015,
    line,
    true,
  );
  beam(out, 'field', [-pitchX, 0.285, 0], [pitchX, 0.285, 0], 0.245, 0.015, line);
  beamPath(out, 'field', radialRing(0.24, 9.15 / 1.02, 9.15 / 1.04, 14), 0.21, 0.015, line, true);
}
function seating(out, n, detail) {
  const rows = [3, 6, 10, 15][detail];
  for (let row = 0; row < rows; row++) {
    const a = row / rows,
      b = (row + 1) / rows,
      y = 1.9 + a * 23.3;
    const inside = radialRing(y, 59.8 + a * 49, 87.4 + a * 38, n);
    const edge = radialRing(y, 59.8 + b * 49, 87.4 + b * 38, n);
    const high = ([x, y, z]) => [x, y + 23.3 / rows, z];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const aisle = i % Math.max(4, n / 8) === 0 || row === Math.round(rows * 0.45);
      const tint = Math.floor((i * 8) / n) % 3 ? red : blue;
      panel(
        out,
        aisle ? 'concrete' : 'trim',
        [inside[j], inside[i], edge[i], edge[j]],
        aisle ? pale : tint,
      );
      panel(out, 'concrete', [edge[j], edge[i], high(edge[i]), high(edge[j])], concrete);
    }
  }
}
function gallery(out, n, detail) {
  loft(
    out,
    'concrete',
    [
      radialRing(0, 113, 132, n),
      radialRing(11, 115.5, 134.5, n),
      radialRing(25.2, 117.8, 135.9, n),
    ],
    concrete,
    { cap: false },
  );
  const walls = [
    radialRing(4.6, 117, 135, n),
    radialRing(11.3, 118.4, 136, n),
    radialRing(18.7, 118.7, 136.8, n),
  ];
  for (let i = 0; i < n; i++) {
    const b = (i + 1) % n;
    const orange = Math.abs(Math.cos(((i + 0.5) * Math.PI * 2) / n)) < 0.24;
    for (let r = 0; r < 2; r++)
      panel(
        out,
        orange ? 'trim' : 'glass',
        [walls[r][b], walls[r][i], walls[r + 1][i], walls[r + 1][b]],
        orange ? gold : dark,
      );
    if (detail) beam(out, 'concrete', walls[0][i], walls[2][i], 1.06, 1.0, pale);
  }
  for (const y of [4.5, 11.3, 18.8, 24.4])
    loft(
      out,
      'concrete',
      [radialRing(y, 118.7, 137, n), radialRing(y + 0.52, 118.7, 137, n)],
      pale,
      { cap: false },
    );
}
function portals(out, detail) {
  for (const end of [-1, 1]) {
    for (const x of detail ? [-21, 0, 21] : [0]) {
      const z = end * (137.1 - Math.abs(x) * 0.034);
      const width = x === 0 ? 13.8 : 11.6;
      // Lower the independent gate frames to the retained north and south approach grades.
      const floor = end < 0 ? -11.42 : x < 0 ? -2.20 : x > 0 ? -3.73 : -3.30;
      const top = floor + (x === 0 ? 13.8 : 10.6);
      for (const side of [-1, 1]) {
        const postX = x + (side * width) / 2;
        beam(out, 'trim', [postX, floor - 0.42, z], [postX, top, z], 1.06, 1.02, gold);
        beam(out, 'trim', [postX, top, z], [postX, top, z - end * 4.2], 0.75, 0.72, gold);
      }
      beam(out, 'trim', [x - width / 2, top, z], [x + width / 2, top, z], 1.07, 1.04, gold);
    }
  }
}
function canopy(out, n, detail) {
  const point = (a, x, z, y) => [x * Math.cos(a), y, z * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n;
    const r = (t, x, z, y) => point(t, x, z, 30.8 + 7.6 * Math.cos(t) ** 2 + y);
    const top = (x, z, y) => [
      r(b, x[0], z[0], y[0]),
      r(a, x[0], z[0], y[0]),
      r(a, x[1], z[1], y[1]),
      r(b, x[1], z[1], y[1]),
    ];
    panel(out, 'roof', top([122, 113], [140, 132], [0, -0.7]), pale);
    panel(out, 'roof', top([113, 91], [132, 110], [-0.7, -3.9]), gold);
    panel(out, 'roof', top([91, 83], [110, 102], [-3.9, -4.5]), pale);
    panel(out, 'roof', top([122, 83], [140, 102], [-0.59, -4.91]).reverse(), pale);
    panel(
      out,
      'trim',
      [r(a, 83, 102, -4.5), r(a, 83, 102, -4.91), r(b, 83, 102, -4.91), r(b, 83, 102, -4.5)],
      shadow,
    );
    panel(
      out,
      'roof',
      [r(a, 122, 140, 0), r(b, 122, 140, 0), r(b, 122, 140, -0.59), r(a, 122, 140, -0.59)],
      pale,
    );
    if (detail && i % (detail > 1 ? 1 : 2) === 0) {
      const outer = r(a, 116, 134, -1.4),
        inner = r(a, 84, 103, -5);
      const support = point(a, 116, 134, 24.6);
      beam(out, 'trim', outer, inner, 0.37, 0.42, pale);
      beam(out, 'concrete', support, outer, 0.89, 0.79, pale);
      if (detail > 1) beam(out, 'trim', support, r(a, 102, 120, -4.1), 0.31, 0.31, pale);
    }
  }
}
// Match the retained R9099651 oval around the independently mapped football pitch.
function fitted(out) {
  const align = ([x, y, z]) => [1.02 * x, y, 1.04 * z];
  const face = (method, slot, ref, points, uv, color) => {
    const placed = points.map(align);
    out[method](slot, ref, placed, normalFor(placed[0], placed[1], placed[2]), uv, color);
  };
  return {
    addTriangle(slot, ref, points, _normal, uv, color) {
      face('addTriangle', slot, ref, points, uv, color);
    },
    addQuad(slot, ref, points, _normal, uv, color) {
      face('addQuad', slot, ref, points, uv, color);
    },
    addConvexPolygon(slot, ref, points, _normal, uv, color) {
      face('addConvexPolygon', slot, ref, points, uv, color);
    },
  };
}

function build(out, detail) {
  const n = [16, 28, 44, 60][detail];
  const shell = fitted(out);
  field(shell, n, detail);
  seating(shell, n, detail);
  gallery(shell, n, detail);
  portals(shell, detail);
  canopy(shell, n, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -11, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -11, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -11 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -11 });
