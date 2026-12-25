import { enableSnowCover, snowCoverAmount } from '@bendyline/molen-client/snow';
import * as THREE from 'three';
import type { GlbSharedSurface } from '../kernel/glb';
import { knownTextureMean, tintHueOnce } from '../kernel/material-means';
import type { ModelNight } from '../kernel/model-night';
import type { ModelLoader } from './instanced-models';
import type { NightWindowLighting } from './night-windows';
import type { OperatingStructureClock } from './structure-animation';

/**
 * What a landmark's own opaque surfaces share with generated buildings: the host's finish (fine
 * grain close by), and lying snow (see `enableSnowCover`), under which roofs, decks and ledges
 * whiten above the weather's snow line. Glass and glowing parts stay clear; surfaces `borrowed`
 * from a material set come already finished.
 */
function finishSurfaces(
  scene: THREE.Object3D,
  borrowed: ReadonlySet<THREE.Material> | undefined,
  finish: ((material: THREE.MeshStandardMaterial) => void) | undefined,
): void {
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const standard = material as THREE.MeshPhysicalMaterial;
      if (
        !standard.isMeshStandardMaterial ||
        borrowed?.has(standard) ||
        standard.transparent ||
        (standard.transmission ?? 0) > 0 ||
        standard.userData.molenNightLight !== undefined ||
        standard.userData.molenWater === true ||
        snowCoverAmount(standard) > 0
      )
        continue;
      finish?.(standard);
      enableSnowCover(standard);
    }
  });
}

type VertexColors = THREE.BufferAttribute | THREE.InterleavedBufferAttribute;

/**
 * A mesh's vertex colors as its shared texture should be tinted: the texture's hue counts once,
 * not once in the texture and again in the tint (see {@link tintHueOnce}). Always a copy, since
 * meshes of other materials may share the attribute. A model's colors are few, so each distinct
 * one is worked out once.
 */
function hueOnce(colors: VertexColors, mean: readonly [number, number, number]): VertexColors {
  const result = colors.clone() as VertexColors;
  const known = new Map<number, readonly [number, number, number]>();
  for (let i = 0; i < colors.count; i++) {
    const r = colors.getX(i);
    const g = colors.getY(i);
    const b = colors.getZ(i);
    const key = Math.round(r * 1023) * 1048576 + Math.round(g * 1023) * 1024 + Math.round(b * 1023);
    let tint = known.get(key);
    if (tint === undefined) {
      const once = tintHueOnce([r, g, b], mean);
      // Normalized integers hold nothing past one.
      tint = [Math.min(once[0], 1), Math.min(once[1], 1), Math.min(once[2], 1)];
      known.set(key, tint);
    }
    result.setXYZ(i, tint[0], tint[1], tint[2]);
  }
  return result;
}

/**
 * Tint the meshes that took a shared texture so its hue counts once. A geometry drawn with two
 * different textures gets a copy for the second, sharing everything but its colors. A geometry no
 * mesh of the scene draws any more is disposed here: releasing the model only reaches the copies.
 */
function settleTints(scene: THREE.Object3D, meshes: ReadonlyMap<THREE.Mesh, string>): void {
  const tinted = new Map<THREE.BufferGeometry, Map<string, THREE.BufferGeometry>>();
  for (const [mesh, ref] of meshes) {
    const mean = knownTextureMean(ref);
    const source = mesh.geometry;
    const colors = source.getAttribute('color') as VertexColors | undefined;
    if (mean === undefined || colors === undefined) continue;
    let byRef = tinted.get(source);
    if (byRef === undefined) {
      byRef = new Map();
      tinted.set(source, byRef);
    }
    let geometry = byRef.get(ref);
    if (geometry === undefined) {
      geometry = new THREE.BufferGeometry();
      geometry.name = source.name;
      geometry.setIndex(source.index);
      for (const [name, attribute] of Object.entries(source.attributes))
        geometry.setAttribute(name, attribute);
      for (const group of source.groups)
        geometry.addGroup(group.start, group.count, group.materialIndex);
      geometry.boundingBox = source.boundingBox;
      geometry.boundingSphere = source.boundingSphere;
      geometry.userData = source.userData;
      geometry.setAttribute('color', hueOnce(colors, mean));
      byRef.set(ref, geometry);
    }
    mesh.geometry = geometry;
  }
  if (tinted.size === 0) return;
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.isMesh) tinted.delete(mesh.geometry);
  });
  for (const replaced of tinted.keys()) replaced.dispose();
}

