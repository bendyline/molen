import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SceneManifest } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createDioramaVisual } from '../src/client/visual';
import type { DioramaBounds, DioramaDefinition } from '../src/types';

// The shipped scenes of an airliner being turned round (content/dioramas/generate-airside.mjs),
// played through a whole loop: a host parks an aircraft in their frame, so the trains must keep off
// it, off the loader and off each other, and nothing may jump, at the loop's seam above all.
const content = join(dirname(fileURLToPath(import.meta.url)), '../../../content/dioramas');
const load = (name: string): DioramaDefinition => ({
  scene: JSON.parse(readFileSync(join(content, name, 'scene.json'), 'utf8')) as SceneManifest,
  bounds: JSON.parse(readFileSync(join(content, name, 'bounds.json'), 'utf8')) as DioramaBounds,
});

const SCENES = [
  // The aircraft's skin lies this far to the left (+X) of the scene's origin.
  { name: 'airside-turnaround', loop: 3420, trailer: 'cart', skin: 10 - 2 },
  { name: 'airside-turnaround-wide', loop: 5220, trailer: 'dolly', skin: 12 - 3 },
] as const;

describe.each(SCENES)('$name', ({ name, loop, trailer, skin }) => {
  const definition = load(name);
  const ids = definition.scene.entities.map((entity) => entity.id as string);
  const trains = [0, 1].map((k) =>
    ids.filter((id) => id === `tractor-${k}` || new RegExp(`^${trailer}-${k}[ab]$`).test(id)),
  );

  it('keeps its trains apart, off the aircraft and moving smoothly for a whole loop', {
    timeout: 60_000,
  }, async () => {
    expect(trains.map((train) => train.length)).toEqual([3, 3]);
    const scene = await createDioramaVisual(
      definition,
      { id: name, position: [0, 0, 0], load: async () => definition },
      { root: new THREE.Group() },
    );
    const step = 5;
    const at = (id: string): THREE.Vector3 => {
      const pose = scene.pose?.(id);
      if (!pose) throw new Error(`No pose for ${id}`);
      return new THREE.Vector3(...pose.position);
    };
    const before = new Map<string, THREE.Vector3>();
    let nearest = Infinity;
    let fastest = 0;
    const traveled = new Map<string, number>();
    // A little past the loop, to cross its seam.
    for (let tick = 0; tick < loop + 120; tick += step) {
      scene.update(step / 30);
      const places = trains.map((train) => train.map(at));
      for (const a of places[0] as THREE.Vector3[])
        for (const b of places[1] as THREE.Vector3[]) nearest = Math.min(nearest, a.distanceTo(b));
      trains.flat().forEach((id) => {
        const now = at(id);
        expect(now.x).toBeLessThan(skin - 1);
        expect(now.y).toBeCloseTo(0, 1);
        const last = before.get(id);
        if (last) {
          const moved = now.distanceTo(last);
          fastest = Math.max(fastest, moved * (30 / step));
          traveled.set(id, (traveled.get(id) ?? 0) + moved);
        }
        before.set(id, now);
      });
    }
    // Vehicles 1.6 m wide pass each other with room to spare.
    expect(nearest).toBeGreaterThan(2.2);
    // Never faster than a train is driven beside an aircraft: a jump would read as a sprint.
    expect(fastest).toBeLessThan(4);
    for (const distance of traveled.values()) expect(distance).toBeGreaterThan(30);
    scene.dispose();
  });

  it('is data alone, inside its bounds, with the people it says', () => {
    expect(definition.scene).not.toHaveProperty('scripts');
    for (const person of ['handler', 'operator', 'fueller', 'agent']) expect(ids).toContain(person);
    const { min, max } = definition.bounds;
    for (const entity of definition.scene.entities) {
      const components = entity.components as {
        parent?: unknown;
        transform?: { pos?: [number, number, number] };
      };
      const pos = components.transform?.pos;
      if (components.parent !== undefined || pos === undefined) continue;
      pos.forEach((value, axis) => {
        expect(value).toBeGreaterThanOrEqual(min[axis] as number);
        expect(value).toBeLessThanOrEqual(max[axis] as number);
      });
    }
  });
});
