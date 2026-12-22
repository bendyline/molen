// The sun's near shadow map (WebGL): the innermost of its nested maps, a few tens of meters around
// the camera. The focused map (shadow-focus.ts) covers a street or a neighborhood, 8 to 14 cm a
// texel on foot or at the wheel, and up close the shadow of a railing, a ledge or a branch was lost
// in a texel or two. This one covers what is in front of the viewer at 1 to 2 cm.
//
// It takes every caster the focused map takes, standing or moving, and is drawn every frame: by
// three's own shadow pass, for a light that is not in the scene, handed over with the scene's own.
// It passes through the pruning of render groups with them, so what it draws is what can cast
// into its few tens of meters. sun-shadow.ts reads it and fades it into the focused map.

import * as THREE from 'three';
import { focusDirectionalShadow } from './shadow-focus';
import { HANDOVER, noShadowMap } from './sun-shadow';

export interface NearShadowUniforms {
  /** The near map, or a one-texel stand-in while there is none: never null (see noShadowMap). */
  molenNearShadowMap: { value: THREE.Texture };
  /** Scene position to the near map's coordinates. */
  molenNearShadowMatrix: { value: THREE.Matrix4 };
  /** Strength (0 off), depth bias, normal bias in meters, and where it starts handing over. */
  molenNearShadow: { value: THREE.Vector4 };
}

/**
 * Offset of a lookup along the surface's normal, in texels. Less, and light leaks in behind a
 * ledge from inside the wall (three draws casters' back faces); more, and the ledge's shadow draws
 * back from it by as much, many times over where the sun runs along the wall.
 */
const NORMAL_BIAS = 1;
/** Texels across the near map, as a share of the focused map's: 3072 of 4096, 1536 of 2048. */
export const NEAR_SHADOW_SIZE = 0.75;
/** A map not wanted for this long is let go of, ms: it is 36 MB, and a flight high up may be long. */
const IDLE_MS = 10_000;

export interface NearShadowView {
  /** Toward the sun. */
  direction: THREE.Vector3;
  /** Middle of the near map, scene coordinates. */
  center: THREE.Vector3;
  /** Half-width of the near map, meters. */
  radius: number;
  mapSize: number;
  /** See focusDirectionalShadow. */
  biasAddsTowardLight: boolean;
  worldOrigin: readonly [number, number, number];
}

export interface NearShadowInfo {
  /** Half-width of the map as drawn, meters. */
  radius: number;
  /** Meters one texel of it covers. */
  texel: number;
  /** Times the map has been drawn. */
  draws: number;
}

export function createNearShadowUniforms(): NearShadowUniforms {
  return {
    molenNearShadowMap: { value: noShadowMap('molen:near-shadow-none') },
    molenNearShadowMatrix: { value: new THREE.Matrix4() },
    molenNearShadow: { value: new THREE.Vector4(0, 0, 0, HANDOVER) },
  };
}

/** The near map of one WebGL renderer: its drawing, and the uniforms every lit shader reads. */
export class NearShadow {
  readonly uniforms: NearShadowUniforms = createNearShadowUniforms();
  private readonly none: THREE.Texture = this.uniforms.molenNearShadowMap.value;
  /** Never in the scene: handed to three's shadow pass beside the scene's lights. */
  private readonly light = new THREE.DirectionalLight();
  private readonly lights: THREE.Light[] = [];
  private scene: THREE.Object3D | undefined;
  /** The map is due this frame: a scene drawn twice in a frame draws it once. */
  private pending = false;
  private release: () => void = () => {};
  private draws = 0;
  /** `performance.now()` when a near map was last wanted. */
  private wantedAt = 0;

  /** `renderer`: wrap its shadow pass now; without one, `install` does it later. */
  constructor(renderer?: THREE.WebGLRenderer) {
    this.light.name = 'molen:near-shadow';
    this.light.shadow.autoUpdate = false;
    if (renderer) this.install(renderer);
  }

  /**
   * Wrap `renderer`'s shadow pass, letting go of any pass wrapped before: three makes a new one
   * when a WebGL context is restored.
   */
  install(renderer: THREE.WebGLRenderer): void {
    this.release();
    const shadowMap = renderer.shadowMap as unknown as {
      render(lights: THREE.Light[], scene: THREE.Object3D, camera: THREE.Camera): void;
    };
    const render = shadowMap.render;
    // A renderer without a shadow pass of its own (a test double) has no near map either.
    if (typeof render !== 'function') {
      this.release = (): void => {};
      return;
    }
    shadowMap.render = (lights, scene, camera): void => {
      if (!this.pending || scene !== this.scene) {
        render.call(shadowMap, lights, scene, camera);
        return;
      }
      this.pending = false;
      const all = this.lights;
      all.length = 0;
      // Three goes on using its own list after the pass: the scene's lights, without this one.
      all.push(...lights, this.light);
      this.light.shadow.needsUpdate = true;
      try {
        render.call(shadowMap, all, scene, camera);
      } finally {
        all.length = 0;
      }
      this.publish();
    };
    this.release = (): void => {
      shadowMap.render = render;
    };
  }

  /** The map as last drawn, or `undefined` while there is none. */
  get info(): NearShadowInfo | undefined {
    if (this.uniforms.molenNearShadow.value.x <= 0) return undefined;
    const radius = this.light.shadow.camera.right;
    return { radius, texel: (2 * radius) / this.light.shadow.mapSize.x, draws: this.draws };
  }

  /** Before each frame of `scene`: `view` while the sun casts shadows and a near map is wanted. */
  update(
    scene: THREE.Object3D,
    view: NearShadowView | undefined,
    now: number = performance.now(),
  ): void {
    this.scene = scene;
    this.pending = view !== undefined;
    if (view === undefined) {
      this.uniforms.molenNearShadow.value.x = 0;
      if (this.light.shadow.map !== null && now - this.wantedAt > IDLE_MS) this.disposeMap();
      return;
    }
    this.wantedAt = now;
    const shadow = this.light.shadow;
    if (shadow.mapSize.x !== view.mapSize) {
      // three allocates a light's map once; a new size needs a new one.
      shadow.mapSize.set(view.mapSize, view.mapSize);
      this.disposeMap();
    }
    focusDirectionalShadow(
      this.light,
      view.direction,
      view.center,
      view.radius,
      view.biasAddsTowardLight,
      view.worldOrigin,
    );
  }

  /** The map just drawn, to every lit shader. */
  private publish(): void {
    const shadow = this.light.shadow;
    const depth = shadow.map?.depthTexture;
    const state = this.uniforms.molenNearShadow.value;
    if (depth === null || depth === undefined) {
      state.x = 0;
      return;
    }
    this.draws++;
    const texel = (2 * shadow.camera.right) / shadow.mapSize.x;
    this.uniforms.molenNearShadowMap.value = depth;
    this.uniforms.molenNearShadowMatrix.value.copy(shadow.matrix);
    state.set(1, shadow.bias, texel * NORMAL_BIAS, HANDOVER);
  }

  private disposeMap(): void {
    const map = this.light.shadow.map;
    this.uniforms.molenNearShadowMap.value = this.none;
    this.uniforms.molenNearShadow.value.x = 0;
    if (map === null) return;
    map.depthTexture?.dispose();
    map.dispose();
    this.light.shadow.map = null;
  }

  dispose(): void {
    this.release();
    this.disposeMap();
    this.none.dispose();
    this.light.dispose();
  }
}
