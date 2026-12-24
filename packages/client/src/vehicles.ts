import type {
  GlassData,
  GlassStateData,
  LiveryData,
  VehicleCollisionPart,
  VehicleDamageState,
  VehicleData,
  VehiclePlacement,
} from '@bendyline/molen-schema';
import * as THREE from 'three';
import { createAircraftDamageVisual } from './aircraft-damage';

export { aircraftObstacleContacts as vehicleObstacleContacts } from './aircraft-collision';

import { createGlassVisual, type GlassVisual } from './glass';
import { applyLivery } from './livery';
import { createModelSignalVisual, type ModelSignalVisual } from './model-signals';
import { railVehicleProxyGeometry } from './rail-proxy';
import { markUploadOnly } from './three/upload-release';
import { drawGlassInOnePass } from './vehicle-glass';
import { createVehicleLampVisual, type VehicleLamps } from './vehicle-lamps';

export { isGlass } from './vehicle-glass';
export {
  BRAKE_LAMP_GLOW,
  createVehicleLampVisual,
  HEADLIGHTS_LIT,
  isVehicleLampMesh,
  REAR_OPTICS,
  TAIL_LAMP_GLOW,
  type VehicleLamps,
  type VehicleLampVisual,
} from './vehicle-lamps';

import {
  createVehicleInteriorVisual,
  type VehicleInteriorSignals,
  type VehicleInteriorVisual,
} from './vehicle-interior';
import {
  threeWheelerProxyGeometry,
  twoWheelerProxyGeometry,
  vehicleProxyGeometry,
} from './vehicle-proxy';
import { enableSnowCover } from './weather/snow-cover';

export { ChaseMotion, type ChaseMotionPose, type ChaseMotionState } from './chase-motion';
export { type RailVehicleProxyDimensions, railVehicleProxyGeometry } from './rail-proxy';
export {
  createSpeedometerView,
  SPEEDOMETER_SWEEP,
  type SpeedometerOptions,
  type SpeedometerScale,
  type SpeedometerUnit,
  type SpeedometerView,
  speedometerAngle,
  speedometerScale,
} from './speedometer';
export {
  TireEffects,
  type TireEffectsAir,
  type TireEffectsOptions,
  type TireEffectsSubject,
  type TireEffectsWheel,
  tireMarkStrength,
} from './tire-effects';
export type { VehicleCameraOptions, VehicleCameraPose } from './vehicle-camera';
export { vehicleCameraPose } from './vehicle-camera';
export {
  type ClusterDial,
  createVehicleClusterGauges,
  type DialScale,
  findVehicleCluster,
  paintDialFace,
  paintDialNeedle,
  paintDialReadout,
  speedometerDial,
  tachometerDial,
  type VehicleCluster,
  type VehicleClusterGaugeOptions,
  type VehicleClusterGauges,
  type VehicleClusterOptions,
  type VehicleClusterReading,
} from './vehicle-cluster';
export type { VehicleInteriorSignals, VehicleInteriorVisual } from './vehicle-interior';
export { createVehicleInteriorVisual } from './vehicle-interior';
export {
  threeWheelerProxyGeometry,
  twoWheelerProxyGeometry,
  type VehicleProxyDimensions,
  type VehicleSilhouette,
  vehicleProxyGeometry,
  vehicleSilhouette,
} from './vehicle-proxy';
export {
  type CockpitMapDisplayOptions,
  createVehicleScreen,
  findCockpitMapDisplay,
  findHelmChartDisplay,
  findVehicleCenterDisplay,
  type HelmChartDisplayOptions,
  type VehicleCenterDisplayOptions,
  type VehicleDisplay,
  type VehicleScreen,
  type VehicleScreenOptions,
} from './vehicle-screen';

/** The stand-in for a parked vehicle: a rail car's silhouette on track, a car's on the street. */
function parkedProxyGeometry(spec: VehiclePlacement['spec']): THREE.BufferGeometry {
  if (spec.rail !== undefined) return railVehicleProxyGeometry(spec);
  if (spec.cycle !== undefined) return twoWheelerProxyGeometry(spec);
  if (spec.bodyStyle === 'auto-rickshaw') return threeWheelerProxyGeometry(spec);
  return vehicleProxyGeometry(spec);
}

