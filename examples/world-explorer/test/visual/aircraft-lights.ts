/**
 * Aircraft lights review: a Boeing 737-800 and a Diamond DA42 on a dark apron, with the lamps
 * their types declare (content/entities/lights/aircraft-lights.json, merged into the aircraft
 * catalog) drawn by the aircraft visual and lighting the ground through the renderer's lamp field
 * (EarthNightLighting). `capture-aircraft-lights.mjs` drives it through views by day and night,
 * near and far, and between strobe flashes, on WebGL and WebGPU.
 */
import { createViewer } from '@bendyline/molen-client';
import { type AircraftVisual, createAircraftVisual } from '@bendyline/molen-client/aircraft';
import { EarthNightLighting, earthNightFactor } from '@bendyline/molen-earth/client';
import { World } from '@bendyline/molen-kernel/world';
import {
  AIRCRAFT_LIGHT_ACTUATORS,
  type AircraftInputData,
  type AircraftLightGroup,
  type AircraftSpec,
  type AircraftStateData,
  aircraftLightGroups,
} from '@bendyline/molen-schema';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const params = new URLSearchParams(location.search);
const WIDTH = 960;
const HEIGHT = 700;
const viewer = await createViewer({
  canvas: document.querySelector('#view') as HTMLCanvasElement,
  backend: params.get('backend') === 'webgpu' ? 'webgpu' : 'webgl',
  width: WIDTH,
  height: HEIGHT,
  reflections: false,
  reverseDepthBuffer: true,
  preserveDrawingBuffer: true,
});
const renderer = viewer.renderer;
renderer.scene.traverse((object) => {
  if ((object as THREE.Light).isLight) (object as THREE.Light).intensity = 0;
});
const sky = new THREE.HemisphereLight('#ccd9ee', '#514b41', 1.4);
const sun = new THREE.DirectionalLight('#fff5df', 3);
sun.position.set(-60, 90, 40);
renderer.scene.add(sky, sun);
// Grass, with a runway and an apron of asphalt.
const plane = (w: number, d: number, color: string, x: number, z: number, y = 0): void => {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.95 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  renderer.worldRoot.add(mesh);
};
plane(6000, 6000, '#4d5a43', 0, 0);
plane(45, 3000, '#4a4c4f', 0, 500, 0.02);
plane(140, 120, '#55585c', -70, 20, 0.03);

const catalog = (await (
  await fetch(new URL('../../../../content/entities/types/aircraft.types.json', import.meta.url))
).json()) as { types: Record<string, { components: { aircraft: { spec: AircraftSpec } } }> };
const loader = new GLTFLoader();
const world = new World();
const visuals = new Map<string, AircraftVisual>();
interface Parked {
  id: string;
  spec: AircraftSpec;
  visual: AircraftVisual;
  position: [number, number, number];
  rotation: [number, number, number, number];
}
async function park(
  id: string,
  type: string,
  position: [number, number, number],
  heading: number,
): Promise<Parked> {
  const spec = catalog.types[`molen.entities.aircraft.${type}`]?.components.aircraft.spec;
  if (!spec) throw new Error(`No aircraft type ${type}`);
  const model = (
    await loader.loadAsync(
      new URL(
        `../../../../content/entities/assets/molen/entities/aircraft/${type}/model.glb`,
        import.meta.url,
      ).href,
    )
  ).scene;
  const visual = createAircraftVisual(model, spec);
  const rotation: [number, number, number, number] = [
    0,
    Math.sin(heading / 2),
    0,
    Math.cos(heading / 2),
  ];
  visual.object.position.fromArray(position);
  visual.object.quaternion.fromArray(rotation);
  renderer.worldRoot.add(visual.object);
  world.spawnRaw(
    { transform: { pos: position, rot: rotation }, aircraft: { kind: type, spec } },
    id,
  );
  visuals.set(id, visual);
  return { id, spec, visual, position, rotation };
}
// The 737 at the near end of the runway, facing down it (+Z); the DA42 on the apron beside it.
const airliner = await park('airliner', 'boeing_737_800', [0, 0, 0], 0);
const twin = await park('twin', 'diamond_da42', [-55, 0, 25], 0);
const parked = [airliner, twin];

