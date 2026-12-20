/**
 * Faces that share a plane, taken apart: `layered(build, { over })` draws what `build` draws, with
 * the one that belongs on top lifted a little wherever two looks lie on each other.
 *
 * A recipe that lays a roof on a block of wall at the block's own height, or panes on the strip of
 * glass behind them, draws two faces in one plane. Neither is in front, so the renderer mixes them in
 * a pattern that changes with every step of the camera: it flickers. (Distances of a few centimeters
 * are safe, the World's depth buffer tells them apart from kilometers away.)
 *
 *   export const buildCloseup = layered(outward((out) => { ... }), { over: ['roof', 'window'] });
 *
 * The recipe's faces are recorded, and those of one look (a slot and a color) that touch on one plane
 * count as one surface, so a roof of many strips moves as a whole. Where surfaces of different looks
 * overlap on one plane and look the same way, the upper is moved `lift` meters along its normal:
 * `over` names slots from lower to higher, and slots it does not name lie under all of them. Between
 * two surfaces of one rank the smaller lies on top, the detail on its ground. What stood a few
 * millimeters over a lifted surface keeps its distance from it. Nothing else moves, so a model
 * without such faces keeps its bytes.
 *
 * A wall panel that moves leaves the corner it met its neighbor in, and the sky showed through the
 * slit. Where nothing lies behind all of a lifted face, a copy of it stays in its old place, as far as
 * the detail level's triangle ceiling allows.
 *
 * `grade` is the height of the ground the model stands on: undersides at or below it stay where they
 * are, so that the model still touches its ground. Nobody sees them.
 *
 * Wrap the outermost builder, around `outward()`. Only +, -, *, / and square roots are used, so the
 * result is the same on every machine. Related: outward-faces.mjs (holes).
 */

import earcut from './polygon-triangulation.mjs';

/** How close two planes lie to count as one, meters. */
const SAME_PLANE = 0.004;
/** Faces that overlap by less than this only touch, square meters. */
const SMALLEST_OVERLAP = 1e-3;
/** Surfaces lie at most this many lifts deep on each other. */
const FARTHEST = 10;
/** A lifted face with less than this share of it over other faces leaves a gap behind. */
const BACKED = 0.98;
/** A face looking down more than this is an underside. */
const UNDERSIDE = -0.7;
/** The triangle ceilings of the detail levels (content/worldgen/source/AGENTS.md). */
const CEILINGS = [1000, 4000, 16000, 64000, Infinity];

const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const cross = (u, v) => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0],
];

/** A plane as a polygon's corners give it (Newell), looking the way `normal` says. */
function planeOf(points, normal) {
  const n = [0, 0, 0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    const c = cross(p, q);
    for (let axis = 0; axis < 3; axis++) n[axis] += c[axis];
  });
  const length = Math.sqrt(dot(n, n));
  if (length < 1e-9) return undefined;
  const way = dot(n, normal) < 0 ? -1 : 1;
  const unit = n.map((value) => (way * value) / length);
  const heights = points.map((p) => dot(unit, p));
  const height = heights.reduce((sum, value) => sum + value, 0) / heights.length;
  // A twisted face lies on no plane.
  if (heights.some((value) => Math.abs(value - height) > SAME_PLANE)) return undefined;
  return { unit, height, area: length / 2 };
}

/** The convex polygon `subject` inside the convex polygon `clip`, both in the plane's own axes. */
function shared(subject, clip) {
  let polygon = subject;
  for (let i = 0; i < clip.length && polygon.length; i++) {
    const a = clip[i],
      b = clip[(i + 1) % clip.length];
    const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const next = [];
    for (let j = 0; j < polygon.length; j++) {
      const p = polygon[j],
        q = polygon[(j + 1) % polygon.length];
      const s = side(p),
        t = side(q);
      if (s >= 0) next.push(p);
      if (s >= 0 !== t >= 0) {
        const share = s / (s - t);
        next.push([p[0] + (q[0] - p[0]) * share, p[1] + (q[1] - p[1]) * share]);
      }
    }
    polygon = next;
  }
  let twice = 0;
  for (let i = 0; i < polygon.length; i++) {
    const p = polygon[i],
      q = polygon[(i + 1) % polygon.length];
    twice += p[0] * q[1] - p[1] * q[0];
  }
  return twice / 2;
}