export interface StructureModelLibraryOptions {
  /** Supplies the clock for models whose loader attaches an authored Operating clip. */
  operatingClock?: OperatingStructureClock;
  /** Night layers for tagged glass/lamp materials. Caller owns the controller. */
  nightWindows?: NightWindowLighting;
  /**
   * The night look a model loaded under `key` takes (its windows' row and its lit surfaces).
   * Default: the `night` its first acquirer passed.
   */
  nightOf?: (key: string) => ModelNight | undefined;
  /** Borrow a shared material owned by the caller. Undefined preserves the GLB's fallback.
   * The returned material must outlive acquired models and may upgrade progressively. */
  resolveSurface?: (surface: GlbSharedSurface) => THREE.Material | undefined;
  /** Called once for each opaque lit material a model owns, before it is first drawn: the place
   * to add shader detail (`LayeredMaterialSet.grainModel`). Not for borrowed surfaces. */
  finishSurface?: (material: THREE.MeshStandardMaterial) => void;
  /** The loader transfers its decoded ImageBitmaps too (default false). A predicate can opt in
   * individual freshly parsed scenes after inspecting their image sources. Return false for URI
   * images shared with a host cache; never infer ownership from a cache-enabled snapshot.
   * Borrowed surface images stay external regardless of this option. */
  ownsImageBitmaps?: boolean | ((scene: THREE.Object3D) => boolean);
}

export interface StructureModel {
  ref: string;
  /** Immutable source hierarchy. Instances share its geometry, textures and PBR materials. */
  scene: THREE.Object3D;
  bounds: THREE.Box3;
}

export interface StructureAcquireOptions {
  signal?: AbortSignal;
  /** Metric world coordinates, before renderer floating-origin adjustment. */
  position?: readonly [number, number, number];
  /**
   * The placement's authored night look, applied as the model loads (night-windows.ts
   * `attachModel`). A model is loaded once for all its placements: the first acquirer's counts.
   */
  night?: ModelNight;
}

export interface StructureInstanceOptions {
  position?: readonly [number, number, number];
  scale?: number;
  /** Apply placement/clipping to each replacement before its atomic publication. */
  prepare?: (instance: THREE.Object3D) => THREE.Object3D;
}

export interface StructureModelSource {
  acquire(ref: string, options?: StructureAcquireOptions): Promise<StructureModel>;
  instantiate(model: StructureModel, options?: StructureInstanceOptions): THREE.Object3D;
  release(ref: string): void;
  /**
   * A model's native extent [x, y, z] in metres, read without loading its geometry; absent, or
   * undefined for a ref, where only the loaded model tells.
   */
  size?(ref: string): Promise<readonly [number, number, number] | undefined>;
}

function imagesOf(materials: Set<THREE.Material>): Set<ImageBitmap> {
  const images = new Set<ImageBitmap>();
  if (typeof ImageBitmap === 'undefined') return images;
  for (const material of materials)
    for (const value of Object.values(material))
      if (value instanceof THREE.Texture) {
        const data = value.image;
        for (const image of Array.isArray(data) ? data : [data])
          if (image instanceof ImageBitmap) images.add(image);
      }
  return images;
}

function disposeMaterials(
  materials: Set<THREE.Material>,
  retained: Set<THREE.Material>,
): Set<ImageBitmap> {
  const retainedImages = imagesOf(retained);
  const disposedImages = imagesOf(
    new Set([...materials].filter((material) => !retained.has(material))),
  );
  for (const image of retainedImages) disposedImages.delete(image);
  const keptTextures = new Set<THREE.Texture>();
  for (const material of retained)
    for (const value of Object.values(material))
      if (value instanceof THREE.Texture) keptTextures.add(value);
  const textures = new Set<THREE.Texture>();
  for (const material of materials) {
    if (retained.has(material)) continue;
    for (const value of Object.values(material))
      if (value instanceof THREE.Texture && !keptTextures.has(value)) textures.add(value);
    material.dispose();
  }
  for (const texture of textures) texture.dispose();
  return disposedImages;
}

