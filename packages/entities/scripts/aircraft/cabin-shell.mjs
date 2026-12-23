/** The inside of the airframe, wherever the crew can see it.
 *
 * A cockpit is modelled as furniture inside the exterior skin, and the skin is one-sided paint.
 * Looking round from the seat, gaps between the furniture showed the livery's paint on parts
 * facing in, and through parts facing out (culled from behind) the ground outside. `lineCabin`
 * looks from every crew eye, in every direction and from a leaning head, and lines each piece of
 * skin those views reach: ceiling, walls and floor in their own trim, a few millimetres inside
 * the skin, moving with the part they line. What stands beyond glass is outside and is left.
 *
 * It is a backstop, not a cabin: build the side walls, bulkheads, floor and headliner an
 * aircraft really has, and this closes what is left between them. `cabinCoverage` counts what a
 * seat still sees of paint and of open holes; the coverage test runs it over the fleet.
 *
 * Run it on the finished model, after everything that can hide the skin is in place.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import liveries from '../../../../content/entities/source/liveries.json' with { type: 'json' };
import { T } from './mesh-kit.mjs';

const glassy = (m) =>
  (m.transparent && m.opacity < 0.8) ||
  /glass|glaz|canopy-pane|windscreen|windshield/i.test(m.name ?? '');
// A lining, as built or as a glTF loader numbers a repeated name.
const LINED = /-lining(_\d+)?$/;
const matches = (list, name) =>
  list.some((e) => (typeof e === 'string' ? e === name : e.test(name)));

/** Every triangle within `reach` of an eye, in the root's frame, with a tree over them. */
function gather(root, eyes, reach, interior) {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert(),
    corners = [],
    kinds = [], // bit 1 glass, bit 2 interior, bit 4 drawn from both sides
    owners = [],
    meshes = [];
  const lo = new T.Vector3(Infinity, Infinity, Infinity),
    hi = new T.Vector3(-Infinity, -Infinity, -Infinity);
  for (const eye of eyes) {
    lo.min(eye.clone().subScalar(reach));
    hi.max(eye.clone().addScalar(reach));
  }
  const p = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  root.traverse((mesh) => {
    if (!mesh.isMesh || Array.isArray(mesh.material) || !mesh.visible) return;
    let within = false;
    for (let n = mesh; n && n !== root; n = n.parent) if (matches(interior, n.name)) within = true;
    const matrix = inverse.clone().multiply(mesh.matrixWorld),
      flips = matrix.determinant() < 0,
      position = mesh.geometry.getAttribute('position'),
      index = mesh.geometry.index,
      count = index ? index.count : position.count,
      kind =
        (glassy(mesh.material) ? 1 : 0) |
        (within ? 2 : 0) |
        (mesh.material.side === T.DoubleSide ? 4 : 0),
      owner = meshes.length;
    meshes.push(mesh);
    for (let i = 0; i < count; i += 3) {
      for (let k = 0; k < 3; k++)
        p[flips ? 2 - k : k]
          .fromBufferAttribute(position, index ? index.getX(i + k) : i + k)
          .applyMatrix4(matrix);
      const [a, b, c] = p;
      if (
        Math.max(a.x, b.x, c.x) < lo.x ||
        Math.min(a.x, b.x, c.x) > hi.x ||
        Math.max(a.y, b.y, c.y) < lo.y ||
        Math.min(a.y, b.y, c.y) > hi.y ||
        Math.max(a.z, b.z, c.z) < lo.z ||
        Math.min(a.z, b.z, c.z) > hi.z
      )
        continue;
      corners.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      kinds.push(kind);
      owners.push(owner);
    }
  });
  const tris = new Float64Array(corners),
    n = kinds.length,
    order = Uint32Array.from({ length: n }, (_, i) => i),
    centre = new Float64Array(n * 3);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++)
      centre[i * 3 + k] = (tris[i * 9 + k] + tris[i * 9 + 3 + k] + tris[i * 9 + 6 + k]) / 3;
  // Median-split boxes: [min xyz, max xyz] per node, children at `left` and `left + 1`.
  const boxes = [],
    left = [],
    from = [],
    size = [];
  const bound = (node, start, end) => {
    const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = start; i < end; i++) {
      const o = order[i] * 9;
      for (let j = 0; j < 9; j++) {
        const v = tris[o + j],
          k = j % 3;
        if (v < box[k]) box[k] = v;
        if (v > box[k + 3]) box[k + 3] = v;
      }
    }
    for (let k = 0; k < 6; k++) boxes[node * 6 + k] = box[k];
    from[node] = start;
    size[node] = end - start;
    left[node] = 0;
  };
  if (n) bound(0, 0, n);
  let nodes = n ? 1 : 0;
  const stack = n ? [0] : [];
  while (stack.length) {
    const node = stack.pop(),
      count = size[node];
    if (count <= 6) continue;
    const start = from[node],
      spans = [0, 1, 2].map((k) => boxes[node * 6 + 3 + k] - boxes[node * 6 + k]),
      axis = spans.indexOf(Math.max(...spans)),
      part = Array.from(order.subarray(start, start + count)).sort(
        (a, b) => centre[a * 3 + axis] - centre[b * 3 + axis] || a - b,
      );
    order.set(part, start);
    const half = count >> 1,
      child = nodes;
    nodes += 2;
    left[node] = child;
    bound(child, start, start + half);
    bound(child + 1, start + half, start + count);
    stack.push(child, child + 1);
  }
  return { tris, kinds, owners, meshes, order, boxes: Float64Array.from(boxes), left, from, size };
}

