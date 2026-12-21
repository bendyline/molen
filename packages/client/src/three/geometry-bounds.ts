import * as THREE from 'three';

/**
 * The geometry's bounding box, computed once straight from a plain float position array: three's
 * per-vertex accessors made a freshly streamed building cell's box most of an aircraft's scan.
 */
export function geometryBounds(geometry: THREE.BufferGeometry): THREE.Box3 {
  const known = geometry.boundingBox;
  if (known !== null) return known;
  const position = geometry.getAttribute('position');
  if (
    !(position instanceof THREE.BufferAttribute) ||
    !(position.array instanceof Float32Array) ||
    position.normalized ||
    position.itemSize !== 3 ||
    geometry.morphAttributes.position !== undefined
  ) {
    geometry.computeBoundingBox();
    return geometry.boundingBox as THREE.Box3;
  }
  const array = position.array;
  let minX = Number.POSITIVE_INFINITY,
    minY = Number.POSITIVE_INFINITY,
    minZ = Number.POSITIVE_INFINITY,
    maxX = Number.NEGATIVE_INFINITY,
    maxY = Number.NEGATIVE_INFINITY,
    maxZ = Number.NEGATIVE_INFINITY;
  for (let i = 0, end = position.count * 3; i < end; i += 3) {
    const x = array[i] as number,
      y = array[i + 1] as number,
      z = array[i + 2] as number;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  geometry.boundingBox = new THREE.Box3(
    new THREE.Vector3(minX, minY, minZ),
    new THREE.Vector3(maxX, maxY, maxZ),
  );
  return geometry.boundingBox;
}
