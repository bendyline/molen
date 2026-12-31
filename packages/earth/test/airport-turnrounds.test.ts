import { describe, expect, it, vi } from 'vitest';
import type { EarthParkedAircraft } from '../src/client/airport-population';
import { EarthAirportTurnrounds, turnroundScene } from '../src/client/airport-turnrounds';

const M = 111_195;
const parked = (id: string, patch: Partial<EarthParkedAircraft> = {}): EarthParkedAircraft => ({
  id,
  airport: 'TEST',
  mapped: true,
  aircraft: 'narrowbody',
  turnround: 'airside-turnaround',
  latitude: 0,
  longitude: 0,
  heading: 0,
  length: 40,
  span: 36,
  radius: 30,
  ...patch,
});
const east = (s: { longitude: number }): number => s.longitude * M;
const north = (s: { latitude: number }): number => s.latitude * M;

describe('turnaround scenes', () => {
  it('lays the scene out from the nose, on the aircraft’s right', () => {
    // Facing north with its middle at the origin, the nose is 20 m north.
    const up = turnroundScene(parked('a'));
    if (!up) throw new Error('No scene');
    expect(up.ref).toBe('airside-turnaround');
    expect(east(up)).toBeCloseTo(10, 3);
    expect(north(up)).toBeCloseTo(11, 3);
    // The scene's +Z is the way the aircraft faces: north, half a turn from the south of yaw 0.
    expect(Math.abs(up.yaw ?? 0)).toBeCloseTo(Math.PI, 6);
    // Facing east, its right is south.
    const right = turnroundScene(parked('b', { heading: Math.PI / 2 }));
    if (!right) throw new Error('No scene');
    expect(east(right)).toBeCloseTo(11, 3);
    expect(north(right)).toBeCloseTo(-10, 3);
    expect(right.yaw).toBeCloseTo(Math.PI / 2, 6);
    const { turnround: _, ...still } = parked('c');
    expect(turnroundScene(still)).toBeUndefined();
    expect(turnroundScene(parked('d', { turnround: 'no-such-scene' }))).toBeUndefined();
  });

  it('follows the aircraft on show, the nearest few, and takes its scenes with it', () => {
    const add = vi.fn();
    const remove = vi.fn();
    const turnrounds = new EarthAirportTurnrounds({ add, remove }, 2);
    const ids = (): string[] => add.mock.calls.map(([scene]) => scene.id);
    turnrounds.set([parked('a'), parked('b'), parked('c')]);
    expect(ids()).toEqual(['turnround:a', 'turnround:b']);
    // The same again changes nothing.
    turnrounds.set([parked('a'), parked('b'), parked('c')]);
    expect(add).toHaveBeenCalledTimes(2);
    expect(remove).not.toHaveBeenCalled();
    turnrounds.set([parked('b'), parked('c')]);
    expect(remove.mock.calls).toEqual([['turnround:a']]);
    expect(ids()).toEqual(['turnround:a', 'turnround:b', 'turnround:c']);
    turnrounds.dispose();
    expect(remove).toHaveBeenCalledTimes(3);
  });
});
