import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { EarthParkedAircraft } from '../src/client/airport-population';
import { EarthParkedAircraftLayer, parkedAircraftLivery } from '../src/client/parked-aircraft';

const parked = (index: number, patch: Partial<EarthParkedAircraft> = {}): EarthParkedAircraft => ({
  id: `stand:TEST:${index}`,
  airport: 'TEST',
  mapped: true,
  aircraft: 'narrowbody',
  latitude: index * 0.001,
  longitude: 0,
  heading: 0,
  length: 40,
  span: 36,
  radius: 30,
  ...patch,
});

describe('parked aircraft', () => {
  it('draws one shape at each stand whose ground has streamed, but not under a drawn aircraft', () => {
    const root = new THREE.Group();
    const layer = new EarthParkedAircraftLayer();
    const drawn = new Set<string>();
    let ground = (_x: number, _z: number): number | undefined => undefined;
    const update = () =>
      layer.update({
        root,
        toWorld: (latitude, longitude) => [longitude * 111_195, -latitude * 111_195],
        groundHeight: (x, z) => ground(x, z),
        viewer: { x: 0, z: 0 },
        drawn: (id) => drawn.has(id),
      });
    layer.set([parked(0), parked(1), parked(2)]);
    update();
    expect(layer.size).toBe(0);
    // Two of the three stands have ground.
    ground = (_x, z) => (z > -150 ? 10 : undefined);
    update();
    expect(layer.size).toBe(2);
    ground = () => 10;
    update();
    expect(layer.size).toBe(3);
    // One of them gets an aircraft of its own; when it leaves, the shape is back.
    drawn.add('stand:TEST:1');
    update();
    expect(layer.size).toBe(2);
    drawn.clear();
    update();
    expect(layer.size).toBe(3);
    layer.set([]);
    update();
    expect(layer.size).toBe(0);
    layer.update(undefined);
    expect(root.children).toEqual([]);
  });

  it('paints an airport mostly in its home carrier’s colors, the same on every visit', () => {
    const liveries = Array.from({ length: 200 }, (_, i) => parkedAircraftLivery(parked(i)));
    expect(Array.from({ length: 200 }, (_, i) => parkedAircraftLivery(parked(i)))).toEqual(
      liveries,
    );
    const counts = new Map<string, number>();
    for (const livery of liveries) counts.set(livery.join(), (counts.get(livery.join()) ?? 0) + 1);
    const most = Math.max(...counts.values());
    expect(most).toBeGreaterThan(80);
    expect(counts.size).toBeGreaterThan(5);
  });
});
