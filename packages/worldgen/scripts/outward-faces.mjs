/**
 * Faces that look out: `outward(build)` draws what `build` draws, with every face the open air
 * reaches drawn on the side the air is on.
 *
 * The runtime draws a model's faces from the front only, so a face whose normal points the wrong
 * way is a hole: the sky shows through the roof, and what stands behind a wall shows in it. Recipes
 * get it wrong in a few ways that a still hides well: a loft's rings listed clockwise, a window
 * reveal turned to the wall instead of the opening, a parapet or a ruin's wall drawn as one sheet.
 * In December 2026 1,300 of 5,900 landmarks had holes a visitor could see.
 *
 *   export const closeup = outward((out) => { ... });
 *
 * The recipe's faces are recorded, and from sample points on both sides of each one rays go out in
 * fixed directions. A side is open where one of them gets away. Then:
 * - open behind and closed in front: the face is turned round (no triangles added);
 * - open on both sides: a copy facing the other way is added where nothing on its plane looks that
 *   way yet, cut round what does (two materials on one plane flicker through each other);
 * - anything else is drawn exactly as authored, in the same order, so a model without holes keeps
 *   its bytes.
 * What used to show through keeps showing. Windows, dormers and tiles set a little behind a mended face
 * (`BEHIND`) were seen only because it was not drawn, so its new side stands just behind them; and a
 * sheet with another surface close behind it, a soffit a hand above the tiles, gets no back.
 * A ray going down ends on the ground (`grade`), and counts only if that spot is itself in the
 * open, so a hollow building's inside stays as it is and an eave's underside is found. In a level seen
 * from nearby it may also end on the model's own floor: one can stand in a portico and look up.
 *
 * Wrap the function a generator or `runtimeLodOverlay` calls; wrapped builders may call each other
 * (only the outermost one repairs). Faces on see-through or two-sided surfaces neither need this nor
 * hide anything: name their slots in `open`. Sheets of natural ground (a rock face, a bank, a lawn, a
 * cave's roof) are left as they are but do hide what is behind them: name those in `ground`. A
 * hillside has no back, and one given to it stood in front of the place as a dark slab. The same goes
 * for any other sheet that must stay as drawn, such as a ceiling set above its roof.
 *
 * `maxTriangles` keeps a level inside its budget by adding the backs that show most first (a list is
 * read by the level number a builder takes after `out`). A level seen only from afar (`FAR_BUDGET`),
 * or one with `dropUnseen`, first gives up faces nothing outside can see, such as undersides and
 * walls pressed together: not for a model one can walk into. Only +, -, *, / and square roots are
 * used, so the result is the same on every machine.
 *
 * The seats of a stadium see the sky only low over the far stand, under the edge of the roof. A few
 * rays miss it, and rows of seats were turned over or given up. With `bowl`, a face that sees any of
 * the sky, looked for in every direction, stays as it is drawn.
 *
 * `check-outward-faces.mjs --ids=<id>` says whether a recipe needs it. Detail levels are not keyed
 * on this file: after changing what it draws, rebuild the recipes that import it with
 * `generate-landmark-lods.mjs --force`.
 */

import earcut from './polygon-triangulation.mjs';

/** Budgets up to this belong to the skyline and district levels, which no one stands close to. */
const FAR_BUDGET = 4000;
/** Rays tried from a sample; one that gets away makes the face open there. */
const RAYS_PER_SAMPLE = 24;
/** Meters a ray starts off its face, and the gap within which two opposite faces are one sheet. */
const OFFSET = 0.004;
/** How far behind a face the details that showed through it are looked for, meters. */
const BEHIND = 0.4;
/** How far behind them its new side is drawn. */
const BEHIND_DETAIL = 0.02;
/** How close to a face's outline the strip along its edge is looked at, meters. */
const EDGE_STRIP = 0.08;
/** A sheet looking down at least this much is a ceiling; a leaning wall is not. */
const CEILING = -0.75;
/** A face looking up at least this much is a floor someone may stand on. */
const FLOOR = 0.7;
/** About how many points of a face are looked at before it is turned, or left out up close. */
const CLOSE_LOOK = 60;
/** What a back counts for that shows only to someone standing under it, when triangles are short. */
const OVERHEAD = 0.3;
/** The share of a ceiling that comes out over its roof before it counts as more than a touch. */
const POKES_THROUGH = 0.08;
/** The share of a ceiling that has its roof close over or under it; less, and it is no ceiling. */
const UNDER_ITS_ROOF = 0.5;
/** How far a ceiling may come out over its roof, meters. */
const POKES_BY = 0.25;
/** A ceiling with something this close above it is under a roof, whatever lies below it, meters. */
const ROOFED = 1;
/** How far over a face the shingles or flags laid on it may be, meters. */
const LAYER = 0.12;
/** How far apart two faces may lie and still flicker through each other from a distance, meters. */
const SAME_PLANE = 0.012;
/** The most pieces a back is cut into around the faces already drawn on its plane. */
const MOST_PIECES = 60;
/** Slivers of a cut are left out below this, square meters. */
const SMALLEST_PIECE = 1e-4;
/** Undersides nearer the ground than this are not looked up at, meters. */
const UNDERSIDE_CLEARANCE = 0.6;

const minus = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const cross = (u, v) => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0],
];
const unit = (x, y, z) => {
  const length = Math.sqrt(x * x + y * y + z * z);
  return [x / length, y / length, z / length];
};
/** Round the horizon; never quite along an axis, so no ray runs exactly along a wall. */
const COMPASS = [
  [4, 0.1],
  [3, 2],
  [2, 3],
  [-0.1, 4],
  [-2, 3],
  [-3, 2],
  [-4, -0.1],
  [-3, -2],
  [-2, -3],
  [0.1, -4],
  [2, -3],
  [3, -2],
];
/** Every way a visitor can stand from a face: level, over it, and under it from the ground. */
const DIRECTIONS = [
  ...[0.25, 1.5, 4, 10].flatMap((y) => COMPASS.map(([x, z]) => unit(x, y, z))),
  ...[-1.5, -4].flatMap((y) => COMPASS.map(([x, z]) => unit(x, y, z))),
];
const SKYWARD = [
  [0.02, 1, 0.01],
  [1, 0.8, 0.02],
  [-1, 0.8, -0.02],
  [0.02, 0.8, 1],
  [-0.02, 0.8, -1],
].map(([x, y, z]) => unit(x, y, z));

