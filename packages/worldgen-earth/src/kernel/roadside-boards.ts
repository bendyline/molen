/**
 * Free-standing signs by the road: billboards and poster boards where a region has them, and pole
 * signs for free-standing shops on main roads. Boards stand at stations fixed on the world grid
 * along each road, so neighbouring tiles agree on them, and each is owned by the one tile it
 * stands in. What a face shows is drawn from the board's seed by the region's weights:
 *
 * - `place`: a mapped business in the same tile, its name in its own storefront look and only
 *   facts from the map under it (its street, how far, which way). Never a slogan or a number.
 * - `invented`: an advertiser from the invented roster, with a slogan, and a telephone number
 *   only from a range set aside for fiction where the region has one.
 * - `service`, `vacant`, `abstract`: an offer with no name, an empty board, a picture.
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  isTransportLink,
  pointInPolygon,
  polygonBounds,
  roadWidth,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
  transportKind,
  WEB_MERCATOR_EARTH_RADIUS_METERS,
} from '@bendyline/molen-terrain/kernel';
import {
  type BoardFace,
  type BoardRequest,
  type BuildingRequest,
  type GlyphAtlasSet,
  hashString,
  type StorefrontSign,
  unit01,
  type Vec2,
} from '@bendyline/molen-worldgen/kernel';
import { normalizeBusinessName } from './business-names';
import { distance, InfillBins } from './infill-geometry';
import { contextLabelAt } from './labels';
import type { TileGeometry } from './semantic-adapter';
import { fictionalNumber, type Signage, type SignageProfileAt } from './signage';
import type { SignageBoardKind, SignageContent, SignageRoad } from './signage-schema';

/** The most boards a tile stands, best-ranked first. */
const MOST_BOARDS = 24;
/** A board keeps this far (meters) from where another road crosses or joins its own. */
const JUNCTION_CLEAR = 22;
/** Boards keep this far apart, as a share of the wider one's width, and at least so far, meters. */
const SPACING_SHARE = 1.6;
const SPACING_MIN = 12;
/** A tile owns the boards that stand at least this far (meters) inside its edges. */
const OWNER_MARGIN = 2;
/** Where along the road (meters from its station) a board may stand instead, in order tried. */
const SHIFTS = [0, 30, -30, 60, -60, 90, -90];
/** How far a board's first face turns from looking along the road toward it, radians. */
const TOE = 0.35;
/** A shop's pole sign stands within this far of a main road, and this far back from its edge. */
const PYLON_REACH = 60;
const PYLON_SETBACK = 3.5;
/** A shop whose front stands nearer its road than this past the pole sign's place has none, m. */
const PYLON_FORECOURT = 10;
/** Land no board stands on unless a kind names it. */
const QUIET_LAND = new Set([
  'residential',
  'park',
  'garden',
  'cemetery',
  'grave_yard',
  'school',
  'kindergarten',
  'university',
  'college',
  'education',
  'religious',
  'hospital',
  'nature_reserve',
  'protected_area',
  'national_park',
  'zoo',
  'playground',
]);
/** Colors of boards for unnamed offers and pictures, plate and ink. */
const PALETTES: readonly [string, string][] = [
  ['#1f3f5b', '#f4ead5'],
  ['#b8312f', '#ffffff'],
  ['#2e5b3f', '#f2e8d0'],
  ['#e8b330', '#2c2a26'],
  ['#f2efe8', '#1d4f8c'],
  ['#2a2d31', '#f2efe8'],
  ['#6b2f45', '#f6e7d0'],
  ['#0f6b6b', '#f3efe2'],
];
/** Seeded boards keep this far (meters) from a mapped one. */
const MAPPED_CLEAR = 60;
interface MappedForm {
  mount: BoardRequest['mount'];
  width: number;
  height: number;
  clearance: number;
}
/** What a mapped `advertising=*` value stands as; a value not listed (a column) is left out. */
const MAPPED_FORMS: Record<string, MappedForm | undefined> = {
  billboard: { mount: 'posts', width: 6, height: 3, clearance: 2.5 },
  board: { mount: 'posts', width: 4, height: 3, clearance: 1.2 },
  poster_box: { mount: 'stand', width: 1.2, height: 1.76, clearance: 0.4 },
  screen: { mount: 'stand', width: 1.2, height: 1.76, clearance: 0.4 },
  totem: { mount: 'stand', width: 1, height: 2.4, clearance: 0.3 },
};
const PICTURES = ['star', 'heart', 'sun', 'leaf', 'gem', 'note', 'flame', 'crown', 'anchor', 'cup'];

