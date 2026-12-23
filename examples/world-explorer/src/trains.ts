/**
 * Trains in the world explorer: the railway network read from the feature tiles, train requests
 * from the panel buttons and `?train=` (freight, commuter, ride, light-rail, monorail), the
 * engineer that drives while the viewer rides, the HUD line, and the monorail: its guideways drawn
 * from the same tiles (pinned by the stations the placements declare) and a train kept waiting at
 * the station the walker comes to.
 */
import {
  type EarthGuidewayStation,
  EarthGuideways,
  EarthRailNetwork,
  type EarthTrainEvent,
  type EarthTrainKind,
  type EarthTrainStatus,
  EarthTrains,
  type EarthVehicles,
  earthGuidewayStations,
  isLightRailTrack,
  isMonorailTrack,
} from '@bendyline/molen-earth/client';
import type { TypeLibrary } from '@bendyline/molen-kernel/content';
import type { TrackPose } from '@bendyline/molen-kernel/vehicles';
import { Transform } from '@bendyline/molen-kernel/world';
import type { VehicleData } from '@bendyline/molen-schema';
import { worldToWgs84 } from '@bendyline/molen-terrain/kernel';
import type { StructureIndex } from '@bendyline/molen-worldgen-earth/kernel';

export const TRAIN_HELP =
  'W power · S brake, then reverse from a stand · Space brake · A/D take the left/right route at the next switch · touch cars slowly to couple · C uncouple · Backspace re-rail · V view · drag to look · R exit when stopped';
export const TRAIN_RIDE_HELP =
  'Riding · the engineer stops at stations and turns back at the end of the line · V view · drag to look · R exit when the train stands';
export const MONORAIL_RIDE_HELP =
  'Riding the monorail · it runs to the other station and waits there · V view · drag to look · R step out onto the platform when it stands';

/** What a request puts the viewer on, and where. */
export type ExplorerTrainRequest = 'freight' | 'commuter' | 'ride' | 'light-rail' | 'monorail';
const REQUESTS: Readonly<
  Record<ExplorerTrainRequest, { kind: EarthTrainKind; role: 'driver' | 'passenger' }>
> = {
  freight: { kind: 'freight', role: 'driver' },
  commuter: { kind: 'passenger', role: 'driver' },
  ride: { kind: 'passenger', role: 'passenger' },
  'light-rail': { kind: 'light-rail', role: 'driver' },
  monorail: { kind: 'monorail', role: 'passenger' },
};
export function isTrainRequest(value: string | null | undefined): value is ExplorerTrainRequest {
  return value !== null && value !== undefined && Object.hasOwn(REQUESTS, value);
}

/** The HUD's words for what just happened to the viewer's train. */
const TRAIN_EVENTS: Readonly<Record<EarthTrainEvent, string>> = {
  coupled: 'Coupled',
  uncoupled: 'Uncoupled',
  bumped: 'Bumped the cars · touch them slower to couple',
  derailed: 'Cars derailed · Backspace to re-rail',
};

/** The HUD's warning of a curve or an end of track the train is too fast for. */
function hazardText({ kind, distance, speed }: NonNullable<EarthTrainStatus['hazard']>): string {
  const ahead = `${Math.max(10, Math.round(distance / 10) * 10)} m`;
  if (kind === 'end') return `Track ends in ${ahead} · brake`;
  // Under the speed it goes over at, with a little to spare.
  const safe = speed * 0.9;
  const slow = `slow to ${(safe * 3.6).toFixed(0)} km/h (${(safe * 2.23694).toFixed(0)} mph)`;
  return `${distance > 0 ? `Curve in ${ahead}` : 'Too fast for this curve'} · ${slow}`;
}

/** Seconds a request keeps looking for track while tiles stream in. */
const SEARCH_SECONDS = 60;
/** A waiting monorail is brought to a station when the walker comes this near it, meters. */
const STATION_NEAR = 90;
/** A monorail nobody rides is taken away once the viewer is this far from it, meters. */
const MONORAIL_LEAVE = 700;
/** Stations are looked up by world cells this size, and this far round a cell. */
const STATION_CELL = 2000;
const STATION_SEARCH = 4500;

/** What the explorer's trains read from the placed landmarks: monorail stations. */
export interface ExplorerTrainsOptions {
  /** Keep switchers working the yards near the camera (ambient life). */
  yard?: boolean;
  /** The landmark placements, for the monorail stations that pin guideway heights. */
  structures?: StructureIndex;
  metersPerUnit?: number;
}

