/**
 * Earth staging review: the runway departure and arrival sequences (`view.stage.runwayDeparture`
 * / `runwayArrival`, packages/earth/src/client/stage-runway.ts) played by the Earth view's own
 * staging player, cast and cameras (stage.ts, stage-cast.ts, stage-shots.ts) over a flat airfield:
 * a 3 km runway with its markings, grass, hangars, and the low sun of an afternoon so the
 * airliner's shadow shows it leave the runway and meet it again. Only the terrain is stood in
 * for; the A320neo is the stock pack's model drawn with its full entity visual.
 *
 * `capture-staging.mjs` steps the sequences to chosen seconds and saves a frame of each.
 */
import { applyEnvironment, Renderer } from '@bendyline/molen-client';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { destinationPoint } from '../../../../packages/earth/src/client/airfields';
import { earthShadowFocus } from '../../../../packages/earth/src/client/look';
import {
  EarthStage,
  type EarthStageEvent,
  type EarthStagePlayback,
} from '../../../../packages/earth/src/client/stage';
import { createStagePath } from '../../../../packages/earth/src/client/stage-path';
import {
  runwayArrivalSequence,
  runwayDepartureSequence,
} from '../../../../packages/earth/src/client/stage-runway';
import type { EarthSequenceDoc } from '../../../../packages/earth/src/client/stage-sequence';

const params = new URLSearchParams(location.search);
const WIDTH = 960;
const HEIGHT = 540;
const renderer = await Renderer.create({
  backend: params.get('backend') === 'webgpu' ? 'webgpu' : 'webgl',
  width: WIDTH,
  height: HEIGHT,
  antialias: true,
  reverseDepthBuffer: true,
  preserveDrawingBuffer: true,
  optimizeWebGpu: false,
  clearColor: '#a9c8e2',
});
document.body.append(renderer.three.domElement);
// An afternoon sun in the south-west, 30 degrees up: long shadows across the runway.
const toSun = new THREE.Vector3(-0.55, 0.5, 0.67).normalize();
applyEnvironment(renderer, {
  ambient: { sky: '#cfe0f2', ground: '#56603f', intensity: 0.9 },
  sun: { direction: toSun.toArray(), intensity: 3.2 },
  background: '#a9c8e2',
  toneMapping: 'aces',
});
renderer.setShadowQuality('high');
renderer.setFov(60);

// The field: the runway's north end at the origin, running 3 km due south (+Z).
const ORIGIN = { latitude: 47.45, longitude: -122.31 };
const SOUTH_END = destinationPoint(ORIGIN, Math.PI, 3_000);
const metersPerDegreeLat = 111_132;
const metersPerDegreeLon = 111_320 * Math.cos((ORIGIN.latitude * Math.PI) / 180);
const toWorld = (latitude: number, longitude: number): [number, number] => [
  (longitude - ORIGIN.longitude) * metersPerDegreeLon,
  -(latitude - ORIGIN.latitude) * metersPerDegreeLat,
];
const ELEVATION = 0;
const field = new THREE.Group();
renderer.worldRoot.add(field);
const material = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
const flat = (w: number, d: number, color: string, x: number, z: number, y: number): void => {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material(color));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  field.add(mesh);
};
const grass = new THREE.Mesh(
  new THREE.PlaneGeometry(12_000, 12_000, 300, 300),
  material('#6f8150'),
);
grass.rotation.x = -Math.PI / 2;
grass.position.set(0, 0, 1_500);
grass.receiveShadow = true;
field.add(grass);
const [, southZ] = toWorld(SOUTH_END.latitude, SOUTH_END.longitude);
const length = southZ;
flat(60, length + 120, '#59605a', 0, length / 2, 0.01); // shoulders
flat(45, length, '#3b3d40', 0, length / 2, 0.02);
// Centerline dashes, edge lines, threshold bars and touchdown-zone marks.
for (let z = 60; z < length - 60; z += 60) flat(0.9, 30, '#e8e8e2', 0, z, 0.03);
for (const x of [-21.6, 21.6]) flat(0.9, length, '#e8e8e2', x, length / 2, 0.03);
for (const end of [0, length]) {
  const inward = end === 0 ? 1 : -1;
  for (let i = 0; i < 8; i++) {
    const x = -19 + i * 5.4 + (i >= 4 ? 0 : 0);
    if (Math.abs(x) < 2) continue;
    flat(1.8, 30, '#e8e8e2', x, end + inward * 22, 0.03);
  }
  for (const along of [150, 300, 450])
    for (const x of [-12, 12]) flat(3, 22, '#e8e8e2', x, end + inward * along, 0.03);
}
// A parallel taxiway, an apron and hangars to the east, for depth.
flat(23, length, '#4a4c4f', 190, length / 2, 0.02);
flat(260, 400, '#56595d', 330, 1_200, 0.02);
for (const [x, z, w, d, h] of [
  [420, 1_050, 80, 60, 22],
  [430, 1_160, 70, 50, 18],
  [425, 1_330, 90, 70, 26],
  [-420, 700, 40, 40, 9],
] as const) {
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material('#bdb6a8'));
  box.position.set(x, h / 2, z);
  box.castShadow = true;
  box.receiveShadow = true;
  field.add(box);
}