export interface VehicleVisual {
  setLivery(data: LiveryData | undefined): void;
  object: THREE.Object3D;
  interior?: VehicleInteriorVisual;
  /** The visual's exterior `animation` bindings, posed from the same signals as the interior. */
  animation?: ModelSignalVisual;
  /**
   * The readings the interior and animation were last posed with (`steering`, `wheelAngle` and
   * the host's signals), for copies of its parts that move as they do (the vehicle console).
   */
  readonly signals: VehicleInteriorSignals;
  glass?: GlassVisual;
  /**
   * The lamps found on its model (`vehicle-lamps.ts`): headlamp and tail lens centres in the
   * model's frame. Its tail lamps glow with the `headlights` signal, its brake lamps with
   * `brake` (0-1) and its reversing lamps with `reverse` (1 in reverse: the kernel's
   * `vehicleReversing`), from the signals `update` is given.
   */
  lamps?: VehicleLamps;
  update(
    steer: number,
    wheelAngle: number,
    signals?: VehicleInteriorSignals,
    timeSeconds?: number,
    glassState?: GlassStateData,
    damageState?: VehicleDamageState,
  ): void;
  /**
   * The sun shadow map's texel size in meters (`Renderer.shadowTexelSize`) while the view is from
   * one of this vehicle's own seats. Hosts pass `undefined` for every other vehicle and view.
   * While texels are coarser than SEAT_SHADOW_TEXEL the vehicle casts no sun shadow, until they
   * are SEAT_SHADOW_RETURN or finer. It still receives shadows from terrain, buildings, trees,
   * other vehicles and clouds. A vehicle with a sun map of its own (`Renderer.setShadowSubject`)
   * needs none of this: pass `undefined` for it too.
   */
  updateShadows(texel: number | undefined): void;
  /**
   * Add a host's own object to the model (number plates drawn with a material the host shares
   * among many vehicles): it moves with the vehicle, and `dispose` takes it off without disposing
   * its geometry or materials, then calls `release`. Returns a function that takes it off again
   * (without calling `release`).
   */
  attach(object: THREE.Object3D, release?: () => void): () => void;
  /**
   * Where one of the model's nodes is drawn now, for a host's object that moves with it (a number
   * plate on a tailgate): the node itself, its copy on the debris of a part broken off it
   * (`damageState`) while that is in flight, or undefined once the part's debris is gone.
   */
  drawnAs(node: THREE.Object3D): THREE.Object3D | undefined;
  dispose(): void;
}

/**
 * Sun shadow-map texel (meters) beyond which a vehicle seen from its own seat stops casting. From
 * the seat its dashboard is under a meter away, and the roof, pillars and doors shade it in blocks
 * that jump as the vehicle drives across the map's texel grid: driving on High (0.14 m texels)
 * at 28 km/h with a low sun behind, 4% of a pickup's cockpit view changed from one frame to the
 * next, the instrument cluster in and out of shade; 0.75% at 0.04 m, 0.5% at 0.029 m, none at
 * 0.025 m. A driving view's map is always far coarser (it spans hundreds of meters).
 */
const SEAT_SHADOW_TEXEL = 0.027;
const SEAT_SHADOW_RETURN = 0.025;

interface Wheel {
  node: THREE.Object3D;
  front: boolean;
  baseY: number;
  /** Authored position in the parent's frame, and the wheel centre in the model's frame. */
  rest: THREE.Vector3;
  center: THREE.Vector3;
  /** Rotation from the model's frame into the wheel's parent frame. */
  toParent: THREE.Quaternion;
  /**
   * How much of each strut's travel this wheel takes: front left, front right, rear left, rear
   * right. A wheel at a corner rides on that corner's strut; one between corners (the middle
   * axle of a truck, the single front wheel of a three-wheeler) shares its neighbors'.
   */
  struts: [number, number, number, number];
}

/** The signals a host passes each wheel's strut travel in: `vehicleState.wheelTravel`, in order. */
export const WHEEL_TRAVEL_SIGNALS: readonly [string, string, string, string] = [
  'wheelTravel.0',
  'wheelTravel.1',
  'wheelTravel.2',
  'wheelTravel.3',
];

const NO_TRAVEL: VehicleInteriorSignals = {};