/** A finer look at the sky, low over the horizon too: what is left of it under a stadium's roof. */
const SKY = [0.4, 0.7, 1.1, 1.8, 3, 6, 16].flatMap((y) =>
  COMPASS.flatMap(([x, z], i) => {
    const [nextX, nextZ] = COMPASS[(i + 1) % COMPASS.length];
    return [unit(x, y, z), unit((x + nextX) / 2, y, (z + nextZ) / 2)];
  }),
);

/** The triangles of a set of faces in a bounding volume tree, for "does this ray hit anything". */
class Occluders {
  constructor(triangles) {
    this.t = triangles;
    const count = triangles.length / 9;
    this.order = new Uint32Array(count);
    const lo = new Float64Array(count * 3);
    const hi = new Float64Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.order[i] = i;
      for (let axis = 0; axis < 3; axis++) {
        const [a, b, c] = [0, 3, 6].map((corner) => triangles[i * 9 + corner + axis]);
        lo[i * 3 + axis] = Math.min(a, b, c);
        hi[i * 3 + axis] = Math.max(a, b, c);
      }
    }
    this.boxes = [];
    this.nodes = [];
    /** The axis each node is split along; its first child is the lower side. */
    this.axes = [];
    if (count) this.split(lo, hi, 0, count);
    this.boxes = Float64Array.from(this.boxes);
    this.nodes = Int32Array.from(this.nodes);
    this.axes = Int8Array.from(this.axes);
    this.stack = new Int32Array(256);
    this.stoppedBy = [];
  }

  split(lo, hi, start, end) {
    const node = this.nodes.length / 3;
    const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    const middle = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = start; i < end; i++)
      for (let axis = 0; axis < 3; axis++) {
        const [a, b] = [lo[this.order[i] * 3 + axis], hi[this.order[i] * 3 + axis]];
        if (a < box[axis]) box[axis] = a;
        if (b > box[axis + 3]) box[axis + 3] = b;
        if (a + b < middle[axis]) middle[axis] = a + b;
        if (a + b > middle[axis + 3]) middle[axis + 3] = a + b;
      }
    this.boxes.push(...box);
    this.nodes.push(start, end, -1);
    const spans = [0, 1, 2].map((axis) => middle[axis + 3] - middle[axis]);
    const axis = spans[0] >= spans[1] && spans[0] >= spans[2] ? 0 : spans[1] >= spans[2] ? 1 : 2;
    this.axes[node] = axis;
    if (end - start <= 4 || spans[axis] <= 0) return node;
    const half = middle[axis] + spans[axis] / 2;
    let cut = start;
    for (let i = start; i < end; i++) {
      const id = this.order[i];
      if (lo[id * 3 + axis] + hi[id * 3 + axis] >= half) continue;
      this.order[i] = this.order[cut];
      this.order[cut++] = id;
    }
    if (cut === start || cut === end) return node;
    this.split(lo, hi, start, cut);
    this.nodes[node * 3 + 2] = this.split(lo, hi, cut, end);
    return node;
  }

  /** The triangles whose boxes come within `reach` of the box from `low` to `high`. */
  inBox(low, high, reach = SAME_PLANE) {
    const found = [];
    const { t, boxes, nodes, order } = this;
    const stack = nodes.length ? [0] : [];
    while (stack.length) {
      const node = stack.pop();
      let apart = false;
      for (let axis = 0; axis < 3; axis++)
        if (
          boxes[node * 6 + axis] > high[axis] + reach ||
          boxes[node * 6 + axis + 3] < low[axis] - reach
        )
          apart = true;
      if (apart) continue;
      if (nodes[node * 3 + 2] >= 0) {
        stack.push(nodes[node * 3 + 2], node + 1);
        continue;
      }
      for (let i = nodes[node * 3]; i < nodes[node * 3 + 1]; i++) {
        const k = order[i] * 9;
        const near = [0, 1, 2].every(
          (axis) =>
            Math.min(t[k + axis], t[k + 3 + axis], t[k + 6 + axis]) <= high[axis] + reach &&
            Math.max(t[k + axis], t[k + 3 + axis], t[k + 6 + axis]) >= low[axis] - reach,
        );
        if (near) found.push(order[i]);
      }
    }
    return found;
  }

  /** The triangles a point lies on, or within `SAME_PLANE` over or under. */
  under(point) {
    const { t } = this;
    return this.inBox(point, point).filter((triangle) => {
      const [a, b, c] = [0, 3, 6].map((at) => t.subarray(triangle * 9 + at, triangle * 9 + at + 3));
      const [e, f, p] = [b, c, point].map((q) => minus(q, a));
      const n = cross(e, f);
      const size = dot(n, n);
      if (size < 1e-18 || dot(n, p) ** 2 > SAME_PLANE ** 2 * size) return false;
      const v = dot(cross(p, f), n) / size;
      const w = dot(cross(e, p), n) / size;
      return v >= -1e-6 && w >= -1e-6 && v + w <= 1 + 1e-6;
    });
  }

  /** Whether the ray hits this triangle nearer than `far`. */
  strikes(triangle, ox, oy, oz, dx, dy, dz, far) {
    const { t } = this;
    const k = triangle * 9;
    const ax = t[k];
    const ay = t[k + 1];
    const az = t[k + 2];
    const ex = t[k + 3] - ax;
    const ey = t[k + 4] - ay;
    const ez = t[k + 5] - az;
    const fx = t[k + 6] - ax;
    const fy = t[k + 7] - ay;
    const fz = t[k + 8] - az;
    const px = dy * fz - dz * fy;
    const py = dz * fx - dx * fz;
    const pz = dx * fy - dy * fx;
    const det = ex * px + ey * py + ez * pz;
    if (det > -1e-12 && det < 1e-12) return false;
    const sx = ox - ax;
    const sy = oy - ay;
    const sz = oz - az;
    const u = (sx * px + sy * py + sz * pz) / det;
    if (u < 0 || u > 1) return false;
    const qx = sy * ez - sz * ey;
    const qy = sz * ex - sx * ez;
    const qz = sx * ey - sy * ex;
    const v = (dx * qx + dy * qy + dz * qz) / det;
    if (v < 0 || u + v > 1) return false;
    const distance = (fx * qx + fy * qy + fz * qz) / det;
    return distance > 0 && distance < far;
  }

  /**
   * Whether the ray hits any triangle nearer than `far`. `way` numbers its direction: what stopped
   * the last ray that way most likely stops the next one, from a little further along.
   */
  hits(ox, oy, oz, dx, dy, dz, far, way) {
    const last = this.stoppedBy[way];
    if (last !== undefined && this.strikes(last, ox, oy, oz, dx, dy, dz, far)) return true;
    if (!this.nodes.length) return false;
    const { boxes, nodes, axes, order, stack } = this;
    const [ix, iy, iz] = [1 / dx, 1 / dy, 1 / dz];
    let depth = 0;
    stack[depth++] = 0;
    while (depth) {
      const node = stack[--depth];
      const b = node * 6;
      const x0 = (boxes[b] - 1e-6 - ox) * ix;
      const x1 = (boxes[b + 3] + 1e-6 - ox) * ix;
      const y0 = (boxes[b + 1] - 1e-6 - oy) * iy;
      const y1 = (boxes[b + 4] + 1e-6 - oy) * iy;
      const z0 = (boxes[b + 2] - 1e-6 - oz) * iz;
      const z1 = (boxes[b + 5] + 1e-6 - oz) * iz;
      const near = Math.max(0, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1));
      const exit = Math.min(far, Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
      if (near > exit) continue;
      const right = nodes[node * 3 + 2];
      if (right >= 0) {
        // The side the ray comes to first, first.
        const axis = axes[node];
        const upward = (axis === 0 ? dx : axis === 1 ? dy : dz) > 0;
        stack[depth++] = upward ? right : node + 1;
        stack[depth++] = upward ? node + 1 : right;
        continue;
      }
      for (let i = nodes[node * 3]; i < nodes[node * 3 + 1]; i++)
        if (this.strikes(order[i], ox, oy, oz, dx, dy, dz, far)) {
          this.stoppedBy[way] = order[i];
          return true;
        }
    }
    return false;
  }
}

