/** Compose the ground adjustments shared by Earth hosts. */
import type {
  TerrainPyramidStreamOptions,
  TerrainRoadGrading,
} from '@bendyline/molen-terrain/client';

type Grading = NonNullable<TerrainPyramidStreamOptions['transformHeightfield']>;

/**
 * Provider surface corrections provide the ground for roads. A finished site grade is applied
 * after roads, preserving its plaza or threshold height. Airfield grading runs last.
 */
export function composeEarthGroundGrading(
  roads: TerrainRoadGrading | undefined,
  airports: Grading | undefined,
  sites?: Grading,
  beforeRoads?: Grading,
): Grading | undefined {
  if (!roads && !sites && !beforeRoads) return airports;
  return async (context, source) => {
    const ground = beforeRoads ? await beforeRoads(context, source) : context.heightfield;
    const leveled = roads
      ? await roads.transformHeightfield(
          ground === context.heightfield ? context : { ...context, heightfield: ground },
          source,
        )
      : ground;
    const graded = sites ? await sites({ ...context, heightfield: leveled }, source) : leveled;
    return airports ? airports({ ...context, heightfield: graded }, source) : graded;
  };
}