const stackOf = new Int32Array(128);
/** Hits of a ray in order of distance: ids into `ids`, distances into `ts`; the count returned. */
function cast(tree, o, d, limit, ids, ts, fronts) {
  const { tris, order, boxes, left, from, size } = tree;
  let found = 0,
    top = 0;
  if (!size.length) return 0;
  stackOf[top++] = 0;
  const ix = 1 / d[0],
    iy = 1 / d[1],
    iz = 1 / d[2];
  while (top) {
    const node = stackOf[--top],
      b = node * 6;
    const x0 = (boxes[b] - o[0]) * ix,
      x1 = (boxes[b + 3] - o[0]) * ix,
      y0 = (boxes[b + 1] - o[1]) * iy,
      y1 = (boxes[b + 4] - o[1]) * iy,
      z0 = (boxes[b + 2] - o[2]) * iz,
      z1 = (boxes[b + 5] - o[2]) * iz;
    const near = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), 0),
      far = Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), limit);
    if (near > far) continue;
    if (left[node]) {
      stackOf[top++] = left[node];
      stackOf[top++] = left[node] + 1;
      continue;
    }
    for (let i = from[node]; i < from[node] + size[node]; i++) {
      const id = order[i],
        q = id * 9;
      const e1x = tris[q + 3] - tris[q],
        e1y = tris[q + 4] - tris[q + 1],
        e1z = tris[q + 5] - tris[q + 2],
        e2x = tris[q + 6] - tris[q],
        e2y = tris[q + 7] - tris[q + 1],
        e2z = tris[q + 8] - tris[q + 2];
      const hx = d[1] * e2z - d[2] * e2y,
        hy = d[2] * e2x - d[0] * e2z,
        hz = d[0] * e2y - d[1] * e2x,
        det = e1x * hx + e1y * hy + e1z * hz;
      if (Math.abs(det) < 1e-13) continue;
      const inv = 1 / det,
        sx = o[0] - tris[q],
        sy = o[1] - tris[q + 1],
        sz = o[2] - tris[q + 2],
        u = inv * (sx * hx + sy * hy + sz * hz);
      if (u < 0 || u > 1) continue;
      const qx = sy * e1z - sz * e1y,
        qy = sz * e1x - sx * e1z,
        qz = sx * e1y - sy * e1x,
        v = inv * (d[0] * qx + d[1] * qy + d[2] * qz);
      if (v < 0 || u + v > 1) continue;
      const t = inv * (e2x * qx + e2y * qy + e2z * qz);
      if (t < 0.02 || t > limit) continue;
      let at = found++;
      while (at > 0 && ts[at - 1] > t) {
        ts[at] = ts[at - 1];
        ids[at] = ids[at - 1];
        fronts[at] = fronts[at - 1];
        at--;
      }
      ts[at] = t;
      ids[at] = id;
      fronts[at] = det > 0;
      if (found === ts.length) found--;
    }
  }
  return found;
}

/** Directions through the middles of `n` x `n` cells on each face of a cube, slightly turned so
 * that none runs along an axis (and so along a panel's edge). */
function* directions(n) {
  const turn = new T.Quaternion().setFromEuler(new T.Euler(0.013, 0.021, 0.008)),
    v = new T.Vector3();
  for (let face = 0; face < 6; face++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const a = ((i + 0.5) / n) * 2 - 1,
          b = ((j + 0.5) / n) * 2 - 1,
          s = face % 2 ? 1 : -1;
        v.set(...(face < 2 ? [s, a, b] : face < 4 ? [a, s, b] : [a, b, s]));
        // Cells near a cube's corner stand for less of the sphere.
        const weight = 1 / Math.pow(1 + a * a + b * b, 1.5);
        v.normalize().applyQuaternion(turn);
        yield [v.x, v.y, v.z, weight];
      }
}