/**
 * The first triangle a ray meets nearer than `far`, and how far off; -1 when there is none. Of two
 * at one distance it is the one earlier in the tree, whichever way the ray comes.
 */
function firstHit({ t, nodes, boxes, axes, order, stack }, [ox, oy, oz], [dx, dy, dz], far) {
  let at = -1;
  let distance = far;
  const ix = 1 / (dx || 1e-12);
  const iy = 1 / (dy || 1e-12);
  const iz = 1 / (dz || 1e-12);
  let depth = 0;
  if (nodes.length) stack[depth++] = 0;
  while (depth) {
    const node = stack[--depth];
    const box = node * 6;
    const x0 = (boxes[box] - 1e-6 - ox) * ix;
    const x1 = (boxes[box + 3] + 1e-6 - ox) * ix;
    const y0 = (boxes[box + 1] - 1e-6 - oy) * iy;
    const y1 = (boxes[box + 4] + 1e-6 - oy) * iy;
    const z0 = (boxes[box + 2] - 1e-6 - oz) * iz;
    const z1 = (boxes[box + 5] + 1e-6 - oz) * iz;
    const near = Math.max(0, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1));
    const exit = Math.min(distance, Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1));
    if (near > exit) continue;
    const right = nodes[node * 3 + 2];
    if (right >= 0) {
      const axis = axes[node];
      const upward = (axis === 0 ? dx : axis === 1 ? dy : dz) > 0;
      stack[depth++] = upward ? right : node + 1;
      stack[depth++] = upward ? node + 1 : right;
      continue;
    }
    for (let i = nodes[node * 3]; i < nodes[node * 3 + 1]; i++) {
      const k = order[i] * 9;
      const ax = t[k];
      const ay = t[k + 1];
      const az = t[k + 2];
      const ex = t[k + 3] - ax;
      const ey = t[k + 4] - ay;
      const ez = t[k + 5] - az;
      const fx = t[k + 6] - ax;
      const fy = t[k + 7] - ay;
      const fz = t[k + 8] - az;
      const px = dy * fz - dz * fy;
      const py = dz * fx - dx * fz;
      const pz = dx * fy - dy * fx;
      const det = ex * px + ey * py + ez * pz;
      if (det > -1e-12 && det < 1e-12) continue;
      const sx = ox - ax;
      const sy = oy - ay;
      const sz = oz - az;
      const u = (sx * px + sy * py + sz * pz) / det;
      if (u < 0 || u > 1) continue;
      const qx = sy * ez - sz * ey;
      const qy = sz * ex - sx * ez;
      const qz = sx * ey - sy * ex;
      const v = (dx * qx + dy * qy + dz * qz) / det;
      if (v < 0 || u + v > 1) continue;
      const reach = (fx * qx + fy * qy + fz * qz) / det;
      if (reach > 0 && (reach < distance || (reach === distance && i < at))) {
        at = i;
        distance = reach;
      }
    }
  }
  return { triangle: at < 0 ? -1 : order[at], distance };
}

/**
 * How far a ceiling comes out over its own roof, at most; 0 when it does not. There it looks down at
 * a surface of another material that looks up, with nothing above it. (A beam or a wall's top under a
 * ceiling that has its roof over it is no such place.)
 */
