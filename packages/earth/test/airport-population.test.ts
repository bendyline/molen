import { readFileSync } from 'node:fs';
import type { AircraftData } from '@bendyline/molen-schema';
import { pointInPolygon } from '@bendyline/molen-terrain/kernel';
import { describe, expect, it, vi } from 'vitest';
import {
  type EarthAirportFacilities,
  standOccupied,
  standTurnround,
} from '../src/client/airport-facilities';
import {
  airportStandClear,
  EarthAirportPopulation,
  type EarthAirportStand,
  type EarthParkedAircraft,
  planAirportApron,
  planAirportStands,
} from '../src/client/airport-population';
import {
  createEarthAirports,
  type EarthAirport,
  type EarthAirportIndex,
  type EarthAirportLayout,
  type EarthAirports,
} from '../src/client/airports';
import { ENTITY_TYPES } from './entity-types';

const read = (path: string) =>
  JSON.parse(readFileSync(new URL(`../../../content/earth/${path}`, import.meta.url), 'utf8'));
const layout = read('airports/layouts/kbfi.json') as EarthAirportLayout;
const airport = (read('airports/cells/2-5.json') as EarthAirport[]).find(
  (a) => a.id === 'KBFI',
) as EarthAirport;
const flush = async () => {
  for (let n = 0; n < 12; n++) await Promise.resolve();
};
/** Half length and half span of a stand's airframe. */
const halves = (s: EarthAirportStand): [number, number] => {
  const { spec } = ENTITY_TYPES.component<AircraftData>(s.type, 'aircraft');
  return [spec.length / 2, spec.span / 2];
};
/** Metres between two airframes parked on one heading (0 when they overlap). */
function footprintGap(a: EarthAirportStand, b: EarthAirportStand): number {
  const dx = (b.longitude - a.longitude) * 111_195 * Math.cos((a.latitude * Math.PI) / 180);
  const dz = (b.latitude - a.latitude) * 111_195;
  const [fu, fv] = [Math.sin(a.heading), Math.cos(a.heading)];
  const [la, sa] = halves(a);
  const [lb, sb] = halves(b);
  return Math.hypot(
    Math.max(0, Math.abs(dx * fu + dz * fv) - la - lb),
    Math.max(0, Math.abs(dx * fv - dz * fu) - sa - sb),
  );
}

