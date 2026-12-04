/**
 * The crew that works an aircraft's light switches: each frame it sets every switch group the
 * type has (`navLights`, `beaconLights`, ... actuators) to what the flight phase calls for
 * (`automaticAircraftLights`), except groups the pilot has switched by hand, which stay as the
 * pilot left them until the engine is shut down or the pilot gets out. Hosts that fly an aircraft
 * (the Earth view's `EarthAircraft`, World Explorer's `WorldAircraft`) keep one crew for the
 * flown aircraft and run it after applying the pilot's actuator presses.
 *
 * The landing-light switch (L in the pilot's keys) also carries the taxi lights with it, as most
 * pilots work them together; either can still be switched alone from the controls screen or the
 * cockpit. With `automatic` off the crew only does that, leaving every switch to the pilot.
 *
 * Related: `@bendyline/molen-schema`'s `aircraft-lights.ts` (the rules), `aircraft-lights.ts`
 * (the glows that read the switches), the Earth host's night lighting (the beams).
 */
import {
  type ActuatorInputs,
  AIRCRAFT_LIGHT_ACTUATORS,
  type AircraftInputData,
  type AircraftLightGroup,
  type AircraftLightSituation,
  type AircraftSpec,
  type AircraftStateData,
  aircraftLightGroupOf,
  aircraftLightGroups,
  automaticAircraftLights,
} from '@bendyline/molen-schema';

/** What the automatic switching knows of an aircraft, from its state, input and the scene. */
export function aircraftLightSituation(
  spec: AircraftSpec,
  state: AircraftStateData,
  input: AircraftInputData,
  scene: { occupied: boolean; night: number },
): AircraftLightSituation {
  const velocity = state.velocity;
  return {
    engine: input.engine,
    grounded: state.grounded,
    groundSpeed: velocity ? Math.hypot(velocity[0], velocity[2]) : state.airspeed,
    altitudeAGL: state.altitudeAGL,
    gearDown: spec.airplane?.fixedGear === true || (state.gearPosition ?? Number(input.gear)) > 0.5,
    occupied: scene.occupied,
    night: scene.night,
    crashed: state.crashed,
  };
}

export interface AircraftLightCrewOptions {
  /** Work the switches by flight phase. Default true; false leaves them to the pilot. */
  automatic?: boolean;
}

/** A switch input read as on or off. */
function switchedOn(value: number | boolean | undefined): boolean {
  return value === true || (typeof value === 'number' && value > 0.5);
}

export class AircraftLightCrew {
  automatic: boolean;
  /** Groups the pilot switched by hand since the engine last stopped or the crew was reset. */
  private readonly manual = new Set<AircraftLightGroup>();
  /** Where the crew left each switch last frame: a switch found elsewhere was the pilot's. */
  private readonly left = new Map<AircraftLightGroup, boolean>();
  private engine = false;

  constructor(options: AircraftLightCrewOptions = {}) {
    this.automatic = options.automatic ?? true;
  }

  /** Groups the pilot holds by hand. */
  get overridden(): ReadonlySet<AircraftLightGroup> {
    return this.manual;
  }

  /** Forget the pilot's switching: a new flight, or a recovered aircraft. */
  reset(): void {
    this.manual.clear();
    this.left.clear();
    this.engine = false;
  }

  /**
   * The light actuators for this frame, from the switches as they stand after anything the
   * pilot did since the last frame: a key press, a click on a cockpit switch, a host's command.
   * A switch the crew finds other than it left it is the pilot's from then on. `toggled` names
   * switches pressed this frame, for a host that applies presses after this call instead.
   * Returns the same object when nothing changes.
   */
  apply(
    spec: AircraftSpec,
    actuators: ActuatorInputs | undefined,
    situation: AircraftLightSituation,
    toggled: Iterable<string> = [],
  ): ActuatorInputs | undefined {
    const groups = aircraftLightGroups(spec);
    if (groups.length === 0) return actuators;
    let next = actuators;
    const set = (group: AircraftLightGroup, on: boolean): void => {
      const name = AIRCRAFT_LIGHT_ACTUATORS[group];
      if (next?.[name] !== undefined && switchedOn(next[name]) === on) return;
      next = { ...next, [name]: on };
    };
    const changed = new Set<AircraftLightGroup>();
    for (const name of toggled) {
      const group = aircraftLightGroupOf(name);
      if (group !== undefined && groups.includes(group)) changed.add(group);
    }
    for (const group of groups) {
      const was = this.left.get(group);
      if (was !== undefined && switchedOn(next?.[AIRCRAFT_LIGHT_ACTUATORS[group]]) !== was)
        changed.add(group);
    }
    for (const group of changed) this.manual.add(group);
    // The landing-light switch carries the taxi lights with it.
    if (changed.has('landing') && !changed.has('taxi') && groups.includes('taxi')) {
      set('taxi', switchedOn(next?.[AIRCRAFT_LIGHT_ACTUATORS.landing]));
      this.manual.add('taxi');
    }
    // Shutting the engine down hands every switch back to the crew.
    if (this.engine && !situation.engine) this.manual.clear();
    this.engine = situation.engine;
    if (this.automatic) {
      const wanted = automaticAircraftLights(situation);
      for (const group of groups) if (!this.manual.has(group)) set(group, wanted[group]);
    }
    for (const group of groups)
      this.left.set(group, switchedOn(next?.[AIRCRAFT_LIGHT_ACTUATORS[group]]));
    return next;
  }

  /**
   * The switches as the crew leaves them when the pilot gets out: what the flight phase calls
   * for with nobody aboard, so a parked aircraft goes dark and a running one keeps its beacon.
   */
  leave(
    spec: AircraftSpec,
    actuators: ActuatorInputs | undefined,
    situation: AircraftLightSituation,
  ): ActuatorInputs | undefined {
    this.reset();
    if (!this.automatic) return actuators;
    return this.apply(spec, actuators, { ...situation, occupied: false });
  }
}
