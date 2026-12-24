/**
 * What a mapped building is for. Stock Protomaps footprints say only `building`, with a height on
 * perhaps one in ten, so the use has to be argued from what surrounds them. The evidence, strongest
 * first: a POI that shares the footprint's source id is the same OSM element, so the building is
 * that thing; an institution's POI inside it; a crowd of shops in it; the land use under it; and
 * last its shape, since a tall block on commercial land is offices and on residential land is flats.
 */
import {
  pointInPolygon,
  polygonArea,
  polygonBounds,
  type TerrainPoiFeature,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import type {
  BuildingRequest,
  NightRow,
  ResolvedStylePack,
} from '@bendyline/molen-worldgen/kernel';
import type { BuildingPiece } from './building-parts';
import { buildingLabels } from './labels';
import { isWorship } from './worship';

export type BuildingUse =
  | 'mall'
  | 'office'
  | 'skyscraper'
  | 'apartments'
  | 'apartment_tower'
  | 'hotel'
  | 'hospital'
  | 'school'
  | 'place_of_worship'
  | 'theatre'
  | 'cinema'
  | 'museum'
  | 'sports_hall'
  | 'civic'
  | 'station'
  | 'terminal'
  | 'fire_station'
  | 'library'
  | 'casino'
  | 'nightclub';

/** POI kinds that name a whole building, when the POI is the footprint or sits alone inside it. */
const USE_BY_POI: Readonly<Record<string, BuildingUse>> = {
  mall: 'mall',
  shopping_centre: 'mall',
  hotel: 'hotel',
  motel: 'hotel',
  hostel: 'hotel',
  guest_house: 'hotel',
  apartment: 'apartments',
  apartments: 'apartments',
  student_accommodation: 'apartments',
  dormitory: 'apartments',
  hospital: 'hospital',
  school: 'school',
  prep_school: 'school',
  kindergarten: 'school',
  childcare: 'school',
  college: 'school',
  university: 'school',
  place_of_worship: 'place_of_worship',
  theatre: 'theatre',
  arts_centre: 'theatre',
  concert_hall: 'theatre',
  conference_centre: 'theatre',
  events_venue: 'theatre',
  cinema: 'cinema',
  museum: 'museum',
  gallery: 'museum',
  sports_centre: 'sports_hall',
  sports_hall: 'sports_hall',
  ice_rink: 'sports_hall',
  swimming_pool: 'sports_hall',
  townhall: 'civic',
  courthouse: 'civic',
  police: 'civic',
  public_building: 'civic',
  government: 'civic',
  community_centre: 'civic',
  station: 'station',
  // An airport's passenger building (Protomaps' kind for aeroway=terminal).
  terminal: 'terminal',
  train_station: 'station',
  fire_station: 'fire_station',
  library: 'library',
  // Keep their own exteriors; named so their windows keep late hours.
  casino: 'casino',
  nightclub: 'nightclub',
};

/** A tenant, not the building: dozens of these under one roof is what a mall is. */
const TENANTS: ReadonlySet<string> = new Set([
  'clothes',
  'shoes',
  'jewelry',
  'cosmetics',
  'gift',
  'bag',
  'electronics',
  'toys',
  'books',
  'sports',
  'watches',
  'optician',
  'mobile_phone',
  'fashion_accessories',
  'beauty',
  'restaurant',
  'fast_food',
  'cafe',
  'food_court',
  'ice_cream',
  'confectionery',
]);
/** Building labels that settle what a tall block holds, ahead of the land under it. */
const HOME_LABELS: ReadonlySet<string> = new Set(['apartments', 'residential', 'dormitory']);
const WORK_LABELS: ReadonlySet<string> = new Set(['office', 'commercial']);
const LAND_USES: Readonly<Record<string, BuildingUse>> = {
  school: 'school',
  university: 'school',
  college: 'school',
  kindergarten: 'school',
  education: 'school',
  hospital: 'hospital',
};

/** The exterior each use asks for; packs without one keep their usual architecture. */
const USE_STYLES: Readonly<Partial<Record<BuildingUse, string>>> = {
  mall: 'molen.worldgen.generic.shopping_mall',
  office: 'molen.worldgen.use.office_block',
  skyscraper: 'molen.worldgen.use.skyscraper',
  apartment_tower: 'molen.worldgen.use.apartment_tower',
  hotel: 'molen.worldgen.use.hotel',
  hospital: 'molen.worldgen.use.hospital',
  school: 'molen.worldgen.use.school',
  place_of_worship: 'molen.worldgen.use.place_of_worship',
  theatre: 'molen.worldgen.use.theatre',
  cinema: 'molen.worldgen.use.theatre',
  museum: 'molen.worldgen.use.museum',
  sports_hall: 'molen.worldgen.use.sports_hall',
  civic: 'molen.worldgen.use.civic',
  station: 'molen.worldgen.catalog.railway_station',
  // A terminal looks as a station does, and its concourse is a station's (`station` profile).
  terminal: 'molen.worldgen.catalog.railway_station',
  fire_station: 'molen.worldgen.catalog.brick_fire_station',
  library: 'molen.worldgen.catalog.public_library',
};

/** Uses that need no POI to name them: a host may declare any of these outright. */
const BUILDING_USES: ReadonlySet<string> = new Set<BuildingUse>([
  'mall',
  'office',
  'skyscraper',
  'apartments',
  'apartment_tower',
  'hotel',
  'hospital',
  'school',
  'place_of_worship',
  'theatre',
  'cinema',
  'museum',
  'sports_hall',
  'civic',
  'station',
  'terminal',
  'fire_station',
  'library',
  'casino',
  'nightclub',
]);

/**
 * Who lives behind a building's windows (worldgen `NightRow`), for how many are lit by the hour:
 * hotels, casinos, hospitals and stations keep late hours, offices and civic buildings empty after
 * work, malls close, and the rest are homes.
 */
export function buildingNightRow(use: BuildingUse | undefined): NightRow {
  switch (use) {
    case 'hotel':
    case 'casino':
    case 'nightclub':
    case 'hospital':
    case 'station':
    case 'terminal':
    case 'theatre':
    case 'cinema':
      return 'late';
    case 'office':
    case 'skyscraper':
    case 'school':
    case 'civic':
    case 'museum':
    case 'library':
    case 'fire_station':
    case 'sports_hall':
    case 'place_of_worship':
      return 'work';
    case 'mall':
      return 'shop';
    default:
      return 'home';
  }
}

/** Whether a label is one of the uses a building can be argued to have (`station`, `mall`, …). */
export function isBuildingUse(label: string): label is BuildingUse {
  return BUILDING_USES.has(label);
}

/**
 * The use a building's confirmed labels (a `BuildingRecord`'s `interiorLabels`) name first, if
 * any: the use the adapter argued for it, ahead of the businesses inside it.
 */
export function buildingUseOf(labels: readonly string[] | undefined): BuildingUse | undefined {
  return labels?.find(isBuildingUse);
}

/**
 * Exteriors for declared uses the pack's own rules would misread: they send a warehouse of any
 * size to a shopping mall or a shop front, which is right for an unlabelled retail shed and wrong
 * for a building whose owner said what it is.
 */
const DECLARED_STYLES: Readonly<Record<string, string>> = {
  warehouse: 'molen.worldgen.generic.warehouse',
  industrial: 'molen.worldgen.generic.warehouse',
};

/** Smaller than this, a footprint is a kiosk or an outbuilding of whatever it stands in. */
const MIN_AREA = 180;
/** A chapel or a neighbourhood mosque is a building in its own right at a fraction of that. */
const MIN_WORSHIP_AREA = 25;
/** Past this a footprint holding a place of worship's point is a complex it is one part of, m². */
const MAX_WORSHIP_HALL = 3000;
/**
 * Footprint from which a use a POI names takes over the whole exterior, m². Below it the use is
 * a tenant of an ordinary building: a guest house in a town house, a gallery in a shop, a branch
 * library on a ground floor. The inside still follows the use; the outside stays its region's.
 * Uses not listed take over at any size.
 */
const EXTERIOR_AREA: Readonly<Partial<Record<BuildingUse, number>>> = {
  hotel: 900,
  museum: 500,
  theatre: 400,
  cinema: 400,
  library: 400,
  civic: 400,
  sports_hall: 400,
  station: 250,
  terminal: 250,
};
/** Uses that occupy an old town's ordinary buildings as readily as their own. */
const ROW_TENANTS: ReadonlySet<BuildingUse> = new Set([
  'hotel',
  'hospital',
  'school',
  'museum',
  'library',
  'civic',
  'theatre',
  'cinema',
]);
/**
 * Uses an old town houses in its own kind of building: its hotels, offices, schools, theatres,
 * museums and town halls stand under the same roofs as its flats. The rest (a hospital, a station,
 * a sports hall, a mall, a skyscraper) are shaped by what they do wherever they are.
 */
const TOWN_USES: ReadonlySet<BuildingUse> = new Set([
  'hotel',
  'office',
  'school',
  'museum',
  'library',
  'civic',
  'theatre',
]);
/** Of those, the ones a region builds as its public buildings (its family's `civic` style). */
const PUBLIC_USES: ReadonlySet<BuildingUse> = new Set([
  'school',
  'museum',
  'library',
  'civic',
  'theatre',
]);
/**
 * Storeys a style must still roof with slopes for its region to be an old town of blocks. Where
 * slopes stop at two or three, the houses are pitched and the town's blocks are flat already.
 */
const TOWN_ROOF_LEVELS = 4;
/** Past this footprint a named use is a complex with a plan of its own, m². */
const TOWN_BLOCK_AREA = 4000;
/** A mapped height from which a lodging is a hotel block whatever its footprint, meters. */
const HOTEL_HEIGHT = 15;
/** Below this, a mapped use on land like a campus is a shed, not a teaching block. */
const MIN_CAMPUS_AREA = 300;
const MALL_AREA = 5000;
const MALL_TENANTS = 8;
/** Where passengers are checked in or screened: the building they stand in is a terminal. */
const CHECKPOINTS: ReadonlySet<string> = new Set(['check_in', 'security_control']);
/** Least plan (m²) a checkpoint's building needs to be a terminal rather than a desk in a shed. */
const CHECKPOINT_TERMINAL_AREA = 1000;
/** What travellers find in an airport's halls, though not only there. */
const TRAVELLER_SERVICES: ReadonlySet<string> = new Set([
  'car_rental',
  'information',
  'ticket',
  'bureau_de_change',
  'travel_agency',
]);
/** On aerodrome land, this many traveller services under one roof this big make it a terminal. */
const TERMINAL_SERVICES = 3;
const TERMINAL_AREA = 5000;
const AERODROME_LAND: ReadonlySet<string> = new Set(['aerodrome', 'airport']);
/** Other businesses under the roof from which a named use is one occupant among several. */
const SHARED_TENANTS = 4;
/** Heights that change what a block is, in meters. */
const OFFICE_HEIGHT = 15;
const FLATS_HEIGHT = 12;
const TOWER_HEIGHT = 45;
const SKYSCRAPER_HEIGHT = 60;
/** Where a height is unmapped, what storeys it would take to be one of those. */
const STOREY = 3.2;

export interface BuildingUseEvidence {
  use: BuildingUse;
  /** What decided it: a mapped identity outranks a guess from shape. */
  source: 'identity' | 'occupant' | 'tenants' | 'land' | 'form';
  name?: string;
  /** The POI's own detail: a place of worship's religion, as the map words it. */
  detail?: string;
  /**
   * The footprint holds other businesses or institutions too: a block of a town, mapped as one
   * outline, that the use occupies a part of.
   */
  shared?: boolean;
}

function metersHigh(piece: BuildingPiece): number | undefined {
  const { height, levels } = piece.feature;
  return height ?? (levels !== undefined ? levels * STOREY : undefined);
}

/** A block's use from its shape and the land it stands on. */
function fromForm(
  height: number | undefined,
  context: string | undefined,
): BuildingUse | undefined {
  if (height === undefined) return undefined;
  if (context === 'residential') {
    if (height >= TOWER_HEIGHT) return 'apartment_tower';
    return height >= FLATS_HEIGHT ? 'apartments' : undefined;
  }
  if (height >= SKYSCRAPER_HEIGHT) return 'skyscraper';
  return (context === 'commercial' || context === 'retail') && height >= OFFICE_HEIGHT
    ? 'office'
    : height >= TOWER_HEIGHT
      ? 'office'
      : undefined;
}

/**
 * Whether a footprint is an airport terminal, and on what evidence: the map says so (its class or
 * finer class `terminal`, or `aeroway=terminal`); passengers check in or are screened in it (a
 * `check_in` or `security_control` POI inside at least 1,000 m²); or it stands on aerodrome land
 * with three or more of the services travellers find (car rental, information, tickets, exchange,
 * a travel agency) under a roof of at least 5,000 m².
 */
function terminalEvidence(
  piece: BuildingPiece,
  area: number,
  checkpoints: ReadonlyMap<BuildingPiece, number>,
  services: ReadonlyMap<BuildingPiece, number>,
  context: () => string | undefined,
): BuildingUseEvidence | undefined {
  const { feature } = piece;
  if (
    feature.class === 'terminal' ||
    feature.subclass === 'terminal' ||
    feature.tags?.aeroway === 'terminal'
  )
    return { use: 'terminal', source: 'identity', ...(feature.name ? { name: feature.name } : {}) };
  if ((checkpoints.get(piece) ?? 0) > 0 && area >= CHECKPOINT_TERMINAL_AREA)
    return { use: 'terminal', source: 'occupant' };
  if (
    (services.get(piece) ?? 0) >= TERMINAL_SERVICES &&
    area >= TERMINAL_AREA &&
    AERODROME_LAND.has(context() ?? '')
  )
    return { use: 'terminal', source: 'tenants' };
  return undefined;
}

/** The evidence for every footprint a use can be argued for. */
export function associateBuildingUses(
  tile: TerrainSemanticTile,
  pieces: readonly BuildingPiece[],
  tileSize: number,
  contextOf: (piece: BuildingPiece) => string | undefined,
): Map<BuildingPiece, BuildingUseEvidence> {
  const found = new Map<BuildingPiece, BuildingUseEvidence>();
  const mapped = pieces
    .filter(
      (piece) =>
        // A remainder is what is left around mapped parts: still the same building.
        piece.feature.tags?.['molen:inferred'] === undefined,
    )
    .map((piece) => ({
      piece,
      bounds: polygonBounds(piece.polygon),
      area: polygonArea(piece.polygon) * tileSize * tileSize,
    }));
  const solid = mapped.filter(({ area }) => area >= MIN_AREA);
  const chapels = mapped.filter(({ area }) => area >= MIN_WORSHIP_AREA && area < MIN_AREA);
  const hosts = (poi: TerrainPoiFeature, among: typeof solid = solid): typeof solid =>
    among.filter(
      ({ piece, bounds }) =>
        poi.point[0] >= bounds[0] &&
        poi.point[0] <= bounds[2] &&
        poi.point[1] >= bounds[1] &&
        poi.point[1] <= bounds[3] &&
        pointInPolygon(poi.point, piece.polygon),
    );
  const tenants = new Map<BuildingPiece, number>();
  /** The different uses POIs inside a footprint name, where they are not the footprint itself. */
  const occupants = new Map<BuildingPiece, Set<BuildingUse>>();
  const halls: Array<{ piece: BuildingPiece; evidence: BuildingUseEvidence }> = [];
  /** Check-in desks and security lanes, and the services travellers find, inside a footprint. */
  const checkpoints = new Map<BuildingPiece, number>();
  const services = new Map<BuildingPiece, number>();
  const count = (table: Map<BuildingPiece, number>, poi: TerrainPoiFeature): void => {
    const inside = hosts(poi);
    if (inside.length !== 1) return;
    const host = (inside[0] as (typeof solid)[number]).piece;
    table.set(host, (table.get(host) ?? 0) + 1);
  };
  for (const poi of tile.pois ?? []) {
    if (CHECKPOINTS.has(poi.class) || CHECKPOINTS.has(poi.subclass ?? '')) count(checkpoints, poi);
    else if (TRAVELLER_SERVICES.has(poi.class)) count(services, poi);
    const use = USE_BY_POI[poi.class];
    if (use === undefined) {
      if (TENANTS.has(poi.class)) {
        const inside = hosts(poi);
        if (inside.length === 1) {
          const host = (inside[0] as (typeof solid)[number]).piece;
          tenants.set(host, (tenants.get(host) ?? 0) + 1);
        }
      }
      continue;
    }
    const worship = use === 'place_of_worship';
    const named = {
      ...(poi.name !== undefined ? { name: poi.name } : {}),
      ...(worship && poi.subclass !== undefined ? { detail: poi.subclass } : {}),
    };
    const sized = worship ? [...solid, ...chapels] : solid;
    const same = sized.filter(({ piece }) => poi.id !== undefined && piece.feature.id === poi.id);
    if (same.length > 0) {
      for (const { piece } of same) found.set(piece, { use, source: 'identity', ...named });
      continue;
    }
    const inside = hosts(poi, sized);
    if (inside.length !== 1) continue;
    const { piece } = inside[0] as (typeof solid)[number];
    if (found.get(piece)?.source === 'identity') continue;
    // A place of worship or a cinema inside a tower does not make the tower one.
    const contained = ['hotel', 'hospital', 'school', 'mall', 'library', 'museum'].includes(use);
    if (contained) {
      found.set(piece, { use, source: 'occupant', ...named });
      occupants.set(piece, (occupants.get(piece) ?? new Set()).add(use));
    }
    // A place of worship mapped as a point stands in its own building: a chapel in a footprint
    // the size of one is it outright; a hall-sized one is decided once the tenants are counted.
    else if (worship && inside[0] !== undefined) {
      if (inside[0].area < MIN_AREA) found.set(piece, { use, source: 'identity', ...named });
      else if (inside[0].area <= MAX_WORSHIP_HALL && (metersHigh(piece) ?? 0) < OFFICE_HEIGHT)
        halls.push({ piece, evidence: { use, source: 'occupant', ...named } });
    }
  }
  // The map's own class for the footprint, where no point of interest names a faith.
  for (const { piece } of [...solid, ...chapels])
    if (found.get(piece)?.source !== 'identity' && isWorship(buildingLabels(piece.feature)))
      found.set(piece, {
        use: 'place_of_worship',
        source: 'identity',
        ...(piece.feature.name !== undefined ? { name: piece.feature.name } : {}),
      });
  // A prayer room above a row of shops does not make the row a temple.
  for (const { piece, evidence } of halls)
    if (!found.has(piece) && (tenants.get(piece) ?? 0) === 0) found.set(piece, evidence);
  // A hotel over a street of shops, or beside a museum under the same outline, is one occupant
  // of a town block: old centers are often mapped a block to a footprint.
  for (const [piece, evidence] of found)
    if (
      evidence.source === 'occupant' &&
      ((tenants.get(piece) ?? 0) >= SHARED_TENANTS || (occupants.get(piece)?.size ?? 0) > 1)
    )
      evidence.shared = true;
  for (const { piece, area } of solid) {
    const known = found.get(piece);
    if (known?.source === 'identity') continue;
    // An airport terminal, ahead of the occupants and shops in it: a hotel, a pharmacy and a
    // dozen cafés airside do not make it a hotel or a mall.
    const terminal = terminalEvidence(piece, area, checkpoints, services, () => contextOf(piece));
    if (terminal !== undefined) {
      found.set(piece, terminal);
      continue;
    }
    if (known !== undefined) continue;
    // A richer source that names the use outright needs no argument.
    const labels = buildingLabels(piece.feature);
    const named =
      USE_BY_POI[piece.feature.subclass ?? ''] ??
      labels.map((label) => USE_BY_POI[label]).find((use) => use !== undefined);
    if (named !== undefined && named !== 'apartments') {
      found.set(piece, { use: named, source: 'identity' });
      continue;
    }
    if (area >= MALL_AREA && (tenants.get(piece) ?? 0) >= MALL_TENANTS) {
      found.set(piece, { use: 'mall', source: 'tenants' });
      continue;
    }
    const context = contextOf(piece);
    const homes = labels.some((label) => HOME_LABELS.has(label));
    // A hall of residence on a campus is flats, whatever the land teaches.
    const land = context !== undefined && !homes ? LAND_USES[context] : undefined;
    if (land !== undefined && area >= MIN_CAMPUS_AREA) {
      found.set(piece, { use: land, source: 'land' });
      continue;
    }
    // Flats and offices the map calls that are towers of them whatever land they stand on.
    const form = fromForm(
      metersHigh(piece),
      homes
        ? 'residential'
        : labels.some((label) => WORK_LABELS.has(label))
          ? 'commercial'
          : context,
    );
    if (named !== undefined && form !== 'apartment_tower')
      found.set(piece, { use: named, source: 'identity' });
    else if (form !== undefined) found.set(piece, { use: form, source: 'form' });
  }
  return found;
}

/**
 * Whether a use takes over a building's exterior, or is a tenant behind an ordinary front. A use
 * argued from land or shape, or counted from a crowd of tenants, is about the whole building; a
 * use a POI names needs the building to be the size of one.
 */
export function useOwnsExterior(
  evidence: BuildingUseEvidence,
  scale: { area: number; height?: number; attached?: boolean },
): boolean {
  if (evidence.source === 'land' || evidence.source === 'form' || evidence.source === 'tenants')
    return true;
  if (evidence.use === 'hotel' && (scale.height ?? 0) >= HOTEL_HEIGHT) return true;
  // One of a row or a block with no height mapped, or one occupant among several: a building
  // of its street that the use moved into (a hotel in a palazzo, a school in a terrace),
  // whatever its size.
  if (
    ROW_TENANTS.has(evidence.use) &&
    (evidence.shared === true || (scale.attached === true && scale.height === undefined))
  )
    return false;
  return scale.area >= (EXTERIOR_AREA[evidence.use] ?? 0);
}

/**
 * The style an old town gives a named use, when the building already has one of its region's: a
 * hotel in Venice or an office in Prague is a building of that town, under its roof, while the
 * worldwide exteriors are modern and flat-roofed. The region's style says which towns those are:
 * one that pitches the roofs of its blocks up to some number of storeys ({@link TOWN_ROOF_LEVELS}
 * at least). A building taller than that is modern there too, and takes its use's exterior.
 */
function townStyle(
  current: string | undefined,
  use: BuildingUse,
  styles: ResolvedStylePack['archstyles'],
  scale: { area: number; height?: number },
): string | undefined {
  if (current === undefined || !TOWN_USES.has(use) || scale.area > TOWN_BLOCK_AREA)
    return undefined;
  let pitchedLevels = 0;
  for (const choice of styles[current]?.roof.choices ?? [])
    if (choice.type !== 'flat')
      pitchedLevels = Math.max(pitchedLevels, choice.when?.levelsMax ?? 0);
  if (pitchedLevels < TOWN_ROOF_LEVELS) return undefined;
  if (scale.height !== undefined && scale.height > (pitchedLevels + 0.5) * STOREY) return undefined;
  if (!PUBLIC_USES.has(use)) return current;
  const family = /^(.*\.regional\.[^.]+)\./.exec(current)?.[1];
  const civic = family === undefined ? undefined : `${family}.civic`;
  return civic !== undefined && styles[civic] !== undefined ? civic : current;
}

/**
 * Uses that move into the architecture of their city: a Milanese bank, a Paris ministry and a
 * Chicago office tower are in the styles of their streets. The rest (a station, a terminal, a
 * mall, a sports hall, a fire station) are recognized by a building of their own.
 */
const STYLED_USES: ReadonlySet<BuildingUse> = new Set<BuildingUse>([
  'office',
  'skyscraper',
  'apartments',
  'apartment_tower',
  'hotel',
  'hospital',
  'school',
  'theatre',
  'cinema',
  'museum',
  'civic',
  'library',
  'casino',
  'nightclub',
]);

/**
 * The class a use gives a building where a place's architectural styles are chosen, or undefined
 * for a use that says nothing of it or that is only a tenant ({@link useOwnsExterior}): a town's
 * museums and courts are read from other shares than its flats and shops.
 */
export function useStyleClass(
  evidence: BuildingUseEvidence | undefined,
  scale: { area: number; height?: number; attached?: boolean },
): string | undefined {
  if (evidence === undefined || !useOwnsExterior(evidence, scale)) return undefined;
  if (PUBLIC_USES.has(evidence.use) || evidence.use === 'cinema' || evidence.use === 'hospital')
    return 'civic';
  return evidence.use === 'hotel' || evidence.use === 'office' ? evidence.use : undefined;
}

/**
 * Give a building request its use. Packs without the style keep their architecture, and so does
 * a building too small to be anything but an ordinary one the use occupies (`scale`, when given).
 * In an old town the use keeps its region's own building ({@link townStyle}), and one that a place
 * builds in a named architectural style (`placed`) keeps that.
 */
export function applyBuildingUse(
  request: BuildingRequest,
  evidence: BuildingUseEvidence,
  styles: ResolvedStylePack['archstyles'],
  scale?: { area: number; height?: number; attached?: boolean; placed?: boolean },
): void {
  // Ahead of any tenant: a cafe in the lobby does not make the tower a cafe.
  request.interiorLabels = [evidence.use, ...(request.interiorLabels ?? [])];
  if (scale !== undefined && !useOwnsExterior(evidence, scale)) return;
  // A block of flats looks like its city: a Parisian one is Parisian. Only its inside changes.
  const style = USE_STYLES[evidence.use];
  if (style === undefined) return;
  // A regional place of worship is already in its region's stone and roof: keep it.
  if (evidence.use === 'place_of_worship' && /\.(worship|temple)(\.|$)/.test(request.style ?? ''))
    return;
  if (scale?.placed === true && STYLED_USES.has(evidence.use)) {
    request.labels = [evidence.use, ...request.labels];
    return;
  }
  const town =
    scale !== undefined ? townStyle(request.style, evidence.use, styles, scale) : undefined;
  if (town !== undefined) request.style = town;
  else if (styles[style] !== undefined) request.style = style;
  request.labels = [evidence.use, ...request.labels];
}

/**
 * Give a building request the use its owner declared (a map override's `use`, carried as the
 * feature's subclass). Nothing is argued from POIs, land or shape, so the answer is the same at
 * every tile level: the inside follows the use, and the outside does too unless the request
 * already names a style. Packs without the style keep their architecture.
 */
export function applyDeclaredBuildingUse(
  request: BuildingRequest,
  label: string,
  styles: ResolvedStylePack['archstyles'],
): void {
  const use: BuildingUse | undefined =
    USE_BY_POI[label] ?? (BUILDING_USES.has(label) ? (label as BuildingUse) : undefined);
  if (use !== undefined) request.interiorLabels = [use, ...(request.interiorLabels ?? [])];
  if (request.style !== undefined) return;
  const style = (use !== undefined ? USE_STYLES[use] : undefined) ?? DECLARED_STYLES[label];
  if (style === undefined || styles[style] === undefined) return;
  request.style = style;
  if (use !== undefined && !request.labels.includes(use)) request.labels = [use, ...request.labels];
}
