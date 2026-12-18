import type { AircraftInputData, AircraftSpec, AircraftStateData } from '@bendyline/molen-schema';
import * as THREE from 'three';

export type AircraftControlAction =
  | 'speedBrake'
  | 'tailHook'
  | 'canopy'
  | 'wipers'
  | 'headlights'
  | 'power'
  | 'mixture'
  | 'propeller'
  | 'stick'
  | 'yaw'
  | 'gear'
  | 'flaps'
  | 'engine'
  | 'brake'
  | 'thrustVector';
export interface AircraftCockpitControl {
  id: string;
  label: string;
  action: AircraftControlAction;
  /** Omitted for the common throttle or engine master. */
  engine?: string;
  /** Named physical controls; an empty array indicates an unmodeled control. */
  nodes: string[];
}
/** glTF node extras for authored cockpit controls. Motion is relative to the exported rest pose. */
export interface AircraftControlNode {
  action: AircraftControlAction;
  engine?: string;
  motion?: {
    property: 'position' | 'rotation';
    axis: 'x' | 'y' | 'z';
    scale: number;
    offset?: number;
  };
}
export interface AircraftControlChange {
  control: AircraftCockpitControl;
  value: number;
  /** Pitch for a two-axis stick; value is roll. */
  pitch?: number;
}
export interface AircraftCockpit {
  controls: readonly AircraftCockpitControl[];
  /** Adapted interior bindings give each physical throttle its own engine signal. */
  interior: AircraftSpec['visual']['interior'];
  /**
   * Height of the floor at the pilot's feet in the model's frame: the bottom of the rudder pedals
   * nearest their eye. Undefined when the model has no pedals.
   */
  floor: number | undefined;
  pick(ray: THREE.Ray): AircraftCockpitControl | undefined;
}

