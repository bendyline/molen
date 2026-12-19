/**
 * Aircraft overhead: content models (propellers or fans turning) when the host supplies them,
 * otherwise instanced proxies drawn by the vehicle batches.
 */

import type { SceneAdmission } from '@bendyline/molen-client';
import { type AircraftVisual, createAircraftVisual } from '@bendyline/molen-client/aircraft';
import {
  type ActuatorInputs,
  AIRCRAFT_LIGHT_ACTUATORS,
  type AircraftInputData,
  type AircraftSpec,
  type AircraftStateData,
  aircraftLightGroups,
  automaticAircraftLights,
} from '@bendyline/molen-schema';
import type * as THREE from 'three';
import { inSlices, mergeUnder } from './merge';

/** Node names the aircraft visual moves or toggles; everything else on an ambient copy is still. */
function movingNodes(spec: AircraftSpec): Set<string> {
  const visual = spec.visual;
  return new Set([
    ...visual.rotors.map((binding) => binding.node),
    ...visual.gearNodes,
    ...visual.flaps.map((binding) => binding.node),
    ...visual.ailerons.map((binding) => binding.node),
    ...(visual.controlStick !== undefined ? [visual.controlStick.node] : []),
    ...(visual.collective !== undefined ? [visual.collective.node] : []),
    ...(visual.animation?.bindings.map((binding) => binding.node) ?? []),
  ]);
}

/**
 * Drop the cabin (the spec's interior nodes) from an ambient copy, which is never seen from
 * inside. Its animated instruments are moving parts the merge keeps: hundreds of separate digits
 * and needles on each aircraft overhead, every one updated and culled in every frame.
 */
function withoutCabin(model: THREE.Object3D, spec: AircraftSpec): void {
  const names = new Set(spec.visual.interior?.nodes ?? []);
  if (names.size === 0) return;
  const cabin: THREE.Object3D[] = [];
  model.traverse((node) => {
    if (names.has(node.name)) cabin.push(node);
  });
  for (const node of cabin) node.removeFromParent();
}

/** The merge, yielding after each part so a caller can spread it over several tasks. */
function* mergeSteps(model: THREE.Object3D, spec: AircraftSpec): Generator<void, void> {
  withoutCabin(model, spec);
  const moving = movingNodes(spec);
  model.updateMatrixWorld(true);
  // Moving parts keep their nodes, but the still meshes beneath one turn with it: a propeller's
  // blades, each a mesh per material, merge in the propeller's own frame.
  const roots: Array<{ root: THREE.Object3D; minimum: number }> = [{ root: model, minimum: 1 }];
  model.traverse((object) => {
    if (object !== model && moving.has(object.name)) roots.push({ root: object, minimum: 2 });
  });
  for (const { root, minimum } of roots) yield* mergeUnder(root, moving, { minimum });
}

/**
 * An aircraft overhead is seen from hundreds of meters, so its hundreds of still parts (fuselage,
 * wings, canopy frame, cockpit) merge into one mesh per material: a copy costs a draw per
 * material plus its moving parts, instead of one per part (281 for the P-51). Moving parts keep
 * their nodes and bindings. The cabin is dropped and the visual built without the interior, which
 * is never seen from inside overhead. Exported for tests.
 */
export function mergeStaticAircraftParts(model: THREE.Object3D, spec: AircraftSpec): void {
  for (const _ of mergeSteps(model, spec));
}

export interface AmbientAircraftModels {
  load(type: string): Promise<THREE.Object3D | undefined>;
  /**
   * The aircraft spec (rotor and gear bindings) of a type, if it is an aircraft type. A promise
   * when the host reads the type's definition first (a library that loads types as needed).
   */
  aircraft(type: string): AircraftSpec | undefined | Promise<AircraftSpec | undefined>;
}

interface Active {
  visual: AircraftVisual;
  rotor: number;
  /** Gear and flap travel, 0..1 (NaN until first seen): an approach lowers both at the type's rates. */
  gear: number;
  flaps: number;
  spec: AircraftSpec;
}