describe('airport apron population', () => {
  it('fits a mixed Boeing Field fleet to real apron polygons without overlapping aircraft', () => {
    const stands = planAirportApron(airport, layout, ENTITY_TYPES);
    expect(stands.length).toBeGreaterThan(8);
    expect(stands.some((s) => s.type.endsWith('.cessna_172s'))).toBe(true);
    expect(stands.some((s) => s.type.endsWith('.boeing_737_800'))).toBe(true);
    expect(stands.some((s) => s.type.endsWith('.citation_cj4'))).toBe(true);
    expect(planAirportApron(airport, layout, ENTITY_TYPES)).toEqual(stands);
    for (const [i, a] of stands.entries())
      for (const b of stands.slice(i + 1)) {
        expect(b.heading).toBe(a.heading);
        expect(footprintGap(a, b)).toBeGreaterThan(10.9);
      }
    expect(
      planAirportApron(
        airport,
        { ...layout, tile: { ...layout.tile, landcover: [] } },
        ENTITY_TYPES,
      ),
    ).toEqual([]);
  });
  it('selects airline and small-airport fleets without spawning military aircraft', () => {
    const ga = planAirportApron(
      { ...airport, type: 'small_airport' },
      { ...layout, profile: undefined },
      ENTITY_TYPES,
    );
    const airline = planAirportApron(
      { ...airport, type: 'large_airport' },
      { ...layout, profile: undefined },
      ENTITY_TYPES,
    );
    expect(ga.length).toBeGreaterThan(0);
    expect(airline.length).toBeGreaterThan(0);
    expect(
      ga.every((s) => /cessna_172s|pa_28_180|cessna_182t|cirrus_sr22t|diamond_da42/.test(s.type)),
    ).toBe(true);
    expect(
      airline.every((s) => /boeing_737_800|airbus_a320neo|a220_300|embraer_e175/.test(s.type)),
    ).toBe(true);
  });
  it('parks airliners by their real footprint where no clearance circle fits', () => {
    // A north–south runway and, 500 m east of it, an apron 46 m deep: too shallow for any
    // airliner's circle (the E175's alone is 47 m across), deep enough for a 737 parked nose north.
    const m = 111_195;
    const lon = (x: number) => 20 + x / (m * Math.cos((10 * Math.PI) / 180));
    const lat = (z: number) => 10 + z / m;
    const ring = [
      [lon(500), lat(1)],
      [lon(800), lat(1)],
      [lon(800), lat(47)],
      [lon(500), lat(47)],
      [lon(500), lat(1)],
    ] as [number, number][];
    const shallow: EarthAirportLayout = {
      id: 'ZZZZ',
      bounds: [20, 10, lon(800), lat(3000)],
      tile: {
        ...layout.tile,
        landcover: [{ id: 'w1', class: 'apron', density: 0, polygons: [{ outer: ring }] }],
        transportation: [],
        buildings: [],
        water: [],
        pois: [],
      },
    };
    const field: EarthAirport = {
      id: 'ZZZZ',
      name: 'Shallow apron',
      type: 'large_airport',
      runways: [
        {
          id: '18/36',
          ends: [
            [20, 10],
            [20, lat(3000)],
          ],
          width: 45,
          surface: 'ASP',
          lighted: true,
        },
      ],
    };
    const stands = planAirportApron(field, shallow, ENTITY_TYPES);
    expect(stands.length).toBeGreaterThanOrEqual(4);
    expect(stands.some((s) => s.type.endsWith('.boeing_737_800'))).toBe(true);
    for (const s of stands) {
      expect(s.radius * 2).toBeGreaterThan(46);
      const z = (s.latitude - 10) * m;
      const [halfLength] = halves(s);
      expect(z - halfLength).toBeGreaterThanOrEqual(1 + 2.9);
      expect(z + halfLength).toBeLessThanOrEqual(47 - 2.9);
    }
    for (const [i, a] of stands.entries())
      for (const b of stands.slice(i + 1)) expect(footprintGap(a, b)).toBeGreaterThan(10.9);
  });
  it('keeps clearance-only buildings and taxiways as clear as drawn ones', () => {
    const lean: EarthAirportLayout = {
      ...layout,
      tile: { ...layout.tile, buildings: [], transportation: [] },
      clearance: {
        buildings: layout.tile.buildings.flatMap((b) =>
          b.polygons.map((p) => ({ outer: p.outer })),
        ),
        taxiways: layout.tile.transportation
          .filter((t) => /^(taxiway|taxilane)$/.test(t.subclass ?? t.class))
          .flatMap((t) =>
            t.lines.map((line) => ({ ...(t.width === undefined ? {} : { width: t.width }), line })),
          ),
      },
    };
    const stands = planAirportApron(airport, layout, ENTITY_TYPES);
    expect(planAirportApron(airport, lean, ENTITY_TYPES)).toEqual(stands);
    expect(planAirportApron(airport, { ...lean, clearance: {} }, ENTITY_TYPES)).not.toEqual(stands);
  });
  it('parks airliners on Belém’s mapped aprons, read lazily from the shipped layout cells', async () => {
    const reads: string[] = [];
    const airports = await createEarthAirports(
      read('airports/index.json') as EarthAirportIndex,
      async (path) => {
        reads.push(path);
        return read(path);
      },
    );
    expect(reads.some((path) => path.includes('/cells/') && path.includes('layouts'))).toBe(false);
    const around = [-48.5, -1.41, -48.45, -1.35] as const;
    const belem = (await airports.inBounds(around)).find((a) => a.id === 'SBBE') as EarthAirport;
    const sbbe = (await airports.layoutsIn(around)).find((l) => l.id === 'SBBE');
    if (!sbbe) throw new Error('No Belém layout');
    // The basemap draws Belém's buildings and taxiways: the layout only keeps them clear.
    expect(sbbe.tile.buildings).toEqual([]);
    expect(sbbe.tile.landcover.every((f) => f.class === 'apron')).toBe(true);
    const stands = planAirportApron(belem, sbbe, ENTITY_TYPES);
    expect(stands.length).toBeGreaterThan(4);
    expect(
      stands.every((s) => /boeing_737_800|airbus_a320neo|a220_300|embraer_e175/.test(s.type)),
    ).toBe(true);
    for (const s of stands) {
      const p: [number, number] = [s.longitude, s.latitude];
      expect(sbbe.tile.landcover.some((f) => f.polygons.some((g) => pointInPolygon(p, g)))).toBe(
        true,
      );
      expect(sbbe.clearance?.buildings?.some((b) => pointInPolygon(p, b))).toBe(false);
    }
    // Where the missing aircraft were reported: on foot at the north end of runway 03/21.
    const spawn = vi.fn((_stand: EarthAirportStand) => true);
    const population = new EarthAirportPopulation(airports, ENTITY_TYPES, {
      spawn,
      remove: () => {},
      pose: () => undefined,
    });
    for (let n = 0; n < 3; n++) {
      population.update(n * 1000, { latitude: -1.3745, longitude: -48.4776 });
      for (let k = 0; k < 4; k++) await flush();
    }
    expect(spawn).toHaveBeenCalled();
    expect(spawn.mock.calls.every(([stand]) => /^(apron|stand):SBBE:/.test(stand.id))).toBe(true);
    population.dispose();
  });
  it('judges a stand by its airframe footprint against buildings the plan never saw', () => {
    const stand = planAirportApron(airport, layout, ENTITY_TYPES).find((s) =>
      s.type.endsWith('.boeing_737_800'),
    );
    if (!stand) throw new Error('No 737 stand');
    const [halfLength, halfSpan] = halves(stand);
    expect([stand.length / 2, stand.span / 2]).toEqual([halfLength, halfSpan]);
    // Metres along the nose (u) and across the wings (v) → WGS84, on the stand's heading.
    const sx = 111_195 * Math.cos((stand.latitude * Math.PI) / 180);
    const at = (u: number, v: number): [number, number] => {
      const east = u * Math.sin(stand.heading) + v * Math.cos(stand.heading);
      const north = u * Math.cos(stand.heading) - v * Math.sin(stand.heading);
      return [stand.longitude + east / sx, stand.latitude + north / 111_195];
    };
    /** A square `size` metres across, centred `u`, `v` from the stand, closed as tiles draw them. */
    const square = (u: number, v: number, size: number) => {
      const h = size / 2;
      return [
        at(u - h, v - h),
        at(u + h, v - h),
        at(u + h, v + h),
        at(u - h, v + h),
        at(u - h, v - h),
      ];
    };
    expect(airportStandClear(stand, [])).toBe(true);
    // Under the fuselage, or the whole airframe inside a hangar-sized one.
    expect(airportStandClear(stand, [square(0, 0, 8)])).toBe(false);
    expect(airportStandClear(stand, [square(0, 0, 200)])).toBe(false);
    // Off a wingtip: 0.5 m is too near, 2 m clear (the default gap is a metre).
    expect(airportStandClear(stand, [square(0, halfSpan + 0.5 + 5, 10)])).toBe(false);
    expect(airportStandClear(stand, [square(0, halfSpan + 2 + 5, 10)])).toBe(true);
    expect(airportStandClear(stand, [square(0, halfSpan + 2 + 5, 10)], 3)).toBe(false);
    // Beyond the footprint's corner but inside the clearance circle: the box decides.
    const diagonal = Math.hypot(halfLength, halfSpan);
    const out = (diagonal + 2.5) / diagonal;
    expect(Math.hypot(halfLength * out, halfSpan * out)).toBeLessThan(stand.radius);
    expect(airportStandClear(stand, [square(halfLength * out, halfSpan * out, 1)])).toBe(true);
    // One overlapping outline among clear ones blocks it; degenerate rings do not.
    expect(
      airportStandClear(stand, [
        square(0, halfSpan + 20, 10),
        square(halfLength - 1, 0, 4),
        [at(0, 0), at(1, 1)],
      ]),
    ).toBe(false);
  });
  it('holds back a stand the host is not ready for without holding back the rest', async () => {
    const stands = planAirportApron(airport, layout, ENTITY_TYPES);
    const observer = stands[0];
    if (!observer) throw new Error('No stands');
    const poses = new Map<
      string,
      { latitude: number; longitude: number; occupied: boolean; speed: number }
    >();
    const spawn = vi.fn((stand: EarthAirportStand) => {
      poses.set(stand.id, { ...stand, occupied: false, speed: 0 });
      return true;
    });
    const remove = vi.fn((id: string) => poses.delete(id));
    const data: EarthAirports = {
      layouts: [layout],
      layoutsIn: async () => [layout],
      facilitiesIn: async () => [],
      attribution: [],
      at: async () => [airport],
      inBounds: async () => [airport],
      augment: async (tile) => tile,
    };
    // The nearest stand's ground is still streaming.
    const waiting = new Set([observer.id]);
    let streaming = false;
    const population = new EarthAirportPopulation(data, ENTITY_TYPES, {
      spawn,
      remove,
      pose: (id) => poses.get(id),
      ready: (stand) => !streaming && !waiting.has(stand.id),
    });
    for (let n = 0; n < 4; n++) {
      population.update(n * 1000, observer);
      await flush();
    }
    expect(spawn.mock.calls.length).toBeGreaterThanOrEqual(3);
    expect(spawn.mock.calls.some(([stand]) => stand.id === observer.id)).toBe(false);
    // Nothing is ready (a refresh under way, say): parked aircraft stay, and none are added.
    streaming = true;
    const parked = [...poses.keys()];
    for (let n = 4; n < 7; n++) {
      population.update(n * 1000, observer);
      await flush();
    }
    expect(remove).not.toHaveBeenCalled();
    expect([...poses.keys()]).toEqual(parked);
    // Once it is drawn, the nearest stand is admitted.
    streaming = false;
    waiting.clear();
    population.update(7000, observer);
    await flush();
    expect(spawn.mock.calls.some(([stand]) => stand.id === observer.id)).toBe(true);
    population.dispose();
  });
  it('leaves a stand the host says is taken empty, and clears an aircraft parked on one', async () => {
    const stands = planAirportApron(airport, layout, ENTITY_TYPES);
    const observer = stands[0];
    if (!observer) throw new Error('No stands');
    const poses = new Map<
      string,
      { latitude: number; longitude: number; occupied: boolean; speed: number }
    >();
    const spawn = vi.fn((stand: EarthAirportStand) => {
      poses.set(stand.id, { ...stand, occupied: false, speed: 0 });
      return true;
    });
    const remove = vi.fn((id: string) => poses.delete(id));
    const data: EarthAirports = {
      layouts: [layout],
      layoutsIn: async () => [layout],
      facilitiesIn: async () => [],
      attribution: [],
      at: async () => [airport],
      inBounds: async () => [airport],
      augment: async (tile) => tile,
    };
    // The stand nearest the observer is taken from the start; a second is taken later.
    const taken = new Set([observer.id]);
    const population = new EarthAirportPopulation(data, ENTITY_TYPES, {
      spawn,
      remove,
      pose: (id) => poses.get(id),
      blocked: (stand) => taken.has(stand.id),
    });
    for (let n = 0; n < 20; n++) {
      population.update(n * 1000, observer);
      await flush();
    }
    expect(spawn).toHaveBeenCalled();
    expect(spawn.mock.calls.some(([stand]) => stand.id === observer.id)).toBe(false);
    // Something takes the ground under a parked aircraft: it goes, and the stand stays empty.
    const parked = spawn.mock.calls[0]?.[0].id as string;
    taken.add(parked);
    for (let n = 20; n < 26; n++) {
      population.update(n * 1000, observer);
      await flush();
    }
    expect(remove).toHaveBeenCalledWith(parked);
    expect(poses.has(parked)).toBe(false);
    expect(spawn.mock.calls.filter(([stand]) => stand.id === parked)).toHaveLength(1);
    population.dispose();
  });
  it('retains a boarded aircraft, never refills its stand, and evicts unclaimed aircraft', async () => {
    const stands = planAirportApron(airport, layout, ENTITY_TYPES);
    const observer = stands[0];
    if (!observer) throw new Error('No stands');
    const poses = new Map<
      string,
      { latitude: number; longitude: number; occupied: boolean; speed: number }
    >();
    const spawn = vi.fn((stand) => {
      poses.set(stand.id, { ...stand, occupied: false, speed: 0 });
      return true;
    });
    const remove = vi.fn((id) => poses.delete(id));
    const data: EarthAirports = {
      layouts: [layout],
      layoutsIn: async () => [layout],
      facilitiesIn: async () => [],
      attribution: [],
      at: async () => [airport],
      inBounds: async () => [airport],
      augment: async (tile) => tile,
    };
    const population = new EarthAirportPopulation(data, ENTITY_TYPES, {
      spawn,
      remove,
      pose: (id) => poses.get(id),
    });
    for (let n = 0; n < 20; n++) {
      population.update(n * 1000, observer);
      await flush();
    }
    expect(spawn.mock.calls.length).toBeLessThanOrEqual(12);
    const id = spawn.mock.calls[0]?.[0].id;
    const taken = poses.get(id);
    if (!taken) throw new Error('No spawned aircraft');
    taken.occupied = true;
    population.update(21000, observer);
    await flush();
    population.update(22000, { latitude: 0, longitude: 0 });
    await flush();
    expect(poses.has(id)).toBe(true);
    expect([...poses.keys()]).toEqual([id]);
    taken.occupied = false;
    for (let n = 23; n < 28; n++) {
      population.update(n * 1000, observer);
      await flush();
    }
    expect(spawn.mock.calls.filter(([stand]) => stand.id === id)).toHaveLength(1);
    population.dispose();
    expect(poses.has(id)).toBe(true);
  });
  it('only shows what stands there for a host that spawns nothing, and says when it has', async () => {
    const stands = planAirportApron(airport, layout, ENTITY_TYPES);
    const observer = stands[0];
    if (!observer) throw new Error('No stands');
    const show = vi.fn();
    const remove = vi.fn();
    const ready = vi.fn(() => false);
    const population = new EarthAirportPopulation(
      {
        layouts: [layout],
        layoutsIn: async () => [layout],
        facilitiesIn: async () => [],
        attribution: [],
        at: async () => [airport],
        inBounds: async () => [airport],
        augment: async (tile) => tile,
      },
      ENTITY_TYPES,
      { remove, pose: () => undefined, ready, show },
    );
    expect(population.planning).toBe(false);
    population.update(0, observer);
    expect(population.planning).toBe(true);
    await flush();
    expect(population.planning).toBe(false);
    // Not on a map's stand, and its ground not drawn yet: judged again at once when asked.
    expect(show).toHaveBeenLastCalledWith([]);
    ready.mockReturnValue(true);
    population.update(1, observer);
    expect(population.planning).toBe(false);
    population.update(1, observer, true);
    expect(population.planning).toBe(true);
    await flush();
    expect(show.mock.lastCall?.[0].map((p: { id: string }) => p.id)).toContain(observer.id);
    expect(remove).not.toHaveBeenCalled();
    population.dispose();
  });
  it('parks a civil airliner that fits at each taken stand, its nose on the mark', () => {
    const facility = {
      id: 'TEST',
      stands: Array.from({ length: 60 }, (_, i) => [
        10,
        50 + i / 1000,
        i * 6,
        [36, 65, 26, 12][i % 4],
        i % 4 === 3 ? 'light' : 'gate',
        `${i}`,
        1,
      ]) as NonNullable<EarthAirportFacilities['stands']>,
    };
    const parked = planAirportStands(facility, ENTITY_TYPES);
    expect(planAirportStands(facility, ENTITY_TYPES)).toEqual(parked);
    expect(parked.map((p) => p.id)).toEqual(
      facility.stands.flatMap((stand, i) =>
        standOccupied('TEST', i, stand[4]) ? [`stand:TEST:${i}`] : [],
      ),
    );
    for (const p of parked) {
      const index = Number(p.id.split(':')[2]);
      const stand = facility.stands[index] as (typeof facility.stands)[number];
      expect(p.span).toBeLessThanOrEqual(stand[3]);
      const nose = p.latitude + (Math.cos(p.heading) * p.length) / 2 / 111_195;
      expect(nose).toBeCloseTo(stand[1], 6);
      expect(p.turnround).toBe(standTurnround('TEST', index, stand));
      // Never a type's own look, which for half of them is an air force's.
      if (p.type !== undefined) expect(p.livery).toBeDefined();
      expect(p.livery ?? '').not.toMatch(/air-force|army|indonesian-navy|luftwaffe/);
    }
    expect(parked.some((p) => p.type !== undefined)).toBe(true);
    expect(parked.some((p) => p.turnround === 'airside-turnaround')).toBe(true);
    expect(parked.some((p) => p.turnround === 'airside-turnaround-wide')).toBe(true);
    expect(planAirportStands({ id: 'TEST' }, ENTITY_TYPES)).toEqual([]);
  });
  it('shows the mapped stands beyond the boardable dozen, and none once disposed', async () => {
    const facility: EarthAirportFacilities = {
      id: 'TEST',
      size: 'large',
      bounds: [9.99, 49.99, 10.01, 50.05],
      stands: Array.from({ length: 60 }, (_, i) => [10, 50 + i / 1200, 90, 40, 'gate']),
    };
    const show = vi.fn((_shown: readonly EarthParkedAircraft[]) => {});
    const spawn = vi.fn((_stand: EarthAirportStand) => true);
    const population = new EarthAirportPopulation(
      {
        layouts: [],
        layoutsIn: async () => [],
        facilitiesIn: async () => [facility],
        attribution: [],
        at: async () => [],
        inBounds: async () => [],
        augment: async (tile) => tile,
      },
      ENTITY_TYPES,
      { spawn, remove: () => {}, pose: () => undefined, show },
    );
    for (let n = 0; n < 20; n++) {
      population.update(n * 1000, { latitude: 50, longitude: 10 });
      await flush();
    }
    const shown = show.mock.lastCall?.[0] ?? [];
    expect(shown.length).toBeGreaterThan(25);
    expect(spawn).toHaveBeenCalledTimes(12);
    // Nearest first, which is what the scenes and the instanced shapes are given.
    const latitudes = shown.map((p) => p.latitude);
    expect(latitudes).toEqual([...latitudes].sort((a, b) => a - b));
    population.dispose();
    expect(show.mock.lastCall?.[0]).toEqual([]);
  });
  it('cancels an aircraft that finishes loading after disposal', async () => {
    let complete: (() => void) | undefined;
    const remove = vi.fn();
    const population = new EarthAirportPopulation(
      {
        layouts: [layout],
        layoutsIn: async () => [layout],
        facilitiesIn: async () => [],
        attribution: [],
        at: async () => [airport],
        inBounds: async () => [airport],
        augment: async (t) => t,
      },
      ENTITY_TYPES,
      {
        spawn: () =>
          new Promise<boolean>((resolve) => {
            complete = () => resolve(true);
          }),
        remove,
        pose: () => undefined,
      },
    );
    const observer = planAirportApron(airport, layout, ENTITY_TYPES)[0];
    if (!observer) throw new Error('No stands');
    population.update(0, observer);
    await flush();
    expect(complete).toBeDefined();
    population.dispose();
    complete?.();
    await flush();
    expect(remove).toHaveBeenCalled();
  });
});