function comesOutBy(face, triangles, { occluders, owners, looks }) {
  if (!triangles.length || triangles[0].normal[1] > CEILING) return 0;
  const samples = samplesOf(triangles, { edges: false });
  const from = (point, way) => point.map((value, axis) => value + way[axis] * OFFSET);
  const depths = samples.flatMap(({ point, normal }) => {
    const { triangle, distance } = firstHit(occluders, from(point, normal), normal, POKES_BY);
    if (triangle < 0 || owners[triangle].slot === face.slot || looks[triangle][1] < 0.3) return [];
    const up = normal.map((value) => -value);
    const above = owners[firstHit(occluders, from(point, up), up, ROOFED).triangle];
    // The ribs of the same tiles may stand over it.
    return !above || above.slot === owners[triangle].slot ? [distance] : [];
  });
  if (depths.length < samples.length * POKES_THROUGH) return 0;
  // A bank drawn from beneath crosses a kerb or a band of paving; a ceiling has its roof all along.
  const roofed = samples.filter(({ point, normal }) =>
    [normal, normal.map((value) => -value)].some((way) => {
      const { triangle } = firstHit(occluders, from(point, way), way, ROOFED);
      return triangle >= 0 && owners[triangle].slot !== face.slot && looks[triangle][1] > 0.3;
    }),
  );
  return roofed.length < samples.length * UNDER_ITS_ROOF ? 0 : Math.max(...depths);
}

/**
 * What already shows through the faces about to be mended. `depths`: how far behind each of them its
 * new side must stand so that the details within `BEHIND` of it stay in front (tiles a ceiling pokes
 * through, for a back, only where they are another material); none where a whole
 * surface lies behind it, such as the slab under a paving. `covered`: the sheets that need no back,
 * because over most of them a surface of another material looking the same way lies just behind (a
 * soffit a hand above the tiles): what is seen now is what was reviewed. `kept`: the faces that also
 * stay as they are when they look the wrong way, for the same reason (a ceiling drawn just over the
 * roof it belongs under). Two wrong sides of one thin wall or roof are one material, and mended.
 */
function showsThrough(faces, turned, backed) {
  const triangles = [];
  const owners = [];
  const looks = [];
  const drawn = faces.map((face) => drawnTriangles(face.points, face.normal));
  faces.forEach((face, i) => {
    const sign = turned.has(face) ? -1 : 1;
    for (const { a, b, c, normal } of drawn[i]) {
      triangles.push(...a, ...b, ...c);
      owners.push(face);
      looks.push(normal.map((value) => value * sign));
    }
  });
  const occluders = new Occluders(Float64Array.from(triangles));
  const off = (point, way) => point.map((value, axis) => value + way[axis] * OFFSET);
  const depths = new Map();
  const covered = new Set();
  const kept = new Set();
  const normals = new Map(faces.map((face, i) => [face, drawn[i][0]?.normal]));
  faces.forEach((face, i) => {
    const sign = turned.has(face) ? -1 : 1;
    for (const { a, b, c, normal } of drawn[i].slice(0, 12)) {
      const out = normal.map((value) => value * sign);
      const middle = [0, 1, 2].map((axis) => (a[axis] + b[axis] + c[axis]) / 3);
      const { triangle, distance } = firstHit(occluders, off(middle, out), out, BEHIND);
      const cover = owners[triangle];
      if (cover === undefined || cover === face || !turned.has(cover)) continue;
      // The turned face looks the way this one does, and would hide it.
      if (dot(looks[triangle], out) < 0.5) continue;
      depths.set(cover, Math.max(depths.get(cover) ?? 0, distance + OFFSET + BEHIND_DETAIL));
    }
    // A turned face with a detail of another material on its very plane would flicker through it.
    if (turned.has(face)) {
      const flickers = samplesOf(drawn[i], { edges: false }).some(({ point, normal }) =>
        occluders.under(point).some((triangle) => {
          const other = owners[triangle];
          if (other === face || other.slot === face.slot) return false;
          if (dot(looks[triangle], normal) > -0.9) return false;
          return !turned.has(other) || area(other.points) < area(face.points);
        }),
      );
      if (flickers) depths.set(face, Math.max(depths.get(face) ?? 0, BEHIND_DETAIL));
    }
    if (!turned.has(face) && !backed.has(face)) return;
    const inside = samplesOf(drawn[i], { edges: false });
    const over = inside.flatMap(({ point, normal }) => {
      const { triangle } = firstHit(occluders, off(point, normal), normal, BEHIND);
      return triangle < 0 || dot(looks[triangle], normal) > -0.5 ? [] : [owners[triangle]];
    });
    const others = over.filter(({ slot }) => slot !== face.slot);
    const another = others.length >= inside.length * 0.6;
    if (another || (turned.has(face) && over.length >= inside.length * 0.6)) covered.add(face);
    if (another) kept.add(face);
    // A ceiling that pokes through its tiles here and there: its back goes under them, deeper than
    // the samples show, for the corner that comes out farthest lies between them. Only a
    // ceiling's: the back of a roof or wall would come out in front of it and shade it.
    const out = backed.has(face) ? comesOutBy(face, drawn[i], { occluders, owners, looks }) : 0;
    if (out) depths.set(face, out * 2 + OFFSET + BEHIND_DETAIL);
  });
  // Stepping back must not bring a face out through another skin of the model, as a hidden deck
  // would come out on top of its road.
  for (const [face, depth] of depths) {
    if (!turned.has(face)) continue;
    const samples = samplesOf(drawn[faces.indexOf(face)], { edges: false });
    const through = samples.filter(({ point, normal }) => {
      let from = off(point, normal);
      for (let left = depth, step = 0; left > 0 && step < 4; step++) {
        const { triangle, distance } = firstHit(occluders, from, normal, left);
        if (triangle < 0) return false;
        if (dot(looks[triangle], normal) > 0.5) return true;
        from = from.map((value, axis) => value + normal[axis] * (distance + OFFSET));
        left -= distance + OFFSET;
      }
      return false;
    });
    if (through.length > samples.length * 0.2) depths.delete(face);
  }
  return { depths, covered, kept, normals, occluders, owners, looks };
}

