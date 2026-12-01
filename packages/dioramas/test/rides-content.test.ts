import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SceneManifest, Vec3 } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createDioramaVisual } from '../src/client/visual';
import type { DioramaBounds, DioramaDefinition, DioramaInstance, DioramaPose } from '../src/types';

// The shipped rides a host's walker can board (content/dioramas/generate-rides.mjs): their seats
// must come round to where a walker stands, and their exits must land on the decks.
const content = join(dirname(fileURLToPath(import.meta.url)), '../../../content/dioramas');
const load = (name: string): DioramaDefinition => ({
  scene: JSON.parse(readFileSync(join(content, name, 'scene.json'), 'utf8')) as SceneManifest,
  bounds: JSON.parse(readFileSync(join(content, name, 'bounds.json'), 'utf8')) as DioramaBounds,
});
const place = (pose: DioramaPose, local: Vec3): THREE.Vector3 =>
  new THREE.Vector3(...local)
    .applyQuaternion(new THREE.Quaternion(...pose.rotation))
    .add(new THREE.Vector3(...pose.position));

async function play(name: string): Promise<DioramaInstance> {
  const definition = load(name);
  return createDioramaVisual(
    definition,
    { id: name, position: [0, 0, 0], load: async () => definition },
    { root: new THREE.Group() },
  );
}

describe('shipped rides', () => {
  it("brings every gondola's door to the loading deck at the bottom of the wheel's turn", {
    timeout: 60_000,
  }, async () => {
    const wheel = await play('ferris-wheel');
    const mounts = wheel.mounts?.() ?? [];
    expect(mounts).toHaveLength(12);
    expect(mounts.every((mount) => mount.title === 'Ferris wheel')).toBe(true);
    expect(mounts.every((mount) => mount.seats.filter((seat) => !seat.occupied).length === 2)).toBe(
      true,
    );
    // Over one turn (48 s at 30 ticks), the lowest each door comes is the deck's top (0.24 m),
    // beside the bottom of the turn, on the deck's side.
    const lowest = new Map<string, THREE.Vector3>();
    for (let tick = 0; tick < 48 * 30; tick += 3) {
      wheel.update(3 / 30);
      for (const mount of mounts) {
        const pose = wheel.pose?.(mount.entity);
        if (!pose) continue;
        const door = place(pose, mount.exits[0] as Vec3);
        const best = lowest.get(mount.entity);
        if (!best || door.y < best.y) lowest.set(mount.entity, door);
      }
    }
    for (const door of lowest.values()) {
      expect(door.y).toBeGreaterThan(-0.2);
      expect(door.y).toBeLessThan(0.6);
      expect(Math.abs(door.x)).toBeLessThan(1);
      expect(door.z).toBeGreaterThan(1.2);
      expect(door.z).toBeLessThan(3.8);
    }
    wheel.dispose();
  });

  it("seats riders on the carousel's riderless horses, boarded from the deck", {
    timeout: 30_000,
  }, async () => {
    const carousel = await play('carousel');
    const mounts = carousel.mounts?.() ?? [];
    expect(mounts).toHaveLength(6);
    expect(mounts.every((mount) => mount.title === 'Carousel')).toBe(true);
    for (let tick = 0; tick < 60; tick++) carousel.update(1 / 30);
    for (const mount of mounts) {
      const pose = carousel.pose?.(mount.entity);
      if (!pose) throw new Error(`no pose for ${mount.entity}`);
      const door = place(pose, mount.exits[0] as Vec3);
      // On the deck (radius 7, top 0.65), out beside the horse.
      expect(Math.hypot(door.x, door.z)).toBeGreaterThan(5.5);
      expect(Math.hypot(door.x, door.z)).toBeLessThan(7);
      expect(Math.abs(door.y - 0.65)).toBeLessThan(0.35);
    }
    carousel.dispose();
  });
});

describe('the Seattle Great Wheel stand-in', () => {
  it("brings every gondola's door to the boarding platform at the bottom of the turn", {
    timeout: 120_000,
  }, async () => {
    const wheel = await play('great-wheel');
    const mounts = wheel.mounts?.() ?? [];
    expect(mounts).toHaveLength(42);
    expect(
      mounts.every((mount) => mount.title === 'Seattle Great Wheel' && mount.seats.length === 4),
    ).toBe(true);
    // Over one turn (two minutes), the lowest each door comes is level with the platform's top
    // (0.95 m), on the platform's side (+Z, 1 to 6.4 m), within its width.
    const lowest = new Map<string, THREE.Vector3>();
    for (let tick = 0; tick < 120 * 30; tick += 6) {
      wheel.update(6 / 30);
      for (const mount of mounts) {
        const pose = wheel.pose?.(mount.entity);
        if (!pose) continue;
        const door = place(pose, mount.exits[0] as Vec3);
        const best = lowest.get(mount.entity);
        if (!best || door.y < best.y) lowest.set(mount.entity, door);
      }
    }
    expect(lowest.size).toBe(42);
    for (const door of lowest.values()) {
      expect(Math.abs(door.y - 0.95)).toBeLessThan(0.3);
      expect(Math.abs(door.x)).toBeLessThan(4.5);
      expect(door.z).toBeGreaterThan(1);
      expect(door.z).toBeLessThan(6.4);
    }
    wheel.dispose();
  });
});

describe('the dioramas pack', () => {
  it('provides every scene of the project (a scene it does not list is no ref)', () => {
    const project = JSON.parse(readFileSync(join(content, 'project.json'), 'utf8')) as {
      scenes: Record<string, string>;
    };
    const pack = JSON.parse(readFileSync(join(content, 'molen-pack.source.json'), 'utf8')) as {
      provides: { scenes: string[]; 'diorama-bounds': string[] };
    };
    for (const name of Object.keys(project.scenes)) {
      expect(pack.provides.scenes).toContain(`dist/${name}/scene.json`);
      expect(pack.provides['diorama-bounds']).toContain(`dist/${name}/bounds.json`);
    }
  });
});
