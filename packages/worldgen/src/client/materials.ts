/** Material sets: shared three.js materials keyed by generated mesh groups. */

import type { MaterialResolver } from '@bendyline/molen-client';
import { enableSnowCover } from '@bendyline/molen-client/snow';
import * as THREE from 'three';
import { surfaceMeanFactor, TEXTURED_SURFACE_MEAN } from '../kernel/distant-look';
import { WINDOW_GLASS } from '../kernel/recipe';
import { SRGB_TO_LINEAR_BYTE } from '../kernel/schema-common';
import type { MaterialSlot } from '../kernel/types';
import type { BuildingMaterialDecorator } from './building-weathering';
import type { WorldgenMaterialSet } from './upload';

export { TEXTURED_SURFACE_MEAN };

/** @internal Roughness a surface is drawn flat with. */
export const SLOT_ROUGHNESS: Readonly<Record<MaterialSlot, number>> = {
  wall: 0.86,
  roof: 0.92,
  trim: 0.7,
  foundation: 0.95,
  window: 0.25,
  door: 0.75,
};

/**
 * Index of refraction of a textured pane (three's highest). It reflects 16% of what it faces and
 * more at a glance, as coated architectural glass does. The default 1.5 reflects 4%, which left a
 * glazed tower its dark base color: a black slab whenever it was seen against the sun.
 */
export const GLASS_IOR = 2.333;

/**
 * Generated glass's color factor: one over `WINDOW_GLASS` as its vertex color reaches the GPU
 * (an sRGB byte decoded to a linear one, see `SRGB_TO_LINEAR_BYTE`). A pane whose vertex color
 * is its building's glass tone then draws its texture times the tone over `WINDOW_GLASS`: the
 * untinted tone leaves the texture as is, a bronze one warms it (glass-tint.ts).
 */
export const GLASS_TINT_SCALE: readonly [number, number, number] = [0, 1, 2].map(
  (i) => 255 / Math.max(1, SRGB_TO_LINEAR_BYTE[Math.round((WINDOW_GLASS[i] as number) * 255)] ?? 1),
) as [number, number, number];

/**
 * Four-ish shared vertex-colored materials (one per slot). Every material reference collapses
 * onto the slot material, so a batch costs at most one draw call per slot. Pass `surfaceMean`
 * (usually {@link TEXTURED_SURFACE_MEAN}) when the set stands in for textured surfaces.
 */
export function createVertexColorMaterialSet(
  options: {
    surfaceMean?: number;
    /** Adds detail to each material it creates, e.g. `createBuildingWeatheringAsync`. */
    decorate?: BuildingMaterialDecorator;
  } = {},
): WorldgenMaterialSet & Required<Pick<WorldgenMaterialSet, 'meanColoredMaterialFor'>> {
  const materials = new Map<MaterialSlot, THREE.MeshStandardMaterial>();
  // Colored 1: their vertex colors carry each surface's mean already (`meanColoredMaterialFor`).
  const meanColored = new Map<MaterialSlot, THREE.MeshStandardMaterial>();
  const create = (slot: MaterialSlot, mean: number | undefined, name: string) => {
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: SLOT_ROUGHNESS[slot],
      metalness: slot === 'window' ? 0.1 : 0,
    });
    if (mean !== undefined) material.color.setScalar(mean);
    material.name = name;
    options.decorate?.(material, slot);
    // Lying snow settles on roofs, ledges and sills (whatever faces the sky), not on glass.
    if (slot !== 'window') enableSnowCover(material);
    return material;
  };
  return {
    materialFor(slot: MaterialSlot): THREE.Material {
      let material = materials.get(slot);
      if (material === undefined) {
        // Glass carries its tone for a surface this bright wherever it is drawn flat (see
        // `WINDOW_GLASS`), so a pane is the same at every level.
        const mean = slot === 'window' ? TEXTURED_SURFACE_MEAN : options.surfaceMean;
        material = create(slot, mean, `worldgen:${slot}`);
        materials.set(slot, material);
      }
      return material;
    },
    meanColoredMaterialFor(slot: MaterialSlot): THREE.Material {
      let material = meanColored.get(slot);
      if (material === undefined) {
        material = create(slot, undefined, `worldgen:${slot}:mean`);
        meanColored.set(slot, material);
      }
      return material;
    },
    dispose(): void {
      for (const material of [...materials.values(), ...meanColored.values()]) material.dispose();
      materials.clear();
      meanColored.clear();
    },
  };
}

