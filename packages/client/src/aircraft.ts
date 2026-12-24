import type {
  AircraftInputData,
  AircraftSpec,
  AircraftStateData,
  LiveryData,
} from '@bendyline/molen-schema';
import { aircraftLightGroupOn } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { createAircraftCabinFill } from './aircraft-cabin-fill';
import { type AircraftCockpit, createAircraftCockpit } from './aircraft-controls';
import { createAircraftDamageVisual } from './aircraft-damage';
import { type AircraftDisplays, createAircraftDisplays } from './aircraft-displays';
import { createAircraftExhaust, jetNozzleOpening, NOZZLE_RESPONSE } from './aircraft-exhaust';
import { type AircraftGearVisual, createAircraftGearVisual } from './aircraft-gear';
import { type AircraftHud, type AircraftHudFrame, createAircraftHud } from './aircraft-hud';
import {
  type AircraftLightsVisual,
  createAircraftCabinLights,
  createAircraftLights,
} from './aircraft-lights';
import { createAircraftPropellers } from './aircraft-propellers';

export * from './aircraft-cockpit-pointer';
export * from './aircraft-collision';
export * from './aircraft-controls';
export type { AircraftDisplays, AircraftTapeView } from './aircraft-displays';
export * from './aircraft-exhaust';
export * from './aircraft-gear';
export * from './aircraft-hud';
export * from './aircraft-instruments';
export * from './aircraft-light-state';
export * from './aircraft-lights';
export * from './pilot-motion';

import { applyLivery } from './livery';
import {
  createModelSignalVisual,
  type ModelSignals,
  type ModelSignalVisual,
  readModelSignals,
} from './model-signals';
import { createRotorBlur, type RotorBlur } from './rotor-blur';
import { composeOnlyWhenMoved } from './three/still-matrices';
import type { VehicleCameraOptions, VehicleCameraPose } from './vehicle-camera';
import { drawGlassInOnePass, isGlass } from './vehicle-glass';
import { createVehicleInteriorVisual, type VehicleInteriorVisual } from './vehicle-interior';

/** The group the cockpit-controls generator adds beside a model's cockpit: levers and legends. */
const FLIGHT_CONTROLS_NODE = 'flight-controls';
/**
 * Angular radius (radians) below which a cabin part is left out of the frame: under four pixels
 * across in a 1080p view with a 60° field of view. From a chase camera fifteen meters back,
 * gauges, needles and switches are each smaller than that behind the canopy, and each was a draw:
 * the P-51's cockpit, 415 meshes, was a quarter of a takeoff's draws in chase view.
 */
const CABIN_DETAIL_ANGLE = 0.002;
/**
 * Sun shadow-map texel (meters) beyond which the map no longer resolves an aircraft's own canopy
 * frame, seat and panels. Coarser, their shadows on the aircraft fall in blocks that jump as it
 * slides across the map's texel grid: at 0.2 m (100 m above the ground on High) about 1% of an
 * F-15C's cockpit view changed from frame to frame in straight flight, at 0.8 m 10%, a cockpit
 * flickering in the sun. It comes back once texels are SELF_SHADOW_RETURN or finer.
 */
const SELF_SHADOW_TEXEL = 0.15;
const SELF_SHADOW_RETURN = 0.12;

