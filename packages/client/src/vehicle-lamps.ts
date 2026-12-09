/**
 * A road vehicle's own lamps, found on its model: the headlamp lenses its `headlights-lit` node
 * lights, and the red rear lenses (`rear-optics`), over which a red glow is laid for the tail and
 * brake lamps. Nothing here is a three light; the lamp field (night-lighting) throws the beams.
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
const BRAKE_COLOR = new THREE.Color('#ff5030');

/** A model's lamps, and how to light its tail and brake lamps. */
export interface VehicleLampVisual {
  lamps: VehicleLamps;
  /** Light the tail lamps (with the headlights) and the brake lamps (`brake` 0-1). */
  set(tail: boolean, brake: number): void;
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

/** Whether a mesh draws only with materials `names` matches. */
function drawnWith(mesh: THREE.Mesh, names: RegExp): boolean {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  return materials.length > 0 && materials.every((material) => names.test(material.name));
}

/**
 * Find `model`'s lamps (call once its world matrices are current, with `toModel` taking world
 * space into the model's frame) and lay the tail glow over its rear lenses. Undefined for a model
 * with neither headlamp nor tail lenses (a bicycle, a cart).
 */
export function createVehicleLampVisual(
  model: THREE.Object3D,
  toModel: THREE.Matrix4,
): VehicleLampVisual | undefined {
  const head: THREE.Mesh[] = [];
  const rear: THREE.Mesh[] = [];
  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    let lit = false;
    for (let parent = mesh.parent; parent !== null && !lit; parent = parent.parent)
      lit = parent.name === HEADLIGHTS_LIT;
    if (lit) head.push(mesh);
    else if (drawnWith(mesh, REAR_OPTICS)) rear.push(mesh);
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
  if (head.length === 0 && split.length === 0) return undefined;
  const lamps: VehicleLamps = {
    head: sideCentres(head, toModel),
    tail: pointCentres(split.flatMap((part) => part.tailPoints)),
  };
  const glowMaterial = (name: string): THREE.MeshBasicMaterial => {
    const material = new THREE.MeshBasicMaterial({
      color: TAIL_COLOR,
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
  // One glow material for the tail lamps and one for the stop lamp, colours set as they change.
  const tailMaterial = glowMaterial('vehicle-tail-glow');
  const stopMaterial = glowMaterial('vehicle-stop-glow');
  const glows: THREE.Mesh[] = [];
  const add = (lens: THREE.Mesh, geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const glow = new THREE.Mesh(geometry, material);
    glow.name = material === stopMaterial ? 'vehicle:stop-glow' : 'vehicle:tail-glow';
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
  const hasTail = glows.some((glow) => glow.material === tailMaterial);
  const hasStop = glows.some((glow) => glow.material === stopMaterial);
  let state = '';
  return {
    lamps,
    set(tailOn, brake) {
      const braking = Math.max(0, Math.min(1, brake)) * BRAKE_LAMP_GLOW;
      const key = `${tailOn}:${braking}`;
      if (key === state) return;
      state = key;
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
