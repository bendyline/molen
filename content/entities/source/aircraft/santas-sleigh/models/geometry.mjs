// Lofts, splines and panels, batched by finish and moving part. Metres, Y up, Z forward.
//
// Every primitive is shaded smoothly across its own surface and keeps its hard edges: a corner
// sharper than its crease angle stays a corner. Smooth normals let the importer weld the
// vertices, so a rounder model than the faceted one it replaces costs fewer of them.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const sides = [-1, 1];
export const gold = '#f5b94b',
  brass = '#b36c28',
  cream = '#fff1d4',
  ink = '#30212a';
export const scarlet = '#cf2737',
  wine = '#901d35',
  pine = '#156354',
  leather = '#522c27';
export const ruby = '#ff192c',
  glow = '#ffd58a';
const finish = (name, options) =>
  new T.MeshStandardMaterial({ name, vertexColors: true, ...options });
const matte = finish('wool-hide-and-leather', { roughness: 0.88 });
const gilt = finish('burnished-brass', { roughness: 0.3, metalness: 0.55 });
const enamel = finish('coach-lacquer', { roughness: 0.28, metalness: 0.08 });
const lantern = finish('ruby-lantern', {
  emissive: 0xff0911,
  emissiveIntensity: 1.6,
  roughness: 0.25,
});
const candle = finish('candle-light', {
  emissive: 0xffa638,
  emissiveIntensity: 1.25,
  roughness: 0.35,
});
const finishes = new Map([
  [ruby, lantern],
  [glow, candle],
  [gold, gilt],
  [brass, gilt],
  [scarlet, enamel],
  [wine, enamel],
]);

const batches = new Map();
export function group(parent, name, position = [0, 0, 0]) {
  const node = new T.Group();
  node.name = name;
  node.position.set(...position);
  parent?.add(node);
  return node;
}
function store(node, material) {
  if (!batches.has(node)) batches.set(node, new Map());
  const parts = batches.get(node);
  if (!parts.has(material)) parts.set(material, { positions: [], normals: [], colors: [] });
  return parts.get(material);
}

const key = (p) => p.map((v) => Math.round(v * 2e4)).join();
/**
 * Add triangles ([a, b, c] of [x, y, z]) to `node` in `color`'s finish, shaded smooth across edges
 * that turn less than `crease` degrees. A color is a hex string, or a function of the point that
 * returns one: a coat that pales toward the belly.
 */
function add(node, color, triangles, crease = 48) {
  const shade = typeof color === 'function';
  const data = store(node, (!shade && finishes.get(color)) || matte);
  const limit = Math.cos((crease * Math.PI) / 180);
  const faces = [],
    around = new Map();
  for (const t of triangles) {
    const [a, b, c] = t.map((p) => new T.Vector3(...p));
    const area = b.sub(a).cross(c.sub(a));
    if (area.lengthSq() < 1e-18) continue;
    const face = { t, area, unit: area.clone().normalize() };
    faces.push(face);
    for (const p of t) {
      const k = key(p);
      if (!around.has(k)) around.set(k, []);
      around.get(k).push(face);
    }
  }
  const rgb = new T.Color(),
    normal = new T.Vector3();
  if (!shade) rgb.set(color);
  for (const { t, unit } of faces) {
    for (const p of t) {
      normal.set(0, 0, 0);
      for (const other of around.get(key(p)))
        if (other.unit.dot(unit) >= limit) normal.add(other.area);
      normal.normalize();
      if (shade) rgb.set(color(...p));
      data.positions.push(...p);
      data.normals.push(normal.x, normal.y, normal.z);
      data.colors.push(rgb.r, rgb.g, rgb.b);
    }
  }
}

