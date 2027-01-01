/**
 * Prepared models for instancing. A glTF scene (several primitives, several materials) becomes
 * one merged vertex-colored geometry so a placement set renders as one `InstancedMesh`. Builtin
 * primitives cover packs without assets.
 */

import type { FontLibrary } from '@bendyline/molen-materials/text';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { generateLandmarkModel, landmarkLamps } from '../kernel/landmark-models';
import type { LandmarkDefinitions, LandmarkLamp } from '../kernel/landmark-types';
import { isSoftPlant, type PlantPreset } from '../kernel/plant-types';
import type { StandSet } from '../kernel/stands';
import { packedColorAttribute } from './color-attribute';
import { createPlantModel } from './plant-geometry';
import { createScatterMaterial, setScatterCanopy, setScatterFinish } from './scatter-material';
import { type StandCrownLook, StandGeometries } from './stand-geometry';
import { createVegetationGeometry } from './vegetation';

/**
 * Builtins drawn with the procedural plant generator: a garden shrub, about 1.9 m and 2.6 m
 * across at scale 1, gets leaf clusters and leaf cards like the trees rather than three lumps.
 */
const BUILTIN_PLANTS: Readonly<Record<string, PlantPreset>> = {
  'builtin:shrub': {
    id: 'molen.builtin.shrub',
    version: 1,
    title: 'Garden shrub',
    family: 'broadleaf',
    form: 'round',
    height: 1.9,
    width: 2.6,
    crownBase: 0.08,
    stemRadius: 0.05,
    lean: 0,
    foliage: '#628247',
    bark: '#5b4a39',
  },
};

/** Leaves of a stand's crown whose tree is not a procedural plant. */
const STAND_LEAVES = '#445c41';
const STAND_BARK = '#7d7263';
/**
 * What a bare crown is from too far off to see its branches apart, and how much of it that is, beside
 * its trunk's bark: a gray-brown haze of twigs with the floor of the wood showing through. In the
 * bark's own color a birch was a white ball, and a wood of them pebbles.
 */
const STAND_TWIGS = new THREE.Color('#3f4331');
const STAND_TWIG_SHARE = 0.9;

/** Whether a plant's own crown is leaves all over from above; an umbrella's is a few fans of them. */
function isFullFromAbove({ family, form }: PlantPreset): boolean {
  return family === 'conifer' || (family === 'broadleaf' && form !== 'umbrella');
}

/** A tree as a stand's meshes draw it: near by, the level `StandObject` draws last round the camera. */
function standPlant(plant: PlantPreset, detail: ModelDetail = true): THREE.BufferGeometry {
  const { geometry } = createPlantModel(plant, detail);
  setScatterCanopy(geometry, true);
  geometry.computeBoundingBox();
  return geometry;
}

export interface PreparedModel {
  ref: string;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  /** Model-space bounds (meters, base at y = 0 for authored models). */
  bounds: THREE.Box3;
  builtin: boolean;
  /**
   * A plant vehicles drive through (`isSoftPlant`): its placement batches carry
   * `userData.walkSoft`. Absent for everything else.
   */
  soft?: boolean;
  /**
   * A tree's trunk alone, in `geometry`'s frame (`PlantModel.trunk`): what a vehicle strikes
   * rather than its branches and crown. Its placement batches carry it as `userData.walkTrunk`.
   * Absent for soft plants and for everything that collides as drawn.
   */
  trunk?: THREE.BufferGeometry;
  /**
   * The model's lit parts (`landmarkLamps`: a street lamp's lens), in its own frame, at every
   * detail level. Absent for models without any. Drawing nothing itself, it tells a host where
   * each placement's lamps are (see the real-world binding's prop lamps).
   */
  lamps?: readonly LandmarkLamp[];
}

export type ModelLoader = (ref: string) => Promise<THREE.Object3D>;

/**
 * Which of a model's levels: `false` near, `true` medium, `'distant'` far, and `'horizon'` the
 * level past that. Only conifers have a horizon model of their own (one cone, where the far level
 * keeps three skirts); for every other model it is the far model itself.
 */
