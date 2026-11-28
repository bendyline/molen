import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { EarthParachute } from '../src/client/parachute';

const LEVEL: [number, number, number, number] = [0, 0, 0, 1];
const NEUTRAL = { forward: 0, right: 0, flare: false };

/** A parachute over flat ground at `ground` (undefined: not streamed yet). */
function setup(ground: () => number | undefined = () => 12) {
  const root = new THREE.Group();
  const chute = new EarthParachute(root, { groundHeight: () => ground() });
  return { root, chute };
}

/** Step until touchdown or `seconds` run out; the landing feet, if it landed. */
function descend(chute: EarthParachute, seconds: number, controls = NEUTRAL) {
  for (let t = 0; t < seconds; t += 1 / 30) {
    const landed = chute.update(1 / 30, controls);
    if (landed !== undefined) return landed;
  }
  return undefined;
}

describe('earth parachute', () => {
  it('fires the seat, opens the canopy and lands softly on the ground', () => {
    const { root, chute } = setup();
    chute.eject({ position: [0, 400, 0], velocity: [0, 0, 80], rotation: LEVEL });
    expect(chute.status()?.phase).toBe('seat');
    expect(root.children).toContain(chute.object);
    expect(chute.object.visible).toBe(true);
    descend(chute, 3);
    const open = chute.status();
    expect(open?.phase).toBe('canopy');
    // Under the canopy: a slow glide and sink, far from the airframe's speed.
    descend(chute, 6);
    const gliding = chute.status();
    expect(gliding?.opening).toBe(false);
    expect(gliding?.groundSpeed).toBeLessThan(15);
    expect(gliding?.sinkRate).toBeLessThan(8);
    const landed = descend(chute, 200);
    expect(landed?.[1]).toBeCloseTo(12.02);
    expect(chute.phase).toBe('landed');
    expect(chute.active).toBe(false);
    expect(chute.status()).toBeUndefined();
    expect(chute.landingSpeed).toBeLessThan(7);
    chute.dispose();
    expect(root.children).not.toContain(chute.object);
  });

  it('holds until the ground below has streamed', () => {
    let ground: number | undefined;
    const { chute } = setup(() => ground);
    chute.eject({ position: [0, 300, 0], velocity: [0, 0, 0], rotation: LEVEL });
    const before = chute.position.y;
    expect(descend(chute, 2)).toBeUndefined();
    expect(chute.status()?.waitingForTerrain).toBe(true);
    expect(chute.position.y).toBe(before);
    ground = 12;
    expect(descend(chute, 200)?.[1]).toBeCloseTo(12.02);
    chute.dispose();
  });

  it('turns with the toggles and reports a compass heading', () => {
    const { chute } = setup();
    // Flying north (-Z): compass 0.
    chute.eject({ position: [0, 800, 0], velocity: [0, 0, -60], rotation: [0, 1, 0, 0] });
    descend(chute, 4);
    const north = chute.status()?.heading ?? NaN;
    expect(Math.min(north, Math.PI * 2 - north)).toBeLessThan(0.05);
    // A right toggle turns clockwise: east of north.
    descend(chute, 2, { forward: 0, right: 1, flare: false });
    const turned = chute.status()?.heading ?? NaN;
    expect(turned).toBeGreaterThan(0.3);
    expect(turned).toBeLessThan(Math.PI);
    chute.dispose();
  });
});