/**
 * `vehicleState.wheelTravel` as the signals `createVehicleVisual` draws each wheel's strut travel
 * from; nothing for a vehicle whose state has none (a cycle, a boat, a car on two axles).
 */
export function wheelTravelSignals(travel: unknown): VehicleInteriorSignals {
  if (!Array.isArray(travel) || travel.length !== 4) return NO_TRAVEL;
  const signals: Record<string, number> = {};
  for (const [i, name] of WHEEL_TRAVEL_SIGNALS.entries()) {
    const value: unknown = travel[i];
    if (typeof value !== 'number') return NO_TRAVEL;
    signals[name] = value;
  }
  return signals;
}

const bodyLean = new THREE.Quaternion();
const leanEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const leaned = new THREE.Vector3();
const travel = new THREE.Vector3();

/**
 * Bind a loaded entity GLB to generic wheel/steering animation using external node names.
 *
 * The simulation leans the whole model with its sprung body (`vehicleState.bodyRoll` and
 * `bodyPitch`) and, for a car on struts, raises and lowers it (`bodyHeave`). Given those as
 * signals, the wheels take up the motion as suspension travel instead: each moves along the
 * body's up axis to keep its centre at its resting height, so the outside wheels stay on the
 * road in a turn rather than sinking into it.
 *
 * A car on struts also reports how far the road holds each wheel up its own strut
 * (`vehicleState.wheelTravel`). Given those as the `WHEEL_TRAVEL_SIGNALS`, each wheel is drawn
 * at its own travel instead: up into its arch over a bump or under a diving nose, down into a
 * pothole, and hanging at the end of its strut in the air.
 */
