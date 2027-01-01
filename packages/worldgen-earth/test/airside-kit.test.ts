import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import {
  AIRPORT_BRIDGE_CAB_TAG,
  AIRPORT_BRIDGE_SUBCLASS,
  AIRPORT_BUILDING_TAG,
  AIRPORT_MAST_CLASS,
  AIRPORT_STAND_AIRCRAFT_TAG,
  AIRPORT_STAND_BRIDGED_TAG,
  AIRPORT_STAND_SUBCLASS,
  AIRPORT_STAND_TAG,
  AIRPORT_STAND_WORKED_TAG,
  AIRPORT_TOWER_CLASS,
} from '../src/kernel/airport-tags';
import { airsideKit } from '../src/kernel/airside-kit';
import type { TileGeometry } from '../src/kernel/semantic-adapter';

const SIZE = 800;
const at = (x: number, z: number): [number, number] => [x / SIZE, z / SIZE];
const geom = (levelBelowMax = 0): TileGeometry => ({
  level: 15,
  x: 0,
  z: 0,
  originX: 0,
  originZ: 0,
  size: SIZE,
  metersPerUnit: 1,
  levelBelowMax,
});
const tile = (patch: Partial<TerrainSemanticTile>): TerrainSemanticTile => ({
  ...createEmptyTerrainSemanticTile(),
  ...patch,
});
/** An aircraft at (400, 400) facing north, its stands' line running south behind it. */
const stand = (index: number, tags: Record<string, string> = {}): TerrainSemanticTile =>
  tile({
    transportation: [
      {
        id: `airport:TEST:stand:${index}`,
        class: 'aeroway',
        subclass: AIRPORT_STAND_SUBCLASS,
        tags: { [AIRPORT_STAND_TAG]: 'gate', ...tags },
        lines: [[at(400, 400), at(400, 452)]],
      },
    ],
  });
const short = (model: string): string => model.replace('builtin:airside.', '');
const models = (t: TerrainSemanticTile, below = 0): string[] =>
  airsideKit(t, geom(below)).map((p) => short(p.model));
/** What stands at forty gates, each with its own draw of the equipment. */
const gates = (tags: Record<string, string>) =>
  Array.from({ length: 40 }, (_, i) => airsideKit(stand(i, tags), geom())).flat();

