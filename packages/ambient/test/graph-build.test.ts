import {
  bridgeDeckHeightFn,
  curbParkingLineSide,
  gradeHighwayBridges,
  type TerrainPoiFeature,
  type TerrainSemanticLine,
  terrainLinePath,
} from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import {
  laneSample,
  networkToDocument,
  sampleLaneBody,
  TRANSPORT_NETWORK_EXAMPLE,
  TransportNetwork,
  transportPois,
} from '../src/kernel';
import { tilePois } from '../src/kernel/graph/drafts';
import { gridDocument, streetFeature } from './helpers';

describe('transport graph', () => {
  it.each([
    false,
    true,
  ])('matches inferred flyover pavement through splits and tile parts (%s)', (parts) => {
    const net = new TransportNetwork();
    const features = [
      streetFeature([0, 0.5], [0.45, 0.5], { class: 'highway', name: 'approach' }),
      streetFeature([0.45, 0.5], [0.55, 0.5], {
        class: 'highway',
        name: 'deck',
        bridge: true,
        layer: 1,
      }),
      streetFeature([0.55, 0.5], [1, 0.5], { class: 'highway', name: 'exit' }),
      // What the deck flies over: it stays on the ground, and the deck and both its
      // approaches climb to clear it.
      streetFeature([0.5, 0.2], [0.5, 0.8], { class: 'highway', name: 'under' }),
    ];
    const graded = gradeHighwayBridges(features, 400, () => 0);
    expect(graded.filter((f) => f.bridgeApproachProfile?.length).map((f) => f.name)).toEqual([
      'approach',
      'deck',
      'exit',
    ]);
    const expected = new Map(
      graded.map((f) => [
        f.name,
        f.bridgeApproachProfile?.length
          ? bridgeDeckHeightFn(terrainLinePath(f.lines[0] ?? [], 400), () => 0, {
              clearance: 6,
              approachLift: 0.32,
              groundApproach: !f.bridge,
              connects: [false, false],
              approachProfile: f.bridgeApproachProfile.map((p) => ({
                ...p,
                point: [p.point[0] * 400, p.point[1] * 400],
              })),
            })
          : () => 0.32,
      ]),
    );
    for (let i = 0; i < (parts ? 2 : 1); i++)
      net.registerTile({
        key: `highway:${i}`,
        origin: [1000, 2000],
        tileSize: 400,
        features,
        heightAt: () => 0,
        ...(parts ? { bounds: [1000 + i * 200, 2000, 1200 + i * 200, 2400] as const } : {}),
      });
    expect([...net.edgeList()].length).toBeGreaterThanOrEqual(3);
    let highest = 0;
    for (const edge of net.edgeList())
      for (const [i, p] of edge.path.points.entries()) {
        expect(edge.ys[i]).toBeCloseTo(
          expected.get(edge.name)?.(p[0] - 1000, p[1] - 2000) ?? NaN,
          5,
        );
        if (edge.name !== 'under') highest = Math.max(highest, edge.ys[i] ?? 0);
      }
    // Traffic on the deck clears the road beneath by a truck's height and the deck's depth.
    expect(highest).toBeGreaterThan(0.32 + 6.4);
  });
  it('shares complete airport runways across streamed tiles without creating car lanes', () => {
    const net = new TransportNetwork();
    for (const [key, originZ] of [
      ['north', 0],
      ['south', 1000],
    ] as const) {
      net.registerTile({
        key,
        origin: [0, originZ],
        tileSize: 1000,
        features: [
          streetFeature([0.5, -originZ / 1000], [0.5, (3000 - originZ) / 1000], {
            class: 'aeroway',
            subclass: 'runway',
            width: 60,
          }),
          streetFeature([0.6, 0], [0.6, 1], { class: 'aeroway', subclass: 'taxiway' }),
        ],
      });
    }
    expect(net.runways()).toHaveLength(1);
    expect(net.runways()[0]).toMatchObject({ ax: 500, az: 0, bx: 500, bz: 3000 });
    expect([...net.edgeList()]).toHaveLength(0);
    net.unregisterTile('north');
    expect(net.runways()).toHaveLength(1);
    net.unregisterTile('south');
    expect(net.runways()).toHaveLength(0);
  });

  it('keeps regional lanes and turn permissions in one network, including export and reload', () => {
    const net = new TransportNetwork();
    for (const [index, drivingSide] of (['left', 'right'] as const).entries()) {
      net.registerTile({
        key: drivingSide,
        origin: [index * 1000, 0],
        tileSize: 200,
        drivingSide,
        features: [
          streetFeature([0, 0.5], [1, 0.5], { lanes: 4, width: 12 }),
          streetFeature([0.5, 0], [0.5, 1], { lanes: 4, width: 12 }),
        ],
      });
    }
    const check = (network: TransportNetwork) => {
      let turns = 0;
      for (const edge of network.edgeList()) {
        const expected = (edge.path.points[0]?.[0] ?? 0) < 500 ? 'left' : 'right';
        expect(edge.drivingSide).toBe(expected);
        for (const id of edge.lanes) {
          const lane = network.lane(id);
          if (lane?.class !== 'road') continue;
          expect(Math.sign(lane.offset)).toBe(expected === 'left' ? -1 : 1);
          for (const move of lane.next) {
            if (move.turn !== 'left' && move.turn !== 'right') continue;
            turns++;
            expect(lane.index).toBe(move.turn === expected ? 1 : 0);
            expect(move.weight).toBe(move.turn === expected ? 2 : 1.5);
          }
        }
      }
      expect(turns).toBeGreaterThan(0);
    };
    check(net);
    const restored = new TransportNetwork();
    restored.addDocument(networkToDocument(net));
    check(restored);
    net.unregisterTile('right');
    check(net);
  });

  it('honours document and way driving sides without reversing one-way travel', () => {
    const net = new TransportNetwork();
    net.addDocument({
      format: 'molen/transport-network@1',
      drivingSide: 'left',
      ways: [
        {
          class: 'road',
          points: [
            [0, 0],
            [100, 0],
          ],
          lanes: 2,
        },
        {
          class: 'road',
          points: [
            [0, 50],
            [100, 50],
          ],
          lanes: 2,
          drivingSide: 'right',
        },
        {
          class: 'road',
          points: [
            [0, 100],
            [100, 100],
          ],
          lanes: 2,
          oneway: true,
        },
      ],
    });
    const edges = [...net.edgeList()];
    expect(edges.map((e) => e.drivingSide)).toEqual(['left', 'right', 'left']);
    const oneway = edges.find((e) => e.oneway);
    expect(oneway).toBeDefined();
    for (const id of oneway?.lanes ?? []) {
      const lane = net.lane(id);
      expect(lane?.dir).toBe(1);
      expect(net.sampleLane(id, 20)?.dx).toBeGreaterThan(0.99);
    }
    expect(net.lane(oneway?.lanes[0] ?? '')?.offset).toBeGreaterThan(0);
    net.addPolyline({
      class: 'path',
      points: [
        [0, 150],
        [100, 150],
      ],
      drivingSide: 'left',
    });
    const restored = new TransportNetwork();
    restored.addDocument(networkToDocument(net));
    const path = [...restored.edgeList()].find((e) => e.class === 'walk');
    expect(path?.drivingSide).toBe('left');
    expect(restored.lane(path?.lanes[0] ?? '')?.offset).toBeLessThan(0);
  });
  it('requires two arterials for inferred lights and accepts mapped stop and signal controls', () => {
    const build = (
      subclass: string,
      pois: Parameters<TransportNetwork['registerTile']>[0]['pois'] = [],
    ) => {
      const net = new TransportNetwork();
      net.registerTile({
        key: 'controls',
        origin: [0, 0],
        tileSize: 200,
        heightAt: () => 0,
        features: [
          streetFeature([0, 0.5], [1, 0.5], { subclass: 'primary', width: 12 }),
          streetFeature([0.5, 0], [0.5, 1], { subclass, width: 8 }),
        ],
        pois,
      });
      return [...net.junctionList()][0];
    };
    expect(build('residential')?.control).toBe('none');
    expect(build('secondary')?.control).toBe('signal');
    expect(build('residential', [{ class: 'traffic_signals', point: [0.5, 0.5] }])?.control).toBe(
      'signal',
    );
    expect(
      build('residential', [{ class: 'traffic_signals', point: [0.5, 0.5], layer: 1 }])?.control,
    ).toBe('none');
    const stopped = build('secondary', [{ class: 'stop', stop: 'all', point: [0.5, 0.5] }]);
    expect(stopped?.control).toBe('yield');
    expect(stopped?.arms.every((a) => a.yields)).toBe(true);
  });
  it('reads the same places from a tile kept with only those it reads', () => {
    const pois = [
      { class: 'traffic_signals', point: [0.5, 0.5], name: 'A' },
      { class: 'shop', subclass: 'bakery', point: [0.4, 0.5] },
      { class: 'railway', subclass: 'Station', point: [0.2, 0.5], name: 'Central' },
      { class: 'aerodrome', subclass: 'military', point: [0.9, 0.9] },
      { class: 'tree', point: [0.1, 0.1] },
    ] as TerrainPoiFeature[];
    const kept = transportPois(pois);
    expect(kept.map((poi) => poi.class)).toEqual(['traffic_signals', 'railway', 'aerodrome']);
    expect(tilePois(kept, [100, 200], 400)).toEqual(tilePois(pois, [100, 200], 400));
  });
  it('seats each lane on a hillside road beside the centreline, not at its height', () => {
    // A street along X across a 25% hillside: the ground rises 0.25 m per metre toward +Z.
    const ground = (_x: number, z: number): number => 3 + 0.25 * (z - 50);
    const net = new TransportNetwork();
    net.registerTile({
      key: 'hillside',
      origin: [0, 0],
      tileSize: 100,
      heightAt: ground,
      // Painted lanes, so no curb keeps a parking lane and the two lanes straddle the centreline.
      features: [streetFeature([0, 0.5], [1, 0.5], { lanes: 2 })],
    });
    const out = laneSample();
    let lanes = 0,
      uphill = 0,
      downhill = 0;
    for (const edge of net.edgeList())
      for (const id of edge.lanes) {
        const lane = net.lane(id);
        if (lane === undefined || lane.class !== 'road') continue;
        lanes++;
        for (let s = 0; s <= lane.length; s += lane.length / 7) {
          sampleLaneBody(lane, edge, s, out);
          if (out.z > 50.5) uphill++;
          if (out.z < 49.5) downhill++;
          // The surface under the car itself, with the road's lift.
          expect(out.y).toBeCloseTo(ground(out.x, out.z) + 0.32 + lane.lift, 5);
        }
      }
    // Both directions were sampled, each off the centreline on its own side of the hill.
    expect(lanes).toBeGreaterThanOrEqual(2);
    expect(uphill).toBeGreaterThan(0);
    expect(downhill).toBeGreaterThan(0);
  });
  it('keeps ground approach lane heights aligned with an authored deck through a graph split', () => {
    const net = new TransportNetwork();
    net.registerTile({
      key: 'approach',
      origin: [0, 0],
      tileSize: 100,
      heightAt: () => 5,
      features: [
        {
          class: 'residential',
          lines: [
            [
              [0, 0.5],
              [1, 0.5],
            ],
          ],
          bridgeConnections: [{ point: [0, 0.5], elevation: 18, radius: 20 }],
        },
        {
          class: 'residential',
          lines: [
            [
              [0.1, 0.5],
              [0.1, 0.8],
            ],
          ],
        },
      ],
    });
    const edges = [...net.edgeList()].filter((e) =>
      e.path.points.every((p) => Math.abs(p[1] - 50) < 1e-6),
    );
    expect(edges.length).toBeGreaterThan(1);
    for (const edge of edges)
      for (let i = 0; i < edge.path.points.length; i++) {
        const x = edge.path.points[i]?.[0] as number,
          t = Math.max(0, Math.min(1, x / 20));
        expect(edge.ys[i]).toBeCloseTo(5.32 + (18 - 5.32) * (1 - t * t * (3 - 2 * t)), 5);
      }
  });
  it.each([
    false,
    true,
  ])('carries sampled approach elevations through graph splits (tile parts: %s)', (parts) => {
    const net = new TransportNetwork();
    const tile: Parameters<TransportNetwork['registerTile']>[0] = {
      key: 'graded',
      origin: [1000, 2000],
      tileSize: 100,
      heightAt: () => 5,
      features: [
        {
          class: 'residential',
          lines: [
            [
              [0, 0.5],
              [1, 0.5],
            ],
          ],
          bridgeApproachProfile: [
            { point: [0, 0.5], elevation: 18, flatness: 1 },
            { point: [0.4, 0.5], elevation: 18, flatness: 1 },
            { point: [0.8, 0.5], elevation: 5.32, flatness: 0 },
            { point: [1, 0.5], elevation: 5.32, flatness: 0 },
          ],
        },
        {
          class: 'residential',
          lines: [
            [
              [0.1, 0.5],
              [0.1, 0.8],
            ],
          ],
        },
      ],
    };
    if (parts) {
      for (const i of [0, 1])
        net.registerTile({
          ...tile,
          key: `graded:${i}`,
          bounds: [1000 + i * 50, 2000, 1050 + i * 50, 2100],
        });
    } else net.registerTile(tile);
    const edges = [...net.edgeList()].filter((e) =>
      e.path.points.every((p) => Math.abs(p[1] - 2050) < 1e-6),
    );
    expect(edges.length).toBeGreaterThan(1);
    for (const edge of edges)
      for (const [i, p] of edge.path.points.entries()) {
        const x = p[0] - 1000;
        const expected = x <= 40 ? 18 : x >= 80 ? 5.32 : 18 + ((5.32 - 18) * (x - 40)) / 40;
        expect(edge.ys[i]).toBeCloseTo(expected, 5);
      }
  });
  it('builds a signalised crossroads from a document', () => {
    const net = new TransportNetwork();
    net.addDocument(TRANSPORT_NETWORK_EXAMPLE);
    const stats = net.stats();
    expect(stats.junctions).toBe(1);
    expect(stats.signals).toBe(1);
    const junction = [...net.junctionList()][0];
    expect(junction?.arms).toHaveLength(4);
    expect(junction?.control).toBe('signal');
    expect(junction?.groups).toBe(2);
    // Opposing arms share a phase group.
    const arms = junction?.arms ?? [];
    for (const arm of arms) {
      const opposite = arms.find((o) => o !== arm && o.dx * arm.dx + o.dz * arm.dz < -0.9);
      expect(opposite?.group).toBe(arm.group);
    }
  });

  it('keeps right: an eastbound lane lies south (+Z) of an east-west centreline', () => {
    const net = new TransportNetwork({ traffic: 'right' });
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          class: 'road',
          points: [
            [0, 0],
            [100, 0],
          ],
        },
      ],
    });
    const east = net.laneAt(50, 2, { class: 'road' });
    const west = net.laneAt(50, -2, { class: 'road' });
    expect(east).toBeDefined();
    expect(west).toBeDefined();
    const e = net.sampleLane(east?.lane ?? '', 10);
    const w = net.sampleLane(west?.lane ?? '', 10);
    expect(e?.dx).toBeCloseTo(1);
    expect(e?.z).toBeGreaterThan(0);
    expect(w?.dx).toBeCloseTo(-1);
    expect(w?.z).toBeLessThan(0);
  });

  it('keeps left when asked', () => {
    const net = new TransportNetwork({ traffic: 'left' });
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          class: 'road',
          points: [
            [0, 0],
            [100, 0],
          ],
        },
      ],
    });
    const lane = net.laneAt(50, -2, { class: 'road' });
    const sample = net.sampleLane(lane?.lane ?? '', 10);
    expect(sample?.dx).toBeCloseTo(1);
    expect(sample?.z).toBeLessThan(0);
  });

  it('classifies turns at a four-way junction', () => {
    const net = new TransportNetwork();
    net.addDocument(gridDocument(2, 100));
    // Eastbound lane arriving at the centre junction from the west.
    const arriving = net.laneAt(-40, 2, { class: 'road' });
    const lane = net.lane(arriving?.lane ?? '');
    expect(lane).toBeDefined();
    const turns = new Set(lane?.next.map((m) => m.turn));
    expect(turns).toEqual(new Set(['straight', 'left', 'right']));
    for (const move of lane?.next ?? []) {
      const target = net.lane(move.to);
      const edge = net.edge(target?.edge ?? '');
      const start = sampleLaneBody(target as never, edge as never, 5, laneSample());
      if (move.turn === 'right') expect(start.dz).toBeGreaterThan(0.9); // south
      if (move.turn === 'left') expect(start.dz).toBeLessThan(-0.9); // north
      if (move.turn === 'straight') expect(start.dx).toBeGreaterThan(0.9);
      expect(move.junction).toBeDefined();
      expect(move.length).toBeGreaterThan(0);
    }
  });

  it('gives dead ends a U-turn and conflicts are symmetric', () => {
    const net = new TransportNetwork();
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          class: 'road',
          points: [
            [-100, 0],
            [100, 0],
          ],
        },
        {
          class: 'road',
          points: [
            [0, 0],
            [0, 80],
          ],
        },
      ],
    });
    const stub = net.laneAt(2, 60, { class: 'road' });
    const southbound = net.lane(stub?.lane ?? '');
    // The lane toward the dead end (south, +Z) turns around.
    const toEnd = southbound?.next.length === 1 ? southbound : undefined;
    const deadEndLane = toEnd ?? net.lane(net.laneAt(-2, 60, { class: 'road' })?.lane ?? '');
    expect(deadEndLane?.next.map((m) => m.turn)).toEqual(['uturn']);
    const junction = [...net.junctionList()][0];
    expect(junction).toBeDefined();
    const n = junction?.arms.length ?? 0;
    const keys = n * n;
    for (let a = 0; a < keys; a++)
      for (let b = 0; b < keys; b++)
        expect(junction?.conflicts[a * keys + b]).toBe(junction?.conflicts[b * keys + a]);
  });

  it('never connects a bridge to the road it crosses', () => {
    const net = new TransportNetwork();
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          class: 'road',
          points: [
            [-100, 0],
            [100, 0],
          ],
        },
        {
          class: 'road',
          points: [
            [0, -100],
            [0, 100],
          ],
          bridge: true,
          layer: 1,
        },
      ],
    });
    expect(net.stats().junctions).toBe(0);
  });

  it('records level crossings where rail crosses a road', () => {
    const net = new TransportNetwork();
    net.addDocument(TRANSPORT_NETWORK_EXAMPLE);
    const road = net.laneAt(2, 30, { class: 'road' });
    const lane = net.lane(road?.lane ?? '');
    expect(lane?.stops.some((s) => s.kind === 'level-crossing')).toBe(true);
    const rail = net.laneAt(0, 30, { class: 'rail' });
    expect(net.lane(rail?.lane ?? '')?.stops.some((s) => s.kind === 'station')).toBe(true);
  });

  it('infers sidewalks along streets and lets walkers cross at junctions', () => {
    const net = new TransportNetwork();
    net.registerTile({
      key: 't',
      origin: [0, 0],
      tileSize: 400,
      features: [streetFeature([0.1, 0.5], [0.9, 0.5]), streetFeature([0.5, 0.1], [0.5, 0.9])],
    });
    expect(net.stats().laneKm.walk).toBeGreaterThan(0.5);
    let crossings = 0;
    for (const id of net.laneIds()) {
      const lane = net.lane(id);
      if (lane?.class !== 'walk') continue;
      for (const move of lane.next) if (move.crosses !== undefined) crossings++;
    }
    expect(crossings).toBeGreaterThan(0);
  });

  it('infers no sidewalks where one is mapped beside the street across a planting strip', () => {
    // Walk lanes along the street itself: a 6 m street, and a way whose edge is 5 m behind its curb.
    const inferred = (subclass: string): number => {
      const net = new TransportNetwork();
      const z = 0.5 + (3 + 5 + 1.2) / 400;
      net.registerTile({
        key: 't',
        origin: [0, 0],
        tileSize: 400,
        features: [
          streetFeature([0.1, 0.5], [0.9, 0.5]),
          streetFeature([0.1, z], [0.9, z], { class: 'path', subclass }),
        ],
      });
      return [...net.laneIds()].filter((id) => {
        const lane = net.lane(id);
        return lane?.class === 'walk' && net.edge(lane.edge)?.class === 'road';
      }).length;
    };
    expect(inferred('sidewalk')).toBe(0);
    expect(inferred('footway')).toBe(4);
  });

  it('makes the arm with a stop or yield sign give way', () => {
    const net = new TransportNetwork();
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          id: 'main',
          class: 'road',
          subclass: 'residential',
          points: [
            [-100, 0],
            [100, 0],
          ],
        },
        {
          id: 'side',
          class: 'road',
          subclass: 'residential',
          points: [
            [0, 0],
            [0, 100],
          ],
        },
      ],
      signals: [{ at: [2, 12], kind: 'stop' }],
    });
    const junction = [...net.junctionList()][0];
    expect(junction?.control).toBe('yield');
    const signed = junction?.arms.filter((arm) => arm.yields === true) ?? [];
    expect(signed).toHaveLength(1);
    expect(signed[0]?.dz).toBeGreaterThan(0.9);
    // The export carries the sign, and re-importing it gives way on the same arm.
    const exported = networkToDocument(net);
    expect(exported.signals?.map((s) => s.kind)).toEqual(['yield']);
    const again = new TransportNetwork();
    again.addDocument(exported);
    const arm = [...again.junctionList()][0]?.arms.find((a) => a.yields === true);
    expect(arm?.dz).toBeGreaterThan(0.9);
  });

  it('gives edges stable ids across rebuilds', () => {
    const a = new TransportNetwork();
    const b = new TransportNetwork();
    a.addDocument(gridDocument(3, 80));
    b.addDocument(gridDocument(3, 80));
    expect([...a.laneIds()]).toEqual([...b.laneIds()]);
  });
  it.each([
    'right',
    'left',
  ] as const)('keeps the lanes off the curb the painter parks along (%s-hand traffic)', (drivingSide) => {
    // An 8 m residential street running east, drawn either way: the painter parks along its
    // south curb (molen-terrain's curb-parking.ts), whatever the line's direction.
    for (const [from, to] of [
      [
        [0, 0.5],
        [1, 0.5],
      ],
      [
        [1, 0.5],
        [0, 0.5],
      ],
    ] as [[number, number], [number, number]][]) {
      const net = new TransportNetwork();
      net.registerTile({
        key: 'curb',
        origin: [0, 0],
        tileSize: 200,
        drivingSide,
        features: [streetFeature(from, to, { width: 8 })],
      });
      const edges = [...net.edgeList()];
      expect(edges).toHaveLength(1);
      const edge = edges[0] as (typeof edges)[number];
      expect(Math.abs(edge.parking ?? 0)).toBeCloseTo(2.1, 5);
      const zs: number[] = [];
      for (const id of edge.lanes) {
        const lane = net.lane(id);
        if (lane?.class !== 'road') continue;
        const sample = net.sampleLane(id, lane.length / 2);
        zs.push((sample?.z ?? 0) - 100);
      }
      // Two lanes sharing the 5.9 m north of the parking lane: z from -4 to +1.9.
      expect(zs).toHaveLength(2);
      zs.sort((a, b) => a - b);
      expect(zs[0]).toBeCloseTo(-4 + 1.475, 3);
      expect(zs[1]).toBeCloseTo(1.9 - 1.475, 3);
      // A document of the network keeps the parking lane.
      const restored = new TransportNetwork();
      restored.addDocument(networkToDocument(net));
      const back = [...restored.edgeList()][0];
      expect(back?.parking).toBeCloseTo(edge.parking ?? 0, 5);
      const again = (back?.lanes ?? [])
        .filter((id) => restored.lane(id)?.class === 'road')
        .map((id) => (restored.sampleLane(id, (restored.lane(id)?.length ?? 0) / 2)?.z ?? 0) - 100)
        .sort((a, b) => a - b);
      expect(again[0]).toBeCloseTo(zs[0] as number, 2);
      expect(again[1]).toBeCloseTo(zs[1] as number, 2);
    }
  });
  it('centres the lanes of a street with cars along both curbs', () => {
    const net = new TransportNetwork();
    net.registerTile({
      key: 'both',
      origin: [0, 0],
      tileSize: 200,
      features: [streetFeature([0, 0.5], [1, 0.5], { width: 10 })],
    });
    const lanesOf = (of: TransportNetwork): number[] =>
      [...of.edgeList()]
        .flatMap((edge) => [...edge.lanes])
        .filter((id) => of.lane(id)?.class === 'road')
        .map((id) => (of.sampleLane(id, (of.lane(id)?.length ?? 0) / 2)?.z ?? 0) - 100)
        .sort((a, b) => a - b);
    const edge = [...net.edgeList()][0];
    expect(edge?.parking).toBeCloseTo(2.1, 5);
    expect(edge?.parkingBoth).toBe(true);
    // Two lanes share the 5.8 m between the rows, a quarter of it either side of the middle.
    const lanes = lanesOf(net);
    expect(lanes).toHaveLength(2);
    expect(lanes[0]).toBeCloseTo(-1.45, 3);
    expect(lanes[1]).toBeCloseTo(1.45, 3);
    // A document of the network keeps both rows.
    const restored = new TransportNetwork();
    restored.addDocument(networkToDocument(net));
    expect([...restored.edgeList()][0]?.parkingBoth).toBe(true);
    const back = lanesOf(restored);
    expect(back[0]).toBeCloseTo(lanes[0] as number, 2);
    expect(back[1]).toBeCloseTo(lanes[1] as number, 2);
  });

  it('parks no 6 m two-way street mapped without a width: its lanes would not fit a pickup', () => {
    const net = new TransportNetwork();
    net.registerTile({
      key: 'narrow',
      origin: [0, 0],
      tileSize: 200,
      features: [streetFeature([0, 0.5], [1, 0.5])],
    });
    for (const edge of net.edgeList()) expect(edge.parking).toBeUndefined();
  });
  /**
   * Edges of `features` registered as one tile, or in two parts split at x = 100: whether each
   * keeps a parking lane, and its road lanes' offsets.
   */
  const curbEdges = (features: Parameters<typeof streetFeature>[2][], parts: boolean) => {
    const net = new TransportNetwork();
    const tile = {
      origin: [0, 0] as const,
      tileSize: 200,
      features: features.map((extra) => streetFeature([0, 0], [0, 0], extra)),
    };
    if (!parts) net.registerTile({ ...tile, key: 'curb', origin: [0, 0] });
    else
      for (const i of [0, 1])
        net.registerTile({
          ...tile,
          key: `curb:${i}`,
          origin: [0, 0],
          bounds: [i * 100, 0, i * 100 + 100, 200],
        });
    return [...net.edgeList()].map((edge) => ({
      parking: edge.parking,
      offsets: edge.lanes
        .map((id) => net.lane(id))
        .filter((lane) => lane?.class === 'road')
        .map((lane) => lane?.offset ?? 0),
    }));
  };
  it.each([
    false,
    true,
  ])('keeps the lanes centred along a street the painter parks nowhere (in parts: %s)', (parts) => {
    // 8 m wide, east for 160 m, then south for 40: the eastbound leg's south curb runs on as the
    // southbound leg's west one, the other side of the line, so the painter parks neither. By
    // length alone (curbParkingEdgeSide) the line leaned to its south curb, and its lanes kept
    // 1 m off a curb with no cars along it. Mapped as two lines meeting at the bend: the part
    // west of x = 100 holds only the first, which on its own would park.
    const bent: TerrainSemanticLine[] = [
      [
        [0, 0.3],
        [0.8, 0.3],
      ],
      [
        [0.8, 0.3],
        [0.8, 0.5],
      ],
    ];
    const metres = (line: TerrainSemanticLine): [number, number][] =>
      line.map((p) => [p[0] * 200, p[1] * 200]);
    expect(curbParkingLineSide([...metres(bent[0] ?? []), ...metres(bent[1] ?? []).slice(1)])).toBe(
      0,
    );
    expect(curbParkingLineSide(metres(bent[0] ?? []))).toBe(1);
    const edges = curbEdges([{ width: 8, lines: bent }], parts);
    expect(edges.length).toBeGreaterThan(0);
    for (const edge of edges) {
      expect(edge.parking).toBeUndefined();
      expect(edge.offsets).toHaveLength(2);
      expect((edge.offsets[0] ?? 0) - (edge.offsets[1] ?? 0)).toBeCloseTo(0, 5);
    }
    // A straight street mapped the same way, in two lines, still parks in every part.
    const straight = curbEdges(
      [
        {
          width: 8,
          lines: [
            [
              [0, 0.3],
              [0.4, 0.3],
            ],
            [
              [0.4, 0.3],
              [0.8, 0.3],
            ],
          ],
        },
      ],
      parts,
    );
    expect(straight.length).toBeGreaterThan(0);
    for (const edge of straight) expect(Math.abs(edge.parking ?? 0)).toBeCloseTo(2.1, 5);
  });
  it('leaves the lanes centred where a street carries painted lanes or runs along the axis', () => {
    for (const feature of [
      streetFeature([0, 0.5], [1, 0.5], { lanes: 2 }),
      // About 20 degrees south of east: neither curb leans toward the parking axis.
      streetFeature([0, 0.3], [1, 0.3 + Math.tan((20 * Math.PI) / 180)]),
    ]) {
      const net = new TransportNetwork();
      net.registerTile({ key: 'centred', origin: [0, 0], tileSize: 200, features: [feature] });
      for (const edge of net.edgeList()) {
        expect(edge.parking).toBeUndefined();
        const offsets = edge.lanes
          .map((id) => net.lane(id))
          .filter((lane) => lane?.class === 'road')
          .map((lane) => lane?.offset ?? 0);
        expect(offsets).toHaveLength(2);
        expect((offsets[0] ?? 0) - (offsets[1] ?? 0)).toBeCloseTo(0, 5);
      }
    }
  });
});

