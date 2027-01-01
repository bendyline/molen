import { parseIgnoringUnknownKeys, validateByKind } from '@bendyline/molen-schema';
import {
  TERRAIN_ROADSIDES,
  TERRAIN_ROADSIDES_WIDE,
  TERRAIN_STREET_WIDTHS,
  TERRAIN_STREET_WIDTHS_NORTH_AMERICA,
  type TerrainRoadSignCatalog,
  type TerrainRoadSignProfile,
  type TerrainRoadsideWidths,
  type TerrainRouteShieldLibrary,
  type TerrainStreetWidths,
  terrainRoadSignCatalogSchema,
} from '@bendyline/molen-terrain/kernel';
import {
  createRegionResolver,
  type RegionAtlasDoc,
  registerRegionAtlasSchema,
} from '@bendyline/molen-worldgen-earth/kernel';

export interface EarthRoadSignContent {
  catalog: TerrainRoadSignCatalog;
  shields?: TerrainRouteShieldLibrary;
  /** Country-code regions, independent of architectural overlays and broader fleet markets. */
  atlas?: RegionAtlasDoc;
}

export interface EarthRoadSigns {
  drivingSideAt(x: number, z: number): 'left' | 'right';
  /**
   * The region at a world point: a lowercase ISO country code, or a subdivision (`us-wa`) where
   * the atlas has one; undefined without an atlas or far from every outline.
   */
  regionAt(x: number, z: number): string | undefined;
  /** How wide streets are for the room between their frontages there (molen-terrain's tables). */
  streetWidthsAt(x: number, z: number): TerrainStreetWidths;
  /** How wide the verges of country roads are there (molen-terrain's roadsides.ts). */
  roadsidesAt(x: number, z: number): TerrainRoadsideWidths;
  profileAt(x: number, z: number): Readonly<TerrainRoadSignProfile>;
  profileForCountry(code: string | undefined): Readonly<TerrainRoadSignProfile>;
  profileForSubdivision(code: string | undefined): Readonly<TerrainRoadSignProfile>;
}

/** Resolve once per terrain tile in the same metric Mercator frame as Earth. */
export function createEarthRoadSigns(
  content: EarthRoadSignContent,
  metersPerUnit: number,
): EarthRoadSigns {
  if (!Number.isFinite(metersPerUnit) || metersPerUnit <= 0)
    throw new Error('Invalid road-sign frame scale');
  const catalog = parseIgnoringUnknownKeys(terrainRoadSignCatalogSchema, content.catalog);
  const profiles = new Map(catalog.profiles.map((profile) => [profile.id, profile]));
  const fallback = profiles.get(catalog.fallback) as TerrainRoadSignProfile;
  const countries = new Map(
    catalog.profiles.flatMap((profile) =>
      profile.countries.map((code) => [code, profile] as const),
    ),
  );
  const subdivisions = new Map(
    catalog.profiles.flatMap((profile) =>
      (profile.subdivisions ?? []).map((code) => [code, profile] as const),
    ),
  );
  let atlas: RegionAtlasDoc | undefined;
  if (content.atlas) {
    registerRegionAtlasSchema();
    const checked = validateByKind('region-atlas' as never, content.atlas, {
      unknownKeys: 'ignore',
    });
    if (!checked.ok) throw new Error(checked.formatted);
    atlas = checked.value as RegionAtlasDoc;
    for (const region of atlas.regions)
      if (!countries.has(region.id.toUpperCase()) && !subdivisions.has(region.id.toUpperCase()))
        throw new Error(`Unbound sign country: ${region.id}`);
  }
  // Only a region's id is read: the atlas checked above, a copy, need not stay for it.
  const regions = atlas
    ? createRegionResolver(atlas, { metersPerUnit, outlines: false })
    : undefined;
  const profileForCountry = (code: string | undefined): TerrainRoadSignProfile =>
    countries.get(code?.toUpperCase() ?? '') ?? fallback;
  const profileForSubdivision = (code: string | undefined): TerrainRoadSignProfile =>
    subdivisions.get(code?.toUpperCase() ?? '') ?? profileForCountry(code?.split('-')[0]);
  const regionAt = (x: number, z: number): string | undefined => regions?.resolve(x, z)?.id;
  const profileAt = (x: number, z: number): TerrainRoadSignProfile =>
    profileForSubdivision(regionAt(x, z));
  return {
    drivingSideAt: (x, z) => profileAt(x, z).drivingSide,
    regionAt,
    streetWidthsAt: (x, z) =>
      /^(us|ca)(-|$)/i.test(regionAt(x, z) ?? '')
        ? TERRAIN_STREET_WIDTHS_NORTH_AMERICA
        : TERRAIN_STREET_WIDTHS,
    // Countries whose roads were surveyed in wide reserves, and the Netherlands' ditches.
    roadsidesAt: (x, z) =>
      /^(us|ca|au|nz|za|na|bw|nl)(-|$)/i.test(regionAt(x, z) ?? '')
        ? TERRAIN_ROADSIDES_WIDE
        : TERRAIN_ROADSIDES,
    profileForCountry,
    profileForSubdivision,
    profileAt,
  };
}
