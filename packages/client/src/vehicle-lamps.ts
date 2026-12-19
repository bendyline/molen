/**
 * A road vehicle's own lamps, found on its model: the headlamp lenses its `headlights-lit` node
 * lights, the red rear lenses (`rear-optics`), over which a red glow is laid for the tail and
 * brake lamps, and the reversing lenses (`reverse-optics`), over which a white glow is laid in
 * reverse. Nothing here is a three light; the lamp field (night-lighting) throws the beams.
 *
 * The generated road vehicles all draw their lenses with these materials, so every type lights
 * where its lamps are drawn, without a position authored per vehicle.
 */
import * as THREE from 'three';

/** Lens centres in the model's frame (+X left, +Z forward), at most one a side, left first. */
export interface VehicleLamps {
  /** The headlamps: where beams start and a far car's lens is drawn. */
  head: [number, number, number][];
  /** The tail and brake lamps. */
  tail: [number, number, number][];
}

/** The node a model's lit headlamp lenses stand under (packages/entities road-articulation). */
export const HEADLIGHTS_LIT = 'headlights-lit';
/**
 * The materials of a model's red lenses, by family: road vehicles' `rear-optics`, coaches'
 * `coach-lens-red`, box bodies' `box-lens-red`, small vehicles' `tail-lamps`.
 */
export const REAR_OPTICS: RegExp = /^(rear-optics|tail-lamps|[a-z]+-lens-red)$/;
/**
 * The materials of a model's reversing lenses: road and small vehicles' `reverse-optics`, box
 * bodies' `box-lens-reverse` (packages/entities). Models made before they had their own
 * material draw them as white optics and show no reversing lamps.
 */
export const REVERSE_OPTICS: RegExp = /^(reverse-optics|[a-z]+-lens-reverse)$/;
/** Red lenses this far into the body from its rear (a share of its length) are tail lamps. */
const TAIL_ZONE = 0.25;
/**
 * A red lens near the centreline (within STOP_HALF_WIDTH m) and high on the body (above
 * STOP_HEIGHT of its height) is the centre high-mounted stop lamp: lit only on the brake, never as
 * a tail lamp. Lenses are merged by kit, so this is decided triangle by triangle.
 */
const STOP_HALF_WIDTH = 0.35;
const STOP_HEIGHT = 0.75;

/** How bright the red glow is: tail lamps with the headlights, brake lamps over them. */
export const TAIL_LAMP_GLOW = 0.15;
export const BRAKE_LAMP_GLOW = 2.2;
/**
 * The tail glow is a deep red; the brake glow carries a little green and blue, so where it
 * passes the red lens's full red it brightens toward the near-white core a lit brake lamp shows
 * (a deep red alone clipped at the tail lamps' brightness, and braking looked no brighter).
 */
const TAIL_COLOR = new THREE.Color('#ff0800');
const BRAKE_COLOR = new THREE.Color('#ff4028');
/**
 * The reversing glow: a warm white laid over the white lens, past its full white so the lit lamp
 * reads flat and bright against the unlit lens's reflections, by day as well as at night.
 */
export const REVERSE_LAMP_GLOW = 1.6;
const REVERSE_COLOR = new THREE.Color('#fff4e2');

/** A model's lamps, and how to light its tail, brake and reversing lamps. */
export interface VehicleLampVisual {
  lamps: VehicleLamps;
  /**
   * Light the tail lamps (with the headlights), the brake lamps (`brake` 0-1) and the reversing
   * lamps (`reverse`, in reverse gear).
   */
  set(tail: boolean, brake: number, reverse?: boolean): void;
  dispose(): void;
}

const point = new THREE.Vector3();
const scratch = new THREE.Color();

/** Centres of `meshes`' vertices on each side (x ≥ 0 left, x < 0 right), in `toModel`'s frame. */
function sideCentres(
  meshes: readonly THREE.Mesh[],
  toModel: THREE.Matrix4,
): [number, number, number][] {
  const sums = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ] as [number, number, number, number][];
  const matrix = new THREE.Matrix4();
  for (const mesh of meshes) {
    matrix.multiplyMatrices(toModel, mesh.matrixWorld);
    const position = mesh.geometry.getAttribute('position');
    if (position === undefined) continue;
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(matrix);
      const sum = sums[point.x >= 0 ? 0 : 1] as [number, number, number, number];
      sum[0] += point.x;
      sum[1] += point.y;
      sum[2] += point.z;
      sum[3]++;
    }
  }
  return sums
    .filter((sum) => sum[3] > 0)
    .map((sum) => [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]] as [number, number, number]);
}

/**
 * Whether `createVehicleLampVisual` lights this mesh of a model, or reads where it stands: a lens
 * that has to keep its own mesh when a host merges a model's still parts.
 */
