// Shadow maps that hold depth and nothing else (WebGL).
//
// Three gives every shadow map a render target: the depth texture the shaders compare against, and
// an RGBA color texture beside it that nothing reads (its PCF lookup stopped packing depth into
// color in r182). The color is as large as the depth, 64 MB for the sun's 4096-texel map, and is
// cleared and written back to memory each time the map is drawn. Here the target is made before
// three needs one, from a framebuffer of our own with the depth texture alone.
//
// Three takes the framebuffer as it takes WebXR's (`setRenderTargetFramebuffer`, also used by
// depth-target.ts), draws the map into it with its own shadow pass, and hands the same depth
// texture to the shaders. What three does when it makes a map, and so is done here instead: the
// comparison and filter of the depth texture, the size the device allows, and telling the light's
// camera which way the depth buffer runs. What it does when it lets one go: a target whose
// framebuffer it did not make is not freed by three, so the target's 'dispose' frees it here.
//
// Left to three: point lights (a cube map), and the variance and basic shadow types, which read
// other textures.

import * as THREE from 'three';

/** Three r184-r186, where the types leave this out. */
type ShadowRenderer = THREE.WebGLRenderer & {
  setRenderTargetFramebuffer(target: THREE.WebGLRenderTarget, framebuffer: WebGLFramebuffer): void;
};

type ShadowPass = {
  type?: THREE.ShadowMapType;
  enabled?: boolean;
  render(lights: THREE.Light[], scene: THREE.Object3D, camera: THREE.Camera): void;
};

type CastingLight = THREE.Light & {
  isPointLight?: boolean;
  shadow?: THREE.LightShadow & { camera: THREE.Camera & { _reversedDepth?: boolean } };
};

/** The context each depth-only map was made in: a restored context knows none of them. */
const madeIn = new WeakMap<THREE.WebGLRenderTarget, object>();

/** Whether `map` holds depth alone (made here), for tests and memory counts. */
export function isDepthOnlyShadowMap(map: THREE.WebGLRenderTarget | null | undefined): boolean {
  return map !== null && map !== undefined && madeIn.has(map);
}

/** A depth-only shadow map of `size` texels, or `undefined` where the context refuses one. */
function depthOnlyMap(
  renderer: ShadowRenderer,
  gl: WebGL2RenderingContext,
  size: number,
  name: string,
  reversed: boolean,
): THREE.WebGLRenderTarget | undefined {
  // As three's own (WebGLShadowMap.render): 24-bit depth, compared in hardware, four texels a tap.
  const depth = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
  depth.name = `${name}.shadowMap`;
  depth.format = THREE.DepthFormat;
  depth.compareFunction = reversed ? THREE.GreaterEqualCompare : THREE.LessEqualCompare;
  depth.minFilter = THREE.LinearFilter;
  depth.magFilter = THREE.LinearFilter;
  // Three allocates a texture for the shaders to read only once it has a version.
  depth.needsUpdate = true;
  renderer.initTexture(depth);
  const texture = (renderer.properties.get(depth) as { __webglTexture?: WebGLTexture })
    .__webglTexture;
  const framebuffer = texture === undefined ? null : gl.createFramebuffer();
  if (texture === undefined || framebuffer === null) {
    depth.dispose();
    return undefined;
  }
  const state = renderer.state;
  state.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  state.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (!complete) {
    gl.deleteFramebuffer(framebuffer);
    depth.dispose();
    return undefined;
  }
  // Three allocates nothing for it. Its color texture is an empty name three asks the format of.
  const target = new THREE.WebGLRenderTarget(size, size);
  target.texture.name = `${name}.shadowMapUnused`;
  target.depthTexture = depth;
  renderer.setRenderTargetFramebuffer(target, framebuffer);
  target.addEventListener('dispose', function free(): void {
    target.removeEventListener('dispose', free);
    depth.dispose();
    renderer.properties.remove(target);
    // A framebuffer of a lost context is gone with it; deleting it then does nothing.
    gl.deleteFramebuffer(framebuffer);
  });
  return target;
}

/**
 * Have `renderer`'s shadow pass draw into depth-only maps. Call before anything else wraps the pass
 * (and again for the new pass three makes when a context is restored), so that every light any
 * wrapper hands it gets one. A renderer without a context of its own (a test double), or one that
 * refuses a framebuffer without color, keeps three's maps.
 */
export function installDepthOnlyShadowMaps(renderer: THREE.WebGLRenderer): void {
  const pass = renderer.shadowMap as unknown as ShadowPass;
  const render = pass.render;
  const three = renderer as ShadowRenderer;
  if (
    typeof render !== 'function' ||
    typeof three.getContext !== 'function' ||
    typeof three.setRenderTargetFramebuffer !== 'function' ||
    typeof three.initTexture !== 'function' ||
    typeof three.properties?.get !== 'function'
  )
    return;
  let refused = false;
  // Three makes new properties with each context: they tell a map of the last one from this one's.
  const context = three.properties;
  pass.render = (lights, scene, camera): void => {
    // Three swaps the deprecated soft type for PCF as it draws.
    const compared = pass.type === THREE.PCFShadowMap || pass.type === THREE.PCFSoftShadowMap;
    if (!refused && compared && pass.enabled !== false)
      for (const light of lights as CastingLight[]) {
        const shadow = light.shadow;
        if (shadow === undefined || light.isPointLight === true) continue;
        if (!shadow.autoUpdate && !shadow.needsUpdate) continue;
        const previous = shadow.map as THREE.WebGLRenderTarget | null;
        if (previous !== null) {
          const made = madeIn.get(previous);
          if (made === undefined || made === context) continue;
          previous.dispose();
          shadow.map = null;
        }
        const gl = three.getContext() as WebGL2RenderingContext;
        if (gl.isContextLost()) continue;
        const reversed = three.state.buffers.depth.getReversed();
        const size = Math.min(shadow.mapSize.x, three.capabilities.maxTextureSize);
        const map = depthOnlyMap(three, gl, size, light.name, reversed);
        if (map === undefined) {
          refused = true;
          break;
        }
        madeIn.set(map, context);
        shadow.map = map;
        shadow.camera._reversedDepth = reversed;
        (shadow.camera as THREE.OrthographicCamera).updateProjectionMatrix();
      }
    render.call(pass, lights, scene, camera);
  };
}
