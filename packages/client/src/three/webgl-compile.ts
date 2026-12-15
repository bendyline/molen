/**
 * Three's `WebGLRenderer.compileAsync`, for a view that may go away while it compiles.
 *
 * Three builds the programs, then polls each material's `currentProgram.isReady()` every 10 ms
 * until all have linked. A material disposed meanwhile (an aircraft's instrument dials or a
 * vehicle console's parts when the player gets out, a repaint that swaps them) loses its
 * renderer properties, so the next poll reads `isReady` of undefined and throws from a timer:
 * an uncaught page error the host never sees coming (about once per run of the Qualla World's
 * suite, on getting out of an aircraft). Here a material whose program is gone, or released, is
 * simply done: nothing will draw with it.
 *
 * Used by the small WebGL renderers that draw a vehicle's own instruments
 * (`aircraft-instruments.ts`, `console/strip.ts`). The main renderer waits on its programs
 * itself (`ThreeRenderer.compileWebGl`, which already counts a released program as linked).
 */

import type * as THREE from 'three';

/** The part of a program three keeps per material that this reads. */
interface ProgramHandle {
  /** Set to undefined when three releases the program. */
  program?: unknown;
  isReady(): boolean;
}

/** The part of a `WebGLRenderer` this reads (a structural type, so a test can stand one in). */
export interface CompilingWebGlRenderer {
  compile(
    scene: THREE.Object3D,
    camera: THREE.Camera,
    targetScene?: THREE.Scene | null,
  ): Set<THREE.Material>;
  properties: { get(object: object): unknown };
  extensions: { get(name: string): unknown };
}

/** How often linking is asked about, ms (three's own interval). */
const POLL_MS = 10;

/**
 * Build `scene`'s programs for `camera` now and resolve once each has linked, or its material
 * was disposed or its program released meanwhile. Never rejects.
 */
export function compileWebGlAsync(
  renderer: CompilingWebGlRenderer,
  scene: THREE.Object3D,
  camera: THREE.Camera,
  targetScene: THREE.Scene | null = null,
): Promise<void> {
  const materials = renderer.compile(scene, camera, targetScene);
  return new Promise<void>((resolve) => {
    const check = (): void => {
      for (const material of materials) {
        const program = (
          renderer.properties.get(material) as { currentProgram?: ProgramHandle } | undefined
        )?.currentProgram;
        if (program === undefined || program.program === undefined || program.isReady())
          materials.delete(material);
      }
      if (materials.size === 0) resolve();
      else setTimeout(check, POLL_MS);
    };
    // Without parallel compilation the link happens on first use: ask after a tick, as three does.
    if (renderer.extensions.get('KHR_parallel_shader_compile') !== null) check();
    else setTimeout(check, POLL_MS);
  });
}
