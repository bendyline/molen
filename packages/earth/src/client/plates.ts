/**
 * Regional number plates on the vehicles the Earth view draws with full models: each car's plate
 * holders (`vehicle.visual.plates`) carry its region's plate design (a Washington plate in
 * Seattle), with a serial drawn from the car's seed, so a car reads the same each time it is
 * drawn. Models carry blank holders only; without plate content they stay blank.
 *
 * A car's plates are one object of two draws (faces, then letters from the shared glyph atlas,
 * with the storefront signs' material), built when the car takes its model and kept while it
 * keeps it. Letters stop drawing once too small to read. A plate on a tailgate (a holder given in
 * a moving node's frame) follows the tailgate: while it is open its few vertices are moved, so a
 * hatchback still costs two draws. A tailgate broken off in a crash takes its plate with it as it
 * flies (`VehicleVisual.drawnAs`), and once its debris is gone the plate is drawn nowhere.
 *
 * Related: worldgen-earth's plates.ts (designs and serials), worldgen's plate-mesh.ts, the client's
 * `VehicleVisual.attach`, packages/entities/scripts/plate-mounts.mjs (where holders come from).
 */
import type { VehicleVisual } from '@bendyline/molen-client/vehicles';
import type { GlyphAtlasSet } from '@bendyline/molen-materials/text';
import type { VehiclePlateMount } from '@bendyline/molen-schema';
import { createSignMeshObject, type ScreenSpaceLodPolicy } from '@bendyline/molen-worldgen/client';
import {
  buildPlateMesh,
  type PlateHolder,
  type PlatePlacement,
} from '@bendyline/molen-worldgen/kernel';
import type { PlateLibrary } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';

export interface EarthPlatesOptions {
  library: PlateLibrary;
  /** The glyph atlas the sign material's texture holds. */
  glyphs: GlyphAtlasSet;
  /** The storefront signs' material (`createSignMaterialAsync`): faces with it, letters its twin. */
  material: THREE.Material;
  /** The region id at a world point (`EarthRoadSigns.regionAt`); absent, every car the fallback. */
  regionAt?: (x: number, z: number) => string | undefined;
  /** The viewport the letters' size on screen is measured against; absent, letters always draw. */
  policy?: ScreenSpaceLodPolicy;
}

/** The car a visual is: what its serial is drawn from and where it is. */
export interface EarthPlateSubject {
  /** A traffic car's agent seed (kept when a walker takes it), else its entity id. */
  seed: number | string;
  /** World position, for the region. */
  x: number;
  z: number;
}

export interface EarthPlatesStats {
  /** Vehicles carrying plates now. */
  dressed: number;
  vertices: number;
  triangles: number;
}

export interface EarthPlates {
  /**
   * Put plates on a visual's holders (call when the car takes its model, before any reading poses
   * it). Again with the same design and serial does nothing; with others it replaces them.
   * Without holders it takes any plates off.
   */
  dress(
    visual: VehicleVisual,
    mounts: readonly VehiclePlateMount[] | undefined,
    subject: EarthPlateSubject,
  ): void;
  /** Take a visual's plates off and free them. */
  undress(visual: VehicleVisual): void;
  stats(): EarthPlatesStats;
  /** Take every plate off. */
  dispose(): void;
}

/** A plate on a moving node: the vertices that follow it and where they stand at rest. */
interface Follower {
  node: THREE.Object3D;
  /** The node's frame in the model's at rest, inverted. */
  restInverse: THREE.Matrix4;
  start: number;
  rest: Float32Array;
  /** The node frame the vertices were last moved to. */
  applied: THREE.Matrix4;
}

interface Dressed {
  key: string;
  object: THREE.Object3D;
  detach: () => void;
  geometries: Set<THREE.BufferGeometry>;
  vertices: number;
  triangles: number;
}

/**
 * How far a tailgate swings a plate from where it stands shut, meters (for culling bounds); also
 * the margin round a plate flying off on a broken tailgate, which moves less than this a frame.
 */
const TAILGATE_REACH = 1.5;

const scratch = new THREE.Matrix4();
const step = new THREE.Matrix4();
const point = new THREE.Vector3();

/** A node's transform in its parent's frame: its own matrix where it keeps one (debris). */
function localOf(node: THREE.Object3D, out: THREE.Matrix4): THREE.Matrix4 {
  return node.matrixAutoUpdate
    ? out.compose(node.position, node.quaternion, node.scale)
    : out.copy(node.matrix);
}

/** A node's frame in `root`'s, from the nodes' own transforms (fresh before any render). */
function frameIn(node: THREE.Object3D, root: THREE.Object3D, out: THREE.Matrix4): THREE.Matrix4 {
  localOf(node, out);
  for (let parent = node.parent; parent && parent !== root; parent = parent.parent)
    out.premultiply(localOf(parent, step));
  return out;
}