/** A road's class as signage profiles name it, or undefined for one no board stands by. */
export function signageRoad(road: TerrainTransportationFeature): SignageRoad | undefined {
  if (road.tunnel === true || road.bridge === true || isTransportLink(road)) return undefined;
  const kind = transportKind(road);
  if (kind === 'motorway') return 'motorway';
  if (kind !== 'street') return undefined;
  const label = road.subclass ?? road.class;
  if (/^trunk/.test(label)) return 'trunk';
  if (/^primary/.test(label) || label === 'major_road') return 'primary';
  if (/^secondary/.test(label) || label === 'medium_road') return 'secondary';
  if (/^(tertiary|unclassified)/.test(label)) return 'street';
  return undefined;
}

interface Way {
  index: number;
  a: Vec2;
  b: Vec2;
  /** Half the road's width, world units. */
  half: number;
  /** A road cars use (not a path, a rail line or a driveway): what makes a junction. */
  car: boolean;
}

interface Candidate {
  identity: string;
  seed: number;
  at: Vec2;
  yaw: number;
  width: number;
  board: Omit<BoardRequest, 'faces' | 'identity' | 'at' | 'yaw'>;
  /** A shop's own pole sign: its faces are its storefront's. */
  store?: { sign: StorefrontSign; rows: StorefrontSign[] };
  /** Mapped (OSM `advertising=*`): stands first, and seeded boards keep clear of it. */
  mapped?: boolean;
  /** Mapped as a screen (`advertising=screen`). */
  screen?: boolean;
}

/** The share of roadside bulletins (pole boards) that are screens. */
const DIGITAL_BULLETINS = 0.2;
/** A screen shows this many faces in turn. */
const SCREEN_SLIDES = 3;

/** What the planner needs to know about the tile and the region. */
export interface RoadsideBoardsInput {
  tile: TerrainSemanticTile;
  geom: TileGeometry;
  /** The tile's building requests, their storefronts already signed. */
  buildings: readonly BuildingRequest[];
  signage: Signage;
  at: SignageProfileAt;
  glyphs: GlyphAtlasSet;
  /** Counts of stations that stood no board, by why (for review tools and tests). */
  stats?: Record<string, number>;
}

