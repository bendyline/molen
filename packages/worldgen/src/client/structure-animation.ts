import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

export function isOperatingWindModel(ref: string): boolean {
  return (
    ref === 'molen.worldgen.structure.map_smock_windmill' ||
    ref === 'molen.worldgen.structure.map_wind_turbine'
  );
}

export function prepareWindStructure(
  ref: string,
  scene: THREE.Object3D,
  clips: readonly THREE.AnimationClip[],
): void {
  if (!isOperatingWindModel(ref)) return;
  const clip = clips.find(({ name }) => name === 'Operating');
  if (clip && clip.duration > 0) prepareOperatingStructure(scene, clip);
}

function fixedCollision(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const collision = new THREE.Mesh(geometry, material);
  collision.layers.disableAll();
  collision.userData.walkCollisionOnly = true;
  return collision;
}

/** A catalog operating model uses one rigid weight per vertex and joint zero for the fixed base. */
function prepareOperatingStructure(scene: THREE.Object3D, clip: THREE.AnimationClip): void {
  scene.animations = [clip];
  const collisionMaterial = new THREE.MeshBasicMaterial();
  const bounds = scene.userData.molenOperatingBounds as
    | { min: [number, number, number]; max: [number, number, number] }
    | undefined;
  const swept = bounds
    ? new THREE.Box3(new THREE.Vector3(...bounds.min), new THREE.Vector3(...bounds.max))
    : undefined;
  scene.traverse((object) => {
    const mesh = object as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const position = mesh.geometry.getAttribute('position');
    const joint = mesh.geometry.getAttribute('skinIndex');
    const index = mesh.geometry.getIndex();
    if (!position || !joint || !index) return;
    mesh.userData.walkIgnore = true;
    mesh.userData.molenOperatingSkin = true;
    if (swept) {
      mesh.boundingBox = swept.clone();
      mesh.boundingSphere = swept.getBoundingSphere(new THREE.Sphere());
    } else mesh.frustumCulled = false;
    const indices: number[] = [];
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i),
        b = index.getX(i + 1),
        c = index.getX(i + 2);
      if (joint.getX(a) === 0 && joint.getX(b) === 0 && joint.getX(c) === 0) indices.push(a, b, c);
    }
    if (indices.length === 0) return;
    // The proxy shares the position buffer. Only the index buffer is new and its owner is the
    // loaded source scene, so every placed clone can reuse the same much smaller collider.
    const geometry = new THREE.BufferGeometry()
      .setAttribute('position', position)
      .setIndex(indices);
    const bounds = new THREE.Box3();
    const point = new THREE.Vector3();
    for (const vertex of indices) bounds.expandByPoint(point.fromBufferAttribute(position, vertex));
    geometry.boundingBox = bounds;
    geometry.boundingSphere = bounds.getBoundingSphere(new THREE.Sphere());
    const collision = fixedCollision(geometry, collisionMaterial);
    collision.name = `${mesh.name}:fixed`;
    mesh.add(collision);
  });
  const ramps = scene.userData.molenOperatingWalkRamps as
    | Array<[number, number, number, number, number, number, number?]>
    | undefined;
  for (const [minX, maxX, low, high, startZ, endZ, yaw = 0] of ramps ?? []) {
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw);
    const point = (x: number, y: number, z: number) => [cos * x + sin * z, y, cos * z - sin * x];
    const geometry = new THREE.BufferGeometry()
      .setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [
            ...point(minX, low, startZ),
            ...point(maxX, low, startZ),
            ...point(minX, high, endZ),
            ...point(maxX, high, endZ),
          ],
          3,
        ),
      )
      .setIndex(endZ > startZ ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]);
    scene.add(fixedCollision(geometry, collisionMaterial));
  }
}

interface OperatingInstance {
  mixer: THREE.AnimationMixer;
  duration: number;
  retire: () => void;
}

/** Drive resident wind models from the host's current display time, including a replay seek. */
export class OperatingStructureClock {
  private seconds = 0;
  private readonly instances = new Map<THREE.Object3D, OperatingInstance>();

  private pose(instance: OperatingInstance): void {
    const { mixer, duration } = instance;
    mixer.setTime(((this.seconds % duration) + duration) % duration);
  }

  setTime(seconds: number): void {
    this.seconds = seconds;
    for (const [root, instance] of this.instances) {
      let visible = true;
      for (let ancestor: THREE.Object3D | null = root; ancestor; ancestor = ancestor.parent)
        if (!ancestor.visible) {
          visible = false;
          break;
        }
      if (visible) this.pose(instance);
    }
  }

  instantiate(
    scene: THREE.Object3D,
    clip: THREE.AnimationClip,
    prepare: (instance: THREE.Object3D) => THREE.Object3D = (instance) => instance,
  ): THREE.Object3D {
    const instance = clone(scene);
    const skeletons = new Set<THREE.Skeleton>();
    instance.traverse((object) => {
      const mesh = object as THREE.SkinnedMesh;
      if (mesh.isSkinnedMesh) skeletons.add(mesh.skeleton);
    });
    let root: THREE.Object3D;
    try {
      root = prepare(instance);
    } catch (error) {
      for (const skeleton of skeletons) skeleton.dispose();
      throw error;
    }
    let wrapped = false;
    for (let parent: THREE.Object3D | null = instance; parent; parent = parent.parent)
      wrapped ||= parent === root;
    // A caller that flattened or otherwise consumed the scene no longer owns a live skin.
    if (!wrapped) {
      for (const skeleton of skeletons) skeleton.dispose();
      return root;
    }
    const mixer = new THREE.AnimationMixer(instance);
    mixer.clipAction(clip).play();
    const previous = root.userData.disposeTerrainSurfaces as (() => void) | undefined;
    const entry = {
      mixer,
      duration: clip.duration,
      retire: () => {
        if (!this.instances.delete(root)) return;
        mixer.stopAllAction();
        mixer.uncacheRoot(instance);
        for (const skeleton of skeletons) skeleton.dispose();
        if (previous) root.userData.disposeTerrainSurfaces = previous;
        else delete root.userData.disposeTerrainSurfaces;
      },
    };
    root.userData.disposeTerrainSurfaces = () => {
      entry.retire();
      previous?.();
    };
    this.instances.set(root, entry);
    this.pose(entry);
    return root;
  }

  retire(root: THREE.Object3D): void {
    this.instances.get(root)?.retire();
  }

  dispose(): void {
    for (const root of this.instances.keys()) this.retire(root);
  }
}