export type ModelDetail = boolean | 'distant' | 'horizon';

function bakeColor(geometry: THREE.BufferGeometry, color: THREE.Color): THREE.BufferGeometry {
  const count = geometry.getAttribute('position').count;
  const existing = geometry.getAttribute('color');
  const colors = new Float32Array(count * 3);
  for (let index = 0; index < count; index++) {
    const r = existing !== undefined ? existing.getX(index) : 1;
    const g = existing !== undefined ? existing.getY(index) : 1;
    const b = existing !== undefined ? existing.getZ(index) : 1;
    colors[index * 3] = r * color.r;
    colors[index * 3 + 1] = g * color.g;
    colors[index * 3 + 2] = b * color.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function expandForTransform(geometry: THREE.BufferGeometry, name: 'position' | 'normal'): void {
  const source = geometry.getAttribute(name);
  if (source === undefined || (source.array instanceof Float32Array && !source.normalized)) return;
  const values = new Float32Array(source.count * 3);
  for (let index = 0; index < source.count; index++) {
    values[index * 3] = source.getX(index);
    values[index * 3 + 1] = source.getY(index);
    values[index * 3 + 2] = source.getZ(index);
  }
  geometry.setAttribute(name, new THREE.BufferAttribute(values, 3));
}

/** Match each triangle's winding to its authored normals before front-face culling. */
function orientTriangles(geometry: THREE.BufferGeometry): void {
  const positions = geometry.getAttribute('position');
  const normals = geometry.getAttribute('normal');
  const attributes = Object.values(geometry.attributes) as THREE.BufferAttribute[];
  for (let i = 0; i < positions.count; i += 3) {
    const ax = positions.getX(i + 1) - positions.getX(i);
    const ay = positions.getY(i + 1) - positions.getY(i);
    const az = positions.getZ(i + 1) - positions.getZ(i);
    const bx = positions.getX(i + 2) - positions.getX(i);
    const by = positions.getY(i + 2) - positions.getY(i);
    const bz = positions.getZ(i + 2) - positions.getZ(i);
    const nx = normals.getX(i) + normals.getX(i + 1) + normals.getX(i + 2);
    const ny = normals.getY(i) + normals.getY(i + 1) + normals.getY(i + 2);
    const nz = normals.getZ(i) + normals.getZ(i + 1) + normals.getZ(i + 2);
    if ((ay * bz - az * by) * nx + (az * bx - ax * bz) * ny + (ax * by - ay * bx) * nz >= 0)
      continue;
    for (const attribute of attributes) {
      const data = attribute.array as Float32Array;
      for (let component = 0; component < attribute.itemSize; component++) {
        const a = (i + 1) * attribute.itemSize + component;
        const b = (i + 2) * attribute.itemSize + component;
        const value = data[a] as number;
        data[a] = data[b] as number;
        data[b] = value;
      }
      attribute.needsUpdate = true;
    }
  }
}

/** Flatten every mesh of a scene into one geometry with baked material colors. */
export function mergeSceneGeometry(root: THREE.Object3D): THREE.BufferGeometry | undefined {
  root.updateMatrixWorld(true);
  const parts: THREE.BufferGeometry[] = [];
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const tint = new THREE.Color(1, 1, 1);
    const first = materials[0] as THREE.Material & { color?: THREE.Color };
    if (first?.color !== undefined) tint.copy(first.color);
    const geometry = mesh.geometry.clone();
    // Quantized glTF positions are normalized integers. BufferGeometry.applyMatrix4 writes
    // transformed values back into that range, silently clamping a 184 m model to ~2 m.
    expandForTransform(geometry, 'position');
    expandForTransform(geometry, 'normal');
    geometry.applyMatrix4(mesh.matrixWorld);
    for (const name of Object.keys(geometry.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'color')
        geometry.deleteAttribute(name);
    }
    if (geometry.getAttribute('normal') === undefined) geometry.computeVertexNormals();
    // Its texture maps are left behind with its uv; its finish travels in its vertices.
    const finish = first as Partial<THREE.MeshStandardMaterial> | undefined;
    setScatterFinish(geometry, {
      roughness: finish?.roughness ?? 1,
      metalness: finish?.metalness ?? 0,
    });
    if (geometry.index !== null) {
      parts.push(bakeColor(geometry.toNonIndexed(), tint));
      geometry.dispose();
    } else {
      parts.push(bakeColor(geometry, tint));
    }
  });
  if (parts.length === 0) return undefined;
  const merged = parts.length === 1 ? parts[0] : mergeGeometries(parts, false);
  if (parts.length > 1) for (const part of parts) part.dispose();
  if (merged === null || merged === undefined) return undefined;
  orientTriangles(merged);
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/** Street furniture built of boxes (lamp posts, benches, racks, chargers) is painted metal. */
const PAINTED = { roughness: 0.5, metalness: 0.1 };

function builtinGeometry(
  name: string,
  coarse: ModelDetail,
  definitions: LandmarkDefinitions,
  fonts?: FontLibrary,
): THREE.BufferGeometry | undefined {
  const landmark = generateLandmarkModel(
    name,
    definitions,
    coarse === 'distant' || coarse === 'horizon' ? 2 : coarse ? 1 : 0,
    fonts,
  );
  if (landmark !== undefined) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(landmark.positions, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(landmark.normals, 3));
    geometry.setAttribute('color', packedColorAttribute(landmark.colors));
    geometry.setIndex(new THREE.BufferAttribute(landmark.indices, 1));
    setScatterFinish(geometry, PAINTED);
    return geometry;
  }
  if (name.startsWith('tree.mapped.')) {
    const tree = createVegetationGeometry(
      name.endsWith('needleleaf') ? 'tree.conifer' : 'tree.deciduous',
      coarse,
    );
    if (tree) {
      tree.computeBoundingBox();
      const bounds = tree.boundingBox as THREE.Box3;
      const size = bounds.getSize(new THREE.Vector3()),
        center = bounds.getCenter(new THREE.Vector3());
      tree.translate(-center.x, -bounds.min.y, -center.z);
      tree.scale(1 / size.x, 1 / size.y, 1 / size.z);
      return tree;
    }
  }
  const vegetation = createVegetationGeometry(name, coarse);
  if (vegetation !== undefined) return vegetation;
  const tinted = (geometry: THREE.BufferGeometry, hex: string): THREE.BufferGeometry =>
    bakeColor(geometry.toNonIndexed(), new THREE.Color(hex));
  switch (name) {
    case 'box': {
      const box = new THREE.BoxGeometry(1, 1, 1);
      box.translate(0, 0.5, 0);
      return tinted(box, '#ffffff');
    }
    default:
      return undefined;
  }
}

