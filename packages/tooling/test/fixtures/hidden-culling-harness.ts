import {
  applyEnvironment,
  createViewer,
  RENDER_BOUNDS,
  RENDER_PARTS,
  RENDER_SOLIDS,
  type RenderParts,
  type RenderSolids,
} from '@bendyline/molen-client';
import * as THREE from 'three';

export interface HiddenCullingFrame {
  /** Draws and triangles of the frame, as three counts them. */
  draws: number;
  triangles: number;
  /** Triangles drawn into the sun's shadow map. */
  shadowTriangles: number;
  /** What the pass says it left out; undefined with it off. */
  hidden: number | undefined;
  coarse: number | undefined;
  /** The street's draw range once the frame is drawn. */
  range: number;
  built: number;
  pixels: number[];
}

declare global {
  interface Window {
    hiddenCullingQA: (cullHidden: boolean) => Promise<HiddenCullingFrame>;
  }
}

const WIDTH = 480;
const HEIGHT = 320;
/** The street: strips across the view, each `CELLS` by `CELLS` quads, and one quad when far off. */
const STRIPS = 12;
const DEPTH = 60;
const CELLS = 50;

function street(): THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> {
  const positions: number[] = [];
  const built: number[] = [];
  const coarse: number[] = [];
  const boxes: number[] = [];
  const starts = [0];
  const coarseStarts = [0];
  for (let strip = 0; strip < STRIPS; strip++) {
    const from = -strip * DEPTH;
    const first = positions.length / 3;
    const side = CELLS + 1;
    for (let j = 0; j <= CELLS; j++)
      for (let i = 0; i <= CELLS; i++)
        positions.push(-200 + (400 * i) / CELLS, 0, from - (DEPTH * j) / CELLS);
    const quad = (into: number[], i: number, j: number, step: number): void => {
      const a = first + j * side + i,
        b = a + step,
        c = a + step * side,
        d = c + step;
      into.push(a, b, d, a, d, c);
    };
    for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) quad(built, i, j, 1);
    quad(coarse, 0, 0, CELLS);
    boxes.push(-200, 0, from - DEPTH, 200, 0, from);
    starts.push(built.length);
    coarseStarts.push(coarse.length);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute(
      positions.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  geometry.setIndex([...built, ...coarse]);
  geometry.setDrawRange(0, built.length);
  const parts: RenderParts = {
    boxes: Float32Array.from(boxes),
    starts: Uint32Array.from(starts),
    levels: [{ error: 0.1, starts: Uint32Array.from(coarseStarts, (at) => built.length + at) }],
  };
  geometry.userData[RENDER_PARTS] = parts;
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: '#8f8c86' }));
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

function block(
  color: string,
  [x, y, z]: [number, number, number],
  size: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color }),
  );
  mesh.position.set(x, y + size[1] / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** A street with a house in it, seen from the kerb, and a yard full of sheds behind the house. */
window.hiddenCullingQA = async (cullHidden) => {
  const canvas = document.createElement('canvas');
  document.querySelector('canvas')?.replaceWith(canvas);
  const viewer = await createViewer({
    canvas,
    backend: 'webgl',
    width: WIDTH,
    height: HEIGHT,
    antialias: false,
    preserveDrawingBuffer: true,
    cullHidden,
  });
  const { renderer } = viewer;
  applyEnvironment(renderer, {
    toneMapping: 'none',
    shadows: 'low',
    sun: { direction: [-1, 0.6, -0.25], intensity: 2, castShadow: true },
  });
  const group = renderer.createRenderGroup();
  const ground = street();
  // The land a street lies on, as in a tile: where a coarser part meets one as built, a hairline
  // between them can show what is under it.
  const land = new THREE.Mesh(
    new THREE.PlaneGeometry(2000, 2000).rotateX(-Math.PI / 2).translate(0, -0.02, 0),
    ground.material,
  );
  land.receiveShadow = true;
  const house = block('#b06a4a', [0, 0, -16], [16, 10, 8]);
  const solids: RenderSolids = {
    data: Float32Array.of(0, 10, 0, 0, -16, 9, 1, -8, -20, 8, -20, 8, -12, -8, -12),
    starts: Uint32Array.of(0, 15),
  };
  house.userData[RENDER_SOLIDS] = solids;
  // The solid is stated in the world here; the house's own frame stands at its foot's middle.
  house.geometry.translate(house.position.x, house.position.y, house.position.z);
  house.position.set(0, 0, 0);
  group.add(land, ground, house);
  for (let i = 0; i < 24; i++)
    group.add(block('#4a7ab0', [-3 + (i % 4) * 2, 0, -24 - Math.floor(i / 4) * 4], [1, 5, 1]));
  // In plain sight beside the house.
  group.add(block('#4ab06a', [24, 0, -26], [2, 4, 2]));
  group.userData[RENDER_BOUNDS] = new THREE.Box3(
    new THREE.Vector3(-1000, -1, -1000),
    new THREE.Vector3(1000, 12, 1000),
  );
  renderer.worldRoot.add(group);
  renderer.setCamera({ position: [0, 1.7, 0], lookAt: [2, 2.2, -20] });
  // A solid hides nothing until it has stood a while.
  const until = performance.now() + 900;
  while (performance.now() < until) {
    renderer.render();
    await new Promise((done) => requestAnimationFrame(done));
  }
  // Three draws a shadow map's casters without a scene.
  const three = renderer.three as THREE.WebGLRenderer;
  const draw = three.renderBufferDirect;
  let shadowTriangles = 0;
  three.renderBufferDirect = function (camera, scene, geometry, ...rest) {
    if ((scene as THREE.Scene | null) === null)
      shadowTriangles +=
        Math.min(geometry.index?.count ?? 0, geometry.drawRange.start + geometry.drawRange.count) /
        3;
    draw.call(this, camera, scene, geometry, ...rest);
  };
  renderer.scene.traverse((object) => {
    const light = object as THREE.DirectionalLight;
    if (light.isDirectionalLight && light.castShadow) light.shadow.needsUpdate = true;
  });
  renderer.render();
  three.renderBufferDirect = draw;
  const gl = canvas.getContext('webgl2') as WebGL2RenderingContext;
  const pixels = new Uint8Array(WIDTH * HEIGHT * 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.readPixels(0, 0, WIDTH, HEIGHT, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  const { drawCalls, triangles } = renderer.stats();
  const info = renderer.hiddenCullingInfo;
  return {
    draws: drawCalls,
    triangles,
    shadowTriangles,
    hidden: info?.hidden,
    coarse: info?.coarse,
    range: ground.geometry.drawRange.count,
    built: STRIPS * CELLS * CELLS * 6,
    pixels: Array.from(pixels),
  };
};