export function createVehicleVisual(
  model: THREE.Object3D,
  vehicle: Pick<VehicleData, 'visual'> & {
    color?: string;
    spec?: {
      length: number;
      cycle?: unknown;
      collisionParts?: VehicleCollisionPart[];
      wheelRadius?: number;
    };
  },
  livery?: LiveryData,
  glassData?: GlassData,
): VehicleVisual {
  const interior =
    vehicle.visual.interior === undefined
      ? undefined
      : createVehicleInteriorVisual(model, vehicle.visual.interior);
  const animation =
    vehicle.visual.animation === undefined
      ? undefined
      : createModelSignalVisual(model, vehicle.visual.animation);
  const nodes = new Map<string, THREE.Object3D[]>();
  const frontWheels = new Set(vehicle.visual.frontWheelNodes);
  const wheels: Wheel[] = [];
  let steeringWheel: THREE.Object3D | undefined;
  // Types without a paint color keep the model's authored paint.
  const color =
    livery === undefined && vehicle.color !== undefined
      ? new THREE.Color(vehicle.color)
      : undefined;

  model.traverse((object) => {
    object.userData.vehicleGeometry = true;
    const named = nodes.get(object.name) ?? [];
    named.push(object);
    nodes.set(object.name, named);
    if (object instanceof THREE.Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      const cloned = materials.map((source) => {
        const material = source.clone();
        if (
          color !== undefined &&
          source.name === vehicle.visual.paintMaterial &&
          'color' in material
        ) {
          (material as THREE.MeshStandardMaterial).color.copy(color);
        }
        // The painted shell of a car or truck takes the weather's lying snow like its distant
        // stand-in; its cabin, glass and running gear, and anything ridden in the open, do not.
        if (source.name === vehicle.visual.paintMaterial && vehicle.spec?.cycle === undefined)
          enableSnowCover(material, VEHICLE_SNOW);
        return material;
      });
      // A material array only draws through geometry groups: keep a single material single, or
      // a mesh without groups renders nothing at all.
      object.material = Array.isArray(object.material) ? cloned : (cloned[0] as THREE.Material);
      drawGlassInOnePass(object);
    }
  });
  model.updateMatrixWorld(true);
  const toModel = new THREE.Matrix4().copy(model.matrixWorld).invert();
  const lampVisual = createVehicleLampVisual(model, toModel);
  for (const name of vehicle.visual.wheelNodes) {
    for (const node of nodes.get(name) ?? []) {
      const parent = new THREE.Matrix4().multiplyMatrices(
        toModel,
        node.parent?.matrixWorld ?? model.matrixWorld,
      );
      wheels.push({
        node,
        front: frontWheels.has(name),
        baseY: node.rotation.y,
        rest: node.position.clone(),
        center: node.getWorldPosition(new THREE.Vector3()).applyMatrix4(toModel),
        toParent: new THREE.Quaternion().setFromRotationMatrix(parent).invert(),
        struts: [0.25, 0.25, 0.25, 0.25],
      });
    }
  }
  // Which strut each wheel rides on, by where it stands among the others: +X is left, +Z forward.
  const stand = new THREE.Box3();
  for (const wheel of wheels) stand.expandByPoint(wheel.center);
  for (const wheel of wheels) {
    const left =
      stand.max.x - stand.min.x > 0.1
        ? (wheel.center.x - stand.min.x) / (stand.max.x - stand.min.x)
        : 0.5;
    const front =
      stand.max.z - stand.min.z > 0.1
        ? (wheel.center.z - stand.min.z) / (stand.max.z - stand.min.z)
        : 0.5;
    wheel.struts = [left * front, (1 - left) * front, left * (1 - front), (1 - left) * (1 - front)];
  }
  // No strut moves a wheel further than this: a host's bad reading must not throw one off the car.
  const reach = 0.75 * (vehicle.spec?.wheelRadius ?? 0.4);
  if (vehicle.visual.steeringWheelNode !== undefined)
    steeringWheel = nodes.get(vehicle.visual.steeringWheelNode)?.[0];

  let appearance = livery === undefined ? undefined : applyLivery(model, livery);
  const glass = glassData === undefined ? undefined : createGlassVisual(model, glassData);
  const damage = createAircraftDamageVisual(model, {
    collisionParts: vehicle.spec?.collisionParts,
  });
  // Parts updateShadows took out of the shadow pass carry `userData.seatShadowOut`, which
  // survives cloning: damage sections and debris cloned meanwhile cast again with the rest.
  let shadowsOut = false;
  let lastSignals: VehicleInteriorSignals = {};
  // Host objects on the model (`attach`): never disposed here, only taken off and released.
  const hosted = new Map<THREE.Object3D, (() => void) | undefined>();
  return {
    attach(object, release) {
      model.add(object);
      hosted.set(object, release);
      return () => {
        if (!hosted.delete(object)) return;
        object.removeFromParent();
      };
    },
    drawnAs: (node) => damage.drawnAs(node),
    setLivery(data) {
      appearance?.dispose();
      damage.reset();
      appearance = data === undefined ? undefined : applyLivery(model, data);
    },
    object: model,
    get signals() {
      return lastSignals;
    },
    interior,
    animation,
    glass,
    ...(lampVisual !== undefined ? { lamps: lampVisual.lamps } : {}),
    update(steer, angle, signals, timeSeconds, glassState, damageState) {
      const roll = signals?.bodyRoll ?? 0;
      const pitch = signals?.bodyPitch ?? 0;
      const heave = Number.isFinite(signals?.bodyHeave) ? (signals?.bodyHeave ?? 0) : 0;
      const lean =
        Number.isFinite(roll) &&
        Number.isFinite(pitch) &&
        (roll !== 0 || pitch !== 0 || heave !== 0);
      if (lean) bodyLean.setFromEuler(leanEuler.set(pitch, 0, roll));
      // Each wheel's own strut travel, where the host has it.
      const travels = WHEEL_TRAVEL_SIGNALS.map((name) => signals?.[name]);
      const sprung =
        vehicle.spec?.cycle === undefined &&
        travels.every((value) => value !== undefined && Number.isFinite(value));
      for (const wheel of wheels) {
        wheel.node.rotation.y = wheel.baseY + (wheel.front ? -steer : 0);
        const spinner = wheel.node.children[0] ?? wheel.node;
        spinner.rotation.x = angle;
        wheel.node.position.copy(wheel.rest);
        if (sprung) {
          // Up its strut by what the road holds it at: the body has leaned, risen and sunk
          // around a wheel that is still on the road.
          let held = 0;
          for (let i = 0; i < 4; i++) held += (wheel.struts[i] ?? 0) * (travels[i] ?? 0);
          wheel.node.position.add(
            travel
              .set(0, Math.max(-reach, Math.min(reach, held)), 0)
              .applyQuaternion(wheel.toParent),
          );
          continue;
        }
        // A cycle leans its entire fork and wheel about the tire contact line. Car suspension
        // compensation would detach its wheels from the fork.
        if (!lean || vehicle.spec?.cycle !== undefined) continue;
        // The model leans about its ground origin; move the wheel along the body's up axis by the
        // height the lean added or took away.
        const up = travel.set(0, 1, 0).applyQuaternion(bodyLean).y;
        const lift =
          (wheel.center.y - leaned.copy(wheel.center).applyQuaternion(bodyLean).y - heave) / up;
        wheel.node.position.add(travel.set(0, lift, 0).applyQuaternion(wheel.toParent));
      }
      if (interior === undefined && steeringWheel !== undefined)
        steeringWheel.rotation.z = steer * 2.5;
      const telemetry = { steering: steer, wheelAngle: angle, ...signals };
      lastSignals = telemetry;
      // Tail lamps with the headlights, brake lamps with the pedal, reversing lamps in reverse.
      lampVisual?.set(
        (signals?.headlights ?? 0) > 0.5,
        signals?.brake ?? 0,
        (signals?.reverse ?? 0) > 0.5,
      );
      interior?.update(telemetry, timeSeconds);
      animation?.update(telemetry, timeSeconds);
      glass?.update(glassState, timeSeconds ?? 0);
      damage.update(damageState ?? {});
    },
    updateShadows(texel) {
      const out =
        texel !== undefined && texel > (shadowsOut ? SEAT_SHADOW_RETURN : SEAT_SHADOW_TEXEL);
      if (out === shadowsOut) return;
      shadowsOut = out;
      model.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        if (out && mesh.castShadow) {
          mesh.castShadow = false;
          mesh.userData.seatShadowOut = true;
        } else if (!out && mesh.userData.seatShadowOut === true) {
          mesh.castShadow = true;
          delete mesh.userData.seatShadowOut;
        }
      });
    },
    dispose() {
      lampVisual?.dispose();
      for (const [object, release] of [...hosted]) {
        hosted.delete(object);
        object.removeFromParent();
        release?.();
      }
      damage.reset();
      glass?.dispose();
      appearance?.dispose();
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        geometries.add(object.geometry);
        for (const material of Array.isArray(object.material)
          ? object.material
          : [object.material]) {
          materials.add(material);
        }
      });
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      model.removeFromParent();
    },
  };
}