/** Caches prepared models by reference; loads glTF scenes through the host's asset loader. */
export class ModelLibrary {
  private disposed = false;
  private readonly prepared = new Map<string, PreparedModel>();
  private readonly pending = new Map<string, Promise<PreparedModel>>();
  private readonly references = new Map<string, number>();
  private readonly stands = new Map<string, StandGeometries>();
  private readonly material: THREE.Material;
  private readonly ownsMaterial: boolean;

  constructor(
    private readonly loadModel: ModelLoader | undefined = undefined,
    /** Landmark models served as `builtin:<id>`; none unless the host loads a landmark library. */
    private readonly landmarks: LandmarkDefinitions = {},
    /** Release source glTF geometry after merging it (for uncached models). */
    private readonly disposeLoadedScene = false,
    /** Pack-authored recipes share the same instancing path and have three independent LODs. */
    private readonly plants: Readonly<Record<string, PlantPreset>> = {},
    private readonly fonts: FontLibrary | undefined = undefined,
    /**
     * Material for every prepared model, owned by the caller; usually
     * `createScatterMaterialAsync` for the renderer's backend. Default: the WebGL scatter
     * material, which other backends draw as a plain vertex-color material.
     */
    material?: THREE.Material,
  ) {
    this.ownsMaterial = material === undefined;
    this.material = material ?? createScatterMaterial();
  }

