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

  it("hangs the viewer's figure from the risers by its hands, feet at its position", () => {
    for (const figure of [{ preset: 'human.adult', height: 1.95 }, { preset: 'human.child' }]) {
      const { chute } = setup();
      chute.setFigure(figure);
      expect(chute.hasFigure).toBe(true);
      chute.eject({ position: [0, 600, 0], velocity: [0, 0, 40], rotation: LEVEL });
      descend(chute, 6);
      expect(chute.status()?.opening).toBe(false);
      chute.object.updateMatrixWorld(true);
      const bones = new Map<string, THREE.Vector3>();
      let lines: THREE.LineSegments | undefined;
      let standIn = 0;
      chute.object.traverseVisible((object) => {
        if (object instanceof THREE.Bone)
          bones.set(object.name, object.getWorldPosition(new THREE.Vector3()));
        else if (object instanceof THREE.LineSegments) lines = object;
        else if (object instanceof THREE.Mesh && !(object instanceof THREE.SkinnedMesh)) {
          // Canopy cells sit metres above the pilot and the seat falls far below: anything
          // around the pilot's body is the stand-in.
          const at = object.getWorldPosition(new THREE.Vector3()).sub(chute.position);
          if (Math.abs(at.y - 1) < 1.5 && Math.hypot(at.x, at.z) < 1.5) standIn++;
        }
      });
      expect(standIn).toBe(0);
      // Where the lines meet the risers: the low end of every line.
      const position = lines?.geometry.getAttribute('position');
      if (lines === undefined || position === undefined) throw new Error('No lines');
      const ends: THREE.Vector3[] = [];
      for (let i = 0; i < position.count; i += 2)
        ends.push(
          new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(lines.matrixWorld),
        );
      const bone = (name: string): THREE.Vector3 => {
        const at = bones.get(name);
        if (at === undefined) throw new Error(`No ${name} bone`);
        return at;
      };
      for (const hand of ['hand.l', 'hand.r']) {
        const wrist = bone(hand);
        // In the fist, just past the wrist, above the head.
        expect(Math.min(...ends.map((end) => end.distanceTo(wrist)))).toBeLessThan(0.12);
        expect(wrist.y).toBeGreaterThan(bone('head').y);
      }
      for (const foot of ['foot.l', 'foot.r'])
        expect(bone(foot).y - chute.position.y).toBeCloseTo(0.08, 1);
      chute.dispose();
    }
  });

  it('keeps the suited stand-in for no figure, an animal or an invalid one', () => {
    const { chute } = setup();
    chute.setFigure({ preset: 'human.adult' });
    expect(chute.hasFigure).toBe(true);
    for (const figure of [undefined, { preset: 'horse' }, { preset: 'nobody' }]) {
      chute.setFigure(figure as Parameters<EarthParachute['setFigure']>[0]);
      expect(chute.hasFigure).toBe(false);
    }
    chute.eject({ position: [0, 400, 0], velocity: [0, 0, 0], rotation: LEVEL });
    descend(chute, 4);
    let skinned = 0;
    chute.object.traverse((object) => {
      if (object instanceof THREE.SkinnedMesh) skinned++;
    });
    expect(skinned).toBe(0);
    chute.dispose();
  });
});
