/**
 * GLB in and out. Every authoring format ends as a GLB with one node per part; everything after
 * that (rendering, lint, planted defects, the usable gate) reads the GLB back as world-space parts,
 * so no check can favor the format that produced it.
 */
import { gltf, THREE } from './deps.mjs';

export const USABLE_LIMITS = {
  triangles: 100_000,
  bytes: 20 * 1024 * 1024,
  extent: 2000,
  minExtent: 0.001,
};

function linearToHex(factor) {
  const color = new THREE.Color().setRGB(
    factor[0],
    factor[1],
    factor[2],
    THREE.LinearSRGBColorSpace,
  );
  return `#${color.getHexString(THREE.SRGBColorSpace)}`;
}

/**
 * Parts → GLB bytes. Colors are sRGB hex; glTF stores linear factors.
 * @param {{name: string, color: string, geometry: any}[]} parts
 */
export async function encodeGlb(parts, { name = 'model' } = {}) {
  const doc = new gltf.Document();
  doc.getRoot().getAsset().generator = 'molen meshbench';
  const buffer = doc.createBuffer();
  const scene = doc.createScene(name);
  const materials = new Map();
  for (const part of parts) {
    let material = materials.get(part.color);
    if (!material) {
      const color = new THREE.Color().setStyle(part.color, THREE.SRGBColorSpace);
      material = doc
        .createMaterial(part.colorName ?? part.color)
        .setBaseColorFactor([color.r, color.g, color.b, 1])
        .setRoughnessFactor(0.8)
        .setMetallicFactor(0);
      materials.set(part.color, material);
    }
    const g = part.geometry;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const primitive = doc
      .createPrimitive()
      .setMaterial(material)
      .setAttribute(
        'POSITION',
        doc
          .createAccessor()
          .setType('VEC3')
          .setArray(new Float32Array(g.getAttribute('position').array))
          .setBuffer(buffer),
      )
      .setAttribute(
        'NORMAL',
        doc
          .createAccessor()
          .setType('VEC3')
          .setArray(new Float32Array(g.getAttribute('normal').array))
          .setBuffer(buffer),
      )
      .setIndices(
        doc
          .createAccessor()
          .setType('SCALAR')
          .setArray(new Uint32Array(g.index.array))
          .setBuffer(buffer),
      );
    scene.addChild(
      doc.createNode(part.name).setMesh(doc.createMesh(part.name).addPrimitive(primitive)),
    );
  }
  return new gltf.NodeIO().writeBinary(doc);
}

export class GlbError extends Error {}

/**
 * GLB bytes → world-space parts, one per triangle primitive. Throws {@link GlbError} when the file
 * is not a readable, drawable model; that is the usable gate's structural half.
 *
 * @returns {Promise<{ parts: {name: string, color: string, geometry: any}[], triangles: number,
 *   bounds: {min: number[], max: number[]}, notes: string[] }>}
 */
export async function decodeGlb(bytes) {
  if (bytes.byteLength > USABLE_LIMITS.bytes)
    throw new GlbError(`The GLB is ${bytes.byteLength} bytes; at most ${USABLE_LIMITS.bytes}.`);
  let doc;
  try {
    doc = await new gltf.NodeIO().readBinary(new Uint8Array(bytes));
  } catch (error) {
    throw new GlbError(
      `Not a readable GLB: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const notes = [];
  const parts = [];
  const names = new Map();
  const unique = (base) => {
    const clean =
      (base || 'part')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'part';
    const n = (names.get(clean) ?? 0) + 1;
    names.set(clean, n);
    return n === 1 ? clean : `${clean}-${n}`;
  };
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  if (!scene) throw new GlbError('The GLB has no scene.');
  let skipped = 0;
  const visit = (node) => {
    const mesh = node.getMesh();
    if (mesh) {
      const matrix = new THREE.Matrix4().fromArray(node.getWorldMatrix());
      const normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix);
      mesh.listPrimitives().forEach((primitive, k) => {
        if (primitive.getMode() !== 4) {
          skipped += 1;
          return;
        }
        const position = primitive.getAttribute('POSITION');
        if (!position) return;
        const array = position.getArray();
        const count = position.getCount();
        const positions = new Float32Array(count * 3);
        const v = new THREE.Vector3();
        for (let i = 0; i < count; i++) {
          v.set(array[i * 3], array[i * 3 + 1], array[i * 3 + 2]).applyMatrix4(matrix);
          if (!Number.isFinite(v.x) || !Number.isFinite(v.y) || !Number.isFinite(v.z)) {
            throw new GlbError(
              `Part "${node.getName()}" has a position that is not a finite number.`,
            );
          }
          positions[i * 3] = v.x;
          positions[i * 3 + 1] = v.y;
          positions[i * 3 + 2] = v.z;
        }
        const indexAccessor = primitive.getIndices();
        const indices = indexAccessor
          ? Uint32Array.from(indexAccessor.getArray())
          : Uint32Array.from({ length: count }, (_, i) => i);
        if (indices.length % 3 !== 0 || indices.some((i) => i >= count)) {
          throw new GlbError(`Part "${node.getName()}" has an index outside its vertices.`);
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const normal = primitive.getAttribute('NORMAL');
        if (normal && normal.getCount() === count) {
          const source = normal.getArray();
          const normals = new Float32Array(count * 3);
          for (let i = 0; i < count; i++) {
            v.set(source[i * 3], source[i * 3 + 1], source[i * 3 + 2])
              .applyMatrix3(normalMatrix)
              .normalize();
            normals[i * 3] = v.x;
            normals[i * 3 + 1] = v.y;
            normals[i * 3 + 2] = v.z;
          }
          geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
        } else {
          geometry.setIndex(new THREE.BufferAttribute(indices, 1));
          geometry.computeVertexNormals();
        }
        geometry.setIndex(new THREE.BufferAttribute(indices, 1));
        const material = primitive.getMaterial();
        const color = material ? linearToHex(material.getBaseColorFactor()) : '#cccccc';
        const base =
          mesh.listPrimitives().length > 1
            ? `${node.getName() || mesh.getName()}-${k + 1}`
            : node.getName() || mesh.getName();
        parts.push({
          name: unique(base),
          color,
          colorName: material?.getName() || color,
          geometry,
        });
      });
    }
    for (const child of node.listChildren()) visit(child);
  };
  for (const node of scene.listChildren()) visit(node);
  if (skipped > 0) notes.push(`${skipped} line or point primitives were ignored.`);
  let triangles = 0;
  const bounds = new THREE.Box3();
  for (const part of parts) {
    triangles += part.geometry.index.count / 3;
    part.geometry.computeBoundingBox();
    bounds.union(part.geometry.boundingBox);
  }
  if (triangles === 0) throw new GlbError('The model has no triangles.');
  if (triangles > USABLE_LIMITS.triangles)
    throw new GlbError(`The model has ${triangles} triangles; at most ${USABLE_LIMITS.triangles}.`);
  const extent = Math.max(...bounds.getSize(new THREE.Vector3()).toArray());
  if (extent > USABLE_LIMITS.extent)
    throw new GlbError(
      `The model is ${extent.toFixed(0)} m across; at most ${USABLE_LIMITS.extent} m.`,
    );
  if (extent < USABLE_LIMITS.minExtent)
    throw new GlbError('The model is smaller than a millimeter.');
  return {
    parts,
    triangles,
    bounds: { min: bounds.min.toArray(), max: bounds.max.toArray() },
    notes,
  };
}