export interface AircraftVisual {
  setLivery(data: LiveryData | undefined): void;
  object: THREE.Object3D;
  cockpit: AircraftCockpit;
  interior?: VehicleInteriorVisual;
  /** The spec's exterior `animation` bindings (gear legs and doors, control surfaces). */
  animation?: ModelSignalVisual;
  /**
   * The model's gear legs, slid along their struts by the travel `state.wheels.travel` reports:
   * extended in flight, closed at touchdown and under braking. Absent where the model has no
   * separate legs (gear that is part of the shell, skids).
   */
  gear?: AircraftGearVisual;
  /**
   * The glow of the lamps in `spec.visual.lights`, lit by their switch groups' actuators; absent
   * when the type has none. `update` poses it: pass the night factor as the `night` signal (0 by
   * day to 1 at night, `earthNightFactor`), which makes the glows larger and brighter.
   */
  lights?: AircraftLightsVisual;
  /**
   * The collimated head-up display of `spec.visual.hud`, drawn while the camera is at the pilot's
   * eye (`updateView` first, then `update`); absent when the type has none.
   */
  hud?: AircraftHud;
  /**
   * The live screens of `spec.visual.displays`, painted while the camera is near the pilot's eye
   * (`updateView` first, then `update`); absent when the type has none.
   */
  displays?: AircraftDisplays;
  /**
   * The readings the cockpit and exterior were last posed with: telemetry, pilot input and the
   * host's own signals, before derived expressions. A copy of a cockpit part posed from them (the
   * vehicle console) moves exactly as the cockpit does.
   */
  readonly signals: ModelSignals;
  update(
    state: AircraftStateData,
    input: AircraftInputData,
    altitude: number,
    signals?: ModelSignals,
    timeSeconds?: number,
  ): void;
  /**
   * The camera, in the coordinates of `object.position`. Cabin nodes (the spec's interior and the
   * generated flight controls) are drawn only near it: from farther away a cockpit is a few pixels
   * behind the canopy, yet it held most of an aircraft's draw calls, and as many again in the
   * shadow pass. Boarded and chase views are always near enough, but within the cabin a part too
   * small to see from the camera (CABIN_DETAIL_ANGLE) leaves the frame through its render layers,
   * so a binding's or damage's own `visible` is never overridden. The next `update` also turns the
   * afterburner flames (`spec.visual.exhausts`) to face this camera; call this first. `zoom` is
   * the camera's lens zoom (2 draws everything twice as large; see `ViewZoom`): the cabin and its
   * parts are judged as if that many times nearer. Pass the camera's current quaternion
   * (`AircraftCameraPose.rotation`) with its position to turn a helmet display in the same frame.
   */
  updateView(
    camera: readonly [number, number, number],
    zoom?: number,
    rotation?: readonly [number, number, number, number],
  ): void;
  /**
   * The sun shadow map's texel size in meters (`Renderer.shadowTexelSize`) for the aircraft a view
   * is built around: the one flown or followed. Hosts pass `undefined` for every other aircraft.
   * While texels are too coarse to resolve the aircraft's own parts (over 0.15 m), it casts no
   * sun shadow until they are 0.12 m or finer. Its shadows on itself and on the ground below go,
   * and it still receives shadows from terrain, buildings and clouds. Hosts also pass `undefined`
   * for the aircraft while it casts from a sun map of its own (`Renderer.setShadowSubject`).
   */
  updateShadows(texel: number | undefined): void;
  dispose(): void;
}
/**
 * Takes ownership of a loaded library GLB. The named nodes remain editable in a DCC.
 *
 * The gear and flaps follow `state.gearPosition` and `state.flapPosition` as they travel, or the
 * selection in `input` when the state has no positions (helicopters, hosts that animate only).
 *
 * Signals a model names for itself (`visual.interior.sources`, `visual.animation.sources`) that
 * read the aircraft's state, input, spec or transform are filled in from what `update` is given,
 * unless the host passes them. A host that only calls `update` (ambient traffic, a stage) then
 * moves the same gear legs as the flown aircraft; without this an ATR 72 had no wheels there.
 */
