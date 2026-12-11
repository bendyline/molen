// @bendyline/molen-earth/type-catalog — entity types an Earth view reads as they are needed.
// `withTypeCatalog()` is the pack-build step (`buildPack`'s `prepare`) that adds a type catalog and
// per-type documents to a pack providing `types`; `readTypeLibrary` is what the view's content
// loader reads them with. Pure: no three.js and no Earth view, so pack builds import it in Node.
// The same functions are re-exported from `@bendyline/molen-earth/client`.

export {
  EARTH_HEAVY_TYPE_BYTES,
  type EarthTypeSummary,
  earthTypeHasLivery,
  earthTypeLiveryRoles,
  earthTypeSummary,
  readTypeLibrary,
  summarizeEarthType,
  TYPE_CATALOG_ROLE,
  withTypeCatalog,
} from './client/type-catalog';