/** Discover moving controls from their authored input bindings, never from instrument needles. */
export function createAircraftCockpit(model: THREE.Object3D, spec: AircraftSpec): AircraftCockpit {
  const controls: AircraftCockpitControl[] = [];
  let interior =
    spec.visual.interior === undefined ? undefined : structuredClone(spec.visual.interior);
  const nodes = new Map<string, THREE.Object3D[]>();
  model.traverse((node) => nodes.set(node.name, [...(nodes.get(node.name) ?? []), node]));
  const add = (
    action: AircraftControlAction,
    label: string,
    names: string[],
    engine?: string,
  ): AircraftCockpitControl => {
    const control = {
      id: `${action}:${engine ?? controls.length}`,
      action,
      label,
      nodes: names,
      ...(engine === undefined ? {} : { engine }),
    };
    controls.push(control);
    return control;
  };
  const bound = (source: string, pattern: RegExp): string[] => [
    ...new Set(
      (interior?.bindings ?? [])
        .filter(
          (b) =>
            b.source === source &&
            b.property !== 'visible' &&
            pattern.test(b.node) &&
            nodes.has(b.node),
        )
        .map((b) => b.node),
    ),
  ];
  const sticks = [
    ...new Set([
      ...bound('pitchInput', /stick|yoke|cyclic|column|control|wheel/i),
      ...bound('rollInput', /stick|yoke|cyclic|column|control|wheel/i),
    ]),
  ];
  if (!sticks.length && spec.visual.controlStick) sticks.push(spec.visual.controlStick.node);
  add('stick', 'Yoke / stick', sticks);
  add('yaw', 'Rudder pedals', bound('yawInput', /pedal/i));
  const powerNodes = bound('power', /throttle|power|lever|quadrant|collective|thrust/i).filter(
    (name) => !/pointer|needle|gauge|indicator/i.test(name),
  );
  if (!powerNodes.length && spec.visual.collective) powerNodes.push(spec.visual.collective.node);
  const engines = [...(spec.engines ?? [])].sort((a, b) => b.position[0] - a.position[0]);
  // Collective/thrust levers in a tiltrotor or helicopter are duplicated pilot stations.
  const independent =
    engines.length > 1 &&
    powerNodes.length === engines.length &&
    !powerNodes.some((name) => /collective|thrust/i.test(name));
  model.updateMatrixWorld(true);
  const localX = (name: string): number => {
    const node = nodes.get(name)?.[0];
    return node ? model.worldToLocal(node.getWorldPosition(new THREE.Vector3())).x : 0;
  };
  powerNodes.sort((a, b) => localX(b) - localX(a));
  // With a lever per engine, "all throttles" is all of those levers: the per-engine controls,
  // added after it, own each lever's pick, and the common control needs no lever of its own.
  add('power', spec.model === 'helicopter' ? 'Collective' : 'All throttles', [...powerNodes]);
  for (const [index, engine] of engines.entries()) {
    if (engines.length < 2) break;
    const names = independent ? [powerNodes[index] as string] : [];
    add('power', `Engine ${index + 1} throttle`, names, engine.id);
    for (const binding of interior?.bindings ?? []) {
      if (binding.source === 'power' && names.includes(binding.node))
        binding.source = `engines.${engine.id}.power`;
    }
  }
  add('engine', 'Engine master', []);
  const bank = spec.engines ?? (spec.engine ? [{ ...spec.engine, id: 'main' }] : []);
  for (const action of ['mixture', 'propeller'] as const) {
    const supported = bank.filter(
      (e) =>
        e.propulsion !== 'jet' && (action === 'mixture' ? e.mixtureControl : e.propellerControl),
    );
    const label = action === 'mixture' ? 'Mixture' : 'Propeller RPM';
    if (bank.length === 1 && supported.length) add(action, label, bound(action, /mixture|prop/i));
    else
      for (const engine of supported) {
        const index = engines.findIndex((e) => e.id === engine.id);
        add(
          action,
          `Engine ${index + 1} ${label.toLowerCase()}`,
          bound(`engines.${engine.id}.${action}`, /mixture|prop|condition/i),
          engine.id,
        );
      }
  }
  if (engines.length > 1)
    for (const [index, engine] of engines.entries())
      add('engine', `Engine ${index + 1}`, [], engine.id);
  for (const [action, label] of [
    ['speedBrake', 'Speed brake'],
    ['tailHook', 'Tail hook'],
    ['canopy', 'Canopy'],
    ['wipers', 'Wipers'],
    ['headlights', 'Lights'],
  ] as const)
    if (spec.actuators?.[action]) add(action, label, []);
  if (
    (spec.model === 'airplane' && !spec.guidedFlight && !spec.airplane?.fixedGear) ||
    spec.helicopter?.fixedGear === false
  )
    add('gear', 'Landing gear', [
      ...bound('gear', /handle|lever|selector/i),
      ...bound('gearPosition', /handle|lever|selector/i),
    ]);
  if (spec.model === 'airplane' && (spec.airplane?.flapLift ?? 0) > 0)
    add(
      'flaps',
      'Flaps',
      bound(
        'flapPosition',
        /flap.*(?:handle|lever|selector|pump)|(?:lever|handle).*flap|Skylane-flap|ATR72-power-lever-4/i,
      ),
    );
  if (spec.model === 'airplane') add('brake', 'Parking brake', []);
  if (spec.poweredLift)
    add('thrustVector', 'Nozzle / nacelle angle', bound('thrustVector', /lever|thumb/i));
  // Explicit model metadata also wires switches that have no legacy instrument binding.
  // Match only supported actions/engine IDs; arbitrary glTF extras cannot add simulator commands.
  model.traverse((node) => {
    const authored = node.userData.aircraftControl as AircraftControlNode | undefined;
    if (!authored || !node.name) return;
    const control = controls.find(
      (entry) => entry.action === authored.action && entry.engine === authored.engine,
    );
    if (!control) return;
    if (!control.nodes.includes(node.name)) control.nodes.push(node.name);
    const motion = authored.motion;
    if (
      !motion ||
      !['position', 'rotation'].includes(motion.property) ||
      !['x', 'y', 'z'].includes(motion.axis) ||
      !Number.isFinite(motion.scale) ||
      (motion.offset !== undefined && !Number.isFinite(motion.offset))
    )
      return;
    interior ??= { nodes: [], bindings: [] };
    const source = authored.engine
      ? `engines.${authored.engine}.${authored.action === 'engine' ? 'enabled' : authored.action}`
      : ((
          {
            yaw: 'yawInput',
            gear: 'gearCommand',
            flaps: 'flapCommand',
            thrustVector: 'vectorCommand',
          } as Partial<Record<AircraftControlAction, string>>
        )[authored.action] ?? authored.action);
    interior.bindings.push({ node: node.name, source, ...motion });
  });
  const targets = new Map<THREE.Object3D, AircraftCockpitControl>();
  for (const control of controls)
    for (const name of control.nodes)
      for (const node of nodes.get(name) ?? []) targets.set(node, control);
  const caster = new THREE.Raycaster();
  return {
    controls,
    interior,
    floor: pedalFloor(
      model,
      controls
        .flatMap((c) => (c.action === 'yaw' ? c.nodes : []))
        .flatMap((n) => nodes.get(n) ?? []),
      spec.pilotEye,
    ),
    pick(ray) {
      caster.ray.copy(ray);
      model.updateWorldMatrix(true, true);
      for (const hit of caster.intersectObject(model, true)) {
        let hidden = false;
        for (let node: THREE.Object3D | null = hit.object; node; node = node.parent)
          if (!node.visible) hidden = true;
        if (hidden) continue;
        for (let node: THREE.Object3D | null = hit.object; node; node = node.parent) {
          const control = targets.get(node);
          if (control) return control;
        }
        const mesh = hit.object as THREE.Mesh;
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        // Glass does not intercept the pilot; solid panel/seat geometry does.
        if (
          materials.some(
            (material) => material && !(material.transparent && material.opacity < 0.8),
          )
        )
          return undefined;
      }
      return undefined;
    },
  };
}