/** The tile's free-standing signs (see the module comment), in identity order. */
export function roadsideBoards(input: RoadsideBoardsInput): BoardRequest[] {
  const { tile, geom, buildings, signage, glyphs } = input;
  const { profile, id: profileId } = input.at;
  if (geom.levelBelowMax !== 0 || !(geom.size > 0) || !(geom.metersPerUnit > 0)) return [];
  const kinds = profile.roadside?.boards ?? [];
  const pylons = profile.roadside?.pylons ?? 0;
  const advertising = (tile.pois ?? []).filter((poi) => {
    const kind = poi.tags?.advertising;
    return kind !== undefined && MAPPED_FORMS[kind] !== undefined;
  });
  if (kinds.length === 0 && pylons <= 0 && advertising.length === 0) return [];
  const size = geom.size;
  // World units per meter here: the projection's stretch at the tile's latitude.
  const northing =
    (geom.originZ + size / 2) / geom.metersPerUnit / WEB_MERCATOR_EARTH_RADIUS_METERS;
  const unit = (geom.metersPerUnit * (dmath.exp(northing) + dmath.exp(-northing))) / 2;
  const world = (point: Vec2): string =>
    `${Math.round((geom.originX + point[0]) / geom.metersPerUnit)}:${Math.round((geom.originZ + point[1]) / geom.metersPerUnit)}`;

  // Roads, buildings and water in tile meters.
  const ways = new InfillBins<Way>(size);
  tile.transportation.forEach((road, index) => {
    if (road.tunnel === true) return;
    const half = (roadWidth(road.class, road.width) / 2) * unit;
    const kind = transportKind(road);
    const car =
      (kind === 'street' || kind === 'motorway') &&
      !/service/.test(`${road.subclass ?? ''} ${road.service ?? ''}`);
    for (const line of road.lines)
      for (let k = 1; k < line.length; k++) {
        const a: Vec2 = [(line[k - 1] as Vec2)[0] * size, (line[k - 1] as Vec2)[1] * size],
          b: Vec2 = [(line[k] as Vec2)[0] * size, (line[k] as Vec2)[1] * size];
        ways.add({ index, a, b, half, car }, [
          Math.min(a[0], b[0]) - half,
          Math.min(a[1], b[1]) - half,
          Math.max(a[0], b[0]) + half,
          Math.max(a[1], b[1]) + half,
        ]);
      }
  });
  const solids = new InfillBins<TerrainSemanticPolygon>(size);
  const addSolid = (polygon: TerrainSemanticPolygon): void => {
    const bounds = polygonBounds(polygon);
    solids.add(polygon, [
      (bounds[0] ?? 0) * size,
      (bounds[1] ?? 0) * size,
      (bounds[2] ?? 0) * size,
      (bounds[3] ?? 0) * size,
    ]);
  };
  for (const building of tile.buildings) for (const polygon of building.polygons) addSolid(polygon);
  for (const water of tile.water) for (const polygon of water.polygons ?? []) addSolid(polygon);
  /** Whether a point (tile meters) is clear of buildings and water by `margin`. */
  const open = (point: Vec2, margin: number): boolean => {
    for (const polygon of solids.query([
      point[0] - margin,
      point[1] - margin,
      point[0] + margin,
      point[1] + margin,
    ])) {
      const uv: Vec2 = [point[0] / size, point[1] / size];
      if (pointInPolygon(uv, polygon)) return false;
      for (const ring of [polygon.outer, ...(polygon.holes ?? [])])
        for (let k = 0; k < ring.length; k++) {
          const a = ring[k] as Vec2,
            b = ring[(k + 1) % ring.length] as Vec2;
          if (distance(point, [a[0] * size, a[1] * size], [b[0] * size, b[1] * size]) < margin)
            return false;
        }
    }
    return true;
  };
  /** Whether a point (tile meters) is clear of every road by `margin` past its edge. */
  const offRoad = (point: Vec2, margin: number, skip?: number): boolean =>
    ways
      .query([point[0] - 40, point[1] - 40, point[0] + 40, point[1] + 40])
      .every(
        (way) => way.index === skip || distance(point, way.a, way.b) >= way.half + margin * unit,
      );
  const margin = (OWNER_MARGIN * unit) / size;
  const owns = (point: Vec2): boolean => {
    const u = point[0] / size,
      v = point[1] / size;
    return u >= margin && v >= margin && u < 1 - margin && v < 1 - margin;
  };

  const reject = (reason: string): undefined => {
    if (input.stats !== undefined) input.stats[reason] = (input.stats[reason] ?? 0) + 1;
    return undefined;
  };
  const candidates: Candidate[] = [];
  // Mapped boards stand where the map has them, facing their mapped way or the nearest road.
  for (const poi of advertising) {
    const [u, v] = poi.point;
    if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
    const form = MAPPED_FORMS[poi.tags?.advertising as string] as MappedForm;
    const at: Vec2 = [u * size, v * size];
    let yaw = poi.heading;
    if (yaw === undefined) {
      let nearest = Infinity;
      for (const way of ways.query([at[0] - 60, at[1] - 60, at[0] + 60, at[1] + 60])) {
        const d = distance(at, way.a, way.b);
        if (d < nearest) {
          nearest = d;
          // Face the road: the way from the board to its nearest point on the line.
          const dx = way.b[0] - way.a[0],
            dz = way.b[1] - way.a[1];
          const t = Math.max(
            0,
            Math.min(
              1,
              ((at[0] - way.a[0]) * dx + (at[1] - way.a[1]) * dz) / (dx * dx + dz * dz || 1),
            ),
          );
          yaw = dmath.atan2(way.a[0] + t * dx - at[0], way.a[1] + t * dz - at[1]);
        }
      }
    }
    const identity = `board:mapped:${world(at)}`;
    candidates.push({
      identity,
      seed: hashString(identity) >>> 0,
      at,
      yaw: yaw ?? 0,
      width: form.width * unit,
      board: {
        mount: form.mount,
        width: form.width * unit,
        height: form.height * unit,
        clearance: form.clearance * unit,
        frame: '#4a4f55',
      },
      mapped: true,
      ...(poi.tags?.advertising === 'screen' ? { screen: true } : {}),
    });
  }
  // Billboards and poster boards at world-anchored stations along each road.
  tile.transportation.forEach((road, index) => {
    const kind = signageRoad(road);
    if (kind === undefined) return;
    const half = (roadWidth(road.class, road.width) / 2) * unit;
    for (const spec of kinds) {
      if (!spec.roads.includes(kind) || !(spec.perKm > 0)) continue;
      const spacing = (1000 / spec.perKm) * unit;
      const phase = unit01(hashString(`board:${profileId}:${spec.id}`) >>> 0, 0) * spacing;
      for (const line of road.lines) {
        const points = line.map((p): Vec2 => [(p as Vec2)[0] * size, (p as Vec2)[1] * size]);
        for (const station of stations(points, [geom.originX, geom.originZ], spacing, phase)) {
          // A station that cannot stand a board (a junction, a building) tries a little way
          // along the road either side, within its own segment, before it gives up.
          for (const shift of SHIFTS) {
            const t = station.t + (shift * unit) / station.length;
            if (t < 0 || t > 1) continue;
            const candidate = boardAt(
              spec,
              {
                at: [
                  station.at[0] + station.dir[0] * shift * unit,
                  station.at[1] + station.dir[1] * shift * unit,
                ],
                dir: station.dir,
              },
              half,
              index,
              station.at,
            );
            if (candidate !== undefined) {
              candidates.push(candidate);
              break;
            }
          }
        }
      }
    }
  });

  function boardAt(
    spec: SignageBoardKind,
    station: { at: Vec2; dir: Vec2 },
    half: number,
    index: number,
    /** The station's own point: what names the board, wherever along the road it stands. */
    origin: Vec2,
  ): Candidate | undefined {
    const identity = `board:${profileId}:${spec.id}:${world(origin)}`;
    const seed = hashString(identity) >>> 0;
    const side = unit01(seed, 0) < 0.5 ? 1 : -1;
    const [dx, dz] = station.dir;
    const nx = -dz,
      nz = dx;
    const toward = -side;
    // How it stands to the road (the kind's `facing`): across it, a face looking back along it at
    // the traffic coming each way, turned a little toward it; square to it, one face to the road;
    // or, a street panel, across the pavement with a face to each way along it.
    const facing =
      spec.facing ?? (spec.mount === 'pole' ? 'traffic' : spec.mount === 'posts' ? 'road' : null);
    const along = facing !== 'road';
    const turn = facing === 'traffic' ? TOE : 0;
    const fx = along ? -dx * dmath.cos(turn) + nx * toward * dmath.sin(turn) : nx * toward,
      fz = along ? -dz * dmath.cos(turn) + nz * toward * dmath.sin(turn) : nz * toward;
    const yaw = dmath.atan2(fx, fz);
    const rx = dmath.cos(yaw),
      rz = -dmath.sin(yaw);
    const width = spec.width * unit;
    const reach = Math.abs(rx * nx + rz * nz) * (width / 2);
    const offset = half + spec.setback * unit + reach + 0.5 * unit;
    const at: Vec2 = [station.at[0] + nx * side * offset, station.at[1] + nz * side * offset];
    if (!owns(at)) return reject('owner');
    // Not where another road crosses or joins: a parallel carriageway is no junction.
    const crossing = ways
      .query([
        station.at[0] - JUNCTION_CLEAR * unit,
        station.at[1] - JUNCTION_CLEAR * unit,
        station.at[0] + JUNCTION_CLEAR * unit,
        station.at[1] + JUNCTION_CLEAR * unit,
      ])
      .some((way) => {
        if (way.index === index || !way.car) return false;
        const length = Math.hypot(way.b[0] - way.a[0], way.b[1] - way.a[1]) || 1;
        const parallel =
          Math.abs(((way.b[0] - way.a[0]) * dx + (way.b[1] - way.a[1]) * dz) / length) > 0.8;
        return !parallel && distance(station.at, way.a, way.b) < JUNCTION_CLEAR * unit;
      });
    if (crossing) return reject('junction');
    const ends: Vec2[] = [
      [at[0] + rx * (width / 2), at[1] + rz * (width / 2)],
      [at[0] - rx * (width / 2), at[1] - rz * (width / 2)],
      at,
    ];
    if (!ends.every((end) => offRoad(end, 1))) return reject('road');
    if (!ends.every((end) => open(end, 1.5 * unit))) return reject('building');
    const label = contextLabelAt([at[0] / size, at[1] / size], tile.landcover) ?? 'open';
    if (spec.contexts !== undefined ? !spec.contexts.includes(label) : QUIET_LAND.has(label))
      return reject(`land:${label}`);
    return {
      identity,
      seed,
      at,
      yaw,
      width,
      board: {
        mount: spec.mount,
        width,
        height: spec.height * unit,
        clearance: spec.clearance * unit,
        frame: spec.frame,
      },
    };
  }

  // A free-standing shop by a main road has its own pole sign; a row of them, a pylon.
  if (pylons > 0)
    for (const building of buildings) {
      const signed = (building.storefronts ?? []).filter((front) => front.sign !== undefined);
      const first = signed[0];
      if (first?.sign === undefined || (building.partyEdges ?? []).length > 0) continue;
      const seed = hashString(`pylon:${building.identity}`) >>> 0;
      if (unit01(seed, 0) >= pylons) continue;
      let best: { way: Way; distance: number } | undefined;
      for (const way of ways.query([
        first.at[0] - PYLON_REACH * unit,
        first.at[1] - PYLON_REACH * unit,
        first.at[0] + PYLON_REACH * unit,
        first.at[1] + PYLON_REACH * unit,
      ])) {
        const kind = signageRoad(tile.transportation[way.index] as TerrainTransportationFeature);
        if (kind === undefined || kind === 'street' || kind === 'motorway') continue;
        const d = distance(first.at, way.a, way.b);
        if (d < PYLON_REACH * unit && (best === undefined || d < best.distance))
          best = { way, distance: d };
      }
      if (best === undefined) continue;
      const { a, b } = best.way;
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const dx = (b[0] - a[0]) / length,
        dz = (b[1] - a[1]) / length;
      const t = Math.max(
        0,
        Math.min(length, (first.at[0] - a[0]) * dx + (first.at[1] - a[1]) * dz),
      );
      const foot: Vec2 = [a[0] + dx * t, a[1] + dz * t];
      const away = Math.hypot(first.at[0] - foot[0], first.at[1] - foot[1]) || 1;
      const back = best.way.half + PYLON_SETBACK * unit;
      // A shop on the pavement has no room for one: a pole sign stands in a forecourt or car park.
      if (away <= back + PYLON_FORECOURT * unit) continue;
      const at: Vec2 = [
        foot[0] + ((first.at[0] - foot[0]) / away) * back,
        foot[1] + ((first.at[1] - foot[1]) / away) * back,
      ];
      const strip = signed.length >= 3;
      const width = (strip ? 2.6 : 3.2) * unit;
      if (!owns(at) || !offRoad(at, 1) || !open(at, 1.2 * unit)) continue;
      candidates.push({
        identity: `pylon:${building.identity}`,
        seed,
        at,
        // Faces look along the road, one each way.
        yaw: dmath.atan2(dx, dz),
        width,
        board: strip
          ? { mount: 'pylon', width, height: 5.2 * unit, clearance: 0.9 * unit, frame: '#5b6168' }
          : { mount: 'pole', width, height: 2.2 * unit, clearance: 5.4 * unit, frame: '#5b6168' },
        store: {
          sign: first.sign,
          rows: signed
            .slice(1, 5)
            .flatMap((front) => (front.sign !== undefined ? [front.sign] : [])),
        },
      });
    }

  // Best-ranked first, each clear of the others, up to the tile's most.
  candidates.sort((a, b) => {
    const ra = a.mapped === true ? -1 : unit01(a.seed, 3),
      rb = b.mapped === true ? -1 : unit01(b.seed, 3);
    return ra !== rb ? ra - rb : a.identity < b.identity ? -1 : 1;
  });
  const kept: Candidate[] = [];
  for (const candidate of candidates) {
    if (kept.length >= MOST_BOARDS) break;
    const clear = kept.every((other) => {
      const apart = Math.max(
        (other.mapped === true && candidate.mapped !== true ? MAPPED_CLEAR : SPACING_MIN) * unit,
        Math.max(other.width, candidate.width) * SPACING_SHARE,
      );
      return Math.hypot(other.at[0] - candidate.at[0], other.at[1] - candidate.at[1]) >= apart;
    });
    if (clear) kept.push(candidate);
  }

  const content = profile.content ?? {};
  const faces = boardContent(tile, geom, buildings, signage, glyphs, content, unit);
  return kept
    .map((candidate): BoardRequest => {
      const { identity, at, yaw, board } = candidate;
      if (candidate.store !== undefined) {
        const face = storeFace(candidate.store.sign);
        return {
          identity,
          at,
          yaw,
          ...board,
          faces: [face],
          ...(board.mount === 'pylon' && candidate.store.rows.length > 0
            ? { rows: candidate.store.rows.map(storeFace) }
            : {}),
          // A shop's pole sign or pylon is a cabinet lit from inside.
          light: 'back',
        };
      }
      // A mapped screen, and a share of roadside bulletins, show their faces in turn.
      const screen =
        candidate.screen === true ||
        (candidate.mapped !== true &&
          board.mount === 'pole' &&
          unit01(candidate.seed, 7) < (profile.night?.digital ?? DIGITAL_BULLETINS));
      if (screen)
        return {
          identity,
          at,
          yaw,
          ...board,
          faces: [faces(candidate, 0), faces(candidate, 1)],
          light: 'screen',
          slides: Array.from({ length: SCREEN_SLIDES - 1 }, (_, i) => faces(candidate, 2 + i)),
        };
      return {
        identity,
        at,
        yaw,
        ...board,
        faces: [faces(candidate, 0), faces(candidate, 1)],
      };
    })
    .sort((a, b) => (a.identity < b.identity ? -1 : a.identity > b.identity ? 1 : 0));
}