/**
 * Ceilings that come out over their own roof somewhere: they look down at a surface of another
 * material, just under them, that looks up. They must not be what decides that the tiles are shut in.
 */
function ceilingsOverRoofs(faces) {
  const ceilings = faces.map((face) => drawnTriangles(face.points, face.normal));
  const triangles = [];
  const owners = [];
  const looks = [];
  faces.forEach((face, i) => {
    for (const { a, b, c, normal } of ceilings[i]) {
      triangles.push(...a, ...b, ...c);
      owners.push(face);
      looks.push(normal);
    }
  });
  const occluders = new Occluders(Float64Array.from(triangles));
  const model = { occluders, owners, looks };
  return new Set(faces.filter((face, i) => comesOutBy(face, ceilings[i], model)));
}

/** The parts of a flat convex polygon that lie outside another on the same plane, as polygons. */
function without(polygon, cutter, normal) {
  const around = cutter.reduce((sum, p, i) => {
    const n = cross(minus(p, cutter[0]), minus(cutter[(i + 1) % cutter.length], cutter[0]));
    return sum + dot(n, normal);
  }, 0);
  const edges = around > 0 ? cutter : [...cutter].reverse();
  const pieces = [];
  let rest = polygon;
  for (let i = 0; i < edges.length && rest.length > 2; i++) {
    const from = edges[i];
    const along = minus(edges[(i + 1) % edges.length], from);
    const length = Math.sqrt(dot(along, along));
    if (length < 1e-6) continue;
    const inward = cross(normal, along).map((value) => value / length);
    const sides = rest.map((p) => dot(minus(p, from), inward));
    const part = (sign) =>
      rest.flatMap((p, k) => {
        const next = (k + 1) % rest.length;
        const kept = sides[k] * sign >= 0 ? [p] : [];
        if (sides[k] * sides[next] >= 0) return kept;
        const share = sides[k] / (sides[k] - sides[next]);
        return [...kept, p.map((value, axis) => value + (rest[next][axis] - value) * share)];
      });
    if (sides.every((side) => side <= 1e-4)) return [polygon];
    if (sides.some((side) => side < -1e-4)) pieces.push(part(-1));
    rest = part(1);
  }
  return pieces.filter((piece) => {
    const longest = Math.max(
      ...piece.map((p, i) => {
        const side = minus(piece[(i + 1) % piece.length], p);
        return Math.sqrt(dot(side, side));
      }),
    );
    return piece.length > 2 && area(piece) > longest * 0.002;
  });
}

/**
 * The part of a back that no face on its plane covers already: null for all of it, else polygons,
 * none when it is not needed. Two materials on one plane looking the same way flicker through each
 * other, so the back is cut round the other one; over its own material it may lie.
 */
function bareParts(face, accepted, { kept, normals, occluders, owners, looks }) {
  const normal = normals.get(face);
  const way = normal.map((value) => -value);
  const look = (triangle) => dot(looks[triangle], way) * (kept.has(owners[triangle]) ? -1 : 1);
  /** Whether a triangle's face shows this way: as it is drawn, or by the back it has been given. */
  const shows = (triangle) =>
    owners[triangle] !== face &&
    (look(triangle) > 0.9 || (look(triangle) < -0.9 && accepted.has(owners[triangle])));
  const samples = samplesOf(drawnTriangles(face.points, face.normal));
  const bare = samples.filter(({ point }) => !occluders.under(point).some(shows));
  if (!bare.length) return [];
  const flat = (points) =>
    points.every((p) => dot(minus(p, face.points[0]), normal) ** 2 <= SAME_PLANE ** 2);
  const [low, high] = [Math.min, Math.max].map((pick) =>
    [0, 1, 2].map((axis) => pick(...face.points.map((p) => p[axis]))),
  );
  // Not round a bolt on a bridge's deck.
  const worthwhile = Math.min(1, area(face.points) * 0.05);
  const cutters = new Set(
    occluders
      .inBox(low, high)
      .filter((triangle) => shows(triangle) && owners[triangle].slot !== face.slot)
      .map((triangle) => owners[triangle])
      .filter(({ points }) => flat(points) && area(points) >= worthwhile),
  );
  let pieces = [face.points];
  if (flat(face.points) && !face.more?.length)
    for (const { points } of [...cutters].sort((a, b) => area(b.points) - area(a.points))) {
      const cut = pieces.flatMap((piece) => without(piece, points, normal));
      if (cut.length > MOST_PIECES) break;
      pieces = cut;
    }
  if (pieces.length === 1 && pieces[0] === face.points)
    return cutters.size && bare.length < samples.length / 2 ? [] : null;
  return pieces;
}

/**
 * The triangles a face is drawn as, each with the way it looks. A recipe's normal may be a hint,
 * well off the square, and a quad may be twisted: the mesh builder only takes from the normal which
 * side to draw, and fans every face from its first corner.
 */
function drawnTriangles(points, hint) {
  const triangles = [];
  for (let i = 1; i + 1 < points.length; i++) {
    const [a, b, c] = [points[0], points[i], points[i + 1]];
    const [u, v] = [b, c].map((p) => p.map((value, axis) => value - a[axis]));
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const twice = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
    if (twice < 1e-9) continue;
    const sign = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] >= 0 ? 1 : -1;
    triangles.push({ a, b, c, normal: n.map((value) => (value * sign) / twice), area: twice / 2 });
  }
  return triangles;
}

/**
 * Points spread over a face, on the triangles it is drawn as, and then close along its outline: a
 * parapet or a step bares only a strip at one edge of a wall that is buried otherwise. Without
 * `edges` only the first, to judge how much of a face something covers.
 */