/** The lowest point, in the model's frame, of the pedal nearest the pilot's eye. */
function pedalFloor(
  model: THREE.Object3D,
  pedals: readonly THREE.Object3D[],
  pilotEye: readonly [number, number, number],
): number | undefined {
  if (pedals.length === 0) return undefined;
  model.updateMatrixWorld(true);
  const toModel = model.matrixWorld.clone().invert();
  const eye = new THREE.Vector3().fromArray(pilotEye);
  let floor: number | undefined;
  let nearest = Number.POSITIVE_INFINITY;
  for (const pedal of pedals) {
    const box = new THREE.Box3();
    pedal.traverse((object) => {
      const geometry = (object as THREE.Mesh).isMesh ? (object as THREE.Mesh).geometry : undefined;
      if (geometry === undefined) return;
      if (geometry.boundingBox === null) geometry.computeBoundingBox();
      if (geometry.boundingBox !== null)
        box.union(
          geometry.boundingBox
            .clone()
            .applyMatrix4(object.matrixWorld.clone().premultiply(toModel)),
        );
    });
    if (box.isEmpty()) continue;
    const distance = box.getCenter(new THREE.Vector3()).distanceTo(eye);
    if (distance >= nearest) continue;
    nearest = distance;
    floor = box.min.y;
  }
  return floor;
}

export function aircraftControlValue(
  input: AircraftInputData,
  control: AircraftCockpitControl,
): number {
  if (['speedBrake', 'tailHook', 'canopy', 'wipers', 'headlights'].includes(control.action))
    return Number(input.actuators?.[control.action] ?? 0);
  if (control.action === 'stick') return input.roll;
  if (control.action === 'power')
    return control.engine ? (input.engines?.[control.engine]?.power ?? input.power) : input.power;
  if (control.action === 'mixture' || control.action === 'propeller')
    return (
      (control.engine ? input.engines?.[control.engine]?.[control.action] : undefined) ??
      input[control.action] ??
      1
    );
  if (control.action === 'engine')
    return Number(
      control.engine ? (input.engines?.[control.engine]?.enabled ?? true) : input.engine,
    );
  return Number(input[control.action] ?? 0);
}

