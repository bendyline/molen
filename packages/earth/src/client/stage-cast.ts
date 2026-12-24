/**
 * The cast of an Earth sequence on screen: each member's entity model posed from its path
 * (stage-path.ts) every frame, without physics or an ECS entity.
 *
 * An aircraft type is drawn with its full entity visual (`createAircraftVisual` from
 * molen-client/aircraft, the one a flown aircraft uses), not the ambient traffic copy: the camera
 * stands tens of meters from it beside a runway, where ambient's merged, shadowless, cabin-free
 * copy reads as a toy, while the full visual casts its own shadow on the runway (which is what
 * shows the wheels leaving it), draws its cockpit only when the camera is near (`updateView`),
 * and moves its gear legs, flaps, propellers or fans and lamps from what the path sets. Lights the
 * path leaves unset are worked as a crew would (`automaticAircraftLights`). Gear and flaps travel at
 * the type's own rates toward what the keys select. The path's point is where the main wheels
 * touch: as the nose comes up on rotation the model pivots about them instead of sinking its tail
 * into the runway. Any other type is drawn as its model, still. A member with an `opacity` under 1
 * is drawn see-through in materials of its own (the model's are shared) and casts no shadow.
 *
 * Related: stage-path.ts (the pose), stage.ts (the player), ../client/aircraft.ts in molen-client.
 */

import { MOVING_CASTERS } from '@bendyline/molen-client';
import { type AircraftVisual, createAircraftVisual } from '@bendyline/molen-client/aircraft';
import type { TypeLibrary } from '@bendyline/molen-kernel/content';
import {
  AIRCRAFT_LIGHT_ACTUATORS,
  type AircraftData,
  type AircraftInputData,
  type AircraftSpec,
  type AircraftStateData,
  aircraftGearLayout,
  aircraftLightGroups,
  automaticAircraftLights,
  type LiveryData,
} from '@bendyline/molen-schema';
import * as THREE from 'three';
import { selectLivery } from './liveries';
import type { StagePose } from './stage-path';
import type { EarthSequenceCast } from './stage-sequence';
import type { StageShotSubject } from './stage-shots';
import { earthTypeSummary } from './type-catalog';

/** What the cast needs from the view. */
export interface StageCastHost {
  types: TypeLibrary | undefined;
  /** A type's model (a fresh copy each call). */
  loadModel(type: string, signal?: AbortSignal): Promise<THREE.Object3D>;
  /** Warm an object's shaders before it is shown. */
  prepare?(object: THREE.Object3D): Promise<void>;
}

/** One frame's surroundings for posing. */
export interface StageCastFrame {
  /** Camera position (world). */
  camera: readonly [number, number, number];
  /** 0 by day to 1 at night. */
  night: number;
  /** Seconds, for flashing lamps. */
  time: number;
  dt: number;
}

const DEFAULT_SIZE = { length: 6, span: 3, height: 3 };

/** Move toward `target` at full travel in `time` seconds (instant without a time). */
function travel(position: number, target: number, time: number | undefined, dt: number): number {
  if (Number.isNaN(position) || time === undefined || time <= 0) return target;
  const step = dt / time;
  return position + Math.max(-step, Math.min(step, target - position));
}

/** A cast member's model: see the file comment. */
export class StageActor {
  readonly id: string;
  readonly type: string;
  /** `loading` until its model is built and warmed; `failed` when it could not be. */
  status: 'loading' | 'ready' | 'failed' = 'loading';
  /** Settles when the model is ready or has failed (never rejects). */
  readonly ready: Promise<void>;
  /** Set once the type's definition is read (`ready`): an aircraft's is read when first wanted. */
  private spec: AircraftSpec | undefined;
  private visual: AircraftVisual | undefined;
  private object: THREE.Object3D | undefined;
  private root: THREE.Object3D | undefined;
  private disposed = false;
  private readonly abort = new AbortController();
  private gear = Number.NaN;
  private flaps = Number.NaN;
  private rotor = 0;
  /** A see-through member's own materials. */
  private ghosts: THREE.Material[] = [];
  /** The main wheels' contact, model coordinates: the point the path describes. */
  private readonly pivot: THREE.Vector3 = new THREE.Vector3();
  private readonly quaternion = new THREE.Quaternion();
  private readonly euler = new THREE.Euler(0, 0, 0, 'YXZ');
  readonly size: { length: number; span: number; height: number };

