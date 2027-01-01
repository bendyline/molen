import { polygonArea } from './polygon';
import type { TerrainLandcoverFeature } from './semantic-types';

const USES = new Set([
  'open_ground',
  'urban_area',
  'residential',
  'commercial',
  'retail',
  'industrial',
  'civic',
  'school',
  'hospital',
  'university',
]);
const ALIASES: Readonly<Record<string, string>> = {
  recreation_ground: 'park',
  village_green: 'grass',
  golf_course: 'grass',
  allotments: 'farmland',
  plant_nursery: 'farmland',
  farm: 'farmland',
  courtyard: 'gravel',
  construction: 'barren',
  square: 'pedestrian',
  paved: 'pavement',
};

/** Physical subclasses (garden, gravel, wood) outrank broad land-use classes. */
export function landcoverAppearance(feature: TerrainLandcoverFeature): string {
  const raw = feature.subclass || feature.class;
  return ALIASES[raw] ?? raw;
}

/**
 * Broad uses under smaller physical cover, independent of vector source order. Imagery-classified
 * cover (`evidence: 'classified'`) lies under everything mapped, whatever its class: a mapped
 * residential street in a classified forest is the street's ground, not the forest's. Cover the
 * host reviewed (`evidence: 'reviewed'`) lies over everything mapped: a tile's edge can leave a
 * mapped outline a smaller piece than the patch laid over it, which must not turn the two around.
 */
export function orderLandcover(
  features: readonly TerrainLandcoverFeature[],
): TerrainLandcoverFeature[] {
  return features
    .map((feature, index) => ({
      feature,
      index,
      use:
        feature.class === 'open_ground'
          ? 0
          : feature.evidence === 'classified'
            ? 1
            : feature.evidence === 'reviewed'
              ? 4
              : USES.has(landcoverAppearance(feature))
                ? 2
                : 3,
      area: feature.polygons.reduce((sum, polygon) => sum + polygonArea(polygon), 0),
    }))
    .sort((a, b) => a.use - b.use || b.area - a.area || a.index - b.index)
    .map(({ feature }) => feature);
}

export function crispLandcover(feature: TerrainLandcoverFeature): boolean {
  return (
    feature.cultivation !== undefined ||
    USES.has(landcoverAppearance(feature)) ||
    [
      'farmland',
      'crop',
      'orchard',
      'vineyard',
      'gravel',
      'pedestrian',
      'pavement',
      'parking',
      // Mown and raked ground ends on a line: a green or a bunker is smaller than the soft edge.
      'golf_fairway',
      'golf_green',
      'golf_tee',
      'golf_bunker',
      // Courts, skinned infields and painted lines are edged the same way.
      'sports_turf',
      'sports_court',
      'sports_blacktop',
      'sports_dirt',
      'sports_line',
    ].includes(landcoverAppearance(feature))
  );
}
