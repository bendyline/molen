/** Compose the ground adjustments shared by Earth hosts. */
import type {
  TerrainPyramidStreamOptions,
  TerrainRoadGrading,
} from '@bendyline/molen-terrain/client';

type Grading = NonNullable<TerrainPyramidStreamOptions['transformHeightfield']>;

/**
 * Standing water levels the ground under it first (`TerrainWaterStages`), so everything after
 * reads the ground a lake stands on. Provider surface corrections provide the ground for roads. A
 * finished site grade is applied after roads, preserving its plaza or threshold height. Airfield
 * grading runs last.
 */
export function composeEarthGroundGrading(
  roads: TerrainRoadGrading | undefined,
  airports: Grading | undefined,
  sites?: Grading,
  beforeRoads?: Grading,
  water?: Grading,
): Grading | undefined {
  if (!roads && !sites && !beforeRoads && !water) return airports;
  return async (context, source) => {
    const settled = water ? await water(context, source) : context.heightfield;
    const ground = beforeRoads
      ? await beforeRoads(
          settled === context.heightfield ? context : { ...context, heightfield: settled },
          source,
        )
      : settled;
    // Local detail must not change the road bench across the rest of the tile.
    const roadContext = context.baseSurfaceResolution
      ? { ...context, surfaceResolution: context.baseSurfaceResolution }
      : context;
    const leveled = roads
      ? await roads.transformHeightfield(
          ground === context.heightfield ? roadContext : { ...roadContext, heightfield: ground },
          source,
        )
      : ground;
    const graded = sites ? await sites({ ...context, heightfield: leveled }, source) : leveled;
    // Extra display vertices follow the old coarse triangles away from the surveyed site.
    // Apply the same local edits to the full grid without that interpolation for sampleHeight.
    if (
      sites &&
      graded !== leveled &&
      context.baseSurfaceResolution &&
      context.retainSampleHeightfield
    ) {
      const { baseSurfaceResolution, retainSampleHeightfield, ...raw } = context;
      const input = { ...raw, heightfield: leveled, surfaceResolution: baseSurfaceResolution };
      const field = await sites(input, source);
      retainSampleHeightfield(
        airports ? await airports({ ...input, heightfield: field }, source) : field,
      );
    }
    return airports ? airports({ ...context, heightfield: graded }, source) : graded;
  };
}