const lighting = new EarthNightLighting({
  root: renderer.worldRoot,
  world,
  surface: { visitStreetLights: () => {} },
  lampField: renderer.lampField,
  sampleHeight: () => 0,
  aircraftLights: (id) => visuals.get(id)?.lights,
});

const STATE = {
  velocity: [0, 0, 0],
  yaw: 0,
  pitch: 0,
  roll: 0,
  pitchRate: 0,
  rollRate: 0,
  rpm: 0.7,
  rotorAngle: 0,
  airspeed: 0,
  altitudeAGL: 0,
  verticalSpeed: 0,
  angleOfAttack: 0,
  stalled: false,
  grounded: true,
  crashed: false,
  waitingForTerrain: false,
  gearPosition: 1,
  flapPosition: 0,
} as AircraftStateData;
const INPUT = {
  power: 0.2,
  pitch: 0,
  roll: 0,
  yaw: 0,
  brake: true,
  engine: true,
  gear: true,
  flaps: false,
} as AircraftInputData;

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const api = {
  /**
   * Draw one view: sun altitude (degrees), the switch groups on, the camera, and the time in
   * seconds (strobes flash with it). Returns where each named lamp of the 737 lands on screen.
   */
  async view(options: {
    altitude: number;
    groups: AircraftLightGroup[];
    camera: { position: THREE.Vector3Tuple; lookAt: THREE.Vector3Tuple; fov?: number };
    time: number;
  }) {
    const night = earthNightFactor(options.altitude);
    sky.intensity = options.altitude > 2 ? 1.4 : 0.06;
    sun.intensity = options.altitude > 2 ? 3 : 0;
    renderer.scene.background = new THREE.Color(options.altitude > 2 ? '#a6bfd9' : '#03060d');
    renderer.setCamera(options.camera);
    const camera = renderer.camera as THREE.PerspectiveCamera;
    if (options.camera.fov !== undefined && camera.fov !== options.camera.fov) {
      camera.fov = options.camera.fov;
      camera.updateProjectionMatrix();
    }
    // The glows size themselves from the camera that last drew them: draw once with this one.
    renderer.render();
    for (const { spec, visual } of parked) {
      const actuators = Object.fromEntries(
        aircraftLightGroups(spec).map((group) => [
          AIRCRAFT_LIGHT_ACTUATORS[group],
          options.groups.includes(group) ? 1 : 0,
        ]),
      );
      visual.updateView(options.camera.position);
      // Twice, so a flash pattern sees the frame from just before `time`.
      for (const t of [options.time - 1 / 60, options.time])
        visual.update({ ...STATE, actuators }, INPUT, 0, { night }, t);
    }
    const direction = new THREE.Vector3()
      .fromArray(options.camera.lookAt)
      .sub(new THREE.Vector3().fromArray(options.camera.position))
      .normalize();
    lighting.update({
      camera: options.camera.position,
      direction: direction.toArray(),
      factor: night,
      drivenVehicleId: 'airliner',
    });
    renderer.render();
    await frame();
    renderer.render();
    await frame();
    const screen = (p: THREE.Vector3): [number, number] => {
      const v = p.project(camera);
      return [(v.x + 1) * (WIDTH / 2), (1 - v.y) * (HEIGHT / 2)];
    };
    const lamps: Record<string, [number, number]> = {};
    const lights = airliner.visual.lights;
    for (const light of lights?.lights ?? [])
      lamps[light.id] = screen(
        new THREE.Vector3(...light.position).applyQuaternion(
          new THREE.Quaternion(...airliner.rotation),
        ),
      );
    return {
      backend: renderer.backend,
      night,
      lamps,
      levels: Object.fromEntries(
        (lights?.lights ?? []).map((light, i) => [light.id, lights?.levels[i] ?? 0]),
      ),
      // Ground 60 m ahead of the 737, in its landing lights' path.
      runway: screen(new THREE.Vector3(0, 0, 60)),
    };
  },
};
(window as unknown as { aircraftLightsQA: typeof api }).aircraftLightsQA = api;
