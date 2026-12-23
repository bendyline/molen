import { applyEnvironment, createViewer, SMALL_CASTER, type Viewer } from '@bendyline/molen-client';
import * as THREE from 'three';

export interface SunShadowOptions {
  /** The finer map in front of the camera. */
  near?: boolean;
  /** Reversed depth, which turns every map's comparison round. Default on, as Earth draws. */
  reversed?: boolean;
  /** Two posts in one batch, which casts nothing itself: marked as small casters, or not. */
  posts?: 'marked' | 'plain';
  /** A plate 40 m up, whose shadow's edge runs away from the eye over the ground at the right. */
  plate?: boolean;
  /** `Renderer.setShadowSoftness`. */
  soft?: number;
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
  /** Posts copied for the near map and for the focused one. */
  posts: [near: number, focused: number];
  /** Objects at the top of the scene before and after the frame. */
  scene: [before: number, after: number];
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

/** A post in front of the wall, and one 30 m behind it at the left, past what the near map takes in. */
function twoPosts(marked: boolean): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: '#404040', roughness: 1 }),
    2,
  );
  const matrix = new THREE.Matrix4();
  mesh.setMatrixAt(0, matrix.makeScale(0.15, 2.4, 0.15).setPosition(1, 1.2, -0.5));
  mesh.setMatrixAt(1, matrix.makeScale(0.8, 5, 0.8).setPosition(-15, 2.5, -30));
  if (marked) mesh.userData[SMALL_CASTER] = true;
  return mesh;
}

/**
 * A pale wall with a 15 cm ledge, and the sun almost along it, which draws the ledge's shadow out
 * to 1.9 m; dark ground in front, with a rail 3 cm thick over it at the left and, at the right, the
 * shadow of a tall slab running away from the eye past the near map's edge.
 */
window.sunShadowQA = async ({ near = true, reversed = true, posts, plate = false, soft = 0 }) => {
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
  if (plate) renderer.worldRoot.add(block('#404040', [19, 40, 2], [8, 0.5, 14]));
  renderer.setShadowSoftness(soft);
  // Looked for in render groups, as a streamed world's tiles are.
  if (posts !== undefined) {
    const tile = renderer.createRenderGroup().add(twoPosts(posts === 'marked'));
    renderer.worldRoot.add(tile);
  }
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
  const before = renderer.scene.children.length;
  renderer.render();
  const after = renderer.scene.children.length;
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
  const small = renderer.smallCastersInfo;
  return {
    error,
    ...(nearInfo !== undefined ? { nearTexel: nearInfo.texel } : {}),
    ...(texel !== undefined ? { texel } : {}),
    depthOnly,
    posts: [small?.near.instances ?? 0, small?.street.instances ?? 0],
    scene: [before, after],
    pixels: Array.from(pixels),
  };
};