/** Move toward a selection at `time` seconds for full travel; 0, unset or a first sight is instant. */
function travel(position: number, selected: boolean, time: number | undefined, dt: number): number {
  const target = selected ? 1 : 0;
  if (time === undefined || time <= 0 || Number.isNaN(position)) return target;
  const step = dt / time;
  return position + Math.max(-step, Math.min(step, target - position));
}

const INPUT: AircraftInputData = {
  power: 0.8,
  pitch: 0,
  roll: 0,
  yaw: 0,
  brake: false,
  engine: true,
  gear: false,
  flaps: false,
} as AircraftInputData;

/** What traffic sees of the scene each frame, for its lights. */
export interface AmbientAircraftScene {
  /** Camera position, in the parent's coordinates. */
  camera: readonly [number, number, number];
  /** Artificial-light factor, 0 by day to 1 at night. */
  night: number;
  /** Seconds, for the flashing lamps. */
  time: number;
}

/**
 * The light switches a crew would have on in traffic: always flying with engines running and
 * below 10,000 ft (approaches, departures and overflights near airports), gear down on approach.
 */
function trafficLights(
  spec: AircraftSpec,
  speed: number,
  descending: boolean,
  night: number,
): ActuatorInputs | undefined {
  const groups = aircraftLightGroups(spec);
  if (groups.length === 0) return undefined;
  const wanted = automaticAircraftLights({
    engine: true,
    grounded: false,
    groundSpeed: speed,
    altitudeAGL: descending ? 250 : 900,
    gearDown: descending,
    occupied: true,
    night,
  });
  return Object.fromEntries(
    groups.map((group) => [AIRCRAFT_LIGHT_ACTUATORS[group], wanted[group]]),
  );
}

export class AmbientAircraft {
  private readonly active = new Map<string, Active>();
  private readonly loading = new Set<string>();
  private readonly missing = new Set<string>();
  private disposed = false;
  /**
   * One parsed and merged model per type. Each aircraft is a clone sharing its geometry and
   * materials: a jet's spawn rings replace distant traffic every few seconds, and parsing and
   * merging the model again for each one held the main thread for tens of milliseconds.
   */
  private readonly templates = new Map<string, Promise<THREE.Object3D | undefined>>();

  constructor(
    private readonly models: AmbientAircraftModels,
    private readonly parent: THREE.Object3D,
    private readonly prepare?: (object: THREE.Object3D) => Promise<void> | void,
    private readonly admission?: SceneAdmission | undefined,
  ) {}

  /** Whether a type draws as a model (otherwise the caller draws a proxy). */
  modelled(id: string): boolean {
    return this.active.has(id);
  }

