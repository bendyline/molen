import { isTerrainCoverGridFeature } from './cover-grid';
import { pointInPolygon, polygonArea, polygonBounds } from './polygon';
import type { TerrainLandcoverFeature, TerrainSemanticPolygon } from './semantic-types';

/** The strip beside a road, over the country it crosses (roadsides.ts). */
export const TERRAIN_VERGE_CLASS = 'verge';
/** The rough strip between a field and the water; its finer class is what grows (riversides.ts). */
export const TERRAIN_RIVERBANK_CLASS = 'riverbank';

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
  [TERRAIN_VERGE_CLASS]: 'grass',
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

/** Vertices of a polygon tried, evenly round it, for whether it lies on another. */
const OVERLAP_SAMPLES = 48;

/** Whether some of polygon `a`'s outline lies in `b`. */
function outlineWithin(a: TerrainSemanticPolygon, b: TerrainSemanticPolygon): boolean {
  const step = Math.max(1, Math.floor(a.outer.length / OVERLAP_SAMPLES));
  for (let index = 0; index < a.outer.length; index += step) {
    const point = a.outer[index];
    if (point !== undefined && pointInPolygon(point, b)) return true;
  }
  return false;
}

function shareGround(a: TerrainLandcoverFeature, b: TerrainLandcoverFeature): boolean {
  for (const p of a.polygons) {
    const [u0, v0, u1, v1] = polygonBounds(p);
    for (const q of b.polygons) {
      const [s0, t0, s1, t1] = polygonBounds(q);
      if (u0 >= s1 || s0 >= u1 || v0 >= t1 || t0 >= v1) continue;
      if (outlineWithin(p, q) || outlineWithin(q, p)) return true;
    }
  }
  return false;
}

/**
 * `features`, given bottom to top, with each park under the woods mapped on its ground. A park says
 * who keeps the land and a wood what grows there, so where both are mapped it is wooded, whichever
 * is the smaller polygon: a national park's outline and its forest are often the same outline, and
 * lying on top by a hair the park turned a rainforest into lawn. Only parks move, and only past a
 * wood they overlap; what the map draws on either (a pitch, a pond, a car park) stays on both.
 */
export function woodsOverParks(
  features: readonly TerrainLandcoverFeature[],
): TerrainLandcoverFeature[] {
  const ordered = [...features];
  const isWood = (feature: TerrainLandcoverFeature): boolean => {
    const appearance = landcoverAppearance(feature);
    return feature.evidence !== 'classified' && (appearance === 'wood' || appearance === 'forest');
  };
  if (!ordered.some(isWood)) return ordered;
  for (let index = 1; index < ordered.length; index++) {
    const park = ordered[index] as TerrainLandcoverFeature;
    if (park.evidence === 'classified' || landcoverAppearance(park) !== 'park') continue;
    const under = ordered.findIndex(
      (feature, at) => at < index && isWood(feature) && shareGround(park, feature),
    );
    if (under < 0) continue;
    ordered.splice(index, 1);
    ordered.splice(under, 0, park);
  }
  return ordered;
}

/**
 * Broad uses under smaller physical cover, independent of vector source order. Imagery-classified
 * cover (`evidence: 'classified'`) lies under everything mapped, whatever its class: a mapped
 * residential street in a classified forest is the street's ground, not the forest's. Cover the
 * host reviewed (`evidence: 'reviewed'`) lies over everything mapped: a tile's edge can leave a
 * mapped outline a smaller piece than the patch laid over it, which must not turn the two around.
 * A land-cover grid's classes keep the order they come in, each holding the ones after it: a host
 * may divide its farmland into fields, which are smaller than the wood standing among them and still
 * lie under it. A park lies under the woods mapped on its ground whatever their sizes
 * (`woodsOverParks`).
 */
export function orderLandcover(
  features: readonly TerrainLandcoverFeature[],
): TerrainLandcoverFeature[] {
  const ordered = features
    .map((feature, index) => {
      const seen = isTerrainCoverGridFeature(feature);
      return {
        feature,
        index,
        use:
          feature.class === 'open_ground'
            ? 0
            : feature.class === TERRAIN_RIVERBANK_CLASS
              ? 5
              : feature.class === TERRAIN_VERGE_CLASS
                ? 7
                : feature.evidence === 'classified'
                  ? seen
                    ? 2
                    : 1
                  : feature.evidence === 'reviewed'
                    ? 6
                    : USES.has(landcoverAppearance(feature))
                      ? 3
                      : 4,
        area: seen ? 0 : feature.polygons.reduce((sum, polygon) => sum + polygonArea(polygon), 0),
      };
    })
    .sort((a, b) => a.use - b.use || b.area - a.area || a.index - b.index)
    .map(({ feature }) => feature);
  return woodsOverParks(ordered);
}

export function crispLandcover(feature: TerrainLandcoverFeature): boolean {
  return (
    feature.edge === 'crisp' ||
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
