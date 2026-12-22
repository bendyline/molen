import { applyEnvironment, createViewer, type Viewer } from '@bendyline/molen-client';
import * as THREE from 'three';

export interface SunShadowOptions {
  /** The finer map in front of the camera. */
  near?: boolean;
  /** Reversed depth, which turns every map's comparison round. Default on, as Earth draws. */
  reversed?: boolean;
}

export interface SunShadowFrame {
  /** The first WebGL error of the frame, 0 for none. */
  error: number;
  /** Meters a texel of the near map, while it is drawn. */
  nearTexel?: number;
  /** Meters a texel of the focused map. */
  texel?: number;
  /** Whether the sun's own map holds depth and no color. */
  depthOnly: boolean;
  pixels: number[];
}

declare global {
  interface Window {
    sunShadowQA: (options: SunShadowOptions) => Promise<SunShadowFrame>;
  }
}

const WIDTH = 640;
const HEIGHT = 400;

let viewer: Viewer | undefined;

function block(
  color: string,
  [x, y, z]: [number, number, number],
  size: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color, roughness: 1 }),
  );
  mesh.position.set(x, y + size[1] / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * A pale wall with a 15 cm ledge, and the sun almost along it, which draws the ledge's shadow out
 * to 1.9 m; dark ground in front, with a rail 3 cm thick over it at the left and, at the right, the
 * shadow of a tall slab running away from the eye past the near map's edge.
 */
window.sunShadowQA = async ({ near = true, reversed = true }) => {
  viewer?.dispose();
  const canvas = document.createElement('canvas');
  document.querySelector('canvas')?.replaceWith(canvas);
  viewer = await createViewer({
    canvas,
    backend: 'webgl',
    width: WIDTH,
    height: HEIGHT,
    antialias: true,
    preserveDrawingBuffer: true,
    reverseDepthBuffer: reversed,
  });
  const { renderer } = viewer;
  applyEnvironment(renderer, {
    toneMapping: 'none',
    background: '#8fa8c0',
    ambient: { sky: '#ffffff', ground: '#ffffff', intensity: 0.2 },
    shadows: 'medium',
    sun: { direction: [0.35, 1, 0.08], intensity: 24, castShadow: true },
  });
  renderer.worldRoot.add(
    block('#1c1c1c', [0, -1, 0], [120, 1, 120]),
    block('#b0b0b0', [0, 0, -6], [8, 5, 1]),
    block('#404040', [0, 3.6, -5.425], [8, 0.2, 0.15]),
    block('#404040', [-2, 0.7, 0.5], [3, 0.03, 0.03]),
    block('#404040', [6.5, 0, -14], [0.5, 5, 24]),
  );
  renderer.setShadowQuality('medium');
  renderer.setShadowFocus({
    center: [0, 0, 0],
    radius: 40,
    ...(near ? { near: { center: [0, 0, -2], radius: 10 } } : {}),
  });
  renderer.setCamera({ position: [0, 2.4, 6], lookAt: [0.6, 1.7, -6] });
  const gl = canvas.getContext('webgl2') as WebGL2RenderingContext;
  for (let i = 0; i < 3; i++) {
    renderer.render();
    await new Promise((done) => requestAnimationFrame(done));
  }
  renderer.render();
  const error = gl.getError();
  const pixels = new Uint8Array(WIDTH * HEIGHT * 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.readPixels(0, 0, WIDTH, HEIGHT, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  let map: THREE.WebGLRenderTarget | null | undefined;
  renderer.scene.traverse((object) => {
    if (object instanceof THREE.DirectionalLight && object.castShadow) map = object.shadow.map;
  });
  // Three allocates the color texture of a map it makes itself.
  const three = renderer.three as THREE.WebGLRenderer;
  const depthOnly =
    map !== null &&
    map !== undefined &&
    (three.properties.get(map.texture) as { __webglTexture?: unknown }).__webglTexture ===
      undefined;
  const nearInfo = renderer.nearShadowInfo;
  const texel = renderer.shadowTexelSize;
  return {
    error,
    ...(nearInfo !== undefined ? { nearTexel: nearInfo.texel } : {}),
    ...(texel !== undefined ? { texel } : {}),
    depthOnly,
    pixels: Array.from(pixels),
  };
};