  private key(ref: string, coarse: ModelDetail): string {
    if (!coarse || !(ref.startsWith('builtin:') || this.plants[ref] !== undefined)) return ref;
    if (coarse === true) return `${ref}:coarse`;
    return `${ref}:${coarse === 'horizon' && this.hasHorizon(ref) ? 'horizon' : 'distant'}`;
  }

  /**
   * Whether `ref` draws its horizon level differently from its far one: standing conifers, and
   * broadleaf trees in leaf tall enough to have a far level at all.
   */
  private hasHorizon(ref: string): boolean {
    const plant = this.plants[ref] ?? BUILTIN_PLANTS[ref];
    if (plant !== undefined) {
      if (plant.leafless === true) return false;
      return (
        plant.family === 'conifer' ||
        ((plant.family === 'broadleaf' || plant.family === 'mangrove') && plant.height >= 2.5)
      );
    }
    return (
      ref.startsWith('builtin:tree.conifer') || ref.startsWith('builtin:tree.mapped.needleleaf')
    );
  }

  /** The prepared model, if prepare has completed for the requested detail. */
  get(ref: string, coarse: ModelDetail = false): PreparedModel | undefined {
    return this.prepared.get(this.key(ref, coarse));
  }

  async prepare(ref: string, coarse: ModelDetail = false): Promise<PreparedModel> {
    if (this.disposed) throw new Error('Model library is disposed');
    const key = this.key(ref, coarse);
    const ready = this.prepared.get(key);
    if (ready !== undefined) return ready;
    let pending = this.pending.get(key);
    if (pending === undefined) {
      pending = this.load(ref, coarse)
        .then((model) => {
          if (this.disposed) {
            model.geometry.dispose();
            throw new Error('Model library is disposed');
          }
          this.prepared.set(key, model);
          return model;
        })
        .finally(() => this.pending.delete(key));
      this.pending.set(key, pending);
    }
    return pending;
  }

  /** The material every plant and builtin is drawn with. */
  get sharedMaterial(): THREE.Material {
    return this.material;
  }

  /** Whether closed woods can be drawn as stands with these models (not on WebGPU: `./stands.ts`). */
  get drawsStands(): boolean {
    return (this.material as { isNodeMaterial?: boolean }).isNodeMaterial !== true;
  }

  /** What a stand's crown takes from the tree under it: a plant's leaves and where they begin. */
  standLook(ref: string): StandCrownLook {
    const plant = this.plants[ref] ?? BUILTIN_PLANTS[ref];
    const bare = plant?.leafless === true;
    const color = new THREE.Color(plant?.foliage ?? STAND_LEAVES);
    if (bare) color.set(plant?.bark ?? STAND_BARK).lerp(STAND_TWIGS, STAND_TWIG_SHARE);
    return {
      color,
      crownBase: plant?.crownBase ?? 0.4,
      bark: new THREE.Color(plant?.bark ?? STAND_BARK),
      stem: (plant?.stemRadius ?? 0.3) / Math.max(1, plant?.height ?? 20),
      form:
        plant?.family === 'conifer'
          ? 'spire'
          : plant === undefined || plant.family === 'broadleaf'
            ? 'dome'
            : 'fronds',
      ...(plant !== undefined && (bare || isFullFromAbove(plant))
        ? { plant: standPlant(plant) }
        : {}),
      ...(plant !== undefined && bare ? { branches: standPlant(plant, 'distant') } : {}),
    };
  }

  /** The meshes of a stand's crowns, kept while the library is: a wood's batches all share them. */
  standGeometries({ stand, standHeight, across }: StandSet): StandGeometries {
    const key = JSON.stringify([stand, standHeight, across]);
    let made = this.stands.get(key);
    if (made === undefined) {
      const looks = stand.crowns.map((crown) => this.standLook(crown.model));
      made = new StandGeometries(stand, looks, standHeight, across);
      this.stands.set(key, made);
    }
    return made;
  }

  /** Hold a prepared model while a consumer uses its geometry. */
  async acquire(ref: string, coarse: ModelDetail = false): Promise<PreparedModel> {
    const key = this.key(ref, coarse);
    this.references.set(key, (this.references.get(key) ?? 0) + 1);
    try {
      return await this.prepare(ref, coarse);
    } catch (error) {
      this.release(ref, coarse);
      throw error;
    }
  }