export interface ResolvedMaterialSet extends WorldgenMaterialSet {
  generatedMaterialFor(slot: MaterialSlot, materialRef: string): THREE.Material;
  meanColoredMaterialFor(slot: MaterialSlot, materialRef: string): THREE.Material;
  /**
   * Bake and cache doc-backed references (`matgraph:`/`pixelgrid:`) before rendering; a batch
   * rendered earlier keeps the flat slot material unless progressive materials are enabled.
   */
  prepare(refs: readonly string[]): Promise<void>;
  /** References that failed to bake (rendered with the flat slot material), with the reason. */
  readonly failures: ReadonlyMap<string, string>;
  /** Conservative RGBA residency including mipmaps; shared textures counted once. */
  readonly textureBytes?: number;
  dispose(): void;
}

export interface ResolvedMaterialSetOptions {
  /** Render colors immediately and upgrade the same material objects as textures finish baking. */
  progressive?: boolean;
  /** Bake a shared surface when a visible model first requests it. */
  prepareOnUse?: boolean;
  /** Keep flat placeholders when adding a texture would exceed this shared library budget. */
  maxTextureBytes?: number;
  concurrency?: number;
  /** Adds detail to each building material, e.g. `createBuildingWeatheringAsync`. */
  decorate?: BuildingMaterialDecorator;
  /**
   * Build an upgraded material's shaders before it replaces a progressive placeholder in place,
   * e.g. a renderer's `prepareMaterialChange`. Without it, every mesh drawing the placeholder
   * built the new shaders in the frame after its bake landed.
   */
  prepareChange?: (current: THREE.Material, next: THREE.Material) => Promise<void>;
}

const TEXTURE_KEYS = [
  'map',
  'roughnessMap',
  'metalnessMap',
  'normalMap',
  'emissiveMap',
  'aoMap',
] as const;

/**
 * Textured materials through the app's `MaterialResolver`: every prepared reference becomes one
 * shared material with vertex colors on (palette tints multiply the texture) and repeat
 * wrapping (generated UVs are in texture repeats). Palette references and unprepared refs fall
 * back to the flat per-slot materials.
 */