export class ExplorerTrains {
  /** Observe the human-features tiles with this (see `observeSemanticTiles`). */
  readonly rail: EarthRailNetwork = new EarthRailNetwork();
  /**
   * Monorail beams and columns, drawn on the same tiles; observe them too, and leave monorails
   * out of the surfaces (`TerrainSurfaceDetails.monorails: 'host'`).
   */
  readonly guideways: EarthGuideways;
  private trains: EarthTrains | undefined;
  private vehicles: EarthVehicles | undefined;
  private types: TypeLibrary | undefined;
  private pending: { request: ExplorerTrainRequest; since: number; next: number } | undefined;
  private readonly stationCells = new Map<string, EarthGuidewayStation[]>();
  private readonly stationLoads = new Set<string>();
  private nextServe = 0;
  private monorailSeed = 0;
  /** Why the last request did not put the viewer on a train. */
  message = '';
  /** Why C let nothing go, shown on the HUD line for a few seconds. */
  private refusal: { text: string; left: number } | undefined;

  constructor(private readonly options: ExplorerTrainsOptions = {}) {
    this.guideways = new EarthGuideways({
      stations: (x, z, radius) => this.stations(x, z, radius),
    });
    this.rail.carry(this.guideways);
  }

  attach(vehicles: EarthVehicles, types: TypeLibrary): void {
    this.vehicles = vehicles;
    this.types = types;
    this.trains = new EarthTrains({ vehicles, rail: this.rail, types });
  }

  /**
   * Monorail stations (placements that declare `guideways`) within `radius` world units of X/Z,
   * read from the landmark index a world cell at a time.
   */
  private stations(x: number, z: number, radius: number): EarthGuidewayStation[] {
    const structures = this.options.structures;
    if (!structures) return [];
    const metersPerUnit = this.options.metersPerUnit ?? 1;
    const cx = Math.floor(x / STATION_CELL),
      cz = Math.floor(z / STATION_CELL);
    const key = `${cx},${cz}`;
    let found = this.stationCells.get(key);
    if (!found) {
      const x0 = cx * STATION_CELL - STATION_SEARCH,
        x1 = (cx + 1) * STATION_CELL + STATION_SEARCH;
      const z0 = cz * STATION_CELL - STATION_SEARCH,
        z1 = (cz + 1) * STATION_CELL + STATION_SEARCH;
      const [west, north] = worldToWgs84(metersPerUnit, x0, z0);
      const [east, south] = worldToWgs84(metersPerUnit, x1, z1);
      const bounds = [west, south, east, north] as const;
      found = earthGuidewayStations(structures.query(bounds), metersPerUnit);
      if (structures.isLoaded?.(bounds) === false) {
        // A regional index loads its cells on demand: ask once, and look again when they arrive.
        if (!this.stationLoads.has(key) && structures.queryAsync) {
          this.stationLoads.add(key);
          void structures
            .queryAsync(bounds)
            .then(() => this.stationCells.delete(key))
            .catch(() => this.stationLoads.delete(key));
        }
      } else this.stationCells.set(key, found);
    }
    return found.filter((station) =>
      station.outline.some(([px, pz]) => Math.hypot(px - x, pz - z) <= radius + 200),
    );
  }

  /** Put the viewer on a train near the camera once the track there has streamed in. */
  request(request: ExplorerTrainRequest): void {
    this.message = 'Looking for a railway nearby…';
    this.pending = { request, since: performance.now(), next: 0 };
  }

  /** Whether track for a request lies within `radius` meters of X/Z (already streamed in). */
  hasTrack(request: ExplorerTrainRequest, x: number, z: number, radius = 3000): boolean {
    const kind = REQUESTS[request].kind;
    return (
      this.rail.network.nearest(x, z, radius, (tags) =>
        kind === 'monorail'
          ? isMonorailTrack(tags)
          : !isMonorailTrack(tags) && isLightRailTrack(tags) === (kind === 'light-rail'),
      ) !== undefined
    );
  }

