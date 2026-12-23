import {
  type AmbientVehicleType,
  createFleetLibrary,
  type FleetCatalog,
  type FleetLibrary,
  type FleetMix,
} from '@bendyline/molen-ambient/kernel';
import type { TerrainParkedVehicle } from '@bendyline/molen-terrain/client';
import { createRegionResolver, type RegionAtlasDoc } from '@bendyline/molen-worldgen-earth/kernel';
import type { EarthHarborBoatType } from './harbors';

export interface EarthFleetContent {
  catalogs: FleetCatalog[];
  atlas?: RegionAtlasDoc;
}
export interface EarthFleetOptions {
  /** Distinct road model types per market, default 16; paint adds variation without geometry. */
  maxModels?: number;
}
export interface EarthFleet {
  profileAt(x: number, z: number): string;
  carsAt(x: number, z: number): readonly AmbientVehicleType[];
  parkedAt(x: number, z: number): readonly TerrainParkedVehicle[];
}

/** The boats of a place's harbors and open water (`EarthHarborsOptions.boatsAt`). */
export interface EarthHarborFleet {
  profileAt(x: number, z: number): string;
  /** The boat types found at X/Z, each weighted by how common it is there: one array a profile. */
  boatsAt(x: number, z: number): readonly EarthHarborBoatType[];
}

/** Reuse the atlas polygons, restricted to fleet bindings (architectural overlays cannot hide them). */
function fleetMixAt(
  content: EarthFleetContent,
  library: FleetLibrary,
  metersPerUnit: number,
): (x: number, z: number) => FleetMix {
  const regions = content.atlas
    ? createRegionResolver(
        {
          ...content.atlas,
          regions: content.atlas.regions.filter((r) => library.regions.has(r.id)),
        },
        { metersPerUnit },
      )
    : undefined;
  return (x, z) => library.select(regions?.resolve(x, z)?.id);
}

export function createEarthFleet(
  content: EarthFleetContent,
  cars: readonly AmbientVehicleType[],
  parked: readonly TerrainParkedVehicle[],
  metersPerUnit: number,
  options: EarthFleetOptions = {},
): EarthFleet {
  const library = createFleetLibrary(
    content.catalogs,
    new Set(cars.map((c) => c.id)),
    options.maxModels,
  );
  const carPools = new Map<string, AmbientVehicleType[]>();
  const parkedPools = new Map<string, TerrainParkedVehicle[]>();
  const mixAt = fleetMixAt(content, library, metersPerUnit);
  return {
    profileAt: (x, z) => mixAt(x, z).profile,
    carsAt(x, z) {
      const mix = mixAt(x, z);
      let pool = carPools.get(mix.profile);
      if (!pool) {
        pool = cars
          .filter((c) => mix.weights.has(c.id))
          .map((c) => ({ ...c, weight: mix.weights.get(c.id) as number }));
        carPools.set(mix.profile, pool);
      }
      return pool;
    },
    parkedAt(x, z) {
      const mix = mixAt(x, z);
      let pool = parkedPools.get(mix.profile);
      if (!pool) {
        pool = parked
          .filter((c) => mix.weights.has(c.id))
          .map((c) => ({ ...c, weight: mix.weights.get(c.id) as number }));
        parkedPools.set(mix.profile, pool);
      }
      return pool;
    },
  };
}

/**
 * The boats of each region's harbors, from the packs' `harbor-fleet` catalogs. A type any profile
 * weights is found only where the profile in force weights it (the Dutch canal launch in the Low
 * Countries); one no catalog mentions, such as a host pack's own, keeps its own weight everywhere.
 */
export function createEarthHarborFleet(
  content: EarthFleetContent,
  boats: readonly EarthHarborBoatType[],
  metersPerUnit: number,
): EarthHarborFleet {
  const governed = new Set(
    content.catalogs.flatMap((doc) => doc.profiles.flatMap((p) => Object.keys(p.weights))),
  );
  // Every governed type: harbors hold a handful, so there is no shortlist to draw.
  const library = createFleetLibrary(content.catalogs, governed, 128);
  const mixAt = fleetMixAt(content, library, metersPerUnit);
  const pools = new Map<string, EarthHarborBoatType[]>();
  return {
    profileAt: (x, z) => mixAt(x, z).profile,
    boatsAt(x, z) {
      const mix = mixAt(x, z);
      let pool = pools.get(mix.profile);
      if (!pool) {
        pool = boats
          .filter((boat) => !governed.has(boat.id) || mix.weights.has(boat.id))
          .map((boat) => {
            const weight = mix.weights.get(boat.id);
            return weight === undefined ? boat : { ...boat, weight };
          });
        pools.set(mix.profile, pool);
      }
      return pool;
    },
  };
}