/** Immutable pilot input update; hosts still submit it through flyAircraft's seat/authority checks. */
export function applyAircraftControl(
  input: AircraftInputData,
  change: AircraftControlChange,
  spec: AircraftSpec,
  state?: AircraftStateData,
): AircraftInputData {
  if (
    !Number.isFinite(change.value) ||
    (change.pitch !== undefined && !Number.isFinite(change.pitch))
  )
    return input;
  const { control, value } = change;
  const bank = spec.engines ?? (spec.engine ? [{ ...spec.engine, id: 'main' }] : []);
  if (control.engine && !bank.some((engine) => engine.id === control.engine)) return input;
  const clamp = (v: number, low = 0): number => Math.max(low, Math.min(1, v));
  const next = { ...input };
  if (['speedBrake', 'tailHook', 'canopy', 'wipers', 'headlights'].includes(control.action))
    return spec.actuators?.[control.action]
      ? { ...next, actuators: { ...input.actuators, [control.action]: clamp(value) } }
      : input;
  switch (control.action) {
    case 'stick':
      next.roll = clamp(value, -1);
      next.pitch = clamp(change.pitch ?? input.pitch, -1);
      break;
    case 'yaw':
      next.yaw = clamp(value, -1);
      break;
    case 'power':
      if (control.engine)
        next.engines = {
          ...input.engines,
          [control.engine]: { ...input.engines?.[control.engine], power: clamp(value) },
        };
      else {
        next.power = clamp(value);
        // Common power deliberately synchronizes the levers, preserving individual cutoffs.
        if (input.engines)
          next.engines = Object.fromEntries(
            Object.entries(input.engines).map(([id, entry]) => [
              id,
              Object.fromEntries(Object.entries(entry).filter(([key]) => key !== 'power')),
            ]),
          );
      }
      break;
    case 'mixture':
    case 'propeller': {
      const action = control.action;
      const supported = bank.filter(
        (e) =>
          e.propulsion !== 'jet' && (action === 'mixture' ? e.mixtureControl : e.propellerControl),
      );
      if (!supported.length || (control.engine && !supported.some((e) => e.id === control.engine)))
        return input;
      if (control.engine)
        next.engines = {
          ...input.engines,
          [control.engine]: { ...input.engines?.[control.engine], [action]: clamp(value) },
        };
      else {
        next[action] = clamp(value);
        if (input.engines)
          next.engines = Object.fromEntries(
            Object.entries(input.engines).map(([id, entry]) => [
              id,
              Object.fromEntries(Object.entries(entry).filter(([key]) => key !== action)),
            ]),
          );
      }
      break;
    }
    case 'engine':
      if (control.engine)
        next.engines = {
          ...input.engines,
          [control.engine]: { ...input.engines?.[control.engine], enabled: value > 0 },
        };
      else next.engine = value > 0;
      break;
    case 'gear':
      if (
        (spec.model === 'airplane'
          ? spec.guidedFlight || spec.airplane?.fixedGear
          : spec.helicopter?.fixedGear !== false) ||
        !state ||
        state.grounded
      )
        return input;
      next.gear = value > 0;
      break;
    case 'flaps':
      if (spec.model !== 'airplane' || !spec.airplane?.flapLift) return input;
      next.flaps = clamp(value);
      break;
    case 'brake':
      next.brake = value > 0;
      break;
    case 'thrustVector':
      if (!spec.poweredLift) return input;
      next.thrustVector = clamp(value);
      break;
  }
  return next;
}

