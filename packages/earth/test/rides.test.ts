import type { DioramaMount, DioramaPose } from '@bendyline/molen-dioramas/client';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  type EarthRideFrame,
  type EarthRideScene,
  type EarthRideStatus,
  EarthRides,
  RIDE_EYE_HEIGHT,
  rideSeatId,
} from '../src/client/rides';

/**
 * A gondola going round a vertical circle (radius 10, hub 12 m up, so its floor passes 2 m over
 * the platform), upright as a wheel's gondolas hang. A platform 2 m high stands at the bottom of
 * the circle, so an exit only has a floor there; the ground elsewhere is at 0.
 */
function wheel() {
  const root = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.BoxGeometry(200, 2, 200));
  ground.position.set(0, -1, 0);
  root.add(ground);
  const platform = new THREE.Mesh(new THREE.BoxGeometry(6, 2, 6));
  platform.position.set(0, 1, 0);
  root.add(platform);
  root.updateMatrixWorld(true);
  let angle = 0;
  let playing = true;
  let pins = 0;
  const scriptRider = { seat: 'c' as string | undefined };
  const mount = (): DioramaMount => ({
    entity: 'gondola-0',
    title: 'Test wheel',
    seats: [
      { id: 'a', role: 'passenger', position: [-0.5, 0.5, 0], occupied: false },
      { id: 'b', role: 'passenger', position: [0.5, 0.5, 0], occupied: false },
      { id: 'c', role: 'passenger', position: [0, 0.5, 0.5], occupied: scriptRider.seat === 'c' },
    ],
    entries: [[0, 0, -1.6]],
    exits: [[0, 0, -1.6]],
    reach: 3,
  });
  const pose = (): DioramaPose => ({
    // At angle 0 the gondola is at the bottom of the circle, its floor 2 m up, level with the platform.
    position: [10 * Math.sin(angle), 12 - 10 * Math.cos(angle), 0],
    rotation: [0, 0, 0, 1],
  });
  const scene: EarthRideScene = {
    root,
    playing: () => (playing ? ['fair/scene'] : []),
    mounts: (id) => (id === 'fair/scene' && playing ? [mount()] : []),
    pose: (id, entity) =>
      id === 'fair/scene' && entity === 'gondola-0' && playing ? pose() : undefined,
    pin: () => {
      pins += 1;
      let released = false;
      return () => {
        if (!released) pins -= 1;
        released = true;
      };
    },
    groundHeight: () => 0,
  };
  return {
    scene,
    turn: (radians: number) => {
      angle = radians;
    },
    stop: () => {
      playing = false;
    },
    pins: () => pins,
    scriptRider,
  };
}

const platformFeet = { x: 0, y: 2, z: -1.6 };
const riding = (frame: EarthRideFrame | undefined) =>
  frame?.kind === 'riding' ? frame : undefined;