export function isVehicleLampMesh(mesh: THREE.Mesh): boolean {
  for (let parent = mesh.parent; parent !== null; parent = parent.parent)
    if (parent.name === HEADLIGHTS_LIT) return true;
  return drawnWith(mesh, REAR_OPTICS) || drawnWith(mesh, REVERSE_OPTICS);
}

/** Whether a mesh draws only with materials `names` matches. */
function drawnWith(mesh: THREE.Mesh, names: RegExp): boolean {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  return materials.length > 0 && materials.every((material) => names.test(material.name));
}

/**
 * Find `model`'s lamps (call once its world matrices are current, with `toModel` taking world
 * space into the model's frame) and lay the tail glow over its rear lenses and the reversing glow
 * over its reversing lenses. Undefined for a model with no headlamp, tail or reversing lenses (a
 * bicycle, a cart).
 */
export function createVehicleLampVisual(
  model: THREE.Object3D,
  toModel: THREE.Matrix4,
): VehicleLampVisual | undefined {
  const head: THREE.Mesh[] = [];
  const rear: THREE.Mesh[] = [];
  const reversing: THREE.Mesh[] = [];
  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    let lit = false;
    for (let parent = mesh.parent; parent !== null && !lit; parent = parent.parent)
      lit = parent.name === HEADLIGHTS_LIT;
    if (lit) head.push(mesh);
    else if (drawnWith(mesh, REAR_OPTICS)) rear.push(mesh);
    else if (drawnWith(mesh, REVERSE_OPTICS)) reversing.push(mesh);
  });
  // Red lenses at the rear end are the tail lamps; a red trim, reflector or marker farther
  // forward is not.
  const body = new THREE.Box3().setFromObject(model).applyMatrix4(toModel);
  const behind = body.min.z + TAIL_ZONE * (body.max.z - body.min.z);
  const stopAbove = body.min.y + STOP_HEIGHT * (body.max.y - body.min.y);
  const lenses = rear.filter((mesh) => {
    mesh.geometry.computeBoundingBox();
    const box = (mesh.geometry.boundingBox as THREE.Box3)
      .clone()
      .applyMatrix4(new THREE.Matrix4().multiplyMatrices(toModel, mesh.matrixWorld));
    return box.getCenter(point).z < behind;
  });
  // Each lens's triangles, as tail lamp or stop lamp, in its own frame for the glows and in the
  // model's for the tail lamps' centres.
  const split = lenses.map((lens) => splitLens(lens, toModel, stopAbove));
  if (head.length === 0 && split.length === 0 && reversing.length === 0) return undefined;
  const lamps: VehicleLamps = {
    head: sideCentres(head, toModel),
    tail: pointCentres(split.flatMap((part) => part.tailPoints)),
  };
  const glowMaterial = (name: string, color = TAIL_COLOR): THREE.MeshBasicMaterial => {
    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    material.name = name;
    material.visible = false;
    return material;
  };
  // One glow material for the tail lamps and one for the stop lamp, colours set as they change,
  // and one for the reversing lamps, which is only shown or hidden.
  const tailMaterial = glowMaterial('vehicle-tail-glow');
  const stopMaterial = glowMaterial('vehicle-stop-glow');
  const reverseMaterial = glowMaterial(
    'vehicle-reverse-glow',
    REVERSE_COLOR.clone().multiplyScalar(REVERSE_LAMP_GLOW),
  );
  const glows: THREE.Mesh[] = [];
  const add = (lens: THREE.Mesh, geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const glow = new THREE.Mesh(geometry, material);
    glow.name =
      material === stopMaterial
        ? 'vehicle:stop-glow'
        : material === reverseMaterial
          ? 'vehicle:reverse-glow'
          : 'vehicle:tail-glow';
    glow.castShadow = false;
    glow.receiveShadow = false;
    glow.userData.walkIgnore = true;
    glow.userData.shadowCaster = false;
    glow.userData.lampGlow = true;
    lens.add(glow);
    glows.push(glow);
  };
  for (const [i, part] of split.entries()) {
    const lens = lenses[i] as THREE.Mesh;
    if (part.tail !== undefined) add(lens, part.tail, tailMaterial);
    if (part.stop !== undefined) add(lens, part.stop, stopMaterial);
  }
  // The reversing glow is the whole lens, drawn again in its own frame.
  for (const lens of reversing) {
    const geometry = lensCopy(lens);
    if (geometry !== undefined) add(lens, geometry, reverseMaterial);
  }
  const hasTail = glows.some((glow) => glow.material === tailMaterial);
  const hasStop = glows.some((glow) => glow.material === stopMaterial);
  const hasReverse = glows.some((glow) => glow.material === reverseMaterial);
  let state = '';
  return {
    lamps,
    set(tailOn, brake, reverse = false) {
      const braking = Math.max(0, Math.min(1, brake)) * BRAKE_LAMP_GLOW;
      const key = `${tailOn}:${braking}:${reverse}`;
      if (key === state) return;
      state = key;
      reverseMaterial.visible = hasReverse && reverse;
      tailMaterial.visible = hasTail && (tailOn || braking > 0);
      tailMaterial.color
        .copy(TAIL_COLOR)
        .multiplyScalar(tailOn ? TAIL_LAMP_GLOW : 0)
        .add(scratch.copy(BRAKE_COLOR).multiplyScalar(braking));
      stopMaterial.visible = hasStop && braking > 0;
      stopMaterial.color.copy(BRAKE_COLOR).multiplyScalar(braking);
    },
    dispose() {
      for (const glow of glows) {
        glow.removeFromParent();
        glow.geometry.dispose();
      }
      tailMaterial.dispose();
      stopMaterial.dispose();
      reverseMaterial.dispose();
    },
  };
}