/**
 * Where on the throttle lever (0..1) an afterburning jet's reheat begins: its military-power
 * detent, the kernel's `afterburnerDetent` (default 0.85). Undefined for an aircraft with no
 * afterburner. Reheat is the same lever pushed on past the detent, not a separate control.
 */
export function aircraftReheatDetent(spec: AircraftSpec): number | undefined {
  const bank = spec.engines ?? (spec.engine ? [spec.engine] : []);
  const engine = bank.find((candidate) => candidate.afterburnerThrust !== undefined);
  return engine === undefined ? undefined : (engine.afterburnerDetent ?? 0.85);
}

/** A throttle position as a pilot reads it. */
export interface AircraftThrottleReading {
  /** Dry power, 0..1: 1 at military power (the detent), or the whole lever without reheat. */
  dry: number;
  /** How far into the reheat range the lever is, 0..1; undefined with no afterburner. */
  reheat?: number;
  /** HUD text: "74%", "MIL" at the detent, "AB 60%" past it. */
  label: string;
}

/**
 * Read a throttle lever (0..1) as 0–100% up to military power, then the share of the reheat range
 * beyond it: pushing the throttle "past 100%". Without an afterburner the lever is its percentage.
 */
export function aircraftThrottleReading(
  spec: AircraftSpec,
  power: number,
): AircraftThrottleReading {
  const lever = Math.max(0, Math.min(1, power));
  const detent = aircraftReheatDetent(spec);
  if (detent === undefined) return { dry: lever, label: `${Math.round(lever * 100)}%` };
  const dry = Math.min(1, lever / detent);
  const reheat = Math.max(0, (lever - detent) / (1 - detent || 1));
  const percent = Math.round(reheat * 100);
  return {
    dry,
    reheat,
    label: percent > 0 ? `AB ${percent}%` : dry >= 0.995 ? 'MIL' : `${Math.round(dry * 100)}%`,
  };
}

/**
 * A throttle worked by held keys or buttons, which catches at an afterburner's military-power
 * detent as a real lever does: held forward from below, the lever runs up to the detent and
 * stays there; let go and push again to carry it on into reheat. Pulling back passes the detent
 * freely. Absolute levers (a joystick throttle axis, an on-screen lever) do not go through this.
 */
export class AircraftThrottleRamp {
  /** Lever position when the current push began; undefined while no push is held. */
  private start: number | undefined;
  /** True while a held push is resting against the detent. */
  caught = false;

  /**
   * The lever after this frame. `change` is this frame's signed movement from the held control
   * (0 when nothing is held); `detent` from aircraftReheatDetent.
   */
  step(power: number, change: number, detent: number | undefined): number {
    if (!Number.isFinite(change) || change <= 0) {
      this.start = undefined;
      this.caught = false;
      return change < 0 ? Math.max(0, Math.min(1, power + change)) : power;
    }
    this.start ??= power;
    const next = Math.max(0, Math.min(1, power + change));
    this.caught = detent !== undefined && this.start < detent - 1e-9 && next > detent;
    return this.caught && detent !== undefined ? detent : next;
  }
}

/** Flap settings the flap keys and steps move through: up, half and full. */
export const AIRCRAFT_FLAP_SETTINGS: readonly number[] = [0, 0.5, 1];

/**
 * Hardware levers and switch positions for one frame (`PilotInput`'s fields of the same names):
 * absolute levers 0..1 present while mapped, per-engine levers by engine position, and switch
 * positions or flap steps since the previous frame.
 */
export interface AircraftHardwareInput {
  propeller?: number;
  mixture?: number;
  flapLever?: number;
  vectorLever?: number;
  engines?: ReadonlyArray<{ power?: number; propeller?: number; mixture?: number } | undefined>;
  gearCommand?: 'up' | 'down';
  engineCommand?: 'on' | 'off';
  flapSteps?: number;
}

