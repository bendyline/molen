import { isTerrainCoverGridFeature } from './cover-grid';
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
 * The palette label `feature` takes its color from: the class it is mapped as where `colors` names
 * that, else its appearance. A golf course appears as grass, and grows and drives like it, but it is
 * watered: a palette with a color for `golf_course` paints it so, green in a desert of straw.
 */
export function landcoverColorLabel(
  feature: TerrainLandcoverFeature,
  colors: Readonly<Record<string, string>> | undefined,
): string {
  const mapped = feature.subclass || feature.class;
  return colors !== undefined && Object.hasOwn(colors, mapped)
    ? mapped
    : landcoverAppearance(feature);
}

/**
 * Broad uses under smaller physical cover, independent of vector source order. Imagery-classified
 * cover (`evidence: 'classified'`) lies under everything mapped, whatever its class: a mapped
 * residential street in a classified forest is the street's ground, not the forest's. A land-cover
 * grid's classes keep the order they come in, each holding the ones after it: a host may divide its
 * farmland into fields, which are smaller than the wood standing among them and still lie under it.
 */
export function orderLandcover(
  features: readonly TerrainLandcoverFeature[],
): TerrainLandcoverFeature[] {
  return features
    .map((feature, index) => {
      const seen = isTerrainCoverGridFeature(feature);
      return {
        feature,
        index,
        use:
          feature.class === 'open_ground'
            ? 0
            : feature.evidence === 'classified'
              ? seen
                ? 2
                : 1
              : USES.has(landcoverAppearance(feature))
                ? 3
                : 4,
        area: seen ? 0 : feature.polygons.reduce((sum, polygon) => sum + polygonArea(polygon), 0),
      };
    })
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
