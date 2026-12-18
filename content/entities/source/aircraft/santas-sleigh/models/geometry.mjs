// Small faceted lofts, batched by finish and moving part. Metres, Y up, Z forward.
import * as T from 'three';

export const sides = [-1, 1];
export const gold = '#f5b94b',
  brass = '#b36c28',
  cream = '#fff1d4',
  ink = '#30212a';
export const scarlet = '#cf2737',
  pine = '#156354',
  leather = '#522c27';
const finish = (name, options) =>
  new T.MeshStandardMaterial({ name, vertexColors: true, ...options });
const matte = finish('wool-hide-and-leather', { roughness: 0.88 });
const gilt = finish('burnished-brass', { roughness: 0.33, metalness: 0.48 });
const enamel = finish('coach-lacquer', { roughness: 0.36, metalness: 0.09 });
const lantern = finish('ruby-lantern', {
  emissive: 0xff0911,
  emissiveIntensity: 1.6,
  roughness: 0.25,
});
export const ruby = '#ff192c';
const batches = new Map();
export function group(parent, name, position = [0, 0, 0]) {
  const node = new T.Group();
  node.name = name;
  node.position.set(...position);
  parent?.add(node);
  return node;
}
function batch(node, color) {
  const finish =
    color === ruby
      ? lantern
      : color === gold || color === brass
        ? gilt
        : color === scarlet || color === '#901d35'
          ? enamel
          : matte;
  if (!batches.has(node)) batches.set(node, new Map());
  const parts = batches.get(node);
  if (!parts.has(finish)) parts.set(finish, { positions: [], colors: [] });
  const { positions, colors } = parts.get(finish);
  const rgb = new T.Color(color).toArray();
  return (a, b, c) => {
    positions.push(...a, ...b, ...c);
    colors.push(...rgb, ...rgb, ...rgb);
  };
}
// Fold construction frames into their parent. Preserve actual pivots as GLB nodes.
export function bake(node) {
  node.updateMatrix();
  const parent = node.parent;
  if (!batches.has(parent)) batches.set(parent, new Map());
  const parts = batches.get(parent);
  for (const [material, data] of batches.get(node)) {
    if (!parts.has(material)) parts.set(material, { positions: [], colors: [] });
    const target = parts.get(material);
    const point = new T.Vector3();
    for (let i = 0; i < data.positions.length; i += 3) {
      point.fromArray(data.positions, i).applyMatrix4(node.matrix);
      target.positions.push(point.x, point.y, point.z);
    }
    target.colors.push(...data.colors);
  }
  batches.delete(node);
  node.removeFromParent();
}
export function assemble() {
  for (const [node, parts] of batches) {
    for (const [material, { positions, colors }] of parts) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      const mesh = new T.Mesh(geo, material);
      mesh.name = `${node.name}-${material.name}`;
      node.add(mesh);
    }
  }
  batches.clear();
}
function solid(node, color, geo, position, angles) {
  const emit = batch(node, color);
  if (angles) geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...angles)));
  geo.translate(...position);
  const vertex = (i) =>
    new T.Vector3().fromBufferAttribute(geo.attributes.position, geo.index?.getX(i) ?? i).toArray();
  const count = geo.index?.count ?? geo.attributes.position.count;
  for (let i = 0; i < count; i += 3) emit(vertex(i), vertex(i + 1), vertex(i + 2));
  geo.dispose();
}
export function oval(node, color, pos, [x, y, z], sides = 10, rings = 6, tilt) {
  solid(node, color, new T.SphereGeometry(1, sides, rings).scale(x, y, z), pos, tilt);
}
export function box(node, color, pos, size, tilt) {
  solid(node, color, new T.BoxGeometry(...size), pos, tilt);
}
// Each cross-section is [x,y,z,width radius,depth radius]. An axis fixes all
// sections for a hull, otherwise follow the tangent, carrying the frame forward.
export function loft(node, color, path, n = 8, axis) {
  const emit = batch(node, color);
  const points = path.map((p) => new T.Vector3(...p));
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
      return p
        .clone()
        .addScaledVector(u, w * Math.cos(a))
        .addScaledVector(v, d * Math.sin(a))
        .toArray();
    });
  });
  const last = rings.length - 1;
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n;
    emit(points[0].toArray(), rings[0][k], rings[0][j]);
    emit(points[last].toArray(), rings[last][j], rings[last][k]);
    for (let i = 0; i < last; i++) {
      const a = rings[i],
        b = rings[i + 1];
      emit(a[j], a[k], b[k]);
      emit(a[j], b[k], b[j]);
    }
  }
}
export function cord(node, color, points, r, n = 6) {
  loft(
    node,
    color,
    points.map((p) => [...p, r]),
    n,
  );
}
// A thin inlaid polygon, ordered in the local Z,Y plane and extruded across X.
export function panel(node, color, x, width, zy) {
  const shape = new T.Shape(zy.map(([z, y]) => new T.Vector2(-z, y)));
  const geo = new T.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
  solid(node, color, geo, [x - width / 2, 0, 0], [0, Math.PI / 2, 0]);
}
