import { describe, expect, it } from 'vitest';
import { ChaseMotion, vehicleCameraPose } from '../src/vehicles';

const spec = { driverEye: [0.4, 1.17, 0.2] as [number, number, number], length: 4.2 };
const still = { pos: [0, 0, 0] as [number, number, number], rot: [0, 0, 0, 1] as const };
const pose = (options: Partial<Parameters<typeof vehicleCameraPose>[2]> = {}) =>
  vehicleCameraPose({ pos: still.pos, rot: [...still.rot] }, spec, { view: 'chase', ...options });

describe('the chase camera behind a driven car', () => {
  it('stands exactly where it always does while the car drives steadily', () => {
    const motion = new ChaseMotion();
    for (let i = 0; i < 120; i++) motion.update({ speed: 20, lateralSpeed: 0.2 }, 1 / 60);
    expect(motion.pose).toEqual({ swing: 0, back: 0 });
    expect(pose({ chase: motion.pose, road: [0, 0, 0, 1] })).toEqual(pose());
  });

  it('swings toward the way a sliding car goes, so the car shows its side', () => {
    const motion = new ChaseMotion();
    // Its tail out to the right, going left of where it points (+X is the left of +Z).
    for (let i = 0; i < 120; i++) motion.update({ speed: 14, lateralSpeed: 8 }, 1 / 60);
    expect(motion.pose.swing).toBeGreaterThan(0.2);
    expect(motion.pose.swing).toBeLessThan(Math.atan2(8, 14));
    const swung = pose({ chase: motion.pose });
    expect(swung.position[0]).toBeLessThan(-1);
    expect(swung.lookAt[0]).toBeGreaterThan(0);
    // The other way about, and no faster than the eye can follow.
    const other = new ChaseMotion();
    let most = 0;
    for (let i = 0; i < 120; i++) {
      const before = other.pose.swing;
      other.update({ speed: 14, lateralSpeed: -8 }, 1 / 60);
      most = Math.max(most, Math.abs(other.pose.swing - before) * 60);
    }
    expect(other.pose.swing).toBeCloseTo(-motion.pose.swing, 6);
    expect(most).toBeLessThan(2);
  });

  it('falls back as the car pulls away and closes up on it as it brakes', () => {
    const motion = new ChaseMotion();
    // A second of pulling away at 8 m/s², and one of braking at 10.
    for (let i = 1; i <= 60; i++) motion.update({ speed: 5 + (8 * i) / 60 }, 1 / 60);
    const away = motion.pose.back;
    expect(away).toBeGreaterThan(0.2);
    expect(pose({ chase: motion.pose }).position[2]).toBeLessThan(pose().position[2]);
    for (let i = 1; i <= 60; i++) motion.update({ speed: 13 - (10 * i) / 60 }, 1 / 60);
    expect(motion.pose.back).toBeLessThan(-0.3);
    motion.reset();
    expect(motion.pose).toEqual({ swing: 0, back: 0 });
  });

  it('comes to the same place at any frame rate, and holds through a long frame', () => {
    const swing = (hz: number): number => {
      const motion = new ChaseMotion();
      for (let i = 0; i < hz * 0.5; i++) motion.update({ speed: 14, lateralSpeed: 6 }, 1 / hz);
      return motion.pose.swing;
    };
    expect(swing(20)).toBeCloseTo(swing(120), 2);
    const motion = new ChaseMotion();
    motion.update({ speed: 14, lateralSpeed: 6 }, 5);
    expect(Math.abs(motion.pose.swing)).toBeLessThan(0.62);
    motion.update({ speed: Number.NaN, lateralSpeed: Number.NaN }, 1 / 60);
    expect(Number.isFinite(motion.pose.swing + motion.pose.back)).toBe(true);
  });

  it('ignores the sideways speed of a car backing up or barely rolling', () => {
    const motion = new ChaseMotion();
    for (let i = 0; i < 60; i++) motion.update({ speed: -3, lateralSpeed: 2 }, 1 / 60);
    expect(motion.pose.swing).toBe(0);
    for (let i = 0; i < 60; i++) motion.update({ speed: 1, lateralSpeed: 1 }, 1 / 60);
    expect(motion.pose.swing).toBe(0);
  });

  it('stands on the road, not on the body: a diving nose is seen, not followed', () => {
    const dive = Math.sin(0.03);
    const body = { pos: still.pos, rot: [dive, 0, 0, Math.cos(0.03)] as const };
    const seen = vehicleCameraPose({ pos: body.pos, rot: [...body.rot] }, spec, {
      view: 'chase',
      road: [0, 0, 0, 1],
    });
    expect(seen).toEqual(pose());
    // From the driver's seat the head goes with the car whatever the road does.
    const seat = (road?: readonly [number, number, number, number]) =>
      vehicleCameraPose({ pos: body.pos, rot: [...body.rot] }, spec, {
        view: 'cockpit',
        chase: { swing: 0.5, back: 0.5 },
        ...(road ? { road } : {}),
      });
    expect(seat([0, 0, 0, 1])).toEqual(
      vehicleCameraPose({ pos: body.pos, rot: [...body.rot] }, spec, { view: 'cockpit' }),
    );
  });
});
