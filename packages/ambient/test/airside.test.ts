/**
 * Traffic keeps off an airfield's own roads (graph/airside.ts): no lane on or beside a taxiway or a
 * runway, none past the gate, and every public road left as it was.
 */

import type { TerrainTransportationFeature } from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import { TransportNetwork } from '../src/kernel';
import { streetFeature } from './helpers';

const SIZE = 1000;
/** A taxiway down the middle of the tile, north to south. */
const taxiway = streetFeature([0.5, 0], [0.5, 1], { class: 'aeroway', subclass: 'taxiway' });
/** The clearance either side of a taxiway with no mapped width (molen-terrain). */
const CLEAR = 39;

const service = (
  points: [number, number][],
  extra: Partial<TerrainTransportationFeature> = {},
): TerrainTransportationFeature => ({
  class: 'minor_road',
  subclass: 'service',
  lines: [points],
  ...extra,
});

function network(features: TerrainTransportationFeature[], parts = 1): TransportNetwork {
  const net = new TransportNetwork();
  for (let i = 0; i < parts; i++)
    net.registerTile({
      key: `airfield:${i}`,
      origin: [0, 0],
      tileSize: SIZE,
      features,
      heightAt: () => 7,
      ...(parts > 1
        ? { bounds: [(SIZE * i) / parts, 0, (SIZE * (i + 1)) / parts, SIZE] as const }
        : {}),
    });
  return net;
}

/** Metres of road in the network, by name. */
function roads(net: TransportNetwork): Record<string, number> {
  const metres: Record<string, number> = {};
  for (const edge of net.edgeList())
    if (edge.class === 'road')
      metres[edge.name ?? ''] = (metres[edge.name ?? ''] ?? 0) + edge.path.length;
  return metres;
}

const street = streetFeature([0, 0.9], [0.3, 0.9], { name: 'street' });

describe('airside roads', () => {
  it('puts no lane on a service road that follows a taxiway, tagged or not', () => {
    // As at Homestead: in from the public side, along the centre line, and away beside another.
    const net = network([
      taxiway,
      service(
        [
          [0.5, 0.2],
          [0.5, 0.6],
          [0.75, 0.6],
        ],
        { name: 'shared' },
      ),
    ]);
    expect(roads(net)).toEqual({});
    expect(net.laneAt(500, 400, { class: 'road', radius: 200 })).toBeUndefined();
  });

  it.each([1, 4])('keeps a gate road open as far as the clearance (%i parts)', (parts) => {
    const net = network(
      [
        taxiway,
        street,
        service(
          [
            [0.2, 0.9],
            [0.2, 0.5],
            [0.9, 0.5],
          ],
          { name: 'gate' },
        ),
      ],
      parts,
    );
    expect(roads(net).street).toBeCloseTo(300, 0);
    // 400 m down and 300 m along, less the clearance; nothing on the taxiway's far side.
    const gate = roads(net).gate ?? 0;
    expect(gate).toBeGreaterThan(700 - CLEAR - 5);
    expect(gate).toBeLessThanOrEqual(700 - CLEAR + 0.5);
    expect(net.laneAt(500 - CLEAR + 5, 500, { class: 'road', radius: 4 })).toBeUndefined();
    expect(net.laneAt(800, 500, { class: 'road', radius: 60 })).toBeUndefined();
    // Cars at the end of what is open turn round.
    const end = net.laneAt(455, 500, { class: 'road', radius: 12 });
    expect(end).toBeDefined();
  });

  it('closes roads tagged closed to the public as far as they lead, and no others', () => {
    const closed = { access: 'no' };
    const net = network([
      taxiway,
      street,
      // Off the taxiway, then away along the stands, and out through a gate to the street.
      service(
        [
          [0.5, 0.3],
          [0.3, 0.3],
        ],
        { ...closed, name: 'crossing' },
      ),
      service(
        [
          [0.3, 0.3],
          [0.3, 0.9],
        ],
        { ...closed, name: 'stands' },
      ),
      // Closed too, but a driveway off the street, not a road of the airfield.
      service(
        [
          [0.1, 0.9],
          [0.1, 0.8],
        ],
        { access: 'private', name: 'driveway' },
      ),
      // The terminal's own loop is open to anyone.
      service(
        [
          [0.2, 0.9],
          [0.2, 0.7],
          [0.15, 0.7],
          [0.15, 0.9],
        ],
        { name: 'terminal' },
      ),
    ]);
    expect(Object.keys(roads(net)).sort()).toEqual(['driveway', 'street', 'terminal']);
  });

  it('closes what only an airfield tunnel or a closed road of its own leads to', () => {
    const net = network([
      taxiway,
      street,
      // Off the taxiway, through a tunnel, and on: no public road at any end of it.
      service([
        [0.5, 0.2],
        [0.4, 0.2],
      ]),
      service(
        [
          [0.4, 0.2],
          [0.3, 0.2],
        ],
        { tunnel: true },
      ),
      service([
        [0.3, 0.2],
        [0.2, 0.2],
      ]),
      // A closed perimeter road between two tiles that cut it.
      service(
        [
          [0.8, 0],
          [1, 0.2],
        ],
        { access: 'private' },
      ),
    ]);
    expect(Object.keys(roads(net))).toEqual(['street']);
  });

  it('leaves public roads, bridges and tunnels alone where they meet a taxiway', () => {
    const across = (v: number, extra: Partial<TerrainTransportationFeature>) =>
      streetFeature([0.1, v], [0.9, v], extra);
    const net = network([
      taxiway,
      across(0.2, { class: 'major_road', subclass: 'primary', name: 'at grade' }),
      across(0.4, { subclass: 'residential', name: 'residential' }),
      across(0.6, { subclass: 'service', tunnel: true, name: 'tunnel' }),
      across(0.8, { subclass: 'service', bridge: true, layer: 1, name: 'bridge' }),
    ]);
    for (const metres of Object.values(roads(net))) expect(metres).toBeCloseTo(800, 0);
    expect(Object.keys(roads(net))).toHaveLength(4);

    // A taxiway on a bridge clears the road beneath it.
    const under = network([
      { ...taxiway, bridge: true, layer: 1 },
      across(0.5, { subclass: 'service', name: 'under' }),
    ]);
    expect(roads(under).under).toBeCloseTo(800, 0);
  });

  it('keeps clear of a runway by its strip, and changes nothing with neither in the tile', () => {
    const runway = streetFeature([0.5, 0], [0.5, 1], {
      class: 'aeroway',
      subclass: 'runway',
      width: 61,
    });
    const beside = (u: number) => streetFeature([u, 0], [u, 1], { subclass: 'service' });
    expect(roads(network([runway, beside(0.6)]))).toEqual({});
    expect(roads(network([runway, beside(0.7)]))['']).toBeCloseTo(1000, 0);
    expect(roads(network([beside(0.5)]))['']).toBeCloseTo(1000, 0);
  });

  it('still finds an airside road for a host asking for the nearest one', () => {
    const net = network([
      taxiway,
      service([
        [0.47, 0.2],
        [0.47, 0.6],
      ]),
    ]);
    expect(net.airsideRoadAt(465, 400, 10)).toMatchObject({ x: 470, z: 400, distance: 5, dz: 1 });
    expect(net.airsideRoadAt(465, 400, 10)?.y).toBeCloseTo(7.32);
    expect(net.airsideRoadAt(465, 400, 4)).toBeUndefined();
    net.unregisterTile('airfield:0');
    expect(net.airsideRoadAt(465, 400, 10)).toBeUndefined();
  });
});
