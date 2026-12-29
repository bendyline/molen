/**
 * The local simulation of a diorama, whichever way its world was built: bounds, the entity
 * budget, fixed ticks with capped catch-up, keyframes and deltas. It imports only the kernel's
 * SES-free subpaths, so a data-only diorama (data-diorama.ts) runs without the script runtime;
 * kernel.ts builds scripted ones through the kernel root and hands them here too.
 */

import { applyKeyframeTo, takeDelta, takeKeyframe } from '@bendyline/molen-kernel/data';
import { Transform, type World } from '@bendyline/molen-kernel/world';
import { type SceneManifest, type Vec3, validate } from '@bendyline/molen-schema';
import { applyDioramaConfig } from './scene-kind';
import type { DioramaBounds, DioramaDefinition, DioramaPlayback } from './types';

export function validateDioramaBounds(bounds: DioramaBounds): void {
  if (bounds.min.length !== 3 || bounds.max.length !== 3)
    throw new Error('Diorama bounds must have three coordinates');
  for (let axis = 0; axis < 3; axis++) {
    const min = bounds.min[axis];
    const max = bounds.max[axis];
    if (
      min === undefined ||
      max === undefined ||
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      min >= max
    )
      throw new Error('Diorama bounds need finite min < max on every axis');
  }
}

/** A definition checked and ready to build: the validated scene with its `config` applied. */
export interface PreparedDiorama {
  scene: SceneManifest;
  bounds: DioramaBounds;
  budget: number;
}

/** Check a definition's bounds, budget and scene, and apply its `config`. Throws when invalid. */
export function prepareDiorama(definition: DioramaDefinition): PreparedDiorama {
  validateDioramaBounds(definition.bounds);
  const bounds = structuredClone(definition.bounds);
  const budget = definition.maxEntities ?? 512;
  if (!Number.isSafeInteger(budget) || budget < 1)
    throw new Error('Diorama maxEntities must be a positive integer');
  const checked = validate('scene', applyDioramaConfig(definition.scene, definition.config));
  if (!checked.ok) throw new Error(checked.formatted);
  const scene = checked.value;
  if (scene.physics?.engine === 'rapier' || scene.terrain || scene.ambient)
    throw new Error(
      'Dioramas support scripted/kinematic scenes; terrain, ambient networks and Rapier belong to the host',
    );
  return { scene, bounds, budget };
}

/**
 * Run a diorama's world: clamp origins into its bounds, enforce its budget, step it. `build` makes
 * the world, once now and again for a seek back that has no keyframe to start from.
 */
export function playDiorama(build: () => World, prepared: PreparedDiorama): DioramaPlayback {
  const { bounds, budget } = prepared;
  // Include component-less entities in the budget; all visible origins stay in the local box.
  const guard = (world: World): void => {
    if (world.entityCount > budget) throw new Error(`Diorama exceeds its ${budget}-entity budget`);
    for (const [id, transform] of world.query(Transform)) {
      const pos = transform.pos.map((value, axis) =>
        Math.max(bounds.min[axis] as number, Math.min(bounds.max[axis] as number, value)),
      ) as Vec3;
      if (pos.some((value, axis) => value !== transform.pos[axis]))
        world.set(id, Transform, { ...transform, pos });
    }
  };
  const open = (): World => {
    const built = build();
    guard(built);
    return built;
  };
  let world: World | undefined = open();
  let accumulator = 0;
  let tick = world.tick;
  const tickRate = world.tickRate;
  return {
    get tick() {
      return tick;
    },
    tickRate,
    keyframe() {
      if (!world) throw new Error('Diorama is disposed');
      return takeKeyframe(world);
    },
    advance(seconds) {
      if (!world) return undefined;
      if (!Number.isFinite(seconds) || seconds < 0)
        throw new Error('Diorama elapsed time must be finite and nonnegative');
      accumulator += Math.min(seconds, 0.2) * tickRate;
      const steps = Math.floor(accumulator + 1e-9);
      if (steps === 0) return undefined;
      accumulator = Math.max(0, accumulator - steps);
      const baseTick = tick;
      for (let n = 0; n < steps; n++) {
        world.step();
        guard(world);
      }
      tick = world.tick;
      return takeDelta(world, baseTick);
    },
    seek(target, from) {
      if (!world) return undefined;
      if (!Number.isFinite(target)) throw new Error('A diorama seeks to a finite tick');
      const wanted = Math.max(0, Math.round(target));
      const near = from !== undefined && from.tick <= wanted ? from : undefined;
      accumulator = 0;
      let jumped = false;
      if (near !== undefined && (wanted < tick || near.tick > tick)) {
        applyKeyframeTo(world, near);
        jumped = true;
      } else if (wanted < tick) {
        world = open();
        jumped = true;
      }
      const baseTick = world.tick;
      while (world.tick < wanted) {
        world.step();
        guard(world);
      }
      tick = world.tick;
      if (jumped) return { keyframe: takeKeyframe(world) };
      return tick > baseTick ? { delta: takeDelta(world, baseTick) } : undefined;
    },
    dispose() {
      world = undefined;
      accumulator = 0;
    },
  };
}