function disposeScene(scene: THREE.Object3D, borrowed = new Set<THREE.Material>()): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const skeletons = new Set<THREE.Skeleton>();
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    if ((mesh as THREE.InstancedMesh).isInstancedMesh) (mesh as THREE.InstancedMesh).dispose();
    geometries.add(mesh.geometry);
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      materials.add(material);
    }
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh)
      skeletons.add((mesh as THREE.SkinnedMesh).skeleton);
  });
  for (const geometry of geometries) geometry.dispose();
  disposeMaterials(materials, borrowed);
  for (const skeleton of skeletons) skeleton.dispose();
}

/**
 * Mark a model's still water (glTF material extras `molenWater`, e.g. an attraction's pool) as water
 * rather than ground: walkers pass through its surface (as they do the terrain's water,
 * `terrainWaterMaterial`) and the mesh carries `userData.modelWater`, which a terrain host tags so
 * its walker swims there. Returns whether the model has any.
 */
export function markModelWater(scene: THREE.Object3D): boolean {
  let found = false;
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (!materials.every((material) => material.userData.molenWater === true)) return;
    for (const material of materials) material.userData.terrainWaterMaterial = true;
    mesh.userData.modelWater = true;
    found = true;
  });
  return found;
}

/** On-demand landmark assets. The loader transfers ownership of each returned scene to this
 * library; unlike prop instancing, this path retains UVs, textures and individual materials. */
export class StructureModelLibrary {
  private disposed = false;
  private readonly ready = new Map<string, StructureModel>();
  private readonly pending = new Map<string, Promise<StructureModel>>();
  private readonly references = new Map<string, number>();
  private readonly borrowed = new WeakMap<THREE.Object3D, Set<THREE.Material>>();
  private readonly sceneImages = new WeakMap<THREE.Object3D, Set<ImageBitmap>>();
  private readonly imageOwners = new Map<ImageBitmap, Set<THREE.Object3D>>();
  private readonly externalImages = new WeakSet<ImageBitmap>();
  private readonly closedImages = new WeakSet<ImageBitmap>();
  private readonly nights = new Map<string, ModelNight>();

  constructor(
    private readonly loadModel: ModelLoader,
    private readonly options: StructureModelLibraryOptions = {},
  ) {}

