import { describe, expect, it } from 'vitest';
import {
  carryOn,
  type EarthObserverPose,
  OBSERVER_CLEARANCE_M,
  OBSERVER_CUT_M,
  OBSERVER_EXTRAPOLATE_S,
  type ObserverEnvironment,
  type ObserverFrame,
  ObserverRig,
  observerForward,
  observerRotation,
} from '../src/client/observer';

/** A flat metric frame around 47.5° N: 1° of latitude is 111.2 km, +Z south. */
const ORIGIN = { latitude: 47.5, longitude: -122.3 };
const M_PER_DEG = 111_195;
function flat(ground = 20): ObserverEnvironment {
  return {
    toWorld: (latitude, longitude) => [
      (longitude - ORIGIN.longitude) * M_PER_DEG * Math.cos((ORIGIN.latitude * Math.PI) / 180),
      -(latitude - ORIGIN.latitude) * M_PER_DEG,
    ],
    groundHeight: () => ground,
  };
}

const pose = (over: Partial<EarthObserverPose> = {}): EarthObserverPose => ({
  ...ORIGIN,
  altitude: 300,
  heading: 0,
  ...over,
});

/** The rig's frame, which these tests expect it to give. */
function shot(rig: ObserverRig, dt: number, now: number, env: ObserverEnvironment): ObserverFrame {
  const frame = rig.frame(dt, now, env);
  if (frame === undefined) throw new Error('the observer gave no frame');
  return frame;
}

/** A quaternion [x, y, z, w] applied to a vector. */
function rotate(
  q: [number, number, number, number],
  v: [number, number, number],
): [number, number, number] {
  const [x, y, z, w] = q;
  const [vx, vy, vz] = v;
  const ix = w * vx + y * vz - z * vy;
  const iy = w * vy + z * vx - x * vz;
  const iz = w * vz + x * vy - y * vx;
  const iw = -x * vx - y * vy - z * vz;
  return [
    ix * w + iw * -x + iy * -z - iz * -y,
    iy * w + iw * -y + iz * -x - ix * -z,
    iz * w + iw * -z + ix * -y - iy * -x,
  ];
}

describe('observer camera', () => {
  it('stands at the fed height over the ground, facing the fed heading', () => {
    const rig = new ObserverRig();
    rig.set(pose({ heading: Math.PI / 2 }), 0);
    const frame = shot(rig, 0.016, 0, flat(20));
    expect(frame.cut).toBe(true);
    expect(frame.position[1]).toBeCloseTo(320);
    // East is +X.
    expect(frame.direction[0]).toBeCloseTo(1);
    expect(frame.direction[2]).toBeCloseTo(0);
    expect(frame.rotation).toBeUndefined();
  });

  it('takes a sea-level altitude as it is, but never below the ground', () => {
    const rig = new ObserverRig();
    rig.set(pose({ altitude: 1_000, datum: 'sea' }), 0);
    expect(shot(rig, 0.016, 0, flat(20)).position[1]).toBeCloseTo(1_000);
    rig.set(pose({ altitude: 5, datum: 'sea' }), 100);
    expect(shot(rig, 5, 100, flat(20)).position[1]).toBeCloseTo(20 + OBSERVER_CLEARANCE_M);
  });

  it('carries the camera on between feeds, and no further than the limit', () => {
    const north = pose({ heading: 0, speed: 100, verticalSpeed: 5 });
    const later = carryOn(north, 1);
    expect((later.latitude - north.latitude) * M_PER_DEG).toBeCloseTo(100, 0);
    expect(later.altitude).toBeCloseTo(305);
    const stale = carryOn(north, 60);
    expect((stale.latitude - north.latitude) * M_PER_DEG).toBeCloseTo(
      100 * OBSERVER_EXTRAPOLATE_S,
      0,
    );
  });

  it('eases a nearby feed in, and cuts to a far one', () => {
    const rig = new ObserverRig();
    const env = flat(0);
    rig.set(pose(), 0);
    const first = shot(rig, 0.016, 0, env);
    // A feed 200 m north: the camera moves part of the way this frame.
    rig.set(pose({ latitude: ORIGIN.latitude + 200 / M_PER_DEG }), 1_000);
    const eased = shot(rig, 0.05, 1_000, env);
    expect(eased.cut).toBe(false);
    const moved = first.position[2] - eased.position[2];
    expect(moved).toBeGreaterThan(0);
    expect(moved).toBeLessThan(200);
    // Settled after a few seconds.
    let settled = eased;
    for (let t = 1_050; t < 4_000; t += 50) settled = shot(rig, 0.05, t, env);
    expect(first.position[2] - settled.position[2]).toBeCloseTo(200, 0);
    // A feed far away is a cut.
    rig.set(pose({ latitude: ORIGIN.latitude + (OBSERVER_CUT_M * 2) / M_PER_DEG }), 5_000);
    expect(shot(rig, 0.05, 5_000, env).cut).toBe(true);
  });

  it('turns the head with a drag, and recentres', () => {
    const rig = new ObserverRig();
    rig.set(pose({ heading: 0 }), 0);
    // Dragging the scene left turns the view right (east).
    rig.drag(-Math.PI / 2 / 0.003, 0);
    const turned = shot(rig, 0.016, 0, flat());
    expect(turned.direction[0]).toBeCloseTo(1);
    expect(rig.looking).toBe(true);
    rig.recenter();
    const back = shot(rig, 0.016, 16, flat());
    expect(back.direction[2]).toBeCloseTo(-1);
    expect(rig.looking).toBe(false);
  });

  it('banks the camera with the roll: right side down for a right bank', () => {
    const forward = observerForward(0, 0);
    const q = observerRotation(forward, 0.4);
    const right = rotate(q, [1, 0, 0]);
    const ahead = rotate(q, [0, 0, -1]);
    expect(right[1]).toBeLessThan(0);
    expect(ahead[2]).toBeCloseTo(-1);
    // Unbanked, the rotation looks along `forward` with +X east.
    const level = observerRotation(forward, 0);
    expect(rotate(level, [1, 0, 0])[0]).toBeCloseTo(1);
    expect(rotate(level, [0, 1, 0])[1]).toBeCloseTo(1);
  });

  it('refuses a pose that is not a place', () => {
    const rig = new ObserverRig();
    expect(rig.set(pose({ latitude: Number.NaN }), 0)).toBe(false);
    expect(rig.pose()).toBeUndefined();
    expect(rig.frame(0.016, 0, flat())).toBeUndefined();
  });
});
