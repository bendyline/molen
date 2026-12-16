import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type AssetProvider, MaterialResolver } from '@bendyline/molen-client';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import {
  createResolvedMaterialSet,
  createVertexColorMaterialSet,
  GLASS_TINT_SCALE,
  TEXTURED_SURFACE_MEAN,
} from '../../src/client/materials';
import { surfaceMeanFactor } from '../../src/kernel/distant-look';
import { WINDOW_GLASS } from '../../src/kernel/recipe';
import { SRGB_TO_LINEAR_BYTE } from '../../src/kernel/schema-common';
import { resolveStylePackDocuments, stylePackMaterialRefs } from '../../src/kernel/stylepack';
import '../../src/kernel';

const here = dirname(fileURLToPath(import.meta.url));
const packDir = resolve(here, '../../../../content/worldgen');

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(resolve(packDir, path), 'utf8'));
}

const pack = await resolveStylePackDocuments(await readJson('stylepack.json'), readJson);

/**
 * File-backed provider: material ids resolve through the pack's material map. Graphs bake at
 * 32² instead of their authored 256² and up: this suite checks how the set wraps each baked slot,
 * not the pixels (material-library.test covers those), and the full-size library took over a
 * minute of CPU on a loaded CI runner.
 */
const provider: AssetProvider = {
  async load(ref: string): Promise<ArrayBuffer> {
    const bytes = await readFile(resolve(packDir, ref));
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  },
  async loadText(ref: string): Promise<string> {
    const path = pack.root.materials[ref];
    if (path === undefined) throw new Error(`unknown material ${ref}`);
    const doc = JSON.parse(await readFile(resolve(packDir, path), 'utf8')) as object;
    return JSON.stringify({ ...doc, size: [32, 32] });
  },
};

