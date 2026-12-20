/**
 * Parts for a stadium's browser levels (skyline, district, street, closeup).
 *
 * A researched stadium master draws every chair, mullion and cable. The shared simplifier cannot
 * thin such a mesh to a few thousand triangles: it drops whole façades and tears the roof sheets
 * open. These levels are modeled instead, from the dimensions the master already uses, with closed
 * surfaces whose segments get coarser from level to level.
 *
 * A closed curve is a function of s (0 to 1 once round) that returns a point [x, y, z]. A `facing`
 * says which side of a surface is drawn, because the World draws front faces only: 'out' and 'in'
 * (from and towards the vertical axis through the middle of the pitch), 'up', 'down', or a vector.
 * Colors are [r, g, b], or a function of the cell.
 *
 * Related: stadium-models.mjs (`face`, the master's vocabulary), football-stadium-geometry.mjs
 * (stands round a rectangular pitch), each stadium's models/runtime-lods.mjs.
 */
import { beam, cross, loft, normalFor, normalize } from './authored-structure-mesh.mjs';
import { face } from './stadium-models.mjs';
import { box } from './structure-mesh.mjs';

const TAU = Math.PI * 2;
export const ellipse = (rx, rz, y) => (s) => [rx * Math.sin(s * TAU), y, rz * Math.cos(s * TAU)];
export const between = (a, b, t) => a.map((value, axis) => value + (b[axis] - value) * t);

function direction(facing, points) {
  if (Array.isArray(facing)) return facing;
  if (facing === 'up') return [0, 1, 0];
  if (facing === 'down') return [0, -1, 0];
  const x = points.reduce((sum, p) => sum + p[0], 0);
  const z = points.reduce((sum, p) => sum + p[2], 0);
  return facing === 'in' ? [-x, 0, -z] : [x, 0, z];
}

/** One band between two curves. `cuts` is a number of equal steps or a list of s values. */
export function band(out, slot, cuts, lower, upper, color, facing) {
  const at = Array.isArray(cuts) ? cuts : steps(cuts);
  for (let i = 1; i < at.length; i++) {
    const a = at[i - 1],
      b = at[i];
    const points = [lower(a), lower(b), upper(b), upper(a)];
    const tint = typeof color === 'function' ? color(i - 1, (a + b) / 2) : color;
    face(out, slot, points, tint, direction(facing, points));
  }
}

/** The s values of `count` equal steps from `from` to `to`. */
export const steps = (count, from = 0, to = 1) =>
  Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);

/** A surface through several curves in a row, for roofs, shells and raked sheets. */
export function sheet(out, slot, cuts, curves, color, facing) {
  for (let j = 1; j < curves.length; j++)
    band(
      out,
      slot,
      cuts,
      curves[j - 1],
      curves[j],
      typeof color === 'function' ? (i, s) => color(i, j - 1, s) : color,
      facing,
    );
}

/**
 * A bar without its ends, 8 triangles where a beam takes 12: for ribs, stays and posts whose ends
 * stand in another part.
 */
export function strut(out, slot, a, b, width, depth, color) {
  const axis = normalize(b.map((value, i) => value - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, across);
  const ring = (center) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) =>
      center.map((value, i) => value + (across[i] * u * width) / 2 + (other[i] * v * depth) / 2),
    );
  loft(out, slot, [ring(a), ring(b)], color, { cap: false });
}

/**
 * A floor ring between an inner and an outer curve at its top. `hidden` names sides that stand
 * inside another part and need no faces: 'in', 'out', 'down'.
 */
export function slab(out, slot, cuts, inner, outer, thickness, color, hidden = []) {
  const under = (curve) => (s) => {
    const [x, y, z] = curve(s);
    return [x, y - thickness, z];
  };
  band(out, slot, cuts, inner, outer, color, 'up');
  if (!hidden.includes('down')) band(out, slot, cuts, under(inner), under(outer), color, 'down');
  if (!hidden.includes('out')) band(out, slot, cuts, under(outer), outer, color, 'out');
  if (!hidden.includes('in')) band(out, slot, cuts, under(inner), inner, color, 'in');
  const at = Array.isArray(cuts) ? cuts : undefined;
  if (!at || at.at(-1) - at[0] > 0.999) return;
  // A part of a ring has ends as well.
  for (const [end, other] of [
    [at[0], at[1]],
    [at.at(-1), at.at(-2)],
  ]) {
    const points = [under(inner)(end), under(outer)(end), outer(end), inner(end)];
    const away = outer(end).map((value, axis) => value - outer(other)[axis]);
    face(out, slot, points, color, [away[0], 0, away[2]]);
  }
}

