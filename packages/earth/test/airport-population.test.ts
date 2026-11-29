import { readFileSync } from 'node:fs';
import { pointInPolygon } from '@bendyline/molen-terrain/kernel';
import { describe, expect, it, vi } from 'vitest';
import { haversineDistance } from '../src/client/airfields';
import {
  EarthAirportPopulation,
  type EarthAirportStand,
  planAirportApron,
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

describe('airport apron population', () => {
  it('fits a mixed Boeing Field fleet to real apron polygons without overlapping aircraft', () => {
    const stands = planAirportApron(airport, layout, ENTITY_TYPES);
    expect(stands.length).toBeGreaterThan(8);
    expect(stands.some((s) => s.type.endsWith('.cessna_172s'))).toBe(true);
    expect(stands.some((s) => s.type.endsWith('.boeing_737_800'))).toBe(true);
    expect(stands.some((s) => s.type.endsWith('.citation_cj4'))).toBe(true);
    expect(planAirportApron(airport, layout, ENTITY_TYPES)).toEqual(stands);
    for (const [i, a] of stands.entries())
      for (const b of stands.slice(i + 1))
        expect(haversineDistance(a, b)).toBeGreaterThan(a.radius + b.radius);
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
    expect(spawn.mock.calls.every(([stand]) => stand.id.startsWith('apron:SBBE:'))).toBe(true);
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
  it('cancels an aircraft that finishes loading after disposal', async () => {
    let complete: (() => void) | undefined;
    const remove = vi.fn();
    const population = new EarthAirportPopulation(
      {
        layouts: [layout],
        layoutsIn: async () => [layout],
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
