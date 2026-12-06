// molen's own generated buildings through the mirror, with no change to the code that makes
// them: the worldgen kernel generates a street, the worldgen client wraps it in three.js objects
// exactly as the Earth view does, and the engine draws it. The picture is kept as
// `.artifacts/gpu/worldgen.png`.
import {
  buffersToObject3D,
  createBuildingDetailLod,
  createVertexColorMaterialSet,
} from '@bendyline/molen-worldgen/client';
import { type BuildingRequest, generateWorldgenBatch } from '@bendyline/molen-worldgen/kernel';
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  type InterleavedBufferAttribute,
  type Mesh,
  MeshStandardMaterial,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Mesh as ThreeMesh,
} from 'three';
import { expect, test } from 'vitest';
// The worldgen package's own test style pack: two small styles, no model or texture files.
import { createTestPack } from '../../worldgen/test/helpers/pack.js';
import { SHAPES } from '../../worldgen/test/helpers/shapes.js';
import { SceneMirror } from '../src/index.js';
import { type Shot, shoot, shotTool } from './engine.js';

const SIZE = { width: 1280, height: 720 };
const pack = await createTestPack();

function street(): BuildingRequest[] {
  const names = Object.keys(SHAPES);
  const requests: BuildingRequest[] = [];
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 9; column++) {
      const index = row * 9 + column;
      const shape = SHAPES[names[index % names.length] as string] as [number, number][];
      requests.push({
        identity: `gpu-street:${index}`,
        labels: index % 3 === 0 ? ['building'] : ['house'],
        outline: shape.map(([x, z]): [number, number] => [
          x + column * 26 - 110,
          z + row * 30 - 60,
        ]),
        ...(index % 5 === 0 ? { levels: 3 } : {}),
      });
    }
  }
  return requests;
}

function stage(buildings: Object3D): { scene: Scene; camera: PerspectiveCamera } {
  const scene = new Scene();
  const sky = new Color('#9fc4df');
  scene.background = sky;
  scene.fog = new Fog(sky, 150, 700);
  const sun = new DirectionalLight('#fff1d6', 3.2);
  sun.position.set(-80, 120, 100);
  scene.add(sun, sun.target, new HemisphereLight('#bcd7f2', '#6b6f5d', 1.4));
  const ground = new ThreeMesh(
    new PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2),
    new MeshStandardMaterial({ color: '#7d8f68', roughness: 1 }),
  );
  scene.add(ground, buildings);
  const camera = new PerspectiveCamera(42, SIZE.width / SIZE.height, 1, 2000);
  camera.position.set(-118, 44, 96);
  camera.lookAt(-20, 2, 4);
  return { scene, camera };
}

function draw(buildings: Object3D, name: string, keep = false): Shot {
  const { scene, camera } = stage(buildings);
  const mirror = new SceneMirror({ toneMapping: ACESFilmicToneMapping, onWarning: () => {} });
  return shoot([mirror.sync(scene, camera, SIZE)], name, keep);
}

test.skipIf(!shotTool)(
  'a generated street draws the same from plain buffers and from packed cells',
  () => {
    const batch = generateWorldgenBatch({ buildings: street(), pack });
    const buffers = batch.buildings;
    if (!buffers) throw new Error('the batch made no buildings');
    // A few of the test outlines are too small for either style and are left out.
    expect(batch.stats.buildingsRendered).toBeGreaterThan(24);

    // One mesh of float attributes with a material per slot, as worldgen uploads a batch.
    const plain = draw(
      buffersToObject3D(buffers, createVertexColorMaterialSet()),
      'worldgen-plain',
    );

    // The Earth view's form: cells of 16-bit positions and 8-bit normals and colors in shared
    // interleaved buffers, each cell a level-of-detail object choosing among index ranges.
    const cells = createBuildingDetailLod(
      buffers,
      createVertexColorMaterialSet(),
      new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
      { viewportHeight: SIZE.height, maxPixelError: 2 },
    );
    let packedMeshes = 0;
    cells.traverse((object) => {
      const position = (object as Mesh).geometry?.getAttribute('position') as
        | InterleavedBufferAttribute
        | undefined;
      if (position?.isInterleavedBufferAttribute && position.data.array instanceof Int16Array)
        packedMeshes++;
    });
    expect(packedMeshes).toBeGreaterThan(0);
    const packed = draw(cells, 'worldgen', true);

    expect(packed.stats.triangles).toBeGreaterThan(5000);
    let sum = 0;
    let over = 0;
    for (let i = 0; i < plain.pixels.length; i += 4) {
      let worst = 0;
      for (let k = 0; k < 3; k++) {
        const d = Math.abs((plain.pixels[i + k] as number) - (packed.pixels[i + k] as number));
        sum += d;
        worst = Math.max(worst, d);
      }
      if (worst > 12) over++;
    }
    const pixels = plain.width * plain.height;
    // The packed cells are the same buildings to within their quantization.
    expect(sum / (pixels * 3)).toBeLessThan(0.5);
    expect(over / pixels).toBeLessThan(0.01);
  },
);
