// Sheets, tubes and blocks for the glider, batched by finish. Meters, Y up, Z forward, +X left.
//
// A sheet takes a color for each of its panels, so the sail's seams stay crisp, and is shaded
// smoothly across them.
import * as T from 'three';

const finish = (name, options) =>
  new T.MeshStandardMaterial({ name, vertexColors: true, ...options });
export const cloth = finish('sailcloth', { roughness: 0.62 });
export const alloy = finish('anodized-tube', { roughness: 0.34, metalness: 0.55 });
export const rubber = finish('webbing-and-rubber', { roughness: 0.9 });

const batches = new Map();
function store(material) {
  if (!batches.has(material)) batches.set(material, { positions: [], normals: [], colors: [] });
  return batches.get(material);
}
const rgb = new T.Color();
function vertex(data, p, n) {
  data.positions.push(...p);
  data.normals.push(...n);
  data.colors.push(rgb.r, rgb.g, rgb.b);
}

/** Quads through `rows[i][j]`, facing (row step) x (column step), or the other way with `flip`. */
export function sheet(material, rows, color, flip = false) {
  const at = (i, j) =>
    new T.Vector3(
      ...rows[Math.max(0, Math.min(rows.length - 1, i))][
        Math.max(0, Math.min(rows[0].length - 1, j))
      ],
    );
  const normals = rows.map((row, i) =>
    row.map((_, j) => {
      const along = at(i + 1, j).sub(at(i - 1, j));
      const across = at(i, j + 1).sub(at(i, j - 1));
      const n = along.cross(across);
      if (n.lengthSq() < 1e-16) n.set(0, 1, 0);
      return n
        .normalize()
        .multiplyScalar(flip ? -1 : 1)
        .toArray();
    }),
  );
  const data = store(material);
  for (let i = 0; i + 1 < rows.length; i++)
    for (let j = 0; j + 1 < rows[i].length; j++) {
      rgb.set(color(i, j));
      const corners = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ];
      const order = flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
      for (const k of order) {
        const [a, b] = corners[k];
        vertex(data, rows[a][b], normals[a][b]);
      }
    }
}

function solid(material, color, geometry, matrix) {
  const geo = geometry.applyMatrix4(matrix);
  const { position, normal } = geo.attributes;
  const data = store(material);
  rgb.set(color);
  const count = geo.index?.count ?? position.count;
  for (let i = 0; i < count; i++) {
    const k = geo.index?.getX(i) ?? i;
    vertex(
      data,
      [position.getX(k), position.getY(k), position.getZ(k)],
      [normal.getX(k), normal.getY(k), normal.getZ(k)],
    );
  }
  geo.dispose();
}

/** A straight tube from `a` to `b`; a wire is a thin one with three sides and no ends. */
export function tube(material, color, a, b, radius, sides = 10, open = false) {
  const from = new T.Vector3(...a),
    to = new T.Vector3(...b);
  const span = to.clone().sub(from);
  const turn = new T.Quaternion().setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    span.clone().normalize(),
  );
  solid(
    material,
    color,
    new T.CylinderGeometry(radius, radius, span.length(), sides, 1, open),
    new T.Matrix4().compose(from.add(to).multiplyScalar(0.5), turn, new T.Vector3(1, 1, 1)),
  );
}
export function box(material, color, at, size, tilt = [0, 0, 0]) {
  solid(
    material,
    color,
    new T.BoxGeometry(...size),
    new T.Matrix4().compose(
      new T.Vector3(...at),
      new T.Quaternion().setFromEuler(new T.Euler(...tilt)),
      new T.Vector3(1, 1, 1),
    ),
  );
}
/** A wheel turning about X. */
export function wheel(material, color, at, radius, tread) {
  solid(
    material,
    color,
    new T.TorusGeometry(radius - tread / 2, tread / 2, 8, 20),
    new T.Matrix4().makeRotationY(Math.PI / 2).setPosition(...at),
  );
}

/** One mesh for each finish, under a node of the given name. */
export function assemble(name) {
  const root = new T.Group();
  root.name = name;
  for (const [material, { positions, normals, colors }] of batches) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    const mesh = new T.Mesh(geo, material);
    mesh.name = material.name;
    root.add(mesh);
  }
  batches.clear();
  return root;
}
