// The parts of a set the player draws itself, beside the compiled scene: models from the host's
// content packs (a car, an aircraft) in the livery, paint and markings the piece names, and boards
// of flat artwork on a building's walls. Each is built off screen and its shaders warmed before it
// joins the set, so the first frame that shows it does not stall.

import { liveryGraphicTexture } from '@bendyline/molen-client';
import { createAircraftVisual } from '@bendyline/molen-client/aircraft';
import { createVehicleVisual } from '@bendyline/molen-client/vehicles';
import type {
  AircraftSpec,
  JsonObject,
  LiveryData,
  LiveryGraphic,
  LiveryRoleMarking,
} from '@bendyline/molen-schema';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { PlannedBoard, PlannedModel } from '../set-piece';

/** The entity types a host's content packs hold (a TypeLibrary from @bendyline/molen-kernel/content serves). */
export interface SetPieceTypes {
  has(type: string): boolean;
  components(type: string): Record<string, unknown>;
  ensure?(types: readonly string[]): Promise<void>;
}

/** Where models come from: the host's opened packs and the entity types in them. */
export interface SetPieceContent {
  packs: { readBytes(path: string, options?: { signal?: AbortSignal }): Promise<ArrayBuffer> };
  types?: SetPieceTypes;
}

/** A model standing on the set. */
export interface SetModel {
  readonly id: string;
  readonly object: THREE.Object3D;
  /** Pose what moves with the camera (an aircraft's cockpit drawn only when it is near). */
  frame(camera: THREE.Vector3, time: number): void;
  dispose(): void;
}

function withLivery(
  data: LiveryData | undefined,
  plan: Pick<PlannedModel, 'livery' | 'paint' | 'markings'>,
): LiveryData | undefined {
  if (data === undefined) return undefined;
  let out: LiveryData = data;
  if (plan.livery !== undefined && out.variants.some((v) => v.id === plan.livery))
    out = { ...out, selected: plan.livery };
  if (plan.paint !== undefined && Object.hasOwn(out.slots, 'body')) {
    const hex = `#${new THREE.Color(plan.paint).getHexString()}`;
    out = {
      ...out,
      variants: out.variants.map((variant) =>
        variant.id !== out.selected
          ? variant
          : {
              ...variant,
              paints: {
                ...variant.paints,
                body: { ...variant.paints.body, color: hex, camouflage: undefined },
              },
            },
      ),
    };
  }
  if (plan.markings !== undefined && plan.markings.length > 0)
    out = { ...out, markings: plan.markings as unknown as LiveryRoleMarking[] };
  return out;
}

const loader = (): GLTFLoader => new GLTFLoader();

/** Load and dress one model of the set. Throws when the type is not in the content. */
export async function buildModel(
  plan: PlannedModel,
  content: SetPieceContent,
  signal?: AbortSignal,
): Promise<SetModel> {
  const types = content.types;
  if (types === undefined || !types.has(plan.type))
    throw new Error(`${plan.type} is not a type in the content packs`);
  await types.ensure?.([plan.type]);
  const components = types.components(plan.type);
  const bytes = await content.packs.readBytes(
    plan.type,
    signal !== undefined ? { signal } : undefined,
  );
  const model = (await loader().parseAsync(bytes, '')).scene;
  const livery = withLivery(components.livery as LiveryData | undefined, plan);
  let object: THREE.Object3D;
  let frame: SetModel['frame'] = () => {};
  let dispose = (): void => {};
  const aircraft = (components.aircraft as { spec?: AircraftSpec } | undefined)?.spec;
  const vehicle = components.vehicle as { visual?: unknown; spec?: unknown } | undefined;
  if (aircraft !== undefined) {
    const visual = createAircraftVisual(model, aircraft, livery);
    object = visual.object;
    // Parked: engine off, gear down, flaps up.
    const parked = (time: number): void =>
      visual.update(
        {
          rotorAngle: 0,
          airspeed: 0,
          altitudeAGL: 0,
          yaw: 0,
          pitch: 0,
          roll: 0,
          rpm: 0,
          verticalSpeed: 0,
          gearPosition: 1,
          flapPosition: 0,
          grounded: true,
        } as never,
        {
          power: 0,
          pitch: 0,
          roll: 0,
          yaw: 0,
          brake: true,
          engine: false,
          gear: true,
          flaps: false,
          actuators: {},
        } as never,
        0,
        { night: 0 },
        time,
      );
    parked(0);
    frame = (camera, time) => {
      visual.updateView([camera.x, camera.y, camera.z]);
      visual.updateShadows(undefined);
      parked(time);
    };
    dispose = () => visual.dispose();
  } else if (vehicle?.visual !== undefined) {
    const visual = createVehicleVisual(
      model,
      {
        ...(vehicle as Parameters<typeof createVehicleVisual>[1]),
        ...(plan.paint !== undefined ? { color: plan.paint } : {}),
      },
      livery,
    );
    object = visual.object;
    visual.update(0, 0, undefined, 0);
    dispose = () => (visual as { dispose?: () => void }).dispose?.();
  } else object = model;
  object.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh === true) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
  const holder = new THREE.Group();
  holder.name = `set-piece-model:${plan.id}`;
  holder.add(object);
  holder.position.set(plan.at[0], 0, plan.at[1]);
  holder.rotation.y = plan.yaw;
  return { id: plan.id, object: holder, frame, dispose };
}

/** A board of artwork on a wall: the graphic on a plane, on a backing when the piece names one. */
export function buildBoard(plan: PlannedBoard): { object: THREE.Object3D; dispose(): void } {
  const group = new THREE.Group();
  group.name = `set-piece-board:${plan.id}`;
  const aspect = plan.width / plan.height;
  const texture = liveryGraphicTexture(
    plan.graphic as unknown as LiveryGraphic,
    Math.round(Math.min(1024, 256 * Math.max(1, aspect))),
  );
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(plan.width, plan.height),
    new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      roughness: 0.6,
      metalness: 0,
    }),
  );
  // In front of the backing's face (its box is 0.08 m deep, centred on the board).
  art.position.z = 0.055;
  group.add(art);
  let backing: THREE.Mesh | undefined;
  if (plan.background !== undefined) {
    backing = new THREE.Mesh(
      new THREE.BoxGeometry(plan.width * 1.08, plan.height * 1.18, 0.08),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(plan.background), roughness: 0.7 }),
    );
    backing.castShadow = true;
    group.add(backing);
  }
  group.position.set(plan.position[0], plan.position[1], plan.position[2]);
  group.rotation.y = plan.yaw;
  return {
    object: group,
    dispose() {
      art.geometry.dispose();
      (art.material as THREE.Material).dispose();
      texture.dispose();
      backing?.geometry.dispose();
      (backing?.material as THREE.Material | undefined)?.dispose();
    },
  };
}

export type { JsonObject };