describe('EarthRides', () => {
  it('lists the seats of the rides playing, and offers a free one whose entry is in reach', () => {
    const ride = wheel();
    const rides = new EarthRides();
    rides.bind(ride.scene);
    const seats = rides.list(platformFeet);
    expect(seats.map((seat) => [seat.seat, seat.free, seat.inReach])).toEqual([
      ['a', true, true],
      ['b', true, true],
      ['c', false, true],
    ]);
    expect(seats[0]?.id).toBe(rideSeatId('fair/scene', 'gondola-0', 'a'));
    expect(rides.reach(platformFeet)?.seat).toBe('a');
    // At the top, the gondola's entry is 20 m over the walker's head.
    ride.turn(Math.PI);
    expect(rides.reach(platformFeet)).toBeUndefined();
    expect(rides.list(platformFeet)[0]?.inReach).toBe(false);
  });

  it('boards a seat, carries the eyes with it, and keeps its scene pinned while riding', () => {
    const ride = wheel();
    const changes: [string, EarthRideStatus | undefined][] = [];
    const rides = new EarthRides({ onChange: (status, change) => changes.push([change, status]) });
    rides.bind(ride.scene);
    expect(rides.board(platformFeet, [0, 3.7, -1.6])).toBe(true);
    expect(ride.pins()).toBe(1);
    expect(changes.map(([change]) => change)).toEqual(['boarded']);
    // A seat the walker holds is not free to anyone else.
    expect(rides.list(platformFeet).find((seat) => seat.seat === 'a')?.free).toBe(false);
    // The eyes start where the walker's were and settle in the seat.
    const first = riding(rides.update(0));
    expect(first?.eye).toEqual([0, 3.7, -1.6]);
    const settled = riding(rides.update(1));
    expect(settled?.blend).toBe(1);
    expect(settled?.seat).toEqual([-0.5, 2.5, 0]);
    expect(settled?.eye[1]).toBeCloseTo(2.5 + RIDE_EYE_HEIGHT);
    ride.turn(Math.PI / 2);
    const side = riding(rides.update(0.1));
    expect(side?.seat[0]).toBeCloseTo(9.5);
    expect(side?.seat[1]).toBeCloseTo(12.5);
    expect(rides.status()?.position[1]).toBeCloseTo(12.5);
  });

  it('gets off at the platform once an exit has a floor under it', () => {
    const ride = wheel();
    const reasons: (string | undefined)[] = [];
    const rides = new EarthRides({
      onChange: (_status, change, reason) => reasons.push(`${change}${reason ? `:${reason}` : ''}`),
    });
    rides.bind(ride.scene);
    rides.board(platformFeet, [0, 3.7, -1.6]);
    ride.turn(Math.PI / 2);
    rides.update(0.5);
    expect(rides.leave()).toBe(true);
    expect(rides.status()?.leaving).toBe(true);
    // Halfway up there is no floor under the exit: still riding.
    expect(rides.update(0.5)?.kind).toBe('riding');
    ride.turn(0);
    const off = rides.update(0.5);
    expect(off).toMatchObject({ kind: 'left', reason: 'exit' });
    expect(off?.kind === 'left' && off.feet?.[1]).toBeCloseTo(2);
    expect(rides.riding).toBe(false);
    expect(ride.pins()).toBe(0);
    expect(reasons).toEqual(['boarded', 'leaving', 'left:exit']);
    // The seat is free again.
    expect(rides.reach(platformFeet)?.seat).toBe('a');
  });

  it('gets off at once behind the shade on a second ask, where the walker boarded', () => {
    const ride = wheel();
    const shade = { style: { opacity: '', visibility: '' } } as unknown as HTMLElement;
    const rides = new EarthRides({ shade });
    rides.bind(ride.scene);
    rides.board(platformFeet, [0, 3.7, -1.6]);
    ride.turn(Math.PI);
    rides.update(0.1);
    rides.leave();
    rides.leave();
    expect(rides.update(0.1)?.kind).toBe('riding');
    expect(Number(shade.style.opacity)).toBeGreaterThan(0);
    const off = rides.update(0.5);
    // No feet: the walker is still where it boarded.
    expect(off).toEqual({ kind: 'left', reason: 'forced' });
    expect(shade.style.opacity).toBe('1.000');
    rides.update(1);
    expect(shade.style.visibility).toBe('hidden');
  });

  it('ends a ride whose scene went away, or a new scene', () => {
    const ride = wheel();
    const rides = new EarthRides();
    rides.bind(ride.scene);
    rides.board(platformFeet, [0, 3.7, -1.6]);
    ride.stop();
    expect(rides.update(0.1)).toEqual({ kind: 'left', reason: 'ended' });
    expect(ride.pins()).toBe(0);
    const again = wheel();
    rides.bind(again.scene);
    rides.board(platformFeet, [0, 3.7, -1.6]);
    rides.bind(undefined);
    expect(rides.riding).toBe(false);
    expect(again.pins()).toBe(0);
  });

  it("holds seats for the host's own riders and reports where they are", () => {
    const ride = wheel();
    const rides = new EarthRides();
    rides.bind(ride.scene);
    const id = rideSeatId('fair/scene', 'gondola-0', 'b');
    expect(rides.hold(id, 'friend')).toBe(true);
    expect(rides.hold(id, 'someone')).toBe(false);
    expect(rides.list(platformFeet).find((seat) => seat.id === id)?.free).toBe(false);
    ride.turn(Math.PI / 2);
    expect(rides.seatPose(id)?.seat[0]).toBeCloseTo(10.5);
    rides.release('friend');
    expect(rides.list(platformFeet).find((seat) => seat.id === id)?.free).toBe(true);
    // A seat id that does not parse names nothing.
    expect(rides.seatPose('nonsense')).toBeUndefined();
  });
});