  private trackImages(scene: THREE.Object3D): void {
    const owns = this.options.ownsImageBitmaps;
    if (!(typeof owns === 'function' ? owns(scene) : owns)) return;
    const materials = new Set<THREE.Material>();
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh)
        for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
          materials.add(material);
    });
    const images = imagesOf(materials);
    this.sceneImages.set(scene, images);
    for (const image of images) {
      const owners = this.imageOwners.get(image) ?? new Set<THREE.Object3D>();
      owners.add(scene);
      this.imageOwners.set(image, owners);
    }
  }

  private releaseImages(scene: THREE.Object3D, images: Iterable<ImageBitmap>): void {
    for (const image of images) {
      this.sceneImages.get(scene)?.delete(image);
      const owners = this.imageOwners.get(image);
      if (!owners?.delete(scene) || owners.size > 0) continue;
      this.imageOwners.delete(image);
      if (!this.externalImages.has(image) && !this.closedImages.has(image)) {
        this.closedImages.add(image);
        image.close();
      }
    }
  }

  private disposeOwnedScene(scene: THREE.Object3D): void {
    disposeScene(scene, this.borrowed.get(scene));
    this.releaseImages(scene, this.sceneImages.get(scene) ?? []);
  }

  private bindSurfaces(scene: THREE.Object3D): void {
    if (!this.options.resolveSurface) return;
    const original = new Set<THREE.Material>();
    const retained = new Set<THREE.Material>();
    const borrowed = this.borrowed.get(scene) ?? new Set<THREE.Material>();
    // Also preserve borrowed aliases if a later surface resolver fails before assignment.
    this.borrowed.set(scene, borrowed);
    const resolved = new Map<THREE.Material, THREE.Material>();
    // Glass is drawn untinted once its texture is ready, so only the other slots' tints settle.
    const tinted = new Map<THREE.Mesh, string>();
    const assignments: Array<{ mesh: THREE.Mesh; material: THREE.Material | THREE.Material[] }> =
      [];
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const bind = (material: THREE.Material): THREE.Material => {
        original.add(material);
        const surface = material.userData.molenSurface as GlbSharedSurface | undefined;
        let replacement = mesh.geometry.hasAttribute('uv') ? resolved.get(material) : undefined;
        if (
          !replacement &&
          surface?.uv === 'repeats' &&
          typeof surface.ref === 'string' &&
          ['wall', 'roof', 'trim', 'foundation', 'window', 'door'].includes(surface.slot) &&
          mesh.geometry.hasAttribute('uv')
        ) {
          replacement = this.options.resolveSurface?.(surface);
          if (replacement) {
            resolved.set(material, replacement);
            borrowed.add(replacement);
            for (const image of imagesOf(new Set([replacement]))) this.externalImages.add(image);
          }
        }
        const result = replacement ?? material;
        if (replacement && surface && surface.slot !== 'window' && !Array.isArray(mesh.material))
          tinted.set(mesh, surface.ref);
        retained.add(result);
        return result;
      };
      assignments.push({
        mesh,
        material: Array.isArray(mesh.material) ? mesh.material.map(bind) : bind(mesh.material),
      });
    });
    for (const { mesh, material } of assignments) {
      const materials = Array.isArray(material) ? material : [material];
      if (
        !mesh.geometry.hasAttribute('color') &&
        materials.some((value) => borrowed.has(value) && value.vertexColors)
      ) {
        // Shared surfaces use vertex tinting. Models without COLOR_0 need an explicit
        // neutral tint; an absent WebGL vertex attribute otherwise defaults to black.
        const count = mesh.geometry.getAttribute('position').count;
        mesh.geometry.setAttribute(
          'color',
          new THREE.Uint8BufferAttribute(new Uint8Array(count * 3).fill(255), 3, true),
        );
      }
      mesh.material = material;
    }
    settleTints(scene, tinted);
    this.releaseImages(scene, disposeMaterials(original, retained));
  }

  async acquire(ref: string, options: StructureAcquireOptions = {}): Promise<StructureModel> {
    if (this.disposed) throw new Error('Structure model library is disposed');
    this.references.set(ref, (this.references.get(ref) ?? 0) + 1);
    if (options.night !== undefined && !this.nights.has(ref)) this.nights.set(ref, options.night);
    try {
      const ready = this.ready.get(ref);
      if (ready) return ready;
      let pending = this.pending.get(ref);
      if (!pending) {
        pending = this.loadModel(ref)
          .then((scene) => {
            try {
              this.trackImages(scene);
            } catch (error) {
              // An ownership callback failure does not transfer image ownership.
              disposeScene(scene);
              throw error;
            }
            if (this.disposed) {
              this.disposeOwnedScene(scene);
              throw new Error('Structure model library is disposed');
            }
            scene.updateMatrixWorld(true);
            let skinned = false;
            scene.traverse((object) => {
              if ((object as THREE.SkinnedMesh).isSkinnedMesh) skinned = true;
            });
            if (
              skinned &&
              (!this.options.operatingClock || scene.animations[0]?.name !== 'Operating')
            ) {
              this.disposeOwnedScene(scene);
              throw new Error(`Structure model "${ref}" must use static meshes`);
            }
            const bounds = new THREE.Box3().setFromObject(scene);
            if (bounds.isEmpty()) {
              this.disposeOwnedScene(scene);
              throw new Error(`Structure model "${ref}" has no geometry`);
            }
            try {
              if (this.options.nightWindows) {
                const borrowed = this.borrowed.get(scene) ?? new Set<THREE.Material>();
                borrowed.add(this.options.nightWindows.material);
                this.borrowed.set(scene, borrowed);
                this.options.nightWindows.attachModel(
                  scene,
                  this.options.nightOf ? this.options.nightOf(ref) : this.nights.get(ref),
                );
              }
              this.bindSurfaces(scene);
              finishSurfaces(scene, this.borrowed.get(scene), this.options.finishSurface);
              markModelWater(scene);
            } catch (error) {
              this.disposeOwnedScene(scene);
              throw error;
            }
            const model = { ref, scene, bounds };
            this.ready.set(ref, model);
            return model;
          })
          .finally(() => this.pending.delete(ref));
        this.pending.set(ref, pending);
      }
      return await pending;
    } catch (error) {
      this.release(ref);
      throw error;
    }
  }

  /** Clone transforms, retaining the shared immutable geometry and materials. */
  instantiate(model: StructureModel, options?: StructureInstanceOptions): THREE.Object3D {
    if (this.disposed || this.ready.get(model.ref) !== model)
      throw new Error(`Structure model "${model.ref}" is no longer acquired`);
    const clip = model.scene.animations[0];
    if (clip?.name === 'Operating' && this.options.operatingClock)
      return this.options.operatingClock.instantiate(model.scene, clip, options?.prepare);
    const instance = model.scene.clone(true);
    return options?.prepare?.(instance) ?? instance;
  }

  /** Pair with each successful acquire, after removing that instance from the scene. */
  release(ref: string): void {
    const count = this.references.get(ref);
    if (count === undefined) return;
    if (count > 1) {
      this.references.set(ref, count - 1);
      return;
    }
    this.references.delete(ref);
    this.nights.delete(ref);
    const evict = (): void => {
      if (this.references.has(ref)) return;
      const model = this.ready.get(ref);
      if (model) this.disposeOwnedScene(model.scene);
      this.ready.delete(ref);
    };
    evict();
    void this.pending.get(ref)?.then(evict, () => {});
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.references.clear();
    for (const model of this.ready.values()) this.disposeOwnedScene(model.scene);
    this.ready.clear();
  }
}

