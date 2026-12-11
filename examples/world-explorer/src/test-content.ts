/// <reference types="vite/client" />
/** Tests only: the repository's content read straight from disk, as the packs would carry it. */
import { readTypeLibrary } from '@bendyline/molen-earth/client';
import { createTypeLibrary, type TypeLibrary } from '@bendyline/molen-kernel/content';
import type { Pack } from '@bendyline/molen-pack';
import { createPlacesContent, type PlacesContent } from '@bendyline/molen-worldgen-earth/kernel';
import businessesRaw from '../../../content/earth/businesses/catalog.json?raw';
import aircraftRaw from '../../../content/entities/types/aircraft.types.json?raw';
import entitiesRaw from '../../../content/entities/types/entities.types.json?raw';
import vehicleRaw from '../../../content/entities/types/vehicle.types.json?raw';
import landmarkCatalogRaw from '../../../content/worldgen/landmarks/catalog.json?raw';

const landmarkFiles = import.meta.glob<string>('../../../content/worldgen/landmarks/*.json', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** The molen.entities type documents as a type library. */
export const ENTITY_TYPES: TypeLibrary = createTypeLibrary(
  [entitiesRaw, aircraftRaw, vehicleRaw].map((raw) => JSON.parse(raw)),
);

/**
 * The same documents as the explorer reads them from the entities pack (`readTypeLibrary`): light
 * types ready, each heavy aircraft held back until `ensure` reads it.
 */
export async function lazyEntityTypes(): Promise<TypeLibrary> {
  const docs: Record<string, string> = {
    'types/entities.types.json': entitiesRaw,
    'types/aircraft.types.json': aircraftRaw,
    'types/vehicle.types.json': vehicleRaw,
  };
  const pack = {
    manifest: { id: 'molen.entities', version: 'test', provides: { types: Object.keys(docs) } },
    readJson: async (path: string) => JSON.parse(docs[path] ?? 'null'),
  } as unknown as Pack;
  const types = await readTypeLibrary([pack], 'full', (message) => {
    throw new Error(message);
  });
  if (types === undefined) throw new Error('the entity documents provide no types');
  return types;
}

/** The default landmarks and the Earth business catalog. */
export function placesContent(): PlacesContent {
  const catalog = JSON.parse(landmarkCatalogRaw) as { models: Record<string, string> };
  const models = Object.fromEntries(
    Object.entries(catalog.models).map(([id, path]) => {
      const raw = landmarkFiles[`../../../content/worldgen/landmarks/${path}`];
      if (raw === undefined) throw new Error(`landmark ${id}: ${path} is missing`);
      return [id, JSON.parse(raw)];
    }),
  );
  return createPlacesContent({
    landmarks: { catalog, models },
    businesses: JSON.parse(businessesRaw),
  });
}