// Fold construction frames into their parent. Preserve actual pivots as GLB nodes.
export function bake(node) {
  node.updateMatrix();
  const parent = node.parent;
  const turn = new T.Matrix3().getNormalMatrix(node.matrix);
  const point = new T.Vector3();
  for (const [material, data] of batches.get(node)) {
    const target = store(parent, material);
    for (let i = 0; i < data.positions.length; i += 3) {
      point.fromArray(data.positions, i).applyMatrix4(node.matrix);
      target.positions.push(point.x, point.y, point.z);
      point.fromArray(data.normals, i).applyMatrix3(turn).normalize();
      target.normals.push(point.x, point.y, point.z);
    }
    for (const c of data.colors) target.colors.push(c);
  }
  batches.delete(node);
  node.removeFromParent();
}
export function assemble() {
  for (const [node, parts] of batches) {
    for (const [material, { positions, normals, colors }] of parts) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      const mesh = new T.Mesh(geo, material);
      mesh.name = `${node.name}-${material.name}`;
      node.add(mesh);
    }
  }
  batches.clear();
}
function solid(node, color, geo, position, angles, crease) {
  if (angles) geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...angles)));
  geo.translate(...position);
  const at = geo.attributes.position;
  const vertex = (i) => new T.Vector3().fromBufferAttribute(at, geo.index?.getX(i) ?? i).toArray();
  const count = geo.index?.count ?? at.count;
  const triangles = [];
  for (let i = 0; i < count; i += 3) triangles.push([vertex(i), vertex(i + 1), vertex(i + 2)]);
  geo.dispose();
  add(node, color, triangles, crease);
}
export function oval(node, color, pos, [x, y, z], around = 10, rings = 6, tilt) {
  solid(node, color, new T.SphereGeometry(1, around, rings).scale(x, y, z), pos, tilt, 80);
}
export function box(node, color, pos, size, tilt) {
  solid(node, color, new T.BoxGeometry(...size), pos, tilt, 30);
}
/** A box with its edges rolled over at `radius`: cushions, parcels and buttons. */
export function pad(node, color, pos, size, radius, tilt, segments = 1) {
  solid(node, color, new RoundedBoxGeometry(...size, segments, radius), pos, tilt, 62);
}
/** A ring in the XY plane: spectacle rims and hoops. */
export function ring(node, color, pos, radius, tube, tilt, around = 18, n = 6) {
  solid(node, color, new T.TorusGeometry(radius, tube, n, around), pos, tilt, 80);
}
/**
 * A smooth curve through `points` ([x, y, z, ...] with any trailing radii), `per` steps a span:
 * centripetal Catmull-Rom, which neither loops nor overshoots where the points bunch up.
 */
export function smooth(sections, per = 3) {
  // A round ring among oval ones: its one radius serves for both.
  const width = Math.max(...sections.map((p) => p.length));
  const points = sections.map((p) => (p.length < width ? [...p, p.at(-1)] : p));
  const last = points.length - 1;
  if (last < 2 || per < 2) return points;
  const out = [points[0]];
  const gap = (a, b) => Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])) || 1e-4;
  const mirror = (a, b) => a.map((v, i) => 2 * v - b[i]);
  for (let i = 0; i < last; i++) {
    const p1 = points[i],
      p2 = points[i + 1];
    const p0 = points[i - 1] ?? mirror(p1, p2),
      p3 = points[i + 2] ?? mirror(p2, p1);
    const t1 = gap(p0, p1),
      t2 = t1 + gap(p1, p2),
      t3 = t2 + gap(p2, p3);
    for (let j = 1; j <= per; j++) {
      const t = t1 + ((t2 - t1) * j) / per;
      out.push(
        p1.map((_, k) => {
          const mix = (a, b, from, to) => (a * (to - t) + b * (t - from)) / (to - from);
          const a1 = mix(p0[k], p1[k], 0, t1),
            a2 = mix(p1[k], p2[k], t1, t2),
            a3 = mix(p2[k], p3[k], t2, t3);
          return mix(mix(a1, a2, 0, t2), mix(a2, a3, t1, t3), t1, t2);
        }),
      );
    }
  }
  return out;
}
/**
 * A tube through cross-sections [x, y, z, width radius, depth radius]. An axis fixes all sections
 * for a hull, otherwise they follow the tangent, carrying the frame forward. `ripple(angle, i)`
 * scales each radius: fur, folds of cloth.
 */