describe('resolved material set', () => {
  it('bakes on use with bounded concurrency and rejects textures beyond the shared budget', async () => {
    let active = 0,
      maximum = 0;
    const acquire = vi.fn(async () => {
      maximum = Math.max(maximum, ++active);
      await Promise.resolve();
      active--;
      return new THREE.MeshStandardMaterial({
        map: new THREE.DataTexture(new Uint8Array(64 * 64 * 4), 64, 64),
      });
    });
    const release = vi.fn((material: THREE.MeshStandardMaterial) => {
      material.map?.dispose();
      material.dispose();
    });
    const set = createResolvedMaterialSet({ acquire, release } as unknown as MaterialResolver, {
      progressive: true,
      prepareOnUse: true,
      concurrency: 1,
      maxTextureBytes: 22000,
    });
    const first = set.materialFor('wall', 'matgraph:first') as THREE.MeshStandardMaterial;
    const second = set.materialFor('wall', 'matgraph:second') as THREE.MeshStandardMaterial;
    expect(first.map).toBeNull();
    await set.prepare([]);
    expect(maximum).toBe(1);
    expect(first.map).not.toBeNull();
    expect(second.map).toBeNull();
    expect(set.textureBytes).toBeLessThanOrEqual(22000);
    expect(release).toHaveBeenCalledTimes(1);
    set.materialFor('wall', 'matgraph:second');
    await set.prepare([]);
    expect(acquire).toHaveBeenCalledTimes(2);
    set.dispose();
    expect(release).toHaveBeenCalledTimes(2);
  });
  it('keeps alpha-tested coverage maps linear without mipmaps while opaque maps use mipmaps', async () => {
    const mask = new THREE.DataTexture(
      new Uint8Array([255, 255, 255, 0, 255, 255, 255, 255]),
      2,
      1,
    );
    mask.magFilter = THREE.LinearFilter;
    const opaque = mask.clone();
    const cutout = new THREE.MeshStandardMaterial({ map: mask, alphaTest: 0.3 });
    const solid = new THREE.MeshStandardMaterial({ map: opaque });
    const resolver = {
      acquire: vi.fn(async (ref: string) => (ref === 'matgraph:cutout' ? cutout : solid)),
      release: vi.fn(),
    };
    const set = createResolvedMaterialSet(resolver as unknown as MaterialResolver);
    await set.prepare(['matgraph:cutout', 'matgraph:opaque']);
    const result = set.materialFor('wall', 'matgraph:cutout') as THREE.MeshStandardMaterial;
    expect(result.alphaTest).toBe(0.3);
    expect(result.map).toBe(mask);
    expect(mask.generateMipmaps).toBe(false);
    expect(mask.minFilter).toBe(THREE.LinearFilter);
    expect(opaque.generateMipmaps).toBe(true);
    expect(opaque.minFilter).toBe(THREE.LinearMipmapLinearFilter);
    set.dispose();
    mask.dispose();
    opaque.dispose();
    cutout.dispose();
    solid.dispose();
  });

  it('upgrades visible progressive materials in place without rebuilding geometry', async () => {
    let finish: ((material: THREE.MeshStandardMaterial) => void) | undefined;
    const resolver = {
      acquire: vi.fn(
        () =>
          new Promise<THREE.MeshStandardMaterial>((resolve) => {
            finish = resolve;
          }),
      ),
      release: vi.fn(),
    };
    const set = createResolvedMaterialSet(resolver as unknown as MaterialResolver, {
      progressive: true,
    });
    const ref = 'matgraph:brick';
    const material = set.materialFor('wall', ref) as THREE.MeshStandardMaterial;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), material);
    const preparation = set.prepare([ref]);
    expect(material.map).toBeNull();
    expect(material.vertexColors).toBe(true);
    expect(set.materialFor('roof', ref)).toBe(material);
    const source = new THREE.MeshStandardMaterial({ map: new THREE.Texture(), roughness: 0.4 });
    finish?.(source);
    await preparation;
    expect(mesh.material).toBe(material);
    expect(material.map).toBe(source.map);
    expect(material.roughness).toBe(0.4);
    expect(material.vertexColors).toBe(true);
    expect(material.map?.wrapS).toBe(THREE.RepeatWrapping);
    await set.prepare([ref]);
    expect(resolver.acquire).toHaveBeenCalledTimes(1);
    set.dispose();
    expect(resolver.release).toHaveBeenCalledExactlyOnceWith(source);
    mesh.geometry.dispose();
  });

  it('draws textured glass untinted, with the glass tone standing in until it bakes', async () => {
    let finish: ((material: THREE.MeshStandardMaterial) => void) | undefined;
    const resolver = {
      acquire: vi.fn(
        () =>
          new Promise<THREE.MeshStandardMaterial>((resolve) => {
            finish = resolve;
          }),
      ),
      release: vi.fn(),
    };
    const set = createResolvedMaterialSet(resolver as unknown as MaterialResolver, {
      progressive: true,
    });
    const ref = 'matgraph:window_punched';
    const glass = set.materialFor('window', ref) as THREE.MeshStandardMaterial;
    // Before the bake: the flat window material, colored by the glass vertex tone.
    expect(glass.map).toBeNull();
    expect(glass.vertexColors).toBe(true);
    expect(set.materialFor('window', ref)).toBe(glass);
    const preparation = set.prepare([ref]);
    const source = new THREE.MeshStandardMaterial({ map: new THREE.Texture(), roughness: 0.3 });
    finish?.(source);
    await preparation;
    // After: the same object, now the texture alone; vertex color no longer darkens it.
    expect(glass.map).toBe(source.map);
    expect(glass.vertexColors).toBe(false);
    expect(set.materialFor('window', ref)).toBe(glass);
    // A pane reflects the sky: 16% face on, where an ordinary surface reflects 4%.
    const pane = glass as THREE.MeshPhysicalMaterial;
    expect(pane.isMeshPhysicalMaterial).toBe(true);
    expect(((pane.ior - 1) / (pane.ior + 1)) ** 2).toBeGreaterThan(0.15);
    expect(pane.defines).toMatchObject({ STANDARD: '', PHYSICAL: '' });
    expect(pane.roughness).toBe(0.3);
    // Other slots sharing the ref keep their tint.
    expect((set.materialFor('wall', ref) as THREE.MeshStandardMaterial).vertexColors).toBe(true);
    set.dispose();
  });

  it("tints generated buildings' glass by their vertex tone, leaving authored glass as it is", async () => {
    let finish: ((material: THREE.MeshStandardMaterial) => void) | undefined;
    const resolver = {
      acquire: vi.fn(
        () =>
          new Promise<THREE.MeshStandardMaterial>((resolve) => {
            finish = resolve;
          }),
      ),
      release: vi.fn(),
    };
    const set = createResolvedMaterialSet(resolver as unknown as MaterialResolver, {
      progressive: true,
    });
    const ref = 'matgraph:window_grid';
    const building = set.generatedMaterialFor?.('window', ref) as THREE.MeshPhysicalMaterial;
    const authored = set.materialFor('window', ref) as THREE.MeshPhysicalMaterial;
    expect(building).not.toBe(authored);
    // Before the bake both stand in with the flat glass tone, the vertex color.
    expect(building.vertexColors).toBe(true);
    expect(building.color.r).toBeCloseTo(TEXTURED_SURFACE_MEAN);
    const preparation = set.prepare([ref]);
    finish?.(new THREE.MeshStandardMaterial({ map: new THREE.Texture(), roughness: 0.3 }));
    await preparation;
    // After: the same objects. A building's pane is its texture times its vertex tone over
    // `WINDOW_GLASS`, so the untinted tone draws the texture exactly as the authored glass does.
    expect(set.generatedMaterialFor?.('window', ref)).toBe(building);
    expect(building.map).not.toBeNull();
    expect(building.vertexColors).toBe(true);
    expect(authored.vertexColors).toBe(false);
    const decoded = WINDOW_GLASS.map((c) => (SRGB_TO_LINEAR_BYTE[Math.round(c * 255)] ?? 0) / 255);
    expect(building.color.r * (decoded[0] as number)).toBeCloseTo(authored.color.r, 5);
    expect(building.color.g * (decoded[1] as number)).toBeCloseTo(authored.color.g, 5);
    expect(building.color.b * (decoded[2] as number)).toBeCloseTo(authored.color.b, 5);
    expect([building.color.r, building.color.g, building.color.b]).toEqual([...GLASS_TINT_SCALE]);
    // Only glass differs: other slots are the same shared material either way.
    expect(set.generatedMaterialFor?.('wall', ref)).toBe(set.materialFor('wall', ref));
    expect(set.generatedMaterialFor?.('window', 'palette:#ffffff')).toBe(
      set.materialFor('window', 'palette:#ffffff'),
    );
    set.dispose();
  });

  it('draws mean-colored cells as the generated materials draw tinted ones, through the bake', async () => {
    const finishes = new Map<string, (material: THREE.MeshStandardMaterial) => void>();
    const resolver = {
      acquire: vi.fn(
        (ref: string) =>
          new Promise<THREE.MeshStandardMaterial>((resolve) => {
            finishes.set(ref, resolve);
          }),
      ),
      release: vi.fn(),
    };
    const prepareChange = vi.fn(async () => {});
    const set = createResolvedMaterialSet(resolver as unknown as MaterialResolver, {
      progressive: true,
      prepareChange,
    });
    const brick = 'matgraph:molen.worldgen.material.brick';
    const grid = 'matgraph:molen.worldgen.material.window_grid';
    const wall = set.meanColoredMaterialFor('wall', brick) as THREE.MeshStandardMaterial;
    const pane = set.meanColoredMaterialFor('window', grid) as THREE.MeshPhysicalMaterial;
    // Separate from the materials tinted vertices draw with, and kept.
    expect(wall).not.toBe(set.generatedMaterialFor('wall', brick));
    expect(set.meanColoredMaterialFor('wall', brick)).toBe(wall);
    // Before the bake: the vertex color is the surface's mean, drawn as is.
    expect(wall.map).toBeNull();
    expect(wall.vertexColors).toBe(true);
    expect(wall.color.toArray()).toEqual([1, 1, 1]);
    expect(pane.isMeshPhysicalMaterial).toBe(true);
    expect(pane.color.toArray()).toEqual([1, 1, 1]);
    // Flat colors draw as is too, glass included (its vertex color carries the textured mean).
    for (const slot of ['wall', 'window'] as const)
      expect(
        (set.meanColoredMaterialFor(slot, 'palette:#ffffff') as THREE.MeshStandardMaterial).color.r,
      ).toBe(1);
    const preparation = set.prepare([brick, grid]);
    await vi.waitFor(() => expect(finishes.size).toBe(2));
    for (const finish of finishes.values())
      finish(new THREE.MeshStandardMaterial({ map: new THREE.Texture(), roughness: 0.5 }));
    await preparation;
    // After: the same objects, textured, each texture divided by the mean its vertices carry.
    expect(set.meanColoredMaterialFor('wall', brick)).toBe(wall);
    const tinted = set.generatedMaterialFor('wall', brick) as THREE.MeshStandardMaterial;
    expect(wall.map).toBe(tinted.map);
    expect(wall.roughness).toBe(0.5);
    surfaceMeanFactor('wall', brick).forEach((mean, i) => {
      expect(wall.color.toArray()[i]).toBeCloseTo((tinted.color.toArray()[i] as number) / mean, 6);
    });
    const glass = set.generatedMaterialFor('window', grid) as THREE.MeshPhysicalMaterial;
    expect(pane.map).toBe(glass.map);
    expect(pane.vertexColors).toBe(true);
    surfaceMeanFactor('window', grid).forEach((mean, i) => {
      expect(pane.color.toArray()[i]).toBeCloseTo((glass.color.toArray()[i] as number) / mean, 6);
    });
    // Each variant's upgrade was built before it changed on screen.
    expect(prepareChange).toHaveBeenCalledWith(wall, expect.anything());
    expect(prepareChange).toHaveBeenCalledWith(pane, expect.anything());
    set.dispose();
  });

  it('draws flat glass as bright in a near batch as in a distant one', () => {
    // A distant batch draws every slot on one material at the textured mean, glass included; a
    // near flat window at full strength was half again brighter than the same one further off.
    const near = createVertexColorMaterialSet();
    const far = createVertexColorMaterialSet({ surfaceMean: TEXTURED_SURFACE_MEAN });
    const color = (set: typeof near, slot: 'window' | 'wall') =>
      (set.materialFor(slot, 'palette:#ffffff') as THREE.MeshStandardMaterial).color.r;
    expect(color(near, 'window')).toBe(color(far, 'window'));
    expect(color(near, 'window')).toBe(TEXTURED_SURFACE_MEAN);
    expect(color(near, 'wall')).toBe(1);
    near.dispose?.();
    far.dispose?.();
  });

  it('releases a bake that completes after the viewer is disposed', async () => {
    let finish: ((material: THREE.MeshStandardMaterial) => void) | undefined;
    const resolver = {
      acquire: () =>
        new Promise<THREE.MeshStandardMaterial>((resolve) => {
          finish = resolve;
        }),
      release: vi.fn(),
    };
    const set = createResolvedMaterialSet(resolver as unknown as MaterialResolver, {
      progressive: true,
    });
    const preparation = set.prepare(['matgraph:brick']);
    const placeholder = set.materialFor('wall', 'matgraph:brick') as THREE.MeshStandardMaterial;
    set.dispose();
    const source = new THREE.MeshStandardMaterial({ map: new THREE.Texture() });
    finish?.(source);
    await preparation;
    expect(placeholder.map).toBeNull();
    expect(resolver.release).toHaveBeenCalledExactlyOnceWith(source);
  });

  it('bakes every pack material once with vertex colors and repeat wrapping', async () => {
    const resolver = new MaterialResolver(provider);
    const set = createResolvedMaterialSet(resolver);
    // Landmark-only surfaces are acquired by the model loader, not archstyle traversal.
    const porousRefs = ['metal_perforated_round', 'metal_perforated_square'].map(
      (name) => `matgraph:molen.worldgen.material.${name}`,
    );
    const refs = [...stylePackMaterialRefs(pack), ...porousRefs];
    await Promise.all([set.prepare(refs), set.prepare(refs)]);
    expect(set.failures.size).toBe(0);
    const wall = set.materialFor(
      'wall',
      'matgraph:molen.worldgen.material.siding_lap',
    ) as THREE.MeshStandardMaterial;
    expect(wall.vertexColors).toBe(true);
    expect(wall.map).not.toBeNull();
    expect(wall.map?.wrapS).toBe(THREE.RepeatWrapping);
    expect(wall.map?.wrapT).toBe(THREE.RepeatWrapping);
    expect(wall.map?.generateMipmaps).toBe(true);
    expect(wall.map?.minFilter).toBe(THREE.LinearMipmapLinearFilter);
    expect(set.materialFor('roof', 'matgraph:molen.worldgen.material.siding_lap')).toBe(wall);
    const window = set.materialFor(
      'window',
      'matgraph:molen.worldgen.material.window_punched',
    ) as THREE.MeshStandardMaterial;
    // Satin frames and smooth panes: the roughness varies across the window, so it is a map.
    expect(window.roughnessMap).not.toBeNull();
    // A uniform roughness stays a scalar; the shingle's stepped courses arrive as a normal map.
    const shingle = set.materialFor(
      'roof',
      'matgraph:molen.worldgen.material.shingle_asphalt',
    ) as THREE.MeshStandardMaterial;
    expect(shingle.roughnessMap).toBeNull();
    expect(shingle.roughness).toBe(230 / 255);
    expect(shingle.normalMap).not.toBeNull();
    for (const ref of porousRefs) {
      const screen = set.materialFor('wall', ref) as THREE.MeshStandardMaterial;
      expect(screen.transparent).toBe(true);
      expect(screen.depthWrite).toBe(false);
      expect(screen.alphaTest).toBe(0);
      expect(screen.map?.generateMipmaps).toBe(true);
      expect(screen.map?.minFilter).toBe(THREE.LinearMipmapLinearFilter);
      expect(set.materialFor('trim', ref)).toBe(screen);
    }
    const flat = set.materialFor('trim', 'palette:#ffffff') as THREE.MeshStandardMaterial;
    expect(flat.map).toBeNull();
    expect(flat.vertexColors).toBe(true);
    expect(set.materialFor('trim', 'palette:#ffffff')).toBe(flat);
    const unprepared = set.materialFor('wall', 'matgraph:not.prepared');
    expect(unprepared).toBe(set.materialFor('wall', 'palette:#ffffff'));
    set.dispose();
    expect(wall.map?.image).toBeDefined();
  }, 30_000); // Prepares the whole shared material library, normal and PBR maps included.

  it('records failures instead of throwing and keeps rendering flat', async () => {
    const resolver = new MaterialResolver(undefined);
    const set = createResolvedMaterialSet(resolver);
    await set.prepare(['matgraph:molen.worldgen.material.stucco', 'palette:#ff0000']);
    expect(set.failures.size).toBe(0);
    const material = set.materialFor(
      'wall',
      'matgraph:molen.worldgen.material.stucco',
    ) as THREE.MeshStandardMaterial;
    expect(material.map).toBeNull();
    set.dispose();
  });
});
