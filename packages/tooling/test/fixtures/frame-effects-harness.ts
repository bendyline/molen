import {
  applyEnvironment,
  type BloomSettings,
  type ContactShadowSettings,
  createViewer,
  enableScreenReflections,
  type GradeSettings,
  type LensSettings,
  type ScreenReflectionSettings,
  type Viewer,
} from '@bendyline/molen-client';
import * as THREE from 'three';
import { displayCurve } from '../../../client/src/three/display-curve';
import { screenProgram } from '../../../client/src/three/gl-pass';

export interface FrameEffectsFrame {
  /** Whether the renderer said it could draw effects. */
  available: boolean;
  /** The first WebGL error of the frame, 0 for none. */
  error: number;
  /** Samples the canvas itself has. */
  canvasSamples: number;
  pixels: number[];
}

export interface FrameEffectsOptions {
  occlusion?: boolean;
  bloom?: BloomSettings;
  contact?: ContactShadowSettings;
  grade?: GradeSettings;
  /** `Renderer.setNight`'s darkness. */
  night?: number;
  /** The sun's intensity: 0 leaves sky light alone. */
  sun?: number;
  /** A white pin in front of the back wall, drawn after the effects. */
  pin?: boolean;
  /** Two sheets of leaves, one close behind the other, in front of the back wall. */
  leaves?: boolean;
  /**
   * On the open ground, a third of a meter up: a sheet of paving with nothing under its edges, as a
   * world drapes a taxiway over grass, or a slab with sides.
   */
  laid?: 'sheet' | 'slab';
  /** The ground a dark mirror with no block on it, and a map of the sky that is dull blue. */
  mirror?: boolean;
  reflections?: ScreenReflectionSettings;
  /** In place of the courtyard: a street of houses 300 m away, seen from so many degrees up. */
  street?: number;
  /** The camera lens as well, which draws the effects back into the frame rather than out. */
  lens?: LensSettings;
  /** The renderer's own target from the start, on a canvas without samples. */
  offscreenFrame?: boolean;
}

declare global {
  interface Window {
    frameEffectsQA: (options: FrameEffectsOptions) => Promise<FrameEffectsFrame>;
    /** Largest change of any 8-bit channel, over every curve, from shown to light and back. */
    curveQA: () => Record<string, number>;
  }
}

const WIDTH = 480;
const HEIGHT = 320;

let viewer: Viewer | undefined;

function block(
  color: string,
  [x, y, z]: [number, number, number],
  size: [number, number, number],
): THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color, roughness: 1 }),
  );
  mesh.position.set(x, y + size[1] / 2, z);
  return mesh;
}

/** A sheet of leaves cut out of a texture by alpha to coverage, as the plants' are. */
function sheet(z: number, shift: number): THREE.Mesh {
  const size = 32;
  const data = new Uint8Array(size * size * 4).fill(255);
  for (let i = 0; i < size * size; i++) {
    const off = Math.hypot((i % size) + 0.5 - size / 2, Math.floor(i / size) + 0.5 - size / 2);
    data[i * 4 + 3] = 255 * Math.min(1, Math.max(0, 1.4 - (off / size) * 2.6));
  }
  const map = new THREE.DataTexture(data, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(9, 5);
  map.offset.set(shift, shift);
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 2.5),
    new THREE.MeshStandardMaterial({ map, roughness: 1, alphaTest: 0.5, alphaToCoverage: true }),
  );
  mesh.position.set(0, 4, z);
  return mesh;
}

/**
 * A courtyard: a wall at the back, one along the left that runs away from the eye, open ground with
 * a low block on it, and a small lamp far brighter than anything round it on the right of the back
 * wall. No shadow map: the sun stands behind the eye, and the block's shadow would fall behind it.
 */