/** A mount in the model's frame, and the node it moves with (if any). */
function holderOf(
  mount: VehiclePlateMount,
  root: THREE.Object3D,
): { holder: PlateHolder; node?: THREE.Object3D; frame?: THREE.Matrix4 } | undefined {
  const holder: PlateHolder = {
    end: mount.end,
    at: [mount.at[0], mount.at[1], mount.at[2]],
    pitch: mount.pitch,
    size: [mount.size[0], mount.size[1]],
  };
  if (mount.node === undefined) return { holder };
  const node = root.getObjectByName(mount.node);
  if (node === undefined) return undefined;
  const frame = frameIn(node, root, new THREE.Matrix4());
  const sign = mount.end === 'front' ? 1 : -1;
  const at = new THREE.Vector3(...holder.at).applyMatrix4(frame);
  const normal = new THREE.Vector3(
    0,
    Math.sin(mount.pitch),
    sign * Math.cos(mount.pitch),
  ).transformDirection(frame);
  return {
    holder: { ...holder, at: [at.x, at.y, at.z], pitch: Math.atan2(normal.y, sign * normal.z) },
    node,
    frame,
  };
}

export function createEarthPlates(options: EarthPlatesOptions): EarthPlates {
  const dressed = new Map<VehicleVisual, Dressed>();
  const free = (entry: Dressed): void => {
    for (const geometry of entry.geometries) geometry.dispose();
  };
  const undress = (visual: VehicleVisual): void => {
    const entry = dressed.get(visual);
    if (entry === undefined) return;
    dressed.delete(visual);
    entry.detach();
    free(entry);
  };
  return {
    dress(visual, mounts, subject) {
      if (mounts === undefined || mounts.length === 0) {
        undress(visual);
        return;
      }
      const region = options.regionAt?.(subject.x, subject.z);
      const plates = options.library.plates(region, subject.seed);
      const key = `${plates.design}|${plates.serial}`;
      if (dressed.get(visual)?.key === key) return;
      undress(visual);
      const root = visual.object;
      const placements: PlatePlacement[] = [];
      const moving: Array<{ index: number; node: THREE.Object3D; frame: THREE.Matrix4 }> = [];
      for (const mount of mounts) {
        const art = mount.end === 'front' ? plates.front : plates.rear;
        if (art === undefined) continue;
        const found = holderOf(mount, root);
        if (found === undefined) continue;
        if (found.node !== undefined && found.frame !== undefined)
          moving.push({ index: placements.length, node: found.node, frame: found.frame });
        placements.push({ holder: found.holder, art, serial: plates.serial });
      }
      const built = placements.length > 0 ? buildPlateMesh(placements, options.glyphs) : undefined;
      if (built === undefined) return;
      const { mesh, ranges } = built;
      const object = createSignMeshObject(mesh, options.material, options.policy, 'earth:plates');
      const geometries = new Set<THREE.BufferGeometry>();
      const followers: Follower[] = [];
      for (const { index, node, frame } of moving) {
        const [start, count] = ranges[index] as [number, number];
        if (count === 0) continue;
        followers.push({
          node,
          restInverse: frame.clone().invert(),
          start,
          rest: mesh.positions.slice(start * 3, (start + count) * 3),
          applied: frame.clone(),
        });
      }
      object.traverse((node) => {
        const drawn = node as THREE.Mesh;
        if (!drawn.isMesh) return;
        geometries.add(drawn.geometry);
        drawn.userData.walkIgnore = true;
        drawn.userData.earthPlates = true;
        if (followers.length === 0) return;
        // An open tailgate carries its plate outside the shut car's bounds.
        drawn.geometry.boundingSphere?.set(
          drawn.geometry.boundingSphere.center,
          drawn.geometry.boundingSphere.radius + TAILGATE_REACH,
        );
        drawn.onBeforeRender = () => {
          const position = drawn.geometry.getAttribute('position') as THREE.BufferAttribute;
          let moved = false;
          for (const follower of followers) {
            // On the tailgate, or on its debris once broken off; with that gone too, all its
            // vertices at one point (no triangle left to draw).
            const carrier = visual.drawnAs(follower.node);
            if (carrier === undefined) scratch.makeScale(0, 0, 0);
            else frameIn(carrier, root, scratch);
            if (scratch.equals(follower.applied)) continue;
            follower.applied.copy(scratch);
            step.multiplyMatrices(scratch, follower.restInverse);
            const { rest, start } = follower;
            for (let i = 0; i < rest.length; i += 3) {
              point.set(rest[i] as number, rest[i + 1] as number, rest[i + 2] as number);
              point.applyMatrix4(step);
              position.setXYZ(start + i / 3, point.x, point.y, point.z);
            }
            moved = true;
          }
          if (!moved) return;
          position.needsUpdate = true;
          // Bounds round where the plates are now (all levels share the positions): debris
          // carries a plate far past the shut car's.
          for (const geometry of geometries) {
            geometry.computeBoundingSphere();
            if (geometry.boundingSphere) geometry.boundingSphere.radius += TAILGATE_REACH;
          }
        };
      });
      const entry: Dressed = {
        key,
        object,
        detach: () => {},
        geometries,
        vertices: mesh.positions.length / 3,
        triangles: mesh.indices.length / 3,
      };
      entry.detach = visual.attach(object, () => {
        // The visual was disposed with its plates on.
        if (dressed.get(visual) === entry) dressed.delete(visual);
        free(entry);
      });
      dressed.set(visual, entry);
    },
    undress,
    stats() {
      let vertices = 0,
        triangles = 0;
      for (const entry of dressed.values()) {
        vertices += entry.vertices;
        triangles += entry.triangles;
      }
      return { dressed: dressed.size, vertices, triangles };
    },
    dispose() {
      for (const visual of [...dressed.keys()]) undress(visual);
    },
  };
}