  /**
   * Once a second while the viewer walks: keep a monorail waiting at the station the walker comes
   * to, standing along its platform with its doors toward the line, ready to board. One train at
   * a time; one nobody rides is taken away once the viewer is far from it.
   */
  serve(now: number, position: readonly number[]): void {
    const trains = this.trains;
    if (!trains || now < this.nextServe) return;
    this.nextServe = now + 1000;
    const x = position[0] ?? 0,
      z = position[2] ?? 0;
    const riding = trains.trainOf(this.vehicles?.mountedId);
    for (const train of trains.list()) {
      if (train.kind !== 'monorail' || train === riding) continue;
      const at = this.vehicles?.world.get(train.cars[0] ?? '', Transform)?.pos;
      if (!at || Math.hypot(at[0] - x, at[2] - z) > MONORAIL_LEAVE) trains.remove(train);
    }
    if (trains.list().some((train) => train.kind === 'monorail')) return;
    if (!trains.available('monorail')) return;
    const station = this.guideways
      .stationsNear(x, z, STATION_NEAR + 100)
      .find((s) => ringNear(s.outline, x, z, STATION_NEAR));
    if (!station) return;
    const pose = this.departure(station, x, z);
    if (!pose) return;
    const train = trains.spawn('monorail', pose.x, pose.z, { pose, seed: ++this.monorailSeed });
    if (!train) this.message = trains.message;
  }

  /**
   * Where a monorail's lead car stands to wait at `station` on the beam nearest X/Z: the train's
   * nose toward the line, its tail just short of the beam's end. Undefined while the beam has
   * not streamed in that far.
   */
  private departure(station: EarthGuidewayStation, x: number, z: number): TrackPose | undefined {
    const network = this.rail.network;
    const near =
      network.nearest(x, z, 60, isMonorailTrack) ??
      (() => {
        const n = station.outline.length || 1;
        const cx = station.outline.reduce((sum, p) => sum + p[0], 0) / n;
        const cz = station.outline.reduce((sum, p) => sum + p[1], 0) / n;
        return network.nearest(cx, cz, 60, isMonorailTrack);
      })();
    if (!near) return undefined;
    // Which way the beam ends inside the station.
    let end: TrackPose | undefined;
    for (const yaw of [near.pose.yaw, near.pose.yaw + Math.PI]) {
      const run = network.advance({ ...near.pose, yaw }, 200, 0);
      if (!run || run.moved >= 199) continue;
      if (this.guideways.stationAt(run.pose.x, run.pose.z)?.id !== station.id) continue;
      end = run.pose;
    }
    if (!end) return undefined;
    const length = this.monorailLength();
    if (length === undefined) return undefined;
    // From the end, back along the beam to the lead car's centre.
    const back = network.advance({ ...end, yaw: end.yaw + Math.PI }, length.lead, 0);
    if (!back || back.moved < length.lead - 0.5) return undefined;
    return back.pose;
  }

  /** How far a monorail's lead car stands from the beam's end: the train, a 3 m gap, less half a cab. */
  private monorailLength(): { lead: number } | undefined {
    const types = this.types;
    if (!types) return undefined;
    const cars = EarthTrains.makeUp('monorail', types, 0);
    if (!cars.length) return undefined;
    const lengths = cars.map((car) => {
      const spec = types.component<VehicleData>(car.type, 'vehicle').spec;
      return spec.rail?.couplerLength ?? spec.length;
    });
    const total = lengths.reduce((sum, value) => sum + value, 0);
    return { lead: 3 + total - (lengths[0] ?? 0) / 2 };
  }

  /** The on-foot prompt for a vehicle that is a car of a monorail, if it is one. */
  boardPrompt(id: string | undefined): string | undefined {
    const train = this.trains?.trainOf(id);
    if (train?.kind !== 'monorail') return undefined;
    const at = this.vehicles?.world.get(id ?? '', Transform)?.pos;
    const here = at ? this.guideways.stationAt(at[0], at[2]) : undefined;
    const other = at
      ? this.guideways.stationsNear(at[0], at[2], 3000).find((station) => station.id !== here?.id)
      : undefined;
    return `R · Board the monorail${other ? ` to ${other.title.replace(/ Monorail Station$/, '')}` : ''}`;
  }

  get searching(): boolean {
    return this.pending !== undefined;
  }