/**
 * Share of a standing vehicle's up-facing bodywork that lying snow whitens (`enableSnowCover`): a
 * frosting on the roof, hood and trunk rather than a drift, since a car is also driven away.
 */
const VEHICLE_SNOW = 0.7;

const parkedMaterial = enableSnowCover(
  new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.55,
    metalness: 0.12,
  }),
  VEHICLE_SNOW,
);
const paints = new Map<string, THREE.Color>();

/** The shared vertex-coloured material of parked and proxy vehicles. */
export const vehicleProxyMaterial: THREE.MeshStandardMaterial = parkedMaterial;

/**
 * Dormant terrain-owned cars merged into one static mesh per tile. A plain mesh shares its
 * compiled shader with every other tile; an instanced batch per model and paint would build one
 * of its own. `userData.vehicleIds[i]` owns vertex range `userData.vehicleRanges[2i..2i+1]`;
 * hide and restore a car with `setParkedVehicleHidden`.
 */
export function createParkedVehicleBatch(
  placements: readonly VehiclePlacement[],
  origin: [number, number] = [0, 0],
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'surface:parked-cars';
  if (placements.length === 0) return group;
  const templates = placements.map((placement) => parkedProxyGeometry(placement.spec));
  const vertices = templates.reduce(
    (sum, template) => sum + template.getAttribute('position').count,
    0,
  );
  const positions = new Float32Array(vertices * 3);
  const normals = new Float32Array(vertices * 3);
  const colors = new Float32Array(vertices * 3);
  const ranges = new Uint32Array(placements.length * 2);
  const matrix = new THREE.Matrix4();
  const rotation = new THREE.Quaternion();
  const position = new THREE.Vector3();
  const scale = new THREE.Vector3(1, 1, 1);
  // The batch's bounds, gathered while baking: three's own pass reads every vertex twice more
  // through per-vertex accessors, most of assembling a town tile's surface on the main thread.
  const min = new THREE.Vector3(Infinity, Infinity, Infinity);
  const max = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  let offset = 0;
  placements.forEach((placement, index) => {
    const template = templates[index] as THREE.BufferGeometry;
    position.set(
      placement.position[0] - origin[0],
      placement.position[1],
      placement.position[2] - origin[1],
    );
    rotation.setFromEuler(
      new THREE.Euler(placement.pitch ?? 0, placement.yaw, placement.roll ?? 0, 'YXZ'),
    );
    matrix.compose(position, rotation, scale);
    // Straight from the template's float arrays: a town tile's few hundred cars are tens of
    // thousands of vertices, baked on the main thread as each surface tile arrives. The car is
    // only turned and moved, so its normals turn with the same rotation and stay unit length.
    const e = matrix.elements;
    const points = template.getAttribute('position').array as Float32Array;
    const sourceNormals = template.getAttribute('normal').array as Float32Array;
    const base = offset * 3;
    for (let i = 0; i < points.length; i += 3) {
      const x = points[i] as number,
        y = points[i + 1] as number,
        z = points[i + 2] as number;
      // Rounded as stored, so the bounds are exactly the geometry's.
      const px = Math.fround(
        (e[0] as number) * x + (e[4] as number) * y + (e[8] as number) * z + (e[12] as number),
      );
      const py = Math.fround(
        (e[1] as number) * x + (e[5] as number) * y + (e[9] as number) * z + (e[13] as number),
      );
      const pz = Math.fround(
        (e[2] as number) * x + (e[6] as number) * y + (e[10] as number) * z + (e[14] as number),
      );
      positions[base + i] = px;
      positions[base + i + 1] = py;
      positions[base + i + 2] = pz;
      if (px < min.x) min.x = px;
      if (px > max.x) max.x = px;
      if (py < min.y) min.y = py;
      if (py > max.y) max.y = py;
      if (pz < min.z) min.z = pz;
      if (pz > max.z) max.z = pz;
      const nx = sourceNormals[i] as number,
        ny = sourceNormals[i + 1] as number,
        nz = sourceNormals[i + 2] as number;
      normals[base + i] = (e[0] as number) * nx + (e[4] as number) * ny + (e[8] as number) * nz;
      normals[base + i + 1] = (e[1] as number) * nx + (e[5] as number) * ny + (e[9] as number) * nz;
      normals[base + i + 2] =
        (e[2] as number) * nx + (e[6] as number) * ny + (e[10] as number) * nz;
    }
    colors.set(template.getAttribute('color').array as Float32Array, base);
    let paint = paints.get(placement.color);
    if (paint === undefined) {
      paint = new THREE.Color(placement.color);
      paints.set(placement.color, paint);
    }
    const body = base + (template.userData.bodyVertices as number) * 3;
    for (let i = base; i < body; i += 3) {
      colors[i] = paint.r;
      colors[i + 1] = paint.g;
      colors[i + 2] = paint.b;
    }
    const source = template.getAttribute('position');
    ranges[index * 2] = offset;
    ranges[index * 2 + 1] = source.count;
    offset += source.count;
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.boundingBox = new THREE.Box3(min, max);
  geometry.boundingSphere = geometry.boundingBox.getBoundingSphere(new THREE.Sphere());
  // Hiding a car rewrites positions only (setParkedVehicleHidden): normals and paint are final.
  markUploadOnly(geometry, ['normal', 'color']);
  const mesh = new THREE.Mesh(geometry, parkedMaterial);
  mesh.name = 'vehicle:parked';
  mesh.userData.vehicleIds = placements.map((placement) => placement.id);
  mesh.userData.vehicleRanges = ranges;
  mesh.userData.terrainOwnedGeometry = true;
  mesh.castShadow = true;
  // A streamed tile's street, which holds them, is ground and casts nothing (see markShadows in
  // terrain's pyramid-stream.ts).
  mesh.userData.shadowCaster = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return group;
}

/**
 * Dormant cars as one instanced mesh per body size, for a car park of hundreds where a merged
 * batch would cost more than the building. Each mesh keeps the batch's `vehicleIds` contract:
 * instance `i` belongs to `userData.vehicleIds[i]`, and `setParkedVehicleHidden` hides it.
 */
export function createParkedVehicleInstances(
  placements: readonly VehiclePlacement[],
  origin: [number, number] = [0, 0],
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'surface:parked-cars';
  const sizes = new Map<string, VehiclePlacement[]>();
  for (const placement of placements) {
    const { width, length, height, wheelbase, rail } = placement.spec;
    const key = `${width}:${length}:${height}:${wheelbase}:${rail?.profile ?? ''}`;
    const size = sizes.get(key);
    if (size) size.push(placement);
    else sizes.set(key, [placement]);
  }
  const matrix = new THREE.Matrix4();
  const rotation = new THREE.Quaternion();
  const position = new THREE.Vector3();
  const scale = new THREE.Vector3(1, 1, 1);
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const paint = new THREE.Color();
  for (const size of sizes.values()) {
    const first = size[0] as VehiclePlacement;
    const mesh = new THREE.InstancedMesh(
      parkedProxyGeometry(first.spec),
      vehicleProxyMaterial,
      size.length,
    );
    size.forEach((placement, index) => {
      position.set(
        placement.position[0] - origin[0],
        placement.position[1],
        placement.position[2] - origin[1],
      );
      euler.set(placement.pitch ?? 0, placement.yaw, placement.roll ?? 0);
      rotation.setFromEuler(euler);
      mesh.setMatrixAt(index, matrix.compose(position, rotation, scale));
      mesh.setColorAt(index, paint.set(placement.color));
    });
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
    mesh.name = 'vehicle:parked';
    mesh.userData.vehicleIds = size.map((placement) => placement.id);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

/** Whether `setParkedVehicleHidden` currently hides car `index` of a parked batch. */
export function isParkedVehicleHidden(batch: THREE.Mesh, index: number): boolean {
  return (
    (batch.userData.vehicleHidden as Map<number, Float32Array> | undefined)?.has(index) ?? false
  );
}

/**
 * Hide (collapse to a point) or restore one car of a parked batch, e.g. while its detailed
 * model or a driven entity stands in for it. Returns whether the geometry changed.
 */
export function setParkedVehicleHidden(batch: THREE.Mesh, index: number, hidden: boolean): boolean {
  if ((batch as THREE.InstancedMesh).isInstancedMesh)
    return setInstanceHidden(batch as THREE.InstancedMesh, index, hidden);
  const ranges = batch.userData.vehicleRanges as Uint32Array | undefined;
  const start = ranges?.[index * 2];
  const count = ranges?.[index * 2 + 1];
  if (start === undefined || count === undefined) return false;
  let saved = batch.userData.vehicleHidden as Map<number, Float32Array> | undefined;
  if (saved === undefined) {
    saved = new Map();
    batch.userData.vehicleHidden = saved;
  }
  if (saved.has(index) === hidden) return false;
  const attribute = batch.geometry.getAttribute('position') as THREE.BufferAttribute;
  const array = attribute.array as Float32Array;
  const from = start * 3,
    to = (start + count) * 3;
  if (hidden) {
    saved.set(index, array.slice(from, to));
    array.fill(0, from, to);
  } else {
    array.set(saved.get(index) as Float32Array, from);
    saved.delete(index);
  }
  attribute.addUpdateRange(from, to - from);
  attribute.needsUpdate = true;
  return true;
}

/** A zero matrix collapses the instance to a point, as a hidden batch car does. */
function setInstanceHidden(mesh: THREE.InstancedMesh, index: number, hidden: boolean): boolean {
  if (index < 0 || index >= mesh.count) return false;
  let saved = mesh.userData.vehicleHidden as Map<number, Float32Array> | undefined;
  if (saved === undefined) {
    saved = new Map();
    mesh.userData.vehicleHidden = saved;
  }
  if (saved.has(index) === hidden) return false;
  const array = mesh.instanceMatrix.array as Float32Array;
  const from = index * 16;
  if (hidden) {
    saved.set(index, array.slice(from, from + 16));
    array.fill(0, from, from + 16);
  } else {
    array.set(saved.get(index) as Float32Array, from);
    saved.delete(index);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return true;
}