  constructor(member: EarthSequenceCast, host: StageCastHost) {
    this.id = member.id;
    this.type = member.type;
    const types = host.types;
    // The size is known before the type is read (its summary); the rest waits for `ready`.
    const summary =
      types?.has(member.type) === true ? earthTypeSummary(types, member.type) : undefined;
    this.size =
      summary?.length !== undefined && summary.span !== undefined && summary.height !== undefined
        ? { length: summary.length, span: summary.span, height: summary.height }
        : DEFAULT_SIZE;
    this.ready = (async () => {
      try {
        if (types === undefined || !types.has(member.type))
          throw new Error(`${member.type} is not a type in the content packs`);
        // Read the type's definition first (a library that predates `ensure` holds it already).
        await (types as Partial<TypeLibrary>).ensure?.([member.type]);
        if (this.disposed) return;
        const components = types.components(member.type);
        const spec = (components.aircraft as AircraftData | undefined)?.spec;
        this.spec = spec;
        if (spec !== undefined && spec.model !== 'helicopter') {
          const layout = aircraftGearLayout(spec);
          const main = layout.legs[1];
          // Legs stand from the center of mass, meters to the left and forward.
          if (main !== undefined) this.pivot.set(0, 0, spec.centerOfMass[2] + main.z);
        }
        let livery: LiveryData | undefined = components.livery as LiveryData | undefined;
        if (member.livery !== undefined && livery !== undefined) {
          try {
            livery = selectLivery(livery, member.livery);
          } catch {
            // An unknown variant keeps the type's own paint.
          }
        }
        const model = await host.loadModel(member.type, this.abort.signal);
        if (this.disposed) return;
        let object: THREE.Object3D;
        if (spec !== undefined) {
          this.visual = createAircraftVisual(model, spec, livery);
          object = this.visual.object;
        } else object = model;
        object.traverse((node) => {
          node.userData.walkIgnore = true;
        });
        object.visible = false;
        const opacity = member.opacity ?? 1;
        if (opacity < 1) this.ghosts = seeThrough(object, opacity);
        else object.userData[MOVING_CASTERS] = true;
        await host.prepare?.(object);
        if (this.disposed) {
          this.visual?.dispose();
          return;
        }
        this.object = object;
        if (this.root !== undefined) this.root.add(object);
        this.status = 'ready';
      } catch {
        if (!this.disposed) this.status = 'failed';
      }
    })();
  }

  /** Hang the model under a stack's streamed root (again after a re-anchor). */
  attach(root: THREE.Object3D): void {
    if (this.root === root) return;
    this.root = root;
    if (this.object !== undefined) root.add(this.object);
  }

  /** The model's orientation for a pose: local +Z forward, as aircraft entities are. */
  rotationOf(pose: StagePose): [number, number, number, number] {
    // Compass heading h faces (sin h, 0, -cos h): yaw π - h about +Y; nose up turns +Z toward +Y.
    this.euler.set(-pose.pitch, Math.PI - pose.heading, pose.roll, 'YXZ');
    this.quaternion.setFromEuler(this.euler);
    return [this.quaternion.x, this.quaternion.y, this.quaternion.z, this.quaternion.w];
  }