/** A square bar that follows a closed curve: compression and tension rings, gutters, rails. */
export function hoop(out, slot, cuts, curve, width, height, color) {
  const at = (s, side, rise) => {
    const [x, y, z] = curve(s);
    const reach = Math.hypot(x, z) || 1;
    return [x + (x / reach) * side * width, y + rise * height, z + (z / reach) * side * width];
  };
  const edge = (side, rise) => (s) => at(s, side, rise);
  band(out, slot, cuts, edge(-0.5, 0.5), edge(0.5, 0.5), color, 'up');
  band(out, slot, cuts, edge(-0.5, -0.5), edge(0.5, -0.5), color, 'down');
  band(out, slot, cuts, edge(0.5, -0.5), edge(0.5, 0.5), color, 'out');
  band(out, slot, cuts, edge(-0.5, -0.5), edge(-0.5, 0.5), color, 'in');
}

/**
 * Where the stairs run between blocks of seats: s values with a narrow cell at every aisle and
 * `perBlock` cells between two aisles, and a test for the aisle cells.
 */
export function aisles(count, perBlock, share) {
  const cuts = [0];
  for (let i = 0; i < count; i++) {
    cuts.push((i + share) / count);
    for (let j = 1; j <= perBlock; j++)
      cuts.push((i + share + ((1 - share) * j) / perBlock) / count);
  }
  return { cuts, isAisle: (cell) => cell % (perBlock + 1) === 0 };
}

/**
 * A tier of seats. `rake(t)` is the curve at depth t (0 at the pitch, 1 at the back). With `stepped`
 * every row has a riser in the floor's color towards the pitch and a tread in the seats'; without,
 * rows are cells of a smooth slope. `aisle(cell)` gives a stair cell its color. The caller draws the
 * tier's underside, back and front wall.
 */
export function seats(
  out,
  {
    cuts,
    rows,
    rake,
    color,
    aisle,
    slot = 'plastic',
    stepped = false,
    floorSlot = 'concrete',
    floor = [0.56, 0.58, 0.56],
  },
) {
  for (let row = 0; row < rows; row++) {
    const front = rake(row / rows),
      back = rake((row + 1) / rows);
    const tint = (cell, s) => aisle?.(cell) ?? color(cell, row, s);
    if (!stepped) {
      band(out, slot, cuts, front, back, tint, 'up');
      continue;
    }
    const top = (s) => [front(s)[0], back(s)[1], front(s)[2]];
    band(out, floorSlot, cuts, front, top, (cell) => aisle?.(cell) ?? floor, 'in');
    band(out, slot, cuts, top, back, tint, 'up');
  }
}

/**
 * A marked football pitch along z, its surface `y` meters up so that the World's land cover, drawn
 * a little above the ground, stays under it. Slots: turf, plastic (lines), metal (goals).
 */
