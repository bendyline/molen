/**
 * Number plate holders: where a vehicle carries a blank dark mount for a host to draw its own
 * plate on (`vehicle.visual.plates`; the Earth view draws regional plates). The geometry carries
 * no plate face or lettering.
 *
 * Builders record each holder in the model root's `userData.molenPlates` as
 * `{ end: 'front' | 'rear', at, pitch, size, material }`: the centre of the holder's outer face in
 * model meters, its normal's angle up from level (radians), its face's [width, height] and the
 * holder's material. generate-fleet.mjs then locates every mount in the finished model with
 * `locatePlateMounts` (which node it moves with, a tailgate), writes the result to the entity's
 * visual, and removes the record before export.
 *
 * Related: road-vehicle-geometry.mjs (holders on the fascia, leaned by leanEnds), fleet-geometry.mjs
 * (boxes named `plate`, `plate-front`, `plate-rear`), rv-geometry.mjs, box-truck-geometry.mjs.
 */
import '../../worldgen/scripts/install-deterministic-math.mjs';
import * as T from 'three';

/** Box mesh names a builder gives a plate holder (see `plateMountFromBox`). */
export const PLATE_BOX_NAMES = /^plate(?:-front|-rear)?$/;

const fixed = (value) => Number(value.toFixed(4));

/**
 * The mount of a holder drawn as a box (`size` its [width, height, depth]): its outer face, the
 * one facing out of `plate-front`'s end, `plate-rear`'s, or for `plate` the end it is nearer.
 */
export function plateMountFromBox(root, mesh, size) {
  root.updateMatrixWorld(true);
  const matrix = root.matrixWorld.clone().invert().multiply(mesh.matrixWorld),
    centre = new T.Vector3().applyMatrix4(matrix);
  const sign =
    mesh.name === 'plate-front' ? 1 : mesh.name === 'plate-rear' ? -1 : centre.z >= 0 ? 1 : -1;
  const rotation = new T.Matrix3().setFromMatrix4(matrix),
    local = new T.Vector3(0, 0, 1);
  if (new T.Vector3(0, 0, 1).applyMatrix3(rotation).z * sign < 0) local.z = -1;
  const normal = local.clone().applyMatrix3(rotation).normalize(),
    face = new T.Vector3(0, 0, (local.z * size[2]) / 2).applyMatrix4(matrix);
  return {
    end: sign > 0 ? 'front' : 'rear',
    at: face.toArray(),
    pitch: Math.atan2(normal.y, sign * normal.z),
    size: [size[0], size[1]],
    material: mesh.material.name,
  };
}

/**
 * The model's mounts (`model.userData.molenPlates`) as `vehicle.visual.plates` entries. A mount
 * whose holder triangles mostly belong under one of the `movable` nodes (an animated tailgate)
 * names that node and is given in its frame at rest. Throws when no holder geometry is found at
 * a mount, which means the record and the geometry disagree.
 */
export function locatePlateMounts(model, mounts, movable = new Set()) {
  model.updateMatrixWorld(true);
  const inverse = model.matrixWorld.clone().invert(),
    point = new T.Vector3();
  return mounts.map((mount) => {
    const sign = mount.end === 'front' ? 1 : -1,
      normal = new T.Vector3(0, Math.sin(mount.pitch), sign * Math.cos(mount.pitch)),
      up = new T.Vector3(0, Math.cos(mount.pitch), -sign * Math.sin(mount.pitch)),
      at = new T.Vector3(...mount.at),
      counts = new Map();
    model.traverse((mesh) => {
      if (!mesh.isMesh || mesh.material?.name !== mount.material) return;
      let owner = '';
      for (let node = mesh.parent; node && node !== model; node = node.parent)
        if (movable.has(node.name)) {
          owner = node.name;
          break;
        }
      const matrix = inverse.clone().multiply(mesh.matrixWorld),
        position = mesh.geometry.getAttribute('position');
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i).applyMatrix4(matrix).sub(at);
        // On the holder: within its face, and on or up to 3 cm behind it (a curved or boxed
        // holder's edges stand back from its centre).
        const depth = point.dot(normal);
        if (
          Math.abs(point.x) <= mount.size[0] / 2 + 0.005 &&
          Math.abs(point.dot(up)) <= mount.size[1] / 2 + 0.005 &&
          depth <= 0.003 &&
          depth >= -0.03
        )
          counts.set(owner, (counts.get(owner) ?? 0) + 1);
      }
    });
    if (counts.size === 0)
      throw new Error(`No ${mount.material} holder at the ${mount.end} plate mount`);
    const node = [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
    let frame = { at, normal };
    if (node) {
      const pivot = model.getObjectByName(node),
        toNode = inverse.clone().multiply(pivot.matrixWorld).invert();
      frame = {
        at: at.clone().applyMatrix4(toNode),
        normal: normal.clone().applyMatrix3(new T.Matrix3().setFromMatrix4(toNode)).normalize(),
      };
    }
    return {
      end: mount.end,
      ...(node ? { node } : {}),
      at: frame.at.toArray().map(fixed),
      pitch: fixed(Math.atan2(frame.normal.y, sign * frame.normal.z)),
      size: mount.size.map(fixed),
    };
  });
}