describe('airside kit', () => {
  it('lays the equipment out on the working side of the aircraft, the same every time', () => {
    const tags = { [AIRPORT_STAND_AIRCRAFT_TAG]: 'narrowbody', [AIRPORT_STAND_BRIDGED_TAG]: '1' };
    const placed = gates(tags);
    expect(gates(tags)).toEqual(placed);
    const used = new Set(placed.map((p) => short(p.model)));
    for (const model of ['belt_loader', 'baggage_tractor', 'baggage_cart', 'hydrant_truck', 'gpu'])
      expect(used.has(model)).toBe(true);
    // A bridge is at the door: no stairs, no bus.
    expect(used.has('stairs')).toBe(false);
    expect(used.has('apron_bus')).toBe(false);
    // Facing north, its right is east: all of it but the tug at the nose and the cones.
    for (const p of placed)
      if (!['tug', 'cone'].includes(short(p.model))) expect(p.at[0]).toBeGreaterThan(402);
    // One livery to an airport, on its vehicles.
    const loaders = placed.filter((p) => p.model.endsWith('belt_loader'));
    expect(new Set(loaders.map((p) => JSON.stringify(p.color))).size).toBe(1);
  });

  it('brings stairs to a stand no bridge reaches', () => {
    const used = new Set(
      gates({ [AIRPORT_STAND_AIRCRAFT_TAG]: 'narrowbody' }).map((p) => short(p.model)),
    );
    expect(used.has('stairs')).toBe(true);
    expect(used.has('apron_bus')).toBe(true);
  });

  it('leaves a scene its own vehicles, and an empty gate only what waits there', () => {
    for (const aircraft of ['narrowbody', 'widebody']) {
      const tags = { [AIRPORT_STAND_AIRCRAFT_TAG]: aircraft, [AIRPORT_STAND_BRIDGED_TAG]: '1' };
      const still = gates(tags);
      const worked = gates({ ...tags, [AIRPORT_STAND_WORKED_TAG]: '1' });
      const key = (p: (typeof still)[number]): string => `${p.identity} ${p.model} ${p.at}`;
      const kept = new Set(worked.map(key));
      // What is left is as it was, and what is gone stood in the scene's ground.
      expect(worked.every((p) => still.some((q) => key(q) === key(p)))).toBe(true);
      const gone = still.filter((p) => !kept.has(key(p)));
      expect(gone.length).toBeGreaterThan(40);
      for (const p of gone) {
        expect(p.at[0] - 400).toBeGreaterThan(5);
        expect(p.at[1] - 400).toBeLessThan(28);
      }
      expect(worked.some((p) => p.model.endsWith('hydrant_truck'))).toBe(false);
    }
    const empty = new Set(gates({}).map((p) => short(p.model)));
    expect(empty.has('hydrant_truck')).toBe(false);
    expect(empty.has('gpu')).toBe(true);
  });

  it('runs a jet bridge from the wall to a cab square to the aircraft', () => {
    const bridge = tile({
      transportation: [
        {
          id: 'airport:TEST:bridge:0',
          class: 'aeroway',
          subclass: AIRPORT_BRIDGE_SUBCLASS,
          // The cab faces east, onto the left side of an aircraft pointing north.
          tags: { [AIRPORT_BRIDGE_CAB_TAG]: '90', [AIRPORT_STAND_AIRCRAFT_TAG]: 'widebody' },
          lines: [[at(360, 380), at(372, 384), at(397, 405)]],
        },
      ],
    });
    const placed = airsideKit(bridge, geom());
    const one = (name: string) => {
      const found = placed.filter((p) => short(p.model).startsWith(name));
      expect(found).toHaveLength(1);
      return found[0] as (typeof placed)[number];
    };
    const cab = one('jetway_cab');
    expect(cab.model).toBe('builtin:airside.jetway_cab_high');
    expect(cab.yaw).toBeCloseTo(Math.PI / 2, 5);
    // Its bellows end where the line does.
    expect(cab.at[0] + 2.2).toBeCloseTo(397, 5);
    expect(cab.at[1]).toBeCloseTo(405, 5);
    const rotunda = one('jetway_rotunda');
    expect(rotunda.at[0]).toBeCloseTo(372, 5);
    // The tunnel reaches from one to the other.
    const tunnel = one('jetway_tunnel');
    const [x, z] = [cab.at[0] - rotunda.at[0], cab.at[1] - rotunda.at[1]];
    expect(tunnel.yaw).toBeCloseTo(Math.atan2(x, z), 5);
    expect(one('jetway_bogie').at[0]).toBeGreaterThan(rotunda.at[0]);
    expect(placed.some((p) => p.model.endsWith('jetway_link'))).toBe(true);
    expect(models(bridge, 2)).toEqual([]);
  });

  it('stands a tower on its shaft at any level that shows it, and masts near by', () => {
    const field = tile({
      pois: [
        { id: 't', class: AIRPORT_TOWER_CLASS, point: at(100, 100), height: 44 },
        { id: 'm', class: AIRPORT_MAST_CLASS, point: at(120, 100) },
        { id: 'far', class: AIRPORT_TOWER_CLASS, point: at(900, 100), height: 44 },
      ],
    });
    const near = airsideKit(field, geom());
    expect(near.map((p) => short(p.model))).toEqual(['tower_shaft', 'tower_cab', 'mast']);
    const [shaft, cab] = near;
    expect((shaft?.scale?.[1] ?? 0) * 30).toBeCloseTo(cab?.lift ?? 0, 5);
    // The cab is what is left of the height.
    expect((cab?.lift ?? 0) + 7.8 * (cab?.scale?.[1] ?? 0)).toBeCloseTo(44, 5);
    expect(models(field, 3)).toEqual(['tower_shaft', 'tower_cab']);
    expect(models(field, 4)).toEqual([]);
  });

  it('opens a hangar on the side the apron is', () => {
    const square = (x0: number, z0: number, x1: number, z1: number) => ({
      outer: [at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1)],
    });
    const placed = airsideKit(
      tile({
        buildings: [
          {
            id: 7,
            class: 'hangar',
            height: 14,
            tags: { [AIRPORT_BUILDING_TAG]: 'hangar' },
            polygons: [square(200, 200, 250, 240)],
          },
        ],
        landcover: [{ class: 'apron', density: 0, polygons: [square(150, 245, 300, 320)] }],
      }),
      geom(),
    );
    expect(placed.length).toBeGreaterThanOrEqual(2);
    for (const door of placed) {
      expect(short(door.model)).toBe('hangar_door');
      expect(door.at[1]).toBeGreaterThanOrEqual(240);
      expect(door.at[1]).toBeLessThan(241);
      // Facing south, onto it.
      expect(door.yaw).toBeCloseTo(0, 5);
    }
  });
});
