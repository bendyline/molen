import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { createOverzoomTerrainSemanticSource } from '../src/semantic-overzoom';
import {
  composeTerrainSemanticTile,
  createTerrainSemanticReader,
  deriveTerrainSemanticTileContentHash,
  deriveTerrainSemanticTilePacket,
  keepTerrainSemanticTile,
  packTerrainSemanticTile,
  packTerrainSemanticTileSteps,
  rememberTerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
  terrainSemanticTilePacket,
} from '../src/semantic-packet';
import {
  createEmptyTerrainSemanticTile,
  setTerrainSemanticTileContentHash,
  type TerrainSemanticTile,
  terrainSemanticTileContentHash,
} from '../src/semantic-types';

describe('semantic tile packets', () => {
  it('shares decoded source features across roles but isolates edits and point changes', () => {
    const source = createEmptyTerrainSemanticTile();
    source.buildings.push({
      polygons: [
        {
          outer: [
            [0, 0],
            [1, 0],
            [1, 1],
          ],
        },
      ],
      height: 7,
    });
    const packet = packTerrainSemanticTile(source);
    const cache = createTerrainSemanticReader();
    const first = cache.read(structuredClone(packet));
    expect(
      cache.read({ ...structuredClone(packet), edits: [{ buildings: [] }] }).buildings,
    ).toEqual([]);
    const second = cache.read(structuredClone(packet));
    expect(second).not.toBe(first);
    expect(second.buildings[0]).toBe(first.buildings[0]);
    const next = structuredClone(packet);
    next.points[0] = -0;
    expect(cache.read(next).buildings[0]?.polygons[0]?.outer[0]?.[0]).toBe(-0);
    expect(cache.stats()).toMatchObject({ entries: 2, hits: 2, misses: 2 });
    cache.clear();
    expect(cache.stats()).toMatchObject({ entries: 0, bytes: 0 });
    const tiny = createTerrainSemanticReader(1);
    expect(tiny.read(packet)).toEqual(source);
    expect(tiny.stats().bytes).toBe(0);
  });
  it('bounds the shared source cache by both byte charge and recency', () => {
    const packets = Array.from({ length: 13 }, (_, i) => {
      const tile = createEmptyTerrainSemanticTile();
      tile.buildings.push({
        height: 10 + i,
        polygons: [
          {
            outer: [
              [0, 0],
              [1, 0],
              [1, 1],
            ],
          },
        ],
      });
      return packTerrainSemanticTile(tile);
    });
    const first = packets[0];
    const second = packets[1];
    if (!first || !second) throw new Error('Missing fixture');
    const cache = createTerrainSemanticReader();
    for (const p of packets.slice(0, 12)) cache.read(p);
    const cost = cache.stats().bytes / 12;
    cache.read(first);
    for (const p of packets.slice(12)) cache.read(p);
    cache.read(first);
    cache.read(second);
    expect(cache.stats()).toMatchObject({ entries: 12, hits: 2, misses: 14 });
    const one = createTerrainSemanticReader(cost);
    one.read(first);
    one.read(second);
    one.read(first);
    expect(one.stats()).toEqual({ entries: 1, hits: 0, misses: 3, bytes: cost, peakBytes: cost });
    one.clear();
    expect(one.stats()).toMatchObject({ entries: 0, bytes: 0, peakBytes: cost });
  });

  it('keeps a tile as its packet, decoding it afresh once the tile is collected', async () => {
    setFlagsFromString('--expose-gc');
    const gc = runInNewContext('gc') as () => void;
    const arrived = (): {
      keep: () => TerrainSemanticTile;
      expected: TerrainSemanticTile;
      first: WeakRef<TerrainSemanticTile>;
    } => {
      const source = createEmptyTerrainSemanticTile();
      source.buildings.push({
        polygons: [
          {
            outer: [
              [0.1, 0.1],
              [0.3, 0.1],
              [0.3, 0.3],
            ],
          },
        ],
        height: 12,
      });
      const packet = packTerrainSemanticTile(source);
      const tile = terrainSemanticTileFromPacket(structuredClone(packet));
      rememberTerrainSemanticTilePacket(tile, packet);
      setTerrainSemanticTileContentHash(tile, 'content');
      const keep = keepTerrainSemanticTile(tile);
      if (keep() !== tile) throw new Error('kept tile is not the tile');
      return { keep, expected: structuredClone(tile), first: new WeakRef(tile) };
    };
    const { keep, expected, first } = arrived();
    // A WeakRef's target lives to the end of the task that made or read it.
    await new Promise((resolve) => setTimeout(resolve, 0));
    gc();
    expect(first.deref()).toBeUndefined();
    const again = keep();
    expect(again).toEqual(expected);
    expect(terrainSemanticTilePacket(again)).toBeDefined();
    expect(terrainSemanticTileContentHash(again)).toBe('content');
    expect(keep()).toBe(again);
    // A tile made here, without a packet, is kept as it is.
    const local = createEmptyTerrainSemanticTile();
    expect(keepTerrainSemanticTile(local)()).toBe(local);
  });

  it('keeps shared objects and lines shared, as a structured clone would', () => {
    const tile = createEmptyTerrainSemanticTile();
    const ring: [number, number][] = [
      [0.1, 0.1],
      [0.2, 0.1],
      [0.2, 0.2],
    ];
    const polygons = [{ outer: ring }];
    tile.landcover.push({ class: 'parking', polygons }, { class: 'plaza', polygons });
    tile.transportation.push({ class: 'path', lines: [ring, ring] });
    const packet = packTerrainSemanticTile(tile);
    const copy = terrainSemanticTileFromPacket(structuredClone(packet));
    expect(copy).toEqual(tile);
    expect(copy.landcover[1]?.polygons).toBe(copy.landcover[0]?.polygons);
    expect(copy.transportation[0]?.lines[1]).toBe(copy.transportation[0]?.lines[0]);
    // One copy of the shared ring's points.
    expect(packet.points).toHaveLength(ring.length * 2);
  });

  it('composes land cover onto a feature tile, packet included', () => {
    const features = createEmptyTerrainSemanticTile();
    features.buildings.push({
      id: 3,
      class: 'building',
      polygons: [
        {
          outer: [
            [0.1, 0.1],
            [0.2, 0.1],
            [0.2, 0.2],
          ],
        },
      ],
    });
    const land = createEmptyTerrainSemanticTile();
    land.landcover.push({
      class: 'park',
      polygons: [
        {
          outer: [
            [0.5, 0.5],
            [0.9, 0.5],
            [0.9, 0.9],
          ],
        },
      ],
    });
    land.pois = [{ class: 'bus_stop', point: [0.6, 0.6] }];
    land.cliffs = [
      [
        [0.1, 0.4],
        [0.3, 0.5],
      ],
    ];
    for (const tile of [features, land])
      rememberTerrainSemanticTilePacket(tile, packTerrainSemanticTile(tile));
    for (const pois of [false, true]) {
      const composed = composeTerrainSemanticTile(features, land, { pois });
      const packet = terrainSemanticTilePacket(composed);
      expect(packet?.landcover).toBeDefined();
      if (packet === undefined) throw new Error('composed tile has no packet');
      expect(terrainSemanticTileFromPacket(structuredClone(packet))).toEqual(composed);
      expect(composed.pois).toEqual(pois ? land.pois : undefined);
      expect(composed.cliffs).toEqual(land.cliffs);
    }
  });

  it('carries a derived tile as its base packet and edits, in order', () => {
    const square = (x: number): [number, number][] => [
      [x, 0.1],
      [x + 0.05, 0.1],
      [x + 0.05, 0.15],
    ];
    const base = createEmptyTerrainSemanticTile();
    for (let i = 0; i < 5; i++)
      base.buildings.push({ id: i, class: 'building', polygons: [{ outer: square(i / 10) }] });
    base.transportation.push(
      { class: 'primary', lines: [square(0.1), square(0.3)] },
      { class: 'path', lines: [square(0.5)] },
    );
    base.landcover.push({ class: 'park', polygons: [{ outer: square(0.7) }] });
    rememberTerrainSemanticTilePacket(base, packTerrainSemanticTile(base));
    // Footprints replaced by a landmark: two dropped, one cut.
    const filtered = {
      ...base,
      buildings: [
        base.buildings[0],
        { ...base.buildings[2], polygons: [{ outer: square(0.25) }] },
        base.buildings[4],
      ],
    } as typeof base;
    deriveTerrainSemanticTilePacket(base, filtered);
    // ...then a road split under a bridge, on top of that.
    const first = base.transportation[0] as (typeof base.transportation)[number];
    const roads = {
      ...filtered,
      transportation: [
        { ...first, lines: [first.lines[0] as [number, number][]] },
        { ...first, lines: [first.lines[1] as [number, number][]] },
        base.transportation[1],
      ],
    } as typeof base;
    deriveTerrainSemanticTilePacket(filtered, roads);
    for (const tile of [filtered, roads]) {
      const packet = terrainSemanticTilePacket(tile);
      if (packet === undefined) throw new Error('derived tile has no packet');
      expect(packet.points).toBe(terrainSemanticTilePacket(base)?.points);
      expect(terrainSemanticTileFromPacket(structuredClone(packet))).toEqual(tile);
    }
    // An edit of an edit is one edit of the tile they began with.
    expect(terrainSemanticTilePacket(roads)?.edits).toHaveLength(1);
  });

  it('carries a derived tile whose POIs changed, with or without POIs to start from', () => {
    const triangle: [number, number][] = [
      [0.1, 0.1],
      [0.3, 0.1],
      [0.3, 0.3],
    ];
    // A tile with POIs of its own: one kept, one dropped, one added.
    const base = createEmptyTerrainSemanticTile();
    base.buildings.push({ id: 1, class: 'building', polygons: [{ outer: triangle }] });
    base.pois = [
      { id: 'a', class: 'bench', point: [0.2, 0.2] },
      { id: 'b', class: 'tree', point: [0.4, 0.4] },
    ];
    rememberTerrainSemanticTilePacket(base, packTerrainSemanticTile(base));
    const edited = {
      ...base,
      pois: [base.pois[0], { id: 'c', class: 'street_lamp', point: [0.6, 0.6], height: 5 }],
    } as typeof base;
    deriveTerrainSemanticTilePacket(base, edited);
    // A tile with no POI list gains one.
    const bare = createEmptyTerrainSemanticTile();
    bare.buildings.push({ id: 2, class: 'building', polygons: [{ outer: triangle }] });
    rememberTerrainSemanticTilePacket(bare, packTerrainSemanticTile(bare));
    const gained = {
      ...bare,
      pois: [{ id: 'd', class: 'bench', point: [0.5, 0.5] }],
    } as typeof bare;
    deriveTerrainSemanticTilePacket(bare, gained);
    // POIs joined from a land-cover tile are the ones an edit's indexes count into.
    const land = createEmptyTerrainSemanticTile();
    land.pois = [
      { id: 'e', class: 'bus_stop', point: [0.6, 0.6] },
      { id: 'f', class: 'tree', point: [0.7, 0.7] },
    ];
    rememberTerrainSemanticTilePacket(land, packTerrainSemanticTile(land));
    const composed = composeTerrainSemanticTile(bare, land, { pois: true });
    const trimmed = { ...composed, pois: [composed.pois?.[1]] } as typeof composed;
    deriveTerrainSemanticTilePacket(composed, trimmed);
    for (const [from, tile] of [
      [base, edited],
      [bare, gained],
      [bare, trimmed],
    ] as const) {
      const packet = terrainSemanticTilePacket(tile);
      if (packet === undefined) throw new Error('derived tile has no packet');
      expect(packet.points).toBe(terrainSemanticTilePacket(from)?.points);
      expect(terrainSemanticTileFromPacket(structuredClone(packet))).toEqual(tile);
    }
    // Dropping the list altogether is not an edit: the tile is cloned whole instead.
    const { pois: _pois, ...rest } = base;
    const dropped = rest as typeof base;
    deriveTerrainSemanticTilePacket(base, dropped);
    expect(terrainSemanticTilePacket(dropped)).toBeUndefined();
  });

  it('packs the new features of an edit, bridge profiles among them, and keeps them as packed', async () => {
    const road = (at: number): TerrainSemanticTile['transportation'][number] => ({
      id: at,
      class: 'primary',
      lines: [
        [
          [at, -0],
          [at, 1],
        ],
      ],
    });
    const base = createEmptyTerrainSemanticTile();
    base.transportation.push(road(0.1), road(0.2), road(0.3));
    rememberTerrainSemanticTilePacket(base, packTerrainSemanticTile(base));
    const connections = [{ point: [0.2, 0.5] as [number, number], elevation: 7, radius: 2 }];
    const deck = {
      ...road(0.2),
      bridge: true,
      // Shared by both pieces, as a clone would keep them.
      bridgeConnections: connections,
      bridgeApproachProfile: [
        {
          point: [0.2, 0] as [number, number],
          elevation: 1 / 3,
          flatness: 0,
          ground: 0,
          anchor: 1,
        },
        { point: [0.2, 1] as [number, number], elevation: -0, flatness: 1 },
      ],
    };
    const rest = { ...road(0.25), bridgeConnections: connections };
    const make = (): TerrainSemanticTile => {
      const [first, , third] = base.transportation as [typeof deck, typeof deck, typeof deck];
      const graded = { ...base, transportation: [first, deck, rest, third] };
      deriveTerrainSemanticTilePacket(base, graded);
      return graded;
    };
    const graded = make();
    const packet = terrainSemanticTilePacket(graded);
    if (packet === undefined) throw new Error('graded tile has no packet');
    // No object of the new roads goes with the message, nor stays with whoever keeps the packet.
    const [edit] = packet.edits ?? [];
    expect(Object.keys(edit ?? {})).toEqual(['packed']);
    const received = terrainSemanticTileFromPacket(structuredClone(packet));
    expect(received).toStrictEqual(graded);
    expect(received.transportation[1]?.bridgeConnections).toBe(
      received.transportation[2]?.bridgeConnections,
    );
    // Read again and again, each time a copy of its own.
    expect(terrainSemanticTileFromPacket(packet)).toStrictEqual(graded);
    expect(terrainSemanticTileFromPacket(packet)).toStrictEqual(graded);
    // An odd sample goes as it is, not as numbers that would lose it.
    const odd = {
      ...base,
      transportation: [
        {
          ...road(0.4),
          bridgeApproachProfile: [
            { point: [0, 0] as [number, number], elevation: 1, flatness: 1, ground: Number.NaN },
          ],
        },
      ],
    };
    deriveTerrainSemanticTilePacket(base, odd);
    const oddPacket = terrainSemanticTilePacket(odd);
    if (oddPacket === undefined) throw new Error('odd tile has no packet');
    expect(terrainSemanticTileFromPacket(oddPacket)).toStrictEqual(odd);
    // What a layer keeps of it is the packet: the tile can go, and comes back the same.
    const kept = keepTerrainSemanticTile(make());
    await new Promise((resolve) => setTimeout(resolve, 0));
    setFlagsFromString('--expose_gc');
    (runInNewContext('gc') as () => void)();
    expect(kept()).toStrictEqual(graded);
  });

  it('packs in steps to the packet it packs in one', () => {
    const tile = createEmptyTerrainSemanticTile();
    const shared: [number, number][] = [
      [0, 0],
      [1, Number.POSITIVE_INFINITY],
    ];
    for (let i = 0; i < 700; i++)
      tile.transportation.push({
        id: i,
        class: 'service',
        lines: [i % 100 === 0 ? shared : [[i, 1 / (i + 1)]]],
        ...(i % 9 === 0 ? { layer: -0 } : {}),
      });
    const steps = packTerrainSemanticTileSteps(tile);
    let count = 0;
    let packet: ReturnType<typeof packTerrainSemanticTile>;
    for (;;) {
      const step = steps.next();
      if (step.done === true) {
        packet = step.value;
        break;
      }
      count++;
    }
    expect(count).toBeGreaterThan(8);
    expect(packet).toStrictEqual(packTerrainSemanticTile(tile));
    const received = terrainSemanticTileFromPacket(packet);
    expect(received).toStrictEqual(tile);
    expect(received.transportation[100]?.lines[0]).toBe(received.transportation[0]?.lines[0]);
  });

  it('derives a content hash from the base tile and what the edit was', () => {
    const base = createEmptyTerrainSemanticTile();
    setTerrainSemanticTileContentHash(base, 'base');
    const edited = { ...base, buildings: [] };
    deriveTerrainSemanticTileContentHash(base, edited, 'edit:1');
    expect(terrainSemanticTileContentHash(edited)).toBe('base|edit:1');
    // The first key stands: a tile's hash names its content once.
    deriveTerrainSemanticTileContentHash(base, edited, 'edit:2');
    expect(terrainSemanticTileContentHash(edited)).toBe('base|edit:1');
    deriveTerrainSemanticTileContentHash(base, base, 'same');
    expect(terrainSemanticTileContentHash(base)).toBe('base');
    // Without a base hash the edited tile gets none, and a cache hashes its content.
    const unhashed = createEmptyTerrainSemanticTile();
    const fromUnhashed = { ...unhashed, buildings: [] };
    deriveTerrainSemanticTileContentHash(unhashed, fromUnhashed, 'edit:1');
    expect(terrainSemanticTileContentHash(fromUnhashed)).toBeUndefined();
  });

  it('derives no packet when a new feature shares a part with a kept one, or more changed', () => {
    const line: [number, number][] = [
      [0.1, 0.1],
      [0.2, 0.2],
    ];
    const base = createEmptyTerrainSemanticTile();
    base.transportation.push({ class: 'primary', lines: [line] }, { class: 'path', lines: [] });
    rememberTerrainSemanticTilePacket(base, packTerrainSemanticTile(base));
    const sharing = {
      ...base,
      transportation: [base.transportation[0], { class: 'service', lines: [line] }],
    } as typeof base;
    deriveTerrainSemanticTilePacket(base, sharing);
    expect(terrainSemanticTilePacket(sharing)).toBeUndefined();
    const relit = { ...base, transportation: [base.transportation[0]], water: [] } as typeof base;
    deriveTerrainSemanticTilePacket(base, relit);
    expect(terrainSemanticTilePacket(relit)).toBeUndefined();
    const unpacked = createEmptyTerrainSemanticTile();
    const fromUnpacked = { ...unpacked, buildings: [] };
    deriveTerrainSemanticTilePacket(unpacked, fromUnpacked);
    expect(terrainSemanticTilePacket(fromUnpacked)).toBeUndefined();
  });

  it('carries an overzoomed tile as its ancestor packet, alone and composed', async () => {
    const ancestor = (landcover: boolean): TerrainSemanticTile => {
      const tile = createEmptyTerrainSemanticTile();
      if (landcover)
        tile.landcover.push({
          class: 'park',
          polygons: [
            {
              outer: [
                [0.1, 0.1],
                [0.9, 0.1],
                [0.9, 0.9],
                [0.1, 0.9],
              ],
            },
          ],
        });
      else {
        tile.transportation.push({
          class: 'primary',
          lines: [
            [
              [0, 0.3],
              [1, 0.35],
            ],
          ],
        });
        tile.buildings.push({
          id: 1,
          polygons: [
            {
              outer: [
                [0.6, 0.6],
                [0.7, 0.6],
                [0.7, 0.7],
              ],
            },
          ],
        });
      }
      rememberTerrainSemanticTilePacket(tile, packTerrainSemanticTile(tile));
      setTerrainSemanticTileContentHash(tile, landcover ? 'land' : 'features');
      return tile;
    };
    const features = createOverzoomTerrainSemanticSource({ load: async () => ancestor(false) }, 3);
    const land = createOverzoomTerrainSemanticSource({ load: async () => ancestor(true) }, 3);
    const signal = new AbortController().signal;
    const address = { level: 5, x: 18, z: 7 };
    const tile = (await features.load(address, signal)) as TerrainSemanticTile;
    const packet = terrainSemanticTilePacket(tile);
    expect(packet?.overzoom).toEqual({ from: { level: 3, x: 4, z: 1 }, to: address });
    if (packet === undefined) throw new Error('overzoomed tile has no packet');
    expect(terrainSemanticTileFromPacket(structuredClone(packet))).toEqual(tile);
    expect(terrainSemanticTileContentHash(tile)).toBe('features|overzoom:3/4/1>5/18/7:');
    const composed = composeTerrainSemanticTile(
      tile,
      (await land.load(address, signal)) as TerrainSemanticTile,
    );
    const both = terrainSemanticTilePacket(composed);
    if (both === undefined) throw new Error('composed overzoomed tile has no packet');
    expect(terrainSemanticTileFromPacket(structuredClone(both))).toEqual(composed);
  });

  it('has a packet only for a tile that arrived as one', () => {
    const tile = createEmptyTerrainSemanticTile();
    expect(terrainSemanticTilePacket(tile)).toBeUndefined();
  });
});
