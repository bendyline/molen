/** Conservative POI-to-footprint association and local frontage estimates. */
import {
  pointInPolygon,
  polygonArea,
  polygonBounds,
  type TerrainPoiFeature,
  type TerrainSemanticPoint,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import {
  type BuildingRequest,
  hashString,
  type ResolvedStylePack,
  ringCentroid,
  type SignHours,
  type StorefrontRequest,
  type StorefrontSign,
  unit01,
  type Vec2,
} from '@bendyline/molen-worldgen/kernel';
import type { BuildingPiece } from './building-parts';
import type { BusinessCatalog, ResolvedBusiness } from './business-catalog';
import type { BusinessCategory } from './business-catalog-schema';
import type { NamedSign, SignNamer } from './sign-names';
import type { SignageNight, SignageStorefront } from './signage-schema';

/** Places that keep evening hours by their mapped class, whatever their catalog category. */
const NIGHTLIFE = new Set(['bar', 'pub', 'nightclub', 'biergarten', 'casino']);

/**
 * When a business is open (`SignHours`), by its mapped class and catalog category: a judgment of
 * typical hours, as no opening hours are mapped here.
 */
export function businessHours(category: BusinessCategory, poiClass: string | undefined): SignHours {
  // Casinos and hotels never close; theatres and clubs keep evening hours.
  if (category === 'casino' || category === 'hotel') return 'allHours';
  if (category === 'nightlife' || category === 'theatre') return 'nightlife';
  if (poiClass !== undefined && NIGHTLIFE.has(poiClass)) return 'nightlife';
  if (poiClass === 'fast_food') return 'fastFood';
  if (poiClass === 'fuel') return 'allHours';
  switch (category) {
    case 'restaurant':
      return 'restaurant';
    case 'cafe':
      return 'cafe';
    case 'grocery':
      return 'grocery';
    case 'pharmacy':
      return 'pharmacy';
    default:
      return 'retail';
  }
}

/**
 * A named sign's light and movement by the signage's night shares: names in mounted letters
 * are neon for its `neon` share, and neon for its `animated` share blinks or pulses. Without a
 * share the engine chooses as everywhere (worldgen `signLight`, `signEffect`).
 */
export function signNightShares(
  sign: Pick<StorefrontSign, 'style'>,
  key: string,
  night: SignageNight | undefined,
): Pick<StorefrontSign, 'light' | 'effect'> {
  if (night === undefined || (sign.style ?? 'plate') !== 'letters') return {};
  const draw = (salt: string): number => unit01(hashString(`${salt}:${key}`) >>> 0, 0);
  return {
    ...(night.neon !== undefined
      ? { light: draw('night-neon') < night.neon ? ('neon' as const) : ('letters' as const) }
      : {}),
    ...(night.animated !== undefined
      ? {
          effect:
            draw('night-animated') >= night.animated
              ? ('neon' as const)
              : draw('night-effect') < 0.5
                ? ('blink' as const)
                : ('pulse' as const),
        }
      : {}),
  };
}

/** Small shops that may hang an OPEN sign in the window, and the share that do. */
const OPEN_CATEGORIES: ReadonlySet<BusinessCategory> = new Set([
  'restaurant',
  'cafe',
  'grocery',
  'pharmacy',
  'shop',
]);
export const OPEN_SIGN_SHARE = 0.35;
/** What an OPEN sign says, by the signage's copy language; a language not listed has none. */
const OPEN_TEXT: Readonly<Record<string, string>> = { en: 'OPEN' };

interface Occupant {
  poi: TerrainPoiFeature;
  business: ResolvedBusiness;
  direct: boolean;
}
export type BuildingOccupants = Map<BuildingPiece, Occupant[]>;
function identity(poi: TerrainPoiFeature): string {
  return poi.id !== undefined
    ? `poi:${poi.id}`
    : `poi:${JSON.stringify([poi.name ?? '', poi.class, poi.point])}`;
}
function boundsContain(p: TerrainSemanticPoint, b: readonly number[]): boolean {
  return p[0] >= (b[0] ?? 0) && p[0] <= (b[2] ?? 0) && p[1] >= (b[1] ?? 0) && p[1] <= (b[3] ?? 0);
}
export function associateBusinesses(
  tile: TerrainSemanticTile,
  pieces: readonly BuildingPiece[],
  catalog: BusinessCatalog,
): BuildingOccupants {
  const output: BuildingOccupants = new Map();
  const candidates = pieces
    .filter((p) => (p.feature.minHeight ?? 0) < 2)
    .map((piece) => ({
      piece,
      bounds: polygonBounds(piece.polygon),
      area: polygonArea(piece.polygon),
    }));
  const seen = new Set<string>();
  for (const poi of tile.pois ?? []) {
    const key = identity(poi);
    if (seen.has(key)) continue;
    seen.add(key);
    const business = catalog.resolve(poi);
    if (!business) continue;
    const contained = candidates.filter(
      (c) => boundsContain(poi.point, c.bounds) && pointInPolygon(poi.point, c.piece.polygon),
    );
    const direct = contained.filter((c) => poi.id !== undefined && c.piece.feature.id === poi.id);
    const matches = direct.length ? direct : contained;
    // A direct source identity wins. Otherwise accept a unique containing footprint.
    matches.sort(
      (a, b) =>
        a.area - b.area || (String(a.piece.feature.id) < String(b.piece.feature.id) ? -1 : 1),
    );
    const chosen = matches[0];
    if (!chosen) continue;
    if (matches.length > 1) continue;
    const list = output.get(chosen.piece) ?? [];
    list.push({ poi, business, direct: direct.length > 0 });
    output.set(chosen.piece, list);
  }
  for (const piece of pieces) {
    if (output.has(piece)) continue;
    const business = catalog.resolve({
      class: piece.feature.subclass ?? piece.feature.class ?? 'building',
      name: piece.feature.name,
      brand: piece.feature.brand,
      brandId: piece.feature.brandId,
    });
    if (!business) continue;
    const point = ringCentroid(piece.polygon.outer);
    output.set(piece, [
      {
        poi: { ...piece.feature, class: piece.feature.class ?? 'building', point },
        business,
        direct: true,
      },
    ]);
  }
  return output;
}
/** A single-tenant footprint this large is a supermarket or a big box wherever it stands, m². */
const PURPOSE_BUILT_AREA = 600;

/** How far a frontage's road access counts in its score, in tile units. */
const ACCESS_REACH = 0.03;

const segmentsByRoads = new WeakMap<TerrainSemanticTile['transportation'], Float64Array>();

/**
 * A tile's surface road segments as [ax, az, bx, bz] runs, read once per tile: placing a frontage
 * for each business measured every edge of its building against every road in the tile.
 */
function roadSegments(tile: TerrainSemanticTile): Float64Array {
  const roads = tile.transportation;
  const known = segmentsByRoads.get(roads);
  if (known !== undefined) return known;
  let count = 0;
  for (const road of roads)
    if (!road.tunnel) for (const line of road.lines) count += Math.max(0, line.length - 1);
  const segments = new Float64Array(count * 4);
  let at = 0;
  for (const road of roads) {
    if (road.tunnel) continue;
    for (const line of road.lines)
      for (let j = 1; j < line.length; j++) {
        const a = line[j - 1] as Vec2,
          b = line[j] as Vec2;
        segments[at++] = a[0];
        segments[at++] = a[1];
        segments[at++] = b[0];
        segments[at++] = b[1];
      }
  }
  segmentsByRoads.set(roads, segments);
  return segments;
}

function frontagePoint(
  poi: TerrainPoiFeature,
  piece: BuildingPiece,
  tile: TerrainSemanticTile,
  size: number,
): Vec2 {
  const ring = piece.polygon.outer;
  const longest = Math.max(
    ...ring.map((a, i) => {
      const b = ring[(i + 1) % ring.length] as Vec2;
      return Math.hypot(b[0] - a[0], b[1] - a[1]);
    }),
  );
  const minimum = Math.min(longest, 6 / size);
  // Road access counts only up to ACCESS_REACH, and every candidate point lies on the outline:
  // segments farther than that from the outline's bounds cannot change a score.
  let minX = Number.POSITIVE_INFINITY,
    minZ = Number.POSITIVE_INFINITY,
    maxX = Number.NEGATIVE_INFINITY,
    maxZ = Number.NEGATIVE_INFINITY;
  for (const [x, z] of ring) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const reach = ACCESS_REACH * 1.01;
  const segments = roadSegments(tile);
  const near: number[] = [];
  for (let k = 0; k < segments.length; k += 4) {
    const ax = segments[k] as number,
      az = segments[k + 1] as number,
      bx = segments[k + 2] as number,
      bz = segments[k + 3] as number;
    if (
      (ax < bx ? bx : ax) < minX - reach ||
      (ax < bx ? ax : bx) > maxX + reach ||
      (az < bz ? bz : az) < minZ - reach ||
      (az < bz ? az : bz) > maxZ + reach
    )
      continue;
    near.push(ax, az, bx, bz);
  }
  let best: { point: Vec2; score: number } | undefined;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i] as Vec2,
      b = ring[(i + 1) % ring.length] as Vec2;
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    if (length < Math.max(1e-8, minimum)) continue;
    const t = Math.max(
      0.15,
      Math.min(0.85, ((poi.point[0] - a[0]) * dx + (poi.point[1] - a[1]) * dz) / (length * length)),
    );
    const point: Vec2 = [a[0] + dx * t, a[1] + dz * t];
    let access = Number.POSITIVE_INFINITY;
    for (let k = 0; k < near.length; k += 4) {
      const rax = near[k] as number,
        raz = near[k + 1] as number,
        rx = (near[k + 2] as number) - rax,
        rz = (near[k + 3] as number) - raz;
      const rt = Math.max(
        0,
        Math.min(1, ((point[0] - rax) * rx + (point[1] - raz) * rz) / (rx * rx + rz * rz || 1)),
      );
      access = Math.min(access, Math.hypot(point[0] - rax - rt * rx, point[1] - raz - rt * rz));
    }
    const distance = Math.hypot(point[0] - poi.point[0], point[1] - poi.point[1]);
    const score = distance + Math.min(access, ACCESS_REACH) * 0.45;
    if (!best || score < best.score) best = { point, score };
  }
  return best?.point ?? poi.point;
}
export function applyBusinessAppearance(
  request: BuildingRequest,
  piece: BuildingPiece,
  occupants: readonly Occupant[],
  tile: TerrainSemanticTile,
  size: number,
  styles: ResolvedStylePack['archstyles'],
  /** Sets mapped names on the signs; without it every sign keeps its descriptor text. */
  namer?: SignNamer,
  /**
   * What is known of the building itself. With it, only a purpose-built shop takes a store's
   * shell and colors: one that stands free on retail land, is a chain's own building, or is the
   * size of a supermarket. A shop in a row or under flats keeps its building and gains a
   * frontage. Without it every low building with a business is a store, as before.
   */
  setting?: { attached: boolean; retailLand: boolean; areaM2: number },
  /**
   * The region's storefront signage (`SignageStorefront`): more projecting signs or tall ones,
   * bays capped by rank with the rest stacked up the wall, a sign on a side wall or the roof.
   * Without it, storefronts sign as before.
   */
  signage?: SignageStorefront,
  /** The signage's copy language (`en` the default), for OPEN signs. */
  language?: string,
  /** The signage's night shares; omitted ones keep the engine's defaults. */
  night?: SignageNight,
): void {
  if (!occupants.length) return;
  const openText = signage !== undefined ? OPEN_TEXT[language ?? 'en'] : undefined;
  request.interiorLabels = [
    ...new Set(
      [...occupants]
        .sort(
          (a, b) =>
            Number(b.direct) - Number(a.direct) ||
            (identity(a.poi) < identity(b.poi) ? -1 : identity(a.poi) > identity(b.poi) ? 1 : 0),
        )
        .flatMap((o) => [o.poi.class, o.business.category]),
    ),
  ];
  const host = occupants.find((o) => o.direct && o.business.category === 'grocery');
  const signs = host
    ? occupants.filter((o) => o === host || !['cafe', 'pharmacy'].includes(o.business.category))
    : occupants;
  const kind = piece.feature.subclass ?? piece.feature.class ?? 'building';
  const storeEnvelope =
    [
      'building',
      'yes',
      'unknown',
      'commercial',
      'retail',
      'shop',
      'supermarket',
      'grocery',
      'fast_food',
      'restaurant',
      'cafe',
      'pharmacy',
      'department_store',
      'mall',
      'shopping_centre',
      'shopping_center',
      'outlet_mall',
      'strip_mall',
      'wholesale',
      'electronics',
      'doityourself',
      'furniture',
      'clothes',
      'sports',
      'pet',
      'variety_store',
      'chemist',
    ].includes(kind) &&
    (request.levels ?? 1) <= 2 &&
    (request.height ?? 6) <= 14;
  const mallEnvelope = [
    'mall',
    'shopping_centre',
    'shopping_center',
    'outlet_mall',
    'strip_mall',
  ].includes(kind);
  // A ground-floor business must not turn an apartment/office tower into a low store shell.
  if (storeEnvelope && !mallEnvelope)
    request.labels = [
      ...new Set([
        ...occupants.map((o) => (o.business.category === 'grocery' ? 'supermarket' : o.poi.class)),
        ...request.labels,
      ]),
    ];
  // Only a directly identified host can select identity-specific massing. A coffee shop
  // inside a mall must not shrink the entire mall to a restaurant. Custom packs may omit
  // these styles, in which case their selected/default architectural rules stay valid.
  const direct = occupants.filter((o) => o.direct);
  const hostStyle = direct.length === 1 ? direct[0]?.business.style : undefined;
  const preferredStyle = hostStyle ?? 'molen.worldgen.generic.store';
  const purposeBuilt =
    setting === undefined ||
    (!setting.attached &&
      (setting.retailLand ||
        setting.areaM2 >= PURPOSE_BUILT_AREA ||
        direct.some((o) => o.business.profile !== undefined)));

  if (purposeBuilt && storeEnvelope && styles[preferredStyle] && (hostStyle || !mallEnvelope))
    request.style = preferredStyle;
  const standalone = signs.length === 1 ? signs[0] : undefined;
  if (purposeBuilt && storeEnvelope && standalone?.direct && standalone.business.profile)
    request.appearance = {
      wall: standalone.business.profile.wall,
      trim: standalone.business.profile.accent,
    };
  const used = new Set<string>();
  const shown = signs.filter((o) => {
    const [u, v] = o.poi.point;
    if (request.clipped && (u < 0 || v < 0 || u >= 1 || v >= 1)) return false;
    const key = identity(o.poi);
    if (used.has(key)) return false;
    used.add(key);
    return true;
  });
  const named = new Map<Occupant, NamedSign>();
  if (namer !== undefined)
    for (const o of shown) {
      const sign = namer.sign(o.poi, o.business, signage);
      if (sign !== undefined) named.set(o, sign);
    }
  // Past twelve tenants, names are what a street reads: a building's own business, then chains,
  // then other named places, before descriptor-only signs. Without names, identity order as ever.
  const rank = (o: Occupant): number =>
    (o.direct ? 4 : 0) + (o.business.profile ? 2 : 0) + (named.has(o) ? 1 : 0);
  request.storefronts = shown
    .sort(
      (a, b) =>
        (namer !== undefined ? rank(b) - rank(a) : 0) ||
        (identity(a.poi) < identity(b.poi) ? -1 : 1),
    )
    .slice(0, 12)
    .map((o): StorefrontRequest => {
      const p = frontagePoint(o.poi, piece, tile, size);
      const sign = named.get(o);
      const hours = businessHours(o.business.category, o.poi.class);
      const open =
        sign !== undefined &&
        openText !== undefined &&
        OPEN_CATEGORIES.has(o.business.category) &&
        unit01(hashString(`open:${identity(o.poi)}`) >>> 0, 0) < OPEN_SIGN_SHARE;
      return {
        identity: identity(o.poi),
        at: [p[0] * size, p[1] * size],
        signModel: o.business.sign,
        // A named place's fascia, canopy and pilasters take the color its look gives them: its
        // plate where sign and band read as one, another behind a board with a shape of its own.
        // A chain's accent is its descriptor's.
        accent: sign?.accent ?? o.business.accent,
        width: standalone ? (o.business.width ?? 18) : (o.business.sharedWidth ?? 9),
        ...(sign !== undefined
          ? { sign: { ...sign.sign, hours, ...signNightShares(sign.sign, identity(o.poi), night) } }
          : {}),
        ...(open ? { open: { text: openText as string, hours } } : {}),
      };
    });
  if (signage !== undefined && named.size > 0) {
    // The rank a storefront came in is its claim on a bay.
    request.storefronts?.forEach((storefront, rank) => {
      storefront.rank = rank;
    });
    const seed = hashString(`signage:${request.identity}`) >>> 0;
    const wallEdge =
      unit01(seed, 0) < (signage.wall ?? 0) ? signWall(request, tile, size) : undefined;
    const roof = unit01(seed, 1) < (signage.roof ?? 0);
    if (
      signage.baysPerEdge !== undefined ||
      signage.stack === true ||
      wallEdge !== undefined ||
      roof
    )
      request.signage = {
        ...(signage.baysPerEdge !== undefined ? { baysPerEdge: signage.baysPerEdge } : {}),
        ...(signage.stack === true ? { stack: true } : {}),
        ...(wallEdge !== undefined ? { wallEdge } : {}),
        ...(roof ? { roof: true } : {}),
      };
  }
}