/** What each view from a seat ends on: 'cabin', 'glass', 'paint' (skin facing in), 'hole' (seen
 * out through the back of the skin) or 'open' (nothing at all, an open cockpit or a real gap). */
function look(tree, eye, n, reach, visit) {
  const ids = new Int32Array(64),
    ts = new Float64Array(64),
    fronts = new Uint8Array(64),
    o = [eye.x, eye.y, eye.z];
  for (const d of directions(n)) {
    const count = cast(tree, o, d, reach, ids, ts, fronts);
    let culled = -1,
      ends = 'open',
      id = -1;
    for (let i = 0; i < count; i++) {
      const kind = tree.kinds[ids[i]];
      if (kind & 1) {
        ends = 'glass';
        // A pane set into the frame it is seen beside: the frame right behind it is the frame.
        const next = i + 1 < count && ts[i + 1] - ts[i] < 0.05 ? ids[i + 1] : -1;
        if (next >= 0 && !(tree.kinds[next] & 3) && (fronts[i + 1] || tree.kinds[next] & 4)) {
          ends = 'paint';
          id = next;
        }
        break;
      }
      if (fronts[i] || kind & 4) {
        ends = kind & 2 ? 'cabin' : 'paint';
        id = ids[i];
        break;
      }
      if (!(kind & 2) && culled < 0) culled = ids[i];
    }
    if (culled >= 0 && ends !== 'cabin') {
      ends = 'hole';
      id = culled;
    }
    visit(ends, id, d);
  }
}

let slots;
/** Whether a part is painted by a livery: its colour is then the livery's, whatever it is here. */
export function liveryPainted(mesh) {
  if (!slots) {
    slots = new Set();
    for (const model of Object.values(liveries.models))
      for (const slot of Object.values(model.slots ?? {}))
        for (const material of slot.materials ?? []) slots.add(`${slot.node}|${material}`);
  }
  return slots.has(`${mesh.name}|${mesh.material.name}`);
}
/** Whether a part of the airframe already reads as trim from inside: a dark seal or window frame
 * that no livery paints (or that its builder marks as paint with `userData.paint`). */
export function readsAsTrim(mesh) {
  const { color, userData } = mesh.material;
  if (userData?.paint || color === undefined || liveryPainted(mesh)) return false;
  return 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b < 0.08;
}

/** Shares of the whole sphere of view from `eye`, in percent. Linings and dark trim count as
 * cabin. */
export function cabinCoverage(root, eye, { interior, reach = 5, n = 64 }) {
  const eyes = [new T.Vector3(...eye)],
    tree = gather(root, eyes, reach, [...interior, LINED]),
    shares = { cabin: 0, glass: 0, paint: 0, hole: 0, open: 0 },
    by = {};
  let all = 0;
  const trim = tree.meshes.map(readsAsTrim);
  look(tree, eyes[0], n, reach, (seen, id, d) => {
    const ends = seen === 'paint' && trim[tree.owners[id]] ? 'cabin' : seen;
    all += d[3];
    shares[ends] += d[3];
    if (ends === 'paint' || ends === 'hole') {
      const mesh = tree.meshes[tree.owners[id]],
        key = `${ends} ${mesh.parent?.name || ''}/${mesh.name} (${mesh.material.name})`;
      by[key] = (by[key] ?? 0) + d[3];
    }
  });
  for (const k of Object.keys(shares)) shares[k] = (shares[k] / all) * 100;
  return {
    ...shares,
    by: Object.entries(by)
      .map(([key, w]) => [key, (w / all) * 100])
      .sort((a, b) => b[1] - a[1]),
  };
}

/** Where a crew member's head goes: upright, and leaning a little each way. */
const LEANS = [
  [0, 0, 0],
  [0.12, 0, 0.02],
  [-0.12, 0, 0.02],
  [0, 0.05, 0.1],
  [0, -0.08, 0.04],
];

/**
 * Line the skin seen from `eyes` (points in the model's frame). `materials` holds `ceiling`,
 * `wall` and `floor`; `interior` names the nodes that are cabin (or patterns), which are never
 * lined.
 */
