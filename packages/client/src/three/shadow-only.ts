// Meshes that only shadow maps draw.
//
// A vehicle's shadow is cast by a few merged shapes in place of its hundred meshes (molen-ambient's
// shadow-caster.ts), and distant traffic's by outlines simpler than the cars (its batches.ts).
// Drawn with neither color nor depth they left the view as it was, but it still drew them: a dozen
// draws and 30,000 triangles for each car parked near the camera.
//
// They stand in a render layer of their own instead. A view's camera is in layer 0 and passes them
// over, as a raycast does. Three tests a caster against the layers of the view's camera on WebGL,
// and of the light's own on WebGPU, so each is given the layer where its maps are drawn.

import type * as THREE from 'three';

/** The render layer of what `castOnly` marks; hosts that use layers leave it free. */
export const SHADOW_ONLY_LAYER = 30;

/**
 * Have `mesh` cast shadows and be drawn nowhere else: by the maps of a molen `Renderer`, whose
 * passes look in its layer, and not by a three renderer of the host's own.
 */
export function castOnly(mesh: THREE.Object3D): void {
  mesh.castShadow = true;
  mesh.layers.set(SHADOW_ONLY_LAYER);
}

/** Whether only shadow maps draw `mesh`: no part of a model for what measures or searches it. */
export function isShadowOnly(mesh: THREE.Object3D): boolean {
  return mesh.layers.isEnabled(SHADOW_ONLY_LAYER);
}

/**
 * WebGL: have `renderer`'s shadow pass draw what is there for it alone. Wraps the pass, and returns
 * what puts it back.
 */
export function installShadowOnly(renderer: THREE.WebGLRenderer): () => void {
  const pass = renderer.shadowMap as unknown as {
    render(lights: THREE.Light[], scene: THREE.Object3D, camera: THREE.Camera): void;
  };
  const render = pass.render;
  // A renderer without a shadow pass of its own (a test double).
  if (typeof render !== 'function') return (): void => {};
  pass.render = (lights, scene, camera): void => {
    const { layers } = camera;
    const { mask } = layers;
    layers.enable(SHADOW_ONLY_LAYER);
    try {
      render.call(pass, lights, scene, camera);
    } finally {
      layers.mask = mask;
    }
  };
  return (): void => {
    pass.render = render;
  };
}

/** WebGPU: the same for `light`'s maps. Its shadow camera then keeps to layer 0 besides. */
export function castFor(light: THREE.Object3D): void {
  const { shadow } = light as THREE.DirectionalLight;
  if (light.castShadow && shadow !== undefined) shadow.camera.layers.enable(SHADOW_ONLY_LAYER);
}