export function pitch(
  out,
  level,
  {
    y = 0.28,
    half = [34, 52.5],
    apron = [42, 61],
    grass = [
      [0.19, 0.335, 0.086],
      [0.24, 0.39, 0.115],
    ],
    surround = [0.15, 0.31, 0.1],
    chalk = [0.91, 0.92, 0.89],
    depth = 0.6,
    marks = 'plastic',
    frames = 'metal',
  } = {},
) {
  const [w, l] = half;
  // Four strips round the field leave nothing under the striped grass.
  for (const [x0, x1, z0, z1] of [
    [-apron[0], -w, -apron[1], apron[1]],
    [w, apron[0], -apron[1], apron[1]],
    [-w, w, -apron[1], -l],
    [-w, w, l, apron[1]],
  ])
    flat(out, 'turf', x0, x1, z0, z1, y, surround);
  for (const side of [-1, 1]) {
    const x = side * apron[0],
      z = side * apron[1];
    face(
      out,
      'turf',
      [
        [x, y - depth, -apron[1]],
        [x, y - depth, apron[1]],
        [x, y, apron[1]],
        [x, y, -apron[1]],
      ],
      surround,
      [side, 0, 0],
    );
    face(
      out,
      'turf',
      [
        [-apron[0], y - depth, z],
        [apron[0], y - depth, z],
        [apron[0], y, z],
        [-apron[0], y, z],
      ],
      surround,
      [0, 0, side],
    );
  }
  const stripes = [6, 10, 14, 14][level];
  for (let i = 0; i < stripes; i++)
    flat(
      out,
      'turf',
      -w,
      w,
      -l + (2 * l * i) / stripes,
      -l + (2 * l * (i + 1)) / stripes,
      y,
      grass[i % 2],
    );
  const width = [0.4, 0.26, 0.16, 0.12][level],
    lift = y + [0.08, 0.05, 0.025, 0.02][level];
  const line = (points) => {
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [a, b] = points[i];
      const length = Math.hypot(a - x, b - z);
      const dx = ((z - b) * width) / (2 * length),
        dz = ((a - x) * width) / (2 * length);
      face(
        out,
        marks,
        [
          [x + dx, lift, z + dz],
          [a + dx, lift, b + dz],
          [a - dx, lift, b - dz],
          [x - dx, lift, z - dz],
        ],
        chalk,
        [0, 1, 0],
      );
    }
  };
  const arc = (cz, from, to, count) =>
    line(
      steps(count, from, to).map((angle) => [9.15 * Math.cos(angle), cz + 9.15 * Math.sin(angle)]),
    );
  const around = (x, z0, z1) =>
    line([
      [-x, z0],
      [-x, z1],
      [x, z1],
      [x, z0],
    ]);
  for (const side of [-1, 1]) {
    line([
      [side * w, -l],
      [side * w, l],
    ]);
    line([
      [-w, side * l],
      [w, side * l],
    ]);
  }
  line([
    [-w, 0],
    [w, 0],
  ]);
  arc(0, 0, TAU, [10, 16, 32, 48][level]);
  for (const side of [-1, 1]) {
    around(20.16, side * l, side * (l - 16.5));
    if (level < 1) continue;
    around(9.16, side * l, side * (l - 5.5));
    const middle = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    if (level > 1) arc(side * (l - 11), middle - 0.925, middle + 0.925, level > 2 ? 16 : 8);
    const z = side * l,
      bar = level > 1 ? 0.12 : 0.3;
    for (const x of [-3.66, 3.66]) {
      beam(out, frames, [x, y, z], [x, y + 2.44, z], bar, bar, chalk);
      if (level > 1)
        beam(out, frames, [x, y + 2.44, z], [x, y, z + side * 2], bar * 0.6, bar * 0.6, chalk);
    }
    beam(out, frames, [-3.66, y + 2.44, z], [3.66, y + 2.44, z], bar, bar, chalk);
  }
}

function flat(out, slot, x0, x1, z0, z1, y, color) {
  face(
    out,
    slot,
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    color,
    [0, 1, 0],
  );
}

export { beam, box, face };