/** A storefront's sign as a board face: its name in its own look. */
function storeFace(sign: StorefrontSign): BoardFace {
  return {
    plate: sign.plate,
    ink: sign.ink,
    text: sign.text,
    ...(sign.font !== undefined ? { font: sign.font } : {}),
    ...(sign.letterSpacing !== undefined ? { letterSpacing: sign.letterSpacing } : {}),
    ...(sign.second !== undefined ? { second: sign.second } : {}),
    ...(sign.icon !== undefined ? { icon: sign.icon } : {}),
    ...(sign.stripe !== undefined ? { accent: sign.stripe } : {}),
  };
}

/** Stations every `spacing` along a polyline, fixed on the world's axes so tiles agree on them. */
function stations(
  points: readonly Vec2[],
  origin: readonly [number, number],
  spacing: number,
  phase: number,
): { at: Vec2; dir: Vec2; t: number; length: number }[] {
  const result: { at: Vec2; dir: Vec2; t: number; length: number }[] = [];
  for (let i = 1; i < points.length && result.length < 32; i++) {
    const a = points[i - 1] as Vec2,
      b = points[i] as Vec2;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 1e-6) continue;
    const axis = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? 0 : 1;
    const lo = Math.min(a[axis], b[axis]) + origin[axis],
      hi = Math.max(a[axis], b[axis]) + origin[axis];
    for (
      let v = Math.ceil((lo - phase) / spacing) * spacing + phase;
      v < hi && result.length < 32;
      v += spacing
    ) {
      const t = (v - origin[axis] - a[axis]) / (b[axis] - a[axis]);
      result.push({
        at: [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])],
        dir: [(b[0] - a[0]) / length, (b[1] - a[1]) / length],
        t,
        length,
      });
    }
  }
  return result;
}