function samplesOf(triangles, { edges = true } = {}) {
  const samples = [];
  const step = Math.ceil(triangles.length / 8);
  for (let i = 0; i < triangles.length; i += step) {
    const { a, b, c, normal, area: size } = triangles[i];
    const at = (u, v, w) => ({
      point: [0, 1, 2].map((axis) => a[axis] * u + b[axis] * v + c[axis] * w),
      normal,
    });
    samples.push(at(1 / 3, 1 / 3, 1 / 3), at(0.7, 0.15, 0.15), at(0.15, 0.7, 0.15));
    samples.push(at(0.15, 0.15, 0.7));
    if (size > 60 || !edges)
      samples.push(at(0.5, 0.25, 0.25), at(0.25, 0.5, 0.25), at(0.25, 0.25, 0.5));
    if (!edges) {
      for (let u = 0; u < 5; u++)
        for (let v = 0; u + v < 5; v++)
          samples.push(at((u + 0.4) / 5.2, (v + 0.4) / 5.2, (4.4 - u - v) / 5.2));
      continue;
    }
    // The outline's sides of this triangle: every one but the diagonals of the fan.
    const last = i === triangles.length - 1;
    for (const [from, to, third, outline] of [
      [a, b, c, i === 0],
      [b, c, a, true],
      [c, a, b, last],
    ]) {
      if (!outline || size < 0.02) continue;
      const along = from.map((value, axis) => to[axis] - value);
      const length = Math.sqrt(along.reduce((sum, value) => sum + value * value, 0));
      const height = (2 * size) / length;
      const inside = Math.min(0.15, EDGE_STRIP / height);
      for (const share of length > 12 ? [0.1, 0.3, 0.5, 0.7, 0.9] : [0.15, 0.5, 0.85])
        samples.push({
          point: from.map((value, axis) => {
            const edge = value + along[axis] * share;
            return edge + (third[axis] - edge) * inside;
          }),
          normal,
        });
    }
  }
  return samples;
}

/** Points closer together than `samplesOf` takes them, for a face about to be turned or left out. */
function closelyOver(triangles) {
  const samples = samplesOf(triangles);
  const total = triangles.reduce((sum, { area: size }) => sum + size, 0);
  for (const { a, b, c, normal, area: size } of triangles) {
    const rows = Math.min(16, Math.ceil(Math.sqrt((size / total) * CLOSE_LOOK * 2)));
    for (let u = 0; u < rows; u++)
      for (let v = 0; u + v < rows; v++) {
        const [s, t] = [u, v].map((step) => (step + 1 / 3) / rows);
        samples.push({
          point: [0, 1, 2].map((axis) => a[axis] * (1 - s - t) + b[axis] * s + c[axis] * t),
          normal,
        });
      }
  }
  return samples;
}

/**
 * Which sides of each face the open air reaches. `faces` are convex polygons with a normal each;
 * returns, for each, `back` (0 to 1, how much of it is open behind), `front` (1 when it is open in
 * front at all; told apart for a closed back only with `unseen`). A back is not open where another
 * face on its plane already looks that way: the recipe drew the sheet from both sides. A base that
 * shingles or flags are laid on counts as open in front, as it shows between them. With `floors`, a
 * visitor may also stand on the model's own floors, under its ceilings; `overhead` says that a back
 * shows only from there. With `bowl`, a face that sees any of the sky is open in front. Faces in
 * `aside` hide nothing; with `only`, the others are not judged.
 */