  /**
   * The model origin for a pose. Level, it stands at the path's point; pitched or banked, it
   * moves so the pivot (the main wheels) stays where it would be level: a rotating airliner lifts
   * its nose about its wheels instead of sinking its tail.
   */
  originOf(pose: StagePose, rotation: readonly number[]): [number, number, number] {
    this.quaternion.set(rotation[0] ?? 0, rotation[1] ?? 0, rotation[2] ?? 0, rotation[3] ?? 1);
    const turned = this.pivot.clone().applyQuaternion(this.quaternion);
    const level = this.pivot
      .clone()
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI - pose.heading);
    return [
      pose.position[0] + level.x - turned.x,
      pose.position[1] + level.y - turned.y,
      pose.position[2] + level.z - turned.z,
    ];
  }

  /** What a shot sees of it at a pose. */
  subject(pose: StagePose): StageShotSubject {
    const rotation = this.rotationOf(pose);
    const origin = this.originOf(pose, rotation);
    const center = new THREE.Vector3(0, this.size.height / 2, 0)
      .applyQuaternion(this.quaternion.set(rotation[0], rotation[1], rotation[2], rotation[3]))
      .add(new THREE.Vector3(origin[0], origin[1], origin[2]));
    return {
      position: origin,
      center: [center.x, center.y, center.z],
      heading: pose.heading,
      rotation,
      velocity: [...pose.velocity],
      size: this.size,
      aircraft: this.spec !== undefined,
    };
  }

  /** Pose the model, or hide it (undefined: outside its path's time). */
  pose(pose: StagePose | undefined, frame: StageCastFrame): void {
    const object = this.object;
    if (object === undefined) return;
    if (pose === undefined) {
      object.visible = false;
      return;
    }
    const rotation = this.rotationOf(pose);
    const origin = this.originOf(pose, rotation);
    object.position.set(origin[0], origin[1], origin[2]);
    object.quaternion.set(rotation[0], rotation[1], rotation[2], rotation[3]);
    object.visible = true;
    const visual = this.visual;
    const spec = this.spec;
    if (visual === undefined || spec === undefined) return;
    const height = pose.height ?? 0;
    const grounded = height < 0.3;
    this.gear = travel(this.gear, pose.gearDown ? 1 : 0, spec.airplane?.gearTransitTime, frame.dt);
    this.flaps = travel(this.flaps, pose.flaps, spec.airplane?.flapTransitTime, frame.dt);
    const rpm = 0.25 + 0.75 * pose.throttle;
    this.rotor = (this.rotor + frame.dt * rpm * 120) % (Math.PI * 2);
    const groups = aircraftLightGroups(spec);
    const crew = automaticAircraftLights({
      engine: true,
      grounded,
      groundSpeed: Math.hypot(pose.velocity[0], pose.velocity[2]),
      altitudeAGL: height,
      gearDown: this.gear > 0.5,
      occupied: true,
      night: frame.night,
    });
    const actuators = Object.fromEntries(
      groups.map((group) => [
        AIRCRAFT_LIGHT_ACTUATORS[group],
        (pose.lights[group] ?? crew[group]) ? 1 : 0,
      ]),
    );
    visual.updateView(frame.camera);
    visual.updateShadows(undefined);
    visual.update(
      {
        rotorAngle: this.rotor,
        airspeed: pose.speed,
        altitudeAGL: height,
        yaw: Math.PI - pose.heading,
        pitch: pose.pitch,
        roll: pose.roll,
        rpm,
        verticalSpeed: pose.velocity[1],
        gearPosition: this.gear,
        flapPosition: this.flaps,
        grounded,
      } as unknown as AircraftStateData,
      {
        power: pose.throttle,
        pitch: 0,
        roll: 0,
        yaw: 0,
        brake: false,
        engine: true,
        gear: pose.gearDown,
        flaps: pose.flaps > 0,
        actuators,
      } as unknown as AircraftInputData,
      origin[1],
      { night: frame.night },
      frame.time,
    );
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.abort.abort();
    this.object?.removeFromParent();
    this.visual?.dispose();
    for (const material of this.ghosts.splice(0)) material.dispose();
    this.visual = undefined;
    this.object = undefined;
  }
}

/**
 * Draw a model see-through, in copies of its materials, which are returned to be disposed. Depth is
 * still written, so the near side hides the far one and it reads as one pale shape.
 */
function seeThrough(object: THREE.Object3D, opacity: number): THREE.Material[] {
  const copies = new Map<THREE.Material, THREE.Material>();
  const copy = (material: THREE.Material): THREE.Material => {
    const known = copies.get(material);
    if (known !== undefined) return known;
    const made = material.clone();
    // `clone` leaves a patched shader behind.
    made.onBeforeCompile = material.onBeforeCompile;
    made.customProgramCacheKey = material.customProgramCacheKey;
    made.transparent = true;
    made.opacity = material.opacity * opacity;
    made.depthWrite = true;
    copies.set(material, made);
    return made;
  };
  object.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh !== true) return;
    mesh.castShadow = false;
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(copy) : copy(mesh.material);
  });
  return [...copies.values()];
}
