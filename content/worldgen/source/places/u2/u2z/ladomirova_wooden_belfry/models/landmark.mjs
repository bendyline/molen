import {
  beam,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'wood_vertical', roughness: 0.93 },
  frame: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
};
const {
  frame: { east, south },
  footprintUV,
  gradeGrid,
} = site;

const P = ([u, y, v]) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const at = ([u, v], y) => [u, y, v];
const subtract = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const tint = (c, f) => c.map((v) => v * f);
const shingle = rgb('6b6052'),
  timber = rgb('785334'),
  board = rgb('88613e'),
  shadow = rgb('342a22');
const stone = rgb('a9a18b'),
  iron = rgb('4d4d43'),
  dark = rgb('30281e');

function local(out) {
  return {
    addTriangle: (slot, ref, p, n, uv, c) => out.addTriangle(slot, ref, p.map(P), P(n), uv, c),
    addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(P), P(n), uv, c),
    addConvexPolygon: (slot, ref, p, n, uv, c) =>
      out.addConvexPolygon(slot, ref, p.map(P), P(n), uv, c),
  };
}
function grade(u, v) {
  const { center, values } = gradeGrid;
  const a = u + center,
    b = v + center,
    i = Math.floor(a),
    j = Math.floor(b),
    p = a - i,
    q = b - j;
  return (
    (values[j][i] * (1 - p) + values[j][i + 1] * p) * (1 - q) +
    (values[j + 1][i] * (1 - p) + values[j + 1][i + 1] * p) * q
  );
}
function pitch(out, points, color) {
  const [a, b, c] = points;
  const along = normalize(subtract(b, a));
  const n0 = normalize(cross(along, subtract(c, a)));
  const flip = n0[1] < 0,
    n = flip ? n0.map((x) => -x) : n0,
    p = flip ? [...points].reverse() : points;
  const side = cross(n, along);
  const uv = p.map((q) => [dot(subtract(q, a), along), Math.abs(dot(subtract(q, a), side))]);
  const order = p.length === 3 ? 'addTriangle' : 'addQuad';
  out[order]('roof', 'metric:uv', p, n, uv, color);
  const under = p.map(([u, y, v]) => [u, y - 0.093, v]).reverse();
  if (under.length === 4) quad4(out, 'frame', ...under, shadow);
  else tri(out, 'frame', ...under, shadow);
}
const sides = outwardRing(footprintUV);
const top = 5.25;
const plinth = 0.19;
function shapedWall(out, a, b, level) {
  const along = wallFace(a, b);
  const door = along.normal[1] < -0.88;
  const left = along.length * 0.3,
    right = along.length * 0.68;
  const windowWidth = 0.187,
    sill = 4.22,
    spring = 4.58,
    peak = 4.712;
  const windows = [left, right];
  function point(u, y, d = 0) {
    const scale = 1 - 0.071 * (y / top);
    const [x, h, z] = along.P(u, y, d);
    return [x * scale, h, z * scale];
  }
  const tintBoard = tint(board, 0.96 + 0.036 * Math.abs(along.normal[0]));
  const patch = (a, b, y, h, c = tintBoard) =>
    quad4(out, 'wall', point(a, y), point(b, y), point(b, h), point(a, h), c);
  quad4(
    out,
    'stone',
    point(0, grade(...a) - 0.116),
    point(along.length, grade(...b) - 0.116),
    point(along.length, plinth),
    point(0, plinth),
    stone,
  );
  patch(0, along.length, plinth, sill);
  patch(0, along.length, peak, top + 0.04);
  let start = 0;
  for (const u of windows) {
    // A broad local backing shades the slit from oblique views without crossing a wall corner.
    quad4(
      out,
      'frame',
      point(u - 0.52, 4.04, -0.33),
      point(u + 0.52, 4.04, -0.33),
      point(u + 0.52, 4.92, -0.33),
      point(u - 0.52, 4.92, -0.33),
      dark,
    );
    patch(start, u - windowWidth / 2, sill, peak);
    const a = u - windowWidth / 2,
      b = u + windowWidth / 2;
    const tip = point(u, peak);
    tri(out, 'wall', point(a, spring), tip, point(a, peak), tintBoard);
    tri(out, 'wall', tip, point(b, spring), point(b, peak), tintBoard);
    if (level > 0) {
      for (const [l, r] of [
        [a - 0.041, a],
        [b, b + 0.041],
      ]) {
        quad4(
          out,
          'frame',
          point(l, sill - 0.015, 0.025),
          point(r, sill - 0.015, 0.025),
          point(r, spring, 0.027),
          point(l, spring, 0.027),
          tint(timber, 0.85),
        );
      }
      quad4(
        out,
        'frame',
        point(a, sill, -0.19),
        point(b, sill, -0.19),
        point(b, sill, 0.013),
        point(a, sill, 0.013),
        shadow,
      );
    }
    start = b;
  }
  patch(start, along.length, sill, peak);
  if (level > 0) {
    const base = [point(0, plinth + 0.013, 0.015), point(along.length, plinth + 0.012, 0.015)];
    beam(out, 'frame', base[0], base[1], 0.077, 0.116, tint(timber, 0.81));
    beam(
      out,
      'frame',
      point(0.035, plinth, 0.021),
      point(0.035, top - 0.04, 0.02),
      0.045,
      0.085,
      tint(timber, 0.76),
    );
    if (level > 1)
      beam(
        out,
        'frame',
        point(0.022, top - 0.18, 0.022),
        point(along.length - 0.024, top - 0.18, 0.022),
        0.064,
        0.106,
        timber,
      );
  }
  if (door) {
    const u = along.length * 0.42;
    quad4(
      out,
      'wall',
      point(u - 0.371, plinth + 0.025, 0.026),
      point(u + 0.381, plinth + 0.025, 0.026),
      point(u + 0.381, 2.24, 0.023),
      point(u - 0.371, 2.24, 0.023),
      tint(board, 0.84),
    );
    if (level > 0) {
      for (const x of [u - 0.386, u + 0.389]) {
        beam(
          out,
          'frame',
          point(x, plinth + 0.032, 0.026),
          point(x, 2.285, 0.03),
          0.035,
          0.046,
          tint(timber, 0.75),
        );
      }
      beam(
        out,
        'frame',
        point(u - 0.388, 2.25, 0.031),
        point(u + 0.392, 2.25, 0.031),
        0.04,
        0.056,
        tint(timber, 0.82),
      );
    }
    if (level > 1) {
      for (const y of [0.6, 1.77])
        beam(
          out,
          'metal',
          point(u + 0.195, y, 0.049),
          point(u + 0.31, y, 0.05),
          0.025,
          0.035,
          iron,
        );
      beam(
        out,
        'metal',
        point(u - 0.25, 1.23, 0.044),
        point(u - 0.25, 1.36, 0.045),
        0.032,
        0.039,
        iron,
      );
    }
  }
}
function build(out, level) {
  const o = local(out);
  for (const [i, a] of sides.entries()) shapedWall(o, a, sides[(i + 1) % sides.length], level);
  const eave = [
    [-2.22, -2.33],
    [2.22, -2.33],
    [2.22, 2.33],
    [-2.22, 2.33],
  ];
  const y = 5.23,
    h = 7.23;
  const peak = [0, h, 0];
  for (const [i, a] of eave.entries()) {
    const b = eave[(i + 1) % 4];
    pitch(o, [at(a, y), at(b, y), peak], tint(shingle, 0.96 + 0.032 * (i % 3)));
    if (level > 0) beam(o, 'frame', at(a, y - 0.038), at(b, y - 0.038), 0.087, 0.104, shadow);
    if (level > 1) beam(o, 'roof', at(a, y), peak, 0.063, 0.067, tint(shingle, 0.93));
  }
  const crown =
    level === 0
      ? [
          [7.17, 0.104, 0.104],
          [7.44, 0.287, 0.287],
          [7.7, 0.339, 0.339],
          [7.97, 0.092, 0.092],
        ]
      : [
          [7.16, 0.093, 0.093],
          [7.29, 0.164, 0.164],
          [7.44, 0.278, 0.278],
          [7.62, 0.348, 0.348],
          [7.73, 0.34, 0.34],
          [7.83, 0.241, 0.241],
          [7.96, 0.084, 0.084],
        ];
  lathe(o, 'wall', [0, 0], crown, level < 2 ? 8 : level === 2 ? 12 : 16, tint(board, 1.045));
  if (level > 0) {
    beam(o, 'metal', [0, 7.93, 0], [0, 8.56, 0], 0.029, 0.031, iron);
    beam(o, 'metal', [-0.165, 8.37, 0], [0.168, 8.37, 0], 0.026, 0.029, iron);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