export function createAircraftVisual(
  model: THREE.Object3D,
  spec: AircraftSpec,
  livery?: LiveryData,
): AircraftVisual {
  // First, while nothing else holds the materials: it copies those the skin outside shares.
  const cabinFill = createAircraftCabinFill(
    model,
    new Set([...(spec.visual.interior?.nodes ?? []), FLIGHT_CONTROLS_NODE]),
  );
  const cockpit = createAircraftCockpit(model, spec);
  const interior =
    cockpit.interior === undefined
      ? undefined
      : createVehicleInteriorVisual(model, cockpit.interior);
  const animation =
    spec.visual.animation === undefined
      ? undefined
      : createModelSignalVisual(model, spec.visual.animation);
  const moving = new Map<string, THREE.Object3D[]>();
  const articulatedGear = new Set(
    (spec.visual.animation?.bindings ?? [])
      .filter((binding) => binding.property === 'rotation' || binding.property === 'position')
      .map((binding) => binding.node),
  );
  model.traverse((o) => {
    o.userData.vehicleGeometry = true;
    if (o instanceof THREE.Mesh) {
      // Glass by name or by material: most catalog aircraft name theirs glass or glazing.
      o.castShadow = !o.name.includes('canopy') && !o.name.includes('bubble') && !isGlass(o);
      o.receiveShadow = true;
      drawGlassInOnePass(o);
    }
    const list = moving.get(o.name) ?? [];
    list.push(o);
    moving.set(o.name, list);
  });
  const turn = (name: string, axis: 'x' | 'y' | 'z', angle: number): void => {
    for (const node of moving.get(name) ?? []) node.rotation[axis] = angle;
  };
  let appearance = livery === undefined ? undefined : applyLivery(model, livery);
  const cabin = [...(spec.visual.interior?.nodes ?? []), FLIGHT_CONTROLS_NODE].flatMap(
    (name) => moving.get(name) ?? [],
  );
  // Nobody walks into a cockpit (boarding mounts the seat), and its hundreds of small parts made
  // the walker's collision tree beside a parked aircraft take a third of a second to build.
  for (const node of cabin)
    node.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) object.userData.walkIgnore = true;
    });
  const cabinRange = Math.max(60, 3 * Math.max(spec.length, spec.span));
  // Gear legs ride on their struts by the travel the state reports.
  const struts = createAircraftGearVisual(model, spec, new Set(cabin));
  const damage = createAircraftDamageVisual(model, spec);
  let propellers = createAircraftPropellers(model, spec);
  // Afterburner flames and tailpipe glow at the spec's nozzle exits, posed in update().
  const exhaust = createAircraftExhaust(model, spec);
  // The lamps' glow, posed in update() after the damage, which hides parts that broke off; and
  // the cabin windows lit from inside.
  const lights = createAircraftLights(model, spec);
  const cabinLights = createAircraftCabinLights(model, spec);
  // Head-up display symbology, posed in update() from the camera updateView last gave.
  const hud = createAircraftHud(model, spec);
  // Glass-cockpit screens, painted in update() while updateView last put the camera at the seat.
  const displays = createAircraftDisplays(model, spec);
  let seatDistance = Infinity;
  const ownSources = { ...spec.visual.interior?.sources, ...spec.visual.animation?.sources };
  const ownNames = Object.keys(ownSources);
  const ownComponents: Record<string, unknown> = { aircraft: { spec } };
  // Each variable nozzle's opening as its actuators carry it, and when that was last read.
  const nozzles: Record<string, number | undefined> = Object.create(null);
  let nozzleTime: number | undefined;
  // The camera from the last updateView, in the coordinates of model.position.
  let viewer: readonly [number, number, number] | undefined;
  let viewRotation: AircraftHudFrame['rotation'];
  const localViewer = new THREE.Vector3();
  const inverseTurn = new THREE.Quaternion();
  // Airplane propellers (tiltrotors' included) cross-fade into the disk createAircraftPropellers
  // draws, which follows damage and liveries. Every other rotor (helicopter main and tail rotors,
  // fans a jet binds as rotors) blurs here.
  const rotorEngines = spec.engines ?? (spec.engine ? [{ ...spec.engine, id: 'main' }] : []);
  const ownPropeller = (binding: (typeof spec.visual.rotors)[number]): boolean => {
    if (spec.model !== 'airplane') return false;
    const engine =
      binding.engine === undefined
        ? rotorEngines[0]
        : rotorEngines.find((e) => e.id === binding.engine);
    return engine !== undefined && engine.propulsion !== 'jet';
  };
  const blurs = new Map<(typeof spec.visual.rotors)[number], RotorBlur[]>();
  for (const binding of spec.visual.rotors) {
    if (ownPropeller(binding)) continue;
    const prepared = (moving.get(binding.node) ?? []).flatMap(
      (node) => createRotorBlur(node, binding.axis) ?? [],
    );
    if (prepared.length > 0) blurs.set(binding, prepared);
  }
  const shaftSpeed = (id: string | undefined): number =>
    (id === undefined
      ? undefined
      : spec.engines?.find((engine) => engine.id === id)?.rotorAngularSpeed) ??
    spec.engine?.rotorAngularSpeed ??
    spec.engines?.[0]?.rotorAngularSpeed ??
    0;
  // Each engine's signal names, made once: update runs every frame for every aircraft in view.
  const engineKeys = rotorEngines.map((engine) => {
    const prefix = `engines.${engine.id}.`;
    return {
      nozzle: `${prefix}nozzle`,
      rpmNormalized: `${prefix}rpmNormalized`,
      rotorRpm: `${prefix}rotorRpm`,
      failed: `${prefix}failed`,
      thrustN: `${prefix}thrustN`,
      afterburner: `${prefix}afterburner`,
      shaftPowerW: `${prefix}shaftPowerW`,
      combustion: `${prefix}combustion`,
      power: `${prefix}power`,
      enabled: `${prefix}enabled`,
      mixture: `${prefix}mixture`,
      propeller: `${prefix}propeller`,
    };
  });
  // The cockpit's gauges pose nothing anyone sees while the cabin is out of sight (updateView):
  // they wait until it shows, when one update brings them to the readings. Only when every node
  // they move is inside the cabin; otherwise they are posed every update as before.
  const cabinNodes = new Set(cabin);
  const inCabin = (node: THREE.Object3D): boolean => {
    for (let at: THREE.Object3D | null = node; at !== null; at = at.parent)
      if (cabinNodes.has(at)) return true;
    return false;
  };
  const interiorInCabin =
    cockpit.interior?.bindings.every((binding) =>
      (moving.get(binding.node) ?? []).every(inCabin),
    ) === true;
  let cabinShown = true;
  let lastSignals: ModelSignals = {};
  // Cabin parts, farthest-seen first, with the camera distance from the pilot's eye beyond which
  // each is too small to draw. The first `detailed` are drawn; the rest keep their layers here.
  model.updateMatrixWorld(true);
  const modelScale = model.matrixWorld.getMaxScaleOnAxis();
  const details: { mesh: THREE.Mesh; reach: number; layers: number }[] = [];
  const listed = new Set<THREE.Object3D>();
  for (const node of cabin)
    node.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh || listed.has(mesh)) return;
      listed.add(mesh);
      if (mesh.geometry.boundingSphere === null) mesh.geometry.computeBoundingSphere();
      const radius =
        ((mesh.geometry.boundingSphere?.radius ?? 0) * mesh.matrixWorld.getMaxScaleOnAxis()) /
        modelScale;
      details.push({ mesh, reach: radius / CABIN_DETAIL_ANGLE, layers: mesh.layers.mask });
    });
  details.sort((a, b) => b.reach - a.reach);
  let detailed = details.length;
  const eye = new THREE.Vector3();
  // Parts updateShadows took out of the shadow pass; each casts again when texels are fine enough.
  let shadowsOut = false;
  const unshadowed: THREE.Mesh[] = [];
  const castShadows = (cast: boolean): void => {
    shadowsOut = !cast;
    if (cast) {
      for (const mesh of unshadowed) mesh.castShadow = true;
      unshadowed.length = 0;
      return;
    }
    model.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh || !mesh.castShadow) return;
      mesh.castShadow = false;
      unshadowed.push(mesh);
    });
  };
  // Parts that do not move are not recomposed every frame (a parked aircraft's, nearly all).
  composeOnlyWhenMoved(model);
  return {
    setLivery(data) {
      // New propellers record each blade's own shadow flag, so restore the flags first.
      const out = shadowsOut;
      if (out) castShadows(true);
      propellers.dispose();
      appearance?.dispose();
      damage.reset();
      appearance = data === undefined ? undefined : applyLivery(model, data);
      propellers = createAircraftPropellers(model, spec);
      if (out) castShadows(false);
    },
    object: model,
    cockpit,
    interior,
    animation,
    ...(struts ? { gear: struts } : {}),
    ...(lights ? { lights } : {}),
    ...(hud ? { hud } : {}),
    ...(displays ? { displays } : {}),
    get signals() {
      return lastSignals;
    },
    update(state, input, altitude, signals, timeSeconds) {
      const gear = state.gearPosition ?? Number(input.gear);
      const flaps = state.flapPosition ?? Number(input.flaps);
      // Before the bindings pose the gear: some write the very positions the struts moved.
      struts?.release();
      for (const binding of spec.visual.rotors) {
        const engine = binding.engine === undefined ? undefined : state.engines?.[binding.engine];
        turn(
          binding.node,
          binding.axis,
          (engine?.rotorAngle ?? state.rotorAngle) * binding.multiplier,
        );
        // State rpm is a 0..1 fraction; ambient traffic reports a nominal figure, so it saturates.
        const fraction = Math.min(1, engine?.rpm ?? state.rpm ?? 0);
        const speed = fraction * shaftSpeed(binding.engine) * binding.multiplier;
        for (const blur of blurs.get(binding) ?? []) blur.update(speed, !shadowsOut);
      }
      for (const name of spec.visual.gearNodes) {
        // Authored hinges carry the gear into its well. Keep exposed stowed wheels visible
        // (e.g. 737 mains); the legacy hide/show fallback is only for unrigged models.
        if (articulatedGear.has(name)) continue;
        for (const node of moving.get(name) ?? []) node.visible = gear > 0;
      }
      for (const binding of spec.visual.flaps) {
        turn(binding.node, binding.axis, flaps * binding.multiplier);
      }
      for (const binding of spec.visual.ailerons) {
        turn(binding.node, binding.axis, input.roll * binding.multiplier);
      }
      if (spec.visual.interior === undefined && spec.visual.controlStick !== undefined) {
        turn(spec.visual.controlStick.node, spec.visual.controlStick.pitchAxis, input.pitch * 0.22);
        turn(spec.visual.controlStick.node, spec.visual.controlStick.rollAxis, input.roll * 0.22);
      }
      if (spec.visual.interior === undefined && spec.visual.collective !== undefined) {
        turn(
          spec.visual.collective.node,
          spec.visual.collective.axis,
          input.power * spec.visual.collective.multiplier,
        );
      }
      const engineSignals: Record<string, number | undefined> = Object.create(null);
      const bank = rotorEngines;
      // Nozzle actuators follow the schedule with a lag; without a clock they arrive at once.
      const elapsed =
        timeSeconds !== undefined && nozzleTime !== undefined && timeSeconds >= nozzleTime
          ? timeSeconds - nozzleTime
          : undefined;
      nozzleTime = timeSeconds;
      for (let i = 0; i < bank.length; i++) {
        const engine = bank[i] as (typeof bank)[number];
        const keys = engineKeys[i] as (typeof engineKeys)[number];
        const reading = state.engines?.[engine.id];
        const scheduled = jetNozzleOpening(engine, reading);
        if (scheduled !== undefined) {
          const previous = nozzles[engine.id];
          nozzles[engine.id] =
            previous === undefined || elapsed === undefined
              ? scheduled
              : previous + (scheduled - previous) * -Math.expm1(-elapsed / NOZZLE_RESPONSE);
          engineSignals[keys.nozzle] = nozzles[engine.id];
        }
        engineSignals[keys.rpmNormalized] = reading?.rpm;
        engineSignals[keys.rotorRpm] =
          reading === undefined
            ? undefined
            : (reading.rpm * engine.rotorAngularSpeed * 60) / (2 * Math.PI);
        engineSignals[keys.failed] = reading === undefined ? undefined : Number(reading.failed);
        engineSignals[keys.thrustN] = reading?.thrust;
        engineSignals[keys.afterburner] = reading?.afterburner ?? 0;
        engineSignals[keys.shaftPowerW] = reading?.shaftPower;
        engineSignals[keys.combustion] = reading?.combustion;
      }
      let own: ModelSignals | undefined;
      if (ownNames.length > 0 && !(signals !== undefined && ownNames.every((n) => n in signals))) {
        ownComponents.aircraftState = state;
        ownComponents.aircraftInput = input;
        ownComponents.transform = { pos: [model.position.x, altitude, model.position.z] };
        own = readModelSignals(ownSources, (name) => ownComponents[name]);
      }
      const telemetry: ModelSignals = {
        airspeed: state.airspeed,
        trueAirspeed: state.airspeed,
        equivalentAirspeed: state.equivalentAirspeed,
        mach: state.mach,
        overspeed: Number(state.overspeed ?? false),
        departure: state.departure ?? 0,
        vortexRing: state.vortexRing ?? 0,
        afterburner: Math.max(
          0,
          ...Object.values(state.engines ?? {}).map((engine) => engine.afterburner ?? 0),
        ),
        altitude,
        altitudeAGL: state.altitudeAGL,
        heading: state.yaw,
        verticalSpeed: state.verticalSpeed,
        rpm: state.rpm,
        rpmNormalized: state.rpm,
        // Shaft/prop/rotor speed configured by the flight model, never inferred turbine N1/N2.
        rotorRpm:
          spec.engines?.length || spec.engine === undefined
            ? undefined
            : (state.rpm * spec.engine.rotorAngularSpeed * 60) / (2 * Math.PI),
        pitch: state.pitch,
        roll: state.roll,
        pitchRate: state.pitchRate,
        rollRate: state.rollRate,
        yawRate: state.yawRate,
        angleOfAttack: state.angleOfAttack,
        sideslip: state.sideslip,
        loadFactor: state.loadFactor,
        groundSpeed:
          state.velocity === undefined
            ? undefined
            : Math.hypot(state.velocity[0], state.velocity[2]),
        stalled: Number(state.stalled),
        crashed: Number(state.crashed),
        power: input.power,
        pitchInput: input.pitch,
        rollInput: input.roll,
        yawInput: input.yaw,
        elevator: state.elevator ?? input.pitch,
        gear,
        flaps,
        // Kilograms on board; nothing written yet means full tanks.
        fuel: state.fuel ?? spec.fuel?.capacity,
        thrustVector: state.thrustVectorPosition ?? 0,
        engine: Number(input.engine),
        brake: Number(input.brake),
        grounded: Number(state.grounded),
        ...state.actuators,
        ...engineSignals,
        ...own,
        ...signals,
      };
      const written = telemetry as Record<string, number | undefined>;
      for (let i = 0; i < bank.length; i++) {
        const engine = bank[i] as (typeof bank)[number];
        const keys = engineKeys[i] as (typeof engineKeys)[number];
        const lever = input.engines?.[engine.id];
        // Commanded lever position, independent of shaft spool-up and external sensors.
        written[keys.power] = lever?.power ?? input.power;
        written[keys.enabled] = Number(lever?.enabled ?? true);
        written[keys.mixture] = lever?.mixture ?? input.mixture ?? 1;
        written[keys.propeller] = lever?.propeller ?? input.propeller ?? 1;
      }
      Object.assign(telemetry, {
        gearCommand: Number(input.gear),
        flapCommand: Number(input.flaps),
        vectorCommand: input.thrustVector ?? 0,
        engine: Number(input.engine),
        brake: Number(input.brake),
        mixture: input.mixture ?? 1,
        propeller: input.propeller ?? 1,
      });
      lastSignals = telemetry;
      if (cabinShown || !interiorInCabin) interior?.update(telemetry, timeSeconds);
      animation?.update(telemetry, timeSeconds);
      struts?.update(state, gear);
      const camera =
        viewer && (exhaust || lights || hud)
          ? localViewer
              .fromArray(viewer)
              .sub(model.position)
              .applyQuaternion(inverseTurn.copy(model.quaternion).invert())
              .divide(model.scale)
          : undefined;
      const time = timeSeconds ?? performance.now() / 1000;
      if (exhaust) {
        const density = signals?.airDensity ?? 1.225 * Math.exp(-Math.max(0, altitude) / 8500);
        exhaust.update(state, nozzles, camera, density / 1.225, time);
      }
      propellers.update(state, !shadowsOut);
      damage.update(state);
      lights?.update({ state, input, camera, night: signals?.night ?? 0, time });
      hud?.update({
        state,
        eye: camera,
        rotation: viewRotation,
        altitude,
        heading: signals?.trueHeading ?? Math.PI - state.yaw,
        night: signals?.night ?? 0,
      });
      displays?.update(telemetry, seatDistance, time);
      if (cabinShown) cabinFill?.update();
      cabinLights?.update(
        aircraftLightGroupOn('cabin', state.actuators, input.actuators),
        signals?.night ?? 0,
      );
    },
    updateShadows(texel) {
      const out =
        texel !== undefined && texel > (shadowsOut ? SELF_SHADOW_RETURN : SELF_SHADOW_TEXEL);
      if (out !== shadowsOut) castShadows(!out);
    },
    updateView(camera, zoom = 1, rotation) {
      viewer = camera;
      viewRotation = rotation;
      if (cabin.length === 0) return;
      const p = model.position;
      const lens = zoom > 0 && Number.isFinite(zoom) ? zoom : 1;
      const distance = Math.hypot(p.x - camera[0], p.y - camera[1], p.z - camera[2]) / lens;
      // A little hysteresis, so a camera at the edge does not flicker the cabin.
      const shown = distance < cabinRange * (cabinShown ? 1.1 : 1);
      if (shown !== cabinShown) {
        cabinShown = shown;
        for (const node of cabin) node.visible = shown;
      }
      seatDistance = Infinity;
      if (!shown) return;
      eye.fromArray(spec.pilotEye).applyQuaternion(model.quaternion).add(p);
      seatDistance = Math.hypot(eye.x - camera[0], eye.y - camera[1], eye.z - camera[2]);
      const near = seatDistance / lens;
      // The same hysteresis per part: drawn again within its reach, left out beyond a tenth more.
      for (let next = details[detailed]; next !== undefined && near < next.reach; ) {
        next.mesh.layers.mask = next.layers;
        next = details[++detailed];
      }
      for (let last = details[detailed - 1]; last !== undefined && near > last.reach * 1.1; ) {
        last.layers = last.mesh.layers.mask;
        last.mesh.layers.mask = 0;
        last = details[--detailed - 1];
      }
    },
    dispose() {
      damage.reset();
      displays?.dispose();
      propellers.dispose();
      appearance?.dispose();
      const geometries = new Set<THREE.BufferGeometry>(),
        materials = new Set<THREE.Material>();
      model.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          geometries.add(o.geometry);
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m);
        }
      });
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      model.removeFromParent();
    },
  };
}
export interface AircraftCameraPose extends VehicleCameraPose {
  rotation: [number, number, number, number];
}
export function aircraftCameraPose(
  transform: { pos: [number, number, number]; rot: [number, number, number, number] },
  spec: AircraftSpec,
  options: VehicleCameraOptions,
): AircraftCameraPose {
  const q = new THREE.Quaternion().fromArray(transform.rot);
  const origin = new THREE.Vector3().fromArray(transform.pos);
  const look = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(-(options.lookPitch ?? 0), -(options.lookYaw ?? 0), 0, 'YXZ'),
  );
  // The pilot's body under load: the seat carries the head, and the look turns from there.
  const motion = options.view === 'chase' ? undefined : options.motion;
  const seat = motion
    ? q
        .clone()
        .multiply(
          new THREE.Quaternion().setFromEuler(
            new THREE.Euler(-motion.pitch, motion.yaw, motion.roll, 'YXZ'),
          ),
        )
    : q;
  const direction = new THREE.Vector3(0, 0, 1).applyQuaternion(look).applyQuaternion(seat);
  const eye = new THREE.Vector3().fromArray(spec.pilotEye);
  if (motion) eye.add(new THREE.Vector3().fromArray(motion.offset));
  if (options.view === 'cockpit' && spec.visual.hud) {
    // Turn about the head, 8 cm behind the eyes. Even with no acceleration, looking around
    // changes which rays reach the eye through the fixed glass. Straight ahead is pilotEye.
    const radius = 0.08;
    eye.add(new THREE.Vector3(0, 0, radius).applyQuaternion(look));
    eye.z -= radius;
  }
  let position = eye.applyQuaternion(q).add(origin);
  let target = position.clone().add(direction);
  let up = new THREE.Vector3(0, 1, 0).applyQuaternion(seat);
  const shake = options.view === 'chase' ? 0 : Math.min(1, options.shake?.amount ?? 0);
  if (shake > 0) {
    // Buffet: the seat hammers up and down and the view nods and rocks with it.
    const time = options.shake?.time ?? 0;
    const wobble = (rate: number, phase: number): number =>
      Math.sin(time * rate + phase) + 0.5 * Math.sin(time * rate * 1.73 + phase * 2.1);
    const left = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
    position
      .addScaledVector(up, 0.0085 * shake * wobble(64, 0))
      .addScaledVector(left, 0.0035 * shake * wobble(47, 1));
    target = position
      .clone()
      .add(direction)
      .addScaledVector(up, 0.0028 * shake * wobble(58, 2))
      .addScaledVector(left, 0.0014 * shake * wobble(49, 0.7));
    up = up.addScaledVector(left, 0.0042 * shake * wobble(67, 3)).normalize();
  }
  if (options.view === 'chase') {
    // Aim at the center of mass, the point the airframe turns about in flight. The transform's
    // origin is the landing contact under the fuselage (2 m below a fighter's center): a camera
    // following that swung through a circle on every roll, and the airplane was seen turning
    // about a point beneath itself.
    target = new THREE.Vector3().fromArray(spec.centerOfMass).applyQuaternion(q).add(origin);
    // A long, narrow team recedes into a single column at the usual wing clearance.
    const distance = spec.guidedFlight
      ? Math.max(spec.span, spec.length * 0.95)
      : spec.length * 1.5;
    position = target
      .clone()
      .addScaledVector(direction, -distance)
      .add(new THREE.Vector3(0, 4.5, 0));
    const hit = options.obstructionDistance?.(target.toArray(), position.toArray());
    if (hit !== undefined && hit < target.distanceTo(position)) {
      const offset = position.clone().sub(target).normalize();
      position.copy(target).addScaledVector(offset, Math.max(0.3, hit - 0.3));
    }
    // World up keeps the horizon level in ordinary flight; toward the vertical of a loop it
    // stops defining a view, so the camera takes the airframe's own up instead.
    const vertical = THREE.MathUtils.smoothstep(Math.abs(direction.y), 0.7, 0.95);
    up = new THREE.Vector3(0, 1, 0).lerp(up, vertical).normalize();
  }
  const forward = target.clone().sub(position).normalize();
  const rotation = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().lookAt(position, target, up),
  );
  return {
    position: position.toArray(),
    lookAt: target.toArray(),
    rotation: rotation.toArray(),
    yaw: Math.atan2(forward.z, forward.x),
    pitch: Math.asin(forward.y),
  };
}