export function createResolvedMaterialSet(
  resolver: MaterialResolver,
  options: ResolvedMaterialSetOptions = {},
): ResolvedMaterialSet {
  const flat = createVertexColorMaterialSet(
    options.decorate !== undefined ? { decorate: options.decorate } : {},
  );
  const prepared = new Map<string, THREE.Material>();
  const sources = new Map<string, THREE.Material>();
  const pending = new Map<string, Promise<void>>();
  const failures = new Map<string, string>();
  const placeholders = new Map<string, THREE.MeshStandardMaterial>();
  // Textured glass draws its texture untinted: the vertex color of a window carries the glass
  // tone for flat levels instead (see the recipe), so the window slot gets its own variant.
  const glass = new Map<string, THREE.MeshPhysicalMaterial>();
  // Generated buildings' glass multiplies its texture by its tint (`generatedMaterialFor`);
  // authored models keep the untinted variant above, their vertex colors meaning something else.
  const tintedGlass = new Map<string, THREE.MeshPhysicalMaterial>();
  // Upgrades built ahead of their placeholders: they hold the shared programs (see prepareChange).
  const upgrades = new Set<THREE.Material>();
  const rejected = new Set<string>();
  const textures = new Set<THREE.Texture>();
  let textureBytes = 0;
  let baking = 0;
  const waiters: Array<() => void> = [];
  const limit = options.concurrency ?? Infinity;
  if (!(limit > 0) || (limit !== Infinity && !Number.isInteger(limit)))
    throw new Error('Material concurrency must be positive');
  if (options.maxTextureBytes !== undefined && !(options.maxTextureBytes > 0))
    throw new Error('Material texture budget must be positive');
  let disposed = false;
  const glazed = (from: THREE.Material): THREE.MeshPhysicalMaterial => {
    const target = new THREE.MeshPhysicalMaterial({ ior: GLASS_IOR });
    // The standard copy: a physical one reads fields that a standard source does not have.
    THREE.MeshStandardMaterial.prototype.copy.call(target, from as THREE.MeshStandardMaterial);
    target.defines = { STANDARD: '', PHYSICAL: '' };
    return target;
  };
  const untinted = (target: THREE.MeshPhysicalMaterial, from: THREE.Material): void => {
    target.copy(glazed(from));
    target.vertexColors = false;
    target.needsUpdate = true;
  };
  const tinted = (target: THREE.MeshPhysicalMaterial, from: THREE.Material): void => {
    target.copy(glazed(from));
    target.vertexColors = true;
    target.color.multiply(new THREE.Color(...GLASS_TINT_SCALE));
    target.needsUpdate = true;
  };
  // Geometry whose vertex colors carry each surface's mean (prepared building cells) draws these:
  // its group's generated material, textures divided by their mean and anything drawn flat at
  // 1 (see `meanColoredMaterialFor`). Kept in step with that material as its texture bakes.
  const meanColored = new Map<
    string,
    { material: THREE.Material; slot: MaterialSlot; ref: string }
  >();
  /** Color `target` (a copy of its generated material) for mean-colored vertices. */
  const byMean = (
    target: THREE.Material,
    slot: MaterialSlot,
    ref: string,
    textured: boolean,
  ): void => {
    const color = (target as THREE.MeshStandardMaterial).color;
    if (color === undefined) return;
    if (textured) {
      const mean = surfaceMeanFactor(slot, ref);
      color.setRGB(color.r / mean[0], color.g / mean[1], color.b / mean[2]);
    } else color.setScalar(1);
    target.needsUpdate = true;
  };
  const meanColoredCopy = (
    base: THREE.Material,
    slot: MaterialSlot,
    ref: string,
    textured: boolean,
  ): THREE.Material => {
    const material = new (base.constructor as new () => THREE.Material)();
    material.copy(base);
    material.name = `${base.name}:mean`;
    // Its own hooks: copies carry userData but not shader hooks (glass takes none).
    options.decorate?.(material as THREE.MeshStandardMaterial, slot);
    if (slot !== 'window') enableSnowCover(material);
    byMean(material, slot, ref, textured);
    return material;
  };

  async function prepareOne(ref: string): Promise<void> {
    if (baking >= limit) await new Promise<void>((resolve) => waiters.push(resolve));
    else baking++;
    try {
      if (disposed) return;
      const source = await resolver.acquire(ref);
      if (disposed) {
        resolver.release(source);
        return;
      }
      const added = [
        ...new Set(
          Object.values(source).filter(
            (value): value is THREE.Texture =>
              value instanceof THREE.Texture && !textures.has(value),
          ),
        ),
      ];
      const bytes = added.reduce((sum, texture) => {
        const image = texture.image as
          | { width?: number; height?: number; data?: ArrayBufferView }
          | undefined;
        return (
          sum +
          Math.ceil(
            (Math.max(
              image?.data?.byteLength ?? 0,
              (image?.width ?? 0) * (image?.height ?? 0) * 4,
            ) *
              4) /
              3,
          )
        );
      }, 0);
      if (textureBytes + bytes > (options.maxTextureBytes ?? Infinity)) {
        rejected.add(ref);
        resolver.release(source);
        return;
      }
      textureBytes += bytes;
      for (const texture of added) textures.add(texture);
      const textured = (material: THREE.MeshStandardMaterial): void => {
        material.copy(source as THREE.MeshStandardMaterial);
        material.vertexColors = true;
        material.name = `worldgen:${ref}`;
        // A placeholder was decorated when created; copy() keeps its hooks. Glass is a variant.
        options.decorate?.(material, 'wall');
        // copy() took the baked source's userData, and with it the placeholder's snow mark.
        enableSnowCover(material);
        for (const key of TEXTURE_KEYS) {
          const texture = material[key];
          if (texture === null || texture === undefined) continue;
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.RepeatWrapping;
          if (texture.magFilter !== THREE.NearestFilter) {
            // Hard cutouts retain their authored threshold. Fractional coverage materials
            // use mipmapped blending so subpixel openings retain their average open area.
            texture.generateMipmaps = !(material.alphaTest > 0);
            texture.minFilter =
              material.alphaTest > 0 ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
            // Roofs and lots are mostly seen at grazing angles from above; 16x keeps shingles and
            // seams sharp there instead of falling to a blurred mip, at little cost on current GPUs.
            texture.anisotropy = 16;
          }
          texture.needsUpdate = true;
        }
        material.needsUpdate = true;
      };
      const placeholder = placeholders.get(ref);
      const window = glass.get(ref);
      const tint = tintedGlass.get(ref);
      if (
        options.prepareChange !== undefined &&
        (placeholder !== undefined || window !== undefined || tint !== undefined)
      ) {
        // Placeholders already on screen change in place: build the upgrade's shaders first.
        const upgrade = new THREE.MeshStandardMaterial();
        textured(upgrade);
        upgrades.add(upgrade);
        const builds: Promise<void>[] = [];
        if (placeholder !== undefined) builds.push(options.prepareChange(placeholder, upgrade));
        if (window !== undefined) {
          const glassUpgrade = new THREE.MeshPhysicalMaterial();
          untinted(glassUpgrade, upgrade);
          upgrades.add(glassUpgrade);
          builds.push(options.prepareChange(window, glassUpgrade));
        }
        let tintUpgrade: THREE.MeshPhysicalMaterial | undefined;
        if (tint !== undefined) {
          tintUpgrade = new THREE.MeshPhysicalMaterial();
          tinted(tintUpgrade, upgrade);
          upgrades.add(tintUpgrade);
          builds.push(options.prepareChange(tint, tintUpgrade));
        }
        for (const entry of meanColored.values()) {
          if (entry.ref !== ref) continue;
          const upgraded = entry.slot === 'window' ? tintUpgrade : upgrade;
          if (upgraded === undefined || upgraded.constructor !== entry.material.constructor)
            continue;
          const variant = meanColoredCopy(upgraded, entry.slot, ref, true);
          upgrades.add(variant);
          builds.push(options.prepareChange(entry.material, variant));
        }
        await Promise.all(builds);
        if (disposed) {
          resolver.release(source);
          return;
        }
      }
      const material = placeholder ?? new THREE.MeshStandardMaterial();
      textured(material);
      sources.set(ref, source);
      prepared.set(ref, material);
      // Read again: a window may have asked for its glass while the upgrade was being built.
      const windowGlass = glass.get(ref);
      if (windowGlass !== undefined) {
        untinted(windowGlass, material);
        windowGlass.name = `worldgen:${ref}:glass`;
      }
      const buildingGlass = tintedGlass.get(ref);
      if (buildingGlass !== undefined) {
        tinted(buildingGlass, material);
        buildingGlass.name = `worldgen:${ref}:tinted-glass`;
      }
      for (const entry of meanColored.values()) {
        if (entry.ref !== ref) continue;
        const base = set.generatedMaterialFor(entry.slot, ref);
        // A batch drawn before a set without progressive materials baked keeps its flat one.
        if (base.constructor !== entry.material.constructor) continue;
        const { material: variant } = entry;
        const name = variant.name;
        variant.copy(base);
        variant.name = name;
        if (entry.slot !== 'window') enableSnowCover(variant);
        byMean(variant, entry.slot, ref, true);
      }
    } catch (error) {
      if (!disposed) failures.set(ref, (error as Error).message);
    } finally {
      const next = waiters.shift();
      if (next) next();
      else baking--;
    }
  }

  function prepare(refs: readonly string[]): Promise<void> {
    if (disposed) return Promise.resolve();
    const waits: Promise<void>[] = refs.length ? [] : [...pending.values()];
    for (const ref of refs) {
      if (ref.startsWith('palette:') || prepared.has(ref) || failures.has(ref) || rejected.has(ref))
        continue;
      let wait = pending.get(ref);
      if (wait === undefined) {
        wait = prepareOne(ref).finally(() => pending.delete(ref));
        pending.set(ref, wait);
      }
      waits.push(wait);
    }
    return Promise.all(waits).then(() => undefined);
  }

  const set: ResolvedMaterialSet = {
    failures,
    get textureBytes() {
      return textureBytes;
    },
    prepare,
    materialFor(slot: MaterialSlot, ref: string): THREE.Material {
      if (options.prepareOnUse) void prepare([ref]);
      const material = prepared.get(ref);
      if (slot === 'window' && !ref.startsWith('palette:') && !disposed) {
        let window = glass.get(ref);
        if (window === undefined) {
          if (material === undefined && !options.progressive) return flat.materialFor(slot, ref);
          // Until the texture bakes, the flat glass tone (vertex color) stands in.
          window = glazed(material ?? flat.materialFor(slot, ref));
          if (material !== undefined) window.vertexColors = false;
          window.name = `worldgen:${ref}:glass`;
          glass.set(ref, window);
        }
        return window;
      }
      if (material) return material;
      if (!options.progressive || ref.startsWith('palette:') || disposed)
        return flat.materialFor(slot, ref);
      let placeholder = placeholders.get(ref);
      if (!placeholder) {
        placeholder = flat.materialFor(slot, ref).clone() as THREE.MeshStandardMaterial;
        placeholder.name = `worldgen:${ref}`;
        options.decorate?.(placeholder, slot);
        enableSnowCover(placeholder);
        // As bright as the texture that replaces it (the upgrade copies the textured color).
        placeholder.color.setScalar(TEXTURED_SURFACE_MEAN);
        placeholders.set(ref, placeholder);
      }
      return placeholder;
    },
    generatedMaterialFor(slot: MaterialSlot, ref: string): THREE.Material {
      if (slot !== 'window' || ref.startsWith('palette:') || disposed)
        return set.materialFor(slot, ref);
      if (options.prepareOnUse) void prepare([ref]);
      let window = tintedGlass.get(ref);
      if (window === undefined) {
        const material = prepared.get(ref);
        if (material === undefined && !options.progressive) return flat.materialFor(slot, ref);
        if (material !== undefined) {
          window = new THREE.MeshPhysicalMaterial();
          tinted(window, material);
        } else {
          // Until the texture bakes, the flat glass tone (vertex color) stands in, as it does
          // for the untinted variant.
          window = glazed(flat.materialFor(slot, ref));
        }
        window.name = `worldgen:${ref}:tinted-glass`;
        tintedGlass.set(ref, window);
      }
      return window;
    },
    meanColoredMaterialFor(slot: MaterialSlot, ref: string): THREE.Material {
      if (ref.startsWith('palette:') || disposed) return flat.meanColoredMaterialFor(slot, ref);
      const key = `${slot}\n${ref}`;
      let entry = meanColored.get(key);
      if (entry === undefined) {
        const base = set.generatedMaterialFor(slot, ref);
        entry = { material: meanColoredCopy(base, slot, ref, prepared.has(ref)), slot, ref };
        meanColored.set(key, entry);
      }
      return entry.material;
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      for (const material of new Set([
        ...[...meanColored.values()].map((entry) => entry.material),
        ...prepared.values(),
        ...placeholders.values(),
        ...glass.values(),
        ...tintedGlass.values(),
        ...upgrades,
      ]))
        material.dispose();
      upgrades.clear();
      meanColored.clear();
      prepared.clear();
      placeholders.clear();
      glass.clear();
      tintedGlass.clear();
      for (const source of sources.values()) resolver.release(source);
      sources.clear();
      textures.clear();
      textureBytes = 0;
      flat.dispose?.();
    },
  };
  return set;
}