export function openSides(
  faces,
  { grade = 0, unseen = false, floors = false, bowl = false, aside = new Set(), only } = {},
) {
  const drawn = faces.map(({ points, normal }) => drawnTriangles(points, normal));
  const triangles = [];
  const looks = [];
  const owners = [];
  faces.forEach((face, i) => {
    if (aside.has(face)) return;
    for (const { a, b, c, normal } of drawn[i]) {
      triangles.push(...a, ...b, ...c);
      looks.push(normal);
      owners.push(i);
    }
  });
  const occluders = new Occluders(Float64Array.from(triangles));
  const inTheOpen = (x, y, z) =>
    SKYWARD.some(([dx, dy, dz], i) => {
      return !occluders.hits(x, y, z, dx, dy, dz, Infinity, DIRECTIONS.length + i);
    });
  /** Whether what a ray comes down on is a floor of the model, with room under the face, in the open. */
  const onFloor = (from, way, { triangle, distance }) => {
    if (looks[triangle][1] < FLOOR) return false;
    if (distance * -way[1] < UNDERSIDE_CLEARANCE) return false;
    return inTheOpen(...from.map((value, axis) => value + way[axis] * (distance - OFFSET)));
  };
  let turn = 0;
  /**
   * The share of a side's samples that are open; with `any`, 1 as soon as one is; with `standing`,
   * also where someone on the model's own floors sees it.
   */
  const openShare = (samples, sign, { any = false, standing = false } = {}) => {
    let opened = 0;
    for (const { point, normal: n } of samples) {
      const normal = [n[0] * sign, n[1] * sign, n[2] * sign];
      const [x, y, z] = point.map((v, axis) => v + normal[axis] * OFFSET);
      let rays = 0;
      for (let step = 0; step < DIRECTIONS.length && rays < RAYS_PER_SAMPLE; step++) {
        // 29 and 72 have no common factor: every sample starts elsewhere and walks the whole sphere.
        const way = (turn + step * 29) % DIRECTIONS.length;
        const [dx, dy, dz] = DIRECTIONS[way];
        if (dx * normal[0] + dy * normal[1] + dz * normal[2] < 0.12) continue;
        if (dy < 0 && y - grade < UNDERSIDE_CLEARANCE) continue;
        rays++;
        const far = dy < 0 ? (y - grade - 0.02) / -dy : Infinity;
        const onGround = () => inTheOpen(x + dx * far, y + dy * far, z + dz * far);
        if (standing && dy < 0) {
          // Most are stopped close by: no room to stand under there, whatever it is.
          const low = Math.min(far, UNDERSIDE_CLEARANCE / -dy);
          if (occluders.hits(x, y, z, dx, dy, dz, low, way)) continue;
          const hit = firstHit(occluders, [x, y, z], DIRECTIONS[way], far);
          if (!(hit.triangle < 0 ? onGround() : onFloor([x, y, z], DIRECTIONS[way], hit))) continue;
        } else if (occluders.hits(x, y, z, dx, dy, dz, far, way) || (dy < 0 && !onGround()))
          continue;
        if (sign > 0 || !occluders.under(point).some((k) => dot(looks[k], normal) > 0.9)) opened++;
        break;
      }
      turn = (turn + 7) % DIRECTIONS.length;
      if (any && opened) return 1;
    }
    return opened / samples.length;
  };
  const seesSky = (samples) =>
    samples.some(({ point, normal }) => {
      const [x, y, z] = point.map((value, axis) => value + normal[axis] * OFFSET);
      return SKY.some(([dx, dy, dz], i) => {
        if (dx * normal[0] + dy * normal[1] + dz * normal[2] < 0.08) return false;
        const way = DIRECTIONS.length + SKYWARD.length + i;
        return !occluders.hits(x, y, z, dx, dy, dz, Infinity, way);
      });
    });
  const seen = new Map();
  const isSeen = (i) => {
    if (!seen.has(i)) seen.set(i, openShare(samplesOf(drawn[i]), 1, { any: true }) > 0);
    return seen.get(i);
  };
  /** Whether what shuts a face's front is laid on it: it looks the same way, and is itself seen. */
  const isUnderLayer = (samples) =>
    samples.some(({ point, normal }) => {
      const from = point.map((value, axis) => value + normal[axis] * OFFSET);
      const { triangle } = firstHit(occluders, from, normal, LAYER);
      return triangle >= 0 && dot(looks[triangle], normal) > 0.5 && isSeen(owners[triangle]);
    });
  return drawn.map((own, i) => {
    if (only && !only.has(faces[i])) return undefined;
    if (!own.length) return { front: 1, back: 0 };
    const samples = samplesOf(own);
    let back = openShare(samples, -1);
    let front = back || unseen ? openShare(samples, 1, { any: true }) : 1;
    const isRoof = own.some(({ normal }) => normal[1] > -CEILING);
    const overhead = floors && back === 0 && isRoof;
    const next = turn;
    if (overhead) back = openShare(samples, -1, { standing: true });
    // A closer look before a face is turned, or left out where one can stand close: a strip of it may
    // show past another roof.
    if (!front && (back || floors))
      front = openShare(closelyOver(own), 1, { any: true, standing: floors });
    // The faces after this one are judged as if it had not been looked at again.
    turn = next;
    if (!front && back && isUnderLayer(samples)) front = 1;
    if (bowl && !front && seesSky(samples)) front = 1;
    return { front, back, overhead };
  });
}

const RECORDING = Symbol('outward faces');
/**
 * A recipe's normal at unit length, as glTF asks; one that already is stays the very same. A face
 * without a normal or an area has none to give, and nothing to draw.
 */
function unitNormal(normal, points) {
  const size = dot(normal, normal);
  // What the glTF validator lets pass: normals typed with two decimals are fine as they are.
  if (Math.abs(size - 1) < 0.0134) return normal;
  if (size > 1e-12) return unit(...normal);
  return drawnTriangles(points, normal)[0]?.normal;
}
const triangleCount = (points) => points.length - 2;
/** A flat polygon's area. */
export const area = ([a, ...rest]) => {
  let twice = 0;
  for (let i = 0; i + 1 < rest.length; i++) {
    const [u, v] = [rest[i], rest[i + 1]].map((p) => p.map((value, axis) => value - a[axis]));
    twice += Math.sqrt(
      (u[1] * v[2] - u[2] * v[1]) ** 2 +
        (u[2] * v[0] - u[0] * v[2]) ** 2 +
        (u[0] * v[1] - u[1] * v[0]) ** 2,
    );
  }
  return twice / 2;
};

/**
 * A face's texture coordinates at any point on it, from those at its corners; null for a recipe that
 * leaves them to whoever it draws with.
 */
function textureOf({ points, normal, uv }) {
  const corners = typeof uv === 'function' ? points.map((p) => uv(p)) : uv;
  if (!points.every((_, i) => [0, 1].every((axis) => Number.isFinite(corners?.[i]?.[axis]))))
    return null;
  const at = new Map(points.map((p, i) => [p, corners[i]]));
  const triangles = drawnTriangles(points, normal);
  return (p) => {
    if (at.has(p)) return at.get(p);
    const shares = triangles.map(({ a, b, c }) => {
      const [e, f, q] = [b, c, p].map((corner) => minus(corner, a));
      const n = cross(e, f);
      const v = dot(cross(q, f), n) / dot(n, n);
      const w = dot(cross(e, q), n) / dot(n, n);
      return { a, b, c, v, w, inside: Math.min(v, w, 1 - v - w) };
    });
    const { a, b, c, v, w } = shares.reduce((best, next) =>
      next.inside > best.inside ? next : best,
    );
    const [ua, ub, uc] = [a, b, c].map((corner) => at.get(corner));
    return [0, 1].map((axis) => ua[axis] * (1 - v - w) + ub[axis] * v + uc[axis] * w);
  };
}

/**
 * Which recorded faces look the wrong way, and which need a back; what `outward` acts on. With
 * `unseen`, also the faces that nothing outside can see from either side.
 */
