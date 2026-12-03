import type { TerrainPyramidTileLayerContext } from '@bendyline/molen-terrain/client';
import { wgs84ToWorld, worldToWgs84 } from '@bendyline/molen-terrain/kernel';
import type { StructurePlacement } from '../kernel/structure-index';

/** Heights use the same metres and vertical reference as the host's terrain geometry. */
export type StructureTerrainSampler = (
  coordinate: readonly [longitude: number, latitude: number],
  request: Readonly<{ entry: StructurePlacement; signal: AbortSignal }>,
) => number | undefined | Promise<number | undefined>;

/**
 * The world X/Z of the nine samples of a placement's `groundFit` footprint: its corners, edge
 * centres and centre, turned with the model (as three.js turns it by `rotation.y = heading`).
 */
export function structureGroundSamples(
  entry: Pick<StructurePlacement, 'heading'> & {
    groundFit: NonNullable<StructurePlacement['groundFit']>;
  },
  center: readonly [x: number, z: number],
): [x: number, z: number][] {
  const [width, depth] = entry.groundFit.footprint;
  const turn = entry.heading ?? 0;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const points: [number, number][] = [];
  for (const dx of [-width / 2, 0, width / 2])
    for (const dz of [-depth / 2, 0, depth / 2])
      points.push([center[0] + c * dx + s * dz, center[1] - s * dx + c * dz]);
  return points;
}

/** The ground a `groundFit` stands on, from its samples' heights. */
function fitGround(heights: readonly number[], fit: 'max' | 'mean' | 'min'): number {
  if (fit === 'max') return Math.max(...heights);
  if (fit === 'min') return Math.min(...heights);
  return heights.reduce((sum, height) => sum + height, 0) / heights.length;
}

/** Resolve one origin before loading its model. Never clamp a remote reference to a tile edge. */
export async function resolveStructureElevation(
  entry: StructurePlacement,
  context: TerrainPyramidTileLayerContext,
  metersPerUnit: number,
  sample?: StructureTerrainSampler,
): Promise<number | undefined> {
  if (context.signal.aborted) return undefined;
  if (entry.datum === 'sea-level') return entry.elevation ?? 0;
  const coordinate = entry.terrainReference?.anchor ?? entry.anchor;
  let height: number | undefined;
  const [ox, oz] = context.origin;
  if (sample) {
    height = await sample(coordinate, { entry, signal: context.signal });
  } else {
    const [x, z] = wgs84ToWorld(metersPerUnit, ...coordinate);
    if (entry.bounds) {
      // Every clipped piece uses the same source grid, regardless of its own tile or level.
      height = await context.sampleSourceHeight?.(x, z);
    } else {
      if (x < ox || z < oz || x > ox + context.tileSize || z > oz + context.tileSize)
        return undefined;
      height = context.heightfield.sampleHeight(x, z);
    }
  }
  if (context.signal.aborted || height === undefined) return undefined;
  if (!Number.isFinite(height)) throw new Error(`Invalid terrain elevation for ${entry.id}`);
  if (entry.groundFit !== undefined && entry.terrainReference === undefined) {
    // The anchor's own height is the centre sample; the other eight join it. Without a sampler a
    // sample past the tile reads the tile's edge, the nearest ground it holds.
    const heights: number[] = [height];
    const center = wgs84ToWorld(metersPerUnit, ...entry.anchor);
    const samples = structureGroundSamples(
      { heading: entry.heading, groundFit: entry.groundFit },
      center,
    ).filter((_, index) => index !== 4);
    for (const [px, pz] of samples) {
      let ground: number | undefined;
      if (sample) {
        ground = await sample(worldToWgs84(metersPerUnit, px, pz), {
          entry,
          signal: context.signal,
        });
        if (context.signal.aborted) return undefined;
      } else if (entry.bounds) {
        // Like the anchor: every clipped piece reads the same source grid.
        ground = await context.sampleSourceHeight?.(px, pz);
        if (context.signal.aborted) return undefined;
      } else
        ground = context.heightfield.sampleHeight(
          Math.min(ox + context.tileSize, Math.max(ox, px)),
          Math.min(oz + context.tileSize, Math.max(oz, pz)),
        );
      if (ground !== undefined && Number.isFinite(ground)) heights.push(ground);
    }
    height = fitGround(heights, entry.groundFit.fit);
  }
  return (
    height -
    (entry.terrainReference?.modelHeight ?? 0) * (entry.scale?.[1] ?? 1) +
    (entry.elevation ?? 0)
  );
}
