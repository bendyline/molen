/**
 * The scenes of airliners being turned round: at some stands of a large airport the people and
 * vehicles at work are a diorama (`airside-turnaround`, `airside-turnaround-wide`, content/dioramas)
 * played in the parked aircraft's frame, near the viewer. Everywhere else, and beyond the scenes'
 * reach, a stand has the still equipment of worldgen-earth's airside-kit.ts.
 *
 * Which stands these are is decided from the airport's data alone (`standTurnround`,
 * airport-facilities.ts), because the worker that places the still equipment leaves the scene's
 * vehicles out of those stands. This only follows the aircraft on show: a scene comes with the
 * aircraft and goes when it is taken or its ground is.
 *
 * Related files: airport-population.ts (the aircraft, `show`), dioramas.ts (the director, which
 * plays the nearest few of all the view's scenes), content/dioramas/generate-airside.mjs (the
 * scenes, and the origins repeated here).
 */
import type { EarthParkedAircraft } from './airport-population';
import type { EarthDioramaSpec, EarthDioramas } from './dioramas';

/** Where each scene's origin lies from the nose, and half the ground it covers, meters. */
const LAYOUTS: Readonly<
  Record<string, { right: number; back: number; footprint: [number, number] }>
> = {
  'airside-turnaround': { right: 10, back: 9, footprint: [9, 13] },
  'airside-turnaround-wide': { right: 12, back: 14, footprint: [11, 15] },
};
/** How far off a scene is played, and let go, meters. */
const ENTER_M = 420;
const EXIT_M = 520;
/** A drawn apron stands this far above the ground it is sampled from (terrain's surfaces). */
const APRON_LIFT = 0.46;
const METERS_PER_DEGREE = 111_195;

/** The diorama of an aircraft's loading, or undefined where none plays. */
export function turnroundScene(parked: EarthParkedAircraft): EarthDioramaSpec | undefined {
  const layout = parked.turnround === undefined ? undefined : LAYOUTS[parked.turnround];
  if (layout === undefined) return undefined;
  const { heading } = parked;
  const [east, north] = [Math.sin(heading), Math.cos(heading)];
  // The aircraft's place is the middle of its length; the scene is laid out from its nose.
  const ahead = parked.length / 2 - layout.back;
  const x = east * ahead + north * layout.right;
  const y = north * ahead - east * layout.right;
  return {
    id: `turnround:${parked.id}`,
    ref: parked.turnround,
    latitude: parked.latitude + y / METERS_PER_DEGREE,
    longitude:
      parked.longitude +
      x / (METERS_PER_DEGREE * Math.max(0.05, Math.cos((parked.latitude * Math.PI) / 180))),
    // Local +Z is the way the aircraft faces.
    yaw: Math.atan2(east, -north),
    groundFootprint: layout.footprint,
    groundLift: APRON_LIFT,
    enterDistance: ENTER_M,
    exitDistance: EXIT_M,
  };
}

/** Keeps the view's dioramas in step with the aircraft on show. */
export class EarthAirportTurnrounds {
  private readonly playing = new Set<string>();

  constructor(
    private readonly dioramas: Pick<EarthDioramas, 'add' | 'remove'>,
    /** How many of the nearest are kept with the director, which plays fewer. */
    private readonly limit = 6,
  ) {}

  /** The aircraft on show, nearest first (`EarthAirportPopulationHost.show`). */
  set(shown: readonly EarthParkedAircraft[]): void {
    const wanted = new Map<string, EarthDioramaSpec>();
    for (const parked of shown) {
      if (wanted.size >= this.limit) break;
      const scene = turnroundScene(parked);
      if (scene !== undefined) wanted.set(scene.id, scene);
    }
    for (const id of this.playing)
      if (!wanted.has(id)) {
        this.dioramas.remove(id);
        this.playing.delete(id);
      }
    for (const [id, scene] of wanted)
      if (!this.playing.has(id)) {
        this.dioramas.add(scene);
        this.playing.add(id);
      }
  }

  dispose(): void {
    this.set([]);
  }
}