/** A thin round bar as three sides, 6 triangles: the members of a truss, cables and rails. */
export function rod(out, slot, a, b, diameter, color) {
  const axis = normalize(b.map((value, i) => value - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, across);
  // A little over half the diameter, so that the triangle looks as wide as the round bar.
  const reach = diameter * 0.58;
  const ring = (center) =>
    [0, 1, 2].map((corner) => {
      const turn = (corner * TAU) / 3;
      return center.map(
        (value, i) => value + reach * (Math.cos(turn) * across[i] + Math.sin(turn) * other[i]),
      );
    });
  loft(out, slot, [ring(a), ring(b)], color, { cap: false });
}

/**
 * A flat strip from `a` to `b`, drawn on the side `normal` points to, 2 triangles: mullions on
 * glass, letters on a wall, seams in a membrane.
 */
export function ribbon(out, slot, a, b, width, color, normal) {
  const along = b.map((value, i) => value - a[i]);
  const half = normalize(cross(along, normal)).map((value) => (value * width) / 2);
  face(
    out,
    slot,
    [
      a.map((value, i) => value - half[i]),
      b.map((value, i) => value - half[i]),
      b.map((value, i) => value + half[i]),
      a.map((value, i) => value + half[i]),
    ],
    color,
    normal,
  );
}

/**
 * A tier as rows of chairs, 4 triangles a cell like stepped `seats`: a slanted face from the front of
 * the seats to the top of their backs in the chairs' color, then the floor behind them. From the
 * pitch the chairs cover the tier, from above the floor shows between the rows, as with real chairs.
 * `share` is the part of a row's depth the chairs take; `lift` how high their seats stand over `rake`.
 */
export function chairRows(
  out,
  {
    cuts,
    rows,
    rake,
    color,
    aisle,
    share = 0.57,
    lift = 0.34,
    slot = 'plastic',
    floorSlot = 'concrete',
    floor = [0.56, 0.58, 0.56],
  },
) {
  const raised = (curve) => (s) => {
    const [x, y, z] = curve(s);
    return [x, y + lift, z];
  };
  for (let row = 0; row < rows; row++) {
    const next = raised(rake((row + 1) / rows)),
      behind = rake((row + share) / rows);
    const back = (s) => [behind(s)[0], next(s)[1] + 0.04, behind(s)[2]];
    const tint = (cell, s) => aisle?.(cell) ?? color(cell, row, s);
    band(out, slot, cuts, raised(rake(row / rows)), back, tint, 'up');
    band(out, floorSlot, cuts, back, next, (cell) => aisle?.(cell) ?? floor, 'up');
  }
}

/**
 * A box without the sides that stand in or against another part. `hidden` is a string of axis names
 * with a sign, such as '-y -z' for a box that stands on a floor with its back to a wall.
 */
export function openBox(out, slot, lo, hi, color, hidden) {
  for (let axis = 0; axis < 3; axis++)
    for (const [sign, end] of [
      ['-', lo],
      ['+', hi],
    ]) {
      if (hidden.includes(sign + 'xyz'[axis])) continue;
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      const corner = (a, b) => {
        const point = [0, 0, 0];
        point[axis] = end[axis];
        point[u] = a[u];
        point[v] = b[v];
        return point;
      };
      const normal = [0, 0, 0];
      normal[axis] = sign === '-' ? -1 : 1;
      face(
        out,
        slot,
        [corner(lo, lo), corner(hi, lo), corner(hi, hi), corner(lo, hi)],
        color,
        normal,
      );
    }
}

/**
 * A round tube through several points without gaps at the bends: arches, rings, cigar-shaped struts.
 * `diameter` is one number, or one for each point. Its ends stay open, inside another part.
 */
export function pipe(out, slot, points, diameter, color, sides = 6) {
  let across;
  const rings = points.map((point, i) => {
    const from = points[Math.max(0, i - 1)],
      to = points[Math.min(points.length - 1, i + 1)];
    const axis = normalize(to.map((value, k) => value - from[k]));
    // The first ring lies level; each further one keeps its turn, so the tube does not twist.
    const seed = across ?? cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]);
    const along = seed.reduce((sum, value, k) => sum + value * axis[k], 0);
    across = normalize(seed.map((value, k) => value - axis[k] * along));
    const other = cross(axis, across);
    // A little over half the diameter, so that few sides look as wide as a round tube.
    const reach = (diameter[i] ?? diameter) * 0.25 * (1 + 1 / Math.cos(Math.PI / sides));
    return Array.from({ length: sides }, (_, corner) => {
      const turn = (corner * TAU) / sides;
      return point.map(
        (value, k) => value + reach * (Math.cos(turn) * across[k] + Math.sin(turn) * other[k]),
      );
    });
  });
  loft(out, slot, rings, color, { cap: false });
}

/**
 * Roof cloth through several curves, like `sheet`, with the weave laid out in plan (`metric:uv`), so
 * that it runs on from face to face. `facing` is 'up' or 'down'. `soft` (0 to 1) turns each face's
 * shading towards the vertical, so that a few flat faces pass for a softly arched bay.
 */