type ContentKind = 'place' | 'invented' | 'service' | 'vacant' | 'abstract';

/** A face maker for the tile: what one side of a board shows (see the module comment). */
function boardContent(
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  buildings: readonly BuildingRequest[],
  signage: Signage,
  glyphs: GlyphAtlasSet,
  content: SignageContent,
  unit: number,
): (candidate: Candidate, side: number) => BoardFace {
  const size = geom.size;
  const language = content.language ?? 'en';
  const phone = content.phone !== undefined ? signage.doc.phones?.[content.phone] : undefined;
  const stores = buildings.flatMap((building) =>
    (building.storefronts ?? []).flatMap((front) =>
      front.sign !== undefined ? [{ at: front.at, sign: front.sign }] : [],
    ),
  );
  // Names mapped here: an invented advertiser that shares one stands down.
  const mapped = new Set(
    (tile.pois ?? []).flatMap((poi) =>
      poi.name !== undefined ? [normalizeBusinessName(poi.name)] : [],
    ),
  );
  const named = tile.transportation.filter(
    (road) => road.name !== undefined && signageRoad(road) !== undefined,
  );
  const settable = (text: string | undefined, font?: string): boolean =>
    text === undefined || glyphs.faceFor(text, font) !== undefined;
  const weights: [ContentKind, number][] = [
    ['place', stores.length > 0 ? (content.place ?? 0) : 0],
    ['invented', signage.advertisers.length > 0 ? (content.invented ?? 0) : 0],
    ['service', (content.service ?? 0) > 0 ? (content.service ?? 0) : 0],
    ['vacant', content.vacant ?? 0],
    ['abstract', content.abstract ?? 0],
  ];
  const total = weights.reduce((sum, [, weight]) => sum + weight, 0);
  const vacantLine = signage.doc.vacant?.[language] ?? signage.doc.vacant?.en;
  const copy = signage.doc.copy?.[language] ?? signage.doc.copy?.en ?? [];
  const english = signage.doc.copy?.en ?? [];

  const numberFoot = (seed: string, plate: string, ink: string): BoardFace['foot'] =>
    phone !== undefined
      ? { text: fictionalNumber(phone, seed), plate: ink, ink: plate, font: 'bold' }
      : undefined;

  const vacant = (candidate: Candidate, side: number): BoardFace => {
    const foot = numberFoot(`${candidate.identity}:${side}`, '#f2f0ea', '#2a2d31');
    return {
      plate: '#f2f0ea',
      ink: '#2a2d31',
      ...(vacantLine !== undefined && settable(vacantLine.text, 'bold')
        ? {
            text: vacantLine.text,
            font: 'bold',
            ...(vacantLine.second !== undefined && settable(vacantLine.second, 'sans')
              ? { second: { text: vacantLine.second, font: 'sans' } }
              : {}),
          }
        : {}),
      ...(foot !== undefined ? { foot } : {}),
    };
  };

  return (candidate, side) => {
    const seed = hashString(`${candidate.identity}:face:${side}`) >>> 0;
    let pick: ContentKind = 'vacant';
    if (total > 0) {
      let draw = unit01(seed, 0) * total;
      for (const [kind, weight] of weights) {
        if (draw < weight) {
          pick = kind;
          break;
        }
        draw -= weight;
      }
    }
    if (pick === 'place') {
      const store = stores[Math.floor(unit01(seed, 1) * stores.length)];
      if (store === undefined) return vacant(candidate, side);
      const face = storeFace(store.sign);
      // Only what the map says: the street it is on, how far it is, and which way.
      let street: string | undefined,
        nearest = Infinity;
      for (const road of named)
        for (const line of road.lines)
          for (let k = 1; k < line.length; k++) {
            const d = distance(
              store.at,
              [(line[k - 1] as Vec2)[0] * size, (line[k - 1] as Vec2)[1] * size],
              [(line[k] as Vec2)[0] * size, (line[k] as Vec2)[1] * size],
            );
            if (d < nearest) {
              nearest = d;
              street = road.name;
            }
          }
      const dx = store.at[0] - candidate.at[0],
        dz = store.at[1] - candidate.at[1];
      const meters = Math.hypot(dx, dz) / unit;
      const yaw = candidate.yaw + side * dmath.PI;
      const across = (dx * dmath.cos(yaw) - dz * dmath.sin(yaw)) / (Math.hypot(dx, dz) || 1);
      const arrow = across > 0.35 ? '→' : across < -0.35 ? '←' : '↑';
      const parts = [
        ...(street !== undefined && nearest < 40 * unit && settable(street, 'bold')
          ? [street]
          : []),
        `${howFar(meters, content.units ?? 'metric')} ${arrow}`,
      ];
      return {
        ...face,
        foot: {
          text: parts.join(' · '),
          plate: store.sign.ink,
          ink: store.sign.plate,
          font: 'bold',
        },
      };
    }
    if (pick === 'invented') {
      const advertiser =
        signage.advertisers[Math.floor(unit01(seed, 1) * signage.advertisers.length)];
      if (
        advertiser === undefined ||
        mapped.has(normalizeBusinessName(advertiser.name)) ||
        !settable(advertiser.name, advertiser.font)
      )
        return vacant(candidate, side);
      const lines = advertiser.slogans[language] ?? advertiser.slogans.en ?? [];
      let slogan = lines[Math.floor(unit01(seed, 2) * lines.length)];
      if (slogan !== undefined && !settable(slogan, 'sans')) {
        const fallback = advertiser.slogans.en ?? [];
        slogan = fallback[Math.floor(unit01(seed, 2) * fallback.length)];
      }
      const foot =
        advertiser.phone === true
          ? numberFoot(`${candidate.identity}:${side}`, advertiser.plate, advertiser.ink)
          : undefined;
      return {
        plate: advertiser.plate,
        ink: advertiser.ink,
        text: advertiser.name,
        ...(advertiser.font !== undefined ? { font: advertiser.font } : {}),
        ...(slogan !== undefined && settable(slogan, 'sans')
          ? { second: { text: slogan, font: 'sans' } }
          : {}),
        ...(advertiser.icon !== undefined ? { icon: { name: advertiser.icon } } : {}),
        ...(advertiser.accent !== undefined ? { accent: advertiser.accent } : {}),
        ...(foot !== undefined ? { foot } : {}),
      };
    }
    const [plate, ink] = PALETTES[Math.floor(unit01(seed, 4) * PALETTES.length)] as [
      string,
      string,
    ];
    if (pick === 'service') {
      let line = copy[Math.floor(unit01(seed, 1) * copy.length)];
      if (line !== undefined && (!settable(line.text, 'bold') || !settable(line.second, 'sans')))
        line = english[Math.floor(unit01(seed, 1) * english.length)];
      if (line === undefined || !settable(line.text, 'bold')) return vacant(candidate, side);
      const foot =
        line.phone === true ? numberFoot(`${candidate.identity}:${side}`, plate, ink) : undefined;
      return {
        plate,
        ink,
        text: line.text,
        font: 'bold',
        ...(line.second !== undefined && settable(line.second, 'sans')
          ? { second: { text: line.second, font: 'sans' } }
          : {}),
        ...(line.icon !== undefined ? { icon: { name: line.icon } } : {}),
        ...(foot !== undefined ? { foot } : {}),
      };
    }
    if (pick === 'abstract')
      return {
        plate,
        ink,
        art: PICTURES[Math.floor(unit01(seed, 1) * PICTURES.length)] as string,
        accent: ink,
      };
    return vacant(candidate, side);
  };
}

/** A distance as a direction board gives it. */
function howFar(meters: number, units: 'metric' | 'imperial' | 'yards'): string {
  if (units === 'yards') {
    const yards = meters / 0.9144;
    if (yards < 1000) return `${Math.max(50, Math.round(yards / 50) * 50)} yds`;
    return `${(Math.round((meters / 1609.344) * 10) / 10).toFixed(1)} mi`;
  }
  if (units === 'imperial') {
    const feet = meters / 0.3048;
    if (feet < 1000) return `${Math.max(100, Math.round(feet / 100) * 100)} ft`;
    return `${(Math.round((meters / 1609.344) * 10) / 10).toFixed(1)} mi`;
  }
  if (meters < 1000) return `${Math.max(50, Math.round(meters / 50) * 50)} m`;
  return `${(Math.round(meters / 100) / 10).toFixed(1)} km`;
}