/** A side wall shorter than this carries no sign, and one farther from a street is not read, m. */
const SIGN_WALL_MIN = 6;
const SIGN_WALL_REACH = 35;

/**
 * A wall of a shop building that a large sign is read from: free (no neighbour against it, not a
 * cut seam), not the frontage its storefronts are on, at least `SIGN_WALL_MIN` long, and facing
 * a street within `SIGN_WALL_REACH`. The nearest such wall, as an index into `request.outline`.
 */
function signWall(
  request: BuildingRequest,
  tile: TerrainSemanticTile,
  size: number,
): number | undefined {
  const outline = request.outline;
  const closed = new Set([...(request.partyEdges ?? []), ...(request.seamEdges ?? [])]);
  // The frontage: each storefront's nearest edge.
  for (const storefront of request.storefronts ?? []) {
    let best = -1,
      nearest = Infinity;
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i] as Vec2,
        b = outline[(i + 1) % outline.length] as Vec2;
      const distance = segmentDistance(storefront.at, a, b);
      if (distance < nearest) {
        nearest = distance;
        best = i;
      }
    }
    if (best >= 0) closed.add(best);
  }
  const segments = roadSegments(tile);
  /** Distance from a local point (meters) to the nearest road, meters. */
  const road = (point: Vec2): number => {
    let distance = Infinity;
    for (let k = 0; k < segments.length; k += 4)
      distance = Math.min(
        distance,
        segmentDistance(
          point,
          [(segments[k] as number) * size, (segments[k + 1] as number) * size],
          [(segments[k + 2] as number) * size, (segments[k + 3] as number) * size],
        ),
      );
    return distance;
  };
  let area = 0;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i] as Vec2,
      b = outline[(i + 1) % outline.length] as Vec2;
    area += a[0] * b[1] - b[0] * a[1];
  }
  const winding = area >= 0 ? 1 : -1;
  let chosen: { edge: number; distance: number } | undefined;
  for (let i = 0; i < outline.length; i++) {
    if (closed.has(i)) continue;
    const a = outline[i] as Vec2,
      b = outline[(i + 1) % outline.length] as Vec2;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < SIGN_WALL_MIN) continue;
    const nx = ((b[1] - a[1]) / length) * winding,
      nz = (-(b[0] - a[0]) / length) * winding;
    const mid: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const here = road(mid);
    // Faces the street: a step out from the wall comes nearer to it.
    const out = road([mid[0] + nx * 6, mid[1] + nz * 6]);
    if (here > SIGN_WALL_REACH || out > here - 3) continue;
    if (chosen === undefined || here < chosen.distance) chosen = { edge: i, distance: here };
  }
  return chosen?.edge;
}

function segmentDistance(p: Vec2, a: Vec2, b: Vec2): number {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const t = Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)),
  );
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
}