export interface StructureModelRouteOptions {
  /** The source of the refs `isPrimary` accepts. */
  primary: StructureModelSource;
  /** Whether a ref is the primary source's. It must answer the same for a ref every time. */
  isPrimary: (ref: string) => boolean;
  /** The source of every other ref. */
  secondary: StructureModelSource;
  /**
   * Hold a secondary model this long after it is released, ms (default 5000). When a region is
   * refined, its children take its place a moment after it goes; without the hold a model with
   * no warm cache of its own would be loaded and parsed again for them.
   */
  keepAliveMs?: number;
}

/**
 * Two model sources behind one: each ref goes to the source `isPrimary` names for it, for its
 * whole life (a model is instantiated and released by the source that acquired it). It lets a
 * streamed catalog and a plain library of a host's own models serve the same placements.
 * `dispose` drops the releases it is holding; the sources stay the caller's to dispose.
 */
export function routeStructureModels(
  options: StructureModelRouteOptions,
): StructureModelSource & { dispose(): void } {
  const { primary, secondary, isPrimary } = options;
  const keepAliveMs = options.keepAliveMs ?? 5000;
  const held = new Set<ReturnType<typeof setTimeout>>();
  let disposed = false;
  const sourceOf = (ref: string): StructureModelSource => (isPrimary(ref) ? primary : secondary);
  return {
    acquire: (ref, acquire) => sourceOf(ref).acquire(ref, acquire),
    instantiate: (model, instance) => sourceOf(model.ref).instantiate(model, instance),
    size: async (ref) => sourceOf(ref).size?.(ref),
    release(ref) {
      if (isPrimary(ref)) {
        primary.release(ref);
        return;
      }
      if (disposed || keepAliveMs <= 0) {
        secondary.release(ref);
        return;
      }
      // The reference is kept until the timer gives it back: an acquire in between finds the
      // model still loaded and adds its own.
      const timer = setTimeout(() => {
        held.delete(timer);
        secondary.release(ref);
      }, keepAliveMs);
      held.add(timer);
    },
    dispose() {
      disposed = true;
      for (const timer of held) clearTimeout(timer);
      held.clear();
    },
  };
}