  /**
   * Once a frame: try a pending request at the camera (kernel yaw), and let engineers drive.
   * Returns how the viewer boarded when a request just succeeded.
   */
  update(
    dt: number,
    now: number,
    position: readonly number[],
    yaw: number,
  ): 'driver' | 'passenger' | undefined {
    if (this.refusal !== undefined) {
      this.refusal.left -= dt;
      if (this.refusal.left <= 0) this.refusal = undefined;
    }
    const trains = this.trains;
    if (!trains) return undefined;
    trains.update(dt);
    if (this.options.yard) trains.yard(position, { max: 2 });
    const pending = this.pending;
    if (!pending || now < pending.next) return undefined;
    pending.next = now + 1500;
    const { kind, role } = REQUESTS[pending.request];
    if (!trains.available(kind)) {
      this.message = 'This content has no rolling stock for that train';
      this.pending = undefined;
      return undefined;
    }
    const train = trains.spawn(kind, position[0] ?? 0, position[2] ?? 0, { yaw });
    if (!train) {
      this.message = trains.message;
      if ((now - pending.since) / 1000 > SEARCH_SECONDS) this.pending = undefined;
      return undefined;
    }
    this.pending = undefined;
    // One train at a time: the trains of earlier requests leave.
    for (const other of trains.list()) if (other !== train) trains.remove(other);
    if (!trains.board(train, role)) {
      this.message = trains.message;
      trains.remove(train);
      return undefined;
    }
    this.message = '';
    return role;
  }

  /**
   * The viewer just got into a vehicle on foot: aboard a train as a passenger, an engineer
   * takes the cab. Returns the help line for the seat, if it is a train's.
   */
  boarded(): string | undefined {
    const trains = this.trains;
    const vehicles = this.vehicles;
    const train = trains?.trainOf(vehicles?.mountedId);
    if (!trains || !vehicles || !train) return undefined;
    if (vehicles.ridingAsPassenger()) {
      trains.ride(train);
      return train.kind === 'monorail' ? MONORAIL_RIDE_HELP : TRAIN_RIDE_HELP;
    }
    return TRAIN_HELP;
  }

  /** Let go of the cars the driven train pushes, or else of those behind it (C). */
  uncouple(): void {
    const trains = this.trains;
    if (trains?.trainOf(this.vehicles?.mountedId) === undefined) return;
    this.refusal = trains.uncouple() ? undefined : { text: trains.message, left: 3 };
  }

  /** The HUD line while aboard a train. */
  status(): string | undefined {
    const status = this.trains?.status();
    if (!status) return undefined;
    const kmh = Math.abs(status.speed * 3.6).toFixed(0);
    const mph = Math.abs(status.speed * 2.23694).toFixed(0);
    const parts = [
      `${status.label} · ${status.consist} · ${status.tonnes.toLocaleString('en-US')} t`,
      `${kmh} km/h (${mph} mph)${status.speed < -0.1 ? ' reversing' : ''}`,
      ...(status.line ? [status.line] : []),
    ];
    if (status.passenger) {
      parts.push(
        status.dwell !== undefined
          ? `Standing · departs in ${Math.ceil(status.dwell)} s`
          : status.nextStop
            ? `Next stop${status.nextStop.name ? ` ${status.nextStop.name}` : ''} · ${(status.nextStop.distance / 1000).toFixed(1)} km`
            : 'Riding',
      );
    } else {
      parts.push(
        status.derailed
          ? 'Derailed · Backspace to re-rail'
          : status.event !== undefined
            ? TRAIN_EVENTS[status.event]
            : status.hazard !== undefined
              ? hazardText(status.hazard)
              : this.refusal !== undefined
                ? this.refusal.text
                : status.ended
                  ? 'End of track · S to back up'
                  : `Next switch: ${status.route < 0 ? 'left' : status.route > 0 ? 'right' : 'straight'}`,
      );
    }
    return parts.join(' · ');
  }

  /** The train the viewer is aboard, for test probes. */
  current(): string | undefined {
    return this.trains?.trainOf(this.vehicles?.mountedId)?.id;
  }

  dispose(): void {
    this.trains?.dispose();
    this.rail.clear();
    this.guideways.dispose();
  }
}

/** Whether X/Z lies within `reach` of a ring (inside it, or near its edge). */
function ringNear(
  ring: readonly (readonly [number, number])[],
  x: number,
  z: number,
  reach: number,
): boolean {
  let inside = false;
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[j] as readonly [number, number];
    const [bx, bz] = ring[i] as readonly [number, number];
    if (bz > z !== az > z && x < ((ax - bx) * (z - bz)) / (az - bz) + bx) inside = !inside;
    const dx = bx - ax,
      dz = bz - az;
    const length2 = dx * dx + dz * dz;
    const t =
      length2 > 1e-12 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length2)) : 0;
    best = Math.min(best, Math.hypot(x - (ax + dx * t), z - (az + dz * t)));
  }
  return inside || best <= reach;
}