export function facesToMend(
  faces,
  { grade = 0, open = [], ground = [], unseen = false, floors = false, bowl = false } = {},
) {
  const solid = faces.filter((face) => face.points.length > 2 && !open.includes(face.slot));
  // A roof drawn upside down over its walls looks like a ceiling too, but no one can look up at it.
  const ceilings = ceilingsOverRoofs(solid);
  const ofCeilings = ceilings.size ? openSides(solid, { grade, floors, only: ceilings }) : [];
  const aside = new Set(solid.filter((_, i) => ofCeilings[i]?.back && ofCeilings[i].front));
  const sides = openSides(solid, { grade, unseen, floors, bowl, aside }).map((side, i) =>
    aside.has(solid[i]) ? ofCeilings[i] : side,
  );
  const turned = new Set();
  const backs = [];
  const hidden = [];
  solid.forEach((face, i) => {
    const { front, back, overhead } = sides[i];
    if (ground.includes(face.slot)) return;
    if (back === 0) {
      if (front === 0) hidden.push(face);
    } else if (front === 0) turned.add(face);
    else backs.push({ face, shows: back * area(face.points) * (overhead ? OVERHEAD : 1) });
  });
  const through = showsThrough(solid, turned, new Set(backs.map(({ face }) => face)));
  const { depths, covered, kept, normals } = through;
  const [low, high] = [Math.min, Math.max].map((pick) =>
    [0, 1, 2].map((axis) =>
      faces.reduce(
        (edge, { points }) => pick(edge, ...points.map((p) => p[axis])),
        faces[0].points[0][axis],
      ),
    ),
  );
  /** A mended face's new side, moved behind what showed through it, inside the model's own extent. */
  const behind = (face) => {
    const depth = depths.get(face);
    if (!depth || covered.has(face)) return face.points;
    const n = normals.get(face);
    return face.points.map((p) =>
      p.map((value, axis) => Math.min(high[axis], Math.max(low[axis], value + n[axis] * depth))),
    );
  };
  for (const face of kept) turned.delete(face);
  // A wall's back before those of the panels on it, which it then covers.
  const accepted = new Set();
  const parts = new Map();
  const wanting = backs.filter(({ face }) => !covered.has(face));
  for (const { face } of [...wanting].sort((a, b) => area(b.face.points) - area(a.face.points))) {
    const pieces = depths.has(face) ? null : bareParts(face, accepted, through);
    parts.set(face, pieces);
    if (pieces?.length !== 0) accepted.add(face);
  }
  return {
    turned,
    backs: wanting
      .map((back) => ({ ...back, pieces: parts.get(back.face) }))
      .filter(({ pieces }) => pieces?.length !== 0),
    hidden,
    behind,
  };
}

/** `build` with its faces looking out; see the file comment. */
export function outward(
  build,
  {
    grade = 0,
    open = [],
    ground = [],
    maxTriangles = Infinity,
    dropUnseen = false,
    bowl = false,
  } = {},
) {
  return (out, ...rest) => {
    if (out[RECORDING]) return build(out, ...rest);
    const faces = [];
    const record =
      (method) =>
      (slot, ref, points, normal, uv, color, ...more) => {
        faces.push({ method, slot, ref, points, normal, uv, color, more });
      };
    const recorder = {
      [RECORDING]: true,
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
    if (!faces.length) return result;
    const budget = Array.isArray(maxTriangles) ? maxTriangles[rest[0]] : maxTriangles;
    const afar = budget <= FAR_BUDGET;
    const options = { grade, open, ground, unseen: dropUnseen || afar, floors: !afar, bowl };
    const { turned, backs, hidden, behind } = facesToMend(faces, options);
    const trianglesIn = (list) => list.reduce((sum, { points }) => sum + triangleCount(points), 0);
    const needsOf = ({ face, pieces }) =>
      pieces
        ? pieces.reduce((sum, piece) => sum + triangleCount(piece), 0)
        : triangleCount(face.points);
    const wanted = backs.reduce((sum, back) => sum + needsOf(back), 0);
    let room = budget - trianglesIn(faces);
    const dropped = new Set();
    for (const face of hidden.sort((a, b) => area(a.points) - area(b.points))) {
      if (room >= wanted) break;
      room += triangleCount(face.points);
      dropped.add(face);
    }
    const draw = (face, points, normal) => {
      // A polygon's texture may be looked up by the very corner it was given.
      const given = new Map(points.map((p, i) => [p, face.points[i]]));
      const uv = typeof face.uv === 'function' ? (p) => face.uv(given.get(p) ?? p) : face.uv;
      const way = unitNormal(normal, points);
      if (!way) return;
      out[face.method](face.slot, face.ref, points, way, uv, face.color, ...face.more);
    };
    const drawOther = (face) =>
      draw(
        face,
        behind(face),
        face.normal.map((value) => -value),
      );
    const drawPieces = ({ face, pieces }) => {
      const normal = face.normal.map((value) => -value);
      const uvOf = textureOf(face);
      for (const piece of pieces)
        for (let i = 1; i + 1 < piece.length; i++) {
          const three = [piece[0], piece[i], piece[i + 1]];
          // Corners of a cut may fall in one line, or together.
          if (area(three) < SMALLEST_PIECE) continue;
          const uv = uvOf ? three.map(uvOf) : face.uv;
          out.addTriangle(face.slot, face.ref, three, unitNormal(normal, three), uv, face.color);
        }
    };
    for (const face of faces) {
      if (dropped.has(face)) continue;
      if (turned.has(face)) drawOther(face);
      else draw(face, face.points, face.normal);
    }
    if (wanted > room) backs.sort((a, b) => b.shows - a.shows);
    for (const back of backs) {
      const needs = needsOf(back);
      if (needs > room) continue;
      room -= needs;
      if (back.pieces) drawPieces(back);
      else drawOther(back.face);
    }
    return result;
  };
}

/** Each detail level's triangle budget (content/worldgen/source/AGENTS.md), by its builder's name. */
const LEVEL_BUDGETS = [
  [/skyline/i, 1000],
  [/district/i, 4000],
  [/street/i, 16000],
];

/** Every builder of a recipe that hands back its levels together, wrapped and kept in budget. */
export function outwardLevels(recipe, options = {}) {
  return Object.fromEntries(
    Object.entries(recipe).map(([name, value]) => [
      name,
      typeof value === 'function'
        ? outward(value, {
            maxTriangles: LEVEL_BUDGETS.find(([level]) => level.test(name))?.[1],
            ...options,
          })
        : value,
    ]),
  );
}