  /** Release prepared geometry when the last consumer drops its reference. */
  release(ref: string, coarse: ModelDetail = false): void {
    const key = this.key(ref, coarse);
    const count = this.references.get(key);
    if (count === undefined) return;
    if (count > 1) {
      this.references.set(key, count - 1);
      return;
    }
    this.references.delete(key);
    const evict = (): void => {
      if (this.references.has(key)) return;
      const model = this.prepared.get(key);
      model?.geometry.dispose();
      model?.trunk?.dispose();
      this.prepared.delete(key);
    };
    evict();
    void this.pending.get(key)?.then(evict, () => {});
  }

  private async load(ref: string, detail: ModelDetail): Promise<PreparedModel> {
    // A model without a horizon level of its own is loaded, and cached, as its far level.
    const coarse = detail === 'horizon' && !this.hasHorizon(ref) ? 'distant' : detail;
    const plant = this.plants[ref] ?? BUILTIN_PLANTS[ref];
    if (plant !== undefined) {
      const { geometry, trunk } = createPlantModel(plant, coarse);
      setScatterCanopy(geometry, true);
      // A vehicle drives through a soft plant whole, trunk and all.
      const soft = isSoftPlant(plant);
      return {
        ref,
        geometry,
        material: this.material,
        bounds: geometry.boundingBox ?? new THREE.Box3(),
        builtin: ref.startsWith('builtin:'),
        ...(soft ? { soft: true } : {}),
        ...(trunk !== undefined && !soft ? { trunk } : {}),
      };
    }
    if (ref.startsWith('builtin:')) {
      const geometry = builtinGeometry(
        ref.slice('builtin:'.length),
        coarse,
        this.landmarks,
        this.fonts,
      );
      if (geometry === undefined) throw new Error(`unknown builtin model "${ref}"`);
      // Primitive texture coordinates would sample the leaf atlas; builtins draw solid.
      geometry.deleteAttribute('uv');
      geometry.computeBoundingBox();
      setScatterCanopy(
        geometry,
        /^(tree|shrub|bush|hedge|turf)/.test(ref.slice('builtin:'.length)),
      );
      const lamps = landmarkLamps(ref.slice('builtin:'.length), this.landmarks);
      return {
        ref,
        geometry,
        material: this.material,
        bounds: geometry.boundingBox ?? new THREE.Box3(),
        builtin: true,
        ...(lamps.length > 0 ? { lamps } : {}),
      };
    }
    if (this.loadModel === undefined) {
      throw new Error(`model "${ref}" needs a model loader (ModelLibrary constructor)`);
    }
    const scene = await this.loadModel(ref);
    let geometry: THREE.BufferGeometry | undefined;
    try {
      geometry = mergeSceneGeometry(scene);
    } finally {
      if (this.disposeLoadedScene) {
        const geometries = new Set<THREE.BufferGeometry>();
        const materials = new Set<THREE.Material>();
        scene.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (!mesh.isMesh) return;
          geometries.add(mesh.geometry);
          for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
            materials.add(material);
        });
        for (const part of geometries) part.dispose();
        for (const material of materials) {
          for (const value of Object.values(material))
            if (value instanceof THREE.Texture) value.dispose();
          material.dispose();
        }
      }
    }
    if (geometry === undefined) throw new Error(`model "${ref}" has no mesh geometry`);
    setScatterCanopy(geometry, false);
    return {
      ref,
      geometry,
      material: this.material,
      bounds: geometry.boundingBox ?? new THREE.Box3(),
      builtin: false,
    };
  }

  dispose(): void {
    this.disposed = true;
    this.references.clear();
    for (const model of this.prepared.values()) {
      model.geometry.dispose();
      model.trunk?.dispose();
    }
    this.prepared.clear();
    for (const stand of this.stands.values()) stand.dispose();
    this.stands.clear();
    if (this.ownsMaterial) this.material.dispose();
  }
}
