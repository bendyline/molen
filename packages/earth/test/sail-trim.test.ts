import { describe, expect, it } from 'vitest';
import {
  earthPrevailingMeanWind,
  earthPrevailingWind,
  SailTrimmer,
  sailTrimTarget,
} from '../src/client/sail-trim';

const DEG = Math.PI / 180;
/** Air blowing from compass bearing `from` (degrees) at `speed`, as [x east, z south]. */
const wind = (from: number, speed: number): [number, number] => [
  -Math.sin(from * DEG) * speed,
  Math.cos(from * DEG) * speed,
];
/** A boat heading compass `heading` (degrees) at `speed`: its kernel yaw and velocity. */
const boat = (heading: number, speed = 0) => ({
  yaw: Math.PI - heading * DEG,
  velocity: [Math.sin(heading * DEG) * speed, -Math.cos(heading * DEG) * speed] as [number, number],
});

describe('sail trim', () => {
  it('eases the boom with the point of sail, to leeward, full in a fresh breeze', () => {
    // Heading north, wind from the east (the starboard beam): sails to port.
    const { yaw, velocity } = boat(0);
    const beam = sailTrimTarget(wind(90, 7), velocity, yaw);
    expect(beam.apparentAngle).toBeCloseTo(-Math.PI / 2, 5);
    expect(beam.side).toBe(1);
    expect(beam.main / DEG).toBeCloseTo(39, 0);
    expect(beam.jib).toBeLessThan(beam.main);
    expect(beam.state).toBe('full');
    // Wind from the west (the port beam): the same trim on the other side.
    const other = sailTrimTarget(wind(270, 7), velocity, yaw);
    expect(other.side).toBe(-1);
    expect(other.apparentAngle).toBeCloseTo(Math.PI / 2, 5);
    expect(other.main).toBeCloseTo(beam.main, 6);
    // Close-hauled the boom is in; on a run it is out against its stop.
    const close = sailTrimTarget(wind(45, 7), velocity, yaw);
    const run = sailTrimTarget(wind(180, 7), velocity, yaw);
    expect(close.main).toBeLessThan(beam.main);
    expect(close.state).not.toBe('luffing');
    expect(run.main / DEG).toBeCloseTo(75, 3);
    // Dead downwind the main blankets the jib, which collapses and flogs.
    expect(run.jibFullness).toBeLessThan(run.mainFullness * 0.5);
    expect(run.jibFlog).toBeGreaterThan(0.3);
    // A light air draws, but not full.
    expect(sailTrimTarget(wind(90, 2.5), velocity, yaw).state).toBe('drawing');
  });

  it('luffs head to wind, hangs slack with no wind over the deck, and reads the apparent wind', () => {
    const still = boat(0);
    const irons = sailTrimTarget(wind(0, 7), still.velocity, still.yaw);
    expect(irons.state).toBe('luffing');
    expect(irons.mainFlog).toBeGreaterThan(0.9);
    expect(irons.mainFullness).toBeLessThan(0.3);
    expect(irons.main / DEG).toBeCloseTo(4, 3);
    expect(sailTrimTarget([0, 0], still.velocity, still.yaw).state).toBe('slack');
    // Running before a breeze at its own speed: no wind over the deck.
    const running = boat(0, 4);
    expect(sailTrimTarget(wind(180, 4), running.velocity, running.yaw).state).toBe('slack');
    // Under way across a beam wind as fast as the wind, the apparent wind comes from 45° ahead.
    const reaching = boat(0, 5);
    const ahead = sailTrimTarget(wind(90, 5), reaching.velocity, reaching.yaw);
    expect(ahead.apparentAngle / DEG).toBeCloseTo(-45, 3);
    expect(ahead.apparentSpeed).toBeCloseTo(5 * Math.SQRT2, 5);
    // Motoring in a calm, the boat's own headwind luffs the sails.
    expect(sailTrimTarget([0, 0], reaching.velocity, reaching.yaw).state).toBe('luffing');
  });

  it('swings the rig across at a sailor’s pace, the belly passing through flat', () => {
    const { yaw, velocity } = boat(0);
    const port = sailTrimTarget(wind(90, 7), velocity, yaw);
    const starboard = sailTrimTarget(wind(270, 7), velocity, yaw);
    const trimmer = new SailTrimmer();
    // A boat first seen sailing is already trimmed.
    const first = trimmer.update(port, 0, 0);
    expect(first.main).toBeCloseTo(port.main, 6);
    expect(first.mainCamber).toBeCloseTo(port.mainFullness, 6);
    // A gybe: the boom swings no faster than 1.4 rad/s, and the cloth empties and refills.
    let previous = first;
    let flattest = Infinity;
    for (let t = 1; t <= 120; t++) {
      const pose = trimmer.update(starboard, 1 / 30, t / 30);
      expect(Math.abs(pose.main - previous.main)).toBeLessThanOrEqual(1.4 / 30 + 1e-9);
      flattest = Math.min(flattest, Math.abs(pose.mainCamber));
      previous = pose;
    }
    expect(previous.main).toBeCloseTo(-starboard.main, 6);
    expect(previous.mainCamber).toBeCloseTo(-starboard.mainFullness, 2);
    expect(flattest).toBeLessThan(0.1);
    // Furled: the boom comes back to the centerline.
    for (let t = 0; t < 60; t++) previous = trimmer.update(undefined, 1 / 30, 5 + t / 30);
    expect(previous.main).toBe(0);
  });

  it('blows the prevailing winds by latitude: trades, westerlies and polar easterlies', () => {
    const from = (v: readonly number[]): number =>
      ((Math.atan2(-(v[0] ?? 0), v[2] ?? 0) / DEG + 360) % 360) as number;
    const near = (a: number, b: number): number => Math.abs(((a - b + 540) % 360) - 180);
    // Each within the slow veer (±17°) of its band's mean bearing.
    for (const t of [0, 100, 1000]) {
      expect(near(from(earthPrevailingWind(15, t)), 60)).toBeLessThan(18);
      expect(near(from(earthPrevailingWind(-15, t)), 120)).toBeLessThan(18);
      expect(near(from(earthPrevailingWind(47.6, t)), 250)).toBeLessThan(18);
      expect(near(from(earthPrevailingWind(-40, t)), 290)).toBeLessThan(18);
      expect(near(from(earthPrevailingWind(70, t)), 80)).toBeLessThan(18);
      const speed = Math.hypot(...earthPrevailingWind(47.6, t));
      expect(speed).toBeGreaterThan(5.5);
      expect(speed).toBeLessThan(8.5);
      expect(earthPrevailingWind(47.6, t)[1]).toBe(0);
    }
    // The mean, a weather's wind, holds its band's bearing and speed exactly.
    expect(near(from(earthPrevailingMeanWind(47.6)), 250)).toBeLessThan(1e-9);
    expect(near(from(earthPrevailingMeanWind(-15)), 120)).toBeLessThan(1e-9);
    expect(Math.hypot(...earthPrevailingMeanWind(47.6))).toBeCloseTo(7, 12);
  });
});