const apart = (a, b) =>
  a.lo[0] >= b.hi[0] || b.lo[0] >= a.hi[0] || a.lo[1] >= b.hi[1] || b.lo[1] >= a.hi[1];

/** A face as the flat pieces it is drawn with: itself, or the triangles of a twisted one. */
function piecesOf({ points, normal }) {
  if (points.length < 3) return [];
  const whole = planeOf(points, normal);
  if (whole) return [{ points, ...whole }];
  const pieces = [];
  for (let i = 1; i + 1 < points.length; i++) {
    const three = [points[0], points[i], points[i + 1]];
    const plane = planeOf(three, normal);
    if (plane) pieces.push({ points: three, ...plane });
  }
  return pieces;
}

/**
 * How far each recorded face has to move along its plane's normal, a map from face to vector
 * (`moves`), and how much of those that leave a gap behind is bare (`bare`, square meters).
 */
export function layersOf(faces, { over = [], lift = 0.03, grade } = {}) {
  const directions = new Map();
  const lowest = grade === undefined ? -Infinity : grade + SAME_PLANE;
  faces.forEach((face, index) => {
    for (const piece of piecesOf(face)) {
      if (piece.unit[1] < -0.999 && -piece.height <= lowest) continue;
      const key = piece.unit.map((value) => Math.round(value * 500) + 0).join(',');
      if (!directions.has(key)) directions.set(key, []);
      directions.get(key).push({ face, index, ...piece });
    }
  });
  const moves = new Map();
  const bare = new Map();
  for (const members of directions.values()) {
    if (members.length < 2) continue;
    const { unit } = members[0];
    const helper = Math.abs(unit[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let u = cross(helper, unit);
    const length = Math.sqrt(dot(u, u));
    u = u.map((value) => value / length);
    const v = cross(unit, u);
    members.sort((a, b) => a.height - b.height || a.index - b.index);
    // Planes: heights in a row with no more than SAME_PLANE between them. Fins that each stand a
    // little further out than the last are many planes, however close the next one is.
    let level = 0;
    let first = members[0].height;
    members.forEach((member, i) => {
      if (
        i &&
        (member.height - members[i - 1].height > SAME_PLANE ||
          member.height - first > 2 * SAME_PLANE)
      ) {
        level++;
        first = member.height;
      }
      member.level = level;
      const flat = member.points.map((p) => [dot(p, u), dot(p, v)]);
      const turns = flat.reduce((sum, p, j) => {
        const q = flat[(j + 1) % flat.length];
        return sum + p[0] * q[1] - p[1] * q[0];
      }, 0);
      member.flat = turns < 0 ? flat.reverse() : flat;
      member.lo = [0, 1].map((axis) => Math.min(...flat.map((p) => p[axis])));
      member.hi = [0, 1].map((axis) => Math.max(...flat.map((p) => p[axis])));
      member.look = `${member.face.slot}|${member.face.ref}|${member.face.color}`;
    });
    const surfaces = surfacesOf(members);
    const rank = ({ slot }) => over.indexOf(slot);
    surfaces.sort(
      (a, b) => a.level - b.level || rank(a) - rank(b) || b.area - a.area || a.index - b.index,
    );
    for (const [i, surface] of surfaces.entries()) {
      surface.at = surface.height;
      for (let j = i - 1; j >= 0; j--) {
        const below = surfaces[j];
        const gap = surface.level === below.level ? 0 : surface.height - below.height;
        if (gap > lift * FARTHEST) break;
        const needs = below.at + (gap > SAME_PLANE ? Math.min(gap, lift) : lift);
        if (needs <= surface.at || surface.look === below.look || apart(surface, below)) continue;
        if (overlap(surface, below)) surface.at = needs;
      }
      const move = surface.at - surface.height;
      if (move <= 0) continue;
      const step = unit.map((value) => value * move);
      const under = surfaces
        .slice(0, i)
        .filter((below) => surface.height - below.height <= lift && !apart(surface, below))
        .flatMap((below) => below.members);
      for (const member of surface.members) {
        const { face } = member;
        // Undersides are seen from too far off for a gap to show.
        if (unit[1] > UNDERSIDE) {
          let backed = 0;
          for (const other of under)
            if (!apart(member, other)) backed += Math.max(0, shared(member.flat, other.flat));
          if (backed < member.area * BACKED)
            bare.set(face, (bare.get(face) ?? 0) + member.area - backed);
        }
        // The two halves of a twisted face may ask for different steps.
        const before = moves.get(face);
        if (!before || dot(before, before) < dot(step, step)) moves.set(face, step);
      }
    }
  }
  return { moves, bare };
}

function overlap(a, b) {
  for (const one of a.members)
    for (const other of b.members)
      if (!apart(one, other) && shared(one.flat, other.flat) > SMALLEST_OVERLAP) return true;
  return false;
}

/** Faces of one look and plane that meet in a corner, gathered into surfaces. */
function surfacesOf(members) {
  const parent = members.map((_, i) => i);
  const find = (i) => {
    let at = i;
    while (parent[at] !== at) {
      parent[at] = parent[parent[at]];
      at = parent[at];
    }
    return at;
  };
  const corners = new Map();
  members.forEach((member, i) => {
    for (const p of member.flat) {
      const key = `${member.level}|${member.look}|${Math.round(p[0] * 500)},${Math.round(p[1] * 500)}`;
      if (corners.has(key)) parent[find(i)] = find(corners.get(key));
      else corners.set(key, i);
    }
  });
  const surfaces = new Map();
  members.forEach((member, i) => {
    const root = find(i);
    const surface = surfaces.get(root) ?? {
      ...member,
      slot: member.face.slot,
      area: 0,
      members: [],
      lo: [...member.lo],
      hi: [...member.hi],
    };
    surface.members.push(member);
    surface.area += member.area;
    surface.index = Math.min(surface.index, member.index);
    surface.height = Math.max(surface.height, member.height);
    for (const axis of [0, 1]) {
      surface.lo[axis] = Math.min(surface.lo[axis], member.lo[axis]);
      surface.hi[axis] = Math.max(surface.hi[axis], member.hi[axis]);
    }
    surfaces.set(root, surface);
  });
  return [...surfaces.values()];
}

/** `build` with the faces that share a plane taken apart; see the file comment. */
export function layered(build, options = {}) {
  return (out, ...rest) => {
    const faces = [];
    const record =
      (method) =>
      (slot, ref, points, normal, uv, color, ...more) => {
        faces.push({ method, slot, ref, points, normal, uv, color, more });
      };
    const recorder = {
      addQuad: record('addQuad'),
      addTriangle: record('addTriangle'),
      addConvexPolygon: record('addConvexPolygon'),
      // A flat with holes, as the triangles it is drawn with.
      addCap(slot, ref, outer, holes, heightOf, normal, uvOf, color) {
        const corners = [...outer, ...holes.flat()];
        let at = outer.length;
        const starts = holes.map((hole) => {
          at += hole.length;
          return at - hole.length;
        });
        const indices = earcut(corners.flat(), starts);
        for (let i = 0; i < indices.length; i += 3) {
          const three = [0, 1, 2].map((k) => corners[indices[i + k]]);
          const points = three.map((p) => [p[0], heightOf(p), p[1]]);
          recorder.addTriangle(slot, ref, points, normal, three.map(uvOf), color);
        }
        return indices.length > 0;
      },
    };
    const result = build(recorder, ...rest);
    const { moves, bare } = layersOf(faces, options);
    const triangles = (list) => list.reduce((sum, { points }) => sum + points.length - 2, 0);
    const drawn = triangles(faces);
    let room = CEILINGS.find((ceiling) => drawn <= ceiling) - drawn;
    const staying = new Set();
    for (const [face] of [...bare].sort((a, b) => b[1] - a[1])) {
      if (triangles([face]) > room) continue;
      room -= triangles([face]);
      staying.add(face);
    }
    for (const face of faces) {
      if (staying.has(face))
        out[face.method](
          face.slot,
          face.ref,
          face.points,
          face.normal,
          face.uv,
          face.color,
          ...face.more,
        );
      const move = moves.get(face);
      const points = move
        ? face.points.map((p) => p.map((value, axis) => value + move[axis]))
        : face.points;
      // A polygon's texture may be looked up by the very corner it was given.
      const given = move && new Map(points.map((p, i) => [p, face.points[i]]));
      const uv =
        move && typeof face.uv === 'function' ? (p) => face.uv(given.get(p) ?? p) : face.uv;
      out[face.method](face.slot, face.ref, points, face.normal, uv, face.color, ...face.more);
    }
    return result;
  };
}
