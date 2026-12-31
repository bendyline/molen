/**
 * Generators the renderer can be handed: the in-thread cooperative generator (default) and a
 * cache wrapper that serves repeat tiles from CPU buffers. Both paths (and the worker bridge)
 * sample the ground through the same transferable height grid, so their output is identical.
 */

import { createHeightSampler, type ResolvedStylePack } from '@bendyline/molen-worldgen/kernel';
import type { PlacesContent } from '../kernel/places';
import type { RegionResolver } from '../kernel/region';
import type { RegionAtlasDoc } from '../kernel/region-atlas-types';
import type { RegionalEnvironment } from '../kernel/regional-environment';
import { generateWorldgenTileSteps, type WorldgenTileOutput } from '../kernel/tile-generate';
import type { WorldgenTileCache } from './cache';
import {
  prepareTileHeightGrid,
  tileHeightGrid,
  type WorldgenGenerateRequest,
  type WorldgenGenerator,
} from './worker-bridge';

export interface InThreadGeneratorOptions {
  atlas?: RegionAtlasDoc;
  regions?: RegionResolver;
  environment?: RegionalEnvironment;
  /** Landmarks and business identities for mapped places (none when omitted). */
  places?: PlacesContent;
  /** Buildings generated between cooperative yields (default 48). */
  yieldEveryBuildings?: number;
}

function yieldToHost(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/** Generate on the calling thread, yielding to the host between chunks and honouring aborts. */
export function createInThreadWorldgenGenerator(
  pack: ResolvedStylePack,
  options: InThreadGeneratorOptions = {},
): WorldgenGenerator {
  return {
    prepare(request: WorldgenGenerateRequest): void {
      prepareTileHeightGrid(
        request.ground,
        request.geom,
        request.resolution,
        request.surfaceResolution,
      );
    },
    async generate(
      request: WorldgenGenerateRequest,
      signal: AbortSignal,
    ): Promise<WorldgenTileOutput | undefined> {
      if (signal.aborted) return undefined;
      const grid = tileHeightGrid(
        request.ground,
        request.geom,
        request.resolution,
        request.surfaceResolution,
      );
      const steps = generateWorldgenTileSteps(
        {
          tile: request.tile,
          ...(request.buildingInfill !== undefined
            ? { buildingInfill: request.buildingInfill }
            : {}),
          ...(request.buildingInfillExclusions !== undefined
            ? { buildingInfillExclusions: request.buildingInfillExclusions }
            : {}),
          geom: request.geom,
          ground: createHeightSampler(grid),
          // Streaming never reads the output hash.
          hashOutput: false,
          pack,
          ...(options.atlas !== undefined ? { atlas: options.atlas } : {}),
          ...(options.regions !== undefined ? { regions: options.regions } : {}),
          ...(options.environment !== undefined ? { environment: options.environment } : {}),
          ...(options.places !== undefined ? { places: options.places } : {}),
          ...(request.budgets !== undefined ? { budgets: request.budgets } : {}),
          ...(request.features !== undefined ? { features: request.features } : {}),
          ...(request.tierOffset !== undefined ? { tierOffset: request.tierOffset } : {}),
          ...(request.keep !== undefined ? { keep: request.keep } : {}),
          ...(request.focus !== undefined ? { focus: request.focus } : {}),
          ...(request.yardsAround !== undefined ? { yardsAround: request.yardsAround } : {}),
          ...(request.water !== undefined ? { water: request.water } : {}),
          ...(request.landmarkGround !== undefined
            ? { landmarkGround: request.landmarkGround }
            : {}),
        },
        options.yieldEveryBuildings ?? 48,
      );
      for (;;) {
        const next = steps.next();
        if (next.done === true) return next.value;
        await yieldToHost();
        if (signal.aborted) return undefined;
      }
    },
    dispose(): void {},
  };
}

/**
 * Serve repeat tiles from the cache; generate (and remember) the rest. A cache given no room is
 * passed by: the key of a tile without a content hash is the whole tile written out as text.
 */
export function withWorldgenTileCache(
  generator: WorldgenGenerator,
  cache: WorldgenTileCache,
  keyOf: (request: WorldgenGenerateRequest) => string,
): WorldgenGenerator {
  // A request's key is asked for twice when it is prepared first; computing it can mean
  // serializing a tile's building exclusions.
  const keys = new WeakMap<WorldgenGenerateRequest, string>();
  const keyFor = (request: WorldgenGenerateRequest): string => {
    let key = keys.get(request);
    if (key === undefined) {
      key = keyOf(request);
      keys.set(request, key);
    }
    return key;
  };
  return {
    prepare(request): void {
      if (cache.maxBytes === 0 || cache.get(keyFor(request)) === undefined)
        generator.prepare?.(request);
    },
    async generate(request, signal): Promise<WorldgenTileOutput | undefined> {
      if (cache.maxBytes === 0) return generator.generate(request, signal);
      const key = keyFor(request);
      const cached = cache.get(key);
      if (cached !== undefined) return cached;
      const output = await generator.generate(request, signal);
      if (output !== undefined) cache.set(key, output);
      return output;
    },
    dispose(): void {
      generator.dispose();
    },
  };
}
