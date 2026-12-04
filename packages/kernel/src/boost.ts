import type { EntityId, JsonObject } from '@bendyline/molen-schema';
import { type ComponentType, defineComponent } from './component';
import type { World } from './world';

export interface BoostModeData extends JsonObject {
  enabled: boolean;
}

/**
 * 4× travel assist for one traveller, usually the player. It sits on the traveller's own entity
 * and boosts that entity's movement and any vehicle it drives. Everyone else keeps normal speed.
 */
export const BoostMode: ComponentType<BoostModeData> = defineComponent<BoostModeData>('boostMode');

/** Whether this entity travels boosted. */
export function isBoostMode(world: World, entity: EntityId): boolean {
  return world.get(entity, BoostMode)?.enabled ?? false;
}

/** Stored in ECS state so checkpoints and replay preserve the mode. The entity must exist. */
export function setBoostMode(world: World, entity: EntityId, enabled: boolean): void {
  const existing = world.get(entity, BoostMode);
  if (existing ? existing.enabled !== enabled : enabled) world.set(entity, BoostMode, { enabled });
}