window.frameEffectsQA = async ({
  occlusion = false,
  bloom,
  contact,
  grade,
  night = 0,
  sun = 0,
  pin = false,
  leaves = false,
  laid,
  mirror = false,
  reflections,
  street,
  lens,
  offscreenFrame = false,
}) => {
  viewer?.dispose();
  const canvas = document.createElement('canvas');
  document.querySelector('canvas')?.replaceWith(canvas);
  viewer = await createViewer({
    canvas,
    backend: 'webgl',
    width: WIDTH,
    height: HEIGHT,
    antialias: true,
    offscreenFrame,
    preserveDrawingBuffer: true,
    reverseDepthBuffer: true,
  });
  const { renderer } = viewer;
  applyEnvironment(renderer, {
    toneMapping: 'aces',
    exposure: 1.05,
    background: '#8fa8c0',
    ambient: { sky: '#ffffff', ground: '#ffffff', intensity: 1.2 },
    sun: { direction: [0.2, 0.5, 1], intensity: sun, castShadow: false },
  });
  const lamp = block('#000000', [5, 3, -11.4], [0.5, 0.5, 0.2]);
  lamp.material.emissive.set('#ffd9a0');
  lamp.material.emissiveIntensity = 30;
  const ground = block('#9a9a9a', [0, -1, 0], [60, 1, 60]);
  if (mirror) {
    ground.material.color.set('#101010');
    ground.material.roughness = 0.05;
    ground.material.metalness = 0;
    enableScreenReflections(ground.material);
    const around = new THREE.Scene();
    around.background = new THREE.Color('#203050');
    const maps = new THREE.PMREMGenerator(renderer.three);
    ground.material.envMap = maps.fromScene(around).texture;
    maps.dispose();
  }
  renderer.worldRoot.add(
    ground,
    block('#9a9a9a', [0, 0, -12], [24, 9, 1]),
    block('#9a9a9a', [-8, 0, -2], [1, 9, 20]),
    lamp,
  );
  if (!mirror) renderer.worldRoot.add(block('#9a9a9a', [1.2, 0, 1], [1.2, 0.4, 0.4]));
  if (laid !== undefined) {
    const paving = block('#9a9a9a', [3.5, 0, 2.5], [3, 0.33, 2]);
    if (laid === 'sheet') {
      paving.geometry = new THREE.PlaneGeometry(3, 2).rotateX(-Math.PI / 2);
      paving.position.y = 0.33;
    }
    renderer.worldRoot.add(paving);
  }
  if (leaves) renderer.worldRoot.add(sheet(-4, 0), sheet(-4.3, 0.4));
  if (pin) {
    const marker = new THREE.Sprite(new THREE.SpriteMaterial({ color: '#ffffff', fog: false }));
    marker.material.toneMapped = false;
    marker.position.set(5, 3.2, -6);
    renderer.worldRoot.add(marker);
    renderer.drawAfterLens(marker);
  }
  renderer.setCamera({ position: [0, 2.4, 8], lookAt: [0, 2.6, -12] });
  if (street !== undefined) {
    renderer.worldRoot.clear();
    renderer.worldRoot.add(block('#9a9a9a', [0, -1, 0], [4_000, 1, 4_000]));
    for (let i = -8; i <= 8; i++)
      for (const z of [-8, 8]) renderer.worldRoot.add(block('#9a9a9a', [i * 11, 0, z], [8, 8, 8]));
    const up = (street * Math.PI) / 180;
    renderer.setCamera({
      position: [0, 300 * Math.sin(up), 300 * Math.cos(up)],
      lookAt: [0, 0, 0],
    });
  }
  renderer.setAmbientOcclusion(occlusion);
  renderer.setBloom(bloom);
  renderer.setContactShadows(contact);
  renderer.setColorGrade(grade);
  renderer.setScreenReflections(reflections);
  renderer.night.molenNight.value.x = night;
  renderer.setLens(lens);
  renderer.setLensFocus(20, 1);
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
  return {
    available: renderer.frameEffectsAvailable,
    error,
    canvasSamples: gl.getParameter(gl.SAMPLES) as number,
    pixels: Array.from(pixels),
  };
};

window.curveQA = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true });
  if (gl === null) throw new Error('no WebGL 2');
  const found: Record<string, number> = {};
  for (const [name, curve] of [
    ['none', THREE.NoToneMapping],
    ['aces', THREE.ACESFilmicToneMapping],
    ['agx', THREE.AgXToneMapping],
    ['neutral', THREE.NeutralToneMapping],
  ] as const) {
    // Light first, so that the colors tried are ones the curve can show: shown, undone, shown.
    const program = screenProgram(
      gl,
      `#version 300 es
precision highp float;
precision highp int;
${displayCurve(curve)}
out vec4 color;
void main() {
  vec2 at = floor(gl_FragCoord.xy);
  float level = pow(at.x / 255.0, 3.0) * 12.0;
  vec3 light = level * vec3(1.0, mix(0.35, 1.0, at.y / 255.0), mix(1.0, 0.5, at.y / 255.0));
  vec3 shown = shownFrom(light);
  vec3 stored = round(shown * 255.0) / 255.0;
  vec3 again = shownFrom(lightOf(stored));
  color = vec4(abs(again - stored) * 25.5, 1.0);
}`,
    );
    if (program === undefined) {
      found[name] = -1;
      continue;
    }
    gl.useProgram(program);
    gl.uniform1f(gl.getUniformLocation(program, 'toneMappingExposure'), 1.05);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const pixels = new Uint8Array(256 * 256 * 4);
    gl.readPixels(0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    let worst = 0;
    for (let i = 0; i < pixels.length; i++)
      if (i % 4 !== 3) worst = Math.max(worst, pixels[i] as number);
    // Written ten times over: a tenth of a step of 8 bits a unit.
    found[name] = worst / 25.5;
  }
  return found;
};