/**
 * Apply hardware levers and switches to an aircraft's controls through the same rules as the
 * cockpit's own (a jet ignores a mixture lever; gear moves only in the air). Per-engine levers
 * reach the aircraft's engines in spec order; the rest follow the common levers.
 */
export function applyAircraftHardware(
  input: AircraftInputData,
  hardware: AircraftHardwareInput,
  spec: AircraftSpec,
  state?: AircraftStateData,
): AircraftInputData {
  let next = input;
  const control = (action: AircraftControlAction, value: number, engine?: string): void => {
    next = applyAircraftControl(
      next,
      {
        control: {
          id: engine ?? 'common',
          label: action,
          action,
          nodes: [],
          ...(engine ? { engine } : {}),
        },
        value,
      },
      spec,
      state,
    );
  };
  if (hardware.propeller !== undefined) control('propeller', hardware.propeller);
  if (hardware.mixture !== undefined) control('mixture', hardware.mixture);
  if (hardware.flapLever !== undefined) control('flaps', hardware.flapLever);
  if (hardware.vectorLever !== undefined) control('thrustVector', hardware.vectorLever);
  const bank = spec.engines ?? (spec.engine ? [{ ...spec.engine, id: 'main' }] : []);
  hardware.engines?.forEach((levers, position) => {
    const engine = bank[position]?.id;
    if (levers === undefined || engine === undefined) return;
    // One engine is the common lever: a single-engine aircraft takes "engine 1" as its throttle.
    const id = bank.length > 1 ? engine : undefined;
    if (levers.power !== undefined) control('power', levers.power, id);
    if (levers.propeller !== undefined) control('propeller', levers.propeller, id);
    if (levers.mixture !== undefined) control('mixture', levers.mixture, id);
  });
  if (hardware.gearCommand !== undefined) control('gear', hardware.gearCommand === 'down' ? 1 : 0);
  if (hardware.engineCommand !== undefined)
    control('engine', hardware.engineCommand === 'on' ? 1 : 0);
  if (hardware.flapSteps) {
    const current = Number(next.flaps);
    const settings = AIRCRAFT_FLAP_SETTINGS;
    let index = settings.findIndex((setting) => setting >= current - 1e-6);
    if (index < 0) index = settings.length - 1;
    // Between settings, a step lands on the next one in its direction.
    if (hardware.flapSteps < 0 && (settings[index] ?? 0) > current + 1e-6) index -= 1;
    const target = settings[Math.max(0, Math.min(settings.length - 1, index + hardware.flapSteps))];
    if (target !== undefined) control('flaps', target);
  }
  return next;
}

/**
 * Turns a trim wheel's position into the flight model's trim rate: rolling the wheel trims, a
 * still wheel holds. Keep one per flown aircraft.
 */
export class AircraftTrimWheel {
  private last: number | undefined;
  /** Trim rate -1..1 (nose up positive) for this frame; undefined while the wheel is still. */
  rate(position: number | undefined, dt: number): number | undefined {
    if (position === undefined || !Number.isFinite(position)) {
      this.last = undefined;
      return undefined;
    }
    const previous = this.last;
    this.last = position;
    if (previous === undefined || dt <= 0) return undefined;
    const moved = position - previous;
    if (Math.abs(moved) < 1e-4) return undefined;
    // A quarter turn of a typical wheel (0.25 of its travel) in a second is full trim rate.
    return Math.max(-1, Math.min(1, moved / dt / 0.25));
  }
}

/** Transient pointer axes are mixed with keyboard/gamepad axes without latching after release. */
export class AircraftPointerAxes {
  pitch = 0;
  roll = 0;
  yaw = 0;
  set(change: AircraftControlChange): void {
    if (change.control.action === 'stick') {
      this.roll = change.value;
      this.pitch = change.pitch ?? 0;
    }
    if (change.control.action === 'yaw') this.yaw = change.value;
  }
  clear(): void {
    this.pitch = this.roll = this.yaw = 0;
  }
}