describe('tile stitching', () => {
  const left = {
    key: 'A',
    origin: [0, 0] as [number, number],
    tileSize: 100,
    features: [streetFeature([0.2, 0.5], [1.2, 0.5])],
  };
  const right = {
    key: 'B',
    origin: [100, 0] as [number, number],
    tileSize: 100,
    features: [streetFeature([-0.2, 0.5], [0.8, 0.5])],
  };

  it('continues lanes across a tile border and reopens them on unregister', () => {
    const net = new TransportNetwork();
    net.registerTile(left);
    net.registerTile(right);
    const eastInA = net.lane(net.laneAt(50, 52, { class: 'road' })?.lane ?? '');
    expect(eastInA?.next).toHaveLength(1);
    const target = net.lane(eastInA?.next[0]?.to ?? '');
    expect(net.edge(target?.edge ?? '')?.tile).toBe('B');
    expect(eastInA?.next[0]?.turn).toBe('straight');
    net.unregisterTile('B');
    const again = net.lane(net.laneAt(50, 52, { class: 'road' })?.lane ?? '');
    expect(again?.next.map((m) => m.turn)).toEqual(['uturn']);
    net.registerTile(right);
    const rejoined = net.lane(net.laneAt(50, 52, { class: 'road' })?.lane ?? '');
    expect(net.edge(net.lane(rejoined?.next[0]?.to ?? '')?.edge ?? '')?.tile).toBe('B');
  });

  it('drops the MVT buffer so neighbouring tiles never duplicate a road', () => {
    const net = new TransportNetwork();
    net.registerTile(left);
    net.registerTile(right);
    // Road from x=20 to x=180: 160 m of centreline, 2 lanes.
    expect(net.stats().laneKm.road).toBeCloseTo(0.32, 1);
  });

  it('builds a tile registered in parts like the whole tile, stitched across the parts', () => {
    const tile = {
      key: 'T',
      origin: [0, 0] as [number, number],
      tileSize: 200,
      features: [
        streetFeature([0.1, 0.3], [0.9, 0.3]),
        streetFeature([0.3, 0.1], [0.3, 0.9]),
        streetFeature([0.1, 0.7], [0.9, 0.7]),
      ],
    };
    const whole = new TransportNetwork();
    whole.registerTile(tile);
    const parts = new TransportNetwork();
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ] as const)
      parts.registerTile({
        ...tile,
        key: `T:${i},${j}`,
        bounds: [i * 100, j * 100, i * 100 + 100, j * 100 + 100],
      });
    expect(parts.stats().laneKm.road).toBeCloseTo(whole.stats().laneKm.road, 6);
    // Eastbound at x=90 on the z=60 street runs straight on into the next part.
    const east = parts.lane(parts.laneAt(90, 62, { class: 'road' })?.lane ?? '');
    const next = parts.lane(east?.next.find((m) => m.turn === 'straight')?.to ?? '');
    expect(parts.edge(next?.edge ?? '')?.tile).toBe('T:1,0');
    // Both crossroads form, part borders adding none.
    expect(parts.stats().junctions).toBe(whole.stats().junctions);
  });
});
