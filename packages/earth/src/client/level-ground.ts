import type { TerrainLevelGround } from '@bendyline/molen-terrain/client';

/**
 * Low, flat towns whose elevation data measured their roofs (molen-terrain's level-ground.ts), from
 * the Earth pack's `level-ground` document. Hand them to the terrain stream and to its water staging
 * alike (`levelGround`): the first brings their streets down, the second their canals.
 */
export type EarthLevelGround = readonly TerrainLevelGround[];

const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** Read the towns of a `level-ground` document. */
export function readEarthLevelGround(value: unknown): EarthLevelGround {
  const document = value as { format?: unknown; towns?: unknown } | null;
  if (document?.format !== 'molen/earth-level-ground@1' || !Array.isArray(document.towns))
    throw new Error('Invalid Earth level ground document');
  return document.towns.map((item: unknown) => {
    const { name, center, radius, ground, water } = (item ?? {}) as Record<string, unknown>;
    if (
      !Array.isArray(center) ||
      center.length !== 2 ||
      !finite(center[0]) ||
      !finite(center[1]) ||
      Math.abs(center[0]) > 180 ||
      Math.abs(center[1]) > 85 ||
      !finite(radius) ||
      radius <= 0 ||
      !finite(ground) ||
      (water !== undefined && (!finite(water) || water >= ground))
    )
      throw new Error(`Invalid level ground${typeof name === 'string' ? ` for ${name}` : ''}`);
    return {
      center: [center[0], center[1]],
      radius,
      ground,
      ...(water === undefined ? {} : { water }),
    };
  });
}