const read = async (name: string): Promise<unknown> =>
  (await fetch(new URL(`../../../../content/entities/types/${name}`, import.meta.url))).json();
const types = createTypeLibrary(
  await Promise.all(['entities.types.json', 'aircraft.types.json'].map(read)),
);
const loader = new GLTFLoader();
const events: string[] = [];
const scene = {
  key: field,
  root: renderer.worldRoot,
  toWorld,
  groundHeight: (): number => 0,
};
const stage = new EarthStage({
  types,
  loadModel: async (type) =>
    (
      await loader.loadAsync(
        new URL(
          `../../../../content/entities/assets/molen/entities/aircraft/${type.split('.').at(-1)}/model.glb`,
          import.meta.url,
        ).href,
      )
    ).scene,
  prepare: (object) => renderer.prepareObject(object),
  scene: () => scene,
  emit: (event: EarthStageEvent) =>
    events.push(`${event.state}${event.marker ? `:${event.marker}` : ''}`),
  message: (text) => events.push(`message:${text}`),
});
const runway = {
  ends: [ORIGIN, SOUTH_END] as const,
  elevation: ELEVATION,
};

let playback: EarthStagePlayback | undefined;
let doc: EarthSequenceDoc | undefined;
let now = 0;
const step = (): ReturnType<EarthStage['frame']> => {
  now += 1000 / 30;
  const camera = stage.frame({ now, camera: renderer.camera.position.toArray(), night: 0 });
  if (camera !== undefined) {
    renderer.setCamera({ position: camera.position, lookAt: camera.lookAt });
    const direction: [number, number, number] = [
      camera.lookAt[0] - camera.position[0],
      camera.lookAt[1] - camera.position[1],
      camera.lookAt[2] - camera.position[2],
    ];
    renderer.setShadowFocus(
      earthShadowFocus('fly', camera.position, direction, 0, stage.subjectDistance ?? 0),
    );
  }
  return camera;
};

const api = {
  events,
  /** Start a sequence and wait until it plays. */
  async play(kind: 'departure' | 'arrival', seconds?: number) {
    playback?.cancel();
    doc =
      kind === 'departure'
        ? runwayDepartureSequence({
            runway,
            ...(seconds !== undefined ? { seconds } : {}),
            fade: false,
          })
        : runwayArrivalSequence({
            runway,
            ...(seconds !== undefined ? { seconds } : {}),
            fade: false,
          });
    playback = stage.play(doc);
    for (let i = 0; i < 600 && playback.state === 'preparing'; i++) {
      step();
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    return { state: playback.state, length: playback.length, markers: doc.markers };
  },
  /** Step to `seconds` into the sequence and capture a frame. */
  async at(seconds: number) {
    if (playback === undefined || doc === undefined) throw new Error('Nothing is playing');
    let camera: ReturnType<EarthStage['frame']>;
    while (playback.state === 'playing' && playback.time < seconds) camera = step();
    for (let i = 0; i < 2; i++) {
      renderer.render();
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    const member = doc.cast[0];
    const pose =
      member === undefined ? undefined : createStagePath(member, scene).at(playback.time);
    const screen = pose
      ? new THREE.Vector3(...pose.position).add(new THREE.Vector3(0, 2, 0)).project(renderer.camera)
      : undefined;
    return {
      time: playback.time,
      state: playback.state,
      png: renderer.three.domElement.toDataURL('image/png'),
      camera: camera?.position,
      height: pose?.height,
      speed: pose?.speed,
      pitch: pose === undefined ? undefined : (pose.pitch * 180) / Math.PI,
      onScreen:
        screen !== undefined &&
        Math.abs(screen.x) < 1 &&
        Math.abs(screen.y) < 1 &&
        screen.z > -1 &&
        screen.z < 1,
    };
  },
};
(window as unknown as { stagingQA: typeof api }).stagingQA = api;