export function lineCabin(
  root,
  eyes,
  materials,
  { interior = [], reach = 4, inset = 0.004, n = 72 } = {},
) {
  const points = eyes.map((eye) => new T.Vector3(...eye)),
    tree = gather(root, points, reach, [...interior, LINED]),
    trim = tree.meshes.map(readsAsTrim),
    { tris, meshes, owners } = tree,
    marked = new Map(); // triangle -> { eye, side }
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    normal = new T.Vector3(),
    middle = new T.Vector3(),
    toEye = new T.Vector3();
  const mark = (id, eye, front) => {
    if (!marked.has(id)) marked.set(id, { eye, side: front ? 1 : -1 });
  };
  for (const eye of points)
    for (const lean of LEANS)
      look(
        tree,
        lean.some(Boolean) ? eye.clone().add(new T.Vector3(...lean)) : eye,
        n,
        reach,
        (ends, id, d) => {
          if (ends !== 'paint' && ends !== 'hole') return;
          if (ends === 'paint' && trim[owners[id]]) return;
          a.fromArray(tris, id * 9);
          b.fromArray(tris, id * 9 + 3);
          c.fromArray(tris, id * 9 + 6);
          normal.subVectors(b, a).cross(c.sub(a));
          mark(id, eye, normal.x * d[0] + normal.y * d[1] + normal.z * d[2] < 0);
        },
      );
  if (!marked.size) return { triangles: 0 };
  // The other half of a quad, or a sliver between samples: a neighbour of a lined triangle, on
  // the same part, that faces the same way.
  const key = (o) => `${tris[o].toFixed(4)},${tris[o + 1].toFixed(4)},${tris[o + 2].toFixed(4)}`,
    edges = new Map(),
    normalOf = (id, out) => {
      a.fromArray(tris, id * 9);
      b.fromArray(tris, id * 9 + 3);
      c.fromArray(tris, id * 9 + 6);
      return out.subVectors(b, a).cross(c.sub(a)).normalize();
    };
  for (let id = 0; id < owners.length; id++) {
    if (tree.kinds[id] & 3) continue;
    for (let k = 0; k < 3; k++) {
      const p = key(id * 9 + k * 3),
        q = key(id * 9 + ((k + 1) % 3) * 3),
        edge = `${owners[id]}|${p < q ? `${p}|${q}` : `${q}|${p}`}`;
      const list = edges.get(edge);
      if (list) list.push(id);
      else edges.set(edge, [id]);
    }
  }
  const other = new T.Vector3();
  for (const [id, view] of [...marked]) {
    normalOf(id, normal);
    for (let k = 0; k < 3; k++) {
      const p = key(id * 9 + k * 3),
        q = key(id * 9 + ((k + 1) % 3) * 3);
      for (const near of edges.get(`${owners[id]}|${p < q ? `${p}|${q}` : `${q}|${p}`}`) ?? [])
        if (!marked.has(near) && normalOf(near, other).dot(normal) > 0.75) marked.set(near, view);
    }
  }
  // Copies set in toward the eye that sees them, by source part and by surface.
  const parts = new Map();
  for (const [id, { eye, side }] of marked) {
    normalOf(id, normal).multiplyScalar(side);
    middle.set(0, 0, 0);
    for (let k = 0; k < 3; k++) middle.add(a.fromArray(tris, id * 9 + k * 3));
    middle.divideScalar(3);
    const surface =
        normal.y < -0.55 && middle.y > eye.y - 0.1
          ? 'ceiling'
          : middle.y < eye.y - 0.85 || (normal.y > 0.6 && middle.y < eye.y - 0.6)
            ? 'floor'
            : 'wall',
      name = `${owners[id]}|${surface}`;
    if (!parts.has(name)) parts.set(name, []);
    const positions = parts.get(name);
    for (const k of side > 0 ? [0, 1, 2] : [0, 2, 1]) {
      a.fromArray(tris, id * 9 + k * 3);
      toEye.subVectors(eye, a).setLength(inset);
      positions.push(a.x + toEye.x, a.y + toEye.y, a.z + toEye.z);
    }
  }
  let triangles = 0;
  for (const [name, positions] of parts) {
    const [owner, surface] = name.split('|'),
      source = meshes[Number(owner)],
      parent = source.parent ?? root,
      geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.applyMatrix4(parent.matrixWorld.clone().invert().multiply(root.matrixWorld));
    const lining = new T.Mesh(toCreasedNormals(geometry, Math.PI / 4), materials[surface]);
    lining.name = `${source.name || parent.name || 'skin'}-${surface}-lining`;
    parent.add(lining);
    triangles += positions.length / 9;
  }
  return { triangles };
}