  /**
   * Keep models for live aircraft; returns ids that still need a proxy this frame. With `scene`,
   * each turns its lights toward the camera and lights them as a crew would for its phase.
   */
  sync(
    live: readonly {
      id: string;
      type: string;
      pos: readonly number[];
      rot: readonly number[];
      speed: number;
      descending: boolean;
    }[],
    dt: number,
    scene?: AmbientAircraftScene,
  ): void {
    const seen = new Set<string>();
    for (const plane of live) {
      seen.add(plane.id);
      const entry = this.active.get(plane.id);
      if (entry === undefined) {
        // At 1.5 km a 20 m aeroplane spans about eight pixels at 720p. Keep the
        // renderer's batched proxy until the approach, then retain the model for
        // the rest of this flight to avoid switching back and forth on a turn.
        if (scene !== undefined) {
          const dx = (plane.pos[0] ?? 0) - scene.camera[0];
          const dy = (plane.pos[1] ?? 0) - scene.camera[1];
          const dz = (plane.pos[2] ?? 0) - scene.camera[2];
          if (dx * dx + dy * dy + dz * dz > 1500 * 1500) continue;
        }
        if (!this.missing.has(plane.type) && !this.loading.has(plane.id))
          void this.load(plane.id, plane.type);
        continue;
      }
      entry.rotor = (entry.rotor + dt * 40) % (Math.PI * 2);
      const airplane = entry.spec.airplane;
      entry.gear = travel(entry.gear, plane.descending, airplane?.gearTransitTime, dt);
      entry.flaps = travel(entry.flaps, plane.descending, airplane?.flapTransitTime, dt);
      const object = entry.visual.object;
      object.position.set(plane.pos[0] ?? 0, plane.pos[1] ?? 0, plane.pos[2] ?? 0);
      object.quaternion.set(
        plane.rot[0] ?? 0,
        plane.rot[1] ?? 0,
        plane.rot[2] ?? 0,
        plane.rot[3] ?? 1,
      );
      if (scene !== undefined) entry.visual.updateView(scene.camera);
      const lights =
        entry.visual.lights === undefined
          ? undefined
          : trafficLights(entry.spec, plane.speed, plane.descending, scene?.night ?? 0);
      entry.visual.update(
        {
          rotorAngle: entry.rotor,
          airspeed: plane.speed,
          altitudeAGL: 500,
          yaw: 0,
          pitch: 0,
          roll: 0,
          rpm: 2400,
          verticalSpeed: 0,
          gearPosition: entry.gear,
          flapPosition: entry.flaps,
        } as unknown as AircraftStateData,
        {
          ...INPUT,
          gear: plane.descending,
          flaps: plane.descending,
          ...(lights !== undefined ? { actuators: lights } : {}),
        },
        plane.pos[1] ?? 0,
        scene !== undefined ? { night: scene.night } : undefined,
        scene?.time,
      );
    }
    for (const [id, entry] of this.active)
      if (!seen.has(id)) {
        // Its geometry and materials belong to the type's template.
        entry.visual.object.removeFromParent();
        this.active.delete(id);
      }
  }

  private template(type: string, spec: AircraftSpec): Promise<THREE.Object3D | undefined> {
    let template = this.templates.get(type);
    if (template === undefined) {
      template = this.models.load(type).then(async (model) => {
        if (model !== undefined) await inSlices(mergeSteps(model, spec));
        return model;
      });
      this.templates.set(type, template);
      template.catch(() => this.templates.delete(type));
    }
    return template;
  }

  private async load(id: string, type: string): Promise<void> {
    this.loading.add(id);
    try {
      const spec = await this.models.aircraft(type);
      if (spec === undefined) {
        this.missing.add(type);
        return;
      }
      const template = await this.template(type, spec);
      if (template === undefined) {
        this.missing.add(type);
        return;
      }
      if (this.disposed) return;
      // Cloning the template and binding its parts is admitted: a new airliner was 12 ms of a frame.
      const create = (): AircraftVisual => {
        const created = createAircraftVisual(template.clone(true), {
          ...spec,
          visual: { ...spec.visual, interior: undefined },
        });
        created.object.traverse((object) => {
          object.userData.walkIgnore = true;
          (object as THREE.Mesh).castShadow = false;
        });
        return created;
      };
      const visual = this.admission
        ? await this.admission.run(create, { label: 'ambient-aircraft' })
        : create();
      if (this.disposed) return;
      // Hidden until its shaders are built, as detailed cars are: drawn while they were still
      // compiling, a passing airliner held a frame for a quarter of a second on WebGL.
      visual.object.visible = false;
      this.parent.add(visual.object);
      await this.prepare?.(visual.object);
      if (this.disposed) {
        visual.object.removeFromParent();
        return;
      }
      visual.object.visible = true;
      this.active.set(id, { visual, rotor: 0, gear: Number.NaN, flaps: Number.NaN, spec });
    } catch {
      this.missing.add(type);
    } finally {
      this.loading.delete(id);
    }
  }

  get count(): number {
    return this.active.size;
  }

  dispose(): void {
    this.disposed = true;
    for (const entry of this.active.values()) entry.visual.object.removeFromParent();
    this.active.clear();
    for (const template of this.templates.values())
      void template.then(
        (model) => {
          model?.traverse((object) => {
            const mesh = object as THREE.Mesh;
            if (!mesh.isMesh) return;
            mesh.geometry.dispose();
            for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
              material.dispose();
          });
        },
        () => {},
      );
    this.templates.clear();
  }
}