/**
 * A lens's triangles split into tail lamp and stop lamp (see STOP_HEIGHT): geometries in the
 * lens's own frame (positions only, all a glow needs), and the tail triangles' corners in the
 * model's frame.
 */
function splitLens(
  lens: THREE.Mesh,
  toModel: THREE.Matrix4,
  stopAbove: number,
): {
  tail?: THREE.BufferGeometry;
  stop?: THREE.BufferGeometry;
  tailPoints: [number, number, number][];
} {
  const position = lens.geometry.getAttribute('position');
  if (position === undefined) return { tailPoints: [] };
  const index = lens.geometry.index;
  const count = index?.count ?? position.count;
  const matrix = new THREE.Matrix4().multiplyMatrices(toModel, lens.matrixWorld);
  const tail: number[] = [],
    stop: number[] = [];
  const tailPoints: [number, number, number][] = [];
  const corner = new THREE.Vector3();
  const centre = new THREE.Vector3();
  const local: number[] = [];
  for (let i = 0; i + 2 < count; i += 3) {
    centre.set(0, 0, 0);
    local.length = 0;
    const model: [number, number, number][] = [];
    for (let k = 0; k < 3; k++) {
      const v = index !== null ? index.getX(i + k) : i + k;
      corner.fromBufferAttribute(position, v);
      local.push(corner.x, corner.y, corner.z);
      corner.applyMatrix4(matrix);
      model.push([corner.x, corner.y, corner.z]);
      centre.add(corner);
    }
    centre.divideScalar(3);
    if (Math.abs(centre.x) < STOP_HALF_WIDTH && centre.y > stopAbove) stop.push(...local);
    else {
      tail.push(...local);
      tailPoints.push(...model);
    }
  }
  const geometry = (values: number[]): THREE.BufferGeometry | undefined => {
    if (values.length === 0) return undefined;
    const made = new THREE.BufferGeometry();
    made.setAttribute('position', new THREE.Float32BufferAttribute(values, 3));
    made.computeBoundingSphere();
    return made;
  };
  const tailGeometry = geometry(tail),
    stopGeometry = geometry(stop);
  return {
    ...(tailGeometry !== undefined ? { tail: tailGeometry } : {}),
    ...(stopGeometry !== undefined ? { stop: stopGeometry } : {}),
    tailPoints,
  };
}

/**
 * A lens's triangles copied into a geometry of their own (positions only, all a glow needs), so
 * disposing the glow never frees the lens's buffers. Undefined for a lens with none.
 */
function lensCopy(lens: THREE.Mesh): THREE.BufferGeometry | undefined {
  const position = lens.geometry.getAttribute('position');
  if (position === undefined) return undefined;
  const index = lens.geometry.index;
  const count = index?.count ?? position.count;
  if (count < 3) return undefined;
  const values = new Float32Array(count * 3);
  const corner = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    corner.fromBufferAttribute(position, index !== null ? index.getX(i) : i);
    values[i * 3] = corner.x;
    values[i * 3 + 1] = corner.y;
    values[i * 3 + 2] = corner.z;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(values, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

/** Centres of points on each side (x ≥ 0 left, x < 0 right), left first. */
function pointCentres(points: readonly [number, number, number][]): [number, number, number][] {
  const sums = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ] as [number, number, number, number][];
  for (const [x, y, z] of points) {
    const sum = sums[x >= 0 ? 0 : 1] as [number, number, number, number];
    sum[0] += x;
    sum[1] += y;
    sum[2] += z;
    sum[3]++;
  }
  return sums
    .filter((sum) => sum[3] > 0)
    .map((sum) => [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]] as [number, number, number]);
}