export function cloth(out, slot, cuts, curves, color, facing = 'up', soft = 0) {
  const at = Array.isArray(cuts) ? cuts : steps(cuts);
  const side = facing === 'up' ? 1 : -1;
  for (let j = 1; j < curves.length; j++)
    for (let i = 1; i < at.length; i++) {
      const [a, b] = [at[i - 1], at[i]];
      const points = [curves[j - 1](a), curves[j - 1](b), curves[j](b), curves[j](a)];
      // Turned round with the first corner kept, so that top and lining fold along one diagonal.
      if (normalFor(...points)[1] * side < 0) points.push(...points.splice(1).reverse());
      const plan = points.map((p) => [p[0], p[2]]);
      const tint = typeof color === 'function' ? color(i - 1, j - 1) : color;
      let look = normalFor(...points);
      if (soft) look = normalize(look.map((v, k) => v * (1 - soft) + (k === 1 ? side * soft : 0)));
      out.addQuad(slot, 'metric:uv', points, look, plan, tint);
    }
}

/**
 * An upright round post, mast or cone at [x, z], without its ends. `profile` lists [height, radius]
 * from the foot up.
 */
export function shaft(out, slot, [x, z], sides, profile, color) {
  for (let i = 0; i < sides; i++) {
    const [a, b] = [(i * TAU) / sides, ((i + 1) * TAU) / sides];
    const way = [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)];
    const at = (angle, [y, r]) => [x + r * Math.sin(angle), y, z + r * Math.cos(angle)];
    for (let j = 1; j < profile.length; j++) {
      const [low, high] = [profile[j - 1], profile[j]];
      face(out, slot, [at(a, low), at(b, low), at(b, high), at(a, high)], color, way);
    }
  }
}

/**
 * A round railing at [0, 0]: `posts` posts with a rail half-way and one on top. From far away `flat`
 * bars, seen from both sides, do for round ones; give them more `width` to hold the same tone.
 */
export function railing(out, slot, y, r, height, { posts, width, flat = false }, color) {
  const at = (i, rise) => {
    const a = (i * TAU) / posts;
    return [r * Math.sin(a), y + rise, r * Math.cos(a)];
  };
  for (let i = 0; i < posts; i++)
    for (const [a, b] of [
      [at(i, 0), at(i, height)],
      [at(i, height * 0.48), at(i + 1, height * 0.48)],
      [at(i, height), at(i + 1, height)],
    ]) {
      if (!flat) {
        rod(out, slot, a, b, width, color);
        continue;
      }
      const away = [a[0] + b[0], 0, a[2] + b[2]];
      for (const way of [1, -1])
        ribbon(
          out,
          slot,
          a,
          b,
          width,
          color,
          away.map((value) => value * way),
        );
    }
}

/**
 * The glass of a lantern at [0, 0] between two heights: flat panes between upright bars, with level
 * hoops at the given shares of its height. Slots: glass, metal.
 */
export function glassDrum(out, [y0, y1], r, { panes, bar, hoops = [0, 0.5, 1] }, glass, frame) {
  const curve = (reach, y) => ellipse(reach, reach, y);
  band(out, 'glass', panes, curve(r, y0), curve(r, y1), glass, 'out');
  for (let i = 0; i < panes; i++)
    rod(out, 'metal', curve(r, y0)(i / panes), curve(r, y1)(i / panes), bar, frame);
  for (const share of hoops) {
    const y = y0 + (y1 - y0) * share;
    const [low, high] = [curve(r + bar / 2, y - bar / 2), curve(r + bar / 2, y + bar / 2)];
    band(out, 'metal', panes, low, high, frame, 'out');
  }
}

/**
 * A flat plate on a round wall that may taper: a window or a door at `angle` from +z, `lift` in front
 * of the wall. `radius` gives the wall's radius at a height.
 */
export function plate(out, slot, angle, radius, [y0, y1], width, lift, color) {
  const [s, c] = [Math.sin(angle), Math.cos(angle)];
  const at = (x, y) => {
    const z = radius(y) + lift;
    return [x * c + z * s, y, z * c - x * s];
  };
  const half = width / 2;
  face(out, slot, [at(-half, y0), at(half, y0), at(half, y1), at(-half, y1)], color, [s, 0, c]);
}