export function loft(node, color, path, n = 8, axis, ripple) {
  const points = path.map(([x, y, z]) => new T.Vector3(x, y, z));
  let u = new T.Vector3(1, 0, 0);
  const rings = points.map((p, i) => {
    const t = axis
      ? new T.Vector3(...axis)
      : points[Math.min(i + 1, points.length - 1)]
          .clone()
          .sub(points[Math.max(0, i - 1)])
          .normalize();
    if (Math.abs(u.dot(t)) > 0.99) u.set(0, 0, 1);
    const v = t.clone().cross(u).normalize();
    u = v.clone().cross(t);
    const w = path[i][3],
      d = path[i][4] ?? w;
    return Array.from({ length: n }, (_, j) => {
      const a = (2 * Math.PI * j) / n;
      const r = ripple ? ripple(a, i) : 1;
      return p
        .clone()
        .addScaledVector(u, w * r * Math.cos(a))
        .addScaledVector(v, d * r * Math.sin(a))
        .toArray();
    });
  });
  const last = rings.length - 1,
    triangles = [];
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n;
    triangles.push([points[0].toArray(), rings[0][k], rings[0][j]]);
    triangles.push([points[last].toArray(), rings[last][j], rings[last][k]]);
    for (let i = 0; i < last; i++) {
      const a = rings[i],
        b = rings[i + 1];
      triangles.push([a[j], a[k], b[k]], [a[j], b[k], b[j]]);
    }
  }
  // A five-sided cord turns 72 degrees a face and still reads as round; its flat ends do not.
  add(node, color, triangles, ripple ? 100 : Math.min(84, Math.max(52, 360 / n + 14)));
}
export function cord(node, color, points, r, n = 6) {
  loft(
    node,
    color,
    points.map((p) => [...p, r]),
    n,
  );
}
/** Tufts of fur for `loft`: uneven lobes round the trim, turning a little from ring to ring. */
export const fur =
  (depth = 0.07, lobes = 7, seed = 0) =>
  (a, i) =>
    1 +
    depth *
      (0.6 * Math.sin(lobes * a + i * 1.3 + seed) +
        0.4 * Math.sin((lobes + 3) * a - i * 1.7 + seed));
/** A sheet of quads through a grid of points, `rows[i][j]`, facing the way its rows and columns turn. */
export function sheet(node, color, rows, flip = false, crease = 48) {
  const triangles = [];
  for (let i = 0; i + 1 < rows.length; i++)
    for (let j = 0; j + 1 < rows[i].length; j++) {
      const a = rows[i][j],
        b = rows[i][j + 1],
        c = rows[i + 1][j + 1],
        d = rows[i + 1][j];
      if (flip) triangles.push([a, c, b], [a, d, c]);
      else triangles.push([a, b, c], [a, c, d]);
    }
  add(node, color, triangles, crease);
}
// A thin inlaid polygon, ordered in the local Z,Y plane and extruded across X.
export function panel(node, color, x, width, zy) {
  const shape = new T.Shape(zy.map(([z, y]) => new T.Vector2(-z, y)));
  const geo = new T.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: false,
  });
  solid(node, color, geo, [x - width / 2, 0, 0], [0, Math.PI / 2, 0], 30);
}
/** Blend two colors by how far along (0 to 1) `amount(x, y, z)` puts a point. */
export function blend(from, to, amount) {
  const a = new T.Color(from),
    b = new T.Color(to),
    out = new T.Color();
  return (x, y, z) => out.lerpColors(a, b, Math.min(1, Math.max(0, amount(x, y, z))));
}
